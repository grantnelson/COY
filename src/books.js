/* CRIMES OF YORE: v0.43. Books that are carried rather than studied, and the woman who keeps them.

   THE AL'SHIA. The hundred and one Sayings of the Road, the book of the faith that came up the spice road. It turns up in bookcases and
   on lecterns, now and then lying where somebody dropped it, and a Librarian will sell one. While one is in your pack you are surer of
   heaven and less curious about anything else: +1 Faith, +1 Divinity, -1 Intelligence. A second copy adds nothing.

   SERIALS. Six novels that were printed a chapter at a time (D.SERIALS). What you find is a chapter: loose sheets, tied. Ten chapters of
   the same novel can be bound into the whole book (use them), and the whole book, carried, is worth +1 to one attribute. Six novels,
   six attributes. Chapters are rare: a full run finds about a dozen, of six different novels, so nobody binds one without buying.

   THE LIBRARIAN. A new person with a room of her own, shelved to the ceiling. She sells chapters of two of the novels, and an Al'shia.
   About one in eight has a whole bound novel to sell, at a price. And she LENDS: one book at a time, a whole novel, for nothing. A
   library copy is yours until you bring it to a library (hers or any other) and change it for a different one.

     D.SERIALS, D.BOOKS            the novels and the numbers
     g.carried()                   what the books in your pack do to you: { fth: 1, div: 1, int: -1, lck: 1, ... }
     g.bindSerial(it)              ten chapters into one book */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, M = R3.M, K = R3.kit, fl = Math.floor;
  var B = D.BOOKS = { bind: 10, chapter: [0.06, 0.006], alshia: [0.04, 0.004], floor: 0.05, bound: 0.125, price: { chapter: [30, 1], bound: [480, 8], alshia: [70, 0] }, shelfN: 4,
    bookish: /bookshelf|scrollrack|chainedbooks|booklectern|writingdesk|inkdesk|ledgerdesk|^desk$/,
    sayings: ['The road was laid before the walker. Do not thank your feet.', 'A locked door is a mercy to the one outside it.', 'Who counts his steps has already stopped walking.', 'Ask the well. Do not ask what is under the well.', 'The hungry man is not lied to by bread.', 'Seven gates. The eighth is the one you came in by.', 'Doubt is a lamp. Put it out, and see how well you know the house.', 'What is written is patient. Be less so.'] };
  D.SERIALS = [
    { id: 'marrow', n: 'The Widow of Marrow Hall', boon: 'itr', col: [92, 22, 40], lines: ['She received the magistrate in mourning silk, and in nothing he could afterwards describe to his wife.', 'The third husband was buried on a Tuesday. By Thursday the gardener had been promoted.', '\u201cYou may search the cellar, Captain,\u201d said the widow, unpinning her hair. \u201cBut not yet.\u201d', 'What the housekeeper found in the linen press, in our next number.'] },
    { id: 'vizier', n: 'Nine Nights in the Vizier\u2019s Garden', boon: 'lck', col: [30, 86, 70], lines: ['On the fourth night she told him a story so long that the executioner fell asleep on his sword.', 'The Vizier kept nine keys on a chain at his waist, and the dancer had counted every one.', '\u201cIn my country,\u201d said the ambassador\u2019s wife, lowering her veil the width of a finger, \u201cwe do not sign treaties in the daytime.\u201d', 'What the gardener saw through the lattice will be told in the next part.'] },
    { id: 'hangman', n: 'The Hangman\u2019s Daughter', boon: 'end', col: [40, 38, 46], lines: ['She knew every knot her father knew, and two he would have blushed at.', 'The condemned man asked for a last kiss, and got a file in it.', '\u201cI have measured you for the drop,\u201d she said, looking him up and down, \u201cand for other things.\u201d', 'The trap opens in our next.'] },
    { id: 'sellsword', n: 'A Sellsword\u2019s True Account', boon: 'str', col: [110, 70, 30], lines: ['I have been paid in gold, in land, and once by a countess in a manner I am not at liberty to set down. I preferred the countess.', 'The siege lasted a year. The marriage that ended it lasted a night.', 'A sword is honest. It was the only thing in that bed that was.', 'How I left by the window is the matter of the next chapter.'] },
    { id: 'alchemist', n: 'The Alchemist\u2019s Apprentice, Undone', boon: 'int', col: [48, 70, 120], lines: ['\u201cHold the retort steady,\u201d said the Master\u2019s wife, standing a great deal closer than the work required.', 'He had been warned about quicksilver, and about her, in the same breath.', 'The tincture turned lead to gold for one hour. It was a busy hour.', 'The explosion, and who was found in what was left of the laboratory, in our next.'] },
    { id: 'zubayda', n: 'Zubayda and the Seven Locks', boon: 'acu', col: [120, 40, 110], lines: ['Six suitors brought keys. The seventh brought a ladder, which she thought showed promise.', 'The first lock was on the gate, the second on the door, and the third she wore.', '\u201cA thief?\u201d said Zubayda, not reaching for the lamp. \u201cHow fortunate. I have so much that wants taking.\u201d', 'The seventh lock is opened in the next part, and not with a key.'] }
  ];
  var ATTR = {}; D.ATTRS.forEach(function (a) { ATTR[a.id] = a.n; });
  var PAGE = M([222, 210, 176], 0.05, 4), INK = M([36, 30, 36], 0.2, 8), GILT = M([196, 156, 66], 0.85, 34), STRING = M([150, 120, 80], 0.1, 6);
  function bookArt(col, thick, ribbon) { return function (b, f, k) { var C = k.M(col, 0.35, 16, { n: 0.3 }); k.bx(b, f, -0.12, 0, -0.085, 0.12, 0.012, 0.085, C); k.bx(b, f, -0.113, 0.012, -0.08, 0.116, 0.012 + thick, 0.08, PAGE); k.bx(b, f, -0.12, 0.012 + thick, -0.085, 0.12, 0.024 + thick, 0.085, C); k.bx(b, f, -0.124, 0, -0.085, -0.112, 0.024 + thick, 0.085, C);
      k.bx(b, f, -0.06, 0.0245 + thick, -0.05, 0.06, 0.026 + thick, 0.05, GILT); k.bx(b, f, -0.05, 0.0255 + thick, -0.04, 0.05, 0.027 + thick, 0.04, C); if (ribbon) k.bx(b, f, 0.02, 0.006, 0.08, 0.036, 0.012 + thick, 0.12, k.M(ribbon, 0.3, 10)); }; }
  function sheetsArt(col) { return function (b, f, k) { var i; for (i = 0; i < 4; i++) k.bx(b, f, -0.1 + i * 0.004, i * 0.005, -0.07 + (i % 2) * 0.006, 0.1 + i * 0.004, 0.004 + i * 0.005, 0.07 + (i % 2) * 0.006, PAGE); for (i = 0; i < 5; i++) k.bx(b, f, -0.08, 0.0195, -0.05 + i * 0.022, 0.07 - (i % 3) * 0.03, 0.0205, -0.042 + i * 0.022, INK); k.bx(b, f, -0.104, 0, -0.006, 0.108, 0.022, 0.006, STRING); k.bx(b, f, 0.06, 0.0205, -0.062, 0.09, 0.0215, -0.04, k.M(col, 0.3, 10)); }; }
  function def(id, o) { if (!D.ITEMS[id]) { o.id = id; o.k = id; o.cls = 'tool'; o.p = 0; o.stack = [1, 1]; o.book = 1; D.ITEMS[id] = o; } return D.ITEMS[id]; }
  def('alshia', { n: 'Al\u2019shia', cost: 60, w: 0.8, carry: { fth: 1, div: 1, int: -1 }, art: bookArt([36, 70, 64], 0.05, [196, 156, 66]),
    d: 'The Al\u2019shia: the hundred and one Sayings of the Road, in a tooled cover worn pale at the corners. In your pack it makes you surer of heaven and less curious about anything else. +1 Faith, +1 Divinity, \u22121 Intelligence.' });
  D.SERIALS.forEach(function (s) { var c = {}; c[s.boon] = 1;
    def('chap_' + s.id, { n: 'chapter of ' + s.n, cost: 12, w: 0.1, serial: s.id, art: sheetsArt(s.col), d: 'Loose printed sheets, tied with string: one chapter of ' + s.n + '. Ten of them can be bound into the whole book.' });
    def('opus_' + s.id, { n: s.n + ', bound complete', cost: 240, w: 1.0, opus: s.id, carry: c, art: bookArt(s.col, 0.07, [226, 222, 210]), d: s.n + ', all ten chapters, bound. A book to be read again on a bad night. In your pack: +1 ' + ATTR[s.boon] + '.' }); });
  ['alshia'].concat(D.SERIALS.map(function (s) { return 'opus_' + s.id; })).forEach(function (k) { delete D.ITEMS[k].stack; D.ITEMS[k].nostack = 1; });   /* a whole book is one book: a library copy never melts into your own */
  function serial(id) { return D.SERIALS.filter(function (s) { return s.id === id; })[0]; }
  function make(id, q) { var it = g.mkItem(id, q ? { q: q, buc: 0 } : { buc: 0 }); it.buc = 0; it.bknown = true; it.id = true; it.unid = 0; if (q) it.q = q; if (g.run && g.run.known) g.run.known[id] = true; if (D.ITEMS[id].opus || id === 'alshia') it.gift = 1; return it; }
  g.bookItem = make;

  // ------------------------------------------------------------------ what the books in the pack do
  g.carried = function () { var p = g.p, m = {}, seen = {}; if (!p || !p.inv) return m; p.inv.forEach(function (it) { var d = D.ITEMS[it.k]; if (!d || !d.carry || seen[it.k]) return; seen[it.k] = 1; for (var k in d.carry) m[k] = (m[k] || 0) + d.carry[k]; }); return m; };
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !d.a || !p.inv) return r; var m = g.carried(), k; for (k in m) if (d.a[k] !== undefined) d.a[k] = Math.max(0, d.a[k] + m[k]); return r; };
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.book) return (it.lib ? 'A library copy, stamped inside the cover. It goes back to a library, any library, when you change it for another. ' : '') + d.d + (d.serial ? ' You have ' + (it.q || 1) + '.' : ''); return ci0 ? ci0.apply(g, arguments) : null; };
  /* a book is called what is on its cover: no blessing or curse is read into it, and ten are 'ten chapters of', not 'chapter of ...s' */
  var nm0 = g.itemName; if (nm0) g.itemName = function (it) { var d = it && D.ITEMS[it.k]; if (!d || !d.book) return nm0.apply(g, arguments); var s = d.serial ? ((it.q || 1) > 1 ? it.q + ' chapters of ' : 'chapter of ') + serial(d.serial).n : d.n; return it.lib ? s + ' (library copy)' : s; };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { var d = it && D.ITEMS[it.k]; return d && d.book ? (d.serial && (it.q || 1) >= B.bind ? 'Bind' : 'Read') : vb0.apply(g, arguments); };
  var sell0 = g.sell; if (sell0) g.sell = function (it) { if (it && it.lib) { g.log('It is stamped inside the cover. Nobody will buy a library\u2019s book.', '#ff9060'); return false; } return sell0.apply(g, arguments); };
  g.bindSerial = function (it) { var p = g.p, d = D.ITEMS[it.k], s = d && serial(d.serial); if (!s || (it.q || 1) < B.bind) return false;
    return g.act('search', 3, function () { if (p.inv.indexOf(it) < 0 || (it.q || 1) < B.bind) return; it.q = (it.q || 1) - B.bind; if (it.q <= 0) p.inv.splice(p.inv.indexOf(it), 1); var o = make('opus_' + s.id); g.give(o, true); g.recalc(); try { if (A.fx) A.fx('paper'); } catch (x) { /* quiet */ }
      g.log('You put the ten chapters in order, stitch the backs, and have a book: ' + s.n + '. Carried, it is worth +1 ' + ATTR[s.boon] + '.', '#ffd060'); }); };
  var use0 = g.useItem; g.useItem = function (it) { var d = it && D.ITEMS[it.k], p = g.p; if (!d || !d.book) return use0.apply(g, arguments);
    if (p.st && p.st.blind) { g.log('You cannot read while blind.', '#ff9060'); return false; }
    if (d.serial && (it.q || 1) >= B.bind) return g.bindSerial(it);
    return g.act('read', 2, function () { var s = serial(d.serial || d.opus), n = (it.readN = (it.readN || 0) + 1);
      if (it.k === 'alshia') g.log('\u201c' + B.sayings[(n + COY.hashStr(g.run.seed)) % B.sayings.length] + '\u201d', '#c0a0ff');
      else if (s) { g.log('\u201c' + s.lines[(n - 1) % s.lines.length] + '\u201d', '#e0c0a0'); if (d.serial) g.log('A chapter of ' + s.n + ': ' + (it.q || 1) + ' of the ten that make the book.', '#c8c0a8'); } }); };

  // ------------------------------------------------------------------ where they turn up
  var so0 = g.stashOf; if (so0) g.stashOf = function (pr) { var first = pr && !pr.bookSeen && !pr.comp, st = so0.apply(g, arguments);
    try { if (first && st && g.F && g.run && !pr.chapter) { pr.bookSeen = 1; var bk = B.bookish.test(pr.id) ? 0 : 1, h1 = COY.hash2(fl(pr.x * 3), fl(pr.y * 3), COY.hashStr(g.run.seed + ':book:' + g.F.id)), h2 = COY.hash2(fl(pr.y * 5), fl(pr.x * 5), COY.hashStr(g.run.seed + ':alshia:' + g.F.id));
        if (h1 < B.chapter[bk] && st.length < D.THINGS.cap) st.push(make('chap_' + D.SERIALS[fl(h1 / B.chapter[bk] * D.SERIALS.length) % D.SERIALS.length].id)); if (h2 < B.alshia[bk] && st.length < D.THINGS.cap) st.push(make('alshia')); } } catch (e) { COY.bookError = COY.bookError || e; } return st; };
  var ef0 = g.enterFloor; g.enterFloor = function () { var F0 = g.F, r = ef0.apply(g, arguments); try { var F = g.F; if (F && !F.bookLaid && g.run) { F.bookLaid = 1; if (F.id !== g.run.startFid && COY.hash2(7, 13, COY.hashStr(g.run.seed + ':alshiafloor:' + F.id)) < B.floor) { var s = F.randSpot(COY.RNG(COY.hashStr(g.run.seed + ':alshiaspot:' + F.id)), 10); if (s && F.free(s.x, s.y, 0.3)) F.items.push({ it: make('alshia'), x: s.x, y: s.y }); } } } catch (e) { COY.bookError = COY.bookError || e; } return r; };

  // ------------------------------------------------------------------ the Librarian
  var R = D.ROOMS.recipes;
  if (!R.lendinglibrary) R.lendinglibrary = { say: 'A library. Shelves to the ceiling on every wall, one lamp, and a woman at a desk who has not looked up yet.', wall: ['bookshelf', 'bookshelf', 'chainedbooks', 'bookshelf', 'scrollrack', 'bookshelf', 'booklectern'], mid: ['writingdesk'], soft: ['chair', 'rug', 'candlestand', 'candlestand'], kept: 1 };
  D.SCENES['room_lendinglibrary'] = D.SCENES['room_lendinglibrary'] || { say: R.lendinglibrary.say, rad: 0, make: function () {} };
  function stock(n) { if (n.lib) return n.lib; var rng = COY.RNG(COY.hashStr(g.run.seed + ':library:' + g.F.id + ':' + fl(n.x) + ',' + fl(n.y))), ids = rng.shuffle(D.SERIALS.map(function (s) { return s.id; }));
    n.lib = { chap: [[ids[0], B.shelfN], [ids[1], B.shelfN]], bound: rng() < B.bound ? ids[2] : null, alshia: 1, lend: ids.slice(), li: 3 % ids.length }; return n.lib; }
  function price(kind) { var q = B.price[kind]; return g.price(q[0] + q[1] * ((g.area && g.area.tier) || (g.F && g.F.tier) || 0)); }
  function libCopy() { return g.p.inv.filter(function (it) { return it.lib; })[0] || null; }
  g.libraryCopy = libCopy;
  /* she is not one of those met by chance (rar is not 'rare'): she is in her library, and there are four */
  var LIB = { id: 'librarian', n: 'Librarian', rar: 'kept', tag: 'Keeper of books', P: { breast: 1, fit: 8, fitCol: [58, 26, 40], garb: 'fine', top: [58, 26, 40], legs: [30, 24, 34], trim: [196, 156, 66], hair: 2, hstyle: 1, hairCol: [36, 22, 18], skin: [226, 192, 166], shoulder: 0.9, goggles: 1, pendant: 2, lip: [140, 20, 40] },
    say: 'She looks at you over her spectacles, then at your boots, then at the floor behind your boots. \u201cWipe them. Then you may look. Quietly.\u201d',
    opts: function (gg, n) { var p = g.p, L = stock(n), o = [], cp = price('chapter'), mine = libCopy();
      L.chap.forEach(function (c) { var s = serial(c[0]); o.push({ l: c[1] > 0 ? 'A chapter of ' + s.n + ' (' + cp + 'g)' : 'No more of ' + s.n, off: c[1] <= 0 || p.gold < cp, f: function () { p.gold -= cp; c[1]--; g.give(make('chap_' + s.id), true); g.recalc(); return c[1] > 0 ? 'One chapter. I have ' + c[1] + ' more of it. They stop at the worst possible place, every one.' : 'That is the last I have of that one. Somebody is always a chapter short.'; } }); });
      if (L.bound) { var sb = serial(L.bound), bp = price('bound'); o.push({ l: sb.n + ', bound complete (' + bp + 'g)', off: p.gold < bp, f: function () { p.gold -= bp; g.give(make('opus_' + sb.id), true); L.bound = null; g.recalc(); return 'All ten, in one binding. I do not often part with a whole one. Do not read it by a fire you care about.'; } }); }
      else { var ap = price('alshia'); o.push({ l: L.alshia > 0 ? 'An Al\u2019shia (' + ap + 'g)' : 'She has no Al\u2019shia left', off: L.alshia <= 0 || p.gold < ap, f: function () { p.gold -= ap; L.alshia--; g.give(make('alshia'), true); g.recalc(); return 'The Sayings. People buy it to be certain. It works, which is the trouble with it.'; } }); }
      var pickLend = function () { var k, id; for (k = 0; k < L.lend.length; k++) { id = L.lend[(L.li + k) % L.lend.length]; if (!p.inv.some(function (q) { return D.ITEMS[q.k].opus === id; })) { L.li = (L.li + k) % L.lend.length; return id; } } return L.lend[L.li]; }, lid = pickLend(), ls = serial(lid);
      o.push({ l: mine ? 'Change your library copy for ' + ls.n : 'Borrow ' + ls.n, f: function () { if (mine) { var ix = p.inv.indexOf(mine); if (ix >= 0) p.inv.splice(ix, 1); } var it = make('opus_' + lid); it.lib = 1; g.give(it, true); g.recalc(); L.li = (L.li + 1) % L.lend.length; return mine ? 'Back it goes. Take this one. Bring it to any of us when you want another: the stamp is the same in every library.' : 'One book, and it is stamped. Bring it to any library, mine or another, and change it for a different one. It costs nothing. Do not make me regret that.'; } });
      o.push({ l: 'Ask what else she lends', f: function () { L.li = (L.li + 1) % L.lend.length; return 'stay'; } });
      return o; } };
  if (!D.NPC.librarian) { D.NPCS.splice(Math.max(0, D.NPCS.length - 2), 0, LIB); D.NPC.librarian = LIB; }
  D.DENS.librarian = { rc: 'lendinglibrary', say: R.lendinglibrary.say };
  (function () { var TM = D.MUSIC, src = TM && (TM.n_mapmaker || TM.n_widow || TM.n_oracle || TM[D.NPC_MUSIC && D.NPC_MUSIC.church]); if (TM && src && !TM.n_librarian) { TM.n_librarian = {}; for (var k in src) TM.n_librarian[k] = src[k]; TM.n_librarian.n = 'The Lending Shelf'; if (TM.n_librarian.bpm) TM.n_librarian.bpm = Math.round(TM.n_librarian.bpm * 0.9); } if (D.NPC_MUSIC && TM && TM.n_librarian) D.NPC_MUSIC.librarian = 'n_librarian'; })();
  // ------------------------------------------------------------------ a library is a place, and there are four of them
  /* Met only by chance she was met about once in two sentences. So four libraries are cut in every sentence, in four of the built zones
     above the cells (a floor of each, never the floor a lodge is on), each with its Librarian. She can still be met on the road besides. */
  B.libraries = 4;
  var LPLAN = {};
  function libPlan(seed) { if (LPLAN[seed]) return LPLAN[seed]; var P = {}, rng = COY.RNG(COY.hashStr(seed + ':libraries')), lodges = D.ORDER && D.ORDER.plan ? D.ORDER.plan(seed) : {};
    var zones = rng.shuffle(D.MAIN.slice(1).filter(function (a) { return !D.AREA[a].out && !/cave|tunnel|pit|canyon/.test(D.AREA[a].style); })).slice(0, B.libraries);
    zones.forEach(function (a) { var nF = D.floorsOf(a), i = rng.int(0, nF - 1), t = 0; while (lodges[a + '#' + i] && t++ < nF) i = (i + 1) % nF; P[a + '#' + i] = 1; }); LPLAN[seed] = P; return P; }
  g.libraryOn = function (seed, fid) { return !!libPlan(seed)[fid]; };
  g.libraryFloors = function (run) { run = run || g.run; return run ? Object.keys(libPlan(run.seed)) : []; };
  function buildLibrary(F, rng) { var n = F.n, c = null, i, x, y, far = F.pathLen || 30, open = new Int16Array(n * n); F.bfs(fl(F.start.x), fl(F.start.y), open, 0, function (d) { return !!d.imp || d.state === 'closed'; });
    for (i = 0; i < 10 && !c; i++) { c = COY.carveRoom(F, rng, i < 5 ? 7 : 6, i < 5 ? 6 : 5, Math.max(8, far * (i < 5 ? 0.25 : 0.1))); if (!c) continue; var bad = !(open[(c.dy - c.oy) * n + c.dx - c.ox] >= 0), qx, qy; for (qy = -1; qy <= 1; qy++) for (qx = -1; qx <= 1; qx++) { var qi = (c.dy + qy) * n + c.dx + qx; if ((F.block[qi] && !F.wall[qi]) || (F.doors[qi] && (qx || qy))) bad = true; }
      if (bad) { for (y = c.y; y < c.y + c.h; y++) for (x = c.x; x < c.x + c.w; x++) { F.wall[y * n + x] = 1; F.room[y * n + x] = 0; } F.wall[c.dy * n + c.dx] = 1; F.room[c.dy * n + c.dx] = 0; delete F.doors[c.dy * n + c.dx]; if (F.chambers && F.chambers[F.chambers.length - 1] === c) F.chambers.pop(); c = null; } }
    if (!c) return null; c.kind = 'library'; var d = c.door; d.state = 'closed'; d.key = null; d.pick = 0; d.found = true; d.bars = false;
    var inR = function (px, py) { return px >= c.x && py >= c.y && px < c.x + c.w && py < c.y + c.h; }; F.spawn.foes = F.spawn.foes.filter(function (q) { return !inR(q.x, q.y); }); F.items = F.items.filter(function (q) { return !inR(q.x, q.y); });
    var used = {}, key = function (px, py) { return px + ',' + py; }, pal = D.ROOMS.paletteOf(F.area || ''), notDoor = function (px, py) { return Math.max(Math.abs(px - c.dx), Math.abs(py - c.dy)) > 1; };
    var put = function (id, px, py, side) { if (!R3.propFn(id) || used[key(px, py)] || F.block[py * n + px] || F.wall[py * n + px] || !notDoor(px, py)) return null; var p = { id: id, v: (D.ROOMS.models || {})[id] ? pal : 0, x: px + 0.5, y: py + 0.5, rot: side === undefined ? 0 : (D.ROOMS.rotFor[side] + (D.ROOMS.flip[id] ? 2 : 0)) % 4, room: 'lendinglibrary' }; if (side !== undefined) p.side = side; F.props.push(p); used[key(px, py)] = 1; if (R3.PROP_SOLID[id]) F.block[py * n + px] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) { p.ltR = { x: p.x, y: p.y, r: lt[3], c: lt, warm: true, fire: true }; F.lights.push(p.ltR); } return p; };
    used[key(c.dx + c.ox, c.dy + c.oy)] = 1; used[key(c.dx + c.ox * 2, c.dy + c.oy * 2)] = 1;
    var shelf = ['bookshelf', 'chainedbooks', 'bookshelf', 'scrollrack', 'bookshelf', 'bookshelf', 'chainedbooks'], si = 0;
    for (x = c.x; x < c.x + c.w; x++) put(shelf[si++ % shelf.length], x, c.y, 0); for (y = c.y + 1; y < c.y + c.h; y++) put(shelf[si++ % shelf.length], c.x, y, 1);   /* the faces are on the north and the west walls, where they can be seen */
    put('booklectern', c.x + c.w - 1, c.y + c.h - 1, 2); put('candlestand', c.x + c.w - 1, c.y + 1, 3); put('candlestand', c.x + 1, c.y + c.h - 1, 2);
    var cx = c.x + (c.w >> 1), cy = c.y + (c.h >> 1), desk = put('writingdesk', cx, cy, 0), seat = null; [[1, 0], [0, 1], [-1, 0], [1, 1]].some(function (o) { var tx = cx + o[0], ty = cy + o[1]; if (inR(tx, ty) && !used[key(tx, ty)] && !F.block[ty * n + tx] && notDoor(tx, ty)) { seat = [tx, ty]; return true; } return false; });
    if (!seat) return null; used[key(seat[0], seat[1])] = 1; if (R3.propFn('rug')) F.props.push({ id: 'rug', v: 0, x: cx + 0.5, y: cy + 1.5, rot: 0, room: 'lendinglibrary' });
    F.spawn.npcs.push({ id: 'librarian', x: seat[0] + 0.5, y: seat[1] + 0.5, fixed: 1, library: 1 }); F.library = { x: c.x, y: c.y, w: c.w, h: c.h, dx: c.dx, dy: c.dy };
    F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; }); return F.library; }
  var gen0 = COY.genFloor; COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { if (F && !F.libraryDone && run && fid !== run.startFid && g.libraryOn(run.seed, fid)) { F.libraryDone = 1; buildLibrary(F, COY.RNG((F.seed ^ 0x11b4a) >>> 0)); } } catch (e) { COY.bookError = COY.bookError || e; } return F; };
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); try { var F = g.F, L = F && F.library, p = g.p; if (L && !L.said && p && p.x >= L.x && p.y >= L.y && p.x < L.x + L.w && p.y < L.y + L.h) { L.said = 1; g.log(R.lendinglibrary.say, '#ffd9a0'); } } catch (e) { /* quiet */ } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
