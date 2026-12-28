/* CRIMES OF YORE — screens2.js: Character creation (every option reshapes the generated body, live)
   and "Game Design": a browsable mirror of the design doc, section by section. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, R = COY.raster, Art = COY.art, UI = COY.ui, g = COY.game, T = G.text, S = COY.states, W = COY.W, H = COY.H;

  // ------------------------------------------------------------ 1.) Realize your mental disposition  2.) Evaluate your physical disposition
  var C = S.create = {
    enter: function () {
      if (!this.rng) { this.rng = COY.RNG((Date.now() ^ (Math.random() * 1e9)) >>> 0); this.cat = 0; this.leaf = D.CRIMES[0].groups[0].subs[0].id; this.know = 0; this.diff = 1; this.name = D.randName(this.rng); this.body = COY.rollBody(this.rng); this.look = { skin: this.rng.int(0, 5), hair: this.rng.int(0, 5) }; }
      this.seed = String(this.rng.int(100000, 999999)); this.focus = null; this.t = 0; this.model = null; this.key = ''; this.spent = this.spent || {}; if (COY.audio.roomMusic) COY.audio.roomMusic(null); COY.audio.wind(0.1);
    },
    legal: function () { var ok = D.knowFor(this.leaf), i; if (ok.indexOf(D.SCHOOLS[this.know].id) < 0) for (i = 0; i < D.SCHOOLS.length; i++) if (D.SCHOOLS[i].id === ok[0]) { this.know = i; break; } },   // a crime change may leave a trade that crime does not allow: move to the first it does
    cfg: function () { if (!this.rng) this.enter(); this.legal(); var b = this.body, at = D.classBase(this.leaf, D.SCHOOLS[this.know].id), k; for (k in this.spent) at[k] += this.spent[k]; return { seed: this.seed, name: this.name || 'Nameless', crime: this.leaf, know: D.SCHOOLS[this.know].id, attrs: at, spent: JSON.parse(JSON.stringify(this.spent)), neg: D.withTie(b.neg, this.leaf), look: { skin: this.look.skin, hair: this.look.hair, style: this.look.style || 0, beard: this.look.beard || 0 }, diff: this.diff }; },
    update: function (dt) {
      this.t += dt; if (COY.audio.jailAmb) COY.audio.jailAmb(D.sevOf(this.leaf));   // what you can hear from where they are keeping you
      if (this.focus) { var v = this[this.focus]; if (COY.typed) v = (v + COY.typed).slice(0, this.focus === 'name' ? 28 : 12); if (COY.pressed.backspace) v = v.slice(0, -1); this[this.focus] = v; if (COY.pressed.enter || COY.pressed.escape) { this.focus = null; COY.pressed.enter = COY.pressed.escape = false; } }
      else if (COY.pressed.escape) COY.setState('menu');
    },
    field: function (ctx, x, y, w, label, key) { T(ctx, label, x, y - 11, { size: 8, color: '#8a8490' }); var foc = this.focus === key; if (UI.button(ctx, x, y, w, 22, this[key] + (foc && Math.sin(this.t * 8) > 0 ? '_' : ''), { id: 'field_' + key, align: 'left', size: 10, kind: 'mono', sel: foc })) this.focus = foc ? null : key; },
    draw: function (ctx) {
      this.legal(); var i, self = this, cat = D.CRIMES[this.cat], leaf = D.crimeLeaf(this.leaf), sch = D.SCHOOLS[this.know], b = this.body, cfg = this.cfg(), tip = null;
      var key = JSON.stringify([cfg.crime, cfg.know, cfg.attrs, cfg.neg, cfg.look]); if (key !== this.key) { this.key = key; this.small = COY.r3.model('human', R.lookFromCfg(cfg, COY.startEq(cfg)), 1.9); this.changed = this.t; }
      G.backdrop(ctx, this.t + 30); ctx.fillStyle = 'rgba(4,2,8,0.8)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, 'REALIZE YOUR DISPOSITION', W / 2, 24, 22);
      // ---- crime
      G.panel(ctx, 8, 44, 318, 448, { gold: true, dark: 0.25 }); T(ctx, 'WHAT WAS YOUR CRIME?', 18, 52, { size: 9, color: '#ff9070' }); T(ctx, 'severity 1-5', 316, 52, { size: 8, align: 'right', color: '#8a8490' });
      for (i = 0; i < D.CRIMES.length; i++) if (UI.button(ctx, 16 + (i % 3) * 102, 66 + Math.floor(i / 3) * 26, 99, 23, D.CRIMES[i].n, { sel: i === this.cat, id: 'crime' + i, size: 12 })) { this.cat = i; this.leaf = D.CRIMES[i].groups[0].subs[0].id; }
      var y = 124, li = 0;
      cat.groups.forEach(function (gr) {
        if (cat.groups.length > 1) { T(ctx, gr.n, 20, y + 2, { size: 9, kind: 'serif', color: '#c8a868' }); y += 15; }
        gr.subs.forEach(function (sb) { if (UI.button(ctx, 28, y, 286, 19, sb.n, { sel: sb.id === self.leaf, id: 'leaf' + (li++), size: 11, align: 'left' })) self.leaf = sb.id; var sv = D.sevOf(sb.id), pp = ''; for (var q5 = 1; q5 <= 5; q5++) pp += q5 <= sv ? '\u25cf' : '\u25cb'; T(ctx, pp + ' ' + sv, 308, y + 5, { size: 8, align: 'right', color: ['', '#a8a090', '#d8c088', '#ffb070', '#ff8060', '#ff5040'][sv] }); y += 20; });
      });
      y = Math.max(y + 6, 320); T(ctx, cat.d, 18, y, { size: 9, kind: 'serif', color: '#a8a0b0' });
      T(ctx, leaf.perk, 18, y + 18, { size: 13, kind: 'serif', color: '#ffe9a0' }); var hh = G.wrap(ctx, leaf.d, 18, y + 36, 300, 12, { size: 9, color: '#c8c0a8' });
      var mods = [], k; [cat.mods, leaf.mods || {}].forEach(function (m) { for (k in m) mods.push((m[k] > 0 ? '+' : '') + m[k] + ' ' + k.toUpperCase()); }); for (k in (leaf.sk || {})) mods.push(D.SKILLS[k].n + ' ' + leaf.sk[k]);
      G.wrap(ctx, mods.join('   '), 18, y + 40 + hh, 300, 12, { size: 9, kind: 'mono', color: '#a0d0ff' });
      // ---- the body, live, in the cell its crime has earned it, facing you
      var sev = D.sevOf(this.leaf), SI = D.SEV_INFO[sev];
      G.panel(ctx, 332, 44, 296, 236, { inset: true, fill: '#060508' });
      ctx.save(); ctx.beginPath(); ctx.rect(334, 46, 292, 232); ctx.clip();
      var Z = 1.9, hw = 16 * Z, hh = 8 * Z, cx = 480, cy = 170, ti, tj, ds, NC = 2.5, wallH = 62 * Z / 1.9 + 10, dim = [1, 0.92, 0.8, 0.66, 0.5][sev - 1], warm = sev >= 4 ? [1.25, 0.8, 0.7] : [1.16, 0.98, 0.9], PX = function (i2, j2) { return cx + (i2 - j2) * hw; }, PY = function (i2, j2) { return cy + (i2 + j2) * hh; },
        half = function (c2, x2, y2, k2) { k2 = (k2 || 1) * Z / 2; if (c2) ctx.drawImage(c2, x2 - c2.ax * k2, y2 - c2.ay * k2, c2.width * k2, c2.height * k2); };
      for (ds = -10; ds <= 10; ds++) for (ti = -5; ti <= 5; ti++) { tj = ds - ti; if (tj < -5 || tj > 5) continue; var inCell = Math.abs(ti) <= 2 && Math.abs(tj) <= 2, tx = PX(ti, tj), ty = PY(ti, tj), lit = COY.clamp(1.25 - Math.hypot(ti + 1.2, tj + 1.6) / 5.5, 0.05, 1) * dim * (inCell ? 1 : 0.5) * (0.95 + 0.05 * Math.sin(this.t * 9 + ti)), hv = COY.hash2(ti + 40, tj + 40, 9), base = 60 + hv * 30;
        if (ti < -2 || tj < -2) continue;   // behind the back walls
        ctx.fillStyle = 'rgb(' + Math.round(base * lit * warm[0]) + ',' + Math.round(base * lit * warm[1]) + ',' + Math.round(base * lit * warm[2]) + ')'; ctx.beginPath(); ctx.moveTo(tx, ty - hh); ctx.lineTo(tx + hw, ty); ctx.lineTo(tx, ty + hh); ctx.lineTo(tx - hw, ty); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1; ctx.stroke();
        if (sev >= 4 && hv > 0.7 && inCell) { ctx.fillStyle = 'rgba(90,8,12,0.5)'; ctx.beginPath(); ctx.ellipse(tx, ty, 9, 4, 0, 0, 6.2832); ctx.fill(); } }
      // the two back walls, and what the last tenants left on them
      var wl = function (i0, j0, i1, j1, shade) { var x0 = PX(i0, j0), y0 = PY(i0, j0), x1 = PX(i1, j1), y1 = PY(i1, j1), k3; ctx.fillStyle = 'rgb(' + Math.round(46 * shade * dim * warm[0]) + ',' + Math.round(42 * shade * dim) + ',' + Math.round(50 * shade * dim) + ')'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - wallH); ctx.lineTo(x0, y0 - wallH); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; for (k3 = 1; k3 < 5; k3++) { ctx.beginPath(); ctx.moveTo(x0, y0 - wallH * k3 / 5); ctx.lineTo(x1, y1 - wallH * k3 / 5); ctx.stroke(); } for (k3 = 0; k3 < 10; k3++) { var q3 = (k3 + 0.5) / 10, r3 = k3 % 5; ctx.beginPath(); ctx.moveTo(x0 + (x1 - x0) * q3, y0 + (y1 - y0) * q3 - wallH * r3 / 5); ctx.lineTo(x0 + (x1 - x0) * q3, y0 + (y1 - y0) * q3 - wallH * (r3 + 1) / 5); ctx.stroke(); } };
      wl(-NC, NC, -NC, -NC, 0.8); wl(-NC, -NC, NC, -NC, 1.1);
      ctx.strokeStyle = 'rgba(226,220,200,' + (0.5 * dim + 0.2) + ')'; ctx.lineWidth = 1; for (i = 0; i < 6 + sev * 6; i++) { var gq = 0.18 + (i % 15) * 0.045 + Math.floor((i % 15) / 5) * 0.02, gr = Math.floor(i / 15), gx = PX(-NC, -NC) + (PX(NC, -NC) - PX(-NC, -NC)) * gq, gy = PY(-NC, -NC) + (PY(NC, -NC) - PY(-NC, -NC)) * gq - wallH * (0.62 - gr * 0.2); ctx.beginPath(); if (i % 5 === 4) { ctx.moveTo(gx - 16, gy - 8); ctx.lineTo(gx + 1, gy + 4); } else { ctx.moveTo(gx, gy); ctx.lineTo(gx + 1, gy - 12); } ctx.stroke(); }
      if (sev >= 3) { ctx.fillStyle = 'rgba(150,22,26,' + (0.5 + 0.1 * sev) + ')'; var ex2 = PX(-NC, 0.4), ey2 = PY(-NC, 0.4) - wallH * 0.55; ctx.beginPath(); ctx.ellipse(ex2, ey2, 13, 7, -0.46, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#0a0608'; ctx.beginPath(); ctx.arc(ex2, ey2, 3.4, 0, 6.2832); ctx.fill(); }
      var cyc = (this.t % 10), act = cyc < 6 ? 'idle' : cyc < 8.5 ? 'walk' : sev >= 4 ? 'idle' : 'attack', f = act === 'walk' ? this.t * 1.3 : act === 'attack' ? ((this.t * 1.4) % 1) : 0, sd = this.spin !== undefined ? this.spin : 2;   // 2: facing the screen
      var SC = [[['torch', -2.4, -1.4], ['strawpile', -1.4, -1.2], ['bucket', 1.7, -1.7], ['strawpile', 0.9, 1.5], ['barrel', -1.7, 1.5]],
        [['torch', -2.4, -1.4], ['bed', -1.6, -0.6], ['bucket', 1.7, -1.7], ['strawpile', 1.2, 1.3]],
        [['torch', -2.4, -1.6], ['strawpile', -1.4, -1.1], ['shackles', 1.4, -1.5], ['bones', 1.4, 1.4], ['ballchain', 0.25, 0.1]],
        [['shackles', -1.5, -1.2], ['skullpile', 1.6, -1.6], ['bloodpool', 0.9, 1.3], ['bones', -1.5, 1.5], ['ballchain', 0.25, 0.1], ['brazier', 3.9, 0.9], ['ossuary', 0.6, 4.2]],
        [['skullpile', -1.6, -1.4], ['shackles', 1.5, -1.5], ['bloodpool', 0.8, 1.0], ['bones', -1.4, 1.5], ['ballchain', 0.25, 0.1], ['brazier', 0.9, 4.0], ['gallows', 4.1, 0.4]]][sev - 1];
      var scene = SC.concat([['HERO', 0, 0]]).sort(function (u, v2) { return (u[1] + u[2]) - (v2[1] + v2[2]); });
      for (i = 0; i < scene.length; i++) { var q = scene[i], qx = PX(q[1], q[2]), qy = PY(q[1], q[2]); if (q[0] === 'HERO') { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 17, 7, 0, 0, 6.2832); ctx.fill(); ctx.imageSmoothingEnabled = true; var hc = COY.r3.frame(this.small, act, f, sd); ctx.drawImage(hc, cx - hc.ax / 2, cy - hc.ay / 2, hc.width / 2, hc.height / 2);
          if (sev >= 4) { ctx.strokeStyle = 'rgba(70,72,84,0.95)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 2]); ctx.beginPath(); ctx.moveTo(PX(-NC, -0.8), PY(-NC, -0.8) - wallH * 0.7); ctx.quadraticCurveTo(cx - 40, cy - 30, cx - 9, cy - 44); ctx.moveTo(PX(-0.8, -NC), PY(-0.8, -NC) - wallH * 0.7); ctx.quadraticCurveTo(cx + 36, cy - 34, cx + 9, cy - 44); if (sev >= 5) { ctx.moveTo(PX(-NC, -NC), PY(-NC, -NC) - wallH * 0.9); ctx.quadraticCurveTo(cx - 4, cy - 70, cx, cy - 66); } ctx.stroke(); ctx.setLineDash([]); } }
        else half(COY.r3.prop(q[0], 0, 0), qx, qy); }
      // the light they allow you
      if (sev <= 3) { var fx = PX(-2.4, sev === 3 ? -1.6 : -1.4), fy = PY(-2.4, -1.5) - 54, fl2 = 0.8 + 0.2 * Math.sin(this.t * 13) * Math.sin(this.t * 7.3), tg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 90); tg.addColorStop(0, 'rgba(255,176,80,' + (0.3 * fl2 * dim).toFixed(2) + ')'); tg.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = tg; ctx.fillRect(334, 46, 292, 232); ctx.fillStyle = 'rgba(255,140,40,0.95)'; ctx.beginPath(); ctx.ellipse(fx, fy - 1, 4, 7.5 * fl2, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = 'rgba(255,236,150,0.95)'; ctx.beginPath(); ctx.ellipse(fx, fy, 2, 4 * fl2, 0, 0, 6.2832); ctx.fill(); }
      else { var bg = ctx.createRadialGradient(PX(2.5, 2.5), PY(2.5, 2.5) - 20, 4, PX(2.5, 2.5), PY(2.5, 2.5) - 20, 150); bg.addColorStop(0, 'rgba(255,70,30,' + (0.2 + 0.05 * Math.sin(this.t * 5)).toFixed(2) + ')'); bg.addColorStop(1, 'rgba(255,60,20,0)'); ctx.fillStyle = bg; ctx.fillRect(334, 46, 292, 232); }
      // what stands between you and the passage
      var edge = function (i0, j0, i1, j1) { var x0 = PX(i0, j0), y0 = PY(i0, j0), x1 = PX(i1, j1), y1 = PY(i1, j1), nb = sev === 1 ? 4 : sev === 2 ? 7 : sev === 3 ? 9 : 11, bh = sev === 1 ? 26 : wallH, k4;
        if (sev === 1) { ctx.strokeStyle = '#5a3e26'; ctx.lineWidth = 4; for (k4 = 0; k4 < 2; k4++) { ctx.beginPath(); ctx.moveTo(x0, y0 - 10 - k4 * 12); ctx.lineTo(x1, y1 - 10 - k4 * 12); ctx.stroke(); } }
        for (k4 = 0; k4 <= nb; k4++) { var q4 = k4 / nb, bx2 = x0 + (x1 - x0) * q4, by2 = y0 + (y1 - y0) * q4; ctx.strokeStyle = sev === 1 ? '#6a4a2c' : '#17161c'; ctx.lineWidth = sev === 1 ? 4 : sev >= 5 ? 5 : sev >= 4 ? 4 : 3; ctx.beginPath(); ctx.moveTo(bx2, by2); ctx.lineTo(bx2, by2 - bh); ctx.stroke(); if (sev > 1) { ctx.strokeStyle = 'rgba(120,124,140,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx2 - 1, by2); ctx.lineTo(bx2 - 1, by2 - bh); ctx.stroke(); } }
        if (sev > 1) { ctx.strokeStyle = '#17161c'; ctx.lineWidth = sev >= 4 ? 5 : 3; for (k4 = 0; k4 < (sev >= 4 ? 3 : sev >= 3 ? 2 : 1); k4++) { var hy = [0.5, 0.18, 0.82][k4] * bh; ctx.beginPath(); ctx.moveTo(x0, y0 - hy); ctx.lineTo(x1, y1 - hy); ctx.stroke(); } } };
      edge(-NC, NC, NC, NC); edge(NC, NC, NC, -NC);
      var vg = ctx.createRadialGradient(cx, cy - 16, 70, cx, cy, 215); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.92)'); ctx.fillStyle = vg; ctx.fillRect(334, 46, 292, 232);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(336, 243, 214, 34);
      T(ctx, SI.n.toUpperCase(), 344, 248, { size: 11, kind: 'title', color: ['', '#c8c0a8', '#e0c890', '#ffb070', '#ff8060', '#ff4a3a'][sev] }); var pips = ''; for (i = 1; i <= 5; i++) pips += i <= sev ? '\u25cf' : '\u25cb'; T(ctx, 'SEVERITY ' + sev + ' OF 5   ' + pips, 344, 264, { size: 9, kind: 'mono', color: ['', '#c8c0a8', '#e0c890', '#ffb070', '#ff8060', '#ff4a3a'][sev] });
      if (UI.over(334, 46, 292, 232)) tip = SI.n + ' (severity ' + sev + ' of 5): ' + SI.d + ' You begin ' + SI.where + '. The graver the crime, the harder the run.';
      if (UI.button(ctx, 560, 250, 24, 20, '\u25c4', { id: 'SpinL', size: 10 })) this.spin = (sd + 7) % 8; if (UI.button(ctx, 590, 250, 24, 20, '\u25ba', { id: 'SpinR', size: 10 })) this.spin = (sd + 1) % 8;
      if (this.t - this.changed < 0.5) { ctx.strokeStyle = 'rgba(255,220,120,' + (1 - (this.t - this.changed) * 2) + ')'; ctx.lineWidth = 2; ctx.strokeRect(333, 45, 294, 234); }
      // ---- knowledge
      G.panel(ctx, 332, 286, 296, 206, { gold: true, dark: 0.25 }); T(ctx, 'WHAT IS YOUR KNOWLEDGE?', 342, 293, { size: 9, color: '#80e0a0' });
      var okK = D.knowFor(this.leaf); T(ctx, okK.length + ' of ' + D.SCHOOLS.length + ' open to this crime', 620, 293, { size: 8, align: 'right', color: '#8a8490' });
      for (i = 0; i < D.SCHOOLS.length; i++) { var kOff = okK.indexOf(D.SCHOOLS[i].id) < 0, kx = 340 + (i % 2) * 142, ky = 306 + (i >> 1) * 23; if (UI.button(ctx, kx, ky, 138, 21, D.SCHOOLS[i].n, { sel: i === this.know, id: 'know' + i, size: 11, off: kOff })) this.know = i; if (kOff && UI.over(kx, ky, 138, 21)) tip = D.SCHOOLS[i].n + ' is not a thing this sentence would have known. Open to it: ' + okK.map(function (q) { return D.school(q).n; }).join(', ') + '.'; }
      T(ctx, sch.d, 342, 402, { size: 10, kind: 'serif', color: '#ffe9a0' });
      var myBooks = D.startBooks(this.leaf, sch.id); G.wrap(ctx, 'Two books to begin: ' + myBooks.map(function (id) { return D.SKILLS[id].n; }).join(' and ') + '. The other ' + (sch.skills.length - 1) + ' arts of this trade, and every other, must be found.', 342, 418, 278, 12, { size: 9, color: '#c8c0a8' });
      var kitIds = COY.startKit(D.crimeLeaf(this.leaf), sch).filter(function (id) { return id.indexOf('gold') === 0 || D.ITEMS[id]; }), haveW = false, onYou = [], away = [];
      kitIds.forEach(function (id) { if (id.indexOf('gold') === 0) { away.push(id.substr(4) + ' gold'); return; } var d = D.ITEMS[id], mine = d.cls === 'armor' && d.slot !== 'shield' || ((d.cls === 'weapon' && !d.thrown && id !== 'arrow' || id === 'dagger') && !haveW) || (id === 'arrow' && kitIds.some(function (q) { return D.ITEMS[q].ranged === 'arrow'; })); if (mine && d.cls !== 'armor' && id !== 'arrow') haveW = true; if (id === 'arrow' && (mine ? onYou : away).indexOf('a quiver of arrows') >= 0) return; (mine ? onYou : away).push(id === 'arrow' ? 'a quiver of arrows' : d.n); });
      G.wrap(ctx, 'On you: ' + (onYou.join(', ') || 'rags') + '.  In the jailer\u2019s locker by your cell: ' + away.concat(['two books', 'bread', 'torch', 'waterskin', 'a bandage']).join(', ') + '.', 342, 458, 278, 10, { size: 8, color: '#8a8490' });
      // ---- physical disposition
      G.panel(ctx, 634, 44, 318, 448, { gold: true, dark: 0.25 }); T(ctx, 'ATTRIBUTES  (by trade and crime)', 644, 52, { size: 9, color: '#a0d0ff' });
      var base = D.classBase(this.leaf, sch.id), sp = this.spent, left = this.pool();
      D.ATTRS.forEach(function (a, ai) {
        var yy = 66 + ai * 18, mine = sp[a.id] || 0, v = base[a.id] + mine, eff = COY.clamp(v + (cat.mods[a.id] || 0) + ((leaf.mods || {})[a.id] || 0), 1, 14);
        T(ctx, a.n, 644, yy + 3, { size: 10, color: '#d8d0b8' });
        if (UI.button(ctx, 752, yy, 18, 16, '-', { id: 'dec_' + a.id, size: 11, off: mine <= 0 })) { if (mine > 0) sp[a.id] = mine - 1; }
        T(ctx, String(eff), 782, yy + 2, { size: 11, kind: 'mono', align: 'center', color: mine > 0 ? '#80e0a0' : eff <= 3 ? '#ff9070' : '#ffe9a0' });
        if (UI.button(ctx, 794, yy, 18, 16, '+', { id: 'inc_' + a.id, size: 11, off: left <= 0 || eff >= 14 })) { if (left > 0 && eff < 14) sp[a.id] = mine + 1; }
        for (var q = 0; q < 10; q++) { ctx.fillStyle = q < eff - mine ? '#c8a030' : q < eff ? '#60d080' : '#272118'; ctx.fillRect(820 + q * 12, yy + 4, 10, 8); }
        if (UI.over(640, yy, 306, 17)) tip = a.n + ': ' + a.d + '.  Shows as: ' + a.look.toLowerCase() + '.  Your trade and crime fix this; three points are yours to place, and only those can be taken back.';
      });
      T(ctx, 'Yours to place: ' + left + ' of ' + D.SPEND, 944, 52, { size: 9, align: 'right', color: left > 0 ? '#80e0a0' : '#8a8490' });
      T(ctx, 'NEGATIVE ATTRIBUTES  (afflictions are dealt, never chosen)', 644, 250, { size: 8, color: '#ff9070' });
      var eff = D.withTie(b.neg, this.leaf), tied = D.TIED[this.leaf], leafN = D.crimeLeaf(this.leaf).n, leafId = this.leaf;
      D.NEGS.forEach(function (n, ni) {
        var xx = 642 + (ni % 2) * 154, yy = 262 + (ni >> 1) * 21, v = n.kind ? b.neg[n.id] : eff[n.id], bad = !n.kind && v > 0, isTied = tied === n.id;
        if (n.kind) { if (UI.button(ctx, xx, yy, 151, 19, n.n + ': ' + D.negLabel(n, v), { id: 'neg_' + n.id, size: 9, kind: 'sans', align: 'left', color: '#c8c0a8' })) { if (n.kind === 'age') b.neg.age = b.neg.age >= 78 ? 18 : b.neg.age + 6; else b.neg.gender = 1 - v; } }
        else { ctx.fillStyle = v >= 2 ? 'rgba(110,20,16,0.55)' : bad ? 'rgba(80,34,20,0.45)' : 'rgba(18,14,24,0.5)'; ctx.fillRect(xx, yy, 151, 19); ctx.strokeStyle = v >= 2 ? '#a03828' : bad ? '#70402c' : '#26222e'; ctx.lineWidth = 1; ctx.strokeRect(xx + 0.5, yy + 0.5, 150, 18); T(ctx, n.n + ': ' + D.negLabel(n, v), xx + 7, yy + 5, { size: 9, kind: 'sans', color: v >= 2 ? '#ff6a58' : bad ? '#ffa080' : '#5e5868' }); if (isTied) T(ctx, 'CRIME', xx + 146, yy + 6, { size: 7, align: 'right', color: '#d6aa46' }); }
        if (UI.over(xx, yy, 151, 19)) tip = n.n + ': ' + n.d + '  Shows as: ' + n.look.toLowerCase() + '.' + (n.kind ? '' : isTied ? '  Tied to your crime: every ' + leafN + ' is at least ' + n.lv[D.tieMin(leafId)] + '. ' + D.TIED_WHY[leafId] : '  You do not choose this. Reroll the flesh to be born again.');
      });
      var man = !b.neg.gender, ST = COY.r3.STYLES, BD = COY.r3.BEARDS, rw = man ? 74 : 99;
      if (UI.button(ctx, 796, 346, 151, 19, 'Hairstyle: ' + ST[this.look.style || 0], { id: 'Style', size: 9, kind: 'sans', align: 'left', color: '#ffe9a0' })) this.look.style = ((this.look.style || 0) + 1) % ST.length;
      if (UI.over(796, 346, 151, 19)) tip = 'Hairstyle: click to go through all ' + ST.length + '. By nature, twin tails, high tail, war crest, long braid, undercut, blunt bob, wild mane. Yours to choose.';
      if (UI.button(ctx, 642, 370, rw, 20, 'Complexion', { id: 'Skin', size: 9, kind: 'sans' })) this.look.skin = (this.look.skin + 1) % R.SKINS.length;
      if (UI.button(ctx, 642 + rw + 3, 370, rw, 20, 'Hair colour', { id: 'Hair', size: 9, kind: 'sans' })) this.look.hair = (this.look.hair + 1) % R.HAIRS.length;
      if (man) { if (UI.button(ctx, 642 + (rw + 3) * 2, 370, rw, 20, 'Beard: ' + BD[this.look.beard || 0], { id: 'Beard', size: 9, kind: 'sans' })) this.look.beard = ((this.look.beard || 0) + 1) % BD.length; if (UI.over(642 + (rw + 3) * 2, 370, rw, 20)) tip = 'Beard: by age (it comes in at 27 and lengthens), none, short, full or long. Yours to choose.'; }
      var rx = 642 + (rw + 3) * (man ? 3 : 2); if (UI.button(ctx, rx, 370, 946 - rx, 20, man ? 'Reroll Flesh' : 'Reroll the Flesh', { id: 'Reroll', size: 9 })) { var keepG = this.body.neg.gender, keepS = this.look.style || 0, keepB = this.look.beard || 0; this.body = COY.rollBody(this.rng); this.body.neg.gender = keepG; this.look = { skin: this.rng.int(0, 5), hair: this.rng.int(0, 5), style: keepS, beard: keepB }; }
      this.field(ctx, 642, 406, 222, 'NAME', 'name'); if (UI.button(ctx, 868, 406, 78, 22, 'Random', { id: 'RandName', size: 9 })) { this.name = D.randName(this.rng, this.body && this.body.neg ? this.body.neg.gender : undefined, { crime: this.leaf }); this.focus = null; }   /* v0.50: the byname may come from the crime chosen */
      this.field(ctx, 642, 440, 130, 'WORLD SEED', 'seed'); if (UI.button(ctx, 776, 440, 60, 22, 'Random', { id: 'RandSeed', size: 9 })) { this.seed = String(this.rng.int(100000, 999999)); this.focus = null; }
      if (UI.button(ctx, 840, 440, 106, 22, g.DIFF[this.diff], { id: 'Diff', size: 10, sub: '' })) this.diff = (this.diff + 1) % 3;
      if (UI.button(ctx, 642, 466, 304, 22, 'DESCEND INTO THE JAIL', { id: 'Begin', size: 12, color: '#ffe9a0', key: this.focus ? null : 'enter' })) { COY.setState('intro', { cfg: this.cfg() }); return; }
      if (UI.button(ctx, 8, 500, 100, 26, 'Back', { id: 'Back' })) COY.setState('menu');
      G.wrap(ctx, tip || 'Every choice here changes the body in the middle. Afflictions are dealt at birth: reroll the flesh until you can live with what you are given. Your crime and your flesh cannot be undone once you descend.', 120, 502, 820, 12, { size: 9, kind: 'serif', color: tip ? '#a0d0ff' : '#8a8490' });
    },
    pool: function () { var s = 0; for (var k in this.spent) s += this.spent[k]; return D.SPEND - s; }
  };

  // ------------------------------------------------------------ the design doc, as built
  // drawn so that it can be told something is there, and not what
  // Blurring is dear, so each veiled thing is blurred once into a small picture of its own and that picture is what gets drawn every frame.
  var veils = {};
  function veil(ctx, key, x, y, w, h, fn) { var c = veils[key], pad = 8, K = 2; if (!c) { c = veils[key] = G.mk((w + pad * 2) * K, (h + pad * 2) * K); var q = c.getContext('2d'); if (typeof q.filter === 'string') q.filter = 'blur(5px)'; else q.globalAlpha = 0.25; q.setTransform(K, 0, 0, K, (pad - x) * K, (pad - y) * K); fn(q); COY.veilsMade = (COY.veilsMade || 0) + 1; } ctx.globalAlpha = 0.75; ctx.drawImage(c, x - pad, y - pad, w + pad * 2, h + pad * 2); ctx.globalAlpha = 1; }
  function known(kind, id, name) { return COY.knows(kind, id) ? name : '???'; }
  S.codex = {
    enter: function (a) { this.back = a.back || 'menu'; this.t = 0; this.tab = 0; this.sel = 0; this.ids = Object.keys(D.FOES).filter(function (k) { return k !== 'phantom'; }); this.entries = null; this.page = 0; this.paged = 0; if (!g.run) { g.run = null; } },
    update: function (dt) { this.t += dt; if (COY.pressed.escape) COY.setState(this.back); },
    draw: function (ctx) {
      var i, self = this, x, y; G.backdrop(ctx, this.t + 70); ctx.fillStyle = 'rgba(4,2,8,0.82)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, 'GAME DESIGN', W / 2, 28, 24);
      ['Overview', 'Crimes', 'Knowledge', 'Body', 'Ascent', 'Encounters', 'Bestiary', 'Tarot'].forEach(function (n, ti) { if (UI.button(ctx, 20 + ti * 115.5, 50, 111.5, 24, n, { sel: self.tab === ti, id: 'tab' + ti, size: 11 })) { self.tab = ti; self.sel = 0; } });
      G.panel(ctx, 20, 80, 920, 404, { gold: true, dark: 0.3 });
      if (this.tab === 0) {
        T(ctx, 'GAMEPLAY LOOP', 36, 92, { size: 9, color: '#ffd878' }); D.LOOP.forEach(function (l, li) { T(ctx, (li + 1) + '.  ' + l, 40, 108 + li * 15, { size: 11, kind: 'serif', color: '#e8e0c8' }); });
        T(ctx, '5.  Optional Achievements: ' + D.ACHIEVEMENTS.map(function (a) { return a.n; }).join(' \u00b7 '), 40, 168, { size: 11, kind: 'serif', color: '#e8e0c8' });
        T(ctx, 'KEY GAME DESIGN CONCEPTS', 36, 196, { size: 9, color: '#ffd878' });
        D.CONCEPTS.forEach(function (c, ci) { T(ctx, (ci + 1) + '.  ' + c[0], 40, 212 + ci * 19, { size: 11, kind: 'serif', color: '#e8e0c8' }); T(ctx, c[1], 340, 214 + ci * 19, { size: 9, color: '#8a8490' }); });
      } else if (this.tab === 1) {
        y = 92; x = 36; D.CRIMES.forEach(function (c) { if (y > 380) { y = 92; x += 300; } T(ctx, c.n, x, y, { size: 13, kind: 'title', color: '#ff9070' }); y += 18; c.groups.forEach(function (gr) { if (c.groups.length > 1) { T(ctx, gr.n, x + 10, y, { size: 10, kind: 'serif', color: '#c8a868' }); y += 13; } gr.subs.forEach(function (sb) { T(ctx, sb.n, x + 22, y, { size: 10, color: '#e8e0c8' }); T(ctx, sb.perk, x + 150, y, { size: 9, color: '#8a8490' }); y += 13; }); }); y += 6; });
        T(ctx, D.CRIME_LEAVES.length + ' crimes. Each carries its own perk, burden and mark on the body.', 36, 464, { size: 9, color: '#8a8490' });
      } else if (this.tab === 2) {
        D.SCHOOLS.forEach(function (sc, si) { var xx = 36 + (si % 4) * 226, yy = 92 + (si >> 2) * 190; T(ctx, sc.n, xx, yy, { size: 13, kind: 'title', color: '#80e0a0' }); T(ctx, sc.d, xx, yy + 18, { size: 9, kind: 'serif', color: '#a8a0b0' }); sc.skills.forEach(function (sk, ki) { T(ctx, sk.n, xx + 8, yy + 36 + ki * 17, { size: 10, color: '#e8e0c8' }); if (UI.over(xx, yy + 34 + ki * 17, 220, 16)) self.tip = sk.n + ': ' + sk.d; }); });
        T(ctx, this.tip || D.SKILL_LIST.length + ' skills in ' + D.SCHOOLS.length + ' schools. All of them rise by use. Hover one.', 36, 464, { size: 9, color: '#a0d0ff' }); this.tip = null;
      } else if (this.tab === 3) {
        T(ctx, 'POSITIVE PHYSICAL ATTRIBUTES (mutable)', 36, 92, { size: 9, color: '#a0d0ff' }); D.ATTRS.forEach(function (a, ai) { T(ctx, a.n, 40, 110 + ai * 17, { size: 11, kind: 'serif', color: '#e8e0c8' }); T(ctx, a.d, 150, 112 + ai * 17, { size: 9, color: '#a8a0b0' }); T(ctx, a.look, 150, 0, { size: 1 }); });
        T(ctx, 'NEGATIVE PHYSICAL ATTRIBUTES (immutable)', 36, 290, { size: 9, color: '#ff9070' }); D.NEGS.forEach(function (n, ni) { T(ctx, n.n, 40, 308 + ni * 17, { size: 11, kind: 'serif', color: '#e8e0c8' }); T(ctx, G.fit(ctx, n.d, 478, 9), 150, 310 + ni * 17, { size: 9, color: '#a8a0b0' }); if (UI.over(36, 306 + ni * 17, 880, 17)) self.tip = n.n + ': ' + n.d; });   /* v0.60: one of these is longer than its column and ran on into the next: it is cut with an ellipsis, and read whole at the foot of the page when the pointer is on it */
        T(ctx, 'HOW EACH SHOWS ON THE BODY', 560, 92, { size: 9, color: '#ffd878' }); D.ATTRS.forEach(function (a, ai) { T(ctx, a.look, 564, 112 + ai * 17, { size: 9, color: '#c8c0a8' }); }); D.NEGS.forEach(function (n, ni) { T(ctx, n.look, 640, 310 + ni * 17, { size: 9, color: '#c8c0a8' }); });
        if (this.tip) G.wrap(ctx, this.tip, 36, 462, 880, 11, { size: 9, color: '#a0d0ff', max: 2 }); this.tip = null;
      } else if (this.tab === 4) {
        D.ACTS.forEach(function (ac, ai) { var xx = 32 + ai * 152; T(ctx, (ai + 1) + '. ' + ac.n, xx, 92, { size: 13, kind: 'title', color: '#ffd878' }); D.AREAS.filter(function (ar) { return ar.act === ac.id; }).forEach(function (ar, ri) { var nest = ar.id === 'goblin' || ar.id === 'dwarf'; var bx0 = xx + (nest ? 10 : 0), by0 = 112 + ri * 22, bw0 = 144 - (nest ? 10 : 0); if (COY.knows('area', ar.id)) { if (UI.button(ctx, bx0, by0, bw0, 20, ar.n, { id: 'area_' + ar.id, size: 9, kind: 'sans', align: 'left', sel: self.area === ar.id })) self.area = ar.id; } else { UI.button(ctx, bx0, by0, bw0, 20, '', { id: 'area_' + ar.id, off: true }); veil(ctx, 'a' + ar.id, bx0, by0, bw0, 20, function (c) { T(c, ar.n, bx0 + 8, by0 + 5, { size: 9, kind: 'sans', color: '#c8c0a8', shadow: false }); }); } }); });
        if (!this.area || !COY.knows('area', this.area)) { this.area = null; for (i = 0; i < D.AREAS.length && !this.area; i++) if (COY.knows('area', D.AREAS[i].id)) this.area = D.AREAS[i].id; }
        if (!this.area) { G.wrap(ctx, 'You have seen none of the road yet. Each place is written in here the first time you set foot in it.', 36, 400, 880, 16, { size: 12, kind: 'serif', color: '#c8c0a8' }); T(ctx, '0 of ' + D.AREAS.length + ' places seen.', 36, 464, { size: 9, color: '#8a8490' }); } else {
        var ar = D.AREA[this.area], nf = D.floorsOf(ar.id), ex = [], seenTo = {}; for (var fi = 0; fi < nf; fi++) COY.portalsFor(ar.id + '#' + fi).forEach(function (e) { var ta = e.to.split('#')[0]; if (ta !== ar.id && !seenTo[ta + e.kind]) { seenTo[ta + e.kind] = 1; ex.push({ to: ta, kind: e.kind }); } });
        T(ctx, ar.n, 36, 392, { size: 15, kind: 'title', color: '#ffe9a0' }); T(ctx, (D.MAIN.indexOf(ar.id) >= 0 ? 'On the main road. ' : 'Off the main road. ') + nf + ' level' + (nf > 1 ? 's' : '') + ', ' + (ar.out ? 'open sky, ' : 'no sky, ') + ar.temp[0] + '\u00b0 to ' + ar.temp[1] + '\u00b0.   Leads to: ' + ex.map(function (e) { return (e.to === 'FREE' ? 'FREE LAND' : known('area', e.to, D.AREA[e.to].n)) + (e.kind === 'secret' ? ' (hidden)' : e.kind === 'door' ? ' (side door)' : ''); }).join(', '), 36, 414, { size: 9, color: '#a8c8e8' });
        T(ctx, 'Dwellers: ' + ar.foes.map(function (f) { return known('foe', f[0], D.FOES[f[0]].n); }).join(', ') + (ar.boss ? '.   Master: ' + known('foe', ar.boss, D.FOES[ar.boss].n) : ''), 36, 430, { size: 9, color: '#ff9070' });
        T(ctx, COY.seenCount('area') + ' of ' + D.AREAS.length + ' places seen. The rest are written in as you reach them.', 36, 464, { size: 9, color: '#8a8490' }); }
      } else if (this.tab === 5) {
        /* v0.36: no odds are shown. Who is met often and who almost never is told by where they stand on the page. The long list runs to a second column. */
        var cols = { common: [0, 92], rare: [1, 92], extra: [3, 92], miraculous: [3, 0] }, ROWH = 27, PER = 12; cols.miraculous[1] = 92 + 34 + D.NPCS.filter(function (n) { return n.rar === 'extra'; }).length * ROWH;
        D.RARITY.forEach(function (r) { var list = D.NPCS.filter(function (n) { return n.rar === r[0]; }), c0 = cols[r[0]][0], y0 = cols[r[0]][1]; T(ctx, r[1], 32 + c0 * 228, y0, { size: 11, kind: 'title', color: '#ffd878' }); T(ctx, { common: 'met on most roads', rare: 'met now and then', extra: 'met once in many sentences', miraculous: 'heard of, mostly' }[r[0]], 32 + c0 * 228, y0 + 15, { size: 8, color: '#8a8490' });
          list.forEach(function (n, ni) { var xx = 32 + (c0 + Math.floor(ni / PER)) * 228, yy = y0 + 32 + (ni % PER) * ROWH, met = COY.knows('npc', n.id), dr = function (c) { c.drawImage(COY.r3.frame(n._m3 || (n._m3 = COY.r3.model('human', n.P)), 'idle', 0, 2), 30, 14, 64, 96, xx + 2, yy - 6, 20, 30); T(c, n.n, xx + 28, yy + 2, { size: 10, kind: 'serif', color: '#e8e0c8', shadow: met }); }; if (met) dr(ctx); else veil(ctx, 'n' + n.id, xx, yy - 8, 220, 34, dr); if (UI.over(xx, yy - 4, 220, ROWH)) self.tip = met ? n.n + ': ' + n.say : 'Someone you have not met.'; }); });
        G.wrap(ctx, this.tip || 'Met: ' + D.NPCS.filter(function (n) { return COY.knows('npc', n.id); }).length + ' of ' + D.NPCS.length + '. Most keep a room of their own, behind a door that is shut but not locked. People of the road come to you. Hover one you have met.', 36, 462, 880, 12, { size: 9, color: '#a0d0ff' }); this.tip = null;
      } else if (this.tab === 7 && COY.drawTarotTab) { COY.drawTarotTab(ctx, this);   /* v0.39: the cards you have seen (tally.js) */
      } else {
        /* v0.60. The list ran off the bottom of the page and over the Back button: there are more creatures than the page has room for. It
           is in leaves now, a hundred and fifteen to a leaf. And what goes by one name is one entry: the nine brothers of the lodge
           are 'brother of the lodge ×9', and the picture goes through those of them you have seen. */
        var E = this.entries || (this.entries = (function () { var by = {}, out = []; self.ids.forEach(function (k) { var f0 = D.FOES[k], q0 = by[f0.n]; if (!q0) { q0 = by[f0.n] = { n: f0.n, ids: [] }; out.push(q0); } q0.ids.push(k); }); return out; })());
        var PER = 115, pages = Math.max(1, Math.ceil(E.length / PER)), seenOf = function (q0) { return q0.ids.filter(function (k) { return COY.knows('foe', k); }); }, nSeen = 0, firstSeen = -1; this.page = Math.max(0, Math.min(pages - 1, this.page || 0));
        for (i = 0; i < E.length; i++) { var q = E[i], kn = seenOf(q).length > 0; if (kn) { nSeen++; if (firstSeen < 0) firstSeen = i; } if (Math.floor(i / PER) !== this.page) continue;
          var j2 = i % PER, f = D.FOES[q.ids[0]], fx0 = 28 + (j2 % 5) * 82, fy0 = 88 + Math.floor(j2 / 5) * 16, cnt = q.ids.length > 1 ? ' \u00d7' + q.ids.length : '', label = cnt ? (ctx.font = G.font(7, 'sans'), G.fit(ctx, q.n, 76 - ctx.measureText(cnt).width, 7, 'sans') + cnt) : q.n;   /* the count is never the part that is cut off */
          if (kn) { if (UI.button(ctx, fx0, fy0, 80, 15, G.fit(ctx, label, 76, 7, 'sans'), { sel: i === this.sel, id: 'foe' + i, size: 7, kind: 'sans', color: f.boss ? '#ff9070' : /pet/.test(f.tags) ? '#80e0a0' : null })) this.sel = i; }
          else { UI.button(ctx, fx0, fy0, 80, 15, '', { id: 'foe' + i, off: true }); (function (nm, cx, cy, key) { veil(ctx, 'f' + key, fx0, fy0, 80, 15, function (c) { T(c, nm, cx, cy, { size: 7, kind: 'sans', align: 'center', color: '#c8c0a8', shadow: false }); }); })(G.fit(ctx, label, 76, 7, 'sans'), fx0 + 40, fy0 + 4, f.id); } }
        if (pages > 1) { if (UI.button(ctx, 28, 461, 78, 17, '\u2039  before', { id: 'foePrev', size: 8, off: this.page === 0 }) && this.page > 0) this.page--; T(ctx, 'leaf ' + (this.page + 1) + ' of ' + pages, 233, 465, { size: 8, align: 'center', color: '#8a8490' }); if (UI.button(ctx, 360, 461, 78, 17, 'after  \u203a', { id: 'foeNext', size: 8, off: this.page === pages - 1 }) && this.page < pages - 1) this.page++; }
        T(ctx, nSeen + ' of ' + E.length + ' creatures seen. The rest are written in when you first lay eyes on them.', 444, 336, { size: 8, color: '#8a8490' }); if (!E[this.sel] || !seenOf(E[this.sel]).length) { this.sel = firstSeen; if (firstSeen >= 0 && !this.paged) this.page = Math.floor(firstSeen / PER); } this.paged = 1;
        if (this.sel < 0) { this.sel = 0; G.panel(ctx, 440, 96, 200, 200, { inset: true, fill: '#15110d' }); G.wrap(ctx, 'Nothing yet. A creature is written in here the first time you lay eyes on it.', 654, 110, 270, 16, { size: 12, kind: 'serif', color: '#c8c0a8' }); } else {
        var ent = E[this.sel], ks = seenOf(ent), d = D.FOES[ks[((this.t / 4) | 0) % ks.length]], rc = d.race && D.RACES[d.race], ai = rc ? ((this.t / 4) | 0) % (rc.fx.length + 1) : 0, fxq = rc && ai && ent.ids.length < 2 ? rc.fx[ai - 1] : null, m = COY.r3.foeModel(d.id, fxq ? fxq[0] : undefined), cyc = this.t % 4;
        G.panel(ctx, 440, 96, 200, 200, { inset: true, fill: '#15110d' }); ctx.imageSmoothingEnabled = true; var fc = COY.r3.frame(m, cyc < 2 ? 'walk' : 'attack', cyc < 2 ? this.t * 1.2 : (this.t % 1), ((this.t / 2) | 0) % 8), fk = Math.min(m.sc > 1.2 ? 0.55 : 0.95, 180 / Math.max(1, fc.width), 170 / Math.max(1, fc.height)); ctx.drawImage(fc, 540 - fc.ax * fk, 262 - fc.ay * fk, fc.width * fk, fc.height * fk);   /* (never larger than its frame: the hulks are wider than the old limit allowed for) */
        T(ctx, d.n.charAt(0).toUpperCase() + d.n.slice(1), 654, 100, { size: 18, kind: 'title', color: d.boss ? '#ff9070' : '#ffe9a0' }); T(ctx, d.tags + '  \u00b7  ' + d.ai, 654, 126, { size: 9, color: '#8a8490' });
        if (ent.ids.length > 1) T(ctx, 'There are ' + ent.ids.length + ' of this name, of different peoples. You have seen ' + ks.length + '; they are shown in turn.', 444, 300, { size: 9, color: '#c090ff' });
        else if (rc) { T(ctx, fxq ? 'shown: ' + fxq[1] + ' ' + d.n : 'shown: unafflicted', 444, 300, { size: 9, color: '#c090ff' }); T(ctx, G.fit(ctx, rc.n + ' may be: ' + rc.fx.map(function (q2) { return q2[1]; }).join(', '), 480, 8), 444, 314, { size: 8, color: '#8a8490' }); }
        G.wrap(ctx, d.lore, 654, 146, 270, 15, { size: 11, kind: 'serif', color: '#d8d0b8' }); T(ctx, 'Level ' + d.lv + '   Health ' + d.hp + '   Harm ' + d.dmg[0] + '-' + d.dmg[1] + '   Armor ' + d.ac, 654, 240, { size: 9, kind: 'mono', color: '#a0d0ff' }); }
      }
      if (UI.button(ctx, 20, 494, 120, 28, 'Back', {})) COY.setState(this.back);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
