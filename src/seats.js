/* Crimes of Yore: sitting and lying the right way round (v0.22, v0.23).

   Until now a seated hero stayed standing beside the seat with his back to it, and every chair in the world faced the camera whatever it
   stood next to. Now:
     - the hero is drawn ON the seat, raised by the height of it, in front of a backrest or behind one as the seat is turned;
     - a seat with a back has a front (D.SEATS.face) and the hero faces the way it faces;
     - a chair is a thing a person moves: sit at a table and the chair is pulled round to it, and chairs are set to face their table
       (or away from their wall) when a level is made, so a room looks sat-in before anyone sits;
     - a seat with no back (stool, bench, crate, cushion) has no front: you face the table if there is one, else the way you came.
   Nothing here moves the hero in the world: where he is for fighting, hearing and being found is unchanged. Only where he is drawn. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, fl = Math.floor;
  /* face: the way a sitter looks, +1 along the model's +z, -1 along its -z.  open: the side of it his body is on (a kneeler is knelt at
     from its +z side, looking -z at the rail).  All of it was measured on screen, seat by seat and turn by turn, not assumed.
     turns: a person can drag it round.
     floor: seats you squat or kneel on. Everything else is SAT on (v0.23: a real seated pose: thighs level, shins down).
     lift: pixels the seat stands above a chair's seat.  out: how far from the middle of the seat his hips are drawn.
     edge: wide things (beds, couches without a back side) are sat on at the edge nearest you: [half length, half width], model x and z.
     lie: how a sleeper lies on each bed. ax: the model axis his body lies along; s: which end of it his head is at; h: pixels up.
     FRONT: the way +z looks at each of the four turns (south, west, north, east); SIDE: the way +x looks. */
  D.SEATS = { face: { chair: 1, strapchair: 1, throne: -1, pew: 1, divan: 1, lotuscouch: 1, tierbench: 1, kneeler: -1 }, open: { throne: -1 }, turns: { chair: 1 },
    floor: { cushion: 1, bearskin: 1, ropecoil: 1, kneeler: 1, rug: 1 },
    lift: { throne: 6, crate: 6, barrel: 15, cask: 20, woodstack: 5, linenbasket: 3, contraband: 8, sacks: 0, bed: 0, fourposter: 4, silkbed: -3, strapchair: 2, pew: -1, bench: -3, stool: -2, stonebench: -2, tierbench: -8, divan: -3, lotuscouch: -6, footlocker: -4, strongbox: -4, block: -4, headblock: -4 },
    out: { def: 0.05, cask: 0, barrel: 0.02, chair: 0.04, throne: 0.1, pew: 0.06, kneeler: 0.12, tierbench: 0.04, cushion: 0.02, bearskin: 0, ropecoil: 0.02, divan: 0.08, lotuscouch: 0.08 },
    edge: { bed: [0.7, 0.3], fourposter: [0.2, 0.3], silkbed: [0.15, 0.3], sacks: [0.1, 0.15] },
    lie: { bed: { ax: 'z', s: 1, h: 17, off: -0.08 }, fourposter: { ax: 'z', s: -1, h: 21 }, silkbed: { ax: 'z', s: -1, h: 12 }, bedroll: { ax: 'x', s: -1, h: 2 }, divan: { ax: 'x', s: 1, h: 16 }, lotuscouch: { ax: 'x', s: 1, h: 11 }, bearskin: { ax: 'z', s: -1, h: 1 }, strawpile: { h: 5 }, kennelstraw: { h: 3 }, sacks: { h: 9 } },
    toward: { chair: /^$/, pew: /altar|shrine|pulpit|lectern/ }, FRONT: [[0, 1], [-1, 0], [0, -1], [1, 0]], SIDE: [[1, 0], [0, 1], [-1, 0], [0, -1]], body: 1.75 };   /* body: how long a lying figure is, in tiles, measured on screen */
  var S = D.SEATS;
  /* the old chair and pew were built turned to the camera: build them in the room's axes, so that turning them means something */
  [['chair', 0.4], ['pew', 0.5], ['bedroll', 0.3]].forEach(function (q) { var fn0 = R3.propFn(q[0]); if (fn0 && D.ROOMS && D.ROOMS.axes) R3.addProp(q[0], function (b, c, r) { fn0(b, D.ROOMS.axes(c, q[1]), r); }, {}); });
  function rotToward(dx, dy, sign) { var best = 0, bd = -1e9, i; for (i = 0; i < 4; i++) { var d = (S.FRONT[i][0] * dx + S.FRONT[i][1] * dy) * sign; if (d > bd) { bd = d; best = i; } } return best; }
  function zOf(pr) { return S.FRONT[(pr.rot || 0) & 3]; }
  function faceOf(pr) { var k = S.face[pr.id], f = zOf(pr); return k ? [f[0] * k, f[1] * k] : null; }
  function openOf(pr) { var k = S.open[pr.id] || 1, f = zOf(pr); return [f[0] * k, f[1] * k]; }
  S.faceOf = faceOf; S.openOf = openOf; S.rotToward = rotToward;
  function tableBy(pr) { return g.tableBy ? g.tableBy(pr) : null; }
  function nearest(F, pr, test, rad) { var t = null, bd = rad; F.props.forEach(function (q) { if (q === pr || q.broken || !test(q)) return; var d = Math.hypot(q.x - pr.x, q.y - pr.y); if (d < bd) { bd = d; t = q; } }); return t; }
  /* which way a chair should stand: to its table; failing that, with its back to the nearest wall. A pew looks at the altar. */
  function setSeat(F, pr) { var n = F.n, x = fl(pr.x), y = fl(pr.y), i, k = S.face[pr.id], t;
    if (pr.id === 'pew') { t = nearest(F, pr, function (q) { return S.toward.pew.test(q.id); }, 9); if (!t && F.objs) F.objs.forEach(function (o) { if (o.type === 'altar' && Math.hypot(o.x - pr.x, o.y - pr.y) < 9) t = o; }); if (t) { pr.rot = rotToward(t.x - pr.x, t.y - pr.y, k); return 1; } return 0; }
    t = nearest(F, pr, function (q) { return D.INSIDE && D.INSIDE.view[q.id] === 'tabletop'; }, 1.75);
    if (t) { pr.rot = rotToward(t.x - pr.x, t.y - pr.y, k); return 1; }
    for (i = 0; i < 4; i++) { var f = S.FRONT[i], bx = x - f[0], by = y - f[1]; if (bx >= 0 && by >= 0 && bx < n && by < n && F.wall[by * n + bx]) { pr.rot = rotToward(f[0], f[1], k); return 2; } } return 0; }
  S.setChairs = function (F) { var k = 0; (F.props || []).forEach(function (pr) { if ((S.turns[pr.id] || pr.id === 'pew') && !pr.broken && setSeat(F, pr)) k++; }); return k; };
  if (COY.genFloor) { var gf0 = COY.genFloor; COY.genFloor = function () { var F = gf0.apply(COY, arguments); try { if (F && F.props) S.setChairs(F); } catch (e) { COY.seatsError = COY.seatsError || e; } return F; }; }

  // ------------------------------------------------------------------ sitting down
  function unit(v) { var m = Math.hypot(v[0], v[1]); return m > 0.01 ? [v[0] / m, v[1] / m] : [0.7071, 0.7071]; }
  function nearer(d) { if (Math.abs(d[0] + d[1]) < 0.03) { d[0] += 0.03; d[1] += 0.03; } return d; }   /* never exactly level with the seat: the painter must know which is in front */
  var sit0 = g.sit; g.sit = function (pr) { var p = g.p; pr = pr || (g.seatNear && g.seatNear()); var from = p ? { x: p.x, y: p.y } : null, r = sit0.call(g, pr);
    try { if (r && p && p.sit && pr && pr.id === p.sit.id) { var id = pr.id, key = /^rug/.test(id) ? 'rug' : id, t = tableBy(pr), dir, body, out = S.out[key] === undefined ? S.out.def : S.out[key], d;
        if (S.face[id]) { if (t && S.turns[id]) pr.rot = rotToward(t.x - pr.x, t.y - pr.y, S.face[id]); dir = faceOf(pr); body = openOf(pr); d = [body[0] * out, body[1] * out]; }     /* the seat decides */
        else if (S.edge[id]) { /* on the edge of it nearest where you stood, feet on the floor, looking out into the room */
          var E = S.edge[id], zx = zOf(pr), xx = S.SIDE[(pr.rot || 0) & 3], rel = [from.x - pr.x, from.y - pr.y], az = rel[0] * zx[0] + rel[1] * zx[1], ax = rel[0] * xx[0] + rel[1] * xx[1], along, side;
          if (Math.abs(ax) * (E[0] + 0.3) >= Math.abs(az) * (E[1] + 0.3)) { side = ax >= 0 ? 1 : -1; along = Math.max(-E[0], Math.min(E[0], az)); dir = [xx[0] * side, xx[1] * side]; d = [xx[0] * side * E[1] + zx[0] * along, xx[1] * side * E[1] + zx[1] * along]; }
          else { side = az >= 0 ? 1 : -1; along = Math.max(-E[1] * 0.6, Math.min(E[1] * 0.6, ax)); dir = [zx[0] * side, zx[1] * side]; d = [zx[0] * side * (E[0] + 0.1) + xx[0] * along, zx[1] * side * (E[0] + 0.1) + xx[1] * along]; } }
        else { dir = unit(t ? [t.x - pr.x, t.y - pr.y] : [from.x - pr.x, from.y - pr.y]); dir = S.FRONT[rotToward(dir[0] + 0.001, dir[1], 1)].slice();   /* square to the room: a figure seated corner-on to the viewer reads as standing */
          d = [dir[0] * out, dir[1] * out]; }
        p.ang = Math.atan2(dir[1], dir[0]); p.sit.ang = p.ang; p.sit.pose = S.floor[key] ? 'crouch' : 'sit'; p.sit.h = S.floor[key] ? 0 : (S.lift[id] || 0); p.sit.on = 1; d = nearer(d); p.sit.dx = d[0]; p.sit.dy = d[1];
        /* the table is only looked at if you are sitting AT it: within reach of where you sit, and in front of you. The edge of a bed with its back to a table is not at the table. */
        if (g.overlay === 'stash' && g.stashAt && t && g.stashAt === t) { var tv = [t.x - (pr.x + d[0]), t.y - (pr.y + d[1])], tm = Math.hypot(tv[0], tv[1]) || 1; if (tm > 1.45 || (tv[0] * dir[0] + tv[1] * dir[1]) / tm < 0.4) { g.overlay = null; g.stashAt = null; } } } } catch (e) { COY.seatsError = COY.seatsError || e; }
    return r; };
  // ------------------------------------------------------------------ lying down
  /* A sleeper lies ON the bed, along it, head at the pillow. On the floor he lies where he stood. The figure's feet are its anchor and its
     head lies behind them, so: feet = middle + toward-the-feet * half his length, and he faces toward his feet. */
  var sl0 = g.startSleep; if (sl0) g.startSleep = function (pr) { var p = g.p; pr = pr || (g.bedNear && g.bedNear()); var r = sl0.call(g, pr);
    try { if (r && p && p.slp) { var z = p.slp, L = S.lie[pr ? pr.id : ''], head, len = S.body, cx = pr ? pr.x : p.x, cy = pr ? pr.y : p.y;
        if (L && L.ax) { var ax = L.ax === 'z' ? zOf(pr) : S.SIDE[(pr.rot || 0) & 3]; head = [ax[0] * L.s, ax[1] * L.s]; } else head = [-Math.cos(p.ang), -Math.sin(p.ang)];
        z.ang = Math.atan2(-head[1], -head[0]); p.ang = z.ang; z.h = (L && L.h) || 0; z.on = 1; z.bed = pr ? pr.id : null;
        var off = (L && L.off) || 0; z.fx = cx - head[0] * (len / 2 - off); z.fy = cy - head[1] * (len / 2 - off);      /* where his feet are */
        /* sorted just after the bed, so he lies on it; but behind a couch whose back is toward the viewer */
        var fc = pr && S.face[pr.id] ? faceOf(pr) : null, q = fc && fc[0] + fc[1] < 0 ? -0.07 : 0.07; z.dx = pr ? q : 0; z.dy = pr ? q : 0; } } catch (e) { COY.seatsError = COY.seatsError || e; }
    return r; };
  /* at rest you keep facing the way the seat or the bed has you, whatever else turned your head */
  var up0 = g.update; g.update = function () { var r = up0.apply(g, arguments), p = g.p, s = p && (p.sit && p.sit.on ? p.sit : p.slp && p.slp.on ? p.slp : null); if (s && s.ang !== undefined && !p.act) p.ang = s.ang; return r; };
  // ------------------------------------------------------------------ drawn on the seat or the bed, not beside it
  /* For the length of one drawing the hero stands where the seat is, so that he is sorted with it; a sleeper's figure is then placed by its feet (render.js reads slp.fx, slp.fy). */
  var dr0 = g.draw; g.draw = function () { var p = g.p, s = p && (p.sit && p.sit.on ? p.sit : p.slp && p.slp.on ? p.slp : null); if (!s || COY.stateName !== 'play') return dr0.apply(g, arguments); var x = p.x, y = p.y; p.x = s.x + (s.dx || 0); p.y = s.y + (s.dy || 0); try { return dr0.apply(g, arguments); } finally { p.x = x; p.y = y; } };
})(typeof window !== 'undefined' ? window : globalThis);
