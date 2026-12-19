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
  function arm(e) { var w = null; (e.pack || []).forEach(function (it) { if (!w && D.FOE_WAND[it.k] && it.charges > 0) w = it; }); e.def0 = e.def0 || e.def;
    if (w) { e.wand = w; var d = Object.create(e.def0); d.ai = 'ranged'; d.pcol = D.FOE_WAND[w.k][1]; e.def = d; } else { e.wand = null; e.def = e.def0; } }
  g.giveFoe = function (e, it) { e.pack = e.pack || []; e.pack.push(it); if (D.ITEMS[it.k].cls === 'wand') arm(e); else if (D.ITEMS[it.k].cls === 'weapon' && D.ITEMS[it.k].dmg && !e.armed) { var d = D.ITEMS[it.k].dmg, av = (d[0] + d[1]) / 2 + (it.ench || 0), own = (e.def.dmg[0] + e.def.dmg[1]) / 2; if (av > own) { e.armed = 1; e.dmgMul = (e.dmgMul || 1) * Math.min(1.5, av / own); } } };
  var sf0 = g.spawnFoe;
  g.spawnFoe = function (id, x, y, o) { var e = sf0.apply(g, arguments); if (!e || e.dead || !g.run || !g.F) return e; o = o || {};
    if (g.smart(e.def) && !e.tame && !o.noWand && !g.noWands && g.F.id !== g.run.startFid) { var odds = D.WAND_ODDS[id] !== undefined ? D.WAND_ODDS[id] : D.WAND_ODDS.any; if (g.rng() < odds) { var k = g.rng.weighted(D.FOE_WANDS, function (q) { return q[1]; })[0], it = g.mkItem(k, {}); it.charges = g.rng.int(2, 5); g.giveFoe(e, it); } } return e; };
  // the zap: a ray, not a thing that flies, so it cannot be sidestepped; luck and quickness may still spoil the aim
  g.foeZap = function (e) { var p = g.p, w = e.wand, K = D.FOE_WAND[w.k], tier = g.F ? g.F.tier || 0 : 0, vis = see(e), nm = e.n || e.def.n, miss = g.rng() < 0.12 + g.attr('lck') * 0.01 + (p.moving ? 0.08 : 0);
    w.charges--; e.casts = (e.casts || 0) + 1; g.fx.push({ k: 'ray', x: e.x, y: e.y, x1: p.x, y1: p.y, c: K[1], t: 0.25, T: 0.25 }); A.sfx('cast'); if (A.fx) A.fx('hum');
    if (vis && !g.run.known[w.k]) { var look = g.itemName(w, true); g.run.known[w.k] = true; g.log('The ' + nm + ' levels a ' + look + ' at you. It is a wand of ' + K[0] + '.', '#ffb090'); } else if (vis) g.log('The ' + nm + ' zaps a wand of ' + K[0] + (miss ? ', and it goes wide.' : '!'), '#ffb090');
    if (!miss) { var dmg = (4 + tier * 1.2 + g.rng() * 4) * K[2] * D.WAND_FOE_DMG; if (K[2] > 0) g.hurt(dmg, 'Killed by a ' + nm + ' with a wand of ' + K[0], K[3]);
      if (w.k === 'w_fire') g.status(p, 'burn', 4, 1.5 + tier * 0.2); if (w.k === 'w_cold') g.status(p, 'slow', 4); if (w.k === 'w_strike' || w.k === 'w_lightning') g.status(p, 'stun', 0.4); if (w.k === 'w_slow') g.status(p, 'slow', 8);
      if (w.k === 'w_sleep') { if (g.rng() < 0.35 + g.attr('end') * 0.03) g.text(p, 'you shake it off', '#a0ffc0'); else { g.status(p, 'stun', 2.2); g.text(p, 'asleep', '#a0ffc0'); } } }
    if (w.charges <= 0) { arm(e); if (vis) g.log('The ' + nm + '\u2019s wand is spent.', '#a8a0b0'); } };
  var fs0 = g.foeStrike; g.foeStrike = function (e) { if (e.wand && e.wand.charges > 0 && !e.tame) return g.foeZap(e); return fs0.apply(g, arguments); };
  var kill0 = g.kill; g.kill = function (e) { var r = kill0.apply(g, arguments); if (e && e.pack && e.pack.length && !e.gone) { e.pack.forEach(function (it) { g.dropAt(it, e.x, e.y); }); e.pack = []; } return r; };
  // stooping for things
  var up0 = g.update, acc = 0;
  (COY.saveHooks = COY.saveHooks || {}).wits = { get: function () { return acc; }, set: function (v) { acc = v || 0; } };
  g.update = function (dt) { var r = up0.apply(g, arguments), F = g.F, p = g.p; if (!F || !p || !g.run || g.run.over || !g.running) return r; acc += dt || 0; var tick = acc >= 0.25; if (tick) acc = 0;
    g.foes.forEach(function (e) { if (e.dead || e.tame || e.st.sleep || e.st.stun || !g.smart(e.def0 || e.def) || (e.pack && e.pack.length >= 3)) return; var dp = g.dist(e, p), best = null, bd = 6;
      if (e.loot0 === undefined) e.loot0 = 1;
      for (var i = 0; i < F.items.length; i++) { var q = F.items[i], it = q.it, d = D.ITEMS[it.k]; if (!d || it.shop || it.owner || d.cls === 'key' || q.held) continue; var dd = Math.hypot(q.x - e.x, q.y - e.y); if (dd < bd) { bd = dd; best = q; } }
      if (!best) return;
      if (bd < 0.75) { if (!tick) return; F.items.splice(F.items.indexOf(best), 1); g.giveFoe(e, best.it); if (see(e)) { g.log('The ' + (e.n || e.def.n) + ' stoops and takes the ' + g.itemName(best.it, true) + '.', '#ffb090'); g.text(e, 'takes it', '#ffb090'); } return; }
      // walk to it only when not busy with you: unaware, or the thing is a wand or a weapon and you are not in reach
      var want = e.aware < 2 || (dp > 2.5 && /wand|weapon/.test(D.ITEMS[best.it.k].cls) && bd < 4); if (!want || e.wind > 0 || !F.los(e.x, e.y, best.x, best.y)) return;
      var sp = (e.def.spd || 3) * 0.55 * (dt || 0), nx = e.x + (best.x - e.x) / bd * sp, ny = e.y + (best.y - e.y) / bd * sp; if (F.free(nx, ny, 0.28)) { e.x = nx; e.y = ny; e.ang = Math.atan2(best.y - e.y, best.x - e.x); e.act = 'walk'; e.moving = true; } }); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
