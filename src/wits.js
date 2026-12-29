/* Crimes of Yore: creatures with wits use them. Anything that thinks (men, goblins, kobolds, orcs, dwarves and their like) will stoop for what lies
   on the floor and carry it off, and now and then one comes with a wand of its own and knows which end to point. A wand in a creature's hand has
   charges like any other: it spends them on you, the wand falls where the creature does, and what is left in it is yours. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  D.WAND_ODDS = { kobold: 0.14, koboldslinger: 0.1, gobshaman: 0.2, any: 0.03 };   // chance to come carrying a wand
  D.FOE_WANDS = [['w_missile', 6], ['w_strike', 2], ['w_fire', 2], ['w_cold', 2], ['w_lightning', 1], ['w_sleep', 2], ['w_slow', 2]];
  D.FOE_WAND = { w_missile: ['magic missile', '#c0a0ff', 1, 'magic'], w_strike: ['force', '#ffffff', 1.3, 'blunt'], w_fire: ['fire', '#ff8030', 1.1, 'fire'], w_cold: ['cold', '#80d0ff', 0.9, 'frost'], w_lightning: ['lightning', '#f0f060', 1.35, 'shock'], w_sleep: ['sleep', '#a0ffc0', 0, 'magic'], w_slow: ['slowness', '#c0c0a0', 0, 'magic'] };
  D.WAND_FOE_DMG = 1;
  var SMART = /human|guard|goblin|dwarf|elf|orc|gnome|roman|kobold|troglodyte|cromagnon/, DULL = /undead|construct|ooze|phantom|beast|shop|vendor|neutral|pet|visitor|plant|dragon/;
  g.smart = function (def) { return !!def && def.rig === 'human' && SMART.test(def.tags || '') && !DULL.test(def.tags || '') && !def.boss; };
  function see(e) { return g.p && g.canSee(e) && g.dist(e, g.p) < 12; }
  // what a thinking creature fights with: a charged wand if it has one, else a bow while the arrows last, else its hands
  D.ARMED = { earlyTier: 2, early: [0.07, 0.03], late: [0.06, 0.03], arrows: [5, 9], bowDmg: 0.85 };   // up to this stage of the road: chance of a bow, chance of a wand of magic missile; after it; arrows carried; a foe's arrow against its blow
  function arm(e) { var w = null, bow = null, am = null; (e.pack || []).forEach(function (it) { if (!w && D.FOE_WAND[it.k] && it.charges > 0) w = it; if (!bow && D.ITEMS[it.k].ranged) bow = it; }); if (bow) (e.pack || []).forEach(function (it) { if (it.k === D.ITEMS[bow.k].ranged && it.q > 0) am = it; });
    e.def0 = e.def0 || e.def; e.wand = w; e.bow = !w && bow && am ? bow : null; e.ammo = e.bow ? am : null; var d;
    if (w) { d = sheet(e.def0); d.ai = 'ranged'; d.pcol = D.FOE_WAND[w.k][1]; e.def = d; }
    else if (e.bow) { d = sheet(e.def0); d.ai = 'ranged'; d.pcol = '#e8d8a0'; d.dmg = [Math.max(2, Math.round(e.def0.dmg[0] * D.ARMED.bowDmg)), Math.max(5, Math.round(e.def0.dmg[1] * D.ARMED.bowDmg))]; e.def = d; }
    else e.def = e.def0;
    e.n = String(e.n || e.def0.n).replace(/ with a wand$| archer$/, '') + (w ? ' with a wand' : e.bow ? ' archer' : '');
    // what it fights with is what it is seen to hold (v0.13.4: archers were drawn with their clubs)
    var show = w ? 'wand' : e.bow ? (SHAPES[e.bow.k] ? e.bow.k : 'bow') : e.heldW || null, R3 = COY.r3;
    if (R3 && R3.foeModelArmed && e.def0.rig === 'human' && e.model) { var col = w ? D.FOE_WAND[w.k][1] : null, rgb = col ? [parseInt(col.substr(1, 2), 16), parseInt(col.substr(3, 2), 16), parseInt(col.substr(5, 2), 16)] : null; e.model = show ? R3.foeModelArmed(e.id, e.fx, show, rgb) : R3.foeModel(e.id, e.fx); e.shown = show || e.def0.P.weapon || null; } }
  var SHAPES = { gutknife: 1, dagger: 1, shortsword: 1, gladius: 1, longsword: 1, scimitar: 1, greatsword: 1, cleaver: 1, club: 1, mace: 1, shockbaton: 1, warhammer: 1, axe: 1, greataxe: 1, pickaxe: 1, spear: 1, halberd: 1, trident: 1, scythe: 1, staff: 1, skullstaff: 1, bow: 1, crossbow: 1 };
  /* v0.58: a sheet built on a creature's own sheet. On one of the game's own (D.FOES) it is built as before; on a sheet that is itself a copy (a named creature's, a kept one's)
     it is a plain copy, because a save can only store an object whose parent it knows, and it lost such creatures' sheets. */
  function sheet(base) { if (base && D.FOES[base.id] === base) return Object.create(base); var o = {}, k; for (k in base) o[k] = base[k]; return o; }
  D.sheetOn = sheet;
  g.armFoe = arm;
  g.giveFoe = function (e, it) { e.pack = e.pack || []; e.pack.push(it); if (D.ITEMS[it.k].cls === 'wand' || D.ITEMS[it.k].ranged || D.ITEMS[it.k].cls === 'ammo') arm(e); else if (D.ITEMS[it.k].cls === 'weapon' && D.ITEMS[it.k].dmg && !e.armed) { var d = D.ITEMS[it.k].dmg, av = (d[0] + d[1]) / 2 + (it.ench || 0), own = (e.def.dmg[0] + e.def.dmg[1]) / 2; if (av > own) { e.armed = 1; e.dmgMul = (e.dmgMul || 1) * Math.min(1.5, av / own); if (SHAPES[it.k]) { e.heldW = it.k; arm(e); } } } };
  var sf0 = g.spawnFoe;
  g.spawnFoe = function (id, x, y, o) { var e = sf0.apply(g, arguments); if (!e || e.dead || !g.run || !g.F) return e; o = o || {};
    if (g.smart(e.def) && !e.tame && !o.noWand && !g.noWands && !e.def.asIs) {   /* v0.57: asIs: a creature that is what it carries (a taskmaster and his whip) is handed nothing else */ var tier = g.F.tier || 0, early = tier <= D.ARMED.earlyTier, od = early ? D.ARMED.early : D.ARMED.late, own = D.WAND_ODDS[id], wandP = Math.max(od[1], own !== undefined ? own : D.WAND_ODDS.any), r = g.rng(), it;
      if (r < wandP) { var k = early ? 'w_missile' : g.rng.weighted(D.FOE_WANDS, function (q) { return q[1]; })[0]; it = g.mkItem(k, {}); it.charges = early ? g.rng.int(2, 3) : g.rng.int(2, 5); g.giveFoe(e, it); }
      else if (r < wandP + od[0] && e.def.ai === 'melee') { it = g.mkItem('bow', { buc: 0 }); it.buc = 0; it.ench = 0; var ar = g.mkItem('arrow', {}); ar.q = g.rng.int(D.ARMED.arrows[0], D.ARMED.arrows[1]); g.giveFoe(e, it); g.giveFoe(e, ar); } } return e; };
  // the zap: a ray, not a thing that flies, so it cannot be sidestepped; luck and quickness may still spoil the aim
  g.foeZap = function (e) { var p = g.p, w = e.wand, K = D.FOE_WAND[w.k], tier = g.F ? g.F.tier || 0 : 0, vis = see(e), nm = e.n || e.def.n, miss = g.rng() < 0.12 + g.attr('lck') * 0.01 + (p.moving ? 0.08 : 0);
    w.charges--; e.casts = (e.casts || 0) + 1; g.fx.push({ k: 'ray', x: e.x, y: e.y, x1: p.x, y1: p.y, c: K[1], t: 0.25, T: 0.25 }); A.sfx('cast'); if (A.fx) A.fx('hum');
    if (vis && !g.run.known[w.k]) { var look = g.itemName(w, true); g.run.known[w.k] = true; g.log('The ' + nm + ' levels a ' + look + ' at you. It is a wand of ' + K[0] + '.', '#ffb090'); } else if (vis) g.log('The ' + nm + ' zaps a wand of ' + K[0] + (miss ? ', and it goes wide.' : '!'), '#ffb090');
    if (!miss) { var dmg = (4 + tier * 1.2 + g.rng() * 4) * K[2] * D.WAND_FOE_DMG * (g.specialMul ? g.specialMul(e) : 1); if (K[2] > 0) g.hurt(dmg, 'Killed by a ' + String(nm).replace(/ with a wand$/, '') + ' with a wand of ' + K[0], K[3]);
      if (w.k === 'w_fire') g.status(p, 'burn', 4, 1.5 + tier * 0.2); if (w.k === 'w_cold') g.status(p, 'slow', 4); if (w.k === 'w_strike' || w.k === 'w_lightning') g.status(p, 'stun', 0.4); if (w.k === 'w_slow') g.status(p, 'slow', 8);
      if (w.k === 'w_sleep') { if (g.rng() < 0.35 + g.attr('end') * 0.03) g.text(p, 'you shake it off', '#a0ffc0'); else { g.status(p, 'stun', 2.2); g.text(p, 'asleep', '#a0ffc0'); } } }
    if (w.charges <= 0) { arm(e); if (vis) g.log('The ' + nm + '\u2019s wand is spent.', '#a8a0b0'); } };
  var fs0 = g.foeStrike; g.foeStrike = function (e) { if (e.wand && e.wand.charges > 0 && !e.tame && e.tgtA && !e.tgtA.dead) { var Ta = e.tgtA, Kw = D.FOE_WAND[e.wand.k], dz = (4 + (g.F ? g.F.tier || 0 : 0) * 1.2 + g.rng() * 4) * Kw[2] * D.WAND_FOE_DMG; e.wand.charges--; g.fx.push({ k: 'ray', x: e.x, y: e.y, x1: Ta.x, y1: Ta.y, c: Kw[1], t: 0.25, T: 0.25 }); A.sfx('cast'); if (dz > 0) { Ta.hp -= dz; Ta.flashT = 0.15; g.text(Ta, Math.round(dz), '#ffb060'); if (Ta.hp <= 0) g.allyDown(Ta); } if (e.wand.charges <= 0) arm(e); return; }
    if (e.wand && e.wand.charges > 0 && !e.tame) return g.foeZap(e);
    if (e.bow && e.ammo && e.ammo.q > 0 && !e.tame) { var n0 = g.projs.length, r = fs0.apply(g, arguments); if (g.projs.length > n0) { g.projs[g.projs.length - 1].ammo = 'arrow'; e.ammo.q--; if (!e.shotSeen && see(e)) { e.shotSeen = 1; g.log('The ' + e.def0.n + ' has a bow. Arrows fly straight: step out of the line.', '#ffb090'); } }
      if (e.ammo.q <= 0) { e.pack.splice(e.pack.indexOf(e.ammo), 1); arm(e); if (see(e)) g.log('The ' + e.def0.n + ' is out of arrows, and comes on.', '#a8a0b0'); } return r; }
    return fs0.apply(g, arguments); };
  // spit: some things that fight tooth and claw can also hawk something foul across a room. It flies slowly, and can be stepped around.
  D.SPIT = { slime: ['acid', '#a0e060', 0.6, 4.5, 4.5, 'acid'], sludge: ['acid', '#90c040', 0.6, 4.5, 4, 'acid'], ooze: ['acid', '#70d090', 0.65, 5, 4, 'acid'], caveworm: ['acid', '#c0d060', 0.7, 5.5, 3.5, 'acid'], specimen: ['bile', '#b0c020', 0.6, 5, 4, 'poison'], spider: ['venom', '#c060ff', 0.55, 5.5, 4, 'venom'], troglodyte: ['a gob of poison', '#80c060', 0.6, 5.5, 4.5, 'poison'], moatserpent: ['venom', '#c060ff', 0.7, 6, 3.5, 'venom'], drake: ['fire', '#ff8030', 0.8, 6.5, 3.5, 'fire'] };   // what, colour, share of its blow, range, seconds between, effect
  D.SPIT_SPEED = 6.5;
  g.spitLands = function (b) { var p = g.p, t = g.F ? g.F.tier || 0 : 0; if (b.spit === 'acid') { if (g.erode) g.erode('corr', false, true); } else if (b.spit === 'poison') { if (g.rng() < 0.5) g.status(p, 'poison', 6, 1 + t * 0.2); } else if (b.spit === 'venom') { p.venom = (p.venom || 0) + 1; g.status(p, 'poison', 6, 1 + t * 0.2); if (g.poisonTouch) g.poisonTouch(); } };
  g.foeSpit = function (e) { var p = g.p, S = D.SPIT[e.id], def = e.def0 || e.def, a = g.angTo(e, p), dmg = g.rng.int(def.dmg[0], def.dmg[1]) * e.dmgMul * S[2];
    g.projs.push({ x: e.x + Math.cos(a) * 0.6, y: e.y + Math.sin(a) * 0.6, vx: Math.cos(a) * D.SPIT_SPEED, vy: Math.sin(a) * D.SPIT_SPEED, dmg: dmg, dt: S[5] === 'fire' ? 'fire' : 'poison', side: 'e', life: S[3] / D.SPIT_SPEED + 0.25, col: S[1], glow: true, src: e, spit: S[5] }); e.spitCd = S[4] * (0.8 + g.rng() * 0.4); e.cd = Math.max(e.cd || 0, 0.7); e.ang = a; A.sfx('shoot');
    if (!g.run.spitSeen) g.run.spitSeen = {}; if (!g.run.spitSeen[e.id] && see(e)) { g.run.spitSeen[e.id] = 1; g.log('The ' + def.n + ' spits ' + S[0] + ' at you. It flies slowly: step aside.', '#ffb090'); } };
  // strike a creature from afar (an arrow, a thrown knife, a bolt of magic) while it is aiming a wand or a bow and, three times in four, the aim is spoiled: it must start again.
  // A sword does not do this: steel has to cross the room first, and then stand in front of the wand. That is the bow's answer to magic missile, and the reason to keep a knife to throw.
  D.SPOIL = [0.75, 1.6];
  var hitW = g.hit; g.hit = function (e, dmg, dt, o) { var h0 = e ? e.hp : 0, r = hitW.apply(g, arguments); if (e && !e.dead && (e.wand || e.bow) && e.hp < h0 && o && o.shot && !o.ally && g.rng() < D.SPOIL[0]) { if (e.wind > 0) e.wind = 0; e.cd = Math.max(e.cd || 0, D.SPOIL[1]); if (see(e) && !(e.spoilT > g.run.time - 4)) { e.spoilT = g.run.time; g.text(e, 'aim spoiled', '#c0e0a0'); } } return r; };
  var kill0 = g.kill; g.kill = function (e) { var r = kill0.apply(g, arguments); if (e && e.pack && e.pack.length && !e.gone) { e.pack.forEach(function (it) { g.dropAt(it, e.x, e.y); }); e.pack = []; } return r; };
  // stooping for things
  var up0 = g.update, acc = 0;
  (COY.saveHooks = COY.saveHooks || {}).wits = { get: function () { return acc; }, set: function (v) { acc = v || 0; } };
  g.update = function (dt) { var r = up0.apply(g, arguments), F = g.F, p = g.p; if (!F || !p || !g.run || g.run.over || !g.running) return r; acc += dt || 0; var tick = acc >= 0.25; if (tick) acc = 0;
    g.foes.forEach(function (e) { if (e.dead || e.tame || e.st.sleep || e.st.stun) return; if (D.SPIT[e.id]) { e.spitCd = (e.spitCd === undefined ? 1 + g.rng() * 2 : e.spitCd) - (dt || 0); var sd = g.dist(e, p); if (e.spitCd <= 0 && e.aware >= 2 && !(e.wind > 0) && sd > 2.2 && sd <= D.SPIT[e.id][3] && F.los(e.x, e.y, p.x, p.y) && g.hostile(e) && !g.ghost) g.foeSpit(e); }
      if (!g.smart(e.def0 || e.def) || (e.pack && e.pack.length >= 3)) return; var dp = g.dist(e, p), best = null, bd = 6;
      if (e.loot0 === undefined) e.loot0 = 1;
      for (var i = 0; i < F.items.length; i++) { var q = F.items[i], it = q.it, d = D.ITEMS[it.k]; if (!d || it.shop || it.owner || d.cls === 'key' || q.held) continue; var dd = Math.hypot(q.x - e.x, q.y - e.y); if (dd < bd) { bd = dd; best = q; } }
      if (!best) return;
      if (bd < 0.75) { if (!tick) return; F.items.splice(F.items.indexOf(best), 1); g.giveFoe(e, best.it); if (see(e)) { g.log('The ' + (e.n || e.def.n) + ' stoops and takes the ' + g.itemName(best.it, true) + '.', '#ffb090'); g.text(e, 'takes it', '#ffb090'); } return; }
      // walk to it only when not busy with you: unaware, or the thing is a wand or a weapon and you are not in reach
      var want = e.aware < 2 || (dp > 2.5 && /wand|weapon/.test(D.ITEMS[best.it.k].cls) && bd < 4); if (!want || e.wind > 0 || !F.los(e.x, e.y, best.x, best.y)) return;
      var sp = (e.def.spd || 3) * 0.55 * (dt || 0), nx = e.x + (best.x - e.x) / bd * sp, ny = e.y + (best.y - e.y) / bd * sp; if (F.free(nx, ny, 0.28)) { e.x = nx; e.y = ny; e.ang = Math.atan2(best.y - e.y, best.x - e.x); e.act = 'walk'; e.moving = true; } }); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
