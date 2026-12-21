/* CRIMES OF YORE — audio: tiny WebAudio synth (no sound files). Silent no-op when WebAudio is missing. */
(function (root) {
  'use strict';
  var COY = root.COY, A = COY.audio = {}, ac = null, master, sfxG, musG, windG, noiseBuf, next = 0, step = 0, scale = [0, 3, 5, 7, 10], rootHz = 110, seq = [];

  A.init = function () {
    if (ac) { if (ac.state === 'suspended' && ac.resume) ac.resume(); return; }
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try {
      ac = new AC(); master = ac.createGain(); master.connect(ac.destination);
      sfxG = ac.createGain(); sfxG.connect(master); musG = ac.createGain(); musG.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      windG = ac.createGain(); windG.gain.value = 0; src.connect(f); f.connect(windG); windG.connect(master); src.start();
      A.volumes(); A.setSeed(1);
    } catch (e) { ac = null; }
  };
  A._ctx = function () { return ac ? { ac: ac, out: sfxG, noise: noiseBuf } : null; };
  A._music = function () { return musG; };
  A.volumes = function () {
    if (!ac) return; var s = COY.settings;
    master.gain.value = s.master; sfxG.gain.value = s.sfx; musG.gain.value = s.music * 0.5;
  };
  A.setSeed = function (seed) {
    var r = COY.RNG(seed); seq = []; rootHz = [98, 110, 123.5, 82.4][r.int(0, 3)];
    for (var i = 0; i < 16; i++) seq.push(r.chance(0.3) ? -1 : r.int(0, 9));
  };
  A.wind = function (v) { if (ac) windG.gain.setTargetAtTime(COY.clamp(v, 0, 1) * 0.25, ac.currentTime, 0.5); };

  function tone(type, f0, f1, dur, vol, dest, when) {
    var t = (when || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, freq) {
    var t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq || 900;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxG); s.start(t); s.stop(t + dur + 0.02);
  }
  var SFX = {
    click: function () { if (/^(menu|records|codex|settings|credits|title|create)$/.test(COY.stateName || '')) { var hz = 146.8 * Math.pow(2, [0, 1, 4, 5, 7, 8, 10, 12][Math.floor(Math.random() * 8)] / 12); tone('sine', 410, 250, 0.07, 0.22); noise(0.035, 0.12, 3400); tone('triangle', hz * 2, hz * 2, 0.5, 0.12); tone('sawtooth', hz, hz, 0.22, 0.04); } else tone('square', 520, 380, 0.05, 0.12); },   // a finger on a drumskin and one string of an oud while you are choosing; a plain tick once you are below
    swing: function () { noise(0.12, 0.25, 1600); },
    hit: function () { noise(0.1, 0.4, 500); tone('square', 160, 60, 0.1, 0.2); },
    hurt: function () { tone('sawtooth', 220, 90, 0.18, 0.25); },
    shoot: function () { tone('triangle', 700, 300, 0.09, 0.18); },
    cast: function () { tone('sawtooth', 240, 720, 0.22, 0.14); },
    frost: function () { tone('sine', 1400, 500, 0.3, 0.16); noise(0.25, 0.12, 4000); },
    zap: function () { tone('square', 1200, 90, 0.16, 0.16); noise(0.1, 0.2, 3000); },
    boom: function () { noise(0.4, 0.5, 180); tone('sine', 110, 30, 0.4, 0.4); },
    drain: function () { tone('sine', 300, 150, 0.3, 0.2); },
    roll: function () { noise(0.15, 0.18, 700); },
    pickup: function () { tone('square', 660, 660, 0.05, 0.12); tone('square', 990, 990, 0.08, 0.12, null, ac.currentTime + 0.05); },
    potion: function () { tone('sine', 300, 600, 0.2, 0.2); },
    level: function () { [0, 4, 7, 12].forEach(function (s, i) { tone('square', 330 * Math.pow(2, s / 12), 330 * Math.pow(2, s / 12), 0.14, 0.14, null, ac.currentTime + i * 0.09); }); },
    die: function () { tone('sawtooth', 300, 40, 1.2, 0.3); },
    gate: function () { tone('sawtooth', 80, 160, 0.6, 0.25); noise(0.5, 0.2, 300); },
    thunder: function () { noise(1.2, 0.5, 120); }
  };
  // ---- the splash screens: the studio's chime, the gaol door behind the title, the bell over the opening words
  var held = [];
  function pad(freqs, type, dur, vol, cutoff, t) { var g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(cutoff * 0.35, t); f.frequency.linearRampToValueAtTime(cutoff, t + dur * 0.4); f.frequency.linearRampToValueAtTime(cutoff * 0.5, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(1.4, dur * 0.3)); g.gain.setValueAtTime(vol, t + dur * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + dur); f.connect(g); g.connect(sfxG);
    freqs.forEach(function (hz, i) { [-5, 6].forEach(function (det) { var o = ac.createOscillator(); o.type = type; o.frequency.value = hz; o.detune.value = det + i * 2; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }); }); held.push({ g: g, end: t + dur }); }
  function bell(hz, vol, t) { [[1, 1, 5.0], [2.0, 0.5, 3.4], [2.76, 0.34, 2.6], [5.4, 0.18, 1.5], [8.93, 0.08, 0.9]].forEach(function (p) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = hz * p[0]; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * p[1], t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + p[2]); o.connect(g); g.connect(sfxG); o.start(t); o.stop(t + p[2] + 0.05); held.push({ g: g, end: t + p[2] }); }); }
  function sweep(t, dur, vol, f0, f1, type, peak) { var sN = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); sN.buffer = noiseBuf; sN.loop = true; f.type = type || 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * (peak === undefined ? 0.3 : peak)); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); sN.connect(f); f.connect(g); g.connect(sfxG); sN.start(t); sN.stop(t + dur + 0.05); held.push({ g: g, end: t + dur }); }
  A.SPLASHES = ['studio', 'title', 'crawl', 'toll', 'descend'];
  A.splash = function (kind) {
    if (!ac) return false; var t = ac.currentTime + 0.04, i, hz;
    try {
      if (kind === 'studio') {            // a swell out of nothing, the sixteen runes chiming round the ring, then the crystal's own note
        pad([55, 82.4, 110], 'sawtooth', 5.0, 0.11, 760, t); sweep(t, 1.5, 0.1, 260, 3200);
        for (i = 0; i < 16; i++) { hz = 880 * Math.pow(2, [0, 3, 7, 10, 12, 15, 19, 22][i % 8] / 12); tone('sine', hz, hz, 0.55, 0.05, sfxG, t + 0.5 + i * 0.085); }
        tone('triangle', 1760, 1760, 1.7, 0.08, sfxG, t + 2.0); tone('sine', 2637, 2637, 1.9, 0.05, sfxG, t + 2.06); bell(220, 0.15, t + 2.0); sweep(t + 4.2, 0.9, 0.07, 2400, 300);
      } else if (kind === 'title') {      // the door of the gaol comes down, the chain runs out, and a choir that is not there holds one chord
        sweep(t, 1.8, 0.55, 240, 50, 'lowpass', 0.02); tone('sine', 92, 27, 1.5, 0.5, sfxG, t); tone('sawtooth', 61, 55, 1.0, 0.18, sfxG, t); bell(98, 0.3, t + 0.04);
        for (i = 0; i < 9; i++) sweep(t + 0.55 + i * 0.1 + (i % 3) * 0.02, 0.07, 0.1, 3400 - i * 160, 1800, 'bandpass', 0.1);
        pad([73.4, 110, 146.8, 174.6], 'sawtooth', 7.0, 0.09, 950, t + 0.5); bell(146.8, 0.12, t + 3.2);
      } else if (kind === 'crawl') {      // a low held fifth under the words, and the first toll
        pad([49, 73.4, 98], 'sawtooth', 30, 0.06, 430, t); bell(130.8, 0.2, t + 0.4);
      } else if (kind === 'toll') bell(130.8, 0.17, t);
      else if (kind === 'descend') { sweep(t, 1.2, 0.4, 900, 70, 'lowpass', 0.05); tone('sine', 70, 30, 1.1, 0.4, sfxG, t); bell(65.4, 0.25, t + 0.1); }
      else return false;
    } catch (e) { return false; }
    return true;
  };
  A.splashStop = function () { if (!ac) return; var t = ac.currentTime; held.forEach(function (h) { if (h.end > t) { try { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0.0001, t, 0.1); } catch (e) { /* ignore */ } } }); held = []; };
  A.blocked = function () { return !!ac && ac.state === 'suspended'; };   // the browser will not let a page make sound until it is touched
  // ---- the gaol, heard: drips and chains for the petty; for the damned, the questioners at their work
  var amb = { next: 0, bus: null };
  function cave() { if (amb.bus) return amb.bus; var inp = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; dl.delayTime.value = 0.31; fb.gain.value = 0.44; inp.connect(lp); lp.connect(sfxG); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(sfxG); amb.bus = inp; return inp; }
  function burst(dest, t, dur, vol, f, q) { var sN = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); sN.buffer = noiseBuf; sN.loop = true; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q || 2; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); sN.connect(fl); fl.connect(g); g.connect(dest); sN.start(t, Math.random() * 0.5); sN.stop(t + dur + 0.05); }
  // a throat: a sawtooth and breath through two formants, the pitch going f0 -> f1 -> f2
  function vox(dest, t, f0, f1, f2, dur, vol, fem, rough, vowel) { var o = ac.createOscillator(), g = ac.createGain(), F1 = ac.createBiquadFilter(), F2 = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain(), k = fem ? 1.17 : 1, V = vowel || [850, 1450];
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur * 0.3); o.frequency.linearRampToValueAtTime(f2, t + dur); lfo.frequency.value = 5 + Math.random() * 6; lg.gain.value = f1 * (rough || 0.02); lfo.connect(lg); lg.connect(o.frequency);
    F1.type = 'bandpass'; F1.frequency.value = V[0] * k; F1.Q.value = 5; F2.type = 'bandpass'; F2.frequency.value = V[1] * k; F2.Q.value = 7; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.09, dur * 0.25)); g.gain.setValueAtTime(vol, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(F1); o.connect(F2); F1.connect(g); F2.connect(g); g.connect(dest); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05); burst(dest, t, dur, vol * 0.22, 2300 * k, 1.2); }
  A._vox = function (t, f0, f1, f2, dur, vol, fem, rough, vowel, far) { if (ac) vox(far ? cave() : sfxG, t || ac.currentTime + 0.02, f0, f1, f2, dur, vol, fem, rough, vowel); };
  var AMB = {
    drip: function (t) { tone('sine', 1500 + Math.random() * 900, 700, 0.07, 0.06, cave(), t); },
    chain: function (t) { for (var i = 0, n = 4 + Math.random() * 6; i < n; i++) burst(cave(), t + i * 0.075 + Math.random() * 0.03, 0.05, 0.06, 2800 + Math.random() * 1800, 5); },
    cough: function (t) { burst(cave(), t, 0.09, 0.07, 700, 1.5); burst(cave(), t + 0.16, 0.12, 0.08, 600, 1.5); },
    snore: function (t) { vox(cave(), t, 82, 90, 70, 1.3, 0.035, false, 0.09, [500, 900]); },
    door: function (t) { tone('sine', 84, 38, 0.5, 0.16, cave(), t); burst(cave(), t, 0.3, 0.14, 260, 1); burst(cave(), t + 0.02, 0.05, 0.1, 3000, 3); },
    moan: function (t, fem) { var b = fem ? 236 : 128; vox(cave(), t, b, b * 1.1, b * 0.8, 1.5 + Math.random(), 0.045, fem, 0.02, [600, 1000]); },
    sob: function (t, fem) { var b = fem ? 300 : 170; for (var i = 0; i < 4; i++) vox(cave(), t + i * 0.26, b * (1.2 - i * 0.05), b * 1.3, b, 0.17, 0.04, fem, 0.04, [500, 1700]); },
    laugh: function (t, fem) { var b = fem ? 330 : 190; for (var i = 0, n = 5 + Math.floor(Math.random() * 4); i < n; i++) vox(cave(), t + i * 0.19, b * (1.5 - i * 0.07), b * (1.3 - i * 0.06), b, 0.13, 0.045, fem, 0.03, [750, 1250]); },
    whip: function (t, fem) { burst(cave(), t, 0.035, 0.22, 4200, 1); burst(cave(), t + 0.01, 0.12, 0.08, 1500, 1); var b = fem ? 480 : 300; vox(cave(), t + 0.12, b, b * 1.5, b * 1.1, 0.4, 0.07, fem, 0.05); },
    scream: function (t, fem) { var b = fem ? 520 : 330, d = 0.9 + Math.random() * 1.0; vox(cave(), t, b * 0.8, b * (1.5 + Math.random() * 0.5), b * 0.9, d, 0.085, fem, 0.05); if (Math.random() < 0.4) vox(cave(), t + d + 0.25, b * 0.9, b * 1.3, b * 0.7, d * 0.7, 0.06, fem, 0.07); }
  };
  A.AMB = Object.keys(AMB);
  // call every frame with how bad it is (0: silence; 1: a drunk tank; 5: the oubliette)
  A.jailAmb = function (lvl) { if (!ac || !(lvl > 0) || ac.state !== 'running' || !(COY.settings.sfx > 0)) return; var t = ac.currentTime; if (amb.next > t) return; if (amb.next < t - 6) { amb.next = t + 0.4; return; }
    var w = { drip: 6, chain: 2 + lvl, cough: 2, snore: lvl < 1.6 ? 3 : 0.4, door: 1 + lvl * 0.5, moan: lvl * 1.5, sob: lvl, laugh: lvl >= 2 ? 1 : 0.4, whip: Math.max(0, lvl - 2.4) * 1.8, scream: Math.max(0, lvl - 1.4) * 2.2 }, tot = 0, k, r; for (k in w) tot += w[k]; r = Math.random() * tot; for (k in w) { r -= w[k]; if (r <= 0) break; }
    try { AMB[k](t + 0.05, Math.random() < 0.45); } catch (e) { /* ignore */ } amb.next = t + Math.max(0.45, (3.9 - lvl * 0.62) * (0.45 + Math.random() * 1.1)); };
  A.sfx = function (n) { if (!ac || !SFX[n]) return; try { SFX[n](); } catch (e) { /* ignore */ } };

  // generative dirge: a slow minor-pentatonic line over a drone, re-seeded per run
  A.tick = function (playing) {
    if (!ac || COY.settings.music <= 0) return;
    var t = ac.currentTime; if (next < t) next = t;
    while (next < t + 0.25) {
      var n = seq[step % seq.length];
      if (playing && n >= 0) { var semi = scale[n % 5] + 12 * Math.floor(n / 5); tone('triangle', rootHz * 2 * Math.pow(2, semi / 12), rootHz * 2 * Math.pow(2, semi / 12), 0.5, 0.1, musG, next); }
      if (step % 8 === 0) tone('sawtooth', rootHz / 2, rootHz / 2, 2.2, 0.07, musG, next);
      if (step % 16 === 12) tone('sine', rootHz * 1.5, rootHz * 1.5, 1.4, 0.06, musG, next);
      next += 0.3; step++;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
