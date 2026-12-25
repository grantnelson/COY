/* Crimes of Yore: elites (v0.32). Some creatures are more than their kind.

   Past the prison cells, and in every side area, a creature may be UNCOMMON (one modifier, a blue ring under it, the modifier in its name),
   RARE (two or three, a gold ring, a name of its own) or, in side areas only, UNIQUE (a named lord of its kind: four modifiers, an orange
   ring, the life of several, and a lord's purse). In contaminated places everything is TAINTED (a green ring).
   A modifier is always something you can see coming or play round. Hover over a creature to read what it has.
   They are worth it: more experience, and they drop things. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  D.ELITE = {
    magic: [0.06, 0.004, 0.16], rare: [0.015, 0.002, 0.06],   /* chance: base, per tier of the area, at most */
    side: 1.3,                                                /* side areas have this many times as many */
    hp: { magic: 1.35, rare: 1.9, unique: 3.4, tainted: 1.15 }, dmg: { magic: 1, rare: 1.12, unique: 1.2, tainted: 1.1 },
    xp: { magic: 1, rare: 2.5, unique: 3, tainted: 0.5 },     /* experience beyond the creature's own, in multiples of it */
    drop: { magic: 0.4, rare: 1, unique: 1, tainted: 0.15 },  /* chance of a thing dropped beyond the usual */
    col: { magic: '#5a8cff', rare: '#ffd040', unique: '#ff7a20', tainted: '#60ff80' },
    word: { magic: 'uncommon', rare: 'rare', unique: 'unique', tainted: 'tainted' } };
  var EL = D.ELITE;
  /* n: the word in a name; d: what it does, for the hover line */
  D.ELITE_MODS = {
    hasted: { n: 'Hasted', d: 'moves a third faster' },
    hulking: { n: 'Hulking', d: 'half again the life' },
    savage: { n: 'Savage', d: 'hits a quarter harder' },
    ironhide: { n: 'Iron-Skinned', d: 'much harder to wound' },
    venomous: { n: 'Venomous', d: 'its blows poison' },
    burning: { n: 'Burning', d: 'its blows set you alight' },
    chilling: { n: 'Chilling', d: 'its blows slow you' },
    vampiric: { n: 'Blood-Drinking', d: 'heals by what it deals' },
    thorned: { n: 'Thorned', d: 'striking it by hand hurts you' },
    warded: { n: 'Warded', d: 'a shield that returns if left alone' },
    mending: { n: 'Mending', d: 'heals over time' },
    volatile: { n: 'Volatile', d: 'bursts a moment after it dies: step back' },
    shrieking: { n: 'Shrieking', d: 'wakes everything near when it sees you' },
    tainted: { n: 'Tainted', d: 'changed by the miasma; may burst when it dies', fixed: 1 } };
  var MODS = D.ELITE_MODS, POOL = Object.keys(MODS).filter(function (k) { return !MODS[k].fixed; });
  var NA = ['Ash', 'Blood', 'Bone', 'Carrion', 'Dread', 'Gallows', 'Gloom', 'Grave', 'Hollow', 'Iron', 'Mire', 'Night', 'Pale', 'Rot', 'Ruin', 'Sorrow', 'Thorn', 'Wrath', 'Vile', 'Black', 'Silk', 'Velvet', 'Wine', 'Candle'],
    NB = ['maw', 'claw', 'fang', 'hide', 'eye', 'hand', 'heart', 'tongue', 'gut', 'skull', 'weeper', 'flayer', 'render', 'biter', 'stalker', 'warden', 'keeper', 'widow', 'bride', 'lash', 'kiss', 'whisper'],
    FIRST = ['Agnes', 'Brann', 'Corvina', 'Dagrun', 'Esme', 'Fulk', 'Griselda', 'Hob', 'Isolde', 'Jorund', 'Katla', 'Lucan', 'Morwen', 'Nyx', 'Osric', 'Petra', 'Quillon', 'Rusalka', 'Sable', 'Thessaly', 'Ulric', 'Vesper', 'Wenna', 'Yseult'],
    TITLE = ['Keeper', 'Tyrant', 'Widow', 'Butcher', 'Bride', 'Saint', 'Mother', 'Mistress', 'Hangman', 'Siren', 'Confessor', 'Seneschal', 'Devourer', 'Whisperer', 'Lash'];
  D.ELITE_NAMES = { a: NA, b: NB, first: FIRST, title: TITLE };
  function pick(a) { return a[Math.floor(g.rng() * a.length)]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* make this creature an elite. rank: magic | rare | unique | tainted. o.mods: fixed list; o.place: the name of where it rules */
  g.elite = function (e, rank, o) { o = o || {}; if (!e || e.dead || e.elite) return e; var base = e.def, def = {}, k, mods = (o.mods || []).slice(), want = rank === 'magic' ? 1 : rank === 'rare' ? 2 + (g.rng() < 0.4 ? 1 : 0) : rank === 'unique' ? 4 : 1, guard = 0;
    for (k in base) def[k] = base[k];
    if (rank === 'tainted') { mods = ['tainted']; if (g.rng() < 0.3) mods.push(pick(POOL)); }
    else while (mods.length < want && guard++ < 60) { var m = pick(POOL); if (mods.indexOf(m) < 0 && !(m === 'thorned' && def.ai === 'ranged')) mods.push(m); }
    var hm = EL.hp[rank], dm = EL.dmg[rank];
    mods.forEach(function (m) { if (m === 'hasted') def.spd = base.spd * 1.3; if (m === 'hulking') hm *= 1.5; if (m === 'savage') dm *= 1.25; if (m === 'ironhide') def.ac = (base.ac || 0) + 5; });
    e.maxHp = Math.max(1, Math.round(e.maxHp * hm)); e.hp = e.maxHp; e.dmgMul = (e.dmgMul || 1) * dm;
    if (mods.indexOf('warded') >= 0) { e.ewMax = e.ew = Math.round(e.maxHp * 0.35); e.ewT = 9; }
    var kind = e.n || base.n;
    if (rank === 'tainted' && !e.fx && g.affix && D.AFFIX && D.AFFIX.bile) { g.affix(e, ['bile', 'Tainted']); kind = e.n; }
    else if (rank === 'tainted') kind = 'Tainted ' + kind;
    /* v0.50: every uncommon, rare and unique creature has a name of its own, built in src/names.js (D.foeName), and no two in a sentence
       share one. The dice are untouched: a rare or unique one still takes its two throws, which now seed a stream of the name's own;
       an uncommon one, which took none, is seeded from where and what it is. */
    var named = rank === 'magic' || rank === 'rare' || rank === 'unique', nmS = null;
    if (!D.foeName) nmS = null; else if (rank === 'rare' || rank === 'unique') nmS = COY.RNG(COY.hashStr('foe|' + g.rng() + '|' + g.rng()));
    else if (rank === 'magic') nmS = COY.RNG(COY.hashStr('foe|' + (g.run ? g.run.seed : '') + '|' + (g.F ? g.F.id : '') + '|' + Math.round((e.x || 0) * 8) + '|' + Math.round((e.y || 0) * 8) + '|' + base.id + '|' + mods[0] + '|' + (g.foes ? g.foes.length : 0) + '|' + (g.run ? Math.round((g.run.time || 0) * 10) : 0)));
    if (named && D.foeName) { if (g.nameRun !== g.run) { g.nameRun = g.run; g.namesUsed = {}; } e.n = D.foeName(base, rank, mods, kind, nmS, { place: o.place, not: g.namesUsed }); g.namesUsed[e.n] = 1; if (g.properFoe) g.properFoe(e.n); }
    else if (rank === 'magic') e.n = MODS[mods[0]].n + ' ' + kind;
    else if (rank === 'rare') e.n = pick(NA) + pick(NB) + ' the ' + kind;
    else if (rank === 'unique') e.n = pick(FIRST) + ', ' + pick(TITLE) + ' of the ' + (o.place || 'Deep');
    else e.n = kind;
    if (rank === 'unique') { def.boss = true; def.lore = 'Once ' + (/^[aeiou]/i.test(base.n) ? 'an ' : 'a ') + base.n + '. Not any more.'; e.isBoss = true; }
    def.n = e.n; def.eliteOf = base.id; e.def = def; e.elite = { r: rank, mods: mods, kind: base.n }; if (named && D.foeName) e.elite.named = 1; return e; };
  /* short, for the hover label; long, said once in the log when it is first seen */
  g.eliteLine = function (e) { return e && e.elite ? EL.word[e.elite.r] + ': ' + e.elite.mods.map(function (m) { return MODS[m].n.toLowerCase(); }).join(', ') : ''; };
  g.eliteSay = function (e) { var el = e.elite; return (el.r === 'unique' ? e.n + '. ' : cap(/^[aeiou]/i.test(EL.word[el.r]) ? 'an ' : 'a ') + EL.word[el.r] + ' creature: ' + e.n + '. ') + el.mods.map(function (m) { return MODS[m].n + ': ' + MODS[m].d + '.'; }).join(' '); };
  g.eliteCol = function (e) { return e && e.elite ? EL.col[e.elite.r] : null; };

  function plainKind(e, o) { var t = e.def.tags || ''; return !e.dead && !e.tame && !e.def.boss && !e.isBoss && !(o && (o.noElite || o.isBoss || o.carries || o.tame)) && !/vendor|visitor|neutral|pet|shop|mount|phantom/.test(t) && e.threat !== undefined; }
  var sp0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { var e = sp0.apply(g, arguments), F = g.F; if (!e || !F || !g.run || !g.p || !plainKind(e, o)) return e;
    var bw = F.byway, t = F.tier || 0; if (F.id === g.run.startFid) return e;
    if (!(o && o.rank) && g.hostile && !g.hostile(e)) return e;   /* v0.33: what minds its own business is left as it is */
    if (o && o.rank) return g.elite(e, o.rank, o);
    if (bw && bw.taint) return e.def.freak ? e : g.elite(e, 'tainted');
    if (!bw && !(t > 0)) return e;   /* the prison cells are as they were */
    var k = bw ? EL.side : 1, pr = Math.min(EL.rare[2], EL.rare[0] + t * EL.rare[1]) * k, pm = Math.min(EL.magic[2], EL.magic[0] + t * EL.magic[1]) * k, r = g.rng();
    if (r < pr) return g.elite(e, 'rare'); if (r < pr + pm) return g.elite(e, 'magic'); return e; };

  /* its blows */
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var p = g.p, h0 = p.hp, r = fs0.apply(g, arguments), el = e && e.elite; if (!el || g.run.over) return r; var took = h0 - p.hp, t = g.F.tier || 0, m = el.mods; if (!(took > 0)) return r;
    if (m.indexOf('venomous') >= 0) g.status(p, 'poison', 7, 1 + t * 0.15);
    if (m.indexOf('burning') >= 0) g.status(p, 'burn', 3.5, 1.4 + t * 0.12);
    if (m.indexOf('chilling') >= 0) g.status(p, 'slow', 3);
    if (m.indexOf('vampiric') >= 0 && e.hp < e.maxHp) { e.hp = Math.min(e.maxHp, e.hp + took); g.text(e, '+' + Math.max(1, Math.round(took)), '#ff6080'); }
    return r; };
  /* striking it */
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var el = e && !e.dead && e.elite; if (!el || !(dmg > 0)) return hit0.apply(g, arguments); o = o || {}; var p = g.p;
    if (e.ew > 0) { var tk = Math.min(e.ew, dmg); e.ew -= tk; e.ewT = 0; g.text(e, Math.max(1, Math.round(tk)), '#a8d8ff'); if (e.ew <= 0) { e.ew = 0; g.fx.push({ k: 'boom', x: e.x, y: e.y, r: 0.6, c: '#ffffff', t: 0.22, T: 0.22 }); } if (dmg - tk <= 0) { if (e.aware !== undefined) e.aware = 2; e.flashT = 0.12; return 0; } arguments[1] = dmg - tk; arguments.length = Math.max(arguments.length, 2); }
    else if (e.ewMax) e.ewT = 0;
    var r = hit0.apply(g, arguments);
    if (el.mods.indexOf('thorned') >= 0 && !o.ally && !o.shot && !o.magic && !o.thorn && p && g.dist(e, p) < 2.6 && dt !== 'dot') g.hurt(Math.max(1, dmg * 0.12), 'Killed by the thorns of ' + e.n, 'pierce');
    return r; };
  /* its death */
  var kill0 = g.kill; g.kill = function (e) { var el = e && e.elite, was = e && !e.dead, r = kill0.apply(g, arguments); if (!el || !was || e.tame || e.elPaid) return r; e.elPaid = 1; var rk = el.r, t = g.F.tier || 0;
    if (el.mods.indexOf('volatile') >= 0 || (el.mods.indexOf('tainted') >= 0 && g.rng() < 0.3)) g.zones.push({ x: e.x, y: e.y, r: rk === 'tainted' ? 1.5 : 2.1, t: 1.3, T: 1.3, dmg: (rk === 'tainted' ? 4 : 7) + t * (rk === 'tainted' ? 0.6 : 1), dt: rk === 'tainted' ? 'acid' : 'fire', c: rk === 'tainted' ? '#70ff90' : '#ff9030', cause: 'Killed by the bursting of ' + e.n });
    if (e.lastBy !== 'ally' && g.addXp && D.xpOf) g.addXp(D.xpOf(D.FOES[e.id] || e.def) * EL.xp[rk]);
    if (g.rng() < EL.drop[rk]) { var it = g.randItem(rk === 'unique' ? pickCls() : null, rk === 'unique' ? 4 : rk === 'rare' ? 2 : 0); if (rk !== 'magic' && it && D.ITEMS[it.k] && /weapon|armor/.test(D.ITEMS[it.k].cls) && !(it.buc < 0) && (it.ench || 0) < 1) it.ench = 1 + (rk === 'unique' ? 1 : 0); g.dropAt(it, e.x, e.y); }
    if (rk === 'rare') g.F.gold.push({ x: e.x, y: e.y, v: Math.round((12 + g.rng() * 20) * (1 + t * 0.12)) });
    if (rk !== 'tainted') g.log((rk === 'unique' ? e.n : 'The ' + e.n) + ' is dead.' + (rk === 'unique' ? ' What it kept is yours.' : ''), EL.col[rk]);
    return r; };
  function pickCls() { return ['weapon', 'armor', 'ring', 'amulet'][Math.floor(g.rng() * 4)]; }
  /* the passing of time: mending, wards, shrieks */
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), fs = g.foes, i, p = g.p; if (!fs || !(dt > 0) || !p || g.run.over) return r;
    for (i = 0; i < fs.length; i++) { var e = fs[i], el = e.elite; if (!el || e.dead) continue;
      if (!e.elSaid && el.r !== 'tainted' && g.F.sees && g.F.sees(e.x, e.y) && g.dist(e, p) < 11) { e.elSaid = 1; g.log(g.eliteSay(e), EL.col[el.r]); }
      if (el.mods.indexOf('mending') >= 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.012 * dt);
      if (e.ewMax) { e.ewT = (e.ewT || 0) + dt; if (e.ewT > 5 && e.ew < e.ewMax) e.ew = Math.min(e.ewMax, e.ew + e.ewMax * 0.2 * dt); }
      if (!e.shrieked && e.aware >= 2 && el.mods.indexOf('shrieking') >= 0 && !e.st.sleep) { e.shrieked = 1; var n = 0; fs.forEach(function (q) { if (q !== e && !q.dead && !q.tame && q.aware !== undefined && q.aware < 2 && g.dist(q, e) < 10) { q.aware = 2; if (q.st.sleep) delete q.st.sleep; n++; } }); g.text(e, 'SHRIEK', '#ffd040', true); if (A.fx) A.fx('alarm'); if (g.F.sees && g.F.sees(e.x, e.y)) g.log('The ' + e.n + ' shrieks.' + (n ? ' Things answer.' : ''), '#ff9060'); } }
    return r; };
})(typeof window !== 'undefined' ? window : globalThis);
