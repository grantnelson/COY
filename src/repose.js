/* Crimes of Yore: repose (v0.19). Sitting and sleeping.

   SIT (E beside a chair, bench, stool, pew or throne; or R beside one). Time flows while you are seated, four times as fast as waiting, and you
   mend a little. You stand the moment you move, or the moment something has seen you.
   SLEEP (E beside a bed, a bedroll or straw; Shift+R to lie down on the bare floor). Time flows eight times as fast and you mend properly:
   fastest in a bed, slowest on stone. But you are asleep. Every second there is a chance that something finds you, and it is higher the
   deeper you are, the darker the place, and the more noise there has been. If it happens you wake with them already round you, and for
   a breath you cannot act.
   Hunger and thirst keep running the whole time: a long sleep costs a meal. You cannot fall asleep starving or parched, and either will wake you.
   Everything here lives on the hero (p.sit, p.slp), so Save and Quit keeps it: quit asleep, and you load asleep. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, UI = COY.ui, fl = Math.floor, cos = Math.cos, sin = Math.sin;
  D.REPOSE = { sitRate: 0.005, sitSpeed: 4, sleepSpeed: 8, rate: { bed: 0.034, roll: 0.026, straw: 0.024, floor: 0.016 }, base: 0.0035, depth: 2.2, dark: 0.7, awake: 0.25, noise: 0.5, lair: 0.4, quiet: 0.3, hungry: 60, thirsty: 80, groggy: 1.6, near: 3.2, see: 14, minSleep: 6,
    seats: /^(chair|stool|bench|pew|throne|stonebench|tierbench|kneeler|strapchair|divan|lotuscouch|cushion|crate|barrel|cask|footlocker|sacks|woodstack|block|headblock|strongbox|linenbasket|contraband|ropecoil|silkbed|bed|fourposter|bearskin|rug\d?)$/,
    bedName: { divan: 'the divan', lotuscouch: 'the couch', bearskin: 'the bearskin', sacks: 'the sacks', kennelstraw: 'the kennel straw', fourposter: 'the great bed', silkbed: 'the silk bed' },
    beds: { bed: 'bed', fourposter: 'bed', silkbed: 'bed', bedroll: 'roll', divan: 'roll', lotuscouch: 'roll', bearskin: 'roll', strawpile: 'straw', kennelstraw: 'straw', sacks: 'straw' } };   /* v0.20: anything you could rest on, you can. What is also a container is sat on with R, since E looks inside. */
  var RP = D.REPOSE, KIND = { bed: 'the bed', roll: 'the bedroll', straw: 'the straw', floor: 'the bare floor' };
  function threat(r) { var p = g.p; return g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.hostile(e) && g.dist(e, p) < (r || RP.see); }); }
  function near(re, rad) { var p = g.p, F = g.F, best = null, bd = rad || 1.7; F.props.forEach(function (q) { if (q.broken) return; var ok = typeof re === 'function' ? re(q.id) : re.test(q.id); if (!ok) return; var d = g.dist(q, p); if (d < bd) { bd = d; best = q; } }); return best; }
  /* looked up many times a frame (the E line, the hints), so the answer is kept until the hero has moved or the floor has changed */
  var memo = { k: '' }; function restables() { var p = g.p, F = g.F, last = F.props[F.props.length - 1], k = F.id + '|' + F.props.length + '|' + (last ? last.id + last.x : '') + '|' + Math.round(p.x * 5) + '|' + Math.round(p.y * 5) + '|' + (g.run ? fl(g.run.time * 2) : 0); if (memo.k !== k || memo.F !== F || (memo.seat && F.props.indexOf(memo.seat) < 0) || (memo.bed && F.props.indexOf(memo.bed) < 0)) { memo.F = F; memo.k = k; memo.seat = near(RP.seats); memo.bed = near(function (id) { return !!RP.beds[id]; }); if (memo.seat && memo.seat.broken) memo.seat = null; } return memo; }
  g.seatNear = function () { return restables().seat; }; g.bedNear = function () { return restables().bed; };

  // ------------------------------------------------------------------ how likely is it that something finds you
  var nz0 = g.noise; g.noise = function (r) { if (g.run && r >= 5) g.run.noiseT = g.run.time; return nz0.apply(g, arguments); };
  g.sleepRisk = function () { var p = g.p, F = g.F, ix = D.mainIndex ? D.mainIndex(F.id) : undefined, depth = ix === undefined ? 0.5 : ix / 115, dark = g.darkness ? g.darkness() : 0.5;
    if (F.lights.some(function (l) { return !l.out && Math.abs(l.x - p.x) < 5 && Math.abs(l.y - p.y) < 5; })) dark *= 0.3;
    var hostile = g.foes.filter(function (e) { return !e.dead && !e.tame && g.hostile(e); }), awake = Math.min(6, hostile.filter(function (e) { return !e.st.sleep && g.dist(e, p) < 30; }).length), quiet = !hostile.some(function (e) { return g.dist(e, p) < 60; });
    var noise = g.run.noiseT !== undefined && g.run.time - g.run.noiseT < 40 ? 1 : 0, lair = (F.lairs || []).some(function (l) { return !(l.prop && l.prop.broken); }) ? 1 : 0;
    return RP.base * (0.6 + RP.depth * depth) * (1 + RP.dark * dark) * (1 + RP.awake * awake + RP.noise * noise + RP.lair * lair) * (quiet ? RP.quiet : 1); };
  g.sleepRiskWord = function (r) { r = (r === undefined ? g.sleepRisk() : r) * 45; return r < 0.12 ? 'quiet' : r < 0.35 ? 'uneasy' : 'dangerous'; };

  // ------------------------------------------------------------------ sitting
  g.sit = function (pr) { var p = g.p; pr = pr || g.seatNear(); if (!pr) return false; if (threat()) { g.log('You cannot sit down with enemies upon you.', '#ff9060'); return false; } if (p.mount) { g.log('You are already sitting, on something that breathes.'); return false; }
    p.sit = { x: pr.x, y: pr.y, id: pr.id, t: 0, f: 0 }; p.slp = null; p.path = null; p.tgt = null; g.restT = 0; p.ang = g.angTo(pr, p);
    g.log(pr.id === 'strapchair' ? 'You sit in the chair with the straps. You do not do them up. Time passes. (Move to stand.)' : pr.id === 'throne' ? 'You sit where you were never meant to. Time passes. (Move to stand.)' : 'You sit. Time passes, and you mend a little. (Move to stand.)', '#a0d0ff'); return true; };
  g.stand = function (why) { var p = g.p; if (!p.sit && !p.slp) return false; var was = p.slp; p.sit = null; p.slp = null; if (why) g.log(why, was && /found|coming|hurt/i.test(why) ? '#ff9060' : '#a0d0ff'); return true; };

  // ------------------------------------------------------------------ sleeping
  g.startSleep = function (pr) { var p = g.p; pr = pr || g.bedNear(); if (threat()) { g.log('You cannot sleep with enemies upon you.', '#ff9060'); return false; } if (p.mount) { g.log('Get down first.'); return false; }
    if (p.nut < RP.hungry) { g.log('You are too hungry to sleep. Your stomach would wake you before anything else did.', '#ff9060'); return false; } if (p.water !== undefined && p.water < RP.thirsty) { g.log('You are too parched to sleep.', '#ff9060'); return false; }
    if (p.hp >= p.d.maxHp && p.fp >= p.d.maxFp && !(p.st && p.st.sick)) { g.log('You are not tired, and this is no place to lie down for pleasure.'); return false; }   /* v0.27: the sick may lie down to sweat out a fever */
    var kind = pr ? RP.beds[pr.id] : 'floor', risk = g.sleepRisk(), word = g.sleepRiskWord(risk), on = (pr && RP.bedName[pr.id]) || KIND[kind];
    p.slp = { kind: kind, name: on, x: pr ? pr.x : p.x, y: pr ? pr.y : p.y, t: 0, f: 0, hp: p.hp }; p.sit = null; p.path = null; p.tgt = null; g.restT = 0;
    g.log('You lie down on ' + on + ' and shut your eyes. ' + (word === 'quiet' ? 'It is quiet here.' : word === 'uneasy' ? 'You can hear things moving, a long way off.' : 'This is a bad place to sleep, and you know it.') + ' (Any key to wake.)', word === 'dangerous' ? '#ff9060' : '#a0d0ff'); return true; };
  /* something found you. Those nearest come to where you lie; if the floor is empty, something crawls out of the dark. You wake with them round you. */
  g.ambush = function () { var p = g.p, F = g.F, ix = D.mainIndex ? D.mainIndex(F.id) : undefined, depth = ix === undefined ? 0.5 : ix / 115, n = 1 + (g.rng() < 0.35 + depth * 0.6 ? 1 : 0) + (g.rng() < depth * 0.7 ? 1 : 0), spots = [], t, a0 = g.rng() * 6.28;
    for (t = 0; t < 48 && spots.length < n; t++) { var a = a0 + (t % n) * 6.2832 / n + fl(t / n) * 0.5, r = 1.7 + fl(t / n) * 0.35, x = p.x + cos(a) * r, y = p.y + sin(a) * r; if (F.free(x, y, 0.32) && F.los(x, y, p.x, p.y) && !spots.some(function (s) { return Math.abs(s.x - x) < 0.7 && Math.abs(s.y - y) < 0.7; })) spots.push({ x: x, y: y }); }
    var pool = g.foes.filter(function (e) { return !e.dead && !e.tame && g.hostile(e) && !e.lair && !e.def.boss && e.def.spd > 0 && g.dist(e, p) < 45; }).sort(function (a2, b2) { return g.dist(a2, p) - g.dist(b2, p); }), who = [];
    spots.forEach(function (s) { var e = pool.shift(); if (!e) { var list = F.def.foes, id = list[fl(g.rng() * list.length)][0]; e = g.spawnFoe(id, s.x, s.y, {}); e.crawled = 1; } e.x = s.x; e.y = s.y; e.st = {}; e.aware = 2; e.lull = 0; e.talk = e.brawl = null; e.snore = e.gnaw = 0; e.ang = g.angTo(e, p); e.cd = Math.min(e.cd || 0, 0.3); who.push(e); });
    p.slp = null; p.sit = null; if (!who.length) { g.log('You start awake. Something was here. It has gone.', '#ff9060'); return who; }
    g.status(p, 'stun', RP.groggy); g.shake(5); A.sfx('hurt'); g.run.ambushes = (g.run.ambushes || 0) + 1;
    g.log(who.length > 1 ? 'You wake with them already round you: ' + who.length + ' of them. They found you asleep.' : 'You wake to ' + (g.an ? g.an('a ' + who[0].n) : 'a ' + who[0].n) + ' standing over you. It found you asleep.', '#ff5040'); return who; };

  // ------------------------------------------------------------------ time
  var sim0 = g.sim; g.sim = function (dt) { var p = g.p, r = sim0.apply(g, arguments); if (!p || g.run.over || !(dt > 0)) return r; var s = p.sit, z = p.slp, d = p.d, fed = p.nut > 50 ? 1 : 0.2;
    if (s) { s.t += dt; p.hp = Math.min(d.maxHp, p.hp + d.maxHp * RP.sitRate * dt * fed); p.fp = Math.min(d.maxFp, p.fp + d.maxFp * RP.sitRate * dt); if (threat()) g.stand('Something is coming. You are on your feet.'); }
    else if (z) { z.t += dt; if (p.nut < RP.hungry * 0.6) { g.stand('Hunger wakes you.'); return r; } if (p.water !== undefined && p.water < RP.thirsty * 0.6) { g.stand('Thirst wakes you.'); return r; } if (p.hp < z.hp - 0.5) { g.stand('You are hurt awake.'); g.status(p, 'stun', RP.groggy * 0.5); return r; } var air = g.airs ? g.airs.rest() : 1; p.hp = Math.min(d.maxHp, p.hp + d.maxHp * RP.rate[z.kind] * dt * fed * air); p.fp = Math.min(d.maxFp, p.fp + d.maxFp * RP.rate[z.kind] * dt * air); z.hp = p.hp;
      if (threat()) { var close = threat(RP.near); g.stand(close ? 'Something found you asleep.' : 'Something is coming. You scramble up.'); if (close) g.status(p, 'stun', RP.groggy * 0.6); }
      else if (p.nut < RP.hungry * 0.6) g.stand('Hunger wakes you.'); else if (p.water !== undefined && p.water < RP.thirsty * 0.6) g.stand('Thirst wakes you.');
      else if (g.rng() < g.sleepRisk() * dt) g.ambush();
      else if (z.t >= RP.minSleep && p.hp >= d.maxHp && p.fp >= d.maxFp && !(p.st.sick && z.t < (D.SICK ? D.SICK.sleep : 60))) { g.run.sleeps = (g.run.sleeps || 0) + 1; g.stand(p.st.sick ? 'You wake, still fevered.' : 'You wake. Nothing found you. This time.'); } }
    return r; };
  var up0 = g.update; g.update = function (dt) { var p = g.p, st = p && (p.sit || p.slp);
    if (st && !g.overlay && !g.dialog) { st.f = (st.f || 0) + 1; var P = COY.pressed, any = false, k; for (k in P) if (P[k]) any = true; if (st.f > 3 && (any || g.moveV || (UI && UI.clicked) || p.path || p.act)) g.stand(p.slp ? 'You open your eyes.' : 'You get up.'); }
    return up0.apply(g, arguments); };
  var rs0 = g.startRest; g.startRest = function () { var p = g.p; if (p.sit || p.slp) return false; if (COY.keys.shift) return g.startSleep(); var s = g.seatNear(); if (s) return g.sit(s); return rs0.apply(g, arguments); };
  var hurt0 = g.hurt; g.hurt = function (dmg, src, kind) { var p = g.p; if (p && p.sit) g.stand(kind === 'dot' || /cold|froz|thirst|hunger|venom|chok|burn/i.test(String(src || '')) ? 'You cannot sit still through this.' : 'You are knocked out of your seat.'); return hurt0.apply(g, arguments); };   /* v0.23: the cold does not knock you off a chair */
  var ef0 = g.enterFloor; g.enterFloor = function () { if (g.p) { g.p.sit = null; g.p.slp = null; } return ef0.apply(g, arguments); };

  // ------------------------------------------------------------------ E lines and what you see
  var hooked = false;
  function install() {
    var cx0 = g.context; g.context = function () { var out = cx0.apply(g, arguments), p = g.p; if (p.sit || p.slp) return [['Move', p.slp ? 'wake up' : 'stand up']];
      var b = g.bedNear(), s = g.seatNear(), e = out.filter(function (l) { return l[0] === 'E' && !l.ally; })[0], tbl = s && g.tableBy ? g.tableBy(s) : null, l = null;
      if (s && tbl && (!e || (e.thing && e.thing.pr === tbl))) { l = ['E', 'Sit at the ' + (D.THINGS.names[tbl.id] || 'table')]; l.seat = s; out = out.filter(function (q) { return q !== e && !q.ally; }); out.unshift(l); e = l; }   /* a chair at a table: sitting shows you the table */
      else if (!e) { if (b) { l = ['E', 'Sleep (' + g.sleepRiskWord() + ')']; l.bed = b; } else if (s) { l = ['E', s.id === 'cushion' || /^rug|bearskin/.test(s.id) ? 'Sit down on it' : 'Sit']; l.seat = s; } if (l) { out = out.filter(function (q) { return !q.ally; }); out.unshift(l); e = l; } }
      if (s && !(e && e.seat)) out.push(['R', 'Sit']); if (b && !(e && e.bed)) out.push(['Shift+R', 'Sleep here (' + g.sleepRiskWord() + ')']);   /* E is taken by something else: the other keys still rest you */
      return out; };
    var int0 = g.interact; g.interact = function () { var p = g.p; if (p.sit || p.slp) return false; var l = g.context().filter(function (q) { return q[0] === 'E' && (q.bed || q.seat); })[0]; if (l) return l.bed ? g.startSleep(l.bed) : g.sit(l.seat); return int0.apply(g, arguments); };
    var kt0 = g.keysTop; g.keysTop = function () { var p = g.p, P = COY.pressed, k, any = false; if (p && p.slp && !g.run.over && (p.slp.f || 0) > 3) { for (k in P) if (P[k]) any = true; if (any) { for (k in P) P[k] = false; g.stand('You open your eyes.'); return; } }   /* asleep, a key only wakes you: it does not also open your pack */ return kt0.apply(g, arguments); };
    var dr0 = g.draw; g.draw = function (ctx) { var p = g.p, st = p && (p.sit || p.slp); if (!st || g.run.over) return dr0.apply(g, arguments);
      var x0 = p.x, y0 = p.y, k = st.kind === 'floor' ? 0 : 0.55, r; p.x = x0 + (st.x - x0) * k; p.y = y0 + (st.y - y0) * k;   /* the crouch is drawn by render.js; the hero is not sneaking */
      try { r = dr0.apply(g, arguments); } finally { p.x = x0; p.y = y0; }
      if (ctx && ctx.fillRect && !g.overlay) { ctx.save(); if (p.slp) { ctx.fillStyle = 'rgba(2,2,10,0.62)'; ctx.fillRect(0, 24, 960, (g.HUD_Y || 440) - 24); } ctx.font = '700 15px ' + (COY.gfx && COY.gfx.FACE ? COY.gfx.FACE.text : 'Georgia, serif'); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText(p.slp ? 'Asleep on ' + (p.slp.name || KIND[p.slp.kind]) + '. Any key to wake.' : 'Seated. Time is passing. Move to stand.', 481, (g.HUD_Y || 448) - 34 + 1); ctx.fillStyle = p.slp ? '#a8b8e0' : '#c8c0a8'; ctx.fillText(p.slp ? 'Asleep on ' + (p.slp.name || KIND[p.slp.kind]) + '. Any key to wake.' : 'Seated. Time is passing. Move to stand.', 480, (g.HUD_Y || 448) - 34); if (p.slp) { ctx.font = '700 20px ' + (COY.gfx && COY.gfx.FACE ? COY.gfx.FACE.text : 'Georgia, serif'); ctx.fillText(['z', 'z z', 'z z z'][fl(st.t * 0.25) % 3], 480, (g.HUD_Y || 448) - 58); }   /* v0.22: clear of the message log, which it used to be written across */ ctx.restore(); }
      return r; }; }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
})(typeof window !== 'undefined' ? window : globalThis);
