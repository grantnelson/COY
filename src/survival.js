/* CRIMES OF YORE — staying alive, in the manner of the old roguelikes.
   Thirst beside hunger. Food that goes stale and then rots. Raw meat that turns the gut, and fire to cook it on.
   Things that come out of the dark if you stay in one place. A world that grows with you so it never gets easy.
   Magic gear that will not tell you what it is. And the places a dungeon keeps for the unwary: fountains, teleport
   stones, boulders on a plate, deep water, lava, webs, flame vents, and the venom of spiders. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, bx = R3.box, cp = R3.cap, sp = R3.sph;
  function I(k, cls, n, o) { o.id = k; o.k = k; o.cls = cls; o.n = n; if (o.p === undefined) o.p = 0; if (o.w === undefined) o.w = 1; if (o.cost === undefined) o.cost = 10; D.ITEMS[k] = o; }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  // ------------------------------------------------------------------ things to eat, drink and be cured by
  I('waterskin', 'food', 'waterskin', { nut: 0, drink: 450, skin: 1, cost: 14, p: 3 });
  I('cookedmeat', 'food', 'roast meat', { nut: 420, cost: 12, p: 1, keep: 2400 });
  I('cookedfish', 'food', 'grilled fish', { nut: 330, cost: 10, p: 0, keep: 2100 });
  I('antivenom', 'food', 'vial of antivenom', { nut: 0, drink: 40, cure: 1, cost: 45, p: 2, w: 0.2 });
  var KEEP = { meat: 900, fish: 720, apple: 2400, bread: 3000, cheese: 4200, mushroom: 1800, pie: 1500 };   // seconds of game time before it is rotten
  Object.keys(KEEP).forEach(function (k) { if (D.ITEMS[k]) D.ITEMS[k].keep = KEEP[k]; });
  g.freshness = function (it) { var d = D.ITEMS[it.k]; if (!d || d.cls !== 'food' || !d.keep || it.born === undefined || !g.run) return 0; var a = (g.run.time - it.born) / d.keep; return a < 0.6 ? 0 : a < 1 ? 1 : 2; };   // 0 fresh, 1 stale, 2 rotten
  var mk0 = g.mkItem; g.mkItem = function (k) { var it = mk0.apply(g, arguments), d = D.ITEMS[it.k]; if (d && d.cls === 'food') { if (g.run) it.born = g.run.time; if (d.skin && it.charges === undefined) it.charges = 3; } return it; };
  var nm0 = g.itemName; g.itemName = function (it, plain) {
    if (it.unid && it.rar) return 'unidentified ' + (D.RARITY_L && D.RARITY_L[it.rar] ? D.RARITY_L[it.rar].n.toLowerCase() + ' ' : '') + D.ITEMS[it.k].n + (it.size ? ' (' + (it.sizeN || 'ill-sized') + ')' : '');
    var s = nm0.apply(g, arguments), f = g.freshness(it), d = D.ITEMS[it.k]; if (f) s = (f === 1 ? 'stale ' : 'rotten ') + s; if (d && d.skin) s += ' (' + (it.charges || 0) + '/3)'; return s; };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { var d = D.ITEMS[it.k]; return d && d.cls === 'food' && d.drink ? 'Drink' : vb0.apply(g, arguments); };
  function vomit(why) { var p = g.p; p.nut = Math.max(0, p.nut - 220); p.water = Math.max(0, p.water - 160); g.status(p, 'poison', 9, p.d.maxHp * 0.02); g.status(p, 'slow', 6); g.log(why, '#ff9060'); }
  var eat0 = g.eat;
  g.eat = function (it) {
    var p = g.p, d = D.ITEMS[it.k], f = g.freshness(it);
    if (d.drink) {   // a drink
      if (g.wearing('a_strangle')) { g.log('You cannot swallow.', '#ff9060'); return; }
      if (d.skin) { if (!it.charges) { g.log('The waterskin is empty. Fill it at water, a well or a fountain.', '#ff9060'); return; } it.charges--; } else g.take(it);
      p.water = Math.min(1000, p.water + d.drink); if (d.nut) p.nut = Math.min(2000, p.nut + d.nut); A.sfx('potion');
      if (d.cure) { p.venom = 0; delete p.st.poison; g.log('It burns going down. The venom lets go of you.', '#a0e0a0'); } else if (it.k === 'ale') { g.log('Thin, sour, wonderful.', '#c8c0a8'); if (g.rng() < 0.25) g.status(p, 'confuse', 6); } else g.log('You drink.', '#a0d0ff'); return; }
    if (f === 2) { g.take(it); A.sfx('potion'); p.nut = Math.min(2000, p.nut + d.nut * 0.3); if (g.flag('wildling') || g.rng() < 0.35 + g.attr('end') * 0.02) g.log('It was rotten. You keep it down, somehow.', '#c8c0a8'); else vomit('Rotten. Your gut throws it back, and more besides.'); return; }
    var n0 = p.nut; eat0.apply(g, arguments); if (f === 1) { p.nut = n0 + (p.nut - n0) * 0.7; g.log('It was stale.', '#a8a0b0'); }
    if (d.raw && it.born !== undefined && d.keep && (g.run.time - it.born) / d.keep > 0.4 && !g.flag('wildling') && g.rng() < 0.35) vomit('That meat had turned. You are sick.');
  };
  var quaff0 = g.quaff; if (quaff0) g.quaff = function (it) { var k = it.k, r = quaff0.apply(g, arguments); g.p.water = Math.min(1000, g.p.water + (k === 'water' ? 450 : 140)); return r; };
  var start0 = g.start;
  g.start = function () { var r = start0.apply(g, arguments), p = g.p; p.water = 1000; p.breath = 100; p.venom = 0; g.shadowT = 50; g.give(g.mkItem('waterskin', { buc: 0 }), true); g.run.known.waterskin = true; var bd0 = g.mkItem('bandage', { buc: 0 }); bd0.q = 1; bd0.buc = 0; g.give(bd0, true);   /* v0.13.2: one bandage in every locker */ ['cookedmeat', 'cookedfish', 'antivenom', 'pie', 'ale'].forEach(function (k) { g.run.known[k] = true; }); return r; };

  // ------------------------------------------------------------------ magic gear keeps its secrets until it is identified
  var ld0 = g.lootDrop; if (ld0) g.lootDrop = function (e) { var it = ld0.apply(g, arguments); if (it && it.rar > 0) { it.unid = 1; it.id = false; } return it; };
  var id0 = g.identify; g.identify = function (it) { if (it) it.unid = 0; return id0.apply(g, arguments); };
  var desc0 = g.lootDesc; if (desc0) g.lootDesc = function (it) { return it.unid ? 'Its properties are unknown. Read a scroll of identify, or pay someone who knows.' : desc0.apply(g, arguments); };

  // ------------------------------------------------------------------ the world grows with you
  g.xpNeed = function () { return Math.round(30 * Math.pow(g.p.lvl, 1.92) + 6 * g.p.lvl); };
  g.threat = function () { return g.p ? 1 + Math.min(1.5, g.run.time / 60 * 0.013) : 1; };   // the world hardens with the hours, not with a level
  // The sheets were written for a hero who gained levels. There are none now, so the weak are raised a great deal and the strong (already deadly) hardly at all.
  D.FOE_HP = [1.3, 2.3, 5]; D.FOE_DMG = [1.0, 2.0, 4];   // floor, extra for a first-level creature, how fast the extra fades with creature level
  D.foeHp = function (lv) { var v = D.FOE_HP[0] + D.FOE_HP[1] * Math.exp(-(lv - 1) / D.FOE_HP[2]); return D.FOE_CAP ? Math.min(D.FOE_CAP[0], v) : v; }; D.foeDmg = function (lv) { var v = D.FOE_DMG[0] + D.FOE_DMG[1] * Math.exp(-(lv - 1) / D.FOE_DMG[2]); return D.FOE_CAP ? Math.min(D.FOE_CAP[1], v) : v; };
  // How long a floor leaves you alone before things start crawling out of the dark behind you. A new prisoner needs a minute's rest after every fight, so the first
  // floors give more time and send their things less often (v0.13.2). From the fourth stage of the road on, it is as it was: two minutes.
  D.LINGER_GRACE = [360, 120, 240, 60]; D.LINGER_EARLY = [3, 1.5];   // the row you wake on; any other floor; extra on the first stage; how much of that extra each later stage takes away. Below stage 3, arrivals are 1.5 times further apart
  D.lingerGrace = function (home, tier) { return home ? D.LINGER_GRACE[0] : D.LINGER_GRACE[1] + Math.max(0, D.LINGER_GRACE[2] - tier * D.LINGER_GRACE[3]); };
  D.REST_RATE = 0.015;   // share of your health and Focus that a second of rest gives back (was 0.012)
  D.START_EASE = [0.8, 0.8];   // v0.13.3: a little of the edge put back (it was 0.75, 0.7)   // the row you wake on is the jail's dregs: a little less health, a little less bite, while you find your feet
  D.SPELL_POWER = 0.5; D.SPELL_COST = 1.6; D.BLOOD_COST = 1.6; D.CAST_TIME = 1.4; D.FOCUS_REGEN = 0.5;
  D.SPELLS.forEach(function (sp) { if (sp.fp) sp.fp = Math.round(sp.fp * D.SPELL_COST); if (sp.hp) sp.hp = Math.round(sp.hp * D.BLOOD_COST); });
  var act0 = g.act, cast0 = g.cast, spelling = 0; g.act = function (name, dur, fn, at) { return act0.call(g, name, spelling ? dur * D.CAST_TIME : dur, fn, at); };   // spells only: prayers and wands are as quick as they were
  g.cast = function () { spelling = 1; try { return cast0.apply(g, arguments); } finally { spelling = 0; } };
  var sf0 = g.spawnFoe;
  g.spawnFoe = function (id, x, y, o) { var e = sf0.apply(g, arguments); if (!e || !g.p || e.tame || (e.def.tags || '').indexOf('pet') >= 0 || (e.def.tags || '').indexOf('vendor') >= 0) return e; var t = g.threat(), lvF = e.def.lv || 1, home = g.F && g.run && g.F.id === g.run.startFid && !D.noEase, hm = D.foeHp(lvF) * t * (home ? D.START_EASE[0] : 1); e.maxHp = Math.round(e.maxHp * hm); e.hp = Math.round(e.hp * hm); e.dmgMul = (e.dmgMul || 1) * D.foeDmg(lvF) * (1 + (t - 1) * 0.7) * (home ? D.START_EASE[1] : 1); e.threat = t; return e; };   // every creature is tougher than its sheet says: a fight should be a struggle

  // ------------------------------------------------------------------ scenery for the perils
  var STONE = M([122, 120, 130], 0.1, 8, { n: 0.5 }), DSTONE = M([70, 68, 80], 0.1, 8, { n: 0.5 });
  function glow(c, e) { return M(c, 0.2, 8, { e: e === undefined ? 1 : e }); }

  // ------------------------------------------------------------------ building the perils into a floor
  var DX8 = [1, -1, 0, 0, 1, 1, -1, -1], DY8 = [0, 0, 1, -1, 1, -1, 1, -1];
  function addProp(F, id, x, y, o) { var n = F.n, p = { id: id, v: 0, x: x, y: y, rot: 0 }; if (o) for (var q in o) p[q] = o[q]; F.props.push(p); if (R3.PROP_SOLID[id]) F.block[Math.floor(y) * n + Math.floor(x)] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) { p.lt = { x: x, y: y, r: lt[3], c: lt, warm: lt[0] > lt[2], fire: false, flick: 0.2 }; F.lights.push(p.lt); } return p; }
  function clearSpot(F, rng, minD) { var n = F.n; for (var t = 0; t < 240; t++) { var x = rng.int(3, n - 4), y = rng.int(3, n - 4), i = y * n + x, ok = true; if (F.wall[i] || F.water[i] || F.block[i] || F.doors[i] || F.d0[i] < minD || F.room[i]) continue;
      for (var d = 0; d < 8 && ok; d++) { var j = (y + DY8[d]) * n + x + DX8[d]; if (F.wall[j] || F.block[j] || F.doors[j] || F.water[j]) ok = false; }
      for (d = 0; d < F.objs.length && ok; d++) if (Math.abs(F.objs[d].x - x) + Math.abs(F.objs[d].y - y) < 4) ok = false; for (d = 0; d < F.props.length && ok; d++) if (Math.abs(F.props[d].x - x) + Math.abs(F.props[d].y - y) < 2) ok = false;
      if (ok && Math.abs(F.start.x - x) + Math.abs(F.start.y - y) > 7) return { x: x + 0.5, y: y + 0.5 }; } return null; }
  var gen0 = COY.genFloor;
  COY.genFloor = function (run, fid) {
    var F = gen0.apply(this, arguments), rng = COY.RNG(F.seed ^ 0x7e21), def = F.def, n = F.n, s, i, first = fid === (run.startFid || 'cells#0'), hot = /cave|dwarf|canyon|pit|tunnel|maze/.test(def.style), webby = def.foes.some(function (f) { return /spider|lurker/.test(f[0]); });
    F.perils = []; F.linger = 0;
    // deep water: a water tile with water on every side
    F.deep = new Uint8Array(n * n); for (i = n + 1; i < n * n - n - 1; i++) if (F.water[i] && F.water[i - 1] && F.water[i + 1] && F.water[i - n] && F.water[i + n]) F.deep[i] = 1;
    if (!first && rng.chance(0.14)) { s = clearSpot(F, rng, 14); if (s) F.perils.push({ type: 'fountain', x: s.x, y: s.y, uses: rng.int(3, 5), prop: addProp(F, 'fountain', s.x, s.y) }); }
    if (!first && rng.chance(def.out ? 0.16 : 0.05)) { s = clearSpot(F, rng, 12); if (s) F.perils.push({ type: 'fairyring', x: s.x, y: s.y, prop: addProp(F, 'fairyring', s.x, s.y) }); }
    if (F.tier >= 2 && rng.chance(0.05)) { s = clearSpot(F, rng, 16); if (s) F.perils.push({ type: 'swordstone', x: s.x, y: s.y, need: 13 + Math.min(5, Math.floor(F.tier / 6)), prop: addProp(F, 'swordstone', s.x, s.y) }); }
    if (!first && rng.chance(0.16)) { var a = clearSpot(F, rng, 10), b = a && clearSpot(F, rng, Math.min(60, F.pathLen * 0.5 || 30)); if (a && b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 12) { var pa = { type: 'telepad', x: a.x, y: a.y, prop: addProp(F, 'telepad', a.x, a.y) }, pb = { type: 'telepad', x: b.x, y: b.y, prop: addProp(F, 'telepad', b.x, b.y) }; pa.to = pb; pb.to = pa; F.perils.push(pa, pb); } }
    if (!first && rng.chance(0.22 + F.tier * 0.01)) {   // a boulder on a lane, and the plate that looses it. Both in plain sight.
      for (var t = 0; t < 30; t++) { s = clearSpot(F, rng, 16); if (!s) break; var dir = rng.int(0, 3), ox = [1, -1, 0, 0][dir], oy = [0, 0, 1, -1][dir], len = 0, x = Math.floor(s.x), y = Math.floor(s.y);
        while (len < 9) { var j = (y + oy * (len + 1)) * n + x + ox * (len + 1); if (F.wall[j] || F.block[j] || F.doors[j] || F.water[j] || F.room[j]) break; len++; }
        if (len >= 5) { var pd = rng.int(4, Math.min(len, 7)); F.perils.push({ type: 'boulder', x: s.x, y: s.y, ox: ox, oy: oy, px: s.x + ox * pd, py: s.y + oy * pd, armed: 1, prop: addProp(F, 'boulder', s.x, s.y), plate: addProp(F, 'plate', s.x + ox * pd, s.y + oy * pd) }); break; } } }
    if (!first && (hot || F.tier >= 6) && rng.chance(hot ? 0.5 : 0.15)) for (i = 0, t = rng.int(2, 5); i < t; i++) { s = clearSpot(F, rng, 12); if (s) F.perils.push({ type: 'lava', x: s.x, y: s.y, prop: addProp(F, 'lava', s.x, s.y) }); }
    if (webby) for (i = 0, t = rng.int(2, 5); i < t; i++) { s = clearSpot(F, rng, 10); if (s) F.perils.push({ type: 'web', x: s.x, y: s.y, prop: addProp(F, 'web', s.x, s.y) }); }
    if (!first && rng.chance(0.2 + def.trap * 0.12)) for (i = 0, t = rng.int(1, 3); i < t; i++) { s = clearSpot(F, rng, 12); if (s) F.perils.push({ type: 'vent', x: s.x, y: s.y, t: rng.range(0, 4), prop: addProp(F, 'vent', s.x, s.y) }); }
    F.spawn.foes.concat(F.spawn.npcs).forEach(function (q) { var t2 = 0, x0 = q.x, y0 = q.y; while (!F.free(q.x, q.y, D.FOES[q.id] && D.FOES[q.id].big ? 0.55 : 0.34) && t2 < 160) { t2++; q.x = x0 + Math.cos(t2 * 2.4) * (0.3 + t2 * 0.06); q.y = y0 + Math.sin(t2 * 2.4) * (0.3 + t2 * 0.06); } if (!F.free(q.x, q.y, 0.3)) { var rs = F.randSpot(rng, 8); q.x = rs.x; q.y = rs.y; } });
    if (!first) for (i = 0, t = Math.round(def.trap * (F.tier >= 4 ? 1.6 : 0.8)); i < t; i++) { var tp = F.randSpot(rng, 10); F.traps.push({ x: tp.x, y: tp.y, type: rng.pick(F.tier >= 4 ? ['spike', 'dart', 'gas', 'bear', 'alarm', 'teleport'] : ['spike', 'bear', 'alarm', 'dart']), found: false }); }
    return F;
  };
  g.canSwim = function () { var p = g.p, b = p.eq.body, f = p.eq.feet, heavy = (b && (D.ITEMS[b.k].w >= 5 || /plate|chain|mail/.test(b.k))) || (f && f.k === 'ironboots'); return !heavy && (g.run.know === 'fishing' || g.flag('wildling') || g.attr('end') >= 4); };

  // ------------------------------------------------------------------ drinking where there is water; cooking where there is fire
  var int0 = g.interact;
  g.interact = function () {
    var p = g.p, F = g.F, i, near = function (list, r) { var best = null, bd = r; for (var q = 0; q < list.length; q++) { var d = g.dist(list[q], p); if (d < bd && !list[q].gone && !list[q].broken) { bd = d; best = list[q]; } } return best; };
    var person = near(g.npcs.filter(function (n) { return !n.dead; }), 1.4), thing = near(F.objs, 1.2); if (person || thing) return int0.apply(g, arguments);
    var fo = F.perils && near(F.perils.filter(function (q) { return q.type === 'fountain'; }), 1.7);
    if (fo) return g.act('search', 0.8, function () { g.drinkFountain(fo); });
    var ss = F.perils && near(F.perils.filter(function (q) { return q.type === 'swordstone'; }), 1.7);
    if (ss) return g.act('search', 1.5, function () { g.pullSword(ss); });
    var fire = near(F.props.filter(function (q) { return /campfire|forge|oven|torch|cavepaint/.test(q.id); }), 1.7), raw = p.inv.filter(function (it) { return D.ITEMS[it.k].raw && g.freshness(it) < 2; })[0];
    if (fire && raw) return g.act('search', 1.6, function () { var k = raw.k === 'fish' ? 'cookedfish' : 'cookedmeat'; g.take(raw); g.give(g.mkItem(k, { buc: raw.buc }), true); A.sfx('cast'); g.log('You hold it over the fire until it stops being raw.', '#ffd9a0'); });
    var well = near(F.props.filter(function (q) { return q.id === 'well'; }), 1.7), wet = F.nearWater && F.nearWater(p.x, p.y, 1.1);
    if ((well || wet) && g.drinkAt) { if (g.waterNeed()) return g.drinkAt(well ? 'well' : 'wet'); return int0.apply(g, arguments); }   /* v0.40: one way to drink (src/water.js); nothing is drunk that is not wanted */
    if (well || wet) return g.act('search', 0.8, function () { var foul = !well && /pit|lab|tunnel|alley|shanty/.test(F.def.style); p.water = 1000; p.inv.forEach(function (it) { if (it.k === 'waterskin') it.charges = 3; }); A.sfx('potion'); if (foul && !g.flag('wildling') && g.rng() < 0.3) vomit('The water was foul. You are sick.'); else g.log(well ? 'Cold, clean well water. You drink and fill your skin.' : 'You drink your fill and top up the waterskin.', '#a0d0ff'); });
    return int0.apply(g, arguments);
  };
  // the sword in the stone: it comes for the strong, and it remembers who has tried
  g.pullSword = function (ss) {
    var p = g.p, F = g.F, str = g.attr('str');
    if (ss.tried === str) { g.log('It will not move for you. Not as you are now.', '#a8a0b0'); return false; } ss.tried = str;
    if (str + g.rng() * 3 >= ss.need) { ss.gone = 1; ss.prop.id = 'swordstoneempty'; if (ss.prop.lt) { var ix = F.lights.indexOf(ss.prop.lt); if (ix >= 0) F.lights.splice(ix, 1); } var sw = g.lootify(g.mkItem('longsword', { buc: 1 }), 24 + (F.tier || 0) * 2, 0, 2); sw.unid = 0; sw.id = true; sw.bknown = true; g.give(sw, true); A.sfx('level'); g.burst(ss.x, ss.y, '#ffe9a0', 24); if (g.shake) g.shake(3); g.log('The blade comes free as if it had only been waiting to be asked. ' + g.itemName(sw) + ' is yours.', '#ffd060'); return true; }
    g.exercise('str', 2); g.log('You heave until your palms split. The stone keeps its sword. It wants a stronger hand than yours (' + str + ' strength; come back changed).', '#ff9060'); return false;
  };
  // a ring of mushrooms: the fair folk are not kind, only fair
  function fairyRing(q) {
    var p = g.p, F = g.F, r = g.rng(), run = g.run; q.gone = 1; q.prop.id = 'fairyringdim'; if (q.prop.lt) { var ix = F.lights.indexOf(q.prop.lt); if (ix >= 0) F.lights.splice(ix, 1); } A.sfx('cast'); g.burst(p.x, p.y, '#b0ffc0', 18);
    if (r < 0.34) { g.heal(p.d.maxHp * 0.5); g.luck(1); p.venom = 0; delete p.st.poison; g.log('You step into the ring and the air sings. Your hurts close. Somewhere, something small is laughing.', '#b0ffc0'); }
    else if (r < 0.54) { var it = g.lootDrop && g.lootDrop({ def: { boss: 1, lv: 8 + (F.tier || 0), rig: 'human', P: {}, n: 'the fair folk', tags: '' }, n: 'the fair folk', x: q.x, y: q.y }); g.log(it ? 'When you look down there is a gift in the grass, and no one to thank.' : 'The mushrooms bow, and that is all.', '#b0ffc0'); }
    else if (r < 0.74) { var ts = F.randSpot(g.rng, 10); if (ts) { p.x = ts.x; p.y = ts.y; p.path = null; F.fogDirty = true; g.burst(p.x, p.y, '#b0ffc0', 14); } run.time += 90; g.log('The ring turns once. You are somewhere else, and it is later than it was.', '#c0b0ff'); }
    else if (r < 0.9) { g.status(p, 'held', 3); p.nut = Math.max(60, p.nut - 260); p.water = Math.max(120, p.water - 260); g.log('You dance. You cannot stop dancing. When the music lets you go you are ravenous.', '#ff9060'); }
    else { g.luck(-2); for (var i = 0; i < 2; i++) { var sp3 = g.spotNear ? g.spotNear(3, 6) : null; if (sp3) { var e = g.spawnFoe(F.def.foes[0][0], sp3.x, sp3.y, {}); if (e) e.aware = 2; } } g.log('The ring was not empty. You have trodden on someone\u2019s table, and they have called the neighbours.', '#ff5030'); }
  }
  g.drinkFountain = function (fo) {
    var p = g.p, r = g.rng(), F = g.F; p.water = 1000; p.inv.forEach(function (it) { if (it.k === 'waterskin') it.charges = 3; }); A.sfx('potion'); fo.uses--;
    if (r < 0.5) { g.heal(p.d.maxHp * 0.12); g.log('The water is cold and tastes of stone. You feel better.', '#a0d0ff'); }
    else if (r < 0.64 && D.NPC.nymph && !fo.nymph) { fo.nymph = 1; var a = g.rng() * 6.28, n = g.addNpc('nymph', fo.x + Math.cos(a) * 1.3, fo.y + Math.sin(a) * 1.3, {}); if (!F.free(n.x, n.y, 0.3)) { n.x = p.x; n.y = p.y; } g.burst(n.x, n.y, '#a0e0ff', 14); g.log('The water stirs, and a nymph rises out of it, wringing out her hair.', '#a0e0ff'); }
    else if (r < 0.72) { g.luck(1); g.log('You see a coin at the bottom, and your reflection winks at you. You feel lucky.', '#ffd060'); }
    else if (r < 0.8) { g.status(p, 'sight', 90); if (g.searchAround) g.searchAround(10, true); g.log('The water clears your eyes. Hidden things stand out.', '#a0e0a0'); }
    else if (r < 0.88) { for (var i = 0; i < 2; i++) { var e = g.spawnFoe(D.FOES.slime ? 'slime' : F.def.foes[0][0], fo.x + (i ? 1.2 : -1.2), fo.y + 1.1, {}); if (e) e.aware = 2; } g.log('Something that was not water pours over the rim.', '#ff9060'); }
    else if (r < 0.94) { var c = p.inv.filter(function (it) { return it.buc < 0; })[0]; if (c) { c.buc = 0; c.bknown = true; g.log('You rinse the ' + g.itemName(c) + '. Something dark washes out of it.', '#a0e0a0'); } else g.log('The water is only water.', '#a0d0ff'); }
    else { vomit('The water was bad. You are sick.'); }
    if (fo.uses <= 0) { fo.gone = 1; fo.prop.id = 'fountaindry'; if (fo.prop.lt) { var ix = F.lights.indexOf(fo.prop.lt); if (ix >= 0) F.lights.splice(ix, 1); } g.log('The fountain gutters and runs dry.', '#a8a0b0'); }
  };

  // ------------------------------------------------------------------ venom
  var fs0 = g.foeStrike;
  if (fs0) g.foeStrike = function (e) { var p = g.p, h0 = p.hp, r = fs0.apply(g, arguments); if (p.hp < h0 && /spider|lurker/.test(e.id) && !g.wearing('a_poison') && g.rng() < 0.6) { p.venom = Math.min(6, (p.venom || 0) + 1); p.venomT = 14; g.log(p.venom >= 4 ? 'The venom is in your blood now. Your limbs are going numb.' : 'Fangs. Something cold spreads from the bite.', '#c060ff'); } return r; };

  // ------------------------------------------------------------------ the clock of the body, and what the dark sends
  g.hudTags = function (tags) { var p = g.p; if (p.water !== undefined && p.water < 300) tags.push([p.water <= 0 ? 'DYING OF THIRST' : p.water < 100 ? 'PARCHED' : 'THIRSTY', '#60b0ff']); if (p.venom > 0) tags.push(['VENOM ' + p.venom, '#c060ff']); if (p.breath < 100 && g.F.deep && g.F.deep[Math.floor(p.y) * g.F.n + Math.floor(p.x)]) tags.push([g.canSwim() ? 'SWIMMING' : 'DROWNING', '#60d0ff']); };
  var sim0 = g.sim;
  g.sim = function (dt) {
    sim0.apply(g, arguments); var p = g.p, F = g.F, run = g.run, i; if (!p || !F || run.over) return;
    // thirst
    if (p.water === undefined) p.water = 1000; var hot = g.temp ? g.temp() > 30 : false, was = p.water; p.water -= dt * 0.62 * (hot ? 1.5 : 1) * (p.st.poison ? 1.2 : 1);
    if (was >= 300 && p.water < 300) g.log('You are thirsty.', '#60b0ff'); if (was >= 100 && p.water < 100) g.log('Your tongue is leather. You must drink.', '#ff9060');
    if (p.water <= 0) { p.water = 0; p.thirstT = (p.thirstT || 0) + dt; if (p.thirstT > 1) { p.thirstT = 0; g.hurt(1 + p.d.maxHp * 0.025, 'Died of thirst', 'dot'); if (run.over) return; } }
    // venom: stacks bite deeper, and wear off one at a time
    if (p.venom > 0) { p.venomD = (p.venomD || 0) + dt; if (p.venomD > 1) { p.venomD = 0; g.hurt(Math.max(1, p.d.maxHp * 0.006 * p.venom), 'Died of spider venom', 'dot'); if (run.over) return; if (p.venom >= 5 && g.rng() < 0.12) g.status(p, 'held', 1.2); } p.venomT -= dt; if (p.venomT <= 0) { p.venom--; p.venomT = 14; if (!p.venom) g.log('The venom has run its course.', '#a0e0a0'); } }
    // deep water
    var ci = Math.floor(p.y) * F.n + Math.floor(p.x), deep = F.deep && F.deep[ci] && !p.st.levit && !p.mount && !g.ghost;
    if (p.breath === undefined) p.breath = 100;
    if (deep) { var sw = g.canSwim(); p.breath -= dt * (sw ? 3.5 : 24); if (!p.wetWarn) { p.wetWarn = 1; g.log(sw ? 'The bottom drops away. You swim, but you cannot swim forever.' : 'The bottom drops away, and what you are wearing drags you under!', sw ? '#60d0ff' : '#ff5030'); } if (p.breath <= 0) { p.breath = 0; p.drownT = (p.drownT || 0) + dt; if (p.drownT > 0.5) { p.drownT = 0; g.hurt(p.d.maxHp * 0.09 + 2, 'Drowned', 'dot'); if (run.over) return; } } }
    else { p.breath = Math.min(100, p.breath + dt * 30); if (p.breath >= 100) p.wetWarn = 0; }
    // the places a floor keeps for the unwary
    if (F.perils) for (i = 0; i < F.perils.length; i++) { var q = F.perils[i], d = g.dist(q, p);
      if (!q.seen && d < 3 && F.sees(q.x, q.y) && SEE[q.type]) { q.seen = 1; g.log(SEE[q.type], '#b0a8c8'); }
      switch (q.type) {
        case 'fairyring': if (!q.gone && d < 0.5 && !g.ghost) fairyRing(q); break;
        case 'telepad': if (q.cool > 0) q.cool -= dt; else if (d < 0.5 && !g.ghost) { g.burst(p.x, p.y, '#c090ff', 12); p.x = q.to.x; p.y = q.to.y; p.path = null; q.cool = q.to.cool = 3; g.burst(p.x, p.y, '#c090ff', 12); A.sfx('zap'); g.log('The stone takes you apart and puts you back somewhere else.', '#c090ff'); F.fogDirty = true; } break;
        case 'lava': if (d < 0.62 && !p.st.levit && !g.ghost) { g.status(p, 'burn', 4, p.d.maxHp * 0.03); q.hurtT = (q.hurtT || 0) + dt; if (q.hurtT > 0.4) { q.hurtT = 0; g.hurt(p.d.maxHp * 0.07 + 3, 'Burned in lava', 'fire'); if (run.over) return; g.log('LAVA! Get out!', '#ff5030'); } } for (var k = 0; k < g.foes.length; k++) { var e = g.foes[k]; if (!e.dead && g.dist(e, q) < 0.6 && (e.def.tags || '').indexOf('fly') < 0) g.hit(e, e.maxHp * 0.08 * dt * 4 + 1, 'fire', { dot: 1 }); } break;
        case 'web': if (!q.gone && d < 0.55 && !p.st.levit && !g.ghost) { q.gone = 1; q.prop.broken = true; if (q.spun) { var wh = D.AFFLICT ? D.AFFLICT.web.held : 1.4; g.status(p, 'held', g.flag('wildling') ? wh * 0.5 : wh); g.log(q.nest ? 'Web, strung across the way. It holds you a moment, and whatever strung it knows.' : 'The web takes you round the legs.', '#ff9060'); if (q.nest) g.noise(7); break; }   /* v0.60: a web a spider spun or spat (src/afflict.js): a shorter hold, and nothing comes running, because it is already here */ g.status(p, 'held', g.flag('wildling') ? 1 : 2.6); g.noise(9); g.log('A web! You are stuck fast, and the strands are humming.', '#ff9060'); if (g.rng() < 0.6 && D.FOES.spider) { var sp2 = g.spotNear ? g.spotNear(4, 7) : null; if (sp2) { var se = g.spawnFoe('spider', sp2.x, sp2.y, {}); if (se) se.aware = 2; } } } break;
        case 'vent': q.t -= dt; if (q.t <= 0) { q.t = 4.2; q.fire = 0.7; if (d < 9 && F.sees(q.x, q.y)) { g.burst(q.x, q.y, '#ff8030', 16); A.sfx('boom'); } if (d < 0.75 && !g.ghost) { g.hurt(p.d.maxHp * 0.16 + 4, 'Roasted by a flame vent', 'fire'); if (run.over) return; g.status(p, 'burn', 3, p.d.maxHp * 0.02); } for (k = 0; k < g.foes.length; k++) if (!g.foes[k].dead && g.dist(g.foes[k], q) < 0.75) g.hit(g.foes[k], 14 + F.tier * 2, 'fire', {}); } break;
        case 'boulder':
          if (q.armed && !q.rolling && Math.abs(p.x - q.px) < 0.5 && Math.abs(p.y - q.py) < 0.5 && !p.st.levit && !g.ghost) { q.rolling = 1; q.armed = 0; F.block[Math.floor(q.y) * F.n + Math.floor(q.x)] = 0; A.sfx('thunder'); if (g.shake) g.shake(6); g.noise(14); g.log('CLICK. The plate sinks under your foot, and the boulder begins to roll!', '#ff5030'); }
          if (q.rolling) { var step = dt * 8.5, nx = q.x + q.ox * step, ny = q.y + q.oy * step, ni = Math.floor(ny + q.oy * 0.5) * F.n + Math.floor(nx + q.ox * 0.5);
            if (F.wall[ni] || F.doors[ni] || (F.block[ni] && !(Math.floor(ny + q.oy * 0.5) === Math.floor(q.y) && Math.floor(nx + q.ox * 0.5) === Math.floor(q.x)))) { q.rolling = 0; q.done = 1; q.prop.broken = true; g.burst(q.x, q.y, '#a09890', 20); A.sfx('boom'); if (g.shake) g.shake(5); if (d < 14) g.log('The boulder smashes itself to rubble against the wall.', '#a8a0b0'); }
            else { q.x = q.prop.x = nx; q.y = q.prop.y = ny; if (g.dist(q, p) < 0.72 && !g.ghost) { g.hurt(99999, 'Crushed by a rolling boulder', 'blunt'); if (run.over) return; } for (k = 0; k < g.foes.length; k++) if (!g.foes[k].dead && g.dist(g.foes[k], q) < 0.75 && !(g.foes[k].def.boss)) g.hit(g.foes[k], 99999, 'blunt', {}); } }
          break;
      } }
    // out of the shadows: stay on a floor and it stops being empty
    F.linger = (F.linger || 0) + dt; g.shadowT = (g.shadowT === undefined ? 50 : g.shadowT) - dt;
    if (g.shadowT <= 0 && !g.ghost && !g.calm) { var tr = F.tier || 0, grace = D.lingerGrace(F.id === (run.startFid || 'cells#0'), tr); g.shadowT = clamp(70 - F.linger / 16 - tr * 0.8, 20, 70) * (0.8 + g.rng() * 0.4) * (tr < D.LINGER_EARLY[0] ? D.LINGER_EARLY[1] : 1);
      if (F.linger > grace && g.foes.filter(function (e2) { return !e2.dead; }).length < 30 && !(g.eventAt && g.eventAt(p.x, p.y))) { var grp = clamp(1 + Math.floor((F.linger - grace) / 260), 1, (F.tier || 0) < 3 ? 2 : 4), made = 0, base = null;
        for (var t = 0; t < 50 && !base; t++) { var a = g.rng() * 6.283, r = 7 + g.rng() * 7, sx = p.x + Math.cos(a) * r, sy = p.y + Math.sin(a) * r, si = Math.floor(sy) * F.n + Math.floor(sx); if (sx < 2 || sy < 2 || sx >= F.n - 2 || sy >= F.n - 2 || !F.free(sx, sy, 0.4) || F.d0[si] < 0 || (g.fieldF === F && F.field[si] < 0) || F.sees(sx, sy) || F.water[si]) continue; var lit = false; for (var l = 0; l < F.lights.length; l++) if (Math.abs(F.lights[l].x - sx) + Math.abs(F.lights[l].y - sy) < F.lights[l].r * 0.8) { lit = true; break; } if (!lit) base = { x: sx, y: sy }; }
        if (base) { var main = g.rng.weighted ? g.rng.weighted(F.def.foes, function (f) { return f[1]; })[0] : F.def.foes[0][0]; if (D.FOES[main] && D.FOES[main].boss) main = F.def.foes[0][0];
          for (i = 0; i < grp; i++) { if (run.genocided && run.genocided[main]) break; var ex = base.x + (g.rng() - 0.5) * 1.6, ey = base.y + (g.rng() - 0.5) * 1.6; if (!F.free(ex, ey, 0.34)) { ex = base.x; ey = base.y; } var ne = g.spawnFoe(main, ex, ey, {}); if (ne) { ne.aware = 2; ne.shadow = 1; ne.lateT = Math.max(1, F.linger || 0); made++; } }
          if (made) { F.shadowN = (F.shadowN || 0) + made; if (!F.shadowSaid || g.rng() < 0.3) { F.shadowSaid = 1; g.log(['Something stirs in the dark behind you.', 'You have stayed too long. The dark has noticed.', 'Footsteps, where there were none.', 'The shadows are no longer empty.'][Math.floor(g.rng() * 4)], '#c08080'); } if (A.ambient) A.ambient(F.def.style, F.def.out); } } } }
  };
  var SEE = { fairyring: 'A ring of pale mushrooms, too round to be chance. They glow a little.', swordstone: 'A sword stands in a rock, hilt up, as if someone had meant to come back for it. (E to try it.)', fountain: 'A fountain, still running after all these years. The water looks clean.', telepad: 'A ring of violet stones hums in the floor. There will be another somewhere.', boulder: 'A boulder sits at the end of this stretch, with nothing holding it but a wedge. Mind the floor.', lava: 'Molten rock has come up through the floor here. The air shimmers.', web: 'Webs across the floor, thick as rope.', vent: 'A blackened grate in the floor. Every few moments it coughs fire.' };
  // beasts leave meat
  var kill0 = g.kill; g.kill = function (e) { var was = e.dead, r = kill0.apply(g, arguments); if (!was && e.dead && !e.tame && /beast/.test(e.def.tags || '') && !/spider|rat|bat|worm/.test(e.id) && g.rng() < 0.22) g.dropAt(g.mkItem('meat'), e.x, e.y); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
