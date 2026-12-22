/* CRIMES OF YORE: v0.37. The cards.
   The twenty-two cards of the tarot have been in the gaol since v0.14, as things found in drawers and read once. Now they are a deck:

   - every card has a picture of its own (COY.cardArt), built from the game's own figures and reduced to few colours;
   - a card may be more than plain. A PREFIX changes how it plays at the gambler's table. A SUFFIX is felt while it is carried, like a
     charm. A few cards are felt in the pack even plain: The Star, The Sun, Strength, Death, The Devil, The Tower, The Moon;
   - a card case holds twenty-two of them and takes one place in the pack. Cards picked up go into it by themselves;
   - the rules of the table (D.CARDS.trick) and of a reading (D.CARDS.fate) are here. The game never states them. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, G = COY.gfx, R3 = COY.r3, A = COY.audio, fl = Math.floor;

  // ------------------------------------------------------------------ what a card is
  /* six aspects in a ring: each beats the two that follow it. Fortune topples the crown; the crown commands the grave; the grave puts out
     the flame; the flame dries the cup; the cup washes off the veil; the veil cheats fortune. */
  var ASP = ['wheel', 'crown', 'bone', 'flame', 'cup', 'veil'];
  /*           0 Fool   1 Mag   2 Priest 3 Empr 4 Emp   5 Hier   6 Lovers 7 Char  8 Str    9 Hermit 10 Wheel 11 Just 12 Hang 13 Death 14 Temp 15 Devil 16 Tower 17 Star 18 Moon 19 Sun  20 Judg 21 World */
  var ARC_A = ['wheel', 'veil', 'veil', 'cup', 'crown', 'crown', 'flame', 'crown', 'crown', 'veil', 'wheel', 'wheel', 'bone', 'bone', 'cup', 'flame', 'bone', 'cup', 'veil', 'flame', 'bone', 'wheel'];
  var ARC_O = [1, 1, 1, 2, 1, 0, 1, 1, 2, 0, 0, 0, -1, -2, 1, -2, -2, 2, -1, 2, 0, 2];
  D.CARDS = { aspects: ASP, aspect: ARC_A, omen: ARC_O, deck: 22, held: 5, rar: { found: [0.1, 0.07], read: [0.18, 0.12], prize: [1, 0.3] },
    pre: { gilded: { n: 'Gilded', pow: 4, w: 3 }, bloodied: { n: 'Bloodstained', beats: 'bone', w: 3 }, marked: { n: 'Marked', ties: 1, w: 3 }, reversed: { n: 'Reversed', flip: 1, w: 3 }, veiled: { n: 'Veiled', blind: 1, w: 2 }, faded: { n: 'Faded', pow: -4, w: 3, bad: 1 }, crowned: { n: 'Crowned', twice: 1, w: 1 } },
    suf: { ox: { n: 'of the Ox', mods: { str: 1 }, w: 1 }, hare: { n: 'of the Hare', mods: { aspd: 3 }, w: 2 }, leech: { n: 'of the Leech', mods: { hp: 5 }, w: 3 }, lamp: { n: 'of the Lamp', mods: { fp: 4 }, w: 3 }, knife: { n: 'of the Knife', mods: { crit: 2 }, w: 2 }, fox: { n: 'of the Fox', mods: { stealth: 5 }, w: 2 }, hearth: { n: 'of the Hearth', mods: { warm: 2 }, w: 2 }, purse: { n: 'of the Purse', mods: { cha: 1 }, w: 2 }, clover: { n: 'of the Clover', mods: { lck: 1 }, w: 1 },
      noose: { n: 'of the Noose', mods: { hp: -5 }, w: 2, bad: 1 }, ash: { n: 'of Ash', mods: { lck: -1 }, w: 2, bad: 1 }, rat: { n: 'of the Rat', mods: { fp: -4 }, w: 2, bad: 1 } },
    /* felt in the pack even plain */
    inborn: { 17: { lck: 1 }, 19: { warm: 2 }, 8: { hp: 3 }, 13: { hp: -3 }, 15: { crit: 2, lck: -1 }, 16: { lck: -1 }, 18: { stealth: 4, fp: -2 } },
    worth: { pre: 12, suf: 18, bad: 4 }, full: { lck: 1 } };
  var C = D.CARDS, MODN = { str: ' Strength', lck: ' Luck', hp: ' life', fp: ' Focus', crit: '% critical', aspd: '% attack speed', stealth: '% stealth', warm: ' warmth', cha: ' allure' };
  g.isCard = function (it) { return !!it && !!D.ITEMS[it.k] && D.ITEMS[it.k].tarot !== undefined; };
  g.cardNo = function (it) { return D.ITEMS[it.k].tarot; };
  /* the aspect a card plays as, and its power, at the gambler's table */
  C.aspectOf = function (c) { var a = ASP.indexOf(ARC_A[c.n]); if (c.pre && C.pre[c.pre].flip) a = (a + 3) % 6; return a; };
  C.powerOf = function (c) { var v = c.n; if (c.pre && C.pre[c.pre].pow) v += C.pre[c.pre].pow; if (c.suf) v += C.suf[c.suf].bad ? -1 : 1; return v; };
  C.asPlay = function (it) { return { n: g.cardNo(it), pre: it.pre || null, suf: it.suf || null, it: it }; };
  /* who takes the trick: +1 the one who led, -1 the one who answered. Aspect first; where neither aspect beats the other, the stronger card;
     the Fool beats the World; a marked card wins what would have gone to strength; a bloodstained card beats anything of the grave; a tie is the leader's. */
  C.trick = function (lead, reply) { var la = C.aspectOf(lead), ra = C.aspectOf(reply), rel = (ra - la + 6) % 6, lp = C.pre[lead.pre] || {}, rp = C.pre[reply.pre] || {};
    if (lp.beats && ASP[ra] === lp.beats && !(rp.beats && ASP[la] === rp.beats)) return 1; if (rp.beats && ASP[la] === rp.beats && !(lp.beats && ASP[ra] === lp.beats)) return -1;
    if (rel === 1 || rel === 2) return 1; if (rel === 4 || rel === 5) return -1;
    if (lp.ties && !rp.ties) return 1; if (rp.ties && !lp.ties) return -1;
    if (lead.n === 0 && reply.n === 21) return 1; if (reply.n === 0 && lead.n === 21) return -1;
    var a = C.powerOf(lead), b = C.powerOf(reply); return b > a ? -1 : 1; };
  C.worthOf = function (c) { return c.pre && C.pre[c.pre].twice ? 2 : 1; };   /* what a trick taken with it counts for */

  /* what four cards laid in order mean. doom and ascent are single patterns; otherwise two of an aspect decide the matter, for good or ill
     by what those two are; and where no two agree, the hand as a whole leans one way or says nothing. */
  C.fate = function (h) { var has = function (n) { return h.indexOf(n) >= 0; }, by = {}, i, pair = null, sum = 0;
    if (h[3] === 15 && (has(13) || has(16))) return 'doom';
    if (h[3] === 21 && (has(19) || has(17) || has(1))) return 'ascent';
    for (i = 0; i < 4; i++) { sum += ARC_O[h[i]]; var a = ARC_A[h[i]]; (by[a] = by[a] || []).push(h[i]); }
    for (i = 3; i >= 0 && !pair; i--) if (by[ARC_A[h[i]]].length >= 2) pair = ARC_A[h[i]];
    if (!pair) return sum >= 3 ? 'fair' : sum <= -2 ? 'foul' : 'silence';
    var o = by[pair].reduce(function (s, n) { return s + ARC_O[n]; }, 0); return pair + (o >= C.turn[pair] ? '+' : '-'); };
  C.turn = { wheel: 1, crown: 3, bone: -2, flame: 1, cup: 4, veil: 1 };   /* how kind the two must be, between them, for the matter to go well: the grave is never kind and the cup is rarely cruel, so each is judged against its own */
  C.FATES = ['doom', 'ascent', 'fair', 'foul', 'silence', 'wheel+', 'wheel-', 'crown+', 'crown-', 'bone+', 'bone-', 'flame+', 'flame-', 'cup+', 'cup-', 'veil+', 'veil-'];

  // ------------------------------------------------------------------ making one
  function pickW(tab, r, bad) { var ks = Object.keys(tab).filter(function (k) { return bad === undefined || !!tab[k].bad === bad; }), tot = 0, i; for (i = 0; i < ks.length; i++) tot += tab[ks[i]].w; r *= tot; for (i = 0; i < ks.length; i++) { r -= tab[ks[i]].w; if (r < 0) return ks[i]; } return ks[ks.length - 1]; }
  function roll() { var run = g.run || {}; run.cardN = (run.cardN || 0) + 1; var h = COY.hashStr('card:' + (run.seed || '') + ':' + run.cardN); return function () { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) | 0; return ((h >>> 0) % 100000) / 100000; }; }
  /* how: found | read | prize | plain. Its own dice: nothing else in the world is moved by a card being made. */
  var noRoll = 0;
  g.mkCard = function (n, how) { noRoll = 1; var it; try { it = g.mkItem('tarot' + n, {}); } finally { noRoll = 0; } it.pre = null; it.suf = null; var R = C.rar[how || 'found'], r = roll(); if (!R) return it; if (r() < R[0]) it.pre = pickW(C.pre, r()); if (r() < R[1]) it.suf = pickW(C.suf, r()); return it; };
  var mk0 = g.mkItem; g.mkItem = function (k, o) { var it = mk0.apply(g, arguments); if (it && g.isCard(it) && !noRoll && it.pre === undefined && g.run) { var R = C.rar.found, r = roll(); it.pre = r() < R[0] ? pickW(C.pre, r()) : null; it.suf = r() < R[1] ? pickW(C.suf, r()) : null; } return it; };
  var nm0 = g.itemName; g.itemName = function (it, plain) { var s = nm0.apply(g, arguments); if (it && g.isCard(it) && (it.pre || it.suf)) { var base = D.TAROT[g.cardNo(it)][0], b2 = it.pre ? base.replace(/^The /, '') : base; s = s.replace(base, (it.pre ? 'the ' + C.pre[it.pre].n + ' ' : '') + b2 + (it.suf ? ' ' + C.suf[it.suf].n : '')); } if (it && it.k === 'carddeck') s += ' (' + (it.cards ? it.cards.length : 0) + ')'; return s; };
  var sp0 = g.sellPrice; g.sellPrice = function (it) { var v = sp0.apply(g, arguments); if (it && g.isCard(it)) { if (it.pre) v += C.pre[it.pre].bad ? C.worth.bad : C.worth.pre; if (it.suf) v += C.suf[it.suf].bad ? C.worth.bad : C.worth.suf; } return v; };

  // ------------------------------------------------------------------ carried
  g.cardsHeld = function () { var p = g.p, out = []; if (!p) return out; p.inv.forEach(function (it) { if (g.isCard(it)) out.push(it); else if (it.k === 'carddeck' && it.cards) it.cards.forEach(function (c) { out.push(c); }); }); return out; };
  /* what the cards in the pack do: each kind of card and each suffix once, however many copies; at most five that help; all that harm */
  g.cardMods = function () { var seen = {}, good = [], bad = [], m = {}, k; g.cardsHeld().forEach(function (it) { var n = g.cardNo(it), ib = C.inborn[n], sf = it.suf && C.suf[it.suf];
      if (ib && !seen['n' + n]) { seen['n' + n] = 1; (Object.keys(ib).some(function (q) { return ib[q] < 0; }) && !Object.keys(ib).some(function (q) { return ib[q] > 0; }) ? bad : good).push(ib); }
      if (sf && !seen['s' + it.suf]) { seen['s' + it.suf] = 1; (sf.bad ? bad : good).push(sf.mods); } });
    good.slice(0, C.held).concat(bad).forEach(function (q) { for (k in q) m[k] = (m[k] || 0) + q[k]; });
    if (g.fullDeck()) for (k in C.full) m[k] = (m[k] || 0) + C.full[k];   /* all twenty-two, together: a little luck on top of whatever else they do */
    return m; };
  g.fullDeck = function () { var seen = {}, n = 0; g.cardsHeld().forEach(function (it) { var q = g.cardNo(it); if (!seen[q]) { seen[q] = 1; n++; } }); return n >= 22; };
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !p.inv) return r; var m = g.cardMods();
    ['str', 'lck'].forEach(function (a) { if (m[a] && d.a) d.a[a] = Math.max(0, d.a[a] + m[a]); }); if (m.hp) d.maxHp = Math.max(8, d.maxHp + m.hp); if (m.fp) d.maxFp = Math.max(1, d.maxFp + m.fp); if (m.crit) d.crit += m.crit / 100; if (m.aspd) d.aspd *= 1 + m.aspd / 100; if (m.stealth) d.stealth += m.stealth / 100; if (m.warm) d.warm += m.warm; if (m.cha) d.cha = (d.cha || 0) + m.cha;
    if (p.hp > d.maxHp) p.hp = d.maxHp; if (p.fp > d.maxFp) p.fp = d.maxFp; return r; };
  function modLine(m) { return Object.keys(m).map(function (k) { return (m[k] > 0 ? '+' : '') + m[k] + (MODN[k] || ' ' + k); }).join(', '); }
  /* one line for the pack: what it does while carried. How it plays is not said anywhere. */
  g.cardInfo = function (it) { if (!it) return null; if (it.k === 'carddeck') return 'Holds ' + C.deck + ' cards in one place in your pack. Cards you pick up go into it.'; if (!g.isCard(it)) return null; var out = [], ib = C.inborn[g.cardNo(it)]; if (ib) out.push(modLine(ib)); if (it.suf) out.push(modLine(C.suf[it.suf].mods)); return out.length ? 'Carried: ' + out.join(', ') + '.' : it.pre ? 'There is something about this one.' : null; };

  // ------------------------------------------------------------------ the case
  D.ITEMS.carddeck = { id: 'carddeck', cls: 'junk', n: 'card case', p: 0, junk: 1, w: 0.3, cost: 30, nostack: 1, use: 'Open', d: 'Stiff black leather, a brass clasp, and room for a full deck.' };
  try { R3.addProp('j_carddeck', function (b, c) { var f = R3.kit.face(c, 0.4), M = R3.M; R3.box(b, f, -0.05, 0, -0.075, 0.05, 0.035, 0.075, M([26, 22, 26], 0.4, 20)); R3.box(b, f, -0.052, 0.012, -0.012, 0.052, 0.026, 0.012, M([170, 130, 60], 0.8, 30)); R3.box(b, f, -0.04, 0.035, -0.065, 0.04, 0.04, 0.065, M([200, 188, 150], 0.1, 6)); }); } catch (e) { /* the name is taken: it has a model already */ }
  g.deckOf = function (room) { var p = g.p; if (!p) return null; for (var i = 0; i < p.inv.length; i++) { var it = p.inv[i]; if (it.k === 'carddeck') { it.cards = it.cards || []; if (!room || it.cards.length < C.deck) return it; } } return null; };
  /* opening it shows the cards on a cloth, in the same picture as any table. A click takes one out; a click on a card in the pack puts it in. */
  g.openDeck = function (it) { it.cards = it.cards || []; var pr = { id: 'cardtable', deck: it, stash: it.cards, x: g.p.x, y: g.p.y, noStash: 1 }; g.stashAt = pr; g.overlay = 'stash'; return true; };
  var use0 = g.useItem; g.useItem = function (it) { if (it && it.k === 'carddeck') return g.openDeck(it); return use0.apply(g, arguments); };
  var give0 = g.give; g.give = function (x, quiet) { var it = typeof x === 'string' ? null : x; if (it && g.isCard(it) && !g.noDeck) { var dk = g.deckOf(true); if (dk && g.p.inv.indexOf(it) < 0) { dk.cards.push(it); if (!quiet) g.log(g.itemName(it, true).replace(/^tarot card: /, '') + ' goes into your card case.', '#c0a0ff'); else if (!g.run.saidDeck) { g.run.saidDeck = 1; g.log('The card goes into your card case.', '#c0a0ff'); } g.recalc(); return it; } } return give0.apply(g, arguments); };
  var st0 = g.stashTake; if (st0) g.stashTake = function (pr, i) { if (!pr || !pr.deck) return st0.apply(g, arguments); g.noDeck = 1; try { return st0.apply(g, arguments); } finally { g.noDeck = 0; g.recalc(); } };
  var sput0 = g.stashPut; if (sput0) g.stashPut = function (pr, it) { if (!pr || !pr.deck) return sput0.apply(g, arguments); var p = g.p; if (!g.isCard(it)) { g.log('Only cards go in the case.', '#c8c0a8'); return false; } if (pr.stash.length >= C.deck) { g.log('The case is full.', '#ff9060'); return false; } var ix = p.inv.indexOf(it); if (ix < 0) return false; p.inv.splice(ix, 1); pr.stash.push(it); g.recalc(); if (A.sfx) A.sfx('pickup'); return true; };
  /* a full case drops with its cards in it, and they stay in it */
  if (D.INSIDE && D.INSIDE.layout) { var lay0 = D.INSIDE.layout; D.INSIDE.layout = function (view, st) { var pr = g.stashAt, out = [], i;
      if (pr && pr.deck && view === 'tabletop') { for (i = 0; i < st.length; i++) out.push({ it: st[i], i: i, x: 30 + (i % 11) * 33, y: i < 11 ? 96 : 176, s: 44, card: 1 }); return out; }
      if (pr && pr.spread && view === 'tabletop') { var cards = [], rest = []; st.forEach(function (it, j) { (g.isCard(it) ? cards : rest).push({ it: it, i: j }); }); cards.forEach(function (q, j) { out.push({ it: q.it, i: q.i, x: 56 + j * 92, y: 152, s: 44, card: 1, cw: 60, ch: 92 }); }); rest.forEach(function (q, j) { out.push({ it: q.it, i: q.i, x: 40 + j * 40, y: 196, s: 24 }); }); return out; }
      return lay0.apply(D.INSIDE, arguments); }; }

  // ------------------------------------------------------------------ the pictures are painted in tarotart.js and tarotscenes.js (v0.38)
  var AW = 60, AH = 92;
  /* on a table a card is its picture */
  if (D.INSIDE) { var th0 = D.INSIDE.thing; D.INSIDE.thing = function (ctx, s, X, Y, hot) { if (!s.card || !g.isCard(s.it)) return th0 ? th0.apply(D.INSIDE, arguments) : null; var cw = s.cw || 30, ch = s.ch || 46, x = X + s.x, y = Y + s.y, art = COY.cardArt(s.it);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - cw / 2 + 2, y - ch + 3, cw, ch); var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = cw < AW; try { ctx.drawImage(art, x - cw / 2, y - ch, cw, ch); } catch (e) { ctx.fillStyle = '#d9c79a'; ctx.fillRect(x - cw / 2, y - ch, cw, ch); } ctx.imageSmoothingEnabled = sm; if (hot) { ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 1; ctx.strokeRect(x - cw / 2 - 0.5, y - ch - 0.5, cw + 1, ch + 1); } return [x - cw / 2, y - ch, cw, ch]; }; }
  /* a card under the mouse, in any table or in the case, is shown large beside it */
  var dp0 = g.drawPeek; if (dp0) g.drawPeek = function (ctx) { var hits = dp0.apply(g, arguments), UI = COY.ui, PN = D.INSIDE.panel, hot = null, i; if (!hits) return hits;
    for (i = 0; i < hits.take.length; i++) { var r = hits.take[i].r, st = g.stashAt && g.stashAt.stash; if (r && st && UI.mx >= r[0] && UI.mx <= r[0] + r[2] && UI.my >= r[1] && UI.my <= r[1] + r[3] && st[hits.take[i].i] && g.isCard(st[hits.take[i].i])) hot = st[hits.take[i].i]; }
    for (i = 0; i < hits.put.length && !hot; i++) { var q = hits.put[i]; if (g.isCard(q.it) && UI.mx >= q.r[0] && UI.mx <= q.r[0] + q.r[2] && UI.my >= q.r[1] && UI.my <= q.r[1] + q.r[3]) hot = q.it; }
    if (hot) g.drawCardBig(ctx, hot, PN[0] - 146, PN[1] + 20); return hits; };
})(typeof window !== 'undefined' ? window : globalThis);
