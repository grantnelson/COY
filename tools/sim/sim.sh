#!/bin/bash
# Crimes of Yore: simulation harness. Runs from whichever copy of the project it lives in.
#
#   tools/sim/sim.sh runs  <tag> <kits> <nRuns> [firstSeed] [js]     whole mortal autoplay runs (kits: comma list, runs cycle through it)
#   tools/sim/sim.sh arena <tag> <kit>  <level> <floor> <scenarios> [n] [js]   set battles, n fights each
#   tools/sim/sim.sh stage <tag> <floor> <level> [kits] [n] [js]      a par hero set down on a floor far up the road (env GEAR, FLOORS, MAXT)
#   tools/sim/sim.sh sum   <tag> [<tag> ...]                          summary of runs logs
#
# js is evaluated before anything starts, e.g. "D.CRAFT.off=1" (the game without crafts) or "D.CRAFTS.brace.cd=6".
# Env: MAXT game seconds a run may last (3600), WALL real seconds a run may last (2000), SIMOUT where logs go (/tmp/sim_<folder>).
# One process, one core. Do not start a second while one is running in the same copy unless you have a core to spare.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; OUT="${SIMOUT:-/tmp/sim_$(basename "$ROOT")}"; mkdir -p "$OUT"; mode="$1"; tag="$2"
head() { sed -n '/^if (args.includes(.--speedprobe.))/,$!p' "$ROOT/test/headless.js"; }
case "$mode" in
  runs) f="$ROOT/test/_sim_${tag}.js"; { head; cat "$ROOT/tools/sim/runs_tail.js"; } > "$f"
        (cd "$ROOT/test" && KITS="$3" SEEDS="$4" FROM="${5:-0}" PRE="$6" MAXT="${MAXT:-3600}" WALL="${WALL:-2000}" node "$f" > "$OUT/$tag.log" 2>&1); rm -f "$f"; python3 "$ROOT/tools/sim/summary.py" "$OUT/$tag.log" ;;
  arena) f="$ROOT/test/_sim_${tag}.js"; { head; cat "$ROOT/tools/sim/arena_tail.js"; } > "$f"
        (cd "$ROOT/test" && KN="$3" LV="$4" FID="$5" SC="$6" N="${7:-16}" PRE="$8" MODE=bold TAG="$tag" node "$f" 2>&1 | grep "^ARENA\|^  \|rror" > "$OUT/$tag.arena"); rm -f "$f"; cat "$OUT/$tag.arena" ;;
  stage) f="$ROOT/test/_sim_${tag}.js"; { head; cat "$ROOT/tools/sim/stage_tail.js"; } > "$f"
        (cd "$ROOT/test" && FID="$3" LV="$4" KN="${5:-melee,ranged,elem,rogue}" N="${6:-4}" PRE="$7" node "$f" 2>&1 | grep "^STAGE\|rror" > "$OUT/$tag.stage"); rm -f "$f"; grep "^STAGESUM\|rror" "$OUT/$tag.stage" ;;
  sum) shift; for t in "$@"; do echo "== $t"; python3 "$ROOT/tools/sim/summary.py" "$OUT/$t.log"; done ;;
  *) sed -n 2,11p "$0" ;;
esac
