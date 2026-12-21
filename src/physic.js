/* Crimes of Yore — physic (v0.27): the festering sickness, and the ways out of it.
   Before this the sickness was a bare clock: seven minutes of acting, then death, with almost nothing to stop it in the first hour but
   a prayer the gods might not yet hear. Now it runs a course in three stages, longer in the shallows than in the deep, and there are
   remedies for every stage:
     FEVERED   garlic, a night in a bed (or a long sleep anywhere), or anything stronger
     FESTERING eucalyptus, theriac, leeches, a unicorn horn, extra healing, holy water, a bath, a priest or a healer, a prayer
     DYING     the same, but leeches and the horn may fail now
   Resting slows it: sitting or sleeping, the rot works at half pace.
   Everything here is in D.SICK; the hero carries p.sickT (the whole course) and p.sickStage (0, 1, 2). */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  var SK = D.SICK = {
    bite: 0.012,          /* a diseased bite (rats, the dead) sickens one time in this many; it was 0.025 */
    touch: 0.12,          /* a rotting champion's touch; it was 0.2 */
    course: function (tier) { return Math.round(Math.max(480, 960 - (tier || 0) * 14)); },   /* sixteen minutes in the cells, eight at the very bottom */
    rest: 0.5,            /* sitting or asleep, the rot runs at this fraction of its pace */
    sleep: 60,            /* a sick man sleeps at least this long (game seconds) before he wakes of himself */
    breakBed: 1 / 70, breakFloor: 1 / 220,   /* a fever breaks in sleep: chance a second, in a bed and on the floor */
    garlicHold: 0.15,     /* past the fever, garlic gives back this much of the course */
    leech: { cost: 0.15, cure: [1, 1, 0.55] },
    horn: { cure: 0.38, luck: 0.04 },
    slow: [1, 0.92, 0.82], words: ['FEVERED', 'FESTERING', 'DYING OF IT'],
    say: ['', 'The fever turns to rot. You can smell it on yourself.', 'You are dying of it. Find a cure now.']
  };
  function I(id, cls, n, o) { if (D.ITEMS[id]) throw new Error('physic.js: the name ' + id + ' is taken'); o.id = id; o.cls = cls; o.n = n; if (o.w === undefined) o.w = 0.2; D.ITEMS[id] = o; }
  I('garlic', 'food', 'garlic bulb', { nut: 20, cost: 4, p: 6, stack: [1, 3], keep: 4000, physic: 1, trait: 'Breaks a fever, if it is only a fever yet.' });
  I('eucalyptus', 'food', 'eucalyptus leaf', { nut: 5, cost: 40, p: 2.5, w: 0.05, stack: [1, 2], physic: 1, trait: 'Bitter. Cures a festering sickness at any stage.' });
  I('theriac', 'food', 'jar of theriac', { nut: 30, drink: 40, cure: 1, cost: 90, p: 1.2, w: 0.4, physic: 1, trait: 'The old cure-all: sickness, poison and venom.' });
  I('leeches', 'tool', 'jar of leeches', { cost: 30, p: 2.5, w: 0.6, physic: 1, trait: 'They draw the rot out with your blood. Not always, near the end.' });
  I('unihorn', 'tool', 'unicorn horn', { cost: 420, p: 0.35, w: 2, physic: 1, trait: 'Applied, it may cure sickness, poison, blindness, confusion and more. It does not wear out.' });

  var stage = g.sickStage = function () { var p = g.p, s = p && p.st && p.st.sick; if (!s) return -1; if (!p.sickT) p.sickT = Math.max(s.t, SK.course((g.F && g.F.tier) || 0));   /* a sickness caught before v0.27 */ var f = s.t / Math.max(1, p.sickT); return f > 2 / 3 ? 0 : f > 1 / 3 ? 1 : 2; };
  g.sickWord = function () { var s = stage(); return s < 0 ? '' : SK.words[s]; };
  function cureSick(say, col) { var p = g.p; if (!p.st.sick) return false; delete p.st.sick; p.sickStage = -1; g.recalc(); if (say) g.log(say, col || '#a0e0a0'); return true; }
  g.cureSick = cureSick;

  // ------------------------------------------------------------------ the course
  var sta0 = g.status; g.status = function (e, name, dur, val) {
    var p = g.p; if (e !== p || name !== 'sick' || !p || p.st.sick) return sta0.apply(g, arguments);
    var tier = (g.F && g.F.tier) || (g.area && g.area.tier) || 0, r = sta0.call(g, e, name, SK.course(tier), val);
    if (p.st.sick) { p.sickT = p.st.sick.t; p.sickStage = 0; g.recalc(); var run = g.run; if (run && !run.sickTold) { run.sickTold = 1; g.log('A fever is coming on. Garlic or a good sleep may break it; past the fever it takes eucalyptus, theriac, leeches, a priest, or a prayer.', '#e8c66a'); } }
    return r; };
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, s = stage(); if (p && p.d && s > 0) { p.d.speed *= SK.slow[s]; p.d.aspd *= SK.slow[s]; } return r; };
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p; if (!p || !g.run || g.run.over || !(dt > 0) || !p.st.sick) return r;
    if (p.slp || p.sit) { p.st.sick.t += dt * (1 - SK.rest);
      if (p.slp && stage() === 0 && g.rng() < (p.slp.kind && p.slp.kind !== 'floor' ? SK.breakBed : SK.breakFloor) * dt) { cureSick('In your sleep the fever breaks. You wake soaked, and clear-headed.'); g.stand && g.stand(); return r; } }
    var s = stage(); if (s !== p.sickStage) { var was = p.sickStage; p.sickStage = s; g.recalc(); if (s > was && SK.say[s]) { g.log(SK.say[s], s === 2 ? '#ff3020' : '#ff7050'); if (A && A.sfx) A.sfx(s === 2 ? 'deny' : 'hurt'); } }
    return r; };

  // ------------------------------------------------------------------ remedies
  var eat0 = g.eat; g.eat = function (it) { var k = it && it.k, s = stage(), p = g.p, r = eat0.apply(g, arguments);
    if (k === 'garlic' && s >= 0) { if (s === 0) cureSick('The fever breaks. You sweat it out, reeking of garlic.'); else if (p.st.sick) { p.st.sick.t = Math.min(p.sickT, p.st.sick.t + p.sickT * SK.garlicHold); g.log('It holds the rot back a little. Only a little.', '#c8c0a8'); } }
    else if ((k === 'eucalyptus' || k === 'theriac') && s >= 0) cureSick(k === 'theriac' ? 'Bitter honey and worse. The rot lets go of you.' : 'Bitter as gall. The sickness drains out of you.');
    else if (k === 'eucalyptus') g.log('Bitter as gall. You feel clean inside.', '#c8c0a8');
    return r; };
  var ap0 = g.applyTool; g.applyTool = function (it) { var p = g.p, k = it && it.k;
    if (k === 'leeches') return g.act('equip', 3, function () { var s = stage(); g.take(it); var lose = Math.max(1, Math.round(p.d.maxHp * SK.leech.cost)); p.hp = Math.max(1, p.hp - lose); g.text && g.text(p, '-' + lose, '#ff7050'); if (A && A.sfx) A.sfx('hurt');
      if (s < 0) { g.log('The leeches fatten on you, and drop off. You feel weaker, and no better.', '#c8c0a8'); return; }
      delete p.st.poison; p.venom = 0; if (g.rng() < SK.leech.cure[s]) cureSick('The leeches fatten and drop away. Something black came out with the blood.'); else g.log('The leeches fatten and drop away. It was not enough.', '#ff9060'); });
    if (k === 'unihorn') return g.act('equip', 1.2, function () { var bad = ['sick', 'poison', 'blind', 'confuse', 'halluc', 'stun', 'slow'], got = 0, ch = SK.horn.cure + (p.luckV || 0) * SK.horn.luck;
      if (it.buc < 0) { it.bknown = true; var q = g.rng.pick(['confuse', 'blind', 'stun']); g.status(p, q, 8); g.log('The horn is cursed. It makes things worse.', '#ff9060'); return; }
      bad.forEach(function (q) { if (!p.st[q]) return; var c = q === 'sick' && stage() === 2 ? ch * 0.5 : ch; if (it.buc > 0) c += 0.15; if (g.rng() < c) { if (q === 'sick') cureSick(); else { delete p.st[q]; if (q === 'poison') p.venom = 0; } got++; } });
      g.recalc(); g.log(got ? 'The horn draws the ill out of you.' : bad.some(function (q) { return p.st[q]; }) ? 'Nothing happens. Try again.' : 'You feel no different. There is nothing in you to draw out.', got ? '#a0e0a0' : '#c8c0a8'); });
    return ap0.apply(g, arguments); };

  // ------------------------------------------------------------------ autoplay looks after its sickness too
  g.sickCure = function () { var p = g.p, s = stage(); if (s < 0 || p.act) return false;
    var has = function (k) { return p.inv.filter(function (q) { return q.k === k && !(q.bknown && q.buc < 0); })[0]; }, it;
    if (s === 0 && (it = has('garlic'))) return g.useItem(it) !== false;
    for (var k of ['eucalyptus', 'theriac', 'unihorn', 'leeches']) if ((it = has(k)) && (k !== 'leeches' || p.hp > p.d.maxHp * 0.3)) return g.useItem(it) !== false;
    it = p.inv.filter(function (q) { return (q.k === 'exheal' || (q.k === 'water' && q.buc > 0)) && g.run.known[q.k]; })[0]; if (it) return g.useItem(it) !== false;
    if (p.prayT !== undefined && p.prayT <= 200 && (p.luckV || 0) >= 0 && (p.sin || 0) < 3 && !p.damned && !g.flag('atheist') && s >= 1) return g.pray(false) !== false;
    return false; };

  // ------------------------------------------------------------------ where the remedies are kept
  var EV = D.EVENTS; if (EV) { if (EV.alchemist) EV.alchemist.goods.push('=theriac', '=leeches'); if (EV.priest) EV.priest.goods.push('=eucalyptus'); if (EV.baker) EV.baker.goods.push('=garlic'); }

  // ------------------------------------------------------------------ pictures
  var hook0 = COY.artHook; COY.artHook = function (it, h) { var k = it.k, Kit = COY.itemKit; if (!Kit || !PIC[k]) return hook0 ? hook0.apply(COY, arguments) : null; return { sc: PIC[k][0], fn: function (b, f) { PIC[k][1](b, f, Kit); } }; };
  var sin = Math.sin, cos = Math.cos, PIC = {
    garlic: [2.2, function (b, f, T) { var K = T.K, M = T.M, skin = M([232, 222, 204], 0.2, 10, { n: 0.25 });
      K.lathe(b, f, 0, 0, [[0, 0.012], [0.012, 0.05], [0.04, 0.078], [0.075, 0.07], [0.105, 0.04], [0.13, 0.012], [0.16, 0.004]], skin, function (a, v, o) { var m = 0.8 + 0.2 * Math.abs(sin(a * 4)); o[0] *= m; o[1] *= m; o[2] *= m * 1.02; if (sin(a * 4 + 0.6) > 0.82 && v > 0.15 && v < 0.85) { o[0] = o[0] * 0.8 + 30; o[1] *= 0.72; o[2] = o[2] * 0.8 + 28; } }, { seg: 16 });
      T.ball(b, f, [0.1, 0.03, 0.04], 0.035, 0.03, 0.022, skin); for (var i = 0; i < 5; i++) T.cp(b, f, [0, 0.008, 0], [cos(i * 1.3) * 0.03, -0.004, sin(i * 1.3) * 0.03], 0.003, 0.002, M([200, 180, 140], 0.1, 4)); }],
    eucalyptus: [2.3, function (b, f, T) { var M = T.M, stem = M([120, 80, 60], 0.1, 6), leaf = M([116, 150, 136], 0.35, 14, { n: 0.15 });
      T.cp(b, f, [-0.16, 0.012, 0], [0.16, 0.012, 0.01], 0.006, 0.004, stem);
      for (var i = 0; i < 5; i++) { var x = -0.12 + i * 0.065, sd = i % 2 ? 1 : -1; T.ball(b, f, [x, 0.014, sd * 0.05], 0.022, 0.006, 0.055, leaf, function (a, v, o) { var m = 0.88 + 0.12 * cos(v * 3); o[0] *= m; o[1] *= m; o[2] *= m; }); }
      T.ball(b, f, [0.18, 0.014, 0.008], 0.03, 0.006, 0.018, leaf); }],
    theriac: [2.0, function (b, f, T) { var K = T.K, M = T.M, glaze = M([206, 196, 170], 0.55, 30), blue = [40, 64, 140];
      K.lathe(b, f, 0, 0, [[0, 0.048], [0.012, 0.064], [0.04, 0.062], [0.07, 0.054], [0.1, 0.062], [0.13, 0.064], [0.148, 0.05], [0.158, 0.046]], glaze, function (a, v, o) { if ((v > 0.12 && v < 0.18) || (v > 0.8 && v < 0.86) || (v > 0.3 && v < 0.7 && sin(a * 3 + sin(v * 12) * 0.8) > 0.55)) { o[0] = blue[0]; o[1] = blue[1]; o[2] = blue[2]; } }, { seg: 18 });
      K.lathe(b, f, 0, 0, [[0.15, 0.06], [0.165, 0.05], [0.172, 0.02], [0.174, 0.0]], M([190, 160, 110], 0.05, 4, { n: 0.3 }), function (a, v, o) { var m = 0.85 + 0.15 * sin(a * 9); o[0] *= m; o[1] *= m; o[2] *= m; }, { seg: 14 });
      K.lathe(b, f, 0, 0, [[0.147, 0.051], [0.153, 0.052]], M([120, 30, 30], 0.2, 6), null, { seg: 14 }); }],
    leeches: [2.0, function (b, f, T) { var K = T.K, M = T.M;
      K.lathe(b, f, 0, 0, [[0, 0.05], [0.01, 0.065], [0.15, 0.065], [0.17, 0.05], [0.18, 0.046]], T.glass([90, 120, 96]), function (a, v, o) { var w = sin(a * 3 + v * 7) + sin(a * 5 - v * 4); if (v > 0.12 && v < 0.85 && w > 1.3) { o[0] = 26; o[1] = 22; o[2] = 24; } }, { seg: 16 });
      K.lathe(b, f, 0, 0, [[0.175, 0.052], [0.19, 0.044], [0.196, 0.0]], M([168, 120, 80], 0.1, 6), null, { seg: 12 }); }],
    unihorn: [1.7, function (b, f, T) { var K = T.K, M = T.M, iv = M([238, 232, 214], 0.4, 26);
      K.tube(b, f, [[[-0.22, 0.04, 0], 0.036], [[-0.05, 0.03, 0], 0.026], [[0.1, 0.02, 0], 0.015], [[0.24, 0.01, 0], 0.002]], iv, function (a, v, o) { var m = 0.78 + 0.22 * (0.5 + 0.5 * sin(a + v * 46)); o[0] *= m; o[1] *= m; o[2] *= m * 0.98; }, { seg: 12 }); }]
  };
})(typeof window !== 'undefined' ? window : globalThis);
