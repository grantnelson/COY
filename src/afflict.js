/* Crimes of Yore: what they can do to you besides hurt you (v0.60).

   Most things down here still only hit. Some of them, the ones it makes sense for, now do something else as well.

   WORDS. A few casters know a word that is not a bolt. It is spoken at you: the speaker stops, a word stands over its head, and a little
   under a second later (D.AFFLICT.cast) it lands, if it can still see you. It does no harm by itself.
       Be silent.   SILENCED   no spell can be shaped. Scrolls, wands, potions and a class's own techniques are not spells, and still work.
       Wither.      WEAKENED   your blows land with three tenths less.
       Dark.        BLIND      the light goes out of the world for a few seconds.
       Kneel.       AFRAID     you cannot raise a hand to anything. You can still run.
       Stay.        SLOWED     the floor takes hold of your feet.
       the pipes    CONFUSED   a faun's, played at you before it closes.
     A word can be answered. Get out of its sight before it is finished and it misses. Hurt the speaker while it is speaking and the
     word breaks in its mouth. No two words land within D.AFFLICT.lock seconds of each other, whoever speaks them, and nobody speaks
     the one you are already under. Nobody says "Be silent" to somebody with no spells.
       who: court sorcerer (Be silent, Stay) · goblin shaman (Wither) · orc shaman (Wither, Stay) · bone-caller (Dark) · crag-witch (Stay)
            frost elf (Stay) · inquisitor (Be silent, Kneel) · lich (all of them) · faun (the pipes)

   WEBS. A giant spider has webs strung about where it waits: you can see where one lives before you see it. And one that has seen you
   and cannot reach you yet spits: a web lands where you were standing when it spat. Walk into either and you are held for a moment
   (shorter than in an old web, and nothing comes running: it is already here). A spat web rots away in half a minute.

   BLOWS. A few bites and blades leave something behind, some of the time:
       border wolf, warg   has you by the leg: SLOWED          troglodyte   the reek of it: WEAKENED
       dark elf            a wet blade: WEAKENED               wraith       takes the strength with the warmth: WEAKENED
       scarecrow           your nerve goes: AFRAID

   Every number is in D.AFFLICT. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  function err(e) { COY.errors = COY.errors || []; if (COY.errors.length < 40) COY.errors.push('afflict: ' + (e && e.message ? e.message : e)); }

  D.AFFLICT = {
    cast: 0.9,                       /* seconds a word takes to say */
    first: [2.5, 5],                 /* seconds after it has seen you before a speaker's first word */
    every: [11, 15],                 /* seconds between one speaker's words */
    lock: 6,                         /* seconds after any word lands before another can be begun */
    range: 9,                        /* paces a word carries */
    weak: 0.7,                       /* WEAKENED: what is left of a blow */
    words: {
      hush: { st: 'silence', dur: 6, word: 'Be silent.', col: '#b090ff', log: 'A word is laid across your tongue. No spell will come.' },
      wither: { st: 'weak', dur: 8, word: 'Wither.', col: '#90c070', log: 'The strength runs out of your arms like water.' },
      pall: { st: 'blind', dur: 3, word: 'Dark.', col: '#8070a0', log: 'The light goes out of the world.' },
      dread: { st: 'fear', dur: 2.5, word: 'Kneel.', col: '#c0a0ff', log: 'Your nerve goes. You cannot raise a hand.' },
      mire: { st: 'slow', dur: 5, word: 'Stay.', col: '#a0b0c0', log: 'The floor takes hold of your feet.' },
      reel: { st: 'confuse', dur: 4, word: '\u266a', col: '#d8c890', log: 'The pipes. Your feet want to go where the tune goes.' }
    },
    who: { courtmage: ['hush', 'mire'], gobshaman: ['wither'], orcshaman: ['wither', 'mire'], cavepainter: ['pall'], cragwitch: ['mire'], frostelf: ['mire'], inquisitor: ['hush', 'dread'], lich: ['hush', 'pall', 'dread', 'wither'], faun: ['reel'] },
    blows: {
      wolf: ['slow', 0.25, 2.5, 'It has you by the calf, and worries at it.'], warg: ['slow', 0.25, 2.5, 'It has you by the calf, and worries at it.'],
      troglodyte: ['weak', 0.2, 5, 'The reek of it. Your stomach turns over, and your arms go with it.'], darkelf: ['weak', 0.25, 6, 'Her blade was wet. The arm it touched is going heavy.'],
      wraith: ['weak', 0.35, 8, 'Its touch takes the strength out of you with the warmth.'], scarecrow: ['fear', 0.2, 2, 'You look it in its stitched face, and your nerve goes.']
    },
    web: { who: /^(spider|cavespider)$/, nest: [2, 3], spit: [6, 9], first: [0.3, 1], min: 2.4, max: 6.5, wind: 0.45, held: 1.4, life: 30, most: 8 }
  };
  var AF = D.AFFLICT, W = AF.web;

  // ------------------------------------------------------------------ webs
  function tileFree(F, x, y) { var n = F.n, i = Math.floor(y) * n + Math.floor(x); if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1) return false; return !(F.wall[i] || (F.water && F.water[i]) || (F.block && F.block[i]) || (F.doors && F.doors[i])); }
  function webAt(F, x, y) { return (F.perils || []).some(function (q) { return q.type === 'web' && !q.gone && Math.abs(q.x - x) < 0.9 && Math.abs(q.y - y) < 0.9; }); }
  /* a web a spider put there: on the tile, drawn like any other, and marked as spun (src/survival.js holds you a shorter time in it) */
  function spin(F, x, y, o) {
    if (!F || !F.props) return null; x = Math.floor(x) + 0.5; y = Math.floor(y) + 0.5; if (!tileFree(F, x, y) || webAt(F, x, y)) return null; F.perils = F.perils || [];
    if ((F.portals || []).some(function (q) { return Math.abs(q.x - x) < 1.2 && Math.abs(q.y - y) < 1.2; }) || (F.start && Math.abs(F.start.x - x) < 2 && Math.abs(F.start.y - y) < 2)) return null;
    var pr = { id: 'web', v: 0, x: x, y: y, rot: 0 }, q = { type: 'web', x: x, y: y, prop: pr, spun: 1 }; if (o) for (var k in o) q[k] = o[k]; F.props.push(pr); F.perils.push(q); return q;
  }
  g.spinWeb = function (x, y, o) { return spin(g.F, x, y, o); };
  /* where one waits, there are webs: a few, within a couple of paces */
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var Fl = gen0.apply(this, arguments);
    try { if (Fl && Fl.spawn && Fl.spawn.foes && Fl.props) { var rs = COY.RNG(((Fl.seed || 1) ^ 0x3eb5) >>> 0);
        Fl.spawn.foes.forEach(function (s) { if (!W.who.test(s.id)) return; var want = rs.int(W.nest[0], W.nest[1]), t;
          for (t = 0; t < 14 && want > 0; t++) { var a = rs() * 6.2832, r = 1 + rs() * 1.8; if (spin(Fl, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, { nest: 1 })) want--; } }); } } catch (e) { err(e); } return Fl; };

  if (!g || !g.spawnFoe) return;
  function now() { return g.run ? g.run.time || 0 : 0; }
  function tally(k) { var run = g.run; if (!run) return; run.rollN = run.rollN || {}; run.rollN[k] = (run.rollN[k] || 0) + 1; }
  function hasSpells() { return !!(g.spells && g.spells.some(function (s) { return !s.tech; })); }
  function range(a) { return a[0] + g.rng() * (a[1] - a[0]); }

  /* which word this one would say now: the first of its own that you are not already under and that would do anything to you */
  function pickWord(e) { var L = AF.who[e.id], p = g.p, i; if (!L) return null; var s = Math.floor(g.rng() * L.length); for (i = 0; i < L.length; i++) { var k = L[(s + i) % L.length], Wd = AF.words[k]; if (!Wd || p.st[Wd.st]) continue; if (k === 'hush' && !hasSpells()) continue; return k; } return null; }

  // ------------------------------------------------------------------ beginning a word, or a spit
  var uf0 = g.updateFoes; g.updateFoes = function (dt) {
    try { var p = g.p, F = g.F, fs = g.foes, i; if (p && F && fs && !g.run.over) for (i = 0; i < fs.length; i++) { var e = fs[i]; if (!e || e.dead || e.tame || !e.def) continue;
        if (e.afAct && !(e.wind > 0)) e.afAct = null;                                   /* it was stopped before it finished: the word is lost */
        var speaks = AF.who[e.id], spits = W.who.test(e.id); if (!speaks && !spits) continue;
        if (e.aware < 2 || !g.hostile(e)) { e.afCd = undefined; continue; }
        if (e.afCd === undefined) e.afCd = range(spits ? W.first : AF.first);
        if (e.afCd > 0) { e.afCd -= dt; continue; }
        if (e.wind > 0 || e.beat > 0 || e.tgtA || e.st.sleep || e.st.stun || e.st.held || e.st.fear || e.st.blind || e.def.boss) continue;
        var d = g.dist(e, p); if (!F.los(p.x, p.y, e.x, e.y)) continue;
        if (spits) { if (d < W.min || d > W.max || p.st.held || p.st.levit || g.ghost || F.perils && F.perils.filter(function (q) { return q.spun && !q.nest && !q.gone; }).length >= W.most) continue;
          e.afAct = { k: 'web', x: p.x, y: p.y }; e.wind = e.windT = W.wind; e.afCd = range(W.spit); continue; }
        if (d > AF.range || now() < (p.wordLock || 0)) continue;
        var k = pickWord(e); if (!k) { e.afCd = 2; continue; }
        e.afAct = { k: 'word', w: k }; e.wind = e.windT = AF.cast; e.afCd = range(AF.every); p.wordLock = now() + AF.cast + 0.5;
        var Wd = AF.words[k]; g.text(e, Wd.word, Wd.col, true); if (g.canSee && g.canSee(e)) g.log('The ' + (e.n || e.def.n) + ' stops, and says a word at you.', '#c8b0e8');
      } } catch (er) { err(er); }
    return uf0.apply(g, arguments); };

  // ------------------------------------------------------------------ the word lands (or the web does); and what some blows leave behind
  var fs0 = g.foeStrike; g.foeStrike = function (e) { var p = g.p, act = e && e.afAct;
    if (act) { e.afAct = null;
      try { var F = g.F, see = F.los(p.x, p.y, e.x, e.y);
        if (act.k === 'web') { var q = spin(F, act.x, act.y, { seen: 1, until: now() + W.life }); if (g.fx) g.fx.push({ k: 'ray', x: e.x, y: e.y, x1: act.x, y1: act.y, c: '#c8c8c0', t: 0.22, T: 0.22 }); if (q) tally('webspit'); return; }
        var Wd = AF.words[act.w]; if (!Wd) return;
        if (!see || g.dist(e, p) > AF.range + 1.5) { g.text(e, '\u2026', '#a0a0a0'); if (g.canSee && g.canSee(e)) g.log('The word goes by you.', '#b8a890'); tally('wordmiss'); return; }
        g.status(p, Wd.st, Wd.dur * (e.def.lv < 10 ? 0.7 : 1)); p.wordLock = now() + AF.lock; g.log(Wd.log, '#ff9060'); g.text(p, D.AFFLICT.tag[Wd.st] || Wd.st, Wd.col, true); if (g.fx) g.fx.push({ k: 'ray', x: e.x, y: e.y, x1: p.x, y1: p.y, c: Wd.col, t: 0.3, T: 0.3 });
        try { if (COY.audio && COY.audio.sfx) COY.audio.sfx('cast'); } catch (e2) { /* no sound is no fault */ } tally('word'); tally('word_' + act.w);
      } catch (er) { err(er); } return; }
    var h0 = p ? p.hp : 0, r = fs0.apply(g, arguments);
    try { var B = e && AF.blows[e.id]; if (B && p && p.hp < h0 && !g.run.over && !e.tgtA && !p.st[B[0]] && g.rng() < B[1]) { g.status(p, B[0], B[2]); g.log(B[3], '#ff9060'); tally('blow_' + B[0]); } } catch (er2) { err(er2); }
    return r; };
  AF.tag = { silence: 'SILENCED', weak: 'WEAKENED', blind: 'BLIND', fear: 'AFRAID', slow: 'SLOWED', confuse: 'CONFUSED' };

  /* hurt it while it is speaking, and the word breaks */
  var hit0 = g.hit; g.hit = function (e, dmg) { var was = e && e.afAct && e.afAct.k === 'word' && e.wind > 0, h0 = e ? e.hp : 0, r = hit0.apply(g, arguments);
    try { if (was && !e.dead && e.hp < h0) { e.afAct = null; e.wind = 0; e.cd = Math.max(e.cd || 0, 0.8); g.text(e, 'broken', '#a0a0a0'); tally('wordbroken'); } } catch (er) { err(er); } return r; };

  // ------------------------------------------------------------------ silenced: no spell. Weakened: less in the arm
  var cast0 = g.cast; if (cast0) g.cast = function (i) { var p = g.p, sp = g.spells && g.spells[i];
    if (p && p.st.silence && sp && !sp.tech) { var t = now(); if (!(p.hushSaid > t - 1.5)) { p.hushSaid = t; g.log('You are silenced. The words will not come.', '#b090ff'); } return false; }
    return cast0.apply(g, arguments); };
  var st0 = g.strike; if (st0) g.strike = function (e, wd, w, mul, reach) { if (g.p && g.p.st.weak) mul = (mul === undefined || mul === null ? 1 : mul) * AF.weak; return st0.call(g, e, wd, w, mul, reach); };

  // ------------------------------------------------------------------ a spat web rots away
  var sim0 = g.sim; if (sim0) g.sim = function (dt) { var r = sim0.apply(g, arguments);
    try { var F = g.F, P = F && F.perils, t = now(), i; if (P) for (i = 0; i < P.length; i++) { var q = P[i]; if (q.until && !q.gone && t > q.until) { q.gone = 1; if (q.prop) q.prop.broken = true; } } } catch (er) { err(er); } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
