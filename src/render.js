/* CRIMES OF YORE — render.js: the isometric view. Floors are cached in chunks; walls, scenery, items and every
   creature are depth-sorted each frame; then fog of memory, drifting mist, weather and a light map go over the top.
   The world is drawn at device resolution (no pixel doubling): one sprite pixel is one screen pixel at default zoom. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, R3 = COY.r3, Art = COY.art, g = COY.game, Tx = G.text, clamp = COY.clamp;
  var D_SLOW = 6, W = COY.W, H = COY.H, S = COY.SCALE = COY.SCALE || 2, CS = 8, chunks = {}, chunkN = 0, chunkF = null, tick = 0, dz = 1, ox = 0, oy = 0, pool = [], light = null, mistL = null, mist = null, lowTex = null, mistIn = false, tripOn = false, tripPh = 0;   /* v0.51: while he hallucinates the world is drawn from src/trip.js */
  var MIST = { cave: 0.8, jail: 0.6, tunnel: 0.7, pit: 0.65, moat: 1, forest: 0.75, maze: 0.9, canyon: 0.5, temple: 0.75, hills: 0.5, keep: 0.25, lab: 0.55, alley: 0.6, shanty: 0.5, dwarf: 0.4, wood: 0.3, barracks: 0.2 };
  function DX(x, y) { return ox + (x - y) * 32 * dz; }
  function DY(x, y) { return oy + (x + y) * 16 * dz; }
  function isFloor(F, x, y) { if (x < 0 || y < 0 || x >= F.n || y >= F.n) return false; var i = y * F.n + x; if (!F.wall[i]) { var d = F.doors[i]; return !(d && !d.found); } return false; }
  // which walls stand tall (nothing behind them to hide) and which are cut low so the floor beyond stays readable
  function wallHeights(F) {
    var n = F.n, wh = F.wh = new Uint8Array(n * n), x, y, k, B = [[-1, -1], [-1, 0], [0, -1], [-2, -2], [-2, -1], [-1, -2], [-3, -3]];
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { if (isFloor(F, x, y)) continue; var edge = false, a, b; for (b = -1; b <= 1 && !edge; b++) for (a = -1; a <= 1; a++) if (isFloor(F, x + a, y + b)) { edge = true; break; } if (!edge && F.kind !== 'open') continue; var low = false; for (k = 0; k < B.length; k++) if (isFloor(F, x + B[k][0], y + B[k][1])) { low = true; break; } wh[y * n + x] = low ? 1 : 2; }
  }
  function chunk(F, cx, cy) {
    if (chunkF !== F) { chunks = {}; chunkN = 0; chunkF = F; }
    var key = cx + ',' + cy, c = chunks[key]; if (c) { c.t = tick; return c; }
    if (chunkN > 70) { var old = null, k; for (k in chunks) if (!old || chunks[k].t < chunks[old].t) old = k; delete chunks[old]; chunkN--; }
    c = G.mk(CS * 64, CS * 32 + 32); var x = c.getContext('2d'), n = F.n, tx, ty, x0 = cx * CS, y0 = cy * CS, t = F.tex, trp = tripOn && g.tripTile;
    for (var d = 0; d < CS * 2 - 1; d++) for (tx = Math.max(0, d - CS + 1); tx <= Math.min(CS - 1, d); tx++) { ty = d - tx; var wx = x0 + tx, wy = y0 + ty; if (wx >= n || wy >= n) continue; var i = wy * n + wx; if (F.wall[i] && !F.doors[i]) continue; var gset = t.g[F.ground[i]] || t.g[Object.keys(t.g)[0]]; x.drawImage(trp ? g.tripTile(F, F.ground[i], wx, wy) : COY.tileVar ? COY.tileVar(F, wx, wy, gset) : gset[(wx * 7 + wy * 13 + ((wx * wy) & 3)) & 3], (tx - ty) * 32 + CS * 32 - 32, (tx + ty) * 16); }
    c.t = tick; chunks[key] = c; chunkN++; return c;
  }
  /* v0.39 */ COY.rescale = function () { S = COY.SCALE; light = null; mistL = null; };
  /* v0.39: a light's pool and its glow were each a radial gradient made anew every frame, for every light in view. They are pictures now, made once:
     one soft-edged hole to cut the dark with, and one glow for each colour of flame. */
  var holeC = null, glows = {};
  function holePic() { if (!holeC) { holeC = G.mk(128, 128); var x = holeC.getContext('2d'), gr = x.createRadialGradient(64, 64, 64 * 0.12, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); } return holeC; }
  var BURNC = [255, 140, 50];
  function glowPic(c) { var k = c[0] + ',' + c[1] + ',' + c[2], q = glows[k]; if (!q) { q = glows[k] = G.mk(96, 96); var x = q.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48); gr.addColorStop(0, 'rgba(' + k + ',0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 96, 96); } return q; }
  function fogCanvas(F) {
    if (!F.fogC) { F.fogC = G.mk(F.n, F.n); F.fogX = F.fogC.getContext('2d'); F.fogI = F.fogX.createImageData(F.n, F.n); F.fogDirty = true; }
    if (F.fogDirty) { var d = F.fogI.data, n = F.n * F.n, i; for (i = 0; i < n; i++) d[i * 4 + 3] = F.vis[i] ? 0 : F.seen[i] ? 120 : 255; F.fogX.putImageData(F.fogI, 0, 0); F.fogDirty = false; }
    return F.fogC;
  }
  function mkMist() { mist = []; for (var k = 0; k < 3; k++) { var c = G.mk(256, 128), x = c.getContext('2d'), r = COY.RNG(900 + k); for (var i = 0; i < 26; i++) { var px = r.range(50, 206), py = r.range(36, 92), rad = r.range(24, 60), gr = x.createRadialGradient(px, py, 0, px, py, rad); gr.addColorStop(0, 'rgba(255,255,255,0.13)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 128); } mist.push(c); } }
  function push(d, t, o, a, b) { var q = pool[pool.n] || (pool[pool.n] = {}); pool.n++; q.d = d; q.t = t; q.o = o; q.a = a; q.b = b; return q; }
  function dir8(ang) { return ((Math.round((ang + 0.7854) / 0.7854) % 8) + 8) % 8; }
  function sprite(ctx, c, x, y, sc) { sc = (sc || 1) * dz; ctx.drawImage(c, Math.round(x - c.ax * sc), Math.round(y - c.ay * sc), c.width * sc, c.height * sc); }
  function shadow(ctx, x, y, r) { ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(x, y, r * 32 * dz, r * 16 * dz, 0, 0, 6.2832); ctx.fill(); }
  /* a sleeper has put down what was in his hands: the same figure, with nothing held */
  function abed(m) { if (!m || !m.P) return m; if (!m._abed) { var P = {}, k; for (k in m.P) P[k] = m.P[k]; P.weapon = null; P.shield = 0; m._abed = R3.model(m.rig, P, m.sc); } return m._abed; }
  function actor(ctx, e, act, f, o) {
    var ex = o && o.at ? o.at[0] : e.x, ey = o && o.at ? o.at[1] : e.y, x = DX(ex, ey), y = DY(ex, ey), big = e.def && e.def.big, mdl0 = (o && o.model) || e.model, c = R3.frame(tripOn && g.tripModel ? g.tripModel(e, mdl0) : mdl0, act, f, dir8(e.ang), o && o.sneak);
    if (e === g.p) g.heroFlameAt = c.flame ? [x + c.flame[0] * dz, y + c.flame[1] * dz] : null;
    else if (e.torch && c.flame && act !== 'dead' && g.foeFlames) g.foeFlames.push(x + c.flame[0] * dz, y + c.flame[1] * dz);
    var sw = o && o.swim; if (act !== 'dead' && !sw) shadow(ctx, x, y, (e.r || 0.3) * (big ? 1.6 : 1.05));
    /* v0.59: no ring is drawn under what is more than its kind. It has a name, and its name is coloured; that is how you know. Its ward, if it has one, is a glow about it and not a hoop */
    if (e.elite && act !== 'dead' && !e.dead) { /* what marks it out instead: a few motes of its colour rising off it, as off something banked and smouldering */ var ecm = g.eliteCol(e), emn = e.elite.r === 'unique' ? 7 : e.elite.r === 'rare' ? 5 : 3, emk, emt = (COY.clock || 0), emw = (e.r || 0.3) * (big ? 1.6 : 1.1) * 32 * dz; if (ecm) { var ea0 = ctx.globalAlpha; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = ecm; for (emk = 0; emk < emn; emk++) { var eh = COY.hash2(emk * 11 + 2, Math.floor(e.home ? e.home.x * 7 + e.home.y * 3 : 5), 91), eph = (emt * (0.35 + eh * 0.3) + eh * 9 + emk * 0.37) % 1, emx = x + Math.sin(eh * 40 + emt * 0.8 + emk) * emw, emy = y - (6 + eph * 64) * dz; ctx.globalAlpha = ea0 * 0.5 * (1 - eph) * (eph < 0.15 ? eph / 0.15 : 1); ctx.fillRect(emx - 1.2 * dz, emy - 1.2 * dz, 2.4 * dz, 2.4 * dz); } ctx.restore(); } }
    if (e.elite && act !== 'dead' && !e.dead && e.ew > 0) { var er = (e.r || 0.3) * (big ? 1.9 : 1.35) * 64 * dz; ctx.save(); ctx.globalCompositeOperation = 'lighter'; var wg = ctx.createRadialGradient(x, y - 30 * dz, er * 0.2, x, y - 30 * dz, er * 1.1); wg.addColorStop(0, 'rgba(150,205,255,0.20)'); wg.addColorStop(0.7, 'rgba(120,185,255,0.10)'); wg.addColorStop(1, 'rgba(120,185,255,0)'); ctx.fillStyle = wg; ctx.fillRect(x - er * 1.2, y - 30 * dz - er * 1.2, er * 2.4, er * 2.4); ctx.restore(); }
    if (o && o.ghost) ctx.globalAlpha *= 0.55;
    /* v0.59: swimming. He is in it to the shoulders: the figure is set down into the water and cut off at the waterline, it rides up and down a little, and the water is broken on either side of him and trails behind when he moves */
    if (sw) { var bob = Math.sin((COY.clock || 0) * 3.1) * 1.6 * dz, wl = y - 3 * dz, wt = (COY.clock || 0), wk; ctx.save(); try { ctx.beginPath(); ctx.rect(x - 110 * dz, wl - 220 * dz, 220 * dz, 220 * dz); ctx.clip(); sprite(ctx, c, x, y + 41 * dz + bob); if (e.flashT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; sprite(ctx, c, x, y + 41 * dz + bob); ctx.globalCompositeOperation = 'source-over'; } } finally { ctx.restore(); }   /* v0.60: whatever happens inside, the cut at the waterline is taken off again */
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, 1.3 * dz); for (wk = 0; wk < 6; wk++) { var wph = (wt * (e.moving ? 1.5 : 0.7) + wk * 0.37) % 1, wside = wk % 2 ? 1 : -1, wx0 = x + wside * (9 + wph * 20) * dz, wy0 = wl + (wk % 3 - 1) * 2.4 * dz + wph * 3 * dz, wlen = (5 + (wk % 3) * 2) * dz * (1 - wph * 0.5); ctx.strokeStyle = 'rgba(210,235,245,' + (0.55 * (1 - wph)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(wx0 - wlen / 2, wy0); ctx.lineTo(wx0 + wlen / 2, wy0); ctx.stroke(); }
      ctx.restore(); ctx.globalAlpha = 1; return wl - 46 * dz; }
    sprite(ctx, c, x, y - (o && o.lift ? o.lift * dz : 0));
    if (e.flashT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; sprite(ctx, c, x, y); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1; return y - (big ? 150 : 84) * dz;
  }
  function marks(ctx, e, top) {
    var sx = DX(e.x, e.y), st = e.st, o = { size: 9 * S, align: 'center' };
    if (st.sleep) { o.color = '#a0c0ff'; Tx(ctx, 'z Z', sx + 10, top + 30 * dz, o); }
    else if (st.stun || st.held) { o.color = '#ffe060'; Tx(ctx, '* *', sx, top, o); }
    else if (st.fear) { o.color = '#c0a0ff'; Tx(ctx, '!!', sx, top, o); }
    else if (e.aware !== undefined && !e.tame && e.aware > 0 && e.aware < 2) { o.color = '#ffe060'; o.size = 13 * S; o.kind = 'title'; Tx(ctx, '?', sx, top - 8, o); }
    if (st.burn) { ctx.fillStyle = '#ff8020'; ctx.fillRect(sx - 10 + Math.random() * 20, top + 20 + Math.random() * 50, 3, 7); }
    if (st.poison || st.rad) { ctx.fillStyle = st.rad ? '#a0ff60' : '#70e040'; ctx.fillRect(sx - 10 + Math.random() * 20, top + 20 + Math.random() * 50, 3, 3); }
    if (e.hp !== undefined && e.maxHp && e.hp < e.maxHp && !e.isHero && !e.def.boss) { var bw = 44 * dz; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(sx - bw / 2 - 1, top + 6, bw + 2, 6); ctx.fillStyle = e.tame ? '#40d060' : '#d02818'; ctx.fillRect(sx - bw / 2, top + 7, bw * clamp(e.hp / e.maxHp, 0, 1), 4); }
  }
  var OBJP = { chest: 'chest', altar: 'altar', throne: 'throne', grave: 'grave' };

  g.repaint = function () { chunks = {}; chunkN = 0; light = null; mist = null; };
  g.repaintTiles = function (F, list) { if (chunkF !== F) return; var seen = {}, i; for (i = 0; i < list.length; i++) { var t = list[i], x = t % F.n, y = (t - x) / F.n, k = Math.floor(x / CS) + ',' + Math.floor(y / CS); if (seen[k]) continue; seen[k] = 1; if (chunks[k]) { delete chunks[k]; chunkN--; } } };   /* v0.61: only the pieces of floor a flood has reached are painted again */   /* v0.60: every painted piece of floor is thrown away and painted again (Settings: Refresh the screen) */
  g.draw = function (ctx) {
    var F = g.F, p = g.p, n = F.n, tr = g.run.time, i, q, shx = g.shk ? (Math.random() - 0.5) * g.shk * S : 0, shy = g.shk ? (Math.random() - 0.5) * g.shk * S : 0, DW = W * S, DH = H * S, view = g.HUD_Y * S;
    tick++; dz = g.zoom * S; mistIn = false; R3.slow = D_SLOW; var tn = !!(g.tripSee && g.tripSee()); if (tn !== tripOn) { tripOn = tn; chunks = {}; chunkN = 0; }   /* the floor is painted again when a fit begins or ends */   /* v0.27: new prop pictures share a few milliseconds a frame; the rest wait a frame or two, instead of stalling one */ if (!F.wh) wallHeights(F); if (!mist) mkMist();
    if (!lowTex || lowTex.F !== F) { lowTex = { F: F, w: [] }; for (i = 0; i < 4; i++) lowTex.w.push(R3.wallTex(F.wkind, F.wcol, i, F.seed % 9973, 14)); R3.flush((function () { var k = {}; g.foes.forEach(function (e) { k[e.id] = 1; }); g.allies.forEach(function (e) { k[e.id] = 1; }); return k; })()); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#030305'; ctx.fillRect(0, 0, DW, DH); ctx.beginPath(); ctx.rect(0, 0, DW, view); ctx.clip();   /* v0.27: nothing of the world is drawn under the bottom panel, which covers it */
    ox = DW / 2 - (g.cam.x - g.cam.y) * 32 * dz + shx; oy = g.VIEW_Y * S - (g.cam.x + g.cam.y) * 16 * dz + shy;
    // visible tile range: a = x - y across the screen, d = x + y down it
    var a0 = Math.floor((0 - ox) / (32 * dz)) - 2, a1 = Math.ceil((DW - ox) / (32 * dz)) + 2, d0 = Math.floor((0 - oy) / (16 * dz)) - 2, d1 = Math.ceil((view - oy) / (16 * dz)) + 8, x, y, d;
    // ---- ground, from cached chunks
    var c0 = Math.floor(((d0 + a0) / 2) / CS) - 1, c1 = Math.floor(((d1 + a1) / 2) / CS) + 1, e0 = Math.floor(((d0 - a1) / 2) / CS) - 1, e1 = Math.floor(((d1 - a0) / 2) / CS) + 1, cx, cy;
    /* v0.39: ground that has never been seen lies under solid dark, so a block of it with nothing seen in it is neither made nor drawn.
       On the first frame of a floor that is nearly all of them: twenty-odd pictures of sixty-four tiles each were being painted and then covered. */
    var CWd = Math.floor((n - 1) / CS) + 1; if (!F.chSeen || F.fogDirty) { if (!F.chSeen || F.chSeen.length !== CWd * CWd) F.chSeen = new Uint8Array(CWd * CWd); else F.chSeen.fill(0); var sn = F.seen, cs = F.chSeen; for (y = 0; y < n; y++) { var ro = y * n, co = Math.floor(y / CS) * CWd; for (x = 0; x < n; x++) if (sn[ro + x]) cs[co + ((x / CS) | 0)] = 1; } }
    for (cy = Math.max(0, e0); cy <= Math.min(Math.floor((n - 1) / CS), e1); cy++) for (cx = Math.max(0, c0); cx <= Math.min(Math.floor((n - 1) / CS), c1); cx++) {
      if (!F.chSeen[cy * CWd + cx]) continue;
      var sx = DX(cx * CS, cy * CS) - CS * 32 * dz, sy = DY(cx * CS, cy * CS); if (sx > DW || sy > view || sx + CS * 64 * dz < 0 || sy + CS * 32 * dz < 0) continue;
      if (dz === 1) ctx.drawImage(chunk(F, cx, cy), Math.floor(sx), Math.floor(sy)); else ctx.drawImage(chunk(F, cx, cy), Math.floor(sx), Math.floor(sy), Math.ceil(CS * 64 * dz) + 1, Math.ceil((CS * 32 + 32) * dz) + 1);   /* v0.27: at the usual zoom a chunk is copied, not resampled */
    }
    // ---- stains, found traps, telegraphed blows: flat on the ground
    if (F.stains) for (i = 0; i < F.stains.length; i++) { q = F.stains[i]; if (!F.seen[Math.floor(q.y) * n + Math.floor(q.x)]) continue; ctx.fillStyle = 'rgba(' + (70 + q.v * 30 | 0) + ',6,8,0.6)'; ctx.beginPath(); ctx.ellipse(DX(q.x, q.y), DY(q.x, q.y), q.r * 32 * dz, q.r * 16 * dz, q.v * 3, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.ellipse(DX(q.x + q.r * 0.8, q.y - q.r * 0.3), DY(q.x + q.r * 0.8, q.y - q.r * 0.3), q.r * 12 * dz, q.r * 6 * dz, 0, 0, 6.2832); ctx.fill(); }
    if (g.drawLeashes) g.drawLeashes(ctx, DX, DY, dz);   /* v0.57: a chain lies on the floor, under whoever is on the end of it (src/held.js) */
    for (i = 0; i < F.traps.length; i++) { q = F.traps[i]; if (!q.found || q.sprung) continue; var tx2 = DX(q.x, q.y), ty2 = DY(q.x, q.y), tc = COY.trapSprite ? COY.trapSprite(q) : null;   /* v0.45: drawn as what it is (src/traps.js), not as a red ring with a cross in it */
      if (tc) { ctx.globalAlpha = F.sees(q.x, q.y) ? 1 : 0.55; sprite(ctx, tc, tx2, ty2); ctx.globalAlpha = 1; } else { ctx.strokeStyle = q.mine ? '#60c0ff' : '#ff4030'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx2, ty2, 13 * dz, 6.5 * dz, 0, 0, 6.2832); ctx.stroke(); } }
    /* v0.59: what is about to land on a patch of floor is not ringed. The floor there stirs: motes rise off it, more and brighter as it comes, and thickest where it will be worst. No outline, no disc */
    for (i = 0; i < g.zones.length; i++) { q = g.zones[i]; var zf = 1 - q.t / q.T, zn = Math.round(14 + q.r * q.r * 9), zt = (COY.clock || 0), zk; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q.c;
      for (zk = 0; zk < zn; zk++) { var zh = COY.hash2(zk * 7 + 3, Math.floor(q.x * 13 + q.y * 31), 77), zh2 = COY.hash2(zk * 5 + 1, Math.floor(q.x * 17 + q.y * 7), 78), za = zh * 6.2832, zr = Math.sqrt(zh2) * q.r * 0.96, zx = q.x + Math.cos(za) * zr, zy = q.y + Math.sin(za) * zr, ph = (zt * (0.9 + zh2 * 1.4) + zh * 5) % 1; if (zh > 0.25 + zf * 0.75) continue;
        var zs = (1.6 + zh2 * 1.6) * dz, lift = ph * (10 + 22 * zf) * dz; ctx.globalAlpha = (0.25 + 0.65 * zf) * (1 - ph * 0.8); ctx.fillRect(DX(zx, zy) - zs / 2, DY(zx, zy) - lift - zs / 2, zs, zs); if (zk % 3 === 0) { ctx.globalAlpha = 0.10 + 0.25 * zf; ctx.fillRect(DX(zx, zy) - 3 * dz, DY(zx, zy), 6 * dz, 1.2 * dz); } }
      ctx.restore(); }
    /* v0.59: where you are walking to is a small mark scratched on the floor, not a ring; and nothing at all is drawn under what you are fighting */
    if (p.path && !p.path.then && !p.tgt) { var mx0 = DX(p.path.x, p.path.y), my0 = DY(p.path.x, p.path.y); ctx.strokeStyle = 'rgba(255,230,160,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx0 - 5 * dz, my0); ctx.lineTo(mx0 + 5 * dz, my0); ctx.moveTo(mx0, my0 - 2.5 * dz); ctx.lineTo(mx0, my0 + 2.5 * dz); ctx.stroke(); }
    // ---- fog of memory, laid on the ground plane
    ctx.setTransform(32 * dz, 16 * dz, -32 * dz, 16 * dz, ox, oy); ctx.drawImage(fogCanvas(F), 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // ---- everything that stands up, sorted back to front
    pool.n = 0;
    for (d = Math.max(0, d0); d <= Math.min(2 * n - 2, d1); d++) for (x = Math.max(0, d - n + 1, Math.ceil((d + a0) / 2)); x <= Math.min(n - 1, d, Math.floor((d + a1) / 2)); x++) { y = d - x; i = y * n + x; if (!F.seen[i]) continue; var dr = F.doors[i]; if (dr && dr.found) { if (dr.state !== 'open') push(d + 1, 3, dr, x, y); } else if (F.wh[i]) push(d + 1, 1, null, x, y); }
    var vx0 = (d0 + a0) / 2 - 2, vx1 = (d1 + a1) / 2 + 2, vy0 = (d0 - a1) / 2 - 2, vy1 = (d1 - a0) / 2 + 2, inV = function (o) { return o.x > vx0 && o.x < vx1 && o.y > vy0 && o.y < vy1 && F.seen[Math.floor(o.y) * n + Math.floor(o.x)]; };
    for (i = 0; i < F.props.length; i++) { q = F.props[i]; if (!q.broken && inV(q)) push(q.x + q.y - (R3.PROP_FLAT[q.id] || 0), 2, q); }
    for (i = 0; i < F.objs.length; i++) { q = F.objs[i]; if (!q.gone && q.found !== false && inV(q)) push(q.x + q.y - 0.2, 4, q); }
    for (i = 0; i < F.items.length; i++) { q = F.items[i]; if (inV(q)) push(q.x + q.y - 0.3, 5, q); }
    for (i = 0; i < F.gold.length; i++) { q = F.gold[i]; if (inV(q)) push(q.x + q.y - 0.3, 6, q); }
    if (F.corpses) for (i = 0; i < F.corpses.length; i++) { q = F.corpses[i]; if (inV(q)) push(q.x + q.y - 0.45, 10, q); }
    for (i = 0; i < g.npcs.length; i++) { q = g.npcs[i]; if (!q.dead && inV(q)) push(q.x + q.y, 7, q); }
    for (i = 0; i < g.foes.length; i++) { q = g.foes[i]; if (!q.dead && q.x > vx0 && q.x < vx1 && q.y > vy0 && q.y < vy1 && g.canSee(q)) { push(q.x + q.y, 8, q); if (!q.seenOnce) { q.seenOnce = true; if (g.hostile(q) && !q.st.sleep) g.notice(q, true); } } }
    for (i = 0; i < g.allies.length; i++) { q = g.allies[i]; if (!q.dead && q !== p.mount) push(q.x + q.y, 8, q); }
    for (i = 0; i < g.projs.length; i++) { q = g.projs[i]; push(q.x + q.y, 11, q); }
    push(p.x + p.y + 0.01, 9, p);
    var list = pool.slice(0, pool.n).sort(function (u, v) { return u.d - v.d; }), wt = F.tex.w, hd = p.x + p.y;
    for (i = 0; i < list.length; i++) {
      q = list[i]; var o = q.o, px, py, c, lit = 1;
      switch (q.t) {
        case 1: x = q.a; y = q.b; px = DX(x, y); py = DY(x, y); var tall = F.wh[y * n + x] === 2, vr = (x * 5 + y * 3) & 3; lit = F.vis[y * n + x] ? 1 : 0.5;
          if (tall && x + y + 1 > hd && x + y - hd < 6 && Math.abs((x - y) - (p.x - p.y)) < 1.7) lit *= 0.35;
          ctx.globalAlpha = lit; if (tripOn && g.tripWall) { var twc = g.tripWall(F, x, y, tall, tr); if (tall) ctx.drawImage(twc, Math.floor(px - 32 * dz), Math.floor(py - R3.WH * dz), Math.ceil(64 * dz), Math.ceil((32 + R3.WH) * dz)); else ctx.drawImage(twc, Math.floor(px - 32 * dz), Math.floor(py - 14 * dz), Math.ceil(64 * dz), Math.ceil(46 * dz)); } else if (tall) ctx.drawImage(COY.wallVar ? COY.wallVar(F, x, y, wt) : wt[vr], Math.floor(px - 32 * dz), Math.floor(py - R3.WH * dz), Math.ceil(64 * dz), Math.ceil((32 + R3.WH) * dz)); else ctx.drawImage(lowTex.w[vr], Math.floor(px - 32 * dz), Math.floor(py - 14 * dz), Math.ceil(64 * dz), Math.ceil(46 * dz)); ctx.globalAlpha = 1; break;
        case 3: c = R3.prop(o.imp ? 'imp_' + o.imp : o.jailer && R3.propFn('jailerdoor') ? 'jailerdoor' : o.bars ? 'bars' : 'door', 0, o.vert ? 1 : 0); if (!c) break; if (tripOn && g.tripProp) c = g.tripProp('door', c) || c; ctx.globalAlpha = F.vis[q.b * n + q.a] ? 1 : 0.5; sprite(ctx, c, DX(q.a + 0.5, q.b + 0.5), DY(q.a + 0.5, q.b + 0.5)); ctx.globalAlpha = 1; break;
        case 2: c = R3.prop(o.id, o.v, o.rot); if (!c) break; if (tripOn && g.tripProp) c = g.tripProp(o.id, c) || c; px = DX(o.x, o.y); py = DY(o.x, o.y); ctx.globalAlpha = F.sees(o.x, o.y) ? 1 : 0.5; sprite(ctx, c, px, py); ctx.globalAlpha = 1;
          if ((o.id === 'torch' || o.id === 'campfire') && F.sees(o.x, o.y)) { var fl = COY.noise2(tr * 7 + o.x * 3, o.y, 3), fy = py - (o.id === 'torch' ? 60 : 12) * dz; ctx.globalCompositeOperation = 'lighter'; for (var k = 0; k < 3; k++) { ctx.fillStyle = ['rgba(255,90,20,0.8)', 'rgba(255,170,40,0.85)', 'rgba(255,240,170,0.9)'][k]; ctx.beginPath(); ctx.ellipse(px + (fl - 0.5) * 3 * dz, fy - k * 3 * dz - fl * 3 * dz, (7 - k * 2) * dz, (12 - k * 3) * dz * (0.8 + fl * 0.5), 0, 0, 6.2832); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
          break;
        case 4: px = DX(o.x, o.y); py = DY(o.x, o.y); var id = g.objPicId(o);
          c = R3.prop(id, o.stair || o.wallDoor ? o.v || 0 : 0, o.stair || o.wallDoor ? o.rot || 0 : 0);   /* v0.58: a door in a wall faces out of that wall, as a stair does */ if (c && tripOn && g.tripProp) c = g.tripProp(g.tripObjKey ? g.tripObjKey(o) : id, c, o.type === 'portal') || c; ctx.globalAlpha = F.sees(o.x, o.y) ? 1 : 0.55;
          if (o.type === 'portal' && o.kind === 'up') { var sh = ctx.createLinearGradient(0, py - 150 * dz, 0, py); sh.addColorStop(0, 'rgba(200,210,255,0)'); sh.addColorStop(1, 'rgba(200,210,255,0.16)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(px - 12 * dz, py - 150 * dz); ctx.lineTo(px + 12 * dz, py - 150 * dz); ctx.lineTo(px + 26 * dz, py + 6 * dz); ctx.lineTo(px - 26 * dz, py + 6 * dz); ctx.fill(); }
          if (c) sprite(ctx, c, px, py); if (o.type === 'portal' && !o.open && !o.wallDoor) { var gc = R3.prop(o.kind === 'gate' || o.kind === 'door' ? 'bars' : 'grate', 0, 0); if (gc) sprite(ctx, gc, px, py - (o.kind === 'up' ? 4 : 0) * dz); }
          ctx.globalAlpha = 1; break;
        case 5: px = DX(o.x, o.y); py = DY(o.x, o.y); c = COY.floorSprite && COY.floorSprite(o.it, g.run); if (c && tripOn && g.tripItem) c = g.tripItem(o.it) || c; var fz = 0.8 * (c && c.fs || 1); shadow(ctx, px, py, Math.max(0.07, Math.min(0.24, 0.2 * (c && c.fs || 1) + 0.03))); if (c) ctx.drawImage(c, Math.round(px - c.ax * dz * fz), Math.round(py - c.ay * dz * fz), c.width * dz * fz, c.height * dz * fz); else { c = Art.icon(o.it, g.run); ctx.drawImage(c, px - 11 * dz, py - 19 * dz, 22 * dz, 22 * dz); } if (o.it.shop) Tx(ctx, g.price(g.baseCost(o.it)) + 'g', px, py - 30 * dz, { size: 8 * S, align: 'center', color: '#ffd040' }); break;
        case 6: px = DX(o.x, o.y); py = DY(o.x, o.y); c = COY.goldSprite && COY.goldSprite(o.v || 1); if (c && tripOn && g.tripItem) c = g.tripItem({ k: 'gold' }) || c; if (c) { shadow(ctx, px, py, 0.16); ctx.drawImage(c, Math.round(px - c.ax * dz * 0.8), Math.round(py - c.ay * dz * 0.8), c.width * dz * 0.8, c.height * dz * 0.8); break; } for (var gk = 0; gk < 4; gk++) { ctx.fillStyle = gk % 2 ? '#ffe070' : '#d8a020'; ctx.beginPath(); ctx.ellipse(px + [-4, 3, 0, 5][gk] * dz, py - [0, 1, 4, -3][gk] * dz, 4 * dz, 2.2 * dz, 0, 0, 6.2832); ctx.fill(); } break;
        case 10: ctx.globalAlpha = 0.85; sprite(ctx, R3.frame(tripOn && g.tripModel ? g.tripModel(o, o.model) : o.model, 'dead', 0, o.dir), DX(o.x, o.y), DY(o.x, o.y)); ctx.globalAlpha = 1; break;
        case 7: if (o.shade) { /* v0.40: one that follows: a shape in the dark when you can see where it stands, and nothing at all when you cannot */ if (!F.sees(o.x, o.y)) break; ctx.globalAlpha = o.shade; py = actor(ctx, o, o.act === 'walk' ? 'walk' : 'idle', o.act === 'walk' ? (o.anim || 0) % 1 : 0); if (g.dist(o, p) < 4) Tx(ctx, '\u2666', DX(o.x, o.y), py - 4, { size: 8 * S, align: 'center', color: '#ffe060' }); break; }
        case 7: ctx.globalAlpha = F.sees(o.x, o.y) ? 1 : 0.5; py = actor(ctx, o, 'idle', 0, o.seated ? { sneak: 'sit', lift: 0 } : o.squat ? { sneak: 1 } : undefined); if (F.sees(o.x, o.y)) Tx(ctx, o.chained ? '(chained)' : '\u2666', DX(o.x, o.y), py - 4, { size: 8 * S, align: 'center', color: o.def.rar === 'miraculous' ? '#ff80ff' : '#ffe060' }); break;
        case 8: var act = o.st.sleep ? 'dead' : o.act === 'attack' ? 'attack' : o.act, f = o.act === 'attack' ? o.actT : o.anim; py = actor(ctx, o, act, f, { ghost: o.def.tags.indexOf('phantom') >= 0 || o.id === 'ghost' || o.id === 'frostwraith' }); marks(ctx, o, py + (o.st.sleep ? 40 * dz : 0)); if (o.def.boss || o.ally && o.life < 1e6) { /* named in the HUD */ } break;
        case 9: var pa = p.act ? (p.act.n === 'attack' ? 'attack' : p.act.n === 'cast' ? 'cast' : 'idle') : g.run.over && !g.run.won ? 'dead' : p.hurtT > 0 ? 'hurt' : p.moving ? 'walk' : 'idle', pf = p.act ? clamp(p.act.t / p.act.T, 0, 0.999) : p.anim, pswim = !p.mount && g.inDeep && g.inDeep() && pa !== 'dead'; if (pswim && pa !== 'cast') { pa = 'swim'; pf = p.moving ? p.anim * 0.55 : (COY.clock || 0) * 0.35; }
          if (p.mount) { p.mount.ang = p.ang; actor(ctx, p.mount, p.moving ? 'walk' : 'idle', p.mount.anim); }
          if (p.st.invis) ctx.globalAlpha = 0.4; if (p.slp && p.slp.on && pa === 'idle') pa = 'dead';   /* v0.23: asleep on a bed is lying on it */
          var rest = p.sit && p.sit.on ? p.sit : p.slp && p.slp.on ? p.slp : null; py = actor(ctx, p, pa, pf, { sneak: pswim || pa === 'attack' || pa === 'cast' || pa === 'dead' ? false : rest && rest.pose === 'sit' ? 'sit' : (p.sneak || p.sit || p.slp), lift: p.mount ? 30 : (rest && rest.h) || 0, swim: pswim, at: rest && rest.fx !== undefined ? [rest.fx, rest.fy] : null, model: pa === 'dead' && p.slp && p.slp.on ? abed(p.model) : null }); marks(ctx, p, py - (p.mount ? 30 * dz : 0)); g.heroTop = py; break;
        case 11: px = DX(o.x, o.y); py = DY(o.x, o.y) - 48 * dz; var tl = 0.05, bx2 = DX(o.x - o.vx * tl, o.y - o.vy * tl), by2 = DY(o.x - o.vx * tl, o.y - o.vy * tl) - 48 * dz; if (o.glow) { ctx.globalCompositeOperation = 'lighter'; var gg = ctx.createRadialGradient(px, py, 0, px, py, 16 * dz); gg.addColorStop(0, o.col); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.fillRect(px - 16 * dz, py - 16 * dz, 32 * dz, 32 * dz); ctx.globalCompositeOperation = 'source-over'; } ctx.strokeStyle = o.col; ctx.lineWidth = (o.glow ? 4 : 2) * dz; ctx.beginPath(); ctx.moveTo(bx2, by2); ctx.lineTo(px, py); ctx.stroke(); break;
      }
    }
    // ---- effects in the air
    for (i = 0; i < g.fx.length; i++) { q = g.fx[i]; var ff = 1 - q.t / q.T, fx0 = DX(q.x, q.y), fy0 = DY(q.x, q.y);
      if (q.k === 'slash') { ctx.strokeStyle = 'rgba(255,255,240,' + (1 - ff) + ')'; ctx.lineWidth = 3 * dz; ctx.beginPath(); for (var sa = -1; sa <= 1.01; sa += 0.2) { var aa = q.a + sa * (0.3 + ff), sxp = DX(q.x + Math.cos(aa) * q.r, q.y + Math.sin(aa) * q.r), syp = DY(q.x + Math.cos(aa) * q.r, q.y + Math.sin(aa) * q.r) - 40 * dz; if (sa === -1) ctx.moveTo(sxp, syp); else ctx.lineTo(sxp, syp); } ctx.stroke(); }
      else if (q.k === 'boom') { /* v0.59: a flash on the floor that swells and goes, with no hoop running out from it */ var br = Math.max(2, q.r * 45 * dz * (0.45 + 0.55 * ff)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(fx0, fy0); ctx.scale(1, 0.5); var bg = ctx.createRadialGradient(0, 0, 0, 0, 0, br); ctx.globalAlpha = Math.max(0, 1 - ff) * 0.75; bg.addColorStop(0, q.c); bg.addColorStop(0.55, q.c); bg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = bg; ctx.fillRect(-br, -br, br * 2, br * 2); ctx.restore(); }
      else if (q.k === 'splash') { if (COY.data.SPLASH) COY.data.SPLASH.draw(ctx, q, fx0, fy0, dz); }
      else if (q.k === 'ray') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = q.c; ctx.globalAlpha = 1 - ff; ctx.lineWidth = 4 * dz; ctx.beginPath(); ctx.moveTo(fx0, fy0 - 46 * dz); ctx.lineTo(DX(q.x1, q.y1 === undefined ? q.y : q.y1), DY(q.x1, q.y1 === undefined ? q.y : q.y1) - 46 * dz); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
    for (i = 0; i < g.parts.length; i++) { q = g.parts[i]; ctx.fillStyle = q.c; ctx.globalAlpha = clamp(q.t * 3, 0, 1); var ps = (q.c === '#a01818' ? 3.5 : 2.5) * dz; ctx.fillRect(DX(q.x, q.y) - ps / 2, DY(q.x, q.y) - q.z * 39 * dz - ps / 2, ps, ps); } ctx.globalAlpha = 1;
    // ---- mist: it drifts only while time moves
    var md = (MIST[F.def.style] || 0.3) + (D.WEATHER[g.weather()].vis < 0 ? 0.5 : 0), wd = g.run.clim.wind, mcol = F.def.style === 'lab' ? 0 : 1;
    if (md > 0.05) { /* v0.27: the mist is soft, so it is drawn at a quarter of the size and laid over the view once: it was the heaviest thing drawn, 22 blobs each near the size of the screen */ if (!mistL) { mistL = G.mk(DW >> 2, DH >> 2); mistL.x = mistL.getContext('2d'); } var mx2 = mistL.x; mx2.setTransform(1, 0, 0, 1, 0, 0); mx2.globalCompositeOperation = 'source-over'; mx2.globalAlpha = 1; mx2.clearRect(0, 0, DW >> 2, DH >> 2); mx2.setTransform(0.25, 0, 0, 0.25, 0, 0); mx2.globalCompositeOperation = 'lighter'; var mAny = false; for (i = 0; i < 22; i++) { var hx = COY.hash2(i, 3, 11) * 44, hy = COY.hash2(i, 9, 11) * 44, mx = ((hx + tr * (0.25 + Math.cos(wd.a) * wd.s * 1.5 + i * 0.01) + (g.mistSeed || 0)) % 44 + 44) % 44 - 22, my = ((hy + tr * (0.12 + Math.sin(wd.a) * wd.s * 1.5)) % 44 + 44) % 44 - 22, msx = DX(Math.floor(g.cam.x / 44) * 44 + 22 + mx, Math.floor(g.cam.y / 44) * 44 + 22 + my), msy = DY(Math.floor(g.cam.x / 44) * 44 + 22 + mx, Math.floor(g.cam.y / 44) * 44 + 22 + my), msc = (2.4 + (i % 4) * 0.9) * dz; if (msx < -400 || msx > DW + 400 || msy < -200 || msy > view + 200) continue; mx2.globalAlpha = clamp(md * (0.15 + 0.08 * Math.sin(tr * 0.3 + i)), 0, 0.32); mAny = true;   /* v0.21: mist and foul air are a dimness in the room, not a glare */ mx2.drawImage(mist[i % 3], msx - 128 * msc, msy - 64 * msc - 20 * dz, 256 * msc, 128 * msc); } /* v0.39: where there is dark to lay over the view as well, the mist goes into that layer and the two are laid as one */ mistIn = mAny && g.darkness() > 0.03; if (mAny && !mistIn) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(mistL, 0, 0, DW, DH); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (!mcol) { ctx.fillStyle = 'rgba(40,120,30,0.035)'; ctx.fillRect(0, 0, DW, view); } }
    // ---- weather
    var wid = g.weather(), wdef = D.WEATHER[wid];
    if (F.def.out && (wdef.wet || /snow|blizzard|rain|storm/.test(wid))) { var snow = /snow|blizzard/.test(wid), cnt = /storm|blizzard/.test(wid) ? 260 : 130; ctx.strokeStyle = snow ? 'rgba(220,226,240,0.5)' : 'rgba(150,170,205,0.28)'; ctx.fillStyle = 'rgba(220,226,240,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (i = 0; i < cnt; i++) { var rx = (COY.hash2(i, 1, 5) * DW + tr * (snow ? 60 : 180) * (0.5 + wd.s) * Math.cos(wd.a) + i * 7) % DW, ry = (COY.hash2(i, 2, 5) * view + tr * (snow ? 110 : 1500) * (0.7 + COY.hash2(i, 4, 5) * 0.6)) % view; if (rx < 0) rx += DW; if (snow) ctx.fillRect(rx, ry, 3, 3); else { ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 26); } } ctx.stroke(); }
    if (wid === 'spores') { ctx.fillStyle = 'rgba(150,200,130,0.3)'; for (i = 0; i < 70; i++) ctx.fillRect((COY.hash2(i, 1, 6) * DW + Math.sin(tr * 0.7 + i) * 30) % DW, (COY.hash2(i, 2, 6) * view + tr * 14) % view, 2, 2); }
    if (wid === 'fumes' || wid === 'ashfall') { ctx.fillStyle = wid === 'fumes' ? 'rgba(70,84,30,0.10)' : 'rgba(60,54,50,0.12)'; ctx.fillRect(0, 0, DW, view); }
    if (wid === 'radstorm') { ctx.fillStyle = 'rgba(110,200,60,0.045)'; ctx.fillRect(0, 0, DW, view); }
    // ---- the light map: darkness with holes burned in it by every flame
    var dark = g.darkness(), LW = DW >> 2, LH = DH >> 2;
    if (dark > 0.03) {
      if (!light) { light = G.mk(LW, LH); light.x = light.getContext('2d'); } var lx = light.x, nb = F.def.out; lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, LW, LH); lx.fillStyle = nb ? 'rgba(6,8,26,' + clamp(dark * 0.95, 0, 0.82) + ')' : 'rgba(4,3,10,' + clamp(dark * 0.92, 0, 0.84) + ')'; lx.fillRect(0, 0, LW, LH); lx.globalCompositeOperation = 'destination-out';
      var hole = function (wx, wy, r, a) { var hx2 = DX(wx, wy) / 4, hy2 = (DY(wx, wy) - 30 * dz) / 4, rr = r * 40 * dz / 4; if (hx2 < -rr || hx2 > LW + rr || hy2 < -rr || hy2 > LH + rr) return; lx.globalAlpha = a > 1 ? 1 : a; lx.drawImage(holePic(), hx2 - rr, hy2 - rr * 0.66, rr * 2, rr * 1.32); lx.globalAlpha = 1; };
      hole(p.x, p.y, Math.max(p.d.light * 1.3, 6.2) * (0.97 + (p.d.light ? COY.noise2(tr * 6, 1, 2) * 0.06 : 0)), p.d.light ? 1 : 0.85);
      for (i = 0; i < F.lights.length; i++) { q = F.lights[i]; if (F.seen[Math.floor(q.y) * n + Math.floor(q.x)]) hole(q.x, q.y, q.r * (q.fire ? 0.9 + COY.noise2(tr * 6 + i * 9, i, 4) * 0.2 : 1), 0.95); }
      for (i = 0; i < g.projs.length; i++) if (g.projs[i].glow) hole(g.projs[i].x, g.projs[i].y, 2.5, 0.8);
      /* v0.46: whatever is on fire lights the ground round it */ for (i = 0; i < g.foes.length; i++) { q = g.foes[i]; if (!q.dead && (q.torch || q.st && q.st.burn) && F.sees(q.x, q.y)) hole(q.x, q.y, (q.torch ? 4.6 : 2.6) * (0.9 + COY.noise2(tr * 8 + i, i, 6) * 0.2), 0.8); }
      for (i = 0; i < g.fx.length; i++) if (g.fx[i].k === 'boom') hole(g.fx[i].x, g.fx[i].y, g.fx[i].r * 2, 0.9);
      if (mistIn && mistL) { /* the mist is dimmed by the dark exactly as it was when it lay beneath it: what the dark covers is taken out of the mist first, both at a quarter size */ var mq = mistL.x; mq.setTransform(1, 0, 0, 1, 0, 0); mq.globalAlpha = 1; mq.globalCompositeOperation = 'destination-out'; mq.drawImage(light, 0, 0); mq.globalCompositeOperation = 'source-over'; lx.globalCompositeOperation = 'lighter'; lx.drawImage(mistL, 0, 0, LW, LH); lx.globalCompositeOperation = 'source-over'; }
      ctx.drawImage(light, 0, 0, DW, DH);
      ctx.globalCompositeOperation = 'lighter'; for (i = 0; i < F.lights.length; i++) { q = F.lights[i]; if (!F.sees(q.x, q.y)) continue; var gx2 = DX(q.x, q.y), gy2 = DY(q.x, q.y) - 40 * dz, gr2 = q.r * 26 * dz; if (gx2 < -gr2 || gx2 > DW + gr2 || gy2 < -gr2 || gy2 > view + gr2) continue; ctx.drawImage(glowPic(q.c), gx2 - gr2, gy2 - gr2, gr2 * 2, gr2 * 2); }
      for (i = 0; i < g.foes.length; i++) { q = g.foes[i]; if (!q.dead && (q.torch || q.st && q.st.burn) && F.sees(q.x, q.y)) { var bg = (q.torch ? 3.4 : 2.6) * 26 * dz; ctx.drawImage(glowPic(BURNC), DX(q.x, q.y) - bg, DY(q.x, q.y) - 30 * dz - bg, bg * 2, bg * 2); } }
      if (g.drawHeroLight) g.drawHeroLight(ctx, DX, DY, dz, tr, glowPic);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (g.drawHeroFlame) g.drawHeroFlame(ctx, dz, tr);
    if (p.st.halluc && (tripOn || !g.tripSee)) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'hsla(' + ((tr * 90) % 360) + ',90%,50%,0.12)'; ctx.fillRect(0, 0, DW, view); ctx.globalCompositeOperation = 'source-over'; }
    if (p.cold > 0.3) { ctx.fillStyle = 'rgba(150,200,255,' + (p.cold - 0.3) * 0.25 + ')'; ctx.fillRect(0, 0, DW, view); }
    if (g.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + clamp(g.flash, 0, 0.8) + ')'; ctx.fillRect(0, 0, DW, view); }
    var sk = g.sickStage ? g.sickStage() : -1; if (sk > 0 && !g.run.over) { var sg = ctx.createRadialGradient(DW / 2, view / 2, view * (sk > 1 ? 0.3 : 0.42), DW / 2, view / 2, view * 1.0); sg.addColorStop(0, 'rgba(60,80,20,0)'); sg.addColorStop(1, 'rgba(70,96,24,' + ((sk > 1 ? 0.3 : 0.18) + Math.sin(tr * 1.3) * 0.05).toFixed(3) + ')'); ctx.fillStyle = sg; ctx.fillRect(0, 0, DW, view); }   /* v0.27: the rot shows at the edges of sight */
    if (p.hp < p.d.maxHp * 0.3 && !g.run.over) { var hg = ctx.createRadialGradient(DW / 2, view / 2, view * 0.35, DW / 2, view / 2, view * 0.95); hg.addColorStop(0, 'rgba(120,0,0,0)'); hg.addColorStop(1, 'rgba(150,0,0,' + (0.28 + Math.sin(Date.now() / 300) * 0.08) + ')'); ctx.fillStyle = hg; ctx.fillRect(0, 0, DW, view); }
    // ---- floating numbers, and whatever is under the cursor
    for (i = 0; i < g.texts.length; i++) { q = g.texts[i]; Tx(ctx, q.s, DX(q.x, q.y), DY(q.x, q.y) - (86 + q.z * 40) * dz, { size: (q.big ? 13 : 10) * S, kind: q.big ? 'title' : 'sans', align: 'center', color: q.c, alpha: clamp(q.t * 2.5, 0, 1) }); }
    ctx.restore();
    if (g.speech && g.heroTop !== undefined) { var lines = G.wrap ? null : null, sw = Math.min(260, 20 + g.speech.s.length * 5.4), sxp2 = clamp(W / 2 + ((p.x - g.cam.x) - (p.y - g.cam.y)) * 32 * g.zoom, sw / 2 + 6, W - sw / 2 - 6), syp2 = g.heroTop / S - 30; G.panel(ctx, sxp2 - sw / 2, syp2 - 14, sw, 26, { fill: 'rgba(12,8,16,0.86)' }); Tx(ctx, '\u201c' + g.speech.s + '\u201d', sxp2, syp2 - 6, { size: 10, kind: 'serif', align: 'center', color: '#f0e4c0', maxw: sw - 12 }); }
    var hv = !g.overlay && !g.dialog && UI_ok() ? g.pick(COY.ui.mx, COY.ui.my) : null; g.hover = hv;
    if (hv) { var nm = hv.self ? 'You (click to speak)' : hv.foe ? (tripOn && g.tripLabel ? g.tripLabel(hv) : p.st.halluc && !g.tripSee && g.hallName ? g.hallName(hv.foe) : hv.foe.n + (hv.foe.elite && g.eliteLine ? '  \u00b7  ' + g.eliteLine(hv.foe) : '')) + (hv.foe.carries && D.ITEMS[hv.foe.carries] && D.ITEMS[hv.foe.carries].cls === 'key' ? '  (carries a key)' : '') + (g.hostile(hv.foe) ? '' : ' (not hostile)') : tripOn && g.tripLabel && (hv.npc || hv.obj || hv.item || hv.door) ? g.tripLabel(hv) : hv.npc ? hv.npc.n : hv.obj ? objName(hv.obj) : hv.item ? g.itemName(hv.item.it) : hv.door ? 'locked door' : null;   /* v0.52: while he hallucinates, a thing under the mouse is called the solid it has become */ if (nm) { var tw = nm.length * 5.6 + 14; G.panel(ctx, clamp(COY.ui.mx + 12, 2, W - tw - 2), COY.ui.my - 22, tw, 18, { fill: 'rgba(8,6,12,0.85)' }); Tx(ctx, nm, clamp(COY.ui.mx + 12, 2, W - tw - 2) + 7, COY.ui.my - 18, { size: 10, color: hv.foe && hv.foe.elite && !tripOn ? g.eliteCol(hv.foe) : hv.foe && g.hostile(hv.foe) ? '#ff8060' : '#e8d8b0' }); } }
    /* v0.60: what lies under a screen cannot be pressed through it. The panel along the bottom is drawn first and so had first refusal of every click: with the pack open, a press on Drop landed on whatever technique sat on the bar beneath it, and the item stayed in the pack. While a screen, a shop, a choice or a talk is up, only the row of buttons along the very top still answers */
    R3.slow = undefined; var ui0 = COY.ui, under = ((g.overlay && g.overlay !== 'aim' && g.overlay !== 'lob') || g.shop || g.choices || g.dialog || (g.modal && g.modal())) && ui0.my > 22,   /* aiming a wand or a throw is not a screen: the world is still what is being pressed */ uc = ui0.clicked, ur = ui0.rclicked; if (under) { ui0.clicked = false; ui0.rclicked = false; } g.drawHud(ctx); if (under) { ui0.clicked = uc; ui0.rclicked = ur; } g.drawOverlays(ctx);
  };
  function UI_ok() { var u = COY.ui; return u.my > 24 && u.my < g.HUD_Y && u.mx > 0 && u.mx < W; }
  /* which picture an object is drawn with (also asked by src/trip.js, so that a thing's solid and its name agree) */
  g.objPicId = function (o) { return o.type === 'portal' ? (o.stair ? (o.kind === 'up' ? 'stairup' : 'stairdown') : o.kind === 'up' ? 'ladderup' : o.kind === 'down' || o.kind === 'secret' ? 'ladderdown' : 'gate') : o.type === 'chest' ? (o.open ? 'chestopen' : 'chest') : o.type === 'lever' ? (o.on ? 'leveron' : 'lever') : OBJP[o.type]; };
  function objName(o) { return o.type === 'portal' && (o.entry || o.wdLabel) ? (o.entry || o.wdLabel) + ' ' + g.portalName(o) + (o.open ? '' : ' (barred)') : o.type === 'portal' ? (o.stair ? (o.kind === 'up' ? 'Stair up to ' : 'Stair down to ') : o.kind === 'up' ? 'Ladder up to ' : o.kind === 'down' ? 'Ladder down to ' : o.kind === 'secret' ? 'Hidden trapdoor to ' : 'Way to ') + g.portalName(o) + (o.open ? '' : ' (barred)') : o.type === 'chest' ? (o.open ? 'empty chest' : 'chest') : o.type === 'grave' ? 'grave of ' + o.bones.name : o.type; }
  g.objName = objName;
  g.renderStats = function () { return { chunks: chunkN, pool: pool.n }; };
})(typeof window !== 'undefined' ? window : globalThis);
