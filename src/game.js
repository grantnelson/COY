/* CRIMES OF YORE — game.js: the run, the hero, time, combat and the things that want you dead.
   INFINITE TIME: g.update() only advances the world while the hero is doing something (walking, swinging,
   quaffing, climbing, waiting, or lying helpless).
   The world is a stack of floors you walk freely in any direction; everything is measured in tiles. Stand still and everything hangs in the air. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, R = COY.raster, R3 = COY.r3, A = COY.audio, UI = COY.ui, g = COY.game = COY.game || {};
  var clamp = COY.clamp, DIFF_HP = [0.8, 1, 1.25], DIFF_DMG = [0.7, 1, 1.3];
  g.DIFF = ['Lenient', 'Lawful', 'Merciless'];
  g.SLOTS = ['weapon', 'offhand', 'body', 'head', 'cloak', 'hands', 'feet', 'ring1', 'ring2', 'amulet'];

  g.sfx = function (n) { A.sfx(n); };
  g.log = function (s, col) { if (!s) return; var m = g.msgs; if (m.length && m[m.length - 1].s === s) { m[m.length - 1].n = (m[m.length - 1].n || 1) + 1; m[m.length - 1].t = 9; return; } m.push({ s: s, c: col || '#c8c0a8', t: 9 }); g.history.push(s); if (g.history.length > 200) g.history.shift(); if (m.length > 6) m.shift(); };
  g.text = function (ent, s, col, big) { g.texts.push({ x: ent.x, y: ent.y, z: 0, s: String(s), c: col || '#fff', t: 0.9, big: big }); if (g.texts.length > 50) g.texts.shift(); };
  g.shake = function (v) { if (COY.settings.shake) g.shk = Math.max(g.shk, v); };
  g.flag = function (f) { return g.leaf.flag === f; };
  g.attr = function (id) { return g.p.d.a ? g.p.d.a[id] : g.p.attrs[id]; };
  g.attrNeg = function (id) { return g.p.neg[id] + (id === 'shaky' && g.p.st.shakes ? 1 : 0); };
  g.skill = function (id) { var s = g.p.skills[id]; return s ? s.lv : 0; };
  g.setSkill = function (id, lv) { g.p.skills[id] = g.p.skills[id] || { lv: 0, xp: 0 }; g.p.skills[id].lv = clamp(lv, 0, 10); g.recalc(); };
  g.skillNeed = function (lv) { return Math.round(70 * Math.pow(lv + 1, 1.6)); };   // skills come slowly
  // Experience based skill system: every one of the 36 skills rises by being used
  g.train = function (id, xp) {
    var p = g.p, s = p.skills[id] = p.skills[id] || { lv: 0, xp: 0 }; if (s.lv >= 10 || !(xp > 0)) return;
    var m = (1 + g.attr('brn') * 0.04) * (1 - p.neg.moronic * 0.15) * (D.SKILLS[id].school.id === g.run.know ? 1.5 : 1) * (p.neg.age > 60 || p.neg.age < 20 ? 1.1 : 1);
    s.xp += xp * m;
    while (s.lv < 10 && s.xp >= g.skillNeed(s.lv)) { s.xp -= g.skillNeed(s.lv); s.lv++; g.log('Your skill in ' + D.SKILLS[id].n + ' rises to ' + s.lv + '.', '#ffd060'); A.sfx('level'); g.recalc(); }
  };
  g.exercise = function (id, amt) { var p = g.p; p.exer[id] = (p.exer[id] || 0) + amt; if (p.exer[id] >= 12 + p.attrs[id] * 4 && p.attrs[id] < 14) { p.exer[id] = 0; g.raise(id, 1); } };
  g.raise = function (id, d) { var p = g.p; if (g.p.damned && id === 'fth') return; p.attrs[id] = clamp(p.attrs[id] + d, 0, 18); g.log('Your ' + D.ATTRS.filter(function (a) { return a.id === id; })[0].n + (d > 0 ? ' increases.' : ' withers.'), d > 0 ? '#a0e0a0' : '#ff9060'); g.recalc(); g.relook(); };
  g.luck = function (d) { g.p.luckV = clamp(g.p.luckV + d, -10, 10); };
  g.check = function (what, dc) { var b = D.SKILLS[what] ? g.skill(what) * 2 + (what === 'charisma' ? (g.wearing('finecoat') ? 2 : 0) + 3 : 0) : g.attr(what); var r = g.rng() * 20 + b + g.p.luckV * 0.5; if (D.SKILLS[what]) g.train(what, 10); else g.exercise(what, 1); return r >= dc + 5; };

  // ------------------------------------------------------------------ a new run
  // what a new prisoner is wearing and holding: the same rule the run itself uses, so the creation screen shows the truth
  COY.lookItems = function (leaf, sch) { var out = [], H = { witch: 'witchhat', straw: 'strawhat', feather: 'featherhat', cap: 'cap' }; [leaf.look || {}, sch.look || {}].forEach(function (L) { if (L.hood) out.push('hoodcloak'); else if (L.hat && H[L.hat] && out.indexOf(H[L.hat]) < 0) out.push(H[L.hat]); }); return out; };
  // Bare bones. The trade is a leaning, not an outfit: what you wear, one weapon, one thing of your trade, one thing of your crime, a loaf and a torch.
  COY.startKit = function (leaf, sch) { var seen = {}, crime = (leaf.items || []).filter(function (id) { if (seen[id]) return false; seen[id] = 1; return true; }).slice(0, 1), trade = [], n = 0, gotW = 0; sch.kit.forEach(function (id) { var d = D.ITEMS[id]; if (id.indexOf('gold') === 0) { trade.push('gold' + Math.round(+id.substr(4) / 3)); return; } if (!d || seen[id]) return; seen[id] = 1; if (d.cls === 'armor' && d.slot === 'shield') return; if (id === 'rod') { trade.push(id); return; } if (d.cls === 'weapon' && !d.thrown && id !== 'arrow') { if (!gotW) { gotW = 1; trade.push(id); } return; } if (d.cls === 'armor' || id === 'arrow') { trade.push(id); return; } if (n++ < 1) trade.push(id); }); var slots = {}, out = []; COY.lookItems(leaf, sch).concat(trade).concat(crime).forEach(function (id) { var d = D.ITEMS[id]; if (d && d.cls === 'armor') { if (slots[d.slot]) { if (d.slot !== 'body') return; out.splice(out.indexOf(slots[d.slot]), 1); } slots[d.slot] = id; } out.push(id); }); return out; };   // and never two things for the same part of the body
  COY.startEq = function (cfg) { var eq = { body: { k: 'rags' } }, leaf = D.crimeLeaf(cfg.crime), sch = D.school(cfg.know); COY.startKit(leaf, sch).forEach(function (id) { var d = D.ITEMS[id]; if (!d) return; if (d.cls === 'weapon' && !eq.weapon && !d.thrown || id === 'dagger' && !eq.weapon) eq.weapon = { k: id }; else if (d.cls === 'armor') { var sl = d.slot === 'shield' ? 'offhand' : d.slot; if (sl === 'body') eq.body = { k: id }; else if (!eq[sl] && !(sl === 'offhand' && eq.weapon && D.ITEMS[eq.weapon.k].two)) eq[sl] = { k: id }; } }); return eq; };
  g.start = function (cfg) {
    var run = g.run = { seed: String(cfg.seed), name: cfg.name, crime: cfg.crime, know: cfg.know, diff: cfg.diff | 0, cfg: cfg, time: 0, kills: 0, over: false, won: false, cause: '',
      ach: { princess: false, throne: false, freed: 0, imprisoned: 0 }, genocided: {}, clim: null };
    g.rng = COY.RNG(COY.hashStr('run' + run.seed));
    g.leaf = D.crimeLeaf(cfg.crime); g.school = D.school(cfg.know);
    g.msgs = []; g.history = []; g.texts = []; g.fx = []; g.parts = []; g.projs = []; g.zones = []; g.foes = []; g.allies = []; g.npcs = [];
    g.overlay = null; g.dialog = null; g.shop = null; g.restT = 0; g.pending = 0; g.choices = null; g.shk = 0; g.flash = 0; g.frozen = true; g.running = false; g.deathT = 0; g.god = false; g.ghost = false; g.chaosT = 70; g.hover = null; g.invSel = null; g.banner = 0;
    g.initItems(run);
    A.setSeed(COY.hashStr(run.seed));
    if (COY.jailSetup) COY.jailSetup(run, cfg);
    run.world = new COY.World(run);
    var p = g.p = { isHero: true, n: run.name, x: 0, y: 0, ang: 0.8, r: 0.3, hp: 1, fp: 1, nut: 900, lvl: 1, xp: 0, attrs: {}, neg: {}, skills: {}, inv: [], eq: {}, gold: 0, st: {}, luckV: 0, prayT: 300, hpMul: 1, hpBonus: 0,
      act: null, path: null, mount: null, imbue: null, sneak: false, d: {}, exer: {}, anim: 0, flashT: 0, cold: 0, exert: 0, lastPotion: 0, sin: 0, dot: 0, moving: false };
    g.SLOTS.forEach(function (s) { p.eq[s] = null; });
    var k; for (k in cfg.attrs) p.attrs[k] = cfg.attrs[k]; for (k in cfg.neg) p.neg[k] = cfg.neg[k]; if (D.TIED && D.TIED[cfg.crime] && !(p.neg[D.TIED[cfg.crime]] >= D.tieMin(cfg.crime))) p.neg[D.TIED[cfg.crime]] = D.tieMin(cfg.crime);   // the crime's own mark
    [g.leaf.cat.mods, g.leaf.mods].forEach(function (m) { for (var q in m) p.attrs[q] = clamp(p.attrs[q] + m[q], 1, 14); });
    if (g.flag('atheist')) p.attrs.fth = 0;
    D.SKILL_LIST.forEach(function (s) { p.skills[s.id] = { lv: 0, xp: 0 }; });
    // Your Knowledge: nothing is known until its book is read (growth.js puts the books in the pack)
    p.d.a = p.attrs;
    // starting kit: prison rags, what your Knowledge taught you to keep, what your crime left you
    p.eq.body = g.mkItem('rags', { buc: 0, bknown: true, id: true }); p.inv.push(p.eq.body);
    var kit = COY.startKit(g.leaf, g.school).concat(['bread', 'torch']);
    kit.forEach(function (id) {
      if (id.indexOf('gold') === 0) { p.gold += +id.substr(4); return; }
      var it = id.charAt(0) === '?' ? g.randItem(id.substr(1)) : g.mkItem(id, { buc: 0 }); if (id.charAt(0) !== '?') { it.buc = Math.max(0, it.buc); it.ench = Math.max(0, it.ench); it.bknown = true; it.id = true; if (g.flag('dealer') || D.ITEMS[it.k].cls !== 'potion') g.run.known[it.k] = true; }
      if (D.ITEMS[it.k].cls === 'ammo' && it.q) it.q = D.QUIVER[0] + it.q % (D.QUIVER[1] - D.QUIVER[0] + 1);   /* a full quiver to start with: two dozen and a few */
      it = g.give(it, true); var d = D.ITEMS[it.k];
      if ((d.cls === 'weapon' || it.k === 'rod') && !p.eq.weapon && !d.thrown || it.k === 'dagger' && !p.eq.weapon) p.eq.weapon = it;
      else if (d.cls === 'armor') { var sl = d.slot === 'shield' ? 'offhand' : d.slot; if (sl === 'body') p.eq.body = it; else if (!p.eq[sl] && !(sl === 'offhand' && p.eq.weapon && D.ITEMS[p.eq.weapon.k].two)) p.eq[sl] = it; }
    });
    var tch = g.findItem('torch'); if (tch && !p.eq.offhand && !(p.eq.weapon && D.ITEMS[p.eq.weapon.k].two)) { p.eq.offhand = tch; tch.lit = true; }
    if (p.eq.body.k !== 'rags') { var rg = g.findItem('rags'); if (rg) p.inv.splice(p.inv.indexOf(rg), 1); }
    p.gold += g.leaf.gold || 0;
    g.recalc(); p.hp = p.d.maxHp; p.fp = p.d.maxFp; g.relook();
    run.clim = { time: g.rng.range(0.3, 0.6), out: 'clear', inn: 'still', t: 60, wind: { a: g.rng.range(0, 6.28), s: 0.2, gust: 0.2 }, clock: 0 };
    g.F = g.area = null; g.enterFloor(run.startFid || 'cells#0', null);
    // Pet system: not every convict has a friend. A witch keeps her familiar; a wildling, the cur that followed them in; some few made a pet of a cell rat.
    if (g.flag('witch')) g.addPet('cat', p.x - 1, p.y, { n: D.petName(g.rng) }); else if (g.flag('wildling')) g.addPet('mongrel', p.x - 1, p.y, { n: D.petName(g.rng) }); else if (!g.flag('beasthate') && COY.hash2(COY.hashStr(run.seed), 77, 3) < 0.22) g.addPet('petrat', p.x - 1, p.y, { n: D.petName(g.rng) });
    run.pet0 = g.allies.length;
    if (g.flag('family')) g.addPet('prisoner', p.x + 1.2, p.y, { n: 'your cellmate' });
    if (COY.jailBegin) COY.jailBegin(); else g.log('You wake in your cell. The lock has rusted through.', '#ffd060');
    g.log('Time holds its breath until you act. Click to walk; click yourself to speak. H for help.', '#a0d0ff');
    g.banner = 5;
  };
  g.relook = function () { var p = g.p, eq = {}; g.SLOTS.forEach(function (s) { eq[s] = p.eq[s]; }); eq.glow = p.imbue ? { burning: [255, 140, 40], frozen: [140, 220, 255], shocking: [255, 255, 120], toxic: [120, 240, 80] }[p.imbue] : null; p.model = R3.model('human', R.lookFromCfg(g.run.cfg, eq)); p.model.P.jit = g.attrNeg('shaky') * 0.45; };

  g.recalc = function () {
    var p = g.p, d = p.d, a = {}, n = p.neg, k, eq = p.eq, ac = 0, warm = 0, noisy = 0, stealth = 0, focus = 0, wt;
    for (k in p.attrs) a[k] = p.attrs[k];
    if (eq.ring1 && eq.ring1.k === 'r_might') a.str += eq.ring1.ench; if (eq.ring2 && eq.ring2.k === 'r_might') a.str += eq.ring2.ench;
    if (p.st.might) a.str += 3; if (p.nut < 50) a.str -= 2;
    for (k in a) a[k] = Math.max(0, a[k]); d.a = a;
    g.SLOTS.forEach(function (s) { var it = eq[s]; if (!it) return; var df = D.ITEMS[it.k]; if (df.guard && s === 'weapon') ac += df.guard; if (df.cls === 'armor') { ac += df.ac + (it.ench || 0) - (g.wearLoss ? g.wearLoss(it) : 0); warm += df.warm || 0; noisy += df.noisy || 0; stealth += df.stealth || 0; focus += df.focus || 0; } if (it.k === 'r_prot') ac += it.ench; });
    if (p.st.stone) ac += 5;
    d.ac = ac; d.warm = warm; d.noisy = noisy;
    d.maxHp = Math.max(8, Math.round((46 + a.end * 6 + p.lvl * 6 + p.hpBonus) * p.hpMul * (1 - n.cancer * 0.08) * (n.age > 60 ? 0.95 : 1) * (g.flag('plutonium') ? 0.9 : 1)));
    d.maxFp = Math.round(16 + a.int * 3 + a.div * 2 + p.lvl * 2 + focus);
    wt = g.weight(); d.cap = 26 + a.str * 5; d.burden = wt > d.cap ? (wt > d.cap * 1.4 ? 2 : 1) : 0;
    d.speed = D.WALK * D.WALK_BOOST * (0.75 + a.spd * 0.05) * (n.age > 60 ? 0.92 : 1) * (d.burden ? (d.burden > 1 ? 0.5 : 0.75) : 1) * (p.ball ? 0.7 : 1);
    d.aspd = (0.85 + a.spd * 0.03);
    d.stealth = clamp(g.skill('skulking') * 0.05 + stealth + (g.wearing('r_stealth') ? 0.3 : 0) - noisy * 0.08, -0.3, 0.8);
    d.noise = clamp(1 - g.skill('silence') * 0.07 + noisy * 0.15 - (g.wearing('r_stealth') ? 0.3 : 0), 0.2, 1.6);
    d.crit = clamp(0.04 + a.acu * 0.006 + g.skill('critchance') * 0.03 + a.lck * 0.004, 0, 0.8); d.critMul = 1.6 + g.skill('massivecrit') * 0.12;
    d.spell = (6 + a.int * 1.1 + p.lvl * 0.6) * (1 + (eq.weapon && D.ITEMS[eq.weapon.k].spell || 0));
    d.resist = clamp(a.div * 0.02 + (g.flag('atheist') ? 0.3 : 0) + (g.wearing('a_ward') ? 0.35 : 0), 0, 0.8);
    d.light = Math.max(g.flag('plutonium') ? 5 : 0, eq.offhand && eq.offhand.lit ? D.ITEMS[eq.offhand.k].light : 0, p.st.glow ? 9 : 0);
    if (p.hp > d.maxHp) p.hp = d.maxHp; if (p.fp > d.maxFp) p.fp = d.maxFp;
    g.spells = D.SPELLS.filter(function (s) { return g.skill(s.sk) >= s.lv; });
  };
  g.xpNeed = function () { return Math.round(30 * Math.pow(g.p.lvl, 1.7)); };
  g.gainXp = function (n) {
    var p = g.p; p.xp += n;
    // (levels are out of the game for now: see growth.js)
  };
  g.heal = function (n, quiet) { var p = g.p, was = p.hp; n *= 1 + g.attr('fth') * 0.03; p.hp = Math.min(p.d.maxHp, p.hp + n); if (!quiet && p.hp - was >= 1) g.text(p, '+' + Math.round(p.hp - was), '#60e060'); };

  // ------------------------------------------------------------------ statuses (hero, foes and companions alike)
  g.status = function (e, name, dur, val) {
    if (e.isHero) { if ((name === 'sleep' || name === 'held' || name === 'stun') && g.wearing('r_free')) return; if (name === 'poison' && g.wearing('a_poison')) return; if ((name === 'confuse' || name === 'halluc') && g.rng() < g.attr('brn') * 0.05) { g.log('You shake it off.', '#a0e0a0'); return; } }
    if (e.def && e.def.boss && (name === 'sleep' || name === 'fear' || name === 'held')) return;
    var s = e.st[name]; if (s) { s.t = Math.max(s.t, dur); if (val !== undefined) s.v = Math.max(s.v, val); } else e.st[name] = { t: dur, v: val === undefined ? 1 : val };
    if (e.isHero) g.recalc();
  };
  g.cure = function (name) { if (g.p.st[name]) { delete g.p.st[name]; g.recalc(); } };
  g.cureAll = function () { ['poison', 'sick', 'blind', 'confuse', 'halluc', 'bleed', 'burn', 'slow', 'rad', 'weak'].forEach(g.cure); };
  function tickStatus(e, dt) {
    var k, ch = false, st = e.st;
    for (k in st) { st[k].t -= dt; if (st[k].t <= 0) { delete st[k]; ch = true; if (e.isHero && k === 'sick') { g.die('Died of sickness'); return; } } }
    if (st.poison || st.burn || st.bleed || st.rad) {
      e.dot = (e.dot || 0) + dt;
      if (e.dot >= 1) { e.dot = 0; var v = (st.poison ? st.poison.v : 0) + (st.burn ? st.burn.v : 0) + (st.bleed ? st.bleed.v : 0) + (st.rad ? st.rad.v : 0); if (e.isHero) g.hurt(v, st.burn ? 'Burned to death' : st.bleed ? 'Bled out' : 'Died of poison', 'dot'); else if (e.ally) { e.hp -= v; if (e.hp <= 0) g.allyDown(e); } else g.hit(e, v, 'dot', { dot: 1 }); }
    }
    if (ch && e.isHero) g.recalc();
  }

  // ------------------------------------------------------------------ actions: everything costs time
  g.act = function (name, dur, fn, at) { var p = g.p; if (p.act || g.run.over) return false; p.act = { n: name, t: 0, T: Math.max(0.05, dur * (p.st.haste ? 0.7 : 1) * (p.st.slow ? 1.4 : 1)), fn: fn, at: at === undefined ? 1 : at, done: false }; p.path = null; return true; };

  D.AMMO_KEEP = 0.5; D.QUIVER = [24, 30];
  // v0.13.4: a floor yields about half of what it did, from every source. What arrives after you (out of the dark, out of a lair) carries less the longer you have been on the floor:
  // half as much for every four minutes, down to a twentieth. What was there when you came keeps its (halved) odds.
  D.LOOT = { cut: 0.5, lateHalf: 240, lateMin: 0.05, chest: [1, 0.4] };
  g.lateMul = function (e) { return e && e.lateT > 0 ? Math.max(D.LOOT.lateMin, Math.pow(0.5, e.lateT / D.LOOT.lateHalf)) : 1; };
  g.dropMul = function (e) { return D.LOOT.cut * g.lateMul(e); };
  D.CROWD = [1.5, 1.25, 0.8];   // a bow with an enemy this close: the shot takes this much longer and does this share of its harm. Being rushed is an archer's bad day.
  D.HIT_BASE = 0.80;   // the chance a blow lands on a wary foe before skill and armour (was 0.74)
  D.ROD_WEAPON = { dmg: [2, 4], dt: 'blunt', reach: 1.7, t: 0.45, n: 'fishing rod', rod: true };   // a fishing rod is a poor weapon, but a long one, and better than a fist
  g.weaponDef = function () { var w = g.p.eq.weapon, d = w ? D.ITEMS[w.k] : null; if (d && d.cls !== 'weapon' && (w.k === 'rod' || w.k === 'legendrod')) return D.ROD_WEAPON; if (!d || d.cls !== 'weapon') return { dmg: d ? [1, 3] : [1, 3], dt: 'blunt', reach: 1.0, t: 0.4, fist: true }; return d; };
  g.dist = function (a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); };
  g.angTo = function (a, b) { return Math.atan2(b.y - a.y, b.x - a.x); };
  g.move = function (e, dx, dy, r) { var F = g.F, m = false; r = Math.min(r || 0.3, 0.42);   /* v0.17: nothing is wider than the corridors it is meant to walk. The big ones (minotaur, giant, dragon, cube) were 1.1 tiles across and wedged in every one-tile gap */ if (dx && F.free(e.x + dx, e.y, r)) { e.x += dx; m = true; } if (dy && F.free(e.x, e.y + dy, r)) { e.y += dy; m = true; } return m; };
  function adiff(a, b) { var d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return Math.abs(d); }
  g.foesAhead = function (range, both) {
    var p = g.p, F = g.F, out = [];
    g.foes.forEach(function (e) { if (e.dead || e.tame) return; var d = g.dist(e, p) - (e.def.big ? 0.8 : 0); if (d > range) return; if (!both && d > 0.7 && adiff(g.angTo(p, e), p.ang) > 1.05) return; if (!F.los(p.x, p.y, e.x, e.y)) return; e._d = d; out.push(e); });
    out.sort(function (a, b) { return a._d - b._d; }); return out;
  };
  g.foesNear = function (r) { return g.foesAhead(r, true); };
  // Aim: you strike at what you are facing. Only if nothing stands in front of you do you turn, first to the one you last chose, then to whatever is nearest.
  // (Until v0.13.3 the hero always turned to the last thing clicked, or the nearest thing in any direction, whichever way they had been turned.)
  D.AIM_CONE = 1.0;
  g.autoAim = function (range) { var p = g.p, c = g.foesNear(range).filter(function (e) { return g.hostile(e) && g.canSee(e) && g.F.los(p.x, p.y, e.x, e.y); }), front = null, i;   /* only what you can see and reach in a straight line: a rat behind the next cell's wall used to pull every swing its way */
    for (i = 0; i < c.length; i++) if (adiff(g.angTo(p, c[i]), p.ang) <= D.AIM_CONE * (range > 4 ? 0.6 : 1)) { front = c[i]; break; }   // c is sorted nearest first
    var tg = p.tgt && !p.tgt.dead && g.dist(p.tgt, p) < range + 0.3 && g.F.los(p.x, p.y, p.tgt.x, p.tgt.y) ? p.tgt : null;
    if (tg && front && tg !== front && adiff(g.angTo(p, tg), p.ang) <= D.AIM_CONE) front = tg;   // the one you chose, if it too is in front of you
    var t = front || tg || c[0] || null; if (t) p.ang = g.angTo(p, t); return t; };
  g.attack = function () {
    var p = g.p, wd = g.weaponDef(), w = p.eq.weapon;
    if (p.st.fear) { g.log('You are too frightened to fight.'); return false; }
    if (p.act) return false;
    g.autoAim(wd.ranged ? 11 : wd.reach + 1.4);
    if (wd.ranged) {
      var ammo = g.findItem(wd.ranged); if (!ammo) { if (!(g.run.time - (p.noAmmoT === undefined ? -99 : p.noAmmoT) < 20)) { p.noAmmoT = g.run.time; g.log('No ' + D.ITEMS[wd.ranged].n + 's left! You swing the ' + wd.n + ' like a club.', '#ff9060'); }   /* v0.40: said once in a while, not at every swing */ wd = { dmg: [1, 4], dt: 'blunt', reach: 1.1, t: 0.5 }; w = null; }
      else { var crowd = g.foesNear(D.CROWD[0]).some(function (e) { return g.hostile(e) && e.aware >= 2; }); if (crowd && !(g.run.crowdT > g.run.time - 6)) { g.run.crowdT = g.run.time; g.text(p, 'crowded', '#ffb090'); }
      return g.act('attack', wd.t * (crowd ? D.CROWD[1] : 1) / (p.d.aspd * (1 + g.skill('r_aspd') * 0.06)), function () {
        g.take(ammo); A.sfx('shoot'); g.noise(4); g.train('r_aspd', 1); g.train('arrowspeed', 1);
        var dmg = (g.rng.int(wd.dmg[0], wd.dmg[1]) + (w.ench || 0) + (g.attr('acu') - 5) * 0.6 + p.lvl * 0.3) * (crowd ? D.CROWD[2] : 1), sp = wd.fast ? 30 : 15 + g.skill('arrowspeed') * 1.5, a = p.ang + (g.rng() - 0.5) * g.attrNeg('shaky') * 0.2;
        g.projs.push({ x: p.x + Math.cos(a) * 0.5, y: p.y + Math.sin(a) * 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: dmg * (1 + g.skill('arrowspeed') * 0.03), dt: 'pierce', side: 'p', life: 1.2, col: '#e8d8a0', pen: Math.floor(g.skill('penetration') / 3), ranged: 1, ammo: wd.ranged });
      }, 0.6); }
    }
    return g.act('attack', wd.t / (p.d.aspd * (1 + g.skill('m_aspd') * 0.06)), function () {
      var reach = wd.reach + g.skill('reach') * 0.08 + (p.mount ? 0.3 : 0), ts = g.foesAhead(reach + 0.3), extra = Math.floor(g.skill('cleave') / 3) + (wd.dt === 'slash' ? 1 : 0) + (wd.cleave || 0), i;
      A.sfx('swing'); g.noise(5); g.train('m_aspd', 0.6); g.train('critchance', 0.5); g.exercise('str', 0.05);
      g.fx.push({ k: 'slash', x: p.x, y: p.y, a: p.ang, r: reach, t: 0.16, T: 0.16 });
      if (!ts.length) { g.smash(reach); return; }
      for (i = 0; i < ts.length && i <= extra; i++) { g.strike(ts[i], wd, w, i === 0 ? 1 : 0.45 + g.skill('cleave') * 0.04, reach); if (i > 0) g.train('cleave', 4); }
    }, 0.55);
  };

  g.strike = function (e, wd, w, mul, reach) {
    var p = g.p, unaware = e.aware < 2 || e.st.sleep, a = p.d.a, hitC = unaware ? 1 : clamp(D.HIT_BASE + (a.acu - 5) * 0.02 + p.lvl * 0.004 - e.def.ac * 0.015 - (p.st.blind ? 0.35 : 0) - (p.d.cupMiss || 0), 0.3, 0.98);
    if (g.rng() > hitC) { g.text(e, 'miss', '#a0a0a0'); return; }
    var dmg = g.rng.int(wd.dmg[0], wd.dmg[1]) + (w ? w.ench || 0 : 0) + ((wd.finesse ? Math.max(a.str, a.acu) : a.str) - 5) * 0.6 * (p.neg.age < 20 ? 0.9 : 1) + p.lvl * 0.35 + (p.whet ? 2 : 0), o = { crit: false }, sk = wd.dt === 'blunt' ? 'bonecrack' : wd.dt === 'pierce' ? 'stabbing' : 'cleave';
    dmg *= 1 + g.skill(sk) * (sk === 'cleave' ? 0.03 : 0.06); if (sk !== 'cleave') g.train(sk, 2);
    var cc = p.d.crit + (g.flag('beasthate') && /beast/.test(e.def.tags) ? 0.1 : 0);
    if (g.rng() < cc) { dmg *= p.d.critMul; o.crit = true; g.train('massivecrit', 5); g.train('critchance', 2); }
    if (unaware) { dmg *= 2 + (wd.sneak || 0) + g.skill('stalking') * 0.35 + (g.flag('assassin') ? 0.75 : 0); g.train('stalking', 12); g.text(e, 'BACKSTAB', '#c0a0ff', true); }
    o.melee = 1; o.pierce = g.skill('m_pierce') * 0.08; if (e.def.ac > 2) g.train('m_pierce', 1.5);
    if (g.dist(e, p) > reach * 0.75) g.train('reach', 2);
    if (wd.dt === 'blunt' && g.rng() < (wd.stagger || 0.04) + g.skill('bonecrack') * 0.03) o.stun = 1.2;
    if (wd.bane && e.def.tags.indexOf(wd.bane) >= 0) dmg *= 1.3;
    if (wd.dt === 'pierce' && g.rng() < 0.05 + g.skill('stabbing') * 0.04) o.bleed = 2 + g.skill('stabbing') * 0.6;
    if (wd.elem === 'shock' && g.rng() < 0.2) o.stun = 1; if (wd.elem === 'fire') o.burn = 3;
    var dealt = g.hit(e, dmg * mul, wd.dt, o);
    if (!dealt || e.dead) return;
    if (p.imbue && p.fp >= 1) { // Acuity Skills: the weapon carries your will
      var lv = g.skill(p.imbue), el = { burning: 'fire', frozen: 'frost', shocking: 'shock', toxic: 'poison' }[p.imbue]; p.fp -= 1; g.train(p.imbue, 3);
      g.hit(e, 2 + lv * 1.3 + a.acu * 0.2, el, { quiet: 0, burn: el === 'fire' ? 3 : 0, slow: el === 'frost' ? 4 : 0, stun: el === 'shock' && g.rng() < 0.08 + lv * 0.02 ? 1 : 0, poison: el === 'poison' ? 2 + lv * 0.5 : 0 });
    }
    if (w && w.poisoned && !e.dead) { w.poisoned--; g.status(e, 'poison', 6 + g.skill('poisoning'), 3 + g.skill('poisoning') * 1.2 + g.area.tier * 0.3); g.train('poisoning', 5); if (!w.poisoned) g.log('The venom on your weapon is spent.'); }
    if (g.flag('polonium') && !e.dead) g.status(e, 'rad', 6, 1.5 + g.area.tier * 0.2);
  };
  g.burst = function (x, y, col, n) { for (var i = 0; i < (n || 8); i++) { var a = Math.random() * 6.2832, s = Math.random() * 2.4; g.parts.push({ x: x, y: y, z: 0.4 + Math.random() * 0.9, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 1 + Math.random() * 3.5, c: col, t: 0.5 + Math.random() * 0.5 }); } if (g.parts.length > 400) g.parts.splice(0, g.parts.length - 400); if (col === '#a01818' && g.F) { var st = g.F.stains = g.F.stains || []; st.push({ x: x, y: y, r: 0.35 + (n || 8) * 0.035, v: Math.random() }); if (st.length > 160) st.shift(); } };
  g.burstAt = function (x, y, r, dmg, dt) { g.foes.forEach(function (e) { if (!e.dead && !e.tame && Math.hypot(e.x - x, e.y - y) <= r + 0.4) g.hit(e, dmg, dt, { magic: 1, burn: dt === 'fire' ? 4 : 0 }); }); g.fx.push({ k: 'boom', x: x, y: y, r: r, c: dt === 'fire' ? '#ff7020' : '#c8a080', t: 0.35, T: 0.35 }); g.burst(x, y, dt === 'fire' ? '#ff9030' : '#a09080', 14); g.noise(12); };
  g.smash = function (reach) { // swinging at scenery: break crates and barrels
    var p = g.p, F = g.F, i;
    for (i = 0; i < F.props.length; i++) { var pr = F.props[i]; if (!pr.breakable || pr.broken || g.dist(pr, p) > reach + 0.7 || adiff(g.angTo(p, pr), p.ang) > 1.1) continue; pr.broken = true; F.block[Math.floor(pr.y) * F.n + Math.floor(pr.x)] = 0; g.burst(pr.x, pr.y, '#a07840', 10); A.sfx('hit'); g.noise(7); if (pr.loot) { if (g.rng() < D.LOOT.cut) g.dropAt(g.randItem(), pr.x, pr.y); } else if (g.rng() < 0.2) F.gold.push({ x: pr.x, y: pr.y, v: g.rng.int(2, 8 + F.tier * 2) }); return; }
  };

  // damage to a foe. Returns damage dealt.
  g.hit = function (e, dmg, dt, o) {
    if (!e || e.dead) return 0; o = o || {};
    var w = D.WEATHER[g.weather()], p = g.p, ac = e.def.ac * (1 - (o.pierce || 0));
    if (e.def.tags.indexOf('phantom') >= 0) { e.dead = true; g.burst(e.x, e.y, '#c8c8e0', 8); g.log('Your blow passes through nothing. It was never there.', '#c090ff'); return 0; }
    if (dt === 'fire' && w.wet) dmg *= 0.75; if (dt === 'shock' && (w.wet || g.F.inWater(e.x, e.y))) dmg *= 1.3; if (dt === 'frost' && w.cold) dmg *= 1.2; if (w.rad && o.magic) dmg *= 1.2;
    if ((dt === 'fire' && /plant|undead/.test(e.def.tags)) || (dt === 'holy' && /undead|demon/.test(e.def.tags)) || (dt === 'blunt' && e.def.P.skull)) dmg *= 1.6;
    if (dt === 'poison' && /undead|construct/.test(e.def.tags)) dmg *= 0.2;
    if (dt !== 'dot' && dt !== 'holy' && !o.magic) dmg = Math.max(1, dmg - ac * 0.5);
    dmg = Math.max(1, Math.round(dmg));
    e.hp -= dmg; e.flashT = 0.15; if (e.st.sleep) delete e.st.sleep;
    if (!o.dot && e.aware < 2) { e.aware = 2; g.notice(e, true); e.beat = 0; g.alarm(e, 6); }   /* v0.58: what has just been struck does not stand and take a breath about it */
    if (e.def.tags.indexOf('neutral') >= 0 && !o.dot) g.area.angry = g.area.angry || {}, g.area.angry[e.id] = true;
    g.text(e, dmg, o.crit ? '#ffe040' : dt === 'dot' ? '#90d050' : '#ffffff', o.crit);
    if (!o.dot) A.sfx('hit');
    if (o.stun) g.status(e, 'stun', e.def.boss ? o.stun * 0.4 : o.stun); if (o.slow) g.status(e, 'slow', o.slow); if (o.burn) g.status(e, 'burn', o.burn, 1 + dmg * 0.12);
    if (o.bleed) g.status(e, 'bleed', 6, o.bleed); if (o.poison) g.status(e, 'poison', 6, o.poison);
    if (e.hp <= 0) g.kill(e);
    return dmg;
  };
  g.kill = function (e) {
    var p = g.p, rng = g.rng, tier = g.area.tier, def = e.def;
    e.dead = true; g.burst(e.x, e.y, COY.settings.gore && !/construct|undead|ooze/.test(def.tags) ? '#a01818' : '#c0c0c8', def.boss ? 26 : 9);
    if (!/phantom|ooze/.test(def.tags) && e.id !== 'ghost' && def.rig !== 'blob') { var cs = g.F.corpses = g.F.corpses || []; cs.push({ x: e.x, y: e.y, model: e.model, dir: ((Math.round((e.ang + 0.7854) / 0.7854) % 8) + 8) % 8 }); if (cs.length > 40) cs.shift(); }
    if (e.tame) return;
    g.run.kills++; g.gainXp(Math.round((4 + def.lv * 3) * (def.boss ? 6 : 1)));
    if (g.flag('soulstealer')) p.fp = Math.min(p.d.maxFp, p.fp + 3);
    var lk = g.attr('lck') + p.luckV;
    if (def.boss) {
      g.shake(10); A.sfx('boom'); g.area.gold.push({ x: e.x, y: e.y, v: Math.round((60 + rng.int(0, 60)) * (1 + tier * 0.15)) });
      g.dropAt(g.randItem(rng.pick(['weapon', 'armor', 'ring', 'wand']), 4), e.x, e.y + 0.8); g.dropAt(g.randItem('potion'), e.x, e.y - 0.8);
      g.log(def.n.charAt(0).toUpperCase() + def.n.slice(1) + ' is slain!', '#ffd060');
      if (e.id === 'imperator') g.log('The throne stands empty. Sit, if you would be king.', '#ffd060');
      g.F.portals.forEach(function (o) { if (o.lock === 'boss') { o.open = true; g.log('The way beyond is unbarred.', '#ffd060'); A.sfx('gate'); } });
    } else {
      var dm = g.dropMul(e), late = g.lateMul(e);
      if (/human|goblin|dwarf/.test(def.tags) && rng() < 0.45 * late) g.area.gold.push({ x: e.x, y: e.y, v: Math.max(1, Math.round(rng.int(1, 6) * (1 + tier * 0.25) * (g.flag('racketeer') ? 1.3 : 1))) });
      if (rng() < (0.09 + lk * 0.004) * dm) g.dropAt(g.randItem(), e.x, e.y);
      if (/beast/.test(def.tags) && !def.P.eyes && rng() < 0.3 * dm && def.rig === 'quad') g.dropAt(g.mkItem('meat'), e.x, e.y);
      if (def.ammo && rng() < 0.5 * dm) g.dropAt(g.mkItem(def.ammo), e.x, e.y);
    }
    var drop = e.carries || (def.drop && (def.boss || rng() < 0.3) ? def.drop : null);
    if (drop) g.dropAt(g.mkItem(drop), e.x, e.y);
  };

  // damage to the hero
  g.hurt = function (dmg, src, dt) {
    var p = g.p, n = p.neg; if (g.god || g.run.over) return 0;
    if (dt !== 'dot' && dt !== 'self') {
      if (p.mount && g.rng() < 0.45) { p.mount.hp -= dmg; g.text(p, Math.round(dmg), '#ffb060'); if (p.mount.hp <= 0) { g.allyDown(p.mount); } return 0; }
      if (g.rng() < 0.04 + g.attr('spd') * 0.008 + g.attr('lck') * 0.004) { g.text(p, 'dodge', '#a0d0ff'); g.exercise('spd', 0.4); return 0; }
      dmg *= 12 / (12 + Math.max(0, p.d.ac));
      if (dt === 'blunt') dmg *= 1 + n.bones * 0.12; if (dt === 'fire' && g.flag('witch')) dmg *= 1.25; if (dt === 'fire' && g.wearing('r_fire')) dmg *= 0.4; if ((dt === 'frost') && g.wearing('r_cold')) dmg *= 0.4;
      if (dt === 'magic' || dt === 'fire' || dt === 'frost' || dt === 'shock') { if (g.rng() < p.d.resist) { g.text(p, 'resist', '#a0d0ff'); return 0; } }
      if (src && src.def && /construct/.test(src.def.tags) && g.flag('saboteur')) dmg *= 0.75;
      if (src && src.def && /beast/.test(src.def.tags) && g.flag('beasthate')) dmg *= 1.2;
      g.exercise('end', 0.15);
    }
    dmg = Math.max(dt === 'dot' ? 0.2 : 1, dmg); if (g.wardTake) { dmg = g.wardTake(dmg, dt, src); if (dmg <= 0) return 0; }   /* v0.28: an aegis takes the blow first */ p.hp -= dmg; if (dt !== 'dot') { p.flashT = 0.2; g.shake(Math.min(8, 2 + dmg / 4)); A.sfx('hurt'); p.hurtT = 0.2; if (p.st.sleep && g.rng() < 0.5) delete p.st.sleep; }
    g.text(p, Math.max(1, Math.round(dmg)), dt === 'dot' ? '#c0d050' : '#ff5040');
    if (p.hp <= 0) {
      var la = g.wearing('a_life');
      if (la) { g.take(la); p.hp = p.d.maxHp; g.cureAll(); g.log('You die... but your amulet shatters, and you do not.', '#ffd060'); g.learn(la); g.flash = 0.4; return dmg; }
      g.die(src && src.def ? 'Killed by ' + (src.def.boss || /^the /.test(src.def.n) ? '' : 'a ') + (src.n && !src.def.boss ? src.n : src.def.n) : (src || 'Died'));
    }
    return dmg;
  };
  g.hurtSelf = function (n, cause) { g.hurt(n, 'Killed by ' + cause, 'self'); };
  g.die = function (cause) {
    var run = g.run, p = g.p; if (run.over) return;
    p.hp = 0; run.over = true; run.cause = String(cause || '').replace(/\b([Aa]) (?=[AEIOaeio])(?!one\b|once\b)/g, '$1n ');   /* v0.17: "Killed by an orc", not "a orc" */ g.deathT = 2.2; g.finish(); A.sfx('die'); g.shake(12); g.burst(p.x, p.y, '#a01818', 26); p.path = null; p.act = null;
  };
  g.finish = function () {
    var run = g.run, p = g.p; if (run.recorded) return; run.recorded = true;
    COY.addRecord({ name: run.name, crime: g.leaf.cat.n, sub: g.leaf.n, know: g.school.n, lvl: p.lvl, areaId: g.F.area, floorId: g.F.id, depth: g.depth(), floors: run.floorsSeen || 1, stageName: g.area.def.n, cause: run.won ? (run.ledger ? 'Read THE CRIMES OF YORE, said the Name, and left every door open behind' : 'Reached free land in living flesh') : run.cause,
      seed: run.seed, time: Math.round(run.time), kills: run.kills, won: run.won, ach: run.ach, diff: run.diff, date: new Date().toISOString().slice(0, 10) });
  };

  // ------------------------------------------------------------------ foes
  g.spawnFoe = function (id, x, y, o) {
    var def = D.FOES[id]; if (g.run.genocided[id]) return { dead: true, st: {}, def: def, x: x, y: y };
    var F = g.F, df = g.run.diff, hp = Math.round(def.hp * DIFF_HP[df]), t = 0, r = def.big ? 0.55 : 0.32;
    while (!F.free(x, y, r) && t < 40) { t++; x += (g.rng() - 0.5) * (1 + t * 0.15); y += (g.rng() - 0.5) * (1 + t * 0.15); x = clamp(x, 1.5, F.n - 1.5); y = clamp(y, 1.5, F.n - 1.5); }
    var e = { id: id, def: def, n: def.n, x: x, y: y, r: r, ang: g.rng() * 6.2832, hp: hp, maxHp: hp, st: {}, cd: g.rng() * 1.5, wind: 0, aware: 0, home: { x: x, y: y }, anim: g.rng(), act: 'idle', actT: 0, flashT: 0,
      model: R3.foeModel(id), wt: g.rng() * 3, wx: x, wy: y, dmgMul: DIFF_DMG[df], slam: 6, lost: 0 };
    if (o) for (var k in o) if (o[k] !== undefined) e[k] = o[k];
    if (e.asleep) e.st.sleep = { t: 1e6, v: 1 };
    g.foes.push(e); return e;
  };
  g.noise = function (r) { // sound carries, and is muffled by stone
    var p = g.p, F = g.F; r *= p.d.noise * (p.sneak ? 0.5 : 1);
    g.foes.forEach(function (e) { if (e.dead || e.tame || e.aware >= 2) return; var d = g.dist(e, p); if (d > r) return; if (d > r * 0.5 && !F.los(e.x, e.y, p.x, p.y)) return; if (e.st.sleep) { if (d < r * 0.5 && g.rng() < 0.5) delete e.st.sleep; } else e.aware = Math.max(e.aware, d < r * 0.6 ? 2 : 1); e.heard = { x: p.x, y: p.y }; if (e.aware >= 2) g.notice(e); });
  };
  g.alarm = function (e, r) { g.foes.forEach(function (o) { if (!o.dead && !o.tame && o !== e && o.aware < 2 && g.dist(o, e) < r && !o.st.sleep) { o.aware = 2; g.notice(o, true); } }); };
  g.notice = function (e, quiet) { // every creature announces itself with its own cry
    if (!g.hostile(e)) return; var now = g.run ? g.run.time * 1000 : 0; if (g.cryAt > now) g.cryAt = 0;   /* v0.32: by the game's own clock, not the wall's: the same sentence plays the same however fast the machine is */
    if (!e.cried && (!g.cryAt || now - g.cryAt > (quiet ? 500 : 180))) { e.cried = true; g.cryAt = now; var s = COY.w2s ? (e.x - e.y - g.p.x + g.p.y) / 14 : 0; A.cry(e.id, s, clamp(1.3 - g.dist(e, g.p) / 14, 0.25, 1)); g.cries = (g.cries || 0) + 1; g.lastCry = e.id; }
    if (!quiet) g.text(e, '!', '#ff5030', true);
  };
  g.hostile = function (e) {
    if (e.tame || e.bribed || g.ghost) return false;
    var t = e.def.tags; if (t.indexOf('neutral') >= 0 && !(g.area.angry && g.area.angry[e.id])) return false;
    if (g.area.truce && t.indexOf(g.area.truce) >= 0 && !(g.area.angry && g.area.angry[e.id])) return false;
    return true;
  };
  g.noticeR = function (e) { return sightOf(e); };
  function sightOf(e) { // how far this foe can notice the hero right now
    var p = g.p, d = p.d, t = e.def.tags, dark = g.darkAt ? g.darkAt(p.x, p.y) : g.darkness(), r = e.def.sight || 9;   /* v0.60: some see further (src/roster.js: the far casters) */   /* v0.46: the dark where you stand, which a wall torch beside you takes most of away */
    r *= 1 - dark * 0.55 * (d.light > 0 ? 0 : 1); if (d.light > 0 && dark > 0.3) r *= 1.15;
    r *= 1 - d.stealth * (0.5 + dark * 0.5); if (p.sneak) { r *= 0.55; } if (p.st.invis && !e.def.boss) r *= 0.25;
    if (g.flag('overlooked')) r *= 0.7; if (t.indexOf('guard') >= 0) { if (g.flag('hated')) r *= 1.3; if (p.neg.gender === 0) r *= 1.15; }
    if (/beast/.test(t)) { if (g.flag('beasthate')) r *= 1.5; var w = g.run.clim.wind; if (g.area.def.out && (e.x - p.x) * Math.cos(w.a) + (e.y - p.y) * Math.sin(w.a) > 0) r *= 1 + w.gust * 0.6; }   // your scent on the wind
    if (g.wearing('r_aggr')) r *= 1.8; if (p.neg.imbued && /undead|demon/.test(t)) r *= 1 + p.neg.imbued * 0.15;
    if (g.airs) r *= g.airs.seen(e);   /* v0.21: the weather hides you, or carries you to them */
    if (e.st.blind) r *= 0.15;         /* v0.25: blinded, it finds you by touch and by sound */
    return r;
  }
  function stepTo(e, tx, ty, sp) { var dx = tx - e.x, dy = ty - e.y, l = Math.sqrt(dx * dx + dy * dy); if (l < 0.05) return false; e.ang = Math.atan2(dy, dx); var m = Math.min(sp, l) / l; return g.move(e, dx * m, dy * m, e.r); }
  function stepDir(e, v, sp) { e.ang = Math.atan2(v.y, v.x); var x0 = e.x, y0 = e.y, m = g.move(e, v.x * sp, v.y * sp, e.r), F = g.F, r = Math.min(e.r || 0.3, 0.42), c, d;
    /* v0.17: caught on a corner. One axis is blocked because the body overlaps the next tile over (a column, a bed, a rock): slide toward the middle of the tile it stands in until it clears, instead of pressing on the corner for ever */
    var sx = v.x > 0 ? 1 : -1, sy = v.y > 0 ? 1 : -1, tx = Math.floor(e.x), ty = Math.floor(e.y), wallX = Math.abs(v.x) > 0.3 && e.x === x0, wallY = Math.abs(v.y) > 0.3 && e.y === y0;
    if (wallY && !F.solid(tx, Math.floor(e.y + sy * (r + sp + 0.02)))) { c = tx + 0.5; d = c - e.x; if (Math.abs(d) > 0.02) { d = Math.max(-sp, Math.min(sp, d)); if (F.free(e.x + d, e.y, r)) { e.x += d; m = true; } } wallY = false; }
    if (wallX && !F.solid(Math.floor(e.x + sx * (r + sp + 0.02)), ty)) { c = ty + 0.5; d = c - e.y; if (Math.abs(d) > 0.02) { d = Math.max(-sp, Math.min(sp, d)); if (F.free(e.x, e.y + d, r)) { e.y += d; m = true; } } wallX = false; }
    /* straight into the face of a wall or a cabinet: creeping along it at a fraction of a step is not walking. Take the way the floor's path field says instead. */
    if ((wallX || wallY) && !e._desc) { var v2 = F.descend(F.field, e.x, e.y); if (v2 && (v2.x * v.x + v2.y * v.y) < 0.98) { e._desc = 1; e.x = x0; e.y = y0; m = stepDir(e, v2, sp); e._desc = 0; } }
    return m; }
  g.updateFoes = function (dt) {
    var p = g.p, F = g.F, i, j, fs = g.foes, pt = Math.floor(p.y) * F.n + Math.floor(p.x);
    g.fieldT = (g.fieldT || 0) - dt; if (g.fieldT <= 0 || g.fieldAt !== pt || g.fieldF !== F) { F.bfs(p.x, p.y, F.field, 36); g.fieldT = 0.4; g.fieldAt = pt; g.fieldF = F; }
    for (i = 0; i < fs.length; i++) {
      var e = fs[i]; if (e.dead) continue;
      var dx = p.x - e.x, dy = p.y - e.y, ad = Math.sqrt(dx * dx + dy * dy);
      if (ad > 34 && e.aware < 2) continue;                                                       // dormant
      if (e.flashT > 0) e.flashT -= dt; if (e.cd > 0) e.cd -= dt; tickStatus(e, dt); if (e.dead) continue;
      if (e.tame) continue;
      if (e.def.ab === 'regen' && !e.st.burn && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.03 * dt);
      if (e.st.sleep || e.st.stun || e.st.held) { e.act = 'idle'; e.wind = 0; continue; }   /* v0.30: a blow is broken off by whatever stops the arm: it does not hang in the air until the arm is free */
      var def = e.def, sp = def.spd * (e.st.slow ? 0.5 : 1) * (e.st.haste ? 1.4 : 1) * dt,   /* v0.25: a creature splashed with speed */ moved = false, los = ad < 16 && F.los(e.x, e.y, p.x, p.y);
      if (!g.hostile(e)) { e.aware = 0; e.act = 'idle'; e.wind = 0; continue; }
      if (e.aware < 2) {
        if (los) { var sr = sightOf(e), facing = Math.cos(Math.atan2(dy, dx) - e.ang) > 0.1; if (ad < sr * (facing ? 1 : 0.45)) { e.aware += dt * (ad < sr * 0.4 ? 4 : 1.6); if (e.aware >= 2) { e.aware = 2; g.notice(e); g.alarm(e, 5); if (def.ab === 'alarm') { g.noise(def.alarmR || 30); g.log(def.alarmSay || 'The ' + def.n + ' bellows an alarm!', '#ff9060'); }   /* v0.57: not every alarm is a bellow, or carries as far (src/roster.js) */ } else if (!p.sneak) g.train('silence', dt * 0.5); } else if (ad < sr * 1.8 && ad > 1) { g.train('skulking', dt * (p.sneak ? 0.8 : 0.3)); if (p.sneak) g.train('silence', dt * 0.5); } }
        if (e.aware < 2) { // idle: wander, or go and look at a noise
          e.wt -= dt; var inv = e.heard && e.aware >= 1;
          if (e.wt <= 0) { e.wt = 2 + g.rng() * 5; e.wx = e.home.x + (g.rng() - 0.5) * 7; e.wy = e.home.y + (g.rng() - 0.5) * 7; if (inv && g.rng() < 0.3) { e.aware = 0; e.heard = null; inv = false; } }
          moved = stepTo(e, inv ? e.heard.x : e.wx, inv ? e.heard.y : e.wy, sp * 0.4); if (!moved) e.wt = Math.min(e.wt, 0.6);
          e.act = moved ? 'walk' : 'idle'; if (moved) e.anim += dt * 1.2; continue;
        }
      }
      var T = p; if (g.allies.length) { e.tgT = (e.tgT || 0) - dt; if (e.tgT <= 0 || (e.tgtA && (e.tgtA.dead || g.allies.indexOf(e.tgtA) < 0))) { e.tgT = D.AGGRO[2]; e.tgtA = g.foeTarget(e, ad, los); } if (e.tgtA) { T = e.tgtA; dx = T.x - e.x; dy = T.y - e.y; ad = Math.sqrt(dx * dx + dy * dy) || 0.01; los = ad < 16 && F.los(e.x, e.y, T.x, T.y); } } else e.tgtA = null;   /* v0.13.5: it goes for whoever is nearest of you and yours, not always for you */
      g.seenFoe = true; if (g.rng() < dt * 0.8) g.alarm(e, 3.5);                                   // the alert rouse those beside them
      if (e.st.fear) { e.wind = 0; var fx0 = e.x, fy0 = e.y, fsp = sp * 1.2; moved = stepTo(e, e.x - dx, e.y - dy, fsp);
        /* v0.59: what runs does not run on the spot into a corner. If the way straight from you is shut it goes along the wall, whichever way takes it further off; and if there is no way at all, and you are on it, it stops running and fights (D.BAY) */
        if (Math.hypot(e.x - fx0, e.y - fy0) < fsp * 0.3) { var sl = e.slide || (g.F.free(e.x - dy / ad * 0.7, e.y + dx / ad * 0.7, 0.3) ? 1 : -1), tries = 0; for (; tries < 2; tries++) { var sx1 = e.x, sy1 = e.y; stepDir(e, { x: -dy / ad * sl, y: dx / ad * sl }, fsp); if (Math.hypot(e.x - T.x, e.y - T.y) < ad - 0.02) { e.x = sx1; e.y = sy1; }   /* a step that brings it nearer you is no way out */ if (Math.hypot(e.x - fx0, e.y - fy0) >= fsp * 0.3) break; sl = -sl; } e.slide = sl; moved = Math.hypot(e.x - fx0, e.y - fy0) >= fsp * 0.3; } else e.slide = 0;
        /* has it got anywhere? Looked at over a moment, not a step: one that only shuffles is cornered */
        var bw = e.bayW || (e.bayW = { t: 0, d: ad }), nowD = Math.hypot(e.x - T.x, e.y - T.y); bw.t += dt; if (bw.t >= D.BAY.after) { if (nowD - bw.d < D.BAY.gain && nowD < D.BAY.near && !def.boss) { delete e.st.fear; e.fled = 3; e.bayW = null; e.slide = 0; e.atBay = 1; e.cd = Math.min(e.cd || 0, 0.3); g.text(e, 'at bay', '#ffb060'); if (g.canSee(e) && !g.area.saidBay) { g.area.saidBay = 1; g.log('Cornered, the ' + (e.n || def.n) + ' turns on you.', '#ffb060'); } continue; } bw.t = 0; bw.d = nowD; }
        e.act = 'walk'; e.anim += dt * 2; if (e.thief && (e.st.fear.t < 1 || ad > 14)) { e.dead = true; g.log('The ' + def.n + ' gets away with your gold.', '#ff9060'); } continue; }
      if (e.beat > 0) { e.beat -= dt; if (ad > (def.reach || 1.15) + (def.big ? 0.9 : 0) + 0.6) { e.ang = Math.atan2(dy, dx); e.act = 'idle'; continue; } e.beat = 0; }   /* v0.58: the breath between seeing you and coming for you (src/pace.js). Not if you are already within reach */
      if (e.wind > 0) { e.wind -= dt; e.act = 'attack'; e.actT = 1 - e.wind / e.windT; e.ang = Math.atan2(dy, dx); if (e.wind <= 0) { g.foeStrike(e); e.cd = ((def.ai === 'ranged' || def.ai === 'caster') && !e.close ? (def.every || 2.0) : 1.1) * (e.st.slow ? 1.5 : 1); } continue; }
      var reach = (def.reach || 1.15) + (def.big ? 0.9 : 0), shooter = def.ai === 'ranged' || def.ai === 'caster', CQ = D.CLOSE;
      /* v0.59: one that fights from a distance does not back away for ever. It gives ground once, for a moment; then it stands and looses; and if you stay on it, or it has nowhere left to go, it takes to close quarters and fights you there until you are well away from it (D.CLOSE) */
      if (shooter && !def.boss) { if (e.close) { if (ad > CQ.out || !los) { e.closeT = (e.closeT || 0) + dt; if (e.closeT > CQ.back) { e.close = 0; e.closeT = 0; e.pressT = 0; e.kiteT = 0; e.holdT = 0; } } else e.closeT = 0; }
        else { e.pressT = los && ad < CQ.near ? (e.pressT || 0) + dt : Math.max(0, (e.pressT || 0) - dt * 0.5); if (e.holdT > 0) e.holdT -= dt; if (e.pressT > CQ.after || e.pinT > CQ.pin) { e.close = 1; e.closeT = 0; e.pinT = 0; e.cd = Math.min(e.cd || 0, 0.35); g.text(e, def.rig === 'human' ? 'draws steel' : 'closes', '#ffb060'); } } }
      var ranged = shooter && !e.close, want = ranged ? (def.far ? def.far * 0.62 : 6) : reach * 0.8;
      if (T === p && p.st.invis && !def.boss && ad > 2) { e.act = 'idle'; if (g.rng() < dt) e.aware = 1; continue; }
      if (ranged && los && ad < 3 && !(e.holdT > 0)) { var kx = e.x, ky = e.y; moved = stepTo(e, e.x - dx, e.y - dy, sp); var went = Math.hypot(e.x - kx, e.y - ky); e.kiteT = (e.kiteT || 0) + dt; if (went < sp * 0.3) { e.pinT = (e.pinT || 0) + dt; moved = false; } else e.pinT = 0; if (e.kiteT > CQ.leg) { e.kiteT = 0; e.holdT = CQ.hold; } }
      else if (ranged && los && ad < 3) e.ang = Math.atan2(dy, dx);   /* standing its ground between one retreat and the next */
      else if (ad > want || !los) {
        var v = los && ad < 7 ? { x: dx / ad, y: dy / ad } : F.descend(F.field, e.x, e.y);
        if (!v && /fly/.test(def.tags) && ad < 12) v = { x: dx / ad, y: dy / ad };
        if (v) { moved = stepDir(e, v, Math.min(sp, Math.max(0.01, ad - want))); if (!moved) { var v2 = F.descend(F.field, e.x, e.y); if (v2) moved = stepDir(e, v2, sp); } e.lost = 0; }
        else { e.lost += dt; if (e.lost > 5) { e.aware = 0; e.lost = 0; e.home = { x: e.x, y: e.y }; } }
      } else e.ang = Math.atan2(dy, dx);
      for (j = 0; j < fs.length; j++) { var o = fs[j]; if (o === e || o.dead || o.st.sleep) continue; /* a sleeper does not shove */ var ox = e.x - o.x, oy = e.y - o.y, od = ox * ox + oy * oy, rr = e.r + o.r + 0.1; if (od < rr * rr && od > 0.0001) { od = Math.sqrt(od); g.move(e, ox / od * (rr - od) * 0.5, oy / od * (rr - od) * 0.5, e.r); } }
      if (e.cd <= 0 && los) { if (ranged && ad <= (def.far || 10)) { if (!g.press || g.press(e, true, T)) e.wind = e.windT = def.windUp || 0.4; } else if (!ranged && ad <= reach + 0.2) { if (!g.press || g.press(e, false, T)) e.wind = e.windT = def.boss ? 0.5 : (def.windUp || 0.36); } }   /* v0.44: a crowd waits its turn (src/press.js) */
      if (def.boss) g.bossBrain(e, dt, ad);
      e.act = moved ? 'walk' : 'idle'; if (moved) e.anim += dt * def.spd * (D.STEP || 0.45);
    }
  };
  // who a roused creature goes for: the nearest of you and your companions it can see. You count as a little nearer than you are, and it keeps to a choice for a moment.
  D.AGGRO = [0.85, 9, 0.8];
  /* v0.59. BAY: one that is running and has not put `gain` paces between you in `after` seconds, with you within `near`, turns and fights.
     CLOSE: a shooter gives ground for at most `leg` seconds, then stands for `hold`; pressed within `near` for `after` seconds, or pinned against something for `pin`, it fights hand to hand at `dmg` of its strength until you have been further than `out` (or out of sight) for `back` seconds. */
  D.BAY = { after: 0.45, near: 2.6, gain: 0.5 }; D.CLOSE = { near: 1.7, after: 0.8, pin: 0.25, leg: 0.9, hold: 2.5, out: 4.5, back: 2, dmg: 0.6 };
  g.foeTarget = function (e, adHero, losHero) { var p = g.p, F = g.F, best = null, bd = losHero ? adHero * D.AGGRO[0] : 1e9; if (e.def.boss) return null; g.allies.forEach(function (q) { if (q.dead || q === p.mount || q.life < 1e6 && q.ghostly) return; var d = g.dist(q, e); if (d < bd && d < D.AGGRO[1] && F.los(e.x, e.y, q.x, q.y)) { bd = d; best = q; } }); return best; };
  g.foeStrike = function (e) {
    var p = g.p, def = e.def, T = e.tgtA && !e.tgtA.dead ? e.tgtA : null, ad = g.dist(e, T || p), dmg = g.rng.int(def.dmg[0], def.dmg[1]) * e.dmgMul, reach = (def.reach || 1.15) + (def.big ? 0.9 : 0), a = g.angTo(e, T || p);
    var far = (def.ai === 'ranged' || def.ai === 'caster') && !e.close; if (e.close && (def.ai === 'ranged' || def.ai === 'caster')) dmg *= D.CLOSE.dmg;   /* v0.59: at close quarters an archer has a knife and a mage a staff: a blow, and a lesser one than what they loose */
    if (T && !far) { if (ad > reach + 0.5) return; T.hp -= dmg; T.flashT = 0.15; g.text(T, Math.round(dmg), '#ffb060'); A.sfx('hit'); if (T.hp <= 0) g.allyDown(T); return; }
    if (far) {
      e.casts = (e.casts || 0) + 1;
      if (def.ai === 'caster' && !def.far && e.casts % 3 === 0) { g.zones.push({ x: (T || p).x, y: (T || p).y, r: 1.8, t: 1.0, T: 1.0, dmg: dmg * 1.5, dt: 'magic', c: def.pcol || '#ff4040', src: e }); A.sfx('cast'); return; }
      var v = def.ai === 'caster' ? 8 : 11; g.projs.push({ x: e.x + Math.cos(a) * 0.6, y: e.y + Math.sin(a) * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: dmg, dt: def.ai === 'caster' ? 'magic' : 'pierce', side: 'e', life: def.far ? def.far / v + 0.35 : 1.6,   /* v0.60: a far caster's bolt lives long enough to cross the ground it is loosed over */ col: def.pcol || '#e8d8a0', glow: def.ai === 'caster', src: e, rad: def.ab === 'rad' }); A.sfx('shoot'); return;
    }
    if (ad > reach + 0.5) return;
    var al = null; g.allies.forEach(function (q) { if (!q.dead && q !== p.mount && g.dist(q, e) < 1.3 && g.dist(q, e) < ad) al = q; });   // a companion in the way takes the blow
    if (al && g.rng() < 0.6) { al.hp -= dmg; al.flashT = 0.15; g.text(al, Math.round(dmg), '#ffb060'); if (al.hp <= 0) g.allyDown(al); return; }
    var got = g.hurt(dmg, e, def.P.weapon && /club|mace|warhammer|staff/.test(def.P.weapon) ? 'blunt' : 'phys'); if (!got) return;
    switch (def.ab) {
      case 'disease': if (g.rng() < (D.SICK ? D.SICK.bite : 0.025) && !p.st.sick) { g.status(p, 'sick', 420); g.log('The bite festers. You feel a fever coming on.', '#ff5030'); } break;
      case 'bleed': if (g.rng() < 0.35) g.status(p, 'bleed', 8, 1 + g.area.tier * 0.15); break;
      case 'drain': p.fp = Math.max(0, p.fp - 3); break;
      case 'poison': if (g.rng() < 0.4) g.status(p, 'poison', 8, 1 + g.area.tier * 0.2); break;
      case 'corrode': if (g.erode) g.erode('corr', false, true); else { var b = p.eq.body; if (b && g.rng() < 0.2 && b.ench > -3) { b.ench--; g.recalc(); g.log('Your ' + g.itemName(b, true) + ' corrodes!', '#ff9060'); } } break;   // acid eats whatever it lands on, metal or not
      case 'hold': if (g.rng() < 0.4) { g.status(p, 'held', 2.2); g.log('You are held fast!', '#ff9060'); } break;
      case 'stealgold': if (p.gold > 0) { var st = Math.min(p.gold, 10 + g.rng.int(0, 20 + g.area.tier * 4)); p.gold -= st; e.thief = true; g.status(e, 'fear', 7); g.log('The ' + def.n + ' takes ' + st + ' gold and runs!', '#ff9060'); e.carries = null; e.loot = st; } break;
      case 'chill': p.cold = Math.min(1, p.cold + 0.15); g.status(p, 'slow', 3); break;
      case 'rad': g.status(p, 'rad', 8, 1); break;
    }
  };
  g.bossBrain = function (e, dt, ad) {
    var p = g.p, def = e.def, a = g.angTo(e, p);
    e.slam -= dt;
    if (e.slam <= 0 && ad < 8) { e.slam = 7; g.zones.push({ x: e.x + Math.cos(a) * Math.min(ad, 2.4), y: e.y + Math.sin(a) * Math.min(ad, 2.4), r: 3.0, t: 1.1, T: 1.1, dmg: g.rng.int(def.dmg[0], def.dmg[1]) * 1.6 * e.dmgMul, dt: 'blunt', c: '#ff5030', src: e }); }
    if (def.cast) { e.castT = (e.castT || 4) - dt; if (e.castT <= 0 && ad > 2.5) { e.castT = 4; g.projs.push({ x: e.x + Math.cos(a), y: e.y + Math.sin(a), vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, dmg: def.dmg[1] * 0.8 * e.dmgMul, dt: 'magic', side: 'e', life: 2, col: def.pcol, glow: 1, src: e }); A.sfx('cast'); } }
    if (def.ab === 'summon' && !e.added && e.hp < e.maxHp * 0.5) { e.added = true; for (var k = 0; k < 3; k++) { var s = g.spawnFoe(g.area.def.foes[0][0], e.x + Math.cos(a + 2 + k) * 2, e.y + Math.sin(a + 2 + k) * 2); s.aware = 2; } g.log(def.n.charAt(0).toUpperCase() + def.n.slice(1) + ' calls for aid!', '#ff9060'); }
  };

  // ------------------------------------------------------------------ companions (Pet system) and riding (Mount system)
  g.addPet = function (id, x, y, o) {
    var def = D.FOES[id], F = g.F, m = (1 + g.skill('charisma') * 0.05) * (g.flag('family') ? 1.25 : 1), hp = Math.round(def.hp * m), t = 0;
    while (!F.free(x, y, 0.3) && t++ < 30) { x = g.p.x + (g.rng() - 0.5) * 3; y = g.p.y + (g.rng() - 0.5) * 3; } if (!F.free(x, y, 0.3)) { x = g.p.x; y = g.p.y; }
    var a = { id: id, def: def, n: def.n, x: x, y: y, r: 0.28, ang: 0.8, hp: hp, maxHp: hp, st: {}, cd: 0, anim: 0, act: 'idle', actT: 0, flashT: 0, ally: true, tame: true, model: R3.foeModel(id), life: 1e9, dmgMul: m };
    if (o) for (var k in o) a[k] = o[k];
    g.allies.push(a); return a;
  };
  g.tame = function (f) { if (f.def.boss || /construct|undead|demon|phantom/.test(f.def.tags) || (g.flag('beasthate') && /beast/.test(f.def.tags))) { g.log('The ' + f.def.n + ' is unmoved.'); return false; } f.dead = true; var a = g.addPet(f.id, f.x, f.y); a.hp = Math.max(1, f.hp); g.log('The ' + f.def.n + ' looks at you with new devotion.', '#ffd060'); g.train('charisma', 10); return true; };
  g.allyDown = function (a) { a.dead = true; g.burst(a.x, a.y, '#a01818', 8); if (g.p.mount === a) { g.p.mount = null; g.status(g.p, 'stun', 1); g.log('Your mount falls under you!', '#ff9060'); } else if (a.life > 1e6) g.log(a.n.charAt(0).toUpperCase() + a.n.slice(1) + ' has died.', '#ff9060'); };
  g.nearestAlly = function (r, pred) { var p = g.p, best = null, bd = r; g.allies.forEach(function (a) { if (a.dead) return; var d = g.dist(a, p); if (d <= bd && (!pred || pred(a))) { bd = d; best = a; } }); return best; };
  g.toggleMount = function () {
    var p = g.p; if (p.mount) { p.mount.x = p.x; p.mount.y = p.y; p.mount = null; g.log('You dismount.'); g.relook(); return true; }
    var m = g.nearestAlly(2.2, function (a) { return a.def.mount; }); if (!m) { g.log('There is nothing here to ride.'); return false; }
    if (!m.saddled) { g.log('You need a saddle on ' + m.n + ' first.', '#ff9060'); return false; }
    return g.act('climb', 1.0, function () { p.mount = m; g.log('You mount ' + m.n + '.', '#ffd060'); });
  };
  D.FOLLOW_FAN = [0, 0.9, -0.9, 0.45, -0.45, 1.5, -1.5];   /* v0.45: where each follower walks: so many radians to either side of straight behind you */
  D.FOLLOW = [1.6, 0.7, 4.5];   // a follower stops this close; starts again this much farther; inside this range it keeps your pace
  g.updateAllies = function (dt) {
    var p = g.p, F = g.F, as = g.allies, i, hp0 = g._heroAt || { x: p.x, y: p.y, f: F };
    g.heroPace = dt > 0 && hp0.f === F ? Math.min(p.d.speed * 1.6, Math.hypot(p.x - hp0.x, p.y - hp0.y) / dt) : 0; g._heroAt = { x: p.x, y: p.y, f: F };
    var tr = g.run.trail; if (!tr || tr.f !== F.seed) tr = g.run.trail = { x: p.x, y: p.y, f: F.seed };   /* v0.46: kept with the run, so a resumed sentence trails its followers exactly as one that never stopped */ if (Math.hypot(p.x - tr.x, p.y - tr.y) > 0.6) { g.trailAng = Math.atan2(p.y - tr.y, p.x - tr.x); tr.x = p.x; tr.y = p.y; }   /* the way you have been going, which is not always the way you face */   /* how fast you are actually moving, for those who follow */
    for (i = 0; i < as.length; i++) {
      var a = as[i]; if (a.dead) continue; a.life -= dt; if (a.life <= 0) { a.dead = true; g.burst(a.x, a.y, '#c8c8b0', 8); continue; }
      if (a.flashT > 0) a.flashT -= dt; if (a.cd > 0) a.cd -= dt; tickStatus(a, dt); if (a.dead) continue;
      if (p.mount === a) { a.x = p.x; a.y = p.y; a.ang = p.ang; a.act = p.moving ? 'walk' : 'idle'; if (p.moving) a.anim += dt * 2.4; continue; }
      var def = a.def, sp = def.spd * dt, tgt = null, bd = 7, moved = false, dp = g.dist(a, p);
      /* v0.45: shoved by you: it gets out of your way, sideways if there is room and ahead of you if there is not, at its own walking pace */
      if (a.aside && a.aside.t > 0 && !(a.wind > 0)) { var As = a.aside; As.t -= dt; var sx = As.x, sy = As.y, rr = Math.min(a.r || 0.3, 0.42), L = { x: -sy, y: sx }, R = { x: sy, y: -sx };
        if (As.side === null || As.side === undefined) { var cr = sx * (a.y - p.y) - sy * (a.x - p.x), first = cr >= 0 ? L : R, other = cr >= 0 ? R : L; As.side = F.free(a.x + first.x * 0.6, a.y + first.y * 0.6, rr) ? (first === L ? 1 : -1) : F.free(a.x + other.x * 0.6, a.y + other.y * 0.6, rr) ? (other === L ? 1 : -1) : 0; }   /* the side it is already nearer, if there is room there; the other; or on ahead of you. Once chosen it keeps to it */
        var x0 = a.x, y0 = a.y; if (As.side) stepDir(a, As.side > 0 ? L : R, sp); if (Math.hypot(a.x - x0, a.y - y0) < sp * 0.3) { As.side = 0; stepDir(a, { x: sx, y: sy }, sp); }
        moved = Math.hypot(a.x - x0, a.y - y0) > sp * 0.2; a.act = moved ? 'walk' : 'idle'; if (moved) a.anim += dt * def.spd * (D.STEP || 0.45); a.follow = 0; continue; }
      /* v0.43: orders. follow (as it always was); stay (holds the spot it was left on, and fights what comes near it); heel (follows, and keeps out of fights); hunt (goes for anything hostile it can see, noticed or not, and for what you are fighting first) */
      var ord = a.waits ? 'stay' : a.order || 'follow', post = ord === 'stay' ? (a.waits || a.post || (a.post = { x: a.x, y: a.y })) : null; if (ord === 'hunt') bd = 9.5;   /* v0.59: one you vanished from waits where it was, as if told to stay (src/apart.js) */
      if (ord !== 'heel') g.foes.forEach(function (e) { if (e.dead || e.tame || (e.aware < 2 && ord !== 'hunt') || !g.hostile(e)) return; var d = g.dist(e, a); if (ord === 'hunt' && e === p.tgt) d *= 0.4; if (post && g.dist(e, post) > 6) return; if (d < bd && F.los(a.x, a.y, e.x, e.y)) { bd = d; tgt = e; } });
      if (tgt && ord === 'hunt') { bd = g.dist(tgt, a); if (tgt.aware < 2) tgt.aware = 2; }
      if (a.wind > 0) { a.wind -= dt; a.act = 'attack'; a.actT = 1 - a.wind / 0.3; if (a.wind <= 0 && a.tgt && !a.tgt.dead && g.dist(a.tgt, a) < 1.9 + (a.tgt.def.big ? 0.8 : 0)) { g.hit(a.tgt, g.rng.int(def.dmg[0], def.dmg[1]) * a.dmgMul, 'phys', { ally: 1 }); a.cd = 1.0; } continue; }
      if (tgt && (dp < 12 || post)) { var rch = 1.3 + (tgt.def.big ? 0.8 : 0); if (bd > rch) moved = stepTo(a, tgt.x, tgt.y, Math.min(sp, bd - rch + 0.1)); else { a.ang = g.angTo(a, tgt); if (a.cd <= 0) { a.wind = 0.3; a.tgt = tgt; } } }
      else if (post) { var pd = Math.hypot(post.x - a.x, post.y - a.y); if (pd > 0.45) moved = stepTo(a, post.x, post.y, Math.min(sp, pd)); }
      else if ((a.follow = dp > D.FOLLOW[0] + (i % 3) * 0.6 + D.FOLLOW[1] ? 1 : dp < D.FOLLOW[0] + (i % 3) * 0.6 ? 0 : a.follow)) { var k0 = D.FOLLOW[0] + (i % 3) * 0.6, sp2 = sp * (dp > 5 ? 1.35 : 0.95), hs = g.heroPace * dt; if (dp < D.FOLLOW[2] && hs > 0.0001) sp2 = Math.min(sp2, hs * (dp > k0 + 1.5 ? 1.12 : 1));   /* close behind you, a faster companion keeps your pace instead of catching up and stopping, over and over */
        var v = dp < 6 && F.los(a.x, a.y, p.x, p.y) ? null : F.descend(F.field, a.x, a.y), slot = null;
        if (!v) { var so = D.FOLLOW_FAN[i % D.FOLLOW_FAN.length], sa = (g.trailAng === undefined ? p.ang : g.trailAng) + Math.PI + so, qx = p.x + Math.cos(sa) * k0, qy = p.y + Math.sin(sa) * k0; if (so && F.free(qx, qy, 0.32) && F.los(p.x, p.y, qx, qy)) slot = { x: qx, y: qy }; }   /* v0.45: not all on the one line behind you: each has its own place in a fan */
        moved = v ? stepDir(a, v, sp2) : slot ? stepTo(a, slot.x, slot.y, Math.min(sp2, Math.hypot(slot.x - a.x, slot.y - a.y))) : stepTo(a, p.x, p.y, Math.min(sp2, dp - k0 + 0.15)); if (dp > 15 || (!moved && dp > 5)) { a.stuck = (a.stuck || 0) + dt; if (a.stuck > 1.5 || dp > 22) { a.x = p.x; a.y = p.y; a.stuck = 0; } } else a.stuck = 0; }
      a.act = moved ? 'walk' : 'idle'; if (moved) a.anim += dt * def.spd * (D.STEP || 0.45);
    }
    /* v0.45: two companions are never in the one place: where they overlap, each gives way half the distance */
    for (i = 0; i < as.length; i++) { var u = as[i]; if (u.dead || u === p.mount) continue; for (var j2 = i + 1; j2 < as.length; j2++) { var w = as[j2]; if (w.dead || w === p.mount) continue; var ux = u.x - w.x, uy = u.y - w.y, ud = ux * ux + uy * uy, ur = Math.min(u.r || 0.3, 0.42) + Math.min(w.r || 0.3, 0.42) + 0.06; if (ud >= ur * ur) continue;
        var dd = Math.sqrt(ud); if (dd < 1e-3) { ux = Math.cos(i * 2.4 + j2); uy = Math.sin(i * 2.4 + j2); dd = 0; } else { ux /= dd; uy /= dd; } var push = Math.min((ur - dd) * 0.5, 2.2 * (D.PACE || 1) * dt + 0.004);   /* v0.58: they are pushed apart as fast as they now walk together */ g.move(u, ux * push, uy * push, u.r); g.move(w, -ux * push, -uy * push, w.r); } }
  };

  // ------------------------------------------------------------------ projectiles and telegraphed zones
  g.updateProjs = function (dt) {
    var p = g.p, F = g.F, ps = g.projs, w = g.run.clim.wind, out = g.area.def.out, i, j;
    for (i = ps.length - 1; i >= 0; i--) {
      var b = ps[i], ox = b.x, oy = b.y; b.life -= dt; var drift = g.airs ? g.airs.drift() : (out ? 1 : 0); if (drift && b.ranged) { b.vx += Math.cos(w.a) * Math.max(w.gust, out ? 0 : 0.35) * 3 * drift * dt; b.vy += Math.sin(w.a) * Math.max(w.gust, out ? 0 : 0.35) * 3 * drift * dt; } b.x += b.vx * dt; b.y += b.vy * dt; var dead = b.life <= 0 || F.shutTo(ox, oy, b.x, b.y);   /* v0.59: nor does it fly through the point where two walls meet */
      if (!dead && b.side === 'p') {
        for (j = 0; j < g.foes.length; j++) { var e = g.foes[j]; if (e.dead || e.tame || (b.hitL && b.hitL.indexOf(e) >= 0)) continue; var sx = b.x - ox, sy = b.y - oy, sl = sx * sx + sy * sy, st = sl > 0 ? Math.max(0, Math.min(1, ((e.x - ox) * sx + (e.y - oy) * sy) / sl)) : 1, ex = e.x - (ox + sx * st), ey = e.y - (oy + sy * st), er = 0.5 + (e.def.big ? 0.5 : 0); if (ex * ex + ey * ey < er * er) {   // swept: a quick arrow must not pass through a foe between two frames
          if (b.boom) { dead = true; break; }
          var o = { pierce: b.ranged ? g.skill('r_pierce') * 0.08 : 0, burn: b.burn, slow: b.slow, magic: b.magic, shot: 1 }; if (b.ranged && e.def.ac > 2) g.train('r_pierce', 1.5);
          var un = e.aware < 2 || e.st.sleep, dm = b.dmg * (un ? 1.5 + g.skill('stalking') * 0.2 : 1); if (b.ranged && g.rng() < g.p.d.crit) { dm *= g.p.d.critMul; o.crit = true; }
          if (b.potion) { g.potionHit(e, b.potion, 0, 0, b.item); b.potion = null; b.item = null; dead = true; break; }   /* v0.25: broken is broken: it used to land whole at the creature's feet seven times in ten, after doing its work */
          g.hit(e, dm, b.dt, o); (b.hitL = b.hitL || []).push(e); if (b.ranged && b.hitL.length > 1) g.train('penetration', 6);
          if ((b.pen || 0) <= 0) { dead = true; break; } b.pen--; b.dmg *= 0.75;
        } }
      } else if (!dead && b.side === 'e') {
        var hitA = null; g.allies.forEach(function (a) { if (!a.dead && a !== p.mount && Math.abs(a.x - b.x) < 0.4 && Math.abs(a.y - b.y) < 0.4) hitA = a; });
        if (hitA) { hitA.hp -= b.dmg; hitA.flashT = 0.15; if (hitA.hp <= 0) g.allyDown(hitA); dead = true; }
        else if (Math.abs(p.x - b.x) < 0.45 && Math.abs(p.y - b.y) < 0.45) { if (g.wearing('a_reflect') && g.rng() < 0.6) { b.vx = -b.vx; b.vy = -b.vy; b.side = 'p'; b.life = 1; g.text(p, 'reflect', '#a0d0ff'); continue; } b.struck = 1; var gotB = g.hurt(b.dmg, b.src, b.dt); if (gotB && b.rad) g.status(p, 'rad', 6, 1); if (gotB && b.spit && g.spitLands) g.spitLands(b); dead = true; }
      }
      if (dead) {
        var bx = b.x - b.vx * dt, by = b.y - b.vy * dt;
        if (b.boom) { g.burstAt(bx, by, b.boom, b.dmg, b.dt); g.shake(5); A.sfx('boom'); }
        if (b.potion) g.potionHit(null, b.potion, bx, by, b.item);
        else if (b.item && g.rng() < 0.7) g.dropAt(b.item, bx, by);
        else if (b.ammo && (!(b.hitL && b.hitL.length) && !b.struck || g.rng() < (b.side === 'p' && g.ammoKeep ? g.ammoKeep() : D.AMMO_KEEP))) g.dropAt(g.mkItem(b.ammo, { q: 1 }), bx, by);   /* an arrow that misses is never lost; one that strikes home breaks a little more often than not */
        g.burst(bx, by, b.col, 3); ps.splice(i, 1);
      }
    }
    for (i = g.zones.length - 1; i >= 0; i--) {
      var z = g.zones[i]; z.t -= dt;
      if (z.t <= 0) { g.zones.splice(i, 1); g.fx.push({ k: 'boom', x: z.x, y: z.y, r: z.r, c: z.c, t: 0.3, T: 0.3 }); A.sfx('boom'); g.shake(5);
        if (z.all) g.foes.forEach(function (e) { if (!e.dead && g.dist(e, z) < z.r) g.hit(e, z.dmg, z.dt, { magic: 1 }); });
        if (g.dist(p, z) < z.r && !(p.st.levit && z.dt === 'blunt')) g.hurt(z.dmg, z.src || z.cause, z.dt);
        g.allies.forEach(function (a) { if (!a.dead && a !== p.mount && g.dist(a, z) < z.r) { a.hp -= z.dmg; if (a.hp <= 0) g.allyDown(a); } }); }
    }
  };
  g.potionHit = function (e, k, x, y) { // a thrown potion shatters
    x = e ? e.x : x; y = e ? e.y : y; A.sfx('hit');
    if (k === 'oil') { g.burstAt(x, y, g.flag('anarchist') ? 3.5 : 2.5, (10 + g.area.tier) * (g.flag('anarchist') ? 1.6 : 1), 'fire'); return; }
    if (k === 'acid') { g.burstAt(x, y, 1.5, 12 + g.area.tier, 'acid'); return; }
    g.foes.forEach(function (f) { if (f.dead || f.tame || Math.abs(f.x - x) > 1.6 || Math.abs(f.y - y) > 1.6) return; f.aware = 2;
      if (k === 'sleep') g.status(f, 'sleep', 15); else if (k === 'confuse' || k === 'halluc' || k === 'blind') g.status(f, 'stun', 5); else if (k === 'sickness' || k === 'venom') g.status(f, 'poison', 10, 4 + g.area.tier * 0.4); else if (k === 'water') { if (/undead|demon/.test(f.def.tags)) g.hit(f, 20, 'holy'); } else if (k === 'healing' || k === 'exheal') f.hp = f.maxHp; else if (k === 'speed') g.status(f, 'fear', 0.1); });
    g.burst(x, y, '#80c0ff', 8);
  };
})(typeof window !== 'undefined' ? window : globalThis);
