/* Crimes of Yore: woe (v0.34). Wounds that do not close, and the three kinds of affliction.

   BLEEDING. A wound that bleeds does not stop by itself. It runs hard for forty seconds, then seeps, for good; and while you bleed you
   cannot rest. B tends it with the best you have: a bandage (which also mends), a rag, fire (CAUTERY: a brazier, a torch, a forge, a
   lit torch of your own, or a fire spell: it costs a twelfth of your life and burns a moment, and it burns fresh venom out of the wound
   too), or, with nothing at all, a strip torn from your own clothes, which is slow. A healing draught closes wounds as well.

   AFFLICTIONS. Three kinds, each with three degrees of deadliness; the worse the rarer.
     POISONS   pass by themselves in half a minute or so, and are bad while they last. From the first third of the road on (past the cells).
     DISEASES  do not pass. They are cured, or they are carried. From the second third on.
     CURSES    are laid on you by what has the art, and sit until they run out or are lifted. From the last third on.
   Every one says, when you catch it, what it does, what cures it easily and what cures it surely.
   The festering sickness of old (physic.js) is its own thing and is not a disease in this sense.
   How they meet: an open wound doubles your chance of catching a disease and carries poison through you a quarter faster; frailty
   deepens every other hurt; weakness and palsy stack, but never past two fifths.

   WHAT YOU DO TO THEM. A blade opens wounds that bleed; a point finds the gap and leaves them EXPOSED (they take a fifth more);
   a blunt blow leaves them DAZED (slowed, and late with the next blow); a blow they did not see coming HAMSTRINGS them.
   Venom on a weapon is now one of four: crippling, numbing, festering or deadly. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, fl = Math.floor;

  D.WOE = {
    bleed: { rate: 0.3, floor: 0.6, hard: 40, seep: 0.34, seepFloor: 0.25, clot: 12 },   /* v0.60: floor 0.3 to 0.6 and the seep never under a quarter: left alone, any wound will kill a new prisoner in under three minutes */   /* share of the old bite a second; least a second; seconds it runs hard; share after that; seconds to clot with First Aid mastered */
    cautery: { life: 1 / 12, burn: [3, 1], secs: 1.5, fresh: 20, focus: 4 },   /* life it costs; burn (seconds, a second); time; a poison this young is burned out with the wound */
    strip: 6, rag: 2.5,                                                 /* seconds to bind a wound with a strip of your own clothes; with a rag */
    eras: [1, 12, 24],                                                  /* tier of the road at which poisons, diseases and curses begin */
    chance: { poison: 0.07, disease: 0.05, curse: 0.09, curseMelee: 0.04, elite: 1.5 },
    deg: [[78, 20, 2], [62, 30, 8]],                                    /* weights of the three degrees: early in a kind's era, and twelve tiers into it */
    wound: { disease: 2, poison: 1.25 },
    cap: 0.4,                                                           /* weakness and palsy together take at most this share of your blows */
    foe: { chance: 0.12, bleed: [6, 0.16], exposed: [6, 1.2], dazed: [3, 0.6], hamstrung: 6, venom: 0.4 } };
  var W = D.WOE;
  /* kind, n, deg (1-3), dur (seconds; 0: until cured), d: what it does (said to the player), then the numbers.
     easy / sure: said to the player. cures are in CURES below. */
  D.WOES = {
    gutter:    { kind: 'poison', n: 'gutter venom', deg: 1, dur: 30, d: 'It burns in the blood for half a minute.', dot: 0.6 },
    numbing:   { kind: 'poison', n: 'numbing venom', deg: 1, dur: 40, d: 'Your limbs are slow and your blows weak while it lasts.', speed: 0.85, dealt: 0.9 },
    dreaming:  { kind: 'poison', n: 'dream venom', deg: 2, dur: 35, d: 'It empties your Focus and shows you what is not there.', fp: 1.2, halluc: 14 },   /* v0.60: every 14 seconds, was 9 */
    heartstop: { kind: 'poison', n: 'heartstop', deg: 3, dur: 25, d: 'It is killing you. Cure it or outlast it.', dot: 2.2 },
    cough:     { kind: 'disease', n: 'jail cough', deg: 1, dur: 0, d: 'You cough, and are heard, and your Focus will not fill past four fifths.', fpCap: 0.8, cough: 26 },
    wasting:   { kind: 'disease', n: 'the wasting', deg: 2, dur: 0, d: 'It takes your life a little at a time: up to a quarter of it.', waste: [20, 0.01, 0.25] },
    palsy:     { kind: 'disease', n: 'shaking palsy', deg: 2, dur: 0, d: 'Your hands shake. Your blows land a sixth weaker.', dealt: 0.85 },
    plague:    { kind: 'disease', n: 'the red plague', deg: 3, dur: 0, d: 'It burns hotter by the minute, and everything hurts you more. It ends one way if it is not cured.', dotRamp: [0.3, 0.012, 2.5], taken: 1.1 },
    weakness:  { kind: 'curse', n: 'curse of weakness', deg: 1, dur: 120, d: 'Your blows are a fifth weaker until it passes.', dealt: 0.8 },
    frailty:   { kind: 'curse', n: 'curse of frailty', deg: 1, dur: 120, d: 'Everything hurts you a fifth more until it passes.', taken: 1.2 },
    tongues:   { kind: 'curse', n: 'curse of tongues', deg: 2, dur: 180, d: 'The words will not come: you have a third less Focus to spend.', fpMax: 0.67 },
    agony:     { kind: 'curse', n: 'curse of agony', deg: 2, dur: 60, d: 'Pain that grows for a minute, then stops.', dotRamp: [0.3, 0.022, 1.6] },
    doom:      { kind: 'curse', n: 'curse of doom', deg: 3, dur: 60, d: 'In one minute it takes three fifths of your life. Lift it.', doom: 0.6 } };
  D.WOE_KIND = { poison: { col: '#70e040', easy: 'Easy: drink water (the mild ones), a healing draught, leeches, or burn it out of a fresh wound.', sure: 'Sure: theriac, a unicorn horn, a healer. Or wait it out.' },
    disease: { col: '#d8b050', easy: 'Easy: garlic or a night\u2019s sleep (the mild ones), eucalyptus, leeches.', sure: 'Sure: theriac, a unicorn horn, a healer or a priest.' },
    curse: { col: '#c090ff', easy: 'Easy: holy water (blessed water), a holy symbol held up (the mild ones); most pass in time.', sure: 'Sure: a scroll of remove curse, a priest, a prayer that is heard.' } };
  /* what cures what: item key (or class test) -> { kind: highest degree cured } */
  D.WOE_CURES = { water: { poison: 1 }, garlic: { disease: 1 }, eucalyptus: { disease: 2 }, leeches: { poison: 2, disease: 2 }, theriac: { poison: 3, disease: 3 }, unihorn: { poison: 3, disease: 3 }, uncurse: { curse: 3 }, holysymbol: { curse: 1 }, holywater: { curse: 2 }, heal: { poison: 2 }, sleep: { disease: 1 }, healer: { poison: 3, disease: 3 }, priest: { curse: 3 }, cautery: { poison: 1 } };
  var WO = D.WOES, IDS = Object.keys(WO);

  function woes() { var p = g.p; return p.woes || (p.woes = {}); }
  g.woeList = function () { var w = woes(); return Object.keys(w).map(function (k) { return { id: k, def: WO[k], s: w[k] }; }); };
  g.hasWoe = function (kind) { return g.woeList().some(function (q) { return !kind || q.def.kind === kind; }); };
  g.bleeding = function () { return !!(g.p && g.p.st.bleed); };
  /* lay one on the hero. Returns true if it took. */
  g.afflict = function (id, from) { var p = g.p, d = WO[id], w = woes(); if (!d || g.god || g.run.over) return false; if (w[id]) { w[id].t = 0; return false; }
    var same = g.woeList().filter(function (q) { return q.def.kind === d.kind; }); if (same.length >= (d.kind === 'poison' ? 2 : 1)) return false;
    if (d.kind === 'poison' && g.wearing && g.wearing('a_poison')) return false;
    w[id] = { t: 0, tier: (g.F && g.F.tier) || 0, acc: 0, lost: 0 }; var K = D.WOE_KIND[d.kind];
    g.log((d.kind === 'curse' ? (from ? 'The ' + from + ' lays a curse on you: ' : 'A curse is on you: ') : d.kind === 'disease' ? 'You have caught ' : 'You are poisoned: ') + d.n + '. ' + d.d, K.col); g.log(K.easy + ' ' + K.sure, '#a8a0b0');
    g.text(p, d.n.toUpperCase(), K.col, true); if (A.fx) A.fx(d.kind === 'curse' ? 'hollow' : 'cough'); g.recalc(); return true; };
  g.liftWoe = function (id, quiet) { var w = woes(), d = WO[id]; if (!w[id]) return false; delete w[id]; if (!quiet) g.log('The ' + d.n + ' is gone from you.', '#a0e0a0'); g.recalc(); return true; };
  /* cure everything of the kinds given, up to the degree given for each: { poison: 2, disease: 1 }. Returns how many went. */
  g.cureWoes = function (what, quiet) { var n = 0; g.woeList().forEach(function (q) { var top = what[q.def.kind]; if (top && q.def.deg <= top && g.liftWoe(q.id, quiet)) n++; }); return n; };
  function scale(s) { return 1 + (s.tier || 0) * 0.05; }

  // ------------------------------------------------------------------ what they do
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !p.woes) { if (d) d.woe = null; return r; } var dealt = 1, taken = 1, any = false;
    g.woeList().forEach(function (q) { var f = q.def; any = true; if (f.dealt) dealt *= f.dealt; if (f.taken) taken *= f.taken; if (f.speed) d.speed *= f.speed; if (f.fpMax) d.maxFp = Math.max(4, Math.round(d.maxFp * f.fpMax)); if (f.waste) d.maxHp = Math.max(8, Math.round(d.maxHp * (1 - Math.min(f.waste[2], q.s.lost || 0)))); });
    d.woe = any ? { dealt: Math.max(1 - W.cap, dealt), taken: taken } : null; if (p.hp > d.maxHp) p.hp = d.maxHp; if (p.fp > d.maxFp) p.fp = d.maxFp; return r; };
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p, w = p && p.d && p.d.woe; if (w && w.taken !== 1 && dmg > 0 && dt !== 'self') arguments[0] = dmg * w.taken; return hurt0.apply(g, arguments); };
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p; if (!p || !g.run || g.run.over || !(dt > 0)) return r; var b = p.st.bleed, wl = p.woes ? g.woeList() : [], i;
    /* the wound: hard, then a seep; mastered First Aid closes it */
    if (b) { b.t = 1e6; b.age = (b.age || 0) + dt; if (b.v0 === undefined) { b.v0 = Math.max(W.bleed.floor, b.v * W.bleed.rate); b.v = b.v0; } if (b.age > W.bleed.hard && !b.seep) { b.seep = 1; b.v = Math.max(W.bleed.seepFloor || 0.2, b.v0 * W.bleed.seep); g.log('The bleeding slows to a seep. It will not stop until it is bound.', '#ff9060'); } if (g.tal && g.tal('firstaid') >= 3 && b.age > W.bleed.clot) { g.cure('bleed'); g.log('You hold the wound shut until it stops.', '#a0e0a0'); } }
    var wpn = p.eq && p.eq.weapon; if (wpn) { if (wpn.poisoned > 0 && !wpn.venom) { var ks = Object.keys(D.VENOMS); wpn.venom = ks[fl(g.rng() * ks.length)]; g.log('It is a ' + D.VENOMS[wpn.venom] + '.', '#80d040'); } else if (wpn.venom && !(wpn.poisoned > 0)) wpn.venom = null; }
    for (i = 0; i < wl.length; i++) { var q = wl[i], f = q.def, s = q.s, fast = b && f.kind === 'poison' ? W.wound.poison : 1; s.t += dt * fast; s.acc += dt * fast;
      if (f.dur && s.t >= f.dur) { if (f.doom) { var take = p.d.maxHp * f.doom; g.log('The doom comes due.', '#ff3020'); g.liftWoe(q.id, true); p.hp -= take; g.text(p, Math.round(take), '#c090ff', true); if (g.shake) g.shake(8); if (p.hp <= 0) { g.die('Killed by a curse of doom'); return r; } } else g.liftWoe(q.id, f.kind !== 'poison' ? false : true), f.kind === 'poison' && g.log('The ' + f.n + ' has run its course.', '#a0e0a0'); continue; }
      if (s.acc >= 1) { s.acc -= 1; var v = 0; if (f.dot) v = f.dot * scale(s); if (f.dotRamp) v = Math.min(f.dotRamp[2], f.dotRamp[0] + s.t * f.dotRamp[1]) * scale(s); if (v) { g.hurt(v, f.kind === 'curse' ? 'Killed by a ' + f.n : 'Died of ' + f.n, 'dot'); if (g.run.over) return r; }
        if (f.fp) p.fp = Math.max(0, p.fp - f.fp);
        if (f.halluc && fl(s.t) % f.halluc === 0) g.status(p, 'halluc', 5);
        if (f.cough && fl(s.t) % f.cough === f.cough - 1 && !p.slp) { g.noise(5); g.text(p, 'cough', '#b8b090'); if (A.fx) A.fx('cough'); }
        if (f.waste && fl(s.t) % f.waste[0] === 0 && (s.lost || 0) < f.waste[2]) { s.lost = (s.lost || 0) + f.waste[1]; g.recalc(); }
        if (f.doom && [30, 45, 55].indexOf(fl(s.t)) >= 0) g.log('The doom: ' + Math.max(0, f.dur - fl(s.t)) + ' seconds.', '#c090ff'); }
      if (f.fpCap && p.fp > p.d.maxFp * f.fpCap) p.fp = p.d.maxFp * f.fpCap;
      if (p.slp && f.kind === 'disease') { s.slept = (s.slept || 0) + dt; if (s.slept > 60 && f.deg <= D.WOE_CURES.sleep.disease) { g.liftWoe(q.id, true); g.log('You sleep the ' + f.n + ' off.', '#a0e0a0'); } } }
    return r; };
  /* blows are weaker under weakness, numbing, palsy; and the hero's blows leave their marks */
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { o = o || {}; var p = g.p, mine = e && !e.dead && !e.isHero && !o.ally && !o.dot && dmg > 0, w = p && p.d && p.d.woe;
    if (mine && w && w.dealt !== 1) arguments[1] = dmg = dmg * w.dealt;
    if (e && !e.dead && e.st && e.st.exposed && dmg > 0) arguments[1] = dmg = dmg * W.foe.exposed[1];
    var r = hit0.apply(g, arguments); if (!mine || e.dead || !(o.melee || o.shot) || (e.def && e.def.tags.indexOf('phantom') >= 0)) return r;
    var F = W.foe, ch = F.chance * (1 + (g.attr ? g.attr('lck') : 0) * 0.02) * (e.def.boss ? 0.5 : 1) * (g.plainFights ? 0 : 1), wp = p.eq && p.eq.weapon;   /* plainFights: only the test suite sets it, so that older checks of a fight see the fight they were written for */
    if (o.sneakHit || (o.melee && e.aware !== undefined && e._wasUnaware)) { g.status(e, 'slow', F.hamstrung); g.text(e, 'hamstrung', '#c0a0ff'); }
    else if (g.rng() < ch) { if (dt === 'slash') { g.status(e, 'bleed', F.bleed[0], Math.max(1, dmg * F.bleed[1])); g.text(e, 'bleeding', '#ff5040'); } else if (dt === 'pierce') { g.status(e, 'exposed', F.exposed[0]); g.text(e, 'exposed', '#ffd060'); } else if (dt === 'blunt') { g.status(e, 'slow', F.dazed[0]); e.cd = (e.cd || 0) + F.dazed[1]; e.wind = 0; g.text(e, 'dazed', '#ffe060'); } }
    if (o.melee && wp && wp.poisoned > 0 && wp.venom && g.rng() < (g.venomBite ? g.venomBite(F.venom) : F.venom)) { var vk = wp.venom; if (vk === 'crippling') g.status(e, 'slow', 5); else if (vk === 'numbing') { if (!e.numbed) { e.numbed = 1; e.dmgMul = (e.dmgMul || 1) * 0.8; } } else if (vk === 'festering') { e.noMend = 1; g.status(e, 'bleed', 6, Math.max(1, dmg * 0.12)); } else if (vk === 'deadly') g.status(e, 'poison', 8, Math.max(2, dmg * 0.25)); }
    return r; };
  /* a blow from behind, or on one who has not seen you: remembered for the hit above */
  var at0 = g.attack; if (at0) g.attack = function () { var p = g.p, t = p && p.tgt; g.foes.forEach(function (e) { e._wasUnaware = !e.dead && (e.aware < 2 || !!e.st.sleep); }); return at0.apply(g, arguments); };

  // ------------------------------------------------------------------ venom on a weapon is one of four
  D.VENOMS = { crippling: 'crippling venom: what it bites is slowed', numbing: 'numbing venom: what it bites hits a fifth weaker', festering: 'festering venom: what it bites bleeds, and does not mend', deadly: 'deadly venom: what it bites is poisoned twice over' };
  // ------------------------------------------------------------------ cures
  function cureBy(key, quiet) { var c = D.WOE_CURES[key]; return c ? g.cureWoes(c, quiet) : 0; }
  var use0 = g.useItem; g.useItem = function (it) { if (!it || !D.ITEMS[it.k]) return use0.apply(g, arguments); var k = it.k, d = D.ITEMS[k], p = g.p, wp = p.eq.weapon, pz0 = wp ? wp.poisoned || 0 : 0, blessed = it.buc > 0, r;
    var key = k === 'water' ? (blessed ? 'holywater' : 'water') : d.cls === 'potion' && /heal/.test(k) ? 'heal' : D.WOE_CURES[k] ? k : null, had = p.woes && g.woeList().length, n0 = p.inv.indexOf(it) >= 0 ? (it.q || 1) : 0;
    r = use0.apply(g, arguments);
    void pz0;
    if (key && had) { var used = r !== false || p.inv.indexOf(it) < 0 || (it.q || 0) < n0;
      if (!used && (k === 'leeches' || k === 'unihorn' || k === 'holysymbol' || k === 'garlic' || k === 'eucalyptus' || k === 'theriac') && g.woeList().some(function (q) { var top = D.WOE_CURES[key][q.def.kind]; return top && q.def.deg <= top; })) { used = true; if (d.cls === 'food') g.take(it); r = true; }
      if (used) { var n = cureBy(key); if (key === 'heal' && p.st.bleed) { g.cure('bleed'); g.log('The draught closes the wound.', '#a0e0a0'); } if (!n && key !== 'heal' && key !== 'water' && g.woeList().length) g.log('It does nothing for what you have.', '#c8c0a8'); } }
    else if (key === 'heal' && r !== false && p.st.bleed) { g.cure('bleed'); g.log('The draught closes the wound.', '#a0e0a0'); }
    return r; };
  var ca0 = g.cureAll; g.cureAll = function () { var r = ca0.apply(g, arguments); cureBy('healer', true); return r; };
  if (g.uncurse) { var uc0 = g.uncurse; g.uncurse = function () { var r = uc0.apply(g, arguments); cureBy('priest'); return r; }; }
  if (g.pray) { var pr0 = g.pray; g.pray = function () { var p = g.p, h0 = p.hp, l0 = p.luckV || 0, r = pr0.apply(g, arguments); if (r && p.woes && (p.hp > h0 || (p.luckV || 0) >= l0) && !(p.luckV < 0)) { var n = g.cureWoes({ curse: 3, disease: 1 }, true); if (n) g.log('Something heard you. What was laid on you is lifted.', '#ffd060'); } return r; }; }

  // ------------------------------------------------------------------ first aid: B
  var FIRE = /^(brazier|torch|campfire|forge|hearth|brandbrazier|candelabra|cookpot|oven)$/;
  g.fireNear = function () { var p = g.p, F = g.F; if (p.inv.some(function (it) { return it.lit || it.k === 'torch'; })) return 'your torch'; var pr = F.props.filter(function (q) { return FIRE.test(q.id) && !q.broken && g.dist(q, p) < 1.9; })[0]; if (pr) return 'the ' + (pr.id === 'brandbrazier' ? 'brazier' : pr.id);
    var sp = (g.spells || []).filter(function (s) { return /fire|flame|burn|ember/i.test((s.sk || '') + ' ' + (s.n || '') + ' ' + (s.school || '') + ' ' + (s.el || '')); })[0]; if (sp && p.fp >= W.cautery.focus) return 'spell'; return null; };
  g.cauterize = function () { var p = g.p, src = g.fireNear(), C = W.cautery; if (!p.st.bleed) { g.log('You have no wound to burn shut.'); return false; } if (!src) { g.log('You have no fire to burn the wound shut with.', '#ff9060'); return false; }
    return g.act('search', C.secs, function () { if (src === 'spell') p.fp = Math.max(0, p.fp - C.focus); g.cure('bleed'); var burned = 0; g.woeList().forEach(function (q) { if (q.def.kind === 'poison' && q.def.deg <= D.WOE_CURES.cautery.poison && q.s.t < C.fresh && g.liftWoe(q.id, true)) burned++; }); if (p.st.poison && p.st.poison.t > 0 && burned) g.cure('poison');
      g.hurtSelf(Math.max(1, p.d.maxHp * C.life), 'the cautery'); if (!g.run.over) { g.status(p, 'burn', C.burn[0], C.burn[1]); if (p.st.burn) p.st.burn.cautery = 1;   /* v0.46: it does not set off the powder in his pack (src/bombs.js) */ } g.log('You burn the wound shut with ' + (src === 'spell' ? 'a flame from your own hand' : src) + '.' + (burned ? ' The venom in it burns with it.' : ''), '#ffb060'); if (A.fx) A.fx('sizzle'); }); };
  /* the best you have */
  g.tend = function () { var p = g.p, it; if (p.act) return false; if (!p.st.bleed) { it = g.findItem('bandage'); if (it && p.hp < p.d.maxHp) return g.useItem(it); g.log('You have no wound that wants binding.'); return false; }
    if (g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.hostile(e) && g.dist(e, p) < 2.5; })) { g.log('Not with something on top of you.', '#ff9060'); return false; }
    it = g.findItem('bandage'); if (it) return g.useItem(it);
    it = g.findItem('rag'); if (it) return g.act('equip', W.rag, function () { g.take(it); g.cure('bleed'); g.log('You bind the wound with a rag.', '#a0e0a0'); });
    if (g.fireNear()) return g.cauterize();
    return g.act('equip', W.strip, function () { g.cure('bleed'); g.log('You tear a strip from what you wear and bind the wound. It takes a long time.', '#a0e0a0'); }); };
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed; if (g.p && !g.run.over && !g.overlay && !g.dialog && !g.choices && !g.shop && P.b) { P.b = false; g.tend(); } return kt0.apply(g, arguments); };
  if (g.startRest) { var sr0 = g.startRest; g.startRest = function () { if (g.p && g.p.st.bleed) { g.log('You are bleeding. Bind it first (B).', '#ff9060'); return false; } return sr0.apply(g, arguments); }; }
  var st0 = g.status; g.status = function (e, name, dur, val) { var had = e && e.isHero && e.st.bleed, r = st0.apply(g, arguments); if (e && e.isHero && name === 'bleed' && e.st.bleed && !had) { var b = e.st.bleed; b.v0 = Math.max(W.bleed.floor, b.v * W.bleed.rate); b.v = b.v0; b.t = 1e6; b.age = 0; b.seep = 0; g.log('You are bleeding. It will not stop by itself: B to bind it.', '#ff5040'); } else if (e && e.isHero && name === 'bleed' && e.st.bleed) { var b2 = e.st.bleed, nv = Math.max(W.bleed.floor, (val || 1) * W.bleed.rate); b2.t = 1e6; if (nv > (b2.v0 || 0)) b2.v0 = nv; b2.v = b2.v0; b2.age = 0; b2.seep = 0; } return r; };

  // ------------------------------------------------------------------ who lays them on you
  var CARRY = { poison: /spider|ooze|goblin|kobold|troglodyte|freak|tainted|dragon/, disease: /undead|beast|troglodyte|tainted|cromagnon/, curse: /demon|phantom|undead|elf|visitor/ }, IDR = { poison: /spider|slime|sludge|specimen|ooze|worm|serpent|cutpurse|smuggler|assassin|lurker|gobshaman/, disease: /rat|zombie|hound|dog|wolf|bat|thrall|risen|wretch|boar/, curse: /ghost|wraith|lich|shaman|mage|sorcer|inquisitor|succubus|incubus|vampire|shade|cultist|witch|demon/ };
  function carries(e, kind) { var d = e.def; return IDR[kind].test(e.id) || IDR[kind].test(d.eliteOf || '') || (kind !== 'curse' && CARRY[kind].test(d.tags || '')) || (kind === 'curse' && (d.ai === 'caster' || /demon|phantom/.test(d.tags || ''))); }
  function era(kind) { return W.eras[kind === 'poison' ? 0 : kind === 'disease' ? 1 : 2]; }
  /* which of a kind, by how far into its era the floor is: the worse the rarer */
  g.woePick = function (kind, tier) { var into = Math.max(0, Math.min(1, (tier - era(kind)) / 12)), wts = [0, 1, 2].map(function (i) { return W.deg[0][i] + (W.deg[1][i] - W.deg[0][i]) * into; }), r = g.rng() * (wts[0] + wts[1] + wts[2]), deg = r < wts[0] ? 1 : r < wts[0] + wts[1] ? 2 : 3, pool = IDS.filter(function (k) { return WO[k].kind === kind && WO[k].deg === deg; }); return pool[fl(g.rng() * pool.length)]; };
  g.woeFrom = function (e, melee) { if (g.plainFights) return false; var F = g.F, t = (F && F.tier) || 0, p = g.p, C = W.chance, el = e.elite && e.elite.r !== 'tainted' ? C.elite : 1, kinds = ['curse', 'disease', 'poison'], i;
    for (i = 0; i < kinds.length; i++) { var k = kinds[i]; if (t < era(k) || !carries(e, k)) continue; if (k === 'curse' && melee && e.def.ai === 'caster') continue; var ch = (k === 'curse' ? (melee ? C.curseMelee : C.curse) : C[k]) * (g.woeGuard ? g.woeGuard() : 1) * el * (k === 'disease' && p.st.bleed ? W.wound.disease : 1);
      if (g.rng() < ch) return g.afflict(g.woePick(k, t), e.n || e.def.n); } return false; };
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var p = g.p, h0 = p.hp, r = fs0.apply(g, arguments); if (e && !e.dead && !e.tame && !g.run.over && p.hp < h0) g.woeFrom(e, true); return r; };
  /* a spell that lands */
  var hurt1 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p, h0 = p ? p.hp : 0, r = hurt1.apply(g, arguments); if (p && src && typeof src === 'object' && src.def && !src.dead && !g.run.over && p.hp < h0 && (dt === 'magic' || dt === 'dark' || dt === 'holy') && g.dist(src, p) > 2.2) g.woeFrom(src, false); return r; };

  // ------------------------------------------------------------------ shown
  var ht0 = g.hudTags; g.hudTags = function (tags) { var r = ht0 ? ht0.apply(g, arguments) : undefined, p = g.p; if (!p) return r; if (p.st.bleed) tags.push([p.st.bleed.seep ? 'SEEPING (B)' : 'BLEEDING (B)', '#ff5040']);
    if (p.woes) g.woeList().forEach(function (q) { var left = q.def.dur ? Math.max(0, Math.ceil(q.def.dur - q.s.t)) : 0; tags.push([q.def.n.toUpperCase().replace(/^(THE|CURSE OF) /, '') + (q.def.doom || (q.def.kind === 'curse' && left <= 30) ? ' ' + left + 's' : ''), D.WOE_KIND[q.def.kind].col]); }); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
