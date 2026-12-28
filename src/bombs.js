/* CRIMES OF YORE: v0.44. POWDER. What the goblins make, and what it does to whoever is standing nearest.

   Ten explosives (D.BOMBS.kinds). You throw one a distance and it bursts where it lands, or it lands, hisses and bursts when its
   fuse is done; two are not thrown at all but set down at your feet. The burst harms everything inside it, most at the middle and
   half at the edge: what you meant it for, your companions, and you. It does not know you from them.

   Time holds unless you act, and a fuse is part of the world: a lit bomb burns only while you do something.

   FIRE AND POWDER. Burn with powder in your pack and each second there is a chance one of them goes off where you stand.
   A creature carrying one (some goblins do, a few jailers) that is set alight may go up with it. A bomb lying on the floor, or
   in a crate, that is caught in a burst or in fire may go too.

   WHERE THEY ARE. In furniture that would hold such a thing (D.BOMBS.furn), told by where the furniture stands, so a crate
   holds what it holds before it is ever opened. About half a find a floor: four floors in ten have one. Now and then on a body.

     D.BOMBS                       the numbers
     g.bombItem(kind, q)           one, known for what it is
     g.throwBomb(it, x, y)         throw it at a place (or set it down, for the two that are set)
     g.lobAim(it)                  choose the place by hand
     g.explode(x, y, K, o)         a burst of kind K at a place; o.by 'hero' or 'world'
     g.bombIn(pr)                  what explosive this furniture holds, if any, without opening it
     g.bombAuto(hot)               autoplay: throw one if a pack is worth it and nobody of his is in the way
     g.bombNear()                  the lit bomb he is standing too close to, if any */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, fl = Math.floor, cos = Math.cos, sin = Math.sin, PI2 = 6.2832;
  var BM = D.BOMBS = {
    range: [5.5, 0.15, 8.5], speed: 9, self: 0.8, ally: 0.8, edge: 0.5, tier: 0.06, pierce: 0.5,
    cook: 0.05, carrierCook: 0.22, heat: 0.5, heatBlast: 0.3, chain: 0.3, dud: 0.3, blessed: 1.25, breakR: 0.7,
    furn: { crate: 0.03, barrel: 0.03, weaponbarrel: 0.04, footlocker: 0.05, strongbox: 0.06, cabinet: 0.02, cabinetopen: 0.02, sacks: 0.02, toolrack: 0.12, workbench: 0.14, tooltable: 0.12, contraband: 0.25, jailerdesk: 0.1 },
    zone: [[/^(workshop|encamp)/, 2], [/^(passage|pit|chamber|pitch|canyon|den|lab)/, 1.4]],
    carry: [[/goblin/, 0.07], [/guard|human/, 0.012]],
    auto: { n: 3, two: 0.6, safe: 1.2, every: 2.5 },
    kinds: {
      squib: { n: 'goblin squib', land: 'impact', r: 1.0, dmg: [6, 10], fear: 2.5, min: 0, wt: 10, stack: [1, 3], w: 0.2, cost: 8, noise: 14, heavy: 0,
        d: 'A twist of waxed paper packed with bad powder and worse intentions. It goes off where it lands. Beasts cannot bear it.' },
      copper: { n: 'rough copper bomb', land: 'fuse', fuse: 1.4, r: 1.4, dmg: [16, 24], min: 0, wt: 10, stack: [1, 2], w: 0.8, cost: 22, noise: 16, heavy: 0,
        d: 'Two beaten copper cups crimped together round a fistful of powder, with a length of slow match. Goblin work: nothing about it is straight.' },
      firepot: { n: 'goblin firepot', land: 'impact', r: 1.5, dmg: [7, 11], dt: 'fire', burn: 4, min: 0, wt: 6, stack: [1, 1], w: 0.7, cost: 24, noise: 10, heavy: 0,
        d: 'A clay pot of something that burns on water, stoppered with a rag. It breaks where it lands and sets alight whatever it wets.' },
      flash: { n: 'flash pouch', land: 'impact', r: 2.0, dmg: null, flash: 2.5, min: 1, wt: 5, stack: [1, 2], w: 0.2, cost: 18, noise: 18, heavy: 0,
        d: 'A greased pouch of white powder that burns all at once. It hurts nothing. Whatever is looking at it sees nothing else for a while.' },
      bronze: { n: 'small bronze bomb', land: 'impact', r: 1.3, dmg: [14, 20], stun: 0.8, min: 2, wt: 7, stack: [1, 1], w: 0.8, cost: 30, noise: 16, heavy: 0,
        d: 'A cast bronze ball the size of an apple, with a goblin striker set in the top. It goes off on whatever it hits.' },
      nailpot: { n: 'pot of nails', land: 'impact', r: 1.4, dmg: [10, 15], bleed: 1, min: 2, wt: 6, stack: [1, 1], w: 1.0, cost: 28, noise: 15, heavy: 0.5,
        d: 'A sealed pot that rattles: powder in the middle, horseshoe nails and broken glass round it. What it catches, it opens.' },
      stick: { n: 'blasting stick', land: 'fuse', fuse: 2.2, r: 1.9, dmg: [28, 40], breach: 1, min: 4, wt: 5, stack: [1, 1], w: 0.6, cost: 45, noise: 20, heavy: 0,
        d: 'A paper tube of mining powder, tamped hard, with a long fuse. Made to bring down a rock face. It will open a door.' },
      mine: { n: 'stamp-mine', land: 'mine', arm: 1.5, trig: 0.9, r: 1.7, dmg: [32, 44], min: 5, wt: 3, stack: [1, 1], w: 1.5, cost: 50, noise: 18, heavy: 0,
        d: 'A flat iron dish with a sprung lid. You set it down and walk away. The next foot to come down on it, anyone\u2019s foot, is the last thing that foot does.' },
      iron: { n: 'big iron bomb', land: 'fuse', fuse: 2.0, r: 2.2, dmg: [42, 58], stun: 1.2, breach: 1, min: 8, wt: 3, stack: [1, 1], w: 3, cost: 80, noise: 24, heavy: 1.5,
        d: 'A black iron ball as big as a head, with a handle cast on for the goblin who has to carry it. It does not go far when thrown. Neither should you be.' },
      charge: { n: 'sapper\u2019s charge', land: 'set', fuse: 2.5, r: 2.6, dmg: [60, 80], breach: 1, min: 8, wt: 2, stack: [1, 1], w: 4, cost: 110, noise: 28, heavy: 0,
        d: 'A keg the size of a bucket, pitch-sealed, with a short fuse and a goblin maker\u2019s mark burned in the lid. It is set down, not thrown. The sapper who sets it is expected to run.' }
    }
  };
  var KN = BM.kinds, IDS = Object.keys(KN);
  var FURN = { crate: 'crate', barrel: 'barrel', weaponbarrel: 'barrel', footlocker: 'foot locker', strongbox: 'strongbox', cabinet: 'cabinet', cabinetopen: 'cabinet', sacks: 'sacks', toolrack: 'tool rack', workbench: 'workbench', tooltable: 'tool table', contraband: 'hidden cache', jailerdesk: 'desk' };
  IDS.forEach(function (k) { KN[k].id = k; });
  function tal(id) { return g.tal ? g.tal(id) : 0; }
  function fx(n) { try { if (A.fx) A.fx(n); } catch (e) { /* quiet */ } }
  function sfx(n) { try { if (A.sfx) A.sfx(n); } catch (e) { /* quiet */ } }
  function err(e) { COY.bombError = COY.bombError || e; }
  function specOf(it) { var d = it && D.ITEMS[it.k]; return d && d.bomb ? KN[d.bomb] : null; }
  function isSet(K) { return K.land === 'set' || K.land === 'mine'; }
  g.bombSpec = specOf;

  // ------------------------------------------------------------------ what they look like
  function art(kind) { return function (b, f, k) { var m = k.mats, M = k.M, COPPER = M([184, 106, 62], 0.8, 30, { n: 0.25 }), VERD = M([84, 132, 110], 0.3, 10), BRZ = M([150, 110, 52], 0.85, 34), BLK = M([34, 32, 38], 0.55, 18, { n: 0.3 }), CLAY = M([150, 86, 58], 0.08, 6, { n: 0.5 }), PAPER = M([196, 176, 130], 0.05, 4, { n: 0.3 }), RAG = M([170, 150, 120], 0.05, 4, { n: 0.5 }), FUSE = M([60, 46, 34], 0.05, 4), REDP = M([140, 36, 30], 0.1, 6, { n: 0.3 }), PITCH = M([26, 22, 22], 0.4, 12), i, a;
      function fuse(x, y, z, len) { for (i = 0; i < 5; i++) k.sp(b, f, [x + i * len * 0.18, y + i * len * 0.2 - i * i * len * 0.012, z + sin(i * 1.3) * 0.006], 0.008, FUSE); k.sp(b, f, [x + len * 0.9, y + len * 0.72, z], 0.006, k.lit([255, 190, 90], 0.6)); }
      switch (kind) {
        case 'squib': k.cp(b, f, [-0.07, 0.018, 0], [0.05, 0.018, 0], 0.018, 0.018, REDP); k.cp(b, f, [-0.075, 0.018, 0], [-0.085, 0.018, 0], 0.02, 0.012, PAPER); k.cp(b, f, [0.05, 0.018, 0], [0.065, 0.018, 0], 0.02, 0.008, PAPER); fuse(0.062, 0.02, 0, 0.07); break;
        case 'copper': k.ball(b, f, [0, 0.07, 0], 0.075, 0.07, 0.075, COPPER); for (i = 0; i < 14; i++) { a = i / 14 * PI2; k.sp(b, f, [cos(a) * 0.077, 0.07, sin(a) * 0.077], 0.011, i % 5 === 2 ? VERD : COPPER); } k.cp(b, f, [0, 0.135, 0], [0, 0.155, 0], 0.018, 0.014, m.IRON); fuse(0, 0.155, 0, 0.07); break;
        case 'firepot': k.K.lathe(b, f, 0, 0, [[0, 0.04], [0.02, 0.075], [0.07, 0.09], [0.12, 0.07], [0.145, 0.034], [0.16, 0.038]], CLAY, null, { seg: 10 }); k.cp(b, f, [0, 0.155, 0], [0.012, 0.2, 0.006], 0.026, 0.012, RAG); k.sp(b, f, [0.014, 0.205, 0.006], 0.012, k.lit([255, 150, 50], 0.7)); for (i = 0; i < 3; i++) k.sp(b, f, [cos(i * 2.1) * 0.086, 0.08 - i * 0.012, sin(i * 2.1) * 0.086], 0.012, PITCH); break;
        case 'flash': k.ball(b, f, [0, 0.045, 0], 0.07, 0.045, 0.06, RAG); k.cp(b, f, [0, 0.085, 0], [0, 0.11, 0], 0.022, 0.03, RAG); for (i = 0; i < 8; i++) { a = i / 8 * PI2; k.sp(b, f, [cos(a) * 0.024, 0.088, sin(a) * 0.024], 0.007, m.ROPE); } k.sp(b, f, [0.03, 0.012, 0.05], 0.01, M([236, 236, 226], 0.1, 6)); k.sp(b, f, [0.05, 0.008, 0.035], 0.007, M([236, 236, 226], 0.1, 6)); break;
        case 'bronze': k.ball(b, f, [0, 0.065, 0], 0.066, 0.065, 0.066, BRZ); for (i = 0; i < 12; i++) { a = i / 12 * PI2; k.sp(b, f, [cos(a) * 0.066, 0.065, sin(a) * 0.066], 0.008, m.DSTEEL); } k.cp(b, f, [0, 0.125, 0], [0, 0.15, 0], 0.02, 0.02, m.DSTEEL); k.bx(b, f, -0.03, 0.148, -0.008, 0.03, 0.158, 0.008, m.STEEL); break;
        case 'nailpot': k.K.lathe(b, f, 0, 0, [[0, 0.06], [0.01, 0.075], [0.11, 0.075], [0.125, 0.06], [0.135, 0.062]], CLAY, null, { seg: 10 }); k.K.lathe(b, f, 0, 0, [[0.132, 0.064], [0.142, 0.064], [0.146, 0.012]], PITCH, null, { seg: 10 }); for (i = 0; i < 4; i++) { a = i * 1.57 + 0.4; k.cp(b, f, [cos(a) * 0.07, 0.03 + i * 0.022, sin(a) * 0.07], [cos(a) * 0.105, 0.045 + i * 0.022, sin(a) * 0.105], 0.005, 0.002, m.STEEL); } for (i = 0; i < 10; i++) { a = i / 10 * PI2; k.sp(b, f, [cos(a) * 0.076, 0.07, sin(a) * 0.076], 0.006, m.ROPE); } fuse(0, 0.14, 0, 0.06); break;
        case 'stick': k.cp(b, f, [-0.11, 0.024, 0], [0.09, 0.024, 0], 0.024, 0.024, REDP); k.cp(b, f, [-0.112, 0.024, 0], [-0.118, 0.024, 0], 0.025, 0.02, PAPER); k.cp(b, f, [0.09, 0.024, 0], [0.098, 0.024, 0], 0.025, 0.014, PAPER); for (i = 0; i < 2; i++) { var x0 = -0.06 + i * 0.09, j; for (j = 0; j < 8; j++) { a = j / 8 * PI2; k.sp(b, f, [x0, 0.024 + cos(a) * 0.025, sin(a) * 0.025], 0.005, m.ROPE); } } fuse(0.096, 0.026, 0, 0.11); break;
        case 'mine': k.K.lathe(b, f, 0, 0, [[0, 0.1], [0.012, 0.115], [0.03, 0.115], [0.04, 0.09]], BLK, null, { seg: 12 }); k.K.lathe(b, f, 0, 0, [[0.04, 0.07], [0.05, 0.068], [0.056, 0.03]], m.DSTEEL, null, { seg: 10 }); for (i = 0; i < 6; i++) { a = i / 6 * PI2; k.sp(b, f, [cos(a) * 0.1, 0.034, sin(a) * 0.1], 0.01, m.IRON); } k.sp(b, f, [0, 0.06, 0], 0.014, m.STEEL); break;
        case 'iron': k.ball(b, f, [0, 0.1, 0], 0.105, 0.1, 0.105, BLK); for (i = 0; i < 9; i++) { a = i / 8 * 3.1416; k.sp(b, f, [cos(a) * 0.06, 0.195 + sin(a) * 0.04, 0], 0.012, m.IRON); } k.cp(b, f, [0.05, 0.18, 0.04], [0.06, 0.205, 0.05], 0.016, 0.012, m.IRON); fuse(0.06, 0.205, 0.05, 0.08); for (i = 0; i < 3; i++) k.sp(b, f, [cos(i * 2.2 + 0.5) * 0.098, 0.07 + i * 0.03, sin(i * 2.2 + 0.5) * 0.098], 0.012, M([96, 52, 34], 0.3, 10)); break;
        default: k.K.lathe(b, f, 0, 0, [[0, 0.085], [0.02, 0.098], [0.09, 0.104], [0.16, 0.098], [0.18, 0.085]], m.DWOOD, null, { seg: 10 }); k.K.lathe(b, f, 0, 0, [[0.03, 0.103], [0.045, 0.103]], m.IRON, null, { seg: 10 }); k.K.lathe(b, f, 0, 0, [[0.135, 0.104], [0.15, 0.104]], m.IRON, null, { seg: 10 }); k.K.lathe(b, f, 0, 0, [[0.18, 0.086], [0.188, 0.08], [0.19, 0.01]], PITCH, null, { seg: 10 }); k.bx(b, f, -0.03, 0.19, -0.02, 0.03, 0.193, 0.02, M([150, 60, 30], 0.2, 8)); fuse(0.05, 0.186, 0.02, 0.07);
      } }; }
  function blurb(K) { var s = K.d + ' ';
    s += K.land === 'impact' ? 'Thrown: it bursts where it lands.' : K.land === 'fuse' ? 'Thrown: it bursts ' + K.fuse + ' seconds after it lands.' : K.land === 'set' ? 'Set down at your feet: it bursts ' + K.fuse + ' seconds later.' : 'Set down at your feet: armed after ' + K.arm + ' seconds, and bursts under the next thing to step on it.';
    if (K.dmg) s += ' ' + K.dmg[0] + ' to ' + K.dmg[1] + ' harm within ' + K.r + ' paces, half that at the edge, and more the deeper it is found.'; else s += ' Blinds for ' + K.flash + ' seconds within ' + K.r + ' paces.';
    if (K.burn) s += ' Sets alight.'; if (K.stun) s += ' Stuns.'; if (K.bleed) s += ' Opens wounds.'; if (K.fear) s += ' Beasts run from it.'; if (K.breach) s += ' Opens doors.';
    return s + ' It does not know you from them.'; }
  IDS.forEach(function (k) { var K = KN[k], id = 'bomb_' + k; if (D.ITEMS[id]) return; D.ITEMS[id] = { id: id, k: id, cls: 'tool', n: K.n, bomb: k, cost: K.cost, p: 0, w: K.w, stack: [1, 1], d: blurb(K), art: art(k) }; });
  if (D.ITEM_SCALE && D.ITEM_SCALE.kinds) { var SZ = { squib: 0.42, copper: 0.5, firepot: 0.52, flash: 0.45, bronze: 0.5, nailpot: 0.55, stick: 0.58, mine: 0.7, iron: 0.78, charge: 0.88 }; IDS.forEach(function (k) { D.ITEM_SCALE.kinds['bomb_' + k] = SZ[k]; }); }   /* a keg is not the size of a squib */
  function know() { if (g.run && g.run.known) IDS.forEach(function (k) { g.run.known['bomb_' + k] = true; }); }
  var start0 = g.start; g.start = function () { var r = start0.apply(g, arguments); know(); return r; };
  function make(kind, q) { var it = g.mkItem('bomb_' + kind, { q: q || 1 }); it.q = q || 1; it.id = true; it.ench = 0; know(); return it; }
  g.bombItem = make;
  function bombsIn(list) { return (list || []).filter(function (it) { return it && specOf(it); }); }

  // ------------------------------------------------------------------ the burst
  function smoke(x, y, r, n) { var i; if (!g.parts || g.parts.length > 500) return; for (i = 0; i < n; i++) { var a = Math.random() * PI2, d = Math.random() * r * 0.6; g.parts.push({ x: x + cos(a) * d, y: y + sin(a) * d, z: 0.2 + Math.random() * 0.5, vx: cos(a) * (0.6 + Math.random()), vy: sin(a) * (0.6 + Math.random()), vz: 1.5 + Math.random() * 2.2, t: 0.7 + Math.random() * 0.6, c: i % 3 ? '#4a4444' : '#787070' }); } }
  function fall(d, r) { return 1 - (1 - BM.edge) * Math.max(0, Math.min(1, d / r)); }
  function breakProp(pr) { var F = g.F; if (!pr || pr.broken || !pr.breakable) return false; pr.broken = true; F.block[fl(pr.y) * F.n + fl(pr.x)] = 0; g.burst(pr.x, pr.y, '#a07840', 10); if (pr.loot) { if (g.rng() < D.LOOT.cut) g.dropAt(g.randItem(), pr.x, pr.y); } else if (g.rng() < 0.2) F.gold.push({ x: pr.x, y: pr.y, v: g.rng.int(2, 8 + (F.tier || 0) * 2) }); return true; }
  function breach(x, y, r, dmg) { var F = g.F, k, n = 0; for (k in F.doors) { var d = F.doors[k]; if (d.state === 'open' || d.secret || d.state === 'secret' || Math.hypot(d.x + 0.5 - x, d.y + 0.5 - y) > r) continue;
      if (d.jailer) { d.hp = (d.hp === undefined ? (D.JAILER ? D.JAILER.doorHp : 30) : d.hp) - dmg * 1.5; if (d.hp <= 0 && g.jailerDoorFalls) { g.jailerDoorFalls(d); n++; } continue; }
      d.state = 'open'; d.broken = 1; n++; g.burst(d.x + 0.5, d.y + 0.5, '#a07840', 14); }
    if (n) { if (g.look) g.look(); if (g.fieldT !== undefined) g.fieldT = 0; g.log(n > 1 ? 'The doors go in.' : 'The door goes in.', '#ffd060'); } return n; }
  g.explode = function (x, y, K, o) { o = o || {}; var F = g.F, p = g.p, mine = o.by === 'hero', tier = F.tier || 0, mult = (1 + tier * BM.tier) * (o.mult || 1) * (o.buc > 0 ? BM.blessed : 1) * (mine ? [1, 1.12, 1.24, 1.36][tal('sapper')] : 1), r = K.r, base = K.dmg ? (K.dmg[0] + g.rng() * (K.dmg[1] - K.dmg[0])) * mult : 0, dt = K.dt || 'phys', demo = mine ? tal('demolition') : 0, nail = mine ? [0, 0.25, 0.5, 0.75][tal('nailsglass')] : 0, hitN = 0, killN = 0, seen = F.sees ? F.sees(x, y) : true;
    /* what is seen and heard of it */
    var col = K.flash ? '#fff8e0' : dt === 'fire' ? '#ff7020' : '#ffb060'; g.fx.push({ k: 'boom', x: x, y: y, r: r, c: col, t: 0.45, T: 0.45 }); g.fx.push({ k: 'boom', x: x, y: y, r: r * 0.55, c: '#fff4d8', t: 0.22, T: 0.22 }); smoke(x, y, r, K.flash ? 4 : 14); g.burst(x, y, dt === 'fire' ? '#ff9030' : '#ffd080', 16); g.burst(x, y, '#3a3434', K.flash ? 4 : 12);
    if (g.shake) g.shake(K.flash ? 3 : Math.min(12, 4 + r * 2)); sfx('boom'); if (!K.flash && r >= 1.7) fx('crack'); if (r >= 2.4) fx('rumble'); if (dt === 'fire') fx('flame'); g.noise(K.noise || 14);
    if (K.flash) g.flash = Math.max(g.flash || 0, seen ? 0.25 : 0);
    /* everything in it */
    g.foes.slice().forEach(function (e) { if (e.dead || e.tame) return; var d = Math.hypot(e.x - x, e.y - y), er = r + (e.def.big ? 0.4 : 0); if (d > er) return; var f = fall(d, er), was = e.hp;
      if (K.flash) { if (!/ooze|eyeless|construct/.test(e.def.tags || '')) { g.status(e, 'stun', (e.def.boss ? 0.4 : 1) * K.flash * f); if (e.aware < 2) { e.aware = 2; if (g.notice) g.notice(e, true); } hitN++; } return; }
      var dm = base * f * (demo && /construct/.test(e.def.tags || '') ? [1, 1.3, 1.6, 2][demo] : 1), opt = { pierce: BM.pierce, bomb: 1 }; if (K.burn) opt.burn = K.burn; if (K.stun) opt.stun = K.stun * f; if (K.bleed || (nail && g.rng() < nail && !/construct|undead|ooze/.test(e.def.tags || ''))) opt.bleed = 2 + tier * 0.2;
      g.hit(e, dm, dt, opt); hitN++; if (e.dead) killN++; else if (K.fear && (/beast/.test(e.def.tags || '') || g.rng() < 0.4)) g.status(e, 'fear', K.fear);
      if (!e.dead && e.hp < was && e.bombK && !K.burn && g.rng() < BM.heatBlast) e.cookNow = 1;   /* a burst beside powder: it may go at once. Fire is slower and surer (tick) */ });
    if (!g.run.over && !o.noSelf) { var dp = Math.hypot(p.x - x, p.y - y); if (dp <= r) { var fs = fall(dp, r), sm = o.self !== undefined ? o.self : BM.self * (mine ? [1, 0.8, 0.6, 0.4][tal('steadyhand')] : 1);
        if (K.flash) { if (!(p.st && p.st.blind)) { g.status(p, 'blind', K.flash * 0.8 * fs); g.log('You were looking at it. Everything is white.', '#ff9060'); } }
        else { g.hurt(base * fs * sm, o.cause || ('Blown up by ' + (mine ? 'his own ' : 'a ') + K.n), dt === 'fire' ? 'fire' : 'phys'); if (!g.run.over) { if (K.burn && !g.wearing('r_fire')) g.status(p, 'burn', 3, Math.max(1, p.d.maxHp * 0.02)); if (!o.quiet) g.log(mine ? 'You are inside your own ' + K.n + '.' : 'The blast catches you.', '#ff5030'); } } } }
    g.allies.slice().forEach(function (a) { if (a.dead) return; var d = Math.hypot(a.x - x, a.y - y); if (d > r) return; if (K.flash) { if (a.st) a.st.stun = { t: K.flash * 0.6, v: 1 }; return; } var dm = base * fall(d, r) * BM.ally; a.hp -= dm; a.flashT = 0.15; if (g.text) g.text(a, Math.round(dm), '#ffb060'); if (mine && a.bond !== undefined) { a.bond = Math.max(0, a.bond - 8); if (!a.dead && a.hp > 0 && a.n) g.log(a.n + ' was in it. ' + (a.kin === 'beast' || /beast/.test((a.def && a.def.tags) || '') ? 'It will remember that.' : 'That will be remembered.'), '#ffb060'); } if (K.burn && a.st) a.st.burn = { t: K.burn, v: 1 + dm * 0.1 }; if (a.hp <= 0) g.allyDown(a); });
    /* furniture, nests and doors */
    if (!K.flash) { var br = r * BM.breakR; F.props.forEach(function (pr) { if (!pr.breakable || pr.broken || Math.hypot(pr.x - x, pr.y - y) > br) return; var lair = (F.lairs || []).some(function (L) { return L.prop === pr; }), tough = D.MEND && D.MEND.tough ? (D.MEND.tough[pr.id] || D.MEND.tough.def || 1) : 1;
        if (lair && !K.breach && !demo) { pr.dents = (pr.dents || 0) + 2; if (pr.dents < tough) return; } breakProp(pr); });
      if (K.breach || demo >= 2) breach(x, y, r * 0.75, base); }
    heat(x, y, r, K.burn ? BM.heat : BM.heatBlast, o.from);
    if (mine && g.run) { g.run.bombsUsed = (g.run.bombsUsed || 0) + 1; g.run.bombHits = (g.run.bombHits || 0) + hitN; g.run.bombKills = (g.run.bombKills || 0) + killN; }
    return { hit: hitN, kills: killN }; };
  /* fire or a burst reaching powder that is lying about: on the floor, in furniture, on somebody */
  function heat(x, y, r, chance, from) { var F = g.F, i, n = 0; if (!F) return 0; var Bs = F.bombs = F.bombs || [];
    for (i = F.items.length - 1; i >= 0; i--) { var o = F.items[i], K = o.it && specOf(o.it); if (!K || Math.hypot(o.x - x, o.y - y) > r || g.rng() >= chance) continue; F.items.splice(i, 1); Bs.push({ k: K.id, x: o.x, y: o.y, st: 'lit', fuse: BM.chain + n * 0.12, by: 'world', buc: 0, mult: 1 + 0.5 * ((o.it.q || 1) - 1) }); n++; }
    F.props.forEach(function (pr) { if (pr === from || pr.broken && !pr.stash || Math.hypot(pr.x - x, pr.y - y) > r) return; var inside = pr.stash ? bombsIn(pr.stash) : [], hid = !pr.stash && !pr.bombSeen ? g.bombIn(pr) : null; if (!inside.length && !hid) return; if (g.rng() >= chance) return;
      var kind = inside.length ? specOf(inside[0]).id : hid.k, q = inside.length ? inside.reduce(function (s, it) { return s + (it.q || 1); }, 0) : hid.q; if (inside.length) pr.stash = pr.stash.filter(function (it) { return !specOf(it); }); pr.bombSeen = 1; pr.bombGone = 1;
      Bs.push({ k: kind, x: pr.x, y: pr.y, st: 'lit', fuse: BM.chain + n * 0.12, by: 'world', buc: 0, mult: 1 + 0.5 * (q - 1), from: pr }); n++; if (F.sees && F.sees(pr.x, pr.y)) g.log('Something in the ' + (FURN[pr.id] || 'furniture') + ' has caught.', '#ff9060'); });
    Bs.forEach(function (b) { if (b.st === 'lit' && b.fuse > 0.2 && Math.hypot(b.x - x, b.y - y) <= r) b.fuse = 0.2; else if ((b.st === 'armed' || b.st === 'arming') && Math.hypot(b.x - x, b.y - y) <= r * 0.8) { b.st = 'lit'; b.fuse = 0.2; } });
    return n; }
  g.bombHeat = heat;
  var ba0 = g.burstAt; g.burstAt = function (x, y, r, dmg, dt) { var out = ba0.apply(g, arguments); try { if (dt === 'fire') heat(x, y, r, BM.heat); } catch (e) { err(e); } return out; };

  // ------------------------------------------------------------------ throwing
  g.bombRange = function (it) { var K = specOf(it); if (!K) return 0; return Math.max(2, Math.min(BM.range[2], BM.range[0] + g.attr('str') * BM.range[1]) - (K.heavy || 0) + tal('steadyhand')); };
  /* where it would come down: no further than the arm, and short of the first wall */
  g.bombLand = function (it, tx, ty) { var p = g.p, F = g.F, K = specOf(it), R = g.bombRange(it), a = Math.atan2(ty - p.y, tx - p.x), d = Math.max(1, Math.min(R, Math.hypot(tx - p.x, ty - p.y))), s; if (!K) return null;
    for (s = 0.3; s <= d; s += 0.15) { var wx = p.x + cos(a) * s, wy = p.y + sin(a) * s; if (F.shutTo(p.x + cos(a) * (s - 0.15), p.y + sin(a) * (s - 0.15), wx, wy)) { d = Math.max(0.3, s - 0.4); break; } } return { x: p.x + cos(a) * d, y: p.y + sin(a) * d, d: d, ang: a }; };
  g.throwBomb = function (it, tx, ty) { var p = g.p, F = g.F, K = specOf(it); if (!K || !p || p.act || g.run.over || (p.st && (p.st.sleep || p.st.stun || p.st.held))) return false; if (p.inv.indexOf(it) < 0) return false;
    var set = isSet(K), L = set ? { x: p.x, y: p.y, d: 0, ang: p.ang } : g.bombLand(it, tx === undefined ? p.x + cos(p.ang) * 4 : tx, ty === undefined ? p.y + sin(p.ang) * 4 : ty); if (!L) return false; p.ang = L.ang; p.path = null;
    return g.act('attack', set ? 0.9 : 0.45, function () { if (p.inv.indexOf(it) < 0) return; var buc = it.buc || 0, th = tal('thrifty'), spare = th && g.rng() < [0, 0.1, 0.2, 0.3][th], Bs = F.bombs = F.bombs || [];
      if (spare) g.log('There were two in the wrapping. One is still in your pack.', '#a0e0a0'); else g.take(it);
      var cf = [1, 0.75, 0.5, 0.25][tal('cookfuse')];
      if (set) { Bs.push({ k: K.id, x: p.x, y: p.y, st: K.land === 'mine' ? 'arming' : 'lit', fuse: K.land === 'mine' ? K.arm : K.fuse * cf, by: 'hero', buc: buc, full: K.fuse * cf }); fx('thud'); g.log(K.land === 'mine' ? 'You set the ' + K.n + ' down and press the lid until it clicks.' : 'You set the ' + K.n + ' down and put fire to the fuse.', '#ffd060'); if (K.land !== 'mine') fx('hiss'); }
      else { Bs.push({ k: K.id, x: p.x, y: p.y, x0: p.x + cos(L.ang) * 0.4, y0: p.y + sin(L.ang) * 0.4, x1: L.x, y1: L.y, t: 0, T: Math.max(0.15, L.d / BM.speed), st: 'air', fuse: (K.fuse || 0) * cf, full: (K.fuse || 0) * cf, by: 'hero', buc: buc }); fx('whoosh'); if (K.land === 'fuse') fx('hiss'); }
      g.run.bombT = g.run.time; }); };

  // ------------------------------------------------------------------ the fuse burns only while the world moves
  function boom(b) { var F = g.F, K = KN[b.k], i = F.bombs.indexOf(b); if (i >= 0) F.bombs.splice(i, 1); if (!K) return;
    if (b.buc < 0 && g.rng() < BM.dud) { g.burst(b.x, b.y, '#8a8480', 6); fx('hiss'); if (!F.sees || F.sees(b.x, b.y)) g.log('The ' + K.n + ' spits, smokes, and does nothing. A bad one.', '#a8a0b0'); return; }
    g.explode(b.x, b.y, K, { by: b.by, buc: b.buc, mult: b.mult, from: b.from }); }
  function spark(b, z) { if (g.parts && g.parts.length < 400) g.parts.push({ x: b.x, y: b.y, z: (z || 0) + 0.12, vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2, vz: 0.8 + Math.random() * 1.2, t: 0.25 + Math.random() * 0.2, c: Math.random() < 0.5 ? '#ffd070' : '#ff9030' }); }
  function tick(dt) { var F = g.F, p = g.p, Bs = F && F.bombs, i; if (!F || !p) return;
    if (Bs && Bs.length) for (i = Bs.length - 1; i >= 0; i--) { var b = Bs[i], K = KN[b.k]; if (!K) { Bs.splice(i, 1); continue; }
      if (b.st === 'air') { b.t += dt; var u = Math.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0) * u; b.y = b.y0 + (b.y1 - b.y0) * u; b.z = 4 * (0.5 + b.T * 1.1) * u * (1 - u); if (K.land === 'fuse') { b.fuse -= dt * 0.35; b.sp = (b.sp || 0) + dt; if (b.sp > 0.06) { b.sp = 0; spark(b, b.z); } }
        if (u >= 1) { b.z = 0; if (K.land === 'impact' || b.fuse <= 0) boom(b); else { b.st = 'lit'; fx('thud'); } } continue; }
      if (b.st === 'lit') { b.fuse -= dt; b.sp = (b.sp || 0) + dt; if (b.sp > 0.07) { b.sp = 0; spark(b, 0.1); } b.hs = (b.hs || 0) + dt; if (b.hs > 0.6) { b.hs = 0; if (!F.sees || F.sees(b.x, b.y)) fx('hiss'); } if (b.fuse <= 0) boom(b); continue; }
      if (b.st === 'arming') { b.fuse -= dt; if (b.fuse <= 0) { b.st = 'armed'; fx('metal'); } continue; }
      if (b.st === 'armed') { var trg = Math.hypot(p.x - b.x, p.y - b.y) < K.trig && b.left; if (!b.left && Math.hypot(p.x - b.x, p.y - b.y) > K.trig + 0.3) b.left = 1;
        if (!trg) trg = g.foes.some(function (e) { return !e.dead && !/fly|phantom/.test(e.def.tags || '') && Math.hypot(e.x - b.x, e.y - b.y) < K.trig + (e.def.big ? 0.3 : 0); }) || g.allies.some(function (a) { return !a.dead && a !== p.mount && Math.hypot(a.x - b.x, a.y - b.y) < K.trig; });
        if (trg) { fx('trap'); boom(b); } } }
    /* burning, with powder about you */
    g.cookAcc = (g.cookAcc || 0) + dt; if (g.cookAcc < 1) return; g.cookAcc -= 1;
    if (p.st && p.st.burn && !p.st.burn.cautery && !g.run.over) { var mine = bombsIn(p.inv);   /* v0.46: not when the burning is a wound he is searing shut himself: that is a hot iron on an arm, not a man on fire */ if (mine.length) { var oc = [1, 0.6, 0.3, 0][tal('oilcloth')]; if (!p.cookSaid) { p.cookSaid = 1; if (oc > 0) g.log('You are burning, and there is powder in your pack.', '#ff5030'); }
        if (oc > 0 && g.rng() < BM.cook * oc) { var it = mine[fl(g.rng() * mine.length)], Kp = specOf(it); g.take(it); g.log('The fire finds the ' + Kp.n + ' in your pack.', '#ff3020'); g.explode(p.x, p.y, Kp, { by: 'world', buc: it.buc, self: 1, quiet: 1, cause: 'Blown up by the powder in his own pack' }); } } } else if (p.cookSaid) p.cookSaid = 0;
    g.foes.slice().forEach(function (e) { if (e.dead || !e.bombK) return; var hot = e.st && e.st.burn; if (!hot && !e.cookNow) return;
      if (e.cookNow || g.rng() < BM.carrierCook) { e.cookNow = 0; var Ke = KN[e.bombK]; e.bombK = null; if (!Ke) return; if (!F.sees || F.sees(e.x, e.y)) g.log('The fire reaches what the ' + e.def.n + ' was carrying.', '#ffd060'); g.explode(e.x, e.y, Ke, { by: 'world', buc: 0 }); } }); }
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); try { if (dt > 0 && g.p && g.run && !g.run.over) tick(dt); } catch (e) { err(e); } return r; };
  /* the lit bomb he is standing too close to */
  g.bombNear = function (pad) { var F = g.F, p = g.p, best = null, bd = 1e9; if (!F || !F.bombs) return null; F.bombs.forEach(function (b) { var K = KN[b.k]; if (!K || b.st === 'armed' || b.st === 'arming') return; var tx = b.st === 'air' ? b.x1 : b.x, ty = b.st === 'air' ? b.y1 : b.y, d = Math.hypot(p.x - tx, p.y - ty); if (d < K.r + (pad === undefined ? 0.6 : pad) && d < bd) { bd = d; best = { x: tx, y: ty, r: K.r, d: d, b: b }; } }); return best; };

  // ------------------------------------------------------------------ who carries one, and what a body leaves
  function pickKind(tier, u) { var list = IDS.filter(function (k) { return KN[k].min <= tier; }), tot = 0, i; list.forEach(function (k) { tot += KN[k].wt; }); var x = u * tot; for (i = 0; i < list.length; i++) { x -= KN[list[i]].wt; if (x <= 0) return list[i]; } return list[0]; }
  g.bombKindFor = pickKind;
  var sp0 = g.spawnFoe; g.spawnFoe = function (id, x, y, o) { var e = sp0.apply(g, arguments);
    try { if (e && !e.dead && !e.tame && !e.def.boss && !e.brother && g.F && g.run && !(o && (o.plain || o.noBomb)) && g.F.id !== g.run.startFid) { var tags = e.def.tags || '', c = 0, i; for (i = 0; i < BM.carry.length; i++) if (BM.carry[i][0].test(tags)) { c = BM.carry[i][1]; break; }
        if (c) { var h = COY.hash2(fl(x * 7), fl(y * 7), COY.hashStr(g.run.seed + ':carry:' + g.F.id + ':' + id)); if (h < c) e.bombK = pickKind(g.F.tier || 0, h / c); } } } catch (er) { err(er); } return e; };
  var kill0 = g.kill; g.kill = function (e) { var k = e && e.bombK, burning = e && e.st && e.st.burn, r = kill0.apply(g, arguments);
    try { if (k && e.dead && !e.tame) { e.bombK = null; if (burning && g.rng() < 0.5) { (g.F.bombs = g.F.bombs || []).push({ k: k, x: e.x, y: e.y, st: 'lit', fuse: 0.5, by: 'world', buc: 0 }); } else g.dropAt(make(k, 1), e.x, e.y); } } catch (er) { err(er); } return r; };

  // ------------------------------------------------------------------ in the furniture
  function zoneMul(F) { var a = String(F.area || F.id || '').split('#')[0].replace(/^.*@/, ''), i; for (i = 0; i < BM.zone.length; i++) if (BM.zone[i][0].test(a)) return BM.zone[i][1]; return 1; }
  g.bombIn = function (pr, more) { var F = g.F; if (!pr || !F || !g.run || pr.bombGone || pr.chapter || pr.comp || F.id === g.run.startFid) return null; var c = BM.furn[pr.id]; if (!c) return null; c *= zoneMul(F) * (more || 1);
    var h = COY.hash2(fl(pr.x * 3) + 11, fl(pr.y * 3) + 5, COY.hashStr(g.run.seed + ':powder:' + F.id)); if (h >= c) return null; var u = h / c, kind = pickKind(F.tier || 0, u), st = KN[kind].stack; return { k: kind, q: st[0] + fl(((u * 7.919) % 1) * (st[1] - st[0] + 0.999)) }; };
  var so0 = g.stashOf; if (so0) g.stashOf = function (pr) { var first = pr && !pr.bombSeen && !pr.comp, st = so0.apply(g, arguments);
    try { if (first && st && g.F && g.run) { pr.bombSeen = 1; var b = g.bombIn(pr, 1 + 0.2 * tal('powdernose')); if (b && st.length < ((D.THINGS && D.THINGS.cap) || 12)) st.push(make(b.k, b.q)); } } catch (e) { err(e); } return st; };

  // ------------------------------------------------------------------ in the hand
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.bomb) return d.d; return ci0 ? ci0.apply(g, arguments) : null; };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { var K = specOf(it); return K ? (isSet(K) ? 'Set down' : 'Throw') : vb0.apply(g, arguments); };
  var use0 = g.useItem; g.useItem = function (it) { var K = specOf(it); if (!K) return use0.apply(g, arguments); if (isSet(K)) return g.throwBomb(it); if (g.lobAt) { var t = g.lobAt; g.lobAt = null; return g.throwBomb(it, t.x, t.y); } return g.lobAim(it); };
  var th0 = g.throwItem; if (th0) g.throwItem = function (it) { var K = specOf(it); if (!K) return th0.apply(g, arguments); return isSet(K) ? g.throwBomb(it) : g.lobAim(it); };
  var iu0 = g.invUse; if (iu0) g.invUse = function (it) { var K = specOf(it); if (K && !isSet(K) && !g.p.act) { g.invSel = null; return g.lobAim(it); } return iu0.apply(g, arguments); };

  // ------------------------------------------------------------------ choosing the place
  var UI = COY.ui, G = COY.gfx;
  g.lobAim = function (it) { var p = g.p, K = specOf(it); if (!K || !p || p.act || g.run.over || (p.st && (p.st.sleep || p.st.stun))) return false; g.lob = { it: it, x: p.x + cos(p.ang) * 4, y: p.y + sin(p.ang) * 4, mx: -99, my: -99, armed: false }; g.overlay = 'lob'; return true; };
  g.lobCancel = function () { if (g.overlay === 'lob') g.overlay = null; g.lob = null; };
  g.lobThrow = function () { var a = g.lob, p = g.p; if (!a) return false; g.lob = null; if (g.overlay === 'lob') g.overlay = null; if (p.inv.indexOf(a.it) < 0) return false; p.path = null; p.tgt = null; return g.throwBomb(a.it, a.x, a.y) !== false; };
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed, a = g.lob, p = g.p; if (g.overlay !== 'lob' || !a) { if (a && g.overlay !== 'lob') g.lob = null; return kt0.apply(g, arguments); }
    if (P.escape) { g.lobCancel(); COY.pressed = {}; return; }
    if (P.enter || P[' '] || P.e || P.f || P.z) { COY.pressed = {}; g.lobThrow(); return; }
    var ang = Math.atan2(a.y - p.y, a.x - p.x), d = Math.hypot(a.x - p.x, a.y - p.y), big = COY.keys && COY.keys.shift, ch = false; if (P.arrowleft || P.a) { ang -= big ? 0.3 : 0.1; ch = true; } if (P.arrowright || P.d) { ang += big ? 0.3 : 0.1; ch = true; } if (P.arrowup || P.w) { d += big ? 1 : 0.4; ch = true; } if (P.arrowdown || P.s) { d -= big ? 1 : 0.4; ch = true; }
    if (ch) { d = Math.max(1, Math.min(g.bombRange(a.it), d)); a.x = p.x + cos(ang) * d; a.y = p.y + sin(ang) * d; a.keyed = 1; } COY.pressed = {}; };
  g.drawLob = function (ctx) { var a = g.lob, p = g.p; if (!a || !p) return; var K = specOf(a.it); if (!K) { g.lobCancel(); return; } var inWorld = UI.my > 24 && UI.my < (g.HUD_Y || COY.H), z = g.zoom || 1, i;
    if (!a.armed) { if (!UI.down && !UI.clicked) a.armed = true; } if (Math.abs(UI.mx - a.mx) + Math.abs(UI.my - a.my) > 3) { a.mx = UI.mx; a.my = UI.my; a.keyed = 0; a.moved = 1; }
    if (a.moved && !a.keyed && inWorld) { var w = g.s2w(UI.mx, UI.my); a.x = w.x; a.y = w.y; }
    var L = g.bombLand(a.it, a.x, a.y);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 24, COY.W, (g.HUD_Y || COY.H) - 24); ctx.clip(); ctx.lineCap = 'round';
    /* the throw, as a line of dots rising and falling */
    var s0 = g.w2s(p.x, p.y), s1 = g.w2s(L.x, L.y), h = (0.5 + L.d / BM.speed * 1.1) * 39 * z; ctx.fillStyle = '#f0e8d0'; for (i = 1; i < 14; i++) { var u = i / 14; ctx.globalAlpha = 0.25 + 0.6 * u; ctx.beginPath(); ctx.arc(s0[0] + (s1[0] - s0[0]) * u, s0[1] - 30 * z * (1 - u) + (s1[1] - s0[1]) * u - 4 * h * u * (1 - u), 1.6, 0, PI2); ctx.fill(); }
    /* where it comes down: a mark on the floor, and nothing about how far it reaches (v0.45: you learn that by using them) */
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff0d0'; ctx.beginPath(); ctx.arc(s1[0], s1[1], 2.2, 0, PI2); ctx.fill();   /* v0.59: the last dot of the line, a little bigger. The ring round it is gone */
    ctx.restore();
    var nm = g.itemName(a.it, true), txt = 'Throw the ' + nm + ':  mouse or arrows to place,  click or Enter to throw,  Esc to put it away', tw, bx, by = (g.HUD_Y || COY.H) - 24;
    ctx.font = G.font(10); tw = Math.min(COY.W - 40, ctx.measureText(txt).width + 20); bx = Math.round(COY.W / 2 - tw / 2); ctx.fillStyle = 'rgba(10,8,12,0.86)'; ctx.fillRect(bx, by, tw, 18); ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 17);
    G.text(ctx, txt, COY.W / 2, by + 4, { size: 10, align: 'center', color: '#e8e0c8' });
    if (a.armed && inWorld) { if (UI.clicked) { UI.clicked = false; g.lobThrow(); } else if (UI.rclicked) { UI.rclicked = false; g.lobCancel(); } } };
  /* bombs in the air and on the floor, drawn over the world and under every window */
  g.drawBombs = function (ctx) { var F = g.F, Bs = F && F.bombs, z = g.zoom || 1; if (!Bs || !Bs.length) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 24, COY.W, (g.HUD_Y || COY.H) - 24); ctx.clip();
    Bs.forEach(function (b) { if (F.sees && !F.sees(b.x, b.y) && b.st !== 'air') return; var s = g.w2s(b.x, b.y), c = null; try { c = COY.floorSprite && COY.floorSprite({ k: 'bomb_' + b.k, q: 1 }, g.run); } catch (e) { c = null; } var zz = (b.z || 0) * 39 * z, fz = 0.8 * ((c && c.fs) || 1) * z;
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(s[0], s[1], 7 * z * (1 - Math.min(0.6, (b.z || 0) * 0.25)), 3.5 * z * (1 - Math.min(0.6, (b.z || 0) * 0.25)), 0, 0, PI2); ctx.fill(); ctx.globalAlpha = 1;
      if (c) ctx.drawImage(c, Math.round(s[0] - c.ax * fz), Math.round(s[1] - zz - c.ay * fz), c.width * fz, c.height * fz); else { ctx.fillStyle = '#2a2628'; ctx.beginPath(); ctx.arc(s[0], s[1] - zz - 4 * z, 4 * z, 0, PI2); ctx.fill(); }
      if (b.st === 'lit' || (b.st === 'air' && KN[b.k].land === 'fuse')) { var t = Date.now() / 60, gl = 3 + (Math.sin(t + b.x * 9) + 1) * 1.5; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,180,70,0.8)'; ctx.beginPath(); ctx.arc(s[0] + 3 * z, s[1] - zz - 12 * z, gl * z * 0.6, 0, PI2); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
        /* v0.59: no dial round a lit fuse. The spark is the clock: it spits faster and brighter as the fuse shortens */
        if (b.st === 'lit' && b.full > 0) { var fr = Math.max(0, Math.min(1, b.fuse / b.full)), sp2 = Math.sin(Date.now() / (30 + 90 * fr) + b.y * 7) > 0 ? 1 : 0.35; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,150,' + (0.55 * sp2 * (1.2 - fr)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(s[0] + 3 * z, s[1] - zz - 12 * z, (2.5 + 3 * (1 - fr)) * z, 0, PI2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } } });
    ctx.restore(); };
  var dr0 = g.draw; g.draw = function (ctx) { var r = dr0.apply(g, arguments); try { if (g.p && g.run && (!g.overlay || g.overlay === 'lob')) g.drawBombs(ctx); if (g.lob && g.overlay === 'lob') g.drawLob(ctx); else if (g.lob) g.lob = null; } catch (e) { err(e); g.lob = null; if (g.overlay === 'lob') g.overlay = null; } return r; };

  /* what the cursor is on */
  var hv0 = g.hoverInfo; if (hv0) g.hoverInfo = function () { var out = hv0.apply(g, arguments); try { var F = g.F, Bs = F && F.bombs; if (!Bs || !Bs.length || g.overlay || g.dialog || g.shop || (out && out.col === '#ff9070')) return out; var UIx = COY.ui, w = g.s2w(UIx.mx, UIx.my), i; if (UIx.my < 24 || UIx.my > (g.HUD_Y || 9999)) return out;
      for (i = 0; i < Bs.length; i++) { var b = Bs[i], K = KN[b.k]; if (!K || b.st === 'air' || Math.hypot(b.x - w.x, b.y - w.y) > 0.7 || (F.sees && !F.sees(b.x, b.y))) continue; return b.st === 'lit' ? { name: 'A lit ' + K.n, hint: 'about to burst', col: '#ff9070' } : { name: 'A ' + K.n + ', set', hint: b.st === 'armed' ? 'armed: the next foot on it' : 'not yet armed', col: '#ffb090' }; } } catch (e) { err(e); } return out; };

  // ------------------------------------------------------------------ autoplay: is this pack worth one, and is anyone of mine in the way
  /* Where each of them will be when it comes down: the ones that have seen him are walking at him, and stop when they reach him. He throws at where
     the band will be, not where it is; at a band that has not seen him, he throws at where it stands. */
  g.bombAuto = function (list) { var p = g.p, F = g.F, AU = BM.auto, now = g.run.time; if (!p || p.act || !list || list.length < 2 || now - (g.run.bombT === undefined ? -9 : g.run.bombT) < AU.every) return false;
    var its = bombsIn(p.inv).filter(function (it) { var K = specOf(it); return !isSet(K) && !(it.bknown && it.buc < 0); }); if (!its.length) return false;
    var hurt = p.hp < p.d.maxHp * AU.two, best = null, tier = F.tier || 0, actT = 0.45 * (p.manacled ? 1.35 : 1) * (p.st.haste ? 0.7 : 1) * (p.st.slow ? 1.4 : 1);
    var friends = g.allies.filter(function (a) { return !a.dead; }), calm = g.foes.filter(function (e) { return !e.dead && !e.tame && !g.hostile(e); }).concat((g.npcs || []).filter(function (n) { return !n.dead; }));
    var seen = list.filter(function (e) { return !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < BM.range[2] + 3 && F.los(p.x, p.y, e.x, e.y); }); if (seen.length < 2) return false;
    function at(e, tau) { var d = Math.hypot(e.x - p.x, e.y - p.y), stop = (e.def.reach || 1.15) * 0.8, shooter = e.def.ai === 'ranged' || e.def.ai === 'caster'; if (e.aware < 2 || e.st.sleep || e.st.stun || e.st.held || shooter || d <= stop) return { x: e.x, y: e.y };
      var go = Math.min(d - stop, (e.def.spd || 2) * (e.st.slow ? 0.5 : 1) * (e.st.haste ? 1.4 : 1) * Math.max(0, tau - (e.beat > 0 ? e.beat : 0)))   /* v0.58: less the breath it has yet to take */, k = (d - go) / d; return { x: p.x + (e.x - p.x) * k, y: p.y + (e.y - p.y) * k }; }
    its.forEach(function (it) { var K = specOf(it), R = g.bombRange(it), need = K.r + AU.safe + (K.land === 'fuse' ? 0.5 : 0), d0, pass;
      for (pass = 0; pass < 2; pass++) { d0 = pass ? 5 : 3.5; var tau = actT + d0 / BM.speed + (K.land === 'fuse' ? K.fuse * [1, 0.75, 0.5, 0.25][tal('cookfuse')] : 0), pos = seen.map(function (e) { return at(e, tau); }), cands = pos.slice(), cx = 0, cy = 0; pos.forEach(function (q) { cx += q.x; cy += q.y; }); cands.push({ x: cx / pos.length, y: cy / pos.length });
        cands.forEach(function (c) { var d = Math.hypot(c.x - p.x, c.y - p.y); if (d > R || d < need || !F.los(p.x, p.y, c.x, c.y)) return; var L = g.bombLand(it, c.x, c.y); if (!L || Math.hypot(L.x - c.x, L.y - c.y) > 0.4) return;
          if (friends.some(function (a) { return Math.hypot(a.x - c.x, a.y - c.y) < K.r + (a.order === 'stay' || a.order === 'heel' ? 0.8 : 3.6); }) ||   /* a companion who will have run in among them by the time it lands */ calm.some(function (q) { return Math.hypot(q.x - c.x, q.y - c.y) < K.r + 0.5; })) return;
          var n = 0, worth = 0, avg = K.dmg ? (K.dmg[0] + K.dmg[1]) / 2 * (1 + tier * BM.tier) : 0; pos.forEach(function (q, i) { var e = seen[i], de = Math.hypot(q.x - c.x, q.y - c.y); if (de > K.r * 0.9) return; n++; worth += K.dmg ? Math.min(1, e.hp / Math.max(1, avg * fall(de, K.r))) + (e.elite || e.def.boss ? 0.5 : 0) : 0.6; });
          if (n < 2 || (n < AU.n && !hurt && seen.length < AU.n)) return;   /* three in it; or two, when he is hurt or there are more of them about than that */ var score = worth + n * 0.3 - K.cost * 0.004 - Math.abs(d - d0) * 0.05; if (!best || score > best.score) best = { it: it, x: c.x, y: c.y, score: score, n: n }; }); } });
    if (!best) return false; var ok = g.throwBomb(best.it, best.x, best.y); if (ok !== false) g.bombAutoN = (g.bombAutoN || 0) + 1; return ok !== false; };

  // ------------------------------------------------------------------ the talents: a fifth bough
  var BR = D.TALENT_BRANCHES, bi = BR ? BR.length : -1;
  if (BR && D.TALENTS && !D.TALENT.sapper) { BR.push(['powder', 'THE POWDER', '#d08a50']);
    var T = function (id, n, tier, col, icon, d) { var t = { id: id, n: n, br: bi, tier: tier, col: col, icon: icon, know: null, crime: null, never: null, d: d }; D.TALENTS.push(t); D.TALENT[id] = t; };
    T('steadyhand', 'Steady Hand', 0, 0, 'bomb_copper', ['You throw an explosive one pace further, and your own blasts do a fifth less to you.', 'Two paces; two fifths less.', 'Three paces; three fifths less.']);
    T('cookfuse', 'Cooked Fuse', 1, 0, 'bomb_stick', ['You hold a lit fuse before you throw: it has a quarter less to burn when it lands.', 'Half as long to burn.', 'A quarter as long.']);
    T('oilcloth', 'Oilcloth', 2, 0, 'bomb_flash', ['The powder in your pack is wrapped: when you burn it goes off two fifths less often.', 'Seven tenths less often.', 'It never goes off in your pack.']);
    T('sapper', 'Sapper', 0, 1, 'bomb_bronze', ['Your explosives do 12% more.', '24% more.', '36% more.']);
    T('nailsglass', 'Nails and Glass', 1, 1, 'bomb_nailpot', ['A quarter of what your blasts catch is left with an open wound.', 'Half.', 'Three quarters.']);
    T('demolition', 'Demolition', 2, 1, 'bomb_iron', ['Your blasts break nests outright and do 30% more to made things.', '60% more to made things; your blasts open doors.', 'Twice the harm to made things.']);
    T('powdernose', 'Powder Nose', 0, 2, 'bomb_squib', ['Furniture you open has an explosive in it a fifth more often.', 'Two fifths more often.', 'Three fifths more often.']);
    T('thrifty', 'Thrifty Powder', 1, 2, 'bomb_charge', ['One explosive in ten that you use turns out to have been two.', 'One in five.', 'Three in ten.']); }

  // ------------------------------------------------------------------ kept across a save
  (COY.saveHooks = COY.saveHooks || {}).bombs = { get: function () { return 1; }, set: function () { try { know(); g.lob = null; } catch (e) { err(e); } } };
})(typeof window !== 'undefined' ? window : globalThis);
