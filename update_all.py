import os

BASE_DIR = r"C:\Users\Administrator\Downloads\chess assistant 2.0"

# 1. manifest.json (da them CSP wasm-unsafe-eval cho offscreen)
manifest_json = r"""{
  "manifest_version": 3,
  "name": "Chess Assistant 2.0 (Standalone)",
  "version": "2.0",
  "description": "Phan tich & goi y nuoc di Stockfish chay truc tiep tren trinh duyet",
  "permissions": ["storage", "offscreen"],
  "content_security_policy": {
    "extension_pages": "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'"
  },
  "host_permissions": ["https://www.chess.com/*"],
  "background": {
    "service_worker": "background.js"
  },
  "action": {
    "default_popup": "popup.html"
  },
  "content_scripts": [
    {
      "matches": ["https://www.chess.com/*"],
      "run_at": "document_idle",
      "js": ["content.js"]
    }
  ],
  "web_accessible_resources": [
    {
      "resources": ["icons/*"],
      "matches": ["https://www.chess.com/*"]
    }
  ]
}
"""

# 2. background.js (chan gui trung tin nhan & khoa tao offscreen dong thoi)
background_js = r"""let creatingOffscreen = null;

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
"""

# 3. offscreen.html
offscreen_html = r"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
  <script src="offscreen.js"></script>
</body>
</html>
"""

# 4. offscreen.js (chi nhan tin qua background.js & bao loi truc tiep len HUD)
offscreen_js = r"""const stockfish = new Worker(chrome.runtime.getURL('engine/stockfish.js'));
let isReady = false;
let activeTabId = null;

function sendToContent(payload) {
  if (!activeTabId) return;
  chrome.runtime.sendMessage({ target: 'content', tabId: activeTabId, ...payload }).catch(() => {});
}

stockfish.onerror = (err) => {
  const msg = err?.message || 'Khong khoi tao duoc Stockfish Worker';
  console.error('[Stockfish Worker Error]', err);
  sendToContent({ type: 'error', message: msg });
};

stockfish.onmessage = (e) => {
  const line = typeof e.data === 'string' ? e.data : '';
  if (line.includes('uciok')) {
    stockfish.postMessage('isready');
  } else if (line.includes('readyok')) {
    isReady = true;
    sendToContent({ type: 'ready' });
  } else if (line.startsWith('info') || line.startsWith('bestmove')) {
    sendToContent({ type: 'uci_line', line });
  }
};

const initTimer = setInterval(() => {
  if (isReady) {
    clearInterval(initTimer);
    return;
  }
  stockfish.postMessage('uci');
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
    stockfish.postMessage('stop');
    stockfish.postMessage(`setoption name MultiPV value ${msg.multipv}`);
    stockfish.postMessage(`position fen ${msg.fen}`);
    stockfish.postMessage(`go depth ${msg.depth}`);
  } else if (msg.type === 'stop') {
    stockfish.postMessage('stop');
  }
});
"""

# 5. content.js (ban sach 1 khoi duy nhat, khong bi dan lap)
content_js = r"""(function () {
  if (window.__chessAssistant2Loaded) return;
  window.__chessAssistant2Loaded = true;

  let config = { enabled: true, multipv: 3, depth: 12 };
  chrome.storage.local.get(config, (res) => { config = res; });
  chrome.storage.onChanged.addListener((changes) => {
    for (let k in changes) config[k] = changes[k].newValue;
    if (!config.enabled) {
      clearArrows();
      hud.style.display = 'none';
    } else {
      hud.style.display = 'block';
      lastStateKey = '';
    }
  });

  const hud = document.createElement('div');
  hud.id = 'chess-assistant-2-hud';
  hud.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:99999;background:#262421;color:#fff;padding:14px 18px;border-radius:10px;font-family:sans-serif;font-size:13px;box-shadow:0 6px 16px rgba(0,0,0,0.45);border:1px solid #444;min-width:290px;line-height:1.6;';
  hud.innerHTML = '♟️ <b>Chess Assistant 2.0:</b> Đang nạp Stockfish...';
  document.body.appendChild(hud);

  let isEngineReady = false;
  let currentPvMap = {};
  let currentFen = '';

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.target !== 'content') return;
    if (msg.type === 'error') {
      hud.innerHTML = `⚠️ <b>Lỗi Stockfish:</b> ${msg.message}`;
    } else if (msg.type === 'ready') {
      if (!isEngineReady) {
        isEngineReady = true;
        lastStateKey = '';
        hud.innerHTML = '♟️ <b>Chess Assistant 2.0:</b> Sẵn sàng phân tích.';
      }
    } else if (msg.type === 'uci_line') {
      const line = msg.line;
      if (line.startsWith('info') && line.includes(' pv ')) {
        const parts = line.split(' ');
        const mpvIdx = parts.includes('multipv') ? parseInt(parts[parts.indexOf('multipv') + 1], 10) : 1;
        const pvIdx = parts.indexOf('pv');
        const move = parts[pvIdx + 1];
        const continuation = parts.slice(pvIdx + 1, pvIdx + 5).join(' ');

        let evalStr = '';
        let rawCp = 0;
        if (parts.includes('cp')) {
          rawCp = parseInt(parts[parts.indexOf('cp') + 1], 10);
          evalStr = (rawCp >= 0 ? '+' : '') + (rawCp / 100).toFixed(2);
        } else if (parts.includes('mate')) {
          const mate = parseInt(parts[parts.indexOf('mate') + 1], 10);
          rawCp = mate > 0 ? 10000 - Math.abs(mate) * 10 : -10000 + Math.abs(mate) * 10;
          evalStr = `Mate ${mate > 0 ? '+' : ''}${mate}`;
        }

        currentPvMap[mpvIdx] = { rank: mpvIdx, move, eval: evalStr, rawCp, continuation };
      } else if (line.startsWith('bestmove')) {
        const sorted = Object.keys(currentPvMap).map(Number).sort((a, b) => a - b).map(k => currentPvMap[k]);
        const classified = classifyMoves(currentFen, sorted);
        renderSuggestions(classified);
      }
    }
  });

  const initTimer = setInterval(() => {
    if (isEngineReady) {
      clearInterval(initTimer);
      return;
    }
    chrome.runtime.sendMessage({ target: 'offscreen', type: 'ping' }).catch(() => {});
  }, 600);

  const PIECE_VALUES = { P: 1, N: 3, B: 3, R: 5, Q: 9, p: 1, n: 3, b: 3, r: 5, q: 9 };

  function isSacrifice(fen, move) {
    const rows = fen.split(' ')[0].split('/');
    const files = 'abcdefgh';
    const board = {};
    rows.forEach((row, rIdx) => {
      let fIdx = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) fIdx += parseInt(ch, 10);
        else { board[files[fIdx] + (8 - rIdx)] = ch; fIdx++; }
      }
    });
    const mVal = PIECE_VALUES[board[move.slice(0, 2)]] || 0;
    const tVal = PIECE_VALUES[board[move.slice(2, 4)]] || 0;
    return mVal >= 3 && mVal > tVal + 1;
  }

  function classifyMoves(fen, moves) {
    if (!moves.length) return moves;
    const topCp = moves[0].rawCp;
    const secondCp = moves.length > 1 ? moves[1].rawCp : topCp;
    const gap = topCp - secondCp;

    return moves.map((m, idx) => {
      const diff = topCp - m.rawCp;
      if (idx === 0) {
        if (gap >= 150 && topCp >= 50 && isSacrifice(fen, m.move)) {
          return { ...m, label: 'Brilliant', icon: 'brilliant.png', color: '#1baca6' };
        } else if (gap >= 120 && topCp >= -50) {
          return { ...m, label: 'Great Move', icon: 'great.png', color: '#5c8bb0' };
        }
        return { ...m, label: 'Best Move', icon: 'best.png', color: '#96bc4b' };
      }
      if (diff <= 25) return { ...m, label: 'Excellent', icon: 'excellent.png', color: '#96bc4b' };
      if (diff <= 60) return { ...m, label: 'Good', icon: 'good.png', color: '#96af8b' };
      if (diff <= 110) return { ...m, label: 'Inaccuracy', icon: 'inaccuracy.gif', color: '#f7c631' };
      if (diff <= 220) return { ...m, label: 'Mistake', icon: 'mistake.png', color: '#e6912c' };
      return { ...m, label: 'Blunder', icon: 'blunder.gif', color: '#ca3431' };
    });
  }

  function getActiveBoard() {
    const boards = Array.from(document.querySelectorAll('wc-chess-board, chess-board, .board'));
    for (const b of boards) {
      if ((b.shadowRoot || b).querySelector('.piece')) return b;
    }
    return boards[0] || null;
  }

  function clearArrows() {
    const b = getActiveBoard();
    if (!b) return;
    const old = (b.shadowRoot || b).querySelector('#coach-arrow-layer');
    if (old) old.remove();
  }

  function renderSuggestions(moves) {
    const board = getActiveBoard();
    if (!board || !moves.length) return;
    const isFlipped = board.classList.contains('flipped');
    const root = board.shadowRoot || board;
    clearArrows();

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'coach-arrow-layer';
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999;';

    let defs = '<defs>';
    moves.forEach((m, idx) => {
      defs += `<marker id="arr-${idx}" markerWidth="4" markerHeight="4" refX="2.5" refY="2" orient="auto"><polygon points="0 0, 4 2, 0 4" fill="${m.color}" /></marker>`;
    });
    defs += '</defs>';

    let lines = '', badges = '';
    const files = 'abcdefgh';

    for (let i = moves.length - 1; i >= 0; i--) {
      const m = moves[i];
      if (!m.move || m.move.length < 4) continue;
      const f1 = files.indexOf(m.move[0]), r1 = parseInt(m.move[1], 10) - 1;
      const f2 = files.indexOf(m.move[2]), r2 = parseInt(m.move[3], 10) - 1;
      const x1 = (isFlipped ? 7 - f1 : f1) * 12.5 + 6.25;
      const y1 = (isFlipped ? r1 : 7 - r1) * 12.5 + 6.25;
      const x2 = (isFlipped ? 7 - f2 : f2) * 12.5 + 6.25;
      const y2 = (isFlipped ? r2 : 7 - r2) * 12.5 + 6.25;

      lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m.color}" stroke-opacity="${i === 0 ? 0.92 : 0.7}" stroke-width="${i === 0 ? 2.4 : 1.6}" stroke-linecap="round" marker-end="url(#arr-${i})" />`;

      const iconUrl = chrome.runtime.getURL('icons/' + m.icon);
      const bx = Math.min(x2 + 1.2, 93.5);
      const by = Math.max(y2 - 6.2, 0.5);
      badges += `<image href="${iconUrl}" x="${bx}" y="${by}" width="5.5" height="5.5" />`;
    }

    svg.innerHTML = defs + lines + badges;
    root.appendChild(svg);

    hud.innerHTML = `<div style="border-bottom:1px solid #444;padding-bottom:4px;margin-bottom:4px;display:flex;justify-content:space-between;">` +
      `<span>♟️ <b>Lượt của bạn</b></span><span style="color:#aaa;font-size:11px;">Depth ${config.depth}</span></div>` +
      moves.map(m => `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;">
          <span style="display:flex;align-items:center;gap:6px;">
            <img src="${chrome.runtime.getURL('icons/' + m.icon)}" style="width:16px;height:16px;">
            <b>${m.move}</b>
            <span style="color:#aaa;font-size:11px;">${m.label}</span>
          </span>
          <span style="background:#383531;padding:1px 6px;border-radius:4px;font-weight:bold;font-size:12px;">${m.eval}</span>
        </div>`).join('');
  }

  function getBoardState() {
    const board = getActiveBoard();
    if (!board) return null;
    const root = board.shadowRoot || board;
    const pieceMap = { wp: 'P', wn: 'N', wb: 'B', wr: 'R', wq: 'Q', wk: 'K', bp: 'p', bn: 'n', bb: 'b', br: 'r', bq: 'q', bk: 'k' };
    const grid = Array.from({ length: 8 }, () => Array(8).fill(''));
    const pieceSquares = {}, highlights = [];
    let count = 0;

    for (const el of root.querySelectorAll('*')) {
      const cls = typeof el.className === 'string' ? el.className : '';
      if (!cls) continue;
      const tokens = cls.split(/\s+/);
      const sq = tokens.find(t => /^square-\d\d$/.test(t));
      if (!sq) continue;
      const coords = sq.split('-')[1];
      const type = tokens.find(t => pieceMap[t]);
      if (type) {
        const f = parseInt(coords[0], 10) - 1, r = 8 - parseInt(coords[1], 10);
        if (r >= 0 && r < 8 && f >= 0 && f < 8) { grid[r][f] = pieceMap[type]; pieceSquares[coords] = type; count++; }
      } else if (tokens.includes('highlight')) {
        highlights.push(coords);
      }
    }
    if (count === 0) return null;

    let turn = 'w';
    const activeClock = document.querySelector('.clock-player-turn');
    if (activeClock) {
      const isBottom = activeClock.closest('.board-layout-bottom') !== null;
      const isFlipped = board.classList.contains('flipped');
      turn = isBottom ? (isFlipped ? 'b' : 'w') : (isFlipped ? 'w' : 'b');
    } else if (highlights.length > 0) {
      for (const h of highlights) {
        if (pieceSquares[h]) { turn = pieceSquares[h].startsWith('w') ? 'b' : 'w'; break; }
      }
    }

    let castling = '';
    if (grid[7][4] === 'K') { if (grid[7][7] === 'R') castling += 'K'; if (grid[7][0] === 'R') castling += 'Q'; }
    if (grid[0][4] === 'k') { if (grid[0][7] === 'r') castling += 'k'; if (grid[0][0] === 'r') castling += 'q'; }
    if (!castling) castling = '-';

    const isFlipped = board.classList.contains('flipped');
    const fenRows = grid.map(row => {
      let empty = 0, str = '';
      for (const cell of row) {
        if (!cell) empty++;
        else { if (empty) { str += empty; empty = 0; } str += cell; }
      }
      if (empty) str += empty;
      return str;
    });

    return {
      fen: `${fenRows.join('/')} ${turn} ${castling} - 0 1`,
      isMyTurn: turn === (isFlipped ? 'b' : 'w')
    };
  }

  let lastStateKey = '';
  let lastUrl = location.href;

  setInterval(() => {
    if (!config.enabled || !isEngineReady) return;
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      lastStateKey = '';
      clearArrows();
    }

    const state = getBoardState();
    if (!state) return;

    const key = state.fen + '|' + state.isMyTurn + '|' + config.multipv + '|' + config.depth;
    if (key === lastStateKey) return;
    lastStateKey = key;

    if (!state.isMyTurn) {
      clearArrows();
      hud.innerHTML = '⏳ <b>Chess Assistant 2.0:</b> Đang chờ đối phương đi...';
      return;
    }

    currentFen = state.fen;
    currentPvMap = {};
    chrome.runtime.sendMessage({
      target: 'offscreen',
      type: 'analyze',
      fen: state.fen,
      multipv: config.multipv,
      depth: config.depth
    }).catch(() => {});
  }, 600);
})();
"""

files = {
    "manifest.json": manifest_json,
    "background.js": background_js,
    "offscreen.html": offscreen_html,
    "offscreen.js": offscreen_js,
    "content.js": content_js,
}

for name, content in files.items():
    with open(os.path.join(BASE_DIR, name), "w", encoding="utf-8") as f:
        f.write(content)
    print(f"[OK] Da cap nhat {name}")