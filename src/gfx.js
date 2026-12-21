/* CRIMES OF YORE — UI chrome and the menu backdrop (all drawn in code).
   Everything is generated at runtime (per run for the world art) — there are no image files. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx = {};
  var TW = COY.TW, TH = COY.TH;

  G.mk = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function rgb(c, f) {
    f = f === undefined ? 1 : f;
    return 'rgb(' + Math.max(0, Math.min(255, c[0] * f | 0)) + ',' + Math.max(0, Math.min(255, c[1] * f | 0)) + ',' + Math.max(0, Math.min(255, c[2] * f | 0)) + ')';
  }
  G.rgb = rgb;
  G.rgba = function (c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; };

  // ---------------------------------------------------------------- UI chrome
  var stone = null, scan = null, vign = null;
  G.font = function (size, kind) {
    if (COY.settings.bigText && kind !== 'title') size = Math.round(size * 1.15);
    if (kind === 'title') return 'bold ' + size + 'px Georgia, "Times New Roman", serif';
    if (kind === 'serif') return size + 'px Georgia, "Times New Roman", serif';
    if (kind === 'mono') return 'bold ' + size + 'px "Courier New", Courier, monospace';
    return 'bold ' + size + 'px Verdana, Tahoma, sans-serif';
  };
  G.text = function (ctx, str, x, y, o) {
    o = o || {};
    ctx.font = G.font(o.size || 11, o.kind);
    ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'top';
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(str, x + 1, y + 1); }
    ctx.fillStyle = o.color || '#d8d0b8'; ctx.fillText(str, x, y);
  };
  G.wrap = function (ctx, str, x, y, w, lh, o) {
    o = o || {}; ctx.font = G.font(o.size || 11, o.kind);
    var words = String(str).split(' '), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > w && line) { G.text(ctx, line, x, y + n * lh, o); n++; line = words[i]; } else line = t;
    }
    if (line) { G.text(ctx, line, x, y + n * lh, o); n++; }
    return n * lh;
  };
  G.panel = function (ctx, x, y, w, h, o) {
    o = o || {};
    if (!stone) {
      stone = G.mk(64, 64); var sx = stone.getContext('2d'), r = COY.RNG(7);
      sx.fillStyle = '#2a2630'; sx.fillRect(0, 0, 64, 64);
      for (var i = 0; i < 500; i++) { var v = 30 + r.int(0, 26); sx.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v + 6) + ')'; sx.fillRect(r.int(0, 31) * 2, r.int(0, 31) * 2, 2, 2); }
    }
    if (!o.fill && ctx.__stone === undefined) { try { ctx.__stone = ctx.createPattern(stone, 'repeat') || null; } catch (e) { ctx.__stone = null; } }   /* v0.27: one pattern per canvas, not one per panel per frame */
    ctx.fillStyle = o.fill || ctx.__stone || '#2a2630'; ctx.fillRect(x, y, w, h);
    if (o.dark) { ctx.fillStyle = 'rgba(0,0,0,' + o.dark + ')'; ctx.fillRect(x, y, w, h); }
    var a = o.inset ? '#0c0a10' : '#8c8498', b = o.inset ? '#8c8498' : '#0c0a10';
    ctx.fillStyle = a; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 2, h);
    ctx.fillStyle = b; ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x + w - 2, y, 2, h);
    if (o.gold) { ctx.strokeStyle = '#a88a3a'; ctx.lineWidth = 1; ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7); }
  };
  G.bar = function (ctx, x, y, w, h, frac, col, label) {
    frac = COY.clamp(frac || 0, 0, 1);
    ctx.fillStyle = '#08060a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * frac), h - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * frac), Math.max(1, (h - 2) >> 1));
    ctx.strokeStyle = '#8c8498'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (label) G.text(ctx, label, x + w / 2, y + (h - 10) / 2 - 1, { size: 9, align: 'center', color: '#fff' });
  };
  G.title = function (ctx, str, x, y, size, c1, c2) {
    ctx.font = G.font(size, 'title'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000'; ctx.fillText(str, x + 3, y + 4);
    ctx.lineWidth = Math.max(3, size / 12); ctx.strokeStyle = '#1a0a04'; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y);
    var g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
    g.addColorStop(0, c1 || '#fff2b0'); g.addColorStop(0.5, c2 || '#d89a28'); g.addColorStop(0.52, '#8a4a10'); g.addColorStop(1, c1 || '#f0c060');
    ctx.fillStyle = g; ctx.fillText(str, x, y);
  };
  G.post = function (ctx) {
    var W = COY.W, H = COY.H;
    if (!vign) {
      vign = G.mk(W, H); var vx = vign.getContext('2d'), g = vx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); vx.fillStyle = g; vx.fillRect(0, 0, W, H);
      scan = G.mk(W, H); var sx = scan.getContext('2d'); sx.fillStyle = 'rgba(0,0,0,0.16)'; for (var y = 0; y < H; y += 3) sx.fillRect(0, y, W, 1);
    }
    ctx.drawImage(vign, 0, 0);
    if (COY.settings.crt) ctx.drawImage(scan, 0, 0);
  };

  // ---------------------------------------------------------------- menu backdrop: the keep at night
  var back = null;
  // lightning: a forked channel found by splitting and jolting a line again and again, struck two or three times in a
  // quarter of a second, lighting the sky around it and leaving a glow that dies slowly. Thunder follows, late.
  var ST = { next: 2.5, bolt: null, last: 0 };
  function fork(x0, y0, x1, y1, disp, r, out) { if (disp < 2.5) { out.push([x1, y1]); return; } var mx = (x0 + x1) / 2 + (r() - 0.5) * disp, my = (y0 + y1) / 2 + (r() - 0.5) * disp * 0.35; fork(x0, y0, mx, my, disp * 0.52, r, out); fork(mx, my, x1, y1, disp * 0.52, r, out); }
  function storm(ctx, t) {
    var W = COY.W, H = COY.H, i, k; if (t < ST.last - 0.5 || t > ST.last + 5) { ST.next = t + 1.5; ST.bolt = null; } ST.last = t;
    if (!ST.bolt && t >= ST.next) { var r = COY.RNG(((t * 977) | 0) + 13), x0 = 90 + r() * (W - 180), x1 = x0 + (r() - 0.5) * 300, y1 = 250 + r() * 130, main = [[x0, -12]], br = [], nb = 2 + r.int(0, 4); fork(x0, -12, x1, y1, 170, r, main);
      for (i = 0; i < nb; i++) { var at = main[r.int(2, Math.max(3, main.length - 6))], len = 50 + r() * 170, an = Math.PI / 2 + (r() - 0.5) * 1.9, b = [[at[0], at[1]]]; fork(at[0], at[1], at[0] + Math.cos(an) * len, at[1] + Math.sin(an) * len * 0.8, len * 0.55, r, b); br.push([b, 0.3 + r() * 0.4]); if (r() < 0.6 && b.length > 6) { var a2 = b[r.int(2, b.length - 3)], l2 = len * 0.5, an2 = an + (r() - 0.5) * 1.4, b2 = [[a2[0], a2[1]]]; fork(a2[0], a2[1], a2[0] + Math.cos(an2) * l2, a2[1] + Math.sin(an2) * l2, l2 * 0.5, r, b2); br.push([b2, 0.16 + r() * 0.2]); } }
      var st = [0]; for (i = 0, k = r.int(1, 3); i < k; i++) st.push(st[st.length - 1] + 0.05 + r() * 0.09); ST.bolt = { main: main, br: br, t0: t, strikes: st, dur: st[st.length - 1] + 0.9, x: (x0 + x1) / 2, y: y1 * 0.5 }; ST.next = t + 4 + r() * 10; if (r() < 0.25) ST.next = t + 0.7 + r() * 0.8;
      if (COY.audio && COY.audio.thunder) COY.audio.thunder(0.25 + r() * 1.6, 0.5 + r() * 0.5); }
    var B = ST.bolt; if (!B) return; var dt = t - B.t0; if (dt > B.dur) { ST.bolt = null; return; }
    var I = 0; for (i = 0; i < B.strikes.length; i++) if (dt >= B.strikes[i]) I = Math.max(I, Math.exp(-(dt - B.strikes[i]) * 26) * (i === B.strikes.length - 1 ? 1 : 0.7)); var glow = Math.exp(-dt * 4.5);
    var sky = ctx.createRadialGradient(B.x, B.y, 10, B.x, B.y, 560); sky.addColorStop(0, 'rgba(206,214,255,' + (0.55 * I + 0.12 * glow).toFixed(3) + ')'); sky.addColorStop(0.4, 'rgba(150,160,255,' + (0.2 * I + 0.05 * glow).toFixed(3) + ')'); sky.addColorStop(1, 'rgba(120,130,255,0)'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    if (I > 0.02) { ctx.fillStyle = 'rgba(226,230,255,' + (0.09 * I).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    var a = Math.max(I, glow * 0.22); if (a < 0.03) return; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
    var path = function (pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var q = 1; q < pts.length; q++) ctx.lineTo(pts[q][0], pts[q][1]); ctx.stroke(); };
    [[11, 'rgba(110,130,255,', 0.16], [5, 'rgba(170,186,255,', 0.4], [1.6, 'rgba(255,255,255,', 1]].forEach(function (L) { ctx.lineWidth = L[0]; ctx.strokeStyle = L[1] + (a * L[2]).toFixed(3) + ')'; path(B.main); for (var q = 0; q < B.br.length; q++) { ctx.lineWidth = Math.max(0.6, L[0] * B.br[q][1]); ctx.strokeStyle = L[1] + (a * L[2] * (0.35 + B.br[q][1])).toFixed(3) + ')'; path(B.br[q][0]); } });
    ctx.restore();
  }
  G._storm = function () { return ST; };
  G.backdrop = function (ctx, t) {
    var W = COY.W, H = COY.H, i, x, y;
    if (!back) {
      back = G.mk(W, H); var b = back.getContext('2d'), r = COY.RNG(1999);
      var g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05030c'); g.addColorStop(0.55, '#1a0c2a'); g.addColorStop(0.8, '#3a1420'); g.addColorStop(1, '#0a0406');
      b.fillStyle = g; b.fillRect(0, 0, W, H);
      for (i = 0; i < 260; i++) { b.fillStyle = 'rgba(255,255,' + r.int(180, 255) + ',' + r.range(0.2, 0.9).toFixed(2) + ')'; b.fillRect(r.int(0, W), r.int(0, H * 0.6), r.chance(0.1) ? 2 : 1, 1); }
      // blood moon + a ringed world (the sci-fi half of the sky)
      b.fillStyle = '#e8d8b0'; b.beginPath(); b.arc(740, 110, 46, 0, 6.3); b.fill();
      b.fillStyle = 'rgba(150,120,90,0.5)'; [[725, 95, 9], [756, 122, 6], [738, 132, 4], [760, 92, 5]].forEach(function (c) { b.beginPath(); b.arc(c[0], c[1], c[2], 0, 6.3); b.fill(); });
      b.fillStyle = '#3a6a78'; b.beginPath(); b.arc(170, 80, 20, 0, 6.3); b.fill();
      b.strokeStyle = '#70d0c0'; b.lineWidth = 2; b.beginPath(); b.ellipse(170, 80, 36, 7, -0.35, 0, 6.3); b.stroke();
      // far mountains
      b.fillStyle = '#140a1e'; b.beginPath(); b.moveTo(0, H);
      for (x = 0; x <= W; x += 8) b.lineTo(x, 330 - COY.fbm(x * 0.008, 3, 11, 4) * 150);
      b.lineTo(W, H); b.fill();
      // crag + keep silhouette
      b.fillStyle = '#07040a'; b.beginPath(); b.moveTo(0, H);
      for (x = 0; x <= W; x += 6) { var d = Math.abs(x - 500) / 480; b.lineTo(x, 470 - (1 - d * d) * 150 * (0.7 + COY.noise2(x * 0.03, 1, 5) * 0.5)); }
      b.lineTo(W, H); b.fill();
      var towers = [[400, 250, 34], [440, 200, 44], [492, 150, 56], [556, 210, 40], [600, 262, 30], [350, 290, 26], [640, 296, 24]];
      towers.forEach(function (tw) {
        b.fillRect(tw[0], tw[1], tw[2], 360 - tw[1]);
        for (x = 0; x < tw[2]; x += 8) b.fillRect(tw[0] + x, tw[1] - 6, 5, 6);
        b.beginPath(); b.moveTo(tw[0] - 4, tw[1] - 6); b.lineTo(tw[0] + tw[2] / 2, tw[1] - 6 - tw[2] * 0.9); b.lineTo(tw[0] + tw[2] + 4, tw[1] - 6); b.fill();
      });
      b.fillRect(350, 300, 320, 80);
      b.fillRect(519, 60, 2, 44); // antenna
      G._wins = []; for (i = 0; i < 26; i++) { var tw = r.pick(towers); G._wins.push([tw[0] + r.int(4, tw[2] - 8), tw[1] + r.int(12, 90), r()]); }
    }
    ctx.drawImage(back, 0, 0);
    for (i = 0; i < G._wins.length; i++) { var w = G._wins[i], a = 0.55 + 0.45 * Math.sin(t * (1 + w[2] * 3) + w[2] * 40); ctx.fillStyle = i % 7 === 0 ? 'rgba(80,255,200,' + a + ')' : 'rgba(255,170,60,' + a + ')'; ctx.fillRect(w[0], w[1], 3, 5); }
    if (Math.sin(t * 3) > 0) { ctx.fillStyle = '#ff2020'; ctx.fillRect(518, 57, 4, 4); }
    storm(ctx, t);
    for (i = 0; i < 5; i++) { // drifting fog
      var fx = ((t * (9 + i * 4) + i * 260) % (W + 500)) - 250, fy = 392 + i * 26;
      var fg = ctx.createRadialGradient(fx, fy, 10, fx, fy, 250); fg.addColorStop(0, 'rgba(120,100,140,0.22)'); fg.addColorStop(1, 'rgba(120,100,140,0)');
      ctx.fillStyle = fg; ctx.fillRect(fx - 250, fy - 70, 500, 140);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
