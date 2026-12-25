/* CRIMES OF YORE: v0.51. WHAT YOU SEE WHEN YOU HALLUCINATE, AND THE POTION THAT NEVER LETS YOU STOP.

   Hallucination used to be a tint over the view and wrong names under the mouse. It is now the whole world:
     - every body in it (you, what you fight, who walks with you, who you talk to, the dead on the floor) is a solid out of a child's
       box: a cone, a rod, a sphere, a cube, a stack of spheres, an hourglass, a ring, a dumbbell, a ziggurat, in two loud colours.
       Everything of one kind is the same solid, so a room of jailers is a room of cones; each has its own colours; and once a game
       minute the kinds are dealt new solids.
     - the furniture, the doors, the ladders and what lies on the floor are solids too. The ways up and down are always a ring.
     - the walls and the floor are painted in clown colours, spotted and striped, and the walls change colour as time passes.
     - whatever is said of a creature is said of the solid: "The red cone hits you."
   Nothing about the world itself changes: where things are, what they do and what they are called when the fit passes are as they
   were. Lenses of true sight (src/eyes.js) show you what is really there while it lasts.

   DATURA. One potion in four hundred, taken from the potions the sentence would have dealt anyway (so the dice are untouched).
   Drink it and you hallucinate for the rest of that life. No cure lifts it. The art's "while you hallucinate" bonuses then never stop. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, M = R3.M, I = R3._, sin = Math.sin, cos = Math.cos, PI = Math.PI, A = COY.audio;
  var CLOWN = [[226, 34, 44], [255, 208, 24], [34, 104, 228], [44, 188, 74], [240, 92, 188], [255, 128, 22], [150, 62, 212], [30, 198, 208], [246, 246, 240]],
    CN = ['red', 'yellow', 'blue', 'green', 'pink', 'orange', 'violet', 'teal', 'white'],
    SHAPES = ['cone', 'rod', 'sphere', 'cube', 'stack', 'diabolo', 'ring', 'dumbbell', 'zig'],
    SN = { cone: 'cone', rod: 'rod', sphere: 'sphere', cube: 'cube', stack: 'stack of spheres', diabolo: 'hourglass', ring: 'ring', dumbbell: 'dumbbell', zig: 'ziggurat' };
  D.TRIP = { clown: CLOWN, colours: CN, shapes: SHAPES, names: SN, epoch: 60, wallCycle: 0.5, datura: { p: 0.0025 } };
  var T = D.TRIP, N = CLOWN.length;

  // ------------------------------------------------------------------ when
  g.tripping = function () { var p = g.p, run = g.run; return !!(p && run && p.st && (p.st.halluc || run.datura || (g.eyes && g.eyes() === 'kaleido'))); };
  g.tripSee = function () { return g.tripping() && !(g.eyes && g.eyes() === 'truesight'); };   /* true sight sees through it */
  /* Datura, and the glasses that do the same for as long as they are on, keep the fit from ending */
  var sim0 = g.sim; g.sim = function () { var r = sim0.apply(g, arguments), p = g.p, run = g.run; if (!p || !run || run.over || !p.st) return r; var s = p.st.halluc;
    if (run.datura) { if (!s || s.t < 9000) { p.st.halluc = { t: 99999, v: 1 }; if (!s) g.recalc(); } }
    else if (g.eyes && g.eyes() === 'kaleido') { if (!s) { p.st.halluc = { t: 5, v: 1 }; g.recalc(); } else if (s.t < 5) s.t = 5; }
    return r; };

  // ------------------------------------------------------------------ the solids
  function mat(c, e) { return M(c, 0.8, 36, e ? { e: e } : null); }
  /* P: shape, c, c2. Stands on the ground at the origin; about as tall as a man at scale 1. */
  R3.rigs.geo = R3.geo = function (b, cam, P, pose) { var f = pose.f || 0, act = pose.act, t = f * 2 * PI, bob = act === 'walk' ? Math.abs(sin(t)) * 0.14 : 0, lean = act === 'attack' ? sin(f * PI) * 0.5 : act === 'cast' ? -0.12 : 0, sq = act === 'hurt' ? 0.82 : act === 'attack' ? 1 + sin(f * PI) * 0.1 : 1, spin = act === 'walk' ? t : act === 'attack' ? f * PI : 0;
    var A1 = mat(P.c), A2 = mat(P.c2), cap = R3.cap, sph = R3.sph, i, at = function (x, y, z) { return [x, y * sq + bob, z + lean * y]; }, bx = function (x0, y0, z0, x1, y1, z1, m) { var l0 = lean * y0, l1 = lean * y1; R3.box(b, cam, x0, y0 * sq + bob, z0 + (l0 + l1) / 2, x1, y1 * sq + bob, z1 + (l0 + l1) / 2, m); };
    switch (P.shape) {
      case 'cone': for (i = 0; i < 5; i++) cap(b, cam, at(0, 0.06 + i * 0.25, 0), at(0, 0.06 + (i + 1) * 0.25, 0), 0.44 * (1 - i / 5) + 0.02, 0.44 * (1 - (i + 1) / 5) + 0.02, i % 2 ? A2 : A1); sph(b, cam, at(0, 1.38, 0), 0.1, A2); break;   /* a party hat, with its bobble */
      case 'rod': for (i = 0; i < 6; i++) cap(b, cam, at(0, 0.1 + i * 0.25, 0), at(0, 0.1 + (i + 1) * 0.25, 0), 0.1, 0.1, i % 2 ? A2 : A1); sph(b, cam, at(0, 1.66, 0), 0.14, A1); break;
      case 'sphere': sph(b, cam, at(0, 0.52, 0), 0.52, A1); for (i = 0; i < 3; i++) sph(b, cam, at(cos(spin + i * 2.094) * 0.62, 0.52 + sin(spin * 2 + i) * 0.12, sin(spin + i * 2.094) * 0.62), 0.11, A2); break;   /* with three moons */
      case 'cube': bx(-0.4, 0.02, -0.4, 0.4, 0.82, 0.4, A1); bx(-0.2, 0.82, -0.2, 0.2, 1.22, 0.2, A2); break;
      case 'stack': sph(b, cam, at(0, 0.36, 0), 0.36, A1); sph(b, cam, at(0, 0.92, 0), 0.27, A2); sph(b, cam, at(0, 1.33, 0), 0.19, A1); break;
      case 'diabolo': cap(b, cam, at(0, 0.06, 0), at(0, 0.7, 0), 0.4, 0.05, A1); cap(b, cam, at(0, 0.7, 0), at(0, 1.34, 0), 0.05, 0.4, A2); break;
      case 'ring': for (i = 0; i < 12; i++) { var a = spin + i / 12 * 2 * PI; sph(b, cam, at(cos(a) * 0.5, 0.74 + sin(a) * 0.5, 0), 0.14, i % 2 ? A2 : A1); } break;
      case 'dumbbell': var cx = cos(spin) * 0.46, cz = sin(spin) * 0.46; sph(b, cam, at(cx, 0.56, cz), 0.3, A1); sph(b, cam, at(-cx, 0.56, -cz), 0.3, A2); cap(b, cam, at(cx, 0.56, cz), at(-cx, 0.56, -cz), 0.07, 0.07, mat([240, 240, 236])); break;
      default: for (i = 0; i < 4; i++) { var w = 0.46 - i * 0.11; bx(-w, 0.02 + i * 0.3, -w, w, 0.02 + (i + 1) * 0.3, w, i % 2 ? A2 : A1); } }
  };

  var models = {}, count = 0;
  function kindOf(e) { return e === g.p ? 'you' : (e && e.def && (e.def.eliteOf || e.def.id)) || (e && e.id) || 'thing'; }
  /* what solid a body is just now: { shape, ci, cj } */
  g.tripOf = function (e) { var run = g.run, ep = Math.floor(((run && run.time) || 0) / T.epoch), k = kindOf(e); if (e._tc === undefined) e._tc = (COY.hashStr(k) + (count++) * 7) % 9973;
    var sh = SHAPES[COY.hashStr(k + '|' + ep + '|' + (run ? run.seed : '')) % SHAPES.length], ci = e._tc % N, cj = (e._tc * 3 + 1 + ep) % N; if (cj === ci) cj = (cj + 1) % N; return { shape: sh, ci: ci, cj: cj }; };
  function modelFor(shape, ci, cj, sc) { var key = shape + ci + '_' + cj + '@' + sc, m = models[key]; if (!m) m = models[key] = R3.model('geo', { shape: shape, c: CLOWN[ci], c2: CLOWN[cj] }, sc); return m; }
  g.tripModel = function (e, mdl) { var o = g.tripOf(e), sc = Math.max(0.5, Math.min(2.5, Math.round((((mdl || e.model || {}).sc) || 1) * 4) / 4)) * 1.25; return modelFor(o.shape, o.ci, o.cj, sc); };   /* a quarter larger than the body it stands for: a solid has no limbs to fill its space */
  /* for a picture of somebody where only the model is to hand (a portrait in a conversation) */
  g.tripOfModel = function (m) { if (!m) return m; if (g.p && m === g.p.model) return g.tripModel(g.p, m); var h = COY.hashStr(String(m.rig) + '|' + ((m.P && m.P.seed) || 0) + '|' + ((m.P && m.P.garb) || '')); return modelFor(SHAPES[h % SHAPES.length], h % N, (h >>> 4) % N === h % N ? (h + 1) % N : (h >>> 4) % N, 1); };
  g.tripName = function (e, bare) { var o = g.tripOf(e), s = CN[o.ci] + ' ' + SN[o.shape]; return bare ? s : (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; };
  g.hallName = function (e) { return g.tripName(e); };   /* under the mouse (it was a list of jokes; it is now what you are looking at) */

  /* what is said of a creature is said of the solid */
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  g.tripText = function (t) { var seen = {}, list = (g.foes || []).concat(g.allies || [], g.npcs || []), i, out = t, first = null;
    var names = []; for (i = 0; i < list.length; i++) { var e = list[i]; if (!e) continue; [e.n, e.def && e.def.n].forEach(function (nm) { if (nm && nm.length > 2 && !seen[nm]) { seen[nm] = 1; names.push([nm, e]); } }); }
    names.sort(function (a, b) { return b[0].length - a[0].length; });
    for (i = 0; i < names.length; i++) { if (out.indexOf(names[i][0]) < 0) continue; var tn = g.tripName(names[i][1], true); out = out.replace(new RegExp('(^|[^A-Za-z])' + esc(names[i][0]) + '(?![A-Za-z])', 'g'), function (m0, pre, off) { if (off === 0 && !pre) first = tn; return pre + tn; }); }
    if (first && out.indexOf(first) === 0) out = 'The ' + out;   /* one that had a name of its own began the sentence with it */
    return out.replace(/\b(a|A) (orange)/g, '$1n $2').replace(/\b(a|A)n (red|yellow|blue|green|pink|violet|teal|white)/g, '$1 $2'); };
  var log0 = g.log; g.log = function (t) { if (typeof t === 'string' && g.p && g.run && !g.run.over && g.tripSee()) { try { arguments[0] = g.tripText(t); } catch (e) { COY.tripError = COY.tripError || e; } } return log0.apply(g, arguments); };

  // ------------------------------------------------------------------ furniture, doors, ladders, and what lies on the floor
  var things = {};
  function solid(shape, ci, cj, size) { var key = shape + ci + '_' + cj + size, c = things[key]; if (c !== undefined) return c;
    var tall = size === 2, tiny = size === 0, b = tiny ? new I.Buf(60, 60, 30, 46) : tall ? new I.Buf(170, 230, 85, 180) : new I.Buf(110, 110, 55, 78), cam = new I.Cam(-0.7854, tiny ? 0.3 : tall ? 1.25 : 0.72);
    R3.rigs.geo(b, cam, { shape: shape, c: CLOWN[ci], c2: CLOWN[cj] }, { act: 'idle', f: 0 }); c = things[key] = R3.toCanvas(b); return c; }
  /* id: what the thing is; c0: its own picture (for its size). Lights are left alone, so their flames still sit on them. */
  g.tripProp = function (id, c0, portal) { if (!c0 || /torch|campfire|lamp|brazier|candle/.test(id)) return c0; var h = COY.hashStr(String(id)), ci = h % N, cj = (h >>> 5) % N; if (cj === ci) cj = (cj + 1) % N; return solid(portal ? 'ring' : SHAPES[(h >>> 3) % SHAPES.length], ci, cj, c0.height > 150 ? 2 : 1); };
  g.tripItem = function (it) { var h = COY.hashStr(String(it && it.k)), ci = h % N, cj = (h >>> 5) % N; if (cj === ci) cj = (cj + 1) % N; var c = solid(['sphere', 'cube', 'cone', 'stack', 'diabolo'][(h >>> 3) % 5], ci, cj, 0); c.fs = 1; return c; };

  // ------------------------------------------------------------------ the walls and the floor
  var TEX = { F: null };
  function texFor(F) { if (TEX.F !== F) TEX = { F: F, tall: [], low: [], g: {} }; return TEX; }
  function copyOf(c) { var n = COY.gfx.mk(c.width, c.height), x = n.getContext('2d'); if (x && x.drawImage) x.drawImage(c, 0, 0); return [n, x]; }
  /* spots or stripes in a second colour, only where the wall already is */
  function deco(c, col, i) { try { var q = copyOf(c), x = q[1], w = c.width, h = c.height, k; if (!x || !x.fillRect) return c; x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgb(' + col.join(',') + ')';
      if (i % 3 === 0) { for (k = 0; k < 14; k++) { x.beginPath(); x.arc(((k * 37 + i * 11) % w), ((k * 53 + i * 7) % h), 4 + (k % 3), 0, 6.2832); x.fill(); } }
      else if (i % 3 === 1) { for (k = -h; k < w; k += 14) { x.beginPath(); x.moveTo(k, h); x.lineTo(k + 6, h); x.lineTo(k + 6 + h * 0.5, 0); x.lineTo(k + h * 0.5, 0); x.closePath(); x.fill(); } }
      else { for (k = 0; k < h; k += 16) x.fillRect(0, k, w, 6); }
      x.globalCompositeOperation = 'source-over'; return q[0]; } catch (e) { return c; } }
  g.tripWall = function (F, x, y, tall, t) { var X = texFor(F), i = (Math.floor(COY.hash2(x, y, 5) * N) + Math.floor((t || 0) * T.wallCycle)) % N, set = tall ? X.tall : X.low;
    if (!set[i]) set[i] = deco(R3.wallTex(F.wkind, CLOWN[i], i % 4, F.seed % 9973, tall ? undefined : 14), CLOWN[(i + 3) % N], i); return set[i]; };
  /* a harlequin floor: diamonds of two colours, the pair chosen by the kind of ground */
  g.tripTile = function (F, k, wx, wy) { var X = texFor(F), a = X.g[k] || (X.g[k] = []), i = (((wx + wy) & 1) ? (k * 2 + 1) : (k * 2 + 4 + ((wx >> 2) + (wy >> 2)) % 3)) % N; if (!a[i]) { var gid = R3.GIDS[k] || R3.GIDS[0]; a[i] = R3.tileTex(gid, CLOWN[i], (wx + wy) & 3, F.seed % 9973); } return a[i]; };

  // ------------------------------------------------------------------ Datura
  D.ITEMS.datura = { id: 'datura', k: 'datura', cls: 'potion', n: 'Datura', cost: 300, p: 0, w: 1, d: 'Thorn-apple, steeped. Whoever drinks it sees the world as it is not, and never again as it is.' };
  if (D.SPLASH && D.SPLASH.fx && D.SPLASH.fx.halluc) D.SPLASH.fx.datura = D.SPLASH.fx.halluc;   /* thrown, it does to them what the lesser draught does */
  var q0 = g.quaff; g.quaff = function (it) { if (!it || it.k !== 'datura') return q0.apply(g, arguments); var p = g.p, run = g.run; g.take(it); if (A && A.sfx) A.sfx('potion'); p.lastPotion = run.time; run.known.datura = true;
    if (p.water !== undefined) p.water = Math.min(1000, p.water + 140);
    if (run.datura) { g.log('More Datura. It cannot be more so than it is.', '#ff70d0'); return; }
    run.datura = 1; p.st.halluc = { t: 99999, v: 1 }; g.recalc(); g.log('Datura. The walls open like paper and will not close. Nothing will look as it did for as long as you live.', '#ff70d0'); };
  var cure0 = g.cure; g.cure = function (name) { if (name === 'halluc' && g.run && g.run.datura) return; return cure0.apply(g, arguments); };   /* no cure lifts it */
  var ci0 = g.cardInfo; g.cardInfo = function (it) { if (it && it.k === 'datura' && g.isKnown && g.isKnown(it)) return D.ITEMS.datura.d; return ci0 ? ci0.apply(g, arguments) : null; };
  g.daturaSwap = function (it) { var d = it && D.ITEMS[it.k], run = g.run; if (!d || !run || g.noInject || d.cls !== 'potion' || it.k === 'datura') return it;
    run.datN = (run.datN || 0) + 1; if (COY.hash2(COY.hashStr('datura|' + run.seed) % 99991, run.datN, 91) >= T.datura.p) return it; return { k: 'datura', q: 1, buc: 0, bknown: false, ench: 0, id: false }; };
  var ri0 = g.randItem; g.randItem = function () { var it = ri0.apply(g, arguments); try { return g.daturaSwap(it); } catch (e) { COY.tripError = COY.tripError || e; return it; } };
  var tags0 = g.hudTags; g.hudTags = function (tags) { if (tags0) tags0.apply(g, arguments); if (g.run && g.run.datura) tags.push(['DATURA', '#ff70d0']); };
})(typeof window !== 'undefined' ? window : globalThis);
