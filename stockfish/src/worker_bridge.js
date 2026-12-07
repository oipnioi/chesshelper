var Module = typeof Module !== 'undefined' ? Module : {};
var runtimeReady = false;

Module.print = function(text) {
  self.postMessage(text);
};
Module.printErr = function(text) {
  console.error('[Stockfish]', text);
  self.postMessage('ERROR: ' + text);
};
Module.onRuntimeInitialized = function() {
  runtimeReady = true;
};

self.onmessage = function(e) {
  if (typeof e.data !== 'string') return;
  if (runtimeReady && typeof Module.ccall === 'function') {
    try {
      Module.ccall('sf_command', null, ['string'], [e.data]);
    } catch (err) {
      var msg = (err && err.message) ? err.message : String(err);
      console.error('[Stockfish ccall]', msg);
      self.postMessage('ERROR: ' + msg);
    }
  }
};
