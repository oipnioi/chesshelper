#include <jni.h>
#include <iostream>
#include <memory>
#include <mutex>
#include <streambuf>
#include <string>

#include "attacks.h"
#include "misc.h"
#include "position.h"
#include "tune.h"
#include "uci.h"

using namespace Stockfish;

namespace {

JavaVM* gJvm = nullptr;
jobject gCallback = nullptr;
jmethodID gOnLineMethod = nullptr;

std::mutex gBridgeMutex;
std::mutex gCmdMutex;
std::unique_ptr<UCIEngine> gUci;
std::streambuf* gOrigCout = nullptr;

struct JniThreadGuard {
    JNIEnv* env = nullptr;
    bool attached = false;

    ~JniThreadGuard() {
        if (attached && gJvm) {
            gJvm->DetachCurrentThread();
        }
    }

    JNIEnv* getEnv() {
        if (env) return env;
        if (!gJvm) return nullptr;
        jint res = gJvm->GetEnv(reinterpret_cast<void**>(&env), JNI_VERSION_1_6);
        if (res == JNI_EDETACHED) {
            if (gJvm->AttachCurrentThread(&env, nullptr) == JNI_OK) {
                attached = true;
            } else {
                env = nullptr;
            }
        }
        return env;
    }
};

JNIEnv* getThreadEnv() {
    thread_local JniThreadGuard guard;
    return guard.getEnv();
}

void emitLine(const std::string& line) {
    if (!gCallback || !gOnLineMethod) return;
    JNIEnv* env = getThreadEnv();
    if (!env) return;
    jstring jLine = env->NewStringUTF(line.c_str());
    if (jLine) {
        env->CallVoidMethod(gCallback, gOnLineMethod, jLine);
        env->DeleteLocalRef(jLine);
    }
}

class JniLineBuf : public std::streambuf {
   protected:
    int_type overflow(int_type ch) override {
        if (ch == traits_type::eof()) return traits_type::not_eof(ch);
        std::lock_guard<std::mutex> lock(bufMutex_);
        if (ch == '\n') {
            std::string line = std::move(buffer_);
            buffer_.clear();
            emitLine(line);
        } else if (ch != '\r') {
            buffer_.push_back(static_cast<char>(ch));
        }
        return ch;
    }

    std::streamsize xsputn(const char* s, std::streamsize count) override {
        std::lock_guard<std::mutex> lock(bufMutex_);
        for (std::streamsize i = 0; i < count; ++i) {
            char c = s[i];
            if (c == '\n') {
                std::string line = std::move(buffer_);
                buffer_.clear();
                emitLine(line);
            } else if (c != '\r') {
                buffer_.push_back(c);
            }
        }
        return count;
    }

   private:
    std::mutex bufMutex_;
    std::string buffer_;
};

std::unique_ptr<JniLineBuf> gLineBuf;

}  // namespace

extern "C" {

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
    gJvm = vm;
    return JNI_VERSION_1_6;
}

JNIEXPORT void JNICALL
Java_com_chessassistant_app_StockfishBridge_nativeInit(
    JNIEnv* env,
    jobject thiz,
    jstring jBinaryHintPath) {
    std::lock_guard<std::mutex> lock(gBridgeMutex);

    if (gCallback) {
        env->DeleteGlobalRef(gCallback);
        gCallback = nullptr;
    }
    gCallback = env->NewGlobalRef(thiz);
    jclass cls = env->GetObjectClass(thiz);
    gOnLineMethod = env->GetMethodID(cls, "onNativeLine", "(Ljava/lang/String;)V");
    env->DeleteLocalRef(cls);

    if (gUci) return;

    gLineBuf = std::make_unique<JniLineBuf>();
    gOrigCout = std::cout.rdbuf(gLineBuf.get());

    const char* rawHint = jBinaryHintPath ? env->GetStringUTFChars(jBinaryHintPath, nullptr) : nullptr;
    std::string hint = rawHint ? std::string(rawHint) : std::string("stockfish");
    if (rawHint) env->ReleaseStringUTFChars(jBinaryHintPath, rawHint);

    std::cout << engine_info() << std::endl;

    Attacks::init();
    Position::init();

    char* argv[] = { const_cast<char*>(hint.c_str()) };
    CommandLine cli(1, argv);
    gUci = std::make_unique<UCIEngine>(std::move(cli));
    Tune::init(gUci->engine_options());
}

JNIEXPORT void JNICALL
Java_com_chessassistant_app_StockfishBridge_nativeSendCommand(
    JNIEnv* env,
    jobject,
    jstring jCmd) {
    if (!jCmd) return;
    const char* raw = env->GetStringUTFChars(jCmd, nullptr);
    if (!raw) return;
    std::string cmd(raw);
    env->ReleaseStringUTFChars(jCmd, raw);

    std::lock_guard<std::mutex> lock(gCmdMutex);
    if (gUci) {
        gUci->execute(cmd);
    }
}

JNIEXPORT void JNICALL
Java_com_chessassistant_app_StockfishBridge_nativeShutdown(JNIEnv* env, jobject) {
    std::lock_guard<std::mutex> lock(gBridgeMutex);
    {
        std::lock_guard<std::mutex> cmdLock(gCmdMutex);
        if (gUci) {
            gUci->execute("stop");
            gUci.reset();
        }
    }
    if (gOrigCout) {
        std::cout.rdbuf(gOrigCout);
        gOrigCout = nullptr;
    }
    gLineBuf.reset();
    if (gCallback) {
        env->DeleteGlobalRef(gCallback);
        gCallback = nullptr;
    }
    gOnLineMethod = nullptr;
}

}  // extern "C"
