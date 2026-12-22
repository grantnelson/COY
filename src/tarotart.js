/* CRIMES OF YORE — the pictures on the cards (v0.38)
   Each of the twenty-two is drawn after the old deck: who stands where, what they hold, which way they look.
   A picture is a small stage. The figures are the game's own bodies, posed limb by limb and seen from the front
   (R3.human with P.pose); thrones, beasts and pillars are built beside them in the same space, so one thing
   stands properly in front of another. Sky, wings, water and the small signs are painted flat, behind and before.
   The whole is 120 by 184, reduced to few colours; the card on a table is that picture at half size.
     COY.cardArt(n | item)      60 x 92 canvas (what a table or the pack shows)
     COY.cardArtBig(n | item)   120 x 184 canvas (what you see when you look closely)
     COY.cardBack(), COY.cardBackBig()
   Nothing here touches the dice or the world: pictures are made once, when first looked at, and kept. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, g = COY.game, R3 = COY.r3, C = D.CARDS, M = R3.M, I = R3._;
  var W = 120, H = 184, PI = Math.PI, sin = Math.sin, cos = Math.cos, fl = Math.floor, rnd = Math.round, abs = Math.abs;
  var T = COY.tarot = { W: W, H: H, SCENES: [] };
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  T.mix = mixc;

  // ------------------------------------------------------------------ flat paint: a picture as plain numbers, so it is the same picture everywhere
  function Pix(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); this.x0 = 0; this.y0 = 0; this.x1 = w; this.y1 = h; }
  var PP = Pix.prototype;
  PP.clip = function (x0, y0, x1, y1) { this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1; return this; };
  PP.px = function (x, y, c, a) { x = rnd(x); y = rnd(y); if (x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1) return; var i = (y * this.w + x) * 4, d = this.d; if (a === undefined || a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } else { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; } d[i + 3] = 255; };
  PP.rect = function (x, y, w, h, c, a) { x = rnd(x); y = rnd(y); for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.px(x + i, y + j, c, a); };
  PP.ell = function (cx, cy, rx, ry, c, a) { for (var y = fl(cy - ry); y <= cy + ry; y++) for (var x = fl(cx - rx); x <= cx + rx; x++) { var u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) this.px(x, y, c, a); } };
  PP.disc = function (cx, cy, r, c, a) { this.ell(cx, cy, r, r, c, a); };
  PP.ring = function (cx, cy, rx, ry, c, th, a) { th = th || 1; var n = Math.ceil(7 * Math.max(rx, ry)); for (var i = 0; i < n; i++) { var t = i / n * 2 * PI, x = cx + cos(t) * rx, y = cy + sin(t) * ry; if (th <= 1) this.px(x, y, c, a); else this.rect(x - (th - 1) / 2, y - (th - 1) / 2, th, th, c, a); } };
  PP.line = function (x0, y0, x1, y1, c, th, a) { th = th || 1; var n = Math.max(abs(x1 - x0), abs(y1 - y0), 1), o = (th - 1) / 2; n = Math.ceil(n); for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (th <= 1) this.px(x, y, c, a); else this.rect(x - o, y - o, th, th, c, a); } };
  /* any outline, filled */
  PP.poly = function (pts, c, a) { var y0 = 1e9, y1 = -1e9, i, n = pts.length; for (i = 0; i < n; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); } for (var y = Math.max(this.y0, fl(y0)); y <= Math.min(this.y1 - 1, Math.ceil(y1)); y++) { var xs = []; for (i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= y + 0.5 && q[1] > y + 0.5) || (q[1] <= y + 0.5 && p[1] > y + 0.5)) xs.push(p[0] + (y + 0.5 - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.ceil(xs[i] - 0.5); x <= fl(xs[i + 1] - 0.5); x++) this.px(x, y, c, a); } };
  PP.grad = function (y0, y1, c0, c1) { for (var y = y0; y < y1; y++) { var c = mixc(c0, c1, (y - y0) / Math.max(1, y1 - y0 - 1)); for (var x = this.x0; x < this.x1; x++) this.px(x, y, c); } };
  /* a rendered stage laid over the paint; its figures get a dark edge, as inked pictures have */
  PP.blit = function (raw, edge) { var w = this.w, h = this.h, x, y, i; for (y = this.y0; y < this.y1; y++) for (x = this.x0; x < this.x1; x++) { i = (y * w + x) * 4; var al = raw[i + 3]; if (al > 4) this.px(x, y, [raw[i], raw[i + 1], raw[i + 2]], al / 255); if (edge !== 0 && al < 90 && x > 0 && y > 0 && x < w - 1 && y < h - 1 && (raw[i + 7] > 150 || raw[i - 1] > 150 || raw[i + 3 + w * 4] > 150 || raw[i + 3 - w * 4] > 150)) this.px(x, y, [8, 6, 10], edge || 0.6); } };
  T.Pix = Pix;

  // ------------------------------------------------------------------ the stage: X to the right, Y up, Z toward whoever holds the card
  function Scene(o) { o = o || {}; this.sc = o.sc || 1; this.b = new I.Buf(W, H, o.ax === undefined ? 60 : o.ax, o.ay === undefined ? 168 : o.ay); this.k = I.K * this.sc; var p = o.pitch === undefined ? 0.16 : o.pitch, a = o.yaw || 0; this.sp = sin(p); this.cp = cos(p); this.sa = sin(a); this.ca = cos(a); }
  var SP = Scene.prototype;
  /* where a thing stands: x y z, which way it faces (ry: 0 is toward you, more is toward the right), how it is tipped (rx, rz), its size (s),
     and the height it turns about (py). A body's own right hand is on your left when it faces you. raw: a thing given in the stage's own directions. */
  SP.cam = function (t) { t = t || {}; var S = this, s = t.s || 1, ry = t.ry || 0, rx = t.rx || 0, rz = t.rz || 0, cy = cos(ry), sy = sin(ry), cx = cos(rx), sx = sin(rx), cz = cos(rz), sz = sin(rz), tx = t.x || 0, ty = t.y || 0, tz = t.z || 0, py = t.py || 0, mir = t.raw ? 1 : -1;
    return { k: S.k * s, t: function (p) { var X = mir * p[0] * s, Y = (p[1] - py) * s, Z = p[2] * s, u, v;
      u = X * cy + Z * sy; v = -X * sy + Z * cy; X = u; Z = v; u = Y * cx - Z * sx; v = Y * sx + Z * cx; Y = u; Z = v; u = X * cz - Y * sz; v = X * sz + Y * cz; X = u; Y = v;
      X += tx; Y += ty; Z += tz; u = X * S.ca + Z * S.sa; Z = -X * S.sa + Z * S.ca; X = u;
      return [X * S.k, (Z * S.sp - Y * S.cp) * S.k, (Z * S.cp + Y * S.sp) * S.k]; } }; };
  SP.pt = function (t, p) { var q = this.cam(t).t(p); return [(q[0] + this.b.ax) / 2, (q[1] + this.b.ay) / 2]; };   /* where on the card a point of the stage falls */
  SP.human = function (P, t, pose) { R3.rigs.human(this.b, this.cam(t), P, pose || { act: 'idle', f: 0 }); return P.pose ? P.pose.out : null; };
  SP.cap = function (t, a, b, r0, r1, m) { R3.cap(this.b, this.cam(t), a, b, r0, r1 === undefined ? r0 : r1, m); };
  SP.sph = function (t, p, r, m) { R3.sph(this.b, this.cam(t), p, r, m); };
  SP.box = function (t, x0, y0, z0, x1, y1, z1, m) { R3.box(this.b, this.cam(t), x0, y0, z0, x1, y1, z1, m); };
  SP.tri = function (t, a, b, c, m) { R3.tri(this.b, this.cam(t), a, b, c, m); };
  SP.quad = function (t, a, b, c, d, m) { R3.quad(this.b, this.cam(t), a, b, c, d, m); };
  SP.disc = function (t, c, r, m, n) { R3.disc(this.b, this.cam(t), c, r, m, n); };
  SP.raw = function () { return R3.finish(this.b); };
  SP.onto = function (pix, edge) { pix.blit(this.raw(), edge); };
  T.Scene = Scene;

  /* a beast on four legs, built for the pose asked: standing, seated on its haunches (sit), couched (lie); the neck and the muzzle point where told */
  T.beast = function (S, t, o) {
    var c = S.cam(t), b = S.b, cap = R3.cap, sph = R3.sph, col = M(o.col, 0.1, 8, { n: o.n === undefined ? 0.3 : o.n }), dkc = o.dark || mixc(o.col, [0, 0, 0], 0.32), dk = M(dkc, 0.1, 8, { n: 0.3 }), L = o.len, r = o.r, lg = o.leg, lr = o.legR || r * 0.36, lie = o.lie || 0, sit = o.sit || 0, i, k;
    var by = lie ? r * 0.95 : lg + r * 0.85, zr = -L / 2, zf = L / 2, yr = sit ? r * 1.0 : by, yf = sit ? lg + r * 0.9 : by;
    cap(b, c, [0, yr, zr], [0, yf, zf], r * (o.rump || 1), r * (o.chest || 1.05), col);
    for (i = 0; i < 4; i++) { var sx = i < 2 ? -1 : 1, fr = i % 2, hp = [sx * r * 0.55, (fr ? yf : yr) - r * 0.25, fr ? zf - r * 0.2 : zr + r * 0.25];
      if (lie) { if (fr) { cap(b, c, hp, [hp[0], lr, zf + r * 0.3], lr * 1.3, lr * 1.1, col); cap(b, c, [hp[0], lr, zf + r * 0.3], [hp[0], lr * 0.9, zf + lg * 0.85], lr * 1.1, lr * 0.95, col); } else { sph(b, c, [sx * r * 0.75, r * 0.7, zr + r * 0.5], r * 0.72, col); cap(b, c, [sx * r * 0.9, lr, zr + r * 0.3], [sx * r * 0.95, lr * 0.9, zr + r * 1.5], lr * 1.1, lr * 0.9, col); } }
      else if (sit && !fr) { sph(b, c, [sx * r * 0.72, r * 0.75, zr + r * 0.45], r * 0.78, col); cap(b, c, [sx * r * 0.85, lr, zr + r * 0.5], [sx * r * 0.9, lr * 0.9, zr + r * 1.5], lr * 1.1, lr * 0.9, col); }
      else { var lift = o.lift === i ? 1 : 0, sw = o.gait ? o.gait[i] : 0, kn = [hp[0], hp[1] - lg * 0.5 * cos(sw) + lift * lg * 0.18, hp[2] + lg * 0.5 * sin(sw) + lift * lg * 0.32], ft = [kn[0], lift ? lg * 0.42 : lr * 0.9, kn[2] + (lift ? -lg * 0.12 : sin(sw) * lg * 0.4)]; cap(b, c, hp, kn, lr * 1.3, lr, col); cap(b, c, kn, ft, lr, lr * 0.78, o.sock ? M(o.sock, 0.1, 8) : col); if (o.hoof) sph(b, c, [ft[0], ft[1] - lr * 0.1, ft[2] + lr * 0.2], lr * 0.95, M(o.hoof, 0.4, 16)); }
    }
    var na = o.neckA === undefined ? 0.5 : o.neckA, nl = o.neck === undefined ? r : o.neck, nb = [0, yf + r * 0.3, zf - r * 0.1], hd = [0, nb[1] + sin(na) * nl, nb[2] + cos(na) * nl], hr = o.head || r * 0.6, la = o.lookA || 0, hf = [0, sin(la), cos(la)], hu = [0, cos(la), -sin(la)], sn = o.snout === undefined ? hr * 1.2 : o.snout;
    var at = function (f, u, x) { return [x || 0, hd[1] + hf[1] * f + hu[1] * u, hd[2] + hf[2] * f + hu[2] * u]; };
    cap(b, c, nb, hd, r * 0.66, hr * 0.85, col);
    if (o.mane === 'lion') { for (k = 0; k < 10; k++) { var a = k / 10 * 2 * PI; sph(b, c, at(-hr * 0.8, sin(a) * hr * 0.95, cos(a) * hr * 0.95), hr * 0.56, dk); } sph(b, c, [0, nb[1] - r * 0.3, nb[2] + r * 0.1], r * 0.66, dk); cap(b, c, nb, at(-hr * 0.9, 0), r * 0.74, hr * 1.05, dk); }
    if (o.mane === 'horse') for (k = 0; k <= 6; k++) { var mt = k / 6; sph(b, c, [0, nb[1] + (hd[1] - nb[1]) * mt + r * 0.5 * cos(na) + hr * 0.15, nb[2] + (hd[2] - nb[2]) * mt - r * 0.5 * sin(na) - hr * 0.1], r * 0.3 * (1 - mt * 0.4), dk); }
    if (o.headFn) o.headFn(c, hd, hr, at);
    else { sph(b, c, hd, hr, col); if (sn > 0) { cap(b, c, at(hr * 0.35, -hr * 0.15), at(hr * 0.35 + sn, -hr * 0.22), hr * 0.62, hr * 0.4, o.muzzle ? M(o.muzzle, 0.1, 8) : col); sph(b, c, at(hr * 0.42 + sn, -hr * 0.14), hr * 0.17, M([20, 14, 16], 0.5, 20)); if (o.open) { cap(b, c, at(hr * 0.4, -hr * 0.55), at(hr * 0.3 + sn * 0.9, -hr * 0.7), hr * 0.3, hr * 0.2, col); sph(b, c, at(hr * 0.5 + sn * 0.5, -hr * 0.45), hr * 0.24, M([150, 30, 34], 0.3, 10)); } }
      for (var e = -1; e <= 1; e += 2) { sph(b, c, at(hr * 0.72, hr * 0.28, e * hr * 0.46), hr * 0.15, M(o.eye || [30, 22, 18], 0.7, 24, { e: o.eyeGlow ? 0.8 : 0 }));
        if (o.ear === 'point') cap(b, c, at(-hr * 0.1, hr * 0.7, e * hr * 0.5), at(-hr * 0.25, hr * 1.55, e * hr * 0.62), hr * 0.3, 0.012, dk); else if (o.ear === 'flop') cap(b, c, at(-hr * 0.1, hr * 0.6, e * hr * 0.75), at(hr * 0.05, -hr * 0.5, e * hr * 1.0), hr * 0.3, hr * 0.2, dk); else if (o.ear === 'horse') cap(b, c, at(-hr * 0.2, hr * 0.8, e * hr * 0.4), at(-hr * 0.3, hr * 1.6, e * hr * 0.46), hr * 0.2, 0.012, col); else if (o.ear) sph(b, c, at(-hr * 0.15, hr * 0.8, e * hr * 0.7), hr * 0.3, col);
        if (o.horn) { var h1 = at(0, hr * 0.85, e * hr * 0.5), h2 = at(-hr * 0.2, hr * 1.5, e * hr * 1.4), h3 = at(hr * 0.3, hr * 2.1, e * hr * 1.6); cap(b, c, h1, h2, hr * 0.24, hr * 0.17, M(o.horn, 0.3, 14)); cap(b, c, h2, h3, hr * 0.17, 0.01, M(o.horn, 0.3, 14)); } } }
    var tb = [0, yr + r * 0.45, zr - r * 0.75];
    if (o.tail === 'horse') { cap(b, c, tb, [0, yr + r * 0.2, zr - r * 1.3], r * 0.2, r * 0.26, dk); cap(b, c, [0, yr + r * 0.2, zr - r * 1.3], [0, Math.max(lr, yr - lg * 0.85), zr - r * 1.5], r * 0.28, r * 0.1, dk); }
    else if (o.tail === 'lion') { var t1 = [0, yr - r * 0.3, zr - r * 1.5], t2 = [0, lr * 1.5, zr - r * 1.1], t3 = [r * 0.6, lr * 1.2, zr - r * 0.2]; cap(b, c, tb, t1, lr * 0.5, lr * 0.4, col); cap(b, c, t1, t2, lr * 0.4, lr * 0.36, col); cap(b, c, t2, t3, lr * 0.36, lr * 0.3, col); sph(b, c, t3, lr * 0.8, dk); }
    else if (o.tail === 'up') { cap(b, c, tb, [0, yr + r * 1.5, zr - r * 1.2], lr * 0.8, lr * 0.3, col); }
    else if (o.tail === 'brush') { cap(b, c, tb, [0, yr - r * 0.6, zr - r * 1.7], r * 0.3, r * 0.42, col); cap(b, c, [0, yr - r * 0.6, zr - r * 1.7], [0, yr - r * 1.3, zr - r * 2.0], r * 0.42, r * 0.1, dk); }
    return { hd: hd, hr: hr, at: at, back: [0, by + r * (o.rump || 1), 0], by: by };
  };

  // ------------------------------------------------------------------ flat things many cards share
  var A = T.art = {};
  A.sky = function (pix, c0, c1, c2) { if (c2) { pix.grad(28, 103, c0, c1); pix.grad(103, 178, c1, c2); } else pix.grad(28, 178, c0, c1); };
  A.star8 = function (pix, x, y, r, c, c2) { for (var k = 0; k < 8; k++) { var a = k * PI / 4, l = k % 2 ? r * 0.62 : r; pix.line(x, y, x + cos(a) * l, y + sin(a) * l, c, r > 7 ? 2 : 1); } pix.disc(x, y, Math.max(1, r * 0.3), c2 || c); };
  A.stars = function (pix, n, seed, c, y1) { for (var i = 0; i < n; i++) pix.px(8 + fl(COY.hash2(i, seed, 3) * 104), 30 + fl(COY.hash2(i, seed, 9) * ((y1 || 100) - 30)), c, 0.5 + 0.5 * COY.hash2(i, seed, 5)); };
  /* a sun or moon with its rays: straight and wavering by turns, as the old cards have them */
  A.rays = function (pix, x, y, r0, r1, n, c, c2, wavy) { for (var k = 0; k < n; k++) { var a = k / n * 2 * PI, odd = k % 2, l = odd ? r1 * 0.82 : r1, px0 = x + cos(a) * r0, py0 = y + sin(a) * r0, st = 8; for (var j = 0; j < st; j++) { var t0 = j / st, t1 = (j + 1) / st, w0 = wavy && odd ? sin(t0 * PI * 2.5) * 1.6 : 0, w1 = wavy && odd ? sin(t1 * PI * 2.5) * 1.6 : 0, th = t0 < 0.5 ? 2 : 1; pix.line(px0 + cos(a) * (l - r0) * t0 - sin(a) * w0, py0 + sin(a) * (l - r0) * t0 + cos(a) * w0, px0 + cos(a) * (l - r0) * t1 - sin(a) * w1, py0 + sin(a) * (l - r0) * t1 + cos(a) * w1, odd ? (c2 || c) : c, th); } } };
  A.hills = function (pix, pts, c, snow, base) { var poly = pts.slice(); poly.push([pts[pts.length - 1][0], base || 178]); poly.push([pts[0][0], base || 178]); pix.poly(poly, c); if (snow) for (var i = 1; i < pts.length - 1; i++) if (pts[i][1] < pts[i - 1][1] && pts[i][1] < pts[i + 1][1]) { var p = pts[i], h = Math.min(pts[i - 1][1], pts[i + 1][1]) - p[1]; pix.poly([[p[0], p[1]], [p[0] - h * 0.32, p[1] + h * 0.42], [p[0] - h * 0.08, p[1] + h * 0.3], [p[0] + h * 0.06, p[1] + h * 0.5], [p[0] + h * 0.2, p[1] + h * 0.28], [p[0] + h * 0.36, p[1] + h * 0.46]], snow); } };
  /* a bank of cloud: lit above, shadowed beneath */
  A.cloud = function (pix, x, y, w, h, c, sh) { var n = Math.max(3, rnd(w / (h * 0.9))), i; for (i = 0; i < n; i++) { var t = n === 1 ? 0.5 : i / (n - 1), cx = x - w / 2 + t * w, r = h * (0.55 + 0.4 * sin(t * PI) + 0.12 * sin(i * 2.4)); pix.disc(cx, y + h * 0.18, r, sh || mixc(c, [20, 20, 40], 0.4)); } for (i = 0; i < n; i++) { var t2 = n === 1 ? 0.5 : i / (n - 1), cx2 = x - w / 2 + t2 * w, r2 = h * (0.5 + 0.4 * sin(t2 * PI) + 0.12 * sin(i * 2.4)); pix.disc(cx2, y - h * 0.08, r2, c); pix.disc(cx2 - r2 * 0.25, y - h * 0.3, r2 * 0.55, mixc(c, [255, 255, 255], 0.35)); } };
  /* a feathered wing on each side of a point between the shoulders */
  A.wings = function (pix, x, y, span, hgt, c1, c2, o) { o = o || {}; var rise = o.rise === undefined ? 0.55 : o.rise, sides = o.side ? [o.side] : [-1, 1]; sides.forEach(function (sg) {
    var wx = x + sg * span * 0.5, wy = y - hgt * rise, i, n = 9, edge = mixc(c2, [0, 0, 0], 0.45);
    for (i = 0; i <= n; i++) { var t = i / n, bx = x + sg * 3 + (wx - x - sg * 3) * t, bY = y + (wy - y) * t - sin(t * PI) * hgt * 0.1, len = hgt * (0.55 + 0.5 * t), ex = bx + sg * len * 0.22, ey = bY + len; pix.line(bx, bY, ex, ey, edge, 4); pix.line(bx, bY, ex, ey - 1, i % 2 ? c2 : c1, 3); }
    for (i = 0; i < 8; i++) { var a = -0.55 + i * 0.27, l2 = hgt * (1.22 - abs(i - 2.5) * 0.07), ex2 = wx + sg * cos(a) * l2 * 0.72, ey2 = wy + sin(a) * l2; pix.line(wx, wy, ex2, ey2, edge, 4); pix.line(wx, wy, ex2, ey2, i % 2 ? c1 : c2, 3); }
    for (i = 0; i <= n; i++) { var t3 = i / n, bx3 = x + sg * 3 + (wx - x - sg * 3) * t3, by3 = y + (wy - y) * t3 - sin(t3 * PI) * hgt * 0.1; pix.disc(bx3, by3 + 2, 3.2, mixc(c1, [255, 255, 255], 0.25)); pix.disc(bx3, by3 + hgt * 0.16, 3, c1); } }); };
  /* a tree: trunk, crown of leaf, and what hangs in it */
  A.tree = function (pix, x, base, h, w, trunk, leaf, fruit) { pix.poly([[x - 3, base], [x - 1.5, base - h * 0.6], [x + 1.5, base - h * 0.6], [x + 3, base]], trunk); pix.line(x, base - h * 0.5, x - w * 0.3, base - h * 0.72, trunk, 2); pix.line(x, base - h * 0.5, x + w * 0.3, base - h * 0.75, trunk, 2); for (var i = 0; i < 9; i++) { var a = i * 2.4, rr = w * (0.25 + 0.2 * COY.hash2(i, 4, rnd(x))), cx = x + cos(a) * w * 0.3, cy = base - h * 0.8 + sin(a) * h * 0.14; pix.disc(cx, cy + 2, rr, mixc(leaf, [0, 0, 0], 0.4)); pix.disc(cx, cy, rr, leaf); pix.disc(cx - rr * 0.3, cy - rr * 0.3, rr * 0.45, mixc(leaf, [255, 255, 200], 0.18)); } if (fruit) for (var k = 0; k < 6; k++) pix.disc(x + cos(k * 1.9) * w * 0.34, base - h * 0.8 + sin(k * 2.7) * h * 0.13, 1.6, fruit); };
  A.flame = function (pix, x, y, h, w) { pix.poly([[x - w, y], [x - w * 0.6, y - h * 0.5], [x - w * 0.15, y - h * 0.4], [x, y - h], [x + w * 0.35, y - h * 0.5], [x + w * 0.7, y - h * 0.62], [x + w, y]], [214, 78, 24]); pix.poly([[x - w * 0.55, y], [x - w * 0.2, y - h * 0.35], [x, y - h * 0.66], [x + w * 0.35, y - h * 0.3], [x + w * 0.55, y]], [246, 170, 50]); pix.poly([[x - w * 0.22, y], [x, y - h * 0.34], [x + w * 0.22, y]], [255, 236, 150]); };
  /* the drop of fire that falls on the Tower and from the Moon */
  A.yod = function (pix, x, y, c) { pix.rect(x, y, 2, 2, c); pix.px(x + 1, y - 1, c); pix.px(x, y + 2, c); };
  A.glow = function (pix, x, y, r, c, a) { for (var k = 4; k >= 1; k--) pix.disc(x, y, r * k / 4, c, (a || 0.5) / k * 0.6); };
  A.halo = function (pix, x, y, r, c) { A.glow(pix, x, y, r * 1.5, c, 0.4); pix.disc(x, y, r, c, 0.75); pix.ring(x, y, r, r, mixc(c, [255, 255, 255], 0.5), 1); };
  A.water = function (pix, y0, y1, c0, c1, seed) { pix.grad(y0, y1, c0, c1); for (var i = 0; i < (y1 - y0) * 1.6; i++) { var y = y0 + 1 + fl(COY.hash2(i, seed || 1, 2) * (y1 - y0 - 1)), x = 6 + fl(COY.hash2(i, seed || 1, 6) * 100), l = 3 + fl(COY.hash2(i, seed || 1, 8) * 7); pix.line(x, y, x + l, y, mixc(c1, [255, 255, 255], 0.3), 1, 0.5); } };
  A.grass = function (pix, y, c, seed, n) { for (var i = 0; i < (n || 40); i++) { var x = 6 + fl(COY.hash2(i, seed, 1) * 108), yy = y + fl(COY.hash2(i, seed, 2) * (178 - y)); pix.line(x, yy, x + (i % 3) - 1, yy - 2 - (i % 3), c, 1, 0.8); } };
  A.lemn = function (pix, x, y, c) { pix.ring(x - 4, y, 4, 2.4, c, 1); pix.ring(x + 4, y, 4, 2.4, c, 1); pix.px(x, y, c); };   /* the figure of eight lying on its side */
  A.rose = function (pix, x, y, c) { pix.disc(x, y, 2, c); pix.px(x, y, mixc(c, [0, 0, 0], 0.45)); pix.px(x - 1, y - 1, mixc(c, [255, 255, 255], 0.3)); };
  A.lily = function (pix, x, y) { pix.line(x, y, x, y + 4, [70, 110, 60]); pix.rect(x - 1, y - 2, 3, 2, [236, 232, 220]); pix.px(x, y - 3, [236, 232, 220]); pix.px(x, y - 1, [220, 180, 60]); };

  // ------------------------------------------------------------------ the card around the picture
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var GLY = { I: ['1', '1', '1', '1', '1'], V: ['101', '101', '101', '101', '010'], X: ['101', '101', '010', '101', '101'], '0': ['111', '101', '101', '101', '111'] };
  var DARK = [12, 10, 14], GOLDL = [138, 106, 42], GILT = [240, 208, 96], PARCH = [232, 208, 144];
  function numeral(pix, n) { var s = ROMAN[n], w = 0, i, r, q; for (i = 0; i < s.length; i++) w += (GLY[s.charAt(i)][0].length + 1) * 2; var x0 = rnd(W / 2 - (w - 2) / 2); pix.rect(x0 - 6, 8, w + 10, 18, DARK); pix.rect(x0 - 6, 24, w + 10, 2, [106, 80, 32]); for (i = 0; i < s.length; i++) { var gl = GLY[s.charAt(i)]; for (r = 0; r < 5; r++) for (q = 0; q < gl[r].length; q++) if (gl[r].charAt(q) === '1') pix.rect(x0 + q * 2, 12 + r * 2, 2, 2, PARCH); x0 += (gl[0].length + 1) * 2; } }
  function border(pix, it) { var pre = it && it.pre, gold = pre === 'gilded' ? GILT : GOLDL, edge = pre === 'faded' ? [58, 54, 50] : [10, 8, 8];
    pix.rect(0, 0, W, 4, edge); pix.rect(0, H - 4, W, 4, edge); pix.rect(0, 0, 4, H, edge); pix.rect(W - 4, 0, 4, H, edge); pix.rect(4, 4, W - 8, 2, gold); pix.rect(4, H - 6, W - 8, 2, gold); pix.rect(4, 4, 2, H - 8, gold); pix.rect(W - 6, 4, 2, H - 8, gold);
    pix.rect(6, 26, W - 12, 1, mixc(gold, [0, 0, 0], 0.35)); [[7, 7], [W - 10, 7], [7, H - 10], [W - 10, H - 10]].forEach(function (q) { pix.rect(q[0], q[1], 3, 3, mixc(gold, [255, 255, 255], 0.25)); });
    if (pre === 'gilded') { pix.rect(8, 8, W - 16, 1, [160, 120, 32]); pix.rect(8, H - 9, W - 16, 1, [160, 120, 32]); pix.rect(8, 8, 1, H - 16, [160, 120, 32]); pix.rect(W - 9, 8, 1, H - 16, [160, 120, 32]); }
    if (pre === 'marked') { pix.poly([[W - 20, 6], [W - 6, 6], [W - 6, 20]], [10, 8, 8]); pix.line(W - 17, 8, W - 8, 17, PARCH, 1); }
    if (pre === 'crowned') { pix.rect(52, H - 20, 16, 6, GILT); pix.rect(52, H - 24, 4, 4, GILT); pix.rect(58, H - 26, 4, 6, GILT); pix.rect(64, H - 24, 4, 4, GILT); pix.rect(59, H - 18, 2, 2, [176, 30, 40]); }
    if (pre === 'bloodied') { pix.disc(24, 140, 8, [106, 12, 16], 0.9); pix.disc(32, 152, 6, [122, 16, 20], 0.9); pix.disc(88, 44, 6, [106, 12, 16], 0.9); pix.rect(26, 146, 3, 20, [106, 12, 16], 0.9); pix.rect(91, 48, 2, 13, [106, 12, 16], 0.9); pix.disc(22, 137, 2, [150, 30, 30], 0.8); }
    if (it && it.suf) { var bad = C.suf[it.suf].bad; pix.disc(W - 18, H - 18, 6, bad ? [20, 16, 20] : [160, 32, 40]); pix.ring(W - 18, H - 18, 6, 6, bad ? [74, 68, 80] : [224, 96, 96], 1); pix.rect(W - 20, H - 20, 3, 3, bad ? [74, 68, 80] : [240, 150, 150]); } }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* few colours, a darkening toward the edges, and what a card's condition does to it */
  function reduce(pix, it) { var d = pix.d, pre = it && it.pre, x, y; for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var i = (y * W + x) * 4, r = d[i], gq = d[i + 1], b = d[i + 2], inner = x > 5 && x < W - 6 && y > 27 && y < H - 6;
      if (inner) { var dth = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.9, vg = 1 - 0.3 * Math.pow(Math.hypot((x - 60) / 60, (y - 103) / 92), 2.2); r = rnd((r + dth) / 17) * 17 * vg; gq = rnd((gq + dth) / 17) * 17 * vg; b = rnd((b + dth) / 17) * 17 * vg; }
      if (pre === 'faded') { var l = (r + gq + b) / 3; r = r * 0.4 + l * 0.6 + 18; gq = gq * 0.4 + l * 0.6 + 14; b = b * 0.4 + l * 0.6 + 8; } if (pre === 'veiled' && inner) { r = r * 0.45 + 14; gq = gq * 0.45 + 12; b = b * 0.5 + 22; }
      d[i] = r; d[i + 1] = gq; d[i + 2] = b; d[i + 3] = 255; } }
  function turned(pix) { var d = pix.d, x, y, k; for (y = 28; y < 103; y++) for (x = 6; x < 114; x++) { var i = (y * W + x) * 4, j = ((205 - y) * W + (119 - x)) * 4; for (k = 0; k < 3; k++) { var t = d[i + k]; d[i + k] = d[j + k]; d[j + k] = t; } } }
  function halve(pix) { var o = new Pix(W / 2, H / 2), d = pix.d, e = o.d; for (var y = 0; y < H / 2; y++) for (var x = 0; x < W / 2; x++) { var j = (y * (W / 2) + x) * 4; for (var k = 0; k < 3; k++) { var i = ((y * 2) * W + x * 2) * 4 + k; e[j + k] = (d[i] + d[i + 4] + d[i + W * 4] + d[i + W * 4 + 4]) / 4; } e[j + 3] = 255; } return o; }
  function canvasOf(pix) { var c = G.mk(pix.w, pix.h); try { var x = c.getContext('2d'), img = x.createImageData(pix.w, pix.h); if (img.data.set) img.data.set(pix.d); x.putImageData(img, 0, 0); } catch (e) { /* nowhere to paint: the numbers are still the picture */ } c.raw = pix.d; return c; }
  /* the numbers of a picture: a card's number, or the card itself for what it carries */
  T.paint = function (n, it) { var pix = new Pix(W, H); pix.rect(0, 0, W, H, DARK); pix.clip(6, 28, 114, 178);
    try { T.SCENES[n](pix); } catch (e) { COY.cardsError = COY.cardsError || e; pix.clip(6, 28, 114, 178); pix.grad(28, 178, [30, 24, 36], [70, 50, 60]); }
    if (it && it.pre === 'reversed') turned(pix); pix.clip(0, 0, W, H); pix.rect(4, 4, W - 8, 23, DARK); numeral(pix, n); border(pix, it); reduce(pix, it); return pix; };
  var big = {}, small = {};
  function keyOf(x) { var it = typeof x === 'number' ? null : x, n = it ? g.cardNo(it) : x; return { it: it, n: n, key: n + '|' + (it ? (it.pre || '') + '|' + (it.suf || '') : '') }; }
  COY.cardArtBig = function (x) { var q = keyOf(x), c = big[q.key]; if (c) return c; var pix = T.paint(q.n, q.it); c = big[q.key] = canvasOf(pix); small[q.key] = canvasOf(halve(pix)); return c; };
  COY.cardArt = function (x) { var q = keyOf(x); if (!small[q.key]) COY.cardArtBig(x); return small[q.key]; };
  COY.cardArtOf = function (it) { return g.isCard(it) ? COY.cardArt(it) : null; };
  function backPix() { var pix = new Pix(W, H), i, j; pix.rect(0, 0, W, H, [10, 8, 8]); pix.rect(4, 4, W - 8, H - 8, [58, 14, 20]); pix.rect(8, 8, W - 16, H - 16, [36, 10, 14]);
    for (j = 0; j < 17; j++) for (i = 0; i < 11; i++) { var px = 14 + i * 9 + (j % 2) * 4.5, py = 15 + j * 9.4; if (px < W - 14 && Math.hypot(px - 60, (py - 92) * 0.8) > 30) { pix.poly([[px, py - 3], [px + 3, py], [px, py + 3], [px - 3, py]], [106, 28, 34]); pix.px(px, py, GOLDL); } }
    pix.ring(60, 92, 26, 26, GOLDL, 2); pix.ring(60, 92, 20, 20, [106, 28, 34], 1); A.rays(pix, 60, 92, 8, 19, 16, GOLDL, [160, 60, 40], true); pix.disc(60, 92, 7, [20, 8, 10]); pix.ring(60, 92, 7, 7, GOLDL, 1); pix.ell(60, 92, 5, 2.6, PARCH); pix.disc(60, 92, 2.2, [20, 8, 10]); pix.px(59, 91, PARCH);
    pix.rect(4, 4, W - 8, 2, GOLDL); pix.rect(4, H - 6, W - 8, 2, GOLDL); pix.rect(4, 4, 2, H - 8, GOLDL); pix.rect(W - 6, 4, 2, H - 8, GOLDL); pix.rect(10, 10, W - 20, 1, [106, 80, 32]); pix.rect(10, H - 11, W - 20, 1, [106, 80, 32]); pix.rect(10, 10, 1, H - 20, [106, 80, 32]); pix.rect(W - 11, 10, 1, H - 20, [106, 80, 32]); return pix; }
  COY.cardBackBig = function () { if (!big.back) { var pix = backPix(); big.back = canvasOf(pix); small.back = canvasOf(halve(pix)); } return big.back; };
  COY.cardBack = function () { COY.cardBackBig(); return small.back; };
  /* a card seen closely: the whole picture, twice the size it lies at */
  g.drawCardBig = function (ctx, it, x, y) { var art = COY.cardArtBig(it), sm = ctx.imageSmoothingEnabled; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 4, y + 5, W, H); ctx.imageSmoothingEnabled = false; try { ctx.drawImage(art, x, y, W, H); } catch (e) { /* no picture */ } ctx.imageSmoothingEnabled = sm; };
})(typeof window !== 'undefined' ? window : globalThis);
