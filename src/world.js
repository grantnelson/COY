/* CRIMES OF YORE — world.js: the ascent, as generated floors you walk freely in any direction.
   The dungeon, keep, barracks and cavern are 100 floors below the surface (D.FLOORS); the bazaar and the
   kingdom are the surface. Floors are joined by ladders, stairs and gates; side areas open off them; and
   hidden trapdoors (D.HIDDEN) link far-apart areas for those who search. Every floor is generated from
   the seed the first time you set foot on it, then persists. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, Art = COY.art, R3 = COY.r3;
  COY.TW = 32; COY.TH = 16;
  D.FLOORS = { cells: 7, torture: 7, pit: 7, lab: 7, overseer: 7, cellar: 6, k_halls: 6, fancy: 6, b_halls: 5, workshop: 5, fields: 5, passage: 4, chamber: 5, pitch: 4, canyon: 5, temple: 5, encamp: 4, den: 5,
    closet: 1, tunnel: 3, royal: 2, throne: 1, trove: 1, arsenal: 2, goblin: 2, dwarf: 2, merchant: 1, bank: 2 };            // surface areas: one great floor each
  D.UNDER = D.MAIN.filter(function (id) { return D.AREA[id].act !== 'bazaar' && D.AREA[id].act !== 'kingdom'; });
  D.HIDDEN = [['cells#3', 'pit#2'], ['torture#5', 'lab#1'], ['overseer#2', 'k_halls#1'], ['cellar#4', 'b_halls#2'], ['passage#1', 'den#3'], ['chamber#2', 'moat#0'], ['bank#1', 'trove#0'], ['temple#3', 'hedge#0'], ['pitch#2', 'forest#0'], ['dwarf#1', 'workshop#3'], ['closet#0', 'tunnel#0']];
  D.floorsOf = function (id) { return D.FLOORS[id] || 1; };
  D.depthOf = function (fid) { var a = fid.split('#')[0], i = +fid.split('#')[1], n = 0, k; if (D.UNDER.indexOf(a) < 0 && D.AREA[a] && !D.AREA[a].out && D.MAIN.indexOf(a) < 0) { var par = D.MAIN[Math.min(D.MAIN.length - 1, D.tier(a))]; return D.UNDER.indexOf(par) >= 0 ? D.depthOf(par + '#' + Math.min(i, D.floorsOf(par) - 1)) : 0; } for (k = 0; k < D.UNDER.length; k++) { if (D.UNDER[k] === a) return 100 - (n + i); n += D.floorsOf(D.UNDER[k]); } return 0; };   // floors still above you; 0 = surface
  var STYLEG = { jail: ['flag', 'dirt', 'cobble'], wood: ['plank', 'flag', 'plank'], tunnel: ['dirt', 'cave', 'rough'], pit: ['mud', 'cave', 'rough'], lab: ['plate', 'flag', 'plate'], keep: ['marble', 'carpet', 'cobble'], barracks: ['plank', 'flag', 'plank'], yard: ['grass', 'dirt', 'cobble'], cave: ['cave', 'mud', 'rough'], canyon: ['sand', 'cave', 'rough'], temple: ['flag', 'moss', 'cobble'], dwarf: ['flag', 'plate', 'cobble'],
    field: ['grass', 'drygrass', 'rough'], town: ['cobble', 'dirt', 'cobble'], alley: ['cobble', 'mud', 'cobble'], market: ['sand', 'cobble', 'cobble'], shop: ['plank', 'carpet', 'plank'], cafe: ['plank', 'flag', 'plank'], moat: ['grass', 'mud', 'cobble'], maze: ['grass', 'moss', 'soft'], farm: ['crop', 'dirt', 'plank'], shanty: ['mud', 'dirt', 'plank'], hills: ['drygrass', 'grass', 'rough'], forest: ['grass', 'moss', 'rough'], palace: ['marble', 'grass', 'cobble'] };
  var ROOMS = COY.ROOMS = { cell: { props: ['bones', 'chains'], loot: 0.3, foe: 0.15, prisoner: 0.4, bars: 1 }, guardroom: { props: ['table', 'weaponrack', 'bed'], loot: 0.8, foe: 0.9 }, rackroom: { props: ['rack', 'maiden', 'chains'], loot: 0.5, foe: 0.6, prisoner: 0.4 }, oubliette: { props: ['bones', 'bones', 'chains'], loot: 0.9, foe: 0.3, trap: 1 },
    store: { props: ['crate', 'crate', 'barrel', 'shelf'], loot: 1.6, foe: 0.25 }, nook: { props: ['bones', 'rock'], loot: 0.7, foe: 0.3 }, bedroom: { props: ['bed', 'table', 'bookshelf'], loot: 1.0, foe: 0.4, chest: 0.6 }, office: { props: ['table', 'bookshelf', 'shelf'], loot: 1.0, foe: 0.4, chest: 0.4 }, cage: { props: ['cage', 'bones'], loot: 0.2, prisoner: 0.6, bars: 1 },
    vatroom: { props: ['vat', 'vat', 'terminal'], loot: 1.0, foe: 0.6 }, reactor: { props: ['terminal', 'vat', 'crystal'], loot: 1.4, foe: 0.7 }, antechamber: { props: ['banner', 'statue'], loot: 0.6, foe: 0.8 }, boudoir: { props: ['bed', 'table', 'banner'], loot: 1.2, chest: 0.8 }, gallery: { props: ['statue', 'statue', 'banner'], loot: 0.8, foe: 0.5 },
    chapel: { props: ['banner', 'pillar'], loot: 0.4, altar: 1 }, salon: { props: ['table', 'bookshelf', 'statue'], loot: 1.0, foe: 0.5, chest: 0.4 }, library: { props: ['bookshelf', 'bookshelf', 'table'], loot: 0.6, books: 1, foe: 0.3 }, caskroom: { props: ['cask', 'cask', 'barrel'], loot: 0.8, booze: 1, foe: 0.4 }, vault: { props: ['treasure', 'treasure'], loot: 2.5, chest: 1, trap: 1, foe: 0.5 },
    armory: { props: ['weaponrack', 'weaponrack', 'crate'], loot: 2.0, arms: 1, foe: 0.6 }, bunkroom: { props: ['bed', 'bed', 'crate'], loot: 0.7, foe: 0.8 }, mess: { props: ['table', 'table', 'cask'], loot: 0.6, food: 1, foe: 0.6 }, tent: { props: ['bed', 'crate'], loot: 0.8, foe: 0.5 }, shed: { props: ['crate', 'barrel'], loot: 0.9, foe: 0.2 },
    forge: { props: ['forge', 'anvil', 'weaponrack'], loot: 1.2, arms: 1, foe: 0.5 }, grotto: { props: ['crystal', 'mushroom', 'stalagmite'], loot: 1.0, foe: 0.4 }, shrine: { props: ['statue', 'pillar'], loot: 0.5, altar: 1 }, crypt: { props: ['grave', 'grave', 'bones'], loot: 1.2, foe: 0.8, trap: 1 }, lair: { props: ['bones', 'bones', 'bones'], loot: 1.2, foe: 1 },
    hovel: { props: ['bed', 'table', 'crate'], loot: 0.6, foe: 0.3 }, shopfront: { props: ['shelf', 'table', 'crate'], loot: 0.8, foe: 0.2 }, tavern: { props: ['table', 'cask', 'table'], loot: 0.5, food: 1, booze: 1, foe: 0.4 }, den: { props: ['crate', 'table', 'bed'], loot: 1.0, foe: 0.9 }, stallback: { props: ['crate', 'barrel', 'shelf'], loot: 1.0, foe: 0.2 },
    kitchen: { props: ['table', 'shelf', 'barrel'], loot: 0.5, food: 1 }, bower: { props: ['statue', 'bush'], loot: 0.5, foe: 0.4 }, barn: { props: ['cart', 'crate', 'barrel'], loot: 0.8, food: 1, foe: 0.4 }, cave: { props: ['stalagmite', 'bones'], loot: 1.0, foe: 0.7 } };
  var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];

  // ------------------------------------------------------------------ which ways lead off a floor
  COY.portalsFor = function (fid) {
    var a = fid.split('#')[0], i = +fid.split('#')[1], n = D.floorsOf(a), mi = D.MAIN.indexOf(a), out = [], surf = function (x) { return D.AREA[x] && D.AREA[x].out && D.floorsOf(x) === 1 && D.MAIN.indexOf(x) >= 0; };
    if (i > 0) out.push({ to: a + '#' + (i - 1), kind: 'down', at: 'start' });
    else if (mi > 0) { var pa = D.MAIN[mi - 1]; out.push({ to: pa + '#' + (D.floorsOf(pa) - 1), kind: surf(a) && surf(pa) ? 'gate' : 'down', at: 'start' }); }
    if (i < n - 1) out.push({ to: a + '#' + (i + 1), kind: 'up', at: 'end' });
    else if (mi >= 0) { var na = D.MAIN[mi + 1]; out.push({ to: na ? na + '#0' : 'FREE', kind: !na || (surf(a) && surf(na)) ? 'gate' : 'up', at: 'end', lock: D.MAIN_LOCK[a] || null }); }
    D.SIDES.forEach(function (e) {
      var pf = D.floorsOf(e[0]), from = e[0] + '#' + (D.MAIN.indexOf(e[0]) >= 0 ? Math.floor(pf / 2) : pf - 1), to = e[1] + '#' + (D.MAIN.indexOf(e[1]) >= 0 ? Math.floor(D.floorsOf(e[1]) / 2) : 0);
      if (fid === from) out.push({ to: to, kind: 'door', at: D.MAIN.indexOf(e[0]) >= 0 ? 'mid' : 'end', lock: e[3] });
      if (fid === to) out.push({ to: from, kind: 'door', at: D.MAIN.indexOf(e[1]) >= 0 ? 'mid' : 'start' });
    });
    D.HIDDEN.forEach(function (h) { if (h[0] === fid) out.push({ to: h[1], kind: 'secret', at: 'mid', lock: 'secret' }); if (h[1] === fid) out.push({ to: h[0], kind: 'secret', at: 'mid', lock: 'secret' }); });
    return out;
  };

  function Floor(id, def, n, seed) { this.id = id; this.area = id.split('#')[0]; this.idx = +id.split('#')[1]; this.def = def; this.n = n; this.seed = seed; var s = n * n;
    this.wall = new Uint8Array(s); this.ground = new Uint8Array(s); this.seen = new Uint8Array(s); this.vis = new Uint8Array(s); this.block = new Uint8Array(s); this.water = new Uint8Array(s); this.room = new Uint8Array(s);
    this.props = []; this.objs = []; this.traps = []; this.items = []; this.gold = []; this.lights = []; this.doors = {}; this.portals = []; this.spawn = { foes: [], npcs: [] }; this.prisoners = 0; this.q = new Int32Array(s); this.field = new Int16Array(s); this.field2 = new Int16Array(s); this.d0 = new Int16Array(s); this.visList = []; }
  Floor.prototype.solid = function (x, y) { if (x < 0 || y < 0 || x >= this.n || y >= this.n) return true; var i = y * this.n + x; if (this.wall[i] || this.block[i]) return true; var d = this.doors[i]; return !!(d && d.state !== 'open'); };
  Floor.prototype.opaque = function (x, y) { if (x < 0 || y < 0 || x >= this.n || y >= this.n) return true; var i = y * this.n + x; if (this.wall[i]) return true; var d = this.doors[i]; return !!(d && d.state !== 'open' && !d.bars); };
  Floor.prototype.free = function (x, y, r) { r = r || 0.3; return !(this.solid(Math.floor(x - r), Math.floor(y - r)) || this.solid(Math.floor(x + r), Math.floor(y - r)) || this.solid(Math.floor(x - r), Math.floor(y + r)) || this.solid(Math.floor(x + r), Math.floor(y + r))); };
  Floor.prototype.inWater = function (x, y) { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < this.n && y < this.n && this.water[y * this.n + x] > 0; };
  Floor.prototype.nearWater = function (x, y, r) { var R = Math.ceil(r); for (var j = -R; j <= R; j++) for (var i = -R; i <= R; i++) if (i * i + j * j <= r * r && this.inWater(x + i, y + j)) return { x: Math.floor(x + i) + 0.5, y: Math.floor(y + j) + 0.5 }; return null; };
  Floor.prototype.bfs = function (sx, sy, out, maxD, pass) { // 8-way distance field without corner cutting. pass(d): treat this door as open
    /* v0.39: what is solid is written down once, in a flat table, before the flood; the flood then reads the table. It used to ask about every tile up to
       twenty-four times through three function calls and a door lookup, which made one click on an open field cost most of a frame. The field is the same field. */
    var n = this.n, q = this.q, head = 0, tail = 0, s = n * n, S = this._sol && this._sol.length === s ? this._sol : (this._sol = new Uint8Array(s)), wall = this.wall, block = this.block, doors = this.doors, i, k; out.fill(-1); sx = Math.floor(sx); sy = Math.floor(sy); if (sx < 0 || sy < 0 || sx >= n || sy >= n) return out;
    for (i = 0; i < s; i++) S[i] = wall[i] | block[i]; for (k in doors) { var dr = doors[k]; if (dr && dr.state !== 'open' && !S[k]) S[k] = pass && pass(dr) ? 0 : 1; }
    q[tail++] = sy * n + sx; out[sy * n + sx] = 0; maxD = maxD || 32000;
    while (head < tail) { var c = q[head++], cx = c % n, cy = (c - cx) / n, cd = out[c]; if (cd >= maxD) continue;
      for (var d = 0; d < 8; d++) { var nx = cx + DX[d], ny = cy + DY[d]; if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue; i = ny * n + nx; if (S[i] || out[i] !== -1) continue; if (d > 3 && (S[cy * n + nx] || S[ny * n + cx])) continue; out[i] = cd + 1; q[tail++] = i; } }
    return out;
  };
  Floor.prototype.descend = function (field, x, y) {
    var n = this.n, tx = Math.floor(x), ty = Math.floor(y), best = -1, bd = 32000; if (tx < 0 || ty < 0 || tx >= n || ty >= n) return null; var here = field[ty * n + tx]; if (here === 0) return null; if (here > 0) bd = here;
    for (var d = 0; d < 8; d++) { var nx = tx + DX[d], ny = ty + DY[d]; if (this.solid(nx, ny)) continue; if (d > 3 && (this.solid(tx + DX[d], ty) || this.solid(tx, ty + DY[d]))) continue; var v = field[ny * n + nx]; if (v >= 0 && v < bd) { bd = v; best = d; } }
    if (best < 0) return null; var gx = tx + DX[best] + 0.5 - x, gy = ty + DY[best] + 0.5 - y, l = Math.sqrt(gx * gx + gy * gy) || 1; return { x: gx / l, y: gy / l };
  };
  /* v0.59: is the way from one point to the next shut? By a wall where it lands, or by two walls meeting at the corner it crosses. For anything that flies in small steps */
  Floor.prototype.shutTo = function (x0, y0, x1, y1) { var ax = Math.floor(x0), ay = Math.floor(y0), bx = Math.floor(x1), by = Math.floor(y1); if (this.opaque(bx, by)) return true; return ax !== bx && ay !== by && this.opaque(bx, ay) && this.opaque(ax, by); };
  Floor.prototype.los = function (x0, y0, x1, y1) {
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.floor(x1); y1 = Math.floor(y1); var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    /* v0.59: a step that goes cornerwise between two walls goes through no gap at all, and is stopped. It used to pass: you could see, and shoot, through the point where two walls met at their corners. The one thing still seen that way is the wall in the corner itself */
    for (var g = 0; g < 90; g++) { if (x0 === x1 && y0 === y1) return true; var e2 = 2 * err, px = x0, py = y0; if (e2 > -dy) { err -= dy; x0 += sx; } if (e2 < dx) { err += dx; y0 += sy; } if (x0 !== px && y0 !== py && this.opaque(x0, py) && this.opaque(px, y0)) return x0 === x1 && y0 === y1 && this.opaque(x0, y0); if (x0 === x1 && y0 === y1) return true; if (this.opaque(x0, y0)) return false; }
    return false;
  };
  Floor.prototype.reveal = function (px, py, r) {
    var n = this.n, i, x, y, cx = Math.floor(px), cy = Math.floor(py), R = Math.ceil(r), list = this.visList; for (i = 0; i < list.length; i++) this.vis[list[i]] = 0; list.length = 0;
    for (y = cy - R; y <= cy + R; y++) for (x = cx - R; x <= cx + R; x++) { if (x < 0 || y < 0 || x >= n || y >= n) continue; var dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > r * r) continue; if (this.los(cx, cy, x, y)) { this.vis[y * n + x] = 1; this.seen[y * n + x] = 1; list.push(y * n + x); } }
    this.fogDirty = true;
  };
  Floor.prototype.sees = function (x, y) { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < this.n && y < this.n && this.vis[y * this.n + x] === 1; };
  Floor.prototype.randSpot = function (rng, minD) { for (var t = 0; t < 400; t++) { var x = rng.int(2, this.n - 3), y = rng.int(2, this.n - 3), i = y * this.n + x; if (this.d0[i] >= (minD || 0) && !this.solid(x, y) && !this.water[i] && !this.room[i]) return { x: x + 0.5, y: y + 0.5 }; } return { x: this.start.x, y: this.start.y }; };
  Floor.prototype.portalTo = function (fid) { for (var i = 0; i < this.portals.length; i++) if (this.portals[i].to === fid) return this.portals[i]; return null; };

  // ------------------------------------------------------------------ generate one floor
  D.FLOOR_SCALE = 1.0;
  COY.genFloor = function (run, fid) {
    var aid = fid.split('#')[0], idx = +fid.split('#')[1], def = D.AREA[aid], style = Art.STYLE[def.style], sg = STYLEG[def.style] || STYLEG.jail, kind = /cave|tunnel|pit|canyon/.test(def.style) ? 'cave' : def.out && def.style !== 'alley' && def.style !== 'maze' ? 'open' : 'rooms', side = D.MAIN.indexOf(aid) < 0;
    var n = Math.round((side ? 44 : kind === 'open' ? 132 : kind === 'cave' ? 112 : 86) * D.FLOOR_SCALE), F, attempt, rng, i, x, y, k;
    for (attempt = 0; attempt < 10; attempt++) {
      var seed = COY.hashStr(run.seed + ':' + fid + ':' + attempt); rng = COY.RNG(seed); F = new Floor(fid, def, n, seed); F.tier = D.tier(aid); F.rng = rng; F.kind = kind;
      var rooms = [];
      if (kind === 'rooms' && def.plan && COY.PLANS && COY.PLANS[def.plan]) { rooms = COY.PLANS[def.plan](F, rng, n, idx) || [];   /* v0.61: a place with a plan of its own (src/cellars.js: the wine cellars are galleries, not rooms on a string) */
      } else if (kind === 'rooms') {
        F.wall.fill(1); var target = Math.round(n * n / 330);
        for (var t = 0; t < 500 && rooms.length < target; t++) { var rw = rng.int(6, 12), rh = rng.int(6, 11), rx = rng.int(2, n - rw - 3), ry = rng.int(2, n - rh - 3), okk = true; for (i = 0; i < rooms.length; i++) { var r = rooms[i]; if (rx < r.x + r.w + 3 && rx + rw + 3 > r.x && ry < r.y + r.h + 3 && ry + rh + 3 > r.y) { okk = false; break; } } if (okk) rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: rx + (rw >> 1), cy: ry + (rh >> 1) }); }
        rooms.forEach(function (r) { for (y = r.y; y < r.y + r.h; y++) for (x = r.x; x < r.x + r.w; x++) F.wall[y * n + x] = 0; });
        var link = function (a, b) { var x0 = a.cx, y0 = a.cy, x1 = b.cx, y1 = b.cy, xx, yy, hf = rng.chance(0.5), c = function (px, py) { if (px > 0 && py > 0 && px < n - 1 && py < n - 1) F.wall[py * n + px] = 0; }; for (xx = Math.min(x0, x1); xx <= Math.max(x0, x1) + 1; xx++) { c(xx, hf ? y0 : y1); c(xx, (hf ? y0 : y1) + 1); } for (yy = Math.min(y0, y1); yy <= Math.max(y0, y1) + 1; yy++) { c(hf ? x1 : x0, yy); c((hf ? x1 : x0) + 1, yy); } };
        var band = n / 3.2; rooms.sort(function (a, b) { var ba = Math.floor(a.cy / band), bb = Math.floor(b.cy / band); return ba !== bb ? ba - bb : (ba % 2 ? b.cx - a.cx : a.cx - b.cx); });   // the level winds: rooms strung in a long serpent, with one short cut
        for (i = 1; i < rooms.length; i++) link(rooms[i - 1], rooms[i]);
        if (rooms.length > 5) { var ra = rng.int(0, rooms.length - 4); link(rooms[ra], rooms[ra + 3]); }
      } else if (kind === 'cave') {
        var a = new Uint8Array(n * n), b = new Uint8Array(n * n); for (i = 0; i < n * n; i++) a[i] = rng() < 0.43 ? 1 : 0;
        for (var it = 0; it < 5; it++) { for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var c = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= n || yy >= n || a[yy * n + xx]) c++; } b[y * n + x] = c >= 5 ? 1 : 0; } var tmp = a; a = b; b = tmp; }
        for (i = 0; i < n * n; i++) F.wall[i] = a[i];
      } else { for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var e = COY.fbm(x * 0.05, y * 0.05, seed, 4); if (e > 0.66) F.wall[y * n + x] = 1; else if (e < 0.34 + (def.water || 0) * 0.16) F.water[y * n + x] = 1; } }
      for (i = 0; i < n; i++) { F.wall[i] = F.wall[(n - 1) * n + i] = F.wall[i * n] = F.wall[i * n + n - 1] = 1; F.water[i] = F.water[(n - 1) * n + i] = F.water[i * n] = F.water[i * n + n - 1] = 0; }
      if (def.water && kind === 'cave') for (i = 0; i < n * n; i++) if (!F.wall[i] && COY.fbm((i % n) * 0.07, ((i / n) | 0) * 0.07, seed + 5, 3) < 0.36) F.water[i] = 1;
      // largest open region becomes the floor; the rest is filled in
      var comp = new Int32Array(n * n), sizes = [0], cid = 0, bestC = 0;
      for (i = 0; i < n * n; i++) { if (comp[i] || F.wall[i]) continue; cid++; var head = 0, tail = 0, cnt = 0; F.q[tail++] = i; comp[i] = cid; while (head < tail) { var cc = F.q[head++]; cnt++; var cx = cc % n, cy = (cc - cx) / n; for (var d = 0; d < 4; d++) { var ni = (cy + DY[d]) * n + cx + DX[d]; if (!F.wall[ni] && !comp[ni]) { comp[ni] = cid; F.q[tail++] = ni; } } } sizes.push(cnt); if (cnt > sizes[bestC]) bestC = cid; }
      if (sizes[bestC] < n * n * 0.16 && attempt < 9) continue;
      for (i = 0; i < n * n; i++) if (!F.wall[i] && comp[i] !== bestC) F.wall[i] = 1;
      // start in a corner, exit as far away as walking allows
      var corner = rng.int(0, 3), gx = corner & 1 ? n - 6 : 6, gy = corner & 2 ? n - 6 : 6, bdist = 1e9, sx = 0, sy = 0;
      for (i = 0; i < n * n; i++) if (!F.wall[i] && !F.water[i]) { var ddx = (i % n) - gx, ddy = ((i / n) | 0) - gy, d2 = ddx * ddx + ddy * ddy; if (d2 < bdist) { bdist = d2; sx = i % n; sy = (i / n) | 0; } }
      F.start = { x: sx + 0.5, y: sy + 0.5 }; F.bfs(sx, sy, F.d0);
      var far = 0, ei = sy * n + sx; for (i = 0; i < n * n; i++) if (F.d0[i] > far && !F.water[i]) { far = F.d0[i]; ei = i; }
      if (far < n * 0.9 && attempt < 9) continue;
      F.end = { x: (ei % n) + 0.5, y: ((ei / n) | 0) + 0.5 }; F.pathLen = far; F.rooms = rooms; break;
    }
    // keep the true path clear of scenery
    var keep = new Uint8Array(n * n), ci = Math.floor(F.end.y) * n + Math.floor(F.end.x), guard = 0;
    while (F.d0[ci] > 0 && guard++ < 20000) { var px = ci % n, py = (ci - px) / n, nb = -1; for (k = -1; k <= 1; k++) for (var l = -1; l <= 1; l++) keep[(py + k) * n + px + l] = 1; for (var d3 = 0; d3 < 8; d3++) { var qx = px + DX[d3], qy = py + DY[d3]; if (F.solid(qx, qy)) continue; if (d3 > 3 && (F.solid(px + DX[d3], py) || F.solid(px, py + DY[d3]))) continue; if (F.d0[qy * n + qx] === F.d0[ci] - 1) { nb = qy * n + qx; break; } } if (nb < 0) break; ci = nb; }
    // ---- ground
    var G0 = R3.GIDS.indexOf(def.snow ? 'snow' : sg[0]), G1 = R3.GIDS.indexOf(def.snow ? 'ice' : sg[1]), GW = R3.GIDS.indexOf(def.style === 'lab' ? 'sludge' : def.snow ? 'ice' : 'water');
    for (i = 0; i < n * n; i++) { F.ground[i] = F.water[i] ? GW : COY.noise2((i % n) * 0.21, ((i / n) | 0) * 0.21, F.seed + 9) > 0.62 ? G1 : G0; if (def.snow && F.water[i]) F.water[i] = 0; }
    F.gcol = {}; [G0, G1, GW].forEach(function (g) { var c = R3.GROUND[R3.GIDS[g]][1]; F.gcol[g] = [c[0] + rng.int(-9, 9), c[1] + rng.int(-9, 9), c[2] + rng.int(-9, 9)]; });
    F.wkind = sg[2]; F.wcol = style.wc ? [style.wc[0] + rng.int(-9, 9), style.wc[1] + rng.int(-9, 9), style.wc[2] + rng.int(-9, 9)] : (def.style === 'maze' ? [40, 92, 48] : def.snow ? [170, 176, 190] : [104, 98, 92]); if (def.style === 'maze') F.wkind = 'soft';
    // ---- side chambers with a single door: cells, vaults, hovels, shrines
    var res = []; function reserved(x2, y2, r2) { for (var q = 0; q < res.length; q++) if (Math.abs(res[q][0] - x2) < r2 && Math.abs(res[q][1] - y2) < r2) return true; return false; }
    function prop(id, x2, y2, o) { var p = { id: id, v: rng.int(0, 2), x: x2, y: y2, rot: rng.int(0, 3) }; if (o) for (var q in o) p[q] = o[q]; F.props.push(p); if (R3.PROP_SOLID[id]) F.block[Math.floor(y2) * n + Math.floor(x2)] = 1; var lt = R3.PROP_LIGHT[id]; if (lt) F.lights.push({ x: x2, y: y2, r: lt[3], c: lt, warm: id === 'torch' || id === 'campfire' || id === 'forge', fire: id === 'torch' || id === 'campfire' }); return p; }
    var chambers = [], wantCh = Math.round((kind === 'open' ? 7 : 9) * Math.min(1.6, def.roomP) * (side ? 0.6 : 1));
    for (var tr = 0; tr < 900 && chambers.length < wantCh; tr++) {
      var dir = rng.int(0, 3), ox = DX[dir], oy = DY[dir], w = rng.int(4, 6), h = rng.int(4, 6), ax = rng.int(8, n - 9), ay = rng.int(8, n - 9), ai = ay * n + ax;
      if (kind === 'open') { // a free-standing building
        var okb = true; for (y = ay - 2; y <= ay + h + 1 && okb; y++) for (x = ax - 2; x <= ax + w + 1; x++) { var bi = y * n + x; if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || F.wall[bi] || F.water[bi] || F.room[bi] || keep[bi] || F.d0[bi] < 0) { okb = false; break; } } if (!okb) continue;
        for (y = ay - 1; y <= ay + h; y++) for (x = ax - 1; x <= ax + w; x++) { var edge = x === ax - 1 || y === ay - 1 || x === ax + w || y === ay + h; F.wall[y * n + x] = edge ? 1 : 0; F.room[y * n + x] = chambers.length + 1; if (!edge) F.ground[y * n + x] = R3.GIDS.indexOf('plank'); }
        var dxr = ax + (w >> 1), dyr = ay + h; F.wall[dyr * n + dxr] = 0; chambers.push({ x: ax, y: ay, w: w, h: h, dx: dxr, dy: dyr }); continue;
      }
      if (F.wall[ai] || F.d0[ai] < 0 || !F.wall[ai + oy * n + ox] || F.room[ai]) continue;   // a floor tile with wall beyond it
      var doorX = ax + ox, doorY = ay + oy, x0 = ox > 0 ? doorX + 1 : ox < 0 ? doorX - w : doorX - (w >> 1), y0 = oy > 0 ? doorY + 1 : oy < 0 ? doorY - h : doorY - (h >> 1), okc = true;
      for (y = y0 - 1; y <= y0 + h && okc; y++) for (x = x0 - 1; x <= x0 + w; x++) { if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1 || (!F.wall[y * n + x] && !(x === ax && y === ay))) { okc = false; break; } } if (!okc) continue;
      if (!F.wall[doorY * n + doorX - oy] && false) continue;
      for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) { F.wall[y * n + x] = 0; F.room[y * n + x] = chambers.length + 1; }
      F.wall[doorY * n + doorX] = 0; F.room[doorY * n + doorX] = chambers.length + 1; chambers.push({ x: x0, y: y0, w: w, h: h, dx: doorX, dy: doorY, vert: ox !== 0 });
    }
    chambers.forEach(function (c, ci2) {
      var kindR = rng.pick(def.rooms), rd = ROOMS[kindR] || ROOMS.nook, q = rng(), st = rd.bars ? (q < 0.7 ? 'locked' : 'open') : q < 0.5 ? 'open' : q < 0.84 ? 'locked' : 'secret';
      c.kind = kindR; c.def = rd; c.door = F.doors[c.dy * n + c.dx] = { x: c.dx, y: c.dy, state: st, found: st !== 'secret', bars: !!rd.bars, key: rd.bars ? 'cellkey' : null, pick: 2 + Math.floor(F.tier / 4) + (kindR === 'vault' ? 4 : 0), vert: c.vert };
      var spot = function () { for (var t2 = 0; t2 < 20; t2++) { var sx2 = rng.int(c.x, c.x + c.w - 1), sy2 = rng.int(c.y, c.y + c.h - 1); if (!F.block[sy2 * n + sx2] && !(Math.abs(sx2 - c.dx) + Math.abs(sy2 - c.dy) < 2)) return { x: sx2 + 0.5, y: sy2 + 0.5 }; } return { x: c.x + c.w / 2, y: c.y + c.h / 2 }; };
      rd.props.forEach(function (pid, pi) { if (rng.chance(0.8)) { var cxp = [c.x, c.x + c.w - 1][pi % 2], cyp = c.y + (pi >> 1) % c.h; if (Math.abs(cxp - c.dx) + Math.abs(cyp - c.dy) > 1 && !F.block[cyp * n + cxp]) prop(pid, cxp + 0.5, cyp + 0.5); } });
      if (rng.chance(0.4)) { var ts = spot(); if (!F.block[Math.floor(ts.y) * n + Math.floor(ts.x)] && c.w > 4) prop('torch', c.x + c.w - 0.5, c.y + c.h - 0.5); }
      var cls = rd.books ? 'book' : rd.arms ? (rng.chance(0.5) ? 'weapon' : 'armor') : rd.food ? 'food' : null, lm = rd.loot * (def.loot || 1); while (lm > 0) { if (rng() < lm) { var ls = spot(); F.items.push({ x: ls.x, y: ls.y, roll: cls && rng.chance(0.6) ? cls : (rd.booze && rng.chance(0.5) ? '=booze' : null) }); } lm--; }
      if (rd.chest && rng.chance(rd.chest)) { var cs = spot(); F.objs.push({ type: 'chest', x: cs.x, y: cs.y, locked: rng.chance(0.5), trapped: rng.chance(0.25), mimic: rng.chance(0.08 + (kindR === 'vault' ? 0.12 : 0)) }); }
      if (rd.altar) { var as = spot(); F.objs.push({ type: 'altar', x: as.x, y: as.y }); F.block[Math.floor(as.y) * n + Math.floor(as.x)] = 1; }
      if (rd.trap && rng.chance(0.7)) { var tp = spot(); F.traps.push({ x: tp.x, y: tp.y, type: rng.pick(['spike', 'dart', 'gas', 'rune']), found: false }); }
      var ps = spot();
      if (rd.prisoner && rng.chance(rd.prisoner)) { F.spawn.npcs.push({ id: 'prisoner', x: ps.x, y: ps.y, fixed: 1 }); F.prisoners++; c.door.state = 'locked'; c.door.found = true; c.door.bars = true; c.door.key = 'cellkey'; }
      else if (rd.foe && rng.chance(rd.foe)) F.spawn.foes.push({ id: rng.weighted(def.foes, function (f) { return f[1]; })[0], x: ps.x, y: ps.y, asleep: rng.chance(0.4) });
    });
    F.chambers = chambers; F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), F.d0, 0, function () { return true; });
    // ---- the ways off this floor
    var cand = []; for (i = 0; i < n * n; i++) if (F.d0[i] > 14 && !F.wall[i] && !F.water[i] && !F.room[i] && !F.doors[i]) cand.push(i);
    function farSpot(minD, maxD) { for (var t2 = 0; t2 < 300; t2++) { var c2 = cand[rng.int(0, cand.length - 1)]; if (c2 === undefined) break; var cx2 = c2 % n, cy2 = (c2 / n) | 0; if (F.d0[c2] >= minD && F.d0[c2] <= (maxD || 1e9) && !reserved(cx2, cy2, 4) && !F.block[c2]) { var open8 = true; for (var q = 0; q < 8; q++) if (F.wall[(cy2 + DY[q]) * n + cx2 + DX[q]]) open8 = false; if (open8 || t2 > 200) return { x: cx2 + 0.5, y: cy2 + 0.5 }; } } return null; }
    var boss = def.boss && idx === D.floorsOf(aid) - 1, last = idx === D.floorsOf(aid) - 1;
    COY.portalsFor(fid).forEach(function (p) {
      var pos = p.at === 'start' ? { x: F.start.x, y: F.start.y } : p.at === 'end' ? { x: F.end.x, y: F.end.y } : (farSpot(F.pathLen * 0.25, F.pathLen * 0.8) || farSpot(15));
      if (!pos) pos = { x: F.end.x, y: F.end.y };
      var o = { to: p.to, kind: p.kind, lock: p.lock || null, x: pos.x, y: pos.y, found: p.lock !== 'secret', open: !p.lock, type: 'portal' };
      if (p.at === 'end' && !p.lock && !side && p.to !== 'FREE') { var q = rng(); if (boss) o.lock = 'boss'; else if (q < 0.34) o.lock = 'lever'; else if (q < 0.48 && def.foes.some(function (f) { return /human|goblin/.test(D.FOES[f[0]].tags); })) o.lock = 'key'; if (o.lock) o.open = false; }
      if (p.at === 'end' && p.lock === 'boss') o.open = false;
      var key = [fid, p.to].sort().join('|'); if (run.world && run.world.unlocked[key]) { o.open = true; o.found = true; }
      F.portals.push(o); F.objs.push(o); res.push([Math.floor(pos.x), Math.floor(pos.y)]); if (p.at === 'end') F.exit = o;
    });
    res.push([Math.floor(F.start.x), Math.floor(F.start.y)]);
    if (F.exit && F.exit.lock === 'lever') { var lv = farSpot(F.pathLen * 0.3, F.pathLen * 0.85) || farSpot(10);
      if (lv && rng() < 0.8) { for (var lt = 0; lt < 14; lt++) { var l2 = farSpot(F.pathLen * 0.3, F.pathLen * 0.98); if (!l2) continue; var dOld = Math.abs(lv.x - F.exit.x) + Math.abs(lv.y - F.exit.y), dNew = Math.abs(l2.x - F.exit.x) + Math.abs(l2.y - F.exit.y); if (dNew >= 7 && dNew < dOld) lv = l2; } }   /* v0.16: four times in five the lever is the nearest of fifteen places to the hatch it opens (never right beside it) */ if (lv) { F.objs.push({ type: 'lever', x: lv.x, y: lv.y, portal: F.exit }); res.push([Math.floor(lv.x), Math.floor(lv.y)]); } else { F.exit.lock = null; F.exit.open = true; } }
    // ---- scenery and light
    var rngP = COY.RNG(F.seed ^ 0x51ed), dens = kind === 'open' ? 1 : 0.5;
    for (y = 2; y < n - 2; y++) for (x = 2; x < n - 2; x++) {
      i = y * n + x; if (F.wall[i] || F.water[i] || F.room[i] || F.doors[i] || F.d0[i] < 0 || reserved(x, y, 3)) continue; var nearWall = F.wall[i - 1] || F.wall[i + 1] || F.wall[i - n] || F.wall[i + n];
      if (style.light && nearWall && !keep[i] && rngP() < 0.035) { var clr = true; for (k = 0; k < F.lights.length; k++) if (Math.abs(F.lights[k].x - x) + Math.abs(F.lights[k].y - y) < 9) clr = false; if (clr) { prop('torch', x + 0.5, y + 0.5); continue; } }
      for (k = 0; k < style.decor.length; k++) { var dc = style.decor[k], id = dc[0] === 'stalactite' ? 'stalagmite' : dc[0]; if (rngP() >= dc[1] * 0.0032 * dens * (id === 'crop' ? 3 : 1)) continue; if (!R3.PROP_IDS.includes(id) || id === 'window') continue; var solid = R3.PROP_SOLID[id];
        if (solid) { if (keep[i]) continue; var clear = true; for (var d4 = 0; d4 < 8; d4++) if (F.solid(x + DX[d4], y + DY[d4]) || F.doors[(y + DY[d4]) * n + x + DX[d4]]) { clear = false; break; } if (!clear) continue; }
        prop(id, x + 0.5, y + 0.5, { breakable: id === 'crate' || id === 'barrel', loot: (id === 'crate' || id === 'barrel') && rngP() < 0.3 }); break; }
      if (def.snow && rngP() < 0.01) prop('snowdrift', x + 0.5, y + 0.5);
      if (kind === 'open' && def.out && rngP() < (def.style === 'forest' ? 0.02 : 0.004) && !keep[i]) { var cl2 = true; for (var d5 = 0; d5 < 8; d5++) if (F.solid(x + DX[d5], y + DY[d5])) cl2 = false; if (cl2) prop(def.snow ? 'pine' : rngP() < 0.6 ? 'tree' : 'pine', x + 0.5, y + 0.5); }
    }
    F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), F.d0, 0, function () { return true; });
    // ---- inhabitants, traps, loot
    var rs = COY.RNG(F.seed ^ 0xbeef), first = fid === 'cells#0', groups = Math.round((side ? 5 : 11) * def.dens / 3.2 * (first ? 0.62 : 1)), spot2 = function (minD) { return F.randSpot(rs, minD); };
    for (i = 0; i < groups; i++) { var c0 = spot2(13), main = rs.weighted(def.foes, function (f) { return f[1]; })[0], cnt = rs.int(1, 3), thin = cnt === 3 && D.PRESS && D.PRESS.trio > 0 && COY.hash2((F.seed ^ 0x7e11) >>> 0, i) < D.PRESS.trio;   /* v0.44: some bands of three are bands of two (src/press.js). The dice are thrown for the third all the same, so nothing else on the floor moves */ for (k = 0; k < cnt; k++) { var fidd = rs.chance(0.7) ? main : rs.weighted(def.foes, function (f) { return f[1]; })[0], fx = c0.x + rs.range(-1.5, 1.5), fy = c0.y + rs.range(-1.5, 1.5); if (F.free(fx, fy, 0.35) && (!F.inWater(fx, fy) || D.FOES[fidd].water)) { var slp = rs.chance(0.12); if (!(thin && k === 2)) F.spawn.foes.push({ id: fidd, x: fx, y: fy, asleep: slp }); } } }
    if (F.exit && F.exit.lock === 'key') { var kc = spot2(F.pathLen * 0.3); F.spawn.foes.push({ id: def.foes.filter(function (f) { return /human|goblin/.test(D.FOES[f[0]].tags); })[0][0], x: kc.x, y: kc.y, carries: 'cellkey', keyFor: 1 }); F.exit.key = 'cellkey'; }
    if (boss) { var bp = { x: F.end.x, y: F.end.y }; for (k = 0; k < 30; k++) { var tx2 = F.end.x + rs.int(-4, 4), ty2 = F.end.y + rs.int(-4, 4); if (F.free(tx2, ty2, 0.5) && F.d0[Math.floor(ty2) * n + Math.floor(tx2)] >= 0 && Math.abs(tx2 - F.end.x) + Math.abs(ty2 - F.end.y) > 2) { bp = { x: tx2, y: ty2 }; break; } } F.spawn.foes.push({ id: def.boss, x: bp.x, y: bp.y, boss: 1 }); F.boss = def.boss; }
    for (i = 0; i < (first ? 0 : Math.round(def.trap * 5)); i++) { var tp2 = spot2(10); F.traps.push({ x: tp2.x, y: tp2.y, type: rs.weighted([['spike', 4], ['dart', 3], ['gas', 2], ['alarm', 2], ['bear', 3], ['rune', 1 + F.tier / 8], ['teleport', 1]], function (t3) { return t3[1]; })[0], found: false }); }
    for (i = 0; i < Math.round(6 * (def.loot || 1)); i++) { var ip = spot2(6); F.items.push({ x: ip.x, y: ip.y, roll: null }); }
    if (rs.chance(0.5)) { var cp2 = spot2(20); F.objs.push({ type: 'chest', x: cp2.x, y: cp2.y, locked: rs.chance(0.4), trapped: rs.chance(0.2), mimic: rs.chance(0.06) }); }
    // ---- the doc's fixed features
    var ft = def.feat;
    if (fid === (run.startFid || 'cells#0')) { F.heroStart = { x: F.start.x, y: F.start.y }; }
    if (ft === 'throne') { var th = spot2(18); F.objs.push({ type: 'throne', x: th.x, y: th.y }); F.block[Math.floor(th.y) * n + Math.floor(th.x)] = 1; F.spawn.foes.forEach(function (f) { if (f.boss) { f.x = th.x + 1.5; f.y = th.y + 1; } }); }
    if (ft === 'royal' && last) { var pc = chambers[chambers.length - 1]; if (pc) { pc.door.state = 'locked'; pc.door.key = 'royalkey'; pc.door.pick = 9; pc.door.found = true; pc.door.bars = false; F.spawn.foes = F.spawn.foes.filter(function (f) { return F.room[Math.floor(f.y) * n + Math.floor(f.x)] !== chambers.length; }); F.spawn.npcs = F.spawn.npcs.filter(function (f) { return F.room[Math.floor(f.y) * n + Math.floor(f.x)] !== chambers.length; }); F.spawn.npcs.push({ id: 'princess', x: pc.x + pc.w / 2, y: pc.y + pc.h / 2, fixed: 1 }); } }
    if (ft === 'merchant') { var mk = spot2(5); F.spawn.npcs.push({ id: 'shopkeeper', x: mk.x, y: mk.y, fixed: 1 }); for (k = 0; k < 14; k++) { var sp3 = F.randSpot(rs, 3); F.items.push({ x: sp3.x, y: sp3.y, roll: null, shop: true }); } }
    if (ft === 'temple' || ft === 'halls') { var al = spot2(12); for (k = 0; k < 30 && F.objs.some(function (ob) { return Math.abs(ob.x - al.x) + Math.abs(ob.y - al.y) < 3; }); k++) al = spot2(12); F.objs.push({ type: 'altar', x: al.x, y: al.y }); F.block[Math.floor(al.y) * n + Math.floor(al.x)] = 1; }
    if (ft === 'pit' || ft === 'torture') for (k = 0; k < 2; k++) { var pp = spot2(12); F.spawn.npcs.push({ id: 'prisoner', x: pp.x, y: pp.y, fixed: 1, chained: 1 }); F.prisoners++; }
    COY.records().forEach(function (r, ri) { if (r.floorId === fid && r.seed !== run.seed && ri < 12 && !F.bones) { var bs = F.randSpot(COY.RNG(COY.hashStr(r.name + r.date + ri)), 8); F.bones = { name: r.name, cause: r.cause, lvl: r.lvl }; F.objs.push({ type: 'grave', x: bs.x, y: bs.y, bones: F.bones }); } });
    // 4.) Global Friendly Random Encounters: any floor, rarity first
    for (k = 0; k < (def.enc ? 2 : 1); k++) if (rs.chance(0.5)) { var es = spot2(10); F.spawn.npcs.push({ id: COY.rollEncounter(rs), x: es.x, y: es.y }); }
    // nobody may be born inside a wall or a table
    F.spawn.foes.concat(F.spawn.npcs).forEach(function (q) { var r = D.FOES[q.id] && D.FOES[q.id].big ? 0.55 : 0.32, t = 0, x0 = q.x, y0 = q.y; while (!F.free(q.x, q.y, r) && t < 200) { t++; var a = t * 2.4, d = 0.25 + t * 0.06; q.x = x0 + Math.cos(a) * d; q.y = y0 + Math.sin(a) * d; } if (!F.free(q.x, q.y, 0.3)) { var rsp = F.randSpot(COY.RNG(F.seed + Math.floor(x0 * 31 + y0)), 5); q.x = rsp.x; q.y = rsp.y; } });
    F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), F.d0, 0, function () { return true; });
    return F;
  };
  // textures for one floor, generated from its own seed
  COY.buildTex = function (F) {
    var t = { g: {}, w: [] }, k, v; for (k in F.gcol) { t.g[k] = []; for (v = 0; v < 4; v++) t.g[k].push(R3.tileTex(R3.GIDS[k], F.gcol[k], v, F.seed % 9973)); }
    var pk = R3.GIDS.indexOf('plank'); if (!t.g[pk]) { t.g[pk] = []; for (v = 0; v < 4; v++) t.g[pk].push(R3.tileTex('plank', [116, 84, 52], v, 7)); }
    for (v = 0; v < 4; v++) t.w.push(R3.wallTex(F.wkind, F.wcol, v, F.seed % 9973)); F.tex = t;
  };

  D.ENC_ODDS = { common: 0.629, rare: 0.36, extra: 0.01, miraculous: 0.001 };   // extra rare one in a hundred, miraculous one in a thousand; rare as it was; common takes the rest
  COY.rollEncounter = function (rng) { var r = rng(), tier = r < D.ENC_ODDS.common ? 'common' : r < D.ENC_ODDS.common + D.ENC_ODDS.rare ? 'rare' : r < 1 - D.ENC_ODDS.miraculous ? 'extra' : 'miraculous'; return rng.pick(D.NPCS.filter(function (n) { return n.rar === tier; })).id; };
  COY.Floor = Floor;
  COY.World = function (run) { this.run = run; this.floors = {}; this.unlocked = {}; this.visited = []; this.known = {}; };
  COY.World.prototype.get = function (fid) { var f = this.floors[fid]; if (!f) { f = this.floors[fid] = COY.genFloor(this.run, fid); this.visited.push(fid); this.known[fid.split('#')[0]] = true; } return f; };
  COY.mainFloors = function () { var out = []; D.MAIN.forEach(function (a) { for (var i = 0; i < D.floorsOf(a); i++) out.push(a + '#' + i); }); return out; };
})(typeof window !== 'undefined' ? window : globalThis);
