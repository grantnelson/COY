/* CRIMES OF YORE — npcs.js: 4.) GLOBAL FRIENDLY RANDOM ENCOUNTERS. All 23 from the doc, in the doc's four
   rarity tiers, each with its own choices. They can turn up in any area: world.js rolls the tier by the
   odds in D.ENC_ODDS, then picks uniformly inside it; game.js also lets them wander in as time passes.
   opts(g, n) -> [{ l: label, off: disabled, f: function }]; f returns a string to reply and keep talking, or nothing to end. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data;
  D.NPCS = [];
  function N(id, n, rar, P, say, opts, o) { o = o || {}; o.id = id; o.n = n; o.rar = rar; o.P = P; o.say = say; o.opts = opts; D.NPCS.push(o); }
  function has(g, k) { return g.findItem(k); }
  function foodOf(g) { return g.p.inv.filter(function (it) { return D.ITEMS[it.k].cls === 'food'; })[0]; }
  function refused(g) { return g.flag('bloodmage') || g.flag('witch') || g.p.damned; }

  // ---------------- Common
  N('trader', 'Trader', 'common', { garb: 'tunic', top: [150, 110, 60], legs: [90, 70, 50], hat: 'feather', purse: 1, beard: 1 }, 'Coin first. Then we talk.', function (g, n) { return [
    { l: 'Trade', f: function () { g.openShop(n, null, 9); return 'stay'; } },
    { l: 'Ask the price of something (price identifies)', off: !g.p.inv.length, f: function () { var it = g.p.inv.filter(function (i) { return !g.isKnown(i); })[0]; if (!it) return 'You know what all of that is already.'; g.train('dealing', 6); return 'For your ' + g.itemName(it) + '? ' + g.sellPrice(it) + ' gold. ' + (D.ITEMS[it.k].cost >= 100 ? 'That is worth something.' : D.ITEMS[it.k].cost <= 20 ? 'Junk, mostly.' : 'Fair goods.'); } }]; });
  N('traveler', 'Traveler', 'common', { garb: 'tunic', top: [100, 120, 140], legs: [80, 70, 60], cloak: [90, 80, 60], hat: 'straw', weapon: 'staff' }, 'Long road. Longer for you, by the look of that brand.', function (g, n) { return [
    { l: 'Ask for news of the road', off: n.used, f: function () { n.used = 1; g.learnRoads(1); g.train('charisma', 5); return g.rumor(); } },
    { l: 'Share a meal (give food)', off: !foodOf(g) || n.fed, f: function () { n.fed = 1; g.take(foodOf(g)); g.luck(1); g.train('charisma', 10); g.give('bandage'); return 'Kind of you. Here, for the next time somebody is less kind.'; } }]; });

  // ---------------- Rare
  N('nomad', 'Nomad', 'rare', { garb: 'fur', top: [170, 140, 90], legs: [120, 100, 70], hood: 1, cloak: [150, 120, 80] }, 'A pale strider, broken to the saddle. Swift as regret.', function (g, n) { var a = g.price(140), b = g.price(50); return [
    { l: 'Buy the strider, saddled (' + a + 'g)', off: g.p.gold < a || n.used || g.flag('beasthate'), f: function () { g.p.gold -= a; n.used = 1; g.addPet('strider', g.p.x, g.p.y - 1.5, { saddled: 1 }); g.train('dealing', 10); return g.flag('beasthate') ? '' : 'She will carry you. Press V beside her to mount.'; } },
    { l: 'Buy a saddle (' + b + 'g)', off: g.p.gold < b, f: function () { g.p.gold -= b; g.give('saddle'); return 'Fits anything with a back. Mostly.'; } }]; });
  N('chemist', 'Chemist', 'rare', { garb: 'robe', top: [80, 150, 130], goggles: 1, vials: [120, 255, 140], hair: 3 }, 'Do not drink what you cannot name.', function (g, n) { var a = g.price(35); return [
    { l: 'Name my potions (' + a + 'g)', off: g.p.gold < a, f: function () { g.p.gold -= a; g.identifyClass('potion'); return 'There. Now you know what will kill you.'; } },
    { l: 'Trade', f: function () { g.openShop(n, ['potion'], 7); return 'stay'; } }]; });
  N('cultist', 'Cultist', 'rare', { garb: 'robe', top: [90, 20, 30], hood: 1, runes: [220, 30, 40] }, 'Blood for knowing. A fair trade.', function (g, n) { return [
    { l: 'Take the blood pact (-15% health; learn Blood Wizardry)', off: n.used, f: function () { n.used = 1; g.p.hpMul *= 0.85; g.setSkill('blood', Math.max(2, g.skill('blood') + 1)); g.give('book_blood'); g.recalc(); return 'It is done. You will feel lighter. That is the blood.'; } },
    { l: 'Refuse', f: function () { if (!g.flag('atheist') && g.rng() < 0.35) { g.curseOne(); return 'Then carry our displeasure instead.'; } } }]; });
  N('baker', 'Baker', 'rare', { garb: 'tunic', top: [226, 220, 204], legs: [120, 100, 80], hat: 'cap', obese: 1, belly: 0.7 }, 'Bread. Real bread. No sawdust.', function (g, n) { var a = g.price(9), b = g.price(16); return [
    { l: 'Buy a loaf (' + a + 'g)', off: g.p.gold < a, f: function () { g.p.gold -= a; g.give('bread'); return 'stay'; } },
    { l: 'Buy hardtack (' + b + 'g)', off: g.p.gold < b, f: function () { g.p.gold -= b; g.give('hardtack'); return 'stay'; } },
    { l: 'Beg a crust', off: n.used, f: function () { n.used = 1; if (g.check('charisma', 9)) { g.give('bread'); return 'Go on, then. Do not tell the guild.'; } return 'I have my own to feed.'; } }]; });
  N('church', 'Church', 'rare', { garb: 'robe', top: [230, 226, 210], hat: 'cap', pendant: 2, beard: 2, hairCol: [220, 220, 220] }, 'A wayside church, and its keeper. The door is open to the faithful.', function (g, n) { var a = g.price(50, 'holy'), b = g.price(20, 'holy'), no = refused(g) && !g.flag('liar'); return [
    { l: no ? 'The keeper bars the door against your kind' : 'Pray at the altar', off: no, f: function () { g.pray(true); } },
    { l: 'Give alms (' + a + 'g)', off: no || g.p.gold < a, f: function () { g.p.gold -= a; g.p.prayT = Math.max(0, g.p.prayT - 300); g.p.alms = (g.p.alms || 0) + 1; g.luck(1); if (g.p.alms % 2 === 0) g.raise('fth', 1); return 'It will be remembered.'; } },
    { l: 'Have water blessed (' + b + 'g)', off: no || g.p.gold < b || !has(g, 'water'), f: function () { g.p.gold -= b; var w = has(g, 'water'); w.buc = 1; w.bknown = true; return 'Holy water. Dip what is cursed.'; } },
    { l: 'Take sanctuary and rest', off: no || n.used, f: function () { n.used = 1; g.rest(90); return 'You sleep under a roof for the first time in years.'; } }]; });
  N('armorsmith', 'Armorsmith', 'rare', { garb: 'armor', top: [120, 120, 130], legs: [70, 60, 50], bulk: 1.4, beard: 2, weapon: 'warhammer' }, 'Hold still. This will not fit, but it will hold.', function (g, n) { var a = g.price(70), b = g.price(50), bd = g.p.eq.body, wp = g.p.eq.weapon; return [
    { l: 'Trade', f: function () { g.openShop(n, ['armor', 'weapon'], 7); return 'stay'; } },
    { l: 'Reinforce my armor (' + a + 'g)', off: g.p.gold < a || !bd || (bd.ench || 0) >= 3, f: function () { g.p.gold -= a; bd.ench = (bd.ench || 0) + 1; g.recalc(); return 'Better. Not good. Better.'; } },
    { l: 'Mend my burnt and corroded armor (' + g.price(g.mendCost ? g.mendCost() : 0) + 'g)', off: !g.mendCost || !g.mendCost() || g.p.gold < g.price(g.mendCost()), f: function () { g.p.gold -= g.price(g.mendCost()); g.mendAll(); return 'It will never be pretty. It will hold.'; } },
    { l: 'Put an edge on my weapon (' + b + 'g)', off: g.p.gold < b || !wp || (wp.ench || 0) >= 3, f: function () { g.p.gold -= b; wp.ench = (wp.ench || 0) + 1; g.recalc(); return 'Mind your fingers.'; } }]; });
  N('nymph', 'Nymph', 'rare', { fit: 4, fitCol: [60, 130, 80], hstyle: 4, garb: 'tunic', top: [80, 150, 90], legs: [70, 130, 80], hairCol: [60, 160, 90], hair: 2, breast: 1, shoulder: 0.9, glow: [160, 255, 190] }, 'She smiles as though she has known you a long time.', function (g, n) { return [
    { l: 'Accept her gift', f: function () { n.dead = true; if (g.check('charisma', g.flag('adulterer') ? 6 : 12)) { g.luck(2); g.heal(999); g.train('charisma', 20); g.log('The nymph kisses your brow. You feel blessed.', '#a0ffb0'); } else { var it = g.stealFrom(); g.log(it ? 'The nymph charms you, and is gone. So is your ' + it + '.' : 'The nymph laughs and is gone.', '#ff9060'); } } },
    { l: 'Look away', f: function () { n.dead = true; g.log('When you look back there is only a smell of wet leaves.', '#c8c0a8'); } }]; });
  N('cleric', 'Cleric', 'rare', { garb: 'robe', top: [220, 220, 200], weapon: 'mace', pendant: 2, hat: 'cap' }, 'Even the condemned may be mended.', function (g, n) { var free = g.attr('fth') >= 8, a = free ? 0 : g.price(25, 'holy'), b = g.price(20, 'holy'), c = g.price(60, 'holy'), no = refused(g) && !g.flag('liar'); return [
    { l: no ? 'He will not lay hands on you' : 'Be healed (' + (a ? a + 'g' : 'free, by your Faith') + ')', off: no || g.p.gold < a, f: function () { g.p.gold -= a; g.heal(9999); return 'Go carefully.'; } },
    { l: 'Cure what ails me (' + b + 'g)', off: no || g.p.gold < b, f: function () { g.p.gold -= b; g.cureAll(); return 'It is lifted.'; } },
    { l: 'Lift my curses (' + c + 'g)', off: no || g.p.gold < c, f: function () { g.p.gold -= c; g.uncurse(true); return 'What clung to you clings no longer.'; } }]; });
  N('prisoner', 'Trapped Prisoner', 'rare', { garb: 'rags', top: [120, 100, 70], legs: [100, 84, 60], hair: 3, beard: 2, shackle: 1, stoop: 0.3 }, 'Please. The lock is rusted through. Just pull!', function (g, n) { if (n.chained) return [
    { l: 'Break the chains (Strength)', f: function () { g.noise(10); if (g.check('str', 11)) { n.chained = 0; return 'The link gives. They stare at their own hands.'; } g.hurtSelf(3, 'a snapped chain'); return 'It holds. Your hands bleed.'; } },
    { l: 'Pick the shackle (Lockpick)', off: !has(g, 'lockpick') && !has(g, 'skeletonkey'), f: function () { if (g.pickCheck(4)) { n.chained = 0; return 'Click. Free.'; } return 'The pick slips.'; } },
    { l: 'Use a cell key', off: !has(g, 'cellkey'), f: function () { g.take(has(g, 'cellkey')); n.chained = 0; return 'The key turns.'; } }];
    return [
      { l: 'Come with me (they join you)', off: g.flag('beasthate') && false, f: function () { g.freePrisoner(n, true); } },
      { l: 'Run. Take your chance (they flee; a reward)', f: function () { g.freePrisoner(n, false); } }]; });
  N('criminal', 'Criminal', 'rare', { garb: 'tunic', top: [70, 70, 80], legs: [50, 50, 56], mask: 'bandana', weapon: 'shortsword', scar: 1 }, 'You are no guard. Good. Neither am I.', function (g, n) { var a = g.price(45, 'crook'); return [
    { l: 'Team up', off: n.used, f: function () { n.used = 1; if (g.flag('racketeer') || g.check('charisma', 10)) { n.dead = true; var al = g.addPet('criminalally', n.x, n.y); al.fickle = !g.flag('family') && g.attr('itr') < 6; g.log('The criminal falls in beside you.', '#ffd060'); return; } return 'I work alone. Mostly.'; } },
    { l: 'Learn a trick (' + a + 'g)', off: g.p.gold < a || n.taught, f: function () { g.p.gold -= a; n.taught = 1; var sk = g.rng.pick(D.school('rogue').skills).id; g.setSkill(sk, Math.max(1, g.skill(sk))); g.train(sk, 40); return 'Watch my hands. That is ' + D.SKILLS[sk].n + '.'; } },
    { l: 'Fence my goods', f: function () { g.openShop(n, [], 0, 0.8); return 'stay'; } }]; });
  N('bandit', 'Bandit', 'rare', { garb: 'tunic', top: [90, 60, 50], legs: [60, 50, 40], mask: 'bandana', weapon: 'axe', bulk: 1.2 }, 'This stretch has a toll. I am the toll.', function (g, n) { var toll = Math.min(g.p.gold, 20 + g.area.tier * 6); return [
    { l: 'Pay the toll (' + toll + 'g)', off: n.paid, f: function () { g.p.gold -= toll; n.paid = 1; return 'Pleasure. ' + g.rumor(); } },
    { l: 'Intimidate him', off: n.paid, f: function () { if (g.flag('extort') || g.check('str', 12)) { n.dead = true; g.p.gold += 30 + g.area.tier * 5; g.give(g.randItem()); g.log('The bandit drops his takings and runs.', '#ffd060'); return; } n.dead = true; var e = g.spawnFoe('banditfoe', n.x, n.y); e.aware = 2; g.log('"Wrong answer."', '#ff9060'); } },
    { l: 'Buy what fell off a cart', f: function () { g.openShop(n, null, 5, 1, 0.6); return 'stay'; } }]; });
  N('victim', 'Victim', 'rare', { garb: 'rags', top: [140, 130, 120], legs: [110, 100, 90], stoop: 0.6, hair: 2, scar: 2 }, 'They took everything. I cannot stand.', function (g, n) { var aid = has(g, 'bandage') || has(g, 'healing') || foodOf(g); return [
    { l: 'Give aid' + (aid ? ' (' + g.itemName(aid) + ')' : ' (you have nothing to give)'), off: !aid || n.used, f: function () { n.used = 1; g.take(aid); g.luck(2); g.train('charisma', 15); g.p.sin = Math.max(0, (g.p.sin || 0) - 1); if (g.rng() < 0.5) g.give(g.randItem('ring')); return 'I will not forget your face. Take this. It was my mother\u2019s.'; } },
    { l: 'Rob them', off: n.used, f: function () { n.used = 1; n.dead = true; g.p.gold += 8 + g.rng.int(0, 20); g.luck(-3); g.p.sin = (g.p.sin || 0) + 2; g.log('You take what little is left. Something watches you do it.', '#ff9060'); } }]; });

  // ---------------- Extra rare
  N('bigchief', 'Big Chief', 'extra', { h: 1.2, bulk: 1.7, skin: [90, 130, 70], ears: 1, garb: 'fur', top: [150, 70, 40], hat: 'crown', weapon: 'greataxe' }, 'You fight well for a soft thing. Fight me, or pay me.', function (g, n) { var a = g.price(100); return [
    { l: 'Accept the duel (Strength)', off: n.used, f: function () { n.used = 1; if (g.check('str', 14)) { g.raise('str', 1); if (!g.flag('beasthate')) g.addPet('warg', n.x, n.y - 2, { saddled: 1 }); g.train('charisma', 25); return 'HA! Take my warg. She likes killers.'; } g.hurtSelf(Math.round(g.p.d.maxHp * 0.35), 'the Big Chief'); return 'Weak. But you stood. Go.'; } },
    { l: 'Offer tribute (' + a + 'g)', off: g.p.gold < a || n.paid, f: function () { g.p.gold -= a; n.paid = 1; g.give('might'); g.area.truce = 'goblin'; return 'Drink. My kin will not touch you here.'; } }]; });
  N('mapmaker', 'Mapmaker', 'extra', { garb: 'fine', top: [180, 170, 140], legs: [90, 80, 60], hat: 'feather', ledger: 1, goggles: 1 }, 'I drew this place before it was built.', function (g, n) { var a = g.price(40), b = g.price(160); return [
    { l: 'Map of this place (' + a + 'g)', off: g.p.gold < a, f: function () { g.p.gold -= a; g.mapArea(); return 'Mind the bits marked in red.'; } },
    { l: 'Map of the kingdom (' + b + 'g)', off: g.p.gold < b || n.used, f: function () { g.p.gold -= b; n.used = 1; g.learnRoads(99); return 'Every road out. Only one of them is short.'; } }]; });
  N('wanderingjew', 'Ahasuerus', 'extra',   /* v0.60: named, at the owner's word. The id stays as it was so that old saves and the road tables still find him */ { garb: 'robe', top: [110, 100, 90], cloak: [80, 70, 60], beard: 3, hairCol: [226, 226, 230], hair: 2, stoop: 0.35, weapon: 'staff', wrinkle: 3 }, 'The wanderer of legend, who cannot rest until the world ends. He has seen this kingdom rise. He expects to see it fall.', function (g, n) { return [
    { l: 'Offer food and a place by the fire', off: !foodOf(g) || n.fed, f: function () { n.fed = 1; g.take(foodOf(g)); g.raise('fth', 1); g.luck(1); g.learnRoads(99); return 'He eats slowly, and tells you every road out of the kingdom, and which kings built them.'; } },
    { l: 'Ask what he has seen', off: n.used, f: function () { n.used = 1; var sk = g.rng.pick(D.SKILL_LIST).id; g.setSkill(sk, Math.max(1, g.skill(sk))); g.train(sk, 120); g.raise('int', 1); return 'A thousand years of other people\u2019s mistakes. You come away knowing ' + D.SKILLS[sk].n + '.'; } },
    { l: 'Walk with him a while', off: n.walked, f: function () { n.walked = 1; g.rest(60, true); g.p.fp = g.p.d.maxFp; g.train('charisma', 10); return 'An hour passes like a breath. He does not tire. You feel clear-headed.'; } }]; }, { immortal: 1 });
  N('djinni', 'Djinni', 'extra', { skin: [60, 150, 220], wisp: 1, garb: 'none', hair: 0, bulk: 1.5, h: 1.15, glow: [120, 200, 255], hat: 'crown' }, 'ONE WISH, MORTAL. CHOOSE POORLY.', function (g, n) { function wish(fn) { return function () { n.dead = true; if (g.rng() < 0.12 - g.attr('lck') * 0.008) { g.log('The djinni laughs. "I AM FREE!" It is gone, and so is your wish.', '#ff9060'); return; } fn(); g.log('"IT IS DONE."', '#80d0ff'); }; } return [
    { l: 'Riches', f: wish(function () { g.p.gold += 500; }) },
    { l: 'Power', f: wish(function () { var best = 'str'; D.ATTRS.forEach(function (a) { if (g.p.attrs[a.id] > g.p.attrs[best]) best = a.id; }); g.raise(best, 2); }) },
    { l: 'A weapon without equal', f: wish(function () { var w = g.mkItem(g.p.eq.weapon ? g.p.eq.weapon.k : 'longsword', { ench: 3, buc: 1 }); w.bknown = true; g.give(w); }) },
    { l: 'Life', f: wish(function () { var a = g.mkItem('a_life', { buc: 1 }); g.identify(a); g.give(a); }) }]; });
  N('stalker', 'Stalker', 'extra', { garb: 'tunic', top: [50, 50, 66], legs: [36, 36, 46], hood: 1, cloak: [30, 30, 40], ghost: 1 }, 'You only see it because it lets you. It has been behind you for some time.', function (g, n) { var a = g.attr('itr') >= 6 ? 0 : g.price(60, 'crook'); return [
    { l: 'Teach me to follow unseen' + (a ? ' (' + a + 'g)' : ' (one schemer to another)'), off: g.p.gold < a || n.used, f: function () { g.p.gold -= a; n.used = 1; ['stalking', 'skulking'].forEach(function (s) { g.setSkill(s, Math.max(1, g.skill(s))); g.train(s, 60); }); return 'Breathe when they breathe.'; } },
    { l: 'What waits ahead?', off: n.told, f: function () { n.told = 1; g.mapArea(); return g.rumor(true); } },
    { l: 'Get away from me', f: function () { n.dead = true; if (g.rng() < 0.5) { var e = g.spawnFoe('stalkerfoe', n.x, n.y); e.aware = 2; g.log('The air where it stood is suddenly empty. And then it is not.', '#ff9060'); } else g.log('It is gone. You do not feel less watched.', '#c8c0a8'); } }]; });
  N('demon', 'Satanic Demon', 'extra', { skin: [170, 30, 30], horns: 1, wings: 1, tail: 1, garb: 'none', h: 1.25, bulk: 1.5, glow: [255, 90, 40] }, 'It offers you a contract. The ink is warm.', function (g, n) { var b = Math.max(200, 150 + g.area.tier * 20); return [
    { l: 'Sign (great power; your soul)', f: function () { n.dead = true; g.raise('str', 3); g.raise('int', 3); g.p.hpMul *= 1.15; g.p.damned = true; g.p.attrs.fth = 0; g.luck(-3); g.give(g.mkItem('w_fire', { buc: 0 })); g.recalc(); g.log('You sign. You are stronger. You are damned: no god will hear you again.', '#ff5030'); } },
    { l: 'Buy it off (' + b + 'g)', off: g.p.gold < b, f: function () { g.p.gold -= b; n.dead = true; g.log('The demon counts the gold twice and leaves through the floor.', '#c8c0a8'); } },
    { l: 'Refuse', f: function () { n.dead = true; var e = g.spawnFoe('demon', n.x, n.y); e.aware = 2; g.log('"Then I will take it without a signature."', '#ff5030'); } }]; });

  // ---------------- Miraculous
  N('succubus', 'Pleasure Succubus', 'miraculous', { fit: 3, fitCol: [70, 10, 34], hstyle: 2, skin: [200, 120, 150], horns: 1, wings: 1, tail: 1, garb: 'fine', top: [110, 20, 60], legs: [200, 120, 150], hair: 2, hairCol: [30, 10, 20], breast: 1, shoulder: 0.9, glow: [255, 120, 200] }, 'She asks nothing but an hour of your company. Nothing has ever been so obviously a trap.', function (g, n) { return [
    { l: 'Stay a while', f: function () { n.dead = true; g.rest(60, true); var good = g.check('charisma', g.flag('adulterer') ? 7 : 12), r = g.rng.int(0, 2);
      if (good) { if (r === 0) { g.raise('end', 2); g.log('You wake stronger than you have ever felt.', '#ffa0e0'); } else if (r === 1) { g.setSkill('charisma', g.skill('charisma') + 1); g.log('You wake knowing exactly what to say to anyone.', '#ffa0e0'); } else { g.heal(9999); g.p.fp = g.p.d.maxFp; g.luck(2); g.log('You wake whole, and lucky.', '#ffa0e0'); } }
      else { if (r === 0) { g.raise('end', -1); g.log('You wake hollow. Something of you went with her.', '#ff9060'); } else if (r === 1) { g.p.fp = 0; g.status(g.p, 'confuse', 20); g.log('You wake with your wits scattered.', '#ff9060'); } else { g.p.xp = Math.max(0, g.p.xp - g.xpNeed() * 0.5); g.log('You wake having forgotten things you fought to learn.', '#ff9060'); } } } },
    { l: 'Decline, politely', f: function () { n.dead = true; if (g.check('charisma', 10)) { g.give(g.randItem('ring')); g.log('She is amused. "Manners. How rare." She leaves a ring.', '#ffa0e0'); } else g.log('She shrugs and is smoke.', '#c8c0a8'); } }]; });
  N('fisherman', 'Legendary Fisherman', 'miraculous', { garb: 'tunic', top: [80, 130, 170], legs: [90, 80, 60], hat: 'straw', beard: 3, hairCol: [230, 230, 230], weapon: 'rod' }, 'Caught this one in a puddle. Luck is everywhere, friend.', function (g, n) { return [
    { l: 'Learn from him', off: n.used, f: function () { n.used = 1; D.school('fishing').skills.forEach(function (s) { g.setSkill(s.id, Math.min(10, g.skill(s.id) + 2)); }); g.give('legendrod'); return 'It is all in the wrist. And the rod. Take the rod.'; } },
    { l: 'Share his catch', off: n.fed, f: function () { n.fed = 1; g.give('goldcarp'); return 'Eat it or sell it. Either way you will feel lucky.'; } }]; });
  N('koko', 'Koko the Ape', 'miraculous', D.FOES.koko.P, '(Koko regards you with enormous patience.)', function (g, n) { var f = foodOf(g); return [
    { l: g.flag('beasthate') ? 'Koko smells what you are, and turns away' : 'Offer food' + (f ? ' (' + g.itemName(f) + ')' : ' (you have none)'), off: !f || g.flag('beasthate'), f: function () { g.take(f); n.dead = true; g.addPet('koko', n.x, n.y, { saddled: 1 }); g.log('Koko the Ape walks with you now. Koko will carry you (V).', '#ffd060'); } },
    { l: 'Offer friendship', off: n.used || g.flag('beasthate'), f: function () { n.used = 1; if (g.check('charisma', 15)) { n.dead = true; g.addPet('koko', n.x, n.y, { saddled: 1 }); g.log('Koko the Ape walks with you now.', '#ffd060'); return; } return '(Koko is not convinced.)'; } }]; });

  // ---------------- fixed characters (not random encounters)
  N('princess', 'The Princess', 'unique', { garb: 'fine', top: [230, 170, 200], legs: [200, 150, 180], hat: 'crown', hair: 2, hairCol: [196, 160, 80], breast: 1, shoulder: 0.88, h: 0.95 }, 'My father locks up everyone who disagrees with him. I disagreed.', function (g, n) { return [
    { l: 'Lead her out of the chamber', off: n.used, f: function () { n.used = 1; n.dead = true; g.run.ach.princess = true; g.p.gold += 150; var r = g.mkItem('r_prot', { ench: 2, buc: 1 }); g.identify(r); g.give(r); g.luck(2); g.log('ACHIEVEMENT: Save the princess. She presses her signet on you and slips away down a servant\u2019s stair.', '#ffd060'); } }]; });
  N('shopkeeper', 'Merchant', 'unique', D.FOES.shopkeeper.P, 'Welcome. You break it, you bought it. You steal it, I bury you.', function (g, n) { return [
    { l: 'Trade', f: function () { g.openShop(n, null, 14); return 'stay'; } },
    { l: 'Ask the price of something (price identifies)', off: !g.p.inv.length, f: function () { var it = g.p.inv.filter(function (i) { return !g.isKnown(i); })[0]; if (!it) return 'Nothing there I can tell you about.'; return 'I would give ' + g.sellPrice(it) + ' for the ' + g.itemName(it) + '.'; } }]; });
  D.NPC = {}; D.NPCS.forEach(function (n) { D.NPC[n.id] = n; });
  D.RARITY = [['common', 'Common Encounters'], ['rare', 'Rare Encounters'], ['extra', 'Extra Rare Encounters'], ['miraculous', 'Miraculous Encounters']];
})(typeof window !== 'undefined' ? window : globalThis);
