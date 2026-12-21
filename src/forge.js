/* CRIMES OF YORE: v0.26. The forge: every weapon of the armoury as a small model, from a short spec. The same model is the one in the
   hand, the one lying on the floor and the one seen close in a rack or a chest. A spec says what kind of thing it is (a blade on a hilt,
   a head on a haft, a bow, a crossbow, a lash) and its measures; the forge does the rest with the same primitives as everything else.

   Measures are metres along the weapon from the hand: k is how far up, s how far out to the edge side, u how far off the flat. */
(function (root) {
  'use strict';
  var COY = root.COY, R3 = COY.r3, D = COY.data; if (!R3 || !R3.weapon2 || !R3._m) return;
  var m = R3._m, add = m.add, norm = m.norm, cross = m.cross, set = m.set, mul = m.mul, tint = m.tint, M = R3.M, N2 = COY.noise2, mix = COY.raster.mix, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
  var STEEL = [160, 166, 182], IRON = [78, 80, 90], BLACK = [26, 22, 26], GOLD = [218, 172, 62], BRASS = [196, 150, 70], BRONZE = [170, 116, 60], WOOD = [104, 72, 42], DWOOD = [62, 42, 28], PALE = [170, 132, 84], LEATHER = [70, 46, 32], RED = [128, 22, 26], BONE = [226, 218, 190], HORN = [58, 44, 36];
  var FG = COY.armsArt = { FAM: {}, SPEC: {} };

  // ------------------------------------------------------------------ the specs
  /* sword: L blade, w half width, curve, tip taper, single (one edge), wavy/waves, flare (widens toward the point), hook, fuller, hamon,
     guard cross|bar|curl|tsuba|basket|swept|shell|d|cup|disc|kris|none, gw guard half width, grip, pommel ball|disc|wheel|cap|lobes|pear|scent|kashira|cat,
     fit metal of the hilt, wrap grip cord|ito|wire|bone|wood */
  function S(id, fam, o) { o.kind = o.kind || 'sword'; FG.SPEC[id] = o; FG.FAM[id] = fam; }
  S('bootknife', 'dagger', { L: 0.14, w: 0.016, tip: 2, single: 1, guard: 'bar', gw: 0.02, grip: 0.09, pommel: 'cap', wrap: 'wood' });
  S('bcleaver', 'dagger', { kind: 'cleaver', L: 0.24, w: 0.06, grip: 0.12 });
  S('sickle', 'dagger', { kind: 'sickle', R: 0.13, grip: 0.12 });
  S('kukri', 'dagger', { L: 0.32, w: 0.026, curve: -0.08, flare: 0.7, tip: 2.2, single: 1, guard: 'bar', gw: 0.022, grip: 0.11, pommel: 'cap', wrap: 'wood' });
  S('sai', 'dagger', { kind: 'sai', L: 0.46 });
  S('tanto', 'dagger', { L: 0.27, w: 0.016, curve: 0.01, tip: 6, single: 1, hamon: 1, guard: 'tsuba', gw: 0.034, grip: 0.12, pommel: 'kashira', wrap: 'ito' });
  S('kris', 'dagger', { L: 0.34, w: 0.022, wavy: 0.012, waves: 7, tip: 1.6, guard: 'kris', gw: 0.05, grip: 0.1, pommel: 'cap', wrap: 'wood', fit: GOLD, dark: 1 });
  S('stiletto', 'dagger', { L: 0.26, w: 0.008, tip: 1, guard: 'cross', gw: 0.05, grip: 0.1, pommel: 'ball' });
  S('rondel', 'dagger', { L: 0.3, w: 0.011, tip: 1.2, guard: 'disc', gw: 0.034, grip: 0.1, pommel: 'disc' });
  S('armingsword', 'sword', { L: 0.74, w: 0.034, tip: 3, fuller: 1, guard: 'cross', gw: 0.1, grip: 0.11, pommel: 'wheel' });
  S('cutlass', 'sword', { L: 0.62, w: 0.04, curve: 0.06, tip: 2.5, single: 1, guard: 'cup', gw: 0.05, grip: 0.1, pommel: 'cap' });
  S('falchion', 'sword', { L: 0.62, w: 0.036, flare: 0.55, curve: 0.04, tip: 2, single: 1, guard: 'cross', gw: 0.08, grip: 0.1, pommel: 'disc' });
  S('messer', 'sword', { L: 0.66, w: 0.033, curve: 0.05, tip: 2.5, single: 1, guard: 'cross', gw: 0.07, grip: 0.12, pommel: 'cap', wrap: 'wood' });
  S('gladius', 'sword', { L: 0.55, w: 0.035, tip: 4.5, waist: 0.12, guard: 'bar', gw: 0.05, grip: 0.09, pommel: 'ball', wrap: 'bone', fit: BRONZE });
  S('spadroon', 'sword', { L: 0.78, w: 0.021, tip: 2.5, single: 1, guard: 'shell', gw: 0.04, grip: 0.09, pommel: 'ball', fit: BRASS });
  S('scimitar', 'sword', { L: 0.76, w: 0.038, curve: 0.16, tip: 2.2, single: 1, guard: 'curl', gw: 0.07, grip: 0.1, pommel: 'cap', fit: BRASS });
  S('backsword', 'sword', { L: 0.8, w: 0.032, tip: 3, single: 1, guard: 'd', gw: 0.06, grip: 0.1, pommel: 'ball' });
  S('vikingsword', 'sword', { L: 0.78, w: 0.038, tip: 3.2, fuller: 1, guard: 'bar', gw: 0.06, grip: 0.09, pommel: 'lobes', fit: BRONZE });
  S('spatha', 'sword', { L: 0.82, w: 0.033, tip: 3.5, fuller: 1, guard: 'bar', gw: 0.05, grip: 0.09, pommel: 'ball', wrap: 'bone', fit: BRONZE });
  S('sabre', 'sword', { L: 0.82, w: 0.03, curve: 0.09, tip: 2.6, single: 1, fuller: 1, guard: 'd', gw: 0.05, grip: 0.1, pommel: 'cap', fit: BRASS });
  S('wakizashi', 'sword', { L: 0.52, w: 0.025, curve: 0.06, tip: 3, single: 1, hamon: 1, guard: 'tsuba', gw: 0.04, grip: 0.15, pommel: 'kashira', wrap: 'ito' });
  S('tulwar', 'sword', { L: 0.74, w: 0.034, curve: 0.13, flare: 0.15, tip: 2.3, single: 1, guard: 'curl', gw: 0.06, grip: 0.09, pommel: 'disc', fit: STEEL, bigPommel: 1 });
  S('rapier', 'sword', { L: 1.02, w: 0.016, tip: 1.6, guard: 'swept', gw: 0.11, grip: 0.1, pommel: 'ball', wrap: 'wire' });
  S('bastardsword', 'sword', { L: 0.9, w: 0.034, tip: 3, fuller: 1, guard: 'cross', gw: 0.12, grip: 0.19, pommel: 'scent' });
  S('broadsword', 'sword', { L: 0.8, w: 0.036, tip: 2.5, fuller: 1, guard: 'basket', gw: 0.05, grip: 0.1, pommel: 'ball' });
  S('khopesh', 'sword', { L: 0.56, w: 0.034, hook: 0.16, tip: 2, single: 1, guard: 'bar', gw: 0.03, grip: 0.1, pommel: 'cap', fit: BRONZE, bronze: 1 });
  S('shamshir', 'sword', { L: 0.82, w: 0.027, curve: 0.22, tip: 2, single: 1, guard: 'curl', gw: 0.07, grip: 0.1, pommel: 'cap', fit: GOLD });
  S('estoc', 'sword', { L: 1.0, w: 0.015, tip: 1.1, guard: 'cross', gw: 0.1, grip: 0.2, pommel: 'wheel', ring: 1 });
  S('schiavona', 'sword', { L: 0.84, w: 0.034, tip: 3, fuller: 1, guard: 'basket', gw: 0.05, grip: 0.1, pommel: 'cat', fit: BRASS });
  S('katana', 'sword', { L: 0.72, w: 0.024, curve: 0.07, tip: 3, single: 1, hamon: 1, guard: 'tsuba', gw: 0.044, grip: 0.26, pommel: 'kashira', wrap: 'ito' });
  S('kilij', 'sword', { L: 0.72, w: 0.029, curve: 0.14, flare: 0.32, tip: 2, single: 1, guard: 'curl', gw: 0.07, grip: 0.1, pommel: 'cap', fit: GOLD });
  S('claymore', 'sword', { L: 1.08, w: 0.04, tip: 3, fuller: 1, guard: 'clay', gw: 0.2, grip: 0.26, pommel: 'wheel', wrap: 'cord' });
  S('flamberge', 'sword', { L: 1.2, w: 0.035, wavy: 0.012, waves: 9, tip: 3, ricasso: 0.14, guard: 'curl', gw: 0.19, grip: 0.3, pommel: 'pear', hooks: 1 });
  S('zweihander', 'sword', { L: 1.25, w: 0.042, tip: 3, ricasso: 0.15, fuller: 1, guard: 'curl', gw: 0.22, grip: 0.32, pommel: 'pear', hooks: 1 });
  /* on a haft: k0..k1 the haft, r its girth, head what is at the top */
  S('cudgel', 'club', { kind: 'club', len: 0.68, r: 0.045, knob: 1 });
  S('spikedclub', 'club', { kind: 'club', len: 0.74, r: 0.058, spikes: 16 });
  S('spikedmace', 'mace', { kind: 'pole', k0: -0.13, k1: 0.5, r: 0.017, metal: 1, head: 'spikeball', at: 0.56, size: 0.065, wrap: 1 });
  S('flangedmace', 'mace', { kind: 'pole', k0: -0.13, k1: 0.5, r: 0.016, metal: 1, head: 'flanges', at: 0.54, size: 0.07, n: 7, wrap: 1 });
  S('flail', 'mace', { kind: 'flail', k0: -0.14, k1: 0.4, r: 0.02, size: 0.06, links: 6 });
  S('morningstar', 'mace', { kind: 'pole', k0: -0.16, k1: 0.66, r: 0.024, head: 'star', at: 0.74, size: 0.085 });
  S('warpick', 'mace', { kind: 'pole', k0: -0.15, k1: 0.66, r: 0.02, head: 'pick', at: 0.6, size: 0.2, wrap: 1 });
  S('becdecorbin', 'pole', { kind: 'pole', k0: -0.6, k1: 1.14, r: 0.02, head: 'bec', at: 1.08, size: 0.23, rondel: 0.55 });
  S('warflail', 'mace', { kind: 'flail', k0: -0.6, k1: 0.95, r: 0.022, size: 0.05, swingle: 0.42 });
  S('maul', 'mace', { kind: 'pole', k0: -0.5, k1: 0.86, r: 0.024, head: 'maul', at: 0.84, size: 0.17 });
  S('lucerne', 'pole', { kind: 'pole', k0: -0.6, k1: 1.16, r: 0.02, head: 'lucerne', at: 1.1, size: 0.22 });
  S('shodstaff', 'staff', { kind: 'staff', k0: -0.78, k1: 0.98, r: 0.021 });
  S('hatchet', 'axe', { kind: 'pole', k0: -0.1, k1: 0.42, r: 0.015, head: 'axe', at: 0.36, size: 0.085 });
  S('beardedaxe', 'axe', { kind: 'pole', k0: -0.15, k1: 0.68, r: 0.02, head: 'beard', at: 0.6, size: 0.17 });
  S('scythe', 'pole', { kind: 'scythe', k0: -0.75, k1: 1.05, r: 0.019 });
  S('halberd', 'pole', { kind: 'pole', k0: -0.62, k1: 1.25, r: 0.02, head: 'halberd', at: 1.12, size: 0.27 });
  S('glaive', 'pole', { kind: 'pole', k0: -0.62, k1: 1.05, r: 0.02, head: 'glaive', at: 1.05, size: 0.56 });
  S('naginata', 'pole', { kind: 'pole', k0: -0.72, k1: 0.95, r: 0.019, head: 'naginata', at: 0.97, size: 0.48, lacquer: 1 });
  S('bardiche', 'pole', { kind: 'pole', k0: -0.52, k1: 1.12, r: 0.021, head: 'bardiche', at: 0.98, size: 0.6 });
  S('daneaxe', 'axe', { kind: 'pole', k0: -0.6, k1: 1.08, r: 0.02, head: 'dane', at: 1.0, size: 0.22 });
  S('pollaxe', 'pole', { kind: 'pole', k0: -0.6, k1: 1.12, r: 0.021, head: 'pollaxe', at: 1.05, size: 0.2, rondel: 0.62 });
  S('javelin', 'spear', { kind: 'pole', k0: -0.62, k1: 0.9, r: 0.012, head: 'leaf', at: 0.9, size: 0.14 });
  S('pilum', 'spear', { kind: 'pole', k0: -0.6, k1: 0.6, r: 0.017, head: 'pilum', at: 0.6, size: 0.58 });
  S('wingedspear', 'spear', { kind: 'pole', k0: -0.6, k1: 1.05, r: 0.018, head: 'winged', at: 1.05, size: 0.32 });
  S('yari', 'spear', { kind: 'pole', k0: -0.72, k1: 1.05, r: 0.018, head: 'yari', at: 1.05, size: 0.34, lacquer: 1 });
  S('trident', 'spear', { kind: 'pole', k0: -0.6, k1: 1.0, r: 0.018, head: 'trident', at: 1.0, size: 0.32 });
  S('partisan', 'spear', { kind: 'pole', k0: -0.6, k1: 1.1, r: 0.02, head: 'partisan', at: 1.1, size: 0.46 });
  S('shortbow', 'bow', { kind: 'bow', L: 0.48, bend: 0.16, wood: PALE });
  S('longbow', 'bow', { kind: 'bow', L: 0.86, bend: 0.12, wood: [196, 156, 100] });
  S('compbow', 'bow', { kind: 'bow', L: 0.54, bend: 0.2, recurve: 1, wood: [130, 92, 60] });
  S('arbalest', 'xbow', { kind: 'xbow', size: 1.25, steel: 1 });
  S('crossbow', 'xbow', { kind: 'xbow', size: 1 });
  S('whip', 'whip', { kind: 'whip', len: 1.5 });
  S('scourge', 'whip', { kind: 'scourge', n: 4 });
  ['dagger', 'gutknife', 'shortsword', 'longsword', 'scimitar', 'greatsword', 'cleaver', 'gladius'].forEach(function (k) { if (!FG.FAM[k]) FG.FAM[k] = /dagger|knife|cleaver/.test(k) ? 'dagger' : 'sword'; });
  ['club', 'mace', 'warhammer', 'shockbaton'].forEach(function (k) { FG.FAM[k] = k === 'club' ? 'club' : 'mace'; }); ['axe', 'greataxe', 'pickaxe'].forEach(function (k) { FG.FAM[k] = 'axe'; }); ['spear', 'trident', 'pilum'].forEach(function (k) { if (!FG.FAM[k]) FG.FAM[k] = 'spear'; }); ['halberd', 'scythe'].forEach(function (k) { FG.FAM[k] = 'pole'; }); FG.FAM.bow = 'bow'; FG.FAM.staff = 'staff'; FG.FAM.skullstaff = 'staff';

  // ------------------------------------------------------------------ the parts
  function frame(b, cam, h, d, RT, flip) { var wide = norm(cross(d, RT || [1, 0, 0])); if (flip) wide = [-wide[0], -wide[1], -wide[2]]; var fl = norm(cross(wide, d)); return { b: b, cam: cam, h: h, d: d, wide: wide, fl: fl, at: function (k, s, u) { return [h[0] + d[0] * k + wide[0] * (s || 0) + fl[0] * (u || 0), h[1] + d[1] * k + wide[1] * (s || 0) + fl[1] * (u || 0), h[2] + d[2] * k + wide[2] * (s || 0) + fl[2] * (u || 0)]; } }; }
  function steel(glow, base) { var c = base || STEEL; return M(glow ? mix(c, glow, 0.55) : c, 0.95, 46, { e: glow ? 0.45 : 0 }); }
  /* a one-edged blade has its edge on the side away from the hand (-s) and its back toward it */
  function bladeT(o) { return function (a, v, q) { var c = cos(a), ac = abs(c); if (o.single && c > 0.55) { mul(q, 0.72); return; } if (ac < 0.22) mul(q, 0.64); else if (ac > 0.82) mul(q, 1.34); if (o.fuller && ac < 0.36 && ac > 0.12 && v < 0.72) mul(q, 0.68); if (o.hamon && c < -0.45 - 0.08 * sin(v * 70)) tint(q, [246, 246, 250], 0.45); if (o.dark) { mul(q, 0.8 + 0.3 * N2(a * 3, v * 40, 5)); } mul(q, 0.86 + 0.18 * v); }; }
  var woodT = function (a, v, q) { mul(q, 0.76 + 0.38 * N2(a * 3, v * 30, 2)); }, wrapT = function (a, v, q) { mul(q, 0.68 + 0.4 * abs(sin(a * 2 + v * 44))); }, itoT = function (a, v, q) { var dd = abs(((a / PI + v * 9) % 1) - 0.5) + abs(((-a / PI + v * 9 + 40) % 1) - 0.5); if (dd < 0.36) { set(q, [228, 222, 206]); } mul(q, 0.8 + 0.25 * sin(a)); };
  function rod(F, k0, k1, r0, r1, mat, tex, s0, s1) { R3.loft(F.b, F.cam, [[F.at(k0, s0 || 0), r0], [F.at((k0 + k1) / 2, ((s0 || 0) + (s1 || 0)) / 2), (r0 + r1) / 2], [F.at(k1, s1 || 0), r1]], mat, tex || null, { seg: 7, sub: 1 }); }
  function lathe(F, prof, mat, tex, o) { /* rings along the weapon: [k, r along the edge, r off the flat] */ R3.loft(F.b, F.cam, prof.map(function (q) { return [F.at(q[0], q[3] || 0), q[1], q[2] === undefined ? q[1] : q[2]]; }), mat, tex || null, { seg: (o && o.seg) || 10, right: F.wide, fwd: F.fl, sub: o && o.sub }); }
  function chain(F, pts, r, mat) { for (var i = 1; i < pts.length; i++) R3.cap(F.b, F.cam, pts[i - 1], pts[i], r, r, mat); }
  function blade(F, o, mat) { var n = o.n || 12, rings = [], i, k0 = o.k0, k1 = o.k1;
    for (i = 0; i <= n; i++) { var t = i / n, k = k0 + (k1 - k0) * t, c = (o.curve ? sin(t * PI * 0.5) * o.curve * t : 0) + (o.wavy ? sin(t * PI * (o.waves || 5)) * o.wavy * (1 - t * 0.6) * (o.ricasso && t < o.ricasso / (k1 - k0) ? 0 : 1) : 0) + (o.hook && t > 0.42 ? Math.pow((t - 0.42) / 0.58, 1.6) * o.hook : 0);
      var wv = o.w * (t < 0.06 ? 0.75 + t * 4 : 1) * (1 + (o.flare || 0) * Math.pow(sin(Math.min(1, t / 0.88) * PI * 0.5), 2)) * (1 - Math.pow(t, o.tip || 3) * 0.93) * (o.waist ? 1 - o.waist * sin(t * PI) : 1);
      if (o.ricasso && (k - k0) < o.ricasso) wv *= 0.55;
      var p = F.at(k, c); if (o.hook && t > 0.42) p = add(p, F.d, -Math.pow((t - 0.42) / 0.58, 2.2) * o.hook * 0.6);
      rings.push([p, i === n ? 0.003 : Math.max(0.004, wv), o.th || 0.0065]); }
    R3.loft(F.b, F.cam, rings, mat, bladeT(o), { seg: 8, right: F.wide, fwd: F.fl, sub: 2 }); }
  function grip(F, o, fit) { var gl = o.grip || 0.1, gm = o.wrap === 'ito' ? M([30, 26, 34], 0.2, 8) : o.wrap === 'wood' ? M(DWOOD, 0.2, 8) : o.wrap === 'bone' ? M(BONE, 0.3, 12) : o.wrap === 'wire' ? M([120, 120, 130], 0.8, 30) : o.wrap === 'cord' ? M([60, 30, 24], 0.2, 8) : M(LEATHER, 0.2, 10), tex = o.wrap === 'ito' ? itoT : o.wrap === 'wood' ? woodT : o.wrap === 'bone' ? function (a, v, q) { mul(q, 0.8 + 0.25 * abs(sin(v * 30))); } : wrapT;
    lathe(F, [[-gl, 0.017], [-gl / 2, 0.02], [0.01, 0.017]], o.wrap === 'ito' ? M(RED, 0.2, 8) : gm, tex, { seg: 8 });
    var pk = -gl - 0.012, P = o.pommel;
    if (P === 'ball') R3.sph(F.b, F.cam, F.at(pk - 0.012), 0.026, fit);
    else if (P === 'disc') lathe(F, [[pk - 0.01, 0.01, 0.008], [pk - 0.006, o.bigPommel ? 0.05 : 0.034, o.bigPommel ? 0.044 : 0.02], [pk + 0.006, o.bigPommel ? 0.05 : 0.034, o.bigPommel ? 0.044 : 0.02], [pk + 0.01, 0.012, 0.008]], fit, null, { seg: 12, sub: 1 });
    else if (P === 'wheel') { lathe(F, [[pk - 0.016, 0.008], [pk - 0.012, 0.036, 0.016], [pk + 0.008, 0.036, 0.016], [pk + 0.012, 0.008]], fit, null, { seg: 12, sub: 1 }); }
    else if (P === 'pear' || P === 'scent') lathe(F, [[pk - 0.06, 0.004], [pk - 0.045, 0.026], [pk - 0.015, 0.03], [pk + 0.01, 0.014]], fit, null, { seg: 10 });
    else if (P === 'lobes') { for (var i = -1; i <= 1; i++) R3.sph(F.b, F.cam, F.at(pk - 0.02 - (i ? 0 : 0.008), i * 0.022), 0.018, fit); R3.cap(F.b, F.cam, F.at(pk, -0.045), F.at(pk, 0.045), 0.012, 0.012, fit); }
    else if (P === 'kashira') lathe(F, [[pk - 0.008, 0.01], [pk - 0.004, 0.021, 0.018], [pk + 0.01, 0.021, 0.018]], M(BLACK, 0.7, 30), null, { seg: 8, sub: 1 });
    else if (P === 'cat') { R3.ball(F.b, F.cam, F.at(pk - 0.02), 0.03, 0.03, 0.03, fit); R3.sph(F.b, F.cam, F.at(pk - 0.035, 0.014, 0.012), 0.008, fit); R3.sph(F.b, F.cam, F.at(pk - 0.035, -0.014, 0.012), 0.008, fit); }
    else lathe(F, [[pk - 0.024, 0.006], [pk - 0.018, 0.021, 0.017], [pk + 0.006, 0.02, 0.016]], fit, null, { seg: 8 }); }
  function bow(F, k, side, r, fit) { /* a knuckle bow from the guard round to the pommel, on one side */ var gl = arguments[5] || 0.1, pts = [F.at(k, side * 0.05), F.at(k - 0.02, side * 0.075), F.at(-gl * 0.35, side * 0.08), F.at(-gl * 0.8, side * 0.055), F.at(-gl - 0.015, side * 0.012)]; chain(F, pts, r, fit); }
  function guard(F, o, fit) { var G = o.guard, gw = o.gw || 0.08, gl = o.grip || 0.1, k = 0.025;
    if (G === 'cross' || G === 'clay') { var lean = G === 'clay' ? 0.05 : 0; chain(F, [F.at(k + lean, -gw), F.at(k, -gw * 0.4), F.at(k, gw * 0.4), F.at(k + lean, gw)], 0.012, fit); if (G === 'clay') for (var e = -1; e <= 1; e += 2) for (var i = 0; i < 4; i++) R3.sph(F.b, F.cam, F.at(k + lean + 0.012 + (i % 2) * 0.012, e * (gw + (i > 1 ? 0.012 : 0)) - e * 0.006), 0.009, fit); if (o.ring) { var rr = []; for (var q = 0; q <= 8; q++) rr.push(F.at(k + 0.03 + sin(q / 8 * PI * 2) * 0.022, 0, cos(q / 8 * PI * 2) * 0.03)); chain(F, rr, 0.005, fit); } }
    else if (G === 'curl') { var c = []; for (var j = -6; j <= 6; j++) { var tq = j / 6; c.push(F.at(k + abs(tq) * abs(tq) * (tq < 0 ? 0.04 : -0.035) * (gw / 0.1), tq * gw)); } chain(F, c, 0.01, fit); for (var e2 = -1; e2 <= 1; e2 += 2) R3.sph(F.b, F.cam, F.at(k + (e2 < 0 ? 0.04 : -0.035) * (gw / 0.1), e2 * gw), 0.014, fit); if (o.hooks) for (var e3 = -1; e3 <= 1; e3 += 2) chain(F, [F.at(0.025 + o.ricasso, e3 * 0.02), F.at(0.035 + o.ricasso, e3 * 0.045), F.at(0.05 + o.ricasso, e3 * 0.05)], 0.007, fit); }
    else if (G === 'bar') lathe(F, [[k - 0.012, 0.01, 0.012], [k - 0.008, gw, 0.022], [k + 0.008, gw, 0.022], [k + 0.012, gw * 0.6, 0.016]], fit, null, { seg: 10, sub: 1 });
    else if (G === 'tsuba') { lathe(F, [[0.012, 0.006], [0.014, gw, gw * 0.85], [0.022, gw, gw * 0.85], [0.024, 0.006]], M(BLACK, 0.75, 34), function (a, v, q) { if (abs(sin(a * 4)) > 0.92) mul(q, 1.6); }, { seg: 14, sub: 1 }); lathe(F, [[0.024, 0.019, 0.012], [0.05, 0.017, 0.011]], M(GOLD, 0.9, 34), null, { seg: 8, sub: 1 }); }
    else if (G === 'disc') { lathe(F, [[k - 0.006, 0.01], [k - 0.004, gw], [k + 0.004, gw], [k + 0.006, 0.01]], fit, null, { seg: 14, sub: 1 }); }
    else if (G === 'kris') { lathe(F, [[k - 0.01, 0.012], [k - 0.006, gw * 0.4, 0.02, 0, -gw * 0.1], [k + 0.008, gw, 0.016, 0, gw * 0.35], [k + 0.012, 0.01, 0.01, 0, gw * 0.5]], fit, null, { seg: 8, sub: 1 }); }
    else if (G === 'shell' || G === 'cup') { var cw = G === 'cup' ? 0.075 : 0.055; lathe(F, [[0.0, 0.014], [0.01, cw * 0.6, cw * 0.5], [0.026, cw, cw * 0.8], [0.034, cw * 0.95, cw * 0.75]], fit, function (a, v, q) { mul(q, 0.75 + 0.35 * v); }, { seg: 14, sub: 2 }); bow(F, 0.0, 1, 0.006, fit, gl); }
    else if (G === 'd') { chain(F, [F.at(k, -gw), F.at(k, gw * 0.5)], 0.01, fit); bow(F, k, 1, 0.007, fit, gl); }
    else if (G === 'swept') { chain(F, [F.at(k + 0.03, -gw), F.at(k, -gw * 0.4), F.at(k, gw * 0.4), F.at(k - 0.035, gw)], 0.008, fit); bow(F, k, 1, 0.006, fit, gl); for (var s = -1; s <= 1; s += 2) { var ring = []; for (var t = 0; t <= 10; t++) { var an = t / 10 * PI * 2; ring.push(F.at(k + 0.045 + sin(an) * 0.03, 0, s * (0.032 + cos(an) * 0.028))); } chain(F, ring, 0.005, fit); } }
    else if (G === 'basket') { for (var bi = 0; bi < 7; bi++) { var th = -1.15 + bi * 0.38, cs = cos(th), sn = sin(th); chain(F, [F.at(k, cs * 0.035, sn * 0.035), F.at(-0.01, cs * 0.072, sn * 0.072), F.at(-gl * 0.55, cs * 0.075, sn * 0.075), F.at(-gl - 0.01, cs * 0.02, sn * 0.02)], 0.0055, fit); }
      for (var rk = 0; rk < 2; rk++) { var arc = [], kk = rk ? -gl * 0.55 : -0.01, rad = rk ? 0.075 : 0.072; for (var ai = 0; ai <= 8; ai++) { var a2 = -1.15 + ai * (2.3 / 8); arc.push(F.at(kk, cos(a2) * rad, sin(a2) * rad)); } chain(F, arc, 0.006, fit); } chain(F, [F.at(k, -gw), F.at(k, gw * 0.4)], 0.009, fit); } }
  function sword(F, o, glow) { var sm = o.bronze ? M(glow ? mix(BRONZE, glow, 0.5) : [176, 128, 70], 0.85, 32, { e: glow ? 0.45 : 0 }) : steel(glow, o.dark ? [96, 98, 108] : null), fit = M(o.fit || STEEL, 0.9, 32);
    blade(F, { k0: 0.03, k1: 0.03 + o.L, w: o.w, curve: o.curve, tip: o.tip, single: o.single, wavy: o.wavy, waves: o.waves, flare: o.flare, hook: o.hook, fuller: o.fuller, hamon: o.hamon, dark: o.dark, ricasso: o.ricasso, waist: o.waist }, sm);
    if (o.ricasso) lathe(F, [[0.03, 0.02, 0.011], [0.03 + o.ricasso * 0.85, 0.02, 0.011]], M(LEATHER, 0.2, 10), wrapT, { seg: 8, sub: 1 });
    guard(F, o, fit); grip(F, o, fit); }
  // heads on hafts
  function spikes(F, c, r, n, len, mat, seed) { for (var i = 0; i < n; i++) { var z = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + (seed || 0), rr = Math.sqrt(1 - z * z), dir = [F.d[0] * z + (F.wide[0] * cos(a) + F.fl[0] * sin(a)) * rr, F.d[1] * z + (F.wide[1] * cos(a) + F.fl[1] * sin(a)) * rr, F.d[2] * z + (F.wide[2] * cos(a) + F.fl[2] * sin(a)) * rr]; if (z < -0.75) continue; R3.cap(F.b, F.cam, add(c, dir, r * 0.85), add(c, dir, r + len), 0.011, 0.0015, mat); } }
  function axeBlade(F, k, size, beard, sm, side) { side = side || 1; var top = k + size * 0.32, bot = k - size * (beard ? 1.05 : 0.38), edgeT = k + size * 0.55, edgeB = k - size * (beard ? 1.15 : 0.62), out = size * 0.95;
    R3.sheet(F.b, F.cam, F.at(top, side * 0.02), F.at(edgeT, side * out), F.at(edgeB, side * out * (beard ? 0.85 : 1)), F.at(bot, side * 0.02), sm, function (a, v, q) { var cut = beard ? a > 0.5 && v > 0.15 && v < 0.62 && a < 0.5 + (v - 0.15) * 0.1 : false; if (cut) return false; mul(q, 0.72 + 0.5 * a); if (a > 0.86) mul(q, 1.3); if (a < 0.12) mul(q, 0.7); });
    lathe(F, [[bot - 0.01, 0.026], [top + 0.012, 0.028]], M([88, 90, 100], 0.8, 30), null, { seg: 8, sub: 1 }); }
  function spike(F, k0, k1, r, sm, s0, s1) { R3.loft(F.b, F.cam, [[F.at(k0, s0 || 0), r], [F.at((k0 + k1) / 2, ((s0 || 0) + (s1 || 0)) / 2), r * 0.6], [F.at(k1, s1 || 0), 0.002]], sm, null, { seg: 6, sub: 1 }); }
  function langets(F, k, mat, r) { r = r || 0.021; for (var s = -1; s <= 1; s += 2) R3.cap(F.b, F.cam, F.at(k - 0.24, 0, s * r), F.at(k, 0, s * r), 0.006, 0.006, mat); }
  function pole(F, o, glow) { var sm = steel(glow), iron = M(IRON, 0.75, 28), wood = o.lacquer ? M(BLACK, 0.8, 40) : o.metal ? M([96, 98, 110], 0.85, 32) : M(WOOD, 0.15, 8), k = o.at, z = o.size, i;
    rod(F, o.k0, o.k1, o.r, o.r * 0.95, wood, o.lacquer ? function (a, v, q) { if (abs(((v * 14) % 1) - 0.5) < 0.04) { set(q, GOLD); } } : o.metal ? null : woodT);
    if (o.wrap) lathe(F, [[o.k0 + 0.01, o.r * 1.25], [o.k0 + 0.11, o.r * 1.25]], M(LEATHER, 0.2, 10), wrapT, { seg: 8, sub: 1 });
    if (o.k0 < -0.3) lathe(F, [[o.k0 - 0.03, 0.004], [o.k0 - 0.02, o.r * 1.15], [o.k0 + 0.05, o.r * 1.15]], iron, null, { seg: 8, sub: 1 });   /* the butt cap */
    if (o.rondel) lathe(F, [[o.rondel - 0.004, o.r], [o.rondel - 0.002, 0.05], [o.rondel + 0.002, 0.05], [o.rondel + 0.004, o.r]], iron, null, { seg: 12, sub: 1 });
    switch (o.head) {
      case 'spikeball': R3.sph(F.b, F.cam, F.at(k), z, M([92, 94, 104], 0.85, 32)); spikes(F, F.at(k), z, 16, z * 0.75, sm, 0.3); spike(F, k + z * 0.6, k + z * 1.6, 0.012, sm); break;
      case 'star': R3.ball(F.b, F.cam, F.at(k), z * 0.9, z * 1.1, z * 0.9, M([84, 86, 96], 0.85, 32)); spikes(F, F.at(k), z, 20, z * 0.9, sm, 0.7); for (i = -1; i <= 1; i += 2) rod(F, k - z * 1.6, k - z * 0.6, 0.006, 0.006, iron, null, i * o.r * 1.1, i * o.r * 1.1); break;
      case 'flanges': for (i = 0; i < (o.n || 7); i++) { var an = i / (o.n || 7) * PI * 2, dw = [F.wide[0] * cos(an) + F.fl[0] * sin(an), F.wide[1] * cos(an) + F.fl[1] * sin(an), F.wide[2] * cos(an) + F.fl[2] * sin(an)], c0 = F.at(k - z * 1.1), c1 = F.at(k + z * 0.9); R3.sheet(F.b, F.cam, add(c0, dw, o.r), add(add(c0, F.d, z * 0.5), dw, z * 0.95), add(add(c1, F.d, -z * 0.25), dw, z * 0.95), add(c1, dw, o.r), sm, function (a, v, q) { mul(q, 0.7 + 0.5 * a); if (a > 0.85) mul(q, 1.25); }); } lathe(F, [[k + z * 0.85, 0.022], [k + z * 1.15, 0.018], [k + z * 1.35, 0.004]], sm, null, { seg: 8 }); break;
      case 'pick': spike(F, k, k - z * 0.25, 0.026, sm, 0.02, z); lathe(F, [[k - 0.04, 0.028], [k + 0.04, 0.028]], iron, null, { seg: 8, sub: 1 }); R3.loft(F.b, F.cam, [[F.at(k, -0.02), 0.026], [F.at(k, -0.075), 0.03], [F.at(k, -0.085), 0.03]], iron, null, { seg: 8, sub: 1, right: F.d, fwd: F.fl }); break;
      case 'bec': spike(F, k, k - z * 0.35, 0.024, sm, 0.02, z); R3.loft(F.b, F.cam, [[F.at(k, -0.02), 0.024], [F.at(k, -0.07), 0.032], [F.at(k, -0.08), 0.032]], iron, null, { seg: 8, sub: 1, right: F.d, fwd: F.fl }); for (i = 0; i < 4; i++) R3.sph(F.b, F.cam, F.at(k + (i % 2 ? 0.012 : -0.012), -0.085, (i < 2 ? 0.012 : -0.012)), 0.008, sm); spike(F, k + 0.03, k + z * 1.6, 0.02, sm); langets(F, k, iron, o.r); break;
      case 'lucerne': for (i = 0; i < 4; i++) spike(F, k + (i % 2 ? 0.02 : -0.02), k + (i % 2 ? 0.035 : -0.035), 0.014, sm, -0.04, -z * 0.55 + (i < 2 ? 0 : 0.0)); R3.loft(F.b, F.cam, [[F.at(k, -0.02), 0.03], [F.at(k, -0.05), 0.04]], iron, null, { seg: 8, sub: 1, right: F.d, fwd: F.fl }); spike(F, k, k - 0.04, 0.02, sm, 0.02, z * 0.9); spike(F, k + 0.03, k + z * 2.2, 0.02, sm); langets(F, k, iron, o.r); break;
      case 'maul': R3.loft(F.b, F.cam, [[F.at(k, -z * 0.95), 0.05], [F.at(k, -z * 0.92), 0.068], [F.at(k, z * 0.92), 0.068], [F.at(k, z * 0.95), 0.05]], M([86, 88, 98], 0.8, 30), function (a, v, q) { if (abs(v - 0.3) < 0.04 || abs(v - 0.7) < 0.04) mul(q, 1.4); else mul(q, 0.8 + 0.3 * N2(a * 3, v * 8, 4)); }, { seg: 10, sub: 1, right: F.d, fwd: F.fl }); break;
      case 'axe': axeBlade(F, k, z, false, sm); break;
      case 'beard': axeBlade(F, k, z, true, sm); break;
      case 'dane': axeBlade(F, k, z, true, sm); R3.sph(F.b, F.cam, F.at(k + z * 0.55, z * 0.95), 0.012, sm); break;
      case 'halberd': axeBlade(F, k, z, false, sm); spike(F, k, k - 0.06, 0.02, sm, -0.02, -z * 0.7); spike(F, k + 0.04, k + z * 2.2, 0.022, sm); langets(F, k, iron, o.r); break;
      case 'pollaxe': axeBlade(F, k, z * 0.8, false, sm); R3.loft(F.b, F.cam, [[F.at(k, -0.02), 0.024], [F.at(k, -0.07), 0.032]], iron, null, { seg: 8, sub: 1, right: F.d, fwd: F.fl }); for (i = 0; i < 4; i++) R3.sph(F.b, F.cam, F.at(k + (i % 2 ? 0.012 : -0.012), -0.075, (i < 2 ? 0.012 : -0.012)), 0.008, sm); spike(F, k + 0.03, k + z * 2.3, 0.02, sm); langets(F, k, iron, o.r); break;
      case 'glaive': blade(F, { k0: k, k1: k + z, w: 0.066, curve: 0.04, tip: 2.2, single: 1 }, sm); spike(F, k + z * 0.35, k + z * 0.42, 0.012, sm, -0.035, -0.08); lathe(F, [[k - 0.06, 0.026], [k + 0.01, 0.026]], iron, null, { seg: 8, sub: 1 }); break;
      case 'naginata': lathe(F, [[k - 0.012, 0.004], [k - 0.008, 0.04, 0.034], [k + 0.006, 0.04, 0.034], [k + 0.01, 0.004]], M(BLACK, 0.75, 34), null, { seg: 12, sub: 1 }); lathe(F, [[k + 0.01, 0.02, 0.012], [k + 0.04, 0.018, 0.011]], M(GOLD, 0.9, 34), null, { seg: 8, sub: 1 }); blade(F, { k0: k + 0.03, k1: k + z, w: 0.028, curve: 0.11, tip: 2.6, single: 1, hamon: 1 }, sm); break;
      case 'bardiche': var bt = k - z * 0.62, sz = z; R3.sheet(F.b, F.cam, F.at(bt, 0.024), F.at(bt - 0.02, 0.14), F.at(k + sz * 0.42, 0.13), F.at(k + sz * 0.2, 0.024), sm, function (a, v, q) { if (a > 0.92 - 0.25 * Math.pow(abs(v - 0.55), 2) * 4 && v > 0.8) return false; mul(q, 0.72 + 0.5 * a); if (a > 0.85) mul(q, 1.3); }); for (i = 0; i < 2; i++) lathe(F, [[bt + i * z * 0.7 - 0.02, o.r * 1.35], [bt + i * z * 0.7 + 0.02, o.r * 1.35]], iron, null, { seg: 8, sub: 1 }); break;
      case 'leaf': blade(F, { k0: k, k1: k + z, w: 0.02, tip: 1.3, flare: 0.3 }, sm); lathe(F, [[k - 0.04, o.r * 1.2], [k + 0.005, o.r * 1.3]], iron, null, { seg: 8, sub: 1 }); break;
      case 'pilum': R3.sph(F.b, F.cam, F.at(k), o.r * 2.1, M([110, 110, 118], 0.6, 20)); rod(F, k, k + z, 0.006, 0.005, M([120, 122, 132], 0.8, 30)); spike(F, k + z, k + z + 0.07, 0.012, sm); break;
      case 'winged': blade(F, { k0: k, k1: k + z, w: 0.026, tip: 1.3, flare: 0.25, fuller: 1 }, sm); lathe(F, [[k - 0.08, o.r * 1.2], [k + 0.005, o.r * 1.4]], iron, null, { seg: 8, sub: 1 }); for (i = -1; i <= 1; i += 2) R3.cap(F.b, F.cam, F.at(k - 0.03, i * 0.018), F.at(k - 0.012, i * 0.07), 0.01, 0.006, sm); break;
      case 'yari': blade(F, { k0: k, k1: k + z, w: 0.018, tip: 1.05, hamon: 1 }, sm); lathe(F, [[k - 0.06, o.r * 1.25], [k + 0.005, o.r * 1.3]], M(GOLD, 0.9, 34), null, { seg: 8, sub: 1 }); break;
      case 'trident': chain(F, [F.at(k, -0.07), F.at(k, 0.07)], 0.011, sm); for (i = -1; i <= 1; i++) { spike(F, k, k + z * (i ? 0.85 : 1), 0.012, sm, i * 0.07, i * 0.072); R3.cap(F.b, F.cam, F.at(k + z * (i ? 0.7 : 0.82), i * 0.072), F.at(k + z * (i ? 0.62 : 0.74), i * 0.072 + 0.02), 0.007, 0.002, sm); } break;
      case 'partisan': blade(F, { k0: k, k1: k + z, w: 0.055, tip: 1.25, fuller: 1 }, sm); for (i = -1; i <= 1; i += 2) R3.loft(F.b, F.cam, [[F.at(k + 0.02, i * 0.02), 0.014, 0.006], [F.at(k + 0.04, i * 0.08), 0.012, 0.005], [F.at(k + 0.11, i * 0.11), 0.002, 0.002]], sm, null, { seg: 6, sub: 2, right: F.d, fwd: F.fl }); lathe(F, [[k - 0.08, o.r * 1.2], [k + 0.01, o.r * 1.35]], iron, null, { seg: 8, sub: 1 }); break;
    } }
  function club(F, o) { var rings = [], n = 8, i, wd = M(o.spikes ? DWOOD : WOOD, 0.15, 8); for (i = 0; i <= n; i++) { var t = i / n, k = -0.12 + o.len * t, r = 0.02 + (o.r - 0.02) * Math.pow(t, 1.4) * (t > 0.92 ? 0.7 : 1) + (o.knob ? 0.008 * sin(t * 31 + 2) * t : 0); rings.push([F.at(k), r, r * (o.knob ? 0.9 + 0.2 * sin(t * 17) : 1)]); }
    R3.loft(F.b, F.cam, rings, wd, function (a, v, q) { woodT(a, v, q); if (o.knob && N2(a * 3, v * 9, 6) > 0.72) mul(q, 0.7); }, { seg: 9, right: F.wide, fwd: F.fl, sub: 2 });
    if (o.spikes) { var iron = M(IRON, 0.7, 26); for (i = 0; i < o.spikes; i++) { var t2 = 0.5 + (i / o.spikes) * 0.42, k2 = -0.12 + o.len * t2, r2 = 0.02 + (o.r - 0.02) * Math.pow(t2, 1.4), an = i * 2.4, dw = [F.wide[0] * cos(an) + F.fl[0] * sin(an), F.wide[1] * cos(an) + F.fl[1] * sin(an), F.wide[2] * cos(an) + F.fl[2] * sin(an)]; R3.cap(F.b, F.cam, add(F.at(k2), dw, r2 * 0.9), add(F.at(k2), dw, r2 + 0.06), 0.009, 0.0015, iron); } } }
  function flail(F, o, glow) { var sm = steel(glow), iron = M(IRON, 0.75, 28), wood = M(WOOD, 0.15, 8), i; rod(F, o.k0, o.k1, o.r, o.r, wood, woodT); lathe(F, [[o.k1 - 0.01, o.r * 1.25], [o.k1 + 0.03, o.r * 1.1]], iron, null, { seg: 8, sub: 1 }); R3.sph(F.b, F.cam, F.at(o.k1 + 0.04), 0.012, iron);
    var dn = F.down || [0, -1, 0], p = F.at(o.k1 + 0.05), pts = [p];
    if (o.swingle) { var e = add(add(p, F.d, o.swingle * 0.55), dn, o.swingle * 0.75); rod({ b: F.b, cam: F.cam, at: function (k) { return add(p, add(e, p, -1), k / o.swingle); } }, 0, o.swingle, o.r * 1.2, o.r * 1.3, wood, woodT); for (i = 1; i <= 3; i++) { var bp = add(p, add(e, p, -1), i / 4); R3.sph(F.b, F.cam, bp, o.r * 1.45, iron); } for (i = 0; i < 6; i++) R3.cap(F.b, F.cam, add(p, add(e, p, -1), 0.3 + i * 0.12), add(add(p, add(e, p, -1), 0.3 + i * 0.12), [cos(i * 2.1), 0.3, sin(i * 2.1)], 0.05), 0.006, 0.0015, sm); return; }
    for (i = 1; i <= o.links; i++) { p = add(add(p, F.d, 0.028), dn, 0.006 * i); pts.push(p); R3.sph(F.b, F.cam, p, 0.009, iron); }
    var c = add(add(p, F.d, o.size * 0.9), dn, 0.03); R3.sph(F.b, F.cam, c, o.size, M([90, 92, 102], 0.85, 32)); spikes(F, c, o.size, 14, o.size * 0.7, sm, 1.1); }
  function staff(F, o) { var wood = M(DWOOD, 0.15, 8), iron = M(IRON, 0.75, 28); rod(F, o.k0, o.k1, o.r, o.r, wood, woodT); [o.k0, o.k1].forEach(function (e, j) { var s = j ? 1 : -1; lathe(F, [[e - s * 0.14, o.r * 1.18], [e, o.r * 1.2], [e + s * 0.012, 0.006]], iron, function (a, v, q) { if (abs(((v * 6) % 1) - 0.5) < 0.12) mul(q, 1.4); }, { seg: 8, sub: 1 }); }); for (var i = 0; i < 3; i++) lathe(F, [[-0.1 + i * 0.1, o.r * 1.08], [-0.08 + i * 0.1, o.r * 1.08]], M(LEATHER, 0.2, 10), null, { seg: 8, sub: 1 }); }
  function scythe(F, o, glow) { var sm = steel(glow), wood = M(WOOD, 0.15, 8), iron = M(IRON, 0.75, 28), i; rod(F, o.k0, o.k1, o.r, o.r, wood, woodT);
    for (i = 0; i < 2; i++) { var gk = i ? 0.42 : -0.15; R3.cap(F.b, F.cam, F.at(gk), F.at(gk, 0, 0.12), 0.011, 0.011, wood); }   /* the two grips of the snath */
    var top = o.k1, pts = []; for (i = 0; i <= 10; i++) { var t = i / 10; pts.push([F.at(top - 0.02 + sin(t * 1.4) * 0.16, -t * 0.78), 0.008 + 0.045 * (1 - t) * (t < 0.1 ? t * 10 : 1), 0.006]); } R3.loft(F.b, F.cam, pts, sm, bladeT({ single: 1 }), { seg: 8, right: F.d, fwd: F.fl, sub: 2 });
    lathe(F, [[top - 0.06, o.r * 1.3], [top + 0.02, o.r * 1.3]], iron, null, { seg: 8, sub: 1 }); }
  function cleaver(F, o, glow) { var sm = steel(glow), L = o.L, w = o.w; R3.sheet(F.b, F.cam, F.at(0.02, -0.012), F.at(0.02, w), F.at(0.02 + L, w), F.at(0.02 + L, -0.018), sm, function (a, v, q) { mul(q, 0.75 + 0.45 * a); if (a > 0.9) mul(q, 1.3); if (a < 0.1) mul(q, 0.65); if (v > 0.8 && a < 0.3 && abs(a - 0.15) < 0.06 && abs(v - 0.88) < 0.04) return false; }); R3.sheet(F.b, F.cam, F.at(0.02, -0.012, -0.002), F.at(0.02, w, -0.002), F.at(0.02 + L, w, -0.002), F.at(0.02 + L, -0.018, -0.002), sm, null); grip(F, { grip: o.grip, pommel: 'cap', wrap: 'wood' }, M(IRON, 0.7, 26)); }
  function sickle(F, o, glow) { var sm = steel(glow), pts = [], R = o.R, i; for (i = 0; i <= 12; i++) { var t = i / 12, an = t * PI * 1.25; pts.push([F.at(0.03 + sin(an) * R * 1.05, (1 - cos(an)) * R * 0.95), 0.003 + 0.016 * (1 - t), 0.005]); } R3.loft(F.b, F.cam, pts, sm, bladeT({ single: 1 }), { seg: 8, right: F.wide, fwd: F.fl, sub: 2 }); grip(F, { grip: o.grip, pommel: 'cap', wrap: 'wood' }, M(IRON, 0.7, 26)); }
  function sai(F, o, glow) { var sm = steel(glow), fit = M(STEEL, 0.9, 32); lathe(F, [[0.02, 0.011], [0.25, 0.009], [o.L, 0.003]], sm, bladeT({}), { seg: 8, sub: 1 }); for (var s = -1; s <= 1; s += 2) chain(F, [F.at(0.02, s * 0.01), F.at(0.03, s * 0.045), F.at(0.08, s * 0.055), F.at(0.13, s * 0.04)], 0.007, fit); grip(F, { grip: 0.11, pommel: 'ball', wrap: 'cord' }, fit); }
  function bowM(F, o) { var wood = M(o.wood, 0.25, 12), h = F.h, pv = null, n = 10, i, L = o.L, up = [0, 1, 0], fw = norm([F.fl[0], 0, F.fl[2]]); if (!fw[0] && !fw[2]) fw = [0, 0, 1];
    var tipA = null, tipB = null; for (i = -n; i <= n; i++) { var t = i / n, bend = (1 - t * t) * o.bend - (o.recurve ? Math.pow(abs(t), 6) * 0.12 : 0), p = add(add(h, up, t * L), fw, bend - o.bend * 0.6); if (pv) R3.cap(F.b, F.cam, pv, p, 0.016 - abs(t) * 0.008, 0.016 - abs(t) * 0.008, abs(t) < 0.12 ? M(LEATHER, 0.2, 10) : wood); pv = p; if (i === -n) tipA = p; if (i === n) tipB = p; }
    R3.cap(F.b, F.cam, tipA, tipB, 0.003, 0.003, M([224, 218, 200], 0.2, 8)); if (o.recurve) { R3.sph(F.b, F.cam, tipA, 0.01, M(BONE, 0.3, 12)); R3.sph(F.b, F.cam, tipB, 0.01, M(BONE, 0.3, 12)); } }
  function xbow(F, o, glow) { var s = o.size, wood = M(DWOOD, 0.2, 10), iron = M(o.steel ? STEEL : IRON, 0.85, 34), i; lathe(F, [[-0.32 * s, 0.022 * s, 0.03 * s], [-0.1 * s, 0.024 * s, 0.032 * s], [0.2 * s, 0.02 * s, 0.026 * s], [0.44 * s, 0.018 * s, 0.022 * s]], wood, woodT, { seg: 8, sub: 1 });
    var pk = 0.42 * s, arc = [], tips = []; for (i = -6; i <= 6; i++) { var t = i / 6, p = F.at(pk - (1 - t * t) * 0.0 - t * t * 0.07 * s, t * 0.3 * s, 0.01); arc.push(p); } chain(F, arc, 0.016 * s, iron); tips = [arc[0], arc[arc.length - 1]];
    var nut = F.at(0.2 * s, 0, 0.026 * s); R3.cap(F.b, F.cam, tips[0], nut, 0.003, 0.003, M([224, 218, 200], 0.2, 8)); R3.cap(F.b, F.cam, nut, tips[1], 0.003, 0.003, M([224, 218, 200], 0.2, 8)); R3.sph(F.b, F.cam, nut, 0.012 * s, iron);
    var st = []; for (i = 0; i <= 8; i++) { var an = i / 8 * PI; st.push(F.at(pk + 0.02 * s + sin(an) * 0.05 * s, cos(an) * 0.035 * s)); } chain(F, st, 0.006 * s, iron);   /* the stirrup */
    R3.cap(F.b, F.cam, F.at(-0.02 * s, 0, -0.02 * s), F.at(-0.1 * s, 0, -0.07 * s), 0.006, 0.004, iron);   /* the trigger */
    if (o.steel) { lathe(F, [[-0.34 * s, 0.03 * s], [-0.3 * s, 0.03 * s]], iron, null, { seg: 8, sub: 1 }); R3.cap(F.b, F.cam, F.at(-0.32 * s, -0.06 * s), F.at(-0.32 * s, 0.06 * s), 0.008, 0.008, iron); } }
  function whip(F, o) { var lt = M([46, 30, 22], 0.3, 12), pv = F.at(0.04), i; lathe(F, [[-0.14, 0.016], [0.04, 0.017]], M([30, 22, 18], 0.3, 12), wrapT, { seg: 8, sub: 1 }); R3.sph(F.b, F.cam, F.at(-0.15), 0.02, M(IRON, 0.7, 26)); for (i = 1; i <= 12; i++) { var t = i / 12, q = add(add(F.at(0.04 + t * o.len * 0.5), F.down || [0, -1, 0], t * t * o.len * 0.45), F.fl, sin(t * 5) * 0.04); R3.cap(F.b, F.cam, pv, q, 0.013 - t * 0.01, 0.012 - t * 0.01, lt); pv = q; } }
  function scourge(F, o) { var lt = M([60, 34, 26], 0.3, 12), iron = M(IRON, 0.7, 26), i, j; lathe(F, [[-0.16, 0.017], [0.04, 0.019]], M([40, 26, 20], 0.3, 12), wrapT, { seg: 8, sub: 1 }); R3.sph(F.b, F.cam, F.at(0.05), 0.022, iron);
    for (j = 0; j < o.n; j++) { var an = j / o.n * PI * 2, pv = F.at(0.05); for (i = 1; i <= 5; i++) { var t = i / 5, q = add(add(F.at(0.05 + t * 0.34), F.down || [0, -1, 0], t * t * 0.18), F.wide, sin(an) * t * 0.06); q = add(q, F.fl, cos(an) * t * 0.06); R3.cap(F.b, F.cam, pv, q, 0.006, 0.006, lt); pv = q; if (i === 3 || i === 5) R3.sph(F.b, F.cam, q, 0.012, i === 5 ? iron : lt); } } }

  // ------------------------------------------------------------------ into the hand, onto the floor
  /* in the hand, an axe, a beak or a cleaver turns its business side away from whoever holds it */
  FG.build = function (b, cam, type, h, d, glow, RT, held) { var o = FG.SPEC[type]; if (!o) return false; var F = frame(b, cam, h, d, RT, held && (o.kind === 'cleaver' || (o.kind === 'pole' && /axe|beard|dane|halberd|pollaxe|bec|pick|bardiche|glaive|lucerne/.test(o.head)))); F.down = held ? [0, -1, 0] : F.wide;   /* what hangs, hangs down in the hand and lies to one side on the floor */
    switch (o.kind) { case 'sword': sword(F, o, glow); break; case 'pole': pole(F, o, glow); break; case 'club': club(F, o); break; case 'flail': flail(F, o, glow); break; case 'staff': staff(F, o); break; case 'scythe': scythe(F, o, glow); break;
      case 'cleaver': cleaver(F, o, glow); break; case 'sickle': sickle(F, o, glow); break; case 'sai': sai(F, o, glow); break; case 'bow': bowM(F, o); break; case 'xbow': xbow(F, o, glow); break; case 'whip': whip(F, o); break; case 'scourge': scourge(F, o); break; default: return false; }
    return true; };
  /* the length of the whole thing and where the hand is on it, for laying it on the floor and for its size there */
  FG.measure = function (k) { var o = FG.SPEC[k]; if (!o) return null; var r = (function () { switch (o.kind) {
      case 'sword': return { L: o.L + o.grip + 0.07, back: o.grip + 0.04 };
      case 'pole': case 'staff': case 'scythe': var hl = !o.head ? 0.04 : o.head === 'pilum' ? o.size + 0.07 : /glaive|naginata|yari|partisan|winged|leaf|trident/.test(o.head) ? o.size : /bec|lucerne|halberd|pollaxe/.test(o.head) ? o.size * 1.8 : o.size * 0.7; return { L: (o.k1 - o.k0) + Math.max(0, (o.at || o.k1) + hl - o.k1) + 0.04, back: -o.k0 + 0.04 };
      case 'club': return { L: o.len + 0.12, back: 0.12 }; case 'flail': return { L: (o.k1 - o.k0) + (o.swingle || 0.3), back: -o.k0 }; case 'cleaver': return { L: o.L + o.grip + 0.04, back: o.grip + 0.02 }; case 'sickle': return { L: 0.42, back: 0.14 };
      case 'sai': return { L: o.L + 0.15, back: 0.13 }; case 'bow': return { L: o.L * 1.6, bowish: 1 }; case 'xbow': return { L: 0.8 * o.size, back: 0.34 * o.size }; case 'whip': return { L: 0.9, back: 0.16 }; case 'scourge': return { L: 0.55, back: 0.17 }; } return null; })();
    if (r && r.back !== undefined) r.off = r.back / r.L; return r; };
  var w2 = R3.weapon2; R3.weapon2 = function (b, cam, type, h, d, glow, RT, held) { if (FG.SPEC[type]) { try { if (FG.build(b, cam, type, h, d, glow, RT, held)) return; } catch (e) { COY.forgeError = COY.forgeError || e; } } return w2.apply(R3, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
