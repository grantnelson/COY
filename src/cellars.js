/* Crimes of Yore: the wine cellars (v0.61).

   Six floors under the keep, and until now the same plan as every other indoor floor (rooms on a string of corridors) in brown, with
   sixteen casks on it and nothing to drink. They are cellars now.

   THE PLAN (COY.PLANS.galleries). Parallel barrel-vaulted galleries five tiles wide run the length of the floor: a rank down each wall
   and a walk of three between. Cross-passages join them at staggered places, so it is a lattice and never a grid; some galleries stop
   short in a blind end. At a few crossings two galleries open into one pillared VAULT, where the work of the cellar is done. The stone
   between galleries is seven tiles thick, which is room for the bins and stores that open off them. What the plan decided is kept on
   the floor as F.cellar, for everything that dresses it afterward.

   The rest of this file: the wine scenery, the dressing of a floor, wine that can be drunk, the Reserve and the Vintner. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, fl = Math.floor;
  function err(e) { COY.errors = COY.errors || []; if (COY.errors.length < 40) COY.errors.push('cellars: ' + (e && e.message ? e.message : e)); }

  D.CELLAR = {
    wide: 5, stone: 7, edge: 4,            /* a gallery's width; the stone between two; the stone round the whole floor */
    cross: [2, 3], crossW: 3, blind: 0.35, /* crossings between each pair of neighbours; how wide; chance a gallery stops short at one end */
    vaults: [2, 4], vaultLen: [11, 15],    /* pillared halls a floor; how long each is */
    floors: ['sumps', 'tuns', 'bottles', 'press', 'stills', 'buttery']
  };
  var C = D.CELLAR;

  // ------------------------------------------------------------------ the plan
  COY.PLANS = COY.PLANS || {};
  COY.PLANS.galleries = function (F, rng, n, idx) {
    var rot = rng.chance(0.5), pitch = C.wide + C.stone, count = fl((n - 2 * C.edge + C.stone) / pitch), v0 = fl((n - (count * pitch - C.stone)) / 2), i, u, v, k, gal = [], rooms = [], crosses = [], vaults = [];
    var open = function (uu, vv) { if (uu < 2 || vv < 2 || uu >= n - 2 || vv >= n - 2) return; F.wall[rot ? uu * n + vv : vv * n + uu] = 0; }, shut = function (uu, vv) { F.wall[rot ? uu * n + vv : vv * n + uu] = 1; };
    F.wall.fill(1);
    for (i = 0; i < count; i++) { var a = C.edge + (rng.chance(C.blind) ? rng.int(6, 22) : 0), b = n - 1 - C.edge - (rng.chance(C.blind) ? rng.int(6, 22) : 0), gv = v0 + i * pitch; gal.push({ v: gv, u0: a, u1: b });
      for (u = a; u <= b; u++) for (v = gv; v < gv + C.wide; v++) open(u, v); }
    /* crossings: between each pair of neighbours, at places both of them reach, never two in line across the whole floor */
    var lastU = [];
    for (i = 0; i + 1 < count; i++) { var lo = Math.max(gal[i].u0, gal[i + 1].u0) + 2, hi = Math.min(gal[i].u1, gal[i + 1].u1) - 2 - C.crossW, want = rng.int(C.cross[0], C.cross[1]), got = [], t;
      for (t = 0; t < 60 && got.length < want; t++) { var cu = rng.int(lo, hi); if (got.some(function (q) { return Math.abs(q - cu) < 14; }) || lastU.some(function (q) { return Math.abs(q - cu) < 5; })) continue; got.push(cu); }
      if (!got.length) got.push(fl((lo + hi) / 2));
      got.forEach(function (cu) { for (u = cu; u < cu + C.crossW; u++) for (v = gal[i].v + C.wide; v < gal[i + 1].v; v++) open(u, v); crosses.push({ u: cu, v: gal[i].v + C.wide, w: C.crossW, h: C.stone, i: i }); }); lastU = got; }
    /* vaults: two neighbours thrown into one hall over a stretch, the stone between them left as a row of pillars */
    var nv = rng.int(C.vaults[0], C.vaults[1]), tries = 0;
    while (vaults.length < nv && tries++ < 80) { var gi = rng.int(0, count - 2), len = rng.int(C.vaultLen[0], C.vaultLen[1]), lo2 = Math.max(gal[gi].u0, gal[gi + 1].u0) + 3, hi2 = Math.min(gal[gi].u1, gal[gi + 1].u1) - 3 - len; if (hi2 <= lo2) continue; var vu = rng.int(lo2, hi2);
      if (vaults.some(function (q) { return Math.abs(q.i - gi) <= 1 && vu < q.u + q.len + 8 && vu + len + 8 > q.u; })) continue;
      for (u = vu; u < vu + len; u++) for (v = gal[gi].v + C.wide; v < gal[gi + 1].v; v++) { var pillar = (u - vu) % 3 === 1 && (v - gal[gi].v - C.wide) % 3 === 1 && u > vu && u < vu + len - 1; if (!pillar) open(u, v); }
      vaults.push({ i: gi, u: vu, len: len, v: gal[gi].v, h: 2 * C.wide + C.stone }); }
    vaults.forEach(function (q) { var x = rot ? q.v : q.u, y = rot ? q.u : q.v, w = rot ? q.h : q.len, h = rot ? q.len : q.h; q.x = x; q.y = y; q.w = w; q.h2 = h; q.cx = x + (w >> 1); q.cy = y + (h >> 1); });
    F.cellar = { rot: rot, gal: gal, crosses: crosses, vaults: vaults, floor: C.floors[Math.max(0, Math.min(C.floors.length - 1, idx || 0))], pitch: pitch };
    /* what the rest of the generator calls rooms: none. Nothing here is a room to be furnished as a salon; the vaults are dressed below */
    return rooms;
  };

  // ------------------------------------------------------------------ wine scenery
  /* Built in the room's axes like all furniture: the back of a thing is to the wall at -z and its face looks into the gallery at +z;
     a tile is one unit; a man is 1.7 high. These have their own colours (warm oak, iron, green glass) and do not take the room palette:
     the `v` of a piece is free to say which of its kind it is (a tun's chalk mark, how full a rack is, how many bottles are left). */
  var M = R3.M, K = R3.kit, bx = R3.box, cp = R3.cap, sp = R3.sph, cos = Math.cos, sin = Math.sin, TAU = Math.PI * 2;
  var OAK = M([126, 88, 50], 0.08, 6, { n: 0.5 }), OAK2 = M([98, 66, 38], 0.08, 6, { n: 0.5 }), DOAK = M([56, 38, 26], 0.1, 8, { n: 0.4 }), HEAD = M([142, 104, 62], 0.06, 5, { n: 0.6 }), HOOP = M([50, 48, 52], 0.6, 24, { n: 0.3 }), RUSTH = M([92, 54, 36], 0.3, 10, { n: 0.6 }),
    BRASS = M([176, 138, 60], 0.85, 32), COPPER = M([178, 102, 60], 0.85, 36, { n: 0.2 }), VERD = M([86, 128, 108], 0.3, 10, { n: 0.5 }), GLG = M([30, 62, 42], 0.85, 50), GLB = M([62, 38, 22], 0.85, 50), GLD = M([18, 22, 20], 0.9, 60), WINE = M([64, 8, 20], 0.75, 46, { e: 0.03 }), WINED = M([38, 6, 14], 0.6, 30),
    CHALK = M([226, 222, 210], 0, 1, { e: 0.08 }), CORK = M([170, 134, 92], 0.02, 3, { n: 0.4 }), WAXR = M([128, 18, 22], 0.4, 20), WAXG = M([196, 158, 60], 0.7, 30), STONEC = M([96, 92, 96], 0.08, 6, { n: 0.6 }), DSTONEC = M([58, 54, 60], 0.06, 5, { n: 0.6 }), BRICK = M([104, 60, 48], 0.05, 4, { n: 0.7 }),
    STRAW = M([170, 148, 82], 0, 2, { n: 0.6 }), WICKER = M([146, 114, 66], 0.05, 4, { n: 0.7 }), PAPER = M([214, 198, 156], 0.04, 4, { n: 0.3 }), SOOTC = M([24, 22, 24], 0, 1), FLAMEC = M([255, 196, 96], 0, 1, { e: 1 }), DUSTC = M([150, 140, 126], 0, 2, { n: 0.6 }), BONEC = M([210, 200, 172], 0.1, 8, { n: 0.3 });
  /* a true cylinder lying along z: staves (two woods, turn about), flat heads */
  function cylZ(b, f, x, y, z0, z1, r, m0, m1, n, heads) { n = n || 14; for (var i = 0; i < n; i++) { var a0 = i / n * TAU, a1 = (i + 1) / n * TAU; R3.quad(b, f, [x + cos(a0) * r, y + sin(a0) * r, z0], [x + cos(a1) * r, y + sin(a1) * r, z0], [x + cos(a1) * r, y + sin(a1) * r, z1], [x + cos(a0) * r, y + sin(a0) * r, z1], m1 && i % 2 ? m1 : m0); } if (heads !== 0) { R3.disc(b, f, [x, y, z1], r, heads || m0, 'z'); R3.disc(b, f, [x, y, z0], r, heads || m0, 'z'); } }
  /* a barrel's belly lying along z: fatter in the middle, in three rings of staves */
  function bellyZ(b, f, x, y, z0, z1, r, bulge, m0, m1, n) { n = n || 14; var zs = [z0, z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.7, z1], rs = [r, r * bulge, r * bulge, r], j, i; for (j = 0; j < 3; j++) for (i = 0; i < n; i++) { var a0 = i / n * TAU, a1 = (i + 1) / n * TAU; R3.quad(b, f, [x + cos(a0) * rs[j], y + sin(a0) * rs[j], zs[j]], [x + cos(a1) * rs[j], y + sin(a1) * rs[j], zs[j]], [x + cos(a1) * rs[j + 1], y + sin(a1) * rs[j + 1], zs[j + 1]], [x + cos(a0) * rs[j + 1], y + sin(a0) * rs[j + 1], zs[j + 1]], m1 && i % 2 ? m1 : m0); } }
  /* a true cylinder (or frustum) standing: flat top */
  function cylY(b, f, x, y0, z, y1, r0, r1, m, n, top) { n = n || 12; for (var i = 0; i < n; i++) { var a0 = i / n * TAU, a1 = (i + 1) / n * TAU; R3.quad(b, f, [x + cos(a0) * r0, y0, z + sin(a0) * r0], [x + cos(a0) * r1, y1, z + sin(a0) * r1], [x + cos(a1) * r1, y1, z + sin(a1) * r1], [x + cos(a1) * r0, y0, z + sin(a1) * r0], m); } R3.disc(b, f, [x, y1, z], r1, top || m); }
  function hoopZ(b, f, x, y, z, r, w, m) { cylZ(b, f, x, y, z - w / 2, z + w / 2, r, m, null, 14, 0); }
  function hoopY(b, f, x, y, z, r, w, m) { for (var i = 0; i < 12; i++) { var a0 = i / 12 * TAU, a1 = (i + 1) / 12 * TAU; R3.quad(b, f, [x + cos(a0) * r, y - w / 2, z + sin(a0) * r], [x + cos(a0) * r, y + w / 2, z + sin(a0) * r], [x + cos(a1) * r, y + w / 2, z + sin(a1) * r], [x + cos(a1) * r, y - w / 2, z + sin(a1) * r], m); } }
  /* the cellarer's chalk on a head: 0 a cross (sound), 1 a ring (turned), 2 a bar (the Imperator's own), 3 nothing */
  function chalk(b, f, x, y, z, s, mark) { if (mark === 0) { cp(b, f, [x - s, y - s, z], [x + s, y + s, z], 0.012, 0.012, CHALK); cp(b, f, [x - s, y + s, z], [x + s, y - s, z], 0.012, 0.012, CHALK); } else if (mark === 1) { for (var i = 0; i < 8; i++) { var a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU; cp(b, f, [x + cos(a0) * s, y + sin(a0) * s, z], [x + cos(a1) * s, y + sin(a1) * s, z], 0.011, 0.011, CHALK); } } else if (mark === 2) cp(b, f, [x - s * 1.2, y, z], [x + s * 1.2, y, z], 0.014, 0.014, CHALK); }
  /* one cask on its side, head to the gallery: belly, hoops, head with its brace, a bung on top, a spigot low on the head */
  function caskOnSide(b, f, x, y, z0, z1, r, mark, tap, old) { var m0 = old ? OAK2 : OAK, m1 = old ? DOAK : OAK2, hp = old ? RUSTH : HOOP, zm = (z0 + z1) / 2, L = z1 - z0;
    bellyZ(b, f, x, y, z0, z1, r, 1.1, m0, m1, 16); R3.disc(b, f, [x, y, z1 - 0.012], r * 0.99, HEAD, 'z'); R3.disc(b, f, [x, y, z0 + 0.012], r * 0.99, HEAD, 'z');
    hoopZ(b, f, x, y, z0 + L * 0.06, r * 1.025, L * 0.07, hp); hoopZ(b, f, x, y, z1 - L * 0.06, r * 1.025, L * 0.07, hp); hoopZ(b, f, x, y, z0 + L * 0.3, r * 1.11, L * 0.06, hp); hoopZ(b, f, x, y, z1 - L * 0.3, r * 1.11, L * 0.06, hp);
    bx(b, f, x - r * 0.9, y - r * 0.07, z1 - 0.012, x + r * 0.9, y + r * 0.07, z1 + 0.012, m1); cp(b, f, [x, y + r * 1.08, zm], [x, y + r * 1.16, zm], r * 0.07, r * 0.06, CORK);
    if (mark !== undefined && mark !== 3) chalk(b, f, x, y + r * 0.42, z1 + 0.016, r * 0.2, mark);
    if (tap) { cp(b, f, [x, y - r * 0.62, z1], [x, y - r * 0.62, z1 + r * 0.26], r * 0.06, r * 0.05, BRASS); cp(b, f, [x, y - r * 0.62, z1 + r * 0.16], [x, y - r * 0.4, z1 + r * 0.16], r * 0.03, r * 0.03, BRASS); cp(b, f, [x - r * 0.1, y - r * 0.4, z1 + r * 0.16], [x + r * 0.1, y - r * 0.4, z1 + r * 0.16], r * 0.03, r * 0.03, BRASS); } }
  function cradle(b, f, x, zs, w, h) { zs.forEach(function (z) { bx(b, f, x - w, 0, z - 0.05, x + w, h, z + 0.05, DOAK); bx(b, f, x - w, h, z - 0.05, x - w * 0.62, h + 0.1, z + 0.05, DOAK); bx(b, f, x + w * 0.62, h, z - 0.05, x + w, h + 0.1, z + 0.05, DOAK); }); }
  function bottle(b, f, x, y, z, h, m, wax) { cylY(b, f, x, y, z, y + h * 0.62, h * 0.17, h * 0.17, m, 8); cp(b, f, [x, y + h * 0.62, z], [x, y + h * 0.78, z], h * 0.16, h * 0.06, m); cp(b, f, [x, y + h * 0.78, z], [x, y + h, z], h * 0.055, h * 0.05, m); if (wax) sp(b, f, [x, y + h, z], h * 0.065, wax); }
  function pool(b, f, x, z, r, m, y) { R3.disc(b, f, [x, y || 0.006, z], r, m); }

  var SET = {
    /* v: 0 cross, 1 ring, 2 bar; +4 it has been tapped and drips; +8 it is old and its hoops are rust */
    tun: [function (b, c) { var f = K.face(c, 0), v = R3.curV | 0, mark = v & 3, tap = 1, old = !!(v & 8); cradle(b, f, 0, [-0.3, 0.2], 0.42, 0.14); caskOnSide(b, f, 0, 0.66, -0.48, 0.4, 0.44, mark, tap, old); if (v & 4) { pool(b, f, 0.02, 0.5, 0.16, WINE); pool(b, f, 0.12, 0.58, 0.08, WINE); cp(b, f, [0, 0.36, 0.5], [0, 0.1, 0.5], 0.008, 0.006, WINE); } }, { solid: 1, tall: 1 }],
    /* the great tuns: taller than a man, and two tiles of wall each. Stood between two tiles; both are blocked */
    greattun: [function (b, c) { var f = K.face(c, 0), v = R3.curV | 0, mark = v & 3, old = !!(v & 8), r = 0.8; cradle(b, f, 0, [-0.3, 0.22], 0.78, 0.16);
      caskOnSide(b, f, 0, 0.16 + r * 1.06, -0.48, 0.42, r, mark, 1, old); bx(b, f, -r * 0.9, 0.16 + r * 1.06 - 0.36, 0.41, r * 0.9, 0.16 + r * 1.06 - 0.26, 0.435, OAK2); bx(b, f, -r * 0.9, 0.16 + r * 1.06 + 0.26, 0.41, r * 0.9, 0.16 + r * 1.06 + 0.36, 0.435, OAK2);
      bx(b, f, -0.16, 0.16 + r * 0.5, 0.42, 0.16, 0.16 + r * 0.9, 0.44, DOAK); sp(b, f, [0.1, 0.16 + r * 0.7, 0.45], 0.022, BRASS);                                             /* the little door a cellarer climbs in by, to scrub it */
      if (v & 4) { pool(b, f, 0, 0.6, 0.26, WINE); pool(b, f, 0.26, 0.72, 0.12, WINE); cp(b, f, [0, 0.46, 0.62], [0, 0.03, 0.62], 0.012, 0.008, WINE); } }, { solid: 1, tall: 1 }],
    /* three barrels on their sides, two and one */
    barrelpile: [function (b, c) { var f = K.face(c, 0), v = R3.curV | 0; bx(b, f, -0.5, 0, -0.34, 0.5, 0.06, -0.24, DOAK); bx(b, f, -0.5, 0, 0.14, 0.5, 0.06, 0.24, DOAK);
      caskOnSide(b, f, -0.25, 0.3, -0.44, 0.34, 0.215, v % 3, 0, v > 2); caskOnSide(b, f, 0.25, 0.3, -0.44, 0.34, 0.215, (v + 1) % 3, 0, false); caskOnSide(b, f, 0, 0.7, -0.42, 0.32, 0.215, 3, 0, v > 1); }, { solid: 1, tall: 1 }],
    /* a rack to the roof. v: 0 full, 1 half, 2 nearly bare with glass on the floor */
    rackwall: [function (b, c) { var f = K.face(c, 0), v = R3.curV | 0, i, j, cols = 6, rows = 7, z0 = -0.48, z1 = -0.14;
      bx(b, f, -0.5, 0, z0, -0.46, 1.96, z1, DOAK); bx(b, f, 0.46, 0, z0, 0.5, 1.96, z1, DOAK); bx(b, f, -0.5, 1.92, z0, 0.5, 1.98, z1 + 0.02, DOAK); bx(b, f, -0.5, 0, z0, 0.5, 1.96, z0 + 0.03, SOOTC);
      for (j = 0; j <= rows; j++) bx(b, f, -0.46, 0.06 + j * 0.264, z0, 0.46, 0.085 + j * 0.264, z1, OAK2);
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { var h = (i * 7 + j * 13 + v * 5) % 10, keep = v === 0 ? h < 9 : v === 1 ? h < 5 : h < 2; if (!keep) continue; var x = -0.385 + i * 0.154, y = 0.155 + j * 0.264, gm = (i + j * 2) % 5 === 0 ? GLB : GLG; cylZ(b, f, x, y, z0 + 0.05, z1 - 0.02, 0.058, gm, null, 8, 0); R3.disc(b, f, [x, y, z1 - 0.02], 0.058, gm, 'z'); sp(b, f, [x, y, z1 - 0.01], 0.022, (i + j) % 7 === 0 ? WAXR : GLD); }
      if (v === 2) { pool(b, f, -0.1, 0.2, 0.2, WINED); for (i = 0; i < 6; i++) cp(b, f, [-0.3 + i * 0.12, 0.012, 0.1 + (i % 3) * 0.1], [-0.27 + i * 0.12, 0.03, 0.14 + (i % 3) * 0.1], 0.02, 0.004, GLG); } }, { solid: 1, tall: 1 }],
    /* bins in diamonds, bottles lying in them neck out */
    binwall: [function (b, c) { var f = K.face(c, 0), v = R3.curV | 0, i, j, z0 = -0.48, z1 = -0.1; bx(b, f, -0.5, 0, z0, 0.5, 1.7, z0 + 0.03, SOOTC); bx(b, f, -0.5, 0, z0, 0.5, 0.06, z1, DOAK); bx(b, f, -0.5, 1.66, z0, 0.5, 1.72, z1, DOAK);
      for (j = 0; j < 4; j++) for (i = 0; i < 3; i++) { var lx = -0.5 + i * 0.3333, ly = 0.06 + j * 0.4; cp(b, f, [lx, ly, z1 - 0.02], [lx + 0.3333, ly + 0.4, z1 - 0.02], 0.016, 0.016, OAK2); cp(b, f, [lx + 0.3333, ly, z1 - 0.02], [lx, ly + 0.4, z1 - 0.02], 0.016, 0.016, OAK2); } bx(b, f, -0.5, 0, z0, -0.47, 1.7, z1, DOAK); bx(b, f, 0.47, 0, z0, 0.5, 1.7, z1, DOAK);
      for (j = 0; j < 4; j++) for (i = 0; i < 3; i++) { var cx = -0.333 + i * 0.3333, cy = 0.2 + j * 0.4, k2, nb = v === 2 ? (i + j) % 3 : v === 1 ? 2 + (i + j) % 3 : 5; for (k2 = 0; k2 < nb; k2++) { var ox = (k2 % 3 - 1) * 0.07, oy = -0.1 + Math.floor(k2 / 3) * 0.08 + Math.abs(k2 % 3 - 1) * 0.04; cylZ(b, f, cx + ox, cy + oy, z0 + 0.05, z1 - 0.06, 0.036, GLG, null, 6, 0); sp(b, f, [cx + ox, cy + oy, z1 - 0.05], 0.022, (k2 + i) % 4 ? GLD : WAXG); } } }, { solid: 1, tall: 1 }],
    /* a riddling frame: two boards leaning together, bottles neck-down in them */
    pupitre: [function (b, c) { var f = K.face(c, 0), i, j, sd; for (sd = -1; sd <= 1; sd += 2) { R3.quad(b, f, [-0.42, 0, sd * 0.34], [0.42, 0, sd * 0.34], [0.42, 1.25, sd * 0.03], [-0.42, 1.25, sd * 0.03], OAK2); for (j = 0; j < 5; j++) for (i = 0; i < 6; i++) { var t = 0.12 + j * 0.17, x = -0.35 + i * 0.14, y = t * 1.25, z = sd * (0.34 - t * 0.31); cp(b, f, [x, y - 0.02, z + sd * 0.02], [x, y + 0.07, z + sd * 0.13], 0.03, 0.03, (i + j) % 4 ? GLG : GLB); } } bx(b, f, -0.44, 1.23, -0.05, 0.44, 1.27, 0.05, DOAK); }, { solid: 1, tall: 1 }],
    /* the press: a stone bed, a basket of slats, the great screw and its beam, a bar to walk round */
    winepress: [function (b, c) { var f = K.face(c, 0), i; bx(b, f, -0.62, 0, -0.62, 0.62, 0.22, 0.62, STONEC); bx(b, f, -0.56, 0.22, -0.56, 0.56, 0.26, 0.56, DSTONEC); pool(b, f, 0, 0, 0.5, WINED, 0.265); bx(b, f, -0.08, 0.1, 0.62, 0.08, 0.18, 0.78, STONEC); pool(b, f, 0, 0.86, 0.14, WINE);
      for (i = 0; i < 18; i++) { var a = i / 18 * TAU; bx(b, f, cos(a) * 0.4 - 0.03, 0.26, sin(a) * 0.4 - 0.03, cos(a) * 0.4 + 0.03, 0.92, sin(a) * 0.4 + 0.03, i % 2 ? OAK : OAK2); } hoopY(b, f, 0, 0.4, 0, 0.445, 0.05, HOOP); hoopY(b, f, 0, 0.78, 0, 0.445, 0.05, HOOP);
      cylY(b, f, 0, 0.9, 0, 0.98, 0.38, 0.38, DOAK, 14); bx(b, f, -0.66, 0, -0.1, -0.54, 2.1, 0.1, DOAK); bx(b, f, 0.54, 0, -0.1, 0.66, 2.1, 0.1, DOAK); bx(b, f, -0.7, 1.96, -0.13, 0.7, 2.14, 0.13, DOAK);
      cylY(b, f, 0, 0.98, 0, 2.2, 0.065, 0.065, HOOP, 10); for (i = 0; i < 9; i++) hoopY(b, f, 0, 1.06 + i * 0.1, 0, 0.082, 0.03, RUSTH); cylY(b, f, 0, 1.22, 0, 1.32, 0.12, 0.12, HOOP, 10); cp(b, f, [-0.1, 1.27, 0], [0.86, 1.27, 0.5], 0.03, 0.026, OAK2); }, { solid: 1, tall: 1 }],
    /* an open vat, full */
    openvat: [function (b, c) { var f = K.face(c, 0), i; for (i = 0; i < 16; i++) { var a = i / 16 * TAU; bx(b, f, cos(a) * 0.42 - 0.045, 0, sin(a) * 0.42 - 0.045, cos(a) * 0.42 + 0.045, 0.86, sin(a) * 0.42 + 0.045, i % 2 ? OAK : OAK2); } hoopY(b, f, 0, 0.16, 0, 0.47, 0.06, HOOP); hoopY(b, f, 0, 0.66, 0, 0.47, 0.06, HOOP); pool(b, f, 0, 0, 0.4, WINE, 0.78); cp(b, f, [0.2, 0.7, 0.1], [0.5, 1.5, 0.3], 0.02, 0.02, OAK2); bx(b, f, 0.14, 0.62, 0.04, 0.26, 0.74, 0.16, OAK2); }, { solid: 1, tall: 1 }],
    /* a pot still: brick fire, copper onion, the swan neck over to the worm tub, a jug under the tub's spout */
    still: [function (b, c) { var f = K.face(c, 0), i; bx(b, f, -0.46, 0, -0.4, 0.1, 0.5, 0.2, BRICK); bx(b, f, -0.3, 0.08, 0.2, -0.06, 0.34, 0.22, SOOTC); sp(b, f, [-0.18, 0.18, 0.2], 0.07, M([255, 130, 50], 0, 1, { e: 0.9 }));
      R3.ball(b, f, [-0.18, 0.86, -0.1], 0.3, 0.36, 0.3, COPPER); cp(b, f, [-0.18, 1.16, -0.1], [-0.18, 1.5, -0.1], 0.13, 0.05, COPPER); cp(b, f, [-0.18, 1.5, -0.1], [0.06, 1.62, -0.1], 0.05, 0.04, COPPER); cp(b, f, [0.06, 1.62, -0.1], [0.34, 1.0, -0.1], 0.04, 0.03, COPPER); hoopY(b, f, -0.18, 0.86, -0.1, 0.305, 0.04, VERD);
      for (i = 0; i < 12; i++) { var a = i / 12 * TAU; bx(b, f, 0.34 + cos(a) * 0.16 - 0.03, 0, -0.1 + sin(a) * 0.16 - 0.03, 0.34 + cos(a) * 0.16 + 0.03, 1.0, -0.1 + sin(a) * 0.16 + 0.03, i % 2 ? OAK : OAK2); } hoopY(b, f, 0.34, 0.2, -0.1, 0.2, 0.05, HOOP); hoopY(b, f, 0.34, 0.8, -0.1, 0.2, 0.05, HOOP);
      cp(b, f, [0.34, 0.24, 0.08], [0.34, 0.22, 0.22], 0.016, 0.014, COPPER); cylY(b, f, 0.34, 0, 0.3, 0.2, 0.07, 0.09, M([150, 120, 96], 0.3, 12, { n: 0.4 }), 8); }, { solid: 1, tall: 1, light: [255, 150, 70, 2.4] }],
    /* a cask of spirit, standing: smaller, banded in red, a brass tap. It burns */
    spiritcask: [function (b, c) { var f = K.face(c, 0.3), i; for (i = 0; i < 12; i++) { var a = i / 12 * TAU; bx(b, f, cos(a) * 0.24 - 0.035, 0.02, sin(a) * 0.24 - 0.035, cos(a) * 0.24 + 0.035, 0.72, sin(a) * 0.24 + 0.035, i % 2 ? OAK : OAK2); } R3.disc(b, f, [0, 0.7, 0], 0.24, HEAD); hoopY(b, f, 0, 0.12, 0, 0.275, 0.06, HOOP); hoopY(b, f, 0, 0.6, 0, 0.275, 0.06, HOOP); hoopY(b, f, 0, 0.36, 0, 0.285, 0.09, WAXR);
      cp(b, f, [0, 0.22, 0.26], [0, 0.22, 0.36], 0.024, 0.02, BRASS); sp(b, f, [0, 0.72, 0], 0.03, CORK); }, { solid: 1 }],
    /* the cooper's corner: a bench, a barrel half raised in its hoop, staves and hoops against it */
    coopbench: [function (b, c) { var f = K.face(c, 0), i; bx(b, f, -0.5, 0.5, -0.34, 0.08, 0.58, -0.04, OAK); bx(b, f, -0.46, 0, -0.3, -0.38, 0.5, -0.08, DOAK); bx(b, f, -0.02, 0, -0.3, 0.06, 0.5, -0.08, DOAK); cp(b, f, [-0.4, 0.6, -0.2], [-0.1, 0.6, -0.14], 0.02, 0.02, HOOP); bx(b, f, -0.3, 0.58, -0.3, -0.2, 0.66, -0.2, HOOP);
      for (i = 0; i < 12; i++) { var a = i / 12 * TAU, sx = cos(a), sz = sin(a); R3.quad(b, f, [0.28 + sx * 0.14, 0, 0.1 + sz * 0.14], [0.28 + sx * 0.14 + sz * 0.04, 0, 0.1 + sz * 0.14 - sx * 0.04], [0.28 + sx * 0.3 + sz * 0.04, 0.84, 0.1 + sz * 0.3 - sx * 0.04], [0.28 + sx * 0.3, 0.84, 0.1 + sz * 0.3], i % 2 ? OAK : OAK2); } hoopY(b, f, 0.28, 0.14, 0.1, 0.175, 0.05, HOOP);
      for (i = 0; i < 5; i++) cp(b, f, [-0.44 + i * 0.05, 0, 0.26], [-0.4 + i * 0.05, 1.0, -0.02], 0.022, 0.018, i % 2 ? OAK : OAK2); for (i = 0; i < 3; i++) { var k2, hr = 0.2 + i * 0.03; for (k2 = 0; k2 < 10; k2++) { var b0 = k2 / 10 * TAU, b1 = (k2 + 1) / 10 * TAU; cp(b, f, [-0.14 + cos(b0) * hr, 0.03 + i * 0.012 + hr + sin(b0) * hr, 0.38 - i * 0.03], [-0.14 + cos(b1) * hr, 0.03 + i * 0.012 + hr + sin(b1) * hr, 0.38 - i * 0.03], 0.012, 0.012, i === 1 ? RUSTH : HOOP); } } }, { solid: 1 }],
    /* where it is tasted: a table, bottles, cups, a candle, the book */
    tastingtable: [function (b, c) { var f = K.face(c, 0), i; bx(b, f, -0.5, 0.66, -0.3, 0.5, 0.73, 0.3, OAK2); bx(b, f, -0.46, 0, -0.26, -0.38, 0.66, -0.18, DOAK); bx(b, f, 0.38, 0, -0.26, 0.46, 0.66, -0.18, DOAK); bx(b, f, -0.46, 0, 0.18, -0.38, 0.66, 0.26, DOAK); bx(b, f, 0.38, 0, 0.18, 0.46, 0.66, 0.26, DOAK);
      for (i = 0; i < 4; i++) bottle(b, f, -0.36 + i * 0.13, 0.73, -0.16 + (i % 2) * 0.1, 0.3, i % 3 ? GLG : GLB, i === 1 ? WAXR : null); cp(b, f, [0.02, 0.76, 0.14], [0.2, 0.76, 0.2], 0.05, 0.05, GLG);
      for (i = 0; i < 3; i++) { cylY(b, f, 0.14 + i * 0.12, 0.73, -0.02 + (i % 2) * 0.14, 0.82, 0.03, 0.04, M([170, 168, 176], 0.8, 40), 8); } bx(b, f, 0.2, 0.73, -0.26, 0.44, 0.76, -0.08, PAPER); bx(b, f, 0.2, 0.73, -0.26, 0.21, 0.77, -0.08, DOAK);
      cp(b, f, [-0.44, 0.73, 0.2], [-0.44, 0.9, 0.2], 0.022, 0.02, PAPER); sp(b, f, [-0.44, 0.94, 0.2], 0.028, FLAMEC); pool(b, f, 0.02, 0.06, 0.07, WINE, 0.735); }, { solid: 1, light: [255, 200, 120, 2.6] }],
    demijohns: [function (b, c) { var f = K.face(c, 0.4), i; [[-0.2, -0.1, 0.2], [0.18, -0.16, 0.17], [0.02, 0.2, 0.18]].forEach(function (q, k2) { R3.ball(b, f, [q[0], q[2] * 1.1, q[1]], q[2], q[2] * 1.1, q[2], WICKER); cp(b, f, [q[0], q[2] * 2.1, q[1]], [q[0], q[2] * 2.7, q[1]], q[2] * 0.3, q[2] * 0.16, k2 % 2 ? GLG : GLB); sp(b, f, [q[0], q[2] * 2.75, q[1]], q[2] * 0.14, CORK); for (i = 0; i < 2; i++) hoopY(b, f, q[0], q[2] * (0.7 + i * 0.8), q[1], q[2] * (0.96 - i * 0.14), 0.02, STRAW); }); }, { solid: 1 }],
    bottlecrate: [function (b, c) { var f = K.face(c, 0.2), i, j; bx(b, f, -0.34, 0, -0.26, 0.34, 0.3, 0.26, OAK2); bx(b, f, -0.3, 0.3, -0.22, 0.3, 0.34, 0.22, STRAW); for (j = 0; j < 3; j++) for (i = 0; i < 4; i++) if ((i + j * 2) % 5) { cp(b, f, [-0.22 + i * 0.15, 0.3, -0.15 + j * 0.15], [-0.22 + i * 0.15, 0.44, -0.15 + j * 0.15], 0.035, 0.016, (i + j) % 3 ? GLG : GLB); sp(b, f, [-0.22 + i * 0.15, 0.46, -0.15 + j * 0.15], 0.018, (i + j) % 4 ? GLD : WAXR); } bx(b, f, -0.36, 0.1, -0.28, 0.36, 0.14, -0.25, DOAK); bx(b, f, -0.36, 0.1, 0.25, 0.36, 0.14, 0.28, DOAK); }, { solid: 1 }],
    /* things that lie flat */
    winepool: [function (b, c) { var f = K.face(c, 0), v = R3.curV | 0; pool(b, f, 0, 0, 0.36, WINED); pool(b, f, 0.2, 0.16, 0.2, WINED); pool(b, f, -0.24, -0.14, 0.17, WINED); pool(b, f, 0.02, 0.02, 0.26, WINE, 0.009); pool(b, f, 0.16, 0.12, 0.12, WINE, 0.009); if (v % 2) { cp(b, f, [-0.1, 0.03, 0.2], [0.12, 0.03, 0.26], 0.035, 0.03, GLG); sp(b, f, [0.16, 0.03, 0.27], 0.02, GLG); } }, {}],
    glassshards: [function (b, c) { var f = K.face(c, 0), i; pool(b, f, 0, 0, 0.2, WINED); for (i = 0; i < 9; i++) { var a = i * 2.4, r = 0.08 + (i % 4) * 0.07; cp(b, f, [cos(a) * r, 0.012, sin(a) * r], [cos(a) * r + 0.03, 0.035, sin(a) * r + 0.02], 0.022, 0.003, i % 3 ? GLG : GLB); } cp(b, f, [0.1, 0.03, -0.1], [0.24, 0.03, -0.04], 0.034, 0.03, GLG); }, {}],
    /* a candle stood in the neck of a bottle, on an upturned tub */
    candlebottle: [function (b, c) { var f = K.face(c, 0.3); cylY(b, f, 0, 0, 0, 0.3, 0.2, 0.17, OAK2, 10, DOAK); hoopY(b, f, 0, 0.08, 0, 0.205, 0.04, HOOP); bottle(b, f, 0, 0.3, 0, 0.3, GLG, null); cp(b, f, [0, 0.6, 0], [0, 0.72, 0], 0.018, 0.016, PAPER); sp(b, f, [0, 0.76, 0], 0.03, FLAMEC); cp(b, f, [0.03, 0.56, 0.02], [0.04, 0.4, 0.03], 0.012, 0.006, PAPER); }, { solid: 1, light: [255, 196, 110, 3.2] }],
    /* a horn lantern on an iron stand */
    cellarlamp: [function (b, c) { var f = K.face(c, 0.2), i; cp(b, f, [0, 0, 0], [0, 0.05, 0], 0.14, 0.12, HOOP); cp(b, f, [0, 0.05, 0], [0, 1.5, 0], 0.022, 0.018, HOOP); cp(b, f, [0, 1.5, 0], [0.16, 1.62, 0], 0.016, 0.014, HOOP); cp(b, f, [0.16, 1.62, 0], [0.16, 1.5, 0], 0.008, 0.008, HOOP);
      cylY(b, f, 0.16, 1.26, 0, 1.5, 0.06, 0.07, M([250, 200, 110], 0.3, 10, { e: 0.8, a: 0.85 }), 8, HOOP); for (i = 0; i < 4; i++) { var a = i / 4 * TAU + 0.4; cp(b, f, [0.16 + cos(a) * 0.066, 1.26, sin(a) * 0.066], [0.16 + cos(a) * 0.074, 1.5, sin(a) * 0.074], 0.008, 0.008, HOOP); } cp(b, f, [0.16, 1.5, 0], [0.16, 1.56, 0], 0.075, 0.02, HOOP); cp(b, f, [0.16, 1.22, 0], [0.16, 1.26, 0], 0.05, 0.065, HOOP); }, { tall: 1, light: [255, 186, 104, 4.2] }],
    /* the gutter down the middle of a gallery: a channel of worn stone with a dark thread in it */
    cellargutter: [function (b, c) { var f = K.face(c, 0); bx(b, f, -0.5, 0, -0.1, 0.5, 0.01, 0.1, DSTONEC); bx(b, f, -0.5, 0.01, -0.035, 0.5, 0.014, 0.035, WINED); }, {}]
  };
  COY.cellarKit = { M: M, K: K, bx: bx, cp: cp, sp: sp, cylZ: cylZ, bellyZ: bellyZ, cylY: cylY, hoopZ: hoopZ, hoopY: hoopY, chalk: chalk, caskOnSide: caskOnSide, cradle: cradle, bottle: bottle, pool: pool,
    mats: { OAK: OAK, OAK2: OAK2, DOAK: DOAK, HEAD: HEAD, HOOP: HOOP, RUSTH: RUSTH, BRASS: BRASS, GLG: GLG, GLB: GLB, GLD: GLD, WINE: WINE, WINED: WINED, CHALK: CHALK, CORK: CORK, WAXR: WAXR, WAXG: WAXG, STONEC: STONEC, DSTONEC: DSTONEC, STRAW: STRAW, PAPER: PAPER, SOOTC: SOOTC, DUSTC: DUSTC, BONEC: BONEC } };
  try { D.ROOMS.addModels(SET); ['winepool', 'glassshards', 'cellargutter'].forEach(function (k) { R3.PROP_FLAT[k] = 0.6; }); } catch (e) { err(e); }
  D.CELLAR.models = Object.keys(SET);

  // ------------------------------------------------------------------ dressing a floor
  /* What stands along each wall of a gallery, by floor. `far` is the wall whose face the camera sees (north or west): racks and bins and
     the great tuns go there. The near wall takes only what reads from behind and stands low, so nothing hides the walk.
     Each entry: [kind, weight]. 'gap' is a stretch of bare wall. */
  C.ranks = {
    sumps:   { far: [['tunold', 5], ['barrelpile', 3], ['small', 2], ['gap', 2]], near: [['tunold', 4], ['barrelpile', 3], ['gap', 3]], drip: 0.45, lamps: 0.2 },
    tuns:    { far: [['greattun', 7], ['tun', 2], ['barrelpile', 1]], near: [['tun', 6], ['barrelpile', 3], ['gap', 1]], drip: 0.2, lamps: 0.3 },
    bottles: { far: [['rackwall', 5], ['binwall', 3], ['tun', 1], ['small', 1]], near: [['small', 4], ['barrelpile', 3], ['tun', 2], ['gap', 1]], drip: 0.08, lamps: 0.3 },
    press:   { far: [['tun', 4], ['barrelpile', 3], ['rackwall', 1], ['small', 2]], near: [['tun', 4], ['barrelpile', 4], ['gap', 2]], drip: 0.25, lamps: 0.3 },
    stills:  { far: [['spirit', 4], ['tun', 3], ['rackwall', 2], ['barrelpile', 1]], near: [['spirit', 4], ['barrelpile', 3], ['gap', 3]], drip: 0.1, lamps: 0.25 },
    buttery: { far: [['rackwall', 4], ['binwall', 2], ['greattun', 2], ['tun', 2]], near: [['tun', 4], ['small', 3], ['barrelpile', 2], ['gap', 1]], drip: 0.05, lamps: 0.55 }
  };
  C.seg = [4, 10];              /* a rank is this many tiles of one thing, then a tile of bare wall */
  C.cups = [8, 20];             /* cups in a tun; a great tun holds three times as many */
  C.turned = 1 / 6;             /* share of tuns that have turned */
  C.rackBottle = 0.14;          /* share of racks and bins with one bottle a hand can take: the rest is laid down, sealed and not for you */
  C.own = 1 / 9;                /* share chalked with a bar: the Imperator's own */
  C.halls = { sumps: ['lees', 'lees'], tuns: ['coop', 'tasting'], bottles: ['riddling', 'tasting'], press: ['press', 'coop', 'press'], stills: ['still', 'still', 'coop'], buttery: ['tasting', 'office', 'riddling'] };
  var SMALL = ['demijohns', 'bottlecrate', 'bottlecrate', 'crate', 'candlebottle', 'barrel'];
  function put(F, id, x, y, rot, v, o) { var n = F.n, p = { id: id, v: v || 0, x: x, y: y, rot: rot || 0, cel: 1 }, k; if (o) for (k in o) p[k] = o[k]; F.props.push(p); if (R3.PROP_SOLID[id]) F.block[fl(y) * n + fl(x)] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) { p.ltR = { x: x, y: y, r: lt[3], c: lt, warm: true, fire: false, flick: 0.18 }; F.lights.push(p.ltR); } return p; }
  function tunV(rng, old, drip) { var q = rng(), mark = q < C.turned ? 1 : q < C.turned + C.own ? 2 : 0; return mark + (rng() < drip ? 4 : 0) + (old ? 8 : 0); }
  function dress(F, fid, run) {
    var cel = F.cellar, n = F.n, rot = cel.rot, R = C.ranks[cel.floor] || C.ranks.tuns, rng = COY.RNG((F.seed ^ 0xce11a5) >>> 0), i, u, v, k;
    var I = function (uu, vv) { return rot ? uu * n + vv : vv * n + uu; }, X = function (uu, vv) { return (rot ? vv : uu) + 0.5; }, Y = function (uu, vv) { return (rot ? uu : vv) + 0.5; };
    if (COY.cellarReserve) try { COY.cellarReserve(F, fid, run, { I: I, X: X, Y: Y, rot: rot, put: put, rng: rng }); } catch (e0) { err(e0); }
    /* 1. what the common scatter dropped in the walk is taken up again: a cellar's floor is kept clear */
    var gone = {}; F.props = F.props.filter(function (q) { var ti = fl(q.y) * n + fl(q.x); if (/^(crate|barrel|cask|shelf)$/.test(q.id) && !F.room[ti] && !q.lair && !q.room) { gone[ti] = 1; return false; } return true; });
    Object.keys(gone).forEach(function (ti) { if (!F.props.some(function (q) { return fl(q.y) * n + fl(q.x) === +ti && R3.PROP_SOLID[q.id]; })) F.block[ti] = 0; });
    var near = function (L, x, y, r) { return L && L.some(function (o) { return Math.abs(o.x - x) < r && Math.abs(o.y - y) < r; }); };
    var keepClear = function (x, y) { return (F.reserve && Math.abs(x - F.reserve.door.x) < 1.6 && Math.abs(y - F.reserve.door.y) < 1.6) || near(F.portals, x, y, 2.6) || near(F.spawn.npcs, x, y, 3) || near(F.objs, x, y, 1.6) || near([F.start, F.end], x, y, 3.1) || near(F.traps, x, y, 0.9) || near(F.perils, x, y, 1.1) || near(F.lairs, x, y, 1.6) || near(F.events ? F.events.map(function (e) { return { x: e.dx + 0.5, y: e.dy + 0.5 }; }) : null, x, y, 2.1); };
    var taken = {}; F.props.forEach(function (q) { taken[fl(q.y) * n + fl(q.x)] = 1; });
    /* a tile touching a room's floor or a door is its way in: nothing is stood there */
    var mouth = function (ti) { var js = [ti - 1, ti + 1, ti - n, ti + n], j, k; for (k = 0; k < 4; k++) { j = js[k]; if (F.doors[j] || (F.room[j] && !F.wall[j])) return true; } return false; };
    /* 2. the ranks */
    var count = { wine: 0 };
    cel.gal.forEach(function (gq) { [0, 1].forEach(function (side) { var rv = side ? gq.v + C.wide - 1 : gq.v, wv = side ? gq.v + C.wide : gq.v - 1, far = side === 0, face = rot ? (far ? 1 : 3) : (far ? 0 : 2), list = far ? R.far : R.near, run = [];
        var flush = function () { var at = 0; while (at < run.length) { var len = Math.min(run.length - at, rng.int(C.seg[0], C.seg[1])), kind = rng.weighted(list, function (q) { return q[1]; })[0], j;
            if (kind === 'greattun') { for (j = 0; j + 1 < len; j += 2) { var ua = run[at + j], ub = run[at + j + 1]; if (ub !== ua + 1) continue; var pg = put(F, 'greattun', (X(ua, rv) + X(ub, rv)) / 2, (Y(ua, rv) + Y(ub, rv)) / 2, face, tunV(rng, false, R.drip), { cups: rng.int(C.cups[0], C.cups[1]) * 3 }); F.block[I(ua, rv)] = 1; F.block[I(ub, rv)] = 1; pg.two = [I(ua, rv), I(ub, rv)]; count.wine++; } }
            else if (kind === 'tun' || kind === 'tunold') { for (j = 0; j < len; j++) { put(F, 'tun', X(run[at + j], rv), Y(run[at + j], rv), face, tunV(rng, kind === 'tunold', R.drip), { cups: rng.int(C.cups[0], C.cups[1]) }); count.wine++; } }
            else if (kind === 'barrelpile') { for (j = 0; j < len; j++) { put(F, 'barrelpile', X(run[at + j], rv), Y(run[at + j], rv), face, rng.int(0, 4)); count.wine++; } }
            else if (kind === 'rackwall' || kind === 'binwall') { for (j = 0; j < len; j++) { var full = rng() < 0.6 ? 0 : rng() < 0.7 ? 1 : 2; put(F, kind, X(run[at + j], rv), Y(run[at + j], rv), face, full, { bottles: full < 2 && rng() < C.rackBottle ? 1 : 0 }); count.wine++; } }
            else if (kind === 'spirit') { for (j = 0; j < len; j++) { put(F, 'spiritcask', X(run[at + j], rv), Y(run[at + j], rv), face, 0, { cups: rng.int(4, 9), spirit: 1 }); count.wine++; } }
            else if (kind === 'small') { for (j = 0; j < len; j++) if (rng() < 0.7) { put(F, rng.pick(SMALL), X(run[at + j], rv), Y(run[at + j], rv), face, rng.int(0, 2)); count.wine++; } }
            at += len; if (at < run.length) { if (rng() < R.lamps) put(F, far ? 'cellarlamp' : 'candlebottle', X(run[at], rv), Y(run[at], rv), face, 0); at += 1; } } run = []; };
        for (u = gq.u0; u <= gq.u1; u++) { var ti = I(u, rv), wi = I(u, wv), x = X(u, rv), y = Y(u, rv);
          var ok = !F.wall[ti] && F.wall[wi] && !F.doors[wi] && !F.block[ti] && !taken[ti] && !F.room[ti] && !mouth(ti) && !(F.water && F.water[ti]) && !keepClear(x, y) && !F.doors[I(u - 1, wv)] && !F.doors[I(u + 1, wv)];
          if (ok) run.push(u); else if (run.length) flush(); }
        if (run.length) flush(); }); });
    /* 3. the walk: a gutter down the middle (a darker course of stone), and what has run out of the tuns that drip */
    var G1 = R3.GIDS.indexOf('flag'); if (G1 >= 0) cel.gal.forEach(function (gq) { for (u = gq.u0; u <= gq.u1; u++) { var ti = I(u, gq.v + (C.wide >> 1)); if (!F.wall[ti] && !F.room[ti] && !(F.water && F.water[ti])) F.ground[ti] = G1; } });
    F.props.slice().forEach(function (q) { if (!q.cel || !/tun$/.test(q.id) || !(q.v & 4)) return; var fv = [[0, 1], [1, 0], [0, -1], [-1, 0]][q.rot], fx = q.x + fv[0], fy = q.y + fv[1], ti = fl(fy) * n + fl(fx); if (!F.wall[ti] && !F.block[ti] && !taken[ti] && rng() < 0.6) { put(F, 'winepool', fx, fy, rng.int(0, 3), rng.int(0, 1)); taken[ti] = 1; } });
    for (i = 0; i < 10; i++) { var gq2 = rng.pick(cel.gal), gu = rng.int(gq2.u0 + 2, gq2.u1 - 2), ti2 = I(gu, gq2.v + rng.int(1, 3)); if (!F.wall[ti2] && !F.block[ti2] && !taken[ti2] && !keepClear(X(gu, 0), Y(gu, 0))) { put(F, rng.chance(0.5) ? 'glassshards' : 'winepool', (ti2 % n) + 0.5, fl(ti2 / n) + 0.5, rng.int(0, 3), rng.int(0, 1)); taken[ti2] = 1; } }
    /* 4. the vaults: each is one of the cellar's works */
    var kinds = (C.halls[cel.floor] || ['coop']).slice();
    cel.vaults.forEach(function (vq, vi) { var hk = kinds[vi % kinds.length], mid0 = vq.v + C.wide + 1, mid1 = vq.v + C.wide + C.stone - 2, spots = [], t; vq.kind = hk;
      for (u = vq.u + 1; u < vq.u + vq.len - 1; u++) for (v = mid0; v <= mid1; v++) { var ti3 = I(u, v); if (!F.wall[ti3] && !F.block[ti3] && !taken[ti3] && !keepClear(X(u, v), Y(u, v))) spots.push([u, v]); }
      rng.shuffle(spots); var used = [], free = function (q, r) { return !used.some(function (w) { return Math.abs(w[0] - q[0]) < r && Math.abs(w[1] - q[1]) < r; }); }, place = function (id, r, vv, o) { for (t = 0; t < spots.length; t++) if (free(spots[t], r)) { used.push(spots[t]); taken[I(spots[t][0], spots[t][1])] = 1; count.wine++; return put(F, id, X(spots[t][0], spots[t][1]), Y(spots[t][0], spots[t][1]), rot ? 1 : 0, vv || 0, o); } return null; };
      if (hk === 'press') { place('winepress', 3); place('winepress', 3); for (k = 0; k < 4; k++) place('openvat', 2, 0, { cups: 30, must: 1 }); for (k = 0; k < 3; k++) place('bottlecrate', 1.1); place('cellarlamp', 1.1); }
      else if (hk === 'coop') { for (k = 0; k < 3; k++) place('coopbench', 2); for (k = 0; k < 3; k++) place('barrelpile', 1.1, rng.int(0, 4)); place('brazier', 2); for (k = 0; k < 2; k++) place('barrel', 1.1); }
      else if (hk === 'tasting') { for (k = 0; k < 3; k++) place('tastingtable', 2, 0, { bottles: 1 }); for (k = 0; k < 4; k++) place('stool', 1.1); place('cellarlamp', 1.1); place('demijohns', 1.1); }
      else if (hk === 'riddling') { for (k = 0; k < 6; k++) place('pupitre', 1.6, 0, { bottles: rng() < 0.3 ? 1 : 0 }); place('cellarlamp', 1.1); for (k = 0; k < 2; k++) place('bottlecrate', 1.1); }
      else if (hk === 'still') { for (k = 0; k < 3; k++) place('still', 2.2, 0, { cups: 6, spirit: 1 }); for (k = 0; k < 7; k++) place('spiritcask', 1.1, 0, { cups: rng.int(4, 9), spirit: 1 }); place('demijohns', 1.1); }
      else if (hk === 'office') { place('writingdesk', 2); place('cabinet', 2); place('tastingtable', 2, 0, { bottles: 1 }); place('stool', 1.1); place('cellarlamp', 1.1); place('candlebottle', 1.1); }
      else if (hk === 'lees') { for (k = 0; k < 4; k++) place('openvat', 2, 0, { cups: 12, lees: 1 }); for (k = 0; k < 5; k++) place('winepool', 1.1, rng.int(0, 1)); place('candlebottle', 1.1); } });
    /* 5. nobody and nothing is left standing inside a cask */
    var shift = function (q, r) { var t = 0, x0 = q.x, y0 = q.y; while (!F.free(q.x, q.y, r) && t < 160) { t++; var a = t * 2.4, d = 0.3 + t * 0.07; q.x = x0 + Math.cos(a) * d; q.y = y0 + Math.sin(a) * d; } if (!F.free(q.x, q.y, 0.3)) { var rs = F.randSpot(rng, 6); q.x = rs.x; q.y = rs.y; } };
    F.spawn.foes.concat(F.spawn.npcs).forEach(function (q) { shift(q, D.FOES[q.id] && D.FOES[q.id].big ? 0.55 : 0.32); }); F.items.forEach(function (q) { if (F.block[fl(q.y) * n + fl(q.x)]) shift(q, 0.3); }); (F.objs || []).forEach(function (q) { if (q.type === 'chest' && F.block[fl(q.y) * n + fl(q.x)] && !F.props.some(function (w) { return w.cel && fl(w.x) === fl(q.x) && fl(w.y) === fl(q.y); })) return; });
    /* 6. and every door and stair can still be walked to. If one cannot, the casks nearest it are taken away until it can */
    var must = [F.end].concat(F.portals).concat((F.chambers || []).map(function (c) { return { x: c.dx + 0.5, y: c.dy + 0.5, door: 1 }; })).concat(F.spawn.npcs.map(function (q) { return { x: q.x, y: q.y }; })), guard = 0;
    while (guard++ < 12) { F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; }); var bad = must.filter(function (o) { var ok2 = false, dx, dy; for (dy = -1; dy <= 1 && !ok2; dy++) for (dx = -1; dx <= 1; dx++) if (F.d0[(fl(o.y) + dy) * n + fl(o.x) + dx] >= 0) { ok2 = true; break; } return !ok2; }); if (!bad.length) break;
      bad.forEach(function (o) { F.props = F.props.filter(function (q) { if (!q.cel || Math.abs(q.x - o.x) > 3.2 + guard || Math.abs(q.y - o.y) > 3.2 + guard) return true; if (q.two) q.two.forEach(function (ti4) { F.block[ti4] = 0; }); F.block[fl(q.y) * n + fl(q.x)] = 0; if (q.ltR) { var li = F.lights.indexOf(q.ltR); if (li >= 0) F.lights.splice(li, 1); } return false; }); }); F.cellarFixed = (F.cellarFixed || 0) + bad.length; }
    F.cellar.wine = F.props.filter(function (q) { return q.cel; }).length;
  }
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments); try { if (F && F.cellar && !F.cellar.done) { F.cellar.done = 1; dress(F, fid, run); } } catch (e) { err(e); } return F; };
  if (D.AREA && D.AREA.cellar) { D.AREA.cellar.plan = 'galleries'; }
})(typeof window !== 'undefined' ? window : globalThis);
