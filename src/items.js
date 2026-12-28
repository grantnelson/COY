/* CRIMES OF YORE — items.js: the Identification System, NetHack-style and then twisted.
   Potions, scrolls, wands, rings, amulets, spellbooks, runes and gems have appearances shuffled every run.
   Every item is blessed, uncursed or cursed (unknown until identified, or dropped on an altar).
   Cursed gear cannot be taken off. Everything you do with an item takes time; time only runs while you act. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game = COY.game || {};
  var HIDDEN = { potion: 1, scroll: 1, wand: 1, ring: 1, amulet: 1, book: 1, rune: 1, gem: 1 };

  COY.lookSeed = COY.lookSeed || function () { return (Math.floor(Math.random() * 4294967296) ^ (Date.now() & 0xffffffff)) >>> 0; };
  g.initItems = function (run) {
    // What an unidentified thing looks like is dealt afresh for every run from a seed of its own, never shown and nothing to do with the world seed:
    // the same world twice has the same rooms but not the same potion colours. Within a run it never changes.
    if (run.lookSeed === undefined) run.lookSeed = run.cfg && run.cfg.lookSeed !== undefined ? run.cfg.lookSeed : COY.lookSeed();
    var rng = COY.RNG(COY.hashStr('looks' + run.lookSeed)), k, byCls = {};
    run.app = {}; run.known = {}; run.called = {};
    for (k in D.ITEMS) { if (D.ITEMS[k].plain) continue; var c = D.ITEMS[k].cls; (byCls[c] = byCls[c] || []).push(k); }   /* v0.26: a plain band or chain is what it looks like, and takes no hidden look */
    var pl = rng.shuffle(D.LOOKS.potion.slice()); byCls.potion.forEach(function (id, i) { run.app[id] = { n: pl[i][0] + ' potion', col: pl[i][1] }; });
    var usedLab = {}; byCls.scroll.forEach(function (id) { var lab, t = 0; do { var s = []; for (var i = 0, n = rng.int(2, 3); i < n; i++) s.push(rng.pick(D.SYL) + (rng.chance(0.5) ? rng.pick(D.SYL) : '')); lab = s.join(' '); } while (usedLab[lab] && t++ < 50); usedLab[lab] = 1; run.app[id] = { n: 'scroll labeled ' + lab }; });
    ['wand', 'ring', 'amulet', 'book', 'rune'].forEach(function (cls) { var l = rng.shuffle(D.LOOKS[cls].slice()); byCls[cls].forEach(function (id, i) { run.app[id] = { n: l[i % l.length] + (i >= l.length ? ' ' + ['second', 'third'][Math.floor(i / l.length) - 1] : '') + ' ' + (cls === 'book' ? 'spellbook' : cls === 'rune' ? 'runestone' : cls) }; }); });
    byCls.gem.forEach(function (id) { run.app[id] = { n: D.ITEMS[id].look + ' gem' }; });
    run.known.water = true;
  };
  g.mkItem = function (k, o) {
    var def = D.ITEMS[k], rng = g.rng, it = { k: k, q: 1, buc: 0, bknown: false, ench: 0, id: false }, r = rng();
    if (!def) { def = D.ITEMS.bread; it.k = 'bread'; }
    if (def.stack) it.q = rng.int(def.stack[0], def.stack[1]);
    if (def.cls !== 'key' && def.cls !== 'gem' && def.cls !== 'ammo') it.buc = r < 0.12 ? -1 : r > 0.9 ? 1 : 0;
    if (def.bad && rng.chance(0.3)) it.buc = -1;
    if (def.cls === 'weapon' || def.cls === 'armor') { if (it.buc < 0) it.ench = -rng.int(1, 3); else if (rng.chance(0.14)) it.ench = rng.int(1, 2) + (rng.chance(0.15) ? 1 : 0); }
    if (def.cls === 'ring' && (k === 'r_prot' || k === 'r_might')) it.ench = it.buc < 0 ? -rng.int(1, 2) : rng.int(1, 2);
    if (def.cls === 'wand') it.charges = rng.int(3, 8);
    if (def.fuel) it.fuel = def.fuel;
    if (def.cls === 'key' || def.cls === 'ammo' || def.cls === 'food' && k !== 'mushroom') { it.bknown = true; it.id = true; }
    if (o) for (var q in o) it[q] = o[q];
    return it;
  };
  g.randItem = function (cls, tierAdd) {
    var rng = g.rng, tier = (g.area ? g.area.tier : 0) + 2 + (tierAdd || 0), k;
    if (cls && cls.charAt(0) === '=') return g.mkItem(cls.substr(1));
    if (cls === '?potion') cls = 'potion';
    if (!cls) { var cl = []; for (k in D.CLASS_W) cl.push(k); cls = rng.weighted(cl, function (c) { return D.CLASS_W[c]; }); }
    var lk = g.luckyTier ? g.luckyTier(cls) : 0, here = tier - 2; tier += lk;   /* v0.26: now and then, a find from deeper down */
    var pool = []; for (k in D.ITEMS) { var d = D.ITEMS[k]; if (d.cls === cls && d.p > 0 && (d.tier || 0) <= tier) pool.push(d); }
    if (lk) { var deep = pool.filter(function (d) { return (d.tier || 0) > here + 2 && d.base; }); if (deep.length) pool = deep; }   /* v0.28: a lucky find really is from deeper: before, the shallow things still crowded it out */
    if (!pool.length) return g.mkItem('bread');
    var top = 0; pool.forEach(function (d) { top = Math.max(top, d.tier || 0); }); var eff = Math.min(tier, top + 2);
    return g.mkItem(rng.weighted(pool, function (d) { return g.lootWeight ? g.lootWeight(d, eff) : d.p; }).id);   /* v0.26: weighed by where it belongs and how near its depth */
  };
  g.isKnown = function (it) { return !HIDDEN[D.ITEMS[it.k].cls] || !!g.run.known[it.k]; };
  g.itemName = function (it, plain) {
    var def = D.ITEMS[it.k], known = g.isKnown(it), n, cls = def.cls, s = '';
    if (known) n = cls === 'potion' ? 'potion of ' + def.n : cls === 'scroll' ? 'scroll of ' + def.n : cls === 'wand' ? 'wand of ' + def.n : cls === 'ring' ? 'ring of ' + def.n : cls === 'amulet' ? 'amulet of ' + def.n : def.n;
    else n = g.run.app[it.k].n;
    if (it.q > 1) { s = it.q + ' '; n = n.replace(/^(potion|scroll|loaf|piece)\b/, '$1s').replace(/^(\w+ )(potion|gem)$/, '$1$2s'); if (!/s\b/.test(n.split(' ')[0]) && !/(potions|scrolls|gems)/.test(n)) n += 's'; }
    if (it.bknown && cls !== 'key' && cls !== 'gem' && cls !== 'ammo' && cls !== 'food' && cls !== 'junk') s += (it.buc > 0 ? 'blessed ' : it.buc < 0 ? 'cursed ' : 'uncursed ');
    if ((it.burnt || it.corr) && g.wearWords) s += g.wearWords(it);   // damage shows on the thing itself, known or not
    if (it.id && (cls === 'weapon' || cls === 'armor' || it.ench)) s += (it.ench >= 0 ? '+' : '') + it.ench + ' ';
    n = s + n;
    if (it.id && cls === 'wand') n += ' (' + it.charges + ')';
    if (it.poisoned) n += ' [venomed]';
    if (it.lit) n += ' (lit)';
    if (!plain) { var slot = g.slotOf(it); if (slot) n += slot === 'weapon' ? ' (wielded)' : slot === 'offhand' && def.slot !== 'shield' ? ' (in hand)' : ' (worn)'; }
    return n;
  };
  g.identify = function (it) { g.run.known[it.k] = true; it.id = true; it.bknown = true; };
  g.identifyClass = function (cls) { g.p.inv.forEach(function (it) { if (D.ITEMS[it.k].cls === cls) g.identify(it); }); };
  g.identifyAll = function () { g.p.inv.forEach(g.identify); };
  g.learn = function (it) { if (!g.run.known[it.k]) { g.run.known[it.k] = true; var d = D.ITEMS[it.k]; if (HIDDEN[d.cls]) g.log('That was ' + g.itemName({ k: it.k, q: 1 }, true) + '.', '#a0d0ff'); } };
  g.findItem = function (k) { for (var i = 0; i < g.p.inv.length; i++) if (g.p.inv[i].k === k) return g.p.inv[i]; return null; };
  g.slotOf = function (it) { for (var s in g.p.eq) if (g.p.eq[s] === it) return s; return null; };
  g.weight = function () { var w = 0; g.p.inv.forEach(function (it) { var iw = D.ITEMS[it.k].w; w += (iw === undefined ? 1 : iw) * (it.q >= 1 ? it.q : 1); }); return w; };
  g.give = function (x, quiet) {
    var it = typeof x === 'string' ? g.mkItem(x) : x, p = g.p, def = D.ITEMS[it.k], i;
    if (!it) return null;
    /* v0.60: keys of one kind go on one ring. Three cell keys were three places in the pack */
    if (def.stack || def.cls === 'potion' || def.cls === 'scroll' || def.cls === 'food' || def.cls === 'gem' || def.cls === 'key') for (i = 0; i < p.inv.length; i++) { var o = p.inv[i]; if (o.k === it.k && o.buc === it.buc && !!o.bknown === !!it.bknown && !o.lit && !g.slotOf(o) && !o.poisoned === !it.poisoned) { o.q += it.q; if (!quiet) g.log('You have ' + g.itemName(o) + '.', '#e0c070'); return o; } }
    if (p.inv.length >= 30) { g.dropAt(it, p.x, p.y); g.log('Your pack is full. ' + g.itemName(it) + ' falls to the floor.', '#ff9060'); return it; }
    p.inv.push(it); if (!quiet) g.log('You now have ' + g.itemName(it) + '.', '#e0c070'); return it;
  };
  g.take = function (it, n) { if (!it) return; it.q -= (n || 1); if (it.q <= 0) { var s = g.slotOf(it); if (s) g.p.eq[s] = null; var i = g.p.inv.indexOf(it); if (i >= 0) g.p.inv.splice(i, 1); g.recalc(); } };
  g.dropAt = function (it, x, y) { var F = g.F, t = 0, nx, ny; do { nx = x + (Math.random() - 0.5) * 0.8; ny = y + (Math.random() - 0.5) * 0.8; } while (F.solid(Math.floor(nx), Math.floor(ny)) && t++ < 12); if (t > 12) { nx = x; ny = y; } F.items.push({ it: it, x: nx, y: ny }); };
  g.revealAround = function (x, y, r) { var F = g.F, i, j; for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) { var tx = Math.floor(x) + i, ty = Math.floor(y) + j; if (tx >= 0 && ty >= 0 && tx < F.n && ty < F.n && i * i + j * j <= r * r) F.seen[ty * F.n + tx] = 1; } F.fogDirty = true; };
  g.price = function (base, kind) {
    var m = 1 - g.skill('dealing') * 0.035 - (g.wearing('finecoat') ? 0.05 : 0);
    if (g.p.neg.gender === 1) m += 0.2;                                // the law: women are charged more (Gender)
    if (kind === 'crook' && g.flag('racketeer')) m -= 0.3;
    return Math.max(1, Math.round(base * COY.clamp(m, 0.45, 1.4) * (1 + (g.area ? g.area.tier : 0) * 0.02)));
  };
  g.baseCost = function (it) { var d = D.ITEMS[it.k]; return Math.max(1, Math.round(d.cost * (1 + Math.max(0, it.ench || 0) * 0.4) * (d.cls === 'wand' ? 0.4 + (it.charges || 0) * 0.12 : 1))); };
  g.sellPrice = function (it) { var d = D.ITEMS[it.k]; return Math.max(1, Math.round(g.baseCost(it) * 0.4 * (1 + g.skill('dealing') * 0.05) * (g.flag('dealer') && d.cls === 'potion' ? 1.5 : 1))); };
  g.openShop = function (n, classes, count, sellMul, buyMul) {
    if (!n.stock) { n.stock = []; for (var i = 0; i < count; i++) { var it = g.randItem(classes ? g.rng.pick(classes) : null, 2); if (buyMul && buyMul < 1 && g.rng() < 0.3) it.buc = -1; n.stock.push(it); } if (count > 0 && (!classes || classes.indexOf('weapon') >= 0)) { var arw = g.mkItem('arrow', { buc: 0 }); arw.buc = 0; n.stock.push(arw); }   /* anyone who trades in arms or in everything has plain arrows */ if (g.skill('eccentricity') > 0 && g.rng() < g.skill('eccentricity') * 0.08) n.stock.push(g.randItem(g.rng.pick(['wand', 'ring', 'amulet']), 6)); }
    g.shop = { npc: n, sellMul: sellMul || 1, buyMul: buyMul || 1 }; g.dialog = null;
  };
  g.buy = function (i) { var sh = g.shop, it = sh.npc.stock[i], c = g.price(g.baseCost(it) * sh.buyMul); if (g.p.gold < c) return false; g.p.gold -= c; sh.npc.stock.splice(i, 1); g.give(it); g.train('dealing', 4 + c / 20); if (D.ITEMS[it.k].cost >= 100 || !g.isKnown(it)) g.train('eccentricity', 8); COY.audio.sfx('pickup'); return true; };
  g.sell = function (it) { var c = Math.round(g.sellPrice(it) * g.shop.sellMul); if (g.slotOf(it)) return false; if (g.stuck && g.stuck(it, 'sell')) return false; g.p.gold += c; g.train('dealing', 3 + c / 25); var one = g.mkItem(it.k, { q: 1, buc: it.buc, ench: it.ench, bknown: it.bknown, id: it.id, charges: it.charges }); g.take(it); g.shop.npc.stock.push(one); COY.audio.sfx('pickup'); return true; };

  // ------------------------------------------------------------------ wearing and wielding
  g.wearing = function (k) { for (var s in g.p.eq) if (g.p.eq[s] && g.p.eq[s].k === k) return g.p.eq[s]; return null; };
  /* v0.53: which hand a ring goes on. The hand that was asked for (g.equipWant, set by the pack screen when a ring is dropped on one); else the empty one; else, with both ringed,
     the one worn longer. A cursed ring on that hand shows itself, and the other hand is used: it was always the second hand that was tried, so one cursed ring there stopped every other ring. */
  function ringSlot(p) { var want = g.equipWant; if (want === 'ring1' || want === 'ring2') return want; if (!p.eq.ring1) return 'ring1'; if (!p.eq.ring2) return 'ring2';
    var s = p.ringNew === 'ring1' ? 'ring2' : 'ring1', o = s === 'ring1' ? 'ring2' : 'ring1'; if (p.eq[s].buc < 0 && p.eq[o].buc >= 0) { p.eq[s].bknown = true; g.log('Your ' + g.itemName(p.eq[s], true) + ' is cursed and will not come off. The other hand, then.', '#ff9060'); return o; } return s; }
  g.equip = function (it) {
    var p = g.p, def = D.ITEMS[it.k], cur = g.slotOf(it), slot;
    if (cur) { if (it.buc < 0 && (def.cls !== 'tool')) { it.bknown = true; g.log('You cannot remove the ' + g.itemName(it, true) + '. It is cursed!', '#ff9060'); return false; } p.eq[cur] = null; if (it.lit) it.lit = false; g.log('You remove the ' + g.itemName(it, true) + '.'); g.recalc(); return true; }
    if (def.cls === 'weapon' || it.k === 'rod' || it.k === 'legendrod') slot = 'weapon'; else if (def.cls === 'armor') slot = def.slot === 'shield' ? 'offhand' : def.slot; else if (def.cls === 'ring') slot = ringSlot(p); else if (def.cls === 'amulet') slot = 'amulet'; else if (def.light) slot = 'offhand'; else return false;
    var old = p.eq[slot];
    if (old) { if (old.buc < 0) { old.bknown = true; g.log('Your ' + g.itemName(old, true) + ' is cursed and will not come off!', '#ff9060'); return false; } old.lit = false; g.log('You ' + (slot === 'weapon' || slot === 'offhand' ? 'put away' : 'take off') + ' the ' + g.itemName(old, true) + '.');   /* v0.53: what comes off to make room is said. It went without a word, and a third ring quietly took the place of the second */ }
    if (slot === 'offhand' && p.eq.weapon && D.ITEMS[p.eq.weapon.k].two) { g.log('Both your hands are full.', '#ff9060'); return false; }
    if (slot === 'weapon' && def.two && p.eq.offhand) { if (p.eq.offhand.buc < 0) { p.eq.offhand.bknown = true; g.log('You cannot free your other hand.', '#ff9060'); return false; } g.log('It takes both hands. You put away the ' + g.itemName(p.eq.offhand, true) + '.'); p.eq.offhand.lit = false; p.eq.offhand = null; }
    if (it.q > 1 && !def.stack) { it.q--; it = g.mkItem(it.k, { q: 1, buc: it.buc, bknown: it.bknown, id: it.id, ench: it.ench, fuel: it.fuel }); p.inv.push(it); }
    p.eq[slot] = it; if (def.light) it.lit = true; if (def.cls === 'ring') p.ringNew = slot;
    if (it.buc < 0) { it.bknown = true; g.log('The ' + g.itemName(it, true) + ' welds itself to you. Cursed!', '#ff9060'); }
    else g.log('You ' + (slot === 'weapon' ? 'wield' : def.light ? 'light and hold' : 'put on') + ' the ' + g.itemName(it, true) + '.', '#e0c070');
    if (def.cls === 'ring' || def.cls === 'amulet') g.ringLearn(it);
    g.recalc(); return true;
  };
  g.ringLearn = function (it) { var obvious = { r_levit: 1, r_might: 1, r_prot: 1, a_strangle: 1, r_tele: 0 }; if (obvious[it.k]) { g.learn(it); if (it.k === 'r_might' || it.k === 'r_prot') it.id = true; } };
  g.uncurse = function (all) { var n = 0, loose = D.CURSE ? D.CURSE.loose : 0; g.p.inv.forEach(function (it) { if (it.buc < 0 && (all || g.slotOf(it))) { it.buc = 0; it.bknown = true; n++; } });
    if (!all && loose) g.p.inv.filter(function (it) { return it.buc < 0; }).sort(function (a, b) { return (D.ITEMS[b.k].w || 0) * (b.q || 1) - (D.ITEMS[a.k].w || 0) * (a.q || 1); }).slice(0, loose).forEach(function (it) { it.buc = 0; it.bknown = true; n++; });   /* and the two heaviest cursed things you merely carry */ if (g.p.ball) { g.p.ball = false; n++; g.log('Your chain falls away.', '#a0e0a0'); } g.recalc(); return n; };
  g.curseOne = function () { var c = g.p.inv.filter(function (it) { return it.buc >= 0 && D.ITEMS[it.k].cls !== 'key'; }); if (c.length) { var it = g.rng.pick(c); it.buc = -1; g.log('A black flicker passes over your pack.', '#ff9060'); } };
  g.stealFrom = function () { var c = g.p.inv.filter(function (it) { return !g.slotOf(it) && D.ITEMS[it.k].cls !== 'key'; }); if (!c.length) return null; var it = g.rng.pick(c), nm = g.itemName(it, true); g.p.inv.splice(g.p.inv.indexOf(it), 1); return nm; };

  // ------------------------------------------------------------------ using things (each sets an action that takes time)
  g.useItem = function (it) {
    var def = D.ITEMS[it.k], p = g.p;
    if (p.st.sleep || p.st.stun || g.run.over) return false;
    switch (def.cls) {
      case 'potion': return g.act('quaff', 0.8, function () { g.quaff(it); });
      case 'scroll': if (p.st.blind) { g.log('You cannot read while blind.', '#ff9060'); return false; } return g.act('read', 1.2, function () { g.read(it); });
      case 'wand': return g.act('cast', 0.5, function () { g.zap(it); });
      case 'food': return g.act('eat', 1.6, function () { g.eat(it); });
      case 'book': case 'rune': if (p.st.blind) { g.log('You cannot study while blind.', '#ff9060'); return false; } return g.act('read', 4, function () { g.study(it); });
      case 'tool': return g.applyTool(it);
      case 'weapon': case 'armor': case 'ring': case 'amulet': return g.act('equip', def.slot === 'body' ? 2.5 : 0.6, function () { g.equip(it); });
    }
    return false;
  };
  g.quaff = function (it) {
    var p = g.p, k = it.k, b = it.buc, dur = (g.flag('addict') ? 1.5 : 1), bad = (g.flag('tolerance') ? 0.5 : 1); g.take(it); COY.audio.sfx('potion'); p.lastPotion = g.run.time;
    if (g.attrNeg('shaky') >= 2 && g.rng() < 0.12 * g.attrNeg('shaky')) { g.log('Your hands shake. Most of it goes down your front.', '#ff9060'); return; }
    switch (k) {
      case 'healing': g.heal(p.d.maxHp * (b > 0 ? 0.6 : b < 0 ? 0.25 : 0.45)); g.cure('blind'); g.log('You feel better.', '#a0e0a0'); break;
      case 'exheal': g.heal(p.d.maxHp * (b > 0 ? 1 : 0.75)); g.cure('blind'); g.cure('halluc'); g.cure('sick'); if (b > 0) { p.hpBonus += 3; g.recalc(); } g.log('You feel much better.', '#a0e0a0'); break;
      case 'speed': g.status(p, 'haste', 40 * dur * (b > 0 ? 1.5 : 1), 0.4); g.log('You are suddenly moving much faster.', '#a0e0a0'); break;
      case 'might': if (b < 0) { g.raise('str', -1); g.log('You feel weak.', '#ff9060'); } else { g.raise('str', b > 0 ? 2 : 1); g.log('You feel strong!', '#a0e0a0'); } break;
      case 'focusp': p.fp = Math.min(p.d.maxFp, p.fp + p.d.maxFp * (b > 0 ? 1 : 0.6)); g.cure('confuse'); g.log('Your mind clears.', '#a0e0a0'); break;
      case 'sight': g.status(p, 'sight', 120 * dur); g.cure('blind'); g.searchAround(12, true); g.log('You see what was hidden.', '#a0e0a0'); break;
      case 'invis': g.status(p, 'invis', 45 * dur); g.log('You cannot see your hands.', '#a0e0a0'); break;
      case 'levit': g.status(p, 'levit', 40 * dur); g.log('You float up off the floor.', '#a0e0a0'); break;
      case 'sickness': if (g.wearing('a_poison')) { g.log('It tastes foul. Your amulet grows warm.', '#c8c0a8'); break; } g.status(p, 'poison', 14 * bad, p.d.maxHp * 0.025); g.raise('str', b < 0 ? -1 : 0); g.log('Yecch! This is rotten.', '#ff9060'); break;
      case 'confuse': g.status(p, 'confuse', 30 * bad); g.log('Huh, what? Where am I?', '#ff9060'); break;
      case 'blind': g.status(p, 'blind', 40 * bad); g.log('A cloud of darkness falls upon you.', '#ff9060'); break;
      case 'halluc': g.status(p, 'halluc', 80 * bad); g.log('Oh wow! Everything looks so cosmic!', '#ff9060'); break;
      case 'sleep': if (g.wearing('r_free')) { g.log('You yawn.', '#c8c0a8'); break; } g.status(p, 'sleep', 12 * bad); g.log('You suddenly fall asleep!', '#ff9060'); break;
      case 'acid': g.hurtSelf(6 + g.rng.int(0, 8), 'a potion of acid'); g.log('It burns!', '#ff9060'); break;
      case 'booze': if (g.flag('drunkard')) { g.heal(p.d.maxHp * 0.3); p.nut += 60; g.log('That hits the spot.', '#a0e0a0'); } else { g.status(p, 'confuse', 14 * bad); p.nut += 60; g.log('Ooph! This tastes like liquid fire!', '#ffd060'); } break;
      case 'water': if (b > 0) { g.heal(8); g.cureAll(); g.log('This burns going down, in a good way. Holy water.', '#a0e0a0'); } else if (b < 0) { g.hurtSelf(6, 'unholy water'); g.log('This water is foul with malice.', '#ff9060'); } else g.log('It is water.', '#c8c0a8'); break;
      case 'oil': g.status(p, 'poison', 4, 2); g.log('That was lamp oil.', '#ff9060'); break;
      case 'venom': g.status(p, 'poison', 12 * bad, p.d.maxHp * 0.04); g.log('That was weapon venom. You fool.', '#ff9060'); break;
    }
    g.learn(it);
  };
  g.read = function (it) {
    var p = g.p, k = it.k, b = it.buc, A = g.area, e, i; COY.audio.sfx('cast');
    if ((g.flag('wildling') && g.rng() < 0.5) || g.rng() < g.attrNeg('moronic') * 0.14) { g.take(it); g.log('The letters crawl. You cannot make it out, and the scroll crumbles.', '#ff9060'); return; }
    g.take(it); g.exercise('int', 0.2);
    switch (k) {
      case 'identify': if (g.readIdentify) g.readIdentify(b, it); else g.identifyAll(); break;
      case 'enchwep': e = p.eq.weapon; if (!e) { g.log('Your hands twitch.'); break; } e.ench += b < 0 ? -1 : (b > 0 ? 2 : 1); if (b >= 0 && e.buc < 0) e.buc = 0; g.log('Your ' + g.itemName(e, true) + ' glows ' + (b < 0 ? 'black' : 'blue') + '.', '#a0d0ff'); break;
      case 'encharm': var ws = ['body', 'head', 'cloak', 'hands', 'feet', 'offhand'].map(function (s) { return p.eq[s]; }).filter(function (x) { return x && D.ITEMS[x.k].cls === 'armor'; }); if (!ws.length) { g.log('Your skin glows, then fades.'); break; } if (b >= 0 && g.wearOf) { var hurtW = ws.filter(function (x) { return g.wearOf(x) > 0; }); if (hurtW.length) ws = hurtW; }   // the scroll goes first to what is damaged
        e = g.rng.pick(ws); e.ench += b < 0 ? -1 : (b > 0 ? 2 : 1); if (b >= 0 && e.buc < 0) e.buc = 0; var mended = b >= 0 && g.mendOne ? g.mendOne(e) : 0; g.log('Your ' + g.itemName(e, true) + ' glows ' + (b < 0 ? 'black' : 'silver') + (mended ? ', and is whole again.' : '.'), '#a0d0ff'); break;
      case 'uncurse': i = g.uncurse(b > 0); g.log(i ? 'You feel as though someone is helping you.' : 'You feel as though you need help less than you thought.', '#a0d0ff'); break;
      case 'teleport': g.teleportHero(); break;
      case 'mapping': g.mapArea(); g.log('A map coalesces in your mind.', '#a0d0ff'); break;
      case 'fire': g.burstAt(p.x, p.y, 4, 8 + g.area.tier, 'fire'); if (b <= 0 && !g.wearing('r_fire')) g.hurtSelf(3 + g.rng.int(0, 4), 'a scroll of fire'); g.log('The scroll erupts in a tower of flame!', '#ffa040'); break;
      case 'light': g.revealAround(p.x, p.y, 14); g.status(p, 'glow', 180); g.log('A lit field surrounds you.', '#ffe090'); break;
      case 'scare': g.foesNear(12).forEach(function (f) { g.status(f, 'fear', 14); }); g.log('You hear maniacal laughter in the distance. Everything near you flees.', '#a0d0ff'); break;
      case 'summon': for (i = 0; i < (b < 0 ? 3 : 1); i++) { e = g.spawnFoe(g.rng.weighted(A.def.foes, function (f) { return f[1]; })[0], p.x, p.y + (g.rng.chance(0.5) ? 3 : -3) + i); e.aware = 2; } g.log('Something answers.', '#ff9060'); break;
      case 'destroy': e = p.eq.body || p.eq.head || p.eq.cloak; if (e) { g.log('Your ' + g.itemName(e, true) + ' crumbles and turns to dust!', '#ff9060'); p.eq[g.slotOf(e)] = null; p.inv.splice(p.inv.indexOf(e), 1); g.recalc(); } else g.log('Your skin itches.'); break;
      case 'amnesia': A.seen.fill(0); A.fogDirty = true; for (i in g.run.known) if (g.rng() < 0.3 && i !== 'amnesia') delete g.run.known[i]; g.log('Who was that Maud person anyway? You forget this place, and other things.', '#ff9060'); break;
      case 'golddet': i = 0; A.objs.forEach(function (o) { if (o.type === 'chest' && !o.open) { g.revealAround(o.x, o.y, 2); o.detected = true; i++; } }); A.items.forEach(function (o) { if (D.ITEMS[o.it.k].cls === 'gem') { g.revealAround(o.x, o.y, 1); i++; } }); g.log(i ? 'You feel materially rich: ' + i + ' hoards shine in your mind.' : 'You feel materially poor.', '#ffd060'); break;
      case 'taming': var fs = g.foesNear(b > 0 ? 6 : 3).filter(function (f) { return !f.def.boss; }); if (!fs.length) g.log('You feel charismatic, to nobody.'); fs.forEach(function (f) { g.tame(f); }); break;
      case 'genocide': e = g.foesNear(40).filter(function (f) { return !f.def.boss; })[0]; if (!e) { g.log('A thunderous voice asks whom. Nobody is near enough to name.'); break; } i = 0; g.foes.forEach(function (f) { if (f.id === e.id && !f.dead) { f.dead = true; i++; } }); g.run.genocided[e.id] = true; g.log('Wiped out: every ' + e.def.n + ' in the kingdom. (' + i + ' here.)', '#ff60ff'); break;
      case 'punish': p.ball = true; g.recalc(); g.log('You are being punished for your misbehaviour! A heavy iron ball is chained to your leg.', '#ff9060'); break;
      case 'charging': var wd = p.inv.filter(function (x) { return D.ITEMS[x.k].cls === 'wand'; }); if (wd.length) { e = g.rng.pick(wd); e.charges += b > 0 ? 8 : 4; g.log('Your ' + g.itemName(e, true) + ' hums.', '#a0d0ff'); } else { p.fp = p.d.maxFp; g.log('You feel charged up.', '#a0d0ff'); } break;
      case 'earth': g.burstAt(p.x, p.y, 3, 10 + g.area.tier, 'blunt'); if (b < 0) g.hurtSelf(6, 'a falling boulder'); g.log('The ceiling comes down around you!', '#c8a080'); g.shake(8); break;
    }
    g.learn(it);
  };
  g.zap = function (it) {
    var p = g.p, k = it.k, t = g.foesAhead(10), e = t[0], pw = 10 + g.area.tier * 1.2 + g.attr('int');
    if (it.charges <= 0) { g.log('You wrest nothing from the wand. It is spent.', '#ff9060'); if (g.rng() < 0.2) { g.take(it); g.log('The wand turns to dust.'); } return; }
    it.charges--; COY.audio.sfx('zap'); g.fx.push({ k: 'ray', x: p.x, y: p.y, x1: p.x + Math.cos(p.ang) * 10, y1: p.y + Math.sin(p.ang) * 10, c: { w_fire: '#ff7020', w_cold: '#80d0ff', w_lightning: '#f0f060', w_missile: '#c0a0ff' }[k] || '#ffffff', t: 0.25, T: 0.25 });
    var known = true;
    switch (k) {
      case 'w_strike': if (e) g.hit(e, pw * 1.2, 'blunt', { magic: 1 }); else known = false; break;
      case 'w_missile': if (e) g.hit(e, pw * 1.4, 'magic', { magic: 1 }); else known = false; break;
      case 'w_fire': t.forEach(function (f) { g.hit(f, pw * 1.3, 'fire', { magic: 1, burn: 5 }); }); break;
      case 'w_cold': t.forEach(function (f) { g.hit(f, pw * 1.2, 'frost', { magic: 1, slow: 6 }); }); break;
      case 'w_lightning': t.forEach(function (f) { g.hit(f, pw * 1.3, 'shock', { magic: 1, stun: 1 }); }); if (!p.st.blind && g.rng() < 0.3 && !g.wearing('a_reflect')) g.status(p, 'blind', 5); break;
      case 'w_sleep': if (!t.length) known = false; t.forEach(function (f) { if (!f.def.boss) g.status(f, 'sleep', 20); }); break;
      case 'w_slow': if (e) g.status(e, 'slow', 40); else known = false; break;
      case 'w_open': known = g.openAhead(); break;
      case 'w_tele': if (e && !e.def.boss) { var sp = g.area.randSpot(g.rng, 8); e.x = sp.x; e.y = sp.y; e.aware = 0; g.log('The ' + e.def.n + ' vanishes.'); } else known = false; break;
      case 'w_poly': if (e && !e.def.boss) g.polymorph(e); else known = false; break;
      case 'w_dig': known = g.digDown(); break;
      case 'w_nothing': known = false; break;
    }
    if (known) g.learn(it); else g.log('Nothing obvious happens.');
  };
  g.eat = function (it) {
    var p = g.p, d = D.ITEMS[it.k]; g.take(it); COY.audio.sfx('potion');
    if (g.wearing('a_strangle')) { g.log('You cannot swallow.', '#ff9060'); return; }
    p.nut = Math.min(2000, p.nut + d.nut);
    if (d.raw && g.rng() < 0.22 - g.attr('end') * 0.012 && !g.flag('wildling')) { g.status(p, 'poison', 10, p.d.maxHp * 0.02); g.log('Blecch! That was raw. Your gut turns.', '#ff9060'); }
    else if (it.k === 'goldcarp') { g.luck(2); g.heal(999); g.log('It tastes of good fortune.', '#ffd060'); }
    else if (it.k === 'mushroom') { var r = g.rng.int(0, 5); if (r === 0 && g.rng() < 0.4) r = 5;   /* v0.60: one mushroom in ten shows you things, not one in six */ if (r === 0) { g.status(p, 'halluc', 60); g.log('The walls begin to breathe.', '#ff9060'); } else if (r === 1) { g.heal(p.d.maxHp * 0.4); g.log('Earthy. Restorative.', '#a0e0a0'); } else if (r === 2) { g.status(p, 'poison', 10, p.d.maxHp * 0.03); g.log('That was a mistake.', '#ff9060'); } else if (r === 3) { g.status(p, 'sight', 60); g.searchAround(10, true); g.log('Your eyes open wider than eyes should.', '#a0e0a0'); } else g.log('It tastes of dirt.'); }
    else g.log(it.buc < 0 && g.rng() < 0.5 ? (g.status(p, 'poison', 6, 2), 'Ulch! That food was tainted.') : 'That ' + d.n + ' was delicious.', '#c8c0a8');
    g.exercise('end', 0.1);
  };
  g.study = function (it) {
    var p = g.p, d = D.ITEMS[it.k], need = d.cls === 'book' ? 3 + g.attrNeg('moronic') * 2 : 2;
    if (it.buc < 0 || g.attr('int') + g.attr('brn') * 0.5 + g.rng.int(0, 6) < need + 3) { g.take(it); g.status(p, d.cls === 'book' ? 'confuse' : 'stun', d.cls === 'book' ? 25 : 4); g.hurtSelf(4 + g.rng.int(0, 6), 'forbidden lore'); g.log(d.cls === 'book' ? 'These runes were just too much to comprehend. The book crumbles.' : 'The rune bites back and shatters.', '#ff9060'); g.learn(it); return; }
    g.learn(it); g.take(it);
    if (g.skill(d.sk) < 1) { g.setSkill(d.sk, 1); g.log('You have acquired the skill of ' + D.SKILLS[d.sk].n + '.', '#ffd060'); } else { g.train(d.sk, 80); g.log('You deepen your ' + D.SKILLS[d.sk].n + '.', '#ffd060'); }
    g.exercise('int', 1);
  };
  g.applyTool = function (it) {
    var p = g.p, k = it.k;
    switch (k) {
      case 'torch': case 'lantern': return g.act('equip', 0.5, function () { g.equip(it); });
      case 'bandage': return g.act('equip', 2.0, function () { g.take(it); g.heal(8 + g.attr('end')); g.cure('bleed'); g.log('You bind your wounds.', '#a0e0a0'); });
      case 'trapkit': return g.act('search', 3 - g.skill('trapping') * 0.2, function () { g.take(it); g.area.traps.push({ x: p.x, y: p.y, type: 'snare', found: true, mine: true }); g.train('trapping', 12); g.log('You set a trap here.', '#e0c070'); });
      case 'whetstone': return g.act('search', 3, function () { if (p.eq.weapon) { p.whet = 60; g.log('You put an edge on it. It will not last.', '#e0c070'); if (g.rng() < 0.15) g.take(it); } });
      case 'rod': case 'legendrod': if (g.slotOf(it) !== 'weapon') return g.act('equip', 0.6, function () { g.equip(it); }); return g.fish();
      case 'saddle': var m = g.nearestAlly(2, function (a) { return a.def.mount && !a.saddled; }); if (!m) { g.log('There is nothing here to saddle.'); return false; } return g.act('search', 3, function () { g.take(it); m.saddled = 1; g.log('You saddle ' + m.n + '. Press V to mount.', '#ffd060'); });
      case 'lockpick': case 'skeletonkey': return g.interact();
      case 'holysymbol': return g.act('cast', 1, function () { var n = 0; g.foesNear(6).forEach(function (f) { if (/undead|demon/.test(f.def.tags)) { g.status(f, 'fear', 10 + g.attr('fth')); n++; } }); g.train('divine', n * 4); g.log(n ? 'The unholy recoil from the symbol.' : 'You hold the symbol high. Nothing here fears it.', '#fff0a0'); });
    }
    g.log('You cannot think what to do with that.'); return false;
  };
  g.dip = function (it) { // venom onto a weapon / anything into holy water
    var p = g.p, w = p.eq.weapon;
    if (it.k === 'venom' && w) { g.take(it); w.poisoned = 12 + g.skill('poisoning') * 3; g.train('poisoning', 10); g.log('You coat your ' + g.itemName(w, true) + ' in venom.', '#80d040'); return true; }
    return false;
  };
  g.throwItem = function (it) {
    var p = g.p, d = D.ITEMS[it.k]; if (g.slotOf(it) && it.buc < 0) { it.bknown = true; g.log('It is stuck to your hand!', '#ff9060'); return false; } if (g.stuck && g.stuck(it, 'throw')) return false;
    return g.act('attack', 0.5, function () {
      var one = g.mkItem(it.k, { q: 1, buc: it.buc, ench: it.ench, bknown: it.bknown, id: it.id }); g.take(it); COY.audio.sfx('shoot');
      g.projs.push({ x: p.x + Math.cos(p.ang) * 0.5, y: p.y + Math.sin(p.ang) * 0.5, vx: Math.cos(p.ang) * 13, vy: Math.sin(p.ang) * 13, dmg: d.dmg ? (d.dmg[0] + d.dmg[1]) / 2 + g.attr('str') * 0.5 + (it.ench || 0) : 2, dt: d.dt || 'blunt', side: 'p', life: 1.0, col: '#e0e0e0', item: one, potion: d.cls === 'potion' ? it.k : null });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
