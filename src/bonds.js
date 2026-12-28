/* Crimes of Yore: irons you can see, companions you can talk to, prisoners who are somebody (v0.13.5).

   IRONS. The ball and chain and the manacles are now things in your pack, worn and cursed: "cursed manacles (worn)". Like every cursed
   thing they will not come off, with these differences, which are theirs alone:
     - a cell key opens them (the choice is on the item). The key that opens your cell door stays in the door, so while you are still
       locked in, one key is not enough: the irons want a second. One key opens every iron you wear, and is spent.
     - a wand that strikes, or a spell, can be turned on the lock: one time in four it fails and hurts you, half the time it works and
       hurts you, one time in four it simply works. Each blast is for one of the irons.
     - a lockpick, a skeleton key and an anvil work as they always did; and anything that lifts a curse lifts these.
   COMPANIONS. Click one, or press E beside one, and it answers: people in words, animals in whatever they have.
   PRISONERS. A freed prisoner is no longer always a man with a club: each is one of ten sorts, armed and fighting accordingly.
   Also here: nobody walks on the spot against a wall any more. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, R3 = COY.r3;

  // ------------------------------------------------------------------ irons
  D.IRONS = { fail: 0.25, hurt: 0.5, dmg: [0.12, 0.25], wands: { w_strike: 1, w_missile: 1, w_fire: 1, w_cold: 1, w_lightning: 1, w_dig: 1 }, noSpell: { mend: 1, terrify: 1, raise: 1 } };
  D.ITEMS.manacles = { id: 'manacles', cls: 'tool', n: 'manacles', p: 0, w: 0, cost: 0, iron: 'manacled', trait: 'Locked on: your hands are a third slower.' };
  D.ITEMS.ballchain = { id: 'ballchain', cls: 'tool', n: 'ball and chain', p: 0, w: 0, cost: 0, iron: 'ball', trait: 'Locked on: you walk at seven tenths pace.' };
  var IR = [['ball', 'ankle', 'ballchain'], ['manacled', 'wrists', 'manacles']];
  g.syncIrons = function () { var p = g.p; if (!p || !p.eq || !p.inv) return; IR.forEach(function (r) { var it = p.eq[r[1]];
    if (it && it.buc >= 0 && p[r[0]]) { p[r[0]] = false; g.log('The curse goes out of the ' + D.ITEMS[r[2]].n + ', and the lock with it.', '#a0e0a0'); g.recalc(); }
    if (p[r[0]] && !it) { it = g.mkItem(r[2], { buc: -1 }); it.buc = -1; it.bknown = true; it.id = true; it.q = 1; p.inv.push(it); p.eq[r[1]] = it; }
    else if (!p[r[0]] && it) { p.eq[r[1]] = null; var i = p.inv.indexOf(it); if (i >= 0) p.inv.splice(i, 1); if (g.invSel === it) g.invSel = null; } }); };
  function keys() { return g.p.inv.filter(function (it) { return it.k === 'cellkey'; }).reduce(function (a, it) { return a + (it.q || 1); }, 0); }
  g.lockedIn = function () { var p = g.p, F = g.F, J = F && F.jail, c = J && J.c; return !!(c && c.door && c.door.state === 'locked' && p.x >= c.x && p.x < c.x + c.w && p.y >= c.y && p.y < c.y + c.h); };
  g.unlockIrons = function () { var p = g.p, n = keys();
    if (!(p.ball || p.manacled)) return false;
    if (!n) { g.log('The irons want a cell key, and you have none. Jailers carry them.', '#ff9060'); return false; }
    if (n < 2 && g.lockedIn()) { g.log('You have one key, and your cell door wants it: it will stay in that lock. The irons need another.', '#ff9060'); return false; }
    return g.act('search', 3, function () { var k = g.findItem('cellkey'); if (!k) return; g.take(k); g.freeIrons('The key turns. The irons fall away, and the key stays in them.'); }); };
  g.blastSource = function () { var p = g.p, w = p.inv.filter(function (it) { return D.IRONS.wands[it.k] && it.charges > 0; })[0]; if (w) return { wand: w };
    for (var i = 0; i < (g.spells || []).length; i++) { var sp = g.spells[i]; if (sp && !sp.tech && !sp.craft && !sp.cantrip && !D.IRONS.noSpell[sp.id] && (sp.hp ? p.hp > sp.hp : p.fp >= sp.fp)) return { spell: sp }; } return null; };   /* v0.56: a spell, not a technique, a vigil or a cantrip: those are on the same keys and blast nothing */
  g.blastIrons = function (it) { var p = g.p, d = it && D.ITEMS[it.k], src = g.blastSource(); if (!d || !d.iron || !p[d.iron]) return false;
    if (!src) { g.log('You have no wand that strikes and no spell you can pay for. Nothing to turn on the lock.', '#ff9060'); return false; }
    return g.act('cast', 1.0, function () {
      if (src.wand) { src.wand.charges--; if (g.learn) g.learn(src.wand); } else if (src.spell.hp) p.hp -= src.spell.hp; else p.fp -= src.spell.fp;
      var r = g.rng(), dm = Math.max(2, Math.round(p.d.maxHp * (D.IRONS.dmg[0] + g.rng() * (D.IRONS.dmg[1] - D.IRONS.dmg[0])))), how = src.wand ? 'the wand' : 'the spell';
      if (g.fx) g.fx.push({ k: 'ray', x: p.x + 0.3, y: p.y - 0.3, x1: p.x, y1: p.y, c: '#ffffff', t: 0.25, T: 0.25 }); A.sfx('boom'); if (g.shake) g.shake(4); g.noise(12);
      if (r < D.IRONS.fail) { g.log('You turn ' + how + ' on the ' + d.n + '. The iron holds. You do not, quite.', '#ff9060'); g.hurtSelf(dm, 'blasting at your own irons'); }
      else if (r < D.IRONS.fail + D.IRONS.hurt) { p[d.iron] = false; g.recalc(); g.log('You turn ' + how + ' on the ' + d.n + '. It bursts, and takes some of you with it.', '#ffd060'); g.hurtSelf(dm, 'blasting off your own irons'); }
      else { p[d.iron] = false; g.recalc(); g.log('You turn ' + how + ' on the ' + d.n + '. The lock bursts cleanly. You are not even singed.', '#a0e0a0'); }
      g.syncIrons(); }); };
  var use0 = g.useItem; g.useItem = function (it) { if (it && D.ITEMS[it.k] && D.ITEMS[it.k].iron) return g.unlockIrons(); if (it && it.k === 'cellkey' && g.p && (g.p.ball || g.p.manacled)) return g.unlockIrons(); return use0.apply(g, arguments); };
  var eq0 = g.equip; g.equip = function (it) { if (it && D.ITEMS[it.k] && D.ITEMS[it.k].iron) { g.log('The ' + D.ITEMS[it.k].n + ' is locked on. A cell key opens it.', '#ff9060'); return false; } return eq0.apply(g, arguments); };

  // ------------------------------------------------------------------ prisoners who are somebody
  D.PRISONERS = [
    { n: 'cutpurse', w: 'dagger', dmg: [2, 6], spd: 3.5, say: 'a knife from nowhere in hand' },
    { n: 'brawler', w: 'club', dmg: [2, 7], hp: 6, say: 'a chair leg in hand' },
    { n: 'deserter', w: 'longsword', dmg: [3, 8], hp: 8, say: 'a dead warder\u2019s sword in hand' },
    { n: 'poacher', w: 'bow', dmg: [2, 5], shoot: [2, 6, '#e8d8a0'], say: 'stringing a bow as they come' },
    { n: 'hedge witch', w: 'staff', dmg: [1, 4], shoot: [3, 6, '#ffb050'], hp: -6, say: 'leaning on a staff that hums' },
    { n: 'heretic', w: 'skullstaff', dmg: [1, 4], shoot: [3, 7, '#b070ff'], hp: -6, say: 'carrying something with a skull on it' },
    { n: 'pikeman', w: 'spear', dmg: [3, 7], say: 'a broken pike in hand' },
    { n: 'smuggler', w: 'shortsword', dmg: [2, 7], spd: 3.2, say: 'a short blade in hand' },
    { n: 'fishwife', w: 'gutknife', dmg: [2, 6], say: 'a gutting knife in hand' },
    { n: 'miner', w: 'pickaxe', dmg: [3, 8], spd: 2.7, hp: 4, say: 'a pick over one shoulder' }];
  var SKINS = [[226, 190, 160], [200, 160, 130], [170, 124, 96], [128, 92, 70], [236, 206, 180]], HAIRS = [[50, 40, 30], [110, 80, 50], [170, 140, 90], [150, 150, 150], [30, 28, 30], [140, 60, 40]];
  var pet0 = g.addPet; g.addPet = function (id, x, y, o) { var a = pet0.apply(g, arguments); if (a && id === 'prisoner' && !(o && o.plain)) { try {
      var T = D.PRISONERS[Math.floor(g.rng() * D.PRISONERS.length)], d = Object.create(D.FOES.prisoner), P = {}, k; for (k in D.FOES.prisoner.P) P[k] = D.FOES.prisoner.P[k];
      P.weapon = T.w; P.skin = SKINS[Math.floor(g.rng() * SKINS.length)]; P.hair = Math.floor(g.rng() * 4); P.hairCol = HAIRS[Math.floor(g.rng() * HAIRS.length)]; P.beard = g.rng() < 0.5 ? 0 : 1 + Math.floor(g.rng() * 2);
      d.dmg = T.dmg; if (T.spd) d.spd = T.spd; d.P = P; a.def = d; a.kind = T.n; a.kindSay = T.say; a.shoot = T.shoot || null; if (T.hp) { a.maxHp = Math.max(8, a.maxHp + T.hp); a.hp = a.maxHp; }
      if (!(o && o.n)) a.n = 'freed ' + T.n; else a.n = o.n + ', a ' + T.n; a.model = R3.model('human', P, 1); } catch (e) { COY.bondsError = e; } } return a; };

  // ------------------------------------------------------------------ talking to companions
  var NOISE = { mongrel: ['Woof.', 'The mongrel barks once and wags what is left of its tail.'], warg: ['Grrrh.', 'The warg growls, low, and leans on you.'], cat: ['Mrrow.', 'The cat says something short and looks elsewhere.'], petrat: ['Squeak.', 'The rat squeaks and washes its face.'], strider: ['Hhrrf.', 'The strider snorts and stamps.'], koko: ['Hoo. Hoo!', 'Koko hoots and beats his chest twice.'], risen: ['Clack.', 'The bones turn their skull to you. The jaw moves. Nothing comes out.'] };
  var LINES = { hurt: ['I am bleeding. Do not stop on my account.', 'Not yet. I am not done yet.', 'If I fall, take my boots.', 'It looks worse than it is. It is bad.'],
    fight: ['Behind you!', 'Later. Talk later.', 'Leave one for me.', 'Keep them off my left.'],
    idle: ['Lead on. Anywhere is better than in there.', 'I counted the days. I stopped at two hundred.', 'Do you know the way out? No. Nor do I.', 'Quietly. The walls here have warders in them.', 'I had a name once. They took it with my shoes.', 'When we are out I am going to eat until I am ill.'],
    kind: { cutpurse: 'I was good at it. I was only caught the once.', brawler: 'Point me at one. I am tired of thinking.', deserter: 'I ran from a war to end up in a cellar. Laugh, if you like.', poacher: 'One of the King\u2019s deer. One. Keep them at a distance and I will do the rest.', 'hedge witch': 'They said I soured a well. I did. It was a bad well.', heretic: 'They are wrong about the gods, you know. All of them.', pikeman: 'Stay behind the point and we will both be fine.', smuggler: 'There is always another way out. I have been looking.', fishwife: 'It guts a pike. It will gut a warder.', miner: 'I can smell the open air. Rock tells you things.' } };
  g.talkAlly = function (a) { var p = g.p; if (!a || a.dead) return false; if (g.dist(a, p) > 7) { g.log('Too far to hear you.', '#a8a0b0'); return false; }
    var nm = a.n || a.def.n, No = NOISE[a.id], s; a.ang = g.angTo(a, p);
    if (!No && (a.def.rig !== 'human' || /undead|construct|beast/.test(a.def.tags || ''))) No = /undead/.test(a.def.tags || '') ? NOISE.risen : /construct/.test(a.def.tags || '') ? ['Tik.', 'Something inside the ' + a.def.n + ' ticks at you.'] : ['Grrf.', 'The ' + a.def.n + ' makes the noise it has, and watches you.'];
    if (No) { g.text(a, No[0], '#c0e0a0'); g.log(No[1].replace(/^The (mongrel|warg|cat|rat|strider|bones)/, function (m) { return a.n && a.n !== a.def.n ? a.n.charAt(0).toUpperCase() + a.n.slice(1) : m; }), '#c0e0a0'); if (A.fx) A.fx(a.def.rig === 'quad' ? 'growl' : 'bones'); a.talked = (a.talked || 0) + 1; return true; }
    var near = g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.hostile(e) && g.dist(e, a) < 7; }), pool = a.hp < a.maxHp * 0.4 ? LINES.hurt : near ? LINES.fight : LINES.idle;
    a.talked = (a.talked || 0) + 1; s = !near && a.hp >= a.maxHp * 0.4 && a.kind && LINES.kind[a.kind] && a.talked % 3 === 1 ? LINES.kind[a.kind] : pool[(a.talked + COY.hashStr(nm)) % pool.length];
    g.text(a, '\u201c\u2026\u201d', '#c0e0a0'); g.log(nm.charAt(0).toUpperCase() + nm.slice(1) + ': \u201c' + s + '\u201d', '#c0e0a0'); try { if (A.speak) A.speak(s, { gender: 0, age: 34 }); } catch (e) { /* no voice */ } return true; };
  var pick0 = g.pick; g.pick = function (mx, my) { var t = pick0.apply(g, arguments); if (t && (t.foe || t.npc)) return t; var w = g.s2w(mx, my), best = null, bd = 0.75, hs = g.w2s(g.p.x, g.p.y); g.allies.forEach(function (a) { if (a.dead || a === g.p.mount) return; var s = g.w2s(a.x, a.y), z = g.zoom || 1, over = Math.abs(mx - s[0]) < 18 * z && my < s[1] + 8 * z && my > s[1] - 70 * z, d = Math.hypot(a.x - w.x, a.y - w.y); if (over && !best) best = a; if (d < bd) { bd = d; best = a; } }); if (best && t && t.self) { var bs = g.w2s(best.x, best.y); if (Math.abs(mx - hs[0]) <= Math.abs(mx - bs[0])) best = null; }   /* standing shoulder to shoulder: whoever the cursor is nearer */ if (best) return { ally: best, x: best.x, y: best.y }; return t; };
  var cw0 = g.clickWorld; g.clickWorld = function (t) { if (t && t.ally) { g.talkAlly(t.ally); return; } return cw0.apply(g, arguments); };

  // ranged companions loose at what they are closing on; and nobody walks on the spot
  function still(list, dt, at) { list.forEach(function (e, i) { var o = at[i]; if (!o || e.dead) return; var d = Math.hypot(e.x - o[0], e.y - o[1]), want = (e.def.spd || 3) * dt; if (e.act === 'walk' && dt > 0 && d < want * D.STILL[0]) { e.stillT = (e.stillT || 0) + dt; if (e.stillT > D.STILL[1]) e.act = 'idle'; } else if (d >= want * D.STILL[0]) e.stillT = 0; }); }
  D.STILL = [0.25, 0.1];   // moving at less than this share of its pace for this long, a creature is standing, and is drawn standing
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var at = g.foes.map(function (e) { return [e.x, e.y]; }), list = g.foes.slice(), r = uf0.apply(g, arguments); still(list, dt, at); return r; };
  var ua0 = g.updateAllies; g.updateAllies = function (dt) { var at = g.allies.map(function (e) { return [e.x, e.y]; }), list = g.allies.slice(), r = ua0.apply(g, arguments), F = g.F; still(list, dt, at);
    list.forEach(function (a) { if (!a.shoot || a.dead || a.order === 'heel') return; a.shootCd = (a.shootCd || 0) - dt; if (a.shootCd > 0) return; var tg = null, bd = 7.5; g.foes.forEach(function (e) { if (e.dead || e.tame || e.aware < 2 || !g.hostile(e)) return; var d = g.dist(e, a); if (d < bd && d > 1.8 && F.los(a.x, a.y, e.x, e.y)) { bd = d; tg = e; } });
      if (!tg) return; a.shootCd = 1.7; a.ang = g.angTo(a, tg); a.act = 'attack'; a.actT = 0.5; if (g.fx) g.fx.push({ k: 'ray', x: a.x, y: a.y, x1: tg.x, y1: tg.y, c: a.shoot[2], t: 0.18, T: 0.18 }); A.sfx('shoot'); if (g.rng() < 0.8) g.hit(tg, (a.shoot[0] + g.rng() * (a.shoot[1] - a.shoot[0])) * (a.dmgMul || 1), 'pierce', { ally: 1 }); });
    return r; };
  var up0 = g.update; g.update = function () { if (g.p && g.run && !g.run.over) g.syncIrons(); return up0.apply(g, arguments); };

  // E beside a companion talks to it, when E has nothing else to do there
  var hooked = false;
  function install() { var cx0 = g.context; g.context = function () { var out = cx0.apply(g, arguments), p = g.p; if (!out.some(function (l) { return l[0] === 'E'; })) { var a = g.nearestAlly ? g.nearestAlly(1.6, function (q) { return q !== p.mount; }) : null; if (a) { var l = ['E', 'Talk to ' + (a.n || a.def.n)]; l.ally = a; out.unshift(l); } } return out; };
    var int0 = g.interact; g.interact = function () { var l = g.context().filter(function (q) { return q.ally; })[0]; if (l && !l.ally.dead) return g.talkAlly(l.ally); return int0.apply(g, arguments); }; }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
})(typeof window !== 'undefined' ? window : globalThis);
