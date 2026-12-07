(function (globalScope) {
  const OPENINGS = [
    // White Openings
    { id: 'italian_game', name: 'Italian Game', category: 'White Openings', color: 'w', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4']] },
    { id: 'ruy_lopez', name: 'Ruy Lopez', category: 'White Openings', color: 'w', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5']] },
    { id: 'fried_liver', name: 'Fried Liver Attack', category: 'White Openings', color: 'w', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'f3g5', 'd7d5', 'e4d5', 'f6d5', 'g5f7']] },
    { id: 'queens_gambit', name: "Queen's Gambit", category: 'White Openings', color: 'w', lines: [['d2d4', 'd7d5', 'c2c4']] },
    { id: 'london_system', name: 'London System', category: 'White Openings', color: 'w', lines: [['d2d4', 'd7d5', 'c1f4'], ['d2d4', 'g8f6', 'c1f4']] },
    { id: 'catalan', name: 'Catalan Opening', category: 'White Openings', color: 'w', lines: [['d2d4', 'g8f6', 'c2c4', 'e7e6', 'g2g3']] },

    // White Gambits
    { id: 'alien_gambit', name: 'Alien Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'g8f6', 'e4g5', 'h7h6', 'g5f7', 'e8f7', 'g1f3']] },
    { id: 'martian_gambit', name: 'Martian Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'c8f5', 'e4g5', 'f5g6', 'g1f3', 'h7h6', 'g5e6', 'f7e6', 'f3e5']] },
    {
      id: 'viking_gambit',
      name: 'Viking Gambit',
      category: 'White Gambits',
      color: 'w',
      lines: [
        ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'c8f5', 'e4g5', 'f5g6', 'g1f3', 'h7h6', 'g5e6'],
        ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'b8d7', 'e4g5', 'h7h6', 'g5e6'],
        ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'b8d7', 'e4g5', 'g8f6', 'f1d3', 'e7e6', 'g1f3', 'h7h6', 'g5e6']
      ]
    },
    { id: 'evans_gambit', name: 'Evans Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'b2b4']] },
    { id: 'kings_gambit', name: "King's Gambit", category: 'White Gambits', color: 'w', lines: [['e2e4', 'e7e5', 'f2f4']] },
    { id: 'vienna_gambit', name: 'Vienna Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'e7e5', 'b1c3', 'g8f6', 'f2f4']] },
    { id: 'danish_gambit', name: 'Danish Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'e7e5', 'd2d4', 'e5d4', 'c2c3']] },
    { id: 'scotch_gambit', name: 'Scotch Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'd2d4', 'e5d4', 'f1c4']] },
    { id: 'smith_morra', name: 'Smith-Morra Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'c7c5', 'd2d4', 'c5d4', 'c2c3']] },
    { id: 'halloween_gambit', name: 'Halloween Gambit', category: 'White Gambits', color: 'w', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'b1c3', 'g8f6', 'f3e5', 'c6e5', 'd2d4']] },
    { id: 'blackmar_diemer', name: 'Blackmar-Diemer Gambit', category: 'White Gambits', color: 'w', lines: [['d2d4', 'd7d5', 'e2e4', 'd5e4', 'b1c3', 'g8f6', 'f2f3']] },

    // Black Defenses
    { id: 'sicilian_najdorf', name: 'Sicilian Najdorf', category: 'Black Defenses', color: 'b', lines: [['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'a7a6']] },
    { id: 'sicilian_dragon', name: 'Sicilian Dragon', category: 'Black Defenses', color: 'b', lines: [['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'g7g6']] },
    { id: 'french_defense', name: 'French Defense', category: 'Black Defenses', color: 'b', lines: [['e2e4', 'e7e6', 'd2d4', 'd7d5']] },
    { id: 'caro_kann', name: 'Caro-Kann Defense', category: 'Black Defenses', color: 'b', lines: [['e2e4', 'c7c6', 'd2d4', 'd7d5']] },
    { id: 'scandinavian', name: 'Scandinavian Defense', category: 'Black Defenses', color: 'b', lines: [['e2e4', 'd7d5']] },
    { id: 'kings_indian', name: "King's Indian Defense", category: 'Black Defenses', color: 'b', lines: [['d2d4', 'g8f6', 'c2c4', 'g7g6', 'b1c3', 'f8g7', 'e2e4', 'd7d6']] },
    { id: 'slav_defense', name: 'Slav Defense', category: 'Black Defenses', color: 'b', lines: [['d2d4', 'd7d5', 'c2c4', 'c7c6']] },
    { id: 'nimzo_indian', name: 'Nimzo-Indian Defense', category: 'Black Defenses', color: 'b', lines: [['d2d4', 'g8f6', 'c2c4', 'e7e6', 'b1c3', 'f8b4']] },
    { id: 'dutch_defense', name: 'Dutch Defense', category: 'Black Defenses', color: 'b', lines: [['d2d4', 'f7f5']] },

    // Black Gambits
    { id: 'stafford_gambit', name: 'Stafford Gambit', category: 'Black Gambits', color: 'b', lines: [['e2e4', 'e7e5', 'g1f3', 'g8f6', 'f3e5', 'b8c6']] },
    { id: 'traxler', name: 'Traxler Counterattack', category: 'Black Gambits', color: 'b', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'f3g5', 'f8c5']] },
    { id: 'rousseau_gambit', name: 'Rousseau Gambit', category: 'Black Gambits', color: 'b', lines: [['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f7f5']] },
    { id: 'latvian_gambit', name: 'Latvian Gambit', category: 'Black Gambits', color: 'b', lines: [['e2e4', 'e7e5', 'g1f3', 'f7f5']] },
    { id: 'englund_gambit', name: 'Englund Gambit', category: 'Black Gambits', color: 'b', lines: [['d2d4', 'e7e5']] },
    { id: 'budapest_gambit', name: 'Budapest Gambit', category: 'Black Gambits', color: 'b', lines: [['d2d4', 'g8f6', 'c2c4', 'e7e5']] },
    { id: 'benko_gambit', name: 'Benko Gambit', category: 'Black Gambits', color: 'b', lines: [['d2d4', 'g8f6', 'c2c4', 'c7c5', 'd4d5', 'b7b5']] },
    { id: 'albin_countergambit', name: 'Albin Countergambit', category: 'Black Gambits', color: 'b', lines: [['d2d4', 'd7d5', 'c2c4', 'e7e5']] }
  ];

  function createStartState() {
    return {
      grid: [
        ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
        ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
        ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
        ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
      ],
      turn: 'w',
      castling: { K: true, Q: true, k: true, q: true }
    };
  }

  function applyUciMove(state, uci) {
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) {
      throw new Error('Invalid UCI move: ' + uci);
    }
    const files = 'abcdefgh';
    const f1 = files.indexOf(uci[0]), r1 = 8 - parseInt(uci[1], 10);
    const f2 = files.indexOf(uci[2]), r2 = 8 - parseInt(uci[3], 10);
    const piece = state.grid[r1][f1];
    if (!piece) throw new Error('No piece at ' + uci.slice(0, 2) + ' for move ' + uci);

    const isWhite = piece === piece.toUpperCase();
    if ((state.turn === 'w') !== isWhite) {
      throw new Error('Wrong turn for move ' + uci);
    }

    // En passant capture
    if ((piece === 'P' || piece === 'p') && f1 !== f2 && !state.grid[r2][f2]) {
      state.grid[r1][f2] = '';
    }

    // Castling rook move
    if ((piece === 'K' || piece === 'k') && Math.abs(f2 - f1) === 2) {
      const rookFromF = f2 > f1 ? 7 : 0;
      const rookToF = f2 > f1 ? 5 : 3;
      state.grid[r1][rookToF] = state.grid[r1][rookFromF];
      state.grid[r1][rookFromF] = '';
    }

    // Update castling rights
    if (piece === 'K') { state.castling.K = false; state.castling.Q = false; }
    if (piece === 'k') { state.castling.k = false; state.castling.q = false; }
    if (uci.slice(0, 2) === 'h1' || uci.slice(2, 4) === 'h1') state.castling.K = false;
    if (uci.slice(0, 2) === 'a1' || uci.slice(2, 4) === 'a1') state.castling.Q = false;
    if (uci.slice(0, 2) === 'h8' || uci.slice(2, 4) === 'h8') state.castling.k = false;
    if (uci.slice(0, 2) === 'a8' || uci.slice(2, 4) === 'a8') state.castling.q = false;

    let movedPiece = piece;
    if (uci[4]) {
      movedPiece = isWhite ? uci[4].toUpperCase() : uci[4].toLowerCase();
    }
    state.grid[r2][f2] = movedPiece;
    state.grid[r1][f1] = '';
    state.turn = state.turn === 'w' ? 'b' : 'w';
  }

  function stateToKey(state) {
    const rows = state.grid.map(row => {
      let empty = 0, out = '';
      for (const cell of row) {
        if (!cell) empty++;
        else { if (empty) { out += empty; empty = 0; } out += cell; }
      }
      if (empty) out += empty;
      return out;
    });
    let c = '';
    if (state.castling.K) c += 'K';
    if (state.castling.Q) c += 'Q';
    if (state.castling.k) c += 'k';
    if (state.castling.q) c += 'q';
    return `${rows.join('/')} ${state.turn} ${c || '-'}`;
  }

  function normalizeFenKey(fen) {
    const parts = (fen || '').trim().split(/\s+/);
    if (parts.length < 3) return '';
    return `${parts[0]} ${parts[1]} ${parts[2]}`;
  }

  const autoIndex = Object.create(null);
  const manualIndex = Object.create(null);

  for (const op of OPENINGS) {
    const opMap = Object.create(null);
    for (const line of op.lines) {
      const st = createStartState();
      for (const move of line) {
        const key = stateToKey(st);
        if (st.turn === op.color) {
          if (!opMap[key]) opMap[key] = move;
          if (!autoIndex[key]) autoIndex[key] = [];
          if (!autoIndex[key].some(e => e.id === op.id && e.move === move)) {
            autoIndex[key].push({ id: op.id, name: op.name, category: op.category, color: op.color, move });
          }
        }
        applyUciMove(st, move);
      }
    }
    manualIndex[op.id] = opMap;
  }

  function lookupOpening(fen, mode, selectedId, playerColor) {
    const key = normalizeFenKey(fen);
    if (!key || mode === 'off') return null;

    if (mode === 'manual') {
      const op = OPENINGS.find(o => o.id === selectedId);
      if (!op) return null;
      const move = manualIndex[op.id]?.[key] || null;
      return move ? { id: op.id, name: op.name, category: op.category, color: op.color, move } : { id: op.id, name: op.name, outOfBook: true };
    }

    const matches = autoIndex[key];
    if (!matches || !matches.length) return null;
    return matches.find(m => m.color === playerColor) || null;
  }

  globalScope.ChessAssistantOpenings = {
    OPENINGS,
    lookupOpening,
    normalizeFenKey,
    applyUciMove,
    createStartState,
    stateToKey
  };
})(typeof window !== 'undefined' ? window : globalThis);
