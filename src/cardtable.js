/* CRIMES OF YORE: v0.37. Two people at card tables.
   The Card Reader and the Gambler each sit on the far side of a table in a room of their own, with an empty chair facing them. They do not
   move and they do not come looking for you. Sit down (E on the chair), or speak to them.

   THE READING. She lays four cards on the table, one at a time, and says what each is. They are yours to keep. What the four mean
   together (D.CARDS.fate) is done to you when the last is down: one reading in a hundred is your death, two in a hundred raise you a
   level, and the rest is a spread of small goods and ills.

   HARROW. The gambler's game. Five cards each, a card led and a card answered, first to three. Which card takes which is in
   D.CARDS.trick and is never told to the player: the table shows who took the trick and nothing else. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, G = COY.gfx, R3 = COY.r3, A = COY.audio, UI = COY.ui, T = G.text, W = COY.W, fl = Math.floor, C = D.CARDS;

  // ------------------------------------------------------------------ the two of them, and where they sit
  var R = D.ROOMS.recipes;
  if (!R.cardparlour) { R.cardparlour = { say: 'A small room hung with beads and dark cloth. A woman sits behind a table with a deck squared in front of her, and the other chair is pulled out.', wall: ['beadcurtain', 'tapestry', 'candelabra', 'incenseburner', 'jewelbox', 'orb'], mid: [], soft: ['rug', 'cushion', 'smokelamp', 'candlestand', 'petals'], kept: 1 }; D.SCENES.room_cardparlour = { say: R.cardparlour.say, rad: 0, make: function () {} }; }
  function N(id, n, rar, P, say, opts) { var o = { id: id, n: n, rar: rar, P: P, say: say, opts: opts }; D.NPCS.splice(D.NPCS.length - 2, 0, o); D.NPC[id] = o; return o; }
  function buy(l, k, cost, say) { var c = g.price(cost); return { l: l + ' (' + c + 'g)', off: g.p.gold < c, f: function () { g.p.gold -= c; g.give(g.mkItem(k, {})); return say || 'stay'; } }; }
  D.READING = { card: 20, cost: [40, 3], odds: { doom: 0.01, ascent: 0.02 }, pace: [1.1, 2.4, 0.028], pos: ['What lies behind you', 'What stands beside you', 'What waits ahead', 'What it will cost you'], voice: { gender: 1, age: 46 } };
  D.HARROW = { hand: 5, to: 3, own: 10, games: 8, stake: [15, 2], err: 0.45, leadBest: 0.2, pace: [0.8, 1.25], marked: 3 };
  var RD = D.READING, HW = D.HARROW;

  N('fortuneteller', 'The Card Reader', 'rare', { breast: 1, fit: 3, fitCol: [60, 16, 70], garb: 'fine', top: [60, 16, 70], legs: [30, 14, 36], hat: 'turban', turbanC: [90, 20, 40], hair: 2, hstyle: 2, hairCol: [18, 12, 18], skin: [206, 160, 130], lip: [140, 20, 40], shoulder: 0.9, pendant: 2, eyeGlow: [200, 170, 255] },
    'She does not look up. "Sit. Four cards. You keep them, and whatever they bring."', function (gg, n) { var p = g.p, c = g.price(RD.cost[0] + (g.area.tier || 0) * RD.cost[1]);
      return [{ l: n.used ? 'She has read for you. The cards will not be asked twice' : 'Have the cards read (' + c + 'g)', off: n.used || p.gold < c || !!g.reading, f: function () { p.gold -= c; n.used = 1; g.startReading(n); } }, buy('A card case', 'carddeck', D.ITEMS.carddeck.cost, 'For keeping them together. They do not like to be apart.'),
        { l: 'Buy a card from her deck (' + g.price(RD.card) + 'g)', off: p.gold < g.price(RD.card) || (n.sold || 0) >= 3, f: function () { p.gold -= g.price(RD.card); n.sold = (n.sold || 0) + 1; var it = g.mkCard(fl(g.rng() * 22), 'read'); g.give(it); return 'She cuts the deck without looking and turns one over. “' + D.TAROT[g.cardNo(it)][0] + '. It wanted to go with you.”'; } },
        { l: 'Ask what the cards are', off: n.told, f: function () { n.told = 1; return 'Twenty-two. They are older than this place and they will be here when it is a hole in the ground. Some of them have been through hands that left a mark on them. You will know those when you hold one.'; } }]; });
  /* the gambler is the man who had the dice in v0.36: the same room, the same sleeves, a better game */
  (function () { var gm = D.NPC.gambler; if (!gm) return; gm.n = 'The Gambler'; gm.say = 'He squares a deck with one hand and does not explain anything. "Harrow. First to three. Sit, or do not."';
    gm.opts = function (gg, n) { var p = g.p, st = HW.stake[0] + (g.area.tier || 0) * HW.stake[1], own = g.cardsHeld().length >= HW.own, left = (n.games || 0) < HW.games;
      return [{ l: 'Play a hand for ' + st + ' gold', off: p.gold < st || !left || !!g.harrow, f: function () { g.startHarrow(n, { gold: st }); } },
        { l: own ? 'Play your own cards, a card for a card' : 'Play your own cards (you would need ten)', off: !own || !left || !!g.harrow, f: function () { g.startHarrow(n, { card: 1 }); } },
        { l: 'Watch his hands (Acuity)', off: n.accused, f: function () { n.accused = 1; if (g.check('acu', 12) || g.flag('racketeer')) { n.caught = 1; return 'You see it: he reads the backs. You say so, quietly. He looks at you for a while, and then turns his own hand face up on the table, and leaves it that way.'; } g.luck(-1); return 'You see nothing. He sees you looking.'; } },
        buy('A card case', 'carddeck', D.ITEMS.carddeck.cost, 'Black leather. Holds a deck. Does not hold aces, whatever you have heard.')]; }; })();
  D.ENC_W.fortuneteller = 3; D.ENC_W.gambler = 3;   /* rare, but not so rare that a sentence never finds a table: about one floor in thirty has each */
  D.DENS.fortuneteller = { rc: 'cardparlour', table: 'cardtable', say: R.cardparlour.say };
  D.DENS.gambler.table = 'cardtable'; D.DENS.gambler.say = 'A gaming den. One man at the card table, shuffling, with the chair across from him pushed out a little with his foot.';
  if (D.MUSIC && !D.MUSIC.n_fortuneteller) { D.MUSIC.n_fortuneteller = { n: 'The Card Reader', bpm: 60, root: 138.6, scale: [0, 1, 4, 5, 7, 8, 10], lead: 'ney', voice: 'ney', arp: 'harp', pad: 'dark', bass: null, perc: 'bell', prog: [[0, 0, 0, 0], [0, 0, 1, 0]], style: 'waltz', dens: 0.42, percFrom: 0, drone: 1 }; D.NPC_MUSIC.fortuneteller = 'n_fortuneteller'; }

  /* seated people stay seated, and know their table */
  var an0 = g.addNpc; g.addNpc = function (id, x, y, o) { var n = an0.apply(g, arguments); if (n && o && o.seated) { n.seated = 1; n.fixed = 1; var t = g.cardTableOf(n); if (t) { n.ang = Math.atan2(t.y - n.y, t.x - n.x); t.keeper = n.id; } } return n; };
  g.cardTableOf = function (who) { var F = g.F, best = null, bd = 1.8; if (!F) return null; F.props.forEach(function (q) { if (q.broken || q.id !== 'cardtable') return; var d = Math.hypot(q.x - who.x, q.y - who.y); if (d < bd) { bd = d; best = q; } }); return best; };
  function keeperAt(t) { return t ? g.npcs.filter(function (n) { return !n.dead && n.seated && Math.hypot(n.x - t.x, n.y - t.y) < 1.8; })[0] : null; }
  function guestChair(t, n) { var F = g.F, best = null, bd = 1.8; F.props.forEach(function (q) { if (q.broken || q.id !== 'chair') return; var d = Math.hypot(q.x - t.x, q.y - t.y); if (d < bd && Math.hypot(q.x - n.x, q.y - n.y) > 0.6) { bd = d; best = q; } }); return best; }
  /* sit in the empty chair and you are spoken to, not shown an empty table */
  var sit0 = g.sit; g.sit = function (pr) { pr = pr || (g.seatNear && g.seatNear()); var r = sit0.call(g, pr), p = g.p; try { if (r && p && p.sit && pr) { var t = g.cardTableOf(pr), n = keeperAt(t); if (n && !g.reading && !g.harrow) { if (g.overlay === 'stash' && g.stashAt === t) { g.overlay = null; g.stashAt = null; } g.dialog = { npc: n, reply: null }; } } } catch (e) { COY.cardsError = COY.cardsError || e; } return r; };
  /* where there is no table (a camp in a cave) she lays them on a cloth on the ground */
  function clothOf(n) { n.cloth = n.cloth || { id: 'cardtable', x: n.x, y: n.y, stash: [], noStash: 1, cloth: 1 }; return n.cloth; }
  function seatHero(n) { var p = g.p, t = g.cardTableOf(n); if (!t) return null; if (!p.sit) { var ch = guestChair(t, n); if (ch && g.dist(ch, p) < 3.2) { var dlg = g.dialog; try { p.x = ch.x; p.y = ch.y; sit0.call(g, ch); } catch (e) { /* stands */ } if (g.overlay === 'stash') { g.overlay = null; g.stashAt = null; } g.dialog = dlg; } } return t; }

  // ------------------------------------------------------------------ the reading
  function hand4(want) { var i, h, f, t; for (t = 0; t < 4000; t++) { var pool = []; for (i = 0; i < 22; i++) pool.push(i); h = []; for (i = 0; i < 4; i++) h.push(pool.splice(fl(g.rng() * pool.length), 1)[0]); f = C.fate(h); if (want === 'other' ? (f !== 'doom' && f !== 'ascent') : f === want) return h; } return want === 'doom' ? [13, 12, 5, 15] : want === 'ascent' ? [19, 3, 9, 21] : [0, 5, 9, 10]; }
  g.dealReading = function () { var r = g.rng(), O = RD.odds; return hand4(r < O.doom ? 'doom' : r < O.doom + O.ascent ? 'ascent' : 'other'); };
  function says(n, line, col) { g.log(n.def.n + ': \u201c' + line + '\u201d', col || '#d0b0ff'); try { if (A.speak) A.speak(line, RD.voice, 'weary'); } catch (e) { /* no voice */ } }
  g.startReading = function (n, forced) { var t = seatHero(n) || g.cardTableOf(n) || clothOf(n); t.stash = []; t.spread = 1; t.looked = 1; g.reading = { npc: n, table: t, hand: forced || g.dealReading(), i: 0, t: RD.pace[0], done: 0 }; g.reading.fate = C.fate(g.reading.hand); g.dialog = null; g.stashAt = t; g.overlay = 'stash'; return true; };
  var FATE = {
    doom: ['She turns the last card and stops breathing. \u201cOh,\u201d she says. \u201cNo. He has been waiting for you.\u201d', function () { g.callLucifer(); }],
    ascent: ['The World, and the light with it. Whatever you were when you sat down, you are more than that now.', function (p) { g.levelUp(); }],
    fair: ['Nothing agrees with anything, but it all leans your way. Go on. You are watched kindly.', function (p) { g.luck(1); }],
    foul: ['Nothing agrees, and none of it is good. I would walk carefully.', function (p) { g.luck(-1); }],
    silence: ['The cards say nothing you did not know. That is worth knowing.', function (p) { g.addXp(Math.round(D.xpNeed(p.lvl) * 0.05)); }],
    'wheel+': ['Fortune twice, and smiling both times. Look in your purse.', function (p) { var v = 40 + (g.area.tier || 0) * 8; p.gold += v; g.log('There is gold in your purse that was not there: ' + v + '.', '#ffd060'); }],
    'wheel-': ['Fortune twice, with her back to you. What you hold, you will not hold long.', function (p) { var v = fl(p.gold * 0.25); p.gold -= v; if (v) g.log('Your purse is lighter by ' + v + ' gold. You did not see it go.', '#ff9060'); }],
    'crown+': ['Two of the crown, and both upright. You will be stronger for this, and I do not mean in spirit.', function (p) { g.raise(g.rng() < 0.5 ? 'str' : 'end', 1); }],
    'crown-': ['Two of the crown, and neither kind. Your arm will fail you when you ask the most of it.', function (p) { if (g.afflict) g.afflict('weakness', 'the cards'); else g.luck(-1); }],
    'bone+': ['The grave, twice, and it has looked at you and looked away. Once. It will not again.', function (p) { g.run.spite = 0; g.log('The blow that should kill you will not: once more.', '#ffd060'); }],
    'bone-': ['The grave, twice. Sit still. This is going to hurt now, and not later.', function (p) { if (g.woundYou) g.woundYou('heavy', null); p.hp = Math.max(1, p.hp - Math.round(p.d.maxHp * 0.15)); }],
    'flame+': ['Two of the flame, burning clean. Give me your hand. No: the one that holds the weapon.', function (p) { var w = p.eq.weapon; if (w && (w.ench || 0) < 5) { w.ench = (w.ench || 0) + 1; g.recalc(); g.log('Your ' + g.itemName(w, true) + ' is warm, and better than it was.', '#ffd060'); } else { p.fp = p.d.maxFp; } }],
    'flame-': ['Two of the flame, and it is not the kind that warms. Something you carry has turned on you.', function (p) { g.curseOne(); }],
    'cup+': ['The cup, twice, and full both times. Drink.', function (p) { g.heal(9999); if (g.cureWoes) g.cureWoes({ poison: 3, disease: 3 }); g.cure('poison'); g.cure('bleed'); p.fp = p.d.maxFp; }],
    'cup-': ['The cup, twice, and something in it. I am sorry. It is already in you.', function (p) { if (g.afflict) g.afflict('gutter', 'the cards'); p.nut = Math.min(p.nut, 400); }],
    'veil+': ['The veil, twice, and it lifts. Look at what you carry. Look at where you are.', function (p) { g.identifyAll(); g.mapArea(); }],
    'veil-': ['The veil, twice, and it falls. Where did you come in? You do not remember. Nor do I.', function (p) { var F = g.F, i; for (i = 0; i < F.seen.length; i++) if (!F.vis || !F.vis[i]) F.seen[i] = 0; F.fogDirty = 1; g.status(p, 'confuse', 6); }] };
  D.READING.fates = FATE;
  function readingTick(dt) { var r = g.reading, p = g.p; if (!r) return; if (g.run.over) { g.reading = null; return; } if (!r.done && (g.overlay !== 'stash' || g.stashAt !== r.table)) { g.stashAt = r.table; g.overlay = 'stash'; }
    r.t -= dt; if (r.t > 0) return;
    if (r.i < 4) { var n = r.hand[r.i], it = g.mkCard(n, 'read'), line = RD.pos[r.i] + ': ' + D.TAROT[n][0] + '. ' + D.TAROT[n][1]; r.table.stash.push(it); if (A.sfx) A.sfx('pickup'); says(r.npc, line); r.i++; r.t = RD.pace[1] + line.length * RD.pace[2]; return; }
    if (!r.done) { r.done = 1; var f = FATE[r.fate] || FATE.silence; says(r.npc, f[0], r.fate === 'doom' ? '#ff5030' : '#e8c0ff'); g.run.readings = (g.run.readings || 0) + 1; g.run.lastFate = r.fate; try { f[1](p); } catch (e) { COY.cardsError = COY.cardsError || e; } if (r.fate !== 'doom') { if (r.table.cloth) { g.overlay = null; g.stashAt = null; while (r.table.stash.length) g.give(r.table.stash.shift(), true); g.log('She gathers the four cards and puts them in your hand. They are yours.', '#c0a0ff'); } else g.log('The four cards are yours. Take them from the table.', '#c0a0ff'); } r.t = 0.5; return; }
    g.reading = null; }
  /* the one reading in a hundred */
  function F2(id, n, rig, P, lv, hp, dmg, spd, ac, ai, tags, o) { o = o || {}; o.id = id; o.n = n; o.rig = rig; o.P = P; o.lv = lv; o.hp = hp; o.dmg = dmg; o.spd = spd; o.ac = ac; o.ai = ai; o.tags = tags || ''; D.FOES[id] = o; }
  if (!D.FOES.lucifer) F2('lucifer', 'Lucifer', 'human', { skin: [70, 12, 14], horns: 1, wings: 1, tail: 1, garb: 'none', h: 1.35, bulk: 1.6, weapon: 'trident', glowWeapon: [255, 120, 30], eyeGlow: [255, 210, 90], glow: [255, 80, 30], hair: 0 }, 66, 6666, [160, 260], 5.2, 18, 'melee', 'demon', { lore: 'He is only ever met once. The cards say when.', pcol: '#ff5020', sc: 1.25, once: 1 });
  g.callLucifer = function () { var p = g.p, r = g.reading, n = r && r.npc, t = r && r.table, at = n || p; g.overlay = null; g.stashAt = null; if (p.sit && g.stand) g.stand(); if (n) n.dead = true;
    var e = null; try { e = g.spawnFoe('lucifer', at.x, at.y, { noElite: 1, plain: 1 }); if (e) { e.aware = 2; e.n = 'Lucifer'; } } catch (err) { COY.cardsError = COY.cardsError || err; }
    g.log('The candles go out. Something stands up out of the table that was not sitting at it.', '#ff3020'); if (g.shake) g.shake(10); if (A.fx) A.fx('rumble'); g.doomFire = { t: 0, n: 0, x: (t || p).x, y: (t || p).y }; return e; };
  function doomTick(dt) { var d = g.doomFire, p = g.p; if (!d) return; if (g.run.over) { g.doomFire = null; return; } d.t -= dt; if (d.t > 0) return; d.t = 0.35; d.n++;
    for (var k = 0; k < 6; k++) { var a = g.rng() * 6.2832, rr = g.rng() * 4; g.zones.push({ x: d.x + Math.cos(a) * rr, y: d.y + Math.sin(a) * rr, r: 1.4, t: 0.5, T: 0.5, dmg: 0, dt: 'fire', c: '#ff6020', all: 0, cause: 'Burned by Lucifer' }); if (g.burst) g.burst(p.x + Math.cos(a) * 0.6, p.y + Math.sin(a) * 0.6, '#ff7020', 6); }
    g.hurt(Math.max(4, p.d.maxHp * 0.3), 'Read his own death in the cards, and met it', 'fire'); if (d.n >= 9 && !g.run.over && !g.god) g.die('Read his own death in the cards, and met it'); if (d.n >= 12) g.doomFire = null; }

  // ------------------------------------------------------------------ Harrow: the rules as a machine, apart from any picture of them
  var H = D.HARROW;
  function plain(n) { return { n: n, pre: null, suf: null }; }
  /* how good a card is to lead with: how many of the twenty-two plain cards it takes */
  H.strength = function (c) { var k = 0; for (var i = 0; i < 22; i++) if (C.trick(c, plain(i)) > 0) k++; return k; };
  H.aiLead = function (hand, rnd, best) { if (rnd() < (best === undefined ? H.leadBest : best)) { var bi = 0, bs = -1; hand.forEach(function (c, i) { var s = H.strength(c) + (C.worthOf(c) > 1 ? 0.5 : 0); if (s > bs) { bs = s; bi = i; } }); return bi; } return fl(rnd() * hand.length); };
  H.aiReply = function (hand, lead, rnd, err) { if ((lead.pre && C.pre[lead.pre].blind) || rnd() < (err === undefined ? H.err : err)) return fl(rnd() * hand.length); var win = -1, wp = 1e9, lose = -1, lp = 1e9; hand.forEach(function (c, i) { var s = H.strength(c); if (C.trick(lead, c) < 0) { if (s < wp) { wp = s; win = i; } } else if (s < lp) { lp = s; lose = i; } }); return win >= 0 ? win : lose; };
  /* one whole game between two ways of playing. me/him: { lead(hand, rnd), reply(hand, lead, rnd) }. Returns 1, -1 or 0. */
  H.sim = function (me, him, rnd, myHand, hisHand, meFirst) { var a = myHand.slice(), b = hisHand.slice(), sa = 0, sb = 0, turn = meFirst ? 1 : -1; while (a.length && b.length && sa < H.to && sb < H.to) { var L, Rp, w; if (turn > 0) { L = a.splice(me.lead(a, rnd), 1)[0]; Rp = b.splice(him.reply(b, L, rnd), 1)[0]; w = C.trick(L, Rp); if (w > 0) sa += C.worthOf(L); else { sb += C.worthOf(Rp); turn = -1; } } else { L = b.splice(him.lead(b, rnd), 1)[0]; Rp = a.splice(me.reply(a, L, rnd), 1)[0]; w = C.trick(L, Rp); if (w > 0) sb += C.worthOf(L); else { sa += C.worthOf(Rp); turn = 1; } } } return sa > sb ? 1 : sb > sa ? -1 : 0; };
  H.deckOf = function (n) { if (!n.deck) { n.deck = []; for (var i = 0; i < 22; i++) n.deck.push(plain(i)); var ks = Object.keys(C.pre).filter(function (k) { return !C.pre[k].bad; }); for (i = 0; i < H.marked; i++) n.deck[fl(g.rng() * 22)].pre = ks[fl(g.rng() * ks.length)]; } return n.deck; };
  function draw(pool, k) { var out = [], p = pool.slice(); while (out.length < k && p.length) out.push(p.splice(fl(g.rng() * p.length), 1)[0]); return out; }

  g.startHarrow = function (n, stake) { var p = g.p, dk = H.deckOf(n), his = draw(dk, H.hand), own = !!stake.card, mine;
    if (own) mine = draw(g.cardsHeld().map(C.asPlay), H.hand); else mine = draw(dk.filter(function (c) { return his.indexOf(c) < 0; }), H.hand);
    seatHero(n); n.games = (n.games || 0) + 1; if (stake.gold) p.gold -= stake.gold;
    g.harrow = { npc: n, stake: stake, own: own, me: mine, him: his, score: [0, 0], lead: null, reply: null, turn: (n.games % 2) ? 1 : -1, phase: null, t: 0, over: null, last: null, shown: !!n.caught, took: [] };
    g.harrow.phase = g.harrow.turn > 0 ? 'me' : 'him'; g.harrow.t = H.pace[0]; g.dialog = null; g.overlay = 'harrow'; return g.harrow; };
  function settle(h) { var p = g.p, n = h.npc, me = h.score[0], him = h.score[1], res = me > him ? 1 : him > me ? -1 : 0; h.over = res; h.phase = 'over';
    if (h.stake.gold) { if (res > 0) { p.gold += h.stake.gold * 2; g.log('The hand is yours. He pays ' + h.stake.gold + ' gold without looking at it.', '#ffd060'); } else if (res < 0) { if (!h.left) g.log('The hand is his. Your ' + h.stake.gold + ' gold is already in his sleeve.', '#ff9060'); } else { p.gold += h.stake.gold; g.log('Neither of you takes it. He pushes your stake back.', '#c8c0a8'); } }
    else if (h.last) { if (res > 0) { var won = g.mkCard(h.last.him.n, 'plain'); won.pre = h.last.him.pre; won.suf = h.last.him.suf; g.give(won); g.log('The hand is yours, and so is the card he lost it with: ' + g.itemName(won, true).replace(/^tarot card: /, '') + '.', '#ffd060'); }
      else if (res < 0 && h.last.me.it) { var lost = h.last.me.it, ix = p.inv.indexOf(lost); if (ix >= 0) p.inv.splice(ix, 1); else p.inv.forEach(function (q) { if (q.k === 'carddeck' && q.cards) { var j = q.cards.indexOf(lost); if (j >= 0) q.cards.splice(j, 1); } }); g.recalc(); g.log('The hand is his, and he keeps the card you lost it with: ' + g.itemName(lost, true).replace(/^tarot card: /, '') + '.', '#ff9060'); } else g.log('Neither of you takes it.', '#c8c0a8'); }
    if (res > 0) { n.beat = (n.beat || 0) + 1; g.run.harrowWon = (g.run.harrowWon || 0) + 1; g.train('dealing', 6); if (n.beat === 1) { var prize = g.mkCard(fl(g.rng() * 22), 'prize'); g.give(prize); g.log('He looks at you differently, and slides a card across: ' + g.itemName(prize, true).replace(/^tarot card: /, '') + '. \u201cYou will want that one.\u201d', '#ffd060'); } }
    g.run.harrowPlayed = (g.run.harrowPlayed || 0) + 1; }
  function resolve(h) { var L = h.lead, Rp = h.reply, w = C.trick(L.c, Rp.c), winner = w > 0 ? L.by : Rp.by, wc = w > 0 ? L.c : Rp.c; h.score[winner > 0 ? 0 : 1] += C.worthOf(wc); h.took.push(winner); h.last = { me: L.by > 0 ? L.c : Rp.c, him: L.by > 0 ? Rp.c : L.c, winner: winner }; h.turn = winner; h.lead = null; h.reply = null;
    if (h.score[0] >= H.to || h.score[1] >= H.to || !h.me.length || !h.him.length) settle(h); else { h.phase = h.turn > 0 ? 'me' : 'him'; h.t = H.pace[0]; } }
  /* play the card in your hand at index i */
  g.harrowPlay = function (i) { var h = g.harrow; if (!h || h.phase !== 'me' || !h.me[i]) return false; var c = h.me.splice(i, 1)[0]; if (A.sfx) A.sfx('pickup'); if (!h.lead) { h.lead = { c: c, by: 1 }; h.phase = 'him'; h.t = H.pace[0]; } else { h.reply = { c: c, by: 1 }; h.phase = 'show'; h.t = H.pace[1]; } return true; };
  function harrowTick(dt) { var h = g.harrow; if (!h) return; if (g.run.over) { g.harrow = null; if (g.overlay === 'harrow') g.overlay = null; return; } if (h.phase === 'over' || h.phase === 'me') return; h.t -= dt; if (h.t > 0) return;
    if (h.phase === 'him') { var i; if (!h.lead) { i = H.aiLead(h.him, g.rng); h.lead = { c: h.him.splice(i, 1)[0], by: -1 }; h.phase = 'me'; } else { i = H.aiReply(h.him, h.lead.c, g.rng); h.reply = { c: h.him.splice(i, 1)[0], by: -1 }; h.phase = 'show'; h.t = H.pace[1]; } if (A.sfx) A.sfx('pickup'); return; }
    if (h.phase === 'show') resolve(h); }
  g.leaveHarrow = function () { var h = g.harrow; if (!h) return; if (h.phase !== 'over') { h.score = [0, H.to]; h.left = 1; settle(h); g.log('You get up from a hand half played. It counts as his.', '#ff9060'); } g.harrow = null; if (g.overlay === 'harrow') g.overlay = null; };

  // ------------------------------------------------------------------ the picture of it: a table, two hands, no words
  var PX = 190, PY = 56, PW = 580, PH = 400;
  function cardAt(ctx, c, x, y, w, h, o) { o = o || {}; if (!o.back && COY.seeCard) COY.seeCard(c); var art = o.back ? COY.cardBack() : COY.cardArt(c.it || (c.pre || c.suf ? { k: 'tarot' + c.n, pre: c.pre, suf: c.suf } : c.n)), sm = ctx.imageSmoothingEnabled; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 3, w, h); ctx.imageSmoothingEnabled = w < 60; if (o.dim) ctx.globalAlpha = 0.45; try { ctx.drawImage(art, x, y, w, h); } catch (e) { ctx.fillStyle = '#3a0e14'; ctx.fillRect(x, y, w, h); } ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; if (o.glow) { ctx.strokeStyle = o.glow; ctx.lineWidth = 2; ctx.strokeRect(x - 1, y - 1, w + 2, h + 2); } }
  function token(ctx, x, y, on, mine) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(x + 1, y + 2, 7, 0, 6.2832); ctx.fill(); ctx.fillStyle = on ? (mine ? '#d8b048' : '#8a2028') : '#1a1216'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.fill(); ctx.strokeStyle = on ? (mine ? '#fff0b0' : '#d05060') : '#3a2a30'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.2832); ctx.stroke(); }
  g.drawHarrow = function (ctx) { var h = g.harrow, i, hotName = null; if (!h) return; var frame = (D.INSIDE && D.INSIDE.frame); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, COY.H);
    if (frame) frame(ctx, PX, PY, PW, PH); else { ctx.fillStyle = 'rgba(9,7,10,0.95)'; ctx.fillRect(PX, PY, PW, PH); ctx.strokeStyle = '#5c4a26'; ctx.strokeRect(PX + 3.5, PY + 3.5, PW - 7, PH - 7); }
    ctx.fillStyle = '#22170e'; ctx.fillRect(PX + 14, PY + 14, PW - 28, PH - 60); ctx.fillStyle = '#3e0f16'; ctx.fillRect(PX + 24, PY + 24, PW - 48, PH - 80); try { var gr = ctx.createRadialGradient(PX + PW / 2, PY + 170, 40, PX + PW / 2, PY + 170, 330); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.62)'); ctx.fillStyle = gr; ctx.fillRect(PX + 14, PY + 14, PW - 28, PH - 60); } catch (e) { /* flat */ }
    /* his hand, along the far edge */
    for (i = 0; i < h.him.length; i++) { var hx = PX + PW / 2 - h.him.length * 26 + i * 52 + 5, hy = PY + 32; cardAt(ctx, h.him[i], hx, hy, 42, 64, { back: !h.shown }); if (h.shown && UI.over(hx, hy, 42, 64)) hotName = h.him[i]; }
    /* the two cards in play */
    var cxm = PX + PW / 2, cy = PY + 112, done = h.phase === 'show' && h.lead && h.reply, w = done ? C.trick(h.lead.c, h.reply.c) : 0;
    [h.lead, h.reply].forEach(function (q, k) { if (!q) return; var x = q.by > 0 ? cxm - 70 : cxm + 10, y = cy + (q.by > 0 ? 14 : 0), wins = done && ((k === 0) === (w > 0)); cardAt(ctx, q.c, x, y, 60, 92, { glow: done && wins ? '#ffe070' : null, dim: done && !wins }); if (UI.over(x, y, 60, 92)) hotName = q.c; });
    /* tricks taken: yours to the left, his to the right */
    for (i = 0; i < H.to; i++) { token(ctx, PX + 52, PY + 130 + i * 24, h.score[0] > i, true); token(ctx, PX + PW - 52, PY + 130 + i * 24, h.score[1] > i, false); }
    /* the stake */
    if (h.stake.gold) { for (i = 0; i < 3; i++) { ctx.fillStyle = '#8a6a20'; ctx.beginPath(); ctx.ellipse(cxm - 160, PY + 196 - i * 4, 9, 4, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = '#e8c860'; ctx.lineWidth = 1; ctx.stroke(); } T(ctx, String(h.stake.gold), cxm - 160, PY + 204, { size: 9, kind: 'mono', align: 'center', color: '#e8c860' }); } else cardAt(ctx, { n: 0 }, cxm - 176, PY + 150, 30, 46, { back: true });
    /* your hand, along the near edge */
    var my = PY + PH - 152; UI.regs = UI.regs || {};
    for (i = 0; i < h.me.length; i++) { var mx = PX + PW / 2 - h.me.length * 34 + i * 68 + 4, can = h.phase === 'me', hot = can && UI.over(mx, my, 60, 92); UI.regs['hcard' + i] = { x: mx, y: my, w: 60, h: 92, off: !can }; cardAt(ctx, h.me[i], mx, my - (hot ? 6 : 0), 60, 92, { glow: hot ? '#ffe9a0' : null, dim: !can && h.phase !== 'over' }); if (UI.over(mx, my, 60, 92)) hotName = h.me[i]; if (hot && UI.clicked) { UI.clicked = false; g.harrowPlay(i); break; } }
    /* whose move: a small light on that side of the cloth */
    if (h.phase === 'me' || h.phase === 'him') { ctx.fillStyle = h.phase === 'me' ? '#ffe070' : '#d05060'; ctx.beginPath(); ctx.arc(cxm, h.phase === 'me' ? my - 12 : PY + 104, 3, 0, 6.2832); ctx.fill(); }
    if (h.phase === 'over') { ctx.strokeStyle = h.over > 0 ? '#ffe070' : h.over < 0 ? '#d05060' : '#8a8490'; ctx.lineWidth = 2; ctx.strokeRect(PX + 9.5, PY + 9.5, PW - 19, PH - 51); }
    /* one line: the name of the card under the mouse */
    if (hotName) { var nm = D.TAROT[hotName.n][0], pre = hotName.pre ? C.pre[hotName.pre].n + ' ' : '', suf = hotName.suf ? ' ' + C.suf[hotName.suf].n : ''; T(ctx, (pre ? 'The ' + pre + nm.replace(/^The /, '') : nm) + suf, PX + PW / 2, PY + PH - 34, { size: 12, kind: 'serif', align: 'center', color: '#e6d49a' }); }
    /* the way out: a cross, as on every table */
    var bx = PX + PW - 50, by = PY + PH - 38, bh = UI.over(bx, by, 34, 22); UI.regs.HarrowClose = { x: bx, y: by, w: 34, h: 22, off: false }; ctx.fillStyle = bh ? '#4c4438' : '#2a2830'; ctx.fillRect(bx, by, 34, 22); ctx.strokeStyle = bh ? '#e8c860' : '#96763a'; ctx.lineWidth = 1; ctx.strokeRect(bx + 2.5, by + 2.5, 29, 17); ctx.strokeStyle = bh ? '#ffe9a0' : '#c8ae6a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(bx + 12.5, by + 6.5); ctx.lineTo(bx + 21.5, by + 15.5); ctx.moveTo(bx + 21.5, by + 6.5); ctx.lineTo(bx + 12.5, by + 15.5); ctx.stroke();
    if (bh && UI.clicked) { UI.clicked = false; g.leaveHarrow(); } };
  var dr0 = g.draw; g.draw = function (ctx) { dr0.apply(g, arguments); if (g.overlay === 'harrow' && g.harrow && g.p) g.drawHarrow(ctx); };
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed; if (g.overlay === 'harrow' && g.harrow) { if (P.escape) g.leaveHarrow(); else for (var i = 0; i < 5; i++) if (P[String(i + 1)]) g.harrowPlay(i); COY.pressed = {}; return; }
    if (g.reading && !g.reading.done && g.overlay === 'stash') { COY.pressed = {}; return; }   /* a reading is not walked out of */ return kt0.apply(g, arguments); };
  /* a table is left by leaving it: another floor, another sentence, or simply too far away, and the hand or the reading is over */
  function gone(n) { return !n || n.dead || g.npcs.indexOf(n) < 0 || !g.p || g.dist(n, g.p) > 4.5; }
  var st0 = g.start; if (st0) g.start = function () { g.harrow = null; g.reading = null; g.doomFire = null; return st0.apply(g, arguments); };
  var up0 = g.update; g.update = function (dt) { var r = up0.apply(g, arguments); try { var rdt = Math.min(0.1, dt || 0.016);
      if (g.harrow && gone(g.harrow.npc)) { g.harrow = null; if (g.overlay === 'harrow') g.overlay = null; }
      if (g.reading && !g.doomFire && gone(g.reading.npc)) { if (g.overlay === 'stash' && g.stashAt === g.reading.table) { g.overlay = null; g.stashAt = null; } g.reading = null; } readingTick(rdt); harrowTick(rdt); doomTick(rdt); if (g.harrow && g.overlay !== 'harrow' && g.harrow.phase !== 'over') g.overlay = 'harrow'; else if (g.harrow && g.overlay !== 'harrow') g.harrow = null; } catch (e) { COY.cardsError = COY.cardsError || e; } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
