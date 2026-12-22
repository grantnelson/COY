/* CRIMES OF YORE — the Dicer (v0.38)
   The man with the dice is back, and he is nobody's card player. He crouches at one end of a small carpet in a bare
   back room, behind a door, and waits; he is never met on the road.

   THE GAME is two bone dice each, thrown on the carpet. You see them thrown: the view is the mat, as a table is a
   table, with no words on it. Four wagers, each with its own chance and its own pay (D.BONES):
     high    your two against his two; the higher total takes it, and a tie is his. Even money.        575 in 1296
     pair    you call a pair on your own dice. Four for one.                                            1 in 6
     ends    you call the ends: two ones or two sixes. Twelve for one.                                  1 in 18
     prize   a fee, and you must beat him by three or more: the thing lying on the corner of the mat.   310 in 1296
   Every wager favours him, the long ones most. What you stake is yours to set, three sizes, by the depth.
   LUCK is real here and small: now and then a losing die of yours turns over once more (D.BONES.luck).
   HIS EDGE on the high roll is that ties are his, and that is because his dice are shaved. Watch them (Acuity) and
   say so, and he changes them: from then on a tie is nobody's. He packs up after D.BONES.rolls throws.

   Nothing here rolls a die of the world's except while you are gambling with him. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, G = COY.gfx, R3 = COY.r3, A = COY.audio, UI = COY.ui, W = COY.W, fl = Math.floor;
  var B = D.BONES = { stake: [10, 2], sizes: [1, 3, 8], rolls: 14, pay: { high: 1, pair: 4, ends: 12 }, prize: { by: 3, fee: [30, 6], n: 3, cls: [['potion', 4], ['scroll', 3], ['ring', 2], ['wand', 1.5], ['amulet', 1], ['gem', 2]] }, luck: [0.01, 0.003, 0.12], pace: [1.35, 1.25], acu: 12 };

  // ------------------------------------------------------------------ the man, his room and his carpet
  var R = D.ROOMS.recipes;
  if (!R.dicepit) { R.dicepit = { say: 'A bare back room. A small carpet in the middle of the floor, a man crouched at one end of it, and two dice that he keeps turning over in his fingers.', wall: ['crate', 'barrel', 'sacks', 'tallyboard', 'winejug', 'cask'], mid: [], soft: ['candlestand', 'stool', 'hoodedlantern', 'bucket'], kept: 1 }; D.SCENES.room_dicepit = { say: R.dicepit.say, rad: 0, make: function () {} }; }
  try { var M = R3.M, set = {}; set.dicemat = [function (b, f) { var bx = R3.box, red = M([120, 26, 34], 0.05, 5, { n: 0.5 }), dk = M([60, 14, 22], 0.05, 5, { n: 0.5 }), gold = M([176, 136, 60], 0.1, 6, { n: 0.4 }), bone = M([226, 218, 194], 0.3, 14), i;
      bx(b, f, -0.44, 0, -0.3, 0.44, 0.014, 0.3, dk); bx(b, f, -0.4, 0.014, -0.26, 0.4, 0.02, 0.26, red); bx(b, f, -0.34, 0.02, -0.2, 0.34, 0.023, 0.2, gold); bx(b, f, -0.32, 0.023, -0.18, 0.32, 0.026, 0.18, red);
      for (i = 0; i < 9; i++) { bx(b, f, -0.47, 0, -0.28 + i * 0.066, -0.44, 0.01, -0.25 + i * 0.066, gold); bx(b, f, 0.44, 0, -0.28 + i * 0.066, 0.47, 0.01, -0.25 + i * 0.066, gold); }
      bx(b, f, -0.06, 0.026, -0.03, -0.015, 0.071, 0.015, bone); bx(b, f, 0.04, 0.026, 0.02, 0.085, 0.071, 0.065, bone); R3.cap(b, f, [0.22, 0.03, -0.08], [0.22, 0.1, -0.08], 0.04, 0.05, M([70, 50, 36], 0.2, 8)); for (i = 0; i < 3; i++) R3.cap(b, f, [-0.24 + i * 0.03, 0.03 + i * 0.008, 0.1], [-0.24 + i * 0.03, 0.036 + i * 0.008, 0.1], 0.024, 0.024, M([214, 170, 60], 0.9, 30)); }, { flat: 2 }];
    D.ROOMS.addModels(set); } catch (e) { COY.bonesError = e; }
  function N(id, n, rar, P, say, opts) { var o = { id: id, n: n, rar: rar, P: P, say: say, opts: opts }; D.NPCS.splice(D.NPCS.length - 2, 0, o); D.NPC[id] = o; return o; }
  function stakeOf(n) { var base = B.stake[0] + ((g.area && g.area.tier) || 0) * B.stake[1]; return base * B.sizes[n.stakeI || 0]; }
  function feeOf() { return g.price(B.prize.fee[0] + ((g.area && g.area.tier) || 0) * B.prize.fee[1]); }
  function prizeOf(n) { if (n.prize === undefined) { var tot = 0, i, x; for (i = 0; i < B.prize.cls.length; i++) tot += B.prize.cls[i][1]; x = g.rng() * tot; for (i = 0; i < B.prize.cls.length; i++) { x -= B.prize.cls[i][1]; if (x <= 0) break; } try { n.prize = g.randItem(B.prize.cls[Math.min(i, B.prize.cls.length - 1)][0], 1); } catch (e) { n.prize = g.mkItem('healing', {}); } } return n.prize; }
  N('dicer', 'The Dicer', 'rare', { garb: 'fine', top: [60, 90, 70], legs: [40, 36, 40], hat: 'feather', beard: 1, hairCol: [30, 24, 20], purse: 1, skin: [206, 160, 126], thin: 0.92 },
    'He does not get up. Two dice go over and over in his fingers. "Bone, honest as the day. Whatever a day is. Put something down."', function (gg, n) { var p = g.p, st = stakeOf(n), left = (n.rolls || 0) < B.rolls, busy = !!g.bones, can = left && !busy && p.gold >= st, pz = (n.won || 0) < B.prize.n ? prizeOf(n) : null, fee = feeOf();
      var bet = function (kind) { return function () { g.rollBones(n, kind); return 'stay'; }; };
      return [{ l: 'Your stake: ' + st + ' gold (change it)', off: busy, f: function () { n.stakeI = ((n.stakeI || 0) + 1) % B.sizes.length; return 'stay'; } },
        { l: left ? 'Roll high against him. Even money' : 'He has rolled up his carpet for the day', off: !can, f: bet('high') },
        { l: 'Call a pair on your dice. Four for one', off: !can, f: bet('pair') },
        { l: 'Call the ends, two ones or two sixes. Twelve for one', off: !can, f: bet('ends') },
        { l: pz ? 'Roll for what lies on the mat: ' + g.itemName(pz, true) + ' (' + fee + 'g)' : 'There is nothing left on the mat to roll for', off: !pz || !left || busy || p.gold < fee, f: bet('prize') },
        { l: 'Watch his dice (Acuity)', off: n.accused, f: function () { n.accused = 1; if (g.check('acu', B.acu) || g.flag('racketeer')) { n.caught = 1; return 'One of his sits a hair too flat on the six. You say so, quietly. He looks at you for a while, then puts that pair in his sleeve and takes two others out of his boot. A tie is nobody\u2019s now.'; } g.luck(-1); return 'You see two dice. He sees you looking at them.'; } }]; });
  D.ENC_W.dicer = 2;   /* rare, and rarer than either card table */
  D.DENS.dicer = { rc: 'dicepit', mat: 'dicemat', say: R.dicepit.say };
  if (D.NPC_MUSIC && D.NPC_MUSIC.gambler && !D.NPC_MUSIC.dicer) D.NPC_MUSIC.dicer = D.NPC_MUSIC.gambler;
  /* he crouches, and stays where he is, turned toward his carpet */
  var an0 = g.addNpc; g.addNpc = function (id, x, y, o) { var n = an0.apply(g, arguments); if (n && o && o.squat) { n.squat = 1; n.fixed = 1; if (o.tableAt) n.ang = Math.atan2(o.tableAt[1] + 0.5 - n.y, o.tableAt[0] + 0.5 - n.x); } return n; };

  // ------------------------------------------------------------------ the throw
  function die() { return 1 + fl(g.rng() * 6); }
  /* what a throw comes to: +1 you take it, -1 he does, 0 nobody (a tie against clean dice) */
  B.judge = function (kind, me, him, clean) { var a = me[0] + me[1], b = him ? him[0] + him[1] : 0; if (kind === 'high') return a > b ? 1 : a === b && clean ? 0 : -1; if (kind === 'pair') return me[0] === me[1] ? 1 : -1; if (kind === 'ends') return me[0] === me[1] && (me[0] === 1 || me[0] === 6) ? 1 : -1; return a - b >= B.prize.by ? 1 : -1; };
  B.luckOf = function () { var p = g.p; return Math.max(0, Math.min(B.luck[2], (p.luckV || 0) * B.luck[0] + (g.attr ? g.attr('lck') : 0) * B.luck[1])); };
  g.rollBones = function (n, kind) { var p = g.p, st = kind === 'prize' ? feeOf() : stakeOf(n); if (g.bones || p.gold < st || (n.rolls || 0) >= B.rolls) return false; if (kind === 'prize' && (n.won || 0) >= B.prize.n) return false;
    var vs = kind === 'high' || kind === 'prize', me = [die(), die()], him = vs ? [die(), die()] : null, res = B.judge(kind, me, him, n.caught), turned = 0, first = null;
    if (res < 0 && g.rng() < B.luckOf()) { first = me.slice(); me[fl(g.rng() * 2)] = die(); turned = 1; res = B.judge(kind, me, him, n.caught); }
    n.rolls = (n.rolls || 0) + 1; p.gold -= st; var say, a = me[0] + me[1], b = him ? him[0] + him[1] : 0, prize = null, pay = 0;
    if (kind === 'prize') { if (res > 0) { prize = prizeOf(n); n.prize = undefined; n.won = (n.won || 0) + 1; say = a + ' to his ' + b + '. He slides it across the carpet with one finger, and does not watch it go.'; } else say = a + ' to his ' + b + '. Not by enough. He keeps the fee, and the thing stays where it lies.'; }
    else if (res > 0) { pay = st * (B.pay[kind] + 1); say = kind === 'high' ? a + ' to his ' + b + '. He pays without looking at you.' : kind === 'pair' ? 'A pair of ' + ['', 'ones', 'twos', 'threes', 'fours', 'fives', 'sixes'][me[0]] + '. He counts out four for your one, slowly.' : 'The ends. He counts out twelve for your one, and it takes him a long time.'; }
    else if (res === 0) { pay = st; say = a + ' each. With these dice a tie is nobody\u2019s. He pushes your stake back.'; }
    else say = kind === 'high' ? (a === b ? a + ' each, and a tie is his. It always was.' : a + ' to his ' + b + '. He takes it up off the carpet.') : kind === 'pair' ? 'A ' + me[0] + ' and a ' + me[1] + '. No pair. He takes it up off the carpet.' : 'A ' + me[0] + ' and a ' + me[1] + '. Not the ends. He takes it up off the carpet.';
    if (turned) say = 'One of yours wobbles on its edge and falls the other way. ' + say; if ((n.rolls || 0) >= B.rolls) say += ' Then he rolls up the carpet. That is enough for one day.';
    g.run.bonesN = (g.run.bonesN || 0) + 1; if (res > 0) g.run.bonesWon = (g.run.bonesWon || 0) + 1;
    try { if (A.clang) A.clang('diceRoll'); } catch (e) { /* no speaker */ }
    g.bones = { npc: n, kind: kind, me: me, him: him, first: first, res: res, say: say, t: 0, seed: fl(g.rng() * 1e6), stake: st, prize: kind === 'prize' ? (prize || n.prize) : null, won: !!prize, pay: pay, item: prize }; g.dialog = null; g.overlay = 'bones'; g.recalc(); return true; };
  /* what the throw came to is yours (or his) when the dice have stopped, not before: nothing is told while they are in the air */
  function settle(b) { if (!b || b.settled) return; b.settled = 1; var p = g.p; if (!p) return; if (b.pay) p.gold += b.pay; if (b.item) g.give(b.item); if (b.res > 0 && b.kind !== 'prize' && g.train) g.train('dealing', 3); g.log(b.npc.def.n + ': ' + b.say, b.res > 0 ? '#ffe060' : b.res < 0 ? '#ff9060' : '#c8c0a8'); g.recalc(); }
  g.settleBones = function () { settle(g.bones); };
  g.endBones = function () { var b = g.bones; if (!b) return; settle(b); g.bones = null; if (g.overlay === 'bones') g.overlay = null; if (g.p && !g.run.over && g.npcs.indexOf(b.npc) >= 0 && !b.npc.dead && g.dist(b.npc, g.p) < 4.5 && !g.dialog && !g.shop) g.dialog = { npc: b.npc, reply: '"' + b.say + '"' }; };

  // ------------------------------------------------------------------ the picture of it: a carpet and the dice on it, no words
  var PX = 190, PY = 56, PW = 580, PH = 400, PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function h01(a, b) { return COY.hash2(a, b, 77); }
  function drawDie(ctx, x, y, face, rot, dark, lift, glow) { var s = 34; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x + 4 + lift * 0.4, y + 6 + lift * 0.6, s * 0.62, s * 0.5, 0, 0, 6.2832); ctx.fill(); ctx.translate(x, y - lift); ctx.rotate(rot);
    ctx.fillStyle = dark ? '#16121a' : '#8f8468'; ctx.fillRect(-s / 2 + 2, -s / 2 + 3, s, s); ctx.fillStyle = dark ? '#2e2630' : '#e4dcc2'; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.fillStyle = dark ? '#3e3442' : '#f4eeda'; ctx.fillRect(-s / 2 + 2, -s / 2 + 2, s - 8, 3); ctx.fillRect(-s / 2 + 2, -s / 2 + 2, 3, s - 8); ctx.strokeStyle = dark ? '#0a080c' : '#6e6450'; ctx.lineWidth = 1; ctx.strokeRect(-s / 2 + 0.5, -s / 2 + 0.5, s - 1, s - 1);
    if (glow) { ctx.strokeStyle = glow; ctx.lineWidth = 2; ctx.strokeRect(-s / 2 - 2, -s / 2 - 2, s + 4, s + 4); }
    (PIPS[face] || []).forEach(function (q) { ctx.fillStyle = dark ? '#e8dcc0' : '#1c1418'; ctx.beginPath(); ctx.arc(q[0] * 9, q[1] * 9, 3.2, 0, 6.2832); ctx.fill(); if (!dark && face === 1) { ctx.fillStyle = '#8a1c24'; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, 6.2832); ctx.fill(); } }); ctx.restore(); }
  /* where a die is, t seconds into the throw: it comes in from its thrower's end, bouncing lower each time, and stops */
  B.dieAt = function (b, who, i, t) { var T0 = B.pace[0], u = Math.min(1, t / T0), e = 1 - Math.pow(1 - u, 3), sd = b.seed + who * 31 + i * 7, cx = PX + PW / 2, cy = PY + PH / 2, hisRow = cy - 62, myRow = cy + 62, single = !b.him;
    var tx = cx + (i ? 44 : -44) + (h01(sd, 1) - 0.5) * 36, ty = (who ? hisRow : single ? cy + 8 : myRow) + (h01(sd, 2) - 0.5) * 30, sx = cx + (h01(sd, 3) - 0.5) * 260, sy = who ? PY + 30 : PY + PH - 34;
    var lift = u < 1 ? Math.abs(Math.sin(u * Math.PI * 3.5)) * 46 * Math.pow(1 - u, 1.6) : 0, rot = (1 - e) * (5 + h01(sd, 4) * 6) * (h01(sd, 5) < 0.5 ? -1 : 1) + (h01(sd, 6) - 0.5) * 0.5;
    var fin = who ? b.him[i] : b.me[i], face = u >= 1 ? fin : b.first && !who && u > 0.8 ? b.first[i] : 1 + fl(h01(sd, 10 + fl(t * 14)) * 6); return { x: sx + (tx - sx) * e, y: sy + (ty - sy) * e, lift: lift, rot: rot, face: face, done: u >= 1 }; };
  g.drawBones = function (ctx) { var b = g.bones, i, j; if (!b) return; var frame = D.INSIDE && D.INSIDE.frame; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, COY.H);
    if (frame) frame(ctx, PX, PY, PW, PH); else { ctx.fillStyle = 'rgba(9,7,10,0.95)'; ctx.fillRect(PX, PY, PW, PH); }
    var mx = PX + 46, my = PY + 34, mw = PW - 92, mh = PH - 68; ctx.fillStyle = '#2a2420'; ctx.fillRect(PX + 12, PY + 12, PW - 24, PH - 24); for (i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#2e2824' : '#262019'; ctx.fillRect(PX + 12, PY + 12 + i * 42, PW - 24, 41); }
    for (i = 0; i < 37; i++) { ctx.fillStyle = i % 2 ? '#b08a3c' : '#8a6a2a'; ctx.fillRect(mx + 4 + i * 13.2, my - 10, 4, 10); ctx.fillRect(mx + 4 + i * 13.2, my + mh, 4, 10); }
    ctx.fillStyle = '#3c0e16'; ctx.fillRect(mx, my, mw, mh); ctx.fillStyle = '#701a24'; ctx.fillRect(mx + 8, my + 8, mw - 16, mh - 16); ctx.fillStyle = '#b08a3c'; ctx.fillRect(mx + 20, my + 20, mw - 40, mh - 40); ctx.fillStyle = '#5c141e'; ctx.fillRect(mx + 23, my + 23, mw - 46, mh - 46); ctx.fillStyle = '#7c1e28'; ctx.fillRect(mx + 34, my + 34, mw - 68, mh - 68);
    for (j = 0; j < 5; j++) for (i = 0; i < 9; i++) { var dx = mx + 62 + i * 45.5 + (j % 2) * 22, dy = my + 56 + j * 55; if (dx > mx + mw - 50) continue; ctx.fillStyle = (i + j) % 2 ? '#8e2630' : '#6a1822'; ctx.beginPath(); ctx.moveTo(dx, dy - 11); ctx.lineTo(dx + 9, dy); ctx.lineTo(dx, dy + 11); ctx.lineTo(dx - 9, dy); ctx.fill(); ctx.fillStyle = '#b08a3c'; ctx.fillRect(dx - 1, dy - 1, 2, 2); }
    for (i = 0; i < 260; i++) { ctx.fillStyle = 'rgba(0,0,0,' + (0.06 + h01(i, 3) * 0.1) + ')'; ctx.fillRect(mx + fl(h01(i, 1) * mw), my + fl(h01(i, 2) * mh), 2 + fl(h01(i, 4) * 5), 1); }
    var settled = b.t >= B.pace[0], n = Math.min(10, Math.max(2, Math.round(b.stake / 12))), cx0 = mx + 74, cyMine = my + mh - 58, cyHis = my + 58, where = !settled ? cyMine : b.res > 0 ? cyMine : b.res < 0 ? cyHis : cyMine;
    for (i = 0; i < n * (settled && b.res > 0 && b.kind !== 'prize' ? 2 : 1); i++) { var qx = cx0 + (i % 5) * 9 + (fl(i / 5) % 2) * 4, qy = where - fl(i / 5) * 5 - (i % 2) * 2; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(qx + 1, qy + 2, 8, 4.5, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#a87c28'; ctx.beginPath(); ctx.ellipse(qx, qy + 1, 8, 4.5, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#e0b850'; ctx.beginPath(); ctx.ellipse(qx, qy, 8, 4.5, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#f6dc88'; ctx.fillRect(qx - 4, qy - 2, 4, 1); }
    if (b.prize) { var pxp = mx + mw - 84, pyp = settled && b.won ? cyMine : cyHis + 6; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(pxp, pyp + 12, 24, 9, 0, 0, 6.2832); ctx.fill(); try { var sp = COY.floorSprite && COY.floorSprite(b.prize, g.run), pic = sp && COY.art && COY.art.fitPic ? COY.art.fitPic(sp, 44) : sp; if (pic) { var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(pic, pxp - 22, pyp - 26, 44, 44); ctx.imageSmoothingEnabled = sm; } } catch (e) { ctx.fillStyle = '#c8ae6a'; ctx.fillRect(pxp - 8, pyp - 8, 16, 16); } }
    var list = []; if (b.him) for (i = 0; i < 2; i++) list.push([1, i]); for (i = 0; i < 2; i++) list.push([0, i]);
    list.forEach(function (q) { var d = B.dieAt(b, q[0], q[1], b.t), mine = !q[0], lit = settled && ((mine && b.res > 0) || (!mine && b.res < 0)); drawDie(ctx, d.x, d.y, d.face, d.rot, !mine, d.lift, lit ? (mine ? '#ffe060' : '#d04050') : null); });
    var bx = PX + PW - 50, by = PY + PH - 38, bh = UI.over(bx, by, 34, 22); UI.regs.BonesClose = { x: bx, y: by, w: 34, h: 22, off: false }; ctx.fillStyle = bh ? '#4c4438' : '#2a2830'; ctx.fillRect(bx, by, 34, 22); ctx.strokeStyle = bh ? '#e8c860' : '#96763a'; ctx.lineWidth = 1; ctx.strokeRect(bx + 2.5, by + 2.5, 29, 17); ctx.strokeStyle = bh ? '#ffe9a0' : '#c8ae6a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(bx + 12.5, by + 6.5); ctx.lineTo(bx + 21.5, by + 15.5); ctx.moveTo(bx + 21.5, by + 6.5); ctx.lineTo(bx + 12.5, by + 15.5); ctx.stroke();
    if (UI.clicked) { UI.clicked = false; if (bh || settled) g.endBones(); else { b.t = B.pace[0]; settle(b); } } };
  var dr0 = g.draw; g.draw = function (ctx) { dr0.apply(g, arguments); if (g.overlay === 'bones' && g.bones && g.p) g.drawBones(ctx); };
  var kt0 = g.keysTop; g.keysTop = function () { var P = COY.pressed; if (g.overlay === 'bones' && g.bones) { if (P.escape || P.enter || P[' '] || P.e) { if (g.bones.t >= B.pace[0] || P.escape) g.endBones(); else { g.bones.t = B.pace[0]; settle(g.bones); } } COY.pressed = {}; return; } return kt0.apply(g, arguments); };
  var st0 = g.start; if (st0) g.start = function () { g.bones = null; return st0.apply(g, arguments); };
  var up0 = g.update; g.update = function (dt) { var r = up0.apply(g, arguments); try { var b = g.bones; if (b) { if (g.run.over || !g.p || g.npcs.indexOf(b.npc) < 0 || b.npc.dead || g.dist(b.npc, g.p) > 4.5 || g.overlay !== 'bones') { settle(b); g.bones = null; if (g.overlay === 'bones') g.overlay = null; } else { b.t += Math.min(0.1, dt || 0.016); if (b.t >= B.pace[0]) settle(b); if (b.t >= B.pace[0] + B.pace[1]) g.endBones(); } } } catch (e) { COY.bonesError = COY.bonesError || e; } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
