(function () {
  if (window.__chessAssistant2Loaded) return;
  window.__chessAssistant2Loaded = true;

  let config = { enabled: true, autoElo: false, showArrows: true, showPremove: true, openingMode: 'auto', selectedOpening: 'alien_gambit', multipv: 5, depth: 12 };
  let isContextInvalidated = false;
  let initTimer = null;
  let analysisTimer = null;
  let lastClassifiedMoves = [];
  let lastPremoves = [];
  let prevSnapshot = null;
  let lastDetectedMove = null;
  let currentGrid = null;

  function isContextValid() {
    return !isContextInvalidated && Boolean(typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id);
  }

  function handleContextInvalidated() {
    if (isContextInvalidated) return;
    isContextInvalidated = true;
    if (initTimer) { clearInterval(initTimer); initTimer = null; }
    if (analysisTimer) { clearInterval(analysisTimer); analysisTimer = null; }
    clearArrows();
    if (hud) {
      setHudStatus('⚠️ Extension đã được tải lại. Vui lòng nhấn <b>F5</b> để tiếp tục.');
    }
  }

  function sendRuntimeMessage(payload) {
    if (!isContextValid()) {
      handleContextInvalidated();
      return;
    }
    try {
      Promise.resolve(chrome.runtime.sendMessage(payload)).catch(() => {
        if (!chrome.runtime?.id) handleContextInvalidated();
      });
    } catch {
      handleContextInvalidated();
    }
  }

  function getAssetUrl(path) {
    if (!isContextValid()) {
      handleContextInvalidated();
      return '';
    }
    try {
      return chrome.runtime.getURL(path);
    } catch {
      handleContextInvalidated();
      return '';
    }
  }

  if (isContextValid()) {
    try {
      chrome.storage.local.get(config, (res) => {
        if (opts.bookMove && !opts.dashed && opts.bookMove.move && opts.bookMove.move.length >= 4) {
      const bm = opts.bookMove.move;
      const f1 = files.indexOf(bm[0]), r1 = parseInt(bm[1], 10) - 1;
      const f2 = files.indexOf(bm[2]), r2 = parseInt(bm[3], 10) - 1;
      const x1 = (isFlipped ? 7 - f1 : f1) * 12.5 + 6.25;
      const y1 = (isFlipped ? r1 : 7 - r1) * 12.5 + 6.25;
      const x2 = (isFlipped ? 7 - f2 : f2) * 12.5 + 6.25;
      const y2 = (isFlipped ? r2 : 7 - r2) * 12.5 + 6.25;
      const df = Math.abs(f2 - f1), dr = Math.abs(r2 - r1);
      const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
      if (isKnight) {
        const mx = df === 2 ? x2 : x1, my = df === 2 ? y1 : y2;
        const dx = x2 - mx, dy = y2 - my, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><path d="M ${x1} ${y1} L ${mx} ${my} L ${x2 - (dx / len) * 4.2} ${y2 - (dy / len) * 4.2}" fill="none" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="miter" marker-end="url(#arr-book)" /></g>`;
      } else {
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><line x1="${x1}" y1="${y1}" x2="${x2 - (dx / len) * 4.2}" y2="${y2 - (dy / len) * 4.2}" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" marker-end="url(#arr-book)" /></g>`;
      }
    }

    if (!isContextValid()) return;
        if (res) config = { ...config, ...res, multipv: Math.min(5, Math.max(1, parseInt(res.multipv, 10) || 5)) };
        updateHudControls();
      });
      chrome.storage.onChanged.addListener((changes) => {
        if (opts.bookMove && !opts.dashed && opts.bookMove.move && opts.bookMove.move.length >= 4) {
      const bm = opts.bookMove.move;
      const f1 = files.indexOf(bm[0]), r1 = parseInt(bm[1], 10) - 1;
      const f2 = files.indexOf(bm[2]), r2 = parseInt(bm[3], 10) - 1;
      const x1 = (isFlipped ? 7 - f1 : f1) * 12.5 + 6.25;
      const y1 = (isFlipped ? r1 : 7 - r1) * 12.5 + 6.25;
      const x2 = (isFlipped ? 7 - f2 : f2) * 12.5 + 6.25;
      const y2 = (isFlipped ? r2 : 7 - r2) * 12.5 + 6.25;
      const df = Math.abs(f2 - f1), dr = Math.abs(r2 - r1);
      const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
      if (isKnight) {
        const mx = df === 2 ? x2 : x1, my = df === 2 ? y1 : y2;
        const dx = x2 - mx, dy = y2 - my, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><path d="M ${x1} ${y1} L ${mx} ${my} L ${x2 - (dx / len) * 4.2} ${y2 - (dy / len) * 4.2}" fill="none" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="miter" marker-end="url(#arr-book)" /></g>`;
      } else {
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><line x1="${x1}" y1="${y1}" x2="${x2 - (dx / len) * 4.2}" y2="${y2 - (dy / len) * 4.2}" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" marker-end="url(#arr-book)" /></g>`;
      }
    }

    if (!isContextValid()) return;
        for (let k in changes) config[k] = changes[k].newValue;
        config.multipv = Math.min(5, Math.max(1, parseInt(config.multipv, 10) || 5));
        updateHudControls();
        if (!config.enabled) {
          clearArrows();
          clearReview();
          hud.style.display = 'none';
        } else {
          hud.style.display = 'block';
          if (changes.showArrows) {
            if (!config.showArrows) clearArrows();
            else if (currentRequestIsMyTurn && lastClassifiedMoves.length) renderArrows(lastClassifiedMoves);
            else if (!currentRequestIsMyTurn && config.showPremove && lastPremoves.length) renderArrows(lastPremoves, { dashed: true });
          }
          if (changes.showPremove) {
            if (!config.showPremove && !currentRequestIsMyTurn) clearArrows();
            lastStateKey = '';
          }
          if (changes.depth || changes.multipv || changes.enabled || changes.autoElo || changes.openingMode || changes.selectedOpening) {
            lastStateKey = '';
          }
        }
      });
    } catch {
      handleContextInvalidated();
    }
  }

  const hud = document.createElement('div');
  hud.id = 'chess-assistant-2-hud';
  hud.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:99999;background:#262421;color:#fff;padding:12px 16px;border-radius:10px;font-family:sans-serif;font-size:13px;box-shadow:0 6px 16px rgba(0,0,0,0.45);border:1px solid #444;min-width:290px;line-height:1.5;';
  hud.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #444;padding-bottom:6px;margin-bottom:8px;">' +
      '<span>♟️ <b>Chess Assistant 2.0</b></span>' +
      '<button id="ca2-collapse" type="button" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;cursor:pointer;padding:0 7px;font-size:13px;line-height:1.4;">−</button>' +
    '</div>' +
    '<div id="ca2-body">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;">' +
        '<span>Depth: <b id="ca2-depth-val">12 (~2240)</b></span>' +
        '<span style="display:flex;gap:4px;">' +
          '<button id="ca2-depth-dec" type="button" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;cursor:pointer;width:22px;height:22px;line-height:1;">-</button>' +
          '<button id="ca2-depth-inc" type="button" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;cursor:pointer;width:22px;height:22px;line-height:1;">+</button>' +
        '</span>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;">' +
        '<span>Mũi tên (MultiPV): <b id="ca2-mpv-val">5</b></span>' +
        '<span style="display:flex;gap:4px;">' +
          '<button id="ca2-mpv-dec" type="button" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;cursor:pointer;width:22px;height:22px;line-height:1;">-</button>' +
          '<button id="ca2-mpv-inc" type="button" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;cursor:pointer;width:22px;height:22px;line-height:1;">+</button>' +
        '</span>' +
      '</div>' +
      '<div style="margin-bottom:8px;">' +
        '<div style="display:flex;justify-content:space-between;font-size:10px;color:#ccc;margin-bottom:3px;font-weight:bold;">' +
          '<span>TRẮNG <span id="ca2-w-pct">50.0%</span></span>' +
          '<span><span id="ca2-b-pct">50.0%</span> ĐEN</span>' +
        '</div>' +
        '<div style="display:flex;height:7px;border-radius:4px;overflow:hidden;background:#4a4845;border:1px solid #555;">' +
          '<div id="ca2-w-bar" style="width:50%;background:#f0f0f0;transition:width 0.25s;"></div>' +
          '<div id="ca2-b-bar" style="width:50%;background:#1e1d1b;transition:width 0.25s;"></div>' +
        '</div>' +
      '</div>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;cursor:pointer;">' +
        '<span>Auto ELO theo đối thủ</span>' +
        '<input type="checkbox" id="ca2-auto-elo-toggle" style="cursor:pointer;">' +
      '</label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;cursor:pointer;">' +
        '<span>Mũi tên chỉ đường</span>' +
        '<input type="checkbox" id="ca2-arrows-toggle" checked style="cursor:pointer;">' +
      '</label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;cursor:pointer;">' +
        '<span>Gợi ý Premove</span>' +
        '<input type="checkbox" id="ca2-premove-toggle" checked style="cursor:pointer;">' +
      '</label>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;gap:6px;">' +
        '<span>Khai cuộc</span>' +
        '<span style="display:flex;gap:4px;align-items:center;">' +
          '<select id="ca2-opening-mode" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;padding:2px 4px;font-size:11px;">' +
            '<option value="off">Tắt</option>' +
            '<option value="auto">Auto</option>' +
            '<option value="manual">Tự chọn</option>' +
          '</select>' +
          '<select id="ca2-opening-select" style="background:#383531;color:#fff;border:1px solid #555;border-radius:4px;padding:2px 4px;font-size:11px;max-width:125px;"></select>' +
        '</span>' +
      '</div>' +
      '<div id="ca2-review" style="display:none;font-size:12px;margin-bottom:6px;padding:4px 6px;background:#302d2a;border-radius:5px;align-items:center;gap:6px;"></div>' +
      '<div id="ca2-status" style="border-top:1px solid #383531;padding-top:6px;">Đang nạp Stockfish...</div>' +
    '</div>';
  document.body.appendChild(hud);

  const ca2Body = hud.querySelector('#ca2-body');
  const ca2Collapse = hud.querySelector('#ca2-collapse');
  const ca2DepthVal = hud.querySelector('#ca2-depth-val');
  const ca2DepthDec = hud.querySelector('#ca2-depth-dec');
  const ca2DepthInc = hud.querySelector('#ca2-depth-inc');
  const ca2MpvVal = hud.querySelector('#ca2-mpv-val');
  const ca2MpvDec = hud.querySelector('#ca2-mpv-dec');
  const ca2MpvInc = hud.querySelector('#ca2-mpv-inc');
  const ca2WPct = hud.querySelector('#ca2-w-pct');
  const ca2BPct = hud.querySelector('#ca2-b-pct');
  const ca2WBar = hud.querySelector('#ca2-w-bar');
  const ca2BBar = hud.querySelector('#ca2-b-bar');
  const ca2AutoEloToggle = hud.querySelector('#ca2-auto-elo-toggle');
  const ca2ArrowsToggle = hud.querySelector('#ca2-arrows-toggle');
  const ca2PremoveToggle = hud.querySelector('#ca2-premove-toggle');
  const ca2OpeningMode = hud.querySelector('#ca2-opening-mode');
  const ca2OpeningSelect = hud.querySelector('#ca2-opening-select');
  const ca2Review = hud.querySelector('#ca2-review');
  const ca2Status = hud.querySelector('#ca2-status');

  (function populateHudOpenings() {
    const list = window.ChessAssistantOpenings?.OPENINGS || [];
    const groups = new Map();
    for (const op of list) {
      if (!groups.has(op.category)) groups.set(op.category, []);
      groups.get(op.category).push(op);
    }
    for (const [cat, items] of groups.entries()) {
      const og = document.createElement('optgroup');
      og.label = cat;
      for (const op of items) {
        const opt = document.createElement('option');
        opt.value = op.id;
        opt.textContent = op.name;
        og.appendChild(opt);
      }
      ca2OpeningSelect.appendChild(og);
    }
  })();

  function depthToElo(d) {
    return Math.min(3200, 800 + d * 120);
  }

  function getOpponentElo() {
    const topEl = document.querySelector('.board-layout-top');
    if (!topEl) return null;
    const ratingEl = topEl.querySelector('[data-cy="user-tagline-rating"], .user-tagline-rating');
    const text = ratingEl ? ratingEl.textContent : topEl.textContent;
    const m = text && text.match(/\((\d{3,4})\)/);
    if (!m) return null;
    const elo = parseInt(m[1], 10);
    return elo >= 100 && elo <= 3500 ? elo : null;
  }

  function eloToEngineParams(elo) {
    if (elo >= 1320) {
      return {
        uciElo: Math.min(3190, Math.max(1320, elo)),
        skillLevel: 20,
        depth: Math.min(18, Math.max(6, Math.round((elo - 600) / 150)))
      };
    }
    return {
      uciElo: null,
      skillLevel: Math.max(0, Math.min(20, Math.round((elo - 200) / 60))),
      depth: Math.max(1, Math.min(6, Math.round(elo / 220)))
    };
  }

  function updateHudControls() {
    const oppElo = config.autoElo ? getOpponentElo() : null;
    if (config.autoElo && oppElo) {
      const p = eloToEngineParams(oppElo);
      ca2DepthVal.textContent = `Auto ${p.depth} (ELO ${oppElo})`;
    } else {
      ca2DepthVal.textContent = `${config.depth} (~${depthToElo(config.depth)})`;
    }
    ca2MpvVal.textContent = String(config.multipv || 5);
    ca2AutoEloToggle.checked = Boolean(config.autoElo);
    ca2ArrowsToggle.checked = config.showArrows !== false;
    ca2PremoveToggle.checked = config.showPremove !== false;
    ca2OpeningMode.value = config.openingMode || 'auto';
    ca2OpeningSelect.value = config.selectedOpening || 'alien_gambit';
    ca2OpeningSelect.style.display = ca2OpeningMode.value === 'manual' ? 'inline-block' : 'none';
  }

  function setHudStatus(html) {
    ca2Status.innerHTML = html;
  }

  function updateWinBar(rawCp, turn) {
    const whiteCp = turn === 'b' ? -rawCp : rawCp;
    const wPct = Math.max(0, Math.min(100, 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * whiteCp)) - 1)));
    const bPct = 100 - wPct;
    ca2WPct.textContent = `${wPct.toFixed(1)}%`;
    ca2BPct.textContent = `${bPct.toFixed(1)}%`;
    ca2WBar.style.width = `${wPct.toFixed(1)}%`;
    ca2BBar.style.width = `${bPct.toFixed(1)}%`;
  }

  function saveConfigPatch(patch) {
    if (!isContextValid()) {
      handleContextInvalidated();
      return;
    }
    try {
      chrome.storage.local.set(patch);
    } catch {
      handleContextInvalidated();
    }
  }

  ca2Collapse.addEventListener('click', () => {
    const collapsed = ca2Body.style.display === 'none';
    ca2Body.style.display = collapsed ? 'block' : 'none';
    ca2Collapse.textContent = collapsed ? '−' : '+';
  });

  ca2DepthDec.addEventListener('click', () => {
    const next = Math.max(1, (config.depth || 12) - 1);
    if (next === config.depth) return;
    config.depth = next;
    updateHudControls();
    saveConfigPatch({ depth: next });
    lastStateKey = '';
  });

  ca2DepthInc.addEventListener('click', () => {
    const next = Math.min(18, (config.depth || 12) + 1);
    if (next === config.depth) return;
    config.depth = next;
    updateHudControls();
    saveConfigPatch({ depth: next });
    lastStateKey = '';
  });

  ca2MpvDec.addEventListener('click', () => {
    const next = Math.max(1, (config.multipv || 5) - 1);
    if (next === config.multipv) return;
    config.multipv = next;
    updateHudControls();
    saveConfigPatch({ multipv: next });
    lastStateKey = '';
  });

  ca2MpvInc.addEventListener('click', () => {
    const next = Math.min(5, (config.multipv || 5) + 1);
    if (next === config.multipv) return;
    config.multipv = next;
    updateHudControls();
    saveConfigPatch({ multipv: next });
    lastStateKey = '';
  });

  ca2AutoEloToggle.addEventListener('change', () => {
    config.autoElo = ca2AutoEloToggle.checked;
    updateHudControls();
    saveConfigPatch({ autoElo: config.autoElo });
    lastStateKey = '';
  });

  ca2ArrowsToggle.addEventListener('change', () => {
    config.showArrows = ca2ArrowsToggle.checked;
    saveConfigPatch({ showArrows: config.showArrows });
    if (!config.showArrows) clearArrows();
    else if (currentRequestIsMyTurn && lastClassifiedMoves.length) renderArrows(lastClassifiedMoves);
    else if (!currentRequestIsMyTurn && config.showPremove && lastPremoves.length) renderArrows(lastPremoves, { dashed: true });
  });

  ca2PremoveToggle.addEventListener('change', () => {
    config.showPremove = ca2PremoveToggle.checked;
    saveConfigPatch({ showPremove: config.showPremove });
    if (!config.showPremove && !currentRequestIsMyTurn) clearArrows();
    lastStateKey = '';
  });

  ca2OpeningMode.addEventListener('change', () => {
    config.openingMode = ca2OpeningMode.value;
    updateHudControls();
    saveConfigPatch({ openingMode: config.openingMode });
    lastStateKey = '';
  });

  ca2OpeningSelect.addEventListener('change', () => {
    config.selectedOpening = ca2OpeningSelect.value;
    saveConfigPatch({ selectedOpening: config.selectedOpening });
    lastStateKey = '';
  });

  updateHudControls();

  let isEngineReady = false;
  let currentPvMap = {};
  let currentFen = '';
  let currentRequestId = 0;
  let currentRequestIsMyTurn = true;
  let currentRequestStage = 'my_turn';
  let pendingOppMove = '';

  if (isContextValid()) {
    try {
      chrome.runtime.onMessage.addListener((msg) => {
        if (opts.bookMove && !opts.dashed && opts.bookMove.move && opts.bookMove.move.length >= 4) {
      const bm = opts.bookMove.move;
      const f1 = files.indexOf(bm[0]), r1 = parseInt(bm[1], 10) - 1;
      const f2 = files.indexOf(bm[2]), r2 = parseInt(bm[3], 10) - 1;
      const x1 = (isFlipped ? 7 - f1 : f1) * 12.5 + 6.25;
      const y1 = (isFlipped ? r1 : 7 - r1) * 12.5 + 6.25;
      const x2 = (isFlipped ? 7 - f2 : f2) * 12.5 + 6.25;
      const y2 = (isFlipped ? r2 : 7 - r2) * 12.5 + 6.25;
      const df = Math.abs(f2 - f1), dr = Math.abs(r2 - r1);
      const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
      if (isKnight) {
        const mx = df === 2 ? x2 : x1, my = df === 2 ? y1 : y2;
        const dx = x2 - mx, dy = y2 - my, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><path d="M ${x1} ${y1} L ${mx} ${my} L ${x2 - (dx / len) * 4.2} ${y2 - (dy / len) * 4.2}" fill="none" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="miter" marker-end="url(#arr-book)" /></g>`;
      } else {
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><line x1="${x1}" y1="${y1}" x2="${x2 - (dx / len) * 4.2}" y2="${y2 - (dy / len) * 4.2}" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" marker-end="url(#arr-book)" /></g>`;
      }
    }

    if (!isContextValid()) return;
    if (msg.target !== 'content') return;
    if (msg.type === 'error') {
      setHudStatus(`⚠️ <b>Lỗi Stockfish:</b> ${msg.message}`);
    } else if (msg.type === 'ready') {
      if (!isEngineReady) {
        isEngineReady = true;
        lastStateKey = '';
        setHudStatus('Sẵn sàng phân tích.');
      }
    } else if (msg.type === 'uci_line') {
      if (msg.requestId !== currentRequestId) return;
      const line = msg.line;
      if (line.startsWith('info') && line.includes(' pv ')) {
        const parts = line.split(' ');
        const mpvIdx = parts.includes('multipv') ? parseInt(parts[parts.indexOf('multipv') + 1], 10) : 1;
        const pvIdx = parts.indexOf('pv');
        const move = parts[pvIdx + 1];
        const premove = parts[pvIdx + 2] && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(parts[pvIdx + 2]) ? parts[pvIdx + 2] : '';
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

        currentPvMap[mpvIdx] = { rank: mpvIdx, move, premove, eval: evalStr, rawCp, continuation };
      } else if (line.startsWith('bestmove')) {
        const sorted = Object.keys(currentPvMap).map(Number).sort((a, b) => a - b).map(k => currentPvMap[k]);
        if (currentRequestStage === 'premove') {
          const classified = classifyMoves(currentFen, sorted);
          lastPremoves = classified;
          if (config.showArrows !== false && classified.length) {
            renderArrows(classified, { dashed: true });
          } else {
            clearArrows();
          }
          const rows = classified.slice(0, 5).map((m, idx) => {
            const iconUrl = getAssetUrl('icons/' + m.icon);
            if (!iconUrl) return '';
            const dotColor = RANK_ARROW_COLORS[idx] || m.color;
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;">
                <span style="display:flex;align-items:center;gap:6px;">
                  <span style="width:8px;height:8px;border-radius:50%;background:${dotColor};display:inline-block;flex-shrink:0;"></span>
                  <img src="${iconUrl}" style="width:16px;height:16px;">
                  <b>${m.move}</b>
                  <span style="color:${m.color};font-size:11px;">${m.label}</span>
                </span>
                <span style="background:#383531;padding:1px 6px;border-radius:4px;font-weight:bold;font-size:12px;">${m.eval}</span>
              </div>`;
          }).join('');
          setHudStatus(`⏳ Đang chờ đối phương đi... <span style="color:#aaa;font-size:11px;">(Dự kiến: <b>${pendingOppMove}</b>)</span>` + rows);
          return;
        }

        let updatedSnapshot = false;
        if (prevSnapshot && lastDetectedMove && sorted.length) {
          const review = classifyPlayedMove(
            lastDetectedMove,
            prevSnapshot.bestMove,
            prevSnapshot.bestCp,
            prevSnapshot.secondCp,
            sorted[0].rawCp,
            prevSnapshot.fen,
            prevSnapshot.prevWasBlunderOrMistake
          );
          if (review) {
            const iconUrl = getAssetUrl('icons/' + review.icon);
            if (iconUrl) {
              ca2Review.style.display = 'flex';
              ca2Review.innerHTML = `<img src="${iconUrl}" style="width:16px;height:16px;"><span>Nước vừa đi: <b>${lastDetectedMove}</b> — <span style="color:${review.color};font-weight:bold;">${review.label}</span></span>`;
              renderReviewBadge(lastDetectedMove, iconUrl);
            }
            prevSnapshot = {
              grid: currentGrid,
              fen: currentFen,
              bestMove: sorted[0].move,
              bestCp: sorted[0].rawCp,
              secondCp: sorted[1] ? sorted[1].rawCp : sorted[0].rawCp,
              prevWasBlunderOrMistake: review.label === 'Mistake' || review.label === 'Blunder'
            };
            updatedSnapshot = true;
          }
        }
        if (!updatedSnapshot && sorted.length && currentGrid) {
          prevSnapshot = {
            grid: currentGrid,
            fen: currentFen,
            bestMove: sorted[0].move,
            bestCp: sorted[0].rawCp,
            secondCp: sorted[1] ? sorted[1].rawCp : sorted[0].rawCp,
            prevWasBlunderOrMistake: false
          };
        }
        const classified = classifyMoves(currentFen, sorted);
        if (currentRequestIsMyTurn) {
          lastPremoves = [];
          renderSuggestions(classified);
        } else if (sorted.length) {
          updateWinBar(sorted[0].rawCp, currentFen.split(' ')[1] || 'w');
          const oppBestMove = sorted[0].move;
          if (config.showPremove !== false && oppBestMove && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(oppBestMove)) {
            currentRequestStage = 'premove';
            pendingOppMove = oppBestMove;
            currentRequestId += 1;
            currentPvMap = {};
            sendRuntimeMessage({
              target: 'offscreen',
              type: 'analyze',
              requestId: currentRequestId,
              fen: currentFen,
              moves: oppBestMove,
              multipv: config.multipv,
              depth: Math.max(config.depth || 12, 10),
              autoElo: false,
              skillLevel: 20
            });
          } else {
            lastPremoves = [];
            clearArrows();
            setHudStatus('⏳ Đang chờ đối phương đi...');
          }
        }
      }
      }
      });
    } catch {
      handleContextInvalidated();
    }
  }

  initTimer = setInterval(() => {
    if (!isContextValid()) {
      handleContextInvalidated();
      return;
    }
    if (isEngineReady) {
      clearInterval(initTimer);
      return;
    }
    sendRuntimeMessage({ target: 'offscreen', type: 'ping' });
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
    const topWin = cpToWinPct(topCp);
    const gapWin = topWin - cpToWinPct(secondCp);

    return moves.map((m, idx) => {
      if (idx === 0) {
        if (gapWin >= 15 && topCp >= -50 && isSacrifice(fen, m.move)) {
          return { ...m, label: 'Brilliant', icon: 'brilliant.png', color: '#1baca6' };
        } else if (gapWin >= 12 && topCp >= -50) {
          return { ...m, label: 'Great Move', icon: 'great.png', color: '#5c8bb0' };
        }
        return { ...m, label: 'Best Move', icon: 'best.png', color: '#96bc4b' };
      }
      const winLoss = Math.max(0, topWin - cpToWinPct(m.rawCp));
      if (winLoss <= 2) return { ...m, label: 'Excellent', icon: 'excellent.png', color: '#96bc4b' };
      if (winLoss <= 5) return { ...m, label: 'Good', icon: 'good.png', color: '#96af8b' };
      if (winLoss <= 10) return { ...m, label: 'Inaccuracy', icon: 'inaccuracy.gif', color: '#f7c631' };
      if (winLoss <= 20) return { ...m, label: 'Mistake', icon: 'mistake.png', color: '#e6912c' };
      return { ...m, label: 'Blunder', icon: 'blunder.gif', color: '#ca3431' };
    });
  }

  function cpToWinPct(cp) {
    return Math.max(0, Math.min(100, 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)));
  }

  function classifyPlayedMove(playedMove, bestMove, bestCp, secondCp, evalAfterCp, fenBefore, prevWasBlunderOrMistake) {
    if (!playedMove || bestCp === undefined || evalAfterCp === undefined) return null;
    const afterCp = -evalAfterCp;
    const winBefore = cpToWinPct(bestCp);
    const winAfter = cpToWinPct(afterCp);
    const winLoss = Math.max(0, winBefore - winAfter);
    const gapWin = winBefore - cpToWinPct(secondCp ?? bestCp);

    if (playedMove === bestMove || winLoss <= 0.5) {
      if (gapWin >= 15 && afterCp >= -50 && isSacrifice(fenBefore, playedMove)) {
        return { label: 'Brilliant', icon: 'brilliant.png', color: '#1baca6' };
      }
      if (gapWin >= 12 && afterCp >= -50) {
        return { label: 'Great Move', icon: 'great.png', color: '#5c8bb0' };
      }
      return { label: 'Best Move', icon: 'best.png', color: '#96bc4b' };
    }
    if (prevWasBlunderOrMistake && winLoss >= 15) return { label: 'Miss', icon: 'miss.png', color: '#96af8b' };
    if (winLoss <= 2) return { label: 'Excellent', icon: 'excellent.png', color: '#96bc4b' };
    if (winLoss <= 5) return { label: 'Good', icon: 'good.png', color: '#96af8b' };
    if (winLoss <= 10) return { label: 'Inaccuracy', icon: 'inaccuracy.gif', color: '#f7c631' };
    if (winLoss <= 20) return { label: 'Mistake', icon: 'mistake.png', color: '#e6912c' };
    return { label: 'Blunder', icon: 'blunder.gif', color: '#ca3431' };
  }

  function detectLastMove(prevGrid, currGrid) {
    if (!prevGrid || !currGrid) return null;
    const files = 'abcdefgh';
    const emptied = [], filled = [];
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        if (prevGrid[r][f] === currGrid[r][f]) continue;
        const sq = files[f] + (8 - r);
        if (prevGrid[r][f] && !currGrid[r][f]) emptied.push({ sq, piece: prevGrid[r][f] });
        else if (currGrid[r][f]) filled.push({ sq, piece: currGrid[r][f] });
      }
    }
    if (emptied.length === 2 && filled.length === 1) {
      const targetFile = filled[0].sq[0];
      const pawnFrom = emptied.find(e => (e.piece === 'P' || e.piece === 'p') && e.sq[0] !== targetFile);
      return pawnFrom ? pawnFrom.sq + filled[0].sq : null;
    }
    if (emptied.length === 0 || emptied.length > 2 || filled.length === 0 || filled.length > 2) return null;
    if (emptied.length === 2) {
      const kingFrom = emptied.find(e => e.piece === 'K' || e.piece === 'k');
      const kingTo = filled.find(e => e.piece === 'K' || e.piece === 'k');
      if (kingFrom && kingTo) return kingFrom.sq + kingTo.sq;
      return null;
    }
    let promo = '';
    if ((emptied[0].piece === 'P' || emptied[0].piece === 'p') && filled[0].piece !== emptied[0].piece) {
      promo = filled[0].piece.toLowerCase();
    }
    return emptied[0].sq + filled[0].sq + promo;
  }

  function clearReview() {
    prevSnapshot = null;
    lastDetectedMove = null;
    if (ca2Review) {
      ca2Review.style.display = 'none';
      ca2Review.innerHTML = '';
    }
    const b = getActiveBoard();
    if (!b) return;
    const old = (b.shadowRoot || b).querySelector('#coach-review-layer');
    if (old) old.remove();
  }

  function renderReviewBadge(move, iconUrl) {
    const board = getActiveBoard();
    if (!board || !move || move.length < 4) return;
    const root = board.shadowRoot || board;
    const old = root.querySelector('#coach-review-layer');
    if (old) old.remove();
    const isFlipped = board.classList.contains('flipped');
    const files = 'abcdefgh';
    const f2 = files.indexOf(move[2]), r2 = parseInt(move[3], 10) - 1;
    if (f2 < 0 || r2 < 0) return;
    const x2 = (isFlipped ? 7 - f2 : f2) * 12.5;
    const y2 = (isFlipped ? r2 : 7 - r2) * 12.5;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'coach-review-layer';
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:998;';
    svg.innerHTML = `<image href="${iconUrl}" x="${x2 + 0.5}" y="${y2 + 0.5}" width="4.5" height="4.5" />`;
    root.appendChild(svg);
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

  function extractPremoves(sortedMoves) {
    const seen = new Set();
    const out = [];
    for (const m of sortedMoves) {
      if (!m.premove || seen.has(m.premove)) continue;
      seen.add(m.premove);
      out.push({
        move: m.premove,
        oppMove: m.move,
        eval: m.eval,
        color: '#5c8bb0'
      });
    }
    return out;
  }

  const RANK_ARROW_COLORS = ['#1baca6', '#5c8bb0', '#96bc4b', '#e6912c', '#ca3431'];

  function renderArrows(moves, opts = {}) {
    if (!isContextValid() || !config.showArrows) return;
    const board = getActiveBoard();
    const visibleMoves = moves.slice(0, 5);
    if (!board || !visibleMoves.length) return;
    const isFlipped = board.classList.contains('flipped');
    const root = board.shadowRoot || board;
    clearArrows();

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'coach-arrow-layer';
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999;';

    const headLen = opts.dashed ? 3.2 : 4.2;
    const headWidth = opts.dashed ? 3.2 : 4.4;
    let defs = '<defs>';
    visibleMoves.forEach((m, idx) => {
      const arrowColor = RANK_ARROW_COLORS[idx] || m.color;
      defs += `<marker id="arr-${idx}" markerUnits="userSpaceOnUse" markerWidth="${headLen}" markerHeight="${headWidth}" refX="0" refY="${headWidth / 2}" orient="auto"><polygon points="0 0, ${headLen} ${headWidth / 2}, 0 ${headWidth}" fill="${arrowColor}" /></marker>`;
    });
    if (opts.bookMove && !opts.dashed) {
      defs += `<marker id="arr-book" markerUnits="userSpaceOnUse" markerWidth="4.2" markerHeight="4.4" refX="0" refY="2.2" orient="auto"><polygon points="0 0, 4.2 2.2, 0 4.4" fill="#a88865" /></marker>`;
    }
    defs += '</defs>';

    let groups = '';
    const files = 'abcdefgh';
    const dashAttr = opts.dashed ? ' stroke-dasharray="1.8 1.4"' : '';
    const width = opts.dashed ? 1.3 : 2.3;

    for (let i = visibleMoves.length - 1; i >= 0; i--) {
      const m = visibleMoves[i];
      if (!m.move || m.move.length < 4) continue;
      const f1 = files.indexOf(m.move[0]), r1 = parseInt(m.move[1], 10) - 1;
      const f2 = files.indexOf(m.move[2]), r2 = parseInt(m.move[3], 10) - 1;
      const x1 = (isFlipped ? 7 - f1 : f1) * 12.5 + 6.25;
      const y1 = (isFlipped ? r1 : 7 - r1) * 12.5 + 6.25;
      const x2 = (isFlipped ? 7 - f2 : f2) * 12.5 + 6.25;
      const y2 = (isFlipped ? r2 : 7 - r2) * 12.5 + 6.25;

      const df = Math.abs(f2 - f1), dr = Math.abs(r2 - r1);
      const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
      const arrowColor = RANK_ARROW_COLORS[i] || m.color;
      const opacity = opts.dashed ? (i === 0 ? 0.85 : 0.72) : (i === 0 ? 0.85 : 0.78);

      if (isKnight) {
        const mx = df === 2 ? x2 : x1;
        const my = df === 2 ? y1 : y2;
        const dx = x2 - mx, dy = y2 - my;
        const len = Math.hypot(dx, dy) || 1;
        const ex = x2 - (dx / len) * headLen;
        const ey = y2 - (dy / len) * headLen;
        groups += `<g opacity="${opacity}"><path d="M ${x1} ${y1} L ${mx} ${my} L ${ex} ${ey}" fill="none" stroke="${arrowColor}" stroke-width="${width}"${dashAttr} stroke-linecap="butt" stroke-linejoin="miter" marker-end="url(#arr-${i})" /></g>`;
      } else {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const ex = x2 - (dx / len) * headLen;
        const ey = y2 - (dy / len) * headLen;
        groups += `<g opacity="${opacity}"><line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${arrowColor}" stroke-width="${width}"${dashAttr} stroke-linecap="butt" marker-end="url(#arr-${i})" /></g>`;
      }
    }

    if (opts.bookMove && !opts.dashed && opts.bookMove.move && opts.bookMove.move.length >= 4) {
      const bm = opts.bookMove.move;
      const f1 = files.indexOf(bm[0]), r1 = parseInt(bm[1], 10) - 1;
      const f2 = files.indexOf(bm[2]), r2 = parseInt(bm[3], 10) - 1;
      const x1 = (isFlipped ? 7 - f1 : f1) * 12.5 + 6.25;
      const y1 = (isFlipped ? r1 : 7 - r1) * 12.5 + 6.25;
      const x2 = (isFlipped ? 7 - f2 : f2) * 12.5 + 6.25;
      const y2 = (isFlipped ? r2 : 7 - r2) * 12.5 + 6.25;
      const df = Math.abs(f2 - f1), dr = Math.abs(r2 - r1);
      const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
      if (isKnight) {
        const mx = df === 2 ? x2 : x1, my = df === 2 ? y1 : y2;
        const dx = x2 - mx, dy = y2 - my, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><path d="M ${x1} ${y1} L ${mx} ${my} L ${x2 - (dx / len) * 4.2} ${y2 - (dy / len) * 4.2}" fill="none" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="miter" marker-end="url(#arr-book)" /></g>`;
      } else {
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        groups += `<g opacity="0.9"><line x1="${x1}" y1="${y1}" x2="${x2 - (dx / len) * 4.2}" y2="${y2 - (dy / len) * 4.2}" stroke="#a88865" stroke-width="2.5" stroke-linecap="butt" marker-end="url(#arr-book)" /></g>`;
      }
    }

    if (!isContextValid()) return;
    svg.innerHTML = defs + groups;
    root.appendChild(svg);
  }

  function renderSuggestions(moves) {
    if (!isContextValid()) {
      handleContextInvalidated();
      return;
    }
    if (!moves.length) return;
    lastClassifiedMoves = moves;

    const turn = currentFen.split(' ')[1] || 'w';
    updateWinBar(moves[0].rawCp, turn);

    if (config.showArrows !== false) {
      renderArrows(moves);
    } else {
      clearArrows();
    }

    const rows = moves.slice(0, 5).map((m, idx) => {
      const iconUrl = getAssetUrl('icons/' + m.icon);
      if (!iconUrl) return null;
      const dotColor = RANK_ARROW_COLORS[idx] || m.color;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;">
          <span style="display:flex;align-items:center;gap:6px;">
            <span style="width:8px;height:8px;border-radius:50%;background:${dotColor};display:inline-block;flex-shrink:0;"></span>
            <img src="${iconUrl}" style="width:16px;height:16px;">
            <b>${m.move}</b>
            <span style="color:#aaa;font-size:11px;">${m.label}</span>
          </span>
          <span style="background:#383531;padding:1px 6px;border-radius:4px;font-weight:bold;font-size:12px;">${m.eval}</span>
        </div>`;
    });

    if (!isContextValid() || rows.includes(null)) return;
    setHudStatus(rows.join(''));
  }

  function getBoardState() {
    const board = getActiveBoard();
    if (!board) return null;
    const root = board.shadowRoot || board;
    const pieceMap = { wp: 'P', wn: 'N', wb: 'B', wr: 'R', wq: 'Q', wk: 'K', bp: 'p', bn: 'n', bb: 'b', br: 'r', bq: 'q', bk: 'k' };
    const grid = Array.from({ length: 8 }, () => Array(8).fill(''));
    const pieceSquares = {}, highlights = [];
    let count = 0, whiteKingCount = 0, blackKingCount = 0;

    for (const el of root.querySelectorAll('.piece')) {
      const cls = typeof el.className === 'string' ? el.className : '';
      if (!cls) continue;
      const tokens = cls.split(/\s+/);
      const sq = tokens.find(t => /^square-\d\d$/.test(t));
      const type = tokens.find(t => pieceMap[t]);
      if (!sq || !type) continue;
      const coords = sq.split('-')[1];
      const f = parseInt(coords[0], 10) - 1, r = 8 - parseInt(coords[1], 10);
      if (r >= 0 && r < 8 && f >= 0 && f < 8) {
        const fenChar = pieceMap[type];
        if ((fenChar === 'P' || fenChar === 'p') && (r === 0 || r === 7)) return null;
        grid[r][f] = fenChar;
        pieceSquares[coords] = type;
        count++;
        if (fenChar === 'K') whiteKingCount++;
        else if (fenChar === 'k') blackKingCount++;
      }
    }
    if (count === 0 || count > 32 || whiteKingCount !== 1 || blackKingCount !== 1) return null;

    for (const el of root.querySelectorAll('.highlight')) {
      const cls = typeof el.className === 'string' ? el.className : '';
      const sq = cls.split(/\s+/).find(t => /^square-\d\d$/.test(t));
      if (sq) highlights.push(sq.split('-')[1]);
    }

    let turn = 'w';
    let turnSource = 'default';
    let isBottom = null;
    const isFlipped = board.classList.contains('flipped');
    const activeClock = document.querySelector('.clock-player-turn');

    if (activeClock) {
      isBottom = activeClock.closest('.board-layout-bottom') !== null;
      if (!isBottom && !activeClock.closest('.board-layout-top')) {
        const clockRect = activeClock.getBoundingClientRect();
        const boardRect = board.getBoundingClientRect();
        isBottom = (clockRect.top + clockRect.height / 2) > (boardRect.top + boardRect.height / 2);
      }
      turn = isBottom ? (isFlipped ? 'b' : 'w') : (isFlipped ? 'w' : 'b');
      turnSource = 'clock';
    } else if (prevSnapshot && prevSnapshot.grid) {
      const moved = detectLastMove(prevSnapshot.grid, grid);
      if (moved && moved.length >= 4) {
        const toCoords = String(files.indexOf(moved[2]) + 1) + moved[3];
        if (pieceSquares[toCoords]) {
          turn = pieceSquares[toCoords].startsWith('w') ? 'b' : 'w';
          turnSource = 'prevGrid';
        }
      }
    }

    if (turnSource === 'default') {
      for (const h of highlights) {
        if (pieceSquares[h]) {
          turn = pieceSquares[h].startsWith('w') ? 'b' : 'w';
          turnSource = 'highlight';
          break;
        }
      }
    }

    let castling = '';
    if (grid[7][4] === 'K') { if (grid[7][7] === 'R') castling += 'K'; if (grid[7][0] === 'R') castling += 'Q'; }
    if (grid[0][4] === 'k') { if (grid[0][7] === 'r') castling += 'k'; if (grid[0][0] === 'r') castling += 'q'; }
    if (!castling) castling = '-';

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
      isMyTurn: turn === (isFlipped ? 'b' : 'w'),
      isFlipped,
      turn,
      turnSource,
      activeClockFound: Boolean(activeClock),
      isBottom,
      highlights,
      count,
      grid
    };
  }

  let lastStateKey = '';
  let lastUrl = location.href;

  analysisTimer = setInterval(() => {
    if (!isContextValid()) {
      handleContextInvalidated();
      return;
    }
    if (!config.enabled || !isEngineReady) return;
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      lastStateKey = '';
      clearArrows();
      clearReview();
    }

    const state = getBoardState();
    if (!state) return;

    const key = state.fen + '|' + state.isMyTurn + '|' + config.multipv + '|' + config.depth;
    if (key === lastStateKey) return;
    lastStateKey = key;

    if (prevSnapshot && prevSnapshot.fen !== state.fen) {
      lastDetectedMove = detectLastMove(prevSnapshot.grid, state.grid);
    }
    currentGrid = state.grid;

    if (!state.isMyTurn) {
      clearArrows();
      setHudStatus('⏳ Đang chờ đối phương đi...');
    }

    const oppElo = (state.isMyTurn && config.autoElo) ? getOpponentElo() : null;
    const eloParams = (state.isMyTurn && config.autoElo && oppElo) ? eloToEngineParams(oppElo) : null;
    const effectiveDepth = state.isMyTurn
      ? (eloParams ? eloParams.depth : config.depth)
      : Math.max(config.depth || 12, 10);
    updateHudControls();

    currentFen = state.fen;
    currentPvMap = {};
    currentRequestId += 1;
    currentRequestIsMyTurn = state.isMyTurn;
    currentRequestStage = state.isMyTurn ? 'my_turn' : 'opp_review';
    pendingOppMove = '';
    console.debug('[ChessAssistant]', { requestId: currentRequestId, fen: state.fen, isFlipped: state.isFlipped, turn: state.turn, turnSource: state.turnSource, activeClockFound: state.activeClockFound, isBottom: state.isBottom, highlights: state.highlights, isMyTurn: state.isMyTurn, count: state.count, oppElo, effectiveDepth });
    sendRuntimeMessage({
      target: 'offscreen',
      type: 'analyze',
      requestId: currentRequestId,
      fen: state.fen,
      multipv: state.isMyTurn ? config.multipv : 1,
      depth: effectiveDepth,
      autoElo: Boolean(state.isMyTurn && config.autoElo && oppElo),
      opponentElo: oppElo,
      skillLevel: (state.isMyTurn && eloParams) ? eloParams.skillLevel : 20
    });
  }, 600);
})();
