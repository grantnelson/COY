/* CRIMES OF YORE — more to hear. Every sound is synthesised: there are no audio files.
   What you pick up sounds like what it is; doors creak; things die in their own voices; your own body is audible when it
   is hurt, starving, or nearly finished; fires crackle, fountains run, lava mutters; thunder follows the lightning. */
(function (root) {
  'use strict';
  var COY = root.COY, A = COY.audio, D = COY.data, g = COY.game;
  function C() { var c = A._ctx && A._ctx(); return c && c.ac.state === 'running' && COY.settings.sfx > 0 ? c : null; }
  function tn(c, type, f0, f1, t, dur, vol, o) { o = o || {}; var os = c.ac.createOscillator(), gn = c.ac.createGain(); os.type = type; os.frequency.setValueAtTime(f0, t); if (f1 !== f0) os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); if (o.vib) { var l = c.ac.createOscillator(), lg = c.ac.createGain(); l.frequency.value = o.vib; lg.gain.value = f0 * 0.05; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05); }
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + (o.att || 0.004)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); os.connect(gn); gn.connect(c.out); os.start(t); os.stop(t + dur + 0.05); }
  function nz(c, t, dur, vol, f, q, type, f1) { var s = c.ac.createBufferSource(), gn = c.ac.createGain(), fl = c.ac.createBiquadFilter(); s.buffer = c.noise; s.loop = true; fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q || 1.5; gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur * 0.2)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(gn); gn.connect(c.out); s.start(t, Math.random() * 0.6); s.stop(t + dur + 0.05); }
  function vx(t, f0, f1, f2, dur, vol, fem, rough, vowel) { if (A._vox) A._vox(t, f0, f1, f2, dur, vol, fem, rough, vowel, false); }
  var R = Math.random;
  var FX = {
    coin: function (c, t) { for (var i = 0; i < 3; i++) tn(c, 'sine', 3200 + R() * 1800, 3000, t + i * 0.05, 0.16, 0.07); nz(c, t, 0.03, 0.06, 6000, 3); },
    glass: function (c, t) { tn(c, 'sine', 2100 + R() * 500, 2000, t, 0.22, 0.08); tn(c, 'sine', 3300, 3200, t + 0.02, 0.12, 0.04); },
    paper: function (c, t) { nz(c, t, 0.09, 0.09, 3800, 1); nz(c, t + 0.07, 0.12, 0.07, 2600, 1, 'bandpass', 4200); },
    pages: function (c, t) { for (var i = 0; i < 4; i++) nz(c, t + i * 0.16, 0.1, 0.07, 3000 + R() * 1500, 1, 'bandpass', 5200); },
    metal: function (c, t) { tn(c, 'square', 1300 + R() * 600, 1200, t, 0.16, 0.05); tn(c, 'sine', 2700 + R() * 500, 2500, t, 0.3, 0.06); nz(c, t, 0.03, 0.12, 4800, 2); },
    blade: function (c, t) { nz(c, t, 0.22, 0.1, 5200, 4, 'bandpass', 8200); tn(c, 'sine', 4200, 5200, t + 0.02, 0.24, 0.035); },
    cloth: function (c, t) { nz(c, t, 0.16, 0.08, 900, 0.8, 'bandpass', 1700); nz(c, t + 0.1, 0.12, 0.05, 1300, 0.8); },
    leather: function (c, t) { nz(c, t, 0.1, 0.08, 500, 1.2); tn(c, 'sawtooth', 140, 90, t + 0.03, 0.09, 0.03); },
    wood: function (c, t) { tn(c, 'triangle', 240, 150, t, 0.09, 0.14); nz(c, t, 0.04, 0.08, 1200, 1); },
    chew: function (c, t) { for (var i = 0; i < 3; i++) { nz(c, t + i * 0.2, 0.08, 0.1, 1400 + R() * 600, 1.5); nz(c, t + i * 0.2 + 0.05, 0.05, 0.06, 2600, 2); } },
    gulp: function (c, t) { for (var i = 0; i < 3; i++) tn(c, 'sine', 240, 520, t + i * 0.22, 0.12, 0.12); },
    door: function (c, t) { tn(c, 'sawtooth', 170, 96, t, 0.5, 0.05, { vib: 17 }); tn(c, 'sawtooth', 260, 150, t + 0.1, 0.4, 0.03, { vib: 23 }); tn(c, 'sine', 80, 40, t + 0.5, 0.3, 0.2); nz(c, t + 0.5, 0.12, 0.12, 300, 1); },
    lever: function (c, t) { tn(c, 'square', 180, 120, t, 0.06, 0.12); nz(c, t, 0.04, 0.14, 2200, 3); for (var i = 0; i < 6; i++) nz(c, t + 0.12 + i * 0.06, 0.04, 0.06, 2600 + R() * 1200, 5); tn(c, 'sine', 70, 40, t + 0.5, 0.35, 0.2); },
    chest: function (c, t) { tn(c, 'sawtooth', 210, 130, t, 0.3, 0.04, { vib: 21 }); tn(c, 'triangle', 190, 120, t + 0.3, 0.1, 0.14); FX.coin(c, t + 0.4); },
    locker: function (c, t) { nz(c, t, 0.05, 0.16, 3000, 3); tn(c, 'square', 900, 700, t, 0.08, 0.06); tn(c, 'sawtooth', 190, 110, t + 0.12, 0.4, 0.045, { vib: 19 }); FX.cloth(c, t + 0.5); FX.metal(c, t + 0.7); },
    trap: function (c, t) { tn(c, 'square', 1500, 900, t, 0.03, 0.14); nz(c, t + 0.05, 0.08, 0.2, 2400, 2); tn(c, 'sine', 120, 60, t + 0.06, 0.16, 0.2); },
    bones: function (c, t) { for (var i = 0; i < 7; i++) tn(c, 'triangle', 500 + R() * 900, 380, t + i * 0.055 + R() * 0.03, 0.05, 0.09); },
    squelch: function (c, t) { nz(c, t, 0.28, 0.16, 500, 3, 'bandpass', 160); tn(c, 'sine', 260, 70, t, 0.26, 0.14); for (var i = 0; i < 3; i++) tn(c, 'sine', 300 + R() * 400, 200, t + 0.1 + i * 0.07, 0.06, 0.06); },
    yelp: function (c, t) { vx(t, 520, 760, 360, 0.26, 0.09, true, 0.06, [900, 2000]); },
    squeak: function (c, t) { tn(c, 'sine', 2600, 3400, t, 0.07, 0.07); tn(c, 'sine', 3000, 2000, t + 0.08, 0.1, 0.06); },
    growl: function (c, t) { vx(t, 82, 70, 58, 0.55, 0.1, false, 0.12, [420, 900]); nz(c, t, 0.5, 0.05, 260, 1); },
    hiss: function (c, t) { nz(c, t, 0.5, 0.1, 5200, 1.4, 'highpass'); },
    shriek: function (c, t) { vx(t, 700, 1200, 600, 0.6, 0.07, true, 0.08, [1000, 2400]); nz(c, t, 0.5, 0.04, 4200, 2); },
    wail: function (c, t) { vx(t, 300, 520, 240, 1.3, 0.05, true, 0.03, [600, 1100]); tn(c, 'sine', 600, 300, t, 1.2, 0.03, { vib: 5 }); },
    deathMan: function (c, t, fem) { var b = fem ? 300 : 170; vx(t, b * 1.3, b * 1.1, b * 0.55, 0.55, 0.1, fem, 0.05, [650, 1100]); tn(c, 'sine', 90, 45, t + 0.5, 0.2, 0.18); nz(c, t + 0.5, 0.14, 0.1, 300, 1); },
    thud: function (c, t) { tn(c, 'sine', 110, 40, t, 0.22, 0.3); nz(c, t, 0.12, 0.14, 260, 1); },
    grunt: function (c, t, fem, old) { var b = (fem ? 250 : 140) * (old ? 0.9 : 1); vx(t, b * 1.25, b * 1.05, b * 0.8, 0.16 + R() * 0.08, 0.11, fem, 0.05, R() < 0.5 ? [700, 1200] : [500, 1500]); },
    cry: function (c, t, fem) { var b = fem ? 380 : 230; vx(t, b, b * 1.5, b * 0.8, 0.42, 0.12, fem, 0.07); },
    heart: function (c, t) { tn(c, 'sine', 64, 40, t, 0.13, 0.36); tn(c, 'sine', 56, 36, t + 0.19, 0.16, 0.28); },
    belly: function (c, t) { tn(c, 'sawtooth', 70, 46, t, 0.5, 0.05, { vib: 9 }); tn(c, 'sine', 120, 60, t + 0.3, 0.4, 0.07, { vib: 6 }); },
    swallow: function (c, t) { nz(c, t, 0.06, 0.06, 1800, 2); tn(c, 'sine', 300, 180, t + 0.05, 0.09, 0.07); },
    crackle: function (c, t) { for (var i = 0, n = 2 + Math.floor(R() * 4); i < n; i++) nz(c, t + R() * 0.5, 0.02 + R() * 0.03, 0.05 + R() * 0.06, 1800 + R() * 3200, 2); nz(c, t, 0.6, 0.018, 500, 0.7); },
    trickle: function (c, t) { for (var i = 0; i < 6; i++) tn(c, 'sine', 900 + R() * 1600, 700 + R() * 600, t + R() * 0.5, 0.05 + R() * 0.05, 0.022); nz(c, t, 0.6, 0.014, 3200, 0.8); },
    lava: function (c, t) { nz(c, t, 0.8, 0.05, 110, 1); tn(c, 'sine', 80 + R() * 60, 50, t + R() * 0.4, 0.2, 0.08); },
    hum: function (c, t) { tn(c, 'sine', 220, 220, t, 0.9, 0.02, { att: 0.3, vib: 3 }); tn(c, 'sine', 331, 331, t, 0.9, 0.012, { att: 0.3 }); },
    chime: function (c, t) { [0, 4, 7, 12].forEach(function (s, i) { tn(c, 'sine', 1320 * Math.pow(2, s / 12), 1320 * Math.pow(2, s / 12), t + i * 0.09 + R() * 0.03, 0.9, 0.035); }); },
    rumble: function (c, t) { nz(c, t, 0.5, 0.16, 90, 0.8); tn(c, 'sine', 60, 44, t, 0.5, 0.14, { vib: 11 }); },
    whoosh: function (c, t) { nz(c, t, 0.3, 0.14, 500, 1.2, 'bandpass', 2600); },
    flame: function (c, t) { nz(c, t, 0.4, 0.14, 300, 0.8, 'bandpass', 1400); FX.crackle(c, t + 0.1); },
    ice: function (c, t) { for (var i = 0; i < 5; i++) tn(c, 'sine', 2400 + R() * 2600, 2000, t + i * 0.04, 0.2, 0.035); nz(c, t, 0.2, 0.05, 6000, 3); },
    crack: function (c, t) { nz(c, t, 0.05, 0.3, 3600, 0.8); nz(c, t + 0.02, 0.2, 0.14, 1400, 0.7); tn(c, 'square', 1200, 80, t, 0.12, 0.1); },
    learn: function (c, t) { [0, 7, 12, 16].forEach(function (s, i) { tn(c, 'triangle', 440 * Math.pow(2, s / 12), 440 * Math.pow(2, s / 12), t + i * 0.1, 0.5, 0.07); }); FX.pages(c, t); },
    open: function (c, t) { FX.cloth(c, t); FX.leather(c, t + 0.08); },
    block: function (c, t) { tn(c, 'square', 700, 500, t, 0.08, 0.1); tn(c, 'sine', 1900, 1700, t, 0.25, 0.07); nz(c, t, 0.04, 0.16, 3000, 2); },
    step_chain: function (c, t) { for (var i = 0; i < 3; i++) nz(c, t + i * 0.05, 0.04, 0.035, 2600 + R() * 1400, 5); }
  };
  A.FX = Object.keys(FX);
  A.fx = function (name, a, b) { var c = C(); if (!c || !FX[name]) return false; try { FX[name](c, c.ac.currentTime + 0.01, a, b); } catch (e) { return false; } return true; };
  // thunder: a crack if it is near, then a long uneven roll
  A.thunder = function (delay, vol) { var c = C(); if (!c) return false; var t = c.ac.currentTime + (delay || 0.3), v = vol || 0.7, i; try { if (delay < 0.8) { nz(c, t, 0.09, 0.3 * v, 3200, 0.7); nz(c, t + 0.03, 0.25, 0.22 * v, 1200, 0.7); }
      for (i = 0; i < 7; i++) nz(c, t + 0.1 + i * 0.32 + R() * 0.2, 0.7 + R() * 0.9, (0.34 - i * 0.04) * v * (0.6 + R() * 0.6), 60 + R() * 90, 0.7, 'lowpass'); tn(c, 'sine', 48, 30, t + 0.1, 2.6, 0.2 * v, { vib: 7, att: 0.1 }); } catch (e) { return false; } return true; };

  // ------------------------------------------------------------------ where they are heard
  function wrap(name, fn) { var f0 = g[name]; if (typeof f0 !== 'function') return; g[name] = function () { return fn(f0, arguments); }; }
  function clsSound(it) { if (!it || !D.ITEMS[it.k]) return 'cloth'; var d = D.ITEMS[it.k]; return d.cls === 'potion' ? 'glass' : d.cls === 'scroll' ? 'paper' : d.cls === 'book' ? 'pages' : d.cls === 'weapon' ? (/slash|pierce/.test(d.dt || '') ? 'blade' : 'wood') : d.cls === 'armor' ? (/plate|mail|helm|buckler|shield/.test(it.k) ? 'metal' : /leather|boots|gloves|jerkin/.test(it.k) ? 'leather' : 'cloth') : d.cls === 'ring' || d.cls === 'amulet' || d.cls === 'gem' ? 'coin' : d.cls === 'wand' || d.cls === 'tool' ? 'wood' : d.cls === 'food' ? 'cloth' : 'cloth'; }
  wrap('pickup', function (f0, a) { var p = g.p, n0 = p ? p.inv.length : 0, g0 = p ? p.gold : 0, q0 = p ? p.inv.reduce(function (s, it) { return s + (it.q || 1); }, 0) : 0, r = f0.apply(g, a); if (p) { if (p.gold > g0) A.fx('coin'); else if (p.inv.length > n0) A.fx(clsSound(p.inv[p.inv.length - 1])); else if (p.inv.reduce(function (s, it) { return s + (it.q || 1); }, 0) > q0) A.fx('cloth'); } return r; });
  wrap('equip', function (f0, a) { var r = f0.apply(g, a); if (r !== false) A.fx(clsSound(a[0])); return r; });
  wrap('eat', function (f0, a) { var it = a[0], d = it && D.ITEMS[it.k]; A.fx(d && (d.drink || d.skin) ? 'gulp' : 'chew'); return f0.apply(g, a); });
  wrap('quaff', function (f0, a) { A.fx('gulp'); return f0.apply(g, a); });
  wrap('read', function (f0, a) { A.fx('paper'); return f0.apply(g, a); });
  wrap('study', function (f0, a) { var p = g.p, k0 = p ? Object.keys(p.skills).filter(function (k) { return p.skills[k].lv > 0; }).length : 0, r = f0.apply(g, a); if (p && Object.keys(p.skills).filter(function (k) { return p.skills[k].lv > 0; }).length > k0) A.fx('learn'); else A.fx('pages'); return r; });
  wrap('zap', function (f0, a) { var it = a[0], c0 = it && it.charges, r = f0.apply(g, a); if (it && it.charges < c0) A.fx({ w_fire: 'flame', w_cold: 'ice', w_lightning: 'crack', w_light: 'chime', w_dig: 'rumble', w_death: 'wail', w_wish: 'chime', w_create: 'whoosh', w_tele: 'whoosh', w_undead: 'wail', w_sleep: 'hum', w_cancel: 'whoosh' }[it.k] || 'hum'); return r; });
  wrap('openDoor', function (f0, a) { A.fx('door'); return f0.apply(g, a); });
  wrap('useObj', function (f0, a) { var o = a[0], r = f0.apply(g, a); if (o && r !== false) A.fx(o.type === 'lever' ? 'lever' : o.type === 'chest' ? 'chest' : o.type === 'altar' ? 'chime' : o.type === 'grave' ? 'rumble' : 'wood'); return r; });
  wrap('spring', function (f0, a) { A.fx('trap'); return f0.apply(g, a); });
  wrap('kill', function (f0, a) { var e = a[0], tg = e && e.def ? (e.def.tags || '') + ' ' + (e.id || '') : '', near = e && g.p ? g.dist(e, g.p) < 14 : false; if (near) { if (/skel|bone|lich/.test(tg)) A.fx('bones'); else if (/slime|gel|ooze/.test(tg)) A.fx('squelch'); else if (/ghost|wraith|phantom|shade/.test(tg)) A.fx('wail'); else if (/rat|bat|spider|kobold|gnome/.test(tg)) A.fx('squeak'); else if (/beast|hound|dog|wolf|bear|ape|troglodyte|dragon/.test(tg)) A.fx(e.def.big ? 'growl' : 'yelp'); else if (/human|undead|orc|goblin|elf|dwarf|giant|vampire|zombie|thrall/.test(tg)) A.fx('deathMan', !!(e.def.P && e.def.P.breast)); else A.fx('thud'); if (e.def && e.def.big) A.fx('thud'); } return f0.apply(g, a); });
  var gruntT = 0;
  wrap('hurt', function (f0, a) { var p = g.p, h0 = p ? p.hp : 0, r = f0.apply(g, a), c = C(); if (p && c && p.hp < h0 - 0.5 && a[2] !== 'dot' && c.ac.currentTime > gruntT) { gruntT = c.ac.currentTime + 0.45; if (h0 - p.hp > p.d.maxHp * 0.2) A.fx('cry', p.neg.gender === 1); else A.fx('grunt', p.neg.gender === 1, p.neg.age > 60); } return r; });
  // the body, and the place
  var T = { heart: 0, belly: 0, amb: 0, chainStep: 0 };
  wrap('update', function (f0, a) { var r = f0.apply(g, a), p = g.p, F = g.F, c = C(); if (!c || !p || !F || COY.stateName !== 'play' || g.run.over) return r; var now = c.ac.currentTime, i;
    var frac = p.hp / p.d.maxHp; if (frac < 0.3 && now > T.heart) { T.heart = now + 0.55 + frac * 1.6; A.fx('heart'); }
    if (now > T.belly) { T.belly = now + 26 + R() * 30; if (p.nut < 150) A.fx('belly'); else if (p.water !== undefined && p.water < 250) A.fx('swallow'); }
    if (p.ball && p.moving && now > T.chainStep) { T.chainStep = now + 0.42; A.fx('step_chain'); }
    if (now > T.amb) { T.amb = now + 0.55 + R() * 0.5; var best = null, bd = 6.5; for (i = 0; i < F.props.length; i++) { var q = F.props[i]; if (q.broken || Math.abs(q.x - p.x) > 7 || Math.abs(q.y - p.y) > 7) continue; var kind = /brazier|campfire|forge|oven|torch|cavepaint|hornaltar|bonepile/.test(q.id) ? 'crackle' : q.id === 'fountain' ? 'trickle' : q.id === 'lava' || q.id === 'vent' ? 'lava' : q.id === 'telepad' || q.id === 'orb' || q.id === 'phylactery' || q.id === 'runestone' ? 'hum' : q.id === 'fairyring' || q.id === 'swordstone' || q.id === 'moonshrine' ? (R() < 0.2 ? 'chime' : null) : q.id === 'slimepool' || q.id === 'vat' ? 'trickle' : null, d = Math.hypot(q.x - p.x, q.y - p.y); if (kind && d < bd) { bd = d; best = kind; } }
      if (best && (best === 'crackle' || best === 'trickle' || R() < 0.5)) A.fx(best); if (F.perils) for (i = 0; i < F.perils.length; i++) if (F.perils[i].rolling) A.fx('rumble'); }
    return r; });
})(typeof window !== 'undefined' ? window : globalThis);
