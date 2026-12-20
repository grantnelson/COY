/* Crimes of Yore: things to handle (v0.14).

   The world is furnished with things that can be used, emptied, broken and put back:
     - CONTAINERS. Crates, barrels, shelves, cabinets and some tables hold things. E beside one opens it: its contents on the left,
       your pack on the right; click to take, click to put. What you store stays there. Most hold junk or nothing.
     - JUNK. Bones, rags, potsherds, candle stubs, old coins, dice, keys to nothing, and the twenty-two cards of a tarot deck.
       It is worth little or nothing. It lives in containers and in a few composed scenes, and only rarely loose on the floor.
     - HEADS ON PIKES can be taken down. TORCHES can be put out and lit again (lighting needs a flame: a torch in the hand, a fire
       beside you, or a candle stub). FURNITURE can be broken for wood, and spills what it held.
     - SCENES. A floor may hold one or two small composed places that fit where they are: a shelter someone lived in, a card game
       left mid-hand, a chalk circle, a gaoler's nook, a pantry, a row of pikes.
     - DROPS STACK. A thing dropped on or beside its like joins it, so ten arrows under one corpse are one pick-up. Nothing is dropped
       onto a blocked tile or onto another thing.
   Everything here is plain data on the floor, the prop or the run, so Save and Quit keeps it. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, G = COY.gfx, R3 = COY.r3, A = COY.audio, UI = COY.ui, M = R3.M, K = R3.kit, T = G.text;
  var bx = R3.box, cp = R3.cap, sp = R3.sph, cos = Math.cos, sin = Math.sin, fl = Math.floor, abs = Math.abs;

  // ------------------------------------------------------------------ numbers
  D.THINGS = { looseMax: 2, loose: 0.5, cabinets: [0, 0], scene: [0.7, 0.25], cap: 12, mergeR: 0.9, apart: 0.34,
    stash: { crate: [0.5, 0.9, 2], barrel: [0.5, 0.9, 2], cabinet: [0.25, 0.85, 3], shelf: [0.3, 0.88, 3], bookshelf: [0.45, 0.92, 2], table: [0.6, 0.97, 2] },   // chance empty; below this, junk only (else junk and one real thing); most junk
    wood: { table: 2, shelf: 2, bookshelf: 3, cabinet: 3, cabinetopen: 3, chair: 1, crate: 1, barrel: 1 } };
  var BREAK = D.THINGS.wood, HOLDS = { crate: 'crate', barrel: 'barrel', cabinet: 'cabinet', cabinetopen: 'cabinet', shelf: 'shelf', bookshelf: 'bookshelf' };
  var NAMES = { crate: 'crate', barrel: 'barrel', cabinet: 'cabinet', cabinetopen: 'cabinet', shelf: 'shelf', bookshelf: 'bookshelf', table: 'table', chalkcircle: 'chalk circle' };

  // ------------------------------------------------------------------ junk
  D.TAROT = [['The Fool', 'A step off a cliff, taken cheerfully.', 'luck+'], ['The Magician', 'Everything needed is already on the table.', 'focus'], ['The High Priestess', 'What is hidden stays hidden a while longer.', 'see'], ['The Empress', 'Something grows that was not planted.', 'heal'],
    ['The Emperor', 'A hand that does not open.', 'none'], ['The Hierophant', 'The rule, and the one who reads it out.', 'none'], ['The Lovers', 'A choice that looks like no choice.', 'heal'], ['The Chariot', 'Two beasts pulling two ways, and it moves anyway.', 'focus'],
    ['Strength', 'A jaw held shut by a patient hand.', 'heal'], ['The Hermit', 'One lamp, a long way down.', 'see'], ['The Wheel of Fortune', 'It turns. That is all it does.', 'luck+'], ['Justice', 'The scale has a thumb on it. Whose?', 'none'],
    ['The Hanged Man', 'Upside down, and oddly at peace.', 'focus'], ['Death', 'An ending. Only an ending.', 'luck-'], ['Temperance', 'Water into wine into water.', 'heal'], ['The Devil', 'The chain is loose. Look.', 'luck-'],
    ['The Tower', 'Lightning, and then the stairs are gone.', 'luck-'], ['The Star', 'Something far off that is, for once, real.', 'luck+'], ['The Moon', 'The path goes on between two dogs.', 'see'], ['The Sun', 'A child on a horse, laughing at nothing.', 'heal'],
    ['Judgement', 'They get up when they are called.', 'focus'], ['The World', 'The dance, complete, with nobody left out.', 'luck+']];
  function J(id, n, o) { o = o || {}; o.id = id; o.cls = 'junk'; o.n = n; o.p = 0; o.junk = 1; if (o.w === undefined) o.w = 0.2; if (o.cost === undefined) o.cost = 0; if (!o.nostack) o.stack = [1, 1]; D.ITEMS[id] = o; return o; }
  J('bone', 'bone', { w: 0.3, d: 'Somebody\u2019s. Past caring whose.' }); J('rag', 'rag', { w: 0.1, d: 'It was a shirt, or a flag, or a bandage.' }); J('shard', 'potsherd', { w: 0.2, d: 'Half a bowl, glazed on the inside.' });
  J('candlestub', 'candle stub', { w: 0.1, cost: 1, d: 'An inch of tallow. Enough to light a torch from.' }); J('oldcoin', 'old coin', { w: 0.05, cost: 2, d: 'A king nobody remembers, worn nearly smooth.' });
  J('dice', 'pair of dice', { w: 0.05, cost: 1, use: 'Roll', d: 'Bone dice. One of them is probably honest.' }); J('oddkey', 'orphan key', { w: 0.1, d: 'Stamped with a cell number that is not on any tier. The door it opened was bricked over, some say with the prisoner still behind it. The warders keep these, and will not say why.' });
  J('wood', 'length of wood', { w: 1, d: 'Good dry furniture, lately.' }); J('pikeskull', 'head from a pike', { w: 1.2, d: 'They left it up as a lesson. You took it down.' });
  D.TAROT.forEach(function (c, i) { J('tarot' + i, 'tarot card: ' + c[0], { w: 0.01, cost: 1, use: 'Read', tarot: i, nostack: 1, d: c[1] }); });
  D.CLASS_N.junk = 'Junk';
  var JUNK_W = [['bone', 4], ['rag', 4], ['shard', 4], ['candlestub', 3], ['oldcoin', 2], ['oddkey', 1.5], ['dice', 1], ['tarot', 1.5]];
  function pickJunk(r) { var tot = 0, i; for (i = 0; i < JUNK_W.length; i++) tot += JUNK_W[i][1]; var x = r() * tot; for (i = 0; i < JUNK_W.length; i++) { x -= JUNK_W[i][1]; if (x <= 0) break; } var k = JUNK_W[Math.min(i, JUNK_W.length - 1)][0]; return k === 'tarot' ? 'tarot' + fl(r() * 22) : k; }
  var mk0 = g.mkItem; g.mkItem = function (k) { var it = mk0.apply(g, arguments), d = D.ITEMS[it.k]; if (d && d.junk) { it.buc = 0; it.bknown = true; it.id = true; it.ench = 0; if (!(arguments[1] && arguments[1].q)) it.q = 1; } return it; };
  var sp0 = g.sellPrice; g.sellPrice = function (it) { var d = D.ITEMS[it.k]; if (d && d.junk) return d.cost || 0; return sp0.apply(g, arguments); };
  var sell0 = g.sell; g.sell = function (it) { var d = D.ITEMS[it.k]; if (d && d.junk && !d.cost) { g.log('The keeper looks at the ' + d.n + ', and then at you.', '#a8a0b0'); return false; } return sell0.apply(g, arguments); };
  // uses: a card is read (once each per run it does a small thing), dice are rolled
  var use0 = g.useItem; g.useItem = function (it) { var d = it && D.ITEMS[it.k], p = g.p, run = g.run; if (!d || !d.junk) return use0.apply(g, arguments);
    if (d.tarot !== undefined) { var c = D.TAROT[d.tarot]; run.tarot = run.tarot || {}; var first = !run.tarot[d.tarot]; run.tarot[d.tarot] = 1; g.log(c[0] + '. ' + c[1], '#c0a0ff');
      if (first) { if (c[2] === 'luck+') { g.luck(1); g.log('You feel, briefly, looked after.', '#a0e0a0'); } else if (c[2] === 'luck-') { g.luck(-1); g.log('You wish you had not turned that one over.', '#ff9060'); } else if (c[2] === 'heal') { g.heal(4); } else if (c[2] === 'focus') { p.fp = Math.min(p.d.maxFp, p.fp + 4); } else if (c[2] === 'see') { var un = p.inv.filter(function (x) { return !x.bknown && !D.ITEMS[x.k].junk; })[0]; if (un) { un.bknown = true; g.log('For a moment you see the ' + g.itemName(un, true) + ' for what it is.', '#a0d0ff'); } }
        var have = Object.keys(run.tarot).length; if (have === 22 && !run.tarotFull) { run.tarotFull = 1; g.luck(3); g.log('That is all twenty-two, turned over one by one in this place. Something that keeps count of such things is impressed.', '#ffd060'); } else if (have % 5 === 0) g.log(have + ' of the twenty-two cards read.', '#a8a0b0'); }
      return true; }
    if (it.k === 'dice') { var a = 1 + fl(g.rng() * 6), b = 1 + fl(g.rng() * 6); g.log('You roll the bones: ' + a + ' and ' + b + (a === b ? '. A pair. Nobody is here to pay you.' : '.'), '#d8d0b8'); return true; }
    g.log(d.d || 'It is what it is.', '#a8a0b0'); return false; };

  // ------------------------------------------------------------------ models: junk on the floor (built as small props, drawn at true size) and furniture
  var WOOD = M([110, 76, 44], 0.08, 6, { n: 0.4 }), DWOOD = M([58, 40, 30], 0.1, 8, { n: 0.4 }), IRON = M([60, 62, 72], 0.7, 26), BONE = M([228, 220, 192], 0.2, 12), RAG = M([120, 104, 80], 0.05, 4, { n: 0.5 }), CLAY = M([170, 96, 60], 0.15, 8, { n: 0.3 }), WAX = M([226, 214, 170], 0.3, 14), ASH = M([60, 58, 60], 0.02, 2, { n: 0.6 }), STONE = M([124, 122, 132], 0.1, 8, { n: 0.4 }), OLDGOLD = M([150, 140, 80], 0.7, 24), PARCH = M([226, 212, 170], 0.05, 4), BLACK = M([10, 8, 10], 0, 1), CHALK = M([230, 228, 220], 0, 1, { e: 0.25 }), CLOTH = M([96, 70, 60], 0.05, 4, { n: 0.5 });
  var JM = {
    bone: function (b, f) { cp(b, f, [-0.13, 0.025, 0], [0.13, 0.025, 0.03], 0.018, 0.018, BONE); sp(b, f, [-0.14, 0.03, 0], 0.03, BONE); sp(b, f, [0.14, 0.03, 0.03], 0.03, BONE); },
    rag: function (b, f) { K.mound ? K.mound(b, f, [0, 0, 0], 0.13, 0.03, 0.1, RAG, null, 5) : bx(b, f, -0.12, 0, -0.09, 0.12, 0.02, 0.09, RAG); },
    shard: function (b, f) { bx(b, f, -0.08, 0, -0.03, 0.0, 0.035, 0.04, CLAY); bx(b, f, 0.03, 0, 0.0, 0.09, 0.025, 0.06, CLAY); bx(b, f, -0.01, 0, -0.09, 0.05, 0.02, -0.04, M([120, 150, 150], 0.5, 20)); },
    candlestub: function (b, f) { cp(b, f, [0, 0, 0], [0, 0.06, 0], 0.022, 0.02, WAX); cp(b, f, [0, 0.06, 0], [0, 0.075, 0], 0.003, 0.003, BLACK); },
    oldcoin: function (b, f) { cp(b, f, [0, 0, 0], [0, 0.008, 0], 0.03, 0.03, OLDGOLD); cp(b, f, [0.05, 0, 0.03], [0.05, 0.008, 0.03], 0.026, 0.026, OLDGOLD); },
    dice: function (b, f) { bx(b, f, -0.05, 0, -0.02, -0.01, 0.04, 0.02, BONE); bx(b, f, 0.02, 0, 0.01, 0.06, 0.04, 0.05, BONE); },
    oddkey: function (b, f) { cp(b, f, [-0.02, 0.008, 0], [0.09, 0.008, 0], 0.007, 0.007, IRON); sp(b, f, [-0.045, 0.01, 0], 0.028, IRON); bx(b, f, 0.07, 0, 0, 0.09, 0.014, 0.03, IRON); },
    wood: function (b, f) { bx(b, f, -0.3, 0, -0.06, 0.3, 0.05, 0.02, WOOD); bx(b, f, -0.24, 0.05, -0.02, 0.26, 0.1, 0.06, DWOOD); },
    pikeskull: function (b, f) { if (K.skull) K.skull(b, f, [0, 0.1, 0], 0.1); else sp(b, f, [0, 0.1, 0], 0.1, BONE); },
    tarot: function (b, f, i) { var h = (i * 47) % 360, c = [130 + 90 * cos(h / 57.3), 110 + 80 * cos((h + 120) / 57.3), 120 + 90 * cos((h + 240) / 57.3)]; bx(b, f, -0.04, 0, -0.065, 0.04, 0.006, 0.065, PARCH); bx(b, f, -0.03, 0.006, -0.05, 0.03, 0.009, 0.05, M(c, 0.1, 6)); } };
  Object.keys(JM).forEach(function (k) { if (k !== 'tarot') R3.addProp('j_' + k, function (b, c) { JM[k](b, K.face(c, 0.5)); }); });
  for (var ti = 0; ti < 22; ti++) (function (i) { R3.addProp('j_tarot' + i, function (b, c) { JM.tarot(b, K.face(c, 0.3 + i * 0.2), i); }); })(ti);
  var fs0 = COY.floorSprite; COY.floorSprite = function (it, run) { var d = D.ITEMS[it.k]; if (d && d.junk) { var c = R3.prop('j_' + it.k, 0, 0); if (c && c.fs === undefined) c.fs = 1.25; return c || (fs0 ? fs0.apply(COY, arguments) : null); } return fs0.apply(COY, arguments); };

  var P = {};
  function cab(open) { return function (b, c) { var f = K.face(c, 0.0); bx(b, f, -0.45, 0, -0.2, 0.45, 1.5, 0.2, WOOD); bx(b, f, -0.48, 1.5, -0.23, 0.48, 1.56, 0.23, DWOOD); bx(b, f, -0.48, 0, -0.23, 0.48, 0.06, 0.23, DWOOD);
    if (open) { bx(b, f, -0.4, 0.1, 0.19, 0.4, 1.44, 0.21, BLACK); bx(b, f, -0.4, 0.55, 0.16, 0.4, 0.58, 0.21, DWOOD); bx(b, f, -0.4, 1.0, 0.16, 0.4, 1.03, 0.21, DWOOD); bx(b, f, -0.47, 0.08, 0.2, -0.43, 1.46, 0.58, WOOD); bx(b, f, 0.43, 0.08, 0.2, 0.47, 1.46, 0.58, WOOD); }
    else { bx(b, f, -0.01, 0.08, 0.2, 0.01, 1.46, 0.215, DWOOD); sp(b, f, [-0.07, 0.8, 0.22], 0.025, IRON); sp(b, f, [0.07, 0.8, 0.22], 0.025, IRON); bx(b, f, -0.42, 0.74, 0.2, 0.42, 0.76, 0.212, DWOOD); } }; }
  P.cabinet = [cab(false), { solid: 1, tall: 1 }]; P.cabinetopen = [cab(true), { solid: 1, tall: 1 }];
  P.chair = [function (b, c) { var f = K.face(c, 0.4), i; for (i = 0; i < 4; i++) cp(b, f, [(i & 1 ? 0.16 : -0.16), 0, (i & 2 ? 0.16 : -0.16)], [(i & 1 ? 0.16 : -0.16), 0.42, (i & 2 ? 0.16 : -0.16)], 0.022, 0.02, DWOOD); bx(b, f, -0.19, 0.42, -0.19, 0.19, 0.46, 0.19, WOOD); cp(b, f, [-0.16, 0.46, -0.16], [-0.16, 0.95, -0.17], 0.02, 0.018, DWOOD); cp(b, f, [0.16, 0.46, -0.16], [0.16, 0.95, -0.17], 0.02, 0.018, DWOOD); bx(b, f, -0.17, 0.72, -0.18, 0.17, 0.9, -0.15, WOOD); }, {}];
  P.pikebare = [function (b, c) { var f = K.face(c, 0.2), i; for (i = 0; i < 3; i++) { var x = [-0.3, 0.02, 0.32][i], h = [1.5, 1.85, 1.4][i], z = [0.05, -0.1, 0.1][i]; cp(b, f, [x, 0, z], [x + (i - 1) * 0.03, h, z], 0.022, 0.016, DWOOD); cp(b, f, [x + (i - 1) * 0.03, h, z], [x + (i - 1) * 0.034, h + 0.2, z], 0.018, 0.003, IRON); } }, { tall: 1 }];
  P.torchout = [function (b, c, r) { var t = R3.propFn('torch'); if (t) t(b, c, r); sp(b, c, [0, 1.44, 0], 0.07, BLACK); }, { solid: 1 }];
  P.splinters = [function (b, c) { var f = K.face(c, 0.7), i; for (i = 0; i < 6; i++) { var a = i * 1.1, x = cos(a) * 0.22, z = sin(a * 1.3) * 0.2; bx(b, f, x - 0.16, 0, z - 0.025, x + 0.14, 0.03 + (i % 2) * 0.03, z + 0.03, i % 2 ? WOOD : DWOOD); } }, { flat: 0.6 }];
  P.bedroll = [function (b, c) { var f = K.face(c, 0.3); bx(b, f, -0.45, 0, -0.28, 0.5, 0.03, 0.28, CLOTH); cp(b, f, [-0.52, 0.09, -0.26], [-0.52, 0.09, 0.26], 0.09, 0.09, RAG); bx(b, f, -0.2, 0.03, -0.26, 0.48, 0.07, 0.26, M([70, 84, 74], 0.05, 4, { n: 0.5 })); }, { flat: 0.6 }];
  P.ashes = [function (b, c) { var f = K.face(c, 0.2), i; for (i = 0; i < 7; i++) { var a = i * 0.9; sp(b, f, [cos(a) * 0.3, 0.05, sin(a) * 0.3], 0.07, STONE); } if (K.mound) K.mound(b, f, [0, 0, 0], 0.22, 0.06, 0.22, ASH, null, 6); else bx(b, f, -0.2, 0, -0.2, 0.2, 0.04, 0.2, ASH); cp(b, f, [-0.14, 0.05, 0.05], [0.16, 0.07, -0.04], 0.025, 0.02, BLACK); }, { flat: 0.6 }];
  P.leanto = [function (b, c) { var f = K.face(c, 0.25), i; cp(b, f, [-0.5, 0, 0.3], [-0.5, 1.0, -0.2], 0.025, 0.02, DWOOD); cp(b, f, [0.5, 0, 0.3], [0.5, 1.0, -0.2], 0.025, 0.02, DWOOD); cp(b, f, [-0.55, 1.0, -0.2], [0.55, 1.0, -0.2], 0.025, 0.025, DWOOD); for (i = 0; i < 6; i++) { var t = i / 6; bx(b, f, -0.5, 1.0 - t * 0.95 - 0.02, -0.2 + t * 0.55, 0.5, 1.0 - t * 0.95 + 0.14, -0.2 + t * 0.55 + 0.03, i % 2 ? CLOTH : RAG); } }, {}];
  P.chalkcircle = [function (b, c) { var f = K.face(c, 0.0), i; for (i = 0; i < 40; i++) { var a = i / 40 * 6.283; sp(b, f, [cos(a) * 0.42, 0.006, sin(a) * 0.42], 0.016, CHALK); } for (i = 0; i < 5; i++) { var a2 = i / 5 * 6.283 + 0.3, a3 = (i + 2) / 5 * 6.283 + 0.3, n; for (n = 0; n < 10; n++) { var q = n / 10; sp(b, f, [cos(a2) * 0.42 * (1 - q) + cos(a3) * 0.42 * q, 0.005, sin(a2) * 0.42 * (1 - q) + sin(a3) * 0.42 * q], 0.01, CHALK); } cp(b, f, [cos(a2) * 0.42, 0, sin(a2) * 0.42], [cos(a2) * 0.42, 0.05, sin(a2) * 0.42], 0.02, 0.018, WAX); } }, { flat: 0.6 }];
  Object.keys(P).forEach(function (k) { var o = P[k][1] || {}; R3.addProp(k, P[k][0], o); if (o.flat) R3.PROP_FLAT[k] = o.flat; });

  // ------------------------------------------------------------------ furnishing a floor
  function addProp(F, id, x, y, o) { var p = { id: id, v: 0, x: x, y: y, rot: 0 }; if (o) for (var q in o) p[q] = o[q]; F.props.push(p); if (R3.PROP_SOLID[id]) F.block[fl(y) * F.n + fl(x)] = 1; return p; }
  function busy(F, x, y, r) { var i, L = [F.props, F.objs, F.portals, F.spawn.foes, F.spawn.npcs, F.items, F.traps || [], F.lore || [], F.perils || [], F.lairs || []]; for (var a = 0; a < L.length; a++) for (i = 0; i < L[a].length; i++) if (abs(L[a][i].x - x) < r && abs(L[a][i].y - y) < r) return true; return false; }
  function inEvent(F, x, y) { var E = F.events || []; for (var i = 0; i < E.length; i++) if (x >= E[i].x - 1 && y >= E[i].y - 1 && x < E[i].x + E[i].w + 1 && y < E[i].y + E[i].h + 1) return true; var Jc = F.jail && F.jail.c; if (Jc && x >= Jc.x - 2 && y >= Jc.y - 2 && x < Jc.x + Jc.w + 2 && y < Jc.y + Jc.h + 2) return true; return false; }
  function clearTile(F, x, y) { var i = y * F.n + x; return x > 2 && y > 2 && x < F.n - 3 && y < F.n - 3 && !F.wall[i] && !F.water[i] && !F.block[i] && !F.doors[i] && F.d0[i] >= 4; }
  // an open patch: every tile within `rad` is clear floor and nothing else stands on it
  function patch(F, rng, rad, minD) { for (var t = 0; t < 260; t++) { var x = rng.int(4, F.n - 5), y = rng.int(4, F.n - 5), ok = true, dx, dy; if (F.d0[y * F.n + x] < (minD || 8) || inEvent(F, x, y)) continue; for (dy = -rad - 1; dy <= rad + 1 && ok; dy++) for (dx = -rad - 1; dx <= rad + 1; dx++) { if (abs(dx) <= rad && abs(dy) <= rad ? !clearTile(F, x + dx, y + dy) : (F.doors[(y + dy) * F.n + x + dx] ? true : false)) { ok = false; break; } } if (!ok || busy(F, x + 0.5, y + 0.5, rad + 1.2)) continue; return { x: x, y: y }; } return null; }
  function junkIt(k, q) { return { k: k, q: q || 1 }; }   // contents are kept as light records until the container is opened
  var SCENES = {
    shelter: { rad: 1, say: 'Someone lived here a while: a bedroll, a dead fire, a roof of rags. They did not pack.', make: function (F, s, r) { addProp(F, 'ashes', s.x + 0.5, s.y + 0.5); addProp(F, 'bedroll', s.x + 1.5, s.y + 0.5); addProp(F, 'leanto', s.x + 1.5, s.y - 0.5); var c = addProp(F, 'crate', s.x - 0.5, s.y + 1.5, { breakable: true }); c.stashSet = [junkIt('rag'), junkIt('bone'), junkIt('candlestub', 1 + r.int(0, 1))].concat(r.chance(0.35) ? [junkIt('bread')] : []); } },
    cardgame: { rad: 1, say: 'A table, two chairs, a hand of cards laid face down. Whoever was losing left in a hurry.', make: function (F, s, r) { var t = addProp(F, 'table', s.x + 0.5, s.y + 0.5, { breakable: true }), cards = [], n = 2 + r.int(0, 2), i; for (i = 0; i < n; i++) cards.push(junkIt('tarot' + r.int(0, 21))); t.stashSet = cards.concat([junkIt('dice')]).concat(r.chance(0.6) ? [junkIt('oldcoin', 1 + r.int(0, 2))] : []); addProp(F, 'chair', s.x + 1.5, s.y + 0.5, { breakable: true, rot: 1 }); addProp(F, 'chair', s.x - 0.5, s.y + 0.5, { breakable: true, rot: 3 }); } },
    ritual: { rad: 1, say: 'A circle in chalk, five burnt-down candles, and a card in the middle of it. Nobody came back to rub it out.', make: function (F, s, r) { var c = addProp(F, 'chalkcircle', s.x + 0.5, s.y + 0.5); c.stashSet = [junkIt('tarot' + [13, 15, 16, 18][r.int(0, 3)]), junkIt('candlestub', 2 + r.int(0, 2))].concat(r.chance(0.5) ? [junkIt('bone')] : []); if (R3.propFn('skullpile')) addProp(F, 'skullpile', s.x + 0.5, s.y - 0.5); } },
    nook: { rad: 1, say: 'A gaoler\u2019s nook: his chair, his table, his cabinet. He kept the keys to everything, including doors that are not there any more.', make: function (F, s, r) { addProp(F, 'table', s.x + 0.5, s.y + 0.5, { breakable: true }).stashSet = [junkIt('dice')].concat(r.chance(0.5) ? [junkIt('candlestub')] : []); addProp(F, 'chair', s.x + 0.5, s.y + 1.5, { breakable: true }); addProp(F, 'cabinet', s.x - 0.5, s.y - 0.5, { breakable: true }).stashSet = [junkIt('oddkey', 1 + r.int(0, 2)), junkIt('oldcoin', 1 + r.int(0, 1))].concat(r.chance(0.15) ? [junkIt('cellkey')] : []).concat(r.chance(0.3) ? [junkIt('ale')] : []); } },
    pantry: { rad: 1, say: 'A store: barrels, a cabinet, the smell of flour that is no longer flour.', make: function (F, s, r) { addProp(F, 'cabinet', s.x + 0.5, s.y - 0.5, { breakable: true }).stashSet = [junkIt('shard', 1 + r.int(0, 1))].concat(r.chance(0.5) ? [junkIt(r.pick(['hardtack', 'cheese', 'apple']))] : []); addProp(F, 'barrel', s.x - 0.5, s.y + 1.5, { breakable: true }).stashSet = r.chance(0.4) ? [junkIt('apple', 1 + r.int(0, 1))] : []; addProp(F, 'barrel', s.x + 1.5, s.y + 1.5, { breakable: true }).stashSet = r.chance(0.3) ? [junkIt('rag')] : []; } },
    gibbet: { rad: 1, say: 'Pikes, set in a row where everyone coming through must pass them.', make: function (F, s) { if (R3.propFn('pikehead')) { addProp(F, 'pikehead', s.x - 0.5, s.y + 0.5); addProp(F, 'pikehead', s.x + 1.5, s.y + 0.5); } } } };
  var ZONES = [[/cells|closet|tunnel/, ['nook', 'cardgame', 'shelter']], [/torture|overseer|lab|workshop|chamber|temple/, ['ritual', 'gibbet', 'cardgame']], [/halls|fancy|throne|royal|trove|arsenal/, ['cardgame', 'pantry', 'gibbet']], [/pit|cellar|passage|pitch|canyon|den|cave/, ['shelter', 'pantry']], [/./, ['shelter', 'cardgame']]];
  D.SCENES = SCENES; D.sceneZones = ZONES; D.THINGS.names = NAMES; D.THINGS.holds = HOLDS; D.THINGS.pickJunk = pickJunk;
  var gen0 = COY.genFloor;
  COY.genFloor = function (run, fid) {
    var F = gen0.apply(this, arguments), rng = COY.RNG(F.seed ^ 0x7417), def = F.def, n = F.n, TH = D.THINGS, i, s;
    try {
      F.scenes = [];
      // furniture already standing: it breaks, and (outside a keeper's room) it holds things
      F.props.forEach(function (pr) { if (pr.lair || pr.lt && pr.id !== 'torch') return; var ev = inEvent(F, fl(pr.x), fl(pr.y)); if (BREAK[pr.id] && !ev) pr.breakable = true; if (HOLDS[pr.id]) { if (ev) pr.noStash = 1; else pr.loot = false; } });
      // one or two composed places
      var zone = ZONES.filter(function (z) { return z[0].test(F.area || fid); })[0][1], want = (rng() < TH.scene[0] ? 1 : 0) + (rng() < TH.scene[1] ? 1 : 0), used = {};
      if (def.out || F.kind === 'cave' || !(F.rooms && F.rooms.length)) zone = ['shelter'];   /* no tables and cabinets in a cave or under the sky */
      for (i = 0; i < want; i++) { var kind = rng.pick(zone); if (used[kind]) continue; s = patch(F, rng, SCENES[kind].rad, 10); if (!s) continue; used[kind] = 1; SCENES[kind].make(F, s, rng); F.scenes.push({ kind: kind, x: s.x + 0.5, y: s.y + 0.5 }); }
      // a cabinet or two, standing free in a room
      if (!def.out && F.kind !== 'cave' && TH.cabinets[1] > 0) { var nc = rng.int(TH.cabinets[0], TH.cabinets[1]); for (i = 0; i < nc; i++) { s = patch(F, rng, 0, 8); if (s) addProp(F, 'cabinet', s.x + 0.5, s.y + 0.5, { breakable: true }); } }
      // and now and then something small lying about: against a wall, out of the way, never in a doorway or a passage
      var loose = 0; for (i = 0; i < TH.looseMax; i++) { if (rng() > TH.loose) continue; for (var t = 0; t < 120; t++) { var x = rng.int(4, n - 5), y = rng.int(4, n - 5), ix = y * n + x; if (!clearTile(F, x, y) || inEvent(F, x, y) || busy(F, x + 0.5, y + 0.5, 2.2)) continue; var walls = 0, open = 0, d; for (d = 0; d < 8; d++) { var j = (y + [0, 0, 1, -1, 1, 1, -1, -1][d]) * n + x + [1, -1, 0, 0, 1, -1, 1, -1][d]; if (F.doors[j]) { open = -99; break; } if (F.wall[j]) walls++; else if (!F.block[j]) open++; } if (walls < 1 || open < 5) continue; F.items.push({ x: x + 0.5, y: y + 0.5, roll: '=' + pickJunk(rng), keep: 1, junk: 1 }); loose++; break; } }
      F.looseJunk = loose;
    } catch (e) { COY.thingsError = COY.thingsError || e; }
    return F; };

  // ------------------------------------------------------------------ containers
  function holds(pr) { return pr && !pr.broken && !pr.noStash && (pr.stash || pr.stashSet || HOLDS[pr.id]) ? (NAMES[pr.id] || 'thing') : null; }
  g.holdsThings = holds;
  g.stashOf = function (pr) { if (pr.stash) return pr.stash; var out = [], TH = D.THINGS, k = HOLDS[pr.id] || (pr.id === 'table' ? 'table' : null), i;
    if (pr.stashSet) { pr.stashSet.forEach(function (q) { var it = g.mkItem(q.k, {}); if (D.ITEMS[it.k].stack || q.q > 1) it.q = q.q || 1; if (!D.ITEMS[it.k].junk && g.obscure) g.obscure(it); out.push(it); }); delete pr.stashSet; }
    else if (k && TH.stash[k]) { var S = TH.stash[k], r = g.rng(); if (r >= S[0]) { var nj = 1 + fl(g.rng() * S[2]); for (i = 0; i < nj; i++) put(out, g.mkItem(pickJunk(g.rng), {})); if (r >= S[1]) out.push(g.randItem()); } }
    pr.stash = out; return out; };
  function same(a, b) { var d = D.ITEMS[a.k]; return a !== b && a.k === b.k && a.buc === b.buc && !!a.bknown === !!b.bknown && !!a.id === !!b.id && (a.ench || 0) === (b.ench || 0) && !a.rar && !b.rar && !a.lit && !b.lit && !a.shop && !b.shop && !a.owner && !b.owner && (d.stack || d.cls === 'potion' || d.cls === 'scroll' || d.cls === 'food' || d.cls === 'gem') && !d.nostack && a.charges === b.charges && a.fuel === b.fuel && (a.made || 0) === (b.made || 0); }
  g.sameThing = same;
  function put(list, it) { for (var i = 0; i < list.length; i++) if (same(list[i], it)) { list[i].q = (list[i].q || 1) + (it.q || 1); return list[i]; } list.push(it); return it; }
  g.openStash = function (pr) { var nm = holds(pr); if (!nm) return false; if (nm === 'thing' && D.THINGS.names[pr.id]) nm = D.THINGS.names[pr.id]; return g.act('search', 0.8, function () { var st = g.stashOf(pr); if (pr.id === 'cabinet') pr.id = 'cabinetopen'; g.stashAt = pr; g.overlay = 'stash'; if (A.fx) A.fx('locker'); if (!pr.looked) { pr.looked = 1; g.log(st.length ? 'You look ' + (pr.id === 'table' || pr.id === 'chalkcircle' ? 'over the ' : 'into the ') + nm + '.' : 'The ' + nm + ' is empty.', '#d8d0b8'); } }); };
  g.stashTake = function (pr, i) { var st = pr.stash, it = st && st[i]; if (!it) return false; st.splice(i, 1); g.give(it, true); A.sfx('pickup'); return true; };
  g.stashPut = function (pr, it) { var p = g.p, st = pr.stash; if (!st || p.inv.indexOf(it) < 0 || g.slotOf(it)) return false; if (g.stuck && g.stuck(it, 'drop')) return false; if (st.length >= D.THINGS.cap && !st.some(function (q) { return same(q, it); })) { g.log('It is full.', '#ff9060'); return false; } p.inv.splice(p.inv.indexOf(it), 1); put(st, it); g.recalc(); A.sfx('pickup'); return true; };

  // ------------------------------------------------------------------ doing things to things
  function flame(F, p, pr) { if (p.eq.offhand && p.eq.offhand.lit) return 'the torch in your hand'; if (F.props.some(function (q) { return !q.broken && q !== pr && /^(torch|brazier|campfire|forge|oven)$/.test(q.id) && g.dist(q, p) < 2.6; })) return 'the fire beside you'; var c = p.inv.filter(function (it) { return it.k === 'candlestub'; })[0]; return c ? c : null; }
  g.douse = function (pr) { var F = g.F; return g.act('search', 1.0, function () { var ix = -1; F.lights.forEach(function (l, i) { if (abs(l.x - pr.x) < 0.1 && abs(l.y - pr.y) < 0.1) ix = i; }); if (ix >= 0) pr.ltOff = F.lights.splice(ix, 1)[0]; pr.id = 'torchout'; A.sfx('hit'); g.log('You smother the torch. The dark comes in a step closer.', '#a8a0b0'); if (g.look) g.look(); }); };
  g.relight = function (pr) { var F = g.F, p = g.p, fl2 = flame(F, p, pr); if (!fl2) { g.log('You have nothing to light it from: a torch in the hand, a fire beside you, or a candle stub.', '#ff9060'); return false; }
    return g.act('search', 1.5, function () { if (typeof fl2 === 'object') g.take(fl2); pr.id = 'torch'; var lt = R3.PROP_LIGHT.torch; F.lights.push(pr.ltOff || { x: pr.x, y: pr.y, r: lt[3], c: lt, warm: true, fire: true }); delete pr.ltOff; g.log('The torch takes from ' + (typeof fl2 === 'object' ? 'the candle stub, which is spent' : fl2) + '.', '#ffd060'); if (g.look) g.look(); }); };
  g.takeHeads = function (pr) { return g.act('search', 2.0, function () { pr.id = 'pikebare'; var n = 2 + (g.rng() < 0.5 ? 1 : 0), it = g.mkItem('pikeskull', {}); it.q = n; g.dropAt(it, g.p.x, g.p.y); g.log('You lift the heads down, one at a time. ' + n + ' of them. It seemed the least anyone could do.', '#c0a0ff'); if (g.luck && !g.run.headsDown) { g.run.headsDown = 1; g.luck(1); } }); };
  function thingNear() { var p = g.p, F = g.F, best = null, bd = 1.7; if (!F) return null; F.props.forEach(function (pr) { if (pr.broken) return; var kind = pr.id === 'pikehead' ? 'heads' : pr.id === 'torch' ? 'douse' : pr.id === 'torchout' ? 'light' : holds(pr) ? 'stash' : null; if (!kind) return; var d = g.dist(pr, p); if (d < bd && (kind === 'stash' && !R3.PROP_SOLID[pr.id] ? d < 1.2 : true)) { bd = d; best = { pr: pr, kind: kind }; } }); return best; }
  g.thingNear = thingNear;
  function line(t) { var nm = NAMES[t.pr.id] || 'thing'; return t.kind === 'heads' ? 'Take the heads down from the pikes' : t.kind === 'douse' ? 'Put out the torch' : t.kind === 'light' ? 'Light the torch' : (t.pr.id === 'cabinet' ? 'Open the ' : t.pr.id === 'table' || t.pr.id === 'chalkcircle' ? 'Look over the ' : 'Look into the ') + nm; }
  g.useThing = function (t) { return t.kind === 'heads' ? g.takeHeads(t.pr) : t.kind === 'douse' ? g.douse(t.pr) : t.kind === 'light' ? g.relight(t.pr) : g.openStash(t.pr); };

  // what breaks, spills
  function spill(F, pr) { pr.spilt = 1; var st = (pr.stash || pr.stashSet || HOLDS[pr.id]) && !pr.noStash ? g.stashOf(pr) : [], nw = BREAK[pr.id] || 0, i; st.forEach(function (it) { g.dropAt(it, pr.x, pr.y); }); pr.stash = [];
    var w = 0; for (i = 0; i < nw; i++) if (g.rng() < 0.6) w++; if (w) { var wd = g.mkItem('wood', {}); wd.q = w; g.dropAt(wd, pr.x, pr.y); }
    if (g.stashAt === pr) { g.stashAt = null; if (g.overlay === 'stash') g.overlay = null; }
    F.props.push({ id: 'splinters', v: 0, x: pr.x, y: pr.y, rot: 0, debris: 1 }); }
  // scenes speak once, when you come on them
  function scenesTick() { var F = g.F, p = g.p; if (!F || !F.scenes) return; for (var i = 0; i < F.scenes.length; i++) { var s = F.scenes[i]; if (!s.seen && g.dist(s, p) < 3.2 && F.los(p.x, p.y, s.x, s.y)) { s.seen = 1; g.log(SCENES[s.kind].say, '#c0b8d8'); } } }
  var up0 = g.update; g.update = function () { var r = up0.apply(g, arguments), F = g.F; if (F && g.run && !g.run.over && g.p) { for (var i = 0; i < F.props.length; i++) { var pr = F.props[i]; if (pr.broken && !pr.spilt && (BREAK[pr.id] || pr.stash || pr.stashSet)) spill(F, pr); } scenesTick(); if (g.overlay === 'stash' && (!g.stashAt || g.stashAt.broken || g.dist(g.stashAt, g.p) > 2.4)) { g.overlay = null; g.stashAt = null; } } return r; };

  // ------------------------------------------------------------------ dropping: onto free floor, apart from other things, and onto its like
  g.dropAt = function (it, x, y) { var F = g.F, TH = D.THINGS, n = F.n, i, best = null;
    var ok = function (ax, ay) { var tx = fl(ax), ty = fl(ay); return tx > 0 && ty > 0 && tx < n - 1 && ty < n - 1 && !F.solid(tx, ty) && !F.block[ty * n + tx] && (!F.los || F.los(x, y, ax, ay) || (fl(x) === tx && fl(y) === ty)); };
    for (i = 0; i < F.items.length; i++) { var o = F.items[i]; if (o.it && same(o.it, it) && abs(o.x - x) < TH.mergeR && abs(o.y - y) < TH.mergeR && Math.hypot(o.x - x, o.y - y) < TH.mergeR && (!F.los || F.los(x, y, o.x, o.y))) { o.it.q = (o.it.q || 1) + (it.q || 1); return o; } }   // joins its like
    var far = null, farD = -1; for (var t = 0; t < 60 && !best; t++) { var rad = 0.2 + t * 0.035, a = Math.random() * 6.283, k0 = t === 0 && ok(x, y), nx = k0 ? x : x + cos(a) * rad * (0.4 + 0.6 * Math.random()), ny = k0 ? y : y + sin(a) * rad * (0.4 + 0.6 * Math.random()); if (!ok(nx, ny)) continue; var md = 9; for (i = 0; i < F.items.length; i++) { var dd = Math.hypot(F.items[i].x - nx, F.items[i].y - ny); if (dd < md) md = dd; } if (md >= TH.apart) best = { x: nx, y: ny }; else if (md > farD) { farD = md; far = { x: nx, y: ny }; } }
    if (!best && far) best = far;   /* a crowded spot: the place farthest from everything else */
    if (!best) best = ok(x, y) ? { x: x, y: y } : { x: g.p ? g.p.x : x, y: g.p ? g.p.y : y };
    var ent = { it: it, x: best.x, y: best.y }; F.items.push(ent); return ent; };

  // ------------------------------------------------------------------ the screen, the E line and the hover line
  function drawStash(ctx) { if (g.drawPeek) return g.drawPeek(ctx);   /* v0.20: a picture of the furniture, not a list (src/inside.js) */ var pr = g.stashAt, p = g.p, st = pr.stash || [], W = COY.W, i, nm = NAMES[pr.id] || 'thing';
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, COY.H); G.panel(ctx, 90, 40, 780, 440, { gold: true }); G.title(ctx, nm.toUpperCase(), W / 2, 64, 22);
    T(ctx, 'IN THE ' + nm.toUpperCase() + ' (click to take)   ' + st.length + ' / ' + D.THINGS.cap, 110, 86, { size: 9, color: '#8a8490' }); T(ctx, 'YOUR PACK (click to put in)', 490, 86, { size: 9, color: '#8a8490' });
    for (i = 0; i < st.length && i < 20; i++) { if (UI.button(ctx, 110, 100 + i * 18, 360, 17, g.itemName(st[i], true), { id: 'take' + i, align: 'left', size: 9, kind: 'sans' })) { g.stashTake(pr, i); return; } }
    if (!st.length) T(ctx, '(empty)', 120, 104, { size: 10, color: '#6a6470' });
    var mine = g.invList().filter(function (it) { return !g.slotOf(it); });
    for (i = 0; i < mine.length && i < 20; i++) { if (UI.button(ctx, 490, 100 + i * 18, 360, 17, g.itemName(mine[i], true), { id: 'put' + i, align: 'left', size: 9, kind: 'sans', color: mine[i].bknown && mine[i].buc < 0 ? '#ff8060' : undefined })) { g.stashPut(pr, mine[i]); return; } }
    if (st.length && UI.button(ctx, 110, 446, 150, 24, 'Take everything', { id: 'TakeAll', size: 11 })) { while (st.length) g.stashTake(pr, 0); return; }
    if (UI.button(ctx, 700, 446, 150, 24, 'Close (E)', { id: 'StashClose', size: 11 })) { g.overlay = null; g.stashAt = null; return; }
    T(ctx, 'What you leave here stays here. Breaking it spills it.', 280, 462, { size: 9, color: '#8a8490' }); }
  var hooked = false;
  function install() {
    var kt = g.keysTop; g.keysTop = function () { var Pr = COY.pressed; if (g.overlay === 'stash') { if (Pr.e || Pr.escape || Pr.i || Pr.tab) { g.overlay = null; g.stashAt = null; } COY.pressed = {}; return; } return kt.apply(g, arguments); };
    var dr = g.draw; g.draw = function (ctx) { dr.apply(g, arguments); if (g.overlay === 'stash' && g.stashAt && g.p) drawStash(ctx); };
    var cx0 = g.context; g.context = function () { var out = cx0.apply(g, arguments); if (!out.some(function (l) { return l[0] === 'E' && !l.ally; })) { var t = thingNear(); if (t) { out = out.filter(function (l) { return !l.ally; }); var l = ['E', line(t)]; l.thing = t; out.unshift(l); } } return out; };
    var int0 = g.interact; g.interact = function () { var l = g.context().filter(function (q) { return q.thing; })[0]; if (l) return g.useThing(l.thing); return int0.apply(g, arguments); };
    var vb = g.verb; g.verb = function (it) { var d = D.ITEMS[it.k]; if (d && d.junk) return d.use || null; return vb.apply(g, arguments); };
    var il = g.invList; g.invList = function () { var out = il.apply(g, arguments); g.p.inv.forEach(function (it) { if (D.ITEMS[it.k].cls === 'junk' && out.indexOf(it) < 0) out.push(it); }); return out; };
  }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
  var HOV = { cabinet: ['A cabinet', 'E beside it: open'], cabinetopen: ['A cabinet', 'E beside it: look in'], chair: ['A chair', 'breaks for wood'], pikebare: ['Bare pikes', 'you took the heads down'], pikehead: ['Heads on pikes', 'E beside them: take them down'], torch: ['A torch', 'E beside it: put it out'], torchout: ['A dead torch', 'E beside it: light it (needs a flame)'], splinters: ['Splinters', 'it was furniture'], bedroll: ['A bedroll', 'not slept in for a while'], ashes: ['A dead fire', 'cold'], leanto: ['A shelter of rags', 'somebody\u2019s'], chalkcircle: ['A chalk circle', 'E beside it: look it over'], crate: ['A crate', 'E beside it: look in. Breaks.'], barrel: ['A barrel', 'E beside it: look in. Breaks.'], shelf: ['A shelf', 'E beside it: look over'], bookshelf: ['A bookshelf', 'E beside it: look over'], table: ['A table', 'breaks for wood'] };
  D.THINGS.hover = HOV;
  var hv0 = g.hoverInfo; if (hv0) g.hoverInfo = function () { var r = hv0.apply(g, arguments); if (r) return r; var F = g.F, p = g.p; if (!p || !F || g.overlay || g.dialog || g.shop || UI.my < 24 || UI.my > (g.HUD_Y || 9999)) return r; var w = g.s2w(UI.mx, UI.my), best = null, bd = 0.75; F.props.forEach(function (pr) { if (pr.broken || !HOV[pr.id] || !F.seen[fl(pr.y) * F.n + fl(pr.x)]) return; var d = Math.hypot(pr.x - w.x, pr.y - w.y); if (d < bd) { bd = d; best = pr; } }); if (!best) return r; var h = HOV[best.id], hint = h[1]; if (best.id === 'table' && holds(best)) hint = 'E beside it: look it over'; if (best.noStash && HOLDS[best.id]) hint = 'the keeper\u2019s'; return { name: h[0], hint: hint, col: '#ffe9a0' }; };
})(typeof window !== 'undefined' ? window : globalThis);
