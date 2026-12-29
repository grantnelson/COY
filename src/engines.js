/* Crimes of Yore: made things (v0.61).

   They were a man in plate with a cube for a head, two square lit eyes and a red dot on top: the lab automaton, the gilded sentinel, the
   Marshal of Iron and the dwarven rivet-gun, four of them, in four colours. "Like a robot emoji." They are four different things now, and
   none of them is a robot. A made thing here is an armature, a reliquary or an idol: built round something that was alive, and bound.

     armature   The lab automaton. A gaunt iron frame a head taller than a man: a spine of iron vertebrae on a brass rod, five hoops for
                ribs, and inside the hoops a glass vessel with something pale in lit fluid, which is the only bright thing on it. A brass
                death-mask with its eyes closed, a tube from its mouth to the vessel. One arm ends in three iron fingers, the other in a
                brass tube with a crystal in it, which is what it shoots with. Legs like stilts, jointed backward. Wax and ribbon on the
                top hoop: the writ that binds it. When it dies the vessel goes dark.
     idol       The gilded sentinel. A gilt statue of a woman in parade armour: a cuirass, a skirt of plates, a high collar, a serene mask
                with downcast eyes, a plate like a halo behind the head, and the gold flaking to black iron at every joint. It holds a
                flanged mace upright in both hands, the way a statue holds one. Two red slits in the mask.
     marshal    The Marshal of Iron. The same making as an idol, and nothing serene about it: black war plate, a crowned great helm with
                one slit and a furnace behind it, a mantle of chain, and a hammer.
     gun        The dwarven rivet-gun. Dwarf work, and it looks it: a riveted iron cask on four bowed legs, a fire door in its belly, a
                stub of chimney, and one long bore. It has no face and was never meant to have one.

   The body is R3.rigs.engine; a creature's sheet names its kind (P.kind) and its colours. Nothing about how they fight is changed. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, R3 = COY.r3, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  if (!R3 || !R3.rigs) return;
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function lp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function ad(a, x, y, z) { return [a[0] + x, a[1] + y, a[2] + z]; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function fxM(P, col, s, gl, x) { var M = R3.M; if (!P.fx || !P.fx.length || !R3.fxApply) return M(col, s, gl, x); var o = { c: col.slice(), s: s, g: gl, e: (x && x.e) || 0, a: (x && x.a) || 1 }; try { R3.fxApply(o, 0.7, 0.5, P); } catch (e) { return M(col, s, gl, x); } return M(o.c, o.s, o.g, { e: o.e, a: o.a, n: x && x.n }); }
  function ik(a, c, l1, l2, pole) {
    var dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, mx = (l1 + l2) * 0.995;
    if (d > mx) { c = [a[0] + dx / d * mx, a[1] + dy / d * mx, a[2] + dz / d * mx]; dx = c[0] - a[0]; dy = c[1] - a[1]; dz = c[2] - a[2]; d = mx; }
    var q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), ux = dx / d, uy = dy / d, uz = dz / d, k = pole[0] * ux + pole[1] * uy + pole[2] * uz, px = pole[0] - ux * k, py = pole[1] - uy * k, pz = pole[2] - uz * k, pl = Math.sqrt(px * px + py * py + pz * pz) || 1;
    return { j: [a[0] + ux * q + px / pl * h, a[1] + uy * q + py / pl * h, a[2] + uz * q + pz / pl * h], c: c };
  }
  /* what a blow or a shot looks like over its length: `up` rises to six tenths and falls away, `dn` is the last four tenths */
  function beat(pose) { var t = pose.act === 'attack' || pose.act === 'cast' ? Math.max(0, Math.min(1, pose.f || 0)) : 0, on = pose.act === 'attack' || pose.act === 'cast'; return { t: t, up: on ? (t < 0.6 ? sm(t / 0.6) : 1 - sm((t - 0.6) / 0.4)) : 0, dn: on && t > 0.6 ? sm((t - 0.6) / 0.4) : 0, on: on }; }

  // ------------------------------------------------------------------ the armature
  function armature(b, cam, P, pose) {
    var f = pose.f || 0, ph = f * TAU, act = pose.act, dead = !!pose.dead, walk = act === 'walk' ? 1 : 0, hurt = act === 'hurt' && !dead ? 1 : 0, B = beat(pose), Z = P.size || 1, i, sd, k;
    var cap = function (p0, p1, r0, r1, m) { R3.cap(b, cam, [p0[0] * Z, p0[1] * Z, p0[2] * Z], [p1[0] * Z, p1[1] * Z, p1[2] * Z], r0 * Z, r1 * Z, m); }, sph = function (p, r, m) { R3.sph(b, cam, [p[0] * Z, p[1] * Z, p[2] * Z], r * Z, m); };
    var glowC = P.glow || [60, 240, 220], iron = fxM(P, P.iron || [44, 46, 52], 0.55, 26, { n: 0.45 }), dark = fxM(P, [24, 24, 28], 0.4, 18, { n: 0.3 }), brass = fxM(P, P.brass || [150, 112, 54], 0.85, 34, { n: 0.3 }), dull = fxM(P, [96, 74, 44], 0.5, 18, { n: 0.5 }), wax = fxM(P, [120, 18, 22], 0.4, 20), vellum = fxM(P, [206, 190, 150], 0.05, 4, { n: 0.3 });
    var lit = !dead, glass = R3.M(lit ? mixc(glowC, [200, 230, 226], 0.5) : [40, 48, 50], 0.9, 60, { a: lit ? 0.42 : 0.6, e: lit ? 0.22 : 0 }), heart = R3.M(lit ? [236, 232, 214] : [70, 68, 62], 0.2, 8, { e: lit ? 0.75 : 0 }), halo = R3.M(glowC, 0, 1, { e: 1, a: 0.5 });
    var bob = Math.abs(sin(ph)) * 0.02 * walk, lean = 0.3 + walk * 0.06 - B.up * 0.16 - hurt * 0.3, drop = hurt * 0.04, hipY = 0.99 + bob - drop, pv = [sin(ph) * 0.015 * walk, hipY, 0];
    var up = function (u, back) { return [pv[0], pv[1] + cos(lean) * 0.66 * u + sin(lean) * (back || 0), pv[2] + sin(lean) * 0.66 * u - cos(lean) * (back || 0)]; };   /* a point u of the way up the frame, `back` behind it */
    // legs: stilts jointed backward. Hip, a knee in front, a hock behind, a spiked foot
    for (sd = -1; sd <= 1; sd += 2) { var gp = ph + (sd > 0 ? 0 : PI), st = sin(gp) * 0.2 * walk, lf = Math.max(0, cos(gp)) * 0.09 * walk, hip = ad(pv, sd * 0.075, -0.02, 0), foot = [sd * 0.11, 0.035 + lf, 0.02 + st - hurt * 0.05 * sd], hock = ad(foot, 0, 0.27, -0.13), L = ik(hip, hock, 0.42, 0.44, [sd * 0.15, 0, 1]);
      cap(hip, L.j, 0.024, 0.02, iron); sph(L.j, 0.034, brass); cap(L.j, L.c, 0.02, 0.017, iron); sph(L.c, 0.028, brass); cap(L.c, foot, 0.018, 0.014, iron);
      cap(foot, ad(foot, sd * 0.03, -0.03, 0.1), 0.016, 0.004, dark); cap(foot, ad(foot, -sd * 0.03, -0.03, 0.09), 0.016, 0.004, dark); cap(foot, ad(foot, 0, -0.03, -0.07), 0.014, 0.004, dark);
      cap(lp(hip, L.j, 0.3), lp(hip, L.j, 0.75), 0.03, 0.03, dull); }                                                      /* a brass sleeve on the thigh rod */
    // the pelvis: a gimbal
    cap(ad(pv, -0.1, -0.02, 0), ad(pv, 0.1, -0.02, 0), 0.03, 0.03, iron); sph(pv, 0.05, brass);
    // the spine: seven vertebrae on a rod, at the back
    cap(up(0, 0.07), up(1, 0.06), 0.014, 0.014, brass); for (i = 0; i < 7; i++) { var v = up(0.06 + i * 0.145, 0.075); sph(v, 0.036 - i * 0.002, iron); cap(v, ad(v, 0, 0.012, -0.05), 0.014, 0.004, dark); }
    // the vessel, and the thing in it
    var ves = up(0.42, -0.02), vtop = up(0.66, -0.02); sph(ves, 0.066, heart); if (lit) sph(ves, 0.1, halo); sph(ves, 0.14, glass); sph(vtop, 0.094, glass); cap(vtop, up(0.84, -0.02), 0.05, 0.03, glass); sph(up(0.86, -0.02), 0.034, brass);
    cap(ad(ves, 0, -0.13, 0), ad(ves, 0, -0.17, 0), 0.07, 0.05, brass);                                                   /* the cup it sits in */
    // five hoops for ribs
    for (i = 0; i < 5; i++) { var hc = up(0.2 + i * 0.15, -0.01), rx = 0.182 - Math.abs(i - 1.8) * 0.012, rz = 0.164 - Math.abs(i - 1.8) * 0.01; for (k = 0; k < 10; k++) { var a0 = k / 10 * TAU, a1 = (k + 1) / 10 * TAU; cap([hc[0] + cos(a0) * rx, hc[1], hc[2] + sin(a0) * rz], [hc[0] + cos(a1) * rx, hc[1], hc[2] + sin(a1) * rz], 0.016, 0.016, i === 4 ? brass : iron); } }
    for (sd = -1; sd <= 1; sd += 2) cap(ad(up(0.2, -0.01), sd * 0.165, 0, 0.0), ad(up(0.8, -0.01), sd * 0.15, 0, 0.0), 0.01, 0.01, iron);   /* the two stays the hoops are riveted to */
    // the writ: wax, and two ribbons
    var seal = ad(up(0.8, -0.01), 0.05, 0, 0.15); sph(seal, 0.026, wax); cap(seal, ad(seal, -0.02, -0.12, 0.012), 0.012, 0.01, vellum); cap(seal, ad(seal, 0.03, -0.1, 0.012), 0.012, 0.01, vellum);
    // the yoke of the shoulders, and two pipes up the back
    var sh = up(1, 0); cap(ad(sh, -0.25, 0, 0), ad(sh, 0.25, 0, 0), 0.03, 0.03, iron); for (sd = -1; sd <= 1; sd += 2) { sph(ad(sh, sd * 0.25, 0, 0), 0.048, brass); cap(ad(up(0.35, 0.13), sd * 0.07, 0, 0), ad(up(1.18, 0.15), sd * 0.085, 0, 0), 0.02, 0.016, dull); sph(ad(up(1.18, 0.15), sd * 0.085, 0, 0), 0.024, dark); }
    // arms: rods. The right ends in three fingers; the left in the lens
    for (sd = -1; sd <= 1; sd += 2) { var sj = ad(sh, sd * 0.25, -0.01, 0), ga = ph + (sd > 0 ? PI : 0), lens = sd < 0, rest = [sd * 0.3, sh[1] - 0.62, sh[2] + 0.06 + sin(ga) * 0.1 * walk], aim = [sd * 0.14, sh[1] - 0.02, sh[2] + 0.62], hand = lens ? lp(rest, aim, Math.max(B.up, B.dn)) : lp(rest, [sd * 0.34, sh[1] - 0.3, sh[2] + 0.22], B.up * 0.5);
      if (hurt) hand = lp(rest, [sd * 0.4, sh[1] - 0.2, sh[2] + 0.12], 0.8);
      var A = ik(sj, hand, 0.34, 0.36, [sd * 0.5, -0.1, -1]); hand = A.c; cap(sj, A.j, 0.02, 0.018, iron); sph(A.j, 0.03, brass); cap(A.j, hand, 0.018, 0.016, iron);
      var dx = hand[0] - A.j[0], dy = hand[1] - A.j[1], dz = hand[2] - A.j[2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      if (lens) { var tip = ad(hand, dx * 0.2, dy * 0.2, dz * 0.2); cap(hand, tip, 0.036, 0.048, brass); cap(ad(hand, dx * 0.05, dy * 0.05, dz * 0.05), ad(hand, dx * 0.08, dy * 0.08, dz * 0.08), 0.045, 0.045, dark); sph(tip, 0.036, R3.M(glowC, 0.6, 40, { e: lit ? 0.5 + B.up * 0.5 : 0 })); if (lit && B.on && B.t > 0.45) sph(tip, 0.06 + B.t * 0.035, halo); }
      else { sph(hand, 0.03, iron); for (k = -1; k <= 1; k++) { var f1 = ad(hand, dx * 0.07 + k * 0.022, dy * 0.07, dz * 0.07 + 0.01), f2 = ad(hand, dx * 0.13 + k * 0.03, dy * 0.13 - 0.02, dz * 0.13 + 0.03); cap(hand, f1, 0.011, 0.009, iron); cap(f1, f2, 0.009, 0.003, dark); } } }
    // a ragged mantle off the yoke: what is left of the shroud it was carried down in
    var shroud = fxM(P, P.shroud || [30, 26, 30], 0.03, 3, { n: 0.7 }), sw2 = sin(ph) * 0.03 * walk;
    for (k = 0; k < 7; k++) { var mx = (k - 3) * 0.075, len = 0.34 + ((k * 5) % 3) * 0.09; cap(ad(sh, mx, 0.0, -0.05), [sh[0] + mx * 1.25 + sw2, sh[1] - len, sh[2] - 0.2 - Math.abs(mx) * 0.2 - bob], 0.045, 0.012, shroud); }
    for (sd = -1; sd <= 1; sd += 2) cap(ad(sh, sd * 0.2, 0.0, 0.0), [sh[0] + sd * 0.3 + sw2, sh[1] - 0.3, sh[2] - 0.02], 0.05, 0.012, shroud);
    // the neck, the hood, and the mask: long, and looking at the floor
    var hd = ad(sh, 0, 0.17 - hurt * 0.03, 0.15); cap(sh, hd, 0.018, 0.016, iron);
    cap(ad(hd, 0, 0.07, -0.05), ad(sh, 0, 0.03, -0.07), 0.118, 0.15, shroud); sph(ad(hd, 0, 0.065, -0.03), 0.122, shroud);                                       /* the hood, falling to the yoke */
    var chin = ad(hd, 0, -0.17, 0.11); cap(ad(hd, 0, 0.04, 0.045), chin, 0.082, 0.05, brass); sph(ad(hd, 0, 0.05, 0.04), 0.084, brass);                              /* the face: long, smooth, shut */
    for (sd = -1; sd <= 1; sd += 2) { cap(ad(hd, sd * 0.018, 0.02, 0.125), ad(hd, sd * 0.056, 0.012, 0.11), 0.01, 0.008, dark); cap(ad(hd, sd * 0.03, -0.01, 0.118), ad(hd, sd * 0.034, -0.07, 0.125), 0.004, 0.003, dull); }   /* two closed eyes, and a line of verdigris down from each */
    cap(ad(hd, 0, 0.12, 0.1), chin, 0.006, 0.006, dark);                                                                                                           /* the seam */
    var mouth = ad(hd, 0, -0.115, 0.13); sph(mouth, 0.02, dark); cap(mouth, ad(mouth, 0.03, -0.1, 0.0), 0.014, 0.014, dull); cap(ad(mouth, 0.03, -0.1, 0.0), up(0.86, -0.02), 0.014, 0.014, dull);   /* the tube, mouth to vessel */
  }

  // ------------------------------------------------------------------ the idol (and the Marshal, who is one in war plate)
  function idol(b, cam, P, pose) {
    var f = pose.f || 0, ph = f * TAU, act = pose.act, dead = !!pose.dead, walk = act === 'walk' ? 1 : 0, hurt = act === 'hurt' && !dead ? 1 : 0, B = beat(pose), Z = P.size || 1, war = P.kind === 'marshal', i, sd, k;
    var cap = function (p0, p1, r0, r1, m) { R3.cap(b, cam, [p0[0] * Z, p0[1] * Z, p0[2] * Z], [p1[0] * Z, p1[1] * Z, p1[2] * Z], r0 * Z, r1 * Z, m); }, sph = function (p, r, m) { R3.sph(b, cam, [p[0] * Z, p[1] * Z, p[2] * Z], r * Z, m); }, disc = function (c, r, m, ax) { R3.disc(b, cam, [c[0] * Z, c[1] * Z, c[2] * Z], r * Z, m, ax); };
    var gc = P.gilt || (war ? [58, 58, 66] : [178, 140, 54]), glowC = P.glow || [255, 70, 50], gilt = fxM(P, gc, war ? 0.6 : 0.88, war ? 26 : 38, { n: 0.5 }), worn = fxM(P, mixc(gc, [20, 18, 20], war ? 0.4 : 0.55), 0.5, 20, { n: 0.6 }), black = fxM(P, [20, 19, 22], 0.4, 18, { n: 0.3 }), pale = fxM(P, war ? [84, 84, 94] : mixc(gc, [240, 226, 190], 0.45), 0.8, 40, { n: 0.2 }), cloth = fxM(P, P.cloth || (war ? [50, 14, 16] : [96, 16, 26]), 0.1, 6, { n: 0.5 }), trim = fxM(P, war ? [130, 100, 50] : [226, 190, 96], 0.9, 40);
    var lit = !dead, eye = R3.M(glowC, 0, 1, { e: lit ? 1 : 0 }), bob = Math.abs(sin(ph)) * 0.014 * walk, sway = sin(ph) * 0.012 * walk, lean = 0.03 + walk * 0.03 - B.up * 0.1 + B.dn * 0.2 - hurt * 0.18, W = war ? 1.16 : 1;
    var wa = [sway, 1.03 + bob - hurt * 0.03, 0], up = function (u, fwd, side) { return [wa[0] + (side || 0), wa[1] + cos(lean) * 0.6 * u - sin(lean) * (fwd || 0), wa[2] + sin(lean) * 0.6 * u + cos(lean) * (fwd || 0)]; };   /* a point u of the way from waist to collar, `fwd` in front of it */
    // greaves and sabatons, under the skirt
    for (sd = -1; sd <= 1; sd += 2) { var gp = ph + (sd > 0 ? 0 : PI), st = sin(gp) * 0.15 * walk, lf = Math.max(0, cos(gp)) * 0.05 * walk, hip = ad(wa, sd * 0.085 * W, -0.06, 0), foot = [sd * 0.1 * W + sway * 0.4, 0.05 + lf, 0.0 + st - hurt * 0.04 * sd], L = ik(hip, ad(foot, 0, 0.04, -0.01), 0.5, 0.48, [sd * 0.1, 0, 1]);
      cap(hip, L.j, 0.085 * W, 0.066 * W, gilt); sph(L.j, 0.07 * W, black); sph(ad(L.j, 0, 0, 0.035), 0.05 * W, gilt); cap(L.j, L.c, 0.062 * W, 0.048 * W, gilt); cap(L.c, ad(foot, 0, -0.02, 0.12), 0.052 * W, 0.034 * W, gilt); sph(ad(foot, 0, -0.01, 0.13), 0.03 * W, worn); }
    // the skirt of plates: a bell, in three tiers, with the seams showing
    cap(ad(wa, 0, 0.0, 0), [wa[0], 0.5, wa[2] + sin(ph * 2) * 0.01 * walk], 0.118 * W, 0.235 * W, gilt); cap(ad(wa, 0, -0.02, 0), ad(wa, 0, -0.2, 0), 0.128 * W, 0.17 * W, worn);
    for (k = 0; k < 8; k++) { var a = k / 8 * TAU + 0.39, cx = cos(a), sz = sin(a); cap([wa[0] + cx * 0.125 * W, wa[1] - 0.04, wa[2] + sz * 0.125 * W], [wa[0] + cx * 0.24 * W, 0.5, wa[2] + sz * 0.24 * W], 0.012, 0.014, black); }
    for (k = 0; k < 8; k++) { var a2 = k / 8 * TAU, c2 = cos(a2), s2 = sin(a2); cap([wa[0] + c2 * 0.2 * W, 0.66, wa[2] + s2 * 0.2 * W], [wa[0] + c2 * 0.246 * W, 0.47, wa[2] + s2 * 0.246 * W], 0.05 * W, 0.04 * W, k % 2 ? gilt : worn); }
    // the tabard: a strip of cloth down the front, and the crown's device on it
    cap(up(0.02, 0.125 * W), [wa[0], 0.56, wa[2] + 0.245 * W], 0.05, 0.062, cloth); sph([wa[0], 0.8, wa[2] + 0.2 * W], 0.026, trim);
    // the cuirass: a waist, a breast, a high collar
    cap(up(0, 0), up(0.62, 0.015), 0.108 * W, 0.168 * W, gilt); sph(up(0.02, 0), 0.118 * W, black); cap(up(-0.02, 0), up(0.07, 0), 0.124 * W, 0.118 * W, trim);
    if (war) { cap(up(0.5, 0.1), up(0.7, 0.12), 0.13, 0.15, gilt); cap(up(0.2, 0.1), up(0.5, 0.13), 0.004, 0.02, trim); }
    else for (sd = -1; sd <= 1; sd += 2) { sph(up(0.6, 0.095, sd * 0.076), 0.078, gilt); sph(up(0.6, 0.15, sd * 0.076), 0.02, trim); }
    cap(up(0.82, 0.01), up(1.0, 0.0), 0.1 * W, 0.074 * W, gilt); cap(up(1.0, 0), up(1.06, 0), 0.074 * W, 0.088 * W, trim); sph(up(0.86, 0.01), 0.07 * W, black);
    // pauldrons, in two lames
    var sh = up(0.86, 0);
    for (sd = -1; sd <= 1; sd += 2) { var pj = ad(sh, sd * 0.215 * W, 0.0, 0); sph(pj, 0.09 * W, gilt); cap(ad(pj, sd * 0.03, -0.03, 0), ad(pj, sd * 0.065, -0.11, 0), 0.08 * W, 0.066 * W, worn); sph(ad(pj, 0, 0.06, 0), 0.028, trim); if (war) cap(ad(pj, 0, 0.05, 0), ad(pj, sd * 0.07, 0.2, -0.02), 0.04, 0.005, black); }
    if (war) { for (k = 0; k < 7; k++) { var ax = (k - 3) * 0.062; cap(ad(sh, ax, 0.02, -0.12), [wa[0] + ax * 1.5 + sway, 0.42 + Math.abs(k - 3) * 0.04, wa[2] - 0.2 - bob], 0.034, 0.03, k % 2 ? black : worn); } }   /* a mantle of chain down the back */
    // the mace: upright in both hands at rest, overhead, and down. The Marshal's hammer stands head-down on the floor with his hands on it
    var grip0 = war ? [wa[0], 0.9, wa[2] + 0.3] : up(0.12, 0.24 * W), grip = lp(lp(grip0, ad(sh, 0.1, 0.34, 0.06), B.on ? sm(B.t / 0.6) : 0), [wa[0] + 0.04, 0.72, wa[2] + 0.5], B.dn);
    var rest = war ? (walk ? 2.0 : PI) : 0, tilt = B.on ? (B.t < 0.6 ? rest + (-0.5 - rest) * sm(B.t / 0.6) : -0.5 + 1.85 * sm((B.t - 0.6) / 0.4)) : rest + walk * (war ? 0 : 0.1) + hurt * 0.3, hx = 0.06 * walk, dir = [hx, cos(tilt), sin(tilt)], dn2 = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2]); dir = [dir[0] / dn2, dir[1] / dn2, dir[2] / dn2];
    if (war && walk) grip = [wa[0] + 0.2, 0.98, wa[2] + 0.12];   /* walking, he trails it: head low and ahead, never up beside his own */
    var but = ad(grip, -dir[0] * 0.42, -dir[1] * 0.42, -dir[2] * 0.42), top = ad(grip, dir[0] * 0.72, dir[1] * 0.72, dir[2] * 0.72), hands = [ad(grip, -dir[0] * (war && !B.on && !walk ? 0.4 : 0.1), -dir[1] * (war && !B.on && !walk ? 0.4 : 0.1), -dir[2] * (war && !B.on && !walk ? 0.4 : 0.1)), ad(grip, dir[0] * (war && !B.on && !walk ? -0.3 : 0.12), dir[1] * (war && !B.on && !walk ? -0.3 : 0.12), dir[2] * (war && !B.on && !walk ? -0.3 : 0.12))];
    cap(but, top, 0.02, 0.02, black); cap(but, ad(but, -dir[0] * 0.05, -dir[1] * 0.05, -dir[2] * 0.05), 0.026, 0.02, trim); cap(lp(but, top, 0.3), lp(but, top, 0.36), 0.024, 0.024, trim); cap(lp(but, top, 0.86), top, 0.026, 0.03, trim);
    if (war) { var hc = top, sx = Math.abs(dir[0]) < 0.9 ? 1 : 0, sz = sx ? 0 : 1; cap(ad(hc, -0.12 * sx, 0, -0.12 * sz), ad(hc, 0.12 * sx, 0, 0.12 * sz), 0.074, 0.074, black); cap(ad(hc, -0.1 * sx, 0, -0.1 * sz), ad(hc, -0.085 * sx, 0, -0.085 * sz), 0.082, 0.082, worn); cap(ad(hc, 0.085 * sx, 0, 0.085 * sz), ad(hc, 0.1 * sx, 0, 0.1 * sz), 0.082, 0.082, worn); cap(hc, ad(hc, dir[0] * 0.14, dir[1] * 0.14, dir[2] * 0.14), 0.034, 0.004, black); }
    else { sph(top, 0.05, black); for (k = 0; k < 6; k++) { var fa = k / 6 * TAU, fx2 = cos(fa), fz2 = sin(fa); cap(ad(top, fx2 * 0.03, -0.04, fz2 * 0.03), ad(top, fx2 * 0.085, 0.01, fz2 * 0.085), 0.024, 0.01, gilt); cap(ad(top, fx2 * 0.085, 0.01, fz2 * 0.085), ad(top, fx2 * 0.03, 0.07, fz2 * 0.03), 0.01, 0.014, gilt); } cap(top, ad(top, dir[0] * 0.13, dir[1] * 0.13, dir[2] * 0.13), 0.02, 0.004, trim); }
    // arms: slender, to the haft
    for (sd = -1; sd <= 1; sd += 2) { var sj = ad(sh, sd * 0.215 * W, -0.04, 0.0), hnd = ad(hands[sd > 0 ? 1 : 0], sd * 0.025, 0, 0), A = ik(sj, hnd, 0.3, 0.3, [sd * 1, -0.5, -0.2]); cap(sj, A.j, 0.046 * W, 0.04 * W, gilt); sph(A.j, 0.048 * W, black); sph(ad(A.j, sd * 0.02, 0, -0.01), 0.04 * W, gilt); cap(A.j, A.c, 0.04 * W, 0.045 * W, gilt); sph(A.c, 0.052 * W, worn); }
    // the head: a mask, a coil of gilt hair, and the plate behind it; or a crowned helm with one slit
    var hd = ad(up(1.0, 0), 0, 0.13 - hurt * 0.02, 0.02);
    if (war) { cap(ad(hd, 0, -0.07, 0), ad(hd, 0, 0.08, 0), 0.1, 0.092, gilt); sph(ad(hd, 0, 0.08, 0), 0.092, gilt); cap(ad(hd, -0.07, 0.02, 0.085), ad(hd, 0.07, 0.02, 0.085), 0.012, 0.012, black); if (lit) cap(ad(hd, -0.055, 0.02, 0.092), ad(hd, 0.055, 0.02, 0.092), 0.008, 0.008, eye);
      cap(ad(hd, 0, -0.08, 0.09), ad(hd, 0, 0.1, 0.1), 0.012, 0.012, trim); for (k = 0; k < 8; k++) { var ca = k / 8 * TAU, cb = [hd[0] + sin(ca) * 0.092, hd[1] + 0.13, hd[2] + cos(ca) * 0.092 - 0.0]; cap(cb, ad(cb, sin(ca) * 0.03, 0.1 + (k % 2 ? 0 : 0.05), cos(ca) * 0.03), 0.018, 0.003, trim); } cap(ad(hd, 0, 0.12, -0.02), ad(hd, 0, 0.14, -0.02), 0.096, 0.096, trim); }
    else {
      disc(ad(hd, 0, 0.04, -0.085), 0.2, gilt, 'z'); disc(ad(hd, 0, 0.04, -0.08), 0.15, worn, 'z'); for (k = 0; k < 12; k++) { var ra = k / 12 * TAU, r0 = ad(hd, cos(ra) * 0.19, 0.04 + sin(ra) * 0.19, -0.085); cap(r0, ad(r0, cos(ra) * 0.05, sin(ra) * 0.05, 0), 0.012, 0.003, trim); }   /* the plate behind the head */
      cap(ad(hd, 0, 0.05, 0.0), ad(hd, 0, -0.055, 0.02), 0.086, 0.064, pale); sph(ad(hd, 0, 0.065, -0.02), 0.09, gilt);                                             /* the face, and the crown of the head */
      for (sd = -1; sd <= 1; sd += 2) { cap(ad(hd, sd * 0.07, 0.07, -0.01), ad(hd, sd * 0.085, -0.03, -0.03), 0.034, 0.026, gilt); cap(ad(hd, sd * 0.02, 0.012, 0.079), ad(hd, sd * 0.05, 0.006, 0.07), 0.0075, 0.006, lit ? eye : black); cap(ad(hd, sd * 0.016, 0.03, 0.078), ad(hd, sd * 0.055, 0.026, 0.066), 0.005, 0.004, worn); }   /* hair in two wings; the eyes, cast down; the brows */
      sph(ad(hd, 0, 0.07, -0.085), 0.055, gilt); cap(ad(hd, 0, -0.03, 0.078), ad(hd, 0, -0.036, 0.078), 0.014, 0.012, worn); sph(ad(hd, 0, 0.115, 0.045), 0.018, trim); cap(ad(hd, -0.075, 0.1, 0.03), ad(hd, 0.075, 0.1, 0.03), 0.012, 0.012, trim); }   /* the coil; the mouth, closed; a circlet with one stone */
  }

  // ------------------------------------------------------------------ the rivet-gun
  function gun(b, cam, P, pose) {
    var f = pose.f || 0, ph = f * TAU, act = pose.act, dead = !!pose.dead, walk = act === 'walk' ? 1 : 0, hurt = act === 'hurt' && !dead ? 1 : 0, B = beat(pose), Z = P.size || 1, i, sd, k;
    var cap = function (p0, p1, r0, r1, m) { R3.cap(b, cam, [p0[0] * Z, p0[1] * Z, p0[2] * Z], [p1[0] * Z, p1[1] * Z, p1[2] * Z], r0 * Z, r1 * Z, m); }, sph = function (p, r, m) { R3.sph(b, cam, [p[0] * Z, p[1] * Z, p[2] * Z], r * Z, m); };
    var glowC = P.glow || [255, 170, 60], iron = fxM(P, P.iron || [62, 56, 54], 0.5, 22, { n: 0.6 }), dark = fxM(P, [26, 24, 26], 0.4, 18, { n: 0.3 }), bronze = fxM(P, [140, 100, 56], 0.8, 30, { n: 0.3 }), soot = fxM(P, [18, 16, 16], 0.05, 4), lit = !dead, fire = R3.M(glowC, 0, 1, { e: lit ? 1 : 0 });
    var by = 0.62 + Math.abs(sin(ph * 2)) * 0.015 * walk - hurt * 0.04, rec = B.dn * 0.07, c0 = [0, by, -0.3 - rec], c1 = [0, by + 0.05, 0.26 - rec];
    // four bowed legs
    for (sd = -1; sd <= 1; sd += 2) for (k = -1; k <= 1; k += 2) { var gp = ph + ((sd * k > 0) ? 0 : PI), st = sin(gp) * 0.08 * walk, lf = Math.max(0, cos(gp)) * 0.05 * walk, hip = [sd * 0.19, by - 0.08, k * 0.24 - rec], foot = [sd * 0.4, 0.03 + lf, k * 0.4 + st], knee = [sd * 0.45, by + 0.04, k * 0.34 - rec + st * 0.5];
      cap(hip, knee, 0.05, 0.042, iron); sph(knee, 0.056, bronze); cap(knee, foot, 0.042, 0.03, iron); cap(foot, ad(foot, sd * 0.05, -0.02, k * 0.03), 0.045, 0.03, dark); }
    // the cask: iron, hooped and riveted
    cap(c0, c1, 0.23, 0.23, iron); for (i = 0; i < 3; i++) { var hc = lp(c0, c1, i / 2), hr = 0.242; for (k = 0; k < 12; k++) { var a0 = k / 12 * TAU, a1 = (k + 1) / 12 * TAU; cap([hc[0] + cos(a0) * hr, hc[1] + sin(a0) * hr, hc[2]], [hc[0] + cos(a1) * hr, hc[1] + sin(a1) * hr, hc[2]], 0.02, 0.02, bronze); if (k % 2 === 0 && i < 2) sph([hc[0] + cos(a0) * 0.236, hc[1] + sin(a0) * 0.236, hc[2] + 0.28], 0.018, dark); } }
    // the fire door in its belly, and a stub of chimney
    sph(ad(c0, 0, -0.05, -0.2), 0.11, soot); sph(ad(c0, 0, -0.05, -0.22), 0.07, fire); cap(ad(c0, -0.09, -0.05, -0.25), ad(c0, 0.09, -0.05, -0.25), 0.012, 0.012, dark); cap(ad(c0, 0, -0.13, -0.25), ad(c0, 0, 0.03, -0.25), 0.012, 0.012, dark);
    cap(ad(c0, 0.1, 0.22, 0.02), ad(c0, 0.12, 0.5, -0.02), 0.05, 0.042, dark); cap(ad(c0, 0.12, 0.5, -0.02), ad(c0, 0.12, 0.53, -0.02), 0.056, 0.056, bronze);
    // the bore: one long barrel, with a hoop at the muzzle
    var m0 = ad(c1, 0, 0.02, 0.2), m1 = ad(c1, 0, 0.06 + B.up * 0.05, 0.86); cap(ad(c1, 0, 0, 0.0), m0, 0.16, 0.1, iron); cap(m0, m1, 0.08, 0.066, dark); cap(lp(m0, m1, 0.9), m1, 0.078, 0.078, bronze); cap(lp(m0, m1, 0.3), lp(m0, m1, 0.36), 0.088, 0.088, bronze); sph(m1, 0.045, soot);
    if (lit && B.on && B.t > 0.8) sph(ad(m1, 0, 0, 0.05), 0.07 + (B.t - 0.8) * 0.3, R3.M(glowC, 0, 1, { e: 1, a: 0.7 }));
    // the hopper of rivets on its back
    cap(ad(c0, -0.08, 0.25, 0.22), ad(c0, -0.08, 0.36, 0.22), 0.07, 0.09, bronze); sph(ad(c0, -0.08, 0.37, 0.22), 0.06, dark);
  }

  R3.rigs.engine = R3.engine = function (b, cam, P, pose) { return P.kind === 'idol' || P.kind === 'marshal' ? idol(b, cam, P, pose) : P.kind === 'gun' ? gun(b, cam, P, pose) : armature(b, cam, P, pose); };

  // ------------------------------------------------------------------ who is one
  function remake(id, P, o) { var d = D.FOES[id]; if (!d) return; d.rig = 'engine'; d.P = P; d.made = 1; if (o) for (var k in o) d[k] = o[k]; }
  remake('automaton', { kind: 'armature', glow: [60, 240, 220] });
  remake('sentinel', { kind: 'idol', gilt: [178, 140, 54], glow: [255, 70, 50] });
  remake('marshal', { kind: 'marshal', glow: [255, 120, 40], size: 1.14 });
  remake('rivetgun', { kind: 'gun', glow: [255, 180, 70] });
})(typeof window !== 'undefined' ? window : globalThis);
