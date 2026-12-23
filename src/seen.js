/* Crimes of Yore: what this player has actually come across, kept between runs. Game Design used to list every area, encounter and creature;
   now its Ascent, Encounters and Bestiary pages show only what has been seen in play, and the rest is there as a blur. */
(function (root) {
  'use strict';
  var COY = root.COY, g = COY.game, KEY = 'coy_seen', S = null, acc = 0;
  function load() { if (!S) { S = COY.store.get(KEY, {}) || {}; ['area', 'npc', 'foe', 'card'].forEach(function (k) { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; }); } return S; }
  /* v0.39: the cards whose faces you have been shown, each as the best of it you have seen: [prefix, suffix] */
  COY.seenCard = function (n) { var q = load().card[n]; return q ? { n: +n, pre: q[0] || null, suf: q[1] || null } : null; };
  COY.noteCard = function (n, pre, suf) { var s = load(); s.card[n] = [pre || '', suf || '']; COY.store.set(KEY, s); };
  COY.knows = function (kind, id) { return !!load()[kind][id]; };
  COY.discover = function (kind, id) { var s = load(); if (!id || s[kind][id]) return false; s[kind][id] = 1; COY.store.set(KEY, s); return true; };
  COY.seenCount = function (kind) { return Object.keys(load()[kind]).length; };
  COY.forgetSeen = function () { S = { area: {}, npc: {}, foe: {}, card: {} }; COY.store.set(KEY, S); };
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments); if (g.F) COY.discover('area', g.F.area || String(g.F.id).split('#')[0]); return r; };
  var up0 = g.update; g.update = function (dt) { var r = up0.apply(g, arguments); acc += dt || 0; if (acc < 0.4 || !g.p || !g.F || !g.run || g.run.over) return r; acc = 0;
    g.foes.forEach(function (e) { if (!e.dead && !COY.knows('foe', e.id) && g.dist(e, g.p) < 11 && g.canSee(e)) COY.discover('foe', e.id); });
    (g.allies || []).forEach(function (a) { if (!a.dead) COY.discover('foe', a.id); });
    g.npcs.forEach(function (n) { if (!n.dead && !COY.knows('npc', n.id) && g.dist(n, g.p) < 9 && g.F.sees(n.x, n.y)) COY.discover('npc', n.id); }); return r; };
  var kill0 = g.kill; g.kill = function (e) { if (e && e.id) COY.discover('foe', e.id); return kill0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
