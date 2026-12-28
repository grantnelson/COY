/* Crimes of Yore: byways (v0.32). Side areas off the road.

   About three floors in ten on the main road have a door that leads nowhere you need to go: a quarry, a spring under the stone, a fallen
   tunnel, an ossuary, a cistern, a fungal grotto, a forge, a shrine, a smugglers' cache, a vein of crystal. Each is one small level with
   its own air, peopled by the creatures of the floor it hangs off (more of them uncommon and rare than on the road), and richer in things.
     - One in five has a second way out, at its far end, that comes up TWO floors above the door you came in by.
     - One in three is ruled by a unique: one of the creatures of that dungeon, named, with four modifiers and a lord's purse.
     - One in ten is CONTAMINATED: sealed, green light under the door, the ground wrong around it, and it says so before you open it.
       Inside, everything is tainted, and there are things that were never creatures of this dungeon. More is kept there, too.
   Nothing on the road depends on any of them. Walk past. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, R3 = COY.r3, fl = Math.floor;
  D.BYWAY = { chance: 0.3, skip: 0.2, taint: 0.1, boss: 1 / 3, loot: 1.6, taintLoot: 4, freaks: [3, 5], dens: 0.55 };   /* dens: a side level is small; it holds fewer than its size would */
  var BW = D.BYWAY;
  /* deco: [prop, how many]. extra: creatures added to the host's own, if they are not far above its level */
  D.BYWAYS = {
    quarry: { n: 'Abandoned Quarry', style: 'canyon', dark: 0.6, temp: [6, 16], rooms: ['nook', 'store'], roomP: 0.4, trap: 0.8, rough: 14, air: 'dust', deco: [['orecart', 2], ['wheelbarrow', 2], ['scaffold', 2], ['winch', 1], ['rock', 7], ['toolrack', 1]], extra: [['troglodyte', 2], ['caveworm', 1]],
      say: 'A quarry, left in a hurry. The carts are still loaded. Stone dust hangs where the air does not move.' },
    spring: { n: 'Underground Spring', style: 'cave', dark: 0.5, temp: [20, 28], rooms: ['nook'], roomP: 0.25, trap: 0.3, water: 0.7, rough: 6, air: 'mist', deco: [['crystal', 4], ['stalagmite', 5], ['stonebench', 1], ['amphora', 2]], extra: [['slime', 2], ['bat', 1]],
      say: 'Warm water comes up out of the rock here, and the mist off it fills the cave. It is the first clean thing you have smelled in this place.' },
    collapse: { n: 'Fallen Tunnel', style: 'tunnel', dark: 0.9, temp: [3, 8], rooms: ['nook'], roomP: 0.3, trap: 1.6, rough: 12, air: 'draft', deco: [['rock', 9], ['scaffold', 1], ['bonepile', 2], ['orecart', 1]], extra: [['caveworm', 2], ['spider', 2], ['rat', 3]],
      say: 'Somebody dug this, and it came down on them. A cold draft says it goes somewhere.' },
    ossuary: { n: 'Ossuary', style: 'temple', dark: 0.8, temp: [4, 9], rooms: ['nook', 'oubliette'], roomP: 0.7, trap: 1.0, air: 'still', deco: [['skullwall', 3], ['boneshelf', 3], ['skullheap', 3], ['ossuary', 2], ['urn', 3], ['candelabra', 2]], extra: [['skelarcher', 2], ['skeleton', 2], ['ghost', 2], ['wraith', 1]],
      say: 'Bones, sorted by kind and stacked to the roof. Somebody spent a lifetime on this. Every sound you make carries.' },
    cistern: { n: 'Flooded Cistern', style: 'pit', dark: 0.7, temp: [6, 12], rooms: ['nook'], roomP: 0.2, trap: 0.4, water: 1.1, rough: 5, air: 'drip', deco: [['pillar', 5], ['barrel', 2], ['winch', 1], ['drainbucket', 2]], extra: [['slime', 3], ['sludge', 2], ['lurker', 1]],
      say: 'The water the whole prison drinks, and what else it holds. It drips from everything.' },
    grotto: { n: 'Fungal Grotto', style: 'cave', dark: 0.75, temp: [12, 18], rooms: ['nook'], roomP: 0.2, trap: 0.5, rough: 10, air: 'spores', deco: [['crystal', 2], ['stalagmite', 6], ['eggsac', 2], ['bonepile', 2]], extra: [['spider', 2], ['specimen', 2], ['ooze', 1]],
      say: 'Pale things grow here taller than you are, and the air is thick with what they shed. Do not breathe more of it than you must.' },
    forge: { n: 'Forgotten Forge', style: 'dwarf', dark: 0.45, temp: [26, 38], rooms: ['store', 'guardroom'], roomP: 0.7, trap: 0.9, air: 'still', arms: 1, deco: [['forge', 2], ['anvil', 2], ['weaponrack', 2], ['armorstand', 1], ['brazier', 3], ['tooltable', 1], ['weaponbarrel', 1]], extra: [['automaton', 2], ['gnometinker', 1], ['dwarfsmith', 1]],
      say: 'The fires are banked, not out. Whoever worked here means to come back, or never left.' },
    shrine: { n: 'Buried Shrine', style: 'temple', dark: 0.6, temp: [8, 14], rooms: ['nook'], roomP: 0.5, trap: 0.7, feat: 'temple', air: 'still', deco: [['candelabra', 4], ['kneeler', 2], ['offertory', 1], ['reliquary', 1], ['statue', 2], ['incenseburner', 2]], extra: [['ghost', 2], ['wraith', 1], ['succubus', 1]],
      say: 'A shrine to something the kingdom built over. The candles are lit. Nobody is here to have lit them.' },
    cache: { n: 'Smugglers\u2019 Cache', style: 'wood', dark: 0.7, temp: [8, 14], rooms: ['store', 'store', 'bedroom'], roomP: 1.1, trap: 1.8, air: 'still', lootx: 1.5, deco: [['crate', 6], ['barrel', 4], ['sacks', 3], ['cask', 2], ['footlocker', 2], ['winerack', 1]], extra: [['mimic', 2], ['cutpurse', 2], ['sellsword', 1]],
      say: 'Somebody has been keeping things here that are not on any ledger. They will have left something to keep them.' },
    vein: { n: 'Crystal Vein', style: 'cave', dark: 0.35, temp: [5, 11], rooms: ['nook'], roomP: 0.15, trap: 0.3, rough: 8, air: 'still', deco: [['crystal', 12], ['stalagmite', 3], ['orecart', 1]], extra: [['bat', 2], ['lurker', 1], ['gnome', 2]],
      say: 'The rock is shot through with crystal, and the crystal holds a light of its own. It is almost beautiful.' } };
  /* v0.33: how each is come upon from the road. label: what the door is called; see: said the first time it is seen; at: what stands by it; glow: its light */
  D.BYWAY_DOOR = {
    quarry: { label: 'Cart rails down into the', see: 'Cart rails run off the road here and down under a timber frame. A side way.', at: ['orecart', 'scaffold', 'rock'] },
    spring: { label: 'A warm, dripping cleft: the', see: 'Warm mist is coming out of a cleft in the rock. You can hear water. A side way.', at: ['amphora', 'crystal'], glow: [150, 220, 255, 4] },
    collapse: { label: 'A hole in fallen stone: the', see: 'The wall has come down here, and there is a hole in the rubble a man could get through. A side way.', at: ['rock', 'rock', 'bonepile'] },
    ossuary: { label: 'A door between two heaps of skulls: the', see: 'A low door, and a heap of skulls either side of it, stacked with care. A side way.', at: ['skullheap', 'skullheap', 'candelabra'], glow: [255, 220, 150, 3.5] },
    cistern: { label: 'A rusted hatch under a winch: the', see: 'A winch over a rusted hatch, and the sound of a great deal of water under it. A side way.', at: ['winch', 'drainbucket'] },
    grotto: { label: 'A fissure furred with mould: the', see: 'A fissure in the wall, furred pale with something growing. The air out of it is sweet and close. A side way.', at: ['stalagmite', 'eggsac'], glow: [190, 230, 150, 3] },
    forge: { label: 'A soot-black iron door: the', see: 'An iron door, black with soot, warm to stand near. Braziers burn either side of it. A side way.', at: ['brazier', 'brazier', 'anvil'], glow: [255, 140, 60, 4.5] },
    shrine: { label: 'Worn steps under a carved lintel: the', see: 'Steps worn hollow, going down under a lintel carved with a face nobody prays to now. Candles burn by it. A side way.', at: ['candelabra', 'candelabra', 'kneeler'], glow: [255, 225, 160, 4] },
    cache: { label: 'A false wall, left ajar: the', see: 'A stack of crates, and behind it a piece of wall that is not wall. Somebody left it ajar. A side way.', at: ['crate', 'crate', 'barrel'] },
    vein: { label: 'A crack that glitters: the', see: 'A crack in the rock, and something in it throwing light back at you in colours. A side way.', at: ['crystal', 'crystal'], glow: [200, 130, 255, 4.5] } };
  var TYPES = Object.keys(D.BYWAYS);

  // ------------------------------------------------------------------ the air in them
  D.AIRS.dust = { say: 'Stone dust in the air. It hides you a little, and now and then it will make you cough.', tag: 'a little unseen \u00b7 you cough', hush: 1, seen: 0.85, cough: [34, 5, 0.01] };
  D.AIRS.mist = { say: 'Warm mist off the water. Nothing sees far in it, sound is soft, and rest comes easily.', tag: 'unseen \u00b7 quiet \u00b7 good rest', hush: 0.8, seen: 0.7, sleep: 0.75, dmg: { fire: 0.85, shock: 1.15 } };
  D.AIRS.miasma = { say: 'Miasma: the air is green, sweet and thick. Your Focus will not fill, you will not rest, and now and then you will see what is not there. A rag over your mouth helps.', tag: 'CONTAMINATED \u00b7 no rest \u00b7 focus short', hush: 1, seen: 0.9, cap: 0.75, rest: 0.35, sleep: 1.3, spore: [26, 0.25] };
  D.WEATHER.dust = { n: 'Stone Dust', vis: 0 }; D.WEATHER.mist = { n: 'Warm Mist', vis: 0 }; D.WEATHER.miasma = { n: 'Miasma', vis: 0 };
  var we0 = g.weather; g.weather = function () { var F = g.area; if (F && F.byway) return F.byway.taint ? 'miasma' : (F.def.air || 'still'); return we0.apply(g, arguments); };

  // ------------------------------------------------------------------ things that were never creatures of this dungeon
  function FR(id, n, rig, P, lv, hp, dmg, spd, ac, ai, o) { o.id = id; o.n = n; o.rig = rig; o.P = P; o.lv = lv; o.hp = hp; o.dmg = dmg; o.spd = spd; o.ac = ac; o.ai = ai; o.tags = 'beast tainted'; o.freak = 1; D.FOES[id] = o; }
  FR('fleshknot', 'knot of flesh', 'blob', { col: [190, 110, 120], eyes: 5, size: 8 }, 3, 20, [2, 6], 2.8, 0, 'melee', { lore: 'It was several rats once. It has not forgotten being hungry.', ab: 'disease' });
  FR('weeper', 'weeping thing', 'human', { skin: [150, 170, 140], garb: 'rags', top: [60, 70, 56], legs: [60, 70, 56], hair: 0, stoop: 0.7 }, 5, 28, [3, 8], 2.9, 0, 'melee', { lore: 'It cries the whole time. It does not stop when it reaches you.', ab: 'drain' });
  FR('eyecloud', 'cloud of eyes', 'fly', { col: [204, 196, 168], eye: [112, 150, 84], size: 5 }, 7, 20, [3, 8], 3.6, 1, 'ranged', { lore: 'They all look at you at once. Then something comes out of the looking.', pcol: '#70ff90' });
  FR('manyhands', 'the many-handed', 'quad', { len: 10, ht: 6, col: [200, 170, 150], legs: 8, eyes: [120, 255, 140] }, 10, 40, [4, 10], 3.8, 1, 'melee', { lore: 'Eight hands. None of them started out its own.', ab: 'hold' });
  FR('gutworm', 'gut worm', 'worm', { col: [170, 60, 70], len: 8, size: 4 }, 13, 46, [5, 12], 2.7, 2, 'melee', { lore: 'It lived in something large. It is looking for somewhere new.', ab: 'bleed' });
  FR('hollowed', 'hollowed man', 'human', { skin: [200, 210, 190], garb: 'rags', top: [40, 50, 44], legs: [40, 50, 44], hair: 0, mask: 'half', stoop: 0.3 }, 17, 58, [6, 14], 3.1, 2, 'melee', { lore: 'There is nothing behind the face. The miasma keeps it standing.', ab: 'corrode' });
  FR('mouthchoir', 'choir of mouths', 'blob', { col: [120, 150, 110], eyes: 0, size: 12, maw: 1 }, 22, 80, [7, 16], 2.5, 2, 'melee', { lore: 'It sings. You will find you know the words.', ab: 'drain' });
  FR('pallid', 'pallid giant', 'human', { skin: [214, 220, 200], garb: 'rags', top: [70, 80, 70], legs: [50, 60, 50], hair: 0, bulk: 1.6, h: 1.25 }, 28, 120, [9, 20], 2.6, 3, 'melee', { lore: 'It was the strongest of them, so it lasted longest, so there is more of it wrong.', ab: 'hold' });
  D.FREAKS = ['fleshknot', 'weeper', 'eyecloud', 'manyhands', 'gutworm', 'hollowed', 'mouthchoir', 'pallid'];

  // ------------------------------------------------------------------ the definitions: every kind of byway, for every area of the road
  function lvMax(foes) { return foes.reduce(function (m, f) { var d = D.FOES[f[0]]; return d && !d.boss ? Math.max(m, d.lv) : m; }, 1); }
  D.MAIN.forEach(function (host) { var H = D.AREA[host]; TYPES.forEach(function (ty) { var T = D.BYWAYS[ty], def = {}, k, top = lvMax(H.foes);
    for (k in H) def[k] = H[k];
    def.id = ty + '@' + host; def.n = T.n; def.style = T.style; def.dark = T.dark; def.temp = T.temp; def.rooms = T.rooms; def.roomP = T.roomP; def.trap = T.trap; def.rough = T.rough || 0; def.water = T.water || 0; def.feat = T.feat || null; def.air = T.air;
    def.out = 0; def.snow = 0; def.boss = null; def.enc = 0; def.wind = 0; def.loot = (H.loot || 1) * BW.loot * (T.lootx || 1); def.dens = (H.dens || 3) * BW.dens; def.byway = ty; def.host = host; def.len = 200; def.lv = 1; def.dir = 'up';
    var hostFoes = H.foes.filter(function (f) { return !D.FOES[f[0]].boss; }), extra = T.extra.filter(function (f) { return D.FOES[f[0]] && D.FOES[f[0]].lv <= top + 2; });
    def.foes = hostFoes.map(function (f) { return [f[0], f[1] * 2]; }).concat(extra); def.hostFoes = hostFoes;
    D.AREA[def.id] = def; }); });
  function isBy(a) { return a.indexOf('@') > 0; }
  var tier0 = D.tier; D.tier = function (id) { return isBy(id) ? tier0(id.split('@')[1]) : tier0(id); };
  var fo0 = D.floorsOf; D.floorsOf = function (id) { return isBy(id) ? 1 : fo0(id); };
  var dp0 = D.depthOf; D.depthOf = function (fid) { return isBy(fid) ? dp0(fid.split('@')[1]) : dp0(fid); };

  // ------------------------------------------------------------------ which floors have one, and of what kind
  var ALL = null; function all() { if (!ALL) { ALL = []; D.MAIN.forEach(function (a) { for (var i = 0; i < fo0(a); i++) ALL.push(a + '#' + i); }); } return ALL; }
  function gated(fid) { var a = fid.split('#')[0], i = +fid.split('#')[1], last = i === fo0(a) - 1; return last && !!(D.AREA[a].boss || D.MAIN_LOCK[a]); }
  /* the byway off this floor of the road, or null. Always the same for the same sentence. */
  g.bywayOf = function (seed, fid) { var L = all(), h = L.indexOf(fid); if (h < 0 || fid.split('#')[0] === D.MAIN[0]) return null;   /* v0.33: none off the prison cells: the first seven floors are as they always were (their storage closet apart) */ var rng = COY.RNG(COY.hashStr(seed + ':byway:' + fid));
    var has = rng() < BW.chance, ty = TYPES[fl(rng() * TYPES.length)], skip = rng() < BW.skip, taint = rng() < BW.taint, boss = rng() < BW.boss; if (!has) return null;
    var to2 = L[h + 2]; if (skip && (!to2 || gated(fid) || gated(L[h + 1]))) skip = false;
    return { host: fid, type: ty, to: ty + '@' + fid, skip: skip, skipTo: skip ? to2 : null, taint: taint, boss: boss }; };
  function seedOf(run) { return (run || g.run || {}).seed; }
  var cur = null;
  var pf0 = COY.portalsFor; COY.portalsFor = function (fid) { if (!isBy(fid)) return pf0.apply(COY, arguments);
    var host = fid.split('@')[1], b = g.bywayOf(seedOf(cur), host), out = [{ to: host, kind: 'door', at: 'start' }]; if (b && b.skip) out.push({ to: b.skipTo, kind: 'up', at: 'end' }); return out; };

  // ------------------------------------------------------------------ building them
  function spotFor(F, rng, lo, hi, clear) { var n = F.n, t, i, x, y, q, ok;
    for (t = 0; t < 900; t++) { x = 3 + fl(rng() * (n - 6)); y = 3 + fl(rng() * (n - 6)); i = y * n + x; if (F.wall[i] || F.water[i] || F.room[i] || F.doors[i] || F.block[i] || F.d0[i] < lo || F.d0[i] > (t > 600 ? 1e9 : hi)) continue;
      ok = true; for (q = 0; q < 8 && ok; q++) { var j = (y + [0, 0, 1, -1, 1, 1, -1, -1][q]) * n + x + [1, -1, 0, 0, 1, -1, 1, -1][q]; if (F.wall[j] || F.block[j] || F.doors[j]) ok = false; } if (!ok) continue;
      if (F.objs.some(function (o) { return Math.abs(o.x - x - 0.5) + Math.abs(o.y - y - 0.5) < clear; })) continue;
      if (F.spawn && F.spawn.foes.concat(F.spawn.npcs).some(function (b) { return Math.abs(b.x - x - 0.5) < 1.1 && Math.abs(b.y - y - 0.5) < 1.1; })) continue;
      if (Math.abs(F.start.x - x) + Math.abs(F.start.y - y) < clear) continue;
      return { x: x + 0.5, y: y + 0.5 }; } return null; }
  function addProp(F, rng, id, s) { F.props.push({ id: id, v: fl(rng() * 3), x: s.x, y: s.y, rot: fl(rng() * 4) }); if (R3.PROP_SOLID[id]) F.block[fl(s.y) * F.n + fl(s.x)] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) F.lights.push({ x: s.x, y: s.y, r: lt[3], c: lt, warm: id === 'torch' || id === 'campfire' || id === 'forge' || id === 'brazier', fire: id === 'torch' || id === 'campfire' }); }
  function door(F, rng, o) { var s = spotFor(F, rng, F.pathLen * 0.25, F.pathLen * 0.85, 6) || spotFor(F, rng, 8, 1e9, 4); if (!s) return null; o.x = s.x; o.y = s.y; o.type = 'portal'; o.found = true; o.open = true; o.lock = null; o.byway = 1; F.portals.push(o); F.objs.push(o); return o; }
  /* what stands by the door: each thing on a tile with open floor all round it, so nothing is walled in */
  function dress(F, rng, o, ty) { var E = D.BYWAY_DOOR[ty], n = F.n; if (!E) return; o.entry = E.label; o.bwType = ty; if (COY.wallDoor) COY.wallDoor(F, o, ty);   /* v0.58: it is a door in the wall, and what stands by it stands by the wall */
    E.at.forEach(function (id) { for (var t = 0; t < 40; t++) { var a = rng() * 6.2832, r = 1.6 + rng() * 1.6, x = fl(o.x + Math.cos(a) * r), y = fl(o.y + Math.sin(a) * r), i = y * n + x, ok = x > 2 && y > 2 && x < n - 3 && y < n - 3 && !F.wall[i] && !F.water[i] && !F.room[i] && !F.doors[i] && !F.block[i], q;
        for (q = 0; q < 8 && ok; q++) { var j = (y + [0, 0, 1, -1, 1, 1, -1, -1][q]) * n + x + [1, -1, 0, 0, 1, -1, 1, -1][q]; if (F.wall[j] || F.block[j] || F.doors[j]) ok = false; }
        if (ok && F.spawn && (F.spawn.foes.concat(F.spawn.npcs).some(function (b) { return Math.abs(b.x - x - 0.5) < 1.1 && Math.abs(b.y - y - 0.5) < 1.1; }) || F.items.some(function (b) { return fl(b.x) === x && fl(b.y) === y; }))) ok = false;
        if (!ok || F.objs.some(function (b) { return Math.abs(b.x - x - 0.5) < 1.2 && Math.abs(b.y - y - 0.5) < 1.2; }) || F.props.some(function (b) { return fl(b.x) === x && fl(b.y) === y; }) || Math.abs(F.start.x - x) + Math.abs(F.start.y - y) < 4) continue;
        addProp(F, rng, id, { x: x + 0.5, y: y + 0.5 }); break; } });
    if (E.glow) F.lights.push({ x: o.x, y: o.y, r: E.glow[3], c: E.glow, bw: 1 }); }
  var SLUDGE = R3.GIDS.indexOf('sludge'), TAINT_LIGHT = [90, 255, 130, 5.5];
  function mark(F, o) { var n = F.n, x, y; F.lights.push({ x: o.x, y: o.y, r: TAINT_LIGHT[3], c: TAINT_LIGHT, taint: 1 });
    for (y = fl(o.y) - 2; y <= fl(o.y) + 2; y++) for (x = fl(o.x) - 2; x <= fl(o.x) + 2; x++) { var i = y * n + x; if (x > 0 && y > 0 && x < n - 1 && y < n - 1 && !F.wall[i] && !F.water[i] && Math.hypot(x + 0.5 - o.x, y + 0.5 - o.y) < 2.4 && SLUDGE >= 0) { F.ground[i] = SLUDGE; if (F.gcol && !F.gcol[SLUDGE]) F.gcol[SLUDGE] = [70, 120, 60]; } } }
  var gen0 = COY.genFloor; COY.genFloor = function (run, fid) { var prev = cur; cur = run; var F; try { F = gen0.apply(COY, arguments); } finally { cur = prev; } var seed = run.seed, aid = fid.split('#')[0], rng = COY.RNG(COY.hashStr(seed + ':bywaydeco:' + fid));
    if (isBy(aid)) { var host = fid.split('@')[1], b = g.bywayOf(seed, host) || { type: aid.split('@')[0], host: host }, T = D.BYWAYS[F.def.byway];
      F.byway = { type: F.def.byway, host: host, taint: !!b.taint, boss: !!b.boss, skip: !!b.skip };
      T.deco.forEach(function (d) { for (var k = 0; k < d[1]; k++) { var s = spotFor(F, rng, 3, 1e9, 2.5); if (s) addProp(F, rng, d[0], s); } });
      if (T.arms) for (var a = 0; a < 3; a++) { var sa = F.randSpot(rng, 6); F.items.push({ x: sa.x, y: sa.y, roll: rng() < 0.5 ? 'weapon' : 'armor', keep: 1 }); }
      if (b.taint) { for (var k2 = 0; k2 < BW.taintLoot; k2++) { var s2 = F.randSpot(rng, 8); F.items.push({ x: s2.x, y: s2.y, roll: null, keep: 1 }); } F.portals.forEach(function (o) { if (o.to === host) { o.taint = 1; mark(F, o); } }); for (var k3 = 0; k3 < 5; k3++) { var s3 = F.randSpot(rng, 5); F.lights.push({ x: s3.x, y: s3.y, r: 4.5, c: TAINT_LIGHT, taint: 1 }); } }
      return F; }
    if (D.MAIN.indexOf(aid) < 0 || fid === run.startFid) return F;
    var b1 = g.bywayOf(seed, fid); if (b1) { var o1 = door(F, rng, { to: b1.to, kind: 'door' }); if (o1) dress(F, rng, o1, b1.type); if (o1 && b1.taint) { o1.taint = 1; mark(F, o1); } }
    var L = all(), h = L.indexOf(fid), b2 = h >= 2 ? g.bywayOf(seed, L[h - 2]) : null; if (b2 && b2.skip && L[h - 2] !== run.startFid) { var o2 = door(F, rng, { to: b2.to, kind: 'door', from2: 1 }); if (o2 && COY.wallDoor) COY.wallDoor(F, o2, b2.type, true);   /* v0.58: the far end of a side way that skips a floor is the same door, seen from above */ }
    return F; };

  // ------------------------------------------------------------------ in play
  var pn0 = g.portalName; g.portalName = function (o) { var n = pn0.apply(g, arguments); return o && o.taint ? n + ' (CONTAMINATED)' : n; };
  function freaksFor(def) { var top = lvMax(def.hostFoes || def.foes), ok = D.FREAKS.filter(function (k) { return D.FOES[k].lv <= top + 2; }); return ok.length ? ok.slice(-3) : [D.FREAKS[0]]; }
  g.freaksFor = freaksFor;
  var ef0 = g.enterFloor; g.enterFloor = function (fid) { var r = ef0.apply(g, arguments), F = g.F, bw = F && F.byway, p = g.p; if (!bw || F.bwInit) return r; F.bwInit = 1; var T = D.BYWAYS[bw.type], rs = COY.RNG(F.seed ^ 0x5ca1e), i;
    g.log(T.say, '#c8c0a8');
    if (bw.taint) { g.log('This place is contaminated. Whatever lived here has changed, and other things have come.', '#70ff90'); var fk = freaksFor(F.def), nf = BW.freaks[0] + fl(rs() * (BW.freaks[1] - BW.freaks[0] + 1));
      for (i = 0; i < nf; i++) { var s = F.randSpot(rs, 9); g.spawnFoe(fk[fl(rs() * fk.length)], s.x, s.y, {}); }
      var e2 = { x: F.end.x, y: F.end.y }; g.dropAt(g.randItem(['weapon', 'armor', 'ring', 'amulet'][fl(rs() * 4)], 3), e2.x, e2.y); g.dropAt(g.randItem(null, 3), e2.x, e2.y); }
    if (bw.boss) { var hf = F.def.hostFoes && F.def.hostFoes.length ? F.def.hostFoes : F.def.foes, tot = hf.reduce(function (a, f) { return a + f[1]; }, 0), q = rs() * tot, id = hf[0][0]; for (i = 0; i < hf.length; i++) { q -= hf[i][1]; if (q <= 0) { id = hf[i][0]; break; } }
      var bs = null; for (i = 0; i < 40 && !bs; i++) { var tx = F.end.x + (rs() - 0.5) * 8, ty = F.end.y + (rs() - 0.5) * 8; if (F.free(tx, ty, 0.5) && F.d0[fl(ty) * F.n + fl(tx)] >= 0 && Math.abs(tx - F.end.x) + Math.abs(ty - F.end.y) > 1.5) bs = { x: tx, y: ty }; } bs = bs || F.randSpot(rs, F.pathLen * 0.6);
      var e = g.spawnFoe(id, bs.x, bs.y, { rank: 'unique', place: T.n.replace(/^(Abandoned|Underground|Fallen|Flooded|Fungal|Forgotten|Buried) /, '') }); if (e && e.elite) { bw.bossN = e.n; g.log('Something rules here. You can feel it at the far end.', '#ff7a20'); } }
    return r; };
  /* the sealed door says what it is: once in the log when you first see it, and a green breath off it while you look */
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), F = g.F, p = g.p; if (!F || !p || !(dt > 0) || !F.portals || g.run.over) return r; F._bwT = (F._bwT || 0) + dt; if (F._bwT < 0.9) return r; F._bwT = 0;
    for (var i = 0; i < F.portals.length; i++) { var o = F.portals[i]; if (o.entry && !o.seenSaid && !o.taint && !F.byway && F.sees(o.x, o.y) && g.dist(o, p) < 10 && D.BYWAY_DOOR[o.bwType]) { o.seenSaid = 1; g.log(D.BYWAY_DOOR[o.bwType].see + ' Nothing makes you take it.', '#c8c0a8'); } if (!o.taint || !F.sees(o.x, o.y) || g.dist(o, p) > 12) continue; if (g.burst) g.burst(o.x, o.y, '#70ff90', 3);
      if (!o.taintSaid && !F.byway) { o.seenSaid = 1; o.taintSaid = 1; g.log('A door sealed with wax and warning marks. Green light comes under it and the stones around it are slick. CONTAMINATED: nothing makes you go in.', '#70ff90'); } }
    return r; };
  var dh0 = g.drawHud; g.drawHud = function (ctx) { var F = g.F; if (F && F.byway && F.byway.taint && !g.overlay && g.HUD_Y) { ctx.fillStyle = 'rgba(70,255,120,0.055)'; ctx.fillRect(0, 24, COY.W, g.HUD_Y - 24); } return dh0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
