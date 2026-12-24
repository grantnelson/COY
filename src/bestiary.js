/* CRIMES OF YORE: v0.46. Three kinds of body rebuilt, because seen side by side with everything else they let it down.

   THE LUMP (the escaped specimen, the glowing sludge, the cave lurker, the Deep Mother, the hedge shade and their like: every blob
   that is not a slime). It was four glossy balls in a camouflage pattern, with white ping-pong eyes. Now one squat heavy mass with
   folds round its foot, veins under a dull hide (the veins are what glow, on those that glow), small sunken eyes of uneven
   size, and a mouth with teeth above and below.
   THE WORM (cave worm, gut worm, moat serpent). It was a string of beads in two colours. Now one ringed body, drawn as a single
   length, that tapers from a thin tail to a thick neck, paler underneath, with a round mouth of teeth and two pits for eyes.
   THE BAT. It was a ball with two triangles. Now a small furred body, a head with ears, and wings with a wrist and fingers.

   The slimes (P.kind), the mimic (P.box), the machines (P.metal) and the eye-swarm are untouched: this takes only what they pass by. */
(function (root) {
  'use strict';
  var COY = root.COY, R3 = COY.r3, M = R3.M, R = COY.raster, mix = R.mix, N2 = COY.noise2, m = R3._m, mul = m.mul, set = m.set, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, TAU = PI * 2;
  var BONE = [222, 212, 190];
  function wrap(P, tex) { return P.fx ? function (a, v, o) { if (tex && tex(a, v, o) === false) return false; return R3.fxApply(o, a, v, P); } : tex; }

  /* A creature can turn up repainted (frozen, gilded, rotting and seventeen more). A few bodies were drawn without any of that in mind
     (the mimic, the machines that fly, the cloud of eyes, the eight-legged), so a Gilded mimic looked like any other mimic. For those,
     the finished picture is repainted point by point with the same rule the others use on their skin. */
  function repaint(b, P) { if (!P.fx || !P.fx.length || !R3.fxApply) return; var c = b.c, w = b.w, h = b.h, o = { c: [0, 0, 0], s: 0, g: 0, e: 0, a: 1 }, x, y, i; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = (y * w + x) * 4; if (!c[i + 3]) continue; o.c[0] = c[i]; o.c[1] = c[i + 1]; o.c[2] = c[i + 2]; o.s = 0; o.g = 0; o.e = 0; o.a = 1; if (R3.fxApply(o, x / w * 9.4, y / h, P) === false) { c[i + 3] = 0; continue; } var k = 1 + (o.e || 0) * 0.35; c[i] = Math.min(255, o.c[0] * k); c[i + 1] = Math.min(255, o.c[1] * k); c[i + 2] = Math.min(255, o.c[2] * k); if (o.a < 1) c[i + 3] *= Math.max(0.25, o.a); } }
  function fxM(P, col, s, g, x) { if (!P.fx || !R3.fxApply) return M(col, s, g, x); var o = { c: col.slice(), s: s, g: g, e: (x && x.e) || 0, a: 1 }; R3.fxApply(o, 0.7, 0.5, P); return M(o.c, o.s, o.g, { e: o.e, a: o.a, n: x && x.n }); }
  var quad0 = R3.rigs.quad; R3.rigs.quad = function (b, cam, P, pose) { var r = quad0(b, cam, P, pose); if (P.legs === 8) repaint(b, P); return r; }; if (R3.beast === quad0) R3.beast = R3.rigs.quad;

  // ------------------------------------------------------------------ the lump
  var blob0 = R3.rigs.blob;
  function lump(b, cam, P, pose) { var f = pose.f || 0, ph = f * TAU, s = P.size / 13, wob = sin(ph) * 0.05, st = pose.act === 'attack' ? sin(f * PI) * 0.3 : 0, seed = (P.col[0] * 3 + P.col[2] + P.size) | 0, i, al = P.alpha || 1,
      base = P.leafy ? mix(P.col, [16, 26, 14], 0.4) : P.glow && !P.maw ? mix(P.col, [22, 26, 16], 0.68) : mix(P.col, [30, 20, 26], 0.42), hot = P.glow ? (P.maw ? [124, 30, 70] : mix(P.col, [220, 255, 120], 0.5)) : null,
      skin = function (a, v, o) { var n = N2(a * 2.3 + seed, v * 4.1, seed), n2 = N2(a * 5.1 + 3, v * 7.3, seed + 5), vf = Math.max(1, s * 0.8), vein = abs(N2(a * 3.4 * vf + seed, v * 5.2 * vf, seed + 9) - 0.5);
        mul(o, 0.62 + 0.5 * n + 0.22 * n2); var vw = 0.035 / Math.max(1, s * 0.75);   /* the bigger the body the finer its veins: on the Deep Mother they were bands a hand wide */ if (vein < vw) { if (hot) { set(o, hot); o.e = P.maw ? 0.22 : 0.8; } else mul(o, 0.52); } else if (vein < vw * 2) mul(o, hot ? 0.7 : 0.8);
        if (v < 0.22) mul(o, 0.66 + v * 1.5); if (v > 0.8) mul(o, 1.12); o.s = P.leafy ? 0.06 : 0.2 + 0.14 * n2; o.g = 16; if (al < 1) o.a = Math.min(o.a, al); },
      bm = M(base, P.leafy ? 0.06 : 0.24, 16, { a: al }), tex = wrap(P, skin), w = s * (1.04 + wob), h = s * 1.42 * (1 - wob);
    R3.loft(b, cam, [[[0, 0, st * 0.2], w * 0.9, w * 0.86], [[0, h * 0.07, st * 0.25], w * 1.06, w * 1.0], [[0, h * 0.22, st * 0.3], w * 1.1, w * 1.03], [[0, h * 0.42, st * 0.36], w * 1.03, w * 0.97], [[0, h * 0.6, st * 0.42], w * 0.9, w * 0.86], [[0, h * 0.76, st * 0.44], w * 0.72, w * 0.7], [[0, h * 0.89, st * 0.44], w * 0.47, w * 0.46], [[0, h * 0.97, st * 0.44], w * 0.22, w * 0.22], [[0, h, st * 0.44], 0.01, 0.01]], bm, tex, { seg: 20 });
    [[0.74, 0.2, -0.3, 0.5], [-0.78, 0.18, 0.1, 0.46], [0.14, 0.16, 0.8, 0.42], [-0.26, 0.2, -0.74, 0.44], [0.6, 0.15, 0.58, 0.32], [-0.62, 0.14, 0.6, 0.3], [0.86, 0.12, 0.24, 0.26], [-0.5, 0.12, -0.6, 0.28]].forEach(function (q) { R3.ball(b, cam, [q[0] * s, q[1] * s * (1 - wob), q[2] * s + (q[2] > 0.4 ? st * 0.4 : 0)], q[3] * s * 1.1, q[3] * s * 0.7, q[3] * s, bm, tex, { seg: 10 }); });
    if (P.leafy) for (i = 0; i < 22; i++) { var la = i * 2.4 + seed, lv = 0.2 + ((i * 37) % 10) / 14, lr = w * (1.0 - Math.max(0, lv - 0.35) * 0.72), lx = cos(la) * lr, lz = sin(la) * lr * 0.95, ly = h * (0.12 + lv * 0.78); R3.cap(b, cam, [lx * 0.86, ly, lz * 0.86], [lx * 1.24, ly + s * (0.1 + (i % 3) * 0.06), lz * 1.24], s * 0.075, 0.004, M(i % 3 ? [28, 60, 30] : [52, 78, 34], 0.05, 6)); }
    if (P.maw) { var mz = w * 0.86 + st * 0.5, my = h * 0.36, gape = s * (0.17 + st * 0.5), tm = M(BONE, 0.3, 14); R3.ball(b, cam, [0, my, mz], s * (0.46 + st * 0.3), gape + s * 0.05, s * 0.2, M([24, 4, 9], 0.2, 18));
      for (i = -3; i <= 3; i++) { var tx = i * s * 0.12, tw = s * (0.048 - abs(i) * 0.006), tl = 1 - abs(i) * 0.12; R3.cap(b, cam, [tx, my + gape + s * 0.03, mz + s * 0.1], [tx * 0.92, my + gape * (1 - 0.85 * tl), mz + s * 0.2], tw, 0.004, tm); R3.cap(b, cam, [tx + s * 0.06, my - gape - s * 0.02, mz + s * 0.1], [tx * 0.92 + s * 0.06, my - gape * (1 - 0.8 * tl), mz + s * 0.19], tw * 0.85, 0.004, tm); } }
    for (i = 0; i < (P.eyes || 0); i++) { var row = Math.floor(i / 3), inRow = Math.min(3, P.eyes - row * 3), ex = ((i % 3) - (inRow - 1) / 2) * s * 0.3 + (row % 2 ? s * 0.08 : 0), ey = h * (P.maw ? 0.6 : 0.5) + row * s * 0.19 - abs(ex) * 0.2, ez = w * (0.9 - row * 0.13 - (P.maw ? 0.06 : 0)) + st * 0.42 - abs(ex) * 0.22, er = s * (i === 0 || P.eyes < 3 ? 0.085 : 0.06 + ((i * 7) % 3) * 0.012);
      R3.sph(b, cam, [ex, ey, ez], er * 1.25, M(mix(base, [0, 0, 0], 0.6), 0.1, 8, { a: al })); R3.sph(b, cam, [ex, ey, ez + er * 0.6], er * 0.86, M(P.glow ? [120, 22, 20] : [150, 138, 96], 0.7, 30, { e: P.glow ? 0.5 : 0, a: al })); R3.sph(b, cam, [ex, ey, ez + er * 1.2], er * 0.4, M(P.glow ? [255, 110, 80] : [10, 8, 8], 0.8, 30, { e: P.glow ? 0.9 : 0, a: al })); } }
  R3.rigs.blob = R3.blob = function (b, cam, P, pose) { if (P.box || P.kind) { var r = blob0(b, cam, P, pose); if (P.box) repaint(b, P); return r; } return lump(b, cam, P, pose); };

  // ------------------------------------------------------------------ the worm
  R3.rigs.worm = R3.worm = function (b, cam, P, pose) { var f = pose.f || 0, ph = f * TAU, s = P.size / 13, len = P.len, segs = Math.max(7, Math.round(len * 1.7)), n = segs * 2, lun = pose.act === 'attack' ? sin(f * PI) * 0.4 : 0, body = mix(P.col, [40, 26, 28], 0.34), bel = mix(P.col, [226, 206, 186], 0.42), i, rings = [], pts = [],
      tex = wrap(P, function (a, v, o) { var sa = sin(a); if (sa < -0.15) { var k = Math.min(1, (-0.15 - sa) / 0.3); o.c[0] += (bel[0] - o.c[0]) * k; o.c[1] += (bel[1] - o.c[1]) * k; o.c[2] += (bel[2] - o.c[2]) * k; } mul(o, 0.8 + 0.34 * N2(a * 1.5, v * segs * 0.9, 3)); o.s = 0.22; o.g = 20; });
    for (i = 0; i <= n; i++) { var t = i / n, r = s * (0.1 + 0.74 * Math.pow(sin(Math.min(1, t * 1.15 + 0.04) * PI * 0.5), 0.7)) * (t > 0.93 ? 1 - (t - 0.93) * 1.6 : 1) * (i % 2 && i < n ? 0.955 : 1), z = (t - 0.5) * len * s + lun * t, x = sin(ph * 0.5 + t * len * 0.7) * s * 0.45, y = r * 0.94 + abs(sin(ph + t * len * 0.9)) * s * 0.4 * sin(t * PI) + (t > 0.78 ? Math.pow((t - 0.78) / 0.22, 1.4) * s * 0.8 : 0); rings.push([[x, y, z], r, r * 0.94]); pts.push([x, y, z, r]); }
    rings.unshift([[pts[0][0], pts[0][1], pts[0][2] - s * 0.16], 0.004, 0.004]);
    R3.loft(b, cam, rings, M(body, 0.3, 22), tex, { seg: 12 });
    if (P.fin) for (i = 2; i < n - 1; i += 2) { var q = pts[i]; R3.cap(b, cam, [q[0], q[1] + q[3] * 0.8, q[2]], [q[0], q[1] + q[3] * 1.55, q[2] - s * 0.3], q[3] * 0.17, 0.004, M(mix(body, BONE, 0.4), 0.25, 12)); }
    /* the head: a round mouth, a ring of teeth, two pits for eyes */
    var H = pts[n], hx = H[0], hy = H[1], hz = H[2], hr = H[3]; R3.ball(b, cam, [hx, hy, hz + hr * 0.08], hr * (0.8 + lun * 0.3), hr * (0.78 + lun * 0.3), hr * 0.3, M([28, 5, 11], 0.2, 18)); for (i = 0; i < 9; i++) { var ta = i / 9 * TAU, tr = hr * (0.72 + lun * 0.25); R3.cap(b, cam, [hx + cos(ta) * tr, hy + sin(ta) * tr, hz + hr * 0.2], [hx + cos(ta) * tr * 0.42, hy + sin(ta) * tr * 0.42, hz + hr * 0.52], hr * 0.11, 0.004, M(BONE, 0.3, 14)); }
    var E = pts[n - 1]; for (i = -1; i <= 1; i += 2) { R3.sph(b, cam, [E[0] + i * E[3] * 0.62, E[1] + E[3] * 0.66, E[2]], E[3] * 0.13, M([10, 8, 8], 0.8, 30)); R3.sph(b, cam, [E[0] + i * E[3] * 0.66, E[1] + E[3] * 0.7, E[2] + E[3] * 0.06], E[3] * 0.05, M([220, 170, 90], 0, 1, { e: 0.7 })); } };

  // ------------------------------------------------------------------ the bat
  var fly0 = R3.rigs.fly;
  function bat(b, cam, P, pose) { var f = pose.f || 0, ph = f * TAU * 2, s = P.size / 13, y = 1.15 + sin(ph * 0.5) * 0.06, fl = sin(ph + 0.6), z = pose.act === 'attack' ? sin(f * PI) * 0.3 : 0, fur = fxM(P, mix(P.col, [34, 24, 24], 0.3), 0.08, 6, { n: 0.5 }), pale = fxM(P, mix(P.col, [150, 120, 100], 0.3), 0.08, 6, { n: 0.5 }), mem = fxM(P, mix(P.col, [44, 16, 18], 0.55), 0.05, 6), bn = fxM(P, mix(P.col, [0, 0, 0], 0.45), 0.15, 8), sd, e;
    for (sd = -1; sd <= 1; sd += 2) { var S = [sd * s * 0.35, y + s * 0.15, z], W = [sd * s * 1.7, y + s * 0.5 + fl * s * 1.0, z - s * 0.1], T = [sd * s * 3.1, y + fl * s * 1.9, z - s * 0.5], F1 = [sd * s * 2.5, y - s * 0.5 + fl * s * 1.2, z - s * 1.4], F2 = [sd * s * 1.5, y - s * 0.7 + fl * s * 0.6, z - s * 1.5], B = [sd * s * 0.3, y - s * 0.3, z - s * 0.7];
      R3.tri(b, cam, S, W, B, mem); R3.tri(b, cam, W, F2, B, mem); R3.tri(b, cam, W, F1, F2, mem); R3.tri(b, cam, W, T, F1, mem); R3.cap(b, cam, S, W, s * 0.07, s * 0.045, bn); R3.cap(b, cam, W, T, s * 0.045, 0.006, bn); R3.cap(b, cam, W, F1, s * 0.035, 0.005, bn); R3.cap(b, cam, W, F2, s * 0.035, 0.005, bn); }
    R3.ball(b, cam, [0, y, z], s * 0.55, s * 0.6, s * 0.82, fur, wrap(P, null)); R3.sph(b, cam, [0, y - s * 0.05, z + s * 0.45], s * 0.36, pale); R3.sph(b, cam, [0, y + s * 0.34, z + s * 0.8], s * 0.42, fur); R3.sph(b, cam, [0, y + s * 0.24, z + s * 1.14], s * 0.16, bn);
    for (e = -1; e <= 1; e += 2) { R3.cap(b, cam, [e * s * 0.22, y + s * 0.6, z + s * 0.72], [e * s * 0.46, y + s * 1.24, z + s * 0.6], s * 0.17, 0.008, fur); R3.sph(b, cam, [e * s * 0.19, y + s * 0.44, z + s * 1.12], s * 0.06, M([255, 70, 40], 0, 1, { e: 0.8 })); R3.cap(b, cam, [e * s * 0.16, y - s * 0.5, z - s * 0.3], [e * s * 0.2, y - s * 0.85, z - s * 0.2], s * 0.04, 0.004, bn); } }
  R3.rigs.fly = R3.flyer = function (b, cam, P, pose) { if (P.metal || P.eyeSwarm || P.noBat) { var r = fly0(b, cam, P, pose); repaint(b, P); return r; } return bat(b, cam, P, pose); };
})(typeof window !== 'undefined' ? window : globalThis);
