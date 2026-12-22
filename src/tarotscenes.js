/* CRIMES OF YORE — the twenty-two pictures (v0.38)
   Each follows the old deck card for card: the Fool at the cliff's edge with his dog, the Magician's arm raised and
   the other pointing down, the Priestess between the dark pillar and the pale, Death mounted, the Star kneeling
   with her two jugs, and so on to the World dancing in her wreath. The stage, the paint and the beasts are in tarotart.js.
   Bodies face you unless turned (ry); a body's limbs are given as directions, x away from its own middle, y up, z forward. */
(function (root) {
  'use strict';
  var COY = root.COY, R3 = COY.r3, M = R3.M, T = COY.tarot, A = T.art, Scene = T.Scene, SC = T.SCENES, mix = T.mix, beast = T.beast, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  var GOLD = M([214, 170, 60], 0.9, 30), STEEL = M([164, 170, 186], 0.9, 40), STONE = M([126, 122, 130], 0.1, 6, { n: 0.3 }), DSTONE = M([70, 66, 76], 0.1, 6, { n: 0.3 }), WOOD = M([98, 66, 40], 0.1, 6, { n: 0.3 }), WHITE = M([238, 234, 222], 0.3, 12), CLAY = M([156, 84, 50], 0.2, 10, { n: 0.2 });
  var cGOLD = [222, 180, 70], cBONE = [232, 226, 206], cRED = [168, 30, 36];
  function add(p, d, l) { l = l === undefined ? 1 : l; return [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; }
  function ext(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function FEM(o) { return ext({ breast: 1, shoulder: 0.9, hair: 2, garb: 'none', barefoot: 1, bareLegs: 1, skin: [228, 192, 166] }, o); }
  /* enthroned: thighs level and toward you, shins straight down, the gown falling from the knees */
  function seat(arms, o) { return ext({ hip: 0.5, lean: 0.02, legs: [[[0.2, -0.04, 1], [0, -1, 0.05]], [[0.2, -0.04, 1], [0, -1, 0.05]]], drape: 1, arms: arms }, o); }
  var KNEEL = [[[0.12, -1, 0.06], [0, -0.06, -1], [0, -0.3, -1]], [[0.12, -1, 0.06], [0, -0.06, -1], [0, -0.3, -1]]];
  var REST = [[0.25, -1, 0.1], [0.05, -0.8, 0.6]];
  function throne(S, o) { o = o || {}; var w = o.w || 0.36, m = o.m || STONE, hb = o.back || 1.7, t = { raw: 1, x: o.x || 0, z: o.z || 0 };
    S.box(t, -w, 0, -0.34, w, 0.4, 0.22, m); S.box(t, -w - 0.04, 0, -0.5, w + 0.04, hb, -0.34, m); if (o.arms !== 0) { S.box(t, -w - 0.14, 0, -0.34, -w, 0.66, 0.2, m); S.box(t, w, 0, -0.34, w + 0.14, 0.66, 0.2, m); } if (o.step) S.box(t, -w - 0.3, 0, 0.22, w + 0.3, 0.07, 0.75, o.step); }
  function pillar(S, x, z, h, m, top) { var t = { raw: 1, x: x, z: z }; S.cap(t, [0, 0.1, 0], [0, h, 0], 0.15, 0.13, m); S.box(t, -0.2, 0, -0.2, 0.2, 0.12, 0.2, top || m); S.box(t, -0.21, h, -0.21, 0.21, h + 0.1, 0.21, top || m); S.cap(t, [0, h - 0.06, 0], [0, h, 0], 0.15, 0.2, top || m); }
  function rod(S, t, p, dir, l0, l1, r, m) { S.cap(t, add(p, dir, -l0), add(p, dir, l1), r, r, m); }
  /* a ring of small beads: crowns, wreaths, loops */
  function beads(S, t, c, rx, ry, n, r, m, plane) { for (var i = 0; i < n; i++) { var a = i / n * 2 * PI; S.sph(t, plane === 'y' ? [c[0] + cos(a) * rx, c[1], c[2] + sin(a) * ry] : [c[0] + cos(a) * rx, c[1] + sin(a) * ry, c[2]], r, m); } }
  function headTop(o, up) { return add(o.hd, o.UP, o.hr * (up === undefined ? 1 : up)); }

  // 0 — THE FOOL: a youth in a feathered cap strides at the lip of a cliff, face to the sky, his bundle on a staff over one shoulder,
  //     a white rose in the other hand, a small white dog leaping at his heel; a white sun, cold peaks far off
  SC[0] = function (pix) {
    A.sky(pix, [120, 96, 44], [196, 160, 78], [168, 128, 66]); A.rays(pix, 96, 46, 10, 21, 18, [250, 246, 226], [230, 214, 160]); pix.disc(96, 46, 10, [252, 248, 232]); pix.ring(96, 46, 10, 10, [214, 196, 140], 1);
    A.hills(pix, [[6, 152], [14, 136], [22, 147], [34, 126], [44, 142], [54, 134], [66, 150], [80, 144], [96, 152], [114, 148]], [104, 118, 146], [228, 234, 242]);
    pix.poly([[114, 178], [114, 146], [84, 143], [52, 146], [36, 150], [30, 155], [36, 161], [30, 168], [34, 178]], [70, 52, 38]); pix.poly([[114, 152], [114, 146], [84, 143], [52, 146], [36, 150], [30, 155], [44, 154], [70, 151]], [128, 100, 66]);
    for (var i = 0; i < 7; i++) pix.line(40 + i * 10, 158 + (i % 3) * 5, 44 + i * 10, 172 + (i % 2) * 4, [50, 36, 28], 1, 0.7); pix.poly([[6, 178], [6, 170], [20, 166], [30, 170], [34, 178]], [40, 46, 66]);
    var S = new Scene({ sc: 1.13, ax: 62, ay: 150 }), t = { x: -0.02, ry: -1.0 };
    var P = { garb: 'fine', top: [40, 58, 38], legs: [200, 164, 62], bootC: [150, 104, 40], trim: cGOLD, hat: 'feather', hair: 1, hairCol: [206, 170, 90], skin: [224, 186, 156], sash: [200, 40, 44],
      pose: { lean: -0.14, face: [0, 0.55, 1], legs: [[[0.04, -1, -0.34], [0, -0.85, -0.6]], [[0.04, -1, 0.5], [0, -1, 0.04]]], arms: [[[0.75, -0.5, -0.3], [0.7, 0.25, 0.05]], [[0.2, -0.9, 0.35], [-0.15, 0.8, 0.5]]] } };
    var o = S.human(P, t);
    rod(S, t, o.rh, [0.12, 0.46, -1], 0.2, 0.95, 0.016, WOOD); S.sph(t, add(o.rh, [0.12, 0.46, -1], 0.86), 0.13, M([150, 60, 40], 0.1, 6, { n: 0.4 })); S.sph(t, add(o.rh, [0.1, 0.36, -0.86]), 0.06, M([120, 44, 32], 0.1, 6));
    S.cap(t, o.lh, add(o.lh, [0, -0.14, 0]), 0.008, 0.008, M([60, 110, 56])); S.sph(t, add(o.lh, [0, 0.05, 0]), 0.045, WHITE);
    beast(S, { x: 0.62, z: 0.25, ry: -1.15, rz: -0.55, s: 1 }, { col: [236, 232, 222], len: 0.44, r: 0.1, leg: 0.17, neck: 0.12, neckA: 0.9, head: 0.075, snout: 0.07, lookA: 0.5, ear: 'flop', dark: [200, 190, 170], tail: 'up' });
    S.onto(pix); A.grass(pix, 148, [150, 124, 70], 3, 14);
  };

  // I — THE MAGICIAN: one arm raised with the wand, the other pointing to the ground; before him the table with cup, sword, coin and staff;
  //     the lying eight over his head, roses above and roses and lilies below
  SC[1] = function (pix) {
    A.sky(pix, [86, 60, 22], [178, 132, 50], [128, 84, 34]);
    var S = new Scene({ sc: 1.17, ax: 60, ay: 166 }), t = { x: -0.2, z: -0.1, ry: 0.12 };
    var P = { garb: 'robe', robe: [232, 226, 210], top: [232, 226, 210], trim: cRED, cloak: [156, 26, 32], cloakLen: 0.92, hair: 2, hairCol: [22, 18, 22], skin: [222, 186, 156], bandage: 0,
      pose: { lean: 0, arms: [[[0.32, -0.9, 0.2], [0.25, -0.95, 0.35]], [[0.34, 0.92, 0.12], [0.02, 1, 0.1]]] } };
    var o = S.human(P, t); rod(S, t, add(o.rh, [0, 0.03, 0]), [0, 1, 0], 0.13, 0.2, 0.017, M([244, 240, 228], 0.3, 12, { e: 0.35 }));
    var tb = { raw: 1, x: 0.36, z: 0.42 }; S.box(tb, -0.42, 0.74, -0.2, 0.42, 0.8, 0.2, WOOD); [[-0.38, -0.16], [0.38, -0.16], [-0.38, 0.16], [0.38, 0.16]].forEach(function (q) { S.box(tb, q[0] - 0.03, 0, q[1] - 0.03, q[0] + 0.03, 0.74, q[1] + 0.03, M([72, 48, 30], 0.1, 6)); });
    S.cap(tb, [-0.3, 0.82, 0], [-0.3, 0.86, 0], 0.03, 0.02, GOLD); S.cap(tb, [-0.3, 0.88, 0], [-0.3, 0.97, 0], 0.035, 0.06, GOLD);   // the cup
    S.cap(tb, [-0.16, 0.83, 0.1], [0.2, 0.83, -0.08], 0.014, 0.006, STEEL); S.cap(tb, [-0.13, 0.83, 0.02], [-0.11, 0.83, 0.14], 0.012, 0.012, GOLD);   // the sword
    S.disc(tb, [0.14, 0.9, 0.12], 0.075, GOLD, 'z'); S.disc(tb, [0.14, 0.9, 0.125], 0.045, M([150, 110, 30], 0.6, 20), 'z');   // the coin
    S.cap(tb, [0.26, 0.83, -0.12], [0.4, 0.86, 0.14], 0.016, 0.016, M([120, 84, 44], 0.1, 6));   // the staff
    S.onto(pix);
    var h = S.pt(t, headTop(o, 1.9)); A.lemn(pix, h[0], h[1], cGOLD); var hb = S.pt(t, add(o.hd, o.FT, o.hr)); pix.line(hb[0] - 4, hb[1] - 4, hb[0] + 4, hb[1] - 4, cBONE, 1);
    for (var i = 0; i < 13; i++) { var x = 8 + i * 8.6, y = 33 + 4 * sin(i * 1.3); pix.disc(x, y + 1, 4.5, [36, 70, 36]); pix.disc(x + 3, y + 5, 3, [28, 56, 30]); } for (i = 0; i < 9; i++) A.rose(pix, 11 + i * 12, 34 + 3 * sin(i * 2.1), [190, 30, 38]);
    for (i = 0; i < 12; i++) { var x2 = 8 + i * 9.4; pix.disc(x2, 174 + (i % 2) * 2, 5, [30, 62, 32]); pix.disc(x2 + 4, 170, 3, [40, 78, 40]); } for (i = 0; i < 6; i++) { A.rose(pix, 12 + i * 19, 170 + (i % 2) * 3, [190, 30, 38]); A.lily(pix, 21 + i * 19, 166 + (i % 3)); }
  };

  // II — THE HIGH PRIESTESS: seated between the dark pillar and the pale, a veil of pomegranates behind her, the horned moon on her brow,
  //      a scroll half hidden in her lap, the crescent at her feet
  SC[2] = function (pix) {
    A.sky(pix, [10, 14, 40], [30, 44, 92], [16, 26, 60]); A.stars(pix, 22, 2, [220, 220, 240], 60);
    pix.rect(22, 58, 76, 78, [24, 40, 70]); pix.rect(22, 58, 76, 2, cGOLD); for (var i = 0; i < 20; i++) { var px = 28 + (i % 5) * 16 + (Math.floor(i / 5) % 2) * 8, py = 68 + Math.floor(i / 5) * 17; pix.poly([[px, py - 7], [px + 3, py - 2], [px - 3, py - 2]], [52, 104, 60]); pix.disc(px, py, 3.4, [170, 40, 44]); pix.px(px - 1, py - 1, [226, 110, 90]); }
    var S = new Scene({ sc: 1.17, ax: 60, ay: 168 }); pillar(S, -0.8, -0.3, 2.0, M([26, 24, 32], 0.3, 12), M([60, 56, 70], 0.3, 12)); pillar(S, 0.8, -0.3, 2.0, M([226, 220, 206], 0.2, 10), M([200, 192, 176], 0.2, 10));
    throne(S, { w: 0.34, back: 0.4, arms: 0, m: M([110, 112, 130], 0.1, 6, { n: 0.3 }) });
    var P = FEM({ fit: 7, robe: [48, 66, 150], fitCol: [48, 66, 150], top: [48, 66, 150], trim: [200, 206, 230], hairCol: [18, 16, 26], skin: [232, 204, 190], pose: seat([[[0.22, -1, 0.12], [-0.5, -0.5, 0.75]], [[0.22, -1, 0.12], [-0.5, -0.5, 0.75]]], { drape: [150, 176, 226] }) }), t = { z: 0 }, o = S.human(P, t);
    S.cap(t, add(o.lh, [0.03, 0.02, 0.02]), add(o.rh, [-0.1, 0.03, 0.02]), 0.035, 0.035, M([236, 228, 200], 0.1, 6));
    var top = headTop(o, 1.05); S.sph(t, add(top, [0, 0.07, 0]), 0.062, M([240, 240, 248], 0.5, 20, { e: 0.35 })); [-1, 1].forEach(function (e) { S.cap(t, add(top, [e * 0.05, -0.02, 0]), add(top, [e * 0.13, 0.08, 0]), 0.022, 0.016, WHITE); S.cap(t, add(top, [e * 0.13, 0.08, 0]), add(top, [e * 0.11, 0.2, 0]), 0.016, 0.004, WHITE); });
    S.onto(pix);
    var c = S.pt(t, add(o.shC, [0, -0.2, 0.14])); pix.rect(c[0] - 1, c[1] - 4, 2, 8, [240, 240, 250]); pix.rect(c[0] - 3, c[1] - 2, 6, 2, [240, 240, 250]);
    var b1 = S.pt({ raw: 1, x: -0.8, z: -0.3 }, [0, 1.25, 0.15]), b2 = S.pt({ raw: 1, x: 0.8, z: -0.3 }, [0, 1.25, 0.15]);
    pix.rect(b1[0] - 2, b1[1] - 4, 1, 9, [220, 216, 226]); pix.rect(b1[0] - 1, b1[1] - 4, 3, 1, [220, 216, 226]); pix.rect(b1[0] - 1, b1[1], 3, 1, [220, 216, 226]); pix.rect(b1[0] - 1, b1[1] + 4, 3, 1, [220, 216, 226]); pix.rect(b1[0] + 2, b1[1] - 3, 1, 3, [220, 216, 226]); pix.rect(b1[0] + 2, b1[1] + 1, 1, 3, [220, 216, 226]);
    pix.rect(b2[0] + 1, b2[1] - 4, 1, 8, [30, 28, 36]); pix.rect(b2[0] - 2, b2[1] + 4, 3, 1, [30, 28, 36]); pix.rect(b2[0] - 3, b2[1] + 2, 1, 2, [30, 28, 36]); pix.rect(b2[0] - 1, b2[1] - 4, 4, 1, [30, 28, 36]);
    pix.disc(44, 171, 6, [236, 212, 110]); pix.disc(47, 169, 5.4, [30, 44, 84]);
  };

  // III — THE EMPRESS: at ease on her cushions in the ripe wheat, a crown of stars, the sceptre raised, the heart-shaped shield beside her,
  //       trees and falling water behind
  SC[3] = function (pix) {
    A.sky(pix, [150, 116, 40], [214, 178, 78], [120, 110, 50]);
    for (var i = 0; i < 9; i++) { var tx = 10 + i * 13 + (i % 2) * 3, th = 46 + (i * 7) % 16; pix.poly([[tx - 7, 132], [tx, 132 - th], [tx + 7, 132]], [26, 58 + (i % 3) * 8, 34]); pix.poly([[tx - 2, 132], [tx, 132 - th], [tx + 7, 132]], [18, 44, 28]); pix.rect(tx - 1, 130, 2, 8, [56, 38, 26]); }
    pix.rect(98, 96, 7, 46, [170, 200, 226]); pix.rect(100, 96, 2, 46, [226, 236, 246]); pix.poly([[84, 142], [114, 138], [114, 150], [70, 150]], [110, 150, 190]); pix.grad(140, 178, [84, 96, 40], [60, 70, 30]); pix.poly([[84, 142], [114, 138], [114, 148], [76, 148]], [110, 150, 190]);
    var S = new Scene({ sc: 1.15, ax: 58, ay: 164 }), red = M([150, 34, 40], 0.1, 6, { n: 0.25 }), t = { x: -0.02, ry: 0.22 };
    S.box({ raw: 1 }, -0.5, 0, -0.4, 0.5, 0.4, 0.26, M([120, 30, 36], 0.1, 6, { n: 0.3 })); S.cap({ raw: 1 }, [-0.42, 0.78, -0.36], [0.42, 0.78, -0.36], 0.3, 0.3, red); S.cap({ raw: 1 }, [-0.5, 0.5, -0.1], [-0.56, 0.52, 0.2], 0.16, 0.14, M([196, 150, 60], 0.1, 6)); S.cap({ raw: 1 }, [0.5, 0.5, -0.1], [0.56, 0.52, 0.2], 0.16, 0.14, M([196, 150, 60], 0.1, 6));
    var P = FEM({ fit: 7, robe: [236, 230, 214], fitCol: [236, 230, 214], top: [236, 230, 214], trim: cGOLD, hat: 'crown', hairCol: [214, 172, 84], skin: [236, 200, 172],
      pose: seat([[[0.42, -0.85, 0.2], [-0.1, -0.5, 0.85]], [[0.6, 0.18, 0.35], [0.08, 1, 0.12]]], { lean: -0.1, drape: [236, 230, 214], drapeTex: function (a, v, o, set) { var u = (a * 2.2) % 1, w = (v * 6 + Math.floor(a * 2.2) * 0.5) % 1; if (Math.hypot(u - 0.5, w - 0.5) < 0.2) set(o, [176, 40, 48]); } }) });
    var o = S.human(P, t); rod(S, t, o.rh, [0, 1, 0], 0.3, 0.3, 0.015, GOLD); S.sph(t, add(o.rh, [0, 0.36, 0]), 0.055, GOLD); S.cap(t, add(o.rh, [0, 0.4, 0]), add(o.rh, [0, 0.5, 0]), 0.012, 0.012, GOLD); S.cap(t, add(o.rh, [-0.035, 0.46, 0]), add(o.rh, [0.035, 0.46, 0]), 0.012, 0.012, GOLD);
    S.onto(pix);
    var h = S.pt(t, headTop(o, 1.5)); for (i = -3; i <= 3; i++) A.star8(pix, h[0] + i * 4.4, h[1] + Math.abs(i) * 1.6 - 2, 1.6, [250, 250, 240]);
    var hx = 91, hy = 150; pix.poly([[hx, hy + 13], [hx - 11, hy], [hx - 11, hy - 6], [hx - 6, hy - 10], [hx, hy - 6], [hx + 6, hy - 10], [hx + 11, hy - 6], [hx + 11, hy]], [150, 150, 164]); pix.poly([[hx, hy + 10], [hx - 8, hy], [hx - 8, hy - 5], [hx - 5, hy - 7], [hx, hy - 3], [hx + 5, hy - 7], [hx + 8, hy - 5], [hx + 8, hy]], [190, 190, 204]); pix.ring(hx, hy - 2, 2.6, 2.6, [120, 30, 60], 1); pix.rect(hx, hy + 1, 1, 6, [120, 30, 60]); pix.rect(hx - 2, hy + 4, 5, 1, [120, 30, 60]);
    for (i = 0; i < 26; i++) { var wx = 7 + i * 4.2 + (i % 3), wy = 178, wh = 16 + (i * 5) % 10, wc = i % 2 ? [226, 186, 78] : [196, 152, 56]; pix.line(wx, wy, wx + (i % 3) - 1, wy - wh, wc, 1); pix.ell(wx + (i % 3) - 1, wy - wh - 2, 1.4, 3.4, wc); pix.px(wx + (i % 3) - 1, wy - wh - 6, [240, 210, 110]); }
  };

  // IV — THE EMPEROR: square on a throne of stone carved with rams' heads, white beard, red robe over armour, the looped cross in one hand
  //      and the orb in the other, bare mountains behind
  SC[4] = function (pix) {
    A.sky(pix, [112, 30, 18], [208, 100, 36], [150, 70, 30]); A.hills(pix, [[6, 118], [18, 92], [26, 104], [38, 80], [48, 100], [60, 88], [72, 102], [84, 78], [96, 100], [106, 90], [114, 108]], [126, 64, 34]); A.hills(pix, [[6, 136], [20, 120], [36, 130], [56, 116], [78, 128], [96, 114], [114, 130]], [86, 44, 28]); pix.rect(6, 150, 108, 28, [70, 40, 28]); pix.rect(6, 148, 108, 2, [120, 150, 180]);
    var S = new Scene({ sc: 1.15, ax: 60, ay: 168 }), st = M([134, 130, 138], 0.1, 6, { n: 0.3 }); throne(S, { w: 0.4, back: 1.86, m: st, step: M([100, 96, 104], 0.1, 6, { n: 0.3 }) });
    var ram = function (x, y, z, s) { var q = { raw: 1, x: x, y: y, z: z, s: s }; S.sph(q, [0, 0, 0], 0.1, st); S.cap(q, [0, -0.02, 0.05], [0, -0.1, 0.17], 0.075, 0.05, st); [-1, 1].forEach(function (e) { for (var k = 0; k < 9; k++) { var a = k * 0.62; S.sph(q, [e * (0.1 + 0.02 * k / 9), 0.03 + Math.cos(a) * (0.085 - k * 0.006), -0.02 + Math.sin(a) * (0.085 - k * 0.006)], 0.036 - k * 0.002, M([170, 164, 150], 0.2, 10)); } }); };
    ram(-0.38, 1.9, -0.38, 1.15); ram(0.38, 1.9, -0.38, 1.15); ram(-0.47, 0.7, 0.2, 0.95); ram(0.47, 0.7, 0.2, 0.95);
    var P = { garb: 'robe', robe: [156, 26, 28], top: [156, 26, 28], trim: cGOLD, beard: 3, hair: 2, hairCol: [230, 230, 232], hat: 'crown', feet: 2, gloves: 2, bulk: 1.12, skin: [214, 172, 140], wrinkle: 2,
      pose: seat([[[0.4, -0.85, 0.3], [0.05, -0.1, 1]], [[0.5, -0.55, 0.4], [0.02, 0.8, 0.6]]], { hip: 0.52 }) }, t = {}, o = S.human(P, t);
    rod(S, t, o.rh, [0, 1, 0], 0.32, 0.36, 0.016, GOLD); S.cap(t, add(o.rh, [-0.07, 0.36, 0]), add(o.rh, [0.07, 0.36, 0]), 0.016, 0.016, GOLD); beads(S, t, add(o.rh, [0, 0.47, 0]), 0.05, 0.07, 12, 0.017, GOLD);
    S.sph(t, add(o.lh, [0, 0.07, 0.02]), 0.085, GOLD); S.cap(t, add(o.lh, [0, 0.15, 0.02]), add(o.lh, [0, 0.2, 0.02]), 0.012, 0.012, GOLD);
    S.onto(pix);
  };

  // V — THE HIEROPHANT: between two grey pillars, the triple crown, a hand raised in blessing and the triple cross in the other;
  //     two shaven heads bowed before him, and the crossed keys at his feet
  SC[5] = function (pix) {
    A.sky(pix, [40, 36, 44], [104, 96, 100], [58, 52, 60]); pix.rect(30, 60, 60, 80, [82, 76, 84]); pix.rect(30, 60, 60, 2, [120, 112, 116]);
    var S = new Scene({ sc: 1.13, ax: 60, ay: 160 }); pillar(S, -0.82, -0.3, 2.05, STONE); pillar(S, 0.82, -0.3, 2.05, STONE);
    throne(S, { w: 0.36, back: 1.2, arms: 0, m: M([120, 30, 34], 0.1, 6, { n: 0.3 }), step: DSTONE });
    var white = [236, 230, 216], P = { garb: 'robe', robe: [164, 28, 32], top: [164, 28, 32], trim: white, hair: 1, hairCol: [150, 146, 140], skin: [222, 184, 152], bulk: 1.06,
      pose: seat([[[0.45, -0.6, 0.4], [0.05, 0.25, 1]], [[0.5, -0.2, 0.5], [0.02, 1, 0.22]]], { drapeTex: function (a, v, o, set) { if (Math.sin(a) > 0 && Math.abs(Math.cos(a)) < 0.17) { set(o, white); if (Math.abs(Math.cos(a)) < 0.06 && ((v * 9) % 1) < 0.5) set(o, [40, 30, 34]); if (((v * 9) % 1) > 0.2 && ((v * 9) % 1) < 0.32 && Math.abs(Math.cos(a)) < 0.12) set(o, [40, 30, 34]); } } }) }, t = {}, o = S.human(P, t);
    var top = headTop(o, 0.55); S.cap(t, top, add(top, [0, 0.1, 0]), 0.098, 0.09, GOLD); S.cap(t, add(top, [0, 0.12, 0]), add(top, [0, 0.2, 0]), 0.078, 0.066, GOLD); S.cap(t, add(top, [0, 0.22, 0]), add(top, [0, 0.29, 0]), 0.054, 0.03, GOLD); S.sph(t, add(top, [0, 0.35, 0]), 0.024, GOLD); [0.05, 0.16, 0.255].forEach(function (y, i) { beads(S, t, add(top, [0, y, 0]), 0.1 - i * 0.022, 0.1 - i * 0.022, 10, 0.014, M([226, 60, 60], 0.6, 20), 'y'); });
    rod(S, t, o.lh, [0, 1, 0], 0.75, 0.62, 0.015, GOLD); [0.56, 0.47, 0.38].forEach(function (y, i) { S.cap(t, add(o.lh, [-0.05 - i * 0.025, y, 0]), add(o.lh, [0.05 + i * 0.025, y, 0]), 0.013, 0.013, GOLD); });
    var mk = function (x, robe, pat) { var q = { x: x, y: -0.5, z: 0.9, ry: PI, s: 0.86 }; var PA = { garb: 'robe', robe: robe, top: robe, trim: pat, hair: 1, hairCol: [70, 50, 34], skin: [214, 176, 146], legs: robe, pose: { hip: 0.5, lean: 0.2, legs: KNEEL, noSkirt: 1, arms: [[[0.2, -0.8, 0.5], [-0.4, 0.5, 0.7]], [[0.2, -0.8, 0.5], [-0.4, 0.5, 0.7]]] } }; var oa = S.human(PA, q); S.sph(q, add(oa.hd, [0, oa.hr * 0.75, -oa.hr * 0.2]), oa.hr * 0.62, M([214, 176, 146], 0.16, 12)); return [q, oa]; };
    var a1 = mk(-0.5, [176, 160, 130], cRED), a2 = mk(0.5, [70, 90, 150], [236, 230, 216]);
    S.onto(pix);
    [[a1, [186, 34, 40]], [a2, [240, 236, 226]]].forEach(function (w) { for (var k = 0; k < 5; k++) { var p = S.pt(w[0][0], add(w[0][1].shC, [(k % 2 ? 0.1 : -0.1), -0.12 - k * 0.09, -0.16])); pix.disc(p[0], p[1], 1.6, w[1]); } });
    pix.line(50, 176, 70, 164, cGOLD, 2); pix.line(70, 176, 50, 164, cGOLD, 2); pix.ring(49, 163, 3, 3, cGOLD, 1); pix.ring(71, 163, 3, 3, cGOLD, 1); pix.rect(66, 172, 3, 2, cGOLD); pix.rect(51, 172, 3, 2, cGOLD);
  };

  // VI — THE LOVERS: a man and a woman stand apart, bare, under a great sun; behind her the fruit tree and its serpent, behind him the tree of flames;
  //      above them, out of cloud, the angel with arms spread wide
  SC[6] = function (pix) {
    A.sky(pix, [84, 50, 76], [214, 150, 92], [150, 116, 70]); A.rays(pix, 60, 50, 15, 36, 26, [250, 214, 96], [240, 170, 70], true); pix.disc(60, 50, 15, [252, 228, 124]);
    A.hills(pix, [[36, 152], [50, 130], [60, 108], [70, 132], [84, 152]], [112, 60, 84], [170, 120, 130]); pix.grad(148, 178, [58, 84, 40], [34, 50, 26]);
    A.tree(pix, 20, 152, 64, 28, [70, 46, 30], [36, 84, 44], [206, 44, 40]); for (var i = 0; i < 16; i++) pix.rect(18 + Math.round(Math.sin(i * 0.9) * 3.4), 150 - i * 2.4, 2, 2, i % 3 ? [150, 170, 60] : [90, 110, 40]); pix.rect(23, 110, 3, 2, [170, 190, 70]); pix.px(26, 110, [200, 30, 30]);
    pix.poly([[97, 152], [99, 108], [102, 108], [104, 152]], [70, 46, 30]); for (i = 0; i < 12; i++) { var fx = 100 + Math.cos(i * 2.1) * (5 + (i % 3) * 3.4), fy = 108 - (i % 4) * 7 + Math.sin(i * 1.3) * 2; pix.line(100, 110 - (i % 4) * 6, fx, fy + 4, [70, 46, 30], 1); A.flame(pix, fx, fy + 4, 8, 2.6); }
    A.wings(pix, 60, 62, 96, 26, [178, 42, 46], [116, 24, 38], { rise: 0.55 });
    var S2 = new Scene({ sc: 1.2, ax: 60, ay: 168 }), ta = { y: 0.92, z: 0 };
    var ang = FEM({ fit: 7, robe: [104, 48, 136], fitCol: [104, 48, 136], top: [104, 48, 136], trim: cGOLD, hairCol: [240, 130, 44], hair: 2, hstyle: 7, skin: [236, 204, 180], pose: { face: [0, -0.35, 1], lean: 0.1, arms: [[[1, 0.02, 0.25], [1, 0.22, 0.4]], [[1, 0.02, 0.25], [1, 0.22, 0.4]]] } }); S2.human(ang, ta);
    pix.clip(6, 28, 114, 92); S2.onto(pix); pix.clip(6, 28, 114, 178); A.cloud(pix, 60, 90, 92, 7, [200, 194, 208], [120, 104, 130]);
    var S = new Scene({ sc: 0.9, ax: 60, ay: 170 }), tw = { x: -0.66, ry: 0.2 }, tm = { x: 0.66, ry: -0.2 };
    S.human(FEM({ fit: 1, top: [224, 214, 196], hairCol: [222, 180, 90], skin: [236, 200, 172], pose: { face: [-0.45, 0.6, 1], twist: 0.1, sway: -0.02, arms: [[[0.3, -1, 0.05], [0.35, -0.9, 0.3]], [[0.25, -1, 0.1], [0.1, -0.9, 0.4]]] } }), tw);
    S.human({ garb: 'none', top: [110, 84, 56], hair: 1, hairCol: [40, 28, 22], skin: [206, 164, 130], barefoot: 1, pose: { face: [0.7, 0.05, 1], twist: -0.08, arms: [[[0.3, -1, 0.05], [0.2, -0.95, 0.3]], [[0.4, -0.9, 0.1], [0.5, -0.6, 0.5]]] } }, tm);
    S.onto(pix); A.grass(pix, 160, [90, 120, 56], 6, 26);
  };

  // VII — THE CHARIOT: a crowned prince in armour stands in a car of stone under a canopy of stars, a wand in his hand;
  //       a dark sphinx and a pale one couched before it; walls and towers behind
  SC[7] = function (pix) {
    A.sky(pix, [28, 34, 70], [150, 130, 84], [70, 76, 50]); A.stars(pix, 16, 7, [230, 230, 250], 70);
    pix.rect(6, 112, 108, 18, [96, 84, 80]); for (var i = 0; i < 6; i++) { var x = 8 + i * 19, h = 14 + (i * 7) % 12; pix.rect(x, 112 - h, 9, h, [112, 98, 92]); pix.poly([[x - 1, 112 - h], [x + 4.5, 104 - h], [x + 10, 112 - h]], [150, 50, 44]); pix.rect(x + 3, 116 - h, 2, 3, [40, 30, 36]); } pix.rect(6, 130, 108, 6, [70, 110, 150]); pix.grad(136, 178, [70, 84, 44], [40, 52, 30]);
    var S = new Scene({ sc: 0.98, ax: 60, ay: 164 }), raw = { raw: 1 }, st = M([138, 134, 142], 0.1, 6, { n: 0.3 }), blue = M([40, 56, 130], 0.1, 6, { n: 0.2 });
    S.box(raw, -0.52, 0.26, -0.45, 0.52, 1.02, 0.3, st); S.box(raw, -0.56, 0.98, -0.49, 0.56, 1.06, 0.34, M([160, 156, 164], 0.1, 6)); S.box(raw, -0.7, 0, -0.34, -0.58, 0.82, 0.3, M([120, 84, 44], 0.2, 8)); S.box(raw, 0.58, 0, -0.34, 0.7, 0.82, 0.3, M([120, 84, 44], 0.2, 8));
    [[-0.5, 0.28], [0.5, 0.28], [-0.5, -0.43], [0.5, -0.43]].forEach(function (q) { S.cap(raw, [q[0], 1.0, q[1]], [q[0], 2.28, q[1]], 0.022, 0.022, GOLD); }); S.box(raw, -0.6, 2.26, -0.5, 0.6, 2.36, 0.34, blue); S.box(raw, -0.6, 2.06, 0.3, 0.6, 2.28, 0.34, blue);
    var t = { y: 0.4, z: -0.08 }, P = { garb: 'plate', top: [170, 176, 196], metal: [176, 182, 200], trim: cGOLD, hat: 'crown', hair: 2, hairCol: [212, 172, 84], skin: [226, 188, 158], pauldron: 1, cloak: [40, 56, 130], pose: { arms: [[[0.55, -0.8, 0.1], [0.1, -0.4, 0.9]], [[0.42, -0.72, 0.36], [0.08, 0.55, 0.8]]] } }, o = S.human(P, t);
    rod(S, t, o.rh, [0.08, 1, 0], 0.25, 0.55, 0.015, GOLD); S.sph(t, add(o.rh, [0.045, 0.58, 0]), 0.035, GOLD);
    var nemes = function (cloth) { return function (c, hd, hr, at) { R3.sph(S.b, c, at(-hr * 0.25, hr * 0.2), hr * 1.12, M(cloth, 0.2, 10)); R3.sph(S.b, c, at(hr * 0.12, 0), hr * 0.92, M([214, 176, 140], 0.16, 12)); [-1, 1].forEach(function (e) { R3.cap(S.b, c, at(0, hr * 0.3, e * hr * 0.85), at(hr * 0.5, -hr * 1.5, e * hr * 0.9), hr * 0.36, hr * 0.3, M(cloth, 0.2, 10)); R3.sph(S.b, c, at(hr * 0.92, hr * 0.12, e * hr * 0.36), hr * 0.12, M([20, 16, 20])); }); R3.cap(S.b, c, at(hr * 0.9, -hr * 0.5, -hr * 0.2), at(hr * 0.9, -hr * 0.5, hr * 0.2), hr * 0.06, hr * 0.06, M([130, 50, 50])); }; };
    beast(S, { x: -0.66, z: 0.95, ry: -0.55 }, { col: [40, 38, 48], len: 0.95, r: 0.19, leg: 0.34, neck: 0.36, neckA: 1.35, head: 0.15, lie: 1, tail: 'lion', headFn: nemes([56, 60, 90]) });
    beast(S, { x: 0.66, z: 0.95, ry: 0.55 }, { col: [232, 228, 218], len: 0.95, r: 0.19, leg: 0.34, neck: 0.36, neckA: 1.35, head: 0.15, lie: 1, tail: 'lion', headFn: nemes([200, 170, 90]) });
    S.onto(pix);
    var c = S.pt(raw, [0, 0.66, 0.3]); pix.poly([[c[0] - 15, c[1] - 5], [c[0] - 4, c[1] - 2], [c[0] - 4, c[1] + 2], [c[0] - 13, c[1] + 1]], [70, 110, 190]); pix.poly([[c[0] + 15, c[1] - 5], [c[0] + 4, c[1] - 2], [c[0] + 4, c[1] + 2], [c[0] + 13, c[1] + 1]], [70, 110, 190]); pix.disc(c[0], c[1], 4, cGOLD); pix.disc(c[0], c[1], 2, [190, 60, 40]);
    for (i = 0; i < 9; i++) { var sp = S.pt(raw, [-0.52 + i * 0.13, 2.18 - (i % 2) * 0.06, 0.35]); A.star8(pix, sp[0], sp[1], 1.6, [250, 240, 190]); } var hs = S.pt(t, headTop(o, 1.55)); A.star8(pix, hs[0], hs[1], 3, [250, 244, 200]);
    [-1, 1].forEach(function (e) { var sh = S.pt(t, add(o.shC, [e * (o.shW + 0.03), 0.06, 0.06])); pix.disc(sh[0], sh[1], 3, [236, 226, 180]); pix.disc(sh[0], sh[1] - 1.6, 2.6, [176, 182, 200]); });
  };

  // VIII — STRENGTH: a woman in white, flowers in her hair and at her waist, the lying eight above her, bends over a lion and closes its jaws with her hands
  SC[8] = function (pix) {
    A.sky(pix, [136, 106, 36], [222, 186, 84], [150, 130, 60]); A.hills(pix, [[64, 150], [84, 112], [94, 124], [104, 104], [114, 122]], [70, 96, 150], [200, 214, 236]); pix.grad(146, 178, [80, 108, 46], [44, 64, 30]); for (var i = 0; i < 5; i++) { pix.poly([[8 + i * 6, 150], [12 + i * 6, 126 - (i % 2) * 8], [16 + i * 6, 150]], [34, 70, 40]); }
    var S = new Scene({ sc: 1.12, ax: 54, ay: 166 }), t = { x: -0.26, ry: 0.95 };
    var P = FEM({ fit: 7, robe: [238, 234, 222], fitCol: [238, 234, 222], top: [238, 234, 222], trim: [200, 60, 70], hairCol: [220, 176, 86], skin: [236, 200, 172],
      pose: { lean: 0.5, face: [0, -0.5, 1], legs: [[[0.05, -1, -0.12], [0, -1, -0.2]], [[0.05, -1, 0.3], [0, -1, 0.0]]], arms: [[[0.2, -0.62, 0.78], [0.0, -0.3, 0.95]], [[0.25, -0.86, 0.5], [0.0, -0.5, 0.86]]] } }), o = S.human(P, t);
    beads(S, t, add(o.hd, [0, o.hr * 0.75, 0]), o.hr * 0.95, o.hr * 0.95, 9, 0.03, M([200, 50, 70], 0.3, 10), 'y'); beads(S, t, add(o.hip, [0, 0.16, 0.06]), 0.15, 0.12, 10, 0.028, M([200, 50, 70], 0.3, 10), 'y');
    var lion = { x: 0.74, z: 0.12, ry: -1.22 }; beast(S, lion, { col: [214, 150, 66], dark: [150, 84, 36], len: 0.9, r: 0.19, leg: 0.4, legR: 0.062, neck: 0.26, neckA: 0.95, head: 0.15, snout: 0.17, lookA: 0.7, mane: 'lion', tail: 'lion', open: 1, ear: 1, muzzle: [226, 190, 130] });
    S.onto(pix); var h = S.pt(t, add(o.hd, [0, o.hr * 2.6, 0])); A.lemn(pix, h[0], h[1], cGOLD); A.grass(pix, 158, [110, 140, 60], 8, 30);
  };

  // IX — THE HERMIT: an old man on a peak of snow, cloaked and hooded in grey, head bowed, a lantern with a star in it held out before him, a long staff in the other hand
  SC[9] = function (pix) {
    A.sky(pix, [8, 10, 22], [34, 46, 72], [50, 62, 86]); A.stars(pix, 26, 11, [200, 206, 230], 120);
    A.hills(pix, [[6, 160], [20, 140], [30, 150], [44, 132], [56, 146]], [70, 84, 112], [190, 200, 220]); pix.poly([[6, 178], [20, 166], [44, 156], [70, 152], [88, 154], [104, 164], [114, 174], [114, 178]], [214, 222, 236]); pix.poly([[70, 152], [88, 154], [104, 164], [114, 174], [114, 178], [84, 178], [90, 166]], [150, 164, 190]); pix.poly([[6, 178], [20, 166], [44, 156], [30, 168], [22, 178]], [240, 244, 250]);
    var S = new Scene({ sc: 1.16, ax: 64, ay: 156 }), t = { x: 0.1, ry: -1.12 };
    var P = { garb: 'robe', robe: [104, 104, 116], top: [104, 104, 116], trim: [70, 70, 82], hood: 1, cloak: [88, 88, 100], cloakLen: 0.9, beard: 3, hairCol: [232, 232, 236], skin: [206, 170, 140], wrinkle: 2,
      pose: { lean: 0.26, face: [0, -0.42, 1], arms: [[[0.3, -0.7, 0.55], [0.05, 0.25, 1]], [[0.15, 0.05, 1], [0.0, 0.7, 0.72]]] } }, o = S.human(P, t);
    S.cap(t, [o.lh[0], 0.0, o.lh[2] + 0.02], [o.lh[0], 1.95, o.lh[2] + 0.02], 0.02, 0.016, M([196, 160, 70], 0.2, 10));
    var lp = add(o.rh, [0, -0.2, 0.02]); S.cap(t, o.rh, add(lp, [0, 0.1, 0]), 0.006, 0.006, M([40, 40, 46])); S.box(t, lp[0] - 0.06, lp[1] - 0.09, lp[2] - 0.06, lp[0] + 0.06, lp[1] - 0.075, lp[2] + 0.06, M([44, 42, 50], 0.5, 20)); S.box(t, lp[0] - 0.06, lp[1] + 0.075, lp[2] - 0.06, lp[0] + 0.06, lp[1] + 0.09, lp[2] + 0.06, M([44, 42, 50], 0.5, 20)); S.sph(t, lp, 0.06, M([255, 232, 140], 0, 1, { e: 1 }));
    var lq = S.pt(t, lp); A.glow(pix, lq[0], lq[1], 22, [255, 220, 120], 0.5); S.onto(pix);
    pix.poly([[lq[0], lq[1] - 5], [lq[0] - 4, lq[1] + 2.5], [lq[0] + 4, lq[1] + 2.5]], [255, 248, 200]); pix.poly([[lq[0], lq[1] + 5], [lq[0] - 4, lq[1] - 2.5], [lq[0] + 4, lq[1] - 2.5]], [255, 248, 200]); pix.rect(lq[0] - 4, lq[1] - 6, 1, 12, [40, 38, 46]); pix.rect(lq[0] + 4, lq[1] - 6, 1, 12, [40, 38, 46]);
  };

  // X — THE WHEEL OF FORTUNE: the wheel turning in the sky, a sphinx with a sword seated at its top, the serpent going down one side and the jackal-headed one
  //     borne up the other; in the four corners, on cloud, the winged man, the eagle, the bull and the lion
  SC[10] = function (pix) {
    A.sky(pix, [30, 22, 60], [70, 76, 140], [40, 44, 96]); var cx = 60, cy = 106, i, org = [214, 120, 40];
    for (i = 0; i < 12; i++) pix.px(10 + (i * 37) % 100, 34 + (i * 53) % 140, [200, 200, 240], 0.6);
    pix.disc(cx, cy, 31, [120, 56, 24]); pix.disc(cx, cy, 29, org); pix.disc(cx, cy, 22, [150, 76, 30]); pix.disc(cx, cy, 20.5, [226, 150, 60]); pix.disc(cx, cy, 10, [150, 76, 30]); pix.disc(cx, cy, 8.6, org);
    for (i = 0; i < 8; i++) { var a = i * PI / 4; pix.line(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, [110, 50, 22], i % 2 ? 1 : 2); } pix.disc(cx, cy, 3, [250, 220, 120]);
    var gl = function (x, y, rows) { rows.forEach(function (r, j) { for (var q = 0; q < r.length; q++) if (r.charAt(q) === '1') pix.px(x - 1 + q, y - 2 + j, [60, 24, 14]); }); };
    gl(cx, cy - 25, ['111', '010', '010', '010', '010']); gl(cx + 25, cy, ['010', '101', '111', '101', '101']); gl(cx, cy + 25, ['110', '101', '110', '101', '101']); gl(cx - 25, cy, ['111', '101', '101', '101', '111']);
    for (i = 0; i < 22; i++) { var sy = 70 + i * 3.2, sx = 21 + Math.sin(i * 0.62) * 5 + (i > 12 ? (i - 12) * 0.9 : 0); pix.disc(sx, sy, 2.4 - i * 0.05, i % 3 ? [206, 190, 70] : [150, 136, 40]); } pix.disc(21, 68, 3.2, [214, 198, 80]); pix.px(20, 67, [30, 20, 10]); pix.line(21, 64, 19, 60, [190, 40, 40], 1);
    A.wings(pix, 20, 44, 22, 8, [226, 222, 210], [170, 166, 160]); A.wings(pix, 100, 44, 22, 8, [150, 110, 70], [96, 66, 40]); A.wings(pix, 20, 160, 22, 8, [226, 222, 210], [170, 166, 160]); A.wings(pix, 100, 160, 22, 8, [226, 222, 210], [170, 166, 160]);
    var S = new Scene({ sc: 0.62, ax: 60, ay: 168 }), U = function (px, py) { return [(px - 60) / 27.9, (168 - py) / 27.55]; }, p = U(60, 76);
    beast(S, { x: p[0] - 0.1, y: p[1], ry: 0.75 }, { col: [70, 112, 196], len: 1.0, r: 0.27, leg: 0.5, legR: 0.09, neck: 0.36, neckA: 1.3, head: 0.2, sit: 1, tail: 'lion', headFn: function (c, hd, hr, at) { R3.sph(S.b, c, at(-hr * 0.25, hr * 0.2), hr * 1.12, M([200, 170, 80], 0.3, 12)); R3.sph(S.b, c, at(hr * 0.12, 0), hr * 0.92, M([214, 180, 150], 0.16, 12)); [-1, 1].forEach(function (e) { R3.cap(S.b, c, at(0, hr * 0.3, e * hr * 0.85), at(hr * 0.5, -hr * 1.4, e * hr * 0.9), hr * 0.36, hr * 0.3, M([200, 170, 80], 0.3, 12)); R3.sph(S.b, c, at(hr * 0.92, hr * 0.12, e * hr * 0.36), hr * 0.13, M([20, 16, 20])); }); } });
    S.cap({ raw: 1, x: p[0], y: p[1] }, [-0.36, 0.6, 0.3], [-0.95, 1.75, 0.3], 0.04, 0.012, STEEL); S.cap({ raw: 1, x: p[0], y: p[1] }, [-0.5, 0.66, 0.3], [-0.3, 0.76, 0.3], 0.035, 0.035, GOLD);
    var an = U(72, 150); S.human({ garb: 'none', top: [200, 160, 60], skin: [176, 54, 44], hair: 0, snout: 0.5, ears: 2, barefoot: 1, pose: { lean: 0.3, face: [0, 0.5, 1], legs: [[[0.05, -1, 0.3], [0, -1, -0.3], [0, -0.6, 0.6]], [[0.05, -1, 0.1], [0, -1, -0.5], [0, -0.6, 0.6]]], arms: [[[0.2, 0.5, 0.9], [0, 0.9, 0.5]], [[0.2, 0.3, 0.9], [0, 0.8, 0.6]]] } }, { x: an[0], y: an[1], ry: -1.2, rz: -0.66, s: 1.12, py: 0 });
    var corner = function (px, py, kind) { var q = U(px, py), t = { x: q[0], y: q[1], s: 0.95 };
      if (kind === 0) S.human(FEM({ fit: 7, robe: [226, 220, 204], fitCol: [226, 220, 204], top: [226, 220, 204], hairCol: [222, 180, 90] }), { x: q[0], y: q[1] - 1.0, s: 1.0 });
      else if (kind === 1) { S.sph(t, [0, 0.3, 0], 0.3, M([96, 66, 40], 0.1, 8, { n: 0.4 })); S.sph(t, [0, 0.72, 0.08], 0.19, M([236, 232, 222], 0.1, 8)); S.cap(t, [0, 0.7, 0.24], [0, 0.6, 0.42], 0.07, 0.015, M([230, 180, 50], 0.4, 14)); [-1, 1].forEach(function (e) { S.sph(t, [e * 0.09, 0.77, 0.22], 0.035, M([20, 16, 16])); }); }
      else beast(S, { x: q[0], y: q[1] - 0.25, ry: kind === 2 ? 0.5 : -0.5, s: 1.0 }, kind === 2 ? { col: [150, 90, 56], len: 0.8, r: 0.26, leg: 0.3, neck: 0.2, neckA: 0.6, head: 0.2, snout: 0.16, horn: [226, 216, 190], ear: 1, lie: 1, muzzle: [200, 160, 130] } : { col: [206, 136, 56], dark: [130, 72, 30], len: 0.8, r: 0.24, leg: 0.3, neck: 0.2, neckA: 0.9, head: 0.19, snout: 0.13, mane: 'lion', lie: 1, ear: 1, muzzle: [226, 190, 130] }); };
    corner(20, 50, 0); corner(100, 50, 1); corner(20, 166, 2); corner(100, 166, 3);
    S.onto(pix);
    A.cloud(pix, 20, 58, 26, 5, [214, 210, 226]); A.cloud(pix, 100, 58, 26, 5, [214, 210, 226]); A.cloud(pix, 20, 174, 26, 5, [214, 210, 226]); A.cloud(pix, 100, 174, 26, 5, [214, 210, 226]);
  };

  // XI — JUSTICE: seated between two pillars before a hanging cloth, crowned, the sword upright in one hand and the scales in the other
  SC[11] = function (pix) {
    A.sky(pix, [60, 50, 30], [176, 140, 70], [90, 70, 50]); pix.rect(22, 62, 76, 76, [86, 40, 106]); pix.rect(22, 62, 76, 2, cGOLD); for (var i = 0; i < 9; i++) pix.rect(26 + i * 8.4, 64, 2, 74, [70, 30, 90]);
    var S = new Scene({ sc: 1.15, ax: 60, ay: 168 }); pillar(S, -0.8, -0.3, 2.0, STONE); pillar(S, 0.8, -0.3, 2.0, STONE); throne(S, { w: 0.34, back: 1.3, arms: 0, m: M([110, 104, 112], 0.1, 6, { n: 0.3 }), step: DSTONE });
    var P = FEM({ fit: 7, robe: [170, 30, 36], fitCol: [170, 30, 36], top: [170, 30, 36], trim: cGOLD, hat: 'crown', hairCol: [200, 150, 70], cloak: [40, 96, 60], skin: [234, 198, 170], feet: 1, bootC: [236, 232, 220],
      pose: seat([[[0.5, -0.5, 0.5], [0.12, 0.3, 0.95]], [[0.5, -0.6, 0.42], [0.02, 0.85, 0.55]]], { drape: [170, 30, 36] }) }), t = {}, o = S.human(P, t);
    S.cap(t, add(o.rh, [0, 0.06, 0]), add(o.rh, [0, 0.86, 0]), 0.026, 0.01, STEEL); S.cap(t, add(o.rh, [-0.09, 0.05, 0]), add(o.rh, [0.09, 0.05, 0]), 0.017, 0.017, GOLD); S.cap(t, add(o.rh, [0, -0.12, 0]), add(o.rh, [0, 0.04, 0]), 0.016, 0.016, M([60, 40, 30])); S.sph(t, add(o.rh, [0, -0.14, 0]), 0.026, GOLD);
    var b = add(o.lh, [0, 0.1, 0.02]); S.cap(t, o.lh, b, 0.008, 0.008, GOLD); S.cap(t, add(b, [-0.2, 0, 0]), add(b, [0.2, 0, 0]), 0.012, 0.012, GOLD); [-1, 1].forEach(function (e) { var q = add(b, [e * 0.2, -0.26, 0]); S.cap(t, add(b, [e * 0.2, 0, 0]), add(q, [e * 0.06, 0, 0]), 0.005, 0.005, GOLD); S.cap(t, add(b, [e * 0.2, 0, 0]), add(q, [-e * 0.06, 0, 0]), 0.005, 0.005, GOLD); S.cap(t, add(q, [-0.07, 0, 0]), add(q, [0.07, 0, 0]), 0.02, 0.02, GOLD); });
    S.onto(pix);
  };

  // XII — THE HANGED MAN: hung by one ankle from a living beam, the free leg crossed behind the other, hands behind his back, calm, a light about his head
  SC[12] = function (pix) {
    A.sky(pix, [30, 40, 50], [96, 116, 116], [60, 76, 70]); var wood = [84, 58, 36], dk = [56, 38, 26], i;
    pix.rect(54, 40, 10, 138, wood); pix.rect(54, 40, 3, 138, dk); pix.rect(12, 38, 96, 9, wood); pix.rect(12, 44, 96, 3, dk); for (i = 0; i < 12; i++) pix.line(14 + i * 8, 40 + (i % 2) * 2, 19 + i * 8, 41 + (i % 2) * 2, dk, 1);
    for (i = 0; i < 12; i++) { var lx = 14 + i * 8.4, ly = 36 - (i % 3) * 3; pix.ell(lx, ly, 3.4, 2, [50, 104, 54]); pix.ell(lx + 4, ly + 13 + (i % 2) * 2, 2.6, 1.8, [40, 86, 46]); } pix.grad(170, 178, [50, 70, 44], [34, 48, 30]);
    var S = new Scene({ sc: 1.1, ax: 60, ay: 170 }), t = { x: -0.07, y: 2.46, z: 0.2, rz: PI, py: 0.07 };
    var P = { top: [50, 82, 156], legs: [170, 36, 42], trim: cGOLD, feet: 1, bootC: [214, 180, 70], hair: 1, hairCol: [214, 176, 90], skin: [226, 188, 158],
      pose: { lean: 0, legs: [[[0.6, -0.78, 0.15], [-0.96, -0.12, -0.3], [-0.5, -0.7, 0.1]], [[0, -1, 0], [0, -1, 0], [0, -1, 0.2]]], arms: [[[0.62, -0.74, -0.3], [-0.8, -0.3, -0.5]], [[0.62, -0.74, -0.3], [-0.8, -0.3, -0.5]]] } }, o = S.human(P, t);
    S.cap(t, add(o.feet[1], [0, -0.02, 0]), add(o.feet[1], [0, -0.3, -0.02]), 0.012, 0.012, M([196, 180, 140], 0.1, 6)); beads(S, t, add(o.feet[1], [0, 0.02, 0]), 0.05, 0.05, 8, 0.014, M([196, 180, 140], 0.1, 6), 'y');
    var h = S.pt(t, o.hd); A.halo(pix, h[0], h[1], 11, [250, 220, 110]); for (i = 0; i < 12; i++) pix.line(h[0] + Math.cos(i * PI / 6) * 12, h[1] + Math.sin(i * PI / 6) * 12, h[0] + Math.cos(i * PI / 6) * 16, h[1] + Math.sin(i * PI / 6) * 16, [250, 226, 130], 1);
    S.onto(pix);
  };

  // XIII — DEATH: a skeleton in black armour on a pale horse, a black banner with a white rose; a king fallen under the hooves, a bishop praying in its path,
  //        a maiden on her knees turning her face away; far off, the sun between two towers
  SC[13] = function (pix) {
    A.sky(pix, [20, 20, 34], [96, 84, 96], [200, 120, 60]); pix.grad(124, 132, [70, 96, 130], [50, 70, 100]); pix.grad(132, 178, [60, 60, 44], [30, 30, 26]);
    pix.disc(96, 123, 8, [250, 210, 110]); A.rays(pix, 96, 123, 8, 15, 14, [250, 200, 100]); pix.rect(6, 124, 108, 54, [0, 0, 0], 0); pix.grad(124, 131, [70, 96, 130], [50, 70, 100]);
    pix.rect(82, 100, 8, 26, [44, 40, 52]); pix.rect(80, 97, 12, 4, [56, 52, 64]); pix.rect(102, 100, 8, 26, [44, 40, 52]); pix.rect(100, 97, 12, 4, [56, 52, 64]); pix.grad(131, 178, [64, 62, 46], [30, 30, 26]);
    var S = new Scene({ sc: 0.84, ax: 54, ay: 166 }), ht = { x: -0.25, z: 0, ry: 1.15 };
    var hb = beast(S, ht, { col: [236, 234, 228], dark: [186, 182, 176], len: 1.22, r: 0.27, leg: 0.8, legR: 0.07, neck: 0.62, neckA: 0.85, head: 0.125, snout: 0.3, lookA: -0.35, mane: 'horse', tail: 'horse', hoof: [44, 40, 44], ear: 'horse', lift: 1, eye: [170, 30, 30], gait: [0.25, -0.1, -0.2, 0.2], chest: 1.08 });
    var rt = { x: -0.25, y: hb.back[1] - 0.52, z: 0, ry: 1.15 }, blk = [30, 28, 38];
    var D = { skull: 1, garb: 'plate', top: blk, metal: [44, 42, 56], legs: blk, trim: [120, 110, 90], cloak: [16, 14, 18], hair: 0, hat: 'helm',
      pose: { hip: 0.5, lean: 0.04, legs: [[[0.5, -0.7, 0.5], [0.05, -1, -0.15], [0, -0.3, 1]], [[0.5, -0.7, 0.5], [0.05, -1, -0.15], [0, -0.3, 1]]], arms: [[[0.2, -0.8, 0.55], [0, -0.2, 1]], [[0.4, -0.5, 0.6], [0.05, 0.75, 0.65]]] } }, o = S.human(D, rt);
    var pt0 = add(o.rh, [0, 1.25, 0]); rod(S, rt, o.rh, [0, 1, 0], 0.5, 1.25, 0.016, M([60, 44, 30])); var fm = M([14, 12, 18], 0.1, 6); S.quad(rt, pt0, add(pt0, [0, -0.78, 0]), add(pt0, [0, -0.72, -0.95]), add(pt0, [0, 0.04, -0.9]), fm);
    S.human({ garb: 'robe', robe: [50, 70, 150], top: [50, 70, 150], trim: cGOLD, hair: 1, hairCol: [150, 146, 140], beard: 2, skin: [176, 170, 160] }, { x: 0.0, y: 0.13, z: 0.85, rz: PI / 2 + 0.06, ry: 0.3, s: 0.92, py: 0.0 });
    var bt = { x: 1.22, z: 0.35, ry: -1.2 }, ob = S.human({ garb: 'robe', robe: [214, 176, 70], top: [214, 176, 70], trim: [236, 230, 214], hair: 1, hairCol: [200, 196, 190], skin: [214, 176, 146], pose: { lean: 0.08, arms: [[[0.16, -0.5, 0.8], [-0.3, 0.75, 0.5]], [[0.16, -0.5, 0.8], [-0.3, 0.75, 0.5]]] } }, bt), mt = headTop(ob, 0.5);
    S.cap(bt, mt, add(mt, [0, 0.3, 0]), 0.1, 0.02, M([230, 196, 90], 0.5, 16)); S.cap(bt, add(mt, [0, 0.02, 0]), add(mt, [0, 0.06, 0]), 0.105, 0.105, M([236, 230, 214], 0.2, 8));
    var wt = { x: 0.78, z: 0.85, ry: 1.0, s: 0.9 }, wh = [236, 232, 222]; var ow = S.human(FEM({ fit: 7, robe: wh, fitCol: wh, top: wh, legs: wh, trim: [200, 200, 190], hairCol: [222, 180, 90], pose: { hip: 0.5, lean: 0.25, face: [-0.5, -0.5, 1], legs: KNEEL, noSkirt: 1, arms: [REST, REST] } }), wt);
    beads(S, wt, add(ow.hd, [0, ow.hr * 0.7, 0]), ow.hr * 0.9, ow.hr * 0.9, 8, 0.028, M([200, 60, 80], 0.3, 10), 'y');
    S.onto(pix);
    var f = S.pt(rt, add(pt0, [0, -0.36, -0.48])); for (var i = 0; i < 5; i++) pix.disc(f[0] + Math.cos(i * 1.257 - 1.57) * 3.4, f[1] + Math.sin(i * 1.257 - 1.57) * 3.4, 2.2, [240, 238, 230]); pix.disc(f[0], f[1], 1.6, [200, 190, 150]);
    pix.ring(30, 170, 4, 2, cGOLD, 1); pix.rect(26, 166, 2, 3, cGOLD); pix.rect(30, 165, 2, 3, cGOLD); pix.rect(33, 166, 2, 3, cGOLD);
  };

  // XIV — TEMPERANCE: an angel with great wings, one foot on the bank and one in the pool, pours water from one cup to another; a path runs to far hills under a rising light; irises by the water
  SC[14] = function (pix) {
    A.sky(pix, [50, 66, 96], [150, 160, 150], [96, 110, 90]); A.glow(pix, 22, 96, 16, [255, 226, 130], 0.7); pix.disc(22, 96, 5, [255, 240, 170]); A.rays(pix, 22, 96, 5, 12, 12, [250, 220, 130]);
    A.hills(pix, [[6, 120], [14, 104], [22, 112], [32, 100], [44, 122]], [70, 84, 110]); pix.grad(120, 178, [80, 104, 56], [44, 60, 34]); pix.poly([[20, 120], [24, 120], [40, 146], [50, 178], [36, 178], [30, 146]], [176, 150, 96]);
    pix.poly([[6, 178], [6, 156], [30, 150], [56, 154], [70, 166], [66, 178]], [44, 84, 130]); pix.poly([[10, 178], [10, 160], [30, 155], [52, 158], [62, 168], [60, 178]], [70, 120, 170]); for (var i = 0; i < 6; i++) pix.line(14 + i * 7, 162 + (i % 3) * 4, 22 + i * 7, 162 + (i % 3) * 4, [150, 190, 226], 1, 0.7);
    for (i = 0; i < 4; i++) { var ix = 92 + i * 6, iy = 150 - (i % 2) * 8; pix.line(ix, 172, ix, iy, [60, 110, 56], 1); pix.line(ix, 172, ix - 3, iy + 10, [60, 110, 56], 1); pix.ell(ix, iy - 2, 2.4, 3, [236, 200, 70]); pix.px(ix, iy - 2, [150, 90, 30]); }
    A.wings(pix, 62, 82, 100, 44, [184, 44, 48], [120, 26, 40], { rise: 0.6 });
    var S = new Scene({ sc: 1.18, ax: 62, ay: 166 }), t = { ry: 0.05 }, wh = [240, 236, 226];
    var P = FEM({ fit: 7, robe: wh, fitCol: wh, top: wh, trim: cGOLD, hairCol: [224, 182, 90], skin: [236, 202, 176], pose: { lean: 0.02, face: [0.25, -0.3, 1], legs: [[[0.1, -1, 0.02], [0, -1, 0]], [[0.3, -1, 0.25], [0, -1, 0.05]]], arms: [[[0.4, -0.86, 0.3], [-0.5, -0.15, 0.8]], [[0.45, -0.5, 0.5], [-0.45, 0.45, 0.75]]] } }), o = S.human(P, t);
    var cup = function (h, tip) { S.cap(t, add(h, [tip * 0.03, -0.02, 0.03]), add(h, [-tip * 0.05, 0.1, 0.03]), 0.035, 0.055, GOLD); }; cup(o.rh, 1); cup(o.lh, -1);
    S.onto(pix);
    var a = S.pt(t, add(o.rh, [-0.07, 0.06, 0.04])), b = S.pt(t, add(o.lh, [0.02, 0.13, 0.04])); for (i = 0; i < 3; i++) pix.line(a[0] + i - 1, a[1], b[0] + i - 1, b[1], i === 1 ? [240, 248, 255] : [120, 180, 240], 1);
    var c = S.pt(t, add(o.shC, [0, -0.19, 0.14])); pix.rect(c[0] - 4, c[1] - 4, 8, 8, [214, 200, 170]); pix.poly([[c[0], c[1] - 3], [c[0] - 3, c[1] + 3], [c[0] + 3, c[1] + 3]], [226, 150, 50]); var f = S.pt(t, add(o.hd, [0, o.hr * 0.45, o.hr * 0.95])); pix.disc(f[0], f[1], 1.5, cGOLD);
  };

  // XV — THE DEVIL: horned and bat-winged, crouched on a black block, one hand raised and the other holding a torch head down; the reversed star above;
  //      a woman and a man chained by the neck to the ring in the stone
  SC[15] = function (pix) {
    A.sky(pix, [6, 4, 8], [40, 8, 12], [96, 20, 18]); A.glow(pix, 60, 150, 60, [190, 50, 30], 0.35);
    var sx = 60, sy = 46, r = 11, pts = [], i; for (i = 0; i < 5; i++) pts.push([sx + Math.sin(i * 2 * PI / 5) * r, sy + Math.cos(i * 2 * PI / 5) * r]); for (i = 0; i < 5; i++) pix.line(pts[i][0], pts[i][1], pts[(i + 2) % 5][0], pts[(i + 2) % 5][1], [214, 60, 44], 1); pix.ring(sx, sy, r + 2, r + 2, [150, 30, 30], 1);
    var S = new Scene({ sc: 1.0, ax: 60, ay: 168 }), raw = { raw: 1 }, blk = M([22, 18, 24], 0.3, 14, { n: 0.3 });
    S.box(raw, -0.36, 0, -0.36, 0.36, 0.8, 0.36, blk); S.box(raw, -0.4, 0.76, -0.4, 0.4, 0.84, 0.4, M([40, 34, 44], 0.3, 14)); beads(S, raw, [0, 0.42, 0.38], 0.07, 0.07, 10, 0.018, M([120, 120, 130], 0.8, 30));
    var t = { y: 0.84, z: 0.02 }, red = [164, 46, 52];
    var P = FEM({ skin: red, fit: 3, fitCol: [18, 12, 16], hairCol: [14, 10, 14], hair: 2, horns: true, wings: 1, wingCol: [70, 16, 24], tail: 0.7, hoof: 1, fur: [44, 26, 28], eye: [255, 200, 60], glint: 1,
      pose: { hip: 0.44, lean: 0.06, legs: [[[0.8, -0.12, 0.6], [-0.28, -1, -0.12]], [[0.8, -0.12, 0.6], [-0.28, -1, -0.12]]], arms: [[[0.6, -0.72, 0.25], [0.3, -0.9, 0.3]], [[0.72, 0.3, 0.25], [0.1, 1, 0.15]]] } }), o = S.human(P, t);
    rod(S, t, o.lh, [0.1, -1, 0.1], 0.1, 0.3, 0.02, WOOD);
    var chain = function (from, sg) { var a = S.cam(from[0]).t ? from : null, n = add(from[1].shC, [0, 0.02, 0.1]); S.cap(from[0], n, add(n, [-sg * 0.3, -0.5, 0.1]), 0.012, 0.012, M([150, 150, 160], 0.8, 30)); };
    var tw = { x: -0.86, z: 0.5, ry: 0.25, s: 0.88 }, tm = { x: 0.86, z: 0.5, ry: -0.25, s: 0.88 };
    var ow = S.human(FEM({ fit: 12, hairCol: [150, 60, 30], skin: [232, 196, 168], horns: true, pose: { face: [-0.5, 0.2, 1], lean: 0.03, arms: [REST, REST] } }), tw);
    var om = S.human({ garb: 'none', top: [60, 40, 30], hair: 1, hairCol: [40, 28, 22], skin: [204, 162, 128], barefoot: 1, horns: true, pose: { face: [0.5, 0.2, 1], lean: 0.03, arms: [REST, REST] } }, tm);
    [[tw, ow, -1], [tm, om, 1]].forEach(function (q) { var n = S.cam(q[0]).t(add(q[1].shC, [0, 0.0, 0.1])), k = S.k, inv = function (p) { return [p[0] / k, (-(p[1]) / k) / S.cp, 0]; }; beads(S, q[0], add(q[1].shC, [0, 0.03, 0]), 0.075, 0.07, 9, 0.016, M([150, 150, 160], 0.8, 30), 'y'); });
    S.onto(pix);
    [[tw, ow], [tm, om]].forEach(function (q) { var a = S.pt(q[0], add(q[1].shC, [0, 0.0, 0.1])), b = S.pt(raw, [0, 0.42, 0.4]), mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + 9; for (var k = 0; k <= 14; k++) { var u = k / 14, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * b[1]; pix.rect(x, y, 2, 2, k % 2 ? [170, 170, 180] : [96, 96, 106]); } });
    var f = S.pt(t, add(o.lh, [0.04, -0.34, 0.04])); A.flame(pix, f[0], f[1] + 2, 12, 5); A.glow(pix, f[0], f[1] - 4, 12, [255, 160, 60], 0.35);
  };

  // XVI — THE TOWER: a tower on a crag struck by fire from the sky, its crown thrown off, flames at the windows, and two figures falling head first among drops of fire
  SC[16] = function (pix) {
    A.sky(pix, [8, 8, 14], [30, 26, 36], [60, 28, 26]); A.cloud(pix, 26, 44, 34, 7, [60, 58, 70], [26, 24, 34]); A.cloud(pix, 98, 84, 28, 6, [56, 54, 66], [24, 22, 32]); A.cloud(pix, 20, 100, 22, 5, [50, 48, 60], [24, 22, 32]);
    pix.poly([[6, 178], [22, 160], [40, 150], [48, 136], [74, 136], [84, 152], [100, 162], [114, 178]], [40, 34, 40]); pix.poly([[40, 150], [48, 136], [60, 136], [54, 150], [44, 164]], [64, 56, 62]);
    var x0 = 46, x1 = 76, top = 64, i, j; pix.poly([[x0, 140], [x0 + 3, top], [x1 - 3, top], [x1, 140]], [120, 114, 122]); pix.poly([[62, 140], [62, top], [x1 - 3, top], [x1, 140]], [84, 78, 90]);
    for (j = 0; j < 13; j++) { var y = top + 5 + j * 6; pix.line(x0 + 2, y, x1 - 2, y, [60, 54, 64], 1, 0.7); for (i = 0; i < 5; i++) pix.line(x0 + 4 + i * 6 + (j % 2) * 3, y, x0 + 4 + i * 6 + (j % 2) * 3, y + 6, [60, 54, 64], 1, 0.6); }
    for (i = 0; i < 4; i++) pix.rect(x0 + 3 + i * 7.4, top - 5, 5, 6, i < 2 ? [120, 114, 122] : [84, 78, 90]);
    [[61, 84], [53, 106], [68, 116]].forEach(function (w) { pix.rect(w[0] - 3, w[1] - 4, 6, 9, [20, 12, 14]); pix.disc(w[0], w[1] - 4, 3, [20, 12, 14]); A.flame(pix, w[0], w[1] + 4, 13, 4); });
    A.flame(pix, 56, top - 3, 15, 6); A.flame(pix, 66, top - 4, 12, 5); A.glow(pix, 61, top - 8, 18, [255, 150, 50], 0.35);
    pix.poly([[26, 58], [44, 50], [47, 57], [29, 65]], [214, 170, 60]); [[28, 52], [34, 48], [40, 46]].forEach(function (q, k) { pix.poly([[q[0], q[1] + 6], [q[0] + 1 + k, q[1] - 2], [q[0] + 5, q[1] + 4]], [236, 196, 80]); }); pix.line(28, 63, 46, 55, [150, 110, 30], 1);
    var bolt = [[110, 30], [96, 40], [102, 43], [84, 52], [90, 55], [70, 62]]; for (i = 0; i < bolt.length - 1; i++) { pix.line(bolt[i][0], bolt[i][1], bolt[i + 1][0], bolt[i + 1][1], [255, 190, 80], 4, 0.7); pix.line(bolt[i][0], bolt[i][1], bolt[i + 1][0], bolt[i + 1][1], [255, 250, 210], 2); } A.glow(pix, 70, 62, 9, [255, 240, 180], 0.6);
    var S = new Scene({ sc: 0.84, ax: 60, ay: 168 });
    S.human({ garb: 'fine', top: [50, 70, 150], legs: [60, 50, 70], trim: cGOLD, cloak: [160, 30, 36], hair: 1, hairCol: [60, 40, 30], skin: [222, 184, 152], pose: { lean: -0.2, face: [0, 0.4, 1], legs: [[[0.3, -1, -0.4], [0, -0.5, -0.9], [0, -1, 0]], [[0.25, -1, 0.5], [0, -1, -0.4], [0, -1, 0]]], arms: [[[0.7, 0.7, 0.2], [0.4, 1, 0.3]], [[0.5, 0.85, 0.4], [0.1, 1, 0.2]]] } }, { x: -0.92, y: 1.72, rz: 2.55, ry: 0.5, py: 0.9 });
    S.human(FEM({ fit: 7, robe: [60, 96, 150], fitCol: [60, 96, 150], top: [60, 96, 150], trim: cGOLD, hat: 'crown', hairCol: [222, 180, 90], pose: { lean: -0.15, face: [0, 0.4, 1], noSkirt: 1, legs: [[[0.3, -1, 0.4], [0, -0.7, -0.7], [0, -1, 0]], [[0.3, -1, -0.3], [0, -0.6, -0.8], [0, -1, 0]]], arms: [[[0.6, 0.8, 0.2], [0.2, 1, 0.3]], [[0.75, 0.6, 0.3], [0.4, 1, 0.2]]] } }), { x: 0.98, y: 1.36, rz: -2.7, ry: -0.5, py: 0.9 });
    S.onto(pix);
    for (i = 0; i < 12; i++) A.yod(pix, 12 + (i % 4) * 8 + (i * 5) % 5, 70 + Math.floor(i / 4) * 17 + (i * 7) % 9, [250, 190, 70]); for (i = 0; i < 10; i++) A.yod(pix, 84 + (i % 4) * 7 + (i * 3) % 4, 100 + Math.floor(i / 4) * 15 + (i * 5) % 8, [250, 190, 70]);
  };

  // XVII — THE STAR: a woman kneels at the pool's edge, one knee on the ground and one foot on the water, and pours from two jugs, one into the pool and one onto the land;
  //        one great star and seven small ones above; a bird in a tree
  SC[17] = function (pix) {
    A.sky(pix, [8, 12, 40], [34, 54, 104], [50, 80, 110]); A.stars(pix, 20, 17, [190, 200, 236], 110);
    A.star8(pix, 60, 50, 14, [250, 226, 110], [255, 244, 180]); [[24, 40], [36, 62], [22, 74], [86, 36], [98, 58], [84, 68], [60, 76]].forEach(function (q) { A.star8(pix, q[0], q[1], 5, [240, 240, 250]); });
    A.hills(pix, [[6, 136], [22, 120], [36, 132], [50, 124], [66, 136]], [40, 60, 96]); pix.grad(134, 178, [50, 90, 60], [30, 54, 38]); A.tree(pix, 100, 140, 40, 18, [60, 40, 28], [30, 76, 50]); pix.rect(100, 96, 4, 3, [214, 80, 60]); pix.rect(104, 97, 3, 1, [226, 190, 80]); pix.rect(99, 98, 2, 3, [214, 80, 60]);
    pix.poly([[6, 178], [6, 148], [26, 142], [50, 146], [66, 156], [74, 170], [70, 178]], [30, 62, 120]); pix.poly([[6, 178], [6, 153], [26, 147], [48, 151], [61, 160], [67, 172], [64, 178]], [60, 110, 176]); for (var i = 0; i < 8; i++) pix.line(10 + i * 6, 156 + (i % 3) * 6, 17 + i * 6, 156 + (i % 3) * 6, [150, 190, 236], 1, 0.7);
    var S = new Scene({ sc: 1.2, ax: 66, ay: 168 }), t = { x: 0.1, z: 0, ry: -0.9 };
    var P = FEM({ fit: 12, hairCol: [226, 186, 96], skin: [238, 204, 178], hair: 2,
      pose: { hip: 0.5, lean: 0.36, face: [0, -0.45, 1], legs: [[[0.1, -1, 0.1], [0, -0.06, -1], [0, -0.3, -1]], [[0.16, -0.12, 1], [0, -1, 0.08]]], arms: [[[0.75, -0.6, 0.3], [0.5, -0.6, 0.6]], [[0.2, -0.55, 0.8], [0, -0.45, 0.9]]] } }), o = S.human(P, t);
    var d1 = [0.3, -0.5, 0.8], d2 = [0, -0.5, 0.86]; S.cap(t, add(o.lh, d1, -0.06), add(o.lh, d1, 0.2), 0.07, 0.04, CLAY); S.cap(t, add(o.rh, d2, -0.06), add(o.rh, d2, 0.2), 0.07, 0.04, CLAY);
    S.onto(pix);
    var m1 = S.pt(t, add(o.lh, d1, 0.24)), m2 = S.pt(t, add(o.rh, d2, 0.24)); for (i = 0; i < 2; i++) { pix.line(m2[0] + i, m2[1], m2[0] - 3 + i, 160, i ? [226, 240, 255] : [130, 180, 236], 1); pix.line(m1[0] + i, m1[1], m1[0] + 2 + i, 166, i ? [226, 240, 255] : [130, 180, 236], 1); }
    pix.ring(m2[0] - 3, 161, 6, 2, [190, 220, 250], 1); pix.ring(m2[0] - 3, 161, 10, 3.4, [130, 180, 236], 1); for (i = 0; i < 5; i++) pix.line(m1[0] + 2, 166, m1[0] - 6 + i * 5, 177, [130, 180, 236], 1);
  };

  // XVIII — THE MOON: the moon with a face in it dropping its dew; a dog and a wolf cry up at it from either side of a path that winds between two towers into the hills; a crayfish climbs out of the pool
  SC[18] = function (pix) {
    A.sky(pix, [6, 8, 24], [24, 34, 76], [40, 56, 90]); A.stars(pix, 18, 18, [180, 190, 230], 100); var i;
    A.rays(pix, 60, 54, 15, 27, 32, [236, 226, 150], [200, 190, 120]); pix.disc(60, 54, 15, [240, 234, 190]); pix.disc(64, 53, 12.5, [200, 196, 150]); pix.rect(55, 50, 2, 2, [80, 76, 60]); pix.line(51, 56, 54, 57, [150, 146, 110], 1); pix.line(52, 60, 56, 61, [120, 80, 70], 1); pix.px(50, 54, [240, 234, 190]);
    for (i = 0; i < 15; i++) A.yod(pix, 36 + (i % 5) * 12 + (Math.floor(i / 5) % 2) * 5, 82 + Math.floor(i / 5) * 8, [236, 214, 110]);
    A.hills(pix, [[6, 128], [26, 116], [44, 126], [60, 112], [78, 126], [96, 114], [114, 126]], [30, 44, 80]); pix.grad(126, 178, [40, 76, 56], [24, 44, 36]);
    [[16, 90], [96, 86]].forEach(function (q) { pix.rect(q[0], q[1], 12, 44, [70, 70, 86]); pix.rect(q[0] + 7, q[1], 5, 44, [46, 46, 60]); pix.rect(q[0] - 2, q[1] - 4, 16, 5, [90, 90, 106]); for (var k = 0; k < 4; k++) pix.rect(q[0] - 2 + k * 4.4, q[1] - 8, 3, 4, [90, 90, 106]); pix.rect(q[0] + 4, q[1] + 12, 3, 5, [16, 14, 20]); });
    var path = [[60, 164], [54, 152], [64, 142], [56, 132], [62, 124], [59, 116]]; for (i = 0; i < path.length - 1; i++) pix.line(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], [196, 170, 100], Math.max(1, 5 - i), 0.9);
    pix.poly([[26, 178], [34, 166], [60, 162], [86, 166], [94, 178]], [28, 56, 110]); pix.poly([[32, 178], [38, 169], [60, 166], [82, 169], [88, 178]], [56, 100, 160]);
    var S = new Scene({ sc: 1.05, ax: 60, ay: 160 });
    beast(S, { x: -0.66, z: 0.2, ry: 0.85 }, { col: [206, 170, 110], dark: [140, 100, 60], len: 0.62, r: 0.15, leg: 0.34, neck: 0.2, neckA: 1.25, head: 0.105, snout: 0.13, lookA: 0.95, ear: 'flop', sit: 1, tail: 'up', open: 1 });
    beast(S, { x: 0.68, z: 0.2, ry: -0.85 }, { col: [126, 130, 144], dark: [70, 72, 86], len: 0.78, r: 0.16, leg: 0.4, neck: 0.22, neckA: 1.2, head: 0.11, snout: 0.16, lookA: 0.95, ear: 'point', tail: 'brush', open: 1, eye: [236, 200, 80], eyeGlow: 1 });
    S.onto(pix);
    var cx = 60, cy = 171, cr = [176, 60, 44]; pix.ell(cx, cy, 4, 5.4, cr); pix.ell(cx, cy - 6, 3, 2.6, [200, 80, 56]); for (i = -1; i <= 1; i += 2) { pix.line(cx + i * 3, cy - 5, cx + i * 8, cy - 11, cr, 1); pix.ell(cx + i * 9, cy - 13, 2.4, 3, [200, 80, 56]); pix.px(cx + i * 9, cy - 14, [28, 56, 110]); for (var k = 0; k < 3; k++) pix.line(cx + i * 3, cy - 2 + k * 2.4, cx + i * 8, cy + k * 2.6, cr, 1); pix.line(cx + i, cy - 8, cx + i * 3, cy - 14, cr, 1); } pix.line(cx - 3, cy + 1, cx + 3, cy + 1, [130, 40, 30], 1); pix.line(cx - 3, cy + 3, cx + 3, cy + 3, [130, 40, 30], 1);
  };

  // XIX — THE SUN: the sun with a face, straight rays and wavering ones; a wall, and sunflowers over it; a rider on a white horse, bare and glad, arms flung wide, a great red banner flying
  SC[19] = function (pix) {
    A.sky(pix, [40, 84, 150], [120, 160, 190], [214, 180, 96]); var i;
    A.rays(pix, 60, 56, 17, 40, 22, [252, 220, 90], [246, 180, 60], true); pix.disc(60, 56, 17, [254, 226, 100]); pix.ring(60, 56, 17, 17, [226, 160, 50], 1); pix.rect(53, 51, 4, 2, [150, 90, 30]); pix.rect(64, 51, 4, 2, [150, 90, 30]); pix.rect(54, 53, 2, 2, [90, 50, 20]); pix.rect(65, 53, 2, 2, [90, 50, 20]); pix.line(60, 54, 59, 60, [200, 130, 40], 1); pix.line(55, 64, 60, 66, [170, 90, 40], 1); pix.line(60, 66, 65, 64, [170, 90, 40], 1);
    pix.rect(6, 114, 108, 20, [130, 126, 132]); pix.rect(6, 114, 108, 2, [170, 166, 170]); for (i = 0; i < 3; i++) pix.line(6, 120 + i * 5, 114, 120 + i * 5, [90, 86, 94], 1, 0.7); for (i = 0; i < 18; i++) pix.line(8 + i * 6 + (i % 2) * 3, 116, 8 + i * 6 + (i % 2) * 3, 134, [90, 86, 94], 1, 0.4);
    [14, 36, 84, 106].forEach(function (x, k) { var y = 104 - (k % 2) * 5; pix.line(x, 116, x, y, [60, 110, 50], 2); pix.ell(x - 4, y + 8, 3, 1.6, [60, 110, 50]); for (var q = 0; q < 10; q++) pix.disc(x + Math.cos(q * 0.628) * 5, y + Math.sin(q * 0.628) * 5, 1.8, [246, 200, 50]); pix.disc(x, y, 3.2, [110, 66, 30]); });
    pix.grad(134, 178, [150, 140, 70], [90, 96, 46]);
    var S = new Scene({ sc: 0.92, ax: 62, ay: 170 }), ht = { x: 0.06, z: 0.1, ry: -0.62 };
    var hb = beast(S, ht, { col: [238, 236, 230], dark: [190, 186, 180], len: 1.2, r: 0.27, leg: 0.78, legR: 0.07, neck: 0.6, neckA: 0.9, head: 0.125, snout: 0.3, lookA: -0.3, mane: 'horse', tail: 'horse', hoof: [60, 54, 56], ear: 'horse', lift: 3, gait: [0.2, -0.1, -0.2, 0.25], chest: 1.08 });
    var rt = { x: 0.06, y: hb.back[1] - 0.52, z: 0.1, ry: -0.3 };
    var P = FEM({ fit: 1, top: [236, 230, 214], hairCol: [236, 200, 100], skin: [238, 204, 176], hair: 2, pose: { hip: 0.5, lean: -0.06, face: [0, 0.25, 1], legs: [[[0.6, -0.6, 0.5], [0.05, -1, -0.1], [0, -0.5, 1]], [[0.6, -0.6, 0.5], [0.05, -1, -0.1], [0, -0.5, 1]]], arms: [[[1, 0.28, 0.1], [0.9, 0.5, 0.2]], [[1, 0.2, 0.1], [0.8, 0.62, 0.2]]] } }), o = S.human(P, rt);
    rod(S, rt, o.rh, [0.25, 1, 0], 0.2, 1.0, 0.016, M([96, 64, 40])); S.cap(rt, add(o.hd, [0, o.hr * 0.9, 0]), add(o.hd, [0.02, o.hr * 2.1, -0.06]), 0.022, 0.006, M([214, 40, 40], 0.3, 10));
    var p0 = S.pt(rt, add(o.rh, [0.25, 1.0, 0])), p1 = S.pt(rt, add(o.rh, [0.12, 0.42, 0]));
    pix.poly([[p0[0], p0[1]], [p0[0] - 16, p0[1] + 8], [p0[0] - 30, p0[1] + 4], [p0[0] - 36, p0[1] + 22], [p0[0] - 30, p0[1] + 44], [p0[0] - 20, p0[1] + 38], [p0[0] - 10, p0[1] + 34], [p1[0], p1[1]]], [196, 50, 36]); pix.poly([[p0[0] - 16, p0[1] + 8], [p0[0] - 30, p0[1] + 4], [p0[0] - 36, p0[1] + 22], [p0[0] - 22, p0[1] + 24]], [226, 84, 44]); pix.line(p0[0] - 12, p0[1] + 10, p0[0] - 16, p0[1] + 34, [140, 30, 30], 1); pix.line(p0[0] - 24, p0[1] + 10, p0[0] - 27, p0[1] + 40, [140, 30, 30], 1);
    S.onto(pix); A.grass(pix, 160, [170, 160, 80], 19, 24);
  };

  // XX — JUDGEMENT: out of cloud an angel sounds a long trumpet with a crossed banner on it; below, on the water, the dead stand up grey out of their open coffins and lift their arms; mountains of ice behind
  SC[20] = function (pix) {
    A.sky(pix, [50, 70, 110], [136, 156, 176], [100, 120, 150]); A.hills(pix, [[6, 128], [18, 110], [28, 120], [42, 104], [56, 122], [70, 108], [84, 122], [98, 106], [114, 124]], [176, 196, 220], [240, 246, 252]); A.water(pix, 126, 178, [56, 84, 120], [36, 56, 90], 20);
    A.wings(pix, 62, 58, 92, 26, [184, 44, 48], [120, 26, 40], { rise: 0.55 });
    var S2 = new Scene({ sc: 1.12, ax: 62, ay: 168 }), ta = { y: 1.0, z: 0, ry: 0.0 };
    var ang = FEM({ fit: 7, robe: [60, 90, 170], fitCol: [60, 90, 170], top: [60, 90, 170], trim: cGOLD, hairCol: [236, 196, 100], hair: 2, hstyle: 7, skin: [236, 204, 180], pose: { lean: 0.12, face: [0.35, -0.3, 1], arms: [[[0.5, -0.4, 0.6], [-0.2, 0.2, 0.95]], [[0.5, -0.1, 0.7], [-0.5, 0.2, 0.8]]] } }), oa = S2.human(ang, ta);
    var mouth = add(oa.hd, [0.02, -oa.hr * 0.35, oa.hr * 0.9]), td = [0.5, -0.62, 0.55], bell = add(mouth, td, 0.95); S2.cap(ta, mouth, add(mouth, td, 0.8), 0.014, 0.02, GOLD); S2.cap(ta, add(mouth, td, 0.8), bell, 0.022, 0.085, GOLD);
    pix.clip(6, 28, 114, 100); var fl2 = S2.pt(ta, add(mouth, td, 0.45)); pix.rect(fl2[0] - 8, fl2[1] + 2, 17, 15, [236, 232, 222]); pix.rect(fl2[0] - 1, fl2[1] + 2, 3, 15, [190, 36, 40]); pix.rect(fl2[0] - 8, fl2[1] + 8, 17, 3, [190, 36, 40]); pix.rect(fl2[0] - 8, fl2[1] + 16, 17, 1, [160, 156, 150]); S2.onto(pix); pix.clip(6, 28, 114, 178);
    A.cloud(pix, 60, 98, 96, 8, [206, 206, 220], [120, 124, 150]);
    var S = new Scene({ sc: 0.84, ax: 60, ay: 172 }), grey = [178, 180, 194], cof = M([84, 80, 90], 0.1, 6, { n: 0.3 }), up = [[[0.62, 0.78, 0.2], [0.3, 1, 0.25]], [[0.62, 0.78, 0.2], [0.3, 1, 0.25]]];
    var box = function (x, z) { var q = { raw: 1, x: x, z: z }; S.box(q, -0.36, 0, 0.2, 0.36, 0.5, 0.26, cof); S.box(q, -0.36, 0, -0.3, -0.3, 0.5, 0.26, cof); S.box(q, 0.3, 0, -0.3, 0.36, 0.5, 0.26, cof); S.box(q, -0.36, 0, -0.36, 0.36, 0.56, -0.3, cof); };
    box(-0.92, 0.3); box(0, 0.6); box(0.92, 0.3);
    S.human({ garb: 'none', top: [130, 130, 144], hair: 1, hairCol: [120, 120, 134], skin: grey, barefoot: 1, pose: { face: [-0.3, 0.6, 1], arms: up } }, { x: -0.92, y: -0.42, z: 0.0, ry: 0.2 });
    S.human(FEM({ fit: 1, top: [140, 140, 154], hairCol: [124, 124, 138], skin: [190, 192, 204], hair: 2, pose: { face: [0, 0.7, 1], arms: up } }), { x: 0, y: -0.46, z: 0.3, ry: PI });
    S.human(FEM({ fit: 1, top: [140, 140, 154], hairCol: [130, 130, 144], skin: [190, 192, 204], hair: 2, pose: { face: [0.3, 0.6, 1], arms: up } }), { x: 0.92, y: -0.42, z: 0.0, ry: -0.2 });
    S.onto(pix);
  };

  // XXI — THE WORLD: within a wreath bound with red she dances, a wand in each hand, one leg crossed behind the other, a violet scarf about her; in the corners, on cloud, the man, the eagle, the bull and the lion
  SC[21] = function (pix) {
    A.sky(pix, [24, 40, 96], [84, 120, 176], [50, 76, 130]); var i, cx = 60, cy = 104;
    for (i = 0; i < 56; i++) { var a = i / 56 * 2 * PI, x = cx + Math.cos(a) * 37, y = cy + Math.sin(a) * 58; pix.ell(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 3.6, 3.6, [26, 62, 36]); } for (i = 0; i < 56; i++) { var a2 = i / 56 * 2 * PI, x2 = cx + Math.cos(a2) * 37, y2 = cy + Math.sin(a2) * 58; pix.ell(x2, y2, 3.2, 2.2, i % 2 ? [54, 116, 60] : [40, 92, 50]); pix.px(x2 - 1, y2 - 1, [110, 160, 90]); }
    [46, 162].forEach(function (y) { pix.poly([[cx - 9, y - 5], [cx, y], [cx - 9, y + 5]], [186, 34, 42]); pix.poly([[cx + 9, y - 5], [cx, y], [cx + 9, y + 5]], [186, 34, 42]); pix.disc(cx, y, 2.4, [226, 70, 70]); });
    var S = new Scene({ sc: 0.98, ax: 60, ay: 168 }), t = { y: 0.3, ry: 0.12 }, U = function (px, py) { return [(px - 60) / 44.1, (168 - py) / 43.5]; };
    var P = FEM({ fit: 1, top: [124, 50, 150], sash: [124, 50, 150], hairCol: [70, 40, 30], skin: [236, 200, 172], hair: 2,
      pose: { lean: -0.03, twist: 0.2, sway: -0.02, face: [-0.6, 0.05, 1], legs: [[[0.34, -0.94, 0.12], [-0.72, -0.62, -0.42], [-0.3, -1, 0]], [[0.05, -1, 0.02], [0, -1, 0], [0, -1, 0.45]]], arms: [[[0.72, -0.66, 0.12], [0.85, -0.3, 0.3]], [[0.72, -0.66, 0.12], [0.85, -0.3, 0.3]]] } }), o = S.human(P, t);
    rod(S, t, o.rh, [0.15, 1, 0], 0.2, 0.22, 0.014, WHITE); rod(S, t, o.lh, [-0.15, 1, 0], 0.2, 0.22, 0.014, WHITE);
    var corner = function (px, py, kind) { var q = U(px, py), tt = { x: q[0], y: q[1], s: 0.62 };
      if (kind === 0) S.human({ garb: 'robe', robe: [226, 220, 204], top: [226, 220, 204], hair: 2, hairCol: [222, 180, 90], skin: [232, 196, 168] }, { x: q[0], y: q[1] - 0.86, s: 0.66 });
      else if (kind === 1) { S.sph(tt, [0, 0.3, 0], 0.3, M([96, 66, 40], 0.1, 8, { n: 0.4 })); S.sph(tt, [0, 0.72, 0.08], 0.2, M([236, 232, 222], 0.1, 8)); S.cap(tt, [0, 0.7, 0.24], [0, 0.58, 0.44], 0.075, 0.015, M([230, 180, 50], 0.4, 14)); [-1, 1].forEach(function (e) { S.sph(tt, [e * 0.09, 0.78, 0.23], 0.036, M([20, 16, 16])); }); }
      else beast(S, { x: q[0], y: q[1] - 0.16, ry: kind === 2 ? 0.45 : -0.45, s: 0.66 }, kind === 2 ? { col: [150, 90, 56], len: 0.8, r: 0.26, leg: 0.3, neck: 0.2, neckA: 0.6, head: 0.2, snout: 0.16, horn: [226, 216, 190], ear: 1, lie: 1, muzzle: [200, 160, 130] } : { col: [206, 136, 56], dark: [130, 72, 30], len: 0.8, r: 0.24, leg: 0.3, neck: 0.2, neckA: 0.9, head: 0.19, snout: 0.13, mane: 'lion', lie: 1, ear: 1, muzzle: [226, 190, 130] }); };
    corner(19, 50, 0); corner(101, 50, 1); corner(19, 168, 2); corner(101, 168, 3);
    S.onto(pix);
    [[19, 56], [101, 56], [19, 174], [101, 174]].forEach(function (q) { A.cloud(pix, q[0], q[1], 24, 5, [214, 214, 230], [120, 130, 170]); });
  };
})(typeof window !== 'undefined' ? window : globalThis);
