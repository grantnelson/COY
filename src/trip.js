/* CRIMES OF YORE: v0.51. WHAT YOU SEE WHEN YOU HALLUCINATE, AND THE POTION THAT NEVER LETS YOU STOP.

   Hallucination used to be a tint over the view and wrong names under the mouse. It is now the whole world:
     - every body in it (you, what you fight, who walks with you, who you talk to, the dead on the floor) is a solid out of a child's
       box: a cone, a rod, a sphere, a cube, a stack of spheres, an hourglass, a ring, a dumbbell, a ziggurat, in two loud colours.
       Everything of one kind is the same solid, so a room of jailers is a room of cones; each has its own colours; and once a game
       minute the kinds are dealt new solids.
     - the furniture, the doors, the ladders and what lies on the floor are solids too. The ways up and down are always a ring.
     - the walls and the floor are painted in clown colours (flat colour, no pattern), and the walls change colour as time passes.
     - v0.52: everything that has become a solid is CALLED that solid, everywhere it is named: under the mouse, in the line at the
       foot of the screen, in the prompts ("Open the yellow cube"), in what is said ("The red cone hits you", "You pick up the blue
       sphere"), over a conversation and a shop. A thing's name is what you see. What has not changed its look (what is in your pack,
       a trap, a torch on the wall, writing on a wall) keeps its name.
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
  g.tripping = function () { var p = g.p, run = g.run; if (g.context !== ctxTop) topContext(); return !!(p && run && p.st && (p.st.halluc || run.datura || (g.eyes && g.eyes() === 'kaleido'))); };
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
  g.tripOfModel = function (m) { if (!m) return m; if (g.p && m === g.p.model) return g.tripModel(g.p, m); var who = (g.npcs || []).concat(g.foes || [], g.allies || []).filter(function (e) { return e && e.model === m; })[0]; if (who) return g.tripModel(who, m); if (g.dialog && g.dialog.npc && g.dialog.npc.model === m) return g.tripModel(g.dialog.npc, m);   /* whoever sits for a portrait is the solid they are in the field */ var h = COY.hashStr(String(m.rig) + '|' + ((m.P && m.P.seed) || 0) + '|' + ((m.P && m.P.garb) || '')); return modelFor(SHAPES[h % SHAPES.length], h % N, (h >>> 4) % N === h % N ? (h + 1) % N : (h >>> 4) % N, 1); };
  g.tripName = function (e, bare) { var o = g.tripOf(e), s = CN[o.ci] + ' ' + SN[o.shape]; return bare ? s : (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; };
  g.hallName = function (e) { return g.tripName(e); };   /* under the mouse (it was a list of jokes; it is now what you are looking at) */

  // ------------------------------------------------------------------ what things are called (v0.52)
  function capz(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function esc(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function solidName(o) { return CN[o.ci] + ' ' + SN[o.shape]; }
  function withArt(t) { return (/^[aeiou]/.test(t) ? 'an ' : 'a ') + t; }
  /* which solid a piece of furniture, a door, a way or a thing on the floor is. One rule, used for the picture and for the name. */
  function propSolid(id, portal) { var h = COY.hashStr(String(id)), ci = h % N, cj = (h >>> 5) % N; if (cj === ci) cj = (cj + 1) % N; return { shape: portal ? 'ring' : SHAPES[(h >>> 3) % SHAPES.length], ci: ci, cj: cj }; }
  function itemSolid(k) { var h = COY.hashStr(String(k)), ci = h % N, cj = (h >>> 5) % N; if (cj === ci) cj = (cj + 1) % N; return { shape: ['sphere', 'cube', 'cone', 'stack', 'diabolo'][(h >>> 3) % 5], ci: ci, cj: cj }; }
  g.tripKeeps = function (id) { return /^graf_/.test(String(id)); };   /* v0.52: everything becomes a solid, the lights too (their flames burn on above them). Only writing on a wall is left: it is not a thing */
  g.tripObjKey = function (o) { return o.type === 'portal' ? g.objPicId(o) : o.type; };   /* a chest is the same solid open or shut */
  g.tripPropName = function (id, portal, bare) { var t = solidName(propSolid(id, portal)); return bare ? t : withArt(t); };
  /* an unidentified thing is told apart by its look, as it is sober: so its solid goes by that look, and does not give away what it is */
  function itemKey(it) { var k = it && it.k, run = g.run; try { if (k && run && run.app && run.app[k] && g.isKnown && !g.isKnown(it)) return 'look:' + run.app[k].n; } catch (e) { /* by kind, then */ } return k; }
  g.tripItemName = function (it, bare) { var t = solidName(itemSolid(itemKey(it))); return bare ? t : withArt(t); };
  /* the label that follows the mouse */
  g.tripLabel = function (hv) { return hv.foe ? g.tripName(hv.foe) : hv.npc ? g.tripName(hv.npc) : hv.obj ? g.tripPropName(g.tripObjKey(hv.obj), hv.obj.type === 'portal') : hv.item ? g.tripItemName(hv.item.it) : hv.door ? g.tripPropName('door') : null; };

  /* THE DICTIONARY. Every name by which something that is now a solid might be spoken of, and the solid's name. Beings anywhere on
     the floor; things within a few paces of you or of the mouse (it is only those that anything is said about). */
  function nounsOfProp(id) { var out = [], H = D.HINTS || {}, Th = D.THINGS || {}, add = function (t) { if (!t) return; t = String(t).replace(/^(A|An|The|Some) /i, '').replace(/ \(.*$/, ''); if (t.length > 2) out.push(t); };
    if (id === 'locker') { out.push('gaoler\u2019s locker', 'locker'); return out; }
    add(H.props && H.props[id] && H.props[id][0]); add(H.lore && H.lore[id]); add(H.peril && H.peril[id] && H.peril[id][0]); add(Th.hover && Th.hover[id] && Th.hover[id][0]); add(Th.names && Th.names[id]); add(String(id).replace(/[^a-z]/g, '')); return out; }
  var OBJ_NOUNS = { chest: ['empty chest', 'chest'], lever: ['lever'], altar: ['altar'], throne: ['throne'], grave: ['grave'] }, DOOR_NOUNS = ['Gaol Master\u2019s door, barred within', 'Gaol Master\u2019s door', 'locked door', 'door, shut', 'door', 'way is blocked: fallen stone', 'way is blocked: a barricade', 'fallen stone', 'barricade'];
  var PORT_NOUNS = ['hidden trapdoor', 'trapdoor', 'ladder up', 'ladder down', 'ladder', 'stair up', 'stair down', 'stairs', 'stair', 'gate'];
  var dictC = { t: -1 }, ctxTop = null, ctxBusy = 0;
  g.tripDict = function () { var F = g.F, p = g.p, now = Date.now(), UI = COY.ui, mw = null, key; try { if (UI && g.s2w) mw = g.s2w(UI.mx, UI.my); } catch (e) { mw = null; }
    key = (F && F.id) + '|' + Math.round(p.x * 2) + ',' + Math.round(p.y * 2) + '|' + (mw ? Math.round(mw.x) + ',' + Math.round(mw.y) : '') + '|' + Math.floor((g.run.time || 0) / T.epoch) + '|' + (g.foes ? g.foes.length : 0) + '|' + (F && F.items ? F.items.length : 0);
    if (dictC.key === key && now - dictC.t < 400) return dictC;
    var map = {}, list = [], put = function (nm, tn, being) { if (!nm) return; nm = String(nm); if (nm.length < 3) return; var k = nm.toLowerCase(); if (map[k]) return; map[k] = { tn: tn, being: being }; list.push(nm); }, near = function (q, r) { return Math.hypot(q.x - p.x, q.y - p.y) < r || (mw && Math.hypot(q.x - mw.x, q.y - mw.y) < 1.6); }, i, k;
    (g.foes || []).concat(g.allies || [], g.npcs || []).forEach(function (e) { if (!e) return; var tn = g.tripName(e, true); put(e.n, tn, 1); if (e.def) put(e.def.n, tn, 1); });
    if (dictC.pick && (g.run.time || 0) - dictC.pick.at < 3) dictC.pick.names.forEach(function (nm) { put(nm, dictC.pick.tn, 2); });   /* what was just lifted from the floor is still the solid it was when it is spoken of */
    if (F) { (F.items || []).forEach(function (o) { if (!o || !o.it || !near(o, 3.5)) return; var tn = g.tripItemName(o.it, true); put(g.itemName(o.it, true), tn, 2); put(g.itemName(o.it), tn, 2); });
      (F.objs || []).forEach(function (o) { if (!o || o.gone || o.found === false || !near(o, 3.5)) return; var tn = g.tripPropName(g.tripObjKey(o), o.type === 'portal', true); if (o.type === 'portal') { try { var full = String(g.objName(o)).replace(/\s*[\[(].*$/, ''); put(full, tn, 0); } catch (e) { /* no name for it */ } PORT_NOUNS.forEach(function (nn) { put(nn, tn, 0); }); } else { if (o.type === 'grave' && o.bones) put('grave of ' + o.bones.name, tn, 0); (OBJ_NOUNS[o.type] || [o.type]).forEach(function (nn) { put(nn, tn, 0); }); } });
      var dk = F.doors; if (dk) for (k in dk) { var dd = dk[k]; if (dd && dd.x !== undefined && near({ x: dd.x + 0.5, y: dd.y + 0.5 }, 3.5)) { var dtn = g.tripPropName('door', false, true); DOOR_NOUNS.forEach(function (nn) { put(nn, dtn, 0); }); break; } }
      (F.props || []).forEach(function (pr) { if (!pr || pr.broken || g.tripKeeps(pr.id) || !near(pr, 3.5)) return; var tn = g.tripPropName(pr.id, false, true); nounsOfProp(pr.id).forEach(function (nn) { put(nn, tn, 0); }); }); }
    list.sort(function (a, b) { return b.length - a.length; });
    dictC = { key: key, t: now, map: map, pick: dictC.pick, re: list.length ? new RegExp('(^|[^A-Za-z\u2019-])(' + list.map(esc).join('|') + ')(?![A-Za-z-])', 'gi') : null }; return dictC; };
  var ART = /(?:^|[\s("\u201c])(a|an|the|this|that|your|his|her|its|their|another|one|some|no|every|each)\s$/i, COL = '(?:' + CN.join('|') + ')';
  /* a line of text, with every such name turned into its solid */
  g.tripText = function (t) { var Dq = g.tripDict(); if (!Dq.re || typeof t !== 'string') return t;
    var out = t.replace(Dq.re, function (m0, pre, nm, off) { var e = Dq.map[nm.toLowerCase()]; if (!e) return m0; var tn = e.tn, before = t.slice(0, off) + pre; if (e.being !== 1 && /\b(your|my)\s$/i.test(before)) return m0;   /* your torch is the one in your hand, which is no solid */ var art = ART.test(before), startS = !before || /[.!?:]\s*$/.test(before) || /^\s*$/.test(before);
      if (e.being === 1 && !art) tn = (startS ? 'The ' : 'the ') + tn;   /* one that had a name of its own had no "the" */ else if (e.being === 2 && !art) tn = (startS ? capz(withArt(tn)) : withArt(tn));   /* the game says "pick up boot knife"; a solid reads better as "pick up a violet hourglass" */ else if (!art && /^[A-Z]/.test(nm) && startS) tn = capz(tn);
      return pre + tn; });
    return out.replace(new RegExp('\\b([Aa])n? (' + COL + ') ', 'g'), function (m0, a, c) { return a + (/^[aeiou]/.test(c) ? 'n ' : ' ') + c + ' '; }); };   /* an orange cone, a red rod */
  var log0 = g.log; g.log = function (t) { if (typeof t === 'string' && g.p && g.run && !g.run.over && g.tripSee()) { try { arguments[0] = g.tripText(t); } catch (e) { COY.tripError = COY.tripError || e; } } return log0.apply(g, arguments); };
  /* the prompts at the foot of the screen */
  /* Several parts of the game add their own prompts by wrapping g.context the first time a run is drawn ("Look into the barrel", "Sit at the table"), which is after this file loads. So this wrapper puts itself back on the outside whenever it finds it is not there (asked every frame by g.tripping), and only the outermost one changes the words, so nothing is changed twice. */
  function topContext() { var inner = g.context; if (!inner || inner === ctxTop) return; ctxTop = function () { if (ctxBusy) return inner.apply(g, arguments); var out; ctxBusy = 1; try { out = inner.apply(g, arguments); } finally { ctxBusy = 0; } if (!out || !g.p || !g.run || g.run.over || !g.tripSee()) return out; try { out.forEach(function (l) { if (l && typeof l[1] === 'string') l[1] = g.tripText(l[1]); }); } catch (e) { COY.tripError = COY.tripError || e; } return out; }; g.context = ctxTop; }
  topContext();
  /* the line for what is under the mouse. What it is, is asked of the thing itself where it can be; otherwise of the dictionary. */
  var hv0 = g.hoverInfo; if (hv0) g.hoverInfo = function () { var r = hv0.apply(g, arguments); if (!r || !g.p || !g.run || g.run.over || !g.tripSee()) return r;
    try { var h = g.hover, F = g.F, UI = COY.ui, w = g.s2w(UI.mx, UI.my), nm = null, i, tail = '';
      if (h && h.self) return r;
      if (h && h.foe) { nm = g.tripName(h.foe, true); tail = String(r.name).replace(/^.*?(?=\s\s\d)/, ''); if (tail === r.name) tail = ''; }
      if (!nm) for (i = 0; i < (g.allies || []).length; i++) { var al = g.allies[i]; if (!al.dead && Math.hypot(al.x - w.x, al.y - w.y) < 0.7) { nm = g.tripName(al, true); tail = String(r.name).replace(/^.*?(?=\s\s\d)/, ''); if (tail === r.name) tail = ''; break; } }
      if (!nm && h && h.npc) nm = g.tripName(h.npc, true);
      if (!nm && h && h.obj) nm = g.tripPropName(g.tripObjKey(h.obj), h.obj.type === 'portal', true);
      if (!nm && h && h.item) nm = g.tripItemName(h.item.it, true);
      if (!nm && h && h.door) nm = g.tripPropName('door', false, true);
      if (!nm && F) { var best = null, bd = 1.0; (F.props || []).forEach(function (pr) { if (pr.broken || g.tripKeeps(pr.id)) return; var d = Math.hypot(pr.x - w.x, pr.y - w.y); if (d < bd) { bd = d; best = pr; } }); if (best && r.name && !/trap$/i.test(r.name)) nm = g.tripPropName(best.id, false, true); }
      r = { name: nm ? capz(withArt(nm)) + tail : g.tripText(String(r.name)), hint: r.hint ? g.tripText(String(r.hint)) : r.hint, col: r.col };
    } catch (e) { COY.tripError = COY.tripError || e; } return r; };
  /* what is lifted from the floor is the solid it was, while it is being spoken of */
  var pk0 = g.pickup; if (pk0) g.pickup = function () { try { if (g.p && g.run && g.tripSee()) { var p = g.p, Ar = g.area, best = null, bd = 1.0; (Ar.items || []).forEach(function (o) { var d = g.dist(o, p); if (d < bd && (!g.reach || g.reach(o.x, o.y))) { bd = d; best = o; } });   /* the same one the key takes: the nearest in reach */ if (best) dictC.pick = { at: g.run.time || 0, names: [g.itemName(best.it, true), g.itemName(best.it)], tn: g.tripItemName(best.it, true) }; } } catch (e) { COY.tripError = COY.tripError || e; } return pk0.apply(g, arguments); };

  // ------------------------------------------------------------------ furniture, doors, ladders, and what lies on the floor
  var things = {};
  function solid(shape, ci, cj, size) { var key = shape + ci + '_' + cj + size, c = things[key]; if (c !== undefined) return c;
    var tall = size === 2, tiny = size === 0, b = tiny ? new I.Buf(60, 60, 30, 46) : tall ? new I.Buf(170, 230, 85, 180) : new I.Buf(110, 110, 55, 78), cam = new I.Cam(-0.7854, tiny ? 0.3 : tall ? 1.25 : 0.72);
    R3.rigs.geo(b, cam, { shape: shape, c: CLOWN[ci], c2: CLOWN[cj] }, { act: 'idle', f: 0 }); c = things[key] = R3.toCanvas(b); return c; }
  /* id: what the thing is; c0: its own picture (for its size). Lights are left alone, so their flames still sit on them. */
  g.tripProp = function (id, c0, portal) { if (!c0 || g.tripKeeps(id)) return c0; var o = propSolid(id, portal); return solid(o.shape, o.ci, o.cj, c0.height > 150 ? 2 : 1); };
  g.tripItem = function (it) { var o = itemSolid(itemKey(it)), c = solid(o.shape, o.ci, o.cj, 0); c.fs = 1; return c; };

  // ------------------------------------------------------------------ the walls and the floor
  var TEX = { F: null };
  function texFor(F) { if (TEX.F !== F) TEX = { F: F, tall: [], low: [], g: {} }; return TEX; }
  g.tripWall = function (F, x, y, tall, t) { var X = texFor(F), i = (Math.floor(COY.hash2(x, y, 5) * N) + Math.floor((t || 0) * T.wallCycle)) % N, set = tall ? X.tall : X.low;
    if (!set[i]) set[i] = flatWall(CLOWN[i], tall ? R3.WH : 14); return set[i]; };
  /* v0.52: a wall is one colour and nothing else: no stone, no joints, no spots, no stripes. The block keeps its three faces (top, and the two near sides a shade darker each) so it still reads as a wall. Same shape as R3.wallTex. */
  function flatWall(col, h) { var TW = R3.TW, TH = R3.TH, c = COY.gfx.mk(TW, TH + h), x = c.getContext('2d'), img = x.createImageData(TW, TH + h), d = img.data, r = col[0], gg = col[1], bb = col[2];
    for (var py = 0; py < TH + h; py++) for (var px = 0; px < TW; px++) { var a = (px - TW / 2 + 0.5) / (TW / 2), b = (py + 0.5) / (TH / 2) - 1, u = (a + b + 1) / 2, v = (b - a + 1) / 2, j = (py * TW + px) * 4, k = 0;
      if (u >= 0 && v >= 0 && u <= 1 && v <= 1) k = 1; else { var edge = TH / 2 + (TH / 2) * (1 - Math.abs(a)), dy = py - edge; if (dy > -1 && dy <= h && py >= TH / 2) k = a < 0 ? 0.6 : 0.8; }   /* from the very edge of the top, so no row of holes shows along it */
      if (k) { d[j] = r * k; d[j + 1] = gg * k; d[j + 2] = bb * k; d[j + 3] = 255; } }
    x.putImageData(img, 0, 0); return c; }
  g.tripFlatWall = flatWall;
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
