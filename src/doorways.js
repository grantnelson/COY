/* CRIMES OF YORE: v0.58. DOORWAYS. The way into a side area is a door in a wall, not a frame standing in the middle of the floor.

   It was a stone frame with a sheet of green light in it, the same one everywhere. Now every way off the road is seated against
   a wall the way a stair is (src/ways.js: a wall to the north or the west, the two faces the camera sees), framed in the stone of
   the place it stands in, and what fills the frame is what it leads to: a plank door for a storage closet, a hole behind fallen
   stones for a tunnel, a vault door for the trove, a crack that glitters for the crystal vein. The same door is on the other
   side of it, in the side area, as the way back.

     D.DOORWAYS            style by place, and what the hover line calls each
     COY.wallDoor(F, o, style)   seat a portal against a wall and give it its door; false if no wall could be found near
     'wd_<style>' and 'wd_<style>_x'   the models, open-to-you and barred

   The plain 'gate' (used where two open places meet, and wherever no wall is near) has lost its green light too: it is a
   gateway with its leaves standing ajar. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, M = R3.M, K = R3.kit, bx = R3.box, cp = R3.cap, sp = R3.sph, fl = Math.floor;
  if (!D.ROOMS || !D.ROOMS.addModels) return;
  var m = null; function mm() { m = D.ROOMS.mats(); return m; }
  var PIT = M([8, 7, 10], 0, 1), GAP = M([16, 14, 16], 0, 1), CAP = M([150, 148, 158], 0.1, 8, { n: 0.4 }), IRON = M([58, 60, 70], 0.7, 28), RUST = M([112, 62, 40], 0.25, 8, { n: 0.6 }), SOOT = M([30, 28, 30], 0.2, 6), OAK = M([92, 62, 38], 0.08, 6, { n: 0.5 }), DOAK = M([50, 34, 24], 0.08, 6, { n: 0.4 }), BLACKW = M([34, 24, 24], 0.25, 14, { n: 0.3 }),
    GILT = M([214, 170, 70], 0.9, 34), BRONZE = M([150, 106, 58], 0.8, 30, { n: 0.2 }), VERD = M([84, 132, 112], 0.3, 10, { n: 0.5 }), BONE = M([226, 218, 190], 0.2, 12), HIDE = M([128, 96, 62], 0.06, 5, { n: 0.6 }), ROCK = M([86, 82, 88], 0.05, 4, { n: 0.7 }), DROCK = M([52, 50, 56], 0.04, 4, { n: 0.7 }),
    PAINT = M([70, 96, 84], 0.1, 8, { n: 0.3 }), SIGN = M([120, 84, 50], 0.1, 8, { n: 0.4 }), WARM = M([255, 190, 90], 0.2, 8, { e: 0.9 }), EMBER = M([255, 120, 40], 0.2, 8, { e: 1 }), DSTONE = M([96, 98, 110], 0.15, 10, { n: 0.4 }), RUNE = M([120, 200, 255], 0.2, 8, { e: 0.8 });
  function glow(c) { return M(c, 0.2, 8, { e: 1 }); }
  /* the frame: two jambs and a lintel in the stone of the place, standing just proud of the wall behind */
  function frame(b, f, w, h, J, T) { bx(b, f, -w - 0.14, 0, 0.4, -w, h + 0.02, 0.5, J || m.STONE); bx(b, f, w, 0, 0.4, w + 0.14, h + 0.02, 0.5, J || m.STONE); bx(b, f, -w - 0.16, h, 0.38, w + 0.16, h + 0.2, 0.5, T || CAP); }
  function dark(b, f, w, h) { bx(b, f, -w, 0, 0.47, w, h, 0.5, PIT); }
  /* a leaf of upright boards with dark seams between them */
  function boards(b, f, x0, x1, h, A, n, z) { var i, w = (x1 - x0) / n; z = z || 0.43; bx(b, f, x0, 0, z + 0.02, x1, h, 0.5, GAP); for (i = 0; i < n; i++) bx(b, f, x0 + i * w + 0.008, 0.02, z, x0 + (i + 1) * w - 0.008, h - 0.02, z + 0.03, A); }
  function band(b, f, x0, x1, y, A, z) { bx(b, f, x0, y - 0.035, (z || 0.43) - 0.012, x1, y + 0.035, (z || 0.43) + 0.01, A || IRON); }
  function studs(b, f, x0, x1, y, n, A, z) { for (var i = 0; i < n; i++) sp(b, f, [x0 + (x1 - x0) * (i + 0.5) / n, y, (z || 0.43) - 0.012], 0.022, A || IRON); }
  function ring(b, f, x, y, A, z) { z = (z || 0.43) - 0.02; sp(b, f, [x, y + 0.07, z], 0.022, A || IRON); for (var i = 0; i < 8; i++) { var a0 = i * 0.785, a1 = a0 + 0.785; cp(b, f, [x + Math.cos(a0) * 0.06, y + Math.sin(a0) * 0.06, z], [x + Math.cos(a1) * 0.06, y + Math.sin(a1) * 0.06, z], 0.011, 0.011, A || IRON); } }
  function wheel(b, f, x, y, r, A, z) { z = (z || 0.4); var i; for (i = 0; i < 12; i++) { var a0 = i * 0.5236, a1 = a0 + 0.5236; cp(b, f, [x + Math.cos(a0) * r, y + Math.sin(a0) * r, z], [x + Math.cos(a1) * r, y + Math.sin(a1) * r, z], 0.018, 0.018, A); } for (i = 0; i < 3; i++) { var a = i * 1.0472; cp(b, f, [x - Math.cos(a) * r, y - Math.sin(a) * r, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], 0.014, 0.014, A); } sp(b, f, [x, y, z - 0.01], 0.04, A); }
  /* barred against you: an iron bar across it in two staples, and a lock hanging from the middle */
  function barred(b, f, w, y) { y = y || 1.0; bx(b, f, -w - 0.08, y - 0.05, 0.34, w + 0.08, y + 0.05, 0.4, IRON); bx(b, f, -w - 0.1, y - 0.1, 0.34, -w - 0.04, y + 0.1, 0.44, SOOT); bx(b, f, w + 0.04, y - 0.1, 0.34, w + 0.1, y + 0.1, 0.44, SOOT); bx(b, f, -0.06, y - 0.2, 0.31, 0.06, y - 0.06, 0.35, GILT); cp(b, f, [-0.035, y - 0.06, 0.33], [0.035, y - 0.06, 0.33], 0.012, 0.012, IRON); }
  function rubble(b, f, w, A) { [[-w - 0.08, 0.09, 0.3, 0.11], [w + 0.02, 0.07, 0.34, 0.09], [-0.2, 0.05, 0.3, 0.07], [0.26, 0.06, 0.22, 0.08], [-w + 0.1, 0.05, 0.14, 0.06], [0.02, 0.04, 0.38, 0.05]].forEach(function (q) { R3.ball(b, f, [q[0], q[1], q[2]], q[3], q[3] * 0.75, q[3] * 0.9, A || ROCK); }); }
  /* a ragged opening: rows of dark, each a different width, so the edge is not a ruled line */
  function ragged(b, f, rows, z) { var y = 0; rows.forEach(function (r) { bx(b, f, r[0], y, z || 0.46, r[1], y + r[2], 0.5, PIT); y += r[2]; }); return y; }

  var S = {
    /* a storage closet: boards, two straps, a ring, and a little barred hatch at the height of an eye */
    plank: function (b, f) { frame(b, f, 0.42, 1.86); boards(b, f, -0.42, 0.42, 1.86, OAK, 5); band(b, f, -0.42, 0.42, 0.42); band(b, f, -0.42, 0.42, 1.42); studs(b, f, -0.42, 0.42, 0.42, 5); studs(b, f, -0.42, 0.42, 1.42, 5); ring(b, f, 0.26, 0.92);
      bx(b, f, -0.13, 1.5, 0.42, 0.13, 1.72, 0.45, PIT); for (var i = 0; i < 3; i++) cp(b, f, [-0.08 + i * 0.08, 1.5, 0.42], [-0.08 + i * 0.08, 1.72, 0.42], 0.01, 0.01, IRON); },
    /* a hidden tunnel: stones pulled out of the wall and left where they fell */
    hole: function (b, f) { ragged(b, f, [[-0.3, 0.34, 0.3], [-0.4, 0.38, 0.34], [-0.36, 0.42, 0.3], [-0.3, 0.34, 0.26], [-0.18, 0.24, 0.16], [-0.06, 0.1, 0.08]]); rubble(b, f, 0.4); bx(b, f, -0.56, 0, 0.36, -0.42, 0.34, 0.5, ROCK); bx(b, f, 0.4, 0, 0.38, 0.54, 0.22, 0.5, DROCK); },
    /* fallen stone with a way through it, and one of the beams that did not hold */
    fall: function (b, f) { ragged(b, f, [[-0.24, 0.3, 0.32], [-0.34, 0.36, 0.3], [-0.3, 0.3, 0.28], [-0.16, 0.2, 0.2], [-0.04, 0.08, 0.08]]); rubble(b, f, 0.36); R3.ball(b, f, [-0.5, 0.16, 0.36], 0.2, 0.16, 0.14, DROCK); R3.ball(b, f, [0.48, 0.12, 0.34], 0.16, 0.12, 0.14, ROCK); cp(b, f, [-0.62, 0.02, 0.2], [0.5, 1.5, 0.42], 0.05, 0.05, DOAK); },
    /* a crack in living rock: narrow, taller than a man, and something in it gives light back */
    cleft: function (b, f, o) { var top = ragged(b, f, [[-0.12, 0.16, 0.3], [-0.2, 0.14, 0.3], [-0.1, 0.22, 0.32], [-0.18, 0.1, 0.3], [-0.06, 0.16, 0.3], [-0.12, 0.04, 0.26], [-0.02, 0.08, 0.22], [-0.04, 0.02, 0.14]]), G = glow(o.c), i;
      for (i = 0; i < 9; i++) { var y = 0.16 + i * (top - 0.3) / 9, x = ((i * 37) % 11 - 5) * 0.028; sp(b, f, [x, y, 0.455], 0.016 + (i % 3) * 0.008, G); } if (o.mist) for (i = 0; i < 4; i++) R3.ball(b, f, [-0.16 + i * 0.1, 0.06, 0.3 - i * 0.05], 0.12, 0.05, 0.1, M(o.c, 0, 1, { e: 0.35, a: 0.3 }));
      if (o.fur) for (i = 0; i < 12; i++) sp(b, f, [(i % 2 ? 0.2 : -0.2) + ((i * 13) % 5 - 2) * 0.02, 0.12 + i * 0.16, 0.45], 0.035, M([206, 214, 178], 0, 2, { n: 0.5 }));
      if (o.gem) for (i = 0; i < 5; i++) { var gx = (i % 2 ? 0.24 : -0.26), gy = 0.3 + i * 0.36; cp(b, f, [gx, gy, 0.46], [gx + (i % 2 ? 0.07 : -0.07), gy + 0.13, 0.38], 0.034, 0.004, glow(o.c)); } },
    /* the royal quarters: two tall leaves, black wood, gilt */
    grand: function (b, f) { frame(b, f, 0.46, 2.16, null, GILT); boards(b, f, -0.46, -0.005, 2.16, BLACKW, 2); boards(b, f, 0.005, 0.46, 2.16, BLACKW, 2); [0.4, 1.1, 1.8].forEach(function (y) { band(b, f, -0.46, 0.46, y, GILT); }); studs(b, f, -0.46, 0.46, 0.75, 6, GILT); studs(b, f, -0.46, 0.46, 1.45, 6, GILT); ring(b, f, -0.1, 0.95, GILT); ring(b, f, 0.1, 0.95, GILT); bx(b, f, -0.012, 0, 0.415, 0.012, 2.16, 0.43, GILT); },
    /* the throne room: bronze, gone green at the foot, a sun beaten into each leaf */
    bronze: function (b, f) { frame(b, f, 0.48, 2.2, null, BRONZE); bx(b, f, -0.48, 0, 0.44, 0.48, 2.2, 0.5, BRONZE); bx(b, f, -0.48, 0, 0.432, 0.48, 0.3, 0.44, VERD); bx(b, f, -0.01, 0, 0.425, 0.01, 2.2, 0.44, SOOT); [-0.24, 0.24].forEach(function (x) { sp(b, f, [x, 1.3, 0.43], 0.1, GILT); for (var i = 0; i < 8; i++) { var a = i * 0.785; cp(b, f, [x + Math.cos(a) * 0.12, 1.3 + Math.sin(a) * 0.12, 0.432], [x + Math.cos(a) * 0.19, 1.3 + Math.sin(a) * 0.19, 0.432], 0.014, 0.004, GILT); } }); [0.5, 2.0].forEach(function (y) { band(b, f, -0.48, 0.48, y, GILT, 0.44); }); },
    /* the trove: one slab of iron, riveted, and a wheel to draw the bolts */
    vault: function (b, f) { frame(b, f, 0.44, 1.9, DSTONE, DSTONE); bx(b, f, -0.44, 0, 0.42, 0.44, 1.9, 0.5, IRON); for (var y = 0; y < 5; y++) studs(b, f, -0.44, 0.44, 0.16 + y * 0.4, 6, SOOT, 0.42); wheel(b, f, 0, 1.0, 0.2, GILT, 0.39); bx(b, f, -0.5, 0.86, 0.4, -0.4, 1.14, 0.44, SOOT); bx(b, f, 0.4, 0.86, 0.4, 0.5, 1.14, 0.44, SOOT); },
    /* the bank: oak behind a grille, and a brass plate nobody has polished */
    grille: function (b, f) { frame(b, f, 0.42, 1.9, DSTONE, CAP); boards(b, f, -0.42, 0.42, 1.9, DOAK, 4, 0.45); var i; for (i = 0; i < 6; i++) cp(b, f, [-0.36 + i * 0.144, 0.04, 0.42], [-0.36 + i * 0.144, 1.86, 0.42], 0.016, 0.016, IRON); [0.5, 1.0, 1.5].forEach(function (y) { cp(b, f, [-0.42, y, 0.415], [0.42, y, 0.415], 0.016, 0.016, IRON); }); bx(b, f, -0.14, 1.12, 0.39, 0.14, 1.3, 0.41, GILT); },
    /* the arsenal: oak under three iron bands, two blades crossed on it */
    banded: function (b, f) { frame(b, f, 0.44, 1.9); boards(b, f, -0.44, 0.44, 1.9, DOAK, 4); [0.3, 0.95, 1.6].forEach(function (y) { band(b, f, -0.44, 0.44, y); studs(b, f, -0.44, 0.44, y, 6); }); cp(b, f, [-0.2, 1.06, 0.41], [0.2, 1.5, 0.41], 0.016, 0.006, CAP); cp(b, f, [0.2, 1.06, 0.41], [-0.2, 1.5, 0.41], 0.016, 0.006, CAP); ring(b, f, 0.3, 0.62); },
    /* the forgotten forge: an iron door black with soot, and the fire still showing under it */
    soot: function (b, f) { frame(b, f, 0.42, 1.84, SOOT, SOOT); bx(b, f, -0.42, 0.06, 0.43, 0.42, 1.84, 0.5, SOOT); bx(b, f, -0.42, 0, 0.45, 0.42, 0.06, 0.5, EMBER); band(b, f, -0.42, 0.42, 0.5, IRON); band(b, f, -0.42, 0.42, 1.35, IRON); bx(b, f, -0.14, 1.46, 0.42, 0.14, 1.64, 0.44, EMBER); for (var i = 0; i < 4; i++) cp(b, f, [-0.1 + i * 0.066, 1.46, 0.415], [-0.1 + i * 0.066, 1.64, 0.415], 0.01, 0.01, IRON); ring(b, f, 0.26, 0.92); },
    /* the smugglers' cache: a piece of wall that is not wall, left ajar */
    ajar: function (b, f) { bx(b, f, 0.16, 0, 0.46, 0.44, 1.8, 0.5, PIT); bx(b, f, -0.5, 0, 0.32, 0.2, 1.84, 0.42, m.STONE); bx(b, f, -0.5, 0.6, 0.31, 0.2, 0.63, 0.33, GAP); bx(b, f, -0.5, 1.2, 0.31, 0.2, 1.23, 0.33, GAP); bx(b, f, -0.16, 0, 0.31, -0.13, 0.6, 0.33, GAP); bx(b, f, -0.3, 0.63, 0.31, -0.27, 1.2, 0.33, GAP); bx(b, f, 0.02, 1.23, 0.31, 0.05, 1.84, 0.33, GAP); bx(b, f, 0.2, 0, 0.32, 0.23, 1.84, 0.5, DOAK); },
    /* the goblins' hideout: two crooked posts, a hide, and what they hang on a door for luck */
    hide: function (b, f) { cp(b, f, [-0.5, 0, 0.42], [-0.42, 1.74, 0.44], 0.05, 0.04, DOAK); cp(b, f, [0.48, 0, 0.42], [0.44, 1.66, 0.44], 0.05, 0.04, DOAK); cp(b, f, [-0.52, 1.7, 0.43], [0.54, 1.62, 0.43], 0.045, 0.045, OAK); dark(b, f, 0.42, 1.62);
      bx(b, f, -0.4, 0.26, 0.42, 0.06, 1.62, 0.45, HIDE); bx(b, f, 0.06, 0.1, 0.43, 0.4, 1.6, 0.46, M([108, 80, 52], 0.06, 5, { n: 0.6 })); bx(b, f, -0.4, 0.18, 0.42, -0.2, 0.26, 0.45, HIDE); for (var i = 0; i < 5; i++) { var x = -0.36 + i * 0.18, l = 0.14 + (i % 3) * 0.08; cp(b, f, [x, 1.62, 0.4], [x, 1.62 - l, 0.4], 0.006, 0.006, DOAK); cp(b, f, [x - 0.03, 1.6 - l, 0.4], [x + 0.03, 1.56 - l, 0.4], 0.014, 0.014, BONE); } sp(b, f, [0, 1.78, 0.42], 0.085, BONE); sp(b, f, [-0.03, 1.79, 0.35], 0.02, PIT); sp(b, f, [0.03, 1.79, 0.35], 0.02, PIT); },
    /* the dwarven residence: one squared stone, bound in bronze, with their mark cut in it */
    slab: function (b, f) { frame(b, f, 0.44, 1.7, DSTONE, DSTONE); bx(b, f, -0.44, 0, 0.42, 0.44, 1.7, 0.5, M([118, 118, 130], 0.2, 12, { n: 0.3 })); [0.24, 1.46].forEach(function (y) { band(b, f, -0.44, 0.44, y, BRONZE, 0.42); studs(b, f, -0.44, 0.44, y, 5, BRONZE, 0.42); }); bx(b, f, -0.012, 0.6, 0.41, 0.012, 1.16, 0.422, RUNE); cp(b, f, [0, 1.16, 0.412], [-0.14, 0.96, 0.412], 0.01, 0.01, RUNE); cp(b, f, [0, 1.16, 0.412], [0.14, 0.96, 0.412], 0.01, 0.01, RUNE); cp(b, f, [-0.12, 0.7, 0.412], [0.12, 0.7, 0.412], 0.01, 0.01, RUNE); },
    /* a merchant: a painted door, a lit pane, and a sign on an iron arm */
    shop: function (b, f) { frame(b, f, 0.4, 1.84, m.WOOD, m.DWOOD); boards(b, f, -0.4, 0.4, 1.84, PAINT, 4); bx(b, f, -0.18, 1.2, 0.42, 0.18, 1.62, 0.44, WARM); bx(b, f, -0.012, 1.2, 0.412, 0.012, 1.62, 0.425, DOAK); bx(b, f, -0.18, 1.4, 0.412, 0.18, 1.424, 0.425, DOAK); ring(b, f, 0.26, 0.9, GILT); cp(b, f, [0.5, 2.0, 0.46], [0.5, 2.0, 0.1], 0.016, 0.016, IRON); bx(b, f, 0.36, 1.62, 0.12, 0.64, 1.94, 0.16, SIGN); bx(b, f, 0.42, 1.72, 0.105, 0.58, 1.84, 0.12, GILT); cp(b, f, [0.42, 1.94, 0.14], [0.42, 2.0, 0.14], 0.006, 0.006, IRON); cp(b, f, [0.58, 1.94, 0.14], [0.58, 2.0, 0.14], 0.006, 0.006, IRON); },
    /* the ossuary: a low door, and the dead set in the wall either side of it to keep count of who goes in */
    bones: function (b, f) { frame(b, f, 0.36, 1.5, m.STONE, BONE); dark(b, f, 0.36, 1.5); boards(b, f, -0.36, 0.36, 1.2, DOAK, 3, 0.455); var i; for (i = 0; i < 4; i++) { [-0.58, 0.58].forEach(function (x) { sp(b, f, [x, 0.3 + i * 0.34, 0.44], 0.085, BONE); sp(b, f, [x - 0.03, 0.32 + i * 0.34, 0.37], 0.02, PIT); sp(b, f, [x + 0.03, 0.32 + i * 0.34, 0.37], 0.02, PIT); }); } },
    /* the buried shrine: steps worn hollow going down under a lintel with a face on it */
    steps: function (b, f) { frame(b, f, 0.44, 1.8, m.STONE, DSTONE); dark(b, f, 0.44, 1.8); var i; for (i = 0; i < 4; i++) bx(b, f, -0.42 + i * 0.03, 0, 0.14 + i * 0.085, 0.42 - i * 0.03, 0.016, 0.22 + i * 0.085, M([[176, 174, 186], [124, 122, 134], [78, 76, 88], [42, 40, 50]][i], 0, 2)); bx(b, f, -0.44, 0, 0.1, 0.44, 0.012, 0.5, PIT);
      bx(b, f, -0.2, 1.84, 0.36, 0.2, 2.16, 0.4, DSTONE); bx(b, f, -0.13, 2.02, 0.35, -0.05, 2.08, 0.37, PIT); bx(b, f, 0.05, 2.02, 0.35, 0.13, 2.08, 0.37, PIT); bx(b, f, -0.08, 1.9, 0.35, 0.08, 1.93, 0.37, PIT); },
    /* the abandoned quarry: pit props, and cart rails running in under them */
    rails: function (b, f) { cp(b, f, [-0.5, 0, 0.42], [-0.46, 1.8, 0.44], 0.06, 0.055, OAK); cp(b, f, [0.5, 0, 0.42], [0.46, 1.8, 0.44], 0.06, 0.055, OAK); cp(b, f, [-0.6, 1.84, 0.42], [0.6, 1.84, 0.42], 0.065, 0.065, DOAK); cp(b, f, [-0.46, 1.3, 0.43], [-0.12, 1.8, 0.43], 0.03, 0.03, OAK); cp(b, f, [0.46, 1.3, 0.43], [0.12, 1.8, 0.43], 0.03, 0.03, OAK); dark(b, f, 0.44, 1.78);
      var i; for (i = 0; i < 4; i++) bx(b, f, -0.3, 0, -0.4 + i * 0.24, 0.3, 0.02, -0.33 + i * 0.24, DOAK); bx(b, f, -0.22, 0.02, -0.5, -0.19, 0.05, 0.5, IRON); bx(b, f, 0.19, 0.02, -0.5, 0.22, 0.05, 0.5, IRON); },
    /* the flooded cistern: a hatch gone to rust, a wheel to open it, and the wall wet underneath */
    hatch: function (b, f) { frame(b, f, 0.4, 1.3, DSTONE, DSTONE); bx(b, f, -0.4, 0, 0.42, 0.4, 1.3, 0.5, RUST); [0.2, 1.1].forEach(function (y) { band(b, f, -0.4, 0.4, y, SOOT, 0.42); studs(b, f, -0.4, 0.4, y, 5, SOOT, 0.42); }); wheel(b, f, 0, 0.66, 0.17, IRON, 0.39); bx(b, f, -0.5, 0, 0.3, 0.5, 0.008, 0.5, M([40, 56, 66], 0.8, 40, { e: 0.04 })); bx(b, f, -0.06, 0, 0.415, -0.02, 0.2, 0.425, M([60, 86, 80], 0.4, 20)); bx(b, f, 0.12, 0, 0.415, 0.15, 0.34, 0.425, M([60, 86, 80], 0.4, 20)); },
    /* the way back, where nothing better is known: a plain doorway */
    plain: function (b, f) { frame(b, f, 0.42, 1.86); dark(b, f, 0.42, 1.86); }
  };
  var VAR = { spring: ['cleft', { c: [150, 220, 255], mist: 1 }], grotto: ['cleft', { c: [190, 230, 150], fur: 1 }], vein: ['cleft', { c: [200, 130, 255], gem: 1 }] }, BARW = { grand: 0.46, bronze: 0.48, hide: 0.42, hole: 0.4, fall: 0.36, cleft: 0.2, bones: 0.36, hatch: 0.4, shop: 0.4 };
  var DW = D.DOORWAYS = {
    /* a side area's own door: what it is drawn as, and what the hover line calls it */
    of: { closet: ['plank', 'A plank door: the'], tunnel: ['hole', 'A hole behind loose stones: the'], royal: ['grand', 'Tall doors, gilt on black: the'], throne: ['bronze', 'Bronze doors: the'], trove: ['vault', 'A vault door: the'], arsenal: ['banded', 'An iron-bound door: the'],
      goblin: ['hide', 'A hide hung with bones: the'], dwarf: ['slab', 'A door of one squared stone: the'], merchant: ['shop', 'A door under a hanging sign: the'], bank: ['grille', 'A door behind a grille: the'],
      quarry: ['rails'], spring: ['spring'], collapse: ['fall'], ossuary: ['bones'], cistern: ['hatch'], grotto: ['grotto'], forge: ['soot'], shrine: ['steps'], cache: ['ajar'], vein: ['vein'] },
    back: 'The way back to the', ids: []
  };
  var set = {}, styles = Object.keys(S).filter(function (k) { return k !== 'cleft'; }).map(function (k) { return [k, k, null]; }).concat(Object.keys(VAR).map(function (k) { return [k, VAR[k][0], VAR[k][1]]; }));
  styles.forEach(function (q) { [0, 1].forEach(function (lock) { var id = 'wd_' + q[0] + (lock ? '_x' : ''); set[id] = [function (b, c) { mm(); var f = K.face(c, 0); S[q[1]](b, f, q[2] || {}); if (lock) barred(b, f, BARW[q[1]] || 0.44, q[1] === 'hatch' || q[1] === 'bones' ? 0.7 : 1.0); }, { tall: 1 }]; DW.ids.push(id); }); });
  D.ROOMS.addModels(set);
  /* the plain gate, where two open places meet or no wall is near: posts, a lintel, and two leaves standing ajar. No green light. */
  R3.addProp('gate', function (b, c) { var ST = M([122, 120, 130], 0.1, 8, { n: 0.5 }); bx(b, c, -0.62, 0, -0.14, -0.44, 2.3, 0.14, ST); bx(b, c, 0.44, 0, -0.14, 0.62, 2.3, 0.14, ST); bx(b, c, -0.64, 2.1, -0.16, 0.64, 2.36, 0.16, ST); bx(b, c, -0.44, 0, -0.03, 0.44, 2.1, 0.03, PIT);
    bx(b, c, -0.44, 0.04, -0.34, -0.4, 2.0, 0.0, DOAK); bx(b, c, 0.4, 0.04, -0.34, 0.44, 2.0, 0.0, DOAK); [0.5, 1.5].forEach(function (y) { bx(b, c, -0.46, y - 0.04, -0.34, -0.39, y + 0.04, 0.0, IRON); bx(b, c, 0.39, y - 0.04, -0.34, 0.46, y + 0.04, 0.0, IRON); }); }, { tall: 1 });

  // ------------------------------------------------------------------ which door, and where it stands
  function sideOf(here, there) { var a = String(here).split('#')[0], b = String(there || '').split('#')[0], k; for (k = 0; k < (D.SIDES || []).length; k++) { var e = D.SIDES[k]; if ((e[0] === a && e[1] === b) || (e[1] === a && e[0] === b)) return (D.MAIN.indexOf(e[0]) >= 0 && D.MAIN.indexOf(e[1]) >= 0) ? null : (DW.of[e[1]] ? e[1] : DW.of[e[0]] ? e[0] : null); } return null; }
  COY.wallDoor = function (F, o, key, isBack) { var E = DW.of[key]; if (!E || !COY.seatAtWall) return false; var x0 = o.x, y0 = o.y;
    if (!COY.seatAtWall(F, o) && !COY.seatAtWall(F, o, 1)) { o.x = x0; o.y = y0; return false; }
    o.wallDoor = 'wd_' + E[0]; o.doorOf = key; if (!o.entry) o.wdLabel = isBack ? DW.back : (E[1] || null); return true; };
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { var here = String(fid).split('#')[0], by = here.indexOf('@') > 0 ? here.split('@')[0] : null; F.portals.forEach(function (o) { if (o.kind !== 'door' || o.wallDoor || o.byway) return; var key = by || sideOf(fid, o.to); if (key) COY.wallDoor(F, o, key, !!by || (D.MAIN.indexOf(here) < 0 && here === key)); }); } catch (e) { COY.doorwayError = COY.doorwayError || e; } return F; };
  if (g) { var pic0 = g.objPicId; if (pic0) g.objPicId = function (o) { return o && o.type === 'portal' && o.wallDoor ? o.wallDoor + (o.open ? '' : '_x') : pic0.apply(g, arguments); }; }
})(typeof window !== 'undefined' ? window : globalThis);
