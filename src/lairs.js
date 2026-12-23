/* CRIMES OF YORE — lairs, spawners and the rooms where people do business.
   1. Every kind of creature has a structure that belongs to it (a tomb for the risen, a hovel for goblins, a door too
      small for you for gnomes ...). They are scattered through the floors where that creature lives; those that land in
      a room, and some of the others, are spawners: they keep sending their own out until someone breaks them.
   2. Wraiths and vampires join the prisoner's ghost.
   3. Rooms that house an event: a trader, a baker, a smith, a priest, an enchanter, an alchemist, each rarer than the
      last. Each has its own music. Their goods lie in the open. Take one and they will see; they can be fought and
      robbed, and they are built so that you should not. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, bx = R3.box, cp = R3.cap, sp = R3.sph, PI = Math.PI;
  function I(k, cls, n, o) { o.id = k; o.k = k; o.cls = cls; o.n = n; if (o.p === undefined) o.p = 0; if (o.w === undefined) o.w = 1; if (o.cost === undefined) o.cost = 10; D.ITEMS[k] = o; }
  function F(id, n, rig, P, lv, hp, dmg, spd, ac, ai, tags, o) { o = o || {}; o.id = id; o.n = n; o.rig = rig; o.P = P; o.lv = lv; o.hp = hp; o.dmg = dmg; o.spd = spd; o.ac = ac; o.ai = ai; o.tags = tags || ''; D.FOES[id] = o; }

  // ------------------------------------------------------------------ scenery
  var STONE = M([122, 120, 130], 0.1, 8, { n: 0.5 }), DSTONE = M([70, 68, 80], 0.1, 8, { n: 0.5 }), WOOD = M([104, 72, 42], 0.08, 6, { n: 0.5 }), DWOOD = M([52, 36, 28], 0.1, 8, { n: 0.4 }), BONE = M([226, 218, 190], 0.2, 12), IRON = M([70, 72, 82], 0.7, 26), GOLD = M([218, 172, 62], 0.9, 30), DIRT = M([84, 62, 44], 0.04, 4, { n: 0.7 }), BLACK = M([10, 8, 10], 0, 1), RED = M([170, 28, 36], 0.1, 8), HIDE = M([128, 96, 62], 0.06, 5, { n: 0.6 }), MOSS = M([70, 104, 56], 0.05, 5, { n: 0.6 });
  function glow(c, e) { return M(c, 0.2, 8, { e: e === undefined ? 1 : e }); }
  function skull(b, c, p, r) { sp(b, c, p, r, BONE); sp(b, c, [p[0], p[1] - r * 0.6, p[2] + r * 0.3], r * 0.6, BONE); sp(b, c, [p[0] - r * 0.4, p[1] + r * 0.1, p[2] + r * 0.8], r * 0.22, BLACK); sp(b, c, [p[0] + r * 0.4, p[1] + r * 0.1, p[2] + r * 0.8], r * 0.22, BLACK); }
  // (the models themselves live in scenery.js)

  // ------------------------------------------------------------------ the dead that walk without flesh, and those that drink
  F('wraith', 'wraith', 'human', { wisp: 1, ghost: 1, skin: [40, 52, 60], garb: 'robe', top: [18, 20, 30], robe: [18, 20, 30], hood: 1, eyeGlow: [140, 255, 200], weapon: 'scythe', tall: 1.12, thin: 0.85 }, 9, 46, [7, 13], 3.0, 6, 'melee', 'undead fly phantom', { lore: 'What a gibbet leaves when the crows are done. Its touch takes years off you.', ab: 'drain' });
  F('vampire', 'vampire', 'human', { skin: [226, 220, 224], garb: 'fine', top: [26, 20, 30], legs: [22, 18, 26], cloak: [110, 14, 26], hair: 2, hairC: [14, 12, 16], eyeGlow: [255, 40, 40], lip: [150, 10, 20], tusk: 0.5, tall: 1.06, thin: 0.9 }, 13, 88, [9, 17], 4.2, 7, 'melee', 'undead human', { lore: 'Sleeps in a box of its own earth. Wakes when blood passes the door.', ab: 'drain' });
  F('vampiress', 'vampire bride', 'human', { breast: 1, fit: 3, fitCol: [90, 10, 26], skin: [230, 222, 228], garb: 'fine', top: [90, 10, 26], hair: 2, hstyle: 2, hairC: [16, 12, 18], eyeGlow: [255, 40, 60], lip: [140, 8, 24], tusk: 0.4 }, 12, 70, [8, 15], 4.6, 6, 'melee', 'undead human', { lore: 'She will ask, very politely, to come closer.', ab: 'drain' });
  // where they are met: wraiths wherever the unquiet already are, vampires where there is wealth to sleep on
  Object.keys(D.AREA).forEach(function (k) { var a = D.AREA[k], tr = D.tier(a.id), ids = a.foes.map(function (f) { return f[0]; }), has = function (re) { return ids.some(function (q) { return re.test(q); }); };
    if (tr >= 4 && has(/ghost|skel|phantom|zombie|risen|hedgeshade/) && !has(/^wraith$/)) a.foes.push(['wraith', tr >= 14 ? 2 : 1]);
    if (has(/skel|zombie|wraith/) && !has(/^ghost$/)) a.foes.push(['ghost', 1]);
    if ((has(/courtmage|palaceguard|castellan|royalguard|inquisitor|guildmaster/) || (has(/skel|ghost/) && tr >= 12)) && tr >= 6 && !has(/^vampire$/)) { a.foes.push(['vampire', 1]); a.foes.push(['vampiress', 1]); } });

  // ------------------------------------------------------------------ which structure belongs to which creature
  var LAIRS = {
    tomb: { n: 'a split tombstone', re: /zombie|thrall|risen/, say: 'The earth in front of the stone has been pushed up from below.' },
    ossuary: { n: 'a torture frame hung with bones', re: /skel/, say: 'A rack, and what was left on it. The bones are not at rest.' },
    spiritlamp: { n: 'a corpse-lamp', re: /^ghost$|phantom|hedgeshade/, say: 'A lamp burning the wrong colour. The air around it is cold.' },
    gibbet: { n: 'a gibbet', re: /wraith/, say: 'A gibbet. The cage is empty. It is not unoccupied.' },
    coffin: { n: 'an open coffin', re: /vampire/, say: 'A coffin, lined in red, lid pushed aside from within.' },
    gnomedoor: { n: 'a gnome-sized door', re: /gnome/, solid: 1, fixed: 1, say: 'A round door no higher than your knee. You could not get your shoulders in.' },
    hovel: { n: 'a goblin hovel', re: /^gob|goblin/, say: 'A hovel of hides and sticks. It smells of goblin.' },
    wartotem: { n: 'an orc war-totem', re: /^orc/, say: 'A totem of skulls and red cloth. Orcs muster to these.' },
    burrow: { n: 'a kobold burrow', re: /kobold/, say: 'A burrow with a candle stuck beside it. Small eyes blink inside.' },
    runestone: { n: 'a dwarven runestone', re: /dwarf|rivetgun|deepmother/, say: 'A runestone, still warm. Dwarves mark their claims this way.' },
    moonshrine: { n: 'an elven moon-shrine', re: /elf/, say: 'A slender shrine around a pale light. Elves tend it.' },
    stones: { n: 'standing stones', re: /faun/, say: 'Standing stones, garlanded. Something with hooves dances here.' },
    hornaltar: { n: 'a horned altar', re: /minotaur/, say: 'A bull\u2019s skull on a slab, the stone dark with old offerings.' },
    standard: { n: 'a legion standard', re: /legionary|pilum|centurion|imperator/, say: 'A standard planted in the stone. The legion does not abandon these.' },
    bonepile: { n: 'a giant\u2019s midden', re: /giant|troll|yeti/, say: 'Bones as long as you are tall, and a cauldron that is still warm.' },
    phylactery: { n: 'a phylactery', re: /lich/, say: 'An urn on a pedestal, glowing. Whatever it belongs to cannot truly die while it stands.' },
    slimepool: { n: 'a weeping pool', re: /slime|ooze|cube|sludge|troglodyte/, say: 'A pool of something that is not water. It ripples toward you.' },
    cavepaint: { n: 'a painted stone', re: /cromagnon|cavepainter/, say: 'Hunters in red ochre, and a fire kept alive beneath them.' },
    eggsac: { n: 'an egg sac', re: /spider|lurker/, say: 'Silk, wound tight around something that moves.' },
    rathole: { n: 'a rat-hole', re: /rat$|^rat|streetdog/, say: 'A heap of refuse with a hole in it. Something squeaks.' },
    dragonnest: { n: 'a clutch of eggs', re: /drake|dragon/, say: 'Eggs the size of barrels, kept warm on embers.' }
  };
  D.LAIRS = LAIRS;
  D.lairOf = function (foeId) { for (var k in LAIRS) if (LAIRS[k].re.test(foeId)) return k; return null; };

  // ------------------------------------------------------------------ the people who keep rooms
  var EVENTS = {
    trader:    { w: 46, n: 'Trader', classes: null, stock: 14, P: { garb: 'fine', top: [150, 40, 60], legs: [226, 214, 190], hat: 'turban', turbanC: [226, 150, 40], beard: 2, skin: [156, 108, 72], bulk: 1.15, sash: [230, 190, 60] }, say: 'Sit, sit. Smoke with me. Everything you see has a price, and I know all of them.', goods: [null, null, null, null, 'ring', 'wand', null, '=arrow', '=arrow'], props: ['rug', 'shisha', 'cushion', 'cushion', 'cushion', 'cushion', 'cushion', 'cushion', 'lamp', 'lamp'] },
    baker:     { w: 22, n: 'Baker', classes: ['food'], stock: 10, P: { garb: 'tunic', top: [228, 222, 208], legs: [120, 100, 80], hat: 'cap', hatC: [236, 232, 224], belly: 0.7, bulk: 1.2, skin: [226, 180, 150] }, say: 'Fresh this morning. Whatever morning is, down here.', goods: ['=bread', '=bread', '=pie', '=hardtack', '=cheese', '=ale'], props: ['oven', 'breadrack', 'breadrack', 'barrel', 'table'] },
    smith:     { w: 14, n: 'Blacksmith', classes: ['weapon', 'armor'], stock: 12, P: { garb: 'tunic', top: [70, 52, 42], legs: [50, 44, 40], beard: 2, bulk: 1.5, skin: [190, 140, 110], weapon: 'hammer', bareArms: 1 }, say: 'I mend, I fit, I sharpen. I do not haggle.', goods: ['weapon', 'weapon', 'armor', 'armor', 'armor', '=arrow'], props: ['forge', 'anvil', 'weaponrack', 'weaponrack', 'barrel'] },
    priest:    { w: 12, n: 'Priest', classes: ['potion', 'scroll'], stock: 8, P: { garb: 'robe', top: [236, 230, 214], robe: [236, 230, 214], beard: 1, hairC: [220, 220, 220], pendant: 1, sash: [200, 170, 60], skin: [214, 176, 150] }, say: 'Even here there is grace, child. It is not free, but it is here.', goods: ['=water', '=water', '=uncurse', 'potion'], props: ['pew', 'pew', 'candelabra', 'candelabra'], altar: 1 },
    enchanter: { w: 7, n: 'Enchantress', classes: ['wand', 'ring', 'scroll', 'amulet'], stock: 9, P: { breast: 1, fit: 7, garb: 'robe', top: [72, 40, 124], robe: [72, 40, 124], hat: 'witch', hatC: [52, 30, 96], hair: 2, hstyle: 2, hairC: [230, 230, 240], eyeGlow: [200, 150, 255], skin: [226, 200, 190] }, say: 'I can tell you what a thing is. I can make it more. Both will cost you.', goods: ['wand', 'ring', 'scroll', 'scroll', '=identify'], props: ['orb', 'bookshelf', 'bookshelf', 'candelabra'] },
    alchemist: { w: 5, n: 'Alchemist', classes: ['potion'], stock: 10, P: { garb: 'robe', top: [60, 110, 70], robe: [60, 110, 70], goggles: 1, hair: 1, hairC: [200, 190, 150], skin: [210, 190, 150], thin: 0.9 }, say: 'Do not touch the green one. Or the other green one.', goods: ['potion', 'potion', 'potion', '=antivenom', '=antivenom'], props: ['vat', 'shelf', 'shelf', 'table', 'barrel'] }
  };
  D.EVENTS = EVENTS;
  I('pie', 'food', 'meat pie', { nut: 460, cost: 16, p: 2, keep: 1500 }); I('ale', 'food', 'mug of ale', { nut: 60, drink: 320, cost: 5, p: 3 });
  function vendorWrath(n, why) {   // the keeper of a room stops being polite
    if (n.dead) return null; n.dead = true; var e = g.spawnFoe(n.id, n.x, n.y, {}); if (!e) return null; e.aware = 2; e.vendor = n.ev || null; e.asleep = false; g.area.angry = g.area.angry || {}; g.area.angry[e.id] = true; if (n.ev) n.ev.angry = 1;
    g.log(why === 'theft' ? '"THIEF!" The ' + n.def.n.toLowerCase() + ' saw that.' : 'The ' + n.def.n.toLowerCase() + ' rises, and is suddenly not a shopkeeper at all.', '#ff3020'); if (g.shake) g.shake(5); if (A.fx) A.fx('rumble'); return e;
  }
  g.vendorWrath = vendorWrath;
  var svc = function (l, cost, can, f) { var c = g.price(cost); return { l: l + ' (' + c + 'g)', off: g.p.gold < c || !can, f: function () { g.p.gold -= c; return f(); } }; };
  var SERV = {
    trader: function (n) { return [{ l: 'Have him put names to what I carry (' + g.price(60) + 'g)', off: g.p.gold < g.price(60), f: function () { g.p.gold -= g.price(60); g.identifyAll(); return 'This one is worthless. This one would kill you. The rest, you may keep.'; } }]; },
    baker: function (n) { return [svc('A hot meal and a full skin of water', 12, true, function () { g.p.nut = Math.max(g.p.nut, 1400); if (g.p.water !== undefined) g.p.water = 1000; g.p.inv.forEach(function (it) { if (it.k === 'waterskin') it.charges = 3; }); g.heal(g.p.d.maxHp * 0.2); return 'Eat. You look like the inside of a cell.'; })]; },
    smith: function (n) { var p = g.p, w = p.eq.weapon, bd = p.eq.body, small = p.inv.filter(function (it) { return it.size; })[0];
      return [svc('Sharpen my weapon (+1)', 90 + (w ? (w.ench || 0) * 60 : 0), w && (w.ench || 0) < 5, function () { w.ench = (w.ench || 0) + 1; return 'She will bite deeper now.'; }),
        svc('Reinforce my armour (+1)', 90 + (bd ? (bd.ench || 0) * 60 : 0), bd && (bd.ench || 0) < 5, function () { bd.ench = (bd.ench || 0) + 1; return 'It will turn one more blade than it did.'; }),
        svc('Mend what fire and venom have done to my armour', g.mendCost ? g.mendCost() : 0, !!(g.mendCost && g.mendCost() > 0), function () { g.mendAll(); return 'Scoured, patched and oiled. Keep out of the fire.'; }),
        svc('Refit ' + (small ? g.itemName(small) : 'ill-sized gear') + ' to my frame', 140, !!small, function () { delete small.size; delete small.sizeN; return 'Cut down, let out, riveted. It is yours now.'; })]; },
    priest: function (n) { var p = g.p, cursed = p.inv.filter(function (it) { return it.buc < 0; }), worn = g.SLOTS.map(function (s) { return p.eq[s]; }).filter(function (it) { return it && it.buc <= 0; })[0];
      return [svc('Lift the curses I carry', 80, cursed.length > 0, function () { cursed.forEach(function (it) { it.buc = 0; it.bknown = true; }); return 'Go, and carry less.'; }),
        svc('Bless ' + (worn ? g.itemName(worn) : 'what I wear'), 110, !!worn, function () { worn.buc = 1; worn.bknown = true; return 'It is blessed. Try to deserve it.'; }),
        svc('Tend my wounds', 40, p.hp < p.d.maxHp || !!(p.st.sick || p.st.poison || p.st.bleed), function () { g.heal(9999); ['poison', 'disease', 'bleed', 'sick'].forEach(function (s) { delete p.st[s]; }); p.venom = 0; return 'Rest a moment. There.'; })]; },
    enchanter: function (n) { var p = g.p, plain = p.inv.filter(function (it) { var c = D.ITEMS[it.k].cls; return (c === 'weapon' || c === 'armor') && it.rar !== undefined && it.rar < 3 && !it.size; })[0], wand = p.inv.filter(function (it) { return D.ITEMS[it.k].cls === 'wand'; })[0];
      return [svc('Tell me what everything is', 50, true, function () { g.identifyAll(); return 'Now you know. Knowing is rarely a comfort.'; }),
        svc('Raise ' + (plain ? g.itemName(plain) : 'an item') + ' to a higher order', 260 + (plain ? plain.rar * 240 : 0), !!plain, function () { var r = plain.rar + 1; delete plain.aff; delete plain.rar; delete plain.q0; g.lootify(plain, (g.area.tier || 1) + 8, 0, r); plain.unid = 0; return 'It remembers being more than it was.'; }),
        svc('Recharge ' + (wand ? g.itemName(wand) : 'a wand'), 120, !!wand, function () { wand.charges = (wand.charges || 0) + 4; return 'Full again. Do not point it at me.'; })]; },
    alchemist: function (n) { return [svc('Name my potions', 40, true, function () { g.identifyClass('potion'); return 'There. Now you know what will kill you.'; }), svc('Something for the gut', 30, !!(g.p.st.poison || g.p.st.disease), function () { delete g.p.st.poison; delete g.p.st.disease; g.p.venom = 0; return 'Drink it fast. It does not taste of anything you would want to know about.'; })]; }
  };
  Object.keys(EVENTS).forEach(function (k) { var ev = EVENTS[k], fp = {}; for (var q in ev.P) fp[q] = ev.P[q]; if (!fp.weapon) fp.weapon = k === 'priest' ? 'mace' : k === 'baker' ? 'cleaver' : k === 'trader' ? 'scimitar' : 'staff';
    F('v_' + k, ev.n.toLowerCase(), 'human', fp, 45, 1600, [48, 86], 4.8, 16, 'melee', 'human neutral shop vendor', { lore: 'You were warned.', sc: 1.08 });
    var def = { id: 'v_' + k, n: ev.n, rar: 'unique', P: ev.P, say: ev.say, opts: function (gg, n) { var o = [{ l: 'Trade', f: function () { g.openShop(n, ev.classes, ev.stock); return 'stay'; } }].concat(SERV[k](n)); o.push({ l: 'Draw on ' + (ev.P.breast ? 'her' : 'him') + ' (this is how most thieves end)', f: function () { vendorWrath(n, 'attack'); } }); return o; } };
    D.NPC[def.id] = def; (D.KEEPERS = D.KEEPERS || []).push(def); });   // keepers are met in their rooms, never as wandering encounters

  // ------------------------------------------------------------------ building them into a floor
  var DX8 = [1, -1, 0, 0, 1, 1, -1, -1], DY8 = [0, 0, 1, -1, 1, -1, 1, -1];
  function addProp(F2, id, x, y, rng, o) { var n = F2.n, p = { id: id, v: rng.int(0, 2), x: x, y: y, rot: 0 }; if (o) for (var q in o) p[q] = o[q]; F2.props.push(p); if (R3.PROP_SOLID[id]) F2.block[Math.floor(y) * n + Math.floor(x)] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) F2.lights.push({ x: x, y: y, r: lt[3], c: lt, warm: lt[0] > lt[2], fire: false, flick: 0.2 }); return p; }
  function clearSpot(F2, rng, minD, inRoom) { var n = F2.n; for (var t = 0; t < 260; t++) { var x = rng.int(3, n - 4), y = rng.int(3, n - 4), i = y * n + x, ok = true; if (F2.wall[i] || F2.water[i] || F2.block[i] || F2.doors[i] || F2.d0[i] < minD || (inRoom !== undefined && !!F2.room[i] !== inRoom)) continue;
      for (var d = 0; d < 8 && ok; d++) { var j = (y + DY8[d]) * n + x + DX8[d]; if (F2.wall[j] || F2.block[j] || F2.doors[j] || F2.water[j]) ok = false; }
      for (d = 0; d < F2.objs.length && ok; d++) if (Math.abs(F2.objs[d].x - x) + Math.abs(F2.objs[d].y - y) < 4) ok = false;
      if (ok && Math.abs(F2.start.x - x) + Math.abs(F2.start.y - y) > 6) return { x: x + 0.5, y: y + 0.5 }; } return null; }
  function carve(F2, rng, w, h, lo, hi) {   // a room cut out of solid rock beside somewhere you can already stand: it can never cut the floor in two
    var n = F2.n, x, y; for (var t = 0; t < 900; t++) { var ax = rng.int(3, n - 4), ay = rng.int(3, n - 4), ai = ay * n + ax, dir = rng.int(0, 3), ox = [1, -1, 0, 0][dir], oy = [0, 0, 1, -1][dir];
      if (F2.wall[ai] || F2.water[ai] || F2.d0[ai] < (lo === undefined ? 8 : lo) || F2.d0[ai] > (hi || 1e9) || F2.room[ai] || F2.doors[ai] || !F2.wall[ai + oy * n + ox]) continue;
      var doorX = ax + ox, doorY = ay + oy, x0 = ox > 0 ? doorX + 1 : ox < 0 ? doorX - w : doorX - (w >> 1), y0 = oy > 0 ? doorY + 1 : oy < 0 ? doorY - h : doorY - (h >> 1), ok = true;
      for (y = y0 - 1; y <= y0 + h && ok; y++) for (x = x0 - 1; x <= x0 + w; x++) { if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || (!F2.wall[y * n + x] && !(x === ax && y === ay))) { ok = false; break; } } if (!ok) continue;
      var id = Math.min(250, (F2.chambers ? F2.chambers.length : 0) + 1); for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) { F2.wall[y * n + x] = 0; F2.room[y * n + x] = id; }
      F2.wall[doorY * n + doorX] = 0; F2.room[doorY * n + doorX] = id; var door = F2.doors[doorY * n + doorX] = { x: doorX, y: doorY, state: 'open', found: true, bars: false, key: null, pick: 1, vert: ox !== 0 };
      var c = { x: x0, y: y0, w: w, h: h, dx: doorX, dy: doorY, vert: ox !== 0, kind: 'event', def: {}, door: door, ox: ox, oy: oy }; if (F2.chambers) F2.chambers.push(c); return c; } return null; }
  COY.carveRoom = carve;
  function buildEvent(F2, rng, kind) {
    var ev = EVENTS[kind], c = carve(F2, rng, rng.int(7, 8), rng.int(6, 7)); if (!c) return null; var n = F2.n, used = {}, key = function (x, y) { return x + ',' + y; };
    var free = function (x, y) { return !used[key(x, y)] && !F2.block[y * n + x] && Math.abs(x - c.dx) + Math.abs(y - c.dy) > 1; }, take = function (x, y) { used[key(x, y)] = 1; };
    var cx = c.x + (c.w >> 1), cy = c.y + (c.h >> 1), bx0 = c.ox > 0 ? c.x + c.w - 2 : c.ox < 0 ? c.x + 1 : cx, by0 = c.oy > 0 ? c.y + c.h - 2 : c.oy < 0 ? c.y + 1 : cy;   // the keeper stands at the far side from the door
    take(bx0, by0); F2.spawn.npcs.push({ id: 'v_' + kind, x: bx0 + 0.5, y: by0 + 0.5, fixed: 1 });
    var wallSpots = []; for (var y = c.y; y < c.y + c.h; y++) for (var x = c.x; x < c.x + c.w; x++) if ((x === c.x || y === c.y || x === c.x + c.w - 1 || y === c.y + c.h - 1) && free(x, y)) wallSpots.push([x, y]); rng.shuffle ? rng.shuffle(wallSpots) : wallSpots.sort(function () { return rng() - 0.5; });
    var ring = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]], nCush = 0;
    ev.props.forEach(function (pid) { var s = null;
      if (pid === 'rug') { for (var ry = -1; ry <= 1; ry++) for (var rx = -1; rx <= 1; rx++) { var gx = cx + rx, gy = cy + ry; if (gx > c.x - 1 && gy > c.y - 1 && gx < c.x + c.w && gy < c.y + c.h && !F2.wall[gy * n + gx]) addProp(F2, 'rug' + ((rx + 1) + (1 - ry) * 3), gx + 0.5, gy + 0.5, rng, { v: 0 }); } return; }
      if (pid === 'shisha' && free(cx, cy)) { take(cx, cy); addProp(F2, pid, cx + 0.5, cy + 0.5, rng, { v: 0 }); return; }
      if (pid === 'cushion') { while (nCush < ring.length && !s) { var q = ring[nCush++]; if (free(cx + q[0], cy + q[1])) s = [cx + q[0], cy + q[1]]; } if (s) { take(s[0], s[1]); addProp(F2, pid, s[0] + 0.5 + q[0] * 0.12, s[1] + 0.5 + q[1] * 0.12, rng); return; } }
      if (pid === 'cushion' || pid === 'shisha' || pid === 'pew' || pid === 'anvil' || pid === 'table') { for (var t = 0; t < 30 && !s; t++) { var x2 = cx + rng.int(-2, 2), y2 = cy + rng.int(-1, 1); if (x2 > c.x && y2 > c.y && x2 < c.x + c.w - 1 && y2 < c.y + c.h - 1 && free(x2, y2) && !(x2 === cx && y2 === cy && pid !== 'shisha')) s = [x2, y2]; } }
      else s = wallSpots.pop(); if (!s) return; take(s[0], s[1]); addProp(F2, pid, s[0] + 0.5, s[1] + 0.5, rng); });
    if (ev.altar) { var as = [cx, cy]; if (free(as[0], as[1])) { take(as[0], as[1]); F2.objs.push({ type: 'altar', x: as[0] + 0.5, y: as[1] + 0.5 }); F2.block[as[1] * n + as[0]] = 1; } }
    ev.goods.forEach(function (roll) { for (var t = 0; t < 40; t++) { var x3 = rng.int(c.x + 1, c.x + c.w - 2), y3 = rng.int(c.y + 1, c.y + c.h - 2); if (free(x3, y3)) { take(x3, y3); F2.items.push({ x: x3 + 0.5, y: y3 + 0.5, roll: roll, ev: 1 }); break; } } });
    var e = { kind: kind, x: c.x, y: c.y, w: c.w, h: c.h, dx: c.dx, dy: c.dy, vendor: 'v_' + kind }; F2.events.push(e); return e;
  }
  D.PLAIN_KEEPERS = { trader: 1, baker: 1 };
  var gen0 = COY.genFloor;
  COY.genFloor = function (run, fid) {
    var F2 = gen0.apply(this, arguments), rng = COY.RNG(F2.seed ^ 0x1a12), def = F2.def, n = F2.n; F2.lairs = []; F2.events = [];
    // ---- a room that houses an event: not on the first floor of the gaol, and never certain
    if (fid !== (run.startFid || 'cells#0') && !(def.boss && F2.idx === D.floorsOf(F2.area) - 1) && rng.chance(0.34)) { var kinds = Object.keys(EVENTS), kind = rng.weighted(kinds, function (k) { return EVENTS[k].w; }); if (/^cells$/.test(F2.area || String(fid).split('#')[0]) && !D.PLAIN_KEEPERS[kind]) kind = 'trader';   /* v0.40: on the seven floors of the cells, only a pedlar or a baker keeps a room */ buildEvent(F2, rng, kind); }
    F2.bfs(Math.floor(F2.start.x), Math.floor(F2.start.y), F2.d0, 0, function () { return true; });
    // ---- lairs for the things that live here
    var kindsHere = {}; def.foes.forEach(function (f) { var k = D.lairOf(f[0]); if (k) (kindsHere[k] = kindsHere[k] || []).push(f); });
    var ks = Object.keys(kindsHere), count = ks.length ? rng.int(1, Math.min(5, 1 + ks.length)) : 0, inEvent = function (x, y) { return F2.events.some(function (e) { return x >= e.x - 1 && y >= e.y - 1 && x <= e.x + e.w && y <= e.y + e.h; }); };
    for (var i = 0; i < count; i++) { var k = rng.weighted(ks, function (q) { return kindsHere[q].reduce(function (s, f) { return s + f[1]; }, 0) + 1; }), L = LAIRS[k], wantRoom = rng.chance(0.4), s = clearSpot(F2, rng, fid === (run.startFid || 'cells#0') ? 26 : 12, wantRoom ? true : undefined) || clearSpot(F2, rng, 10);
      if (!s || inEvent(s.x, s.y)) continue; var inRoom = !!F2.room[Math.floor(s.y) * n + Math.floor(s.x)], spawner = !L.fixed && (inRoom || rng.chance(0.3));
      var pr = addProp(F2, k, s.x, s.y, rng, { breakable: !L.fixed, lair: k }), foes = kindsHere[k].map(function (f) { return f[0]; });
      F2.lairs.push({ kind: k, x: s.x, y: s.y, prop: pr, foes: foes, spawner: spawner, t: rng.range(20, 40), made: 0 });
      if (rng.chance(0.6)) for (var q2 = 0, m = rng.int(1, 2); q2 < m; q2++) F2.spawn.foes.push({ id: rng.pick(foes), x: s.x + rng.range(-1.6, 1.6), y: s.y + rng.range(-1.6, 1.6), asleep: rng.chance(0.5) }); }
    F2.spawn.foes.forEach(function (q) { var t = 0, x0 = q.x, y0 = q.y; while (!F2.free(q.x, q.y, 0.34) && t < 120) { t++; q.x = x0 + Math.cos(t * 2.4) * (0.3 + t * 0.06); q.y = y0 + Math.sin(t * 2.4) * (0.3 + t * 0.06); } if (!F2.free(q.x, q.y, 0.3)) { var rs = F2.randSpot(rng, 8); q.x = rs.x; q.y = rs.y; } });
    F2.bfs(Math.floor(F2.start.x), Math.floor(F2.start.y), F2.d0, 0, function () { return true; });
    return F2;
  };

  // ------------------------------------------------------------------ living with them
  var enter0 = g.enterFloor;
  g.enterFloor = function () { var r = enter0.apply(g, arguments), F2 = g.F; if (F2 && F2.events && !F2.evTag) { F2.evTag = 1; F2.events.forEach(function (e) { F2.items.forEach(function (ent) { if (ent.it && ent.x > e.x && ent.y > e.y && ent.x < e.x + e.w && ent.y < e.y + e.h) { ent.it.owner = e.vendor; ent.it.shop = false; } }); g.npcs.forEach(function (n) { if (n.id === e.vendor) { n.ev = e; n.ang = Math.atan2(e.dy + 0.5 - n.y, e.dx + 0.5 - n.x); } }); }); } return r; };
  g.eventAt = function (x, y) { var F2 = g.F; if (!F2 || !F2.events) return null; for (var i = 0; i < F2.events.length; i++) { var e = F2.events[i]; if (x >= e.x && y >= e.y && x < e.x + e.w && y < e.y + e.h) return e; } return null; };
  // goods lie in the open. Taking one is theft, and the keeper is watching.
  function takeNow(ent) { var ix = g.area.items.indexOf(ent); if (ix >= 0) g.area.items.splice(ix, 1); ent.it.owner = null; g.give(ent.it); A.sfx('pickup'); return true; }
  var pick0 = g.pickup;
  g.pickup = function () {
    var p = g.p, Ar = g.area, best = -1, bd = 1.0; for (var i = 0; i < Ar.items.length; i++) { var o = Ar.items[i]; if (g.dist(o, p) < bd) { bd = g.dist(o, p); best = i; } }
    var ent = best >= 0 ? Ar.items[best] : null, it = ent && ent.it;
    if (it && it.owner) { var keeper = g.npcs.filter(function (n) { return n.id === it.owner && !n.dead; })[0];
      if (keeper) { if (g.noSteal) return false; if (p.sneak) { if (g.rng() * 20 + g.skill('stealing') * 2.5 >= 15) { it.owner = null; g.train('stealing', 30); g.log('It is in your sleeve before anyone blinks.', '#ffd060'); return pick0.apply(g, arguments); } g.train('stealing', 8); vendorWrath(keeper, 'theft'); return takeNow(ent); }
        if (!it.warned) { it.warned = 1; g.log(g.itemName(it) + ' belongs to the ' + keeper.def.n.toLowerCase() + '. Buy through them, or pick it up again to take it. They are watching.', '#ff9060'); return false; }
        vendorWrath(keeper, 'theft'); return takeNow(ent); }
      it.owner = null; }
    return pick0.apply(g, arguments);
  };
  // kill the keeper and the room is yours
  var kill0 = g.kill;
  g.kill = function (e) { var was = e.dead, r = kill0.apply(g, arguments); if (!was && e.dead && e.def.tags.indexOf('vendor') >= 0) { g.area.items.forEach(function (ent) { if (ent.it && ent.it.owner === e.id) ent.it.owner = null; }); for (var i = 0; i < 4; i++) g.dropAt(g.lootify(g.randItem(null, 8), (g.area.tier || 1) + 10, 0, 2 + (i === 0 ? 1 : 0)), e.x, e.y); g.area.gold.push({ x: e.x, y: e.y, n: 260 + Math.floor(g.rng() * 400) }); g.log('The ' + e.def.n + ' is dead. Everything in this room is yours now.', '#ffd060'); if (e.vendor) e.vendor.dead = 1; } return r; };
  // spawners, and the look of a place when you first walk up to it
  var sim0 = g.sim;
  g.sim = function (dt) {
    sim0.apply(g, arguments); var F2 = g.F, p = g.p; if (!F2 || !F2.lairs || g.run.over) return;
    for (var i = 0; i < F2.lairs.length; i++) { var L = F2.lairs[i], d = g.dist(L, p);
      if (!L.seen && d < 2.2 && F2.sees(L.x, L.y)) { L.seen = 1; g.log(LAIRS[L.kind].say, '#b0a8c8'); }
      if (!L.spawner || L.dead || g.calm) continue; if (L.prop.broken) { L.dead = 1; if (d < 12) g.log('The ' + LAIRS[L.kind].n.replace(/^an? /, '') + ' is broken. Nothing more will come out of it.', '#a0e0a0'); continue; }
      if (d > 26) continue; L.t -= dt; if (L.t > 0) continue; L.t = 34 + g.rng() * 26 + L.made * 3;
      var mine = 0; for (var k = 0; k < g.foes.length; k++) { var e = g.foes[k]; if (!e.dead && e.lair === L) mine++; } if (mine >= ((F2.tier || 0) < 4 ? 2 : 3) || g.foes.length > 40 || d < 2.5 || g.ghost) continue;
      var id = g.rng.pick(L.foes); if (g.run.genocided && g.run.genocided[id]) continue; var a = g.rng() * 6.283, sx = L.x + Math.cos(a) * 0.9, sy = L.y + Math.sin(a) * 0.9; if (!F2.free(sx, sy, 0.34)) continue;
      var ne = g.spawnFoe(id, sx, sy, {}); if (!ne) continue; ne.lair = L; ne.lateT = Math.max(1, F2.linger || 0); L.made++; if (g.burst) g.burst(sx, sy, '#806090', 8); if (d < 11 && F2.sees(L.x, L.y)) { g.log('Something crawls out of the ' + LAIRS[L.kind].n.replace(/^an? /, '') + '.', '#ff9060'); if (A.cry) A.cry(ne.id, 0, 1); } }
  };

  // ------------------------------------------------------------------ the music of each room (WebAudio, no files)
  var MUS = {
    menu:      { bpm: 84,  root: 146.8, scale: [0, 1, 4, 5, 7, 8, 10, 12, 13, 16], voice: 'oud', voice2: 'ney', drone: [0, 7], perc: 'darbuka', dens: 0.5 },   // a desert at night: maqam Hijaz, oud and ney over a goblet drum
    trader:    { bpm: 96,  root: 146.8, scale: [0, 1, 4, 5, 7, 8, 11, 12, 13, 16], voice: 'sitar', drone: [0, 7], perc: 'tabla', dens: 0.62 },
    baker:     { bpm: 108, root: 196,   scale: [0, 2, 4, 7, 9, 12, 14, 16], voice: 'flute', drone: null, perc: 'pluck', dens: 0.5 },
    smith:     { bpm: 84,  root: 73.4,  scale: [0, 3, 5, 7, 10, 12], voice: 'horn', drone: [0], perc: 'anvil', dens: 0.3 },
    priest:    { bpm: 52,  root: 146.8, scale: [0, 3, 7, 8, 12, 15], voice: 'organ', drone: [0, 7, 12], perc: null, dens: 0.34 },
    enchanter: { bpm: 72,  root: 261.6, scale: [0, 2, 4, 6, 8, 10, 12, 14], voice: 'glass', drone: null, perc: null, dens: 0.5 },
    alchemist: { bpm: 120, root: 220,   scale: [0, 1, 3, 6, 7, 10, 12], voice: 'blip', drone: [0], perc: 'bubble', dens: 0.45 }
  };
  D.ROOM_MUSIC = MUS;
  var mus = { kind: null, timer: null, gain: null, step: 0, next: 0, deg: 3, nodes: [] };
  function note(c, dest, type, f, t, a, d, vol, bend, q) { var o = c.ac.createOscillator(), gn = c.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f * (bend || 1), t); if (bend) o.frequency.exponentialRampToValueAtTime(f, t + 0.09); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + a + d); o.connect(gn); if (q) { var fl = c.ac.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.setValueAtTime(q[0], t); fl.frequency.exponentialRampToValueAtTime(q[1], t + d); fl.Q.value = q[2] || 3; gn.connect(fl); fl.connect(dest); } else gn.connect(dest); o.start(t); o.stop(t + a + d + 0.05); }
  function noiseHit(c, dest, t, d, vol, f) { var s = c.ac.createBufferSource(), gn = c.ac.createGain(), fl = c.ac.createBiquadFilter(); s.buffer = c.noise; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 2; gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(gn); gn.connect(dest); s.start(t, Math.random() * 0.5, d + 0.05); }
  var VOICE = {
    sitar: function (c, o, f, t, v) { note(c, o, 'sawtooth', f, t, 0.004, 0.9, v * 0.5, 0.94, [f * 6, f * 1.5, 4]); note(c, o, 'sawtooth', f * 2.003, t, 0.004, 0.5, v * 0.16, 0.94, [f * 9, f * 3, 6]); note(c, o, 'square', f * 0.5, t, 0.004, 0.25, v * 0.08); },
    flute: function (c, o, f, t, v) { note(c, o, 'triangle', f * 2, t, 0.05, 0.42, v * 0.4); note(c, o, 'sine', f * 4, t, 0.05, 0.2, v * 0.06); },
    horn: function (c, o, f, t, v) { note(c, o, 'sawtooth', f * 2, t, 0.08, 1.1, v * 0.22, 0, [f * 3, f * 2, 1.2]); note(c, o, 'sine', f, t, 0.05, 1.2, v * 0.4); },
    organ: function (c, o, f, t, v) { [1, 2, 3, 4].forEach(function (h, i) { note(c, o, 'sine', f * h, t, 0.5, 3.6, v * [0.3, 0.2, 0.1, 0.06][i]); }); note(c, o, 'sine', f * 1.498, t, 0.6, 3.4, v * 0.12); },
    glass: function (c, o, f, t, v) { note(c, o, 'sine', f * 2, t, 0.004, 2.2, v * 0.3); note(c, o, 'sine', f * 5.52, t, 0.004, 0.9, v * 0.08); note(c, o, 'sine', f * 2.01, t + 0.02, 0.01, 1.8, v * 0.12); },
    oud: function (c, o, f, t, v) { note(c, o, 'triangle', f, t, 0.003, 0.7, v * 0.5, 1.02, [f * 5, f * 1.2, 2]); note(c, o, 'sawtooth', f, t, 0.003, 0.3, v * 0.18, 1.02, [f * 7, f * 2, 3]); note(c, o, 'triangle', f * 2.004, t + 0.012, 0.003, 0.5, v * 0.2); if (Math.random() < 0.3) { note(c, o, 'triangle', f, t + 0.11, 0.003, 0.3, v * 0.26, 1.01, [f * 5, f * 1.5, 2]); note(c, o, 'triangle', f, t + 0.2, 0.003, 0.5, v * 0.3, 1.01, [f * 5, f * 1.2, 2]); } },
    ney: function (c, o, f, t, v) { note(c, o, 'sine', f * 2, t, 0.25, 1.9, v * 0.34, 0.97); note(c, o, 'triangle', f * 2, t + 0.02, 0.3, 1.6, v * 0.08, 0.97); noiseHit(c, o, t, 1.4, v * 0.05, f * 4); },
    blip: function (c, o, f, t, v) { note(c, o, 'square', f * 2, t, 0.003, 0.14, v * 0.16, 0.8); note(c, o, 'triangle', f, t, 0.003, 0.3, v * 0.25); }
  };
  var PERC = {
    tabla: function (c, o, t, s) { if (s % 4 === 0) note(c, o, 'sine', 92, t, 0.003, 0.32, 0.5, 1.9); else if (s % 4 === 2 || s % 8 === 7) { note(c, o, 'sine', 330, t, 0.002, 0.09, 0.2, 1.3); noiseHit(c, o, t, 0.04, 0.1, 2400); } else if (s % 8 === 3) note(c, o, 'sine', 247, t, 0.002, 0.12, 0.14, 1.2); },
    pluck: function (c, o, t, s) { if (s % 6 === 0) note(c, o, 'triangle', 98, t, 0.004, 0.4, 0.3); else if (s % 6 === 2 || s % 6 === 4) note(c, o, 'triangle', 196, t, 0.004, 0.16, 0.1); },
    anvil: function (c, o, t, s) { if (s % 8 === 0 || s % 8 === 3 || s % 8 === 4) { note(c, o, 'square', 2217, t, 0.001, 0.3, 0.07); note(c, o, 'sine', 3313, t, 0.001, 0.5, 0.08); note(c, o, 'sine', 1480, t, 0.001, 0.22, 0.07); noiseHit(c, o, t, 0.03, 0.2, 5000); } if (s % 8 === 6) noiseHit(c, o, t, 0.5, 0.07, 300); if (s % 16 === 0) note(c, o, 'sine', 55, t, 0.004, 0.5, 0.5, 1.6); },
    darbuka: function (c, o, t, s) { var k = s % 8, dum = function () { note(c, o, 'sine', 96, t, 0.003, 0.3, 0.5, 1.8); }, tek = function (v) { note(c, o, 'sine', 430, t, 0.002, 0.07, 0.2 * (v || 1), 1.25); noiseHit(c, o, t, 0.035, 0.1 * (v || 1), 3200); }; if (k === 0 || k === 4) dum(); else if (k === 1 || k === 3 || k === 6) tek(); else if (k === 7 && Math.random() < 0.5) tek(0.6); if (s % 32 === 30) { tek(0.7); note(c, o, 'sine', 430, t + 0.09, 0.002, 0.06, 0.12, 1.25); } if (s % 16 === 0) noiseHit(c, o, t, 0.3, 0.05, 6500); },
    bubble: function (c, o, t, s) { if (Math.random() < 0.3) note(c, o, 'sine', 300 + Math.random() * 500, t + Math.random() * 0.1, 0.004, 0.08, 0.1, 0.6); }
  };
  function musTick() { var c = A._ctx && A._ctx(), m = MUS[mus.kind]; if (!c || !m || !mus.gain) return; var spb = 60 / m.bpm / 2, now = c.ac.currentTime; if (mus.next < now) mus.next = now + 0.05;
    while (mus.next < now + 0.3) { var s = mus.step++, t = mus.next; mus.next += spb * (mus.kind === 'baker' && s % 2 ? 0.8 : mus.kind === 'baker' ? 1.2 : 1);
      if (m.perc) PERC[m.perc](c, mus.gain, t, s);
      if (m.drone && s % 16 === 0) m.drone.forEach(function (d, i) { note(c, mus.gain, 'sawtooth', m.root * 0.5 * Math.pow(2, d / 12), t + i * 0.3, 0.6, spb * 16, 0.05, 0, [600, 300, 1]); });
      var strong = s % 4 === 0; if (Math.random() < m.dens + (strong ? 0.25 : 0)) { mus.deg = Math.max(0, Math.min(m.scale.length - 1, mus.deg + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.25 ? 2 : 1))); if (s % 32 === 0) mus.deg = Math.random() < 0.5 ? 0 : 4 % m.scale.length; VOICE[m.voice](c, mus.gain, m.root * Math.pow(2, m.scale[mus.deg] / 12), t, strong ? 0.5 : 0.36); if (m.voice === 'organ') VOICE.organ(c, mus.gain, m.root * Math.pow(2, m.scale[(mus.deg + 2) % m.scale.length] / 12), t, 0.3); }
      if (m.voice2 && s % 16 === 8 && Math.random() < 0.7) VOICE[m.voice2](c, mus.gain, m.root * Math.pow(2, m.scale[Math.min(m.scale.length - 1, 3 + Math.floor(Math.random() * 5))] / 12), t, 0.5); } }
  A.roomMusic = function (kind) {
    if (kind === mus.kind) return; var c = A._ctx && A._ctx(); mus.kind = kind || null;
    if (mus.gain && c) { var og = mus.gain; og.gain.setTargetAtTime(0.0001, c.ac.currentTime, 0.5); setTimeout(function () { try { og.disconnect(); } catch (e) { /* gone */ } }, 2500); } mus.gain = null; if (mus.timer) { clearInterval(mus.timer); mus.timer = null; }
    if (!kind || !c || !MUS[kind]) return; mus.gain = c.ac.createGain(); mus.gain.gain.value = 0.0001; mus.gain.gain.setTargetAtTime(Math.max(0.0001, (COY.settings.music === undefined ? 0.6 : COY.settings.music) * 0.9), c.ac.currentTime, 0.8); mus.gain.connect(c.ac.destination); mus.step = 0; mus.next = 0; mus.deg = 3; mus.timer = setInterval(musTick, 90);
  };
  A.roomMusicNow = function () { return mus.kind; };
  var up0 = g.update;
  if (up0) g.update = function () { var r = up0.apply(g, arguments), ev = g.p && g.F && !g.run.over && COY.stateName === 'play' ? g.eventAt(g.p.x, g.p.y) : null; A.roomMusic(ev && !ev.dead && !ev.angry ? ev.kind : null); if (ev && !ev.met) { ev.met = 1; g.log('You step into the ' + EVENTS[ev.kind].n.toLowerCase() + '\u2019s room.', '#ffd9a0'); } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
