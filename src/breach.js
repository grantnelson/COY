/* Crimes of Yore: breaches (v0.61).

   A way in that is not a way out. From the cellars on, a floor in six has one: a mouth in the wall beside the road that something else uses.
   It is not a door for you. Walk past it and what lives behind it comes through, in surges, until it has spent itself or you have shut it.

     web-choked culvert   A drain arch under the wall, grey with web. Spiders. Fire shuts it: the web burns back into the dark.
     rat run              The foot of the wall gnawed through. Rats, many. Kick the fallen brick back into it.
     gnome crack          A crack the deep gnomes cut and propped with timber the length of your arm. Knock out the prop.
     sally port           A narrow iron door the garrison uses, left on the latch. Soldiers. Drop the bar.

   What comes through is worth less than the same thing met on the road (D.BREACH.xp), so a mouth is not a farm. Let it spend itself and
   there is something behind it worth having; shut it early and there is not. Nothing is drawn round it and nothing counts down: you are told
   once, in the log, and after that you have your ears. Every number is in D.BREACH. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, fl = Math.floor, cos = Math.cos, sin = Math.sin;
  if (!g || !R3 || !D.ROOMS || !D.ROOMS.addModels) return;
  function err(e) { COY.errors = COY.errors || []; if (COY.errors.length < 40) COY.errors.push('breach: ' + (e && e.message ? e.message : e)); }
  function say(s, c) { g.log(s, c || '#c8a0b0'); }

  var B = D.BREACH = {
    from: 'cellar', chance: 0.16,                 /* the first zone that has them; how many floors have one */
    near: 4, creep: 2.2, hear: 7,                 /* walking past it this close wakes it; creeping, this close; a noise this near does too */
    wait: 1.6,                                    /* seconds between the first sound and the first of them */
    surges: [3, 5], gap: 7, rate: 2,              /* surges; seconds from one starting to the next; how many a second come out */
    size: 3, deeper: 0.5, most: 6,                /* in a surge: this many, and one more for every two tiers past the cellars */
    great: 0.2, greatSurges: 2, greatSize: 2, greatMost: 8, greatCache: 3,   /* one mouth in five is an old one: twice the surges, more in each, and what comes last has a name */
    xp: 0.4,                                      /* what one of them is worth beside the same thing met on the road */
    cache: { items: [1, 2], gold: [20, 60] },
    kinds: {
      culvert: { n: 'web-choked culvert', foes: [['spider', 1]], mul: 1, last: 'spider', styles: /wood|keep|jail|stone|town|cave|canyon/,
        wake: 'The web in the culvert mouth shivers, all of it at once. Something has felt you go by.', come: 'They come out of the culvert over each other, legs first.', more: 'The web bellies out again.', lastSay: 'The culvert goes quiet. Then something larger pulls itself through.',
        spent: 'Nothing else comes. The web hangs in rags.', shut: 'The web takes the fire and carries it back into the dark, hissing. Nothing else is coming out of there.', act: 'Put your torch to the web', actT: 1.5, cacheSay: 'Wound in silk behind the arch: what they had not finished with.' },
      ratrun: { n: 'rat run', foes: [['rat', 1]], mul: 1.7, last: 'rat', styles: /wood|keep|jail|stone|town/,
        wake: 'A scuttling starts in the wall beside you and runs along it, keeping pace.', come: 'Rats pour out of the foot of the wall like water out of a pipe.', more: 'More of them. The wall is full.', lastSay: 'The run empties. One more comes out, slowly, and it is not small.',
        spent: 'The wall is quiet.', shut: 'You kick the fallen brick back into the hole and stamp it home. Things scream behind it, and go away.', act: 'Kick the brick back into the run', actT: 3, cacheSay: 'In the nest behind the wall: what rats carry off because it shines.' },
      crack: { n: 'gnome crack', foes: [['deepgnome', 1]], mul: 1, last: 'deepgnome', styles: /cave|canyon|pit|wood|tunnel/,
        wake: 'A light the colour of a rotten tooth comes on inside the crack in the wall. Then another behind it.', come: 'They come out of the crack sideways, one after another, not hurrying, picks in their hands.', more: 'Another lamp in the crack. Another.', lastSay: 'The lamps stop coming. The last one out has to turn its shoulders to get through.',
        spent: 'The crack is dark.', shut: 'You knock the little prop out with your heel. The crack groans, sags and shuts on whatever was in it.', act: 'Knock out the pit-prop', actT: 2.5, cacheSay: 'Where the crack opened out: a gnomes\u2019 cache, sorted by weight.' },
      sally: { n: 'sally port', foes: [['manatarms', 3], ['arbalist', 1]], mul: 1, last: 'sergeant', styles: /keep|yard|stone|town|camp/,
        wake: 'A latch lifts behind the narrow door in the wall. Somebody on the other side says a number.', come: 'The sally port opens and the garrison comes out of it in file.', more: 'Boots behind the door. The next file.', lastSay: 'No more boots. Then one pair, unhurried.',
        spent: 'The door stands open on an empty stair.', shut: 'You put your shoulder to the door and drop the bar across it. Fists on the other side, and then orders, and then nothing.', act: 'Drop the bar across the door', actT: 2, cacheSay: 'On the stair behind the door: a guardroom shelf.' }
    }
  };
  /* the deep gnome: not a goblin. Grey as the rock, a lamp where a face should catch the light, and it does not speak */
  D.FOES.deepgnome = { id: 'deepgnome', n: 'deep gnome', rig: 'human', P: { h: 0.6, bulk: 1.2, skin: [118, 120, 132], garb: 'rags', top: [46, 44, 44], legs: [36, 34, 34], weapon: 'warhammer', hair: 0, stoop: 0.3, mask: 'half', cloak: [40, 38, 40], glowWeapon: [150, 170, 90] }, lv: 9, hp: 24, dmg: [4, 9], spd: 3.3, ac: 2, ai: 'melee', tags: 'gnome', lore: 'They cut their own roads through the rock and prop them with timber the length of your arm. They do not speak, they do not hurry, and they do not like what walks over their roof.' };

  // ------------------------------------------------------------------ the mouths
  var M = R3.M, K = R3.kit, bx = R3.box, cp = R3.cap, sp = R3.sph;
  var HOLE = M([6, 5, 6], 0, 1), BRICK = M([98, 58, 48], 0.1, 6, { n: 0.6 }), DBRICK = M([62, 40, 36], 0.1, 6, { n: 0.6 }), STONE = M([92, 90, 96], 0.1, 6, { n: 0.5 }), WEB = M([206, 206, 214], 0.2, 8, { a: 0.55 }), SOOT = M([20, 18, 18], 0.05, 4, { n: 0.4 }), RUST = M([96, 56, 38], 0.3, 10, { n: 0.6 }), IRON = M([52, 52, 58], 0.6, 24, { n: 0.3 }), OAK = M([84, 58, 36], 0.08, 6, { n: 0.5 }), DOAK = M([50, 34, 24], 0.1, 8, { n: 0.4 }), STRAW = M([150, 130, 74], 0.05, 4, { n: 0.5 }), LAMP = M([190, 200, 120], 0, 1, { e: 0.9 }), RUB = M([74, 68, 66], 0.1, 6, { n: 0.6 });
  function arch(b, f, w, h, z, m) { bx(b, f, -w, 0, z, w, h, z + 0.01, m); R3.disc(b, f, [0, h, z + 0.011], w, m, 'z'); }
  var SET = {
    br_culvert: [function (b, c) { var f = K.face(c, 0), shut = (R3.curV | 0) === 1, i;
      for (i = 0; i < 9; i++) { var a = Math.PI * i / 8; bx(b, f, cos(a) * 0.42 - 0.06, 0.3 + sin(a) * 0.4 - 0.05, -0.5, cos(a) * 0.42 + 0.06, 0.3 + sin(a) * 0.4 + 0.05, -0.44, i % 2 ? BRICK : DBRICK); } bx(b, f, -0.48, 0, -0.5, -0.36, 0.3, -0.44, BRICK); bx(b, f, 0.36, 0, -0.5, 0.48, 0.3, -0.44, DBRICK);
      arch(b, f, 0.34, 0.3, -0.46, shut ? SOOT : HOLE); R3.disc(b, f, [0, 0.006, -0.3], 0.3, shut ? SOOT : M([30, 34, 36], 0.6, 30));
      if (!shut) { for (i = 0; i < 7; i++) cp(b, f, [-0.34 + i * 0.11, 0.02, -0.44], [0.3 - i * 0.09, 0.62 - (i % 3) * 0.1, -0.44], 0.006, 0.006, WEB); for (i = 0; i < 5; i++) cp(b, f, [-0.36, 0.1 + i * 0.11, -0.44], [0.36, 0.14 + i * 0.1, -0.44], 0.005, 0.005, WEB); cp(b, f, [0.1, 0.5, -0.44], [0.3, 0.02, -0.1], 0.005, 0.005, WEB); cp(b, f, [-0.2, 0.45, -0.44], [-0.4, 0.02, -0.16], 0.005, 0.005, WEB); sp(b, f, [0.16, 0.34, -0.42], 0.05, WEB); sp(b, f, [-0.1, 0.2, -0.42], 0.04, WEB); }
      for (i = 0; i < 5; i++) cp(b, f, [-0.24 + i * 0.12, 0.012, -0.12], [-0.2 + i * 0.12, 0.012, 0.22], 0.012, 0.012, RUST); cp(b, f, [-0.28, 0.012, -0.1], [0.3, 0.012, -0.06], 0.014, 0.014, RUST); cp(b, f, [-0.24, 0.012, 0.2], [0.34, 0.012, 0.24], 0.014, 0.014, RUST);
    }, {}],
    br_ratrun: [function (b, c) { var f = K.face(c, 0), shut = (R3.curV | 0) === 1, i;
      if (!shut) { bx(b, f, -0.24, 0, -0.5, 0.24, 0.16, -0.49, HOLE); R3.disc(b, f, [-0.08, 0.16, -0.489], 0.16, HOLE, 'z'); R3.disc(b, f, [0.12, 0.14, -0.489], 0.12, HOLE, 'z'); R3.disc(b, f, [0, 0.006, -0.34], 0.26, SOOT); }
      for (i = 0; i < (shut ? 12 : 7); i++) { var x = shut ? -0.24 + (i % 6) * 0.095 : -0.4 + (i * 0.29 % 0.8), z = shut ? -0.46 + fl(i / 6) * 0.07 : -0.3 + (i * 0.17 % 0.3), y = shut ? fl(i / 6) * 0.05 + (i % 2) * 0.05 : 0; bx(b, f, x - 0.06, y, z - 0.035, x + 0.06, y + 0.06, z + 0.035, i % 2 ? BRICK : DBRICK); }
      for (i = 0; i < 10; i++) cp(b, f, [-0.3 + (i * 0.23 % 0.6), 0.01, -0.36 + (i * 0.11 % 0.34)], [-0.26 + (i * 0.23 % 0.6), 0.012, -0.3 + (i * 0.11 % 0.34)], 0.006, 0.006, STRAW);
      for (i = 0; i < 8; i++) sp(b, f, [-0.34 + (i * 0.31 % 0.7), 0.012, -0.2 + (i * 0.19 % 0.3)], 0.012, SOOT);
    }, {}],
    br_crack: [function (b, c) { var f = K.face(c, 0), shut = (R3.curV | 0) === 1, i, pts = [[-0.02, 0], [0.07, 0.3], [-0.05, 0.62], [0.06, 0.95], [-0.01, 1.3]];
      if (!shut) { for (i = 0; i + 1 < pts.length; i++) R3.quad(b, f, [pts[i][0] - 0.13 + i * 0.025, pts[i][1], -0.495], [pts[i][0] + 0.13 - i * 0.025, pts[i][1], -0.495], [pts[i + 1][0] + 0.1 - i * 0.025, pts[i + 1][1], -0.495], [pts[i + 1][0] - 0.1 + i * 0.025, pts[i + 1][1], -0.495], HOLE);
        bx(b, f, -0.2, 0, -0.5, -0.15, 0.52, -0.44, OAK); bx(b, f, 0.15, 0, -0.5, 0.2, 0.52, -0.44, OAK); bx(b, f, -0.24, 0.52, -0.5, 0.24, 0.58, -0.43, DOAK); cp(b, f, [-0.17, 0.02, -0.44], [0.05, 0.5, -0.42], 0.02, 0.02, OAK); sp(b, f, [0.02, 0.3, -0.47], 0.03, LAMP); }
      else { for (i = 0; i + 1 < pts.length; i++) cp(b, f, [pts[i][0], pts[i][1], -0.49], [pts[i + 1][0], pts[i + 1][1], -0.49], 0.012, 0.012, HOLE); for (i = 0; i < 9; i++) sp(b, f, [-0.26 + (i * 0.37 % 0.52), 0.05 + (i % 3) * 0.06, -0.42 + (i % 2) * 0.08], 0.07 + (i % 3) * 0.02, RUB); cp(b, f, [-0.3, 0.03, -0.2], [0.1, 0.03, -0.05], 0.022, 0.022, OAK); }
      for (i = 0; i < 6; i++) sp(b, f, [-0.3 + (i * 0.41 % 0.6), 0.015, -0.3 + (i * 0.13 % 0.25)], 0.02 + (i % 2) * 0.012, RUB);
    }, { tall: 1, light: [150, 170, 90, 2.2] }],
    br_sally: [function (b, c) { var f = K.face(c, 0), shut = (R3.curV | 0) === 1, i;
      bx(b, f, -0.36, 0, -0.5, -0.27, 1.5, -0.43, STONE); bx(b, f, 0.27, 0, -0.5, 0.36, 1.5, -0.43, STONE); bx(b, f, -0.36, 1.5, -0.5, 0.36, 1.62, -0.42, STONE);
      if (shut) { bx(b, f, -0.27, 0, -0.47, 0.27, 1.5, -0.44, DOAK); for (i = 0; i < 3; i++) bx(b, f, -0.27, 0.2 + i * 0.5, -0.44, 0.27, 0.27 + i * 0.5, -0.432, IRON); bx(b, f, -0.4, 0.72, -0.43, 0.4, 0.82, -0.38, OAK); }
      else { bx(b, f, -0.27, 0, -0.5, 0.27, 1.5, -0.49, HOLE); R3.quad(b, f, [-0.27, 0, -0.44], [-0.02, 0, -0.1], [-0.02, 1.5, -0.1], [-0.27, 1.5, -0.44], DOAK); for (i = 0; i < 3; i++) R3.quad(b, f, [-0.275, 0.2 + i * 0.5, -0.445], [-0.015, 0.2 + i * 0.5, -0.095], [-0.015, 0.27 + i * 0.5, -0.095], [-0.275, 0.27 + i * 0.5, -0.445], IRON); cp(b, f, [0.42, 0.02, -0.4], [0.33, 1.1, -0.46], 0.035, 0.035, OAK); }
    }, { tall: 1 }]
  };
  try { D.ROOMS.addModels(SET); ['br_culvert', 'br_ratrun'].forEach(function (k) { R3.PROP_FLAT[k] = 0.6; }); } catch (e) { err(e); }
  var PROP = { culvert: 'br_culvert', ratrun: 'br_ratrun', crack: 'br_crack', sally: 'br_sally' };

  // ------------------------------------------------------------------ putting one on a floor
  function fromHere(fid) { var here = String(fid).split('#')[0], i = D.MAIN.indexOf(here), i0 = D.MAIN.indexOf(B.from); return i >= 0 && i0 >= 0 && i >= i0; }
  COY.breachPlace = function (F, fid, force) { if (F.breach || !F.d0 || !F.end) return false; var n = F.n, rng = COY.RNG((F.seed ^ 0xb7eac4) >>> 0); if (!force && rng() >= B.chance) return false;
    F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; });
    var ei = fl(F.end.y) * n + fl(F.end.x), dEnd = F.d0[ei]; if (!(dEnd > 20)) return false;
    /* the road: back from the way on to the way in, down the field */
    var road = [], cur = ei, guard = 0, DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], k; while (F.d0[cur] > 0 && guard++ < 4000) { road.push(cur); var best = -1; for (k = 0; k < 8; k++) { var j = cur + DY[k] * n + DX[k]; if (F.d0[j] >= 0 && F.d0[j] < F.d0[cur] && (best < 0 || F.d0[j] < F.d0[best])) best = j; } if (best < 0) break; cur = best; }
    var cand = [], near = function (L, x, y, r) { return L && L.some(function (o) { return Math.abs(o.x - x) < r && Math.abs(o.y - y) < r; }); };
    road.forEach(function (ri) { var q = F.d0[ri] / dEnd; if (q < 0.3 || q > 0.8) return; var rx = ri % n, ry = fl(ri / n), dx, dy;
      for (dy = -3; dy <= 3; dy++) for (dx = -3; dx <= 3; dx++) { var x = rx + dx, y = ry + dy, ti = y * n + x; if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || F.wall[ti] || F.room[ti] || (F.water && F.water[ti]) || F.d0[ti] < 0) continue;
        var side = F.wall[ti - n] && !F.doors[ti - n] ? 0 : F.wall[ti - 1] && !F.doors[ti - 1] ? 1 : -1; if (side < 0) continue; var cx = x + 0.5, cy = y + 0.5;
        if (near(F.portals, cx, cy, 5) || near(F.objs, cx, cy, 2) || near([F.start, F.end], cx, cy, 9) || near(F.lairs, cx, cy, 4) || near(F.traps, cx, cy, 1.5) || (F.reserve && Math.hypot(cx - F.reserve.door.x, cy - F.reserve.door.y) < 12)) continue;
        var here = F.props.filter(function (p) { return fl(p.x) === x && fl(p.y) === y; }); if (here.some(function (p) { return !p.cel || p.two || p.reserve || p.book; })) continue; if (F.block[ti] && !here.length) continue;
        var fv = side === 0 ? [0, 1] : [1, 0], fi = ti + fv[1] * n + fv[0]; if (F.wall[fi] || F.block[fi]) continue; cand.push({ x: x, y: y, side: side, ti: ti }); } });
    if (COY.breachDebug) COY.breachDebug = { road: road.length, cand: cand.length, dEnd: dEnd };
    if (!cand.length) return false;
    var kinds = Object.keys(B.kinds).filter(function (kk) { return B.kinds[kk].styles.test(F.def.style || '') && B.kinds[kk].foes.every(function (q) { return D.FOES[q[0]]; }); }); if (!kinds.length) return false;
    var c = cand[fl(rng() * cand.length)], kind = kinds[fl(rng() * kinds.length)], tier = F.tier || 0, t0 = D.tier ? D.tier(B.from) : 5;
    F.props = F.props.filter(function (p) { if (fl(p.x) === c.x && fl(p.y) === c.y && p.cel) { if (p.ltR) { var li = F.lights.indexOf(p.ltR); if (li >= 0) F.lights.splice(li, 1); } return false; } return true; }); F.block[c.ti] = 0;
    var pr = { id: PROP[kind], v: 0, x: c.x + 0.5, y: c.y + 0.5, rot: c.side, breach: kind }; F.props.push(pr); var lt = R3.PROP_LIGHT[pr.id]; if (lt) { pr.ltR = { x: pr.x, y: pr.y, r: lt[3], c: lt, warm: false, fire: false, flick: 0.3 }; }
    var great = rng() < B.great || force === 'great';
    F.breach = { kind: kind, x: pr.x, y: pr.y, rot: c.side, state: 0, great: great ? 1 : 0, left: rng.int(B.surges[0], B.surges[1]) * (great ? B.greatSurges : 1), size: Math.min(great ? B.greatMost : B.most, Math.round((B.size + (great ? B.greatSize : 0) + Math.max(0, tier - t0) * B.deeper) * B.kinds[kind].mul)), t: 0, out: 0, acc: 0 };
    return true; };
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments); try { if (F && fromHere(fid) && F.id !== (run && run.startFid) && !F.breach) COY.breachPlace(F, fid); } catch (e) { err(e); } return F; };

  // ------------------------------------------------------------------ what it does
  function propOf(F) { return F.props.filter(function (p) { return p.breach; })[0]; }
  function wake(F, how) { var Br = F.breach, Kd = B.kinds[Br.kind]; if (Br.state !== 0) return; Br.state = 1; Br.t = B.wait; Br.out = 0; Br.said = 0; say(Kd.wake, '#ff9060'); if (how === 'noise') say('It heard that.', '#c8a0b0'); if (Br.great) say('The stone round this one is worn smooth. It has been used for a long time, by a great many.', '#ff5030'); var pr = propOf(F); if (pr && pr.ltR && F.lights.indexOf(pr.ltR) < 0) F.lights.push(pr.ltR); }
  function shut(F, line) { var Br = F.breach, pr = propOf(F); if (!Br || Br.state >= 2) return false; Br.state = 3; Br.out = 0; Br.left = 0; if (pr) { pr.v = 1; if (pr.ltR) { var li = F.lights.indexOf(pr.ltR); if (li >= 0) F.lights.splice(li, 1); } } say(line || B.kinds[Br.kind].shut, '#a0e0a0'); if (A && A.sfx) A.sfx(Br.kind === 'sally' ? 'gate' : 'clang'); return true; }
  g.breachShut = function () { return g.F && g.F.breach ? shut(g.F) : false; };
  g.breachWake = function () { if (g.F && g.F.breach) wake(g.F); };
  function one(F, id, o) { var Br = F.breach, fv = Br.rot === 0 ? [0, 1] : [1, 0], e = g.spawnFoe(id, Br.x + fv[0] * 0.2 + (g.rng() - 0.5) * 0.3, Br.y + fv[1] * 0.2 + (g.rng() - 0.5) * 0.3, o || { noTorch: 1, noElite: 1, noWand: 1 }); if (e && !e.dead) { e.aware = 2; e.breach = 1; e.home = { x: Br.x + fv[0] * 2, y: Br.y + fv[1] * 2 }; } return e; }
  var lastT = -1, lastRun = null;
  var sim0 = g.sim; if (sim0) g.sim = function (dt) { var r = sim0.apply(g, arguments);
    try { var p = g.p, run = g.run, F = g.F; if (!p || !run || run.over || !F) return r; if (lastRun !== run) { lastRun = run; lastT = run.time; } var d = run.time - lastT; lastT = run.time; var Br = F.breach; if (!Br || !(d > 0) || d > 5) return r; var Kd = B.kinds[Br.kind];
      if (Br.state === 0) { var dist = Math.hypot(p.x - Br.x, p.y - Br.y); if (dist < (p.sneak ? B.creep : B.near) && !g.ghost && F.los(p.x, p.y, Br.x, Br.y)) wake(F); return r; }
      if (Br.state !== 1) return r;
      if (Br.out > 0) { Br.acc += d * B.rate; while (Br.acc >= 1 && Br.out > 0) { Br.acc -= 1; Br.out--; one(F, g.rng.weighted(Kd.foes, function (q) { return q[1]; })[0]); } return r; }
      Br.t -= d; if (Br.t > 0) return r;
      if (Br.left > 0) { Br.left--; Br.out = Br.size; Br.acc = 1; Br.t = B.gap; say(Br.said++ ? Kd.more : Kd.come, '#ff9060'); g.noise(6); }
      else if (!Br.lastOut) { Br.lastOut = 1; Br.t = 2; say(Kd.lastSay, '#ff5030'); one(F, Kd.last, { rank: Br.great ? 'unique' : 'rare', noTorch: 1, noWand: 1 }); }
      else if (!g.foes.some(function (e) { return e.breach && !e.dead; })) { Br.state = 2; var pr = propOf(F); if (pr) pr.cache = 1; say(Kd.spent, '#a0e0a0'); } else Br.t = 1;
    } catch (e) { err(e); } return r; };
  var ho0 = g.hostile; if (ho0) g.hostile = function (e) { if (e && e.breach && !e.tame) return true; return ho0.apply(g, arguments); };
  /* a noise near it does what walking past it does */
  var ns0 = g.noise; g.noise = function (rr) { var out = ns0.apply(g, arguments); try { var F = g.F, p = g.p, Br = F && F.breach; if (Br && Br.state === 0 && p) { var d = Math.hypot(p.x - Br.x, p.y - Br.y); if (d < B.hear && rr * p.d.noise * (p.sneak ? 0.5 : 1) >= Math.max(d, 5)) wake(F, 'noise'); } } catch (e) { err(e); } return out; };
  /* fire shuts a culvert */
  var ba0 = g.burstAt; g.burstAt = function (x, y, r, dmg, dt) { var out = ba0.apply(g, arguments); try { var F = g.F, Br = F && F.breach; if (dt === 'fire' && Br && Br.kind === 'culvert' && Br.state < 2 && Math.hypot(Br.x - x, Br.y - y) < r + 1.2) shut(F); } catch (e) { err(e); } return out; };
  /* the one fitting thing to do at each, and what is behind it afterwards */
  function closing(pr) { var F = g.F, Br = F.breach, Kd = Br && B.kinds[Br.kind]; if (!Br || !Kd) return false;
    if (pr.cache) return !!g.act('search', 1.5, function () { if (!pr.cache) return; pr.cache = 0; var n = g.rng.int(B.cache.items[0], B.cache.items[1]) * (Br.great ? B.greatCache : 1), i; say(Kd.cacheSay, '#ffd060'); for (i = 0; i < n; i++) { try { var it = g.randItem(); if (it) g.dropAt(it, g.p.x, g.p.y); } catch (e) { err(e); } } (g.area.gold || F.gold).push({ x: g.p.x, y: g.p.y, v: g.rng.int(B.cache.gold[0], B.cache.gold[1]) }); });
    if (Br.kind === 'culvert' && !(g.p.d.light > 0)) { say('The web is as thick as felt. You would need fire for it.', '#a8a0b0'); return false; }
    return !!g.act('search', Kd.actT, function () { shut(F); }); }
  function canClose(pr) { var Br = g.F && g.F.breach; return !!Br && (pr.cache || Br.state < 2); }
  if (D.ROOM_ACTS) Object.keys(PROP).forEach(function (k) { D.ROOM_ACTS[PROP[k]] = [B.kinds[k].act, closing, canClose]; });
  var jh0 = COY.jailHook, hooked = false; COY.jailHook = function () { if (jh0) jh0(); if (hooked) return; hooked = true; var cx0 = g.context; g.context = function () { var out = cx0.apply(g, arguments); try { out.forEach(function (l) { var pr = l && l.roomAct; if (pr && pr.breach && pr.cache) l[1] = 'Search what is behind it'; }); } catch (e) { err(e); } return out; }; };
  /* what comes through a mouth is worth less than what is met on the road */
  var low = 0, kill0 = g.kill; g.kill = function (e) { var was = low; low = e && e.breach && !e.tame ? 1 : 0; try { return kill0.apply(g, arguments); } finally { low = was; } };
  var gx0 = g.addXp; if (gx0) g.addXp = function (n) { if (low) arguments[0] = n * B.xp; return gx0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
