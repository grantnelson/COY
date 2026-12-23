/* CRIMES OF YORE: v0.42. The Brethren of the First Stone: what they want, what they give, and what they do to those who go down unasked.

   THREE STEPS. A stranger KNOCKS: the Doorward sets a bidding, and when it is done the stranger is a Knocker. A Knocker who has done
   another has CARRIED, and is a Bearer. A Bearer who has done two more may ask the Elder, below, to be shown the Stone, and is a KEEPER.
   (D.ORDER.need: one bidding, two, four.)

   A BIDDING is one of four things, and you are offered two to choose from:
     - bring home what a fallen brother carried (it is on the floor above);
     - bring the cord of one who talked (he is on the floor above, and will not give it up);
     - carry a sealed letter to another lodge, sealed;
     - lay gold on the stone.
   A thing fetched may be brought to any lodge: back down to the one that asked, or on up the road to the next.

   WHAT THEY GIVE.
     - A Knocker eats and drinks at the brethren's table in every lodge, and rises full. Those of the lodge met abroad (they are few, and
       they do not wear it openly) will not raise a hand to a brother.
     - A Bearer may go down to the lower room and ask: the way on, what a thing is, where the brethren meet next, and what the Stone is.
     - A Keeper has been shown the Stone, once, and is not what they were.

   WHAT THEY DO. The lower room is for those who have carried. Anyone else who goes down the stair has every one of them on him at once,
   and they are of many peoples, well armed, and each of them is a match for him. Strike one of them anywhere in a lodge and it is the
   same, and you are FORSWORN: no lodge on the road will have you after, and every one of them will come for you on sight. If you
   somehow kill them, what they carried is better than anything else on the floor.

     g.order()                 your standing: { deg, done, bid, forsworn, shunned, tokens, stone }
     g.orderPeace(e)           whether this one of them is leaving you be
     g.orderWar(F, why)        the lodge on this floor rises
     g.orderItem(ilvl, rar, cls) */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, O = D.ORDER, fl = Math.floor;
  O.voice = { gender: 0, age: 58 };
  O.lore = [
    'Before the first cell was cut the builders set one stone and said one word over it, and swore neither would be lifted. The keep stands on a word nobody alive has heard whole.',
    'The square is black and white because a man is. We do not ask which you are. We ask which you are standing on.',
    'The eye on the wall is shut. It is not asleep. What sees with its lid down cannot be dazzled, and cannot be shown a lie.',
    'Three steps: to knock, to carry, to keep. Nobody has found a fourth. Several have looked. Their names are cut on the stair, face down.',
    'The key with no teeth opens nothing a hand has locked. It was not made for those doors.',
    'The turnkeys scratch a word in the dust against rats. It is a splinter of ours, said wrong. It still works. That should tell you something about the whole of it.',
    'The Overseer is not of us. No Gaol Master ever was. The Executioner knocked once, long ago, and was not answered. It is why he hates a door.',
    'This is not a gaol with a stone under it. It is a stone with a gaol built over it, to keep hands off. What they call the First Prisoner was never sentenced. It was posted.'
  ];
  O.before = { human: 'A turnkey, two floors down. I still am, on the days I am not this.', humanf: 'A magistrate\u2019s wife. He sentences them. I decide which of them knock.', orc: 'Paid in meat, like the rest of mine. Here I am paid in being asked.', dwarf: 'I cut stone. Then I was shown which stone.',
    elf: 'Older than this keep. I watched them lay it. I did not understand what I was watching.', elff: 'I sang at the laying of the first course. I have forgotten the song, and so I am let stay.', darkelf: 'I was sent to kill the Elder of a lodge. I knocked instead.', faun: 'A piper. They heard me through the wall and opened a door I had not seen.',
    minotaur: 'I was kept in the dark at the middle of something. So is the Stone.', goblin: 'Nobody. That was the use of me. Nobody watches nobody carry a letter.', gnome: 'A locksmith. Then I was shown a key with no teeth, and I have not slept well since.', kobold: 'I was under the floor already. They only had to lift the trap.' };

  // ------------------------------------------------------------------ standing
  g.order = function () { var run = g.run; if (!run) return { deg: 0, done: 0 }; if (!run.order) { run.order = { deg: 0, done: 0, bid: null, forsworn: 0, shunned: 0, tokens: 0, last: null, lore: 0, stone: 0 }; if (run.known) ['lodgecase', 'lodgecord', 'lodgeletter', 'lodgetoken'].forEach(function (k) { run.known[k] = true; }); } return run.order; };
  function degOf(done) { var d = 0; O.need.forEach(function (n, i) { if (done >= n) d = i + 1; }); return d; }
  g.orderDegree = function () { return g.order().deg; };
  g.orderTitle = function () { var S = g.order(); return S.forsworn ? 'Forsworn' : O.titles[S.deg]; };
  function kin() { return g.p && g.p.neg && g.p.neg.gender === 1 ? 'Sister' : 'Brother'; }
  function say(e, line, mood) { if (!e) return; g.log(e.n + ': \u201c' + line + '\u201d', '#ffd9a0'); try { if (g.text) g.text(e, '\u201c' + line.split(/[.?!]/)[0] + '.\u201d', '#ffd9a0', true); } catch (x) { /* no floating words */ } try { if (A.speak) A.speak(line, { gender: e.fem ? 1 : 0, age: e.role === 'elder' ? 66 : 44 }, mood || 'calm'); } catch (x2) { /* no voice */ } }
  function fx(n) { try { if (A.fx) A.fx(n); } catch (x) { /* quiet */ } }

  // ------------------------------------------------------------------ the things a bidding is about
  function thing(id, n, d, w, art) { if (!D.ITEMS[id]) D.ITEMS[id] = { id: id, k: id, cls: 'tool', n: n, quest: 1, lodge: 1, p: 0, cost: 0, w: w, stack: [1, 1], d: d, art: art }; }
  thing('lodgecase', 'sealed lead case', 'A flat case of lead, soldered shut, with a shut eye pressed into the seal. Something slides in it. The brethren want it home, unopened.', 1.6, function (b, f, k) { var LEAD = k.M([104, 106, 116], 0.45, 18, { n: 0.3 }), BAND = k.M([62, 62, 72], 0.6, 24);
    k.bx(b, f, -0.17, 0, -0.1, 0.17, 0.075, 0.1, LEAD); k.bx(b, f, -0.175, 0.055, -0.105, 0.175, 0.07, 0.105, BAND); k.bx(b, f, -0.09, 0, -0.103, -0.06, 0.08, 0.103, BAND); k.bx(b, f, 0.06, 0, -0.103, 0.09, 0.08, 0.103, BAND); k.ball(b, f, [0, 0.08, 0], 0.04, 0.012, 0.04, k.M([16, 14, 20], 0.5, 20)); k.cp(b, f, [-0.025, 0.094, 0], [0.025, 0.094, 0], 0.005, 0.005, k.M([226, 222, 210], 0.1, 6)); });
  thing('lodgecord', 'cut cord of a brother', 'A white cord with one knot in it, cut through below the knot. He will not be needing it.', 0.1, function (b, f, k) { var C = k.M([226, 222, 210], 0.1, 6, { n: 0.3 }), i; for (i = 0; i < 15; i++) { var a = i / 16 * 6.2832; k.sp(b, f, [Math.cos(a) * 0.12, 0.016, Math.sin(a) * 0.085], 0.016, C); } k.sp(b, f, [0.12, 0.022, 0.0], 0.03, C); k.cp(b, f, [0.11, 0.016, -0.03], [0.17, 0.016, -0.09], 0.014, 0.008, C); });
  thing('lodgeletter', 'sealed letter', 'Folded in three and shut with black wax: a shut eye. It is addressed to nobody. It is to reach another lodge as it left this one.', 0.05, function (b, f, k) { var P = k.mats.PARCH; k.bx(b, f, -0.15, 0, -0.095, 0.15, 0.014, 0.095, P); k.bx(b, f, -0.15, 0.014, -0.095, 0.15, 0.018, 0.0, k.M([206, 192, 150], 0.05, 4)); k.ball(b, f, [0, 0.022, 0.0], 0.036, 0.01, 0.036, k.M([14, 12, 18], 0.6, 24)); k.cp(b, f, [-0.02, 0.033, 0], [0.02, 0.033, 0], 0.004, 0.004, k.M([226, 222, 210], 0.1, 6)); });
  thing('lodgetoken', 'token of bone, black and white', 'A disc of bone the size of a coin, one face stained black. It was on one of them. A Doorward would know whose.', 0.05, function (b, f, k) { k.K.lathe(b, f, 0, 0, [[0, 0.09], [0.018, 0.09], [0.02, 0.08]], k.mats.BONE, null, { seg: 14 }); k.bx(b, f, -0.085, 0.02, -0.06, 0.0, 0.023, 0.06, k.M([18, 16, 22], 0.4, 16)); });
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.lodge && d.cls !== 'tool') return d.d; if (d && d.lodge) return it.k === 'lodgeletter' && it.broken ? 'The seal is broken. It says only: \u201cThe one who carries this has been told not to read it.\u201d' : d.d; return ci0 ? ci0.apply(g, arguments) : null; };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { var d = it && D.ITEMS[it.k]; return d && d.lodge && d.cls === 'tool' ? (it.k === 'lodgeletter' && !it.broken ? 'Break seal' : 'Look') : vb0.apply(g, arguments); };
  var use0 = g.useItem; g.useItem = function (it) { var d = it && D.ITEMS[it.k]; if (!d || !d.lodge || d.cls !== 'tool') return use0.apply(g, arguments);
    if (it.k !== 'lodgeletter' || it.broken) { g.log(g.cardInfo(it), '#c8c0a8'); return false; }
    if (!it.dared) { it.dared = 1; g.log('The seal is black wax, a shut eye. Break it and they will know. (Use it again to break it.)', '#ffd060'); return false; }
    return g.act('search', 1.5, function () { if (g.p.inv.indexOf(it) < 0) return; it.broken = 1; fx('paper'); g.log('You break the seal. One line, in a clerk\u2019s hand: \u201cThe one who carries this has been told not to read it.\u201d Nothing else. The wax will not go back.', '#ff9060'); }); };
  /* v0.43: THE SIGNET. A Knocker is given a ring; it is taken back and a better one put on the hand at each step. It is how those of the lodge
     abroad know a brother, and how the Almoner knows whom to feed. It is also how the Church knows whom not to serve. */
  O.signet = [null, ['lodgesignet1', 'the Knocker', { lck: 1 }, 'Iron, with a shut eye cut in it. +1 Luck. Those of the First Stone know it; so does the Church.'], ['lodgesignet2', 'the Bearer', { lck: 1, acu: 1 }, 'Silver, a shut eye over one step. +1 Luck, +1 Acuity. Those of the First Stone know it; so does the Church.'], ['lodgesignet3', 'the Keeper', { lck: 1, acu: 1, end: 1, hp: 8 }, 'Gold, a shut eye over three steps. +1 Luck, +1 Acuity, +1 Endurance, +8 life. Those of the First Stone know it; so does the Church.']];
  O.signet.forEach(function (q) { if (q && !D.ITEMS[q[0]]) D.ITEMS[q[0]] = { id: q[0], k: q[0], cls: 'ring', n: q[1], quest: 1, lodge: 1, signet: 1, p: 0, cost: 0, w: 0.05, d: q[3] }; });
  function signetOn() { var p = g.p; return p && p.inv ? p.inv.filter(function (it) { return D.ITEMS[it.k] && D.ITEMS[it.k].signet; })[0] || null : null; }
  g.lodgeSignet = signetOn;
  /* known for one of them by anyone who looks at your hand */
  g.lodgeMarked = function () { var S = g.order(); return S.deg >= 1 && !S.forsworn && !!signetOn(); };
  function signet(deg) { if (g.run && g.run.order) g.run.order.ringed = 1; var q = O.signet[Math.max(1, Math.min(3, deg))], p = g.p, old = signetOn(), it = g.mkItem(q[0], { buc: 0 }); it.buc = 0; it.bknown = true; it.id = true; it.unid = 0; it.gift = 1; it.mods = {}; for (var k in q[2]) it.mods[k] = q[2][k]; if (g.run.known) g.run.known[q[0]] = true;
    if (old) { var ix = p.inv.indexOf(old), slot = g.slotOf ? g.slotOf(old) : null; p.inv[ix] = it; if (slot) p.eq[slot] = it; } else g.give(it, true); g.recalc(); return it; }
  g.lodgeGiveSignet = signet;
  /* a sentence suspended in v0.42 by one already of the lodge: he was never given a ring, so he is given the one his degree is owed */
  (COY.saveHooks = COY.saveHooks || {}).order = { get: function () { return 1; }, set: function () { try { var S = g.run && g.run.order; if (S && S.deg >= 1 && !S.ringed && g.p && g.p.inv && !signetOn()) { signet(S.deg); g.log('There is a ring in your pack that was not there: the signet of your degree.', '#e0d0a0'); } } catch (e) { COY.orderError = COY.orderError || e; } } };
  function own(id) { var it = g.mkItem(id, { buc: 0 }); it.buc = 0; it.bknown = true; it.id = true; it.unid = 0; it.gift = 1; if (g.run && g.run.known) g.run.known[id] = true; return it; }
  function holdGift() { g.p.inv.forEach(function (it) { if (D.ITEMS[it.k] && D.ITEMS[it.k].lodge) it.gift = 1; }); }
  /* something worth having, made the way the floor makes them but from further up the road */
  g.orderItem = function (ilvl, rar, cls0) { var rng = g.rng, r = rng(), cls = cls0 || (r < 0.4 ? 'weapon' : r < 0.84 ? 'armor' : r < 0.93 ? 'ring' : 'amulet'), lim = ilvl + 2, it = null, i;
    for (i = 0; i < 6 && !it; i++) { var pool = Object.keys(D.ITEMS).filter(function (k) { var d = D.ITEMS[k]; return d.cls === cls && (d.tier || 0) <= lim && !d.quest && !d.iron && k !== 'legendrod' && k !== 'rod' && k !== 'rags' && (d.p === undefined || d.p > 0); }); if (!pool.length) { cls = 'armor'; continue; }
      it = g.mkItem(D.ARMS && D.ARMS.pickBase ? D.ARMS.pickBase(pool, lim) : pool[fl(rng() * pool.length)], { buc: 0 }); if (!it || !D.ITEMS[it.k]) it = null; }
    if (!it) return null; it.buc = 0; delete it.rar; g.lootify(it, ilvl, 0, rar); delete it.size; delete it.sizeN; return it; };
  function floorIlvl() { return 9 + (g.F ? g.F.tier : 0) * 0.7; }

  // ------------------------------------------------------------------ biddings
  function nextUp(fid) { var L = O.road(), h = L.indexOf(fid); return h >= 0 && L[h + 1] ? L[h + 1] : null; }
  function tithe() { var t = O.tithe; return Math.min(t[2], t[0] + t[1] * (g.F ? g.F.tier : 0)); }
  var LABEL = { fetch: 'Bring home what a fallen brother carried (the floor above)', silence: 'Bring the cord of one who talked (the floor above)', letter: 'Carry a sealed letter to another lodge', tithe: 'Lay gold on the stone' };
  function tell(b) { return b.k === 'fetch' ? 'A brother of ours fell on the floor above this one. He carried a lead case. It has not come home. Bring it to any lodge, shut.'
    : b.k === 'silence' ? 'One who was of us has talked. He is on the floor above, and still answers to ' + b.nm + '. We do not hunt our own. Bring his cord to any lodge.'
    : b.k === 'letter' ? 'Carry this to another lodge, up the road or down it, and give it to whoever keeps the door. It is sealed. It is to stay sealed.'
    : 'The lodge keeps a table and it is not kept on air. ' + b.gold + ' gold, laid on the stone, now or when you have it.'; }
  function offers(C) { var S = g.order(), F = g.F, up = nextUp(F.id), a = [], rng = COY.RNG(COY.hashStr(g.run.seed + ':bid:' + F.id + ':' + S.done));
    var errands = up ? rng.shuffle(['fetch', 'silence']) : [], other = []; if (S.last !== 'tithe') other.push('tithe'); if (g.nextLodge(F.id, 14) || S.done > 0) other.push('letter'); rng.shuffle(other);
    if (errands.length) a.push(errands[0]); if (other.length) a.push(other[0]); else if (errands[1]) a.push(errands[1]); if (!a.length) a.push('tithe');
    return a.map(function (k) { return { k: k, from: F.id, at: k === 'fetch' || k === 'silence' ? up : null, item: k === 'fetch' ? 'lodgecase' : k === 'silence' ? 'lodgecord' : k === 'letter' ? 'lodgeletter' : null, gold: k === 'tithe' ? tithe() : 0, nm: k === 'silence' ? 'Brother ' + D.personName(rng, 0) : null }; }); }
  function accept(b) { var S = g.order(); S.bid = b; if (b.k === 'letter') g.give(own('lodgeletter'), true); fx('paper'); return tell(b); }
  function ready(b) { var F = g.F; if (!b) return false; if (b.k === 'tithe') return g.p.gold >= b.gold; var it = g.findItem(b.item); if (!it) return false; if (b.k === 'letter') return F.id !== b.from && !it.broken; return true; }
  function spoiled(b) { if (!b || b.k !== 'letter') return false; var it = g.findItem('lodgeletter'); return !it || !!it.broken; }
  function raise(e) { var S = g.order(), to = Math.min(2, degOf(S.done)); if (to <= S.deg) return null; S.deg = to; fx('chime'); if (g.flashCol) g.flashCol('#ffffff');
    g.log(to === 1 ? 'The flat of the blade is laid on your shoulder, once. You are a Knocker of the First Stone.' : 'A white cord is knotted once round your wrist. You are a Bearer of the First Stone.', '#ffd060');
    var sg = signet(to); g.log(to === 1 ? 'An iron ring is put into your hand: ' + g.itemName(sg, true) + '. Wear it or carry it, and you will be known.' : 'The iron ring is taken from you and a silver one given in its place: ' + g.itemName(sg, true) + '.', '#ffd060');
    return to === 1 ? 'You have knocked and been heard. Knocker. Eat at our table. Those of us you meet abroad will know you.' : 'You have carried. Bearer. The lower room is open to you. Ask there what you want answered.'; }
  function complete(e) { var S = g.order(), b = S.bid, it; if (!ready(b)) return 'It is not done.'; if (b.k === 'tithe') { g.p.gold -= b.gold; fx('coin'); } else { it = g.findItem(b.item); if (it) g.take(it); }
    S.done++; S.last = b.k; S.bid = null; var r = raise(e); g.log('A bidding of the First Stone is done. (' + S.done + ' in all.)', '#ffd060');
    if (r) return r; if (S.deg >= 2 && S.done >= O.need[2] && S.deg < 3) return 'It is done, and it is counted. You have carried enough. Go down and ask the Elder to be shown the Stone.';
    if (S.deg >= 3) { if (S.done === O.follow) g.log('Twenty biddings. Any one of the brethren below will walk the road with you now, if you ask.', '#ffd060'); return S.done >= O.follow ? 'It is done, and it is counted. ' + S.done + ' in all. Any one of us below will walk with you, if you ask.' : 'It is done, and it is counted. ' + S.done + ' in all. At twenty, one of us will walk with you.'; }
    return 'It is done, and it is counted. ' + (O.need[Math.min(2, S.deg)] - S.done) + ' more, and you take a step.'; }
  function setBack(e, lost) { var S = g.order(), it = g.findItem('lodgeletter'); if (it) g.take(it); S.bid = null; S.done = Math.max(0, S.done - 1); var d = Math.min(S.deg, S.deg >= 3 ? 3 : degOf(S.done)); var fell = d < S.deg; S.deg = d;
    g.log(lost ? 'The Doorward waits for you to hand it over, and you do not.' : 'The letter is turned over. The wax is looked at for a long moment. You are not asked.', '#ff9060');
    return fell ? 'You have gone back a step. ' + O.titles[S.deg] + '.' : 'That is counted against you.'; }
  function token(e) { var S = g.order(), it = g.findItem('lodgetoken'); if (!it || S.tokens >= 2) return null; g.take(it); S.tokens++; S.done++; var r = raise(e); g.log('You are not asked how you came by it.', '#c8c0a8'); return r || 'One of ours. You have brought him home. It is counted.'; }
  /* the thing fetched, or the man who talked, is on the floor above: put there when you first set foot on it with the bidding in hand */
  function farSpot(F, seed) { var n = F.n, p = g.p, open = new Int16Array(n * n), rng = COY.RNG(COY.hashStr(seed)), best = null, bd = 1e9, t, want = Math.max(18, (F.pathLen || 40) * 0.6); F.bfs(fl(p.x), fl(p.y), open, 0, function (d) { return !!d.imp || d.state === 'closed'; });
    for (t = 0; t < 80; t++) { var s = F.randSpot(rng, 8), d = open[fl(s.y) * n + fl(s.x)]; if (!(d >= 8) || !F.free(s.x, s.y, 0.35)) continue; if (Math.abs(d - want) < bd) { bd = Math.abs(d - want); best = s; } } return best; }
  function plant(F) { var S = g.order(), b = S.bid; if (!b || b.placed || b.at !== F.id) return; var s = farSpot(F, g.run.seed + ':bidspot:' + F.id); if (!s) return; b.placed = 1;
    if (b.k === 'fetch') { F.items.push({ it: own('lodgecase'), x: s.x, y: s.y }); if (R3.propFn('bones') && !F.props.some(function (q) { return Math.abs(q.x - s.x) < 1 && Math.abs(q.y - s.y) < 1; })) F.props.push({ id: 'bones', v: 0, x: s.x + 0.2, y: s.y - 0.15, rot: 0 }); g.log('Somewhere on this floor a brother fell, and what he carried is still by him.', '#ffd9a0'); }
    else if (b.k === 'silence') { var e = g.spawnFoe('lodgeforsworn', s.x, s.y, { carries: 'lodgecord', noBrother: 1, noWand: 1 }); if (e && !e.dead) { if (g.elite && !e.elite) g.elite(e, 'magic', { mods: ['warded'] }); e.n = 'Forsworn ' + b.nm; if (e.def && e.def !== D.FOES.lodgeforsworn) e.def.n = e.n; if (g.proper) g.proper(e.n); e.forsworn = 1; } g.log('Somewhere on this floor is one who was of the lodge, and talked.', '#ffd9a0'); } }

  // ------------------------------------------------------------------ peace, and the end of it
  function peace(e) { if (!e || !e.brother || e.dead || e.angered) return false; var S = g.order(), F = g.F, C = F && F.chapter; if (e.brother === 1) return !(C && C.war); return S.deg >= 1 && !S.forsworn && !!signetOn(); }
  g.orderPeace = peace;
  var ho0 = g.hostile; g.hostile = function (e) { if (e && e.brother) { if (e.tame || g.ghost) return false; return !peace(e); } return ho0.apply(g, arguments); };
  var wc0 = g.whyCalm; if (wc0) g.whyCalm = function (e) { if (e && e.brother) return peace(e) ? 'brother' : g.ghost ? 'unseen' : null; return wc0.apply(g, arguments); };
  var ct0 = g.calmText; if (ct0) g.calmText = function (e) { if (e && e.brother && peace(e)) return e.brother === 1 ? 'of the First Stone. Do not strike one' : 'of the First Stone. It lets you pass'; return ct0.apply(g, arguments); };
  function rouse(e) { if (!e || e.dead || e.roused) return; e.roused = 1; var p = g.p, nm = e.n, pool = O.mods.slice(), mods = [], i; for (i = 0; i < 3; i++) mods.push(pool.splice(fl(g.rng() * pool.length), 1)[0]);   /* three, so that none is added that was not chosen here */
    try { if (g.elite && !e.elite) { g.elite(e, 'rare', { mods: mods }); e.n = nm; if (e.def && D.FOES[e.def.id] !== e.def) e.def.n = nm; } } catch (x) { /* plain, then */ }
    var hpMax = p && p.d ? p.d.maxHp : 60, avg = (e.def.dmg[0] + e.def.dmg[1]) / 2; e.maxHp = Math.max(e.maxHp, Math.round(hpMax * O.hpX)); e.hp = e.maxHp; e.dmgMul = Math.max(e.dmgMul || 1, hpMax * O.hitX / Math.max(1, avg)); e.aware = 2; e.st = e.st || {}; delete e.st.sleep; e.mwx = null; e.elSaid = 1; }
  g.orderWar = function (F, why) { F = F || g.F; var C = F && F.chapter, S = g.order(); if (!C || C.war) return false; C.war = why || 'blood'; C.comeT = 1.6; if (why === 'trespass') S.shunned = 1; else S.forsworn = 1; S.bid = null;
    var el = g.foes.filter(function (e) { return e.brother === 1 && !e.dead && e.role === (why === 'trespass' ? 'elder' : 'doorward'); })[0] || g.lodgeMembers()[0];
    g.lodgeMembers().forEach(rouse); fx('blade'); if (g.shake) g.shake(3);
    if (why === 'trespass') { g.log('Every head in the lower room turns. Nobody shouts.', '#ff9060'); say(el, 'He has come down unasked. Shut the stair.', 'pride'); }
    else if (why === 'forsworn') { g.log('They know you. Word of what you did reached this lodge before you did.', '#ff9060'); say(el, 'Forsworn. Not one step further onto the square.', 'pride'); }
    else { g.log('It is said once, quietly, and then by all of them: \u201cForsworn.\u201d', '#ff9060'); say(el, 'Forsworn.', 'pride'); g.log('No lodge on the road will have you now, and every one of them will know your face.', '#ff9060'); }
    g.log('The brethren draw steel from under black cloth. There are ' + g.lodgeMembers().length + ' of them, and you have seen what they carry.', '#ff9060'); return true; };
  function betray(e) { var S = g.order(); if (e.brother === 1) { g.orderWar(g.F, 'blood'); return; } var was = S.deg >= 1 && !S.forsworn; e.angered = true; e.aware = 2; if (was) g.log('That one knew you for a ' + kin().toLowerCase() + ' and had let you pass. Nobody of the lodge saw. It will not let you pass now.', '#ff9060'); }
  /* a blow meant for something else does not start a war: a swing that has an enemy in it passes them by, and an arrow loosed at an enemy that goes wide is turned on a black sleeve */
  var fa0 = g.foesAhead; if (fa0) g.foesAhead = function () { var out = fa0.apply(g, arguments); try { if (out && out.length > 1 && out.some(function (e) { return e.brother && peace(e); }) && out.some(function (e) { return !e.brother && g.hostile(e); })) out = out.filter(function (e) { return !(e.brother && peace(e)); }); } catch (x) { /* as it was */ } return out; };
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var was = e && e.brother && !e.dead && peace(e), h0 = e ? e.hp : 0; if (was && o && o.shot && g.p && g.p.tgt && g.p.tgt !== e && !g.p.tgt.dead && g.hostile(g.p.tgt)) return 0; var r = hit0.apply(g, arguments); try { if (was && e.hp < h0) betray(e); } catch (x) { COY.orderError = COY.orderError || x; } return r; };
  /* what a dead one leaves */
  function leave(e) { if (e.orderPaid) return; e.orderPaid = 1; var S = g.order();
    if (e.brother === 2) { g.dropAt(own('lodgetoken'), e.x, e.y); return; }
    if (!S.forsworn) { S.forsworn = 1; S.bid = null; g.log('You have killed one of the First Stone in its own lodge. You are Forsworn.', '#ff9060'); }
    var it = g.orderItem(floorIlvl() + O.lootUp, g.rng() < O.lootRare ? 2 : 1); if (it) { g.dropAt(it, e.x, e.y); if (D.RARITY_L && D.RARITY_L[it.rar]) g.log('Something ' + D.RARITY_L[it.rar].n.toLowerCase() + ' falls from under the black cloth.', D.RARITY_L[it.rar].col); }
    if (!g.lodgeMembers().length) { var C = g.F.chapter; if (C && !C.emptied) { C.emptied = 1; g.log('The lodge is empty. Nobody is left on this floor to say what was kept in the lower room.', '#ffd060'); } } }
  var kill0 = g.kill; g.kill = function (e) { var b = e && e.brother && !e.dead, r = kill0.apply(g, arguments); try { if (b && !e.tame) leave(e); } catch (x) { COY.orderError = COY.orderError || x; } return r; };

  // ------------------------------------------------------------------ the few who are of the lodge, abroad
  var WILD = /human|goblin|dwarf|elf|orc|gnome|kobold/, NOTWILD = /lodgekin|vendor|visitor|neutral|pet|shop|mount|phantom|undead|boss/;
  var sp0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { var e = sp0.apply(g, arguments);
    try { var F = g.F, run = g.run; if (e && !e.dead && !e.brother && !(o && (o.noBrother || o.carries || o.isBoss || o.tame)) && F && run && F.id !== run.startFid && String(F.id).split('#')[0] !== D.MAIN[0] && e.def && !e.def.boss && WILD.test(e.def.tags || '') && !NOTWILD.test(e.def.tags || '') && id !== 'lodgeforsworn') {
        var h = COY.hash2(fl(x * 13) + g.foes.length * 7, fl(y * 13), COY.hashStr(run.seed + ':wild:' + F.id + ':' + id)); if (h < O.wild) e.brother = 2; } } catch (x2) { /* plain */ } return e; };

  // ------------------------------------------------------------------ the brethren's table
  function hungry() { var p = g.p; return p.nut < 1500 || (p.water !== undefined && p.water < 1000) || (g.skinRoom && g.skinRoom() > 0); }
  function table() { var p = g.p; return g.act('search', 4, function () { p.nut = Math.max(p.nut, 1500); if (p.water !== undefined) p.water = 1000; if (g.fillSkins) g.fillSkins(); fx('gulp'); g.heal(3);
      g.log('Bread, salt, water, and a cup of dark wine. Nobody asks what you did to deserve it. You rise full, and your skin is filled.', '#ffd060'); }); }
  function mayEat() { var S = g.order(), C = g.F && g.F.chapter; return !!C && !C.war && S.deg >= 1 && !S.forsworn && !S.shunned && !!signetOn(); }
  g.lodgeTable = function () { return mayEat() && hungry() ? table() : false; };
  if (D.ROOM_ACTS) D.ROOM_ACTS.lodgeboard = ['Sit to the brethren\u2019s table', function () { return table(); }, function (pr) { return !!pr.chapter && mayEat() && hungry(); }];

  // ------------------------------------------------------------------ talking to them
  function proxy(e) { var S = g.order(), C = g.F.chapter, p = g.p, K = kin();
    var def = { n: e.n, rar: 'parley', tag: e.role === 'doorward' ? 'Doorward' : e.role === 'almoner' ? 'Almoner' : e.role === 'elder' ? 'Elder of the lodge' : 'Of the First Stone' };
    if (e.role === 'doorward') {
      def.say = S.shunned ? 'The sword comes up a hand. \u201cYou went down unasked. We know. There is nothing for you at any door of ours.\u201d' : S.deg >= 1 ? '\u201c' + K + '.\u201d The sword stays point down. \u201c' + O.titles[S.deg] + ', by the count. ' + (S.bid ? 'You have a thing of ours in hand.' : 'Knock again, if you want the next step.') + '\u201d' : '\u201cWho comes onto the square?\u201d A drawn sword, point down, both hands on it. ' + (e.fem ? 'She' : 'He') + ' is not asking your name.';
      def.opts = function () { var b = S.bid, o = [];
        if (S.shunned) return [];
        if (b) { if (spoiled(b)) o.push({ l: g.findItem('lodgeletter') ? 'Hand over the letter' : 'Say the letter is lost', f: function () { return setBack(e, !g.findItem('lodgeletter')); } });
          else o.push({ l: b.k === 'tithe' ? 'Lay ' + b.gold + ' gold on the stone' : b.k === 'letter' ? 'Hand over the letter' : 'I have done what was asked', off: !ready(b), f: function () { return complete(e); } });
          o.push({ l: 'Remind me what was asked', f: function () { return tell(b) + (b.k === 'letter' && g.F.id === b.from ? ' Not to this door.' : ''); } });
          if (b.k !== 'letter') o.push({ l: 'Give the task back', f: function () { S.bid = null; return 'Then it was not yours to do. It is not counted for you, or against you.'; } }); }
        else if (C.offer) { C.offer.forEach(function (q) { o.push({ l: q.k === 'tithe' ? 'Lay ' + q.gold + ' gold on the stone' : LABEL[q.k], f: function () { C.offer = null; return accept(q); } }); }); o.push({ l: 'Not now', f: function () { C.offer = null; return 'The square will be here.'; } }); }
        else { o.push({ l: S.deg >= 1 ? 'Knock again (ask what is asked of you)' : 'Knock (ask what is asked of you)', off: S.deg === 2 && S.done >= O.need[2], f: function () { C.offer = offers(C); return S.done ? 'Two things want doing. One of them is yours, if you take it.' : 'Nobody is let in. A stranger is set a task, and if it is done he is not a stranger. Two things want doing. Choose.'; } });
          o.push({ l: 'Ask what this place is', f: function () { return 'A lodge. There is one wherever the keep has a wall older than the keep. We were here before the gaolers and we will be here after. That is what a stranger is told.'; } });
          o.push({ l: 'Ask what is below', f: function () { return S.deg >= O.lower ? 'The lower room. It is yours to go down to. Ask the Elder what you want answered.' : 'The lower room. It is for those who have carried. Go down unasked and you will not come up. That is not a threat. It is the rule, and it is older than I am.'; } }); }
        if (g.findItem('lodgetoken') && S.tokens < 2 && o.length < 5) o.push({ l: 'Lay a token of bone on the stone', f: function () { return token(e); } });
        if (S.deg >= 1 && !signetOn() && o.length < 5) { var fee = tithe(); o.push({ l: 'Ask for another signet (' + fee + ' gold)', off: g.p.gold < fee, f: function () { g.p.gold -= fee; signet(S.deg); return 'A ring is not lost. It is left somewhere. This one is counted, and so is the last.'; } }); }
        return o; }; }
    else if (e.role === 'almoner') {
      def.say = S.deg >= 1 && !S.shunned && !signetOn() ? (e.fem ? 'She' : 'He') + ' looks at your hands, and then at your face. \u201cWhere is your ring? The Doorward will cut you another. Then sit.\u201d' : S.deg >= 1 && !S.shunned ? (e.fem ? 'She' : 'He') + ' looks you over the way one looks over a loaf. \u201cSit, ' + K + '. Eat. Nobody here is counting.\u201d' : (e.fem ? 'She' : 'He') + ' does not look up from the bread. \u201cThe table is laid for those who have knocked.\u201d';
      def.opts = function () { var o = [{ l: 'Sit to the brethren\u2019s table', off: !mayEat(), f: function () { g.dialog = null; table(); } },
          { l: 'Ask about the table', f: function () { return 'Bread, salt, water, wine. The same four in every lodge on the road, since before there was a road. You will not be asked to pay and you will not be thanked for offering.'; } }];
        if (S.deg >= 3) o.push({ l: 'Ask what the lodge can spare', off: !!C.spared, f: function () { C.spared = 1; g.give('bandage', true); g.give('bandage', true); var it = g.randItem('potion'); if (it) g.give(it, true); g.log('Two bandages and a stoppered flask are put into your hands.', '#ffd060'); return 'A Keeper does not ask twice at one door.'; } });
        return o; }; }
    else if (e.role === 'elder') {
      def.say = S.deg >= 3 ? '\u201cKeeper.\u201d Nothing else. It is enough.' : '\u201c' + O.titles[S.deg] + '. You came down the stair on your own feet, so you were let. Ask.\u201d';
      def.opts = function () { var o = [], un = p.inv.filter(function (it) { return g.isKnown && !g.isKnown(it); }).sort(function (a, b) { return (D.ITEMS[b.k].cost || 0) - (D.ITEMS[a.k].cost || 0); })[0];
        o.push({ l: 'Ask the way on', off: !!C.askedWay, f: function () { C.askedWay = 1; if (g.mapArea) g.mapArea(); if (g.F.exit) { g.F.exit.found = true; g.F.exit.spied = true; } fx('paper'); g.log('The whole floor is drawn in chalk on the black squares, from memory, every passage of it. It is on your map.', '#ffd060'); return 'This floor? Here.'; } });
        o.push({ l: 'Ask what a thing you carry is', off: !un || !!C.askedThing, f: function () { C.askedThing = 1; g.identify(un); return 'That is ' + g.itemName(un, true) + '. I do not ask where you got it.'; } });
        o.push({ l: 'Ask where the brethren meet next', f: function () { var nx = g.nextLodge(g.F.id, 16); if (!nx) return 'Not for a long way. The road goes through places nobody built, and we keep nothing there.'; var a = nx.split('#'), nf = D.floorsOf(a[0]); return D.AREA[a[0]].n + (nf > 1 ? ', the ' + ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][+a[1]] + ' level of it' : '') + '. A plain door. You will know the floor inside it.'; } });
        o.push({ l: 'Ask of the Stone', f: function () { var cap = S.deg >= 3 ? O.lore.length : O.lore.length - 1, i = (S.lore || 0) % cap; S.lore = i + 1; return O.lore[i]; } });
        if (S.deg === 2 && S.done >= O.need[2]) o.push({ l: 'Ask to be shown the Stone', f: function () { return shown(e); } });
        else if (S.deg >= 2 && !p.ward && g.run.hist && g.run.hist.ward) o.push({ l: 'Ask for a word against what creeps', f: function () { p.ward = g.run.hist.ward; return p.ward + '. The turnkeys have it too, said wrong. Scratch it in the dust where you sleep (the ledger, J).'; } });
        if (S.done >= O.follow) o.push({ l: 'Ask the Elder to walk the road with you', off: !!S.follower, f: function () { return walkWith(e); } });
        return o; }; }
    else {
      def.say = e.kinOf.charAt(0).toUpperCase() + e.kinOf.slice(1) + ', in the same black as the rest. ' + (e.fem ? 'She' : 'He') + ' inclines ' + (e.fem ? 'her' : 'his') + ' head the width of a finger.';
      def.opts = function () { return [{ l: 'Ask what ' + (e.fem ? 'she' : 'he') + ' has heard', off: !!e.told, f: function () { e.told = 1; return g.rumor ? g.rumor() : 'Nothing that would help you.'; } },
          { l: 'Ask what ' + (e.fem ? 'she' : 'he') + ' was before', f: function () { return O.before[e.kin] || O.before.human; } }].concat(S.done >= O.follow && e.low ? [{ l: 'Ask ' + (e.fem ? 'her' : 'him') + ' to walk the road with you', off: !!S.follower, f: function () { return walkWith(e); } }] : []); }; }
    return { id: 'lodgekin', foe: e, x: e.x, y: e.y, model: e.model, def: def }; }
  /* the third step: the pall is taken off, the lid is lifted, and you are shown it */
  function shown(e) { var S = g.order(), F = g.F, C = F.chapter, p = g.p; S.deg = 3; var pr = C.coffer && F.props.filter(function (q) { return q.id === 'stonecoffer' && Math.abs(q.x - C.coffer.x) < 0.1 && Math.abs(q.y - C.coffer.y) < 0.1; })[0];
    if (pr) { pr.id = 'stonecofferopen'; var lt = R3.PROP_LIGHT.stonecofferopen; if (lt) { pr.ltR = { x: pr.x, y: pr.y, r: lt[3], c: lt, warm: true }; F.lights.push(pr.ltR); } F.fogDirty = true; }
    fx('rumble'); fx('chime'); if (g.shake) g.shake(2);
    g.log('The pall is folded back. Two of them lift the lid. It is a piece of plain grey rock, and it is giving off its own light, and it has been doing so under every floor you climbed. Something in you is put straight.', '#ffd060');
    var sg = signet(3); g.log('The silver ring is taken from you and a gold one put on your hand: ' + g.itemName(sg, true) + '.', '#ffd060');
    if (!S.stone) { S.stone = 1; D.ATTRS.forEach(function (a) { if (p.attrs[a.id] !== undefined) p.attrs[a.id] = Math.min(18, p.attrs[a.id] + 1); }); g.recalc(); g.heal(99999); p.fp = p.d.maxFp; }

    g.log('You are a Keeper of the First Stone. Every part of you is a little more than it was.', '#ffd060');
    return 'Now you have seen it. There is nothing more to be shown. Keeper.'; }
  /* v0.43: after twenty biddings, one of those in the lower room will leave it and walk the road with you: one, until that one dies or is let go */
  function walkWith(e) { var S = g.order(), p = g.p; if (S.follower) return 'One of us walks with you already. Let that one go first.'; var id = e.def && D.FOES[e.def.id] ? e.def.id : 'lodgekin_human', lv = p.lvl || 1;
    var a = g.addPet(id, e.x, e.y, { n: e.n, lodgeKin: 1, fem: e.fem, kinOf: e.kinOf, kin: e.kin }); a.maxHp = a.hp = Math.round(70 + lv * 12); a.dmgMul = 1 + lv * 0.07; a.baseHp = a.maxHp; a.baseDmg = a.dmgMul; a.ang = e.ang;
    e.dead = true; e.gone = 1; e.orderPaid = 1; S.follower = e.n; if (g.proper) g.proper(e.n); fx('chime'); g.dialog = null; g.log(e.n + ' takes off the white cord, lays it on the coffer, and comes to stand at your shoulder.', '#ffd060'); g.log('Feed and water those who walk with you, and mend them. C: orders for your company.', '#c8c0a8'); return; }
  g.lodgeWalkWith = walkWith;
  function nearKin(r) { var p = g.p, best = null, bd = r || 1.5; if (!g.F || !g.F.chapter) return null; g.foes.forEach(function (e) { if (e.brother !== 1 || e.dead || !peace(e)) return; var d = g.dist(e, p); if (d < bd && g.F.los(p.x, p.y, e.x, e.y)) { bd = d; best = e; } }); return best; }
  g.lodgeKinNear = nearKin;
  var in0 = g.interact; g.interact = function () { var p = g.p; try { if (p && !g.dialog && !g.shop) { var e = nearKin(1.5); if (e) { var d = g.dist(e, p), closer = g.npcs.some(function (n) { return !n.dead && g.dist(n, p) < d; }) || (g.roomActNear && (function () { var pr = g.roomActNear(); return pr && pr.chapter && g.dist(pr, p) < d - 0.2; })());
          if (!closer) { g.dialog = { npc: proxy(e), reply: null }; if (A.sfx) A.sfx('click'); return true; } } } } catch (x) { COY.orderError = COY.orderError || x; } return in0.apply(g, arguments); };
  var cx0 = g.context; if (cx0) g.context = function () { var out = cx0.apply(g, arguments); try { var e = nearKin(1.5); if (e && out && out.unshift) out.unshift(['E', 'Speak with ' + e.n]); } catch (x) { /* as it was */ } return out; };

  // ------------------------------------------------------------------ living with them
  var giftT = 0;
  function near(F, pt) { var t, x, y; for (t = 0; t < 30; t++) { x = pt.x + (g.rng() - 0.5) * (1.2 + t * 0.12); y = pt.y + (g.rng() - 0.5) * (1.2 + t * 0.12); if (F.free(x, y, 0.32) && !g.foes.some(function (o) { return !o.dead && Math.abs(o.x - x) < 0.5 && Math.abs(o.y - y) < 0.5; })) return { x: x, y: y }; } return null; }
  function tick(dt) { var F = g.F, C = F && F.chapter, p = g.p, S = g.order(); if (!p || g.run.over) return;
    giftT -= dt; if (giftT <= 0) { giftT = 1; holdGift(); }
    /* one of them, abroad: it gives the sign, once */
    if (S.deg >= 1 && !S.forsworn && signetOn()) g.foes.forEach(function (e) { if (e.brother !== 2 || e.dead || e.signed || e.angered || g.dist(e, p) > 7 || !F.los(e.x, e.y, p.x, p.y)) return; e.signed = 1; e.aware = 0; g.text(e, '\u2026', '#ffd9a0', true); g.log('The ' + e.n + ' touches two fingers to a closed eye. Of the First Stone. It will not raise a hand to you.', '#ffd9a0'); });
    if (!C) return; var inUp = g.inLodge(), inLo = g.inLower(), kinAlive = g.lodgeMembers();
    if (inUp && !C.said) { C.said = 1; g.log(O.say, '#ffd9a0'); var dw = kinAlive.filter(function (e) { return e.role === 'doorward'; })[0]; if (dw && !C.war && !S.forsworn) { if (S.deg >= 1 && !S.shunned) say(dw, kin() + '.', 'calm'); else if (!S.shunned) say(dw, 'Who comes onto the square?', 'calm'); } }
    if (inLo && !C.saidLower) { C.saidLower = 1; g.log(O.sayLower, '#ffd9a0'); }
    if (!C.war) {
      if (S.forsworn && (inUp || inLo) && kinAlive.length) { g.orderWar(F, 'forsworn'); return; }
      if (inLo && S.deg < O.lower && kinAlive.length && !g.ghost) { g.orderWar(F, 'trespass'); return; }
      if (inUp && S.deg < O.lower && !C.warned && g.dist(p, C.hatch) < 2.3) { C.warned = 1; var d2 = kinAlive.filter(function (e) { return e.role === 'doorward'; })[0]; if (d2) say(d2, O.warnStair[0], 'pride'); }
      /* at peace they keep their places */
      kinAlive.forEach(function (e) { e.mwT = 5; e.mwx = null; e.aware = 0; if (e.home && (Math.abs(e.x - e.home.x) > 0.02 || Math.abs(e.y - e.home.y) > 0.02)) { e.x = e.home.x; e.y = e.home.y; } });
      return; }
    /* risen: those on the other side of the stair come through it after you */
    var other = kinAlive.filter(function (e) { return g.inLower(e) !== inLo; }); if (!other.length) return; C.comeT = (C.comeT === undefined ? 1.6 : C.comeT) - dt; if (C.comeT > 0) return; C.comeT = 0.45;
    var e = other[0], s = near(F, inLo ? C.down : C.up); if (!s) return; e.x = s.x; e.y = s.y; e.aware = 2; e.heard = null; if (!C.came) { C.came = 1; fx('wood'); g.log(inLo ? 'The rest of them come down the stair behind you.' : 'They come up out of the floor after you, one at a time, not hurrying.', '#ff9060'); } }
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); try { if (dt > 0 && g.F && g.p) tick(dt); } catch (e) { COY.orderError = COY.orderError || e; } return r; };
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments); try { holdGift(); plant(g.F); var C = g.F && g.F.chapter, S = g.order(); if (C && !C.told && S.deg >= 1 && !S.forsworn && !S.shunned && !C.war) { C.told = 1; g.log('The brethren keep a lodge on this floor. A plain door: you would know it.', '#ffd9a0'); } } catch (e) { COY.orderError = COY.orderError || e; } return r; };
  g.lodgeArrive = function () { try { tick(0.001); } catch (e) { COY.orderError = COY.orderError || e; } };
  // ------------------------------------------------------------------ v0.43: who will not serve a brother
  /* The Church holds that an oath sworn on a stone is sworn against heaven. Its people will not sell to, shrive or mend anyone wearing the ring:
     the wayside church, the cleric, and the nursing Sisters of the Lamp. Leave the signet behind and they do not know you. */
  O.refuse = { church: 'That ring. An oath sworn on a stone is sworn against heaven. This door is shut to you while you carry it.', cleric: 'I mend the condemned. I do not mend the sworn. Take that ring off your hand and out of my sight, and come back.', nurse: 'Let me see your hands. No. Not with that on. We do not bind what has been promised elsewhere.' };
  Object.keys(O.refuse).forEach(function (id) { var d = (D.NPC && D.NPC[id]) || D.NPCS.filter(function (q) { return q.id === id; })[0]; if (!d || d.lodgeShut) return; d.lodgeShut = 1; var o0 = d.opts;
    d.opts = function (gg, n) { if (g.lodgeMarked && g.lodgeMarked()) { if (g.dialog && g.dialog.npc === n && !n.lodgeSaid) { n.lodgeSaid = 1; g.dialog.reply = '"' + O.refuse[id] + '"'; g.log('The Church does not serve those who wear the ring of the First Stone.', '#ff9060'); } return []; } return o0.apply(this, arguments); }; });

  // ------------------------------------------------------------------ v0.43: what turns up in drawers
  var M = R3.M, K = R3.kit, PAP = M([214, 200, 160], 0.05, 4), INKM = M([30, 26, 34], 0.2, 8), WAXB = M([16, 14, 20], 0.5, 20), LEADM = M([104, 106, 116], 0.45, 18), BRASS = M([176, 140, 60], 0.8, 30), CORDM = M([226, 222, 210], 0.1, 6, { n: 0.3 }), BONEM = M([222, 214, 196], 0.4, 18), JETM = M([24, 22, 30], 0.7, 36), WOODM = M([120, 88, 54], 0.1, 6, { n: 0.4 });
  function paper(lines, seal) { return function (b, f) { R3.box(b, f, -0.07, 0, -0.05, 0.07, 0.006, 0.05, PAP); for (var i = 0; i < lines; i++) R3.box(b, f, -0.055, 0.0065, -0.036 + i * 0.016, 0.05 - (i % 3) * 0.02, 0.0075, -0.03 + i * 0.016, INKM); if (seal) R3.ball(b, f, [0.04, 0.01, 0.03], 0.014, 0.005, 0.014, WAXB); }; }
  function junk(id, n, d, model, w) { if (D.ITEMS[id]) return; D.ITEMS[id] = { id: id, cls: 'junk', n: n, p: 0, junk: 1, w: w || 0.05, cost: 1, stack: [1, 1], use: 'Read', d: d, lodgeLore: 1 }; if (!R3.propFn('j_' + id)) R3.addProp('j_' + id, function (b, c) { model(b, K.face(c, 0.5)); }); }
  junk('stonetract', 'tract against the Stone', 'Printed cheap, by the Church. \u201cAn oath sworn on a stone is sworn against heaven. Sell them nothing. Mend them never. You will know them by the ring.\u201d', paper(5, 0));
  junk('duespage', 'page of a dues book', 'Names down the left, in three hands. Against each: bread, salt, a coin, a cord. One name is struck through so hard the pen went through the page.', paper(6, 0));
  junk('chequertile', 'black and white tile', 'Two halves of a square, one jet and one bone, mortared together. Somebody prised it up, and then did not know what to do with it.', function (b, f) { R3.box(b, f, -0.05, 0, -0.05, 0, 0.014, 0.05, JETM); R3.box(b, f, 0, 0, -0.05, 0.05, 0.014, 0.05, BONEM); }, 0.4);
  junk('plumbbob', 'mason\u2019s plumb', 'A lead weight on a cord gone grey. Whoever hung this did not trust a wall to stand because a king said it would.', function (b, f) { K.lathe(b, f, 0, 0, [[0, 0.004], [0.03, 0.024], [0.05, 0.02], [0.06, 0.006]], LEADM, null, { seg: 8 }); R3.cap(b, f, [0, 0.06, 0], [0.07, 0.012, 0.03], 0.003, 0.003, CORDM); }, 0.3);
  junk('eyedrawing', 'child\u2019s drawing', 'A house, a sun, and father with one eye shut and three steps under his feet. Someone has written beneath it, in a grown hand: burn this.', paper(2, 0));
  junk('waxletter', 'unsent letter', '\u201cYou come home smelling of candle wax and will not say where from. I would rather it were a woman. A woman I could hate.\u201d', paper(4, 0));
  junk('tornwarrant', 'torn warrant', 'By order of the Overseer: any found meeting on a chequered floor to be taken. Signed, sealed, and never served. The clerk who wrote it out was a Bearer.', paper(5, 1));
  junk('cordend', 'end of a white cord', 'Cut clean, a hand long, one knot in it. It has been kept pressed flat inside a book for a long time.', function (b, f) { for (var i = 0; i < 8; i++) R3.sph(b, f, [-0.06 + i * 0.016, 0.008, Math.sin(i * 0.8) * 0.008], 0.008, CORDM); R3.sph(b, f, [0, 0.01, 0], 0.014, CORDM); });
  junk('blindkey', 'key with no teeth', 'Brass, well made, and cut for no lock at all. It has been carried in a pocket until the bow wore smooth.', function (b, f) { R3.cap(b, f, [-0.02, 0.006, 0], [0.07, 0.006, 0], 0.005, 0.005, BRASS); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.2832; R3.sph(b, f, [-0.04 + Math.cos(a) * 0.022, 0.006, Math.sin(a) * 0.022], 0.006, BRASS); } }, 0.1);
  junk('lodgeminute', 'lodge minute', '\u201cRaised: one. Put back a step: one. Struck from the roll: one, who is not to be named here again. The table was laid. The Stone was not uncovered.\u201d', paper(6, 1));
  junk('eyetally', 'baker\u2019s tally stick', 'Notches for loaves. Beside every seventh notch a small shut eye has been cut. Somebody else paid the baker for those.', function (b, f) { R3.box(b, f, -0.09, 0, -0.01, 0.09, 0.012, 0.01, WOODM); for (var i = 0; i < 9; i++) R3.box(b, f, -0.08 + i * 0.018, 0.012, -0.01, -0.077 + i * 0.018, 0.014, 0.01, INKM); }, 0.1);
  O.junk = ['stonetract', 'duespage', 'chequertile', 'plumbbob', 'eyedrawing', 'waxletter', 'tornwarrant', 'cordend', 'blindkey', 'lodgeminute', 'eyetally'];
  (function () { var P = D.INSIDE && D.INSIDE.pool; if (!P) return; var put = function (pool, id, w) { if (P[pool] && !P[pool].some(function (q) { return q[0] === id; })) P[pool].push([id, w]); };
    put('desk', 'stonetract', 0.5); put('desk', 'duespage', 0.4); put('desk', 'tornwarrant', 0.4); put('desk', 'lodgeminute', 0.3); put('desk', 'waxletter', 0.4); put('books', 'stonetract', 0.6); put('books', 'cordend', 0.5); put('books', 'lodgeminute', 0.4); put('books', 'eyedrawing', 0.3);
    put('chest', 'blindkey', 0.4); put('chest', 'cordend', 0.3); put('chest', 'chequertile', 0.3); put('drawers', 'blindkey', 0.4); put('drawers', 'eyedrawing', 0.4); put('drawers', 'waxletter', 0.4); put('cabinet', 'eyetally', 0.4); put('cabinet', 'chequertile', 0.3); put('tabletop', 'eyetally', 0.3); put('crate', 'plumbbob', 0.5); put('rack', 'plumbbob', 0.5); put('shelves', 'chequertile', 0.3); })();
})(typeof window !== 'undefined' ? window : globalThis);
