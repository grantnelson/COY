#!/usr/bin/env python3
"""Summary of whole-run logs written by sim.sh. One line per kit, then what killed them and what they spent their time on.
Road: cells 0-6, torture rooms 7-13, labour pit 14-20, laboratory 21-27, overseers 28-34, cellar 35-40, the keep from 41."""
import json, sys, statistics as st, collections
R = []
for f in sys.argv[1:]:
    for l in open(f):
        if l.startswith('RUN '):
            try: R.append(json.loads(l[4:]))
            except Exception: pass
        elif 'rror' in l and 'agent-proxy' not in l: print('LOG:', l.strip()[:200])
if not R: print('no runs in', sys.argv[1:]); sys.exit(0)
kits = sorted(set(r['kit'] for r in R))
for k in kits:
    rr = [r for r in R if r['kit'] == k]; n = len(rr); rung = sorted(r['rung'] for r in rr); T = sum(r['t'] for r in rr) or 1
    reach = lambda a: sum(1 for x in rung if x >= a)
    rest = sum(r['all'].get('resting', 0) for r in rr) / T
    print(f"{k:8s} n{n:<3d} rungs {rung} | median {st.median(rung):g} | points mean {st.mean(r['pts'] for r in rr):.0f} median {st.median(r['pts'] for r in rr):.0f} | out of cells {reach(7)}/{n} | through torture {reach(14)}/{reach(7)} | through pit {reach(21)}/{reach(14)} | keep {reach(41)} | dead<5min {sum(1 for r in rr if r['over'] and r['t'] < 300)} | alive at cap {sum(1 for r in rr if not r['over'])} | level mean {st.mean(r['lvl'] for r in rr):.1f} | kills/min {st.mean(r['kills'] / max(1, r['t']) * 60 for r in rr):.1f} | resting {rest * 100:.0f}% | life lost/10min {sum(sum(r['src'].values()) for r in rr) / T * 600:.0f}")
    c = collections.Counter(r['cause'].replace('Killed by ', '') for r in rr if r['over']); print('         killed by:', ', '.join(f"{a} x{b}" for a, b in c.most_common(8)))
    a = collections.Counter()
    for r in rr:
        for s, v in r['all'].items(): a[s.split(' ')[0] if s.startswith('fighting') else s] += v
    print('         time on:', ', '.join(f"{s} {v / T * 100:.0f}%" for s, v in a.most_common(9)))
    u = collections.Counter()
    for r in rr:
        for s2, v in (r.get('use') or {}).items(): u[s2] += v
    if u: print('         crafts used per 10 min:', ', '.join(f"{s2} {v / T * 600:.1f}" for s2, v in u.most_common(14)), '| vigils at the end:', collections.Counter(r.get('vig', '') for r in rr).most_common(3))
    if any(r.get('err') for r in rr): print('         ERRORS:', [str(r.get('err'))[:160] for r in rr if r.get('err')][:3])
