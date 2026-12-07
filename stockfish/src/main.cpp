#include <iostream>
#include <memory>
#include <string>
#include <utility>

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#endif

#include "attacks.h"
#include "misc.h"
#include "position.h"
#include "tune.h"
#include "uci.h"

using namespace Stockfish;

static std::unique_ptr<UCIEngine> global_uci;

#ifdef __EMSCRIPTEN__
extern "C" {
  EMSCRIPTEN_KEEPALIVE
  void sf_command(const char* cmd) {
    if (global_uci && cmd) {
      global_uci->execute(std::string(cmd));
    }
  }
}
#endif

int main(int argc, char* argv[]) {
    std::cout << engine_info() << std::endl;

    Attacks::init();
    Position::init();

    auto cli = CommandLine(argc, argv);
    global_uci = std::make_unique<UCIEngine>(std::move(cli));

    Tune::init(global_uci->engine_options());

#ifndef __EMSCRIPTEN__
    global_uci->loop();
#endif

    return 0;
}