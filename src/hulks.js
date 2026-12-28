/* Crimes of Yore: the hulks (v0.60).

   The labour pit was dug into a hill that was not empty. Three things live in the rock it broke into, and all three are too big for the
   galleries they are met in. They are their own body, not a man drawn large:

     cave thurse    A boulder with arms. Its back and shoulders are crusted with stone and stand higher than its head, which is small and
                    set low between them, with two embers under the brow and a jaw wider than the skull. It walks on its knuckles. It is
                    slow, it is often asleep (and then it is one more rock in a gallery of them), and when it has you it rears and brings
                    both fists down. That blow is a long time coming and can be walked out of. If it lands, the floor jumps and you are
                    slow on your feet for a moment.
     buggane        From the Manx: a huge thing under the hill, a mane of coarse black hair, eyes like torches, tusks. Shaggy from the
                    horns to the wrists, a red mouth that is most of its head. Quicker than the thurse. Its claws open wounds, and a wound
                    left alone will kill (src/woe.js).
     long man       Half as tall again as anything else down here and a third as wide: ribs, a spine like a row of knuckles, arms to its
                    shins, fingers as long as a forearm, lank hair, and no eyes at all. It stoops because the roof makes it. It is fast,
                    it reaches a long way, it is thin and dies like something thin; and sometimes its fingers close and do not open.

   WHERE. The labour pit, about one a floor between the three (D.HULK.per). They are not staples: the pit is still the taskmasters' and
   their gangs'. The first time a floor with one is entered, the log says what there is to notice.
   WHAT THEY ARE NOT. They do not run: nothing down here has ever made them. They carry nothing a man can wear.

   Every number is in D.HULK. The body is R3.rigs.hulk; a creature's sheet names its kind and its colours. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function err(e) { COY.errors = COY.errors || []; if (COY.errors.length < 40) COY.errors.push('hulks: ' + (e && e.message ? e.message : e)); }

  D.HULK = {
    per: { thurse: 0.45, buggane: 0.3, longman: 0.35 },      /* how many a pit floor, on average */
    sleep: { thurse: 0.5, buggane: 0.2, longman: 0 },        /* how often one is found asleep */
    wind: { thurse: 0.78, buggane: 0.6, longman: 0.5 },      /* seconds a blow takes to come (anybody else's takes 0.36) */
    slam: [0.6, 1.3, 6],                                     /* the thurse's fists: chance the floor takes your feet; seconds slowed; how hard the screen jumps */
    rend: [0.4, 8, 1, 0.15],                                 /* the buggane's claws: chance of a wound; its seconds; its bite, and more a tier */
    clutch: [0.3, 1.0],                                      /* the long man's fingers: chance they close; seconds held */
    tread: 11                                                /* paces at which a hulk's tread is heard */
  };
  var H = D.HULK;

  // ------------------------------------------------------------------ the body
  var SHAPE = {
    thurse: { w: 0.42, hipW: 0.20, leg: 0.40, torso: 0.50, lean: 0.80, chest: 0.34, gut: 0.26, a1: 0.44, a2: 0.50, armR: 0.088, foreR: 0.132, fist: 0.15, legR: 0.12, headR: 0.125 },
    buggane: { w: 0.37, hipW: 0.19, leg: 0.46, torso: 0.52, lean: 0.66, chest: 0.32, gut: 0.28, a1: 0.44, a2: 0.48, armR: 0.082, foreR: 0.098, fist: 0.095, legR: 0.115, headR: 0.145 },
    longman: { w: 0.2, hipW: 0.085, leg: 0.80, torso: 0.62, lean: 0.66, chest: 0.16, gut: 0.11, a1: 0.6, a2: 0.66, armR: 0.05, foreR: 0.04, fist: 0.048, legR: 0.06, headR: 0.082 }
  };
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function lp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function ad(a, x, y, z) { return [a[0] + x, a[1] + y, a[2] + z]; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  /* a creature can turn up repainted (frozen, gilded, rotting): its colours go through the same rule everybody's skin does */
  function fxM(P, col, s, gl, x) { var M = R3.M; if (!P.fx || !P.fx.length || !R3.fxApply) return M(col, s, gl, x); var o = { c: col.slice(), s: s, g: gl, e: (x && x.e) || 0, a: 1 }; try { R3.fxApply(o, 0.7, 0.5, P); } catch (e) { return M(col, s, gl, x); } return M(o.c, o.s, o.g, { e: o.e, a: o.a, n: x && x.n }); }
  /* two bones from a to c, bending toward the pole: where the joint between them is, and where the far end got to if c was out of reach */
  function ik(a, c, l1, l2, pole) {
    var dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, mx = (l1 + l2) * 0.995;
    if (d > mx) { c = [a[0] + dx / d * mx, a[1] + dy / d * mx, a[2] + dz / d * mx]; dx = c[0] - a[0]; dy = c[1] - a[1]; dz = c[2] - a[2]; d = mx; }
    var q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), ux = dx / d, uy = dy / d, uz = dz / d, k = pole[0] * ux + pole[1] * uy + pole[2] * uz, px = pole[0] - ux * k, py = pole[1] - uy * k, pz = pole[2] - uz * k, pl = Math.sqrt(px * px + py * py + pz * pz) || 1;
    return { j: [a[0] + ux * q + px / pl * h, a[1] + uy * q + py / pl * h, a[2] + uz * q + pz / pl * h], c: c };
  }

  function hulk(b, cam, P, pose) {
    var kind = SHAPE[P.kind] ? P.kind : 'thurse', S = SHAPE[kind], Z = P.size || 1, f = pose.f || 0, ph = f * TAU, act = pose.act, dead = !!pose.dead, walk = act === 'walk' ? 1 : 0, hurt = act === 'hurt' && !dead ? 1 : 0, i, sd, j;
    var cap = function (p0, p1, r0, r1, m) { R3.cap(b, cam, [p0[0] * Z, p0[1] * Z, p0[2] * Z], [p1[0] * Z, p1[1] * Z, p1[2] * Z], r0 * Z, r1 * Z, m); }, sph = function (p, r, m) { R3.sph(b, cam, [p[0] * Z, p[1] * Z, p[2] * Z], r * Z, m); };
    var thurse = kind === 'thurse', bug = kind === 'buggane', lm = kind === 'longman';
    /* the blow lands when the picture reaches its end (src/game.js): the arms go up for the first six tenths of it, and come down in the rest */
    var t = act === 'attack' ? Math.max(0, Math.min(1, f)) : 0, up = act === 'attack' ? (t < 0.6 ? sm(t / 0.6) : 1 - sm((t - 0.6) / 0.4)) : 0, dn = act === 'attack' && t > 0.6 ? sm((t - 0.6) / 0.4) : 0;
    var hide = P.hide || [44, 42, 46], pale = P.belly || mixc(hide, [150, 140, 130], 0.3), skin = fxM(P, hide, 0.1, 6, { n: lm ? 0.35 : 0.7 }), under = fxM(P, pale, 0.1, 6, { n: 0.5 }), dark = fxM(P, mixc(hide, [0, 0, 0], 0.45), 0.12, 8, { n: 0.5 }), horn = fxM(P, P.horn || [26, 22, 22], 0.5, 26), bone = fxM(P, P.tusk || [204, 194, 168], 0.35, 18, { n: 0.3 });
    var bob = Math.abs(sin(ph)) * (lm ? 0.02 : 0.035) * walk, sway = sin(ph) * (lm ? 0.02 : 0.035) * walk, lean = S.lean - up * (lm ? 0.55 : 0.5) + dn * (lm ? 0.45 : 0.32) - hurt * 0.4 - (dead ? 0.25 : 0);
    var pv = [sway, S.leg + bob - dn * 0.05 - hurt * 0.03, -0.06 + dn * 0.1 - up * 0.04], ax = [0, cos(lean), sin(lean)], bk = [0, sin(lean), -cos(lean)];   /* the pelvis; the way the spine runs; the way the back faces */
    var along = function (u, out, side) { return [pv[0] + (side || 0), pv[1] + ax[1] * S.torso * u + bk[1] * (out || 0), pv[2] + ax[2] * S.torso * u + bk[2] * (out || 0)]; };   /* a point u of the way up the spine, `out` behind it */
    var sh = along(1, 0);

    // legs: under the pelvis, knees forward, the feet where the stride puts them
    for (sd = -1; sd <= 1; sd += 2) {
      var gp = ph + (sd > 0 ? 0 : PI), st = sin(gp) * walk * (lm ? 0.26 : 0.15), lf = Math.max(0, cos(gp)) * walk * (lm ? 0.1 : 0.06), hipJ = ad(pv, sd * S.hipW, -0.02, 0), ank = [sd * (S.hipW + (lm ? 0.03 : 0.07)) + sway * 0.3, S.legR * 0.7 + lf, -0.05 + st + dn * 0.03 * sd - hurt * 0.05 * sd];
      var L = ik(hipJ, ank, S.leg * 0.6, S.leg * 0.6, [sd * 0.3, 0, 1]); ank = L.c;
      cap(hipJ, L.j, S.legR * 1.3, S.legR, skin); sph(L.j, S.legR * 1.02, lm ? skin : dark); cap(L.j, ank, S.legR * 0.95, S.legR * 0.72, skin);
      var toe = ad(ank, sd * 0.02, -S.legR * 0.3, lm ? 0.17 : 0.15); cap(ank, toe, S.legR * 0.8, S.legR * (lm ? 0.45 : 0.62), dark);
      for (j = -1; j <= 1; j++) cap(ad(toe, j * S.legR * 0.42, 0, 0), ad(toe, j * S.legR * 0.6, -S.legR * 0.18, lm ? 0.085 : 0.07), S.legR * 0.2, 0.004, horn);
    }

    // the trunk
    cap(pv, along(0.82, 0), S.gut, S.chest, skin);
    if (!lm) { sph(along(0.3, -S.gut * 0.42), S.gut * 1.06, under); cap(along(0.5, -S.chest * 0.5), along(0.88, -S.chest * 0.42), S.chest * 0.62, S.chest * 0.7, under); }
    cap(ad(sh, -S.w * 0.9, -0.03, 0), ad(sh, S.w * 0.9, -0.03, 0), S.armR * 1.5, S.armR * 1.5, skin);                               /* the yoke of the shoulders */
    var hump = lm ? null : along(0.86, S.chest * 0.55), humpR = S.chest * (thurse ? 0.92 : 0.86); if (hump) sph(hump, humpR, skin);
    if (lm) {
      /* the long man: nothing on him but what holds him up */
      var rib = fxM(P, mixc(hide, [214, 206, 190], 0.3), 0.12, 8, { n: 0.3 }), hollow = fxM(P, mixc(hide, [20, 16, 20], 0.55), 0.05, 4);
      sph(along(0.3, -0.035), S.gut * 0.86, hollow);                                                                                 /* the belly: a hollow */
      for (i = 0; i < 5; i++) { var u = 0.5 + i * 0.1, rr = S.chest * (0.92 + i * 0.03); for (sd = -1; sd <= 1; sd += 2) { var r0 = along(u, rr * 0.75, sd * rr * 0.5), r1 = along(u - 0.03, 0, sd * rr * 1.03), r2 = along(u - 0.08, -rr * 0.92, sd * rr * 0.42); cap(r0, r1, 0.017, 0.016, rib); cap(r1, r2, 0.016, 0.012, rib); } }
      for (i = 0; i < 9; i++) sph(along(0.06 + i * 0.115, S.chest * (0.72 + sin(i * 0.39) * 0.72)), 0.03, rib);                      /* the spine, a row of knuckles */
      sph(along(0.8, S.chest * 0.55), S.chest * 0.92, skin);                                                                          /* the stoop: a back bent like a bow */
      for (sd = -1; sd <= 1; sd += 2) { sph(along(0.9, S.chest * 0.95, sd * 0.09), 0.062, skin); sph(ad(pv, sd * S.hipW * 1.15, 0.02, 0.01), 0.06, rib); }   /* shoulder blades; the points of the hips */
    }

    // the head
    var hd, tilt = lm ? 0.045 : 0, jawOpen = Math.max(up, dn * 0.7) * (lm ? 0.05 : 0.045) + hurt * 0.03, lit = !dead;
    if (thurse) {
      hd = ad(sh, 0, -0.03 + up * 0.05, 0.235); var face = fxM(P, P.face || mixc(hide, [150, 140, 132], 0.28), 0.12, 8, { n: 0.6 });
      sph(hd, S.headR, face); cap(ad(hd, -0.09, 0.055, 0.07), ad(hd, 0.09, 0.055, 0.07), 0.05, 0.05, dark);                          /* the skull, and a brow like a lintel */
      cap(ad(hd, -0.08, -0.085 - jawOpen, 0.055), ad(hd, 0.08, -0.085 - jawOpen, 0.055), 0.066, 0.066, face); sph(ad(hd, 0, -0.04, 0.1), 0.055, fxM(P, [12, 8, 10], 0.05, 4));   /* a jaw wider than the skull, and the dark behind it */
      for (sd = -1; sd <= 1; sd += 2) { cap(ad(hd, sd * 0.085, -0.09 - jawOpen, 0.105), ad(hd, sd * 0.11, 0.05 - jawOpen, 0.165), 0.028, 0.004, bone); cap(ad(hd, sd * 0.034, -0.075 - jawOpen, 0.125), ad(hd, sd * 0.036, -0.02 - jawOpen, 0.14), 0.013, 0.003, bone);
        if (lit) sph(ad(hd, sd * 0.052, 0.012, S.headR * 0.86), 0.017, R3.M(P.eyes || [255, 150, 40], 0.9, 40, { e: 1 })); }
    } else if (bug) {
      hd = ad(sh, 0, 0.0 + up * 0.06, 0.22);
      sph(hd, S.headR, dark); sph(ad(hd, 0, -0.035, 0.08), 0.1, fxM(P, P.face || [54, 42, 42], 0.1, 6, { n: 0.5 }));                 /* the head, and a muzzle that is all mouth */
      sph(ad(hd, 0, -0.065 - jawOpen * 0.6, 0.128), 0.064 + jawOpen * 0.5, fxM(P, P.maw || [86, 10, 14], 0.3, 16, { e: 0.04 }));       /* the mouth */
      cap(ad(hd, -0.07, -0.125 - jawOpen, 0.095), ad(hd, 0.07, -0.125 - jawOpen, 0.095), 0.05, 0.05, dark);                          /* the lower jaw */
      for (i = -2; i <= 2; i++) cap(ad(hd, i * 0.022, -0.012, 0.188 - Math.abs(i) * 0.008), ad(hd, i * 0.023, -0.058, 0.197 - Math.abs(i) * 0.008), 0.009, 0.002, bone);   /* a row of teeth above */
      for (sd = -1; sd <= 1; sd += 2) {
        cap(ad(hd, sd * 0.072, -0.125 - jawOpen, 0.145), ad(hd, sd * 0.105, 0.015 - jawOpen, 0.21), 0.03, 0.004, bone);              /* tusks */
        var h0 = ad(hd, sd * 0.1, 0.075, -0.02), h1 = ad(hd, sd * 0.27, 0.085, -0.06), h2 = ad(hd, sd * 0.36, 0.21, 0.0), h3 = ad(hd, sd * 0.33, 0.33, 0.1); cap(h0, h1, 0.052, 0.042, horn); cap(h1, h2, 0.042, 0.026, horn); cap(h2, h3, 0.026, 0.004, horn);   /* horns: out, up, and forward */
        if (lit) { sph(ad(hd, sd * 0.062, 0.04, S.headR * 0.86), 0.02, R3.M(P.eyes || [255, 176, 50], 0.9, 40, { e: 1 })); sph(ad(hd, sd * 0.062, 0.04, S.headR * 0.86 + 0.015), 0.008, R3.M([255, 240, 190], 0.9, 40, { e: 1 })); }   /* eyes like torches */
      }
    } else {
      var nk = ad(sh, 0, 0.02, 0.03); hd = ad(sh, tilt, 0.075 + up * 0.1 - dn * 0.04, 0.24 + dn * 0.06); cap(nk, hd, 0.04, 0.034, skin); sph(lp(nk, hd, 0.5), 0.045, skin);   /* a long neck, carried forward and low, like a vulture's */
      var chin = ad(hd, tilt * 0.6, -0.13 - jawOpen, 0.075); sph(hd, S.headR, skin); cap(hd, chin, S.headR * 0.9, S.headR * 0.58, skin);                             /* a long skull, and no eyes in it */
      for (sd = -1; sd <= 1; sd += 2) sph(ad(hd, sd * 0.034, 0.0, S.headR * 0.8), 0.024, fxM(P, mixc(hide, [10, 8, 10], 0.8), 0.02, 2));                              /* where eyes would be: two dints */
      var gape = fxM(P, [8, 5, 7], 0.02, 2), mth = ad(hd, tilt * 0.4, -0.06, 0.088); cap(mth, ad(mth, 0, -0.075 - jawOpen, 0.0), 0.036, 0.03 + jawOpen * 0.3, gape);        /* the mouth: it hangs open, and there are too many teeth in it */
      for (i = -2; i <= 2; i++) { cap(ad(mth, i * 0.014, 0.026, 0.026), ad(mth, i * 0.014, -0.004, 0.034), 0.006, 0.002, bone); cap(ad(mth, i * 0.013, -0.1 - jawOpen, 0.02), ad(mth, i * 0.013, -0.07 - jawOpen, 0.03), 0.006, 0.002, bone); }
      var lank = fxM(P, P.hair || [24, 22, 24], 0.2, 10); for (i = 0; i < 9; i++) { var la = -1.9 + i * 0.475, lx = sin(la) * S.headR * 0.95, lz2 = -Math.abs(cos(la)) * S.headR * 0.9 - 0.01, top = ad(hd, lx * 0.6, S.headR * 0.75, lz2 * 0.5), mid = ad(hd, lx * 1.1, -0.06, lz2 * 1.2), end = ad(hd, lx * 1.25 + sway, -0.4 - (i % 3) * 0.09, lz2 * 1.2 - 0.02 + bob); cap(top, mid, 0.014, 0.012, lank); cap(mid, end, 0.012, 0.003, lank); }
    }

    // arms: the shoulder, an elbow that bends out and back, and a hand where the pose puts it
    for (sd = -1; sd <= 1; sd += 2) {
      var sj = ad(sh, sd * S.w, -0.03, 0.02), ga = ph + (sd > 0 ? PI : 0), rest, high, low, wt = 1, hand;
      if (thurse) { rest = [sd * (S.w + 0.13) + sway, S.fist * 0.9 + Math.max(0, cos(ga)) * 0.07 * walk, sh[2] + 0.13 + sin(ga) * 0.17 * walk]; high = [sd * 0.13, sh[1] + 0.52, sh[2] + 0.1]; low = [sd * 0.15, S.fist * 0.9, sh[2] + 0.52]; }
      else if (bug) { wt = sd > 0 ? 1 : 0.55; rest = [sd * (S.w + 0.12) + sway, 0.2 + Math.max(0, cos(ga)) * 0.04 * walk, sh[2] + 0.08 + sin(ga) * 0.16 * walk]; high = [sd * (S.w + 0.34), sh[1] + 0.32, sh[2] - 0.08]; low = [-sd * 0.08, 0.34, sh[2] + 0.5]; }
      else { rest = [sd * (S.w + 0.05) + sway, Math.max(0.1, sh[1] - (S.a1 + S.a2) * 0.975), sh[2] + 0.07 + sin(ga) * 0.16 * walk]; high = [sd * 0.2, sh[1] + 1.0, sh[2] + 0.42]; low = [sd * 0.1, 0.45, sh[2] + 0.92]; }
      hand = lp(lp(rest, high, up * wt), low, dn * wt); if (hurt) hand = lp(rest, [sd * (S.w + 0.3), sh[1] - 0.12, sh[2] + 0.18], 0.8);
      var A = ik(sj, hand, S.a1, S.a2, lm ? [sd * (0.2 + up * 0.5), 0.1 - up * 0.4, -1] : [sd * (0.8 + up * 0.4), 0.15 - dn * 0.3, -0.6 + up * 0.5]), el = A.j; hand = A.c;
      var fore = lm ? fxM(P, mixc(hide, [38, 28, 32], 0.6), 0.1, 6, { n: 0.4 }) : skin;                                               /* the long man's arms are dark to the elbow with what he has had his hands in */
      sph(sj, lm ? S.armR * 1.25 : thurse ? 0.155 : 0.135, skin); cap(sj, el, S.armR * 1.15, S.armR, skin); sph(el, (lm ? S.armR * 1.05 : S.armR * 1.1), lm ? skin : dark); cap(el, hand, S.foreR * 0.92, S.foreR * (lm ? 0.8 : 1.12), fore);
      var dx = hand[0] - el[0], dy = hand[1] - el[1], dz = hand[2] - el[2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      if (thurse) { sph(hand, S.fist, dark); for (j = -1; j <= 1; j++) cap(ad(hand, j * 0.062, -0.02, 0.08), ad(hand, j * 0.08, -0.09, 0.23), 0.04, 0.005, horn); }
      else if (bug) { sph(hand, S.fist, dark); for (j = 0; j < 4; j++) { var jo = (j - 1.5) * 0.04, k1 = ad(hand, jo + dx * 0.08, dy * 0.08 - 0.01, dz * 0.08 + 0.05), k2 = ad(hand, jo * 1.5 + dx * 0.2, dy * 0.2 - 0.09, dz * 0.2 + 0.14); cap(ad(hand, jo * 0.7, 0, 0.02), k1, 0.024, 0.018, horn); cap(k1, k2, 0.018, 0.003, bone); }
        for (j = 0; j < 6; j++) { var fq = lp(el, hand, 0.12 + j * 0.15); cap(ad(fq, sd * 0.03, 0, -0.03), ad(fq, sd * 0.06 + sway * 0.4, -0.15 - (j % 2) * 0.05, -0.06 - bob), 0.03, 0.004, fxM(P, P.hair || [16, 14, 16], 0.15, 9, { n: 0.6 })); } }   /* hair off the forearms */
      else { sph(hand, S.fist, fore); for (j = 0; j < 4; j++) { var fo = (j - 1.5) * 0.026, f1 = ad(hand, fo * 1.6 + dx * 0.13, dy * 0.13, dz * 0.13 + 0.015), f2 = ad(hand, fo * 2.3 + dx * 0.25, dy * 0.25 + dn * 0.02, dz * 0.25 + 0.05 + up * 0.03); cap(ad(hand, fo, 0, 0), f1, 0.012, 0.009, fore); cap(f1, f2, 0.009, 0.002, horn); } cap(hand, ad(hand, -sd * 0.05 + dx * 0.07, dy * 0.07, dz * 0.07 + 0.05), 0.011, 0.003, fore); }
    }

    // what is on them
    if (thurse) {
      /* stone: it has lain still long enough for the hill to grow over it */
      var rc = P.rock || [74, 71, 68], rock = fxM(P, rc, 0.06, 4, { n: 0.95 }), rock2 = fxM(P, mixc(rc, [26, 26, 30], 0.5), 0.06, 4, { n: 0.95 });
      /* slabs, laid over the hump like slates; and a ridge of standing stones down the spine and across the shoulders */
      var SLAB = [[0, 0.62, -0.1, 0.15], [-0.52, 0.42, -0.05, 0.13], [0.54, 0.4, -0.1, 0.13], [-0.25, 0.5, -0.62, 0.12], [0.3, 0.46, -0.66, 0.12], [0, 0.3, -0.92, 0.11]];
      for (i = 0; i < SLAB.length; i++) { var q = SLAB[i], c0 = [hump[0] + q[0] * humpR, hump[1] + q[1] * humpR, hump[2] + q[2] * humpR]; cap(c0, [c0[0] + q[0] * 0.05, c0[1] + 0.05, c0[2] - 0.05], q[3], q[3] * 0.55, i % 2 ? rock2 : rock); }
      var SPK = [[0, 1.0, 0.1, 0.3, 0.07], [0, 0.96, -0.35, 0.36, 0.075], [0, 0.72, -0.78, 0.3, 0.07], [0, 0.4, -1.05, 0.2, 0.055], [-0.5, 0.82, -0.2, 0.26, 0.06], [0.52, 0.8, -0.25, 0.28, 0.06], [-0.34, 0.74, -0.7, 0.2, 0.05], [0.36, 0.7, -0.72, 0.22, 0.05], [-0.78, 0.5, 0.0, 0.18, 0.05], [0.8, 0.48, -0.05, 0.19, 0.05]];
      for (i = 0; i < SPK.length; i++) { var s0 = SPK[i], base = [hump[0] + s0[0] * humpR, hump[1] + s0[1] * humpR * 0.9, hump[2] + s0[2] * humpR]; cap(base, [base[0] + s0[0] * s0[3] * 0.8, base[1] + s0[3], base[2] + s0[2] * s0[3] * 0.45 - 0.04], s0[4], 0.006, i % 3 ? rock2 : rock); }
      for (sd = -1; sd <= 1; sd += 2) { var top2 = ad(sh, sd * (S.w + 0.03), 0.1, 0.0); cap(top2, ad(top2, sd * 0.04, 0.05, -0.03), 0.13, 0.08, rock); cap(ad(top2, sd * 0.03, 0.06, 0), ad(top2, sd * 0.16, 0.3, -0.04), 0.06, 0.006, rock2); cap(ad(top2, -sd * 0.05, 0.06, 0.04), ad(top2, -sd * 0.02, 0.22, 0.08), 0.045, 0.005, rock); }
      var glint = R3.M(P.glint || [150, 200, 230], 0.9, 50, { e: 0.35 }); cap(ad(hump, -0.14, humpR * 0.78, 0.05), ad(hump, -0.2, humpR * 0.78 + 0.12, 0.04), 0.024, 0.004, glint); cap(ad(hump, 0.22, humpR * 0.6, -0.3), ad(hump, 0.3, humpR * 0.6 + 0.1, -0.33), 0.02, 0.004, glint);   /* two splinters of crystal, grown in */
    } else if (bug) {
      /* hair: a mane from the horns down the back, over the shoulders, and off the forearms */
      var hairA = fxM(P, P.hair || [16, 14, 16], 0.15, 9, { n: 0.6 }), hairB = fxM(P, mixc(P.hair || [16, 14, 16], [70, 60, 56], 0.3), 0.15, 9, { n: 0.6 });
      for (i = 0; i < 46; i++) { var a1 = i * 2.39996, v = (i + 0.5) / 46, rr2 = Math.sqrt(1 - (1 - 2 * v) * (1 - 2 * v)), nx = cos(a1) * rr2, ny = 1 - 2 * v * 0.86, nz = sin(a1) * rr2 * 0.9 - 0.25; if (nz > 0.35 && ny < 0.5) continue;
        var o0 = [hump[0] + nx * humpR * 1.18, hump[1] + ny * humpR * 0.95, hump[2] + nz * humpR * 1.05], len = 0.15 + ((i * 7) % 5) * 0.035; cap(o0, [o0[0] + nx * 0.1 + sway * 0.5, o0[1] - len + ny * 0.04, o0[2] + nz * 0.08 - 0.04 - bob], 0.036, 0.004, i % 3 ? hairA : hairB); }
      for (i = 0; i < 12; i++) { var a2 = i / 12 * TAU, o1 = ad(hd, cos(a2) * S.headR * 0.9, S.headR * 0.55, sin(a2) * S.headR * 0.8 - 0.05); if (sin(a2) > 0.55) continue; cap(o1, ad(o1, cos(a2) * 0.07, -0.17, sin(a2) * 0.05 - 0.03), 0.03, 0.004, i % 2 ? hairA : hairB); }
      for (i = 0; i < 7; i++) cap(along(0.1 + i * 0.1, S.gut * 0.95), along(0.02 + i * 0.1, S.gut * 0.95 + 0.11), 0.035, 0.004, hairA);
    }
  }
  if (R3 && R3.rigs) { R3.rigs.hulk = R3.hulk = hulk; }

  // ------------------------------------------------------------------ the creatures
  function F(id, n, P, lv, hp, dmg, spd, ac, tags, lore, o) { var d = { id: id, n: n, rig: 'hulk', P: P, lv: lv, hp: hp, dmg: dmg, spd: spd, ac: ac, ai: 'melee', tags: tags, lore: lore, hulk: 1, noLoot: 0 }; for (var k in o) d[k] = o[k]; D.FOES[id] = d; return d; }
  F('thurse', 'cave thurse', { kind: 'thurse', hide: [44, 42, 47], belly: [72, 68, 66], rock: [88, 84, 78], eyes: [255, 150, 40] }, 9, 110, [10, 19], 1.7, 3, 'giant cave',
    'The miners broke into where it slept. It has not finished waking, and it is already angry.', { big: 1, ab: 'slam', windUp: H.wind.thurse, reach: 1.25 });
  F('buggane', 'buggane', { kind: 'buggane', hide: [30, 26, 28], belly: [52, 44, 42], hair: [16, 14, 16], eyes: [255, 186, 60] }, 9, 96, [8, 15], 2.2, 2, 'giant cave',
    'It was under the hill before the pit was. The pit let it out.', { big: 1, ab: 'rend', windUp: H.wind.buggane });
  F('longman', 'long man', { kind: 'longman', hide: [124, 117, 114], belly: [140, 132, 126], hair: [20, 18, 20] }, 8, 78, [8, 15], 2.8, 0, 'giant cave',
    'It stoops because the gallery is too low for it. It was not made for galleries.', { sc: 1.95, ab: 'clutch', windUp: H.wind.longman, reach: 1.9 });

  // where: the labour pit. One a floor between the three, some of them asleep
  var RO = D.ROSTER;
  if (RO && RO.zones && RO.zones.pit) {
    RO.kinds.thurse = { sleep: H.sleep.thurse, omen: 'One of the boulders in this gallery is breathing.' };
    RO.kinds.buggane = { sleep: H.sleep.buggane, omen: 'The pit ponies are gone from their stalls. The harness is still buckled.' };
    RO.kinds.longman = { sleep: H.sleep.longman, omen: 'The roof props are scored, high up. Higher than a man reaches.' };
    Object.keys(H.per).forEach(function (k) { (RO.zones.pit.always = RO.zones.pit.always || []).push([k, H.per[k]]); });
  }
  /* a hulk the roster put down is asleep as often as its kind sleeps (the roster's own rule is one in ten) */
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var Fl = gen0.apply(this, arguments);
    try { if (Fl && Fl.spawn && Fl.spawn.foes) { var rs = COY.RNG(((Fl.seed || 1) ^ 0x4875) >>> 0); Fl.spawn.foes.forEach(function (q) { var d = D.FOES[q.id]; if (d && d.hulk && q.roll) q.asleep = rs() < (H.sleep[q.id] || 0); }); } } catch (e) { err(e); } return Fl; };

  if (!g || !g.spawnFoe) return;
  function tier() { return (g.F && g.F.tier) || 0; }
  function tally(k) { var run = g.run; if (!run) return; run.rollN = run.rollN || {}; run.rollN[k] = (run.rollN[k] || 0) + 1; }

  // nothing down here has ever made one run
  if (D.NATURE) D.NATURE.hulk = { fearless: 1 };
  var nn0 = g.natureName; if (nn0) g.natureName = function (e) { var d = e && (e.def0 || e.def); return d && d.hulk ? 'hulk' : nn0.apply(g, arguments); };

  // what their blows do
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var p = g.p, ab = e && e.def && e.def.hulk ? e.def.ab : null, h0 = p ? p.hp : 0, r = fs0.apply(g, arguments);
    try { if (ab && p && p.hp < h0 && !g.run.over && !e.tgtA) {
        if (ab === 'slam') { if (g.shake) g.shake(H.slam[2]); if (g.rng() < H.slam[0]) { g.status(p, 'slow', H.slam[1]); g.log('Both fists come down. The floor jumps, and your feet with it.', '#ff9060'); tally('slam'); } }
        else if (ab === 'rend' && g.rng() < H.rend[0]) { g.status(p, 'bleed', H.rend[1], H.rend[2] + tier() * H.rend[3]); g.log('The buggane\u2019s claws have opened you. Bind it (B).', '#ff9060'); tally('rend'); }
        else if (ab === 'clutch' && g.rng() < H.clutch[0]) { g.status(p, 'held', H.clutch[1]); g.log('The long fingers close round you, and do not open.', '#ff9060'); tally('clutch'); }
      } } catch (er) { err(er); } return r; };

  // the first time a floor with one on it is entered, there is something to notice
  var ef0 = g.enterFloor; g.enterFloor = function (fid) { var r = ef0.apply(g, arguments);
    try { var Fl = g.F; if (Fl && g.p && !Fl.hulkSaid) { var e = (g.foes || []).filter(function (q) { return !q.dead && q.def && q.def.hulk && !q.tame; })[0]; if (e) { Fl.hulkSaid = 1; var K = RO && RO.kinds[e.id]; if (K && K.omen) g.log(K.omen, '#b8a890'); } } } catch (e2) { err(e2); } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
