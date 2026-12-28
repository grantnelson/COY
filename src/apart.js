/* CRIMES OF YORE: v0.59. APART. When you are somewhere else all at once, those with you are not.

   A teleport (a trap, a pad, a scroll, a ring, a wand turned on yourself, a spell) used to bring your company along: the code
   that fetches a follower who has fallen hopelessly behind fetched them the moment you landed. Now nobody comes. Each one who
   can no longer see you stays exactly where it stood when you went, as if told to stay: it fights what comes at it, and it
   waits. When it sees you again it rejoins, under whatever order it had.

     a.waits         { x, y } where it stands waiting. Kept with the companion, so it is saved, and it survives leaving the
                     floor: one still waiting is not brought up a stair, and is there when you come back down.
     D.APART         jump: how far the hero must move in one instant for it to count as vanishing (walking never does);
                     see: how near, with a clear line, a waiting companion knows you again.

   Your mount goes where you go. A companion who could still see you when you landed simply walks over. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  if (!g || !g.updateAllies) return;
  var AP = D.APART = { jump: 3.2, see: 11 };
  function nameOf(a) { return a.n ? a.n : 'Your ' + ((a.def && a.def.n) || 'companion'); }
  /* called by anything that knows it has moved the hero; and found out for itself below by anything that does not say */
  g.leftBehind = function () { var p = g.p, F = g.F, n = 0, who = null; if (!p || !F) return 0;
    (g.allies || []).forEach(function (a) { if (a.dead || a === p.mount || a.waits || a.order === 'stay') return; if (Math.hypot(a.x - p.x, a.y - p.y) < AP.see && F.los(a.x, a.y, p.x, p.y)) return; a.waits = { x: a.x, y: a.y }; a.stuck = 0; a.follow = 0; n++; who = a; });
    if (n) g.log(n === 1 ? nameOf(who) + ' is not with you. ' + (who.def && /beast|animal/.test(who.def.tags || '') ? 'It' : 'They') + ' will wait where you vanished.' : 'Your company is not with you. They will wait where you vanished.', '#c0e0a0'); return n; };
  var ua0 = g.updateAllies; g.updateAllies = function (dt) { var p = g.p, F = g.F, run = g.run, as = g.allies || [], i;
    try { if (p && F && run) { var h = run.heroAt; if (h && h.f === F.id && Math.hypot(p.x - h.x, p.y - h.y) > AP.jump) g.leftBehind(); run.heroAt = { x: p.x, y: p.y, f: F.id };
        for (i = 0; i < as.length; i++) { var a = as[i]; if (a.dead || !a.waits) continue; if (a === p.mount) { a.waits = null; continue; }
          if (Math.hypot(a.x - p.x, a.y - p.y) < AP.see && F.los(a.x, a.y, p.x, p.y)) { a.waits = null; a.stuck = 0; g.log(nameOf(a) + ' sees you, and comes.', '#c0e0a0'); } } } } catch (e) { COY.apartError = COY.apartError || e; }
    return ua0.apply(g, arguments); };
  /* a new floor is a new place to stand: arriving on it is not vanishing */
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments); try { if (g.run && g.p && g.F) g.run.heroAt = { x: g.p.x, y: g.p.y, f: g.F.id }; } catch (e) { /* nothing to mark */ } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
