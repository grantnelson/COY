/* CRIMES OF YORE — the tally (v0.39): what a sentence was worth, the hall of records in that order,
   the cards you have laid eyes on, and the fire that burns all of it.

   POINTS (D.SCORE). The level reached is nearly all of it, and there are two kinds of level:
     floor   every floor of the main climb put behind you, counted from where you began to the highest you stood on
             (a side place is not on the climb: it counts a little, as a floor off the road);
     level   every level your own body gained.
   A little more for the rest: each thing slain, each floor seen off the road, and walking out free (more if it was
   by the Name). Nothing is taken away for time: the world waits while you stand still.
     g.score()            the sentence being served, as { total, floors, levels, kills, side, free, parts: [[label, n, points]] }
     COY.scoreOf(record)  a record's points (written down with it since v0.39; worked out from what an older record kept)
     COY.ranked()         the records, most points first; each carries .rank and .latest

   CARDS SEEN. A card is seen when its face is shown to you: in your pack, on a table, in the case, in a hand of
   Harrow. What is kept is the best of each you have seen, by COY.cardRank: a card with both a mark and a name
   over one with a mark, a mark over a name, and the rarer of either over the commoner; a faded card is the least
   of the marked ones. Game Design has a page for them: the ones not yet seen are empty places.

   COY.resetAll() burns the records, everything discovered (places, people, creatures, cards) and the sentence
   that was saved. Settings are a matter of taste, not of the game, and are left alone. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, G = COY.gfx, UI = COY.ui, g = COY.game, T = G.text, S = COY.states, W = COY.W, H = COY.H, fl = Math.floor;
  var SC = D.SCORE = { floor: 100, level: 250, kill: 1, side: 10, free: 2500, name: 1000, keep: 30, fresh: 10 };

  // ------------------------------------------------------------------ points
  /* how far up the main climb a floor is: 0 for the first cell, one more for every floor above it */
  D.rungOf = function (fid) { fid = String(fid || ''); if (fid.indexOf('@') > 0) fid = fid.split('@')[1]; var a = fid.split('#')[0], i = +fid.split('#')[1] || 0, n = 0, k;
    if (!D.AREA[a]) return 0; if (D.MAIN.indexOf(a) < 0) { a = D.MAIN[Math.min(D.MAIN.length - 1, D.tier(a))]; i = Math.min(i, D.floorsOf(a) - 1); }
    for (k = 0; k < D.MAIN.length; k++) { if (D.MAIN[k] === a) return n + Math.min(i, D.floorsOf(a) - 1); n += D.floorsOf(D.MAIN[k]); } return 0; };
  function tot(q) { var parts = [['floors climbed', q.floors, q.floors * SC.floor], ['levels gained', q.levels, q.levels * SC.level], ['slain', q.kills, q.kills * SC.kill], ['floors off the road', q.side, q.side * SC.side]]; if (q.free) parts.push([q.free > SC.free ? 'free, by the Name' : 'walked free', 1, q.free]); q.parts = parts; q.total = parts.reduce(function (s, p) { return s + p[2]; }, 0); return q; }
  g.score = function () { var run = g.run, p = g.p; if (!run || !p) return tot({ floors: 0, levels: 0, kills: 0, side: 0, free: 0 }); var floors = Math.max(0, (run.rung || 0) - (run.rung0 || 0));
    return tot({ floors: floors, levels: Math.max(0, (p.lvl || 1) - 1), kills: run.kills || 0, side: Math.max(0, (run.floorsSeen || 1) - 1 - floors), free: run.won ? SC.free + (run.ledger ? SC.name : 0) : 0 }); };
  COY.scoreOf = function (r) { if (!r) return 0; if (typeof r.pts === 'number') return r.pts; var floors = 0; try { floors = D.rungOf(r.floorId); } catch (e) { floors = 0; }
    return tot({ floors: floors, levels: Math.max(0, (+r.lvl || 1) - 1), kills: +r.kills || 0, side: Math.max(0, (+r.floors || 1) - 1 - floors), free: r.won ? SC.free + (/said the Name/.test(String(r.cause)) ? SC.name : 0) : 0 }).total; };
  COY.ranked = function () { var a = COY.records().map(function (r, i) { return { r: r, i: i, pts: COY.scoreOf(r) }; }); a.sort(function (x, y) { return y.pts - x.pts || x.i - y.i; }); return a.map(function (q, k) { var o = {}, key; for (key in q.r) o[key] = q.r[key]; o.pts = q.pts; o.rank = k + 1; o.latest = q.i === 0; return o; }); };
  /* the tally keeps so many: the newest few whatever they scored, and of the rest the best */
  COY.trimRecords = function (a) { a = a.slice(); while (a.length > SC.keep) { var worst = -1, wp = Infinity; for (var i = a.length - 1; i >= SC.fresh; i--) { var s = COY.scoreOf(a[i]); if (s < wp) { wp = s; worst = i; } } if (worst < 0) { a.length = SC.keep; break; } a.splice(worst, 1); } return a; };
  /* the highest floor of the main climb stood on. A side place is not on the climb and does not raise it: it is counted as a floor off the road. */
  function climb() { try { var run = g.run, F = g.F; if (!run || !F) return; var id = String(F.id), on = id.indexOf('@') < 0 && D.MAIN.indexOf(id.split('#')[0]) >= 0, q = D.rungOf(id); if (run.rung0 === undefined) { run.rung0 = q; run.rung = q; } else if (on && q > run.rung) run.rung = q; } catch (e) { COY.tallyError = COY.tallyError || e; } }
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments); climb(); return r; };
  var st0 = g.start; if (st0) g.start = function () { var r = st0.apply(g, arguments); climb(); return r; };
  var add0 = COY.addRecord; COY.addRecord = function (r) { try { if (r && g.run && g.p && r.pts === undefined) { var s = g.score(); r.pts = s.total; r.rose = s.floors; } } catch (e) { COY.tallyError = COY.tallyError || e; } return add0.apply(COY, arguments); };
  function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  COY.fmtPoints = num;

  // ------------------------------------------------------------------ the cards you have seen
  var PRE_RANK = { faded: 1, reversed: 3, bloodied: 4, marked: 5, gilded: 6, veiled: 7, crowned: 8 };
  COY.cardRank = function (c) { if (!c) return -1; var C = D.CARDS, pr = c.pre && C.pre[c.pre] ? PRE_RANK[c.pre] || 2 : 0, sf = 0; if (c.suf && C.suf[c.suf]) sf = C.suf[c.suf].bad ? 1 : 5 - Math.min(3, C.suf[c.suf].w || 3); return (pr && sf ? 100 : 0) + pr * 10 + sf; };
  function cardOf(c) { if (c == null) return null; if (typeof c === 'number') return { n: c, pre: null, suf: null }; var it = c.it || c, n = typeof it.n === 'number' && !it.k ? it.n : (g.isCard && g.isCard(it) ? g.cardNo(it) : -1); return n >= 0 && n < 22 ? { n: n, pre: it.pre || null, suf: it.suf || null } : null; }
  COY.seeCard = function (c) { try { var q = cardOf(c); if (!q || !COY.seenCard) return false; var had = COY.seenCard(q.n); if (had && COY.cardRank(had) >= COY.cardRank(q)) return false; COY.noteCard(q.n, q.pre, q.suf); return true; } catch (e) { COY.tallyError = COY.tallyError || e; return false; } };
  /* wherever a face is shown */
  var gv0 = g.give; if (gv0) g.give = function (it) { if (it && g.isCard && g.isCard(it)) COY.seeCard(it); return gv0.apply(g, arguments); };
  var big0 = g.drawCardBig; if (big0) g.drawCardBig = function (ctx, it) { COY.seeCard(it); return big0.apply(g, arguments); };
  var ao0 = COY.cardArtOf; if (ao0) COY.cardArtOf = function (it) { var r = ao0.apply(COY, arguments); if (r) COY.seeCard(it); return r; };
  if (D.INSIDE && D.INSIDE.thing) { var th0 = D.INSIDE.thing; D.INSIDE.thing = function (ctx, s) { if (s && s.card && s.it) COY.seeCard(s.it); return th0.apply(D.INSIDE, arguments); }; }

  // ------------------------------------------------------------------ Game Design: the page of cards
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  function itemOf(n, q) { return { k: 'tarot' + n, pre: q && q.pre || null, suf: q && q.suf || null }; }
  function empty(ctx, x, y, w, h, n, big) { ctx.fillStyle = '#0c0a08'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#2c2832'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.strokeStyle = '#1c1a22'; ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7); T(ctx, ROMAN[n], x + w / 2, y + h / 2 - (big ? 9 : 5), { size: big ? 16 : 9, kind: 'serif', align: 'center', color: '#3a3642' }); }
  COY.drawTarotTab = function (ctx, cx) { var i, n = 22, gx = 34, gy = 100, cw = 60, ch = 92, px = 66, py = 104, seen = 0, sm = ctx.imageSmoothingEnabled; if (cx.card === undefined || cx.card < 0 || cx.card > 21) cx.card = 0;
    var P = COY.pressed; if (P.arrowright) cx.card = (cx.card + 1) % n; if (P.arrowleft) cx.card = (cx.card + n - 1) % n; if (P.arrowdown || P.arrowup) cx.card = (cx.card + 11) % n;
    for (i = 0; i < n; i++) { var x = gx + (i % 11) * px, y = gy + fl(i / 11) * py, q = COY.seenCard(i), hot = UI.over(x, y, cw, ch);
      if (UI.button(ctx, x, y, cw, ch, '', { id: 'card' + i, bare: true, off: !q })) cx.card = i; if (hot && q && (UI.mx !== cx.lmx || UI.my !== cx.lmy)) cx.card = i;
      if (q) { seen++; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + 2, y + 3, cw, ch); ctx.imageSmoothingEnabled = false; try { ctx.drawImage(COY.cardArt(itemOf(i, q)), x, y, cw, ch); } catch (e) { empty(ctx, x, y, cw, ch, i); } } else empty(ctx, x, y, cw, ch, i);
      if (i === cx.card) { ctx.strokeStyle = '#ffd878'; ctx.lineWidth = 1; ctx.strokeRect(x - 2.5, y - 2.5, cw + 5, ch + 5); } }
    cx.lmx = UI.mx; cx.lmy = UI.my; ctx.imageSmoothingEnabled = false;
    var s = COY.seenCard(cx.card), bx = 786, by = 100; if (s) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx + 4, by + 5, 120, 184); try { ctx.drawImage(COY.cardArtBig(itemOf(cx.card, s)), bx, by, 120, 184); } catch (e) { empty(ctx, bx, by, 120, 184, cx.card, true); } } else empty(ctx, bx, by, 120, 184, cx.card, true);
    ctx.imageSmoothingEnabled = sm; var ty = 322;
    if (s) { var it = itemOf(cx.card, s), nm = String(g.itemName ? g.itemName(it, true) : D.TAROT[cx.card][0]).replace(/^tarot card:\s*/i, ''), info = g.cardInfo ? g.cardInfo(it) : null;
      T(ctx, ROMAN[cx.card], gx, ty + 4, { size: 11, kind: 'mono', color: '#958c78' }); T(ctx, nm, gx + 44, ty, { size: 18, kind: 'title', color: s.pre || s.suf ? '#ffd878' : '#f0e6c8' });
      G.wrap(ctx, D.TAROT[cx.card][1], gx + 44, ty + 28, 660, 15, { size: 11, kind: 'serif', color: '#d8d0b8' }); if (info) T(ctx, info, gx + 44, ty + 62, { size: 10, color: '#a0d0a0' });
      T(ctx, s.pre || s.suf ? 'The best of this card you have seen.' : 'Seen plain. There are rarer ones.', gx + 44, ty + 80, { size: 9, color: '#958c78' }); }
    else { T(ctx, ROMAN[cx.card], gx, ty + 4, { size: 11, kind: 'mono', color: '#5a5660' }); T(ctx, 'Not yet seen', gx + 44, ty, { size: 18, kind: 'title', color: '#5a5660' }); }
    T(ctx, seen + ' of ' + n + ' cards seen. A card is written in when its face is first shown to you, and again when you see a rarer one of it.', gx, 462, { size: 9, color: '#958c78' }); };

  // ------------------------------------------------------------------ the hall of records, most points first
  function die(ctx, x, y, col) { ctx.fillStyle = col; ctx.fillRect(x, y, 9, 9); ctx.fillStyle = '#150e0b'; [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]].forEach(function (q) { ctx.fillRect(x + q[0], y + q[1], 1.4, 1.4); }); }
  function fmtTime(s) { s = Math.max(0, Math.round(s)); var h = fl(s / 3600), m = fl((s % 3600) / 60), q = s % 60; return (h ? h + 'h ' : '') + (m < 10 && h ? '0' : '') + m + 'm ' + (q < 10 ? '0' : '') + q + 's'; }
  function cell(ctx, s, x, y, w, o) { T(ctx, G.fit(ctx, s, w, o.size, o.kind), o.align === 'right' ? x + w : x, y, o); }   /* v0.49: what will not fit ends in an ellipsis at a letter; it was sliced through wherever the column ended */   /* a column never writes into the next one */
  var ROWS = 18;
  S.records = {
    enter: function (a) { this.back = (a && a.back) || 'menu'; this.t = 0; this.sel = 0; this.top = 0; this.list = COY.ranked(); },
    update: function (dt) { this.t += dt; var n = this.list.length, P = COY.pressed; if (P.escape) COY.setState(this.back); if (P.arrowdown) this.sel = Math.min(n - 1, this.sel + 1); if (P.arrowup) this.sel = Math.max(0, this.sel - 1);
      if (COY.wheel) { this.top += COY.wheel > 0 ? 3 : -3; COY.wheel = 0; this.sel = Math.max(this.top, Math.min(this.top + ROWS - 1, this.sel)); }
      if (this.sel < this.top) this.top = this.sel; if (this.sel >= this.top + ROWS) this.top = this.sel - ROWS + 1; this.top = Math.max(0, Math.min(Math.max(0, n - ROWS), this.top)); this.sel = Math.max(0, Math.min(n - 1, this.sel)); },
    draw: function (ctx) {
      G.backdrop(ctx, this.t + 50); ctx.fillStyle = 'rgba(4,2,8,0.8)'; ctx.fillRect(0, 0, W, H);
      G.title(ctx, 'HALL OF RECORDS', W / 2, 36, 30); var recs = this.list || (this.list = COY.ranked()), i;
      G.panel(ctx, 30, 66, 668, 400, { gold: true, dark: 0.3 }); G.panel(ctx, 706, 66, 224, 400, { gold: true, dark: 0.3 });
      var X = { rank: 40, mark: 62, name: 86, crime: 240, know: 334, lv: 428, at: 452, fate: 548, pts: 636 };
      [['#', X.rank], ['NAME', X.name], ['CRIME', X.crime], ['KNOWLEDGE', X.know], ['LV', X.lv], ['REACHED', X.at], ['FATE', X.fate]].forEach(function (c) { T(ctx, c[0], c[1], 78, { size: 9, color: '#958c78' }); }); T(ctx, 'POINTS', 688, 78, { size: 9, align: 'right', color: '#ffd878' });
      if (!recs.length) T(ctx, 'The tally is empty. No one has yet been condemned.', 364, 240, { size: 13, kind: 'serif', align: 'center', color: '#958c78' });
      for (i = this.top; i < recs.length && i < this.top + ROWS; i++) {
        var r = recs[i], y = 96 + (i - this.top) * 20, col = r.won ? '#ffd040' : '#d8d0b8';
        if (UI.over(36, y - 4, 656, 20) && (UI.mx !== this.lmx || UI.my !== this.lmy)) this.sel = i; if (UI.button(ctx, 36, y - 4, 656, 20, '', { id: 'rec' + (i - this.top), bare: true })) this.sel = i;
        ctx.fillStyle = i === this.sel ? 'rgba(214,170,70,0.16)' : '#120f0b'; ctx.fillRect(36, y - 4, 656, 19); if (i === this.sel) { ctx.strokeStyle = '#d6aa46'; ctx.lineWidth = 1; ctx.strokeRect(36.5, y - 3.5, 655, 18); }
        if (r.latest) { ctx.fillStyle = '#e8c860'; ctx.fillRect(36, y - 4, 3, 19); }
        cell(ctx, String(r.rank), X.rank, y, 20, { size: 10, kind: 'mono', color: '#958c78' }); T(ctx, r.won ? '★' : '†', X.mark, y, { size: 11, color: r.won ? '#ffd040' : '#a04040' }); if (r.quick) die(ctx, X.mark + 11, y + 1, '#d6aa46');
        cell(ctx, String(r.name), X.name, y, X.crime - X.name - 6, { size: 10, kind: 'serif', color: col }); cell(ctx, String(r.sub || r.crime), X.crime, y, X.know - X.crime - 6, { size: 10, color: col }); cell(ctx, String(r.know), X.know, y, X.lv - X.know - 6, { size: 10, color: col });
        cell(ctx, String(r.lvl), X.lv, y, X.at - X.lv - 4, { size: 10, kind: 'mono', color: col }); cell(ctx, String(r.stageName), X.at, y, X.fate - X.at - 6, { size: 10, color: col }); cell(ctx, String(r.cause).replace(/^Killed by /, ''), X.fate, y, X.pts - X.fate - 6, { size: 9, color: r.won ? '#80e0a0' : '#ff9070' });
        cell(ctx, num(r.pts), X.pts, y, 52, { size: 10, kind: 'mono', align: 'right', color: '#ffe9a0' });
      }
      if (recs.length > ROWS) { var th = 356 * ROWS / recs.length, ty = 92 + (356 - th) * this.top / Math.max(1, recs.length - ROWS); ctx.fillStyle = '#1d1812'; ctx.fillRect(693, 92, 3, 356); ctx.fillStyle = '#96763a'; ctx.fillRect(693, ty, 3, th); }
      var s = recs[Math.min(this.sel, recs.length - 1)];
      if (s) { var im = COY.portraitImg ? COY.portraitImg(s.pic) : null, px = 818, fy = 322;
        ctx.fillStyle = '#0d0a08'; ctx.fillRect(716, 76, 204, 256); var gr = ctx.createRadialGradient(px, 250, 10, px, 220, 150); gr.addColorStop(0, s.won ? 'rgba(120,96,30,0.5)' : 'rgba(96,24,20,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(716, 76, 204, 256);
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(px, fy - 4, 46, 9, 0, 0, 6.2832); ctx.fill();
        if (im) { var k = Math.min(214 / im.naturalHeight, 190 / im.naturalWidth), iw = im.naturalWidth * k, ih = im.naturalHeight * k; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, px - iw / 2, fy - ih, iw, ih); }
        else T(ctx, s.pic ? '...' : 'No likeness was taken.', px, 196, { size: 10, kind: 'serif', align: 'center', color: '#6e6657' });
        ctx.strokeStyle = '#3a3328'; ctx.lineWidth = 1; ctx.strokeRect(716.5, 76.5, 203, 255);
        if (s.quick) { die(ctx, 722, 82, '#d6aa46'); T(ctx, 'QUICKPLAY', 735, 83, { size: 8, color: '#d6aa46' }); }
        T(ctx, num(s.pts) + ' points', 914, 82, { size: 10, kind: 'mono', align: 'right', color: '#ffe9a0' }); T(ctx, 'no. ' + s.rank + ' of ' + recs.length, 914, 96, { size: 8, align: 'right', color: '#958c78' });
        cell(ctx, String(s.name), 716, 338, 204, { size: 12, kind: 'serif', color: s.won ? '#ffd040' : '#f0e6c8' });
        cell(ctx, (s.sub || s.crime) + '  ·  ' + s.know, 716, 355, 204, { size: 9, color: '#aba28e' });
        cell(ctx, 'Level ' + s.lvl + '  ·  ' + s.stageName, 716, 369, 204, { size: 9, color: '#aba28e' });
        G.wrap(ctx, String(s.cause), 718, 386, 200, 12, { size: 9, kind: 'serif', max: 3, color: s.won ? '#80e0a0' : '#ff9070' });
        cell(ctx, (s.state && s.state.length ? 'At the end: ' + s.state.join(', ') : 'At the end: clothed and unchained'), 718, 424, 202, { size: 8, color: '#958c78' });
        cell(ctx, s.kills + ' slain  ·  ' + fmtTime(s.time || 0) + '  ·  seed ' + s.seed, 718, 437, 202, { size: 8, color: '#958c78' }); T(ctx, String(s.date || ''), 718, 450, { size: 8, color: '#6e6657' }); }
      else T(ctx, 'No one yet.', 818, 240, { size: 11, kind: 'serif', align: 'center', color: '#6e6657' });
      this.lmx = UI.mx; this.lmy = UI.my;
      if (UI.button(ctx, 30, 480, 120, 28, 'Back', {})) COY.setState(this.back);
      ctx.fillStyle = '#e8c860'; ctx.fillRect(170, 486, 3, 12); T(ctx, 'your last sentence', 178, 488, { size: 9, color: '#958c78' });
      T(ctx, '★ walked free     † sentence carried out', W - 30, 488, { size: 9, align: 'right', color: '#958c78' }); T(ctx, 'quickplay', W - 250, 488, { size: 9, align: 'right', color: '#958c78' }); die(ctx, W - 306, 488, '#d6aa46');
    }
  };

  // ------------------------------------------------------------------ the fire
  COY.resetAll = function () { try { COY.store.set('coy_records', []); if (COY.forgetSeen) COY.forgetSeen(); if (COY.save && COY.save.erase) COY.save.erase(); } catch (e) { COY.tallyError = COY.tallyError || e; return false; } return true; };
})(typeof window !== 'undefined' ? window : globalThis);
