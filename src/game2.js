/* CRIMES OF YORE — game2.js: exploring. Time and input, free movement over each floor, ladders and hidden ways,
   doors and locks, traps, searching, praying, fishing, spells, hunger, climate (weather / temperature / wind),
   and Chaotic Randomness. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, A = COY.audio, UI = COY.ui, g = COY.game, clamp = COY.clamp;

  // ------------------------------------------------------------------ floors
  g.depth = function () { return D.depthOf(g.F.id); };
  g.enterFloor = function (fid, from, came, land) {
    var run = g.run, p = g.p, W = run.world, old = g.F, F = W.get(fid), first = !F.inited, po, s, t; F.inited = true;
    if (old) old.left = g.allies.filter(function (a) { return !a.dead && (came || []).indexOf(a) < 0; });
    g.F = g.area = F; if (!F.tex) COY.buildTex(F);
    F.gold = F.gold || []; g.foes = F.foesLive = F.foesLive || []; g.npcs = F.npcsLive = F.npcsLive || [];
    g.allies = (came || []).concat(F.left || []); F.left = [];
    g.projs = []; g.zones = []; g.fx = []; g.parts = []; g.texts = []; p.tgt = null; p.path = null; p.act = null; g.fieldT = 0;
    if (first) {
      var cutAcc = (COY.hashStr(String(F.id)) % 2) * 0.5; F.items = F.items.filter(function (q) { if (q.shop || q.ev || q.keep || q.it) return true; var kd = q.roll && q.roll.charAt(0) === '=' && D.ITEMS[q.roll.substr(1)]; if (kd && kd.cls === 'key') return true; cutAcc += D.LOOT.cut; if (cutAcc >= 1) { cutAcc -= 1; return true; } return false; });   /* v0.13.4: half of what lay about is gone */
      F.items = F.items.map(function (q) { if (q.it) return q; var it = q.roll && q.roll.charAt(0) === '=' ? g.mkItem(q.roll.substr(1)) : g.randItem(q.roll); if (q.shop) it.shop = true; return { it: it, x: q.x, y: q.y }; });
      F.spawn.foes.forEach(function (q) { g.spawnFoe(q.id, q.x, q.y, { asleep: q.asleep, carries: q.carries, isBoss: q.boss }); });
      F.spawn.npcs.forEach(function (q) { g.addNpc(q.id, q.x, q.y, q); });
      run.ach.imprisoned += F.prisoners; run.floorsSeen = (run.floorsSeen || 0) + 1;
      if (g.flag('spy')) F.portals.forEach(function (o) { if (o.lock !== 'secret') o.spied = true; });
    }
    po = from && F.portalTo(from); s = land ? F.randSpot(g.rng, 6) : po ? { x: po.x, y: po.y } : (F.heroStart || F.start);
    if (po) { po.open = true; po.found = true; }
    p.x = s.x; p.y = s.y; for (t = 0; t < 40 && (!F.free(p.x, p.y, 0.3) || F.portals.some(function (q) { return g.dist(p, q) < 0.9; })); t++) { p.x = s.x + (g.rng() - 0.5) * (2 + t * 0.1); p.y = s.y + (g.rng() - 0.5) * (2 + t * 0.1); }
    if (!F.free(p.x, p.y, 0.3)) { p.x = F.start.x; p.y = F.start.y; }
    g.allies.forEach(function (a) { a.x = p.x; a.y = p.y; g.move(a, (g.rng() - 0.5) * 1.6, (g.rng() - 0.5) * 1.6, 0.28); });
    g.cam = { x: p.x, y: p.y }; g.look(); g.banner = 4; g.mistSeed = Math.random() * 100;
    var act = D.ACTS.filter(function (a) { return a.id === F.def.act; })[0], nf = D.floorsOf(F.area), dp = g.depth();
    g.log(act.n + ': ' + F.def.n + (nf > 1 ? ', level ' + (F.idx + 1) + ' of ' + nf : '') + (dp > 0 ? '.  ' + dp + ' floors below the surface.' : '.'), '#ffd060');
    if (F.bones && first) g.log('You feel the presence of one who came before.', '#c090ff');
    if (dp === 0 && !run.surfaced && F.def.out) { run.surfaced = true; g.log('Sky. After a hundred floors of stone: sky.', '#a0d0ff'); }
  };
  g.addNpc = function (id, x, y, o) { var n = { id: id, def: D.NPC[id], n: D.NPC[id].n, x: x, y: y, r: 0.3, ang: g.rng() * 6.2832, st: {}, anim: g.rng(), model: COY.r3.model('human', D.NPC[id].P), chained: o && o.chained, fixed: o && o.fixed }; g.npcs.push(n); return n; };

  g.weather = function () { var c = g.run.clim, d = g.area.def, w = d.out ? c.out : c.inn; if (d.out) { if (d.snow) { if (w === 'rain') w = 'snow'; if (w === 'storm') w = 'blizzard'; } else if ((w === 'snow' || w === 'blizzard') && g.temp(true) > 2) w = 'rain'; if (w === 'radstorm' && d.act !== 'bazaar' && d.act !== 'barracks') w = 'fog'; } else if (w === 'spores' && d.act !== 'cavern') w = 'still'; else if (w === 'fumes' && d.style !== 'lab' && d.style !== 'jail') w = 'drip'; return w; };
  g.night = function () { return g.area.def.out ? clamp(0.5 + Math.cos(g.run.clim.time * 6.2832) * 0.9, 0, 1) : 0; };
  g.temp = function (raw) { var d = g.area.def, f = COY.hash2(d.idx, 7, COY.hashStr(g.run.seed)) * 0.5 + (1 - g.night()) * 0.5, t = d.temp[0] + (d.temp[1] - d.temp[0]) * f; if (raw) return t; var w = D.WEATHER[g.weather()]; return t - (w.cold || 0) + (w.hot || 0); };
  g.darkness = function () { var d = g.area.def; return d.out ? Math.max(d.dark * 0.45, g.night() * 0.66) : d.dark; };
  g.sightR = function () {
    var p = g.p, dark = g.darkness(), w = D.WEATHER[g.weather()], lr = Math.max(p.d.light * 1.25, 6 + (g.attr('acu') >= 7 ? 1 : 0)), r = 16 + (lr - 16) * clamp(dark * 0.9, 0, 1) + (g.area.def.out ? w.vis : 0);
    if (p.st.blind) r = 1.2; return clamp(r, 1.2, 18);
  };
  // ------------------------------------------------------------------ the frame: decide whether time moves
  g.update = function (dt) {
    var run = g.run, p = g.p, i;
    for (i = 0; i < g.msgs.length; i++) g.msgs[i].t -= dt;
    if (g.speech) { g.speech.t -= dt; if (g.speech.t <= 0) g.speech = null; }
    for (i = g.texts.length - 1; i >= 0; i--) { g.texts[i].t -= dt; g.texts[i].z += dt * 1.1; if (g.texts[i].t <= 0) g.texts.splice(i, 1); }
    for (i = g.fx.length - 1; i >= 0; i--) { g.fx[i].t -= dt; if (g.fx[i].t <= 0) g.fx.splice(i, 1); }
    if (g.shk > 0) g.shk = Math.max(0, g.shk - dt * 30); if (g.flash > 0) g.flash -= dt; if (g.banner > 0) g.banner -= dt;
    if (run.over) { g.deathT -= dt; g.tickParts(dt * 0.5); if (g.deathT <= 0) COY.setState(run.won ? 'victory' : 'dead'); return; }
    if (g.pending > 0 && !g.choices) { g.choices = g.rng.shuffle(D.ATTRS.slice()).slice(0, 3); }
    if (g.overlay || g.dialog || g.shop || g.choices) { g.running = false; g.follow(dt); return; }
    g.input();
    var helpless = p.st.sleep || p.st.held || p.st.stun;
    g.running = !!(p.act || p.path || g.moveV || g.waiting || helpless || g.restT > 0 || p.sit || p.slp || g.projs.some(function (b) { return b.side === 'p'; }));   /* v0.25: what he has thrown or loosed finishes its flight: it does not hang in the air until he next moves */
    if (g.running) { g.sim(dt); if (g.restT > 0 && !p.act) { g.sim(dt); g.sim(dt); g.sim(dt); } var more = p.slp ? D.REPOSE.sleepSpeed - 1 : p.sit ? D.REPOSE.sitSpeed - 1 : 0; while (more-- > 0 && (p.sit || p.slp) && !g.run.over) g.sim(dt);   /* v0.19: seated, time runs four times as fast; asleep, eight */ }
    g.follow(dt);
  };
  g.sim = function (dt) {
    var run = g.run, p = g.p; run.time += dt;
    g.heroTick(dt); if (run.over) return;
    g.updateFoes(dt); g.updateAllies(dt); g.updateProjs(dt); g.tickParts(dt);
    g.climate(dt); g.ambience(dt);
    g.chaosT -= dt; if (g.chaosT <= 0) { g.chaosT = 55 + g.rng() * 90; g.chaos(); }
    g.foes = g.area.foesLive = g.foes.filter(function (e) { return !e.dead; }); g.allies = g.allies.filter(function (e) { return !e.dead; }); g.npcs = g.area.npcsLive = g.npcs.filter(function (e) { return !e.dead; });
    g.look();
  };
  g.look = function () { var p = g.p, r = g.sightR(); g.F.reveal(p.x, p.y, r); g.visR = r; };
  g.canSee = function (e) { if (g.wearing('a_esp') && e.def && e.hp && g.dist(e, g.p) < 20) return true; return g.F.sees(e.x, e.y); };
  // screen <-> world. The camera is a fixed 2:1 isometric; zoom is in logical pixels per sprite pixel.
  g.zoom = 0.5; g.VIEW_Y = 232; g.HUD_Y = 448;
  COY.w2s = g.w2s = function (x, y) { var c = g.cam, z = g.zoom; return [COY.W / 2 + ((x - c.x) - (y - c.y)) * 32 * z, g.VIEW_Y + ((x - c.x) + (y - c.y)) * 16 * z]; };
  g.s2w = function (mx, my) { var c = g.cam, z = g.zoom, a = (mx - COY.W / 2) / (32 * z), b = (my - g.VIEW_Y) / (16 * z); return { x: c.x + (a + b) / 2, y: c.y + (b - a) / 2 }; };
  g.follow = function (dt) { var p = g.p, k = 1 - Math.exp(-dt * 9); g.cam.x += (p.x - g.cam.x) * k; g.cam.y += (p.y - g.cam.y) * k; if (COY.wheel) { g.zoom = clamp(g.zoom * (COY.wheel < 0 ? 1.1 : 0.9), 0.3, 1.1); COY.wheel = 0; } };
  g.tickParts = function (dt) { for (var i = g.parts.length - 1; i >= 0; i--) { var q = g.parts[i]; q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 9 * dt; if (q.z < 0) { q.z = 0; q.vx *= 0.3; q.vy *= 0.3; q.vz = 0; } if (q.t <= 0) g.parts.splice(i, 1); } };
  g.say = function (s) { var p = g.p; s = s || COY.heroLine(g); g.speech = { s: s, t: 3.2 + s.length * 0.04 }; A.speak(s, p.neg); g.spoke = (g.spoke || 0) + 1; return s; };

  // ------------------------------------------------------------------ input -> intent
  g.input = function () {
    var p = g.p, K = COY.keys, P = COY.pressed, i;
    g.moveV = null; g.waiting = false;
    if (p.act) return;
    if (p.st.sleep || p.st.stun) return;
    var u = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0), v = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0);
    if (u || v) { var dx = u + v, dy = v - u, l = Math.sqrt(dx * dx + dy * dy); if (p.st.confuse && g.rng() < 0.3) { dx = -dx; dy = -dy; } g.moveV = { x: dx / l, y: dy / l }; p.path = null; p.tgt = null; }
    p.sneak = !!K.shift && !p.mount;
    if (K.z || K['.']) g.waiting = true;
    if (P[' ']) { p.tgt = null; p.path = null; g.attack(); }   /* the keyboard takes over from a clicked target: you strike where you face */
    if (P.e || P.enter) g.interact();
    if (P.g || P[',']) g.pickup();
    if (P.n) g.act('search', 1.0, function () { var n = g.searchAround(3.5 + g.attr('acu') * 0.2, false, 1); g.log(n ? '' : 'You search. You find nothing.'); });
    if (P.p) g.pray(false);
    if (P.v) g.toggleMount();
    if (P.t) g.cycleImbue();
    if (P.q) g.say();
    if (P.r) g.startRest();
    if (P.f) { var th = p.inv.filter(function (it) { return D.ITEMS[it.k].thrown && !g.slotOf(it) || it.k === 'oil'; })[0]; if (th) { g.autoAim(9); g.throwItem(th); } else g.log('You have nothing ready to throw.'); }
    for (i = 0; i < 9; i++) if (P[String(i + 1)]) { if (!g.autoAim(9) && g.mouseMoved) { var m = g.s2w(UI.mx, UI.my); p.ang = g.angTo(p, m); } g.cast(i); }
    // mouse: click the ground to walk, a foe to fight it, a thing to use it, yourself to hear yourself
    var inWorld = UI.my > 24 && UI.my < g.HUD_Y;
    if (UI.rclicked && inWorld) { UI.rclicked = false; var w = g.s2w(UI.mx, UI.my); p.ang = g.angTo(p, w); p.tgt = null; g.attack(); }
    else if (UI.clicked && inWorld) { UI.clicked = false; g.held = 0; var t = g.pick(UI.mx, UI.my); if (t) g.clickWorld(t); }
    else if (UI.down && inWorld && !p.tgt && !u && !v && p.path && !p.path.then) { g.held = (g.held || 0) + COY.dt; if (g.held > 0.18) { g.held = 0.1; var h = g.s2w(UI.mx, UI.my); g.goTo(h.x, h.y); } }
    if (p.tgt) g.pursue();
  };
  g.clickWorld = function (t) {
    var p = g.p;
    if (t.self) { g.say(); return; }
    if (t.foe) { p.tgt = t.foe; p.path = null; return; }
    p.tgt = null;
    g.goTo(t.x, t.y, t.npc || t.obj || t.item || t.door ? function () { if (t.door) g.useDoor(t.door); else if (t.item && !t.npc && !t.obj) g.pickup(); else g.interact(); } : null, t.npc || t.obj || t.door ? 1.15 : 0.3);
  };
  g.pursue = function () { // a clicked foe: close in and keep swinging
    var p = g.p, e = p.tgt, wd = g.weaponDef(); if (!e || e.dead || (!g.canSee(e) && g.dist(e, p) > 3)) { p.tgt = null; return; }
    var d = g.dist(e, p), reach = wd.ranged && g.findItem(wd.ranged) ? 9 : (wd.reach || 1.1) + g.skill('reach') * 0.08 + (e.def.big ? 0.8 : 0);
    if (d <= reach && g.F.los(p.x, p.y, e.x, e.y)) { p.path = null; p.ang = g.angTo(p, e); g.attack(); if (!UI.down && !g.hostile(e)) p.tgt = null; }
    else if (!p.path || g.dist(p.path, e) > 1) g.goTo(e.x, e.y, null, reach * 0.8);
  };
  g.goTo = function (x, y, then, stop) {
    var p = g.p, F = g.F, tx = Math.floor(x), ty = Math.floor(y), t;
    if (F.solid(tx, ty)) { var bd = 9, bx = -1, by = 0; for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) if (!F.solid(tx + i, ty + j) && F.seen[(ty + j) * F.n + tx + i]) { var d = Math.hypot(tx + i + 0.5 - p.x, ty + j + 0.5 - p.y) * 0.05 + Math.hypot(i + 0.5 - (x - tx), j + 0.5 - (y - ty)); if (d < bd) { bd = d; bx = tx + i; by = ty + j; } } if (bx < 0) return false; if (!then) { x = bx + 0.5; y = by + 0.5; } tx = bx; ty = by; }
    /* v0.17: a hero who would sink does not get walked through deep water by a click. The path goes round if there is any way round; only if there is none does it go through, and it says so. */
    var pass = function (d) { return !!d.imp; }, here = Math.floor(p.y) * F.n + Math.floor(p.x), dry = false;
    if (F.deep && g.canSwim && !g.canSwim() && !F.deep[ty * F.n + tx] && !F.deep[here]) { var held = [], q2; for (q2 = 0; q2 < F.deep.length; q2++) if (F.deep[q2] && !F.block[q2]) { F.block[q2] = 1; held.push(q2); } if (held.length) { F.bfs(tx, ty, F.field2, 0, pass); for (q2 = 0; q2 < held.length; q2++) F.block[held[q2]] = 0; dry = F.field2[here] >= 0; if (!dry && (!g.wetWay || g.run.time - g.wetWay > 6)) { g.wetWay = g.run.time; g.log('The only way there is through deep water, and you would sink.', '#ff9060'); } } }
    if (!dry) F.bfs(tx, ty, F.field2, 0, pass);   /* a blocked way can be cleared: the path runs up to it, and walking into it starts the work */
    t = F.field2[here]; if (t < 0) { if (!g.noWay || g.run.time - g.noWay > 2) { g.noWay = g.run.time; g.log('You see no way to get there.'); } return false; }
    p.path = { x: x, y: y, tx: tx, ty: ty, then: then, stop: stop === undefined ? 0.25 : stop, F: F, dry: dry }; return true;   /* dry: the way was laid round deep water, and no short cut may go through it */
  };

  g.heroTick = function (dt) {
    var p = g.p, d = p.d, n = p.neg, Ar = g.area, F = g.F, i;
    // statuses and the body
    var st = p.st, k, ch = false; for (k in st) { st[k].t -= dt; if (st[k].t <= 0) { delete st[k]; ch = true; if (k === 'sick') { g.die('Died of a festering sickness'); return; } if (k === 'strangle') { g.die('Strangled by a cursed amulet'); return; } } } if (ch) g.recalc();
    if (st.poison || st.burn || st.bleed || st.rad) { p.dot += dt; if (p.dot >= 1) { p.dot = 0; g.hurt((st.poison ? st.poison.v : 0) + (st.burn ? st.burn.v : 0) + (st.bleed ? st.bleed.v : 0) + (st.rad ? st.rad.v : 0), st.burn ? 'Burned to death' : st.bleed ? 'Bled to death' : st.rad ? 'Died of radiation' : 'Died of poison', 'dot'); if (g.run.over) return; } }
    if (g.wearing('a_strangle') && !st.strangle) { g.status(p, 'strangle', 14); g.log('The amulet tightens around your throat! Get it off, or pray!', '#ff3020'); }
    if (!g.wearing('a_strangle') && st.strangle) delete st.strangle;
    if (p.flashT > 0) p.flashT -= dt; if (p.hurtT > 0) p.hurtT -= dt; if (p.whet > 0) p.whet -= dt; p.prayT -= dt;
    // hunger
    var rate = 0.5 * (1.25 - g.attr('end') * 0.03) * (g.wearing('r_hunger') ? 2.5 : 1) * (g.wearing('r_regen') ? 1.4 : 1) * (g.temp() > 34 ? 1.3 : 1), was = p.nut; p.nut -= rate * dt;
    if (was >= 150 && p.nut < 150) g.log('You are hungry.', '#ffd060'); if (was >= 50 && p.nut < 50) { g.log('You are weak with hunger.', '#ff9060'); g.recalc(); }
    if (p.nut <= 0) { p.nut = 0; p.starve = (p.starve || 0) + dt; if (p.starve > 1) { p.starve = 0; g.hurt(1 + d.maxHp * 0.02, 'Starved to death', 'dot'); if (g.run.over) return; } }
    // regeneration
    if (p.nut > 50 && !st.poison && !st.sick && !st.bleed) p.hp = Math.min(d.maxHp, p.hp + (0.16 + g.attr('end') * 0.02 + (g.wearing('r_regen') ? 1 : 0) + (p.warm ? 0.3 : 0)) * (1 - n.cancer * 0.2) * dt);
    p.fp = Math.min(d.maxFp, p.fp + (0.45 + g.attr('div') * 0.11 + g.attr('int') * 0.03) * (D.FOCUS_REGEN || 1) * dt);
    // temperature
    var warmBy = false; for (i = 0; i < Ar.lights.length; i++) { var L = Ar.lights[i]; if (L.warm && g.dist(L, p) < 2.6) { warmBy = true; break; } } p.warm = warmBy;
    var eff = g.temp() + d.warm + (warmBy ? 18 : 0) + (eqLit(p) ? 4 : 0);
    if (eff < -2 && !g.flag('wildling') && !g.wearing('r_cold')) { p.cold = Math.min(1, p.cold + dt * (-eff) / 500); if (p.cold >= 1) { p.frost = (p.frost || 0) + dt; if (p.frost > 1) { p.frost = 0; g.hurt(1.5, 'Froze to death', 'dot'); if (g.run.over) return; } } } else p.cold = Math.max(0, p.cold - dt * (warmBy ? 0.2 : 0.03));
    // negative attributes that act over time
    if (n.heart && (g.moveV || p.act) && g.foes.some(function (e) { return e.aware >= 2 && g.dist(e, p) < 10; })) { p.exert += dt; if (p.exert > 70 - n.heart * 14) { p.exert = 0; g.status(p, 'stun', 2.5); g.log('Your heart seizes. You clutch your chest.', '#ff5030'); } } else p.exert = Math.max(0, p.exert - dt * 0.5);
    if (g.flag('addict')) { if (g.run.time - p.lastPotion > 600) { if (!st.shakes) { g.log('Your hands will not stop shaking. You need a potion. Any potion.', '#ff9060'); } st.shakes = { t: 5, v: 1 }; } }
    if (g.flag('plutonium')) { p.radT = (p.radT || 0) + dt; if (p.radT > 1) { p.radT = 0; g.foes.forEach(function (e) { if (!e.dead && !e.tame && g.dist(e, p) < 1.8 && e.aware >= 2) g.hit(e, 1 + Ar.tier * 0.1, 'dot', { dot: 1 }); }); } }
    if (F.def.style === 'lab' && F.inWater(p.x, p.y) && !p.st.levit && !g.wearing('hazard')) g.status(p, 'rad', 3, 1 + Ar.tier * 0.15);
    var off = p.eq.offhand; if (off && off.lit) { off.fuel -= dt; if (off.fuel <= 0) { g.log('Your ' + D.ITEMS[off.k].n + ' gutters and dies.', '#ff9060'); g.take(off); } }
    if (g.wearing('r_tele') && g.rng() < dt / 90) g.teleportHero();
    if (p.mount && p.mount.dead) p.mount = null;
    // an action in progress
    if (p.act) {
      var a = p.act; a.t += dt; p.anim = a.t / a.T;
      if (!a.done && a.t >= a.T * a.at) { a.done = true; a.fn(); if (g.run.over) return; }
      if (a.t >= a.T) { if (p.act === a) p.act = null; if (a.after) a.after(); }
      p.moving = false; return;
    }
    if (st.held || st.sleep || st.stun) { p.moving = false; return; }
    if (g.restT > 0) { g.restT -= dt; p.hp = Math.min(d.maxHp, p.hp + d.maxHp * (D.REST_RATE || 0.012) * dt * (p.nut > 50 ? 1 : 0.2)); p.fp = Math.min(d.maxFp, p.fp + d.maxFp * (D.REST_RATE || 0.012) * dt); p.nut -= dt * 0.5; var woke = g.moveV || g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.hostile(e) && g.dist(e, p) < 14; }); if (woke || (p.hp >= d.maxHp && p.fp >= d.maxFp) || g.restT <= 0) { g.restT = 0; g.log(woke && !g.moveV ? 'Something is coming. You scramble up.' : 'You rise.', woke && !g.moveV ? '#ff9060' : '#a0d0ff'); } }
    // walking: by key, or along a path
    var mv = g.moveV, path = p.path;
    if (!mv && path) {
      if (path.F !== F) { p.path = null; }
      else {
        var pd = Math.hypot(path.x - p.x, path.y - p.y);
        if (pd <= path.stop || (Math.floor(p.x) === path.tx && Math.floor(p.y) === path.ty && pd < Math.max(path.stop, 0.25))) { p.path = null; if (path.then) path.then(); p.moving = false; return; }
        if (Math.floor(p.x) === path.tx && Math.floor(p.y) === path.ty) mv = { x: (path.x - p.x) / pd, y: (path.y - p.y) / pd };
        /* v0.24.1: straight for it only if the whole line is clear at his own width (a table or a corner in the way is not seen through); otherwise the furthest point along the way that he can walk straight to */
        else { mv = pd < 7 && g.lineFree(p.x, p.y, path.x, path.y, 0, path.dry) ? { x: (path.x - p.x) / pd, y: (path.y - p.y) / pd } : g.steer(F.field2, p.x, p.y, path.dry) || F.descend(F.field2, p.x, p.y); if (!mv) { p.path = null; if (path.then && pd < 1.6) path.then(); } }
      }
    }
    p.moving = false;
    if (mv) g.walk(mv, dt);
  };
  function eqLit(p) { return p.eq.offhand && p.eq.offhand.lit; }

  /* v0.24.1: walking that does not catch on corners.
     lineFree: can a body his width walk the straight line? steer: follow the way down the distance field, but aim at the furthest tile on
     it that he can walk straight to, so that he rounds a corner in one line instead of from tile centre to tile centre; if not even the
     next tile can be walked straight to (he is pressed against a wall beside a corner), he first comes back to the middle of his own.
     sidestep: pushing at the edge of something, find the short step sideways that lets him past it. */
  var SX = [1, -1, 0, 0, 1, 1, -1, -1], SY = [0, 0, 1, -1, 1, -1, 1, -1], BODY = 0.3;
  g.lineFree = function (x0, y0, x1, y1, r, dry) { var F = g.F, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.2)), i; r = r || BODY + 0.01; dry = dry && F.deep; for (i = 1; i <= n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (!F.free(x, y, r)) return false; if (dry && (F.deep[Math.floor(y - 0.16) * F.n + Math.floor(x - 0.16)] || F.deep[Math.floor(y - 0.16) * F.n + Math.floor(x + 0.16)] || F.deep[Math.floor(y + 0.16) * F.n + Math.floor(x - 0.16)] || F.deep[Math.floor(y + 0.16) * F.n + Math.floor(x + 0.16)])) return false; } return true; };   /* with a margin: grazing the corner of a deep tile is being in it */
  g.steer = function (field, x, y, dry) { var F = g.F, n = F.n, cx = Math.floor(x), cy = Math.floor(y), ax = 0, ay = 0, got = false, k, d;
    if (cx < 0 || cy < 0 || cx >= n || cy >= n) return null;
    for (k = 0; k < 12; k++) { var here = field[cy * n + cx], best = -1, bd = here > 0 ? here : 32000; if (here === 0) break;
      for (d = 0; d < 8; d++) { var nx = cx + SX[d], ny = cy + SY[d]; if (F.solid(nx, ny)) continue; if (d > 3 && (F.solid(cx + SX[d], cy) || F.solid(cx, cy + SY[d]))) continue; var v = field[ny * n + nx]; if (v >= 0 && v < bd) { bd = v; best = d; } }
      if (best < 0) break; cx += SX[best]; cy += SY[best]; if (g.lineFree(x, y, cx + 0.5, cy + 0.5, 0, dry)) { ax = cx + 0.5; ay = cy + 0.5; got = true; } else break; }
    if (!got) { ax = Math.floor(x) + 0.5; ay = Math.floor(y) + 0.5; if (Math.hypot(ax - x, ay - y) < 0.04) return null; }
    var l = Math.hypot(ax - x, ay - y); return l < 1e-6 ? null : { x: (ax - x) / l, y: (ay - y) / l }; };
  function sidestep(p, F, alongX, sgn, pref) { var k, j; for (k = 0.05; k <= 0.5001; k += 0.05) for (j = 0; j < 2; j++) { var s = j ? -pref : pref, ox = alongX ? 0 : s * k, oy = alongX ? s * k : 0; if (!F.free(p.x + ox, p.y + oy, BODY) || !F.free(p.x + ox * 0.5, p.y + oy * 0.5, BODY)) continue; if (F.free(p.x + ox + (alongX ? sgn * 0.08 : 0), p.y + oy + (alongX ? 0 : sgn * 0.08), BODY)) return s * k; } return 0; }

  D.SHOVE = [1.0, 0.3];   /* v0.45: seconds of pushing at a companion before you squeeze past it; seconds it keeps stepping aside after the last push */
  g.walk = function (v, dt) {
    var p = g.p, d = p.d, F = g.F, w = D.WEATHER[g.weather()], sp = (p.mount ? p.mount.def.spd * 0.85 : d.speed) * (p.sneak ? 0.5 / (p.mount ? 1 : D.WALK_BOOST) : 1) * (p.st.haste ? 1 + p.st.haste.v : 1) * (p.st.slow ? 0.6 : 1) * (1 - 0.35 * p.cold) * (1 - (F.def.out ? (w.slow || 0) : 0)), i;
    if (F.inWater(p.x, p.y) && !p.st.levit) sp *= p.mount ? 0.8 : 0.55;
    p.ang = Math.atan2(v.y, v.x); var ox = p.x, oy = p.y, st = sp * dt, nx = p.x + v.x * st, ny = p.y + v.y * st;
    for (i = 0; i < g.foes.length && !g.ghost; i++) { var e = g.foes[i]; if (e.dead || e.tame || /forgotten/.test(e.def.tags) || (!g.hostile(e) && !e.st.sleep && !/neutral/.test(e.def.tags))) continue;   /* v0.17: the forgotten do not hold a corridor against you; you step past */ var rr = 0.34 + e.r, ex = nx - e.x, ey = ny - e.y; if (ex * ex + ey * ey < rr * rr && (ox - e.x) * (ox - e.x) + (oy - e.y) * (oy - e.y) >= ex * ex + ey * ey) { st = 0; break; } }
    /* v0.45: those who walk with you have bodies. Walk into one and you are stopped; it steps out of your way at its own pace (g.updateAllies). One that cannot get out of the way (a dead end, a doorway) is squeezed past after a moment: nobody is ever walled in by his own dog. */
    var held = null; if (st > 0 && !g.ghost) for (i = 0; i < g.allies.length; i++) { var al = g.allies[i]; if (al.dead || al === p.mount || /phantom|fly/.test((al.def && al.def.tags) || '')) continue; var ra = 0.26 + (al.r || 0.3) * 0.8, ax = nx - al.x, ay = ny - al.y, bxo = ox - al.x, byo = oy - al.y; if (ax * ax + ay * ay < ra * ra && bxo * bxo + byo * byo >= ax * ax + ay * ay) { var fresh = !(g.run.time - (al.pushAt || -9) < 0.3); al.pushT = (fresh ? 0 : al.pushT || 0) + dt; al.pushAt = g.run.time; al.aside = { x: v.x, y: v.y, t: D.SHOVE[1], side: fresh || !al.aside ? null : al.aside.side }; if (al.pushT < D.SHOVE[0]) { held = al; st = 0; break; } } }
    if (st > 0) { if (!g.move(p, v.x * st, v.y * st, 0.3)) { g.bump(p.x + v.x * 0.6, p.y + v.y * 0.6); if (!g.move(p, v.x * st, 0, 0.3) && !g.move(p, 0, v.y * st, 0.3)) st = 0; }
      /* v0.24.1: what a wall took of the step is not simply lost. Sliding along it, he keeps his pace; pushing at the edge of a corner or a
         piece of furniture, he steps sideways round it. Flat against a wall with nowhere to slide, he still stands. */
      var went = Math.hypot(p.x - ox, p.y - oy), rem = sp * dt - went;
      if (rem > sp * dt * 0.12) { var bX = Math.abs(v.x) > 0.02 && Math.abs(p.x - ox) < 1e-9, bY = Math.abs(v.y) > 0.02 && Math.abs(p.y - oy) < 1e-9, sgx = v.x > 0 ? 1 : -1, sgy = v.y > 0 ? 1 : -1, side, f;
        /* first right up to it: a whole step did not fit, part of one may */
        for (f = 0.5; f > 0.1; f *= 0.5) { if (bX && F.free(p.x + v.x * sp * dt * f, p.y, 0.3)) p.x += v.x * sp * dt * f; if (bY && F.free(p.x, p.y + v.y * sp * dt * f, 0.3)) p.y += v.y * sp * dt * f; }
        rem = sp * dt - Math.hypot(p.x - ox, p.y - oy);
        if (bX && !bY && Math.abs(v.y) > 0.3) g.move(p, 0, sgy * rem, 0.3);                                   /* sliding along a wall across his way */
        else if (bY && !bX && Math.abs(v.x) > 0.3) g.move(p, sgx * rem, 0, 0.3);
        else if (bX && (!bY || Math.abs(v.x) >= Math.abs(v.y))) { side = sidestep(p, F, true, sgx, Math.abs(v.y) > 0.02 ? sgy : (p.y - Math.floor(p.y) < 0.5 ? 1 : -1)); if (side) g.move(p, 0, (side > 0 ? 1 : -1) * Math.min(rem, Math.abs(side)), 0.3); }
        else if (bY) { side = sidestep(p, F, false, sgy, Math.abs(v.x) > 0.02 ? sgx : (p.x - Math.floor(p.x) < 0.5 ? 1 : -1)); if (side) g.move(p, (side > 0 ? 1 : -1) * Math.min(rem, Math.abs(side)), 0, 0.3); }
        if (Math.hypot(p.x - ox, p.y - oy) > 1e-6) st = sp * dt; } }
    var moved = Math.hypot(p.x - ox, p.y - oy); if (moved < Math.max(0.0005, sp * dt * 0.2)) { p.moving = false;   /* pushing at a wall is not walking */ if (p.path && !held) { p.stuckT = (p.stuckT || 0) + dt; if (p.stuckT > 0.5) { p.path = null; p.stuckT = 0; } } return; } p.stuckT = 0;
    p.moving = true; p.walkAnim = (p.walkAnim || 0) + moved * 0.42; p.anim = p.walkAnim; g.walked = (g.walked || 0) + moved;
    for (i = 0; i < F.traps.length; i++) { var t = F.traps[i]; if (t.sprung || t.mine || p.st.levit || Math.abs(t.x - p.x) > 0.45 || Math.abs(t.y - p.y) > 0.45) continue; if (t.found && !p.st.confuse && !p.st.blind && !p.path) continue; if (t.found && p.path && !p.st.confuse && !p.st.blind) { continue; } g.spring(t); return; }
    p.stepAcc = (p.stepAcc || 0) + moved; if (p.stepAcc >= 1) { p.stepAcc = 0; g.searchAround(2.2, false, p.sneak ? 0.5 : 0.22); if (!p.sneak) g.noise(d.noisy ? 7 : 4.5); g.exercise('spd', 0.004); }
    /* v0.60: a footfall is heard once a stride, not once a pace of floor. At the new speed a pace of floor went by five or six times a second and the step, which is a short brush of noise, became one unbroken hiss */
    p.footAcc = (p.footAcc || 0) + moved; if (p.footAcc >= 0.95 * (D.PACE || 1)) { p.footAcc = 0; if (!p.sneak && !p.mount && !(g.inDeep && g.inDeep())) A.sfx('step'); }
    for (i = F.gold.length - 1; i >= 0; i--) { var go = F.gold[i]; if (Math.abs(go.x - p.x) < 0.8 && Math.abs(go.y - p.y) < 0.8) { p.gold += go.v; g.text(p, '+' + go.v + 'g', '#ffd040'); A.sfx('pickup'); F.gold.splice(i, 1); } }
    for (i = F.traps.length - 1; i >= 0; i--) { var m = F.traps[i]; if (!m.mine) continue; var vic = null; g.foes.forEach(function (f) { if (!f.dead && !f.tame && Math.abs(f.x - m.x) < 0.6 && Math.abs(f.y - m.y) < 0.6) vic = f; }); if (vic) { g.status(vic, 'held', 5); g.hit(vic, 6 + g.skill('trapping') * 3 + F.tier, 'pierce', {}); g.train('trapping', 20); F.traps.splice(i, 1); g.log('Your trap snaps shut on the ' + vic.def.n + '!', '#ffd060'); } }
  };
  // R: sit and rest. Wounds close faster, hunger bites faster, and anything that finds you gets the first blow.
  g.startRest = function () { var p = g.p; if (g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.hostile(e) && g.dist(e, p) < 14; })) { g.log('You cannot rest with enemies upon you.', '#ff9060'); return false; } if (p.hp >= p.d.maxHp && p.fp >= p.d.maxFp) { g.log('You are as rested as this place allows.'); return false; } g.restT = 120; p.path = null; p.tgt = null; g.log('You sit against the wall and rest. (Any key to rise.)', '#a0d0ff'); return true; };
  g.doorAt = function (x, y) { var F = g.F; x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < F.n && y < F.n ? F.doors[y * F.n + x] : null; };
  g.shut = function (d) { return !!d && d.found && (d.state === 'locked' || d.state === 'closed'); };   // a door you know of that is not open: locked, or only pulled to
  // Can a hand get from the hero to that point? No wall and no shut door between, and no reaching through where two walls meet at a corner. The point's own tile may be the wall or door itself.
  g.reach = function (x, y) { var F = g.F, p = g.p, n = F.n, dx = x - p.x, dy = y - p.y, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.1)), cx = Math.floor(p.x), cy = Math.floor(p.y), ex = Math.floor(x), ey = Math.floor(y), i, solid = function (tx, ty) { var k = ty * n + tx, dr = F.doors[k]; return tx < 0 || ty < 0 || tx >= n || ty >= n || !!F.wall[k] || !!(dr && dr.state !== 'open'); };
    for (i = 1; i <= steps; i++) { var tx = Math.floor(p.x + dx * i / steps), ty = Math.floor(p.y + dy * i / steps); if (tx === cx && ty === cy) continue; if (tx !== cx && ty !== cy && solid(tx, cy) && solid(cx, ty)) return false; if (solid(tx, ty)) return tx === ex && ty === ey; cx = tx; cy = ty; } return true; };
  g.bump = function (x, y) { var d = g.doorAt(x, y); if (g.shut(d) && (g.bumped !== d || g.run.time - g.bumpT > 2.5)) { g.bumped = d; g.bumpT = g.run.time; g.useDoor(d); } };
  g.openDoor = function (d) { d.state = 'open'; d.found = true; A.sfx('gate'); g.look(); };
  g.useDoor = function (d) { if (d.state === 'open' || !d.found) return false; return g.tryLock(d.key, d.pick, d.bars ? 'the barred door' : 'the door', function () { g.openDoor(d); }); };

  // ------------------------------------------------------------------ ladders, stairs, gates and the hidden ways between areas
  g.nearPortal = function (r) { var p = g.p, best = null, bd = r || 1.4; g.F.portals.forEach(function (o) { if (o.found && g.dist(o, p) < bd) { bd = g.dist(o, p); best = o; } }); return best; };
  g.useHere = function () { var o = g.nearPortal(); return o ? g.usePortal(o) : false; };
  g.portalName = function (o) { return o.to === 'FREE' ? 'free land' : o.to.split('#')[0] === g.F.area ? (o.kind === 'up' ? 'the level above' : 'the level below') : D.AREA[o.to.split('#')[0]].n; };
  g.usePortal = function (o) {
    var p = g.p, F = g.F;
    if (!o.open) {
      if (o.lock === 'boss' && g.ghost) { o.open = true; return g.usePortal(o); }
      if (o.lock === 'boss') { g.log('The way is barred while ' + D.FOES[F.boss].n + ' lives.', '#ff9060'); return false; }
      if (o.lock === 'lever') { g.log('An iron grate is bolted over it. Somewhere on this level there is a lever.', '#ff9060'); return false; }
      if (o.lock === 'secret') return false;
      var key = o.lock === 'key' ? o.key : o.lock === 'pick' ? null : o.lock, hard = o.lock === 'pick' ? 4 + Math.floor(F.tier / 3) : o.lock === 'key' ? 5 + Math.floor(F.tier / 3) : 12;
      return g.tryLock(key, hard, 'the way to ' + g.portalName(o), function () { o.open = true; g.run.world.unlocked[[F.id, o.to].sort().join('|')] = true; A.sfx('gate'); });
    }
    if (p.act) return false;
    if (p.mount && !o.stair && (o.kind === 'up' || o.kind === 'down') && !F.def.out) { g.log('You cannot climb a ladder in the saddle. (V to dismount.)', '#ff9060'); return false; }
    return g.act('climb', o.kind === 'gate' ? 0.4 : 1.1, function () { g.travel(o); });
  };
  g.travel = function (o, land) {
    var p = g.p, run = g.run, from = g.F.id;
    if (o.to === 'FREE') { run.won = true; run.over = true; g.finish(); g.deathT = 0.1; return; }
    var came = g.allies.filter(function (a) { return !a.dead && (a === p.mount || (g.dist(a, p) < 9 && a.order !== 'stay' && !a.waits)); });   /* v0.43: one told to stay, stays. v0.59: so does one still waiting where you vanished from */
    run.world.unlocked[[from, o.to].sort().join('|')] = true;
    g.enterFloor(o.to, from, came, land); if (o.kind === 'up' || o.kind === 'down') g.exercise('end', 0.05);
  };
  g.fall = function (cause, dmg) { // through the floor to whatever lies beneath
    var p = g.p, dn = g.F.portals.filter(function (o) { return o.kind === 'down'; })[0];
    if (!dn) return false; g.travel(dn, true); g.hurt(dmg * (1 + p.neg.bones * 0.5), cause, 'blunt'); g.shake(8); return true;
  };

  // ------------------------------------------------------------------ explore with caution: searching and traps
  g.searchAround = function (r, sure, mult) {
    var p = g.p, F = g.F, n = 0, c = (0.3 + g.attr('acu') * 0.05 + g.skill('trapping') * 0.06 + (g.wearing('r_search') ? 0.5 : 0) + (p.st.sight ? 1 : 0)) * (mult === undefined ? 1 : mult), k;
    F.traps.forEach(function (t) { if (!t.found && g.dist(t, p) <= r && (sure || g.rng() < c)) { t.found = true; n++; g.train('trapping', 8); g.log('You spot a ' + t.type + ' trap.', '#ffd060'); } });
    for (k in F.doors) { var d = F.doors[k]; if (!d.found && Math.hypot(d.x + 0.5 - p.x, d.y + 0.5 - p.y) <= r && (sure || g.rng() < c * 0.8)) { d.found = true; d.state = g.rng() < 0.3 ? 'locked' : 'open'; n++; g.exercise('acu', 1); g.log('You find a hidden door!', '#ffd060'); A.fx('hollow'); g.look(); } }
    F.portals.forEach(function (o) { if (!o.found && g.dist(o, p) <= r && (sure || g.rng() < c * 0.8)) { o.found = true; o.open = true; n++; g.exercise('acu', 1); g.log('Under the dust, a trapdoor: a hidden way to ' + g.portalName(o) + '!', '#ffd060'); A.fx('hollow'); } });
    return n;
  };

  g.pickCheck = function (diff) { var pk = g.findItem('skeletonkey'), lp = g.findItem('lockpick'); if (!pk && !lp) return false; var ok = pk || g.rng() * 20 + g.skill('lockpick') * 2 + g.attr('acu') * 0.5 - g.attrNeg('shaky') * 2 >= diff + 7; g.train('lockpick', ok ? 14 : 6); if (!ok && !pk && g.rng() < 0.3) { g.take(lp); g.log('Your lockpick snaps.', '#ff9060'); } g.noise(3); return ok; };
  /* v0.60: what has no living life in it: the undead, things that were built, and phantoms. Life cannot be drunk from them */
  D.LIFELESS = /undead|construct|phantom/; g.lifeless = function (e) { var d = e && (e.def0 || e.def); return !!(d && D.LIFELESS.test(d.tags || '')); };
  D.BEARTRAP = { chunk: 0.2, flat: 5, held: 4, bleed: 0.06 };   /* a fifth of your life and five; held four seconds; the wound's bite is 6% of your life and two a second, of which the bleeding takes its share (D.WOE.bleed.rate) */
  g.tryLock = function (key, pick, name, onOpen) { // shared by doors, exits and chests
    var has = key && g.findItem(key);
    if (has) { if (key === 'cellkey') g.take(has); g.log('You unlock ' + name + ' with the ' + D.ITEMS[key].n + '.', '#ffd060'); onOpen(); return true; }
    if (!g.findItem('lockpick') && !g.findItem('skeletonkey')) { g.log(name.charAt(0).toUpperCase() + name.slice(1) + ' is locked.' + (key ? ' It wants the ' + D.ITEMS[key].n + '.' : ' You have nothing to pick it with.'), '#ff9060'); return false; }
    return g.act('search', 2.2 - g.skill('lockpick') * 0.1, function () { if (g.pickCheck(pick || 3)) { g.log('The lock gives.', '#ffd060'); onOpen(); } else g.log('You fail to pick the lock.', '#c8c0a8'); });
  };
  g.spring = function (t) {
    var p = g.p, Ar = g.area, tier = Ar.tier, m = g.flag('saboteur') ? 0.5 : 1; t.found = true; A.sfx('hit'); p.path = null;
    switch (t.type) {
      case 'spike': g.log('Spikes shoot up from the floor!', '#ff9060'); g.hurt((5 + tier * 1.1) * m, 'Impaled on a spike trap', 'pierce'); break;
      case 'dart': g.log('A dart flies from the wall!', '#ff9060'); g.hurt((3 + tier * 0.5) * m, 'Killed by a poisoned dart', 'pierce'); g.status(p, 'poison', 8, 1 + tier * 0.2); t.sprung = true; break;
      case 'gas': g.log('A cloud of gas billows up!', '#ff9060'); if (g.rng() < 0.5) g.status(p, 'confuse', 14); else g.status(p, 'sleep', 6); t.sprung = true; break;
      case 'alarm': g.log('A bell clangs overhead! The whole floor heard that.', '#ff9060'); var q = p.sneak; p.sneak = false; g.noise(60); p.sneak = q; t.sprung = true; break;
      case 'bear': /* v0.60: it was a scratch (4 and a bit). It takes a fifth of you and opens the leg: the wound runs hard enough to finish a new prisoner in half a minute if it is not bound */ g.log('A bear trap shuts on your leg to the bone!', '#ff5030'); g.hurt((p.d.maxHp * D.BEARTRAP.chunk + D.BEARTRAP.flat + tier * 0.8) * m, 'Bled out in a bear trap', 'pierce'); if (!g.run.over) { g.status(p, 'held', D.BEARTRAP.held); g.status(p, 'bleed', 8, p.d.maxHp * D.BEARTRAP.bleed + 2); g.log('It has opened the leg. Bind it (B) or it will kill you.', '#ff5030'); } break;
      case 'rune': g.log('A rune flares under your foot!', '#ff9060'); g.hurt((9 + tier * 1.4) * m, 'Incinerated by a warding rune', 'fire'); g.status(p, 'burn', 3, 1); t.sprung = true; break;
      case 'teleport': g.log('The world lurches.', '#c090ff'); g.teleportHero(); break;
      case 'trapdoor': g.log('A trap door opens beneath you!', '#ff9060'); if (!g.fall('Broke every bone falling through a trap door', (4 + tier * 0.5) * m)) { g.log('A pit! You scramble out.', '#ff9060'); g.hurt(3 * m, 'Died in a pit', 'blunt'); } break;
    }
  };
  g.disarm = function (t) { return g.act('search', 2, function () { var ok = g.rng() < 0.45 + g.skill('trapping') * 0.06 + g.attr('acu') * 0.02 - g.attrNeg('shaky') * 0.08; g.train('trapping', ok ? 18 : 6); if (ok) { g.area.traps.splice(g.area.traps.indexOf(t), 1); g.log('You disarm the ' + t.type + ' trap.', '#ffd060'); if (g.rng() < 0.3) g.give('trapkit'); } else if (g.rng() < 0.35) g.spring(t); else g.log('You fail to disarm it.'); }); };
  // ------------------------------------------------------------------ E: talk, open, pull, pick, pocket
  g.interact = function () {
    var p = g.p, Ar = g.area, i, best = null, bd = 1.4;
    for (i = 0; i < g.npcs.length; i++) { var n = g.npcs[i]; if (!n.dead && g.dist(n, p) < bd && g.reach(n.x, n.y)) { bd = g.dist(n, p); best = n; } }
    var nearObj = null, od = 1.2; for (i = 0; i < Ar.objs.length; i++) { var ob = Ar.objs[i]; if (!ob.gone && g.dist(ob, p) < od && g.reach(ob.x, ob.y)) { od = g.dist(ob, p); nearObj = ob; } }
    if (nearObj && (!best || od < bd)) return g.useObj(nearObj);                       // whichever is closer: the thing or the person
    if (best) { g.dialog = { npc: best, reply: null }; A.sfx('click'); g.train('charisma', 0.5); return true; }
    if (p.sneak || g.flag('briber')) for (i = 0; i < g.foes.length; i++) { var f = g.foes[i]; if (f.dead || f.tame || g.dist(f, p) > 1.5 || f.aware >= 2 || !/human|goblin|dwarf/.test(f.def.tags)) continue;
      if (g.flag('briber') && /guard/.test(f.def.tags) && !p.sneak) { var c = 15 + Ar.tier * 4; if (p.gold >= c) { p.gold -= c; f.bribed = true; f.why = 'paid'; g.log('Coin changes hands. The ' + f.def.n + ' finds the wall very interesting.', '#ffd060'); } else g.log('You cannot afford his price (' + c + ' gold).'); return true; }
      return g.act('search', 1.2, function () { if (g.rng() * 20 + g.skill('stealing') * 2 + g.attr('itr') * 0.5 >= 9 + f.def.lv * 0.4 || f.st.sleep) { g.train('stealing', 18); var lt = f.carries || (f.def.drop && g.rng() < 0.6 ? f.def.drop : null); if (lt) { f.carries = null; f.picked = true; g.give(lt); } else { var gd = g.rng.int(3, 12 + Ar.tier * 3); p.gold += gd; g.log('You lift ' + gd + ' gold from the ' + f.def.n + '.', '#ffd060'); } } else { g.train('stealing', 6); f.aware = 2; if (f.st.sleep) delete f.st.sleep; g.log('The ' + f.def.n + ' feels your hand!', '#ff9060'); } }); }
    for (i = 0; i < Ar.objs.length; i++) { var o = Ar.objs[i]; if (g.dist(o, p) < 1.2 && !o.gone) return g.useObj(o); }
    for (i = 0; i < Ar.traps.length; i++) { var t = Ar.traps[i]; if (t.found && !t.sprung && !t.mine && g.dist(t, p) < 1.3) return g.disarm(t); }
    var dk, dr = null; for (dk in Ar.doors) { var dd = Ar.doors[dk]; if (g.shut(dd) && Math.hypot(dd.x + 0.5 - p.x, dd.y + 0.5 - p.y) < 1.5) dr = dd; } if (dr) return g.useDoor(dr);
    if (g.useHere(1)) return true;
    var al = g.nearestAlly(1.4, function (a) { return a.def.mount; }); if (al) return g.toggleMount();
    return g.pickup();
  };
  g.useObj = function (o) {
    var p = g.p, Ar = g.area, i;
    if (o.type === 'portal') return g.usePortal(o);
    if (o.type === 'lever') { return g.act('search', 0.5, function () { o.on = !o.on; o.portal.open = o.on; A.sfx('gate'); g.noise(8); g.shake(3); g.log(o.on ? 'The lever grinds over. Somewhere on this level, iron scrapes off stone.' : 'The grate slams shut again.', '#ffd060'); }); }
    if (o.type === 'chest') {
      if (o.open) { g.log('The chest is empty.'); return false; }
      var open = function () {
        if (o.mimic) { o.gone = true; var m = g.spawnFoe('mimic', o.x, o.y); m.aware = 2; g.status(p, 'held', 2); g.log('The chest has teeth!', '#ff5030'); return; }
        if (o.trapped && g.rng() > 0.25 + g.skill('trapping') * 0.08) { g.log('The chest was trapped!', '#ff9060'); g.spring({ type: g.rng.pick(['dart', 'gas', 'rune']), found: true }); }
        o.open = true; A.sfx('gate'); Ar.gold.push({ x: o.x, y: o.y + 0.8, v: Math.round(g.rng.int(8, 30) * (1 + Ar.tier * 0.2)) });
        for (i = 0, i = 0; i < D.LOOT.chest[0] + (g.rng() < D.LOOT.chest[1] ? 1 : 0); i++) g.dropAt(g.randItem(null, 3), o.x, o.y + (i - 1) * 0.7);
      };
      if (o.locked) return g.tryLock(null, 3 + Math.floor(Ar.tier / 4), 'the chest', function () { o.locked = false; open(); });
      return g.act('search', 0.6, open);
    }
    if (o.type === 'altar') { g.overlay = 'altar'; return true; }
    if (o.type === 'throne') { if (g.foes.some(function (e) { return e.id === 'imperator' && !e.dead; })) { g.log('The Imperator Majesty still sits in judgement of you.', '#ff9060'); return false; } if (!g.run.ach.throne) { g.run.ach.throne = true; g.luck(3); g.log('ACHIEVEMENT: Usurp the throne. You sit. It is cold, and it fits.', '#ffd060'); A.sfx('level'); } return true; }
    if (o.type === 'grave') { return g.act('search', 4, function () { o.gone = true; g.log('You dig up the bones of ' + o.bones.name + '. ' + o.bones.cause + '.', '#c090ff'); for (i = 0; i < 3; i++) g.dropAt(g.randItem(null, 2), o.x, o.y + i * 0.6 - 0.6); var gh = g.spawnFoe('ghost', o.x, o.y + 2); gh.n = 'ghost of ' + o.bones.name; gh.aware = 2; gh.hp = gh.maxHp = 20 + o.bones.lvl * 8; }); }
    return false;
  };
  g.pickup = function () {
    var p = g.p, Ar = g.area, best = -1, bd = 1.0, i;
    for (i = 0; i < Ar.items.length; i++) { var o = Ar.items[i]; if (g.dist(o, p) < bd && g.reach(o.x, o.y)) { bd = g.dist(o, p); best = i; } }   // not through a wall, and not through the corner where two rooms touch
    if (best < 0) return false; var ent = Ar.items[best], it = ent.it;
    if (it.shop) {
      var cost = g.price(g.baseCost(it)), keeper = g.npcs.filter(function (n) { return n.id === 'shopkeeper'; })[0];
      if (p.sneak && keeper) return g.act('search', 1, function () { if (g.rng() * 20 + g.skill('stealing') * 2.5 >= 14) { it.shop = false; Ar.items.splice(Ar.items.indexOf(ent), 1); g.give(it); g.train('stealing', 30); g.log('It is in your sleeve before anyone blinks.', '#ffd060'); } else { g.train('stealing', 8); keeper.dead = true; var sk = g.spawnFoe('shopkeeper', keeper.x, keeper.y); sk.aware = 2; Ar.angry = Ar.angry || {}; Ar.angry.shopkeeper = true; g.log('"THIEF!" The merchant reaches under the counter.', '#ff3020'); } });
      if (p.gold < cost) { g.log(g.itemName(it) + ': ' + cost + ' gold. You cannot afford it. (Hold Shift to steal.)', '#ff9060'); return false; }
      p.gold -= cost; it.shop = false; g.train('dealing', 4); g.log('Bought for ' + cost + ' gold.', '#ffd060');
    }
    return g.act('search', 0.3, function () { var ix = Ar.items.indexOf(ent); if (ix < 0) return; Ar.items.splice(ix, 1); g.give(it); A.sfx('pickup'); });
  };
  g.drop = function (it) {
    var p = g.p, Ar = g.area; if (g.slotOf(it)) { if (!g.equip(it)) return false; } if (g.stuck && g.stuck(it, 'drop')) return false;
    var i = p.inv.indexOf(it); if (i < 0) return false; p.inv.splice(i, 1); g.dropAt(it, p.x, p.y); g.recalc();
    var altar = Ar.objs.filter(function (o) { return o.type === 'altar' && g.dist(o, p) < 1.6; })[0];
    if (altar) { it.bknown = true; g.log(it.buc < 0 ? 'There is a black flash as ' + g.itemName(it, true) + ' hits the altar.' : it.buc > 0 ? 'There is an amber flash as ' + g.itemName(it, true) + ' hits the altar.' : g.itemName(it, true) + ' lands on the altar.', it.buc < 0 ? '#ff9060' : '#ffd060'); }
    else g.log('You drop ' + g.itemName(it, true) + '.');
    return true;
  };
  g.pick = function (mx, my) { // what is under the cursor
    var w = g.s2w(mx, my), F = g.F, p = g.p, z = g.zoom, t = { x: w.x, y: w.y }, i, s, hitbox = function (e, h) { s = g.w2s(e.x, e.y); return Math.abs(mx - s[0]) < 20 * z * (e.def && e.def.big ? 1.8 : 1) && my < s[1] + 10 * z && my > s[1] - h * z * (e.def && e.def.big ? 1.7 : 1); };
    if (hitbox(p, 84) && Math.hypot(w.x - p.x, w.y - p.y) < 2.2) { var fo = false; for (i = 0; i < g.foes.length; i++) if (!g.foes[i].dead && g.canSee(g.foes[i]) && g.dist(g.foes[i], w) < 0.6) fo = true; if (!fo) return { self: true }; }
    for (i = 0; i < g.foes.length; i++) { var e = g.foes[i]; if (!e.dead && !e.tame && g.canSee(e) && (hitbox(e, 80) || g.dist(e, w) < 0.7)) { if (!t.foe || g.dist(e, w) < g.dist(t.foe, w)) t.foe = e; } }
    if (t.foe) return t;
    for (i = 0; i < g.npcs.length; i++) { var n = g.npcs[i]; if (F.seen[Math.floor(n.y) * F.n + Math.floor(n.x)] && (hitbox(n, 80) || g.dist(n, w) < 0.7)) { t.npc = n; t.x = n.x; t.y = n.y; return t; } }
    for (i = 0; i < F.objs.length; i++) { var o = F.objs[i]; if (!o.gone && o.found !== false && g.dist(o, w) < 0.95 && F.seen[Math.floor(o.y) * F.n + Math.floor(o.x)]) { t.obj = o; t.x = o.x; t.y = o.y; return t; } }
    for (i = 0; i < F.items.length; i++) { var q = F.items[i]; if (g.dist(q, w) < 0.6) { t.item = q; t.x = q.x; t.y = q.y; return t; } }
    var d = g.doorAt(w.x, w.y) || g.doorAt(w.x + 0.6, w.y + 0.6); if (g.shut(d)) { t.door = d; t.x = d.x + 0.5; t.y = d.y + 0.5; return t; }
    if (!F.seen[Math.floor(clamp(w.y, 0, F.n - 1)) * F.n + Math.floor(clamp(w.x, 0, F.n - 1))]) { var nx = clamp(w.x, 1, F.n - 2), ny = clamp(w.y, 1, F.n - 2); t.x = nx; t.y = ny; }
    return t;
  };

  // ------------------------------------------------------------------ prayer
  /* v0.57: A PRAYER IS A WAGER. When the gods would have answered, they now answer in full only so often: more often for the
     faithful, the lucky, and at an altar. Otherwise the answer is half an answer, or silence (and you may ask again sooner),
     or it comes from something else, which gives what was asked and keeps something of yours. And a prayer said too soon is
     still punished, but now and then one of them is sorry for you. Nobody can pray and know. */
  D.PRAY = { full: 0.45, fth: 0.03, luck: 0.02, altar: 0.12, lo: 0.3, hi: 0.85,   /* the chance of the whole answer: at Faith 0; a point of Faith; a point of Luck; at an altar; never under, never over */
    rest: [0.55, 0.25, 0.2],     /* when it is not the whole answer: half an answer, silence, an answer at a price */
    half: 0.5,                   /* half an answer leaves you with this share of your life */
    silence: [260, 120],         /* after silence the gods can be asked again once this many seconds have passed, and up to this many more */
    mercy: [0.03, 0.01, 0.02, 0.15], mercyT: 300,   /* too soon: the chance of pity at Faith 0; a point of Faith; a point of Luck; at most. And how much longer the gods then stay angry */
    force: null };               /* tests: the answer, whatever the dice say */
  g.prayOdds = function (atAltar) { var PR = D.PRAY, p = g.p; return Math.max(PR.lo, Math.min(PR.hi, PR.full + g.attr('fth') * PR.fth + (p.luckV || 0) * PR.luck + (atAltar ? PR.altar : 0))); };
  g.prayRoll = function (due, atAltar) { var PR = D.PRAY, p = g.p; if (PR.force) return due ? PR.force : (PR.force === 'mercy' ? 'mercy' : 'anger');
    if (!due) { return p.luckV >= 0 && (p.sin || 0) < 3 && g.rng() < Math.min(PR.mercy[3], PR.mercy[0] + g.attr('fth') * PR.mercy[1] + (p.luckV || 0) * PR.mercy[2]) ? 'mercy' : 'anger'; }
    if (g.rng() < g.prayOdds(atAltar)) return 'full'; var u = g.rng(); return u < PR.rest[0] ? 'part' : u < PR.rest[0] + PR.rest[1] ? 'silence' : 'price'; };
  g.pray = function (atAltar) {
    var p = g.p;
    return g.act('cast', 2.2, function () {
      if (g.flag('atheist')) { g.log('You pray to nothing. Nothing answers.'); return; }
      if (p.damned) { g.log('You pray. Something answers. It is not a god.', '#ff5030'); g.hurtSelf(8, 'an answered prayer'); return; }
      var trouble = p.st.sick || p.st.strangle || p.hp < Math.max(6, p.d.maxHp / 7) || p.nut < 50, major = !!trouble;
      var PR = D.PRAY, due = p.prayT <= (major ? 200 : 0) + (atAltar ? 150 : 0) && p.luckV >= 0 && (p.sin || 0) < 3, how = g.prayRoll(due, atAltar); g.run.prayed = g.run.prayed || {}; g.run.prayed[how] = (g.run.prayed[how] || 0) + 1; p.prayLast = how;
      var whole = function () { if (p.st.sick) g.cure('sick'); if (p.st.strangle) { var am = g.wearing('a_strangle'); if (am) { p.eq.amulet = null; p.inv.splice(p.inv.indexOf(am), 1); } delete p.st.strangle; g.log('The amulet crumbles from your neck.', '#fff0a0'); }
        if (p.hp < p.d.maxHp / 3) { p.hp = p.d.maxHp; } if (p.nut < 150) p.nut = 900; g.cure('poison'); g.cure('blind'); g.uncurse(false); };
      /* v0.57: the worst of your troubles, and that one only, and not all of it */
      var half = function () { if (p.st.strangle) { var am = g.wearing('a_strangle'); if (am) { p.eq.amulet = null; p.inv.splice(p.inv.indexOf(am), 1); } delete p.st.strangle; g.log('The amulet crumbles from your neck.', '#fff0a0'); } else if (p.hp < p.d.maxHp / 3) p.hp = Math.max(p.hp, Math.round(p.d.maxHp * PR.half)); else if (p.st.sick) g.cure('sick'); else if (p.nut < 150) p.nut = Math.max(p.nut, 450); else g.cure('poison'); };
      var after = function () { p.prayT = 700 + g.rng.int(0, 400) - g.attr('fth') * 30; g.exercise('fth', 4); g.train('divine', 10); g.recalc(); };
      if (how === 'full') { g.log('You feel a hopeful feeling. The gods are listening.', '#fff0a0'); g.flash = 0.2; whole(); after(); }
      else if (how === 'part') { g.log('You are heard, but only just. Some of it is lifted from you; the rest is yours.', '#fff0a0'); g.flash = 0.12; half(); after(); }
      else if (how === 'silence') { g.log('You pray. Nothing answers. The gods are elsewhere tonight.', '#c8c0a8'); p.prayT = Math.max(p.prayT, PR.silence[0] + g.rng.int(0, PR.silence[1])); g.exercise('fth', 1); }
      else if (how === 'price') { g.log('You are answered, and not by whom you asked. It gives you what you wanted. It keeps something.', '#d090ff'); g.flash = 0.2; whole(); after(); if (p.inv.some(function (it) { return !(it.buc < 0); })) g.curseOne(); else g.luck(-1); }
      else if (how === 'mercy') { g.log('The gods are displeased, and one of them is sorry for you all the same.', '#fff0a0'); half(); p.prayT += PR.mercyT; g.recalc(); }
      else { g.log('You feel that the gods are displeased.' + (p.prayT > 0 ? ' (You prayed too recently.)' : ''), '#ff9060'); g.luck(-1); p.prayT += 200; if (g.rng() < 0.5) { g.zones.push({ x: p.x, y: p.y, r: 1.2, t: 0.6, T: 0.6, dmg: 6 + g.area.tier, dt: 'shock', c: '#e0e0ff', cause: 'Smitten by an angry god' }); } else g.curseOne(); }
    }, 0.9);
  };
  g.fish = function () {
    var p = g.p, lr = g.wearing('legendrod'), reach = 2 + g.skill('castdist') * 0.6 + (lr ? 3 : 0), wtr = g.F.nearWater(p.x, p.y, reach);
    if (!wtr) { g.log('There is no water in reach of your line.'); return false; }
    return g.act('fish', Math.max(1.5, 6 - g.skill('castspeed') * 0.42 - (lr ? 1 : 0)), function () {
      g.train('castspeed', 6); g.train('castdist', 4);
      if (g.rng() > 0.42 + g.skill('fishsense') * 0.05 + p.luckV * 0.02 + (lr ? 0.2 : 0) + (g.tide ? g.tide() * 0.07 : 0)) {   /* v0.48: fish bite on the high tides of the new and the full moon, and sulk at the quarters */ g.log('Not a nibble.'); g.train('fishsense', 3); return; }
      g.train('fishsense', 10); var deep = g.skill('castdist') + (lr ? 5 : 0), r = g.rng() * 100;
      if (r < 2 + deep * 0.6) { g.give('goldcarp'); g.log('A golden carp! It shines like a coin.', '#ffd060'); }
      else if (r < 10 + deep * 2) { var it = g.randItem(g.rng.pick(['ring', 'gem', 'potion', 'wand', 'amulet']), 3); g.give(it); g.log('Something heavy. Not a fish.', '#ffd060'); }
      else if (r < 16 + deep) { var e = g.spawnFoe(g.area.def.act === 'kingdom' ? 'caveworm' : 'sludge', wtr.x, wtr.y); e.aware = 2; g.log('You have hooked something that is pulling back.', '#ff9060'); }
      else if (r < 30) { g.give(g.rng.pick(['boots', 'bandage', 'stone'])); g.log('Junk.'); }
      else { g.give('fish'); }
    }, 0.95);
  };
  g.cycleImbue = function () { var p = g.p, list = ['burning', 'frozen', 'shocking', 'toxic'].filter(function (s) { return g.skill(s) > 0; }); if (!list.length) { g.log('You know none of the Acuity Skills. Find a rune.'); return; } var i = list.indexOf(p.imbue); p.imbue = i + 1 >= list.length ? null : list[i + 1]; g.log(p.imbue ? D.SKILLS[p.imbue].n + ': your weapon answers.' : 'Your weapon is only a weapon again.', '#ffd060'); g.relook(); };
  g.cast = function (i) {
    var p = g.p, sp = g.spells[i]; if (!sp) return false;
    if (p.st.confuse && g.rng() < 0.4) { g.log('The words tangle in your mouth.'); return g.act('cast', 0.6, function () {}); }
    if (sp.hp ? p.hp <= sp.hp : p.fp < sp.fp) { g.log(sp.hp ? 'You have not the blood to spare.' : 'You have not the Focus.', '#80a0ff'); return false; }
    return g.act('cast', 0.6, function () {
      var lv = g.skill(sp.sk), pw = p.d.spell + lv * 2.2 * (D.SPELL_POWER || 1), n = p.neg.imbued, r = g.rng(), free = false, ts, e, k;
      g.train(sp.sk, 8);
      if (n && r < n * 0.05) { free = true; pw *= 1.5; g.text(p, 'SURGE', '#c080ff', true); }
      else if (n && r < n * 0.09) { g.log('The magic in your flesh twists the spell!', '#c080ff'); g.wild(); if (sp.hp) p.hp -= sp.hp * (g.bloodMul ? g.bloodMul() : 1); else p.fp -= sp.fp * (p.d.fpMul || 1); return; }
      if (!free) { if (sp.hp) { p.hp -= sp.hp * (g.bloodMul ? g.bloodMul() : 1); } else p.fp -= sp.fp * (p.d.fpMul || 1); }
      if (g.flag('witch') && sp.sk === 'dark') pw *= 1.15;
      g.exercise('int', 0.2); g.noise(6); A.sfx(sp.sk === 'electric' ? 'zap' : sp.sk === 'water' ? 'frost' : 'cast');
      var ca = Math.cos(p.ang), sa = Math.sin(p.ang), bolt = function (o) { var v = o.v || 12; o.x = p.x + ca * 0.6; o.y = p.y + sa * 0.6; o.vx = ca * v; o.vy = sa * v; o.side = 'p'; o.life = 1.3; o.magic = 1; o.glow = 1; g.projs.push(o); };
      switch (sp.id) {
        case 'drain': e = g.foesAhead(8)[0]; if (!e) { g.log('There is no one to drain.'); break; } k = g.hit(e, pw * 1.2, 'dark', { magic: 1 }); if (g.lifeless(e)) { if (!g.area.saidNoLife) { g.area.saidNoLife = 1; g.log('It is harmed, and nothing comes back to you: there is no life in the ' + (e.def.n || 'thing') + ' to take.', '#d08080'); } g.text(e, 'no life in it', '#d08080'); } else g.heal(k * 0.6);   /* v0.45: three fifths of the harm comes back, not half: at the first level it cost more blood than it returned. v0.60: nothing comes back from what has no life of its own (the dead, the made, the phantom) */ g.fx.push({ k: 'ray', x: p.x, y: p.y, x1: e.x, y1: e.y, c: '#d02030', t: 0.25, T: 0.25 }); break;
        case 'hemorrhage': e = g.foesAhead(8)[0]; if (e) { g.hit(e, pw * 0.5, 'dark', { magic: 1, bleed: pw * 0.5 }); } break;
        case 'terrify': g.foesAhead(8).forEach(function (f) { g.status(f, 'fear', 7 + lv); }); g.fx.push({ k: 'boom', x: p.x + ca * 3, y: p.y + sa * 3, r: 4, c: '#8050c0', t: 0.3, T: 0.3 }); break;
        case 'raise': var mine = g.allies.filter(function (a) { return a.id === 'risen' && !a.dead; }); if (mine.length >= 2) mine[0].dead = true; var rs = g.addPet('risen', p.x + ca * 1.5, p.y + sa * 1.5, { life: 60 + lv * 10 }); rs.hp = rs.maxHp = Math.round(24 + pw * 2); rs.dmgMul = 1 + pw / 20; break;
        case 'mend': g.heal(pw * 1.6); g.cure('bleed'); break;
        case 'smite': e = g.foesNear(8)[0]; if (e) { g.hit(e, pw * 1.6, 'holy', { magic: 1 }); g.fx.push({ k: 'boom', x: e.x, y: e.y, r: 1.2, c: '#fff0a0', t: 0.3, T: 0.3 }); } break;
        case 'spike': e = g.foesAhead(6)[0]; if (e) g.hit(e, pw * 1.3, 'pierce', { magic: 1, stun: 0.7 }); g.fx.push({ k: 'boom', x: e ? e.x : p.x + ca * 3, y: e ? e.y : p.y + sa * 3, r: 0.8, c: '#b0a080', t: 0.25, T: 0.25 }); break;
        case 'tremor': g.foesNear(12).forEach(function (f) { g.hit(f, pw * 0.8, 'blunt', { magic: 1, stun: 2.5 }); }); g.shake(9); break;
        case 'shard': bolt({ dmg: pw * 1.2, dt: 'frost', col: '#80d0ff', slow: 5 }); break;
        case 'wave': g.foesAhead(6).forEach(function (f) { g.hit(f, pw * 0.9, 'blunt', { magic: 1 }); if (!f.dead && !f.def.boss) { for (var kb = 0; kb < 10; kb++) g.move(f, ca * 0.5, sa * 0.5, f.r); g.status(f, 'stun', 1); } }); g.fx.push({ k: 'ray', x: p.x, y: p.y, x1: p.x + ca * 6, y1: p.y + sa * 6, c: '#4090e0', t: 0.3, T: 0.3 }); break;
        case 'firebolt': bolt({ dmg: pw * 1.3, dt: 'fire', col: '#ff7020', burn: 4 }); break;
        case 'fireball': bolt({ dmg: pw * 1.7, dt: 'fire', col: '#ff4010', boom: 3, v: 10 }); break;
        case 'spark': e = g.foesAhead(7)[0]; if (e) { g.hit(e, pw * 1.1, 'shock', { magic: 1 }); g.fx.push({ k: 'ray', x: p.x, y: p.y, x1: e.x, y1: e.y, c: '#f0f060', t: 0.2, T: 0.2 }); } break;
        case 'chain': ts = g.foesNear(10).slice(0, 5); k = pw * 1.4; var lx = p.x, ly = p.y; ts.forEach(function (f) { g.fx.push({ k: 'ray', x: lx, y: ly, x1: f.x, y1: f.y, c: '#ffffa0', t: 0.25, T: 0.25 }); lx = f.x; ly = f.y; g.hit(f, k, 'shock', { magic: 1 }); k *= 0.8; }); break;
      }
    }, 0.6);
  };
  g.wild = function () { // Imbued / chaos: raw magic does as it pleases
    var p = g.p, r = g.rng.int(0, 5), e = g.foesNear(10)[0];
    if (r === 0) g.teleportHero(); else if (r === 1 && e) g.polymorph(e); else if (r === 2) { var un = p.inv.filter(function (x) { return !g.isKnown(x); })[0]; if (un) { g.identify(un); g.log('For an instant you understand your ' + g.itemName(un, true) + ' completely.', '#c080ff'); } }
    else if (r === 3) { var f = g.spawnFoe(g.rng.weighted(g.area.def.foes, function (x) { return x[1]; })[0], p.x + Math.cos(p.ang) * 3, p.y + Math.sin(p.ang) * 3); f.aware = 2; g.log('Something is pulled through.', '#c080ff'); }
    else if (r === 4) { g.status(p, 'haste', 15, 0.4); g.log('Lightning runs in your legs.', '#c080ff'); } else { g.hurtSelf(4 + g.rng.int(0, 5), 'a backfiring spell'); g.status(p, 'stun', 1); }
  };
  g.spotNear = function (r0, r1) { var p = g.p, F = g.F, t, a, d, x, y; for (t = 0; t < 40; t++) { a = g.rng() * 6.2832; d = r0 + g.rng() * (r1 - r0); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; if (x > 1 && y > 1 && x < F.n - 1 && y < F.n - 1 && F.free(x, y, 0.4) && !F.inWater(x, y) && F.d0[Math.floor(y) * F.n + Math.floor(x)] >= 0) return { x: x, y: y }; } return null; };
  g.teleportHero = function () { var p = g.p, s = g.F.randSpot(g.rng, 5); g.burst(p.x, p.y, '#c090ff', 10); p.x = s.x; p.y = s.y; p.path = null; p.tgt = null; g.burst(p.x, p.y, '#c090ff', 10); g.log('You are somewhere else.', '#c090ff'); g.look(); A.sfx('zap'); if (p.mount) { p.mount.x = p.x; p.mount.y = p.y; } };
  g.mapArea = function () { var F = g.F, i; for (i = 0; i < F.seen.length; i++) if (!F.room[i] || F.seen[i]) F.seen[i] = 1; F.portals.forEach(function (o) { if (o.lock !== 'secret') o.spied = true; }); F.mapped = true; F.fogDirty = true; };
  g.openAhead = function () {
    var p = g.p, F = g.F, did = false, k;
    for (k in F.doors) { var d = F.doors[k]; if (d.state !== 'open' && Math.hypot(d.x + 0.5 - p.x, d.y + 0.5 - p.y) < 7) { g.openDoor(d); did = true; } }
    F.portals.forEach(function (o) { if (!o.open && g.dist(o, p) < 8 && o.lock !== 'boss') { o.open = true; o.found = true; did = true; } });
    F.objs.forEach(function (o) { if (o.type === 'chest' && o.locked && g.dist(o, p) < 7) { o.locked = false; did = true; } });
    if (did) { g.log('Locks spring open around you.', '#ffd060'); A.sfx('gate'); } return did;
  };
  g.polymorph = function (e) { var ids = Object.keys(D.FOES).filter(function (k) { var d = D.FOES[k]; return !d.boss && !/pet|neutral|phantom/.test(d.tags) && Math.abs(d.lv - e.def.lv) < 12; }), id = g.rng.pick(ids), n = g.spawnFoe(id, e.x, e.y); n.aware = e.aware; e.dead = true; g.burst(e.x, e.y, '#ff60ff', 12); g.log('The ' + e.def.n + ' turns into a ' + n.def.n + '!', '#ff60ff'); };
  g.digDown = function () { var dn = g.F.portals.filter(function (o) { return o.kind === 'down'; })[0]; if (!dn || g.F.def.out) { g.log('The ground here is too thick to dig through.'); return true; } g.log('You dig a hole clean through the floor, and drop into the level below.', '#ffd060'); g.travel(dn, true); g.shake(6); return true; };
  g.learnRoads = function (n) { var W = g.run.world; if (n >= 99) { D.AREAS.forEach(function (a) { W.known[a.id] = true; }); g.log('Every road of the kingdom is marked on your map (M).', '#a0d0ff'); return; } g.F.portals.forEach(function (o) { if (o.to !== 'FREE') W.known[o.to.split('#')[0]] = true; o.spied = true; if (o.lock === 'secret') o.found = true; }); g.log('The ways off this level are marked on your map.', '#a0d0ff'); };
  g.rumor = function (boss) {
    var Ar = g.area, k, locks = []; Ar.portals.forEach(function (o) { if (o.lock && !o.open) locks.push(o); });
    if (Ar.boss && g.foes.some(function (e) { return e.id === Ar.boss; })) return '"' + D.FOES[Ar.boss].n.replace(/^t/, 'T') + ' is somewhere ahead. ' + D.FOES[Ar.boss].lore + '"';
    if (locks.length) { var l = locks[0]; return '"The way to ' + g.portalName(l) + (l.lock === 'secret' ? ' is hidden under the floor. Search (N) where the dust lies wrong.' : l.lock === 'pick' ? ' is locked. A pick would do it.' : l.lock === 'lever' ? ' is grated over. Find the lever.' : l.lock === 'worn' ? ' has an old lock no key answers. Break it: slow and loud.' : l.lock === 'key' ? ' is locked. One of them carries the key.' : l.lock === 'boss' ? ' is barred until its keeper dies.' : ' wants the ' + D.ITEMS[l.lock].n + '.') + '"'; }
    return '"' + g.rng.pick(D.FORTUNES) + '"';
  };
  g.rest = function (secs, noHeal) { var p = g.p; g.run.time += secs; p.nut = Math.max(20, p.nut - secs * 0.4); p.prayT -= secs; g.run.clim.time = (g.run.clim.time + secs / 900) % 1; if (!noHeal) { p.hp = p.d.maxHp; p.fp = p.d.maxFp; g.cure('poison'); g.cure('bleed'); } };
  g.freePrisoner = function (n, join) {
    n.dead = true; g.run.ach.freed++; A.sfx('gate'); g.luck(1); g.train('charisma', 10);
    if (join) { var fp = g.addPet('prisoner', n.x, n.y); g.log('The prisoner follows you, ' + (fp && fp.kindSay ? fp.kindSay : 'a length of chain in hand') + (fp && fp.kind ? ': a ' + fp.kind + '.' : '.'), '#ffd060'); }
    else { g.p.gold += 10 + g.rng.int(0, 20); g.dropAt(g.randItem(), n.x, n.y); g.log('They run, pressing what they had hidden into your hand.', '#ffd060'); }
    if (g.run.ach.freed >= g.run.ach.imprisoned) g.log('Every cell you have found stands empty.', '#ffd060');
  };
  // ------------------------------------------------------------------ climate: weather, temperature, wind
  g.climate = function (dt) {
    var c = g.run.clim, rng = g.rng; c.clock += dt; c.time = (c.time + dt / 900) % 1; c.t -= dt;
    if (c.t <= 0) { c.t = 50 + rng() * 110; var was = g.weather(); c.out = rng.pick(D.WEATHER_OUT); c.inn = rng.pick(D.WEATHER_IN); c.windT = clamp(rng.range(0.05, 0.5) + (D.WEATHER[c.out].wind || 0) + (g.area.def.wind || 0), 0, 1); var now = g.weather(); if (now !== was) g.log('The air changes: ' + D.WEATHER[now].n + '. ' + Math.round(g.temp()) + '\u00b0.', '#90c0e0'); }
    c.wind.s += ((c.windT || 0.2) - c.wind.s) * Math.min(1, dt * 0.3); c.wind.a += (COY.noise2(c.clock * 0.04, 0, 5) - 0.5) * dt * 0.5; c.wind.gust = c.wind.s * (0.6 + 0.8 * COY.noise2(c.clock * 0.6, 3, 5)) * (g.area.def.out ? 1 : 0.3);
    A.wind(c.wind.gust);
    if (g.area.def.out && D.WEATHER[g.weather()].bolt) { g.boltT = (g.boltT || 8) - dt; if (g.boltT <= 0) { g.boltT = 6 + rng() * 10; var p = g.p; g.zones.push({ x: p.x + rng.range(-7, 7), y: p.y + rng.range(-7, 7), r: 1.6, t: 0.8, T: 0.8, dmg: 12 + g.area.tier, dt: 'shock', c: '#e0e0ff', all: 1, cause: 'Struck by lightning', bolt: 1 }); } }
  };
  g.ambience = function (dt) { // the place is never quite silent
    g.ambT = (g.ambT === undefined ? 6 : g.ambT) - dt; if (g.ambT > 0) return; g.ambT = 5 + g.rng() * 11; var F = g.F; g.lastAmb = A.ambient(F.def.style, F.def.out); g.ambs = (g.ambs || 0) + 1;
  };
  // ------------------------------------------------------------------ Chaotic Randomness
  g.chaos = function () {
    var p = g.p, Ar = g.area, rng = g.rng, n = p.neg, lk = g.attr('lck') + p.luckV, ecc = g.skill('eccentricity'), ev = [['patrol', 5], ['encounter', 5 + lk * 0.3 + ecc * 0.6], ['find', 1 + lk * 0.4 + ecc * 0.5], ['tremor', 2]], k;
    if (/cave|tunnel|pit|canyon/.test(Ar.def.style)) ev.push(['cavein', 4]); if (Ar.def.act === 'dungeon') ev.push(['rats', 3]);
    if (n.insanity) ev.push(['vision', n.insanity * 4]); if (n.imbued) ev.push(['wild', n.imbued * 2]); if (g.weather() === 'radstorm') ev.push(['wild', 3]);
    if (g.allies.some(function (a) { return a.fickle; })) ev.push(['betray', 2]); if (g.run.clim.wind.gust > 0.5 && p.eq.offhand && p.eq.offhand.k === 'torch') ev.push(['gust', 5]);
    k = rng.weighted(ev, function (e) { return e[1]; })[0];
    if (k === 'encounter' || k === 'find' || k === 'wild') g.train('eccentricity', 5);   // Eccentricity: strangeness finds the strange
    switch (k) {
      case 'patrol': var id = rng.weighted(Ar.def.foes, function (f) { return f[1]; })[0], ps = g.spotNear(12, 17); if (ps) for (var i = 0; i < rng.int(1, 2); i++) { var e = g.spawnFoe(id, ps.x + i * 0.8, ps.y); e.aware = 1; e.heard = { x: p.x, y: p.y }; } break;
      case 'encounter': if (g.roadEncounter) { g.roadEncounter(); break; }   /* v0.36: only people of the road walk in, and from where you have not been (dens.js) */ var nid = COY.rollEncounter(rng), es = g.spotNear(8, 14); if (es) { g.addNpc(nid, es.x, es.y); g.log('Someone is on the road ahead.', '#ffe060'); } break;
      case 'find': var fs = g.spotNear(1, 2.5) || p; Ar.gold.push({ x: fs.x, y: fs.y, v: rng.int(5, 20 + Ar.tier * 3) }); g.log('Something glints at your feet.', '#ffd060'); break;
      case 'tremor': g.shake(6); g.log('The stones shift.', '#c8a080'); g.searchAround(14, false, 1.5); break;
      case 'cavein': g.log('Dust sifts down. The roof is coming in!', '#ff9060'); g.zones.push({ x: p.x, y: p.y + rng.range(-2, 2), r: 2.4, t: 1.4, T: 1.4, dmg: 8 + Ar.tier * 1.2, dt: 'blunt', c: '#c8a080', all: 1, cause: 'Crushed in a cave-in' }); break;
      case 'rats': for (var r = 0; r < 4; r++) { var rp = g.spotNear(8, 12); if (rp) { var rt = g.spawnFoe('rat', rp.x, rp.y); rt.aware = 2; } } g.log('You hear the patter of many small feet.', '#ff9060'); break;
      case 'vision': if (n.insanity > 1 && rng.chance(0.4)) { g.status(p, 'confuse', 4); } for (var v = 0; v < n.insanity; v++) { var pp = g.spotNear(4, 8) || p, ph = g.spawnFoe('phantom', pp.x, pp.y); ph.aware = 2; ph.model = COY.r3.foeModel(rng.weighted(Ar.def.foes, function (f) { return f[1]; })[0]); } g.log(rng.pick(['The walls are breathing.', 'Something is behind you.', 'You hear your own name, said wrong.', 'They are coming. Are they?']), '#c090ff'); break;
      case 'wild': g.log('The magic in the air discharges through you.', '#c080ff'); g.wild(); break;
      case 'betray': var b = g.allies.filter(function (a) { return a.fickle && !a.dead; })[0]; if (b) { var take = Math.round(p.gold * 0.5); p.gold -= take; b.dead = true; g.log((b.hired ? 'Your hired ' + b.def.n + ' is gone in the night. So is ' : 'Your fellow criminal is gone. So is ') + take + ' of your gold.', '#ff9060'); } break;
      case 'gust': var t = p.eq.offhand; t.lit = false; p.eq.offhand = null; g.recalc(); g.log('A gust snuffs your torch.', '#ff9060'); break;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
