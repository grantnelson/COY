/* CRIMES OF YORE — loot.js: loot in the Diablo II manner. No uniques: everything is a base item, a rarity, and rolled
   affixes named by prefix and suffix. Better affix tiers are rarer and gated by item level, each value is rolled
   low-skewed inside its tier, so a perfect piece is all but impossible. Armour comes in a man's and a woman's cut,
   and gear dropped by the very small or the very large is sized for them and will not fit you. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game; if (!g || !g.mkItem) return;
  function I(k, cls, n, o) { o.id = k; o.k = k; o.cls = cls; o.n = n; D.ITEMS[k] = o; }
  I('harness', 'armor', 'leather harness', { slot: 'body', ac: 2, w: 2, cost: 70, tier: 3, p: 3 });
  I('corset', 'armor', 'boned corset', { slot: 'body', ac: 2, w: 2, cost: 110, tier: 6, p: 3, cha: 1 });
  I('silks', 'armor', 'corded silks', { slot: 'body', ac: 1, w: 1, cost: 90, tier: 5, p: 3, cha: 1 });
  I('warplate', 'armor', 'war-maiden plate', { slot: 'body', ac: 5, w: 9, cost: 320, tier: 12, p: 2, noisy: 1 });
  // [man's name, woman's name]: the same item, cut for whoever holds it
  D.CUT = { rags: ['prison rags', 'torn prison wrap'], leather: ['leather jerkin', 'leather bodice'], robe: ['robe', 'open robe'], finecoat: ['fine coat', 'laced bustier'], furs: ['furs', 'fur wrap'], chain: ['chain hauberk', 'chain halter'], plate: ['plate harness', 'plate corselet'], harness: ['gladiator harness', 'strapped leather harness'], corset: ["ringmaster's waistcoat", 'mistress corset'], silks: ['corded loin-silks', 'corded silks'], warplate: ['champion plate', 'war-maiden plate'] };
  D.LOOT_LOOK = { rags: { fit: 1 }, leather: { fit: 8 }, finecoat: { fit: 10 }, chain: { fit: 9 }, hazard: { fit: 11 }, plate: { fit: 5 }, furs: { fit: 6 }, robe: { fit: 7 }, harness: { garb: 'armor', fit: 3, top: [44, 32, 38], own: 1 }, corset: { garb: 'fine', fit: 3, top: [34, 26, 34], own: 1 }, silks: { garb: 'tunic', fit: 4, top: [130, 30, 54], own: 1 }, warplate: { garb: 'plate', fit: 5, own: 1 } };
  I('nightsilks', 'armor', 'night silks', { slot: 'body', ac: 1, w: 1, cost: 140, tier: 8, p: 2, cha: 1, stealth: 0.1 });
  I('bloodcorset', 'armor', 'blood-laced corset', { slot: 'body', ac: 3, w: 3, cost: 190, tier: 10, p: 2, cha: 2 });
  I('chainharness', 'armor', 'chain-link harness', { slot: 'body', ac: 3, w: 5, cost: 150, tier: 7, p: 3, noisy: 1 });
  I('hidewrap', 'armor', 'beast-hide wrap', { slot: 'body', ac: 2, w: 3, cost: 60, tier: 4, p: 3, warm: 8 });
  I('cultrobe', 'armor', 'slit cult robe', { slot: 'body', ac: 1, w: 2, cost: 120, tier: 6, p: 3, focus: 16 });
  I('boneplate', 'armor', 'bone-mail', { slot: 'body', ac: 4, w: 7, cost: 240, tier: 10, p: 2 });
  D.CUT.nightsilks = ['night-silk sash', "widow's strings"]; D.CUT.bloodcorset = ["duelist's vest", 'blood-laced corset']; D.CUT.chainharness = ['chain baldric', 'chain-link harness']; D.CUT.hidewrap = ['beast-hide kilt', 'beast-hide wrap']; D.CUT.cultrobe = ['cultist robe', 'slit cult robe']; D.CUT.boneplate = ['bone hauberk', 'bone-mail corselet'];
  D.LOOT_LOOK.nightsilks = { garb: 'tunic', fit: 4, top: [22, 18, 26] }; D.LOOT_LOOK.bloodcorset = { garb: 'fine', fit: 3, top: [124, 18, 34] }; D.LOOT_LOOK.chainharness = { garb: 'armor', fit: 2, top: [150, 154, 166] }; D.LOOT_LOOK.hidewrap = { garb: 'fur', fit: 6, top: [74, 58, 44] }; D.LOOT_LOOK.cultrobe = { garb: 'robe', fit: 7, top: [64, 14, 30], robe: [64, 14, 30] }; D.LOOT_LOOK.boneplate = { garb: 'plate', fit: 5, top: [214, 206, 180], legs: [190, 182, 160] };
  (function (c) { for (var k in c) D.LOOT_LOOK[k][c[k].length === 3 && k.indexOf('plate') < 0 ? 'fitCol' : 'metal'] = c[k]; })({ silks: [128, 22, 48], bloodcorset: [116, 12, 28], chainharness: [124, 128, 142], boneplate: [216, 208, 182], warplate: [84, 80, 98] });
  I('witchhat', 'armor', "witch's hat", { slot: 'head', ac: 0, cost: 20, p: 2, focus: 6, w: 1 }); I('strawhat', 'armor', 'straw hat', { slot: 'head', ac: 0, cost: 6, p: 3, w: 1 }); I('featherhat', 'armor', 'feathered hat', { slot: 'head', ac: 0, cost: 30, p: 2, cha: 1, w: 1 }); I('hoodcloak', 'armor', 'hooded cloak', { slot: 'cloak', ac: 1, cost: 40, p: 3, stealth: 0.2 , w: 3 });
  D.RARITY_L = [{ id: 'normal', n: '', col: '#d8d0c0', w: 1000 }, { id: 'magic', n: 'Magic', col: '#7090ff', w: 240, aff: [1, 2] }, { id: 'rare', n: 'Rare', col: '#ffe060', w: 46, aff: [3, 4] }, { id: 'exalted', n: 'Exalted', col: '#ff9040', w: 5, aff: [5, 6] }];
  // affix: [kind p/s, applies to (w weapon, a armour, j jewel), stat, tiers [[name, lo, hi], ...]] : tier t needs item level t*7
  D.AFFIXES = [
    ['p', 'w', 'ench', [['Jagged', 1, 1], ['Vicious', 2, 2], ['Cruel', 3, 4], ['Merciless', 5, 6], ['Godslaying', 7, 9]]], ['p', 'w', 'crit', [['Keen', 2, 4], ['Deadly', 5, 8], ["Assassin's", 9, 13], ["Executioner's", 14, 20]]], ['p', 'w', 'aspd', [['Quick', 3, 6], ['Swift', 7, 11], ['Lightning', 12, 18]]],
    ['p', 'a', 'ench', [['Sturdy', 1, 1], ['Strong', 2, 2], ['Glorious', 3, 4], ['Saintly', 5, 6], ['Godly', 7, 9]]], ['p', 'a', 'hp', [['Stout', 4, 8], ['Hale', 9, 16], ['Stalwart', 17, 28], ["Titan's", 29, 45]]], ['p', 'a', 'cha', [['Alluring', 1, 1], ['Seductive', 2, 2], ['Bewitching', 3, 3], ['Ruinous', 4, 5]]], ['p', 'aj', 'fp', [['Lucid', 3, 6], ['Arcane', 7, 12], ["Sorcerer's", 13, 22]]], ['p', 'j', 'crit', [['Sly', 1, 3], ['Wicked', 4, 7], ['Murderous', 8, 12]]],
    ['s', 'waj', 'str', [['of Strength', 1, 1], ['of the Ox', 2, 2], ['of the Giant', 3, 3], ['of the Titan', 4, 5]]], ['s', 'waj', 'spd', [['of Pace', 1, 1], ['of Haste', 2, 2], ['of the Wind', 3, 4]]], ['s', 'aj', 'end', [['of Vigor', 1, 1], ['of the Bear', 2, 2], ['of the Mammoth', 3, 4]]], ['s', 'waj', 'acu', [['of the Hawk', 1, 1], ['of the Eagle', 2, 3]]], ['s', 'aj', 'lck', [['of Luck', 1, 1], ['of Fortune', 2, 2], ['of the Gambler', 3, 4]]],
    ['s', 'aj', 'regen', [['of Mending', 1, 2], ['of Regrowth', 3, 5], ['of the Troll', 6, 9]]], ['s', 'a', 'stealth', [['of Dusk', 4, 8], ['of Shadows', 9, 15], ['of Night', 16, 24]]], ['s', 'a', 'warm', [['of the Hearth', 4, 8], ['of the Furnace', 9, 16]]], ['s', 'w', 'hp', [['of Blood', 3, 6], ['of the Leech', 7, 12], ['of the Vampire', 13, 20]]], ['s', 'j', 'hp', [['of Life', 5, 10], ['of the Heart', 11, 20], ['of the Colossus', 21, 34]]]
  ];
  var RN1 = ['Grim', 'Doom', 'Ash', 'Blood', 'Rune', 'Dread', 'Wraith', 'Storm', 'Bone', 'Plague', 'Gloom', 'Hex', 'Sin', 'Carrion', 'Viper', 'Raven'], RN2 = { w: ['Fang', 'Bite', 'Song', 'Thirst', 'Edge', 'Wound', 'Reaver', 'Spike'], a: ['Shroud', 'Hide', 'Carapace', 'Embrace', 'Mantle', 'Pelt', 'Ward', 'Lace'], j: ['Eye', 'Knot', 'Whorl', 'Gyre', 'Coil', 'Tear'] };
  var STAT_N = D.STAT_N = { ench: 'power', crit: '% critical', aspd: '% attack speed', hp: ' life', cha: ' allure', fp: ' focus', str: ' Strength', spd: ' Speed', end: ' Endurance', acu: ' Acuity', lck: ' Luck', regen: ' life per minute', stealth: '% stealth', warm: ' warmth' };
  function kindOf(def) { return def.cls === 'weapon' ? 'w' : def.cls === 'armor' ? 'a' : def.cls === 'ring' || def.cls === 'amulet' ? 'j' : ''; }
  // roll rarity and affixes onto an item. ilvl gates the tiers; mf (magic find, 0..1+) fattens the rare end
  g.lootify = function (it, ilvl, mf, force) {
    var def = D.ITEMS[it.k], kd = kindOf(def), rng = g.rng; if (!kd || it.rar !== undefined) return it; ilvl = ilvl || 1; mf = mf || 0;
    var R = D.RARITY_L, tot = 0, i, r, ri = 0; for (i = 0; i < R.length; i++) tot += R[i].w * (i ? 1 + mf * i + ilvl * 0.012 * i : 1); r = rng() * tot; for (i = 0; i < R.length; i++) { r -= R[i].w * (i ? 1 + mf * i + ilvl * 0.012 * i : 1); if (r <= 0) { ri = i; break; } } if (force !== undefined) ri = force;
    it.rar = ri; it.ilvl = ilvl; if (kd !== 'j') { if (g.rollQuality) g.rollQuality(it, ilvl); else { var qr = rng(); if (qr < 0.12) { it.qual = -1; it.ench -= 1; } else if (qr > 0.92) { it.qual = 1; it.ench += 1; } } }
    if (!ri) return it;
    var n = rng.int(R[ri].aff[0], R[ri].aff[1]), pool = D.AFFIXES.filter(function (a) { return a[1].indexOf(kd) >= 0 && (!a[4] || a[4](def)); })   /* v0.28: an affix may say which bases it belongs on (caster gear) */, used = {}, np = 0, ns = 0, sumQ = 0; it.mods = {}; it.aff = [];
    for (i = 0; i < n && pool.length; i++) {
      var cand = pool.filter(function (a) { return !used[a[2] + a[0]] && (ri > 1 || (a[0] === 'p' ? np < 1 : ns < 1)); }); if (!cand.length) break; var a = rng.pick(cand), maxT = Math.min(a[3].length, 1 + Math.floor(ilvl / 7)), tw = [], tt = 0, t;
      for (t = 0; t < maxT; t++) { tw.push(Math.pow(0.36, t)); tt += tw[t]; } r = rng() * tt; for (t = 0; t < maxT; t++) { r -= tw[t]; if (r <= 0) break; } t = Math.min(t, maxT - 1);
      var T = a[3][t], u = Math.pow(rng(), 2.4), val = Math.round(T[1] + (T[2] - T[1]) * u);    // skewed low: the top of a tier is a rare thing
      used[a[2] + a[0]] = 1; if (a[0] === 'p') np++; else ns++; if (a[2] === 'ench') it.ench += val; else it.mods[a[2]] = (it.mods[a[2]] || 0) + val;
      it.aff.push({ k: a[0], n: T[0], s: a[2], v: val, t: t + 1, of: a[3].length, q: (t + u) / a[3].length }); sumQ += (t + u) / a[3].length;
    }
    it.ql = it.aff.length ? sumQ / it.aff.length : 0; if (ri > 1) it.rn = rng.pick(RN1) + ' ' + rng.pick(RN2[kd]); it.id = true; return it;
  };
  g.lootDesc = function (it) { if (!it.aff || !it.aff.length) return ''; return it.aff.map(function (a) { return '+' + a.v + (a.s === 'ench' ? (D.ITEMS[it.k].cls === 'weapon' ? ' damage' : ' armour') : STAT_N[a.s]) + ' (' + a.n + ', tier ' + a.t + '/' + a.of + ')'; }).join(';  ') + '.  Roll quality ' + Math.round((it.ql || 0) * 100) + '%.'; };
  g.heroSize = function () { return 'M'; };
  g.sizeOfFoe = function (def) { if (def.rig !== 'human') return null; if ((def.P.h || 1) < 0.8) return ['S', def.race || def.n]; if (def.big) return ['L', def.race || def.n]; return null; };
  var nm0 = g.itemName, eq0 = g.equip, rc0 = g.recalc, ri0 = g.randItem, kl0 = g.kill, bc0 = g.baseCost, pr0 = g.price, give0 = g.give, sim0 = g.sim;
  g.itemName = function (it, plain) {
    var s = nm0(it, plain), def = D.ITEMS[it.k], cut = D.CUT[it.k], base = def.n, fem = g.p && g.p.neg && g.p.neg.gender === 1;
    if (cut) { var nb = cut[fem ? 1 : 0]; s = s.replace(base, nb); base = nb; }
    if (it.rar) { var pre = '', suf = ''; it.aff.forEach(function (a) { if (a.k === 'p' && !pre) pre = a.n; if (a.k === 's' && !suf) suf = a.n; }); s = s.replace(base, it.rar > 1 ? it.rn + ', ' + (pre ? pre.toLowerCase() + ' ' : '') + base + (suf ? ' ' + suf : '') : (pre ? pre + ' ' : '') + base + (suf ? ' ' + suf : '')); if (!plain) s += ' [' + D.RARITY_L[it.rar].n + ' ' + Math.round((it.ql || 0) * 100) + '%]'; }
    if (it.qual) s = s.replace(base, (g.qualWord ? g.qualWord(it) : it.qual < 0 ? 'crude' : 'superior') + ' ' + base);
    if (it.size) s = s.replace(base, it.sizeN + '-sized ' + base);
    return s;
  };
  g.equip = function (it) { var def = D.ITEMS[it.k]; if (!g.slotOf(it) && def.cls === 'armor' && it.size && it.size !== g.heroSize()) { g.log(it.size === 'S' ? 'The ' + g.itemName(it, true) + ' was made for something half your size. It will not go on.' : 'The ' + g.itemName(it, true) + ' was made for something twice your size. It hangs off you like a tent.', '#ff9060'); return false; } return eq0(it); };
  g.recalc = function () { rc0(); var p = g.p, d = p.d, m = { }, k, s; for (s in p.eq) { var it = p.eq[s]; if (it && it.mods) for (k in it.mods) m[k] = (m[k] || 0) + it.mods[k]; if (it && D.ITEMS[it.k].cha) m.cha = (m.cha || 0) + D.ITEMS[it.k].cha; }
    ['str', 'end', 'spd', 'acu', 'lck'].forEach(function (a) { if (m[a] && d.a) d.a[a] += m[a]; }); if (m.hp) d.maxHp += m.hp; if (m.end) d.maxHp += m.end * 6; if (m.fp) d.maxFp += m.fp; if (m.crit) d.crit += m.crit / 100; if (m.aspd) d.aspd *= 1 + m.aspd / 100; if (m.stealth) d.stealth += m.stealth / 100; if (m.warm) d.warm += m.warm; if (m.spd) d.speed *= 1 + m.spd * 0.04; d.cha = m.cha || 0; d.regenX = m.regen || 0;
    g.syncLook(); };
  // the body always shows what is worn: checked after every recalculation and once a frame, so no road to losing or gaining gear is missed
  g.syncLook = function () { var p = g.p; if (!p || !p.eq) return; var sig = g.SLOTS.map(function (q) { return p.eq[q] ? p.eq[q].k : ''; }).join() + '|' + (p.imbue || '') + (p.eq.offhand && p.eq.offhand.lit ? '|lit' : ''); if (p.model && p.eqSig !== undefined && p.eqSig !== sig) { p.eqSig = sig; g.relook(); } else p.eqSig = sig; };
  var up0 = g.update; if (up0) g.update = function () { var r = up0.apply(g, arguments); g.syncLook(); return r; };   // whatever changes what is worn, by any road, the body shows it at once
  var RA = COY.raster, lfc0 = RA.lookFromCfg; RA.lookFromCfg = function (cfg, eq) { var P = lfc0(cfg, eq), b = eq && eq.body, L = b && D.LOOT_LOOK[b.k], k; if (L) { for (k in L) if (k !== 'own') P[k] = Array.isArray(L[k]) ? L[k].slice() : L[k]; if (b.k === 'rags') { var cg = (D.crimeLeaf(cfg.crime).look || {}).garb; P.fit = cg === 'fine' ? 10 : cg === 'fur' ? 6 : 1; } if (cfg.neg.gender !== 1) delete P.fit; } else delete P.fit; if (eq && !b && cfg.neg.gender === 1) P.fit = 12; return P; };
  g.randItem = function (cls, tierAdd) { var it = ri0(cls, tierAdd); return g.lootify(it, (g.area ? g.area.tier : 0) * 1.4 + 2 + (tierAdd || 0), g.p && g.p.d && g.p.d.a ? Math.max(0, g.p.d.a.lck - 5) * 0.06 : 0); };
  g.baseCost = function (it) { return Math.round(bc0(it) * (1 + (it.rar || 0) * 0.9 + (it.ql || 0) * (it.rar || 0)) * (it.size ? 0.6 : 1)); };
  g.price = function (base, kind) { var v = pr0(base, kind), c = g.p && g.p.d ? g.p.d.cha || 0 : 0; return c ? Math.max(1, Math.round(v * (kind === 'sell' ? 1 + c * 0.04 : 1 - c * 0.04))) : v; };
  g.sim = function (dt) { sim0(dt); var p = g.p; if (p.d.regenX && p.hp > 0 && p.hp < p.d.maxHp) p.hp = Math.min(p.d.maxHp, p.hp + p.d.regenX / 60 * dt); };
  // what a creature drops: by its level, more from the afflicted and the great, and sized for the body that wore it
  var BASES = { w: null, a: null };
  g.lootDrop = function (e) {
    var def = e.def, rng = g.rng, ch = def.boss ? 1 : (e.fx ? 0.34 : 0.13) * (def.rig === 'human' ? 1 : 0.45) * (g.dropMul ? g.dropMul(e) : 1); if (rng() > ch) return null;
    var ilvl = def.lv + (g.F ? g.F.tier : 0) * 0.7 + (e.fx ? 4 : 0) + (def.boss ? 8 : 0), fem = g.p.neg.gender === 1, r = rng(), cls = r < 0.4 ? 'weapon' : r < 0.84 ? 'armor' : r < 0.93 ? 'ring' : 'amulet', lk0 = g.luckyTier ? g.luckyTier(cls) : 0, lim = ilvl + 2 + lk0, pool = Object.keys(D.ITEMS).filter(function (k) { var d = D.ITEMS[k]; return d.cls === cls && (d.tier || 0) <= lim && (!lk0 || !d.base || (d.tier || 0) > ilvl + 2) && !d.quest && k !== 'legendrod' && k !== 'rod'; }); if (!pool.length) return null;
    var it = g.mkItem(D.ARMS ? D.ARMS.pickBase(pool, lim) : rng.pick(pool)), sz = g.sizeOfFoe(def); if (cls === 'armor' && sz && rng() < 0.75) { it.size = sz[0]; it.sizeN = sz[1]; }
    g.lootify(it, ilvl, Math.max(0, g.p.d.a.lck - 5) * 0.06 + (e.fx ? 0.5 : 0) + (def.boss ? 2 : 0)); g.dropAt(it, e.x, e.y); if (it.rar > 1) g.log('Something ' + D.RARITY_L[it.rar].n.toLowerCase() + ' falls from the ' + e.n + '.', D.RARITY_L[it.rar].col); return it;
  };
  g.kill = function (e) { var was = e.dead, r = kl0.apply(g, arguments); if (!was && e.dead && !e.tame && !e.looted) { e.looted = 1; g.lootDrop(e); } return r; };
  if (give0) g.give = function (it, quiet) { var r = give0.apply(g, arguments); if (!quiet && r && r.aff && r.aff.length) g.log(g.lootDesc(r), D.RARITY_L[r.rar].col); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
