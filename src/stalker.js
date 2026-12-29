/* CRIMES OF YORE — the Stalker (v0.40).
   It used to stand where it was put, like anybody else. Now it does what it is called.

   Once it has you in sight it follows: along the way you walked, some tiles back, where your light does not reach. It stops when you
   stop. If you turn and walk at it, it lets you come: you can pay it to teach you, ask it what is ahead, or tell it to go (and half
   the time it goes). It goes down the ladder after you. Left to follow for long enough (D.STALK.patience seconds of game time, said
   twice before it is spent) it stops following and comes for you, and it is strong: measured against you, not against the floor.

     D.STALK            the numbers
     g.stalker()        the one following you on this floor, if any
     g.stalkLeft()      seconds of its patience left (Infinity if nobody follows)
     g.stalkStrike(n)   make it turn on you now; returns the creature */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, fl = Math.floor;
  var ST = D.STALK = {
    patience: 300,         /* seconds it will follow before it attacks */
    warn: [0.5, 0.85],     /* shares of that at which you are told */
    see: 11,               /* how near, in plain sight, before one that was only standing about takes up the trail */
    band: [5.5, 8.5],      /* it closes to the far figure and no nearer than the near one */
    pace: 1.08,            /* its speed against yours while it is catching up */
    trail: 400,            /* how much of your path it remembers */
    cross: 7,              /* seconds after you take a ladder before it comes down it */
    shade: 0.55,           /* how solid it looks */
    hp: [36, 1.3],         /* its health when it turns: this much, plus this many times your own */
    hit: 0.125,             /* the share of your full health a middling blow of its takes, before armour */
    haste: 6               /* it comes quick for this many seconds */
  };
  function mine() { var i, n; if (!g.npcs) return null; for (i = 0; i < g.npcs.length; i++) { n = g.npcs[i]; if (n.id === 'stalker' && !n.dead && n.stalking) return n; } return null; }
  g.stalker = mine;
  g.stalkLeft = function () { var s = g.run && g.run.stalk; return s && s.on ? Math.max(0, ST.patience - s.t) : Infinity; };
  function end(why) { var s = g.run && g.run.stalk; if (s) s.on = 0; if (why) g.log(why, '#c8c0a8'); }
  /* it turns on you */
  g.stalkStrike = function (n, where) { var p = g.p, F = g.F, x = n ? n.x : p.x, y = n ? n.y : p.y, t, e;
    if (where === 'behind' || !n || !F.sees(x, y)) { for (t = 0; t < 24; t++) { var a = p.ang + Math.PI + (t ? (g.rng() - 0.5) * 2.4 : 0), d = 1.3 + (t >> 2) * 0.35, bx = p.x + Math.cos(a) * d, by = p.y + Math.sin(a) * d; if (F.free(bx, by, 0.3) && F.los(p.x, p.y, bx, by)) { x = bx; y = by; break; } } }
    if (n) n.dead = true; e = g.spawnFoe('stalkerfoe', x, y, { noWand: 1, plain: 1 }); if (!e) return null;
    e.aware = 2; e.stalker = 1; e.maxHp = Math.round(ST.hp[0] + p.d.maxHp * ST.hp[1]); e.hp = e.maxHp;
    var dd = e.def.dmg, mid = (dd[0] + dd[1]) / 2; e.dmgMul = Math.max(0.35, p.d.maxHp * ST.hit / mid) * (g.specialMul ? g.specialMul(e) : 1);   /* v0.61.1: set as a share of your life, and a special enemy's share is 45% more */ g.status(e, 'haste', ST.haste);
    if (g.run.stalk) { g.run.stalk.on = 0; g.run.stalk.struck = 1; } if (COY.audio && COY.audio.fx) COY.audio.fx('bolt'); if (g.shake) g.shake(2); return e; };
  var up0 = g.sim; g.sim = function (dt) { var r = up0.apply(g, arguments), p = g.p, F = g.F, run = g.run; if (!p || !F || !run || run.over || !(dt > 0) || !g.npcs) return r;
    var s = run.stalk, n, i;
    /* one that was only standing somewhere takes up the trail when it has you in plain sight */
    for (i = 0; i < g.npcs.length; i++) { n = g.npcs[i]; if (n.id !== 'stalker' || n.dead || n.stalking || n.paid) continue; if (n.road || (g.dist(n, p) < ST.see && F.los(n.x, n.y, p.x, p.y))) { n.stalking = 1; n.fixed = 0; n.shade = ST.shade; if (!s || !s.on) s = run.stalk = { on: 1, t: 0, said: 0 }; if (!n.road) g.log('You are being followed.', '#ffe060'); } }
    if (!s || !s.on) return r;
    /* your own trail */
    var tr = s.tr && s.fid === F.id ? s.tr : (s.fid = F.id, s.tr = []), last = tr[tr.length - 1]; if (!last || Math.hypot(last[0] - p.x, last[1] - p.y) > 0.7) { tr.push([p.x, p.y]); if (tr.length > ST.trail) tr.shift(); }
    n = mine();
    if (!n) { /* it is on the ladder behind you */ if (s.cross !== undefined && s.fid2 === F.id) { s.cross -= dt; if (s.cross <= 0) { var st0 = tr[0] || [p.x, p.y]; if (!F.sees(st0[0], st0[1]) || g.dist({ x: st0[0], y: st0[1] }, p) > ST.band[0]) { n = g.addNpc('stalker', st0[0], st0[1]); n.stalking = 1; n.shade = ST.shade; n.used = s.used; n.told = s.told; n.ti = 0; delete s.cross; g.log('Something comes down the way you came. You are still being followed.', '#ffe060'); } else s.cross = 1.5; } } else if (s.cross === undefined) { s.on = 0; return r; } }
    s.t += dt;
    if (s.said < 1 && s.t > ST.patience * ST.warn[0]) { s.said = 1; g.log('It is still behind you. It has stopped taking care to be quiet.', '#ffb060'); }
    if (s.said < 2 && s.t > ST.patience * ST.warn[1]) { s.said = 2; g.log('The one behind you is closer than it was, and is not hanging back any more. Turn and deal with it, or it will deal with you.', '#ff7040'); }
    if (s.t >= ST.patience) { var e = g.stalkStrike(n, 'behind'); if (e) g.log('It has followed long enough. The Stalker is on you.', '#ff5030'); return r; }
    if (!n) return r;
    if (n.paid) { if (!g.dialog) { n.dead = true; end('It is satisfied. When you look again there is nobody there.'); } return r; }
    if (g.dialog) return r;
    /* along your trail, and no nearer than the band */
    var d = g.dist(n, p), sees = F.sees(n.x, n.y); n.act = 'idle';
    if (d > ST.band[1] || (d > ST.band[0] && !sees)) { if (n.ti === undefined || n.tf !== F.id) { n.tf = F.id; var bi = 0, bd = 1e9; for (i = 0; i < tr.length; i++) { var q = Math.hypot(tr[i][0] - n.x, tr[i][1] - n.y); if (q < bd) { bd = q; bi = i; } } n.ti = bi; }
      var stop = tr.length - 1; while (stop > 0 && Math.hypot(tr[stop][0] - p.x, tr[stop][1] - p.y) < ST.band[0]) stop--;
      if (n.ti < stop) { var tg = tr[n.ti], dx = tg[0] - n.x, dy = tg[1] - n.y, l = Math.hypot(dx, dy), sp = (p.d.speed || 3.5) * ST.pace * (d > ST.band[1] * 1.8 ? 1.5 : 1) * dt;
        if (l < 0.25) n.ti++; else { var ox = n.x, oy = n.y; g.move(n, dx / l * Math.min(sp, l), dy / l * Math.min(sp, l), 0.28); if (Math.hypot(n.x - ox, n.y - oy) < sp * 0.2) { n.stuck = (n.stuck || 0) + dt; if (n.stuck > 0.6) { n.ti++; n.stuck = 0; if (n.ti >= stop || Math.hypot(tr[Math.min(n.ti, tr.length - 1)][0] - n.x, tr[Math.min(n.ti, tr.length - 1)][1] - n.y) > 3) { var k2 = Math.min(stop, tr.length - 1); if (!F.sees(tr[k2][0], tr[k2][1])) { n.x = tr[k2][0]; n.y = tr[k2][1]; n.ti = k2; } } } } else { n.stuck = 0; n.act = 'walk'; n.anim = (n.anim || 0) + dt * 1.6; n.ang = Math.atan2(dy, dx); } } } }
    else if (sees) n.ang = Math.atan2(p.y - n.y, p.x - n.x);
    return r; };
  /* it comes down the ladder after you */
  var ef0 = g.enterFloor; g.enterFloor = function () { var s = g.run && g.run.stalk, n = s && s.on ? mine() : null, was = g.F && g.F.id; if (n) { s.used = n.used; s.told = n.told; n.dead = true; }
    var r = ef0.apply(g, arguments); if (s && s.on && (n || s.cross !== undefined) && g.F) { if (g.F.id !== was) { s.cross = ST.cross; s.fid2 = g.F.id; s.tr = []; s.fid = g.F.id; } } return r; };
  /* what you can say to it */
  var N = D.NPC.stalker; if (N) { var opts0 = N.opts; N.opts = function (gg, n) { var out = opts0.apply(this, arguments);
      out.forEach(function (o) { var f0 = o.f; if (/^Teach me/.test(o.l)) o.f = function () { var r = f0.apply(this, arguments); n.paid = 1; return r; };
        else if (/^Get away/.test(o.l)) o.f = function () { n.dead = true; if (g.rng() < 0.5) { g.stalkStrike(n); g.log('The air where it stood is suddenly empty. And then it is not.', '#ff9060'); } else end('It is gone. You do not feel less watched.'); }; });
      return out; }; N.say = 'You only see it because it lets you. It has been behind you for some time, and it will not be behind you for ever.'; }
})(typeof window !== 'undefined' ? window : globalThis);
