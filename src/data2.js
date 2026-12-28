/* CRIMES OF YORE — the design doc as data, part 2: 3.) ASCEND WITH CAUTION (acts and areas),
   plus the things that fill them: items (NetHack-style, unidentified), the bestiary and weather. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data;

  // ================================================================= 3.) Ascend with Caution
  // Every sub-bullet of the doc is its own generated area. The graph below is the fixed thematic layout;
  // what is inside each area is rolled from the seed. len = tiles of main path (scaled by D.LEN_SCALE so the
  // whole main route is a two-hour walk), lv = floors, dir = which way the path climbs.
  D.LEN_SCALE = 1.0;
  D.WALK = 3.0;                 // nominal walking speed, tiles per second
  D.WALK_BOOST = 1.15;          // v0.10.2: walking is 15% quicker; sneaking divides it back out and stays as it was
  D.ACTS = [
    { id: 'dungeon', n: 'Dungeon', roman: 'I', d: 'A god forbidden jail deep beneath the royal keep.' },
    { id: 'keep', n: 'Keep', roman: 'II', d: 'Gilded halls where the Imperator Majesty holds court.' },
    { id: 'barracks', n: 'Barracks', roman: 'III', d: 'Drill yards and arsenals of the royal host.' },
    { id: 'cavern', n: 'Cavern', roman: 'IV', d: 'The old dark under the hill.' },
    { id: 'bazaar', n: 'Bazaar', roman: 'V', d: 'Coin, contraband and cutthroats in the castle town.' },
    { id: 'kingdom', n: 'Kingdom', roman: 'VI', d: 'The last miles. Beyond the outer wall lies free land.' }
  ];
  function A(id, act, n, o) { o.id = id; o.act = act; o.n = n; return o; }
  var JAIL = [['rat', 5], ['jailer', 4], ['thrall', 3], ['ghost', 1]], KEEPF = [['halberdier', 4], ['courtmage', 2], ['sentinel', 2], ['hound', 3], ['royalguard', 2]],
    BARR = [['manatarms', 4], ['arbalist', 3], ['drone', 2], ['sergeant', 2], ['wardog', 3]], CAVE = [['bat', 4], ['goblin', 5], ['spider', 3], ['lurker', 2], ['caveworm', 2], ['troll', 1]],
    TOWN = [['cutpurse', 4], ['sellsword', 3], ['watchman', 3], ['streetdog', 3], ['radsmuggler', 2], ['taxman', 1]], WILD = [['wolf', 4], ['outrider', 3], ['ranger', 3], ['boar', 3], ['banditfoe', 3], ['inquisitor', 1]],
    SNOW = [['snowwolf', 5], ['yeti', 2], ['frostwraith', 3], ['ranger', 2], ['inquisitor', 2], ['bear', 2]];
  D.AREAS = [
    // ---- 1. Dungeon
    A('cells', 'dungeon', 'Prison Cells', { len: 680, lv: 6, dir: 'up', style: 'jail', dark: 0.72, temp: [3, 9], foes: JAIL, dens: 2.9, rooms: ['cell', 'cell', 'cell', 'guardroom'], roomP: 0.85, feat: 'cells', trap: 0.6 }),
    A('torture', 'dungeon', 'Torture Room', { len: 640, lv: 5, dir: 'up', style: 'jail', dark: 0.7, temp: [6, 14], foes: [['torturer', 5], ['jailer', 3], ['thrall', 4], ['ghost', 2], ['rat', 2]], dens: 3.4, rooms: ['rackroom', 'cell', 'oubliette'], roomP: 0.6, feat: 'torture', trap: 1.2 }),
    A('closet', 'dungeon', 'Storage Closet', { len: 150, lv: 2, dir: 'up', style: 'wood', dark: 0.75, temp: [5, 10], foes: [['rat', 6], ['mimic', 1], ['jailer', 1]], dens: 2.5, rooms: ['store'], roomP: 0.9, feat: 'closet', trap: 0.4, loot: 3 }),
    A('tunnel', 'dungeon', 'Hidden Tunnel', { len: 420, lv: 3, dir: 'up', style: 'tunnel', dark: 0.9, temp: [4, 8], foes: [['rat', 5], ['spider', 3], ['caveworm', 2], ['ghost', 1]], dens: 2.6, rooms: ['nook'], roomP: 0.3, feat: 'tunnel', trap: 1.4, rough: 8 }),
    A('overseer', 'dungeon', 'Overseer\u2019s Quarters', { len: 600, lv: 5, dir: 'up', style: 'wood', dark: 0.55, temp: [10, 18], foes: [['jailer', 5], ['hound', 3], ['torturer', 2], ['automaton', 1]], dens: 3.4, rooms: ['bedroom', 'office', 'guardroom', 'store'], roomP: 0.7, feat: 'overseer', boss: 'overseer', trap: 0.9 }),
    A('pit', 'dungeon', 'Labour Pit', { len: 700, lv: 7, dir: 'up', style: 'pit', dark: 0.62, temp: [8, 22], foes: [['jailer', 5], ['thrall', 4], ['rat', 3], ['hound', 2]], dens: 3.2, rooms: ['cage', 'nook'], roomP: 0.45, feat: 'pit', trap: 0.7, rough: 6 }),
    A('lab', 'dungeon', 'Experimental Lab', { len: 660, lv: 5, dir: 'up', style: 'lab', dark: 0.45, temp: [14, 22], foes: [['automaton', 5], ['specimen', 4], ['sludge', 3], ['thrall', 2]], dens: 3.3, rooms: ['vatroom', 'cell', 'reactor'], roomP: 0.6, feat: 'lab', trap: 1.3, loot: 1.6 }),
    // ---- 2. Keep
    A('throne', 'keep', 'Throne Room', { len: 220, lv: 1, dir: 'flat', style: 'keep', dark: 0.3, temp: [14, 20], foes: [['royalguard', 6], ['courtmage', 2]], dens: 4.5, rooms: ['antechamber'], roomP: 0.3, feat: 'throne', boss: 'imperator', trap: 0.3 }),
    A('royal', 'keep', 'Royal Quarters', { len: 260, lv: 2, dir: 'up', style: 'keep', dark: 0.4, temp: [15, 21], foes: [['royalguard', 4], ['hound', 2], ['courtmage', 2]], dens: 3.5, rooms: ['bedroom', 'boudoir'], roomP: 0.8, feat: 'royal', boss: 'castellan', trap: 0.5, loot: 1.6 }),
    A('k_halls', 'keep', 'Halls', { len: 720, lv: 6, dir: 'up', style: 'keep', dark: 0.42, temp: [10, 18], foes: KEEPF, dens: 3.3, rooms: ['gallery', 'guardroom', 'chapel'], roomP: 0.55, feat: 'halls', trap: 0.8 }),
    A('fancy', 'keep', 'Fancy Room', { len: 640, lv: 4, dir: 'up', style: 'keep', dark: 0.35, temp: [14, 20], foes: [['halberdier', 3], ['courtmage', 3], ['sentinel', 3], ['mimic', 1], ['royalguard', 2]], dens: 3.2, rooms: ['salon', 'library', 'gallery'], roomP: 0.7, feat: 'fancy', trap: 0.9, loot: 1.4 }),
    A('cellar', 'keep', 'Liquor Cellar', { len: 660, lv: 5, dir: 'up', style: 'wood', dark: 0.7, temp: [6, 12], foes: [['rat', 4], ['hound', 2], ['halberdier', 3], ['sludge', 1], ['jailer', 2]], dens: 3.0, rooms: ['caskroom', 'store'], roomP: 0.6, feat: 'cellar', trap: 0.6 }),
    A('trove', 'keep', 'Treasure Trove', { len: 160, lv: 2, dir: 'up', style: 'keep', dark: 0.5, temp: [10, 14], foes: [['mimic', 5], ['sentinel', 4]], dens: 4, rooms: ['vault'], roomP: 0.9, feat: 'trove', trap: 2.5, loot: 5 }),
    // ---- 3. Barracks
    A('arsenal', 'barracks', 'Arsenal', { len: 240, lv: 2, dir: 'up', style: 'barracks', dark: 0.5, temp: [8, 16], foes: [['manatarms', 5], ['sergeant', 3], ['sentinel', 2]], dens: 4, rooms: ['armory'], roomP: 0.8, feat: 'arsenal', boss: 'marshal', trap: 0.8, loot: 3 }),
    A('b_halls', 'barracks', 'Halls', { len: 700, lv: 5, dir: 'up', style: 'barracks', dark: 0.45, temp: [8, 18], foes: BARR, dens: 3.4, rooms: ['bunkroom', 'guardroom', 'mess'], roomP: 0.6, feat: 'halls', trap: 0.6 }),
    A('fields', 'barracks', 'Fields', { len: 760, lv: 1, dir: 'flat', style: 'yard', dark: 0, out: 1, temp: [-4, 26], foes: BARR, dens: 3.0, rooms: ['tent', 'shed'], roomP: 0.35, feat: 'fields', trap: 0.5, rough: 14 }),
    A('workshop', 'barracks', 'Workshop', { len: 660, lv: 4, dir: 'up', style: 'lab', dark: 0.4, temp: [14, 26], foes: [['drone', 4], ['sentinel', 3], ['automaton', 3], ['manatarms', 2]], dens: 3.3, rooms: ['forge', 'store'], roomP: 0.6, feat: 'workshop', trap: 1.1, loot: 1.5 }),
    // ---- 4. Cavern
    A('passage', 'cavern', 'Passage', { len: 700, lv: 5, dir: 'down', style: 'cave', dark: 0.88, temp: [2, 9], foes: CAVE, dens: 3.0, rooms: ['nook'], roomP: 0.3, trap: 0.9, rough: 16 }),
    A('chamber', 'cavern', 'Chamber', { len: 700, lv: 3, dir: 'down', style: 'cave', dark: 0.8, temp: [3, 10], foes: CAVE, dens: 3.3, rooms: ['grotto', 'nook'], roomP: 0.4, feat: 'chamber', trap: 0.7, rough: 20, water: 0.2 }),
    A('pitch', 'cavern', 'Pitch Alcove', { len: 620, lv: 4, dir: 'down', style: 'cave', dark: 0.97, temp: [1, 6], foes: [['bat', 5], ['lurker', 4], ['spider', 3], ['ghost', 2]], dens: 3.2, rooms: ['nook'], roomP: 0.5, feat: 'pitch', trap: 1.6, rough: 14 }),
    A('canyon', 'cavern', 'Canyon', { len: 720, lv: 6, dir: 'down', style: 'canyon', dark: 0.5, temp: [4, 16], foes: [['bat', 4], ['goblin', 4], ['caveworm', 3], ['troll', 2]], dens: 3.0, rooms: ['nook'], roomP: 0.25, feat: 'canyon', trap: 0.8, rough: 22, wind: 0.5 }),
    A('temple', 'cavern', 'Temple', { len: 660, lv: 4, dir: 'up', style: 'temple', dark: 0.6, temp: [6, 12], foes: [['skeleton', 5], ['ghost', 3], ['gobshaman', 2], ['sentinel', 2]], dens: 3.3, rooms: ['shrine', 'crypt'], roomP: 0.6, feat: 'temple', trap: 1.5, loot: 1.4 }),
    A('den', 'cavern', 'Den', { len: 660, lv: 4, dir: 'up', style: 'cave', dark: 0.85, temp: [8, 16], foes: [['spider', 4], ['lurker', 3], ['troll', 2], ['caveworm', 3], ['bat', 2]], dens: 3.6, rooms: ['lair'], roomP: 0.5, feat: 'den', boss: 'deepmother', trap: 0.6, rough: 16 }),
    A('encamp', 'cavern', 'Monster Encampment', { len: 680, lv: 3, dir: 'up', style: 'cave', dark: 0.6, temp: [8, 16], foes: [['goblin', 6], ['gobshaman', 3], ['troll', 2], ['wardog', 2]], dens: 3.6, rooms: ['tent', 'cage'], roomP: 0.5, feat: 'encamp', trap: 1.0, rough: 12 }),
    A('goblin', 'cavern', 'Goblin Hideout', { len: 260, lv: 3, dir: 'down', style: 'cave', dark: 0.7, temp: [10, 18], foes: [['goblin', 7], ['gobshaman', 3]], dens: 4.5, rooms: ['tent', 'store'], roomP: 0.7, feat: 'goblin', boss: 'goblinking', trap: 1.4, loot: 2, rough: 10 }),
    A('dwarf', 'cavern', 'Dwarven Residence', { len: 260, lv: 3, dir: 'down', style: 'dwarf', dark: 0.45, temp: [14, 22], foes: [['rivetgun', 3], ['dwarf', 6]], dens: 3, rooms: ['forge', 'vault', 'mess'], roomP: 0.8, feat: 'dwarf', trap: 1.2, loot: 2 }),
    // ---- 5. Bazaar
    A('grassy', 'bazaar', 'Grassy Field', { len: 720, lv: 1, dir: 'flat', style: 'field', dark: 0, out: 1, temp: [4, 30], foes: [['streetdog', 4], ['cutpurse', 3], ['boar', 3], ['banditfoe', 3]], dens: 2.6, rooms: ['tent', 'shed'], roomP: 0.2, trap: 0.3, rough: 26 }),
    A('street', 'bazaar', 'Street', { len: 740, lv: 1, dir: 'flat', style: 'town', dark: 0, out: 1, temp: [4, 32], foes: TOWN, dens: 3.0, rooms: ['hovel', 'shopfront', 'tavern'], roomP: 0.8, feat: 'street', trap: 0.3, rough: 4 }),
    A('alley', 'bazaar', 'Alleyway', { len: 680, lv: 3, dir: 'up', style: 'alley', dark: 0.4, out: 1, temp: [4, 30], foes: [['cutpurse', 6], ['sellsword', 3], ['streetdog', 3], ['rat', 3], ['radsmuggler', 2]], dens: 3.5, rooms: ['hovel', 'den'], roomP: 0.6, trap: 1.0, rough: 3 }),
    A('market', 'bazaar', 'Market', { len: 720, lv: 1, dir: 'flat', style: 'market', dark: 0, out: 1, temp: [4, 34], foes: [['cutpurse', 5], ['watchman', 4], ['taxman', 2], ['sellsword', 2]], dens: 2.6, rooms: ['stallback', 'shopfront'], roomP: 0.6, feat: 'market', trap: 0.2, rough: 3, enc: 2.5 }),
    A('merchant', 'bazaar', 'Merchant', { len: 110, lv: 2, dir: 'up', style: 'shop', dark: 0.25, temp: [14, 22], foes: [['mimic', 1]], dens: 0.6, rooms: ['store'], roomP: 0.5, feat: 'merchant', trap: 0.2 }),
    A('bank', 'bazaar', 'Bank', { len: 260, lv: 3, dir: 'down', style: 'keep', dark: 0.3, temp: [14, 20], foes: [['watchman', 5], ['sentinel', 4], ['taxman', 3]], dens: 4.2, rooms: ['vault', 'office'], roomP: 0.8, feat: 'bank', boss: 'guildmaster', trap: 2.2, loot: 3 }),
    A('cafe', 'bazaar', 'Cafe', { len: 640, lv: 2, dir: 'up', style: 'cafe', dark: 0.2, out: 1, temp: [8, 30], foes: [['sellsword', 4], ['cutpurse', 3], ['watchman', 4], ['taxman', 2]], dens: 2.6, rooms: ['kitchen', 'tavern'], roomP: 0.7, feat: 'cafe', trap: 0.2, rough: 2, enc: 2 }),
    // ---- 6. Kingdom
    A('moat', 'kingdom', 'Moat', { len: 740, lv: 1, dir: 'flat', style: 'moat', dark: 0, out: 1, temp: [2, 26], foes: [['watchman', 3], ['ranger', 3], ['wolf', 2], ['outrider', 2]], dens: 2.6, rooms: ['shed'], roomP: 0.15, feat: 'moat', boss: 'moatserpent', trap: 0.4, rough: 18, water: 0.45 }),
    A('hedge', 'kingdom', 'Hedge Maze', { len: 700, lv: 2, dir: 'up', style: 'maze', dark: 0.15, out: 1, temp: [4, 28], foes: [['hedgeshade', 5], ['wolf', 2], ['ranger', 2], ['inquisitor', 1]], dens: 3.0, rooms: ['bower', 'bower', 'bower'], roomP: 1.6, feat: 'hedge', trap: 1.2, rough: 3 }),
    A('plantation', 'kingdom', 'Plantation', { len: 760, lv: 1, dir: 'flat', style: 'farm', dark: 0, out: 1, temp: [8, 34], foes: [['scarecrow', 4], ['outrider', 3], ['boar', 3], ['banditfoe', 3]], dens: 2.8, rooms: ['barn', 'shed'], roomP: 0.3, feat: 'plantation', trap: 0.5, rough: 10 }),
    A('shanty', 'kingdom', 'Shanty', { len: 740, lv: 2, dir: 'up', style: 'shanty', dark: 0.1, out: 1, temp: [6, 30], foes: [['banditfoe', 5], ['cutpurse', 3], ['streetdog', 3], ['inquisitor', 2]], dens: 3.0, rooms: ['hovel', 'hovel', 'den'], roomP: 0.9, feat: 'shanty', trap: 0.8, rough: 6 }),
    A('hills', 'kingdom', 'Hills', { len: 760, lv: 3, dir: 'up', style: 'hills', dark: 0, out: 1, temp: [0, 26], foes: WILD, dens: 2.8, rooms: ['cave'], roomP: 0.2, trap: 0.4, rough: 44, wind: 0.4 }),
    A('forest', 'kingdom', 'Forest', { len: 780, lv: 1, dir: 'flat', style: 'forest', dark: 0.3, out: 1, temp: [2, 24], foes: [['wolf', 5], ['bear', 2], ['boar', 3], ['ranger', 3], ['spider', 2], ['banditfoe', 2]], dens: 3.2, rooms: ['cave', 'tent'], roomP: 0.25, feat: 'forest', trap: 0.9, rough: 24 }),
    A('summer', 'kingdom', 'Summer Palace', { len: 720, lv: 3, dir: 'up', style: 'palace', dark: 0.1, out: 1, temp: [16, 36], foes: [['palaceguard', 5], ['courtmage', 3], ['hound', 3], ['sentinel', 2]], dens: 3.2, rooms: ['salon', 'gallery', 'chapel'], roomP: 0.6, feat: 'palace', trap: 0.8, loot: 1.4, rough: 2 }),
    A('s_plantation', 'kingdom', 'Snowy Plantation', { len: 760, lv: 1, dir: 'flat', style: 'farm', snow: 1, dark: 0, out: 1, temp: [-16, -2], foes: [['scarecrow', 3], ['snowwolf', 4], ['outrider', 3], ['frostwraith', 2]], dens: 2.8, rooms: ['barn', 'shed'], roomP: 0.3, feat: 'plantation', trap: 0.5, rough: 10 }),
    A('s_shanty', 'kingdom', 'Snowy Shanty', { len: 740, lv: 2, dir: 'up', style: 'shanty', snow: 1, dark: 0.1, out: 1, temp: [-18, -3], foes: [['banditfoe', 5], ['snowwolf', 3], ['frostwraith', 2], ['inquisitor', 2]], dens: 3.0, rooms: ['hovel', 'hovel', 'den'], roomP: 0.9, feat: 'shanty', trap: 0.8, rough: 6 }),
    A('s_hills', 'kingdom', 'Snowy Hills', { len: 760, lv: 3, dir: 'up', style: 'hills', snow: 1, dark: 0, out: 1, temp: [-24, -6], foes: SNOW, dens: 2.8, rooms: ['cave'], roomP: 0.25, trap: 0.4, rough: 46, wind: 0.6 }),
    A('s_forest', 'kingdom', 'Snowy Forest', { len: 780, lv: 1, dir: 'flat', style: 'forest', snow: 1, dark: 0.3, out: 1, temp: [-22, -5], foes: SNOW, dens: 3.2, rooms: ['cave', 'tent'], roomP: 0.25, feat: 'forest', trap: 0.9, rough: 24 }),
    A('winter', 'kingdom', 'Winter Palace', { len: 720, lv: 3, dir: 'up', style: 'palace', snow: 1, dark: 0.15, out: 1, temp: [-20, -4], foes: [['palaceguard', 5], ['inquisitor', 3], ['frostwraith', 3], ['yeti', 1], ['sentinel', 2]], dens: 3.4, rooms: ['salon', 'gallery', 'chapel'], roomP: 0.6, feat: 'winter', boss: 'executioner', trap: 1.0, loot: 1.5, rough: 2 })
  ];
  D.AREA = {}; D.AREAS.forEach(function (a, i) { D.AREA[a.id] = a; a.idx = i; });
  // The fixed layout. [from, to, kind, lock]  kind: x = walk off the far end, up/down = stairs, z = a door into the depth.
  D.MAIN = ['cells', 'torture', 'pit', 'lab', 'overseer', 'cellar', 'k_halls', 'fancy', 'b_halls', 'workshop', 'fields', 'passage', 'chamber', 'pitch', 'canyon', 'temple', 'encamp', 'den',
    'grassy', 'street', 'alley', 'market', 'cafe', 'moat', 'hedge', 'plantation', 'shanty', 'hills', 'forest', 'summer', 's_plantation', 's_shanty', 's_hills', 's_forest', 'winter'];
  D.MAIN_KIND = { cells: 'up', torture: 'x', pit: 'up', lab: 'x', overseer: 'up', cellar: 'up', k_halls: 'x', fancy: 'x', b_halls: 'x', workshop: 'x', fields: 'down', passage: 'down', chamber: 'x', pitch: 'down', canyon: 'x', temple: 'x', encamp: 'up', den: 'up' };
  D.MAIN_LOCK = { overseer: 'jailkey', winter: 'boss' };
  D.SIDES = [['cells', 'closet', 'z', null], ['closet', 'tunnel', 'z', 'secret'], ['tunnel', 'cellar', 'up', null], ['k_halls', 'royal', 'z', 'royalkey'], ['k_halls', 'throne', 'z', null], ['throne', 'trove', 'z', 'vaultkey'],
    ['b_halls', 'arsenal', 'z', 'pick'], ['fields', 'grassy', 'z', 'gatekey'], ['encamp', 'goblin', 'z', null], ['encamp', 'dwarf', 'z', null], ['market', 'merchant', 'z', null], ['street', 'bank', 'z', null]];
  D.tier = function (id) { var m = D.MAIN.indexOf(id); if (m >= 0) return m; var s = { closet: 1, tunnel: 3, royal: 7, throne: 8, trove: 8, arsenal: 9, goblin: 17, dwarf: 17, merchant: 21, bank: 22 }; return s[id] || 0; };

  // ================================================================= items
  // cls: weapon armor potion scroll wand ring amulet food tool gem book rune ammo key
  D.ITEMS = {};
  function I(id, cls, n, o) { o = o || {}; o.id = id; o.cls = cls; o.n = n; if (o.p === undefined) o.p = 10; if (o.w === undefined) o.w = 1; if (o.cost === undefined) o.cost = 10; D.ITEMS[id] = o; }
  // weapons: dmg [lo,hi], dt blunt|pierce|slash, reach tiles, t swing seconds
  I('club', 'weapon', 'club', { dmg: [4, 8], dt: 'blunt', reach: 1.2, t: 0.5, w: 3, cost: 4, p: 12, stagger: 0.15, trait: 'Staggers: about one blow in seven stuns. Crushes bone.' });
  I('mace', 'weapon', 'mace', { dmg: [3, 9], dt: 'blunt', reach: 1.2, t: 0.6, w: 4, cost: 30, tier: 3 });
  I('warhammer', 'weapon', 'war hammer', { dmg: [6, 14], dt: 'blunt', reach: 1.4, t: 0.85, w: 7, cost: 70, two: 1, tier: 8, p: 5 });
  I('dagger', 'weapon', 'dagger', { dmg: [3, 6], dt: 'pierce', reach: 1.0, t: 0.34, w: 1, cost: 12, p: 12, thrown: 1, finesse: 1, sneak: 0.5, trait: 'Quick. Strikes with Acuity if it is the higher. Two and a half times harm to the unaware, where other weapons do double. Can be thrown. Poor against armor.' });
  I('gutknife', 'weapon', 'gutting knife', { dmg: [3, 6], dt: 'pierce', reach: 1.0, t: 0.36, w: 1, cost: 6, p: 5, finesse: 1, bane: 'beast', trait: 'Quick. Strikes with Acuity if it is the higher. A third more harm to beasts. Poor against armor.' });   // what a fisher has in the hand; the rod is for fish
  I('shortsword', 'weapon', 'short sword', { dmg: [3, 8], dt: 'pierce', reach: 1.2, t: 0.45, w: 2, cost: 30, tier: 2 , trait: 'Quick for a sword. Slashes: a swing catches a second foe.' });
  I('spear', 'weapon', 'spear', { dmg: [3, 9], dt: 'pierce', reach: 2.1, t: 0.62, w: 3, cost: 25, tier: 2, thrown: 1 , trait: 'The longest reach. Can be thrown.' });
  I('longsword', 'weapon', 'long sword', { dmg: [4, 10], dt: 'slash', reach: 1.5, t: 0.56, w: 3, cost: 60, tier: 5 , trait: 'Slashes: a swing catches a second foe beside the first. Honest reach.' });
  I('axe', 'weapon', 'axe', { dmg: [5, 12], dt: 'slash', reach: 1.3, t: 0.66, w: 4, cost: 45, tier: 4 });
  I('greataxe', 'weapon', 'great axe', { dmg: [8, 17], dt: 'slash', reach: 1.6, t: 0.9, w: 8, cost: 110, two: 1, tier: 12, p: 4 });
  I('staff', 'weapon', 'quarterstaff', { dmg: [3, 7], dt: 'blunt', reach: 1.7, t: 0.55, w: 3, cost: 10, two: 1, spell: 0.15, guard: 1, trait: 'Long reach, two hands. Wards blows: +1 armor in the hand. Spells 15% stronger.' });
  I('skullstaff', 'weapon', 'skull staff', { dmg: [3, 7], dt: 'blunt', reach: 1.6, t: 0.58, w: 3, cost: 80, two: 1, spell: 0.3, p: 2, tier: 6, trait: 'Long reach, two hands. Spells 30% stronger. A poor thing to be caught fighting with.' });
  I('bow', 'weapon', 'bow', { dmg: [3, 9], dt: 'pierce', ranged: 'arrow', t: 0.7, w: 2, cost: 45, two: 1, tier: 2 , trait: 'Kills at a distance while the arrows last; a miss can always be gathered again, a hit half the time. Slow and weak with an enemy on top of you.' });
  I('crossbow', 'weapon', 'crossbow', { dmg: [5, 13], dt: 'pierce', ranged: 'bolt', t: 1.05, w: 5, cost: 80, two: 1, tier: 8, p: 6 , trait: 'Hits hard, loads slowly. Weak with an enemy on top of you.' });
  I('sling', 'weapon', 'sling', { dmg: [2, 6], dt: 'blunt', ranged: 'stone', t: 0.6, w: 1, cost: 8 , trait: 'Stones are cheap and lie everywhere. Weak with an enemy on top of you.' });
  I('shockbaton', 'weapon', 'shock baton', { dmg: [3, 7], dt: 'blunt', reach: 1.2, t: 0.5, w: 2, cost: 120, elem: 'shock', tier: 6, p: 3 });
  I('plasmacutter', 'weapon', 'plasma cutter', { dmg: [6, 13], dt: 'slash', reach: 1.2, t: 0.6, w: 3, cost: 220, elem: 'fire', tier: 14, p: 2 });
  I('railsling', 'weapon', 'rail-sling', { dmg: [7, 15], dt: 'pierce', ranged: 'stone', t: 0.8, w: 4, cost: 260, tier: 16, p: 2, fast: 1 });
  I('pickaxe', 'weapon', 'pick-axe', { dmg: [3, 8], dt: 'pierce', reach: 1.2, t: 0.7, w: 5, cost: 40, dig: 1, p: 4, tier: 4 });
  I('arrow', 'ammo', 'arrow', { stack: [8, 16], w: 0.1, cost: 2, p: 14 }); I('bolt', 'ammo', 'bolt', { stack: [6, 12], w: 0.1, cost: 3, p: 6, tier: 6 }); I('stone', 'ammo', 'sling stone', { stack: [6, 14], w: 0.2, cost: 1, p: 8 });
  // armor: slot, ac
  I('rags', 'armor', 'prison rags', { slot: 'body', ac: 0, cost: 1, p: 0 }); I('leather', 'armor', 'leather jerkin', { slot: 'body', ac: 2, w: 4, cost: 30 });
  I('robe', 'armor', 'robe', { slot: 'body', ac: 1, w: 2, cost: 30, focus: 12 }); I('finecoat', 'armor', 'fine coat', { slot: 'body', ac: 1, w: 2, cost: 80, cha: 1, p: 4 });
  I('furs', 'armor', 'furs', { slot: 'body', ac: 2, w: 5, cost: 40, warm: 12, tier: 10 }); I('chain', 'armor', 'chain hauberk', { slot: 'body', ac: 4, w: 9, cost: 120, tier: 6, noisy: 1 });
  I('plate', 'armor', 'plate harness', { slot: 'body', ac: 7, w: 16, cost: 400, tier: 14, p: 3, noisy: 2 }); I('hazard', 'armor', 'hazard suit', { slot: 'body', ac: 3, w: 6, cost: 200, tier: 4, p: 2, hazard: 1 });
  I('cloak', 'armor', 'dark cloak', { slot: 'cloak', ac: 1, cost: 30, stealth: 0.15 }); I('furcloak', 'armor', 'fur cloak', { slot: 'cloak', ac: 1, w: 3, cost: 50, warm: 14, tier: 8 });
  I('cap', 'armor', 'leather cap', { slot: 'head', ac: 1, cost: 12 }); I('helm', 'armor', 'iron helm', { slot: 'head', ac: 2, w: 3, cost: 50, tier: 5 });
  I('gloves', 'armor', 'gloves', { slot: 'hands', ac: 1, cost: 14 }); I('gauntlets', 'armor', 'gauntlets', { slot: 'hands', ac: 2, w: 2, cost: 60, tier: 7 });
  I('boots', 'armor', 'boots', { slot: 'feet', ac: 1, cost: 16 }); I('ironboots', 'armor', 'iron boots', { slot: 'feet', ac: 2, w: 4, cost: 60, tier: 7, noisy: 1 });
  I('buckler', 'armor', 'buckler', { slot: 'shield', ac: 1, w: 2, cost: 24 }); I('kite', 'armor', 'kite shield', { slot: 'shield', ac: 3, w: 6, cost: 90, tier: 6 });
  // potions (appearance shuffled per run)
  I('healing', 'potion', 'healing', { cost: 40, p: 18 }); I('exheal', 'potion', 'extra healing', { cost: 90, p: 7, tier: 5 }); I('speed', 'potion', 'speed', { cost: 60, p: 7 });
  I('might', 'potion', 'gain strength', { cost: 150, p: 3 }); I('focusp', 'potion', 'clarity', { cost: 50, p: 9 }); I('sight', 'potion', 'true sight', { cost: 50, p: 6 });
  I('invis', 'potion', 'invisibility', { cost: 80, p: 5 }); I('levit', 'potion', 'levitation', { cost: 60, p: 5 }); I('sickness', 'potion', 'sickness', { cost: 20, p: 7, bad: 1 });
  I('confuse', 'potion', 'confusion', { cost: 20, p: 8, bad: 1 }); I('blind', 'potion', 'blindness', { cost: 20, p: 6, bad: 1 }); I('halluc', 'potion', 'hallucination', { cost: 20, p: 4, bad: 1 });   /* v0.60: found two thirds as often */
  I('sleep', 'potion', 'sleeping', { cost: 20, p: 6, bad: 1 }); I('acid', 'potion', 'acid', { cost: 30, p: 5, bad: 1 }); I('booze', 'potion', 'booze', { cost: 8, p: 9 });
  I('water', 'potion', 'water', { cost: 5, p: 8 }); I('oil', 'potion', 'oil', { cost: 20, p: 6 }); I('venom', 'potion', 'venom', { cost: 40, p: 4 });
  // scrolls
  I('identify', 'scroll', 'identify', { cost: 20, p: 20 }); I('enchwep', 'scroll', 'enchant weapon', { cost: 80, p: 8 }); I('encharm', 'scroll', 'enchant armor', { cost: 80, p: 8 });
  I('uncurse', 'scroll', 'remove curse', { cost: 70, p: 8 }); I('teleport', 'scroll', 'teleportation', { cost: 60, p: 7 }); I('mapping', 'scroll', 'magic mapping', { cost: 60, p: 7 });
  I('fire', 'scroll', 'fire', { cost: 40, p: 5 }); I('light', 'scroll', 'light', { cost: 20, p: 7 }); I('scare', 'scroll', 'scare monster', { cost: 70, p: 5 });
  I('summon', 'scroll', 'create monster', { cost: 20, p: 6, bad: 1 }); I('destroy', 'scroll', 'destroy armor', { cost: 20, p: 4, bad: 1 }); I('amnesia', 'scroll', 'amnesia', { cost: 20, p: 4, bad: 1 });
  I('golddet', 'scroll', 'gold detection', { cost: 30, p: 5 }); I('taming', 'scroll', 'taming', { cost: 100, p: 4 }); I('genocide', 'scroll', 'genocide', { cost: 300, p: 1 });
  I('punish', 'scroll', 'punishment', { cost: 20, p: 4, bad: 1 }); I('charging', 'scroll', 'charging', { cost: 120, p: 3 }); I('earth', 'scroll', 'earth', { cost: 50, p: 4 });
  // ---- how often each scroll turns up (v0.13.4). Identify is the commonest by a wide margin, as it is in NetHack, and the only one that sells for 20:
  // in a shop the cheapest unknown scroll is identify. `w` is the weight of each scroll in the tier; the crafts are thirty-six scrolls sharing one tier.
  D.SCROLL_TIERS = [
    { n: 'Common', w: 26, cost: 20, ids: ['identify'] },
    { n: 'Uncommon', w: 8.5, ids: ['light', 'enchwep', 'encharm', 'uncurse'], costs: { light: 30 } },
    { n: 'Scarce', w: 5, ids: ['teleport', 'mapping', 'summon', 'golddet', 'fire', 'scare'], costs: { summon: 40, golddet: 40 } },
    { n: 'Rare', w: 3, ids: ['amnesia', 'destroy', 'earth', 'punish', 'taming', 'charging'], costs: { amnesia: 40, destroy: 40, punish: 40 } },
    { n: 'Rare (a craft)', w: 0.5, ids: null },   // every scroll that teaches a skill
    { n: 'Very rare', w: 1, ids: ['genocide'] }];
  // wands
  I('w_strike', 'wand', 'striking', { cost: 100, p: 8 }); I('w_missile', 'wand', 'magic missile', { cost: 120, p: 8 }); I('w_fire', 'wand', 'fire', { cost: 160, p: 4 });
  I('w_cold', 'wand', 'cold', { cost: 160, p: 4 }); I('w_lightning', 'wand', 'lightning', { cost: 160, p: 4 }); I('w_sleep', 'wand', 'sleep', { cost: 140, p: 5 });
  I('w_slow', 'wand', 'slow monster', { cost: 100, p: 5 }); I('w_open', 'wand', 'opening', { cost: 120, p: 5 }); I('w_tele', 'wand', 'teleport away', { cost: 160, p: 4 });
  I('w_poly', 'wand', 'polymorph', { cost: 200, p: 3 }); I('w_dig', 'wand', 'digging', { cost: 150, p: 4 }); I('w_nothing', 'wand', 'nothing', { cost: 10, p: 3 });
  // rings
  I('r_prot', 'ring', 'protection', { cost: 150, p: 6 }); I('r_regen', 'ring', 'regeneration', { cost: 200, p: 5 }); I('r_search', 'ring', 'searching', { cost: 150, p: 5 });
  I('r_stealth', 'ring', 'stealth', { cost: 150, p: 5 }); I('r_might', 'ring', 'might', { cost: 180, p: 5 }); I('r_hunger', 'ring', 'hunger', { cost: 20, p: 4, bad: 1 });
  I('r_tele', 'ring', 'teleportitis', { cost: 20, p: 3, bad: 1 }); I('r_fire', 'ring', 'fire resistance', { cost: 120, p: 4 }); I('r_cold', 'ring', 'warmth', { cost: 120, p: 4 });
  I('r_aggr', 'ring', 'aggravate monster', { cost: 20, p: 3, bad: 1 }); I('r_levit', 'ring', 'levitation', { cost: 160, p: 3 }); I('r_free', 'ring', 'free action', { cost: 180, p: 3 });
  // amulets
  I('a_life', 'amulet', 'life saving', { cost: 500, p: 3 }); I('a_strangle', 'amulet', 'strangulation', { cost: 20, p: 4, bad: 1 }); I('a_esp', 'amulet', 'second sight', { cost: 250, p: 4 });
  I('a_poison', 'amulet', 'versus poison', { cost: 200, p: 4 }); I('a_reflect', 'amulet', 'reflection', { cost: 300, p: 3 }); I('a_ward', 'amulet', 'warding', { cost: 250, p: 3 });
  // food
  I('bread', 'food', 'loaf of bread', { nut: 380, cost: 8, p: 14 }); I('hardtack', 'food', 'hardtack', { nut: 520, cost: 14, p: 8 }); I('cheese', 'food', 'cheese', { nut: 220, cost: 6, p: 8 });
  I('apple', 'food', 'apple', { nut: 90, cost: 2, p: 8 }); I('meat', 'food', 'raw meat', { nut: 300, cost: 6, p: 5, raw: 1 }); I('fish', 'food', 'fish', { nut: 240, cost: 6, p: 1, raw: 1 });
  I('goldcarp', 'food', 'golden carp', { nut: 300, cost: 300, p: 0 }); I('mushroom', 'food', 'strange mushroom', { nut: 60, cost: 4, p: 6 });
  // tools
  I('lockpick', 'tool', 'lockpick', { stack: [1, 3], w: 0.1, cost: 12, p: 10 }); I('skeletonkey', 'tool', 'skeleton key', { cost: 150, p: 1 }); I('torch', 'tool', 'torch', { w: 1, cost: 5, p: 12, light: 7, fuel: 900 });
  I('lantern', 'tool', 'lantern', { w: 2, cost: 60, p: 3, light: 8, fuel: 2400 }); I('rod', 'tool', 'fishing rod', { w: 2, cost: 30, p: 3 }); I('legendrod', 'tool', 'the Legendary Rod', { w: 2, cost: 600, p: 0 });
  I('trapkit', 'tool', 'trap kit', { w: 3, cost: 30, p: 4 }); I('saddle', 'tool', 'saddle', { w: 6, cost: 60, p: 2 }); I('bandage', 'tool', 'bandage', { stack: [1, 3], w: 0.2, cost: 10, p: 9 });
  I('whetstone', 'tool', 'whetstone', { cost: 20, p: 3 }); I('holysymbol', 'tool', 'holy symbol', { cost: 60, p: 2 });
  // keys (never random loot)
  I('cellkey', 'key', 'cell key', { p: 0, cost: 0 }); I('jailkey', 'key', 'Jail Key', { p: 0, cost: 0 }); I('royalkey', 'key', 'Royal Key', { p: 0, cost: 0 }); I('vaultkey', 'key', 'Vault Key', { p: 0, cost: 0 }); I('gatekey', 'key', 'Gate Key', { p: 0, cost: 0 });
  // spellbooks and weapon runes (how skills outside your Knowledge are first acquired)
  ['blood', 'dark', 'divine', 'ground', 'water', 'fire', 'electric'].forEach(function (s) { I('book_' + s, 'book', 'spellbook of ' + D.SKILLS[s].n, { sk: s, cost: 200, p: 2, w: 3 }); });
  ['burning', 'frozen', 'shocking', 'toxic'].forEach(function (s) { I('rune_' + s, 'rune', 'rune of the ' + D.SKILLS[s].n, { sk: s, cost: 200, p: 2 }); });
  // gems
  I('ruby', 'gem', 'ruby', { cost: 350, p: 2, look: 'red' }); I('sapphire', 'gem', 'sapphire', { cost: 300, p: 2, look: 'blue' }); I('emerald', 'gem', 'emerald', { cost: 250, p: 2, look: 'green' }); I('diamond', 'gem', 'diamond', { cost: 600, p: 1, look: 'white' });
  I('glass_r', 'gem', 'worthless piece of red glass', { cost: 1, p: 3, look: 'red' }); I('glass_b', 'gem', 'worthless piece of blue glass', { cost: 1, p: 3, look: 'blue' }); I('glass_g', 'gem', 'worthless piece of green glass', { cost: 1, p: 3, look: 'green' }); I('glass_w', 'gem', 'worthless piece of white glass', { cost: 1, p: 2, look: 'white' });
  D.CLASS_W = { weapon: 9, armor: 10, potion: 19, scroll: 17, wand: 4, ring: 3, amulet: 1.2, food: 15, tool: 9, gem: 4, book: 1.5, rune: 0.8, ammo: 6 };
  D.CLASS_SYM = { weapon: ')', armor: '[', potion: '!', scroll: '?', wand: '/', ring: '=', amulet: '"', food: '%', tool: '(', gem: '*', book: '+', rune: '+', ammo: ')', key: '(' };
  D.CLASS_N = { weapon: 'Weapons', armor: 'Armor', potion: 'Potions', scroll: 'Scrolls', wand: 'Wands', ring: 'Rings', amulet: 'Amulets', food: 'Comestibles', tool: 'Tools', gem: 'Gems', book: 'Spellbooks', rune: 'Runes', ammo: 'Ammunition', key: 'Keys' };
  D.LOOKS = {
    potion: [['murky', '#6a6a48'], ['crimson', '#c02030'], ['viridian', '#30a060'], ['luminous', '#e0e080'], ['oily', '#404058'], ['fizzing', '#60c0e0'], ['black', '#181820'], ['pearlescent', '#e0d0e8'], ['amber', '#d09030'], ['violet', '#8040c0'], ['milky', '#d8d8d0'], ['smoky', '#707078'], ['ochre', '#b08030'], ['pink', '#e080a0'], ['cyan', '#40d0d0'], ['brown', '#705030'], ['golden', '#f0c040'], ['indigo', '#4040a0'], ['clotted', '#701818'], ['glowing', '#a0ff80'], ['bubbling', '#90d040'], ['tarry', '#2a2018'], ['rose', '#d05070'], ['silvery', '#c0c8d4'], ['rust-red', '#a04828'], ['sea-green', '#3c8c78'], ['lilac', '#b090e0'], ['chalky', '#e8e4d8'], ['bile-yellow', '#c8c030'], ['sapphire', '#2850c8'], ['coppery', '#c87840'], ['ink-blue', '#202858'], ['peach', '#f0b080'], ['swamp-green', '#506830']],
    wand: ['oak', 'bone', 'iron', 'glass', 'copper', 'ebony', 'crystal', 'brass', 'ceramic', 'antler', 'steel', 'driftwood', 'circuit', 'obsidian'],
    ring: ['jade', 'opal', 'onyx', 'pearl', 'garnet', 'iron', 'twisted', 'coral', 'moonstone', 'tiger-eye', 'wire', 'bone', 'brass', 'granite', 'amber', 'lead', 'horn', 'agate', 'silver', 'braided', 'jet', 'glass', 'copper', 'signet', 'thorn', 'ivory'],
    amulet: ['hexagonal', 'circular', 'triangular', 'square', 'spiral', 'crescent', 'toothed', 'octagonal', 'oval', 'star-shaped', 'knotted', 'eye-shaped', 'pierced', 'lozenge', 'horned', 'cruciform'],
    book: ['mouldy', 'vellum', 'iron-bound', 'bloodstained', 'singed', 'damp', 'gilded', 'chained'],
    rune: ['jagged', 'smooth', 'humming', 'cracked', 'warm', 'cold', 'pitted', 'veined', 'weeping', 'glassy', 'heavy', 'chipped']
  };
  D.SYL = ['ZEL', 'GO', 'MER', 'VOX', 'UR', 'KA', 'THO', 'NIX', 'AB', 'RA', 'XAS', 'YOR', 'EM', 'DU', 'QUA', 'FIR', 'LOK', 'PRA', 'TI', 'OGH'];

  // ================================================================= bestiary
  // rig human|quad|blob|fly|worm, P = rig parameters (see raster.js), ai melee|ranged|caster|thief, tags, ab = special abilities
  D.FOES = {};
  function F(id, n, rig, P, lv, hp, dmg, spd, ac, ai, tags, o) { o = o || {}; o.id = id; o.n = n; o.rig = rig; o.P = P; o.lv = lv; o.hp = hp; o.dmg = dmg; o.spd = spd; o.ac = ac; o.ai = ai; o.tags = tags || ''; D.FOES[id] = o; }
  var GUARD = { garb: 'armor', top: [90, 96, 120], legs: [60, 60, 70], hat: 'helm' };
  F('rat', 'jail rat', 'quad', { len: 9, ht: 4, col: [96, 80, 70], tail: 2, ear: 1 }, 1, 8, [1, 3], 4.4, 0, 'melee', 'beast', { lore: 'Fat on what the turnkeys throw away. And on what they do not.', ab: 'disease' });
  F('jailer', 'jailer', 'human', { garb: 'armor', top: [80, 84, 100], legs: [50, 46, 44], hat: 'helm', weapon: 'club', bulk: 1.15 }, 2, 20, [2, 6], 2.6, 2, 'melee', 'guard human', { lore: 'He has forgotten which keys open which doors. He remembers which ones hurt.', drop: 'cellkey' });
  F('thrall', 'flayed thrall', 'human', { skin: [170, 70, 70], garb: 'rags', top: [70, 50, 44], legs: [70, 50, 44], hair: 0, stoop: 0.5 }, 2, 16, [2, 5], 3.0, 0, 'melee', 'human', { lore: 'A prisoner who stopped being one.' });
  F('torturer', 'torturer', 'human', { garb: 'tunic', top: [60, 30, 30], legs: [40, 36, 36], hood: 1, mask: 'half', weapon: 'axe', bulk: 1.25 }, 3, 26, [3, 8], 2.4, 1, 'melee', 'human', { lore: 'Loves his work. That is the worst thing about him.', ab: 'bleed' });
  F('ghost', 'prisoner\u2019s ghost', 'human', { wisp: 1, ghost: 1, skin: [150, 190, 210], garb: 'robe', top: [120, 160, 190], hair: 2 }, 3, 14, [2, 5], 2.2, 4, 'melee', 'undead fly', { lore: 'Died in the dark, still counting the days.', ab: 'drain' });
  F('automaton', 'lab automaton', 'human', { garb: 'plate', top: [100, 120, 140], legs: [80, 96, 110], skin: [110, 130, 150], boxHead: 1, eyeGlow: [60, 240, 220], bulk: 1.2 }, 4, 26, [3, 7], 2.4, 4, 'ranged', 'construct', { lore: 'Brass, glass and something that hums. It was built before the keep was.', pcol: '#40f0e0' });
  F('specimen', 'escaped specimen', 'blob', { col: [150, 90, 120], eyes: 3, size: 9 }, 4, 22, [3, 7], 3.2, 0, 'melee', 'beast', { lore: 'Subject 31. Subjects 1 through 30 are inside it.', ab: 'poison' });
  F('sludge', 'glowing sludge', 'blob', { col: [84, 150, 46], eyes: 0, size: 8, glow: 1 }, 3, 20, [2, 5], 1.6, 0, 'melee', 'ooze', { lore: 'It was poured down a drain. It came back up.', ab: 'corrode' });
  F('mimic', 'mimic', 'blob', { col: [120, 84, 44], eyes: 1, size: 9, box: 1 }, 6, 44, [5, 12], 1.4, 3, 'melee', 'beast', { lore: 'Not every chest wants to be opened.', ab: 'hold' });
  F('hound', 'royal hound', 'quad', { len: 14, ht: 8, col: [70, 60, 60], tail: 1, ear: 2 }, 4, 22, [3, 8], 4.6, 1, 'melee', 'beast', { lore: 'Fed better than you ever were.' });
  F('halberdier', 'halberdier', 'human', { garb: 'armor', top: [150, 130, 70], legs: [80, 30, 30], hat: 'helm', weapon: 'spear', bulk: 1.15 }, 6, 38, [4, 10], 2.5, 4, 'melee', 'guard human', { lore: 'Parade armor, sharpened anyway.', reach: 2.1 });
  F('courtmage', 'court sorcerer', 'human', { garb: 'robe', top: [80, 50, 130], hat: 'witch', weapon: 'staff', beard: 2 }, 7, 26, [4, 9], 2.3, 1, 'caster', 'human', { lore: 'Reads the stars for the Imperator, and the entrails for himself.', pcol: '#c060ff' });
  F('sentinel', 'gilded sentinel', 'human', { garb: 'plate', top: [190, 160, 70], legs: [150, 120, 50], skin: [200, 170, 80], boxHead: 1, eyeGlow: [255, 80, 60], bulk: 1.35, h: 1.1, weapon: 'mace' }, 8, 54, [5, 12], 2.1, 6, 'melee', 'construct', { lore: 'A gift from a kingdom that no longer exists.' });
  F('royalguard', 'royal guard', 'human', { garb: 'armor', top: [130, 30, 40], legs: [60, 60, 70], hat: 'helm', weapon: 'longsword', shield: 1, bulk: 1.2, cloak: [120, 20, 30] }, 8, 48, [5, 11], 2.7, 5, 'melee', 'guard human', { lore: 'Sworn to die for the Imperator. Happy to help you do it first.' });
  F('castellan', 'the Castellan', 'human', { garb: 'fine', top: [180, 150, 70], legs: [60, 30, 80], weapon: 'mace', beard: 2, bulk: 1.3, h: 1.08, hat: 'feather' }, 10, 150, [6, 13], 2.5, 4, 'melee', 'guard human boss', { lore: 'Keeper of the keys of the keep.', drop: 'royalkey', boss: 1 });
  F('overseer', 'the Overseer', 'human', { garb: 'armor', top: [70, 70, 90], legs: [40, 40, 50], weapon: 'mace', bulk: 1.5, h: 1.15, mask: 'half', cloak: [60, 20, 20] }, 6, 130, [4, 11], 2.5, 3, 'melee', 'guard human boss', { lore: 'Warden of the under-jail. He kept a tally of you all.', drop: 'jailkey', boss: 1 });
  F('imperator', 'the Imperator Majesty', 'human', { garb: 'fine', top: [140, 30, 150], legs: [70, 20, 80], hat: 'crown', weapon: 'longsword', cloak: [150, 20, 40], beard: 1, h: 1.12, bulk: 1.2, glowWeapon: [255, 220, 90] }, 14, 320, [8, 18], 2.8, 6, 'melee', 'human boss', { lore: 'Usurp the throne. If you dare.', drop: 'vaultkey', boss: 1, cast: 1, pcol: '#ffd040' });
  F('manatarms', 'man-at-arms', 'human', { garb: 'armor', top: [110, 110, 120], legs: [60, 80, 120], hat: 'helm', weapon: 'shortsword', shield: 1 }, 9, 44, [5, 11], 2.7, 4, 'melee', 'guard human', { lore: 'Paid in bread and promises.' });
  F('arbalist', 'arbalist', 'human', { garb: 'tunic', top: [90, 100, 80], legs: [70, 60, 50], hat: 'cap', weapon: 'bow' }, 9, 32, [5, 12], 2.5, 2, 'ranged', 'guard human', { lore: 'Counts his bolts. He will want them back.', pcol: '#d0c0a0', ammo: 'bolt' });
  F('drone', 'siege drone', 'fly', { col: [80, 90, 100], metal: 1, eye: [255, 60, 40], size: 3.3 }, 9, 22, [4, 9], 3.4, 3, 'ranged', 'construct fly', { lore: 'It circles the yard and never lands. Nobody remembers launching it.', pcol: '#ff5030' });
  F('sergeant', 'drill sergeant', 'human', { garb: 'armor', top: [130, 60, 50], legs: [60, 60, 60], hat: 'feather', weapon: 'longsword', bulk: 1.3, beard: 1 }, 10, 60, [6, 13], 2.5, 5, 'melee', 'guard human', { lore: 'His voice carries further than his sword. Barely.', ab: 'alarm' });
  F('wardog', 'war dog', 'quad', { len: 15, ht: 9, col: [90, 70, 50], tail: 1, ear: 2, armor: 1 }, 9, 34, [5, 10], 4.8, 2, 'melee', 'beast', { lore: 'Trained to go for the hamstring.' });
  F('marshal', 'the Marshal of Iron', 'human', { garb: 'plate', top: [110, 110, 125], legs: [90, 90, 100], skin: [120, 120, 130], boxHead: 1, eyeGlow: [255, 120, 40], weapon: 'warhammer', bulk: 1.6, h: 1.2 }, 12, 240, [8, 17], 2.3, 8, 'melee', 'construct boss', { lore: 'Half man, half siege engine, all regulation.', drop: 'gatekey', boss: 1 });
  F('bat', 'cave bat', 'fly', { col: [60, 50, 60], wing: 1, size: 4 }, 10, 16, [3, 7], 5.2, 2, 'melee', 'beast fly', { lore: 'Erratic. Hungry.' });
  F('goblin', 'goblin', 'human', { h: 0.68, skin: [90, 140, 70], ears: 1, garb: 'rags', top: [90, 70, 50], legs: [70, 56, 40], weapon: 'dagger', hair: 0 }, 10, 26, [4, 9], 3.6, 1, 'melee', 'goblin', { lore: 'Small. Numerous. Sincere in its hatred.' });
  F('gobshaman', 'goblin shaman', 'human', { h: 0.7, skin: [70, 120, 90], ears: 1, garb: 'robe', top: [110, 50, 110], weapon: 'skullstaff', hat: 'witch' }, 12, 30, [5, 11], 2.8, 1, 'caster', 'goblin', { lore: 'Knows three spells. Two of them are fire.', pcol: '#ff70d0' });
  F('spider', 'giant spider', 'quad', { len: 11, ht: 6, col: [30, 25, 34], legs: 8, eyes: [255, 40, 40], spider: 1, mark: [176, 22, 28] }, 11, 32, [4, 9], 4.0, 2, 'melee', 'beast', { lore: 'Patient until it is not.', ab: 'poison' });
  F('lurker', 'cave lurker', 'blob', { col: [70, 60, 90], eyes: 1, size: 11, maw: 1 }, 12, 48, [6, 13], 2.6, 1, 'melee', 'beast', { lore: 'Mostly mouth. The rest is patience.', ab: 'hold' });
  F('caveworm', 'cave worm', 'worm', { col: [150, 110, 100], len: 7, size: 4 }, 11, 40, [5, 11], 2.4, 2, 'melee', 'beast', { lore: 'The tunnel you are standing in was dug by one.' });
  F('troll', 'troll', 'human', { h: 1.3, bulk: 1.7, skin: [90, 120, 100], garb: 'fur', top: [80, 60, 40], legs: [70, 54, 40], weapon: 'club', hair: 3, stoop: 0.4 }, 14, 110, [8, 18], 2.2, 3, 'melee', 'giant', { lore: 'Heals faster than you can hurt it. Burn it.', ab: 'regen' });
  F('skeleton', 'skeleton', 'human', { skull: 1, bulk: 0.5, skin: [220, 216, 196], garb: 'none', weapon: 'shortsword' }, 12, 34, [5, 11], 2.8, 3, 'melee', 'undead', { lore: 'Somebody\u2019s unfinished business.' });
  F('dwarf', 'dwarf', 'human', { h: 0.72, bulk: 1.5, beard: 3, garb: 'armor', top: [130, 100, 70], legs: [80, 60, 50], hat: 'helm', weapon: 'axe' }, 14, 70, [7, 14], 2.4, 6, 'melee', 'dwarf neutral', { lore: 'They mind their own business. Mind yours.' });
  F('rivetgun', 'dwarven rivet-gun', 'human', { garb: 'plate', top: [130, 100, 70], legs: [100, 80, 60], skin: [150, 120, 80], boxHead: 1, eyeGlow: [255, 200, 80], h: 0.8, bulk: 1.5 }, 14, 50, [6, 13], 1.6, 6, 'ranged', 'construct', { lore: 'The dwarves left it on. It has opinions about trespass.', pcol: '#ffc050' });
  F('deepmother', 'the Deep Mother', 'blob', { col: [90, 50, 110], eyes: 5, size: 20, maw: 1, glow: 1 }, 18, 380, [10, 20], 2.0, 4, 'melee', 'beast boss', { lore: 'The goblins did not dig the caverns. They found her here.', boss: 1, ab: 'summon', big: 1 });
  F('goblinking', 'the Goblin King', 'human', { h: 0.9, bulk: 1.5, skin: [80, 130, 60], ears: 1, garb: 'fur', top: [120, 40, 40], hat: 'crown', weapon: 'greataxe' }, 17, 260, [9, 18], 3.0, 4, 'melee', 'goblin boss', { lore: 'King of very little. Defends it fiercely.', boss: 1, ab: 'summon' });
  F('cutpurse', 'cutpurse', 'human', { h: 0.9, garb: 'tunic', top: [90, 80, 100], legs: [60, 54, 50], hood: 1, weapon: 'dagger' }, 16, 44, [6, 12], 4.2, 2, 'thief', 'human', { lore: 'Will take your gold, then your kidneys, in that order.', ab: 'stealgold' });
  F('sellsword', 'sellsword', 'human', { garb: 'armor', top: [120, 100, 80], legs: [70, 60, 50], weapon: 'longsword', beard: 1, scar: 1 }, 17, 76, [8, 16], 2.9, 5, 'melee', 'human', { lore: 'Loyal to the last coin.' });
  F('watchman', 'town watchman', 'human', { garb: 'armor', top: [60, 80, 130], legs: [50, 50, 60], hat: 'helm', weapon: 'spear', shield: 1 }, 17, 70, [7, 15], 2.7, 5, 'melee', 'guard human', { lore: 'The law, such as it is.', reach: 2.1 });
  F('streetdog', 'street dog', 'quad', { len: 12, ht: 7, col: [130, 110, 80], tail: 1, ear: 1 }, 15, 40, [6, 12], 4.6, 1, 'melee', 'beast', { lore: 'Nobody\u2019s. Everybody\u2019s problem.' });
  F('radsmuggler', 'rad-smuggler', 'human', { garb: 'tunic', top: [70, 110, 60], legs: [50, 60, 40], goggles: 1, glow: [120, 255, 60], weapon: 'sling' }, 18, 56, [8, 15], 2.6, 2, 'caster', 'human', { lore: 'Glows faintly. Throws flasks of something that should stay buried.', pcol: '#80ff40', ab: 'rad' });
  F('taxman', 'tax collector', 'human', { garb: 'fine', top: [40, 40, 50], legs: [30, 30, 36], hat: 'feather', weapon: 'mace', bulk: 1.5, obese: 0.5 }, 19, 120, [9, 18], 2.2, 5, 'melee', 'human', { lore: 'The only man in the kingdom everyone agrees on.', ab: 'stealgold' });
  F('shopkeeper', 'shopkeeper', 'human', { garb: 'fine', top: [60, 100, 70], legs: [50, 40, 30], weapon: 'crossbow', beard: 2, bulk: 1.3 }, 26, 320, [16, 30], 3.4, 8, 'melee', 'human neutral shop', { lore: 'Do not steal from the shop. This is not advice about morality.' });
  F('guildmaster', 'the Guildmaster of Coin', 'human', { garb: 'fine', top: [60, 90, 70], legs: [40, 40, 44], hat: 'crown', weapon: 'shockbaton', bulk: 1.4, obese: 0.6, glowWeapon: [120, 200, 255] }, 22, 420, [12, 24], 2.6, 6, 'melee', 'human boss', { lore: 'Everything has a price. Yours has been paid.', boss: 1, ab: 'summon' });
  F('wolf', 'border wolf', 'quad', { len: 14, ht: 8, col: [110, 110, 120], tail: 1, ear: 2 }, 22, 64, [9, 17], 5.0, 2, 'melee', 'beast', { lore: 'The wall keeps people in. It does nothing about wolves.' });
  F('boar', 'tusker', 'quad', { len: 13, ht: 8, col: [90, 64, 50], tail: 0, ear: 1, tusk: 1, fat: 1 }, 22, 84, [10, 18], 4.2, 3, 'melee', 'beast', { lore: 'Charges first. Never asks questions.' });
  F('bear', 'bear', 'quad', { len: 18, ht: 12, col: [80, 56, 40], tail: 0, ear: 1, fat: 1 }, 26, 170, [13, 24], 3.6, 4, 'melee', 'beast', { lore: 'It was asleep. You did that.' });
  F('outrider', 'outrider', 'human', { garb: 'tunic', top: [120, 80, 60], legs: [60, 90, 70], hat: 'cap', weapon: 'spear', cloak: [60, 90, 70] }, 23, 88, [10, 18], 3.8, 4, 'melee', 'guard human', { lore: 'Rides down runaways for sport and a small stipend.', reach: 2.1 });
  F('ranger', 'border ranger', 'human', { garb: 'tunic', top: [60, 90, 60], legs: [70, 60, 44], hood: 1, weapon: 'bow', cloak: [50, 80, 50] }, 24, 70, [10, 19], 2.8, 3, 'ranged', 'guard human', { lore: 'Has never once missed. So the song goes.', pcol: '#d0e0a0', ammo: 'arrow' });
  F('banditfoe', 'highwayman', 'human', { garb: 'tunic', top: [80, 60, 50], legs: [50, 44, 40], mask: 'bandana', weapon: 'axe' }, 22, 80, [10, 18], 3.0, 3, 'melee', 'human', { lore: 'Your money or your life. He has already decided which.' });
  F('inquisitor', 'inquisitor', 'human', { garb: 'robe', top: [150, 30, 30], hat: 'witch', weapon: 'staff', glowWeapon: [255, 80, 60] }, 26, 90, [11, 20], 2.5, 3, 'caster', 'human', { lore: 'Carries the writ of your execution. It is already signed.', pcol: '#ff4040' });
  F('hedgeshade', 'hedge shade', 'blob', { col: [30, 80, 40], eyes: 2, size: 9, leafy: 1 }, 23, 76, [9, 17], 2.8, 2, 'melee', 'plant', { lore: 'The maze is not empty. The maze is not asleep.', ab: 'hold' });
  F('scarecrow', 'scarecrow', 'human', { bulk: 0.6, skin: [190, 160, 90], garb: 'rags', top: [120, 80, 40], legs: [100, 70, 40], hat: 'straw', weapon: 'spear', stoop: 0.3 }, 23, 80, [10, 18], 2.6, 2, 'melee', 'construct', { lore: 'It was put there to frighten crows. It has moved on to bigger things.' });
  F('snowwolf', 'snow wolf', 'quad', { len: 15, ht: 9, col: [220, 224, 232], tail: 1, ear: 2 }, 30, 100, [13, 22], 5.2, 3, 'melee', 'beast', { lore: 'You will not see it until the snow moves.', ab: 'chill' });
  F('yeti', 'yeti', 'human', { h: 1.35, bulk: 1.8, skin: [206, 212, 222], garb: 'none', hair: 3, armLen: 1.3, stoop: 0.4, fx: ['pelt'] }, 33, 240, [16, 28], 3.0, 4, 'melee', 'beast giant', { lore: 'Older than the kingdom. Indifferent to it.', ab: 'chill' });
  F('frostwraith', 'frost wraith', 'human', { wisp: 1, ghost: 1, skin: [190, 220, 255], garb: 'robe', top: [160, 200, 240], hair: 2 }, 31, 90, [12, 22], 3.0, 5, 'melee', 'undead fly', { lore: 'The cold, given a grudge.', ab: 'chill' });
  F('palaceguard', 'palace guard', 'human', { garb: 'armor', top: [220, 220, 230], legs: [60, 80, 140], hat: 'helm', weapon: 'longsword', shield: 1, cloak: [60, 80, 160], bulk: 1.2 }, 30, 140, [14, 24], 2.9, 7, 'melee', 'guard human', { lore: 'The Imperator\u2019s best. Unfortunately.' });
  F('moatserpent', 'the Moat Serpent', 'worm', { col: [40, 110, 100], len: 14, size: 7, fin: 1 }, 24, 420, [12, 24], 3.0, 4, 'melee', 'beast boss', { lore: 'Something in the moat remembers the last swimmer.', boss: 1, water: 1, big: 1 });
  F('executioner', 'the Lord Executioner', 'human', { garb: 'armor', top: [30, 30, 36], legs: [24, 24, 28], hood: 1, mask: 'half', weapon: 'greataxe', bulk: 1.7, h: 1.25, cloak: [120, 16, 16] }, 36, 900, [20, 36], 2.8, 9, 'melee', 'human boss', { lore: 'The last door has a man standing in it.', boss: 1, ab: 'summon' });
  F('demon', 'the Demon', 'human', { skin: [150, 26, 26], horns: 1, wings: 1, tail: 1, garb: 'none', h: 1.25, bulk: 1.5, weapon: 'spear', glowWeapon: [255, 80, 30], fx: ['leather'] }, 30, 400, [16, 30], 3.4, 7, 'melee', 'demon', { lore: 'It was polite until you said no.', cast: 1, pcol: '#ff5020' });
  F('stalkerfoe', 'the Stalker', 'human', { ghost: 1, skin: [150, 150, 170], garb: 'tunic', top: [60, 60, 80], hood: 1, weapon: 'dagger' }, 20, 120, [10, 20], 3.8, 4, 'melee', 'human', { lore: 'You never saw it. That was the point.', invisible: 1 });
  F('phantom', 'something', 'blob', { col: [200, 200, 220], eyes: 2, size: 8, alpha: 0.5 }, 1, 1, [0, 0], 3.0, 0, 'melee', 'phantom', { lore: 'It was never there.' });
  // companions (pet system) and mounts (mount system)
  F('cat', 'cat', 'quad', { len: 9, ht: 5, col: [30, 30, 34], tail: 2, ear: 2 }, 1, 14, [2, 5], 5.0, 2, 'melee', 'beast pet', { lore: 'A familiar.' });
  F('petrat', 'tame rat', 'quad', { len: 8, ht: 4, col: [150, 140, 130], tail: 2, ear: 1 }, 1, 10, [1, 4], 4.6, 1, 'melee', 'beast pet', { lore: 'It shared your cell. It shares your crusts.' });
  F('mongrel', 'mongrel', 'quad', { len: 12, ht: 7, col: [130, 100, 70], tail: 1, ear: 1 }, 3, 26, [3, 7], 4.8, 1, 'melee', 'beast pet', { lore: 'Loyal for scraps.', mount: 0 });
  F('prisoner', 'freed prisoner', 'human', { garb: 'rags', top: [120, 100, 70], legs: [100, 84, 60], weapon: 'club', hair: 1, beard: 2, shackle: 1 }, 2, 28, [2, 6], 3.0, 0, 'melee', 'human pet', { lore: 'Would rather die out here than live in there.' });
  F('criminalally', 'fellow criminal', 'human', { garb: 'tunic', top: [70, 70, 80], legs: [50, 50, 56], weapon: 'shortsword', mask: 'bandana' }, 6, 50, [4, 10], 3.2, 2, 'melee', 'human pet', { lore: 'Honour among thieves. Some.' });
  F('risen', 'risen bones', 'human', { skull: 1, bulk: 0.5, skin: [200, 200, 180], garb: 'none', weapon: 'club' }, 4, 24, [3, 8], 3.0, 2, 'melee', 'undead pet', { lore: 'It does what it is told.' });
  F('strider', 'pale strider', 'quad', { len: 18, ht: 13, col: [214, 210, 200], tail: 1, ear: 2, legLen: 1.5, mane: 1 }, 8, 80, [4, 9], 5.6, 2, 'melee', 'beast pet mount', { lore: 'Swift as regret.', mount: 1 });
  F('warg', 'warg', 'quad', { len: 17, ht: 11, col: [60, 50, 50], tail: 1, ear: 2, mane: 1 }, 14, 120, [8, 16], 5.4, 3, 'melee', 'beast pet mount', { lore: 'A gift from a chief. Do not turn your back on it. (You have to, to ride it.)', mount: 1 });
  F('koko', 'Koko the Ape', 'human', { h: 1.15, bulk: 1.9, skin: [60, 50, 44], garb: 'none', hair: 0, armLen: 1.45, legLen: 0.7, stoop: 0.55, ape: 1, fx: ['pelt'] }, 20, 260, [12, 24], 3.8, 4, 'melee', 'beast pet mount', { lore: 'Regards you with enormous patience.', mount: 1 });

  // ================================================================= weather
  D.WEATHER = {
    clear: { n: 'Clear', vis: 0 }, rain: { n: 'Rain', vis: -1, wet: 1 }, storm: { n: 'Thunderstorm', vis: -2, wet: 1, wind: 0.5, bolt: 1 },
    snow: { n: 'Snowfall', vis: -1, cold: 4 }, blizzard: { n: 'Blizzard', vis: -4, cold: 9, wind: 0.6, slow: 0.12 }, fog: { n: 'Fog', vis: -4 },
    ashfall: { n: 'Ashfall', vis: -2, hot: 3 }, radstorm: { n: 'Rad-Storm', vis: -1, rad: 1, wind: 0.3 },
    still: { n: 'Still Air', vis: 0 }, drip: { n: 'Dripping', vis: 0 }, draft: { n: 'Cold Draft', vis: 0, cold: 3, wind: 0.2 }, fumes: { n: 'Foul Fumes', vis: -1 }, spores: { n: 'Spore Drift', vis: -1 }
  };
  D.WEATHER_OUT = ['clear', 'clear', 'rain', 'storm', 'fog', 'snow', 'blizzard', 'ashfall', 'radstorm'];
  D.WEATHER_IN = ['still', 'still', 'drip', 'draft', 'fumes', 'spores'];
})(typeof window !== 'undefined' ? window : globalThis);
