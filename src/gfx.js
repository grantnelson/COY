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
  /* v0.49: one hand for the whole game. Two faces (see fonts.js): Yore Title for headings, Yore Text for everything else.
     The four kinds the screens already ask for are kept, so every screen takes the new lettering without being touched:
       (none)   labels and the working text of the interface: Text, bold
       'serif'  prose: names, descriptions, lore: Text, medium
       'mono'   keys and figures: Text, bold, a little smaller (it used to be a typewriter face, which belonged to another century)
       'text'   running text at the working size (the log, long descriptions): Text, medium
       'italic' asides and flavour: Text, italic
       'title'  headings: Title
     The sizes asked for were chosen for Verdana and Georgia; each kind is scaled so its letters stand as tall as theirs did. */
  G.FACE = { text: '"Yore Text", Georgia, "Times New Roman", serif', title: '"Yore Title", Georgia, "Times New Roman", serif' };
  G.font = function (size, kind) {
    if (COY.settings.bigText && kind !== 'title') size = Math.round(size * 1.15);
    if (kind === 'title') return '700 ' + size + 'px ' + G.FACE.title;
    if (kind === 'serif') return '500 ' + Math.round(size * 10.8) / 10 + 'px ' + G.FACE.text;
    if (kind === 'italic') return 'italic 500 ' + Math.round(size * 10.8) / 10 + 'px ' + G.FACE.text;
    if (kind === 'mono') return '700 ' + Math.round(size * 10.4) / 10 + 'px ' + G.FACE.text;
    if (kind === 'text') return '500 ' + Math.round(size * 11.8) / 10 + 'px ' + G.FACE.text;   /* running text at the working size: the log, long descriptions */
    return (G.WEIGHT || '700') + ' ' + Math.round(size * 11.8) / 10 + 'px ' + G.FACE.text;
  };
  /* v0.49: one palette. The screens were written over two years with whatever grey or blue was to hand: violet-greys from the first
     stone panels, a terminal cyan, a neon green. They are brought into the warm family here, where every word is drawn, so no screen
     has to be found and repainted and none can be missed. Colours not listed are already of the family and pass untouched. */
  G.C = { ink: '#d9cfb4', dim: '#958c78', faint: '#6e6657', gold: '#d6b25a', goldHi: '#f3dc9a', bronze: '#6b5632', blood: '#a3241c', steel: '#a9b8c2' };
  var INK = { '#8a8490': '#958c78', '#a8a0b0': '#aba28e', '#6a6470': '#6e6657', '#5a5660': '#5c5548', '#a0d0ff': '#a9b8c2', '#60d0ff': '#9cc0d0', '#a8c8e8': '#a9b8c2', '#40ff90': '#86cc8c', '#80c0ff': '#8fb4d8', '#c090ff': '#b89ad8', '#8a9ab0': '#98a2a8', '#9090d0': '#9a98c4', '#d8d0b8': '#d9cfb4', '#fff': '#f4ecd8', '#ffffff': '#f4ecd8' };
  G.ink = function (c) { return c ? INK[c] || c : c; };
  G.text = function (ctx, str, x, y, o) {
    o = o || {};
    ctx.font = G.font(o.size || 11, o.kind);
    ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'top';
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(str, x + 1, y + 1); }
    ctx.fillStyle = G.ink(o.color) || '#d9cfb4'; ctx.fillText(str, x, y);
  };
  /* v0.49: a string that must sit on one line in a given width: whole if it fits, else cut at a letter with an ellipsis. By the measure of the letters, not by counting them */
  G.fit = function (ctx, str, w, size, kind) { str = String(str); ctx.font = G.font(size || 11, kind); if (ctx.measureText(str).width <= w) return str; var n = str.length; while (n > 1 && ctx.measureText(str.slice(0, n) + '\u2026').width > w) n--; return str.slice(0, n).replace(/[\s,;:.]+$/, '') + '\u2026'; };
  /* v0.49: o.dry measures without drawing (a window can be made the height of what it must hold); o.max is the most lines it may
     take, the last of them ending in an ellipsis if there was more to say. */
  G.wrap = function (ctx, str, x, y, w, lh, o) {
    o = o || {}; ctx.font = G.font(o.size || 11, o.kind); if (COY.settings && COY.settings.bigText && o.kind !== 'title') lh = Math.round(lh * 1.12);   /* larger letters need a longer step, or wrapped lines sit on each other */
    var words = String(str).split(' '), line = '', rows = [], i;
    for (i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > w && line) { rows.push(line); line = words[i]; } else line = t;
    }
    if (line) rows.push(line);
    if (o.max && rows.length > o.max) { var rest = rows.slice(o.max - 1).join(' '); rows.length = o.max; rows[o.max - 1] = G.fit(ctx, rest, w, o.size || 11, o.kind); }
    if (!o.dry) for (i = 0; i < rows.length; i++) G.text(ctx, rows[i], x, y + i * lh, o);
    return rows.length * lh;
  };
  /* v0.49: the frame every window, well and button is made of. It was a violet-grey speckle with a two-pixel bevel. It is now
     dark tooled leather in a bronze rim: a black edge, a lit bevel, a band of metal, a shadow line. Windows that asked for gold
     get a gold hairline inside the rim and a stud at each corner. Small things (buttons, wells) get the same rim, thinner.
       o.inset  a well sunk into the surface     o.gold  a window     o.dark  how much darker than the leather     o.fill  a flat colour instead */
  G.panel = function (ctx, x, y, w, h, o) {
    o = o || {};
    if (!stone) {
      stone = G.mk(64, 64); var sx = stone.getContext('2d'), r = COY.RNG(7);
      sx.fillStyle = '#1b1712'; sx.fillRect(0, 0, 64, 64);
      for (var i = 0; i < 620; i++) { var v = 19 + r.int(0, 14); sx.fillStyle = 'rgb(' + (v + 5) + ',' + (v + 1) + ',' + (v - 4) + ')'; sx.fillRect(r.int(0, 63), r.int(0, 63), 1 + r.int(0, 1), 1); }
      for (i = 0; i < 26; i++) { sx.fillStyle = 'rgba(0,0,0,0.22)'; sx.fillRect(r.int(0, 60), r.int(0, 63), 3 + r.int(0, 5), 1); }
    }
    if (!o.fill && ctx.__stone === undefined) { try { ctx.__stone = ctx.createPattern(stone, 'repeat') || null; } catch (e) { ctx.__stone = null; } }
    ctx.fillStyle = o.fill || ctx.__stone || '#1b1712'; ctx.fillRect(x, y, w, h);
    if (o.dark) { ctx.fillStyle = 'rgba(0,0,0,' + o.dark + ')'; ctx.fillRect(x, y, w, h); }
    var small = w < 70 || h < 32;
    function ring(k, tl, br) { ctx.fillStyle = tl; ctx.fillRect(x + k, y + k, w - 2 * k, 1); ctx.fillRect(x + k, y + k, 1, h - 2 * k); ctx.fillStyle = br; ctx.fillRect(x + k, y + h - k - 1, w - 2 * k, 1); ctx.fillRect(x + w - k - 1, y + k, 1, h - 2 * k); }
    if (o.inset) { ring(0, '#050403', '#4a3d27'); ring(1, 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'); return; }
    if (small || w < 8 || h < 8) { ring(0, '#050403', '#050403'); ring(1, '#8a7246', '#2b2114'); return; }
    ring(0, '#050403', '#050403'); ring(1, '#9a8050', '#3a2d18'); ring(2, '#5c4a2a', '#4a3b20'); ring(3, '#221a0e', '#7a6238');
    if (o.gold) { ctx.strokeStyle = '#a88a3a'; ctx.lineWidth = 1; ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
      [[x + 4.5, y + 4.5], [x + w - 4.5, y + 4.5], [x + 4.5, y + h - 4.5], [x + w - 4.5, y + h - 4.5]].forEach(function (q) { ctx.fillStyle = '#1b1712'; ctx.beginPath(); ctx.moveTo(q[0], q[1] - 5); ctx.lineTo(q[0] + 5, q[1]); ctx.lineTo(q[0], q[1] + 5); ctx.lineTo(q[0] - 5, q[1]); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d6b25a'; ctx.beginPath(); ctx.moveTo(q[0], q[1] - 3.5); ctx.lineTo(q[0] + 3.5, q[1]); ctx.lineTo(q[0], q[1] + 3.5); ctx.lineTo(q[0] - 3.5, q[1]); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f3dc9a'; ctx.fillRect(q[0] - 1, q[1] - 1, 1, 1); }); }
  };
  /* v0.49: a measure of something (life, focus, hunger): a black trough in a bronze lip, the fill lit from above with a bright
     edge where it ends, and its figure in the middle. It was a flat stripe with a white band across it. */
  G.bar = function (ctx, x, y, w, h, frac, col, label, over) {
    frac = COY.clamp(frac || 0, 0, 1); var fw = Math.round((w - 2) * frac), ih = h - 2;
    ctx.fillStyle = '#050403'; ctx.fillRect(x, y, w, h);
    if (fw > 0) { ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, fw, ih); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x + 1, y + 1, fw, Math.max(1, Math.round(ih * 0.3))); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + 1, y + 1 + Math.round(ih * 0.66), fw, ih - Math.round(ih * 0.66)); if (frac < 1 && h > 4) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x + fw, y + 1, 1, ih); } }
    /* v0.59: a second quantity laid over the first, from the same end: the energy shield over life. It takes the upper part of the bar, so what is under it can still be read, and it runs on past the end of the fill if there is more of it */
    if (over && over.frac > 0) { var ow = Math.max(1, Math.round((w - 2) * COY.clamp(over.frac, 0, 1))), oh = Math.max(2, Math.round(ih * 0.58)); ctx.fillStyle = over.col; ctx.fillRect(x + 1, y + 1, ow, oh); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 1, y + 1, ow, 1); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + 1, y + oh, ow, 1); if (over.frac < 1) { ctx.fillStyle = over.edge || '#e8ffff'; ctx.fillRect(x + ow, y + 1, 1, oh); } }
    ctx.strokeStyle = '#6b5632'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.fillStyle = '#9a8050'; ctx.fillRect(x, y, w, 1);
    /* v0.50: the figures on a bar are smaller than the bar and sit in its middle, with air above and below (they ran from its top edge to its bottom) */
    if (label) { var ls = Math.max(6, Math.min(7.5, h - 5.5)), lpx = ls * 1.18 * (COY.settings && COY.settings.bigText ? 1.15 : 1); G.text(ctx, label, x + w / 2, y + h / 2 - lpx * 0.53, { size: ls, align: 'center', color: '#f4ecd8' }); G.barLabel = { size: ls, px: lpx, h: h }; }
  };
  // ---------------------------------------------------------------- portraits
  /* v0.49: a figure drawn for the interface is drawn large for it. The portrait in the corner was the hero's field sprite, some forty
     pixels across, blown up to twice that. A model keeps a second self three times the size, made the first time one is asked for. */
  G.hi = function (m, k, bare) { k = k || 3; var key = '_hi' + k + (bare ? 'b' : ''); if (!m[key]) { var P = m.P, q; if (bare) { P = {}; for (q in m.P) P[q] = m.P[q]; P.weapon = null; P.offLight = null; P.shield = null; P.glowWeapon = null; }   /* a portrait is of a face: what is in the hands is left out, or a staff's head is taken for the sitter's */ m[key] = COY.r3.model(m.rig, P, (m.sc || 1) * k); m[key].hiOf = k; if (bare) { m[key].pitch = G.SIT[0]; m[key].yaw = G.SIT[1]; } } return m[key]; };
  G.SIT = [0.13, 0.3];   /* how a sitter is seen: nearly level (a hat's brim hid the face from above), and turned a little */
  /* the part of a standing figure worth a portrait: from just above the head to a little past the chest, centred on the head */
  G.bustOf = function (c, asp) { if (c._bust && c._bustA === asp) return c._bust; var w = c.width, h = c.height, d = c.raw, x, y, top = -1, bot = -1, l = w, r = 0, out = [0, 0, Math.min(w, Math.round(h * 0.5 * asp)), Math.round(h * 0.5)];
    if (c.head && c.head[2] > 1) { var hr0 = c.head[2], hH = hr0 * 4.5; out = [Math.round(c.ax + c.head[0] - hH * asp / 2), Math.round(c.ay + c.head[1] - hr0 * 2.4), Math.round(hH * asp), Math.round(hH)]; c._bust = out; c._bustA = asp; return out; }   /* the rig says where the head is */
    try { if (!d) d = c.getContext('2d').getImageData(0, 0, w, h).data; for (y = 0; y < h && top < 0; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { top = y; break; } for (y = h - 1; y > top && bot < 0; y--) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { bot = y; break; }
      if (top >= 0 && bot > top) { var tall = bot - top, hh = Math.max(24, Math.round(tall * 0.285)), y1 = Math.min(h, top + Math.round(tall * 0.13)); for (y = top; y < y1; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < l) l = x; if (x > r) r = x; }
        var cx = (l + r) / 2, ww = hh * asp, sy = top - Math.round(tall * 0.035); out = [Math.round(cx - ww / 2), sy, Math.round(ww), hh]; } } catch (e) { /* the plain window */ }
    c._bust = out; c._bustA = asp; return out; };
  /* v0.49: the cap of a key, wherever a key is named: a small raised block, lit along its top */
  G.keycap = function (ctx, x, y, w, h) { ctx.fillStyle = '#050403'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#2a231a'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = '#3a3024'; ctx.fillRect(x + 1, y + 1, w - 2, 1); ctx.fillStyle = '#17120d'; ctx.fillRect(x + 1, y + h - 3, w - 2, 2); ctx.strokeStyle = '#6b5a30'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
  /* draw a model into a box: head and shoulders (the default), or o.full for the whole figure standing on the box's floor. The source
     window may run off the picture's edge (a wide box round a narrow figure): only the part that exists is drawn, where it belongs. */
  G.portrait = function (ctx, m, x, y, w, h, o) { o = o || {}; if (!m || !COY.r3) return false; var hm, fr, gm = COY.game; if (gm && gm.tripSee && gm.tripOfModel && gm.p && gm.run && !gm.run.over && COY.stateName === 'play' && gm.tripSee()) { m = gm.tripOfModel(m); o = { full: 1, k: 2, dir: o.dir, act: o.act, f: o.f }; }   /* v0.51: while he hallucinates, a sitter is a solid like everything else */ try { hm = G.hi(m, o.k || (o.full ? 3 : 5), !o.full); fr = COY.r3.frame(hm, o.act || 'idle', o.f || 0, o.dir === undefined ? 2 : o.dir); } catch (e) { fr = null; } if (!fr || !fr.width) return false;
    /* the picture is fitted to its box once, at the screen's own fineness, and kept: each frame after is one plain copy */
    var K = Math.min(3, Math.max(1, Math.ceil(COY.SCALE || 2))), key = (o.full ? 'f' : 'b') + w + 'x' + h + '@' + K, pc = fr._pc || (fr._pc = {}), c = pc[key];
    if (!c) { c = pc[key] = G.mk(Math.round(w * K), Math.round(h * K)); var cx = c.getContext('2d'); cx.imageSmoothingEnabled = true; if (cx.imageSmoothingQuality !== undefined) cx.imageSmoothingQuality = 'high'; if (cx.scale) cx.scale(K, K);
      if (o.full) { var s = h / (136 * hm.sc * 0.68); cx.drawImage(fr, w / 2 - fr.ax * s, h * 0.94 - fr.ay * s, fr.width * s, fr.height * s); }
      else { var b = G.bustOf(fr, w / h), k = w / b[2], sx0 = Math.max(0, b[0]), sy0 = Math.max(0, b[1]), sx1 = Math.min(fr.width, b[0] + b[2]), sy1 = Math.min(fr.height, b[1] + b[3]); if (sx1 > sx0 && sy1 > sy0) { var pa = [fr, sx0, sy0, sx1 - sx0, sy1 - sy0, (sx0 - b[0]) * k, (sy0 - b[1]) * k, (sx1 - sx0) * k, (sy1 - sy0) * k]; cx.drawImage.apply(cx, pa); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 0.22; cx.drawImage.apply(cx, pa);   /* a sitter is lit: the field's sprites are painted for a dark floor */ } }
      c.from = fr; }
    var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x, y, w, h); ctx.imageSmoothingEnabled = sm; G.lastPortrait = c; return true; };
  /* the frame a portrait sits in: a dark ground lit from above, and a gold line round it */
  G.portraitFrame = function (ctx, x, y, w, h, draw) { var key = w + 'x' + h, pf = G._pf[key];
    if (!pf) { /* the ground and the shade are painted once for each size of frame and kept: nothing here makes a gradient every frame */ var K = 2, g1 = G.mk(w * K, h * K), g2 = G.mk(w * K, h * K), c1 = g1.getContext('2d'), c2 = g2.getContext('2d'), gr = c1.createLinearGradient(0, 0, 0, h * K); gr.addColorStop(0, '#2a241c'); gr.addColorStop(0.55, '#15110d'); gr.addColorStop(1, '#0a0806'); c1.fillStyle = gr; c1.fillRect(0, 0, w * K, h * K);
      var sh = c2.createLinearGradient(0, h * K * 0.6, 0, h * K); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.55)'); c2.fillStyle = sh; c2.fillRect(0, h * K * 0.6, w * K, h * K * 0.4); var vg = c2.createRadialGradient(w * K / 2, h * K * 0.42, Math.min(w, h) * K * 0.35, w * K / 2, h * K * 0.5, Math.max(w, h) * K * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)'); c2.fillStyle = vg; c2.fillRect(0, 0, w * K, h * K); pf = G._pf[key] = [g1, g2]; }
    ctx.drawImage(pf[0], x, y, w, h); if (draw) draw(); ctx.drawImage(pf[1], x, y, w, h);
    ctx.strokeStyle = '#050403'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1); ctx.strokeStyle = '#a88a3a'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.strokeStyle = 'rgba(243,220,154,0.35)'; ctx.beginPath(); ctx.moveTo(x + 1, y + 1.5); ctx.lineTo(x + w - 1, y + 1.5); ctx.stroke(); };
  G._pf = {};
  G.title = function (ctx, str, x, y, size, c1, c2) {
    ctx.font = G.font(size, 'title'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000'; ctx.fillText(str, x + 3, y + 4);
    ctx.lineWidth = Math.max(3, size / 12); ctx.strokeStyle = '#1a0a04'; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y);
    var g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
    if (c1 || c2) { g.addColorStop(0, c1 || '#fff2b0'); g.addColorStop(0.5, c2 || '#d89a28'); g.addColorStop(0.52, '#8a4a10'); g.addColorStop(1, c1 || '#f0c060'); }   /* the game's own name and the great announcements keep their struck-metal band */
    else { g.addColorStop(0, '#f8e9b8'); g.addColorStop(0.42, '#e0b656'); g.addColorStop(0.6, '#c08f38'); g.addColorStop(1, '#8e6420'); }   /* v0.49: a page's heading is old gilt, graded softly from top to foot */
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
