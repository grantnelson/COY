/* Crimes of Yore: levels, and what they buy. After WazHack.
   Experience comes only from killing blows you land yourself (a pet's kill teaches you nothing), each kind of creature is worth less the more of
   it you have killed, and thirty is as high as anyone goes. A level gives a little health and Focus and one talent point. The tree holds
   thirty-two talents of three ranks, but no one may learn them all: which are open depends on your crime and your knowledge, as a class decides
   it in WazHack, and each sentence sees a part of them. v0.35: fifty-six talents, a bough to a tab, three veins and five tiers in each. You may not take a talent's second or third rank until some other talent
   stands at the rank below it, so you must spread before you deepen. L opens the tree. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, G = COY.gfx, A = COY.audio, UI = COY.ui, T = G.text, W = COY.W, H = COY.H, fl = Math.floor;
  D.MAX_LEVEL = 30;
  D.HERO_HP = 0.6; D.HERO_FP = 0.6; D.LEVEL_HP = 1; D.LEVEL_FP = 0.4; D.LEVEL_MAGIC = 0.05; D.LEVEL_SHOT = 0.04;   // spells and shots grow with the one who makes them; a blade grows with the blade            // you begin with less of both; levels and talents give it back
  D.XP_BASE = 15; D.XP_POW = 1.8;              // 15 to reach the second level, as in WazHack; then XP_BASE * level ^ XP_POW for each level after
  D.XP_FULL = 12; D.XP_GONE = 60;              // a kind of creature is worth full experience for the first 12, then less, and nothing from the 60th
  // Now that the hero grows, the road must grow faster. Every creature is stronger the further along the road it stands, whatever its sheet says,
  // and the weakest are no longer raised as far as they were when there were no levels at all.
  D.TIER_HP = 0.085; D.TIER_DMG = [0.04, 0.001]; D.THREAT = [0.009, 1.0];   // hp per tier; bite per tier and per tier squared; the hours harden the world by this much a minute, up to this much
  D.FOE_HP = [1.3, 1.5, 5]; D.FOE_DMG = [1.0, 1.2, 4]; D.FOE_CAP = [2.1, 1.8];   // v0.13.2: the raise is capped, which touches only creatures of the first three or four levels: they die in fewer blows and bite a little less (v0.13.1: this line had been swallowed by the comment above since v0.10, so the weakest creatures were never softened)
  D.xpNeed = function (lv) { return Math.round(D.XP_BASE * Math.pow(lv, D.XP_POW)); };
  D.xpOf = function (def) { return Math.max(1, Math.round((1 + Math.pow(def.lv || 1, 1.5) * 1.6) * (def.boss ? 6 : 1))); };
  D.xpFade = function (n) { return n <= D.XP_FULL ? 1 : Math.max(0, 1 - (n - D.XP_FULL) / (D.XP_GONE - D.XP_FULL)); };
  // ------------------------------------------------------------------ the tree: four boughs, three tiers, two talents a tier
  var BR = D.TALENT_BRANCHES = [['body', 'THE BODY', '#e06060'], ['arms', 'THE ARM', '#e0b060'], ['craft', 'THE WIT', '#70d0a0'], ['arcana', 'THE ART', '#80a0ff']];
  // know: the knowledges that open a talent (none listed: open to all). crime: sentences that open it whatever their knowledge. never: sentences barred from it.
  var ALL = null, TOL = ['substance_addict', 'drug_addict', 'drunkard', 'polonium', 'plutonium'], DARK = ['blood_magician', 'witch', 'soul_stealer'];
  function Tl(id, n, br, tier, col, icon, know, x, d) { x = x || {}; return { id: id, n: n, br: br, tier: tier, col: col, icon: icon, know: know, crime: x.crime || null, never: x.never || null, d: d }; }
  D.TALENTS = [
    Tl('firstaid', 'First Aid', 0, 0, 0, 'bandage', ALL, 0, ['Rest mends you 20% faster.', 'Rest mends you 40% faster, and wounds close a little on the march.', 'Rest mends you 70% faster; bleeding stops itself.']),
    Tl('gastronomy', 'Gastronomy', 0, 1, 0, 'bread', ALL, 0, ['Hunger and thirst come 12% slower.', '25% slower.', '40% slower.']),
    Tl('acrobatics', 'Acrobatics', 0, 2, 0, 'boots', ['rogue', 'ranged', 'acuity', 'fishing'], { crime: ['assassin', 'adulterer'] }, ['4% of blows miss you outright; twice that while you are moving.', '7%.', '10%.']),
    Tl('nightmare', 'Nightmare', 0, 3, 0, 'boneplate', ALL, 0, ['Take 25% more harm. Earn 20% more experience.', 'Take 50% more harm. Earn 50% more experience.', 'Take twice the harm. Earn twice the experience.']),
    Tl('vigor', 'Vigor', 0, 0, 1, 'meat', ALL, 0, ['+7 health.', '+15 health.', '+25 health.']),
    Tl('courage', 'Courage', 0, 1, 1, 'a_life', ['melee', 'ranged', 'fishing', 'death'], { crime: ['war_criminal', 'manslaughterer'] }, ['Below a quarter health, half of each wound is paid in Focus instead: 3 Focus a point.', '2 Focus a point.', '1 Focus a point.']),
    Tl('fury', 'Fury', 0, 2, 1, 'greataxe', ['melee', 'fishing', 'death'], { crime: ['wildling_barbarian', 'manslaughterer', 'anarchist'] }, ['Below a quarter health your blows do 15% more.', '30% more.', '30% more, and every blow lands as a critical.']),
    Tl('hardiness', 'Hardiness', 0, 3, 1, 'antivenom', ['melee', 'fishing', 'death'], { crime: TOL }, ['Poison, sickness, burning and bleeding leave you 20% sooner.', '40% sooner.', '60% sooner.']),
    Tl('precision', 'Weapon Precision', 1, 0, 0, 'dagger', ['melee', 'ranged', 'rogue'], { crime: ['assassin'] }, ['+4% critical hits (twice that with a two-handed weapon or a bow).', '+8%.', '+13%.']),
    Tl('mighty', 'Mighty Blows', 1, 1, 0, 'warhammer', ['melee', 'fishing'], { crime: ['wildling_barbarian', 'war_criminal'] }, ['Blows in the hand do 5% more; 8% of them stagger.', '10% more; 16% stagger.', '16% more; a quarter stagger.']),
    Tl('cleave', 'Cleave', 1, 2, 0, 'axe', ['melee'], { crime: ['wildling_barbarian', 'war_criminal', 'manslaughterer'] }, ['Each blow in the hand also strikes a second foe beside you for 30%.', 'For 50%.', 'For 70%.']),
    Tl('knowledge', 'Weapon Knowledge', 1, 3, 0, 'whetstone', ['melee', 'ranged', 'barter'], 0, ['You know on picking it up whether a weapon is cursed.', 'Weapons and armour both.', 'Every weapon and piece of armour you pick up is known to you entire.']),
    Tl('marksman', 'Marksmanship', 1, 0, 1, 'bow', ['ranged', 'rogue', 'fishing'], { crime: ['assassin'] }, ['Shot and thrown weapons do 8% more.', '16% more.', '26% more.']),
    Tl('quick', 'Quick Hands', 1, 1, 1, 'gloves', ['rogue', 'ranged', 'melee', 'acuity'], 0, ['You strike and loose 5% faster.', '10% faster.', '16% faster.']),
    Tl('parry', 'Shield Parry', 1, 2, 1, 'kite', ['melee'], { crime: ['war_criminal', 'racketeer', 'armed_robber'] }, ['With a shield, 8% of blows are turned aside entirely.', '16%.', 'A quarter.']),
    Tl('battlemage', 'Battle Magery', 1, 3, 1, 'shockbaton', ['death', 'elem', 'acuity'], { crime: ['atheist'] }, ['Each blow you land in the hand returns half a point of Focus.', 'One point.', 'A point and a half.']),
    Tl('commerce', 'Commerce', 2, 0, 0, 'diamond', ['barter', 'rogue', 'acuity'], { crime: ['bribable', 'supplier_dealer', 'racketeer', 'extortioner'] }, ['Keepers charge you 8% less and pay 10% more.', '16% less; 20% more.', 'A quarter less; 35% more.']),
    Tl('literacy', 'Literacy', 2, 1, 0, 'book_divine', ['acuity', 'elem', 'death', 'barter'], { never: ['wildling_barbarian', 'mental_handicap'] }, ['Every book you pick up is known for what it teaches.', 'And no book you study fails you.', 'And every scroll you pick up is known.']),
    Tl('mycology', 'Mycology', 2, 2, 0, 'mushroom', ['fishing', 'death', 'acuity'], { crime: ['witch', 'substance_addict', 'drug_addict', 'supplier_dealer'] }, ['A mushroom eaten mends 10% of your health and Focus.', '20%.', '35%, and clears poison and sickness.']),
    Tl('larceny', 'Larceny', 2, 3, 0, '$', ['rogue', 'barter'], { crime: ['armed_robber', 'extortioner'] }, ['15% of the thinking creatures you kill were carrying a purse.', '30%.', 'Half.']),
    Tl('burglary', 'Burglary', 2, 0, 1, 'lockpick', ['rogue', 'acuity', 'ranged'], { crime: ['armed_robber', 'saboteur'] }, ['Locks give 15% more often.', '30% more often.', 'Half again as often.']),
    Tl('sense', 'Dungeon Sense', 2, 1, 1, 'lantern', ['rogue', 'acuity', 'fishing', 'ranged'], { crime: ['saboteur'] }, ['Traps within three paces show themselves.', 'Within five paces.', 'Within seven, and hidden doors within three.']),
    Tl('beast', 'Beast Mastery', 2, 2, 1, 'saddle', ['fishing', 'ranged', 'melee'], { crime: ['witch', 'wildling_barbarian'], never: ['animal_abuser'] }, ['Your animals have 15% more health and bite.', '30% more.', '50% more.']),
    Tl('inspiration', 'Inspiration', 2, 3, 1, 'holysymbol', ['melee', 'fishing', 'acuity', 'barter', 'ranged'], { never: ['atheist'].concat(DARK) }, ['The gods will hear you again 15% sooner.', '30% sooner.', 'Half again as soon.']),
    Tl('wizardry', 'Wizardry', 3, 0, 0, 'sapphire', ['death', 'elem', 'acuity'], { never: ['wildling_barbarian'] }, ['Focus returns 25% faster.', '50% faster.', 'Twice as fast.']),
    Tl('spellcraft', 'Spellcraft', 3, 1, 0, 'staff', ['death', 'elem'], 0, ['Spells do 8% more.', '16% more.', 'A quarter more.']),
    Tl('magicprec', 'Magic Precision', 3, 2, 0, 'rune_shocking', ['death', 'elem'], 0, ['8% of spells and zaps strike as criticals.', '16%.', 'A quarter.']),
    Tl('bloodrite', 'Blood Rite', 3, 3, 0, 'book_blood', ['death'], { crime: DARK }, ['Spells paid for in blood cost 12% less of it.', 'A quarter less.', '40% less.']),
    Tl('meditation', 'Meditation', 3, 0, 1, 'focusp', ['death', 'elem', 'acuity', 'fishing'], 0, ['+6 Focus.', '+12 Focus.', '+20 Focus.']),
    Tl('wandcraft', 'Wandcraft', 3, 1, 1, 'w_fire', ['death', 'elem', 'acuity', 'rogue', 'barter'], { never: ['wildling_barbarian'] }, ['15% of zaps spend no charge.', '30%.', '45%.']),
    Tl('dweomery', 'Dweomery', 3, 2, 1, 'a_esp', ['death', 'elem', 'acuity', 'barter'], 0, ['Every two minutes, one thing you carry shows whether it is blessed or cursed.', 'Every minute.', 'Every half minute.']),
    Tl('scribing', 'Scribing', 3, 3, 1, 'identify', ['elem', 'acuity', 'death', 'barter'], { never: ['wildling_barbarian', 'mental_handicap'] }, ['15% of the scrolls you read are not used up.', '30%.', '45%.']),
    /* v0.35: a third vein in every bough, whose first talents help most in the first hour, and a fifth tier of single-rank talents, some of which are a new skill */
    Tl('thickskin', 'Thick Hide', 0, 0, 2, 'leather', ALL, 0, ['Every blow does 1 less harm to you, though never less than two thirds of it.', '2 less.', '3 less.']),
    Tl('clotting', 'Quick Clotting', 0, 1, 2, 'rag', ALL, 0, ['A light wound on you closes by itself in 30 seconds.', 'In 15 seconds; a heavy wound bleeds a quarter less.', 'In 8 seconds; a heavy wound bleeds half as much.']),
    Tl('secondwind', 'Second Wind', 0, 2, 2, 'water', ['melee', 'ranged', 'rogue', 'fishing', 'barter'], { crime: ['wildling_barbarian', 'war_criminal', 'manslaughterer'] }, ['Once a floor, when a blow leaves you under a quarter of your life, 15% of it returns.', '25%.', '35%.']),
    Tl('constitution', 'Iron Constitution', 0, 3, 2, 'garlic', ALL, 0, ['Poisons, diseases and curses take hold of you 20% less often.', '40% less often.', '60% less often.']),
    Tl('warcry', 'War Cry', 0, 4, 1, 'warhammer', ['melee', 'fishing', 'death'], { crime: ['wildling_barbarian', 'war_criminal', 'manslaughterer', 'anarchist'] }, ['A new skill: War Cry (5 Focus). All within four paces are staggered; the weaker of them run.']),
    Tl('unbowed', 'Unbowed', 0, 4, 2, 'a_life', ALL, 0, ['The blow that should have killed you may be survived twice in a sentence, not once.']),
    Tl('openveins', 'Open Veins', 1, 0, 2, 'gutknife', ['melee', 'ranged', 'rogue', 'fishing'], { crime: ['assassin', 'manslaughterer'] }, ['5% more of your blows and shots open a light wound in what can bleed.', '10% more.', '15% more.']),
    Tl('opportunist', 'Opportunist', 1, 1, 2, 'scimitar', ['melee', 'ranged', 'rogue', 'fishing', 'barter'], { crime: ['assassin'] }, ['8% more harm to anything bleeding, poisoned, slowed, stunned or exposed.', '16% more.', '25% more.']),
    Tl('rupture', 'Rupture', 1, 2, 2, 'bcleaver', ['melee', 'ranged', 'rogue', 'fishing'], { crime: ['assassin', 'manslaughterer'] }, ['The wounds you open bleed 25% harder.', '50% harder, and 2 seconds longer.', '75% harder, and 4 seconds longer.']),
    Tl('coupdegrace', 'Coup de Grace', 1, 3, 2, 'claymore', ['melee', 'ranged', 'rogue'], { crime: ['assassin', 'war_criminal'] }, ['15% more harm to anything under a third of its life.', '30% more.', '45% more.']),
    Tl('whirlwind', 'Whirlwind', 1, 4, 1, 'scythe', ['melee', 'rogue', 'fishing'], { crime: ['wildling_barbarian', 'war_criminal'] }, ['A new skill: Whirlwind (4 Focus). One turn of the weapon strikes everything within reach for four fifths of a blow.']),
    Tl('bloodbath', 'Bloodbath', 1, 4, 2, 'greataxe', ['melee', 'ranged', 'rogue', 'fishing'], { crime: ['assassin', 'manslaughterer'] }, ['Your criticals always open a wound in what can bleed. What dies bleeding by your hand returns 4% of your life.']),
    Tl('scrounging', 'Scrounging', 2, 0, 2, 'bread', ALL, 0, ['6% of what you kill had a rag, a crust or a bandage on it.', '12%.', '18%.']),
    Tl('ambush', 'Ambush', 2, 1, 2, 'dagger', ['rogue', 'ranged', 'acuity', 'barter'], { crime: ['assassin', 'armed_robber'] }, ['Blows on those who have not seen you do 20% more.', '40% more.', '60% more.']),
    Tl('poisoner', 'Poisoner', 2, 2, 2, 'antivenom', ['rogue', 'death', 'fishing', 'acuity'], { crime: ['witch', 'assassin', 'supplier_dealer'] }, ['Venom on your weapon bites on half of your blows and lasts a third longer.', 'On three in five; lasts two thirds longer.', 'On three in four; lasts twice as long.']),
    Tl('apothecary', 'Apothecary', 2, 3, 2, 'theriac', ['acuity', 'fishing', 'death', 'barter', 'elem', 'rogue'], { crime: ['witch', 'supplier_dealer'] }, ['Afflictions that pass leave you 15% sooner; a bandage mends 3 more life.', '30% sooner; 6 more.', '45% sooner; 10 more.']),
    Tl('vanish', 'Vanish', 2, 4, 1, 'boots', ['rogue', 'acuity', 'ranged'], { crime: ['assassin', 'saboteur'] }, ['A new skill: Vanish (8 Focus). Everything forgets it saw you. Your next blow lands as on the unaware.']),
    Tl('cutthroat', 'Cutthroat', 2, 4, 2, 'shortsword', ['rogue', 'ranged', 'acuity', 'barter'], { crime: ['assassin', 'armed_robber'] }, ['Every blow on one who has not seen you is a critical.']),
    Tl('thrift', 'Arcane Thrift', 3, 0, 2, 'focusp', ['death', 'elem', 'acuity'], { never: ['wildling_barbarian'] }, ['Spells cost 8% less Focus, to the nearest point.', '16% less.', 'A quarter less.']),
    Tl('wardcraft', 'Wardcraft', 3, 1, 2, 'kite', ['death', 'elem', 'acuity', 'barter'], 0, ['Your energy shield is 15% larger.', '30% larger.', 'Half again as large.']),
    Tl('hexcraft', 'Hexcraft', 3, 2, 2, 'skullstaff', ['death', 'elem'], { crime: DARK }, ['12% of your spells leave what they strike hexed: its blows do a fifth less for 8 seconds.', '24%.', '36%.']),
    Tl('soultithe', 'Soul Tithe', 3, 3, 2, 'book_blood', ['death', 'elem', 'acuity'], 0, ['What dies by your spell returns 2 Focus.', '4 Focus.', '6 Focus.']),
    Tl('nova', 'Unbinding', 3, 4, 1, 'rune_shocking', ['death', 'elem', 'acuity'], 0, ['A new skill: Unbinding (9 Focus). A ring of force strikes everything within three paces and staggers it.']),
    Tl('overchannel', 'Overchannel', 3, 4, 2, 'sapphire', ['death', 'elem'], { crime: DARK }, ['When you have not the Focus for a spell, the rest is paid in life: 2 life a point.'])
  ];
  D.TALENT_TIERS = 5; D.TALENT_COLS = 3;
  D.TALENT = {}; D.TALENTS.forEach(function (t) { D.TALENT[t.id] = t; });
  D.talentOpen = function (t, leaf, school) { if (typeof t === 'string') t = D.TALENT[t]; if (!t) return false; if (t.never && t.never.indexOf(leaf) >= 0) return false; if (!t.know) return true; return t.know.indexOf(school) >= 0 || !!(t.crime && t.crime.indexOf(leaf) >= 0); };
  D.talentsFor = function (leaf, school) { return D.TALENTS.filter(function (t) { return D.talentOpen(t, leaf, school); }); };
  // the talent above this one in its bough that this sentence can learn; a barred one is passed over
  D.talentReq = function (t, leaf, school) { var u = t; for (;;) { u = D.TALENTS.filter(function (q) { return q.br === u.br && q.col === u.col && q.tier === u.tier - 1; })[0]; if (!u) return null; if (D.talentOpen(u, leaf, school)) return u; } };
  g.talentOpen = function (id) { return D.talentOpen(id, g.leaf && g.leaf.id, g.school && g.school.id); };
  g.talentReq = function (id) { return D.talentReq(D.TALENT[id], g.leaf && g.leaf.id, g.school && g.school.id); };
  var tal = g.tal = function (id) { var p = g.p; return (p && p.talents && p.talents[id]) || 0; };
  function pick(id, a) { return a[tal(id)]; }
  g.talentsSpent = function () { var n = 0, k, t = g.p.talents || {}; for (k in t) n += t[k]; return n; };
  // why a talent cannot be raised; null if it can
  g.talentBar = function (id) { var p = g.p, t = D.TALENT[id], r = tal(id), k, other = false; if (!t) return 'No such talent.'; if (!g.talentOpen(id)) return 'Closed to ' + D.talentWho() + '.'; if (r >= t.d.length) return 'Mastered.'; if (!(p.tp > 0)) return 'No talent point to spend. One comes with each level.'; var rq = g.talentReq(id); if (rq && tal(rq.id) < 1) return 'First learn ' + rq.n + '.';
    if (r >= 1) { for (k in p.talents) if (k !== id && p.talents[k] >= r) other = true; if (!other) return 'Spread before you deepen: some other talent must stand at rank ' + r + ' first.'; } return null; };
  D.talentWho = function () { var a = g.leaf ? g.leaf.n : 'you', b = g.school ? g.school.n : ''; return /^[aeiou]/i.test(a) ? 'an ' + a + (b ? ' of ' + b : '') : 'a ' + a + (b ? ' of ' + b : ''); };
  g.talentUp = function (id) { var p = g.p, why = g.talentBar(id); if (why) return why; p.talents[id] = tal(id) + 1; p.tp--; if (id === 'beast') petBoost(); g.recalc(); p.hp = Math.min(p.d.maxHp, p.hp + (id === 'vigor' ? 8 : 0)); if (A.fx) A.fx('learn'); g.log(D.TALENT[id].n + ', rank ' + p.talents[id] + ': ' + D.TALENT[id].d[p.talents[id] - 1], '#ffd878'); return null; };
  g.autoTalents = function (order) { var p = g.p, guard = 0; while (p.tp > 0 && guard++ < 200) { var done = false; for (var i = 0; i < order.length && !done; i++) if (!g.talentBar(order[i])) { g.talentUp(order[i]); done = true; } if (!done) { D.TALENTS.some(function (t) { if (t.id !== 'nightmare' && !g.talentBar(t.id)) { g.talentUp(t.id); done = true; } return done; }); } if (!done) break; } };
  // ------------------------------------------------------------------ experience
  g.gainXp = function () {};   // the old tally is not used: experience is given below, by the killing blow
  g.xpNeed = function () { return g.p.lvl >= D.MAX_LEVEL ? Infinity : D.xpNeed(g.p.lvl); };
  g.levelUp = function (quiet) { var p = g.p, h0 = p.d.maxHp, f0 = p.d.maxFp; if (p.lvl >= D.MAX_LEVEL) return false; p.lvl++; p.tp = (p.tp || 0) + 1; g.recalc(); p.hp = Math.min(p.d.maxHp, p.hp + (p.d.maxHp - h0) + p.d.maxHp * 0.1); p.fp = Math.min(p.d.maxFp, p.fp + (p.d.maxFp - f0) + p.d.maxFp * 0.1);
    if (!quiet) { g.text(p, 'LEVEL ' + p.lvl, '#ffd878', true); g.burst(p.x, p.y, '#ffd060', 18); if (A.fx) A.fx('learn'); if (A.sfx) A.sfx('bell'); g.log('You are level ' + p.lvl + (p.lvl >= D.MAX_LEVEL ? ', and no one has ever been more.' : '.') + ' One talent point to spend (L).', '#ffd878'); } return true; };
  g.addXp = function (x) { var p = g.p; if (!(x > 0) || p.lvl >= D.MAX_LEVEL) return; p.xp += x; p.xpAll = (p.xpAll || 0) + x; while (p.lvl < D.MAX_LEVEL && p.xp >= D.xpNeed(p.lvl)) { p.xp -= D.xpNeed(p.lvl); g.levelUp(); } if (p.lvl >= D.MAX_LEVEL) p.xp = 0; };
  g.killXp = function (e) { var run = g.run, kb = run.killsBy = run.killsBy || {}, n = kb[e.id] = (kb[e.id] || 0) + 1, fade = e.def.boss ? 1 : D.xpFade(n), x = D.xpOf(e.def) * fade * pick('nightmare', [1, 1.2, 1.5, 2]);
    if (fade <= 0 && !run.xpDry) run.xpDry = {}; if (fade <= 0 && !run.xpDry[e.id]) { run.xpDry[e.id] = 1; g.log('There is nothing more to be learned from killing ' + e.def.n + 's.', '#aba28e'); } if (x >= 0.5) { g.addXp(x); g.texts.push({ x: e.x, y: e.y, z: 0.5, s: '+' + Math.max(1, Math.round(x)) + ' xp', c: '#c8a030', t: 0.9 }); } return x; };
  var sf0 = g.spawnFoe;
  g.spawnFoe = function () { var e = sf0.apply(g, arguments); if (!e || e.dead || e.tame || !g.F || e.threat === undefined) return e; var t = g.F.tier || 0, hm = 1 + t * D.TIER_HP; e.maxHp = Math.round(e.maxHp * hm); e.hp = Math.round(e.hp * hm); e.dmgMul = (e.dmgMul || 1) * (1 + t * D.TIER_DMG[0] + t * t * D.TIER_DMG[1]); return e; };
  g.threat = function () { return g.p && g.run ? 1 + Math.min(D.THREAT[1], g.run.time / 60 * D.THREAT[0]) : 1; };
  var hit0 = g.hit;
  g.hit = function (e, dmg, dt, o) { o = o || {}; if (!e || e.dead) return hit0.call(g, e, dmg, dt, o); var p = g.p, mine = !o.ally, stag = 0;
    e.lastBy = mine ? 'hero' : 'ally';
    if (mine && p && p.talents && !o.cleft) { var low = p.hp < p.d.maxHp * 0.25;
      if (o.magic) dmg *= 1 + (p.lvl - 1) * D.LEVEL_MAGIC; else if (o.shot) dmg *= 1 + (p.lvl - 1) * D.LEVEL_SHOT;
      if (o.magic) { if (g.rng() < pick('magicprec', [0, 0.08, 0.16, 0.25])) { dmg *= 1.6; g.text(e, 'critical', '#a0c0ff'); } }
      else if (o.melee || o.shot) { if (o.shot) dmg *= pick('marksman', [1, 1.08, 1.16, 1.26]); else { dmg *= pick('mighty', [1, 1.05, 1.1, 1.16]); stag = pick('mighty', [0, 0.08, 0.16, 0.25]); }
        if (low && tal('fury')) dmg *= pick('fury', [1, 1.15, 1.3, 1.3]) * (tal('fury') >= 3 && !o.crit ? p.d.critMul || 1.5 : 1); } }
    var r = hit0.call(g, e, dmg, dt, o); if (stag && !e.dead && !e.def.boss && g.rng() < stag) { g.status(e, 'stun', 0.7); g.text(e, 'staggered', '#e0b060'); }
    if (mine && o.melee && !o.cleft && p && p.talents) { var bm = pick('battlemage', [0, 0.5, 1, 1.5]); if (bm) p.fp = Math.min(p.d.maxFp, p.fp + bm);
      var cl = pick('cleave', [0, 0.3, 0.5, 0.7]); if (cl) { var o2 = null, bd = 1.9; g.foes.forEach(function (f) { if (f === e || f.dead || f.tame || !g.hostile(f)) return; var d2 = g.dist(f, p); if (d2 < bd) { bd = d2; o2 = f; } }); if (o2) { o2.lastBy = 'hero'; hit0.call(g, o2, dmg * cl, dt, { cleft: 1, pierce: o.pierce }); } } }
    return r; };
  var kill0 = g.kill;
  g.kill = function (e) { var r = kill0.apply(g, arguments); if (e && !e.tame && !e.gone && !e.xpDone && e.def) { e.xpDone = 1; if (e.lastBy === 'ally') { if (!g.run.petNote) { g.run.petNote = 1; g.log('Your animal made the kill. You learn nothing from watching.', '#aba28e'); } } else { g.killXp(e); var lc = pick('larceny', [0, 0.15, 0.3, 0.5]); if (lc && g.smart && g.smart(e.def0 || e.def) && g.rng() < lc) { var au = Math.round((4 + (e.def.lv || 1) * 2.5) * (0.6 + g.rng())); g.p.gold += au; g.text(e, '+' + au + ' gold', '#ffd060'); g.log('You find a purse on the ' + e.def.n + ': ' + au + ' gold.', '#ffd060'); } } } return r; };
  // ------------------------------------------------------------------ what the talents do
  var rc0 = g.recalc;
  g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d) return r; p.talents = p.talents || {}; var wk = p.eq.weapon && D.ITEMS[p.eq.weapon.k];
    d.maxHp = Math.max(6, Math.round(d.maxHp * D.HERO_HP + (p.lvl - 1) * D.LEVEL_HP) + pick('vigor', [0, 7, 15, 25])); d.maxFp = Math.max(4, Math.round(d.maxFp * D.HERO_FP + (p.lvl - 1) * D.LEVEL_FP) + pick('meditation', [0, 6, 12, 20]));
    d.crit = Math.min(0.85, d.crit + pick('precision', [0, 0.04, 0.08, 0.13]) * (wk && (wk.two || wk.ranged) ? 2 : 1)); d.aspd *= pick('quick', [1, 1.05, 1.1, 1.16]); d.spell *= pick('spellcraft', [1, 1.08, 1.16, 1.25]);
    if (p.hp > d.maxHp) p.hp = d.maxHp; if (p.fp > d.maxFp) p.fp = d.maxFp; return r; };
  var hurt0 = g.hurt;
  g.hurt = function (dmg, src, dt) { var p = g.p; if (!p || !p.talents || g.god || g.run.over) return hurt0.apply(g, arguments);
    if (dt !== 'self') dmg *= pick('nightmare', [1, 1.25, 1.5, 2]);
    if (dt !== 'dot' && dt !== 'self' && dt !== 'magic' && tal('parry') && p.eq.offhand && D.ITEMS[p.eq.offhand.k].slot === 'shield' && dmg < 9000 && g.rng() < pick('parry', [0, 0.08, 0.16, 0.25])) { g.text(p, 'parried', '#e0b060'); if (A.fx) A.fx('block'); return 0; }
    if (tal('acrobatics') && dt !== 'dot' && dt !== 'self' && dmg < 9000 && g.rng() < pick('acrobatics', [0, 0.04, 0.07, 0.1]) * (p.moving ? 2 : 1)) { g.text(p, 'dodged', '#70d0a0'); return 0; }
    if (tal('courage') && dt !== 'self' && p.hp < p.d.maxHp * 0.25 && p.fp >= 1 && dmg < 9000) { var cost = pick('courage', [0, 3, 2, 1]), take = Math.min(dmg * 0.5, p.fp / cost); if (take > 0.2) { p.fp -= take * cost; dmg -= take; g.text(p, 'courage', '#80a0ff'); } }
    return hurt0.call(g, dmg, src, dt); };
  var sta0 = g.status; g.status = function (e, name, dur, val) { if (e === g.p && e.talents && tal('hardiness') && /poison|burn|bleed|disease|sick/.test(name) && dur) dur = name === 'sick' ? dur / pick('hardiness', [1, 0.8, 0.6, 0.4]) : dur * pick('hardiness', [1, 0.8, 0.6, 0.4]);   /* v0.27: a shorter sickness only killed you sooner; hardiness now gives you longer to cure it */ return sta0.call(g, e, name, dur, val); };
  g.bloodMul = function () { return pick('bloodrite', [1, 0.88, 0.75, 0.6]); };
  var reading = 0, read0 = g.read, take0 = g.take;
  g.read = function (it) { reading = it; try { return read0.apply(g, arguments); } finally { reading = 0; } };
  g.take = function (it, n) { if (reading && it === reading && tal('scribing') && g.rng() < pick('scribing', [0, 0.15, 0.3, 0.45])) { reading = 0; g.log('The scroll holds together. It will read again.', '#80a0ff'); return; } return take0.apply(g, arguments); };
  var pr0 = g.price; g.price = function () { return Math.max(1, Math.round(pr0.apply(g, arguments) * pick('commerce', [1, 0.92, 0.84, 0.75]))); };
  var sp0 = g.sellPrice; g.sellPrice = function () { return Math.max(1, Math.round(sp0.apply(g, arguments) * pick('commerce', [1, 1.1, 1.2, 1.35]))); };
  var pc0 = g.pickCheck; g.pickCheck = function () { var r = pc0.apply(g, arguments), has = g.findItem('skeletonkey') || g.findItem('lockpick'); if (!r && has && g.rng() < pick('burglary', [0, 0.15, 0.3, 0.5])) return true; return r; };
  var give0 = g.give; g.give = function (it) { var r = give0.apply(g, arguments), d = it && D.ITEMS[it.k], p = g.p; if (!d || !p || !p.talents) return r; var wk = tal('knowledge'), lit = tal('literacy');
    if (d.cls === 'weapon' && wk >= 1) it.bknown = true; if (d.cls === 'armor' && wk >= 2) it.bknown = true; if ((d.cls === 'weapon' || d.cls === 'armor') && wk >= 3 && !it.id) g.identify(it);
    if (d.cls === 'book' && lit >= 1 && !g.run.known[it.k]) g.identify(it); if (d.cls === 'scroll' && lit >= 3 && !g.run.known[it.k]) g.identify(it); return r; };
  var st0 = g.study; g.study = function (it) { if (it && tal('literacy') >= 2 && !it.own) { it.own = 1; it.lit = 1; } return st0.apply(g, arguments); };
  var zap0 = g.zap; g.zap = function (it) { var c0 = it && it.charges, r = zap0.apply(g, arguments); if (it && it.charges < c0 && g.rng() < pick('wandcraft', [0, 0.15, 0.3, 0.45])) { it.charges = c0; g.log('The wand gives without being spent.', '#80a0ff'); } return r; };
  var use0 = g.useItem; g.useItem = function (it) { var mush = it && it.k === 'mushroom' && tal('mycology'), r = use0.apply(g, arguments), p = g.p; if (mush && r !== false) { var f = pick('mycology', [0, 0.1, 0.2, 0.35]); g.heal(p.d.maxHp * f); p.fp = Math.min(p.d.maxFp, p.fp + p.d.maxFp * f); if (tal('mycology') >= 3) { delete p.st.poison; delete p.st.disease; p.venom = 0; } } return r; };
  function petBoost() { var m = pick('beast', [1, 1.15, 1.3, 1.5]); (g.allies || []).forEach(function (a) { if (!a.tame || a.dead) return; a.baseHp = a.baseHp || a.maxHp; a.baseDmg = a.baseDmg || a.dmgMul || 1; var f = a.hp / a.maxHp; a.maxHp = Math.round(a.baseHp * m); a.hp = a.maxHp * f; a.dmgMul = a.baseDmg * m; }); }
  var ap0 = g.addPet; g.addPet = function () { var a = ap0.apply(g, arguments); if (a && g.p && g.p.talents) petBoost(); return a; };
  var st1 = g.start; g.start = function () { var r = st1.apply(g, arguments), p = g.p; if (p) { p.talents = p.talents || {}; p.tp = p.tp || 0; p.xpAll = 0; g.recalc(); p.hp = p.d.maxHp; p.fp = p.d.maxFp; } return r; };
  var up0 = g.update, dweT = 0, senseT = 0;
  (COY.saveHooks = COY.saveHooks || {}).talents = { get: function () { return [dweT, senseT]; }, set: function (v) { dweT = v ? v[0] : 0; senseT = v ? v[1] : 0; } };
  g.update = function (dt) { var p = g.p; if (!p || !p.talents || !g.F || !g.run || g.run.over) return up0.apply(g, arguments);
    var n0 = p.nut, w0 = p.water, f0 = p.fp, h0 = p.hp, rest = g.restT > 0, r = up0.apply(g, arguments), ga = pick('gastronomy', [0, 0.12, 0.25, 0.4]);
    if (ga) { if (p.nut < n0) p.nut += (n0 - p.nut) * ga; if (w0 !== undefined && p.water < w0) p.water += (w0 - p.water) * ga; }
    var wz = pick('wizardry', [0, 0.25, 0.5, 1]); if (wz && p.fp > f0 && p.fp - f0 < p.d.maxFp * 0.05) p.fp = Math.min(p.d.maxFp, p.fp + (p.fp - f0) * wz);
    var fa = tal('firstaid'); if (fa) { if (rest && p.hp > h0 && p.hp - h0 < p.d.maxHp * 0.1) p.hp = Math.min(p.d.maxHp, p.hp + (p.hp - h0) * pick('firstaid', [0, 0.2, 0.4, 0.7])); else if (fa >= 2 && g.running && p.hp < p.d.maxHp) p.hp = Math.min(p.d.maxHp, p.hp + p.d.maxHp * 0.0006 * (fa - 1) * (dt || 0));  }   /* v0.35: the third rank no longer ends a wound the instant it opens; the wound clots after twelve seconds, as the affliction rules say */
    if (g.running) { var ins = pick('inspiration', [0, 0.15, 0.3, 0.5]); if (ins && p.prayT > 0) p.prayT -= (dt || 0) * ins; var dw = tal('dweomery'); if (dw) { dweT += dt || 0; if (dweT >= [0, 120, 60, 30][dw]) { dweT = 0; var un = p.inv.filter(function (it) { return !it.bknown; }); if (un.length) { var it = un[fl(g.rng() * un.length)]; it.bknown = true; g.log('Something about the ' + g.itemName(it) + ' declares itself.', '#80a0ff'); } } }
      var se = tal('sense'); if (se) { senseT += dt || 0; if (senseT > 0.5) { senseT = 0; var rad = [0, 3, 5, 7][se]; (g.F.traps || []).forEach(function (t) { if (!t.found && !t.mine && g.dist(t, p) <= rad) { t.found = true; g.log('You sense a ' + t.type + ' trap before you reach it.', '#70d0a0'); } }); if (se >= 3) for (var k in g.F.doors) { var dr = g.F.doors[k]; if (dr.state === 'secret' && !dr.found && Math.hypot(dr.x + 0.5 - p.x, dr.y + 0.5 - p.y) < 3) { dr.found = true; g.log('There is a door here that was not meant to be seen.', '#70d0a0'); } } } } }
    return r; };
  var ht0 = g.hudTags; g.hudTags = function (tags) { var r = ht0 ? ht0.apply(g, arguments) : undefined; if (g.p && g.p.tp > 0) tags.push([g.p.tp + (g.p.tp > 1 ? ' TALENT POINTS (L)' : ' TALENT POINT (L)'), '#ffd878']); return r; };
  // ------------------------------------------------------------------ the tree, on L
  var icons = {};
  // the floor sprites have room around them for shadow and light; cut each to what is drawn so a thin dagger fills its frame like a fat loaf
  function crop(c) { try { var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return c; var o = document.createElement('canvas'); o.width = x1 - x0 + 3; o.height = y1 - y0 + 3; o.getContext('2d').drawImage(c, x0 - 1, y0 - 1, o.width, o.height, 0, 0, o.width, o.height); return o; } catch (e) { return c; } }
  function icon(t) { var c = icons[t.id]; if (c === undefined) { try { c = t.icon === '$' ? COY.goldSprite(100) : COY.floorSprite({ k: t.icon }, null); if (c) c = crop(c); } catch (e) { c = null; } icons[t.id] = c || null; } return c; }
  var X0 = W / 2 - 446, Y0 = 26, NS = 44;
  /* v0.35: one bough to a tab. Three veins across and five tiers down, the name and what the next rank gives written beside each talent,
     so nothing has to be hovered to be read. The fifth tier is set apart: single talents that end a vein. */
  g.talTab = 0;
  function nodeAt(t) { return { x: X0 + 48 + t.col * 278, y: Y0 + 80 + t.tier * 61 }; }
  D.talentNodeAt = nodeAt;
  function clip(ctx, str, w, size, kind) { ctx.font = G.font(size, kind); if (ctx.measureText(str).width <= w) return str; var n = str.length; while (n > 4 && ctx.measureText(str.slice(0, n) + '\u2026').width > w) n--; return str.slice(0, n).replace(/[ ,.;:]+$/, '') + '\u2026'; }
  function chain(ctx, q) { ctx.strokeStyle = '#4a4336'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x + 6, q.y + 6); ctx.lineTo(q.x + NS - 6, q.y + NS - 6); ctx.moveTo(q.x + NS - 6, q.y + 6); ctx.lineTo(q.x + 6, q.y + NS - 6); ctx.stroke(); ctx.fillStyle = '#272118'; ctx.fillRect(q.x + NS / 2 - 6, q.y + NS / 2 - 4, 12, 10); ctx.strokeStyle = '#6e6657'; ctx.lineWidth = 1.5; ctx.strokeRect(q.x + NS / 2 - 6, q.y + NS / 2 - 4, 12, 10); ctx.beginPath(); ctx.arc(q.x + NS / 2, q.y + NS / 2 - 4, 4, Math.PI, 0); ctx.stroke(); }
  g.talentTabOf = function (id) { var t = D.TALENT[id]; return t ? t.br : 0; };
  function drawTree(ctx) { var p = g.p, i, hov = null, tt = Date.now() / 1000 % 1000, nOpen = 0, tab = g.talTab = Math.max(0, Math.min(BR.length - 1, g.talTab || 0));
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(0, 0, W, H); G.panel(ctx, X0, Y0, 892, 488, { gold: true, dark: 0.45 }); G.title(ctx, 'WHAT YOU HAVE BECOME', W / 2, Y0 + 20, 20);
    T(ctx, 'LEVEL ' + p.lvl + (p.lvl >= D.MAX_LEVEL ? '  (none higher)' : '   ' + fl(p.xp) + ' / ' + D.xpNeed(p.lvl) + ' experience'), X0 + 24, Y0 + 14, { size: 10, color: '#ffd878' });
    T(ctx, p.tp > 0 ? p.tp + (p.tp > 1 ? ' points to spend' : ' point to spend') : 'no points to spend', X0 + 868, Y0 + 14, { size: 10, align: 'right', color: p.tp > 0 ? '#80ff90' : '#958c78' });
    D.TALENTS.forEach(function (t) { if (g.talentOpen(t.id)) nOpen++; });
    /* the tabs */
    BR.forEach(function (b, bi) { var step = 844 / BR.length, tx = Math.round(X0 + 26 + bi * step), ty = Y0 + 36, tw = Math.round(step) - 4, th = 26,   /* v0.44: as many tabs as there are boughs */ on = bi === tab, spent = 0, ready = false, hot = UI.over(tx, ty, tw, th);
      D.TALENTS.forEach(function (t) { if (t.br !== bi) return; spent += tal(t.id); if (!g.talentBar(t.id)) ready = true; });
      if (UI.button(ctx, tx, ty, tw, th, '', { id: 'taltab' + bi })) { g.talTab = bi; }
      ctx.fillStyle = on ? '#1d1711' : hot ? '#16120d' : '#0d0a08'; ctx.fillRect(tx, ty, tw, th + (on ? 2 : 0)); ctx.strokeStyle = on ? b[2] : '#3a3328'; ctx.lineWidth = 1; ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1 + (on ? 2 : 0)); if (on) { ctx.fillStyle = '#1d1711'; ctx.fillRect(tx + 1, ty + th - 1, tw - 2, 4); ctx.fillStyle = b[2]; ctx.fillRect(tx, ty, tw, 2); }
      T(ctx, String(bi + 1), tx + 8, ty + 9, { size: 8, kind: 'mono', color: on ? '#c8ae6a' : '#6e6657' });
      T(ctx, b[1], tx + tw / 2, ty + 7, { size: 11, kind: 'title', align: 'center', color: on ? b[2] : hot ? '#c8c0ac' : '#958c78' });
      if (spent) T(ctx, String(spent), tx + tw - 10, ty + 9, { size: 9, kind: 'mono', align: 'right', color: on ? '#ffd878' : '#a89060' });
      if (ready) { ctx.fillStyle = 'rgba(128,255,144,' + (0.7 + 0.3 * Math.sin(tt * 5)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(tx + 24, ty + 13, 3, 0, 6.2832); ctx.fill(); } });
    G.panel(ctx, X0 + 26, Y0 + 64, 840, 322, { inset: true, fill: '#110e0a' });
    /* the fifth tier stands apart */
    var my = Y0 + 80 + 4 * 61 - 9; ctx.fillStyle = BR[tab][2]; ctx.globalAlpha = 0.35; ctx.fillRect(X0 + 40, my, 812, 1); ctx.globalAlpha = 1;
    var mine = D.TALENTS.filter(function (t) { return t.br === tab; });
    /* the veins: a line from each talent to the one above it that this sentence can learn */
    mine.forEach(function (t) { if (!g.talentOpen(t.id)) return; var rq = g.talentReq(t.id); if (!rq) return; var a = nodeAt(rq), b = nodeAt(t), on = tal(rq.id) >= 1, cx = a.x + NS / 2; ctx.strokeStyle = on ? '#d6aa46' : '#3a3328'; ctx.lineWidth = on ? 2 : 1.5; ctx.beginPath(); ctx.moveTo(cx, a.y + NS + 1); ctx.lineTo(cx, b.y - 1); ctx.stroke(); if (on) { ctx.fillStyle = '#ffd878'; ctx.beginPath(); ctx.moveTo(cx, b.y - 1); ctx.lineTo(cx - 4, b.y - 7); ctx.lineTo(cx + 4, b.y - 7); ctx.closePath(); ctx.fill(); } });
    mine.forEach(function (t) { var q = nodeAt(t), avail = g.talentOpen(t.id), r = tal(t.id), mx = t.d.length, why = g.talentBar(t.id), can = !why, col = BR[t.br][2], rq = avail && g.talentReq(t.id), open = avail && (!rq || tal(rq.id) >= 1), ic = icon(t), lx = q.x + NS + 10;
      if (UI.button(ctx, q.x, q.y, NS + 216, NS, '', { id: 'tal_' + t.id, off: !can })) { var res = g.talentUp(t.id); if (res) g.log(res, '#aba28e'); }
      var hot = UI.over(q.x - 4, q.y - 4, NS + 224, NS + 8); if (hot) { hov = t; ctx.fillStyle = 'rgba(232,198,106,0.06)'; ctx.fillRect(q.x - 4, q.y - 4, NS + 224, NS + 8); }
      G.panel(ctx, q.x, q.y, NS, NS, { inset: true, fill: r ? '#1d1711' : avail ? '#0f0c09' : '#090706' });
      if (ic) { var k = Math.min((NS - 10) / ic.width, (NS - 10) / ic.height, 3); ctx.globalAlpha = r ? 1 : open ? 0.62 : avail ? 0.3 : 0.1; ctx.drawImage(ic, q.x + NS / 2 - ic.width * k / 2, q.y + NS / 2 - ic.height * k / 2, ic.width * k, ic.height * k); ctx.globalAlpha = 1; }
      if (!avail) chain(ctx, q);
      ctx.lineWidth = r >= mx ? 2 : 1; ctx.strokeStyle = r >= mx ? '#ffd878' : can ? 'rgba(128,255,144,' + (0.75 + 0.25 * Math.sin(tt * 5 + q.x)).toFixed(2) + ')' : r ? col : open ? '#5c5548' : '#272118'; ctx.strokeRect(q.x + 0.5, q.y + 0.5, NS - 1, NS - 1);
      /* v0.49: the cell is set again. The name and its ranks share the first line (ranks at the right); what it does has two lines of its own beneath, wrapped. It had one line cut short with an ellipsis, lying across the cell's bottom edge. */
      var cellR = q.x + NS + 216 - 9, pipW = avail ? mx * 11 + 4 : 0;
      T(ctx, G.fit(ctx, t.n, cellR - lx - pipW, 11, 'serif'), lx, q.y + 4, { size: 11, kind: 'serif', color: !avail ? '#3f392f' : r ? '#f0e6c8' : open ? '#b9b09c' : '#6e6657' });
      if (avail) for (i = 0; i < mx; i++) { var px = cellR - (mx - i) * 11 + 5, py = q.y + 11; ctx.fillStyle = i < r ? '#ffd878' : '#272118'; ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px + 4, py); ctx.lineTo(px, py + 4); ctx.lineTo(px - 4, py); ctx.closePath(); ctx.fill(); if (i >= r) { ctx.strokeStyle = '#5c5548'; ctx.lineWidth = 1; ctx.stroke(); } }
      var line = !avail ? 'Another life\u2019s.' : t.d[Math.min(r, mx - 1)], dW = cellR - lx, dws = String(line).split(' '), dl = '', dRows = [], di; ctx.font = G.font(8, 'text'); for (di = 0; di < dws.length; di++) { var dt = dl ? dl + ' ' + dws[di] : dws[di]; if (dl && ctx.measureText(dt).width > dW) { dRows.push(dl); dl = dws[di]; if (dRows.length === 1) { dl = dws.slice(di).join(' '); break; } } else dl = dt; } if (dl) dRows.push(dl); if (dRows.length > 1) dRows[1] = clip(ctx, dRows[1], dW, 8, 'text');
      for (di = 0; di < dRows.length && di < 2; di++) T(ctx, dRows[di], lx, q.y + (COY.settings.bigText ? 17.5 : 19) + di * (COY.settings.bigText ? 11.5 : 10.5), { size: 8, kind: 'text', color: !avail ? '#3f392f' : r >= mx ? '#a89060' : can ? '#a0d8a8' : open ? '#958c78' : '#5c5548' }); });
    G.panel(ctx, X0 + 26, Y0 + 392, 840, 80, { inset: true, fill: '#110e0a' });
    if (hov) { var hr = tal(hov.id), hw = g.talentBar(hov.id), ha = g.talentOpen(hov.id), hm = hov.d.length; T(ctx, hov.n.toUpperCase(), X0 + 40, Y0 + 399, { size: 11, kind: 'title', color: ha ? BR[hov.br][2] : '#6e6657' }); T(ctx, hr >= hm ? 'Mastered.' : hw ? hw : 'Click to learn' + (hm > 1 ? ' rank ' + (hr + 1) : '') + '.', X0 + 852, Y0 + 401, { size: 9, align: 'right', color: hr >= hm ? '#ffd878' : !ha ? '#958c78' : hw ? '#ff9070' : '#80ff90' });
      if (hm === 1) G.wrap(ctx, hov.d[0], X0 + 40, Y0 + 418, 812, 15, { size: 10, kind: 'serif', color: !ha ? '#5c5548' : hr ? '#ffd878' : '#f0e6c8' });
      else for (i = 0; i < hm; i++) T(ctx, G.fit(ctx, ['I', 'II', 'III'][i] + '   ' + hov.d[i], 812, 10, 'serif'), X0 + 40, Y0 + 418 + i * 16, { size: 10, kind: 'serif', color: !ha ? '#5c5548' : i < hr ? '#ffd878' : i === hr ? '#f0e6c8' : '#6e6657' }); }
    else { G.wrap(ctx, 'One point a level, and a second every fifth: you cannot have it all. Of the ' + D.TALENTS.length + ' talents, ' + nOpen + ' are open to ' + D.talentWho() + '; the chained ones belong to other lives. A talent needs the one above it in its vein. None may take its second or third rank until some other talent stands at the rank below. The fifth tier holds single talents that end a vein; some are a new skill, used like a spell.', X0 + 40, Y0 + 400, 812, 15, { size: 10, kind: 'serif', color: '#aba28e' }); }
    T(ctx, '1\u2013' + BR.length + ' or Tab: the boughs      L or ESC: close', W / 2, Y0 + 473, { size: 8, align: 'center', color: '#6e6657' }); }
  g.drawTalents = drawTree;
  var hooked = false;
  function install() {
    var kt = g.keysTop; g.keysTop = function () { var P = COY.pressed; if (g.overlay === 'talents') { if (P.l || P.escape) { g.overlay = null; COY.pressed = {}; return; } for (var ti = 0; ti < BR.length; ti++) if (P[String(ti + 1)]) g.talTab = ti; if (P.tab || P.arrowright) g.talTab = ((g.talTab || 0) + 1) % BR.length; if (P.arrowleft) g.talTab = ((g.talTab || 0) + BR.length - 1) % BR.length; COY.pressed = {}; return; }
      if (P.l && !g.overlay && !g.dialog && !g.shop && !g.choices && !g.run.over && !(g.modal && g.modal())) { g.overlay = 'talents'; P.l = false; /* open on a bough with something to learn, if the one last looked at has nothing */ if (g.p.tp > 0 && !D.TALENTS.some(function (t) { return t.br === g.talTab && !g.talentBar(t.id); })) { var rd = D.TALENTS.filter(function (t) { return !g.talentBar(t.id); })[0]; if (rd) g.talTab = rd.br; } return; } return kt.apply(g, arguments); };
    var dr = g.draw; g.draw = function (ctx) { dr.apply(g, arguments); var p = g.p; if (!p || !g.run) return;
      if (!g.hudV2 && !g.overlay && !g.shop && !g.dialog && !g.choices && !g.run.over && g.HUD_Y !== undefined) { var HY = g.HUD_Y, need = p.lvl >= D.MAX_LEVEL ? 1 : D.xpNeed(p.lvl), f = p.lvl >= D.MAX_LEVEL ? 1 : Math.min(1, p.xp / need); ctx.fillStyle = '#19140f'; ctx.fillRect(96, HY + 31, 212, 3); ctx.fillStyle = '#c8a030'; ctx.fillRect(96, HY + 31, 212 * f, 3); T(ctx, 'Level ' + p.lvl, 308, HY + 21, { size: 9, align: 'right', color: '#ffd878' }); }
      if (g.overlay === 'talents') drawTree(ctx); };
  }
  var jh0 = COY.jailHook; COY.jailHook = function () { if (jh0) jh0(); if (!hooked) { hooked = true; install(); } };
})(typeof window !== 'undefined' ? window : globalThis);
