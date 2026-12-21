/* Crimes of Yore: what is known, and what is cursed (v0.13.4).

   Nothing you find tells you what it is. A potion is a colour, a scroll is its label, a sword keeps its enchantment and its
   blessing or curse to itself, and anything with a name of its own is "an unidentified rare long sword" until something names it.
   What names things:
     - a scroll of identify, which now asks WHICH thing (one; two if the scroll is blessed; a cursed one picks for you);
     - using it: drinking, reading, zapping, or watching a creature zap the same wand at you;
     - familiarity: thirty blows landed with a weapon, thirty blows taken in a piece of armour;
     - the price a keeper asks (identify is the only scroll that sells for 20), or a keeper paid to put names to things;
     - trying to put a cursed thing down.
   A cursed thing does not leave you. Worn, it will not come off (as before). Carried, it cannot be dropped, thrown or sold,
   until the curse is lifted: a scroll of remove curse (everything worn and the two heaviest things carried; blessed, everything),
   an enchant scroll on the thing itself, holy water, a priest, a prayer that is heard, or a rinse in a well if you are lucky.
   A cursed potion can still be drunk and a cursed scroll read, which is one way to be rid of it. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;

  D.CURSE = { loose: 2 };                                    // an uncursed remove curse also frees this many carried things
  D.IDENT = { picks: [1, 1, 2], all: 0.2, weapon: 30, armor: 30 };   // things named by a cursed / plain / blessed scroll; a blessed one names everything this often; blows to know a weapon; blows taken to know armour

  // ---- scroll tiers: weights and prices
  (D.SCROLL_TIERS || []).forEach(function (T) {
    var ids = T.ids || Object.keys(D.ITEMS).filter(function (k) { return D.ITEMS[k].cls === 'scroll' && D.ITEMS[k].skillScroll; });
    ids.forEach(function (k) { var d = D.ITEMS[k]; if (!d) return; d.p = T.w; d.rarity = T.n; if (T.cost) d.cost = T.cost; if (T.costs && T.costs[k]) d.cost = T.costs[k]; });
  });
  D.scrollOdds = function () { var tot = 0, out = {}, k; for (k in D.ITEMS) if (D.ITEMS[k].cls === 'scroll') tot += D.ITEMS[k].p || 0; for (k in D.ITEMS) if (D.ITEMS[k].cls === 'scroll') out[k] = (D.ITEMS[k].p || 0) / tot; return out; };

  // ---- what is known about one thing
  var PLAIN = { key: 1, gem: 1, ammo: 1, food: 1 };          // never blessed or cursed in a way that matters
  g.fullyKnown = function (it) { var d = D.ITEMS[it.k]; return g.isKnown(it) && !it.unid && (it.bknown || !!PLAIN[d.cls]) && (it.id || !(d.cls === 'weapon' || d.cls === 'armor' || it.ench)); };
  g.obscure = function (it) { if (!it) return it; var d = D.ITEMS[it.k]; if (d.cls === 'key' || d.cls === 'ammo' || (d.cls === 'food' && it.k !== 'mushroom')) return it; it.id = false; it.bknown = false; if (it.rar) it.unid = 1; return it; };
  // everything the world hands out comes unnamed: the floor, a chest, a corpse, a keeper's shelf, a gift
  var ri0 = g.randItem; g.randItem = function () { return g.obscure(ri0.apply(g, arguments)); };

  // ---- the scroll of identify asks which
  function nameIt(x) { g.identify(x); g.log('It is ' + g.itemName(x) + '.', '#a0d0ff'); if (g.recalc) g.recalc(); }
  g.readIdentify = function (b, scroll) {
    var p = g.p, run = g.run, un = p.inv.filter(function (x) { return x !== scroll && !g.fullyKnown(x); });
    if (!un.length) { g.log('The scroll has nothing to tell you. You know what you carry.', '#a0d0ff'); return; }
    if (b > 0 && g.rng() < D.IDENT.all) { g.identifyAll(); g.log('Everything in your pack is known to you.', '#a0d0ff'); return; }
    if (b < 0) { g.log('The words crawl. The scroll chooses for you.', '#ff9060'); nameIt(un[g.rng.int(0, un.length - 1)]); return; }
    run.idPick = Math.min(un.length, D.IDENT.picks[b > 0 ? 2 : 1]); run.idOpen = 0;
    g.log('The scroll waits to be told what to name.' + (run.idPick > 1 ? ' It will name ' + run.idPick + ' things.' : ''), '#a0d0ff');
  };
  function tickPick() {
    var run = g.run, p = g.p, un = p.inv.filter(function (x) { return !g.fullyKnown(x); });
    if (!un.length) { run.idPick = 0; run.idOpen = 0; return; }
    if (!run.idOpen) { run.idOpen = 1; g.overlay = 'inv'; g.invSel = null; return; }
    if (g.overlay !== 'inv') { while (run.idPick > 0 && un.length) { nameIt(un.splice(g.rng.int(0, un.length - 1), 1)[0]); run.idPick--; } run.idPick = 0; run.idOpen = 0; return; }   // the pack was shut: the scroll names what it likes
    var s = g.invSel; if (s && p.inv.indexOf(s) >= 0 && !g.fullyKnown(s)) { nameIt(s); run.idPick--; if (run.idPick <= 0 || un.length <= 1) { run.idPick = 0; run.idOpen = 0; } }
  }
  var up0 = g.update; g.update = function () { var r = up0.apply(g, arguments), run = g.run; if (run && run.idPick > 0 && !run.over && g.p) tickPick(); return r; };

  // ---- familiarity: use a thing long enough and you know it
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) {
    var h0 = e ? e.hp : 0, r = hit0.apply(g, arguments), p = g.p, w = p && p.eq.weapon;
    if (w && e && e.hp < h0 && !(o && (o.ally || o.magic)) && !g.fullyKnown(w)) { w.fam = (w.fam || 0) + 1; if (w.fam >= D.IDENT.weapon) { g.identify(w); g.log('You have the measure of it now: ' + g.itemName(w) + '.', '#a0d0ff'); if (g.recalc) g.recalc(); } }
    return r; };
  var hurt0 = g.hurt; g.hurt = function (dmg, src) {
    var r = hurt0.apply(g, arguments), p = g.p;
    if (r && src && src.def && p) ['body', 'head', 'cloak', 'hands', 'feet', 'offhand'].forEach(function (s) { var a = p.eq[s]; if (!a || D.ITEMS[a.k].cls !== 'armor' || g.fullyKnown(a)) return; a.fam = (a.fam || 0) + 1; if (a.fam >= D.IDENT.armor) { g.identify(a); g.log('You know this ' + D.ITEMS[a.k].n + ' now, the hard way: ' + g.itemName(a) + '.', '#a0d0ff'); if (g.recalc) g.recalc(); } });
    return r; };

  // ---- a cursed thing does not leave you
  var SAY = { drop: ['You try to put down the ', '. It will not leave your hand. It is cursed!'], 'throw': ['You draw back to throw the ', '. Your fingers will not open. It is cursed!'], sell: ['The keeper will not touch the ', '. "Cursed. Take it away."'] };
  /* v0.26: what is only carried can be put down, left or thrown, cursed or not; the curse binds once a thing is worn or wielded. Keepers still will not buy it. */
  g.stuck = function (it, how) { if (!it || it.buc >= 0 || how === 'drop') return false; it.bknown = true; var m = SAY[how] || SAY.drop; g.log(m[0] + g.itemName(it, true) + m[1], '#ff9060'); if (COY.audio && COY.audio.sfx) COY.audio.sfx('deny'); return true; };
  g.cursedCarried = function () { return g.p.inv.filter(function (it) { return it.buc < 0; }); };

  // holy water: poured over the worst curse you carry, it lifts it. With nothing cursed, it is drunk as before.
  var use0 = g.useItem; g.useItem = function (it) {
    if (it && it.k === 'water' && it.buc > 0 && it.bknown) { var p = g.p, cz = p.inv.filter(function (x) { return x.buc < 0 && x !== it; }).sort(function (a, b) { return (g.slotOf(b) ? 1 : 0) - (g.slotOf(a) ? 1 : 0); });
      if (cz.length) { var t = cz[0]; g.take(it); t.buc = 0; t.bknown = true; g.log('You pour the holy water over the ' + g.itemName(t, true) + '. Something dark runs off it and is gone.', '#a0e0a0'); g.recalc(); return true; } }
    return use0.apply(g, arguments); };

  // ---- one scroll of identify lies somewhere on the floor you wake on, unnamed like every other scroll
  var start0 = g.start; g.start = function () {
    var r = start0.apply(g, arguments);
    try { var s = null, p = g.p, F = g.F; for (var t = 0; t < 400 && !s; t++) { var q = g.spotNear(9, 26); if (q && F.free(q.x, q.y, 0.4) && !(F.inWater && F.inWater(q.x, q.y))) s = q; }
      if (s) { var sc = g.mkItem('identify', { buc: 0 }); sc.buc = 0; sc.q = 1; g.dropAt(sc, s.x, s.y); g.run.idScrollAt = { x: s.x, y: s.y }; } } catch (e) { COY.arcanaError = e; }
    return r; };
})(typeof window !== 'undefined' ? window : globalThis);
