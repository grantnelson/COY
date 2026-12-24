/* CRIMES OF YORE: v0.46. LIGHT.

   A torch was a thing you started with and could not see. It was in your off hand but drawn nowhere unless your weapon hand was
   empty; it widened the hole in the dark a little and said nothing about what it cost. This file makes a light in the hand a thing
   with a meaning that can be read off the screen:

     SEEN.   A torch or a lantern is held up in the off hand, burning or dead. Its flame moves. The ground round you is warm with it.
     WORTH.  It throws more light than it did (torch 7 -> 9, lantern 8 -> 10): in real dark you see four or five paces further by it.
             By it you also find what is hidden more readily (D.LIGHT.find).
     COST.   What it always cost, now said: in the dark a creature notices you from about twice as far. It burns down (the chip in the
             HUD counts the minutes, and you are warned at two minutes and at half a minute). A torch is put out by a gust, and by
             rain under the sky; a lantern is not.
     CHOICE. Douse it (the pack) and what is left is kept. A doused light in the pack says how long it has.

   And light in the world now means for creatures what it means for you: stand in the light of a wall torch (or anything that glows)
   and the dark no longer hides you (D.LIGHT.shade); put that torch out and it does. g.darkAt(x, y) is the dark at a place.

   Autoplay lights what it carries when the place is dark and its off hand is free, and puts it out under an open sky by day. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, M = R3.M, N2 = COY.noise2;
  var LT = D.LIGHT = { torch: 9, lantern: 10, warn: [120, 30], shade: 0.4, reach: 0.62, find: 1.3, rain: 45, auto: { on: 0.5, off: 0.25, every: 3 } };
  if (D.ITEMS.torch) { D.ITEMS.torch.light = LT.torch; D.ITEMS.torch.d = 'In the off hand. In the dark you see much further by it, find what is hidden, and are seen from twice as far. Fire to hand. A gust or rain puts it out. Douse it to keep what is left.'; }
  if (D.ITEMS.lantern) { D.ITEMS.lantern.light = LT.lantern; D.ITEMS.lantern.d = 'In the off hand. More light than a torch, for longer, and neither wind nor rain troubles it. You are seen by it all the same. Douse it to keep what is left.'; }
  function isLight(it) { var d = it && D.ITEMS[it.k]; return !!(d && d.light && d.fuel); }
  function held() { var p = g.p, off = p && p.eq && p.eq.offhand; return off && isLight(off) ? off : null; }
  function mins(it) { return Math.max(1, Math.ceil(it.fuel / 60)); }

  // ------------------------------------------------------------------ the thing in the hand
  var WOOD = M([104, 74, 44], 0.12, 8), PITCH = M([34, 28, 26], 0.05, 4, { n: 0.7 }), IRON = M([70, 70, 78], 0.6, 24), F1 = M([255, 120, 30], 0, 1, { e: 1 }), F2 = M([255, 190, 70], 0, 1, { e: 1 }), F3 = M([255, 240, 180], 0, 1, { e: 1 });
  R3.offLight = function (b, cam, P, h, RT, FT) { var lit = !/out$/.test(P.offLight), at, i, fl;
    if (/^lantern/.test(P.offLight)) { var top = [h[0], h[1] - 0.03, h[2]], c = [h[0], h[1] - 0.17, h[2]]; R3.cap(b, cam, h, top, 0.008, 0.008, IRON); R3.cap(b, cam, [c[0], c[1] + 0.085, c[2]], [c[0], c[1] + 0.12, c[2]], 0.055, 0.012, IRON); R3.cap(b, cam, [c[0], c[1] - 0.085, c[2]], [c[0], c[1] - 0.07, c[2]], 0.058, 0.058, IRON);
      for (i = 0; i < 4; i++) { var a = i * 1.5708 + 0.785, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05; R3.cap(b, cam, [c[0] + x, c[1] - 0.075, c[2] + z], [c[0] + x, c[1] + 0.09, c[2] + z], 0.007, 0.007, IRON); }
      R3.sph(b, cam, c, 0.04, lit ? M([255, 206, 120], 0, 1, { e: 1 }) : M([46, 42, 40], 0.4, 20)); fl = c; }
    else { var d = [0, 0.955, 0.3]; at = function (k) { return [h[0] + FT[0] * d[2] * k, h[1] + d[1] * k, h[2] + FT[2] * d[2] * k]; }; R3.cap(b, cam, at(-0.14), at(0.34), 0.019, 0.024, WOOD); R3.cap(b, cam, at(0.32), at(0.46), 0.036, 0.042, PITCH); R3.sph(b, cam, at(0.47), 0.04, PITCH);
      if (lit) { R3.sph(b, cam, at(0.5), 0.062, F1); R3.sph(b, cam, at(0.565), 0.046, F2); R3.sph(b, cam, at(0.62), 0.026, F3); } fl = at(0.54); }
    if (lit) { var q = cam.t(fl), SS = b.w / b.ow; b.flame = [q[0] / SS, q[1] / SS, /^lantern/.test(P.offLight) ? 1 : 0]; } };
  var tc0 = R3.toCanvas; R3.toCanvas = function (b) { var c = tc0.apply(R3, arguments); if (b && b.flame) c.flame = b.flame; return c; };

  // ------------------------------------------------------------------ what it shows on the ground and in the air
  g.heroFlame = function () { var it = held(); if (!it || !it.lit) return null; return { k: it.k, c: it.k === 'lantern' ? [255, 206, 130] : [255, 150, 60], r: D.ITEMS[it.k].light }; };
  g.drawHeroLight = function (ctx, DX, DY, dz, tr, glowPic) { var h = g.heroFlame(), p = g.p; if (!h) return; var fl = h.k === 'lantern' ? 1 : 0.9 + N2(tr * 7, 3, 5) * 0.2, x = DX(p.x, p.y), y = DY(p.x, p.y) - 36 * dz, pic = glowPic(h.c), r = h.r * 0.5 * 26 * dz * fl; ctx.drawImage(pic, x - r, y - r * 0.8, r * 2, r * 1.6); r *= 0.45; ctx.drawImage(pic, x - r, y - r * 0.8, r * 2, r * 1.6); };
  g.drawHeroFlame = function (ctx, dz, tr) { var h = g.heroFlame(), at = g.heroFlameAt; if (!h || !at || g.run.over) return; var fl = N2(tr * 9, 7, 3), k; ctx.globalCompositeOperation = 'lighter';
    if (h.k === 'lantern') { ctx.fillStyle = 'rgba(255,210,130,' + (0.3 + fl * 0.1).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(at[0], at[1], 6 * dz, 0, 6.2832); ctx.fill(); }
    else for (k = 0; k < 3; k++) { ctx.fillStyle = ['rgba(255,90,20,0.55)', 'rgba(255,170,40,0.6)', 'rgba(255,240,170,0.65)'][k]; ctx.beginPath(); ctx.ellipse(at[0] + (fl - 0.5) * 2 * dz, at[1] - k * 1.6 * dz - fl * 2 * dz, (3.6 - k * 1) * dz, (6.4 - k * 1.6) * dz * (0.8 + fl * 0.5), 0, 0, 6.2832); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; };

  // ------------------------------------------------------------------ the dark where you stand
  var memo = { F: null, x: -9, y: -9, n: -1, t: -9, v: null };
  g.litBy = function (x, y) { var F = g.F, L = F && F.lights, i, q, r; if (!L) return null; for (i = 0; i < L.length; i++) { q = L[i]; if (q.out || q.taint) continue; r = (q.r || 4) * LT.reach; if (Math.abs(q.x - x) < r && Math.abs(q.y - y) < r && Math.hypot(q.x - x, q.y - y) < r && (!F.los || F.los(q.x, q.y, x, y))) return q; } return null; };
  g.darkAt = function (x, y) { var d = g.darkness(), F = g.F, t = g.run ? g.run.time : 0; if (d <= 0.05 || !F) return d; if (memo.F !== F || memo.n !== F.lights.length || Math.abs(memo.x - x) > 0.2 || Math.abs(memo.y - y) > 0.2 || Math.abs(t - memo.t) > 0.5) { memo.F = F; memo.n = F.lights.length; memo.x = x; memo.y = y; memo.t = t; memo.v = g.litBy(x, y); } return memo.v ? d * LT.shade : d; };

  // ------------------------------------------------------------------ the chips, the name, the warnings
  g.lightTags = function (tags) { var p = g.p, it = held(); if (it && it.lit) tags.push([(it.k === 'lantern' ? 'LANTERN ' : 'TORCH ') + mins(it) + 'm', it.fuel <= LT.warn[0] ? '#ff7040' : '#ffb060']); else if (p && !(p.d.light > 0) && g.darkness() > 0.3 && g.litBy(p.x, p.y)) tags.push(['IN THE LIGHT', '#e0c070']); };
  var nm0 = g.itemName; g.itemName = function (it, plain) { var s = nm0.apply(g, arguments); if (!it || !isLight(it) || plain) return s; if (it.lit) return s.indexOf(' (lit)') >= 0 ? s.replace(' (lit)', ' (lit, ' + mins(it) + ' min)') : s; return it.fuel < D.ITEMS[it.k].fuel ? s + ' (' + mins(it) + ' min left)' : s; };
  /* a dead light still in the hand (the cistern, an old save) is lit again by using it, not taken off and put on */
  var eq0 = g.equip; g.equip = function (it) { var p = g.p; if (it && isLight(it) && p.eq.offhand === it && !it.lit && it.fuel > 0) { it.lit = true; g.log('You light the ' + D.ITEMS[it.k].n + ' again.', '#e0c070'); g.recalc(); if (g.relook) g.relook(); return true; } var r = eq0.apply(g, arguments); if (it && isLight(it) && g.syncLook) g.syncLook(); return r; };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { var p = g.p; if (it && isLight(it) && p && p.eq.offhand === it && !it.lit) return 'Light'; return vb0.apply(g, arguments); };
  var ci0 = g.cardInfo; g.cardInfo = function (it) { if (it && isLight(it) && D.ITEMS[it.k].d) return D.ITEMS[it.k].d; return ci0 ? ci0.apply(g, arguments) : null; };
  var sa0 = g.searchAround; g.searchAround = function (r, sure, mult) { var it = held(); if (it && it.lit && g.darkness() > 0.3) mult = (mult === undefined ? 1 : mult) * LT.find; return sa0.call(g, r, sure, mult); };
  function snuff(why) { var p = g.p, it = held(); if (!it || !it.lit) return false; it.lit = false; p.eq.offhand = null; g.recalc(); if (g.relook) g.relook(); g.log(why, '#ff9060'); return true; }
  g.snuffLight = snuff;
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); try { var p = g.p, it = dt > 0 && p && !g.run.over ? held() : null; if (it && it.lit) {
        if (it.fuel <= LT.warn[1] && (it.warned || 0) < 2) { it.warned = 2; g.log('Your ' + D.ITEMS[it.k].n + ' is guttering.', '#ff7040'); } else if (it.fuel <= LT.warn[0] && !it.warned) { it.warned = 1; g.log('Your ' + D.ITEMS[it.k].n + ' burns low.', '#ff9060'); }
        if (it.k === 'torch' && g.area.def.out && (D.WEATHER[g.weather()] || {}).wet && g.rng() < dt / LT.rain) snuff('The rain puts your torch out. You put it away.'); }
      if (p && p.model && g.syncLook && dt > 0) g.syncLook(); } catch (e) { COY.lightError = COY.lightError || e; } return r; };

  // ------------------------------------------------------------------ autoplay: light in the dark, none under the sun
  var as0 = g.autoStep; if (as0) g.autoStep = function () { try { var p = g.p, au = g.auto, t = g.run.time; if (p && !p.act && au && au.on && !(au.lightNo > t) && (au.lightT === undefined || t - au.lightT > LT.auto.every || t < au.lightT)) { au.lightT = t; var dark = g.darkness(), it = held(), busy = g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.dist(e, p) < 9; });
        if (!busy) { if (it && it.lit && dark < LT.auto.off) { au.state = 'putting the light out: there is light enough'; g.act('equip', 0.5, function () { g.equip(it); if (p.eq.offhand === it) au.lightNo = g.run.time + 120; }); return; }
          if (!p.eq.offhand && dark >= LT.auto.on && !(p.eq.weapon && D.ITEMS[p.eq.weapon.k].two)) { var best = null; p.inv.forEach(function (q) { if (isLight(q) && q.fuel > 0 && !g.slotOf(q) && (!best || D.ITEMS[q.k].light > D.ITEMS[best.k].light || D.ITEMS[q.k].light === D.ITEMS[best.k].light && q.fuel < best.fuel)) best = q; }); if (best) { au.state = 'lighting the ' + D.ITEMS[best.k].n; g.act('equip', 0.5, function () { g.equip(best); if (p.eq.offhand !== best) au.lightNo = g.run.time + 120;   /* it would not go in the hand (irons, a curse): leave it a while */ }); return; } } } } } catch (e) { COY.lightError = COY.lightError || e; } return as0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
