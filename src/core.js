/* CRIMES OF YORE — core: namespace, RNG, noise, storage, settings */
(function (root) {
  'use strict';
  var COY = root.COY = {};
  COY.VERSION = 'v0.54 "Stand and Fight"';
  COY.W = 960; COY.H = 540;      // logical resolution (scaled to window)
  COY.TW = 32; COY.TH = 24;      // tile size on screen (y squashed = fake 3/4 view)
  COY.VIEW_CY = 222;             // screen y the hero is centered on (HUD sits below)

  // ---------- math ----------
  COY.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  COY.lerp = function (a, b, t) { return a + (b - a) * t; };
  COY.dist = function (ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };

  // ---------- seeded RNG (mulberry32) ----------
  COY.hashStr = function (s) {
    s = String(s); var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  COY.RNG = function (seed) {
    var a = (typeof seed === 'string' ? COY.hashStr(seed) : seed) >>> 0;
    var f = function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.isRng = true; f.state = function () { return a; }; f.setState = function (s) { a = s | 0; return f; };   // so a run can be saved and resumed mid-stream
    f.int = function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); };
    f.range = function (lo, hi) { return lo + f() * (hi - lo); };
    f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
    f.chance = function (p) { return f() < p; };
    f.shuffle = function (arr) {
      for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
      return arr;
    };
    f.weighted = function (arr, wf) {
      var tot = 0, i; for (i = 0; i < arr.length; i++) tot += wf(arr[i]);
      var r = f() * tot; for (i = 0; i < arr.length; i++) { r -= wf(arr[i]); if (r <= 0) return arr[i]; }
      return arr[arr.length - 1];
    };
    return f;
  };

  // ---------- value noise / fbm ----------
  function h2(ix, iy, seed) {
    var h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  COY.hash2 = h2;
  COY.noise2 = function (x, y, seed) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    var a = h2(ix, iy, seed), b = h2(ix + 1, iy, seed), c = h2(ix, iy + 1, seed), d = h2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  COY.fbm = function (x, y, seed, oct) {
    var s = 0, amp = 0.5, tot = 0;
    for (var i = 0; i < (oct || 4); i++) { s += COY.noise2(x, y, seed + i * 101) * amp; tot += amp; x *= 2; y *= 2; amp *= 0.5; }
    return s / tot;
  };

  // ---------- storage (localStorage with in-memory fallback) ----------
  var mem = {};
  COY.store = {
    get: function (k, def) {
      try { var v = root.localStorage ? root.localStorage.getItem(k) : mem[k]; return v == null ? def : JSON.parse(v); }
      catch (e) { return mem[k] !== undefined ? JSON.parse(mem[k]) : def; }
    },
    set: function (k, v) {
      var s = JSON.stringify(v); mem[k] = s;
      try { if (root.localStorage) root.localStorage.setItem(k, s); } catch (e) { /* private mode */ }
    }
  };

  COY.DEFAULT_SETTINGS = { master: 0.7, music: 0.5, sfx: 0.8, shake: true, crt: false, voice: true, automap: true, fps: false, autoEngage: true, hints: true, bigText: false, gore: true, steady: true };
  COY.settings = (function () {
    var s = COY.store.get('coy_settings', {}), d = COY.DEFAULT_SETTINGS, o = {};
    for (var k in d) o[k] = (s && s[k] !== undefined) ? s[k] : d[k];
    return o;
  })();
  COY.saveSettings = function () { COY.store.set('coy_settings', COY.settings); };

  COY.records = function () { return COY.store.get('coy_records', []); };
  COY.addRecord = function (r) { var a = COY.records(); a.unshift(r); if (COY.trimRecords) a = COY.trimRecords(a); else if (a.length > 30) a.length = 30; COY.store.set('coy_records', a); };   /* v0.39: newest first, as ever; what is dropped when it is full is decided in tally.js */
})(typeof window !== 'undefined' ? window : globalThis);
