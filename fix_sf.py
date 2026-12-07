import glob
import os
import subprocess

BASE_DIR = r"C:\Users\Administrator\Downloads\chess assistant 2.0"
SRC_DIR = os.path.join(BASE_DIR, "stockfish", "src")
EMSDK_BAT = os.path.join(BASE_DIR, "emsdk", "emsdk_env.bat")
OUT_FILE = os.path.join(BASE_DIR, "engine", "stockfish.js")

# 1. Tự động ghi đè worker_bridge.js (bỏ _malloc, dùng Module.ccall)
bridge_code = """var Module = typeof Module !== 'undefined' ? Module : {};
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
"""

with open(os.path.join(SRC_DIR, "worker_bridge.js"), "w", encoding="utf-8") as f:
    f.write(bridge_code)
print("[OK] Da cap nhat worker_bridge.js")

# 2. Tự động gom toàn bộ file .cpp và biên dịch ra engine\stockfish.js
cpp_files = (
    glob.glob(os.path.join(SRC_DIR, "*.cpp"))
    + glob.glob(os.path.join(SRC_DIR, "nnue", "*.cpp"))
    + glob.glob(os.path.join(SRC_DIR, "nnue", "features", "*.cpp"))
    + glob.glob(os.path.join(SRC_DIR, "syzygy", "*.cpp"))
)
rel_files = " ".join(os.path.relpath(p, SRC_DIR) for p in cpp_files)

os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)

cmd = (
    f'call "{EMSDK_BAT}" && '
    f'em++ -O3 -std=c++17 -DNDEBUG -DIS_64BIT -DUSE_POPCNT -DNNUE_EMBEDDING_OFF '
    f'{rel_files} '
    f'--pre-js worker_bridge.js '
    f'--embed-file nn-1a298aa575a0.nnue '
    f'-s WASM=1 -s SINGLE_FILE=1 '
    f'-sEXPORTED_FUNCTIONS=_main,_sf_command '
    f'-sEXPORTED_RUNTIME_METHODS=ccall '
    f'-s INITIAL_MEMORY=369098752 -s STACK_SIZE=16777216 -s ASSERTIONS=0 '
    f'-s ALLOW_MEMORY_GROWTH=1 -s EXIT_RUNTIME=0 -s ENVIRONMENT=worker '
    f'-o "{OUT_FILE}"'
)

print("[...] Dang bien dich stockfish.js (mat khoang 1-2 phut)...")
res = subprocess.run(cmd, cwd=SRC_DIR, shell=True)
if res.returncode == 0:
    print("[OK] Bien dich thanh cong!")
else:
    print("[LOI] Bien dich that bai, ma loi:", res.returncode)