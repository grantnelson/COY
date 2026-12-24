/* CRIMES OF YORE — raster.js: "3D art" on a 2D budget.
   A tiny software rasteriser draws lit, shaded solids (capsules, spheres, boxes) into pixel buffers.
   Articulated rigs are posed from joint angles and rasterised per animation frame, then cached, so
   every creature is a proper jointed figure rather than a stamped mask. R.lookFromCfg() maps EVERY
   character option (crime, sub-crime, knowledge, 10 attributes, 10 negative attributes, gear) to rig parameters. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, R = COY.raster = {};
  var BW = R.BW = 64, BH = R.BH = 64, CX = R.CX = 30, FY = R.FY = 60;

  R.buf = function (w, h) { return { w: w, h: h, d: new Uint8ClampedArray(w * h * 4) }; };
  function q(l) { return l > 1.22 ? 1.34 : l > 0.96 ? 1.0 : l > 0.72 ? 0.78 : 0.56; }   // four-band cel shading
  function put(b, x, y, c, f, a) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= b.w || y >= b.h) return;
    var i = (y * b.w + x) * 4, d = b.d; f = f === undefined ? 1 : f;
    if (a !== undefined && a < 1) { var ia = d[i + 3] / 255, oa = a + ia * (1 - a); if (oa <= 0) return; d[i] = (c[0] * f * a + d[i] * ia * (1 - a)) / oa; d[i + 1] = (c[1] * f * a + d[i + 1] * ia * (1 - a)) / oa; d[i + 2] = (c[2] * f * a + d[i + 2] * ia * (1 - a)) / oa; d[i + 3] = oa * 255; }
    else { d[i] = c[0] * f; d[i + 1] = c[1] * f; d[i + 2] = c[2] * f; d[i + 3] = 255; }
  }
  R.put = put;
  // capsule from (x0,y0) radius r0 to (x1,y1) radius r1, lit from the upper left
  R.caps = function (b, x0, y0, x1, y1, r0, r1, c, a) {
    var mr = Math.max(r0, r1) + 1, minx = Math.floor(Math.min(x0, x1) - mr), maxx = Math.ceil(Math.max(x0, x1) + mr), miny = Math.floor(Math.min(y0, y1) - mr), maxy = Math.ceil(Math.max(y0, y1) + mr);
    var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (var y = miny; y <= maxy; y++) for (var x = minx; x <= maxx; x++) {
      var t = ((x - x0) * dx + (y - y0) * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      var px = x0 + dx * t, py = y0 + dy * t, r = r0 + (r1 - r0) * t, ex = x - px, ey = y - py, d = Math.sqrt(ex * ex + ey * ey);
      if (d > r) continue;
      var l = 1 - (ex / (r || 1)) * 0.34 - (ey / (r || 1)) * 0.46; if (r > 1.6 && d > r - 0.85) l *= 0.74;
      put(b, x, y, c, q(l), a);
    }
  };
  R.ell = function (b, cx, cy, rx, ry, c, a) {
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      var nx = (x - cx) / (rx || 1), ny = (y - cy) / (ry || 1), d = nx * nx + ny * ny; if (d > 1) continue;
      var l = 1 - nx * 0.36 - ny * 0.48; if (d > 0.72 && rx > 1.6) l *= 0.74;
      put(b, x, y, c, q(l), a);
    }
  };
  R.box = function (b, x, y, w, h, c, a) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var f = 1; if (j === 0 || i === 0) f = 1.3; if (j === h - 1 || i === w - 1) f = 0.62; put(b, x + i, y + j, c, f, a); }
  };
  R.flat = function (b, x, y, w, h, c, f, a) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) put(b, x + i, y + j, c, f, a); };
  R.line = function (b, x0, y0, x1, y1, c, f) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
    for (var i = 0; i <= n; i++) put(b, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, f);
  };
  R.outline = function (b, c) {
    var w = b.w, h = b.h, d = b.d, m = new Uint8Array(w * h), x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] < 40) {
      if ((x > 0 && d[(y * w + x - 1) * 4 + 3] > 200) || (x < w - 1 && d[(y * w + x + 1) * 4 + 3] > 200) || (y > 0 && d[((y - 1) * w + x) * 4 + 3] > 200) || (y < h - 1 && d[((y + 1) * w + x) * 4 + 3] > 200)) m[y * w + x] = 1;
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (m[y * w + x]) put(b, x, y, c || [10, 8, 14], 1);
  };
  R.aura = function (b, c, seed, n) {
    var r = COY.RNG(seed), w = b.w, h = b.h, d = b.d;
    for (var i = 0; i < n * 40; i++) { var x = r.int(1, w - 2), y = r.int(1, h - 2); if (d[(y * w + x) * 4 + 3] > 0) continue; if (d[(y * w + x - 1) * 4 + 3] > 200 || d[(y * w + x + 1) * 4 + 3] > 200 || d[((y + 1) * w + x) * 4 + 3] > 200 || d[((y - 1) * w + x) * 4 + 3] > 200) put(b, x, y, c, 1, 0.75); }
  };
  R.toCanvas = function (b) {
    var c = G.mk(b.w, b.h), x = c.getContext('2d'), img = x.createImageData(b.w, b.h);
    if (img.data.set) img.data.set(b.d); x.putImageData(img, 0, 0); return c;
  };
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  R.mix = mix;
  var STEEL = [196, 200, 214], WOOD = [118, 84, 48], GOLD = [236, 196, 70], BONE = [226, 222, 200];

  // ------------------------------------------------------------------ weapons (drawn from the hand along angle a)
  function weapon(b, type, hx, hy, a, glow) {
    var sx = Math.sin(a), cy = -Math.cos(a), L = function (d) { return [hx + sx * d, hy + cy * d]; }, p, p2;
    var blade = glow ? mix(STEEL, glow, 0.55) : STEEL;
    switch (type) {
      case 'gutknife': case 'dagger': p = L(6); R.line(b, hx, hy, p[0], p[1], blade); put(b, hx - cy, hy + sx, WOOD); break;
      case 'shortsword': p = L(9); R.caps(b, hx, hy, p[0], p[1], 0.8, 0.5, blade); put(b, hx - cy * 1.5, hy + sx * 1.5, GOLD); put(b, hx + cy * 1.5, hy - sx * 1.5, GOLD); break;
      case 'longsword': p = L(13); R.caps(b, hx, hy, p[0], p[1], 0.9, 0.5, blade); R.line(b, hx - cy * 2, hy + sx * 2, hx + cy * 2, hy - sx * 2, GOLD); break;
      case 'club': p = L(9); R.caps(b, hx, hy, p[0], p[1], 0.7, 1.7, WOOD); break;
      case 'mace': case 'shockbaton': p = L(9); R.line(b, hx, hy, p[0], p[1], WOOD); R.ell(b, p[0], p[1], 2, 2, type === 'mace' ? STEEL : [120, 200, 255]); break;
      case 'warhammer': p = L(12); R.line(b, hx, hy, p[0], p[1], WOOD); R.box(b, p[0] - 3, p[1] - 2, 6, 4, STEEL); break;
      case 'axe': case 'greataxe': case 'pickaxe': p = L(type === 'greataxe' ? 13 : 10); R.line(b, hx, hy, p[0], p[1], WOOD); p2 = L(type === 'greataxe' ? 11 : 8); R.ell(b, p2[0] - cy * 2, p2[1] + sx * 2, type === 'greataxe' ? 3 : 2.2, type === 'greataxe' ? 3.4 : 2.6, blade); if (type !== 'axe') R.ell(b, p2[0] + cy * 2, p2[1] - sx * 2, 2.4, 2.8, blade); break;
      case 'spear': p = L(15); p2 = L(-5); R.line(b, p2[0], p2[1], p[0], p[1], WOOD); R.caps(b, p[0], p[1], p[0] + sx * 3, p[1] + cy * 3, 1, 0.3, blade); break;
      case 'staff': case 'skullstaff': p = L(15); p2 = L(-6); R.line(b, p2[0], p2[1], p[0], p[1], type === 'staff' ? WOOD : [64, 48, 74]); R.ell(b, p[0], p[1] - 1, 1.8, 1.8, type === 'staff' ? (glow || [255, 170, 60]) : BONE); if (type === 'skullstaff') put(b, p[0], p[1] - 1, [20, 10, 30]); break;
      case 'bow': for (var i = -6; i <= 6; i++) put(b, hx + 2 - Math.abs(i) * 0.3 + (Math.abs(i) < 2 ? 1 : 0), hy + i, WOOD); R.line(b, hx, hy - 6, hx, hy + 6, [220, 220, 210], 0.9); break;
      case 'crossbow': R.line(b, hx, hy, hx + 7, hy, WOOD); R.line(b, hx + 5, hy - 4, hx + 5, hy + 4, STEEL); break;
      case 'sling': R.line(b, hx, hy, hx + 2, hy + 5, [150, 120, 90]); put(b, hx + 2, hy + 6, [120, 120, 120]); break;
      case 'rod': p = L(19); R.line(b, hx, hy, p[0], p[1], [150, 120, 70]); R.line(b, p[0], p[1], p[0] + 2, p[1] + 9, [220, 220, 230], 0.8); break;
      case 'plasmacutter': p = L(9); R.caps(b, hx, hy, p[0], p[1], 1, 1, [90, 96, 110]); p2 = L(13); R.line(b, p[0], p[1], p2[0], p2[1], [255, 120, 60]); break;
      case 'railsling': R.box(b, hx, hy - 1, 9, 3, [80, 90, 110]); put(b, hx + 9, hy, [80, 255, 240]); break;
      case 'torch': p = L(7); R.line(b, hx, hy, p[0], p[1], WOOD); R.ell(b, p[0], p[1] - 2, 1.6, 2.4, [255, 170, 50]); put(b, p[0], p[1] - 3, [255, 240, 160]); break;
      case 'bottle': R.box(b, hx - 1, hy - 4, 3, 5, [70, 120, 70]); put(b, hx, hy - 5, [200, 200, 180]); break;
    }
  }
  var GLYPH = { T: [7, 2, 2, 2, 2], S: [7, 4, 7, 1, 7], B: [6, 5, 6, 5, 6], X: [5, 5, 2, 5, 5], M: [5, 7, 7, 5, 5], I: [7, 2, 2, 2, 7], A: [2, 5, 7, 5, 5] };
  function glyph(b, ch, x, y, c) { var g = GLYPH[ch]; if (!g) return; for (var j = 0; j < 5; j++) for (var i = 0; i < 3; i++) if (g[j] & (4 >> i)) put(b, x + i, y + j, c); }

  // ------------------------------------------------------------------ the humanoid rig
  // pose: { act: idle|walk|attack|cast|climb|hurt|fish|ride, f: 0..1 phase, sneak }
  R.human = function (P, pose) {
    var b = R.buf(BW, BH), H = P.h || 1, bulk = P.bulk || 1, thin = P.thin || 1, act = pose.act || 'idle', f = pose.f || 0, ph = f * 6.2832;
    var skin = P.skin || [214, 170, 130], top = P.top || [120, 104, 80], legsC = P.legs || (P.garb === 'none' ? skin : [90, 78, 60]), hairC = P.hairCol || [60, 44, 30];
    var metal = P.garb === 'plate', armC = metal ? top : (P.garb === 'none' || P.garb === 'rags' && P.bareArms ? skin : top);
    var jx = P.jit ? Math.sin(f * 40 + 1) * P.jit : 0, jy = P.jit ? Math.cos(f * 31) * P.jit : 0;
    var legL = 15 * H * (P.legLen || 1), torsoL = 12 * H, headR = 4.3 * (P.head || 1) * (0.8 + H * 0.2);
    var amp = act === 'walk' ? 1 : act === 'climb' ? 0.7 : 0;
    var lean = (P.stoop || 0) * 0.5 + (pose.sneak ? 0.4 : 0) + (act === 'attack' ? 0.22 * Math.sin(f * 3.14) : 0) + (act === 'hurt' ? -0.3 : 0) + (act === 'walk' ? 0.06 : 0);
    var bob = act === 'walk' ? Math.abs(Math.sin(ph)) * 1.2 : 0;
    var hipX = CX - lean * 3 + jx, hipY = FY - legL + bob * 0.4 + (pose.sneak ? 2 : 0);
    var shX = hipX + Math.sin(lean) * torsoL, shY = hipY - Math.cos(lean) * torsoL + jy;
    var hdX = shX + Math.sin(lean) * (headR + 1) + 0.8, hdY = shY - Math.cos(lean) * (headR + 0.6);
    var bow = P.bow || 0;
    function leg(sign, front) {
      var a = sign * Math.sin(ph) * 0.6 * amp + (front ? bow : -bow) * 0.25, bend = (0.25 + 0.45 * Math.max(0, sign * Math.cos(ph))) * amp + (pose.sneak ? 0.5 : 0);
      if (act === 'ride') { a = 0.9; bend = 1.1; }
      var t = legL * 0.5, kx = hipX + Math.sin(a + (pose.sneak ? 0.4 : 0)) * t, ky = hipY + Math.cos(a) * t, sa = a - bend, fx = kx + Math.sin(sa) * t, fy = ky + Math.cos(sa) * t;
      if (fy > FY) { fy = FY; }
      var lc = front ? legsC : mix(legsC, [0, 0, 0], 0.28);
      R.caps(b, hipX, hipY, kx, ky, 2.2 * bulk * thin, 1.9 * bulk * thin, lc); R.caps(b, kx, ky, fx, fy - 1, 1.8 * bulk * thin, 1.4 * bulk * thin, metal || P.garb === 'none' ? lc : mix(lc, skin, P.garb === 'rags' ? 0.6 : 0));
      R.caps(b, fx, fy - 0.5, fx + 2.6, fy - 0.5, 1.2, 1.1, P.garb === 'none' ? lc : front ? [50, 40, 34] : [36, 30, 26]);
      if (P.shackle && front) { R.flat(b, Math.round(fx) - 2, Math.round(fy) - 4, 4, 1, [150, 150, 160]); put(b, fx - 3, fy - 3, [120, 120, 130]); put(b, fx - 4, fy - 2, [120, 120, 130]); }
      if (P.splint && !front) { R.line(b, kx + 2, ky, fx + 2, fy - 2, [220, 210, 180]); put(b, kx + 1, ky + 2, [240, 240, 230]); put(b, fx + 1, fy - 4, [240, 240, 230]); }
    }
    function armAngles(front) {
      var a, bend;
      if (act === 'attack' && front) { var e = f < 0.45 ? f / 0.45 : 1, s = f < 0.45 ? 0 : (f - 0.45) / 0.55; a = f < 0.45 ? -0.4 - 1.9 * e : -2.3 + 3.5 * Math.min(1, s * 1.6); bend = 0.5; }
      else if (act === 'cast') { a = 1.35 + (front ? 0 : 0.25) + Math.sin(f * 6.28) * 0.08; bend = 0.25; }
      else if (act === 'climb') { a = -2.7 + (front ? 1 : -1) * Math.sin(ph) * 0.4; bend = 0.3; }
      else if (act === 'hurt') { a = -0.9; bend = 0.4; }
      else if (act === 'fish' && front) { a = 1.1; bend = 0.5; }
      else if (act === 'walk') { a = (front ? -1 : 1) * Math.sin(ph) * 0.55; bend = 0.35; if (front && P.weapon) { a = 0.25 + a * 0.3; bend = 0.85; } }
      else { a = front ? (P.weapon ? 0.3 : 0.05) : -0.1; bend = front && P.weapon ? 0.9 : 0.15; }
      return [a, bend];
    }
    function arm(front) {
      var an = armAngles(front), a = an[0], bend = an[1], u = 6 * H * (P.armLen || 1), l = 5.6 * H * (P.armLen || 1), sx = shX + (front ? 0.6 : -0.6), sy = shY + 1.2;
      var ex = sx + Math.sin(a) * u, ey = sy + Math.cos(a) * u, hx = ex + Math.sin(a + bend) * l, hy = ey + Math.cos(a + bend) * l;
      var c = front ? armC : mix(armC, [0, 0, 0], 0.28), sc = front ? skin : mix(skin, [0, 0, 0], 0.25);
      R.caps(b, sx, sy, ex, ey, 1.9 * bulk * thin, 1.6 * bulk * thin, c); R.caps(b, ex, ey, hx, hy, 1.5 * bulk * thin, 1.2 * bulk * thin, metal ? c : (P.garb === 'robe' || P.garb === 'fine' || P.garb === 'armor' ? c : sc));
      R.ell(b, hx, hy, 1.3, 1.3, metal ? c : sc);
      if (P.runes && front) { put(b, (sx + ex) / 2, (sy + ey) / 2, P.runes, 1.2); put(b, (ex + hx) / 2, (ey + hy) / 2, P.runes, 1.2); }
      return [hx, hy, a + bend];
    }
    // ---- back layers
    if (P.wings) { R.caps(b, shX - 1, shY + 2, shX - 13, shY - 10 - Math.sin(ph) * 2, 1.5, 0.6, [60, 14, 20]); R.caps(b, shX - 12, shY - 8, shX - 9, shY + 8, 3, 1, [80, 20, 26]); R.caps(b, shX - 3, shY + 1, shX - 8, shY + 8, 3, 2, [80, 20, 26]); }
    if (P.tail) R.caps(b, hipX - 2, hipY, hipX - 9, hipY + 6 + Math.sin(ph) * 2, 1.2, 0.5, skin);
    if (P.cloak) { var fl = act === 'walk' ? Math.sin(ph) * 1.5 : 0; R.caps(b, shX - 1.5, shY + 1, hipX - 4 - fl, hipY + legL * 0.55, 2.6 * bulk, 4.2 * bulk, P.cloak); }
    if (P.quiver) { R.caps(b, shX - 3, shY, hipX - 5, hipY - 3, 1.6, 1.6, [110, 76, 44]); put(b, shX - 3, shY - 2, [230, 230, 220]); put(b, shX - 4, shY - 3, [230, 230, 220]); }
    var backHand = arm(false);
    if (P.bottle) weapon(b, 'bottle', backHand[0], backHand[1], 0);
    if (!P.wisp) leg(-1, false);
    // ---- torso
    var chest = (P.chest || 1), hipR = 3.3 * bulk * (1 + (P.belly || 0) * 0.3) * (P.hip || 1), shR = 3.5 * bulk * chest * (P.shoulder || 1);
    if (P.wisp) { for (var w = 0; w < 5; w++) R.ell(b, hipX - w * 1.4 + Math.sin(ph + w) * 1.5, hipY + w * 3, Math.max(1, hipR - w * 0.6), 2.2, top, P.ghost ? 0.6 : 1); }
    R.caps(b, hipX, hipY, shX, shY, hipR, shR, P.garb === 'none' ? skin : top, P.ghost ? 0.7 : undefined);
    if (P.belly) R.ell(b, hipX + 1.5 + P.belly * 2.2, hipY - 4.5, 3 + P.belly * 3.2, 3.6 + P.belly * 2.6, P.garb === 'none' ? skin : top);
    if (P.breast) R.ell(b, shX + 2.2, shY + 4, 2.2, 2, P.garb === 'none' ? skin : top);
    if (P.garb === 'rags') { var rr = COY.RNG(P.seed || 5); for (var k = 0; k < 7; k++) put(b, hipX + rr.int(-3, 3), hipY - rr.int(0, 10), top, 0.6); R.flat(b, Math.round(hipX - hipR), Math.round(hipY + 1), Math.round(hipR * 2), 1, top, 0.7); put(b, hipX - 1, hipY + 2, top, 0.7); put(b, hipX + 2, hipY + 3, top, 0.7); }
    if (P.garb === 'armor' || metal) { R.flat(b, Math.round(hipX - hipR + 1), Math.round(hipY - 5), Math.round(hipR * 2 - 1), 1, [255, 255, 255], 1, 0.35); R.ell(b, shX - 0.5, shY + 0.5, 3 * bulk, 2.4 * bulk, mix(top, [255, 255, 255], 0.25)); }
    if (P.garb === 'fur') { var fr = COY.RNG(9); for (var m = 0; m < 12; m++) put(b, hipX + fr.int(-4, 4), hipY - fr.int(0, 11), top, 0.7 + fr() * 0.7); R.ell(b, shX, shY + 1, 4 * bulk, 2, mix(top, [255, 255, 255], 0.3)); }
    if (P.garb === 'fine') { R.line(b, shX + 1, shY + 2, hipX + 2, hipY, GOLD); put(b, shX + 1, shY + 5, GOLD, 1.2); put(b, hipX + 2, hipY - 3, GOLD, 1.2); }
    if (P.pauldron) R.ell(b, shX, shY + 0.5, 3.2 * bulk, 2.6 * bulk, STEEL);
    if (P.sash) R.line(b, shX - 2, shY + 1, hipX + 3, hipY - 1, P.sash, 1.1);
    if (P.brand) glyph(b, P.brand, Math.round((hipX + shX) / 2) - 1, Math.round((hipY + shY) / 2) - 2, [70, 12, 12]);
    if (P.letter) glyph(b, P.letter, Math.round((hipX + shX) / 2) - 1, Math.round((hipY + shY) / 2) - 3, [220, 30, 40]);
    if (P.medal) { put(b, shX + 2, shY + 4, GOLD); put(b, shX + 2, shY + 5, [180, 40, 40]); }
    if (P.pendant) { put(b, shX + 1, shY + 3, GOLD, 0.8); put(b, shX + 2, shY + 5, GOLD, 1.2); if (P.pendant > 1) { put(b, shX + 2, shY + 6, GOLD, 1.2); put(b, shX + 1, shY + 5, GOLD); put(b, shX + 3, shY + 5, GOLD); } }
    if (P.brokenSymbol) { put(b, shX + 2, shY + 5, [120, 120, 120]); put(b, shX + 3, shY + 6, [90, 90, 90]); }
    if (P.belt || P.vials || P.purse || P.charm || P.ledger) R.flat(b, Math.round(hipX - hipR), Math.round(hipY - 1), Math.round(hipR * 2 + 1), 1, [50, 36, 24]);
    if (P.vials) { put(b, hipX + 1, hipY, P.vials, 1.2); put(b, hipX + 3, hipY, P.vials, 1.2); put(b, hipX - 1, hipY, P.vials, 0.9); }
    if (P.purse) R.ell(b, hipX + hipR, hipY + 1.5, 1.6, 2, [150, 110, 50]);
    if (P.ledger) R.box(b, hipX - hipR - 1, hipY - 3, 3, 4, [90, 40, 30]);
    for (var ch = 0; ch < (P.charm || 0); ch++) put(b, hipX - 2 + ch * 2, hipY + 1, [80, 230, 90], 1.2);
    for (var lu = 0; lu < (P.lumps || 0); lu++) R.ell(b, [shX - 3, hdX - 1, hipX + 3][lu % 3], [shY + 4, shY - 1, hipY - 7][lu % 3], 1.6, 1.4, mix(skin, [110, 60, 90], 0.5));
    if (P.robe) { R.caps(b, hipX, hipY, hipX - 0.5, FY - 2, hipR, hipR + 2.2, P.robe); }
    else if (P.garb === 'robe') R.caps(b, hipX, hipY, hipX - 0.5, FY - 2, hipR, hipR + 2.2, top, P.ghost ? 0.7 : undefined);
    if (!P.wisp && !(P.robe || P.garb === 'robe')) leg(1, true); else if (!P.wisp) { R.caps(b, hipX + 1, FY - 1, hipX + 4, FY - 1, 1.1, 1, [50, 40, 34]); }
    if (P.scarf) { R.caps(b, shX - 1, shY, shX + 2, shY + 0.5, 1.6, 1.6, P.scarf); R.caps(b, shX - 2, shY + 1, shX - 5, shY + 6, 1.2, 0.8, P.scarf); }
    if (P.collar) R.flat(b, Math.round(shX - 2), Math.round(shY - P.collar), 2, P.collar + 1, mix(top, [0, 0, 0], 0.4));
    // ---- head
    var hrx = headR * (P.headW || 1), hry = headR * (P.brow || 1);
    if (P.hood) R.ell(b, hdX - 1.2, hdY - 0.6, hrx + 1.8, hry + 1.8, P.cloak || mix(top, [0, 0, 0], 0.35));
    var hs = P.hair === undefined ? 1 : P.hair;
    if (!P.skull && !P.boxHead && !P.hood && hs > 0 && !P.ape) {
      if (hs === 2 || hs === 5) R.caps(b, hdX - hrx * 0.7, hdY - 1, shX - 3, shY + (hs === 2 ? 6 : 3), 2.4, 1.2, hairC);
      R.ell(b, hdX - 1.1, hdY - hry * 0.42, hrx + 0.6, hry * 0.86, hairC);
      if (hs === 3) { var hr = COY.RNG(11); for (var sp = 0; sp < 8; sp++) { var aa = -2.6 + sp * 0.5; R.line(b, hdX - 1, hdY - 1, hdX - 1 + Math.cos(aa) * (hrx + 2 + hr() * 2.5), hdY - 1 + Math.sin(aa) * (hry + 2 + hr() * 2.5), hairC, 0.9 + hr() * 0.4); } }
    }
    if (P.boxHead) { R.box(b, hdX - hrx, hdY - hry, hrx * 2, hry * 2, skin); if (P.eyeGlow) { R.flat(b, Math.round(hdX + 0.5), Math.round(hdY - 1), 3, 2, P.eyeGlow, 1.2); } put(b, hdX - hrx + 1, hdY - hry - 1, STEEL); put(b, hdX - hrx + 1, hdY - hry - 2, [255, 60, 60]); }
    else {
      R.ell(b, hdX + 0.4, hdY + 0.4, hrx, hry, P.skull ? BONE : skin, P.ghost ? 0.75 : undefined);
      if (P.jowl) R.ell(b, hdX + 1, hdY + hry * 0.7, hrx * 0.85, hry * 0.5 + P.jowl, skin);
      if (P.ape) { R.ell(b, hdX + 2.2, hdY + 1.6, 2.6, 2.2, mix(skin, [200, 170, 150], 0.5)); R.ell(b, hdX - 0.5, hdY - 2.5, hrx, 1.6, mix(skin, [0, 0, 0], 0.3)); }
      var ex = Math.round(hdX + hrx * 0.45), ey = Math.round(hdY - 0.6);
      if (P.skull) { R.flat(b, ex - 1, ey - 1, 2, 2, [14, 10, 18]); put(b, ex + 1, ey + 2, [14, 10, 18]); R.flat(b, ex - 2, ey + 3, 4, 1, [14, 10, 18], 1, 0.6); }
      else {
        var eyeC = P.eye || [40, 30, 24];
        if (P.eyeWide) { R.flat(b, ex - 1, ey - 1, 2 + (P.eyeWide > 1 ? 1 : 0), 2, [250, 250, 245]); put(b, ex, ey - (P.eyeWide > 2 ? 1 : 0), eyeC); }
        else { put(b, ex, ey, [245, 245, 240]); put(b, ex + 1, ey, eyeC); }
        if (P.glint) put(b, ex, ey - 1, [255, 255, 255], 1, P.glint);
        if (P.sunken) put(b, ex, ey + 1, mix(skin, [40, 20, 60], 0.6));
        if (P.browShade) R.flat(b, ex - 1, ey - 2, 3, 1, [20, 14, 14], 1, P.browShade);
        if (P.divA) put(b, ex - 2, ey - 3, [255, 240, 150], 1, P.divA);                               // a mark of grace on the brow
        if (P.brnA) put(b, hdX - 1, hdY - hry * 0.2, [255, 255, 255], 1, P.brnA * 0.35);               // the temple: clear or clouded
        put(b, hdX + hrx + 0.6, hdY + 0.8, mix(skin, [0, 0, 0], 0.2));                            // nose
        if (P.rednose) put(b, hdX + hrx + 0.6, hdY + 0.8, [220, 60, 50]);
        var mx = Math.round(hdX + hrx * 0.5), my = Math.round(hdY + hry * 0.56);
        put(b, mx, my, [90, 40, 40]); if (P.grin) { put(b, mx + 1, my, [240, 240, 230]); put(b, mx - 1, my - 1, [90, 40, 40]); }
        if (P.slack) { put(b, mx, my + 1, [60, 20, 24]); put(b, mx + 1, my + 1, [60, 20, 24]); if (P.slack > 1) { put(b, mx + 1, my + 2, [170, 210, 240]); if (P.slack > 2) put(b, mx + 1, my + 3, [170, 210, 240]); } }
        for (var wr = 0; wr < (P.wrinkle || 0); wr++) put(b, ex - 2 + wr, ey + 2 + (wr % 2), mix(skin, [0, 0, 0], 0.3));
        for (var sc = 0; sc < (P.scar || 0); sc++) R.line(b, ex - 2 + sc * 2, ey - 3 + sc, ex - 1 + sc * 2, ey + 2 + sc, [120, 40, 40]);
        if (P.paint) { R.flat(b, ex - 2, ey + 1, 4, 1, P.paint); put(b, ex - 1, ey - 2, P.paint); }
        if (P.brandCheek) { put(b, ex - 1, ey + 2, [110, 20, 20]); put(b, ex, ey + 3, [110, 20, 20]); }
        if (P.runes) { put(b, ex - 2, ey - 2, P.runes, 1.2); put(b, ex - 1, ey + 2, P.runes, 1.2); }
        if (P.bandage) { R.flat(b, Math.round(hdX - hrx + 1), Math.round(hdY - hry * 0.55), Math.round(hrx * 2 - 1), 2, [226, 220, 200]); put(b, hdX - 1, hdY - hry * 0.55 + 1, [170, 40, 40]); }
        if (P.goggles) { R.flat(b, ex - 2, ey - 3, 4, 2, [40, 44, 50]); put(b, ex - 1, ey - 3, [140, 220, 255]); }
        if (P.mask === 'bandana') R.flat(b, Math.round(hdX), Math.round(hdY + 1), Math.round(hrx + 1), Math.round(hry - 1), [150, 30, 30]);
        if (P.mask === 'half') R.flat(b, Math.round(hdX - 1), Math.round(hdY - 2), Math.round(hrx + 2), 3, [24, 22, 28]);
        if (P.mask === 'eyepatch') { R.flat(b, ex - 1, ey - 1, 3, 2, [20, 18, 22]); R.line(b, hdX - hrx, hdY - 2, ex, ey - 1, [20, 18, 22]); }
        if (P.beard && !P.mask) { var bl = P.beard; R.caps(b, hdX + hrx * 0.35, hdY + hry * 0.6, hdX + hrx * 0.3 + (lean * 2), hdY + hry * 0.7 + bl * 2.2, 1.9, 0.9 + bl * 0.2, hairC); }
        if (P.ears) { R.line(b, hdX - 1, hdY, hdX - 5, hdY - 4, skin); put(b, hdX - 3, hdY - 1, skin); }
        if (P.horns) { R.line(b, hdX, hdY - hry, hdX - 2, hdY - hry - 5, BONE); R.line(b, hdX + 2, hdY - hry, hdX + 4, hdY - hry - 4, BONE); }
      }
    }
    var top2 = hdY - hry;
    switch (P.hat) {
      case 'helm': R.ell(b, hdX, hdY - hry * 0.45, hrx + 0.8, hry * 0.8, STEEL); R.flat(b, Math.round(hdX - hrx - 1), Math.round(hdY - 1), Math.round(hrx * 2 + 2), 1, STEEL, 0.7); R.line(b, hdX + hrx - 0.5, hdY - 1, hdX + hrx - 0.5, hdY + 2, STEEL, 0.8); break;
      case 'witch': R.caps(b, hdX - 0.5, top2 + 1, hdX - 4, top2 - 9, 3.2, 0.5, [34, 26, 44]); R.flat(b, Math.round(hdX - hrx - 3), Math.round(top2 + 1), Math.round(hrx * 2 + 6), 1, [34, 26, 44]); put(b, hdX, top2, GOLD); break;
      case 'cap': R.ell(b, hdX - 0.5, top2 + 1.2, hrx + 0.3, 2.2, [150, 120, 90]); R.flat(b, Math.round(hdX - hrx), Math.round(top2 + 2), Math.round(hrx * 2 + 1), 1, [120, 90, 64]); put(b, hdX - hrx - 1, top2 + 4, [120, 90, 64]); break;
      case 'straw': R.ell(b, hdX, top2 + 0.5, hrx, 2.2, [214, 190, 110]); R.flat(b, Math.round(hdX - hrx - 4), Math.round(top2 + 2), Math.round(hrx * 2 + 8), 1, [200, 174, 96]); break;
      case 'feather': R.ell(b, hdX - 0.5, top2 + 1, hrx + 0.4, 2, [50, 60, 90]); R.flat(b, Math.round(hdX - hrx - 1), Math.round(top2 + 2), Math.round(hrx * 2 + 3), 1, [40, 48, 72]); R.line(b, hdX - 2, top2, hdX - 6, top2 - 5, [230, 60, 60]); break;
      case 'crown': R.flat(b, Math.round(hdX - hrx + 1), Math.round(top2), Math.round(hrx * 2 - 1), 2, GOLD); put(b, hdX - hrx + 1, top2 - 1, GOLD, 1.2); put(b, hdX, top2 - 2, GOLD, 1.2); put(b, hdX + hrx - 1, top2 - 1, GOLD, 1.2); put(b, hdX, top2, [220, 40, 60]); break;
    }
    if (P.halo) { for (var ha = 0; ha < 16; ha++) { var an = ha / 16 * 6.2832; put(b, hdX + Math.cos(an) * (hrx + 0.5), top2 - 3 + Math.sin(an) * 1.1, [255, 240, 150], 1, P.halo * 0.8); } }
    // ---- front arm, weapon, shield
    var hand = arm(true), wa = act === 'attack' ? hand[2] + 0.25 : act === 'cast' ? 0.2 : act === 'fish' ? 0.9 : hand[2] - 0.75;
    if (P.weapon) weapon(b, P.weapon, hand[0], hand[1], wa, P.glowWeapon);
    if (act === 'cast') { R.ell(b, hand[0] + 2, hand[1], 2, 2, P.castCol || [200, 220, 255], 0.9); put(b, hand[0] + 2, hand[1], [255, 255, 255]); }
    if (P.shield) R.ell(b, shX + 3.5, (shY + hipY) / 2 + 1, 2.6, 4.6, P.shieldCol || [130, 100, 60]);
    if (P.luckB) put(b, hipX + 2, hipY - 1, [100, 220, 110], P.luckB);            // a clover clasp, brighter with Luck
    if (P.faithB) { put(b, shX + 2, shY + 1, [240, 210, 110], P.faithB); put(b, shX + 1, shY + 2, [240, 210, 110], P.faithB * 0.8); }   // a prayer cord, brighter with Faith
    R.outline(b);
    if (P.glow) R.aura(b, P.glow, 3, 3);
    if (P.wisps) R.aura(b, [200, 220, 255], 7 + ((f * 8) | 0), 2);
    if (P.imbAura) R.aura(b, P.runes || [120, 220, 255], 13 + ((f * 8) | 0), P.imbAura);
    return b;
  };

  // ------------------------------------------------------------------ four (or eight) legs
  R.quad = function (P, pose) {
    var b = R.buf(BW, BH), f = pose.f || 0, ph = f * 6.2832, act = pose.act || 'idle', amp = act === 'walk' ? 1 : 0, c = P.col, dk = mix(c, [0, 0, 0], 0.3);
    var len = P.len, ht = P.ht, legH = ht * 0.95 * (P.legLen || 1), r = ht / 2 + (P.fat ? 1.2 : 0), by = FY - legH - r * 0.7 + Math.abs(Math.sin(ph)) * amp, lunge = act === 'attack' ? Math.sin(f * 3.14) * 4 : 0;
    var x0 = CX - len / 2 + lunge, x1 = CX + len / 2 + lunge, i;
    if (P.tail === 1) R.caps(b, x0, by - 1, x0 - 5, by - 4 + Math.sin(ph) * 2, 1.2, 0.6, c); if (P.tail === 2) { R.line(b, x0, by, x0 - 4, by + 2, dk); R.line(b, x0 - 4, by + 2, x0 - 8, by - 1 + Math.sin(ph) * 2, dk); }
    function leg(x, sign, front) {
      var a = sign * Math.sin(ph) * 0.5 * amp, kx = x + Math.sin(a) * legH * 0.5, ky = by + r * 0.4 + Math.cos(a) * legH * 0.5, fx = kx + Math.sin(a - 0.3 * amp) * legH * 0.5, col = front ? c : dk;
      R.caps(b, x, by + r * 0.3, kx, ky, Math.max(1, ht * 0.2), Math.max(0.9, ht * 0.15), col); R.caps(b, kx, ky, fx, FY - 1, Math.max(0.9, ht * 0.15), Math.max(0.8, ht * 0.12), col);
    }
    if (P.legs === 8) { for (i = 0; i < 4; i++) { var lx = x0 + 2 + i * (len - 4) / 3, s = Math.sin(ph + i * 1.6) * 2 * amp; R.line(b, lx, by, lx - 3 + i * 2 + s, by - r - 3, dk); R.line(b, lx - 3 + i * 2 + s, by - r - 3, lx - 6 + i * 4 + s, FY - 1, dk); } }
    else { leg(x0 + len * 0.14, -1, false); leg(x1 - len * 0.14, 1, false); }
    R.caps(b, x0, by, x1, by - (P.legLen ? 1 : 0), r, r * 0.92, c);
    if (P.armor) R.flat(b, Math.round(CX - 2 + lunge), Math.round(by - r), 5, Math.round(r * 2), [150, 150, 165], 1, 0.9);
    if (P.mane) R.ell(b, x1 - 1, by - r * 0.7, r * 0.8, r * 0.7, dk);
    if (P.legs === 8) { for (i = 0; i < 4; i++) { var lx2 = x0 + 2 + i * (len - 4) / 3, s2 = Math.sin(ph + i * 1.6 + 3) * 2 * amp; R.line(b, lx2, by + 1, lx2 - 2 + i * 2 + s2, by - r - 1, c); R.line(b, lx2 - 2 + i * 2 + s2, by - r - 1, lx2 - 5 + i * 4 + s2, FY - 1, c); } }
    else { leg(x0 + len * 0.2, 1, true); leg(x1 - len * 0.08, -1, true); }
    var hx = x1 + r * 0.7, hy = by - r * (P.legLen ? 1.4 : 0.35), hr = Math.max(2, ht * 0.42);
    if (P.legLen) R.caps(b, x1, by - 1, hx, hy, r * 0.6, hr * 0.7, c);
    R.ell(b, hx, hy, hr, hr * 0.9, c); R.caps(b, hx + hr * 0.5, hy + hr * 0.2, hx + hr * 1.5, hy + hr * 0.35, hr * 0.5, hr * 0.32, c);
    put(b, hx + hr * 1.7, hy + hr * 0.3, [20, 14, 14]); put(b, hx + hr * 0.4, hy - hr * 0.3, P.eyes || [250, 240, 200]); if (P.eyes) { put(b, hx + hr * 0.9, hy - hr * 0.2, P.eyes); put(b, hx - hr * 0.1, hy - hr * 0.5, P.eyes); }
    if (P.ear === 1) put(b, hx - hr * 0.3, hy - hr, dk); if (P.ear === 2) { R.line(b, hx - hr * 0.4, hy - hr * 0.7, hx - hr * 0.7, hy - hr * 1.7, c); R.line(b, hx + hr * 0.1, hy - hr * 0.8, hx, hy - hr * 1.6, dk); }
    if (P.tusk) { put(b, hx + hr * 1.2, hy + hr * 0.8, [250, 250, 240]); put(b, hx + hr * 1.3, hy + hr * 0.5, [250, 250, 240]); }
    if (act === 'attack') { put(b, hx + hr * 1.5, hy + hr * 0.9, [250, 250, 240]); put(b, hx + hr * 1.1, hy + hr * 1.0, [200, 30, 30]); }
    if (P.saddle) { R.ell(b, CX, by - r, 4, 1.8, [120, 70, 40]); }
    R.outline(b); return b;
  };
  R.blob = function (P, pose) {
    var b = R.buf(BW, BH), f = pose.f || 0, ph = f * 6.2832, act = pose.act || 'idle', s = P.size, wob = Math.sin(ph) * 0.08 * (act === 'walk' ? 1.6 : 0.5), st = act === 'attack' ? Math.sin(f * 3.14) * 0.3 : 0, c = P.col, i;
    var rx = s * (1 + wob + st), ry = s * 0.78 * (1 - wob - st * 0.5), cy = FY - ry, cx = CX + st * 6;
    if (P.box) { R.box(b, cx - s, FY - s * 1.2, s * 2, s * 1.2, c); R.box(b, cx - s, FY - s * 1.2 - 3 - st * 14, s * 2, 4, R.mix(c, [255, 220, 120], 0.2)); for (i = 0; i < 5; i++) put(b, cx - s + 2 + i * 4, FY - s * 1.2 + 1, [250, 250, 240]); R.flat(b, Math.round(cx - s + 1), Math.round(FY - s * 1.2 - st * 10), Math.round(s * 2 - 2), Math.max(1, Math.round(st * 10)), [60, 10, 20]); put(b, cx, FY - s * 0.6, GOLD); }
    else {
      R.ell(b, cx, cy, rx, ry, c); R.ell(b, cx - rx * 0.3, cy - ry * 0.4, rx * 0.5, ry * 0.45, R.mix(c, [255, 255, 255], 0.18));
      if (P.leafy) { var lr = COY.RNG(P.size * 7); for (i = 0; i < 40; i++) put(b, cx + lr.range(-rx, rx), cy + lr.range(-ry, ry) * 0.9, c, 0.7 + lr() * 0.8); }
      if (P.maw) { R.ell(b, cx + rx * 0.3, cy + ry * 0.2, rx * 0.5, ry * (0.25 + st), [40, 8, 16]); for (i = 0; i < 4; i++) put(b, cx + rx * 0.3 - 3 + i * 2, cy + ry * 0.2 - ry * (0.2 + st) + 1, [250, 250, 240]); }
    }
    for (i = 0; i < (P.eyes || 0); i++) { var ex = cx + rx * 0.2 + (i % 3) * 3 - 2, ey = cy - ry * 0.45 - ((i / 3) | 0) * 3 - (P.box ? ry * 0.3 : 0); put(b, ex, ey, [250, 250, 240]); put(b, ex + 1, ey, P.glow ? [255, 40, 40] : [20, 14, 14]); }
    R.outline(b); if (P.glow) R.aura(b, R.mix(c, [255, 255, 255], 0.3), 5, 2); return b;
  };
  R.fly = function (P, pose) {
    var b = R.buf(BW, BH), f = pose.f || 0, ph = f * 6.2832 * 2, s = P.size, c = P.col, cy = FY - 22 + Math.sin(ph * 0.5) * 2, cx = CX + (pose.act === 'attack' ? Math.sin(f * 3.14) * 4 : 0), fl = Math.sin(ph);
    if (P.metal) { R.box(b, cx - s, cy - s * 0.6, s * 2, s * 1.2, c); R.flat(b, Math.round(cx - s - 2), Math.round(cy - s * 0.6 - 2), Math.round(s * 2 + 4) * (fl > 0 ? 1 : 0.5) | 0, 1, [200, 200, 210]); put(b, cx, cy - s * 0.6 - 1, [120, 120, 130]); R.flat(b, Math.round(cx + s - 3), Math.round(cy - 1), 2, 2, P.eye, 1.2); R.line(b, cx - 2, cy + s * 0.6, cx - 3, cy + s * 0.6 + 3, [120, 120, 130]); R.line(b, cx + 2, cy + s * 0.6, cx + 3, cy + s * 0.6 + 3, [120, 120, 130]); }
    else { R.caps(b, cx - 1, cy, cx - s * 2.6, cy - fl * s * 1.6, s * 0.5, 0.5, R.mix(c, [0, 0, 0], 0.3)); R.caps(b, cx + 1, cy, cx + s * 2.6, cy - fl * s * 1.6, s * 0.5, 0.5, R.mix(c, [0, 0, 0], 0.15)); R.ell(b, cx, cy, s * 0.8, s, c); put(b, cx + 1, cy - 1, [255, 60, 40]); put(b, cx - 1, cy - s, c); put(b, cx + 2, cy - s, c); }
    R.outline(b); return b;
  };
  R.worm = function (P, pose) {
    var b = R.buf(BW, BH), f = pose.f || 0, ph = f * 6.2832, s = P.size, c = P.col, n = P.len, lunge = pose.act === 'attack' ? Math.sin(f * 3.14) * 5 : 0, i;
    for (i = 0; i < n; i++) { var t = i / (n - 1), x = CX - n * s * 0.45 + t * n * s * 0.9 + lunge * t, y = FY - s - Math.abs(Math.sin(ph + i * 0.9)) * s * 0.9 - (i === n - 1 ? s * 0.8 : 0), r = s * (0.6 + 0.4 * Math.sin(t * 3.14)) + (i === n - 1 ? 1 : 0); R.ell(b, x, y, r, r, i % 2 ? c : R.mix(c, [255, 255, 255], 0.12)); if (P.fin && i % 2 === 0 && i < n - 1) R.line(b, x, y - r, x - 1, y - r - 3, R.mix(c, [0, 0, 0], 0.3)); if (i === n - 1) { R.ell(b, x + r * 0.6, y + 1, r * 0.5, r * 0.4 + (pose.act === 'attack' ? 1.5 : 0), [40, 8, 16]); put(b, x + r * 0.5, y - r * 0.2, [250, 250, 240]); put(b, x, y - r * 0.5, [255, 220, 60]); } }
    R.outline(b); return b;
  };

  // ------------------------------------------------------------------ models (cached animation frames)
  var FRAMES = { idle: 1, walk: 8, attack: 6, cast: 2, climb: 6, hurt: 1, fish: 1, ride: 1 };
  R.model = function (rig, P) { return { rig: rig, P: P, cache: {} }; };
  R.frame = function (m, act, f, sneak) {
    var n = FRAMES[act] || 1, fi = Math.min(n - 1, Math.floor((f % 1) * n)), key = act + fi + (sneak ? 's' : ''), c = m.cache[key];
    if (!c) { var pose = { act: act, f: n > 1 ? fi / (act === 'walk' || act === 'climb' ? n : n - 1) : 0, sneak: sneak }; c = m.cache[key] = R.toCanvas(R[m.rig](m.P, pose)); }
    return c;
  };
  var foeModels = {};
  R.foeModel = function (id) { return foeModels[id] || (foeModels[id] = R.model(D.FOES[id].rig, D.FOES[id].P)); };

  // ------------------------------------------------------------------ the hero: every option changes the body
  var SKINS = R.SKINS = [[236, 196, 160], [222, 176, 134], [198, 148, 106], [164, 116, 80], [124, 86, 60], [88, 62, 46]];
  var HAIRS = R.HAIRS = [[40, 30, 24], [84, 54, 30], [140, 96, 44], [196, 160, 80], [150, 50, 30], [20, 18, 22]];
  var ARMOR_LOOK = { rags: null, leather: { garb: 'tunic', top: [110, 76, 44] }, robe: { garb: 'robe' }, finecoat: { garb: 'fine', top: [70, 50, 110] }, furs: { garb: 'fur', top: [110, 84, 56] }, chain: { garb: 'armor', top: [150, 154, 166] }, plate: { garb: 'plate', top: [176, 180, 196], legs: [150, 154, 170] }, hazard: { garb: 'tunic', top: [210, 190, 60], legs: [190, 170, 50], goggles: 1 } };
  R.lookFromCfg = function (cfg, eq) {
    var a = cfg.attrs, n = cfg.neg, leaf = D.crimeLeaf(cfg.crime), cat = leaf.cat, sch = D.school(cfg.know), P = {}, k, age = n.age, woman = n.gender === 1;
    var lk = cfg.look || { skin: 1, hair: 1 };
    P.seed = COY.hashStr(cfg.name || 'x');
    // Complexion and hair; Age greys the hair
    P.skin = SKINS[lk.skin % SKINS.length].slice(); var grey = COY.clamp((age - 38) / 34, 0, 1); P.hairCol = mix(HAIRS[lk.hair % HAIRS.length], [226, 226, 230], grey);
    // --- Positive attributes
    P.bulk = 0.74 + a.str * 0.055; P.shoulder = 0.92 + a.str * 0.018;                       // Strength: shoulders and arms
    P.chest = 0.86 + a.end * 0.032;                                                           // Endurance: chest depth
    P.head = 0.93 + a.int * 0.02; P.brow = 0.96 + a.int * 0.012;                             // Intelligence: brow
    P.glint = COY.clamp((a.acu - 3) / 6, 0, 1); P.eye = mix([60, 44, 30], [40, 150, 230], COY.clamp((a.acu - 1) / 9, 0, 1)); // Acuity: eye
    P.legLen = 0.9 + a.spd * 0.022; P.thin = 1.06 - a.spd * 0.016;                           // Speed: legs
    P.charm = a.lck >= 9 ? 3 : a.lck >= 7 ? 2 : a.lck >= 5 ? 1 : 0;                           // Luck: charms
    P.pendant = a.fth >= 8 ? 2 : a.fth >= 5 ? 1 : 0;                                          // Faith: pendant
    if (a.brn <= 3) P.bandage = 1; P.hair = 1; P.headW = 0.94 + a.brn * 0.013;                // Brain Health: skull; bandaged when poor
    P.luckB = 0.45 + a.lck * 0.09; P.faithB = 0.4 + a.fth * 0.1;                                    // (Luck flushes the cheek; Faith brightens the pendant)
    P.halo = a.div >= 6 ? COY.clamp((a.div - 5) / 5, 0.15, 1) : 0; P.eyeDiv = a.div;                            // Divinity: halo
    P.collar = a.itr >= 8 ? 3 : a.itr >= 6 ? 2 : a.itr >= 4 ? 1 : 0; P.browShade = COY.clamp(a.itr / 14, 0.05, 0.75); P.brnA = a.brn / 12; P.divA = a.div / 11; // Intrigue
    // --- Negative attributes
    P.h = age < 20 ? 0.93 : age > 64 ? 0.97 : 1; P.stoop = COY.clamp((age - 48) / 50, 0, 0.6); P.wrinkle = age > 68 ? 3 : age > 54 ? 2 : age > 42 ? 1 : 0; // Age
    if (woman) { P.shoulder *= 0.9; P.hip = 1.14; P.h *= 0.96; P.hair = 2; P.breast = 1; } else { P.hip = 0.98; P.beard = age > 66 ? 3 : age > 46 ? 2 : age > 26 ? 1 : 0; } // Gender
    if (n.insanity) { P.eyeWide = n.insanity; if (n.insanity > 1) P.hair = 3; if (n.insanity > 2) P.grin = 1; }                                             // Insanity
    if (n.bones) { P.thin *= 1 - n.bones * 0.1; if (n.bones > 1) P.splint = 1; if (n.bones > 2) P.bow = 1; }                                                 // Bone Weakness
    if (n.heart) P.skin = mix(P.skin, [140, 150, 180], n.heart * 0.14);                                                                                      // Heart Disease
    if (n.cancer) { P.lumps = n.cancer; P.skin = mix(P.skin, [200, 196, 120], n.cancer * 0.1); if (n.cancer > 1) P.hair = n.cancer > 2 ? 0 : P.hair; }    // Cancerous
    if (n.shaky) P.jit = n.shaky * 0.45;                                                                                                                     // Shaky
    if (n.moronic) { P.slack = n.moronic; P.brow *= 1 - n.moronic * 0.045; }                                                                                 // Moronic
    if (n.imbued) { P.runes = [[120, 220, 255], [200, 120, 255], [255, 120, 220]][n.imbued - 1]; if (n.imbued > 1) P.imbAura = n.imbued - 1; }              // Imbued
    // --- Crime: the brand of the category, the mark of the sub-crime
    P.garb = 'rags'; P.top = mix([126, 110, 84], cat.col, 0.35); P.legs = mix([100, 88, 66], cat.col, 0.2); P.brand = cat.brand;
    for (k in leaf.look) P[k] = leaf.look[k];
    if (leaf.look && leaf.look.garb === 'fine') P.top = mix([70, 60, 90], cat.col, 0.4);
    if (leaf.look && leaf.look.garb === 'fur') P.top = [110, 84, 56];
    // --- Knowledge: the tools of the trade
    for (k in sch.look) if (P[k] === undefined || k === 'weapon') P[k] = sch.look[k];
    // --- what is actually worn and wielded
    if (eq) {
      P.weapon = eq.weapon ? eq.weapon.k : null; if (P.weapon === 'legendrod') P.weapon = 'rod';
      /* v0.46: a torch was drawn only when the weapon hand was empty, and then in the weapon hand. It is held in the off hand, where it is. */ P.offLight = eq.offhand && (eq.offhand.k === 'torch' || eq.offhand.k === 'lantern') ? eq.offhand.k + (eq.offhand.lit ? '' : 'out') : null;
      P.glowWeapon = eq.glow || null; P.robe = null; P.pauldron = 0;
      if (eq.body) { var al = ARMOR_LOOK[eq.body.k]; if (al) { for (k in al) P[k] = al[k]; if (eq.body.k === 'robe') { P.garb = 'robe'; P.top = sch.look.robe || [60, 50, 80]; } } }
      else { P.garb = woman ? 'none' : 'boxers'; P.bare = 1; ['sash', 'medal', 'purse', 'ledger', 'belt', 'vials', 'kilt', 'brokenSymbol', 'collar', 'scarf'].forEach(function (q) { delete P[q]; }); }   // stripped: smallclothes, and nothing that hangs from clothes
      P.hat = eq.head ? ({ helm: 'helm', cap: 'cap', witchhat: 'witch', strawhat: 'straw', featherhat: 'feather' })[eq.head.k] || 'cap' : null;
      P.hood = eq.cloak && eq.cloak.k === 'hoodcloak' ? 1 : 0; P.cloak = null;
      P.feet = eq.feet ? (eq.feet.k === 'ironboots' ? 2 : 1) : 0; P.gloves = eq.hands ? (eq.hands.k === 'gauntlets' ? 2 : 1) : 0; P.amulet = eq.amulet ? 1 + COY.hashStr(eq.amulet.k) % 5 : 0; P.rings = (eq.ring1 ? 1 : 0) + (eq.ring2 ? 2 : 0);
      if (P.quiver) P.quiver = eq.weapon && D.ITEMS[eq.weapon.k] && D.ITEMS[eq.weapon.k].ranged && D.ITEMS[eq.weapon.k].ranged !== 'stone' ? 1 : 0;
      if (eq.cloak) P.cloak = eq.cloak.k === 'furcloak' ? [120, 96, 70] : eq.cloak.k === 'hoodcloak' ? (leaf.look && leaf.look.cloak) || [36, 34, 46] : [44, 40, 56];
      P.shield = eq.offhand && D.ITEMS[eq.offhand.k].slot === 'shield' ? 1 : 0;
    }
    if (P.hood) P.hat = null;
    return P;
  };
})(typeof window !== 'undefined' ? window : globalThis);
