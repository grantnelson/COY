#!/usr/bin/env python3
# Crimes of Yore: pool whole-run logs across kits. Usage: pool.py <log> [<log> ...]   (each argument may be "name=log1,log2")
import sys, json, statistics as st
def load(paths):
    rows = []
    for p in paths:
        for line in open(p, errors='ignore'):
            if line.startswith('RUN '):
                try: rows.append(json.loads(line[4:]))
                except Exception: pass
    return rows
for arg in sys.argv[1:]:
    name, paths = (arg.split('=', 1) + [None])[:2] if '=' in arg else (arg.split('/')[-1], arg)
    rows = load(paths.split(','))
    n = len(rows)
    if not n: print(name, 'no runs'); continue
    r = [x['rung'] for x in rows]
    cells = sum(1 for v in r if v >= 7); tort = sum(1 for v in r if v >= 14); pit = sum(1 for v in r if v >= 21); keep = sum(1 for v in r if v >= 41)
    kills = {}
    for x in rows:
        if x.get('over') and x.get('cause') != 'alive':
            c = str(x['cause']).replace('Killed by ', ''); kills[c] = kills.get(c, 0) + 1
    top = sorted(kills.items(), key=lambda kv: -kv[1])[:10]
    errs = sum(1 for x in rows if x.get('err'))
    print('%-10s n%-3d | out of cells %d/%d (%d%%) | through torture %d/%d (%d%%) | through pit %d/%d (%d%%) | keep %d | median rung %s | points median %d mean %d | level mean %.1f | errors %d' % (
        name, n, cells, n, 100 * cells // n, tort, cells, 100 * tort // max(1, cells), pit, tort, 100 * pit // max(1, tort), keep, st.median(r), st.median([x['pts'] for x in rows]), st.mean([x['pts'] for x in rows]), st.mean([x['lvl'] for x in rows]), errs))
    print('           killed by: ' + ', '.join('%s x%d' % kv for kv in top))
