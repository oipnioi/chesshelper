package com.chessassistant.app

import android.content.Context
import android.webkit.JavascriptInterface
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

class StockfishBridge(
    private val context: Context,
    private val dispatchToWeb: (JSONObject) -> Unit
) {
    companion object {
        private const val NNUE_NAME = "nn-1a298aa575a0.nnue"

        init {
            System.loadLibrary("stockfish")
        }
    }

    private external fun nativeInit(binaryHintPath: String)
    private external fun nativeSendCommand(cmd: String)
    private external fun nativeShutdown()

    private val executor = Executors.newSingleThreadExecutor()
    private val stateLock = Any()

    @Volatile
    private var isReady = false

    @Volatile
    private var lastError: String? = null

    private var currentRequestId: Any? = null
    private var isSearching = false
    private var ignoreNextBestmove = 0

    private lateinit var nnueFile: File

    fun start() {
        executor.execute {
            try {
                nnueFile = ensureNnueExtracted()
                val hintPath = File(context.filesDir, "stockfish").absolutePath
                nativeInit(hintPath)
                nativeSendCommand("uci")
            } catch (t: Throwable) {
                val msg = t.message ?: "Failed to initialize native Stockfish"
                lastError = msg
                emitError(msg)
            }
        }
    }

    fun shutdown() {
        executor.execute {
            nativeShutdown()
        }
        executor.shutdown()
    }

    @JavascriptInterface
    fun postMessage(rawJson: String) {
        val msg = try {
            JSONObject(rawJson)
        } catch (_: Throwable) {
            return
        }

        when (msg.optString("type")) {
            "ping" -> {
                if (isReady) {
                    emitReady()
                } else {
                    lastError?.let { emitError(it) }
                }
            }

            "analyze" -> {
                if (!isReady) return
                executor.execute { handleAnalyze(msg) }
            }

            "stop" -> {
                if (!isReady) return
                executor.execute { nativeSendCommand("stop") }
            }
        }
    }

    private fun handleAnalyze(msg: JSONObject) {
        val reqId = if (msg.has("requestId") && !msg.isNull("requestId")) msg.get("requestId") else null
        synchronized(stateLock) {
            if (isSearching) {
                ignoreNextBestmove += 1
                nativeSendCommand("stop")
            }
            currentRequestId = reqId
        }

        val autoElo = msg.optBoolean("autoElo", false)
        val oppElo = msg.optInt("opponentElo", 0)
        val skillLevel = msg.optInt("skillLevel", 20).coerceIn(0, 20)

        if (autoElo && oppElo > 0) {
            if (oppElo >= 1320) {
                val clamped = oppElo.coerceIn(1320, 3190)
                nativeSendCommand("setoption name UCI_LimitStrength value true")
                nativeSendCommand("setoption name UCI_Elo value $clamped")
            } else {
                nativeSendCommand("setoption name UCI_LimitStrength value false")
                nativeSendCommand("setoption name Skill Level value $skillLevel")
            }
        } else {
            nativeSendCommand("setoption name UCI_LimitStrength value false")
            nativeSendCommand("setoption name Skill Level value 20")
        }

        val multipv = msg.optInt("multipv", 5).coerceIn(1, 5)
        val depth = msg.optInt("depth", 12).coerceIn(1, 20)
        val fen = msg.optString("fen", "")
        val moves = msg.optString("moves", "").trim()
        if (fen.isEmpty()) return

        nativeSendCommand("setoption name MultiPV value $multipv")
        val posCmd = if (moves.isNotEmpty()) "position fen $fen moves $moves" else "position fen $fen"
        nativeSendCommand(posCmd)

        synchronized(stateLock) {
            isSearching = true
        }
        nativeSendCommand("go depth $depth")
    }

    // Called from JNI on native threads
    @Suppress("unused")
    fun onNativeLine(line: String) {
        when {
            line.contains("uciok") -> {
                executor.execute {
                    val threads = Runtime.getRuntime().availableProcessors().coerceIn(1, 2)
                    nativeSendCommand("setoption name EvalFile value ${nnueFile.absolutePath}")
                    nativeSendCommand("setoption name Threads value $threads")
                    nativeSendCommand("isready")
                }
            }

            line.contains("readyok") -> {
                isReady = true
                lastError = null
                emitReady()
            }

            line.startsWith("info string ERROR:") || line.startsWith("ERROR:") -> {
                val errText = line.substringAfter("ERROR:").trim()
                emitError(errText)
            }

            line.startsWith("info") -> {
                val reqId: Any?
                val shouldForward: Boolean
                synchronized(stateLock) {
                    shouldForward = ignoreNextBestmove == 0
                    reqId = currentRequestId
                }
                if (shouldForward) {
                    emitUciLine(line, reqId)
                }
            }

            line.startsWith("bestmove") -> {
                val reqId: Any?
                val dropped: Boolean
                synchronized(stateLock) {
                    if (ignoreNextBestmove > 0) {
                        ignoreNextBestmove -= 1
                        dropped = true
                        reqId = null
                    } else {
                        dropped = false
                        isSearching = false
                        reqId = currentRequestId
                    }
                }
                if (!dropped) {
                    emitUciLine(line, reqId)
                }
            }
        }
    }

    private fun ensureNnueExtracted(): File {
        val target = File(context.filesDir, NNUE_NAME)
        val expectedSize = context.assets.openFd(NNUE_NAME).use { it.length }
        if (target.exists() && target.length() == expectedSize) {
            return target
        }
        val tmp = File(context.filesDir, "$NNUE_NAME.tmp")
        context.assets.open(NNUE_NAME).use { input ->
            tmp.outputStream().use { output ->
                input.copyTo(output, bufferSize = 64 * 1024)
            }
        }
        if (target.exists()) target.delete()
        tmp.renameTo(target)
        return target
    }

    private fun emitReady() {
        dispatchToWeb(JSONObject().apply {
            put("target", "content")
            put("type", "ready")
        })
    }

    private fun emitError(message: String) {
        dispatchToWeb(JSONObject().apply {
            put("target", "content")
            put("type", "error")
            put("message", message)
        })
    }

    private fun emitUciLine(line: String, reqId: Any?) {
        dispatchToWeb(JSONObject().apply {
            put("target", "content")
            put("type", "uci_line")
            put("line", line)
            if (reqId != null) put("requestId", reqId)
        })
    }
}
