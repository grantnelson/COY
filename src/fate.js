/* Crimes of Yore: the luck of the row you wake on.
   Every run rolls its start on a bell curve (three dice added together). Most starts land near the middle. About one in ten leans kind: fewer things on
   the row, weaker, and a second bandage in the locker. About one in ten leans cruel: more of them, stronger. In between it slides smoothly.
   It touches only the floor you wake on, and the game tells you when the row is unusually quiet or unusually restless, so the risk can be read. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  D.FATE = { foes: 0.35, hp: 0.18, dmg: 0.15, tail: 0.44 };   // at the far ends: this many more or fewer creatures on the row, this much more or less health and bite; beyond `tail` the start counts as kind or cruel
  D.fateOf = function (seed) { var r = COY.RNG(COY.hashStr(String(seed) + ':fate')); return (r() + r() + r() - 1.5) / 1.5; };   // -1 (kind) to +1 (cruel), bell-shaped: about 10% beyond 0.44 on each side
  D.fateName = function (t) { return t <= -D.FATE.tail ? 'kind' : t >= D.FATE.tail ? 'cruel' : 'even'; };
  g.fate = function () { var run = g.run; if (!run) return 0; if (run.fate === undefined) run.fate = g.noFate ? 0 : D.fateOf(run.seed); return run.fate; };
  var sf0 = g.spawnFoe;
  g.spawnFoe = function () { var e = sf0.apply(g, arguments); if (!e || e.dead || e.tame || !g.F || !g.run || e.threat === undefined && e.maxHp === undefined) return e;
    if (g.F.id === g.run.startFid && !D.noEase) { var t = g.fate(); if (t) { var hm = 1 + D.FATE.hp * t; e.maxHp = Math.max(3, Math.round(e.maxHp * hm)); e.hp = Math.max(1, Math.round(e.hp * hm)); e.dmgMul = (e.dmgMul || 1) * (1 + D.FATE.dmg * t); } } return e; };
  var st0 = g.start;
  g.start = function () { var r = st0.apply(g, arguments), p = g.p, F = g.F, run = g.run; if (!p || !F || !run || F.id !== run.startFid) return r; var t = g.fate(), live = g.foes.filter(function (e) { return !e.dead && !e.tame && !e.first && !e.def.boss && !e.carries; }), n = Math.round(live.length * D.FATE.foes * Math.abs(t)), i;
    run.fateFoes = 0;
    if (t < 0) { live.sort(function (a, b) { return g.dist(b, p) - g.dist(a, p); }); var far = live.filter(function (e) { return g.dist(e, p) > 7; }); for (i = 0; i < n && far.length; i++) { var e = far.splice(Math.floor(g.rng() * far.length), 1)[0]; e.dead = true; e.gone = true; run.fateFoes--; } g.foes = F.foesLive = g.foes.filter(function (q) { return !q.gone; }); }
    else if (t > 0) for (i = 0; i < n && live.length; i++) { var src = live[Math.floor(g.rng() * live.length)]; if (g.dist(src, p) < 7) continue; var c = g.spawnFoe(src.id, src.x + (g.rng() - 0.5) * 2, src.y + (g.rng() - 0.5) * 2, {}); if (c && !c.dead) run.fateFoes++; }
    var kind = D.fateName(t);
    if (kind === 'kind') { var L = F.jail && F.jail.locker, b = g.mkItem('bandage', { buc: 0 }); b.q = 1; b.buc = 0; if (L && L.items && !L.open) L.items.push({ it: b, slot: null, lit: false }); else g.give(b, true); g.log('The row is quiet tonight. Quieter than it has any right to be.', '#a0d0ff'); }
    if (kind === 'cruel') g.log('The row is restless tonight. Too many feet, too many voices.', '#ff9060');
    return r; };
})(typeof window !== 'undefined' ? window : globalThis);
