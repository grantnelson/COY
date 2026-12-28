/* CRIMES OF YORE — r3.js: real 3D models, pre-rendered to 2D sprites (the Diablo II method).
   A small software renderer (orthographic, z-buffered, per-pixel Phong lighting, 2x supersampled, depth
   occlusion pass) draws jointed 3D figures built from spheres, tapered capsules and triangles. Each
   creature is rendered on demand for 8 facings x every animation frame, then cached as a sprite.
   Props, wall blocks and floor tiles are rendered by the same lighting model so everything sits together. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, R = COY.raster, R3 = COY.r3 = {};
  var SS = 2, PPM = R3.PPM = 45, K = PPM * SS, SP = 0.5, CP = 0.866;       // camera pitch 30 degrees: the classic 2:1 isometric
  var LX = -0.46, LY = 0.72, LZ = 0.52, HX = -0.26, HY = 0.41, HZ = 0.874;  // key light, and its half-vector with the eye
  var mix = R.mix;
  function M(c, s, g, o) { var m = { c: c, s: s || 0.06, g: g || 8, e: 0, a: 1 }; if (o) for (var k in o) m[k] = o[k]; return m; }
  var STEEL = M([150, 156, 172], 0.9, 40), GOLD = M([214, 170, 60], 0.9, 30), WOOD = M([104, 72, 42], 0.1, 6), BONE = M([220, 214, 190], 0.2, 10), DARK = M([18, 14, 20], 0.05, 4), IRON = M([84, 86, 96], 0.6, 24), STONE = M([118, 116, 122], 0.08, 6), LEATHER = M([70, 50, 36], 0.15, 8);
  R3.M = M;

  function Buf(w, h, ax, ay) { this.w = w * SS; this.h = h * SS; this.ow = w; this.oh = h; this.ax = ax * SS; this.ay = ay * SS; this.z = new Float32Array(this.w * this.h).fill(-1e9); this.c = new Uint8ClampedArray(this.w * this.h * 4); }
  function Cam(ang, sc, tilt, pitch) { this.s = Math.sin(ang); this.co = Math.cos(ang); this.k = K * (sc || 1); this.tilt = tilt || 0; this.sp = SP; this.cp = CP; if (pitch !== undefined && pitch !== null) { this.sp = Math.sin(pitch); this.cp = Math.cos(pitch); } }   /* v0.49: a model may ask for its own pitch (a portrait is taken from in front, not from the gallery above) */
  // model space (x right, y up, z forward) -> camera space [screenX, screenY(down), depth toward eye]
  Cam.prototype.t = function (p) {
    var x = p[0], y = p[1], z = p[2];
    if (this.tilt) { var ct = Math.cos(this.tilt), st = Math.sin(this.tilt), y2 = y * ct - z * st, z2 = y * st + z * ct; y = y2 + 0.1; z = z2; }   // lying dead
    var gx = -x * this.s + z * this.co, gz = x * this.co + z * this.s;
    return [gx * this.k, (gz * this.sp - y * this.cp) * this.k, (gz * this.cp + y * this.sp) * this.k];
  };
  function px(b, x, y, z, m, nx, ny, nz, tint) {
    if (x < 0 || y < 0 || x >= b.w || y >= b.h) return; var i = y * b.w + x; if (z <= b.z[i]) return;
    var df = nx * LX + ny * LY + nz * LZ; if (df < 0) df = 0; var sp = nx * HX + ny * HY + nz * HZ; sp = sp > 0 ? Math.pow(sp, m.g) * m.s : 0;
    var amb = 0.3 + 0.16 * ny, l = amb + df * 0.86, rim = 0.72 + 0.28 * nz, gr = m.n ? 1 + (COY.hash2(x >> 1, y >> 1, 7) - 0.5) * m.n : 1, c = m.c, j = i * 4, sh = df < 0.2 ? 0.9 : 1, t = tint || 1;
    var r = c[0] * l * rim * gr * sh * t + sp * 255, g2 = c[1] * l * rim * gr * (sh + 0.03) * t + sp * 250, bl = c[2] * l * rim * gr * (2 - sh) * t + sp * 235;
    if (m.e) { r = r * (1 - m.e) + c[0] * m.e * 1.25; g2 = g2 * (1 - m.e) + c[1] * m.e * 1.25; bl = bl * (1 - m.e) + c[2] * m.e * 1.25; }
    if (m.a < 1) { var a = m.a, ia = b.c[j + 3] / 255; b.c[j] = r * a + b.c[j] * (1 - a); b.c[j + 1] = g2 * a + b.c[j + 1] * (1 - a); b.c[j + 2] = bl * a + b.c[j + 2] * (1 - a); b.c[j + 3] = Math.max(b.c[j + 3], 255 * (a + ia * (1 - a))); return; }
    b.z[i] = z; b.c[j] = r; b.c[j + 1] = g2; b.c[j + 2] = bl; b.c[j + 3] = 255;
  }
  function sphC(b, c, r, m) { // camera-space sphere
    var cx = c[0] + b.ax, cy = c[1] + b.ay, x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r), r2 = r * r;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d2 = dx * dx + dy * dy; if (d2 > r2) continue; var dz = Math.sqrt(r2 - d2); px(b, x, y, c[2] + dz, m, dx / r, -dy / r, dz / r); }
  }
  R3.sph = function (b, cam, p, r, m) { sphC(b, cam.t(p), r * cam.k, m); };
  // tapered capsule
  R3.cap = function (b, cam, p0, p1, r0, r1, m) {
    var A = cam.t(p0), B = cam.t(p1); r0 *= cam.k; r1 *= cam.k; sphC(b, A, r0, m); sphC(b, B, r1, m);
    var ax = A[0] + b.ax, ay = A[1] + b.ay, bx = B[0] + b.ax, by = B[1] + b.ay, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy; if (l2 < 0.5) return;
    var mr = Math.max(r0, r1), x0 = Math.floor(Math.min(ax, bx) - mr), x1 = Math.ceil(Math.max(ax, bx) + mr), y0 = Math.floor(Math.min(ay, by) - mr), y1 = Math.ceil(Math.max(ay, by) + mr);
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var t = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / l2; if (t <= 0 || t >= 1) continue;
      var qx = ax + dx * t, qy = ay + dy * t, r = r0 + (r1 - r0) * t, ex = x + 0.5 - qx, ey = y + 0.5 - qy, d2 = ex * ex + ey * ey; if (d2 > r * r) continue;
      var dz = Math.sqrt(r * r - d2); px(b, x, y, A[2] + (B[2] - A[2]) * t + dz, m, ex / r, -ey / r, dz / r);
    }
  };
  R3.tri = function (b, cam, p0, p1, p2, m, tint) {
    var A = cam.t(p0), B = cam.t(p1), C = cam.t(p2), ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= nl; ny /= nl; nz /= nl; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; } ny = -ny;
    var ax = A[0] + b.ax, ay = A[1] + b.ay, bx = B[0] + b.ax, by = B[1] + b.ay, cx = C[0] + b.ax, cy = C[1] + b.ay, den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 0.01) return;
    var x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.ceil(Math.max(ax, bx, cx)), y0 = Math.floor(Math.min(ay, by, cy)), y1 = Math.ceil(Math.max(ay, by, cy));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var w0 = ((by - cy) * (x + 0.5 - cx) + (cx - bx) * (y + 0.5 - cy)) / den, w1 = ((cy - ay) * (x + 0.5 - cx) + (ax - cx) * (y + 0.5 - cy)) / den, w2 = 1 - w0 - w1; if (w0 < -0.01 || w1 < -0.01 || w2 < -0.01) continue; px(b, x, y, A[2] * w0 + B[2] * w1 + C[2] * w2, m, nx, ny, nz, tint); }
  };
  R3.quad = function (b, cam, a, c, d, e, m, t) { R3.tri(b, cam, a, c, d, m, t); R3.tri(b, cam, a, d, e, m, t); };
  R3.box = function (b, cam, x0, y0, z0, x1, y1, z1, m) { var q = R3.quad, P = function (x, y, z) { return [x, y, z]; };
    q(b, cam, P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), m); q(b, cam, P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), m); q(b, cam, P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), m); q(b, cam, P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), m); q(b, cam, P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0), m); };
  R3.disc = function (b, cam, c, r, m, nrm) { for (var i = 0; i < 10; i++) { var a0 = i / 10 * 6.2832, a1 = (i + 1) / 10 * 6.2832; if (nrm === 'z') R3.tri(b, cam, c, [c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r, c[2]], [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r, c[2]], m); else R3.tri(b, cam, c, [c[0] + Math.cos(a0) * r, c[1], c[2] + Math.sin(a0) * r], [c[0] + Math.cos(a1) * r, c[1], c[2] + Math.sin(a1) * r], m); } };
  // depth occlusion (parts in front shade what is just behind them), then box-filter down to sprite resolution
  R3.finish = function (b, raw) {
    var w = b.w, h = b.h, z = b.z, c = b.c, x, y, i;
    for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) { i = y * w + x; if (z[i] < -1e8) continue; var zz = z[i] + 3, o = 0; if (z[i - 2] > zz) o++; if (z[i + 2] > zz) o++; if (z[i - 2 * w] > zz) o++; if (z[i - 2 * w - 2] > zz) o++; if (o) { var f = 1 - o * 0.13; c[i * 4] *= f; c[i * 4 + 1] *= f; c[i * 4 + 2] *= f; } }
    var out = raw || new Uint8ClampedArray(b.ow * b.oh * 4);
    for (y = 0; y < b.oh; y++) for (x = 0; x < b.ow; x++) { var r = 0, g2 = 0, bl = 0, a = 0; for (var q = 0; q < 4; q++) { i = ((y * 2 + (q >> 1)) * w + x * 2 + (q & 1)) * 4; var al = c[i + 3]; r += c[i] * al; g2 += c[i + 1] * al; bl += c[i + 2] * al; a += al; } var j = (y * b.ow + x) * 4; if (a) { out[j] = r / a; out[j + 1] = g2 / a; out[j + 2] = bl / a; out[j + 3] = a / 4; } }
    return out;
  };
  R3.toCanvas = function (b) { var d = R3.finish(b), c = G.mk(b.ow, b.oh), x = c.getContext('2d'), img = x.createImageData(b.ow, b.oh); if (img.data.set) img.data.set(d); x.putImageData(img, 0, 0); c.ax = b.ax / SS; c.ay = b.ay / SS; c.raw = d; if (b.head) c.head = b.head; return c; };

  // ------------------------------------------------------------------ weapons, held in the right hand along direction d
  function weapon(b, cam, type, h, d, glow) {
    var at = function (k, ox, oy) { return [h[0] + d[0] * k + (ox || 0), h[1] + d[1] * k + (oy || 0), h[2] + d[2] * k]; }, bl = glow ? M(mix(STEEL.c, glow, 0.6), 0.9, 30, { e: 0.5 }) : STEEL, c = R3.cap;
    switch (type) {
      case 'gutknife': c(b, cam, at(0.03), at(0.2), 0.034, 0.014, bl); c(b, cam, at(-0.09), at(0.03), 0.024, 0.024, WOOD); break;
      case 'dagger': c(b, cam, at(0.04), at(0.3), 0.022, 0.008, bl); c(b, cam, at(-0.08), at(0.04), 0.02, 0.02, LEATHER); break;
      case 'shortsword': c(b, cam, at(0.06), at(0.55), 0.03, 0.012, bl); c(b, cam, at(0.04, -0.07), at(0.04, 0.07), 0.02, 0.02, GOLD); c(b, cam, at(-0.1), at(0.04), 0.022, 0.022, LEATHER); break;
      case 'longsword': c(b, cam, at(0.06), at(0.85), 0.034, 0.012, bl); c(b, cam, at(0.05, -0.1), at(0.05, 0.1), 0.022, 0.022, GOLD); c(b, cam, at(-0.14), at(0.05), 0.024, 0.024, LEATHER); R3.sph(b, cam, at(-0.16), 0.035, GOLD); break;
      case 'club': c(b, cam, at(-0.1), at(0.6), 0.025, 0.07, WOOD); break;
      case 'mace': case 'shockbaton': c(b, cam, at(-0.1), at(0.5), 0.022, 0.022, WOOD); R3.sph(b, cam, at(0.56), 0.085, type === 'mace' ? IRON : M([120, 200, 255], 0.6, 20, { e: 0.6 })); break;
      case 'warhammer': c(b, cam, at(-0.2), at(0.8), 0.026, 0.026, WOOD); c(b, cam, at(0.8, -0.14), at(0.8, 0.14), 0.085, 0.085, IRON); break;
      case 'axe': case 'greataxe': case 'pickaxe': var L = type === 'greataxe' ? 0.95 : 0.62; c(b, cam, at(-0.15), at(L), 0.024, 0.024, WOOD); R3.tri(b, cam, at(L - 0.2), at(L + 0.04), at(L - 0.08, 0, 0.26), bl); R3.tri(b, cam, at(L - 0.2), at(L + 0.04), at(L - 0.08, 0.02, 0.26), bl); if (type !== 'axe') { R3.tri(b, cam, at(L - 0.2), at(L + 0.04), at(L - 0.08, 0, -0.26), bl); } break;
      case 'spear': c(b, cam, at(-0.5), at(1.1), 0.02, 0.02, WOOD); c(b, cam, at(1.1), at(1.36), 0.04, 0.004, bl); break;
      case 'staff': case 'skullstaff': case 'rod': c(b, cam, at(-0.55), at(1.0), 0.024, type === 'rod' ? 0.008 : 0.022, type === 'skullstaff' ? M([60, 44, 70]) : WOOD); if (type !== 'rod') R3.sph(b, cam, at(1.07), 0.075, type === 'staff' ? M(glow || [255, 170, 60], 0.5, 12, { e: 0.8 }) : BONE); break;
      case 'bow': case 'crossbow': for (var i = -3; i < 3; i++) { var a0 = i * 0.28, a1 = (i + 1) * 0.28; c(b, cam, [h[0], h[1] + Math.sin(a0) * 0.55, h[2] + Math.cos(a0) * 0.18 - 0.02], [h[0], h[1] + Math.sin(a1) * 0.55, h[2] + Math.cos(a1) * 0.18 - 0.02], 0.02, 0.02, WOOD); } break;
      case 'sling': c(b, cam, at(0), [h[0], h[1] - 0.3, h[2]], 0.01, 0.01, LEATHER); R3.sph(b, cam, [h[0], h[1] - 0.32, h[2]], 0.04, STONE); break;
      case 'plasmacutter': case 'railsling': c(b, cam, at(-0.05), at(0.4), 0.04, 0.035, IRON); c(b, cam, at(0.4), at(0.7), 0.02, 0.01, M([255, 120, 60], 0.5, 10, { e: 0.9 })); break;
      case 'torch': c(b, cam, at(-0.1), at(0.4), 0.022, 0.03, WOOD); R3.sph(b, cam, at(0.5), 0.09, M([255, 170, 50], 0, 1, { e: 1 })); R3.sph(b, cam, at(0.58), 0.05, M([255, 240, 160], 0, 1, { e: 1 })); break;
    }
  }

  // ------------------------------------------------------------------ the humanoid: a jointed 3D body built from the same parameters the character screen sets
  R3.human = function (b, cam, P, pose) {
    var H = P.h || 1, bulk = P.bulk || 1, thin = P.thin || 1, act = pose.act || 'idle', f = pose.f || 0, ph = f * 6.2832, cap = R3.cap, sph = R3.sph;
    var ghost = P.ghost ? 0.62 : 1, mat = function (c, s, g, n) { return M(c, s, g, { a: ghost, n: n || 0 }); };
    var skinC = P.skull ? BONE.c : (P.skin || [214, 170, 130]), skin = mat(skinC, 0.12, 10), metal = P.garb === 'plate', armored = P.garb === 'armor' || metal;
    var topC = P.garb === 'none' ? skinC : (P.top || [120, 104, 80]), top = metal ? mat(topC, 0.85, 36) : armored ? mat(topC, 0.5, 22) : mat(topC, 0.05, 6, P.garb === 'rags' || P.garb === 'fur' ? 0.3 : 0.1);
    var legC = P.legs || (P.garb === 'none' ? skinC : [90, 78, 60]), legM = metal ? mat(legC, 0.85, 36) : mat(legC, 0.05, 6, 0.1), hair = mat(P.hairCol || [60, 44, 30], 0.25, 10, 0.22), bootM = mat(P.garb === 'none' || P.garb === 'rags' ? mix(skinC, [60, 40, 30], 0.5) : [52, 36, 26], 0.2, 10, 0.1), beltM = mat([58, 40, 28], 0.2, 10, 0.1), armM = metal || P.garb === 'robe' || P.garb === 'fine' || armored ? top : skin;
    var legL = 0.86 * H * (P.legLen || 1), torso = 0.52 * H, hr = 0.128 * (P.head || 1) * (0.85 + H * 0.15) * (P.headW || 1), shW = 0.19 * bulk * (P.shoulder || 1), hipW = 0.1 * bulk * (P.hip || 1);
    var sit = pose.sneak === 'sit' ? 1 : 0;   /* v0.23: seated: thighs level, shins down, back straight */
    var amp = act === 'walk' ? 1 : 0, sneak = pose.sneak && !sit ? 1 : 0, jit = P.jit ? Math.sin(f * 37 + 1) * P.jit * 0.012 : 0;
    var lean = (P.stoop || 0) * 0.28 * (1 - sit) + sit * 0.07 + sneak * 0.45 + (act === 'attack' ? 0.25 * Math.sin(f * 3.14) : 0) + (act === 'hurt' ? -0.35 : 0) + amp * 0.08 + (act === 'cast' ? 0.1 : 0);
    var twist = act === 'attack' ? (f < 0.45 ? -0.5 * f / 0.45 : -0.5 + 1.1 * (f - 0.45) / 0.55) : amp * Math.sin(ph) * 0.12;
    var hipY = sit ? legL * 0.5 + 0.045 : legL - sneak * 0.12 + Math.abs(Math.sin(ph)) * 0.025 * amp, ct = Math.cos(twist), st = Math.sin(twist);
    var hip = [jit, hipY, 0], shC = [jit + 0, hipY + Math.cos(lean) * torso, Math.sin(lean) * torso], hd = [shC[0], shC[1] + hr * 1.25, shC[2] + Math.sin(lean) * hr + 0.02];
    function side(c, w, sgn) { return [c[0] + sgn * w * ct, c[1], c[2] - sgn * w * st]; }
    function dirA(a, out) { return [out || 0, -Math.cos(a), Math.sin(a)]; }
    function add(p, d, l) { return [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; }
    if (P.wings) { var wf = Math.sin(ph) * 0.15, wm = mat([70, 16, 22], 0.2, 8); for (var ws = -1; ws <= 1; ws += 2) { var w0 = [ws * 0.06, shC[1] - 0.05, shC[2] - 0.1], w1 = [ws * 0.75, shC[1] + 0.5 + wf, shC[2] - 0.45], w2 = [ws * 0.55, shC[1] - 0.55, shC[2] - 0.4]; R3.tri(b, cam, w0, w1, w2, wm); cap(b, cam, w0, w1, 0.03, 0.012, wm); } }
    if (P.tail) cap(b, cam, [0, hipY, -0.08], [0.1 * Math.sin(ph), hipY - 0.35, -0.5], 0.04, 0.012, skin);
    if (P.cloak) { var cm = mat(P.cloak, 0.06, 6, 0.08), cm2 = mat(mix(P.cloak, [0, 0, 0], 0.22), 0.06, 6, 0.08), fl = amp * Math.sin(ph) * 0.05; for (var ci = -2; ci <= 2; ci++) { var cw = ci / 2; cap(b, cam, [cw * shW * 0.95 * ct, shC[1] + 0.01 - Math.abs(cw) * 0.03, shC[2] - 0.085 - cw * shW * st], [cw * shW * 1.35 + fl * (1 + Math.abs(cw)), 0.2 + Math.abs(cw) * 0.05, -0.2 - (1 - Math.abs(cw)) * 0.07 - amp * 0.1 + Math.sin(ph + ci) * 0.02 * amp - lean * 0.1], 0.062 * bulk, 0.085 * bulk, ci % 2 ? cm2 : cm); } }
    if (P.quiver) { cap(b, cam, [0.08, shC[1], shC[2] - 0.14], [-0.1, hipY + 0.1, -0.16], 0.05, 0.05, LEATHER); sph(b, cam, [0.11, shC[1] + 0.08, shC[2] - 0.14], 0.025, BONE); }
    // legs
    if (P.wisp) { for (var wi = 0; wi < 5; wi++) sph(b, cam, [Math.sin(ph + wi) * 0.04, hipY - wi * 0.17, -wi * 0.05], Math.max(0.03, 0.17 * bulk - wi * 0.03), M(topC, 0.05, 6, { a: 0.6 - wi * 0.08 })); }
    else for (var s = -1; s <= 1; s += 2) {
      var a = sit ? 1.46 : s * Math.sin(ph) * 0.62 * amp + sneak * 0.5 + (P.bow ? 0 : 0), bend = sit ? 1.42 : (0.2 + 0.55 * Math.max(0, s * Math.cos(ph))) * amp + sneak * 0.9, hp = side(hip, hipW, s), kn = add(hp, dirA(a, s * (0.02 + (P.bow || 0) * 0.07)), legL * 0.5), ft = add(kn, dirA(a - bend, -s * (P.bow || 0) * 0.07), legL * 0.48); if (ft[1] < 0.05) ft[1] = 0.05;
      cap(b, cam, hp, kn, 0.085 * bulk * thin, 0.065 * bulk * thin, legM); cap(b, cam, kn, ft, 0.062 * bulk * thin, 0.045 * bulk * thin, P.garb === 'rags' ? skin : legM);
      cap(b, cam, [ft[0], 0.045, ft[2] - 0.03], [ft[0] + s * 0.012, 0.036, ft[2] + 0.125], 0.046, 0.036, bootM); if (P.garb !== 'none' && P.garb !== 'rags') { cap(b, cam, [ft[0], 0.07, ft[2]], [(ft[0] + kn[0]) / 2, (ft[1] + kn[1]) / 2 - 0.03, (ft[2] + kn[2]) / 2], 0.052 * bulk * thin, 0.066 * bulk * thin, bootM); } if (armored) sph(b, cam, [kn[0], kn[1], kn[2] + 0.03], 0.062 * bulk, metal ? legM : mat(mix(topC, [255, 255, 255], 0.15), 0.7, 26));
      if (P.shackle && s > 0) { sph(b, cam, [ft[0], 0.12, ft[2]], 0.06, IRON); sph(b, cam, [ft[0] + 0.08, 0.04, ft[2] - 0.08], 0.03, IRON); sph(b, cam, [ft[0] + 0.14, 0.03, ft[2] - 0.15], 0.03, IRON); }
      if (P.splint && s < 0) cap(b, cam, [kn[0] - 0.07, kn[1], kn[2]], [ft[0] - 0.06, ft[1] + 0.05, ft[2]], 0.018, 0.018, BONE);
    }
    if (P.robe || P.garb === 'robe') cap(b, cam, hip, [0, 0.1, 0.02], 0.15 * bulk * (P.hip || 1), 0.24 * bulk, P.robe ? mat(P.robe, 0.04, 5, 0.25) : top);
    if (!P.robe && P.garb !== 'robe' && P.garb !== 'none' && !P.wisp) cap(b, cam, [hip[0], hipY + 0.02, 0], [0, hipY - legL * (metal ? 0.2 : 0.3), 0.01], 0.13 * bulk * (P.hip || 1), 0.165 * bulk * (P.hip || 1), metal ? top : mat(mix(topC, [0, 0, 0], 0.12), 0.05, 6, P.garb === 'rags' ? 0.3 : 0.1));
    // torso: three volumes so the chest is broader than it is deep
    var chest = P.chest || 1, tr0 = 0.125 * bulk * (1 + (P.belly || 0) * 0.25), tr1 = 0.135 * bulk * chest;
    cap(b, cam, hip, shC, tr0, tr1, top); for (var s2 = -1; s2 <= 1; s2 += 2) cap(b, cam, side(hip, hipW * 0.9, s2), side([shC[0], shC[1] - 0.04, shC[2]], shW * 0.62, s2), tr0 * 0.85, tr1 * 0.92, top);
    if (P.belly) sph(b, cam, [0, hipY + 0.14, 0.07 + P.belly * 0.07], 0.13 + P.belly * 0.11, top);
    if (P.garb !== 'none' && P.garb !== 'robe' && !P.wisp) { cap(b, cam, [-hipW * 0.9, hipY + 0.07, 0.005], [hipW * 0.9, hipY + 0.07, 0.005], tr0 * (1.02 + (P.belly || 0) * 0.25), tr0 * (1.02 + (P.belly || 0) * 0.25), beltM); sph(b, cam, [0, hipY + 0.07, tr0 * (1.02 + (P.belly || 0) * 0.5) + 0.004], 0.024, P.garb === 'rags' ? IRON : GOLD); }
    if (P.breast) for (var s3 = -1; s3 <= 1; s3 += 2) sph(b, cam, [s3 * 0.07, shC[1] - 0.16, shC[2] + 0.09], 0.062, top);
    if (armored) { for (var s4 = -1; s4 <= 1; s4 += 2) sph(b, cam, side([shC[0], shC[1] + 0.01, shC[2]], shW + 0.02, s4), 0.085 * bulk, mat(mix(topC, [255, 255, 255], 0.2), 0.8, 30)); cap(b, cam, [-hipW - 0.03, hipY + 0.03, 0], [hipW + 0.03, hipY + 0.03, 0], 0.11 * bulk, 0.11 * bulk, LEATHER); }
    if (P.pauldron) for (var s5 = -1; s5 <= 1; s5 += 2) sph(b, cam, side(shC, shW + 0.02, s5), 0.085 * bulk, STEEL);
    if (P.garb === 'fur') sph(b, cam, [0, shC[1] - 0.02, shC[2] - 0.02], 0.2 * bulk, mat(mix(topC, [255, 255, 255], 0.25), 0.02, 4, 0.8));
    if (P.garb === 'fine') { for (var bt = 0; bt < 4; bt++) sph(b, cam, [0, shC[1] - 0.1 - bt * 0.1, shC[2] + tr1 * 0.98 - bt * 0.01], 0.018, GOLD); }
    var chestF = [0, shC[1] - 0.14, shC[2] + tr1 + 0.005];
    if (P.brand) R3.disc(b, cam, [0.05, chestF[1], chestF[2]], 0.045, M([80, 14, 14], 0.05, 4), 'z');
    if (P.letter) R3.disc(b, cam, [-0.05, chestF[1], chestF[2] + 0.003], 0.05, M([215, 26, 36], 0.1, 6, { e: 0.3 }), 'z');
    if (P.sash) cap(b, cam, side(shC, shW * 0.8, -1), [hipW + 0.04, hipY + 0.06, 0.1], 0.03, 0.03, M(P.sash, 0.1, 6));
    if (P.scarf) { sph(b, cam, [0, shC[1] + 0.02, shC[2] + 0.03], 0.1, M(P.scarf, 0.05, 5)); cap(b, cam, [0.05, shC[1], shC[2] - 0.08], [0.1, shC[1] - 0.3, shC[2] - 0.16 - amp * 0.05], 0.035, 0.025, M(P.scarf, 0.05, 5)); }
    if (P.medal) sph(b, cam, [-0.08, chestF[1] + 0.04, chestF[2]], 0.025, GOLD);
    if (P.pendant) sph(b, cam, [0, chestF[1] + 0.02, chestF[2] + 0.01], 0.02 + P.pendant * 0.008, GOLD);
    if (P.brokenSymbol) sph(b, cam, [0, chestF[1] + 0.02, chestF[2] + 0.01], 0.022, IRON);
    if (P.faithB) sph(b, cam, [0.03, shC[1] - 0.03, shC[2] + tr1 * 0.9], 0.016, M(mix([60, 50, 30], [255, 226, 120], P.faithB), 0.3, 10, { e: 0.3 }));      // prayer cord: Faith
    if (P.luckB) sph(b, cam, [0, hipY + 0.04, tr0 + 0.01], 0.022, M(mix([20, 50, 24], [110, 255, 120], P.luckB), 0.4, 12, { e: 0.3 }));                    // clover clasp: Luck
    if (P.vials) for (var v = -1; v <= 1; v++) cap(b, cam, [v * 0.07, hipY + 0.02, tr0 + 0.01], [v * 0.07, hipY - 0.07, tr0 + 0.02], 0.018, 0.018, M(P.vials, 0.4, 10, { e: 0.7 }));
    if (P.purse) sph(b, cam, [hipW + 0.1, hipY - 0.06, 0.04], 0.06, LEATHER); if (P.ledger) R3.box(b, cam, -hipW - 0.14, hipY - 0.12, -0.02, -hipW - 0.08, hipY + 0.02, 0.09, M([90, 40, 30]));
    for (var ch = 0; ch < (P.charm || 0); ch++) sph(b, cam, [-0.08 + ch * 0.06, hipY - 0.05, tr0 + 0.012], 0.016, M([80, 230, 90], 0.3, 10, { e: 0.4 }));
    for (var lu = 0; lu < (P.lumps || 0); lu++) sph(b, cam, [[-0.14, 0.1, 0.12][lu], [shC[1] - 0.05, shC[1] + 0.06, hipY + 0.2][lu], [0.06, 0.05, 0.1][lu]], 0.05, mat(mix(skinC, [110, 60, 90], 0.5), 0.1, 8));
    if (P.collar) cap(b, cam, [0, shC[1], shC[2] - 0.03], [0, shC[1] + 0.03 + P.collar * 0.025, shC[2] - 0.05], 0.085, 0.08, M(mix(topC, [0, 0, 0], 0.45)));
    // arms
    var hands = [];
    for (var s6 = -1; s6 <= 1; s6 += 2) {
      var front = s6 > 0, aa, be, out = 0.12;
      if (act === 'attack' && front) { aa = f < 0.45 ? 0.3 + 2.5 * (f / 0.45) : 2.8 - 2.0 * Math.min(1, (f - 0.45) / 0.4); be = 0.35; out = 0.05; }
      else if (act === 'cast') { aa = 1.45 + (front ? 0 : -0.2) + Math.sin(ph) * 0.06; be = 0.2; out = 0.02; }
      else if (act === 'hurt') { aa = -0.6; be = 0.5; out = 0.4; }
      else if (act === 'walk') { aa = -s6 * Math.sin(ph) * 0.5; be = 0.3; if (front && P.weapon) { aa = 0.25 + aa * 0.3; be = 1.0; } }
      else { aa = front && P.weapon ? 0.3 : 0.04; be = front && P.weapon ? 1.0 : 0.12; }
      var sp0 = side([shC[0], shC[1] - 0.03, shC[2]], shW, s6), u = 0.3 * H * (P.armLen || 1), el = add(sp0, dirA(aa, s6 * out), u), hn = add(el, dirA(aa + be, s6 * out * 0.3), u * 0.92);
      cap(b, cam, sp0, el, 0.062 * bulk * thin, 0.05 * bulk * thin, armM); cap(b, cam, el, hn, 0.048 * bulk * thin, 0.038 * bulk * thin, metal || P.garb === 'robe' ? armM : skin); sph(b, cam, hn, 0.045, metal ? armM : skin); if (P.garb !== 'none' && P.garb !== 'rags' && P.garb !== 'robe') cap(b, cam, [el[0] + (hn[0] - el[0]) * 0.45, el[1] + (hn[1] - el[1]) * 0.45, el[2] + (hn[2] - el[2]) * 0.45], [el[0] + (hn[0] - el[0]) * 0.85, el[1] + (hn[1] - el[1]) * 0.85, el[2] + (hn[2] - el[2]) * 0.85], 0.05 * bulk * thin, 0.046 * bulk * thin, armored ? mat(mix(topC, [255, 255, 255], 0.15), 0.7, 26) : bootM);
      if (P.runes) { sph(b, cam, [(sp0[0] + el[0]) / 2 + s6 * 0.05, (sp0[1] + el[1]) / 2, (sp0[2] + el[2]) / 2 + 0.03], 0.02, M(P.runes, 0, 1, { e: 1 })); sph(b, cam, [(hn[0] + el[0]) / 2 + s6 * 0.04, (hn[1] + el[1]) / 2, (hn[2] + el[2]) / 2 + 0.03], 0.018, M(P.runes, 0, 1, { e: 1 })); }
      hands.push([hn, aa + be]);
    }
    var rh = hands[1], lh = hands[0];
    if (P.weapon) { var wa = act === 'attack' ? rh[1] + 0.9 : act === 'cast' ? 2.9 : rh[1] + 1.7; weapon(b, cam, P.weapon, rh[0], [0, -Math.cos(wa), Math.sin(wa)], P.glowWeapon); }
    if (act === 'cast') sph(b, cam, [rh[0][0], rh[0][1] + 0.02, rh[0][2] + 0.1], 0.09, M(P.castCol || [190, 215, 255], 0, 1, { e: 1, a: 0.85 }));
    if (P.shield) { var sc = [lh[0][0] - 0.05, lh[0][1] + 0.12, lh[0][2] + 0.08]; R3.disc(b, cam, sc, 0.27, M(P.shieldCol || [120, 90, 54], 0.2, 10), 'z'); sph(b, cam, [sc[0], sc[1], sc[2] + 0.01], 0.06, IRON); }
    if (P.bottle) cap(b, cam, lh[0], [lh[0][0], lh[0][1] + 0.2, lh[0][2]], 0.04, 0.02, M([60, 120, 70], 0.7, 20));
    // head
    var hz = hd[2], fy = hd[1], fz = hz + hr * 0.92;
    if (P.boxHead) { R3.box(b, cam, hd[0] - hr, fy - hr, hz - hr, hd[0] + hr, fy + hr, hz + hr, skin); if (P.eyeGlow) for (var e2 = -1; e2 <= 1; e2 += 2) sph(b, cam, [e2 * hr * 0.42, fy + 0.02, hz + hr], 0.03, M(P.eyeGlow, 0, 1, { e: 1 })); cap(b, cam, [hr * 0.6, fy + hr, hz], [hr * 0.6, fy + hr + 0.12, hz], 0.012, 0.012, IRON); }
    else {
      cap(b, cam, [0, shC[1] - 0.02, shC[2]], hd, 0.05 * bulk, 0.05, skin);
      sph(b, cam, [hd[0], hd[1] - hr * (1 - (P.brow || 1)) * 1.6, hd[2]], hr * (0.6 + 0.4 * (P.brow || 1)), skin); sph(b, cam, [0, fy - hr * 0.5, hz + hr * 0.22], hr * (0.72 + (P.jowl || 0) * 0.14), skin);                         // skull and jaw
      if (P.ape) sph(b, cam, [0, fy - hr * 0.35, hz + hr * 0.65], hr * 0.6, mat(mix(skinC, [200, 170, 150], 0.5)));
      var hs = P.hair === undefined ? 1 : P.hair;
      if (!P.skull && !P.hood && hs > 0 && !P.ape) { sph(b, cam, [0, fy + hr * 0.2, hz - hr * 0.22], hr * 1.04, hair); if (hs === 2 || hs === 5) cap(b, cam, [0, fy, hz - hr * 0.6], [0, shC[1] - (hs === 2 ? 0.2 : 0.05), shC[2] - 0.13], hr * 0.85, 0.05, hair); if (hs === 3) for (var k2 = 0; k2 < 9; k2++) { var an = k2 * 0.7; cap(b, cam, [0, fy + hr * 0.4, hz - hr * 0.2], [Math.cos(an) * hr * 1.5, fy + hr * (0.9 + (k2 % 3) * 0.25), hz - hr * 0.3 + Math.sin(an) * hr * 1.2], 0.03, 0.006, hair); } }
      for (var e3 = -1; e3 <= 1; e3 += 2) { // the face
        var ex = e3 * hr * 0.4, ey = fy + hr * 0.08;
        if (P.skull) sph(b, cam, [ex, ey, fz - 0.012], hr * 0.26, DARK);
        else { sph(b, cam, [ex, ey, fz - 0.014], hr * (P.eyeWide ? 0.2 + P.eyeWide * 0.03 : 0.17), M([236, 234, 226], 0.5, 20)); sph(b, cam, [ex, ey + (P.eyeWide > 2 ? 0.006 : 0), fz + 0.002], hr * 0.1, M(mix(P.eye || [40, 30, 24], [255, 226, 130], (P.divA || 0) * 0.75), 0.7, 30, { e: (P.glint || 0) * 0.6 + (P.divA || 0) * 0.5 })); if (P.sunken) sph(b, cam, [ex, ey - hr * 0.2, fz - 0.02], hr * 0.15, mat(mix(skinC, [40, 20, 60], 0.6))); if (P.browShade) cap(b, cam, [ex - hr * 0.2, ey + hr * 0.2, fz - 0.005], [ex + hr * 0.2, ey + hr * (0.2 - e3 * 0.03), fz - 0.005], hr * 0.07, hr * 0.07, mat(mix(skinC, [10, 8, 10], P.browShade))); }
        if (P.ears) cap(b, cam, [e3 * hr * 0.95, fy, hz], [e3 * hr * 1.9, fy + hr * 0.7, hz - hr * 0.3], hr * 0.2, 0.008, skin);
        if (P.horns) cap(b, cam, [e3 * hr * 0.5, fy + hr * 0.8, hz + hr * 0.1], [e3 * hr * 0.9, fy + hr * 2.0, hz - hr * 0.1], hr * 0.2, 0.006, BONE);
      }
      if (!P.skull) { cap(b, cam, [0, fy + hr * 0.12, fz - 0.004], [0, fy - hr * 0.16, fz + 0.018], hr * 0.09, hr * 0.15, P.rednose ? M([214, 60, 50], 0.3, 10) : skin); if (!P.hood && !P.ears) for (var er = -1; er <= 1; er += 2) sph(b, cam, [er * hr * 0.98, fy - hr * 0.02, hz + hr * 0.05], hr * 0.2, skin); cap(b, cam, [-hr * 0.22, fy - hr * 0.52, fz - 0.02], [hr * 0.22, fy - hr * (P.grin ? 0.44 : 0.52), fz - 0.02], hr * 0.05, hr * 0.05, M([90, 36, 36]));
        if (P.slack) { sph(b, cam, [0, fy - hr * 0.62, fz - 0.015], hr * (0.12 + P.slack * 0.04), DARK); if (P.slack > 1) cap(b, cam, [hr * 0.1, fy - hr * 0.7, fz], [hr * 0.1, fy - hr * (0.8 + P.slack * 0.12), fz], 0.008, 0.008, M([170, 210, 240], 0.8, 30)); }
        for (var wr = 0; wr < (P.wrinkle || 0); wr++) cap(b, cam, [-hr * 0.5, fy + hr * (0.42 + wr * 0.12), fz - 0.03 - wr * 0.01], [hr * 0.5, fy + hr * (0.42 + wr * 0.12), fz - 0.03 - wr * 0.01], 0.006, 0.006, mat(mix(skinC, [0, 0, 0], 0.35)));
        for (var sc2 = 0; sc2 < (P.scar || 0); sc2++) cap(b, cam, [hr * (-0.5 + sc2 * 0.4), fy + hr * 0.4, fz - 0.03], [hr * (-0.3 + sc2 * 0.4), fy - hr * 0.3, fz - 0.01], 0.008, 0.008, M([130, 44, 44]));
        if (P.paint) cap(b, cam, [-hr * 0.7, fy - hr * 0.1, fz - 0.03], [hr * 0.7, fy - hr * 0.1, fz - 0.03], 0.016, 0.016, M(P.paint, 0.1, 6));
        if (P.brandCheek) sph(b, cam, [hr * 0.5, fy - hr * 0.25, fz - 0.035], 0.02, M([120, 20, 20]));
        if (P.runes) sph(b, cam, [-hr * 0.5, fy + hr * 0.45, fz - 0.03], 0.016, M(P.runes, 0, 1, { e: 1 }));
        if (P.divA) sph(b, cam, [0, fy + hr * 0.42, fz - 0.02], 0.012 + P.divA * 0.012, M(mix(skinC, [255, 240, 150], P.divA), 0.2, 8, { e: P.divA * 0.8 }));              // mark of grace: Divinity
        if (P.brnA) sph(b, cam, [hr * 0.78, fy + hr * 0.3, hz + hr * 0.45], 0.018, mat(mix(mix(skinC, [90, 50, 110], 0.6), mix(skinC, [255, 255, 255], 0.15), P.brnA)));   // the temple, clouded or clear: Brain Health
        if (P.bandage) cap(b, cam, [-hr * 0.9, fy + hr * 0.5, hz + hr * 0.2], [hr * 0.9, fy + hr * 0.55, hz + hr * 0.2], hr * 0.5, hr * 0.5, M([226, 220, 200], 0.05, 4, { n: 0.3 }));
        if (P.goggles) for (var g3 = -1; g3 <= 1; g3 += 2) sph(b, cam, [g3 * hr * 0.4, fy + hr * 0.5, fz - 0.03], hr * 0.24, M([40, 60, 70], 0.9, 40));
        if (P.mask === 'bandana') sph(b, cam, [0, fy - hr * 0.45, hz + hr * 0.3], hr * 0.82, M([150, 30, 30], 0.05, 5, { n: 0.3 }));
        if (P.mask === 'half') cap(b, cam, [-hr * 0.5, fy + hr * 0.1, hz + hr * 0.45], [hr * 0.5, fy + hr * 0.1, hz + hr * 0.45], hr * 0.62, hr * 0.62, M([24, 22, 28], 0.3, 12));
        if (P.beard && !P.mask) cap(b, cam, [0, fy - hr * 0.6, hz + hr * 0.55], [0, fy - hr * (0.9 + P.beard * 0.5), hz + hr * 0.5 + lean * 0.05], hr * 0.55, hr * (0.3 + P.beard * 0.05), hair);
      }
    }
    var topY = fy + hr;
    if (P.hood) sph(b, cam, [0, fy + hr * 0.2, hz - hr * 0.42], hr * 1.2, mat(P.cloak || mix(topC, [0, 0, 0], 0.35), 0.04, 5, 0.25));
    switch (P.hood ? null : P.hat) {
      case 'helm': sph(b, cam, [0, fy + hr * 0.3, hz - hr * 0.05], hr * 1.08, STEEL); cap(b, cam, [0, fy + hr * 0.3, fz], [0, fy - hr * 0.3, fz + 0.01], 0.02, 0.016, STEEL); break;
      case 'witch': R3.disc(b, cam, [0, topY - hr * 0.3, hz], hr * 2.1, M([34, 26, 44], 0.05, 5)); cap(b, cam, [0, topY - hr * 0.3, hz], [0, topY + hr * 2.4, hz - hr * 0.9], hr * 0.95, 0.01, M([34, 26, 44], 0.05, 5)); break;
      case 'straw': R3.disc(b, cam, [0, topY - hr * 0.35, hz], hr * 2.3, M([206, 180, 100], 0.05, 5, { n: 0.5 })); sph(b, cam, [0, topY - hr * 0.3, hz], hr * 0.9, M([214, 190, 110], 0.05, 5, { n: 0.5 })); break;
      case 'cap': sph(b, cam, [0, fy + hr * 0.35, hz - hr * 0.1], hr * 1.05, M([140, 110, 84], 0.05, 5, { n: 0.3 })); break;
      case 'feather': R3.disc(b, cam, [0, topY - hr * 0.3, hz], hr * 1.7, M([44, 54, 84])); sph(b, cam, [0, topY - hr * 0.25, hz], hr * 0.85, M([50, 60, 90])); cap(b, cam, [hr * 0.6, topY, hz - hr * 0.3], [hr * 1.0, topY + hr * 1.6, hz - hr * 1.2], 0.03, 0.006, M([226, 56, 56])); break;
      case 'crown': for (var cr = 0; cr < 8; cr++) { var ca = cr / 8 * 6.2832; cap(b, cam, [Math.cos(ca) * hr * 0.85, topY - hr * 0.35, hz + Math.sin(ca) * hr * 0.85], [Math.cos(ca) * hr * 0.9, topY + hr * 0.25, hz + Math.sin(ca) * hr * 0.9], 0.03, 0.012, GOLD); } sph(b, cam, [0, topY - hr * 0.05, hz + hr * 0.88], 0.022, M([220, 40, 60], 0.8, 30, { e: 0.4 })); break;
    }
    if (P.halo) for (var ha = 0; ha < 14; ha++) { var hn2 = ha / 14 * 6.2832; sph(b, cam, [Math.cos(hn2) * hr * 0.95, topY + hr * 0.75, hz + Math.sin(hn2) * hr * 0.95], 0.018, M([255, 240, 150], 0, 1, { e: 1, a: P.halo })); }
  };
  // ------------------------------------------------------------------ beasts
  R3.quad = R3.quad; // (quad primitive above)
  R3.beast = function (b, cam, P, pose) {
    var f = pose.f || 0, ph = f * 6.2832, amp = pose.act === 'walk' ? 1 : 0, c = M(P.col, 0.08, 6, { n: 0.5 }), dk = M(mix(P.col, [0, 0, 0], 0.3), 0.08, 6, { n: 0.5 }), u = 1 / 16.5, len = P.len * u, ht = P.ht * u, legH = ht * 0.95 * (P.legLen || 1), r = ht / 2 + (P.fat ? 0.07 : 0), by = legH + r * 0.7 + Math.abs(Math.sin(ph)) * 0.02 * amp, lun = pose.act === 'attack' ? Math.sin(f * 3.14) * 0.3 : 0, z0 = -len / 2 + lun, z1 = len / 2 + lun, cap = R3.cap, sph = R3.sph, i;
    if (P.tail === 1) cap(b, cam, [0, by, z0], [0, by + 0.2 + Math.sin(ph) * 0.1, z0 - 0.35], 0.05, 0.02, c); if (P.tail === 2) { cap(b, cam, [0, by - 0.05, z0], [0.05 * Math.sin(ph), by - 0.1, z0 - 0.3], 0.02, 0.015, dk); cap(b, cam, [0.05 * Math.sin(ph), by - 0.1, z0 - 0.3], [0.1 * Math.sin(ph), by + 0.05, z0 - 0.55], 0.015, 0.008, dk); }
    if (P.legs === 8) for (i = 0; i < 8; i++) { var sd = i < 4 ? -1 : 1, lz = z0 + 0.1 + (i % 4) * (len - 0.2) / 3, sw = Math.sin(ph + i * 1.6) * 0.12 * amp, kn = [sd * (r + 0.35), by + 0.3, lz + sw]; cap(b, cam, [sd * r * 0.6, by, lz], kn, 0.035, 0.025, dk); cap(b, cam, kn, [sd * (r + 0.6), 0.02, lz + sw * 2], 0.025, 0.012, dk); }
    else for (i = 0; i < 4; i++) { var sx = i < 2 ? -1 : 1, fr = i % 2, a = (fr ? 1 : -1) * sx * Math.sin(ph) * 0.55 * amp, hp = [sx * r * 0.55, by - r * 0.2, fr ? z1 - len * 0.14 : z0 + len * 0.16], k3 = [hp[0], hp[1] - Math.cos(a) * legH * 0.5, hp[2] + Math.sin(a) * legH * 0.5]; cap(b, cam, hp, k3, Math.max(0.03, ht * 0.19), Math.max(0.025, ht * 0.14), c); cap(b, cam, k3, [k3[0], 0.03, k3[2] + Math.sin(a - 0.3 * amp) * legH * 0.5], Math.max(0.025, ht * 0.14), Math.max(0.02, ht * 0.11), dk); }
    cap(b, cam, [0, by, z0], [0, by + (P.legLen ? 0.05 : 0), z1], r, r * 0.92, c); if (P.fat) sph(b, cam, [0, by - 0.03, 0], r * 1.12, c);
    if (P.armor) cap(b, cam, [0, by, -0.08], [0, by, 0.08], r * 1.06, r * 1.06, IRON); if (P.mane) sph(b, cam, [0, by + r * 0.5, z1 - 0.05], r * 0.85, dk); if (P.saddle) cap(b, cam, [0, by + r * 0.8, -0.1], [0, by + r * 0.85, 0.1], r * 0.6, r * 0.6, LEATHER);
    var hr = Math.max(0.07, ht * 0.42), hd = [0, by + r * (P.legLen ? 1.5 : 0.35), z1 + r * 0.7]; if (P.legLen) cap(b, cam, [0, by, z1], hd, r * 0.6, hr * 0.7, c);
    sph(b, cam, hd, hr, c); cap(b, cam, [0, hd[1] - hr * 0.2, hd[2] + hr * 0.5], [0, hd[1] - hr * 0.35, hd[2] + hr * 1.5], hr * 0.55, hr * 0.32, c); sph(b, cam, [0, hd[1] - hr * 0.3, hd[2] + hr * 1.75], hr * 0.16, DARK);
    for (var e = -1; e <= 1; e += 2) { sph(b, cam, [e * hr * 0.5, hd[1] + hr * 0.25, hd[2] + hr * 0.7], hr * 0.16, M(P.eyes || [240, 220, 120], 0.6, 20, { e: 0.7 })); if (P.ear === 2) cap(b, cam, [e * hr * 0.6, hd[1] + hr * 0.6, hd[2] - hr * 0.2], [e * hr * 0.8, hd[1] + hr * 1.6, hd[2] - hr * 0.4], hr * 0.28, 0.01, dk); else if (P.ear) sph(b, cam, [e * hr * 0.8, hd[1] + hr * 0.7, hd[2] - hr * 0.2], hr * 0.3, dk); if (P.tusk) cap(b, cam, [e * hr * 0.4, hd[1] - hr * 0.5, hd[2] + hr * 1.2], [e * hr * 0.6, hd[1] + hr * 0.1, hd[2] + hr * 1.5], 0.025, 0.006, BONE); }
    if (pose.act === 'attack') sph(b, cam, [0, hd[1] - hr * 0.6, hd[2] + hr * 1.3], hr * 0.3, M([150, 20, 24]));
  };
  R3.blob = function (b, cam, P, pose) {
    var f = pose.f || 0, ph = f * 6.2832, s = P.size / 13, wob = Math.sin(ph) * 0.07, st = pose.act === 'attack' ? Math.sin(f * 3.14) * 0.3 : 0, c = M(P.col, 0.5, 18, { e: P.glow ? 0.35 : 0, n: P.leafy ? 0.9 : 0.2 }), sph = R3.sph, i;
    if (P.box) { R3.box(b, cam, -s, 0, -s * 0.7, s, s * 1.1, s * 0.7, M(P.col, 0.1, 6, { n: 0.4 })); R3.box(b, cam, -s, s * 1.1 + st * 0.5, -s * 0.7, s, s * 1.45 + st * 0.5, s * 0.7, M(mix(P.col, [255, 220, 120], 0.2), 0.1, 6)); for (i = -2; i <= 2; i++) R3.cap(b, cam, [i * s * 0.35, s * 1.1, s * 0.7], [i * s * 0.35, s * 1.1 + st * 0.45 + 0.04, s * 0.72], 0.03, 0.006, BONE); sph(b, cam, [0, s * 0.6, s * 0.7], 0.05, GOLD); }
    else { sph(b, cam, [0, s * 0.62 * (1 - wob), st * 0.4], s * (1 + wob), c); sph(b, cam, [s * 0.5, s * 0.4, -s * 0.3], s * 0.7, c); sph(b, cam, [-s * 0.55, s * 0.35, 0.1], s * 0.62, c); sph(b, cam, [0, s * 0.3, s * 0.6 + st * 0.5], s * 0.6, c);
      if (P.maw) { sph(b, cam, [0, s * 0.55, s * 0.95 + st * 0.5], s * (0.38 + st * 0.5), M([44, 8, 18])); for (i = -2; i <= 2; i++) R3.cap(b, cam, [i * s * 0.13, s * 0.86, s * 1.1 + st * 0.5], [i * s * 0.13, s * 0.68, s * 1.2 + st * 0.5], 0.02, 0.004, BONE); } }
    for (i = 0; i < (P.eyes || 0); i++) { var ex = ((i % 3) - (Math.min(P.eyes, 3) - 1) / 2) * s * 0.4, ey = s * (P.box ? 1.3 : 1.15) + Math.floor(i / 3) * s * 0.3 + (P.box ? st * 0.5 : 0); sph(b, cam, [ex, ey, s * (P.box ? 0.7 : 0.75)], s * 0.14, M([240, 236, 220], 0.6, 20)); sph(b, cam, [ex, ey, s * (P.box ? 0.7 : 0.75) + s * 0.1], s * 0.07, M(P.glow ? [255, 40, 40] : [20, 14, 14], 0.5, 20, { e: P.glow ? 1 : 0 })); }
  };
  R3.flyer = function (b, cam, P, pose) {
    var f = pose.f || 0, ph = f * 6.2832 * 2, s = P.size / 13, y = 1.15 + Math.sin(ph * 0.5) * 0.06, fl = Math.sin(ph), z = pose.act === 'attack' ? Math.sin(f * 3.14) * 0.3 : 0;
    if (P.metal) { R3.box(b, cam, -s, y - s * 0.5, z - s, s, y + s * 0.5, z + s, M(P.col, 0.8, 30)); R3.disc(b, cam, [0, y + s * 0.75, z], s * 1.8, M([190, 190, 200], 0.6, 20, { a: 0.45 })); R3.cap(b, cam, [0, y + s * 0.5, z], [0, y + s * 0.75, z], 0.02, 0.02, IRON); R3.sph(b, cam, [0, y, z + s], s * 0.35, M(P.eye, 0, 1, { e: 1 })); }
    else { var c = M(P.col, 0.1, 8, { n: 0.4 }), w = M(mix(P.col, [0, 0, 0], 0.25), 0.1, 8); for (var sd = -1; sd <= 1; sd += 2) { R3.tri(b, cam, [sd * s * 0.4, y, z], [sd * s * 3.2, y + fl * s * 1.8, z - s * 0.4], [sd * s * 2.0, y - s * 0.3 + fl * s * 0.8, z - s * 1.6], w); R3.cap(b, cam, [sd * s * 0.4, y, z], [sd * s * 3.2, y + fl * s * 1.8, z - s * 0.4], 0.025, 0.008, c); } R3.sph(b, cam, [0, y, z], s, c); R3.sph(b, cam, [0, y + s * 0.3, z + s * 0.8], s * 0.6, c); for (var e = -1; e <= 1; e += 2) { R3.sph(b, cam, [e * s * 0.25, y + s * 0.4, z + s * 1.3], s * 0.12, M([255, 60, 40], 0, 1, { e: 1 })); R3.cap(b, cam, [e * s * 0.3, y + s * 0.7, z + s * 0.6], [e * s * 0.45, y + s * 1.4, z + s * 0.5], s * 0.2, 0.006, c); } }
  };
  R3.worm = function (b, cam, P, pose) {
    var f = pose.f || 0, ph = f * 6.2832, s = P.size / 13, n = P.len, c = M(P.col, 0.4, 14, { n: 0.3 }), c2 = M(mix(P.col, [255, 255, 255], 0.14), 0.4, 14), lun = pose.act === 'attack' ? Math.sin(f * 3.14) * 0.4 : 0;
    for (var i = 0; i < n; i++) { var t = i / (n - 1), z = (t - 0.5) * n * s * 1.0 + lun * t, y = s + Math.abs(Math.sin(ph + i * 0.9)) * s * 0.9 + (i === n - 1 ? s * 0.9 : 0), r = s * (0.65 + 0.4 * Math.sin(t * 3.14)) + (i === n - 1 ? s * 0.25 : 0), x = Math.sin(ph * 0.5 + i * 0.7) * s * 0.5; R3.sph(b, cam, [x, y, z], r, i % 2 ? c : c2); if (P.fin && i % 2 === 0) R3.cap(b, cam, [x, y + r * 0.8, z], [x, y + r * 1.6, z - s * 0.3], r * 0.3, 0.006, c);
      if (i === n - 1) { R3.sph(b, cam, [x, y - r * 0.1, z + r * 0.75], r * (0.45 + lun), M([44, 8, 18])); for (var e = -1; e <= 1; e += 2) R3.sph(b, cam, [x + e * r * 0.45, y + r * 0.45, z + r * 0.65], r * 0.16, M([255, 220, 60], 0, 1, { e: 1 })); } }
  };
  var BUILD = R3.rigs = { human: R3.human, quad: R3.beast, blob: R3.blob, fly: R3.flyer, worm: R3.worm };
  R3._ = { Buf: Buf, Cam: Cam, px: px, weapon: weapon, SS: SS, K: K };

  // ------------------------------------------------------------------ models: sprites rendered on demand per facing x action x frame
  var FRAMES = { idle: 1, walk: 8, attack: 6, cast: 2, hurt: 1, dead: 1, swim: 8 };
  R3.model = function (rig, P, scale) { return { rig: rig, P: P, sc: scale || 1, cache: {}, n: 0 }; };
  /* v0.46: the picture grows to fit what is drawn in it. Every figure was drawn on a canvas sized for a man, scaled by the creature's
     scale and nothing else, so whatever was long or wide (the Moat Serpent, the Deep Mother, the dragon, a spear held high) was cut
     off square at the canvas's edge. Now a pose that reaches the edge is drawn again on a larger canvas, and the model remembers. */
  function touches(b) { var c = b.c, w = b.w, h = b.h, x, y, n = 0; for (x = 0; x < w; x++) { if (c[(w + x) * 4 + 3] > 40) n++; if (c[((h - 2) * w + x) * 4 + 3] > 40) n++; } for (y = 0; y < h; y++) { if (c[(y * w + 1) * 4 + 3] > 40) n++; if (c[(y * w + w - 2) * 4 + 3] > 40) n++; } return n > 1; }
  function render1(m, act, f, dir, sneak, gr) { var k = Math.max(1, m.sc), w = Math.ceil(124 * k * gr), h = Math.ceil(136 * k * gr), b = new Buf(w, h, w / 2, h - Math.round(30 * k * gr)), cam = new Cam(dir * 0.7854 + (m.yaw || 0), m.sc, act === 'dead' ? -1.45 : 0, m.pitch);
    BUILD[m.rig](b, cam, m.P, { act: act === 'dead' ? 'hurt' : act, f: f, sneak: sneak, dead: act === 'dead' }); return b; }   /* v0.60: a body is told when it is being drawn dead, so the ones that die in their own way can (a spider draws its legs in) */
  R3.render = function (m, act, f, dir, sneak) { // -> pixel buffer (used by the test as well)
    var b = render1(m, act, f, dir, sneak, m.grow || 1); while ((m.grow || 1) < 3.4 && touches(b)) { m.grow = (m.grow || 1) * 1.3; b = render1(m, act, f, dir, sneak, m.grow); } return b;
  };
  /* v0.46: a figure's picture is kept trimmed to the figure. Most of each canvas was empty margin, and now that a canvas can grow, a
     big creature's would be mostly margin: this keeps what is stored to what is drawn. The anchor moves with it, so nothing shifts. */
  R3.crop = function (c) { var d = c.raw, w = c.width, h = c.height; if (!d || !w || !h) return c; var x0 = w, y0 = h, x1 = -1, y1 = -1, x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return c; x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w - 1, x1 + 1); y1 = Math.min(h - 1, y1 + 1); var bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw * bh > w * h * 0.8) return c;
    var n = G.mk(bw, bh), raw = new Uint8ClampedArray(bw * bh * 4); for (y = 0; y < bh; y++) raw.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + bw) * 4), y * bw * 4); var cx = n.getContext('2d'); if (cx && cx.drawImage) cx.drawImage(c, -x0, -y0); n.ax = c.ax - x0; n.ay = c.ay - y0; n.raw = raw; if (c.flame) n.flame = c.flame; if (c.head) n.head = c.head; return n; };
  R3.frame = function (m, act, f, dir, sneak) {
    var n = FRAMES[act] || 1, fi = Math.min(n - 1, Math.floor((((f % 1) + 1) % 1) * n)); if (act === 'attack' || act === 'cast') fi = Math.min(n - 1, Math.floor(COY.clamp(f, 0, 0.999) * n));
    dir = ((Math.round(dir) % 8) + 8) % 8; var key = act + fi + '_' + dir + (sneak === 'sit' ? 't' : sneak ? 's' : ''), c = m.cache[key];
    if (!c) { if (R3.budget !== undefined && (R3.budget <= 0 || R3.fms <= 0) && m.last) return m.last; if (R3.budget !== undefined) R3.budget--; var t0 = R3.now(); c = m.cache[key] = R3.crop(R3.toCanvas(R3.render(m, act, n > 1 ? fi / (act === 'walk' || act === 'swim' ? n : n - 1) : 0, dir, sneak))); m.n++; if (R3.fms !== undefined) R3.fms -= R3.now() - t0; }   /* v0.27: a count and a few milliseconds a frame; a figure keeps its last pose until its new one is drawn */
    m.last = c; return c;
  };
  var foeModels = {};
  // the same creature with something else in its hand: a bow it was born with, a wand, a sword it stooped for
  R3.foeModelArmed = function (id, fx, weapon, glow) { var d = D.FOES[id], k = id + '|' + (fx || '') + '|W' + weapon + (glow ? glow.join('.') : ''); if (foeModels[k]) return foeModels[k]; var P = {}, q; for (q in d.P) P[q] = d.P[q]; if (fx) { P.fx = (d.P.fx || []).concat([fx]); if (D.AFFIX && D.AFFIX[fx] && D.AFFIX[fx].P) for (q in D.AFFIX[fx].P) P[q] = D.AFFIX[fx].P[q]; } P.weapon = weapon; if (glow) P.glowWeapon = glow; else delete P.glowWeapon; return (foeModels[k] = R3.model(d.rig, P, d.sc || (d.big ? 1.9 : 1))); };
  R3.foeModel = function (id, fx) { var d = D.FOES[id], k = fx ? id + '|' + fx : id; if (foeModels[k]) return foeModels[k]; var P = d.P; if (fx) { P = {}; for (var q in d.P) P[q] = d.P[q]; P.fx = (d.P.fx || []).concat([fx]); if (D.AFFIX && D.AFFIX[fx] && D.AFFIX[fx].P) for (q in D.AFFIX[fx].P) P[q] = D.AFFIX[fx].P[q]; } return (foeModels[k] = R3.model(d.rig, P, d.sc || (d.big ? 1.9 : 1))); };
  R3.flush = function (keep) { for (var k in foeModels) if (!keep[k.split('|')[0]]) { foeModels[k].cache = {}; foeModels[k].n = 0; } };

  // ------------------------------------------------------------------ props, rendered once by the same renderer
  var bx = R3.box, cp = R3.cap, sp = R3.sph;
  function human(b, cam, P) { R3.human(b, cam, P, { act: 'idle' }); }
  var PROPS = {
    barrel: function (b, c) { cp(b, c, [0, 0.12, 0], [0, 0.62, 0], 0.26, 0.26, M([112, 74, 42], 0.1, 6, { n: 0.5 })); cp(b, c, [0, 0.2, 0], [0, 0.22, 0], 0.275, 0.275, IRON); cp(b, c, [0, 0.52, 0], [0, 0.54, 0], 0.275, 0.275, IRON); },
    crate: function (b, c) { bx(b, c, -0.3, 0, -0.3, 0.3, 0.55, 0.3, M([124, 90, 52], 0.05, 5, { n: 0.6 })); bx(b, c, -0.32, 0.24, -0.32, 0.32, 0.3, 0.32, M([90, 64, 36])); },
    cask: function (b, c) { cp(b, c, [-0.35, 0.4, 0], [0.35, 0.4, 0], 0.36, 0.36, M([100, 66, 38], 0.1, 6, { n: 0.5 })); cp(b, c, [-0.2, 0.4, 0], [-0.18, 0.4, 0], 0.38, 0.38, IRON); cp(b, c, [0.18, 0.4, 0], [0.2, 0.4, 0], 0.38, 0.38, IRON); },
    pillar: function (b, c) { bx(b, c, -0.3, 0, -0.3, 0.3, 0.16, 0.3, STONE); cp(b, c, [0, 0.2, 0], [0, 2.1, 0], 0.2, 0.18, M([128, 126, 134], 0.1, 8, { n: 0.3 })); bx(b, c, -0.28, 2.1, -0.28, 0.28, 2.28, 0.28, STONE); },
    column: function (b, c) { bx(b, c, -0.3, 0, -0.3, 0.3, 0.16, 0.3, M([226, 222, 214], 0.2, 10)); cp(b, c, [0, 0.2, 0], [0, 2.1, 0], 0.2, 0.18, M([232, 228, 220], 0.25, 12, { n: 0.15 })); bx(b, c, -0.28, 2.1, -0.28, 0.28, 2.28, 0.28, M([226, 222, 214], 0.2, 10)); },
    statue: function (b, c) { bx(b, c, -0.32, 0, -0.32, 0.32, 0.4, 0.32, STONE); var c2 = new Cam(0.9, 1); c2.t = (function (o) { return function (p) { return o.call(c2, [p[0], p[1] + 0.4, p[2]]); }; })(c2.t); human(b, c2, { skin: [140, 142, 150], top: [132, 134, 142], legs: [124, 126, 134], garb: 'robe', hair: 0, weapon: 'longsword', hairCol: [130, 130, 138], eye: [120, 120, 128] }); },
    dummy: function (b, c) { cp(b, c, [0, 0, 0], [0, 1.2, 0], 0.04, 0.04, WOOD); cp(b, c, [0, 0.6, 0], [0, 1.1, 0], 0.2, 0.17, M([200, 170, 100], 0.02, 4, { n: 0.8 })); sp(b, c, [0, 1.4, 0], 0.14, M([200, 170, 100], 0.02, 4, { n: 0.8 })); cp(b, c, [-0.4, 1.05, 0], [0.4, 1.05, 0], 0.03, 0.03, WOOD); },
    torch: function (b, c) { cp(b, c, [0, 0, 0], [0, 1.3, 0], 0.035, 0.03, IRON); cp(b, c, [0, 1.3, 0], [0, 1.42, 0], 0.07, 0.1, IRON); },
    lamp: function (b, c) { cp(b, c, [0, 0, 0], [0, 1.9, 0], 0.04, 0.03, IRON); bx(b, c, -0.1, 1.9, -0.1, 0.1, 2.15, 0.1, M([255, 226, 150], 0, 1, { e: 1 })); bx(b, c, -0.13, 2.15, -0.13, 0.13, 2.2, 0.13, IRON); },
    campfire: function (b, c) { for (var i = 0; i < 5; i++) { var a = i * 1.26; cp(b, c, [Math.cos(a) * 0.28, 0.04, Math.sin(a) * 0.28], [-Math.cos(a) * 0.1, 0.14, -Math.sin(a) * 0.1], 0.045, 0.04, M([70, 46, 28], 0.05, 4, { n: 0.5 })); } },
    table: function (b, c) { bx(b, c, -0.55, 0.62, -0.35, 0.55, 0.7, 0.35, M([118, 82, 46], 0.15, 8, { n: 0.4 })); for (var i = 0; i < 4; i++) bx(b, c, (i & 1 ? 0.42 : -0.5), 0, (i & 2 ? 0.24 : -0.32), (i & 1 ? 0.5 : -0.42), 0.62, (i & 2 ? 0.32 : -0.24), WOOD); cp(b, c, [0.2, 0.72, 0], [0.2, 0.84, 0], 0.05, 0.06, IRON); },
    shelf: function (b, c, r) { bx(b, c, -0.5, 0, -0.18, 0.5, 1.7, 0.18, M([84, 58, 36], 0.05, 5, { n: 0.4 })); for (var j = 0; j < 3; j++) for (var i = 0; i < 5; i++) if (r.chance(0.7)) cp(b, c, [-0.36 + i * 0.18, 0.28 + j * 0.5, 0.19], [-0.36 + i * 0.18, 0.44 + j * 0.5, 0.19], 0.06, 0.035, M(r.pick([[160, 40, 40], [60, 100, 160], [200, 180, 80], [90, 150, 90], [200, 200, 210]]), 0.6, 20)); },
    bookshelf: function (b, c, r) { bx(b, c, -0.5, 0, -0.18, 0.5, 1.8, 0.18, M([70, 46, 30], 0.05, 5, { n: 0.3 })); for (var j = 0; j < 4; j++) for (var i = 0; i < 8; i++) bx(b, c, -0.44 + i * 0.11, 0.1 + j * 0.42, 0.1, -0.35 + i * 0.11, 0.42 + j * 0.42 - r() * 0.06, 0.2, M(r.pick([[120, 30, 30], [40, 60, 110], [50, 100, 60], [150, 120, 50], [90, 50, 110]]), 0.2, 10)); },
    bed: function (b, c) { bx(b, c, -0.45, 0.2, -0.95, 0.45, 0.42, 0.95, M([150, 140, 120], 0.03, 4, { n: 0.4 })); bx(b, c, -0.48, 0, -1.0, 0.48, 0.2, 1.0, WOOD); bx(b, c, -0.48, 0, -1.0, 0.48, 0.75, -0.92, WOOD); sp(b, c, [0, 0.46, -0.7], 0.16, M([226, 220, 200], 0.03, 4)); },
    rack: function (b, c) { bx(b, c, -0.4, 0.5, -0.9, 0.4, 0.6, 0.9, M([96, 68, 40], 0.08, 6, { n: 0.5 })); for (var i = 0; i < 4; i++) bx(b, c, (i & 1 ? 0.3 : -0.4), 0, (i & 2 ? 0.8 : -0.9), (i & 1 ? 0.4 : -0.3), 0.5, (i & 2 ? 0.9 : -0.8), WOOD); cp(b, c, [-0.45, 0.72, -0.85], [0.45, 0.72, -0.85], 0.1, 0.1, WOOD); bx(b, c, -0.25, 0.6, -0.2, 0.25, 0.605, 0.4, M([120, 16, 16], 0.5, 20)); },
    maiden: function (b, c) { cp(b, c, [0, 0.25, 0], [0, 1.5, 0], 0.34, 0.3, M([70, 70, 84], 0.7, 26)); sp(b, c, [0, 1.8, 0], 0.22, M([84, 84, 98], 0.7, 26)); for (var i = 0; i < 5; i++) cp(b, c, [0.02, 0.4 + i * 0.25, 0.3], [0.02, 0.4 + i * 0.25, 0.4], 0.02, 0.004, STEEL); },
    chains: function (b, c) { for (var i = 0; i < 9; i++) sp(b, c, [0.02 * (i % 2), 1.9 - i * 0.14, 0], 0.035, IRON); cp(b, c, [0, 0.62, 0], [0, 0.7, 0], 0.08, 0.08, IRON); },
    bones: function (b, c, r) { for (var i = 0; i < 4; i++) { var a = r() * 6.28, x = r.range(-0.3, 0.3), z = r.range(-0.3, 0.3); cp(b, c, [x, 0.03, z], [x + Math.cos(a) * 0.3, 0.03, z + Math.sin(a) * 0.3], 0.025, 0.025, BONE); } sp(b, c, [0.1, 0.1, 0.1], 0.1, BONE); sp(b, c, [0.07, 0.11, 0.19], 0.025, DARK); sp(b, c, [0.14, 0.11, 0.19], 0.025, DARK); },
    stalagmite: function (b, c, r) { cp(b, c, [0, 0, 0], [r.range(-0.1, 0.1), r.range(0.7, 1.4), 0], 0.26, 0.02, M([84, 78, 94], 0.25, 12, { n: 0.4 })); cp(b, c, [0.25, 0, 0.1], [0.28, r.range(0.3, 0.6), 0.1], 0.14, 0.02, M([78, 72, 88], 0.25, 12, { n: 0.4 })); },
    crystal: function (b, c, r) { var col = r.pick([[90, 220, 255], [230, 100, 255], [120, 255, 170]]); for (var i = 0; i < 4; i++) { var a = i * 1.6; cp(b, c, [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], [Math.cos(a) * r.range(0.15, 0.4), r.range(0.5, 1.1), Math.sin(a) * 0.3], 0.1, 0.012, M(col, 0.9, 40, { e: 0.55 })); } },
    mushroom: function (b, c, r) { var col = r.pick([[120, 255, 160], [200, 140, 255], [200, 60, 50]]); for (var i = 0; i < 3; i++) { var x = (i - 1) * 0.2, h = 0.2 + i * 0.08; cp(b, c, [x, 0, i * 0.08], [x, h, i * 0.08], 0.035, 0.03, BONE); cp(b, c, [x, h, i * 0.08], [x, h + 0.05, i * 0.08], 0.13, 0.04, M(col, 0.4, 14, { e: 0.5 })); } },
    rock: function (b, c, r) { var m = M([112 + r.int(-12, 10), 108, 106], 0.1, 8, { n: 0.5 }); sp(b, c, [0, 0.14, 0], 0.34, m); sp(b, c, [0.28, 0.08, 0.1], 0.22, m); sp(b, c, [-0.22, 0.1, -0.12], 0.25, m); },
    roots: function (b, c, r) { for (var i = 0; i < 4; i++) cp(b, c, [r.range(-0.3, 0.3), 0.02, r.range(-0.3, 0.3)], [r.range(-0.5, 0.5), 0.05, r.range(-0.5, 0.5)], 0.05, 0.015, M([80, 60, 40], 0.05, 4, { n: 0.5 })); },
    tree: function (b, c, r) { var tk = M([84, 58, 36], 0.05, 5, { n: 0.6 }), g = M([40 + r.int(0, 20), 96 + r.int(0, 30), 42], 0.04, 4, { n: 0.9 }); cp(b, c, [0, 0, 0], [0.05, 1.5, 0], 0.17, 0.11, tk); cp(b, c, [0.05, 1.2, 0], [-0.4, 1.9, 0.2], 0.07, 0.04, tk); sp(b, c, [0, 2.5, 0], 0.85, g); sp(b, c, [-0.6, 2.0, 0.2], 0.6, g); sp(b, c, [0.6, 2.1, -0.1], 0.65, g); sp(b, c, [0.1, 2.0, 0.55], 0.55, g); },
    pine: function (b, c, r) { cp(b, c, [0, 0, 0], [0, 0.7, 0], 0.1, 0.08, M([70, 48, 30], 0.05, 5, { n: 0.5 })); var g = M([28, 74 + r.int(0, 16), 52], 0.04, 4, { n: 0.9 }); for (var l = 0; l < 4; l++) cp(b, c, [0, 0.5 + l * 0.6, 0], [0, 1.3 + l * 0.6, 0], 0.75 - l * 0.16, 0.03, g); },
    bush: function (b, c, r) { var g = M([46, 100 + r.int(0, 24), 48], 0.04, 4, { n: 0.9 }); sp(b, c, [-0.15, 0.2, 0], 0.3, g); sp(b, c, [0.2, 0.24, 0.05], 0.34, g); sp(b, c, [0, 0.2, 0.25], 0.26, g); },
    reeds: function (b, c, r) { for (var i = 0; i < 8; i++) { var x = r.range(-0.3, 0.3), z = r.range(-0.3, 0.3); cp(b, c, [x, 0, z], [x + r.range(-0.1, 0.1), r.range(0.5, 1), z], 0.015, 0.008, M([80, 120, 60], 0.05, 4)); } },
    crop: function (b, c, r) { for (var i = 0; i < 5; i++) { var x = r.range(-0.35, 0.35), z = r.range(-0.35, 0.35), h = r.range(0.5, 0.8); cp(b, c, [x, 0, z], [x, h, z], 0.014, 0.01, M([120, 150, 50])); cp(b, c, [x, h, z], [x, h + 0.14, z], 0.035, 0.02, M([220, 190, 80], 0.05, 4, { n: 0.5 })); } },
    tent: function (b, c, r) { var m = M(r.pick([[140, 110, 70], [120, 60, 50], [70, 90, 110]]), 0.03, 4, { n: 0.5 }), t = [0, 1.3, 0]; R3.tri(b, c, [-0.9, 0, 0.8], [0.9, 0, 0.8], t, m); R3.tri(b, c, [-0.9, 0, -0.8], [0.9, 0, -0.8], t, m); R3.tri(b, c, [-0.9, 0, -0.8], [-0.9, 0, 0.8], t, m); R3.tri(b, c, [0.9, 0, -0.8], [0.9, 0, 0.8], t, m); R3.tri(b, c, [-0.2, 0, 0.81], [0.2, 0, 0.81], [0, 0.8, 0.5], DARK); },
    stall: function (b, c, r) { var a = M(r.pick([[190, 50, 50], [60, 100, 180], [200, 160, 50]]), 0.03, 4, { n: 0.4 }); bx(b, c, -0.8, 0.6, -0.4, 0.8, 0.7, 0.4, WOOD); for (var i = 0; i < 4; i++) cp(b, c, [(i & 1 ? 0.75 : -0.75), 0, (i & 2 ? 0.35 : -0.35)], [(i & 1 ? 0.75 : -0.75), 1.6, (i & 2 ? 0.35 : -0.35)], 0.03, 0.03, WOOD); R3.quad(b, c, [-0.9, 1.5, 0.6], [0.9, 1.5, 0.6], [0.9, 1.85, -0.5], [-0.9, 1.85, -0.5], a); for (var k = 0; k < 5; k++) sp(b, c, [-0.6 + k * 0.3, 0.78, 0.1], 0.09, M(r.pick([[210, 60, 50], [224, 190, 60], [60, 180, 190], [110, 190, 80]]), 0.3, 10)); },
    fence: function (b, c) { for (var i = -1; i <= 1; i++) cp(b, c, [i * 0.45, 0, 0], [i * 0.45, 0.8, 0], 0.04, 0.035, WOOD); cp(b, c, [-0.5, 0.3, 0], [0.5, 0.3, 0], 0.025, 0.025, WOOD); cp(b, c, [-0.5, 0.62, 0], [0.5, 0.62, 0], 0.025, 0.025, WOOD); },
    well: function (b, c) { cp(b, c, [0, 0, 0], [0, 0.5, 0], 0.5, 0.5, M([124, 122, 130], 0.08, 6, { n: 0.5 })); R3.disc(b, c, [0, 0.52, 0], 0.4, M([20, 40, 80], 0.9, 40)); cp(b, c, [-0.45, 0.5, 0], [-0.45, 1.4, 0], 0.04, 0.04, WOOD); cp(b, c, [0.45, 0.5, 0], [0.45, 1.4, 0], 0.04, 0.04, WOOD); cp(b, c, [-0.5, 1.4, 0], [0.5, 1.4, 0], 0.05, 0.05, WOOD); },
    grave: function (b, c) { bx(b, c, -0.25, 0, -0.07, 0.25, 0.6, 0.07, STONE); cp(b, c, [-0.12, 0.6, 0], [0.12, 0.6, 0], 0.13, 0.13, STONE); bx(b, c, -0.3, 0, 0.1, 0.3, 0.08, 1.1, M([70, 56, 44], 0.03, 4, { n: 0.6 })); },
    cage: function (b, c) { bx(b, c, -0.5, 0, -0.5, 0.5, 0.06, 0.5, IRON); bx(b, c, -0.5, 1.5, -0.5, 0.5, 1.56, 0.5, IRON); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.2832, x = Math.cos(a) * 0.48, z = Math.sin(a) * 0.48; cp(b, c, [x, 0, z], [x, 1.5, z], 0.018, 0.018, STEEL); } },
    anvil: function (b, c) { bx(b, c, -0.2, 0, -0.14, 0.2, 0.3, 0.14, M([60, 62, 72], 0.5, 20)); bx(b, c, -0.36, 0.3, -0.16, 0.36, 0.5, 0.16, M([70, 72, 84], 0.7, 28)); cp(b, c, [0.36, 0.42, 0], [0.6, 0.44, 0], 0.08, 0.02, M([70, 72, 84], 0.7, 28)); },
    forge: function (b, c) { bx(b, c, -0.6, 0, -0.5, 0.6, 0.8, 0.5, M([84, 70, 66], 0.05, 5, { n: 0.5 })); bx(b, c, -0.4, 0.8, -0.3, 0.4, 0.86, 0.3, M([255, 130, 40], 0, 1, { e: 1 })); bx(b, c, -0.25, 0.86, -0.5, 0.25, 2.0, -0.2, M([70, 60, 58], 0.05, 5, { n: 0.4 })); },
    weaponrack: function (b, c) { bx(b, c, -0.6, 0, -0.1, -0.52, 1.5, 0.1, WOOD); bx(b, c, 0.52, 0, -0.1, 0.6, 1.5, 0.1, WOOD); cp(b, c, [-0.6, 1.2, 0], [0.6, 1.2, 0], 0.03, 0.03, WOOD); cp(b, c, [-0.6, 0.3, 0], [0.6, 0.3, 0], 0.03, 0.03, WOOD); for (var i = -1; i <= 1; i++) cp(b, c, [i * 0.32, 0.1, 0.06], [i * 0.32, 1.7, 0.02], 0.025, 0.012, STEEL); },
    treasure: function (b, c, r) { sp(b, c, [0, 0.05, 0], 0.5, GOLD); sp(b, c, [0.3, 0.02, 0.2], 0.3, GOLD); sp(b, c, [-0.3, 0, -0.1], 0.32, GOLD); for (var i = 0; i < 6; i++) sp(b, c, [r.range(-0.4, 0.4), r.range(0.3, 0.5), r.range(-0.2, 0.4)], 0.04, M(r.pick([[230, 50, 70], [70, 140, 255], [90, 240, 130]]), 0.9, 40, { e: 0.4 })); },
    vat: function (b, c, r) { var col = r.pick([[90, 240, 120], [90, 200, 255], [240, 110, 220]]); cp(b, c, [0, 0, 0], [0, 0.22, 0], 0.42, 0.42, IRON); cp(b, c, [0, 0.3, 0], [0, 1.5, 0], 0.34, 0.34, M(col, 0.8, 30, { e: 0.6, a: 0.8 })); sp(b, c, [0.05, 0.9, 0], 0.16, M(mix(col, [20, 20, 30], 0.6), 0.2, 8)); cp(b, c, [0, 1.6, 0], [0, 1.8, 0], 0.42, 0.42, IRON); },
    terminal: function (b, c, r) { bx(b, c, -0.35, 0, -0.25, 0.35, 1.0, 0.25, M([58, 66, 80], 0.6, 24)); bx(b, c, -0.28, 0.5, 0.25, 0.28, 0.92, 0.26, M([20, 110, 50], 0, 1, { e: 0.9 })); for (var i = 0; i < 3; i++) sp(b, c, [-0.2 + i * 0.2, 0.36, 0.26], 0.03, M([[255, 60, 60], [60, 255, 100], [255, 210, 70]][i], 0, 1, { e: 1 })); cp(b, c, [0.25, 1.0, 0], [0.25, 1.45, 0], 0.012, 0.012, STEEL); sp(b, c, [0.25, 1.47, 0], 0.03, M([255, 50, 50], 0, 1, { e: 1 })); },
    cart: function (b, c) { bx(b, c, -0.5, 0.4, -0.8, 0.5, 0.8, 0.8, M([118, 84, 48], 0.05, 5, { n: 0.5 })); for (var i = 0; i < 2; i++) { cp(b, c, [i ? 0.56 : -0.56, 0.35, 0], [i ? 0.62 : -0.62, 0.35, 0], 0.35, 0.35, M([70, 50, 34], 0.05, 5, { n: 0.4 })); } cp(b, c, [0, 0.5, 0.8], [0, 0.3, 1.6], 0.03, 0.03, WOOD); },
    sign: function (b, c) { cp(b, c, [0, 0, 0], [0, 1.3, 0], 0.035, 0.035, WOOD); bx(b, c, -0.35, 0.9, -0.03, 0.35, 1.3, 0.03, M([140, 104, 60], 0.05, 5, { n: 0.5 })); },
    scaffold: function (b, c) { for (var i = 0; i < 4; i++) cp(b, c, [(i & 1 ? 0.5 : -0.5), 0, (i & 2 ? 0.4 : -0.4)], [(i & 1 ? 0.5 : -0.5), 2.0, (i & 2 ? 0.4 : -0.4)], 0.04, 0.04, WOOD); bx(b, c, -0.6, 1.0, -0.5, 0.6, 1.06, 0.5, WOOD); bx(b, c, -0.6, 2.0, -0.5, 0.6, 2.06, 0.5, WOOD); cp(b, c, [-0.5, 0, 0.4], [0.5, 1.0, 0.4], 0.025, 0.025, WOOD); },
    snowdrift: function (b, c) { var m = M([232, 238, 246], 0.3, 12); sp(b, c, [0, -0.1, 0], 0.5, m); sp(b, c, [0.4, -0.15, 0.1], 0.4, m); sp(b, c, [-0.35, -0.12, -0.1], 0.38, m); },
    banner: function (b, c, r) { var m = M(r.pick([[150, 24, 34], [40, 50, 130], [120, 30, 120]]), 0.05, 5, { n: 0.3 }); cp(b, c, [0, 0, 0], [0, 2.3, 0], 0.03, 0.03, WOOD); R3.quad(b, c, [0.03, 2.2, 0], [0.6, 2.2, 0], [0.6, 1.1, 0.04], [0.03, 1.1, 0], m); sp(b, c, [0.32, 1.75, 0.03], 0.09, GOLD); },
    window: function (b, c) { sp(b, c, [0, 0.03, 0], 0.01, DARK); },
    throne: function (b, c) { bx(b, c, -0.5, 0, -0.45, 0.5, 0.25, 0.5, STONE); bx(b, c, -0.4, 0.25, -0.35, 0.4, 0.7, 0.35, M([130, 30, 40], 0.05, 5, { n: 0.3 })); bx(b, c, -0.42, 0.25, -0.42, 0.42, 2.0, -0.3, M([110, 24, 34], 0.05, 5, { n: 0.3 })); bx(b, c, -0.48, 0.7, -0.35, -0.38, 1.0, 0.35, GOLD); bx(b, c, 0.38, 0.7, -0.35, 0.48, 1.0, 0.35, GOLD); bx(b, c, -0.46, 2.0, -0.44, 0.46, 2.12, -0.28, GOLD); sp(b, c, [0, 2.2, -0.36], 0.08, M([220, 40, 60], 0.9, 40, { e: 0.4 })); },
    altar: function (b, c) { bx(b, c, -0.6, 0, -0.35, 0.6, 0.7, 0.35, STONE); bx(b, c, -0.7, 0.7, -0.42, 0.7, 0.82, 0.42, M([150, 148, 156], 0.2, 10)); bx(b, c, -0.4, 0.82, -0.42, 0.4, 0.83, 0.42, M([150, 24, 34])); for (var i = -1; i <= 1; i += 2) { cp(b, c, [i * 0.5, 0.82, 0], [i * 0.5, 1.05, 0], 0.03, 0.03, BONE); sp(b, c, [i * 0.5, 1.1, 0], 0.045, M([255, 220, 120], 0, 1, { e: 1 })); } },
    chest: function (b, c) { bx(b, c, -0.38, 0, -0.26, 0.38, 0.36, 0.26, M([110, 72, 36], 0.1, 6, { n: 0.5 })); cp(b, c, [-0.36, 0.36, 0], [0.36, 0.36, 0], 0.26, 0.26, M([136, 92, 46], 0.1, 6, { n: 0.5 })); cp(b, c, [-0.2, 0.36, 0], [-0.17, 0.36, 0], 0.275, 0.275, GOLD); cp(b, c, [0.17, 0.36, 0], [0.2, 0.36, 0], 0.275, 0.275, GOLD); sp(b, c, [0, 0.33, 0.27], 0.05, GOLD); },
    chestopen: function (b, c) { bx(b, c, -0.38, 0, -0.26, 0.38, 0.36, 0.26, M([110, 72, 36], 0.1, 6, { n: 0.5 })); bx(b, c, -0.34, 0.3, -0.22, 0.34, 0.37, 0.22, DARK); bx(b, c, -0.38, 0.36, -0.32, 0.38, 0.86, -0.26, M([136, 92, 46], 0.1, 6, { n: 0.5 })); },
    lever: function (b, c) { bx(b, c, -0.15, 0, -0.15, 0.15, 0.14, 0.15, IRON); cp(b, c, [0, 0.14, 0], [0.25, 0.7, 0], 0.025, 0.025, STEEL); sp(b, c, [0.25, 0.72, 0], 0.07, M([220, 50, 50], 0.5, 16, { e: 0.4 })); },
    leveron: function (b, c) { bx(b, c, -0.15, 0, -0.15, 0.15, 0.14, 0.15, IRON); cp(b, c, [0, 0.14, 0], [-0.25, 0.7, 0], 0.025, 0.025, STEEL); sp(b, c, [-0.25, 0.72, 0], 0.07, M([60, 230, 90], 0.5, 16, { e: 0.6 })); },
    ladderup: function (b, c) { for (var s = -1; s <= 1; s += 2) cp(b, c, [s * 0.22, 0, 0.25], [s * 0.22, 2.6, -0.2], 0.035, 0.035, WOOD); for (var i = 0; i < 9; i++) { var t = (i + 0.5) / 9; cp(b, c, [-0.22, t * 2.6, 0.25 - t * 0.45], [0.22, t * 2.6, 0.25 - t * 0.45], 0.022, 0.022, M([140, 100, 56], 0.1, 6)); } },
    ladderdown: function (b, c) { R3.disc(b, c, [0, 0.01, 0], 0.48, M([4, 3, 6], 0, 1, { e: 0.99 })); for (var s = -1; s <= 1; s += 2) cp(b, c, [s * 0.2, -0.1, -0.2], [s * 0.2, 0.5, -0.3], 0.035, 0.035, WOOD); cp(b, c, [-0.2, 0.2, -0.25], [0.2, 0.2, -0.25], 0.02, 0.02, WOOD); cp(b, c, [-0.2, 0.42, -0.29], [0.2, 0.42, -0.29], 0.02, 0.02, WOOD); for (var i = 0; i < 10; i++) { var a = i / 10 * 6.2832; sp(b, c, [Math.cos(a) * 0.5, 0.03, Math.sin(a) * 0.5], 0.07, STONE); } },
    gate: function (b, c) { bx(b, c, -0.6, 0, -0.12, -0.42, 2.4, 0.12, STONE); bx(b, c, 0.42, 0, -0.12, 0.6, 2.4, 0.12, STONE); bx(b, c, -0.6, 2.2, -0.12, 0.6, 2.5, 0.12, STONE); bx(b, c, -0.42, 0, -0.02, 0.42, 2.2, 0.02, M([40, 255, 200], 0, 1, { e: 1, a: 0.3 })); },
    grate: function (b, c) { for (var i = -2; i <= 2; i++) cp(b, c, [i * 0.2, 0.02, -0.5], [i * 0.2, 0.02, 0.5], 0.03, 0.03, IRON); for (var j = -2; j <= 2; j++) cp(b, c, [-0.5, 0.03, j * 0.2], [0.5, 0.03, j * 0.2], 0.025, 0.025, IRON); sp(b, c, [0, 0.07, 0], 0.07, GOLD); },
    door: function (b, c) { bx(b, c, -0.5, 0, -0.06, 0.5, 2.0, 0.06, M([100, 68, 38], 0.08, 6, { n: 0.6 })); cp(b, c, [-0.5, 0.5, 0.07], [0.5, 0.5, 0.07], 0.03, 0.03, IRON); cp(b, c, [-0.5, 1.5, 0.07], [0.5, 1.5, 0.07], 0.03, 0.03, IRON); sp(b, c, [0.32, 1.0, 0.08], 0.05, GOLD); },
    bars: function (b, c) { for (var i = -2; i <= 2; i++) cp(b, c, [i * 0.22, 0, 0], [i * 0.22, 2.0, 0], 0.028, 0.028, STEEL); cp(b, c, [-0.5, 1.0, 0], [0.5, 1.0, 0], 0.03, 0.03, IRON); cp(b, c, [-0.5, 1.95, 0], [0.5, 1.95, 0], 0.03, 0.03, IRON); }
  };
  var pcache = {}, TALLX = {};
  // other modules may add scenery: R3.addProp(id, build(b, cam, rng), { solid, light: [r, g, b, radius], tall })
  R3.addProp = function (id, fn, o) { o = o || {}; PROPS[id] = fn; if (R3.PROP_IDS.indexOf(id) < 0) R3.PROP_IDS.push(id); if (o.solid) R3.PROP_SOLID[id] = 1; if (o.light) R3.PROP_LIGHT[id] = o.light; if (o.tall) TALLX[id] = 1; };
  R3.now = typeof performance !== 'undefined' && performance.now ? function () { return performance.now(); } : function () { return Date.now(); };
  R3.prop = function (id, v, rot) {
    var k = id + '_' + (v || 0) + '_' + (rot || 0), c = pcache[k]; if (c !== undefined) return c; var fn = PROPS[id]; if (!fn) return (pcache[k] = null);
    if (R3.slow !== undefined && R3.slow <= 0) return null;   /* v0.27: past this frame's budget (set while the world is drawn), a new prop waits */ var t0 = R3.now();
    var tall = TALLX[id] || /tree|pine|pillar|column|banner|scaffold|ladderup|lamp|gate|throne|statue|forge|maiden|door|bars|bookshelf|shelf|stall|cage|vat/.test(id), b = new Buf(tall ? 170 : 110, tall ? 230 : 110, tall ? 85 : 55, tall ? 180 : 78);
    var organic = /tree|rock|bush|bones|stalag|crystal|mushroom|roots|pine|reeds|crop|snowdrift|treasure|campfire|statue|dummy/.test(id); R3.curV = v || 0; fn(b, new Cam(organic ? 0.9 + (v || 0) * 0.7 + (rot || 0) * 1.5708 : -0.7854 + (rot || 0) * 1.5708, 1), COY.RNG(COY.hashStr(k))); c = pcache[k] = R3.toCanvas(b); if (R3.slow !== undefined) R3.slow -= R3.now() - t0; return c;
  };
  /* a small prop seen close: the same model through a camera z times nearer */
  var zcache = {}; R3.propClose = function (id, z) { var k = id + '@' + z, c = zcache[k]; if (c !== undefined) return c; var fn = PROPS[id]; if (!fn) return (zcache[k] = null); var b = new Buf(230, 230, 115, 172); R3.curV = 0; fn(b, new Cam(-0.7854, z), COY.RNG(COY.hashStr(k))); return (zcache[k] = R3.toCanvas(b)); };
  R3.propFn = function (id) { return PROPS[id]; };
  R3.PROP_IDS = Object.keys(PROPS);
  R3.PROP_SOLID = { barrel: 1, crate: 1, cask: 1, pillar: 1, column: 1, statue: 1, dummy: 1, table: 1, shelf: 1, bookshelf: 1, bed: 1, rack: 1, maiden: 1, stalagmite: 1, crystal: 1, rock: 1, tree: 1, pine: 1, tent: 1, stall: 1, well: 1, cage: 1, anvil: 1, forge: 1, weaponrack: 1, vat: 1, terminal: 1, cart: 1, scaffold: 1, throne: 1, torch: 1, lamp: 1, fence: 1, grave: 1 };
  R3.PROP_LIGHT = { torch: [255, 150, 60, 6], lamp: [255, 220, 150, 7], vat: [120, 240, 160, 3], terminal: [80, 255, 130, 2.5], crystal: [120, 220, 255, 3.5], mushroom: [140, 255, 170, 2], forge: [255, 140, 50, 6], campfire: [255, 150, 60, 6] };

  // ------------------------------------------------------------------ surfaces: floors are lit height-fields, walls are lit blocks
  var TW = R3.TW = 64, TH = R3.TH = 32, WH = R3.WH = 84;   // device pixels
  var SURF = { // height(u,v in 0..1 tile space, seed) -> 0..1, and a colour jitter
    flag: function (u, v, s) { var gx = u * 2, gy = v * 2, fx = gx % 1, fy = gy % 1, e = Math.min(fx, 1 - fx, fy, 1 - fy); return Math.min(1, e * 9) * 0.8 + COY.noise2(u * 9, v * 9, s) * 0.2; },
    cobble: function (u, v, s) { var gx = u * 4 + (Math.floor(v * 4) % 2) * 0.5, gy = v * 4, dx = (gx % 1) - 0.5, dy = (gy % 1) - 0.5; return Math.max(0, 1 - (dx * dx + dy * dy) * 4.5) * 0.9 + COY.noise2(u * 14, v * 14, s) * 0.1; },
    plank: function (u, v, s) { var f = (u * 4) % 1, e = Math.min(f, 1 - f); return Math.min(1, e * 12) * 0.7 + COY.noise2(u * 3, v * 22, s) * 0.3; },
    plate: function (u, v, s) { u = ((u % 1) + 1) % 1; v = ((v % 1) + 1) % 1; var e = Math.min(u, 1 - u, v, 1 - v), r = Math.min(Math.hypot(u - 0.15, v - 0.15), Math.hypot(u - 0.85, v - 0.15), Math.hypot(u - 0.15, v - 0.85), Math.hypot(u - 0.85, v - 0.85)); return Math.min(1, e * 14) * 0.8 + (r < 0.05 ? 0.2 : 0); },
    rough: function (u, v, s) { return COY.fbm(u * 3, v * 3, s, 4); },
    brick: function (u, v, s) { var row = Math.floor(v * 6), gx = u * 3 + (row % 2) * 0.5, fx = gx % 1, fy = (v * 6) % 1, e = Math.min(fx, 1 - fx) * 0.33, e2 = Math.min(fy, 1 - fy) * 0.17; return Math.min(1, Math.min(e, e2) * 22) * 0.75 + COY.noise2(Math.floor(gx) * 7.3 + row * 3.1, row * 1.7, s) * 0.25 + COY.noise2(u * 40, v * 40, s) * 0.06; },
    soft: function (u, v, s) { return COY.fbm(u * 5, v * 5, s, 3) * 0.6 + COY.noise2(u * 26, v * 26, s) * 0.4; },
    carpet: function (u, v, s) { var u0 = u, v0 = v; u = ((u % 1) + 1) % 1; v = ((v % 1) + 1) % 1; var e = Math.min(u, 1 - u, v, 1 - v); return (e < 0.08 ? 0.3 : 0.6) + COY.noise2(u0 * 30, v0 * 30, s) * 0.12; },
    wave: function (u, v, s) { return 0.5 + Math.sin((u + v) * 12 + COY.noise2(u * 4, v * 4, s) * 6) * 0.25; }
  };
  R3.GROUND = { flag: ['flag', [92, 90, 102], 0.9], cobble: ['cobble', [110, 106, 104], 1.0], plank: ['plank', [116, 84, 52], 0.7], plate: ['plate', [84, 98, 114], 0.6, 0.5], cave: ['rough', [78, 72, 82], 1.1], dirt: ['rough', [100, 78, 54], 0.9], grass: ['soft', [66, 108, 52], 0.8], drygrass: ['soft', [128, 118, 66], 0.8], sand: ['soft', [176, 156, 106], 0.5], snow: ['soft', [222, 228, 238], 0.35, 0.3], mud: ['rough', [76, 62, 48], 0.8, 0.3], carpet: ['carpet', [128, 26, 36], 0.5], crop: ['plank', [108, 110, 50], 0.9], water: ['wave', [30, 70, 118], 0.5, 0.8], ice: ['soft', [160, 198, 222], 0.2, 0.7], moss: ['soft', [58, 88, 62], 0.9], marble: ['flag', [168, 164, 170], 0.5, 0.3], sludge: ['wave', [80, 170, 46], 0.5, 0.6] };
  R3.GIDS = Object.keys(R3.GROUND);
  R3.SURF = SURF;   /* v0.42: a later module may add a kind of surface, and a ground that uses it (R3.GROUND.x = [...]; R3.GIDS.push('x')) */
  function surfPix(kind, col, rough, spec, u, v, seed, lit) { // lit height-field colour at (u,v)
    var fn = SURF[kind], e = 0.012, h = fn(u, v, seed), hx = fn(u + e, v, seed) - h, hy = fn(u, v + e, seed) - h, k = rough * 0.9 / e * 0.012, nx = -hx * k * 60, ny = -hy * k * 60, nl = Math.sqrt(nx * nx + ny * ny + 1);
    var df = Math.max(0, (nx * -0.5 + ny * -0.45 + 0.75) / nl), l = (0.42 + df * 0.75) * (0.78 + h * 0.3) * lit, sp2 = spec ? Math.pow(Math.max(0, (nx * -0.3 + ny * -0.3 + 0.9) / nl), 16) * spec * 90 : 0, g = 1 + (COY.hash2((u * 64) | 0, (v * 64) | 0, seed) - 0.5) * 0.08;
    return [col[0] * l * g + sp2, col[1] * l * g + sp2, col[2] * l * (g + 0.02) + sp2];
  }
  R3.tileTex = function (gid, col, variant, seed) { // a floor diamond, TW x TH
    var def = R3.GROUND[gid], c = G.mk(TW, TH), x = c.getContext('2d'), img = x.createImageData(TW, TH), d = img.data, s = seed + variant * 17;
    for (var py = 0; py < TH; py++) for (var pxx = 0; pxx < TW; pxx++) { var a = (pxx - TW / 2 + 0.5) / (TW / 2), b = (py + 0.5) / (TH / 2) - 1, u = (a + b + 1) / 2, v = (b - a + 1) / 2; if (u < -0.02 || v < -0.02 || u > 1.02 || v > 1.02) continue; var p = surfPix(def[0], col, def[2], def[3], COY.clamp(u, 0, 1) + variant * 3.3, COY.clamp(v, 0, 1) + variant * 1.7, s, 1), j = (py * TW + pxx) * 4; d[j] = p[0]; d[j + 1] = p[1]; d[j + 2] = p[2]; d[j + 3] = 255; }
    x.putImageData(img, 0, 0); return c;
  };
  R3.wallTex = function (kind, col, variant, seed, h) { // a wall block: top diamond raised by h, with its two near faces
    h = h || WH; var c = G.mk(TW, TH + h), x = c.getContext('2d'), img = x.createImageData(TW, TH + h), d = img.data, s = seed + variant * 31, sk = kind === 'rough' ? 'rough' : kind === 'plank' ? 'plank' : kind === 'plate' ? 'plate' : kind === 'soft' ? 'soft' : 'cobble';
    for (var py = 0; py < TH + h; py++) for (var pxx = 0; pxx < TW; pxx++) {
      var a = (pxx - TW / 2 + 0.5) / (TW / 2), b = (py + 0.5) / (TH / 2) - 1, u = (a + b + 1) / 2, v = (b - a + 1) / 2, j = (py * TW + pxx) * 4, p = null;
      if (u >= 0 && v >= 0 && u <= 1 && v <= 1) p = surfPix(sk === 'cobble' ? 'flag' : sk, col, 0.55, 0, u, v, s, 1.18);
      else { var edge = TH / 2 + (TH / 2) * (1 - Math.abs(a)), dy = py - edge; if (dy >= 0 && dy <= h && py >= TH / 2) { var left = a < 0, fu = Math.abs(a), fv = dy / h; p = surfPix(sk === 'cobble' ? 'brick' : sk, col, 1.3, 0, fu * 1.0 + (left ? 0 : 5), fv * (h / 64), s + 3, left ? 0.52 : 0.8); var ao = 1 - Math.max(0, fv - 0.82) * 2.2; p[0] *= ao; p[1] *= ao; p[2] *= ao; if (dy < 1.5) { p[0] *= 1.3; p[1] *= 1.3; p[2] *= 1.3; } } }
      if (p) { d[j] = p[0]; d[j + 1] = p[1]; d[j + 2] = p[2]; d[j + 3] = 255; }
    }
    x.putImageData(img, 0, 0); return c;
  };
})(typeof window !== 'undefined' ? window : globalThis);
