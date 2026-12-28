/* CRIMES OF YORE — screens & game flow:
   boot (developer splash) -> title -> menu -> create -> intro -> play -> dead | victory
   plus records, codex, settings, credits. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, A = COY.audio, UI = COY.ui, g = COY.game, T = G.text;
  var W = COY.W, H = COY.H, S = COY.states = {};
  COY.setState = function (name, arg) { COY.stateName = name; COY.state = S[name]; if (COY.state.enter) COY.state.enter(arg || {}); };
  function anyKey() { for (var k in COY.pressed) if (COY.pressed[k]) return true; return UI.clicked; }
  function eat() { UI.clicked = false; COY.pressed = {}; }
  function fmtTime(s) { return Math.floor(s / 60) + 'm ' + (s % 60 < 10 ? '0' : '') + Math.floor(s % 60) + 's'; }

  // ------------------------------------------------------------ developer splash
  S.boot = {
    // The one card that waits. Its sound and the menu's music are both started on the first frame; it stays until a key or click, and that is the only key
    // between launching and the menu. (Where the browser holds sound back until a key, that same key lets both through, and they play on under the title.)
    enter: function () { this.t = 0; this.heard = 0; A.init(); this.wait = false; this.hold = false; this.snd = false; },
    update: function (dt) {
      if (!this.snd) { this.snd = true; A.splash('studio'); } if (A.roomMusic) A.roomMusic('menu');
      this.t += dt; if (!A.blocked()) this.heard += dt;
      if (this.t > 0.4 && anyKey()) { eat(); A.init(); var late = this.heard < 0.5; if (!late) A.splashStop(); COY.setState('title', { quiet: late }); } },
    draw: function (ctx) {
      var t = this.t, i, a = Math.min(1, t / 0.8);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      var r = COY.RNG(42); for (i = 0; i < 140; i++) { var sx = r() * W, sy = r() * H, tw = 0.4 + 0.6 * Math.sin(t * (1 + r() * 3) + i); ctx.fillStyle = 'rgba(200,220,255,' + (tw * 0.7 * a).toFixed(2) + ')'; ctx.fillRect(sx, sy, 1, 1); }
      ctx.globalAlpha = Math.max(0, a);
      // emblem: a rune ring (the fantasy) around a spinning wireframe octahedron (the sci-fi)
      var cx = W / 2, cy = 168, R = 74;
      ctx.strokeStyle = '#c8a030'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R - 12, 0, 6.2832); ctx.stroke();
      for (i = 0; i < 16; i++) { var an = i / 16 * 6.2832 - t * 0.3; T(ctx, 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊ'.charAt(i), cx + Math.cos(an) * (R - 6), cy + Math.sin(an) * (R - 6) - 5, { size: 9, align: 'center', color: '#e8c860', shadow: false }); }
      var V = [[0, -1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0]], Ed = [[0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4], [1, 2], [2, 3], [3, 4], [4, 1]], pr = [];
      for (i = 0; i < 6; i++) { var vx = V[i][0], vy = V[i][1], vz = V[i][2], ca = Math.cos(t * 1.3), sa = Math.sin(t * 1.3), x2 = vx * ca - vz * sa, z2 = vx * sa + vz * ca, k = 1 / (2.6 + z2); pr.push([cx + x2 * 120 * k, cy + vy * 130 * k]); }
      ctx.strokeStyle = '#40f0d0'; ctx.lineWidth = 2; ctx.beginPath(); for (i = 0; i < Ed.length; i++) { ctx.moveTo(pr[Ed[i][0]][0], pr[Ed[i][0]][1]); ctx.lineTo(pr[Ed[i][1]][0], pr[Ed[i][1]][1]); } ctx.stroke();
      G.title(ctx, D.STUDIO, W / 2, 292, 44, '#ffffff', '#9aa4b8');
      T(ctx, 'p  r  e  s  e  n  t  s', W / 2, 326, { size: 12, kind: 'serif', align: 'center', color: '#a8a0b0' });
      T(ctx, 'a blazelounge production', W / 2, 350, { size: 11, kind: 'serif', align: 'center', color: '#c8a030' });
      // the obligatory 468x60 banner
      var bx = W / 2 - 234, by = 392; ctx.fillStyle = '#100818'; ctx.fillRect(bx, by, 468, 60); ctx.strokeStyle = '#8c8498'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, 467, 59);
      for (i = 0; i < 24; i++) { ctx.fillStyle = (i + Math.floor(t * 4)) % 2 ? '#e0c020' : '#181818'; ctx.fillRect(bx + 2 + i * 19.4, by + 2, 19.4, 5); ctx.fillRect(bx + 2 + i * 19.4, by + 53, 19.4, 5); }
      T(ctx, 'THE IMPERATOR MAJESTY WANTS YOU', bx + 234, by + 13, { size: 15, kind: 'title', align: 'center', color: '#ff5040' });
      T(ctx, '...in chains.', bx + 234, by + 33, { size: 10, kind: 'serif', align: 'center', color: '#d8d0b8' });
      if (Math.sin(t * 8) > 0) T(ctx, '>> ENLIST <<', bx + 400, by + 34, { size: 9, align: 'center', color: '#40ff60' });
      T(ctx, 'You are condemned soul no. ' + ('000000' + (482 + COY.records().length)).slice(-6), W / 2, 462, { size: 9, kind: 'mono', align: 'center', color: '#30c050' });
      T(ctx, 'Best viewed at 800x600 by tallow candle', W / 2, 476, { size: 9, align: 'center', color: '#6a6470' });
      T(ctx, 'Best played in Chrome, at a keyboard, with the sound on', W / 2, 490, { size: 9, align: 'center', color: '#8a8490' });
      if (t > 1) { ctx.globalAlpha = Math.min(1, (t - 1) * 0.8) * 0.8; T(ctx, 'press any key', W / 2, 512, { size: 11, kind: 'serif', align: 'center', color: '#a89868' }); ctx.globalAlpha = 1; }   /* v0.60: it flashed, in green capitals, like a cabinet in an arcade. It is said once now, quietly */
      ctx.globalAlpha = 1;
    }
  };

  // ------------------------------------------------------------ title splash
  S.title = {
    // Three seconds, no key asked for, then it fades into the menu by itself.
    enter: function (a) { this.t = 0; if (!(a && a.quiet)) A.splash('title'); },
    update: function (dt) { this.t += dt; if (A.roomMusic) A.roomMusic('menu'); if (this.t > D.TITLE_SECONDS) { eat(); COY.setState('menu', { fade: true }); } },
    draw: function (ctx) {
      var t = this.t; G.backdrop(ctx, t);
      ctx.globalAlpha = Math.min(1, t / 1.2);
      G.title(ctx, 'CRIMES', W / 2, 150, 92, '#fff2b0', '#d83a18'); T(ctx, 'o f', W / 2, 204, { size: 20, kind: 'serif', align: 'center', color: '#e8d8b0' }); G.title(ctx, 'YORE', W / 2, 262, 92, '#fff2b0', '#d83a18');
      T(ctx, '“' + D.TAGLINE + '”', W / 2, 322, { size: 15, kind: 'serif', align: 'center', color: '#e8d8b0' });
      T(ctx, COY.VERSION + '  ·  by ' + D.STUDIO, W / 2, 512, { size: 9, align: 'center', color: '#8a8490' });
      ctx.globalAlpha = 1;
      var out = (t - (D.TITLE_SECONDS - 0.7)) / 0.7; if (out > 0) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, out).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    }
  };
  D.TITLE_SECONDS = 3;

  // ------------------------------------------------------------ main menu
  // the menu's weather: a red moon over the gallows hill, crows, chains, embers and low fog
  function menuDark(ctx, t) {
    var i, r = COY.RNG(7), g1 = ctx.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, 'rgba(8,2,6,0.82)'); g1.addColorStop(0.5, 'rgba(34,7,8,0.5)'); g1.addColorStop(1, 'rgba(0,0,0,0.92)'); ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    var mx = 739, my = 112, mg = ctx.createRadialGradient(mx, my, 10, mx, my, 170); mg.addColorStop(0, 'rgba(200,34,24,0.5)'); mg.addColorStop(1, 'rgba(120,10,10,0)'); ctx.fillStyle = mg; ctx.fillRect(mx - 180, my - 180, 360, 360);
    ctx.fillStyle = '#84180f'; ctx.beginPath(); ctx.arc(mx, my, 50, 0, 6.2832); ctx.fill(); ctx.fillStyle = 'rgba(40,4,6,0.45)'; [[-14, -8, 10], [14, 8, 13], [-4, 20, 7], [12, -22, 5], [-24, 12, 5]].forEach(function (c) { ctx.beginPath(); ctx.arc(mx + c[0], my + c[1], c[2], 0, 6.2832); ctx.fill(); });
    // crows across the moon
    ctx.strokeStyle = '#060305'; ctx.lineWidth = 1.6; for (i = 0; i < 7; i++) { var bx = ((t * (9 + i * 2.3) + i * 173) % (W + 80)) - 40, by = 60 + i * 21 + Math.sin(t * 0.7 + i) * 9, fw = Math.sin(t * 7 + i * 2) * 4; ctx.beginPath(); ctx.moveTo(bx - 6, by - fw); ctx.lineTo(bx, by); ctx.lineTo(bx + 6, by - fw); ctx.stroke(); }
    // the jail on its hill, and what the hill is used for (menuart.js: the game's own models); the old flat cut-outs only if that fails
    if (!(G.menuHill && G.menuHill(ctx, t))) {
    ctx.fillStyle = '#040204'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 372); ctx.quadraticCurveTo(120, 330, 250, 392); ctx.quadraticCurveTo(480, 470, 700, 400); ctx.quadraticCurveTo(840, 348, W, 380); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    [[34, 250, 46, 130], [92, 290, 30, 90], [132, 222, 40, 160], [184, 300, 36, 80]].forEach(function (q, k) { ctx.fillRect(q[0], q[1], q[2], q[3]); for (var c = 0; c < 4; c++) ctx.fillRect(q[0] + c * q[2] / 3.6, q[1] - 7, q[2] / 6, 8); ctx.fillStyle = 'rgba(255,120,40,' + (0.5 + 0.3 * Math.sin(t * 3 + k * 2)).toFixed(2) + ')'; ctx.fillRect(q[0] + q[2] / 2 - 2, q[1] + 22 + k * 6, 4, 7); ctx.fillStyle = '#040204'; });
    var gx = 800, gy = 366, sw = Math.sin(t * 0.9) * 0.09; ctx.fillRect(gx - 4, gy - 150, 8, 150); ctx.fillRect(gx - 4, gy - 150, 76, 7); ctx.save(); ctx.translate(gx + 62, gy - 144); ctx.rotate(sw); ctx.fillRect(-1, 0, 2, 40); ctx.beginPath(); ctx.arc(0, 47, 8, 0, 6.2832); ctx.fill(); ctx.fillRect(-7, 54, 14, 38); ctx.fillRect(-7, 90, 5, 30); ctx.fillRect(2, 90, 5, 28); ctx.restore();
    var cgx = 890, sw2 = Math.sin(t * 0.7 + 2) * 0.07; ctx.fillRect(cgx - 3, 250, 6, 130); ctx.fillRect(cgx - 3, 250, 44, 6); ctx.save(); ctx.translate(cgx + 36, 256); ctx.rotate(sw2); ctx.fillRect(-1, 0, 2, 22); ctx.strokeStyle = '#040204'; ctx.lineWidth = 2; ctx.strokeRect(-11, 22, 22, 44); for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 6, 22); ctx.lineTo(i * 6, 66); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 36, 5, 0, 6.2832); ctx.fill(); ctx.restore();
    for (i = 0; i < 9; i++) { var px = 300 + i * 48 + r() * 20, ph = 46 + r() * 50, py = 420 + Math.sin(i * 0.9) * 22; ctx.fillRect(px - 1.5, py - ph, 3, ph); if (i % 3 !== 1) { ctx.beginPath(); ctx.arc(px, py - ph - 5, 6, 0, 6.2832); ctx.fill(); } }
    }
    // chains from above
    ctx.strokeStyle = 'rgba(10,8,12,0.95)'; ctx.lineWidth = 3; for (i = 0; i < 5; i++) { var hx = [60, 210, 330, 650, 900][i], hl = [150, 90, 60, 110, 170][i], s2 = Math.sin(t * 0.8 + i * 1.7) * 7; ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.moveTo(hx, 0); ctx.quadraticCurveTo(hx + s2 * 0.5, hl * 0.5, hx + s2, hl); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(hx + s2, hl + 7, 7, 0.3, 5.9); ctx.stroke(); }
    // fog, embers, and the dark at the edges
    for (i = 0; i < 4; i++) { var fy = 400 + i * 30, fxo = ((t * (7 + i * 4)) % 400) - 200, fg = ctx.createLinearGradient(0, fy - 30, 0, fy + 40); fg.addColorStop(0, 'rgba(120,96,96,0)'); fg.addColorStop(0.5, 'rgba(120,96,96,' + (0.07 + 0.02 * Math.sin(t * 0.5 + i)).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(120,96,96,0)'); ctx.fillStyle = fg; ctx.fillRect(fxo - 200, fy - 30, W + 400, 70); }
    for (i = 0; i < 46; i++) { var ex = (r() * W + Math.sin(t * 0.6 + i) * 24) % W, sp = 14 + r() * 26, ey = H - ((t * sp + r() * H) % (H + 40)), ea = Math.max(0, Math.min(1, ey / H)) * (0.5 + 0.5 * Math.sin(t * 5 + i)); ctx.fillStyle = 'rgba(255,' + Math.round(110 + r() * 80) + ',40,' + (ea * 0.8).toFixed(2) + ')'; ctx.fillRect(ex, ey, 1.6, 1.6); }
    var vg = ctx.createRadialGradient(W / 2, H / 2 - 20, 180, W / 2, H / 2, 620); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  function menuBlood(ctx, t) { var r = COY.RNG(31), i; for (i = 0; i < 16; i++) { var x = W / 2 - 250 + i * 33 + r() * 16, len = (6 + r() * 44) * Math.min(1, t / (3 + r() * 6)), w = 1.5 + r() * 2; ctx.fillStyle = 'rgba(132,10,14,0.92)'; ctx.fillRect(x, 104, w, len); ctx.beginPath(); ctx.arc(x + w / 2, 104 + len, w * 0.9, 0, 6.2832); ctx.fill(); } }
  S.menu = {
    enter: function (a) { this.t = this.t || 0; this.abandon = null; this.notice = null; this.fadeIn = a && a.fade ? 0.8 : 0; this.fortune = D.FORTUNES[Math.floor(Math.random() * D.FORTUNES.length)]; A.wind(0.42); },
    update: function (dt) { this.t += dt; this.fadeIn = Math.max(0, (this.fadeIn || 0) - dt); if (A.roomMusic) A.roomMusic('menu'); },
    draw: function (ctx) {
      var t = this.t, items = [['Begin a Sentence', 'create'], ['Quickplay', '!quick'], ['Hall of Records', 'records'], ['Game Design', 'codex'], ['Settings', 'settings'], ['Credits', 'credits']], i, sv = COY.save ? COY.save.exists() : null, self = this;
      if (sv) items.unshift(['Continue', '!continue']); var stepY = items.length > 6 ? 34 : 38, bh = items.length > 6 ? 29 : 32;
      G.backdrop(ctx, t + 10); menuDark(ctx, t);
      G.title(ctx, D.TITLE, W / 2, 84, 60, '#fff2b0', '#d83a18'); menuBlood(ctx, t);
      T(ctx, D.TAGLINE, W / 2, 124, { size: 12, kind: 'serif', align: 'center', color: '#e8d8b0' });
      G.panel(ctx, W / 2 - 150, 160, 300, 250, { gold: true, dark: 0.2 });
      var hint = sv ? 'Suspended: ' + sv.name + '  \u00b7  level ' + sv.lvl + ' ' + sv.crime + '  \u00b7  ' + sv.area + ' (depth ' + sv.depth + ')' : null, hintCol = '#a8a0b0';
      for (i = 0; i < items.length; i++) { var id = items[i][1], by = 170 + i * stepY, fresh = id === 'create' || id === '!quick', armed = sv && fresh && this.abandon === id, label = armed ? 'Abandon ' + String(sv.name).split(' ')[0] + '? Click again' : items[i][0];
        if (UI.over(W / 2 - 125, by, 250, bh)) { if (id === '!quick') { hint = 'Fate fills in the form: crime, knowledge, body, looks and name. Two extra bandages for your trouble.'; hintCol = '#ffd878'; } if (id === '!continue') { hint = 'Take up ' + sv.name + ' where you left off. The save is read once and then it is gone.'; hintCol = '#ffd878'; } if (sv && fresh) { hint = 'Starting a new sentence abandons ' + sv.name + ' for good.'; hintCol = '#ff9070'; } } else if (armed) this.abandon = null;
        if (UI.button(ctx, W / 2 - 125, by, 250, bh, label, { id: items[i][0], size: armed ? 12 : 15, color: armed ? '#ff9070' : id === '!continue' ? '#ffd878' : undefined, key: i === 0 ? 'enter' : null })) {
          if (sv && fresh && !armed) { this.abandon = id; return; } this.abandon = null;
          if (id === '!continue') { var res = COY.save.resume(); if (!res.ok) this.notice = res.why; return; }
          if (id === '!quick') COY.quickplay(); else COY.setState(id, { back: 'menu' }); return; } }
      if (this.notice) { hint = this.notice; hintCol = '#ff9070'; } if (hint) T(ctx, hint, W / 2, 414, { size: 9, align: 'center', color: hintCol });
      G.panel(ctx, W / 2 - 300, 430, 600, 40, { dark: 0.5, inset: true });
      T(ctx, 'FORTUNE OF THE CONDEMNED', W / 2, 435, { size: 8, align: 'center', color: '#8a8490' });
      T(ctx, this.fortune, W / 2, 449, { size: 11, kind: 'serif', align: 'center', color: '#40ff90' });
      var n = COY.records().length; T(ctx, n + ' soul' + (n === 1 ? '' : 's') + ' on the tally  ·  ' + COY.VERSION, W / 2, 512, { size: 9, align: 'center', color: '#8a8490' });
    }
  };

  // ------------------------------------------------------------ intro crawl
  (function () { var md = S.menu.draw; S.menu.draw = function (ctx) { md.call(this, ctx); if (this.fadeIn > 0) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, this.fadeIn / 0.8).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); } }; })();   // the menu comes up out of the title's black
  S.intro = {
    enter: function (a) { this.cfg = a.cfg; this.t = 0; this.toll = 6.5; A.splash('crawl'); },
    update: function (dt) { this.t += dt; if (this.t > this.toll && this.t < 26) { this.toll += 6.5; A.splash('toll'); } if (this.t > 28 || (this.t > 0.4 && anyKey())) { eat(); A.splashStop(); A.splash('descend'); g.start(this.cfg); COY.setState('play'); } },
    draw: function (ctx) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      var y0 = H - this.t * 42;
      for (var i = 0; i < D.ABSTRACT.length; i++) { var y = y0 + i * 30; if (y < -30 || y > H) continue; ctx.globalAlpha = COY.clamp(Math.min((H - y) / 120, y / 120), 0, 1); T(ctx, D.ABSTRACT[i], W / 2, y, { size: 19, kind: 'serif', align: 'center', color: '#e8c860' }); }
      ctx.globalAlpha = 1; T(ctx, 'any key to skip', W - 12, H - 18, { size: 9, align: 'right', color: '#5a5460' });
    }
  };

  // ------------------------------------------------------------ play
  S.play = {
    update: function (dt) { g.keysTop(); g.update(dt); A.tick(true); },
    draw: function (ctx) { if (COY.jailHook) COY.jailHook(); g.draw(ctx); }
  };

  // ------------------------------------------------------------ death / victory
  function epitaph(ctx, y) {
    var run = g.run, p = g.p, act = D.ACTS.filter(function (a) { return a.id === g.area.def.act; })[0], sc = g.score ? g.score() : null, rows = [['Points', sc ? COY.fmtPoints(sc.total) : '0'], ['Name', run.name], ['Level', p.lvl], ['Crime', g.leaf.cat.n + ' (' + g.leaf.n + ')'], ['Knowledge', g.school.n], ['Reached', act.n + ': ' + g.area.def.n],
      ['Skills learned', Object.keys(p.skills).filter(function (k) { return p.skills[k].lv > 0; }).length], ['Slain', run.kills], ['Time lived', fmtTime(run.time)], ['Justice', g.DIFF[run.diff]], ['Seed', run.seed]];
    rows.forEach(function (r, i) { T(ctx, r[0], W / 2 - 150, y + i * 16, { size: i ? 10 : 11, color: i ? '#8a8490' : '#ffd878' }); T(ctx, G.fit(ctx, String(r[1]), 222, i ? 11 : 13, i ? 'serif' : 'mono'), W / 2 + 150, y + i * 16 - (i ? 0 : 1), { size: i ? 11 : 13, kind: i ? 'serif' : 'mono', align: 'right', color: i ? '#e8d8b0' : '#ffe9a0' });   /* v0.49: fitted by width */ });
    if (sc) T(ctx, sc.parts.filter(function (q) { return q[2] > 0; }).map(function (q) { return (q[0] === 'walked free' || q[0] === 'free, by the Name' ? q[0] : q[1] + ' ' + q[0]) + ' ' + COY.fmtPoints(q[2]); }).join('   \u00b7   ') || 'Nothing climbed, nothing gained.', W / 2, 382, { size: 9, align: 'center', color: '#a89878' });
  }
  function achievements(ctx, y) {
    var a = g.run.ach, L = [[a.princess, 'Save the princess'], [a.imprisoned > 0 && a.freed >= a.imprisoned, 'Free all those imprisoned  (' + a.freed + '/' + a.imprisoned + ' found)'], [a.throne, 'Usurp the throne']];
    L.forEach(function (l, i) { T(ctx, (l[0] ? '[x] ' : '[ ] ') + l[1], W / 2, y + i * 16, { size: 10, kind: 'mono', align: 'center', color: l[0] ? '#ffd040' : '#6a6470' }); });
  }
  S.dead = {
    enter: function () { this.t = 0; },
    update: function (dt) { this.t += dt; A.tick(false); },
    draw: function (ctx) {
      G.backdrop(ctx, this.t); ctx.fillStyle = 'rgba(40,0,0,0.72)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, 'THY SENTENCE IS CARRIED OUT', W / 2, 58, 34, '#ffb0a0', '#b01810');
      T(ctx, g.run.cause + '.', W / 2, 92, { size: 14, kind: 'serif', align: 'center', color: '#ff9070' });
      G.panel(ctx, W / 2 - 180, 122, 360, 252, { gold: true, dark: 0.4 }); epitaph(ctx, 136); achievements(ctx, 316);
      if (UI.button(ctx, W / 2 - 300, 400, 190, 38, 'Another Sentence', { key: 'enter' })) { COY.setState('create'); return; }
      if (UI.button(ctx, W / 2 - 95, 400, 190, 38, 'Same Seed Again', {})) { g.start(g.run.cfg); COY.setState('play'); return; }
      if (UI.button(ctx, W / 2 + 110, 400, 190, 38, 'Main Menu', {})) COY.setState('menu');
      T(ctx, 'Perma-death: the tally is updated, and your bones stay where you fell.', W / 2, 456, { size: 10, align: 'center', color: '#8a8490' });
    }
  };
  S.victory = {
    enter: function () { this.t = 0; A.sfx('level'); },
    update: function (dt) { this.t += dt; A.tick(false); },
    draw: function (ctx) {
      var g2 = ctx.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, '#f8d890'); g2.addColorStop(0.6, '#e08840'); g2.addColorStop(1, '#402010'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(W / 2, 330, 90 + Math.sin(this.t) * 3, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#20140c'; ctx.beginPath(); ctx.moveTo(0, H); for (var x = 0; x <= W; x += 8) ctx.lineTo(x, 400 - COY.fbm(x * 0.006, 2, 3, 4) * 110); ctx.lineTo(W, H); ctx.fill();
      G.title(ctx, 'FREE LAND', W / 2, 60, 60, '#ffffff', '#ffd040'); T(ctx, g.run.ledger ? 'You said the Name at the gate. Behind you, on a hundred floors, every door is standing open.' : 'You reached it in living flesh. Your criminal disposition is erased.', W / 2, 100, { size: 13, kind: 'serif', align: 'center', color: '#402010', shadow: false });
      G.panel(ctx, W / 2 - 180, 126, 360, 252, { gold: true, dark: 0.4 }); epitaph(ctx, 140); achievements(ctx, 320);
      if (UI.button(ctx, W / 2 - 200, 400, 190, 38, 'Another Sentence', { key: 'enter' })) { COY.setState('create'); return; }
      if (UI.button(ctx, W / 2 + 10, 400, 190, 38, 'Main Menu', {})) COY.setState('menu');
    }
  };

  // ------------------------------------------------------------ hall of records
  function die(ctx, x, y, col) { ctx.fillStyle = col; ctx.fillRect(x, y, 9, 9); ctx.fillStyle = '#150e0b'; [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]].forEach(function (q) { ctx.fillRect(x + q[0], y + q[1], 1.4, 1.4); }); }
  S.records = {
    enter: function (a) { this.back = a.back || 'menu'; this.t = 0; this.sel = 0; },
    update: function (dt) { this.t += dt; var n = Math.min(18, COY.records().length); if (COY.pressed.escape) COY.setState(this.back); if (COY.pressed.arrowdown) this.sel = Math.min(n - 1, this.sel + 1); if (COY.pressed.arrowup) this.sel = Math.max(0, this.sel - 1); },
    draw: function (ctx) {
      G.backdrop(ctx, this.t + 50); ctx.fillStyle = 'rgba(4,2,8,0.8)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, 'HALL OF RECORDS', W / 2, 36, 30); var recs = COY.records(), i, self = this;
      G.panel(ctx, 30, 66, 668, 400, { gold: true, dark: 0.3 }); G.panel(ctx, 706, 66, 224, 400, { gold: true, dark: 0.3 });
      var cols = [['NAME', 66], ['CRIME', 246], ['KNOWLEDGE', 350], ['LV', 458], ['REACHED', 484], ['FATE', 584]];
      cols.forEach(function (c) { T(ctx, c[0], c[1], 78, { size: 9, color: '#8a8490' }); });
      if (!recs.length) T(ctx, 'The tally is empty. No one has yet been condemned.', 364, 240, { size: 13, kind: 'serif', align: 'center', color: '#8a8490' });
      for (i = 0; i < recs.length && i < 18; i++) {
        var r = recs[i], y = 96 + i * 20, col = r.won ? '#ffd040' : '#d8d0b8';
        if (UI.over(36, y - 4, 656, 20) && (UI.mx !== this.lmx || UI.my !== this.lmy)) this.sel = i; if (UI.button(ctx, 36, y - 4, 656, 20, '', { id: 'rec' + i, bare: true })) this.sel = i;
        ctx.fillStyle = i === this.sel ? 'rgba(214,170,70,0.16)' : '#120e18'; ctx.fillRect(36, y - 4, 656, 19); if (i === this.sel) { ctx.strokeStyle = '#d6aa46'; ctx.lineWidth = 1; ctx.strokeRect(36.5, y - 3.5, 655, 18); }
        T(ctx, r.won ? '★' : '†', 42, y, { size: 11, color: r.won ? '#ffd040' : '#a04040' }); if (r.quick) die(ctx, 53, y + 1, '#d6aa46');
        T(ctx, String(r.name).slice(0, 27), 66, y, { size: 10, kind: 'serif', color: col }); T(ctx, String(r.sub || r.crime).slice(0, 18), 246, y, { size: 10, color: col }); T(ctx, String(r.know).slice(0, 18), 350, y, { size: 10, color: col });
        T(ctx, String(r.lvl), 458, y, { size: 10, kind: 'mono', color: col }); T(ctx, String(r.stageName).slice(0, 17), 484, y, { size: 10, color: col }); T(ctx, String(r.cause).replace(/^Killed by /, '').slice(0, 20), 584, y, { size: 9, color: r.won ? '#80e0a0' : '#ff9070' });
      }
      // the one chosen, as they stood at the end
      var s = recs[Math.min(this.sel, recs.length - 1)];
      if (s) { var im = COY.portraitImg ? COY.portraitImg(s.pic) : null, px = 818, fy = 322;
        ctx.fillStyle = '#0d0a08'; ctx.fillRect(716, 76, 204, 256); var gr = ctx.createRadialGradient(px, 250, 10, px, 220, 150); gr.addColorStop(0, s.won ? 'rgba(120,96,30,0.5)' : 'rgba(96,24,20,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(716, 76, 204, 256);
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(px, fy - 4, 46, 9, 0, 0, 6.2832); ctx.fill();
        if (im) { var k = Math.min(232 / im.naturalHeight, 190 / im.naturalWidth), iw = im.naturalWidth * k, ih = im.naturalHeight * k; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, px - iw / 2, fy - ih, iw, ih); }
        else T(ctx, s.pic ? '...' : 'No likeness was taken.', px, 196, { size: 10, kind: 'serif', align: 'center', color: '#6a6470' });
        ctx.strokeStyle = '#3a3440'; ctx.lineWidth = 1; ctx.strokeRect(716.5, 76.5, 203, 255);
        if (s.quick) { die(ctx, 722, 82, '#d6aa46'); T(ctx, 'QUICKPLAY', 735, 83, { size: 8, color: '#d6aa46' }); }
        T(ctx, String(s.name).slice(0, 30), px, 338, { size: 12, kind: 'serif', align: 'center', color: s.won ? '#ffd040' : '#f0e6c8' });
        T(ctx, (s.sub || s.crime) + '  ·  ' + s.know, px, 355, { size: 9, align: 'center', color: '#a8a0b0' });
        T(ctx, 'Level ' + s.lvl + '  ·  ' + s.stageName, px, 369, { size: 9, align: 'center', color: '#a8a0b0' });
        G.wrap(ctx, String(s.cause), 718, 386, 200, 12, { size: 9, kind: 'serif', color: s.won ? '#80e0a0' : '#ff9070' });
        T(ctx, (s.state && s.state.length ? 'At the end: ' + s.state.join(', ') : 'At the end: clothed and unchained'), 718, 424, { size: 8, color: '#8a8490' });
        T(ctx, s.kills + ' slain  ·  ' + fmtTime(s.time || 0) + '  ·  seed ' + s.seed, 718, 437, { size: 8, color: '#8a8490' }); T(ctx, String(s.date || ''), 718, 450, { size: 8, color: '#6a6470' }); }
      else T(ctx, 'No one yet.', 818, 240, { size: 11, kind: 'serif', align: 'center', color: '#6a6470' });
      this.lmx = UI.mx; this.lmy = UI.my;
      if (UI.button(ctx, 30, 480, 120, 28, 'Back', {})) COY.setState(this.back);
      T(ctx, '★ walked free     † sentence carried out', W - 30, 488, { size: 9, align: 'right', color: '#8a8490' }); T(ctx, 'quickplay', W - 250, 488, { size: 9, align: 'right', color: '#8a8490' }); die(ctx, W - 306, 488, '#d6aa46');
    }
  };

  // ------------------------------------------------------------ settings
  S.settings = {
    enter: function (a) { this.back = a.back || 'menu'; this.t = 0; this.confirm = false; this.wipe = 0; this.wiped = false; },
    update: function (dt) { this.t += dt; if (COY.pressed.escape) { COY.saveSettings(); COY.setState0(this.back); } },
    draw: function (ctx) {
      var s = COY.settings, x = W / 2 - 230, y = 96;
      G.backdrop(ctx, this.t + 90); ctx.fillStyle = 'rgba(4,2,8,0.8)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, 'SETTINGS', W / 2, 40, 30); G.panel(ctx, x - 20, 70, 500, 404, { gold: true, dark: 0.3 });
      s.master = UI.slider(ctx, x, y, 460, 'Master volume', s.master, 'master'); s.music = UI.slider(ctx, x, y + 30, 460, 'Dirge (music)', s.music, 'music'); s.sfx = UI.slider(ctx, x, y + 60, 460, 'Clangour (effects)', s.sfx, 'sfx');
      A.volumes();
      var tg = [['shake', 'Screen shake'], ['crt', 'CRT scanlines'], ['gore', 'Blood'], ['autoEngage', 'Auto-engage nearby foes'], ['hints', 'Control hints'], ['bigText', 'Larger text'], ['fps', 'Show frame rate'], ['steady', 'Steady frame rate']];
      for (var i = 0; i < tg.length; i++) s[tg[i][0]] = UI.toggle(ctx, x + (i % 2) * 236, y + 100 + (i >> 1) * 30, 224, tg[i][1], s[tg[i][0]]);
      if (UI.button(ctx, x, y + 222, 224, 26, this.confirm ? 'Really burn the tally?' : 'Burn the Hall of Records', { id: 'Burn', size: 11, color: '#ff9070' })) { if (this.confirm) { COY.store.set('coy_records', []); this.confirm = false; } else this.confirm = true; }
      if (UI.button(ctx, x + 236, y + 222, 224, 26, 'Restore defaults', { id: 'Defaults', size: 11 })) { for (var k in COY.DEFAULT_SETTINGS) s[k] = COY.DEFAULT_SETTINGS[k]; }
      /* v0.60: if anything on the screen has stopped drawing: the canvas is wiped back to new, the window measured again, and every painted thing painted again. Nothing in the run is touched */
      if (UI.button(ctx, x, y + 252, 460, 26, this.fresh > 0 ? 'The screen has been drawn afresh' : 'Refresh the screen', { id: 'Refresh', size: 11 })) { COY.refreshScreen(); this.fresh = 2.5; } if (this.fresh > 0) this.fresh -= COY.dt || 0.016;
      /* v0.39: everything the game has kept, burned at once. Asked twice. Not offered in the middle of a sentence. */
      var inRun = this.back !== 'menu', wl = this.wiped ? 'All of it is ash. You begin as one who has seen nothing.' : this.wipe ? 'Really? Records, discoveries and the saved sentence all burn' : 'Reset all game data';
      if (UI.button(ctx, x, y + 282, 460, 26, wl, { id: 'ResetAll', size: 11, color: '#ff7060', off: inRun || this.wiped })) { if (this.wipe) { COY.resetAll(); this.wipe = 0; this.wiped = true; this.confirm = false; } else this.wipe = 1; }
      T(ctx, inRun ? 'Settings are kept in this browser. Game data can be reset from the main menu.' : 'Settings are kept in this browser, and are not touched by a reset.', W / 2, y + 313, { size: 9, align: 'center', color: '#6a6470' });
      if (COY.faultLine) T(ctx, G.fit(ctx, 'Last fault (' + (COY.faults || 1) + '): ' + COY.faultLine, 470, 8), W / 2, y + 325, { size: 8, align: 'center', color: '#a06a5a' });
      if (UI.button(ctx, W / 2 - 70, y + 334, 140, 28, 'Done', { key: 'enter' })) { COY.saveSettings(); COY.setState0(this.back); }
    }
  };
  // return to a state without re-running its enter() (so pausing into Settings does not reset the run)
  COY.setState0 = function (name) { if (name === 'play') { COY.stateName = name; COY.state = S[name]; } else COY.setState(name); };

  // ------------------------------------------------------------ credits
  S.credits = {
    enter: function () { this.t = 0; },
    update: function (dt) { this.t += dt; if (this.t > 0.3 && anyKey()) { eat(); COY.setState('menu'); } },
    draw: function (ctx) {
      G.backdrop(ctx, this.t + 110); ctx.fillStyle = 'rgba(4,2,8,0.8)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, D.TITLE, W / 2, 70, 44, '#fff2b0', '#d83a18');
      var L = [['Design & Direction', D.STUDIO], ['', ''], ['Art', 'Drawn by arithmetic, anew each sentence'], ['Music', 'A dirge that writes itself'], ['World', 'Seeded noise, cellular caves, and spite'], ['', ''], ['Built as a sketch', COY.VERSION], ['', ''], ['Dedicated to', 'everyone who ever died on dungeon level 1']];
      L.forEach(function (l, i) { T(ctx, l[0], W / 2 - 14, 140 + i * 26, { size: 11, align: 'right', color: '#8a8490' }); T(ctx, l[1], W / 2 + 14, 138 + i * 26, { size: 14, kind: 'serif', color: '#e8d8b0' }); });
      T(ctx, 'any key to return', W / 2, 480, { size: 10, kind: 'serif', align: 'center', color: '#8a8068' });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
