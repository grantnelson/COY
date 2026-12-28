/* CRIMES OF YORE: v0.58. PACE. Everybody walks twice as fast: you, whatever is after you, whoever is with you.

   The owner found the game a walking simulator. Nothing about a fight was wrong: a blow takes as long as it did, an arrow flies
   as fast, a spell costs what it cost, a fuse burns as it burned. Only feet are quicker. Because the world moves when you do,
   and everything in it was doubled with you, who can catch whom is exactly as it was: a hound still runs you down, a zombie is
   still slow, and sneaking is still half a walk.

   What does change, and is meant to: a floor takes about half the time to cross, so hunger, thirst and a torch reach twice as
   far; and there is half as long to loose arrows at something coming for you.

     D.PACE          2. Applied once, here, to D.WALK (your walk, and so your sneak) and to every creature's own speed.
     D.STEP          how fast legs are drawn to move, a pace of speed: slowed a little, so that nobody's feet blur
     def.paced       a creature's sheet that has had it. A sheet out of an old save (a named creature carries its own) gets it on sight. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  /* v0.60: 2 came down to 1.76. The owner, having played at double: "change walking speed to 88% of what it was. The slow walk creep as well." It is taken off everything that walks, as the doubling was put on everything, so that who catches whom is still as it was */
  D.PACE = 1.76; D.STEP = 0.45 * 0.62;
  D.WALK *= D.PACE;
  function pace(def) { if (def && !def.paced && def.spd > 0) { def.spd *= D.PACE; def.paced = 1; } return def; }
  Object.keys(D.FOES).forEach(function (k) { pace(D.FOES[k]); });
  D.paceDef = pace;
  /* The breath. With every foot doubled, the time between a creature seeing you and reaching you was halved, and that time was
     what an arrow, a bolt or a knife in the back was paid for with. Simulated, the kits that live on it fell behind (elementalist:
     3 of 44 runs reached the laboratory against 11 of 44 at the old pace; rogue 7 against 19). So a creature that has just noticed
     you spends about half a second on it: it turns, it cries out, and then it comes. Not if you are already within its reach, and
     not if what made it notice was your blow. Set when it notices (here), spent standing (src/game.js). 0 turns it off. */
  D.BEAT = 0.5;
  if (g && g.notice) { var n0 = g.notice; g.notice = function (e) { var r = n0.apply(g, arguments); if (e && e.def && e.def.snipe && !e.tame) { e.beat = 0; e.cd = 0; }   /* v0.60: a far caster takes no breath: its first spell is on its way the moment it has seen you */ else if (e && D.BEAT > 0 && !e.tame) { var h = (e.x * 7.31 + e.y * 3.17) % 1; e.beat = D.BEAT * (0.8 + 0.4 * (h < 0 ? h + 1 : h)); } return r; }; }
  if (!g || !g.updateFoes) return;
  /* anything made after this, or brought in from a save made before it */
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var fs = g.foes, i; for (i = 0; i < fs.length; i++) if (fs[i].def && !fs[i].def.paced) pace(fs[i].def); return uf0.apply(g, arguments); };
  var ua0 = g.updateAllies; if (ua0) g.updateAllies = function (dt) { var as = g.allies || [], i; for (i = 0; i < as.length; i++) if (as[i].def && !as[i].def.paced) pace(as[i].def); return ua0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
