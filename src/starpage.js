/* CRIMES OF YORE: v0.48. THE HEAVENS: what is known, what is said, and the page.

   KNOWING THE DAY. When a sentence begins you know the date: it is said once. After that nobody tells you. The world keeps its
   count whether you do or not, and under the ground one day is like another. A BRASS EPHEMERIS (rare) tells the day, the season,
   both moons, where every wanderer stands, what is coming, and what all of it is doing to you, in numbers.
   Without one you have your birth chart, which you have always known, and a feeling.

   THE PAGE (U). Four leaves: your birth; the sky now; the heavens; the year. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, G = COY.gfx, T = G.text, W = COY.W, H = COY.H, S = D.STARS, fl = Math.floor, PI2 = Math.PI * 2, cos = Math.cos, sin = Math.sin;
  var X0 = W / 2 - 446, Y0 = 26, GOLD = '#ffd878', DIM = '#8a8490', INK = '#d8d0b8', VIO = '#c8b8ff', GOOD = '#80e090', BAD = '#ff8870';
  D.ITEMS.ephemeris = { id: 'ephemeris', cls: 'tool', n: 'brass ephemeris', w: 1, cost: 400, p: 1, d: 'Brass wheels within wheels, turning of themselves. It shows the day, both moons, where every wanderer stands, what is coming, and what the sky is doing to you. Read it with U.' };
  function has() { var p = g.p; return !!(p && p.inv && p.inv.some(function (q) { return q.k === 'ephemeris'; })); }
  g.hasEphemeris = has;
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ------------------------------------------------------------------ words for what it does
  var CH = [['luck', 'Luck', 'fortune leans your way', 'fortune looks away'], ['magic', 'The art', 'the art comes easier', 'the art comes harder'], ['might', 'Your blows', 'your arm is heavier', 'your arm is lighter'], ['taken', 'Harm taken', 'blows bite deeper', 'blows bite less'],
    ['heal', 'Healing', 'wounds close well', 'wounds close slowly'], ['crit', 'Sure strikes', 'your blows find the place', 'your blows go wide'], ['resist', 'Warding', 'wards hold', 'wards run thin'], ['stealth', 'Going unseen', 'you pass unseen', 'you are easily seen']];
  function num(k, v) { if (k === 'luck') return (v > 0 ? '+' : '') + (Math.round(v * 10) / 10); var n = Math.round(v * 1000) / 10; return (n > 0 ? '+' : '') + n + (k === 'stealth' ? '' : '%'); }
  function good(k, v) { return k === 'taken' ? v < 0 : v > 0; }
  /* one line for a set of effects: in numbers for those who can read the sky, in words for those who cannot */
  S.effects = function (m, exact) { var out = []; CH.forEach(function (c) { var v = m[c[0]]; if (!v || Math.abs(v) < 0.004) return; out.push(exact ? c[1] + ' ' + num(c[0], v) : (v > 0 ? c[2] : c[3])); }); return out.join(exact ? '  \u00b7  ' : ', '); };
  S.feeling = function (score) { return score > 0.09 ? 'The days are with you.' : score > 0.03 ? 'The days lean your way, a little.' : score < -0.09 ? 'Something is set against you.' : score < -0.03 ? 'The days lean against you, a little.' : 'Nothing presses on you either way.'; };
  /* what is coming: the next few things worth knowing in the next forty days */
  S.coming = function (T0, days) { var out = [], seen = {}, i; S.sky(T0).events.forEach(function (e) { seen[e.id] = 1; }); var s0 = S.sky(T0).season;
    for (i = 1; i <= days && out.length < 4; i++) { var sk = S.sky(fl(T0) + i + 0.5); sk.events.forEach(function (e) { if (seen[e.id] || out.length >= 4) return; seen[e.id] = 1; if (e.major || e.id === 'enyo' || e.id === 'eosback' || e.id === 'even' || e.id === 'longday' || e.id === 'longnight' || e.id === 'tears' || e.id === 'sparks' || e.id === 'sothis') out.push({ days: i, n: e.n, major: e.major }); });
      if (sk.season !== s0 && out.length < 4 && !seen['s' + sk.season]) { seen['s' + sk.season] = 1; s0 = sk.season; out.push({ days: i, n: sk.season < 12 ? 'Hyperion enters ' + S.signs[sk.season].n : 'Hyperion enters the Breach' }); } }
    return out; };

  // ------------------------------------------------------------------ said aloud
  function tick() { var run = g.run, p = g.p; if (!run || !p || run.over || g.noStars) return; var c = g.cal(); if (!c) return; var Tn = g.calNow();
    if (!c.said) { c.said = 1; if (run.time - c.time0 < 5) { var s0 = S.sky(Tn); g.log('It is ' + S.dateStr(Tn) + ' ' + S.count + ', the ' + S.watch(s0.date.hour) + '. ' + (s0.season < 12 ? 'The Sun is in ' + S.signs[s0.season].n : 'The Sun is in the Breach') + '; Phoebe is ' + S.moonWord(s0.phoebe) + '. Nobody will tell you the day again.', VIO); c.key = fl(Tn * 8); c.dayN = fl(Tn); c.ev = s0.events.map(function (e) { return e.id; }).join(); g.recalc(); return; } }
    var key = fl(Tn * 8); if (c.key === key) return; c.key = key; var st = g.stars(), eph = has(), ids = st.sky.events.map(function (e) { return e.id; }), was = (c.ev || '').split(',');
    st.sky.events.forEach(function (e) { if (was.indexOf(e.id) >= 0) return; if (eph) g.log('The ephemeris turns. ' + e.n + '. ' + e.say, e.major ? '#ffb0e0' : VIO); else if (e.major && e.feel) g.log(e.feel, '#ffb0e0'); });
    was.forEach(function (id) { if (id && ids.indexOf(id) < 0 && /^(hollow|sunout|redmoon|veil|great|gather|comet)$/.test(id)) g.log(eph ? 'The ephemeris turns. It has passed.' : 'Whatever it was, it has passed.', VIO); });
    c.ev = ids.join(); if (c.dayN !== fl(Tn)) { var newSeason = S.date(Tn).doy % 30 === 0 || S.date(Tn).doy === 360; c.dayN = fl(Tn); if (eph) g.log('The ephemeris turns: ' + S.dateStr(Tn, true) + '.' + (newSeason ? ' ' + (st.sky.season < 12 ? 'Hyperion enters ' + S.signs[st.sky.season].n + '.' : 'Hyperion enters the Breach.') : ''), VIO); }
    g.recalc(); }
  var sim0 = g.sim; g.sim = function (dt) { var r = sim0.apply(g, arguments); try { if (dt > 0) tick(); } catch (e) { COY.starError = COY.starError || e; } return r; };
  var rest0 = g.rest; if (rest0) g.rest = function () { var r = rest0.apply(g, arguments); try { tick(); } catch (e) { COY.starError = COY.starError || e; } return r; };

  // ------------------------------------------------------------------ the ephemeris in the pack and on the HUD
  var ci0 = g.cardInfo; g.cardInfo = function (it) { if (it && it.k === 'ephemeris') { var s = g.stars(); return s && !g.noStars ? cap(S.dateStr(s.T)) + ' ' + S.count + '. ' + (s.sky.season < 12 ? 'The season of ' + S.signs[s.sky.season].n : 'The Hollow Days') + '. Phoebe is ' + S.moonWord(s.sky.phoebe) + '. Read it with U.' : D.ITEMS.ephemeris.d; } return ci0 ? ci0.apply(g, arguments) : null; };
  var use0 = g.useItem; g.useItem = function (it) { if (it && it.k === 'ephemeris') { if (g.noStars) { g.log('Its wheels are still.'); return false; } g.overlay = 'stars'; g.starTab = 1; return true; } return use0.apply(g, arguments); };
  var vb0 = g.verb; if (vb0) g.verb = function (it) { if (it && it.k === 'ephemeris') return 'Read'; return vb0.apply(g, arguments); };
  var lt0 = g.lightTags; g.lightTags = function (tags) { if (lt0) lt0.apply(g, arguments); if (g.noStars || !has()) return; var s = g.stars(); if (!s) return; var d = s.sky.date; tags.push([d.hollow ? 'HOLLOW DAY ' + d.day : d.day + ' ' + S.months[d.month].toUpperCase(), VIO]); s.sky.events.forEach(function (e) { if (e.major) tags.push([e.n.toUpperCase(), '#ffb0e0']); }); };

  // ------------------------------------------------------------------ the page
  var TABS = ['YOUR BIRTH', 'THE SKY NOW', 'THE HEAVENS', 'THE YEAR'];
  function pos(cx, cy, lon, r) { var a = lon * Math.PI / 180; return [cx - r * cos(a), cy + r * sin(a)]; }
  function moon(ctx, x, y, r, ph, lit, dark) { var k = (1 - cos(PI2 * ph)) / 2, wax = ph < 0.5; ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.fill(); ctx.fillStyle = lit; ctx.beginPath(); ctx.arc(x, y, r, wax ? -Math.PI / 2 : Math.PI / 2, wax ? Math.PI / 2 : Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = k < 0.5 ? dark : lit; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(1 - 2 * k) * r, r, 0, 0, PI2); ctx.fill(); ctx.strokeStyle = '#5a4e38'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r + 0.5, 0, PI2); ctx.stroke(); }
  /* the wheel: the twelve houses and the Breach round the rim, one ring for each body inside; a filled mark where it stood at the birth, a hollow one where it stands now (only for those who can know that) */
  function wheel(ctx, cx, cy, ch, sk) { var R1 = 150, R2 = 178, i, a, p1, p2, deg = 360 / 365;
    ctx.strokeStyle = '#5a4e38'; ctx.lineWidth = 1; [R1, R2].forEach(function (r) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, PI2); ctx.stroke(); });
    for (i = 0; i <= 12; i++) { var l0 = i * 30 * deg, l1 = (i === 12 ? 365 : (i + 1) * 30) * deg, hot = sk && sk.season === i, mine = ch.sun === i;
      if (hot || mine || i === 12) { ctx.fillStyle = i === 12 ? 'rgba(0,0,0,0.6)' : hot ? 'rgba(200,184,255,0.2)' : 'rgba(255,216,120,0.14)'; ctx.beginPath(); for (a = l0; a <= l1 + 0.01; a += (l1 - l0) / 8) { p1 = pos(cx, cy, a, R2); if (a === l0) ctx.moveTo(p1[0], p1[1]); else ctx.lineTo(p1[0], p1[1]); } for (a = l1; a >= l0 - 0.01; a -= (l1 - l0) / 8) { p1 = pos(cx, cy, a, R1); ctx.lineTo(p1[0], p1[1]); } ctx.closePath(); ctx.fill(); }
      p1 = pos(cx, cy, l0, R1); p2 = pos(cx, cy, l0, R2); ctx.strokeStyle = '#5a4e38'; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      if (i < 12) { p1 = pos(cx, cy, (l0 + l1) / 2, R2 + 15); T(ctx, S.signs[i].n.replace('the ', '').toUpperCase(), p1[0], p1[1] - 5, { size: 8, align: 'center', color: mine ? GOLD : hot ? VIO : '#a89868' }); } }
    S.bodies.forEach(function (b, j) { var r = 34 + j * 13.5; ctx.strokeStyle = 'rgba(120,108,80,0.28)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, PI2); ctx.stroke();
      if (sk) { p1 = pos(cx, cy, sk.lon[b.id], r); ctx.strokeStyle = b.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p1[0], p1[1], 4, 0, PI2); ctx.stroke(); ctx.lineWidth = 1; }
      p1 = pos(cx, cy, ch.lon[b.id], r); ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(p1[0], p1[1], 3.2, 0, PI2); ctx.fill(); p2 = pos(cx, cy, ch.lon[b.id] + 600 / r, r); T(ctx, b.tag, p2[0], p2[1] - 4, { size: 8, align: 'center', color: b.col }); });
    ctx.fillStyle = '#3a4a6a'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, PI2); ctx.fill(); T(ctx, 'the world', cx, cy + 8, { size: 8, align: 'center', color: DIM }); }
  function head(ctx, s, x, y) { T(ctx, s, x, y, { size: 9, color: '#a89868' }); return y + 14; }
  function leafBirth(ctx, st, eph) { var ch = st.chart, c = g.cal(), x = X0 + 470, w = 398, y = Y0 + 76, i;
    wheel(ctx, X0 + 232, Y0 + 284, ch, eph ? st.sky : null); T(ctx, eph ? 'filled: at your birth' : 'where each stood', X0 + 26, Y0 + 70, { size: 8, color: DIM }); T(ctx, eph ? 'ring: where it stands now' : 'at your birth', X0 + 26, Y0 + 81, { size: 8, color: DIM });
    T(ctx, 'Born ' + S.dateStr(ch.T) + ' ' + S.count, x, y, { size: 12, color: GOLD }); y += 17; T(ctx, 'in the ' + S.watch(ch.hour) + '. Aged ' + c.age + '.', x, y, { size: 10, color: INK }); y += 20;
    [['The Sun', ch.sun], ['Phoebe', ch.moon], ['Rising', ch.rising]].forEach(function (q) { var sg = S.sign(q[1]); T(ctx, q[0] === 'Rising' ? cap(sg.n) + ' rising' : q[0] + ' in ' + sg.n, x, y, { size: 11, color: INK }); T(ctx, sg.star + (q[1] < 12 ? '  \u00b7  ' + S.tempers[sg.temper].n : ''), x + w, y, { size: 9, align: 'right', color: DIM }); y += 14; if (q[0] !== 'Rising' || true) y += G.wrap(ctx, q[0] === 'The Sun' ? sg.says : q[0] === 'Phoebe' ? 'In what you feel and how you mend: ' + sg.says.charAt(0).toLowerCase() + sg.says.slice(1) : 'How you are met: ' + sg.says.charAt(0).toLowerCase() + sg.says.slice(1), x, y, w, 12, { size: 9, color: '#b0a890' }) + 7; });
    y = head(ctx, 'MARKS OF THE HOUR', x, y + 2); if (!ch.marks.length) { T(ctx, 'None. An ordinary hour.', x, y, { size: 10, color: '#b0a890' }); y += 16; } else ch.marks.slice(0, 2).forEach(function (q) { T(ctx, q.n, x, y, { size: 10, color: '#ffb0e0' }); y += 13; y += G.wrap(ctx, q.say, x, y, w, 12, { size: 9, color: '#b0a890' }) + 5; });
    y = head(ctx, 'THE LONG WHEELS', x, y + 2); var Tn = st.T, yrs = function (id, per, target) { var now = S.lon(id, Tn), want = (ch.lon[id] + target) % 360, dl = ((want - now) % 360 + 360) % 360; return dl / 360 * per / 365; };
    var th = yrs('themis', 4380, 0), kr = yrs('kronos', 10950, 0), er = yrs('erebos', 30660, 180), near = function (v, per) { return v < 0.7 || v > per - 0.7; };
    [['Themis', near(th, 12) ? 'is come round to her place at your birth. A year of fortune.' : 'comes round to her place at your birth in ' + Math.max(1, Math.round(th)) + (Math.round(th) > 1 ? ' years.' : ' year.')],
     ['Kronos', near(kr, 30) && c.age > 20 ? 'has returned. These are the reckoning years.' : 'returns in ' + Math.max(1, Math.round(kr)) + (Math.round(kr) > 1 ? ' years.' : ' year.')],
     ['Erebos', near(er, 84) ? 'stands against your birth now, as he does once in a life.' : c.age > 43 ? 'has opposed you already, at forty-two. He will not again.' : 'will stand against your birth in ' + Math.max(1, Math.round(er)) + (Math.round(er) > 1 ? ' years.' : ' year.')]].forEach(function (q) { T(ctx, q[0], x, y, { size: 10, color: INK }); T(ctx, q[1], x + 52, y, { size: 9, color: '#b0a890' }); y += 13; });
    y = head(ctx, 'BY NATURE', x, y + 6); var nat = S.nature(ch).m, nm = {}, k; for (k in nat) nm[k] = k === 'luck' ? Math.round(nat[k]) : nat[k]; var line = S.effects(nm, eph); G.wrap(ctx, line ? (eph ? line : cap(line) + '.') : 'Nothing much either way.', x, y, w, 12, { size: 9, color: INK }); }
  function fx(ctx, m, x, y, w, exact) { var parts = [], xx = x; CH.forEach(function (c) { var v = m[c[0]]; if (!v || Math.abs(v) < 0.004) return; parts.push([exact ? c[1] + ' ' + num(c[0], v) : (v > 0 ? c[2] : c[3]), good(c[0], v) ? GOOD : BAD]); });
    ctx.font = G.font(9); parts.forEach(function (q, i) { var tw = ctx.measureText(q[0]).width; if (xx + tw > x + w && xx > x) { xx = x; y += 12; } T(ctx, q[0], xx, y, { size: 9, color: q[1] }); xx += tw + 12; }); return y + 12; }
  function leafNow(ctx, st, eph) { var c = g.cal(), sk = st.sky, x = X0 + 40, y = Y0 + 80, w = 380, i;
    if (!eph) { w = 620; x = X0 + 136; y = Y0 + 110; var s0 = S.sky(c.t0); y += G.wrap(ctx, 'You woke on ' + S.dateStr(c.t0) + ' ' + S.count + ', in the ' + (s0.season < 12 ? 'season of ' + S.signs[s0.season].n : 'Hollow Days') + '. Phoebe was ' + S.moonWord(s0.phoebe) + '.', x, y, w, 16, { size: 12, color: INK }) + 8;
      y += G.wrap(ctx, 'You have kept no count since. Down here one day is like another, and the sky goes on without you.', x, y, w, 15, { size: 11, color: '#b0a890' }) + 14;
      if (g.area && g.area.def.out) { y += G.wrap(ctx, g.night() > 0.5 ? 'Overhead it is night, and Phoebe is ' + S.moonWord(sk.phoebe) + '.' : 'Overhead it is day.', x, y, w, 15, { size: 11, color: VIO }) + 14; }
      T(ctx, S.feeling(st.m.score), x, y, { size: 13, color: st.m.score > 0.03 ? GOOD : st.m.score < -0.03 ? BAD : INK }); y += 26;
      sk.events.forEach(function (e) { if (e.major && e.feel) y += G.wrap(ctx, e.feel, x, y, w, 15, { size: 11, color: '#ffb0e0' }) + 8; });
      y += 10; G.wrap(ctx, 'What day it is, what stands where, and what it is doing to you: a brass ephemeris would tell you. They are rare.', x, y, w, 14, { size: 10, color: DIM }); return; }
    T(ctx, cap(S.dateStr(st.T)) + ' ' + S.count, x, y, { size: 13, color: GOLD }); y += 19; T(ctx, 'The ' + S.watch(sk.date.hour) + '. ' + cap(S.seasons[sk.date.season]) + '.', x, y, { size: 10, color: INK }); y += 18;
    if (sk.season < 12) { var sg = S.signs[sk.season]; T(ctx, 'The season of ' + sg.n, x, y, { size: 11, color: VIO }); T(ctx, sg.star + '  \u00b7  ' + S.tempers[sg.temper].n + ', of ' + S.tempers[sg.temper].of, x + w, y, { size: 9, align: 'right', color: DIM }); y += 15; y = fx(ctx, sg.m, x, y, w, true) + 8; } else { T(ctx, 'The Hollow Days', x, y, { size: 11, color: '#ffb0e0' }); y += 22; }
    moon(ctx, x + 9, y + 9, 8, sk.phoebe, '#d8dcec', '#22222c'); T(ctx, 'Phoebe is ' + S.moonWord(sk.phoebe) + ' (day ' + (fl(sk.phoebe * 30) + 1) + ' of 30)', x + 26, y + 3, { size: 10, color: INK }); y += 24;
    moon(ctx, x + 9, y + 9, 6, sk.hecate, '#8a6ab8', '#16121c'); T(ctx, 'Hecate, day ' + (fl(sk.hecate * 81) + 1) + ' of 81' + (sk.hecate < 0.12 ? ': in her dark' : Math.abs(sk.hecate - 0.5) < 0.06 ? ': her face is turned to us' : ''), x + 26, y + 3, { size: 10, color: INK }); y += 26;
    y = head(ctx, 'WHERE THE WANDERERS STAND', x, y); var wl = ['eos', 'kypris', 'enyo', 'themis', 'kronos', 'erebos'].map(function (id) { return S.body[id].n + ' in ' + S.sign(S.signOf(sk.lon[id])).n + (id === 'eos' && sk.eosRetro ? ' (backward)' : id === 'kypris' ? (sk.kEl > 0 ? ' (at evening)' : ' (at morning)') : ''); }).join('.  ');
    y += G.wrap(ctx, wl + '.', x, y, w, 12, { size: 9, color: '#b0a890' }) + 4; T(ctx, 'Nemesis keeps the Age of ' + S.sign(sk.age).n + '.', x, y, { size: 9, color: '#b0a890' }); y += 20;
    y = head(ctx, 'WHAT IS COMING', x, y); var cm = S.coming(st.T, 40); if (!cm.length) { T(ctx, 'Nothing of note in forty days.', x, y, { size: 10, color: '#b0a890' }); } cm.forEach(function (q) { T(ctx, 'In ' + q.days + (q.days > 1 ? ' days' : ' day'), x, y, { size: 10, color: DIM }); T(ctx, q.n, x + 76, y, { size: 10, color: q.major ? '#ffb0e0' : INK }); y += 14; });
    x = X0 + 462; w = 404; y = Y0 + 80; y = head(ctx, 'AT WORK ON YOU', x, y); var lim = Y0 + 400, KC = { birth: GOLD, season: VIO, age: DIM, sky: VIO, you: '#a8e0c8' }, shown = 0;
    for (i = 0; i < st.list.length; i++) { var q = st.list[i], rows = q.major && q.say ? 3 : 1; if (y + 26 * rows > lim + 14) { T(ctx, 'and ' + (st.list.length - i) + ' more', x, y, { size: 9, color: DIM }); y += 13; break; } T(ctx, cap(q.n), x, y, { size: 10, color: q.major ? '#ffb0e0' : KC[q.kind] || INK }); y += 13; if (q.major && q.say) y += G.wrap(ctx, q.say, x + 10, y, w - 10, 11, { size: 8, color: '#b0a890' }) + 1; y = fx(ctx, q.m, x + 10, y, w - 10, true) + 3; shown++; }
    ctx.fillStyle = '#5a4e38'; ctx.fillRect(x, Y0 + 424, w, 1); T(ctx, 'IN SUM', x, Y0 + 432, { size: 9, color: '#a89868' }); var any = CH.some(function (cq) { return st.m[cq[0]]; }); if (any) fx(ctx, st.m, x, Y0 + 446, w, true); else T(ctx, 'Nothing either way.', x, Y0 + 446, { size: 9, color: INK }); }
  function leafHeavens(ctx) { var x = X0 + 34, y = Y0 + 76, w = 824; S.bodies.concat(S.suns).forEach(function (b, i) { if (i === S.bodies.length) { y += 4; ctx.fillStyle = '#5a4e38'; ctx.fillRect(x, y, w, 1); y += 6; T(ctx, 'OTHER SUNS', x, y, { size: 9, color: '#a89868' }); y += 14; }
      T(ctx, b.n, x, y, { size: 11, color: b.col || GOLD }); T(ctx, b.kind, x + 78, y + 1, { size: 9, color: DIM }); var hgt = G.wrap(ctx, b.of, x + 212, y + 1, w - 212, 12, { size: 9, color: INK }); y += Math.max(14, hgt) + 5; }); }
  function leafYear(ctx, st, eph) { var x = X0 + 30, y = Y0 + 74, cols = [0, 26, 108, 170, 286, 372, 428, 500], hd = ['', 'MONTH', 'SEASON', 'HOUSE', 'ITS STAR', 'TEMPER', 'RULED BY', 'WHILE THE SUN IS IN IT'], i;
    hd.forEach(function (h, j) { T(ctx, h, x + cols[j], y, { size: 8, color: '#a89868' }); }); y += 14;
    for (i = 0; i < 12; i++) { var sg = S.signs[i], now = eph && st.sky.season === i, mine = st.chart.sun === i; if (now) { ctx.fillStyle = 'rgba(200,184,255,0.12)'; ctx.fillRect(x - 6, y - 3, 842, 20); } var col = now ? VIO : mine ? GOLD : INK;
      T(ctx, String(i + 1), x + cols[0], y, { size: 9, color: DIM }); T(ctx, S.months[i], x + cols[1], y, { size: 10, color: col }); T(ctx, S.seasons[fl(i / 3)], x + cols[2], y, { size: 9, color: DIM }); T(ctx, cap(sg.n), x + cols[3], y, { size: 10, color: col }); T(ctx, sg.star, x + cols[4], y, { size: 9, color: DIM }); T(ctx, S.tempers[sg.temper].n, x + cols[5], y, { size: 9, color: '#b0a890' }); T(ctx, S.body[sg.ruler].n, x + cols[6], y, { size: 9, color: S.body[sg.ruler].col });
      T(ctx, eph ? S.effects(sg.m, true) : cap(S.effects(sg.m, false)), x + cols[7], y, { size: 9, color: '#b0a890' }); y += 20; }
    y += 4; ctx.fillStyle = '#5a4e38'; ctx.fillRect(x, y, 836, 1); y += 8; y += G.wrap(ctx, 'Each month is thirty days and the season of one house. After Solmath come the five Hollow Days, when the Sun crosses the Breach (Al-Thughra) where no house stands: the art runs wild, wards thin, and fortune is away. Then Lencten, and the count of the year goes up by one.', x, y, 836, 13, { size: 9, color: INK }) + 6;
    y += G.wrap(ctx, 'The houses come in four tempers, three houses to each: Iron, of the arm; Salt, of the body; Breath, of the wits; Ash, of the art. When the Sun is in a house of your own temper the season is kindred to you; three houses from your own it stands cross; six houses off it stands against you.', x, y, 836, 13, { size: 9, color: '#b0a890' }) + 6;
    G.wrap(ctx, 'Gold: the house the Sun was in at your birth.' + (eph ? ' Violet: the house it is in today.' : ' Which house it is in today, only an ephemeris will say.'), x, y, 836, 13, { size: 9, color: DIM }); }
  function drawPage(ctx) { var st = g.stars(), eph = has() && !g.noStars, tab = g.starTab = Math.max(0, Math.min(3, g.starTab || 0)), i; ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(0, 0, W, H); G.panel(ctx, X0, Y0, 892, 488, { gold: true, dark: 0.45 }); G.title(ctx, 'THE HEAVENS', W / 2, Y0 + 8, 20);
    for (i = 0; i < 4; i++) { var tx = X0 + 24 + i * 150; ctx.fillStyle = i === tab ? 'rgba(255,216,120,0.14)' : 'rgba(0,0,0,0.3)'; ctx.fillRect(tx, Y0 + 44, 142, 18); ctx.strokeStyle = i === tab ? '#c8a030' : '#4a4030'; ctx.lineWidth = 1; ctx.strokeRect(tx + 0.5, Y0 + 44.5, 141, 17); T(ctx, (i + 1) + '  ' + TABS[i], tx + 71, Y0 + 48, { size: 9, align: 'center', color: i === tab ? GOLD : DIM }); }
    T(ctx, '1-4 or Tab: turn the leaf     U or Esc: close', X0 + 868, Y0 + 48, { size: 9, align: 'right', color: DIM });
    if (!st) return; if (tab === 0) leafBirth(ctx, st, eph); else if (tab === 1) leafNow(ctx, st, eph); else if (tab === 2) leafHeavens(ctx); else leafYear(ctx, st, eph); }
  g.drawStars = drawPage;
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed; if (g.overlay === 'stars') { if (P.u || P.escape) { g.overlay = null; COY.pressed = {}; return; } for (var i = 0; i < 4; i++) if (P[String(i + 1)]) g.starTab = i; if (P.tab || P.arrowright) g.starTab = ((g.starTab || 0) + 1) % 4; if (P.arrowleft) g.starTab = ((g.starTab || 0) + 3) % 4; COY.pressed = {}; return; }
    if (P.u && !g.overlay && !g.dialog && !g.shop && !g.choices && g.run && !g.run.over && !(g.modal && g.modal())) { g.overlay = 'stars'; P.u = false; return; } return kt0.apply(g, arguments); };
  var dr0 = g.draw; g.draw = function (ctx) { dr0.apply(g, arguments); if (g.overlay === 'stars' && g.p && g.run) { try { drawPage(ctx); } catch (e) { COY.starError = COY.starError || e; } } };
})(typeof window !== 'undefined' ? window : globalThis);
