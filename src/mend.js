/* Crimes of Yore: mending (v0.17).

   HOSTILE MEANS HOSTILE. A warder, a thrall, a torturer: nothing that belongs to the tower is ever "told to let you pass" any more. The two
   pardons at the cell door now buy a head start (the tier is looking the other way for a few breaths), not a peace. The only things that are
   not hostile are the ones that logically would not be: dwarves at their own work, keepers of shops, goblins under a truce you paid for, a
   guard you bribed (the briber's trade), a ghost that knows your name, and the forgotten: a few broken people the tower no longer notices.
   Together they are meant to be 2 to 5 in a hundred.
   THINGS HOLD. Furniture takes several blows to break, not one. Doors take about three times what they did. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, fl = Math.floor;
  D.MEND = { lull: 14, forgotten: 0.032, tough: { crate: 3, barrel: 3, chair: 2, table: 5, shelf: 5, bookshelf: 6, cabinet: 7, cabinetopen: 7, def: 4 }, blunt: 2 };
  D.WAYS.doorHp = [45, 10];

  // ------------------------------------------------------------------ nothing of the tower stands aside
  var ho0 = g.hostile; g.hostile = function (e) { if (e && e.bribed && e.why !== 'paid') { e.bribed = false; e.why = null; }   /* an order to let you pass is not a thing any more, in old saves either */ return ho0.apply(g, arguments); };
  /* the head start: for a few breaths those on the tier have not looked up yet. They are hostile the whole time; they have just not seen you. */
  g.lullAll = function (secs) { var n = 0; g.foes.forEach(function (e) { if (e.dead || e.tame || e.def.boss) return; e.aware = 0; e.heard = null; e.lull = secs || D.MEND.lull; n++; }); return n; };
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var fs = g.foes, i, e; if (dt > 0) for (i = 0; i < fs.length; i++) { e = fs[i]; if (e.lull > 0) { e.lull -= dt; if (e.aware < 2) e.aware = 0; else e.lull = 0; } if (e.forgot === undefined) e.forgot = /forgotten/.test(e.def.tags || '') ? 1 : 0; if (e.forgot === 1 && !e.dead && !e.st.sleep && !g.hostile(e) && g.p && g.dist(e, g.p) < 3.2 && g.canSee(e)) { e.forgot = 2; g.text(e, '\u2026', '#c8c0a8'); g.log('The ' + e.def.n + ' does not look up. ' + g.forgottenSay(e), '#c8c0a8'); } } return uf0.apply(g, arguments); };
  var hit0 = g.hit; g.hit = function (e) { if (e && e.lull > 0) e.lull = 0; return hit0.apply(g, arguments); };
  var al0 = g.alarm; g.alarm = function () { var r = al0.apply(g, arguments); g.foes.forEach(function (e) { if (e.lull > 0 && e.aware >= 2) e.lull = 0; }); return r; };

  // ------------------------------------------------------------------ the forgotten
  function FO(id, n, P, lore) { D.FOES[id] = { id: id, n: n, rig: 'human', P: P, lv: 1, hp: 9, dmg: [1, 3], spd: 2.2, ac: 0, ai: 'melee', tags: 'human neutral forgotten', lore: lore, noLoot: 1 }; }
  FO('wretch', 'forgotten prisoner', { garb: 'rags', top: [96, 86, 70], legs: [84, 74, 60], hair: 1, beard: 3, hairCol: [150, 150, 150], bulk: 0.82, shackle: 1 }, 'Nobody remembers the charge, least of all him. The warders step round him like a stain.');
  FO('drudge', 'drudge', { garb: 'rags', top: [110, 96, 80], legs: [70, 62, 54], hair: 2, bulk: 0.9 }, 'Carries, scrubs, is not looked at. Has seen every prisoner who ever came through and will say nothing about any of them.');
  FO('pilgrim', 'pilgrim', { garb: 'robe', top: [120, 110, 90], legs: [90, 80, 60], hair: 1, beard: 2, hat: 'hood', bulk: 0.9 }, 'Walking to somewhere holy. Not here. Has nothing, wants nothing of yours.');
  D.MEND.kinds = function (def) { return def.out ? ['pilgrim'] : /fancy|overseer|halls|kitchen|palace|court/.test(def.id + ' ' + (def.style || '')) ? ['drudge'] : ['wretch', 'wretch', 'drudge']; };
  /* tidying what the generator leaves: a pine growing through a tent, a torch stand planted in the one tile behind a door */
  function tidy(F) { var n = F.n, by = {}, i, c, out = 0, DECOR = /^(tree|pine|rock|bush|stalagmite|column|deadtree|stump|boulder)$/;
    var plain = function (p) { return !p.lair && !p.ev && !p.scene && !p.room && !p.stash && !p.stashSet && !p.keep && !p.quest && !p.shop; };
    var drop = function (p) { var k = F.props.indexOf(p), t = fl(p.y) * n + fl(p.x); if (k < 0) return; F.props.splice(k, 1); out++; if (!F.props.some(function (q) { return q !== p && !q.broken && R3.PROP_SOLID[q.id] && fl(q.y) * n + fl(q.x) === t; })) F.block[t] = 0; if (R3.PROP_LIGHT[p.id]) for (var j = F.lights.length - 1; j >= 0; j--) if (Math.abs(F.lights[j].x - p.x) < 0.01 && Math.abs(F.lights[j].y - p.y) < 0.01) { F.lights.splice(j, 1); break; } };
    F.props.forEach(function (p) { if (!R3.PROP_SOLID[p.id] || p.broken) return; c = fl(p.y) * n + fl(p.x); (by[c] = by[c] || []).push(p); });
    for (c in by) { var l = by[c]; if (l.length < 2) continue; l.sort(function (a, b2) { return (plain(a) ? (DECOR.test(a.id) ? 2 : 1) : 0) - (plain(b2) ? (DECOR.test(b2.id) ? 2 : 1) : 0); }); for (i = l.length - 1; i >= 1; i--) if (plain(l[i])) drop(l[i]); }
    var O = [[1, 0], [-1, 0], [0, 1], [0, -1]], open = function (x, y) { var q = y * n + x; return !F.wall[q] && !F.block[q]; };
    for (c in F.doors) { var d = F.doors[c]; if (d.imp) continue; var ways = 0, shut = []; O.forEach(function (v) { var x = d.x + v[0], y = d.y + v[1], q = y * n + x; if (open(x, y)) ways++; else if (!F.wall[q]) shut.push(q); }); if (ways >= 2 || !shut.length) continue;
      shut.forEach(function (q) { F.props.filter(function (p) { return R3.PROP_SOLID[p.id] && !p.broken && fl(p.y) * n + fl(p.x) === q && plain(p); }).forEach(drop); }); }
    return out; }
  D.MEND.tidy = tidy;
  var gen0 = COY.genFloor; COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { F.tidied = tidy(F); if (F.tidied && F.d0 && F.start) F.bfs(fl(F.start.x), fl(F.start.y), F.d0, 0, function () { return true; });   /* what was sealed behind a torch stand can be reached now */ } catch (e) { COY.mendError = COY.mendError || e; }
    try { var def = F.def || D.AREA[fid.split('#')[0]], fo = F.spawn && F.spawn.foes; if (def && fo && fo.length >= 6 && !F.boss && !(run && run.startFid === fid)) { var rng = COY.RNG((F.seed ^ 0x4e77) >>> 0), want = fo.length * D.MEND.forgotten, cnt = fl(want) + (rng() < want - fl(want) ? 1 : 0), kinds = D.MEND.kinds(def), n = F.n, k, t;
        for (k = 0; k < cnt; k++) for (t = 0; t < 200; t++) { var x = 2 + fl(rng() * (n - 4)), y = 2 + fl(rng() * (n - 4)), q = y * n + x; if (!(F.d0[q] > 14) || !F.free(x + 0.5, y + 0.5, 0.45) || (F.inWater && F.inWater(x + 0.5, y + 0.5))) continue; if (F.doors[q] || fo.some(function (s) { return Math.abs(s.x - x - 0.5) < 2 && Math.abs(s.y - y - 0.5) < 2; }) || F.portals.some(function (s) { return Math.abs(s.x - x - 0.5) < 4 && Math.abs(s.y - y - 0.5) < 4; }) || F.props.some(function (s) { return fl(s.x) === x && fl(s.y) === y; })) continue; fo.push({ id: kinds[fl(rng() * kinds.length)], x: x + 0.5, y: y + 0.5, asleep: rng() < 0.25, forgotten: 1 }); break; } } } catch (e) { COY.mendError = COY.mendError || e; } return F; };
  /* they carry nothing, are worth nothing, and killing one is noticed by whatever keeps count */
  var kill0 = g.kill; g.kill = function (e) { var was = e && !e.dead && e.def && /forgotten/.test(e.def.tags || ''), r = kill0.apply(g, arguments); if (was && !e.counted) { e.counted = 1; g.luck(-1); g.log('The ' + e.def.n + ' had nothing, and now has less. Something keeps count of that.', '#c0a0a0'); } return r; };
  g.forgottenSay = function (e) { var L = { wretch: ['\u201cIs it still the same Imperator?\u201d', '\u201cThey forgot to feed me. Then they forgot to stop.\u201d', '\u201cDo not take the stair if you can hear them on it.\u201d', '\u201cI had a name. It is in a ledger somewhere down there.\u201d'], drudge: ['\u201cI did not see you. I do not see anyone.\u201d', '\u201cMind the floor, I have only just done it.\u201d', '\u201cThe bell rope is rotten. Has been for years.\u201d'], pilgrim: ['\u201cThe road is long. Yours looks longer.\u201d', '\u201cI will say your name at the shrine, if you have one.\u201d'] }[e.id] || ['...']; return L[fl(g.rng() * L.length)]; };

  // ------------------------------------------------------------------ "an orc", not "a orc"
  var AN = /\b([Aa]) (?=[AEIOaeio])(?!one\b|once\b)/g; g.an = function (t) { return String(t).replace(AN, '$1n '); };
  var log0 = g.log; g.log = function (t) { if (typeof t === 'string') arguments[0] = t.replace(AN, '$1n '); return log0.apply(g, arguments); };

  // ------------------------------------------------------------------ things hold
  function adiff(a, b) { return Math.abs(((a - b + 9.42477796) % 6.28318531) - 3.14159265); }
  var NAMES = function (pr) { return (D.THINGS.names && D.THINGS.names[pr.id]) || (D.THINGS.hover && D.THINGS.hover[pr.id] && D.THINGS.hover[pr.id][0].replace(/^An? /, '').toLowerCase()) || pr.id; };
  var sm0 = g.smash; g.smash = function (reach) { var p = g.p, F = g.F, T = D.MEND.tough, i, pr = null, k;
    for (k in F.doors) { var d = F.doors[k]; if (!d.found || d.state === 'open') continue; var c = { x: d.x + 0.5, y: d.y + 0.5 }; if (g.dist(c, p) < (reach || 1.2) + 0.8 && adiff(g.angTo(p, c), p.ang) < 1.0) return sm0.apply(g, arguments); }   /* a door in the way is the door's business */
    for (i = 0; i < F.props.length; i++) { var q = F.props[i]; if (!q.breakable || q.broken || g.dist(q, p) > reach + 0.7 || adiff(g.angTo(p, q), p.ang) > 1.1) continue; pr = q; break; }
    if (!pr) return sm0.apply(g, arguments);
    var wd = g.weaponDef ? g.weaponDef() : { dt: 'blunt' }, need = T[pr.id] || T.def; pr.dents = (pr.dents || 0) + (wd && wd.dt === 'blunt' ? D.MEND.blunt : 1);
    if (pr.dents >= need) return sm0.apply(g, arguments);
    g.burst(pr.x, pr.y, '#a07840', 3); A.sfx('hit'); g.noise(5); if (pr.dents <= (wd && wd.dt === 'blunt' ? D.MEND.blunt : 1)) g.log('The ' + NAMES(pr) + ' takes the blow and holds. It was built to be here longer than you.', '#c8b890'); };
})(typeof window !== 'undefined' ? window : globalThis);
