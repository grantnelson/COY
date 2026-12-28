/* CRIMES OF YORE: v0.57. THE ROLL. Who is expected in a place, and who happens to be there this time.

   EXPECTED. Every zone keeps the list it always had (D.AREA[id].foes): a jail has jailers. Nothing here touches that list, so the
   floor a seed makes is the floor it made before; what this adds is added afterwards, with dice of its own.

   THIS TIME. Every zone also has a short list of creatures that may be there (D.ROSTER.zones[id].some). When a run begins, some of
   them are drawn for each zone (take): those are in that zone for the whole run, the rest are not. Which were drawn is a matter
   of the run's seed alone (D.ROSTER.drawn(run, zone)), so it needs no saving and a floor made twice is made the same.

   MORE OF THEM. The first three zones hold more than they did: the cells a little, the torture rooms some, the labour pit a lot.
   Part of that is more of what was there (more), part is the creatures drawn for the run (visits), and in the pit part is the
   work gangs that are always there now (always): a taskmaster and the two or three he drives.

   THE NEW CREATURES, and the one thing each does:
     wardress            whistles when she sees you: the row hears it
     chained brute       slow, and hits like a door
     sister of mercy     keeps back and mends whoever of hers is hurt worst
     penitent            the worse he is hurt, the harder and faster he strikes
     iron maiden         slow, armoured, and what she catches she holds
     confessor           his bolt takes Focus with it
     taskmaster          a whip that reaches; those he drives are quicker while he lives, and falter when he dies
     chain-gang labourer slow, and the sledge lands hard
     cinder-witch        her bolt sets you alight
     powder-man          dies with the fuse lit: it goes up where he fell, on whoever is standing there

     D.ROSTER                    the numbers and the lists
     D.ROSTER.drawn(run, zone)   the kinds drawn for this run in this zone
     D.ROSTER.off = 1            a world without any of this (for measuring) */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, fl = Math.floor;
  function err(e) { COY.rosterError = COY.rosterError || e; }
  function F(id, n, P, lv, hp, dmg, spd, ac, ai, tags, lore, o) { var d = { id: id, n: n, rig: 'human', P: P, lv: lv, hp: hp, dmg: dmg, spd: spd, ac: ac, ai: ai, tags: tags, lore: lore }; if (o) for (var k in o) d[k] = o[k]; D.FOES[id] = d; return d; }

  // ------------------------------------------------------------------ the new creatures
  /* the cells */
  F('wardress', 'wardress', { breast: 1, fem: 1, fit: 10, hip: 1.06, skin: [226, 198, 180], hair: 2, hstyle: 4, hairC: [28, 20, 22], lip: [128, 18, 34], garb: 'armor', top: [36, 34, 48], legs: [30, 28, 38], leather: [34, 26, 30], trim: [170, 140, 80], collar: 2, weapon: 'club', shoulder: 0.92, browTilt: -0.15 },
    3, 22, [2, 6], 2.9, 2, 'melee', 'guard human', 'She counts the row at lights-out. She has never once come up short.', { ab: 'alarm', alarmR: 16, alarmSay: 'The wardress puts the whistle to her lips. The row hears it.', fem: 1 });
  F('cellbrute', 'chained brute', { h: 1.26, bulk: 1.62, shoulder: 1.2, armBulk: 1.3, muscle: 1, skin: [196, 176, 160], garb: 'rags', top: [78, 66, 54], legs: [64, 54, 46], hair: 0, jaw: 0.22, brow: 1.16, stoop: 0.5, shackle: 1, barefoot: 1, scar: 1 },
    4, 50, [4, 10], 1.7, 1, 'melee', 'human', 'Too big for the rack and too slow for the pit. They feed him the prisoners who make trouble.', { reach: 1.3 });
  /* the torture rooms */
  F('sister', 'sister of mercy', { breast: 1, fem: 1, fit: 7, robe: [26, 22, 30], top: [26, 22, 30], trim: [150, 24, 40], skin: [234, 222, 214], hair: 2, hstyle: 2, hairC: [18, 14, 16], hood: 1, lip: [134, 14, 30], pendant: 2, weapon: 'dagger', thin: 0.95 },
    4, 22, [1, 4], 2.9, 0, 'ranged', 'human priest', 'She will not let anyone die before they have confessed. She is very good at it.', { ab: 'mend', pcol: '#d8d8e8', first: 1, fem: 1 });
  F('penitent', 'penitent', { garb: 'none', top: [150, 140, 124], legs: [46, 40, 38], hood: 1, mask: 'half', skin: [206, 170, 150], hair: 0, scar: 1, weapon: 'scourge', bulk: 1.02, stoop: 0.3, barefoot: 1, thin: 0.95 },
    4, 26, [3, 7], 3.0, 0, 'melee', 'human', 'Nobody sent him here. He asked.', { ab: 'zeal' });
  F('maiden', 'iron maiden', { breast: 1, fit: 5, garb: 'plate', top: [74, 76, 86], legs: [58, 60, 70], trim: [120, 30, 34], skin: [96, 98, 108], hair: 0, hat: 'helm', mask: 'half', spikes: 1, pauldron: 1, eyeGlow: [255, 60, 50], bulk: 1.12, h: 1.1, noBrow: 1 },
    6, 52, [3, 8], 1.5, 7, 'melee', 'construct', 'Made in the shape of a woman so that men would walk towards her. The spikes are on the inside.', { ab: 'embrace' });
  F('confessor', 'confessor', { garb: 'robe', robe: [50, 14, 20], top: [50, 14, 20], trim: [196, 168, 90], hood: 1, mask: 'half', skin: [214, 196, 180], pendant: 1, weapon: 'staff', glowWeapon: [184, 160, 255], thin: 0.92, h: 1.04 },
    5, 22, [3, 7], 2.4, 1, 'caster', 'human priest', 'He already knows what you did. He wants to hear you say it.', { ab: 'question', pcol: '#b8a0ff' });
  /* the labour pit */
  F('taskmaster', 'taskmaster', { garb: 'fur', top: [60, 44, 36], legs: [44, 36, 32], leather: [40, 28, 24], hood: 1, mask: 'half', skin: [186, 142, 116], hair: 0, bulk: 1.28, shoulder: 1.12, armBulk: 1.2, muscle: 1, bracer: 1, weapon: 'whip', h: 1.06 },
    6, 36, [4, 9], 2.8, 2, 'melee', 'guard human', 'He is paid by the cartload. He does not mind whose arms fill it.', { ab: 'drive', reach: 2.1, first: 1 });
  F('labourer', 'chain-gang labourer', { garb: 'rags', top: [86, 74, 62], legs: [66, 58, 50], skin: [150, 128, 112], hair: 1, hairCol: [40, 34, 30], beard: 2, shackle: 1, stoop: 0.6, barefoot: 1, armBulk: 1.12, weapon: 'warhammer', bulk: 1.05 },
    5, 28, [3, 9], 2.2, 0, 'melee', 'human', 'A day off the wheel for every runaway brought down. He has not had a day off in nine years.');
  F('cinderwitch', 'cinder-witch', { breast: 1, fem: 1, fit: 4, fitCol: [30, 20, 18], hip: 1.08, skin: [196, 168, 156], hair: 2, hstyle: 7, hairC: [150, 40, 20], eyeGlow: [255, 150, 50], lip: [150, 40, 20], garb: 'rags', top: [50, 30, 24], paint: [40, 30, 28], weapon: 'staff', glowWeapon: [255, 130, 40], pendant: 1, barefoot: 1, thin: 0.95 },
    7, 26, [4, 9], 2.6, 0, 'caster', 'human witch', 'The furnaces have never once been let go out. Neither has she.', { ab: 'cinder', pcol: '#ff7a30', fem: 1 });
  F('powderman', 'powder-man', { garb: 'rags', top: [70, 62, 56], legs: [52, 46, 42], leather: [50, 36, 26], hat: 'cap', goggles: 1, skin: [120, 104, 96], hair: 1, hairCol: [30, 26, 24], weapon: 'club', bulk: 0.95, stoop: 0.4, thin: 0.95 },
    6, 24, [3, 7], 3.3, 0, 'melee', 'human', 'He carries the powder to the face. They cut the fuse short so that he will walk quickly.', { ab: 'powder' });

  /* v0.60. THE FAR CASTERS. From the labour pit on, somebody on most floors can reach you from across it. They see half as far again as
     anybody else (sight 13), their spell carries fourteen paces where others carry ten, and they do not take a breath over it: the first
     one is loosed the moment they have seen you. After that they are slow about it (D.ROSTER.far.every), they are thin, and a bolt that
     has fourteen paces to cross can be stepped out of. Get to one and it fights badly by hand, like any shooter.
       pit-seer     the labour pit, the laboratory, the overseer's rooms, the cellar. He counts heads from above.
       far-eye      the keep and the barracks: a court sorcerer's apprentice set to watch a hall from the end of it.
       crag-witch   the caves and the open country. */
  F('pitseer', 'pit-seer', { garb: 'robe', robe: [44, 40, 38], top: [44, 40, 38], trim: [150, 96, 40], hood: 1, mask: 'half', skin: [176, 150, 132], weapon: 'staff', glowWeapon: [255, 170, 60], eyeGlow: [255, 170, 60], pendant: 1, thin: 0.92, stoop: 0.2 },
    6, 20, [4, 9], 2.4, 0, 'caster', 'human', 'He counts heads from the gantry. Whatever he points at stops working.', { pcol: '#ffb040', far: 14, sight: 13, snipe: 1 });
  F('fareye', 'far-eye', { garb: 'robe', robe: [38, 30, 70], top: [38, 30, 70], trim: [200, 176, 96], hat: 'witch', skin: [222, 204, 188], weapon: 'staff', glowWeapon: [150, 120, 255], eyeGlow: [170, 140, 255], pendant: 1, thin: 0.94 },
    10, 30, [6, 12], 2.4, 1, 'caster', 'human', 'Apprenticed to the court sorcerer, and given the dullest work he has: to stand at the end of a hall and watch all of it.', { pcol: '#a080ff', far: 14, sight: 13, snipe: 1 });
  F('cragwitch', 'crag-witch', { breast: 1, fem: 1, fit: 3, fitCol: [40, 34, 30], garb: 'rags', top: [70, 62, 50], legs: [50, 44, 38], skin: [200, 176, 156], hair: 2, hstyle: 5, hairC: [190, 186, 180], eyeGlow: [120, 230, 160], weapon: 'skullstaff', glowWeapon: [120, 230, 160], pendant: 1, barefoot: 1, paint: [60, 90, 70] },
    12, 34, [7, 13], 2.5, 0, 'caster', 'human witch', 'She was on that rock before the road was. She has thrown something at everyone who ever came up it.', { pcol: '#70e0a0', far: 14, sight: 13, snipe: 1, fem: 1 });
  ['wardress', 'cellbrute', 'sister', 'penitent', 'maiden', 'confessor', 'taskmaster', 'labourer', 'cinderwitch', 'powderman', 'pitseer', 'fareye', 'cragwitch'].forEach(function (k) { D.FOES[k].asIs = 1; });   /* nobody hands a taskmaster a bow (src/wits.js) */

  // ------------------------------------------------------------------ the lists
  var RO = D.ROSTER = {
    off: 0,
    take: 2,                 /* how many of a zone's list are drawn for a run, unless the zone says */
    visits: [0, 1],          /* bands of them a floor, unless the zone says */
    driveR: 5.5, falter: 3,                       /* a taskmaster: how far his whip is felt; seconds they falter when he falls */
    mend: { every: 4, r: 5.5, share: 0.25, min: 6, below: 0.75 },   /* a sister: seconds between; how far; share of its life given back; the hurt she looks for */
    zeal: [0.5, 1.4],                             /* a penitent under this share of his life strikes this much harder, and hurries */
    embrace: [0.35, 1.6],                         /* an iron maiden: chance a landed blow closes on you; seconds held */
    question: [4, 0.5],                           /* a confessor's bolt: Focus taken, and more a tier of the road */
    cinder: [3, 1.2, 0.12],                       /* a cinder-witch's bolt: seconds alight; its bite, and more a tier */
    lash: [0.25, 2],                              /* a taskmaster's whip: chance it wraps a leg; seconds slowed */
    fuse: 1.6,                                    /* a powder-man's last fuse, in seconds */
    far: { every: 3.1, first: 0.55, per: 0.6, zones: { pitseer: ['pit', 'lab', 'overseer', 'cellar'], fareye: ['k_halls', 'fancy', 'b_halls', 'workshop', 'fields', 'summer', 'winter'], cragwitch: ['passage', 'chamber', 'pitch', 'canyon', 'den', 'encamp', 'grassy', 'moat', 'hedge', 'plantation', 'shanty', 'hills', 'forest', 's_plantation', 's_shanty', 's_hills', 's_forest'] } },   /* v0.60 the far casters: seconds between spells; how long the first takes to leave the hand; how many a floor, on average; where each is found */
    driven: /^(labourer|thrall|penitent|powderman|cellbrute|wretch)$/,
    kinds: {
      wardress: { omen: 'Somewhere on the row a whistle is tried, twice, and put away.' },
      cellbrute: { from: 2, omen: 'Something heavy drags a chain across the floor above you, and stops.' },
      hound: { n: [1, 2], omen: 'The warders have their hounds out on these rows. You can hear the claws.' },
      fleshknot: { n: [1, 2], omen: 'The rats have gone quiet here. Something wet has not.' },
      specimen: { n: [1, 2], omen: 'A broken cage lies in the passage, its label still wired to the bars.' },
      sister: { 'with': [['*', 1, 2]], omen: 'Somebody is singing a hymn in here, and singing it well.' },
      penitent: { n: [2, 3], omen: 'The sound of men scourging themselves, in time.' },
      maiden: { omen: 'Iron feet on stone, slow. One, and then the other.' },
      confessor: { 'with': [['*', 1, 1]], omen: 'Behind a door a voice asks a question, patiently, and asks it again.' },
      weeper: { omen: 'Something in here is crying, and does not stop to breathe.' },
      taskgang: { lead: 'taskmaster', 'with': [['labourer', 2, 3]], omen: 'A whip, and after it the sound of work, quicker.' },
      cinderwitch: { 'with': [['*', 0, 1]], omen: 'The air tastes of cinders. One of the furnaces is being spoken to.' },
      powderman: { n: [1, 2], omen: 'Short fuses hang from a peg by the ladder. Several are gone.' },
      kobold: { n: [2, 3], 'with': [['koboldslinger', 0, 1]], omen: 'Small picks, a great many of them, somewhere inside the rock.' },
      caveworm: { omen: 'The floor has been pushed up from underneath in places.' }
    },
    zones: {
      /* the road to the laboratory: fuller than it was */
      cells: { some: ['wardress', 'cellbrute', 'hound', 'fleshknot', 'specimen'], take: 2, visits: [1, 1] },
      torture: { more: 0.5, some: ['sister', 'penitent', 'maiden', 'confessor', 'weeper'], take: 2, visits: [1, 1] },
      pit: { more: 1, always: [['taskgang', 1.5]], some: ['cinderwitch', 'powderman', 'kobold', 'caveworm'], take: 2, visits: [1, 2] },
      /* everywhere else: the same number of creatures as before, and one band of somebody who is not always there */
      closet: { some: ['wardress', 'fleshknot', 'specimen'], take: 1 }, tunnel: { some: ['bat', 'slime', 'fleshknot', 'powderman'] },
      lab: { some: ['maiden', 'weeper', 'eyecloud', 'confessor', 'manyhands'] }, overseer: { some: ['wardress', 'taskmaster', 'sister', 'halberdier', 'confessor'] },
      cellar: { some: ['kobold', 'spider', 'mimic', 'slime', 'powderman'] },
      k_halls: { some: ['maiden', 'sister', 'darkelf', 'highelf', 'manatarms', 'confessor'] }, fancy: { some: ['maiden', 'darkelf', 'centurion', 'sister'] },
      royal: { some: ['sentinel', 'halberdier', 'legionary', 'darkelf'], take: 1 }, throne: { some: ['halberdier', 'sentinel', 'highelf'], take: 1 }, trove: { some: ['maiden', 'gelcube', 'darkelf'], take: 1 },
      arsenal: { some: ['legionary', 'arbalist', 'powderman'], take: 1 }, b_halls: { some: ['centurion', 'pilum', 'taskmaster', 'powderman', 'wardress'] }, fields: { some: ['centurion', 'pilum', 'taskmaster', 'boar'] },
      workshop: { some: ['maiden', 'powderman', 'cinderwitch', 'rivetgun', 'kobold'] },
      passage: { some: ['cromagnon', 'gobshaman', 'skeleton', 'cinderwitch'] }, chamber: { some: ['cromagnon', 'gobshaman', 'skeleton', 'drake'] }, pitch: { some: ['skeleton', 'skelarcher', 'gutworm', 'hollowed'] },
      canyon: { some: ['orc', 'orcshaman', 'cavepainter', 'darkelf'] }, temple: { some: ['sister', 'confessor', 'penitent', 'inquisitor'] }, den: { some: ['troglodyte', 'darkelf', 'gutworm', 'bigslime'] },
      encamp: { some: ['orcbrute', 'cromagnon', 'powderman', 'taskmaster'] }, goblin: { some: ['kobold', 'powderman', 'orc'], take: 1 }, dwarf: { some: ['cinderwitch', 'powderman', 'kobold', 'sentinel'], take: 1 },
      grassy: { some: ['wolf', 'sellsword', 'highelf', 'cromagnon'] }, street: { some: ['banditfoe', 'highelf', 'faun', 'darkelf'] }, alley: { some: ['banditfoe', 'taxman', 'vampiress', 'gnome'] },
      market: { some: ['streetdog', 'banditfoe', 'highelf', 'faun'] }, bank: { some: ['maiden', 'sellsword', 'banditfoe', 'cutpurse'] }, cafe: { some: ['streetdog', 'banditfoe', 'darkelf', 'vampiress'] },
      moat: { some: ['boar', 'banditfoe', 'faun', 'drake'] }, hedge: { some: ['boar', 'woodelf', 'scarecrow', 'banditfoe'] }, plantation: { some: ['taskgang', 'wolf', 'ranger', 'faun'] },
      shanty: { some: ['wolf', 'sellsword', 'taxman', 'darkelf', 'penitent'] }, hills: { some: ['bear', 'woodelf', 'faun', 'minotaur'] }, forest: { some: ['hillgiant', 'cromagnon', 'inquisitor', 'drake'] },
      summer: { some: ['centurion', 'inquisitor', 'sister', 'maiden'] }, s_plantation: { some: ['yeti', 'bear', 'inquisitor', 'taskgang'] }, s_shanty: { some: ['yeti', 'bear', 'wraith', 'skelknight'] },
      s_hills: { some: ['frostelf', 'skelknight', 'orcbrute', 'palaceguard'] }, s_forest: { some: ['frostelf', 'skelknight', 'orcbrute', 'palaceguard'] }, winter: { some: ['lich', 'skelknight', 'sister', 'maiden'] }
      /* the merchant's floor is a shop with a keeper in it: nobody is added there */
    }
  };
  ['pitseer', 'fareye', 'cragwitch'].forEach(function (k) { D.FOES[k].every = RO.far.every; D.FOES[k].windUp = RO.far.first; });
  Object.keys(RO.far.zones).forEach(function (kid) { RO.far.zones[kid].forEach(function (aid) { var Z = RO.zones[aid]; if (!Z) return; (Z.always = Z.always || []).push([kid, RO.far.per]); }); });
  function leadOf(kid) { var K = RO.kinds[kid]; return (K && K.lead) || kid; }
  /* which of a zone's list this run has: the run's seed and the zone's name, nothing else */
  RO.drawn = function (run, aid) { var Z = RO.zones[aid]; if (!Z || !Z.some || RO.off) return []; var rs = COY.RNG('roll:' + String((run && run.seed) || 0) + ':' + aid), l = rs.shuffle(Z.some.slice()); return l.slice(0, Math.min(l.length, Z.take === undefined ? RO.take : Z.take)); };
  RO.staples = function (aid) { var a = D.AREA[aid]; return a ? a.foes.map(function (f) { return f[0]; }) : []; };

  // ------------------------------------------------------------------ a floor is made, and then these are added to it
  function muster(run, Fl, fid) {
    fid = String(fid); var aid = fid.split('#')[0], idx = +fid.split('#')[1] || 0, Z = RO.zones[aid], def = Fl.def || D.AREA[aid];
    if (RO.off || !Z || !def || def.byway || fid.indexOf('@') >= 0 || !Fl.spawn || !Fl.spawn.foes || (D.isStart ? D.isStart(run, fid) : fid === 'cells#0')) return;
    var rs = COY.RNG((Fl.seed ^ 0x52a7) >>> 0), fo = Fl.spawn.foes, n = Fl.n, tally = { more: 0, always: 0, some: 0, kinds: [] }, i;
    var rects = [Fl.jailer, Fl.library, Fl.chapter].concat(Fl.dens || []).filter(function (r) { return r && r.w; });
    function clear(x, y) { var q = fl(y) * n + fl(x); if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1 || (Fl.room && Fl.room[q]) || (Fl.doors && Fl.doors[q])) return false; for (var k = 0; k < rects.length; k++) { var r = rects[k]; if (x >= r.x - 1 && y >= r.y - 1 && x < r.x + r.w + 1 && y < r.y + r.h + 1) return false; } return Fl.free(x, y, 0.35); }
    function place(id, c0, sleepP, key) { if (!D.FOES[id]) return null; for (var t = 0; t < 14; t++) { var x = c0.x + rs.range(-1.6, 1.6), y = c0.y + rs.range(-1.6, 1.6); if (clear(x, y) && (!Fl.inWater || !Fl.inWater(x, y) || D.FOES[id].water)) { var q = { id: id, x: x, y: y, asleep: rs.chance(sleepP), roll: key }; fo.push(q); tally[key]++; return q; } } return null; }
    function staple() { for (var t = 0; t < 8; t++) { var id = rs.weighted(def.foes, function (f) { return f[1]; })[0]; if (D.FOES[id] && !D.FOES[id].boss) return id; } return def.foes[0][0]; }
    function spot() { var c = null; for (var t = 0; t < 30; t++) { c = Fl.randSpot(rs, 13); if (clear(c.x, c.y) && !fo.some(function (q) { return Math.abs(q.x - c.x) < 3.2 && Math.abs(q.y - c.y) < 3.2; })) return c; } return c; }
    function band(kid, key) { var K = RO.kinds[kid] || {}, c0 = spot(), nn = K.n || [1, 1], cnt = rs.int(nn[0], nn[1]), k; for (k = 0; k < cnt; k++) place(leadOf(kid), c0, 0.1, key); (K['with'] || []).forEach(function (w) { var wn = rs.int(w[1], w[2]); for (var j = 0; j < wn; j++) place(w[0] === '*' ? staple() : w[0], c0, 0.1, key); }); }
    function count(v) { return fl(v) + (rs() < v - fl(v) ? 1 : 0); }
    for (i = count(Z.more || 0); i > 0; i--) { var c0 = spot(), main = staple(), cnt = rs.int(1, 3), k; for (k = 0; k < cnt; k++) place(rs.chance(0.7) ? main : staple(), c0, 0.12, 'more'); }
    (Z.always || []).forEach(function (a) { for (var j = count(a[1]); j > 0; j--) band(a[0], 'always'); });
    var here = RO.drawn(run, aid).filter(function (kid) { var K = RO.kinds[kid]; return D.FOES[leadOf(kid)] && !(K && K.from > idx); }), v = Z.visits || RO.visits;
    if (here.length) for (i = rs.int(v[0], v[1]); i > 0; i--) { var kid = rs.pick(here); band(kid, 'some'); if (tally.kinds.indexOf(kid) < 0) tally.kinds.push(kid); }
    Fl.roll = tally;
  }
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var Fl = gen0.apply(this, arguments); try { muster(run, Fl, fid); } catch (e) { err(e); } return Fl; };
  RO.muster = muster;

  if (!g || !g.spawnFoe) return;
  function abOf(e) { return e && e.def && e.def.ab; }
  var NEWK = { wardress: 1, cellbrute: 1, sister: 1, penitent: 1, maiden: 1, confessor: 1, taskmaster: 1, labourer: 1, cinderwitch: 1, powderman: 1 };
  function tier() { return (g.F && g.F.tier) || 0; }
  function sees(e) { return !g.F.sees || g.F.sees(e.x, e.y); }
  function tallyUp(k, n) { var run = g.run; if (!run) return; run.rollN = run.rollN || {}; run.rollN[k] = (run.rollN[k] || 0) + (n === undefined ? 1 : n); }   /* what they did this run: for measuring, and for the test */

  // ------------------------------------------------------------------ what a zone has this time is hinted at, once, as you come into it
  var ef0 = g.enterFloor; g.enterFloor = function (fid) { var r = ef0.apply(g, arguments);
    try { var Fl = g.F, run = g.run; if (Fl && run && !RO.off && g.p && !Fl.byway) { var aid = String(Fl.id).split('#')[0]; run.rollSaid = run.rollSaid || {};
        if (!run.rollSaid[aid] && Fl.roll && Fl.roll.kinds && Fl.roll.kinds.length) { var K = RO.kinds[Fl.roll.kinds[0]]; run.rollSaid[aid] = 1; if (K && K.omen) g.log(K.omen, '#b8a890'); } } } catch (e) { err(e); } return r; };

  // ------------------------------------------------------------------ the powder-man carries what he carries; the taskmaster has his whip in his hand
  var sp0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { var e = sp0.apply(g, arguments);
    try { if (e && !e.dead && abOf(e) === 'powder' && !e.tame) e.bombK = tier() >= 8 ? 'stick' : 'copper'; } catch (er) { err(er); } return e; };

  // ------------------------------------------------------------------ blows
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var p = g.p, ab = abOf(e), h0 = p ? p.hp : 0, m0 = e.dmgMul, r;
    if (ab === 'zeal' && e.hp < e.maxHp * RO.zeal[0]) e.dmgMul = (m0 || 1) * RO.zeal[1];
    try { r = fs0.apply(g, arguments); } finally { e.dmgMul = m0; }
    try { if (p && p.hp < h0 && !g.run.over) {
        if (ab === 'embrace' && g.rng() < RO.embrace[0]) { g.status(p, 'held', RO.embrace[1]); g.status(p, 'bleed', 8, 1 + tier() * 0.15); tallyUp('embrace'); g.log('The ' + e.def.n + ' closes on you.', '#ff9060'); }
        else if (ab === 'drive' && g.rng() < RO.lash[0]) { g.status(p, 'slow', RO.lash[1]); g.log('The whip takes you round the leg.', '#ff9060'); tallyUp('lash'); }
        else if (ab === 'zeal' && g.rng() < 0.3) g.status(p, 'bleed', 6, 1 + tier() * 0.12);
      } } catch (er) { err(er); } return r; };
  /* a bolt from the confessor or the witch: g.hurt is told who threw it */
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p, ab = abOf(src), h0 = p ? p.hp : 0, r = hurt0.apply(g, arguments);
    try { if (ab && p && p.hp < h0 && !g.run.over && dt === 'magic') {
        if (ab === 'question') { var take = Math.min(p.fp, RO.question[0] + tier() * RO.question[1]); if (take > 0.5) { tallyUp('question'); p.fp -= take; g.text(p, '-' + Math.round(take) + ' Focus', '#b8a0ff'); } }
        else if (ab === 'cinder') { tallyUp('cinder'); g.status(p, 'burn', RO.cinder[0], RO.cinder[1] + tier() * RO.cinder[2]); }
      } } catch (er) { err(er); } return r; };

  // ------------------------------------------------------------------ the whip and the hymn
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var r = uf0.apply(g, arguments);
    try { var fs = g.foes, i, j; for (i = 0; i < fs.length; i++) { var e = fs[i], ab = abOf(e); if ((ab !== 'drive' && ab !== 'mend' && ab !== 'zeal') || e.dead || e.tame || (e.aware < 2 && ab !== 'mend') || e.st.sleep || e.st.stun || e.st.held || !g.hostile(e)) continue;   /* a sister mends whoever near her is hurt, whether or not she has seen who hurt them */
        if (ab === 'zeal') { if (e.hp < e.maxHp * RO.zeal[0]) e.st.haste = { t: 0.6, v: 1 }; continue; }
        if (ab === 'drive') { for (j = 0; j < fs.length; j++) { var o = fs[j]; if (o === e || o.dead || o.tame || o.def.boss || !RO.driven.test(o.def.eliteOf || o.def.id) || g.dist(o, e) > RO.driveR) continue; o.st.haste = { t: 0.6, v: 1 }; o.drivenBy = e; } continue; }
        e.mendT = (e.mendT === undefined ? RO.mend.every * 0.5 : e.mendT) - dt; if (e.mendT > 0) continue; e.mendT = RO.mend.every;
        var best = null, bw = RO.mend.below; for (j = 0; j < fs.length; j++) { var q = fs[j]; if (q === e || q.dead || q.tame || abOf(q) === 'mend' || !g.hostile(q) || q.hp >= q.maxHp || g.dist(q, e) > RO.mend.r) continue; if (D.bloodless && D.bloodless(q.def)) continue; var w = q.hp / q.maxHp; if (w < bw) { bw = w; best = q; } }
        if (best) { var give = Math.min(best.maxHp - best.hp, Math.max(RO.mend.min, best.maxHp * RO.mend.share)); best.hp += give; tallyUp('mend'); if (sees(best)) { g.text(best, '+' + Math.round(give), '#a0e0a0'); if (!e.mendSaid) { e.mendSaid = 1; g.log('The ' + e.def.n + ' lays a hand on the ' + best.def.n + '. It stands straighter.', '#d8c8a0'); } } }
      } } catch (er) { err(er); } return r; };

  // ------------------------------------------------------------------ deaths
  var kill0 = g.kill; g.kill = function (e) { var ab = abOf(e), was = e && !e.dead, bk = was && ab === 'powder' && !e.tame ? e.bombK : null, x = e && e.x, y = e && e.y; if (bk) e.bombK = null;
    var r = kill0.apply(g, arguments);
    try { if (was && e.dead && g.F) { if (NEWK[e.def.eliteOf || e.def.id]) tallyUp('killed ' + (e.def.eliteOf || e.def.id));
        if (bk) { (g.F.bombs = g.F.bombs || []).push({ k: bk, x: x, y: y, st: 'lit', fuse: RO.fuse, by: 'world', buc: 0 }); tallyUp('fuse'); if (sees(e)) g.log('The ' + e.def.n + ' goes down with the fuse lit.', '#ffd060'); }
        if (ab === 'drive') { var nn = 0; g.foes.forEach(function (o) { if (o.dead || o.drivenBy !== e) return; o.drivenBy = null; if (o.st.haste) delete o.st.haste; if (g.dist(o, e) <= RO.driveR + 1) { g.status(o, 'slow', RO.falter); nn++; } }); if (nn) tallyUp('falter', nn); if (nn && sees(e)) g.log('The whip is down. The gang falters.', '#d8c8a0'); }
      } } catch (er) { err(er); } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
