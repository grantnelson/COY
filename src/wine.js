/* Crimes of Yore: wine, the Reserve and the Vintner (v0.61).

   The cellars are full of wine now (src/cellars.js lays the floor and stands the casks). This file is what the wine does.

     drinking     A cup from a tun, a vat, a cask of spirit or a still; a bottle off a rack. Wine is the cellar's water and a small mend.
     the ladder   Cups are counted and wear off. Warmed, Merry, Drunk, Sick. Each rung is a bargain, and the last is not.
     the marks    The cellarer chalked every tun: a cross for sound, a ring for turned, a bar for the Imperator's own. You learn the hand
                  by tasting.
     spirit       A bottle of spirit breaks and burns where it lands. A cask of it bursts in fire.
     the Reserve  Once a run, on one cellar floor: ten bottles of Brunello in a stone bin, the last there will ever be. Each one drunk gives
                  the next of ten small things, and keeps giving it for the rest of the run.
     the Vintner  What sleeps on the nest in front of the bin. A rat the size of a bear, and the walls are full of its children.

   Every number is in D.WINE. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, fl = Math.floor, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  var C = D.CELLAR; if (!C || !g || !R3) return;
  function err(e) { COY.errors = COY.errors || []; if (COY.errors.length < 40) COY.errors.push('wine: ' + (e && e.message ? e.message : e)); }
  function now() { return g.run ? g.run.time : 0; }
  function range(a) { return a[0] + g.rng() * (a[1] - a[0]); }
  function say(s, c) { g.log(s, c || '#c8a0b0'); }

  var W = D.WINE = {
    cup: { water: 250, nut: 25, life: 0.04, t: 1.0 },           /* a cup from a sound tun */
    own: { water: 250, nut: 40, life: 0.08, fp: 3 },            /* a cup of the Imperator's own */
    ladder: [1, 3, 5, 7],                                        /* cups at which you are Warmed, Merry, Drunk, Sick */
    wear: 90,                                                    /* seconds for one cup to wear off */
    warm: 2,                                                     /* warmth of clothing a cup is worth against the cold */
    merry: { dealt: 1.1, miss: 0.1, fp: 1 / 6, noise: 1.25 },
    drunk: { taken: 0.9, miss: 0.25, wander: [8, 14], muddle: 2.5 },
    sick: { stun: 2, slow: 12, back: 4, nut: 150 },
    hollow: 3,                                                   /* the Drunkard's ladder starts this many cups higher, and each cup mends twice as much */
    taste: 3,                                                    /* tuns of one mark tasted before you can read the mark */
    sour: 60,                                                    /* a second cup of vinegar inside this many seconds sits badly */
    bottles: { wine_red: { cups: 2, life: 0.06, water: 320, nut: 30 }, wine_sack: { cups: 3, life: 0.08, water: 260, nut: 50 }, wine_spirit: { cups: 2, life: 0, water: 0, nut: 0 } },
    rack: [['wine_red', 70], ['wine_sack', 22], ['wine_spirit', 8]],
    spirit: { r: 1.6, dmg: 7, cask: 9, caskR: 1.7, self: 0.6 },
    reserve: { floors: [2, 3, 4], bottles: 10, wake: 0.2, wakeSneak: 1 / 12, sell: 150, life: 0.25, cups: 2, len: 11, deep: 5 },
    notes: ['Black cherry', 'Old leather', 'Iron', 'Violets', 'Tobacco', 'Earth after rain', 'Smoke', 'Tar', 'Dried fig', 'The long finish'],
    gives: ['six more life', 'one more armour', 'a bleeding wound seeps a quarter slower', 'five more focus', 'hunger and thirst come slower', 'one more Endurance', 'one blow in twenty-five is dodged outright', 'poison and sickness pass a quarter sooner', 'one more Luck', 'one more of what you lean on, and drink never muddles you again'],
    vint: { hp: 172, dmg: [7, 13], spd: 3.3, ac: 3, lv: 12, rush: [12, 14, 16], last: 6, at: [0.7, 0.4], lastAt: 0.15, rate: 3, rear: 0.9, mend: 1 / 40, mendCap: 0.2, unstruck: 3, rats: 4,
      pounce: { min: 3, max: 7.5, wind: 0.65, every: [6, 9], mul: 1.6, pin: 0.8, r: 1.35, miss: 1.3, T: 0.2 }, shy: 2, autoLvl: 13 },
    rat: { hp: 4, dmg: [1, 2], spd: 4.6 }
  };
  var RS = W.reserve, V = W.vint;

  // ------------------------------------------------------------------ the bottles you carry
  var kit = COY.cellarKit || {}, M = R3.M;
  function bottleArt(glass, wax, label) { return function (b, f, Kt) { var K = Kt.K; K.lathe(b, f, 0, 0, [[0, 0.01], [0.004, 0.058], [0.2, 0.058], [0.25, 0.02], [0.33, 0.018]], M(glass, 0.9, 60, { e: 0.05 }), null, { seg: 12 }); K.lathe(b, f, 0, 0, [[0.31, 0.022], [0.345, 0.022], [0.345, 0]], M(wax, 0.3, 12), null, { seg: 8 }); if (label) K.lathe(b, f, 0, 0, [[0.07, 0.06], [0.15, 0.06]], M(label, 0.05, 4, { n: 0.3 }), function (a, v, o) { if (Math.cos(a) < 0.1) o.skip = 1; }, { seg: 12 }); }; }
  function IT(id, n, cost, o) { o.id = id; o.cls = 'tool'; o.n = n; o.p = 0; o.w = 1; o.cost = cost; o.wine = 1; D.ITEMS[id] = o; }
  IT('wine_red', 'bottle of cellar red', 6, { art: bottleArt([28, 52, 36], [128, 18, 22], [206, 190, 150]), desc: 'Two cups of the under-jail\u2019s own red. It eases thirst and mends a little.' });
  IT('wine_sack', 'bottle of sack', 12, { art: bottleArt([70, 44, 22], [196, 158, 60], [206, 190, 150]), desc: 'Strong sweet wine from over the sea. Three cups in the bottle.' });
  IT('wine_spirit', 'bottle of spirit', 10, { art: bottleArt([150, 170, 176], [60, 60, 66]), desc: 'Clear, and it bites. Two cups, and no thirst eased. Thrown, it breaks and burns where it lands.' });
  IT('brunello', 'Brunello', RS.sell * 2, { art: bottleArt([14, 18, 16], [24, 20, 22], [150, 126, 84]), desc: 'Black glass, black wax, a number in chalk. There were six hundred. There will be no more.' });
  IT('tastevin', 'the cellarer\u2019s tastevin', 90, { wine: 0, art: function (b, f, Kt) { var K = Kt.K, S = M([196, 198, 206], 0.9, 60); K.lathe(b, f, 0, 0, [[0, 0.02], [0.012, 0.085], [0.04, 0.1], [0.045, 0.095], [0.02, 0.08], [0.012, 0.02]], S, null, { seg: 14 }); for (var i = 0; i < 9; i++) Kt.sp(b, f, [0.11 + i * 0.022, 0.012, Math.sin(i * 1.3) * 0.02], 0.011, S); }, desc: 'A shallow silver cup on a chain. Carried, it lets you taste what is in a bottle without drinking it.' });

  // ------------------------------------------------------------------ the ladder
  function hollow() { return g.flag && g.flag('drunkard') ? W.hollow : 0; }
  function notes() { return (g.p && g.p.vintage) || 0; }
  function finish() { return notes() >= 10; }
  function rung() { var p = g.p; if (!p || !p.cups) return 0; var n = p.cups - hollow() + 0.5, L = W.ladder; return n >= L[2] ? 3 : n >= L[1] ? 2 : n >= L[0] ? 1 : 0; }   /* a cup begins to wear off as it is drunk: the rungs are counted to the nearest cup */
  g.cupRung = rung;
  var TAG = ['', 'warmed', 'merry', 'drunk'];
  function sync() { var p = g.p; if (!p) return; var r = rung(), i, ch = false; for (i = 1; i < 4; i++) { if (i === r) { if (!p.st[TAG[i]]) ch = true; p.st[TAG[i]] = { t: 1e6, v: 1 }; } else if (p.st[TAG[i]]) { delete p.st[TAG[i]]; ch = true; } } if (ch) { g.recalc(); if (r && p.cupSaid !== r) { p.cupSaid = r; say(['', 'The wine is warm in you. Nothing down here looks quite so large.', 'You are merry. Your arm is loose and so is your tongue.', 'You are drunk. The floor has opinions.'][r], '#e0a0b0'); } if (!r) p.cupSaid = 0; } }
  function addCups(n) { var p = g.p; p.cups = (p.cups || 0) + n; p.cupT = now();
    if (p.cups - hollow() + 0.5 >= W.ladder[3] && !finish()) { p.cups = W.sick.back + hollow(); p.nut = Math.max(0, p.nut - W.sick.nut); g.status(p, 'stun', W.sick.stun); g.status(p, 'slow', W.sick.slow); say('It comes back up, all of it, on the floor. You hold on to a cask until the room stops.', '#ff9060'); }
    sync(); }
  g.addCups = addCups;
  function mend(f) { var p = g.p; if (f > 0) g.heal(p.d.maxHp * f * (hollow() ? 2 : 1)); }

  var st0 = g.status; g.status = function (e, name, dur, val) { var p = g.p;
    if (e && e.isHero && p) { if (name === 'fear' && rung() >= 1) { if (!(p.fearSaid > now() - 20)) { p.fearSaid = now(); say('It ought to frighten you. The wine does not care.', '#e0a0b0'); } return; }
      var n = notes(); if (n >= 3 && name === 'bleed' && val !== undefined) arguments[3] = val * 0.75; if (n >= 8 && (name === 'poison' || name === 'sick')) arguments[2] = dur * 0.75; }
    if (e && e.def && e.def.vint && (name === 'fear' || name === 'sleep' || name === 'held')) return;
    return st0.apply(g, arguments); };
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d) return r; var k = rung(), n = notes(), fin = finish();
    d.cupMiss = fin ? 0 : k >= 3 ? W.drunk.miss : k >= 2 ? W.merry.miss : 0; d.fpMul = k >= 2 && !fin ? 1 + W.merry.fp : 1;
    if (k >= 1) d.warm = (d.warm || 0) + W.warm; if (k >= 2) d.noise = Math.min(1.8, d.noise * W.merry.noise);
    if (n >= 1) d.maxHp += 6; if (n >= 2) d.ac += 1; if (n >= 4) d.maxFp += 5; return r; };
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { if (o && o.melee && rung() >= 2 && dmg > 0) arguments[1] = dmg * W.merry.dealt; return hit0.apply(g, arguments); };
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p; if (p && dt !== 'dot' && dt !== 'self' && dmg > 0 && dmg < 9000 && src && typeof src === 'object') { if (notes() >= 7 && g.rng() < 0.04) { g.text(p, 'dodge', '#a0d0ff'); return 0; } if (rung() >= 3) arguments[0] = dmg * W.drunk.taken; } return hurt0.apply(g, arguments); };

  // ------------------------------------------------------------------ a cup from the wood
  function markOf(pr) { return pr.id === 'tun' || pr.id === 'greattun' ? (pr.v & 3) : 0; }
  function reads(m) { var r = g.run; return !!(r && (r.cellarBook || ((r.chalk || {})[m] || 0) >= W.taste)); }
  var MARKS = [' (a cross: sound)', ' (a ring: turned)', ' (a bar: the Imperator\u2019s own)'];
  function cupLabel(pr) { if (pr.id === 'spiritcask') return 'Draw a cup of spirit'; if (pr.id === 'still') return 'Draw from the still'; if (pr.id === 'openvat') return pr.lees ? 'Drink from the lees' : 'Drink the must'; var m = markOf(pr); return 'Draw a cup' + (reads(m) ? MARKS[m] : ''); }
  function hasCup(pr) { return !!pr && pr.cups > 0 && !pr.broken && !pr.burst; }
  function tasted(m) { var r = g.run; r.chalk = r.chalk || {}; r.chalk[m] = (r.chalk[m] || 0) + 1; if (r.chalk[m] === W.taste && !r.cellarBook) say(['A cross in chalk. You have it now: a cross is sound wine.', 'A ring in chalk. You have it now: a ring means the tun has turned.', 'A bar in chalk. You have it now: a bar was kept for the Imperator.'][m], '#a0d0ff'); }
  function drawCup(pr) { var p = g.p; if (!hasCup(pr) || !p) return false; if (g.wearing && g.wearing('a_strangle')) { say('You cannot swallow.', '#ff9060'); return false; }
    return !!g.act('search', W.cup.t, function () { if (!hasCup(pr)) return; pr.cups--; if (pr.cups <= 0) pr.dry = 1; if (A && A.sfx) A.sfx('potion'); g.noise(3);
      var wet = function (n) { if (p.water !== undefined) p.water = Math.min(1000, p.water + n); }, fed = function (n) { p.nut = Math.min(2000, p.nut + n); };
      if (pr.spirit) { mend(W.cup.life); addCups(2); say(pr.id === 'still' ? 'It comes off the worm warm and clear, and takes the skin off your throat.' : 'Spirit. It goes down like a lit rope.', '#e0c0a0'); return; }
      if (pr.id === 'openvat') { if (pr.lees) { wet(150); if (g.rng() < 0.35) { g.status(p, 'slow', 6); p.nut = Math.max(0, p.nut - 60); say('Lees: the mud at the bottom of the wine. It is wet. Your stomach turns over.', '#ff9060'); } else say('Lees: the mud at the bottom of the wine. It is wet.', '#c8c0a8'); } else { wet(W.cup.water); fed(60); mend(W.cup.life * 0.5); say('Must, sweet and thick, not wine yet. It feeds you more than it warms you.', '#c8c0a8'); } return; }
      var m = markOf(pr); tasted(m);
      if (m === 1) { wet(W.cup.water); if (p.sourT !== undefined && now() - p.sourT < W.sour) { g.status(p, 'slow', 8); p.nut = Math.max(0, p.nut - 60); say('Vinegar again. It sits in you like a stone.', '#ff9060'); } else say('Vinegar. This tun turned years ago. It is wet, and that is all it is.', '#c8c0a8'); p.sourT = now(); return; }
      if (m === 2) { wet(W.own.water); fed(W.own.nut); mend(W.own.life); p.fp = Math.min(p.d.maxFp, p.fp + W.own.fp); addCups(1); say('Dark, and old, and far too good for this place. Somebody was keeping this.', '#e0a0b0'); return; }
      wet(W.cup.water); fed(W.cup.nut); mend(W.cup.life); addCups(1); say(g.rng.pick ? g.rng.pick(['Rough red, cold from the wood. It will do.', 'Cellar red. You have had worse, and lately.', 'Red wine, a little sharp. Something in your chest unknots.']) : 'Rough red, cold from the wood.', '#e0a0b0'); }); }
  g.drawCup = drawCup;
  function takeBottle(pr) { var p = g.p; if (!pr || !(pr.bottles > 0)) return false;
    return !!g.act('search', 0.8, function () { if (!(pr.bottles > 0)) return; pr.bottles--; var still = pr.id === 'tastingtable' ? 0 : 0, k = g.rng.weighted(W.rack, function (q) { return q[1]; })[0]; if (g.F && g.F.cellar && g.F.cellar.floor === 'stills' && g.rng() < 0.4) k = 'wine_spirit'; void still;
      if (pr.bottles <= 0 && (pr.id === 'rackwall' || pr.id === 'binwall') && pr.v < 1) pr.v = 1; var it = g.mkItem(k); g.give(it, true); if (A && A.sfx) A.sfx('pickup'); say('You draw one out by the neck: a ' + D.ITEMS[k].n + '.', '#c8c0a8'); }); }
  var ACTS = D.ROOM_ACTS;
  if (ACTS) { ['tun', 'greattun', 'openvat', 'spiritcask', 'still'].forEach(function (id) { ACTS[id] = ['Draw a cup', drawCup, hasCup]; });
    ['rackwall', 'binwall', 'tastingtable', 'pupitre'].forEach(function (id) { ACTS[id] = ['Take a bottle', takeBottle, function (pr) { return pr.bottles > 0; }]; }); }
  /* the autoplay knows them as water: it goes to a tun when it is dry, and never past Warmed */
  if (D.WATER && D.WATER.at) ['tun', 'greattun'].forEach(function (id) { D.WATER.at[id] = { n: 'Draw a cup', add: W.cup.water, fill: 0, wine: 1 }; });
  var wa0 = g.waterAt; if (wa0) g.waterAt = function (pr) { if (pr && pr.cel && D.WATER.at[pr.id] && D.WATER.at[pr.id].wine) { var p = g.p; return hasCup(pr) && !!p && p.water !== undefined && p.water < D.WATER.enough && rung() < 1 && !(markOf(pr) === 1 && (reads(1) || pr.sourKnown)); } return wa0.apply(g, arguments); };
  var da0 = g.drinkAt; if (da0) g.drinkAt = function (kind, pr) { if (pr && pr.cel && D.WATER.at[pr.id] && D.WATER.at[pr.id].wine) { if (markOf(pr) === 1) pr.sourKnown = 1; return drawCup(pr); } return da0.apply(g, arguments); };

  // ------------------------------------------------------------------ a bottle in the hand
  function drinkBottle(it) { var p = g.p, k = it.k, o = W.bottles[k]; if (g.wearing && g.wearing('a_strangle')) { say('You cannot swallow.', '#ff9060'); return; } g.take(it); if (A && A.sfx) A.sfx('potion');
    if (k === 'brunello') { p.vintage = (p.vintage || 0) + 1; var n = p.vintage, an; if (p.water !== undefined) p.water = Math.min(1000, p.water + 300); g.heal(p.d.maxHp * RS.life);
      if (n === 6) p.attrs.end += 1; if (n === 9) p.attrs.lck += 1; if (n === 10) { an = lean(); p.attrs[an] += 1; }
      addCups(RS.cups); g.recalc(); if (n <= 10) { say('Brunello of ' + place() + '. ' + W.notes[n - 1] + '.', '#ffd060'); say('It stays with you: ' + W.gives[n - 1] + '.', '#a0e0a0'); } else say('Brunello of ' + place() + '. There is nothing new in it for you, and it is still the best thing you have tasted.', '#ffd060');
      if (g.run) g.run.vintage = p.vintage; return; }
    if (p.water !== undefined && o.water) p.water = Math.min(1000, p.water + o.water); if (o.nut) p.nut = Math.min(2000, p.nut + o.nut); mend(o.life); addCups(o.cups);
    say(k === 'wine_spirit' ? 'You pull the cork with your teeth. It burns all the way down.' : k === 'wine_sack' ? 'Sack: sweet, and stronger than it tastes.' : 'You drink the bottle off. Cellar red.', '#e0a0b0'); }
  function lean() { var p = g.p, best = 'str', k; for (k in p.attrs) if (k !== 'lck' && p.attrs[k] > p.attrs[best]) best = k; return best; }
  function place() { var r = g.run; if (!r) return 'the South'; if (!r.brunelloOf) { try { var H = COY.history(r.seed); r.brunelloOf = String(H.architect || '').split(' of ')[1] || 'Ashmere'; r.brunelloBy = H.rulers && H.rulers[3] ? H.rulers[3].full : 'the old Imperator'; } catch (e) { r.brunelloOf = 'Ashmere'; r.brunelloBy = 'the old Imperator'; } } return r.brunelloOf; }
  g.brunelloOf = place;
  var use0 = g.useItem; g.useItem = function (it) { var d = it && D.ITEMS[it.k], p = g.p; if (!d || !(d.wine || it.k === 'tastevin')) return use0.apply(g, arguments); if (p.st.sleep || p.st.stun || g.run.over) return false;
    if (it.k === 'tastevin') return taste(); return g.act('quaff', 0.9, function () { drinkBottle(it); }); };
  var nm0 = g.itemName; g.itemName = function (it) { var s = nm0.apply(g, arguments); if (it && it.k === 'brunello' && typeof s === 'string') s = s.replace('Brunello', 'Brunello of ' + place()); return s; };
  /* the tastevin: the first potion in the pack you do not know, tasted and named, and not used up */
  function taste() { var p = g.p, r = g.run, it = p.inv.filter(function (q) { return D.ITEMS[q.k].cls === 'potion' && !(r.known && r.known[q.k]); })[0]; if (!it) { say('You turn the little cup over. There is nothing in your pack you do not already know the taste of.', '#a8a0b0'); return false; }
    return g.act('search', 1.5, function () { r.known = r.known || {}; r.known[it.k] = true; if (A && A.sfx) A.sfx('potion'); say('A drop in the silver, and the silver to your tongue. You know it now: ' + g.itemName(it, true) + '.', '#a0d0ff'); }); }
  /* thrown, spirit breaks and burns */
  var th0 = g.throwItem; g.throwItem = function (it) { var k = it && it.k, n0 = g.projs ? g.projs.length : 0, r = th0.apply(g, arguments); if (k === 'wine_spirit' && r !== false) { var a = g.p.act; if (a && a.fn && !a.spirit) { a.spirit = 1; var fn0 = a.fn; a.fn = function () { var n1 = g.projs.length, out = fn0.apply(this, arguments), i; for (i = n1; i < g.projs.length; i++) if (g.projs[i].item && g.projs[i].item.k === 'wine_spirit') g.projs[i].potion = 'wine_spirit'; return out; }; } } void n0; return r; };
  var ph0 = g.potionHit; g.potionHit = function (e, k, x, y) { if (k !== 'wine_spirit') return ph0.apply(g, arguments); x = e ? e.x : x; y = e ? e.y : y; if (A && A.sfx) A.sfx('shatter'); g.burstAt(x, y, W.spirit.r, W.spirit.dmg + (g.area ? g.area.tier : 0), 'fire'); };
  /* fire and spirit: a cask of it bursts, and whatever keeps the Reserve will not cross flame */
  var deep = 0, ba0 = g.burstAt; g.burstAt = function (x, y, r, dmg, dt) { var out = ba0.apply(g, arguments);
    try { if (dt === 'fire' && g.F && deep < 6) { deep++; var p = g.p, F = g.F;
        F.props.forEach(function (pr) { if (!pr.spirit || pr.burst || !(pr.cups > 0) || Math.hypot(pr.x - x, pr.y - y) > r + 0.8) return; pr.burst = 1; pr.cups = 0; pr.dry = 1; var d2 = W.spirit.cask + (g.area ? g.area.tier : 0); if (g.canSee ? true : true) say('A cask of spirit goes up.', '#ff9060'); if (p && Math.hypot(p.x - pr.x, p.y - pr.y) < W.spirit.caskR + 0.3) g.hurt(d2 * W.spirit.self, 'Burned by a bursting cask of spirit', 'fire'); g.burstAt(pr.x, pr.y, W.spirit.caskR, d2, 'fire'); });
        g.foes.forEach(function (e) { if (!e.dead && e.def.vint && e.vt && Math.hypot(e.x - x, e.y - y) < r + 2.5) e.vt.shy = now() + V.shy; }); deep--; } } catch (e) { deep = 0; err(e); }
    return out; };

  // ------------------------------------------------------------------ the Reserve: the room
  var K = kit, mats = kit.mats || {};
  function models() { if (!D.ROOMS || !D.ROOMS.addModels || !K.bx) return; var bx = K.bx, cp = K.cp, sp = K.sp, face = K.K.face;
    var STONE = mats.STONEC, DST = mats.DSTONEC, BLK = M([14, 16, 16], 0.9, 60), WAXB = M([22, 18, 20], 0.3, 12), CH = mats.CHALK, DUST = mats.DUSTC, BONE = mats.BONEC, PAPER = mats.PAPER, CORK = mats.CORK, DOAK = mats.DOAK, HOLE = M([6, 5, 6], 0, 1), RUB = M([70, 64, 62], 0.1, 6, { n: 0.6 }), CLOTH = M([52, 40, 38], 0.05, 4, { n: 0.6 }), SILV = M([190, 192, 200], 0.9, 60), IRON = mats.HOOP;
    var SET = {
      /* the stone bin: two rows of five arched niches, a number chalked under each, and a bottle in as many as are left */
      reservebin: [function (b, c) { var f = face(c, 0), left = R3.curV | 0, i, row, col;
        bx(b, f, -0.5, 0, -0.5, 0.5, 1.5, -0.12, STONE); bx(b, f, -0.5, 1.5, -0.5, 0.5, 1.58, -0.08, DST); bx(b, f, -0.5, 0, -0.12, 0.5, 0.2, -0.06, DST);
        for (i = 0; i < 10; i++) { row = i < 5 ? 1 : 0; col = i % 5; var x = -0.4 + col * 0.2, y = 0.3 + row * 0.6;
          bx(b, f, x - 0.075, y, -0.121, x + 0.075, y + 0.36, -0.119, HOLE); R3.disc(b, f, [x, y + 0.36, -0.118], 0.075, HOLE, 'z');
          cp(b, f, [x - 0.03, y - 0.07, -0.117], [x + 0.03, y - 0.07, -0.117], 0.008, 0.008, CH);
          if (i < left) { cp(b, f, [x, y + 0.02, -0.1], [x, y + 0.2, -0.1], 0.05, 0.05, BLK); cp(b, f, [x, y + 0.2, -0.1], [x, y + 0.3, -0.1], 0.045, 0.016, BLK); sp(b, f, [x, y + 0.31, -0.1], 0.02, WAXB); bx(b, f, x - 0.028, y + 0.07, -0.05, x + 0.028, y + 0.14, -0.047, PAPER); sp(b, f, [x - 0.02, y + 0.22, -0.066], 0.012, SILV); } }
      }, { solid: 1, tall: 1 }],
      /* the nest: corks, ledger pages, straw and small bones, trodden into a ring */
      vintnest: [function (b, c) { var f = face(c, 0), i; R3.disc(b, f, [0, 0.008, 0], 0.5, CLOTH);
        for (i = 0; i < 26; i++) { var a = i * 2.4, r = 0.28 + (i % 5) * 0.045, x = cos(a) * r, z = sin(a) * r; if (i % 3 === 0) bx(b, f, x - 0.05, 0.01, z - 0.035, x + 0.05, 0.02 + (i % 4) * 0.008, z + 0.035, PAPER); else if (i % 3 === 1) cp(b, f, [x, 0.02, z], [x + 0.03, 0.025, z + 0.01], 0.014, 0.012, CORK); else cp(b, f, [x, 0.02, z], [x + cos(a + 1) * 0.07, 0.02, z + sin(a + 1) * 0.07], 0.007, 0.007, BONE); }
      }, {}],
      /* a rat-hole at the foot of a wall: gnawed black, with the mortar it threw out in front of it */
      leeshole: [function (b, c) { var f = face(c, 0), i; bx(b, f, -0.17, 0, -0.5, 0.17, 0.2, -0.49, HOLE); R3.disc(b, f, [0, 0.2, -0.489], 0.17, HOLE, 'z'); R3.disc(b, f, [0, 0.006, -0.36], 0.2, HOLE);
        for (i = 0; i < 9; i++) sp(b, f, [-0.22 + (i * 0.37 % 0.44), 0.02, -0.34 + (i * 0.23 % 0.2)], 0.022 + (i % 3) * 0.008, RUB); }, {}],
      /* the last cellarer: bones in a coat, fallen forward on a small table, a book under one hand and two cups, one on its side */
      cellarerbones: [function (b, c) { var f = face(c, 0);
        bx(b, f, -0.36, 0.5, -0.14, 0.36, 0.55, 0.3, DOAK); [[-0.32, -0.1], [0.32, -0.1], [-0.32, 0.26], [0.32, 0.26]].forEach(function (q) { bx(b, f, q[0] - 0.03, 0, q[1] - 0.03, q[0] + 0.03, 0.5, q[1] + 0.03, DOAK); });
        bx(b, f, -0.14, 0, -0.46, 0.14, 0.34, -0.24, DOAK);                                                             /* the stool */
        cp(b, f, [0, 0.36, -0.34], [0, 0.6, -0.12], 0.13, 0.11, CLOTH); cp(b, f, [0, 0.6, -0.12], [0.02, 0.6, 0.02], 0.1, 0.08, CLOTH);  /* the coat, forward on the table */
        sp(b, f, [0.04, 0.63, 0.1], 0.075, BONE); sp(b, f, [0.04, 0.6, 0.15], 0.045, BONE);                              /* the skull, on its cheek */
        cp(b, f, [-0.1, 0.58, -0.08], [-0.22, 0.57, 0.14], 0.03, 0.022, CLOTH); cp(b, f, [-0.22, 0.57, 0.14], [-0.2, 0.57, 0.2], 0.014, 0.01, BONE);
        cp(b, f, [0.12, 0.58, -0.08], [0.24, 0.57, 0.1], 0.03, 0.022, CLOTH);
        bx(b, f, -0.3, 0.55, 0.1, -0.1, 0.585, 0.26, M([70, 22, 24], 0.2, 8)); bx(b, f, -0.29, 0.585, 0.11, -0.11, 0.59, 0.25, PAPER);   /* the Reserve Book */
        cp(b, f, [0.2, 0.55, 0.2], [0.2, 0.6, 0.2], 0.03, 0.036, SILV); cp(b, f, [0.3, 0.57, 0.08], [0.25, 0.57, 0.02], 0.03, 0.036, SILV);
        cp(b, f, [0.12, 0.55, 0.22], [0.12, 0.7, 0.22], 0.035, 0.035, BLK); cp(b, f, [0.12, 0.7, 0.22], [0.12, 0.78, 0.22], 0.03, 0.012, BLK);
      }, { solid: 1 }]
    };
    D.ROOMS.addModels(SET); R3.PROP_FLAT.vintnest = 0.6; R3.PROP_FLAT.leeshole = 0.6; void IRON; }
  try { models(); } catch (e) { err(e); }

  function reserveFloor(run) { return RS.floors[COY.hashStr(String(run.seed) + ':reserve') % RS.floors.length]; }
  COY.reserveFloor = reserveFloor;
  /* the room is cut out of the stone between two galleries: eleven long, five deep, one doorway a tile wide into the gallery on its near side */
  COY.cellarReserve = function (F, fid, run, U) { var idx = +String(fid).split('#')[1]; if (!run || String(fid).indexOf('cellar#') !== 0 || idx !== reserveFloor(run) || F.reserve) return;
    var cel = F.cellar, n = F.n, I = U.I, X = U.X, Y = U.Y, rot = U.rot, put = U.put, rng = U.rng, L = RS.len, Dp = RS.deep, cand = [], k, u, v, a, c;
    F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; });
    for (k = 0; k + 1 < cel.gal.length; k++) { var b0 = cel.gal[k].v + C.wide, g1 = cel.gal[k + 1]; if (g1.v - b0 !== Dp + 2) continue;
      for (u = Math.max(3, g1.u0 + 1); u + L + 1 < n - 3 && u + L <= g1.u1; u++) { var ok = true; for (a = -1; a <= L && ok; a++) for (c = 0; c < Dp + 2; c++) { var ti = I(u + a, b0 + c); if (!F.wall[ti] || F.room[ti] || F.doors[ti] || (F.water && F.water[ti])) { ok = false; break; } }
        var um = u + (L >> 1), front = I(um, g1.v); if (!ok || F.wall[front] || F.room[front] || F.d0[front] < 0 || (F.water && F.water[front])) continue;
        var fx = X(um, g1.v), fy = Y(um, g1.v); if (Math.hypot(fx - F.start.x, fy - F.start.y) < 14 || Math.hypot(fx - F.end.x, fy - F.end.y) < 8) continue; if (F.portals.some(function (o) { return Math.hypot(o.x - fx, o.y - fy) < 6; })) continue;
        cand.push({ u: u, b0: b0, um: um, d: F.d0[front] }); } }
    if (!cand.length) { F.reserveFail = 1; return; }
    cand.sort(function (p, q) { return q.d - p.d; }); var pick = cand[fl(rng() * Math.max(1, Math.ceil(cand.length / 3)))], u0 = pick.u, b = pick.b0, um = pick.um, gr = F.ground[I(um, b + Dp + 2)];
    for (a = 0; a < L; a++) for (c = 1; c <= Dp; c++) { F.wall[I(u0 + a, b + c)] = 0; F.ground[I(u0 + a, b + c)] = gr; } F.wall[I(um, b + Dp + 1)] = 0; F.ground[I(um, b + Dp + 1)] = gr;
    var at = function (a2, c2) { return { x: X(u0 + a2, b + 1 + c2), y: Y(u0 + a2, b + 1 + c2) }; }, far = rot ? 1 : 0, endLo = rot ? 0 : 1, endHi = rot ? 2 : 3, nearW = rot ? 3 : 2;
    var P = function (id, a2, c2, face, v2, o) { var q = at(a2, c2); return put(F, id, q.x, q.y, face, v2 || 0, o); };
    var bin = P('reservebin', 5, 0, far, RS.bottles, { reserve: RS.bottles }); P('vintnest', 5, 2, 0, 0);
    var tun = P('tun', 2, 0, far, 4, { cups: 40 }); P('winepool', 2, 1, 0, 1); P('cellarerbones', 8, 0, far, 0, { book: 1 });
    P('cellarlamp', 6, 0, far, 0); P('candlebottle', 10, 4, nearW, 0); P('candlebottle', 0, 0, far, 0); P('bottlecrate', 3, 0, far, 1); P('glassshards', 6, 3, 1, 0); P('glassshards', 3, 3, 2, 1); P('winepool', 7, 2, 2, 0);
    var holes = [[1, 0, far], [9, 0, far], [0, 2, endLo], [0, 4, endLo], [10, 2, endHi], [4, 4, nearW]].map(function (h) { var q = P('leeshole', h[0], h[1], h[2], 0); return { x: q.x, y: q.y }; });
    var door = { x: X(um, b + Dp + 1), y: Y(um, b + Dp + 1) }, nest = at(5, 2), mn = at(0, 0), mx = at(L - 1, Dp - 1);
    F.reserve = { x0: Math.min(mn.x, mx.x) - 0.5, y0: Math.min(mn.y, mx.y) - 0.5, x1: Math.max(mn.x, mx.x) + 0.5, y1: Math.max(mn.y, mx.y) + 0.5, door: door, front: { x: X(um, b + Dp + 2), y: Y(um, b + Dp + 2) }, nest: nest, holes: holes, tunSpot: at(2, 1), tun: { x: tun.x, y: tun.y }, bin: { x: bin.x, y: bin.y } };
    F.spawn.foes.push({ id: 'vintner', x: nest.x, y: nest.y, asleep: true }); };
  function inRoom(F, e, pad) { var R = F && F.reserve; pad = pad || 0; return !!R && e.x > R.x0 - pad && e.x < R.x1 + pad && e.y > R.y0 - pad && e.y < R.y1 + pad; }
  function binOf(F) { return F.props.filter(function (q) { return q.id === 'reservebin'; })[0]; }

  /* taking them: one at a time, a moment each. Each one clinks */
  function takeReserve(pr) { var p = g.p, F = g.F; if (!(pr.reserve > 0)) return false;
    return !!g.act('search', 1.1, function () { if (!(pr.reserve > 0)) return; pr.reserve--; pr.v = pr.reserve; var it = g.mkItem('brunello'); it.id = true; it.bknown = true; it.buc = 0; g.give(it, true); if (A && A.sfx) A.sfx('clang');
      say('Number ' + (RS.bottles - pr.reserve) + '. Black glass, cold, heavier than it should be. It clinks against the stone coming out.', '#ffd060'); if (pr.reserve === 0) say('The bin is empty. Six hundred, and that was the last of them.', '#c8c0a8');
      var v = vintOf(F); if (v && v.st.sleep && (pr.reserve === 0 || g.rng() < (p.sneak ? RS.wakeSneak : RS.wake))) { delete v.st.sleep; } else if (v && v.st.sleep) say('On the nest, an ear turns. It does not wake.', '#c8a0b0'); }); }
  var BOOK = ['The Reserve Book. The count runs down the page in one hand for forty years: six hundred, then who each bottle was opened for.', 'A coronation. Two weddings. A treaty. A hanging the Imperator wished to enjoy. Then nobody: the same hand, "one, for the count".', 'Near the end: "The hill it came from was burned by order of %R. There are no vines. What is here is what there is."', 'The last entry: "Ten. I will not go down again. It has started keeping the count itself."'];
  function readBook(pr) { var r = g.run; pr.read = (pr.read || 0) + 1; place(); say(BOOK[Math.min(BOOK.length, pr.read) - 1].replace('%R', r.brunelloBy || 'the old Imperator'), '#d8c890'); if (pr.read === 2 && !r.cellarBook) { r.cellarBook = 1; say('Inside the cover, the cellarer\u2019s key to his own chalk: a cross is sound, a ring has turned, a bar is the Imperator\u2019s. You can read every tun now.', '#a0d0ff'); } return true; }
  if (ACTS) { ACTS.reservebin = ['Take a bottle of the Reserve', takeReserve, function (pr) { return pr.reserve > 0; }]; ACTS.cellarerbones = ['Read the Reserve Book', readBook, function (pr) { return (pr.read || 0) < BOOK.length; }]; }
  /* what the use key says at a cask depends on what you have learned to read */
  var jh0 = COY.jailHook, hooked = false; COY.jailHook = function () { if (jh0) jh0(); if (hooked) return; hooked = true; var cx0 = g.context; g.context = function () { var out = cx0.apply(g, arguments); try { out.forEach(function (l) { var pr = l && l.roomAct; if (pr && pr.cel && pr.cups > 0) l[1] = cupLabel(pr); }); } catch (e) { err(e); } return out; }; };

  // ------------------------------------------------------------------ the Vintner: the body
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function sm(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  R3.rigs.vintner = function (b, cam, P, pose) {
    var f = pose.f || 0, ph = f * TAU, act = pose.act, dead = !!pose.dead || act === 'dead', asleep = !!P.asleep && !dead, small = !!P.small, walk = act === 'walk' ? 1 : 0, hurt = act === 'hurt' && !dead ? 1 : 0, on = act === 'attack' || act === 'cast', t = on ? clamp01(f) : 0;
    var up = on ? (t < 0.6 ? sm(t / 0.6) : 1 - sm((t - 0.6) / 0.4)) : 0, dn = on && t > 0.6 ? sm((t - 0.6) / 0.4) : 0, rear = act === 'cast' ? up * 0.6 : act === 'attack' ? up * 0.2 : 0, lunge = act === 'attack' ? dn * 0.17 : 0, low = asleep ? 0.66 : 1, breathe = asleep ? sin(ph) * 0.012 : 0, bob = walk * Math.abs(sin(ph)) * 0.012, gape = dead ? 0.6 : act === 'cast' ? up : act === 'attack' ? Math.max(up * 0.7, dn) : hurt ? 0.5 : 0;
    var pv = [0, 0.3, -0.22];
    var T = function (p) { var x = p[0], y = p[1] * low + (p[1] > 0.2 ? breathe + bob : 0) - hurt * 0.02, z = p[2] + (p[2] > 0 ? lunge : lunge * 0.3);
      if (asleep && z > 0.3) { var k = z - 0.3; y = Math.max(0.05 + (p[1] - 0.2) * 0.35, y - k * 0.3); x += k * 0.5; z -= k * 0.3; }
      if (rear && z > pv[2]) { var dz = z - pv[2], dy = y - pv[1], c = cos(rear), s = sin(rear); y = pv[1] + dy * c + dz * s; z = pv[2] + dz * c - dy * s; }
      return [x, y, z]; };
    var cap = function (p0, p1, r0, r1, m) { R3.cap(b, cam, T(p0), T(p1), r0, r1, m); }, sph = function (p, r, m) { R3.sph(b, cam, T(p), r, m); };
    var FUR = M(small ? [70, 54, 56] : [56, 46, 42], 0.12, 8, { n: 0.8 }), FUR2 = M(small ? [92, 72, 70] : [82, 68, 58], 0.12, 8, { n: 0.8 }), SKIN = M([156, 106, 100], 0.3, 12, { n: 0.6 }), SCAB = M([98, 52, 50], 0.2, 8, { n: 0.7 }), MANGE = M([112, 76, 72], 0.2, 8, { n: 0.8 }), STAIN = M([72, 12, 28], 0.35, 16, { n: 0.4 }), TOOTH = M([200, 172, 70], 0.5, 24), CLAW = M([204, 186, 150], 0.4, 16), MILK = M([220, 220, 206], 0.6, 30, { e: 0.2 }), EYE = M([14, 6, 6], 0.9, 60), GLINT = M([220, 40, 24], 0, 1, { e: 0.9 }), GLASS = M([44, 104, 66], 0.9, 60, { a: 0.75, e: 0.1 }), GLASS2 = M([92, 56, 26], 0.9, 60, { a: 0.8, e: 0.06 });
    var i, sd;
    // the tail first (it lies behind everything): scabbed, as long as the body
    var tp = [], N = 10; for (i = 0; i <= N; i++) { var q = i / N; if (asleep) { var a = q * 2.5; tp.push([sin(a) * 0.4, 0.035, -0.22 - cos(a) * 0.4]); } else tp.push([sin(q * 3 + (walk ? ph : 0.6)) * 0.07 * q + q * q * 0.1, Math.max(0.03, 0.3 - q * 0.75), -0.52 - q * 0.62]); }
    for (i = 0; i < N; i++) R3.cap(b, cam, i === 0 ? T(tp[0]) : tp[i], tp[i + 1], 0.05 - i * 0.004, 0.046 - i * 0.004, i % 3 === 1 ? SCAB : SKIN);
    // hind legs: a haunch, a shank, a long bare foot
    for (sd = -1; sd <= 1; sd += 2) { var gp = ph + (sd > 0 ? 0 : PI), st = sin(gp) * 0.08 * walk, lf = Math.max(0, cos(gp)) * 0.04 * walk, tuck = asleep ? 0.1 : 0;
      sph([sd * 0.19, 0.27, -0.27], 0.17, FUR); R3.cap(b, cam, T([sd * 0.22, 0.2, -0.24]), [sd * (0.24 + tuck), 0.06 + lf, -0.34 + st], 0.075, 0.04, FUR); R3.cap(b, cam, [sd * (0.24 + tuck), 0.05 + lf, -0.34 + st], [sd * (0.25 + tuck), 0.028 + lf, -0.14 + st], 0.036, 0.03, SKIN);
      for (i = -1; i <= 1; i++) R3.cap(b, cam, [sd * (0.25 + tuck) + i * 0.022, 0.025 + lf, -0.14 + st], [sd * (0.25 + tuck) + i * 0.034, 0.012 + lf, -0.08 + st], 0.01, 0.003, CLAW); }
    // the body: rump, a humped back, a belly that hangs, the chest
    sph([0, 0.36, -0.3], 0.27, FUR); sph([0, 0.4, -0.08], 0.275, FUR); sph([0, 0.25, -0.02], 0.25, FUR2); sph([0, 0.32, 0.2], 0.215, FUR); sph([0, 0.34, 0.31], 0.17, FUR);
    for (i = 0; i < 7; i++) sph([sin(i * 2.1) * 0.02, 0.63 - Math.abs(i - 2.2) * 0.032, -0.36 + i * 0.1], 0.052, FUR2);       /* the ridge of the back, staring */
    [[0.17, 0.38, -0.12, 0.125], [-0.15, 0.47, -0.2, 0.125], [0.07, 0.5, 0.03, 0.105], [-0.15, 0.3, 0.14, 0.1], [0.13, 0.27, -0.33, 0.125], [-0.1, 0.52, -0.34, 0.09]].forEach(function (m, mi) { sph([m[0], m[1], m[2]], m[3], mi % 3 === 0 ? SKIN : MANGE); });   /* mange */
    if (!small) [[0.07, 0.66, -0.12, 0.05, 0.1], [-0.06, 0.67, -0.02, -0.03, 0.12], [0.02, 0.65, 0.1, 0.04, 0.08], [-0.09, 0.62, -0.26, -0.06, 0.09], [0.12, 0.58, -0.22, 0.07, 0.07]].forEach(function (s, si) { cap([s[0], s[1] - 0.03, s[2]], [s[0] + s[3], s[1] + s[4], s[2] - 0.02], 0.026, 0.003, si % 2 ? GLASS2 : GLASS); });   /* bottle glass, grown into the hide */
    // forelegs
    for (sd = -1; sd <= 1; sd += 2) { var gq = ph + (sd > 0 ? PI : 0), s2 = sin(gq) * 0.08 * walk, l2 = Math.max(0, cos(gq)) * 0.04 * walk, reach = rear ? 0.05 : 0, paw = rear || asleep ? T([sd * (0.17 + reach), 0.04, 0.4 + s2]) : [sd * 0.17, 0.035 + l2, 0.4 + s2 + lunge];
      var el = T([sd * 0.16, 0.15, 0.3]); R3.cap(b, cam, T([sd * 0.14, 0.28, 0.28]), el, 0.07, 0.05, FUR); R3.cap(b, cam, el, paw, 0.046, 0.034, FUR); R3.sph(b, cam, paw, 0.04, SKIN);
      for (i = -1; i <= 1; i++) R3.cap(b, cam, [paw[0] + i * 0.02, paw[1], paw[2]], [paw[0] + i * 0.032, paw[1] - 0.015, paw[2] + 0.055], 0.01, 0.003, CLAW); }
    // the neck and the head: a wedge, the muzzle stained the colour of the wine
    cap([0, 0.34, 0.3], [0, 0.31, 0.47], 0.15, 0.125, FUR); cap([0, 0.31, 0.45], [0, 0.255, 0.66], 0.125, 0.06, FUR); cap([0, 0.25, 0.6], [0, 0.238, 0.71], 0.074, 0.046, STAIN); sph([0, 0.243, 0.735], 0.027, SKIN);
    cap([0, 0.22 - gape * 0.02, 0.5], [0, 0.2 - gape * 0.075, 0.67], 0.05, 0.026, STAIN);                                 /* the jaw */
    for (sd = -1; sd <= 1; sd += 2) { cap([sd * 0.014, 0.225, 0.715], [sd * 0.014, 0.165, 0.725], 0.012, 0.007, TOOTH); cap([sd * 0.012, 0.2 - gape * 0.075, 0.67], [sd * 0.012, 0.235 - gape * 0.075, 0.68], 0.009, 0.005, TOOTH);
      sph([sd * 0.105, 0.425, 0.43], sd < 0 ? 0.04 : 0.062, SKIN); if (sd > 0) sph([0.105, 0.43, 0.435], 0.04, SCAB);
      if (sd < 0) sph([-0.088, 0.335, 0.545], 0.024, MILK); else if (!asleep && !dead) { sph([0.088, 0.335, 0.545], 0.021, EYE); sph([0.094, 0.338, 0.558], 0.008, GLINT); } }
    for (i = 0; i < 3; i++) for (sd = -1; sd <= 1; sd += 2) cap([sd * 0.05, 0.25 - i * 0.012, 0.69], [sd * 0.17, 0.26 - i * 0.03, 0.72 - i * 0.02], 0.003, 0.002, CLAW);   /* whiskers */
  };
  function F2(id, n, P, lv, hp, dmg, spd, ac, o) { o = o || {}; o.id = id; o.n = n; o.rig = 'vintner'; o.P = P; o.lv = lv; o.hp = hp; o.dmg = dmg; o.spd = spd; o.ac = ac; o.ai = 'melee'; o.tags = 'beast'; D.FOES[id] = o; }
  F2('vintner', 'the Vintner', {}, V.lv, V.hp, V.dmg, V.spd, V.ac, { lore: 'The turnkeys\u2019 name for it, because it keeps the vintage and nobody sent for a bottle has come back. Sixty years fat on lees. It was a rat.', ab: 'bleed', big: 1, sc: 2.5, reach: 1.25, vint: 1, unique: 1 });
  F2('leesrat', 'lees-rat', { small: 1 }, 1, W.rat.hp, W.rat.dmg, W.rat.spd, 0, { lore: 'Bloated, hairless in patches, wine-dark at the mouth. The walls of the Reserve are full of them, and they come when they are called.', sc: 0.5, lees: 1 });
  var asleepM = null; function sleeper() { return asleepM || (asleepM = R3.model('vintner', { asleep: 1 }, 2.5)); }
  var sp0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { if (id !== 'vintner' && id !== 'leesrat') return sp0.apply(g, arguments); var o2 = {}, k; for (k in (o || {})) o2[k] = o[k]; o2.plain = 1; o2.noTorch = 1; o2.noWand = 1; o2.noElite = 1; var e = sp0.call(g, id, x, y, o2); if (e && !e.dead) { if (id === 'leesrat') e.lees = 1; else if (e.st.sleep) { e.model = sleeper(); e.ang = Math.PI; } } return e; };
  /* the rats are worth nothing, and leave nothing */
  var kill0 = g.kill; g.kill = function (e) { if (e && e.lees && !e.tame) { e.dead = true; g.burst(e.x, e.y, '#801020', 6); var cs = g.F.corpses = g.F.corpses || []; if (g.rng() < 0.5) { cs.push({ x: e.x, y: e.y, model: e.model, dir: ((Math.round((e.ang + 0.7854) / 0.7854) % 8) + 8) % 8 }); if (cs.length > 40) cs.shift(); } g.run.kills++; return; }
    var r = kill0.apply(g, arguments); try { if (e && e.def && e.def.vint) fallen(e); } catch (er) { err(er); } return r; };

  // ------------------------------------------------------------------ the Vintner: the fight
  function vintOf(F) { if (!F || !F.reserve) return null; for (var i = 0; i < g.foes.length; i++) if (g.foes[i].id === 'vintner' && !g.foes[i].dead) return g.foes[i]; return null; }
  g.vintner = function () { return vintOf(g.F); };
  function rats() { var n = 0; g.foes.forEach(function (e) { if (e.lees && !e.dead) n++; }); return n; }
  function startRush(e, n) { var F = g.F, R = F.reserve; R.rush = { left: n, acc: 1 }; e.vt.mend = 0; e.vt.rushT = now(); if (A && A.cry) try { A.cry('rat', e.x, 1); } catch (x) { } g.shake(5);
    say(e.vt.rushes++ ? 'It rears and shrieks again. The walls answer again.' : 'It rears up on its haunches and shrieks. The walls answer.', '#ff5030'); }
  function rear(e, n) { e.vAct = { k: 'rear', n: n }; e.wind = e.windT = V.rear; }
  function wake(e) { var p = g.p; e.vt.woke = 1; e.aware = 2; e.model = R3.foeModel('vintner'); e.vt.pc = now() + 3; say('The Vintner wakes. One eye is milk. The other one finds you.', '#ff5030'); rear(e, V.rush[0]); if (g.notice) g.notice(e); void p; }
  function fallen(e) { var F = g.F, n = 0; g.foes.forEach(function (q) { if (q.lees && !q.dead) { q.dead = true; q.gone = 1; n++; } }); if (F.reserve) F.reserve.rush = null;
    say('The Vintner goes over on its side, and the floor shakes with it.' + (n ? ' Every rat in the room stops, turns, and is gone into the walls.' : ''), '#ffd060');
    var it = g.mkItem('tastevin'); it.id = true; it.bknown = true; it.buc = 0; g.dropAt(it, e.x, e.y); (g.area.gold || F.gold).push({ x: e.x, y: e.y, v: 60 + fl(g.rng() * 60) }); if (g.run) g.run.vintnerDead = 1; }
  function before(e, dt) { var p = g.p, F = g.F, vt = e.vt || (e.vt = { woke: 0, rush: 0, rushes: 0, mend: 0, struck: -99, pc: 0, hp0: e.hp }), t = now();
    if (e.st.sleep) { if (e.model !== sleeper()) e.model = sleeper(); e.auLeave = true; return null; }
    if (!vt.woke) wake(e);
    if (e.hp < vt.hp0 - 0.01) vt.struck = t; vt.hp0 = e.hp;
    if (e.vAct && !(e.wind > 0)) e.vAct = null;
    var fr = e.hp / e.maxHp, busy = !!e.vAct || e.wind > 0 || !!vt.leap || e.st.stun;
    if (!busy && vt.rush < V.at.length && fr <= V.at[vt.rush]) { vt.rush++; vt.drink = 0; rear(e, V.rush[vt.rush]); busy = true; }
    if (!busy && !vt.rage && fr <= V.lastAt) { vt.rage = 1; vt.drink = 0; e.st.haste = { t: 1e6, v: 1 }; rear(e, V.last); busy = true; say('It has stopped drinking. It has stopped doing anything but come for you.', '#ff5030'); }
    /* it drinks: while a rush is out and nobody has struck it for a while, it goes to the broached tun and mends */
    var may = !vt.rage && !busy && rats() >= V.rats && t - vt.struck >= V.unstruck && e.hp < e.maxHp * 0.98 && vt.mend < e.maxHp * V.mendCap && !(vt.shy > t);
    if (may && !vt.drink) { vt.drink = 1; say('The Vintner turns its back on you and puts its muzzle under the broached tun. It is mending.', '#ff9060'); } else if (!may && vt.drink) vt.drink = 0;
    if (vt.drink) { e.cd = Math.max(e.cd || 0, 0.5); e.wind = 0; return { x: e.x, y: e.y }; }
    if (vt.shy > t && !busy) { e.cd = Math.max(e.cd || 0, 0.3); return { x: e.x, y: e.y, shy: 1 }; }
    /* the pounce */
    var Pc = V.pounce, d = g.dist(e, p); if (!busy && t >= vt.pc && e.aware >= 2 && d >= Pc.min && d <= Pc.max && F.los(e.x, e.y, p.x, p.y) && !(e.cd > 0.6)) { e.vAct = { k: 'pounce', x: p.x, y: p.y }; e.wind = e.windT = Pc.wind; vt.pc = t + range(Pc.every); e.ang = Math.atan2(p.y - e.y, p.x - e.x); if (!(vt.said > t - 30)) { vt.said = t; say('The Vintner gathers itself, haunches working.', '#ff9060'); } }
    return null; }
  function after(e, dt, pre) { var p = g.p, F = g.F, vt = e.vt, R = F.reserve; if (!vt || e.dead) return;
    if (e.vAct && e.vAct.k === 'rear' && e.wind > 0) e.act = 'cast';
    if (pre && pre.shy) { e.x = pre.x; e.y = pre.y; e.act = 'idle'; return; }
    if (pre && vt.drink) { e.x = pre.x; e.y = pre.y; var s = R.tunSpot, dx = s.x - e.x, dy = s.y - e.y, l = Math.hypot(dx, dy);
      if (l > 0.8) { var m = Math.min(e.def.spd * dt, l) / l; g.move(e, dx * m, dy * m, e.r); e.ang = Math.atan2(dy, dx); e.act = 'walk'; e.anim += dt * 2; }
      else { e.ang = Math.atan2(R.tun.y - e.y, R.tun.x - e.x); e.act = 'idle'; var amt = Math.min(e.maxHp * V.mend * dt, e.maxHp - e.hp, e.maxHp * V.mendCap - vt.mend); if (amt > 0) { e.hp += amt; vt.mend += amt; vt.hp0 = e.hp; } } }
    if (vt.leap) { var L = vt.leap; L.t += dt; var q = clamp01(L.t / L.T); e.x = L.x0 + (L.x1 - L.x0) * q; e.y = L.y0 + (L.y1 - L.y0) * q; e.act = 'attack'; e.actT = 0.6 + q * 0.4;
      if (q >= 1) { vt.leap = null; g.shake(4); if (Math.hypot(p.x - L.tx, p.y - L.ty) < V.pounce.r && !g.ghost) { var dmg = g.rng.int(e.def.dmg[0], e.def.dmg[1]) * e.dmgMul * V.pounce.mul, got = g.hurt(dmg, e, 'blunt'); if (got) { g.status(p, 'held', V.pounce.pin); say('It lands on you with all its weight, and you are under it.', '#ff5030'); if (g.rng() < 0.5) g.status(p, 'bleed', 8, 1 + (g.area ? g.area.tier : 0) * 0.15); } e.cd = 0.9; }
        else { e.cd = V.pounce.miss; say('It lands where you were. Stone cracks under it.', '#a0e0a0'); } } }
  }
  function leap(e, a) { var F = g.F, dx = a.x - e.x, dy = a.y - e.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, go = Math.max(0, l - 0.9), s, x = e.x, y = e.y; for (s = 0.25; s <= go; s += 0.25) { var nx = e.x + ux * s, ny = e.y + uy * s; if (!F.free(nx, ny, 0.4)) break; x = nx; y = ny; } e.vt.leap = { x0: e.x, y0: e.y, x1: x, y1: y, tx: a.x, ty: a.y, t: 0, T: V.pounce.T }; }
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var a = e && e.vAct; if (!a) return fs0.apply(g, arguments); e.vAct = null; try { if (a.k === 'rear') startRush(e, a.n); else if (a.k === 'pounce') leap(e, a); } catch (er) { err(er); } };
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var v = null, pre = null; try { v = g.F && g.F.reserve && g.run && !g.run.over ? vintOf(g.F) : null; if (v) pre = before(v, dt); } catch (e) { err(e); }
    var r = uf0.apply(g, arguments); try { if (v) after(v, dt, pre); } catch (e2) { err(e2); } return r; };

  // ------------------------------------------------------------------ time: cups wear off, the rush comes out of the walls, the omens
  var lastT = -1, lastRun = null;
  var sim0 = g.sim; if (sim0) g.sim = function (dt) { var p = g.p, n0 = p ? p.nut : 0, w0 = p ? p.water : 0, r = sim0.apply(g, arguments);
    try { p = g.p; var run = g.run, F = g.F; if (!p || !run || run.over || !F) return r; if (lastRun !== run) { lastRun = run; lastT = run.time; } var d = run.time - lastT; lastT = run.time; if (!(d > 0) || d > 5) return r;
      if (p.cups > 0) { p.cups = Math.max(0, p.cups - d / W.wear); if (rung() >= 3 && !finish()) { p.cupW = (p.cupW === undefined ? range(W.drunk.wander) : p.cupW) - d; if (p.cupW <= 0) { p.cupW = range(W.drunk.wander); g.status(p, 'confuse', W.drunk.muddle); } } sync(); }
      if (p.fp < 0) p.fp = 0;
      if (notes() >= 5) { if (n0 - p.nut > 0 && n0 - p.nut < 5) p.nut += (n0 - p.nut) * 0.15; if (w0 !== undefined && w0 - p.water > 0 && w0 - p.water < 5) p.water += (w0 - p.water) * 0.15; }
      var R = F.reserve; if (R) { if (!R.omen) { R.omen = 1; say('The walls on this floor are full of small things moving.', '#c8a0b0'); }
        if (!R.tally && Math.hypot(p.x - R.front.x, p.y - R.front.y) < 4.5) { R.tally = 1; say('A tally is scratched in the wall by this doorway, in fives, crossed off. Somebody has gone over the last ten again and again.', '#c8a0b0'); say('In the passage, gnawed bones in a cellarer\u2019s coat.', '#c8a0b0'); }
        if (R.rush && R.rush.left > 0) { var v = vintOf(F); if (!v) R.rush = null; else { R.rush.acc += d * V.rate; while (R.rush.acc >= 1 && R.rush.left > 0) { R.rush.acc -= 1; R.rush.left--; R.hole = ((R.hole || 0) + 1) % R.holes.length; var h = R.holes[R.hole], e = g.spawnFoe('leesrat', h.x + (g.rng() - 0.5) * 0.3, h.y + (g.rng() - 0.5) * 0.3); if (e && !e.dead) { e.aware = 2; e.home = { x: p.x, y: p.y }; } } } } }
    } catch (e3) { err(e3); } return r; };

  /* what a shopkeeper will give for a bottle of the Reserve: well, and that is the temptation */
  var sell0 = g.sellPrice; if (sell0) g.sellPrice = function (it) { var v = sell0.apply(g, arguments); return it && it.k === 'brunello' ? Math.max(v, RS.sell) : v; };
  /* nothing turns into it */
  var pm0 = g.polymorph; if (pm0) g.polymorph = function (e) { if (e && e.def && e.def.vint) { say('The Vintner shudders, and stays what it is. Sixty years of lees will not be argued with.', '#c8a0b0'); return e; } var a = D.FOES.vintner.boss, b = D.FOES.leesrat.boss; D.FOES.vintner.boss = 1; D.FOES.leesrat.boss = 1; try { return pm0.apply(g, arguments); } finally { D.FOES.vintner.boss = a; D.FOES.leesrat.boss = b; } };
  g.vintageNotes = function () { var n = Math.min(10, notes()), out = [], i; for (i = 0; i < n; i++) out.push(W.notes[i] + ': ' + W.gives[i]); return out; };
})(typeof window !== 'undefined' ? window : globalThis);
