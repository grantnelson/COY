/* Crimes of Yore: egress (v0.32). There is always a way up.

   A way up may be locked, and its key carried by one of the warders. Keys are lost: turned in a cell door, left in your irons, sold, dropped
   on another floor, in the pocket of a warder who was charmed, hired, or carried off. When no key that fits a locked way is left on the floor
   (not in your pack, not on the stones, not on anything alive here), the lock is known for what it is: old. It can be broken with E: slow
   and loud, but it opens. The same holds for a way barred "while its keeper lives" when no keeper is left alive. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  D.EGRESS = { every: 1.5, secs: 7, noise: 9 };   /* seconds between looks; seconds to break a worn lock; how far the noise carries */
  var EG = D.EGRESS;

  function keyOf(o) { return o.lock === 'key' ? o.key : D.ITEMS[o.lock] && D.ITEMS[o.lock].cls === 'key' ? o.lock : null; }
  /* is a key of this kind anywhere it could still be got, on this floor? */
  g.keyAbout = function (k) { var p = g.p, F = g.F; if (!k) return true;
    if (p.inv.some(function (it) { return it.k === k; })) return true;
    if ((F.items || []).some(function (q) { return (q.it && q.it.k === k) || q.roll === '=' + k; })) return true;
    if (g.foes.some(function (e) { return !e.dead && !e.gone && !e.tame && (e.carries === k || (e.def && e.def.drop === k && (e.def.boss || e.isBoss))); })) return true;
    if ((F.objs || []).some(function (o) { return o.type === 'chest' && !o.open && (o.items || o.loot || []).some(function (it) { return it && it.k === k; }); })) return true;
    return false; };
  g.ensureWay = function () { var F = g.F, did = 0, p = g.p; if (!F || !g.p || !g.run || g.run.over) return 0;
    /* the one who carries a key is pointed out the first time you see him */
    g.foes.forEach(function (e) { if (e.dead || e.keySaid || !e.carries || !D.ITEMS[e.carries] || D.ITEMS[e.carries].cls !== 'key' || !F.sees(e.x, e.y) || g.dist(e, p) > 10) return; e.keySaid = 1; g.log('That ' + (e.def.n || 'one') + ' has a key at the belt.', '#ffd060'); });
    (F.portals || []).forEach(function (o) { if (o.open || o.found === false) return; var k = keyOf(o);
      if (k && !g.keyAbout(k)) { o.lock = 'worn'; o.key = null; did++; }
      else if (o.lock === 'boss' && F.boss && !g.foes.some(function (e) { return !e.dead && !e.gone && (e.isBoss || e.id === F.boss); })) { o.open = true; did++; } });
    return did; };
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); if (g.F && dt > 0) { g.F._egT = (g.F._egT || 0) + dt; if (g.F._egT >= EG.every) { g.F._egT = 0; g.ensureWay(); } } return r; };
  var up0 = g.usePortal; g.usePortal = function (o) { var F = g.F, p = g.p;
    if (o && !o.open) g.ensureWay();
    if (o && !o.open && o.lock === 'worn') { if (p.act) return false; g.log('No key on this floor answers this lock any more. It is old. You set your shoulder to it.', '#ffd060');
      return g.act('search', EG.secs, function () { o.open = true; g.run.world.unlocked[[F.id, o.to].sort().join('|')] = true; g.noise(EG.noise); if (A.sfx) A.sfx('gate'); g.log('The lock breaks. Everything near has heard it.', '#ff9060'); }); }
    return up0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
