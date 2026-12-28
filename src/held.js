/* CRIMES OF YORE: v0.57. THE HELD. What the warders keep behind a locked door and chained to the wall, because they could not
   think what else to do with it.

   WHERE. A barred cell, a cage, a torture room or an oubliette that holds no captive of the friendly kind may hold one of these
   instead (D.HELD.p). The friendly captives are where they were, every one. Not on the floor you wake on.

   THE CHAIN. Each is stapled to the wall furthest from its door, on a chain of a length that was thrown for it: some can barely
   leave the wall, and the longest reaches one pace past the door and no further. Until the door is open it cannot be reached and
   cannot reach, and is not hunting anybody (it is held, in the game's own sense of the word). Hurt it from where it cannot answer, by a third of its life, and the staple
   comes out of the wall.

   WHO. All of them are shaped like people. Some are prisoners like you (a name, a crime, a face of their own); some are things
   that were people. Every one has a name built for it, and may be uncommon or rare. They are far stronger than what walks the
   floor: that is why they are in there.

   WHAT THEY SAY. Some call out when they hear you pass. Some have something to say when the lock turns.

   WHY OPEN IT. The warders keep a strongbox in with each: nobody steals from a room with that in it.

   THE KEY. A cell key opens the door and is spent, as ever. The Jail Master's own key opens every cell and is never spent.

     D.HELD                 the numbers, the kinds, the lines
     F.held                 a floor's, as made: { kind, x, y, ax, ay, len, rank, di, shout, open, seed }
     e.leash                on a living one: { ax, ay, len, di, pull }
     g.leashNear()          the open-doored one whose chain could reach the hero, if any (the autoplay keeps out of it)
     D.HELD.off = 1         none of them (for measuring) */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, R3 = COY.r3, A = COY.audio, fl = Math.floor;
  function err(e) { COY.heldError = COY.heldError || e; }
  function F(id, n, P, lv, hp, dmg, spd, ac, tags, lore, o) { var d = { id: id, n: n, rig: 'human', P: P, lv: lv, hp: hp, dmg: dmg, spd: spd, ac: ac, ai: 'melee', tags: tags, lore: lore, asIs: 1 }; if (o) for (var k in o) d[k] = o[k]; D.FOES[id] = d; return d; }

  // ------------------------------------------------------------------ who is kept
  F('condemned', 'condemned prisoner', { garb: 'rags', top: [92, 82, 68], legs: [70, 62, 52], hair: 1, shackle: 1, barefoot: 1 }, 6, 40, [4, 10], 3.2, 1, 'human',
    'Taken for something. So were you. It has had longer to think about it, and has thought of nothing else.');
  F('unfed', 'starveling', { garb: 'rags', torn: 1, top: [64, 58, 52], legs: [54, 50, 46], skin: [168, 172, 160], hair: 1, longHair: 1, hairCol: [60, 56, 50], thin: 0.8, stoop: 0.7, sunken: 1, fangs: 1, claws: 1, eye: [240, 236, 200], shackle: 1, barefoot: 1, hunch: 0.2 }, 6, 34, [4, 9], 3.9, 0, 'human',
    'They stopped feeding this row in the spring. It did not stop eating.', { ab: 'disease' });
  F('oathbroken', 'oathbroken knight', { garb: 'plate', top: [84, 70, 62], legs: [66, 56, 50], trim: [120, 60, 40], torn: 1, cloak: [70, 18, 18], hair: 1, longHair: 1, hairCol: [150, 148, 144], beard: 3, bulk: 1.25, h: 1.08, shoulder: 1.1, pauldron: 1, shackle: 1, scar: 1 }, 8, 62, [6, 13], 2.6, 6, 'human',
    'He killed his lord\u2019s children. They left the armour on him so that it would take longer.');
  F('boundwitch', 'bound witch', { breast: 1, fem: 1, fit: 1, hip: 1.08, skin: [228, 218, 222], hair: 2, hstyle: 2, hairC: [14, 10, 16], eyeGlow: [190, 110, 255], lip: [96, 14, 60], collar: 1, garb: 'rags', top: [44, 30, 48], paint: [70, 40, 90], shackle: 1, barefoot: 1, thin: 0.95 }, 7, 32, [4, 9], 3.3, 1, 'human witch',
    'They bound her hands so that she could not make the signs. Nobody thought to bind her mouth.', { ab: 'drain' });
  F('turned', 'moon-turned', { garb: 'rags', torn: 1, top: [60, 50, 44], legs: [50, 42, 38], skin: [150, 124, 108], fur: [74, 60, 50], snout: 0.45, snoutW: 1.1, fangs: 1, claws: 1, ears: 0.9, hair: 3, hairCol: [60, 48, 40], muscle: 1, armBulk: 1.2, armLen: 1.1, stoop: 0.6, bulk: 1.2, eye: [255, 210, 90], shackle: 1, barefoot: 1, noBrow: 1 }, 8, 50, [5, 11], 4.2, 2, 'human beast',
    'They kept him through one moon, to see. They saw.', { ab: 'regen' });

  var H = D.HELD = {
    off: 0,
    p: { cell: 0.75, cage: 0.6, rackroom: 0.6, oubliette: 0.4 },   /* of rooms of the kind that hold no friendly captive, the share that hold one of these */
    rank: [0.35, 0.12],        /* uncommon; rare */
    hp: 1.8, dmg: 1.4,         /* against the same creature met loose */
    minLen: 0.7,               /* the shortest chain: up against the wall */
    snap: 0.33,                /* hurt by this share of its life from where it cannot answer, and the staple comes out */
    shout: 0.6, open: 0.7,     /* how many call out as you pass; how many have something to say when the lock turns */
    hear: 5.5,
    kinds: [['condemned', 4, 0], ['unfed', 3, 0], ['cellbrute', 2, 0], ['boundwitch', 2, 0], ['turned', 1.5, 0], ['oathbroken', 2, 1], ['vampiress', 1, 1]],   /* id, weight, the first tier of the road it is kept on */
    dress: { cell: [['strawpile', 'bucket'], ['shackles', 'bones'], ['ballchain']], cage: [['bones']], oubliette: [['bonepile'], ['shackles']],
      rackroom: [['brazier', 'tooltable'], ['stocks', 'bucket'], ['meathook', 'drainbucket'], ['chainpost', 'ballchain'], ['hangcage', 'bones']] },
    /* by school, what a prisoner like you brings to it */
    trade: { melee: { hp: 1.25 }, ranged: { spd: 1.15 }, rogue: { spd: 1.25, ab: 'bleed' }, elem: { ab: 'chill' }, death: { ab: 'drain' }, acuity: { ab: 'poison' }, barter: { hp: 1.1 }, fishing: { ab: 'hold' } },
    lines: {
      condemned: { shout: ['You. With the key. I can hear it on you.', 'Let me out and I will carry your pack to the top. On my mother.', 'They took you for the same thing they took me for. Open it.', 'I know the way up. I am the only one down here who does.'],
        open: ['Fool.', 'I lied about the pack.', 'Nothing against you. I only want what you are wearing.', 'There is one way up and one of us is taking it.'] },
      unfed: { shout: ['Is it meat? I can smell that it is meat.', 'Closer. I cannot see you from there. Closer.', 'They forgot the bowl. They forgot it again. Have you a bowl?'], open: ['At last. At LAST.', 'Oh, it is meat.'] },
      oathbroken: { shout: ['I had a name. Ask me it. ASK ME IT.', 'Is that my lord\u2019s step? My lord?', 'I will not beg. I did not beg them.'], open: ['Stand, and be judged.', 'You should not have come without his leave.'] },
      boundwitch: { shout: ['Sweet thing. A lock is nothing. I will make it worth the walk.', 'I know what you did. I know what it will cost you. Open the door and I will say.', 'My hands are tied, lamb. What harm could I be?'], open: ['Oh, you lovely fool.', 'Now hold still for me.'] },
      turned: { shout: ['Not tonight. Do not open it tonight.', 'Keep it shut. Whatever I say later, keep it shut.', 'Is there a moon? Tell me there is no moon.'], open: ['I TOLD you.', 'Run. Run. I cannot stop it.'] },
      cellbrute: { shout: ['Hungry.', 'Make trouble. They give me the ones who make trouble.'], open: ['Trouble.'] },
      vampiress: { shout: ['Will you not come a little closer? I have been so long without company.', 'Cold iron, these bars. You could lift them for me. A gentleman would.', 'I can hear your heart from here. It is a lovely one.'], open: ['Thank you. I did say please.', 'How kind. Do come in.'] }
    }
  };
  /* what a prisoner like you is called: by the kind of crime, as the warders' ledger has it */
  /* v0.57: nobody but you wears your red. A prisoner like you is in undyed prison linen, torn, one of a few shades of it; what is
     under it is never seen. (A hero with nothing on is in red smallclothes: that is how you know which one is you.) */
  H.linen = [[176, 168, 150], [160, 150, 132], [150, 146, 138], [168, 156, 128]];
  H.clothe = function (P, rs) { var c = H.linen[fl((rs ? rs() : 0) * H.linen.length) % H.linen.length]; P.garb = 'rags'; P.top = c.slice(); P.legs = [fl(c[0] * 0.8), fl(c[1] * 0.8), fl(c[2] * 0.8)]; P.torn = 1; P.barefoot = 1; delete P.fitCol; if (P.breast) P.fit = 1; else delete P.fit; return P; };
  function leafName(id) { var l = D.crimeLeaf ? D.crimeLeaf(id) : null, c = l && l.cat ? String(l.cat.n).toLowerCase() : ''; return { traitor: 'traitor', smuggler: 'smuggler', bandit: 'bandit', sinner: 'sinner', murderer: 'murderer' }[c] || 'unfortunate'; }

  // ------------------------------------------------------------------ a floor is made, and some of its empty cells are filled
  function inRect(c, x, y) { return x >= c.x && y >= c.y && x < c.x + c.w && y < c.y + c.h; }
  function keep(run, Fl, fid) {
    fid = String(fid); var def = Fl.def || D.AREA[fid.split('#')[0]];
    if (H.off || !def || def.byway || fid.indexOf('@') >= 0 || !Fl.chambers || !Fl.spawn || (D.isStart ? D.isStart(run, fid) : fid === 'cells#0')) return;
    var rs = COY.RNG((Fl.seed ^ 0x4e1d) >>> 0), n = Fl.n, tier = Fl.tier || (D.tier ? D.tier(fid.split('#')[0]) : 0), out = [];
    var special = [Fl.jailer, Fl.library, Fl.chapter].concat(Fl.dens || []).filter(function (r) { return r && r.w; });
    Fl.chambers.forEach(function (c) {
      var pr = H.p[c.kind]; if (!pr || !c.door || c.door.jail || c.door.jailer || c.door.state === 'secret' || !c.door.found || c.w < 2 || c.h < 2) return;   /* a hidden room stays hidden */ var u = rs(), u2 = rs(), u3 = rs(), u4 = rs(), u5 = rs(), u6 = rs(), u7 = rs();   /* the same throws for every room, used or not */
      if (u >= pr) return;
      if (Fl.spawn.npcs.some(function (q) { return inRect(c, q.x, q.y); }) || special.some(function (r) { return c.x < r.x + r.w && r.x < c.x + c.w && c.y < r.y + r.h && r.y < c.y + c.h; })) return;
      if (Fl.portals.some(function (q) { return inRect(c, q.x, q.y); }) || Fl.objs.some(function (q) { return inRect(c, q.x, q.y) && q.type !== 'chest'; }) || (Fl.heroStart && inRect(c, Fl.heroStart.x, Fl.heroStart.y))) return;
      /* which way is in: from the door towards the room */
      var ix = c.dx < c.x ? 1 : c.dx >= c.x + c.w ? -1 : 0, iy = ix ? 0 : c.dy < c.y ? 1 : -1;
      var ax = ix > 0 ? c.x + c.w - 0.3 : ix < 0 ? c.x + 0.3 : c.x + c.w / 2, ay = iy > 0 ? c.y + c.h - 0.3 : iy < 0 ? c.y + 0.3 : c.y + c.h / 2;
      var sx = ax - ix * 0.5, sy = ay - iy * 0.5, t; for (t = 0; t < 6 && !Fl.free(sx, sy, 0.3); t++) { sx -= ix * 0.4; sy -= iy * 0.4; } if (!Fl.free(sx, sy, 0.3)) return;
      var ox = c.dx + 0.5 - ix, oy = c.dy + 0.5 - iy, maxLen = Math.hypot(ox - ax, oy - ay), len = H.minLen + (maxLen - H.minLen) * u2;
      var pool = H.kinds.filter(function (k) { return D.FOES[k[0]] && tier >= k[2]; }), tot = 0, x = 0, kind = pool[0][0]; pool.forEach(function (k) { tot += k[1]; }); x = u3 * tot; for (t = 0; t < pool.length; t++) { x -= pool[t][1]; if (x <= 0) { kind = pool[t][0]; break; } }
      /* whatever was loose in the room is not in it with this (and a room with somebody who matters in it is left alone) */
      if (Fl.spawn.foes.some(function (q) { return inRect(c, q.x, q.y) && (q.carries || q.boss || q.keyFor || q.jailer || q.roll); })) return;
      Fl.spawn.foes = Fl.spawn.foes.filter(function (q) { return !inRect(c, q.x, q.y); });
      var d = c.door; d.state = 'locked'; d.found = true; d.key = 'cellkey'; d.held = 1; if (c.def && c.def.bars) d.bars = true;
      /* the strongbox, by the wall beside it */
      var px = iy ? 1 : 0, py = ix ? 1 : 0, sides = u4 < 0.5 ? [1, -1] : [-1, 1], chest = null; sides.some(function (s) { var cx = fl(ax - ix * 0.4) + px * s + 0.5, cy = fl(ay - iy * 0.4) + py * s + 0.5; if (inRect(c, cx, cy) && Fl.free(cx, cy, 0.3) && !Fl.objs.some(function (q) { return Math.abs(q.x - cx) < 0.9 && Math.abs(q.y - cy) < 0.9; })) { chest = { type: 'chest', x: cx, y: cy, locked: false, trapped: false, mimic: false, held: 1, _auSkip: 1 }; Fl.objs.push(chest); return true; } return false; });
      /* what the room is furnished with: one of a few ways */
      var sets = H.dress[c.kind] || [], set = sets.length ? sets[fl(u5 * sets.length) % sets.length] : [], si = 0;
      for (var yy = c.y; yy < c.y + c.h && si < set.length; yy++) for (var xx = c.x; xx < c.x + c.w && si < set.length; xx++) { var q = yy * n + xx, cx2 = xx + 0.5, cy2 = yy + 0.5; if (Fl.block[q] || Math.abs(xx - c.dx) + Math.abs(yy - c.dy) < 2 || Math.hypot(cx2 - sx, cy2 - sy) < 1.2 || (chest && Math.hypot(cx2 - chest.x, cy2 - chest.y) < 0.9) || Fl.props.some(function (p2) { return fl(p2.x) === xx && fl(p2.y) === yy; }) || !R3.PROP_IDS || R3.PROP_IDS.indexOf(set[si]) < 0) continue;
          if ((xx !== c.x && xx !== c.x + c.w - 1 && yy !== c.y && yy !== c.y + c.h - 1) || COY.hash2(xx, yy, Fl.seed ^ 0x77) < 0.4) continue;   /* against a wall, and not every such place */
          var pp = { id: set[si], v: fl(u6 * 3) % 3, x: cx2, y: cy2, rot: fl(u7 * 4) % 4, held: 1 }; Fl.props.push(pp); if (R3.PROP_SOLID[pp.id]) Fl.block[q] = 1; var lt = R3.PROP_LIGHT && R3.PROP_LIGHT[pp.id]; if (lt) Fl.lights.push({ x: cx2, y: cy2, r: lt[3], c: lt, warm: 1, fire: 1 }); si++; }
      out.push({ kind: kind, room: c.kind, x: sx, y: sy, ax: ax, ay: ay, len: len, maxLen: maxLen, rank: u4 < H.rank[1] ? 'rare' : u4 < H.rank[1] + H.rank[0] ? 'magic' : '', di: c.dy * n + c.dx, shout: u5 < H.shout ? 1 : 0, open: u6 < H.open ? 1 : 0, seed: (Fl.seed ^ fl(u7 * 1e9)) >>> 0 });
    });
    if (out.length) Fl.held = out;
  }
  var gen0 = COY.genFloor; if (gen0) COY.genFloor = function (run, fid) { var Fl = gen0.apply(this, arguments); try { keep(run, Fl, fid); } catch (e) { err(e); } return Fl; };
  H.keep = keep;

  if (!g || !g.spawnFoe) return;
  function say(e, line) { try { g.log((e.n || e.def.n) + ': \u201c' + line + '\u201d', '#ffd9a0'); if (g.text && (!g.F.sees || g.F.sees(e.x, e.y))) g.text(e, '\u201c' + line.split(/[.?!]/)[0] + '.\u201d', '#ffd9a0', true); if (A && A.speak) A.speak(line, { gender: e.def.P && e.def.P.fem ? 1 : 0, age: 40 }); } catch (er) { /* words in the log are enough */ } }
  function lineOf(h, when) { var L = H.lines[h.kind] || H.lines.condemned, l = L[when] || []; return l.length ? l[fl(COY.hash2(h.seed & 0xffff, when === 'open' ? 7 : 3, 11) * l.length) % l.length] : null; }

  // ------------------------------------------------------------------ the first time you come onto the floor, they are put where they are kept
  function stand(h) {
    var base = D.FOES[h.kind]; if (!base) return null; var rs = COY.RNG(h.seed), def = base, P = null, crime = null, fem = 0, k;
    if (h.kind === 'condemned' && COY.quickCfg && COY.raster && COY.raster.lookFromCfg) {   /* a prisoner like you: a crime, a trade, a face */
      var cfg = COY.quickCfg(h.seed), tr = H.trade[cfg.know] || {}; crime = leafName(cfg.crime); fem = cfg.neg && cfg.neg.gender === 1 ? 1 : 0; def = {}; for (k in base) def[k] = base[k];
      def.n = crime; def.P = { fem: fem, shackle: 1 }; if (tr.ab) def.ab = tr.ab; if (tr.spd) def.spd = base.spd * tr.spd; def.hpx = tr.hp || 1; def.trade = cfg.know;
      try { P = COY.raster.lookFromCfg(cfg, {}); P.shackle = 1; H.clothe(P, rs); } catch (er) { P = null; } }
    var e = g.spawnFoe(h.kind, h.x, h.y, { plain: 1, noElite: 1, noWand: 1, noTorch: 1, noBomb: 1 }); if (!e || e.dead) return null;
    e.x = h.x; e.y = h.y; e.home = { x: h.x, y: h.y }; e.bombK = null;
    if (def !== base) { e.def = def; e.n = crime; if (P && R3.model) { try { e.model = R3.model('human', P); e.heldLook = 1; } catch (er2) { /* the plain figure stands in */ } } }
    if (h.rank && g.elite) { var r0 = g.rng; g.rng = rs; try { g.elite(e, h.rank, {}); } finally { g.rng = r0; } }
    else if (D.foeName) { if (g.nameRun !== g.run) { g.nameRun = g.run; g.namesUsed = {}; } try { e.n = D.foeName(def, 'magic', [], crime || base.n, rs, { not: g.namesUsed }).replace(/ the Strange /, ' the ').replace(/\s+/g, ' '); g.namesUsed[e.n] = 1; var d2 = {}; for (k in e.def) d2[k] = e.def[k]; d2.n = e.n; d2.eliteOf = base.id; e.def = d2; } catch (er3) { /* it keeps its plain name */ } }
    if (P && e.heldLook) { try { e.model = R3.model('human', P); } catch (er4) { /* as above */ } }
    e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * H.hp * (def.hpx || 1))); e.dmgMul = (e.dmgMul || 1) * H.dmg;
    e.leash = { ax: h.ax, ay: h.ay, len: h.len, di: h.di, pull: 0, kind: h.kind, shout: h.shout ? lineOf(h, 'shout') : null, open: h.open ? lineOf(h, 'open') : null };
    e.aware = 0; e.st = e.st || {}; delete e.st.sleep; e._auSkip = 1; e.botSkip = 1; return e; }
  var ef0 = g.enterFloor; g.enterFloor = function () { var r = ef0.apply(g, arguments);
    try { var Fl = g.F; if (Fl && Fl.held && !Fl.heldUp && g.p && g.run) { Fl.heldUp = 1; Fl.held.forEach(function (h) { try { stand(h); } catch (e) { err(e); } }); } } catch (e2) { err(e2); } return r; };
  H.stand = stand;

  // ------------------------------------------------------------------ the chain
  function doorOf(e) { var Fl = g.F; return Fl && Fl.doors ? Fl.doors[e.leash.di] : null; }
  function shut(e) { var d = doorOf(e); return !!d && d.state !== 'open'; }
  function loose(e, why) { var L = e.leash; if (!L) return; e.leash = null; e._auSkip = 0; e.botSkip = 0; e.aware = 2; e.broke = 1; if (g.run) { g.run.heldN = g.run.heldN || {}; g.run.heldN.broke = (g.run.heldN.broke || 0) + 1; }
    g.log(why || ('The staple comes out of the wall. ' + (e.n || e.def.n) + ' is loose.'), '#ff5030'); try { if (g.notice) g.notice(e); } catch (er) { /* it is loud enough */ } }
  g.leashBreak = loose;
  g.leashNear = function () { var p = g.p, best = null, bd = 1e9; if (!p || !g.foes) return null; g.foes.forEach(function (e) { if (e.dead || !e.leash || shut(e)) return; var L = e.leash, d = Math.hypot(p.x - L.ax, p.y - L.ay) - L.len - (e.def.reach || 1.15) - 0.5; if (d < 0 && d < bd) { bd = d; best = L; } }); return best; };
  var uf0 = g.updateFoes; g.updateFoes = function (dt) { var r = uf0.apply(g, arguments);
    try { var fs = g.foes, p = g.p, i; for (i = 0; i < fs.length; i++) { var e = fs[i], L = e.leash; if (!L || e.dead) continue;
        if (e.tame) { e.leash = null; continue; }
        var dx = e.x - L.ax, dy = e.y - L.ay, d = Math.sqrt(dx * dx + dy * dy);
        if (d > L.len) { e.x = L.ax + dx / d * L.len; e.y = L.ay + dy / d * L.len; if (!L.taut && e.aware >= 2 && (!g.F.sees || g.F.sees(e.x, e.y))) { L.taut = 1; g.log('The chain on ' + (e.n || e.def.n) + ' snaps taut.', '#d8c8a0'); if (A && A.sfx) { try { A.sfx('metal'); } catch (er) { /* silent */ } } } }
        var closed = shut(e), near = Math.hypot(p.x - (L.di % g.F.n + 0.5), p.y - (fl(L.di / g.F.n) + 0.5));
        if (closed) { e.st.held = { t: 1, v: 1 }; e.aware = 0; e.wind = 0; e.tgtA = null;   /* behind a shut door it strains at the wall and that is all: it is not hunting anybody */ if (L.shout && near < H.hear) { say(e, L.shout); L.shout = null; if (g.run) { g.run.heldN = g.run.heldN || {}; g.run.heldN.shout = (g.run.heldN.shout || 0) + 1; } } }
        else if (!L.opened) { L.opened = 1; if (g.run) { g.run.heldN = g.run.heldN || {}; g.run.heldN.opened = (g.run.heldN.opened || 0) + 1; } if (L.open && near < 9) say(e, L.open); L.shout = null; }
      } } catch (er2) { err(er2); } return r; };
  /* hurt from where it cannot answer */
  var hit0 = g.hit; if (hit0) g.hit = function (e, dmg) { var L = e && e.leash, h0 = L ? e.hp : 0, r = hit0.apply(g, arguments);
    try { if (L && e.leash && !e.dead && e.hp < h0 && g.p && g.dist(e, g.p) > (e.def.reach || 1.15) + 0.6) { L.pull += h0 - e.hp; if (L.pull >= e.maxHp * H.snap) loose(e); else if (e.aware < 2 && !shut(e)) e.aware = 2; } } catch (er) { err(er); } return r; };
  /* what it guarded is yours to open once it is dead, the autoplay's too */
  var kill0 = g.kill; g.kill = function (e) { var L = e && e.leash, was = e && !e.dead, r = kill0.apply(g, arguments);
    try { if (was && e.dead && (L || e.broke) && g.F) { if (g.run) { g.run.heldN = g.run.heldN || {}; g.run.heldN.killed = (g.run.heldN.killed || 0) + 1; } if (L) g.F.objs.forEach(function (o) { if (o.held && Math.hypot(o.x - L.ax, o.y - L.ay) < 2.5) o._auSkip = 0; }); } } catch (er) { err(er); } return r; };

  // ------------------------------------------------------------------ the chain on the floor
  g.drawLeashes = function (ctx, DX, DY, dz) { var Fl = g.F, fs = g.foes, i, k; if (!Fl || !fs) return;
    for (i = 0; i < fs.length; i++) { var e = fs[i], L = e.leash; if (!L || e.dead || !Fl.seen[fl(e.y) * Fl.n + fl(e.x)] || (Fl.sees && !Fl.sees(e.x, e.y))) continue;
      var dx = e.x - L.ax, dy = e.y - L.ay, d = Math.hypot(dx, dy), nn = Math.max(2, Math.round(d / 0.16)), slack = Math.max(0, L.len - d) * 0.22, px = -dy / (d || 1), py = dx / (d || 1);
      for (k = 0; k <= nn; k++) { var t = k / nn, bow = Math.sin(t * 3.1416) * slack, x = L.ax + dx * t + px * bow, y = L.ay + dy * t + py * bow; ctx.fillStyle = k % 2 ? '#33363f' : '#8c909e'; ctx.fillRect(DX(x, y) - 1.75 * dz, DY(x, y) - 1.25 * dz, 3.5 * dz, 2.5 * dz); }
      ctx.fillStyle = '#1c1c22'; ctx.fillRect(DX(L.ax, L.ay) - 2 * dz, DY(L.ax, L.ay) - 2 * dz, 4 * dz, 4 * dz); } };

  // ------------------------------------------------------------------ the keys
  var tl0 = g.tryLock; if (tl0) g.tryLock = function (key, pick, name, onOpen) { var mk = D.JAILER && D.JAILER.key;
    if (key === 'cellkey' && mk && g.findItem(mk)) { g.log('You unlock ' + name + ' with the ' + D.ITEMS[mk].n + '. It is not the kind of key that is used up.', '#ffd060'); onOpen(); return true; }
    return tl0.apply(g, arguments); };
  if (D.JAILER && D.ITEMS[D.JAILER.key]) D.ITEMS[D.JAILER.key].d = 'One black key for every lock on seven floors and the cells above them. It opens any cell, and it is not used up.';
})(typeof window !== 'undefined' ? window : globalThis);
