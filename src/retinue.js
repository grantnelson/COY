/* CRIMES OF YORE: v0.43. Company: those who walk with you are alive, and have to be kept so.

   Everyone who follows you for good (the animal you were sentenced with, a freed prisoner, a hired blade, a tamed thing, a mount, one of
   the brethren) is now a COMPANION. The dead who were raised and things that are built are not: they want nothing.

   NEEDS. A companion gets hungry and thirsty as you do, a little slower. It mends by itself when nothing is fighting, if it is fed and
   watered. It says so when it is not: people in words, animals in what they have.
     - FEED it from your pack, WATER it from your skin, BIND it with a bandage, CURE it with what cures you. (E beside it.)
     - People eat and drink out of their own packs if you put food or a skin there. Animals eat what is killed near them, and everything
       drinks at water it is standing beside, and in the rain.
     - Left hungry or dry too long it weakens, then starves, and then it TURNS: an animal on the nearest meat, a person on your pack.
   BOND. Fed by hand, mended, fought beside, it comes to trust you (sullen, wary, loyal, devoted), and fights the better for it.
   PACK AND GEAR. A person carries eight things, a mount six, any other animal two. A person uses the best blade and wears the best
     coat in the pack you give them.
   ORDERS. Follow. Stay here. Keep back from fights. Go for them. E beside one for that one; C for everybody at once.

     D.RETINUE                     the numbers
     g.company()                   the living companions on this floor
     g.compFeed / compWater / compTend / compCure / compOrder / compPack / compDismiss (a) */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, fl = Math.floor;
  var RT = D.RETINUE = {
    hunger: { person: 100 / (45 * 60), beast: 100 / (60 * 60) }, thirst: 100 / (38 * 60),   /* full to empty in so many game-minutes */
    low: 35, dire: 12, turnAfter: 75, starve: 0.004, regen: [0.005, 0.0015], calmR: 8,
    kill: 24, killR: 4.5, drinkR: 2.6, food: [12, 15, 70], skin: 60, bandage: 0.45,
    say: [50, 85], pack: { person: 8, mount: 6, beast: 2 }, gearHp: 0.04,
    bond: { start: 30, pet: 40, own: 55, kin: 60, hired: 20, feed: 4, tend: 6, kill: 0.4, gain: 1 / 120, lose: 1 / 30, tiers: [[80, 'devoted', 1.25, 1.2], [50, 'loyal', 1.1, 1.1], [20, 'wary', 1, 1], [0, 'sullen', 0.9, 1]] },
    orders: { follow: ['Follow me', 'following'], stay: ['Stay here', 'staying'], heel: ['Keep back from fights', 'keeping back'], hunt: ['Go for them', 'hunting'] },
    lines: {
      hungry: ['I could eat the candle.', 'When did we last eat? I ask as a friend.', 'My belly thinks my throat is cut.'], dire: ['Feed me. I am not asking twice more.', 'I have started looking at your pack. I do not like that I have.'],
      thirsty: ['My tongue is a strip of leather.', 'Water. Any water.', 'Is that skin of yours for looking at?'], parched: ['I cannot spit. Do you understand what I am telling you?'],
      hurt: ['I am leaking.', 'Bind this, or carry me.', 'It is worse than it looks, and it looks bad.'],
      fed: ['Better.', 'That will hold me.', 'I will remember that.'], drank: ['Ah.', 'I had forgotten what that was like.'], bound: ['Tighter. Good.', 'It will do.'],
      order: { follow: 'With you.', stay: 'Here I stay.', heel: 'I will keep out of it.', hunt: 'Gladly.' } }
  };
  function fx(n) { try { if (A.fx) A.fx(n); } catch (e) { /* quiet */ } }
  function Name(a) { var n = a.n || a.def.n; return /^(your|the) /.test(n) ? n.charAt(0).toUpperCase() + n.slice(1) : (a.n && a.n !== a.def.n ? n : 'The ' + n); }
  function isBeast(a) { return a.def.rig !== 'human' || /beast/.test(a.def.tags || ''); }
  function needs(a) { return !!a && !a.dead && a.life > 1e6 && !/undead|construct|phantom|demon/.test(a.def.tags || '') && !a.ghostly; }
  function kind(a) { return isBeast(a) ? (a.def.mount ? 'mount' : 'beast') : 'person'; }
  function init(a) { if (a.fed !== undefined) return a; var B = RT.bond; a.fed = 80; a.wet = 80; a.order = a.order || 'follow'; a.pack = a.pack || []; a.sayT = 30 + g.rng() * 40; a.direT = 0;
    a.bond = a.lodgeKin || /cellmate/.test(a.n || '') ? B.kin : a.hired ? B.hired : isBeast(a) ? (g.run && g.run.time < 5 ? B.own : B.pet) : B.start; return a; }   /* the animal you were sentenced with already knows you */
  g.company = function () { return (g.allies || []).filter(needs).map(init); };
  g.compKind = kind;
  function tier(a) { var T = RT.bond.tiers, i; for (i = 0; i < T.length; i++) if ((a.bond || 0) >= T[i][0]) return T[i]; return T[T.length - 1]; }
  g.compTier = function (a) { return tier(a)[1]; };
  function mood(a) { var m = []; if (a.fed <= RT.dire) m.push('starving'); else if (a.fed <= RT.low) m.push('hungry'); if (a.wet <= RT.dire) m.push('parched'); else if (a.wet <= RT.low) m.push('thirsty'); if (a.hp < a.maxHp * 0.5) m.push('hurt'); if (a.st && (a.st.poison || a.st.bleed || a.st.sick)) m.push('ailing'); return m; }
  g.compMood = mood;

  // ------------------------------------------------------------------ what it is worth: bond, and what it has been given to fight with
  function gear(a) { var best = 0, ac = 0, w = null, ar = null; if (kind(a) !== 'person') return { dmg: 1, hp: 1 }; (a.pack || []).forEach(function (it) { var d = D.ITEMS[it.k]; if (!d) return; if (d.cls === 'weapon' && d.dmg) { var v = (d.dmg[0] + d.dmg[1]) / 2 + (it.ench || 0); if (v > best) { best = v; w = it; } } if (d.cls === 'armor' && (d.ac || 0) + (it.ench || 0) > ac && (!d.slot || d.slot === 'body')) { ac = (d.ac || 0) + (it.ench || 0); ar = it; } });
    var base = (a.def.dmg[0] + a.def.dmg[1]) / 2; a.wields = w; a.wears = ar; return { dmg: best > base ? best / base : 1, hp: 1 + ac * RT.gearHp }; }
  g.compStats = function (a) { if (!needs(a)) return; init(a); var tal = [1, 1.15, 1.3, 1.5][g.tal ? g.tal('beast') || 0 : 0] || 1, T = tier(a), G = gear(a);   /* the talent that strengthens what follows you (src/talents.js) multiplies baseHp and baseDmg, so those are what is set here */
    if (a.rawHp === undefined) { a.rawHp = a.baseHp || a.maxHp; a.rawDmg = a.baseDmg || a.dmgMul || 1; }
    var f = a.maxHp > 0 ? a.hp / a.maxHp : 1, weak = a.fed <= RT.dire || a.wet <= RT.dire ? 0.75 : 1; a.baseHp = a.rawHp * T[3] * G.hp; a.baseDmg = a.rawDmg * T[2] * G.dmg * weak; a.maxHp = Math.max(1, Math.round(a.baseHp * tal)); a.hp = Math.min(a.maxHp, a.maxHp * f); a.dmgMul = a.baseDmg * tal; };

  // ------------------------------------------------------------------ saying so
  function speak(a, key) { var L = RT.lines[key], p = g.p; if (!L || g.dist(a, p) > 12) return; var nm = Name(a);
    if (isBeast(a)) { var s = key === 'hungry' || key === 'dire' ? ['noses at your pack and looks up at you.', 'whines, low, and licks its chops.', 'has started watching you eat.'] : key === 'thirsty' || key === 'parched' ? ['pants, tongue out, and looks about for water.', 'licks a wet wall.'] : key === 'hurt' ? ['is favouring a leg and will not look at you.', 'whimpers when it moves.'] : key === 'fed' ? ['eats it in two bites and looks for more.'] : key === 'drank' ? ['drinks until its sides move.'] : key === 'bound' ? ['lets you, which it would not let anyone else.'] : null;
      if (!s) return; g.text(a, key === 'fed' || key === 'drank' || key === 'bound' ? '\u2665' : '\u2026', '#c0e0a0'); g.log(nm + ' ' + s[fl(g.rng() * s.length)], key === 'dire' || key === 'parched' ? '#ff9060' : '#c0e0a0'); fx(a.def.rig === 'quad' ? 'growl' : 'bones'); return; }
    var line = L[fl(g.rng() * L.length)]; g.text(a, '\u201c\u2026\u201d', '#c0e0a0'); g.log(nm + ': \u201c' + line + '\u201d', key === 'dire' || key === 'parched' ? '#ff9060' : '#c0e0a0'); try { if (A.speak && (key === 'dire' || key === 'parched' || key === 'hurt')) A.speak(line, { gender: a.fem ? 1 : 0, age: 34 }); } catch (e) { /* no voice */ } }

  // ------------------------------------------------------------------ doing for them
  function foodFor() { var p = g.p, best = null, bv = 1e9; p.inv.forEach(function (it) { var d = D.ITEMS[it.k]; if (!d || d.cls !== 'food' || !d.nut || d.skin || d.drink || d.cure || (d.cost || 0) > 60 || g.slotOf(it)) return; if (d.nut < bv) { bv = d.nut; best = it; } }); return best; }
  function cureFor() { var p = g.p; return p.inv.filter(function (it) { var d = D.ITEMS[it.k]; return d && d.cure && !d.skin && g.isKnown && g.isKnown(it); })[0] || null; }
  function one(it) { var p = g.p; if ((it.q || 1) > 1) it.q--; else { var ix = p.inv.indexOf(it); if (ix >= 0) p.inv.splice(ix, 1); } if (g.recalc) g.recalc(); }
  function eatV(d) { return Math.max(RT.food[1], Math.min(RT.food[2], d.nut / RT.food[0])); }
  g.compFood = foodFor; g.compCureItem = cureFor;
  g.compFeed = function (a, quiet) { var it = foodFor(); if (!needs(a) || !it) return false; init(a); var d = D.ITEMS[it.k]; one(it); a.fed = Math.min(100, a.fed + eatV(d)); a.bond = Math.min(100, a.bond + RT.bond.feed); a.direT = 0; fx('chew'); if (!quiet) { g.log('You give ' + Name(a).replace(/^The /, 'the ') + ' the ' + d.n + '.', '#c0e0a0'); speak(a, 'fed'); } g.compStats(a); return true; };
  g.compWater = function (a, quiet) { var p = g.p; if (!needs(a)) return false; init(a); var sk = p.inv.filter(function (it) { return D.ITEMS[it.k].skin && (it.charges || 0) > 0; })[0]; if (!sk) return false; sk.charges--; a.wet = Math.min(100, a.wet + RT.skin); a.bond = Math.min(100, a.bond + RT.bond.feed * 0.5); a.direT = 0; fx('gulp'); if (!quiet) { g.log('You hold the skin for ' + Name(a).replace(/^The /, 'the ') + '.', '#c0e0a0'); speak(a, 'drank'); } g.compStats(a); return true; };
  g.compTend = function (a, quiet) { var p = g.p, b = p.inv.filter(function (it) { return it.k === 'bandage'; })[0]; if (!needs(a) || !b || a.hp >= a.maxHp) return false; init(a); one(b); a.hp = Math.min(a.maxHp, a.hp + a.maxHp * RT.bandage); if (a.st) delete a.st.bleed; a.bond = Math.min(100, a.bond + RT.bond.tend); fx('cloth'); if (!quiet) { g.log('You bind ' + Name(a).replace(/^The /, 'the ') + '.', '#c0e0a0'); speak(a, 'bound'); } return true; };
  g.compCure = function (a, quiet) { var it = cureFor(); if (!needs(a) || !it || !a.st) return false; init(a); one(it); ['poison', 'bleed', 'sick', 'burn', 'slow', 'weak'].forEach(function (k) { delete a.st[k]; }); a.bond = Math.min(100, a.bond + RT.bond.tend); fx('gulp'); if (!quiet) g.log('You dose ' + Name(a).replace(/^The /, 'the ') + '. Whatever was in it is going out of it.', '#c0e0a0'); return true; };
  g.compOrder = function (a, ord, quiet) { if (!a || a.dead || !RT.orders[ord]) return false; a.order = ord; a.post = ord === 'stay' ? { x: a.x, y: a.y } : null; a.stuck = 0; if (!quiet && needs(a)) { if (isBeast(a)) g.log(Name(a) + (ord === 'stay' ? ' sits.' : ord === 'heel' ? ' drops back behind you.' : ord === 'hunt' ? ' goes stiff, and looks for something to bite.' : ' comes to your side.'), '#c0e0a0'); else g.log(Name(a) + ': \u201c' + RT.lines.order[ord] + '\u201d', '#c0e0a0'); } return true; };
  function gone(a) { var S = g.order ? g.order() : null; if (a.lodgeKin && S) S.follower = null; if (g.p.mount === a) g.p.mount = null; if (g.stashAt && g.stashAt.comp === a) { g.stashAt = null; if (g.overlay === 'stash') g.overlay = null; } }
  function spill(a) { (a.pack || []).forEach(function (it) { g.dropAt(it, a.x, a.y); }); a.pack = []; }
  g.compDismiss = function (a) { if (!a || a.dead) return false; spill(a); gone(a); a.dead = true; a.left = 1; g.log(a.lodgeKin ? Name(a) + ' inclines a head to you, and goes back the way you came: to the square.' : isBeast(a) ? 'You let ' + Name(a).replace(/^The /, 'the ') + ' go. It stands a while, and then it is not there.' : Name(a) + ' nods once, and takes another way.', '#c8c0a8'); return true; };
  /* gone too long without: it looks after itself, and you are what there is */
  function turn(a, why) { var p = g.p; spill(a); gone(a); a.dead = true; a.turned = 1; var e = null; try { e = g.spawnFoe(a.id, a.x, a.y, { noBrother: 1, noElite: 1, plain: 1, noWand: 1 }); } catch (x) { e = null; }
    if (e && !e.dead) { e.x = a.x; e.y = a.y; e.hp = Math.max(1, Math.min(e.maxHp, a.hp)); e.aware = 2; e.n = a.n || e.n; e.turned = 1; e.ang = a.ang; e.angered = true; }
    g.log(isBeast(a) ? Name(a) + ' has gone ' + (why === 'thirst' ? 'dry' : 'hungry') + ' too long. It looks at you the way it looks at meat.' : Name(a) + ' has gone ' + (why === 'thirst' ? 'dry' : 'hungry') + ' too long. \u201cI am sorry. Give me the pack.\u201d', '#ff5040'); fx('blade'); if (g.shake) g.shake(2); return e; }
  g.compTurn = turn;
  var ho0 = g.hostile; g.hostile = function (e) { if (e && e.turned && !e.dead) return !g.ghost; return ho0.apply(g, arguments); };
  var ad0 = g.allyDown; g.allyDown = function (a) { try { if (a && !a.dead) { spill(a); gone(a); } } catch (e) { /* as it was */ } return ad0.apply(g, arguments); };

  // ------------------------------------------------------------------ their days
  function waterNear(a) { var F = g.F, W = D.WATER && D.WATER.at, i; if (F.def && F.def.out && g.run.clim && g.run.clim.rain > 0.3) return 'rain'; if (F.water && F.water[fl(a.y) * F.n + fl(a.x)]) return 'water'; if (!W) return null; for (i = 0; i < F.props.length; i++) { var pr = F.props[i]; if (W[pr.id] && !pr.broken && !pr.dry && Math.abs(pr.x - a.x) < RT.drinkR && Math.abs(pr.y - a.y) < RT.drinkR) return W[pr.id].n || 'water'; } return null; }
  function own(a) { if (kind(a) !== 'person' || !a.pack) return; var i, it, d;
    if (a.fed < RT.low) for (i = 0; i < a.pack.length; i++) { it = a.pack[i]; d = D.ITEMS[it.k]; if (d && d.cls === 'food' && d.nut && !d.skin && !d.drink) { if ((it.q || 1) > 1) it.q--; else a.pack.splice(i, 1); a.fed = Math.min(100, a.fed + eatV(d)); if (g.dist(a, g.p) < 10) g.log(Name(a) + ' eats ' + (d.n ? 'the ' + d.n : 'something') + ' out of the pack you gave.', '#c0e0a0'); break; } }
    if (a.wet < RT.low) for (i = 0; i < a.pack.length; i++) { it = a.pack[i]; d = D.ITEMS[it.k]; if (d && d.skin && (it.charges || 0) > 0) { it.charges--; a.wet = Math.min(100, a.wet + RT.skin); break; } } }
  function day(a, dt) { var k = kind(a), p = g.p, F = g.F; init(a);
    a.fed = Math.max(0, a.fed - (k === 'person' ? RT.hunger.person : RT.hunger.beast) * dt); a.wet = Math.max(0, a.wet - RT.thirst * dt);
    a.careT = (a.careT || 0) - dt; if (a.careT <= 0) { a.careT = 1.5; own(a); if (a.wet < 70) { var w = waterNear(a); if (w) { var was = a.wet; a.wet = 100; if (was < RT.low && g.dist(a, p) < 10) g.log(Name(a) + (w === 'rain' ? ' drinks the rain.' : ' drinks.'), '#c0e0a0'); } } g.compStats(a); }
    var calm = !g.foes.some(function (e) { return !e.dead && e.aware >= 2 && g.hostile(e) && Math.abs(e.x - a.x) < RT.calmR && Math.abs(e.y - a.y) < RT.calmR; }), low = a.fed <= RT.low || a.wet <= RT.low, dire = a.fed <= RT.dire || a.wet <= RT.dire;
    if (calm && !dire && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * RT.regen[low ? 1 : 0] * dt);
    a.bond = Math.max(0, Math.min(100, a.bond + (low ? -RT.bond.lose : RT.bond.gain) * dt));
    if (a.fed <= 0 || a.wet <= 0) { a.direT = (a.direT || 0) + dt; if (a.hp > 1) a.hp = Math.max(1, a.hp - a.maxHp * RT.starve * dt); if (a.direT > RT.turnAfter * (tier(a)[1] === 'devoted' ? 2 : 1)) { turn(a, a.wet <= 0 && a.fed > 0 ? 'thirst' : 'hunger'); return; } } else a.direT = Math.max(0, (a.direT || 0) - dt);
    a.sayT -= dt; if (a.sayT <= 0) { a.sayT = RT.say[0] + g.rng() * (RT.say[1] - RT.say[0]); if (dire) a.sayT *= 0.5; var key = a.fed <= RT.dire ? 'dire' : a.wet <= RT.dire ? 'parched' : a.fed <= RT.low ? 'hungry' : a.wet <= RT.low ? 'thirsty' : a.hp < a.maxHp * 0.4 && calm ? 'hurt' : null; if (key) speak(a, key); } }
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); try { if (dt > 0 && !RT.off && g.p && g.run && !g.run.over && g.allies && g.allies.length) g.allies.slice().forEach(function (a) { if (needs(a)) day(a, dt); }); } catch (e) { COY.retinueError = COY.retinueError || e; } return r; };
  /* an animal eats what dies beside it */
  var kill0 = g.kill; g.kill = function (e) { var was = e && !e.dead, r = kill0.apply(g, arguments); try { if (was && e.dead && !e.tame && g.allies) g.allies.forEach(function (a) { if (!needs(a) || g.dist(a, e) > RT.killR) return; init(a); a.bond = Math.min(100, a.bond + RT.bond.kill); if (isBeast(a) && !/construct|undead|phantom|slime|elemental/.test(e.def.tags || '') && a.fed < 90) { var h = a.fed <= RT.low; a.fed = Math.min(100, a.fed + RT.kill); if (h && g.dist(a, g.p) < 10) g.log(Name(a) + ' feeds on what is left of the ' + e.def.n + '.', '#c0e0a0'); } }); } catch (x) { COY.retinueError = COY.retinueError || x; } return r; };
  /* you drink at water: so does whoever is beside you */
  var da0 = g.drinkAt; if (da0) g.drinkAt = function () { var r = da0.apply(g, arguments); try { if (r) g.company().forEach(function (a) { if (g.dist(a, g.p) < 4) a.wet = 100; }); } catch (e) { /* as it was */ } return r; };

  // ------------------------------------------------------------------ the pack you give them
  function cap(a) { return RT.pack[kind(a)]; }
  g.compPack = function (a) { if (!needs(a)) return false; init(a); var v = a.packView = a.packView || { id: 'footlocker', comp: a, looked: 1, v: 0, rot: 0 }; v.stash = a.pack; v.x = a.x; v.y = a.y; g.dialog = null; g.stashAt = v; g.overlay = 'stash'; fx('locker'); return true; };
  var sp0 = g.stashPut; if (sp0) g.stashPut = function (pr, it) { if (pr && pr.comp) { var a = pr.comp, st = pr.stash; if (st.length >= cap(a) && !st.some(function (q) { return q.k === it.k && D.ITEMS[q.k].stack; })) { g.log(Name(a) + ' can carry no more than that.', '#ff9060'); return false; } var r = sp0.apply(g, arguments); if (r) { a.pack = pr.stash; g.compStats(a); } return r; } return sp0.apply(g, arguments); };
  var st0 = g.stashTake; if (st0) g.stashTake = function (pr) { var r = st0.apply(g, arguments); if (r && pr && pr.comp) { pr.comp.pack = pr.stash; g.compStats(pr.comp); } return r; };

  // ------------------------------------------------------------------ E beside one of them; C for all of them
  function status(a) { var m = mood(a), T = tier(a), nm = Name(a), bits = [];
    bits.push(m.length ? nm + ' is ' + m.join(', ') + '.' : nm + ' is fed, watered and whole.'); bits.push(T[1].charAt(0).toUpperCase() + T[1].slice(1) + ', and ' + (a.waits ? 'waiting where you vanished' : RT.orders[a.order || 'follow'][1]) + '.');
    if (kind(a) === 'person') bits.push(a.wields || a.wears ? 'Using ' + [a.wields ? g.itemName(a.wields, true) : null, a.wears ? g.itemName(a.wears, true) : null].filter(Boolean).join(' and ') + '.' : 'Uses the best blade and the best coat in the pack you give.'); return bits.join(' '); }
  function panel(a) { init(a); g.compStats(a);
    var def = { n: (a.n || a.def.n).replace(/^./, function (c) { return c.toUpperCase(); }), rar: 'parley', tag: 'Life ' + Math.ceil(a.hp) + ' / ' + a.maxHp, say: status(a) };
    def.opts = function () { var p = g.p, o = [], f = foodFor(), c = cureFor(), ail = a.st && (a.st.poison || a.st.bleed || a.st.sick), skin = g.skinLeft ? g.skinLeft() : 0; def.say = status(a); def.tag = 'Life ' + Math.ceil(a.hp) + ' / ' + a.maxHp;
      if (a.menu === 'orders') { Object.keys(RT.orders).forEach(function (k) { o.push({ l: RT.orders[k][0], off: (a.order || 'follow') === k, f: function () { g.compOrder(a, k); a.menu = null; return 'stay'; } }); }); o.push({ l: 'Go your own way (let ' + (isBeast(a) ? 'it' : a.fem ? 'her' : 'him') + ' go for good)', f: function () { g.dialog = null; g.compDismiss(a); } }); o.push({ l: 'Back', f: function () { a.menu = null; return 'stay'; } }); return o; }
      o.push({ l: f ? 'Give food: ' + D.ITEMS[f.k].n : 'You have no food to give', off: !f || a.fed > 92, f: function () { g.compFeed(a); return 'stay'; } });
      o.push({ l: skin ? 'Give water from your skin' : 'Your skin is empty', off: !skin || a.wet > 92, f: function () { g.compWater(a); return 'stay'; } });
      if (ail && c) o.push({ l: 'Give a cure: ' + D.ITEMS[c.k].n, f: function () { g.compCure(a); return 'stay'; } }); else o.push({ l: 'Bind wounds with a bandage', off: a.hp >= a.maxHp || !p.inv.some(function (it) { return it.k === 'bandage'; }), f: function () { g.compTend(a); return 'stay'; } });
      o.push({ l: 'Orders', f: function () { a.menu = 'orders'; return 'stay'; } });
      o.push({ l: kind(a) === 'person' ? 'Pack and gear (' + a.pack.length + ' of ' + cap(a) + ')' : 'What it carries (' + a.pack.length + ' of ' + cap(a) + ')', f: function () { g.compPack(a); } });
      o.push({ l: 'Talk', f: function () { g.dialog = null; if (g.talkAlly) g.talkAlly(a); } }); return o; };
    return { id: 'company', ally: a, x: a.x, y: a.y, model: a.model, def: def }; }
  g.compPanel = function (a) { if (!needs(a)) return false; a.menu = null; g.dialog = { npc: panel(a), reply: null }; if (A.sfx) A.sfx('click'); return true; };
  g.companyPanel = function () { var all = g.company(); if (!all.length) { g.log('Nobody walks with you.', '#aba28e'); return false; }
    var def = { n: 'Your company', rar: 'parley', tag: all.length + (all.length > 1 ? ' with you' : ' with you'), say: '' };
    def.opts = function () { var live = g.company(), o = []; def.say = live.map(function (a) { var m = mood(a); return Name(a) + ': ' + (m.length ? m.join(', ') : 'well') + ', ' + (a.waits ? 'waiting where you vanished' : RT.orders[a.order || 'follow'][1]) + '.'; }).join(' ') || 'Nobody is left.';
      Object.keys(RT.orders).forEach(function (k) { o.push({ l: 'All: ' + RT.orders[k][0].charAt(0).toLowerCase() + RT.orders[k][0].slice(1), off: !live.length, f: function () { live.forEach(function (a) { g.compOrder(a, k, true); }); g.log('Your company: ' + RT.orders[k][1] + '.', '#c0e0a0'); return 'stay'; } }); }); return o; };
    g.dialog = { npc: { id: 'company', x: g.p.x, y: g.p.y, model: all[0].model, def: def }, reply: null }; if (A.sfx) A.sfx('click'); return true; };
  var hooked = false;
  function install() { var cx0 = g.context; g.context = function () { var out = cx0.apply(g, arguments); try { out.forEach(function (l) { if (l && l.ally && needs(l.ally)) l[1] = 'See to ' + (l.ally.n || l.ally.def.n); }); } catch (e) { /* as it was */ } return out; };
    var int0 = g.interact; g.interact = function () { try { if (!g.dialog && !g.shop) { var l = g.context().filter(function (q) { return q && q.ally; })[0]; if (l && !l.ally.dead && needs(l.ally)) return g.compPanel(l.ally); } } catch (e) { COY.retinueError = COY.retinueError || e; } return int0.apply(g, arguments); }; }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
  var kt0 = g.keysTop; if (kt0) g.keysTop = function () { try { var P = COY.pressed; if (P && P.c && g.p && g.run && !g.run.over && !g.dialog && !g.overlay && !g.shop && !g.choices) { P.c = false; g.companyPanel(); } } catch (e) { COY.retinueError = COY.retinueError || e; } return kt0.apply(g, arguments); };

  // ------------------------------------------------------------------ left to himself, he looks after them too
  /* called by autoplay between fights: feeds, waters and binds whoever is with him out of what he can spare, and lets go what he cannot keep before it turns */
  g.compAutoCare = function () { var p = g.p, all = RT.off ? [] : g.company(), i; if (!all.length || p.act) return false;
    var foodN = p.inv.reduce(function (n, it) { var d = D.ITEMS[it.k]; return n + (d && d.cls === 'food' && d.nut && !d.skin && !d.drink && !d.cure ? (it.q || 1) : 0); }, 0), skin = g.skinLeft ? g.skinLeft() : 0, band = p.inv.reduce(function (n, it) { return n + (it.k === 'bandage' ? (it.q || 1) : 0); }, 0);
    for (i = 0; i < all.length; i++) { var a = all[i]; if (g.dist(a, p) > 5) continue;
      if (a.fed < 30 && foodN >= 2 && foodFor()) return g.act('search', 1.2, function () { g.compFeed(a); });
      if (a.wet < 30 && skin >= 2) return g.act('search', 1.0, function () { g.compWater(a); });
      if (a.hp < a.maxHp * 0.45 && band >= 3) return g.act('search', 1.6, function () { g.compTend(a); });
      if ((a.fed <= 4 && foodN < 2) || (a.wet <= 4 && skin < 2)) { g.compDismiss(a); return true; } }
    return false; };
})(typeof window !== 'undefined' ? window : globalThis);
