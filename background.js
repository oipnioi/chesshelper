let creatingOffscreen = null;

async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }
  creatingOffscreen = chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['WORKERS'],
    justification: 'Run Stockfish WASM Web Worker'
  });
  try {
    await creatingOffscreen;
  } finally {
    creatingOffscreen = null;
  }
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.target === 'offscreen' && sender.tab) {
    ensureOffscreen().then(() => {
      chrome.runtime.sendMessage({ ...msg, tabId: sender.tab.id }).catch(() => {});
    }).catch((err) => {
      console.error('[Offscreen Error]', err);
    });
  } else if (msg.target === 'content' && msg.tabId) {
    chrome.tabs.sendMessage(msg.tabId, msg).catch(() => {});
  }
});
