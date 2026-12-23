/* CRIMES OF YORE: v0.44. THE PRESS. A crowd cannot all strike one man at once: there is only so much room round him.
   Blows aimed at the hero are begun no closer together than D.PRESS.melee seconds, and shots no closer than D.PRESS.ranged.
   One or two on you fight exactly as they did: each strikes every 1.46 s, so two already strike that far apart. From the third
   on, the ones behind wait for an opening. The gap is D.PRESS.melee for up to two and shrinks a little for each one more
   (D.PRESS.more), so a bigger crowd is still worse than a small one, but nothing like in proportion: three on you strike as
   2.4 would have, four as 2.7, six as 3.3, twelve as five.
   D.PRESS.alarm shortens the shout that rouses the ones beside a roused creature; D.PRESS.trio is how often a band of three is
   generated as a band of two (src/world.js).
   A boss, a named creature and anything striking a companion pay no heed to it.
   g.press(e, ranged, T) is asked by g.updateFoes (src/game.js) as a creature is about to begin a blow; false means wait. */
(function (root) {
  'use strict';
  var COY = root.COY, g = COY.game, D = COY.data;
  D.PRESS = { melee: 0.7, more: 0.14, ranged: 1.0, wait: [0.04, 0.1], alarm: 0.85, trio: 0.4 };
  var PR = D.PRESS;
  /* the weakest creatures (the first three or four levels of them, the ones this cap touches) are raised a little less than they were: 2.0 times their sheet in life, not 2.1; 1.7 in bite, not 1.8. Nothing deeper is changed. */
  PR.cap = [2.0, 1.7]; if (D.FOE_CAP) D.FOE_CAP = PR.cap.slice();
  g.pressM = 0; g.pressR = 0;
  g.press = function (e, ranged, T) {
    if (PR.off || T !== g.p || !e || !e.def || e.def.boss || e.isBoss || (e.elite && e.elite.r === 'unique')) return true;
    var k = ranged ? 'pressR' : 'pressM'; if (g[k] > 0) { e.cd = g[k] + PR.wait[0] + Math.abs((e.x * 7.31 + e.y * 3.17 + g[k] * 5.3) % 1) * (PR.wait[1] - PR.wait[0]);   /* it waits out what is left of the gap, and a moment more. No dice thrown: the moment is told by where it stands */ e.waited = 1; return false; }
    g[k] = ranged ? PR.ranged : PR.melee / (1 + PR.more * Math.max(0, (g.pressN || 0) - 2)); return true; };
  /* the shout that rouses the ones beside it carries a little less far */
  var al0 = g.alarm; g.alarm = function (e, r) { return al0.call(g, e, r <= 6.5 ? r * PR.alarm : r); };
  /* how many with a blade are on him: a bigger crowd finds a few more openings, a third of a creature's worth for each one past the second */
  function crowd() { var p = g.p, n = 0, i, fs = g.foes; for (i = 0; i < fs.length; i++) { var e = fs[i]; if (e.dead || e.tame || e.aware < 2 || e.tgtA || !e.def || e.def.ai === 'ranged' || e.def.ai === 'caster' || e.st.sleep || e.st.stun || e.st.held || e.st.fear) continue; var r = (e.def.reach || 1.15) + (e.def.big ? 0.9 : 0) + 0.6, dx = e.x - p.x, dy = e.y - p.y; if (dx * dx + dy * dy <= r * r) n++; } return n; }
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { if (g.pressM > 0) g.pressM -= dt; if (g.pressR > 0) g.pressR -= dt; try { g.pressN = g.p && !PR.off ? crowd() : 0; } catch (e) { g.pressN = 0; } return uf0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
