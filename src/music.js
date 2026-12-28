/* CRIMES OF YORE — music. Every piece is composed as it plays, from a theme: an introduction, verses, a second
   subject, a break where one voice is left alone, a full return and an ending: several minutes before anything comes
   round again, and when it does the melodies are new. The dungeon's own music takes after two old masters: twelve-string
   guitar over drones and frame drums for the jail and the open country, and for the pits and the laboratories a pulsing,
   grinding bass with a wailing lead over it. The menu is a desert at night. Each keeper's room and each person you can
   meet has a theme of their own. */
(function (root) {
  'use strict';
  var COY = root.COY, A = COY.audio, D = COY.data, g = COY.game, PI = Math.PI;
  function C() { return A._ctx && A._ctx(); }

  // ------------------------------------------------------------------ what makes the sounds
  function nt(c, out, type, f, t, att, dec, vol, o) { o = o || {}; var os = c.ac.createOscillator(), gn = c.ac.createGain(), last = gn, sus = o.sus || 0, end = t + att + sus + dec; os.type = type; os.frequency.setValueAtTime(f * (o.glide || 1), t); if (o.glide) os.frequency.exponentialRampToValueAtTime(f, t + (o.gt || 0.08)); if (o.det) os.detune.value = o.det;
    if (o.vib) { var l = c.ac.createOscillator(), lg = c.ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = f * o.vib[1]; l.connect(lg); lg.connect(os.frequency); l.start(t + (o.vd || 0)); l.stop(end + 0.1); }
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + att); if (sus) gn.gain.setValueAtTime(vol, t + att + sus); gn.gain.exponentialRampToValueAtTime(0.0001, end); os.connect(gn);
    if (o.lp) { var fl = c.ac.createBiquadFilter(); fl.type = o.bp ? 'bandpass' : 'lowpass'; fl.frequency.setValueAtTime(o.lp[0], t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, o.lp[1]), t + att + sus + dec * 0.6); fl.Q.value = o.lp[2] || 1; gn.connect(fl); last = fl; }
    last.connect(out); os.start(t); os.stop(end + 0.05); }
  function nz(c, out, t, dur, vol, f, q, type) { var s = c.ac.createBufferSource(), gn = c.ac.createGain(), fl = c.ac.createBiquadFilter(); s.buffer = c.noise; s.loop = true; fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q || 1.5; gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(gn); gn.connect(out); s.start(t, Math.random() * 0.6); s.stop(t + dur + 0.05); }
  var curve = null; function shaper(c) { if (!curve) { curve = new Float32Array(512); for (var i = 0; i < 512; i++) { var x = i / 256 - 1; curve[i] = Math.tanh(x * 5); } } var w = c.ac.createWaveShaper(); w.curve = curve; return w; }
  var V = {
    gtr12: function (c, o, t, f, d, v) { nt(c, o, 'triangle', f, t, 0.004, 1.9, v * 0.4, { lp: [f * 7, f * 1.5, 1] }); nt(c, o, 'sawtooth', f, t, 0.004, 0.8, v * 0.09, { lp: [f * 9, f * 2, 2] }); nt(c, o, 'triangle', f * 2, t + 0.012, 0.004, 1.5, v * 0.2, { det: 7 }); nt(c, o, 'triangle', f * 2, t + 0.02, 0.004, 1.3, v * 0.14, { det: -6 }); },
    harp: function (c, o, t, f, d, v) { nt(c, o, 'triangle', f * 2, t, 0.004, 1.3, v * 0.36); nt(c, o, 'sine', f * 4, t, 0.004, 0.6, v * 0.08); },
    oud: function (c, o, t, f, d, v) { nt(c, o, 'triangle', f, t, 0.003, 0.8, v * 0.5, { glide: 1.02, lp: [f * 5, f * 1.2, 2] }); nt(c, o, 'sawtooth', f, t, 0.003, 0.3, v * 0.16, { lp: [f * 7, f * 2, 3] }); nt(c, o, 'triangle', f * 2.004, t + 0.012, 0.003, 0.5, v * 0.18); if (d > 0.5 && Math.random() < 0.35) { nt(c, o, 'triangle', f, t + 0.1, 0.003, 0.3, v * 0.24, { lp: [f * 5, f * 1.5, 2] }); nt(c, o, 'triangle', f, t + 0.19, 0.003, 0.5, v * 0.28, { lp: [f * 5, f * 1.2, 2] }); } },
    sitar: function (c, o, t, f, d, v) { nt(c, o, 'sawtooth', f, t, 0.004, 1.0 + d * 0.5, v * 0.46, { glide: 0.94, lp: [f * 6, f * 1.5, 4], bp: 1 }); nt(c, o, 'sawtooth', f * 2.003, t, 0.004, 0.6, v * 0.16, { glide: 0.94, lp: [f * 9, f * 3, 6], bp: 1 }); nt(c, o, 'square', f * 0.5, t, 0.004, 0.3, v * 0.07); },
    flute: function (c, o, t, f, d, v) { nt(c, o, 'sine', f * 2, t, 0.07, 0.3, v * 0.34, { sus: d, vib: [5, 0.006], vd: 0.18 }); nt(c, o, 'triangle', f * 2, t, 0.07, 0.25, v * 0.07, { sus: d }); nz(c, o, t, Math.min(0.5, d + 0.1), v * 0.035, f * 4, 1); },
    ney: function (c, o, t, f, d, v) { nt(c, o, 'sine', f * 2, t, 0.16, 0.5, v * 0.34, { sus: d, glide: 0.965, gt: 0.14, vib: [4.6, 0.008], vd: 0.3 }); nt(c, o, 'triangle', f * 2, t + 0.02, 0.2, 0.4, v * 0.07, { sus: d, glide: 0.965 }); nz(c, o, t, d + 0.4, v * 0.05, f * 4, 0.8); },
    whistle: function (c, o, t, f, d, v) { nt(c, o, 'sine', f * 4, t, 0.04, 0.2, v * 0.26, { sus: d, vib: [6, 0.008], vd: 0.1, glide: 0.97, gt: 0.05 }); },
    reed: function (c, o, t, f, d, v) { nt(c, o, 'square', f * 2, t, 0.05, 0.25, v * 0.16, { sus: d, vib: [5.5, 0.007], vd: 0.2, lp: [f * 6, f * 4, 2] }); nt(c, o, 'sine', f * 2, t, 0.05, 0.25, v * 0.14, { sus: d }); },
    choir: function (c, o, t, f, d, v) { [-9, 0, 8].forEach(function (dt, i) { nt(c, o, 'sawtooth', f * 2, t + i * 0.03, 0.5, 0.9, v * 0.16, { sus: d, det: dt, lp: [760, 760, 4], bp: 1, vib: [4.4 + i * 0.4, 0.004] }); nt(c, o, 'sawtooth', f * 2, t + i * 0.03, 0.5, 0.9, v * 0.1, { sus: d, det: dt, lp: [1180, 1180, 6], bp: 1 }); }); nt(c, o, 'sine', f * 2, t, 0.5, 0.9, v * 0.1, { sus: d }); },
    choirlow: function (c, o, t, f, d, v) { [-8, 7].forEach(function (dt, i) { nt(c, o, 'sawtooth', f, t + i * 0.04, 0.6, 1.0, v * 0.22, { sus: d, det: dt, lp: [420, 420, 4], bp: 1, vib: [4 + i * 0.5, 0.004] }); nt(c, o, 'sawtooth', f, t, 0.6, 1.0, v * 0.1, { sus: d, det: dt, lp: [820, 820, 6], bp: 1 }); }); },
    strings: function (c, o, t, f, d, v) { nt(c, o, 'sawtooth', f, t, 0.45, 0.9, v * 0.1, { sus: d, det: -8, lp: [1500, 900, 1] }); nt(c, o, 'sawtooth', f, t, 0.5, 0.9, v * 0.1, { sus: d, det: 7, lp: [1500, 900, 1] }); },
    dark: function (c, o, t, f, d, v) { nt(c, o, 'sawtooth', f * 0.5, t, 0.8, 1.2, v * 0.12, { sus: d, det: -12, lp: [500, 220, 2] }); nt(c, o, 'sawtooth', f * 0.5 * 1.0595, t, 1.2, 1.0, v * 0.05, { sus: d, lp: [420, 200, 2] }); nt(c, o, 'sine', f * 0.25, t, 0.6, 1.2, v * 0.2, { sus: d }); },
    organ: function (c, o, t, f, d, v) { [1, 2, 3, 4].forEach(function (h, i) { nt(c, o, 'sine', f * h, t, 0.35, 0.8, v * [0.26, 0.18, 0.09, 0.05][i], { sus: d }); }); },
    glass: function (c, o, t, f, d, v) { nt(c, o, 'sine', f * 2, t, 0.004, 2.2, v * 0.3); nt(c, o, 'sine', f * 5.52, t, 0.004, 0.9, v * 0.07); nt(c, o, 'sine', f * 2.01, t + 0.02, 0.01, 1.8, v * 0.11); },
    box: function (c, o, t, f, d, v) { nt(c, o, 'sine', f * 4, t, 0.002, 1.1, v * 0.3); nt(c, o, 'sine', f * 8.02, t, 0.002, 0.4, v * 0.1); nt(c, o, 'triangle', f * 4, t, 0.002, 0.2, v * 0.1); },
    marimba: function (c, o, t, f, d, v) { nt(c, o, 'sine', f * 2, t, 0.002, 0.35, v * 0.45); nt(c, o, 'sine', f * 8, t, 0.002, 0.07, v * 0.14); },
    pizz: function (c, o, t, f, d, v) { nt(c, o, 'triangle', f, t, 0.003, 0.2, v * 0.4, { lp: [f * 6, f * 2, 1] }); nt(c, o, 'sine', f * 2, t, 0.003, 0.12, v * 0.1); },
    blip: function (c, o, t, f, d, v) { nt(c, o, 'square', f * 2, t, 0.003, 0.14, v * 0.14, { glide: 0.8, gt: 0.03 }); nt(c, o, 'triangle', f, t, 0.003, 0.3, v * 0.22); },
    horn: function (c, o, t, f, d, v) { nt(c, o, 'sawtooth', f, t, 0.09, 0.5, v * 0.2, { sus: d, lp: [f * 2.2, f * 3.5, 1.2] }); nt(c, o, 'sine', f * 0.5, t, 0.06, 0.5, v * 0.3, { sus: d }); },
    lead: function (c, o, t, f, d, v) { nt(c, o, 'square', f * 2, t, 0.04, 0.5, v * 0.13, { sus: d, glide: 0.92, gt: 0.14, vib: [5.6, 0.014], vd: 0.22, lp: [f * 7, f * 3, 4] }); nt(c, o, 'sawtooth', f * 2, t, 0.04, 0.5, v * 0.07, { sus: d, glide: 0.92, gt: 0.14, det: 11, lp: [f * 5, f * 3, 2] }); },
    bass: function (c, o, t, f, d, v) { nt(c, o, 'sine', f, t, 0.012, 0.5, v * 0.5, { sus: d * 0.5 }); nt(c, o, 'sawtooth', f, t, 0.012, 0.4, v * 0.1, { sus: d * 0.4, lp: [420, 140, 1] }); },
    dist: function (c, o, t, f, d, v) { var os = c.ac.createOscillator(), gn = c.ac.createGain(), ws = shaper(c), fl = c.ac.createBiquadFilter(), pre = c.ac.createGain(); os.type = 'sawtooth'; os.frequency.setValueAtTime(f, t); pre.gain.value = 0.6; fl.type = 'lowpass'; fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(200, t + d); fl.Q.value = 5; gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(v * 0.2, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); os.connect(pre); pre.connect(ws); ws.connect(fl); fl.connect(gn); gn.connect(o); os.start(t); os.stop(t + d + 0.05); nt(c, o, 'sine', f * 0.5, t, 0.006, d, v * 0.3); }
  };
  var K = { kick: function (c, o, t, v) { nt(c, o, 'sine', 52, t, 0.003, 0.28, 0.6 * v, { glide: 2.6, gt: 0.07 }); }, dum: function (c, o, t, v) { nt(c, o, 'sine', 96, t, 0.003, 0.3, 0.5 * v, { glide: 1.8, gt: 0.06 }); }, tek: function (c, o, t, v) { nt(c, o, 'sine', 430, t, 0.002, 0.07, 0.2 * v, { glide: 1.25, gt: 0.03 }); nz(c, o, t, 0.035, 0.1 * v, 3200, 2); },
    tom: function (c, o, t, v, f) { nt(c, o, 'sine', f || 120, t, 0.003, 0.26, 0.42 * v, { glide: 1.5, gt: 0.08 }); nz(c, o, t, 0.03, 0.05 * v, 900, 1); }, hat: function (c, o, t, v) { nz(c, o, t, 0.03, 0.07 * v, 7500, 1.2, 'highpass'); }, shake: function (c, o, t, v) { nz(c, o, t, 0.06, 0.05 * v, 5200, 1.5); },
    clank: function (c, o, t, v) { nt(c, o, 'square', 2217, t, 0.001, 0.3, 0.06 * v); nt(c, o, 'sine', 3313, t, 0.001, 0.5, 0.07 * v); nt(c, o, 'sine', 1480, t, 0.001, 0.22, 0.06 * v); nz(c, o, t, 0.03, 0.18 * v, 5000, 2); }, snare: function (c, o, t, v) { nz(c, o, t, 0.12, 0.2 * v, 1900, 0.8); nt(c, o, 'triangle', 190, t, 0.002, 0.09, 0.14 * v); },
    bell: function (c, o, t, v, f) { [[1, 1, 4], [2, 0.5, 3], [2.76, 0.3, 2.2], [5.4, 0.14, 1.2]].forEach(function (p) { nt(c, o, 'sine', (f || 196) * p[0], t, 0.006, p[2], 0.14 * v * p[1]); }); }, heart: function (c, o, t, v) { nt(c, o, 'sine', 58, t, 0.004, 0.16, 0.6 * v, { glide: 1.6, gt: 0.05 }); nt(c, o, 'sine', 50, t + 0.2, 0.004, 0.2, 0.45 * v, { glide: 1.5, gt: 0.05 }); },
    chain: function (c, o, t, v) { for (var i = 0; i < 4; i++) nz(c, o, t + i * 0.06 + Math.random() * 0.02, 0.05, 0.06 * v, 2800 + Math.random() * 1600, 5); }, clap: function (c, o, t, v) { nz(c, o, t, 0.05, 0.12 * v, 1500, 1); nz(c, o, t + 0.012, 0.06, 0.1 * v, 1700, 1); }, bub: function (c, o, t, v) { nt(c, o, 'sine', 300 + Math.random() * 500, t + Math.random() * 0.1, 0.004, 0.08, 0.1 * v, { glide: 0.6, gt: 0.06 }); } };
  // drums by style: (context, out, time, sixteenth in the bar, bar, intensity 0-3)
  var PERC = {
    frame: function (c, o, t, p, b, n) { if (p === 0) K.dum(c, o, t, 1); else if (p === 8) K.tek(c, o, t, 1); else if (p === 12 && n > 1) K.dum(c, o, t, 0.6); else if (p === 6 && n > 1) K.tek(c, o, t, 0.6); if (n > 2 && p % 2 === 0) K.shake(c, o, t, p % 4 ? 0.6 : 1); if (b % 8 === 7 && p >= 12) K.tom(c, o, t, 0.8, 150 - (p - 12) * 12); },
    darbuka: function (c, o, t, p, b, n) { if (p === 0 || p === 8) K.dum(c, o, t, 1); else if (p === 2 || p === 6 || p === 12) K.tek(c, o, t, 1); else if (p === 14 && (b % 2 || n > 2)) K.tek(c, o, t, 0.6); else if (n > 2 && (p === 4 || p === 10)) K.tek(c, o, t, 0.4); if (b % 8 === 7 && p >= 12) K.tek(c, o, t, 0.8); if (p === 0 && b % 4 === 0) nz(c, o, t, 0.3, 0.04, 6500, 2); },
    tabla: function (c, o, t, p, b, n) { if (p % 8 === 0) nt(c, o, 'sine', 92, t, 0.003, 0.32, 0.5, { glide: 1.9, gt: 0.09 }); else if (p % 4 === 2 || p % 16 === 7 || p % 16 === 15) { nt(c, o, 'sine', 330, t, 0.002, 0.09, 0.2, { glide: 1.3, gt: 0.03 }); nz(c, o, t, 0.04, 0.09, 2400, 2); } else if (p % 8 === 3 || (n > 2 && p % 8 === 5)) nt(c, o, 'sine', 247, t, 0.002, 0.12, 0.14, { glide: 1.2, gt: 0.03 }); },
    anvil: function (c, o, t, p, b, n) { if (p === 0 || p === 6 || p === 8) K.clank(c, o, t, p === 6 ? 0.6 : 1); if (p === 12) nz(c, o, t, 0.5, 0.06, 300, 1); if (p === 0 && b % 2 === 0) K.kick(c, o, t, 0.8); },
    hive: function (c, o, t, p, b, n) { if (p === 0 || p === 6 || p === 10 || (n > 2 && p === 15)) K.kick(c, o, t, 1); if (p === 4 || p === 12) K.snare(c, o, t, n > 1 ? 1 : 0.5); if (p % 2 === 0 || n > 2) K.hat(c, o, t, p % 4 === 2 ? 1 : 0.5); if (n > 2 && (p === 3 || p === 11)) K.tom(c, o, t, 0.5, 90); if (b % 4 === 3 && p >= 12) K.tom(c, o, t, 0.8, 170 - (p - 12) * 18); if (p === 0 && b % 8 === 0) K.clank(c, o, t, 0.5); },
    war: function (c, o, t, p, b, n) { if (p === 0 || p === 3 || p === 6 || p === 8 || p === 12) K.tom(c, o, t, p === 0 ? 1 : 0.7, p === 8 ? 120 : 84); if (p === 10 || p === 14) K.tom(c, o, t, 0.5, 150); if (n > 2 && p % 4 === 2) K.shake(c, o, t, 0.8); },
    bell: function (c, o, t, p, b, n) { if (p === 0 && b % 4 === 0) K.bell(c, o, t, 1, 196); if (p === 8 && b % 8 === 3) K.bell(c, o, t, 0.6, 293.7); },
    heart: function (c, o, t, p, b, n) { if (p === 0 || (p === 8 && n > 1)) K.heart(c, o, t, 1); },
    chain: function (c, o, t, p, b, n) { if (p === 4 && b % 2 === 0) K.chain(c, o, t, 1); if (p === 0 && b % 4 === 2) nt(c, o, 'sine', 70, t, 0.004, 0.5, 0.2, { glide: 1.3, gt: 0.1 }); },
    hat: function (c, o, t, p, b, n) { if (p % 4 === 2) K.hat(c, o, t, 1); if (p === 0 || p === 10) K.kick(c, o, t, 0.6); if (n > 1 && (p === 4 || p === 12)) K.clap(c, o, t, 0.6); },
    clap: function (c, o, t, p, b, n) { if (p === 4 || p === 12) K.clap(c, o, t, 0.8); if (p === 0 || p === 8) nt(c, o, 'triangle', 98, t, 0.004, 0.3, 0.26); if (n > 2 && p % 4 === 2) K.shake(c, o, t, 0.7); },
    bubble: function (c, o, t, p, b, n) { if (Math.random() < 0.28) K.bub(c, o, t, 1); if (p === 0) nt(c, o, 'sine', 70, t, 0.004, 0.3, 0.2); }
  };
  // how an accompaniment walks a chord: which chord tone on each sixteenth (-1: silence)
  var ARP = { pick: [0, -1, 2, -1, 1, -1, 2, -1, 3, -1, 2, -1, 1, 2, -1, 3], pick2: [0, -1, -1, 2, -1, -1, 1, -1, 2, -1, -1, 3, -1, 2, -1, 1], roll: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 4, 3, 2, 1], sparse: [0, -1, -1, -1, -1, -1, 2, -1, -1, -1, 1, -1, -1, -1, -1, -1], ost: [0, 0, -1, 0, 0, -1, 0, 5, 0, 0, -1, 0, 0, -1, 2, 0], two: [0, -1, -1, -1, 2, -1, -1, -1, 0, -1, -1, -1, 2, -1, 1, -1], waltz: [0, -1, -1, -1, 2, -1, 1, -1, -1, -1, 2, -1, 0, -1, -1, -1] };
  var TONE = [0, 2, 4, 7, 9, 1];

  // ------------------------------------------------------------------ themes
  var AEOL = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], PHR = [0, 1, 3, 5, 7, 8, 10], HIJ = [0, 1, 4, 5, 7, 8, 10], HARM = [0, 2, 3, 5, 7, 8, 11], MAJ = [0, 2, 4, 5, 7, 9, 11], LYD = [0, 2, 4, 6, 7, 9, 11], MIX = [0, 2, 4, 5, 7, 9, 10], PENT = [0, 3, 5, 7, 10, 12, 15], MAJP = [0, 2, 4, 7, 9, 12, 14], WHOLE = [0, 2, 4, 6, 8, 10, 12], LOCR = [0, 1, 3, 5, 6, 8, 10], DHARM = [0, 1, 4, 5, 7, 8, 11], BLUES = [0, 3, 5, 6, 7, 10, 12], OCT = [0, 1, 3, 4, 6, 7, 9];
  var PMIN = [[0, 0, 5, 6], [3, 3, 0, 4]], PDRONE = [[0, 0, 0, 0], [0, 0, 1, 0]], PMAJ = [[0, 3, 4, 0], [5, 3, 0, 4]], PDARK = [[0, 0, 1, 0], [5, 5, 6, 0]];
  function th(n, bpm, rootHz, scale, lead, arp, pad, bass, perc, x) { var o = { n: n, bpm: bpm, root: rootHz, scale: scale, lead: lead, voice: lead, arp: arp, pad: pad, bass: bass, perc: perc, prog: PMIN, style: 'pick', dens: 0.6 }; if (x) for (var k in x) o[k] = x[k]; return o; }
  var TH = {
    // the dungeon and the world
    crypt: th('The Jail', 76, 164.8, DOR, 'flute', 'gtr12', 'strings', 'bass', 'frame', { long: 1 }),
    hive: th('The Pits', 112, 73.4, LOCR, 'lead', 'pizz', 'dark', 'dist', 'hive', { long: 1, prog: PDARK, style: 'ost', zerg: 1, percFrom: 1 }),
    wilds: th('Open Country', 84, 146.8, MIX, 'ney', 'gtr12', 'strings', 'bass', 'frame', { long: 1, prog: PMAJ, style: 'pick2' }),
    court: th('The Halls', 80, 130.8, HARM, 'reed', 'harp', 'strings', 'bass', null, { long: 1, style: 'roll' }),
    bazaar: th('The Streets', 100, 164.8, HIJ, 'reed', 'oud', null, 'bass', 'darbuka', { long: 1, prog: PDRONE, drone: 1, style: 'two', percFrom: 1 }),
    menu: th('A Desert at Night', 84, 146.8, HIJ, 'ney', 'oud', null, 'bass', 'darbuka', { long: 1, prog: PDRONE, drone: 1, style: 'pick2', percFrom: 1 }),
    // the keepers' rooms
    trader: th('The Trader', 96, 146.8, DHARM, 'sitar', null, null, null, 'tabla', { prog: PDRONE, drone: 1, percFrom: 0, dens: 0.75 }),
    baker: th('The Baker', 108, 196, MAJP, 'flute', 'pizz', null, 'bass', 'clap', { prog: PMAJ, style: 'two' }),
    smith: th('The Smith', 72, 110, AEOL, 'horn', null, 'dark', 'bass', 'anvil', { percFrom: 0 }),
    priest: th('The Priest', 56, 130.8, MAJ, 'choir', null, 'organ', 'bass', 'bell', { prog: PMAJ, percFrom: 0, dens: 0.5, chorus: 1 }),
    enchanter: th('The Enchantress', 66, 220, WHOLE, 'glass', 'harp', 'strings', null, null, { prog: PDRONE, style: 'roll' }),
    alchemist: th('The Alchemist', 126, 174.6, OCT, 'blip', 'marimba', null, 'bass', 'bubble', { prog: PDARK, style: 'ost', percFrom: 0 }),
    // those you meet
    n_traveler: th('The Traveler', 92, 146.8, DOR, 'whistle', 'gtr12', null, 'bass', 'frame', { style: 'pick2' }),
    n_nomad: th('The Nomad', 70, 130.8, HIJ, 'ney', null, null, null, 'frame', { prog: PDRONE, drone: 1, percFrom: 1, dens: 0.5 }),
    n_cultist: th('The Cultist', 60, 98, PHR, 'choirlow', null, 'dark', null, 'heart', { prog: PDARK, percFrom: 0, dens: 0.45 }),
    n_nymph: th('The Nymph', 72, 261.6, LYD, 'glass', 'harp', 'strings', null, null, { prog: PMAJ, style: 'roll' }),
    n_cleric: th('The Cleric', 66, 146.8, AEOL, 'choir', null, 'organ', 'bass', 'bell', { percFrom: 0, dens: 0.5, chorus: 1 }),
    n_prisoner: th('The Trapped Prisoner', 58, 130.8, AEOL, 'reed', null, 'strings', null, 'chain', { percFrom: 0, dens: 0.45 }),
    n_criminal: th('The Criminal', 100, 110, BLUES, 'reed', 'pizz', null, 'bass', 'hat', { prog: PDRONE, style: 'two', percFrom: 0 }),
    n_bandit: th('The Bandit', 126, 146.8, AEOL, 'whistle', 'gtr12', null, 'bass', 'frame', { style: 'roll', percFrom: 0 }),
    n_victim: th('The Victim', 54, 110, HARM, 'reed', null, 'strings', null, 'bell', { percFrom: 0, dens: 0.4 }),
    n_bigchief: th('The Big Chief', 104, 98, PENT, 'horn', null, 'dark', 'bass', 'war', { prog: PDRONE, percFrom: 0 }),
    n_mapmaker: th('The Mapmaker', 88, 261.6, MAJ, 'box', 'harp', null, null, null, { prog: PMAJ, style: 'waltz' }),
    n_wanderingjew: th('The Wanderer', 108, 146.8, HIJ, 'reed', 'pizz', null, 'bass', 'hat', { style: 'two', percFrom: 1, dens: 0.7 }),
    n_djinni: th('The Djinni', 118, 196, DHARM, 'sitar', 'oud', null, null, 'darbuka', { prog: PDRONE, drone: 1, style: 'roll', percFrom: 0, dens: 0.8 }),
    n_stalker: th('The Stalker', 50, 82.4, LOCR, 'lead', null, 'dark', null, 'heart', { prog: PDARK, percFrom: 0, dens: 0.35 }),
    n_demon: th('The Demon', 66, 65.4, LOCR, 'choirlow', null, 'dark', 'dist', 'heart', { prog: PDARK, percFrom: 0, zerg: 1, dens: 0.5 }),
    n_succubus: th('The Succubus', 62, 174.6, HIJ, 'lead', 'harp', 'strings', null, null, { prog: PDRONE, style: 'waltz', dens: 0.5 }),
    n_fisherman: th('The Fisherman', 96, 196, MAJ, 'whistle', 'pizz', null, 'bass', 'clap', { prog: PMAJ, style: 'waltz', percFrom: 1 }),
    n_koko: th('Koko', 116, 130.8, MAJP, 'marimba', 'marimba', null, 'bass', 'war', { prog: PMAJ, style: 'ost', percFrom: 0, dens: 0.8 }),
    n_princess: th('The Princess', 76, 261.6, MAJ, 'box', 'harp', 'strings', null, null, { prog: PMAJ, style: 'waltz', dens: 0.55 }),
    n_shopkeeper: th('The Merchant', 92, 164.8, HIJ, 'oud', null, null, 'bass', 'tabla', { prog: PDRONE, drone: 1, percFrom: 0, dens: 0.7 })
  };
  D.MUSIC = TH; D.ROOM_MUSIC = TH;
  D.NPC_MUSIC = { trader: 'trader', baker: 'baker', church: 'priest', armorsmith: 'smith', chemist: 'alchemist' };
  Object.keys(TH).forEach(function (k) { if (k.indexOf('n_') === 0) D.NPC_MUSIC[k.substr(2)] = k; });
  D.areaMusic = function (F) { if (!F) return null; var a = F.area || ''; if (/pit|lab|tunnel|den|canyon|pitch|workshop|passage|chamber|goblin|dwarf/.test(a)) return 'hive'; if (/halls|fancy|throne|royal|trove|arsenal|temple/.test(a)) return 'court'; if (/street|alley|market|merchant|bank|cafe|moat/.test(a)) return 'bazaar'; if (F.def && F.def.out) return 'wilds'; return 'crypt'; };
  // the shape of a piece: bars, how full it is (0 a single voice .. 3 everything), which progression, whether the tune is played
  var LONG = [[8, 0, 0, 0], [16, 1, 0, 1], [16, 2, 0, 1], [16, 2, 1, 1], [8, 0, 1, 2], [16, 3, 1, 1], [16, 3, 0, 1], [8, 1, 0, 0]], SHORT = [[4, 0, 0, 0], [8, 1, 0, 1], [8, 2, 1, 1], [8, 3, 0, 1], [4, 0, 1, 2], [8, 3, 1, 1], [8, 2, 0, 1], [4, 1, 0, 0]];
  D.musicLength = function (id) { var t = TH[id]; if (!t) return 0; var bars = (t.long ? LONG : SHORT).reduce(function (s, q) { return s + q[0]; }, 0); return bars * 4 * 60 / t.bpm; };   // seconds before the form comes round

  function motif(r, dens, start) { var out = [], d = start, s = 0; while (s < 32) { var len = r.pick(dens > 0.65 ? [2, 2, 2, 4, 4, 6] : dens > 0.45 ? [4, 4, 4, 8, 6, 2, 8] : [8, 8, 4, 12, 6]); if (r() < dens + 0.2) { out.push({ s: s, d: d, len: Math.min(len, 32 - s) }); d += r.pick([-2, -1, -1, 1, 1, 2, 0]); if (r() < 0.15) d += r.pick([-3, 3, 4]); d = Math.max(start - 4, Math.min(start + 6, d)); } s += len; } if (!out.length) out.push({ s: 0, d: start, len: 8 }); out[out.length - 1].len = Math.max(out[out.length - 1].len, 6); return out; }
  function compose(t, seed) { var r = COY.RNG(seed), L = t.scale.length, form = t.long ? LONG : SHORT, secs = [], at = 0;
    form.forEach(function (q, i) { var dens = t.dens * (q[3] === 2 ? 0.7 : 1), m0 = motif(r, dens, L), m1 = motif(r, dens, L + (r() < 0.5 ? 2 : 0)), m2 = m0.map(function (n, k) { return { s: n.s, d: k >= m0.length - 2 ? n.d + r.pick([-1, 1, 2]) : n.d, len: n.len }; }), m3 = motif(r, dens * 0.8, L + 4); m3[m3.length - 1].d = L;
      secs.push({ bars: q[0], n: q[1], pr: q[2], tune: q[3], at: at, ph: q[3] === 2 ? [m3, m1, m3, m0] : [m0, m2, m1, m2], style: q[1] === 0 ? 'sparse' : (i % 3 === 2 && t.style === 'pick' ? 'pick2' : t.style), up: i >= 5 && r() < 0.5 ? 1 : 0 }); at += q[0]; });
    return { secs: secs, bars: at }; }
  function hz(t, idx, oct) { var L = t.scale.length, k = ((idx % L) + L) % L; return t.root * Math.pow(2, (oct || 0) + (t.scale[k] + 12 * Math.floor(idx / L)) / 12); }

  // ------------------------------------------------------------------ the player
  var cur = { id: null, th: null, gain: null, plan: null, step: 0, next: 0, cycle: 0 }, want = { base: null, enc: null, over: null }, timer = null, seedN = 1;
  function play(c, t, tt, s) { var T = cur.th, P = cur.plan, o = cur.gain, bar = Math.floor(s / 16), pos = s % 16, sec = P.secs[0], i; for (i = 0; i < P.secs.length; i++) if (bar >= P.secs[i].at) sec = P.secs[i];
    var b = bar - sec.at, prog = T.prog[sec.pr % T.prog.length], ch = prog[b % prog.length], n = sec.n, sd = 60 / T.bpm / 4, hum = (Math.random() - 0.5) * 0.008;
    if (T.pad && pos === 0 && b % 2 === 0) [0, 2, 4].forEach(function (k, q) { V[T.pad](c, o, tt + q * 0.04, hz(T, ch + k, 0), sd * 30, 0.42); });
    if (T.drone && pos === 0 && b % 4 === 0) { nt(c, o, 'sawtooth', T.root * 0.5, tt, 0.8, 1.5, 0.05, { sus: sd * 58, lp: [520, 300, 1] }); nt(c, o, 'sawtooth', T.root * 0.75, tt + 0.3, 0.8, 1.5, 0.03, { sus: sd * 58, lp: [600, 320, 1] }); nt(c, o, 'sine', T.root * 0.25, tt, 0.5, 1.5, 0.12, { sus: sd * 58 }); }
    if (T.arp && (n >= 1 || pos % 8 === 0)) { var k2 = ARP[n === 0 ? 'sparse' : sec.style][pos]; if (k2 >= 0) V[T.arp](c, o, tt + hum, hz(T, ch + TONE[k2], T.zerg ? -1 : 0), sd * 4, (pos % 4 === 0 ? 0.5 : 0.36) * (n === 0 ? 0.8 : 1)); }
    if (T.bass && n >= 1) { if (T.zerg) { if (pos === 0 || pos === 3 || pos === 6 || pos === 8 || pos === 11 || pos === 14) V.dist(c, o, tt, hz(T, ch + (pos === 14 && b % 2 ? 1 : 0), -1), sd * (pos === 8 || pos === 0 ? 2.6 : 1.6), pos === 0 ? 0.6 : 0.42); } else if (pos === 0) V[T.bass](c, o, tt, hz(T, ch, -1), sd * 10, 0.5); else if (pos === 8 && n >= 2) V[T.bass](c, o, tt, hz(T, ch + 4, -1), sd * 6, 0.36); else if (pos === 14 && n >= 3) V[T.bass](c, o, tt, hz(T, ch + 2, -1), sd * 2, 0.3); }
    if (sec.tune && T.lead) { var m = sec.ph[(b % 8) >> 1], si = (b & 1) * 16 + pos; for (i = 0; i < m.length; i++) if (m[i].s === si) { var dg = m[i].d + (sec.up ? 2 : 0), dur = m[i].len * sd * 0.92; V[T.lead](c, o, tt + hum, hz(T, dg, 0), dur, sec.tune === 2 ? 0.6 : 0.5); if (T.chorus) V[T.lead](c, o, tt + 0.03, hz(T, dg + 2, 0), dur, 0.3); if (n >= 3 && !T.chorus && m[i].len >= 4) V[T.lead](c, o, tt + 0.02, hz(T, dg + 2, 0), dur, 0.2); if (T.chorus && n >= 2) V[T.lead](c, o, tt + 0.05, hz(T, dg - 3, -1), dur, 0.26); } }
    if (T.perc && n >= (T.percFrom === undefined ? 2 : T.percFrom)) PERC[T.perc](c, o, tt, pos, b, Math.max(n, 1)); }
  function tick() { var c = C(); if (!c || !cur.id || !cur.gain) return; var T = cur.th, sd = 60 / T.bpm / 4, now = c.ac.currentTime; if (cur.next < now) cur.next = now + 0.06;
    while (cur.next < now + 0.35) { try { play(c, T, cur.next, cur.step); } catch (e) { /* one bad note must not stop the band */ } cur.step++; cur.next += sd; if (cur.step >= cur.plan.bars * 16) { cur.step = 0; cur.cycle++; cur.plan = compose(T, COY.hashStr(cur.id) + 7919 * (seedN++)); } } }
  function vol() { var s = COY.settings.music; return Math.max(0.0001, (s === undefined ? 0.6 : s) * 0.85); }
  /* v0.60: going from one piece to another, and back.
     It used to cut: the piece playing was faded in under half a second and stopped being played at once, and the piece wanted was
     begun again from its first bar, newly composed, every time. Walk past somebody who has a tune of their own and back, and the
     music of the place started over; stand where they come in and out of sight and it started over again and again.
       settle   a change has to have been wanted for this long before it is made, so a tune does not flap at a doorway;
       tail     the piece being left goes on playing for this long while it fades, so the two overlap;
       keep     a piece left less than this long ago is taken up where it was left (at the bar), not begun again. */
  var MU = D.MUSIC_TURN = { settle: 0.9, tail: 1.8, keep: 300 }, held = {}, pend = { id: undefined, since: 0 };   /* (D.MUSIC is the table of themes: other files add theirs to it) */
  function sw() { var c = C(), id = want.over || want.enc || want.base; if (COY.settings.music <= 0) id = null; if (id === cur.id) { pend.id = undefined; if (cur.gain && c) cur.gain.gain.setTargetAtTime(vol(), c.ac.currentTime, 0.5); return; } if (!c) return;
    var now = c.ac.currentTime; if (cur.id && id) { if (pend.id !== id) { pend.id = id; pend.since = now; } if (now - pend.since < MU.settle) return; } pend.id = undefined;
    if (cur.gain) { var og = cur.gain, T0 = cur.th, sd0 = 60 / T0.bpm / 4, end = now + (id ? MU.tail : 0.4); if (cur.next < now) cur.next = now + 0.06;
      while (cur.next < end) { try { play(c, T0, cur.next, cur.step); } catch (e) { /* one bad note */ } cur.step++; cur.next += sd0; if (cur.step >= cur.plan.bars * 16) { cur.step = 0; cur.cycle++; cur.plan = compose(T0, COY.hashStr(cur.id) + 7919 * (seedN++)); } }
      held[cur.id] = { plan: cur.plan, step: Math.ceil(cur.step / 16) * 16 % (cur.plan.bars * 16), cycle: cur.cycle, at: now };
      og.gain.setTargetAtTime(0.0001, now + (id ? 0.25 : 0), id ? MU.tail / 3.2 : 0.3); root.setTimeout(function () { try { og.disconnect(); } catch (e) { /* gone */ } }, 6000); } cur.gain = null; cur.id = null; if (!id || !TH[id]) return;
    var h = held[id]; cur.id = id; cur.th = TH[id]; cur.gain = c.ac.createGain(); cur.gain.gain.value = 0.0001; cur.gain.gain.setTargetAtTime(vol(), now + 0.5, 0.9); cur.gain.connect(c.ac.destination);
    if (h && now - h.at < MU.keep) { cur.plan = h.plan; cur.step = h.step; cur.cycle = h.cycle; } else { cur.plan = compose(cur.th, COY.hashStr(id) + 7919 * (seedN++) + (g.run ? COY.hashStr(String(g.run.seed)) : 0)); cur.step = 0; cur.cycle = 0; } cur.next = now + 0.45; if (!timer && root.setInterval) timer = root.setInterval(tick, 80); }
  A.roomMusic = function (id) { want.over = id || null; sw(); };
  A.roomMusicNow = function () { return want.over; };
  A.encMusic = function (id) { want.enc = id || null; sw(); };
  A.musicBase = function (id) { want.base = id || null; sw(); };
  A.musicNow = function () { return cur.id; };
  A.musicPos = function () { return cur.id ? cur.cycle * 1e6 + cur.step : -1; };   // how far into the piece: only ever grows while one piece plays on
  A.musicWant = function () { return want.over || want.enc || want.base; };
  A.tick = function (playing) { A.musicBase(playing && g.F && g.run && !g.run.over ? D.areaMusic(g.F) : null); if (!playing) A.encMusic(null); };
  A._compose = compose;
  // whoever is near has their music follow them
  var up0 = g.update;
  g.update = function () { var r = up0.apply(g, arguments), p = g.p, F = g.F, best = null, bd = 7.5, i; if (!p || !F || !g.npcs) return r;
    if (g.dialog && g.dialog.npc && D.NPC_MUSIC[g.dialog.npc.id]) best = g.dialog.npc; else for (i = 0; i < g.npcs.length; i++) { var n = g.npcs[i], d = g.dist(n, p); if (!n.dead && d < bd && D.NPC_MUSIC[n.id] && F.sees(n.x, n.y)) { bd = d; best = n; } }
    A.encMusic(best && COY.stateName === 'play' && !g.run.over ? D.NPC_MUSIC[best.id] : null); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
