#!/bin/bash
# Crimes of Yore: check a file of beginnings.   tools/starts/check.sh <severity 1-5> <file.json>
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; f="$ROOT/test/_starts_$$.js"
{ sed -n '/^if (args.includes(.--speedprobe.))/,$!p' "$ROOT/test/headless.js"; cat "$ROOT/tools/starts/check_tail.js"; } > "$f"
(cd "$ROOT/test" && SEV="$1" FILE="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")" node "$f" 2>&1 | grep "^CHECK\|^  warn\|^  BAD"); rm -f "$f"
