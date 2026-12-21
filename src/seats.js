/* Crimes of Yore: sitting the right way round (v0.22).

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
     from its +z side, looking -z at the rail).  Both were measured on screen, seat by seat, not assumed.
     turns: a person can drag it round.  lift: pixels the seat stands above a crouched man's own hips (he sits with his feet on the floor
     on anything chair-high; only a barrel, a crate or a throne raises him).  out: how far from the middle of the seat he is drawn.
     FRONT: the way +z looks at each of the four turns: south, west, north, east. */
  D.SEATS = { face: { chair: 1, strapchair: 1, throne: -1, pew: 1, divan: 1, lotuscouch: 1, tierbench: 1, kneeler: -1 }, open: { throne: -1 }, turns: { chair: 1 },
    lift: { throne: 8, crate: 9, barrel: 14, cask: 10, tomb: 8, coffin: 2, woodstack: 5, linenbasket: 4, contraband: 8, sacks: 2, bed: 3, fourposter: 3, silkbed: 3, strapchair: 1 },
    out: { def: 0.2, throne: 0.24, kneeler: 0.12, tierbench: 0.06, crate: 0.1, barrel: 0.08, cask: 0.08, tomb: 0.1, contraband: 0.1, cushion: 0.02, bearskin: 0, ropecoil: 0.02, divan: 0.16, lotuscouch: 0.16 },
    toward: { chair: /^$/, pew: /altar|shrine|pulpit|lectern/ }, FRONT: [[0, 1], [-1, 0], [0, -1], [1, 0]] };
  var S = D.SEATS;
  /* the old chair and pew were built turned to the camera: build them in the room's axes, so that turning them means something */
  [['chair', 0.4], ['pew', 0.5]].forEach(function (q) { var fn0 = R3.propFn(q[0]); if (fn0 && D.ROOMS && D.ROOMS.axes) R3.addProp(q[0], function (b, c, r) { fn0(b, D.ROOMS.axes(c, q[1]), r); }, {}); });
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
  var sit0 = g.sit; g.sit = function (pr) { var p = g.p; pr = pr || (g.seatNear && g.seatNear()); var from = p ? { x: p.x, y: p.y } : null, r = sit0.call(g, pr);
    try { if (r && p && p.sit && pr && pr.id === p.sit.id) { var t = tableBy(pr), dir, body, out = S.out[pr.id] === undefined ? S.out.def : S.out[pr.id];
        if (S.face[pr.id]) { if (t && S.turns[pr.id]) pr.rot = rotToward(t.x - pr.x, t.y - pr.y, S.face[pr.id]); dir = faceOf(pr); body = openOf(pr); }     /* the seat decides */
        else { dir = t ? [t.x - pr.x, t.y - pr.y] : [from.x - pr.x, from.y - pr.y]; var m = Math.hypot(dir[0], dir[1]); dir = m > 0.01 ? [dir[0] / m, dir[1] / m] : [0.7071, 0.7071]; body = dir; }
        p.ang = Math.atan2(dir[1], dir[0]); p.sit.ang = p.ang; p.sit.h = S.lift[pr.id] || 0; p.sit.on = 1;
        /* drawn at the open edge of the seat: nearer the viewer than the seat when it opens toward him, behind its back when it opens away */
        p.sit.dx = body[0] * out; p.sit.dy = body[1] * out; if (Math.abs(p.sit.dx + p.sit.dy) < 0.03) { p.sit.dx += 0.03; p.sit.dy += 0.03; } } } catch (e) { COY.seatsError = COY.seatsError || e; }
    return r; };
  /* a seated hero keeps facing the way the seat faces, whatever else turned his head */
  var up0 = g.update; g.update = function () { var r = up0.apply(g, arguments), p = g.p; if (p && p.sit && p.sit.on && p.sit.ang !== undefined && !p.act) p.ang = p.sit.ang; return r; };
  // ------------------------------------------------------------------ drawn on the seat, not beside it
  var dr0 = g.draw; g.draw = function () { var p = g.p, s = p && p.sit; if (!s || !s.on || COY.stateName !== 'play') return dr0.apply(g, arguments); var x = p.x, y = p.y; p.x = s.x + (s.dx || 0); p.y = s.y + (s.dy || 0); try { return dr0.apply(g, arguments); } finally { p.x = x; p.y = y; } };
})(typeof window !== 'undefined' ? window : globalThis);
