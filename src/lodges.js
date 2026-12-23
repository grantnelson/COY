/* CRIMES OF YORE: v0.42. The lodges of the First Stone.

   Before the first cell was cut, the builders set one stone and said one word over it. The keep was raised on top of both. The builders
   did not leave. They are still here, in small rooms behind plain doors on floor after floor: the Brethren of the First Stone. A gaoler
   may be one, and the thing he guards, and the thing that eats what he guards. They do not say so.

   A LODGE is a small room with a black and white floor: two pillars and the Chair between them, a stone with a book and a key on it,
   three hangings (a shut eye, three steps, a key with no teeth), a laid table, and a stair going down. A Doorward stands inside the
   door and an Almoner at the table. Under it is THE LOWER ROOM, where the Elder and the rest of them stand round a mark on the floor
   and a stone coffer that is not opened for strangers.

   This file is the place and the people: the floor, the furniture, where a lodge is cut, the stair between the two rooms, and who
   stands where. What they want of you and what they give (the degrees, the biddings, the table, the questions, what happens if you go
   down unasked) is in src/order.js.

     D.ORDER                 every number and every word
     g.lodgeOn(seed, fid)    whether the brethren keep a lodge on this floor of the road (decided by the sentence, not by play)
     F.chapter               { x, y, w, h, dx, dy, lo: { x, y, w, h }, hatch, steps, up, down, roster: [...] }
     g.lodgeMembers()        the living brethren of this floor's lodge
     g.inLodge(), g.inLower()  where the hero stands */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, K = R3.kit, fl = Math.floor, cos = Math.cos, sin = Math.sin;
  var bx = R3.box, cp = R3.cap, sp = R3.sph;

  var O = D.ORDER = {
    name: 'the Brethren of the First Stone', short: 'the First Stone',
    degrees: ['a stranger', 'a Knocker', 'a Bearer', 'a Keeper'], titles: ['Stranger', 'Knocker', 'Bearer', 'Keeper'],
    follow: 20,                  /* v0.43: biddings done, in all, before one of those below will leave the lodge and walk with you */
    need: [1, 2, 4],             /* biddings done, in all, to be made a Knocker, a Bearer, a Keeper */
    lower: 2,                    /* the degree that may go down */
    total: 7, firstBy: 4,        /* v0.43: seven in a sentence, all under the ground; the first on one of the first four levels of the zone above the torturers */
    upper: [[7, 6], [6, 6], [7, 5], [6, 5]], lowerSize: [[8, 6], [7, 6], [7, 5], [6, 5]], away: 3,
    below: 7,                    /* brethren in the lower room, besides the Elder: eight down there in all, where there is room */
    hpX: 1.7, hitX: 0.2, spd: 3.5, ac: 4,   /* roused: each has this much of YOUR life, and one blow of theirs takes about a fifth of it */
    mods: ['savage', 'hulking', 'ironhide', 'warded', 'mending', 'hasted'],
    lootUp: 12, lootRare: 0.6,   /* what a dead one leaves is this far above the floor, and this often rare */
    wild: 0.015,                 /* how many of the thinking creatures abroad are of the lodge */
    tithe: [40, 15, 400],
    white: [200, 192, 176], black: [30, 28, 36],
    say: 'A lodge of the First Stone. The floor is black and white, and everything in the room has been put exactly where it is.',
    sayLower: 'The lower room. It is older than the room above it, and colder, and nobody in it is surprised to see you.',
    warnStair: ['Not that stair. Below is for those who have carried. Go down unasked and you will not come up.', 'That stair is not yours yet.'],
    races: ['human', 'humanf', 'orc', 'dwarf', 'elf', 'elff', 'darkelf', 'faun', 'minotaur', 'goblin', 'gnome', 'kobold']
  };

  // ------------------------------------------------------------------ the floor: one polished slab to a square, black or white
  if (R3.SURF && !R3.SURF.slab) R3.SURF.slab = function (u, v, s) { var u0 = u, v0 = v; u = ((u % 1) + 1) % 1; v = ((v % 1) + 1) % 1; var e = Math.min(u, 1 - u, v, 1 - v), n = COY.noise2(u0 * 5, v0 * 5, s), vein = Math.abs(Math.sin(u0 * 7 + v0 * 4 + n * 5)); return 0.62 - Math.max(0, 0.025 - e) * 9 + n * 0.07 - (vein < 0.04 ? 0.08 : 0); };
  var SURFK = R3.SURF && R3.SURF.slab ? 'slab' : 'soft';
  if (!R3.GROUND.chequerw) { R3.GROUND.chequerw = [SURFK, O.white, 0.4, 0.45]; R3.GROUND.chequerb = [SURFK, O.black, 0.4, 0.6]; ['chequerw', 'chequerb'].forEach(function (k) { if (R3.GIDS.indexOf(k) < 0) R3.GIDS.push(k); }); }
  var GW = R3.GIDS.indexOf('chequerw'), GB = R3.GIDS.indexOf('chequerb');
  /* nothing is scratched, spilt or grown on it */
  var bt0 = COY.buildTex; if (bt0) COY.buildTex = function (F) { var r = bt0.apply(COY, arguments); try { if (F && F.tex && F.tex.g) [GW, GB].forEach(function (k) { if (F.tex.g[k] && F.tex.g[k].length > 4) F.tex.g[k].length = 4; if (F.marks && F.marks.floor) delete F.marks.floor[k]; }); } catch (e) { /* as it was */ } return r; };

  // ------------------------------------------------------------------ the furniture
  var JET = M([24, 22, 30], 0.75, 40), BONEW = M([222, 214, 196], 0.5, 26), GILT = M([196, 156, 66], 0.85, 34), CORD = M([230, 226, 214], 0.1, 6, { n: 0.3 }),
    ROUGH = M([112, 106, 104], 0.08, 6, { n: 0.6 }), HEWN = M([150, 146, 150], 0.3, 14), PALL = M([16, 14, 20], 0.05, 4, { n: 0.3 }), DARK = M([6, 5, 8], 0, 1), OAK = M([62, 44, 30], 0.1, 8, { n: 0.4 }), OAKD = M([40, 28, 20], 0.1, 6, { n: 0.3 }), PAGE = M([226, 214, 180], 0.05, 4),
    CALF = M([92, 22, 26], 0.3, 14), PEWTER = M([132, 134, 144], 0.7, 30), CRUST = M([150, 104, 56], 0.05, 4, { n: 0.6 }), IRONM = M([70, 72, 82], 0.7, 28), SHINE = M([255, 232, 180], 0, 1, { e: 1 }), WHITEP = M([226, 222, 210], 0.05, 4);
  function loop(b, f, cx, cy, z, r, n, th, m) { for (var i = 0; i < n; i++) { var a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832; cp(b, f, [cx + cos(a0) * r, cy + sin(a0) * r, z], [cx + cos(a1) * r, cy + sin(a1) * r, z], th, th, m); } }
  /* a key with no teeth, lying flat (y) or hung on a cloth (z) */
  function keyFlat(b, f, x, y, z, s, m) { cp(b, f, [x - 0.02 * s, y, z], [x + 0.2 * s, y, z], 0.012 * s, 0.012 * s, m); for (var i = 0; i < 10; i++) { var a = i / 10 * 6.2832; sp(b, f, [x - 0.07 * s + cos(a) * 0.05 * s, y, z + sin(a) * 0.05 * s], 0.014 * s, m); } }
  /* the shut eye: a pale almond, one dark line across it where the lid has come down, and the lashes under it. On a wall (z fixed). */
  function eyeGlyph(b, f, pt, s, m) { var i, P = [], th = 0.012 * s; for (i = 0; i <= 10; i++) { var t = -1 + i / 5; P.push([t * 0.2 * s, -0.075 * s * (1 - t * t), t]); } for (i = 0; i < 10; i++) cp(b, f, pt(P[i][0], P[i][1]), pt(P[i + 1][0], P[i + 1][1]), th, th, m);
    [-0.8, -0.4, 0, 0.4, 0.8].forEach(function (t) { var x0 = t * 0.2 * s, y0 = -0.075 * s * (1 - t * t), l = 0.07 * s, dx = t * 0.55, n = Math.sqrt(dx * dx + 1); cp(b, f, pt(x0, y0), pt(x0 + dx / n * l, y0 - l / n), th * 0.8, th * 0.35, m); }); }
  function shutEye(b, f, x, y, z, s, pale) { eyeGlyph(b, f, function (u, v) { return [x + u, y + v + 0.04 * s, z]; }, s, pale); }
  function pillar(shaft, vein, cap, stone) { return function (b, c) { var f = K.face(c, 0);
    bx(b, f, -0.2, 0, -0.2, 0.2, 0.1, 0.2, stone); K.lathe(b, f, 0, 0, [[0.1, 0.17], [0.14, 0.17], [0.17, 0.14]], stone, null, { seg: 14 }); K.lathe(b, f, 0, 0, [[0.17, 0.142], [0.185, 0.15], [0.2, 0.142]], cap, null, { seg: 14 });
    K.lathe(b, f, 0, 0, [[0.17, 0.135], [0.6, 0.142], [1.2, 0.13], [1.56, 0.118]], shaft, function (a, v, o) { var w = Math.abs(sin(a * 3 + v * 9 + sin(v * 23) * 1.4)); if (w < 0.07) { o[0] = vein[0]; o[1] = vein[1]; o[2] = vein[2]; } }, { seg: 16 });
    K.lathe(b, f, 0, 0, [[1.53, 0.124], [1.545, 0.132], [1.56, 0.124]], cap, null, { seg: 14 }); K.lathe(b, f, 0, 0, [[1.56, 0.118], [1.6, 0.15], [1.66, 0.19], [1.7, 0.19]], stone, null, { seg: 14 }); bx(b, f, -0.2, 1.7, -0.2, 0.2, 1.76, 0.2, stone);
    sp(b, f, [0, 1.9, 0], 0.14, shaft); loop(b, f, 0, 1.9, 0, 0.142, 12, 0.008, cap); }; }
  /* a hanging: black cloth from a rod, white border, one device, a gilt fringe */
  function hanging(kind) { return function (b, c) { var f = K.face(c, 0), Z = -0.4, i;
    cp(b, f, [-0.42, 1.8, Z], [0.42, 1.8, Z], 0.018, 0.018, GILT); sp(b, f, [-0.44, 1.8, Z], 0.03, GILT); sp(b, f, [0.44, 1.8, Z], 0.03, GILT);
    bx(b, f, -0.37, 0.62, Z - 0.012, 0.37, 1.8, Z + 0.004, WHITEP); bx(b, f, -0.335, 0.655, Z - 0.01, 0.335, 1.765, Z + 0.008, PALL);
    for (i = 0; i < 9; i++) cp(b, f, [-0.34 + i * 0.085, 0.62, Z], [-0.34 + i * 0.085, 0.54, Z], 0.01, 0.006, GILT);
    if (kind === 'eye') { shutEye(b, f, 0, 1.24, Z + 0.012, 1.3, WHITEP); for (i = 0; i < 7; i++) { var a = 0.5 + i * 0.357; cp(b, f, [cos(a) * 0.2, 1.42 + sin(a) * 0.1, Z + 0.012], [cos(a) * 0.29, 1.47 + sin(a) * 0.17, Z + 0.012], 0.007, 0.004, GILT); } }
    else if (kind === 'steps') { bx(b, f, -0.24, 0.86, Z + 0.008, 0.24, 0.98, Z + 0.016, WHITEP); bx(b, f, -0.16, 0.98, Z + 0.008, 0.16, 1.1, Z + 0.016, WHITEP); bx(b, f, -0.08, 1.1, Z + 0.008, 0.08, 1.22, Z + 0.016, WHITEP); bx(b, f, -0.055, 1.38, Z + 0.008, 0.055, 1.49, Z + 0.018, GILT); cp(b, f, [0, 1.74, Z + 0.012], [0, 1.5, Z + 0.012], 0.004, 0.004, WHITEP); }
    else { loop(b, f, 0, 1.46, Z + 0.014, 0.085, 12, 0.016, WHITEP); bx(b, f, -0.016, 0.86, Z + 0.008, 0.016, 1.38, Z + 0.02, WHITEP); sp(b, f, [0, 0.86, Z + 0.014], 0.026, WHITEP); cp(b, f, [-0.2, 1.0, Z + 0.012], [-0.2, 1.3, Z + 0.012], 0.004, 0.004, GILT); sp(b, f, [-0.2, 0.98, Z + 0.012], 0.022, GILT); }
  }; }
  var MODELS = {
    /* the two pillars: one of jet and one of bone-white stone, each with a ball on it. Nobody walks between them without being looked at. */
    pillarjet: [pillar(JET, [96, 94, 112], GILT, M([44, 42, 52], 0.5, 26)), { solid: 1, tall: 1 }],
    pillarbone: [pillar(BONEW, [150, 140, 128], GILT, M([186, 178, 160], 0.35, 18)), { solid: 1, tall: 1 }],
    /* the Chair: three steps, a high back, the shut eye at the top of it, a black cushion nobody is sitting on */
    lodgechair: [function (b, c) { var f = K.face(c, 0);
      bx(b, f, -0.48, 0, -0.46, 0.48, 0.09, 0.4, HEWN); bx(b, f, -0.4, 0.09, -0.46, 0.4, 0.18, 0.26, BONEW); bx(b, f, -0.32, 0.18, -0.46, 0.32, 0.27, 0.12, JET);
      bx(b, f, -0.24, 0.27, -0.4, 0.24, 0.62, 0.02, OAKD); bx(b, f, -0.22, 0.62, -0.38, 0.22, 0.68, 0.02, PALL); bx(b, f, -0.26, 0.27, -0.44, 0.26, 1.86, -0.36, OAK); bx(b, f, -0.2, 0.74, -0.37, 0.2, 1.5, -0.35, PALL);
      bx(b, f, -0.27, 0.62, -0.38, -0.21, 0.9, 0.0, OAK); bx(b, f, 0.21, 0.62, -0.38, 0.27, 0.9, 0.0, OAK); sp(b, f, [-0.24, 0.93, 0.0], 0.04, GILT); sp(b, f, [0.24, 0.93, 0.0], 0.04, GILT);
      bx(b, f, -0.3, 1.86, -0.46, 0.3, 1.94, -0.34, GILT); cp(b, f, [-0.26, 1.94, -0.4], [-0.26, 2.06, -0.4], 0.03, 0.006, GILT); cp(b, f, [0.26, 1.94, -0.4], [0.26, 2.06, -0.4], 0.03, 0.006, GILT);
      shutEye(b, f, 0, 1.66, -0.346, 0.8, BONEW); }, { solid: 1, tall: 1 }],
    /* the stone in the middle of the floor: squared, with a closed book, a key with no teeth, a knotted cord, and beside the book a lump of the rough stone and a cube of the dressed */
    lodgealtar: [function (b, c) { var f = K.face(c, 0), i;
      bx(b, f, -0.34, 0, -0.34, 0.34, 0.08, 0.34, HEWN); bx(b, f, -0.27, 0.08, -0.27, 0.27, 0.66, 0.27, M([120, 116, 122], 0.25, 12, { n: 0.3 })); bx(b, f, -0.31, 0.66, -0.31, 0.31, 0.73, 0.31, HEWN);
      bx(b, f, -0.27, 0.3, 0.27, 0.27, 0.5, 0.276, PALL); shutEye(b, f, 0, 0.4, 0.28, 0.6, BONEW);
      bx(b, f, -0.2, 0.73, -0.16, 0.06, 0.745, 0.12, CALF); bx(b, f, -0.19, 0.745, -0.15, 0.055, 0.79, 0.11, PAGE); bx(b, f, -0.2, 0.79, -0.16, 0.06, 0.805, 0.12, CALF); bx(b, f, -0.09, 0.806, -0.05, -0.05, 0.81, 0.01, GILT);
      keyFlat(b, f, -0.12, 0.745, 0.21, 0.9, IRONM);
      K.rock(b, f, [0.18, 0.775, -0.12], 0.07, 0.05, 0.06, ROUGH, 5); bx(b, f, 0.13, 0.73, 0.06, 0.23, 0.83, 0.16, BONEW);
      for (i = 0; i < 9; i++) sp(b, f, [-0.26 + i * 0.022, 0.738 + (i % 3 === 1 ? 0.012 : 0), -0.24 + sin(i * 0.9) * 0.02], 0.014, CORD); sp(b, f, [-0.17, 0.75, -0.24], 0.024, CORD); }, { solid: 1 }],
    lodgeclotheye: [hanging('eye'), { solid: 1, tall: 1 }],
    lodgeclothsteps: [hanging('steps'), { solid: 1, tall: 1 }],
    lodgeclothkey: [hanging('key'), { solid: 1, tall: 1 }],
    /* the brethren's table: a white runner, a loaf, a pitcher, two cups and a dish of salt */
    lodgeboard: [function (b, c) { var f = K.face(c, 0), i;
      for (i = 0; i < 4; i++) bx(b, f, (i & 1 ? 0.34 : -0.4), 0, (i & 2 ? 0.14 : -0.22), (i & 1 ? 0.4 : -0.34), 0.6, (i & 2 ? 0.2 : -0.16), OAKD); bx(b, f, -0.44, 0.6, -0.26, 0.44, 0.66, 0.24, OAK); bx(b, f, -0.44, 0.662, -0.1, 0.44, 0.668, 0.08, WHITEP); bx(b, f, -0.446, 0.5, -0.1, -0.44, 0.662, 0.08, WHITEP); bx(b, f, 0.44, 0.5, -0.1, 0.446, 0.662, 0.08, WHITEP);
      R3.ball(b, f, [-0.2, 0.72, -0.01], 0.11, 0.06, 0.08, CRUST); cp(b, f, [-0.26, 0.765, -0.03], [-0.14, 0.765, 0.01], 0.008, 0.008, M([96, 60, 30], 0.05, 4));
      K.lathe(b, f, 0.1, -0.03, [[0.668, 0.05], [0.7, 0.07], [0.8, 0.075], [0.88, 0.045], [0.93, 0.04], [0.95, 0.052]], PEWTER, null, { seg: 12 }); cp(b, f, [0.16, 0.9, -0.03], [0.19, 0.76, -0.03], 0.012, 0.012, PEWTER);
      K.lathe(b, f, 0.3, 0.02, [[0.668, 0.03], [0.675, 0.03], [0.69, 0.012], [0.72, 0.012], [0.74, 0.036], [0.79, 0.04]], PEWTER, null, { seg: 10 }); K.lathe(b, f, 0.26, -0.16, [[0.668, 0.03], [0.675, 0.03], [0.69, 0.012], [0.72, 0.012], [0.74, 0.036], [0.79, 0.04]], PEWTER, null, { seg: 10 });
      K.lathe(b, f, -0.02, 0.15, [[0.668, 0.035], [0.685, 0.055], [0.69, 0.05]], PEWTER, null, { seg: 10 }); R3.disc(b, f, [-0.02, 0.688, 0.15], 0.045, WHITEP); }, { solid: 1 }],
    /* the stair down: a stone kerb round a square of dark, four treads going into it, and the leaf of the trap stood open against the wall with its ring hanging */
    lodgehatch: [function (b, c) { var f = K.face(c, 0), i;
      bx(b, f, -0.46, 0, -0.46, 0.46, 0.012, 0.46, DARK);
      bx(b, f, -0.48, 0, -0.48, -0.38, 0.13, 0.48, HEWN); bx(b, f, 0.38, 0, -0.48, 0.48, 0.13, 0.48, HEWN); bx(b, f, -0.48, 0, -0.48, 0.48, 0.13, -0.38, HEWN);
      for (i = 0; i < 4; i++) { var sh = 58 - i * 16; bx(b, f, -0.38, 0.012, 0.3 - i * 0.17, 0.38, 0.1 - i * 0.026, 0.46 - i * 0.17, M([sh, sh - 3, sh + 4], 0.05, 4, { n: 0.3 })); }
      bx(b, f, -0.4, 0.13, -0.5, 0.4, 1.02, -0.44, OAK); for (i = -1; i <= 1; i++) bx(b, f, i * 0.26 - 0.006, 0.14, -0.436, i * 0.26 + 0.006, 1.01, -0.43, OAKD); bx(b, f, -0.4, 0.3, -0.44, 0.4, 0.37, -0.425, IRONM); bx(b, f, -0.4, 0.78, -0.44, 0.4, 0.85, -0.425, IRONM); loop(b, f, 0, 0.56, -0.42, 0.06, 10, 0.012, IRONM);
      cp(b, f, [0.43, 0.13, 0.43], [0.43, 0.92, 0.43], 0.022, 0.018, OAKD); sp(b, f, [0.43, 0.95, 0.43], 0.034, GILT); cp(b, f, [0.43, 0.86, 0.43], [0.43, 0.6, -0.4], 0.01, 0.01, CORD); }, { solid: 1 }],
    /* the stair up, in the lower room: six treads between two cheeks of stone, going up into a square of dark in the wall */
    lodgesteps: [function (b, c) { var f = K.face(c, 0), i;
      bx(b, f, -0.44, 0, -0.5, 0.44, 2.0, -0.42, DARK); bx(b, f, -0.5, 0, -0.5, -0.4, 2.0, -0.3, HEWN); bx(b, f, 0.4, 0, -0.5, 0.5, 2.0, -0.3, HEWN); bx(b, f, -0.5, 1.82, -0.5, 0.5, 2.0, -0.3, HEWN);
      for (i = 0; i < 6; i++) { var sh = 132 - i * 16; bx(b, f, -0.4, 0, 0.34 - i * 0.13, 0.4, 0.14 + i * 0.15, 0.47 - i * 0.13, M([sh, sh - 4, sh + 4], 0.1, 6, { n: 0.3 })); }
      bx(b, f, -0.48, 0, -0.3, -0.4, 0.95, 0.47, HEWN); bx(b, f, 0.4, 0, -0.3, 0.48, 0.95, 0.47, HEWN); cp(b, f, [-0.44, 0.95, 0.44], [-0.44, 1.5, -0.28], 0.012, 0.012, CORD); }, { solid: 1, tall: 1 }],
    /* the coffer in the lower room: rough stone, two iron bands, a black pall with a white fringe laid half over it. Shut. */
    stonecoffer: [function (b, c) { var f = K.face(c, 0), i;
      bx(b, f, -0.42, 0, -0.3, 0.42, 0.46, 0.22, ROUGH); bx(b, f, -0.45, 0.46, -0.33, 0.45, 0.56, 0.25, M([100, 94, 96], 0.1, 6, { n: 0.6 })); bx(b, f, -0.28, 0, -0.31, -0.22, 0.565, 0.26, IRONM); bx(b, f, 0.22, 0, -0.31, 0.28, 0.565, 0.26, IRONM);
      bx(b, f, -0.16, 0.56, -0.34, 0.16, 0.572, 0.26, PALL); bx(b, f, -0.16, 0.2, 0.255, 0.16, 0.57, 0.262, PALL); for (i = 0; i < 6; i++) cp(b, f, [-0.14 + i * 0.056, 0.2, 0.258], [-0.14 + i * 0.056, 0.13, 0.258], 0.008, 0.004, WHITEP); shutEye(b, f, 0, 0.4, 0.266, 0.5, WHITEP); }, { solid: 1 }],
    /* and open: the lid stood back against the wall, the pall on the floor, and in it a piece of plain grey rock that is giving off its own light */
    stonecofferopen: [function (b, c) { var f = K.face(c, 0), i;
      bx(b, f, -0.42, 0, -0.3, 0.42, 0.46, 0.22, ROUGH); bx(b, f, -0.36, 0.3, -0.24, 0.36, 0.47, 0.16, DARK); bx(b, f, -0.28, 0, -0.31, -0.22, 0.47, 0.23, IRONM); bx(b, f, 0.22, 0, -0.31, 0.28, 0.47, 0.23, IRONM);
      bx(b, f, -0.45, 0.2, -0.47, 0.45, 0.98, -0.37, M([100, 94, 96], 0.1, 6, { n: 0.6 })); bx(b, f, -0.28, 0.2, -0.372, -0.22, 0.98, -0.36, IRONM); bx(b, f, 0.22, 0.2, -0.372, 0.28, 0.98, -0.36, IRONM);
      bx(b, f, -0.2, 0, 0.24, 0.24, 0.012, 0.46, PALL); for (i = 0; i < 6; i++) cp(b, f, [-0.18 + i * 0.076, 0.008, 0.46], [-0.18 + i * 0.076, 0.008, 0.49], 0.006, 0.004, WHITEP);
      K.rock(b, f, [0, 0.4, -0.04], 0.17, 0.12, 0.13, M([190, 184, 172], 0.2, 10, { n: 0.5, e: 0.35 }), 7); sp(b, f, [0, 0.5, -0.04], 0.05, SHINE); }, { solid: 1, light: [255, 226, 170, 3.4] }],
    /* what a man is: a skull, an hourglass run out, one candle. On a small table in the corner of the lower room. */
    mementotable: [function (b, c) { var f = K.face(c, 0), i, GL = M([170, 190, 200], 0.9, 40);
      for (i = 0; i < 4; i++) bx(b, f, (i & 1 ? 0.2 : -0.26), 0, (i & 2 ? 0.14 : -0.2), (i & 1 ? 0.26 : -0.2), 0.56, (i & 2 ? 0.2 : -0.14), OAKD); bx(b, f, -0.3, 0.56, -0.24, 0.3, 0.61, 0.24, OAK); bx(b, f, -0.3, 0.612, -0.24, 0.3, 0.616, 0.24, PALL);
      K.skull(b, f, [-0.1, 0.71, 0.0], 0.085, BONEW);
      bx(b, f, 0.09, 0.616, -0.13, 0.21, 0.632, -0.01, OAKD); bx(b, f, 0.09, 0.83, -0.13, 0.21, 0.846, -0.01, OAKD); K.lathe(b, f, 0.15, -0.07, [[0.632, 0.045], [0.71, 0.04], [0.735, 0.008], [0.76, 0.04], [0.83, 0.045]], GL, null, { seg: 10 }); K.lathe(b, f, 0.15, -0.07, [[0.634, 0.04], [0.68, 0.03], [0.7, 0.004]], M([200, 180, 130], 0.05, 4), null, { seg: 8 });
      for (i = 0; i < 3; i++) cp(b, f, [0.15 + cos(i * 2.094) * 0.05, 0.632, -0.07 + sin(i * 2.094) * 0.05], [0.15 + cos(i * 2.094) * 0.05, 0.83, -0.07 + sin(i * 2.094) * 0.05], 0.006, 0.006, OAKD);
      K.candle(b, f, [0.12, 0.616, 0.14], 0.16, [255, 200, 120]); R3.disc(b, f, [0.12, 0.618, 0.14], 0.045, PEWTER); }, { solid: 1, light: [255, 196, 120, 2.4] }]
  };
  try { D.ROOMS.addModels(MODELS); } catch (e) { COY.lodgeError = e; }
  /* the mark on the floor of the lower room: a white ring, a black field, the shut eye, and three points */
  R3.addProp('lodgecircle', function (b, c) { var f = K.face(c, 0), i, d = function (r, m, y) { R3.disc(b, f, [0, y, 0], r, m); };
    d(1.12, WHITEP, 0.004); d(1.04, PALL, 0.006); d(0.74, WHITEP, 0.008); d(0.7, PALL, 0.01);
    eyeGlyph(b, f, function (u, v) { return [u, 0.014, -v - 0.08]; }, 2.1, WHITEP);
    for (i = 0; i < 3; i++) { var a = -1.5708 + i * 2.0944; R3.disc(b, f, [cos(a) * 0.89, 0.012, sin(a) * 0.89], 0.07, GILT); }
    for (i = 0; i < 24; i++) { var a2 = i / 24 * 6.2832; if (i % 8 === 6) continue; bx(b, f, cos(a2) * 0.89 - 0.014, 0.011, sin(a2) * 0.89 - 0.014, cos(a2) * 0.89 + 0.014, 0.014, sin(a2) * 0.89 + 0.014, WHITEP); } });
  R3.PROP_FLAT.lodgecircle = 1.3;
  O.props = Object.keys(MODELS).concat(['lodgecircle']);

  // ------------------------------------------------------------------ the brethren: one robe, many peoples
  var BLACK = [20, 18, 24], WHITE = [226, 222, 210];
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function raceP(id, fallback) { var d = D.FOES[id]; return d && d.P ? d.P : fallback; }
  var ROBE = { garb: 'robe', robe: BLACK, top: BLACK, legs: [16, 14, 20], trim: WHITE, hood: 1, cloak: null, hat: null, pauldron: 0, spikes: 0, shield: 0, quiver: 0, collar: 0, paint: null, pendant: 2, glowWeapon: null },
    GOWN = { breast: 1, fit: 8, fitCol: BLACK, garb: 'fine', top: BLACK, legs: [16, 14, 20], trim: WHITE, hood: 0, cloak: null, hat: null, shield: 0, quiver: 0, pendant: 2, lip: [120, 14, 34], shoulder: 0.9, glowWeapon: null };
  var KIN = {
    human: [{ skin: [206, 170, 140], hairCol: [50, 40, 34], beard: 2 }, ROBE, 'longsword', 0, 'a man'], humanf: [{ skin: [228, 196, 172], hairCol: [26, 20, 24], hair: 2, hstyle: 2 }, GOWN, 'scimitar', 1, 'a woman'],
    orc: [raceP('orc', { skin: [96, 132, 70], tusk: 1, bulk: 1.3 }), ROBE, 'mace', 0, 'an orc'], dwarf: [raceP('dwarf', { h: 0.74, bulk: 1.4, beard: 3 }), mix(ROBE, { hood: 0 }), 'warhammer', 0, 'a dwarf'],
    elf: [raceP('highelf', { skin: [236, 214, 196], ears: 1 }), mix(ROBE, { hood: 0 }), 'longsword', 0, 'an elf'], elff: [mix(raceP('highelf', { skin: [236, 214, 196], ears: 1 }), { hair: 2, hstyle: 2, beard: 0 }), GOWN, 'longsword', 1, 'an elf'],
    darkelf: [mix(raceP('darkelf', { skin: [74, 62, 104], ears: 1 }), { hair: 2, hstyle: 4, beard: 0 }), GOWN, 'scimitar', 1, 'a dark elf'],
    faun: [raceP('faun', { hoof: 1, horns: 'ram' }), mix(ROBE, { hood: 0 }), 'spear', 0, 'a faun'], minotaur: [raceP('minotaur', { bulk: 1.45, horns: 'bull' }), mix(ROBE, { hood: 0 }), 'greataxe', 0, 'a minotaur'],
    goblin: [raceP('goblin', { h: 0.68, skin: [90, 140, 70], ears: 1 }), ROBE, 'dagger', 0, 'a goblin'], gnome: [raceP('gnome', { h: 0.56, head: 1.42, beard: 2 }), mix(ROBE, { hood: 0 }), 'dagger', 0, 'a gnome'],
    kobold: [raceP('kobold', { h: 0.64, snout: 0.85, scales: { belly: [220, 170, 110] } }), mix(ROBE, { hood: 0 }), 'spear', 0, 'a kobold']
  };
  O.kin = KIN;
  Object.keys(KIN).forEach(function (k) { var q = KIN[k], id = 'lodgekin_' + k, P = mix(mix(q[0], q[1]), { weapon: q[2] }); if (D.FOES[id]) return;
    D.FOES[id] = { id: id, n: q[3] ? 'sister of the lodge' : 'brother of the lodge', rig: 'human', P: P, lv: 9, hp: 64, dmg: [6, 12], spd: O.spd, ac: O.ac, ai: 'melee', tags: 'human lodgekin', noWand: 1, fem: q[3], kinOf: q[4],
      lore: 'Of the First Stone. What it was before it knocked is not asked, and what it is outside this room is not said.' }; });
  /* one who was of them and talked: no cord, no pendant, the robe gone grey */
  if (!D.FOES.lodgeforsworn) D.FOES.lodgeforsworn = { id: 'lodgeforsworn', n: 'forsworn brother', rig: 'human', P: mix(mix(KIN.human[0], ROBE), { robe: [70, 66, 70], top: [70, 66, 70], trim: [70, 66, 70], pendant: 0, weapon: 'longsword', stoop: 0.25 }), lv: 7, hp: 54, dmg: [6, 12], spd: 3.2, ac: 2, ai: 'melee', tags: 'human', noWand: 1,
    lore: 'He knocked, and carried, and then he talked. The lodge does not hunt its own. It asks a stranger to.' };

  // ------------------------------------------------------------------ which floors
  var ROAD = null; function road() { if (!ROAD) { ROAD = []; D.MAIN.forEach(function (a) { var n = D.floorsOf(a); for (var i = 0; i < n; i++) ROAD.push(a + '#' + i); }); } return ROAD; }
  O.road = road;
  /* v0.43: SEVEN lodges in a sentence, all of them under the ground. The first is always in the zone above the torturers (so it is the first
     one met); the other six are in six of the built zones further up, a floor of each. Which floors is settled by the sentence, not by play. */
  var PLANS = {};
  function underground() { return D.MAIN.filter(function (a) { return !D.AREA[a].out; }); }
  function plan(seed) { if (PLANS[seed]) return PLANS[seed]; var P = {}, ug = underground(), rng = COY.RNG(COY.hashStr(seed + ':lodges')), first = ug[2], rest;
    if (first) P[first + '#' + rng.int(0, Math.min(O.firstBy, D.floorsOf(first)) - 1)] = 1;
    rest = rng.shuffle(ug.slice(3).filter(function (a) { return !/cave|tunnel|pit|canyon/.test(D.AREA[a].style); })).slice(0, O.total - 1);
    rest.forEach(function (a) { P[a + '#' + rng.int(0, D.floorsOf(a) - 1)] = 1; }); PLANS[seed] = P; return P; }
  O.plan = plan;
  g.lodgeOn = function (seed, fid) { return !!plan(seed)[fid]; };
  /* a floor that was to have one and could not be cut passes it to the next level of the same zone, so that seven is seven */
  function wanted(run, fid) { if (!run || !fid) return false; if (plan(run.seed)[fid]) return true; var a = String(fid).split('#'), i = +a[1]; if (!(i > 0) || D.MAIN.indexOf(a[0]) < 0) return false; var prev = a[0] + '#' + (i - 1); if (!wanted(run, prev)) return false; return !cutOn(run, prev); }
  function cutOn(run, fid) { run.lodgeCut = run.lodgeCut || {}; if (run.lodgeCut[fid] !== undefined) return !!run.lodgeCut[fid]; var W = run.world, F2 = W && W.floors && W.floors[fid]; if (!F2) { try { F2 = COY.genFloor(run, fid); } catch (e) { F2 = null; } } run.lodgeCut[fid] = F2 && F2.chapter ? 1 : 0; return !!run.lodgeCut[fid]; }
  g.lodgeWanted = wanted;
  /* every floor of this sentence that has a lodge, in the order of the road */
  g.lodgeFloors = function (run) { run = run || g.run; var out = []; if (!run) return out; road().forEach(function (fid) { if (wanted(run, fid) && cutOn(run, fid)) out.push(fid); }); return out; };
  /* the next floor up the road, after this one, where they keep a lodge (or null) */
  g.nextLodge = function (fid) { var L = road(), h = L.indexOf(fid), run = g.run, all, i; if (h < 0 || !run) return null; all = g.lodgeFloors(run); for (i = 0; i < all.length; i++) if (L.indexOf(all[i]) > h) return all[i]; return null; };

  // ------------------------------------------------------------------ cutting it
  function solidBlock(F, rng) { var n = F.n, t, x, y, S = O.lowerSize, aw = O.away;
    for (t = 0; t < 2600; t++) { var sz = S[t < 900 ? t % 2 : t % S.length], w = sz[0], h = sz[1], x0 = rng.int(aw + 2, n - w - aw - 3), y0 = rng.int(aw + 2, n - h - aw - 3), ok = true;
      for (y = y0 - aw; y < y0 + h + aw && ok; y++) for (x = x0 - aw; x < x0 + w + aw; x++) if (!F.wall[y * n + x]) { ok = false; break; }
      if (ok) return { x: x0, y: y0, w: w, h: h }; } return null; }
  /* v0.43: where there is no rock to cut into (the pit is a cave), the lodge is BUILT: a block of wall is raised on open ground, with the room inside it.
     Nothing may stand on the ground it takes, and everything that could be walked to before can be walked to after. */
  function plotOpen(F, rng, sizes, sealed, avoid, minD) { var n = F.n, t, x, y, i, occ = F._lodgeOcc;
    if (!occ) { occ = F._lodgeOcc = new Uint8Array(n * n); var mark = function (q, r) { if (!q || q.x === undefined) return; var qx = fl(q.x), qy = fl(q.y), ax, ay; for (ay = -r; ay <= r; ay++) for (ax = -r; ax <= r; ax++) { var px = qx + ax, py = qy + ay; if (px >= 0 && py >= 0 && px < n && py < n) occ[py * n + px] = 1; } };
      /* loose clutter can be cleared off the ground; anything that is somebody's, or does something, cannot */
      F.props.forEach(function (q) { if (q.room || q.chapter || q.stash || q.stashSet || q.mat || (D.ROOM_ACTS && D.ROOM_ACTS[q.id]) || (D.THINGS && D.THINGS.holds && D.THINGS.holds[q.id]) || (D.WATER && D.WATER.at && D.WATER.at[q.id])) mark(q, 1); }); (F.objs || []).forEach(function (q) { mark(q, 2); }); (F.portals || []).forEach(function (q) { mark(q, 3); }); F.items.forEach(function (q) { mark(q, 0); }); F.spawn.foes.forEach(function (q) { mark(q, 0); }); F.spawn.npcs.forEach(function (q) { mark(q, 3); });
      (F.perils || []).forEach(function (q) { mark(q, 2); }); (F.lairs || []).forEach(function (q) { mark(q, 2); }); (F.events || []).forEach(function (q) { mark(q, q.rad || 4); }); (F.lore || []).forEach(function (q) { mark(q, 1); }); (F.traps || []).forEach(function (q) { mark(q, 0); }); mark(F.start, 6); if (F.exit) mark(F.exit, 4); if (F.end) mark(F.end, 4); for (var k in F.doors) mark(F.doors[k], 2); }
    var base = new Int16Array(n * n); F.bfs(fl(F.start.x), fl(F.start.y), base, 0, function () { return true; }); var R0 = 0; for (i = 0; i < n * n; i++) if (base[i] >= 0) R0++;
    var after = new Int16Array(n * n);
    for (t = 0; t < 500; t++) { var sz = sizes[t % sizes.length], w = sz[0], h = sz[1], x0 = rng.int(5, n - w - 8), y0 = rng.int(5, n - h - 8), ok = true, lost = 0;
      if (avoid && x0 - 3 < avoid.x + avoid.w + 4 && x0 + w + 3 > avoid.x - 4 && y0 - 3 < avoid.y + avoid.h + 4 && y0 + h + 3 > avoid.y - 4) continue;
      for (y = y0 - 2; y <= y0 + h + 1 && ok; y++) for (x = x0 - 2; x <= x0 + w + 1; x++) { i = y * n + x; var inner = x >= x0 - 1 && x <= x0 + w && y >= y0 - 1 && y <= y0 + h; if (F.wall[i] || occ[i] || (F.water && F.water[i]) || F.room[i] || (inner ? (!F.block[i] && !(base[i] >= 0)) : (F.block[i] || !(base[i] >= (minD || 0))))) { ok = false; break; } }
      if (!ok) continue;
      for (y = y0 - 1; y <= y0 + h; y++) for (x = x0 - 1; x <= x0 + w; x++) { F.wall[y * n + x] = 1; if (base[y * n + x] >= 0) lost++; }
      F.bfs(fl(F.start.x), fl(F.start.y), after, 0, function () { return true; }); var R1 = 0; for (i = 0; i < n * n; i++) if (after[i] >= 0) R1++;
      if (R1 !== R0 - lost) { for (y = y0 - 1; y <= y0 + h; y++) for (x = x0 - 1; x <= x0 + w; x++) F.wall[y * n + x] = 0; continue; }
      F.props = F.props.filter(function (q) { var inB = q.x >= x0 - 1 && q.x < x0 + w + 1 && q.y >= y0 - 1 && q.y < y0 + h + 1; if (inB) F.block[fl(q.y) * n + fl(q.x)] = 0; return !inB; });
      F.lights = F.lights.filter(function (q) { return !(q.x >= x0 - 1 && q.x < x0 + w + 1 && q.y >= y0 - 1 && q.y < y0 + h + 1); });
      F.built = (F.built || []).concat([{ x: x0 - 1, y: y0 - 1, w: w + 2, h: h + 2 }]);
      if (sealed) return { x: x0, y: y0, w: w, h: h, built: 1 };
      var id = Math.min(249, (F.chambers ? F.chambers.length : 0) + 1), sides = rng.shuffle([[0, -1], [0, 1], [-1, 0], [1, 0]]), s, c = null;
      for (s = 0; s < 4 && !c; s++) { var ox = -sides[s][0], oy = -sides[s][1], dX = sides[s][0] ? (sides[s][0] < 0 ? x0 - 1 : x0 + w) : x0 + (w >> 1), dY = sides[s][1] ? (sides[s][1] < 0 ? y0 - 1 : y0 + h) : y0 + (h >> 1); if (!(after[(dY - oy) * n + dX - ox] >= 0)) continue;
        for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) { F.wall[y * n + x] = 0; F.room[y * n + x] = id; }
        F.wall[dY * n + dX] = 0; F.room[dY * n + dX] = id; var door = F.doors[dY * n + dX] = { x: dX, y: dY, state: 'closed', found: true, bars: false, key: null, pick: 0, vert: ox !== 0 };
        c = { x: x0, y: y0, w: w, h: h, dx: dX, dy: dY, vert: ox !== 0, kind: 'den', def: {}, door: door, ox: ox, oy: oy, built: 1 }; if (F.chambers) F.chambers.push(c); }
      if (c) return c; for (y = y0 - 1; y <= y0 + h; y++) for (x = x0 - 1; x <= x0 + w; x++) F.wall[y * n + x] = 0; F.built.pop(); }
    return null; }
  function unbuild(F, q) { var n = F.n, x, y; if (!q || !q.built) return; for (y = q.y - 1; y <= q.y + q.h; y++) for (x = q.x - 1; x <= q.x + q.w; x++) { F.wall[y * n + x] = 0; F.room[y * n + x] = 0; } if (q.dx !== undefined) { delete F.doors[q.dy * n + q.dx]; if (F.chambers && F.chambers[F.chambers.length - 1] === q) F.chambers.pop(); } }
  function fill(F, c) { var n = F.n, x, y; for (y = c.y; y < c.y + c.h; y++) for (x = c.x; x < c.x + c.w; x++) { F.wall[y * n + x] = 1; F.room[y * n + x] = 0; } F.wall[c.dy * n + c.dx] = 1; F.room[c.dy * n + c.dx] = 0; delete F.doors[c.dy * n + c.dx]; if (F.chambers && F.chambers[F.chambers.length - 1] === c) F.chambers.pop(); }
  function build(F, rng) { var n = F.n, c = null, i, x, y, far = F.pathLen || 30;
    var open = new Int16Array(n * n); F.bfs(fl(F.start.x), fl(F.start.y), open, 0, function (d) { return !!d.imp || d.state === 'closed'; });
    /* the lower room is found first: in rock where there is rock, and where there is none a block is built for it */
    var lo = solidBlock(F, rng) || plotOpen(F, rng, O.lowerSize.slice(1), true, null, 6); if (!lo) return null;
    for (i = 0; i < O.upper.length * 5 && !c; i++) { var sz = O.upper[i % O.upper.length]; c = COY.carveRoom(F, rng, sz[0], sz[1], Math.max(8, far * (i < O.upper.length * 2 ? 0.3 : 0.12))); if (!c) continue;
      var near = c.x - 2 < lo.x + lo.w + O.away && c.x + c.w + 2 > lo.x - O.away && c.y - 2 < lo.y + lo.h + O.away && c.y + c.h + 2 > lo.y - O.away;
      var crowded = false, qx, qy; for (qy = -1; qy <= 1; qy++) for (qx = -1; qx <= 1; qx++) { var qi = (c.dy + qy) * n + c.dx + qx; if ((F.block[qi] && !F.wall[qi]) || (F.doors[qi] && (qx || qy))) crowded = true; }   /* never a door beside somebody else's furniture, or beside another door */
      if (near || crowded || !(open[(c.dy - c.oy) * n + c.dx - c.ox] >= 0)) { fill(F, c); c = null; } }
    if (!c) c = plotOpen(F, rng, O.upper, false, lo, Math.max(8, far * 0.15));
    if (!c) { unbuild(F, lo); return null; }
    c.kind = 'lodge'; var d = c.door; d.state = 'closed'; d.key = null; d.pick = 0; d.found = true; d.bars = false; d.chapter = 1;
    for (y = lo.y; y < lo.y + lo.h; y++) for (x = lo.x; x < lo.x + lo.w; x++) { F.wall[y * n + x] = 0; F.room[y * n + x] = 250; }
    /* black and white, both rooms */
    F.gcol = F.gcol || {}; F.gcol[GW] = O.white.slice(); F.gcol[GB] = O.black.slice();
    [c, lo].forEach(function (q) { for (y = q.y; y < q.y + q.h; y++) for (x = q.x; x < q.x + q.w; x++) F.ground[y * n + x] = ((x + y) & 1) ? GW : GB; });
    /* nothing of the floor's own is in either room */
    var inAny = function (px, py) { return (px >= c.x && py >= c.y && px < c.x + c.w && py < c.y + c.h) || (px >= lo.x && py >= lo.y && px < lo.x + lo.w && py < lo.y + lo.h); };
    F.spawn.foes = F.spawn.foes.filter(function (q) { return !inAny(q.x, q.y); }); F.spawn.npcs = F.spawn.npcs.filter(function (q) { return !inAny(q.x, q.y); }); F.items = F.items.filter(function (q) { return !inAny(q.x, q.y); });
    var used = {}, key = function (px, py) { return px + ',' + py; }, take = function (px, py) { used[key(px, py)] = 1; }, pal = D.ROOMS.paletteOf(F.area || '');
    var put = function (id, px, py, side, extra) { if (!R3.propFn(id) || used[key(px, py)] || F.block[py * n + px] || F.wall[py * n + px]) return null; var p = { id: id, v: (D.ROOMS.models || {})[id] ? pal : 0, x: px + 0.5, y: py + 0.5, rot: side === undefined || side === null ? 0 : (D.ROOMS.rotFor[side] + (D.ROOMS.flip[id] ? 2 : 0)) % 4, room: 'lodge', chapter: 1 }; if (side !== undefined && side !== null) p.side = side; if (extra) for (var k in extra) p[k] = extra[k]; F.props.push(p); take(px, py); if (R3.PROP_SOLID[id]) F.block[py * n + px] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) { p.ltR = { x: p.x, y: p.y, r: lt[3], c: lt, warm: true, fire: true }; F.lights.push(p.ltR); } return p; };
    // ---- the upper room. Sides: 0 the north wall, 1 west, 2 south, 3 east. Whatever has a face stands against the north or the west wall, where the face can be seen.
    var doorSide = c.oy > 0 ? 0 : c.oy < 0 ? 2 : c.ox > 0 ? 1 : 3, chairSide = doorSide === 0 ? 1 : doorSide === 1 ? 0 : doorSide === 2 ? 0 : 1, clothSide = chairSide === 0 ? 1 : 0;
    var inx = c.dx + c.ox, iny = c.dy + c.oy; take(inx, iny); take(inx + c.ox, iny + c.oy);
    var along = function (side) { var a = [], q; if (side === 0) for (q = c.x; q < c.x + c.w; q++) a.push([q, c.y]); else if (side === 2) for (q = c.x; q < c.x + c.w; q++) a.push([q, c.y + c.h - 1]); else if (side === 1) for (q = c.y; q < c.y + c.h; q++) a.push([c.x, q]); else for (q = c.y; q < c.y + c.h; q++) a.push([c.x + c.w - 1, q]); return a; };
    var notDoor = function (t) { return Math.max(Math.abs(t[0] - c.dx), Math.abs(t[1] - c.dy)) > 1; };   /* nothing solid in any of the eight squares round the door */
    var cw = along(chairSide), mid = cw.length >> 1, chairT = cw[mid];
    /* the Chair between the two pillars */
    put('lodgechair', chairT[0], chairT[1], chairSide); if (cw[mid - 1] && notDoor(cw[mid - 1])) put('pillarbone', cw[mid - 1][0], cw[mid - 1][1], chairSide); if (cw[mid + 1] && notDoor(cw[mid + 1])) put('pillarjet', cw[mid + 1][0], cw[mid + 1][1], chairSide);
    /* the stair down in the corner where the chair wall meets the hanging wall; a light in the chair wall's other corner */
    var hatchT = [c.x, c.y], lampT = chairSide === 0 ? [c.x + c.w - 1, c.y] : [c.x, c.y + c.h - 1];
    if (!notDoor(hatchT)) { var sw = hatchT; hatchT = lampT; lampT = sw; } if (!notDoor(hatchT)) return undo(F, c, lo);
    var hatch = put('lodgehatch', hatchT[0], hatchT[1], chairSide); if (!hatch) return undo(F, c, lo);
    if (notDoor(lampT)) put('candlestand', lampT[0], lampT[1], chairSide);
    /* the three hangings down the other face wall, a square apart */
    var hw = along(clothSide).filter(function (t) { return notDoor(t) && !used[key(t[0], t[1])]; }), cloths = ['lodgeclotheye', 'lodgeclothsteps', 'lodgeclothkey'], ci = 0, lastC = -9;
    hw.forEach(function (t, k) { if (ci >= cloths.length || k < 1 || k - lastC < 2) return; if (put(cloths[ci], t[0], t[1], clothSide)) { ci++; lastC = k; } });
    /* the table against the south or the east wall, whichever the door is not in; a bench or two; a second light */
    var lowSide = doorSide === 2 ? 3 : 2, lw = along(lowSide).filter(function (t) { return notDoor(t) && !used[key(t[0], t[1])]; }), bt = lw[lw.length >> 1], board = bt ? put('lodgeboard', bt[0], bt[1], lowSide) : null;
    var otherLow = lowSide === 2 ? 3 : 2, ow = along(otherLow).filter(function (t) { return notDoor(t) && !used[key(t[0], t[1])] && Math.abs(t[0] - c.dx) + Math.abs(t[1] - c.dy) > 2; });
    if (ow.length > 2) put('bench', ow[ow.length >> 1][0], ow[ow.length >> 1][1], otherLow);
    var corner = [c.x + c.w - 1, c.y + c.h - 1]; if (notDoor(corner) && !used[key(corner[0], corner[1])]) put('candlestand', corner[0], corner[1], lowSide);
    /* the stone, in the middle of the floor */
    var cx = c.x + (c.w >> 1), cy = c.y + (c.h >> 1), altar = null; if (!used[key(cx, cy)] && c.w >= 6 && c.h >= 5) altar = put('lodgealtar', cx, cy);
    // ---- who stands where, above
    var roster = [], freeIn = function (px, py, q) { return px > q.x - 1 && py > q.y - 1 && px < q.x + q.w && py < q.y + q.h && !used[key(px, py)] && !F.block[py * n + px] && !F.wall[py * n + px]; };
    var stand = function (role, px, py, low) { take(px, py); roster.push({ role: role, x: px + 0.5, y: py + 0.5, low: low ? 1 : 0 }); };
    var px = c.ox ? 0 : 1, py = c.ox ? 1 : 0, dwT = null; [[1, 1], [-1, 1], [1, 2], [-1, 2], [2, 1], [-2, 1]].some(function (o) { var tx = inx + px * o[0] + c.ox * (o[1] - 1), ty = iny + py * o[0] + c.oy * (o[1] - 1); if (freeIn(tx, ty, c)) { dwT = [tx, ty]; return true; } return false; });
    if (!dwT) return undo(F, c, lo); stand('doorward', dwT[0], dwT[1]);
    var alT = null; if (board) { var bxT = fl(board.x), byT = fl(board.y); [[lowSide === 2 ? 0 : -1, lowSide === 2 ? -1 : 0], [lowSide === 2 ? 1 : -1, lowSide === 2 ? -1 : 1], [lowSide === 2 ? -1 : -1, lowSide === 2 ? -1 : -1]].some(function (o) { var tx = bxT + o[0], ty = byT + o[1]; if (freeIn(tx, ty, c)) { alT = [tx, ty]; return true; } return false; }); }
    if (alT) stand('almoner', alT[0], alT[1]);
    /* where you stand to go down, and where you come up */
    var upT = null; [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1]].some(function (o) { var tx = hatchT[0] + o[0], ty = hatchT[1] + o[1]; if (freeIn(tx, ty, c)) { upT = [tx, ty]; return true; } return false; }); if (!upT) return undo(F, c, lo); take(upT[0], upT[1]);
    // ---- the lower room
    var stepsT = [lo.x + 1, lo.y], steps = put('lodgesteps', stepsT[0], stepsT[1], 0); if (!steps) return undo(F, c, lo); var downT = [stepsT[0], stepsT[1] + 1]; take(downT[0], downT[1]);
    var lcx = lo.x + (lo.w >> 1), lcy = lo.y + (lo.h >> 1), cofT = [Math.max(lcx, stepsT[0] + 2), lo.y], coffer = put('stonecoffer', cofT[0], cofT[1], 0);
    put('lodgeclotheye', Math.min(lo.x + lo.w - 1, cofT[0] + 2), lo.y, 0); put('candlestand', lo.x + lo.w - 1, lo.y + lo.h - 1, 2); put('candlestand', lo.x, lo.y + lo.h - 1, 2);
    ['chainedbooks', 'scrollrack', 'bookshelf'].forEach(function (id, k) { var ty = lo.y + 1 + k * 2; if (ty < lo.y + lo.h - 1) put(id, lo.x, ty, 1); });
    put('mementotable', lo.x + lo.w - 1, lo.y + 1, 3);
    F.props.push({ id: 'lodgecircle', v: 0, x: lcx + 0.5, y: lcy + 0.5, rot: 0, room: 'lodge', chapter: 1, mark: 0 });
    stand('elder', cofT[0], cofT[1] + 1, 1);
    var ring = [[-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2], [-2, 1], [2, 1], [-1, -1], [1, -1]], placed = 0; ring.forEach(function (o) { if (placed >= O.below) return; var tx = lcx + o[0], ty = lcy + o[1]; if (freeIn(tx, ty, lo) && !(tx === downT[0] && ty === downT[1])) { stand('brother', tx, ty, 1); placed++; } });
    /* who they are: no two of the same people until the peoples run out; names from the three wells */
    var kinds = rng.shuffle(O.races.slice()), ki = 0, namesUsed = {}; roster.forEach(function (m) { var k = m.role === 'elder' ? (rng() < 0.5 ? 'human' : 'elf') : m.role === 'almoner' ? (rng() < 0.6 ? 'humanf' : 'elff') : kinds[ki++ % kinds.length], fem = KIN[k][3]; m.kin = k; m.fem = fem; var nm0, tries = 0; do { nm0 = D.personName(rng, fem ? 1 : 0); } while (namesUsed[nm0] && tries++ < 12); namesUsed[nm0] = 1; m.nm = (m.role === 'elder' ? 'Elder ' : '') + (fem ? 'Sister ' : 'Brother ') + nm0; });
    /* the way through the upper room is open: door, Doorward, table, stair. If the stone is in the way, the stone goes. */
    var reach = function () { var seen = {}, st = [[inx, iny]], k = 0; seen[key(inx, iny)] = 1; while (k < st.length) { var a = st[k++]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var ax = a[0] + o[0], ay = a[1] + o[1]; if (ax < c.x || ay < c.y || ax >= c.x + c.w || ay >= c.y + c.h || seen[key(ax, ay)] || F.block[ay * n + ax] || F.wall[ay * n + ax]) return; seen[key(ax, ay)] = 1; st.push([ax, ay]); }); } return seen[key(upT[0], upT[1])] && seen[key(dwT[0], dwT[1])] && (!alT || seen[key(alT[0], alT[1])]); };
    if (!reach() && altar) { F.block[fl(altar.y) * n + fl(altar.x)] = 0; F.props.splice(F.props.indexOf(altar), 1); altar = null; } if (!reach()) return undo(F, c, lo);
    F.chapter = { x: c.x, y: c.y, w: c.w, h: c.h, dx: c.dx, dy: c.dy, ox: c.ox, oy: c.oy, lo: lo, hatch: { x: hatch.x, y: hatch.y }, steps: { x: steps.x, y: steps.y }, up: { x: upT[0] + 0.5, y: upT[1] + 0.5 }, down: { x: downT[0] + 0.5, y: downT[1] + 0.5 }, coffer: coffer ? { x: coffer.x, y: coffer.y } : null, roster: roster };
    F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; }); return F.chapter; }
  /* a lodge that could not be laid out is not half built: both rooms are filled in again */
  function undo(F, c, lo) { var n = F.n, x, y; F.props = F.props.filter(function (p) { if (!p.chapter) return true; if (R3.PROP_SOLID[p.id]) F.block[fl(p.y) * n + fl(p.x)] = 0; if (p.ltR) { var li = F.lights.indexOf(p.ltR); if (li >= 0) F.lights.splice(li, 1); } return false; });
    for (y = lo.y; y < lo.y + lo.h; y++) for (x = lo.x; x < lo.x + lo.w; x++) { F.wall[y * n + x] = 1; F.room[y * n + x] = 0; } fill(F, c); if (c.built) unbuild(F, c); if (lo.built) unbuild(F, lo); return null; }
  var gen0 = COY.genFloor; COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { if (F && !F.chapterDone && run && fid !== run.startFid && D.MAIN.indexOf(String(fid).split('#')[0]) >= 0 && wanted(run, fid)) { F.chapterDone = 1; build(F, COY.RNG((F.seed ^ 0x57a1e) >>> 0)); delete F._lodgeOcc; run.lodgeCut = run.lodgeCut || {}; run.lodgeCut[fid] = F.chapter ? 1 : 0; } } catch (e) { COY.lodgeError = COY.lodgeError || e; }
    return F; };
  O.build = build;

  // ------------------------------------------------------------------ where you are
  function inRect(q, x, y) { return !!q && x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h; }
  g.inLodge = function (e) { e = e || g.p; var C = g.F && g.F.chapter; return !!C && !!e && inRect(C, e.x, e.y); };
  g.inLower = function (e) { e = e || g.p; var C = g.F && g.F.chapter; return !!C && !!e && inRect(C.lo, e.x, e.y); };
  g.lodgeMembers = function (all) { return g.foes.filter(function (e) { return e.brother === 1 && (all || !e.dead); }); };

  // ------------------------------------------------------------------ the people are set down the first time you come to the floor
  function people(F) { var C = F.chapter; if (!C || C.spawned) return; C.spawned = 1;
    C.roster.forEach(function (m, i) { var e = g.spawnFoe('lodgekin_' + m.kin, m.x, m.y, { noElite: 1, plain: 1, noWand: 1, noBrother: 1 }); if (!e || e.dead) return;
      e.x = m.x; e.y = m.y; e.home = { x: m.x, y: m.y }; e.brother = 1; e.role = m.role; e.low = m.low; e.n = m.nm; e.kin = m.kin; e.kinOf = KIN[m.kin][4]; e.fem = m.fem; e.aware = 0; e.wand = null; e.bow = null; e.mi = i; if (g.proper) g.proper(m.nm);
      e.ang = Math.atan2((m.low ? C.lo.y + C.lo.h / 2 : C.y + C.h / 2) - m.y, (m.low ? C.lo.x + C.lo.w / 2 : C.x + C.w / 2) - m.x); }); }
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments); try { if (g.F && g.F.chapter) { people(g.F); g.lodgeMembers(true).forEach(function (e) { if (g.proper) g.proper(e.n); }); } } catch (e) { COY.lodgeError = COY.lodgeError || e; } return r; };
  (COY.saveHooks = COY.saveHooks || {}).lodges = { get: function () { return 1; }, set: function () { try { if (g.foes && g.proper) g.foes.forEach(function (e) { if (e.brother && e.n) g.proper(e.n); }); } catch (e) { /* names only */ } } };

  // ------------------------------------------------------------------ the stair between the two rooms
  var fadeAt = 0;
  function stair(down) { var p = g.p, F = g.F, C = F && F.chapter; if (!C) return false; var to = down ? C.down : C.up;
    return g.act('climb', 1.2, function () { var near = g.allies.filter(function (a) { return !a.dead && g.dist(a, p) < 7; }); p.x = to.x; p.y = to.y; p.path = null; p.tgt = null; near.forEach(function (a) { a.x = p.x; a.y = p.y; g.move(a, (g.rng() - 0.5) * 1.2, (g.rng() - 0.5) * 1.2, 0.28); });
      g.cam = { x: p.x, y: p.y }; F.fogDirty = true; g.fieldT = 0; if (g.look) g.look(); fadeAt = Date.now(); if (A.fx) { try { A.fx('wood'); } catch (x) { /* quiet */ } }
      g.log(down ? 'You go down the stair. It turns once.' : 'You come up into the lodge.', '#c8c0a8'); if (g.lodgeArrive) g.lodgeArrive(down); }); }
  g.lodgeStair = stair;
  var ACTS = D.ROOM_ACTS; if (ACTS) { ACTS.lodgehatch = ['Go down the stair', function () { return stair(true); }, function (pr) { return !!(g.F && g.F.chapter && pr.chapter); }]; ACTS.lodgesteps = ['Go up the stair', function () { return stair(false); }, function (pr) { return !!(g.F && g.F.chapter && pr.chapter); }]; }
  var dr0 = g.draw; g.draw = function (ctx) { var r = dr0.apply(g, arguments); if (fadeAt) { var a = 1 - (Date.now() - fadeAt) / 650; if (a <= 0) fadeAt = 0; else { ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, COY.W, COY.H); ctx.restore(); } } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
