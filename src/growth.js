/* CRIMES OF YORE — how a convict grows, for now.
   Levels are out of the game until they are redesigned (see docs/LEVELING_NOTES.md). What is left:
     - attributes rise by exercise, as before; skills rise by use, as before;
     - but a skill is not known at all until its book is read. Your trade's books start in your pack, unidentified;
     - every one of the 36 skills has a book (rare, less rare the higher you climb) and a scroll (one use: mastery for
       a minute and a half);
     - wands: the full old set, with charges. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, clamp = COY.clamp;
  function I(k, cls, n, o) { o.id = k; o.k = k; o.cls = cls; o.n = n; if (o.p === undefined) o.p = 0; if (o.w === undefined) o.w = 1; if (o.cost === undefined) o.cost = 10; D.ITEMS[k] = o; return o; }

  // ------------------------------------------------------------------ no levels
  g.gainXp = function (n) { if (g.p) g.p.xp += n; };       // kept as a tally of what you have survived; it buys nothing
  g.xpNeed = function () { return Infinity; };

  // spells and skills were winning fights on their own: spell power is cut, and a scroll lends less
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments); if (g.p && g.p.d && g.p.d.spell) g.p.d.spell *= D.SPELL_POWER || 1; return r; };
  // ------------------------------------------------------------------ a book and a scroll for every skill
  var dupe = {}; D.SKILL_LIST.forEach(function (s) { dupe[s.n] = (dupe[s.n] || 0) + 1; });
  D.skillTitle = function (s) { return s.n + (dupe[s.n] > 1 ? ' (' + (s.school.id === 'melee' ? 'blade' : s.school.id === 'ranged' ? 'bow' : s.school.n.toLowerCase()) + ')' : ''); };
  D.SKILL_LIST.forEach(function (s) {
    var wiz = /Wizardry/.test(s.n), b = D.ITEMS['book_' + s.id] || I('book_' + s.id, 'book', (wiz ? 'spellbook of ' : 'manual of ') + D.skillTitle(s), { sk: s.id, cost: 200, w: 3 });
    b.p = 1; b.sk = s.id;
    I('sc_' + s.id, 'scroll', D.skillTitle(s), { skillScroll: s.id, cost: 70, p: 0.55, w: 0.2 });
  });
  D.LOOKS.book = ['mouldy', 'vellum', 'iron-bound', 'bloodstained', 'singed', 'damp', 'gilded', 'chained', 'worm-eaten', 'calfskin', 'ash-grey', 'water-stained', 'brass-cornered', 'stitched', 'tar-black', 'bone-clasped', 'faded', 'wax-sealed', 'pocket', 'heavy', 'dog-eared', 'salt-crusted', 'tallow-spotted', 'red-edged', 'thumbed', 'cracked', 'ribboned', 'nailed-shut', 'moth-eaten', 'scorched', 'lead-backed', 'hide-bound', 'smoke-yellowed', 'split-spined', 'ink-blotted', 'cobwebbed', 'tooth-marked', 'pressed', 'rat-gnawed', 'weeping', 'blind-stamped', 'slim', 'swollen', 'knotted', 'limp', 'oak-boarded', 'snakeskin', 'foxed', 'unbound', 'velvet', 'tin-cased', 'blackletter', 'gutted', 'two-clasp', 'green-edged', 'palimpsest', 'warped', 'hand-sewn', 'margin-scrawled', 'quarto'];
  // What a sentence could plausibly have known. Two to four trades each; the rest are greyed out on the creation screen. (The game itself will run any pairing.)
  D.KNOW_FOR = { spy_snitch: ['rogue', 'ranged', 'acuity', 'barter'], war_criminal: ['melee', 'ranged', 'acuity'], wildling_barbarian: ['melee', 'ranged', 'fishing'], anarchist: ['elem', 'rogue', 'melee', 'ranged'], saboteur: ['rogue', 'elem', 'ranged', 'acuity'],
    blood_magician: ['death', 'elem'], atheist: ['elem', 'acuity', 'melee', 'barter'], extortioner: ['barter', 'melee', 'rogue'], perjurer: ['barter', 'rogue', 'acuity'], bribable: ['barter', 'rogue'],
    substance_addict: ['rogue', 'barter', 'fishing'], supplier_dealer: ['barter', 'rogue', 'ranged'], polonium: ['rogue', 'acuity', 'barter'], plutonium: ['rogue', 'acuity', 'elem', 'barter'],
    armed_robber: ['melee', 'ranged', 'rogue'], soul_stealer: ['death', 'elem', 'rogue'], racketeer: ['barter', 'melee', 'rogue'],
    adulterer: ['barter', 'rogue', 'acuity'], homosexual: ['barter', 'rogue', 'melee', 'fishing'], witch: ['death', 'elem', 'acuity'],
    manslaughterer: ['melee', 'ranged', 'fishing'], assassin: ['rogue', 'ranged', 'acuity'], animal_abuser: ['melee', 'ranged', 'fishing'],
    mental_handicap: ['fishing', 'melee'], drunkard: ['fishing', 'melee', 'barter'], drug_addict: ['fishing', 'rogue', 'barter'] };
  D.knowFor = function (leafId) { return D.KNOW_FOR[leafId] || D.SCHOOLS.map(function (q) { return q.id; }); };
  // Two books, no more: the heart of the trade, and either what the crime taught or one more page of the trade. Everything else is found.
  D.CORE_BOOK = { rogue: 'stalking', death: 'blood', melee: 'critchance', ranged: 'penetration', barter: 'dealing' };
  D.startBooks = function (leafId, schoolId) { var sch = D.school(schoolId), leaf = D.crimeLeaf(leafId), ids = sch.skills.map(function (q) { return q.id; }), h = COY.hashStr(leafId + '/' + schoolId), core = D.CORE_BOOK[schoolId] || ids[h % ids.length], out = [core], k, rest;
    for (k in (leaf.sk || {})) if (out.length < 2 && k !== core && D.ITEMS['book_' + k]) out.push(k);
    if (out.length < 2) { rest = ids.filter(function (q) { return q !== core; }); if (rest.length) out.push(rest[(h >>> 5) % rest.length]); } return out; };
  g.ownBooks = function () { return D.startBooks(g.leaf.id, g.school.id); };

  var start0 = g.start;
  g.start = function () {
    var r = start0.apply(g, arguments), p = g.p; p.lvl = 1; p.skillBuff = {};
    g.rng.shuffle(g.ownBooks()).forEach(function (id) { var it = g.mkItem('book_' + id, { buc: 0 }); it.buc = 0; it.bknown = true; it.own = 1; it.id = false; g.give(it, true); });
    return r;
  };
  var study0 = g.study;
  g.study = function (it) {
    var d = D.ITEMS[it.k], p = g.p; if (!(d.cls === 'book' && it.own)) return study0.apply(g, arguments);
    g.learn(it); g.take(it); var s = p.skills[d.sk] = p.skills[d.sk] || { lv: 0, xp: 0 };       // your own trade never bites you
    if (s.lv < 1) { g.setSkill(d.sk, 1); g.log('It comes back as you read. You have the skill of ' + D.skillTitle(D.SKILLS[d.sk]) + '.', '#ffd060'); } else { g.train(d.sk, 80); g.log('You deepen your ' + D.SKILLS[d.sk].n + '.', '#ffd060'); }
    A.sfx('level'); g.exercise('int', 0.5);
  };
  // a scroll lends a skill: mastery for a short while, then gone
  // a skill you have never been taught does not grow by fumbling at it
  var train0 = g.train; g.train = function (id, xp) { var sk = g.p && g.p.skills[id]; if (!sk || sk.lv < 1) return; return train0.apply(g, arguments); };
  var skill0 = g.skill;
  g.skill = function (id) { var b = g.p && g.p.skillBuff && g.p.skillBuff[id]; return b ? Math.min(10, skill0(id) + b.lv) : skill0(id); };
  var read0 = g.read;
  g.read = function (it) {
    var d = D.ITEMS[it.k], p = g.p; if (!d.skillScroll) return read0.apply(g, arguments);
    A.sfx('cast'); if ((g.flag('wildling') && g.rng() < 0.5) || g.rng() < g.attrNeg('moronic') * 0.14) { g.take(it); g.log('The letters crawl. You cannot make it out, and the scroll crumbles.', '#ff9060'); return; }
    g.take(it); g.learn(it); g.exercise('int', 0.2); var S = D.SKILLS[d.skillScroll], lv = it.buc > 0 ? 5 : it.buc < 0 ? 2 : 4, T = it.buc > 0 ? 120 : it.buc < 0 ? 40 : 90;
    p.skillBuff = p.skillBuff || {}; p.skillBuff[S.id] = { lv: lv, t: T }; g.recalc(); g.burst(p.x, p.y, '#ffe9a0', 14);
    g.log('The words burn off the page and into you. For ' + T + ' breaths you have ' + D.skillTitle(S) + ' as a master has it' + (it.buc < 0 ? ', or near enough. The scroll was cursed.' : '.'), '#ffd060');
  };
  var sim0 = g.sim;
  g.sim = function (dt) {
    sim0.apply(g, arguments); var p = g.p, k, ch = false; if (!p || !p.skillBuff) return;
    for (k in p.skillBuff) { p.skillBuff[k].t -= dt; if (p.skillBuff[k].t <= 0) { delete p.skillBuff[k]; ch = true; g.log('What the scroll lent you of ' + D.SKILLS[k].n + ' drains away.', '#a8a0b0'); } }
    if (ch) g.recalc();
  };
  // books are scarce at the bottom and less so near the sky; wands a little commoner than they were
  var rand0 = g.randItem;
  g.randItem = function (cls, tierAdd) { D.CLASS_W.book = 0.3 + (g.area ? g.area.tier : 0) * 0.1; D.CLASS_W.wand = 5.5; return rand0.apply(g, arguments); };

  // ------------------------------------------------------------------ wands
  I('w_light', 'wand', 'light', { cost: 80, p: 8, ch: [8, 14] }); I('w_secret', 'wand', 'secret door detection', { cost: 120, p: 5, ch: [8, 14] }); I('w_create', 'wand', 'create monster', { cost: 160, p: 4, ch: [8, 14] });
  I('w_enlight', 'wand', 'enlightenment', { cost: 120, p: 3, ch: [8, 14] }); I('w_lock', 'wand', 'locking', { cost: 120, p: 3 }); I('w_probe', 'wand', 'probing', { cost: 120, p: 3 });
  I('w_speed', 'wand', 'speed monster', { cost: 120, p: 4 }); I('w_undead', 'wand', 'undead turning', { cost: 120, p: 4 }); I('w_cancel', 'wand', 'cancellation', { cost: 180, p: 3 });
  I('w_invis', 'wand', 'make invisible', { cost: 120, p: 3 }); I('w_death', 'wand', 'death', { cost: 500, p: 0.4, tier: 10, ch: [1, 3] }); I('w_wish', 'wand', 'wishing', { cost: 900, p: 0.25, tier: 14, ch: [1, 1] });
  D.LOOKS.wand = D.LOOKS.wand.concat(['hazel', 'lead', 'ivory', 'horn', 'pewter', 'jade', 'bog-oak', 'silver', 'coral', 'tin', 'ash', 'marble', 'thorn', 'whalebone', 'yew', 'amber', 'slate', 'gold', 'rowan', 'bronze', 'quartz', 'willow', 'basalt', 'bamboo', 'rusted', 'pearl-handled'].filter(function (x) { return D.LOOKS.wand.indexOf(x) < 0; }));
  D.WANDS = Object.keys(D.ITEMS).filter(function (k) { return D.ITEMS[k].cls === 'wand'; });
  var mk0 = g.mkItem;
  g.mkItem = function (k) { var it = mk0.apply(g, arguments), d = D.ITEMS[it.k]; if (d && d.ch && g.rng) it.charges = g.rng.int(d.ch[0], d.ch[1]); return it; };
  var zap0 = g.zap;
  g.zap = function (it) {
    var p = g.p, F = g.F, k = it.k, c0 = it.charges, t = g.foesAhead(10), e = t[0], pw = 10 + (g.area.tier || 0) * 1.2 + g.attr('int'), i, n = F.n;
    zap0.apply(g, arguments); if (!(it.charges < c0)) return;
    switch (k) {
      case 'w_light': for (var y = Math.floor(p.y) - 10; y <= p.y + 10; y++) for (var x = Math.floor(p.x) - 10; x <= p.x + 10; x++) if (x >= 0 && y >= 0 && x < n && y < n && Math.hypot(x - p.x, y - p.y) < 10 && F.los(p.x, p.y, x + 0.5, y + 0.5)) F.seen[y * n + x] = 1;
        g.foes.forEach(function (f) { if (!f.dead && g.dist(f, p) < 6 && F.los(p.x, p.y, f.x, f.y)) g.status(f, 'stun', 2); }); g.burst(p.x, p.y, '#fff8d0', 26); g.look(); g.log('White light, everywhere at once. The room has no corners left to hide in.', '#fff0a0'); break;
      case 'w_secret': g.searchAround(12, true); g.log('The wand shivers toward what is hidden.', '#a0e0a0'); break;
      case 'w_create': var sp = g.spotNear(2, 4); if (sp) { var id = g.rng.weighted(F.def.foes, function (f) { return f[1]; })[0]; if (D.FOES[id] && D.FOES[id].boss) id = F.def.foes[0][0]; var ne = g.spawnFoe(id, sp.x, sp.y, {}); if (ne) { ne.aware = 2; g.burst(sp.x, sp.y, '#c090ff', 14); g.log('The air folds, and ' + (ne.def.n ? 'a ' + ne.def.n : 'something') + ' steps out of the fold.', '#ff9060'); } } break;
      case 'w_enlight': p.inv.forEach(function (q) { q.bknown = true; }); var bad = D.NEGS.filter(function (q) { return !q.kind && p.neg[q.id] > 0; }).map(function (q) { return D.negLabel(q, p.neg[q.id]).toLowerCase(); });
        g.log('You see yourself plainly. Luck ' + (p.luckV > 0 ? '+' : '') + p.luckV + '. ' + (bad.length ? 'In the flesh: ' + bad.join(', ') + '. ' : 'The flesh is sound. ') + 'You know which of your things are blessed and which are cursed.', '#a0d0ff'); break;
      case 'w_lock': if (e && !e.def.boss) { g.status(e, 'stun', 7); g.log('Unseen iron closes on the ' + e.def.n + '. It cannot move.', '#a0d0ff'); } else { var shut = 0; for (i in F.doors) { var dr = F.doors[i]; if (dr.state === 'open' && dr.found && Math.hypot(dr.x + 0.5 - p.x, dr.y + 0.5 - p.y) < 6 && !(Math.floor(p.x) === dr.x && Math.floor(p.y) === dr.y)) { dr.state = 'locked'; shut++; } } if (shut) { A.sfx('gate'); g.look(); g.log(shut > 1 ? 'Doors slam and lock themselves.' : 'A door slams and locks itself.', '#a0d0ff'); } else g.log('Something clicks, nowhere in particular.'); } break;
      case 'w_probe': if (e) { e.probed = 1; g.log('The ' + e.def.n + ': ' + Math.ceil(e.hp) + ' of ' + Math.ceil(e.maxHp) + ' health, strikes for ' + e.def.dmg[0] + ' to ' + e.def.dmg[1] + (e.def.tags ? '; ' + e.def.tags.split(' ').filter(function (q) { return q; }).join(', ') : '') + (e.def.lore ? '. ' + e.def.lore : '.'), '#a0d0ff'); } else g.log('The wand has nothing to tell you about empty air.'); break;
      case 'w_speed': if (e) { g.status(e, 'haste', 25); e.st.slow && delete e.st.slow; g.log('The ' + e.def.n + ' blurs. That was a mistake.', '#ff9060'); } else { g.status(p, 'haste', 30); g.log('The wand has no one else to quicken, so it quickens you.', '#a0e0a0'); } break;
      case 'w_undead': var und = t.filter(function (f) { return /undead/.test(f.def.tags || ''); }); und.forEach(function (f) { g.hit(f, pw * 2.2, 'holy', { magic: 1 }); if (!f.dead) g.status(f, 'fear', 10); }); g.log(und.length ? 'The dead remember they are dead, and recoil.' : 'A smell of grave earth, and nothing else.', und.length ? '#fff0a0' : '#a8a0b0'); break;
      case 'w_cancel': if (e && !e.def.boss) { var d2 = D.sheetOn ? D.sheetOn(e.def) : Object.create(e.def); d2.dmg = [Math.max(1, Math.round(e.def.dmg[0] * 0.5)), Math.max(1, Math.round(e.def.dmg[1] * 0.5))]; d2.ab = null; e.def = d2; e.st = {}; e.cancelled = 1; g.burst(e.x, e.y, '#d0d0d0', 12); g.log('Whatever made the ' + e.def.n + ' more than meat goes out of it.', '#a0d0ff'); } else g.log(e ? 'The ' + e.def.n + ' shrugs it off.' : 'The wand unmakes a little of the air.'); break;
      case 'w_invis': g.status(p, 'invis', 45); g.log('You look down and your hands are not there.', '#a0d0ff'); break;
      case 'w_death': if (!e) g.log('The ray finds no one, and the stone it touches goes grey.'); else if (e.def.boss || /undead|construct/.test(e.def.tags || '')) { g.hit(e, pw * 3, 'dark', { magic: 1 }); g.log(/undead/.test(e.def.tags || '') ? 'You cannot kill what is not alive. It hurts it, though.' : 'The ' + e.def.n + ' is too much to simply stop. It staggers.', '#c090ff'); } else { g.log('The ' + e.def.n + ' is dead before it understands.', '#c090ff'); g.hit(e, 99999, 'dark', { magic: 1 }); } break;
      case 'w_wish': p.hp = p.d.maxHp; p.fp = p.d.maxFp; p.venom = 0; ['poison', 'sick', 'burn', 'bleed', 'rad', 'confuse', 'blind', 'slow'].forEach(function (q) { delete p.st[q]; }); p.inv.forEach(function (q) { if (q.buc < 0) { q.buc = 0; q.bknown = true; } }); if (g.freeIrons) g.freeIrons('The irons fall off you.');
        var wk = { melee: 'longsword', ranged: 'bow', death: 'skullstaff', elem: 'staff' }[g.school.id] || 'plate', gift = g.lootify ? g.lootify(g.mkItem(D.ITEMS[wk] ? wk : 'longsword', { buc: 1 }), 40, 0, 3) : g.mkItem('longsword', { buc: 1 }); gift.unid = 0; gift.id = true; gift.bknown = true; g.give(gift, true); g.luck(2); g.recalc(); A.sfx('level'); g.burst(p.x, p.y, '#ffe9a0', 30);
        g.log('You wish, and for once something is listening. You are whole, your curses are lifted, and ' + g.itemName(gift) + ' is in your hands.', '#ffd060'); break;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
