/* CRIMES OF YORE: v0.26. What the armoury's bases look like: lying on the floor, seen close in a chest or on a rack, small in the pack, and
   worn. The weapons come from the forge; here are the armours, helms, gloves, boots, belts, shields, cloaks, rings and necklaces, and how
   each one shows on the body that wears it. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, R3 = COY.r3, RA = COY.raster, FG = COY.armsArt; if (!R3 || !FG || !D.ARMS) return;
  var sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, PI2 = PI * 2, N2 = COY.noise2, mix = RA.mix, m = R3._m, set = m.set, mul = m.mul, tint = m.tint;
  var GOLD = [218, 172, 62], BRASS = [196, 150, 70], STEEL = [160, 166, 182], DSTEEL = [92, 96, 108], IRON = [70, 72, 82], BRONZE = [170, 116, 60], LEATH = [104, 68, 42], DLEATH = [52, 34, 26], BONE = [226, 218, 190], BLACK = [30, 26, 30], LAQ = [132, 24, 30], LINEN = [210, 198, 168], WOOL = [120, 104, 84];
  /* the look of each base. body: f family (cloth|leather|mail|scale|lam|plate|jp), c colour, t trim, x extras. */
  var A = D.ARMS.ART = {
    padded: { f: 'cloth', c: [150, 132, 100], pat: 'quilt' }, quilted: { f: 'cloth', c: [124, 104, 80], pat: 'quilt' }, gambeson: { f: 'cloth', c: [170, 150, 112], pat: 'quilt', t: [90, 60, 40] }, aketon: { f: 'cloth', c: [118, 32, 34], pat: 'quilt', t: GOLD },
    subarmalis: { f: 'cloth', c: [180, 160, 120], pat: 'strips' }, pourpoint: { f: 'cloth', c: [70, 30, 60], pat: 'quilt', t: GOLD }, linothorax: { f: 'cloth', c: [226, 216, 186], pat: 'strips', t: [150, 40, 30] }, doublet: { f: 'cloth', c: [40, 30, 50], pat: 'quilt', t: [150, 40, 50] },
    buffcoat: { f: 'leather', c: [176, 136, 86], pat: 'plain', t: [90, 60, 36] }, paper: { f: 'cloth', c: [232, 226, 210], pat: 'lam', t: [30, 30, 40] },
    leatherarm: { f: 'leather', c: LEATH, pat: 'plain', t: DLEATH }, hardleather: { f: 'leather', c: [92, 56, 34], pat: 'plates', t: DLEATH }, studded: { f: 'leather', c: [74, 48, 32], pat: 'studs', t: STEEL }, cuirbouilli: { f: 'leather', c: [60, 32, 24], pat: 'moulded', t: [120, 80, 40] },
    ringmail: { f: 'mail', c: [130, 132, 140], under: LEATH, pat: 'rings' }, haubergeon: { f: 'mail', c: [150, 154, 166], short: 1 }, byrnie: { f: 'mail', c: [140, 144, 156], t: BRONZE }, hamata: { f: 'mail', c: [150, 150, 156], t: BRONZE, roman: 1 },
    chainmail: { f: 'mail', c: [158, 162, 174] }, jazeraint: { f: 'mail', c: [150, 154, 166], cover: [60, 70, 110] }, greathauberk: { f: 'mail', c: [146, 150, 162], long: 1 }, kuyak: { f: 'cloth', c: [100, 40, 36], pat: 'rivets', t: STEEL },
    kazarghand: { f: 'cloth', c: [60, 80, 110], pat: 'quilt', t: GOLD }, kalantar: { f: 'mail', c: [150, 154, 166], plates: 1, t: GOLD },
    scalemail: { f: 'scale', c: [150, 154, 166] }, squamata: { f: 'scale', c: [196, 160, 90], roman: 1 }, lamellar: { f: 'lam', c: [110, 114, 126], lace: [120, 30, 30] }, haramaki: { f: 'jp', c: [36, 30, 34], lace: [40, 70, 140] },
    kikko: { f: 'scale', c: [80, 40, 36], hex: 1, t: GOLD }, domaru: { f: 'jp', c: [30, 26, 30], lace: [160, 30, 36] }, cataphract: { f: 'scale', c: [130, 134, 146], long: 1, t: GOLD }, oyoroi: { f: 'jp', c: [120, 20, 26], lace: [230, 190, 80], big: 1 },
    toseigusoku: { f: 'jp', c: [40, 40, 46], lace: [24, 24, 30], plate: 1 },
    jackplates: { f: 'cloth', c: [70, 56, 40], pat: 'rivets', t: [120, 120, 130] }, brigandine: { f: 'cloth', c: [110, 24, 36], pat: 'rivets', t: BRASS }, cuirass: { f: 'plate', c: [170, 174, 188], t: BRASS }, coatplates: { f: 'cloth', c: [60, 60, 80], pat: 'rivets', t: STEEL, big: 1 },
    segmentata: { f: 'plate', c: [176, 176, 182], bands: 1, t: BRASS }, splint: { f: 'plate', c: [140, 144, 156], splints: 1, t: LEATH }, chilkapta: { f: 'cloth', c: [150, 40, 50], pat: 'nails', t: BRASS }, banded: { f: 'plate', c: [146, 150, 162], bands: 1, t: LEATH },
    fauld: { f: 'plate', c: [172, 176, 190], fauld: 1, t: GOLD }, chaharaina: { f: 'mail', c: [150, 154, 166], mirrors: 1, t: GOLD }, mirror: { f: 'plate', c: [196, 200, 214], mirrors: 1, t: GOLD }, fieldplate: { f: 'plate', c: [150, 154, 168], pauld: 1, fauld: 1, t: DSTEEL },
    fullplate: { f: 'plate', c: [172, 176, 192], pauld: 1, fauld: 1, t: GOLD }, milanese: { f: 'plate', c: [196, 200, 214], pauld: 1, fauld: 1, t: [200, 200, 210] }, gothic: { f: 'plate', c: [176, 180, 196], pauld: 1, fauld: 1, flute: 1, t: GOLD }, maximilian: { f: 'plate', c: [164, 168, 186], pauld: 1, fauld: 1, flute: 2, t: GOLD },
    // helms: h shape
    skullcap: { h: 'dome', c: IRON }, coif: { h: 'coif', c: [150, 154, 166] }, kettlehat: { h: 'kettle', c: [140, 144, 156] }, nasalhelm: { h: 'nasal', c: [150, 154, 166] }, galea: { h: 'galea', c: [196, 160, 90], crest: [176, 26, 30] }, spangenhelm: { h: 'spangen', c: [140, 144, 156], t: BRONZE },
    bonehelm: { h: 'bone', c: BONE }, barbute: { h: 'barbute', c: [170, 174, 188] }, circlet: { h: 'circlet', c: GOLD }, hornedhelm: { h: 'horned', c: [130, 134, 146] }, sallet: { h: 'sallet', c: [160, 164, 178] }, turbanhelm: { h: 'turban', c: [170, 174, 188], t: GOLD },
    morion: { h: 'morion', c: [176, 180, 194], t: BRASS }, kabuto: { h: 'kabuto', c: [36, 30, 34], t: GOLD }, bascinet: { h: 'bascinet', c: [166, 170, 184] }, greathelm: { h: 'great', c: [150, 154, 166], t: BRASS }, armet: { h: 'armet', c: [176, 180, 196] }, closehelm: { h: 'close', c: [150, 154, 172], t: GOLD },
    // gloves: g style
    wraps: { g: 'wraps', c: LINEN }, heavygloves: { g: 'glove', c: [86, 60, 40], cuff: 1 }, bracers: { g: 'bracer', c: LEATH }, vambraces: { g: 'bracer', c: [150, 154, 166], metal: 1 }, silkgloves: { g: 'long', c: [40, 26, 46] }, chainmitts: { g: 'mitt', c: [150, 154, 166], rings: 1 },
    lobster: { g: 'gaunt', c: [160, 164, 178], seg: 1 }, kote: { g: 'long', c: [36, 30, 34], plates: 1 }, hourglass: { g: 'gaunt', c: [170, 174, 188], flare: 1 }, plategaunt: { g: 'gaunt', c: [176, 180, 196], seg: 1, flare: 1 },
    // boots: b style
    sandals: { b: 'sandal', c: LEATH }, heavyboots: { b: 'boot', c: [74, 50, 34], h: 0.22 }, caligae: { b: 'sandal', c: [90, 60, 36], studs: 1 }, softboots: { b: 'boot', c: [44, 36, 40], h: 0.18 }, ridingboots: { b: 'boot', c: [36, 26, 22], h: 0.32 },
    furboots: { b: 'boot', c: [110, 80, 54], h: 0.22, fur: 1 }, poulaines: { b: 'boot', c: [90, 24, 40], h: 0.14, toe: 1 }, chainboots: { b: 'boot', c: [150, 154, 166], h: 0.26, rings: 1 }, greaves: { b: 'greave', c: [166, 170, 184] }, sabatons: { b: 'sabaton', c: [170, 174, 188], h: 0.12 },
    // belts: w style
    ropebelt: { w: 'rope', c: [170, 146, 100] }, leatherbelt: { w: 'belt', c: LEATH, buckle: IRON }, sash: { w: 'sash', c: [140, 20, 40] }, baldric: { w: 'belt', c: [60, 40, 28], buckle: BRASS, frog: 1 }, cingulum: { w: 'belt', c: [80, 50, 30], buckle: BRONZE, apron: 1 },
    studdedbelt: { w: 'belt', c: [50, 34, 26], buckle: STEEL, studs: 1 }, heavybelt: { w: 'belt', c: [70, 46, 30], buckle: IRON, wide: 1, pouch: 1 }, girdle: { w: 'belt', c: [150, 154, 166], buckle: STEEL, rings: 1 }, warbelt: { w: 'belt', c: [40, 30, 24], buckle: STEEL, wide: 1, pouch: 2 }, platebelt: { w: 'belt', c: [170, 174, 188], buckle: GOLD, plates: 1 },
    // shields: s shape
    targe: { s: 'round', c: [80, 54, 34], r: 0.2, studs: 1, boss: STEEL }, parma: { s: 'round', c: [150, 30, 30], r: 0.19, boss: BRONZE }, roundshield: { s: 'round', c: [110, 80, 52], r: 0.24, planks: 1, boss: IRON, paint: [40, 60, 110] }, scutum: { s: 'scutum', c: [150, 26, 30] },
    heater: { s: 'heater', c: [40, 60, 120], t: [220, 200, 120] }, dhal: { s: 'round', c: [60, 40, 30], r: 0.2, bosses: 4, boss: BRASS }, towershield: { s: 'tower', c: [90, 70, 50], t: IRON }, pavise: { s: 'pavise', c: [120, 24, 30], t: [230, 200, 120] }, buckler: { s: 'round', c: [96, 98, 110], r: 0.12, boss: STEEL, metal: 1 }, kite: { s: 'kite', c: [120, 40, 36], t: GOLD },
    // cloaks
    cape: { k: 'cape', c: [110, 20, 36], t: GOLD }, oilskin: { k: 'cloak', c: [60, 64, 52], sheen: 1 }, mantle: { k: 'cloak', c: [70, 20, 60], fur: [220, 214, 200] }, surcoat: { k: 'surcoat', c: [200, 190, 160], t: [150, 20, 30] }, wolfcloak: { k: 'cloak', c: [110, 106, 100], fur: [150, 146, 140] },
    // rings and necklaces
    ironband: { r: 'band', c: IRON }, copperband: { r: 'band', c: [200, 110, 70] }, bonering: { r: 'band', c: BONE, thick: 1 }, silverring: { r: 'band', c: [220, 224, 232] }, signet: { r: 'signet', c: GOLD }, blackring: { r: 'band', c: [36, 34, 40], thick: 1 },
    garnetring: { r: 'gem', c: GOLD, gem: [170, 20, 40] }, thumbring: { r: 'thumb', c: [220, 214, 190] }, goldring: { r: 'band', c: [236, 196, 80] }, jadering: { r: 'band', c: [70, 170, 110], thick: 1, stone: 1 },
    toothcord: { n: 'teeth', c: [150, 120, 80] }, beads: { n: 'beads', c: [130, 40, 40] }, choker: { n: 'choker', c: [20, 14, 20], gem: [200, 30, 60] }, silverchain: { n: 'chain', c: [220, 224, 232], gem: [120, 160, 230] }, bonefetish: { n: 'fetish', c: BONE },
    torc: { n: 'torc', c: [120, 120, 130] }, reliquary: { n: 'chain', c: GOLD, box: 1 }, goldchain: { n: 'chain', c: [236, 196, 80], gem: [220, 40, 50] } };

  // ------------------------------------------------------------------ on the floor
  function Kit() { return COY.itemKit; }
  function MT(c, s, g, o) { return R3.M(c, s === undefined ? 0.85 : s, g === undefined ? 34 : g, o); }
  function cl(c) { return R3.M(c, 0.06, 5, { n: 0.45 }); }
  var TEX = {
    quilt: function (a, v, o) { var q = abs(((a * 3 + v * 9) % 1) - 0.5) < 0.06 || abs(((a * 3 - v * 9 + 40) % 1) - 0.5) < 0.06; mul(o, q ? 0.7 : 0.92 + 0.12 * N2(a * 6, v * 9, 3)); },
    strips: function (a, v, o) { if (v < 0.3 && ((a * 12) % 1) < 0.12) mul(o, 0.6); mul(o, 0.9 + 0.1 * sin(a * 40)); },
    rings: function (a, v, o) { var r = 0.62 + 0.55 * abs(sin(a * 30 + ((v * 60) | 0) * 1.6) * sin(v * 188)); mul(o, r); },
    scales: function (a, v, o) { var row = (v * 18) | 0, x = ((a / PI2 * 26) + (row % 2) * 0.5) % 1, y = (v * 18) % 1, d = Math.hypot(x - 0.5, y * 0.9); mul(o, d > 0.5 ? 0.55 : 0.8 + 0.5 * (1 - y)); },
    hex: function (a, v, o) { var x = (a / PI2 * 14) % 1, row = (v * 12) | 0, y = (v * 12) % 1, xx = (x + (row % 2) * 0.5) % 1; if (abs(xx - 0.5) > 0.42 || y < 0.08) mul(o, 0.5); else mul(o, 0.85 + 0.3 * (1 - y)); },
    lam: function (a, v, o) { var x = (a / PI2 * 40) % 1, y = (v * 10) % 1; if (x < 0.1) mul(o, 0.55); else mul(o, 0.78 + 0.4 * y); },
    studs: function (a, v, o) { var x = (a / PI2 * 24) % 1, y = (v * 14) % 1; if (Math.hypot(x - 0.5, y - 0.5) < 0.2) { set(o, [200, 204, 214]); o.s = 0.9; o.g = 40; } else mul(o, 0.85 + 0.2 * N2(a * 4, v * 7, 2)); },
    rivets: function (a, v, o) { var x = (a / PI2 * 20) % 1, y = (v * 9) % 1; if (Math.hypot(x - 0.5, y - 0.3) < 0.14) { set(o, [214, 186, 110]); o.s = 0.9; o.g = 40; } else { mul(o, 0.86 + 0.18 * sin(a * 2)); if (y > 0.92) mul(o, 0.7); } },
    nails: function (a, v, o) { var x = (a / PI2 * 40) % 1, y = (v * 26) % 1; if (Math.hypot(x - 0.5, y - 0.5) < 0.22) { set(o, [226, 196, 110]); o.s = 0.9; o.g = 40; } },
    plates: function (a, v, o) { var y = (v * 6) % 1; if (y < 0.08) mul(o, 0.6); else mul(o, 0.85 + 0.25 * y); },
    moulded: function (a, v, o) { mul(o, 0.8 + 0.35 * abs(cos(a)) * (0.6 + 0.4 * sin(v * 6))); if (abs(v - 0.62) < 0.02) mul(o, 0.6); },
    plain: function (a, v, o) { mul(o, 0.88 + 0.16 * N2(a * 5, v * 8, 7)); },
    bands: function (a, v, o) { var y = (v * 9) % 1; mul(o, 0.66 + 0.5 * y); if (y < 0.1) mul(o, 0.5); },
    splints: function (a, v, o) { var x = (a / PI2 * 22) % 1; mul(o, x < 0.12 ? 0.5 : 0.8 + 0.4 * abs(sin(x * PI))); },
    flute: function (a, v, o) { mul(o, 0.72 + 0.5 * abs(sin(a * 14))); },
    plate: function (a, v, o) { mul(o, 0.78 + 0.32 * (0.5 + 0.5 * sin(a))); }
  };
  /* lacquered lames laced in rows: the cord shows as coloured bands and stitches */
  D.ARMS.TEX = TEX;   /* v0.28: the arcanum adds its own weaves */
  function laced(lace) { return function (a, v, o) { var x = (a / PI2 * 36) % 1, y = (v * 9) % 1; if (y < 0.16 || (y > 0.5 && y < 0.58 && x < 0.3)) { set(o, lace); o.s = 0.1; o.g = 6; return; } if (x < 0.08) mul(o, 0.55); else mul(o, 0.8 + 0.35 * y); }; }
  function ringsOn(under) { return function (a, v, o) { var x = (a / PI2 * 40) % 1, y = (v * 30) % 1, d = Math.hypot(x - 0.5, y - 0.5); if (abs(d - 0.3) < 0.13) { mul(o, 0.8 + 0.4 * (0.5 - y)); return; } set(o, under); o.s = 0.25; o.g = 12; mul(o, 0.8 + 0.2 * N2(a * 5, v * 9, 3)); }; }
  /* a flat disc facing any way */
  function odisc(b, cam, c, r, mat, n) { var nn = m.norm(n), u = m.norm(m.cross(nn, abs(nn[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = m.cross(nn, u), i; for (i = 0; i < 16; i++) { var a0 = i / 16 * PI2, a1 = (i + 1) / 16 * PI2; R3.tri(b, cam, c, m.add(m.add(c, u, cos(a0) * r), v, sin(a0) * r), m.add(m.add(c, u, cos(a1) * r), v, sin(a1) * r), mat); } }
  function garment(b, f, S) { var K = Kit().K, c = cl(S.c), tex = TEX[S.pat] || TEX.plain, tr = S.t ? (S.t[0] > 180 && S.t[1] > 140 ? MT(S.t, 0.9, 34) : cl(S.t)) : null;
    if (S.f === 'leather' || S.pat === 'studs' || S.pat === 'rivets' || S.pat === 'nails') c = R3.M(S.c, 0.3, 14, { n: 0.3 });
    K.mound(b, f, [0, 0, 0], 0.24, 0.085, 0.2, c, tex, 4);
    K.tube(b, f, [[[-0.17, 0.05, -0.12], 0.055], [[-0.27, 0.035, -0.04], 0.05], [[-0.31, 0.03, 0.06], 0.045]], c, tex, { seg: 8 });
    K.tube(b, f, [[[0.17, 0.05, -0.12], 0.055], [[0.27, 0.035, -0.04], 0.05], [[0.3, 0.03, 0.07], 0.045]], c, tex, { seg: 8 });
    if (tr) { K.tube(b, f, [[[-0.1, 0.075, -0.17], 0.018], [[0, 0.085, -0.13], 0.018], [[0.1, 0.075, -0.17], 0.018]], tr, null, { seg: 6 }); K.tube(b, f, [[[-0.2, 0.03, 0.17], 0.014], [[0, 0.04, 0.2], 0.014], [[0.2, 0.03, 0.17], 0.014]], tr, null, { seg: 6 }); }
    if (S.pat === 'strips') for (var i = 0; i < 7; i++) Kit().bx(b, f, -0.21 + i * 0.06, 0.0, 0.17, -0.17 + i * 0.06, 0.02, 0.3, cl(mix(S.c, [255, 255, 255], 0.1))); }
  function shell(b, f, S) { var K = Kit().K, mt = MT(S.c, S.f === 'jp' ? 0.7 : 0.9, S.f === 'jp' ? 40 : 38), tr = S.t ? MT(S.t, 0.9, 34) : null, i;
    var tex = S.f === 'mail' ? (S.under ? ringsOn(S.under) : TEX.rings) : S.f === 'scale' ? (S.hex ? TEX.hex : TEX.scales) : S.f === 'jp' ? laced(S.lace || LAQ) : S.f === 'lam' ? laced(S.lace || LAQ) : S.bands ? TEX.bands : S.splints ? TEX.splints : S.flute ? TEX.flute : TEX.plate;
    if (S.cover) { mt = cl(S.cover); tex = TEX.quilt; }
    Kit().cuirass(b, f, mt, tr || mt, tex);
    var skirt = S.long ? 0.2 : S.short ? 0.06 : 0.12; if (S.f === 'mail' || S.f === 'scale' || S.f === 'lam') K.lathe(b, f, 0, 0, [[-skirt, 0.21], [-skirt * 0.5, 0.19], [0.02, 0.168]], mt, tex, { seg: 14 });
    if (S.f === 'jp') { for (i = 0; i < 5; i++) { var an = -1.2 + i * 0.6; Kit().bx(b, f, cos(an) * 0.16 - 0.05, -0.16, sin(an) * 0.16 - 0.02, cos(an) * 0.16 + 0.05, 0.02, sin(an) * 0.16 + 0.02, mt); for (var j = 0; j < 3; j++) Kit().bx(b, f, cos(an) * 0.16 - 0.05, -0.14 + j * 0.055, sin(an) * 0.16 + 0.021, cos(an) * 0.16 + 0.05, -0.132 + j * 0.055, sin(an) * 0.16 + 0.026, cl(S.lace)); } if (S.big) for (var sd = -1; sd <= 1; sd += 2) Kit().bx(b, f, sd * 0.2 - 0.06, 0.22, -0.08, sd * 0.2 + 0.06, 0.42, -0.04, mt); }
    if (S.f === 'lam') for (i = 0; i < 6; i++) K.lathe(b, f, 0, 0, [[0.04 + i * 0.065, 0.19 + (i === 3 ? 0.012 : 0)], [0.045 + i * 0.065, 0.19 + (i === 3 ? 0.012 : 0)]], cl(S.lace), null, { seg: 14 });
    if (S.pauld) for (var p2 = -1; p2 <= 1; p2 += 2) Kit().ball(b, f, [p2 * 0.2, 0.39, 0], 0.08, 0.06, 0.09, mt);
    if (S.fauld) for (i = 0; i < 3; i++) K.lathe(b, f, 0, 0, [[-0.05 - i * 0.05, 0.19 + i * 0.012], [-0.012 - i * 0.05, 0.178 + i * 0.012]], mt, null, { seg: 14 });
    if (S.mirrors) { odisc(b, f, [0, 0.24, 0.196], 0.078, tr || mt, [0, 0, 1]); odisc(b, f, [0, 0.24, 0.202], 0.064, MT([236, 240, 250], 0.98, 80, { e: 0.08 }), [0, 0, 1]); if (S.f === 'mail') for (var mi = -1; mi <= 1; mi += 2) { odisc(b, f, [mi * 0.17, 0.24, 0.115], 0.056, tr || mt, [mi * 0.8, 0, 0.6]); odisc(b, f, [mi * 0.175, 0.24, 0.12], 0.045, MT([230, 234, 244], 0.98, 70), [mi * 0.8, 0, 0.6]); } }
    if (S.plates) for (i = 0; i < 4; i++) Kit().bx(b, f, -0.1 + i * 0.05, 0.08, 0.16, -0.065 + i * 0.05, 0.3, 0.19, MT([176, 180, 194], 0.9, 38));
    if (S.roman) Kit().bx(b, f, -0.18, 0.36, -0.02, 0.18, 0.38, 0.02, tr || mt); }
  function helm(b, f, S) { var K = Kit().K, mt = S.h === 'bone' ? R3.M(BONE, 0.3, 14) : S.h === 'kabuto' ? MT(S.c, 0.75, 40) : MT(S.c), tr = S.t ? MT(S.t, 0.9, 34) : mt, dk = R3.M([10, 8, 10], 0, 1), i, dome = [[0, 0.15], [0.02, 0.152], [0.12, 0.14], [0.19, 0.1], [0.23, 0.04], [0.24, 0.004]];
    switch (S.h) {
      case 'dome': K.lathe(b, f, 0, 0, [[0.02, 0.14], [0.08, 0.135], [0.13, 0.1], [0.16, 0.05], [0.17, 0.004]], mt, TEX.plain, { seg: 14 }); K.lathe(b, f, 0, 0, [[0.015, 0.142], [0.03, 0.142]], R3.M(DLEATH, 0.2, 10), null, { seg: 14 }); break;
      case 'coif': K.lathe(b, f, 0, 0, [[-0.06, 0.2], [0.0, 0.17], [0.1, 0.15], [0.18, 0.1], [0.22, 0.004]], mt, TEX.rings, { seg: 16 }); K.lathe(b, f, 0.0, 0.1, [[0.02, 0.06], [0.1, 0.05]], dk, null, { seg: 10 }); break;
      case 'kettle': K.lathe(b, f, 0, 0, [[0, 0.28], [0.012, 0.28], [0.03, 0.15], [0.12, 0.14], [0.2, 0.09], [0.24, 0.004]], mt, function (a, v, o) { mul(o, 0.8 + 0.3 * sin(a)); if (abs(v - 0.2) < 0.03) mul(o, 0.7); }, { seg: 18 }); break;
      case 'nasal': case 'spangen': K.lathe(b, f, 0, 0, [[0, 0.15], [0.03, 0.152], [0.12, 0.13], [0.24, 0.06], [0.3, 0.004]], mt, S.h === 'spangen' ? function (a, v, o) { if (abs(sin(a * 2)) > 0.96 || v < 0.12) { set(o, S.t); o.s = 0.9; } } : TEX.plain, { seg: 16 }); Kit().bx(b, f, -0.016, -0.07, 0.14, 0.016, 0.04, 0.16, S.h === 'spangen' ? tr : mt); break;
      case 'galea': K.lathe(b, f, 0, 0, dome, mt, TEX.plain, { seg: 16 }); for (i = -1; i <= 1; i += 2) R3.sheet(b, f, [i * 0.14, 0.03, 0.02], [i * 0.14, 0.03, 0.12], [i * 0.1, -0.12, 0.1], [i * 0.12, -0.1, 0.0], mt, null); K.lathe(b, f, 0, -0.02, [[0.01, 0.16], [0.02, 0.2]], mt, null, { seg: 14, sz: 0.6 }); Kit().bx(b, f, -0.015, 0.22, -0.14, 0.015, 0.33, 0.14, Kit().cloth(S.crest)); break;
      case 'bone': K.lathe(b, f, 0, 0, dome, mt, function (a, v, o) { if (sin(a) > 0.5 && v > 0.25 && v < 0.5 && abs(abs(cos(a)) - 0.3) < 0.18) { set(o, [12, 8, 8]); } else mul(o, 0.8 + 0.3 * N2(a * 3, v * 6, 4)); }, { seg: 16 }); for (i = -1; i <= 1; i += 2) K.tube(b, f, [[[i * 0.12, 0.16, 0], 0.03], [[i * 0.22, 0.22, -0.04], 0.022], [[i * 0.26, 0.32, -0.08], 0.004]], mt, null, { seg: 6 }); break;
      case 'horned': K.lathe(b, f, 0, 0, dome, mt, TEX.plain, { seg: 16 }); for (i = -1; i <= 1; i += 2) K.tube(b, f, [[[i * 0.13, 0.14, 0], 0.04], [[i * 0.26, 0.2, -0.02], 0.028], [[i * 0.32, 0.34, -0.06], 0.004]], R3.M([220, 208, 176], 0.4, 16), null, { seg: 8 }); K.lathe(b, f, 0, 0, [[0.02, 0.155], [0.04, 0.155]], tr, null, { seg: 14 }); break;
      case 'barbute': K.lathe(b, f, -0.12, 0, [[0, 0.13], [0.14, 0.15], [0.26, 0.12], [0.32, 0.06], [0.34, 0.004]], mt, function (a, v, o) { if (sin(a) > 0.86 && v < 0.62 && v > 0.1) { set(o, [12, 10, 12]); return; } if (abs(cos(a)) < 0.12 && sin(a) > 0.6 && v > 0.45 && v < 0.62) { set(o, [12, 10, 12]); return; } mul(o, 0.8 + 0.3 * sin(a)); }, { seg: 18 }); break;
      case 'sallet': K.lathe(b, f, 0, 0, dome, mt, function (a, v, o) { if (sin(a) > 0.7 && abs(v - 0.42) < 0.03) set(o, [12, 10, 12]); else mul(o, 0.8 + 0.3 * sin(a)); }, { seg: 16 }); R3.sheet(b, f, [-0.13, 0.04, -0.08], [0.13, 0.04, -0.08], [0.1, 0.0, -0.3], [-0.1, 0.0, -0.3], mt, null); break;
      case 'turban': K.lathe(b, f, 0, 0, [[0, 0.16], [0.1, 0.15], [0.22, 0.09], [0.3, 0.03], [0.36, 0.004]], mt, function (a, v, o) { mul(o, 0.72 + 0.5 * abs(sin(a * 9))); if (abs(v - 0.15) < 0.03) { set(o, GOLD); o.s = 0.9; } }, { seg: 18 }); K.lathe(b, f, 0, 0, [[-0.08, 0.19], [0.02, 0.16]], mt, TEX.rings, { seg: 16 }); break;
      case 'morion': K.lathe(b, f, 0, 0, [[0, 0.22], [0.02, 0.2], [0.04, 0.14], [0.14, 0.13], [0.2, 0.08], [0.22, 0.004]], mt, null, { seg: 16, sz: 0.8 }); R3.sheet(b, f, [0, 0.1, -0.14], [0, 0.32, -0.04], [0, 0.32, 0.04], [0, 0.1, 0.14], mt, function (a, v, o) { if (abs(a - 0.5) > 0.5 - abs(sin(v * PI)) * 0.5) return false; }); Kit().sp(b, f, [0.15, 0.03, 0], 0.012, tr); break;
      case 'kabuto': K.lathe(b, f, 0, 0, [[0.04, 0.15], [0.12, 0.14], [0.19, 0.1], [0.23, 0.05], [0.24, 0.004]], mt, function (a, v, o) { if (abs(sin(a * 8)) > 0.95) { set(o, S.t); o.s = 0.9; } }, { seg: 18 }); K.lathe(b, f, 0, 0, [[-0.1, 0.27], [-0.05, 0.22], [0.04, 0.16]], mt, TEX.lam, { seg: 18 }); for (i = -1; i <= 1; i += 2) K.tube(b, f, [[[i * 0.03, 0.12, 0.13], 0.012], [[i * 0.12, 0.28, 0.16], 0.01], [[i * 0.2, 0.42, 0.12], 0.003]], tr, null, { seg: 6 }); break;
      case 'bascinet': K.lathe(b, f, 0, 0, [[0, 0.15], [0.12, 0.14], [0.24, 0.08], [0.34, 0.004]], mt, null, { seg: 16 }); K.tube(b, f, [[[0, 0.06, 0.1], 0.12], [[0, 0.06, 0.2], 0.07], [[0, 0.06, 0.3], 0.01]], mt, function (a, v, o) { if (abs(v - 0.55) < 0.06) set(o, [12, 10, 12]); }, { seg: 10 }); K.lathe(b, f, 0, 0, [[-0.08, 0.2], [0.02, 0.16]], mt, TEX.rings, { seg: 16 }); break;
      case 'great': K.lathe(b, f, 0, 0, [[0, 0.15], [0.26, 0.15], [0.3, 0.13], [0.31, 0.004]], mt, function (a, v, o) { if (sin(a) > 0.5 && abs(v - 0.62) < 0.035 && abs(cos(a)) > 0.06) { set(o, [12, 10, 12]); return; } if (sin(a) > 0.5 && abs(cos(a)) < 0.04) { set(o, S.t); o.s = 0.9; } mul(o, 0.8 + 0.3 * sin(a)); }, { seg: 18 }); for (i = 0; i < 6; i++) Kit().sp(b, f, [cos(-0.6 + i * 0.24) * 0.152, 0.12, sin(-0.6 + i * 0.24) * 0.152], 0.008, R3.M([10, 8, 10], 0, 1)); break;
      case 'armet': case 'close': K.lathe(b, f, 0, 0, [[0, 0.13], [0.06, 0.15], [0.18, 0.15], [0.28, 0.1], [0.32, 0.004]], mt, function (a, v, o) { if (sin(a) > 0.6 && abs(v - 0.52) < 0.03) { set(o, [12, 10, 12]); return; } if (sin(a) > 0.3 && v < 0.5 && abs(((v * 18) % 1) - 0.5) < 0.08) mul(o, 0.6); if (abs(cos(a)) < 0.03) mul(o, 1.3); mul(o, 0.8 + 0.3 * sin(a)); }, { seg: 18 }); if (S.h === 'close') K.lathe(b, f, 0, 0, [[0.28, 0.02], [0.4, 0.006]], tr, null, { seg: 6 }); break;
      case 'circlet': for (i = 0; i < 22; i++) { var an = i / 22 * PI2; Kit().sp(b, f, [cos(an) * 0.12, 0.02, sin(an) * 0.12], 0.012, mt); } Kit().sp(b, f, [0, 0.04, 0.12], 0.024, Kit().glass([180, 30, 60])); break;
      default: K.lathe(b, f, 0, 0, dome, mt, null, { seg: 14 }); } }
  function glove(b, f, S) { var K = Kit().K, c = S.metal || S.g === 'gaunt' || S.rings ? MT(S.c) : S.g === 'wraps' || S.g === 'long' ? Kit().cloth(S.c) : R3.M(S.c, 0.3, 12, { n: 0.3 }), tex = S.rings ? TEX.rings : S.seg ? TEX.bands : S.plates ? TEX.lam : null;
    Kit().pair(b, f, function (b2, f2, x, z) { var cuffL = S.g === 'long' ? 0.24 : S.g === 'bracer' ? 0.16 : 0.12, flare = S.flare ? 0.075 : S.cuff ? 0.065 : 0.052;
      K.tube(b2, f2, [[[x, 0.04, z - cuffL], flare], [[x, 0.04, z - 0.04], 0.045], [[x, 0.035, z + 0.02], 0.042]], c, tex, { seg: 8 });
      if (S.g !== 'bracer') { K.tube(b2, f2, [[[x, 0.035, z + 0.02], 0.044], [[x, 0.03, z + 0.09], 0.046]], c, S.seg ? TEX.bands : tex, { seg: 8 }); for (var q = -1; q <= 1; q++) K.tube(b2, f2, [[[x + q * 0.026, 0.03, z + 0.09], 0.014], [[x + q * 0.03, 0.026, z + 0.16], 0.011]], c, S.seg ? TEX.bands : null, { seg: 6 }); K.tube(b2, f2, [[[x + 0.045, 0.03, z + 0.04], 0.013], [[x + 0.075, 0.026, z + 0.1], 0.01]], c, null, { seg: 6 }); }
      if (S.g === 'wraps') for (var w = 0; w < 6; w++) K.tube(b2, f2, [[[x, 0.04, z - 0.08 + w * 0.035], 0.05], [[x, 0.04, z - 0.07 + w * 0.035], 0.05]], Kit().cloth(mix(S.c, [0, 0, 0], 0.12)), null, { seg: 8 });
      if (S.g === 'bracer') for (var l = 0; l < 3; l++) Kit().sp(b2, f2, [x + 0.05, 0.05, z - 0.12 + l * 0.05], 0.009, MT(STEEL)); }); }
  function boot(b, f, S) { var K = Kit().K, metal = S.b === 'greave' || S.b === 'sabaton' || S.rings, c = metal ? MT(S.c) : R3.M(S.c, 0.3, 14, { n: 0.3 }), tex = S.rings ? TEX.rings : S.b === 'sabaton' ? TEX.bands : null, sole = R3.M([30, 22, 18], 0.2, 8);
    Kit().pair(b, f, function (b2, f2, x, z) { var ht = S.h || 0.2;
      if (S.b === 'sandal') { Kit().bx(b2, f2, x - 0.05, 0, z - 0.05, x + 0.05, 0.014, z + 0.17, c); for (var s = 0; s < 4; s++) K.tube(b2, f2, [[[x - 0.05, 0.014, z + s * 0.04], 0.006], [[x, 0.04, z + s * 0.04 + 0.01], 0.006], [[x + 0.05, 0.014, z + s * 0.04], 0.006]], c, null, { seg: 5 }); K.lathe(b2, f2, x, z - 0.04, [[0.0, 0.04], [0.1, 0.045]], c, function (a, v, o) { if (((v * 6) % 1) > 0.5) return false; }, { seg: 8 }); if (S.studs) for (var t = 0; t < 4; t++) Kit().sp(b2, f2, [x - 0.03 + (t % 2) * 0.06, 0.0, z + (t >> 1) * 0.1], 0.008, MT(IRON)); return; }
      if (S.b === 'greave') { K.lathe(b2, f2, x, z, [[0.02, 0.05], [0.14, 0.06], [0.26, 0.055]], c, function (a, v, o) { if (sin(a) < -0.6) return false; mul(o, 0.75 + 0.4 * sin(a)); }, { seg: 10 }); return; }
      K.lathe(b2, f2, x, z, [[0, 0.055], [ht * 0.8, 0.05], [ht, S.fur ? 0.07 : 0.058]], c, tex, { seg: 10 }); Kit().ball(b2, f2, [x, 0.04, z + 0.08 + (S.toe ? 0.04 : 0)], 0.05, 0.04, S.toe ? 0.13 : 0.09, c, tex);
      if (S.toe) K.tube(b2, f2, [[[x, 0.03, z + 0.18], 0.02], [[x, 0.04, z + 0.27], 0.003]], c, null, { seg: 6 });
      Kit().bx(b2, f2, x - 0.055, 0, z - 0.05, x + 0.055, 0.012, z + (S.toe ? 0.2 : 0.16), sole);
      if (S.fur) for (var u = 0; u < 8; u++) Kit().sp(b2, f2, [x + cos(u / 8 * PI2) * 0.06, ht, z + sin(u / 8 * PI2) * 0.06], 0.026, Kit().cloth([200, 186, 160], 0.7));
      if (S.b === 'sabaton') K.tube(b2, f2, [[[x, 0.035, z + 0.12], 0.04], [[x, 0.03, z + 0.2], 0.026], [[x, 0.025, z + 0.27], 0.004]], c, TEX.bands, { seg: 8 }); }); }
  function belt(b, f, S) { var K = Kit().K, c = S.w === 'rope' ? R3.M(S.c, 0.05, 4, { n: 0.5 }) : S.w === 'sash' ? Kit().cloth(S.c) : S.rings ? MT(S.c) : R3.M(S.c, 0.3, 12, { n: 0.3 }), pts = [], i, n = 20, wd = S.wide ? 0.03 : S.w === 'sash' ? 0.034 : 0.02;
    for (i = 0; i <= n; i++) { var an = i / n * PI2 * 0.92 + 0.3; pts.push([[cos(an) * 0.2, 0.012 + (S.w === 'rope' ? 0.004 * sin(i * 3) : 0), sin(an) * 0.14], wd]); }
    K.tube(b, f, pts, c, S.w === 'rope' ? function (a, v, o) { mul(o, 0.7 + 0.4 * abs(sin(a * 2 + v * 120))); } : S.rings ? TEX.rings : S.studs ? function (a, v, o) { if (sin(a) > 0.6 && ((v * 40) % 1) < 0.25) { set(o, [200, 204, 214]); o.s = 0.9; } } : S.plates ? function (a, v, o) { if (((v * 16) % 1) < 0.1) mul(o, 0.5); else mul(o, 0.8 + 0.3 * sin(a)); } : null, { seg: 6 });
    if (S.buckle) { var bm = MT(S.buckle, 0.9, 36); Kit().bx(b, f, 0.17, 0.0, -0.05, 0.24, 0.03, 0.05, bm); Kit().bx(b, f, 0.185, 0.03, -0.035, 0.225, 0.034, 0.035, R3.M([10, 8, 10], 0, 1)); }
    if (S.w === 'sash') { K.tube(b, f, [[[0.18, 0.02, 0.05], 0.03], [[0.24, 0.02, 0.2], 0.025], [[0.22, 0.02, 0.3], 0.03]], c, null, { seg: 6 }); }
    if (S.frog) K.tube(b, f, [[[-0.18, 0.01, 0.1], 0.02], [[-0.3, 0.01, 0.3], 0.02]], c, null, { seg: 6 });
    if (S.apron) for (i = 0; i < 4; i++) K.tube(b, f, [[[-0.06 + i * 0.04, 0.01, 0.14], 0.007], [[-0.06 + i * 0.04, 0.01, 0.32], 0.007]], c, function (a, v, o) { if (((v * 8) % 1) < 0.3) { set(o, BRONZE); o.s = 0.9; } }, { seg: 5 });
    for (i = 0; i < (S.pouch || 0); i++) Kit().ball(b, f, [-0.12 + i * 0.13, 0.05, -0.14], 0.06, 0.05, 0.04, R3.M(mix(S.c, [0, 0, 0], 0.2), 0.3, 12)); }
  function shield(b, f, S) { var K = Kit().K, wood = S.metal ? MT(S.c) : R3.M(S.c, 0.25, 12, { n: 0.4 }), tr = S.t ? MT(S.t, 0.9, 34) : MT(STEEL), i;
    if (S.s === 'round') { K.lathe(b, f, 0, 0, [[0, S.r], [0.02, S.r], [0.035, S.r * 0.6], [0.045, 0.05]], wood, function (a, v, o) { if (S.planks && ((a / PI2 * 7) % 1) < 0.05) mul(o, 0.6); if (S.paint && v > 0.2 && v < 0.75 && abs(sin(a * 2)) < 0.25) set(o, S.paint); if (S.studs && ((a / PI2 * 16) % 1) < 0.2 && abs(v - 0.45) < 0.06) { set(o, [190, 190, 200]); o.s = 0.9; } }, { seg: 20 }); K.lathe(b, f, 0, 0, [[0.0, S.r + 0.008], [0.022, S.r + 0.008]], tr, null, { seg: 20 }); var bm = MT(S.boss || STEEL); if (S.bosses) for (i = 0; i < 4; i++) Kit().sp(b, f, [cos(i * 1.57 + 0.78) * 0.07, 0.05, sin(i * 1.57 + 0.78) * 0.07], 0.024, bm); else K.lathe(b, f, 0, 0, [[0.04, 0.06], [0.07, 0.05], [0.09, 0.004]], bm, null, { seg: 12 }); return; }
    var pts = S.s === 'heater' ? [[-0.2, 0.22], [0.2, 0.22], [0.2, 0.02], [0.1, -0.16], [0, -0.24], [-0.1, -0.16], [-0.2, 0.02]] : S.s === 'kite' ? [[-0.18, 0.26], [0.18, 0.26], [0.2, 0.12], [0.12, -0.1], [0, -0.32], [-0.12, -0.1], [-0.2, 0.12]] : S.s === 'tower' ? [[-0.2, 0.34], [0.2, 0.34], [0.2, -0.34], [-0.2, -0.34]] : S.s === 'pavise' ? [[-0.17, 0.36], [0.17, 0.36], [0.2, -0.36], [-0.2, -0.36]] : [[-0.18, 0.3], [0.18, 0.3], [0.18, -0.3], [-0.18, -0.3]];
    K.extr(b, f, pts, 'y', 0.0, 0.035, tr, wood);   /* the face painted, the rim in iron */
    if (S.s === 'scutum') { Kit().sp(b, f, [0, 0.05, 0], 0.06, MT(BRONZE)); for (i = 0; i < 2; i++) Kit().bx(b, f, -0.15, 0.036, (i ? 0.16 : -0.18), 0.15, 0.04, (i ? 0.18 : -0.16), MT(BRONZE)); }
    else if (S.s === 'heater' || S.s === 'kite') { Kit().bx(b, f, -0.02, 0.036, -0.2, 0.02, 0.042, 0.22, tr); Kit().bx(b, f, -0.17, 0.036, 0.06, 0.17, 0.042, 0.1, tr); }
    else if (S.s === 'pavise') { Kit().bx(b, f, -0.05, 0.036, -0.34, 0.05, 0.06, 0.34, R3.M(mix(S.c, [0, 0, 0], 0.3), 0.3, 12)); Kit().bx(b, f, -0.2, 0.036, 0.1, 0.2, 0.044, 0.16, tr); }
    else { for (i = 0; i < 3; i++) Kit().bx(b, f, -0.2, 0.036, -0.25 + i * 0.25, 0.2, 0.042, -0.23 + i * 0.25, tr); Kit().sp(b, f, [0, 0.06, 0], 0.045, tr); } }
  function cloak(b, f, S) { var K = Kit().K, c = S.sheen ? R3.M(S.c, 0.55, 30, { n: 0.3 }) : Kit().cloth(S.c), sc = S.k === 'cape' ? 0.7 : 1, i; K.mound(b, f, [0, 0, 0], 0.3 * sc, 0.09, 0.22 * sc, c, function (a, v, o) { mul(o, 0.8 + 0.25 * sin(a * 7 + v * 3)); }, 6); Kit().ball(b, f, [-0.14 * sc, 0.1, -0.04], 0.1 * sc, 0.07, 0.09, c);
    if (S.fur) for (i = 0; i < 10; i++) Kit().sp(b, f, [-0.26 * sc + i * 0.055 * sc, 0.08, -0.16 * sc], 0.036, Kit().cloth(S.fur, 0.7));
    if (S.k === 'surcoat') { Kit().bx(b, f, -0.02, 0.09, -0.16, 0.02, 0.1, 0.16, Kit().cloth(S.t)); Kit().bx(b, f, -0.12, 0.09, -0.02, 0.12, 0.1, 0.02, Kit().cloth(S.t)); }
    if (S.t && S.k === 'cape') K.tube(b, f, [[[-0.2, 0.06, 0.15], 0.012], [[0, 0.07, 0.17], 0.012], [[0.2, 0.06, 0.15], 0.012]], MT(S.t, 0.9, 34), null, { seg: 6 });
    Kit().sp(b, f, [0.02, 0.1, 0.1], 0.022, MT(GOLD)); }
  function ringA(b, f, S) { var mt = S.c === BONE || S.stone ? R3.M(S.c, S.stone ? 0.7 : 0.3, S.stone ? 40 : 12) : MT(S.c, 0.92, 40), i, n = 24, rr = S.r === 'thumb' ? 0.075 : 0.085, th = S.thick || S.r === 'thumb' ? 0.026 : 0.019, pts = [];
    for (i = 0; i <= n; i++) { var a = i / n * PI2; pts.push([[cos(a) * rr, 0.03, sin(a) * rr * 0.9], th, S.r === 'thumb' ? th * 1.8 : th]); } Kit().K.tube(b, f, pts, mt, S.c === BONE ? null : function (a2, v, o) { mul(o, 0.75 + 0.45 * abs(sin(a2))); }, { seg: 8, open: 1 });
    if (S.r === 'signet') Kit().K.lathe(b, f, rr, 0, [[0.02, 0.04], [0.05, 0.042], [0.055, 0.03]], mt, function (a, v, o) { if (v > 0.8 && abs(sin(a * 3)) > 0.8) mul(o, 0.6); }, { seg: 10 });
    if (S.r === 'gem') { Kit().K.lathe(b, f, rr, 0, [[0.03, 0.026], [0.05, 0.03]], mt, null, { seg: 8 }); Kit().K.lathe(b, f, rr, 0, [[0.05, 0.032], [0.075, 0.03], [0.09, 0.004]], Kit().glass(S.gem), null, { seg: 6 }); } }
  function neck(b, f, S) { var mt = S.n === 'beads' || S.n === 'teeth' || S.n === 'choker' ? R3.M(S.c, 0.3, 14) : MT(S.c, 0.9, 38), i, n = 26;
    if (S.n === 'torc') { for (i = 0; i <= 22; i++) { var a = 0.3 + i / 22 * (PI2 - 0.6); Kit().sp(b, f, [cos(a) * 0.16, 0.025, sin(a) * 0.12 - 0.04], 0.026, mt); } Kit().sp(b, f, [cos(0.3) * 0.16, 0.025, sin(0.3) * 0.12 - 0.04], 0.04, mt); Kit().sp(b, f, [cos(-0.3) * 0.16, 0.025, sin(-0.3) * 0.12 - 0.04], 0.04, mt); return; }
    if (S.n === 'choker') { Kit().K.tube(b, f, (function () { var p = []; for (i = 0; i <= 18; i++) { var a = i / 18 * PI2; p.push([[cos(a) * 0.13, 0.02, sin(a) * 0.1], 0.018]); } return p; })(), R3.M(S.c, 0.4, 20), null, { seg: 6 }); Kit().sp(b, f, [0, 0.03, 0.12], 0.03, Kit().glass(S.gem)); return; }
    for (i = 0; i < n; i++) { var a2 = i / n * PI2; Kit().sp(b, f, [cos(a2) * 0.17, 0.015, sin(a2) * 0.11 - 0.06], S.n === 'beads' ? 0.022 : 0.012, S.n === 'beads' && i % 3 ? R3.M([60, 30, 20], 0.4, 16) : mt); if (S.n === 'teeth' && i % 2 === 0 && sin(a2) > -0.2) Kit().K.tube(b, f, [[[cos(a2) * 0.17, 0.015, sin(a2) * 0.11 - 0.06], 0.012], [[cos(a2) * 0.22, 0.012, sin(a2) * 0.16 - 0.04], 0.002]], R3.M(BONE, 0.3, 14), null, { seg: 5 }); }
    if (S.n === 'fetish') { Kit().K.tube(b, f, [[[0, 0.02, 0.05], 0.02], [[0, 0.02, 0.15], 0.012]], R3.M(BONE, 0.3, 14), null, { seg: 6 }); Kit().sp(b, f, [0, 0.03, 0.17], 0.035, R3.M(BONE, 0.3, 14)); Kit().sp(b, f, [0.012, 0.05, 0.18], 0.008, R3.M([10, 8, 8], 0, 1)); }
    if (S.box) Kit().bx(b, f, -0.04, 0.0, 0.04, 0.04, 0.05, 0.12, MT(GOLD));
    if (S.gem) { Kit().K.lathe(b, f, 0, 0.06, [[0, 0.02], [0.012, 0.06], [0.026, 0.06], [0.034, 0.04]], mt, null, { seg: 12 }); Kit().K.lathe(b, f, 0, 0.06, [[0.034, 0.036], [0.05, 0.026], [0.06, 0.004]], Kit().glass(S.gem), null, { seg: 6 }); } }

  /* the hook the item pictures call: anything of the armoury, and every weapon the forge knows */
  COY.artHook = function (it, h) { var k = it.k, d = D.ITEMS[k], S = A[k]; if (!d) return null;
    if (d.cls === 'weapon' && FG.SPEC[k]) { var ms = FG.measure(k) || { L: 0.9, off: 0.4 }, L = ms.L, sc = Math.min(1.9, 1.55 / L + 0.35), glow = k === 'shockbaton' ? [120, 200, 255] : null;
      return { sc: sc, w: 96, ht: 64, yaw: 0.5 + (h % 5) * 0.1, fn: function (b, f) { if (ms.bowish) { var flat = { k: f.k, t: function (p) { return f.t([p[0], -p[2] + 0.04, p[1]]); } }; R3.weapon2(b, flat, k, [0, 0, 0], [0, 0, -1], glow, [1, 0, 0]); } else R3.weapon2(b, f, k, [(ms.back || L * 0.4) - L / 2, 0.035, 0], [1, 0, 0], glow, [0, 1, 0]);   /* the whole thing centred, the hand where it falls */ } }; }
    if (!S) return null;
    if (d.cls === 'armor') { var sl = d.slot;
      if (sl === 'body') return { sc: 1.7, fn: function (b, f) { if (S.f === 'cloth' || S.f === 'leather') garment(b, f, S); else shell(b, f, S); } };
      if (sl === 'head') return { sc: 1.9, fn: function (b, f) { helm(b, f, S); } };
      if (sl === 'hands') return { sc: 1.8, fn: function (b, f) { glove(b, f, S); } };
      if (sl === 'feet') return { sc: 1.8, fn: function (b, f) { boot(b, f, S); } };
      if (sl === 'belt') return { sc: 1.9, fn: function (b, f) { belt(b, f, S); } };
      if (sl === 'shield') return { sc: S.s === 'tower' || S.s === 'pavise' ? 1.4 : 1.7, fn: function (b, f) { shield(b, f, S); } };
      if (sl === 'cloak') return { sc: 1.7, fn: function (b, f) { cloak(b, f, S); } }; }
    if (d.cls === 'ring' && d.plain) return { sc: 2.4, fn: function (b, f) { ringA(b, f, S); } };
    if (d.cls === 'amulet' && d.plain) return { sc: 2.0, fn: function (b, f) { neck(b, f, S); } };
    return null; };
  if (D.ITEM_SCALE) { var IS = D.ITEM_SCALE; IS.armor.belt = 0.55; ['bootknife', 'tanto', 'kris', 'stiletto', 'rondel', 'sai', 'kukri', 'sickle', 'bcleaver'].forEach(function (k) { IS.kinds[k] = 0.7; }); IS.kinds.targe = 0.75; IS.kinds.parma = 0.75; IS.kinds.towershield = 1.1; IS.kinds.pavise = 1.1; IS.kinds.circlet = 0.55; }

  // ------------------------------------------------------------------ small in the pack: the model itself, brought down, not a glyph
  var Art = COY.art, icon0 = Art && Art.icon, small = {};
  /* v0.27: every item's pack picture is its own model, cut to what is drawn (potions, scrolls and rings by the look they have in this run) */
  if (icon0) Art.icon = function (it, run) { var d = D.ITEMS[it.k]; if (!d || !COY.floorSprite) return icon0.apply(Art, arguments);
    var app = run && run.app && run.app[it.k], key = it.k + '|' + (app ? (app.n || '') + (app.col || '') : '') + (it.lit ? 'L' : ''), c = small[key]; if (c) return c; var src = null; try { src = COY.floorSprite(it, run); } catch (e) { src = null; } if (!src) return icon0.apply(Art, arguments);
    return (small[key] = Art.fitPic(src, 24, d.cls === 'weapon')); };
  /* a picture fitted to a little square: cut to what is drawn, and a long thing (a sword, a pike) laid along the diagonal so that it fills the square instead of being a hair across it */
  Art.fitPic = function (src, size, turn) { var G = COY.gfx, out = G.mk(size, size), x = out.getContext('2d'), w = src.width, h = src.height, d = src.raw, pts = [], i;
    if (!d) { try { d = src.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { d = null; } }
    if (d) for (i = 3; i < d.length; i += 4 * 2) if (d[i] > 40) { var q = (i - 3) / 4; pts.push(q % w, (q / w) | 0); }
    x.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in x) x.imageSmoothingQuality = 'high';
    if (pts.length < 20) { var k0 = Math.min(size / w, size / h) * 1.25; x.drawImage(src, size / 2 - w * k0 / 2, size / 2 + 1 - h * k0 / 2, w * k0, h * k0); return out; }
    var n = pts.length / 2, mx = 0, my = 0, cxx = 0, cyy = 0, cxy = 0; for (i = 0; i < pts.length; i += 2) { mx += pts[i]; my += pts[i + 1]; } mx /= n; my /= n;
    for (i = 0; i < pts.length; i += 2) { var dx = pts[i] - mx, dy = pts[i + 1] - my; cxx += dx * dx; cyy += dy * dy; cxy += dx * dy; }
    var th = 0.5 * Math.atan2(2 * cxy, cxx - cyy), tr = cxx + cyy, det = cxx * cyy - cxy * cxy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det)), l1 = tr / 2 + disc, l2 = Math.max(1e-6, tr / 2 - disc);
    var phi = turn !== false && l1 / l2 > 5 ? -Math.PI / 4 - th : 0, co = Math.cos(phi), si = Math.sin(phi), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    if (phi) { /* hilt or haft low, point high: the heavier end goes to the bottom left */ var s1 = 0; for (i = 0; i < pts.length; i += 2) { var u = (pts[i] - mx) * co - (pts[i + 1] - my) * si; s1 += u * u * u; } if (s1 > 0) phi += Math.PI; co = Math.cos(phi); si = Math.sin(phi); }
    for (i = 0; i < pts.length; i += 2) { var rx = pts[i] * co - pts[i + 1] * si, ry = pts[i] * si + pts[i + 1] * co; if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry; }
    x0 -= 1; y0 -= 1; x1 += 2; y1 += 2; var sc = Math.min((size - 2) / (x1 - x0), (size - 2) / (y1 - y0)); if (!phi) sc = Math.min(sc, size / 14);
    x.save(); x.shadowColor = phi ? 'rgba(235,220,185,0.5)' : 'rgba(0,0,0,0.85)'; x.shadowBlur = Math.max(1, size / (phi ? 20 : 16));   /* a long thin thing gets a faint pale rim, so that it reads on a dark row */ x.translate(size / 2, size / 2); x.scale(sc, sc); x.translate(-(x0 + x1) / 2, -(y0 + y1) / 2); x.rotate(phi); x.drawImage(src, 0, 0); x.restore(); return out; };

  // ------------------------------------------------------------------ worn
  /* body: [garb, top, legs, metal, a woman's cut, its colour] */
  var LL = D.LOOT_LOOK = D.LOOT_LOOK || {}, FAMG = { cloth: ['quilt', 8], leather: ['tunic', 8], mail: ['mail', 9], scale: ['scale', 9], lam: ['lamellar', 9], jp: ['lamellar', 5], plate: ['plate', 5] };
  Object.keys(A).forEach(function (k) { var S = A[k], d = D.ITEMS[k]; if (!d || d.cls !== 'armor' || d.slot !== 'body' || LL[k]) return; var fm = FAMG[S.f] || ['tunic', 8], L = { garb: fm[0], fit: fm[1] };
    if (S.f === 'cloth') { L.top = S.c.slice(); if (S.pat === 'rivets' || S.pat === 'nails') { L.garb = 'brig'; L.fit = 3; L.fitCol = mix(S.c, [0, 0, 0], 0.35); L.rivet = (S.t || BRASS).slice(); } else if (S.pat === 'strips' || S.pat === 'lam') L.garb = 'tunic'; }
    else if (S.f === 'leather') { L.top = S.c.slice(); if (S.pat === 'studs') { L.garb = 'brig'; L.rivet = STEEL.slice(); L.fit = 3; L.fitCol = S.c.slice(); } }
    else { L.metal = S.c.slice(); L.top = S.c.slice(); L.legs = mix(S.c, [40, 36, 40], 0.4); if (S.f === 'jp') { L.lace = (S.lace || LAQ).slice(); } if (S.f === 'lam') L.lace = (S.lace || LAQ).slice(); if (S.flute) L.flute = S.flute; if (S.bands) L.garb = 'lorica'; if (S.cover) { L.garb = 'quilt'; L.top = S.cover.slice(); L.fit = 8; } }
    LL[k] = L; });
  /* no two coats alike: where two would show the same metal or cloth, the later is tempered a shade, so each reads as itself */
  (function () { var seen = {}; Object.keys(LL).forEach(function (k) { var L = LL[k], c = L.metal || L.top; if (!c || !A[k]) return; var key = c.join(',') + '|' + L.fit, n = 0; while (seen[key] && n < 8) { n++; var s = (COY.hashStr(k + n) % 2 ? 1 : -1) * (10 + n * 6); c = [Math.max(0, Math.min(255, c[0] + s)), Math.max(0, Math.min(255, c[1] + s * 0.7)), Math.max(0, Math.min(255, c[2] - s * 0.4))].map(Math.round); key = c.join(',') + '|' + L.fit; } seen[key] = 1; if (L.metal) { L.metal = c; L.top = c; } else L.top = c; }); })();
  /* helms: the nearest hat the head knows, and a piece added: a brim, a nasal, a visor, a crest, horns, a neck guard */
  var HELM = { skullcap: ['cap', null, IRON], coif: ['hood', 'coif'], kettlehat: ['helm', 'brim'], nasalhelm: ['helm', 'nasal'], galea: ['galea'], spangenhelm: ['helm', 'nasal'], bonehelm: ['horned', null], barbute: ['helm', 'cheeks'], circlet: ['crown', 'circlet'], hornedhelm: ['horned'], sallet: ['helm', 'tail'],
    turbanhelm: ['helm', 'spike'], morion: ['helm', 'comb'], kabuto: ['helm', 'kabuto'], bascinet: ['helm', 'visor'], greathelm: ['helm', 'great'], armet: ['helm', 'visor'], closehelm: ['helm', 'visor'] };
  var lf0 = RA.lookFromCfg; RA.lookFromCfg = function (cfg, eq) { var P = lf0.apply(RA, arguments); if (!eq) return P; var it, S;
    if ((it = eq.head) && HELM[it.k]) { var H = HELM[it.k]; S = A[it.k]; P.hat = H[0]; P.helmX = H[1] || null; P.helmC = S && S.c; P.helmT = S && (S.t || S.crest); if (H[0] === 'cap') P.hatC = H[2]; if (it.k === 'coif') { P.hood = 0; P.hat = 'helm'; P.helmX = 'coif'; } if (it.k === 'circlet') { P.hat = null; } } else { P.helmX = null; }
    if ((it = eq.hands) && A[it.k]) { S = A[it.k]; P.gloves = S.metal || S.g === 'gaunt' || S.rings ? 2 : 1; P.gloveC = S.c; } else P.gloveC = null;
    if ((it = eq.feet) && A[it.k]) { S = A[it.k]; P.feet = S.b === 'sandal' ? 1 : (S.b === 'greave' || S.b === 'sabaton' || S.rings) ? 2 : 1; P.bootC = S.c; } else P.bootC = null;
    if ((it = eq.offhand) && D.ITEMS[it.k] && D.ITEMS[it.k].slot === 'shield') { S = A[it.k]; if (S) { P.shield = S.s === 'round' ? (S.r <= 0.13 ? 'buckler' : 'round') : S.s; P.shieldCol = S.c; P.shieldT = S.t || S.boss; } }
    if ((it = eq.belt) && A[it.k]) { S = A[it.k]; P.beltK = S.w; P.beltC = S.c; P.buckleC = S.buckle || null; P.beltX = S; } else P.beltK = null;
    if ((it = eq.cloak) && A[it.k]) { S = A[it.k]; P.cloak = S.c; }
    var bd = eq.body && LL[eq.body.k]; P.lace = bd && bd.lace || null; P.flute = bd && bd.flute || 0; P.rivet = bd && bd.rivet || null;
    if (eq.amulet && D.ITEMS[eq.amulet.k] && D.ITEMS[eq.amulet.k].plain) P.amulet = 1 + COY.hashStr(eq.amulet.k) % 5;
    return P; };

  // ------------------------------------------------------------------ the pieces the body model asks for
  /* a helm's added piece, drawn after the head with the head's own measures */
  var head0 = R3.head; R3.head = function (b, cam, P, C) { var r = head0.apply(R3, arguments); if (!P.helmX || !C || C.bones) return r; try { helmX(b, cam, P, C); } catch (e) { COY.armsArtError = COY.armsArtError || e; } return r; };
  function helmX(b, cam, P, C) { var hd = C.hd, hr = C.hr, UP = C.UP, FT = C.FT, RT = C.RT, at = function (y, z, x) { return [hd[0] + UP[0] * y * hr + FT[0] * (z || 0) * hr + RT[0] * (x || 0) * hr, hd[1] + UP[1] * y * hr + FT[1] * (z || 0) * hr + RT[1] * (x || 0) * hr, hd[2] + UP[2] * y * hr + FT[2] * (z || 0) * hr + RT[2] * (x || 0) * hr]; }, mt = R3.M(P.helmC || STEEL, 0.92, 40), tr = R3.M(P.helmT || BRASS, 0.9, 34), dk = R3.M([12, 10, 12], 0, 1), i, cap = R3.cap, sph = R3.sph;
    switch (P.helmX) {
      case 'brim': for (i = 0; i < 18; i++) { var a = i / 18 * PI2; cap(b, cam, at(0.38, cos(a) * 1.08, sin(a) * 1.08), at(0.3, cos(a) * 1.75, sin(a) * 1.75), hr * 0.05, hr * 0.04, mt); } break;
      case 'nasal': cap(b, cam, at(0.55, 1.05), at(-0.42, 1.12), hr * 0.07, hr * 0.06, mt); break;
      case 'cheeks': for (i = -1; i <= 1; i += 2) R3.sheet(b, cam, at(0.2, 0.55, i * 0.98), at(0.2, 0.95, i * 0.85), at(-0.75, 0.85, i * 0.75), at(-0.75, 0.3, i * 0.95), mt, null); break;
      case 'tail': R3.sheet(b, cam, at(0.0, -0.6, -0.95), at(0.0, -0.6, 0.95), at(-0.45, -1.6, 0.75), at(-0.45, -1.6, -0.75), mt, function (a, v, o) { mul(o, 0.75 + 0.35 * sin(a * PI)); }); cap(b, cam, at(0.2, 1.0, -0.6), at(0.2, 1.0, 0.6), hr * 0.06, hr * 0.06, dk); break;
      case 'spike': cap(b, cam, at(1.0, 0), at(1.7, 0), hr * 0.12, hr * 0.02, mt); for (i = 0; i < 14; i++) { var a2 = i / 14 * PI2; if (sin(a2) > 0.6) continue; cap(b, cam, at(-0.05, cos(a2) * 1.0, sin(a2) * 1.0), at(-0.75, cos(a2) * 1.02, sin(a2) * 1.02), hr * 0.07, hr * 0.07, R3.M(P.helmC || STEEL, 0.7, 26)); } break;
      case 'comb': R3.sheet(b, cam, at(0.7, 1.0), at(1.55, 0.2), at(1.5, -0.6), at(0.6, -1.1), mt, function (a, v, o) { if (a > 0.92) return false; }); for (i = 0; i < 18; i++) { var a3 = i / 18 * PI2; cap(b, cam, at(0.38, cos(a3) * 1.08, sin(a3) * 1.08), at(0.48 + (abs(cos(a3)) > 0.8 ? 0.25 : 0), cos(a3) * 1.6, sin(a3) * 1.6), hr * 0.05, hr * 0.04, mt); } break;
      case 'kabuto': for (i = 0; i < 12; i++) { var a4 = PI * 0.25 + i / 11 * PI * 1.5; cap(b, cam, at(0.15, cos(a4) * 1.02, sin(a4) * 1.02), at(-0.35, cos(a4) * 1.65, sin(a4) * 1.65), hr * 0.08, hr * 0.06, R3.M(P.helmC || [36, 30, 34], 0.75, 40)); } for (i = -1; i <= 1; i += 2) cap(b, cam, at(0.6, 1.0, i * 0.2), at(1.6, 1.2, i * 0.75), hr * 0.06, hr * 0.02, tr); break;
      case 'visor': for (i = -1; i <= 1; i += 2) cap(b, cam, at(0.15, 0.4, i * 0.98), at(0.15, 1.35, 0), hr * 0.07, hr * 0.06, mt); for (i = 0; i < 4; i++) cap(b, cam, at(0.12 - i * 0.22, 1.05 - i * 0.04, -0.62 + i * 0.05), at(0.12 - i * 0.22, 1.05 - i * 0.04, 0.62 - i * 0.05), hr * 0.12, hr * 0.12, mt); cap(b, cam, at(0.2, 1.22, -0.5), at(0.2, 1.22, 0.5), hr * 0.04, hr * 0.04, dk); break;
      case 'great': for (i = 0; i < 16; i++) { var a5 = i / 16 * PI2; cap(b, cam, at(0.62, cos(a5) * 1.08, sin(a5) * 1.08), at(-0.82, cos(a5) * 1.08, sin(a5) * 1.08), hr * 0.16, hr * 0.16, mt); } R3.disc(b, cam, at(0.66, 0), hr * 1.12, mt); cap(b, cam, at(0.22, 1.28, -0.7), at(0.22, 1.28, 0.7), hr * 0.06, hr * 0.06, dk); cap(b, cam, at(0.9, 1.28), at(-0.9, 1.28), hr * 0.05, hr * 0.05, tr); break;
      case 'coif': for (i = 0; i < 18; i++) { var a6 = i / 18 * PI2; if (sin(a6) > 0.55) continue; cap(b, cam, at(0.3, cos(a6) * 1.06, sin(a6) * 1.06), at(-1.05, cos(a6) * 1.15, sin(a6) * 1.2), hr * 0.12, hr * 0.14, R3.M(P.helmC || STEEL, 0.75, 30)); } break;
      case 'circlet': for (i = 0; i < 20; i++) { var a7 = i / 20 * PI2; sph(b, cam, at(0.48, cos(a7) * 0.98, sin(a7) * 0.98), hr * 0.05, R3.M(GOLD, 0.95, 40)); } sph(b, cam, at(0.5, 1.0), hr * 0.1, R3.M([190, 30, 60], 0.9, 50, { e: 0.3 })); break;
    } }
  /* a shield on the arm, by its shape */
  R3.shieldDraw = function (b, cam, P, sc, M, MT2, trim, W) { var kind = P.shield; if (!kind || kind === 1 || kind === 'scutum') return false; var col = P.shieldCol || [120, 40, 36], mat = M(col, 0.3, 14), tr = M(P.shieldT || STEEL, 0.9, 34), lo = R3.loft, i;
    if (kind === 'round' || kind === 'buckler') { var r = kind === 'buckler' ? 0.15 : 0.26; R3.ball(b, cam, sc, r, r, 0.06, mat, function (a, v, o) { var d2 = Math.hypot(cos(a) * sin(v * PI), cos(v * PI)); if (d2 > 0.88) { set(o, P.shieldT || STEEL); o.s = 0.9; } else if (d2 < 0.25) { set(o, P.shieldT || STEEL); o.s = 0.9; o.g = 40; } else mul(o, 0.8 + 0.3 * N2(a * 4, v * 9, 2)); }, { seg: 14 }); return true; }
    var H = kind === 'tower' || kind === 'pavise' ? 0.48 : kind === 'kite' ? 0.42 : 0.32, Wd = kind === 'tower' || kind === 'pavise' ? 0.25 : 0.24, rings = [], n = 8;
    for (i = 0; i <= n; i++) { var t = i / n, y = H - t * H * 2, w = kind === 'heater' ? (t < 0.5 ? Wd : Wd * Math.sqrt(Math.max(0.02, 1 - Math.pow((t - 0.5) / 0.5, 2)))) : kind === 'kite' ? (t < 0.25 ? Wd * (0.85 + t * 0.6) : Wd * Math.max(0.04, 1 - (t - 0.25) / 0.75)) : kind === 'pavise' ? Wd * (0.9 + t * 0.15) : Wd; rings.push([[sc[0], sc[1] + y, sc[2]], w, 0.03, 0.06]); }
    lo(b, cam, rings, mat, function (a, v, o) { if (sin(a) > 0.3) return false; var cx = cos(a); if (abs(cx) > 0.92 || v < 0.03) { set(o, P.shieldT || STEEL); o.s = 0.9; return; } if (abs(cx) < 0.05 || abs(v - 0.3) < 0.025) { set(o, P.shieldT || GOLD); o.s = 0.9; return; } mul(o, 0.8 + 0.25 * N2(a * 3, v * 7, 4)); }, { seg: 12 }); return true; };
  /* a belt at the waist: band, buckle, and what hangs from it */
  R3.beltDraw = function (b, cam, P, beltF, M) { var S = P.beltX || {}, col = P.beltC || LEATH, i, n = 16, w = S.wide ? 0.026 : S.w === 'sash' ? 0.03 : 0.018, mat = S.w === 'sash' ? M(col, 0.1, 6) : S.rings || S.plates ? M(col, 0.9, 36) : M(col, 0.3, 12), pv = null;
    if (P.buckleC) R3.box(b, cam, beltF(0, 0.02)[0] - 0.02, beltF(0, 0.02)[1] - 0.018, beltF(0, 0.02)[2] - 0.006, beltF(0, 0.02)[0] + 0.02, beltF(0, 0.02)[1] + 0.018, beltF(0, 0.02)[2] + 0.006, M(P.buckleC, 0.9, 36));
    if (S.w === 'sash') R3.cap(b, cam, beltF(0.1, 0.02), m.add(beltF(0.12, 0.02), [0, -1, 0], 0.16), 0.02, 0.012, mat);
    for (i = 0; i < (S.pouch || 0); i++) R3.ball(b, cam, m.add(beltF(-0.1 + i * 0.2, 0.03), [0, -1, 0], 0.03), 0.035, 0.04, 0.025, M(mix(col, [0, 0, 0], 0.2), 0.3, 12));
    if (S.apron) for (i = 0; i < 4; i++) R3.cap(b, cam, beltF(-0.045 + i * 0.03, 0.02), m.add(beltF(-0.045 + i * 0.03, 0.03), [0, -1, 0], 0.16), 0.006, 0.006, M(BRONZE, 0.9, 34)); };
})(typeof window !== 'undefined' ? window : globalThis);
