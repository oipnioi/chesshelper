const enabledEl = document.getElementById('enabled');
const autoEloEl = document.getElementById('autoElo');
const showArrowsEl = document.getElementById('showArrows');
const showPremoveEl = document.getElementById('showPremove');
const multipvEl = document.getElementById('multipv');
const depthEl = document.getElementById('depth');

chrome.storage.local.get({ enabled: true, autoElo: false, showArrows: true, showPremove: true, multipv: 5, depth: 12 }, (cfg) => {
  enabledEl.checked = cfg.enabled;
  autoEloEl.checked = cfg.autoElo;
  showArrowsEl.checked = cfg.showArrows;
  showPremoveEl.checked = cfg.showPremove;
  multipvEl.value = Math.min(5, Math.max(1, parseInt(cfg.multipv, 10) || 5));
  depthEl.value = cfg.depth;
});

function save() {
  chrome.storage.local.set({
    enabled: enabledEl.checked,
    autoElo: autoEloEl.checked,
    showArrows: showArrowsEl.checked,
    showPremove: showPremoveEl.checked,
    multipv: Math.min(5, Math.max(1, parseInt(multipvEl.value, 10) || 5)),
    depth: Math.min(18, Math.max(1, parseInt(depthEl.value, 10) || 12))
  });
}

enabledEl.addEventListener('change', save);
autoEloEl.addEventListener('change', save);
showArrowsEl.addEventListener('change', save);
showPremoveEl.addEventListener('change', save);
multipvEl.addEventListener('change', save);
depthEl.addEventListener('change', save);
