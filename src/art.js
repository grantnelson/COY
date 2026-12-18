/* CRIMES OF YORE — art.js: generated environment art for the side view.
   Wall and floor textures are rolled per area from its seed (so no two areas share a texture),
   props and item icons are rasterised with the same lit-solid primitives as the creatures. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, R = COY.raster, Art = COY.art = {};
  var mix = R.mix;

  // style: wall kind, wall colour, floor colour, floor top colour, decor [prop, per-100-tiles, where], light prop
  Art.STYLE = {
    gaol: { wall: 'brick', wc: [70, 68, 82], fc: [56, 54, 64], decor: [['chains', 6, 'wall'], ['window', 3, 'wall'], ['bones', 5, 'floor'], ['crate', 2, 'floor']], light: 'torch', lightGap: 16 },
    wood: { wall: 'plank', wc: [92, 66, 42], fc: [74, 52, 34], decor: [['shelf', 6, 'floor'], ['crate', 9, 'floor'], ['barrel', 8, 'floor'], ['cask', 4, 'floor']], light: 'torch', lightGap: 20 },
    tunnel: { wall: 'dirt', wc: [70, 54, 40], fc: [56, 42, 32], decor: [['roots', 10, 'ceil'], ['mushroom', 5, 'floor'], ['bones', 4, 'floor'], ['rock', 4, 'floor']], light: null },
    pit: { wall: 'rock', wc: [88, 76, 64], fc: [70, 60, 50], decor: [['scaffold', 5, 'floor'], ['cart', 3, 'floor'], ['rock', 8, 'floor'], ['crate', 3, 'floor']], light: 'torch', lightGap: 18 },
    lab: { wall: 'panel', wc: [62, 76, 94], fc: [50, 60, 74], decor: [['vat', 5, 'floor'], ['terminal', 6, 'floor'], ['shelf', 3, 'floor'], ['crate', 3, 'floor']], light: 'lamp', lightGap: 14 },
    keep: { wall: 'block', wc: [126, 120, 132], fc: [96, 90, 100], top: [130, 30, 40], decor: [['banner', 7, 'wall'], ['window', 5, 'wall'], ['pillar', 5, 'floor'], ['statue', 3, 'floor'], ['table', 2, 'floor']], light: 'torch', lightGap: 12 },
    barracks: { wall: 'plank', wc: [104, 86, 66], fc: [84, 72, 60], decor: [['weaponrack', 6, 'floor'], ['bed', 6, 'floor'], ['banner', 4, 'wall'], ['crate', 4, 'floor'], ['dummy', 3, 'floor']], light: 'torch', lightGap: 14 },
    yard: { sky: 1, gc: [78, 96, 52], fc: [84, 66, 46], back: 'castle', decor: [['tent', 3, 'floor'], ['fence', 6, 'floor'], ['dummy', 5, 'floor'], ['weaponrack', 3, 'floor'], ['campfire', 2, 'floor']] },
    cave: { wall: 'rock', wc: [62, 56, 70], fc: [48, 44, 54], decor: [['stalagmite', 12, 'floor'], ['stalactite', 14, 'ceil'], ['crystal', 4, 'floor'], ['mushroom', 6, 'floor'], ['bones', 4, 'floor']], light: null },
    canyon: { wall: 'rock', wc: [124, 92, 66], fc: [100, 74, 54], decor: [['rock', 12, 'floor'], ['stalagmite', 5, 'floor'], ['bush', 4, 'floor'], ['bones', 4, 'floor']], light: null },
    temple: { wall: 'block', wc: [84, 92, 86], fc: [66, 72, 68], decor: [['pillar', 8, 'floor'], ['statue', 5, 'floor'], ['roots', 6, 'ceil'], ['bones', 5, 'floor']], light: 'torch', lightGap: 18 },
    dwarf: { wall: 'block', wc: [112, 96, 84], fc: [86, 74, 66], decor: [['anvil', 4, 'floor'], ['cask', 6, 'floor'], ['terminal', 3, 'floor'], ['pillar', 5, 'floor']], light: 'lamp', lightGap: 12 },
    field: { sky: 1, gc: [70, 110, 52], fc: [80, 60, 40], back: 'hills', decor: [['tree', 6, 'floor'], ['bush', 10, 'floor'], ['rock', 5, 'floor'], ['fence', 3, 'floor']] },
    town: { sky: 1, gc: [110, 106, 104], fc: [84, 80, 80], back: 'town', decor: [['lamp', 6, 'floor'], ['cart', 3, 'floor'], ['barrel', 6, 'floor'], ['sign', 4, 'floor'], ['crate', 4, 'floor']] },
    alley: { wall: 'brick', wc: [84, 66, 60], fc: [66, 62, 62], decor: [['crate', 9, 'floor'], ['barrel', 7, 'floor'], ['window', 5, 'wall'], ['bones', 2, 'floor']], light: 'lamp', lightGap: 24 },
    market: { sky: 1, gc: [150, 130, 96], fc: [110, 90, 66], back: 'town', decor: [['stall', 9, 'floor'], ['tent', 4, 'floor'], ['cart', 4, 'floor'], ['barrel', 5, 'floor'], ['sign', 3, 'floor']] },
    shop: { wall: 'plank', wc: [110, 84, 56], fc: [88, 66, 44], decor: [['shelf', 22, 'floor'], ['crate', 10, 'floor'], ['table', 8, 'floor']], light: 'lamp', lightGap: 10 },
    cafe: { wall: 'plaster', wc: [170, 150, 120], fc: [100, 76, 50], decor: [['table', 14, 'floor'], ['cask', 6, 'floor'], ['window', 6, 'wall'], ['barrel', 4, 'floor']], light: 'lamp', lightGap: 12 },
    moat: { sky: 1, gc: [72, 96, 60], fc: [70, 60, 46], back: 'castle', decor: [['reeds', 14, 'floor'], ['fence', 4, 'floor'], ['rock', 5, 'floor'], ['bush', 5, 'floor']] },
    maze: { wall: 'hedge', wc: [34, 84, 44], fc: [60, 80, 46], gc: [70, 110, 52], decor: [['statue', 4, 'floor'], ['bush', 8, 'floor'], ['well', 1, 'floor']], light: null, openTop: 1 },
    farm: { sky: 1, gc: [120, 116, 54], fc: [92, 70, 44], back: 'hills', decor: [['crop', 40, 'floor'], ['fence', 8, 'floor'], ['cart', 2, 'floor'], ['well', 1, 'floor'], ['tree', 2, 'floor']] },
    shanty: { sky: 1, gc: [92, 76, 58], fc: [76, 60, 46], back: 'shacks', decor: [['tent', 6, 'floor'], ['crate', 8, 'floor'], ['campfire', 4, 'floor'], ['barrel', 5, 'floor'], ['fence', 4, 'floor']] },
    hills: { sky: 1, gc: [116, 118, 66], fc: [96, 84, 66], back: 'mountains', decor: [['rock', 12, 'floor'], ['bush', 8, 'floor'], ['pine', 4, 'floor'], ['grave', 1, 'floor']] },
    forest: { sky: 1, gc: [52, 90, 46], fc: [66, 50, 34], back: 'woods', decor: [['tree', 22, 'floor'], ['pine', 10, 'floor'], ['bush', 12, 'floor'], ['mushroom', 6, 'floor']] },
    palace: { sky: 1, gc: [196, 190, 180], fc: [150, 144, 140], back: 'palace', decor: [['column', 10, 'floor'], ['statue', 6, 'floor'], ['banner', 5, 'wall'], ['well', 2, 'floor'], ['bush', 5, 'floor']] }
  };

  function tnoise(x, y, seed, cell, w) { // tileable value noise
    var gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, n = w / cell;
    var a = COY.hash2(ix % n, iy % n, seed), b = COY.hash2((ix + 1) % n, iy % n, seed), c = COY.hash2(ix % n, (iy + 1) % n, seed), d = COY.hash2((ix + 1) % n, (iy + 1) % n, seed);
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  Art.wallTex = function (kind, col, rng) {
    var S = 48, b = R.buf(S, S), seed = rng.int(1, 1e6), x, y, i;
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      var n = tnoise(x, y, seed, 8, S) * 0.6 + tnoise(x, y, seed + 1, 4, S) * 0.4, f = 0.74 + n * 0.5;
      if (kind === 'brick') { var row = (y / 8) | 0, bx = (x + (row % 2) * 8) % 16; if (y % 8 === 0 || bx === 0) f *= 0.55; else if (y % 8 === 1 || bx === 1) f *= 1.18; f *= 0.9 + COY.hash2(((x + (row % 2) * 8) / 16) | 0, row, seed) * 0.25; }
      else if (kind === 'block') { var r2 = (y / 12) | 0, b2 = (x + (r2 % 2) * 12) % 24; if (y % 12 === 0 || b2 === 0) f *= 0.6; else if (y % 12 === 1 || b2 === 1) f *= 1.2; f *= 0.92 + COY.hash2(((x + (r2 % 2) * 12) / 24) | 0, r2, seed) * 0.18; }
      else if (kind === 'plank') { if (x % 8 === 0) f *= 0.55; else if (x % 8 === 1) f *= 1.15; f *= 0.9 + COY.hash2((x / 8) | 0, 0, seed) * 0.22 + (COY.hash2(x, (y / 3) | 0, seed) > 0.9 ? -0.12 : 0); if (y === 23 || y === 47) f *= 0.7; }
      else if (kind === 'panel') { if (x % 24 === 0 || y % 24 === 0) f *= 0.5; else if (x % 24 === 1 || y % 24 === 1) f *= 1.25; f = f * 0.6 + 0.45; if ((x % 24 === 4 || x % 24 === 20) && (y % 24 === 4 || y % 24 === 20)) f *= 0.5; }
      else if (kind === 'hedge') { f = 0.6 + COY.hash2(x, y, seed) * 0.8; if (COY.hash2(x >> 1, y >> 1, seed + 3) > 0.8) f *= 0.6; }
      else if (kind === 'plaster') { f = 0.92 + n * 0.14; if (x % 24 < 2 || y % 48 < 2) f = 0.4; }
      else { f = 0.6 + n * 0.75; if (tnoise(x, y, seed + 7, 6, S) > 0.72) f *= 0.7; }      // rock, dirt
      R.put(b, x, y, kind === 'plaster' && f < 0.5 ? [90, 60, 36] : col, f);
    }
    if (kind === 'brick' || kind === 'block' || kind === 'rock') for (i = 0; i < 14; i++) R.put(b, rng.int(0, S - 1), rng.int(0, S - 1), [60, 100, 60], 0.8, 0.5);   // moss
    if (kind === 'panel' && rng.chance(0.7)) R.flat(b, 4, rng.pick([10, 34]), 16, 1, rng.pick([[60, 240, 220], [240, 60, 90], [240, 200, 60]]), 1.1);
    if (kind === 'hedge') for (i = 0; i < 5; i++) R.put(b, rng.int(0, S - 1), rng.int(0, S - 1), [230, 80, 110]);
    return R.toCanvas(b);
  };
  Art.floorTex = function (col, top, rng, snow) {
    var b = R.buf(48, 20), seed = rng.int(1, 1e6), x, y;
    for (y = 0; y < 20; y++) for (x = 0; x < 48; x++) {
      var f = 0.8 + tnoise(x, y, seed, 4, 48) * 0.4 - y * 0.018, c = col;
      if (y < 4) { c = snow ? [232, 238, 246] : (top || col); f = y === 0 ? 1.35 : 1.1 - y * 0.06 + COY.hash2(x, y, seed) * 0.2; }
      else if (y === 4) f *= 0.6; else if (COY.hash2(x >> 2, y >> 2, seed) > 0.86) f *= 0.75;
      R.put(b, x, y, c, f);
    }
    return R.toCanvas(b);
  };

  // ------------------------------------------------------------------ props: [w, h, draw(b, rng)], anchored bottom-centre (wall props: centre)
  var ST = [196, 200, 214], WD = [118, 84, 48], DK = [40, 36, 44], GD = [236, 196, 70], STN = [124, 122, 130], GRN = [52, 104, 50];
  var PROPS = {
    torch: [8, 14, function (b) { R.box(b, 3, 7, 2, 7, WD); R.flat(b, 2, 6, 4, 1, ST); }],
    lamp: [8, 30, function (b) { R.box(b, 3, 8, 2, 22, DK); R.box(b, 1, 2, 6, 6, [70, 70, 80]); R.flat(b, 2, 3, 4, 4, [255, 230, 150]); }],
    window: [14, 18, function (b) { R.box(b, 0, 0, 14, 18, STN); R.flat(b, 2, 2, 10, 14, [16, 18, 34]); for (var i = 0; i < 3; i++) R.flat(b, 3 + i * 4, 2, 1, 14, [90, 90, 100]); R.put(b, 9, 4, [200, 200, 255]); }],
    banner: [10, 26, function (b, r) { var c = r.pick([[150, 24, 34], [40, 50, 130], [120, 30, 120]]); R.flat(b, 0, 0, 10, 1, GD); R.box(b, 1, 1, 8, 20, c); R.flat(b, 1, 21, 3, 3, c); R.flat(b, 6, 21, 3, 3, c); R.ell(b, 5, 9, 2, 2, GD); }],
    chains: [8, 22, function (b) { for (var i = 0; i < 10; i++) { R.put(b, 2 + (i % 2), i * 2, [130, 130, 140]); R.put(b, 5 + (i % 2), i * 2 + 1, [110, 110, 120]); } R.box(b, 1, 18, 3, 3, [90, 90, 100]); R.box(b, 5, 19, 3, 3, [90, 90, 100]); }],
    bones: [14, 6, function (b, r) { R.flat(b, 1, 4, 5, 1, [226, 222, 200]); R.flat(b, 7, 5, 4, 1, [226, 222, 200]); R.ell(b, 10, 2, 2, 2, [226, 222, 200]); R.put(b, 10, 2, DK); if (r.chance(0.4)) R.flat(b, 3, 5, 3, 1, [110, 20, 20]); }],
    crate: [14, 13, function (b) { R.box(b, 0, 1, 14, 12, WD); R.flat(b, 0, 6, 14, 1, WD, 0.6); R.flat(b, 6, 1, 1, 12, WD, 0.6); }],
    barrel: [11, 14, function (b) { R.caps(b, 5, 3, 5, 10, 4.6, 4.6, [112, 74, 42]); R.flat(b, 1, 4, 9, 1, [80, 80, 90]); R.flat(b, 1, 10, 9, 1, [80, 80, 90]); }],
    cask: [20, 18, function (b) { R.ell(b, 10, 9, 9, 8, [100, 66, 38]); R.ell(b, 10, 9, 6, 5, [124, 84, 48]); R.put(b, 10, 14, GD); R.box(b, 2, 16, 3, 2, WD); R.box(b, 15, 16, 3, 2, WD); }],
    shelf: [20, 26, function (b, r) { R.box(b, 0, 0, 20, 26, [84, 58, 36]); for (var j = 0; j < 3; j++) { R.flat(b, 1, 7 + j * 8, 18, 1, WD, 1.2); for (var i = 0; i < 5; i++) if (r.chance(0.7)) R.box(b, 2 + i * 3.5, 3 + j * 8, 2, 4, r.pick([[160, 40, 40], [60, 100, 160], [200, 180, 80], [90, 150, 90], [200, 200, 210]])); } }],
    bookshelf: [20, 28, function (b, r) { R.box(b, 0, 0, 20, 28, [70, 46, 30]); for (var j = 0; j < 4; j++) for (var i = 0; i < 8; i++) R.flat(b, 2 + i * 2, 2 + j * 6.5, 2, 5, r.pick([[120, 30, 30], [40, 60, 110], [50, 100, 60], [150, 120, 50], [90, 50, 110]]), 0.8 + r() * 0.4); }],
    table: [20, 11, function (b, r) { R.box(b, 0, 3, 20, 3, WD); R.box(b, 2, 6, 2, 5, WD); R.box(b, 16, 6, 2, 5, WD); if (r.chance(0.6)) R.box(b, 5, 0, 3, 3, ST); if (r.chance(0.5)) R.flat(b, 11, 2, 4, 1, [226, 216, 180]); }],
    rack: [26, 18, function (b) { R.box(b, 0, 8, 26, 3, WD); R.box(b, 2, 11, 2, 7, WD); R.box(b, 22, 11, 2, 7, WD); R.ell(b, 3, 5, 3, 3, WD); R.ell(b, 23, 5, 3, 3, WD); R.flat(b, 8, 7, 8, 1, [120, 20, 20]); R.line(b, 3, 5, 9, 7, [150, 150, 160]); }],
    maiden: [14, 30, function (b) { R.caps(b, 7, 6, 7, 24, 5, 6, [70, 70, 84]); R.ell(b, 7, 5, 4, 4, [84, 84, 98]); R.flat(b, 7, 8, 1, 20, DK); for (var i = 0; i < 5; i++) R.put(b, 8, 10 + i * 3, ST); R.put(b, 6, 4, DK); R.put(b, 9, 4, DK); }],
    vat: [16, 28, function (b, r) { var c = r.pick([[90, 240, 120], [90, 200, 255], [240, 110, 220]]); R.box(b, 1, 0, 14, 3, [90, 100, 116]); R.flat(b, 2, 3, 12, 20, c, 0.75, 0.85); R.flat(b, 3, 4, 2, 18, [255, 255, 255], 1, 0.3); R.ell(b, 8, 14, 3, 5, mix(c, DK, 0.6)); R.put(b, 9, 12, [255, 255, 255]); R.box(b, 0, 23, 16, 5, [90, 100, 116]); R.put(b, 3, 25, [255, 60, 60]); R.put(b, 6, 25, [60, 255, 90]); }],
    terminal: [14, 22, function (b, r) { R.box(b, 1, 6, 12, 16, [58, 66, 80]); R.flat(b, 2, 7, 10, 7, [6, 24, 10]); for (var i = 0; i < 4; i++) R.flat(b, 3, 8 + i * 1.5, r.int(3, 8), 1, [48, 255, 110], 0.7 + (i % 2) * 0.4); R.flat(b, 11, 0, 1, 6, ST); R.put(b, 11, 0, [255, 50, 50]); R.put(b, 3, 17, [255, 70, 70]); R.put(b, 6, 17, [70, 255, 100]); R.put(b, 9, 17, [255, 210, 70]); }],
    pillar: [12, 56, function (b) { R.box(b, 0, 0, 12, 4, STN); R.caps(b, 6, 5, 6, 50, 3.6, 3.6, STN); R.box(b, 0, 52, 12, 4, STN); }],
    column: [12, 56, function (b) { R.box(b, 0, 0, 12, 4, [226, 222, 214]); R.caps(b, 6, 5, 6, 50, 3.8, 3.8, [232, 228, 220]); for (var i = 0; i < 46; i += 2) R.put(b, 6, 5 + i, [190, 186, 180]); R.box(b, 0, 52, 12, 4, [226, 222, 214]); }],
    statue: [14, 34, function (b) { R.box(b, 1, 26, 12, 8, STN); var m = R.human({ skin: [150, 152, 160], top: [140, 142, 150], legs: [130, 132, 140], garb: 'robe', hair: 0, weapon: 'longsword', h: 0.62 }, { act: 'idle' }); for (var y = 0; y < 40; y++) for (var x = 0; x < 20; x++) { var i = ((y + 22) * 64 + x + 20) * 4; if (m.d[i + 3] > 0) R.put(b, x - 3, y - 12, [m.d[i], m.d[i + 1], m.d[i + 2]]); } }],
    dummy: [12, 26, function (b) { R.box(b, 5, 8, 2, 18, WD); R.ell(b, 6, 4, 3, 3, [200, 170, 100]); R.caps(b, 6, 9, 6, 17, 4, 3, [200, 170, 100]); R.line(b, 1, 10, 11, 10, WD); R.put(b, 6, 12, [200, 30, 30]); }],
    throne: [22, 36, function (b) { R.box(b, 3, 0, 16, 26, [110, 24, 34]); R.box(b, 2, 0, 18, 3, GD); R.put(b, 11, 4, [220, 40, 60]); R.box(b, 1, 20, 20, 6, [130, 30, 40]); R.box(b, 0, 14, 4, 12, GD); R.box(b, 18, 14, 4, 12, GD); R.box(b, 0, 26, 22, 10, STN); }],
    bed: [26, 12, function (b) { R.box(b, 0, 6, 26, 4, WD); R.box(b, 0, 1, 3, 11, WD); R.box(b, 24, 5, 2, 7, WD); R.box(b, 3, 4, 21, 3, [150, 140, 120]); R.ell(b, 6, 3, 3, 1.6, [226, 220, 200]); }],
    altar: [22, 14, function (b) { R.box(b, 2, 4, 18, 10, STN); R.box(b, 0, 2, 22, 3, [150, 148, 156]); R.flat(b, 4, 2, 14, 1, [150, 24, 34]); R.put(b, 6, 0, [255, 220, 120]); R.put(b, 6, 1, [226, 220, 200]); R.put(b, 15, 0, [255, 220, 120]); R.put(b, 15, 1, [226, 220, 200]); }],
    stalagmite: [10, 16, function (b, r) { R.caps(b, 5, 15, 5 + r.int(-1, 1), r.int(1, 6), 4, 0.5, [74, 68, 84]); }],
    stalactite: [10, 18, function (b, r) { R.caps(b, 5, 0, 5 + r.int(-1, 1), r.int(9, 17), 4, 0.5, [70, 64, 80]); }],
    roots: [16, 16, function (b, r) { for (var i = 0; i < 4; i++) R.line(b, 2 + i * 4, 0, r.int(0, 15), r.int(6, 15), [80, 60, 40]); }],
    crystal: [12, 16, function (b, r) { var c = r.pick([[90, 220, 255], [230, 100, 255], [120, 255, 170]]); for (var i = 0; i < 3; i++) { var t = r.int(1, 8); R.caps(b, 2 + i * 4, 15, 2 + i * 4 + r.int(-1, 1), t, 1.8, 0.5, c); R.put(b, 2 + i * 4, t, [255, 255, 255]); } }],
    mushroom: [8, 8, function (b, r) { var c = r.pick([[120, 255, 160], [200, 140, 255], [200, 60, 50]]); R.box(b, 3, 4, 2, 4, [220, 216, 200]); R.ell(b, 4, 3, 3.5, 2.2, c); R.put(b, 3, 2, [255, 255, 255]); }],
    rock: [16, 10, function (b, r) { var c = [108 + r.int(-12, 10), 104, 102]; R.ell(b, 8, 7, 7, 3.5, c); R.ell(b, 5, 5, 3.5, 3, c); }],
    tree: [44, 70, function (b, r) { R.caps(b, 22, 69, 21, 34, 3.2, 2.2, [84, 58, 36]); R.line(b, 21, 46, 14, 36, [84, 58, 36]); var g = [40 + r.int(0, 20), 96 + r.int(0, 30), 42]; R.ell(b, 13, 28, 10, 9, mix(g, DK, 0.2)); R.ell(b, 31, 26, 11, 10, mix(g, DK, 0.1)); R.ell(b, 22, 16, 14, 13, g); for (var i = 0; i < 30; i++) R.put(b, r.int(6, 38), r.int(4, 34), g, 0.7 + r() * 0.7, 0.8); }],
    pine: [30, 70, function (b, r) { R.box(b, 14, 56, 3, 14, [70, 48, 30]); var g = [28, 74 + r.int(0, 16), 52]; for (var l = 0; l < 5; l++) R.caps(b, 15, 4 + l * 10, 15, 14 + l * 10, 1, 5 + l * 2.2, g); }],
    bush: [18, 11, function (b, r) { var g = [46, 100 + r.int(0, 24), 48]; R.ell(b, 5, 7, 5, 4, g); R.ell(b, 12, 6, 6, 5, g); if (r.chance(0.4)) { R.put(b, 6, 5, [220, 60, 80]); R.put(b, 12, 4, [220, 60, 80]); } }],
    reeds: [12, 16, function (b, r) { for (var i = 0; i < 6; i++) { var x = 1 + i * 2, t = r.int(0, 8); R.line(b, x, 15, x + r.int(-1, 1), t, [80, 120, 60]); if (r.chance(0.5)) R.flat(b, x, t, 1, 3, [110, 76, 40]); } }],
    tent: [34, 24, function (b, r) { var c = r.pick([[140, 110, 70], [120, 60, 50], [70, 90, 110]]); for (var y = 0; y < 22; y++) { var hw = 1 + y * 0.72; R.flat(b, Math.round(17 - hw), 2 + y, Math.round(hw * 2), 1, c, 1.15 - y * 0.012); } R.flat(b, 15, 12, 4, 12, [20, 16, 14]); R.box(b, 16, 0, 1, 3, WD); }],
    stall: [34, 28, function (b, r) { var a = r.pick([[190, 50, 50], [60, 100, 180], [200, 160, 50]]); R.box(b, 1, 8, 2, 20, WD); R.box(b, 31, 8, 2, 20, WD); for (var i = 0; i < 34; i++) R.flat(b, i, 1, 1, 7, (i >> 2) % 2 ? a : [232, 224, 208]); R.flat(b, 0, 8, 34, 1, a, 0.6); R.box(b, 1, 18, 32, 5, WD); for (var k = 0; k < 6; k++) R.box(b, 4 + k * 5, 15, 3, 3, r.pick([[210, 60, 50], [224, 190, 60], [60, 180, 190], [110, 190, 80]])); }],
    fence: [20, 12, function (b) { for (var i = 0; i < 4; i++) R.box(b, 1 + i * 6, 0, 2, 12, WD); R.flat(b, 0, 3, 20, 1, WD, 1.2); R.flat(b, 0, 8, 20, 1, WD, 0.9); }],
    crop: [8, 14, function (b, r) { var t = r.int(1, 5); R.line(b, 4, 13, 4, t, [120, 150, 50]); R.flat(b, 3, t, 3, 3, [220, 190, 80]); R.put(b, 2, t + 5, [120, 150, 50]); R.put(b, 6, t + 7, [120, 150, 50]); }],
    well: [18, 20, function (b) { R.box(b, 1, 10, 16, 10, STN); R.box(b, 2, 0, 2, 10, WD); R.box(b, 14, 0, 2, 10, WD); R.flat(b, 1, 0, 16, 2, [110, 40, 34]); R.line(b, 9, 2, 9, 9, [200, 190, 160]); R.flat(b, 3, 11, 12, 1, [30, 60, 100]); }],
    grave: [10, 13, function (b) { R.caps(b, 5, 4, 5, 12, 4, 4, STN); R.flat(b, 4, 4, 2, 5, DK); R.flat(b, 3, 6, 4, 1, DK); }],
    cage: [20, 26, function (b) { R.box(b, 0, 0, 20, 3, [80, 80, 92]); R.box(b, 0, 23, 20, 3, [80, 80, 92]); for (var i = 0; i < 6; i++) R.flat(b, 1 + i * 3.5, 3, 1, 20, [130, 130, 144]); }],
    anvil: [14, 10, function (b) { R.box(b, 0, 0, 14, 4, [70, 72, 84]); R.box(b, 4, 4, 6, 3, [60, 62, 72]); R.box(b, 2, 7, 10, 3, [70, 72, 84]); }],
    forge: [20, 20, function (b) { R.box(b, 0, 6, 20, 14, [84, 70, 66]); R.flat(b, 4, 10, 12, 7, [30, 14, 10]); R.flat(b, 5, 13, 10, 4, [255, 120, 30]); R.flat(b, 7, 14, 6, 2, [255, 220, 120]); R.box(b, 7, 0, 6, 6, [70, 60, 58]); }],
    weaponrack: [20, 22, function (b) { R.box(b, 0, 0, 2, 22, WD); R.box(b, 18, 0, 2, 22, WD); R.flat(b, 0, 5, 20, 1, WD, 1.2); R.flat(b, 0, 16, 20, 1, WD); R.line(b, 5, 0, 5, 16, ST); R.line(b, 10, 1, 10, 16, ST); R.line(b, 15, 0, 15, 16, [170, 174, 190]); R.box(b, 9, 0, 3, 3, ST); }],
    treasure: [22, 9, function (b, r) { R.ell(b, 11, 7, 10, 3.5, GD); R.ell(b, 8, 4, 5, 3, GD); for (var i = 0; i < 6; i++) R.put(b, r.int(3, 19), r.int(2, 7), r.pick([[230, 50, 70], [70, 140, 255], [90, 240, 130], [255, 255, 255]])); }],
    campfire: [14, 8, function (b) { R.line(b, 1, 7, 12, 4, WD); R.line(b, 1, 4, 12, 7, [90, 60, 36]); R.ell(b, 7, 7, 6, 1, [60, 56, 60]); }],
    snowdrift: [22, 6, function (b) { R.ell(b, 11, 5, 10, 3.5, [232, 238, 246]); R.ell(b, 6, 4, 5, 2.5, [240, 244, 250]); }],
    cart: [30, 18, function (b) { R.box(b, 2, 4, 24, 8, WD); R.line(b, 26, 8, 30, 12, WD); R.ell(b, 8, 13, 4, 4, [70, 50, 34]); R.ell(b, 20, 13, 4, 4, [70, 50, 34]); R.put(b, 8, 13, ST); R.put(b, 20, 13, ST); }],
    sign: [10, 18, function (b) { R.box(b, 4, 6, 2, 12, WD); R.box(b, 0, 0, 10, 7, [140, 104, 60]); R.flat(b, 2, 2, 6, 1, DK); R.flat(b, 2, 4, 4, 1, DK); }],
    scaffold: [24, 40, function (b) { R.box(b, 1, 0, 2, 40, WD); R.box(b, 21, 0, 2, 40, WD); R.flat(b, 0, 10, 24, 2, WD, 1.2); R.flat(b, 0, 26, 24, 2, WD); R.line(b, 2, 12, 21, 26, [90, 64, 40]); R.line(b, 21, 12, 2, 26, [90, 64, 40]); }],
    chest: [16, 12, function (b) { R.box(b, 0, 4, 16, 8, [110, 72, 36]); R.box(b, 0, 0, 16, 5, [140, 94, 46]); R.flat(b, 0, 5, 16, 1, GD); R.box(b, 7, 4, 2, 4, GD); R.put(b, 7, 6, DK); }],
    chestopen: [16, 14, function (b) { R.box(b, 0, 6, 16, 8, [110, 72, 36]); R.box(b, 0, 0, 16, 3, [140, 94, 46]); R.flat(b, 1, 6, 14, 2, [20, 14, 10]); }],
    lever: [8, 12, function (b) { R.box(b, 1, 9, 6, 3, STN); R.line(b, 4, 9, 6, 2, ST); R.ell(b, 6, 2, 1.5, 1.5, [220, 50, 50]); }],
    leveron: [8, 12, function (b) { R.box(b, 1, 9, 6, 3, STN); R.line(b, 4, 9, 2, 2, ST); R.ell(b, 2, 2, 1.5, 1.5, [60, 230, 90]); }],
    housefront: [70, 60, function (b, r) { var c = r.pick([[170, 150, 120], [150, 130, 110], [130, 120, 124], [160, 140, 100]]), rf = r.pick([[120, 50, 40], [70, 70, 90], [90, 70, 50]]); R.flat(b, 0, 16, 70, 44, c, 0.86); for (var y = 0; y < 16; y++) R.flat(b, y < 4 ? 8 - y * 2 : 0, y, 70 - (y < 4 ? 16 - y * 4 : 0), 1, rf, 1.1 - (y % 3) * 0.12); R.flat(b, 0, 16, 2, 44, [84, 58, 36]); R.flat(b, 68, 16, 2, 44, [84, 58, 36]); R.flat(b, 0, 36, 70, 2, [84, 58, 36]); for (var i = 0; i < 2; i++) { R.box(b, 10 + i * 36, 22, 12, 10, [70, 50, 34]); R.flat(b, 12 + i * 36, 24, 8, 6, r.chance(0.5) ? [255, 210, 110] : [20, 24, 40]); } }],
    shack: [50, 40, function (b, r) { for (var i = 0; i < 6; i++) R.flat(b, i * 8 + r.int(0, 2), 10 + r.int(0, 4), 8, 30, r.pick([[110, 84, 56], [90, 70, 50], [120, 100, 80], [80, 80, 86]]), 0.8 + r() * 0.3); R.flat(b, 0, 8, 50, 3, [70, 70, 80]); R.flat(b, 18, 22, 10, 18, [20, 16, 14]); }]
  };
  var cache = {};
  Art.prop = function (id, v) {
    var k = id + (v || 0), c = cache[k]; if (c) return c;
    var p = PROPS[id]; if (!p) return null; var b = R.buf(p[0], p[1]); p[2](b, COY.RNG(COY.hashStr(k))); if (id !== 'housefront' && id !== 'shack') R.outline(b);
    return (cache[k] = R.toCanvas(b));
  };
  Art.PROP_LIGHT = { torch: [255, 150, 60, 6], lamp: [255, 220, 150, 7], vat: [120, 240, 160, 3], terminal: [80, 255, 130, 2.5], crystal: [120, 220, 255, 3.5], mushroom: [140, 255, 170, 2], forge: [255, 140, 50, 7], campfire: [255, 150, 60, 7], window: [150, 160, 220, 2.5] };
  Art.PROP_BREAK = { crate: 1, barrel: 1 };

  // ------------------------------------------------------------------ item icons (12x12), coloured by the item's shuffled appearance
  function hexc(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var icons = {};
  Art.icon = function (it, run) {
    var def = D.ITEMS[it.k], cls = def.cls, app = run && run.app[it.k], key = it.k + (it.lit ? 'L' : ''), c = icons[key + (app && app.n ? '|' + app.n : '')]; if (c) return c;
    var b = R.buf(12, 12), col = app && app.col ? hexc(app.col) : [180, 180, 190], h = COY.hashStr(app && app.n ? app.n : it.k);
    switch (cls) {
      case 'potion': R.flat(b, 5, 1, 2, 2, [210, 210, 220]); R.flat(b, 4, 3, 4, 1, [150, 110, 70]); R.ell(b, 5.5, 8, 3.6, 3.4, col); R.put(b, 4, 6, [255, 255, 255]); break;
      case 'scroll': R.box(b, 2, 3, 8, 7, [226, 214, 176]); R.caps(b, 2, 3, 9, 3, 1.2, 1.2, [200, 186, 150]); R.flat(b, 4, 6, 4, 1, [90, 60, 40]); R.flat(b, 4, 8, 3, 1, [90, 60, 40]); R.put(b, 8, 9, [190, 30, 30]); break;
      case 'wand': R.line(b, 2, 10, 9, 3, [[118, 84, 48], [226, 222, 200], [130, 130, 140], [160, 220, 240], [190, 120, 70], [30, 26, 34]][h % 6]); R.put(b, 10, 2, [255, 255, 180]); R.put(b, 9, 1, [255, 255, 255]); break;
      case 'ring': R.ell(b, 6, 7, 3.4, 3.4, [236, 196, 70]); R.flat(b, 5, 6, 3, 3, [0, 0, 0], 1, 0); b.d.fill(0, (6 * 12 + 5) * 4, (6 * 12 + 8) * 4); b.d.fill(0, (7 * 12 + 5) * 4, (7 * 12 + 8) * 4); b.d.fill(0, (8 * 12 + 5) * 4, (8 * 12 + 8) * 4); R.put(b, 6, 3, [[90, 220, 150], [240, 240, 255], [30, 30, 40], [255, 120, 140], [200, 50, 50]][h % 5]); break;
      case 'amulet': R.line(b, 3, 1, 6, 6, [200, 200, 210]); R.line(b, 9, 1, 6, 6, [200, 200, 210]); R.ell(b, 6, 8, 2.6, 2.6, [[236, 196, 70], [150, 220, 255], [220, 100, 255]][h % 3]); break;
      case 'food': if (it.k === 'apple') { R.ell(b, 6, 7, 3.2, 3.2, [200, 40, 40]); R.put(b, 6, 3, [80, 140, 60]); } else if (it.k === 'fish' || it.k === 'goldcarp') { R.ell(b, 5, 6, 4, 2.2, it.k === 'fish' ? [130, 160, 190] : [255, 210, 70]); R.line(b, 9, 6, 11, 4, [100, 130, 160]); R.line(b, 9, 6, 11, 8, [100, 130, 160]); R.put(b, 3, 5, [10, 10, 10]); } else if (it.k === 'meat') { R.ell(b, 6, 6, 4, 3, [170, 60, 60]); R.put(b, 10, 9, [240, 240, 230]); R.put(b, 9, 8, [240, 240, 230]); } else if (it.k === 'mushroom') { R.box(b, 5, 6, 2, 5, [220, 216, 200]); R.ell(b, 6, 5, 4, 2.4, [200, 60, 200]); } else if (it.k === 'cheese') { R.box(b, 2, 5, 8, 5, [240, 200, 70]); R.put(b, 4, 7, [200, 160, 40]); R.put(b, 7, 6, [200, 160, 40]); } else { R.ell(b, 6, 7, 4.6, 3, [190, 140, 80]); R.line(b, 4, 5, 5, 7, [140, 96, 50]); R.line(b, 7, 5, 8, 7, [140, 96, 50]); } break;
      case 'gem': var gc = { red: [230, 40, 60], blue: [60, 110, 250], green: [50, 220, 110], white: [240, 246, 255] }[def.look]; R.ell(b, 6, 6, 3.4, 3.4, gc); R.put(b, 5, 4, [255, 255, 255]); break;
      case 'book': R.box(b, 2, 2, 8, 9, [[110, 30, 40], [40, 50, 110], [60, 90, 50], [90, 60, 110]][h % 4]); R.flat(b, 3, 3, 1, 7, [226, 214, 176]); R.put(b, 6, 6, [236, 196, 70]); break;
      case 'rune': R.ell(b, 6, 6, 4, 4, [110, 108, 120]); R.line(b, 5, 3, 7, 6, [120, 240, 255]); R.line(b, 7, 6, 5, 9, [120, 240, 255]); break;
      case 'key': R.ell(b, 3, 6, 2, 2, [236, 196, 70]); R.flat(b, 5, 6, 6, 1, [236, 196, 70]); R.put(b, 9, 7, [236, 196, 70]); R.put(b, 10, 7, [236, 196, 70]); break;
      case 'ammo': R.line(b, 2, 10, 10, 2, [150, 110, 60]); R.put(b, 10, 2, [220, 220, 230]); R.put(b, 2, 9, [230, 230, 230]); break;
      case 'armor': if (def.slot === 'shield') R.ell(b, 6, 6, 4, 5, [130, 100, 60]); else if (def.slot === 'head') { R.ell(b, 6, 6, 4, 4, [160, 164, 180]); R.flat(b, 2, 7, 8, 4, [0, 0, 0], 1, 0); b.d.fill(0, (8 * 12) * 4); } else if (def.slot === 'feet') { R.box(b, 3, 3, 3, 7, [90, 64, 40]); R.box(b, 3, 8, 6, 2, [90, 64, 40]); } else if (def.slot === 'hands') R.ell(b, 6, 6, 3, 4, [120, 90, 60]); else if (def.slot === 'cloak') R.caps(b, 6, 2, 6, 10, 2, 4.5, [50, 46, 64]); else { R.box(b, 3, 2, 6, 9, def.ac >= 4 ? [160, 164, 180] : [120, 86, 50]); R.box(b, 1, 2, 2, 4, def.ac >= 4 ? [160, 164, 180] : [120, 86, 50]); R.box(b, 9, 2, 2, 4, def.ac >= 4 ? [160, 164, 180] : [120, 86, 50]); } break;
      case 'tool': if (it.k === 'torch' || it.k === 'lantern') { R.box(b, 5, 5, 2, 6, [118, 84, 48]); R.ell(b, 6, 3, 2, 2.4, it.lit ? [255, 180, 60] : [70, 60, 50]); } else if (it.k === 'lockpick' || it.k === 'skeletonkey') { R.line(b, 2, 9, 9, 2, [190, 190, 200]); R.put(b, 10, 2, [190, 190, 200]); R.put(b, 9, 1, [190, 190, 200]); } else if (it.k === 'bandage') R.box(b, 2, 4, 8, 5, [236, 232, 220]); else if (it.k === 'rod' || it.k === 'legendrod') { R.line(b, 1, 10, 10, 1, it.k === 'rod' ? [150, 120, 70] : [255, 220, 90]); R.line(b, 10, 1, 10, 7, [220, 220, 230]); } else R.box(b, 2, 4, 8, 6, [110, 84, 60]); break;
      default: var wd = { blunt: [118, 84, 48], pierce: [196, 200, 214], slash: [196, 200, 214] }[def.dt] || [150, 150, 150]; if (def.ranged) { R.line(b, 3, 1, 6, 6, [118, 84, 48]); R.line(b, 6, 6, 3, 11, [118, 84, 48]); R.line(b, 3, 1, 3, 11, [220, 220, 210]); } else { R.line(b, 2, 10, 9, 3, wd); R.line(b, 3, 10, 10, 3, wd); if (def.dt === 'blunt') R.ell(b, 9, 3, 2, 2, [150, 150, 160]); R.put(b, 2, 10, [236, 196, 70]); }
    }
    R.outline(b); return (icons[key + (app && app.n ? '|' + app.n : '')] = R.toCanvas(b));
  };
})(typeof window !== 'undefined' ? window : globalThis);
