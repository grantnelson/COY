/* CRIMES OF YORE: v0.35. Blood.
   A critical blow may open a wound: a light one a quarter of the time, a heavy one one time in twenty. That is so for your criticals on
   them and, now that creatures land criticals of their own, for theirs on you. A light wound on you is a slow leak; a heavy one runs
   more than twice as hard. Both want binding (B), as every wound has since v0.34.

   Not everything has blood in it. Things of stone, brass and straw, slimes and oozes, ghosts and bare bones, the long dead and the
   growing do not bleed, whatever opens them. Vampires do: it is not their blood, but it is blood.

   Two in five torturers carry a whip in place of the axe. It bites less deep, it is heard, it may wrap a leg, and like every torturer's
   tool it opens the skin. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;

  D.LASH = {
    crit: [0.25, 0.05],                 /* of criticals: a light wound; a heavy one */
    foeCrit: [0.04, 0.001, 0.07, 1.3],  /* a creature's critical: chance, more a tier of the road, at most; how much harder it lands */
    you: { light: 0.6, heavy: 2.2, base: [1, 0.15] },                       /* the wound on you, against a torturer's cut (which is 1, and more by the tier) */
    them: { light: [6, 0.16], heavy: [9, 0.4] },                            /* the wound on them: seconds, share of the blow a second */
    whip: { share: 0.4, dmg: 0.8, wrap: [0.25, 2] }                         /* torturers with one; its bite against the axe; chance and seconds it slows you */
  };
  var L = D.LASH;
  D.BLOODLESS = { tags: /construct|ooze|phantom|plant/, undead: /undead/, bleeds: /^(vampire|vampiress)$/, ids: /^(eyecloud)$/ };
  /* true of a kind of creature, or of one creature */
  D.bloodless = function (def) { if (!def) return false; var B = D.BLOODLESS, id = def.eliteOf || def.id || '', tags = def.tags || ''; if (B.bleeds.test(id)) return false; return B.tags.test(tags) || B.undead.test(tags) || B.ids.test(id); };
  g.bloodless = function (e) { return !!e && !e.isHero && D.bloodless(e.def0 || e.def); };

  /* nothing without blood is made to bleed, by any road */
  var heroBlow = 0;
  var st0 = g.status; g.status = function (e, name, dur, val) {
    if (name === 'bleed' && e && !e.isHero && e !== g.p && g.bloodless(e)) { if (!e.dryT || g.run.time - e.dryT > 4) { e.dryT = g.run.time; if (g.text) g.text(e, 'bloodless', '#9a94a0'); } return; }
    if (name === 'bleed' && heroBlow && e && e !== g.p && g.tal) { var ru = g.tal('rupture'); if (ru) { val = (val || 1) * [1, 1.25, 1.5, 1.75][ru]; dur = (dur || 0) + [0, 0, 2, 4][ru]; } }
    return st0.call(g, e, name, dur, val); };

  /* your criticals on them */
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { o = o || {}; var p = g.p, mine = e && !e.dead && e !== p && !o.ally && !o.dot && !o.cleft && dmg > 0, r;
    heroBlow += mine ? 1 : 0; try { r = hit0.call(g, e, dmg, dt, o); } finally { heroBlow -= mine ? 1 : 0; }
    if (!mine || e.dead || g.plainFights || !(o.melee || o.shot)) return r;
    var ov = g.tal ? g.tal('openveins') : 0, bb = g.tal && g.tal('bloodbath'), roll = -1, kind = null;
    if (o.crit) { roll = g.rng(); kind = roll < L.crit[1] ? 'heavy' : roll < L.crit[1] + L.crit[0] || bb ? 'light' : null; }
    if (!kind && ov && g.rng() < [0, 0.05, 0.1, 0.15][ov]) kind = 'light';
    if (kind) { var T = L.them[kind]; heroBlow++; try { g.status(e, 'bleed', T[0], Math.max(1, (r || dmg) * T[1])); } finally { heroBlow--; } if (e.st && e.st.bleed) { g.text(e, kind === 'heavy' ? 'gushing' : 'bleeding', kind === 'heavy' ? '#ff3020' : '#ff5040'); if (kind === 'heavy' && g.burst) g.burst(e.x, e.y, '#b01020', 10); } }
    return r; };

  /* their criticals on you */
  g.woundYou = function (kind, from) { var p = g.p, Y = L.you, t = (g.area && g.area.tier) || 0, v = (Y.base[0] + t * Y.base[1]) * Y[kind], cl = g.tal ? g.tal('clotting') : 0; if (!p || g.god || g.run.over) return false;
    if (kind === 'heavy' && cl >= 2) v *= cl >= 3 ? 0.5 : 0.75;
    g.status(p, 'bleed', 8, v); var b = p.st.bleed; if (!b) return false; if (kind === 'heavy') { b.heavy = 1; g.log((from ? 'The ' + from + ' opens you badly.' : 'You are opened badly.') + ' It runs hard: bind it (B).', '#ff3020'); if (g.shake) g.shake(4); } return true; };
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var p = g.p, t = (g.F && g.F.tier) || 0, C = L.foeCrit, crit = !g.plainFights && e && !e.dead && !e.tame && g.rng() < Math.min(C[2], C[0] + t * C[1]), dm0 = e ? e.dmgMul : 1, h0 = p ? p.hp : 0, n0 = g.projs ? g.projs.length : 0, r;
    if (e && e.st && e.st.hexed) e.dmgMul = (e.dmgMul || 1) * 0.8;
    if (crit) e.dmgMul = (e.dmgMul || 1) * C[3];
    if (e && e.whip && !e.dead && p && g.dist(e, e.tgtA && !e.tgtA.dead ? e.tgtA : p) <= (e.def.reach || 1.15) + 0.5 && A.clang) A.clang('whipCrack');
    try { r = fs0.apply(g, arguments); } finally { if (e) e.dmgMul = dm0; }
    if (!p || g.run.over || !(p.hp < h0)) { if (crit && g.projs && g.projs.length > n0) g.projs[g.projs.length - 1].crit = 1; return r; }
    if (e.whip && !g.plainFights && g.rng() < L.whip.wrap[0]) { g.status(p, 'slow', L.whip.wrap[1]); g.text(p, 'lashed', '#ff9060'); }
    if (crit) { g.text(p, 'critical', '#ff7050', true); var roll = g.rng(); if (roll < L.crit[1]) g.woundYou('heavy', e.n || e.def.n); else if (roll < L.crit[1] + L.crit[0]) g.woundYou('light', e.n || e.def.n); }
    return r; };

  /* some torturers carry the whip. Chosen by where they stand, so that no die is thrown and no floor is laid out differently for it */
  function whipIt(e) { var R3 = COY.r3; e.whip = 1; e.heldW = 'whip'; e.dmgMul = (e.dmgMul || 1) * L.whip.dmg; if (!e.elite) e.n = 'torturer with a whip';
    try { if (R3 && R3.foeModelArmed && e.model) { e.model = R3.foeModelArmed(e.id, e.fx, 'whip', null); e.shown = 'whip'; } } catch (err) { /* the axe stays in the picture; the whip is still in the hand */ } return e; }
  g.whipTorturer = whipIt;
  var sf0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { var e = sf0.apply(g, arguments); if (!e || e.dead || e.id !== 'torturer' || e.tame || e.heldW === 'whip') return e; o = o || {};
    var h = COY.hashStr ? COY.hashStr('whip' + (g.F ? g.F.id : '') + ':' + Math.round(e.x * 31) + ':' + Math.round(e.y * 17)) : 0, want = o.lash !== undefined ? !!o.lash : !o.plain && (Math.abs(h) % 100) < L.whip.share * 100;
    return want ? whipIt(e) : e; };

  /* the hover line says what cannot bleed, once it has been found out */
})(typeof window !== 'undefined' ? window : globalThis);
