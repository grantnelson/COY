/* Crimes of Yore: Quickplay, and the likeness of the dead.
   Quickplay lets fate fill in the whole form (crime, knowledge, body, afflictions, looks, name, the three points) and puts you in the cell at once,
   with two extra bandages for your trouble; such runs carry a die in the Hall of Records.
   When a run ends, the prisoner is drawn once more as they stood at the end (the real model, in what they wore, stripped if they were stripped,
   in irons if they were in irons) and that small picture is kept with the record. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R = COY.raster, R3 = COY.r3, A = COY.audio;
  D.QUICK_BANDAGES = 2; D.PORTRAIT_H = 300; D.PORTRAIT_Q = 0.8;
  COY.quickCfg = function (seed) {
    var rng = COY.RNG(seed !== undefined ? seed : ((Date.now() ^ (Math.random() * 1e9)) >>> 0)), leaf = rng.pick(D.CRIME_LEAVES).id, know = rng.pick(D.knowFor(leaf)), b = COY.rollBody(rng), at = D.classBase(leaf, know), spent = {}, ids = D.ATTRS.map(function (a) { return a.id; }), n = D.SPEND, guard = 0;
    while (n > 0 && guard++ < 300) { var a = rng.pick(ids); if (at[a] < 9) { at[a]++; spent[a] = (spent[a] || 0) + 1; n--; } }
    return { seed: String(rng.int(100000, 999999)), name: D.randName(rng, b.neg.gender, { crime: leaf }), crime: leaf, know: know, attrs: at, spent: spent, neg: D.withTie(b.neg, leaf),
      look: { skin: rng.int(0, 5), hair: rng.int(0, 5), style: rng.int(0, R3.STYLES.length - 1), beard: b.neg.gender !== 1 ? rng.int(0, R3.BEARDS.length - 1) : 0 }, diff: 1, quick: true };
  };
  COY.quickplay = function (seed) { var cfg = COY.quickCfg(seed); COY.pressed = {}; if (A.splashStop) A.splashStop(); if (A.splash) A.splash('descend'); g.start(cfg); COY.setState('play'); return cfg; };
  var st0 = g.start;
  g.start = function (cfg) { var r = st0.apply(g, arguments); if (cfg && cfg.quick && g.run) { g.run.quick = true; var bd = g.mkItem('bandage', { buc: 0 }); bd.q = D.QUICK_BANDAGES; bd.buc = 0; bd.gift = 1; g.give(bd, true);   // exactly two, in the pack, whatever the kit holds
      g.log('Quickplay. Fate filled in the form: ' + g.run.name + ', ' + g.leaf.n + ', ' + g.school.n + '. Two extra bandages are in your pack.', '#ffd878'); } return r; };
  // irons show on the figure: a shackle and its chain at the ankle
  var rl0 = g.relook;
  g.relook = function () { var r = rl0.apply(g, arguments), p = g.p; if (p && p.model) { p.ironLook = !!(p.ball || p.manacled); if (p.ironLook) p.model.P.shackle = 1; } return r; };
  var up0 = g.update;
  g.update = function () { var p = g.p; if (p && p.model && p.ironLook !== undefined && p.ironLook !== !!(p.ball || p.manacled)) g.relook(); return up0.apply(g, arguments); };
  // ------------------------------------------------------------------ the likeness
  g.endState = function () { var p = g.p, s = []; if (!p.eq.body) s.push('stripped'); if (p.manacled) s.push('manacled'); if (p.ball) s.push('ball and chain'); if (p.mount) s.push('mounted'); return s; };
  COY.portrait = function () {
    try { var p = g.p; if (!p || !p.model || typeof document === 'undefined') return null; var P = {}, k; for (k in p.model.P) P[k] = p.model.P[k]; P.jit = 0; if (p.ball || p.manacled) P.shackle = 1;
      var c = R3.frame(R3.model(p.model.rig || 'human', P, 3.2), 'idle', 0, 2); if (!c || !c.getContext || !c.width) return null;
      var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y;
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return null; var cw = x1 - x0 + 1, ch = y1 - y0 + 1, sc = Math.min(1, D.PORTRAIT_H / ch), o = document.createElement('canvas'); o.width = Math.max(1, Math.round(cw * sc)); o.height = Math.max(1, Math.round(ch * sc));
      var oc = o.getContext('2d'); oc.imageSmoothingEnabled = true; oc.imageSmoothingQuality = 'high'; oc.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height); if (!o.toDataURL) return null;
      var url = o.toDataURL('image/webp', D.PORTRAIT_Q); if (!/^data:image\/webp/.test(url)) url = o.toDataURL('image/png'); return url && url.length < 60000 ? url : null;
    } catch (e) { COY.portraitError = e; return null; } };
  var add0 = COY.addRecord;
  COY.addRecord = function (r) { try { if (g.run && g.p && r && r.pic === undefined) { if (g.run.quick) r.quick = 1; var s = g.endState(); if (s.length) r.state = s; var pic = COY.portrait(); if (pic) r.pic = pic; } } catch (e) { COY.portraitError = e; }
    try { return add0.call(COY, r); } catch (e2) { if (r) { delete r.pic; return add0.call(COY, r); } } };   // if the browser's store is full, the record matters more than the picture
  var imgs = {};
  COY.portraitImg = function (url) { if (!url || typeof Image === 'undefined') return null; var im = imgs[url]; if (!im) { im = imgs[url] = new Image(); im.src = url; } return im.complete && im.naturalWidth ? im : null; };
})(typeof window !== 'undefined' ? window : globalThis);
