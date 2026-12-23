/* CRIMES OF YORE — wands (v0.40).
   A wand used to go off along whichever way the hero happened to be facing, into everything in a wide fan ahead of him, with a white
   line drawn ten tiles long through whatever walls were in the way. You could not tell where it would go, and it did not go there.

   1. A wand is AIMED. Zap one from the pack and the world holds while a short line shows the way it will go. That is all it shows
      (v0.41): not where it ends, not what it will strike, not whether it will come back. The mouse turns it (or the arrow keys).
      Click or Enter to loose it, Esc to put it away. A wand that needs no direction (light, enlightenment, wishing) simply goes off.
   2. What a wand does goes along that line and nowhere else.
        rays      fire, cold, lightning, sleep: everything on the line, friend or foe; they bounce off a wall once
        bolts     magic missile: the first thing on the line; it bounces off a wall once
        beams     striking, slowing, teleportation, polymorph, cancellation, locking, probing, speed, death: the first thing on
                  the line; a wall stops them.   Undead turning: every dead thing on the line.
      After a bounce a ray or bolt has D.WAND.bounce of its strength, and it can strike YOU.
   3. The bolts of a wand held in the hand, and of spells that throw one, bounce off a wall once as well. On the way out they pass
      your friends; on the way back they do not, and they do not pass you.

     D.WAND                       the numbers
     g.wandKind(k)                'ray' | 'bolt' | 'beam' | 'self'
     g.wandTrace(x, y, ang, o)    the line: { pts, hits: [{ who: 'foe' | 'ally' | 'self', e, d, seg }], wall, len }
     g.aimWand(it)                begin aiming (the pack does this); g.aimFire(), g.aimCancel()
     g.zapAt(it, ang)             zap along an angle, no questions asked (what autoplay and the tests use) */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, UI = COY.ui, G = COY.gfx, fl = Math.floor, cos = Math.cos, sin = Math.sin;
  var W = D.WAND = {
    range: 10, step: 0.08, width: 0.45,
    bounce: 0.6,            /* strength left after the wall */
    ray: 1.2,               /* a ray is a line now, not a fan: what is on the line is struck this much harder than before */
    boltBounces: 1,         /* bolts from a wand in the hand, and from spells */
    kinds: { w_fire: 'ray', w_cold: 'ray', w_lightning: 'ray', w_sleep: 'ray', w_missile: 'bolt',
      w_strike: 'beam', w_slow: 'beam', w_tele: 'beam', w_poly: 'beam', w_cancel: 'beam', w_lock: 'beam', w_probe: 'beam', w_speed: 'beam', w_death: 'beam', w_undead: 'beam', w_open: 'beam',
      w_light: 'self', w_secret: 'self', w_create: 'self', w_enlight: 'self', w_invis: 'self', w_wish: 'self', w_dig: 'self', w_nothing: 'self' },
    through: { w_undead: 1 },   /* a beam that does not stop at the first thing */
    /* what a wand does to a friend, or to you: strength (times the wand's power), kind of harm, and what it leaves */
    eff: { w_missile: { m: 1.4, dt: 'magic' }, w_strike: { m: 1.2, dt: 'blunt' }, w_fire: { m: 1.3, dt: 'fire', st: ['burn', 5] }, w_cold: { m: 1.2, dt: 'frost', st: ['slow', 6] }, w_lightning: { m: 1.3, dt: 'shock', st: ['stun', 1] }, w_sleep: { st: ['sleep', 6] }, w_slow: { st: ['slow', 12] }, w_death: { m: 3, dt: 'dark' } },
    col: { w_fire: '#ff7020', w_cold: '#80d0ff', w_lightning: '#f0f060', w_missile: '#c0a0ff', w_sleep: '#b0a0e0', w_death: '#a040c0', w_strike: '#e0e0e0' },
    help: { ray: 'A ray: it strikes everything along a line, friend or foe, and bounces off a wall once. What comes back can strike you.', bolt: 'A bolt: it strikes the first thing in its way, and bounces off a wall once. What comes back can strike you.', beam: 'A beam: it takes the first thing in its way. A wall stops it.', self: 'It needs no aiming.' },
    turn: 0.0873, turnBig: 0.7854,   /* the arrow keys: five degrees, or forty-five with Shift */
    aimLen: 3                        /* tiles of line shown while aiming */
  };
  g.wandKind = function (k) { return W.kinds[k] || 'beam'; };
  function power() { return 10 + ((g.area && g.area.tier) || 0) * 1.2 + g.attr('int'); }

  // ------------------------------------------------------------------ the line
  g.wandTrace = function (x0, y0, ang, o) { o = o || {}; var F = g.F, p = g.p, st = W.step, vx = cos(ang), vy = sin(ang), x = x0, y = y0, left = o.range || W.range, seg = 0, maxB = o.bounces || 0, pts = [[x0, y0]], hits = [], done = [], wall = false, i, stop = false;
    var foes = g.foes.filter(function (e) { return !e.dead && !e.tame && Math.abs(e.x - x0) + Math.abs(e.y - y0) < (o.range || W.range) * 2.2; }), allies = (g.allies || []).filter(function (a) { return !a.dead && a !== p.mount; });
    while (left > 0 && !stop) { var nx = x + vx * st, ny = y + vy * st;
      if (F.opaque(fl(nx), fl(ny))) { if (seg < maxB) { var hx = F.opaque(fl(nx), fl(y)), hy = F.opaque(fl(x), fl(ny)); if (hx || !hy) vx = -vx; if (hy || !hx) vy = -vy; pts.push([x, y]); seg++; left -= st; continue; } wall = true; break; }
      x = nx; y = ny; left -= st; var far = (o.range || W.range) - left;
      for (i = 0; i < foes.length && !stop; i++) { var e = foes[i]; if (done.indexOf(e) >= 0) continue; var r = W.width + (e.def.big ? 0.4 : 0); if ((e.x - x) * (e.x - x) + (e.y - y) * (e.y - y) < r * r) { done.push(e); hits.push({ who: 'foe', e: e, d: far, seg: seg }); if (o.first) stop = true; } }
      for (i = 0; i < allies.length && !stop; i++) { var a = allies[i]; if (done.indexOf(a) >= 0) continue; if ((a.x - x) * (a.x - x) + (a.y - y) * (a.y - y) < W.width * W.width) { done.push(a); if (o.friends !== false || seg > 0) { hits.push({ who: 'ally', e: a, d: far, seg: seg }); if (o.first) stop = true; } } }
      if (!stop && seg > 0 && done.indexOf(p) < 0 && (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) < 0.16) { done.push(p); hits.push({ who: 'self', e: p, d: far, seg: seg }); if (o.first) stop = true; } }
    pts.push([x, y]); return { pts: pts, hits: hits, wall: wall, len: (o.range || W.range) - Math.max(0, left), ang: ang }; };
  function traceFor(k, ang) { var kind = g.wandKind(k); if (kind === 'self') return null; return g.wandTrace(g.p.x, g.p.y, ang, { bounces: kind === 'ray' || kind === 'bolt' ? 1 : 0, first: kind === 'bolt' || (kind === 'beam' && !W.through[k]) }); }
  g.wandLine = traceFor;

  // ------------------------------------------------------------------ the zap
  var zapNow = null;
  var fa0 = g.foesAhead; g.foesAhead = function () { if (zapNow) return zapNow.foes.slice(); return fa0.apply(g, arguments); };
  var hit0 = g.hit; g.hit = function (e, dmg) { if (zapNow && typeof dmg === 'number') { var m = (zapNow.ray ? W.ray : 1) * (zapNow.after.indexOf(e) >= 0 ? W.bounce : 1); if (m !== 1) arguments[1] = dmg * m; } return hit0.apply(g, arguments); };
  function friend(h, k, name) { var ef = W.eff[k], p = g.p, m = h.seg > 0 ? W.bounce : 1, a = h.e; if (!ef) return false;
    if (h.who === 'self') { if (ef.m) g.hurt(power() * ef.m * m, 'Killed by your own wand of ' + name + ', come back off the wall', ef.dt); if (ef.st && !g.run.over) g.status(p, ef.st[0], ef.st[1], ef.st[0] === 'burn' ? Math.max(1, p.d.maxHp * 0.02) : undefined); g.log('It comes back off the wall and strikes you.', '#ff5030'); return true; }
    if (ef.m) { a.hp -= power() * ef.m * m; a.flashT = 0.15; if (a.hp <= 0) g.allyDown(a); } if (ef.st && !a.dead && a.st) a.st[ef.st[0]] = { t: ef.st[1], v: 1 };
    g.log('It strikes ' + (a.n || 'your companion') + '.', '#ffb060'); return true; }
  var zap0 = g.zap; g.zap = function (it) { var p = g.p, k = it.k, c0 = it.charges, kind = g.wandKind(k), ang, i;
    if (g.zapAng !== undefined && g.zapAng !== null) ang = g.zapAng; else { if (kind !== 'self' && g.autoAim) g.autoAim(W.range); ang = p.ang; } g.zapAng = null; p.ang = ang;   /* not aimed by hand: at the nearest thing in sight, as a swing is */
    var tr = traceFor(k, ang), f0 = g.fx.length, foes = tr ? tr.hits.filter(function (h) { return h.who === 'foe'; }) : [];
    if (tr) zapNow = { foes: foes.map(function (h) { h.e._d = h.d; return h.e; }), after: foes.filter(function (h) { return h.seg > 0; }).map(function (h) { return h.e; }), ray: kind === 'ray' };
    try { zap0.apply(g, arguments); } finally { zapNow = null; }
    if (!(it.charges < c0)) { if (it.charges <= 0) it.id = true;   /* spent, and now you know it: the name says (0) */ return; }
    var col = W.col[k] || '#ffffff'; for (i = g.fx.length - 1; i >= f0; i--) if (g.fx[i].k === 'ray' && g.fx[i].x === p.x && g.fx[i].y === p.y && g.fx[i].T === 0.25) g.fx.splice(i, 1);   /* the old straight line */
    if (!tr) return;
    for (i = 0; i + 1 < tr.pts.length; i++) g.fx.push({ k: 'ray', x: tr.pts[i][0], y: tr.pts[i][1], x1: tr.pts[i + 1][0], y1: tr.pts[i + 1][1], c: col, t: 0.32, T: 0.32 });
    var end = tr.pts[tr.pts.length - 1]; if (tr.wall && g.burst) g.burst(end[0], end[1], col, 6); for (i = 1; i + 1 < tr.pts.length; i++) if (g.burst) g.burst(tr.pts[i][0], tr.pts[i][1], col, 5);
    var struck = false; tr.hits.forEach(function (h) { if (h.who !== 'foe' && !g.run.over) struck = friend(h, k, D.ITEMS[k].n) || struck; }); if (struck && g.learn && W.eff[k]) g.learn(it); };
  g.zapAt = function (it, ang) { g.zapAng = ang; g.p.ang = ang; return g.useItem(it); };

  // ------------------------------------------------------------------ aiming
  function needsAim(it) { return !g.isKnown(it) || g.wandKind(it.k) !== 'self'; }
  g.aimWand = function (it) { var p = g.p; if (!it || !p || p.act || p.st.sleep || p.st.stun || g.run.over) return false; g.aim = { it: it, ang: p.ang, mx: -99, my: -99, armed: false }; g.overlay = 'aim'; return true; };   /* v0.41: it starts the way you face and follows the mouse at once; nothing is picked out for you */
  g.aimCancel = function () { if (g.overlay === 'aim') g.overlay = null; g.aim = null; };
  g.aimFire = function () { var a = g.aim, p = g.p; if (!a) return false; g.aim = null; if (g.overlay === 'aim') g.overlay = null; if (p.inv.indexOf(a.it) < 0) return false; p.path = null; p.tgt = null; return g.zapAt(a.it, a.ang) !== false; };
  var iu0 = g.invUse; g.invUse = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.cls === 'wand' && needsAim(it) && !g.p.act) { g.invSel = null; return g.aimWand(it); } return iu0.apply(g, arguments); };
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed, a = g.aim; if (g.overlay !== 'aim' || !a) { if (a && g.overlay !== 'aim') g.aim = null; return kt0.apply(g, arguments); }
    if (P.escape) { g.aimCancel(); COY.pressed = {}; return; }
    if (P.enter || P[' '] || P.e || P.f || P.z) { COY.pressed = {}; g.aimFire(); return; }
    var big = COY.keys && COY.keys.shift, st = big ? W.turnBig : W.turn; if (P.arrowleft || P.a) { a.ang -= st; a.keyed = 1; } if (P.arrowright || P.d) { a.ang += st; a.keyed = 1; }
    COY.pressed = {}; };
  /* v0.41: the way it will go, for a few tiles, fading. No end, no bounce, no rings, no warnings: you aim it and it goes */
  g.drawAim = function (ctx) { var a = g.aim, p = g.p; if (!a || !p) return; var inWorld = UI.my > 24 && UI.my < (g.HUD_Y || COY.H), z = g.zoom || 1, i;
    if (!a.armed) { if (!UI.down && !UI.clicked) a.armed = true; } if (Math.abs(UI.mx - a.mx) + Math.abs(UI.my - a.my) > 3) { a.mx = UI.mx; a.my = UI.my; a.keyed = 0; a.moved = 1; }
    if (a.moved && !a.keyed && inWorld) { var w = g.s2w(UI.mx, UI.my + 14 * z); if (Math.hypot(w.x - p.x, w.y - p.y) > 0.3) a.ang = Math.atan2(w.y - p.y, w.x - p.x); }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 24, COY.W, (g.HUD_Y || COY.H) - 24); ctx.clip(); ctx.lineCap = 'round'; ctx.strokeStyle = '#f0e8d0'; ctx.lineWidth = 2;
    for (i = 0; i < W.aimLen * 4; i++) { var d0 = 0.45 + i * 0.25, d1 = d0 + 0.17, s0 = g.w2s(p.x + cos(a.ang) * d0, p.y + sin(a.ang) * d0), s1 = g.w2s(p.x + cos(a.ang) * d1, p.y + sin(a.ang) * d1); ctx.globalAlpha = 0.9 * (1 - i / (W.aimLen * 4)); ctx.beginPath(); ctx.moveTo(s0[0], s0[1] - 14 * z); ctx.lineTo(s1[0], s1[1] - 14 * z); ctx.stroke(); }
    ctx.restore();
    var nm = g.itemName(a.it, true), txt = 'Aim the ' + nm + ':  mouse or \u2190 \u2192 to turn,  click or Enter to zap,  Esc to put it away', tw, bx, by = (g.HUD_Y || COY.H) - 24;
    ctx.font = G.font(10); tw = Math.min(COY.W - 40, ctx.measureText(txt).width + 20); bx = Math.round(COY.W / 2 - tw / 2); ctx.fillStyle = 'rgba(10,8,12,0.86)'; ctx.fillRect(bx, by, tw, 18); ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 17);
    G.text(ctx, txt, COY.W / 2, by + 4, { size: 10, align: 'center', color: '#e8e0c8' });
    if (a.armed && inWorld) { if (UI.clicked) { UI.clicked = false; g.aimFire(); } else if (UI.rclicked) { UI.rclicked = false; g.aimCancel(); } } };
  var dr0 = g.draw; g.draw = function (ctx) { var r = dr0.apply(g, arguments); try { if (g.aim && g.overlay === 'aim') g.drawAim(ctx); else if (g.aim) g.aim = null; } catch (e) { COY.wandError = COY.wandError || e; g.aim = null; if (g.overlay === 'aim') g.overlay = null; } return r; };
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.cls === 'wand' && g.isKnown(it)) return W.help[g.wandKind(it.k)]; if (d && d.cls === 'weapon' && d.zap) return 'Its bolts bounce off a wall once. What comes back can strike you.'; return ci0 ? ci0.apply(g, arguments) : null; };

  // ------------------------------------------------------------------ bolts off the wall
  var up0 = g.updateProjs; g.updateProjs = function (dt) { var F = g.F, ps = g.projs, p = g.p, i, b;
    for (i = 0; i < ps.length; i++) { b = ps[i]; if (b.side !== 'p' || b.ranged || b.potion || b.boom || b.item || !(b.magic || b.glow)) continue; if (b.bn === undefined) b.bn = W.boltBounces; if (b.bn <= 0 || b.life - dt <= 0) continue;
      var nx = b.x + b.vx * dt, ny = b.y + b.vy * dt; if (!F.opaque(fl(nx), fl(ny)) || F.opaque(fl(b.x), fl(b.y))) continue; var hx = F.opaque(fl(nx), fl(b.y)), hy = F.opaque(fl(b.x), fl(ny)); if (hx || !hy) b.vx = -b.vx; if (hy || !hx) b.vy = -b.vy; b.bn--; b.back = 1; b.dmg *= W.bounce; b.hitL = null; if (g.burst) g.burst(b.x, b.y, b.col || '#c0a0ff', 4); }
    var r = up0.apply(g, arguments); ps = g.projs;
    for (i = ps.length - 1; i >= 0; i--) { b = ps[i]; if (!b.back || b.side !== 'p') continue;
      if ((b.x - p.x) * (b.x - p.x) + (b.y - p.y) * (b.y - p.y) < 0.2) { ps.splice(i, 1); g.hurt(b.dmg, 'Killed by your own bolt, come back off the wall', b.dt); if (!g.run.over) { if (b.burn) g.status(p, 'burn', 3, Math.max(1, p.d.maxHp * 0.02)); if (b.slow) g.status(p, 'slow', 3); if (!(g.run.time - (p.backT === undefined ? -99 : p.backT) < 6)) { p.backT = g.run.time; g.log('Your own bolt comes back off the wall and strikes you.', '#ff5030'); } } continue; }
      var al = g.allies || [], j; for (j = 0; j < al.length; j++) { var a = al[j]; if (a.dead || a === p.mount || Math.abs(a.x - b.x) > 0.4 || Math.abs(a.y - b.y) > 0.4) continue; a.hp -= b.dmg; a.flashT = 0.15; if (a.hp <= 0) g.allyDown(a); ps.splice(i, 1); break; } }
    return r; };
})(typeof window !== 'undefined' ? window : globalThis);
