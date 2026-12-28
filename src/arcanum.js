/* CRIMES OF YORE: v0.28. The arcanum: caster gear, as many bases as the armoury has, and what they do.
   Wands that loose bolts of their own for a little focus; sceptres to strike and cast with; staves; things held in the off hand (orbs,
   grimoires, skulls, lanterns, a heart in a jar); robes, hoods, crowns and masks; gloves, slippers, sashes, mantles; rings and pendants.

   What is new under them:
     AEGIS    an energy shield (the data calls it ward; 'the ward' in the lore is a different thing, a word). It takes blows before your
              life does, and comes back on its own once you have not been hit for a while. Poison, bleeding and your own spells' blood go round it.
     spells   power, cast speed, cheaper spells, focus and its return, and a bonus for each school (fire, frost, storm, earth, dark,
              blood, holy).
     chaos    wild surges (a spell goes off free and hard, or the magic does as it pleases), echoes (a spell cast twice), dream power (spells
              stronger while you hallucinate), visions (gear that makes you hallucinate now and then), sight of the unseen, blood casting
              (spells cost life, not focus), focus from kills; and some of it costs you life.
   Every number is in D.ARC. The gear is in D.ARMS.bases with the armoury's, placed by depth and by place the same way; the new place is
   'a', the arcane (labs, temples, palaces, treasure rooms, curio sellers), and casters among the creatures drop it. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, AR = D.ARMS, FG = COY.armsArt; if (!g || !AR || !FG) return;
  var clamp = COY.clamp;
  var ARC = D.ARC = {
    ward: { delay: 4.5, rate: 0.12, floorFull: 1, hold: 3, broken: 1.5 },   /* v0.31 hold: the blow that breaks it is taken whole, up to this many times the shield; broken: seconds longer before a broken shield returns */   /* seconds unhit before it returns, share of the whole a second; full when you arrive on a floor */
    zapCost: 1, zapInt: 0.5, zapLvl: 0.25,             /* a wand's bolt: focus, and what Intelligence and level add to its harm */
    surge: { power: 1.6, good: 0.5 },                  /* a wild surge: how much stronger, and how often it is the good kind */
    echo: 0.8,                                         /* an echoed spell's strength */
    visions: { every: [95, 230], last: [12, 26] },   /* v0.60: was every 60 to 150 seconds */
    caps: { cost: 0.6, cspd: 1.5, resist: 0.8, echo: 0.5, wild: 0.6 },
    list: [] };
  AR.WH.a = 'the arcane';
  var PL = AR.PLACE; PL.lab = 'sa'; ['lab', 'temple', 'throne', 'royal', 'trove', 'fancy', 'summer', 'winter', 'merchant', 'chamber'].forEach(function (a) { if (PL[a] && PL[a].indexOf('a') < 0) PL[a] += 'a'; });
  var KIN = AR.KIN; ['courtmage', 'gobshaman', 'orcshaman', 'cavepainter', 'lich', 'frostelf', 'inquisitor', 'radsmuggler', 'succubus', 'incubus', 'highelf', 'darkelf'].forEach(function (k) { KIN[k] = (KIN[k] || '') + 'a'; });

  // ------------------------------------------------------------------ the catalogue
  var NAMES = {}; Object.keys(D.ITEMS).forEach(function (k) { NAMES[D.ITEMS[k].n.toLowerCase()] = k; });
  var LOOKW = {}; ['wand', 'ring'].forEach(function (c) { (D.LOOKS[c] || []).forEach(function (w) { LOOKW[w + ' ' + c] = 1; }); });
  function put(id, cls, n, o) { if (D.ITEMS[id]) throw new Error('arcanum.js: the id ' + id + ' is taken'); if (NAMES[n.toLowerCase()] || LOOKW[n.toLowerCase()]) throw new Error('arcanum.js: the name ' + n + ' is taken'); NAMES[n.toLowerCase()] = id;
    o.id = id; o.k = id; o.cls = cls; o.n = n; o.base = 1; o.caster = 1; if (o.w === undefined) o.w = 1; if (o.tier === undefined) o.tier = 0; D.ITEMS[id] = o; AR.bases.push(id); ARC.list.push(id); return o; }
  var EL = { m: ['magic', 'arcane', [200, 160, 255]], f: ['fire', 'fire', [255, 120, 40]], c: ['frost', 'frost', [130, 210, 255]], s: ['shock', 'lightning', [250, 240, 120]], d: ['dark', 'shadow', [150, 90, 220]],
    h: ['holy', 'holy', [255, 240, 170]], e: ['pierce', 'stone', [190, 160, 110]], b: ['dark', 'blood', [210, 30, 50]], x: ['magic', 'chaos', [255, 110, 230]] };
  ARC.EL = EL; var SCHOOL_OF = { f: 'fire', c: 'water', s: 'electric', d: 'dark', h: 'divine', e: 'ground', b: 'blood' };
  function zapTrait(o) { var z = o.zap, e = EL[z.e], s = 'Looses ' + (z.e === 'x' ? 'bolts of chaos, a new kind each time' : e[1] + ' bolts') + ', ' + z.dmg[0] + '-' + z.dmg[1] + ', for ' + z.cost + ' focus';
    if (z.st) s += '; they ' + ({ confuse: 'confound', fear: 'terrify', slow: 'slow', stun: 'stun', bleed: 'bleed', burn: 'burn' }[z.st[0]] || z.st[0]); if (z.drain) s += '; drink life'; if (z.pen) s += '; pass through'; return s + '.'; }
  /* a wand: melee is a poke; its business is the bolt */
  function WAND(id, n, tier, p, wh, el, lo, hi, cost, imp, spec, x) { var o = { dmg: [1, 3], dt: 'blunt', reach: 1.0, t: 0.5, w: 0.4, tier: tier, p: p, wh: wh, mat: 'wood', cost: 24 + tier * 11, zap: { e: el, dmg: [lo, hi], cost: cost }, imp: imp || {}, wclass: 'wand' }; for (var k in x || {}) { if (/^(st|drain|pen|boom)$/.test(k)) o.zap[k] = x[k]; else o[k] = x[k]; } o.trait = zapTrait(o); spec.kind = 'wand'; FG.SPEC[id] = spec; FG.FAM[id] = 'wand'; return put(id, 'weapon', n, o); }
  function SCEP(id, n, tier, p, wh, lo, hi, spell, imp, spec, x) { var o = { dmg: [lo, hi], dt: 'blunt', reach: 1.15, t: 0.56, w: 2.2, tier: tier, p: p, wh: wh, mat: 'metal', cost: 30 + tier * 12, spell: spell, imp: imp || {}, stagger: 0.1, wclass: 'sceptre' }; for (var k in x || {}) o[k] = x[k];
    o.trait = 'A blow with weight behind it. Spells ' + Math.round(spell * 100) + '% stronger in this hand.' + (o.extra ? ' ' + o.extra : ''); spec.kind = 'sceptre'; FG.SPEC[id] = spec; FG.FAM[id] = 'sceptre'; return put(id, 'weapon', n, o); }
  function STAF(id, n, tier, p, wh, lo, hi, spell, imp, spec, x) { var o = { dmg: [lo, hi], dt: 'blunt', reach: 1.7, t: 0.6, w: 3, two: 1, guard: 1, tier: tier, p: p, wh: wh, mat: 'wood', cost: 40 + tier * 14, spell: spell, imp: imp || {}, wclass: 'staff' }; for (var k in x || {}) o[k] = x[k];
    o.trait = 'Two hands, long reach, +1 armour in the hand. Spells ' + Math.round(spell * 100) + '% stronger.' + (o.extra ? ' ' + o.extra : ''); spec.kind = 'mstaff'; FG.SPEC[id] = spec; FG.FAM[id] = 'staff'; return put(id, 'weapon', n, o); }
  function ARM(slot) { return function (id, n, tier, p, wh, ac, imp, art, x) { var o = { slot: slot, ac: ac, w: slot === 'body' ? 2 + ac * 1.5 : slot === 'shield' ? 1.2 : 0.6, tier: tier, p: p, wh: wh, imp: imp || {}, mat: art.f === 'mail' || art.f === 'plate' || art.s || art.metal ? 'metal' : 'cloth', cost: Math.round(14 + tier * 9 + ac * ac * 6) }; for (var k in x || {}) o[k] = x[k]; AR.ART[id] = art; return put(id, 'armor', n, o); }; }
  var FOC = ARM('shield'), BODY = ARM('body'), HEAD = ARM('head'), HAND = ARM('hands'), FOOT = ARM('feet'), BELT = ARM('belt'), CLOAK = ARM('cloak');
  function JEWEL(cls) { return function (id, n, tier, p, wh, imp, art) { var o = { plain: 1, imp: imp, tier: tier, p: p, wh: wh, cost: 40 + tier * 12, w: 0.1 }; AR.ART[id] = art; return put(id, cls, n, o); }; }
  var RING = JEWEL('ring'), AMU = JEWEL('amulet');

  var WOOD = [104, 72, 42], DWOOD = [56, 38, 26], PALE = [190, 160, 116], BONE = [226, 216, 186], BLACK = [30, 26, 32], GOLD = [218, 172, 62], SILV = [210, 214, 224], IRON = [78, 80, 90], BRONZE = [170, 116, 60], RED = [150, 24, 34];
  /* wands. spec: L length, wd wood, tip, tc tip colour, glow, wrap, bands */
  WAND('splinterwand', 'splinter wand', 0, 4, 'gta', 'm', 2, 4, 1, { spell: 3 }, { L: 0.27, wd: PALE, tip: 'none', wrap: [120, 90, 60] });
  WAND('fingerwand', 'finger-bone wand', 1, 4, 'ra', 'd', 2, 5, 1, { spell: 4 }, { L: 0.25, wd: BONE, tip: 'claw', tc: BONE, bone: 1 }, { st: ['fear', 1.5] });
  WAND('blackthornwand', 'blackthorn wand', 2, 4, 'wa', 'd', 2, 6, 1, { spell: 5 }, { L: 0.3, wd: [40, 30, 34], tip: 'thorn', tc: [40, 30, 34] }, { st: ['bleed', 3] });
  WAND('rowanwand', 'witch-rowan wand', 3, 4, 'rwa', 'h', 3, 6, 1, { spell: 5, ward: 3 }, { L: 0.3, wd: [150, 70, 50], tip: 'gem', tc: [220, 40, 40], bands: GOLD });
  WAND('willowwand', 'weeping-willow wand', 4, 4, 'wta', 'c', 3, 7, 1, { spell: 6 }, { L: 0.33, wd: [180, 170, 130], tip: 'crystal', tc: [150, 220, 255], glow: 1 }, { st: ['slow', 3] });
  WAND('ashwand', 'ashwood wand', 5, 4, 'wa', 'f', 3, 8, 1, { spell: 6, s_fire: 10 }, { L: 0.32, wd: [90, 84, 78], tip: 'flame', tc: [255, 120, 40], glow: 1 }, { st: ['burn', 3] });
  WAND('quartzwand', 'quartz-tipped wand', 6, 4, 'as', 's', 3, 9, 1, { spell: 8, s_shock: 10 }, { L: 0.3, wd: [60, 50, 44], tip: 'crystal', tc: [240, 236, 255], glow: 1, bands: SILV });
  WAND('serpentwand', 'serpent wand', 7, 3, 'ah', 'b', 4, 8, 1, { spell: 6, s_blood: 12 }, { L: 0.34, wd: [70, 110, 60], tip: 'spiral', tc: [60, 120, 70] }, { drain: 0.2 });
  WAND('witchwand', 'witchwood wand', 8, 3, 'wa', 'd', 4, 10, 1, { spell: 8, s_dark: 12, wild: 4 }, { L: 0.34, wd: [44, 30, 40], tip: 'fork', tc: [150, 90, 220], glow: 1 });
  WAND('fungalwand', 'fungal wand', 9, 3, 'w', 'x', 3, 11, 1, { spell: 6, dream: 25 }, { L: 0.3, wd: [150, 130, 110], tip: 'cap', tc: [170, 40, 60] }, { st: ['confuse', 3] });
  WAND('ivorywand', 'carved ivory wand', 9, 3, 'rc', 'h', 5, 10, 1, { spell: 10, s_holy: 12 }, { L: 0.31, wd: [236, 228, 206], tip: 'star', tc: GOLD, bands: GOLD, bone: 1 });
  WAND('coralwand', 'blood-coral wand', 10, 3, 'eh', 'c', 5, 11, 1, { spell: 10, s_frost: 12 }, { L: 0.3, wd: [226, 110, 90], tip: 'fork', tc: [240, 140, 120], bone: 1 }, { st: ['slow', 3] });
  WAND('amberwand', 'amber-set wand', 11, 3, 'na', 's', 5, 12, 1, { spell: 10, s_shock: 12 }, { L: 0.32, wd: [60, 44, 30], tip: 'gem', tc: [255, 170, 40], glow: 1, bands: GOLD });
  WAND('babblewand', 'babbling wand', 11, 2, 'a', 'x', 4, 13, 1, { spell: 8, wild: 10 }, { L: 0.3, wd: [110, 60, 80], tip: 'mouth', tc: [190, 60, 80] });
  WAND('jetwand', 'jet wand', 12, 3, 'ac', 'd', 6, 12, 1, { spell: 12, s_dark: 14 }, { L: 0.33, wd: [22, 20, 26], tip: 'crystal', tc: [70, 40, 110], glow: 1, bands: SILV });
  WAND('demonhornwand', "demon's-horn wand", 13, 2, 'ar', 'f', 6, 14, 2, { spell: 12, s_fire: 15, wild: 6 }, { L: 0.34, wd: [60, 20, 20], tip: 'horn', tc: [40, 20, 20], horn: 1 }, { st: ['burn', 4] });
  WAND('moonstonewand', 'moonstone wand', 14, 3, 'ac', 'c', 6, 13, 1, { spell: 12, ward: 6 }, { L: 0.32, wd: SILV, tip: 'gem', tc: [200, 220, 255], glow: 1, metal: 1 });
  WAND('thunderwand', 'thunderwood wand', 15, 3, 'na', 's', 6, 15, 2, { spell: 12, cspd: 6 }, { L: 0.35, wd: [70, 70, 90], tip: 'fork', tc: [250, 240, 140], glow: 1 }, { st: ['stun', 0.7] });
  WAND('eyestalkwand', 'eye-stalk wand', 16, 2, 'a', 'x', 5, 15, 2, { spell: 10, dream: 40, seeinv: 1 }, { L: 0.3, wd: [150, 100, 110], tip: 'eye', tc: [240, 236, 220] }, { st: ['confuse', 4] });
  WAND('lichfingerwand', 'lich-finger wand', 17, 2, 'ra', 'd', 7, 16, 2, { spell: 14, fpk: 2 }, { L: 0.28, wd: [200, 196, 170], tip: 'claw', tc: [90, 220, 160], glow: 1, bone: 1 }, { drain: 0.15 });
  WAND('prismwand', 'prismatic wand', 18, 2, 'ae', 'x', 6, 17, 2, { spell: 14, wild: 8 }, { L: 0.32, wd: [230, 230, 240], tip: 'prism', tc: [255, 255, 255], glow: 1, metal: 1 });
  WAND('dreamwand', 'dreaming wand', 19, 2, 'a', 'm', 6, 16, 2, { spell: 10, dream: 80, visions: 1 }, { L: 0.31, wd: [120, 90, 160], tip: 'spiral', tc: [220, 160, 255], glow: 1 });
  WAND('starmetalwand', 'starmetal wand', 20, 2, 'ac', 'm', 8, 18, 2, { spell: 16, cspd: 8 }, { L: 0.34, wd: [60, 64, 90], tip: 'star', tc: [200, 220, 255], glow: 1, metal: 1 });
  WAND('voidwand', 'void wand', 22, 2, 'a', 'd', 9, 20, 2, { spell: 18, frail: 10 }, { L: 0.33, wd: [16, 12, 22], tip: 'void', tc: [40, 0, 60], glow: 1 }, { pen: 1 });
  WAND('sunsteelwand', 'sunsteel wand', 24, 2, 'rch', 'h', 10, 22, 2, { spell: 18, s_holy: 15, s_fire: 15 }, { L: 0.35, wd: [230, 190, 100], tip: 'sun', tc: [255, 220, 120], glow: 1, metal: 1 }, { st: ['burn', 3] });
  /* sceptres. spec: L, shaft colour, head, hc, gem */
  SCEP('woodsceptre', 'carved sceptre', 0, 4, 'tra', 2, 6, 0.06, {}, { L: 0.5, sh: WOOD, head: 'knob', hc: DWOOD, wood: 1 });
  SCEP('bonesceptre', 'bone sceptre', 2, 4, 'ra', 3, 7, 0.08, { s_dark: 8 }, { L: 0.5, sh: BONE, head: 'skull', hc: BONE, bone: 1 });
  SCEP('bronzesceptre', 'bronze sceptre', 3, 4, 'cr', 3, 8, 0.1, {}, { L: 0.52, sh: BRONZE, head: 'flange', hc: BRONZE });
  SCEP('idolsceptre', 'idol sceptre', 5, 3, 'wh', 4, 8, 0.12, { wild: 3 }, { L: 0.5, sh: [120, 90, 60], head: 'idol', hc: [150, 120, 70], wood: 1 });
  SCEP('flangesceptre', 'flanged sceptre', 6, 4, 'rm', 4, 10, 0.1, { ward: 4 }, { L: 0.55, sh: IRON, head: 'flange', hc: [150, 154, 166], gem: [60, 120, 220] });
  SCEP('crystalsceptre', 'crystal sceptre', 7, 3, 'a', 4, 9, 0.15, { s_frost: 8 }, { L: 0.52, sh: SILV, head: 'crystal', hc: [170, 220, 255] });
  SCEP('skullsceptre', 'skull sceptre', 8, 3, 'ra', 4, 10, 0.14, { s_dark: 12, fpk: 1 }, { L: 0.54, sh: [50, 44, 50], head: 'skull', hc: BONE, gem: [80, 220, 120] });
  SCEP('priestsceptre', "priest's sceptre", 9, 3, 'r', 5, 10, 0.14, { s_holy: 12, ward: 5 }, { L: 0.55, sh: GOLD, head: 'sun', hc: GOLD, gem: [255, 250, 220] });
  SCEP('jewelsceptre', 'jewelled sceptre', 10, 3, 'ce', 5, 10, 0.16, { cha: 1 }, { L: 0.53, sh: GOLD, head: 'orb', hc: GOLD, gem: [40, 140, 90] });
  SCEP('witchsceptre', "witch's sceptre", 11, 3, 'wa', 5, 11, 0.18, { wild: 6, s_dark: 8 }, { L: 0.5, sh: [50, 34, 44], head: 'horn', hc: [40, 30, 30], gem: [150, 90, 220] });
  SCEP('voidsceptre', 'void sceptre', 12, 3, 'a', 5, 12, 0.2, { ward: 6 }, { L: 0.55, sh: [30, 26, 40], head: 'cage', hc: [60, 50, 80], gem: [80, 0, 120] });
  SCEP('sunsceptre', 'sun sceptre', 13, 3, 'rc', 6, 12, 0.18, { s_holy: 10, s_fire: 10 }, { L: 0.56, sh: GOLD, head: 'sun', hc: [255, 200, 90], gem: [255, 140, 40] });
  SCEP('bloodsceptre', 'blood sceptre', 14, 2, 'ar', 6, 13, 0.2, { s_blood: 18, bloodcast: 1 }, { L: 0.53, sh: [90, 20, 26], head: 'heart', hc: [150, 20, 34] });
  SCEP('abyssceptre', 'abyssal sceptre', 15, 3, 'a', 6, 14, 0.22, { s_dark: 14 }, { L: 0.56, sh: [26, 22, 30], head: 'eye', hc: [40, 30, 50], gem: [200, 40, 60] });
  SCEP('royalsceptre', 'royal sceptre', 16, 2, 'c', 6, 13, 0.22, { cha: 2, ward: 6 }, { L: 0.58, sh: GOLD, head: 'crown', hc: GOLD, gem: [200, 20, 50] });
  SCEP('thundersceptre', 'thunder sceptre', 17, 3, 'na', 6, 14, 0.22, { s_shock: 16 }, { L: 0.56, sh: [80, 84, 100], head: 'wings', hc: SILV, gem: [250, 240, 140] });
  SCEP('frostsceptre', 'frost sceptre', 18, 3, 'na', 6, 14, 0.24, { s_frost: 16 }, { L: 0.56, sh: [170, 200, 230], head: 'crystal', hc: [200, 236, 255], gem: [120, 200, 255] });
  SCEP('godseyesceptre', "eye-of-god sceptre", 20, 2, 'ar', 7, 13, 0.28, { dream: 50, seeinv: 1, visions: 1 }, { L: 0.56, sh: GOLD, head: 'eye', hc: GOLD, gem: [60, 160, 255] });
  SCEP('sovsceptre', 'sovereign sceptre', 23, 2, 'c', 7, 13, 0.32, { ward: 10, cspd: 6 }, { L: 0.6, sh: GOLD, head: 'crown', hc: [240, 200, 90], gem: [90, 40, 200] });
  SCEP('madkingsceptre', "mad king's sceptre", 26, 1, 'c', 7, 13, 0.45, { wild: 18, visions: 1 }, { L: 0.58, sh: [120, 30, 110], head: 'jester', hc: [200, 40, 160], gem: [40, 240, 120] }, { extra: 'It laughs when you cast.' });
  /* staves. spec: len, wood, head, hc, glow */
  STAF('gnarlstaff', 'gnarled staff', 1, 4, 'wa', 3, 7, 0.18, {}, { len: 1.6, wd: [80, 60, 40], head: 'knot', gnarl: 1 });
  STAF('femurstaff', 'femur staff', 3, 3, 'ra', 3, 8, 0.2, { s_dark: 8 }, { len: 1.5, wd: BONE, head: 'knuckle', bone: 1 });
  STAF('antlerstaff', 'antler staff', 4, 4, 'wn', 3, 8, 0.22, { s_earth: 10 }, { len: 1.65, wd: [96, 72, 46], head: 'antler', hc: [220, 206, 170] });
  STAF('serpentstaff', 'serpentine staff', 4, 3, 'he', 3, 8, 0.22, { s_blood: 8 }, { len: 1.6, wd: [70, 100, 60], head: 'serpent', hc: [70, 120, 60], twist: 1 });
  STAF('crescentstaff', 'crescent staff', 5, 4, 'ra', 4, 9, 0.24, { ward: 4 }, { len: 1.7, wd: DWOOD, head: 'crescent', hc: SILV });
  STAF('thornstaff', 'thorn staff', 6, 3, 'w', 4, 9, 0.24, { s_earth: 8 }, { len: 1.62, wd: [50, 40, 30], head: 'thorns', hc: [60, 50, 30], thorny: 1 });
  STAF('lanternstaff', 'lantern staff', 7, 3, 'ta', 4, 9, 0.24, { light: 6 }, { len: 1.72, wd: WOOD, head: 'lantern', hc: IRON, glow: [255, 190, 90] });
  STAF('crystalstaff', 'crystal staff', 8, 3, 'a', 4, 10, 0.3, { s_frost: 8 }, { len: 1.7, wd: [200, 210, 230], head: 'crystal', hc: [160, 220, 255], glow: [160, 220, 255], metal: 1 });
  STAF('censerstaff', 'censer staff', 9, 3, 'r', 4, 10, 0.28, { s_holy: 10, fpr: 15 }, { len: 1.72, wd: GOLD, head: 'censer', hc: GOLD, glow: [255, 200, 120], metal: 1 });
  STAF('cagestaff', 'cage staff', 10, 3, 'a', 5, 10, 0.32, { ward: 6 }, { len: 1.72, wd: DWOOD, head: 'cage', hc: IRON, glow: [190, 140, 255] });
  STAF('seawitchstaff', 'sea-witch staff', 11, 3, 'th', 5, 11, 0.32, { s_frost: 14 }, { len: 1.66, wd: [90, 110, 110], head: 'fork', hc: [226, 110, 90], twist: 1 });
  STAF('emberstaff', 'ember staff', 12, 3, 'na', 5, 12, 0.34, { s_fire: 16 }, { len: 1.7, wd: [44, 30, 26], head: 'brazier', hc: IRON, glow: [255, 120, 30] });
  STAF('stormstaff', 'storm staff', 13, 3, 'na', 5, 12, 0.34, { s_shock: 16 }, { len: 1.72, wd: [80, 84, 100], head: 'rod', hc: [200, 200, 220], glow: [250, 240, 140], metal: 1 });
  STAF('icestaff', 'ice-wrought staff', 14, 3, 'n', 5, 12, 0.36, { s_frost: 16, ward: 6 }, { len: 1.7, wd: [180, 210, 236], head: 'crystal', hc: [200, 240, 255], glow: [180, 230, 255], metal: 1 });
  STAF('hereticstaff', "heretic's staff", 15, 3, 'ar', 6, 13, 0.38, { s_dark: 16, wild: 5 }, { len: 1.7, wd: [36, 26, 30], head: 'skull', hc: BONE, glow: [140, 60, 220] });
  STAF('judgestaff', 'staff of judgement', 16, 3, 'rc', 6, 13, 0.38, { s_holy: 16, ward: 8 }, { len: 1.74, wd: GOLD, head: 'ring', hc: GOLD, glow: [255, 240, 180], metal: 1 });
  STAF('eclipsestaff', 'eclipse staff', 18, 2, 'a', 6, 14, 0.42, { s_dark: 12, s_holy: 12 }, { len: 1.74, wd: BLACK, head: 'eclipse', hc: GOLD, glow: [255, 220, 140] });
  STAF('eyestaff', 'staff of many eyes', 19, 2, 'a', 6, 14, 0.4, { dream: 60, seeinv: 1, visions: 1 }, { len: 1.68, wd: [110, 80, 90], head: 'eyes', hc: [240, 230, 220] });
  STAF('maelstaff', 'maelstrom staff', 20, 2, 'a', 6, 15, 0.46, { wild: 12, echo: 6 }, { len: 1.74, wd: [40, 50, 80], head: 'spiral', hc: [120, 200, 255], glow: [140, 220, 255] });
  STAF('stareaterstaff', 'star-eater staff', 22, 2, 'a', 6, 15, 0.52, { frail: 12, ward: 10 }, { len: 1.76, wd: [20, 16, 26], head: 'void', hc: [20, 10, 30], glow: [120, 60, 200] });
  STAF('archstaff', "archmagus's staff", 24, 2, 'ac', 6, 15, 0.55, { cspd: 8, ward: 12, cost: 10 }, { len: 1.8, wd: [60, 40, 70], head: 'orb', hc: GOLD, glow: [180, 140, 255], metal: 1 });
  STAF('hollowstaff', 'staff of the hollow god', 27, 1, 'a', 7, 15, 0.7, { dream: 80, visions: 1, wild: 10, frail: 10 }, { len: 1.8, wd: [70, 60, 50], head: 'hand', hc: [160, 140, 120], glow: [255, 80, 200] });
  /* the off hand. art: s focus shape, c colour, gl glow */
  FOC('glassorb', 'clouded orb', 0, 4, 'ta', 0, { ward: 3 }, { s: 'orb', c: [200, 210, 220], gl: 0.25 });
  FOC('grimoire', 'tattered grimoire', 1, 4, 'ga', 0, { spell: 5 }, { s: 'tome', c: [90, 60, 40], t: [180, 150, 90] });
  FOC('effigy', 'wax effigy', 3, 3, 'wr', 0, { spell: 4, s_dark: 8 }, { s: 'effigy', c: [220, 200, 150] });
  FOC('hymnal', 'hymnal', 3, 4, 'r', 0, { s_holy: 10, fpr: 10 }, { s: 'tome', c: [230, 220, 196], t: GOLD });
  FOC('smokyorb', 'smoky orb', 4, 3, 'a', 0, { ward: 5, spell: 3 }, { s: 'orb', c: [110, 100, 120], gl: 0.3 });
  FOC('grinskull', 'grinning skull', 5, 3, 'gr', 0, { s_dark: 10, fpk: 1 }, { s: 'skull', c: BONE });
  FOC('bookhours', 'book of hours', 6, 3, 'rc', 0, { spell: 6, cost: 6 }, { s: 'tome', c: [40, 60, 120], t: GOLD });
  FOC('roseorb', 'rose-quartz orb', 6, 3, 'ac', 0, { ward: 7, cha: 1 }, { s: 'orb', c: [240, 170, 190], gl: 0.35 });
  FOC('censer', 'prayer censer', 7, 3, 'r', 0, { s_holy: 10, ward: 4 }, { s: 'censer', c: GOLD, gl: 0.6 });
  FOC('witchlantern', 'witch-light lantern', 8, 3, 'wa', 0, { light: 7, spell: 4 }, { s: 'lantern', c: IRON, gl: 0.9, lc: [150, 255, 170] });
  FOC('stormorb', 'storm orb', 8, 3, 'na', 0, { s_shock: 12, ward: 5 }, { s: 'orb', c: [180, 190, 255], gl: 0.7, swirl: [250, 250, 160] });
  FOC('blackcodex', 'black codex', 9, 3, 'a', 0, { s_dark: 12, spell: 6 }, { s: 'tome', c: [20, 18, 24], t: [150, 30, 40], lock: 1 });
  FOC('frostorb', 'frost orb', 10, 3, 'na', 0, { s_frost: 12, ward: 6 }, { s: 'orb', c: [170, 230, 255], gl: 0.6 });
  FOC('emberorb', 'ember orb', 10, 3, 'na', 0, { s_fire: 12, ward: 6 }, { s: 'orb', c: [255, 140, 60], gl: 0.75 });
  FOC('relichand', 'reliquary hand', 11, 2, 'rc', 0, { ward: 8, s_holy: 8 }, { s: 'hand', c: GOLD });
  FOC('eyeorb', 'staring orb', 12, 2, 'a', 0, { dream: 40, seeinv: 1 }, { s: 'eye', c: [240, 236, 226], iris: [60, 150, 90] });
  FOC('fleshtome', 'flesh-bound tome', 13, 2, 'ar', 0, { s_blood: 16, bloodcast: 1, spell: 8 }, { s: 'tome', c: [200, 150, 130], t: [120, 30, 30], flesh: 1 });
  FOC('voidorb', 'void orb', 14, 2, 'a', 0, { ward: 10, s_dark: 8 }, { s: 'orb', c: [30, 10, 50], gl: 0.5, swirl: [150, 80, 255] });
  FOC('heartjar', 'heart in a jar', 15, 2, 'a', 0, { s_blood: 16, hp: 6 }, { s: 'jar', c: [140, 170, 150], heart: [150, 20, 30] });
  FOC('scrymirror', 'scrying mirror', 16, 2, 'ac', 0, { seeinv: 1, ward: 8, spell: 6 }, { s: 'mirror', c: SILV, t: GOLD });
  FOC('bloodorb', 'bleeding orb', 17, 2, 'a', 0, { s_blood: 14, ward: 8 }, { s: 'orb', c: [150, 10, 30], gl: 0.5, drip: 1 });
  FOC('deepidol', 'idol of the deep', 19, 2, 'ha', 0, { wild: 10, dream: 40, visions: 1 }, { s: 'idol', c: [60, 110, 100] });
  FOC('dreamorb', 'dreaming orb', 20, 2, 'a', 0, { dream: 60, ward: 10, visions: 1 }, { s: 'orb', c: [200, 160, 255], gl: 0.7, swirl: [255, 200, 255] });
  FOC('unwritten', 'unwritten book', 22, 1, 'a', 0, { echo: 8, wild: 6, spell: 10 }, { s: 'tome', c: [240, 236, 226], t: [240, 236, 226], blank: 1 });
  /* body. art: f, c, pat (runes|stars|eyes|embroid|flames|frost|storm|void|sigil|plain|quilt), t trim; robe: 1 long */
  var R = function (id, n, tier, p, wh, ac, imp, c, pat, t, x) { return BODY(id, n, tier, p, wh, ac, imp, { f: 'cloth', c: c, pat: pat, t: t, robe: 1 }, x); };
  R('tatterrobe', 'tattered robe', 0, 5, 'gtw', 0, { ward: 3 }, [96, 88, 76], 'plain');
  R('novicerobe', 'novice robe', 1, 5, 'ta', 0, { ward: 4, spell: 3 }, [70, 80, 120], 'plain', [200, 190, 160]);
  R('hemphabit', 'hemp habit', 1, 4, 'r', 1, { ward: 3, fpr: 8 }, [150, 130, 96], 'plain', [90, 70, 50]);
  R('woolrobe', 'woollen robe', 2, 4, 'tn', 1, { ward: 5 }, [110, 70, 56], 'quilt');
  R('monkhabit', "monk's habit", 2, 4, 'r', 0, { ward: 4, fpr: 12 }, [60, 50, 44], 'plain', [140, 120, 90]);
  R('linenvest', 'linen vestment', 3, 4, 'rc', 0, { ward: 6, s_holy: 6 }, [226, 220, 200], 'embroid', GOLD);
  R('acolyterobe', "acolyte's robe", 3, 4, 'ra', 0, { ward: 6, spell: 4 }, [130, 30, 36], 'sigil', [230, 200, 120]);
  R('witchshift', "witch's shift", 4, 4, 'wa', 0, { ward: 5, s_dark: 8, cha: 1 }, [36, 26, 44], 'stars', [120, 80, 160]);
  R('pilgrimcassock', "pilgrim's cassock", 4, 4, 'rt', 1, { ward: 6, res: 4 }, [80, 76, 70], 'plain', [40, 36, 34]);
  R('silkrobe', 'silk robe', 6, 3, 'eca', 0, { ward: 8, cspd: 4 }, [150, 40, 90], 'embroid', GOLD);
  R('embroidrobe', 'embroidered robe', 7, 3, 'ca', 0, { ward: 9, spell: 5 }, [40, 60, 120], 'embroid', [230, 190, 90]);
  R('sagerobe', "sage's robe", 8, 3, 'a', 0, { ward: 10, fp: 6, cost: 8 }, [90, 110, 90], 'runes', [220, 210, 170]);
  R('astrolrobe', "astrologer's robe", 9, 3, 'ac', 0, { ward: 10, spell: 6 }, [20, 26, 70], 'stars', [230, 220, 140]);
  R('alchcoat', "alchemist's coat", 8, 3, 'ta', 1, { ward: 8, res: 8 }, [110, 90, 60], 'plain', [60, 110, 60]);
  R('priestvest', "priest's vestments", 9, 3, 'r', 1, { ward: 10, s_holy: 10 }, [236, 230, 214], 'embroid', [150, 20, 30]);
  R('necrorobe', "necromancer's robe", 10, 3, 'ra', 0, { ward: 11, s_dark: 12 }, [24, 30, 26], 'runes', [100, 220, 140]);
  R('pyrorobe', "pyromancer's robe", 11, 3, 'na', 0, { ward: 11, s_fire: 12 }, [140, 40, 20], 'flames', [255, 160, 40]);
  R('frostrobe', 'frostweave robe', 12, 3, 'na', 0, { ward: 12, s_frost: 12 }, [140, 190, 220], 'frost', [240, 250, 255]);
  R('stormrobe', 'stormweave robe', 13, 3, 'na', 0, { ward: 12, s_shock: 12 }, [50, 56, 90], 'storm', [250, 240, 140]);
  R('bloodgown', 'blood-silk gown', 13, 2, 'ca', 0, { ward: 10, s_blood: 14, cha: 1 }, [110, 10, 24], 'embroid', [40, 0, 10]);
  R('oracleshroud', "oracle's shroud", 14, 2, 'ar', 0, { ward: 12, dream: 40, visions: 1 }, [210, 206, 220], 'eyes', [120, 100, 160]);
  R('bishopraiment', "bishop's raiment", 15, 2, 'rc', 1, { ward: 14, s_holy: 12, fpr: 10 }, [236, 226, 200], 'embroid', GOLD);
  R('dreamrobe', 'dreamweave robe', 16, 2, 'a', 0, { ward: 13, dream: 50 }, [120, 90, 170], 'stars', [230, 180, 255]);
  R('archonraiment', "archon's raiment", 18, 2, 'ca', 1, { ward: 16, spell: 8, cspd: 4 }, [70, 20, 90], 'sigil', GOLD);
  R('chaosrobe', 'chaos-woven robe', 19, 2, 'a', 0, { ward: 14, wild: 10 }, [60, 140, 120], 'void', [255, 90, 200]);
  R('voidsilk', 'void-silk robe', 20, 2, 'a', 0, { ward: 20, frail: 8 }, [18, 14, 26], 'void', [120, 60, 200]);
  R('lichshroud', 'lich shroud', 21, 2, 'ra', 0, { ward: 18, s_dark: 14, fpk: 2 }, [70, 70, 60], 'runes', [120, 255, 170]);
  R('starfallrobe', 'starfall robe', 22, 2, 'ac', 0, { ward: 20, spell: 10 }, [14, 18, 50], 'stars', [255, 250, 220]);
  R('seraphvest', "seraph's vestments", 24, 1, 'rc', 1, { ward: 22, s_holy: 16, res: 8 }, [248, 244, 232], 'embroid', [255, 210, 110]);
  R('thousandeyes', 'robe of a thousand eyes', 26, 1, 'a', 0, { ward: 20, dream: 80, seeinv: 1, visions: 1 }, [150, 110, 120], 'eyes', [250, 240, 220]);
  BODY('spellweave', 'spellweave tunic', 10, 3, 'ac', 2, { ward: 8, spell: 4 }, { f: 'leather', c: [60, 50, 90], pat: 'plain', t: [200, 180, 255] });
  BODY('warlockleather', "warlock's leathers", 11, 3, 'aw', 2, { ward: 8, s_dark: 8 }, { f: 'leather', c: [40, 24, 30], pat: 'studs', t: [160, 30, 60] });
  BODY('runichauberk', 'runic hauberk', 14, 2, 'an', 3, { ward: 10, res: 6 }, { f: 'mail', c: [120, 140, 170] });
  BODY('battlemagecoat', "battlemage's coat", 16, 2, 'mac', 3, { ward: 12, spell: 4 }, { f: 'cloth', c: [70, 30, 40], pat: 'rivets', t: GOLD });
  /* heads. art: hd shape (hood|wizard|cap|turban|crown|circlet|mask|mitre|veil|diadem|antlers|thorns|halo|thirdeye), c, t */
  HEAD('clothhood', 'cloth hood', 0, 5, 'gtw', 0, { ward: 2 }, { hd: 'hood', c: [90, 80, 70] });
  HEAD('cowl', 'cowl', 1, 4, 'rt', 0, { ward: 3, fpr: 5 }, { hd: 'hood', c: [50, 44, 40] });
  HEAD('scholarcap', "scholar's cap", 2, 4, 'ta', 0, { fp: 4 }, { hd: 'cap', c: [40, 40, 70] });
  HEAD('pointedhat', 'pointed hat', 3, 4, 'wa', 0, { ward: 3, spell: 3 }, { hd: 'wizard', c: [70, 50, 110] });
  HEAD('veil', 'mourning veil', 4, 3, 'rc', 0, { ward: 3, s_dark: 6 }, { hd: 'veil', c: [26, 22, 28] });
  HEAD('silvercirclet', 'silver circlet', 5, 3, 'ca', 0, { ward: 4, fp: 4 }, { hd: 'circlet', c: SILV, gem: [120, 160, 230] });
  HEAD('plaguemask', 'plague mask', 6, 3, 'ta', 1, { res: 6, ward: 2 }, { hd: 'mask', c: [44, 36, 30], beak: 1 });
  HEAD('wizardhat', "wizard's hat", 6, 3, 'a', 0, { ward: 5, spell: 5 }, { hd: 'wizard', c: [30, 40, 110], stars: 1 });
  HEAD('sageturban', "sage's turban", 7, 3, 'eh', 0, { ward: 5, fpr: 10 }, { hd: 'turban', c: [220, 210, 190], gem: [40, 160, 120] });
  HEAD('mitre', 'mitre', 8, 3, 'r', 0, { ward: 6, s_holy: 8 }, { hd: 'mitre', c: [236, 230, 214], t: GOLD });
  HEAD('jewelcirclet', 'jewelled circlet', 9, 3, 'ce', 0, { ward: 6, spell: 5 }, { hd: 'circlet', c: GOLD, gem: [200, 30, 60] });
  HEAD('antlercrown', 'antler crown', 10, 3, 'wn', 0, { ward: 6, s_earth: 10 }, { hd: 'antlers', c: [200, 186, 150] });
  HEAD('bonecrown', 'bone crown', 11, 3, 'ra', 0, { ward: 7, s_dark: 10 }, { hd: 'crown', c: BONE });
  HEAD('porcelainmask', 'porcelain mask', 12, 2, 'c', 0, { ward: 7, cha: 2 }, { hd: 'mask', c: [240, 236, 230] });
  HEAD('thorncrown', 'crown of thorns', 13, 2, 'ar', 0, { s_blood: 14, ward: 6, frail: 5 }, { hd: 'thorns', c: [60, 44, 30] });
  HEAD('eyelesshood', 'eyeless hood', 14, 2, 'a', 0, { ward: 8, dream: 40, visions: 1 }, { hd: 'hood', c: [24, 18, 22], blind: 1 });
  HEAD('thirdeye', 'third-eye band', 15, 2, 'ah', 0, { seeinv: 1, ward: 6, spell: 6 }, { hd: 'thirdeye', c: [120, 30, 40], gem: [60, 220, 200] });
  HEAD('manyfaces', 'mask of many faces', 16, 2, 'a', 0, { wild: 8, ward: 8, cha: 1 }, { hd: 'mask', c: [180, 60, 140], faces: 1 });
  HEAD('astraldiadem', 'astral diadem', 18, 2, 'ac', 0, { ward: 10, spell: 8 }, { hd: 'diadem', c: SILV, gem: [160, 200, 255] });
  HEAD('ashhalo', 'halo of ash', 20, 2, 'ra', 0, { ward: 10, s_fire: 10, s_holy: 10 }, { hd: 'halo', c: [90, 80, 76], gem: [255, 150, 60] });
  HEAD('starcrown', 'crown of stars', 22, 1, 'ac', 0, { ward: 12, spell: 10, cspd: 4 }, { hd: 'crown', c: [60, 70, 120], stars: 1 });
  HEAD('hollowmask', 'mask of the hollow god', 25, 1, 'a', 0, { dream: 80, visions: 1, wild: 8, ward: 10 }, { hd: 'mask', c: [150, 140, 120], hollow: 1 });
  /* hands */
  HAND('inkgloves', 'ink-stained gloves', 0, 4, 'ta', 0, { fp: 2 }, { g: 'glove', c: [60, 56, 70], ink: 1 });
  HAND('silkwraps', 'silk wraps', 2, 4, 'eca', 0, { cspd: 3, ward: 2 }, { g: 'wraps', c: [150, 40, 90] });
  HAND('conjurergloves', "conjurer's gloves", 5, 3, 'a', 0, { ward: 3, spell: 3 }, { g: 'long', c: [40, 30, 70] });
  HAND('bonerings', 'bone-ringed gloves', 7, 3, 'ra', 0, { s_dark: 8, ward: 3 }, { g: 'glove', c: [30, 26, 30], cuff: 1 });
  HAND('sorcgloves', "sorcerer's gloves", 9, 3, 'a', 0, { ward: 4, cspd: 4 }, { g: 'long', c: [90, 20, 40] });
  HAND('gildedgloves', 'gilded gloves', 11, 2, 'c', 0, { ward: 5, cha: 1 }, { g: 'glove', c: [200, 160, 60], cuff: 1 });
  HAND('spellgloves', 'spellweave gloves', 12, 3, 'a', 0, { ward: 5, spell: 4 }, { g: 'long', c: [70, 60, 120] });
  HAND('ashgloves', 'ash-grey gloves', 14, 2, 'na', 0, { s_fire: 10, ward: 5 }, { g: 'glove', c: [110, 106, 100] });
  HAND('rimegloves', 'rime-touched gloves', 14, 2, 'na', 0, { s_frost: 10, ward: 5 }, { g: 'glove', c: [170, 210, 236] });
  HAND('stormgloves', 'storm-touched gloves', 15, 2, 'na', 0, { s_shock: 10, ward: 5 }, { g: 'glove', c: [60, 64, 96] });
  HAND('bloodgloves', 'blood-letter gloves', 16, 2, 'ar', 0, { s_blood: 12, cspd: 4 }, { g: 'long', c: [100, 10, 20] });
  HAND('hollowhand', 'gloves of the hollow hand', 20, 1, 'a', 0, { echo: 6, ward: 6, frail: 5 }, { g: 'long', c: [200, 196, 186] });
  /* feet */
  FOOT('slippers', 'cloth slippers', 0, 4, 'ta', 0, { fpr: 6 }, { b: 'boot', c: [120, 90, 70], h: 0.06, toe: 1 });
  FOOT('feltboots', 'felt boots', 2, 4, 'tn', 0, { ward: 2 }, { b: 'boot', c: [100, 90, 80], h: 0.16 });
  FOOT('velvetslippers', 'velvet slippers', 5, 3, 'ca', 0, { ward: 3, cha: 1 }, { b: 'boot', c: [110, 20, 60], h: 0.07, toe: 1 });
  FOOT('silkboots', 'silk boots', 8, 3, 'ea', 0, { ward: 4, cspd: 3 }, { b: 'boot', c: [40, 70, 110], h: 0.2 });
  FOOT('boneheels', 'bone-heeled boots', 9, 3, 'ra', 0, { ward: 4, s_dark: 6 }, { b: 'boot', c: [30, 24, 28], h: 0.22 });
  FOOT('wanderboots', "wanderer's boots", 10, 3, 'tw', 0, { ward: 4, spd: 1 }, { b: 'boot', c: [90, 70, 50], h: 0.26 });
  FOOT('ashboots', 'ashen boots', 12, 2, 'na', 0, { ward: 5, s_fire: 8 }, { b: 'boot', c: [70, 66, 62], h: 0.22 });
  FOOT('frostwalkers', 'frostwalkers', 14, 2, 'n', 0, { ward: 5, s_frost: 8, warm: 4 }, { b: 'boot', c: [180, 210, 230], h: 0.24, fur: 1 });
  FOOT('astralslippers', 'astral slippers', 15, 2, 'a', 0, { ward: 6, spell: 4 }, { b: 'boot', c: [30, 34, 80], h: 0.08, toe: 1 });
  FOOT('stormstriders', 'stormstriders', 16, 2, 'na', 0, { ward: 6, s_shock: 8 }, { b: 'boot', c: [60, 64, 90], h: 0.28 });
  FOOT('dreamroad', 'boots of the dreaming road', 19, 1, 'a', 0, { ward: 6, dream: 30, visions: 1 }, { b: 'boot', c: [140, 100, 190], h: 0.22 });
  FOOT('voidtread', 'void-treads', 21, 1, 'a', 0, { ward: 8, frail: 4 }, { b: 'boot', c: [20, 16, 26], h: 0.24 });
  /* belts */
  BELT('cordbelt', 'cord belt', 0, 4, 'tr', 0, { fpr: 5 }, { w: 'rope', c: [200, 180, 140] }, { carry: 2 });
  BELT('herbbelt', 'herb-pouch belt', 2, 4, 'tw', 0, { fpr: 10 }, { w: 'belt', c: [80, 56, 36], buckle: BRONZE, pouch: 2 }, { carry: 4 });
  BELT('scrollbelt', 'scroll belt', 4, 3, 'ta', 0, { fp: 4, cost: 5 }, { w: 'belt', c: [60, 40, 30], buckle: IRON, pouch: 3 }, { carry: 4 });
  BELT('ordersash', 'sash of the order', 7, 3, 'r', 0, { ward: 4, s_holy: 6 }, { w: 'sash', c: [220, 200, 160] });
  BELT('bandolier', "alchemist's bandolier", 9, 3, 'ta', 0, { res: 5 }, { w: 'belt', c: [70, 46, 30], buckle: BRASS(), pouch: 3, studs: 1 }, { carry: 8 });
  BELT('silverchainbelt', 'silver chain belt', 11, 2, 'ca', 0, { ward: 5, spell: 3 }, { w: 'belt', c: SILV, buckle: SILV, rings: 1 });
  BELT('witchgirdle', "witch's girdle", 12, 2, 'wa', 0, { s_dark: 8, ward: 4, cha: 1 }, { w: 'sash', c: [40, 20, 50] });
  BELT('serpentbelt', 'serpent belt', 15, 2, 'ha', 0, { s_blood: 10, ward: 5 }, { w: 'belt', c: [60, 100, 60], buckle: GOLD });
  BELT('runebelt', 'runed girdle', 17, 2, 'an', 0, { ward: 7, res: 6 }, { w: 'belt', c: [50, 50, 60], buckle: SILV, wide: 1 });
  BELT('voidgirdle', 'girdle of the void', 20, 1, 'a', 0, { ward: 10, frail: 4 }, { w: 'sash', c: [20, 14, 28] });
  /* cloaks */
  CLOAK('shawl', 'woollen shawl', 0, 4, 'tw', 0, { ward: 2, warm: 2 }, { k: 'cape', c: [120, 100, 80] });
  CLOAK('pilgrimcloak', "pilgrim's cloak", 2, 4, 'rt', 1, { ward: 2, fpr: 6 }, { k: 'cloak', c: [90, 80, 64] });
  CLOAK('featherhcloak', 'feathered cloak', 6, 3, 'wh', 0, { ward: 4, cspd: 3 }, { k: 'cloak', c: [30, 30, 36], fur: [70, 60, 90] });
  CLOAK('starrymantle', 'starry mantle', 10, 3, 'ac', 0, { ward: 6, spell: 4 }, { k: 'cloak', c: [20, 24, 70], fur: [220, 210, 140] });
  CLOAK('shadowcloak', 'shadow cloak', 12, 2, 'a', 0, { ward: 5, stealth: 10, s_dark: 6 }, { k: 'cloak', c: [16, 14, 20] });
  CLOAK('embercloak', 'cloak of embers', 14, 2, 'na', 0, { ward: 6, s_fire: 8, warm: 6 }, { k: 'cloak', c: [120, 30, 20], fur: [255, 130, 40] });
  CLOAK('rimecloak', 'cloak of rime', 14, 2, 'n', 0, { ward: 6, s_frost: 8, warm: 6 }, { k: 'cloak', c: [160, 200, 230], fur: [240, 250, 255] });
  CLOAK('stormcloak', 'stormcloak', 16, 2, 'na', 0, { ward: 7, s_shock: 8 }, { k: 'cloak', c: [50, 54, 80], fur: [250, 240, 140] });
  CLOAK('eyemantle', 'mantle of eyes', 18, 1, 'a', 0, { ward: 7, dream: 40, seeinv: 1, visions: 1 }, { k: 'cloak', c: [150, 100, 110], fur: [240, 230, 210] });
  CLOAK('voidcloak', 'cloak of the void', 22, 1, 'a', 0, { ward: 10, spell: 5, frail: 4 }, { k: 'cape', c: [14, 10, 22], t: [120, 60, 200] });
  /* rings: plain, known on sight */
  RING('ironsigil', 'iron sigil ring', 2, 4, 'ga', { spell: 3 }, { r: 'signet', c: IRON });
  RING('runedband', 'runed band', 4, 4, 'a', { ward: 3 }, { r: 'band', c: [150, 154, 166] });
  RING('amethystring', 'amethyst ring', 6, 3, 'ca', { spell: 5 }, { r: 'gem', c: SILV, gem: [150, 80, 200] });
  RING('lapisring', 'lapis ring', 7, 3, 'eh', { fpr: 15 }, { r: 'gem', c: GOLD, gem: [40, 70, 170] });
  RING('carnelianring', 'carnelian ring', 8, 3, 'h', { s_fire: 10 }, { r: 'gem', c: GOLD, gem: [210, 80, 40] });
  RING('sapphirering', 'sapphire ring', 9, 3, 'ca', { ward: 5 }, { r: 'gem', c: SILV, gem: [40, 80, 220] });
  RING('topazring', 'topaz ring', 10, 3, 'na', { s_shock: 10 }, { r: 'gem', c: GOLD, gem: [255, 190, 60] });
  RING('aquaring', 'aquamarine ring', 11, 3, 'na', { s_frost: 10 }, { r: 'gem', c: SILV, gem: [110, 210, 220] });
  RING('rubyring', 'ruby ring', 12, 3, 'c', { spell: 6, s_fire: 5 }, { r: 'gem', c: GOLD, gem: [200, 20, 40] });
  RING('bloodstonering', 'bloodstone ring', 13, 2, 'ra', { s_blood: 12 }, { r: 'gem', c: IRON, gem: [40, 80, 40] });
  RING('emeraldring', 'emerald ring', 14, 2, 'ce', { ward: 6, fp: 4 }, { r: 'gem', c: GOLD, gem: [30, 170, 90] });
  RING('obsidianring', 'obsidian ring', 15, 2, 'a', { s_dark: 12 }, { r: 'band', c: [24, 20, 30], thick: 1, stone: 1 });
  RING('eyering', 'staring ring', 16, 2, 'a', { dream: 30, seeinv: 1 }, { r: 'gem', c: SILV, gem: [240, 236, 220] });
  RING('sunstonering', 'sunstone ring', 17, 2, 'r', { s_holy: 12 }, { r: 'gem', c: GOLD, gem: [255, 160, 80] });
  RING('voidband', 'void-glass band', 19, 1, 'a', { ward: 8, frail: 3 }, { r: 'band', c: [40, 20, 70], thick: 1, stone: 1 });
  RING('starsapphire', 'star sapphire ring', 21, 1, 'ac', { spell: 8, cspd: 3 }, { r: 'gem', c: SILV, gem: [70, 110, 255] });
  /* necklaces */
  AMU('woodcharm', 'wooden charm', 0, 4, 'tw', { ward: 2 }, { n: 'fetish', c: [120, 90, 60] });
  AMU('witchknot', "witch's knot", 2, 4, 'wa', { s_dark: 6 }, { n: 'beads', c: [60, 30, 70] });
  AMU('crystalpend', 'crystal pendant', 5, 3, 'a', { ward: 4 }, { n: 'chain', c: SILV, gem: [200, 230, 255] });
  AMU('moonpend', 'moon pendant', 7, 3, 'ar', { fpr: 15, cost: 4 }, { n: 'chain', c: SILV, gem: [230, 236, 255] });
  AMU('scarab', 'scarab', 8, 3, 'h', { ward: 5, res: 4 }, { n: 'chain', c: GOLD, gem: [40, 140, 120] });
  AMU('sunpend', 'sun pendant', 9, 3, 'r', { s_holy: 10 }, { n: 'chain', c: GOLD, gem: [255, 200, 90] });
  AMU('wardtalisman', 'talisman of warding', 10, 3, 'ra', { ward: 7 }, { n: 'chain', c: [150, 154, 166], box: 1 });
  AMU('jadeidol', 'jade idol', 11, 2, 'e', { spell: 6, fp: 4 }, { n: 'fetish', c: [70, 170, 110] });
  AMU('eyependant', 'eye pendant', 12, 2, 'a', { dream: 30, visions: 1 }, { n: 'chain', c: IRON, gem: [240, 236, 220] });
  AMU('dreamcatcher', 'dreamcatcher', 13, 2, 'wa', { dream: 40, ward: 4 }, { n: 'fetish', c: [150, 110, 80] });
  AMU('deeppearl', 'pearl of the deep', 14, 2, 'h', { s_frost: 10, ward: 5 }, { n: 'chain', c: SILV, gem: [236, 232, 240] });
  AMU('heartstone', 'heart-stone', 15, 2, 'ar', { s_blood: 12, hp: 6 }, { n: 'choker', c: [30, 20, 26], gem: [170, 20, 40] });
  AMU('chaoscharm', 'charm of entropy', 17, 1, 'a', { wild: 8, echo: 4 }, { n: 'chain', c: [120, 40, 140], gem: [255, 110, 230] });
  AMU('voidpend', 'void pendant', 20, 1, 'a', { ward: 10, spell: 6, frail: 4 }, { n: 'chain', c: [30, 20, 40], gem: [100, 40, 200] });
  /* v0.31: more to hold a shield with. Mage armour for any back, and rings and necklaces that carry an energy shield, from the first floors to the last */
  R('hedgesmock', "hedge-witch's smock", 1, 4, 'tw', 0, { ward: 5 }, [96, 110, 70], 'quilt', [60, 40, 30]);
  R('scribecoat', "scribe's coat", 2, 4, 'ac', 1, { ward: 4, fp: 4 }, [70, 60, 50], 'plain', [180, 160, 120]);
  BODY('wardjerkin', 'warded jerkin', 3, 4, 'agt', 2, { ward: 5 }, { f: 'leather', c: [90, 70, 60], pat: 'plain', t: [140, 180, 255] });
  R('vigilrobe', 'robe of the vigil', 5, 4, 'ra', 0, { ward: 9 }, [50, 50, 70], 'sigil', [200, 200, 230]);
  BODY('glyphgambeson', 'glyph-stitched gambeson', 6, 3, 'ant', 2, { ward: 7, res: 3 }, { f: 'cloth', c: [150, 140, 110], pat: 'quilt', t: [60, 90, 200] });
  BODY('spellmail', 'spell-forged mail', 8, 3, 'an', 3, { ward: 7 }, { f: 'mail', c: [150, 160, 190] });
  R('magistrobe', "magister's robe", 10, 3, 'ac', 0, { ward: 13, spell: 4 }, [60, 20, 30], 'runes', GOLD);
  BODY('aegisbrig', 'aegis brigandine', 12, 2, 'an', 4, { ward: 9 }, { f: 'cloth', c: [40, 50, 90], pat: 'rivets', t: [180, 200, 255] });
  R('fallingstarrobe', 'robe of falling stars', 15, 2, 'a', 0, { ward: 16, cspd: 3 }, [20, 20, 50], 'stars', [255, 240, 200]);
  BODY('wardmail', 'ward-knit hauberk', 17, 2, 'an', 4, { ward: 12, wrec: 15 }, { f: 'mail', c: [170, 180, 210] });
  R('aethershroud', 'aether shroud', 21, 1, 'a', 0, { ward: 22, wrec: 20 }, [200, 220, 255], 'void', [255, 255, 255]);
  BODY('archmagemail', "archmage's mail", 22, 1, 'an', 4, { ward: 16, spell: 5 }, { f: 'mail', c: [90, 80, 140] });
  RING('warderband', "warder's band", 1, 4, 'gta', { ward: 2 }, { r: 'band', c: IRON });
  RING('stillring', 'ring of the still mind', 3, 4, 'ra', { ward: 3, fpr: 6 }, { r: 'band', c: SILV });
  RING('glassheart', 'glass-hearted ring', 6, 3, 'ac', { ward: 4, wrec: 15 }, { r: 'gem', c: SILV, gem: [220, 240, 255] });
  RING('skinring', 'ring of the second skin', 8, 3, 'ta', { ward: 5 }, { r: 'band', c: [190, 150, 120], thick: 1 });
  RING('wardsilver', 'silver ward-ring', 11, 3, 'ca', { ward: 6 }, { r: 'signet', c: SILV });
  RING('aegissignet', 'aegis signet', 13, 2, 'ac', { ward: 6, wardp: 10 }, { r: 'signet', c: GOLD });
  RING('returnring', 'ring of quick return', 16, 2, 'a', { ward: 5, wrec: 30 }, { r: 'gem', c: SILV, gem: [120, 200, 255] });
  RING('veilring', 'ring of the veil', 20, 1, 'a', { ward: 9 }, { r: 'band', c: [210, 220, 240], thick: 1, stone: 1 });
  AMU('wardknot', 'ward-knot', 1, 4, 'gtw', { ward: 3 }, { n: 'beads', c: [130, 110, 90] });
  AMU('keeplocket', 'locket of keeping', 4, 4, 'ca', { ward: 4 }, { n: 'chain', c: SILV, box: 1 });
  AMU('bellpend', 'hollow bell pendant', 7, 3, 'ra', { ward: 5, wrec: 15 }, { n: 'chain', c: BRONZE, box: 1 });
  AMU('aegismedal', 'aegis medallion', 9, 3, 'ac', { ward: 6, wardp: 10 }, { n: 'chain', c: GOLD, gem: [150, 200, 255] });
  AMU('lanternheart', 'lantern-heart pendant', 12, 2, 'a', { ward: 7, light: 4 }, { n: 'chain', c: GOLD, gem: [255, 220, 140] });
  AMU('drownedveil', 'veil of the drowned', 16, 2, 'h', { ward: 8, res: 4 }, { n: 'choker', c: [60, 90, 100], gem: [180, 230, 230] });
  AMU('unbrokenward', 'amulet of the unbroken ward', 19, 1, 'ra', { ward: 10, wrec: 25 }, { n: 'chain', c: SILV, gem: [200, 230, 255] });
  AMU('crownglass', 'crown-glass pendant', 22, 1, 'a', { ward: 12 }, { n: 'chain', c: GOLD, gem: [240, 250, 255] });
  function BRASS() { return [196, 150, 70]; }

  // ------------------------------------------------------------------ worn looks for the new bodies
  var LL = D.LOOT_LOOK; ARC.list.forEach(function (k) { var d = D.ITEMS[k], S = AR.ART[k]; if (!d || d.slot !== 'body' || !S || LL[k]) return; var L;
    if (S.robe) L = { garb: 'robe', fit: 7, top: S.c.slice(), robe: S.c.slice() }; else if (S.f === 'leather') L = { garb: 'tunic', fit: 8, top: S.c.slice() }; else if (S.f === 'mail') L = { garb: 'mail', fit: 9, metal: S.c.slice(), top: S.c.slice() }; else L = { garb: 'brig', fit: 3, top: S.c.slice(), fitCol: S.c.map(function (v) { return Math.round(v * 0.65); }), rivet: (S.t || [214, 186, 110]).slice() };
    if (S.t) L.sash = S.t.slice(); LL[k] = L; });
  (function () { var seen = {}; Object.keys(LL).forEach(function (k) { var L = LL[k], c = L.metal || L.robe || L.top; if (!c) return; var key = c.join(',') + '|' + L.fit + '|' + (L.garb || ''), n = 0; while (seen[key] && n < 10) { n++; var s = (COY.hashStr(k + n) % 2 ? 1 : -1) * (9 + n * 6); c = c.map(function (v, i) { return Math.max(0, Math.min(255, Math.round(v + s * [1, 0.7, -0.4][i]))); }); key = c.join(',') + '|' + L.fit + '|' + (L.garb || ''); } if (n) { if (L.metal) L.metal = c; if (L.robe) L.robe = c; L.top = c; } seen[key] = 1; }); })();
  D.CUT = D.CUT || {}; D.CUT.tatterrobe = ['tattered robe', 'tattered shift']; D.CUT.bloodgown = ['blood-silk robe', 'blood-silk gown']; D.CUT.witchshift = ['warlock\u2019s shift', "witch's shift"]; D.CUT.monkhabit = ["monk's habit", "nun's habit"];

  // ------------------------------------------------------------------ what each worn bonus is called
  D.IMPN = { spell: '% spell power', ward: ' energy shield', wardp: '% energy shield', wrec: '% faster shield return', cspd: '% cast speed', fpr: '% focus return', cost: '% cheaper spells', res: '% resist magic', fp: ' focus',
    s_fire: '% fire spells', s_frost: '% frost spells', s_shock: '% storm spells', s_earth: '% earth spells', s_dark: '% dark spells', s_blood: '% blood spells', s_holy: '% holy spells',
    wild: '% wild surges', echo: '% spells echo', dream: '% spell power while you hallucinate', fpk: ' focus a kill', light: ' light', int: ' Intelligence', div: ' Divinity', spd: ' Speed',
    visions: function () { return 'brings visions'; }, seeinv: function () { return 'sees the unseen'; }, bloodcast: function () { return 'spells cost blood, not focus'; }, frail: function (v) { return v + '% less life'; } };
  var SCH = { s_fire: 'fire', s_frost: 'water', s_shock: 'electric', s_earth: 'ground', s_dark: 'dark', s_blood: 'blood', s_holy: 'divine' };

  // ------------------------------------------------------------------ affixes for caster gear and jewellery
  var isC = function (def) { return !!def.caster || def.cls === 'ring' || def.cls === 'amulet'; }, isCW = function (def) { return !!def.caster && def.cls === 'weapon'; };
  D.AFFIXES.push(
    ['p', 'waj', 'spell', [["Apprentice's", 4, 8], ["Adept's", 9, 15], ["Magister's", 16, 24], ["Archmage's", 25, 36]], isC],
    ['p', 'aj', 'ward', [['Shimmering', 3, 6], ['Glimmering', 7, 12], ['Radiant', 13, 20], ["Seraph's", 21, 32]], isC],
    ['p', 'aj', 'wardp', [['Warded', 6, 12], ['Aegis', 13, 22], ['Bastioned', 23, 34]], isC],
    ['s', 'waj', 'cspd', [['of Utterance', 3, 6], ['of Incantation', 7, 11], ['of Fluency', 12, 18]], isC],
    ['s', 'aj', 'fpr', [['of Clarity', 10, 20], ['of Reverie', 21, 35], ['of the Font', 36, 55]], isC],
    ['s', 'aj', 'wrec', [['of Renewal', 10, 25], ['of the Unbroken', 26, 50]], isC],
    ['s', 'waj', 'int', [['of the Sage', 1, 1], ['of the Scholar', 2, 2], ['of the Magus', 3, 4]], isC],
    ['s', 'aj', 'res', [['of Warding', 3, 6], ['of the Ward-Witch', 7, 12]], isC],
    ['p', 'w', 's_fire', [['Smouldering', 8, 14], ['Searing', 15, 24], ['Infernal', 25, 38]], isCW], ['p', 'w', 's_frost', [['Chilling', 8, 14], ['Freezing', 15, 24], ['Glacial', 25, 38]], isCW],
    ['p', 'w', 's_shock', [['Humming', 8, 14], ['Crackling', 15, 24], ['Thundering', 25, 38]], isCW], ['p', 'w', 's_dark', [['Shadowed', 8, 14], ['Umbral', 15, 24], ['Abyssal', 25, 38]], isCW],
    ['p', 'w', 's_holy', [['Blessed', 8, 14], ['Hallowed', 15, 24], ['Sanctified', 25, 38]], isCW], ['p', 'w', 's_blood', [['Sanguine', 8, 14], ['Gory', 15, 24], ['Exsanguinating', 25, 38]], isCW],
    ['s', 'wj', 'wild', [['of Whim', 2, 4], ['of Chaos', 5, 8], ['of Entropy', 9, 14]], isC], ['s', 'wj', 'echo', [['of Echoes', 2, 4], ['of Reverberation', 5, 8]], isC]);
  if (D.STAT_N) { Object.keys(D.IMPN).forEach(function (k) { if (typeof D.IMPN[k] === 'string' && !D.STAT_N[k]) D.STAT_N[k] = D.IMPN[k]; }); }

  // ------------------------------------------------------------------ what it all does to the hero
  function sum(p) { var m = {}, k; g.SLOTS.forEach(function (s) { var it = p.eq[s]; if (!it) return; var df = D.ITEMS[it.k]; if (!df) return; if (df.caster || df.plain) { for (k in df.imp || {}) if (!/^(hp|fp|crit|aspd|stealth|warm|regen|cha)$/.test(k)) m[k] = (m[k] || 0) + df.imp[k] * (k === 'ward' && it.wq ? 1 + it.wq * 0.2 : 1); } for (k in it.mods || {}) if (D.IMPN[k] && !/^(fp|spd)$/.test(k)) m[k] = (m[k] || 0) + it.mods[k]; if (df.caster && df.imp && df.imp.spd) m.spd2 = (m.spd2 || 0) + df.imp.spd; }); return m; }
  ARC.sum = sum;
  /* a moth-eaten robe has no armour to lose: on caster armour without armour, quality thins or thickens the aegis instead */
  var rq0 = g.rollQuality; if (rq0) g.rollQuality = function (it, ilvl) { var r = rq0.apply(g, arguments), d = it && D.ITEMS[it.k]; if (d && d.caster && d.cls === 'armor' && !d.ac && it.qual) { it.ench -= it.qual; it.wq = it.qual; } return r; };
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !p.eq || !d.a) return r; var m = sum(p), k;
    if (m.int) { d.a.int += m.int; d.maxFp += m.int * 3; d.spell += m.int * 1.1 * (D.SPELL_POWER || 1); } if (m.div) { d.a.div = (d.a.div || 0) + m.div; d.maxFp += m.div * 2; d.resist += m.div * 0.02; }
    d.spellMul = 1 + (m.spell || 0) / 100; d.spell *= d.spellMul;
    d.school = {}; for (k in SCH) if (m[k]) d.school[SCH[k]] = (d.school[SCH[k]] || 0) + m[k] / 100;
    d.cspd = Math.min(ARC.caps.cspd, (m.cspd || 0) / 100); d.scost = Math.min(ARC.caps.cost, (m.cost || 0) / 100); d.fpr = (m.fpr || 0) / 100; d.fpk = m.fpk || 0;
    d.wild = Math.min(ARC.caps.wild, (m.wild || 0) / 100); d.echo = Math.min(ARC.caps.echo, (m.echo || 0) / 100); d.dream = (m.dream || 0) / 100; d.visions = m.visions || 0; d.seeinv = m.seeinv || 0; d.bloodcast = m.bloodcast || 0;
    if (m.res) d.resist = Math.min(ARC.caps.resist, d.resist + m.res / 100); if (m.light) d.light = Math.max(d.light || 0, m.light); if (m.spd2) d.speed *= 1 + m.spd2 * 0.04;
    if (m.frail) d.maxHp = Math.max(8, Math.round(d.maxHp * (1 - Math.min(60, m.frail) / 100)));
    d.aegis = Math.round((m.ward || 0) * (1 + (m.wardp || 0) / 100)); d.wrec = (m.wrec || 0) / 100;
    if (p.aegis === undefined) p.aegis = 0; if (p.aegis > d.aegis) p.aegis = d.aegis; if (p.hp > d.maxHp) p.hp = d.maxHp; if (p.fp > d.maxFp) p.fp = d.maxFp; return r; };

  // ---- the ward takes blows first (called from g.hurt, after armour)
  /* v0.31: the energy shield is a second life. It takes blows before your blood does, and the blow that breaks it is taken whole: none of it
     bleeds through, so a full shield is never one blow from death. Only up to three times the shield's measure, though, and nothing holds
     against what is not a blow: a trap, a fall, a boulder, fire from the ground, poison in the blood. */
  g.wardTake = function (dmg, dt, src) { var p = g.p, d = p && p.d; if (!d || !d.aegis || dt === 'dot' || dt === 'self') return dmg; p.aegisCalm = 0; if (!(p.aegis > 0)) return dmg;
    var blow = !!src && (typeof src === 'object' || /^Killed by /.test(String(src))), cap = blow ? Math.max(p.aegis, d.aegis * ARC.ward.hold) : p.aegis, took = Math.min(dmg, cap), broke = took >= p.aegis;
    p.aegis = broke ? 0 : p.aegis - took; g.text(p, Math.max(1, Math.round(took)), '#a8d8ff'); g.fx.push({ k: 'boom', x: p.x, y: p.y, r: 0.55, c: p.aegis > 0 ? '#9fd0ff' : '#ffffff', t: 0.22, T: 0.22 });
    if (broke) { p.aegisCalm = -ARC.ward.broken; g.log(dmg > took ? 'Your energy shield breaks, and it is not enough.' : 'Your energy shield breaks, and takes the blow with it.', '#a8d8ff'); if (A && A.sfx) A.sfx('shatter'); } else if (A && A.sfx) A.sfx('frost');
    return dmg - took; };
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments), p = g.p; if (p && p.d && p.d.aegis && ARC.ward.floorFull) p.aegis = p.d.aegis; return r; };

  // ---- the passing of time: the ward returns, focus returns faster, visions come
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !g.run || g.run.over || !(dt > 0)) return r;
    p.aegisCalm = (p.aegisCalm === undefined ? 99 : p.aegisCalm) + dt; if (d.aegis && p.aegis < d.aegis && p.aegisCalm > ARC.ward.delay / (1 + (d.wrec || 0))) { var was = p.aegis; p.aegis = Math.min(d.aegis, p.aegis + d.aegis * ARC.ward.rate * (1 + (d.wrec || 0)) * dt); if (was <= 0 && p.aegis > 0) g.fx.push({ k: 'boom', x: p.x, y: p.y, r: 0.7, c: '#9fd0ff', t: 0.3, T: 0.3 }); }
    if (d.fpr && p.fp < d.maxFp) p.fp = Math.min(d.maxFp, p.fp + (0.45 + g.attr('div') * 0.11 + g.attr('int') * 0.03) * (D.FOCUS_REGEN || 1) * d.fpr * dt);
    if (d.visions) { if (p.visT === undefined) p.visT = 20 + g.rng() * 40; p.visT -= dt; if (p.visT <= 0) { p.visT = g.rng.range ? g.rng.range(ARC.visions.every[0], ARC.visions.every[1]) : 90; if (!p.st.halluc) { p.st.halluc = { t: ARC.visions.last[0] + g.rng() * (ARC.visions.last[1] - ARC.visions.last[0]), v: 1 }; g.recalc();   /* what you wear shows you things: no strength of mind shakes that off */ g.log(g.rng.pick(['The walls breathe. Something you wear is showing you things.', 'Colours run like wet paint. You hear the floor thinking.', 'Every face in the dark is yours, for a while.', 'The air is full of eyes. They are kind. That is the worst part.']), '#e080ff'); } } }
    return r; };

  // ---- casting
  function schoolMul(sk) { var s = g.p.d.school; return 1 + (s && s[sk] || 0); }
  ARC.schoolMul = schoolMul;
  var cast0 = g.cast; g.cast = function (i) { var p = g.p, sp = g.spells && g.spells[i], d = p && p.d; if (!sp || !d) return cast0.apply(g, arguments);
    var fp0 = sp.fp, hp0 = sp.hp, cut = d.scost || 0;
    var adj = function () { if (d.bloodcast && sp.fp) { sp.hp = Math.max(1, Math.round(fp0 * (1 - cut) * 0.7)); sp.fp = 0; } else { if (sp.fp) sp.fp = Math.max(1, Math.round(fp0 * (1 - cut))); if (sp.hp) sp.hp = Math.max(1, Math.round(hp0 * (1 - cut))); } }, back = function () { sp.fp = fp0; sp.hp = hp0; };
    adj(); var r; try { r = cast0.apply(g, arguments); } finally { back(); }
    var a = p.act; if (r !== false && a && a.n === 'cast' && a.fn && !a.arc) { a.arc = 1; if (d.cspd) a.T /= 1 + d.cspd; var fn0 = a.fn;
      a.fn = function () { var s0 = d.spell, mul = schoolMul(sp.sk) * (p.st.halluc && d.dream ? 1 + d.dream : 1), surge = false, rr;
        if (d.wild && g.rng() < d.wild) { if (g.rng() < ARC.surge.good) { surge = true; mul *= ARC.surge.power; g.text(p, 'SURGE', '#ff80e0', true); } else { g.log('Wild magic slips its leash!', '#ff80e0'); g.wild(); if (g.run.over) return; } }
        var cur = d.spell = s0 * mul; adj(); if (surge) { sp.fp = 0; sp.hp = 0; } try { rr = fn0.apply(this, arguments); } finally { back(); if (d.spell === cur) d.spell = s0; }   /* if the spell levelled him up, the recalculated power stands */
        if (d.echo && !g.run.over && g.rng() < d.echo) { g.text(p, 'ECHO', '#a0c8ff', true); sp.fp = 0; sp.hp = 0; s0 = d.spell; cur = d.spell = s0 * mul * ARC.echo; try { fn0.apply(this, arguments); } finally { back(); if (d.spell === cur) d.spell = s0; } }
        return rr; }; }
    return r; };

  // ---- a wand's bolt
  var atk0 = g.attack; g.attack = function () { var p = g.p, w = p && p.eq.weapon, wd = w && D.ITEMS[w.k], z = wd && wd.zap; if (!z || p.act || p.st.fear || g.run.over) return atk0.apply(g, arguments);
    var d = p.d, cost = Math.max(0.5, z.cost * ARC.zapCost * (1 - (d.scost || 0))); if (p.fp < cost && !d.bloodcast) { if (!p.zapDry || g.run.time - p.zapDry > 6) { p.zapDry = g.run.time; g.log('Your focus is spent. You jab with the ' + wd.n + '.', '#80a0ff'); } return atk0.apply(g, arguments); }
    g.autoAim(11);
    return g.act('attack', wd.t / ((d.aspd || 1) * (1 + (d.cspd || 0))), function () { if (d.bloodcast) p.hp = Math.max(1, p.hp - cost); else p.fp = Math.max(0, p.fp - cost);
      var ek = z.e === 'x' ? g.rng.pick(['f', 'c', 's', 'd', 'h', 'm']) : z.e, E = EL[ek], sk = SCHOOL_OF[ek], dmg = (g.rng.int(z.dmg[0], z.dmg[1]) + (w.ench || 0) + (g.attr('int') - 5) * ARC.zapInt + p.lvl * ARC.zapLvl) * (d.spellMul || 1) * (sk ? schoolMul(sk) : 1) * (p.st.halluc && d.dream ? 1 + d.dream : 1);
      var a = p.ang, col = 'rgb(' + E[2].join(',') + ')', o = { x: p.x + Math.cos(a) * 0.5, y: p.y + Math.sin(a) * 0.5, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, dmg: Math.max(1, dmg), dt: E[0], col: col, side: 'p', life: 0.95, glow: 1, magic: { zap: z.st || null, drain: z.drain || 0 } };
      if (ek === 'f') o.burn = (z.st && z.st[0] === 'burn') ? z.st[1] : 0; if (ek === 'c' && z.st && z.st[0] === 'slow') o.slow = z.st[1]; if (z.pen) o.pen = 2; g.projs.push(o);
      if (A && A.sfx) { if (D.KNELL) D.KNELL.el = ek; A.sfx(ek === 's' ? 'zap' : ek === 'c' ? 'frost' : 'cast'); if (D.KNELL) D.KNELL.el = null; } g.noise(4); if (sk) g.train(sk, 1); }, 0.5); };
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var alive = e && !e.dead, r = hit0.apply(g, arguments), p = g.p, mg = o && o.magic;
    if (alive && mg && typeof mg === 'object') { if (mg.zap && !e.dead) { var s = mg.zap; if (s[0] === 'bleed') g.status(e, 'bleed', 5, Math.max(1, dmg * 0.15)); else if (s[0] === 'confuse') { g.status(e, 'blind', s[1]); g.status(e, 'slow', s[1]); } else if (s[0] !== 'burn' && s[0] !== 'slow') g.status(e, s[0], s[1]);   /* creatures know no confusion: confounded, they lose you and stumble */ } if (mg.drain && r > 0 && p) g.heal(r * mg.drain); }
    if (alive && e.dead && p && p.d && p.d.fpk && !e.tame) p.fp = Math.min(p.d.maxFp, p.fp + p.d.fpk);
    return r; };

  // ---- seeing the unseen
  var cs0 = g.canSee; g.canSee = function (e) { var p = g.p; if (e && e.st && e.st.invis && p && p.d && p.d.seeinv && !e.isHero && e !== p) { var s = e.st.invis; delete e.st.invis; try { return cs0.apply(g, arguments); } finally { e.st.invis = s; } } return cs0.apply(g, arguments); };
  /* while you hallucinate, what you see is not what is there */
  var HN = null; g.hallName = function (e) { if (!HN) HN = Object.keys(D.FOES).map(function (k) { return D.FOES[k].n; }).concat(['your mother', 'a very large moth', 'the concept of Tuesday', 'a talking cheese', 'your own reflection', 'a bishop made of eels', 'something sorry']); var h = COY.hashStr(String(e.id) + Math.floor((g.run ? g.run.time : 0) / 3) + (e.x | 0)); return HN[h % HN.length]; };
})(typeof window !== 'undefined' ? window : globalThis);
