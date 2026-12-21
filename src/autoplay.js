/* Crimes of Yore: autoplay (v0.24). The hero, on his own.

   Click the time indicator in the top bar (or press O) and a small panel drops down: one switch to begin, and five to say how.

     Stop at danger    stop the moment an enemy is seen or heard, and hand the hero back
     Max aggression    hunt whatever is seen and never back off.  OFF IS NOT "weaker": it is careful. It leaves sleepers asleep, creeps up
                       on what has not noticed it and stabs it in the back, lets a blow start and steps out from under it, hits while the
                       enemy recovers, keeps its distance with a bow or a spell, walks back the way it came rather than be surrounded,
                       drinks what it knows will heal, and rests before going on.
     Pick up items     walk to what lies on the floor and take it; open chests
     Use keys          spend keys and lockpicks on locked doors, chests, irons and the way on
     Press on          when a level is done, take the way onward (the fifth switch: without it autoplay explores one level and stops)

   Autoplay knows only what the hero knows. It explores by walking to the nearest edge of what has been seen, opens doors it has found,
   and goes for the way on only once that has been seen. It never steals, never reads or drinks what is not identified, never spends
   gold, and never makes a choice that is the player's: a level-up, an encounter, a conversation stop it until you have chosen.

   Looking after yourself is not a switch: it eats when hungry, drinks when thirsty, binds a bleeding wound, and rests when it is safe to.

   Any movement key, the space bar or a click on the world takes the hero back at once.

   Everything it does, it does through the same calls the keyboard and mouse use: g.goTo, g.attack, g.pickup, g.useDoor, g.usePortal,
   g.useObj, g.useItem, g.cast, g.startRest. Nothing here can do what a player could not. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, UI = COY.ui, G = COY.gfx, A = COY.audio, fl = Math.floor, cos = Math.cos, sin = Math.sin;

  D.AUTO = {
    key: 'o',
    toggles: [
      { id: 'warn', n: 'Warn of enemies', on: 'Stops and warns when one is seen or heard.', off: 'Goes on, whatever comes.' },
      { id: 'bold', n: 'Max aggression', on: 'Hunts all it sees. Never backs off.', off: 'Careful: dodges, kites, retreats, rests.' },
      { id: 'loot', n: 'Pick up items', on: 'Takes what lies about; opens chests.', off: 'Leaves everything where it lies.' },
      { id: 'keys', n: 'Use keys', on: 'Spends keys and picks on locks.', off: 'Leaves locked things locked.' },
      { id: 'press', n: 'Press on', on: 'Takes the way onward when done here.', off: 'Stops when this level is explored.' }],
    def: { warn: 1, bold: 0, loot: 1, keys: 1, press: 0 },
    hear: [12, 4.5],      /* tiles at which something out of sight is heard, in still air: one that is coming for him, one that is merely moving */
    fleeHp: 0.3,          /* careful: below this share of health, get out */
    potionHp: 0.42,       /* drink a known healing draught below this */
    restHp: [0.78, 0.4],  /* rest below this when nothing is near: careful, bold */
    eat: 320, drink: 260, /* hunger and thirst at which it eats and drinks */
    kite: [0.8, 3.0],     /* with a bow or a spell: once he is opening the distance he opens it this much further than he needs; and for this many seconds at most before he turns and looses */
    flee: [6, 20],        /* seconds he will run before he turns and fights, and seconds before he will run again */
    choke: 7,             /* seconds he will spend getting to a narrow place */
    creep: 25, company: 6,/* seconds he will creep after one mark; how near another creature must be for the mark not to be alone */
    gamble: 0.14,         /* below this, with enemies on him and nothing known to heal, he drinks what he cannot name */
    shy: 4.5,             /* careful: how wide a berth he gives what has not noticed him */
    react: 0.0,           /* seconds before it reacts to a blow beginning */
    windUp: 0.33,         /* how long a blow takes to land once begun, less a little: the time there is to get clear */
    margin: 0.12,         /* seconds of safety it wants after its own swing before the enemy can swing again */
    band: [0.12, 0.3],    /* how far outside an enemy's reach it likes to stand while that enemy is ready to strike */
    lootR: 14, lootPress: 7, chase: 18, stuck: 5, speeds: [1, 2, 3, 4], panel: [344, 24, 236, 212], hot: [414, 1, 94, 20] };
  var AU = D.AUTO;
  function set() { var s = COY.settings.auto; if (!s) { s = COY.settings.auto = {}; } AU.toggles.forEach(function (t) { if (s[t.id] === undefined) s[t.id] = AU.def[t.id]; }); if (AU.speeds.indexOf(s.speed) < 0) s.speed = 1; return s; }
  g.autoSet = set;
  var au = g.auto = { on: false, open: false, state: '', why: '', said: -99, flash: 0 };
  function fresh() { au.spent = false; au.locks = false; au.prayed = 0; au.creepOf = null; au.chokeBan = au.fleeBan = au.kiteBan = -9; au.goal = null; au.crumbs = []; au.bad = {}; au.planT = -9; au.stuckT = 0; au.sx = au.sy = -99; au.kiting = false; au.windAt = -9; au.windOf = null; au.floor = g.F && g.F.id; au.lost = 0; au.done = false; au.heardAt = -99; }
  fresh();
  /* a new life, or a loaded one: nothing he was timing in the last one means anything now */
  function reset() { var keep = { on: 1, open: 1, state: 1, why: 1, flash: 1, dist: 1, q: 1, fm: 1 }, k; for (k in au) if (!keep[k]) delete au[k]; au.on = false; au.state = ''; au.why = ''; au.said = -99; fresh(); }

  // ------------------------------------------------------------------ on and off
  function known() { g.foes.forEach(function (e) { if (!e.dead && g.canSee(e)) e._auS = 1; }); }
  /* begun again, he gives another chance to everything he had given up on: you may have moved him, or cleared what stopped him */
  function scrub() { var F = g.F, k, wipe = function (o) { if (!o) return; o._auSkip = 0; o._auTry = 0; o._auIgn = 0; o._auWay = 0; o._auGone = 0; o._auAt = null; o._auFrom = null; }; if (!F) return; g.foes.forEach(wipe); F.items.forEach(wipe); (F.gold || []).forEach(wipe); F.objs.forEach(wipe); F.portals.forEach(wipe); for (k in F.doors) wipe(F.doors[k]); F._auBoss = F._auBoss ? 1 : 0; }
  g.autoplay = function (on, why) { if (on === undefined) on = !au.on; if (on === au.on) return au.on;
    if (on) { if (!g.p || g.run.over) return false; au.on = true; au.why = ''; au.state = 'starting'; fresh(); scrub(); known(); g.log('Autoplay: the hero goes on alone. (Move, or press ' + AU.key.toUpperCase() + ', to take over.)', '#e8c66a'); if (A.fx) A.fx('lever'); }
    else { au.on = false; au.state = ''; au.why = why || ''; var p = g.p; if (p) { p.path = null; p.tgt = null; } g.moveV = null; if (why) { g.log('Autoplay stops: ' + why, '#ffb060'); au.flash = 2.5; } }
    return au.on; };
  function stop(why, alarm) { g.autoplay(false, why); if (alarm && A.fx) A.fx('bolt'); return true; }

  // ------------------------------------------------------------------ what it can see, and what it thinks of it
  function alive(e) { return e && !e.dead && !e.tame && !e.gone; }
  function seen() { var p = g.p, out = []; g.foes.forEach(function (e) { if (!alive(e) || !g.hostile(e)) return; var d = g.dist(e, p), sees = g.canSee(e); if (sees || (e.aware >= 2 && !e.st.sleep && d < 2.6 && g.F.los(p.x, p.y, e.x, e.y))) { e._d = d; if (sees) { e._lx = e.x; e._ly = e.y; } out.push(e); } });   /* what he sees, and whatever is at his throat whether he sees it or not */ out.sort(function (a, b) { return a._d - b._d; }); return out; }
  function awake(e) { return !e.st.sleep; }
  function onto(e) { return e.aware >= 2 && awake(e); }
  function shooter(e) { return e.def.ai === 'ranged' || e.def.ai === 'caster'; }
  function foeReach(e) { return (e.def.reach || 1.15) + (e.def.big ? 0.9 : 0); }
  function myReach(e) { var wd = g.weaponDef(); return (wd.reach || 1.1) + g.skill('reach') * 0.08 + (e && e.def.big ? 0.8 : 0); }
  function bow() { var wd = g.weaponDef(); return !!((wd.ranged && g.findItem(wd.ranged)) || (wd.zap && (g.p.fp >= wd.zap.cost || g.p.d.bloodcast))); }   /* v0.28: a wand looses bolts too */
  function mySpeed() { var p = g.p; return p.d.speed * (p.st.slow ? 0.6 : 1) * (1 - 0.35 * (p.cold || 0)); }
  /* can he get out from under this one's blow at all? He moves for as long as the blow takes to land; it must carry him from where the
     thing likes to stand (nearer, if it is quicker than he is and can press him) to beyond its reach. A slow man in irons with a heavy
     club cannot do it, and does better to stand and trade. */
  function canDodge(e) { var v = mySpeed(), rE = foeReach(e), quick = e.def.spd * (e.st.slow ? 0.5 : 1) > v * 0.98, from = quick ? rE * 0.8 : rE + AU.band[0]; return v * AU.windUp >= rE + 0.58 - from && swingT() + AU.margin < 0.98; }
  function helpless(e) { return !!(e.st.stun || e.st.sleep || e.st.fear || e.st.held || e.st.web); }
  function name(e) { return g.an ? g.an('a ' + e.def.n) : 'a ' + e.def.n; }
  /* how long his own swing ties him up: the weapon's time over his attack speed, as g.attack reckons it */
  function swingT() { var p = g.p, wd = g.weaponDef(), sk = wd.ranged ? 'r_aspd' : 'm_aspd'; return Math.max(0.05, (wd.t || 0.4) / ((p.d.aspd || 1) * (1 + g.skill(sk) * 0.06)) * (p.st.haste ? 0.7 : 1) * (p.st.slow ? 1.4 : 1)) + 0.03; }
  /* how hard a fight this is: the health they would take off him before he could put them all down */
  function odds(list) { var p = g.p, wd = g.weaponDef(), mine = ((wd.dmg ? (wd.dmg[0] + wd.dmg[1]) / 2 : 2) + 1) / Math.max(0.3, wd.t || 0.4) * 0.75, theirs = 0, work = 0; list.forEach(function (e) { theirs += (e.def.dmg[0] + e.def.dmg[1]) / 2 * (e.dmgMul || 1) / 1.5 * 0.7; work += Math.max(1, e.hp) / mine; }); return theirs * work * (list.length > 1 ? 0.6 : 1) / Math.max(1, p.hp); }
  function spell(target, d) { var p = g.p, i; if (!g.spells || !g.spells.length) return false; for (i = 0; i < g.spells.length; i++) { var sp = g.spells[i]; if (!sp || sp.id === 'terrify' || sp.id === 'raise') continue; if (sp.id === 'mend') { if (p.hp < p.d.maxHp * 0.5 && p.fp >= sp.fp) { if (g.cast(i)) return true; } continue; } if (!target || d > 6.5) continue; if (sp.hp ? p.hp > p.d.maxHp * 0.6 : p.fp >= sp.fp) { p.ang = g.angTo(p, target); p.tgt = null; if (g.cast(i)) return true; } } return false; }
  function hasSpell() { var p = g.p; return !!(g.spells && g.spells.some(function (sp) { return sp && sp.id !== 'terrify' && sp.id !== 'raise' && sp.id !== 'mend' && !sp.hp && p.fp >= sp.fp; })); }

  /* a walk asked for by autoplay does not fill the log with 'You see no way to get there': it tries, and if there is no way it thinks again */
  function go(x, y, then, st) { g.noWay = g.run.time; g.wetWay = g.run.time; return g.goTo(x, y, then, st); }
  /* something he has given up on is left alone, unless it is on him: nothing that is biting him is ever ignored */
  function fair(e) { return (e.aware >= 2 && !e.st.sleep && e._d < 2.2 && g.F.los(g.p.x, g.p.y, e.x, e.y)) || (!e._auSkip && !(e._auIgn > g.run.time)); }
  // ------------------------------------------------------------------ moving without a path: one step, by hand
  function clearAt(x, y) { var F = g.F, i = fl(y) * F.n + fl(x); if (!F.free(x, y, 0.3)) return false; if (F.deep && F.deep[i] && g.canSwim && !g.canSwim()) return false; return !peril(i); }
  function peril(i) { var F = g.F, P = F.perils, k; if (!P) return false; for (k = 0; k < P.length; k++) { var q = P[k]; if (q.gone || !q.seen || !/lava|vent|telepad|fairyring|boulder/.test(q.type)) continue; if (fl(q.y) * F.n + fl(q.x) === i) return true; } return false; }
  /* a step directly away from a point, or as near to directly away as the room allows */
  function away(x, y, far) { var p = g.p, a0 = Math.atan2(p.y - y, p.x - x), turns = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9], i; for (i = 0; i < turns.length; i++) { var a = a0 + turns[i], vx = cos(a), vy = sin(a); if (clearAt(p.x + vx * 0.55, p.y + vy * 0.55) && (!far || clearAt(p.x + vx * 1.1, p.y + vy * 1.1))) { g.moveV = { x: vx, y: vy }; p.path = null; p.tgt = null; return true; } } return false; }
  function toward(e) { var p = g.p, d = g.dist(e, p) || 1; g.moveV = { x: (e.x - p.x) / d, y: (e.y - p.y) / d }; p.path = null; p.tgt = null; }
  function face(e) { g.p.ang = g.angTo(g.p, e); }
  function wait() { g.waiting = true; }
  /* back the way he came: the trail of where he has stood leads through doors and round corners, which is where one man can hold many */
  function crumb() { var p = g.p, c = au.crumbs, l = c[c.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 1.1) { c.push({ x: fl(p.x) + 0.5, y: fl(p.y) + 0.5, n: narrow(fl(p.x), fl(p.y)) }); if (c.length > 80) c.shift(); } }
  /* a narrow place: stone on both sides of him, so that nothing can come round */
  function narrow(x, y) { var F = g.F, n = F.n, w = function (ax, ay) { if (ax < 0 || ay < 0 || ax >= n || ay >= n) return true; var i = ay * n + ax; return !!(F.wall[i] || F.block[i]); }; return (w(x - 1, y) && w(x + 1, y)) || (w(x, y - 1) && w(x, y + 1)); }
  function toChoke(list) { var p = g.p, c = au.crumbs, i, k; for (i = c.length - 1; i >= Math.max(0, c.length - 16); i--) { var q = c[i]; if (!q.n) continue; var ok = true; for (k = 0; ok && k < list.length; k++) if (Math.hypot(q.x - list[k].x, q.y - list[k].y) < Math.hypot(q.x - p.x, q.y - p.y) + 0.4) ok = false; if (!ok) continue; if (Math.hypot(q.x - p.x, q.y - p.y) < 0.4) return false; if (p.path && p.path.au === q) return true; if (go(q.x, q.y, null, 0.25)) { p.tgt = null; p.path.au = q; return true; } } return false; }
  /* where to go to be away from them: of the tiles a few steps off, the one farthest from every blade, reached without passing under one.
     Nothing better than where he stands means he is cornered, and he is told so. */
  function fleeTile(list) { var F = g.F, n = F.n, p = g.p, sx = fl(p.x), sy = fl(p.y), R = 6, W = 2 * R + 1, mark = au.fm || (au.fm = new Uint8Array(W * W)), q = [], head = 0, best = null, bs = -1e9, k, swim = !g.canSwim || g.canSwim();
    function dm(x, y) { var m = 99, j; for (j = 0; j < list.length; j++) { var dd = Math.hypot(x - list[j].x, y - list[j].y) - foeReach(list[j]); if (dd < m) m = dd; } return m; }
    function pass(x, y) { if (x < 0 || y < 0 || x >= n || y >= n) return false; var i = y * n + x, dr = F.doors[i]; if (!F.seen[i] || F.wall[i] || F.block[i] || (dr && dr.state !== 'open') || (!swim && F.deep && F.deep[i]) || peril(i)) return false; return F.free(x + 0.5, y + 0.5, 0.3); }
    if (!list.length) return null; var d0 = dm(p.x, p.y); mark.fill(0); mark[R * W + R] = 1; q.push([sx, sy, 0, d0, -1]);
    while (head < q.length) { var c = q[head++], cx = c[0], cy = c[1], cs = c[2], cm = c[3];
      if (cs > 0) { var sc = Math.min(cm, 6) - cs * 0.12; if (sc > bs) { bs = sc; best = c; } } if (cs >= 7) continue;
      for (k = 0; k < 8; k++) { var nx = cx + DX[k], ny = cy + DY[k]; if (Math.abs(nx - sx) > R || Math.abs(ny - sy) > R) continue; var mi = (ny - sy + R) * W + nx - sx + R; if (mark[mi]) continue; if (!pass(nx, ny)) continue; if (k > 3 && (!pass(cx + DX[k], cy) || !pass(cx, cy + DY[k]))) continue;
        var m = dm(nx + 0.5, ny + 0.5); if (m < 0.45 && m <= cm) continue;   /* not under a blade, unless it is the way out from under one */
        mark[mi] = 1; q.push([nx, ny, cs + 1, m, head - 1]); } }
    if (!best || best[3] <= d0 + 0.5) return null;
    /* the way there is his own: the short way might run straight past the thing he is getting away from */
    var chain = [], c2 = best; while (c2 && c2[4] >= 0) { chain.unshift(c2); c2 = q[c2[4]]; } var w = chain[Math.min(1, chain.length - 1)], w0 = chain[0]; if (w !== w0 && !(clearAt((p.x + w[0] + 0.5) / 2, (p.y + w[1] + 0.5) / 2) && w0[3] >= Math.min(0.45, d0))) w = w0;
    return { x: best[0] + 0.5, y: best[1] + 0.5, m: best[3], wx: w[0] + 0.5, wy: w[1] + 0.5 }; }
  function retreat(list) { var p = g.p, c = au.crumbs, i, k; for (i = c.length - 1; i >= 0; i--) { var q = c[i], ok = Math.hypot(q.x - p.x, q.y - p.y) > 2.2; for (k = 0; ok && k < list.length; k++) if (Math.hypot(q.x - list[k].x, q.y - list[k].y) < Math.hypot(p.x - list[k].x, p.y - list[k].y) + 0.6) ok = false; if (ok) { c.length = i + 1; if (go(q.x, q.y, null, 0.4)) { p.tgt = null; p.path.au = 'retreat'; return true; } } } var e = list[0]; return e ? away(e.x, e.y, true) : false; }

  // ------------------------------------------------------------------ looking after himself
  function nearThreat(r) { var p = g.p; return g.foes.some(function (e) { return alive(e) && g.hostile(e) && onto(e) && g.dist(e, p) < r; }); }
  function care(list) { var p = g.p, d = p.d, s = set(), it, hot = list.some(onto);
    if (p.hp < d.maxHp * AU.potionHp) { it = p.inv.filter(function (q) { return D.ITEMS[q.k].cls === 'potion' && g.run.known[q.k] && /heal/.test(q.k); })[0]; if (it && g.run.time - (au.quaffT || -9) > 3) { au.quaffT = g.run.time; au.state = 'drinking a draught'; g.useItem(it); return true; } if (spell(null, 99)) return true; }
    if (hot && p.hp < d.maxHp * AU.gamble && g.run.time - (au.quaffT || -9) > 3) { it = p.inv.filter(function (q) { return D.ITEMS[q.k].cls === 'potion' && !g.run.known[q.k] && !(q.bknown && q.buc < 0); })[0]; if (it) { au.quaffT = g.run.time; au.state = 'drinking what he cannot name'; g.log('Autoplay: nothing else for it.', '#e8c66a'); g.useItem(it); return true; } }
    if (p.hp < Math.max(6, d.maxHp / 7) && p.prayT !== undefined && p.prayT <= 200 && (p.luckV || 0) >= 0 && (p.sin || 0) < 3 && !p.damned && !g.flag('atheist') && !au.prayed) { au.prayed = 1; au.state = 'praying'; if (g.pray(false)) return true; }
    if (p.st.sick && g.sickCure && (!hot || g.sickStage() >= 2) && g.sickCure()) { au.state = 'treating the sickness'; return true; }   /* v0.27 */
    if (hot) return false;
    /* the books that came out of his own locker: until they are read he knows nothing of what he studied */
    it = p.inv.filter(function (q) { return q.own && D.ITEMS[q.k].cls === 'book'; })[0]; if (it && !nearThreat(8) && (it._auTry = (it._auTry || 0) + 1) < 4) { au.state = 'reading his own book'; g.useItem(it); return true; }
    if (p.st.bleed) { it = g.findItem('bandage'); if (it) { au.state = 'binding a wound'; g.useItem(it); return true; } }
    if (p.nut < AU.eat) { it = p.inv.filter(function (q) { return D.ITEMS[q.k].cls === 'food' && !(q.bknown && q.buc < 0); })[0]; if (it && g.run.time - (au.ateT || -9) > 4) { au.ateT = g.run.time; au.state = 'eating'; g.useItem(it); return true; } }
    if (p.water !== undefined && p.water < AU.drink) { it = p.inv.filter(function (q) { var dd = D.ITEMS[q.k]; return dd.drink || q.k === 'water'; })[0]; if (it && g.run.time - (au.drankT || -9) > 4) { au.drankT = g.run.time; au.state = 'drinking'; g.useItem(it); return true; } }
    /* rest: only with nothing after him, only if he will not starve doing it */
    var want = p.hp < d.maxHp * AU.restHp[s.bold ? 1 : 0] || (!s.bold && g.spells && g.spells.length && p.fp < d.maxFp * 0.4);
    if (want && !nearThreat(14) && !(p.nut < 150 && !p.inv.some(function (q) { return D.ITEMS[q.k].cls === 'food'; })) && g.run.time - (au.restAt || -99) > 20) { au.restAt = g.run.time; if (g.startRest()) { au.state = 'resting'; return true; } }
    return false; }

  // ------------------------------------------------------------------ fighting, boldly
  function bold(list) { var p = g.p, t = null, i; for (i = 0; i < list.length; i++) { var e = list[i]; if (!fair(e) || e._d > AU.chase) continue; if (onto(e) || e._d < 9) { t = e; break; } } if (!t) return false;
    au.state = 'fighting ' + t.def.n; if (g.F.los(p.x, p.y, t.x, t.y) && spell(t, t._d)) return true;
    if (au.lt === t && Math.abs(g.run.time - au.ltT) < 1e-9) { if (++au.ltN > 120) { t._auIgn = g.run.time + 20; p.tgt = null; au.ltN = 0; return false; } } else { au.lt = t; au.ltT = g.run.time; au.ltN = 0; }
    p.tgt = t; return true; }

  // ------------------------------------------------------------------ fighting, carefully
  function careful(list) { list = list.filter(fair); var p = g.p, F = g.F, hot = list.filter(onto), cold = list.filter(function (e) { return !onto(e); }), i;
    if (!hot.length) { /* nothing has noticed him. Sleepers are left asleep. What is awake and near is crept up on. */
      var mark = cold.filter(function (e) { return awake(e) && !e.def.boss && !e._auSkip && !(e._auIgn > g.run.time) && e._d < 9 && F.los(p.x, p.y, e.x, e.y); })[0];
      if (!mark) return false;
      /* only one that is alone, that he can expect to beat, and only when he is whole: a knife in the back of one of five is not careful */
      var company = g.foes.filter(function (e) { return e !== mark && alive(e) && g.hostile(e) && e._auS && Math.hypot((e._lx || e.x) - mark.x, (e._ly || e.y) - mark.y) < AU.company; }).length;
      if (company || odds([mark]) > 0.7 || p.hp < p.d.maxHp * 0.6) { mark._auIgn = g.run.time + 12; return false; }
      if (au.creepOf !== mark) { au.creepOf = mark; au.creepT = g.run.time; } if (g.run.time - au.creepT > AU.creep) { mark._auIgn = g.run.time + 30; p.tgt = null; return false; }
      au.state = 'creeping up on ' + mark.def.n; p.sneak = !p.mount; p.tgt = mark; return true; }
    var near = hot[0], fast = 0, close = hot.filter(function (e) { return e._d < 6; }); hot.forEach(function (e) { if (!shooter(e)) fast = Math.max(fast, e.def.spd * (e.st.slow ? 0.5 : 1)); });
    /* Running is only worth it if it gets him somewhere: he must be clearly the quicker, and he gives it a few seconds. If they are still
       on him after that, he turns: a cornered man who keeps running only dies tired. */
    var canRun = mySpeed() > fast * 1.2 || near._d > 6, bad = p.hp < p.d.maxHp * AU.fleeHp || odds(close.length ? close : [near]) > 1.25, now = g.run.time;
    if (bad && canRun && !(au.fleeBan > now)) { if (!(au.fleeFrom > now - AU.flee[0] - 1)) au.fleeFrom = now; if (now - au.fleeFrom > AU.flee[0]) { au.fleeBan = now + AU.flee[1]; bad = false; } } else bad = false;
    /* 1. a blow is beginning within reach of him: get out from under it */
    var wind = null; for (i = 0; i < hot.length; i++) { var e = hot[i]; if (!shooter(e) && e.wind > 0 && e._d <= foeReach(e) + 0.55 && canDodge(e)) { wind = e; break; } }
    if (wind) { if (au.windOf !== wind || g.run.time - au.windAt > 1.2) { au.windOf = wind; au.windAt = g.run.time; } if (g.run.time - au.windAt >= AU.react) { au.state = 'stepping out from under ' + wind.def.n; if (away(wind.x, wind.y)) return true; } else { wait(); return true; } }
    /* 2. hurt, or outmatched: go back the way he came, if he can outpace them */
    if (bad) { au.state = p.hp < p.d.maxHp * AU.fleeHp ? 'getting out, hurt' : 'falling back: too many'; if (retreat(hot)) return true; au.fleeBan = now + AU.flee[1]; }
    /* 3. with a bow or a spell: keep the distance and loose. A shot is safe if it is away before the nearest blade can be on him. If it is
       not, and he is clearly the quicker, he opens the distance first (round them, if the room allows: not into a corner); if he cannot,
       he does what a swordsman does, below: stays a step outside its reach, lets it swing at air, and looses while it recovers. */
    if (bow() || hasSpell()) { var melee = hot.filter(function (e) { return !shooter(e); })[0], dn = melee ? melee._d : 99, shootD = melee ? foeReach(melee) + 0.3 + fast * swingT() : 0, unsafe = !!melee && dn < shootD, pays = !!melee && mySpeed() > fast * 1.25;
      if (pays && !(au.kiteBan > now) && (au.kiting ? dn < shootD + AU.kite[0] : unsafe)) { if (!au.kiting) { au.kiting = true; au.kiteFrom = now; au.kiteAt = -9; }
        if (now - au.kiteFrom > AU.kite[1]) au.kiteBan = now + swingT() + 0.25;
        else { au.state = 'keeping ' + melee.def.n + ' at a distance'; var kw = au.kiteW; if (!kw || now - au.kiteAt > 0.2 || Math.hypot(kw.wx - p.x, kw.wy - p.y) < 0.3) { kw = au.kiteW = fleeTile(hot.filter(function (e) { return !shooter(e); })); au.kiteAt = now; }
          if (kw) { var kd = Math.hypot(kw.wx - p.x, kw.wy - p.y) || 1; g.moveV = { x: (kw.wx - p.x) / kd, y: (kw.wy - p.y) / kd }; p.path = null; p.tgt = null; return true; } au.kiteBan = now + 2.5; } }
      au.kiting = false; au.kiteW = null;
      if (!unsafe || !canDodge(melee) || melee.cd > swingT() + AU.margin) { var t = hot.filter(function (e) { return F.los(p.x, p.y, e.x, e.y); })[0] || near; au.state = 'loosing at ' + t.def.n;
        if (F.los(p.x, p.y, t.x, t.y)) { if (spell(t, t._d)) return true; if (bow() && t._d <= 9) { face(t); p.path = null; p.tgt = null; g.attack(); wait(); return true; } } if (bow()) { p.tgt = t; return true; } } }
    /* 4. more than one blade coming: get to a narrow place first, where they must come one at a time */
    var blades = hot.filter(function (e) { return !shooter(e) && e._d < 8; });
    if (blades.length >= 2 && !narrow(fl(p.x), fl(p.y)) && !(au.chokeBan > now)) { if (!(au.chokeFrom > now - AU.choke - 2)) au.chokeFrom = now; if (now - au.chokeFrom > AU.choke) au.chokeBan = now + 15; else if (toChoke(hot)) { au.state = 'falling back to a narrow place'; return true; } }
    var held = blades.length >= 2 && narrow(fl(p.x), fl(p.y));
    /* 5. blade to blade, one at a time */
    var t2 = near, rE = foeReach(t2), rM = myReach(t2), d2 = t2._d, others = hot.filter(function (e) { return e !== t2 && !shooter(e) && e._d < foeReach(e) + 1.3 && e.cd < swingT() + 0.25; });
    au.state = 'fighting ' + t2.def.n;
    if (shooter(t2) || helpless(t2) || (rM > rE + 0.75 && !bow())) { p.tgt = t2; return true; }                 /* an archer is run down; a helpless thing is struck; a longer weapon strikes first */
    if (others.length >= 1 && !held && canRun && au.crumbs.length > 2 && !(au.fleeBan > now)) { au.state = 'drawing them out one at a time'; if (retreat(hot)) return true; }
    if (!canDodge(t2)) { p.tgt = t2; return true; }                                                 /* no dancing to be done with this one: stand and trade */
    var need = swingT() + AU.margin + (bow() ? 0 : Math.max(0, d2 - rM) / Math.max(0.5, mySpeed()));
    if (t2.cd > need) { if ((bow() || d2 <= rM) && F.los(p.x, p.y, t2.x, t2.y)) { face(t2); p.path = null; p.tgt = null; g.attack(); wait(); } else toward(t2); return true; }   /* it has just struck and is recovering, and there is time: now */
    /* otherwise keep just outside its reach, so that when it begins its blow he is one short step from safety. If there is nowhere to step, trade blows. */
    var room = clearAt(p.x + (p.x - t2.x) / (d2 || 1) * 0.6, p.y + (p.y - t2.y) / (d2 || 1) * 0.6);
    if (d2 < rE + AU.band[0]) { if (room && away(t2.x, t2.y)) { face(t2); return true; } p.tgt = t2; return true; }
    if (d2 <= rE + AU.band[1] + 0.6) { face(t2); wait(); return true; }
    /* let it come to him. But a thing that will not come (behind bars, across water, or simply not coming) is gone to, and if it cannot be got at it is left */
    if (au.baitOf !== t2) { au.baitOf = t2; au.baitT = g.run.time; au.baitD = d2; } else if (d2 < au.baitD - 0.4) { au.baitT = g.run.time; au.baitD = d2; }
    if (g.run.time - au.baitT > 3) { if (g.run.time - au.baitT > 7) { t2._auIgn = g.run.time + 15; au.baitOf = null; p.tgt = null; return false; } p.tgt = t2; return true; }
    if (d2 > 7) { p.tgt = t2; return true; } face(t2); wait(); return true; }

  // ------------------------------------------------------------------ taking things
  function jailKit() { var F = g.F, p = g.p, LK = F.jail && F.jail.locker, C = F.jail && F.jail.c; if (!LK || LK.open || !C) return false; if (p.x > C.x && p.y > C.y && p.x < C.x + C.w && p.y < C.y + C.h) return false; if (nearThreat(6)) return false;
    au.state = 'fetching his things from the locker'; if (g.dist(LK.at, p) < 1.2 || g.dist(LK, p) < 1.7) { g.openLocker(); p.path = null; return true; } if (p.path && p.path.au === 'locker') return true; if (go(LK.at.x, LK.at.y, null, 0.6)) { p.path.au = 'locker'; return true; } return false; }
  function loot(R) { var p = g.p, F = g.F, s = set(), best = null, bd = R || AU.lootR, i;
    if (p.d.burden) return false;
    for (i = 0; i < F.items.length; i++) { var q = F.items[i], it = q.it; if (q._auSkip || it.shop || it.owner || (it.bknown && it.buc < 0)) continue; if (!F.seen[fl(q.y) * F.n + fl(q.x)]) continue; var d = g.dist(q, p); if (d < bd) { bd = d; best = q; } }
    for (i = 0; i < F.objs.length; i++) { var o = F.objs[i]; if (o.type !== 'chest' || o.open || o.gone || o._auSkip) continue; if (!F.seen[fl(o.y) * F.n + fl(o.x)]) continue; var d2 = g.dist(o, p) + 1; if (d2 < bd) { bd = d2; best = o; } }
    var gold = F.gold || []; for (i = 0; i < gold.length; i++) { var gq = gold[i]; if (gq._auSkip || !F.seen[fl(gq.y) * F.n + fl(gq.x)]) continue; var d3 = g.dist(gq, p); if (d3 < bd) { bd = d3; best = gq; } }
    if (!best) return false;
    /* v0.25: a thing he has stood a second and a half short of, without moving, he cannot get at: it is left */
    var fr = best._auFrom, nowL = g.run.time; if (fr && nowL - fr.c < 0.3 && Math.hypot(fr.x - p.x, fr.y - p.y) < 0.15) { fr.c = nowL; if (nowL - fr.t > 1.5) { best._auSkip = 1; return false; } } else best._auFrom = { x: p.x, y: p.y, t: nowL, c: nowL };
    if (best.v !== undefined && !best.it) { au.state = 'picking up coin'; best._auTry = (best._auTry || 0) + 1; if (best._auTry > 400) { best._auSkip = 1; return false; } if (p.path && p.path.au === best) return true; if (go(best.x, best.y, null, 0.15)) { p.path.au = best; return true; } best._auSkip = 1; return false; }
    if (best.type === 'chest') { au.state = 'opening a chest'; if (g.dist(best, p) < 1.4) { p.path = null; best._auTry = (best._auTry || 0) + 1; if (best._auTry > 3) { best._auSkip = 1; return false; } if (best.lock && !s.keys) { best._auSkip = 1; return false; } if (!g.useObj(best)) best._auSkip = 1; return true; } if (p.path && p.path.au === best) return true; if (go(best.x, best.y, null, 1.1)) { p.path.au = best; return true; } best._auSkip = 1; return false; }
    au.state = 'picking up ' + (g.itemName ? g.itemName(best.it) : 'something');
    if (g.dist(best, p) < 0.9) { p.path = null; best._auTry = (best._auTry || 0) + 1; var n0 = F.items.length; if (best._auTry > 2 || !g.pickup() || (F.items.length === n0 && F.items.indexOf(best) >= 0 && best._auTry > 1)) best._auSkip = 1; return true; }
    if (p.path && p.path.au === best) return true; if (go(best.x, best.y, null, best.v !== undefined ? 0.2 : 0.5)) { p.path.au = best; return true; } best._auSkip = 1; return false; }

  // ------------------------------------------------------------------ exploring: to the nearest edge of what is known
  /* a cell key is used up by the lock it opens. One is kept back for the way on, once he has seen that the way on wants one. */
  function keyCount(k) { return g.p.inv.reduce(function (a, it) { return a + (it.k === k ? (it.q || 1) : 0); }, 0); }
  function kept(k) { var F = g.F, ex = F.exit; return ex && !ex.open && ex.lock === 'key' && ex.key === k && ex.found !== false && F.seen[fl(ex.y) * F.n + fl(ex.x)] ? 1 : 0; }
  function spare(k) { return keyCount(k) - (k === 'cellkey' ? kept(k) : 0) > 0; }
  /* locked doors wait until there is nothing else left to look at (au.locks): what is behind them may not be worth the key */
  function canOpen(d) { var s = set(); if (!d.found || (d._auTry || 0) > 4) return false; if (d.imp) return (d._auTry || 0) < 2; if (d.state === 'closed') return true; if (d.state === 'locked') return !!s.keys && !!au.locks && !!((d.key && spare(d.key)) || g.findItem('lockpick') || g.findItem('skeletonkey')); return false; }
  var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  /* careful: where things lie or stand that have not noticed him, he goes round, if there is a way round */
  function shyOf() { var out = [], p = g.p; if (set().bold) return out; g.foes.forEach(function (e) { if (alive(e) && g.hostile(e) && e._auS && !onto(e) && e._lx !== undefined && Math.hypot(e._lx - p.x, e._ly - p.y) > AU.shy + 0.5) out.push(e); }); return out; }
  function plan() { var shy = shyOf(), r = shy.length ? search(shy) : null; r = r || search(null); if (!r && !au.locks && set().keys) { au.locks = true; r = search(null); } return r; }
  function search(shy) { var F = g.F, n = F.n, N = n * n, p = g.p, sn = F.seen, swim = !g.canSwim || g.canSwim(), R2 = AU.shy * AU.shy, k2;
    if (!au.dist || au.dist.length !== N) { au.dist = new Int16Array(N); au.q = new Int32Array(N); }
    var dist = au.dist, q = au.q, head = 0, tail = 0, s0 = fl(p.y) * n + fl(p.x), best = null, bc = 1e9, d, k;
    function shut(x, y) { if (x < 0 || y < 0 || x >= n || y >= n) return true; var i = y * n + x, dr = F.doors[i]; return !!(F.wall[i] || F.block[i] || (dr && dr.state !== 'open')); }
    dist.fill(-1); dist[s0] = 0; q[tail++] = s0;
    while (head < tail) { var c = q[head++], cx = c % n, cy = (c - cx) / n, cd = dist[c]; if (cd >= bc) break;
      if (!au.bad[c]) for (k = 0; k < 4; k++) { var ux = cx + DX[k], uy = cy + DY[k]; if (ux < 0 || uy < 0 || ux >= n || uy >= n) continue; if (!sn[uy * n + ux]) { if (cd < bc) { bc = cd; best = { x: cx + 0.5, y: cy + 0.5, i: c, edge: uy * n + ux }; } break; } }
      for (d = 0; d < 8; d++) { var nx = cx + DX[d], ny = cy + DY[d]; if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue; var i = ny * n + nx; if (dist[i] !== -1 || !sn[i] || F.wall[i]) continue; var dr = F.doors[i];
        if (dr && dr.state !== 'open') { if (d < 4 && !au.bad[i] && canOpen(dr) && cd + 2 < bc) { bc = cd + 2; best = { x: cx + 0.5, y: cy + 0.5, i: c, door: dr, di: i }; } continue; }
        if (F.block[i]) continue; if (!swim && F.deep && F.deep[i]) continue; if (peril(i)) continue;
        if (shy) { var near2 = false; for (k2 = 0; k2 < shy.length; k2++) { var ddx = nx + 0.5 - shy[k2]._lx, ddy = ny + 0.5 - shy[k2]._ly; if (ddx * ddx + ddy * ddy < R2) { near2 = true; break; } } if (near2) continue; }
        if (d > 3 && (shut(cx + DX[d], cy) || shut(cx, cy + DY[d]))) continue;
        dist[i] = cd + 1; q[tail++] = i; } }
    return best; }
  function explore() { var p = g.p, F = g.F, gl = au.goal;
    if (gl && gl.F === F) {
      if (gl.door) { if (gl.door.state === 'open' || F.doors[gl.di] !== gl.door) gl = au.goal = null;   /* open, or no longer there at all: cleared away, or broken down */
        else if ((gl.door._auTry || 0) > 6) { au.bad[gl.di] = 1; gl = au.goal = null; }
        else if (Math.hypot(gl.door.x + 0.5 - p.x, gl.door.y + 0.5 - p.y) < 1.5) { p.path = null; gl.door._auTry = (gl.door._auTry || 0) + 1; au.state = gl.door.imp ? 'clearing the way' : gl.door.state === 'locked' ? 'working at a lock' : 'opening a door'; if (!g.useDoor(gl.door) && !p.act) { if (gl.door._auTry > 2) au.bad[gl.di] = 1; au.goal = null; } return true; } }
      else if (F.seen[gl.edge] || Math.hypot(gl.x - p.x, gl.y - p.y) < 0.45) { if (!F.seen[gl.edge]) au.bad[gl.i] = 1; gl = au.goal = null; }   /* reached, and still cannot see past it: there is nothing there to see */
      if (gl && p.path && p.path.au === gl) { au.state = gl.door ? 'going to a door' : 'exploring'; return true; } }
    if (au.spent) return false;                         /* he has given this level up: what is left of it he cannot get to */
    /* choose an edge and set off for it. An edge he turns out to be standing on, or cannot walk to, is struck off and the next is tried, at once. */
    for (var tries = 0; tries < 24; tries++) { gl = plan(); if (!gl) return false; gl.F = F;
      if (Math.hypot(gl.x - p.x, gl.y - p.y) < 0.3 && !gl.door) { au.bad[gl.i] = 1; continue; }
      if (gl.door && Math.hypot(gl.door.x + 0.5 - p.x, gl.door.y + 0.5 - p.y) < 1.5) { au.goal = gl; return explore(); }
      if (go(gl.x, gl.y, null, gl.door ? 0.35 : 0.3)) { au.goal = gl; p.path.au = gl; au.state = gl.door ? 'going to a door' : 'exploring'; return true; }
      au.bad[gl.door ? gl.di : gl.i] = 1; }
    au.goal = null; wait(); return true; }

  // ------------------------------------------------------------------ the way on
  function blockedBy() { var p = g.p, F = g.F, n = F.n, x = fl(p.x), y = fl(p.y), k, best = null, bd = 1.45; for (k = 0; k < 4; k++) { var d = F.doors[(y + DY[k]) * n + x + DX[k]]; if (!d || !d.imp || d.state === 'open') continue; var dd = Math.hypot(d.x + 0.5 - p.x, d.y + 0.5 - p.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  /* the way on wants a key, and he has none: it is on somebody. Those he has seen and left alone are looked up again, nearest first. */
  function hunt() { var p = g.p, best = null, bd = 1e9; g.foes.forEach(function (e) { if (!alive(e) || !g.hostile(e) || !e._auS || e.def.boss || e._auGone) return; var d = Math.hypot((e._lx !== undefined ? e._lx : e.x) - p.x, (e._ly !== undefined ? e._ly : e.y) - p.y); if (d < bd) { bd = d; best = e; } }); if (!best) return false;
    au.state = 'looking for the key on ' + best.def.n; best._auSkip = 0; best._auIgn = 0; if (g.canSee(best)) { p.tgt = best; return true; }
    var lx = best._lx !== undefined ? best._lx : best.x, ly = best._ly !== undefined ? best._ly : best.y; if (Math.hypot(lx - p.x, ly - p.y) < 2.2) { best._auGone = 1; return hunt(); } if (p.path && p.path.au === best) return true; if (go(lx, ly, null, 1.5)) { p.path.au = best; return true; } best._auGone = 1; return hunt(); }
  function goUse(o, reach, use, what) { var p = g.p, d = g.dist(o, p), now = g.run.time; au.state = what; if (d < reach) { p.path = null; o._auTry = (o._auTry || 0) + 1; return use(); } if (p.path && p.path.au === o) return true;
    /* he has walked as near as the floor lets him and is still short: he reaches for it if it is nearly in reach, and otherwise it cannot be got at from here */
    if (o._auAt && Math.hypot(o._auAt.x - p.x, o._auAt.y - p.y) < 0.3) { if (now - o._auAt.t > 1.2) { if (d < reach + 0.9) { p.path = null; o._auTry = (o._auTry || 0) + 1; return use(); } return false; } } else o._auAt = { x: p.x, y: p.y, t: now };
    if (go(o.x, o.y, null, reach * 0.8)) { p.path.au = o; return true; } return false; }
  /* final: the level has nothing more to show. Until then a way on that cannot yet be taken is simply not taken, and he goes on looking
     (for the lever, the key, the thing that holds it). Once there is nothing more to find, whatever still stops him is said, and he stops. */
  function onward(final) { var p = g.p, F = g.F, s = set(), ex = F.exit, n = F.n, sn = F.seen, sees = function (o) { return o && o.found !== false && !!sn[fl(o.y) * n + fl(o.x)]; }, no = function (why, alarm) { return final ? stop(why, alarm) : false; }, take = function (o, what) { return goUse(o, 1.5, function () { g.usePortal(o); return true; }, what); };
    var stair = F.portals.filter(function (q) { return q.stair && q.kind === 'up' && q.open && sees(q) && (q._auTry || 0) < 6; })[0];
    if (!ex || !sees(ex)) { if (stair) return take(stair, 'taking the stair') || no('the stair cannot be reached.'); return no(ex ? 'this level is explored, and the way on has not been found. Search (X) for what is hidden.' : 'this place goes no further. The way on is back the way you came.'); }
    if (ex.open) { var o = stair && g.dist(stair, p) < g.dist(ex, p) ? stair : ex; if ((o._auTry || 0) > 6) return no('the way on will not open.'); return take(o, 'taking the way on') || no('there is no way to reach the way on.'); }
    if (stair) return take(stair, 'taking the stair') || no('there is no way to reach the stair.');
    if (ex.lock === 'lever') { var lv = F.objs.filter(function (q) { return q.type === 'lever' && q.portal === ex; })[0] || F.objs.filter(function (q) { return q.type === 'lever'; })[0]; if (lv && sees(lv) && (lv._auTry || 0) < 4) return goUse(lv, 1.5, function () { g.useObj(lv); return true; }, 'going to the lever') || no('the lever cannot be reached.'); return no('the way on is bolted, and its lever has not been found.'); }
    if (ex.lock === 'boss') { var b = g.foes.filter(function (e) { return alive(e) && e.def.boss; })[0]; if (!b) { if ((ex._auTry || 0) > 6) return no('the way on is barred, and nothing here seems to hold it.'); return take(ex, 'taking the way on') || no('there is no way to reach the way on.'); }
      if (!(b._auS || g.canSee(b))) return no('the way on is barred while ' + b.def.n + ' lives, and it has not been found.');
      if (!s.bold && !F._auBoss) { F._auBoss = 1; return stop('the way on is held by ' + b.def.n + '. Begin again to go and fight.', true); }
      au.state = 'going to fight ' + b.def.n; if (g.canSee(b) && g.dist(b, p) < 9) { b._auSkip = 0; b._auIgn = 0; p.tgt = b; return true; } if (p.path && p.path.au === b) return true; if (go(b._lx || b.x, b._ly || b.y, null, 2)) { p.path.au = b; return true; } return no('there is no way to reach ' + b.def.n + '.'); }
    if (ex.lock === 'secret') return no('the way on is hidden. Search (X) near it.');
    var key = ex.lock === 'key' ? ex.key : ex.lock === 'pick' ? null : ex.lock, have = (key && g.findItem(key)) || g.findItem('lockpick') || g.findItem('skeletonkey');
    if (!s.keys) return no('the way on is locked, and autoplay is not to use keys.'); if (!have && final && key && hunt()) return true; if (!have) return no('the way on is locked' + (key && D.ITEMS[key] ? ': it wants the ' + D.ITEMS[key].n + '.' : ', and there is nothing to pick it with.'));
    if ((ex._auTry || 0) > 8) return no('the lock on the way on will not give.');
    return take(ex, 'working at the lock on the way on') || no('there is no way to reach the way on.'); }

  // ------------------------------------------------------------------ hearing
  var COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  /* What is heard: something out of sight that has noticed him and is coming (from a long way off), or anything moving close by. Each
     creature is heard once: after that he knows it is there. */
  function hearing() { var p = g.p, a = g.air ? g.air() : null, hush = a && a.hush ? a.hush : 1, found = null; if (g.run.time - au.heardAt < 0.5) return null; au.heardAt = g.run.time;
    g.foes.forEach(function (e) { if (!alive(e) || !g.hostile(e) || e.st.sleep || g.canSee(e)) { if (e) { e._ax = e.x; e._ay = e.y; } return; } var moved = e._ax !== undefined && Math.hypot(e.x - e._ax, e.y - e._ay) > 0.12; e._ax = e.x; e._ay = e.y; if (!moved || e._auH) return;
      var d = g.dist(e, p), quiet = /stealth|ghost|spider/.test(e.def.tags || '') ? 0.5 : 1, r = (e.aware >= 2 ? AU.hear[0] : AU.hear[1]) * hush * quiet * (e.def.big ? 1.4 : 1); if (d < r && (!found || d < found._d)) { e._d = d; found = e; } });
    if (!found) return null; found._auH = 1; var sx = (found.x - p.x) - (found.y - p.y), sy = (found.x - p.x) + (found.y - p.y), dir = COMPASS[((Math.round(Math.atan2(sy, sx) / 0.7854) % 8) + 8) % 8]; return (found.aware >= 2 ? 'something is coming from the ' : 'something is moving close by, to the ') + dir + (found.aware >= 2 ? ', out of sight.' : '.'); }

  // ------------------------------------------------------------------ one decision
  g.autoStep = function () { var p = g.p, F = g.F, s = set(), list, i;
    if (!p || g.run.over) { au.on = false; return; }
    if (au.floor !== F.id) { fresh(); known(); }
    if (!F.seen[fl(p.y) * F.n + fl(p.x)] && g.look) g.look();   /* set down somewhere he has never been: he looks about him first */
    if (g.choices || g.dialog || g.shop || g.overlay) { au.state = 'waiting for you'; return; }
    crumb(); list = seen(); if (Math.hypot(p.x - (au.mx || 0), p.y - (au.my || 0)) > 0.1) { au.mx = p.x; au.my = p.y; au.mvT = g.run.time; }
    /* 1. the warning: given at once, even with his hands full */
    for (i = 0; i < list.length; i++) if (!list[i]._auS) { list[i]._auS = 1; if (s.warn) { stop(name(list[i]) + (onto(list[i]) ? ' has seen you.' : list[i].st.sleep ? ' lies asleep ahead.' : ' is in sight, and has not seen you.'), true); return; } }
    var heard = hearing(); if (heard) { if (s.warn) { stop(heard, true); return; } if (g.run.time - au.said > 12) { au.said = g.run.time; g.log('You hear ' + heard, '#c8b0e0'); } }
    if (p.act || p.st.sleep || p.st.stun || p.st.held || p.st.web) { au.stuckT = g.run.time; return; }   /* busy, or caught in something, is not stuck */
    /* 0. has he gone anywhere? */
    if (Math.hypot(p.x - au.sx, p.y - au.sy) > 0.35 || g.restT > 0 || p.sit || p.slp) { au.sx = p.x; au.sy = p.y; au.stuckT = g.run.time; }
    else if (list.some(function (e) { return onto(e) && e._d < 3; })) au.stuckT = g.run.time;   /* nor is standing his ground */
    else if (g.run.time - au.stuckT > AU.stuck) { au.stuckT = g.run.time; au.lost++; (au.trail = au.trail || []).push(Math.round(g.run.time) + 's ' + au.state + ' @' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + (au.goal ? ' goal ' + (au.goal.door ? 'door ' : '') + au.goal.x + ',' + au.goal.y : '') + (p.path ? ' path' : '') + (p.tgt ? ' tgt ' + p.tgt.id : '')); if (au.trail.length > 12) au.trail.shift(); if (au.goal) { au.bad[au.goal.door ? au.goal.di : au.goal.i] = 1; au.goal = null; } p.path = null; p.tgt = null; list.forEach(function (e) { if (onto(e)) return; if (e._d < 1.7 && F.los(p.x, p.y, e.x, e.y) && !e.def.boss) { e._auWay = 1; e._auSkip = 0; e._auIgn = 0; au.lost = Math.max(0, au.lost - 1); } else e._auSkip = 1; }); F.items.forEach(function (q) { if (g.dist(q, p) < AU.lootR) q._auSkip = 1; }); (F.gold || []).forEach(function (q) { if (g.dist(q, p) < AU.lootR) q._auSkip = 1; }); F.objs.forEach(function (q) { if (q.type === 'chest' && !q.open && g.dist(q, p) < AU.lootR) q._auSkip = 1; }); if (au.lost > 3) { if (s.press && !au.spent) { au.spent = true; au.lost = 1; } else { stop('it is at a loss here. Take him a little way and begin again.'); return; } } }
    /* resting: stay down until mended or disturbed */
    if (g.restT > 0 || p.sit || p.slp) { if (list.some(onto) || nearThreat(10)) { if (p.sit || p.slp) g.stand(); g.restT = 0; } else if (p.hp >= p.d.maxHp * 0.97 && (p.fp >= p.d.maxFp * 0.9 || !(g.spells && g.spells.length))) { if (p.sit || p.slp) g.stand(); g.restT = 0; }   /* whole again: up */ else { au.state = 'resting'; return; } }
    /* 2. himself, 3. enemies, 4. his own things, 5. loot, 6. the level, 7. the way on */
    if (care(list)) return;
    /* something that has not noticed him lies or stands in the only way through: it is struck where it is */
    var inWay = list.filter(function (e) { return e._auWay && !onto(e) && e._d < 3; })[0]; if (inWay) { au.state = 'striking what bars the way'; p.tgt = inWay; return true; }
    if (list.length && (s.bold ? bold(list) : careful(list))) return;
    p.tgt = null;
    /* fallen stone or a barricade across the way he is walking: he has come to a stop against it, and sets to work */
    if (p.path && g.run.time - (au.mvT || 0) > 0.8) { var bw = blockedBy(); if (bw && (bw._auTry = (bw._auTry || 0) + 1) < 5) { au.state = 'clearing the way'; if (g.useDoor(bw)) return; }
      /* v0.24.1: or something that has not noticed him lies across the way: he does not stand and wait seven seconds to find that out */
      if (g.run.time - (au.mvT || 0) > 1.2) list.forEach(function (e) { if (!onto(e) && !e.def.boss && e._d < 1.6 && F.los(p.x, p.y, e.x, e.y)) { e._auWay = 1; e._auSkip = 0; e._auIgn = 0; } }); }
    if (jailKit()) return;
    if (s.keys && (p.ball || p.manacled) && spare('cellkey') && g.unlockIrons && !g.lockedIn() && !nearThreat(6) && (au.ironTry = (au.ironTry || 0) + 1) < 4) { au.state = 'unlocking his irons'; if (g.unlockIrons()) return; }
    if (s.loot && loot(s.press ? AU.lootPress : AU.lootR)) return;
    /* pressing on: the way on is taken as soon as it can be. Not pressing on: every corner of the level is seen first, and then he stops. */
    if (s.press && onward(false)) return; if (!au.on) return;
    if (explore()) return;
    if (!au.done) { au.done = true; g.log('Autoplay: there is nothing more to find on this level.', '#e8c66a'); }
    if (!s.press) { stop('this level is explored. (Switch on Press on to have it go further.)'); return; }
    if (!onward(true) && au.on) wait(); };

  // ------------------------------------------------------------------ wired into the frame
  function overPanel() { var P = AU.panel, H = AU.hot; return UI.over(H[0], H[1], H[2], H[3]) || (au.open && UI.over(P[0], P[1], P[2], P[3])); }
  var in0 = g.input; g.input = function () { var r = in0.apply(g, arguments), p = g.p, P = COY.pressed; if (!au.on || !p) return r;
    var inWorld = UI.my > 24 && UI.my < g.HUD_Y && !overPanel();
    if (g.moveV || P[' '] || ((UI.clicked || UI.rclicked) && inWorld && !g.overlay && !g.dialog && !g.choices && !g.shop)) { g.autoplay(false); g.log('You take him back.', '#e8c66a'); return r; }
    g.noWay = g.run.time; g.wetWay = g.run.time;   /* its own false starts are not worth a line in the log */
    try { g.autoStep(); } catch (e) { COY.autoError = COY.autoError || e; g.autoplay(false, 'something went wrong inside it.'); }
    /* while he is on his own, time does not hold: whatever he decided, even if it came to nothing this instant, the world moves */
    if (au.on && !g.choices && !g.dialog && !g.shop && !g.overlay) g.waiting = true;
    return r; };
  /* a switch that says no keys means no keys: a locked door walked into is left locked */
  var ud0 = g.useDoor; g.useDoor = function (d) { if (au.on && d && d.state === 'locked' && !set().keys) return false; return ud0.apply(g, arguments); };
  var st0 = g.start; if (st0) g.start = function () { au.on = false; var r = st0.apply(g, arguments); reset(); return r; };
  /* a loaded game begins with the hero in your hands, whatever he was doing when it was saved */
  (COY.saveHooks = COY.saveHooks || {}).auto = { get: function () { return 0; }, set: function () { reset(); } };
  var die0 = g.die; if (die0) g.die = function () { au.on = false; return die0.apply(g, arguments); };

  /* v0.25: speed. While he is on his own the frame's step is simply taken so many times: the same step, the same size, nothing skipped
     and nothing made coarser, so the game that results is the game there would have been. Keys and clicks belong to the first step
     only. It ends the moment he stops, a screen opens, or the game has a question. */
  g.autoSpeed = function () { return au.on ? set().speed || 1 : 1; };
  var up0 = g.update; g.update = function (dt) { var n = g.autoSpeed(), r = up0.apply(g, arguments), i; if (n <= 1) return r;
    var P0 = COY.pressed, c0 = UI.clicked, r0 = UI.rclicked, w0 = COY.wheel; COY.pressed = {}; UI.clicked = false; UI.rclicked = false; COY.wheel = 0;
    try { for (i = 1; i < n && au.on && g.p && !g.run.over && !g.overlay && !g.dialog && !g.shop && !g.choices && COY.stateName === 'play'; i++) up0.call(g, dt); } finally { COY.pressed = P0; UI.clicked = c0; UI.rclicked = r0; COY.wheel = w0; }
    return r; };

  // ------------------------------------------------------------------ the panel: under the time indicator, out of the way
  function layout() { var P = AU.panel, x = P[0], y = P[1], rows = [], sp = [], i, sy = y + 50 + AU.toggles.length * 22 + 3, bw = 34, gap = 4, sx = x + P[2] - 10 - AU.speeds.length * bw - (AU.speeds.length - 1) * gap; for (i = 0; i < AU.toggles.length; i++) rows.push({ id: AU.toggles[i].id, x: x + 10, y: y + 50 + i * 22, w: P[2] - 20, h: 20 }); for (i = 0; i < AU.speeds.length; i++) sp.push({ v: AU.speeds[i], x: sx + i * (bw + gap), y: sy, w: bw, h: 18 }); return { go: { x: x + 10, y: y + 22, w: P[2] - 20, h: 22 }, rows: rows, speedY: sy, speed: sp, status: y + P[3] - 25 }; }
  AU.layout = layout;
  /* clicks are taken here, before the world sees them */
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed, H = AU.hot, Pn = AU.panel, L, i, s;
    if (g.p && !g.run.over && !g.overlay && !g.dialog && !g.choices && !g.shop) {
      if (P[AU.key]) { P[AU.key] = false; g.autoplay(); }
      /* a hand on the keys takes the hero back, whatever he is in the middle of */
      var K = COY.keys; if (au.on && (K.w || K.a || K.s || K.d || K.arrowup || K.arrowdown || K.arrowleft || K.arrowright || P[' '])) { g.autoplay(false); g.log('You take him back.', '#e8c66a'); }
      /* a click on the world takes the hero back, and then does what a click does */
      if (au.on && (UI.clicked || UI.rclicked) && UI.my > 24 && UI.my < g.HUD_Y && !overPanel()) { g.autoplay(false); g.log('You take him back.', '#e8c66a'); }
      if (UI.clicked && UI.over(H[0], H[1], H[2], H[3])) { UI.clicked = false; au.open = !au.open; if (A.sfx) A.sfx('click'); }
      else if (au.open && UI.clicked) { if (UI.over(Pn[0], Pn[1], Pn[2], Pn[3])) { UI.clicked = false; L = layout(); s = set(); if (UI.over(L.go.x, L.go.y, L.go.w, L.go.h)) g.autoplay(); else { for (i = 0; i < L.speed.length; i++) if (UI.over(L.speed[i].x, L.speed[i].y, L.speed[i].w, L.speed[i].h)) { s.speed = L.speed[i].v; COY.saveSettings(); if (A.sfx) A.sfx('click'); } } for (i = 0; i < L.rows.length; i++) if (!(UI.over(L.go.x, L.go.y, L.go.w, L.go.h)) && UI.over(L.rows[i].x, L.rows[i].y, L.rows[i].w, L.rows[i].h)) { s[L.rows[i].id] = s[L.rows[i].id] ? 0 : 1; COY.saveSettings(); if (A.sfx) A.sfx('click'); if (au.on) { au.goal = null; au.done = false; } } }
        else if (!au.on) au.open = false; else if (UI.my <= 24 || UI.my >= g.HUD_Y) au.open = false; } }
    return kt0.apply(g, arguments); };
  function tick(ctx, x, y, on, hot) { ctx.fillStyle = '#0b0a0c'; ctx.fillRect(x, y, 13, 13); ctx.strokeStyle = hot ? '#e8c66a' : '#6a5a3a'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, 12, 12); if (on) { ctx.strokeStyle = '#ffd878'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 3, y + 6.8); ctx.lineTo(x + 5.6, y + 9.6); ctx.lineTo(x + 10.2, y + 3.4); ctx.stroke(); ctx.lineCap = 'butt'; } }
  function cog(ctx, cx, cy, r, a, colr) { var i; ctx.strokeStyle = colr; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, 6.2832); ctx.stroke(); ctx.lineWidth = 1.8; ctx.beginPath(); for (i = 0; i < 6; i++) { var t = a + i * 1.0472; ctx.moveTo(cx + cos(t) * r * 0.62, cy + sin(t) * r * 0.62); ctx.lineTo(cx + cos(t) * r, cy + sin(t) * r); } ctx.stroke(); }
  g.drawAuto = function (ctx) { var H = AU.hot, P = AU.panel, s = set(), L, i, hotTop = UI.over(H[0], H[1], H[2], H[3]), now = (g.run && g.run.time) || 0;
    /* the indicator itself: a small cog beside the words, turning while he is on his own */
    if (hotTop || au.open) { ctx.strokeStyle = 'rgba(232,198,106,' + (au.open ? 0.9 : 0.55) + ')'; ctx.lineWidth = 1; ctx.strokeRect(H[0] + 0.5, H[1] + 1.5, H[2] - 1, H[3] - 3); }
    if (au.flash > 0) { au.flash -= COY.dt || 0.016; ctx.fillStyle = 'rgba(255,120,60,' + (0.28 * Math.min(1, au.flash)).toFixed(3) + ')'; ctx.fillRect(H[0], H[1] + 1, H[2], H[3] - 2); }
    cog(ctx, H[0] + H[2] - 5, 11.5, 3.7, au.on ? (COY.clock || Date.now() / 1000) * 2.4 % 6.2832 : 0.3, au.on ? '#ffd878' : hotTop ? '#c8ae6a' : '#6e6458');
    if (!au.open) return;
    L = layout(); G.panel(ctx, P[0], P[1], P[2], P[3], { gold: true }); ctx.fillStyle = 'rgba(6,5,7,0.55)'; ctx.fillRect(P[0] + 3, P[1] + 3, P[2] - 6, P[3] - 6);
    G.text(ctx, 'AUTOPLAY', P[0] + 12, P[1] + 7, { size: 10, kind: 'serif', color: '#c8ae6a' }); G.text(ctx, 'key ' + AU.key.toUpperCase(), P[0] + P[2] - 12, P[1] + 8, { size: 9, kind: 'serif', color: '#8a8070', align: 'right' });
    var go = L.go, hg = UI.over(go.x, go.y, go.w, go.h), gr = ctx.createLinearGradient(0, go.y, 0, go.y + go.h); gr.addColorStop(0, au.on ? (hg ? '#6a2a1c' : '#54221a') : (hg ? '#4a4030' : '#353028')); gr.addColorStop(1, au.on ? '#2c120e' : '#1a1814'); ctx.fillStyle = gr; ctx.fillRect(go.x, go.y, go.w, go.h); ctx.strokeStyle = '#050505'; ctx.lineWidth = 1; ctx.strokeRect(go.x + 0.5, go.y + 0.5, go.w - 1, go.h - 1); ctx.strokeStyle = hg ? 'rgba(255,220,130,0.95)' : 'rgba(170,134,66,0.6)'; ctx.strokeRect(go.x + 2.5, go.y + 2.5, go.w - 5, go.h - 5);
    G.text(ctx, au.on ? 'STOP' : 'BEGIN', go.x + go.w / 2 + 6, go.y + 5, { size: 11, kind: 'serif', color: au.on ? '#ffb090' : '#ffe9a0', align: 'center' });
    ctx.fillStyle = au.on ? '#ffb090' : '#ffe9a0'; if (au.on) ctx.fillRect(go.x + go.w / 2 - 28, go.y + 7, 8, 8); else { ctx.beginPath(); ctx.moveTo(go.x + go.w / 2 - 32, go.y + 6); ctx.lineTo(go.x + go.w / 2 - 23, go.y + 11); ctx.lineTo(go.x + go.w / 2 - 32, go.y + 16); ctx.closePath(); ctx.fill(); }
    var tip = null; for (i = 0; i < L.rows.length; i++) { var r = L.rows[i], t = AU.toggles[i], hot = UI.over(r.x, r.y, r.w, r.h); if (hot) { ctx.fillStyle = 'rgba(232,198,106,0.09)'; ctx.fillRect(r.x - 3, r.y, r.w + 6, r.h); tip = s[t.id] ? t.on : t.off; } tick(ctx, r.x, r.y + 3, !!s[t.id], hot); G.text(ctx, t.n, r.x + 20, r.y + 4, { size: 11, kind: 'serif', color: s[t.id] ? '#e8e0c8' : '#8e8676' }); }
    /* speed: for watching, not for playing. Everything runs so many times as fast while he is on his own, and nothing else changes */
    G.text(ctx, 'Speed', P[0] + 30, L.speedY + 3, { size: 11, kind: 'serif', color: s.speed > 1 ? '#e8e0c8' : '#8e8676' });
    for (i = 0; i < L.speed.length; i++) { var b = L.speed[i], cur = s.speed === b.v, hb = UI.over(b.x, b.y, b.w, b.h); if (hb) tip = b.v === 1 ? 'The pace of the game as it is played.' : 'Everything ' + b.v + ' times as fast while he is on his own.'; ctx.fillStyle = cur ? '#4a3a1c' : '#0b0a0c'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = cur ? '#ffd878' : hb ? '#e8c66a' : '#6a5a3a'; ctx.lineWidth = 1; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); G.text(ctx, b.v + '\u00d7', b.x + b.w / 2, b.y + 3, { size: 10, kind: 'serif', color: cur ? '#ffe9a0' : '#a89a7c', align: 'center' }); }
    ctx.fillStyle = 'rgba(150,118,56,0.4)'; ctx.fillRect(P[0] + 10, L.status - 6, P[2] - 20, 1);
    var line = tip || (au.on ? (g.choices || g.dialog || g.shop || g.overlay ? 'waiting for you' : au.state || 'thinking') : au.why ? 'Stopped: ' + au.why : 'Move or click to take over at any time.'), lines = AU.wrap(ctx, line.charAt(0).toUpperCase() + line.slice(1), P[2] - 22);
    for (i = 0; i < lines.length; i++) G.text(ctx, lines[i], P[0] + 11, L.status - 2 + i * 11, { size: 9, kind: 'serif', color: tip ? '#c8c0a8' : au.on ? '#ffd878' : '#e0a070' }); };
  /* two lines at most, the second cut short with a mark if it must be */
  AU.wrap = function (ctx, text, w) { var words = String(text).split(' '), out = [''], i, m = function (t) { return ctx.measureText ? ctx.measureText(t).width : t.length * 4.6; }; ctx.font = G.font(9, 'serif');
    for (i = 0; i < words.length; i++) { var cur = out[out.length - 1], t = cur ? cur + ' ' + words[i] : words[i]; if (m(t) <= w || !cur) out[out.length - 1] = t; else if (out.length < 2) out.push(words[i]); else { while (cur.length > 4 && m(cur + '\u2026') > w) cur = cur.slice(0, -1); out[out.length - 1] = cur.replace(/[\s,.:;]+$/, '') + '\u2026'; break; } } return out; };
  var dh0 = g.drawHud; if (dh0) g.drawHud = function (ctx) { var r = dh0.apply(g, arguments); try { g.drawAuto(ctx); } catch (e) { COY.autoError = COY.autoError || e; } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
