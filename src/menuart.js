/* Crimes of Yore: the hill above the gaol, for the menu.
   Built from the game's own models by the game's own renderer, so the menu is of a piece with what follows it:
   the gaol's towers and curtain wall, a scaffold with a hanged prisoner and the man who hanged him, a gibbet, heads on pikes, a brazier. */
(function (root) {
  'use strict';
  var COY = root.COY, R3 = COY.r3, G = COY.gfx, D = COY.data, I = R3._, K = R3.kit, M = R3.M, W = COY.W, H = COY.H, sin = Math.sin, cos = Math.cos, bx = R3.box, cp = R3.cap, sp = R3.sph;
  var STONE = M([96, 92, 104], 0.1, 8, { n: 0.5 }), DSTONE = M([58, 54, 66], 0.1, 8, { n: 0.5 }), SLATE = M([44, 40, 54], 0.2, 12, { n: 0.3 }), DWOOD = M([62, 44, 32], 0.1, 8, { n: 0.5 }), WOOD = M([104, 74, 46], 0.08, 6, { n: 0.5 }), IRON = M([58, 60, 70], 0.7, 26), BLACK = M([5, 4, 7], 0, 1), ROPE = M([150, 126, 84], 0.05, 4, { n: 0.5 }), DIRT = M([34, 25, 22], 0.04, 4, { n: 0.6 }), GLOW = M([255, 170, 70], 0, 1, { e: 1 }), BLOOD = M([110, 12, 16], 0.6, 24), CROW = M([14, 12, 18], 0.5, 20), BONE = M([226, 218, 190], 0.2, 12), BANNER = M([120, 16, 20], 0.1, 6, { n: 0.4 });
  function hsh(x, y) { var n = sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function courses(rows, per) { return function (a, v, o) { var r = Math.floor(v * rows), u = (a / 6.2832 * per + (r % 2) * 0.5), m = 0.72 + 0.4 * hsh(r, Math.floor(u)); if ((v * rows) % 1 < 0.1 || u % 1 < 0.07) m *= 0.5; o[0] *= m; o[1] *= m; o[2] *= m; if (v < 0.16) { var k = 1 - v / 0.16; o[0] *= 1 - 0.5 * k; o[1] *= 1 - 0.3 * k; o[2] *= 1 - 0.5 * k; } }; }   // stone in courses, damp and green at the foot
  function sub(c, sc, right, up, near) { var raw = c.s !== undefined, ox = raw ? (right + near) / 1.4142 : right, oz = raw ? (right - near) / 1.4142 : near; return { k: c.k * sc, s: c.s, co: c.co, tilt: 0, t: function (p) { return c.t([p[0] * sc + ox, p[1] * sc + up, p[2] * sc + oz]); } }; }   // a camera for a model set down somewhere else in the scene: so far to the right, so far up, so far toward the eye
  function wallRun(b, f, x0, x1, h, z, lit) { var n = Math.round((x1 - x0) / 0.44), i; if (!lit) { for (i = 0; i < n; i++) { var xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n, m = i % 3 === 1 ? DSTONE : STONE; bx(b, f, xa, 0, z - 0.3, xb, h, z + 0.3, m); if (i % 2 === 0) bx(b, f, xa + 0.03, h, z + 0.12, xb - 0.03, h + 0.26, z + 0.3, m); } } else for (i = 2; i < n - 1; i += 5) bx(b, f, x0 + (x1 - x0) * (i + 0.4) / n, h * 0.56, z + 0.3, x0 + (x1 - x0) * (i + 0.6) / n, h * 0.56 + 0.3, z + 0.32, GLOW); }
  function tower(b, f, x, z, r, h, lit, roof) { if (lit) { for (var i = 0; i < 3; i++) { var a = 1.2 + i * 0.5, y = h * (0.42 + i * 0.17); bx(b, f, x + cos(a) * r - 0.05, y, z + sin(a) * r - 0.02, x + cos(a) * r + 0.05, y + 0.26, z + sin(a) * r + 0.04, GLOW); } return; }
    K.lathe(b, f, x, z, [[0, r * 1.12], [0.5, r * 1.02], [h * 0.9, r], [h * 0.92, r * 1.16], [h, r * 1.16], [h, r * 0.9]], STONE, courses(Math.round(h * 3.2), 9), { seg: 18 });
    for (var k = 0; k < 8; k++) { var ca = k / 8 * 6.2832; bx(b, f, x + cos(ca) * r * 1.08 - 0.09, h, z + sin(ca) * r * 1.08 - 0.09, x + cos(ca) * r * 1.08 + 0.09, h + 0.24, z + sin(ca) * r * 1.08 + 0.09, DSTONE); }
    if (roof) K.lathe(b, f, x, z, [[h + 0.05, r * 1.0], [h + 0.2, r * 1.05], [h + roof, 0.02]], SLATE, function (a, v, o) { var m = 0.7 + 0.5 * hsh(Math.floor(a * 6), Math.floor(v * 9)); o[0] *= m; o[1] *= m; o[2] *= m; }, { seg: 14 }); }
  // the gaol: a curtain wall, four towers, a gatehouse with its teeth down, and the keep behind
  function keep(lit) { return function (b, c) { var f = K.face(c, 0.42), i;
    if (!lit) { bx(b, f, -1.7, 0, -3.2, 1.7, 4.3, -1.4, DSTONE); for (i = 0; i < 6; i++) bx(b, f, -1.7 + i * 0.6, 4.3, -1.6, -1.4 + i * 0.6, 4.6, -1.4, DSTONE); }
    else { for (i = 0; i < 4; i++) bx(b, f, -1.2 + i * 0.75, 3.7, -1.4, -1.08 + i * 0.75, 4.04, -1.38, GLOW); }
    wallRun(b, f, -7.4, -1.2, 2.5, 0, lit); wallRun(b, f, 1.2, 7.4, 2.5, 0, lit);
    tower(b, f, -6.6, 0.1, 0.9, 4.3, lit, 1.5); tower(b, f, -3.2, 0.1, 0.72, 3.5, lit, 0); tower(b, f, 3.2, 0.1, 0.72, 3.5, lit, 0); tower(b, f, 6.6, 0.1, 0.9, 3.9, lit, 1.3);
    if (!lit) { bx(b, f, -1.25, 0, -0.5, 1.25, 3.5, 0.5, STONE); for (i = 0; i < 5; i++) bx(b, f, -1.25 + i * 0.56, 3.5, 0.3, -0.99 + i * 0.56, 3.78, 0.5, DSTONE); bx(b, f, -0.62, 0, 0.5, 0.62, 2.0, 0.52, BLACK); for (i = 0; i < 6; i++) cp(b, f, [-0.52 + i * 0.21, 0, 0.54], [-0.52 + i * 0.21, 1.6, 0.54], 0.022, 0.022, IRON); for (i = 0; i < 3; i++) cp(b, f, [-0.6, 0.4 + i * 0.5, 0.54], [0.6, 0.4 + i * 0.5, 0.54], 0.02, 0.02, IRON); bx(b, f, -0.5, 2.3, 0.5, 0.5, 3.2, 0.53, BANNER); sp(b, f, [0, 2.86, 0.56], 0.16, BONE); }
    else { bx(b, f, -0.95, 2.5, 0.5, -0.8, 2.84, 0.52, GLOW); bx(b, f, 0.8, 2.5, 0.5, 0.95, 2.84, 0.52, GLOW); } }; }
  // the scaffold: planks on trestles, the post and the beam, the rope, a crow who has eaten
  function scaffold(b, c) { var f = K.face(c, 0.3), i;
    K.mound(b, f, [0, 0, 0], 1.7, 0.22, 1.2, DIRT, null, 3);
    for (i = 0; i < 4; i++) { var px = [-1.0, 1.0, -1.0, 1.0][i], pz = [-0.56, -0.56, 0.56, 0.56][i]; cp(b, f, [px, 0.1, pz], [px, 0.82, pz], 0.07, 0.06, DWOOD); } cp(b, f, [-1.0, 0.2, 0.56], [1.0, 0.7, 0.56], 0.03, 0.03, DWOOD); cp(b, f, [1.0, 0.2, 0.56], [-1.0, 0.7, 0.56], 0.03, 0.03, DWOOD);
    for (i = 0; i < 7; i++) bx(b, f, -1.14 + i * 0.326, 0.8, -0.68, -1.14 + i * 0.326 + 0.3, 0.88, 0.68, i % 3 === 1 ? WOOD : DWOOD);
    for (i = 0; i < 4; i++) bx(b, f, 1.14 + i * 0.2, 0.62 - i * 0.2, 0.0, 1.34 + i * 0.2, 0.7 - i * 0.2, 0.62, DWOOD);   // the steps up
    K.tube(b, f, [[[-0.78, 0.88, -0.3], 0.075], [[-0.78, 3.95, -0.3], 0.062]], DWOOD, null, { seg: 8 }); K.tube(b, f, [[[-0.86, 3.9, -0.3], 0.058], [[0.52, 3.9, -0.3], 0.05]], DWOOD, null, { seg: 8 }); cp(b, f, [-0.78, 3.1, -0.3], [-0.14, 3.86, -0.3], 0.036, 0.036, DWOOD);
    K.lathe(b, f, 0.3, -0.3, [[3.84, 0.066], [3.9, 0.08], [3.96, 0.066]], ROPE, null, { seg: 8 }); bx(b, f, 0.02, 0.885, -0.56, 0.58, 0.9, -0.04, BLACK);   // the trap, open
    var cx = -0.3, cy = 4.04, cz = -0.3; sp(b, f, [cx, cy, cz], 0.09, CROW); sp(b, f, [cx + 0.09, cy + 0.07, cz], 0.055, CROW); cp(b, f, [cx + 0.13, cy + 0.07, cz], [cx + 0.2, cy + 0.05, cz], 0.016, 0.004, M([60, 56, 50], 0.3, 10)); cp(b, f, [cx - 0.06, cy, cz], [cx - 0.2, cy - 0.03, cz], 0.045, 0.012, CROW);
    bx(b, f, 0.1, 0.88, 0.1, 0.56, 1.16, 0.5, DWOOD); bx(b, f, 0.1, 1.16, 0.1, 0.56, 1.18, 0.5, BLOOD);   // the block, for when the rope is busy
    K.rock(b, f, [-1.5, 0.12, 0.7], 0.16, 0.1, 0.14, DSTONE, 2); K.rock(b, f, [1.6, 0.1, -0.5], 0.16, 0.1, 0.13, DSTONE, 5);
    return f.t([0.3, 3.84, -0.3]); }
  var ANCH = null;
  function hanged(b, c) { var f = K.face(c, 0.3), src = D.FOES.prisoner ? D.FOES.prisoner.P : { garb: 'rags' }, P = {}, k; for (k in src) P[k] = src[k]; P.weapon = null; P.skin = [150, 138, 128]; P.seed = 7; R3.human(b, f, P, { act: 'hang', f: 0 }); cp(b, f, [0.02, 1.52, 0.03], [0.0, 2.25, 0.0], 0.018, 0.018, ROPE); K.lathe(b, f, 0.02, 0.04, [[1.46, 0.07], [1.5, 0.085], [1.54, 0.07]], ROPE, null, { seg: 8 }); }
  // every figure on the hill is one of the game's own creatures, rendered by the same call that makes its sprite, only larger
  function creature(id, act, frame, dir, sc, change) { var src = D.FOES[id].P, P = {}, k; for (k in src) P[k] = src[k]; if (change) for (k in change) P[k] = change[k]; var b = R3.render(R3.model(D.FOES[id].rig || 'human', P, sc), act, frame, dir), c = R3.toCanvas(b); return c; }
  // the far side of the hill: the cage and what is left in it, the fire, and the man who keeps it
  function cageSide(b, c) { var f = K.face(c, 0.2), i, cx = -0.5, cz = -0.2, top = 3.5, cy0 = 1.5, cy1 = 2.75, cr = 0.4;
    K.mound(b, f, [0, 0, 0], 1.6, 0.2, 1.1, DIRT, null, 5);
    K.tube(b, f, [[[cx - 0.9, 0.1, cz], 0.085], [[cx - 0.9, top + 0.2, cz], 0.07]], DWOOD, null, { seg: 8 }); K.tube(b, f, [[[cx - 1.0, top, cz], 0.06], [[cx + 0.25, top, cz], 0.05]], DWOOD, null, { seg: 8 }); cp(b, f, [cx - 0.9, top - 0.7, cz], [cx - 0.3, top - 0.04, cz], 0.036, 0.036, DWOOD);
    for (i = 0; i < 5; i++) cp(b, f, [cx, top - 0.04 - i * 0.12, cz], [cx, top - 0.13 - i * 0.12, cz], 0.022, 0.022, IRON);   // the chain
    K.lathe(b, f, cx, cz, [[cy1, cr], [cy1 + 0.04, cr], [cy1 + 0.42, 0.03]], IRON, function (a, v, o) { return (a / 6.2832 * 10) % 1 < 0.22; }, { seg: 20 });   // the crown of the cage: ten ribs
    var sk = {}, src = D.FOES.skeleton.P, k; for (k in src) sk[k] = src[k]; sk.weapon = null; sk.seed = 5; R3.human(b, sub(f, 0.8, cx, cy0 - 0.02, cz), sk, { act: 'hang', f: 0 });   // the game's own skeleton, with the sword taken off it
    for (i = 0; i < 10; i++) { var a = i / 10 * 6.2832 + 0.2; cp(b, f, [cx + Math.cos(a) * cr, cy0, cz + Math.sin(a) * cr], [cx + Math.cos(a) * cr, cy1, cz + Math.sin(a) * cr], 0.016, 0.016, IRON); }
    for (i = 0; i < 20; i++) { var a0 = i / 20 * 6.2832, a1 = (i + 1) / 20 * 6.2832; [cy0, (cy0 + cy1) / 2, cy1].forEach(function (yy) { cp(b, f, [cx + Math.cos(a0) * cr, yy, cz + Math.sin(a0) * cr], [cx + Math.cos(a1) * cr, yy, cz + Math.sin(a1) * cr], 0.018, 0.018, IRON); }); }
    K.lathe(b, f, cx, cz, [[cy0 - 0.03, 0.02], [cy0 - 0.02, cr], [cy0, cr]], IRON, null, { seg: 14 });
    var bq = cx + 0.1, by = top + 0.11; sp(b, f, [bq, by, cz], 0.09, CROW); sp(b, f, [bq - 0.09, by + 0.07, cz], 0.055, CROW); cp(b, f, [bq - 0.13, by + 0.07, cz], [bq - 0.2, by + 0.05, cz], 0.016, 0.004, M([60, 56, 50], 0.3, 10)); cp(b, f, [bq + 0.06, by, cz], [bq + 0.2, by - 0.03, cz], 0.045, 0.012, CROW);
    K.rock(b, f, [-1.4, 0.1, 0.5], 0.2, 0.12, 0.16, DSTONE, 4); K.rock(b, f, [0.4, 0.08, -0.7], 0.14, 0.09, 0.12, DSTONE, 6);
    var br = R3.propFn('brazier'), cB = sub(c, 1.3, 1.3, 0.08, 0.5); if (br) br(b, cB, COY.RNG(6)); return cB.t([0, 0.72, 0]); }
  function render(fn, w, h, ax, ay, sc, yaw) { var b = new I.Buf(w, h, ax, ay), r = fn(b, new I.Cam(yaw === undefined ? -0.7854 : yaw, sc), COY.RNG(9)), c = R3.toCanvas(b); c.pt = r ? [ax + r[0] / I.SS, ay + r[1] / I.SS] : null; return c; }
  function tinted(c, col, a) { var o = G.mk(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.globalAlpha = a; x.fillRect(0, 0, o.width, o.height); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; o.ax = c.ax; o.ay = c.ay; o.pt = c.pt; return o; }
  var ART = null, FAIL = false;
  function build() { var a = {};
    a.keep = tinted(render(keep(false), 800, 470, 400, 400, 1.02), '#12060a', 0.66); a.lit = render(keep(true), 800, 470, 400, 400, 1.02);
    a.scaf = tinted(render(scaffold, 420, 520, 190, 450, 2.0), '#1a0a0c', 0.36); a.man = tinted(render(hanged, 150, 330, 75, 300, 2.0), '#1a0a0c', 0.26); a.axe = tinted(creature('executioner', 'idle', 0, 3, 1.75), '#1a0a0c', 0.3); a.guard = tinted(creature('jailer', 'idle', 0, 1, 2.0), '#1a0a0c', 0.3);
    a.cage = tinted(render(cageSide, 460, 520, 230, 440, 1.75), '#1a0a0c', 0.3);
    // the ground: earth with a grain to it, drawn once
    var gr = G.mk(W, 220), x = gr.getContext('2d'), i; var gg = x.createLinearGradient(0, 0, 0, 220); gg.addColorStop(0, '#1a0f10'); gg.addColorStop(0.35, '#0c0708'); gg.addColorStop(1, '#020102'); x.fillStyle = gg; x.fillRect(0, 0, W, 220);
    for (i = 0; i < 2600; i++) { var px = hsh(i, 1) * W, py = hsh(i, 2) * 220, l = hsh(i, 3); x.fillStyle = l > 0.6 ? 'rgba(90,56,50,' + (0.05 + 0.1 * (1 - py / 220)).toFixed(3) + ')' : 'rgba(0,0,0,0.25)'; x.fillRect(px, py, 1 + hsh(i, 4) * 3, 1); }
    for (i = 0; i < 70; i++) { var sx = hsh(i, 5) * W, sy = 8 + hsh(i, 6) * 200, sw = 2 + hsh(i, 7) * 5; x.fillStyle = 'rgba(60,54,60,0.5)'; x.beginPath(); x.ellipse(sx, sy, sw, sw * 0.5, 0, 0, 6.2832); x.fill(); x.fillStyle = 'rgba(120,96,96,0.25)'; x.fillRect(sx - sw * 0.6, sy - sw * 0.4, sw, 1); }
    a.ground = gr; return a; }
  function hillPath(ctx) { ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 404); ctx.quadraticCurveTo(110, 372, 250, 398); ctx.quadraticCurveTo(480, 452, 700, 404); ctx.quadraticCurveTo(850, 366, W, 396); ctx.lineTo(W, H); ctx.closePath(); }
  // drawn between the sky and the fog
  G.menuHill = function (ctx, t) {
    if (FAIL) return false; if (!ART) { try { ART = build(); } catch (e) { FAIL = true; COY.menuArtError = e; return false; } }
    var a = ART, i, fl = 0.75 + 0.25 * sin(t * 9.3) * sin(t * 5.1), d = function (c, x, y, al) { if (al !== undefined) ctx.globalAlpha = al; ctx.drawImage(c, Math.round(x - c.ax), Math.round(y - c.ay)); ctx.globalAlpha = 1; };
    // the gaol, far off, with its lamps
    d(a.keep, 480, 398); ctx.globalCompositeOperation = 'lighter'; d(a.lit, 480, 398, 0.62 + 0.16 * sin(t * 2.3)); ctx.globalCompositeOperation = 'source-over';
    var mist = ctx.createLinearGradient(0, 300, 0, 410); mist.addColorStop(0, 'rgba(60,20,22,0)'); mist.addColorStop(1, 'rgba(60,22,24,0.5)'); ctx.fillStyle = mist; ctx.fillRect(0, 300, W, 110);
    // the hill
    ctx.save(); hillPath(ctx); ctx.clip(); ctx.drawImage(a.ground, 0, 366); ctx.restore(); ctx.strokeStyle = 'rgba(150,50,40,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 404); ctx.quadraticCurveTo(110, 372, 250, 398); ctx.quadraticCurveTo(480, 452, 700, 404); ctx.quadraticCurveTo(850, 366, W, 396); ctx.stroke();
    // the scaffold, and what swings from it
    var sx = 142, sy = 452; d(a.scaf, sx, sy); var ax = sx - a.scaf.ax + a.scaf.pt[0], ay = sy - a.scaf.ay + a.scaf.pt[1], sw = sin(t * 0.8) * 0.045 + sin(t * 0.37) * 0.02;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(sw); ctx.drawImage(a.man, -a.man.ax, -(a.man.ay - 2.25 * 45 * 2.0 * 0.866)); ctx.restore();
    d(a.axe, sx + 96, sy - 58);
    // the cage, the heads, the fire
    var cx = 800, cy = 452; d(a.cage, cx, cy); d(a.guard, cx + 46, cy + 10); var bxp = cx - a.cage.ax + a.cage.pt[0], byp = cy - a.cage.ay + a.cage.pt[1];
    ctx.globalCompositeOperation = 'lighter'; var fg = ctx.createRadialGradient(bxp, byp, 2, bxp, byp, 150); fg.addColorStop(0, 'rgba(255,140,50,' + (0.42 * fl).toFixed(3) + ')'); fg.addColorStop(0.25, 'rgba(220,70,24,' + (0.16 * fl).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(120,20,10,0)'); ctx.fillStyle = fg; ctx.fillRect(bxp - 150, byp - 150, 300, 300);
    for (i = 0; i < 5; i++) { var fh = 10 + 8 * Math.abs(sin(t * (6 + i) + i * 2)), fx = bxp + (i - 2) * 3.2; var g2 = ctx.createLinearGradient(0, byp - fh, 0, byp + 4); g2.addColorStop(0, 'rgba(255,200,80,0)'); g2.addColorStop(0.6, 'rgba(255,150,40,0.5)'); g2.addColorStop(1, 'rgba(255,230,160,0.75)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(fx - 3, byp + 3); ctx.quadraticCurveTo(fx + sin(t * 7 + i) * 3, byp - fh * 0.5, fx, byp - fh); ctx.quadraticCurveTo(fx + 4, byp - fh * 0.4, fx + 3, byp + 3); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; return true; };
})(typeof window !== 'undefined' ? window : globalThis);
