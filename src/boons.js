/* CRIMES OF YORE: v0.35. What the new talents do.
   The tree itself (names, tiers, who may learn what) is in talents.js. Here are the effects of the third vein of each bough and of the
   fifth tier, and the four new skills a talent can give: War Cry, Whirlwind, Vanish and Unbinding. A skill sits with your spells, is
   used like one (the number keys), and costs Focus. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  function tal(id) { return g.tal ? g.tal(id) : 0; }
  function pick(id, a) { return a[tal(id)] || a[0]; }

  D.TECHS = {
    warcry: { id: 'warcry', tech: 1, n: 'War Cry', fp: 5, col: '#e06060', d: 'All within four paces are staggered; the weaker of them run.', r: 4, stun: 1.2, fear: 5 },
    whirlwind: { id: 'whirlwind', tech: 1, n: 'Whirlwind', fp: 4, col: '#e0b060', d: 'Strike everything within reach for four fifths of a blow.', share: 0.8 },
    vanish: { id: 'vanish', tech: 1, n: 'Vanish', fp: 8, col: '#70d0a0', d: 'Everything forgets it saw you.', r: 11, blind: 3 },
    nova: { id: 'nova', tech: 1, n: 'Unbinding', fp: 9, col: '#80a0ff', d: 'A ring of force strikes and staggers everything within three paces.', r: 3, stun: 0.8, pow: 1.4 }
  };

  // ------------------------------------------------------------------ what you are
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !p.talents) return r;
    var wc = tal('wardcraft'); if (wc && d.aegis) d.aegis = Math.round(d.aegis * [1, 1.15, 1.3, 1.5][wc]);
    var th = tal('thrift'), k;
    if (g.spells) { if (th) g.spells = g.spells.map(function (s) { if (s.hp || !s.fp) return s; var c = Object.create(s); c.fp = Math.max(1, Math.round(s.fp * [1, 0.92, 0.84, 0.75][th])); return c; });   /* whole points: other rules round the cost of a spell, and a fraction would be rounded back up */
      for (k in D.TECHS) if (tal(k) && !g.spells.some(function (s) { return s.id === k; })) g.spells = g.spells.concat([D.TECHS[k]]); }
    return r; };

  // ------------------------------------------------------------------ what reaches you
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p; if (!p || !p.talents || g.god || !g.run || g.run.over) return hurt0.apply(g, arguments);
    var blow = dt !== 'dot' && dt !== 'self' && dmg < 9000 && !!src && (typeof src === 'object' || /^Killed by /.test(String(src))), ts = tal('thickskin');
    if (blow && ts && dmg > 1) dmg = Math.max(1, dmg * 2 / 3, dmg - ts);   /* never more than a third of the blow: in the first cells, where blows are small, it would otherwise be worth more than any armour */
    var h0 = p.hp, r = hurt0.call(g, dmg, src, dt), sw = tal('secondwind');
    if (sw && blow && !g.run.over && p.hp > 0 && p.hp < h0 && p.hp < p.d.maxHp * 0.25 && g.F && p.windAt !== g.F.id) { p.windAt = g.F.id; g.heal(p.d.maxHp * [0, 0.15, 0.25, 0.35][sw]); g.text(p, 'second wind', '#a0e0a0', true); g.log('You get your second wind.', '#a0e0a0'); }
    return r; };
  g.woeGuard = function () { return [1, 0.8, 0.6, 0.4][tal('constitution')] || 1; };
  g.venomBite = function (base) { return [base, 0.5, 0.6, 0.75][tal('poisoner')] || base; };

  // ------------------------------------------------------------------ what you do to them
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { o = o || {}; var p = g.p; if (!e || e.dead || !p || !p.talents || o.ally || o.dot || o.cleft || e === p) return hit0.call(g, e, dmg, dt, o);
    var st = e.st || {}, un = (o.melee && e._wasUnaware) || (o.shot && (e.aware < 2 || st.sleep)) || (p.unseen && (o.melee || o.shot));
    if (o.melee || o.shot) {
      var op = tal('opportunist'); if (op && (st.bleed || st.poison || st.slow || st.stun || st.exposed)) dmg *= [1, 1.08, 1.16, 1.25][op];
      var cg = tal('coupdegrace'); if (cg && e.hp < e.maxHp / 3) dmg *= [1, 1.15, 1.3, 1.45][cg];
      if (un) { var am = tal('ambush'); if (am) dmg *= [1, 1.2, 1.4, 1.6][am]; if (tal('cutthroat') && !o.crit) { dmg *= p.d.critMul || 1.6; o.crit = true; } if (p.unseen) { p.unseen = 0; if (!e._wasUnaware && o.melee) { g.status(e, 'slow', 6); g.text(e, 'hamstrung', '#c0a0ff'); } } } }
    e.byMagic = o.magic ? 1 : 0;
    var r = hit0.call(g, e, dmg, dt, o);
    if (o.magic && !e.dead && !g.plainFights) { var hx = tal('hexcraft'); if (hx && g.rng() < [0, 0.12, 0.24, 0.36][hx]) { g.status(e, 'hexed', 8); g.text(e, 'hexed', '#c090ff'); } }
    return r; };
  var kill0 = g.kill; g.kill = function (e) { var bled = e && e.st && e.st.bleed, mag = e && e.byMagic, mine = e && e.lastBy !== 'ally' && !e.tame && !e.boonDone, r = kill0.apply(g, arguments), p = g.p;
    if (!mine || !p || !p.talents || !e.def || g.run.over) return r; e.boonDone = 1;
    if (bled && tal('bloodbath')) g.heal(p.d.maxHp * 0.04);
    var so = tal('soultithe'); if (so && mag) p.fp = Math.min(p.d.maxFp, p.fp + [0, 2, 4, 6][so]);
    var sc = tal('scrounging'); if (sc && !g.plainFights && g.rng() < [0, 0.06, 0.12, 0.18][sc]) { var k = ['rag', 'bread', 'bandage'][Math.floor(g.rng() * 3)], it = g.mkItem(k, {}); if (it && g.dropAt) { g.dropAt(it, e.x, e.y); g.log('The ' + e.def.n + ' had a ' + (k === 'bread' ? 'crust' : k) + ' on it.', '#70d0a0'); } }
    return r; };

  // ------------------------------------------------------------------ venom, bandages, afflictions that pass
  var dip0 = g.dip; if (dip0) g.dip = function (it) { var p = g.p, w = p && p.eq.weapon, z0 = w ? w.poisoned || 0 : 0, r = dip0.apply(g, arguments), po = tal('poisoner'); if (po && w && (w.poisoned || 0) > z0) w.poisoned = Math.round(z0 + (w.poisoned - z0) * [1, 1.34, 1.67, 2][po]); return r; };
  var take0 = g.take; g.take = function (it) { var ap = tal('apothecary'), p = g.p; if (ap && it && it.k === 'bandage' && p && !g.shop && p.inv.indexOf(it) >= 0 && g.binding) g.heal([0, 3, 6, 10][ap]); return take0.apply(g, arguments); };
  var use0 = g.useItem; g.useItem = function (it) { if (!it || it.k !== 'bandage') return use0.apply(g, arguments); var r = use0.apply(g, arguments), a = g.p && g.p.act; if (r !== false && a && a.fn && !a.bound) { a.bound = 1; var fn0 = a.fn; a.fn = function () { g.binding = 1; try { return fn0.apply(this, arguments); } finally { g.binding = 0; } }; } return r; };
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p; if (!p || !p.talents || !g.run || g.run.over) return r;
    var ap = tal('apothecary'); if (ap && p.woes && g.woeList) g.woeList().forEach(function (q) { if (q.def.dur && !q.def.doom) q.s.t += dt * [0, 0.18, 0.43, 0.82][ap]; });
    var cl = tal('clotting'), b = p.st && p.st.bleed; if (cl && b && !b.heavy && (b.age || 0) >= [0, 30, 15, 8][cl]) { g.cure('bleed'); g.log('The wound closes by itself.', '#a0e0a0'); }
    return r; };

  // ------------------------------------------------------------------ the skills
  function near(r) { var p = g.p; return g.foes.filter(function (e) { return !e.dead && !e.tame && g.hostile(e) && g.dist(e, p) <= r; }); }
  g.techNear = near;
  function blow() { var p = g.p, wd = g.weaponDef(), w = p.eq.weapon, a = p.d.a || {}; return g.rng.int(wd.dmg[0], wd.dmg[1]) + (w ? w.ench || 0 : 0) + ((wd.finesse ? Math.max(a.str || 5, a.acu || 5) : (a.str || 5)) - 5) * 0.6 + p.lvl * 0.35; }
  var DO = {
    warcry: function (T) { var p = g.p, n = 0; near(T.r).forEach(function (e) { n++; if (e.def.boss) { g.status(e, 'stun', T.stun * 0.4); return; } g.status(e, 'stun', T.stun); e.wind = 0; if ((e.def.lv || 1) <= p.lvl - 2 || e.hp < e.maxHp * 0.4) g.status(e, 'fear', T.fear); });
      g.noise(14); g.text(p, 'WAR CRY', '#e06060', true); if (g.shake) g.shake(5); g.fx.push({ k: 'boom', x: p.x, y: p.y, r: T.r, c: '#e06060', t: 0.3, T: 0.3 }); if (A.clang) A.clang('warCry'); g.log(n ? 'You roar, and they falter.' : 'You roar at nothing.', '#e06060'); },
    whirlwind: function (T) { var p = g.p, wd = g.weaponDef(), reach = (wd.reach || 1.15) + 0.55, n = 0; near(reach).forEach(function (e) { n++; e._wasUnaware = e.aware < 2 || !!e.st.sleep; g.hit(e, Math.max(1, blow() * T.share), wd.dt || 'slash', { melee: 1 }); });
      A.sfx('swing'); g.noise(6); g.fx.push({ k: 'boom', x: p.x, y: p.y, r: reach, c: '#e0b060', t: 0.18, T: 0.18 }); p.spin = 0.25; if (!n) g.log('Your weapon turns through empty air.'); },
    vanish: function (T) { var p = g.p; g.foes.forEach(function (e) { if (e.dead || e.tame || g.dist(e, p) > T.r) return; if (e.def.boss) { g.status(e, 'blind', T.blind * 0.4); return; } e.aware = 0; e.wind = 0; e.tgtA = null; g.status(e, 'blind', T.blind); });
      p.unseen = 1; g.burst(p.x, p.y, '#506058', 16); g.text(p, 'vanished', '#70d0a0', true); g.log('You are not where they were looking.', '#70d0a0'); },
    nova: function (T) { var p = g.p, pw = (p.d.spell || 4) + p.lvl * 0.8; near(T.r).forEach(function (e) { g.hit(e, pw * T.pow, 'magic', { magic: 1 }); if (!e.dead && !e.def.boss) { g.status(e, 'stun', T.stun); e.wind = 0; } });
      A.sfx('cast'); g.noise(8); if (g.shake) g.shake(4); g.fx.push({ k: 'boom', x: p.x, y: p.y, r: T.r, c: '#80a0ff', t: 0.3, T: 0.3 }); }
  };
  var cast0 = g.cast; g.cast = function (i) { var p = g.p, sp = g.spells && g.spells[i];
    if (sp && sp.tech) { if (p.fp < sp.fp) { g.log('You have not the Focus.', '#80a0ff'); return false; } return g.act(sp.id === 'nova' ? 'cast' : 'equip', 0.35, function () { if (p.fp < sp.fp) return; p.fp -= sp.fp; DO[sp.id](sp); }); }
    if (sp && !sp.hp && p.fp < sp.fp && tal('overchannel') && !p.st.confuse && !p.act) { var fp0 = p.fp, hp0 = p.hp, cost = (sp.fp - p.fp) * 2; if (p.hp > cost + 1) { p.hp -= cost; p.fp = sp.fp + 0.001; var r = cast0.apply(g, arguments); if (r === false) { p.hp = hp0; p.fp = fp0; } else { g.text(p, '-' + Math.round(cost), '#c090ff'); g.log('You pay the rest in life.', '#c090ff'); } return r; } }
    return cast0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
