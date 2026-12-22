/* Crimes of Yore: the ascent (v0.31). Growing stronger, and a road that hardens less steeply once you are out of the cells.

   The first area (the cells, seven floors) is left exactly as it was. Past it:
   - every level gives more life (three more a level than before) and more focus, and heals a quarter of you;
   - every third level raises the attribute you lean on most (Strength, Acuity, Intelligence or Speed), every fourth your Endurance;
   - every fifth level gives a second talent point;
   - the hours harden the world as before for the first half hour, then a third as fast, to half again, not double;
   - creatures gain a little less from each area along the road;
   - arms and armour found further along are more often well made (enchanted), so what you find keeps pace with what you meet. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;

  D.ASCENT = {
    hp: 3, fp: 1,                     /* D.LEVEL_HP and D.LEVEL_FP: life and focus a level, beyond what Endurance and Intelligence give */
    heal: 0.25,                       /* share of life given back on a new level, besides the life the level adds */
    prime: 3, end: 4, talent: 5,      /* every so many levels: the leaning attribute, Endurance, a second talent point */
    lean: ['str', 'acu', 'int', 'spd'],
    tierHp: 0.07, tierDmg: [0.032, 0.0008],   /* was 0.085 and [0.04, 0.001]: nothing changes in the cells, where the tier is 0 */
    threat: { rate: 0.009, until: 0.25, late: 0.003, cap: 0.5 },   /* a minute; then a third as fast; to at most +50% (was +100%) */
    finer: [0.012, 0.3, 0.5] };       /* chance a found weapon or armour is one better, per tier of the area (to at most this); and of that, the share that is better again */   /* a minute; then a third as fast; to at most +50% (was +100%) */
  var AS = D.ASCENT;
  D.LEVEL_HP = AS.hp; D.LEVEL_FP = AS.fp; D.TIER_HP = AS.tierHp; D.TIER_DMG = AS.tierDmg;

  /* the hours: unchanged in the cells; past them, the same first half hour and then a gentler slope */
  var th0 = g.threat; g.threat = function () { if (!g.p || !g.run) return 1; if (!g.F || !(g.F.tier > 0)) return th0.apply(g, arguments);
    var T = AS.threat, m = g.run.time / 60, early = Math.min(T.until, m * T.rate), late = Math.max(0, m - T.until / T.rate) * T.late; return 1 + Math.min(T.cap, early + late); };

  /* the attribute he leans on: whichever of the four is highest; the school's own breaks a tie */
  var LEAN_OF = { melee: 'str', ranged: 'acu', acuity: 'acu', elem: 'int', death: 'int', rogue: 'spd' };
  g.leanAttr = function () { var p = g.p, a = p.attrs, pref = LEAN_OF[g.school && g.school.id] || 'str', best = pref;
    AS.lean.forEach(function (k) { if ((a[k] || 0) > (a[best] || 0)) best = k; }); if ((a[best] || 0) >= 18) { var alt = AS.lean.filter(function (k) { return (a[k] || 0) < 18; }).sort(function (x, y) { return (a[y] || 0) - (a[x] || 0); })[0]; best = alt || best; } return best; };
  function nameOf(id) { return (D.ATTRS.filter(function (x) { return x.id === id; })[0] || { n: id }).n; }

  /* found further along, better made: nothing changes in the cells */
  var ri0 = g.randItem; g.randItem = function () { var it = ri0.apply(g, arguments), d = it && D.ITEMS[it.k], t = g.F && g.F.tier || 0;
    if (d && t > 0 && (d.cls === 'weapon' || d.cls === 'armor') && !(it.buc < 0) && !d.stack && g.rng() < Math.min(AS.finer[1], t * AS.finer[0])) { it.ench = (it.ench || 0) + 1 + (g.rng() < AS.finer[2] * Math.min(1, t / 10) ? 1 : 0); }
    return it; };
  /* v0.33: the trades that start weakest start a little less weak. Not kit (the kit is bare by design): a few points of life for a harder
     upbringing, and for two of them an edge kept on the one weapon. Fighters and the two kinds of sorcerer are as they were. */
  D.START_BOOST = { barter: { hp: 10, ench: 1 }, acuity: { hp: 10 }, rogue: { hp: 8, ench: 1 }, ranged: { hp: 6 }, fishing: { hp: 5 } };
  var stA = g.start; g.start = function () { var r = stA.apply(g, arguments), p = g.p, B = p && g.school && D.START_BOOST[g.school.id]; if (!B) return r;
    var L = g.F && g.F.jail && g.F.jail.locker, all = p.inv.concat(L && L.items ? L.items : []);
    if (B.hp) p.hpBonus = (p.hpBonus || 0) + B.hp;
    if (B.ench && p.eq.weapon) p.eq.weapon.ench = Math.max(p.eq.weapon.ench || 0, B.ench);
    if (B.ammo) all.forEach(function (it) { if (it && D.ITEMS[it.k] && D.ITEMS[it.k].cls === 'ammo') it.q = (it.q || 1) + B.ammo; });
    (B.items || []).forEach(function (k) { var it = g.mkItem(k, { buc: 0 }); it.buc = 0; it.bknown = true; g.give(it, true); });
    g.recalc(); p.hp = p.d.maxHp; return r; };
  /* v0.34: once in a sentence, the blow that should have killed you does not. You are left with a fifth of your life and whatever struck
     you flinches. It is spent then, and says so. It does not answer to traps, falls, boulders, hunger, poison, disease or a doom. */
  D.SPITE = { life: 0.2, flinch: 1.6, r: 3 };
  D.START_EASE = [0.8, 0.77];   /* v0.34: on the row you wake on, they bite a little less still (was 0.8): fewer sentences end in the first three minutes */
  var die0 = g.die; g.die = function (cause) { var run = g.run, p = g.p; if (run && p && !run.over && (run.spite || 0) < 1 + (g.tal && g.tal('unbowed') ? 1 : 0) && /^Killed by /.test(String(cause || '')) && !/curse|cautery/.test(String(cause))) { run.spite = (run.spite || 0) + 1; p.hp = Math.max(1, Math.round(p.d.maxHp * D.SPITE.life));
      g.foes.forEach(function (e) { if (!e.dead && !e.tame && g.dist(e, p) < D.SPITE.r) { e.wind = 0; e.cd = Math.max(e.cd || 0, D.SPITE.flinch); } }); if (g.shake) g.shake(8); g.flash = 0.4; g.text(p, 'NOT YET', '#ffd060', true);
      g.log('That should have killed you. It did not: this once. ' + (run.spite < 1 + (g.tal && g.tal('unbowed') ? 1 : 0) ? 'There will be one more.' : 'There will not be another.'), '#ffd060'); return; } return die0.apply(g, arguments); };
  var lu0 = g.levelUp; g.levelUp = function (quiet) { var p = g.p, l0 = p ? p.lvl : 0, r = lu0.apply(g, arguments); if (!p || p.lvl <= l0) return r;
    var L = p.lvl, grew = [];
    if (L % AS.prime === 0) { var k = g.leanAttr(); if ((p.attrs[k] || 0) < 18) { p.attrs[k] = (p.attrs[k] || 0) + 1; grew.push(nameOf(k)); } }
    if (L % AS.end === 0 && (p.attrs.end || 0) < 18) { p.attrs.end = (p.attrs.end || 0) + 1; grew.push(nameOf('end')); }
    if (L % AS.talent === 0) { p.tp = (p.tp || 0) + 1; grew.push('a second talent point'); }
    var h0 = p.d.maxHp; g.recalc(); p.hp = Math.min(p.d.maxHp, p.hp + (p.d.maxHp - h0) + p.d.maxHp * AS.heal);
    if (grew.length && !quiet) g.log('With the level: ' + grew.join(', ') + '.', '#a0e0a0');
    return r; };
})(typeof window !== 'undefined' ? window : globalThis);
