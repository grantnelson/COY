/* CRIMES OF YORE: v0.45. A trap that has been found is drawn as what it is: the plate, the jaws, the wire.
   It used to be a red ring with a cross in it, whatever it was. Each kind is a small flat model (trap_<type>), rendered once to a
   sprite like any other thing on the floor, and drawn where the ring was (src/render.js asks COY.trapSprite(t)).
   Your own snare is rope, not iron, so you know it for yours. */
(function (root) {
  'use strict';
  var COY = root.COY, R3 = COY.r3, K = R3.kit, M = R3.M, bx = R3.box, cp = R3.cap, sp = R3.sph, cos = Math.cos, sin = Math.sin, PI2 = 6.2832;
  var IRON = M([58, 58, 68], 0.7, 26), DIRON = M([30, 30, 36], 0.5, 16), RUST = M([104, 58, 36], 0.25, 8, { n: 0.5 }), STEEL = M([150, 152, 164], 0.9, 40), SLAB = M([108, 104, 112], 0.1, 8, { n: 0.4 }), DSLAB = M([58, 56, 64], 0.08, 6, { n: 0.4 }), PIT = M([8, 6, 9], 0, 1), BRASS = M([176, 132, 60], 0.8, 28),
    WOOD = M([92, 64, 40], 0.08, 6, { n: 0.5 }), DWOOD = M([52, 36, 26], 0.08, 6, { n: 0.5 }), ROPE = M([150, 124, 84], 0.05, 4, { n: 0.4 }), CORD = M([96, 86, 70], 0.05, 4), BLOOD = M([92, 14, 16], 0.2, 8),
    EMBER = M([236, 78, 30], 0, 1, { e: 0.85 }), SCORCH = M([26, 20, 20], 0.05, 4, { n: 0.4 }), VIOLET = M([186, 130, 255], 0, 1, { e: 0.9 }), DVIOLET = M([70, 44, 110], 0.1, 6, { e: 0.25 }), SICK = M([70, 96, 52], 0.05, 4, { e: 0.3 });
  function F(c) { return K.face(c, 0); }
  function ringOf(b, f, r, y, n, rad, m, ez) { for (var i = 0; i < n; i++) { var a = i / n * PI2; sp(b, f, [cos(a) * r, y, sin(a) * r * (ez || 1)], rad, m); } }
  var MODELS = {
    /* an iron plate in the floor, nine holes, and the points just showing in them */
    spike: function (b, c) { var f = c, i, j; bx(b, f, -0.36, 0, -0.36, 0.36, 0.014, 0.36, DIRON); bx(b, f, -0.33, 0.014, -0.33, 0.33, 0.022, 0.33, IRON);
      for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) { R3.disc(b, f, [i * 0.2, 0.024, j * 0.2], 0.055, PIT); cp(b, f, [i * 0.2, 0.01, j * 0.2], [i * 0.2, 0.1, j * 0.2], 0.026, 0.004, STEEL); }
      for (i = 0; i < 4; i++) sp(b, f, [(i % 2 ? 0.3 : -0.3), 0.026, (i < 2 ? 0.3 : -0.3)], 0.016, RUST); sp(b, f, [0.2, 0.1, -0.2], 0.008, BLOOD); },
    /* one flagstone that sits a finger higher than its neighbours, and the slot the dart comes from */
    dart: function (b, c) { var f = c; bx(b, f, -0.3, 0, -0.3, 0.3, 0.012, 0.3, PIT); bx(b, f, -0.27, 0, -0.27, 0.27, 0.036, 0.27, SLAB); bx(b, f, -0.2, 0.036, -0.2, 0.2, 0.04, 0.2, DSLAB); bx(b, f, -0.17, 0.04, -0.17, 0.17, 0.044, 0.17, SLAB);
      sp(b, f, [0, 0.046, 0], 0.022, BRASS); cp(b, f, [0.36, 0.02, -0.1], [0.5, 0.02, 0.06], 0.008, 0.003, STEEL); cp(b, f, [0.34, 0.02, -0.12], [0.37, 0.02, -0.09], 0.014, 0.006, RUST); },
    /* a round grate over a hole that something sour comes up through */
    gas: function (b, c) { var f = F(c), i; R3.disc(b, f, [0, 0.004, 0], 0.34, DIRON); R3.disc(b, f, [0, 0.008, 0], 0.28, PIT); R3.disc(b, f, [0, 0.01, 0], 0.2, SICK); ringOf(b, f, 0.31, 0.014, 22, 0.024, IRON);
      for (i = -2; i <= 2; i++) { var w = Math.sqrt(0.09 - i * i * 0.0144); bx(b, f, i * 0.12 - 0.016, 0.012, -w, i * 0.12 + 0.016, 0.03, w, IRON); } bx(b, f, -0.29, 0.016, -0.016, 0.29, 0.034, 0.016, IRON); for (i = 0; i < 4; i++) sp(b, f, [cos(i * 1.57 + 0.78) * 0.31, 0.03, sin(i * 1.57 + 0.78) * 0.31], 0.02, RUST); },
    /* a cord at ankle height between two pegs, and the bell it is tied to */
    alarm: function (b, c) { var f = F(c), i; cp(b, f, [-0.4, 0, 0.05], [-0.4, 0.14, 0.05], 0.022, 0.016, DWOOD); cp(b, f, [0.4, 0, -0.05], [0.4, 0.14, -0.05], 0.022, 0.016, DWOOD); cp(b, f, [-0.4, 0.11, 0.05], [0.4, 0.11, -0.05], 0.006, 0.006, CORD);
      for (i = 0; i < 5; i++) sp(b, f, [0.4 + i * 0.012, 0.11 - i * 0.012, -0.05 + i * 0.02], 0.006, CORD); K.lathe(b, f, 0.46, 0.05, [[0.0, 0.05], [0.012, 0.052], [0.05, 0.034], [0.07, 0.014], [0.078, 0.006]], BRASS, null, { seg: 8 }); sp(b, f, [0.46, 0.008, 0.05], 0.014, DIRON); },
    /* iron jaws lying open, a pan between them, and a chain to a stake */
    bear: function (b, c) { var f = F(c), i, a; R3.disc(b, f, [0, 0.012, 0], 0.15, RUST); R3.disc(b, f, [0, 0.016, 0], 0.09, DIRON); sp(b, f, [0, 0.024, 0], 0.03, IRON);
      for (i = 0; i <= 14; i++) { a = i / 14 * 3.1416; sp(b, f, [cos(a) * 0.32, 0.026, 0.05 + sin(a) * 0.27], 0.036, DIRON); sp(b, f, [cos(a) * 0.32, 0.026, -0.05 - sin(a) * 0.27], 0.036, DIRON);
        if (i % 2 === 1) { cp(b, f, [cos(a) * 0.32, 0.04, 0.05 + sin(a) * 0.27], [cos(a) * 0.27, 0.15, 0.05 + sin(a) * 0.21], 0.028, 0.004, STEEL); cp(b, f, [cos(a) * 0.32, 0.04, -0.05 - sin(a) * 0.27], [cos(a) * 0.27, 0.15, -0.05 - sin(a) * 0.21], 0.028, 0.004, STEEL); } }
      bx(b, f, -0.44, 0.004, -0.06, -0.3, 0.04, 0.06, IRON); bx(b, f, 0.3, 0.004, -0.06, 0.44, 0.04, 0.06, IRON); for (i = 0; i < 6; i++) sp(b, f, [0.46 + i * 0.045, 0.016, 0.02 + sin(i * 1.2) * 0.03 + i * 0.03], 0.022, i % 2 ? IRON : DIRON); cp(b, f, [0.74, 0, 0.2], [0.74, 0.08, 0.2], 0.024, 0.016, DWOOD); },
    /* a sign burned into the stone, still warm */
    rune: function (b, c) { var f = F(c), i, a; R3.disc(b, f, [0, 0.003, 0], 0.36, SCORCH); ringOf(b, f, 0.3, 0.008, 30, 0.014, EMBER);
      var L = function (x0, z0, x1, z1) { cp(b, f, [x0, 0.01, z0], [x1, 0.01, z1], 0.014, 0.014, EMBER); }; L(0, -0.2, 0, 0.2); L(0, -0.2, 0.13, -0.06); L(0, 0.02, 0.13, -0.1); L(-0.12, 0.08, 0, 0.2); L(-0.14, -0.12, -0.06, -0.04);
      for (i = 0; i < 3; i++) { a = i * 2.094 + 0.5; sp(b, f, [cos(a) * 0.3, 0.012, sin(a) * 0.3], 0.03, EMBER); } },
    /* a ring of pale marks that turn while you look at them */
    teleport: function (b, c) { var f = F(c), i, a; R3.disc(b, f, [0, 0.003, 0], 0.36, DVIOLET); R3.disc(b, f, [0, 0.005, 0], 0.26, M([20, 14, 34], 0.05, 4)); ringOf(b, f, 0.31, 0.009, 16, 0.02, VIOLET);
      for (i = 0; i < 14; i++) { a = i * 0.62; var r = 0.03 + i * 0.016; sp(b, f, [cos(a) * r, 0.01, sin(a) * r], 0.012 + i * 0.0006, VIOLET); } },
    /* a hatch of planks cut flush with the floor */
    trapdoor: function (b, c) { var f = c, i; bx(b, f, -0.4, 0, -0.4, 0.4, 0.008, 0.4, PIT); for (i = 0; i < 4; i++) bx(b, f, -0.38 + i * 0.192, 0.006, -0.38, -0.38 + i * 0.192 + 0.178, 0.02, 0.38, i % 2 ? WOOD : DWOOD);
      bx(b, f, -0.38, 0.02, -0.26, 0.38, 0.028, -0.2, IRON); bx(b, f, -0.38, 0.02, 0.2, 0.38, 0.028, 0.26, IRON); ringOf(b, f, 0.05, 0.032, 10, 0.012, IRON); for (i = 0; i < 4; i++) { sp(b, f, [-0.3 + i * 0.2, 0.03, -0.23], 0.014, RUST); sp(b, f, [-0.3 + i * 0.2, 0.03, 0.23], 0.014, RUST); } },
    /* your own: a noose of rope laid open, pegged down */
    snare: function (b, c) { var f = F(c), i; ringOf(b, f, 0.22, 0.012, 26, 0.016, ROPE, 0.9); for (i = 0; i < 9; i++) sp(b, f, [0.22 + i * 0.03, 0.012, 0.01 + sin(i * 0.9) * 0.02], 0.014, ROPE); sp(b, f, [0.22, 0.016, 0], 0.024, CORD); cp(b, f, [0.5, 0, 0.02], [0.48, 0.12, 0.02], 0.022, 0.014, WOOD); cp(b, f, [0, 0.01, -0.06], [0.02, 0.01, 0.06], 0.008, 0.008, WOOD); }
  };
  var ID = {}; Object.keys(MODELS).forEach(function (k) { ID[k] = 'trap_' + (k === 'trapdoor' ? 'hatch' : k);   /* not 'door' in the name: the renderer gives anything called a door a tall canvas */ R3.addProp(ID[k], MODELS[k]); R3.PROP_FLAT[ID[k]] = 0.5; });
  COY.trapSprite = function (t) { if (!t) return null; var id = ID[t.type] || (t.mine ? ID.snare : ID.spike); try { return R3.prop(id, 0, 0); } catch (e) { COY.trapError = COY.trapError || e; return null; } };
  COY.trapModel = function (type) { return ID[type] || null; };
  COY.trapKinds = Object.keys(MODELS);
})(typeof window !== 'undefined' ? window : globalThis);
