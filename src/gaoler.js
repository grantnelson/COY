/* CRIMES OF YORE — the Gaol Master's room (v0.41).
   Between the seven floors of the cells and the torturers' floors there was a ladder like any other. Now there is a man who keeps it.

   On the last floor of the cells the ladder up stands inside a room cut for him: the room of the Gaol Master, who answers to the
   Overseer above and has every turnkey on the seven floors answering to him. The door is barred on the inside. It opens to no key
   and no pick: it has to come down (strike it, or put your shoulder to it with E). When it does he is waiting, he says so, and he is
   more than his kind: the first uncommon creature of a sentence, with one modifier out of a short list of plain ones.

   The ladder is locked, and the key to it is on his belt. With it he carries one thing worth having: a piece of gear with modifiers
   on it, known for what it is and not cursed. One time in two it is a modest thing; one time in two it is a good one.

   If no room can be cut on a floor, he stands at the foot of the ladder in the open, and everything else is the same. If he is ever
   gone and the key with him (changed into something else, sent away, wished out of the world) the floor's own guarantee applies
   (src/egress.js): the lock is found to be old, and can be broken.

     D.GAOLER                the numbers
     F.gaoler                { x, y, w, h, door, out, in, exit }   (the room; absent if none could be cut)
     g.gaolerKeeper()        the Gaol Master, if he lives
     g.gaolerReward(great)   what he carries */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, K = R3.kit, fl = Math.floor, cos = Math.cos, sin = Math.sin;
  var L = D.GAOLER = {
    area: 'cells', key: 'gaolerkey', foe: 'gaolmaster',
    sizes: [[8, 7], [7, 7], [7, 6], [6, 6]],
    doorHp: 46, kick: [5, 9], kickT: 1.1, kickNoise: 10,
    mods: ['savage', 'hulking', 'ironhide', 'warded', 'mending', 'chilling'],   /* plain ones: nothing that burns, poisons, bursts or wakes the floor */
    great: 0.5,                 /* how often what he carries is the good one */
    man: 'jailer', men: [0.5, 0.35, 0.15],   /* v0.54: he is not always alone. The chances of no turnkey in the room with him, of one, of two. Plain turnkeys: no modifiers, no bows, no wands */
    ilvl: [7, 13],              /* item level of the modest thing and of the good one (modifier tiers come every seven) */
    voice: { gender: 0, age: 52 },
    lines: ['Who breaks MY door? Back in your cell. I will carry you there myself.', 'Seven floors I keep, and not one of you has ever come through that door. You will not be the first.', 'That door has stood since before you were born. You will pay for it by the hinge.', 'So one of them walked all the way up. Good. I was bored. Come here.', 'Nobody goes up that ladder without my key. And nobody takes my key.'],
    say: 'The Gaol Master\u2019s room. Every key on seven floors hangs here, and the ladder to the torturers stands behind his chair.'
  };
  /* the key, and the man */
  if (!D.ITEMS[L.key]) D.ITEMS[L.key] = { id: L.key, k: L.key, cls: 'key', n: 'Gaol Master\u2019s Key', p: 0, cost: 0, w: 0.1 };
  D.MAIN_LOCK[L.area] = L.key;   /* the ladder out of the cells is his: no lever, no second stair, and it wants his key */
  if (!D.FOES[L.foe]) D.FOES[L.foe] = { id: L.foe, n: 'gaol master', rig: 'human', P: { garb: 'armor', top: [58, 44, 40], legs: [34, 30, 30], metal: [96, 92, 104], hat: 'helm', weapon: 'mace', bulk: 1.32, h: 1.1, cloak: [70, 18, 22], beard: 2, hairCol: [60, 52, 46], skin: [196, 160, 138] },
    lv: 4, hp: 32, dmg: [4, 8], spd: 2.6, ac: 3, ai: 'melee', tags: 'guard human', lore: 'Every turnkey on seven floors answers to him. He answers to the Overseer, and has never yet had to.', noWand: 1 };

  // ------------------------------------------------------------------ the furniture of the gaoler
  var bx = R3.box, cp = R3.cap, sp = R3.sph;
  var KEYI = M([88, 90, 100], 0.8, 34), KEYB = M([184, 146, 62], 0.85, 36), PARCH = M([226, 212, 170], 0.05, 4), INK = M([20, 18, 30], 0.6, 30), FUR = M([96, 78, 60], 0.02, 2, { n: 0.7 }), WINE = M([64, 20, 30], 0.7, 36), FLAME = M([255, 196, 96], 0, 1, { e: 1 }), GILT = M([196, 156, 66], 0.85, 34), CANVAS = M([40, 22, 28], 0.05, 4), HIDE = M([44, 30, 24], 0.3, 14), BIRCH = M([176, 160, 128], 0.05, 4), SOOTY = M([30, 30, 36], 0.5, 22), TAG = M([214, 200, 160], 0.05, 4), WOOL = M([70, 84, 110], 0.03, 3, { n: 0.5 }), BOOT = M([52, 36, 26], 0.3, 14), CHALK = M([228, 226, 216], 0, 1, { e: 0.08 }), SLATE = M([36, 40, 46], 0.2, 10);
  function key(b, f, x, y, z, len, m) { cp(b, f, [x, y, z], [x, y - len, z], 0.007, 0.007, m); sp(b, f, [x, y + 0.012, z], 0.02, m); bx(b, f, x - 0.004, y - len, z - 0.004, x + 0.03, y - len + 0.012, z + 0.004, m); bx(b, f, x - 0.004, y - len + 0.024, z - 0.004, x + 0.022, y - len + 0.034, z + 0.004, m); }
  function loop(b, f, cx, cy, z, r, n, th, m) { for (var i = 0; i < n; i++) { var a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832; cp(b, f, [cx + cos(a0) * r, cy + sin(a0) * r, z], [cx + cos(a1) * r, cy + sin(a1) * r, z], th, th, m); } }
  function lifted(f, h, sc, zo) { return { k: f.k * sc, t: function (p) { return f.t([p[0] * sc, p[1] * sc + h, p[2] * sc + (zo || 0)]); } }; }
  var MODELS = {
    /* every key on seven floors: a board the width of a man's reach, three rails of hooks, iron keys and brass, and the tally of the cells chalked above */
    greatkeys: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), i, j;
      bx(b, f, -0.5, 0.42, -0.16, 0.5, 1.72, -0.11, m.DWOOD); bx(b, f, -0.53, 0.38, -0.17, 0.53, 0.44, -0.08, m.WOOD); bx(b, f, -0.53, 1.7, -0.17, 0.53, 1.78, -0.08, m.WOOD); bx(b, f, -0.53, 0.38, -0.17, -0.48, 1.78, -0.08, m.WOOD); bx(b, f, 0.48, 0.38, -0.17, 0.53, 1.78, -0.08, m.WOOD);
      bx(b, f, -0.3, 1.5, -0.11, 0.3, 1.68, -0.1, SLATE); for (i = 0; i < 7; i++) bx(b, f, -0.25 + i * 0.075, 1.54, -0.1, -0.235 + i * 0.075, 1.64, -0.095, CHALK); bx(b, f, -0.27, 1.585, -0.098, 0.25, 1.6, -0.094, CHALK);
      for (j = 0; j < 3; j++) { var ry = 1.38 - j * 0.3; bx(b, f, -0.45, ry, -0.11, 0.45, ry + 0.03, -0.08, m.IRON); for (i = 0; i < 9; i++) { var kx = -0.4 + i * 0.1, br = (i * 7 + j * 5) % 4 === 0, len = 0.13 + ((i * 3 + j) % 3) * 0.03; if ((i + j * 2) % 7 === 3) continue; cp(b, f, [kx, ry, -0.08], [kx, ry - 0.02, -0.05], 0.006, 0.006, m.IRON); key(b, f, kx, ry - 0.04, -0.05, len, br ? KEYB : KEYI); } }
      loop(b, f, 0.36, 0.58, -0.05, 0.075, 12, 0.008, m.IRON); for (i = 0; i < 5; i++) key(b, f, 0.3 + i * 0.03, 0.52, -0.04 + (i % 2) * 0.012, 0.12 + (i % 3) * 0.02, i % 2 ? KEYB : KEYI); cp(b, f, [0.36, 0.72, -0.1], [0.36, 0.655, -0.05], 0.008, 0.008, m.IRON); }, { solid: 1, tall: 1 }],
    /* what he corrects them with: a coiled whip, a cat of nine tails, a bundle of birch, a strap, on pegs along a rail */
    lashrack: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), i;
      bx(b, f, -0.44, 0.52, -0.17, 0.44, 1.4, -0.15, M([34, 26, 24], 0.05, 4, { n: 0.3 }));
      bx(b, f, -0.46, 1.34, -0.16, 0.46, 1.46, -0.11, m.DWOOD); bx(b, f, -0.46, 0.5, -0.16, -0.4, 1.46, -0.12, m.DWOOD); bx(b, f, 0.4, 0.5, -0.16, 0.46, 1.46, -0.12, m.DWOOD); bx(b, f, -0.46, 0.5, -0.16, 0.46, 0.58, -0.11, m.DWOOD);
      for (i = 0; i < 4; i++) cp(b, f, [-0.33 + i * 0.22, 1.4, -0.11], [-0.33 + i * 0.22, 1.4, -0.03], 0.012, 0.012, m.IRON);
      loop(b, f, -0.33, 1.14, -0.04, 0.13, 14, 0.016, HIDE); loop(b, f, -0.33, 1.14, -0.025, 0.09, 12, 0.014, HIDE); cp(b, f, [-0.33, 1.4, -0.04], [-0.33, 1.27, -0.04], 0.018, 0.016, m.LEATHER); cp(b, f, [-0.25, 1.03, -0.03], [-0.2, 0.78, -0.02], 0.012, 0.005, HIDE);
      cp(b, f, [-0.11, 1.4, -0.04], [-0.11, 1.16, -0.04], 0.022, 0.02, m.DWOOD); sp(b, f, [-0.11, 1.15, -0.04], 0.026, m.BRASS); for (i = 0; i < 9; i++) { var tx = -0.11 + (i - 4) * 0.018; cp(b, f, [-0.11, 1.14, -0.04], [tx + ((i % 3) - 1) * 0.01, 0.74 + (i % 2) * 0.04, -0.03 + (i % 3) * 0.012], 0.006, 0.004, HIDE); sp(b, f, [tx + ((i % 3) - 1) * 0.01, 0.74 + (i % 2) * 0.04, -0.03 + (i % 3) * 0.012], 0.01, HIDE); }
      for (i = 0; i < 7; i++) cp(b, f, [0.11 + (i - 3) * 0.008, 1.38, -0.04 + (i % 2) * 0.01], [0.11 + (i - 3) * 0.024, 0.66, -0.03 + (i % 3) * 0.012], 0.006, 0.003, BIRCH); bx(b, f, 0.07, 1.2, -0.06, 0.15, 1.26, -0.02, m.RED); bx(b, f, 0.07, 1.34, -0.06, 0.15, 1.38, -0.02, m.RED);
      bx(b, f, 0.29, 0.86, -0.05, 0.37, 1.38, -0.035, m.LEATHER); bx(b, f, 0.305, 1.3, -0.052, 0.355, 1.4, -0.03, m.DWOOD); sp(b, f, [0.33, 0.9, -0.03], 0.012, m.BRASS); sp(b, f, [0.33, 1.0, -0.03], 0.012, m.BRASS); }, { solid: 1, tall: 1 }],
    /* irons, by size: manacles in pairs on a rail, a collar on its chain, and a ball left on the floor for the next one */
    ironsrack: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), i, j;
      bx(b, f, -0.46, 0.3, -0.16, 0.46, 1.56, -0.12, m.DWOOD); for (j = 0; j < 2; j++) { var ry = 1.42 - j * 0.46; bx(b, f, -0.46, ry, -0.12, 0.46, ry + 0.035, -0.08, m.IRON);
        for (i = 0; i < 4; i++) { var mx = -0.33 + i * 0.22; if (j === 1 && i === 3) continue; cp(b, f, [mx, ry, -0.07], [mx, ry - 0.1, -0.05], 0.007, 0.007, m.IRON); loop(b, f, mx - 0.045, ry - 0.17, -0.05, 0.042, 9, 0.011, m.IRON); loop(b, f, mx + 0.045, ry - 0.17, -0.05, 0.042, 9, 0.011, m.IRON); cp(b, f, [mx - 0.01, ry - 0.13, -0.05], [mx + 0.01, ry - 0.13, -0.05], 0.008, 0.008, m.IRON); } }
      for (i = 0; i < 6; i++) loop(b, f, 0.33, 0.9 - i * 0.045, -0.05 + (i % 2) * 0.012, 0.018, 6, 0.006, m.IRON); loop(b, f, 0.33, 0.56, -0.05, 0.07, 12, 0.014, m.IRON); sp(b, f, [0.4, 0.56, -0.05], 0.018, m.IRON);
      sp(b, f, [-0.22, 0.11, 0.12], 0.11, SOOTY); for (i = 0; i < 5; i++) loop(b, f, -0.1 + i * 0.05, 0.03 + (i % 2) * 0.012, 0.14, 0.018, 6, 0.007, m.IRON); loop(b, f, 0.18, 0.03, 0.14, 0.05, 9, 0.012, m.IRON); }, { solid: 1, tall: 1 }],
    /* what was taken off them at the door, kept in the order they came: bundles with a tag, boots, a hat, a fiddle nobody will come back for */
    effectshelf: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), i, j;
      bx(b, f, -0.48, 0, -0.18, 0.48, 1.62, -0.14, m.DWOOD); bx(b, f, -0.5, 0, -0.18, -0.46, 1.62, 0.16, m.WOOD); bx(b, f, 0.46, 0, -0.18, 0.5, 1.62, 0.16, m.WOOD); for (j = 0; j < 4; j++) bx(b, f, -0.48, 0.1 + j * 0.44, -0.18, 0.48, 0.14 + j * 0.44, 0.16, m.WOOD);
      var sy = function (j2) { return 0.14 + j2 * 0.44; };
      for (i = 0; i < 3; i++) { var x0 = -0.4 + i * 0.28, mat = [m.SACK, WOOL, m.CLOTH][i]; bx(b, f, x0, sy(3), -0.1, x0 + 0.2, sy(3) + 0.16 + (i % 2) * 0.05, 0.1, mat); bx(b, f, x0 + 0.09, sy(3), -0.11, x0 + 0.11, sy(3) + 0.17 + (i % 2) * 0.05, 0.11, m.DWOOD); bx(b, f, x0 + 0.04, sy(3) + 0.05, 0.1, x0 + 0.1, sy(3) + 0.11, 0.105, TAG); }
      cp(b, f, [-0.34, sy(2), 0], [-0.34, sy(2) + 0.2, 0], 0.045, 0.04, BOOT); bx(b, f, -0.38, sy(2), -0.04, -0.3, sy(2) + 0.05, 0.12, BOOT); cp(b, f, [-0.22, sy(2), 0], [-0.22, sy(2) + 0.2, 0], 0.045, 0.04, BOOT); bx(b, f, -0.26, sy(2), -0.04, -0.18, sy(2) + 0.05, 0.12, BOOT);
      cp(b, f, [0.05, sy(2), 0], [0.05, sy(2) + 0.015, 0], 0.13, 0.13, HIDE); cp(b, f, [0.05, sy(2) + 0.015, 0], [0.05, sy(2) + 0.12, 0], 0.075, 0.06, HIDE); bx(b, f, 0.26, sy(2), -0.08, 0.42, sy(2) + 0.1, 0.08, m.LINEN); bx(b, f, 0.26, sy(2) + 0.1, -0.07, 0.42, sy(2) + 0.17, 0.07, m.RED); bx(b, f, 0.3, sy(2) + 0.03, 0.08, 0.36, sy(2) + 0.09, 0.085, TAG);
      R3.ball(b, f, [-0.24, sy(1) + 0.05, 0], 0.1, 0.05, 0.075, m.WOOD); bx(b, f, -0.15, sy(1) + 0.03, -0.014, 0.1, sy(1) + 0.06, 0.014, m.DWOOD); bx(b, f, 0.1, sy(1) + 0.02, -0.02, 0.14, sy(1) + 0.07, 0.02, m.DWOOD); cp(b, f, [-0.32, sy(1) + 0.105, 0.05], [0.16, sy(1) + 0.075, 0.07], 0.004, 0.004, BIRCH);
      bx(b, f, 0.24, sy(1), -0.08, 0.44, sy(1) + 0.22, 0.1, m.SACK); cp(b, f, [0.34, sy(1) + 0.22, 0.01], [0.34, sy(1) + 0.28, 0.01], 0.03, 0.05, m.SACK); bx(b, f, 0.3, sy(1) + 0.08, 0.1, 0.36, sy(1) + 0.14, 0.105, TAG);
      for (i = 0; i < 3; i++) bx(b, f, -0.42 + i * 0.3, sy(0), -0.1, -0.2 + i * 0.3, sy(0) + 0.2, 0.1, i === 1 ? m.DWOOD : m.WOOD); bx(b, f, -0.36, sy(0) + 0.07, 0.1, -0.3, sy(0) + 0.13, 0.105, TAG); bx(b, f, 0.24, sy(0) + 0.07, 0.1, 0.3, sy(0) + 0.13, 0.105, TAG); }, { solid: 1, tall: 1 }],
    /* the one soft thing in seven floors: a canvas in a gilt frame, a woman in red lying at her ease on a couch, and a candle kept lit under it. It is paint: flat to the wall */
    gaolerpicture: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), Z = -0.118, SKIN = M([232, 190, 164], 0.15, 8), SKIN2 = M([206, 160, 136], 0.1, 6), HAIR = M([40, 20, 16], 0.2, 8), SILK = M([156, 22, 40], 0.3, 14), COUCH = M([70, 22, 30], 0.1, 6, { n: 0.4 }), DUSK = M([46, 30, 40], 0.05, 4), GOLDD = M([150, 116, 46], 0.7, 26),
        limb = function (a, b2, r0, r1, mat) { cp(b, f, [a[0], a[1], Z], [b2[0], b2[1], Z], r0, r1, mat); };
      bx(b, f, -0.5, 0.84, -0.17, 0.5, 1.66, -0.13, GILT); bx(b, f, -0.47, 0.87, -0.172, 0.47, 1.63, -0.128, GOLDD); bx(b, f, -0.43, 0.91, -0.135, 0.43, 1.59, -0.122, CANVAS); bx(b, f, -0.43, 1.3, -0.13, 0.43, 1.59, -0.121, DUSK);
      bx(b, f, -0.43, 0.91, -0.13, 0.43, 1.08, -0.119, COUCH); R3.ball(b, f, [-0.3, 1.13, Z], 0.11, 0.07, 0.012, COUCH); bx(b, f, 0.3, 1.08, -0.13, 0.43, 1.36, -0.119, COUCH);
      R3.ball(b, f, [-0.27, 1.3, Z - 0.002], 0.075, 0.07, 0.01, HAIR); limb([-0.31, 1.24], [-0.36, 1.1], 0.03, 0.012, HAIR);
      limb([-0.2, 1.2], [0.02, 1.14], 0.05, 0.058, SKIN); limb([0.02, 1.14], [0.2, 1.24], 0.05, 0.036, SKIN); limb([0.2, 1.24], [0.3, 1.1], 0.034, 0.022, SKIN); limb([0.02, 1.13], [0.34, 1.12], 0.046, 0.022, SKIN2);
      limb([-0.2, 1.22], [-0.25, 1.38], 0.026, 0.02, SKIN); limb([-0.25, 1.38], [-0.3, 1.36], 0.02, 0.016, SKIN); limb([-0.12, 1.2], [0.0, 1.22], 0.022, 0.018, SKIN2);
      sp(b, f, [-0.245, 1.285, Z + 0.004], 0.042, SKIN); limb([-0.17, 1.215], [-0.1, 1.2], 0.03, 0.03, SILK); limb([-0.02, 1.15], [0.08, 1.165], 0.05, 0.046, SILK); limb([0.06, 1.1], [0.18, 0.96], 0.03, 0.012, SILK);
      bx(b, f, -0.2, 0.7, -0.17, 0.2, 0.74, -0.02, m.DWOOD); cp(b, f, [-0.14, 0.62, -0.14], [-0.14, 0.7, -0.06], 0.012, 0.012, m.IRON); cp(b, f, [0.14, 0.62, -0.14], [0.14, 0.7, -0.06], 0.012, 0.012, m.IRON); cp(b, f, [0, 0.74, -0.08], [0, 0.84, -0.08], 0.022, 0.02, M([230, 222, 196], 0.2, 10)); sp(b, f, [0, 0.87, -0.08], 0.022, FLAME); }, { solid: 1, tall: 1, light: [255, 190, 110, 2.6] }],
    /* where seven floors are kept account of: the ledger open at today, the day's keys on their ring, his lantern, his bottle */
    gaolerdesk: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), i;
      bx(b, f, -0.5, 0.66, -0.3, 0.5, 0.74, 0.3, m.DWOOD); bx(b, f, -0.48, 0.06, -0.27, -0.2, 0.66, 0.27, m.WOOD); bx(b, f, 0.2, 0.06, -0.27, 0.48, 0.66, 0.27, m.WOOD); bx(b, f, -0.2, 0.3, -0.27, 0.2, 0.66, -0.22, m.WOOD);
      for (i = 0; i < 3; i++) { bx(b, f, -0.45, 0.12 + i * 0.18, 0.27, -0.23, 0.26 + i * 0.18, 0.285, m.DWOOD); sp(b, f, [-0.34, 0.19 + i * 0.18, 0.29], 0.016, m.BRASS); bx(b, f, 0.23, 0.12 + i * 0.18, 0.27, 0.45, 0.26 + i * 0.18, 0.285, m.DWOOD); sp(b, f, [0.34, 0.19 + i * 0.18, 0.29], 0.016, m.BRASS); }
      bx(b, f, -0.2, 0.74, -0.14, 0.04, 0.762, 0.14, HIDE); bx(b, f, -0.19, 0.762, -0.13, -0.085, 0.772, 0.13, PARCH); bx(b, f, -0.075, 0.762, -0.13, 0.03, 0.772, 0.13, PARCH); for (i = 0; i < 5; i++) { bx(b, f, -0.18, 0.773, -0.1 + i * 0.045, -0.1, 0.775, -0.09 + i * 0.045, INK); bx(b, f, -0.065, 0.773, -0.1 + i * 0.045, 0.01 - (i % 2) * 0.03, 0.775, -0.09 + i * 0.045, INK); }
      cp(b, f, [0.12, 0.74, 0.16], [0.12, 0.79, 0.16], 0.03, 0.026, INK); cp(b, f, [0.12, 0.79, 0.16], [0.2, 0.96, 0.1], 0.004, 0.012, M([232, 232, 238], 0.1, 6));
      cp(b, f, [-0.36, 0.74, -0.14], [-0.36, 0.77, -0.14], 0.06, 0.06, m.BRASS); cp(b, f, [-0.36, 0.77, -0.14], [-0.36, 0.91, -0.14], 0.045, 0.045, M([255, 206, 120], 0.3, 10, { e: 0.85 })); cp(b, f, [-0.36, 0.91, -0.14], [-0.36, 0.95, -0.14], 0.055, 0.02, m.BRASS); loop(b, f, -0.36, 0.99, -0.14, 0.03, 8, 0.006, m.BRASS);
      cp(b, f, [0.36, 0.74, -0.16], [0.36, 0.9, -0.16], 0.04, 0.04, WINE); cp(b, f, [0.36, 0.9, -0.16], [0.36, 0.98, -0.16], 0.014, 0.012, WINE); cp(b, f, [0.26, 0.74, -0.06], [0.26, 0.8, -0.06], 0.026, 0.032, m.SILVER);
      R3.disc(b, f, [0.3, 0.745, 0.14], 0.06, m.IRON); for (i = 0; i < 4; i++) cp(b, f, [0.3 + cos(i * 1.3) * 0.05, 0.75, 0.14 + sin(i * 1.3) * 0.05], [0.3 + cos(i * 1.3) * 0.14, 0.75, 0.14 + sin(i * 1.3) * 0.12], 0.006, 0.006, i % 2 ? KEYB : KEYI); }, { solid: 1, light: [255, 200, 120, 3.4] }],
    /* a bed with a frame, a mattress and a fur: more than anyone below him has slept on since they came */
    gaolerbed: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0);
      bx(b, f, -0.5, 0.14, -0.3, 0.5, 0.3, 0.3, m.DWOOD); m.legs(b, f, -0.46, -0.26, 0.46, 0.26, 0.14, m.DWOOD); bx(b, f, -0.5, 0.14, -0.32, -0.44, 0.86, 0.32, m.DWOOD); bx(b, f, -0.52, 0.8, -0.34, -0.42, 0.9, 0.34, m.WOOD); bx(b, f, 0.44, 0.14, -0.32, 0.5, 0.5, 0.32, m.DWOOD);
      bx(b, f, -0.44, 0.3, -0.27, 0.44, 0.4, 0.27, m.LINEN); R3.ball(b, f, [-0.33, 0.44, 0], 0.08, 0.05, 0.19, M([226, 220, 204], 0.05, 4, { n: 0.3 })); bx(b, f, -0.16, 0.4, -0.28, 0.44, 0.45, 0.28, m.RED); bx(b, f, -0.16, 0.4, -0.28, -0.1, 0.46, 0.28, M([150, 40, 44], 0.1, 6, { n: 0.3 }));
      R3.ball(b, f, [0.22, 0.47, 0.04], 0.2, 0.035, 0.24, FUR); R3.ball(b, f, [0.34, 0.47, -0.14], 0.1, 0.03, 0.1, FUR); R3.ball(b, f, [0.36, 0.3, 0.3], 0.06, 0.12, 0.04, FUR); }, { solid: 1 }],
    /* a pot-bellied iron stove on three legs, its pipe gone up into the rock, the fire showing through the door, and a kettle on it: the only warm room on seven floors */
    gaolerstove: [function (b, c) { var m = D.ROOMS.mats(), f = K.face(c, 0), i, CAST = M([44, 44, 52], 0.55, 26), RIM = M([78, 78, 90], 0.7, 30);
      for (i = 0; i < 3; i++) { var la = i * 2.094 + 0.5; cp(b, f, [cos(la) * 0.2, 0, sin(la) * 0.2], [cos(la) * 0.16, 0.18, sin(la) * 0.16], 0.022, 0.03, CAST); }
      K.lathe(b, f, 0, 0, [[0.16, 0.02], [0.17, 0.2], [0.22, 0.25], [0.36, 0.275], [0.52, 0.27], [0.64, 0.23], [0.7, 0.19], [0.72, 0.21], [0.75, 0.21], [0.76, 0.02]], CAST, null, { seg: 14 }); K.lathe(b, f, 0, 0, [[0.42, 0.276], [0.43, 0.284], [0.45, 0.284], [0.46, 0.274]], RIM, null, { seg: 14 });
      bx(b, f, -0.11, 0.26, 0.2, 0.11, 0.5, 0.285, RIM); bx(b, f, -0.085, 0.29, 0.283, 0.085, 0.47, 0.292, m.EMBER); for (i = 0; i < 4; i++) bx(b, f, -0.075 + i * 0.045, 0.28, 0.29, -0.06 + i * 0.045, 0.48, 0.3, CAST); bx(b, f, -0.09, 0.375, 0.29, 0.09, 0.39, 0.3, CAST); sp(b, f, [0.1, 0.38, 0.3], 0.014, m.BRASS);
      K.lathe(b, f, -0.07, -0.1, [[0.74, 0.06], [1.92, 0.06]], CAST, null, { seg: 10 }); K.lathe(b, f, -0.07, -0.1, [[1.16, 0.062], [1.17, 0.072], [1.21, 0.072], [1.22, 0.062]], RIM, null, { seg: 10 });
      K.lathe(b, f, 0.09, 0.05, [[0.76, 0.02], [0.765, 0.085], [0.8, 0.1], [0.85, 0.09], [0.88, 0.05], [0.9, 0.03], [0.92, 0.012]], m.BRASS, null, { seg: 10 }); cp(b, f, [0.17, 0.82, 0.05], [0.26, 0.88, 0.05], 0.016, 0.01, m.BRASS); loop(b, f, 0.09, 0.93, 0.05, 0.06, 8, 0.006, m.IRON); }, { solid: 1, tall: 1, light: [255, 130, 60, 3] }]
  };
  try { D.ROOMS.addModels(MODELS); } catch (e) { COY.gaolerError = e; }
  /* his door: black oak a hand thick, three iron straps across it, studded, with a barred hatch at the height of his eyes and no keyhole on your side */
  R3.addProp('gaolerdoor', function (b, c) { var OAK = M([58, 40, 28], 0.08, 6, { n: 0.3 }), SEAM = M([26, 18, 14], 0.05, 4), STRAP = M([70, 72, 82], 0.75, 30), STUD = M([112, 114, 126], 0.85, 36), i, j;
    bx(b, c, -0.5, 0, -0.08, 0.5, 2.0, 0.08, OAK); for (i = -2; i <= 2; i++) bx(b, c, i * 0.2 - 0.008, 0.02, -0.086, i * 0.2 + 0.008, 1.98, 0.086, SEAM);
    [0.3, 1.0, 1.72].forEach(function (y) { bx(b, c, -0.5, y - 0.06, -0.098, 0.5, y + 0.06, 0.098, STRAP); for (j = 0; j < 6; j++) { sp(b, c, [-0.42 + j * 0.168, y, 0.1], 0.026, STUD); sp(b, c, [-0.42 + j * 0.168, y, -0.1], 0.026, STUD); } });
    bx(b, c, -0.5, 0, -0.1, 0.5, 0.07, 0.1, STRAP); bx(b, c, -0.5, 1.93, -0.1, 0.5, 2.0, 0.1, STRAP); bx(b, c, -0.5, 0, -0.1, -0.45, 2.0, 0.1, STRAP); bx(b, c, 0.45, 0, -0.1, 0.5, 2.0, 0.1, STRAP);
    bx(b, c, -0.16, 1.3, -0.1, 0.16, 1.56, 0.1, STRAP); bx(b, c, -0.12, 1.34, -0.104, 0.12, 1.52, 0.104, M([8, 7, 10], 0, 1)); for (i = 0; i < 3; i++) cp(b, c, [-0.08 + i * 0.08, 1.33, 0], [-0.08 + i * 0.08, 1.53, 0], 0.014, 0.014, STUD); });

  L.props = Object.keys(MODELS);
  /* what holds things: his desk and the shelf of what was taken off the prisoners */
  (function () { var TH = D.THINGS, IN = D.INSIDE; if (!TH || !IN) return; IN.view.gaolerdesk = 'tabletop'; IN.view.effectshelf = 'shelves'; TH.holds.gaolerdesk = 'gaolerdesk'; TH.holds.effectshelf = 'effectshelf'; TH.names.gaolerdesk = 'Gaol Master\u2019s desk'; TH.names.effectshelf = 'shelf of prisoners\u2019 effects'; TH.stash.gaolerdesk = [0, 1, 2]; TH.stash.effectshelf = [0.1, 0.6, 3]; })();

  // ------------------------------------------------------------------ the room
  var gen0 = COY.genFloor; COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { if (F && !F.gaolerDone && fid === L.area + '#' + (D.floorsOf(L.area) - 1) && F.exit && F.exit.lock === L.key) { F.gaolerDone = 1; build(F, COY.RNG((F.seed ^ 0x10d6e) >>> 0)); } } catch (e) { COY.gaolerError = COY.gaolerError || e; }
    return F; };
  function build(F, rng) { var n = F.n, ex = F.exit, c = null, i, far = F.pathLen || 30;
    /* the door must stand where you can walk to it with nothing in the way but doors that open to a hand: never beyond a locked door or a hidden one.
       The floor's own way up was laid so, and this one is no harder to come to */
    var open = new Int16Array(n * n), walk = function (d) { return !!d.imp || d.state === 'closed'; }; F.bfs(fl(F.start.x), fl(F.start.y), open, 0, walk);
    for (i = 0; i < L.sizes.length * 6 && !c; i++) { var sz = L.sizes[i % L.sizes.length]; c = COY.carveRoom(F, rng, sz[0], sz[1], Math.max(10, far * (i < L.sizes.length * 2 ? 0.45 : 0.2)));
      if (c && !L.anywhere && !(open[(c.dy - c.oy) * n + c.dx - c.ox] >= 0)) { /* cut beside ground that lies behind a lock: filled in again */ var ux, uy; for (uy = c.y; uy < c.y + c.h; uy++) for (ux = c.x; ux < c.x + c.w; ux++) { F.wall[uy * n + ux] = 1; F.room[uy * n + ux] = 0; } F.wall[c.dy * n + c.dx] = 1; F.room[c.dy * n + c.dx] = 0; delete F.doors[c.dy * n + c.dx]; if (F.chambers && F.chambers[F.chambers.length - 1] === c) F.chambers.pop(); c = null; } }
    if (!c) { /* no rock to cut it from: he keeps the ladder in the open */ var s0 = null; for (i = 0; i < 40 && !s0; i++) { var ax = ex.x + rng.int(-2, 2), ay = ex.y + rng.int(-2, 2); if (F.free(ax, ay, 0.4) && Math.hypot(ax - ex.x, ay - ex.y) > 1.2) s0 = { x: ax, y: ay }; } F.spawn.foes.push({ id: L.foe, x: s0 ? s0.x : ex.x, y: s0 ? s0.y : ex.y, carries: L.key, gaoler: 1 }); return; }
    c.kind = 'gaoler'; var d = c.door, cx = c.x + (c.w >> 1), cy = c.y + (c.h >> 1), used = {}, key = function (x, y) { return x + ',' + y; }, take = function (x, y) { used[key(x, y)] = 1; };
    d.state = 'locked'; d.key = null; d.pick = 99; d.found = true; d.bars = false; d.gaoler = 1; d.hp = L.doorHp;
    /* the ladder: against the wall facing the door */
    var lx = c.ox > 0 ? c.x + c.w - 1 : c.ox < 0 ? c.x : cx, ly = c.oy > 0 ? c.y + c.h - 1 : c.oy < 0 ? c.y : cy; ex.x = lx + 0.5; ex.y = ly + 0.5; F.end = { x: ex.x, y: ex.y };
    var inx = c.dx + c.ox, iny = c.dy + c.oy, outx = c.dx - c.ox, outy = c.dy - c.oy; take(lx, ly); take(lx - c.ox, ly - c.oy); take(inx, iny); take(inx + c.ox, iny + c.oy);
    /* the way from the door to the ladder is kept clear: nothing stands in that row (or column) */
    for (i = 0; i <= Math.max(c.w, c.h); i++) take(inx + c.ox * i, iny + c.oy * i);
    var pal = D.ROOMS.paletteOf(F.area || L.area), put = function (id, x, y, side, extra) { if (!R3.propFn(id) || used[key(x, y)] || F.block[y * n + x]) return null; var p = { id: id, v: (D.ROOMS.models || {})[id] ? pal : 0, x: x + 0.5, y: y + 0.5, rot: side === undefined ? 0 : (D.ROOMS.rotFor[side] + (D.ROOMS.flip[id] ? 2 : 0)) % 4, room: 'gaoler', gaoler: 1 }; if (side !== undefined) p.side = side; if (extra) for (var k in extra) p[k] = extra[k]; F.props.push(p); take(x, y); if (R3.PROP_SOLID[id]) F.block[y * n + x] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) { p.ltR = { x: p.x, y: p.y, r: lt[3], c: lt, warm: true, fire: true }; F.lights.push(p.ltR); } return p; };
    /* wall tiles by side: 0 wall to the north, 1 west, 2 south, 3 east. Things with a face go on the north and west walls, where the face can be seen */
    var wall = [[], [], [], []], x, y; for (x = c.x; x < c.x + c.w; x++) { wall[0].push([x, c.y]); wall[2].push([x, c.y + c.h - 1]); } for (y = c.y + 1; y < c.y + c.h - 1; y++) { wall[1].push([c.x, y]); wall[3].push([c.x + c.w - 1, y]); }
    var okT = function (t) { return !used[key(t[0], t[1])] && !F.block[t[1] * n + t[0]] && Math.abs(t[0] - c.dx) + Math.abs(t[1] - c.dy) > 1 && Math.abs(t[0] - lx) + Math.abs(t[1] - ly) > 1; };
    var faces = wall[0].map(function (t) { return [t[0], t[1], 0]; }).concat(wall[1].map(function (t) { return [t[0], t[1], 1]; })).filter(okT), lows = wall[2].map(function (t) { return [t[0], t[1], 2]; }).concat(wall[3].map(function (t) { return [t[0], t[1], 3]; })).filter(okT);
    /* spread along the two far walls, a gap between each */
    var tall = ['greatkeys', 'gaolerpicture', 'lashrack', 'ironsrack', 'effectshelf', 'weaponrack'], ti = 0, last = null; faces.forEach(function (t) { if (ti >= tall.length) return; if (last && last[2] === t[2] && Math.abs(last[0] - t[0]) + Math.abs(last[1] - t[1]) < 2 && faces.length >= tall.length * 2 - 1) return; if (put(tall[ti], t[0], t[1], t[2])) { ti++; last = t; } });
    if (ti < 3) faces.forEach(function (t) { if (ti < tall.length && put(tall[ti], t[0], t[1], t[2])) ti++; });
    var low = ['gaolerbed', 'gaolerstove', 'footlocker', 'barrel'], li = 0, lastL = null; lows.forEach(function (t) { if (li >= low.length) return; if (lastL && Math.abs(lastL[0] - t[0]) + Math.abs(lastL[1] - t[1]) < 2) return; if (put(low[li], t[0], t[1], t[2])) { li++; lastL = t; } });
    /* his desk, off the line of the door, and his chair behind it */
    var px = c.ox ? 0 : 1, py = c.ox ? 1 : 0, dk = null; [[2, 1], [-2, 1], [2, -1], [-2, -1], [1, 2], [-1, 2]].some(function (o) { var tx = cx + px * o[0] + c.ox * o[1], ty = cy + py * o[0] + c.oy * o[1]; if (tx <= c.x || ty <= c.y || tx >= c.x + c.w - 1 || ty >= c.y + c.h - 1 || used[key(tx, ty)]) return false; dk = put('gaolerdesk', tx, ty, undefined, { rot: c.ox > 0 ? 1 : c.ox < 0 ? 3 : c.oy > 0 ? 2 : 0, stashSet: [{ k: 'cellkey', q: 1 }, { k: 'quill', q: 1 }, { k: 'inkpot', q: 1 }, { k: 'oldcoin', q: 2 + rng.int(0, 3) }] }); if (dk) { var hx = tx + c.ox, hy = ty + c.oy; if (hx > c.x && hy > c.y && hx < c.x + c.w - 1 && hy < c.y + c.h - 1) put('chair', hx, hy, undefined, { rot: dk.rot }); } return !!dk; });
    /* he stands between the door and his ladder */
    var gx = lx - c.ox * 2 + 0.5, gy = ly - c.oy * 2 + 0.5; F.spawn.foes = F.spawn.foes.filter(function (q) { return !(q.x >= c.x && q.y >= c.y && q.x < c.x + c.w && q.y < c.y + c.h); }); F.spawn.foes.push({ id: L.foe, x: gx, y: gy, carries: L.key, gaoler: 1 });
    F.gaoler = { x: c.x, y: c.y, w: c.w, h: c.h, dx: c.dx, dy: c.dy, ox: c.ox, oy: c.oy, out: { x: outx + 0.5, y: outy + 0.5 }, at: { x: gx, y: gy } };
    F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; }); }

  // ------------------------------------------------------------------ the door
  function gaolerDoor(F) { F = F || g.F; var Lg = F && F.gaoler; return Lg ? F.doors[Lg.dy * F.n + Lg.dx] || null : null; }
  g.gaolerDoor = gaolerDoor;
  function gaveWay(d) { var F = g.F; d.state = 'open'; d.broken = 1; d.hp = 0; g.log('The door of the gaoler\u2019s room comes off its bar and falls in.', '#ffd060'); if (A.sfx) A.sfx('boom'); if (g.shake) g.shake(4); g.noise(14); g.look(); if (g.fieldT !== undefined) g.fieldT = 0; if (g.rng() < 0.6) g.dropAt(g.mkItem('wood', {}), d.x + 0.5, d.y + 0.5); void F; }
  g.gaolerDoorFalls = gaveWay;   /* v0.44: powder opens it too (src/bombs.js) */
  var ud0 = g.useDoor; g.useDoor = function (d) { if (!d || !d.gaoler || d.state === 'open') return ud0.apply(g, arguments); var p = g.p;
    if (!g.run.saidGaoler) { g.run.saidGaoler = 1; g.log('The Gaol Master\u2019s door. There is no lock on this side: it is barred within. It will have to come down.', '#ffd9a0'); }
    return g.act('search', L.kickT, function () { if (d.state === 'open') return; d.hp = (d.hp === undefined ? L.doorHp : d.hp) - (L.kick[0] + g.rng() * (L.kick[1] - L.kick[0])) * (1 + Math.max(0, g.attr('str') - 5) * 0.06); g.noise(L.kickNoise); if (A.sfx) A.sfx('hit'); g.burst(d.x + 0.5, d.y + 0.5, '#a07840', 6); if (g.shake) g.shake(1.5);
      if (d.hp <= 0) gaveWay(d); else if (!(d.saidT > g.run.time - 3)) { d.saidT = g.run.time; g.log(d.hp < L.doorHp * 0.4 ? 'The bar is splitting. Once more.' : 'You put your shoulder to it. It shudders in its frame.', '#d8d0b8'); } void p; }); };
  /* a swing at it does what a swing at any door does; when it gives, it gives the same way */
  var sm0 = g.smash; if (sm0) g.smash = function () { var d = gaolerDoor(), was = d && d.state, r = sm0.apply(g, arguments); if (d && was !== 'open' && d.state === 'open' && !d.gaolerFell) { d.gaolerFell = 1; if (g.shake) g.shake(4); g.noise(14); } return r; };

  // ------------------------------------------------------------------ the man
  /* he is made as himself: no bow or wand put in his hand, no chance modifiers; the one he has is given him below */
  var sp0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { if (id !== L.foe) return sp0.apply(g, arguments); var o2 = {}, k; for (k in (o || {})) o2[k] = o[k]; o2.noWand = 1; o2.plain = 1; return sp0.call(g, id, x, y, o2); };
  g.gaolerKeeper = function () { for (var i = 0; i < g.foes.length; i++) if (g.foes[i].gaoler && !g.foes[i].dead) { if (g.properNames && /^Gaol Master /.test(g.foes[i].n)) g.properNames[g.foes[i].n] = 1; return g.foes[i]; } return null; };
  /* v0.54: the turnkeys in the room with him. How many is settled by the sentence's seed (not by the dice in play, so nothing else about the sentence moves), and they are put in once, when he is. */
  g.gaolerMenN = function (seed) { var r = (COY.hashStr((seed === undefined ? g.run.seed : seed) + ':gaolermen') >>> 0) / 4294967296; return r < L.men[0] ? 0 : r < L.men[0] + L.men[1] ? 1 : 2; };
  function menOf() { return g.foes.filter(function (q) { return q.hench && !q.dead; }); }
  g.gaolerMen = menOf;
  function men(e) { var F = g.F, Lg = F && F.gaoler, n = g.gaolerMenN(), rs = COY.RNG(COY.hashStr(g.run.seed + ':gaolermenAt')), tries = 0, put = 0; if (!Lg || F.gaolerMen !== undefined) return; F.gaolerMen = 0;
    while (put < n && tries++ < 120) { var x = Lg.x + 1 + rs.int(0, Math.max(0, Lg.w - 3)) + 0.5, y = Lg.y + 1 + rs.int(0, Math.max(0, Lg.h - 3)) + 0.5;
      if (!F.free(x, y, 0.4) || Math.hypot(x - e.x, y - e.y) < 1.3 || Math.hypot(x - (Lg.dx + 0.5), y - (Lg.dy + 0.5)) < 2 || g.foes.some(function (q) { return !q.dead && q !== e && Math.hypot(q.x - x, q.y - y) < 1; })) continue;
      var h = g.spawnFoe(L.man, x, y, { noElite: 1, plain: 1, noWand: 1 }); if (h && !h.dead) { h.hench = 1; h.aware = 0; h.st = {}; h.home = { x: x, y: y }; h.post = null; put++; } }
    F.gaolerMen = put; }
  function dress(e) { if (!e || e.gaolerSet) return; e.gaolerSet = 1; e.gaoler = 1; e.noWand = 1; e.wand = null;
    /* whatever the floor's small lives made of him on the way in (a post at the foot of a stair, half of a conversation), he is in his gaoler */
    var Lg = g.F && g.F.gaoler; ['talk', 'brawl'].forEach(function (k) { if (e[k]) { if (e[k][k] === e) e[k][k] = null; e[k] = null; } }); e.post = null; e.st = {}; if (Lg) { e.x = Lg.at.x; e.y = Lg.at.y; } if (!e.elite && g.elite) g.elite(e, 'magic', { mods: [L.mods[fl(g.rng() * L.mods.length)]] }); /* v0.42: he has a name, one of many, and it is the same man for the whole of a sentence */ var gm = 'Gaol Master ' + D.personName(COY.RNG(COY.hashStr(g.run.seed + ':gaolmaster')), 0); e.n = gm; if (e.def && e.def !== D.FOES[L.foe]) e.def.n = gm; if (g.proper) g.proper(gm); e.aware = 0; e.home = { x: e.x, y: e.y }; e.carries = L.key; men(e); }
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments); try { var F = g.F; if (F && F.id === L.area + '#' + (D.floorsOf(L.area) - 1)) g.foes.forEach(function (e) { if (e.id === L.foe && !e.dead) dress(e); }); } catch (e) { COY.gaolerError = COY.gaolerError || e; } return r; };
  function shout(e) { var F = g.F; if (!e || e.dead || F.gaolerSaid) return; F.gaolerSaid = 1; menOf().forEach(function (h) { h.aware = 2; h.ang = g.angTo(h, g.p); }); var line = L.lines[fl(g.rng() * L.lines.length)]; e.aware = 2; e.ang = g.angTo(e, g.p); g.text(e, '\u201c' + line.split(/[.?!]/)[0] + '!\u201d', '#ff9060', true); g.log('The ' + e.n + ': \u201c' + line + '\u201d', '#ff9060'); if (g.eliteSay && e.elite && !e.elSaid) { e.elSaid = 1; g.log(g.eliteSay(e), g.eliteCol(e)); } try { if (A.speak) A.speak(line, L.voice, 'pride'); } catch (x) { /* no voice */ } if (A.fx) { try { A.fx('bolt'); } catch (x2) { /* no such sound */ } } g.noise(10); }
  g.gaolerShout = shout;
  var kRef = null, kFid = null;
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), F = g.F, p = g.p; if (!F || !p || !g.run || g.run.over || !(dt > 0) || F.area !== L.area || !F.exit || F.exit.lock !== L.key) return r;
    var e = g.gaolerKeeper(), d = gaolerDoor(F), Lg = F.gaoler;
    if (e) { kRef = e; kFid = F.id; } else if (kRef && kFid === F.id && kRef.dead && !kRef.gaolerPaid && !kRef.tame) { var q = kRef; kRef = null; if (q.carries === L.key) { q.carries = null; g.dropAt(g.mkItem(L.key, {}), q.x, q.y); } pay(q); }   /* dead of something that was not a blow */
    if (e && Lg && d && d.state !== 'open' && !F.gaolerSaid) { /* he waits for you behind his door: he does not come out, and nothing reaches him */ var inside = p.x >= Lg.x && p.y >= Lg.y && p.x < Lg.x + Lg.w && p.y < Lg.y + Lg.h; if (!inside) { e.aware = 0; e.heard = null; e.x = e.home.x; e.y = e.home.y; e.ang = Math.atan2(Lg.dy + 0.5 - e.y, Lg.dx + 0.5 - e.x); e.act = 'idle'; e.tgtA = null; menOf().forEach(function (h) { if (!h.home) return; h.aware = 0; h.heard = null; h.x = h.home.x; h.y = h.home.y; h.act = 'idle'; h.tgtA = null; h.st.sleep = null; delete h.st.sleep; });   /* his men wait with him */ } else shout(e); }
    else if (e && !F.gaolerSaid && (!Lg || !d || d.state === 'open')) { if (!Lg ? (g.dist(e, p) < 7 && F.los(e.x, e.y, p.x, p.y)) : true) { if (Lg && !Lg.met) { Lg.met = 1; g.log(L.say, '#d8c8a0'); } shout(e); } }
    return r; };
  /* a ghost walks through what it likes (the test that walks the whole road) */
  var up0 = g.usePortal; g.usePortal = function (o) { if (o && !o.open && o.lock === L.key && g.ghost) { o.open = true; } return up0.apply(g, arguments); };

  // ------------------------------------------------------------------ what he carries
  g.gaolerReward = function (great) { var rng = g.rng, r = rng(), cls = r < 0.4 ? 'weapon' : r < 0.84 ? 'armor' : r < 0.93 ? 'ring' : 'amulet', ilvl = L.ilvl[great ? 1 : 0], lim = ilvl + 2, it = null, i;
    for (i = 0; i < 6 && !it; i++) { var pool = Object.keys(D.ITEMS).filter(function (k) { var d = D.ITEMS[k]; return d.cls === cls && (d.tier || 0) <= lim && !d.quest && !d.iron && k !== 'legendrod' && k !== 'rod' && k !== 'rags' && (d.p === undefined || d.p > 0); }); if (!pool.length) { cls = 'armor'; continue; }
      /* the good one is a thing you can use: a weapon of the kind you carry */
      if (cls === 'weapon' && great && g.p && g.p.eq.weapon) { var wd = D.ITEMS[g.p.eq.weapon.k] || {}, same = pool.filter(function (k) { var d = D.ITEMS[k]; return !!d.ranged === !!wd.ranged && !!d.zap === !!wd.zap && !d.thrown; }); if (same.length) pool = same; }
      it = g.mkItem(D.ARMS && D.ARMS.pickBase ? D.ARMS.pickBase(pool, lim) : pool[fl(rng() * pool.length)], { buc: 0 }); if (!it || !D.ITEMS[it.k]) it = null; }
    if (!it) return null; it.buc = 0; delete it.rar; g.lootify(it, ilvl, 0, great ? 2 : 1); it.unid = 0; it.id = true; it.bknown = true; it.gaoler = great ? 2 : 1; delete it.size; delete it.sizeN; return it; };
  /* however he dies (a blow, a bleed, a fall of stone), what he wore is left where he lay */
  /* what he leaves lies where it can be picked up: not under his desk or inside his stove */
  function settle() { var F = g.F, p = g.p; if (!F) return; F.items.forEach(function (q) { if (!q.it || !(q.it.k === L.key || q.it.gaoler) || F.free(q.x, q.y, 0.22)) return; var best = null, bd = 1e9, a, r; for (r = 0.5; r <= 2.5 && !best; r += 0.5) for (a = 0; a < 12; a++) { var x = q.x + cos(a * 0.5236) * r, y = q.y + sin(a * 0.5236) * r; if (F.free(x, y, 0.28) && F.los(x, y, p.x, p.y)) { var d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = { x: x, y: y }; } } } if (best) { q.x = best.x; q.y = best.y; } }); }
  function pay(e) { if (!e || e.gaolerPaid || e.tame) return; e.gaolerPaid = 1; try { settle(); } catch (x0) { /* left where it fell */ } try { var great = g.rng() < L.great, it = g.gaolerReward(great); if (it) { g.dropAt(it, e.x + 0.3, e.y + 0.3); g.log('He wore ' + g.itemName(it) + '. It is yours now.', D.RARITY_L[it.rar] ? D.RARITY_L[it.rar].col : '#7090ff'); } g.log('The key to the ladder is on his belt.', '#ffd060'); if (g.run) g.run.gaolerDone = 1; settle(); } catch (x) { COY.gaolerError = COY.gaolerError || x; } }
  var kill0 = g.kill; g.kill = function (e) { var was = e && e.gaoler && !e.gaolerPaid && !e.tame, r = kill0.apply(g, arguments); if (was) pay(e); return r; };
  /* his key goes on your belt whatever else you are carrying: a full pack cannot keep you on the seventh floor */
  var give0 = g.give; g.give = function (it) { var p = g.p; if (it && typeof it === 'object' && it.k === L.key && p && p.inv.length >= 30 && p.inv.indexOf(it) < 0) { p.inv.push(it); if (g.recalc) g.recalc(); g.log('You hang the Gaol Master\u2019s key on your belt.', '#ffd060'); return it; } return give0.apply(g, arguments); };
  /* v0.42: a sentence saved in v0.41, when this room was called a lodge and he a chief turnkey, is read as what it now is */
  try { Object.defineProperty(D.FOES, 'chiefturnkey', { value: D.FOES[L.foe], enumerable: false, configurable: true }); Object.defineProperty(D.ITEMS, 'lodgekey', { value: D.ITEMS[L.key], enumerable: false, configurable: true }); } catch (x0) { /* as it was */ }
  function migrate() { var W = g.run && g.run.world, fs = W && W.floors, id, k; if (!fs) return;
    var fixIt = function (it) { if (!it) return; if (it.k === 'lodgekey') it.k = L.key; if (it.id === 'lodgekey') it.id = L.key; if (it.lodge) { it.gaoler = it.lodge; delete it.lodge; } };
    var fixFoe = function (e) { if (!e) return; if (e.id === 'chiefturnkey') e.id = L.foe; if (e.carries === 'lodgekey') e.carries = L.key; if (e.lodge) { e.gaoler = 1; delete e.lodge; } if (e.lodgeSet) { e.gaolerSet = 1; delete e.lodgeSet; }
      if (e.def && (e.def.eliteOf === 'chiefturnkey' || e.def.id === 'chiefturnkey')) { if (e.def !== D.FOES[L.foe]) { e.def.eliteOf = L.foe; if (e.def.id === 'chiefturnkey') e.def.id = L.foe; } if (/chief turnkey/.test(e.n || '')) { var gm = 'Gaol Master ' + D.personName(COY.RNG(COY.hashStr(g.run.seed + ':gaolmaster')), 0); e.n = gm; if (e.def !== D.FOES[L.foe]) e.def.n = gm; if (e.elite) e.elite.kind = 'gaol master'; } } };
    ((g.p && g.p.inv) || []).forEach(fixIt);
    for (id in fs) { var F = fs[id]; if (!F) continue; if (F.lodge && F.lodge.at && F.lodge.out && !F.gaoler) { F.gaoler = F.lodge; delete F.lodge; } if (F.lodgeSaid) { F.gaolerSaid = F.lodgeSaid; delete F.lodgeSaid; }
      for (k in (F.doors || {})) { var d = F.doors[k]; if (d && d.lodge) { d.gaoler = d.lodge; delete d.lodge; } }
      (F.props || []).forEach(function (q) { if (/^lodge(door|desk|bed|stove|picture)$/.test(q.id)) q.id = 'gaoler' + q.id.slice(5); });
      (F.items || []).forEach(function (q) { fixIt(q.it); }); (F.portals || []).concat(F.exit ? [F.exit] : []).forEach(function (o) { if (o.lock === 'lodgekey') o.lock = L.key; if (o.key === 'lodgekey') o.key = L.key; });
      (F.foesLive || []).forEach(fixFoe); if (F.spawn) (F.spawn.foes || []).forEach(fixFoe); }
    if (g.run.saidLodge) { g.run.saidGaoler = g.run.saidLodge; delete g.run.saidLodge; } }
  (COY.saveHooks = COY.saveHooks || {}).gaoler = { get: function () { return 2; }, set: function () { try { migrate(); } catch (e) { COY.gaolerError = COY.gaolerError || e; } } };
  g.gaolerMigrate = migrate;
})(typeof window !== 'undefined' ? window : globalThis);
