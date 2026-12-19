/* Crimes of Yore: fire and venom ruin what you wear. After NetHack's erosion.
   Fire (flame vents, lava, warding runes, fire spells and wands, a brazier you blunder into, and simply being alight) can set you burning and
   burns armour: burnt, charred, thoroughly charred. Poison (venom, darts, poisoned bites) corrodes it: corroded, very corroded, thoroughly corroded.
   Each step costs that piece one point of armour, never more than the piece gives. A piece already ruined may lose enchantment instead.
   Cloth, leather and wood burn readily and metal hardly at all; metal corrodes readily and cloth and leather less. Blessed things resist half the time.
   A smith mends it for coin, and a scroll of enchant armour makes whole the piece it touches. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  D.WEAR = { fire: 0.2, poison: 0.06, acid: 0.12, burning: 0.05, ignite: 0.35, gap: 1.0, max: 3, metalFire: 0.3, softPoison: 0.4, blessed: 0.5, ruinEnch: 0.1, enchFloor: -3, mend: 35 };
  D.WEAR_WORDS = { burnt: ['', 'burnt ', 'charred ', 'thoroughly charred '], corr: ['', 'corroded ', 'very corroded ', 'thoroughly corroded '] };
  D.METAL = { chain: 1, plate: 1, warplate: 1, chainharness: 1, helm: 1, gauntlets: 1, ironboots: 1, kite: 1, buckler: 1 };
  D.PROOF = { hazard: 1 };                       // the laboratory's hazard suit was made for exactly this
  D.FIRE_PROPS = /^(brazier|campfire|forge|oven)$/;
  var W = D.WEAR;
  g.wearOf = function (it) { return it ? (it.burnt || 0) + (it.corr || 0) : 0; };
  g.wearLoss = function (it) { var d = it && D.ITEMS[it.k]; return d && d.cls === 'armor' ? Math.min(d.ac || 0, g.wearOf(it)) : 0; };   // armour points lost
  g.wearWords = function (it) { return D.WEAR_WORDS.burnt[it.burnt || 0] + D.WEAR_WORDS.corr[it.corr || 0]; };
  function worn() { var p = g.p, out = []; g.SLOTS.forEach(function (s) { var it = p.eq[s]; if (it && D.ITEMS[it.k].cls === 'armor' && out.indexOf(it) < 0) out.push(it); }); return out; }
  g.wornArmor = worn;
  // one piece of what you wear is tested. kind: 'burnt' or 'corr'. Returns the piece if it was harmed.
  g.erode = function (kind, force, acid) { var p = g.p, ws = worn(), st = g.run.wear = g.run.wear || { fire: 0, poison: 0, steps: 0, ench: 0 }; st[kind === 'burnt' ? 'fire' : 'poison']++;
    if (!ws.length) return null; var it = ws[Math.floor(g.rng() * ws.length)], metal = !!D.METAL[it.k], fire = kind === 'burnt', nm;
    if (D.PROOF[it.k]) return null;
    if (!force) { if (g.rng() >= (acid ? W.acid : fire ? W.fire : W.poison)) return null; if (fire && metal && g.rng() >= W.metalFire) return null; if (!fire && !metal && !acid && g.rng() >= W.softPoison) return null;   // acid eats leather as gladly as iron
      if (it.buc > 0 && g.rng() < W.blessed) { g.log('Your ' + g.itemName(it, true) + (fire ? ' smoulders, and is somehow unharmed.' : ' hisses, and is somehow unharmed.'), '#a0d0ff'); it.bknown = true; return null; } }
    nm = g.itemName(it, true);
    if ((it[kind] || 0) >= W.max) { if (g.rng() < W.ruinEnch && (it.ench || 0) > W.enchFloor) { it.ench = (it.ench || 0) - 1; st.ench++; g.recalc(); g.log('Your ' + nm + ' can take no more. It is weaker for it.', '#ff9060'); return it; } return null; }
    it[kind] = (it[kind] || 0) + 1; st.steps++; g.recalc(); if (g.syncLook) g.syncLook();
    g.log('Your ' + nm + (fire ? [' is burnt.', ' is charred.', ' is charred through.'] : [' corrodes.', ' corrodes further.', ' is eaten through.'])[it[kind] - 1], '#ff9060'); g.text(p, fire ? 'burnt' : 'corroded', '#ff9060'); if (A.fx) A.fx(fire ? 'sizzle' : 'hiss');
    return it; };
  var lastF = -9, lastP = -9;
  g.fireTouch = function (chance) { var p = g.p; if (!p || !g.run || g.run.over || g.ghost) return null; if (g.wearing('r_fire')) return null; if (g.run.time - lastF < W.gap) return null; lastF = g.run.time; return chance !== undefined && g.rng() >= chance / W.fire ? null : g.erode('burnt'); };
  g.poisonTouch = function () { var p = g.p; if (!p || !g.run || g.run.over || g.ghost) return null; if (g.wearing('a_poison')) return null; if (g.run.time - lastP < W.gap) return null; lastP = g.run.time; return g.erode('corr'); };
  var hurt0 = g.hurt;
  g.hurt = function (dmg, src, dt) { var p = g.p, h0 = p ? p.hp : 0, r = hurt0.apply(g, arguments); if (!p || !g.run) return r; var took = p.hp < h0 || (g.god && g.wearSim);
    if (took && dt === 'fire') { g.fireTouch(); if (!p.st.burn && !g.run.over && !g.wearing('r_fire') && g.rng() < W.ignite) { g.status(p, 'burn', 3, 1 + (g.F ? g.F.tier || 0 : 0) * 0.2); g.log('You are on fire!', '#ff7030'); } }
    if (took && dt === 'poison') g.poisonTouch();
    return r; };
  var sta0 = g.status;
  g.status = function (e, name, dur, val) { var p = g.p, had = e === p && p && p.st[name], r = sta0.apply(g, arguments); if (e === p && p && g.run && p.st[name]) { if (name === 'burn' && !had) g.fireTouch(); if (name === 'poison') g.poisonTouch(); } return r; };
  var fs0 = g.foeStrike;
  g.foeStrike = function (e) { var p = g.p, v0 = p ? p.venom || 0 : 0, r = fs0.apply(g, arguments); if (p && (p.venom || 0) > v0) g.poisonTouch(); return r; };
  var st0 = g.start; g.start = function () { lastF = -9; lastP = -9; burnAcc = 0; propT = 0; return st0.apply(g, arguments); };
  // being alight keeps eating at it; and a fire you walk into burns
  var up0 = g.update, burnAcc = 0, propT = 0;
  (COY.saveHooks = COY.saveHooks || {}).wear = { get: function () { return [lastF, lastP, burnAcc, propT]; }, set: function (v) { v = v || [-9, -9, 0, 0]; lastF = v[0]; lastP = v[1]; burnAcc = v[2]; propT = v[3]; } };
  g.update = function (dt) { var r = up0.apply(g, arguments), p = g.p, F = g.F; if (!p || !F || !g.run || g.run.over || !g.running) return r; dt = dt || 0;
    if (p.st.burn) { burnAcc += dt; if (burnAcc >= 2) { burnAcc = 0; g.fireTouch(W.burning); } } else burnAcc = 0;
    propT -= dt; if (propT <= 0 && !g.ghost && !p.st.levit) { var K = COY.keys || {}, pushing = !p.path && (K.w || K.a || K.s || K.d || K.arrowup || K.arrowdown || K.arrowleft || K.arrowright);   // only your own steering: a clicked walk stops short of a fire and steps round one
      for (var i = 0; i < F.props.length; i++) { var q = F.props[i]; if (q.broken || q.out || !D.FIRE_PROPS.test(q.id)) continue; var dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), solid = COY.r3.PROP_SOLID[q.id];
        if (solid ? (d < 0.95 && pushing && Math.cos(Math.atan2(dy, dx) - p.ang) > 0.5) : (d < 0.34 && pushing)) { propT = 1.5; g.log(solid ? 'You blunder into the ' + q.id + '. It is hot.' : 'You walk through the fire.', '#ff7030'); g.hurt(3 + (F.tier || 0) * 0.4, 'Burned by a ' + q.id, 'fire'); if (!g.run.over && !p.st.burn && !g.wearing('r_fire')) g.status(p, 'burn', 3, 1 + (F.tier || 0) * 0.2); break; } } }
    return r; };
  // mending
  g.mendCost = function () { var n = 0; worn().forEach(function (it) { n += g.wearOf(it); }); return n * W.mend; };
  g.mendAll = function () { var n = 0; worn().forEach(function (it) { n += g.wearOf(it); delete it.burnt; delete it.corr; }); if (n) { g.recalc(); if (g.syncLook) g.syncLook(); } return n; };
  g.mendOne = function (it) { var n = g.wearOf(it); delete it.burnt; delete it.corr; if (n) g.recalc(); return n; };
  var ht0 = g.hudTags; g.hudTags = function (tags) { var r = ht0 ? ht0.apply(g, arguments) : undefined, n = 0; if (g.p) worn().forEach(function (it) { n += g.wearLoss(it); }); if (n) tags.push(['ARMOUR WORN -' + n, '#ff9060']); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
