let stockfish = null;
let isReady = false;
let activeTabId = null;
let currentRequestId = null;
let isSearching = false;
let ignoreNextBestmove = 0;
let restartAttempts = 0;

function sendToContent(payload) {
  if (!activeTabId) return;
  chrome.runtime.sendMessage({ target: 'content', tabId: activeTabId, ...payload }).catch(() => {});
}

function createWorker() {
  if (stockfish) {
    try { stockfish.terminate(); } catch {}
  }
  isReady = false;
  isSearching = false;
  ignoreNextBestmove = 0;
  stockfish = new Worker(chrome.runtime.getURL('engine/stockfish.js'));

  stockfish.onerror = (err) => {
    const msg = err?.message || 'Khong khoi tao duoc Stockfish Worker';
    console.error('[Stockfish Worker Error]', err);
    sendToContent({ type: 'error', message: msg });
    if (restartAttempts < 3) {
      restartAttempts += 1;
      setTimeout(createWorker, 500 * restartAttempts);
    }
  };

  stockfish.onmessage = (e) => {
    const line = typeof e.data === 'string' ? e.data : '';
    if (line.includes('uciok')) {
      stockfish.postMessage('isready');
    } else if (line.includes('readyok')) {
      isReady = true;
      restartAttempts = 0;
      sendToContent({ type: 'ready' });
    } else if (line.startsWith('ERROR:')) {
      sendToContent({ type: 'error', message: line.slice(6).trim() });
    } else if (line.startsWith('info')) {
      if (ignoreNextBestmove === 0) {
        sendToContent({ type: 'uci_line', line, requestId: currentRequestId });
      }
    } else if (line.startsWith('bestmove')) {
      if (ignoreNextBestmove > 0) {
        ignoreNextBestmove -= 1;
        return;
      }
      isSearching = false;
      sendToContent({ type: 'uci_line', line, requestId: currentRequestId });
    }
  };
}

createWorker();

const initTimer = setInterval(() => {
  if (isReady) {
    clearInterval(initTimer);
    return;
  }
  if (stockfish) stockfish.postMessage('uci');
}, 500);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.target !== 'offscreen' || !msg.tabId) return;
  activeTabId = msg.tabId;

  if (msg.type === 'ping') {
    if (isReady) {
      sendToContent({ type: 'ready' });
    } else {
      stockfish.postMessage('uci');
    }
  } else if (msg.type === 'analyze' && isReady) {
    if (isSearching) {
      ignoreNextBestmove += 1;
      stockfish.postMessage('stop');
    }
    currentRequestId = msg.requestId ?? null;
    if (msg.autoElo && msg.opponentElo) {
      if (msg.opponentElo >= 1320) {
        const clampedElo = Math.min(3190, Math.max(1320, msg.opponentElo));
        stockfish.postMessage('setoption name UCI_LimitStrength value true');
        stockfish.postMessage(`setoption name UCI_Elo value ${clampedElo}`);
      } else {
        stockfish.postMessage('setoption name UCI_LimitStrength value false');
        stockfish.postMessage(`setoption name Skill Level value ${msg.skillLevel ?? 20}`);
      }
    } else {
      stockfish.postMessage('setoption name UCI_LimitStrength value false');
      stockfish.postMessage('setoption name Skill Level value 20');
    }
    stockfish.postMessage(`setoption name MultiPV value ${msg.multipv}`);
    stockfish.postMessage(`position fen ${msg.fen}${msg.moves ? ' moves ' + msg.moves : ''}`);
    isSearching = true;
    stockfish.postMessage(`go depth ${msg.depth}`);
  } else if (msg.type === 'stop') {
    stockfish.postMessage('stop');
  }
});
