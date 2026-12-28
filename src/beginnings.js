/* CRIMES OF YORE: v0.58. BEGINNINGS. A hundred ways it starts: twenty for each of the five places you can be held.

   There were thirty, drawn from one list whatever your crime. Now the place you are held decides the list: what happens to a
   drunk in the pen by the stair is not what happens to somebody chained to the wall at the bottom of everything. Each list is
   twenty: thirteen common, four uncommon, two rare, and one that almost nobody will ever see (the odds between them are
   D.BREAK_ODDS, as before). The thirty that were there are still there, each on the list it belongs to.

   A beginning is data: a title, the words on the card, and a short list of things that are done to the world (D.BEGIN.ops),
   so that the passage outside your door looks like what the card says happened. What is set down is real furniture: a corpse
   cart is a cart you can walk round, the keys are on the floor where they fell.

     D.STARTS[sev]          the new ones, by severity 1 to 5: { rar, t, d, ops, art, hard }
     D.STARTS_OLD           which list each of the first thirty is on, and what is now set down for it
     D.BEGIN.ops            what a beginning can do
     D.BEGIN.list(sev)      the twenty for a severity, as D.BREAKS rows: [rarity, title, words, fn(J), art]
     g.pickBreak(rng)       chooses from the list of the run's severity */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, fl = Math.floor;
  if (!g || !D.BREAKS) return;
  D.STARTS = D.STARTS || {};
  function err(e) { COY.beginError = COY.beginError || e; }
  function X() { return COY.jailX; }
  /* what is only set down to be looked at is thrown for with dice of its own, so the world's dice fall as they did */
  var rs = function () { return 0.5; };
  function addProp(F, id, x, y) { return COY.jailKit.addProp(F, id, x, y, { v: fl(rs() * 3), rot: fl(rs() * 4), begin: 1 }); }
  /* where a thing is set down. 'in': a corner of your cell, never the middle or the doorway. 'out': the passage by your door,
     never the tile in front of it. 'door': right at the door, a step aside. A number: that many paces off down the passage. */
  /* how much floor can be walked to from a tile, doors or no doors, with one more tile shut (ban) or none (-1) */
  function reach(F, sx, sy, ban) { var n = F.n, seen = new Uint8Array(n * n), st = [fl(sy) * n + fl(sx)], c = 0, i, k, j, x; seen[st[0]] = 1;
    while (st.length) { i = st.pop(); c++; x = i % n; for (k = 0; k < 4; k++) { if ((k === 0 && x === n - 1) || (k === 1 && x === 0)) continue; j = i + [1, -1, n, -n][k]; if (j < 0 || j >= n * n || seen[j] || F.wall[j] || F.block[j] || j === ban) continue; seen[j] = 1; st.push(j); } } return c; }
  function place(J, where, solid) { var F = g.F, n = F.n, c = J.c, t, best = null, bd = -1, x, y, base = -1;
    /* v0.58: nothing solid is set where it would shut anybody in. Counting open neighbours was not enough: a brazier was stood in the one tile between a torch and a locker, and the passage was a room with no door */
    var shuts = function (tx, ty) { if (base < 0) base = reach(F, g.p.x, g.p.y, -1); return reach(F, g.p.x, g.p.y, fl(ty) * n + fl(tx)) < base - 1; };
    var taken = function (px, py, r) { return F.props.some(function (q) { return Math.abs(q.x - px) < r && Math.abs(q.y - py) < r; }) || F.objs.some(function (q) { return Math.abs(q.x - px) < r && Math.abs(q.y - py) < r; }) || F.items.some(function (q) { return Math.abs(q.x - px) < 0.5 && Math.abs(q.y - py) < 0.5; }); };
    if (where === 'in') { for (y = c.y; y < c.y + c.h; y++) for (x = c.x; x < c.x + c.w; x++) { var q = y * n + x, px = x + 0.5, py = y + 0.5, dDoor = Math.abs(x - c.dx) + Math.abs(y - c.dy), dMe = Math.hypot(px - g.p.x, py - g.p.y); if (F.block[q] || F.wall[q] || dDoor < 2 || dMe < 0.9 || taken(px, py, 0.6) || (solid && shuts(px, py))) continue; var edge = (x === c.x || x === c.x + c.w - 1) && (y === c.y || y === c.y + c.h - 1) ? 2 : 0, sc = edge + dDoor * 0.1 + rs() * 0.3; if (sc > bd) { bd = sc; best = { x: px, y: py }; } } return best; }
    for (t = 0; t < 80; t++) { var r0 = where === 'door' ? 0.9 : where === 'out' ? 1.3 : Math.max(1.5, +where || 3), r1 = where === 'door' ? 1.5 : where === 'out' ? 2.8 : r0 + 2.5, a = rs() * 6.2832, d = r0 + rs() * (r1 - r0); x = J.out.x + Math.cos(a) * d; y = J.out.y + Math.sin(a) * d; var i = fl(y) * n + fl(x);
      if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || F.wall[i] || F.block[i] || F.doors[i] || F.room[i] || !(F.d0[i] >= 0) || !F.free(x, y, 0.3)) continue; if (fl(x) === fl(J.out.x) && fl(y) === fl(J.out.y)) continue; var cx = fl(x) + 0.5, cy = fl(y) + 0.5; if (taken(cx, cy, solid ? 0.9 : 0.6)) continue;
      if (solid) { var open = 0, k; for (k = 0; k < 4; k++) { var j = (fl(y) + [0, 0, 1, -1][k]) * n + fl(x) + [1, -1, 0, 0][k]; if (!F.wall[j] && !F.block[j]) open++; } if (open < 3 || shuts(x, y)) continue; }   /* nothing solid is set where it would stop a passage */
      return { x: cx, y: cy }; } return null; }
  var OPS = {
    unlock: function (J) { X().unlock(J); }, open: function (J) { X().open(J); }, hole: function (J) { X().hole(J); }, alldoors: function () { X().allDoors(); },
    out: function (J) { var p = g.p; p.x = J.out.x; p.y = J.out.y; g.cam.x = p.x; g.cam.y = p.y; },
    foe: function (J, id, where, o) { if (!D.FOES[id]) return; var n0 = g.foes.length; X().foe(J, id, where === 'door' || where === 'in' ? where : Math.max(2, Math.min(12, +where || 4)), o || {});
      if (where === 'in' && g.foes.length > n0) { var e = g.foes[g.foes.length - 1], s = place(J, 'in', false); if (s) { e.x = s.x; e.y = s.y; e.home = { x: s.x, y: s.y }; } } },   /* the old helper could not put anything in the cell: its map of ways is drawn before the cell is cut */
    cellkey: function () { g.give(g.mkItem('cellkey', { buc: 0 }), true); },
    key: function () { X().key(); },
    free: function (J, why) { g.freeIrons(why || 'Your irons are struck off.'); },
    ally: function (J, name) { var s = COY.jailNear(g.p.x, g.p.y, 0.8, 1.6) || COY.jailBeside(g.p.x, g.p.y); try { if (s) g.addPet('prisoner', s.x, s.y, { n: name || 'the one from the next cell' }); } catch (e) { /* no such companion */ } },
    give: function (J, id, n) { if (!D.ITEMS[id]) return; for (var i = 0; i < (n || 1); i++) { var it = g.mkItem(id, {}); it.gift = 1; g.p.inv.push(it); } g.recalc(); },   /* its own place in the pack: a loaf that joined the kit's loaf went to the locker with it */
    gift: function (J, cls, lv) { var it = g.randItem(cls, 4); if (g.lootify && lv) it = g.lootify(it, lv, 0, 1); it.unid = 0; g.give(it, true); },
    gold: function (J, n) { g.p.gold += n | 0; },
    /* v0.58: taken straight off his life. It used to be dealt as a blow, and a blow can be dodged, turned by armour or soaked by a ward: the card said he had walked ten paces with the iron in his hands and he stood there whole. Nobody dies of it */
    hurt: function (J, share) { var p = g.p; p.hp = Math.max(1, p.hp - p.d.maxHp * Math.max(0, Math.min(0.35, +share || 0.1))); },
    hp: function (J, share) { g.p.hp = Math.max(1, g.p.d.maxHp * Math.max(0.2, Math.min(1, +share || 1))); },
    fp: function (J, share) { g.p.fp = g.p.d.maxFp * Math.max(0, Math.min(1, share === undefined ? 1 : +share)); },
    status: function (J, name, secs, v) { if (/^(slow|burn|bleed|poison|blind|confuse|glow|haste|invis|fear)$/   /* v0.60: nobody begins hallucinating */.test(name)) g.status(g.p, name, Math.min(120, +secs || 5), v === undefined ? 1 : +v); },
    luck: function (J, n) { g.luck(Math.max(-3, Math.min(3, n | 0))); },
    attr: function (J, id, n) { var p = g.p; if (p.attrs[id] !== undefined) { p.attrs[id] = Math.max(1, Math.min(14, p.attrs[id] + Math.max(-2, Math.min(2, n | 0)))); g.recalc(); } },
    noise: function (J, r) { g.noise(Math.min(30, +r || 10)); },
    calm: function () { X().calmAll(); },
    sleepfoes: function (J, secs) { g.foes.forEach(function (e) { if (!e.dead && !e.tame && !e.def.boss && !e.leash) { g.status(e, 'sleep', Math.min(240, +secs || 60)); e.aware = 0; } }); },
    seen: function () { var F = g.F; for (var i = 0; i < F.n * F.n; i++) F.seen[i] = 1; },
    signs: function (J, n) { g.learnSigns(Math.min(8, n | 0), true); },
    wet: function () { g.status(g.p, 'slow', 18); var b = g.findItem('bread'); if (b) g.take(b); var t = g.findItem('torch'); if (t) t.lit = false; },
    dark: function (J) { var F = g.F; F.lights = (F.lights || []).filter(function (l) { return Math.hypot(l.x - J.out.x, l.y - J.out.y) > 9; }); F.props.forEach(function (q) { if (q.id === 'torch' && Math.hypot(q.x - J.out.x, q.y - J.out.y) <= 9) { q.id = 'torchout'; q.lt = null; } }); var t = g.findItem('torch'); if (t) t.lit = false; },
    prop: function (J, id, where) { if (R3.PROP_IDS.indexOf(id) < 0) return; var s = place(J, where || 'out', !!R3.PROP_SOLID[id]); if (s) addProp(g.F, id, s.x, s.y); },
    stain: function (J, where, n) { var F = g.F; F.stains = F.stains || []; for (var i = 0; i < Math.min(8, n || 3); i++) { var cx = where === 'in' ? g.p.x : J.out.x, cy = where === 'in' ? g.p.y : J.out.y, x = cx + (rs() - 0.5) * 2.2, y = cy + (rs() - 0.5) * 2.2; if (F.free(x, y, 0.2)) F.stains.push({ x: x, y: y, r: 0.22 + rs() * 0.3, v: rs() }); } },
    drop: function (J, id, where) { if (!D.ITEMS[id]) return; var s = place(J, where || 'out', false); if (s) g.dropAt(g.mkItem(id, {}), s.x, s.y); },
    note: function (J, title, text) { var F = g.F, s = place(J, 'in', false) || { x: g.p.x + 0.45, y: g.p.y + 0.3 }; if (!text) return; addProp(F, 'j_tornwarrant', s.x, s.y); F.lore = F.lore || []; F.lore.push({ kind: 'desk', x: s.x, y: s.y, title: String(title || 'A SCRAP').toUpperCase().slice(0, 40), text: String(text).slice(0, 420) }); },
    log: function (J, text, col) { g.log(String(text).slice(0, 240), col || '#c8c0a8'); }
  };
  function run(ops) { return function (J) { rs = COY.RNG(COY.hashStr(String(g.run && g.run.seed) + ':staging')); (ops || []).forEach(function (op) { var f = OPS[op[0]]; if (!f) return; try { f.apply(null, [J].concat(op.slice(1))); } catch (e) { err(e); } }); try { unshut(J); } catch (e2) { err(e2); } }; }
  /* the last word: whatever was set down, the hero can walk away from it. If he cannot, what was set down is taken up again, nearest first */
  function unshut(J) { var F = g.F, n = F.n, p = g.p, mine = F.props.filter(function (q) { return q.begin && F.block[fl(q.y) * n + fl(q.x)]; }).sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); }), q;
    while (reach(F, p.x, p.y, -1) < B.room && mine.length) { q = mine.shift(); F.block[fl(q.y) * n + fl(q.x)] = 0; F.props.splice(F.props.indexOf(q), 1); if (q.lt) F.lights = F.lights.filter(function (l) { return l !== q.lt; }); if (g.run) g.run.beginUnshut = (g.run.beginUnshut || 0) + 1; } }
  /* the first thirty: the list each is on, and what is now set down in the passage for it */
  D.STARTS_OLD = {
    'The Lock': [1, [['prop', 'seep', 'door'], ['prop', 'puddle', 'out']], ['door']], 'The Slop Boy': [1, [['prop', 'spiltslop', 'door'], ['prop', 'j_trencher', 'in']], ['spiltslop']], 'Shift Change': [1, [['prop', 'stool', 'out'], ['prop', 'hoodedlantern', 'out']], ['stool']],
    'The Wrong Door': [1, [['prop', 'j_oldcoin', 'door']], ['j_oldcoin']], 'The Drunk Turnkey': [1, [['prop', 'greatkeys', 'door'], ['prop', 'j_emptybottle', 'out']], ['greatkeys']], 'The Wrong Pardon': [1, [['prop', 'lectern', 'out'], ['prop', 'proclamation', 'door']], ['proclamation']],
    'A Promise': [2, [['prop', 'j_nails', 'in']], ['j_nails']], 'The Riot': [2, [['prop', 'brokendoor', 'out'], ['prop', 'splinters', 3], ['stain', 'out', 3]], ['brokendoor']], 'Fire in the Straw': [2, [['prop', 'burnstraw', 'in'], ['prop', 'soot', 'out'], ['prop', 'burnstraw', 'out']], ['burnstraw']],
    'The Body': [2, [['prop', 'shroudedbody', 'out'], ['prop', 'deadcart', 5]], ['shroudedbody']], 'Rats': [2, [['prop', 'rathole', 'in'], ['prop', 'splinters', 'door']], ['rathole']], 'The Hooded One': [2, [['prop', 'hoodedlantern', 'door']], ['hoodedlantern']],
    'Your Time Is Come': [3, [['prop', 'hoodedlantern', 'door']], ['hoodedlantern']], 'The Apprentice': [3, [['prop', 'tongsbucket', 'out'], ['prop', 'brandbrazier', 4]], ['tongsbucket']], 'An Argument Outside': [3, [['prop', 'splinters', 'out'], ['stain', 'out', 5], ['prop', 'deadman', 'out']], ['deadman']],
    'The Cistern': [3, [['prop', 'puddle', 'in'], ['prop', 'puddle', 'out'], ['prop', 'puddle', 3], ['dark']], ['puddle']], 'The Last Tenant': [3, [['prop', 'j_spoon', 'in'], ['note', 'Wrapped round the key', 'It works. I filed it from the spoon they left me and I tried it in the dark and it turned. I was too afraid of what is past the door. Do not be. If you get as far as the sky, look at it once for me.']], ['j_spoon']],
    'What Eats Mortar': [3, [['prop', 'slimepool', 'out'], ['prop', 'seep', 'in']], ['slimepool']],
    'Execution Day': [4, [['prop', 'deadcart', 4], ['prop', 'headbasket', 5]], ['headblock']], 'Taken for Dead': [4, [['prop', 'deadcart', 'door'], ['prop', 'shroudedbody', 'out']], ['deadcart']], 'The Tremor': [4, [['prop', 'rubble', 'out'], ['prop', 'rubble', 4]], ['rubble']],
    'Something Outside': [4, [['stain', 'out', 6], ['prop', 'bloodpool', 'door'], ['prop', 'greatkeys', 'in']], ['bloodpool']], 'The Experiment Upstairs': [4, [['prop', 'soot', 'out']], ['crystal']], 'She Remembers': [4, [['prop', 'j_waxletter', 'in']], ['j_waxletter']],
    'The Imperator Walks the Cells': [4, [['prop', 'banner', 'out']], ['banner']],
    'The Drain': [5, [['prop', 'drain', 'in'], ['stain', 'in', 3]], ['drain']], 'The Dead Get Up': [5, [['prop', 'coffin', 'out'], ['prop', 'shroudedbody', 5]], ['coffin']], 'The Siege': [5, [['prop', 'rubble', 'out'], ['prop', 'rubble', 4], ['prop', 'splinters', 3]], ['rubble']],
    'You Died in the Night': [5, [['prop', 'splinters', 'door'], ['prop', 'shackles', 'in']], ['splinters']], 'Time Holds Its Breath': [5, [['prop', 'puddle', 'out']], ['candlestand']]
  };
  var B = D.BEGIN = { ops: OPS, place: place, reach: reach, room: 120,   /* room: the least floor a hero must be able to walk to when the card closes */ per: { common: 13, uncommon: 4, rare: 2, incredible: 1 } };
  var B_PROPS = [];
  /* five things made for these: what is left in a passage after something has happened in it */
  (function () { if (!D.ROOMS || !D.ROOMS.addModels) return; var M = R3.M, K = R3.kit, bx = R3.box, cp = R3.cap, sp = R3.sph, m = null;
    var WOODM = M([96, 68, 42], 0.08, 6, { n: 0.5 }), DWOODM = M([56, 40, 28], 0.08, 6, { n: 0.4 }), IRONM = M([60, 62, 72], 0.7, 26), SHROUD = M([196, 188, 168], 0.05, 4, { n: 0.4 }), SKINM = M([170, 150, 136], 0.1, 6), SLOP = M([92, 84, 60], 0.5, 20, { a: 0.8 }), PARCHM = M([226, 212, 170], 0.05, 4), SEAL = M([150, 24, 30], 0.4, 20), STRAWM = M([170, 150, 80], 0.02, 2, { n: 0.6 }), CHAR = M([40, 34, 30], 0, 1, { n: 0.5 }), EMB = M([255, 120, 40], 0.2, 8, { e: 1 });
    var set = {
      deadcart: [function (b, c) { var f = K.face(c, 0); bx(b, f, -0.5, 0.36, -0.3, 0.44, 0.44, 0.3, WOODM); bx(b, f, -0.5, 0.44, -0.3, 0.44, 0.62, -0.26, DWOODM); bx(b, f, -0.5, 0.44, 0.26, 0.44, 0.62, 0.3, DWOODM); bx(b, f, -0.5, 0.44, -0.3, -0.46, 0.62, 0.3, DWOODM); [-0.34, 0.34].forEach(function (z) { cp(b, f, [0.02, 0.3, z], [0.02, 0.3, z + (z > 0 ? 0.05 : -0.05)], 0.3, 0.3, DWOODM); sp(b, f, [0.02, 0.3, z + (z > 0 ? 0.06 : -0.06)], 0.06, IRONM); }); cp(b, f, [0.44, 0.4, -0.2], [0.9, 0.12, -0.22], 0.03, 0.03, WOODM); cp(b, f, [0.44, 0.4, 0.2], [0.9, 0.12, 0.22], 0.03, 0.03, WOODM);
        R3.ball(b, f, [-0.1, 0.56, -0.06], 0.36, 0.1, 0.13, SHROUD); R3.ball(b, f, [0.02, 0.68, 0.08], 0.34, 0.1, 0.12, M([180, 172, 154], 0.05, 4, { n: 0.4 })); R3.ball(b, f, [-0.42, 0.6, -0.06], 0.08, 0.08, 0.08, SHROUD); cp(b, f, [0.3, 0.66, 0.1], [0.5, 0.6, 0.14], 0.035, 0.03, SKINM); }, { solid: 1 }],
      brokendoor: [function (b, c) { var f = K.face(c, 0.2), i; for (i = 0; i < 4; i++) bx(b, f, -0.44 + i * 0.2, 0.01, -0.34, -0.26 + i * 0.2, 0.05 + (i === 2 ? 0.03 : 0), 0.3 - (i === 3 ? 0.18 : 0), i % 2 ? WOODM : DWOODM); bx(b, f, -0.46, 0.05, -0.2, 0.32, 0.07, -0.14, IRONM); bx(b, f, -0.46, 0.05, 0.1, 0.16, 0.07, 0.16, IRONM); cp(b, f, [0.3, 0.02, 0.34], [0.46, 0.05, 0.44], 0.02, 0.006, WOODM); cp(b, f, [0.1, 0.02, 0.4], [0.2, 0.04, 0.48], 0.016, 0.004, DWOODM); sp(b, f, [-0.46, 0.07, -0.17], 0.03, IRONM); }, { flat: 1 }],
      spiltslop: [function (b, c) { var f = K.face(c, 0.3); cp(b, f, [-0.2, 0.11, 0], [0.04, 0.11, 0.06], 0.11, 0.1, WOODM); cp(b, f, [-0.2, 0.11, 0], [-0.19, 0.11, 0.003], 0.115, 0.115, IRONM); cp(b, f, [-0.02, 0.11, 0.045], [-0.01, 0.11, 0.048], 0.108, 0.108, IRONM); R3.ball(b, f, [0.26, 0.012, 0.1], 0.3, 0.01, 0.2, SLOP); R3.ball(b, f, [0.42, 0.012, -0.08], 0.14, 0.01, 0.1, SLOP); sp(b, f, [0.3, 0.03, 0.12], 0.035, M([150, 140, 110], 0.1, 4)); sp(b, f, [0.2, 0.03, 0.02], 0.025, M([120, 110, 80], 0.1, 4)); }, { flat: 1 }],
      proclamation: [function (b, c) { var f = K.face(c, 0.4), i; bx(b, f, -0.3, 0.01, -0.2, 0.3, 0.018, 0.2, PARCHM); cp(b, f, [-0.32, 0.03, -0.2], [-0.32, 0.03, 0.2], 0.03, 0.03, PARCHM); cp(b, f, [0.32, 0.035, -0.2], [0.32, 0.035, 0.2], 0.035, 0.035, PARCHM); for (i = 0; i < 5; i++) bx(b, f, -0.22, 0.019, -0.14 + i * 0.055, 0.14 - (i % 2) * 0.1, 0.021, -0.125 + i * 0.055, M([60, 50, 44], 0, 1)); sp(b, f, [0.16, 0.03, 0.13], 0.04, SEAL); cp(b, f, [0.16, 0.02, 0.13], [0.26, 0.012, 0.26], 0.012, 0.012, SEAL); }, { flat: 1 }],
      burnstraw: [function (b, c) { var f = K.face(c, 0.5), i; R3.ball(b, f, [0, 0.07, 0], 0.36, 0.08, 0.28, STRAWM); R3.ball(b, f, [0.06, 0.1, 0.04], 0.22, 0.07, 0.18, CHAR); for (i = 0; i < 7; i++) sp(b, f, [Math.cos(i * 0.9) * 0.14 + 0.04, 0.13 + (i % 3) * 0.02, Math.sin(i * 0.9) * 0.1 + 0.03], 0.026, EMB); cp(b, f, [0.04, 0.14, 0.02], [0.02, 0.34, 0.0], 0.06, 0.005, M([255, 150, 50], 0, 1, { e: 1, a: 0.7 })); for (i = 0; i < 6; i++) cp(b, f, [Math.cos(i) * 0.3, 0.02, Math.sin(i) * 0.24], [Math.cos(i) * 0.42, 0.03, Math.sin(i) * 0.32], 0.008, 0.004, STRAWM); }, { light: [255, 140, 60, 3] }]
    };
    D.ROOMS.addModels(set); B_PROPS = Object.keys(set); })();

  /* the old thirty, each with its staging added and its picture named; then the new ones */
  var oldRows = D.BREAKS.slice(), bySev = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  oldRows.forEach(function (row) { var O = D.STARTS_OLD[row[1]]; if (!O) return; var fn0 = row[3], more = run(O[1]); row[3] = function (J) { fn0(J); more(J); }; row[4] = O[2]; row[5] = O[0]; bySev[O[0]].push(row); });
  [1, 2, 3, 4, 5].forEach(function (sev) { (D.STARTS[sev] || []).forEach(function (S) { if (!S || !S.t || !S.d || D.BREAKS.some(function (q) { return q[1] === S.t; })) return; var row = [S.rar || 'common', S.t, S.d, run(S.ops), S.art || null, sev]; D.BREAKS.push(row); bySev[sev].push(row); if (S.hard) D.HARD_BREAKS[S.t] = 1; }); });
  B.make = function (S, sev) { return [S.rar || 'common', S.t, S.d, run(S.ops), S.art || null, sev]; };
  B.list = function (sev) { return bySev[Math.max(1, Math.min(5, sev | 0))] || []; };
  /* B.legacy: the first thirty, drawn exactly as they were drawn before there were more, whatever the severity, and no cost kept. The test harness
     sets it, so that a seed still begins the way the older tests were written round. */
  var pick0 = g.pickBreak; g.pickBreak = function (rng) { if (B.legacy) { var r0 = rng(), t0 = r0 < 0.80 ? 'common' : r0 < 0.95 ? 'uncommon' : r0 < 0.995 ? 'rare' : 'incredible', L0 = oldRows.filter(function (q) { return q[0] === t0; }), tot0 = 0, j, x0; for (j = 0; j < L0.length; j++) tot0 += D.HARD_BREAKS[L0[j][1]] ? D.HARD_BREAK_W : 1; x0 = rng() * tot0; for (j = 0; j < L0.length; j++) { x0 -= D.HARD_BREAKS[L0[j][1]] ? D.HARD_BREAK_W : 1; if (x0 < 0) return L0[j]; } return L0[L0.length - 1]; }
    var sev = (g.run && g.run.sev) || 3, L = B.list(sev); if (!L.length) return pick0.apply(g, arguments);
    var r = rng(), tier = r < 0.80 ? 'common' : r < 0.95 ? 'uncommon' : r < 0.995 ? 'rare' : 'incredible', T = L.filter(function (q) { return q[0] === tier; }), tot = 0, i, x; if (!T.length) T = L.filter(function (q) { return q[0] === 'common'; }); if (!T.length) T = L;
    for (i = 0; i < T.length; i++) tot += D.HARD_BREAKS[T[i][1]] ? D.HARD_BREAK_W : 1; x = rng() * tot; for (i = 0; i < T.length; i++) { x -= D.HARD_BREAKS[T[i][1]] ? D.HARD_BREAK_W : 1; if (x < 0) return T[i]; } return T[T.length - 1]; };
  /* what a beginning costs is kept. A run's start refills life and Focus after the beginning has been played (src/talents.js, src/ascent.js),
     so "you leave skin on the stone" cost nothing, and never had. The share that was lost is taken note of and taken again. */
  var jb0 = COY.jailBegin; COY.jailBegin = function () { var r = jb0.apply(COY, arguments); try { var p = g.p; if (p && g.run) g.run.beginCost = { hp: p.d.maxHp > 0 ? Math.max(0, Math.min(0.8, 1 - p.hp / p.d.maxHp)) : 0, fp: p.d.maxFp > 0 ? p.fp / p.d.maxFp : 1 }; } catch (e) { err(e); } return r; };
  var st0 = g.start; g.start = function () { var r = st0.apply(g, arguments); try { var p = g.p, c = g.run && g.run.beginCost; if (p && c && !g.run.over && !c.done && !B.legacy) { c.done = 1; if (c.hp > 0.005) p.hp = Math.max(1, Math.min(p.hp, p.d.maxHp * (1 - c.hp))); if (c.fp < 0.995 && D.BEGIN.keepFp) p.fp = Math.min(p.fp, p.d.maxFp * c.fp); } } catch (e) { err(e); } return r; };
  /* the card: the thing the beginning is about, standing on the top edge of it */
  g.beginArt = function (ctx, ev, cx, top) { var art = ev && ev[4]; if (!art || !art.length) return; try { var n = Math.min(2, art.length), i; for (i = 0; i < n; i++) { if (R3.PROP_IDS.indexOf(art[i]) < 0) continue; var c = R3.prop(art[i], 0, 0); if (!c) continue; var sc = Math.max(1, Math.min(3, 120 / Math.max(c.height, 1))), x = cx + (i - (n - 1) / 2) * 120; ctx.drawImage(c, Math.round(x - c.ax * sc), Math.round(top - 2 - c.ay * sc), Math.round(c.width * sc), Math.round(c.height * sc)); } } catch (e) { err(e); } };
})(typeof window !== 'undefined' ? window : globalThis);
