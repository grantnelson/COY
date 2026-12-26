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
    key: 'o', resume: 'x',
    toggles: [
      { id: 'warn', n: 'Warn of enemies', on: 'Stops and warns when one is seen or heard.', off: 'Goes on, whatever comes.' },
      { id: 'bold', n: 'Max aggression', on: 'Hunts all it sees. Never backs off.', off: 'Careful: dodges, kites, retreats, rests.' },
      { id: 'loot', n: 'Pick up items', on: 'Takes what lies about; opens chests.', off: 'Leaves everything where it lies.' },
      { id: 'keys', n: 'Use keys', on: 'Spends keys and picks on locks.', off: 'Leaves locked things locked.' },
      { id: 'press', n: 'Press on', on: 'Takes the way onward when done here.', off: 'Stops when this level is explored.' },
      { id: 'trade', n: 'Trade', on: 'Sells what he has outgrown; buys food, water, bandages, draughts, better arms.', off: 'Walks past every merchant.' },
      { id: 'band', n: 'Gather a band', on: 'Frees prisoners to fight beside him, takes up with crooks, buys goblins.', off: 'Goes alone.' },
      { id: 'side', n: 'Side areas', on: 'Goes into side areas he passes and comes out again. Never a contaminated one.', off: 'Walks past every side door.' },
      { id: 'talents', n: 'Choose talents', on: 'Spends each talent point as it comes, after a plan suited to what he is.', off: 'Leaves talent points for you to spend (L).' },
      { id: 'again', n: 'Begin again', on: 'When he dies, a new quickplay begins and he goes on alone.', off: 'When he dies, it ends there.' }],
    groups: [['In a fight', ['warn', 'bold']], ['On the way', ['loot', 'keys', 'press', 'side']], ['Among people', ['trade', 'band']], ['As he grows', ['talents']], ['When he dies', ['again']]],
    def: { warn: 0, bold: 0, loot: 1, keys: 1, press: 1, trade: 1, band: 1, again: 1, side: 1, talents: 1 },   /* v0.54: everything but the warning and max aggression: how it is mostly used */
    /* v0.35: what he makes of himself. Each plan is an order of preference; a talent that needs another first sends him to that one. Which plans suit which knowledge is below; one is chosen for each sentence. */
    builds: {
      ironside: { n: 'an ironside', d: 'hard to kill', order: ['thickskin', 'vigor', 'firstaid', 'clotting', 'secondwind', 'courage', 'precision', 'mighty', 'hardiness', 'constitution', 'unbowed', 'gastronomy', 'quick'] },
      butcher: { n: 'a butcher', d: 'wounds and what follows them', order: ['openveins', 'precision', 'opportunist', 'thickskin', 'mighty', 'rupture', 'vigor', 'coupdegrace', 'cleave', 'bloodbath', 'quick', 'whirlwind', 'clotting'] },
      duelist: { n: 'a duellist', d: 'quick, exact blows', order: ['precision', 'quick', 'thickskin', 'acrobatics', 'mighty', 'vigor', 'coupdegrace', 'parry', 'opportunist', 'secondwind', 'whirlwind'] },
      deadeye: { n: 'a deadeye', d: 'the shot from far off', order: ['marksman', 'precision', 'quick', 'thickskin', 'openveins', 'opportunist', 'acrobatics', 'vigor', 'ambush', 'coupdegrace', 'rupture'] },
      shadow: { n: 'a shadow', d: 'the blow not seen coming', order: ['ambush', 'precision', 'thickskin', 'acrobatics', 'quick', 'openveins', 'poisoner', 'vigor', 'cutthroat', 'opportunist', 'vanish', 'apothecary'] },
      warden: { n: 'a warden', d: 'shield and Focus before all', order: ['thrift', 'vigor', 'wardcraft', 'meditation', 'thickskin', 'wizardry', 'spellcraft', 'clotting', 'constitution', 'soultithe', 'nova'] },
      magus: { n: 'a magus', d: 'the spell that ends it', order: ['spellcraft', 'thrift', 'wizardry', 'magicprec', 'meditation', 'thickskin', 'hexcraft', 'vigor', 'soultithe', 'overchannel', 'nova'] },
      provisioner: { n: 'a provisioner', d: 'never short of what is needed', order: ['scrounging', 'thickskin', 'vigor', 'firstaid', 'clotting', 'commerce', 'gastronomy', 'mighty', 'precision', 'apothecary', 'secondwind', 'beast'] } },
    buildsFor: { melee: ['ironside', 'butcher', 'duelist'], ranged: ['deadeye', 'ironside', 'butcher'], rogue: ['shadow', 'duelist', 'butcher'], acuity: ['shadow', 'warden', 'duelist'], barter: ['provisioner', 'ironside'], fishing: ['provisioner', 'butcher', 'ironside'], elem: ['magus', 'warden'], death: ['magus', 'warden'] },
    bandHp: 0.55, packFull: 28, idle: 20,   /* v0.33: the pack is sorted at this many things (it holds 30); seconds of nothing done before he drops what he is set on */
    bandMax: 4,           /* companions he will gather; past this a freed prisoner is told to run */
    again: 6, card: 3,    /* seconds a death is shown before the next sentence; seconds an opening card or a sign is left up before he puts it by */
    hear: [12, 4.5],      /* tiles at which something out of sight is heard, in still air: one that is coming for him, one that is merely moving */
    fleeHp: 0.3,          /* careful: below this share of health, get out */
    potionHp: 0.42,       /* drink a known healing draught below this */
    restHp: [0.88, 0.45], /* rest below this when nothing is near: careful, bold (v0.33: was 0.78, 0.4: he goes into the next fight nearer whole) */
    eat: 320, drink: 260, /* hunger and thirst at which it eats and drinks */
    crowd: 3,
    wands: ['w_sleep', 'w_fire', 'w_cold', 'w_lightning', 'w_missile', 'w_strike', 'w_slow'],   /* v0.40: the wands he will use in a fight, in the order he reaches for them */
    quiver: 6,   /* v0.40: arrows he must have again before the bow comes back out */
    mealNut: 50, mealCost: 100, starving: 60,   /* v0.40: what counts as a meal (feeds at least this much, and is not worth more than this to sell); below this hunger even rotten food is eaten */
    waterGiveUp: 30, waterNo: 120,
    fill: [10, 26], thirstFar: 1e9,   /* v0.40: how far he will turn aside to water: with one drink missing from the skin; with two missing. With the skin empty, or thirsty with nothing to drink, any water he has seen */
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
    hold: 2.5,            /* seconds he waits for them, out of their sight, after stepping back */
    /* v0.54: how he fights when he is being careful. Each of these was set by fighting the same battles many times with it one way and the other (notes/autoplay.md). */
    hazards: { lava: 1, vent: 1, web: 1, telepad: 1, fairyring: 1 },
    tune: { castClose: 1, fire: 1, fireBold: 1, fireGo: 12, touch: 0.8, breakT: 0.4, gate: 1, crowd: 3 },
    nestR: 16, lootR: 14, lootPress: 7, chase: 18, stuck: 5, speeds: [1, 2, 3, 4] };
  var AU = D.AUTO;
  function set() { var s = COY.settings.auto; if (!s) { s = COY.settings.auto = {}; } AU.toggles.forEach(function (t) { if (s[t.id] === undefined) s[t.id] = AU.def[t.id]; }); if (AU.speeds.indexOf(s.speed) < 0) s.speed = 1; return s; }
  g.autoSet = set;
  var au = g.auto = { on: false, open: false, state: '', why: '', said: -99, flash: 0 };
  function fresh() { if (au.blkF && au.blkF !== g.F) { plates(false, au.blkF); au.blkF = null; } au.spent = false; au.locks = false; au.prayed = 0; au.creepOf = null; au.chokeBan = au.fleeBan = au.kiteBan = -9; au.goal = null; au.crumbs = []; au.bad = {}; au.planT = -9; au.stuckT = 0; au.sx = au.sy = -99; au.kiting = false; au.windAt = -9; au.windOf = null; au.floor = g.F && g.F.id; au.lost = 0; au.done = false; au.heardAt = -99; au.backAt = 0; au.erOf = null; au.pg = null; au.outBan = -9; au.unstuck = 0; }
  fresh();
  /* a new life, or a loaded one: nothing he was timing in the last one means anything now */
  function reset() { var keep = { on: 1, open: 1, state: 1, why: 1, flash: 1, dist: 1, q: 1, fm: 1, runs: 1 }, k; for (k in au) if (!keep[k]) delete au[k]; au.on = false; au.state = ''; au.why = ''; au.said = -99; fresh(); }

  // ------------------------------------------------------------------ on and off
  function known() { g.foes.forEach(function (e) { if (!e.dead && g.canSee(e)) e._auS = 1; }); }
  /* begun again, he gives another chance to everything he had given up on: you may have moved him, or cleared what stopped him */
  function scrub() { var F = g.F, k, wipe = function (o) { if (!o) return; o._auSkip = 0; o._auTry = 0; o._auIgn = 0; o._auWay = 0; o._auGone = 0; o._auAt = null; o._auFrom = null; }; if (!F) return; g.foes.forEach(wipe); F.items.forEach(wipe); (F.gold || []).forEach(wipe); F.objs.forEach(wipe); F.portals.forEach(wipe); for (k in F.doors) wipe(F.doors[k]); F._auBoss = F._auBoss ? 1 : 0; }
  g.autoplay = function (on, why) { if (on === undefined) on = !au.on; if (on === au.on) return au.on; if (!on) { plates(false); if (au.blkF && au.blkF !== g.F) plates(false, au.blkF); }
    if (on) { if (!g.p || g.run.over) return false; au.on = true; au.why = ''; au.state = 'starting'; fresh(); scrub(); known(); g.log('Autoplay: the hero goes on alone. (Move, or press ' + AU.key.toUpperCase() + ', to take over.)', '#e8c66a'); au.open = false; if (A.fx) A.fx('lever'); }
    else { au.on = false; au.state = ''; au.why = why || ''; au.whyT = COY.clock || Date.now() / 1000; var p = g.p; if (p) { p.path = null; p.tgt = null; } g.moveV = null; if (why) { g.log('Autoplay stops: ' + why, '#ffb060'); au.flash = 2.5; } }
    return au.on; };
  function stop(why, alarm) { plates(false); g.autoplay(false, why); if (alarm && A.fx) A.fx('bolt'); return true; }

  // ------------------------------------------------------------------ what it can see, and what it thinks of it
  function alive(e) { return e && !e.dead && !e.tame && !e.gone; }
  /* v0.42: a thing he can see but neither of them can walk to (a rat behind the bars of a locked cell, something across water) is not a fight, unless one of them can throw or shoot: he used to stand at the bars for minutes */
  function cutOff(e, d) { var p = g.p, F = g.F; if (AU.noCut || d < 1.35 || g.fieldF !== F || !F.field || !e.def || e.def.ai !== 'melee' || e.bow || e.wand || e.def.boss) return false; if (F.field[fl(e.y) * F.n + fl(e.x)] >= 0 || F.field[fl(p.y) * F.n + fl(p.x)] < 0) return false; var wd = p.eq && p.eq.weapon && D.ITEMS[p.eq.weapon.k]; if (wd && (wd.ranged || wd.zap)) return false;   /* v0.45: a dagger can be thrown, but he does not throw the weapon he is holding: with one in hand he stood at the bars for ever */ return true; }
  function seen() { var p = g.p, out = []; g.foes.forEach(function (e) { if (!alive(e) || !g.hostile(e)) return; var d = g.dist(e, p), sees = g.canSee(e); if (cutOff(e, d)) return; if (sees || (e.aware >= 2 && !e.st.sleep && d < 2.6 && g.F.los(p.x, p.y, e.x, e.y))) { e._d = d; if (sees) { e._lx = e.x; e._ly = e.y; } out.push(e); } });   /* what he sees, and whatever is at his throat whether he sees it or not */ out.sort(function (a, b) { return a._d - b._d; }); return out; }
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
  /* v0.30: a wind-up that has not moved on for a quarter of a second is not a blow on its way (whatever is holding it, it is not him) */
  function stale(e) { var t = g.run.time; if (e._auWv !== e.wind) { e._auWv = e.wind; e._auWt = t; return false; } return t - e._auWt > 0.25; }
  function helpless(e) { return !!(e.st.stun || e.st.sleep || e.st.fear || e.st.held || e.st.web); }
  function name(e) { return g.an ? g.an('a ' + e.def.n) : 'a ' + e.def.n; }
  /* how long his own swing ties him up: the weapon's time over his attack speed, as g.attack reckons it */
  function swingT() { var p = g.p, wd = g.weaponDef(), sk = wd.ranged ? 'r_aspd' : 'm_aspd'; return Math.max(0.05, (wd.t || 0.4) / ((p.d.aspd || 1) * (1 + g.skill(sk) * 0.06)) * (p.st.haste ? 0.7 : 1) * (p.st.slow ? 1.4 : 1)) + 0.03; }
  /* how hard a fight this is: the health they would take off him before he could put them all down */
  function odds(list) { var p = g.p, wd = g.weaponDef(), mine = ((wd.dmg ? (wd.dmg[0] + wd.dmg[1]) / 2 : 2) + 1) / Math.max(0.3, wd.t || 0.4) * 0.75, theirs = 0, work = 0; list.forEach(function (e) { theirs += (e.def.dmg[0] + e.def.dmg[1]) / 2 * (e.dmgMul || 1) / 1.5 * 0.7; work += Math.max(1, e.hp) / mine; }); return theirs * work * (list.length > 1 ? 0.6 : 1) / Math.max(1, p.hp); }
  function spell(target, d, blood) { var p = g.p, i; if (!g.spells || !g.spells.length) return false; for (i = 0; i < g.spells.length; i++) { var sp = g.spells[i]; if (!sp || sp.tech || sp.id === 'terrify' || sp.id === 'raise') continue; if (sp.id === 'mend') { if (p.hp < p.d.maxHp * 0.5 && p.fp >= sp.fp) { if (g.cast(i)) return true; } continue; } if (!target || d > 6.5) continue; if (sp.hp && !blood) continue; if (sp.hp ? p.hp > p.d.maxHp * 0.6 : p.fp >= sp.fp) { p.ang = g.angTo(p, target); p.tgt = null; if (g.cast(i)) return true; } } if (!blood && target && d <= 6.5) return spell(target, d, 1); return false; }   /* v0.45: what is paid for in Focus first, which comes back; what is paid for in blood only when the Focus is gone. He used to open every fight by bleeding himself */
  function hasSpell() { var p = g.p; return !!(g.spells && g.spells.some(function (sp) { return sp && !sp.tech && sp.id !== 'terrify' && sp.id !== 'raise' && sp.id !== 'mend' && !sp.hp && p.fp >= sp.fp; })); }

  /* a walk asked for by autoplay does not fill the log with 'You see no way to get there': it tries, and if there is no way it thinks again */
  function go(x, y, then, st) { g.noWay = g.run.time; g.wetWay = g.run.time; return g.goTo(x, y, then, st); }
  /* something he has given up on is left alone, unless it is on him: nothing that is biting him is ever ignored */
  function fair(e) { return (e.aware >= 2 && !e.st.sleep && e._d < 2.2 && g.F.los(g.p.x, g.p.y, e.x, e.y)) || (!e._auSkip && !(e._auIgn > g.run.time)); }
  // ------------------------------------------------------------------ moving without a path: one step, by hand
  function clearAt(x, y) { var F = g.F, i = fl(y) * F.n + fl(x); if (!F.free(x, y, 0.3)) return false; if (F.deep && F.deep[i] && g.canSwim && !g.canSwim()) return false; return !peril(i); }
  function peril(i) { var F = g.F, P = F.perils, k; if (!P) return false; for (k = 0; k < P.length; k++) { var q = P[k]; if (!q.gone && q.type === 'boulder' && q.armed && fl(q.py) * F.n + fl(q.px) === i && F.seen[i]) return true; if (q.gone || !q.seen || !/lava|vent|telepad|fairyring|boulder|web/.test(q.type)) continue; if (fl(q.y) * F.n + fl(q.x) === i) return true; } return false; }
  /* a step directly away from a point, or as near to directly away as the room allows */
  function away(x, y, far) { var p = g.p, a0 = Math.atan2(p.y - y, p.x - x), turns = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9], i; for (i = 0; i < turns.length; i++) { var a = a0 + turns[i], vx = cos(a), vy = sin(a); if (clearAt(p.x + vx * 0.55, p.y + vy * 0.55) && (!far || clearAt(p.x + vx * 1.1, p.y + vy * 1.1))) { g.moveV = { x: vx, y: vy }; p.path = null; p.tgt = null; return true; } } return false; }
  function toward(e) { var p = g.p, d = g.dist(e, p) || 1; g.moveV = { x: (e.x - p.x) / d, y: (e.y - p.y) / d }; p.path = null; p.tgt = null; }
  function face(e) { g.p.ang = g.angTo(g.p, e); }
  function wait() { g.waiting = true; }
  /* back the way he came: the trail of where he has stood leads through doors and round corners, which is where one man can hold many */
  function crumb() { var p = g.p, c = au.crumbs, l = c[c.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 1.1) { c.push({ x: fl(p.x) + 0.5, y: fl(p.y) + 0.5, n: narrow(fl(p.x), fl(p.y)) }); if (c.length > 80) c.shift(); } }
  /* a narrow place: stone on both sides of him, so that nothing can come round */
  function narrow(x, y) { var F = g.F, n = F.n, w = function (ax, ay) { if (ax < 0 || ay < 0 || ax >= n || ay >= n) return true; var i = ay * n + ax; return !!(F.wall[i] || F.block[i]); }; return (w(x - 1, y) && w(x + 1, y)) || (w(x, y - 1) && w(x, y + 1)); }
  function toChoke(list) { var p = g.p, c = au.crumbs, i, k; for (i = c.length - 1; i >= Math.max(0, c.length - 16); i--) { var q = c[i]; if (!q.n) continue; var ok = true; for (k = 0; ok && k < list.length; k++) if (Math.hypot(q.x - list[k].x, q.y - list[k].y) < Math.hypot(q.x - p.x, q.y - p.y) + 0.4) ok = false; if (!ok) continue; if (Math.hypot(q.x - p.x, q.y - p.y) < 0.4) return false; if (p.path && p.path.au === q) return true; if (go(q.x, q.y, null, 0.25)) { p.tgt = null; p.path.au = q; au.chokeTo = q; return true; } } return false; }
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
  /* v0.35: the plan for this sentence, and the next talent it asks for */
  g.autoBuildOf = function () { var run = g.run, sc = g.school && g.school.id, c = AU.buildsFor[sc] || ['ironside']; if (AU.forceBuild && AU.builds[AU.forceBuild]) return AU.forceBuild; if (!run.build || !AU.builds[run.build]) run.build = c[Math.abs(COY.hashStr('build' + run.seed)) % c.length]; return run.build; };
  function wantTal(id, depth) { if (!D.TALENT[id] || !g.talentOpen(id)) return false; if (!g.talentBar(id)) { g.talentUp(id); return true; } var rq = g.talentReq(id); if (rq && g.tal(rq.id) < 1 && depth < 6) return wantTal(rq.id, depth + 1); return false; }
  g.autoBuild = function () { var p = g.p, id = g.autoBuildOf(), b = AU.builds[id], guard = 0, n = 0; if (!g.run.buildSaid) { g.run.buildSaid = 1; g.log('Autoplay: he means to be ' + b.n + ': ' + b.d + '.', '#e8c66a'); }
    while (p.tp > 0 && guard++ < 60) { var done = false, i; for (i = 0; i < b.order.length && !done; i++) done = wantTal(b.order[i], 0); if (!done) D.TALENTS.some(function (t) { if (t.id !== 'nightmare' && !g.talentBar(t.id)) { g.talentUp(t.id); done = true; } return done; }); if (!done) break; n++; } return n; };
  /* the skills a talent gave him: used when they are worth their Focus */
  function tech(list) { var p = g.p, i, now = g.run.time; if (!g.spells || !g.techNear || p.act) return false;
    for (i = 0; i < g.spells.length; i++) { var sp = g.spells[i]; if (!sp || !sp.tech || p.fp < sp.fp) continue; var k = sp.id, low = p.hp < p.d.maxHp * 0.4, use = false;
      if (k === 'warcry') use = now - (au.cryT || -99) > 8 && (g.techNear(3.5).length >= 3 || (low && g.techNear(2.5).length >= 1));
      else if (k === 'whirlwind') use = now - (au.whirlT || -99) > 1.5 && g.techNear(1.6).length >= 2;
      else if (k === 'nova') use = now - (au.novaT || -99) > 3 && (g.techNear(2.8).length >= 2 || (low && g.techNear(2.2).length >= 1));
      else if (k === 'vanish') use = now - (au.vanT || -99) > 15 && p.hp < p.d.maxHp * 0.3 && g.techNear(3).length >= 1;
      if (use && g.cast(i)) { au[{ warcry: 'cryT', whirlwind: 'whirlT', nova: 'novaT', vanish: 'vanT' }[k]] = now; au.state = k === 'warcry' ? 'roaring' : k === 'whirlwind' ? 'turning his weapon through them' : k === 'nova' ? 'unbinding' : 'vanishing'; return true; } } return false; }
  /* v0.40: wands. One he knows to be a weapon is used when the fight is worth a charge (more than one on him, or he is hurt, or it is something big), at what is
     coming, and only along a line that strikes it and neither a friend nor himself. One he cannot name is tried when there is nothing else for it. */
  function wandUse(list) { var p = g.p, now = g.run.time, hot = list.filter(onto), i; if (!g.wandLine || !hot.length || now - (au.zapT || -9) < 2.2 || p.act) return false;
    var hard = hot.length >= 2 || p.hp < p.d.maxHp * 0.6 || hot.some(function (e) { return e.def.boss || e.elite || e.maxHp > p.d.maxHp * 1.2; }), dire = p.hp < p.d.maxHp * AU.gamble;
    if (!hard) return false; var tg = hot.filter(function (e) { return e._d > 1.6 && e._d < 9 && g.F.los(p.x, p.y, e.x, e.y) && g.canSee(e); }).sort(function (a, b) { return a._d - b._d; })[0]; if (!tg) return false;
    var ws = p.inv.filter(function (q) { return idef(q).cls === 'wand' && !(q.id && q.charges <= 0) && !(q.bknown && q.buc < 0) && !q._auDud; }); if (!ws.length) return false; var ang = g.angTo(p, tg);
    for (i = 0; i < AU.wands.length; i++) { var k = AU.wands[i], it = ws.filter(function (q) { return q.k === k && g.isKnown(q); })[0]; if (!it) continue; if (k === 'w_sleep' && hot.length < 2) continue;
      var tr = g.wandLine(k, ang); if (!tr || tr.hits.some(function (h) { return h.who !== 'foe'; }) || !tr.hits.some(function (h) { return h.e === tg; })) continue;
      au.zapT = now; au.state = 'zapping a wand'; var c0 = it.charges; if (g.zapAt(it, ang) === false) continue; it._auZ = c0; return true; }
    if (dire && !AU.noWand) { var un = ws.filter(function (q) { return !g.isKnown(q); })[0]; if (un) { au.zapT = now; au.state = 'zapping what he cannot name'; g.log('Autoplay: nothing else for it.', '#e8c66a'); un._auDud = (un._auDud || 0) + 0.34 >= 1 ? 1 : (un._auDud || 0) + 0.34; if (g.zapAt(un, ang) !== false) return true; } }
    return false; }
  /* v0.44: powder. He gets out of a blast that is coming, his own or anyone's; and he throws one when a pack is worth it (src/bombs.js decides) */
  function powder(list) { var p = g.p, nb = g.bombNear ? g.bombNear(0.7) : null, i; if (nb && !p.act) { var a = nb.d < 0.05 ? p.ang + 3.1416 : Math.atan2(p.y - nb.y, p.x - nb.x), turns = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4];
      for (i = 0; i < turns.length; i++) { var tx = nb.x + Math.cos(a + turns[i]) * (nb.r + 1.5), ty = nb.y + Math.sin(a + turns[i]) * (nb.r + 1.5); if (g.F.free(tx, ty, 0.35) && go(tx, ty, null, 0.3)) { au.state = 'getting clear of the blast'; return true; } } }
    if (nb) return false; if (!AU.noBomb && g.bombAuto && !p.act && list.length >= 2 && g.bombAuto(list)) { au.state = 'throwing powder'; return true; } return false; }
  function care(list) { var p = g.p, d = p.d, s = set(), it, hot = list.some(onto);
    if (powder(list)) return true;
    if (hot && tech(list)) return true;
    if (hot && wandUse(list)) return true;   /* v0.40 */
    if (p.hp < d.maxHp * AU.potionHp) { it = p.inv.filter(function (q) { return D.ITEMS[q.k].cls === 'potion' && g.run.known[q.k] && /heal/.test(q.k); })[0]; if (it && g.run.time - (au.quaffT || -9) > 3) { au.quaffT = g.run.time; au.state = 'drinking a draught'; g.useItem(it); return true; } if (spell(null, 99)) return true; }
    if (hot && p.hp < d.maxHp * AU.gamble && g.run.time - (au.quaffT || -9) > 3) { it = p.inv.filter(function (q) { return D.ITEMS[q.k].cls === 'potion' && !g.run.known[q.k] && !(q.bknown && q.buc < 0); })[0]; if (it) { au.quaffT = g.run.time; au.state = 'drinking what he cannot name'; g.log('Autoplay: nothing else for it.', '#e8c66a'); g.useItem(it); return true; } }
    if (p.hp < Math.max(6, d.maxHp / 7) && p.prayT !== undefined && p.prayT <= 200 && (p.luckV || 0) >= 0 && (p.sin || 0) < 3 && !p.damned && !g.flag('atheist') && !au.prayed) { au.prayed = 1; au.state = 'praying'; if (g.pray(false)) return true; }
    if (p.st.sick && g.sickCure && (!hot || g.sickStage() >= 2) && g.sickCure()) { au.state = 'treating the sickness'; return true; }   /* v0.27 */
    if (hot) return false;
    /* the books that came out of his own locker: until they are read he knows nothing of what he studied */
    it = p.inv.filter(function (q) { return q.own && D.ITEMS[q.k].cls === 'book'; })[0]; if (it && !nearThreat(8) && (it._auTry = (it._auTry || 0) + 1) < 4) { au.state = 'reading his own book'; g.useItem(it); return true; }
    /* v0.34: a wound does not close by itself: bound with the best he has; and what he carries that cures what he has, he takes */
    if (p.st.bleed && g.tend && !nearThreat(4) && g.run.time - (au.tendT || -9) > 1.2) { au.tendT = g.run.time; au.state = 'binding a wound'; if (g.tend()) return true; }
    if (p.woes && g.woeList && g.run.time - (au.cureT || -9) > 5) { var wl = g.woeList(), ci; for (ci = 0; ci < wl.length; ci++) { var wq = wl[ci], cure = p.inv.filter(function (q) { var k = q.k === 'water' ? (q.buc > 0 && q.bknown ? 'holywater' : 'water') : D.ITEMS[q.k].cls === 'potion' && /heal/.test(q.k) ? (g.run.known[q.k] ? 'heal' : null) : q.k === 'uncurse' ? (g.run.known[q.k] ? 'uncurse' : null) : q.k, c = k && D.WOE_CURES[k]; return c && c[wq.def.kind] >= wq.def.deg && !(q.bknown && q.buc < 0); })[0]; if (cure) { au.cureT = g.run.time; au.state = 'treating the ' + wq.def.n; g.useItem(cure); return true; } } }
    if (p.st.bleed || (p.hp < d.maxHp * AU.bandHp && !nearThreat(9) && g.run.time - (au.bandT || -9) > 2.5)) { it = g.findItem('bandage'); if (it) { au.bandT = g.run.time; au.state = 'binding a wound'; g.useItem(it); return true; } }   /* v0.33: a bandage mends as well as staunches: used when he is well down and nothing is near */
    /* v0.40: a meal is something that feeds. He used to take the first thing filed under food, which could be the waterskin (so a hungry man drank his water away and went on starving),
       a vial of antivenom, a gold carp or rotten meat */
    if (p.nut < AU.eat) { it = meal(); if (it && g.run.time - (au.ateT || -9) > 4) { au.ateT = g.run.time; au.state = 'eating'; g.useItem(it); return true; } }
    /* v0.40: and a drink is something with a drink in it. An empty skin was 'drunk' every four seconds for the rest of the sentence, which is the stop-and-start you saw */
    if (p.water !== undefined && p.water < AU.drink) { it = sip(); if (it && g.run.time - (au.drankT || -9) > 4) { au.drankT = g.run.time; au.state = 'drinking'; g.useItem(it); return true; } }
    /* rest: only with nothing after him, only if he will not starve doing it */
    var want = p.hp < d.maxHp * AU.restHp[s.bold ? 1 : 0] || (!s.bold && g.spells && g.spells.length && p.fp < d.maxFp * 0.4);
    if (want && !nearThreat(14) && !(p.nut < 150 && !p.inv.some(mealK)) && g.run.time - (au.restAt || -99) > 20) { au.restAt = g.run.time; if (g.startRest()) { au.state = 'resting'; return true; } }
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
    /* v0.54: three facts every rule below is tried against. Measured over many fights, the careful man lost to the reckless one wherever he ignored them.
       shotBy: who has a line to him and something to loose down it. Waiting, baiting and backing off are all time, and under fire time is arrows.
       touch: the blades already at arm's length. canBreak: whether he could get clear of them at all. He is seldom much quicker than what is on him, and a man
       who turns from a blade he cannot outpace is struck in the back for every step: he gains nothing and gives up his own blows. */
    var T = AU.tune, shotBy = T.fire ? hot.filter(function (e) { return shooter(e) && !helpless(e) && e._d < 11 && F.los(p.x, p.y, e.x, e.y); }) : [], touch = hot.filter(function (e) { return !shooter(e) && !helpless(e) && e._d <= foeReach(e) + T.touch; }), v0 = mySpeed(),
      canBreak = touch.every(function (e) { var ve = e.def.spd * (e.st.slow ? 0.5 : 1); return v0 > ve && (foeReach(e) + 0.4 - e._d) / (v0 - ve) < T.breakT; });   /* the time it would take to be out of its reach, at the difference between his pace and its: more than one blow's worth, and it is not worth turning his back */
    /* Running is only worth it if it gets him somewhere: he must be clearly the quicker, and he gives it a few seconds. If they are still
       on him after that, he turns: a cornered man who keeps running only dies tired. */
    var canRun = mySpeed() > fast * 1.2 || near._d > 6, now = g.run.time, bad = p.hp < p.d.maxHp * AU.fleeHp || odds(close.length ? close : [near]) > (now - (au.backAt || -9) < 1 ? 1.0 : 1.25);   /* v0.30: once falling back, he does not turn about the moment the odds are a hair better */
    if (bad && canRun && canBreak && !shotBy.length && !(au.fleeBan > now)) { if (!(au.fleeFrom > now - AU.flee[0] - 1)) au.fleeFrom = now; if (now - au.fleeFrom > AU.flee[0]) { au.fleeBan = now + AU.flee[1]; bad = false; } } else bad = false;
    /* 1. a blow is beginning within reach of him: get out from under it */
    var wind = null; for (i = 0; i < hot.length; i++) { var e = hot[i]; if (!shooter(e) && e.wind > 0 && !helpless(e) && !e.st.fear && !stale(e) && e._d <= foeReach(e) + 0.55 && canDodge(e)) { wind = e; break; } } if (au.outBan > g.run.time) wind = null;
    if (wind && hot.filter(function (q) { return !shooter(q) && !helpless(q) && q._d <= foeReach(q) + 0.6; }).length >= T.crowd) wind = null;   /* v0.44: with three or more at arm's length there is always a blow beginning: stepping out from under one walks him into the next. He stands and fights. */
    if (wind) { if (au.windOf !== wind || g.run.time - au.windAt > 1.2) { au.windOf = wind; au.windAt = g.run.time; } if (g.run.time - au.windAt >= AU.react) { if (!au.outSince || now - (au.outLast || -9) > 1) au.outSince = now; au.outLast = now; if (now - au.outSince > 3) { au.outBan = now + 4; au.outSince = null; }   /* v0.33: three seconds of nothing but stepping aside is enough: he stands and trades blows a while */
      au.state = 'stepping out from under ' + wind.def.n; if (au.outOf === wind && now - au.outAt < 0.18 && au.outV && clearAt(p.x + au.outV.x * 0.55, p.y + au.outV.y * 0.55)) { g.moveV = { x: au.outV.x, y: au.outV.y }; p.path = null; p.tgt = null; return true; } if (away(wind.x, wind.y)) { au.outOf = wind; au.outAt = now; au.outV = { x: g.moveV.x, y: g.moveV.y }; return true; } } else { wait(); return true; } }
    /* 2. hurt, or outmatched: go back the way he came, if he can outpace them */
    if (bad) { au.state = p.hp < p.d.maxHp * AU.fleeHp ? 'getting out, hurt' : 'falling back: too many'; if (retreat(hot)) { au.backAt = now; return true; } au.fleeBan = now + AU.flee[1]; }
    /* 3. with a bow or a spell: keep the distance and loose. A shot is safe if it is away before the nearest blade can be on him. If it is
       not, and he is clearly the quicker, he opens the distance first (round them, if the room allows: not into a corner); if he cannot,
       he does what a swordsman does, below: stays a step outside its reach, lets it swing at air, and looses while it recovers. */
    if (bow() || hasSpell()) { var melee = hot.filter(function (e) { return !shooter(e); })[0], dn = melee ? melee._d : 99, shootD = melee ? foeReach(melee) + 0.3 + fast * swingT() : 0, unsafe = !!melee && dn < shootD, pays = !!melee && mySpeed() > fast * 1.25;
      if (pays && !(au.kiteBan > now) && (au.kiting ? dn < shootD + AU.kite[0] : unsafe)) { if (!au.kiting) { au.kiting = true; au.kiteFrom = now; au.kiteAt = -9; au.kiteP = { x: p.x, y: p.y, t: now }; }
        /* v0.54: opening the distance means MOVING. Backed into a corner he used to stand for three seconds 'keeping it at a distance' while it hit him. Four tenths of a second without ground gained and he turns and fights. */
        if (now - au.kiteP.t > 0.4) { if (Math.hypot(p.x - au.kiteP.x, p.y - au.kiteP.y) < 0.2) au.kiteBan = now + 3; au.kiteP = { x: p.x, y: p.y, t: now }; }
        if (now - au.kiteFrom > AU.kite[1]) au.kiteBan = now + swingT() + 0.25;
        else { au.state = 'keeping ' + melee.def.n + ' at a distance'; var kw = au.kiteW; if (!kw || now - au.kiteAt > 0.2 || Math.hypot(kw.wx - p.x, kw.wy - p.y) < 0.3) { var kn = fleeTile(hot.filter(function (e) { return !shooter(e); })); if (kn && kw && Math.hypot(kw.wx - p.x, kw.wy - p.y) >= 0.3 && now - au.kiteAt < 0.6 && clearAt(kw.wx, kw.wy) && Math.cos(Math.atan2(kn.wy - p.y, kn.wx - p.x) - Math.atan2(kw.wy - p.y, kw.wx - p.x)) < 0) kn = kw;   /* v0.30: not turned about on the spot: the old line holds a little longer */ if (kn !== kw) au.kiteAt = now; kw = au.kiteW = kn; }
          if (kw) { var kd = Math.hypot(kw.wx - p.x, kw.wy - p.y) || 1; g.moveV = { x: (kw.wx - p.x) / kd, y: (kw.wy - p.y) / kd }; p.path = null; p.tgt = null; return true; } au.kiteBan = now + 2.5; } }
      au.kiting = false; au.kiteW = null;
      if (!unsafe || !canDodge(melee) || melee.cd > swingT() + AU.margin) { var t = hot.filter(function (e) { return F.los(p.x, p.y, e.x, e.y); })[0] || near; au.state = 'loosing at ' + t.def.n;
        if (F.los(p.x, p.y, t.x, t.y)) { if (spell(t, t._d)) return true; if (bow() && t._d <= 9) { face(t); p.path = null; p.tgt = null; g.attack(); wait(); return true; } } if (bow()) { p.tgt = t; return true; } } }
    /* 4. more than one blade coming: get to a narrow place first, where they must come one at a time */
    var blades = hot.filter(function (e) { return !shooter(e) && e._d < 8; });
    if (au.chokeTo && p.path && p.path.au === au.chokeTo && blades.length >= 1 && now - au.chokeFrom <= AU.choke && !narrow(fl(p.x), fl(p.y))) { au.state = 'falling back to a narrow place'; return true; }   /* v0.30: begun, it is finished: not abandoned the moment one of them drops back */
    au.chokeTo = null;
    if (blades.length >= 2 && !narrow(fl(p.x), fl(p.y)) && !(au.chokeBan > now) && (!T.gate || (!touch.length && !shotBy.length))) { if (!(au.chokeFrom > now - AU.choke - 2)) au.chokeFrom = now; if (now - au.chokeFrom > AU.choke) au.chokeBan = now + 15; else if (toChoke(hot)) { au.state = 'falling back to a narrow place'; au.backAt = now; return true; } }
    var held = blades.length >= 2 && narrow(fl(p.x), fl(p.y));
    /* 5. blade to blade, one at a time */
    var t2 = near, rE = foeReach(t2), rM = myReach(t2), d2 = t2._d, others = hot.filter(function (e) { return e !== t2 && !shooter(e) && e._d < foeReach(e) + 1.3 && e.cd < swingT() + 0.25; });
    au.state = 'fighting ' + t2.def.n;
    /* v0.54: a man with a spell and the Focus for it does not put it away because the thing has reached him. Once they were at arm's length he fought on with his staff alone, which is the worst weapon he has. */
    if (T.castClose && touch.length && hasSpell() && F.los(p.x, p.y, t2.x, t2.y) && spell(t2, d2)) { au.state = 'loosing at ' + t2.def.n; return true; }
    if (hot.filter(function (q) { return !shooter(q) && !helpless(q) && q._d <= foeReach(q) + 0.6; }).length >= AU.crowd) { p.tgt = t2; return true; }   /* v0.44: ringed by three or more, there is no opening to wait for (the ones behind are waiting for theirs): he strikes */
    if (shotBy.length && T.fireBold) { var sh0 = shotBy[0]; t2 = touch.length ? touch[0] : near; au.state = 'fighting ' + t2.def.n; if (!touch.length && !bow() && sh0._d < T.fireGo) t2 = sh0; if (bow() && F.los(p.x, p.y, t2.x, t2.y) && t2._d <= 9 && !touch.length) { face(t2); p.path = null; p.tgt = null; g.attack(); wait(); return true; } p.tgt = t2; return true; }   /* v0.54: under fire there is no waiting for an opening: the blade at his throat first, else the nearest of them, bow or no bow */
    if (shooter(t2) || helpless(t2) || (rM > rE + 0.75 && !bow())) { p.tgt = t2; return true; }                 /* an archer is run down; a helpless thing is struck; a longer weapon strikes first */
    if (others.length >= 1 && !held && canRun && au.crumbs.length > 2 && !(au.fleeBan > now) && (!T.gate || (canBreak && !shotBy.length && touch.length < 2))) { au.state = 'drawing them out one at a time'; if (retreat(hot)) { au.backAt = now; return true; } }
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
  function loot(R) { var p = g.p, F = g.F, s = set(), best = null, bd = R || AU.lootR, i, full = p.inv.length >= 30, low = 1e9;
    if (p.d.burden) return false;
    /* v0.33: with the pack full, a thing is only picked up if it joins a heap he already carries, or is worth more than the least of what he has (which tidy() will then put down) */
    if (p.inv.length >= AU.packFull) p.inv.forEach(function (x) { if (!g.slotOf(x)) low = Math.min(low, keepV(x)); });
    /* v0.40: one short of full, a thing is not picked up only to be put straight down again: a bow off every dead archer was walked to, lifted and dropped, forty times in a sentence */
    function room(it) { if (p.inv.length < AU.packFull - 1) return true; var d = idef(it); if (p.inv.length < AU.packFull && keepV(it) >= 31) return true; if ((d.stack || /potion|scroll|food|gem/.test(d.cls)) && p.inv.some(function (o) { return o.k === it.k && o.buc === it.buc && !!o.bknown === !!it.bknown && !g.slotOf(o); })) return true; return !full && keepV(it) > low + 5; }
    for (i = 0; i < F.items.length; i++) { var q = F.items[i], it = q.it; if (q._auSkip || it.shop || it.owner || (it.bknown && it.buc < 0)) continue; if (!F.seen[fl(q.y) * F.n + fl(q.x)]) continue; if (!room(it)) { q._auSkip = 1; continue; } var d = g.dist(q, p); if (d < bd) { bd = d; best = q; } }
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

  // ------------------------------------------------------------------ v0.30: people. Merchants, prisoners, crooks, goblins
  /* Gold he keeps back from arms and armour, so there is always bread money; and how many he will have at his back. */
  /* v0.40: water. The places on this floor he has seen where a skin can be filled: wells, clean furniture, the bank of open water; and, for a man with nothing
     left to drink, the doubtful ones too (a bucket, wash water, a puddle, foul water, a fountain that may do anything) */
  function waters() { var F = g.F, p = g.p, n = F.n, sn = F.seen, now = g.run.time, out = [], WA = D.WATER, i; if (au.watF !== F.id) { au.bank = {}; au.wat = null; } if (au.wat && au.watF === F.id && now - au.watT < 2.5) return au.wat;
    F.props.forEach(function (pr) { if (pr._auNo > now || pr.broken || !sn[fl(pr.y) * n + fl(pr.x)]) return; if (pr.id === 'well') out.push({ o: pr, kind: 'well', ok: 1 }); else if (WA.at[pr.id] && g.waterAt(pr)) { var o = WA.at[pr.id]; out.push({ o: pr, kind: pr.id, ok: !(o.foul && (!o.foulIn || o.foulIn.test(pr.room || ''))) }); } });
    (F.perils || []).forEach(function (q) { if (q.type === 'fountain' && !q.gone && !(q._auNo > now) && sn[fl(q.y) * n + fl(q.x)]) out.push({ o: q, kind: 'fountain', ok: 0 }); });
    if (F.water) { var best = -1, bd = 1e9, bank = au.bank || (au.bank = {}); for (i = 0; i < n * n; i++) { if (!F.water[i] || !sn[i]) continue; var x = i % n, y = (i - x) / n, k; for (k = 0; k < 4; k++) { var ax = x + DX[k], ay = y + DY[k], j = ay * n + ax; if (ax < 1 || ay < 1 || ax >= n - 1 || ay >= n - 1 || F.water[j] || !sn[j] || F.wall[j] || F.block[j]) continue; if (bank[j] && bank[j]._auNo > now) continue; var d = (ax + 0.5 - p.x) * (ax + 0.5 - p.x) + (ay + 0.5 - p.y) * (ay + 0.5 - p.y); if (d < bd) { bd = d; best = j; } } }
      if (best >= 0) { var b = bank[best] || (bank[best] = { x: best % n + 0.5, y: fl(best / n) + 0.5 }); out.push({ o: b, kind: 'wet', ok: !WA.foulStyles.test(F.def.style) }); } }
    au.wat = out; au.watF = F.id; au.watT = now; return out; }
  function water() { var p = g.p, F = g.F, now = g.run.time; if (p.water === undefined || !g.waterNeed || !g.drinkAt || !g.waterNeed() || nearThreat(9)) return false;
    var room = g.skinRoom(), left = g.skinLeft(), dry = p.water < AU.drink && !sip(), R = dry || (room && !left) ? AU.thirstFar : room >= 2 ? AU.fill[1] : room >= 1 || p.water < 500 ? AU.fill[0] : 0, any = dry || (left === 0 && p.water < 500), best = null, bd = R;
    if (!R || (!room && p.water >= 500)) return false;
    waters().forEach(function (w) { if (!w.ok && !any) return; if (w.kind === 'fountain' && !dry) return; if (D.WATER.at[w.kind] && !D.WATER.at[w.kind].fill && !dry) return; var d = g.dist(w.o, p) + (w.ok ? 0 : 6); if (d < bd) { bd = d; best = w; } });
    if (!best) return false; var o = best.o, wet = best.kind === 'wet';
    if (goUse(o, wet ? 0.45 : 1.6, function () { var done = false;
      if (wet) done = !!(F.nearWater && F.nearWater(p.x, p.y, 1.1)) && g.drinkAt('wet'); else if (best.kind === 'well') done = g.drinkAt('well'); else if (best.kind === 'fountain') done = !!g.act('search', 0.8, function () { g.drinkFountain(o); }); else done = g.drinkAt(o.id, o);
      if (!done && o._auTry > 2) o._auNo = now + AU.waterNo; au.wat = null; return !!done; }, dry ? 'going to water' : 'filling the waterskin')) {
      /* water he has been walking to for half a minute and has not drunk at cannot be got at from here: it is left alone for a while, not walked at for ever */
      if (au.watAt !== o) { au.watAt = o; au.watT0 = now; } else if (now - au.watT0 > AU.waterGiveUp) { o._auNo = now + AU.waterNo; o._auTry = 0; o._auAt = null; au.wat = null; au.watAt = null; p.path = null; return false; } return true; }
    o._auNo = now + AU.waterNo; o._auTry = 0; o._auAt = null; au.wat = null; return false; }
  AU.waters = waters;
  function reserve() { return 20 + (g.area.tier || 0) * 6; }
  function band() { var p = g.p; return g.allies.filter(function (a) { return !a.dead && a !== p.mount && a.life > 1e8; }).length; }
  function count(f) { return g.p.inv.reduce(function (a, it) { return a + (f(it) ? (it.q || 1) : 0); }, 0); }
  function idef(it) { return D.ITEMS[it.k] || {}; }
  function slotFor(it) { var d = idef(it); return d.cls === 'weapon' ? 'weapon' : d.cls === 'armor' ? (d.slot === 'shield' ? 'offhand' : d.slot) : null; }
  function casterK(d) { return !!(d && (d.zap || d.ward || (d.imp && (d.imp.spell || d.imp.cspd || d.imp.wardp)))); }
  /* what a thing is worth to him to wear or wield: blows a second for a weapon, armour for armour; what is known to be cursed, nothing */
  function worth(it) { var d = idef(it), e = it.id ? (it.ench || 0) : 0;   /* an enchantment counts once it is known, not before */ if (it.bknown && it.buc < 0) return -9;
    if (d.cls === 'weapon') return ((d.dmg ? (d.dmg[0] + d.dmg[1]) / 2 : 1) + e) / (d.t || 0.6) * (1 + Math.max(-0.2, ((d.reach || 1.2) - 1.2) * 0.3));   /* blows a second, and a little for reach */
    if (d.cls === 'armor') return (d.ac || 0) + (d.ward || 0) * 0.3 + e; return 0; }
  AU.worthOf = function (it) { return worth(it); };
  function sameKind(a, b) { var da = idef(a), db = idef(b); return !!da.ranged === !!db.ranged && !!da.thrown === !!db.thrown && casterK(da) === casterK(db); }
  function better(it) { var p = g.p, s = slotFor(it), cur = s && p.eq[s], d = idef(it); if (!s || worth(it) <= 0) return false; if (cur && cur.buc < 0 && cur.bknown) return false;
    if (d.two && p.eq.offhand) return false; if (s === 'offhand' && p.eq.weapon && idef(p.eq.weapon).two) return false;
    if (!cur) return s !== 'weapon' || !g.p.eq.weapon; if (s === 'weapon' && !sameKind(it, cur)) return false; return worth(it) > worth(cur) * 1.25 + 0.3; }
  function healK(it) { return idef(it).cls === 'potion' && /heal/.test(it.k) && g.isKnown(it); }
  /* v0.40: what is a meal, what is a drink, and what is neither though it is filed with them (the skin, the cures, a fish worth three hundred gold) */
  function mealK(it) { var d = idef(it); return d.cls === 'food' && (d.nut || 0) >= AU.mealNut && !d.skin && !d.cure && !d.drink && (d.cost || 0) < AU.mealCost && !(it.bknown && it.buc < 0); }
  function cureK(it) { var d = idef(it); return d.cls === 'food' && !d.skin && !mealK(it) && !(d.drink >= 100); }
  function drinkK(it) { var d = idef(it); if (d.skin) return (it.charges || 0) > 0; if (it.k === 'water') return g.isKnown(it) && !(it.bknown && it.buc !== 0); return !!(d.drink >= 100 && !d.cure && g.isKnown(it)); }
  function gone(it) { return g.freshness ? g.freshness(it) : 0; }
  /* the meal he takes: nothing rotten unless he is starving; what is going off before what will keep; cooked before raw */
  function meal() { var p = g.p, c = p.inv.filter(mealK).filter(function (q) { return gone(q) < 2 || p.nut < AU.starving; }); if (!c.length) return null;
    var v = function (q) { var d = idef(q), f = gone(q); return (f === 2 ? 100 : 0) + (d.raw ? 20 : 0) - f * 5 + (d.keep ? 0 : 3); }; return c.sort(function (a, b) { return v(a) - v(b); })[0]; }
  /* the drink he takes: the skin first (it can be filled again), then plain water, then whatever else is wet */
  function sip() { var c = g.p.inv.filter(drinkK); if (!c.length) return null; var v = function (q) { return idef(q).skin ? 0 : q.k === 'water' ? 1 : 2; }; return c.sort(function (a, b) { return v(a) - v(b); })[0]; }
  AU.meal = meal; AU.sip = sip;
  function said(n, r) { if (typeof r === 'string' && r && r !== 'stay') g.log(n.def.n + ': \u201c' + r + '\u201d', '#d8d0b8'); }
  function opt(n, re) { var o = n.def.opts(g, n).filter(function (q) { return re.test(q.l) && !q.off; })[0]; return o || null; }
  function costOf(o) { var m = /\((\d+)g\)/.exec(o.l); return m ? +m[1] : 0; }
  function use(n, o) { var r = o.f(); g.recalc(); g.relook(); said(n, r); return true; }
  /* trading at a stall: what he has outgrown goes; then bread, water, bandages, known draughts, ammunition; then one better thing */
  function trade(n) { var p = g.p, sh = g.shop, st = (n.stock || []), did = [], gear = sh.buyMul >= 1;
    function price(i) { return g.price(g.baseCost(st[i]) * sh.buyMul); }
    p.inv.slice().forEach(function (it) { var s = slotFor(it), d = idef(it); if (!s || g.slotOf(it) || it.own || it.gift || d.thrown || it.k === 'rags') return; var cur = p.eq[s]; if (!cur || (s === 'weapon' && !sameKind(it, cur)) || worth(it) > worth(cur)) return; var nm = g.itemName(it); if (g.sell(it)) did.push('sold ' + nm); });
    function stock(pred, want, keep) { var k = 0, j, c, bc; while (want() && k++ < 8) { j = -1; bc = 1e9; for (var i = 0; i < st.length; i++) if (pred(st[i]) && !(st[i].bknown && st[i].buc < 0)) { c = price(i); if (c < bc) { bc = c; j = i; } } if (j < 0 || p.gold - bc < keep) return; var nm = g.itemName(st[j]); if (!g.buy(j)) return; did.push('bought ' + nm); } }
    if (st.length) { stock(mealK, function () { return count(mealK) < 3; }, 4);   /* v0.40: meals, counted as meals: the skin and the cures used to count as two of his three */
      if (p.water !== undefined) stock(function (q) { return drinkK(q) && !idef(q).skin; }, function () { return g.skinLeft && g.skinLeft() + count(function (q) { return drinkK(q) && !idef(q).skin; }) < 2; }, 4);   /* something to drink is bought only when the skin is nearly dry */
      stock(function (q) { return q.k === 'bandage'; }, function () { return count(function (q) { return q.k === 'bandage'; }) < 3; }, 8);
      stock(healK, function () { return count(healK) < 3; }, 12);
      var am = g.weaponDef && g.weaponDef().ranged; if (am) stock(function (q) { return q.k === am; }, function () { return count(function (q) { return q.k === am; }) < 30; }, 8);
      if (gear) { var best = -1, gain = 0; for (var i = 0; i < st.length; i++) { var it = st[i]; if (!better(it) || p.gold - price(i) < reserve()) continue; var s = slotFor(it), gn = worth(it) - (p.eq[s] ? worth(p.eq[s]) : 0); if (gn > gain) { gain = gn; best = i; } }
        if (best >= 0) { var b = st[best], nm = g.itemName(b); if (g.buy(best)) { var mine = p.inv.indexOf(b) >= 0 ? b : p.inv.filter(function (q) { return q.k === b.k; }).pop(); did.push(mine && g.equip(mine) ? 'bought ' + nm + ' and put it on' : 'bought ' + nm); } } } }
    g.shop = null; g.dialog = null;
    /* one line: the same thing bought three times is said once, three times over; the arms come first */
    var tally = {}, order = []; did.forEach(function (x) { if (!tally[x]) { tally[x] = 0; order.push(x); } tally[x]++; }); order.sort(function (a, b) { return (/put it on/.test(b) ? 1 : 0) - (/put it on/.test(a) ? 1 : 0); });
    var words = order.map(function (x) { return tally[x] > 1 ? x.replace(/^(sold|bought) /, '$1 ' + tally[x] + ' \u00d7 ') : x; });
    g.log('Autoplay, at the ' + n.def.n.toLowerCase() + ': ' + (words.length ? words.join(', ') : 'nothing worth the coin') + '.', '#e8c66a'); }
  /* what each kind of person is to him, given the switches; null if nothing */
  var DEALS = {
    trader: 'trade', shopkeeper: 'trade', chemist: 'trade', armorsmith: 'trade', baker: 'bread', cleric: 'mend',
    prisoner: 'free', criminal: 'crook', bigchief: 'tribute', nurse: 'nurse', alewife: 'bread' };
  function errandOf(n, s) { var k = DEALS[n.id] || (/^v_/.test(n.id) ? 'trade' : null), p = g.p; if (n.id === 'stalker') return n.stalking && !n.paid && !n.dead && !n._auSkip ? 'shadow' : null;   /* v0.40: he does not let it follow him */ if (!k || n.dead || n._auDone || n._auSkip) return null;
    if (k === 'nurse') return s.trade && (p.hp < p.d.maxHp * 0.7 || p.st.bleed || (g.woeList && g.woeList().some(function (q) { return q.def.kind !== 'curse'; }))) && p.gold >= 15 ? 'nurse' : null;   /* v0.36 */
    if (k === 'trade' || k === 'bread' || k === 'mend') { if (!s.trade) return null;
      if (k === 'bread' && (count(mealK) >= 3 || p.gold < 20)) return null;   /* v0.40: meals, not the skin and the cures */
      if (k === 'mend' && !(p.hp < p.d.maxHp * 0.7 || p.st.sick || p.st.poison || ['weapon', 'offhand', 'body', 'head', 'hands', 'feet', 'cloak', 'belt', 'ring1', 'ring2', 'amulet'].some(function (sl) { var it = p.eq[sl]; return it && it.bknown && it.buc < 0; }))) return null;
      if (k === 'trade' && !opt(n, /^(Trade|Fence my goods|Buy what fell)/)) return null; return k; }
    if (!s.band) return null;
    if (k === 'crook') return n.used ? (s.trade ? 'trade' : null) : 'crook';
    if (k === 'tribute') return !n.paid && g.area.truce !== 'goblin' && opt(n, /^Offer tribute/) && p.gold - costOf(opt(n, /^Offer tribute/)) >= reserve() * 2 ? 'tribute' : null;
    return k; }
  function deal(n, k, s) { var p = g.p, o;
    if (k === 'shadow') { o = opt(n, /^Teach me/) || opt(n, /^Get away/); if (o) use(n, o); g.dialog = null; return true; }
    if (k === 'free') { if (n.chained) { o = (s.keys && opt(n, /^Pick the shackle/)) || (s.keys && spare('cellkey') && opt(n, /^Use a cell key/)) || (p.hp > p.d.maxHp * 0.45 && opt(n, /^Break the chains/));
        if (!o || (n._auTry = (n._auTry || 0) + 1) > 4) return true; au.state = 'freeing a prisoner'; use(n, o); return !n.chained ? false : n._auTry > 4; }
      o = band() < AU.bandMax ? opt(n, /^Come with me/) : opt(n, /^Run/); if (o) { au.state = 'freeing a prisoner'; use(n, o); } return true; }
    if (k === 'crook') { o = band() < AU.bandMax && opt(n, /^Team up/); if (o) use(n, o); if (s.trade && (o = opt(n, /^Fence my goods/))) { use(n, o); if (g.shop) trade(n); } return true; }
    if (k === 'tribute') { o = opt(n, /^Offer tribute/); if (o) use(n, o); return true; }
    if (k === 'nurse') { if ((o = opt(n, /^Bind and dress/)) && p.gold - costOf(o) >= 0) use(n, o); if ((o = opt(n, /^Physic/)) && p.gold - costOf(o) >= 0) use(n, o); n._auDone = 1; return true; }
    if (k === 'mend') { if (p.hp < p.d.maxHp * 0.7 && (o = opt(n, /^Be healed/))) use(n, o); if ((p.st.sick || p.st.poison) && (o = opt(n, /^Cure what ails/)) && p.gold - costOf(o) >= 0) use(n, o); if ((o = opt(n, /^Lift my curses/)) && p.gold - costOf(o) >= reserve()) use(n, o); return true; }
    if (k === 'bread') { var j = 0; while (j++ < 4 && count(mealK) < 3 && (o = opt(n, /^(Buy (a loaf|hardtack)|A meat pie)/)) && p.gold - costOf(o) >= 4) use(n, o); return true; }
    /* a smith: mended, edged, reinforced, while there is money beyond the reserve; then his stall */
    if (n.id === 'armorsmith') ['^Mend my', '^Put an edge', '^Reinforce'].forEach(function (re) { o = opt(n, new RegExp(re)); if (o && p.gold - costOf(o) >= reserve()) use(n, o); });
    if (n.id === 'chemist' && (o = opt(n, /^Name my potions/)) && p.inv.filter(function (q) { return idef(q).cls === 'potion' && !g.isKnown(q); }).length >= 3 && p.gold - costOf(o) >= reserve()) use(n, o);
    o = opt(n, /^(Trade|Fence my goods|Buy what fell)/); if (o) { o.f(); if (g.shop) trade(n); } g.shop = null; g.dialog = null; return true; }
  var DOING = { shadow: 'turning on', nurse: 'going to be nursed by', trade: 'going to trade with', bread: 'going to buy bread from', mend: 'going to be mended by', free: 'going to free', crook: 'going to talk with', tribute: 'going to pay tribute to' };
  function errand(s) { var p = g.p, F = g.F, best = null, bk = null, bd = 1e9, now = g.run.time; if (nearThreat(9)) return false;
    g.npcs.forEach(function (n) { if (n.dead || !F.seen[fl(n.y) * F.n + fl(n.x)]) return; var k = errandOf(n, s); if (!k) return; var d = g.dist(n, p); if (d < bd) { bd = d; best = n; bk = k; } });
    if (!best) return false;
    if (au.erOf !== best) { au.erOf = best; au.erAt = now; } if (now - au.erAt > 40) { best._auSkip = 1; return false; }
    au.state = DOING[bk] + ' ' + (bk === 'free' ? 'a prisoner' : 'the ' + best.def.n.toLowerCase());
    if (bd < 1.35 && F.los(p.x, p.y, best.x, best.y)) { p.path = null; p.tgt = null; if (now - (au.talkT || -9) < 0.5) { wait(); return true; } au.talkT = now; if (deal(best, bk, s)) best._auDone = 1; return true; }
    if (p.path && (p.path.au === best || (best._auDoor && p.path.au === best._auDoor))) return true; if (go(best.x, best.y, null, 1.0)) { p.path.au = best; return true; }
    /* a prisoner behind a locked door: the door first, if he has the means */
    var dr = bk === 'free' && s.keys ? (best._auDoor = best._auDoor || cellDoor(best)) : null;
    if (dr && dr.state !== 'open' && (dr._auTry || 0) < 5 && (dr.state !== 'locked' || (dr.key && spare(dr.key)) || g.findItem('lockpick') || g.findItem('skeletonkey'))) { au.state = dr.state === 'locked' ? 'unlocking a cell' : 'opening a cell';
      if (Math.hypot(dr.x + 0.5 - p.x, dr.y + 0.5 - p.y) < 1.5) { p.path = null; dr._auTry = (dr._auTry || 0) + 1; g.useDoor(dr); return true; }
      if (go(dr.x + 0.5, dr.y + 0.5, null, 0.35)) { p.path.au = dr; return true; } }
    best._auSkip = 1; return false; }
  function cellDoor(n) { var F = g.F, best = null, bd = 5, k; for (k in F.doors) { var d = F.doors[k]; if (d.state === 'open' || d.imp) continue; var dd = Math.hypot(d.x + 0.5 - n.x, d.y + 0.5 - n.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  /* a goblin he can afford, not yet struck, and nothing else on him: he walks up with his purse open */
  function parley(list) { var p = g.p, F = g.F, now = g.run.time; if (!g.parleyable || band() >= AU.bandMax) return false;
    var c = list.filter(function (e) { return g.parleyable(e) && !e._auNoParley && e._d < 9 && F.los(p.x, p.y, e.x, e.y) && p.gold >= g.parleyPrice(e) + reserve(); }).sort(function (a, b) { return a._d - b._d; })[0];
    if (!c || list.some(function (e) { return e !== c && onto(e) && !g.parleyable(e) && e._d < 8; })) return false;
    if (c._d < 1.5) { p.path = null; p.tgt = null; au.state = 'buying the ' + c.def.n; c._auNoParley = 1; g.parley(c, 'gold'); return true; }
    if (!c._auPA) c._auPA = now; if (now - c._auPA > 12) { c._auNoParley = 1; return false; }
    au.state = 'going to buy the ' + c.def.n; p.sneak = !p.mount && c.aware < 2;   /* quietly: one that has marked him as prey listens less well */ if (p.path && p.path.au === c && now - (c._auPT || -9) < 0.4) return true;
    if (go(c.x, c.y, null, 1.1)) { p.path.au = c; c._auPT = now; return true; } c._auNoParley = 1; return false; }
  // ------------------------------------------------------------------ v0.33: his pack. What is kept, what is dropped, what is put on
  /* How much a thing in the pack is worth keeping, 0 to 100. Under 10 is junk. */
  function keepV(it) { var d = idef(it), p = g.p, cls = d.cls; if (g.slotOf(it)) return 100; if (it.bknown && it.buc < 0) return 1; if (cls === 'key' || it.own || it.gift) return 90;
    if (it.k === 'lockpick' || it.k === 'skeletonkey') return 70; if (it.k === 'carddeck') return 60; if (d.tarot !== undefined) return it.pre || it.suf ? 40 : 14;   /* v0.37 */
    if (d.skin) return 95;   /* v0.40: the skin is never thrown away, full or empty */
    if (d.bomb) return g.bombSpec && /set|mine/.test((g.bombSpec(it) || {}).land || '') ? 12 : 58;   /* v0.44: what he can throw he keeps; what must be set down and run from, he does not use */
    if (cls === 'food' && cureK(it)) return 42;
    if (cls === 'food' && mealK(it)) return gone(it) === 2 ? 3 : count(mealK) <= 5 ? 45 : 9;
    if (drinkK(it) || it.k === 'water' || d.drink >= 100) return count(drinkK) <= 4 ? 45 : 9;
    if (it.k === 'bandage') return 50; if (cls === 'potion') return healK(it) ? 60 : 30; if (cls === 'wand') return 40; if (cls === 'scroll' || cls === 'ring' || cls === 'amulet' || cls === 'gem') return 32; if (cls === 'book') return 28;
    if (cls === 'ammo') { var am = g.weaponDef && g.weaponDef().ranged; return it.k === am ? 55 : 4; }
    if (it._auBow) return 56;   /* v0.40: the bow he put by when the arrows ran out */
    var s = slotFor(it); if (s) { if (d.thrown) return 14; var cur = p.eq[s]; if (!cur) return 50;
      /* v0.40: an archer keeps one hand weapon by him, the best he has */
      if (s === 'weapon' && idef(cur).ranged && !d.ranged && !casterK(d) && !(it.bknown && it.buc < 0) && !p.inv.some(function (q) { var dq = idef(q); return q !== it && !g.slotOf(q) && slotFor(q) === 'weapon' && !dq.ranged && !dq.thrown && !casterK(dq) && (worth(q) > worth(it) || (worth(q) === worth(it) && p.inv.indexOf(q) < p.inv.indexOf(it))); })) return 48; if (s === 'weapon' && !sameKind(it, cur)) return d.ranged || bow() ? 6 : 12; return worth(it) > worth(cur) ? 52 : 5; }
    if (cls === 'tool') return 22; return 12; }
  AU.keepV = function (it) { return keepV(it); };
  function wt(it) { var w = idef(it).w; return (w === undefined ? 1 : w) * (it.q >= 1 ? it.q : 1); }
  function dropIt(it, why) { var F = g.F, nm = g.itemName(it); if (!g.drop(it)) { it._auKeep = 1; return false; } F.items.forEach(function (q) { if (q.it === it || (q.it && q.it.k === it.k && g.dist(q, g.p) < 1.2)) q._auSkip = 1; }); g.log('Autoplay: drops the ' + nm + ' (' + why + ').', '#e8c66a'); return true; }
  /* burdened, or the pack nearly full: the least worth keeping goes, and is not picked up again */
  function tidy() { var p = g.p, now = g.run.time; if (now - (au.tidyT || -9) < 0.6 || nearThreat(7)) return false; var full = p.inv.length >= AU.packFull, bur = p.d.burden > 0; if (!full && !bur) return false;
    var c = p.inv.filter(function (it) { return !g.slotOf(it) && !it._auKeep; }).map(function (it) { return { it: it, v: keepV(it), w: wt(it) }; }); if (!c.length) return false;
    c.sort(function (a, b) { return bur ? (a.v / Math.max(0.2, a.w)) - (b.v / Math.max(0.2, b.w)) : a.v - b.v; }); var w = c[0]; if (w.v >= (bur ? 46 : 31)) return false;
    au.tidyT = now; au.state = 'sorting his pack'; return dropIt(w.it, bur ? 'too heavy' : 'no room'); }
  /* something better than what he wears, in his pack: on it goes. What he does not know to be safe he tries only if it is much better. */
  function gearUp() { var p = g.p, now = g.run.time; if (now - (au.gearT || -9) < 1.5 || nearThreat(8) || p.act) return false; au.gearT = now;
    /* v0.40: a bow with nothing to shoot is a poor club. With the quiver empty he takes up the best hand weapon he carries, and goes back to the bow when he has
       a handful of arrows again */
    var cw = p.eq.weapon, cwd = cw && idef(cw), hand = function (q) { var dq = idef(q); return slotFor(q) === 'weapon' && !g.slotOf(q) && !dq.ranged && !dq.thrown && !casterK(dq) && !(q.bknown && q.buc < 0) && worth(q) > 0; };
    if (cw && cwd.ranged && !g.findItem(cwd.ranged) && !(cw.bknown && cw.buc < 0)) { var side = p.inv.filter(hand).sort(function (a, b) { return worth(b) - worth(a); })[0];
      if (side && g.equip(cw)) { if (g.equip(side)) { cw._auBow = 1; au.state = 'taking up a hand weapon'; g.log('Autoplay: no ' + (idef({ k: cwd.ranged }).n || 'arrow') + 's left. He takes up the ' + g.itemName(side) + '.', '#e8c66a'); return true; } g.equip(cw); } }
    else if (cw && !cwd.ranged && !(cw.bknown && cw.buc < 0)) { var bw = p.inv.filter(function (q) { return q._auBow && !g.slotOf(q); })[0], am = bw && idef(bw).ranged; if (bw && am && count(function (q) { return q.k === am; }) >= AU.quiver && g.equip(cw)) { if (g.equip(bw)) { bw._auBow = 0; au.state = 'taking up the bow again'; g.log('Autoplay: arrows again. He takes up the ' + g.itemName(bw) + '.', '#e8c66a'); return true; } g.equip(cw); } }
    for (var i = 0; i < p.inv.length; i++) { var it = p.inv[i], s = slotFor(it), d = idef(it); if (!s || g.slotOf(it) || it._auWorn || d.thrown || (it.bknown && it.buc < 0)) continue; var cur = p.eq[s]; if (!better(it)) continue;
      if (!(it.bknown && it.buc >= 0) && cur && worth(it) < worth(cur) * 1.5) continue; if (cur && cur.bknown && cur.buc < 0) continue;
      it._auWorn = 1; au.state = 'putting on something better'; var nm = g.itemName(it); if (cur && !g.equip(cur)) continue; if (g.equip(it)) { g.log('Autoplay: takes up the ' + nm + '.', '#e8c66a'); return true; } if (cur && !g.slotOf(cur)) g.equip(cur); }
    return false; }
  /* v0.33: is anything getting done? Kills, finds, ground seen, coin, mending. If nothing has changed for a while, whatever he is set on is
     dropped: the thing he is walking to, the creature he is dancing with, the trick he keeps trying. */
  function seenN() { var F = g.F, s = F.seen, n = 0, i; for (i = 0; i < s.length; i++) if (s[i]) n++; return n; }
  function progress() { var p = g.p, now = g.run.time, pg = au.pg; if (pg && now - pg.c < 1) return false; var st = au.state || '';
    var cur = { k: g.run.kills, inv: p.inv.length, q: p.inv.reduce(function (a, it) { return a + (it.q || 1); }, 0), f: g.F.id, seen: seenN(), gold: p.gold, lvl: p.lvl, hp: p.hp, fh: g.foes.reduce(function (a, e) { return a + (alive(e) && onto(e) && g.dist(e, p) < 6 ? e.hp + (e.ew || 0) : 0); }, 0), t: now, c: now };   /* fh: the life left in what is on him: wearing it down is getting something done */
    if (!pg || cur.k !== pg.k || cur.inv !== pg.inv || cur.q !== pg.q || cur.f !== pg.f || cur.seen > pg.seen + 2 || cur.gold !== pg.gold || cur.lvl !== pg.lvl || cur.hp > pg.hp + 1 || cur.fh < pg.fh - Math.max(2, Math.min(12, pg.fh * 0.03)) || (cur.fh > 0 && !pg.fh) || g.restT > 0 || p.sit || p.slp || /^(resting|reading|waiting for you|holding his ground)/.test(st)) { au.pg = cur; return false; }
    pg.c = now; if (now - pg.t < AU.idle) return false;
    /* twenty seconds of nothing */
    au.pg = cur; au.unstuck = (au.unstuck || 0) + 1; (au.trail = au.trail || []).push(Math.round(now) + 's nothing done: ' + st); if (au.trail.length > 12) au.trail.shift();
    if (p.tgt) { p.tgt._auIgn = 1; p.tgt = null; } if (p.path && p.path.au && typeof p.path.au === 'object' && p.path.au !== g.F.exit && p.path.au.type !== 'portal') { p.path.au._auSkip = 1; p.path.au._auDone = 1; } p.path = null; if (au.goal) { au.bad[au.goal.x + ',' + au.goal.y] = 1; au.goal = null; }
    g.F.items.forEach(function (q) { if (g.dist(q, p) < 2.5) q._auSkip = 1; });
    au.outBan = au.kiteBan = au.chokeBan = au.fleeBan = now + 12; au.holdBan = now + 40; au.backAt = 0; au.planT = -9; return true; }
  /* v0.33: side areas. With the switch on he goes into the ones he passes (never a contaminated one), looks them over, and comes out. */
  function sideDoor() { var F = g.F, p = g.p, W = g.run.world, best = null, bd = 1e9; if (F.byway || p.hp < p.d.maxHp * 0.7) return null;
    F.portals.forEach(function (o) { if (!o.byway || o.taint || o.from2 || o._auDone || o._auSkip || !o.found || !F.seen[fl(o.y) * F.n + fl(o.x)]) return; var T = W.floors[o.to]; if (T && T.inited) return; var d = g.dist(o, p); if (d < bd) { bd = d; best = o; } }); return best; }
  function sideOut() { var F = g.F; if (!F.byway) return null; return (F.exit && F.exit.open && F.exit) || F.portals.filter(function (o) { return o.to === F.byway.host; })[0] || null; }
  // ------------------------------------------------------------------ exploring: to the nearest edge of what is known
  /* a cell key is used up by the lock it opens. One is kept back for the way on, once he has seen that the way on wants one. */
  function keyCount(k) { return g.p.inv.reduce(function (a, it) { return a + (it.k === k ? (it.q || 1) : 0); }, 0); }
  function kept(k) { var F = g.F, ex = F.exit; return ex && !ex.open && ex.lock === 'key' && ex.key === k && ex.found !== false && F.seen[fl(ex.y) * F.n + fl(ex.x)] ? 1 : 0; }
  function spare(k) { return keyCount(k) - (k === 'cellkey' ? kept(k) : 0) > 0; }
  /* locked doors wait until there is nothing else left to look at (au.locks): what is behind them may not be worth the key */
  function canOpen(d) { var s = set(); if (d.gaoler) return d.state !== 'open' && (d._auTry || 0) < 40;   /* v0.41: the Gaol Master's door comes down, however long it takes */ if (!d.found || (d._auTry || 0) > 4) return false; if (d.imp) return (d._auTry || 0) < 2; if (d.state === 'closed') return true; if (d.state === 'locked') return !!s.keys && !!au.locks && !!((d.key && spare(d.key)) || g.findItem('lockpick') || g.findItem('skeletonkey')); return false; }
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
        else if ((gl.door._auTry || 0) > (gl.door.gaoler ? 40 : 6)) { au.bad[gl.di] = 1; gl = au.goal = null; }
        else if (Math.hypot(gl.door.x + 0.5 - p.x, gl.door.y + 0.5 - p.y) < 1.5) { p.path = null; gl.door._auTry = (gl.door._auTry || 0) + 1; au.state = gl.door.gaoler ? 'breaking down the door' : gl.door.imp ? 'clearing the way' : gl.door.state === 'locked' ? 'working at a lock' : 'opening a door'; if (!g.useDoor(gl.door) && !p.act) { if (gl.door._auTry > 2) au.bad[gl.di] = 1; au.goal = null; } return true; } }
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
  /* v0.43: spawners. A rat-hole, a nest, a hive: while it stands it sends its own out, and he used to fight them one after another for as long as they came.
     He goes to any he has seen within AU.nestR and breaks it with a blow. Six tries, then it is somebody else's trouble. */
  function nests() { var p = g.p, F = g.F, L = F.lairs, best = null, bd = AU.nestR, i; if (!L || !L.length || nearThreat(4)) return false;
    for (i = 0; i < L.length; i++) { var q = L[i]; if (!q.spawner || q.dead || !q.prop || q.prop.broken || !q.prop.breakable || (q._auTry || 0) > 5 || q._auFar || !F.seen[fl(q.y) * F.n + fl(q.x)]) continue; var d = g.dist(q, p); if (d < bd) { bd = d; best = q; } }
    if (!best) return false; var nm = (D.LAIRS && D.LAIRS[best.kind] ? D.LAIRS[best.kind].n : 'a nest').replace(/^an? /, 'the ');
    if (goUse(best, 1.5, function () { p.tgt = null; p.path = null; g.moveV = null; p.ang = g.angTo(p, best); g.attack(); return true; }, 'breaking ' + nm)) return true; best._auFar = 1; return false; }
  function goUse(o, reach, use, what) { var p = g.p, d = g.dist(o, p), now = g.run.time; au.state = what; if (d < reach) { p.path = null; o._auTry = (o._auTry || 0) + 1; return use(); } if (p.path && p.path.au === o) return true;
    /* he has walked as near as the floor lets him and is still short: he reaches for it if it is nearly in reach, and otherwise it cannot be got at from here */
    if (o._auAt && Math.hypot(o._auAt.x - p.x, o._auAt.y - p.y) < 0.3) { if (now - o._auAt.t > 1.2) { if (d < reach + 0.9) { p.path = null; o._auTry = (o._auTry || 0) + 1; return use(); } return false; } } else o._auAt = { x: p.x, y: p.y, t: now };
    if (go(o.x, o.y, null, reach * 0.8)) { p.path.au = o; return true; } return false; }
  /* final: the level has nothing more to show. Until then a way on that cannot yet be taken is simply not taken, and he goes on looking
     (for the lever, the key, the thing that holds it). Once there is nothing more to find, whatever still stops him is said, and he stops. */
  function onward(final) { var p = g.p, F = g.F, s = set(), ex = F.exit, n = F.n, sn = F.seen, sees = function (o) { return o && o.found !== false && !!sn[fl(o.y) * n + fl(o.x)]; }, no = function (why, alarm) { return final ? stop(why, alarm) : false; }, take = function (o, what) { return goUse(o, 1.5, function () { g.usePortal(o); return true; }, what); };
    var stair = F.portals.filter(function (q) { return q.stair && q.kind === 'up' && q.open && sees(q) && (q._auTry || 0) < 6; })[0];
    if (!ex || !sees(ex)) { if (stair) return take(stair, 'taking the stair') || no('the stair cannot be reached.');
      /* v0.42: he gave the level up while something held him in one place (a nest that kept emptying itself onto him), and the way on is still unseen: once a floor, he looks again at what he struck off */
      if (final && ex && au.spent && au.unspentF !== F.id) { au.unspentF = F.id; au.spent = false; au.bad = {}; au.lost = 0; au.goal = null; au.state = 'looking again'; return true; } return no(ex ? 'this level is explored, and the way on has not been found. Search (X) for what is hidden.' : 'this place goes no further. The way on is back the way you came.'); }
    if (ex.open) { var o = stair && g.dist(stair, p) < g.dist(ex, p) ? stair : ex; if ((o._auTry || 0) > 6) return no('the way on will not open.'); return take(o, 'taking the way on') || no('there is no way to reach the way on.'); }
    if (stair) return take(stair, 'taking the stair') || no('there is no way to reach the stair.');
    if (ex.lock === 'lever') { var lv = F.objs.filter(function (q) { return q.type === 'lever' && q.portal === ex; })[0] || F.objs.filter(function (q) { return q.type === 'lever'; })[0]; if (lv && sees(lv) && (lv._auTry || 0) < 4) return goUse(lv, 1.5, function () { g.useObj(lv); return true; }, 'going to the lever') || no('the lever cannot be reached.'); return no('the way on is bolted, and its lever has not been found.'); }
    if (ex.lock === 'boss') { var b = g.foes.filter(function (e) { return alive(e) && e.def.boss; })[0]; if (!b) { if ((ex._auTry || 0) > 6) return no('the way on is barred, and nothing here seems to hold it.'); return take(ex, 'taking the way on') || no('there is no way to reach the way on.'); }
      if (!(b._auS || g.canSee(b))) return no('the way on is barred while ' + b.def.n + ' lives, and it has not been found.');
      if (!s.bold && !F._auBoss) { F._auBoss = 1; return stop('the way on is held by ' + b.def.n + '. Begin again to go and fight.', true); }
      au.state = 'going to fight ' + b.def.n; if (g.canSee(b) && g.dist(b, p) < 9) { b._auSkip = 0; b._auIgn = 0; p.tgt = b; return true; } if (p.path && p.path.au === b) return true; if (go(b._lx || b.x, b._ly || b.y, null, 2)) { p.path.au = b; return true; } return no('there is no way to reach ' + b.def.n + '.'); }
    if (ex.lock === 'secret') return no('the way on is hidden. Search (N) near it.');
    if (ex.lock === 'worn') return take(ex, 'breaking the old lock on the way on') || no('there is no way to reach the way on.');   /* v0.32 */
    var key = ex.lock === 'key' ? ex.key : ex.lock === 'pick' ? null : ex.lock, have = (key && g.findItem(key)) || g.findItem('lockpick') || g.findItem('skeletonkey');
    /* v0.41: the key he needs, lying where he can see it, is picked up whatever the switches say */
    if (key && !g.findItem(key)) { var kq = F.items.filter(function (q) { return q.it && q.it.k === key && sees(q) && !q._auNoKey; })[0]; if (kq) { au.state = 'picking up the key'; if (g.dist(kq, p) < (kq._auFar ? 1.6 : 0.9)) { p.path = null; kq._auK = (kq._auK || 0) + 1; if (kq._auK > 3) kq._auNoKey = 1; if (p.inv.length >= 30 && key !== (D.GAOLER && D.GAOLER.key)) { var lowK = p.inv.filter(function (q) { return !g.slotOf(q) && idef(q).cls !== 'key'; }).sort(function (a, b) { return keepV(a) - keepV(b); })[0]; if (lowK) dropIt(lowK, 'to make room for the key'); } /* the key itself is taken, not whatever lies nearest: what he wore lies beside it */ var ki = F.items.indexOf(kq); if (ki >= 0 && p.inv.length < 30 || key === (D.GAOLER && D.GAOLER.key)) { if (ki >= 0) F.items.splice(ki, 1); g.give(kq.it, true); g.log('You take the ' + g.itemName(kq.it) + '.', '#ffd060'); if (A.sfx) A.sfx('pickup'); } return true; } if (p.path && p.path.au === kq) return true; if (go(kq.x, kq.y, null, 0.5)) { p.path.au = kq; return true; } /* it lies where he cannot stand: he stands beside it and reaches */ for (var ka = 0; ka < 8; ka++) { var kx = kq.x + cos(ka * 0.7854) * 0.95, ky = kq.y + sin(ka * 0.7854) * 0.95; if (F.free(kx, ky, 0.3) && go(kx, ky, null, 0.25)) { kq._auFar = 1; p.path.au = kq; return true; } } kq._auNoKey = 1; } }
    if (D.GAOLER && ex.lock === D.GAOLER.key && !g.findItem(key)) { var kp = g.gaolerKeeper && g.gaolerKeeper(), ld = g.gaolerDoor && g.gaolerDoor();   /* no pick opens it: the man who has the key is gone to */
      if (kp && (!ld || ld.state === 'open')) { au.state = 'going to fight ' + kp.def.n; kp._auSkip = 0; kp._auIgn = 0; if (g.canSee(kp) && g.dist(kp, p) < 9) { p.tgt = kp; return true; } if (p.path && p.path.au === kp) return true; if (go(kp.x, kp.y, null, 2)) { p.path.au = kp; return true; } }
      return no('the ladder wants the Gaol Master\u2019s key.'); }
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

  /* v0.33: an armed boulder plate in plain sight is walked round, by him and by a click of yours, if there is any way round */
  var gt0 = g.goTo; g.goTo = function (x, y, then, stop) { var F = g.F, P = F && F.perils, held = [], i, r; if (!P || !P.length) return gt0.apply(g, arguments);
    for (i = 0; i < P.length; i++) { var q = P[i]; if (q.type !== 'boulder' || !q.armed || q.gone) continue; var k = fl(q.py) * F.n + fl(q.px); if (!F.seen[k] || F.block[k] || (fl(x) === fl(q.px) && fl(y) === fl(q.py)) || (fl(g.p.x) === fl(q.px) && fl(g.p.y) === fl(q.py))) continue; F.block[k] = 1; held.push(k); }
    if (!held.length) return gt0.apply(g, arguments); var nw = g.noWay; g.noWay = g.run.time; try { r = gt0.apply(g, arguments); } finally { for (i = 0; i < held.length; i++) F.block[held[i]] = 0; g.noWay = nw; }
    return r || gt0.apply(g, arguments); };
  /* v0.54: if what bars the only way is something on the floor he has closed to himself, he opens it again for a few seconds and goes through: burned is better than walled in */
  var gt1 = g.goTo; g.goTo = function () { var r = gt1.apply(g, arguments), F = g.F; if (r || !au.on || !F || !F.perils || !F.perils.some(function (q) { return q._auBlk && q.type !== 'boulder'; })) return r; au.hazOff = g.run.time + 6; plates(true); var nw = g.noWay; g.noWay = g.run.time; try { r = gt1.apply(g, arguments); } finally { g.noWay = nw; } if (!r) { au.hazOff = 0; plates(true); } else au.hazN = (au.hazN || 0) + 1; return r; };
  /* v0.33: while he is on his own, an armed plate he has seen is as good as a wall to him: no path, no sidestep, no chase crosses it */
  function plates(on, F0) { var F = F0 || g.F, P = F && F.perils, i, now = g.run ? g.run.time : 0; if (on) au.blkF = F; if (!P) return; for (i = 0; i < P.length; i++) { var q = P[i], plate = q.type === 'boulder';
      /* v0.54: and so is everything else on a floor that hurts or snatches whoever stands on it, once he has seen it: lava, a flame vent, a web, a stone that sends him elsewhere, a fairy ring.
         The square is closed to him, which keeps him a clear pace from its middle: further than lava reaches (0.62) or a vent throws (0.75). Only if there is no other way at all does he cross one (au.hazOff). */
      if (!plate && !AU.hazards[q.type]) continue; var k = plate ? fl(q.py) * F.n + fl(q.px) : fl(q.y) * F.n + fl(q.x), live = plate ? (q.armed && !q.gone) : (!q.gone && q.seen && !(au.hazOff > now));
      if (on && live && F.seen[k] && !F.block[k] && !(g.p && fl(g.p.x) + fl(g.p.y) * F.n === k)) { F.block[k] = 1; q._auBlk = 1; } else if (q._auBlk && (!on || !live)) { F.block[k] = 0; q._auBlk = 0; } } }
  // ------------------------------------------------------------------ one decision
  g.autoStep = function () { var p = g.p, F = g.F, s = set(), list, i;
    if (!p || g.run.over) { if (au.on) au.diedRun = g.run; au.on = false; return; }
    if (au.floor !== F.id) { fresh(); known(); }
    if (!F.seen[fl(p.y) * F.n + fl(p.x)] && g.look) g.look();   /* set down somewhere he has never been: he looks about him first */
    if (g.choices || g.dialog || g.shop || g.overlay) { au.state = 'waiting for you'; return; }
    /* v0.54: the world only moves when he does. If he has set himself on something he cannot get at (nothing happens, so no time passes, so nothing ever tells him so), he would stand there for ever.
       A second and a half of frames with the clock stopped and he lets it go, forgets what he was after for a while, and lets time pass. */
    if (g.run.time === au.frT) { if (++au.frN > 90) { au.frN = 0; if (p.tgt) { p.tgt._auIgn = g.run.time + 20; p.tgt._auSkip = 1; p.tgt = null; } p.path = null; au.state = 'thinking again'; wait(); return; } } else { au.frT = g.run.time; au.frN = 0; }
    if (s.talents && p.tp > 0 && g.talentUp) g.autoBuild();   /* v0.35 */
    if (g.run.time - (au.plT || -9) > 0.5) { au.plT = g.run.time; plates(true); }
    crumb(); list = seen(); if (Math.hypot(p.x - (au.mx || 0), p.y - (au.my || 0)) > 0.1) { au.mx = p.x; au.my = p.y; au.mvT = g.run.time; }
    /* v0.46: powder before anything else, fight or no fight. He gets out of a blast that is coming; and with a fuse burning a few paces off he does not go on with his errand toward it:
       he once threw a blasting stick, went back to breaking a rat-hole beside where it lay, and was caught by it. */
    if (!p.act && g.bombNear) { if (g.bombNear(0.7) && powder([])) return; var fuse = g.bombNear(2.4); if (fuse && !list.some(function (e) { return onto(e) && e._d < foeReach(e) + 0.4; })) { p.path = null; p.tgt = null; au.state = 'keeping back from the fuse'; au.mvT = g.run.time; wait(); return; } }
    /* 1. the warning: given at once, even with his hands full */
    for (i = 0; i < list.length; i++) if (!list[i]._auS) { list[i]._auS = 1; if (s.warn) { stop(name(list[i]) + (onto(list[i]) ? ' has seen you.' : list[i].st.sleep ? ' lies asleep ahead.' : ' is in sight, and has not seen you.'), true); return; } }
    var heard = hearing(); if (heard) { if (s.warn) { stop(heard, true); return; } if (g.run.time - au.said > 12) { au.said = g.run.time; g.log('You hear ' + heard, '#c8b0e0'); } }
    if (progress() && !p.act) { au.state = 'trying something else'; return; }   /* v0.33: looked at even in the middle of a swing: a fight that goes nowhere is all swings */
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
    if (s.band && parley(list)) return;   /* v0.30 */
    if (list.length && (s.bold ? bold(list) : careful(list))) return;
    /* v0.30: having just stepped back out of their sight, he waits for them where he is: he does not walk straight back into view, see
       them, step back, and so on, turning on the spot like a man who cannot make up his mind */
    if (!s.bold && au.backAt && g.run.time - au.backAt < AU.hold && !(au.holdBan > g.run.time)) { if (!au.holdFrom || g.run.time - au.holdFrom > AU.hold + 1) { au.holdFrom = g.run.time; if ((au.holds = (au.holds || 0) + 1) > 6) { au.holdBan = g.run.time + 40; au.holds = 0; } } p.tgt = null; p.path = null; g.moveV = null; au.state = 'holding his ground'; wait(); return; }
    p.tgt = null;
    /* fallen stone or a barricade across the way he is walking: he has come to a stop against it, and sets to work */
    if (p.path && g.run.time - (au.mvT || 0) > 0.8) { var bw = blockedBy(); if (bw && (bw._auTry = (bw._auTry || 0) + 1) < 5) { au.state = 'clearing the way'; if (g.useDoor(bw)) return; }
      /* v0.24.1: or something that has not noticed him lies across the way: he does not stand and wait seven seconds to find that out */
      if (g.run.time - (au.mvT || 0) > 1.2) list.forEach(function (e) { if (!onto(e) && !e.def.boss && e._d < 1.6 && F.los(p.x, p.y, e.x, e.y)) { e._auWay = 1; e._auSkip = 0; e._auIgn = 0; } }); }
    if (jailKit()) return;
    if (tidy()) return; if (gearUp()) return;   /* v0.33 */
    if (s.keys && (p.ball || p.manacled) && spare('cellkey') && g.unlockIrons && !g.lockedIn() && !nearThreat(6) && (au.ironTry = (au.ironTry || 0) + 1) < 4) { au.state = 'unlocking his irons'; if (g.unlockIrons()) return; }
    if ((s.trade || s.band) && errand(s)) return;   /* v0.30: merchants, prisoners, crooks */
    if (water()) return;   /* v0.40: the skin is filled when it is short and there is water he has seen */
    if (nests()) return;   /* v0.43: a nest that keeps sending things out is broken when he comes across it */
    if (g.compAutoCare && !nearThreat(7) && g.compAutoCare()) { au.state = 'seeing to his company'; return; }   /* v0.43: those who walk with him are fed, watered and bound out of what he can spare */
    if (s.loot && loot(s.press ? AU.lootPress : AU.lootR)) return;
    /* pressing on: the way on is taken as soon as it can be. Not pressing on: every corner of the level is seen first, and then he stops. */
    var inSide = !!F.byway;   /* v0.33: a side area is looked over whole, whatever Press on says; then he leaves it */
    if (s.side && !inSide) { var sd = sideDoor(); if (sd) { if (goUse(sd, 1.5, function () { g.usePortal(sd); return true; }, 'going into a side area') ) return; sd._auSkip = 1; } }
    if (s.press && !inSide && onward(false)) return; if (!au.on) return;
    if (explore()) return;
    if (!au.done) { au.done = true; g.log('Autoplay: there is nothing more to find on this level.', '#e8c66a'); }
    if (inSide) { var so = sideOut(); if (so && (so._auTry || 0) < 6 && goUse(so, 1.5, function () { g.usePortal(so); return true; }, so === F.exit ? 'taking the way up out of the side area' : 'leaving the side area')) return; }
    /* v0.45: not while something that means him harm is watching from a few paces off: he used to call the level explored and hand you back the hero with two boars coming */
    if (!s.press && g.foes.some(function (e) { return alive(e) && g.hostile(e) && e.aware >= 2 && !e.st.sleep && g.dist(e, p) < 8 && F.los(p.x, p.y, e.x, e.y) && !cutOff(e, g.dist(e, p)); }) && !((au.watchN = (au.watchN || 0) + 1) > 400)) { au.state = 'watching what is coming'; wait(); return; } au.watchN = 0;
    if (!s.press) { stop('this level is explored. (Switch on Press on to have it go further.)'); return; }
    if (!onward(true) && au.on) wait(); };

  // ------------------------------------------------------------------ wired into the frame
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
  var die0 = g.die; if (die0) g.die = function () { var was = au.on, r = die0.apply(g, arguments); if (g.run && g.run.over) { if (was) au.diedRun = g.run; au.on = false; } return r; };   /* v0.34: only if he did die */

  /* v0.25: speed. While he is on his own the frame's step is simply taken so many times: the same step, the same size, nothing skipped
     and nothing made coarser, so the game that results is the game there would have been. Keys and clicks belong to the first step
     only. It ends the moment he stops, a screen opens, or the game has a question. */
  g.autoSpeed = function () { return au.on ? set().speed || 1 : 1; };
  var up0 = g.update; g.update = function (dt) { var n = g.autoSpeed(), r = up0.apply(g, arguments), i; if (n <= 1) return r;
    var P0 = COY.pressed, c0 = UI.clicked, r0 = UI.rclicked, w0 = COY.wheel; COY.pressed = {}; UI.clicked = false; UI.rclicked = false; COY.wheel = 0;
    try { for (i = 1; i < n && au.on && g.p && !g.run.over && !g.overlay && !g.dialog && !g.shop && !g.choices && COY.stateName === 'play'; i++) up0.call(g, dt); } finally { COY.pressed = P0; UI.clicked = c0; UI.rclicked = r0; COY.wheel = w0; }
    return r; };


  /* v0.30: an opening card, or a sign he has read, is left up a few seconds while he is on his own, and then put by */
  var up2 = g.update; g.update = function (dt) { var r = up2.apply(g, arguments), m = g.jailIntro || g.loreView; if (au.on && m && m.t > AU.card) { g.jailIntro = null; g.loreView = null; } return r; };
  /* v0.30: begin again. A death while he was on his own, with the switch on, is shown a few seconds; then a new quickplay begins and he
     goes on alone in it. A click or Esc on the death screen keeps you there. */
  function again() { au.runs = (au.runs || 0) + 1; COY.quickplay(); g.autoplay(true); g.log('Autoplay: sentence ' + (au.runs + 1) + '. He goes on alone.', '#e8c66a'); }
  g.autoAgain = again;
  var SD = COY.states && COY.states.dead;
  if (SD) { var sen0 = SD.enter, sup0 = SD.update, sdr0 = SD.draw;
    SD.enter = function () { var r = sen0 ? sen0.apply(this, arguments) : undefined; au.next = set().again && au.diedRun && au.diedRun === g.run ? AU.again : 0; return r; };
    SD.update = function (dt) { var r = sup0.apply(this, arguments); if (au.next > 0 && COY.stateName === 'dead') { if (COY.pressed && COY.pressed.escape) { au.next = 0; COY.pressed.escape = false; } else { au.next -= dt; if (au.next <= 0) { au.next = 0; again(); } } } return r; };
    SD.draw = function (ctx) { var r = sdr0.apply(this, arguments); if (au.next > 0 && COY.stateName === 'dead') { if (UI.clicked) { au.next = 0; UI.clicked = false; } else G.text(ctx, 'Autoplay begins another sentence in ' + Math.ceil(au.next) + '.   Click, or Esc, to stay.', COY.W / 2, 478, { size: 11, kind: 'serif', color: '#e8c66a', align: 'center' }); } return r; }; }
  // ------------------------------------------------------------------ v0.54: one button on the top bar. Nothing else of the autoplay is on the screen until it is pressed.
  /* AUTO, beside PACK and SKILLS, opens a panel under itself: begin and stop, the four speeds, what he is about, and the switches. While he is on his own with the panel shut,
     one line under the top bar says what he is doing. The bottom right of the screen is the keys and nothing else. */
  AU.panelW = 324; AU.hot = [738, 2, 48, 18]; AU.strip = [COY.W - 176, 28, 170, 15];
  function layout() { var H = AU.hot, PW = AU.panelW, cw = (PW - 34) / 2, rows = [], heads = [], i, c, px = COY.W - PW - 6, py = 24, top = 86, bottom = top, sp = [], sx = px + PW - 12 - 4 * 30 + 4;
    for (i = 0; i < AU.speeds.length; i++) sp.push({ v: AU.speeds[i], x: sx + i * 30, y: py + 31, w: 26, h: 22 });
    var go = { x: px + 12, y: py + 28, w: 118, h: 28 }, info = { x: px + 12, y: py + 62, w: PW - 24, h: 14 }, cols = [AU.groups.slice(0, 2), AU.groups.slice(2)];
    for (c = 0; c < 2; c++) { var cy = top; cols[c].forEach(function (gr) { heads.push({ t: gr[0], x: 12 + c * (cw + 10), y: cy }); cy += 15; gr[1].forEach(function (id) { rows.push({ id: id, x: 12 + c * (cw + 10), y: cy, w: cw, h: 19 }); cy += 20; }); cy += 6; }); bottom = Math.max(bottom, cy); }
    var PH = bottom + 6 + 28 + 8; rows.forEach(function (r) { r.x += px; r.y += py; }); heads.forEach(function (q) { q.x += px; q.y += py; });
    return { hot: { x: H[0], y: H[1], w: H[2], h: H[3] }, strip: { x: AU.strip[0], y: AU.strip[1], w: AU.strip[2], h: AU.strip[3] }, go: go, info: info, speed: sp, P: { x: px, y: py, w: PW, h: PH }, rows: rows, heads: heads, status: py + bottom + 8 }; }
  AU.layout = layout;
  /* the line under the top bar: while he is on his own, and for a few seconds after he stops with something to say */
  function stripOn() { var now = COY.clock || Date.now() / 1000; return !au.open && (au.on || (au.why && now - (au.whyT || 0) < 8)); }
  g.autoStrip = function () { return !!(g.p && g.run && !g.run.over && stripOn()); };
  function overPanel() { var L = layout(), H = L.hot, P = L.P, S2 = L.strip; return UI.over(H.x, H.y, H.w, H.h) || (au.open && UI.over(P.x, P.y, P.w, P.h)) || (stripOn() && UI.over(S2.x, S2.y, S2.w, S2.h)); }
  AU.overPanel = overPanel;
  /* clicks are taken here, before the world sees them */
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed, L, i, s, r;
    if (g.p && !g.run.over && !g.overlay && !g.dialog && !g.choices && !g.shop) {
      if (P[AU.key]) { P[AU.key] = false; g.autoplay(); }
      if (P[AU.resume]) { P[AU.resume] = false; if (!au.on) g.autoplay(true); }   /* v0.54: X puts him back on his own. It never stops him: O does both */
      /* a hand on the keys takes the hero back, whatever he is in the middle of */
      var K = COY.keys; if (au.on && (K.w || K.a || K.s || K.d || K.arrowup || K.arrowdown || K.arrowleft || K.arrowright || P[' '])) { g.autoplay(false); g.log('You take him back. (' + AU.resume.toUpperCase() + ' sends him on again.)', '#e8c66a'); }
      if (UI.clicked) { L = layout(); s = set();
        if (UI.over(L.hot.x, L.hot.y, L.hot.w, L.hot.h) || (stripOn() && UI.over(L.strip.x, L.strip.y, L.strip.w, L.strip.h))) { UI.clicked = false; au.open = !au.open; if (A.sfx) A.sfx('click'); }
        else if (au.open && UI.over(L.P.x, L.P.y, L.P.w, L.P.h)) { UI.clicked = false;
          if (UI.over(L.go.x, L.go.y, L.go.w, L.go.h)) g.autoplay();
          else if (L.speed.some(function (q) { return UI.over(q.x, q.y, q.w, q.h); })) { for (i = 0; i < L.speed.length; i++) if (UI.over(L.speed[i].x, L.speed[i].y, L.speed[i].w, L.speed[i].h)) { s.speed = L.speed[i].v; COY.saveSettings(); if (A.sfx) A.sfx('click'); } }
          else for (i = 0; i < L.rows.length; i++) { r = L.rows[i]; if (UI.over(r.x - 3, r.y, r.w + 6, r.h)) { s[r.id] = s[r.id] ? 0 : 1; COY.saveSettings(); if (A.sfx) A.sfx('click'); } } }
        else if (au.open && !au.on) au.open = false; }
      /* a click on the world takes the hero back, and then does what a click does */
      if (au.on && (UI.clicked || UI.rclicked) && UI.my > 24 && UI.my < g.HUD_Y && !overPanel()) { g.autoplay(false); g.log('You take him back. (' + AU.resume.toUpperCase() + ' sends him on again.)', '#e8c66a'); } }
    return kt0.apply(g, arguments); };
  function tick(ctx, x, y, on, hot) { ctx.fillStyle = '#0b0a0c'; ctx.fillRect(x, y, 13, 13); ctx.strokeStyle = hot ? '#e8c66a' : '#6a5a3a'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, 12, 12); if (on) { ctx.strokeStyle = '#ffd878'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 3, y + 6.8); ctx.lineTo(x + 5.6, y + 9.6); ctx.lineTo(x + 10.2, y + 3.4); ctx.stroke(); ctx.lineCap = 'butt'; } }
  function cog(ctx, cx, cy, r, a, colr) { var i; ctx.strokeStyle = colr; ctx.lineWidth = r > 6 ? 2.2 : 1.6; ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, 6.2832); ctx.stroke(); ctx.lineWidth = r > 6 ? 2.6 : 1.8; ctx.beginPath(); for (i = 0; i < 8; i++) { var t = a + i * 0.7854; ctx.moveTo(cx + cos(t) * r * 0.62, cy + sin(t) * r * 0.62); ctx.lineTo(cx + cos(t) * r, cy + sin(t) * r); } ctx.stroke(); ctx.fillStyle = colr; ctx.beginPath(); ctx.arc(cx, cy, r * 0.18, 0, 6.2832); ctx.fill(); }
  function slab(ctx, b, hot, lit, warm) { var gr = ctx.createLinearGradient(0, b.y, 0, b.y + b.h); gr.addColorStop(0, warm ? (hot ? '#6a2a1c' : '#54221a') : lit ? '#4a3a1c' : hot ? '#3a3428' : '#26221c'); gr.addColorStop(1, warm ? '#2c120e' : '#141210'); ctx.fillStyle = gr; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = lit || hot ? '#c8a050' : '#5a4a30'; ctx.lineWidth = 1; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); ctx.strokeStyle = 'rgba(255,230,170,0.08)'; ctx.beginPath(); ctx.moveTo(b.x + 2, b.y + 1.5); ctx.lineTo(b.x + b.w - 2, b.y + 1.5); ctx.stroke(); }
  function band0() { var p = g.p; return p ? g.allies.filter(function (a) { return !a.dead && a !== p.mount && a.life > 1e8; }).length : 0; }
  g.drawAuto = function (ctx) { var s = set(), L = layout(), H = L.hot, i, now = COY.clock || Date.now() / 1000, tip = null, b, hot;
    if (!g.p) return;
    /* the button on the top bar */
    UI.button(ctx, H.x, H.y, H.w, H.h, 'AUTO', { size: 9, id: 'AUTO', sel: au.open, color: au.on ? '#ffd878' : undefined }); if (au.on) { ctx.fillStyle = '#ffd878'; ctx.globalAlpha = 0.55 + 0.45 * Math.sin(now * 4); ctx.fillRect(H.x + 4, H.y + H.h - 4, H.w - 8, 1); ctx.globalAlpha = 1; }
    if (g.overlay || g.shop || g.dialog || g.choices) return;
    var line = au.on ? (g.modal && g.modal() ? 'reading' : au.state || 'thinking') : au.why ? 'Stopped: ' + au.why : 'Standing ready.', n = band0(), bits = []; line = line.charAt(0).toUpperCase() + line.slice(1);
    if (au.flash > 0) au.flash -= COY.dt || 0.016;
    /* shut: one line under the top bar, only while there is something to say */
    if (stripOn()) { var S2 = L.strip; ctx.fillStyle = 'rgba(8,7,6,0.82)'; ctx.fillRect(S2.x, S2.y, S2.w, S2.h); ctx.strokeStyle = 'rgba(125,106,60,0.55)'; ctx.lineWidth = 1; ctx.strokeRect(S2.x + 0.5, S2.y + 0.5, S2.w - 1, S2.h - 1);
      if (au.flash > 0) { ctx.fillStyle = 'rgba(255,120,60,' + (0.3 * Math.min(1, au.flash)).toFixed(3) + ')'; ctx.fillRect(S2.x, S2.y, S2.w, S2.h); }
      ctx.fillStyle = au.on ? '#ffd878' : '#e0a070'; if (au.on) { ctx.beginPath(); ctx.moveTo(S2.x + 6, S2.y + 4); ctx.lineTo(S2.x + 11, S2.y + 7.5); ctx.lineTo(S2.x + 6, S2.y + 11); ctx.closePath(); ctx.fill(); } else ctx.fillRect(S2.x + 6, S2.y + 4.5, 6, 6);
      G.text(ctx, G.fit(ctx, line + (au.on && s.speed > 1 ? '  \u00b7  ' + s.speed + '\u00d7' : ''), S2.w - 22, 9, 'serif'), S2.x + 17, S2.y + 3, { size: 9, kind: 'serif', color: au.on ? '#ffd878' : '#e0a070' }); }
    if (!au.open) return;
    /* open: the panel under the button */
    var P = L.P; G.panel(ctx, P.x, P.y, P.w, P.h, { gold: true }); ctx.fillStyle = 'rgba(6,5,7,0.6)'; ctx.fillRect(P.x + 3, P.y + 3, P.w - 6, P.h - 6);
    G.text(ctx, 'AUTOPLAY', P.x + 12, P.y + 9, { size: 10, kind: 'serif', color: '#c8ae6a' }); G.text(ctx, AU.key.toUpperCase() + ' begins and stops  \u00b7  ' + AU.resume.toUpperCase() + ' resumes', P.x + P.w - 12, P.y + 10, { size: 9, kind: 'serif', color: '#8a8070', align: 'right' });
    ctx.fillStyle = 'rgba(150,118,56,0.35)'; ctx.fillRect(P.x + 10, P.y + 24, P.w - 20, 1);
    /* begin and stop */
    b = L.go; hot = UI.over(b.x, b.y, b.w, b.h); slab(ctx, b, hot, false, au.on); if (hot) tip = au.on ? 'Stop. (Or move, or click the world: he is yours again.)' : 'Let him go on alone.';
    ctx.fillStyle = au.on ? '#ffb090' : '#ffe9a0'; if (au.on) ctx.fillRect(b.x + 14, b.y + 10, 8, 8); else { ctx.beginPath(); ctx.moveTo(b.x + 13, b.y + 9); ctx.lineTo(b.x + 22, b.y + 14); ctx.lineTo(b.x + 13, b.y + 19); ctx.closePath(); ctx.fill(); }
    G.text(ctx, au.on ? 'STOP' : 'BEGIN', b.x + 30, b.y + 8, { size: 12, kind: 'serif', color: au.on ? '#ffb090' : '#ffe9a0' });
    /* the four speeds */
    for (i = 0; i < L.speed.length; i++) { var q = L.speed[i], cur = s.speed === q.v, hq = UI.over(q.x, q.y, q.w, q.h); if (hq) tip = q.v === 1 ? 'The pace of the game as it is played.' : 'Everything ' + q.v + ' times as fast while he is on his own.'; ctx.fillStyle = cur ? '#4a3a1c' : '#0b0a0c'; ctx.fillRect(q.x, q.y, q.w, q.h); ctx.strokeStyle = cur ? '#e8c66a' : hq ? '#a88a50' : '#4a4030'; ctx.lineWidth = 1; ctx.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1); G.text(ctx, q.v + '\u00d7', q.x + q.w / 2, q.y + 6, { size: 10, kind: 'serif', color: cur ? '#ffe9a0' : '#a89c80', align: 'center' }); }
    /* what he is about */
    if (au.on || au.runs) { if (n) bits.push(n + (n === 1 ? ' follows him' : ' follow him')); if (au.runs) bits.push('sentence ' + (au.runs + 1)); }
    var I = L.info; if (au.flash > 0) { ctx.fillStyle = 'rgba(255,120,60,' + (0.3 * Math.min(1, au.flash)).toFixed(3) + ')'; ctx.fillRect(I.x - 4, I.y - 2, I.w + 8, I.h + 4); }
    G.text(ctx, G.fit(ctx, line + (bits.length ? '  \u00b7  ' + bits.join('  \u00b7  ') : ''), I.w, 9, 'serif'), I.x, I.y, { size: 9, kind: 'serif', color: au.on ? '#ffd878' : au.why ? '#e0a070' : '#a89c80' });
    ctx.fillStyle = 'rgba(150,118,56,0.35)'; ctx.fillRect(P.x + 10, P.y + 80, P.w - 20, 1); ctx.fillRect(P.x + P.w / 2, P.y + 86, 1, L.status - P.y - 94);
    /* the switches */
    L.heads.forEach(function (q2) { G.text(ctx, q2.t.toUpperCase(), q2.x, q2.y + 1, { size: 8, kind: 'serif', color: '#8a7a58' }); });
    for (i = 0; i < L.rows.length; i++) { var r = L.rows[i], t = AU.toggles.filter(function (x) { return x.id === r.id; })[0], hr = UI.over(r.x - 3, r.y, r.w + 6, r.h); if (hr) { ctx.fillStyle = 'rgba(232,198,106,0.09)'; ctx.fillRect(r.x - 3, r.y, r.w + 6, r.h); tip = s[t.id] ? t.on : t.off; } tick(ctx, r.x, r.y + 3, !!s[t.id], hr); G.text(ctx, t.n, r.x + 20, r.y + 3, { size: 11, kind: 'serif', color: s[t.id] ? '#e8e0c8' : '#8e8676' }); }
    ctx.fillStyle = 'rgba(150,118,56,0.35)'; ctx.fillRect(P.x + 10, L.status - 5, P.w - 20, 1);
    var pl = AU.wrap(ctx, tip || (au.on ? 'Each switch is read the moment it is wanted: change one while he goes.' : 'Move, or click the world, to take him back at any time.'), P.w - 24);
    for (i = 0; i < pl.length; i++) G.text(ctx, pl[i], P.x + 12, L.status + i * 12, { size: 9, kind: 'serif', color: tip ? '#c8c0a8' : '#8e8676' }); };
  /* two lines at most, the second cut short with a mark if it must be */
  AU.wrap = function (ctx, text, w) { var words = String(text).split(' '), out = [''], i, m = function (t) { return ctx.measureText ? ctx.measureText(t).width : t.length * 4.6; }; ctx.font = G.font(9, 'serif');
    for (i = 0; i < words.length; i++) { var cur = out[out.length - 1], t = cur ? cur + ' ' + words[i] : words[i]; if (m(t) <= w || !cur) out[out.length - 1] = t; else if (out.length < 2) out.push(words[i]); else { while (cur.length > 4 && m(cur + '\u2026') > w) cur = cur.slice(0, -1); out[out.length - 1] = cur.replace(/[\s,.:;]+$/, '') + '\u2026'; break; } } return out; };
  var dh0 = g.drawHud; if (dh0) g.drawHud = function (ctx) { var r = dh0.apply(g, arguments); try { g.drawAuto(ctx); } catch (e) { COY.autoError = COY.autoError || e; } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
