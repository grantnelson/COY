/* Crimes of Yore: the nature of things (v0.14.2).

   BEHAVIOUR. Every creature had one mind: see you, come at you, hit you. Now each kind has a nature, a small set of traits layered over the
   same state machine (idle, roused, fleeing), so that what a thing IS decides how it notices, whom it calls, when it runs and what it walks into:
     ooze      slimes and their like. No eyes: they feel the floor. Stand still and they lose you; move near and they have you. They hear nothing,
               call no one, fear nothing, and blunder into traps.
     undead    never run, never call out, cannot be called. They walk into traps.
     construct the same, and they do not trip traps laid by their makers.
     vermin    rats. Brave in a pack of three; alone and hurt, they bolt.
     beast     bolts when badly hurt unless its pack is with it. Walks into traps.
     craven    goblins, kobolds, gnomes. Run early when outnumbered, and come back with whoever they can find.
     guard     jailers and soldiers. Do not run. Shout, and the shout carries further. They know where the traps are.
     ambusher  spiders. Sit still until you are almost on them, then come fast.
     thrall    past fear. It still screams, and the scream brings others.
     folk      everyone else: will run when nearly dead and alone.
   DOORS. A third of the locked doors that are not cells are only pulled to. A wooden door breaks under blows; iron bars do not.
   THE WAY BLOCKED. Now and then a passage is choked with fallen stone or a barricade someone built. Either can always be cleared by hand.
   TRAPS. A trap you have not found goes off under you; one you have found, you step over. Creatures that do not think set them off too. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, K = R3.kit, bx = R3.box, cp = R3.cap, sp = R3.sph, fl = Math.floor;

  D.NATURE = {
    ooze: { tremor: 3.5, deaf: 1, mute: 1, fearless: 1, traps: 1, lose: 2.5, say: 'It has no eyes. It feels the floor: stand still, and it loses you.' },
    undead: { deaf: 1, mute: 1, fearless: 1, traps: 1 },
    construct: { deaf: 1, mute: 1, fearless: 1 },
    phantom: { deaf: 1, mute: 1, fearless: 1 },
    /* v0.59: they ran too soon. A rat alone broke at half its life and a goblin a little under; a third and a quarter now */
    vermin: { flee: 0.3, pack: 2, traps: 1, say: 'It bolts. Rats are only brave in company.' },
    beast: { flee: 0.2, pack: 1, traps: 1, say: 'It breaks off, bleeding. It will be back if you let it.' },
    craven: { flee: 0.25, pack: 2, rally: 9, say: 'It breaks and runs, yelling for the others.' },
    guard: { shout: 1.6 },
    ambusher: { ambush: 3.0, traps: 1, fearless: 1, say: 'It was waiting for you.' },
    thrall: { fearless: 1, traps: 1 },
    folk: { flee: 0.12, pack: 1, say: 'It has had enough, and runs.' } };
  var BY_ID = { rat: 'vermin', petrat: 'vermin', thrall: 'thrall', spider: 'ambusher', cavespider: 'ambusher', ghost: 'phantom' };
  g.natureName = function (e) { var d = e.def0 || e.def, t = d.tags || ''; if (BY_ID[e.id]) return BY_ID[e.id]; if (/ooze/.test(t) || d.rig === 'blob') return 'ooze'; if (/undead/.test(t)) return 'undead'; if (/construct/.test(t)) return 'construct'; if (/phantom/.test(t)) return 'phantom'; if (/guard/.test(t)) return 'guard'; if (/goblin|kobold|gnome/.test(t)) return 'craven'; if (/spider/.test(t)) return 'ambusher'; if (/beast/.test(t)) return 'beast'; return 'folk'; };
  g.natureOf = function (e) { return D.NATURE[g.natureName(e)]; };
  function once(e, key, msg, col) { var A2 = g.area; if (!A2) return; A2.said = A2.said || {}; var k = key + ':' + e.id; if (A2.said[k]) return; A2.said[k] = 1; if (g.canSee(e)) g.log('The ' + (e.n || e.def.n) + ': ' + msg.charAt(0).toLowerCase() + msg.slice(1), col || '#d8c890'); }

  // ---- who hears a cry, and who makes one
  g.alarm = function (e, r) { var N = g.natureOf(e); if (N.mute) return; if (N.shout) r *= N.shout; g.foes.forEach(function (o) { if (o.dead || o.tame || o === e || o.aware >= 2 || o.st.sleep || g.dist(o, e) >= r) return; if (g.natureOf(o).deaf) return; o.aware = 2; g.notice(o, true); }); };
  var noise0 = g.noise; g.noise = function (r) { var deaf = [], p = g.p; g.foes.forEach(function (e) { if (!e.dead && !e.tame && e.aware < 2 && g.natureOf(e).deaf) deaf.push([e, e.aware, e.heard]); }); var out = noise0.apply(g, arguments); deaf.forEach(function (q) { var e = q[0], N = g.natureOf(e); if (N.tremor && g.dist(e, p) < N.tremor + 1.5) return; e.aware = q[1]; e.heard = q[2]; }); return out; };

  // ---- when a creature has had enough
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var r = hit0.apply(g, arguments); try { if (e && !e.dead && e.hp > 0 && !e.tame && !e.def.boss && g.hostile(e)) { var N = g.natureOf(e);
      if (N.flee && !e.fled && e.hp < e.maxHp * N.flee) { var kin = 0, nn = g.natureName(e); g.foes.forEach(function (q) { if (q !== e && !q.dead && !q.tame && q.aware >= 2 && g.natureName(q) === nn && g.dist(q, e) < 5) kin++; }); if (kin < N.pack) { e.fled = 1; g.status(e, 'fear', 5 + g.rng() * 3); g.text(e, 'flees', '#d8c890'); once(e, 'flee', N.say); } else e.fled = 3; } } } catch (x) { COY.natureError = COY.natureError || x; } return r; };
  var stat0 = g.status; g.status = function (ent, name) { if (name === 'fear' && ent && ent.def && !ent.isHero && ent !== g.p && g.natureOf(ent).fearless) { if (g.canSee(ent)) g.text(ent, 'unmoved', '#a8a0b0'); return; } return stat0.apply(g, arguments); };

  // ---- traps go off under things that do not think
  function foeTrap(e, t) { var tier = g.area.tier || 0, see = g.canSee(e), nm = e.n || e.def.n; t.found = t.found || see; if (see) { A.sfx('hit'); }
    switch (t.type) {
      case 'spike': if (see) g.log('The ' + nm + ' walks onto a spike trap.', '#a0e0a0'); g.hit(e, 5 + tier * 1.1, 'pierce', { dot: 1 }); t.sprung = true; break;
      case 'dart': if (see) g.log('A dart takes the ' + nm + '.', '#a0e0a0'); g.hit(e, 3 + tier * 0.5, 'pierce', { dot: 1 }); stat0.call(g, e, 'poison', 8, 1 + tier * 0.2); t.sprung = true; break;
      case 'gas': if (see) g.log('Gas billows up around the ' + nm + '.', '#a0e0a0'); stat0.call(g, e, 'sleep', 6); t.sprung = true; break;
      case 'alarm': if (see) g.log('The ' + nm + ' sets a bell clanging.', '#ff9060'); g.foes.forEach(function (o) { if (!o.dead && !o.tame && o.aware < 2 && !g.natureOf(o).deaf && g.dist(o, e) < 18) o.aware = 1, o.heard = { x: e.x, y: e.y }; }); t.sprung = true; break;
      case 'bear': if (see) g.log('A bear trap shuts on the ' + nm + '.', '#a0e0a0'); g.hit(e, 4 + tier * 0.6, 'pierce', { dot: 1 }); stat0.call(g, e, 'held', 4); t.sprung = true; break;
      case 'rune': if (see) g.log('A rune flares under the ' + nm + '.', '#a0e0a0'); g.hit(e, 9 + tier * 1.4, 'fire', { dot: 1 }); t.sprung = true; break;
      case 'snare': return;
      default: t.sprung = true; if (see) g.log('The ' + nm + ' sets off a trap.', '#a0e0a0'); } }
  g.foeTrap = foeTrap;

  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var r = uf0.apply(g, arguments), p = g.p, F = g.F; if (!p || !F || !(dt > 0)) return r; var moving = (g.heroPace || 0) > 0.3 || (p.act && /attack|cast|search/.test(p.act.n || ''));
    for (var i = 0; i < g.foes.length; i++) { var e = g.foes[i]; if (e.dead || e.tame) continue; var N = g.natureOf(e), d = g.dist(e, p);
      if (N.tremor) { var reach = N.tremor * (p.sneak ? 0.5 : 1);
        if (e.aware < 2) { if (d <= reach && moving && g.hostile(e) && !e.st.sleep) { e.aware = 2; g.notice(e, true); once(e, 'sense', N.say); } else if (!e.hurtAt || g.run.time - e.hurtAt > 4) e.aware = Math.min(e.aware, 0.5); }
        else if (!moving && d > 1.6) { e.quietT = (e.quietT || 0) + dt; if (e.quietT > N.lose) { e.aware = 0; e.quietT = 0; e.act = 'idle'; if (g.canSee(e)) g.text(e, '?', '#a8a0b0'); } } else e.quietT = 0; }
      if (N.ambush && e.aware < 2 && !e.sprung) { if (d > N.ambush && !(e.hp < e.maxHp)) { e.aware = Math.min(e.aware, 0.5); e.act = 'idle'; } else if (g.hostile(e) && !e.st.sleep && F.los(e.x, e.y, p.x, p.y)) { e.aware = 2; g.notice(e, true); } }
      else if (N.ambush && e.aware >= 2 && !e.sprung) { e.sprung = 1; stat0.call(g, e, 'haste', 2.5, 0.6); once(e, 'ambush', N.say, '#ff9060'); }
      if (e.fled === 1 && !e.st.fear) { e.fled = 2; if (N.rally) { var n0 = g.foes.filter(function (q) { return q.aware >= 2; }).length; g.alarm(e, N.rally); if (g.foes.filter(function (q) { return q.aware >= 2; }).length > n0 && g.canSee(e)) g.log('The ' + (e.n || e.def.n) + ' comes back, and not alone.', '#ff9060'); } }
      if (N.traps && e.aware >= 2 && F.traps.length) for (var k = 0; k < F.traps.length; k++) { var t = F.traps[k]; if (!t.sprung && !t.mine && Math.abs(t.x - e.x) < 0.4 && Math.abs(t.y - e.y) < 0.4) { foeTrap(e, t); break; } } }
    return r; };
  var hitN = g.hit; g.hit = function (e) { if (e && !e.dead) e.hurtAt = g.run ? g.run.time : 0; return hitN.apply(g, arguments); };

  // ------------------------------------------------------------------ doors, and the way blocked
  D.WAYS = { unlock: 0.5, doorHp: [16, 4], blunt: 2, chance: 0.22, rubble: [6, 2.5], barricade: [4, 30] };
  var WOOD = M([110, 76, 44], 0.08, 6, { n: 0.4 }), DWOOD = M([58, 40, 30], 0.1, 8, { n: 0.4 }), STONE = M([124, 122, 132], 0.1, 8, { n: 0.4 }), DSTONE = M([86, 84, 94], 0.1, 6, { n: 0.5 });
  R3.addProp('imp_rubble', function (b, c, r) { var f = K.face(c, 0.2), i; for (i = 0; i < 16; i++) { var a = i * 2.4, rr = 0.1 + (i % 5) * 0.08, h = 0.1 + ((i * 7) % 5) * 0.11; if (K.rock) K.rock(b, f, [Math.cos(a) * rr * 1.3, h, Math.sin(a) * rr], 0.16 - i * 0.004, 0.12, 0.14, i % 3 ? STONE : DSTONE, i + 1); else sp(b, f, [Math.cos(a) * rr * 1.3, h, Math.sin(a) * rr], 0.14, i % 3 ? STONE : DSTONE); } cp(b, f, [-0.4, 0.05, 0.1], [0.35, 0.5, -0.1], 0.04, 0.035, DWOOD); }, { tall: 0 });
  R3.addProp('imp_barricade', function (b, c) { var f = K.face(c, 0.1), i; bx(b, f, -0.5, 0, -0.14, 0.5, 0.5, 0.14, WOOD); bx(b, f, -0.46, 0.5, -0.1, 0.1, 0.9, 0.12, DWOOD); for (i = 0; i < 4; i++) cp(b, f, [-0.45 + i * 0.3, 0, 0.2], [-0.3 + i * 0.3, 1.1, -0.15], 0.03, 0.025, i % 2 ? WOOD : DWOOD); cp(b, f, [-0.5, 0.7, 0.05], [0.5, 0.75, 0.0], 0.03, 0.03, DWOOD); cp(b, f, [0.2, 0.5, 0], [0.45, 1.0, 0.05], 0.022, 0.02, WOOD); }, {});
  function inEvent(F, x, y) { var E = F.events || []; for (var i = 0; i < E.length; i++) if (x >= E[i].x - 1 && y >= E[i].y - 1 && x < E[i].x + E[i].w + 1 && y < E[i].y + E[i].h + 1) return true; return false; }
  var gen0 = COY.genFloor; COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments), rng = COY.RNG(F.seed ^ 0x2b0d), n = F.n, W = D.WAYS, k;
    try { for (k in F.doors) { var d = F.doors[k]; if (d.state === 'locked' && !d.jail && !d.imp && !inEvent(F, d.x, d.y) && rng() < W.unlock) { d.state = 'closed'; d.key = null; d.was = 'locked'; } }
      if (!F.def.out && fid !== run.startFid && rng() < W.chance) { var floorT = function (xx, yy) { var q = yy * n + xx; return xx > 1 && yy > 1 && xx < n - 2 && yy < n - 2 && !F.wall[q] && !F.water[q] && !F.block[q] && !F.doors[q]; };
        for (var t = 0; t < 900 && !F.blocked; t++) { var x = rng.int(4, n - 5), y = rng.int(4, n - 5), horiz = rng() < 0.5, ox = horiz ? 1 : 0, oy = horiz ? 0 : 1; if (!floorT(x, y) || F.d0[y * n + x] < 12 || inEvent(F, x, y)) continue;
          var a0 = 0, a1 = 0; while (a0 < 3 && floorT(x - ox * (a0 + 1), y - oy * (a0 + 1))) a0++; while (a1 < 3 && floorT(x + ox * (a1 + 1), y + oy * (a1 + 1))) a1++; var L = a0 + a1 + 1; if (L > 3 || !F.wall[(y - oy * (a0 + 1)) * n + x - ox * (a0 + 1)] || !F.wall[(y + oy * (a1 + 1)) * n + x + ox * (a1 + 1)]) continue;   /* walls at both ends of a run of at most three */
          var tiles = [], ok2 = true, m, dd; for (m = -a0; m <= a1 && ok2; m++) { var tx = x + ox * m, ty = y + oy * m; for (dd = -3; dd <= 3; dd++) { var px = tx + oy * dd, py = ty + ox * dd; if (dd !== 0 && Math.abs(dd) <= 2 && !floorT(px, py)) ok2 = false; } tiles.push([tx, ty]); }   /* and the passage runs on two tiles either side */
          if (!ok2) continue; var cx = x + 0.5, cy = y + 0.5; if ((F.props || []).some(function (q) { return Math.abs(q.x - cx) < 3 && Math.abs(q.y - cy) < 3; }) || (F.portals || []).some(function (q) { return Math.abs(q.x - cx) < 5 && Math.abs(q.y - cy) < 5; }) || (F.items || []).some(function (q) { return Math.abs(q.x - cx) < 2.5 && Math.abs(q.y - cy) < 2.5; }) || (F.objs || []).some(function (q) { return Math.abs(q.x - cx) < 3 && Math.abs(q.y - cy) < 3; }) || ((F.spawn && F.spawn.foes) || []).concat((F.spawn && F.spawn.npcs) || []).some(function (q) { return Math.abs(q.x - cx) < 3 && Math.abs(q.y - cy) < 3; }) || (F.traps || []).some(function (q) { return Math.abs(q.x - cx) < 2.5 && Math.abs(q.y - cy) < 2.5; }) || (F.start && Math.abs(F.start.x - cx) < 6 && Math.abs(F.start.y - cy) < 6)) continue;
          var nearDoor = false; for (k in F.doors) if (Math.abs(F.doors[k].x - x) < 4 && Math.abs(F.doors[k].y - y) < 4) nearDoor = true; if (nearDoor) continue;
          var kind = /halls|fancy|throne|royal|trove|arsenal|torture|overseer|lab|workshop/.test(F.area || fid) ? 'barricade' : 'rubble', link = tiles.map(function (q) { return q[1] * n + q[0]; }); tiles.forEach(function (q) { F.doors[q[1] * n + q[0]] = { x: q[0], y: q[1], state: 'locked', found: true, vert: !horiz, imp: kind, hp: W.barricade[1], link: link }; }); F.blocked = { x: x, y: y, kind: kind, n: L }; } }
    } catch (e) { COY.natureError = COY.natureError || e; } return F; };
  function wayOpen(d, msg) { var F = g.F; (d.link || [d.y * F.n + d.x]).forEach(function (ix) { delete F.doors[ix]; }); delete F.doors[d.y * F.n + d.x]; if (F.blocked) F.blocked.cleared = 1; if (msg) g.log(msg, '#ffd060'); A.sfx('boom'); g.noise(12); if (d.imp === 'barricade') { var w = g.mkItem('wood', {}); w.q = 1 + (g.rng() < 0.5 ? 1 : 0); g.dropAt(w, g.p.x, g.p.y); } g.look(); if (g.fieldT !== undefined) g.fieldT = 0; }
  g.clearWay = function (d) { var W = D.WAYS, p = g.p, pick = p.eq.weapon && p.eq.weapon.k === 'pickaxe'; if (d.imp === 'rubble') return g.act('search', pick ? W.rubble[1] : W.rubble[0], function () { wayOpen(d, pick ? 'The pick makes short work of the fallen stone.' : 'You drag the fallen stone aside, a block at a time. It is loud and slow.'); });
    return g.act('search', W.barricade[0], function () { wayOpen(d, 'You pull the barricade apart. Whoever built it meant it to hold something back.'); }); };
  var ud0 = g.useDoor; g.useDoor = function (d) { if (d && d.imp) return g.clearWay(d); if (d && d.found && d.state === 'closed' && d.was) { g.openDoor(d); g.log('The door was only pulled to.', '#d8d0b8'); return true; } return ud0.apply(g, arguments); };
  // a swing at a door
  var sm0 = g.smash; g.smash = function (reach) { var p = g.p, F = g.F, W = D.WAYS, best = null, bd = (reach || 1.2) + 0.8, k; for (k in F.doors) { var d = F.doors[k]; if (!d.found || d.state === 'open') continue; var c = { x: d.x + 0.5, y: d.y + 0.5 }, dd = g.dist(c, p), da = Math.abs(((g.angTo(p, c) - p.ang + 9.4248) % 6.2832) - 3.1416); if (dd < bd && da < 1.0) { bd = dd; best = d; } }
    if (best) { var wd = g.weaponDef ? g.weaponDef() : { dmg: [1, 3], dt: 'blunt' }; if (wd.ranged) return sm0.apply(g, arguments);
      if (best.bars && !best.imp) { if (!(p.barsT > g.run.time - 4)) { p.barsT = g.run.time; g.log('Iron bars. Your blow rings off them and tells everyone where you are.', '#ff9060'); } g.noise(8); return; }
      if (best.imp === 'rubble') { if (!(p.barsT > g.run.time - 4)) { p.barsT = g.run.time; g.log('Hitting fallen stone does nothing. It has to be moved (E).', '#a8a0b0'); } return; }
      if (best.hp === undefined) best.hp = W.doorHp[0] + (F.tier || 0) * W.doorHp[1]; var dm = (wd.dmg[0] + g.rng() * (wd.dmg[1] - wd.dmg[0])) * (wd.dt === 'blunt' ? W.blunt : 1); best.hp -= dm; if (best.link) best.link.forEach(function (ix) { if (F.doors[ix]) F.doors[ix].hp = best.hp; }); g.noise(9); A.sfx('hit'); g.burst(best.x + 0.5, best.y + 0.5, '#a07840', 6);
      if (best.hp <= 0) { if (best.imp) wayOpen(best, 'The barricade comes down in pieces.'); else { best.state = 'open'; best.broken = 1; g.log('The door gives way and hangs off one hinge.', '#ffd060'); A.sfx('boom'); g.look(); if (g.rng() < 0.5) g.dropAt(g.mkItem('wood', {}), best.x + 0.5, best.y + 0.5); } }
      else if (!(best.saidT > g.run.time - 3)) { best.saidT = g.run.time; g.log(best.imp ? 'The barricade shudders.' : 'The door shudders. Wood will give, in time; the noise carries.', '#d8d0b8'); } return; }
    return sm0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
