/* CRIMES OF YORE — poison where poison is kept (v0.40).
   Venom for a blade came from two places: a vial among the loot now and then, and the Widow, who laces a blade with one of four
   venoms for a price. A gaol and a torturer's rooms are where such things are actually kept. So:

   1. The four venoms can be carried. Each is a vial you draw a blade through: crippling, numbing, festering, deadly. They do what the
      Widow's lacing does, for fewer blows (D.POISON.blows against her D.LACE.blows).
   2. Furniture holds them. When a cabinet, a shelf, a torturer's bench or anything else that holds things is first opened there is a
      chance of a vial in it: plain venom most often, a named venom less, and now and then the antivenom a careful poisoner keeps by
      him. The chance depends on the place (the torturers' floors most, then the laboratories, the back streets, the cells) and on
      the piece of furniture (a rack of vials far more than a crate).
   3. Three things a poisoner works at can be used, once each: a still (a named vial), a jar with a toad in it (your blade, numbed, on
      the spot) and an alembic (plain venom, or the cure).

     D.POISON             the numbers
     g.poisonChance(pr)   the chance that this piece of furniture, here, has a vial in it
     g.poisonRoll()       one such find
     g.coatBlade(kind, blows)   put a venom on the weapon in hand */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, fl = Math.floor;
  var PO = D.POISON = {
    blows: 10, toad: 8,
    vials: { crippling: { cost: 30, w: 12, col: [124, 170, 60] }, numbing: { cost: 36, w: 9, col: [90, 150, 176] }, festering: { cost: 48, w: 6, col: [156, 122, 50] }, deadly: { cost: 90, w: 3, col: [116, 34, 124] } },
    mix: [['venom', 55], ['named', 30], ['antivenom', 15]],
    place: [[/^(torture|closet)/, 0.06], [/^lab/, 0.02], [/^(alley|shanty)/, 0.04], [/^cellar/, 0.018], [/^cells/, 0.025], [/^(temple|encamp|street|market)/, 0.03]], elsewhere: 0.008,
    furn: { vialrack: 6, jarshelf: 3, jarrack: 3, pillchest: 3, mortartable: 3, tooltable: 2.5, instrumenttray: 2.5, contraband: 2, toolrack: 1.5, embalmtable: 1.5, cabinet: 1.5, cabinetopen: 1.5, shelf: 1.2, footlocker: 1, strongbox: 1, table: 0.7, crate: 0.5, barrel: 0.5, sacks: 0.5, weaponrack: 0.3, keyrack: 0.3, armorstand: 0.3, wardrobe: 0.3, bookshelf: 0.2, scrollrack: 0.2, chainedbooks: 0.2 }, otherFurn: 0.6,
    rooms: /^(question|brandroom|execution|theatre|stillroom|poisonpantry|apothecary|specimen)$/, roomMul: 2, cap: 0.6
  };
  var NAMES = { crippling: 'what it bites is slowed', numbing: 'what it bites hits a fifth weaker', festering: 'what it bites bleeds, and does not mend', deadly: 'what it bites is poisoned twice over' };
  Object.keys(PO.vials).forEach(function (k) { var v = PO.vials[k], id = 'ven_' + k; if (D.ITEMS[id]) return; D.ITEMS[id] = { id: id, k: id, cls: 'tool', n: 'vial of ' + k + ' venom', venom: k, vcol: v.col, cost: v.cost, p: 0, w: 0.2, stack: [1, 1], d: 'Draw a blade through it: ' + NAMES[k] + ', for ' + PO.blows + ' blows.' }; });
  var start0 = g.start; g.start = function () { var r = start0.apply(g, arguments); if (g.run && g.run.known) Object.keys(PO.vials).forEach(function (k) { g.run.known['ven_' + k] = true; }); return r; };

  // ------------------------------------------------------------------ on the blade
  g.coatBlade = function (kind, blows, said) { var p = g.p, w = p && p.eq.weapon; if (!w) { g.log('You have no weapon in hand to put it on.', '#ff9060'); return false; }
    w.poisoned = Math.max(w.venom === kind ? w.poisoned || 0 : 0, blows + g.skill('poisoning') * 2); w.venom = kind; w.venomSaid = 1; g.train('poisoning', 10); if (A.sfx) A.sfx('potion');
    g.log(said || ('You draw your ' + g.itemName(w, true).replace(/ \[venomed\]$/, '') + ' through it. ' + (D.VENOMS && D.VENOMS[kind] ? D.VENOMS[kind].charAt(0).toUpperCase() + D.VENOMS[kind].slice(1) : kind) + '.'), '#80d040'); return true; };
  var use0 = g.useItem; g.useItem = function (it) { var d = it && D.ITEMS[it.k]; if (!d || !d.venom) return use0.apply(g, arguments); var p = g.p; if (p.st.sleep || p.st.stun || g.run.over) return false;
    if (!p.eq.weapon) { g.log('You have no weapon in hand to put it on.', '#ff9060'); return false; }
    return g.act('search', 1.0, function () { if (p.inv.indexOf(it) < 0 || !p.eq.weapon) return; g.take(it); g.coatBlade(d.venom, PO.blows); }); };
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.venom) return d.d; return ci0 ? ci0.apply(g, arguments) : null; };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { var d = it && D.ITEMS[it.k]; return d && d.venom ? 'Coat blade' : vb0.apply(g, arguments); };

  // ------------------------------------------------------------------ in the furniture
  g.poisonChance = function (pr) { var F = g.F; if (!pr || !F) return 0; var a = String(F.area || F.id || '').split('#')[0].replace(/^.*@/, ''), c = PO.elsewhere, i; for (i = 0; i < PO.place.length; i++) if (PO.place[i][0].test(a)) { c = PO.place[i][1]; break; }
    var f = PO.furn[pr.id]; if (f === undefined) { if (!(D.THINGS.holds[pr.id] || (D.INSIDE && D.INSIDE.view[pr.id]))) return 0;   /* furniture, not a chalk circle or a heap that happens to have something lying in it */ f = PO.otherFurn; } return Math.min(PO.cap, c * f * (PO.rooms.test(pr.room || '') ? PO.roomMul : 1)); };
  function weighted(list) { var tot = 0, i; for (i = 0; i < list.length; i++) tot += list[i][1]; var x = g.rng() * tot; for (i = 0; i < list.length; i++) { x -= list[i][1]; if (x <= 0) return list[i][0]; } return list[list.length - 1][0]; }
  function named() { return 'ven_' + weighted(Object.keys(PO.vials).map(function (k) { return [k, PO.vials[k].w]; })); }
  g.poisonRoll = function (what) { var k = what || weighted(PO.mix); if (k === 'named') k = named(); var it = g.mkItem(k, {}); if (g.obscure && !D.ITEMS[k].venom && k !== 'antivenom') g.obscure(it); return it; };
  var so0 = g.stashOf; if (so0) g.stashOf = function (pr) { var first = pr && !pr.stash && !pr.poisonSeen, st = so0.apply(g, arguments);
    if (first && st && pr.stash === st) { pr.poisonSeen = 1; try { var c = g.poisonChance(pr); if (c > 0 && g.rng() < c && st.length < (D.THINGS.cap || 12)) st.push(g.poisonRoll()); } catch (e) { COY.poisonError = COY.poisonError || e; } } return st; };

  // ------------------------------------------------------------------ what a poisoner works at
  var ACTS = D.ROOM_ACTS, once = function (pr) { return !pr.used; };
  function act(t, fn) { return g.act('search', t, fn); }
  if (ACTS) {
    if (!ACTS.poisonstill) ACTS.poisonstill = ['Draw off what the still has made', function (pr) { return act(2, function () { pr.used = 1; var it = g.poisonRoll('named'); g.give(it, true); g.train('poisoning', 6); g.log('A thimbleful has gathered in the receiver. You stopper it: ' + g.itemName(it) + '.', '#80d040'); }); }, once];
    if (!ACTS.toadjar) ACTS.toadjar = ['Draw your blade across the toad', function (pr) { if (!g.p.eq.weapon) { g.log('You have no weapon in hand to put it on.', '#ff9060'); return true; } return act(1.5, function () { pr.used = 1; g.coatBlade('numbing', PO.toad, 'The toad does not enjoy it. Your blade comes away slick: numbing venom, what it bites hits a fifth weaker.'); }); }, once];
    if (!ACTS.alembic) ACTS.alembic = ['Take what is in the alembic', function (pr) { return act(1.5, function () { pr.used = 1; var it = g.poisonRoll(g.rng() < 0.55 ? 'venom' : 'antivenom'); g.give(it, true); g.log('Something has been left to cool in it. You pour it off into a vial: ' + g.itemName(it) + '.', '#80d040'); }); }, once];
  }
})(typeof window !== 'undefined' ? window : globalThis);
