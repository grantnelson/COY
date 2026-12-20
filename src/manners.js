/* Crimes of Yore: how those who are not your enemies behave, and what they do when you make them so (v0.14.1).

   A creature can be at peace with you for one of five reasons, and each now shows, acts and answers a blow in its own way:
     paid    a guard you bribed. It turns its back when you come near. Struck once it warns you; struck again, or struck hard, the bargain is off,
             and every bought guard who saw it turns with it.
     order   those told to let you pass (the Imperator's whim). People warn once, then defend themselves. A flayed thrall has no warning in it:
             it did not know you were an enemy, and after one blow it does.
     truce   a tribe you paid tribute to. They watch you. One blow at any of them and the pact is ash for all of them.
     neutral dwarves, keepers and others who mind their own business. They go about their work. Strike one and its kind takes it up.
     named   a ghost that knows your name. It drifts and lets you be, until you strike it.
   Before this, anything bribed or ordered aside stood frozen and took blows without answering. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game;
  D.MANNERS = { warnHp: 0.5, see: 9, near: 4, roam: 2.5, pace: 0.4 };
  var MINDLESS = { thrall: 1, zombie: 1 };
  g.whyCalm = function (e) { if (!e || e.tame || !e.def) return null; if (e.angered) return null; if (g.ghost) return 'unseen'; if (e.bribed) return e.why === 'order' ? 'order' : 'paid';
    var t = e.def.tags || '', A = g.area || {}, ang = A.angry && A.angry[e.id]; if (t.indexOf('neutral') >= 0 && !ang) return 'neutral'; if (A.truce && t.indexOf(A.truce) >= 0 && !ang) return 'truce'; if (g.p && g.p.nameKnown && e.id === 'ghost') return 'named'; return null; };
  var TEXT = { paid: 'paid to look away. Strike it and the bargain is off', order: 'told to let you pass. It will defend itself', truce: 'at truce with you, while you keep it', neutral: 'minds its own business, unless you start something', named: 'knows your name, and lets you be', unseen: 'cannot see you' };
  g.calmText = function (e) { var w = g.whyCalm(e); return w ? TEXT[w] : 'not hostile'; };
  var ho0 = g.hostile; g.hostile = function (e) { if (e && e.angered && !e.tame && !g.ghost) return true; return ho0.apply(g, arguments); };

  function nm(e) { return e.n || e.def.n; }
  function turn(e) { e.bribed = false; e.angered = true; e.aware = 2; e.cd = Math.min(e.cd || 0, 0.4); e.mwT = 0; if (g.notice) g.notice(e, true); }
  function witnesses(e, why) { var n = 0, F = g.F, M = D.MANNERS; g.foes.forEach(function (o) { if (o === e || o.dead || o.tame || g.whyCalm(o) !== why || g.dist(o, e) > M.see || !F.los(o.x, o.y, e.x, e.y)) return; turn(o); n++; }); return n; }
  function react(e, why, frac, dead) { var p = g.p, name = nm(e), n;
    if (why === 'paid' || why === 'order') {
      if (dead) { n = witnesses(e, why); if (n) g.log(n === 1 ? 'Another saw you do it. That one is not standing aside any more.' : n + ' others saw you do it. They are not standing aside any more.', '#ff9060'); return; }
      e.struck = (e.struck || 0) + 1; e.ang = g.angTo(e, p);
      if (MINDLESS[e.id]) { turn(e); g.text(e, '!', '#ff9060', true); g.log('The ' + name + ' did not know you were an enemy. It knows now.', '#ff9060'); n = witnesses(e, why); if (n) g.log('So do ' + (n === 1 ? 'one other' : n + ' others') + ' that saw.', '#ff9060'); return; }
      if (e.struck === 1 && e.hp > e.maxHp * D.MANNERS.warnHp && frac < 0.3) { g.text(e, '!', '#ffd060', true); e.warned = 1; g.log(why === 'paid' ? 'The ' + name + ' takes the blow and turns round. \u201cI was paid to see nothing. Do that again and I will see you.\u201d' : 'The ' + name + ' takes the blow, and looks to where the order came from. \u201cHe said let you go. He did not say let you do that.\u201d', '#ffd060'); return; }
      turn(e); g.text(e, '!', '#ff9060', true); g.log(why === 'paid' ? 'The ' + name + ' has had enough. The bargain is off.' : 'The ' + name + ' has had enough of its orders.', '#ff9060'); n = witnesses(e, why); if (n) g.log((n === 1 ? 'One other' : n + ' others') + ' saw it, and will not stand aside either.', '#ff9060'); return; }
    if (why === 'truce') { var tribe = g.area.truce; g.area.truce = null; g.foes.forEach(function (o) { if (!o.dead && !o.tame && (o.def.tags || '').indexOf(tribe) >= 0) { o.angered = true; if (g.dist(o, e) < D.MANNERS.see) o.aware = 2; } }); g.text(e, '!', '#ff9060', true); g.log('You have struck one of the ' + tribe + ' kin under their own truce. The pact is ash, and they will all know it.', '#ff9060'); return; }
    if (why === 'neutral') { if (!g.area.saidAngry) g.area.saidAngry = {}; if (!g.area.saidAngry[e.id]) { g.area.saidAngry[e.id] = 1; g.text(e, '!', '#ff9060', true); g.log(dead ? 'The ' + name + ' had done you no harm. Its kind here will remember that.' : /beast/.test(e.def.tags) ? 'The ' + name + ' had been leaving you alone. Not any more.' : 'The ' + name + ' stops what it was doing. \u201cSo that is how it is.\u201d Every ' + e.def.n + ' here will take it up.', '#ff9060'); } return; }
    if (why === 'named') { if (!dead) { turn(e); g.log('The ghost knew your name and had let you be. You have given it a reason not to.', '#ff9060'); } } }
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var why = e && !e.dead && !(o && o.dot) ? g.whyCalm(e) : null, h0 = e ? e.hp : 0, r = hit0.apply(g, arguments);
    if (why && why !== 'unseen' && e.hp < h0) { try { react(e, why, (h0 - e.hp) / Math.max(1, e.maxHp), e.dead || e.hp <= 0); } catch (x) { COY.mannersError = x; } } return r; };

  // ---- what they do while at peace: not statues
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var r = uf0.apply(g, arguments), p = g.p, F = g.F, M = D.MANNERS; if (!p || !F || !(dt > 0)) return r;
    for (var i = 0; i < g.foes.length; i++) { var e = g.foes[i]; if (e.dead || e.tame || e.st.sleep || e.st.stun || e.st.held || e.vendor) continue; var why = g.whyCalm(e); if (!why || why === 'unseen') continue; var d = g.dist(e, p);
      if (d > 30) continue; e.home = e.home || { x: e.x, y: e.y };
      if (d < M.near && F.los(e.x, e.y, p.x, p.y)) { var to = g.angTo(e, p); e.ang = why === 'paid' && !e.warned ? to + Math.PI : to; e.act = 'idle'; e.mwT = 1.5; continue; }   /* a bought guard studies the wall; the rest watch you pass */
      e.mwT = (e.mwT || 0) - dt; if (e.mwT <= 0) { e.mwT = 2.5 + g.rng() * 5; var a = g.rng() * 6.283, rr = g.rng() * M.roam; e.mwx = e.home.x + Math.cos(a) * rr; e.mwy = e.home.y + Math.sin(a) * rr; if (g.rng() < 0.35) e.mwx = null; }
      if (e.mwx != null) { var dx = e.mwx - e.x, dy = e.mwy - e.y, l = Math.hypot(dx, dy), sp = (e.def.spd || 3) * M.pace * dt; if (l > 0.15) { e.ang = Math.atan2(dy, dx); var ox = e.x, oy = e.y; g.move(e, dx / l * Math.min(sp, l), dy / l * Math.min(sp, l), e.r); if (Math.hypot(e.x - ox, e.y - oy) > sp * 0.3) { e.act = 'walk'; e.anim = (e.anim || 0) + dt * 1.1; } else { e.mwx = null; e.act = 'idle'; } } else { e.mwx = null; e.act = 'idle'; } } }
    return r; };
})(typeof window !== 'undefined' ? window : globalThis);
