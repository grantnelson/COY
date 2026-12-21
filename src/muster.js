/* Crimes of Yore: muster (v0.30). Buying a goblin.

   A goblin will sell its blade to whoever pays. Press E beside one that has not yet been struck (and is not asleep, and you are not
   sneaking: sneaking hands pick pockets) and it stops to hear the offer: coin, or something that shines. If it takes the offer it falls
   in behind you, a hired goblin, and fights for you like any companion. Hired goblins are fickle: one may be gone in the night, with
   half your purse. If it will not take the offer, it keeps half of what you held out, and draws.
   A goblin that has seen you coming listens less well; one that has heard you out once will not hear you again; and the price rises with
   the depth and with the goblin. Bosses are not for sale. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;

  D.PARLEY = {
    tags: /goblin/,
    price: [10, 3, 1.5],               /* gold: base, per tier of the area, per level of the goblin */
    odds: [0.42, 0.05, 0.04, 0.015],   /* base, per point of Charisma skill, per point of Dealing, per point of Intrigue */
    seen: 0.22,                        /* taken off when it has already marked you as prey */
    shine: 0.1,                        /* added when the offer is a thing that glitters rather than coin */
    cap: 0.9,
    shiny: /gem|ring|amulet/ };
  var PR = D.PARLEY;

  function whole(e) { return !e.hurt && !(e.maxHp && e.hp < e.maxHp) && !(e.mhp && e.hp < e.mhp); }
  g.parleyable = function (e) { return !!(e && !e.dead && !e.tame && !e.bribed && e.def && !e.def.boss && PR.tags.test(e.def.tags || '') && !e.st.sleep && !e.st.fear && !e._parleyNo && whole(e)); };
  g.parleyPrice = function (e) { return g.price ? g.price(PR.price[0] + (g.area.tier || 0) * PR.price[1] + (e.def.lv || 1) * PR.price[2]) : PR.price[0]; };
  function odds(e, shine) { var o = PR.odds[0] + g.skill('charisma') * PR.odds[1] + g.skill('dealing') * PR.odds[2] + g.attr('itr') * PR.odds[3] + (shine ? PR.shine : 0) - (e.aware >= 2 ? PR.seen : 0) + (g.p.luckV || 0) * 0.01;
    return Math.max(0.05, Math.min(PR.cap, o)); }
  /* the cheapest glittering thing in the pack that is worth the price, and is not being worn */
  g.parleyShiny = function (e) { var c = g.parleyPrice(e), best = null; g.p.inv.forEach(function (it) { var d = D.ITEMS[it.k]; if (!d || g.slotOf(it) || it.own || !PR.shiny.test(d.cls)) return; var v = g.baseCost(it); if (v >= c * 0.8 && (!best || v < g.baseCost(best))) best = it; }); return best; };
  /* the offer itself. how: 'gold' or 'shiny'. Returns true if the goblin is his. */
  g.parley = function (e, how) { var p = g.p, c = g.parleyPrice(e), it = how === 'shiny' ? g.parleyShiny(e) : null, ok;
    if (!g.parleyable(e)) return false; if (how === 'shiny' ? !it : p.gold < c) return false;
    ok = g.rng() < odds(e, !!it); e._parleyNo = 1; g.train('charisma', ok ? 12 : 5); g.train('dealing', ok ? 8 : 3);
    if (it) g.take(it); else p.gold -= ok ? c : Math.ceil(c / 2);
    if (!ok) { e.aware = 2; e.cd = Math.min(e.cd || 0, 0.3); if (g.notice) g.notice(e, true); g.log(it ? 'The ' + e.def.n + ' snatches the ' + g.itemName(it) + ', bites it, and draws.' : 'The ' + e.def.n + ' takes half the coin out of your hand, and laughs, and draws.', '#ff9060'); if (A.fx) A.fx('coins'); return false; }
    e.dead = true; e.gone = true; var a = g.addPet(e.id, e.x, e.y, { hired: 1, fickle: true, n: 'the hired ' + e.def.n }); a.hp = Math.max(1, Math.min(a.maxHp, e.hp)); a.ang = e.ang;
    g.log(it ? 'The ' + e.def.n + ' holds the ' + g.itemName(it) + ' up to the light, pockets it, and falls in behind you.' : 'The ' + e.def.n + ' bites the coin, pockets it, and falls in behind you.', '#ffd060'); if (A.fx) A.fx('coins'); return true; };

  /* E beside a goblin: it hears the offer. The window is the one people talk in. */
  function sayOf(e) { return e.aware >= 2 ? 'It stops, blade half raised, and its eyes go to your purse.' : 'It has not decided what you are yet. Its eyes go to your purse.'; }
  function proxy(e) { var n = e.def.n, N = n.charAt(0).toUpperCase() + n.slice(1); return { id: 'parley', foe: e, x: e.x, y: e.y, model: e.model, def: { n: N, rar: 'parley', tag: 'Parley', say: sayOf(e), opts: function (gg, q) { var c = g.parleyPrice(e), it = g.parleyShiny(e); return [
      { l: 'Offer ' + c + ' gold for its blade', off: g.p.gold < c || !g.parleyable(e), f: function () { g.parley(e, 'gold'); g.dialog = null; } },
      { l: it ? 'Offer it the ' + g.itemName(it) : 'Offer it something that shines (you have nothing it wants)', off: !it || !g.parleyable(e), f: function () { g.parley(e, 'shiny'); g.dialog = null; } }]; } } }; }
  g.parleyNear = function (r) { var p = g.p, best = null, bd = r || 1.5; g.foes.forEach(function (e) { if (!g.parleyable(e)) return; var d = g.dist(e, p); if (d < bd && g.F.los(p.x, p.y, e.x, e.y)) { bd = d; best = e; } }); return best; };
  var in0 = g.interact; g.interact = function () { var p = g.p;
    if (p && !p.sneak && !g.dialog && !g.shop) { var e = g.parleyNear(1.5), nearNpc = g.npcs.some(function (n) { return !n.dead && g.dist(n, p) < 1.4; });
      if (e && !nearNpc) { g.dialog = { npc: proxy(e), reply: null }; if (A.sfx) A.sfx('click'); return true; } }
    return in0.apply(g, arguments); };
  g.parleyProxy = proxy;
})(typeof window !== 'undefined' ? window : globalThis);
