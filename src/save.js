/* Crimes of Yore: save and quit. One slot, gone when you die. (v0.60: written at every floor as well; see AT EVERY FLOOR.)
   HOW IT WORKS. The whole run is one graph of objects hanging off g.run (the world and every floor made so far, with their creatures, people
   and things), g.p (the hero) and a few lists on g. COY.save.pack walks that graph and writes it down generically:
     - shared objects are written once and referred to, so the sword in your hand is still the sword in your pack;
     - anything that is part of the game's fixed data (COY.data: a creature's sheet, an area's definition, a talk function) is written as a
       reference by name, never copied, so it comes back as the same thing;
     - typed arrays (walls, fog, distance fields) are run-length packed; floors, the world and other classes get their prototypes back;
     - models and pictures are not saved: they are rebuilt; random generators are saved with their state.
   FOR LATER FEATURES. State that lives on g.run, g.p, a floor or a creature is saved with no further work. A plain function stored there is
   NOT saved (it comes back missing): keep data, not closures, or point at a function in COY.data. A module that keeps state in its own
   variables adds a hook: (COY.saveHooks = COY.saveHooks || {}).name = { get: function () {...}, set: function (v) {...} }.
   A new class needs a line in CLASSES below. Bump FORMAT when an old save can no longer be understood. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, R3 = COY.r3;
  var S = COY.save = { FORMAT: 1, KEY: 'coy_save', META: 'coy_save_meta', dropped: [], last: null };
  // a class: its prototype, what not to write, and how to make good what was not written
  function d0Same(F) { var t = new Int16Array(F.n * F.n); try { F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), t, 0, function () { return true; }); } catch (e) { return false; } for (var i = 0; i < t.length; i++) if (t[i] !== F.d0[i]) return false; return true; }
  var CLASSES = {
    Floor: { proto: function () { return COY.Floor.prototype; },
      skip: function (F, k) { return k === 'q' || k === 'field' || k === 'field2' || (k === 'd0' && F.start && d0Same(F)); },   // scratch and pathing fields are recomputed; so is the distance-from-the-stair map when recomputing gives the same answer
      revive: function (F) { var s = F.n * F.n; F.q = new Int32Array(s); F.field = new Int16Array(s); F.field2 = new Int16Array(s); if (!F.d0) { F.d0 = new Int16Array(s); F.bfs(Math.floor(F.start.x), Math.floor(F.start.y), F.d0, 0, function () { return true; }); } } },
    World: { proto: function () { return COY.World.prototype; } } };
  var TYPED = { Uint8Array: Uint8Array, Int8Array: Int8Array, Uint16Array: Uint16Array, Int16Array: Int16Array, Uint32Array: Uint32Array, Int32Array: Int32Array, Float32Array: Float32Array, Float64Array: Float64Array, Uint8ClampedArray: Uint8ClampedArray };
  var SKIP = { _sol: 1, chSeen: 1, tex: 1, fogC: 1, fogX: 1, fogI: 1, mapC: 1, mapX: 1, mapI: 1, mapT: 1 };          // pictures of the floor, redrawn on demand
  // ---------------------------------------------------------------- the fixed data, by name
  var dmap = null;
  function seg(arr, i) { var e = arr[i]; if (e && typeof e === 'object' && typeof e.id === 'string' && /^[\w\-\/ ]+$/.test(e.id)) { for (var j = 0; j < arr.length; j++) if (j !== i && arr[j] && arr[j].id === e.id) return String(i); return '#' + e.id; } return String(i); }
  function buildMap() { dmap = new Map(); var stack = [[D, '']], guard = 0;
    while (stack.length && guard++ < 2e6) { var top = stack.pop(), o = top[0], path = top[1]; if (o === null || (typeof o !== 'object' && typeof o !== 'function')) continue; if (dmap.has(o)) continue; if (ArrayBuffer.isView(o)) continue; dmap.set(o, path);
      if (Array.isArray(o)) { for (var i = o.length - 1; i >= 0; i--) stack.push([o[i], path + (path ? '.' : '') + seg(o, i)]); }
      else { var ks = Object.keys(o); for (var k = ks.length - 1; k >= 0; k--) { var key = ks[k]; if (key.indexOf('.') >= 0) continue; stack.push([o[key], path + (path ? '.' : '') + key]); } } } }
  function resolve(path) { var o = D, parts = path === '' ? [] : path.split('.'); for (var i = 0; i < parts.length; i++) { var s = parts[i]; if (s.charAt(0) === '#' && Array.isArray(o)) { var id = s.substr(1), f = null; for (var j = 0; j < o.length; j++) if (o[j] && o[j].id === id) { f = o[j]; break; } o = f; } else o = o[s]; if (o === undefined || o === null) throw new Error('the save names something this version does not have: ' + path); } return o; }
  // ---------------------------------------------------------------- typed arrays: run-length, then base64
  function b64(bytes) { var s = '', i; for (i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); return btoa(s); }
  function unb64(str) { var s = atob(str), out = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; }
  function rle(b) { var out = [], i = 0, n = b.length; while (i < n) { var v = b[i], r = 1; while (i + r < n && b[i + r] === v && r < 255) r++; out.push(r, v); i += r; } return new Uint8Array(out); }
  function unrle(b, len) { var out = new Uint8Array(len), o = 0; for (var i = 0; i < b.length; i += 2) { var r = b[i], v = b[i + 1]; for (var k = 0; k < r; k++) out[o++] = v; } return out; }
  // ---------------------------------------------------------------- pack
  S.pack = function (rootObj) { if (!dmap) buildMap(); var nodes = [], ids = new Map(), dropped = S.dropped = [];
    function enc(v, where) { var t = typeof v;
      if (v === null || t === 'boolean' || t === 'string') return v; if (t === 'number') return isFinite(v) ? v : { $n: String(v) }; if (t === 'undefined') return { $u: 1 };
      if (dmap.has(v)) return { $d: dmap.get(v) };
      if (t === 'function') { if (v.isRng) return node(v, where); dropped.push(where); return null; }
      if (t !== 'object') { dropped.push(where + ' (' + t + ')'); return null; }
      if (typeof v.getContext === 'function' || (typeof root.HTMLElement !== 'undefined' && v instanceof root.HTMLElement) || (typeof root.AudioNode !== 'undefined' && v instanceof root.AudioNode)) return null;   // pictures and sound are rebuilt
      if (!ArrayBuffer.isView(v) && !Array.isArray(v)) { var pr = Object.getPrototypeOf(v); if (pr && pr !== Object.prototype && !dmap.has(pr) && !known(pr)) { dropped.push(where + ' (a ' + (v.constructor && v.constructor.name) + ')'); return null; } }   // something of the browser's, or a class nobody registered
      return node(v, where); }
    function known(pr) { for (var c in CLASSES) if (CLASSES[c].proto() === pr) return true; return false; }
    function node(v, where) { var id = ids.get(v); if (id !== undefined) return { $r: id }; id = nodes.length; ids.set(v, id); var nd = {}; nodes.push(nd); var k, ks, i;
      if (typeof v === 'function') { nd.g = v.state(); return { $r: id }; }
      if (ArrayBuffer.isView(v)) { var bytes = new Uint8Array(v.buffer, v.byteOffset, v.byteLength); nd.t = v.constructor.name; nd.n = v.byteLength; nd.z = b64(rle(bytes)); return { $r: id }; }
      if (Array.isArray(v)) { var a = nd.a = new Array(v.length); for (i = 0; i < v.length; i++) a[i] = enc(v[i], where + '[' + i + ']'); ks = Object.keys(v); if (ks.length > v.length) { nd.x = {}; for (i = 0; i < ks.length; i++) if (!/^\d+$/.test(ks[i])) nd.x[ks[i]] = enc(v[ks[i]], where + '.' + ks[i]); } return { $r: id }; }
      if (v.rig !== undefined && v.cache !== undefined && v.P !== undefined && v.sc !== undefined) { nd.m = { rig: v.rig, P: enc(v.P, where + '.P'), sc: v.sc }; return { $r: id }; }   // a model: its recipe, not its pictures
      var proto = Object.getPrototypeOf(v), cn = null;
      if (proto && proto !== Object.prototype) { for (k in CLASSES) if (CLASSES[k].proto() === proto) cn = k; if (cn) nd.c = cn; else if (dmap.has(proto)) nd.p = dmap.get(proto); }
      var o = nd.o = {}, cls = cn ? CLASSES[cn] : null; ks = Object.keys(v); for (i = 0; i < ks.length; i++) { k = ks[i]; if (SKIP[k] || (cls && cls.skip && cls.skip(v, k))) continue; var val = v[k]; if (val === undefined) continue; if (typeof val === 'function' && !dmap.has(val) && !val.isRng) { dropped.push(where + '.' + k); continue; } o[k] = enc(val, where + '.' + k); }
      return { $r: id }; }
    var r = enc(rootObj, ''); return { root: r, nodes: nodes }; };
  S.unpack = function (data) { var nodes = data.nodes, objs = new Array(nodes.length), i, nd;
    for (i = 0; i < nodes.length; i++) { nd = nodes[i];
      if (nd.g !== undefined) objs[i] = COY.RNG(0).setState(nd.g);
      else if (nd.t) { var bytes = unrle(unb64(nd.z), nd.n), T = TYPED[nd.t]; if (!T) throw new Error('unknown array kind ' + nd.t); objs[i] = new T(bytes.buffer, 0, nd.n / T.BYTES_PER_ELEMENT); }
      else if (nd.a) objs[i] = new Array(nd.a.length);
      else if (nd.m) objs[i] = { rig: nd.m.rig, P: null, sc: nd.m.sc, cache: {}, n: 0 };
      else if (nd.c) { if (!CLASSES[nd.c]) throw new Error('unknown class ' + nd.c); objs[i] = Object.create(CLASSES[nd.c].proto()); }
      else if (nd.p !== undefined) objs[i] = Object.create(resolve(nd.p));
      else objs[i] = {}; }
    function dec(v) { if (v === null || typeof v !== 'object') return v; if (v.$r !== undefined) return objs[v.$r]; if (v.$d !== undefined) return resolve(v.$d); if (v.$n !== undefined) return Number(v.$n); if (v.$u) return undefined; throw new Error('bad value in save'); }
    for (i = 0; i < nodes.length; i++) { nd = nodes[i]; var o = objs[i], k;
      if (nd.a) { for (k = 0; k < nd.a.length; k++) o[k] = dec(nd.a[k]); if (nd.x) for (k in nd.x) o[k] = dec(nd.x[k]); }
      else if (nd.m) o.P = dec(nd.m.P);
      else if (nd.o) for (k in nd.o) o[k] = dec(nd.o[k]); }
    for (i = 0; i < nodes.length; i++) if (nodes[i].c && CLASSES[nodes[i].c].revive) CLASSES[nodes[i].c].revive(objs[i]);
    return dec(data.root); };
  // ---------------------------------------------------------------- squeeze: LZW over UTF-8, packed 15 bits to a character (a browser gives a page about five million characters)
  S.squeeze = function (str) { var src = new TextEncoder().encode(str), n = src.length, dict = new Map(), next = 257, width = 9, out = [], acc = 0, bits = 0, w, i, c, key;
    function emit(code) { acc = acc * (1 << width) + code; bits += width; while (bits >= 15) { bits -= 15; var hi = Math.floor(acc / Math.pow(2, bits)); out.push(String.fromCharCode(hi + 32)); acc -= hi * Math.pow(2, bits); } }
    if (!n) return ''; w = src[0];
    for (i = 1; i < n; i++) { c = src[i]; key = w * 256 + c; var f = dict.get(key); if (f !== undefined) { w = f; continue; } emit(w); if (next < 65536) { dict.set(key, next++); if (next > (1 << width) && width < 16) width++; } else { emit(256); dict = new Map(); next = 257; width = 9; } w = c; }
    emit(w); if (bits > 0) out.push(String.fromCharCode(Math.floor(acc * Math.pow(2, 15 - bits)) + 32));
    var parts = [], CH = 8192; for (i = 0; i < out.length; i += CH) parts.push(out.slice(i, i + CH).join('')); return n + ':' + parts.join(''); };
  S.unsqueeze = function (z) { if (!z) return ''; var colon = z.indexOf(':'), n = +z.slice(0, colon), pos = colon + 1, acc = 0, bits = 0, width = 9, out = new Uint8Array(n), o = 0, pref = new Int32Array(65536), last = new Uint8Array(65536), first = new Uint8Array(65536), next = 257, prev = -1, stack = new Uint8Array(65536), i;
    for (i = 0; i < 256; i++) { pref[i] = -1; last[i] = i; first[i] = i; }
    function read() { while (bits < width) { if (pos >= z.length) throw new Error('the save is cut short'); acc = acc * 32768 + (z.charCodeAt(pos++) - 32); bits += 15; } bits -= width; var code = Math.floor(acc / Math.pow(2, bits)); acc -= code * Math.pow(2, bits); return code; }
    while (o < n) { var code = read(); if (code === 256) { next = 257; width = 9; prev = -1; continue; }
      if (!(code >= 0 && code < 65536)) throw new Error('the save is damaged'); var cur = code, sp = 0; if (code >= next) { if (prev < 0 || code !== next) throw new Error('the save is damaged'); stack[sp++] = first[prev]; cur = prev; }
      while (cur >= 0) { stack[sp++] = last[cur]; cur = pref[cur]; } var fc = stack[sp - 1]; if (o + sp > n) throw new Error('the save is damaged'); while (sp > 0) out[o++] = stack[--sp];
      if (prev >= 0 && next < 65536) { pref[next] = prev; last[next] = fc; first[next] = first[prev]; next++; } if (next + 1 > (1 << width) && width < 16) width++; prev = code; }
    return new TextDecoder().decode(out); };
  // ---------------------------------------------------------------- the run, out and in
  var G_SKIP = { cryAt: 1, cries: 1, lastCry: 1, noIntro: 1, god: 1, calm: 1, forceBreak: 1, noLocker: 1, noWands: 1, wearSim: 1, zoom: 0, VIEW_Y: 1, HUD_Y: 1, deathT: 1, flash: 1, shk: 1, waiting: 1 };
  S.snapshot = function () { var prim = {}, k, hooks = {}, H = COY.saveHooks || {};
    for (k in g) { var v = g[k], t = typeof v; if (G_SKIP[k]) continue; if (t === 'number' || t === 'boolean' || t === 'string') prim[k] = v; }
    for (k in H) hooks[k] = H[k].get();
    return { run: g.run, p: g.p, fid: g.F.id, allies: g.allies, projs: g.projs, zones: g.zones, msgs: g.msgs.slice(-8), history: g.history.slice(-200), cam: g.cam, rng: g.rng, prim: prim, hooks: hooks }; };
  S.restore = function (st) { var k, H = COY.saveHooks || {}, run = st.run, p = st.p, F = run.world.floors[st.fid]; if (!F) throw new Error('the save has no floor ' + st.fid);
    for (k in st.prim) g[k] = st.prim[k];
    g.run = run; g.p = p; g.rng = st.rng; g.leaf = D.crimeLeaf(run.crime); g.school = D.school(run.know); if (!g.leaf || !g.school) throw new Error('the save has a crime or knowledge this version does not');
    g.F = g.area = F; if (!F.tex) COY.buildTex(F); F.fogDirty = true; g.foes = F.foesLive = F.foesLive || []; g.npcs = F.npcsLive = F.npcsLive || []; g.allies = st.allies || [];
    g.projs = st.projs || []; g.zones = st.zones || []; g.msgs = st.msgs || []; g.history = st.history || []; if (st.cam) g.cam = st.cam; g.texts = []; g.fx = []; g.parts = [];
    g.overlay = null; g.dialog = null; g.shop = null; g.choices = null; g.hover = null; g.invSel = null; g.jailIntro = null; g.moveV = null; g.deathT = 0; g.flash = 0; g.shk = 0; g.god = false;
    p.act = null; p.path = null;                                   // whatever you were in the middle of, you begin again
    try { F.bfs(p.x, p.y, F.field, 36); g.fieldF = F; } catch (e) { g.fieldF = null; }   // the creatures' map of the way to you, as it stood
    for (k in H) H[k].set(st.hooks ? st.hooks[k] : undefined);
    if (A.setSeed) A.setSeed(COY.hashStr(run.seed)); g.recalc(); g.relook(); if (g.look) g.look(); };
  S.meta = function () { var p = g.p, F = g.F; return { f: S.FORMAT, v: COY.VERSION, name: g.run.name, crime: g.leaf.n, know: g.school.n, lvl: p.lvl, depth: g.depth(), area: F.def.n, time: Math.round(g.run.time), date: new Date().toISOString().slice(0, 16).replace('T', ' ') }; };
  // raw storage: big strings, no double JSON
  var mem = {};
  function put(k, s) { mem[k] = s; try { if (root.localStorage) root.localStorage.setItem(k, s); return true; } catch (e) { delete mem[k]; try { root.localStorage.removeItem(k); } catch (e2) {} return false; } }
  function get(k) { try { if (root.localStorage) { var v = root.localStorage.getItem(k); return v === null ? undefined : v; } } catch (e) {} return mem[k]; }
  function del(k) { delete mem[k]; try { if (root.localStorage) root.localStorage.removeItem(k); } catch (e) {} }
  COY.saveRaw = { put: put, get: get, del: del };
  S.canSave = function () { return !!(g.run && g.p && g.F && !g.run.over && g.p.hp > 0); };
  S.text = function () { return JSON.stringify({ f: S.FORMAT, v: COY.VERSION, data: S.pack(S.snapshot()) }); };
  S.restoreText = function (txt) { var j = JSON.parse(txt); if (j.f !== S.FORMAT) throw new Error('old format'); S.restore(S.unpack(j.data)); };
  S.write = function (why) { if (!S.canSave()) return false; var t0 = Date.now(), s, m;
    try { s = S.FORMAT + '|' + S.squeeze(S.text()); m = JSON.stringify(S.meta()); } catch (e) { S.error = e; return false; }
    if (!put(S.KEY, s)) { S.error = new Error('The browser has no room for the save (' + Math.round(s.length / 1024) + ' thousand characters).'); del(S.META); return false; }
    put(S.META, m); S.last = { why: why || 'quit', chars: s.length, ms: Date.now() - t0, dropped: S.dropped.slice(), at: Date.now(), time: g.run.time }; return true; };
  S.exists = function () { var m = get(S.META); if (!m || get(S.KEY) === undefined) return null; try { return JSON.parse(COY.oldWords(m)); } catch (e) { return null; } };
  S.erase = function () { del(S.KEY); del(S.META); };
  // read it, and it is gone: there is no going back to it
  S.load = function () { var s = get(S.KEY), m = S.exists(); S.erase(); if (!s) return { ok: false, why: 'There is no suspended sentence.' };
    try { var bar = s.indexOf('|'); if (+s.slice(0, bar) !== S.FORMAT) return { ok: false, why: 'That sentence was suspended under an older version of the game (' + ((m && m.v) || '?') + ') and cannot be taken up again.' };
      S.restoreText(COY.oldWords(S.unsqueeze(s.slice(bar + 1)))); }   /* v0.55: a sentence suspended before one word was changed for another still has the old one in its ids (core.js, OLDW) */
    catch (e) { S.error = e; return { ok: false, why: 'The suspended sentence could not be read' + (m && m.v !== COY.VERSION ? ' (it was made by ' + m.v + ')' : '') + '. It is lost.' }; }
    return { ok: true, meta: m }; };
  S.saveAndQuit = function () { if (!S.write('quit')) return false; g.overlay = null; g.run.suspended = true; if (A.roomMusic) A.roomMusic(null); COY.setState('menu', { fade: true }); return true; };
  S.resume = function () { var r = S.load(); if (!r.ok) return r; COY.pressed = {}; COY.setState('play'); if (g.run) g.run.saveDue = 1; g.log('You take up your sentence where you left it.', '#ffd878'); return r; };   /* v0.60: (it is written down again at once: see AT EVERY FLOOR, below) */
  // dying ends it; so does starting another
  var fin0 = g.finish; g.finish = function () { S.erase(); return fin0.apply(g, arguments); };
  var st0 = g.start; g.start = function () { S.erase(); return st0.apply(g, arguments); };
  // closing the tab mid-run suspends it; coming back to the tab takes the copy away again
  function auto() { try { if (S.last && S.last.why === 'closed' && S.last.time === (g.run && g.run.time) && Date.now() - S.last.at < 3000 && S.exists()) return;   // a closing tab says so twice
      if ((COY.stateName === 'play' || COY.stateName === 'settings') && S.canSave() && !g.run.suspended) S.write('closed'); } catch (e) { S.error = e; } }
  S.auto = auto;
  if (root.addEventListener) { root.addEventListener('pagehide', auto); root.addEventListener('beforeunload', auto);
    if (root.document && root.document.addEventListener) root.document.addEventListener('visibilitychange', function () { try { if (root.document.visibilityState === 'hidden') auto(); else if (!S.floors && COY.stateName === 'play' && g.run && !g.run.over && S.last && S.last.why === 'closed') S.erase(); } catch (e) { S.error = e; } }); }   /* v0.60: with a save kept at every floor, the copy made when the tab was hidden is kept too: it is the newer of the two */
  /* v0.60. AT EVERY FLOOR. The sentence is written down each time you arrive on a floor (the one you wake on, too), and again when you
     take it up. So a crash, a dead battery or a frozen screen costs you the floor you were on and no more. It is still one slot, and
     dying still empties it: this is not a way back from a death. The writing is done on the first moment of play after you arrive,
     not in the middle of arriving. COY.save.floors turns it off (the tests and the simulations do). */
  S.floors = true;
  var ef0 = g.enterFloor; if (ef0) g.enterFloor = function () { var r = ef0.apply(g, arguments); try { if (S.floors && g.run) g.run.saveDue = 1; } catch (e) { S.error = e; } return r; };
  S.tick = function () { try { var run = g.run; if (S.floors && run && run.saveDue && COY.stateName === 'play' && !run.suspended && S.canSave() && !(g.modal && g.modal())) { run.saveDue = 0; var first = !run.saveSaid; run.saveSaid = 1; if (S.write('floor') && first) g.log('Your sentence is written down each time you come to a floor. Dying still ends it.', '#b8a890'); } } catch (e) { S.error = e; } };
  var sim0 = g.sim; if (sim0) g.sim = function () { var r = sim0.apply(g, arguments); S.tick(); return r; };   /* (the frame calls S.tick as well: time does not move while you stand still, and the save should not wait for it) */
})(typeof window !== 'undefined' ? window : globalThis);
