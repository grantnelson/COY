/* CRIMES OF YORE: pack.js (v0.53). The pack, and what you wear.
   One screen: the body on the left (twelve places round the figure, and how he fares under it), what he carries in the middle
   (a grid he can arrange), and a card for the thing in hand on the right. Notes: notes/inventory.md.

   THE RULES (everything else here is drawing):
     g.slotsFor(it)        the places a thing can be worn: [] for what cannot be worn
     g.canEquip(it, slot)  { ok, why, swap, frees } with no side effects, from what the hero KNOWS (a curse not yet known is not a reason)
     g.equipTo(it, slot)   wear it THERE. g.equip (and everything that wraps it) is still the authority: this only chooses the place
     g.unequip(it)         take it off
     g.packUse(it)         the main thing to do with it, from the pack screen: wear, take off, or use
     g.packDrop(it, to)    what a drag ends in: { slot } | { cell } | { self } | { floor }
   TIME. The open pack stops the clock, and dressing used to shut it and take 0.6 s a piece (2.5 for body armour). Dressing is now
   done at once in the pack, and the time is OWED (p.dress): when the pack shuts, each place that is not as it was costs what it cost,
   and the hero pays it (an 'equip' action) before he does anything else. What is used (drunk, read, eaten) still shuts the pack and
   takes its time; if he is still busy, it waits its turn (p.packNext) instead of being silently refused. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, Art = COY.art, UI = COY.ui, g = COY.game, Tx = G.text, W = COY.W, H = COY.H;
  var PK = D.PACK = { cols: 6, rows: 6, cell: 44, gap: 3, slot: 40, pitch: 43, dress: { body: 2.5, piece: 0.6, light: 0.5 }, dbl: 380, drag: 4, say: 7000,
    doll: [['head', 'amulet'], ['eyes', 'cloak'], ['body', 'belt'], ['weapon', 'offhand'], ['hands', 'feet'], ['ring1', 'ring2']],
    names: { weapon: 'Right hand', offhand: 'Left hand', body: 'Body', head: 'Head', eyes: 'Eyes', cloak: 'Back', hands: 'Hands', feet: 'Feet', belt: 'Waist', ring1: 'Ring, right hand', ring2: 'Ring, left hand', amulet: 'Neck', wrists: 'Wrists', ankle: 'Ankle' },
    takes: { weapon: 'a weapon', offhand: 'a shield or a light', body: 'armour or clothes', head: 'a helm or a hat', eyes: 'glasses', cloak: 'a cloak', hands: 'gloves', feet: 'boots', belt: 'a belt', ring1: 'a ring', ring2: 'a ring', amulet: 'an amulet' } };
  var S = { press: null, drag: null, last: null, slotSel: null, snap: null, msg: null, flash: null, rects: null };   /* what the screen is doing: nothing here is saved */
  g.packUI = S;

  // ================================================================== the rules
  function def(it) { return it && D.ITEMS[it.k]; }
  function isLight(it) { var d = def(it); return !!(d && d.light); }
  g.slotsFor = function (it) { var d = def(it), out; if (!d) return [];
    if (d.cls === 'weapon' || it.k === 'rod' || it.k === 'legendrod') out = ['weapon']; else if (d.cls === 'armor') out = [d.slot === 'shield' ? 'offhand' : d.slot]; else if (d.cls === 'ring') out = ['ring1', 'ring2']; else if (d.cls === 'amulet') out = ['amulet']; else if (d.light) out = ['offhand']; else out = [];
    return out.filter(function (s) { return g.SLOTS.indexOf(s) >= 0; }); };
  g.slotName = function (s) { return PK.names[s] || s; };
  function no(why) { return { ok: false, why: why }; }
  g.canEquip = function (it, slot) { var p = g.p, d = def(it), cur = g.slotOf(it), old = p.eq[slot], frees = [];
    if (!d) return no('');
    if (d.iron) return no('The ' + d.n + ' is locked on. A cell key opens it.');
    if (g.slotsFor(it).indexOf(slot) < 0) return no(PK.takes[slot] ? 'That place takes ' + PK.takes[slot] + '.' : 'That does not go there.');
    if (cur === slot) return { ok: false, same: true, why: '' };
    if (cur && it.bknown && it.buc < 0) return no('It is cursed and will not come off.');
    if (d.cls === 'armor' && it.size && g.heroSize && it.size !== g.heroSize()) return no(it.size === 'S' ? 'It was made for something half your size.' : 'It was made for something twice your size.');
    if (old && old !== it && def(old) && def(old).iron) return no('The ' + def(old).n + ' is locked on there.');
    if (old && old !== it && old.bknown && old.buc < 0) return no('The ' + g.itemName(old, true) + ' there is cursed and will not come off.');
    if (slot === 'offhand' && p.eq.weapon && def(p.eq.weapon).two) { if (p.eq.weapon.bknown && p.eq.weapon.buc < 0) return no('Both your hands are on a cursed weapon.'); frees.push(p.eq.weapon); }
    if (slot === 'weapon' && d.two && p.eq.offhand) { if (p.eq.offhand.bknown && p.eq.offhand.buc < 0) return no('Your other hand is held by something cursed.'); frees.push(p.eq.offhand); }
    return { ok: true, swap: old && old !== it ? old : null, frees: frees }; };
  function deny(why) { if (why) g.log(why, '#ff9060'); if (COY.audio && COY.audio.sfx) COY.audio.sfx('deny'); return false; }
  function looks() { if (g.syncLook) g.syncLook(); else if (g.relook) g.relook(); }
  g.equipTo = function (it, slot) { var p = g.p, cur = g.slotOf(it), c = g.canEquip(it, slot), r;
    if (c.same) return true; if (!c.ok) { if (g.slotsFor(it).indexOf(slot) < 0) { say(c.why, '#ff9060'); return deny(''); } return deny(c.why); }   /* the wrong place is said on the screen and forgotten; a curse or a wrong size is worth remembering, and goes in the log */
    if (cur) {   /* a ring carried from one hand to the other */ var other = p.eq[slot];
      if (it.buc < 0) { it.bknown = true; return deny('You cannot remove the ' + g.itemName(it, true) + '. It is cursed!'); }
      if (other && other.buc < 0) { other.bknown = true; return deny('Your ' + g.itemName(other, true) + ' is cursed and will not come off!'); }
      p.eq[slot] = it; p.eq[cur] = other || null; p.ringNew = slot; g.log(other ? 'You change your rings over.' : 'You move the ' + g.itemName(it, true) + ' to your other hand.'); g.recalc(); return true; }
    if (slot === 'offhand' && p.eq.weapon && def(p.eq.weapon).two) { if (!g.unequip(p.eq.weapon)) return false; }   /* asked for by hand, from the pack: the two-hander is put away first. g.equip alone still refuses (the autoplay must never disarm itself to hold a torch) */
    g.equipWant = slot; try { r = g.equip(it); } finally { g.equipWant = null; } looks(); return r !== false && p.eq[slot] && p.eq[slot].k === it.k; };
  g.unequip = function (it) { var p = g.p, s = g.slotOf(it), r; if (!s) return true;
    if (isLight(it) && !it.lit) { if (it.buc < 0) { it.bknown = true; return deny('You cannot let go of the ' + g.itemName(it, true) + '. It is cursed!'); } p.eq[s] = null; g.log('You put away the ' + g.itemName(it, true) + '.'); g.recalc(); looks(); return true; }   /* g.equip on a dead torch in the hand lights it again; this is for putting it away */
    r = g.equip(it); looks(); return r !== false && !g.slotOf(it); };
  /* where a thing would go if simply told to go on: the place picked out on the screen if it fits; an empty hand for a ring, else the one worn longer (not one known to be cursed) */
  g.packTarget = function (it) { var p = g.p, f = g.slotsFor(it); if (!f.length) return null; if (S.slotSel && f.indexOf(S.slotSel) >= 0 && g.overlay === 'inv') return S.slotSel;
    if (f.length > 1) { if (!p.eq.ring1) return 'ring1'; if (!p.eq.ring2) return 'ring2'; var s = p.ringNew === 'ring1' ? 'ring2' : 'ring1', o = s === 'ring1' ? 'ring2' : 'ring1'; return p.eq[s].bknown && p.eq[s].buc < 0 && !(p.eq[o].bknown && p.eq[o].buc < 0) ? o : s; } return f[0]; };
  function helpless() { var p = g.p; if (p.st && (p.st.sleep || p.st.stun)) { say(p.st.sleep ? 'You are asleep.' : 'You are stunned.', '#ff9060'); if (COY.audio && COY.audio.sfx) COY.audio.sfx('deny'); return true; } return false; }   /* nothing could be worn or used asleep or stunned before; nor now */
  /* what comes off to make room lies down where the new thing was lying, so a swap is a swap and the pack does not shuffle itself */
  function homing(it, fn) { var p = g.p, grid = p.grid || (p.grid = []), cell = grid.indexOf(it), was = worn(), r = fn(); if (r && cell >= 0) { var off = []; g.SLOTS.forEach(function (s) { var o = was[s]; if (o && !g.slotOf(o) && p.inv.indexOf(o) >= 0 && grid.indexOf(o) < 0 && off.indexOf(o) < 0) off.push(o); }); if (off.length && (grid[cell] === it ? !!g.slotOf(it) : !grid[cell])) grid[cell] = off[0]; } return r; }
  g.packUse = function (it) { var p = g.p, d = def(it), worn = g.slotOf(it), n0 = g.history.length;
    if (!d || p.inv.indexOf(it) < 0) return false; if (helpless()) return false;
    if (g.run.idPick > 0) { g.invSel = it; return true; }   /* the scroll of identify is waiting to be shown something: a click only points */
    if (worn && (it.k === 'rod' || it.k === 'legendrod' || (isLight(it) && !it.lit))) { if (isLight(it)) { var r0 = g.equip(it); looks(); return r0; } return later(it); }   /* a rod in the hand fishes; a dead torch in the hand is lit */
    if (worn) return g.unequip(it);
    if (g.slotsFor(it).length) { var sl = g.packTarget(it), ok, on;
      if (d.cls === 'ring' && !(S.slotSel && g.overlay === 'inv')) ok = homing(it, function () { var r1 = g.equip(it) !== false; looks(); return r1; });   /* no hand was asked for: g.equip chooses, and if the ring on that hand turns out to be cursed it uses the other */ else ok = homing(it, function () { return g.equipTo(it, sl); });
      if (ok) { on = null; for (var q in p.eq) if (p.eq[q] && p.eq[q].k === it.k && (p.eq[q] === it || it.q >= 1) && g.slotsFor(p.eq[q]).indexOf(q) >= 0 && (q === sl || d.cls === 'ring')) { if (!on || p.eq[q] === it || q === p.ringNew) on = q; } if (on) { g.invSel = p.eq[on]; S.flash = { slot: on, at: Date.now() }; } } return ok; }
    var r = later(it); if (r === false && g.history.length === n0) say('You cannot do that now.', '#ff9060'); return r; };
  function later(it) { var p = g.p; if (p.act || owed() > 0) { p.packNext = it; g.overlay = null; g.invSel = null; return true; } return g.invUse(it); }   /* still busy: it waits its turn (it was refused without a word) */
  g.packDrop = function (it, to) { var p = g.p, grid = p.grid || (p.grid = []), ok;
    if (!it || !to || p.inv.indexOf(it) < 0) return false; if ((to.slot || to.self || g.slotOf(it)) && helpless()) return false;
    if (to.slot) { ok = homing(it, function () { return g.equipTo(it, to.slot); }); if (ok) { g.invSel = p.eq[to.slot]; S.flash = { slot: to.slot, at: Date.now() }; } return ok; }
    if (to.self) return g.packUse(it);
    if (to.floor) { ok = g.drop(it); if (ok !== false && g.invSel === it) g.invSel = null; return ok !== false; }
    if (to.cell !== undefined) { if (g.slotOf(it) && !g.unequip(it)) return false; var a = grid.indexOf(it), j = to.cell, other = grid[j] || null; if (other === it) return true; grid[j] = it; if (a >= 0) grid[a] = other; else if (other) { var k = 0; while (grid[k]) k++; grid[k] = other; } return true; }
    return false; };
  g.packSort = function () { g.p.grid = []; layout(); };

  // ------------------------------------------------------------------ time owed for dressing
  function worn() { var p = g.p, o = {}; g.SLOTS.forEach(function (s) { o[s] = p.eq[s] || null; }); return o; }
  function owed() { var p = g.p, t = p.dress || 0; if (S.snap) g.SLOTS.forEach(function (s) { var now = p.eq[s] || null, was = S.snap[s] || null; if (now !== was) { var it = now || was; t += s === 'body' ? PK.dress.body : isLight(it) ? PK.dress.light : PK.dress.piece; } }); return t; }
  g.packOwed = owed;
  function settle() { var p = g.p;
    if (g.overlay === 'inv') return;
    if (S.snap) { p.dress = owed(); S.snap = null; S.press = S.drag = null; S.slotSel = null; S.msg = null; }
    if (g.overlay || g.dialog || g.shop || g.choices || p.act) return;
    if (p.dress > 0) { var T = p.dress; p.dress = 0; g.act('equip', T, function () {}); return; }
    if (p.packNext) { var it = p.packNext; p.packNext = null; if (p.inv.indexOf(it) >= 0) g.invUse(it); } }
  var up0 = g.update; g.update = function () { var r = up0.apply(g, arguments); if (g.p && g.run && !g.run.over) settle(); return r; };

  // ------------------------------------------------------------------ the grid: where each carried thing lies. p.grid[i] is the thing in cell i (a reference into p.inv) or null
  /* v0.60: keys of one kind that are lying about the pack singly (picked up before keys stacked, or come by some way that does not go through g.give) are put on one ring. Never one that is still the shop's, or is somebody's in particular */
  g.stackKeys = function () { var p = g.p, first = {}, i, n = 0; if (!p || !p.inv) return 0; for (i = 0; i < p.inv.length; i++) { var it = p.inv[i], d = D.ITEMS[it.k]; if (!d || d.cls !== 'key' || it.shop || it.unpaid || it.owner || g.slotOf(it)) continue; var key = it.k + '|' + (it.buc || 0), o = first[key]; if (!o) { first[key] = it; continue; }
      o.q = (o.q || 1) + (it.q || 1); if (g.invSel === it) g.invSel = o; p.inv.splice(i, 1); i--; n++; } if (n && g.recalc) g.recalc(); return n; };
  function layout() { var p = g.p, grid = p.grid || (p.grid = []), seen = [], i; g.stackKeys();
    for (i = 0; i < grid.length; i++) { var it = grid[i]; if (!it) { grid[i] = null; continue; } if (p.inv.indexOf(it) < 0 || g.slotOf(it) || seen.indexOf(it) >= 0) grid[i] = null; else seen.push(it); }
    g.invList().forEach(function (q) { if (g.slotOf(q) || seen.indexOf(q) >= 0) return; var j = 0; while (grid[j]) j++; grid[j] = q; seen.push(q); });
    while (grid.length && !grid[grid.length - 1]) grid.pop(); return grid; }
  g.packLayout = layout;
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p; if (p && p.grid && p.inv) for (var i = 0; i < p.grid.length; i++) if (p.grid[i] && p.inv.indexOf(p.grid[i]) < 0) p.grid[i] = null; return r; };   /* nothing that has left the pack is kept in the grid (or saved with it) */

  // ================================================================== what the card says
  var IMPN0 = { hp: ' life', fp: ' focus', warm: ' warmth', stealth: '% stealth', crit: '% critical', aspd: '% attack speed', regen: ' life a minute', cha: ' allure' };
  g.packInfo = function (sel) { var sd = def(sel), known = g.isKnown(sel), info = [], wearable = sd.cls === 'weapon' || sd.cls === 'armor' || sd.cls === 'ring' || sd.cls === 'amulet';
    if (sd.dmg) info.push('Damage ' + sd.dmg[0] + '-' + sd.dmg[1] + ' ' + sd.dt + (sd.ranged ? ', needs ' + D.ITEMS[sd.ranged].n + 's' : ', reach ' + sd.reach)); if (sd.trait) info.push(sd.trait); if (sd.ac !== undefined) info.push('Armor ' + sd.ac + (sd.warm ? ', warmth ' + sd.warm : '')); if (sd.nut) info.push('Food value ' + sd.nut);
    if (sd.imp || sd.carry || (sd.plain && sd.cha)) { var IMPN = Object.assign({}, D.IMPN || {}, IMPN0), im = []; for (var ik in (sd.imp || {})) im.push(typeof IMPN[ik] === 'function' ? IMPN[ik](sd.imp[ik]) : '+' + (ik === 'hp' ? Math.round(sd.imp[ik] * (D.HERO_HP || 1)) : ik === 'fp' ? Math.round(sd.imp[ik] * (D.HERO_FP || 1)) : sd.imp[ik]) + (IMPN[ik] || ' ' + ik)); if (sd.carry) im.push('+' + sd.carry + ' to what you can bear'); info.push('Worn: ' + im.join(', ')); }
    if (g.cardInfo) { var cinf = g.cardInfo(sel); if (cinf) info.push(cinf); }
    if (g.lootDesc && sel.aff && sel.aff.length && !sel.unid) info.push(g.lootDesc(sel));
    if (sd.two) info.push('Two-handed.');
    if (!known) info.push('You do not know what this is.'); else if (sd.sk) info.push('Teaches ' + D.SKILLS[sd.sk].n + '.');
    if (sel.unid) info.push('Unidentified. Use it long enough, or have it named.');
    if (!sel.bknown && sd.cls !== 'key' && sd.cls !== 'gem') info.push(wearable ? 'Blessed or cursed? Unknown. If cursed, it binds once worn.' : 'Blessed or cursed? Unknown.');
    if (sel.bknown && sel.buc < 0) info.push(wearable ? (g.slotOf(sel) ? 'CURSED: it will not come off until the curse is lifted.' : 'CURSED: do not put it on. It can still be put down.') : 'CURSED.');
    return info; };
  /* the numbers of a thing as the hero knows them: an enchantment not yet identified is not counted */
  function seenOf(it) { var d = def(it), e = it.id ? (it.ench || 0) : 0, o = {}; if (!d) return o; if (d.cls === 'armor' && d.ac !== undefined) { o.Armor = d.ac + e; o.Warmth = d.warm || 0; } if (d.dmg) { o.Damage = (d.dmg[0] + d.dmg[1]) / 2 + (d.cls === 'weapon' ? e : 0); o.Reach = d.reach || 0; } o.Weight = d.w === undefined ? 1 : d.w; return o; }
  g.packCompare = function (it, slot) { var p = g.p, sl, cur, a, b, rows = []; if (!it || g.slotOf(it) || !g.slotsFor(it).length) return null; sl = slot && g.slotsFor(it).indexOf(slot) >= 0 ? slot : g.packTarget(it);   /* beside what is in the place it is held over; else beside what it would replace if simply put on */ cur = sl && p.eq[sl]; if (!cur || cur === it) return null;
    a = seenOf(it); b = seenOf(cur); ['Damage', 'Reach', 'Armor', 'Warmth', 'Weight'].forEach(function (k) { if (a[k] === undefined && b[k] === undefined) return; var x = a[k] || 0, y = b[k] || 0, dlt = Math.round((x - y) * 10) / 10; rows.push({ k: k, v: Math.round(x * 10) / 10, d: dlt, good: k === 'Weight' ? dlt < 0 : dlt > 0 }); });
    if (rows.length === 1 && rows[0].k === 'Weight') rows = [];   /* two rings: there is nothing to weigh but their weight, and that is nothing. The card still says which one would come off */
    return { slot: sl, cur: cur, rows: rows }; };

  // ================================================================== drawing
  function say(s, c) { S.msg = { s: s, c: c || '#d8d0b8', at: Date.now() }; }
  var GLY = {};
  function glyph(s) { var k = s.replace(/\d/, ''), c = GLY[k]; if (c) return c; c = GLY[k] = G.mk(80, 80); var x = c.getContext('2d'); if (!x || !x.beginPath) return c; if (x.scale) x.scale(2, 2); x.strokeStyle = 'rgba(168,140,92,0.42)'; x.fillStyle = 'rgba(168,140,92,0.42)'; x.lineWidth = 1.6; x.lineJoin = 'round'; x.lineCap = 'round';
    function path(pts, close) { x.beginPath(); for (var i = 0; i < pts.length; i += 2) { if (i) x.lineTo(pts[i], pts[i + 1]); else x.moveTo(pts[i], pts[i + 1]); } if (close) x.closePath(); x.stroke(); }
    function circ(cx, cy, r, fill) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); if (fill) x.fill(); else x.stroke(); }
    switch (k) {
      case 'head': x.beginPath(); x.moveTo(10, 25); x.quadraticCurveTo(10, 8, 20, 8); x.quadraticCurveTo(30, 8, 30, 25); x.stroke(); path([8, 25, 32, 25]); path([20, 12, 20, 31]); path([12, 25, 12, 31, 16, 31]); path([28, 25, 28, 31, 24, 31]); break;
      case 'eyes': circ(13, 21, 5.5); circ(27, 21, 5.5); path([18.5, 20, 21.5, 20]); path([7.5, 20, 4, 17]); path([32.5, 20, 36, 17]); break;
      case 'amulet': x.beginPath(); x.moveTo(9, 7); x.quadraticCurveTo(12, 22, 20, 24); x.quadraticCurveTo(28, 22, 31, 7); x.stroke(); path([20, 24, 24.5, 29.5, 20, 35, 15.5, 29.5], true); break;
      case 'cloak': path([15, 8, 25, 8, 33, 33, 27, 31, 20, 34, 13, 31, 7, 33], true); circ(20, 9, 1.8, true); path([20, 11, 20, 30]); break;
      case 'body': path([12, 7, 17, 10, 23, 10, 28, 7, 34, 13, 30, 18, 29, 33, 11, 33, 10, 18, 6, 13], true); path([20, 10, 20, 33]); break;
      case 'belt': path([4, 17, 36, 17, 36, 24, 4, 24], true); path([15, 14.5, 25, 14.5, 25, 26.5, 15, 26.5], true); path([20, 18, 20, 23]); break;
      case 'weapon': path([11, 29, 31, 9]); path([8, 22, 18, 32]); path([31, 9, 28, 9]); path([31, 9, 31, 12]); circ(8.5, 31.5, 1.8, true); break;
      case 'offhand': x.beginPath(); x.moveTo(9, 8); x.lineTo(31, 8); x.lineTo(31, 19); x.quadraticCurveTo(31, 29, 20, 34); x.quadraticCurveTo(9, 29, 9, 19); x.closePath(); x.stroke(); path([20, 8, 20, 34]); path([9, 18, 31, 18]); break;
      case 'hands': path([13, 26, 13, 12, 15, 9, 17, 12, 17, 10, 19, 7, 21, 10, 21, 11, 23, 8, 25, 11, 25, 19, 28, 16, 31, 18, 26, 26], true); path([12, 26, 27, 26, 27, 33, 12, 33], true); break;
      case 'feet': path([14, 7, 23, 7, 23, 23, 32, 27, 33, 33, 14, 33], true); path([14, 28, 33, 28]); break;
      case 'ring': circ(20, 24, 8); path([20, 9, 24, 13, 20, 17, 16, 13], true); break;
      case 'wrists': circ(12, 20, 6); circ(28, 20, 6); path([18, 20, 22, 20]); break;
      case 'ankle': circ(13, 15, 6); path([17, 19, 22, 24]); circ(27, 28, 6, true); break;
      default: path([10, 10, 30, 10, 30, 30, 10, 30], true);
    }
    return c; }
  /* a thing's picture for a cell: the model itself, fitted once to a square twice the cell's size and kept on the picture it came from */
  function pic(it) { var src = null, d = def(it); try { src = (COY.cardArtOf && COY.cardArtOf(it)) || (COY.floorSprite && COY.floorSprite(it, g.run)); } catch (e) { src = null; }
    if (src && Art.fitPic) { if (!src._pk) { try { src._pk = Art.fitPic(src, 64, d.cls === 'weapon'); } catch (e2) { src._pk = src; } } return src._pk; } return Art.icon(it, g.run); }
  /* a cell or a place: a sunk box. (Painting each kind once and copying it was tried and measured: 8.2 ms a frame against 7.6 painted afresh, with the drawing flushed. So it is painted.) */
  function cellBox(ctx, x, y, s, o) { o = o || {};
    ctx.fillStyle = '#050403'; ctx.fillRect(x, y, s, s); ctx.fillStyle = o.fill || '#15110c'; ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + 1, y + 1, s - 2, 2); ctx.fillRect(x + 1, y + 1, 2, s - 2); ctx.fillStyle = 'rgba(122,98,56,0.35)'; ctx.fillRect(x + 1, y + s - 2, s - 2, 1); ctx.fillRect(x + s - 2, y + 1, 1, s - 2);
    if (o.line) { ctx.strokeStyle = o.line; ctx.lineWidth = o.lw || 1; ctx.strokeRect(x + 0.5 + (o.lw > 1 ? 0.5 : 0), y + 0.5 + (o.lw > 1 ? 0.5 : 0), s - 1 - (o.lw > 1 ? 1 : 0), s - 1 - (o.lw > 1 ? 1 : 0)); } }
  function drawIt(ctx, it, x, y, s, o) { o = o || {}; var c = pic(it), m = o.pad === undefined ? 3 : o.pad, sm = ctx.imageSmoothingEnabled; if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.imageSmoothingEnabled = true; if (c) ctx.drawImage(c, x + m, y + m, s - 2 * m, s - 2 * m); ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = 1; }
  function marks(ctx, it, x, y, s, letter) { var d = def(it);
    if (it.rar && D.RARITY_L && D.RARITY_L[it.rar]) { ctx.fillStyle = D.RARITY_L[it.rar].col; ctx.globalAlpha = 0.85; ctx.fillRect(x + 2, y + s - 4, s - 4, 2); ctx.globalAlpha = 1; }
    if (it.bknown && it.buc < 0) { ctx.fillStyle = '#d04030'; ctx.beginPath(); ctx.moveTo(x + s - 2, y + 2); ctx.lineTo(x + s - 11, y + 2); ctx.lineTo(x + s - 2, y + 11); ctx.closePath(); ctx.fill(); }
    else if (it.bknown && it.buc > 0) { ctx.fillStyle = '#8ad0ff'; ctx.beginPath(); ctx.moveTo(x + s - 2, y + 2); ctx.lineTo(x + s - 11, y + 2); ctx.lineTo(x + s - 2, y + 11); ctx.closePath(); ctx.fill(); }
    else if (!g.isKnown(it) || it.unid) Tx(ctx, '?', x + s - 4, y + 2, { size: 8, kind: 'mono', align: 'right', color: '#b59a5a', shadow: false });   /* a kind not yet known, or a made thing not yet named. (Whether a thing is blessed is unknown of nearly everything: that is not marked.) */
    if (it.q > 1) Tx(ctx, String(it.q), x + s - 3, y + s - 12, { size: 9, kind: 'mono', align: 'right', color: '#f3dc9a' });
    else if (it.charges !== undefined && it.id && d.cls === 'wand') Tx(ctx, String(it.charges), x + s - 3, y + s - 12, { size: 8, kind: 'mono', align: 'right', color: '#a0c8ff' });
    if (letter) Tx(ctx, letter, x + 3, y + 2, { size: 7, kind: 'mono', color: '#7d7256', shadow: false }); }   /* the small marks on a cell are drawn once, without a shadow: there are thirty of them, and lettering is the dearest thing on this screen */
  function glow(ctx, x, y, s, col, a) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, s - 2, s - 2); ctx.globalAlpha = Math.min(1, a * 4); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3); ctx.globalAlpha = 1; }
  function inR(r) { return r && UI.mx >= r.x && UI.my >= r.y && UI.mx < r.x + r.w && UI.my < r.y + r.h; }
  var CAP = { size: 8, kind: 'serif', color: '#9a8a64' }, WELL = { inset: true, fill: '#0f0d0a' };   /* the three wells are one flat dark, not the window's leather painted and then darkened: two passes over most of the screen, every frame, for a difference nobody could see */

  g.packDraw = function (ctx) {
    var p = g.p, d = p.d, run = g.run, PX = 40, PY = 30, PW = 880, PH = 468, i, s, now = Date.now(), idMode = run.idPick > 0;
    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, W, H); G.panel(ctx, PX, PY, PW, PH, { gold: true }); G.title(ctx, 'PACK', PX + 58, PY + 23, 20);
    if (!S.snap) { S.snap = worn(); var m0 = g.msgs && g.msgs.length ? g.msgs[g.msgs.length - 1] : null; S.seenMsg = m0; S.seenN = m0 ? m0.n : 0; S.msg = null; }   /* just opened: how he stood, and the last thing said (only what is said from now on is shown under the pack) */
    var sel = g.invSel && p.inv.indexOf(g.invSel) >= 0 ? g.invSel : (g.invSel = null), list = g.invList(), grid = layout(), R = S.rects = { slots: {}, cells: [], panel: { x: PX, y: PY, w: PW, h: PH } };
    if (idMode) Tx(ctx, 'IDENTIFY: click a thing or press its letter to have it named (' + run.idPick + ' left). Close the pack and the scroll chooses.', PX + 124, PY + 16, { size: 9, color: '#ffd878' });
    else { var ow = owed(); if (ow > 0) Tx(ctx, 'Dressing: ' + (Math.round(ow * 10) / 10) + ' s when you shut the pack', PX + 124, PY + 16, { size: 9, kind: 'italic', color: '#b7ab8c' }); }
    if (UI.button(ctx, PX + PW - 108, PY + 9, 96, 22, 'Close (I)', { id: 'ClosePack', size: 10 })) { g.overlay = null; return; }

    // ---------------------------------------------------------------- A. the body
    var AX = PX + 12, AY = PY + 44, AW = 262, DH = 270, SL = PK.slot, rows = PK.doll.slice(), placed = {};
    PK.doll.forEach(function (r) { placed[r[0]] = placed[r[1]] = 1; }); var extra = g.SLOTS.filter(function (q) { return !placed[q]; }); for (i = 0; i < extra.length; i += 2) rows.push([extra[i], extra[i + 1] || null]);
    var pitch = Math.min(PK.pitch, Math.floor((DH - 12 - SL) / Math.max(1, rows.length - 1)));
    G.panel(ctx, AX, AY, AW, DH, WELL);
    var FB = R.figure = { x: AX + 54, y: AY + 4, w: AW - 108, h: DH - 8 };
    ctx.fillStyle = 'rgba(255,225,160,0.035)'; ctx.fillRect(FB.x + 8, FB.y + 6, FB.w - 16, FB.h - 12);
    if (ctx.save && ctx.clip) { ctx.save(); ctx.beginPath(); ctx.rect(FB.x, FB.y, FB.w, FB.h); ctx.clip(); G.portrait(ctx, p.model, FB.x - 30, FB.y - 44, FB.w + 60, FB.h + 50, { full: 1, k: 2, dir: 2 }); ctx.restore(); } else G.portrait(ctx, p.model, FB.x, FB.y + 2, FB.w, FB.h - 6, { full: 1, k: 2, dir: 2 });   /* a fifth larger than its window, cut to it */
    rows.forEach(function (r, ri) { [0, 1].forEach(function (side) { var q = r[side]; if (q) R.slots[q] = { x: side ? AX + AW - 8 - SL : AX + 8, y: AY + 7 + ri * pitch, w: SL, h: SL, slot: q, it: p.eq[q] || null }; }); });
    /* irons, and anything else worn in a place the body's plan does not name: small, at the figure's feet, only while they are on */
    var odd = []; for (s in p.eq) if (p.eq[s] && !R.slots[s]) odd.push(s); odd.forEach(function (q, oi) { R.slots[q] = { x: FB.x + FB.w / 2 - odd.length * 16 + oi * 32 + 2, y: AY + DH - 36, w: 28, h: 28, slot: q, it: p.eq[q], odd: 1 }; });

    // ---------------------------------------------------------------- B. the pack
    var BX = AX + AW + 12, BY = AY, CS = PK.cell, CG = PK.gap, cols = PK.cols, nrow = Math.max(PK.rows, Math.ceil(grid.length / cols)), GW = cols * (CS + CG) - CG, GY = BY + 18, carried = p.inv.length;
    Tx(ctx, 'CARRIED', BX, BY + 2, CAP); Tx(ctx, carried + ' of 30', BX + GW - 44, BY + 2, { size: 8, kind: 'mono', align: 'right', color: carried >= 30 ? '#ff9060' : '#8f866f' });
    if (UI.button(ctx, BX + GW - 38, BY - 2, 38, 15, 'Sort', { id: 'PackSort', size: 8 })) { g.packSort(); grid = p.grid; }
    for (i = 0; i < nrow * cols; i++) R.cells.push({ x: BX + (i % cols) * (CS + CG), y: GY + Math.floor(i / cols) * (CS + CG), w: CS, h: CS, cell: i, it: grid[i] || null });
    var FY = GY + nrow * (CS + CG) + 20, FL = R.floor = { x: BX, y: FY, w: GW, h: 34 };

    // ---------------------------------------------------------------- what is under the hand, and what is in it
    var over = null, k2; for (s in R.slots) if (inR(R.slots[s])) over = R.slots[s]; if (!over) for (i = 0; i < R.cells.length; i++) if (inR(R.cells[i])) { over = R.cells[i]; break; }
    if (!over && inR(FB)) over = { self: 1 }; if (!over && inR(FL)) over = { floor: 1 }; if (!over && !inR(R.panel)) over = { floor: 1, out: 1 };
    if (UI.clicked && over && (over.slot || over.cell !== undefined)) {
      var oit = over.it;
      if (oit) { var where = over.slot || 'cell' + over.cell, dbl = S.last && S.last.it === oit && S.last.where === where && now - S.last.t < PK.dbl && !(S.idAt && now - S.idAt < 700); S.last = { it: oit, t: now, where: where }; if (idMode) S.idAt = now;   /* twice on the same thing in the same place. (And not straight after a click that named a thing for the scroll: the second click of a double would put it on.) */ g.invSel = sel = oit; if (COY.audio && COY.audio.sfx) COY.audio.sfx('click');
        if (over.slot) S.slotSel = over.slot; else if (S.slotSel && g.slotsFor(oit).indexOf(S.slotSel) < 0) S.slotSel = null;
        if (dbl && !idMode) { S.last = null; S.press = null; UI.clicked = false; if (g.packUse(oit) && g.overlay !== 'inv') return; sel = g.invSel; }
        else if (!idMode) S.press = { it: oit, x: UI.mx, y: UI.my, from: over }; }
      else if (over.slot) {   /* an empty place: the thing picked out goes on if it fits; else the place is picked out, and what fits it is lit */
        if (sel && !g.slotOf(sel) && !idMode && g.canEquip(sel, over.slot).ok) g.packDrop(sel, { slot: over.slot }); else S.slotSel = S.slotSel === over.slot ? null : over.slot; sel = g.invSel; }
      else { S.slotSel = null; g.invSel = sel = null; }
      UI.clicked = false; }
    if (UI.rclicked && over && over.it && !idMode) { UI.rclicked = false; g.invSel = sel = over.it; if (g.packUse(over.it) && g.overlay !== 'inv') return; sel = g.invSel; }
    if (S.press && !S.drag && UI.down && Math.abs(UI.mx - S.press.x) + Math.abs(UI.my - S.press.y) > PK.drag) S.drag = S.press;
    if (S.press && !UI.down) { var dg = S.drag; S.press = S.drag = null;
      if (dg && p.inv.indexOf(dg.it) >= 0 && over && over !== dg.from) { var to = over.slot && !over.odd ? { slot: over.slot } : over.cell !== undefined ? { cell: over.cell } : over.self ? { self: 1 } : over.floor ? { floor: 1 } : null; if (to && g.packDrop(dg.it, to) && g.overlay !== 'inv') return; sel = g.invSel && p.inv.indexOf(g.invSel) >= 0 ? g.invSel : (g.invSel = null); grid = layout(); for (i = 0; i < R.cells.length; i++) R.cells[i].it = grid[i] || null; for (s in R.slots) R.slots[s].it = p.eq[s] || null; } }
    var drag = S.drag ? S.drag.it : null, hovIt = !drag && over && over.it ? over.it : null, hovSlot = !drag && over && over.slot && !over.odd ? over.slot : null;
    var hand = drag || (hovIt && !g.slotOf(hovIt) ? hovIt : null) || (sel && !g.slotOf(sel) ? sel : null), handFits = hand ? g.slotsFor(hand) : [], lit = S.slotSel || hovSlot;

    // ---------------------------------------------------------------- draw: the places on the body
    for (s in R.slots) { var q = R.slots[s], it = q.it, fits = handFits.indexOf(s) >= 0 && !q.odd, can = fits ? g.canEquip(hand, s) : null, mine = it && it === sel, ghost = null;
      if (s === 'offhand' && !it && p.eq.weapon && def(p.eq.weapon).two) ghost = p.eq.weapon;   /* both hands are on it */
      cellBox(ctx, q.x, q.y, q.w, { fill: it ? '#1c1710' : '#110e0a', line: mine ? '#f3dc9a' : S.slotSel === s ? '#c8a860' : it && it.bknown && it.buc < 0 ? '#8a3024' : '#6b5632', lw: mine || S.slotSel === s ? 2 : 1 });
      if (!it && !ghost) { var sm0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(glyph(s), q.x, q.y, q.w, q.h); ctx.imageSmoothingEnabled = sm0; }
      if (ghost) drawIt(ctx, ghost, q.x, q.y, q.w, { alpha: 0.28 });
      if (it) { drawIt(ctx, it, q.x, q.y, q.w, { alpha: drag === it ? 0.3 : 1, pad: q.odd ? 2 : 3 }); if (!q.odd) marks(ctx, it, q.x, q.y, q.w, null); if (idMode && g.fullyKnown && !g.fullyKnown(it)) glow(ctx, q.x, q.y, q.w, '#a0d0ff', 0.1); }
      if (fits && can && (can.ok || can.same)) glow(ctx, q.x, q.y, q.w, '#ffd060', drag ? (over === q ? 0.3 : 0.14 + 0.05 * Math.sin(now / 220)) : 0.1);
      else if (fits && can && drag) glow(ctx, q.x, q.y, q.w, '#ff5040', over === q ? 0.3 : 0.12);
      else if (drag && !q.odd) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2); if (over === q) glow(ctx, q.x, q.y, q.w, '#ff5040', 0.22); }
      if (S.flash && S.flash.slot === s && now - S.flash.at < 320) glow(ctx, q.x, q.y, q.w, '#fff0c0', 0.35 * (1 - (now - S.flash.at) / 320)); }

    // ---------------------------------------------------------------- draw: how he fares
    var SY = AY + DH + 6, SH = PY + PH - 12 - SY, LX = AX + 8, BXb = AX + 50, BWb = AW - 58, ry = SY + 7, wt = Math.round(g.weight() * 10) / 10;
    G.panel(ctx, AX, SY, AW, SH, WELL);
    function stat(label, frac, col, fig) { Tx(ctx, label, LX, ry, CAP); G.bar(ctx, BXb, ry - 1, BWb, 11, frac, col, fig); ry += 15; }
    stat('LIFE', p.hp / d.maxHp, '#b01818', Math.max(0, Math.ceil(p.hp)) + ' / ' + d.maxHp); stat('FOCUS', p.fp / d.maxFp, '#2848c0', Math.floor(p.fp) + ' / ' + d.maxFp);
    stat('FOOD', COY.clamp(p.nut / 1200, 0, 1), p.nut < 150 ? '#c03020' : '#a8842c'); stat('WATER', COY.clamp((p.water === undefined ? 1000 : p.water) / 1000, 0, 1), (p.water === undefined ? 1000 : p.water) < 250 ? '#c03020' : '#2f86a8');
    stat('LOAD', COY.clamp(wt / Math.max(1, d.cap), 0, 1), d.burden ? '#c03020' : '#8a7a50', wt + ' / ' + d.cap);
    var fx = LX; [['ARMOR', d.ac, '#a0d0ff'], ['WARMTH', d.warm || 0, '#ffb878'], ['GOLD', p.gold, '#ffd878']].forEach(function (f) { Tx(ctx, f[0], fx, ry + 2, CAP); ctx.font = G.font(8, 'serif'); var lw = ctx.measureText(f[0]).width; Tx(ctx, String(f[1]), fx + lw + 5, ry, { size: 11, kind: 'mono', color: f[2] }); ctx.font = G.font(11, 'mono'); fx += lw + 5 + ctx.measureText(String(f[1])).width + 16; }); ry += 17;
    var tags = g.hudTagList || [], tx0 = LX; for (i = 0; i < tags.length && ry + 12 <= SY + SH - 3; i++) { ctx.font = G.font(8); var cw = Math.ceil(ctx.measureText(tags[i][0]).width) + 10; if (tx0 + cw > AX + AW - 8 - (i < tags.length - 1 ? 22 : 0)) { Tx(ctx, '+' + (tags.length - i), tx0 + 2, ry + 2, { size: 8, color: '#a89c80' }); break; } var col = G.ink(tags[i][1]); ctx.fillStyle = '#0b0907'; ctx.fillRect(tx0, ry, cw, 12); ctx.globalAlpha = 0.14; ctx.fillStyle = col; ctx.fillRect(tx0 + 1, ry + 1, cw - 2, 10); ctx.globalAlpha = 0.85; ctx.fillRect(tx0, ry, 2, 12); ctx.globalAlpha = 1; Tx(ctx, tags[i][0], tx0 + 6, ry + 2, { size: 8, color: col }); tx0 += cw + 3; }

    // ---------------------------------------------------------------- draw: the pack
    for (i = 0; i < R.cells.length; i++) { var c = R.cells[i], ci = c.it, fitsLit = ci && lit && g.slotsFor(ci).indexOf(lit) >= 0, dimmed = ci && lit && !fitsLit && !drag, cm = ci && ci === sel;
      cellBox(ctx, c.x, c.y, CS, { fill: ci ? (over === c && !drag ? '#221c13' : '#19150f') : '#0f0c09', line: cm ? '#f3dc9a' : drag && over === c ? '#c8a860' : ci && over === c ? '#8a7246' : null, lw: cm ? 2 : 1 });
      if (ci) { drawIt(ctx, ci, c.x, c.y, CS, { alpha: drag === ci ? 0.25 : dimmed ? 0.3 : 1 }); if (drag !== ci) { if (dimmed) ctx.globalAlpha = 0.45; marks(ctx, ci, c.x, c.y, CS, list.indexOf(ci) < 26 ? String.fromCharCode(97 + list.indexOf(ci)) : null); ctx.globalAlpha = 1; } if (fitsLit && !drag) glow(ctx, c.x, c.y, CS, '#ffd060', 0.1); if (idMode && g.fullyKnown && !g.fullyKnown(ci)) glow(ctx, c.x, c.y, CS, '#a0d0ff', 0.1); } }
    G.panel(ctx, FL.x, FL.y, FL.w, FL.h, { inset: true, dark: drag && over && over.floor ? 0.2 : 0.6 }); if (drag && over && over.floor) { ctx.strokeStyle = '#c8a860'; ctx.lineWidth = 1; ctx.strokeRect(FL.x + 1.5, FL.y + 1.5, FL.w - 3, FL.h - 3); }
    Tx(ctx, 'THE FLOOR', FL.x + FL.w / 2, FL.y + 7, { size: 8, kind: 'serif', align: 'center', color: drag ? '#d6b25a' : '#6a5e44' }); Tx(ctx, 'drag a thing here to put it down', FL.x + FL.w / 2, FL.y + 19, { size: 8, kind: 'italic', align: 'center', color: drag ? '#b7ab8c' : '#5a503c' });
    /* one line under the pack: why a place refuses what is held; else what the place under the hand is; else the last thing said */
    var line = null, lcol = '#b7ab8c', m = g.msgs && g.msgs.length ? g.msgs[g.msgs.length - 1] : null;
    if (m && (S.seenMsg !== m || S.seenN !== m.n)) { S.msg = { s: m.s, c: m.c, at: now }; S.seenMsg = m; S.seenN = m.n; }
    if (drag && over && over.slot && !over.odd) { var cc = g.canEquip(drag, over.slot); if (!cc.ok && !cc.same) { line = cc.why; lcol = '#ff9060'; } else if (cc.ok) { line = g.slotName(over.slot) + (cc.swap ? ': in place of the ' + g.itemName(cc.swap, true) : '') + (cc.frees && cc.frees.length ? ' (the ' + g.itemName(cc.frees[0], true) + ' is put away)' : ''); lcol = '#e8d9a8'; } }
    else if (drag && over && over.self) { line = g.verb(drag) ? g.verb(drag) + ' it' : null; lcol = '#e8d9a8'; }
    else if (hovSlot && !R.slots[hovSlot].it) line = g.slotName(hovSlot) + ': empty. Takes ' + (PK.takes[hovSlot] || 'nothing') + '.';
    else if (S.msg && now - S.msg.at < PK.say) { line = S.msg.s; lcol = S.msg.c || lcol; }
    if (line) G.wrap(ctx, line, BX, FL.y + FL.h + 8, GW, 12, { size: 9, kind: 'text', max: 3, color: lcol });

    // ---------------------------------------------------------------- C. the card
    var CX = BX + GW + 13, CY = AY, CW = PX + PW - 12 - CX, CH = PY + PH - 12 - CY, show = hovIt || sel, x0 = CX + 10, tw = CW - 20;
    G.panel(ctx, CX, CY, CW, CH, WELL); S.card = { x: CX, y: CY, w: CW, h: CH };
    if (show) { var sd = def(show), vb = g.verb(show), wornIn = g.slotOf(show), y = CY + 10, btnTop = CY + CH - 96;   /* the words keep clear of where the buttons go whether or not they are shown, so the card does not jump between a thing looked at and a thing picked */
      cellBox(ctx, x0, y, 52, { fill: '#19150f', line: '#6b5632' }); drawIt(ctx, show, x0, y, 52, { pad: 3 });
      var nh = G.wrap(ctx, g.itemName(show, true), x0 + 60, y, tw - 60, 13, { size: 11, kind: 'serif', max: 3, color: show.bknown && show.buc < 0 ? '#ff9070' : show.rar && D.RARITY_L && D.RARITY_L[show.rar] ? D.RARITY_L[show.rar].col : '#f3dc9a' });
      var kind = (D.CLASS_N[sd.cls] || 'Things').replace(/s$/, '').toUpperCase(), fitsS = g.slotsFor(show), where = wornIn ? 'WORN: ' + g.slotName(wornIn).toUpperCase() : fitsS.length ? (fitsS.length > 1 ? 'EITHER HAND' : g.slotName(fitsS[0]).toUpperCase()) : '';
      Tx(ctx, G.fit(ctx, kind + (where ? '  \u00b7  ' + where : '') + '  \u00b7  WEIGHT ' + (sd.w === undefined ? 1 : sd.w) + (show.q > 1 ? ' EACH' : ''), tw - 60, 8, 'serif'), x0 + 60, y + Math.max(nh, 13) + 3, { size: 8, kind: 'serif', color: wornIn ? '#d6b25a' : '#8f866f' });
      y += 62; ctx.fillStyle = 'rgba(168,138,58,0.3)'; ctx.fillRect(x0, y - 4, tw, 1);
      var cmp = g.packCompare(show, drag === show && over && over.slot && !over.odd ? over.slot : null), cmpH = cmp ? 22 + cmp.rows.length * 12 + (cmp.rows.length ? 4 : 0) : 0, info = g.packInfo(show), ibot = btnTop - cmpH - 8; S.cardLines = 0;
      for (i = 0; i < info.length && y + 12 <= ibot; i++) { var room = Math.floor((ibot - y) / 12); if (room < 1) break; var hh = G.wrap(ctx, info[i], x0, y, tw, 12, { size: 9, kind: 'text', max: room, color: /^CURSED/.test(info[i]) ? '#ff9070' : '#b7ad96' }); y += hh + 2; S.cardLines++; }
      if (cmpH) { var cy2 = Math.min(y + 4, btnTop - cmpH - 2); ctx.fillStyle = 'rgba(168,138,58,0.3)'; ctx.fillRect(x0, cy2, tw, 1); Tx(ctx, 'IN PLACE OF', x0, cy2 + 6, CAP); ctx.font = G.font(8, 'serif'); var lw2 = ctx.measureText('IN PLACE OF').width; Tx(ctx, G.fit(ctx, g.itemName(cmp.cur, true), tw - lw2 - 8, 9, 'text'), x0 + lw2 + 8, cy2 + 5, { size: 9, kind: 'text', color: '#d8d0b8' });
        cmp.rows.forEach(function (r, ri) { var yy = cy2 + 20 + ri * 12; Tx(ctx, r.k, x0 + 8, yy, { size: 9, kind: 'text', color: '#9a917c' }); Tx(ctx, String(r.v), x0 + 110, yy, { size: 9, kind: 'mono', align: 'right', color: '#e8e0c8' }); if (r.d) Tx(ctx, (r.d > 0 ? '+' : '\u2212') + Math.abs(r.d), x0 + 150, yy, { size: 9, kind: 'mono', align: 'right', color: r.good ? '#80d080' : '#ff8060' }); else Tx(ctx, 'same', x0 + 150, yy, { size: 8, kind: 'italic', align: 'right', color: '#6e6657' }); }); }
      if (show === sel) { var by = CY + CH - 62, extraB = null;
        if (sd.iron) extraB = ['Blast it off (wand or spell)', 'InvBlast', function () { g.overlay = null; g.invSel = null; g.blastIrons(sel); return true; }];
        else if (sel.k === 'venom' && p.eq.weapon) extraB = ['Coat my weapon', 'InvDip', function () { g.dip(sel); g.invSel = null; }];
        else if (wornIn && !sd.iron && vb && !/^(Unwield|Take off|Remove)$/.test(vb)) extraB = ['Put away', 'InvOff', function () { g.unequip(sel); }];
        if (extraB && UI.button(ctx, x0, by - 28, tw, 24, extraB[0], { id: extraB[1], size: 11 })) { if (extraB[2]()) return; }
        if (vb && UI.button(ctx, x0, by, tw, 26, vb, { id: 'InvUse', size: 12 })) { if (g.packUse(sel) && g.overlay !== 'inv') return; }
        if (UI.button(ctx, x0, by + 30, (tw - 4) / 2, 24, 'Drop', { id: 'InvDrop', size: 11 })) { g.packDrop(sel, { floor: 1 }); return; }
        if (UI.button(ctx, x0 + (tw - 4) / 2 + 4, by + 30, (tw - 4) / 2, 24, 'Throw', { id: 'InvThrow', size: 11 })) { if (g.throwItem(sel) !== false) { g.overlay = null; g.invSel = null; } return; } } }
    else { var hy = CY + 12, HK = [['Drag', 'a thing to a place on the body to wear it'], ['Right-click', 'wear it, take it off, or use it'], ['Click a place', 'to light what fits it'], ['a \u2013 z', 'pick a thing by its letter'], ['Enter', 'the same as right-click']];
      Tx(ctx, G.fit(ctx, String(run.name), tw, 13, 'serif'), x0, hy, { size: 13, kind: 'serif', color: '#f3dc9a' }); Tx(ctx, G.fit(ctx, (g.leaf ? g.leaf.n : '') + '  \u00b7  LEVEL ' + p.lvl, tw, 8, 'serif'), x0, hy + 18, CAP); ctx.fillStyle = 'rgba(168,138,58,0.3)'; ctx.fillRect(x0, hy + 34, tw, 1); hy += 44;
      Tx(ctx, list.length ? 'Nothing in hand.' : 'You carry nothing.', x0, hy, { size: 10, kind: 'italic', color: '#8f866f' }); hy += 22;
      HK.forEach(function (h) { ctx.font = G.font(8, 'mono'); var kw = Math.ceil(ctx.measureText(h[0]).width) + 10; G.keycap(ctx, x0, hy, kw, 13); Tx(ctx, h[0], x0 + kw / 2, hy + 2.5, { size: 8, kind: 'mono', align: 'center', color: '#f3dc9a' }); Tx(ctx, G.fit(ctx, h[1], tw - kw - 8, 9, 'serif'), x0 + kw + 8, hy + 2, { size: 9, kind: 'serif', color: '#a59a80' }); hy += 19; }); }

    // ---------------------------------------------------------------- the thing in the hand, over everything
    if (drag) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); if (ctx.ellipse) ctx.ellipse(UI.mx + 2, UI.my + 17, 15, 4, 0, 0, Math.PI * 2); ctx.fill(); drawIt(ctx, drag, UI.mx - 22, UI.my - 24, 44, { pad: 0 }); }   /* lifted: the thing itself and its shadow, no box, so the place beneath shows whether it will take it */
  };
})(typeof window !== 'undefined' ? window : globalThis);
