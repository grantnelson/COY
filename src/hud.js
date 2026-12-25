/* CRIMES OF YORE — hud.js: the HUD and every in-game panel: pack, character and skills, world map,
   encounters, shops, altars, level-up, help and pause. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, R = COY.raster, Art = COY.art, A = COY.audio, UI = COY.ui, g = COY.game;
  var W = COY.W, H = COY.H, Tx = G.text;
  var STN = { haste: 'FAST', slow: 'SLOWED', confuse: 'CONFUSED', blind: 'BLIND', halluc: 'HALLUCINATING', sleep: 'ASLEEP', sick: 'DEATHLY SICK', poison: 'POISONED', burn: 'BURNING', bleed: 'BLEEDING', levit: 'LEVITATING', invis: 'INVISIBLE', sight: 'TRUE SIGHT', might: 'MIGHTY', stone: 'STONESKIN', held: 'HELD', stun: 'STUNNED', rad: 'IRRADIATED', strangle: 'STRANGLING', glow: 'LIT', shakes: 'WITHDRAWAL', fear: 'AFRAID' };
  var BAD = { slow: 1, confuse: 1, blind: 1, halluc: 1, sleep: 1, sick: 1, poison: 1, burn: 1, bleed: 1, held: 1, stun: 1, rad: 1, strangle: 1, shakes: 1, fear: 1 };
  var CLS = ['weapon', 'ammo', 'armor', 'potion', 'scroll', 'wand', 'ring', 'amulet', 'book', 'rune', 'food', 'tool', 'key', 'gem'];

  g.context = function () { // what can be done right here
    var p = g.p, Ar = g.area, out = [], i, k;
    g.npcs.forEach(function (n) { if (g.dist(n, p) < 1.4) out.push(['E', 'Talk to ' + n.def.n]); });
    Ar.objs.forEach(function (o) { if (g.dist(o, p) < 1.3 && !o.gone && o.found !== false) out.push(['E', o.type === 'portal' ? g.objName(o) + (o.open ? '' : o.lock === 'boss' ? '  [barred]' : o.lock === 'lever' ? '  [grated: find the lever]' : o.lock === 'pick' ? '  [locked: pick it]' : o.lock === 'worn' ? '  [old lock: E to break it, slow and loud]' : o.lock === 'key' ? '  [locked: someone here carries the key]' : D.ITEMS[o.lock] ? '  [locked: ' + D.ITEMS[o.lock].n + ']' : '') : o.type === 'chest' ? (o.open ? 'Empty chest' : 'Open the chest' + (o.locked ? ' (locked)' : '')) : o.type === 'lever' ? 'Pull the lever' : o.type === 'altar' ? 'The altar' : o.type === 'throne' ? 'Sit upon the throne' : 'Dig up the grave of ' + o.bones.name]); });
    for (k in Ar.doors) { var dd = Ar.doors[k]; if (dd.found && dd.state === 'locked' && Math.hypot(dd.x + 0.5 - p.x, dd.y + 0.5 - p.y) < 1.5) { out.push(['E', dd.gaoler ? 'Gaol Master\u2019s door  [break it down]' : dd.imp === 'rubble' ? 'Clear the fallen stone  [slow, loud]' : dd.imp ? 'Pull the barricade apart  [or break it]' : 'Locked door' + (dd.key ? '  [' + D.ITEMS[dd.key].n + ' or pick]' : '  [pick it, or break it]')]); break; } }
    Ar.traps.forEach(function (t) { if (t.found && !t.sprung && !t.mine && g.dist(t, p) < 1.3) out.push(['E', 'Disarm the ' + t.type + ' trap']); });
    /* v0.52: the prompt names the nearest thing in reach, which is the one G takes (it named the first in the list, which could be another) */
    var nearIt = null, nearD = 1.0; for (i = 0; i < Ar.items.length; i++) { var o = Ar.items[i], od = g.dist(o, p); if (od < nearD && g.reach(o.x, o.y)) { nearD = od; nearIt = o; } }
    if (nearIt) out.push(['G', (nearIt.it.shop ? 'Buy ' : 'Pick up ') + g.itemName(nearIt.it, true) + (nearIt.it.shop ? ' (' + g.price(g.baseCost(nearIt.it)) + 'g; Shift+G steal)' : '')]);
    var m = g.nearestAlly(2.2, function (a) { return a.def.mount; }); if (m && !p.mount) out.push(['V', m.saddled ? 'Mount ' + m.n : m.n + ' needs a saddle']); if (p.mount) out.push(['V', 'Dismount']);
    if (Ar.nearWater(p.x, p.y, 2 + g.skill('castdist') * 0.6) && (g.findItem('rod') || g.findItem('legendrod'))) out.push(['', 'Water in reach: apply your rod to fish']);
    return out;
  };
  // the automap: what you have seen of this level, turned to match the view
  function mini(ctx, x, y, w, h) {
    var F = g.F, p = g.p, n = F.n, i, c = F.mapC;
    if (!c) { c = F.mapC = G.mk(n, n); F.mapX = c.getContext('2d'); F.mapI = F.mapX.createImageData(n, n); F.mapT = -1; }
    if (F.mapT !== (g.run.time * 4 | 0)) { F.mapT = g.run.time * 4 | 0; var d = F.mapI.data, j; for (i = 0; i < n * n; i++) { j = i * 4; if (!F.seen[i]) { d[j + 3] = 0; continue; } var dr = F.doors[i]; if (dr && dr.found) { d[j] = 200; d[j + 1] = dr.state === 'open' ? 170 : 60; d[j + 2] = 50; } else if (F.wall[i] || dr) { d[j] = 64; d[j + 1] = 58; d[j + 2] = 76; } else if (F.water[i]) { d[j] = 40; d[j + 1] = 80; d[j + 2] = 140; } else { var v = F.room[i] ? 150 : 172; d[j] = v; d[j + 1] = v - 8; d[j + 2] = v - 30; } d[j + 3] = F.vis[i] ? 255 : 170; } F.mapX.putImageData(F.mapI, 0, 0); }
    G.panel(ctx, x - 2, y - 2, w + 4, h + 4, { inset: true, fill: '#06050a' });
    var sc = h > 60 ? 1.8 : 1.25, cx = x + w / 2, cy = y + h / 2, mp = function (wx, wy) { return [cx + ((wx - p.x) - (wy - p.y)) * sc, cy + ((wx - p.x) + (wy - p.y)) * sc * 0.5]; }, pt = function (o, col, r) { var q = mp(o.x, o.y); if (q[0] < x || q[0] > x + w || q[1] < y || q[1] > y + h) return; ctx.fillStyle = col; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); };
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); var o0 = mp(0, 0); ctx.transform(sc, sc * 0.5, -sc, sc * 0.5, o0[0], o0[1]); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0); ctx.restore(); ctx.imageSmoothingEnabled = true;
    F.objs.forEach(function (o) { if (o.gone || o.found === false || !(o.spied || F.seen[Math.floor(o.y) * n + Math.floor(o.x)])) return; if (o.type === 'portal') pt(o, o.kind === 'up' || o.kind === 'gate' ? (o.open ? '#60ffd0' : '#ffb040') : o.kind === 'secret' ? '#ff80ff' : '#80a0ff', 2.5); else if (o.type === 'lever') pt(o, '#ffe060', 1.5); else if (o.type === 'chest' && !o.open) pt(o, '#d8a020', 1.5); else if (o.type === 'altar') pt(o, '#ffffff', 1.5); });
    g.npcs.forEach(function (q) { if (F.seen[Math.floor(q.y) * n + Math.floor(q.x)]) pt(q, '#ffe060', 1.5); });
    g.foes.forEach(function (e) { if (!e.dead && g.canSee(e)) pt(e, g.hostile(e) ? '#ff4030' : '#c0c0c0', 1.5); });
    g.allies.forEach(function (e) { if (!e.dead) pt(e, '#40e060', 1.5); });
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 2, cy - 2, 4, 4);
  }
  g.miniMap = mini;

  g.drawHud = function (ctx) {
    var p = g.p, d = p.d, Ar = g.area, HY = g.HUD_Y, i, c = g.run.clim, act = D.ACTS.filter(function (a) { return a.id === Ar.def.act; })[0];
    G.panel(ctx, 0, 0, W, 22, { dark: 0.3 });
    /* v0.49: the top rail is set like a line of type, not a row of fixed columns: each piece is measured and follows the last, with a
       small stud between, so a long place-name pushes its neighbours along and cannot run under them. Left: where you are. Middle:
       whether time moves. Right, against the buttons: the weather, the wind, the hour, your purse. When room runs short the depth is
       said shortly, and then the place-name is fitted to what is left. No terminal blue: the rail speaks in bone, brass and ash. */
    var tW = function (str, size, kind) { ctx.font = G.font(size, kind); return ctx.measureText(str).width; }, stud = function (x) { ctx.fillStyle = '#6b5a30'; ctx.beginPath(); ctx.moveTo(x, 8.5); ctx.lineTo(x + 2.5, 11); ctx.lineTo(x, 13.5); ctx.lineTo(x - 2.5, 11); ctx.closePath(); ctx.fill(); };
    var ao = g.auto && g.auto.on, asp = ao && g.autoSpeed ? g.autoSpeed() : 1, tState = ao ? 'AUTOPLAY' + (asp > 1 ? ' ' + asp + '\u00d7' : '') : g.running ? 'TIME FLOWS' : 'TIME HOLDS', tCol = ao ? '#e8c860' : g.running ? '#e0a050' : '#9cc0d0';   /* v0.30: while he is on his own, the top of the screen says so */
    var we = D.WEATHER[g.weather()], tmp = Math.round(g.temp()), hr = Math.floor(c.time * 24), sWe = we.n + '  ' + tmp + '\u00b0', sKn = Math.round(c.wind.gust * 40) + ' kn', sSky = Ar.def.out ? (g.night() > 0.4 ? 'Night ' : 'Day ') + (hr < 10 ? '0' : '') + hr + 'h' : 'No sky', sGold = String(p.gold);
    var rx = 780, wGold = tW(sGold, 10), wSky = tW(sSky, 10), wKn = tW(sKn, 10), wWe = tW(sWe, 10);
    Tx(ctx, sGold, rx, 6, { size: 10, color: '#f0cc58', align: 'right' }); rx -= wGold + 6; ctx.fillStyle = '#7a5a14'; ctx.beginPath(); ctx.arc(rx, 11, 4, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#e0b040'; ctx.beginPath(); ctx.arc(rx, 11, 3, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#fff0b0'; ctx.fillRect(rx - 2, 9, 2, 1); g.hudGoldX = rx; rx -= 14; stud(rx); rx -= 9;
    Tx(ctx, sSky, rx, 6, { size: 10, color: Ar.def.out ? (g.night() > 0.4 ? '#9a98c4' : '#e8d08a') : '#8f866f', align: 'right' }); rx -= wSky + 9; stud(rx); rx -= 9;
    Tx(ctx, sKn, rx, 6, { size: 10, color: '#b7ab8c', align: 'right' }); rx -= wKn + 12;
    var cx = rx, cy = 11, wa = c.wind.a; ctx.strokeStyle = '#7d6a3c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, 6.2832); ctx.stroke(); ctx.strokeStyle = '#e8dfc8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - Math.cos(wa) * 4.5, cy - Math.sin(wa) * 4.5); ctx.lineTo(cx + Math.cos(wa) * 4.5, cy + Math.sin(wa) * 4.5); ctx.stroke(); ctx.fillStyle = '#c8482c'; ctx.fillRect(cx + Math.cos(wa) * 4.5 - 1, cy + Math.sin(wa) * 4.5 - 1, 3, 3); rx -= 16; stud(rx); rx -= 9;
    Tx(ctx, sWe, rx, 6, { size: 10, color: tmp < 0 ? '#8fb4d8' : tmp > 32 ? '#e08850' : '#b7ab8c', align: 'right' }); rx -= wWe + 9;
    var sAct = act.roman + '. ' + act.n.toUpperCase(), sZone = String(Ar.def.n), fl = D.floorsOf(Ar.area), sDep = g.depth() > 0 ? 'DEPTH ' + g.depth() + (fl > 1 ? '  \u00b7  LEVEL ' + (Ar.idx + 1) + ' OF ' + fl : '') : 'THE SURFACE', wSt = tW(tState, 9, 'title') + 14, room = rx - 14 - wSt - 18 - 8;
    var wAct = tW(sAct, 10, 'title'), wZone = tW(sZone, 11, 'serif'), need = function () { return wAct + 18 + wZone + 18 + tW(sDep, 9, 'mono'); };
    if (need() > room && g.depth() > 0) sDep = 'DEPTH ' + g.depth() + (fl > 1 ? '  \u00b7  ' + (Ar.idx + 1) + '/' + fl : ''); if (need() > room) { sZone = G.fit(ctx, sZone, Math.max(40, room - wAct - 36 - tW(sDep, 9, 'mono')), 11, 'serif'); wZone = tW(sZone, 11, 'serif'); }
    var lx = 8; Tx(ctx, sAct, lx, 6, { size: 10, kind: 'title', color: '#d6b25a' }); lx += wAct + 9; stud(lx); lx += 9; Tx(ctx, sZone, lx, 5, { size: 11, kind: 'serif', color: '#efe6cc' }); lx += wZone + 9; stud(lx); lx += 9; Tx(ctx, sDep, lx, 7, { size: 9, kind: 'mono', color: '#a89a78' }); lx += tW(sDep, 9, 'mono');
    var stx = Math.max(lx + 18, Math.min((lx + 18 + rx - wSt) / 2, 480 - wSt / 2)); g.hudRail = { left: lx, state: [stx, stx + wSt], right: rx };
    if (ao || g.running) { ctx.fillStyle = tCol; ctx.beginPath(); ctx.moveTo(stx, 7.5); ctx.lineTo(stx + 6, 11); ctx.lineTo(stx, 14.5); ctx.closePath(); ctx.fill(); } else { ctx.fillStyle = tCol; ctx.fillRect(stx, 7.5, 2, 7); ctx.fillRect(stx + 4, 7.5, 2, 7); }
    Tx(ctx, tState, stx + 12, 6.5, { size: 9, kind: 'title', color: tCol });
    if (UI.button(ctx, 788, 2, 40, 18, 'PACK', { size: 9, id: 'PACK' })) g.overlay = 'inv';
    if (UI.button(ctx, 830, 2, 44, 18, 'SKILLS', { size: 9, id: 'SKILLS' })) g.overlay = 'char';
    if (UI.button(ctx, 876, 2, 36, 18, 'MAP', { size: 9, id: 'MAP' })) g.overlay = 'map';
    if (UI.button(ctx, 914, 2, 42, 18, 'MENU', { size: 9, id: 'MENU' })) g.overlay = 'pause';
    // message line(s), NetHack style
    var logW = (!g.overlay && !g.dialog && !g.shop && COY.settings.automap !== false ? W - 176 : W) - 26;   // wrap short of the corner map, so nothing runs under it or off the edge
    var ly = 28; if (!g.overlay && !g.shop && !g.choices && !g.jailIntro && !g.loreView) for (i = Math.max(0, g.msgs.length - 5); i < g.msgs.length; i++) { var m = g.msgs[i]; if (m.t <= 0) continue; ctx.globalAlpha = Math.min(1, m.t); ly += G.wrap(ctx, m.s + (m.n > 1 ? '  (x' + m.n + ')' : ''), 10, ly, logW, 14, { size: 11, kind: 'text', color: m.c }); } ctx.globalAlpha = 1;   /* v0.49: in the medium weight, and not drawn under a page laid over the game, where it showed through behind the page's heading */
    // bottom panel (v0.34): three zones on one grid. YOU (who, how whole, what ails you) | HERE (what is at hand) | HANDS (autoplay, spells or keys).
    // Two voices only: serif for names and captions, the plain face for numbers and what is said. Captions are one size and one colour throughout.
    var CAP = { size: 8, kind: 'serif', color: '#9a8a64' }, VAL = { size: 10, color: '#e8e0c8' }, Z1 = 6, Z2 = 318, Z3 = 646, ZT = HY + 6, ZH = H - HY - 12, BX = 92, BW = 220;
    g.hudV2 = 1; G.panel(ctx, 0, HY, W, H - HY, {});
    function zone(x, w, cap) { G.panel(ctx, x, ZT, w, ZH, { inset: true, dark: 0.45 }); if (cap) Tx(ctx, cap, x + w - 8, ZT + 4, { size: 8, kind: 'serif', color: '#6a5e44', align: 'right' }); }
    function chip(x, y, t, col) { ctx.font = G.font(8); var w = Math.ceil(ctx.measureText(t).width) + 10; col = G.ink(col); ctx.fillStyle = '#0b0907'; ctx.fillRect(x, y, w, 12); ctx.globalAlpha = 0.14; ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w - 2, 10); ctx.globalAlpha = 0.85; ctx.fillRect(x, y, 2, 12); ctx.globalAlpha = 0.28; ctx.fillRect(x + 2, y, w - 2, 1); ctx.globalAlpha = 1; Tx(ctx, t, x + 6, y + 2, { size: 8, color: col }); return w; }
    /* the part of a standing figure worth a portrait: from just above the head down a little past the chest, centred on the head. Found once per picture. */
    function bust(c, asp) { if (c._bust && c._bustA === asp) return c._bust; var w = c.width, h = c.height, d = c.raw, x, y, top = -1, bot = -1, l = w, r = 0, out = [22, 4, 80, 74];
      try { if (!d) d = c.getContext('2d').getImageData(0, 0, w, h).data; for (y = 0; y < h && top < 0; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { top = y; break; } for (y = h - 1; y > top && bot < 0; y--) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { bot = y; break; }
        if (top >= 0 && bot > top) { var tall = bot - top, hh = Math.max(24, Math.round(tall * 0.5)), y1 = Math.min(h, top + Math.round(tall * 0.22)); for (y = top; y < y1; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < l) l = x; if (x > r) r = x; }
          var cx = (l + r) / 2, ww = hh * asp, sy = Math.max(0, top - Math.round(tall * 0.06)); out = [Math.max(0, Math.min(w - ww, Math.round(cx - ww / 2))), sy, Math.round(Math.min(ww, w)), Math.min(hh, h - sy)]; } } catch (e) { /* the old window */ }
      c._bust = out; c._bustA = asp; return out; }
    function keycap(x, y, k, label) { ctx.font = G.font(8, 'mono'); var kw = Math.max(14, Math.ceil(ctx.measureText(k).width) + 8); G.keycap(ctx, x, y, kw, 12); Tx(ctx, k, x + kw / 2, y + 2, { size: 8, kind: 'mono', align: 'center', color: '#f3dc9a' }); Tx(ctx, label, x + kw + 4, y + 2, { size: 8, kind: 'serif', color: '#b7ab8c' }); ctx.font = G.font(8, 'serif'); return kw + 4 + Math.ceil(ctx.measureText(label).width) + 10; }
    // ---- YOU
    zone(Z1, 310, '');
    /* v0.49: the portrait is drawn from a model three times the size of the one in the field, in a frame of its own */ G.portraitFrame(ctx, Z1 + 5, ZT + 5, 72, ZH - 10, function () { if (!G.portrait(ctx, p.model, Z1 + 5, ZT + 5, 72, ZH - 10)) { var fr = COY.r3.frame(p.model, 'idle', 0, 2), bu = bust(fr, 72 / (ZH - 10)); ctx.drawImage(fr, bu[0], bu[1], bu[2], bu[3], Z1 + 5, ZT + 5, 72, ZH - 10); } });
    var sLv = 'LEVEL ' + p.lvl; ctx.font = G.font(8, 'title'); var wLv = ctx.measureText(sLv).width; Tx(ctx, G.fit(ctx, String(g.run.name), BW - wLv - 10, 12, 'serif'), BX, ZT + 2, { size: 12, kind: 'serif', color: '#f3dc9a' });   /* v0.49: fitted by its width, not cut at a count of letters */
    Tx(ctx, sLv, BX + BW, ZT + 5, { size: 8, kind: 'title', color: '#d6b25a', align: 'right' });
    var sub = g.leaf.n + '  \u00b7  ' + g.school.n; Tx(ctx, G.fit(ctx, sub, BW, CAP.size, CAP.kind), BX, ZT + 16, CAP);
    var need = D.xpNeed ? (p.lvl >= D.MAX_LEVEL ? 1 : D.xpNeed(p.lvl)) : 1, xf = D.xpNeed ? (p.lvl >= D.MAX_LEVEL ? 1 : Math.min(1, (p.xp || 0) / need)) : 0; ctx.fillStyle = '#19140f'; ctx.fillRect(BX, ZT + 26, BW, 2); ctx.fillStyle = '#c8a030'; ctx.fillRect(BX, ZT + 26, Math.round(BW * xf), 2);   /* experience: a hairline under the name */
    var by = ZT + 30, sh = d.aegis ? 1 : 0; if (sh) { var wf = Math.max(0, Math.min(1, (p.aegis || 0) / d.aegis)); G.bar(ctx, BX, by, BW, 5, wf, p.aegisCalm < 0 ? '#5878a0' : '#78b8f0'); by += 6; }
    G.bar(ctx, BX, by, BW, sh ? 10 : 13, p.hp / d.maxHp, '#b01818', Math.max(0, Math.ceil(p.hp)) + ' / ' + d.maxHp + (sh ? '  \u00b7  shield ' + Math.floor(p.aegis || 0) + '/' + d.aegis : '')); by += (sh ? 10 : 13) + 1;
    G.bar(ctx, BX, by, BW, sh ? 9 : 11, p.fp / d.maxFp, '#2848c0', Math.floor(p.fp) + ' / ' + d.maxFp); by = ZT + 57;   /* v0.50: the blue bar is Focus and does not need to say so */
    var fq = COY.clamp(p.nut / 1200, 0, 1), wq = COY.clamp((p.water === undefined ? 1000 : p.water) / 1000, 0, 1);   // food and water, where you look for health
    Tx(ctx, 'FOOD', BX, by - 1, CAP); G.bar(ctx, BX + 30, by, 76, 6, fq, p.nut < 150 ? '#c03020' : '#a8842c'); var skW = 0;   /* v0.50: the three pips for the drinks left in the skin are gone from here; the pack says how many (waterskin 3/3) */
    Tx(ctx, 'WATER', BX + 114, by - 1, CAP); G.bar(ctx, BX + 150, by, 70 - skW, 6, wq, wq < 0.25 ? '#c03020' : '#2f86a8');
    var tags = [], hs = p.nut <= 0 ? 'STARVING' : p.nut < 50 ? 'WEAK' : p.nut < 150 ? 'HUNGRY' : p.nut > 1500 ? 'SATIATED' : null; if (hs) tags.push([hs, p.nut < 150 ? '#ff8060' : '#80e0a0']); if (g.hudTags) g.hudTags(tags);
    for (var k in p.st) { if (k === 'bleed' && g.bleeding) continue; tags.push([(k === 'sick' && g.sickWord ? g.sickWord() : STN[k]) || k.toUpperCase(), BAD[k] ? '#ff8060' : '#80e0a0']); }
    if (d.burden) tags.push([d.burden > 1 ? 'OVERLOADED' : 'BURDENED', '#ff8060']); if (p.cold > 0.3) tags.push(['FREEZING', '#80c0ff']); if (p.warm) tags.push(['WARMED', '#ffb060']); if (p.sneak) tags.push(['SNEAKING', '#b0a0ff']); if (p.ball) tags.push(['CHAINED', '#ff8060']); if (p.imbue) tags.push([D.SKILLS[p.imbue].n.toUpperCase(), '#ffd060']); if (p.damned) tags.push(['DAMNED', '#ff5030']); if (g.lightTags) g.lightTags(tags);
    /* what ails you: chips, the worst first, and a count of what would not fit */
    var rank = function (t) { return /^DOOM/.test(t[0]) ? 5 : /BLEEDING|SEEPING/.test(t[0]) ? 4 : /^(#ff5040|#c090ff|#70e040|#d8b050|#ff5030|#ff3020)$/.test(t[1]) ? 3 : /MANACLED|CHAINED|SNEAKING|WARMED|^TORCH|^LANTERN|IN THE LIGHT/.test(t[0]) ? 0 : /^#ff/.test(t[1]) ? 2 : 1; }; tags.sort(function (a2, b2) { return rank(b2) - rank(a2); });   /* wounds and afflictions first; what you woke with last */
    var sx = BX, cy = ZT + ZH - 14; g.hudChips = []; for (i = 0; i < tags.length; i++) { ctx.font = G.font(8); var cw = Math.ceil(ctx.measureText(tags[i][0]).width) + 10; if (sx + cw > BX + BW - (i < tags.length - 1 ? 22 : 0)) { Tx(ctx, '+' + (tags.length - i), sx + 2, cy + 2, { size: 8, color: '#a89c80' }); break; } chip(sx, cy, tags[i][0], tags[i][1]); g.hudChips.push(tags[i][0]); sx += cw + 3; }
    // ---- HERE: what is at hand
    zone(Z2, 320, 'HERE');
    var cxl = g.context(), hov = g.hover;
    if (!cxl.length) Tx(ctx, g.running ? '' : 'Nothing stirs. Nothing will, until you do.', Z2 + 8, ZT + 6, { size: 9, kind: 'italic', color: '#8f866f' });
    var hinfo = g.hoverInfo ? g.hoverInfo() : null;
    /* v0.46: a key's box is as wide as its name (Shift+R ran out of its box and over the words beside it), and the words of every row start past the widest */ var cxn = Math.min(cxl.length, hinfo ? 4 : 5), ckw = 16; ctx.font = G.font(8, 'mono'); for (i = 0; i < cxn; i++) if (cxl[i][0]) ckw = Math.max(ckw, Math.ceil(ctx.measureText(cxl[i][0]).width) + 8); g.hudPromptKeyW = ckw;
    for (i = 0; i < cxn; i++) { var ry = ZT + 4 + i * 14; if (cxl[i][0]) { ctx.font = G.font(8, 'mono'); var ckw1 = Math.max(16, Math.ceil(ctx.measureText(cxl[i][0]).width) + 8); G.keycap(ctx, Z2 + 6, ry, ckw1, 12); Tx(ctx, cxl[i][0], Z2 + 6 + ckw1 / 2, ry + 2, { size: 8, kind: 'mono', align: 'center', color: '#f3dc9a' }); } Tx(ctx, G.fit(ctx, cxl[i][1], 316 - 18 - ckw - (i === 0 ? 34 : 0), 9), Z2 + 12 + ckw, ry + 1, { size: 9, color: '#d8d0b8' }); }
    if (hinfo) { ctx.fillStyle = 'rgba(255,233,160,0.07)'; ctx.fillRect(Z2 + 3, ZT + ZH - 17, 314, 14); var hn = String(hinfo.name), hh = G.fit(ctx, String(hinfo.hint || ''), 150, 8, 'serif'), hhW = hh ? ctx.measureText(hh).width + 12 : 0; Tx(ctx, G.fit(ctx, hn, 304 - hhW, 9), Z2 + 8, ZT + ZH - 15, { size: 9, color: hinfo.col || '#d8d0b8' }); if (hh) Tx(ctx, hh, Z2 + 313, ZT + ZH - 14, { size: 8, kind: 'serif', align: 'right', color: '#98a2a8' }); }
    void hov; void VAL;
    // ---- HANDS: the autoplay bar (drawn by autoplay.js), then spells, or the keys
    if (!g.drawAuto) mini(ctx, 650, HY + 8, 302, 46); if (!g.overlay && !g.dialog && !g.shop && COY.settings.automap !== false) { ctx.globalAlpha = 0.82; mini(ctx, W - 176, 28, 170, 118); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(W - 176.5, 27.5, 171, 119); ctx.strokeStyle = 'rgba(125,106,60,0.55)'; ctx.strokeRect(W - 175.5, 28.5, 169, 117); }   /* v0.49: the corner map has an edge */
    /* v0.45: a spell is named on its button when there is room for the name (up to five of them), and the keys keep a row of their own beneath: a caster used to get a row of single letters and no keys at all */
    var nS = Math.min(9, g.spells.length), sw = nS <= 3 ? 96 : nS <= 5 ? 57 : 31, sy0 = HY + 58, sh = 18;
    for (i = 0; i < nS; i++) { var sp = g.spells[i], off = sp.hp ? p.hp <= sp.hp : p.fp < sp.fp, sbx = 648 + i * (sw + 2); if (UI.button(ctx, sbx, sy0, sw, sh, '', { id: 'spell' + i, off: off })) g.cast(i); Tx(ctx, String(i + 1), sbx + 3, sy0 + 2, { size: 7, color: '#e8d890' }); ctx.fillStyle = off ? '#3a3328' : sp.col; ctx.fillRect(sbx + 2, sy0 + sh - 3, sw - 4, 1);   /* its colour, as a line under the name: the name itself is in a colour that can be read */
      if (sw >= 57) { ctx.font = G.font(9, 'serif'); var sn = sp.n; while (sn.length > 3 && ctx.measureText(sn).width > sw - 16) sn = sn.slice(0, -2).replace(/\s+$/, '') + '\u2026'; Tx(ctx, sn, sbx + 12, sy0 + 3, { size: 9, kind: 'serif', color: off ? '#6e6657' : '#ece4cc' }); } else Tx(ctx, sp.n.charAt(0), sbx + sw / 2 + 3, sy0 + 2, { size: 12, kind: 'title', align: 'center', color: off ? '#555' : sp.col });
      if (UI.over(sbx, sy0, sw, sh)) { G.panel(ctx, 648, HY - 44, 304, 40, { dark: 0.4, gold: true }); Tx(ctx, sp.n + '  (' + (sp.hp ? sp.hp + ' health' : sp.fp + ' Focus') + ')', 656, HY - 38, { size: 11, kind: 'serif', color: '#ffe9a0' }); Tx(ctx, sp.d, 656, HY - 22, { size: 9, color: '#c8c0a8' }); } }
    /* v0.45: the keys, in rows that always fit. They used to wrap by measured width, so on a machine whose fonts run wider a third row was pushed off the bottom of the screen. Now: a set number of rows, columns lined up, spread to the width there is, and squeezed sideways if even that is too much. */
    var KEYS = g.spells.length ? [['Space', 'attack'], ['E', 'use'], ['G', 'take'], ['X', 'search'], ['I', 'pack'], ['H', 'help']] : [['Space', 'attack'], ['E', 'use'], ['G', 'take'], ['X', 'search'], ['Z', 'wait'], ['B', 'bind'], ['I', 'pack'], ['L', 'talents'], ['J', 'ledger'], ['U', 'stars'], ['Shift', 'sneak'], ['H', 'help']], kRows = g.spells.length ? 1 : 2;
    if (!g.spells.length && g.company && g.allies && g.allies.length && g.company().length) KEYS.splice(6, 0, ['C', 'company']);   /* v0.43: shown while somebody walks with you */
    { var cols = Math.ceil(KEYS.length / kRows), colW = [], KW = 298, tot = 0, c2; for (i = 0; i < KEYS.length; i++) { ctx.font = G.font(8, 'mono'); var kw2 = Math.max(14, Math.ceil(ctx.measureText(KEYS[i][0]).width) + 8); ctx.font = G.font(8, 'serif'); var tw2 = kw2 + 4 + Math.ceil(ctx.measureText(KEYS[i][1]).width); c2 = i % cols; colW[c2] = Math.max(colW[c2] || 0, tw2); }
      for (i = 0; i < cols; i++) tot += colW[i]; var gap = cols > 1 ? Math.max(6, Math.min(14, (KW - tot) / (cols - 1))) : 0, need = tot + gap * (cols - 1), fx = need > KW ? KW / need : 1, ky0 = kRows === 1 ? HY + 78 : HY + 60; g.hudKeys = { rows: kRows, n: KEYS.length, need: Math.round(need), squeeze: fx, bottom: ky0 + (kRows - 1) * 14 + 12 };
      ctx.save(); ctx.translate(650, 0); ctx.scale(fx, 1); for (i = 0; i < KEYS.length; i++) { var kx = 0; for (c2 = 0; c2 < i % cols; c2++) kx += colW[c2] + gap; keycap(Math.round(kx), ky0 + (i < cols ? 0 : 14), KEYS[i][0], KEYS[i][1]); } ctx.restore(); }
    if (COY.settings.hints && g.run.time < 20 && !g.overlay && !g.dialog && !g.shop && !g.choices && g.area.id === 'cells#0') { var hint = 'Click or WASD to walk  \u00b7  click a foe or Space to attack  \u00b7  click yourself to speak  \u00b7  wheel to zoom  \u00b7  E interact  \u00b7  G pick up  \u00b7  I pack  \u00b7  X search  \u00b7  Z wait  \u00b7  H help', hsz = 10; ctx.font = G.font(hsz, 'text'); while (hsz > 7 && ctx.measureText(hint).width > W - 40) { hsz -= 0.5; ctx.font = G.font(hsz, 'text'); } g.hudHintW = ctx.measureText(hint).width; Tx(ctx, hint, W / 2, HY - 16, { size: hsz, kind: 'text', align: 'center', color: '#d9cfb4' }); }   /* v0.49: sized to the screen it is on: it ran off both edges */
  };

  // ------------------------------------------------------------------ keys that work whether or not time is running
  g.keysTop = function () {
    var P = COY.pressed, modal = g.dialog || g.shop || g.choices; if (g.run.over) return;
    if (P.escape) { if (g.shop) g.shop = null; else if (g.dialog) g.dialog = null; else if (g.overlay) g.overlay = null; else if (!g.choices) g.overlay = 'pause'; P.escape = false; return; }
    if (modal) return;
    if (g.overlay === 'inv') { if (P.i || P.tab) { g.overlay = null; P.i = false; return; } var list = g.invList(); for (var k in P) if (P[k] && k.length === 1 && k >= 'a' && k <= 'z') { var ix = k.charCodeAt(0) - 97; if (list[ix]) g.invSel = list[ix]; P[k] = false; } if (P.enter && g.invSel) { g.invUse(g.invSel); P.enter = false; } return; }
    if (g.overlay) { if (P.i || P.k || P.m || P.h || P.enter) { g.overlay = null; COY.pressed = {}; } return; }
    if (P.i || P.tab) { g.overlay = 'inv'; P.i = false; } else if (P.k || P.c) { g.overlay = 'char'; } else if (P.m) g.overlay = 'map'; else if (P.h) g.overlay = 'help';
  };
  g.invList = function () { var out = []; CLS.forEach(function (c) { g.p.inv.forEach(function (it) { if (D.ITEMS[it.k].cls === c) out.push(it); }); }); return out; };
  g.verb = function (it) { var d = D.ITEMS[it.k], s = g.slotOf(it); return { potion: 'Quaff', scroll: 'Read', wand: 'Zap', food: 'Eat', book: 'Study', rune: 'Study', weapon: s ? 'Unwield' : 'Wield', armor: s ? 'Take off' : 'Wear', ring: s ? 'Remove' : 'Put on', amulet: s ? 'Remove' : 'Put on', tool: d.iron ? 'Unlock with a cell key' : d.light ? (s ? 'Douse' : 'Light') : it.k === 'rod' || it.k === 'legendrod' ? (s ? 'Fish' : 'Wield') : 'Apply' }[d.cls] || null; };
  g.invUse = function (it) { if (g.useItem(it) !== false) { g.overlay = null; g.invSel = null; return true; } return false; };
  function dim(ctx, a) { ctx.fillStyle = 'rgba(0,0,0,' + (a || 0.6) + ')'; ctx.fillRect(0, 0, W, H); }

  g.drawOverlays = function (ctx) {
    var p = g.p, i, x, y, d = p.d;
    if ((g.overlay || g.shop) && g.HUD_Y !== undefined) { ctx.fillStyle = 'rgba(5,4,7,0.62)'; ctx.fillRect(0, g.HUD_Y, W, H - g.HUD_Y); }   /* v0.30: a screen laid over the game puts the panel beneath it in shadow, so the two never read as one */
    if (g.choices) {
      dim(ctx, 0.55); G.title(ctx, 'YOU GROW IN INFAMY', W / 2, 120, 30); Tx(ctx, 'Level ' + p.lvl + '. Your body answers: choose what improves.', W / 2, 150, { size: 12, kind: 'serif', align: 'center' });
      for (i = 0; i < g.choices.length; i++) { var a = g.choices[i]; x = W / 2 - 330 + i * 225; y = 190; if (UI.button(ctx, x, y, 210, 130, '', { id: 'boon' + i, key: String(i + 1) })) { g.raise(a.id, 1); g.pending--; g.choices = null; A.sfx('level'); return; } Tx(ctx, a.n, x + 105, y + 22, { size: 17, kind: 'title', align: 'center', color: '#ffe9a0' }); Tx(ctx, p.attrs[a.id] + '  \u2192  ' + (p.attrs[a.id] + 1), x + 105, y + 48, { size: 12, kind: 'mono', align: 'center', color: '#a0e0a0' }); G.wrap(ctx, a.d, x + 20, y + 72, 170, 13, { size: 10, color: '#c8c0a8' }); Tx(ctx, '[' + (i + 1) + ']', x + 105, y + 110, { size: 9, align: 'center', color: '#958c78' }); }
      return;
    }
    if (g.shop) {
      var sh = g.shop, st = sh.npc.stock; dim(ctx); G.panel(ctx, 90, 30, 780, 462, { gold: true }); var shN = (g.tripSee && g.tripSee() && g.tripName ? g.tripName(sh.npc, true) : sh.npc.def.n).toUpperCase(), shSz = 22; ctx.font = G.font(shSz, 'title'); while (shSz > 12 && ctx.measureText(shN).width > 470) { shSz -= 1; ctx.font = G.font(shSz, 'title'); } G.title(ctx, shN, W / 2, 54, shSz); Tx(ctx, 'Your gold: ' + p.gold, 850, 46, { size: 11, align: 'right', color: '#f0cc58' });   /* v0.49: twenty rows a side and the foot of the window no longer share the same strip */
      Tx(ctx, 'FOR SALE (click to buy)', 110, 76, { size: 9, color: '#958c78' }); Tx(ctx, 'YOUR PACK (click to sell)', 490, 76, { size: 9, color: '#958c78' });
      for (i = 0; i < st.length && i < 20; i++) { var c = g.price(g.baseCost(st[i]) * sh.buyMul); if (UI.button(ctx, 110, 90 + i * 18, 360, 17, g.itemName(st[i], true), { id: 'buy' + i, align: 'left', size: 9, kind: 'sans', sub: c + 'g', off: p.gold < c })) { g.buy(i); return; } ctx.drawImage(Art.icon(st[i], g.run), 96, 92 + i * 18, 12, 12); }
      if (!st.length) Tx(ctx, '(nothing left)', 120, 94, { size: 10, color: '#6e6657' });
      var mine = g.invList().filter(function (it) { return !g.slotOf(it) && D.ITEMS[it.k].cls !== 'key'; });
      for (i = 0; i < mine.length && i < 20; i++) { if (UI.button(ctx, 490, 90 + i * 18, 360, 17, g.itemName(mine[i], true), { id: 'sell' + i, align: 'left', size: 9, kind: 'sans', sub: '+' + Math.round(g.sellPrice(mine[i]) * sh.sellMul) + 'g' })) { g.sell(mine[i]); return; } }
      Tx(ctx, 'What a merchant offers for a thing tells you what it is worth. Dealing skill ' + g.skill('dealing') + '.', 110, 465, { size: 9, color: '#958c78' });
      if (UI.button(ctx, 750, 459, 100, 22, 'Done', { id: 'ShopDone', key: 'enter' })) g.shop = null;
      return;
    }
    if (g.dialog) {
      /* v0.49: the window is as tall as what is said in it: a long answer pushed its last lines under the choices, and the purse lay across the frame's foot */ var nd = g.dialog.npc, def = nd.def, opts = def.opts(g, nd), sayS = g.dialog.reply || def.say, sayH = G.wrap(ctx, sayS, 0, 0, 400, 14, { size: 11, kind: 'serif', dry: 1 }), oy = Math.max(108, 54 + sayH); x = W / 2 - 260; var hh = oy + 50 + opts.length * 30; y = Math.max(26, Math.min(110, H - hh - 8)); g.dialogBox = [x, y, 520, hh];
      dim(ctx, 0.4); G.panel(ctx, x, y, 520, hh, { gold: true });
      G.portraitFrame(ctx, x + 15, y + 15, 72, 82, function () { G.portrait(ctx, nd.model, x + 15, y + 15, 72, 82); });   /* v0.49: head and shoulders, large. It was a fixed window on a small sprite, and since sprites are kept trimmed (v0.47) the window no longer fell on the head */
      var dTag = def.tag || (D.RARITY.filter(function (r) { return r[0] === def.rar; })[0] || ['', 'Unique'])[1].replace(' Encounters', '') + ' encounter'; ctx.font = G.font(9); var dTagW = ctx.measureText(dTag).width, dNm = g.tripSee && g.tripSee() && g.tripName ? g.tripName(nd, true).replace(/^./, function (c) { return c.toUpperCase(); }) : String(def.n), dSz = 18;   /* v0.52: while he hallucinates, he is talking to a solid */ ctx.font = G.font(dSz, 'title'); while (dSz > 11 && ctx.measureText(dNm).width > 396 - dTagW) { dSz -= 1; ctx.font = G.font(dSz, 'title'); } Tx(ctx, G.fit(ctx, dNm, 396 - dTagW, dSz, 'title'), x + 100, y + 14 + (18 - dSz) / 2, { size: dSz, kind: 'title', color: '#f3dc9a' }); Tx(ctx, dTag, x + 504, y + 19, { size: 9, align: 'right', color: '#958c78' });
      G.wrap(ctx, sayS, x + 100, y + 42, 400, 14, { size: 11, kind: 'serif', color: g.dialog.reply ? '#f3dc9a' : '#d8d0b8' });
      for (i = 0; i < opts.length; i++) if (UI.button(ctx, x + 20, y + oy + i * 30, 480, 26, opts[i].l, { off: opts[i].off, id: 'opt' + i, size: 11, key: String(i + 1) })) { var r = opts[i].f(); g.recalc(); g.relook(); if (g.shop) return; if (typeof r === 'string' && r !== 'stay' && r) g.dialog.reply = '"' + r + '"'; else if (r !== 'stay') g.dialog = null; if (nd.dead) g.dialog = null; return; }
      if (UI.button(ctx, x + 20, y + oy + 4 + opts.length * 30, 480, 24, 'Leave', { id: 'Leave', size: 11 })) g.dialog = null;
      Tx(ctx, p.gold + ' gold', x + 500, y + hh - 19, { size: 9, align: 'right', color: '#f0cc58' });
      return;
    }
    if (g.overlay === 'pause') {
      dim(ctx); G.panel(ctx, W / 2 - 150, 96, 300, 348, { gold: true }); G.title(ctx, 'TIME HOLDS', W / 2, 128, 26);
      if (UI.button(ctx, W / 2 - 110, 162, 220, 32, 'Resume', {})) g.overlay = null;
      if (UI.button(ctx, W / 2 - 110, 200, 220, 32, 'Settings', {})) COY.setState('settings', { back: 'play' });
      if (UI.button(ctx, W / 2 - 110, 238, 220, 32, 'How to Play', {})) g.overlay = 'help';
      if (UI.button(ctx, W / 2 - 110, 276, 220, 32, 'Message History', {})) g.overlay = 'log';
      if (COY.save && UI.button(ctx, W / 2 - 110, 314, 220, 32, 'Save and Quit', { color: '#ffd878', off: !COY.save.canSave() })) { if (!COY.save.saveAndQuit()) g.log('The sentence could not be suspended: ' + (COY.save.error ? COY.save.error.message : 'unknown reason') + ' You may play on.', '#ff9060'); return; }
      if (UI.button(ctx, W / 2 - 110, 352, 220, 32, 'Abandon Run', { color: '#ff9070' })) { g.overlay = null; g.die('Gave up and sat down to wait for the axe'); }
      Tx(ctx, 'Seed ' + g.run.seed + '   \u00b7   ' + g.DIFF[g.run.diff], W / 2, 398, { size: 10, kind: 'mono', align: 'center', color: '#958c78' }); Tx(ctx, 'Perma-death. One save: read once, then gone.', W / 2, 414, { size: 9, align: 'center', color: '#958c78' });
    } else if (g.overlay === 'log') {
      dim(ctx); G.panel(ctx, 140, 50, 680, 420, { gold: true }); G.title(ctx, 'WHAT HAS HAPPENED', W / 2, 76, 22);
      /* v0.49: long lines are wrapped, not cut (the opening line of a sentence ran off the edge and lost its end). The page is filled from the bottom: the newest twenty-six rows' worth */ var hLines = [], hW = 640, hi2; ctx.font = G.font(9, 'text'); for (hi2 = g.history.length - 1; hi2 >= 0 && hLines.length < 26; hi2--) { var hw = String(g.history[hi2]).split(' '), hl = '', hrows = [], hk; for (hk = 0; hk < hw.length; hk++) { var ht = hl ? hl + ' ' + hw[hk] : hw[hk]; if (ctx.measureText(ht).width > hW && hl) { hrows.push(hl); hl = '   ' + hw[hk]; } else hl = ht; } if (hl) hrows.push(hl); for (hk = hrows.length - 1; hk >= 0 && hLines.length < 26; hk--) hLines.unshift(hrows[hk]); } g.historyRows = hLines.length; for (i = 0; i < hLines.length; i++) Tx(ctx, hLines[i], 160, 98 + i * 13, { size: 9, kind: 'text', color: '#c8c0a8' });
      if (UI.button(ctx, W / 2 - 60, 440, 120, 24, 'Close', { key: 'enter' })) g.overlay = null;
    } else if (g.overlay === 'help') {
      dim(ctx); G.panel(ctx, 110, 30, 740, 472, { gold: true }); G.title(ctx, 'HOW TO SURVIVE', W / 2, 56, 22);   /* v0.49: a wider page, the keys in one weight and what they do in another, a rule before the last word, and no line longer than the page */
      var L = [['Left click', 'Walk there; click a foe to fight it, a thing to use it, yourself to speak (or Q)'], ['W A S D / arrows', 'Walk in any direction'], ['Right click / Space', 'Attack toward the cursor / the nearest foe'], ['Mouse wheel', 'Zoom the view'], ['R', 'Rest on the floor until healed; beside a chair or bench, sit (time passes, you mend a little)'], ['Shift + R', 'Lie down and sleep; E beside a bed sleeps there. Sleep mends fast, and something may find you'], ['E', 'Use, open, talk, take: whatever the panel at the bottom names. Picks up what you stand on'], ['G', 'Pick up, when E is busy with something else; Shift+G in a shop to steal'],
        ['I', 'Pack: quaff, read, eat, wear, wield, apply, drop, throw; zap a wand and you aim it first'], ['J', 'The ledger: the lore you have gathered, the Name, the ward'], ['U', 'The heavens: your birth chart, the sky now, the year'], ['L', 'The talent tree: one point a level, spent on what your life allows'], ['1 - 9', 'Cast a known spell'], ['T', 'Cycle a weapon imbue (Acuity Skills)'], ['F', 'Throw a dagger, spear or oil flask'], ['X', 'Search for traps and hidden doors'], ['Z  or  .', 'Wait (let time pass)'], ['O', 'Autoplay: he goes on alone until you move. Its bar and switches are at the bottom right'],
        ['Shift', 'Sneak: slow, quiet, hard to see; pick pockets with E'], ['P', 'Pray'], ['V', 'Mount or dismount'], ['K   M   H', 'Skills and character, world map, this page']];
      for (i = 0; i < L.length; i++) { Tx(ctx, L[i][0], 138, 80 + i * 13.5, { size: 10, kind: 'mono', color: '#f3dc9a' }); Tx(ctx, G.fit(ctx, L[i][1], 548, 10, 'text'), 276, 80 + i * 13.5, { size: 10, kind: 'text', color: '#d0c7ae' }); } ctx.fillStyle = 'rgba(168,138,58,0.4)'; ctx.fillRect(138, 383, 684, 1);
      G.wrap(ctx, 'TIME ONLY MOVES WHEN YOU DO. Stand still and the world holds its breath: think as long as you like. Everything is unidentified until used, priced by a merchant, or dropped on an altar (which shows blessed and cursed). Cursed gear will not come off once worn. Eat, or starve. A fever can be slept off; a festering sickness needs a cure or a prayer. The cold kills; so does the dark. Skills rise by use. Death is permanent, and your bones stay where you fell.', 138, 391, 684, 13, { size: 10, kind: 'serif', max: 5, color: '#aba28e' });
      if (UI.button(ctx, W / 2 - 60, 466, 120, 24, 'Close', { key: 'enter' })) g.overlay = null;
    } else if (g.overlay === 'altar') {
      dim(ctx, 0.5); G.panel(ctx, W / 2 - 220, 150, 440, 200, { gold: true }); G.title(ctx, 'AN ALTAR', W / 2, 180, 24);
      G.wrap(ctx, 'Drop anything here (from your pack) and the altar will flash: amber for blessed, black for cursed. Or kneel.', W / 2 - 190, 206, 380, 14, { size: 11, kind: 'serif', color: '#d8d0b8' });
      if (UI.button(ctx, W / 2 - 190, 270, 180, 30, 'Pray', { id: 'AltarPray' })) { g.overlay = null; g.pray(true); }
      if (UI.button(ctx, W / 2 + 10, 270, 180, 30, 'Open pack', { id: 'AltarPack' })) g.overlay = 'inv';
      if (UI.button(ctx, W / 2 - 60, 312, 120, 24, 'Leave', { id: 'AltarLeave' })) g.overlay = null;
    } else if (g.overlay === 'inv') {
      dim(ctx); x = 80; y = 34; G.panel(ctx, x, y, 800, 456, { gold: true }); G.title(ctx, 'PACK', x + 60, y + 22, 20);
      Tx(ctx, 'Weight ' + Math.round(g.weight()) + ' / ' + d.cap + (d.burden ? '  (burdened)' : '') + '     Gold ' + p.gold + '     press a letter to select, Enter to use', x + 120, y + 16, { size: 9, color: d.burden ? '#ff8060' : '#958c78' });
      if (g.run.idPick > 0) Tx(ctx, 'IDENTIFY: click a thing or press its letter to have it named (' + g.run.idPick + ' left). Close the pack and the scroll chooses.', x + 120, y + 29, { size: 9, color: '#ffd878' });
      var list = g.invList(), row = 0, col = 0, last = null, sel = g.invSel && p.inv.indexOf(g.invSel) >= 0 ? g.invSel : (g.invSel = null);
      for (i = 0; i < list.length; i++) {
        var it = list[i], cls = D.ITEMS[it.k].cls; if (cls !== last) { if (row > 21) { row = 0; col++; } Tx(ctx, D.CLASS_N[cls], x + 16 + col * 270, y + 44 + row * 17, { size: 9, color: '#ffd878' }); row++; last = cls; }
        if (row > 23) { row = 0; col++; }
        var bx = x + 16 + col * 270, by = y + 42 + row * 17, eqd = g.slotOf(it);
        if (UI.button(ctx, bx, by, 262, 16, '     ' + String.fromCharCode(97 + i) + ') ' + g.itemName(it), { id: 'inv' + i, align: 'left', size: 9, kind: 'sans', sel: it === sel, color: it.bknown && it.buc < 0 ? '#ff8060' : it.bknown && it.buc > 0 ? '#a0e0ff' : eqd ? '#ffe9a0' : '#d8d0b8' })) g.invSel = it;
        ctx.drawImage(Art.icon(it, g.run), bx + 3, by + 1, 15, 15); row++;
      }
      if (!list.length) Tx(ctx, 'You carry nothing.', x + 20, y + 60, { size: 11, kind: 'serif', color: '#958c78' });
      var px = x + 566; G.panel(ctx, px, y + 40, 220, 404, { inset: true, dark: 0.45 });
      if (sel) {
        var sd = D.ITEMS[sel.k], known = g.isKnown(sel), vb = g.verb(sel);
        var fsp = (COY.cardArtOf && COY.cardArtOf(sel)) || (COY.floorSprite && COY.floorSprite(sel, g.run)); if (fsp && Art.fitPic) { var fkey = sel.k + '|' + (sel.pre || '') + (sel.suf || '') + '|' + (g.run.app && g.run.app[sel.k] ? g.run.app[sel.k].n : ''); Art.bigPic = Art.bigPic || {}; var fp2 = Art.bigPic[fkey] || (Art.bigPic[fkey] = Art.fitPic(fsp, 44, D.ITEMS[sel.k].cls === 'weapon')); ctx.drawImage(fp2, px + 6, y + 46, 44, 44); } else if (fsp) { var fk = Math.min(40 / fsp.width, 38 / fsp.height); ctx.drawImage(fsp, px + 28 - fsp.width * fk / 2, y + 68 - fsp.height * fk / 2, fsp.width * fk, fsp.height * fk); } else ctx.drawImage(Art.icon(sel, g.run), px + 10, y + 50, 36, 36); G.wrap(ctx, g.itemName(sel), px + 54, y + 50, 156, 12, { size: 10, kind: 'serif', max: 3, color: '#f3dc9a' });
        var info = []; if (sd.dmg) info.push('Damage ' + sd.dmg[0] + '-' + sd.dmg[1] + ' ' + sd.dt + (sd.ranged ? ', needs ' + D.ITEMS[sd.ranged].n + 's' : ', reach ' + sd.reach)); if (sd.trait) info.push(sd.trait); if (sd.ac !== undefined) info.push('Armor ' + sd.ac + ' (' + sd.slot + ')'); if (sd.nut) info.push('Food value ' + sd.nut); info.push('Weight ' + sd.w + (sel.q > 1 ? ' each' : ''));
        if (g.cardInfo) { var cinf = g.cardInfo(sel); if (cinf) info.push(cinf); }   /* v0.37 */
        if (!known) info.push('You do not know what this is.'); else if (sd.sk) info.push('Teaches ' + D.SKILLS[sd.sk].n); if (!sel.bknown && sd.cls !== 'key' && sd.cls !== 'gem') info.push((sd.cls === 'weapon' || sd.cls === 'armor' || sd.cls === 'ring' || sd.cls === 'amulet') ? 'Blessed or cursed? Unknown. If cursed, it binds once worn.' : 'Blessed or cursed? Unknown.'); if (sel.bknown && sel.buc < 0) info.push((sd.cls === 'weapon' || sd.cls === 'armor' || sd.cls === 'ring' || sd.cls === 'amulet') ? (g.slotOf(sel) ? 'CURSED: it will not come off until the curse is lifted.' : 'CURSED: do not put it on. It can still be put down.') : 'CURSED.'); if (sel.unid) info.push('Unidentified. Use it long enough, or have it named.'); if (sd.two) info.push('Two-handed');
        if (sd.imp || sd.carry || (sd.plain && sd.cha)) { var IMPN = Object.assign({}, D.IMPN || {}, { hp: ' life', fp: ' focus', warm: ' warmth', stealth: '% stealth', crit: '% critical', aspd: '% attack speed', regen: ' life a minute', cha: ' allure' }), im = []; for (var ik in (sd.imp || {})) im.push(typeof IMPN[ik] === 'function' ? IMPN[ik](sd.imp[ik]) : '+' + (ik === 'hp' ? Math.round(sd.imp[ik] * (D.HERO_HP || 1)) : ik === 'fp' ? Math.round(sd.imp[ik] * (D.HERO_FP || 1)) : sd.imp[ik]) + (IMPN[ik] || ' ' + ik));   /* life and focus as they come out, after the hero's own measure */ if (sd.carry) im.push('+' + sd.carry + ' to what you can bear'); info.splice(1, 0, 'Worn: ' + im.join(', ')); }
        /* v0.26: every line wraps inside the panel, and what will not fit above the buttons is cut short with a mark, never drawn over them */
        ctx.font = G.font(9); var iy = y + 96, ibot = y + 190, IW = 200; for (i = 0; i < info.length && iy <= ibot; i++) { var ws = String(info[i]).split(' '), ln = ''; for (var wi = 0; wi < ws.length; wi++) { var tt = ln ? ln + ' ' + ws[wi] : ws[wi]; if (ctx.measureText(tt).width > IW && ln) { if (iy + 12 > ibot && iy <= ibot) { while (ln.length > 3 && ctx.measureText(ln + '\u2026').width > IW) ln = ln.slice(0, -1); Tx(ctx, ln + '\u2026', px + 10, iy, { size: 9, color: '#aba28e' }); iy = ibot + 99; ln = ''; break; } Tx(ctx, ln, px + 10, iy, { size: 9, color: '#aba28e' }); iy += 12; ln = ws[wi]; } else ln = tt; } if (ln && iy <= ibot) { Tx(ctx, ln, px + 10, iy, { size: 9, color: '#aba28e' }); iy += 13; } }
        var by2 = y + 196;
        if (vb && UI.button(ctx, px + 10, by2, 200, 26, vb, { id: 'InvUse', size: 12 })) { g.invUse(sel); return; }
        if (UI.button(ctx, px + 10, by2 + 30, 98, 24, 'Drop', { id: 'InvDrop', size: 11 })) { g.drop(sel); g.invSel = null; return; }
        if (UI.button(ctx, px + 112, by2 + 30, 98, 24, 'Throw', { id: 'InvThrow', size: 11 })) { if (g.throwItem(sel) !== false) { g.overlay = null; g.invSel = null; } return; }
        if (sd.iron && UI.button(ctx, px + 10, by2 + 58, 200, 24, 'Blast it off (wand or spell)', { id: 'InvBlast', size: 11 })) { g.overlay = null; g.invSel = null; g.blastIrons(sel); return; }
        if (sel.k === 'venom' && p.eq.weapon && UI.button(ctx, px + 10, by2 + 58, 200, 24, 'Coat my weapon', { id: 'InvDip', size: 11 })) { g.dip(sel); g.invSel = null; return; }
        if (sd.cls === 'potion' && sel.k !== 'venom' && g.findItem('water') && g.findItem('water').buc > 0 && sel.k !== 'water') G.wrap(ctx, 'Drop cursed things on an altar; holy water lifts curses when drunk.', px + 10, by2 + 60, 200, 10, { size: 8, color: '#6e6657' });   /* v0.49: wrapped; it ran out of the panel */
      } else Tx(ctx, 'Select something.', px + 10, y + 52, { size: 10, color: '#6e6657' });
      Tx(ctx, 'WORN AND WIELDED', px + 10, y + 288, { size: 8, color: '#958c78' });
      g.SLOTS.forEach(function (s, si) { var e = p.eq[s]; Tx(ctx, s.replace(/\d/, ''), px + 10, y + 303 + si * 11, { size: 8, color: '#6e6657' }); Tx(ctx, e ? G.fit(ctx, g.itemName(e, true), 152, 9) : '\u2014', px + 58, y + 302 + si * 11, { size: 9,   /* v0.51: twelve places now (the eyes), a little closer together */ color: e ? (e.bknown && e.buc < 0 ? '#ff8060' : '#d8d0b8') : '#4a4336' }); });
      Tx(ctx, 'Armor ' + d.ac, px + 210, y + 288, { size: 9, align: 'right', color: '#a0d0ff' });
      if (UI.button(ctx, x + 690, y + 8, 96, 22, 'Close (I)', { id: 'ClosePack', size: 10 })) g.overlay = null;
    } else if (g.overlay === 'char') {
      dim(ctx); x = 40; y = 26; G.panel(ctx, x, y, 880, 476, { gold: true }); G.title(ctx, 'DISPOSITION', x + 110, y + 24, 20);
      G.portraitFrame(ctx, x + 15, y + 45, 108, 128, function () { G.portrait(ctx, p.model, x + 15, y + 45, 108, 128, { full: 1, k: 2, dir: ((Date.now() / 700) | 0) % 8 }); });   /* v0.49: the whole figure, turning, standing on the frame's floor whatever its picture's size */
      Tx(ctx, g.run.name, x + 132, y + 46, { size: 13, kind: 'serif', color: '#ffe9a0' }); Tx(ctx, g.leaf.cat.n + ' \u203a ' + g.leaf.group.n + ' \u203a ' + g.leaf.n, x + 132, y + 64, { size: 9, color: '#ff9070' });
      Tx(ctx, g.leaf.perk, x + 132, y + 80, { size: 11, kind: 'serif', color: '#ffd878' }); G.wrap(ctx, g.leaf.d, x + 132, y + 96, 190, 11, { size: 8, color: '#aba28e' });
      Tx(ctx, 'Luck ' + (p.luckV > 0 ? '+' : '') + p.luckV + '   Kills ' + g.run.kills, x + 132, y + 150, { size: 9, color: '#aba28e' });
      Tx(ctx, 'POSITIVE ATTRIBUTES (mutable)', x + 16, y + 184, { size: 8, color: '#a0d0ff' });
      D.ATTRS.forEach(function (a, ai) { var yy = y + 198 + ai * 13; Tx(ctx, a.n, x + 16, yy, { size: 9, color: '#d8d0b8' }); Tx(ctx, String(d.a[a.id]), x + 118, yy, { size: 10, kind: 'mono', align: 'right', color: '#ffe9a0' }); Tx(ctx, a.d, x + 128, yy + 1, { size: 8, color: '#6e6657' }); });
      Tx(ctx, 'NEGATIVE ATTRIBUTES (immutable)', x + 16, y + 334, { size: 8, color: '#ff9070' });
      D.NEGS.forEach(function (n, ni) { var v = p.neg[n.id], bad = n.kind ? false : v > 0; Tx(ctx, n.n, x + 16 + (ni % 2) * 160, y + 348 + (ni >> 1) * 13, { size: 9, color: '#d8d0b8' }); Tx(ctx, D.negLabel(n, v), x + 164 + (ni % 2) * 160, y + 348 + (ni >> 1) * 13, { size: 9, align: 'right', color: bad ? '#ff9070' : '#958c78' }); });
      Tx(ctx, 'ACHIEVEMENTS', x + 16, y + 420, { size: 8, color: '#ffd878' }); var ac = g.run.ach;
      Tx(ctx, (ac.princess ? '[x]' : '[ ]') + ' Save the princess    ' + (ac.throne ? '[x]' : '[ ]') + ' Usurp the throne', x + 16, y + 432, { size: 9, kind: 'mono', color: '#c8c0a8' }); Tx(ctx, '[' + (ac.imprisoned && ac.freed >= ac.imprisoned ? 'x' : ' ') + '] Free all those imprisoned  (' + ac.freed + ' of ' + ac.imprisoned + ' found)', x + 16, y + 446, { size: 9, kind: 'mono', color: '#c8c0a8' });
      Tx(ctx, 'KNOWLEDGE AND ACQUIRED SKILLS (raised by use)', x + 350, y + 14, { size: 8, color: '#80e0a0' });
      var r2 = 0, c2 = 0;
      D.SCHOOLS.forEach(function (sc) {
        if (r2 + sc.skills.length + 1 > 27) { r2 = 0; c2++; }
        var bx = x + 350 + c2 * 262, mineSc = sc.id === g.run.know; Tx(ctx, sc.n + (mineSc ? '  (your Knowledge)' : ''), bx, y + 30 + r2 * 15, { size: 10, kind: 'serif', color: mineSc ? '#ffd878' : '#c8a868' }); r2++;
        sc.skills.forEach(function (sk) { var s = p.skills[sk.id], yy = y + 30 + r2 * 15; Tx(ctx, sk.n, bx + 8, yy, { size: 9, color: s.lv ? '#e8e0c8' : '#6e6657' }); for (var q = 0; q < 10; q++) { ctx.fillStyle = q < s.lv ? '#e8c040' : '#272118'; ctx.fillRect(bx + 130 + q * 9, yy + 2, 7, 7); } if (s.lv < 10) { ctx.fillStyle = '#4a7a4a'; ctx.fillRect(bx + 130, yy + 10, 88 * COY.clamp(s.xp / g.skillNeed(s.lv), 0, 1), 1); } if (UI.over(bx, yy - 1, 250, 15)) g.tip = sk.d; r2++; });
      });
      Tx(ctx, g.tip || 'Hover a skill to see what it does.', x + 350, y + 440, { size: 9, color: '#a0d0ff' }); g.tip = null;
      Tx(ctx, 'Spells known: ' + (g.spells.map(function (s2) { return s2.n; }).join(', ') || 'none'), x + 350, y + 454, { size: 9, color: '#c090ff' });
      if (UI.button(ctx, x + 770, y + 8, 96, 22, 'Close (K)', { id: 'CloseChar', size: 10 })) g.overlay = null;
    } else if (g.overlay === 'map') {
      dim(ctx); x = 30; y = 26; G.panel(ctx, x, y, 900, 476, { gold: true }); G.title(ctx, 'THE KINGDOM', W / 2, y + 22, 20);
      var Wd = g.run.world, pos = {};
      D.ACTS.forEach(function (ac2, ai) { var ax = x + 16 + ai * 147; Tx(ctx, ac2.roman + '. ' + ac2.n, ax, y + 42, { size: 11, kind: 'serif', color: '#ffd878' }); var rows = D.AREAS.filter(function (ar) { return ar.act === ac2.id; }); rows.sort(function (a2, b2) { var ma = D.MAIN.indexOf(a2.id), mb = D.MAIN.indexOf(b2.id); return (ma < 0 ? 99 + a2.idx : ma) - (mb < 0 ? 99 + b2.idx : mb); });
        rows.forEach(function (ar, ri) { var yy = y + 60 + ri * 24, kn = Wd.known[ar.id], here = ar.id === g.area.area, been = Wd.visited.some(function (v) { return v.split('#')[0] === ar.id; }), side = D.MAIN.indexOf(ar.id) < 0; pos[ar.id] = [ax, yy];
          G.panel(ctx, ax + (side ? 12 : 0), yy, 136 - (side ? 12 : 0), 21, { inset: !been, dark: kn ? 0.2 : 0.7 }); if (here) { ctx.strokeStyle = '#60ffd0'; ctx.lineWidth = 2; ctx.strokeRect(ax + (side ? 12 : 0) + 1, yy + 1, 134 - (side ? 12 : 0), 19); }
          Tx(ctx, kn ? ar.n + (D.floorsOf(ar.id) > 1 ? '  \u00d7' + D.floorsOf(ar.id) : '') : '? ? ?', ax + (side ? 18 : 6), yy + 5, { size: 9, color: here ? '#60ffd0' : been ? '#e8e0c8' : kn ? '#aba28e' : '#4a4336' }); }); });
      Tx(ctx, 'Lit: where you have walked.   Named: what you have heard of.   \u00d7N: levels deep.   Indented: off the main road.   Beyond VI: free land.', x + 16, y + 360, { size: 9, color: '#958c78' });
      Tx(ctx, g.depth() > 0 ? g.depth() + ' floors still lie between you and the surface.' : 'You are under the open sky.', x + 16, y + 380, { size: 10, color: '#a0d0ff' }); Tx(ctx, 'Teal: ways up and onward.  Blue: ways back down.  Violet: hidden ways between areas.  Amber: barred.', x + 16, y + 398, { size: 9, color: '#958c78' });
      if (UI.button(ctx, x + 790, y + 8, 96, 22, 'Close (M)', { id: 'CloseMap', size: 10 })) g.overlay = null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
