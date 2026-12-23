/* CRIMES OF YORE: v0.29. The knell. The last arcade sounds, gone: no more square-wave arpeggios for a level, beeps for a button, or
   rising blips for a spell. Everything is still made here from oscillators and noise, but now it sounds like what it stands for.

   A LEVEL is a bronze bell tolled once in a stone hall, and a choir that is not there drawing breath. The same toll the gaol rings at the start.
   A SKILL that rises sounds like its trade: steel drawn and ringing for the blade, a bowstring for the bow, lock tumblers for the thief's
   hands, coins for the dealer, a line and a splash for the angler, and for each school of magic its own element: fire breathing, ice
   cracking, a storm's crack, stone grinding, a whisper in the dark, a heartbeat, a hymn. A small bell under each says: you grew.
   A TALENT sounds like its own icon. AN ATTRIBUTE like what it is: Strength a hammer on an anvil, Faith a far bell and voices.
   And the small things: a button is a soft tap of leather on wood; a bow twangs; a spell breathes in its school's voice; a lightning
   bolt crackles; a swallow is a swallow. The soundtrack, the ambience, the voices and the blows are not touched. */
(function (root) {
  'use strict';
  var COY = root.COY, A = COY.audio, D = COY.data, g = COY.game; if (!A || !g) return;
  var R = Math.random, KN = D.KNELL = { vol: 1, heard: [] };
  function C() { var c = A._ctx && A._ctx(); return c && c.ac.state === 'running' && COY.settings.sfx > 0 ? c : null; }
  /* a stone hall to ring in: one convolver, made once */
  var hall = null; function room(c) { if (hall && hall.ac === c.ac) return hall.inp; var ac = c.ac, len = Math.floor(ac.sampleRate * 2.6), buf = ac.createBuffer(2, len, ac.sampleRate), ch, i; for (ch = 0; ch < 2; ch++) { var d = buf.getChannelData(ch); for (i = 0; i < len; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / len, 3.2) * (i < 400 ? i / 400 : 1); }
    var cv = ac.createConvolver(), inp = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter(); cv.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 3600; wet.gain.value = 0.42; inp.connect(lp); lp.connect(cv); cv.connect(wet); wet.connect(c.out); hall = { ac: ac, inp: inp }; return inp; }
  function out(c, wet) { if (!wet) return c.out; var m = c.ac.createGain(); m.connect(c.out); var s = c.ac.createGain(); s.gain.value = wet; m.connect(s); s.connect(room(c)); return m; }
  function env(gn, t, vol, att, dur, curve) { gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + att); if (curve === 'hold') { gn.gain.setValueAtTime(vol, t + dur * 0.55); gn.gain.linearRampToValueAtTime(0.0001, t + dur); } else gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  function osc(c, type, f0, f1, t, dur, vol, o) { o = o || {}; var os = c.ac.createOscillator(), gn = c.ac.createGain(); os.type = type; os.frequency.setValueAtTime(f0, t); if (f1 !== f0) os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); if (o.det) os.detune.value = o.det; env(gn, t, vol * KN.vol, o.att || 0.004, dur, o.curve); var last = gn; if (o.lp) { var f = c.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; os.connect(f); f.connect(gn); } else os.connect(gn); last.connect(o.dest || c.out); os.start(t); os.stop(t + dur + 0.05); return os; }
  function nz(c, t, dur, vol, f0, f1, q, type, o) { o = o || {}; var s = c.ac.createBufferSource(), gn = c.ac.createGain(), fl = c.ac.createBiquadFilter(); s.buffer = c.noise; s.loop = true; s.playbackRate.value = o.rate || 1; fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q || 1; env(gn, t, vol * KN.vol, o.att || Math.min(0.01, dur * 0.3), dur, o.curve); s.connect(fl); fl.connect(gn); gn.connect(o.dest || c.out); s.start(t, R() * 0.9); s.stop(t + dur + 0.05); }
  /* a bell: hum, prime, minor third, fifth, nominal and the bright partials over them, each dying at its own pace */
  function bell(c, t, f, vol, decay, dest) { [[0.5, 0.55, 1.0], [1, 1, 0.75], [1.19, 0.42, 0.55], [1.5, 0.3, 0.45], [2, 0.55, 0.42], [2.51, 0.18, 0.3], [2.99, 0.16, 0.24], [4.07, 0.09, 0.15], [5.2, 0.05, 0.1]].forEach(function (p) { osc(c, 'sine', f * p[0] * (1 + (R() - 0.5) * 0.002), f * p[0] * 0.999, t, decay * p[2], vol * p[1], { att: 0.003, dest: dest }); }); nz(c, t, 0.04, vol * 0.35, f * 6, 0, 1.2, 'bandpass', { dest: dest }); }
  /* a ring of metal that is not a bell: a blade, a coin, an anvil */
  function ring(c, t, f, vol, decay, dest, parts) { (parts || [1, 2.76, 5.4, 8.93]).forEach(function (k, i) { osc(c, 'sine', f * k * (1 + (R() - 0.5) * 0.006), f * k * 0.996, t, decay / (1 + i * 0.55), vol / (1 + i * 0.7), { att: 0.002, dest: dest }); }); }
  /* voices that are not there: sawtooths through the formants of a held 'ah' or 'oh', slowly */
  var VOW = { ah: [[730, 1], [1090, 0.5], [2440, 0.25]], oh: [[570, 1], [840, 0.45], [2410, 0.18]], oo: [[300, 1], [870, 0.3], [2240, 0.12]] };
  function choir(c, t, notes, dur, vol, vowel, dest) { var mix = c.ac.createGain(); mix.gain.value = 1; var lp = c.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(2600, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(1200, t + dur);
    var gn = c.ac.createGain(); env(gn, t, vol * KN.vol, dur * 0.35, dur, 'hold'); (VOW[vowel] || VOW.ah).forEach(function (fm) { var bp = c.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fm[0]; bp.Q.value = 7; var k = c.ac.createGain(); k.gain.value = fm[1] * 3; mix.connect(bp); bp.connect(k); k.connect(lp); });
    lp.connect(gn); gn.connect(dest || c.out);
    notes.forEach(function (f, i) { [-9, 0, 8].forEach(function (det, j) { var os = c.ac.createOscillator(), lf = c.ac.createOscillator(), lg = c.ac.createGain(); os.type = 'sawtooth'; os.frequency.value = f; os.detune.value = det + (R() - 0.5) * 6; lf.frequency.value = 4.6 + R() * 1.2; lg.gain.value = f * 0.006; lf.connect(lg); lg.connect(os.frequency); os.connect(mix); os.start(t + i * 0.04 + j * 0.02); os.stop(t + dur + 0.1); lf.start(t); lf.stop(t + dur + 0.1); }); });
    nz(c, t, dur * 0.8, vol * 0.18, 1800, 2400, 0.8, 'bandpass', { att: dur * 0.3, curve: 'hold', dest: dest }); }
  /* a plucked string, Karplus and Strong's way: a burst of noise round a short loop that loses a little each time */
  function pluck(c, t, f, vol, decay, bright, dest) { var ac = c.ac, s = ac.createBufferSource(), burst = ac.createGain(), dl = ac.createDelay(0.05), fb = ac.createGain(), lp = ac.createBiquadFilter(), gn = ac.createGain(); f = Math.min(f, 330); s.buffer = c.noise; burst.gain.setValueAtTime(vol * KN.vol, t); burst.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
    dl.delayTime.value = 1 / f; fb.gain.value = Math.pow(0.001, 1 / (decay * f)); lp.type = 'lowpass'; lp.frequency.value = bright || 3000; s.connect(burst); burst.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(gn); gn.gain.setValueAtTime(1, t); gn.gain.setValueAtTime(1, t + decay * 0.8); gn.gain.linearRampToValueAtTime(0, t + decay); gn.connect(dest || c.out); s.start(t); s.stop(t + 0.02); setTimeout(function () { try { fb.disconnect(); gn.disconnect(); } catch (e) { /* gone */ } }, (decay + 0.5) * 1000 + (t - ac.currentTime) * 1000); }
  function thump(c, t, f, vol, dur, dest) { osc(c, 'sine', f, f * 0.45, t, dur, vol, { att: 0.002, dest: dest }); nz(c, t, dur * 0.6, vol * 0.4, f * 3, f * 1.5, 1, 'lowpass', { dest: dest }); }

  // ------------------------------------------------------------------ the sounds of things
  var S = KN.S = {
    /* steel drawn from a scabbard, and the blade singing after */
    blade: function (c, t, v, d) { v = v || 1; nz(c, t, 0.34, 0.16 * v, 1800, 7200, 2.2, 'bandpass', { att: 0.25, dest: d }); ring(c, t + 0.3, 1830 + R() * 200, 0.07 * v, 1.4, d, [1, 1.53, 2.31, 3.17]); nz(c, t + 0.3, 0.05, 0.08 * v, 6500, 0, 2, 'bandpass', { dest: d }); },
    /* a hammer on an anvil */
    anvil: function (c, t, v, d) { v = v || 1; thump(c, t, 110, 0.2 * v, 0.2, d); ring(c, t, 520 + R() * 40, 0.1 * v, 1.6, d, [1, 2.33, 3.84, 5.11]); nz(c, t, 0.03, 0.2 * v, 3800, 0, 1.4, 'bandpass', { dest: d }); },
    /* an axe biting wood */
    chop: function (c, t, v, d) { v = v || 1; nz(c, t, 0.14, 0.12 * v, 700, 2400, 1.2, 'bandpass', { att: 0.1, dest: d }); thump(c, t + 0.13, 140, 0.34 * v, 0.18, d); nz(c, t + 0.13, 0.08, 0.2 * v, 1600, 600, 1, 'bandpass', { dest: d }); },
    /* a heavy blow on bone */
    crunch: function (c, t, v, d) { v = v || 1; thump(c, t, 90, 0.36 * v, 0.24, d); for (var i = 0; i < 4; i++) nz(c, t + i * 0.022 + R() * 0.01, 0.03, 0.12 * v, 1600 + R() * 1400, 0, 2.5, 'bandpass', { dest: d }); },
    /* a bowstring loosed and the shaft away */
    twang: function (c, t, v, d) { v = v || 1; pluck(c, t, 98 + R() * 18, 0.12 * v, 0.55, 2200, d); nz(c, t + 0.02, 0.22, 0.07 * v, 2400, 900, 1.3, 'bandpass', { dest: d }); },
    xbow: function (c, t, v, d) { v = v || 1; nz(c, t, 0.025, 0.24 * v, 2600, 0, 3, 'bandpass', { dest: d }); ring(c, t, 760, 0.06 * v, 0.2, d); pluck(c, t + 0.01, 175, 0.24 * v, 0.35, 2600, d); nz(c, t + 0.03, 0.16, 0.08 * v, 3200, 1200, 1.4, 'bandpass', { dest: d }); },
    sling: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 3; i++) nz(c, t + i * 0.09, 0.08, 0.18 * v, 500, 1400, 1.5, 'bandpass', { att: 0.04, dest: d }); nz(c, t + 0.27, 0.14, 0.3 * v, 1400, 600, 1.3, 'bandpass', { dest: d }); },
    whoosh: function (c, t, v, d) { v = v || 1; nz(c, t, 0.3, 0.13 * v, 400, 2400, 1.1, 'bandpass', { att: 0.14, dest: d }); },
    /* a shield taking a blow and turning it */
    shield: function (c, t, v, d) { v = v || 1; thump(c, t, 120, 0.3 * v, 0.2, d); ring(c, t, 390, 0.1 * v, 0.9, d, [1, 2.1, 3.4]); nz(c, t, 0.05, 0.16 * v, 1300, 0, 1, 'bandpass', { dest: d }); },
    /* a whetstone drawn along an edge */
    whet: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 2; i++) nz(c, t + i * 0.32, 0.26, 0.1 * v, 3200, 6400, 3, 'bandpass', { att: 0.12, dest: d }); ring(c, t + 0.6, 2600, 0.03 * v, 0.8, d); },
    leather: function (c, t, v, d) { v = v || 1; nz(c, t, 0.12, 0.1 * v, 500, 900, 1.2, 'bandpass', { dest: d }); nz(c, t + 0.1, 0.16, 0.07 * v, 800, 400, 1, 'bandpass', { dest: d }); thump(c, t + 0.05, 170, 0.1 * v, 0.1, d); },
    /* lock tumblers: small clicks, and the last one gives */
    tumblers: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 5; i++) { nz(c, t + i * 0.085 + R() * 0.02, 0.012, 0.09 * v, 4200 + R() * 1800, 0, 6, 'bandpass', { dest: d }); ring(c, t + i * 0.085, 2900 + R() * 900, 0.012 * v, 0.06, d, [1, 2.2]); } nz(c, t + 0.48, 0.03, 0.2 * v, 2200, 0, 3, 'bandpass', { dest: d }); ring(c, t + 0.48, 620, 0.06 * v, 0.3, d); },
    /* a cloak swept round, a soft foot */
    cloak: function (c, t, v, d) { v = v || 1; nz(c, t, 0.32, 0.09 * v, 700, 1500, 0.8, 'bandpass', { att: 0.12, dest: d }); nz(c, t + 0.26, 0.08, 0.05 * v, 300, 0, 1, 'lowpass', { dest: d }); },
    /* a stoppered vial, a drop */
    vial: function (c, t, v, d) { v = v || 1; osc(c, 'sine', 380, 1100, t, 0.04, 0.12 * v, { dest: d }); ring(c, t + 0.08, 2400 + R() * 300, 0.03 * v, 0.4, d, [1, 2.7, 4.6]); osc(c, 'sine', 900, 1500, t + 0.25, 0.05, 0.04 * v, { dest: d }); },
    coins: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 7; i++) ring(c, t + i * 0.045 + R() * 0.03, 3100 + R() * 2100, 0.035 * v, 0.22 + R() * 0.15, d, [1, 2.4, 3.9]); nz(c, t, 0.35, 0.03 * v, 5000, 0, 2, 'bandpass', { dest: d }); },
    dice: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 6; i++) { var tt = t + i * (0.07 - i * 0.006) + R() * 0.02; osc(c, 'triangle', 900 + R() * 600, 700, tt, 0.035, 0.06 * v, { dest: d }); nz(c, tt, 0.02, 0.06 * v, 2400, 0, 2, 'bandpass', { dest: d }); } },
    pages: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 3; i++) nz(c, t + i * 0.15, 0.11, 0.07 * v, 2800 + R() * 1200, 5200, 1, 'bandpass', { att: 0.04, dest: d }); },
    /* water: a line cast, the plop, the reel's ratchet */
    angler: function (c, t, v, d) { v = v || 1; nz(c, t, 0.2, 0.05 * v, 1200, 3600, 1, 'bandpass', { att: 0.1, dest: d }); osc(c, 'sine', 1100, 260, t + 0.24, 0.08, 0.1 * v, { dest: d }); nz(c, t + 0.24, 0.18, 0.09 * v, 900, 300, 1, 'bandpass', { dest: d }); for (var i = 0; i < 6; i++) nz(c, t + 0.5 + i * 0.045, 0.01, 0.05 * v, 3600, 0, 5, 'bandpass', { dest: d }); },
    heart: function (c, t, v, d) { v = v || 1; thump(c, t, 62, 0.42 * v, 0.16, d); thump(c, t + 0.22, 54, 0.32 * v, 0.2, d); },
    breath: function (c, t, v, d) { v = v || 1; nz(c, t, 0.7, 0.08 * v, 500, 1100, 0.9, 'bandpass', { att: 0.3, dest: d }); nz(c, t + 0.75, 0.6, 0.05 * v, 900, 400, 0.9, 'bandpass', { att: 0.05, dest: d }); },
    flesh: function (c, t, v, d) { v = v || 1; nz(c, t, 0.22, 0.12 * v, 600, 180, 2.4, 'bandpass', { dest: d }); thump(c, t, 150, 0.16 * v, 0.14, d); },
    /* the schools */
    fire: function (c, t, v, d) { v = v || 1; nz(c, t, 0.7, 0.2 * v, 180, 1300, 0.7, 'lowpass', { att: 0.25, dest: d }); for (var i = 0; i < 7; i++) nz(c, t + 0.1 + R() * 0.55, 0.02 + R() * 0.02, 0.07 * v, 1800 + R() * 3000, 0, 2, 'bandpass', { dest: d }); thump(c, t, 70, 0.18 * v, 0.5, d); },
    frost: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 6; i++) ring(c, t + i * 0.05 + R() * 0.03, 1900 + R() * 2600, 0.035 * v, 0.5 + R() * 0.4, d, [1, 2.43, 3.71]); nz(c, t, 0.18, 0.12 * v, 5200, 2600, 1.2, 'highpass', { dest: d }); nz(c, t + 0.05, 0.4, 0.05 * v, 7000, 0, 1, 'highpass', { att: 0.1, dest: d }); },
    storm: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 5; i++) nz(c, t + i * 0.028 + R() * 0.02, 0.025, 0.18 * v, 2600 + R() * 4000, 0, 0.9, 'bandpass', { dest: d }); nz(c, t + 0.05, 0.8, 0.14 * v, 260, 70, 0.8, 'lowpass', { att: 0.06, dest: d }); osc(c, 'sine', 55, 38, t + 0.04, 0.6, 0.12 * v, { att: 0.05, dest: d }); },
    earth: function (c, t, v, d) { v = v || 1; nz(c, t, 0.7, 0.22 * v, 120, 60, 0.8, 'lowpass', { att: 0.15, dest: d }); osc(c, 'sine', 48, 34, t, 0.7, 0.18 * v, { att: 0.1, dest: d }); for (var i = 0; i < 5; i++) { var tt = t + 0.15 + R() * 0.45; nz(c, tt, 0.04, 0.09 * v, 1200 + R() * 1400, 0, 2, 'bandpass', { dest: d }); osc(c, 'triangle', 260 + R() * 200, 120, tt, 0.06, 0.06 * v, { dest: d }); } },
    /* a whisper that comes up out of nothing, and a low drone under it */
    dark: function (c, t, v, d) { v = v || 1; nz(c, t, 0.9, 0.12 * v, 900, 2600, 5, 'bandpass', { att: 0.75, dest: d }); nz(c, t, 0.9, 0.08 * v, 1600, 700, 6, 'bandpass', { att: 0.7, dest: d }); osc(c, 'sawtooth', 55, 52, t, 1.2, 0.05 * v, { att: 0.4, lp: 220, dest: d }); if (A._vox) A._vox(t + 0.35, 180, 160, 120, 0.5, 0.025 * v, R() < 0.5, 0.2, [500, 1000], true); },
    blood: function (c, t, v, d) { v = v || 1; S.heart(c, t, v, d); S.flesh(c, t + 0.45, 0.8 * v, d); S.heart(c, t + 0.7, 0.7 * v, d); },
    holy: function (c, t, v, d) { v = v || 1; bell(c, t, 523, 0.07 * v, 3.0, d); choir(c, t + 0.05, [261.6, 392, 523.3], 2.2, 0.06 * v, 'oh', d); },
    arcane: function (c, t, v, d) { v = v || 1; nz(c, t, 0.6, 0.1 * v, 400, 2200, 3, 'bandpass', { att: 0.3, dest: d }); [1, 2.71, 5.15].forEach(function (k, i) { osc(c, 'sine', 330 * k, 330 * k * 1.002, t + 0.1, 1.6 / (1 + i * 0.5), 0.05 * v / (1 + i), { att: 0.08, dest: d }); }); },
    chaos: function (c, t, v, d) { v = v || 1; S.arcane(c, t, 0.7 * v, d); osc(c, 'sine', 220, 233, t + 0.1, 1.1, 0.04 * v, { att: 0.2, dest: d }); nz(c, t + 0.2, 0.5, 0.06 * v, 3000, 400, 8, 'bandpass', { dest: d }); },
    /* a singing bowl struck once: what an altar, a scrying, a wish sound like */
    bowl: function (c, t, v, d) { v = v || 1; [[1, 1, 3.2], [2.71, 0.45, 2.2], [5.15, 0.2, 1.3], [8.4, 0.08, 0.8]].forEach(function (p) { var f = 392 * p[0]; osc(c, 'sine', f, f * 1.0005, t, p[2], 0.08 * v * p[1], { att: 0.004, dest: d }); osc(c, 'sine', f * 1.004, f * 1.004, t, p[2] * 0.9, 0.05 * v * p[1], { att: 0.004, dest: d }); }); nz(c, t, 0.03, 0.05 * v, 2400, 0, 2, 'bandpass', { dest: d }); },
    /* a swallow, and another */
    swallow: function (c, t, v, d) { v = v || 1; for (var i = 0; i < 2; i++) { nz(c, t + i * 0.36, 0.1, 0.09 * v, 900, 300, 2.5, 'bandpass', { dest: d }); thump(c, t + i * 0.36 + 0.07, 120, 0.14 * v, 0.1, d); nz(c, t + i * 0.36 + 0.12, 0.08, 0.04 * v, 1800, 0, 3, 'bandpass', { dest: d }); } },
    /* a spring trap: the catch slips, the jaws come together */
    spring: function (c, t, v, d) { v = v || 1; nz(c, t, 0.02, 0.18 * v, 3600, 0, 3, 'bandpass', { dest: d }); ring(c, t + 0.02, 980, 0.07 * v, 0.35, d, [1, 2.6, 4.3]); thump(c, t + 0.06, 130, 0.3 * v, 0.14, d); nz(c, t + 0.06, 0.06, 0.18 * v, 2200, 0, 1.4, 'bandpass', { dest: d }); },
    /* steel meeting steel, turned aside */
    parry: function (c, t, v, d) { v = v || 1; nz(c, t, 0.03, 0.26 * v, 4200, 0, 1.4, 'bandpass', { dest: d }); ring(c, t, 1240 + R() * 200, 0.1 * v, 1.1, d, [1, 1.47, 2.09, 2.93]); thump(c, t, 160, 0.16 * v, 0.1, d); },
    /* a stone's knock, a breath out: refused */
    deny: function (c, t, v, d) { v = v || 1; thump(c, t, 96, 0.22 * v, 0.16, d); nz(c, t, 0.05, 0.08 * v, 700, 0, 1.2, 'bandpass', { dest: d }); nz(c, t + 0.08, 0.3, 0.04 * v, 1100, 500, 1, 'bandpass', { att: 0.04, dest: d }); },
    /* a soft tap of leather and wood: a button */
    tap: function (c, t, v, d) { v = v || 1; nz(c, t, 0.022, 0.1 * v, 2300, 0, 1.6, 'bandpass', { dest: d }); osc(c, 'triangle', 240, 170, t, 0.045, 0.075 * v, { dest: d }); },
    /* the lab's old machines: a relay's clack and its hum */
    relay: function (c, t, v, d) { v = v || 1; nz(c, t, 0.015, 0.09 * v, 2600, 0, 4, 'bandpass', { dest: d }); osc(c, 'sawtooth', 100, 100, t + 0.02, 0.5, 0.018 * v, { att: 0.04, lp: 400, dest: d }); nz(c, t + 0.4, 0.012, 0.06 * v, 3000, 0, 4, 'bandpass', { dest: d }); }
  };
  /* growth, under each: a small bell rung in the hall */
  function growthBell(c, t, f, v) { var d = out(c, 0.6); bell(c, t, f || 392, 0.032 * (v || 1), 1.9, d); }
  /* THE LEVEL: one toll of a bronze bell in a hall of stone, air drawn in, and voices that are not there holding a minor chord */
  function levelToll(c, t, grand) { var d = out(c, 0.7), k = grand ? 0.42 : 0.55; nz(c, t - 0.02, 0.9, 0.06 * k, 300, 1800, 0.9, 'bandpass', { att: 0.7, dest: d }); bell(c, t + 0.7, 130.8, 0.26 * k, 5.5, d); osc(c, 'sine', 65.4, 49, t + 0.7, 1.6, 0.22 * k, { att: 0.006, dest: d });
    choir(c, t + 0.75, grand ? [146.8, 185, 220, 293.7] : [146.8, 174.6, 220, 293.7], grand ? 6.5 : 3.4, (grand ? 0.11 : 0.085) * k, 'ah', d); if (grand) { bell(c, t + 2.6, 98, 0.24 * k, 6, d); bell(c, t + 4.6, 130.8, 0.22 * k, 6, d); } }

  // ------------------------------------------------------------------ what plays for what
  var SCHOOL = { fire: 'fire', water: 'frost', electric: 'storm', ground: 'earth', dark: 'dark', blood: 'blood', divine: 'holy' };
  function skillSound(id) { var sk = D.SKILLS[id], sc = sk && sk.school && sk.school.id; if (SCHOOL[id]) return SCHOOL[id];
    return { bonecrack: 'crunch', cleave: 'chop', reach: 'blade', stabbing: 'blade', critchance: 'blade', massivecrit: 'blade', m_aspd: 'blade', m_pierce: 'blade', penetration: 'twang', r_aspd: 'twang', arrowspeed: 'twang', r_pierce: 'twang',
      burning: 'fire', frozen: 'frost', shocking: 'storm', toxic: 'vial', poisoning: 'vial', trapping: 'spring', stealing: 'coins', silence: 'cloak', stalking: 'cloak', skulking: 'cloak', lockpick: 'tumblers',
      dealing: 'coins', charisma: 'coins', eccentricity: 'dice', castdist: 'angler', castspeed: 'angler', fishsense: 'angler' }[id] || { melee: 'blade', ranged: 'twang', rogue: 'cloak', barter: 'coins', fishing: 'angler', acuity: 'arcane' }[sc] || 'arcane'; }
  KN.skillSound = skillSound;
  var TALENT = { thickskin: 'leather', clotting: 'leather', secondwind: 'breath', constitution: 'vial', warcry: 'breath', unbowed: 'heart', openveins: 'blade', opportunist: 'blade', rupture: 'chop', coupdegrace: 'blade', whirlwind: 'whoosh', bloodbath: 'chop', scrounging: 'swallow', ambush: 'cloak', poisoner: 'vial', apothecary: 'vial', vanish: 'cloak', cutthroat: 'blade', thrift: 'vial', wardcraft: 'shield', hexcraft: 'dark', soultithe: 'dark', nova: 'storm', overchannel: 'heart',
    firstaid: 'leather', gastronomy: 'swallow', acrobatics: 'whoosh', nightmare: 'dark', vigor: 'heart', courage: 'breath', fury: 'chop', hardiness: 'vial', precision: 'blade', mighty: 'anvil', cleave: 'chop', knowledge: 'whet',
    marksman: 'twang', quick: 'leather', parry: 'shield', battlemage: 'storm', commerce: 'coins', literacy: 'pages', mycology: 'flesh', larceny: 'coins', burglary: 'tumblers', sense: 'cloak', beast: 'leather', inspiration: 'holy',
    wizardry: 'arcane', spellcraft: 'arcane', magicprec: 'storm', bloodrite: 'blood', meditation: 'bowl', wandcraft: 'fire', dweomery: 'dark', scribing: 'pages',
    steadyhand: 'leather', cookfuse: 'fire', oilcloth: 'leather', sapper: 'fire', nailsglass: 'chop', demolition: 'anvil', powdernose: 'cloak', thrifty: 'coins' };   /* v0.44: the powder (src/bombs.js) */
  KN.TALENT = TALENT;
  var ATTR = { str: 'anvil', end: 'heart', int: 'pages', acu: 'whet', spd: 'whoosh', lck: 'dice', fth: 'holy', brn: 'bowl', div: 'arcane', itr: 'cloak' };
  KN.ATTR = ATTR;
  function hear(name) { KN.heard.push(name); if (KN.heard.length > 40) KN.heard.shift(); if (A.heard) { A.heard.push(name); if (A.heard.length > 60) A.heard.shift(); } }
  KN.play = function (name, v) { hear(name); var c = C(); if (!c) return false; return KN.playOn(c, name, v); };
  /* the same, into any context: tests render these offline to look at them */
  KN.playOn = function (c, name, v) { if (hall && hall.ac !== c.ac) hall = null; try { var t = c.ac.currentTime + 0.02;
      if (name === 'levelup') levelToll(c, t, false); else if (name === 'victory') levelToll(c, t, true);
      else if (name.indexOf('skill:') === 0) { var s = name.slice(6); S[s](c, t, 0.9, out(c, 0.25)); growthBell(c, t + 0.35, 392); }
      else if (name.indexOf('talent:') === 0) { var s2 = name.slice(7); S[s2](c, t, 1, out(c, 0.3)); growthBell(c, t + 0.4, 261.6, 1.1); }
      else if (name.indexOf('attr:') === 0) { var s3 = name.slice(5); S[s3](c, t, 1, out(c, 0.3)); growthBell(c, t + 0.4, 196, 1.2); }
      else if (name.indexOf('book:') === 0) { S.pages(c, t, 1); var s4 = name.slice(5); if (S[s4]) S[s4](c, t + 0.4, 0.7, out(c, 0.25)); growthBell(c, t + 0.7, 329.6); }
      else if (S[name]) S[name](c, t, v || 1); else return false; } catch (e) { return false; } return true; };

  // ------------------------------------------------------------------ in place of the old ones
  var hush = 0;   /* while set, the old 'level' arpeggio and 'learn' and 'bell' are not heard: what called them has its own sound */
  function now() { var c = A._ctx && A._ctx(); return c ? c.ac.currentTime : Date.now() / 1000; }
  var sfx0 = A.sfx; A.sfx = function (n) {
    if (n === 'level' || n === 'bell') { if (hush) return; return KN.play('levelup'); }
    if (n === 'click') { if (/^(menu|records|codex|settings|credits|title|create)$/.test(COY.stateName || '')) return sfx0.apply(A, arguments); return KN.play('tap', 0.9); }
    if (n === 'shoot') { var wd = g.p && g.weaponDef ? g.weaponDef() : null, am = wd && wd.ranged; return KN.play(am === 'arrow' ? 'twang' : am && /bolt|quarrel/.test(am) ? 'xbow' : am ? 'sling' : 'whoosh'); }
    if (n === 'cast') return KN.play(KN.sk ? SCHOOL[KN.sk] || 'arcane' : KN.el ? ELS[KN.el] || 'arcane' : 'arcane', 0.8);
    if (n === 'zap') return KN.play('storm', 0.8); if (n === 'frost') return KN.play('frost', 0.8); if (n === 'drain') return KN.play('dark', 0.8);
    if (n === 'deny') return KN.play('deny'); if (n === 'pickup' && !g.shop) return sfx0.apply(A, arguments);
    return sfx0.apply(A, arguments); };
  var ELS = { f: 'fire', c: 'frost', s: 'storm', d: 'dark', h: 'holy', e: 'earth', b: 'blood', m: 'arcane', x: 'chaos' };
  var fx0 = A.fx; A.fx = function (name) {
    if (name === 'learn') { if (hush) return true; return KN.play('book:arcane'); }
    if (name === 'chime') return KN.play('bowl'); if (name === 'gulp') return KN.play('swallow', 0.9); if (name === 'trap') return KN.play('spring'); if (name === 'block') return KN.play('parry');
    if (name === 'crack') return KN.play('storm'); if (name === 'metal') return KN.play('parry', 0.4); if (name === 'glass') return KN.play('vial', 0.7);
    return fx0.apply(A, arguments); };

  /* where growth happens, its own sound, and the old one hushed for the length of the call */
  function quiet(fn) { hush++; try { return fn(); } finally { hush--; } }
  var lu0 = g.levelUp; if (lu0) g.levelUp = function (qt) { var p = g.p, l0 = p ? p.lvl : 0, args = arguments, r = quiet(function () { return lu0.apply(g, args); }); if (p && p.lvl > l0 && !qt) KN.play('levelup'); return r; };
  var tu0 = g.talentUp; if (tu0) g.talentUp = function (id) { var p = g.p, r0 = p && p.talents ? p.talents[id] || 0 : 0, args = arguments, r = quiet(function () { return tu0.apply(g, args); }); if (p && p.talents && (p.talents[id] || 0) > r0 && !KN.autoTalents) KN.play('talent:' + (TALENT[id] || 'arcane')); return r; };
  var at0 = g.autoTalents; if (at0) g.autoTalents = function () { KN.autoTalents = 1; try { return at0.apply(g, arguments); } finally { KN.autoTalents = 0; } };
  var tr0 = g.train; if (tr0) g.train = function (id) { var p = g.p, s = p && p.skills && p.skills[id], l0 = s ? s.lv : 0, args = arguments, r = quiet(function () { return tr0.apply(g, args); }); s = p && p.skills && p.skills[id]; if (s && s.lv > l0 && l0 > 0) KN.play('skill:' + skillSound(id)); return r; };
  var st0 = g.study; if (st0) g.study = function (it) { var d = it && D.ITEMS[it.k], args = arguments, r = quiet(function () { return st0.apply(g, args); }); if (d && d.cls === 'book' && d.sk) KN.play('book:' + skillSound(d.sk)); return r; };
  var ra0 = g.raise; if (ra0) g.raise = function (id, n) { var r = ra0.apply(g, arguments); if (n > 0 && ATTR[id]) { KN.play('attr:' + ATTR[id]); hush++; setTimeout(function () { hush--; }, 0); } return r; };
  var ss0 = COY.setState; if (ss0) COY.setState = function (name) { if (name === 'victory') { hush++; try { var r = ss0.apply(COY, arguments); } finally { hush--; } KN.play('victory'); return r; } return ss0.apply(COY, arguments); };
  /* a spell's breath is in its own school: remembered for the moment the spell goes off */
  var cast0 = g.cast; if (cast0) g.cast = function (i) { var sp = g.spells && g.spells[i], r = cast0.apply(g, arguments), a = g.p && g.p.act; if (r !== false && sp && a && a.n === 'cast' && a.fn && !a.knell) { a.knell = 1; var fn0 = a.fn; a.fn = function () { KN.sk = sp.sk; try { return fn0.apply(this, arguments); } finally { KN.sk = null; } }; } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
