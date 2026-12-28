/* CRIMES OF YORE: v0.59. SWIMMING.

   Deep water (water with water on every side of it) was already there, and so were three kinds of people in it: those who can
   swim, those who cannot, and those in iron. This file makes the differences what they should be.

     g.swimState()    'swim'      a swimmer (a fisher, a wildling, or Endurance of four), lightly dressed and not overladen.
                                  Swims; breath lasts about half a minute, as before.
                      'flounder'  no swimmer, or one carrying more than he can (BURDENED). Breath for four seconds, then drowning.
                      'sink'      in a heavy coat (weight five or more, or any plate, chain or mail), in iron boots, or
                                  OVERLOADED. Goes straight down. There is no breath to count: he is dead when the bottom
                                  drops away.
     g.canSwim()      true only for 'swim'. Everything that already asked this (the path-finder, the autoplay) keeps asking it.
     g.inDeep(x, y)   whether the hero would be out of his depth there (here, if no place is given): not while he floats,
                      rides or is a ghost.

   IN THE WATER, hands are for swimming. With anything in either hand he cannot strike, loose, throw or point a wand. Empty
   handed he can still hit out. A spell is words, and can still be said.

   NOT BY ACCIDENT. Somebody who would sink is stopped at the edge the first time, and told. Walking on, by his own keys, a
   moment later, is his decision. A path never takes him in, a teleport never sets him down in it, and the autoplay never goes.

   THE AUTOPLAY treats deep water as a wall unless he can swim; as a wall, too, while anything that means him harm is near,
   because he could not fight in it; does not put on heavy armour while he is in it; and if something comes for him while he
   is swimming, he gets out before he does anything else.

   The picture (a stroke, the body in to the shoulders, broken water) is in src/mesh.js and src/render.js. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, fl = Math.floor;
  if (!g || !g.walk) return;
  var SW = D.SWIM = { heavyW: 5, heavyRe: /plate|chain|mail/, warn: 0.6, again: 8, out: 8, said: 4 };
  function heavyGear(p) { var b = p.eq && p.eq.body, f = p.eq && p.eq.feet; return !!((b && D.ITEMS[b.k] && (D.ITEMS[b.k].w >= SW.heavyW || SW.heavyRe.test(b.k))) || (f && f.k === 'ironboots')); }
  D.SWIM.heavy = function (it) { var d = it && D.ITEMS[it.k]; return !!(d && d.cls === 'armor' && (it.k === 'ironboots' || (d.slot === 'body' && (d.w >= SW.heavyW || SW.heavyRe.test(it.k))))); };
  g.swimState = function () { var p = g.p, d = (p && p.d) || {}; if (!p) return 'swim'; if (heavyGear(p) || d.burden >= 2) return 'sink'; if (d.burden >= 1) return 'flounder'; return (g.run && g.run.know === 'fishing') || (g.flag && g.flag('wildling')) || (g.attr && g.attr('end') >= 4) ? 'swim' : 'flounder'; };
  g.canSwim = function () { return g.swimState() === 'swim'; };
  g.inDeep = function (x, y) { var F = g.F, p = g.p; if (!F || !F.deep || !p || (p.st && p.st.levit) || p.mount || g.ghost) return false; if (x === undefined) { x = p.x; y = p.y; } x = fl(x); y = fl(y); return x >= 0 && y >= 0 && x < F.n && y < F.n && !!F.deep[y * F.n + x]; };
  /* the nearest floor he can stand on: for getting out, and for setting him down beside water he was dropped into */
  function dryNear(x0, y0, R) { var F = g.F, n = F.n, sx = fl(x0), sy = fl(y0), seen = {}, q = [[sx, sy, 0]], h = 0, k; seen[sy * n + sx] = 1;
    while (h < q.length) { var c = q[h++]; if (!F.deep[c[1] * n + c[0]] && !F.solid(c[0], c[1])) return { x: c[0] + 0.5, y: c[1] + 0.5, d: c[2] }; if (c[2] >= (R || 14)) continue;
      for (k = 0; k < 4; k++) { var nx = c[0] + [1, -1, 0, 0][k], ny = c[1] + [0, 0, 1, -1][k], i = ny * n + nx; if (nx < 1 || ny < 1 || nx >= n - 1 || ny >= n - 1 || seen[i] || F.solid(nx, ny)) continue; seen[i] = 1; q.push([nx, ny, c[2] + 1]); } } return null; }
  D.SWIM.dryNear = dryNear;
  function say(key, msg, col) { var p = g.p, t = g.run ? g.run.time : 0; p._swimSaid = p._swimSaid || {}; if (p._swimSaid[key] !== undefined && t - p._swimSaid[key] < SW.said) return; p._swimSaid[key] = t; g.log(msg, col || '#60d0ff'); }

  // ---- iron does not swim
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p, run = g.run; try { if (p && run && !run.over && dt > 0 && g.inDeep() && g.swimState() === 'sink') { g.log(heavyGear(p) ? 'The bottom drops away. Iron does not swim: what you are wearing takes you straight down.' : 'The bottom drops away. You are carrying far too much to swim, and you do not let go of it in time.', '#ff5030'); g.die('Drowned'); } } catch (e) { COY.swimError = COY.swimError || e; } return r; };

  // ---- not by accident
  var walk0 = g.walk; g.walk = function (v, dt) { var p = g.p; try { if (p && v && !g.inDeep() && g.swimState() === 'sink' && (g.inDeep(p.x + v.x * 0.55, p.y + v.y * 0.55) || g.inDeep(p.x + v.x * 0.3, p.y + v.y * 0.3))) {
        var now = Date.now(), auto = g.auto && g.auto.on, led = !!p.path || auto;
        if (led) { p.path = null; if (!auto) say('edge', 'That water is over your head, and you would not come up. You stop at the edge.', '#ff9060'); return false; }
        if (!p.sinkWarn || now - p.sinkWarn > SW.again * 1000) { p.sinkWarn = now; g.log('That water is over your head. In what you are ' + (heavyGear(p) ? 'wearing' : 'carrying') + ' you would go straight down and not come up. (Walk on, if you mean to.)', '#ff5030'); return false; }
        if (now - p.sinkWarn < SW.warn * 1000) return false; } } catch (e) { COY.swimError = COY.swimError || e; }
    return walk0.apply(g, arguments); };
  var tp0 = g.teleportHero; if (tp0) g.teleportHero = function () { var r = tp0.apply(g, arguments), p = g.p; try { if (p && g.inDeep() && g.swimState() !== 'swim') { var s = dryNear(p.x, p.y, 30); if (s) { p.x = s.x; p.y = s.y; if (g.cam) { /* the view follows on its own */ } } } } catch (e) { COY.swimError = COY.swimError || e; } return r; };

  // ---- hands are for swimming
  function full() { var p = g.p; return !!(p && p.eq && (p.eq.weapon || p.eq.offhand)); }
  var at0 = g.attack; g.attack = function () { if (g.inDeep() && full()) { say('hands', 'You cannot fight with your hands full and nothing under your feet. Get out of the water, or let go of what you are holding.', '#ff9060'); return false; } return at0.apply(g, arguments); };
  var th0 = g.throwItem; if (th0) g.throwItem = function () { if (g.inDeep()) { say('throw', 'You cannot throw anything while you are swimming.', '#ff9060'); return false; } return th0.apply(g, arguments); };
  var tb0 = g.throwBomb; if (tb0) g.throwBomb = function () { if (g.inDeep()) { say('throw', 'You cannot throw anything while you are swimming.', '#ff9060'); return false; } return tb0.apply(g, arguments); };
  var use0 = g.useItem; g.useItem = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.cls === 'wand' && g.inDeep()) { say('wand', 'You cannot point a wand while you are swimming.', '#ff9060'); return false; } return use0.apply(g, arguments); };
  var ht0 = g.hudTags; g.hudTags = function (tags) { var r = ht0 ? ht0.apply(g, arguments) : undefined; try { if (g.inDeep()) { if (!tags.some(function (q) { return /SWIMMING/.test(q[0]); })) tags.push(['SWIMMING', '#60d0ff']); if (full()) tags.push(['HANDS FULL', '#ff9060']); } } catch (e) { /* no tag */ } return r; };

  // ---- the autoplay
  /* v0.60. HE GOT STUCK IN IT. Three ways, all found by standing him on an island with something on the far bank:
       - anything that had seen him within ten paces made the water a wall, whether or not it could ever get to him. A jailer on the far
         bank, who cannot swim, held him on an island for good;
       - a foe he had chosen is walked at in a straight line, and the line went into the water; in the water he "got out" to the nearest
         bank, which was the one he had just left; and so in and out, every step, for as long as the archer stood there;
       - in the water he still tried to fight: the net he may not throw while swimming was thrown, refused, and thrown again.
     So now:
       - only what can come at him over dry ground (or flies) keeps him out of the water. What cannot reach him is no reason not to swim;
       - a foe that can only be got to by swimming is not walked at. If he can swim he lays a way across, to a place on its bank that
         it is not standing on, and fights it there; if he cannot, he leaves that one be for a while;
       - in the water he only travels: on along the way he was laid; or, with no way laid, or his breath going, out by the nearest
         bank that nothing is standing on (it was the nearest bank, and a jailer standing on it drowned him). He does not fight, throw
         or cast a net until he is standing on something. */
  var LAND = { t: -9, F: null, i: -1, m: null };
  /* what dry ground joins up with where he stands (or, if he is swimming, with the nearest bank): looked at twice a second */
  function land() { var F = g.F, p = g.p, n = F.n, sx = fl(p.x), sy = fl(p.y), t = g.run ? g.run.time || 0 : 0;
    if (F.deep && F.deep[sy * n + sx]) { var dn = dryNear(p.x, p.y, 12); if (dn) { sx = fl(dn.x); sy = fl(dn.y); } }
    var s0 = sy * n + sx; if (LAND.F === F && LAND.i === s0 && Math.abs(t - LAND.t) < 0.5 && LAND.m) return LAND.m;
    var m = LAND.m && LAND.m.length === n * n ? LAND.m : new Uint8Array(n * n), q = [s0], h = 0, k; m.fill(0); m[s0] = 1;
    while (h < q.length && h < 8000) { var c = q[h++], cx = c % n, cy = (c - cx) / n; for (k = 0; k < 4; k++) { var nx = cx + [1, -1, 0, 0][k], ny = cy + [0, 0, 1, -1][k], i = ny * n + nx; if (nx < 1 || ny < 1 || nx >= n - 1 || ny >= n - 1 || m[i] || F.wall[i] || (F.deep && F.deep[i])) continue; m[i] = 1; q.push(i); } }
    /* and what joins up with it only by swimming: marked 2 */
    h = 0; while (h < q.length && q.length < 16000) { var c2 = q[h++], ax = c2 % n, ay = (c2 - ax) / n; for (k = 0; k < 4; k++) { var bx = ax + [1, -1, 0, 0][k], by = ay + [0, 0, 1, -1][k], j = by * n + bx; if (bx < 1 || by < 1 || bx >= n - 1 || by >= n - 1 || m[j] || F.wall[j]) continue; m[j] = 2; q.push(j); } }
    LAND.t = t; LAND.F = F; LAND.i = s0; LAND.m = m; return m; }
  function comes(e, m) { var F = g.F; return /fly/.test(e.def.tags || '') || m[fl(e.y) * F.n + fl(e.x)] === 1; }
  function overWater(e) { var F = g.F; return !!F.deep && !/fly/.test(e.def.tags || '') && land()[fl(e.y) * F.n + fl(e.x)] === 2; }   /* it is where he can only get to by swimming */
  function threat(R) { var p = g.p, m = null; return g.foes.some(function (e) { if (e.dead || e.tame || !g.hostile(e) || e.aware < 2 || e.st.sleep || Math.hypot(e.x - p.x, e.y - p.y) >= R) return false; m = m || land(); return comes(e, m); }); }
  D.SWIM.threat = threat; D.SWIM.breath = 40; D.SWIM.clear = 2.2;
  function foeBy(x, y, R, not) { return g.foes.some(function (e) { return e !== not && !e.dead && !e.tame && g.hostile(e) && Math.hypot(e.x - x, e.y - y) < R; }); }
  /* the nearest floor to a place that he can stand on and that nothing hostile is standing by. `dryOnly`: do not look across water for it */
  function landing(x0, y0, R, dryOnly, minFrom) { var F = g.F, n = F.n, sx = fl(x0), sy = fl(y0), seen = {}, q = [[sx, sy, 0]], h = 0, k; seen[sy * n + sx] = 1;
    while (h < q.length) { var c = q[h++], deep = F.deep && F.deep[c[1] * n + c[0]]; if (!deep && !F.solid(c[0], c[1]) && !(minFrom && Math.hypot(c[0] + 0.5 - x0, c[1] + 0.5 - y0) < minFrom) && !foeBy(c[0] + 0.5, c[1] + 0.5, SW.clear)) return { x: c[0] + 0.5, y: c[1] + 0.5, d: c[2] }; if (c[2] >= R) continue;
      for (k = 0; k < 4; k++) { var nx = c[0] + [1, -1, 0, 0][k], ny = c[1] + [0, 0, 1, -1][k], i = ny * n + nx; if (nx < 1 || ny < 1 || nx >= n - 1 || ny >= n - 1 || seen[i] || F.wall[i] || (dryOnly && F.deep && F.deep[i])) continue; seen[i] = 1; q.push([nx, ny, c[2] + 1]); } } return null; }
  D.SWIM.landing = landing;
  /* while something that can get to him is after him, deep water is not somewhere he can go: canSwim() is what the autoplay asks before it steps */
  var cs0 = g.canSwim; g.canSwim = function () { if (g.auto && g.auto.on && g.p && !g.inDeep() && threat(SW.out + 2)) return false; return cs0.apply(g, arguments); };
  /* a foe across the water is not walked at: a way is laid to its bank, to a place it is not standing on */
  var pu0 = g.pursue; if (pu0) g.pursue = function () { var p = g.p, au = g.auto, e = p && p.tgt;
    try { if (p && au && au.on && e && !e.dead && e.def && !g.inDeep() && overWater(e)) { var tm = g.run.time, wd = g.weaponDef(), reach = wd.ranged && g.findItem(wd.ranged) ? 9 : (wd.reach || 1.1) + (e.def.big ? 0.8 : 0);
        if (!(g.dist(e, p) <= reach && g.F.los(p.x, p.y, e.x, e.y))) { p.tgt = null;   /* (one he can hit from where he stands, he hits) */
          if (cs0.call(g)) { var ld = landing(e.x, e.y, 6, true, SW.clear) || landing(e.x, e.y, 6, true); if (ld && g.goTo(ld.x, ld.y, null, 0.3)) { au.ford = { e: e, until: tm + 16 }; au.state = 'crossing the water to the ' + e.def.n; return; } }
          e._auIgn = tm + 15; au.ford = null; return; } } } catch (er) { COY.swimError = COY.swimError || er; }
    return pu0.apply(g, arguments); };
  var as0 = g.autoStep; if (as0) g.autoStep = function () { var p = g.p, au = g.auto;
    try { if (p && au && au.on && !p.act) { var tm = g.run.time;
        if (g.inDeep()) { p.tgt = null; var way = p.path && !g.inDeep(p.path.x, p.path.y) && !foeBy(p.path.x, p.path.y, 1.3), must = (p.breath !== undefined && p.breath < D.SWIM.breath) || g.swimState() !== 'swim', mine = way && au.outAt && Math.abs(au.outAt.x - p.path.x) < 0.01 && Math.abs(au.outAt.y - p.path.y) < 0.01;
          if (way && (!must || mine)) { au.state = mine ? 'getting out of the water' : 'swimming'; return; }
          var s = landing(p.x, p.y, 14) || dryNear(p.x, p.y, 14); if (s && g.goTo(s.x, s.y)) { au.outAt = { x: p.path.x, y: p.path.y }; au.state = 'getting out of the water'; return; } }
        else if (au.ford) { var f = au.ford; if (tm > f.until || !f.e || f.e.dead || !p.path || g.foes.some(function (e) { return e !== f.e && !e.dead && !e.tame && e.aware >= 2 && g.hostile(e) && Math.hypot(e.x - p.x, e.y - p.y) < 2.6; }) || Math.hypot(f.e.x - p.x, f.e.y - p.y) < 2.2) au.ford = null; else { au.state = 'crossing the water to the ' + f.e.def.n; return; } }
      } } catch (e) { COY.swimError = COY.swimError || e; }
    return as0.apply(g, arguments); };
  /* and he does not put iron on while he is in it */
  var eq0 = g.equip; if (eq0) g.equip = function (it) { try { if (g.auto && g.auto.on && it && g.inDeep() && D.SWIM.heavy(it)) return false; } catch (e) { /* as it was */ } return eq0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
