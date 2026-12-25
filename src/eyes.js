/* CRIMES OF YORE: v0.51. WHAT IS WORN ON THE EYES.

   A slot of its own (eyes), eleven things to put in it, and a face that shows which one is on.

   THE LOOK. The brass goggles are the pair the saboteur always had painted on (teal glass, brown rim, a strap): they are now a thing
   that is worn, can be taken off, lost and found. The ten others are painted over the finished face by R3.lensOver, each from a few
   numbers in D.EYES.style: the colour of the glass and how much of the eye shows through it, the colour and weight of the rim, the
   shape (round, oval, square, half-moon), whether there is one glass or two, and whether it is held by arms, a strap or the nose alone.

   WHAT THEY DO. Small things, each its own (nothing here is armour):
     wire spectacles        you see where to strike: +3% critical
     half-moon glasses      +1 Intelligence
     pince-nez              a little more Focus (the pack gives the figure)
     jeweller's loupe       a merchant cannot cheat you: you sell for an eighth more
     brass goggles          blindness passes in half the time
     lead-glass goggles     the sickness of the bright metals passes in half the time
     smoked glasses         +6% stealth; but in the dark you see a pace and a half less
     rose-tinted glasses    +2 allure; fear passes in half the time
     owl lenses             you see nine paces in full dark, and cast no light doing it
     lenses of true sight   you see the unseen, and when you hallucinate you see what is really there
     kaleidoscope glasses   you hallucinate for as long as they are on; the art is an eighth stronger while you do

   WHO STARTS WITH THEM. D.EYES.start: seven of the twenty-four crimes come to the gaol with a pair on their face. The gaoler took
   everything else; nobody takes a prisoner's spectacles.

   WHERE THEY ARE FOUND. They take no place in the dice: when armour turns up anywhere (a chest, a body, a shelf, a shop), about one
   piece in twenty-eight is a pair of these instead, decided from the sentence's seed and a count, not from the dice. So nothing else
   that a seed deals has moved. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, R = COY.raster, abs = Math.abs;

  if (g.SLOTS.indexOf('eyes') < 0) g.SLOTS.splice(g.SLOTS.indexOf('head') + 1, 0, 'eyes');

  var BRASS = [176, 132, 62], WIRE = [150, 140, 112], GOLDC = [206, 168, 72], STEELC = [64, 62, 70], LEAD = [80, 84, 92], JET = [20, 18, 22], SILVER = [196, 202, 216];
  D.EYES = {
    /* lens: the glass; a: how much it hides (1 hides the eye); frame; r: how large (the eye itself is 1); rim: how much of that is glass;
       shape: round | oval | square | half; one: a single glass; arms: 0 for none; strap: a band round the head; glow: it shines */
    style: {
      spectacles: { lens: [206, 222, 232], a: 0.16, frame: WIRE, r: 1.95, rim: 0.84 },
      halfmoon: { lens: [214, 226, 232], a: 0.14, frame: GOLDC, r: 1.9, rim: 0.82, shape: 'half' },
      pincenez: { lens: [210, 222, 230], a: 0.12, frame: STEELC, r: 1.45, rim: 0.78, shape: 'oval', arms: 0 },
      loupe: { lens: [190, 214, 226], a: 0.24, frame: BRASS, r: 1.9, rim: 0.74, one: 1, arms: 0, bridge: 0 },
      leadglass: { lens: [70, 150, 62], a: 0.86, frame: LEAD, r: 2.3, rim: 0.7, strap: 1, strapC: [40, 40, 46] },
      smoked: { lens: [14, 12, 18], a: 0.93, frame: JET, r: 1.9, rim: 0.86 },
      rosetint: { lens: [236, 112, 152], a: 0.6, frame: GOLDC, r: 2.0, rim: 0.86 },
      owl: { lens: [242, 172, 44], a: 0.72, frame: [112, 82, 42], r: 2.45, rim: 0.8, glow: 0.25 },
      truesight: { lens: [150, 212, 255], a: 0.5, frame: SILVER, r: 1.9, rim: 0.86, glow: 0.5 },
      kaleido: { lens: [255, 60, 200], a: 0.92, frame: [244, 222, 44], r: 2.3, rim: 0.8, shape: 'square', rainbow: 1, glow: 0.35 } },
    /* by crime: what is on the face on the first morning */
    start: { saboteur: 'goggles', polonium: 'leadglass', plutonium: 'leadglass', perjurer: 'spectacles', extortioner: 'pincenez', atheist: 'halfmoon', supplier_dealer: 'smoked', drug_addict: 'rosetint' },
    /* found: the chance a piece of armour is one of these instead; each one's weight and the tier it first turns up at; how often a pair of kaleidoscope glasses is cursed */
    find: { p: 0.036, w: { spectacles: [10, 0], pincenez: [7, 0], halfmoon: [6, 0], smoked: [7, 0], goggles: [8, 0], rosetint: [5, 0], loupe: [5, 1], leadglass: [4, 3], owl: [3, 4], truesight: [1, 3], kaleido: [1.5, 2] }, kaleidoCursed: 0.5 },
    half: { goggles: 'blind', leadglass: 'rad', rosetint: 'fear' },   /* which affliction passes in half the time */
    owlDark: 9, smokedDark: 1.5, loupeSell: 1.125 };
  var E = D.EYES;

  function I(id, n, o) { var d = { id: id, k: id, cls: 'armor', slot: 'eyes', n: n, ac: 0, w: 0.2, p: 0, mat: 'metal', eyes: 1 }, q; for (q in o) d[q] = o[q]; D.ITEMS[id] = d; }
  I('spectacles', 'wire spectacles', { cost: 40, imp: { crit: 3 }, d: 'Round glass in brass wire. You see where to strike.' });
  I('halfmoon', 'half-moon glasses', { cost: 70, imp: { int: 1 }, d: 'Gold-rimmed, for reading over. The page comes easier.' });
  I('pincenez', 'pince-nez', { cost: 55, imp: { fp: 6 }, d: 'Two small ovals that grip the nose. A clerk\u2019s patience comes with them.' });
  I('loupe', 'jeweller\u2019s loupe', { cost: 90, d: 'One glass, screwed into the eye. You know what a thing is worth: you sell for an eighth more.' });
  I('goggles', 'brass goggles', { cost: 60, d: 'Teal glass in brass, on a strap. Blindness passes in half the time.' });
  I('leadglass', 'lead-glass goggles', { cost: 120, w: 0.5, d: 'Thick green glass in lead. The sickness of the bright metals passes in half the time.' });
  I('smoked', 'smoked glasses', { cost: 50, imp: { stealth: 6 }, d: 'Black glass. Nobody reads your eyes. In the dark you see a pace and a half less.' });
  I('rosetint', 'rose-tinted glasses', { cost: 65, imp: { cha: 2 }, d: 'Everything looks better than it is. Fear passes in half the time.' });
  I('owl', 'owl lenses', { cost: 220, d: 'Wide amber glass. You see nine paces in full dark, and cast no light doing it.' });
  I('truesight', 'lenses of true sight', { cost: 400, imp: { seeinv: 1 }, d: 'Pale glass in silver. You see the unseen; and when you hallucinate, you see what is really there.' });
  I('kaleido', 'kaleidoscope glasses', { cost: 180, imp: { dream: 12 }, d: 'Cut glass in every colour. You hallucinate for as long as they are on.' });
  E.ids = Object.keys(D.ITEMS).filter(function (k) { return D.ITEMS[k].eyes; });

  g.eyes = function () { var p = g.p, it = p && p.eq && p.eq.eyes; return it ? it.k : null; };

  // ------------------------------------------------------------------ what they do
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d, k = g.eyes(); if (!d || !k) return r;
    if (k === 'halfmoon' && d.a) { d.a.int += 1; d.maxFp += 3; d.spell += 1.1 * (D.SPELL_POWER || 1) * (d.spellMul || 1); }
    if (k === 'truesight') d.seeinv = Math.max(d.seeinv || 0, 1);
    if (k === 'kaleido') d.dream = (d.dream || 0) + 0.12;
    return r; };
  var st0 = g.status; g.status = function (e, name, dur, val) { if (e && e.isHero && g.p && E.half[g.eyes()] === name && dur > 0) arguments[2] = dur * 0.5; return st0.apply(g, arguments); };
  var sr0 = g.sightR; if (sr0) g.sightR = function () { var r = sr0.apply(g, arguments), p = g.p, k = g.eyes(); if (!k || !p || p.st.blind) return r; var dark = COY.clamp(g.darkness() * 0.9, 0, 1);
    if (k === 'owl') r = Math.max(r, 16 + (E.owlDark - 16) * dark); else if (k === 'smoked') r = Math.max(1.2, r - E.smokedDark * dark); return r; };
  var sp0 = g.sellPrice; if (sp0) g.sellPrice = function () { var v = sp0.apply(g, arguments); return g.p && g.eyes() === 'loupe' ? Math.max(1, Math.round(v * E.loupeSell)) : v; };
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.eyes) return d.d + ' Worn on the eyes.'; return ci0 ? ci0.apply(g, arguments) : null; };

  // ------------------------------------------------------------------ on the face
  /* laid over the finished face. a: the angle round the head; v: the height up it; o: the colour and shine being decided. */
  R3.lensOver = function (S, a, v, o, FE, ew) { var y = v * 2.08 - 1.08, fr = Math.sin(a), cx = Math.cos(a), ax = abs(cx), yc = FE ? 0.06 : 0.1, set = R3._m.set, tint = R3._m.tint;
    if (fr < 0.05) return;
    var ex = (ax - 0.4) / 0.2, ey = (y - yc) / (0.088 * ew), Rr = S.r || 2, d = S.shape === 'square' ? Math.max(ex * ex, ey * ey * 1.25) * 1.45 : S.shape === 'oval' ? ex * ex * 0.8 + ey * ey * 1.5 : ex * ex + ey * ey;
    var side = !(S.one && cx < 0), glass = side && d < Rr * (S.rim || 0.8), rim = side && d < Rr, edge = 0.2 * Math.sqrt(Rr);
    if (S.shape === 'half') { if (ey > 0.42) { glass = false; rim = false; } else if (ey > 0.2) { glass = false; rim = side && d < Rr * 1.02; } }   /* the top half is not there: a straight bar across */
    if (glass) { if (S.lens) { var c = S.lens; if (S.rainbow) { var hq = (Math.atan2(ey, ex) / 6.2832 + 0.5 + d * 0.21) % 1, hi = Math.floor(hq * 6); c = [[255, 40, 60], [255, 150, 20], [250, 230, 40], [50, 210, 90], [40, 130, 255], [190, 70, 230]][hi % 6]; } tint(o, c, S.a === undefined ? 1 : S.a); }
      o.s = 0.9; o.g = 50; if (S.glow) o.e = Math.max(o.e || 0, S.glow); var gx = ex + 0.4 * Math.sqrt(Rr) * 0.6, gy = ey - 0.45 * Math.sqrt(Rr) * 0.6; if (gx * gx + gy * gy < 0.045 * Rr) tint(o, [255, 255, 255], 0.75); return; }
    if (rim) { set(o, S.frame); o.s = 0.7; o.g = 30; o.e = 0; return; }
    if (S.strap) { if (abs(y - yc - 0.02) < 0.04) { set(o, S.strapC || S.frame); o.s = 0.1; o.e = 0; } return; }
    if (S.bridge !== 0 && ax < 0.4 - edge + 0.012 && abs(y - yc - 0.03 + ax * 0.08) < 0.016) { set(o, S.frame); o.s = 0.7; o.g = 30; return; }
    if (S.arms !== 0 && !S.one && ax > 0.4 + edge - 0.012 && abs(y - yc - 0.02) < 0.013) { set(o, S.frame); o.s = 0.7; o.g = 30; } };

  /* which pair a look carries: the one worn; or, where nobody has said what is worn (the form, the portraits of the dead), the one the crime comes with */
  var lk0 = R.lookFromCfg; R.lookFromCfg = function (cfg, eq) { var P = lk0.apply(R, arguments), leaf = D.crimeLeaf(cfg.crime), k;
    if (eq && Object.prototype.hasOwnProperty.call(eq, 'eyes')) k = eq.eyes ? eq.eyes.k : null; else k = E.start[cfg.crime] || null;
    if (leaf && leaf.look && leaf.look.goggles && !(eq && eq.body && eq.body.k === 'hazard')) P.goggles = 0;   /* the saboteur's goggles are a thing now, not a birthmark */
    if (k === 'goggles') P.goggles = 1; else if (k && E.style[k]) { P.goggles = 0; P.eyewear = E.style[k]; }
    return P; };

  // ------------------------------------------------------------------ who starts with them
  var start0 = g.start; g.start = function (cfg) { var r = start0.apply(g, arguments), p = g.p, k = cfg && E.start[cfg.crime];
    try { if (p && k && D.ITEMS[k] && !p.eq.eyes && !g.noStartEyes) { var it = { k: k, q: 1, buc: 0, bknown: true, ench: 0, id: true }; p.inv.push(it); p.eq.eyes = it; g.recalc(); if (g.relook) g.relook(); } } catch (e) { COY.eyesError = COY.eyesError || e; }
    return r; };

  /* a sentence saved before there was such a place: the place is added, and whoever should have a pair is given it */
  (COY.saveHooks = COY.saveHooks || {}).eyes = { get: function () { return 1; }, set: function () { try { var p = g.p, run = g.run; if (!p || !p.eq || Object.prototype.hasOwnProperty.call(p.eq, 'eyes')) return; p.eq.eyes = null; var k = run && run.cfg && E.start[run.cfg.crime]; if (k) { var it = { k: k, q: 1, buc: 0, bknown: true, ench: 0, id: true }; p.inv.push(it); p.eq.eyes = it; } g.recalc(); if (g.relook) g.relook(); } catch (e) { COY.eyesError = COY.eyesError || e; } } };

  // ------------------------------------------------------------------ where they are found
  function pickKind(h, tier) { var W = E.find.w, tot = 0, k, acc = 0; for (k in W) if (W[k][1] <= tier) tot += W[k][0]; for (k in W) { if (W[k][1] > tier) continue; acc += W[k][0]; if (h * tot < acc) return k; } return 'spectacles'; }
  g.eyeSwap = function (it) { var d = it && D.ITEMS[it.k], run = g.run; if (!d || !run || g.noInject || d.cls !== 'armor' || d.eyes) return it;
    run.eyeN = (run.eyeN || 0) + 1; var s = COY.hashStr('eyes|' + run.seed) % 99991, h = COY.hash2(s, run.eyeN, 77); if (h >= E.find.p) return it;
    var k = pickKind(COY.hash2(s, run.eyeN, 78), g.area ? g.area.tier : 0), n = { k: k, q: 1, buc: it.buc || 0, bknown: false, ench: 0, id: false };
    if (k === 'kaleido' && COY.hash2(s, run.eyeN, 79) < E.find.kaleidoCursed) n.buc = -1; return n; };
  var ri0 = g.randItem; g.randItem = function () { var it = ri0.apply(g, arguments); try { return g.eyeSwap(it); } catch (e) { COY.eyesError = COY.eyesError || e; return it; } };

  /* the pack calls the slot by its name, and the verb is the armour's */
  D.STAT_N = D.STAT_N || {};
})(typeof window !== 'undefined' ? window : globalThis);
