/* CRIMES OF YORE — water (v0.40).
   The skin holds three drinks and, until now, there was almost nowhere under the ground to fill it: no well or open water on any
   floor of the gaol, the keep or the barracks. So the furniture that would hold water holds it: a trough, the jug on a washstand,
   a bucket, the tub in a washroom, and, when there is nothing else, a puddle. Snow can be melted. Rain fills a skin held out in it.
   Nothing is added to any floor: these are things that were already standing there.

     D.WATER              the numbers
     g.skinRoom()         drinks the skin(s) could still take
     g.skinLeft()         drinks carried
     g.fillSkins(n)       put n drinks in (all the room there is, if n is left out); returns how many went in
     g.waterNeed()        thirsty enough, or skin empty enough, for water to be worth stopping at
     g.drinkAt(kind, pr)  drink at a well ('well'), open water ('wet') or a piece of furniture; true if he drank
     g.waterAt(pr)        whether a piece of furniture has water to give just now */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio;
  var W = D.WATER = {
    skin: 3,            /* drinks in a full skin */
    enough: 900,        /* at or above this you are not thirsty: the skin is not opened, and no water is stopped at for the drink alone */
    rain: 45,           /* seconds of plain rain that put one drink in an open skin (a storm is quicker) */
    foulStyles: /pit|lab|tunnel|alley|shanty/,
    at: {
      trough: { n: 'Drink at the trough, and fill your waterskin', drink: 1000, fill: 3, foulIn: /smithy|joinery|toolstore|kennel/, foul: 0.3, said: 'Trough water, cold, with a taste of iron. You drink and fill your skin.' },
      washstand: { n: 'Drink from the jug on the washstand', drink: 1000, fill: 3, once: 1, said: 'The jug on the washstand is full, and clean. You drink from it and pour the rest into your skin.', dry: 'The jug is empty.' },
      bucket: { n: 'Drink from the bucket', add: 450, fill: 1, once: 1, foul: 0.2, said: 'A bucket of water, left for somebody. You drink, and tip what is left into your skin.', dry: 'The bucket is empty.' },
      washtub: { n: 'Drink the wash water', drink: 1000, fill: 3, foul: 0.35, said: 'Grey water with soap in it. It is wet. You drink and fill your skin.' },
      snowdrift: { n: 'Melt snow to drink', add: 300, fill: 1, t: 3, said: 'You pack snow into your mouth and into the skin, and wait for it to turn to water.' },
      cask: { n: 'Draw a cup from the cask', add: 320, fill: 1, draws: 2, ale: 0.25, said: 'Small beer, flat and sour. You drink, and run some into the skin.', dry: 'The cask is empty.' },
      seep: { n: 'Drink at the seep, and fill your waterskin', drink: 1000, fill: 3, said: 'Water comes out of the rock here, a thread of it, very cold. You drink and fill your skin.' },
      puddle: { n: 'Drink from the puddle', add: 250, fill: 0, once: 1, foul: 0.4, parched: 300, said: 'You get down on your hands and drink what is on the floor.', dry: 'There is nothing left of it but a wet mark.' }
    }
  };
  function skins() { return g.p ? g.p.inv.filter(function (it) { return it.k === 'waterskin'; }) : []; }
  g.skinRoom = function () { return skins().reduce(function (a, it) { return a + Math.max(0, W.skin - (it.charges || 0)); }, 0); };
  g.skinLeft = function () { return skins().reduce(function (a, it) { return a + (it.charges || 0); }, 0); };
  g.fillSkins = function (n) { var left = n === undefined ? 1e9 : n, got = 0; skins().forEach(function (it) { var add = Math.min(left, W.skin - (it.charges || 0)); if (add > 0) { it.charges = (it.charges || 0) + add; left -= add; got += add; } }); return got; };
  g.waterNeed = function () { var p = g.p; return !!p && p.water !== undefined && (p.water < W.enough || g.skinRoom() > 0); };
  function sick(why) { var p = g.p; p.nut = Math.max(0, p.nut - 220); p.water = Math.max(0, p.water - 160); g.status(p, 'poison', 9, p.d.maxHp * 0.02); g.status(p, 'slow', 6); g.log(why, '#ff9060'); }
  function took(o, pr, foul, said) { var p = g.p; p.water = o.drink ? Math.max(p.water, o.drink) : Math.min(1000, p.water + (o.add || 0)); if (o.fill) g.fillSkins(o.fill); A.sfx('potion'); if (pr && (o.once || (o.draws && (pr.drawn = (pr.drawn || 0) + 1) >= o.draws))) pr.dry = 1; if (o.ale && g.rng() < o.ale) g.status(p, 'confuse', 6);
    if (foul && !g.flag('wildling') && g.rng() < foul) sick('The water was foul. You are sick.'); else g.log(said, '#a0d0ff'); }
  g.waterAt = function (pr) { var o = pr && W.at[pr.id], p = g.p; if (!o || pr.dry || pr.broken || !p || p.water === undefined) return false; if (o.parched) return p.water < o.parched; return g.waterNeed() && (o.fill > 0 || p.water < W.enough); };
  /* one way to drink for everything that is not a fountain. A well and open water are as they were, with one change: when you are neither
     thirsty nor short in the skin nothing is drunk, so foul water is never risked for nothing */
  g.drinkAt = function (kind, pr) {
    var p = g.p, F = g.F; if (!p || p.water === undefined) return false;
    if (kind === 'well' || kind === 'wet') { if (!g.waterNeed()) { g.log('You are not thirsty, and the skin is full.', '#a8a0b0'); return false; }
      return !!g.act('search', 0.8, function () { var foul = kind === 'wet' && W.foulStyles.test(F.def.style) ? 0.3 : 0; took({ drink: 1000, fill: W.skin }, null, foul, kind === 'well' ? 'Cold, clean well water. You drink and fill your skin.' : 'You drink your fill and top up the waterskin.'); }); }
    var o = pr && W.at[pr.id]; if (!o) return false; if (pr.dry) { g.log(o.dry || 'It is dry.', '#a8a0b0'); return false; } if (!g.waterAt(pr)) return false;
    return !!g.act('search', o.t || 0.8, function () { var foul = o.foul && (!o.foulIn || o.foulIn.test(pr.room || '')) ? o.foul : 0; took(o, pr, foul, o.said); });
  };
  /* the one new thing: where rock is all there is (the caves, the canyon, the pit) water comes out of it in one place on a floor. It lies flat, blocks nothing, and is
     put down by its own dice after the floor is made, so no floor is laid out any differently for it */
  var R3 = COY.r3, M = R3.M, WET = M([38, 40, 46], 0.5, 30), POOL = M([58, 110, 138], 0.8, 50, { e: 0.16 }), GLINT = M([160, 206, 224], 0.9, 60, { e: 0.3 }), STONE = M([92, 90, 96], 0.1, 6, { n: 0.5 });
  R3.addProp('seep', function (b, c) { var f = R3.kit.face(c, 0), d = function (x, z, r, m, y) { R3.disc(b, f, [x, y || 0.006, z], r, m); };
    d(0, 0, 0.42, WET); d(0.28, 0.16, 0.22, WET); d(-0.26, -0.18, 0.2, WET); d(0.02, 0.02, 0.3, POOL, 0.009); d(0.2, 0.12, 0.15, POOL, 0.009); d(-0.06, -0.04, 0.1, GLINT, 0.012); d(0.14, 0.1, 0.04, GLINT, 0.012);
    [[0.3, -0.12, 0.06], [-0.28, 0.1, 0.07], [-0.08, 0.3, 0.05], [0.12, -0.3, 0.055], [-0.3, -0.24, 0.045]].forEach(function (q) { R3.sph(b, f, [q[0], q[2] * 0.5, q[1]], q[2], STONE); }); });
  R3.PROP_FLAT.seep = 0.6;
  W.seepStyles = /^(cave|canyon|pit)$/;
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var F = gen0.apply(this, arguments);
    try { if (F && F.def && W.seepStyles.test(F.def.style) && fid !== run.startFid && !(F.water && F.water.some(function (v) { return v; })) && !F.props.some(function (q) { return q.id === 'well' || q.id === 'seep'; })) {
      var rng = COY.RNG(F.seed ^ 0x5eeb), n = F.n, t, k, DXY = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (t = 0; t < 1500; t++) { var x = rng.int(3, n - 4), y = rng.int(3, n - 4), i = y * n + x; if (F.wall[i] || F.block[i] || F.doors[i] || !F.d0 || F.d0[i] < 8) continue;
        var rock = 0; for (k = 0; k < 4; k++) if (F.wall[(y + DXY[k][1]) * n + x + DXY[k][0]]) rock++; if (rock < 1 || rock > 2) continue;   /* against the rock, and not in a dead-end slot one tile wide */
        if (F.props.some(function (q) { return Math.abs(q.x - x - 0.5) < 1.2 && Math.abs(q.y - y - 0.5) < 1.2; }) || F.portals.some(function (o) { return Math.hypot(o.x - x, o.y - y) < 4; }) || F.objs.some(function (o) { return Math.hypot(o.x - x, o.y - y) < 2; }) || (F.perils || []).some(function (o) { return Math.hypot(o.x - x, o.y - y) < 2.5; })) continue;
        F.props.push({ id: 'seep', x: x + 0.5, y: y + 0.5, rot: 0, v: 0 }); break; } } } catch (e) { COY.waterError = COY.waterError || e; }
    return F; };

  var ACTS = D.ROOM_ACTS; if (ACTS) Object.keys(W.at).forEach(function (id) { if (!ACTS[id]) ACTS[id] = [W.at[id].n, function (pr) { return g.drinkAt(pr.id, pr); }, function (pr) { return g.waterAt(pr); }]; });

  /* the skin is not opened when you are not thirsty: a drink taken with nothing to quench was a drink poured on the floor */
  var eat0 = g.eat; g.eat = function (it) { var d = it && D.ITEMS[it.k], p = g.p; if (d && d.skin && it.charges && p && p.water >= W.enough) { g.log('You are not thirsty. The water stays in the skin.', '#a8a0b0'); return; } return eat0.apply(g, arguments); };

  /* rain: a skin held open in it fills, slowly */
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments), p = g.p; if (!p || !g.run || g.run.over || !(dt > 0) || !g.area || !g.air) return r;
    var a = g.air(), wet = g.area.def.out && a && a.wet && a.drink ? a.wet : 0; if (!wet || !g.skinRoom()) { p.rainT = 0; return r; }
    p.rainT = (p.rainT || 0) + dt * wet; if (p.rainT >= W.rain) { p.rainT = 0; if (g.fillSkins(1)) g.log('The rain has put a drink in your waterskin.', '#a0d0ff'); } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
