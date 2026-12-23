/* CRIMES OF YORE: v0.36. Those who keep a room.
   Until now the people you might meet were set down anywhere there was floor, and more of them walked in out of nowhere as time
   passed, often into passages you had already cleared. Now:

   1. Most of them have a place of their own (D.DENS): a room cut for them, furnished after what they are, and shut with a door that is
      closed but never locked. A captive stays behind bars. A chapel stands open. The keepers' rooms of old are doored the same way.
   2. Only people of the road walk in while you are about (D.ROAD): the traveler, and now and then a pedlar, a nomad, a bandit, a
      criminal. They come from where you have not been. Only the traveler, the stalker and the wanderer may come up behind you. One to
      a floor.
   3. Eight more people, after the ones the old hack-and-slash dungeons were loved for: a poisoner who will lace your blade, a
      nursing sister, a drill-master, an alewife with a bed to let, a dicer, a bath attendant, a sculptress, and an oracle.
   4. Art. Figures in marble and bronze, a bust, a canvas on its easel. They stand in the rooms of those who would own them. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, K = R3.kit, fl = Math.floor;

  // ------------------------------------------------------------------ how often
  D.ENC_ODDS = { common: 0.5, rare: 0.489, extra: 0.01, miraculous: 0.001 };   /* extra rare stays one in a hundred and miraculous one in a thousand, as the design has it; some of the common share moves to the rare, where the new people are */
  /* inside a tier, some are met more than others: those a sentence leans on (a smith, a healer, someone to teach you) are not crowded out by the newcomers */
  D.ENC_W = { armorsmith: 3, cleric: 3, chemist: 3, nurse: 3, veteran: 3, widow: 2.5, alewife: 2.5, church: 2, baker: 2, criminal: 2, prisoner: 2, bandit: 2, victim: 2, nomad: 1.5, cultist: 1.5, nymph: 1.5, gambler: 1.5, bathmaid: 1.5, sculptress: 1.5, mapmaker: 2, oracle: 2 };
  D.DENS_CFG = { more: 0.15, keep: 0.5, basic: { trader: 4, prisoner: 3, baker: 3, criminal: 2, church: 2 }, basicIn: /^cells$/, size: [[6, 5], [7, 6]], minD: 9 };   /* v0.40: kept rooms are half as common as they were (each one a floor would have had is kept one time in two, and the extra one comes half as often); on the seven floors of the cells only the plainest people keep one */   /* chance of one more kept room on a floor after the first; room sizes; how far from where you arrive */
  D.ROAD = { perFloor: 1, folk: { traveler: 60, trader: 9, nomad: 8, bandit: 10, criminal: 6, stalker: 1, wanderingjew: 1 }, behind: { traveler: 1, stalker: 1, wanderingjew: 1 }, r: [8, 17] };
  COY.rollEncounter = function (rng) { var r = rng(), O = D.ENC_ODDS, tier = r < O.common ? 'common' : r < O.common + O.rare ? 'rare' : r < 1 - O.miraculous ? 'extra' : 'miraculous', list = D.NPCS.filter(function (n) { return n.rar === tier; }), tot = 0, q = rng(), i;
    for (i = 0; i < list.length; i++) tot += D.ENC_W[list[i].id] || 1; q *= tot; for (i = 0; i < list.length; i++) { q -= D.ENC_W[list[i].id] || 1; if (q < 0) return list[i].id; } return list[list.length - 1].id; };

  // ------------------------------------------------------------------ art
  var MARBLE = [226, 222, 214], BRONZE = [124, 96, 58], VERD = [96, 132, 112], ROSE = [214, 190, 184];
  function mono(c, o) { var P = { skin: c, top: c, legs: c, hairCol: c, hairC: c, fitCol: c, eye: c, lip: c, garb: 'none', breast: 1, shoulder: 0.9, hair: 2, barefoot: 1, bootC: c }; for (var k in o) P[k] = o[k]; return P; }
  function lifted(f, h, sc) { sc = sc || 1; return { k: f.k * sc, t: function (p) { return f.t([p[0] * sc, p[1] * sc + h, p[2] * sc]); } }; }
  function plinth(b, f, w, h, m) { R3.box(b, f, -w, 0, -w, w, h, w, m); R3.box(b, f, -w - 0.04, 0, -w - 0.04, w + 0.04, 0.07, w + 0.04, m); R3.box(b, f, -w - 0.03, h - 0.05, -w - 0.03, w + 0.03, h, w + 0.03, m); }
  function figure(col, P, pose, ph) { return function (b, c, r) { var m = D.ROOMS.mats(), f = K.face(c, 0), stone = M([Math.round(col[0] * 0.8), Math.round(col[1] * 0.8), Math.round(col[2] * 0.8)], 0.35, 20, { n: 0.25 }); plinth(b, f, 0.26, ph || 0.34, stone); try { R3.human(b, lifted(K.face(c, 0.25), ph || 0.34, 0.92), mono(col, P), pose); } catch (e) { R3.cap(b, f, [0, ph || 0.34, 0], [0, 1.6, 0], 0.12, 0.09, stone); } }; }
  var ART = {
    figdancer: [figure(MARBLE, { fit: 1, hstyle: 2 }, { act: 'attack', f: 0.5 }), { solid: 1, tall: 1 }],
    figbather: [figure(ROSE, { fit: 7, hstyle: 4, robe: ROSE }, { act: 'idle', f: 0.2 }), { solid: 1, tall: 1 }],
    fighuntress: [figure(BRONZE, { fit: 6, hstyle: 1, weapon: 'spear' }, { act: 'attack', f: 0.35 }), { solid: 1, tall: 1 }],
    figsiren: [figure(VERD, { fit: 1, hstyle: 2 }, { act: 'idle', f: 0.6, sneak: 'sit' }, 0.5), { solid: 1, tall: 1 }],
    ladybust: [function (b, c, r) { var f = K.face(c, 0.2), stone = M([70, 66, 76], 0.3, 16, { n: 0.3 }), mb = M(MARBLE, 0.4, 26); plinth(b, K.face(c, 0), 0.2, 0.98, stone);
      R3.ball(b, f, [0, 1.1, 0], 0.19, 0.11, 0.11, mb); R3.ball(b, f, [-0.07, 1.1, 0.08], 0.06, 0.06, 0.05, mb); R3.ball(b, f, [0.07, 1.1, 0.08], 0.06, 0.06, 0.05, mb); R3.cap(b, f, [0, 1.16, 0], [0, 1.3, 0.01], 0.045, 0.04, mb); R3.ball(b, f, [0, 1.4, 0.01], 0.085, 0.105, 0.09, mb);
      R3.ball(b, f, [0, 1.43, -0.04], 0.095, 0.1, 0.085, mb); R3.sph(b, f, [0, 1.52, -0.08], 0.06, mb); R3.cap(b, f, [-0.08, 1.38, -0.04], [-0.1, 1.2, -0.02], 0.03, 0.02, mb); R3.cap(b, f, [0.08, 1.38, -0.04], [0.1, 1.2, -0.02], 0.03, 0.02, mb); }, { solid: 1, tall: 1 }],
    easel: [function (b, c, r) { var m = D.ROOMS.mats(), f = K.face(c, 0), cv = M([52, 34, 40], 0.05, 4), gold = M([200, 160, 70], 0.8, 30);
      R3.cap(b, f, [-0.3, 0, 0.1], [-0.16, 1.75, -0.12], 0.025, 0.025, m.WOOD); R3.cap(b, f, [0.3, 0, 0.1], [0.16, 1.75, -0.12], 0.025, 0.025, m.WOOD); R3.cap(b, f, [0, 0, -0.42], [0, 1.7, -0.14], 0.025, 0.025, m.DWOOD); R3.box(b, f, -0.34, 0.62, -0.02, 0.34, 0.66, 0.08, m.WOOD);
      R3.box(b, f, -0.36, 0.66, -0.07, 0.36, 1.62, -0.03, gold); R3.box(b, f, -0.32, 0.7, -0.035, 0.32, 1.58, -0.02, cv);
      try { R3.human(b, lifted(K.face(c, 0.5), 0.72, 0.5), { skin: [226, 184, 160], garb: 'none', fit: 12, fitCol: [150, 24, 40], breast: 1, shoulder: 0.9, hair: 2, hstyle: 2, hairCol: [60, 26, 20], barefoot: 1 }, { act: 'idle', f: 0.3, sneak: 'sit' }); } catch (e) { R3.sph(b, f, [0, 1.2, 0], 0.1, M([226, 184, 160], 0.1, 8)); } }, { solid: 1, tall: 1 }]
  };
  try { D.ROOMS.addModels(ART); } catch (e) { COY.densError = e; }
  var TH = D.THINGS, ACTS = D.ROOM_ACTS || {};
  var HOV = { figdancer: ['A dancer in marble', 'E beside her: look her over'], figbather: ['A bather in rose marble', 'E beside her: look her over'], fighuntress: ['A huntress in bronze', 'E beside her: look her over'], figsiren: ['A siren in green bronze', 'E beside her: look her over'], ladybust: ['The bust of a lady', 'somebody loved her, or paid well'], easel: ['A canvas on its easel', 'E beside it: look'] };
  Object.keys(HOV).forEach(function (k) { if (TH && TH.hover) TH.hover[k] = HOV[k]; });
  function admire(say, fp) { return ['Look', function (pr) { var p = g.p; pr.used = 1; p.fp = Math.min(p.d.maxFp, p.fp + (fp || 3)); g.log(say, '#e0a0c0'); return true; }, function (pr) { return !pr.used; }]; }
  ACTS.figdancer = admire('Caught mid-turn, one arm up, in a wrap that is not staying on. Whoever cut her had watched her dance many times.');
  ACTS.figbather = admire('She is wringing out her hair and has not noticed you. The marble is worn smooth at the hip, where hands have been.');
  ACTS.fighuntress = admire('Spear back, weight forward. The sculptor gave her very little armour and a great deal of thigh. She looks as if she would not miss.');
  ACTS.figsiren = admire('She sits on her rock with her chin on her hand, looking at you as if you were the ship. The bronze has gone green everywhere but her lips.');
  ACTS.easel = admire('A woman on a couch, in a ribbon and nothing much else, looking straight out of the canvas. The paint is still wet at one corner.', 4);

  // ------------------------------------------------------------------ rooms no one had before
  var R = D.ROOMS.recipes;
  function recipe(k, wall, mid, soft) { if (!R[k]) R[k] = { say: 'Somebody lives here.', wall: wall, mid: mid || [], soft: soft || [], kept: 1 }; D.SCENES['room_' + k] = D.SCENES['room_' + k] || { say: R[k].say, rad: 0, make: function () {} }; }   /* kept: only ever built for the one who lives in it, never found empty */
  recipe('pitch', ['crate', 'crate', 'barrel', 'sacks', 'shelf', 'strongbox'], ['lowtable'], ['rug', 'candlestand', 'stool']);
  recipe('bower', ['rosevase', 'figbather', 'amphora', 'silkdrape'], ['fountain'], ['mosspatch', 'petals', 'petals', 'cushion', 'rushes']);
  recipe('infirmary', ['bed', 'bed', 'pillchest', 'leechjar', 'washstand', 'linenbasket', 'herbrack'], ['mortartable'], ['stool', 'bucket', 'candlestand', 'rushes']);
  recipe('sanctum', ['figdancer', 'figsiren', 'incenseburner', 'candelabra', 'amphora', 'tapestry'], ['brazier'], ['petals', 'cushion', 'cushion', 'rug', 'smokelamp']);
  recipe('atelier', ['figdancer', 'fighuntress', 'ladybust', 'figbather', 'portrait', 'tooltable'], ['easel'], ['stool', 'splinters', 'rubble', 'candlestand', 'cushion']);
  recipe('drillyard', ['weaponrack', 'weaponbarrel', 'armorstand', 'bench', 'axestand'], ['dummy'], ['sawdust', 'sawdust', 'stool', 'bucket']);
  recipe('taproom', ['tapcask', 'bottlewall', 'hearth', 'cask', 'winejug', 'bed'], ['longtable'], ['bench', 'bench', 'stool', 'rushes', 'candlestand']);
  recipe('lampvault', ['urn', 'amphora', 'jewelbox', 'incenseburner', 'peacockfan'], ['lowtable'], ['rug', 'cushion', 'smokelamp', 'wishcoins']);
  recipe('hideout', ['crate', 'contraband', 'ropecoil', 'daggerstand', 'bedroll'], ['cardtable'], ['stool', 'hoodedlantern', 'j_dice']);
  /* art for the rooms of those who would own it: one more thing a bedchamber, a salon or a bath may hold */
  [['salon', 'ladybust'], ['bedchamber', 'easel'], ['bath', 'figbather'], ['gallery', 'figdancer'], ['gallery', 'ladybust'], ['seraglio', 'figdancer'], ['bathhouse', 'figbather'], ['trophyhall', 'fighuntress']].forEach(function (q) { if (R[q[0]] && R[q[0]].wall.indexOf(q[1]) < 0) R[q[0]].wall.push(q[1]); });

  // ------------------------------------------------------------------ eight more people
  function N(id, n, rar, P, say, opts, o) { o = o || {}; o.id = id; o.n = n; o.rar = rar; o.P = P; o.say = say; o.opts = opts; D.NPCS.splice(D.NPCS.length - 2, 0, o); D.NPC[id] = o; }   /* before the two fixed characters, which close the list */
  function buy(l, k, cost, say) { var c = g.price(cost); return { l: l + ' (' + c + 'g)', off: g.p.gold < c, f: function () { g.p.gold -= c; g.give(k); return say || 'stay'; } }; }
  function hasWoe(kind) { return g.woeList ? g.woeList().some(function (q) { return q.def.kind === kind; }) : false; }
  D.LACE = { crippling: 25, numbing: 30, festering: 40, deadly: 75, blows: 14 };

  N('widow', 'The Widow', 'rare', { breast: 1, fit: 8, fitCol: [22, 18, 26], garb: 'fine', top: [22, 18, 26], legs: [18, 16, 22], hat: 'witch', hatC: [14, 12, 18], hair: 2, hstyle: 2, hairCol: [16, 12, 18], skin: [232, 222, 226], lip: [120, 10, 30], shoulder: 0.9, vials: [140, 255, 120] }, 'Three husbands. All very sudden. Come in, shut the door, and tell me who it is for.', function (gg, n) { var w = g.p.eq.weapon, L = D.LACE, o = [];
    Object.keys(D.VENOMS || {}).forEach(function (k) { var c = g.price(L[k] || 40); o.push({ l: 'Lace my blade: ' + D.VENOMS[k] + ' (' + c + 'g)', off: !w || g.p.gold < c || (w.venom === k && w.poisoned >= L.blows), f: function () { g.p.gold -= c; w.poisoned = L.blows + g.skill('poisoning') * 2; w.venom = k; w.venomSaid = 1; g.train('poisoning', 12); return { crippling: 'Their legs go first. You will have all the time you need.', numbing: 'They will hardly feel it. Nor will their hands.', festering: 'It keeps a wound open and stops it knitting. Slow, and certain.', deadly: 'The good one. Do not lick your fingers.' }[k] || 'There.'; } }); });
    o.push(buy('A vial of venom to carry', 'venom', D.ITEMS.venom.cost, 'Stoppered. Keep it upright.')); o.push(buy('Antivenom, for when it is you', 'antivenom', D.ITEMS.antivenom.cost, 'I always sell both. It is only fair.'));
    o.push({ l: 'Ask what she knows of poisons', off: n.used, f: function () { n.used = 1; g.setSkill('poisoning', Math.max(1, g.skill('poisoning'))); g.train('poisoning', 60); return 'Everything is a poison, dear. It is only a matter of how much, and of whom.'; } }); return o; });

  N('nurse', 'Sister of the Lamp', 'rare', { breast: 1, fit: 1, fitCol: [232, 228, 216], garb: 'robe', top: [232, 228, 216], legs: [226, 220, 206], hat: 'cap', hatC: [236, 232, 224], hair: 2, hstyle: 4, hairCol: [150, 96, 50], skin: [228, 196, 172], shoulder: 0.9, pendant: 2 }, 'Sit. No, on the bed. Let me see what they have done to you.', function (gg, n) { var p = g.p, a = g.price(15), b = g.price(45), armed = !!p.eq.weapon, hurt = p.hp < p.d.maxHp || !!p.st.bleed;
    return [{ l: 'Bind and dress my wounds (' + a + 'g)', off: p.gold < a || !hurt, f: function () { p.gold -= a; g.cure('bleed'); g.heal(p.d.maxHp * 0.5); return 'Clean linen. Keep it dry, which you will not.'; } },
      { l: 'Physic for what is in my blood (' + b + 'g)', off: p.gold < b || !(hasWoe('poison') || hasWoe('disease') || p.st.poison || p.st.sick), f: function () { p.gold -= b; if (g.cureWoes) g.cureWoes({ poison: 3, disease: 3 }); g.cure('poison'); delete p.st.sick; p.venom = 0; return 'Drink all of it. I know what it tastes of.'; } },
      { l: armed ? 'She will not nurse an armed man: put your weapon away first' : 'Lay down and be nursed (she asks nothing)', off: armed || n.used, f: function () { n.used = 1; g.rest(120); g.cure('bleed'); p.hpMul *= 1.04; g.recalc(); p.hp = p.d.maxHp; g.luck(1); g.log('You sleep with a cool hand on your forehead, and wake mended. You are a little harder to kill than you were.', '#a0e0a0'); } },
      buy('A roll of bandage', 'bandage', 10), buy('A jar of leeches', 'leeches', D.ITEMS.leeches ? D.ITEMS.leeches.cost : 30)]; });

  N('veteran', 'Old Sergeant', 'rare', { garb: 'armor', top: [96, 92, 88], legs: [64, 56, 48], bulk: 1.3, beard: 2, hairCol: [176, 176, 180], scar: 2, weapon: 'longsword', skin: [196, 150, 120] }, 'Thirty years in the line and they put me down here to teach turnkeys which end to hold. Show me your guard.', function (gg, n) { var p = g.p, a = g.price(50), wd = g.weaponDef ? g.weaponDef() : null, sc = D.school(wd && wd.ranged ? 'ranged' : 'melee');
    return [{ l: 'Drill with him (' + a + 'g)', off: p.gold < a || (n.drills || 0) >= 2, f: function () { p.gold -= a; n.drills = (n.drills || 0) + 1; var sk = g.rng.pick(sc.skills).id; g.setSkill(sk, Math.max(1, g.skill(sk))); g.train(sk, 70); g.rest(60, true); return 'Again. Again. Better. That is ' + D.SKILLS[sk].n + ', and you will not forget it.'; } },
      { l: 'Spar with him (Strength)', off: n.used, f: function () { n.used = 1; if (g.check('str', 11)) { g.addXp(Math.round(D.xpNeed(p.lvl) * 0.15)); g.raise('end', 1); return 'He sits down hard, laughs, and gets up slower than he would like. "Who taught you that? Never mind. Keep doing it."'; } g.hurtSelf(Math.max(1, Math.round(p.d.maxHp * 0.15)), 'an old sergeant'); g.addXp(Math.round(D.xpNeed(p.lvl) * 0.05)); return 'You are on your back and he is offering you a hand. "You drop your shoulder. Everybody does."'; } },
      { l: 'Ask him about this place', off: n.told, f: function () { n.told = 1; return g.rumor(true); } }]; });

  N('alewife', 'Alewife', 'rare', { breast: 1, fit: 8, fitCol: [120, 44, 40], garb: 'tunic', top: [120, 44, 40], legs: [90, 70, 50], hair: 2, hstyle: 1, hairCol: [170, 80, 40], skin: [232, 190, 160], shoulder: 0.92, bulk: 1.05 }, 'Warders drink here, and I do not ask what anybody is in for. Ale is five. Trouble is extra.', function (gg, n) { var p = g.p, bed = g.price(25);
    return [buy('A mug of ale', 'ale', 5), buy('A meat pie', 'pie', 16),
      { l: 'A bed for the night, door barred (' + bed + 'g)', off: p.gold < bed || n.slept, f: function () { p.gold -= bed; n.slept = 1; g.rest(360); p.nut = Math.max(p.nut, 500); if (p.water !== undefined) p.water = Math.max(p.water, 600); if (g.cureWoes) g.cureWoes({ disease: 1 }); return 'Nobody tries the door. In the morning there is bread, and she has not gone through your pack.'; } },
      { l: 'Listen to the talk at the tables', off: n.used, f: function () { n.used = 1; g.train('charisma', 8); return g.rumor(); } },
      { l: 'Ask who is hiring', off: n.told || g.p.gold < g.price(10), f: function () { n.told = 1; g.p.gold -= g.price(10); g.learnRoads(1); return 'She takes the coin, wipes the board, and tells you which doors lead on from here and who drinks behind each.'; } }]; });

  N('gambler', 'The Dicer', 'rare', { garb: 'fine', top: [60, 90, 70], legs: [40, 36, 40], hat: 'feather', beard: 1, hairCol: [30, 24, 20], purse: 1, skin: [206, 160, 126], thin: 0.92 }, 'Bone dice, honest as the day. Whatever a day is. Shall we say ten?', function (gg, n) { var p = g.p, big = Math.max(50, Math.round(p.gold * 0.25)), odds = 0.46 + (p.luckV || 0) * 0.015 + g.attr('lck') * 0.004;
    function throwFor(st) { return function () { n.games = (n.games || 0) + 1; if (g.rng() < (n.caught ? odds + 0.08 : odds)) { p.gold += st; g.train('dealing', 4); return 'Sixes. He pays ' + st + ' gold as if it hurt him.'; } p.gold -= st; return 'Ones. He rakes in ' + st + ' gold and looks sorry for you.'; }; }
    return [{ l: 'Throw for 10 gold', off: p.gold < 10 || (n.games || 0) >= 8, f: throwFor(10) }, { l: 'Throw for ' + big + ' gold', off: p.gold < big || (n.games || 0) >= 8, f: throwFor(big) },
      { l: 'Call him a cheat (Acuity)', off: n.accused, f: function () { n.accused = 1; if (g.check('acu', 12) || g.flag('racketeer')) { n.caught = 1; var back = 30 + (g.area.tier || 0) * 4; p.gold += back; g.give('dice'); return 'You turn his wrist over. A second pair falls out of his cuff. He gives you ' + back + ' gold and the loaded pair, and plays straight after that.'; } g.luck(-1); return 'He spreads his empty hands. The room goes quiet. You were wrong, or he is better than you.'; } }]; });

  N('bathmaid', 'Bath Attendant', 'rare', { breast: 1, fit: 1, fitCol: [226, 220, 204], top: [226, 220, 204], barefoot: 1, garb: 'none', hair: 2, hstyle: 4, hairCol: [40, 26, 20], skin: [214, 160, 124], shoulder: 0.9, sash: [226, 220, 204] }, 'You smell of the cells. Everyone does who comes in here. They do not when they leave.', function (gg, n) { var p = g.p, a = g.price(12), b = g.price(35);
    return [{ l: 'A hot bath (' + a + 'g)', off: p.gold < a, f: function () { p.gold -= a; g.rest(60, true); g.heal(p.d.maxHp * 0.2); if (p.cold !== undefined) p.cold = 0; delete p.st.sick; if (g.cureWoes) g.cureWoes({ disease: 1 }); p.clean = g.run.time; return 'Hot to the neck. The water goes grey, then brown. She changes it without a word.'; } },
      { l: 'Be oiled and worked over (' + b + 'g)', off: p.gold < b || n.used, f: function () { p.gold -= b; n.used = 1; g.rest(120); p.fp = p.d.maxFp; g.luck(1); g.train('charisma', 10); return 'Strong hands, warm oil, and an hour in which nobody wants you dead. You had forgotten your shoulders came down that far.'; } },
      { l: 'Ask what she overhears', off: n.told, f: function () { n.told = 1; return 'Men talk in the water. ' + g.rumor(true); } }]; });

  N('sculptress', 'Sculptress', 'rare', { breast: 1, fit: 2, fitCol: [96, 70, 50], garb: 'tunic', top: [150, 140, 126], legs: [90, 80, 70], hair: 2, hstyle: 1, hairCol: [196, 170, 120], skin: [226, 186, 158], shoulder: 0.92, bareArms: 1, weapon: 'hammer' }, 'Do not touch the wet one. The warden pays me in marble and I pay him in wives he does not have. Turn your head. No, the other way.', function (gg, n) { var p = g.p, a = g.price(60);
    return [{ l: 'Sit for her an hour (she pays)', off: n.used, f: function () { n.used = 1; g.rest(60, true); var pay = 15 + (g.area.tier || 0) * 2 + (g.check('charisma', 10) ? 20 : 0); p.gold += pay; g.train('charisma', 15); return 'She walks round you twice, says something about your jaw, and works without speaking. ' + pay + ' gold, and somewhere a statue will have your shoulders.'; } },
      { l: 'Have her cut a charm for luck (' + a + 'g)', off: p.gold < a || n.cut, f: function () { p.gold -= a; n.cut = 1; g.luck(2); if (D.ITEMS.woodcharm) g.give('woodcharm'); return 'A little figure, no longer than your thumb, with a very knowing smile. Keep her in your pocket.'; } },
      { l: 'Ask which of them is hollow (Acuity)', off: n.told, f: function () { n.told = 1; if (g.check('acu', 11)) { g.give(g.randItem('gem')); return 'She laughs. "The dancer. The warden keeps things in her. He will think it was me." She hands you what was inside.'; } return '"All of my women are solid, thank you."'; } }]; });

  N('oracle', 'The Oracle', 'extra', { breast: 1, fit: 4, fitCol: [214, 176, 70], garb: 'none', hair: 2, hstyle: 2, hairCol: [236, 232, 240], skin: [222, 186, 160], shoulder: 0.9, glow: [255, 220, 150], eyeGlow: [255, 230, 170], pendant: 2 }, 'She sits over the coals in gold chain and smoke, eyes rolled white. "Ask small and pay small. Ask all and pay all."', function (gg, n) { var p = g.p, a = g.price(20), b = g.price(120 + (g.area.tier || 0) * 8);
    return [{ l: 'A small question (' + a + 'g)', off: p.gold < a || n.used, f: function () { p.gold -= a; n.used = 1; g.learnRoads(1); return g.rumor(true); } },
      { l: 'The great question (' + b + 'g)', off: p.gold < b || n.told, f: function () { p.gold -= b; n.told = 1; g.mapArea(); g.addXp(Math.round(D.xpNeed(p.lvl) * 0.25)); g.luck(1); return 'The smoke takes the shape of this place, every passage of it, and then of you walking out of it. You understand more than you did. It will be on your map (M).'; } },
      { l: 'Offer her water and ask nothing', off: n.fed || !g.findItem('water'), f: function () { n.fed = 1; g.take(g.findItem('water')); g.raise('fth', 1); return 'She drinks, and for a moment her eyes come down and she is only a tired woman by a fire. "Thank you. Nobody does."'; } }]; });

  // upgrades to those already here: what the new rules of wounds and afflictions ask of them
  (function () { var ch = D.NPC.chemist, o0 = ch && ch.opts; if (o0) ch.opts = function (gg, n) { var o = o0(gg, n), c = g.price(40); o.splice(1, 0, { l: 'Something for what is in my blood (' + c + 'g)', off: g.p.gold < c || !(hasWoe('poison') || hasWoe('disease') || g.p.st.poison), f: function () { g.p.gold -= c; if (g.cureWoes) g.cureWoes({ poison: 3, disease: 2 }); g.cure('poison'); g.p.venom = 0; return 'Hold your nose. It works on everything but the plague, and I would not swear to that either way.'; } }); return o; };
    var cr = D.NPC.criminal, c0 = cr && cr.opts; if (c0) cr.opts = function (gg, n) { var o = c0(gg, n); if (D.ITEMS.lockpick) o.push(buy('A lockpick, no questions', 'lockpick', D.ITEMS.lockpick.cost || 30, 'Do not break it in the first lock.')); return o; };
    var tr = D.NPC.trader, t0 = tr && tr.opts; if (t0) tr.opts = function (gg, n) { var o = t0(gg, n); o.push({ l: 'Ask what the road is like', off: n.told, f: function () { n.told = 1; g.train('dealing', 3); return g.rumor(); } }); return o; }; })();

  // ------------------------------------------------------------------ who lives where
  /* rc: the room; door: closed (the rule), open, or bars; say: what you see when you first step in */
  D.DENS = {
    trader: { rc: 'pitch', say: 'A pedlar\u2019s pitch: crates for a counter, a strongbox he is sitting on.' },
    chemist: { rc: 'stillroom', say: 'A still room in use. Something green is coming over, a drop at a time.' },
    cultist: { rc: 'cultcell', say: 'Masks on the wall, a circle chalked on the floor, and someone kneeling in it who does not look round at once.' },
    baker: { rc: 'kitchen', say: 'A bakehouse. The oven is lit and the room is warm, which nothing else down here is.' },
    church: { rc: 'chapel', door: 'open', say: 'A wayside chapel. The door stands open, as it is supposed to.' },
    armorsmith: { rc: 'smithy', say: 'A smithy. Heat, scale on the floor, and a man who does not stop hammering because you came in.' },
    nymph: { rc: 'bower', say: 'A spring has broken through the floor here, and things grow that should not. Someone is sitting by the water.' },
    cleric: { rc: 'confessional', say: 'A confessional, kept clean. Someone is waiting in it to hear the worst of you.' },
    prisoner: { rc: 'holding', door: 'bars', say: 'A holding pen. Someone is still in it.' },
    criminal: { rc: 'hideout', say: 'A hideout: crates with the marks scraped off, a hand of cards face down. Its owner is watching the door, and now you.' },
    bigchief: { rc: 'fightpit', say: 'A fighting pit, roped and sanded. The one in the middle of it is very large and has been waiting for somebody.' },
    mapmaker: { rc: 'office', say: 'A room of maps. Every wall, the table, some of the floor.' },
    djinni: { rc: 'lampvault', say: 'A sealed room of urns and old silver. One lamp is smoking, and the smoke has a face.' },
    demon: { rc: 'blackchapel', say: 'A black chapel. The icon hangs upside down. What stands at the altar turns to you with a pen in its hand.' },
    succubus: { rc: 'seraglio', say: 'Silk to the ceiling, a round bed, scent enough to stun. She was expecting you, or somebody.' },
    fisherman: { rc: 'wellroom', say: 'A well room. An old man has a line down the well and, by the look of the bucket, it is working.' },
    koko: { rc: 'kennel', say: 'The kennel. The dog cages are bent open from the inside. Something much bigger than a dog is sitting among them, eating.' },
    widow: { rc: 'poisonpantry', say: 'Vials in rows, a still dripping into a jar, toads. A woman in black is labelling something in a careful hand.' },
    nurse: { rc: 'infirmary', say: 'An infirmary. Two beds, clean linen, the smell of vinegar. A sister looks up from the lamp.' },
    veteran: { rc: 'drillyard', say: 'A drill room: racks, sawdust, a post hacked half through. An old soldier is putting an edge on something.' },
    alewife: { rc: 'taproom', say: 'A taproom. A cask on its trestle, a fire, a long table. For a moment it could be anywhere but here.' },
    gambler: { rc: 'gamingden', say: 'A gaming den. One man at the table, rolling dice against himself and losing politely.' },
    bathmaid: { rc: 'bathhouse', say: 'A bathhouse. Warm tiles, steam, towels. The attendant looks you up and down and reaches for the strong soap.' },
    sculptress: { rc: 'atelier', say: 'A sculptor\u2019s workroom, crowded with women in marble and bronze wearing very little. The only one in an apron is alive.' },
    oracle: { rc: 'sanctum', say: 'Coals in a bronze bowl, smoke, figures of dancers along the wall. A woman sits over the fire and does not seem to see you.' }
  };
  Object.keys(D.DENS).forEach(function (k) { var rc = R[D.DENS[k].rc]; if (rc && rc.kept) { rc.say = D.DENS[k].say; D.SCENES['room_' + D.DENS[k].rc].say = rc.say; } });
  D.KEEPER_DOORS = { priest: 'open' };   /* the keepers of old rooms: shut, never locked; the chapel stands open */

  // ------------------------------------------------------------------ building a den
  function furnish(F, c, rc, rng, keepSpot, pre) { pre = pre || {}; var n = F.n, pal = D.ROOMS.paletteOf(F.area || ''), MOD = D.ROOMS.models || {}, used = {}, solids = [], x, y;
    var inside = function (px, py) { return px >= c.x && py >= c.y && px < c.x + c.w && py < c.y + c.h; };
    var freeT = function (px, py) { var q = py * n + px; return inside(px, py) && !F.wall[q] && !F.block[q] && !F.doors[q] && !used[q]; };
    var nearDoor = function (px, py) { return Math.abs(px - c.dx) <= 1 && Math.abs(py - c.dy) <= 1; };
    var put = function (id, px, py, rot) { var p = { id: id, v: MOD[id] ? pal : rng.int(0, 2), x: px + 0.5, y: py + 0.5, rot: rot || 0, den: 1 }; F.props.push(p); used[py * n + px] = 1; if (R3.PROP_SOLID[id]) { F.block[py * n + px] = 1; solids.push(p); } var lt = R3.PROP_LIGHT[id]; if (lt) { p.ltR = { x: p.x, y: p.y, r: lt[3], c: lt, warm: true, fire: true }; F.lights.push(p.ltR); } return p; };
    used[fl(keepSpot.y) * n + fl(keepSpot.x)] = 1; (pre.reserve || []).forEach(function (q) { used[q[1] * n + q[0]] = 1; }); (pre.put || []).forEach(function (q) { put(q[0], q[1], q[2], q[3] || 0); }); var goal = pre.laneTo || { x: fl(keepSpot.x), y: fl(keepSpot.y) };
    /* a lane from the door to the one who lives here is never built on */
    (function () { var lx = c.dx + c.ox, ly = c.dy + c.oy, kx = goal.x, ky = goal.y, t = 0; while ((lx !== kx || ly !== ky) && t++ < 30) { used[ly * n + lx] = 1; if (lx !== kx && (c.ox !== 0 || ly === ky)) lx += lx < kx ? 1 : -1; else if (ly !== ky) ly += ly < ky ? 1 : -1; else lx += lx < kx ? 1 : -1; } })();
    var wallT = []; for (y = c.y; y < c.y + c.h; y++) for (x = c.x; x < c.x + c.w; x++) { if (!freeT(x, y) || nearDoor(x, y)) continue; var side = y === c.y ? 0 : x === c.x ? 1 : y === c.y + c.h - 1 ? 2 : x === c.x + c.w - 1 ? 3 : -1; if (side >= 0) wallT.push([x, y, side]); }
    rng.shuffle(wallT);
    rc.wall.forEach(function (id) { if (!R3.propFn(id)) return; var far = !D.ROOMS.low.test(id); for (var i = 0; i < wallT.length; i++) { var t = wallT[i]; if (t[3] || (far && t[2] >= 2) || !freeT(t[0], t[1])) continue; var fv = [[0, 1], [1, 0], [0, -1], [-1, 0]][t[2]], fx = t[0] + fv[0], fy = t[1] + fv[1];
        if (R3.PROP_SOLID[id]) { if (!inside(fx, fy) || F.block[fy * n + fx]) continue; var lone = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var q = (t[1] + d[1]) * n + t[0] + d[0]; if (F.block[q] && !F.wall[q]) lone++; }); if (lone > 1) continue; used[fy * n + fx] = used[fy * n + fx] || 2; }
        t[3] = 1; put(id, t[0], t[1], (D.ROOMS.rotFor[t[2]] + (D.ROOMS.flip[id] ? 2 : 0)) % 4); break; } });
    var cx = c.x + (c.w >> 1), cy = c.y + (c.h >> 1), mids = [[cx, cy], [cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1], [cx - 2, cy], [cx + 2, cy]];
    (rc.mid || []).forEach(function (id) { if (!R3.propFn(id) || (pre.put && /table/.test(id))) return; for (var i = 0; i < mids.length; i++) { var m = mids[i]; if (m[0] <= c.x || m[1] <= c.y || m[0] >= c.x + c.w - 1 || m[1] >= c.y + c.h - 1 || used[m[1] * n + m[0]] || !freeT(m[0], m[1]) || nearDoor(m[0], m[1])) continue; var crowd = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (F.block[(m[1] + d[1]) * n + m[0] + d[0]]) crowd++; }); if (crowd) continue; put(id, m[0], m[1], rng.int(0, 1)); break; } });
    (rc.soft || []).forEach(function (id) { if (!R3.propFn(id) || R3.PROP_SOLID[id]) return; for (var t = 0; t < 24; t++) { var sx = rng.int(c.x + 1, c.x + c.w - 2), sy = rng.int(c.y + 1, c.y + c.h - 2), q = sy * n + sx; if (F.wall[q] || F.block[q] || used[q] === 1 || nearDoor(sx, sy)) continue; put(id, sx, sy, rng.int(0, 3)); break; } });
    /* whoever lives here must be reachable from the door: if a piece of furniture is in the way, it goes */
    var reach = function () { var seen = {}, st = [[c.dx, c.dy]], k = 0; seen[c.dy * n + c.dx] = 1; while (k < st.length) { var a = st[k++]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var ax = a[0] + d[0], ay = a[1] + d[1], q = ay * n + ax; if (!inside(ax, ay) || seen[q] || F.wall[q] || F.block[q]) return; seen[q] = 1; st.push([ax, ay]); }); } return !!seen[goal.y * n + goal.x]; };
    solids = solids.filter(function (q) { return !(pre.put || []).some(function (z) { return z[1] === fl(q.x) && z[2] === fl(q.y); }); });   /* the table itself is never the thing that goes */
    while (!reach() && solids.length) { var s = solids.pop(); F.block[fl(s.y) * n + fl(s.x)] = 0; var ix = F.props.indexOf(s); if (ix >= 0) F.props.splice(ix, 1); if (s.ltR) { var li = F.lights.indexOf(s.ltR); if (li >= 0) F.lights.splice(li, 1); } }
    return solids.length; }
  /* a room cut out of solid rock beside somewhere you can already stand (after lairs.js), but never with its door beside furniture, a thing or another door */
  function carve(F, rng, w, h, lo) { var n = F.n, x, y, t, k; for (t = 0; t < 1200; t++) { var ax = rng.int(3, n - 4), ay = rng.int(3, n - 4), ai = ay * n + ax, dir = rng.int(0, 3), ox = [1, -1, 0, 0][dir], oy = [0, 0, 1, -1][dir];
      if (F.wall[ai] || F.water[ai] || F.block[ai] || F.dNow[ai] < lo || F.room[ai] || F.doors[ai] || !F.wall[ai + oy * n + ox]) continue;
      var doorX = ax + ox, doorY = ay + oy, x0 = ox > 0 ? doorX + 1 : ox < 0 ? doorX - w : doorX - (w >> 1), y0 = oy > 0 ? doorY + 1 : oy < 0 ? doorY - h : doorY - (h >> 1), ok = true;
      for (y = y0 - 1; y <= y0 + h && ok; y++) for (x = x0 - 1; x <= x0 + w; x++) { if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || (!F.wall[y * n + x] && !(x === ax && y === ay))) { ok = false; break; } } if (!ok) continue;
      for (y = -2; y <= 2 && ok; y++) for (x = -2; x <= 2; x++) { var j = (doorY + y) * n + doorX + x; if (F.doors[j] || (F.block[j] && !F.wall[j])) { ok = false; break; } } if (!ok) continue;
      var L = [F.portals, F.objs, F.items, F.spawn.foes, F.spawn.npcs, F.traps || [], F.perils || [], F.lairs || []]; for (k = 0; k < L.length && ok; k++) for (x = 0; x < L[k].length; x++) if (Math.abs(L[k][x].x - ax - 0.5) < 1.6 && Math.abs(L[k][x].y - ay - 0.5) < 1.6) { ok = false; break; } if (!ok) continue;
      var id = Math.min(250, (F.chambers ? F.chambers.length : 0) + 1); for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) { F.wall[y * n + x] = 0; F.room[y * n + x] = id; }
      F.wall[doorY * n + doorX] = 0; F.room[doorY * n + doorX] = id; var door = F.doors[doorY * n + doorX] = { x: doorX, y: doorY, state: 'closed', found: true, bars: false, key: null, pick: 0, vert: ox !== 0 };
      var c = { x: x0, y: y0, w: w, h: h, dx: doorX, dy: doorY, vert: ox !== 0, kind: 'den', def: {}, door: door, ox: ox, oy: oy }; if (F.chambers) F.chambers.push(c); return c; } return null; }
  function buildDen(F, q, rng) { var def = D.NPC[q.id], den = D.DENS[q.id], rc = den && R[den.rc]; if (!def || !den || !rc) return null; var S = D.DENS_CFG.size, big = (rc.wall.length + (rc.mid || []).length) > 6 ? 1 : 0, sz = S[big];
    var c = carve(F, rng, sz[0] + rng.int(0, 1), sz[1] + rng.int(0, 1), D.DENS_CFG.minD) || carve(F, rng, S[0][0], S[0][1], 5); if (!c) return null; var n = F.n;
    var kx = c.ox > 0 ? c.x + c.w - 2 : c.ox < 0 ? c.x + 1 : c.x + (c.w >> 1), ky = c.oy > 0 ? c.y + c.h - 2 : c.oy < 0 ? c.y + 1 : c.y + (c.h >> 1);
    /* v0.37: one who sits at a table sits on its far side, facing the door, with an empty chair on the near side for whoever comes in */
    var pre = null; if (den.table) { var tx = c.x + (c.w >> 1), ty = c.y + (c.h >> 1); kx = tx + c.ox; ky = ty + c.oy; pre = { put: [[den.table, tx, ty, c.ox !== 0 ? 1 : 0], ['chair', kx, ky, 0], ['chair', tx - c.ox, ty - c.oy, 0]], laneTo: { x: tx - c.ox, y: ty - c.oy } }; q.seated = 1; q.tableAt = [tx, ty]; }
    else if (den.mat) { var mx = c.x + (c.w >> 1), my = c.y + (c.h >> 1); kx = mx + c.ox; ky = my + c.oy; pre = { put: [[den.mat, mx, my, c.ox !== 0 ? 1 : 0]], reserve: [[kx, ky], [mx - c.ox, my - c.oy]], laneTo: { x: mx - c.ox, y: my - c.oy } }; q.squat = 1; q.tableAt = [mx, my]; }   /* v0.38: the Dicer and his carpet */
    q.x = kx + 0.5; q.y = ky + 0.5; q.den = q.id; q.fixed = 1; c.kind = 'den'; c.den = q.id; if (q.id === 'prisoner') q.chained = 1;   /* in a pen, in irons */
    c.door.state = den.door === 'open' ? 'open' : 'closed'; c.door.bars = den.door === 'bars'; c.door.key = null; c.door.pick = 0; c.door.found = true; c.door.den = q.id;
    furnish(F, c, rc, rng, q, pre); if (pre && D.SEATS && D.SEATS.setChairs) D.SEATS.setChairs(F);
    var d = { id: q.id, rc: den.rc, x: c.x, y: c.y, w: c.w, h: c.h, dx: c.dx, dy: c.dy }; F.dens.push(d); return d; }

  /* where no room can be cut (a cave, open country) they make camp where they stand: a fire, a bedroll, a few of their things. Nothing that could close a passage. */
  function buildCamp(F, q, rng) { var den = D.DENS[q.id], rc = den && R[den.rc], n = F.n, cx = fl(q.x), cy = fl(q.y), used = {}, k = 0; if (!rc) return null; used[cy * n + cx] = 1;
    var open8 = function (x, y) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var i = (y + dy) * n + x + dx; if (x + dx < 2 || y + dy < 2 || x + dx >= n - 2 || y + dy >= n - 2 || F.wall[i] || F.block[i] || F.doors[i] || F.water[i]) return false; } return true; };
    var clearT = function (x, y) { var i = y * n + x; return x > 1 && y > 1 && x < n - 2 && y < n - 2 && !F.wall[i] && !F.block[i] && !F.doors[i] && !F.water[i] && !used[i] && !nearDoorC(x, y) && !takenC(x, y); };
    var nearDoorC = function (x, y) { for (var ddy = -1; ddy <= 1; ddy++) for (var ddx = -1; ddx <= 1; ddx++) if (F.doors[(y + ddy) * n + x + ddx]) return true; return false; };
    var takenC = function (x, y) { var L = [F.props, F.objs, F.portals, F.items, F.traps || [], F.lore || [], F.perils || [], F.lairs || [], F.spawn.npcs, F.spawn.foes], a, j; for (a = 0; a < L.length; a++) for (j = 0; j < L[a].length; j++) if (Math.abs(L[a][j].x - x - 0.5) < 1.1 && Math.abs(L[a][j].y - y - 0.5) < 1.1 && L[a][j] !== q) return true; return false; };
    var put = function (id, x, y) { if (!R3.propFn(id)) return false; var p = { id: id, v: (D.ROOMS.models || {})[id] ? D.ROOMS.paletteOf(F.area || '') : rng.int(0, 2), x: x + 0.5, y: y + 0.5, rot: rng.int(0, 3), den: 1 }; F.props.push(p); used[y * n + x] = 1; if (R3.PROP_SOLID[id]) F.block[y * n + x] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) { p.ltR = { x: p.x, y: p.y, r: lt[3], c: lt, warm: true, fire: true }; F.lights.push(p.ltR); } k++; return true; };
    var ring = []; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) if (dx || dy) ring.push([cx + dx, cy + dy]); rng.shuffle(ring);
    if (den.mat) {   /* v0.38: the carpet first, beside him, before the fire and the bedroll take the ground */ var md = [[1, 0], [-1, 0], [0, 1], [0, -1]], mi; for (mi = 0; mi < 4; mi++) { var ax = cx + md[mi][0], ay = cy + md[mi][1]; if (clearT(ax, ay)) { put(den.mat, ax, ay); q.squat = 1; q.tableAt = [ax, ay]; break; } } }
    var want = ['campfire', 'bedroll'].concat((rc.soft || []).filter(function (id) { return !R3.PROP_SOLID[id]; }).slice(0, 3)), solid = rc.wall.concat(rc.mid || []).filter(function (id) { return R3.PROP_SOLID[id] && D.ROOMS.low.test(id); }).slice(0, 2);
    want.forEach(function (id) { for (var i = 0; i < ring.length; i++) if (clearT(ring[i][0], ring[i][1]) && Math.abs(ring[i][0] - cx) + Math.abs(ring[i][1] - cy) > 1) { put(id, ring[i][0], ring[i][1]); break; } });
    solid.forEach(function (id) { for (var i = 0; i < ring.length; i++) if (clearT(ring[i][0], ring[i][1]) && open8(ring[i][0], ring[i][1]) && Math.abs(ring[i][0] - cx) + Math.abs(ring[i][1] - cy) > 1) { put(id, ring[i][0], ring[i][1]); break; } });
    if (den.table) { var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], di; for (di = 0; di < 4; di++) { var tx2 = cx + dirs[di][0], ty2 = cy + dirs[di][1], gx2 = cx + dirs[di][0] * 2, gy2 = cy + dirs[di][1] * 2; used[cy * n + cx] = 0; if (clearT(tx2, ty2) && open8(tx2, ty2) && clearT(gx2, gy2)) { put(den.table, tx2, ty2); put('chair', gx2, gy2); if (R3.propFn('chair')) { F.props.push({ id: 'chair', v: 0, x: cx + 0.5, y: cy + 0.5, rot: 0, den: 1 }); } q.seated = 1; used[cy * n + cx] = 1; break; } used[cy * n + cx] = 1; } if (D.SEATS && D.SEATS.setChairs) D.SEATS.setChairs(F); }
    if (!k) return null; q.den = q.id; q.fixed = 1; q.camp = 1; var d = { id: q.id, rc: den.rc, camp: 1, x: cx - 2, y: cy - 2, w: 5, h: 5, dx: cx, dy: cy }; F.dens.push(d); return d; }

  var gen0 = COY.genFloor;
  COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments); F.dens = F.dens || [];
    try { if (F.densDone) return F; F.densDone = 1; var rng = COY.RNG((F.seed ^ 0x0de5) >>> 0), n = F.n, first = fid === (run.startFid || 'cells#0'), i, any = false;
      /* the keepers' rooms: shut, not locked */
      (F.events || []).forEach(function (e) { var d = F.doors[e.dy * n + e.dx]; if (d && d.state === 'open' && D.KEEPER_DOORS[e.kind] !== 'open') { d.state = 'closed'; d.key = null; d.pick = 0; d.found = true; d.kept = 1; } });
      /* v0.40: fewer, and plain ones in the cells. Done here, with these dice, so that nothing else on any floor is laid out differently for it. People of the road are not touched */
      var CFG = D.DENS_CFG, plain = CFG.basicIn.test(F.area || String(fid).split('#')[0]), thin = COY.RNG((F.seed ^ 0x7a11) >>> 0), bk = Object.keys(CFG.basic);
      F.spawn.npcs = F.spawn.npcs.filter(function (q) { if (q.fixed || q.chained || !D.DENS[q.id]) return true; var keep = thin() < CFG.keep, pick = thin.weighted(bk, function (k) { return CFG.basic[k]; }); if (!keep) return false; if (plain && !CFG.basic[q.id]) q.id = pick; return true; });
      /* one more kept room, now and then, on floors past the first */
      if (!first && !(F.def.boss && F.idx === D.floorsOf(F.area) - 1) && F.spawn.npcs.filter(function (q) { return !q.fixed; }).length < 2 && rng() < D.DENS_CFG.more) { var kinds = D.NPCS.filter(function (m) { return m.rar === 'rare' && D.DENS[m.id] && (!plain || CFG.basic[m.id]); }), id = rng.weighted(kinds, function (m) { return D.ENC_W[m.id] || 1; }).id; if (!F.spawn.npcs.some(function (q) { return q.id === id; })) { var sp = F.randSpot(rng, 8); F.spawn.npcs.push({ id: id, x: sp.x, y: sp.y }); } }
      F.dNow = new Int16Array(n * n); F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), F.dNow, 0, function () { return true; });   /* fresh distances, kept apart from the floor's own: furniture set down since the last count may have walled off a corner */
      for (i = 0; i < F.spawn.npcs.length; i++) { var q = F.spawn.npcs[i]; if (q.fixed || q.chained || !D.DENS[q.id]) continue; if ((F.kind !== 'cave' && !F.def.out && buildDen(F, q, rng)) || buildCamp(F, q, rng)) any = true; }
      delete F.dNow; if (any) F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), F.d0, 0, function () { return true; });
    } catch (e) { COY.densError = COY.densError || e; }
    return F; };

  // ------------------------------------------------------------------ living with them
  /* shut is not locked: a hand opens it */
  var ud0 = g.useDoor; g.useDoor = function (d) { if (d && d.found && d.state === 'closed' && (d.den || d.kept) && !d.key) { g.openDoor(d); if (!g.run.saidShut) { g.run.saidShut = 1; g.log(d.bars ? 'The bars are shut, not locked. They swing.' : 'The door is shut, not locked. Somebody lives here.', '#d8d0b8'); } return true; } return ud0.apply(g, arguments); };
  g.denAt = function (x, y) { var F = g.F; if (!F || !F.dens) return null; for (var i = 0; i < F.dens.length; i++) { var d = F.dens[i]; if (x >= d.x && y >= d.y && x < d.x + d.w && y < d.y + d.h) return d; } return null; };
  var up0 = g.update; if (up0) g.update = function () { var r = up0.apply(g, arguments), p = g.p; if (p && g.F && g.F.dens && g.F.dens.length && !g.run.over && COY.stateName === 'play') { var d = g.denAt(p.x, p.y); if (d && !d.met) { d.met = 1; var den = D.DENS[d.id]; if (den && den.say) g.log(den.say, '#d8c8a0'); } } return r; };
  /* who walks in: people of the road, from where you have not been */
  g.roadEncounter = function () { var F = g.F, p = g.p, RD = D.ROAD, n = F.n; if (!F || F.id === (g.run.startFid || 'cells#0') || (F.roadMet || 0) >= RD.perFloor) return null;
    var ids = Object.keys(RD.folk).filter(function (k) { return D.NPC[k] && !g.npcs.some(function (m) { return m.id === k && !m.dead; }); }); if (!ids.length) return null; var id = g.rng.weighted(ids, function (k) { return RD.folk[k]; }), s = null, t;
    for (t = 0; t < 80 && !s; t++) { var c = g.spotNear(RD.r[0], RD.r[1]); if (!c) continue; var i = fl(c.y) * n + fl(c.x); if ((F.vis && F.vis[i]) || (!RD.behind[id] && F.seen[i]) || g.denAt(c.x, c.y) || (g.eventAt && g.eventAt(c.x, c.y)) || F.room[i]) continue; s = c; }
    if (!s) return null; var m = g.addNpc(id, s.x, s.y); m.road = 1; F.roadMet = (F.roadMet || 0) + 1; g.log(id === 'stalker' ? 'You are being followed.' : RD.behind[id] ? 'Footsteps on the road. Someone is travelling the same way.' : 'Someone is on the road ahead.', '#ffe060'); return m; };

  // ------------------------------------------------------------------ music for the eight
  (function () { var TM = D.MUSIC; if (!TM) return; var PMIN = [[0, 0, 5, 6], [3, 3, 0, 4]], PDRONE = [[0, 0, 0, 0], [0, 0, 1, 0]], PMAJ = [[0, 3, 4, 0], [5, 3, 0, 4]], PDARK = [[0, 0, 1, 0], [5, 5, 6, 0]];
    function th(nm, bpm, rootHz, scale, lead, arp, pad, bass, perc, x) { var o = { n: nm, bpm: bpm, root: rootHz, scale: scale, lead: lead, voice: lead, arp: arp, pad: pad, bass: bass, perc: perc, prog: PMIN, style: 'pick', dens: 0.6 }; if (x) for (var k in x) o[k] = x[k]; return o; }
    var NEW = { n_widow: th('The Widow', 58, 123.5, [0, 1, 3, 4, 6, 7, 9], 'glass', 'harp', 'dark', null, 'heart', { prog: PDARK, style: 'waltz', dens: 0.45, percFrom: 0 }),
      n_nurse: th('The Sister', 64, 174.6, [0, 2, 4, 5, 7, 9, 11], 'flute', 'harp', 'strings', null, null, { prog: PMAJ, style: 'pick2', dens: 0.5 }),
      n_veteran: th('The Old Sergeant', 96, 110, [0, 2, 3, 5, 7, 9, 10], 'horn', 'gtr12', null, 'bass', 'war', { style: 'two', percFrom: 0 }),
      n_alewife: th('The Alewife', 120, 196, [0, 2, 4, 5, 7, 9, 10], 'whistle', 'gtr12', null, 'bass', 'clap', { prog: PMAJ, style: 'two', percFrom: 0, dens: 0.7 }),
      n_gambler: th('The Dicer', 112, 130.8, [0, 3, 5, 6, 7, 10, 12], 'reed', 'pizz', null, 'bass', 'hat', { style: 'ost', percFrom: 0, dens: 0.65 }),
      n_bathmaid: th('The Bath', 70, 220, [0, 2, 4, 7, 9, 12, 14], 'ney', 'harp', 'strings', null, null, { prog: PDRONE, style: 'roll', dens: 0.5 }),
      n_sculptress: th('The Sculptress', 84, 164.8, [0, 2, 4, 6, 7, 9, 11], 'box', 'pizz', null, 'bass', 'anvil', { prog: PMAJ, style: 'pick2', percFrom: 1, dens: 0.5 }),
      n_oracle: th('The Oracle', 52, 146.8, [0, 1, 4, 5, 7, 8, 11], 'choir', 'harp', 'dark', null, 'bell', { prog: PDRONE, drone: 1, style: 'roll', percFrom: 0, dens: 0.4, chorus: 1 }) };
    Object.keys(NEW).forEach(function (k) { if (!TM[k]) TM[k] = NEW[k]; D.NPC_MUSIC[k.substr(2)] = k; }); })();
})(typeof window !== 'undefined' ? window : globalThis);
