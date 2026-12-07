const enabledEl = document.getElementById('enabled');
const autoEloEl = document.getElementById('autoElo');
const showArrowsEl = document.getElementById('showArrows');
const showPremoveEl = document.getElementById('showPremove');
const openingModeEl = document.getElementById('openingMode');
const selectedOpeningEl = document.getElementById('selectedOpening');
const multipvEl = document.getElementById('multipv');
const depthEl = document.getElementById('depth');

(function populateOpenings() {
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
    selectedOpeningEl.appendChild(og);
  }
})();

function syncOpeningRowState() {
  selectedOpeningEl.disabled = openingModeEl.value !== 'manual';
  selectedOpeningEl.style.opacity = openingModeEl.value === 'manual' ? '1' : '0.5';
}

chrome.storage.local.get(
  {
    enabled: true,
    autoElo: false,
    showArrows: true,
    showPremove: true,
    openingMode: 'auto',
    selectedOpening: 'alien_gambit',
    multipv: 5,
    depth: 12
  },
  (cfg) => {
    enabledEl.checked = cfg.enabled;
    autoEloEl.checked = cfg.autoElo;
    showArrowsEl.checked = cfg.showArrows;
    showPremoveEl.checked = cfg.showPremove;
    openingModeEl.value = cfg.openingMode || 'auto';
    selectedOpeningEl.value = cfg.selectedOpening || 'alien_gambit';
    multipvEl.value = Math.min(5, Math.max(1, cfg.multipv || 5));
    depthEl.value = cfg.depth;
    syncOpeningRowState();
  }
);

function save() {
  syncOpeningRowState();
  chrome.storage.local.set({
    enabled: enabledEl.checked,
    autoElo: autoEloEl.checked,
    showArrows: showArrowsEl.checked,
    showPremove: showPremoveEl.checked,
    openingMode: openingModeEl.value,
    selectedOpening: selectedOpeningEl.value,
    multipv: Math.min(5, Math.max(1, parseInt(multipvEl.value, 10) || 5)),
    depth: Math.min(18, Math.max(1, parseInt(depthEl.value, 10) || 12))
  });
}

enabledEl.addEventListener('change', save);
autoEloEl.addEventListener('change', save);
showArrowsEl.addEventListener('change', save);
showPremoveEl.addEventListener('change', save);
openingModeEl.addEventListener('change', save);
selectedOpeningEl.addEventListener('change', save);
multipvEl.addEventListener('change', save);
depthEl.addEventListener('change', save);
