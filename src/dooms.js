/* Crimes of Yore: dooms (v0.61).

   The rare, very hard events. From the cellars on, now and then a floor is not an ordinary floor. You are told the moment you arrive, there is
   a short while in which you may go back the way you came (and the floor is ordinary when you return), and if you stay it takes the whole
   floor. Won, each gives something.

     The Great Tun bursts (Liquor Cellar)  Wood groans somewhere down the galleries. Then the biggest tun on the floor gives way, and wine comes
                                           up the galleries a pace at a time and does not stop. Shallow where it has just arrived, over your
                                           head a few breaths later: the swimming rules hold, and a man in iron goes under. Every rat on the
                                           floor comes up ahead of it, and through you. The end by the way on stays dry; reach it. Whoever is
                                           still on the floor when the wine has found its level finds the cellarer's strongbox floated up there.

   The others on paper (the Decimation, the Inquisitor's Progress, the line wakes, and those in the appendix of notes/v061_design.md) come
   with their zones. Every number is in D.DOOM. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, fl = Math.floor;
  if (!g || !R3) return;
  function err(e) { COY.errors = COY.errors || []; if (COY.errors.length < 40) COY.errors.push('doom: ' + (e && e.message ? e.message : e)); }
  function say(s, c) { g.log(s, c || '#c8a0b0'); }

  var DM = D.DOOM = {
    tun: { zone: 'cellar', chance: 1 / 14, omen: 7, step: 0.6, deep: 12, dry: 9, far: 30, drain: 20, drainStep: 0.25, rats: 12, ratsDeeper: 1, rate: 2.2, music: 'crypt',
      box: { items: 3, rank: 5, gold: [120, 220] } }
  };
  var T = DM.tun;
  /* wine on the floor: its own ground, red-black and wet */
  if (R3.GROUND && !R3.GROUND.wine) { R3.GROUND.wine = ['wave', [76, 12, 30], 0.5, 0.85]; if (R3.GIDS.indexOf('wine') < 0) R3.GIDS.push('wine'); }
  var GWINE = R3.GIDS.indexOf('wine'); COY.wineG = GWINE;   /* the minimap draws it red, not blue */

  // ------------------------------------------------------------------ which floors
  function idxOf(fid) { return +String(fid).split('#')[1] || 0; }
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { if (F && run && String(fid).split('#')[0] === T.zone && fid !== run.startFid && !F.doom && !F.reserve && !F.breach) { var rng = COY.RNG((F.seed ^ 0xd0035) >>> 0);
        var boss = F.spawn.foes.some(function (q) { return D.FOES[q.id] && D.FOES[q.id].boss; }), tuns = F.props.filter(function (q) { return (q.id === 'greattun' || q.id === 'tun') && q.cel; });
        if (rng() < T.chance && !boss && tuns.length) F.doom = { kind: 'tun', state: 0 }; } } catch (e) { err(e); }
    return F; };

  // ------------------------------------------------------------------ the flood
  var live = typeof WeakMap !== 'undefined' ? new WeakMap() : null, pressWas = null;
  function press(on) { var s = COY.settings && COY.settings.auto; if (!s) return; if (on) { if (pressWas === null) { pressWas = s.press; s.press = 1; } } else if (pressWas !== null) { s.press = pressWas; pressWas = null; } }
  /* the low end: the great tun farthest from the way on, behind the hero, near enough that what follows is a race and not a rumour */
  function origin(F) { var n = F.n, dE = new Int16Array(n * n), dS0 = new Int16Array(n * n), best = null, bs = -1e9; F.bfs(fl(F.end.x), fl(F.end.y), dE, 0, function () { return true; }); F.bfs(fl(F.start.x), fl(F.start.y), dS0, 0, function () { return true; }); var si = fl(F.start.y) * n + fl(F.start.x), dS = dE[si];
    F.props.forEach(function (q) { if (q.id !== 'greattun' && !(q.id === 'tun' && q.cel)) return; var fv = [[0, 1], [1, 0], [0, -1], [-1, 0]][q.rot], x = fl(q.x + fv[0] * 0.9), y = fl(q.y + fv[1] * 0.9), i = y * n + x; if (F.wall[i] || F.block[i] || dE[i] < 0 || dS0[i] < 0) return;
      var near = dS0[i], sc = dE[i] - dS + (q.id === 'greattun' ? 6 : 0); if (near < 6) sc -= 200; if (near > T.far) sc -= (near - T.far) * 3; if (sc > bs) { bs = sc; best = { tun: q, x: x, y: y, i: i }; } });
    return best; }
  function wet(F, i) { F.water[i] = 1; F.ground[i] = GWINE; }
  function burst(F) { var Dm = F.doom, n = F.n, o = origin(F); if (!o) { Dm.state = 'off'; return; }
    F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; });
    var dO = new Int16Array(n * n), dE = new Int16Array(n * n); F.bfs(o.x, o.y, dO, 0, function () { return true; }); F.bfs(fl(F.end.x), fl(F.end.y), dE, 0, function () { return true; });
    var max = 0, buckets = [], i; for (i = 0; i < n * n; i++) { var d = dO[i]; if (d < 0 || dE[i] < 0 || dE[i] < T.dry) continue; (buckets[d] = buckets[d] || []).push(i); if (d > max) max = d; }
    if (!F.deep) F.deep = new Uint8Array(n * n);
    if (!F.gcol[GWINE]) F.gcol[GWINE] = R3.GROUND.wine[1].slice(); if (F.tex && F.tex.g && !F.tex.g[GWINE]) { F.tex.g[GWINE] = []; for (var v = 0; v < 4; v++) F.tex.g[GWINE].push(R3.tileTex('wine', F.gcol[GWINE], v, F.seed % 9973)); }
    var L = { buckets: buckets, max: max, ring: -1, deepRing: -1, acc: 0, t: 0, at: [], rats: T.rats + Math.max(0, (F.tier || 0) - (D.tier ? D.tier(T.zone) : 5)) * T.ratsDeeper, ratAcc: 0, o: o };
    if (live) live.set(F, L); else F._flood = L;
    o.tun.burst = 1; o.tun.cups = 0; o.tun.dry = 1; Dm.state = 'flood'; Dm.ox = o.x + 0.5; Dm.oy = o.y + 0.5;
    g.shake(10); if (A && A.sfx) { A.sfx('boom'); A.sfx('thunder'); } g.noise(30);
    say(o.tun.id === 'greattun' ? 'With a sound like a wall coming down, a great tun down the galleries gives way.' : 'With a sound like a wall coming down, a whole rank of tuns down the galleries gives way, one into the next.', '#ff5030'); say('Wine is coming up the cellars, black in the lamplight, and it is rising. The end by the way on is higher.', '#ff9060');
    /* which way is up: the galleries slope, and the wine says so. The way on is known from here */
    var ex = F.exit || F.end; if (ex) { if (F.exit) F.exit.found = true; var ex0 = fl(ex.x), ey0 = fl(ex.y), dx, dy; for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) { var si = (ey0 + dy) * n + ex0 + dx; if (si >= 0 && si < n * n) F.seen[si] = 1; } F.fogDirty = true; say('The floor slopes under your feet. You know now which way is up.', '#c8a0b0'); } }
  function flood(F, L, d) { var Dm = F.doom, changed = [], i, k;
    L.t += d; L.acc += d;
    while (L.acc >= T.step && L.ring < L.max) { L.acc -= T.step; L.ring++; L.at[L.ring] = L.t; var b = L.buckets[L.ring]; if (b) for (k = 0; k < b.length; k++) { wet(F, b[k]); changed.push(b[k]); } }
    while (L.deepRing < L.ring && L.t - L.at[L.deepRing + 1] >= T.deep) { L.deepRing++; var b2 = L.buckets[L.deepRing]; if (b2) for (k = 0; k < b2.length; k++) F.deep[b2[k]] = 1; }
    if (changed.length && g.repaintTiles) g.repaintTiles(F, changed); if (changed.length) F.fogDirty = true;
    /* the rats come up ahead of it */
    if (L.rats > 0) { L.ratAcc += d * T.rate; while (L.ratAcc >= 1 && L.rats > 0) { L.ratAcc -= 1; L.rats--; var e = g.spawnFoe('rat', L.o.x + 0.5 + (g.rng() - 0.5) * 1.5, L.o.y + 0.5 + (g.rng() - 0.5) * 1.5, { plain: 1, noElite: 1, noTorch: 1 }); if (e && !e.dead) { e.aware = 2; e.doomSent = 1; } } }
    if (L.ring >= L.max && L.deepRing >= L.ring) done(F, L, true); void i; }
  function finishNow(F, L) { var k, r; for (r = L.ring + 1; r <= L.max; r++) { var b = L.buckets[r]; if (b) for (k = 0; k < b.length; k++) wet(F, b[k]); } for (r = 0; r <= L.max; r++) { var b2 = L.buckets[r]; if (b2) for (k = 0; k < b2.length; k++) F.deep[b2[k]] = 1; } L.ring = L.deepRing = L.max; done(F, L, false); }
  function done(F, L, here) { var Dm = F.doom; Dm.state = 'done'; Dm.drainT = T.drain; Dm.drainR = L.max; Dm.drainAcc = 0; Dm.buckets = L.buckets; press(false);
    if (!here) return; say('The wine has found its level. It stops, a hand\u2019s breadth from the dry end, and goes still.', '#a0e0a0');
    var n = F.n, ex = F.end, spot = null, t, a; for (t = 0; t < 80 && !spot; t++) { a = t * 2.4; var r = 1.6 + t * 0.06, x = ex.x + Math.cos(a) * r, y = ex.y + Math.sin(a) * r, i = fl(y) * n + fl(x); if (F.free(x, y, 0.4) && !F.water[i]) spot = { x: x, y: y }; }
    if (!spot) spot = { x: ex.x + 1, y: ex.y }; F.objs.push({ type: 'chest', x: spot.x, y: spot.y, locked: false, trapped: false, mimic: false, strong: 1 });
    say('Something has floated up against the dry steps and grounded there: a strongbox, iron-bound, the cellarer\u2019s mark burned into the lid.', '#ffd060'); }

  // ------------------------------------------------------------------ arriving and leaving
  var ef0 = g.enterFloor; g.enterFloor = function (fid) { var F0 = g.F, p0 = g.p;
    try { if (F0 && F0.doom && p0) { var Dm = F0.doom, L = live ? live.get(F0) : F0._flood;
        if (Dm.state === 'omen') { Dm.state = 'declined'; press(false); say('Behind you, far off, a great deal of wine finds its level. When you come back, it will have drained into the sumps.', '#a8a0b0'); }
        else if (Dm.state === 'flood' && L) finishNow(F0, L); } } catch (e) { err(e); }
    var r = ef0.apply(g, arguments);
    try { var F = g.F, p = g.p; if (F && F.doom && F.doom.state === 0 && p) { if (Math.hypot(p.x - F.start.x, p.y - F.start.y) < 5 && !(g.run.lastDoom && g.run.lastDoom.z === T.zone && Math.abs(g.run.lastDoom.i - idxOf(F.id)) <= 1)) {
          F.doom.state = 'omen'; F.doom.t = T.omen; g.run.lastDoom = { z: T.zone, i: idxOf(F.id) }; g.run.dooms = (g.run.dooms || 0) + 1; press(true);
          say('Somewhere down the galleries, wood is groaning: one long, deep sound, like a ship\u2019s timbers in a gale.', '#ff9060'); say('Every rat on this floor has gone quiet. The stair down is still behind you.', '#c8a0b0'); g.shake(2); }
        else F.doom.state = 'off'; } } catch (e) { err(e); }
    return r; };
  var lastT = -1, lastRun = null;
  var sim0 = g.sim; if (sim0) g.sim = function (dt) { var r = sim0.apply(g, arguments);
    try { var run = g.run, F = g.F, p = g.p; if (!run || !F || !p) return r; if (lastRun !== run) { lastRun = run; lastT = run.time; press(false); } var d = run.time - lastT; lastT = run.time; var Dm = F.doom; if (!Dm || run.over) { if (run.over) press(false); return r; } if (!(d > 0) || d > 5) return r;
      if (Dm.state === 'omen') { Dm.t -= d; if (Dm.t <= 0) burst(F); }
      else if (Dm.state === 'done' && Dm.buckets) { Dm.drainT -= d; if (Dm.drainT <= 0) { if (Dm.drainR === Dm.buckets.length - 1 || Dm.drainR === undefined) {} Dm.drainAcc += d; while (Dm.drainAcc >= T.drainStep && Dm.drainR >= 0) { Dm.drainAcc -= T.drainStep; var bb = Dm.buckets[Dm.drainR--]; if (bb) for (var q = 0; q < bb.length; q++) F.deep[bb[q]] = 0; } if (Dm.drainR < 0) { Dm.buckets = null; Dm.state = 'spent'; if (live) live.delete(F); else delete F._flood; say('The wine has sunk away into the sumps. What is left is a red tidemark and the smell.', '#a8a0b0'); } } }
      else if (Dm.state === 'flood') { var L = live ? live.get(F) : F._flood; if (!L) { Dm.state = 'done'; press(false); } else flood(F, L, d); }
      /* the strongbox: a chest, and more than a chest */
      F.objs.forEach(function (o) { if (o.strong && o.open && !o.paid) { o.paid = 1; var B = T.box, i; for (i = 0; i < B.items; i++) { try { g.dropAt(g.randItem(null, B.rank), o.x + (i - 1) * 0.6, o.y + 0.7); } catch (e) { err(e); } } (g.area.gold || F.gold).push({ x: o.x - 0.5, y: o.y + 0.8, v: g.rng.int(B.gold[0], B.gold[1]) }); say('Dry inside. The cellarer kept his accounts in it, and the takings of forty years.', '#ffd060'); } });
    } catch (e) { err(e); } return r; };
  /* what a doom sends is worth nothing; only winning it is */
  var low = 0, kill0 = g.kill; g.kill = function (e) { var was = low; low = e && e.doomSent && !e.tame ? 1 : 0; try { return kill0.apply(g, arguments); } finally { low = was; } };
  var ax0 = g.addXp; if (ax0) g.addXp = function (n) { if (low) return; return ax0.apply(g, arguments); };
  /* the music turns while it is happening */
  var am0 = D.areaMusic; if (am0) D.areaMusic = function (F) { if (F && F.doom && (F.doom.state === 'omen' || F.doom.state === 'flood')) return T.music; return am0.apply(D, arguments); };
  g.doomState = function () { var F = g.F; return F && F.doom ? F.doom.state : null; };
  g.doomStart = function (F) { F = F || g.F; if (!F) return false; F.doom = { kind: 'tun', state: 'omen', t: 0 }; return true; };
})(typeof window !== 'undefined' ? window : globalThis);
