/* Crimes of Yore: what is under the cursor, and what E will do.
   Hover over anything (a creature, a person, a door, the locker, a thing on the floor, a fountain, a fire, a trap you have found) and the panel
   at the bottom names it and says what you can do with it. Stand beside something and the same panel lists what E does, in the order E does it.
   E also picks things up now (G still does). */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, UI = COY.ui;
  var LORE = { lectern: 'A lectern with a page on it', tombstone: 'A memorial stone', deadman: 'A dead man', wardmark: 'A ward scratched in the dust' };
  var PROPS = { brazier: ['A brazier', 'hot: do not walk into it'], campfire: ['A campfire', 'E beside it: cook raw meat or fish'], forge: ['A forge', 'E beside it: cook; strike off irons'], oven: ['An oven', 'E beside it: cook raw meat or fish'], anvil: ['An anvil', 'E beside it: strike off your irons'], well: ['A well', 'E beside it: drink and fill your waterskin'], trough: ['A water trough', 'E beside it: drink and fill your waterskin'], washstand: ['A washstand', 'E beside it: drink from the jug, fill your waterskin'], washtub: ['A washtub', 'E beside it: drink the wash water (it may be foul)'], bucket: ['A bucket', 'E beside it: drink what is in it'], snowdrift: ['A snowdrift', 'E beside it: melt snow to drink'], cask: ['A cask', 'E beside it: draw a cup of small beer'], poisonstill: ['A poisoner\u2019s still', 'E beside it: draw off a vial'], toadjar: ['A toad in a jar', 'E beside it: venom your blade on it'], alembic: ['An alembic', 'E beside it: take what is in it'], seep: ['A seep in the rock', 'E beside it: drink and fill your waterskin'], lodgechair: ['The Chair', 'three steps up, and nobody in it'], pillarjet: ['A pillar of jet', ''], pillarbone: ['A pillar of white stone', ''], lodgealtar: ['The stone', 'a book, a key with no teeth, a knotted cord'], lodgeclotheye: ['A hanging', 'an eye, shut'], lodgeclothsteps: ['A hanging', 'three steps and a plumb line'], lodgeclothkey: ['A hanging', 'a key with no teeth'], lodgeboard: ['The brethren\u2019s table', 'E beside it: eat and drink'], lodgehatch: ['A stair going down', 'E beside it: go down. Not unasked'], lodgesteps: ['The stair up', 'E beside it: go up'], stonecoffer: ['A stone coffer under a black pall', ''], stonecofferopen: ['The coffer, open', 'plain grey rock, giving its own light'], mementotable: ['A skull, a glass run out, a candle', ''], greatkeys: ['Every key on seven floors', 'the Gaol Master\u2019s board'], lashrack: ['A rack of lashes', 'whip, cat, birch and strap'], ironsrack: ['Irons, by size', 'manacles, a collar, a ball and chain'], gaolerpicture: ['A painting in a gilt frame', 'a woman in red, at her ease'], gaolerbed: ['The Gaol Master\u2019s bed', ''], gaolerstove: ['An iron stove', 'the only warm room on seven floors'], torch: ['A wall torch', 'E beside it: cook raw meat or fish'] };
  var PERIL = { fountain: ['A fountain', 'E beside it: drink (it may bless or curse)'], swordstone: ['A sword in a stone', 'E beside it: try to draw it'], fairyring: ['A fairy ring', 'step in at your own risk'], lava: ['Lava', 'it burns'], web: ['A web', 'it holds'], vent: ['A flame vent', 'it fires in bursts: time your step'], boulder: ['A boulder', 'on a pressure plate'], teleport: ['A teleport stone', 'step on it'] };
  function doorText(d) { return d.gaoler ? ['The Gaol Master\u2019s door, barred within', 'E beside it: put your shoulder to it. Or strike it'] : d.imp === 'rubble' ? ['The way is blocked: fallen stone', 'E beside it: drag it clear (slow, loud; quicker with a pick)'] : d.imp ? ['The way is blocked: a barricade', 'E beside it: pull it apart, or break it down'] : d.state === 'locked' ? ['A locked door', d.key && D.ITEMS[d.key] ? 'E beside it: needs the ' + D.ITEMS[d.key].n + ', or pick it' : 'E beside it: pick the lock'] : ['A door, shut', 'E beside it, or walk into it: open']; }
  function objText(o) { var n = g.objName ? g.objName(o) : o.type; return o.type === 'portal' ? [n, o.open ? 'E beside it: go' : 'E beside it: ' + (o.lock === 'pick' ? 'pick the lock' : o.lock === 'lever' ? 'grated: find the lever' : o.lock === 'boss' ? 'barred' : o.lock === 'worn' ? 'break the old lock (slow, loud)' : 'locked')] : o.type === 'chest' ? [o.open ? 'An empty chest' : 'A chest' + (o.locked ? ' (locked)' : ''), o.open ? '' : 'E beside it: open'] : o.type === 'lever' ? ['A lever', 'E beside it: pull'] : o.type === 'altar' ? ['An altar', 'E beside it: pray or offer'] : o.type === 'throne' ? ['A throne', 'E beside it: sit'] : o.bones ? ['The grave of ' + o.bones.name, 'E beside it: dig'] : [n, 'E beside it: use']; }
  g.hoverInfo = function () { var h = g.hover, p = g.p, F = g.F; if (!p || !F || g.overlay || g.dialog || g.shop) return null; var mx = UI.mx, my = UI.my; if (my < 24 || my > (g.HUD_Y || 9999)) return null;
    var w = g.s2w(mx, my), i, near = function (q, r) { return Math.hypot(q.x - w.x, q.y - w.y) < r; }, seen = function (q) { var ix = Math.floor(q.y) * F.n + Math.floor(q.x); return F.seen[ix]; };
    if (h && h.foe) { var e = h.foe; return { name: (e.n || e.def.n) + '  ' + Math.ceil(e.hp) + '/' + e.maxHp + (e.aware < 2 ? '  (has not seen you)' : ''), hint: g.hostile(e) ? 'click or Space: attack' : (g.calmText ? g.calmText(e) : 'not hostile'), col: g.hostile(e) ? '#ff9070' : '#d8c890' }; }
    for (i = 0; i < g.allies.length; i++) { var a = g.allies[i]; if (!a.dead && near(a, 0.7)) return { name: (a.n || a.def.n) + '  ' + Math.ceil(a.hp) + '/' + a.maxHp, hint: 'yours. click, or E beside: talk', col: '#80e0a0' }; }
    if (h && h.npc) return { name: h.npc.n || h.npc.def.n, hint: 'E beside them: talk', col: '#ffe9a0' };
    var LK = F.jail && F.jail.locker; if (LK && seen(LK) && near(LK, 1.0)) return { name: 'The gaoler\u2019s locker', hint: LK.open ? 'empty: you have your things' : 'E beside it: take back your things', col: '#ffd878' };
    if (h && h.obj) { var ot = objText(h.obj); return { name: ot[0], hint: ot[1], col: '#ffe9a0' }; }
    if (h && h.item) { var it = h.item.it; return { name: g.itemName(it), hint: it.shop ? g.price(g.baseCost(it)) + ' gold. E on it: buy' : it.owner ? 'not yours' : 'E on it: pick up', col: '#d8d0b8' }; }
    if (h && h.door) { var dt = doorText(h.door); return { name: dt[0], hint: dt[1], col: '#ffe9a0' }; }
    if (F.lore) for (i = 0; i < F.lore.length; i++) if (seen(F.lore[i]) && near(F.lore[i], 0.8)) { var Lo = F.lore[i]; return { name: LORE[Lo.prop] || (Lo.kind === 'page' ? LORE.lectern : Lo.kind === 'bones' ? 'What is left of someone' : 'Something written'), hint: 'E beside it: read', col: '#c0a0ff' }; }
    if (F.perils) for (i = 0; i < F.perils.length; i++) { var q = F.perils[i]; if (PERIL[q.type] && !q.gone && seen(q) && near(q, 0.8)) return { name: PERIL[q.type][0], hint: PERIL[q.type][1], col: '#ffb090' }; }
    for (i = 0; i < F.traps.length; i++) { var t = F.traps[i]; if (t.found && !t.sprung && near(t, 0.7)) return { name: 'A ' + t.type + ' trap', hint: t.mine ? 'yours' : 'E beside it: disarm', col: '#ff9070' }; }
    for (i = 0; i < F.props.length; i++) { var pr = F.props[i]; if (PROPS[pr.id] && !pr.broken && seen(pr) && near(pr, 0.75)) return { name: PROPS[pr.id][0], hint: PROPS[pr.id][1], col: '#d8d0b8' }; }
    if (h && h.self) return { name: g.run.name, hint: 'click: speak', col: '#a0d0ff' };
    return null; };
  D.HINTS = { lore: LORE, props: PROPS, peril: PERIL };   /* v0.52: what things are called, for whoever needs to call them something else (src/trip.js) */
  var hooked = false;
  function install() {
    var cx0 = g.context;
    g.context = function () { var out = cx0.apply(g, arguments), p = g.p, F = g.F, i, k, extra = [];
      var dr = null, dd0 = 1.5; for (k in F.doors) { var q = F.doors[k], qd = Math.hypot(q.x + 0.5 - p.x, q.y + 0.5 - p.y); if (g.shut(q) && qd < dd0) { dd0 = qd; dr = q; } }
      if (dr && dr.state !== 'locked') extra.push(['E', 'Open the door']);
      var LK = F.jail && F.jail.locker; if (LK && !LK.open && g.dist(LK, p) < 1.8 && g.reach(LK.x, LK.y)) extra.push(['E', 'Open the gaoler\u2019s locker: your things']);
      var person = g.npcs.some(function (n) { return !n.dead && g.dist(n, p) < 1.4; }), thing = F.objs.some(function (o) { return !o.gone && g.dist(o, p) < 1.2; });
      if (!person && !thing) {
        if (F.lore) for (i = 0; i < F.lore.length; i++) if (g.dist(F.lore[i], p) < 1.5 && g.reach(F.lore[i].x, F.lore[i].y)) { extra.push(['E', 'Read: ' + (LORE[F.lore[i].prop] || 'what is written here').replace(/^A /, 'the ').replace(/^An /, 'the ')]); break; }
        if ((p.ball || p.manacled) && F.props.some(function (q) { return /anvil|forge/.test(q.id) && g.dist(q, p) < 1.8; })) extra.push(['E', 'Strike off your irons on the anvil']);
        var nearP = function (re, r) { return F.props.some(function (q) { return re.test(q.id) && !q.broken && g.dist(q, p) < r; }); }, per = function (ty) { return F.perils && F.perils.some(function (q) { return q.type === ty && !q.gone && g.dist(q, p) < 1.7; }); };
        if (per('fountain')) extra.push(['E', 'Drink from the fountain']); if (per('swordstone')) extra.push(['E', 'Try to draw the sword']);
        var raw = p.inv.some(function (it) { return D.ITEMS[it.k].raw; }); if (raw && nearP(/^(campfire|forge|oven|torch|cavepaint)$/, 1.7)) extra.push(['E', 'Cook what is raw over the fire']);
        else if ((!g.waterNeed || g.waterNeed()) && (nearP(/^well$/, 1.7) || (F.nearWater && F.nearWater(p.x, p.y, 1.1)))) extra.push(['E', 'Drink, and fill your waterskin']); }
      out = extra.concat(out); var other = out.some(function (l) { return l[0] === 'E'; });
      out.forEach(function (l) { if (l[0] === 'G') { l.pick = 1; if (!other && !/Shift\+G/.test(l[1])) l[0] = 'E'; else if (!other) { l[0] = 'E'; l[1] = l[1].replace('Shift+G steal', 'Shift+G steal'); } } });
      return out; };
    // E picks up when there is nothing else for it to do
    var int0 = g.interact;
    g.interact = function () { var lines = g.context(), pick = lines.filter(function (l) { return l.pick; })[0]; if (pick && pick[0] === 'E') return g.pickup(); return int0.apply(g, arguments); };
  }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
})(typeof window !== 'undefined' ? window : globalThis);
