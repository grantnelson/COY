/* Crimes of Yore: clangour (v0.21). More to hear, and the right things.

   Every sound is still made here, from oscillators and noise: there are no audio files.
   WHAT A BLOW LANDS ON. Steel on flesh is a wet thud; on bone a dry clatter; on mail a ring that hangs in the air; on a slime a splat; on stone a
   chip; on a spider a crack; on a ghost almost nothing. A blade adds its edge, a club its weight. What is struck answers in its own voice.
   WHAT A HAND TOUCHES. A cabinet door creaks on its hinges, a drawer rasps, a chest lid groans and drops, a barrel knocks hollow, a crate
   squeals as it is prised. A thing taken or put down sounds like what it is. The two-note pickup chirp is gone.
   THE AIR. Rain, out of doors; drips under stone; a cough when the air is foul.
   THE MIX. Effects are half as loud again against the music as they were. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio, R = Math.random;
  D.CLANGOUR = { sfx: 1.45, music: 0.38, pain: 0.6 };
  function C() { var c = A._ctx && A._ctx(); return c && c.ac.state === 'running' && COY.settings.sfx > 0 ? c : null; }
  function tn(c, type, f0, f1, t, dur, vol, o) { o = o || {}; var os = c.ac.createOscillator(), gn = c.ac.createGain(); os.type = type; os.frequency.setValueAtTime(f0, t); if (f1 !== f0) os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); if (o.vib) { var l = c.ac.createOscillator(), lg = c.ac.createGain(); l.frequency.value = o.vib; lg.gain.value = f0 * (o.depth || 0.04); l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05); }
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + (o.att || 0.004)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); os.connect(gn); gn.connect(c.out); os.start(t); os.stop(t + dur + 0.05); }
  function nz(c, t, dur, vol, f, q, type, f1) { var s = c.ac.createBufferSource(), gn = c.ac.createGain(), fl = c.ac.createBiquadFilter(); s.buffer = c.noise; s.loop = true; fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q || 1; gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + 0.004); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(gn); gn.connect(c.out); s.start(t, R() * 0.8); s.stop(t + dur + 0.05); }
  function ring(c, t, base, dur, vol) { [1, 2.76, 5.4, 8.93].forEach(function (k, i) { tn(c, 'sine', base * k * (1 + (R() - 0.5) * 0.01), base * k * 0.995, t, dur / (1 + i * 0.6), vol / (1 + i * 0.8)); }); }
  var FX = {
    // ---- a blow, by what it lands on
    flesh: function (c, t) { tn(c, 'sine', 130 + R() * 30, 48, t, 0.14, 0.34); nz(c, t, 0.11, 0.22, 700, 1.2, 'bandpass', 260); nz(c, t + 0.03, 0.08, 0.08, 1800, 2, 'bandpass', 900); },
    bone: function (c, t) { for (var i = 0; i < 4; i++) tn(c, 'triangle', 700 + R() * 900, 420, t + i * 0.028 + R() * 0.012, 0.045, 0.16); nz(c, t, 0.05, 0.18, 2400, 2); tn(c, 'sine', 180, 90, t, 0.07, 0.16); },
    metal: function (c, t) { ring(c, t, 380 + R() * 160, 0.9, 0.2); nz(c, t, 0.035, 0.3, 4600, 1.5); tn(c, 'sine', 150, 60, t, 0.09, 0.2); },
    wood: function (c, t) { tn(c, 'triangle', 210 + R() * 50, 110, t, 0.11, 0.3); nz(c, t, 0.05, 0.16, 1000, 1); tn(c, 'sine', 90, 50, t, 0.12, 0.2); },
    stone: function (c, t) { nz(c, t, 0.04, 0.28, 2800, 1.2); tn(c, 'sine', 900 + R() * 300, 320, t, 0.05, 0.14); tn(c, 'sine', 110, 50, t, 0.1, 0.24); for (var i = 0; i < 3; i++) nz(c, t + 0.06 + R() * 0.12, 0.02, 0.05, 3400 + R() * 1500, 4); },
    slime: function (c, t) { nz(c, t, 0.26, 0.22, 800, 2.5, 'bandpass', 150); tn(c, 'sine', 240, 70, t, 0.22, 0.2); for (var i = 0; i < 3; i++) tn(c, 'sine', 320 + R() * 380, 180, t + 0.08 + i * 0.06, 0.05, 0.07); },
    chitin: function (c, t) { nz(c, t, 0.03, 0.26, 3400, 1.5); tn(c, 'square', 950 + R() * 300, 300, t, 0.05, 0.1); nz(c, t + 0.03, 0.09, 0.1, 1300, 1); },
    ghost: function (c, t) { nz(c, t, 0.35, 0.05, 3000, 0.7, 'highpass'); tn(c, 'sine', 480, 700, t, 0.4, 0.035, { vib: 6, att: 0.08 }); },
    edge: function (c, t) { nz(c, t, 0.07, 0.16, 5200, 3, 'bandpass', 8000); },                           /* a blade's own sound on top */
    weight: function (c, t) { tn(c, 'sine', 80, 38, t, 0.18, 0.3); },                                   /* a club's */
    /* v0.35: a whip. The thong hisses out, then the tip breaks the air: a hard, dry crack with nothing under it */
    /* v0.38: bone dice. Shaken in a closed hand, then thrown on a carpet: a dry rattle, and soft knocks that die away */
    diceRoll: function (c, t) { var i, u = t; for (i = 0; i < 9; i++) { u += 0.03 + R() * 0.035; tn(c, 'triangle', 1500 + R() * 1400, 900, u, 0.022, 0.07 + R() * 0.05); nz(c, u, 0.02, 0.07, 3000 + R() * 1500, 3); } u += 0.12; for (i = 0; i < 6; i++) { var k = Math.pow(0.62, i); tn(c, 'sine', 210 + R() * 60, 110, u, 0.05, 0.2 * k); nz(c, u, 0.045, 0.16 * k, 900 + R() * 500, 1.2, 'lowpass'); tn(c, 'triangle', 1700 + R() * 800, 1000, u + 0.004, 0.018, 0.06 * k); u += 0.07 + R() * 0.05 + i * 0.018; } },
    whipCrack: function (c, t) { nz(c, t, 0.13, 0.05, 500, 1.2, 'bandpass', 3600); nz(c, t + 0.13, 0.03, 0.42, 4800, 0.7, 'highpass'); nz(c, t + 0.132, 0.09, 0.16, 2200, 1.5, 'bandpass', 900); },
    /* a war cry: one rough throat, low, pushed, falling off */
    warCry: function (c, t) { tn(c, 'sawtooth', 150, 118, t, 0.55, 0.16, { vib: 9, depth: 0.03 }); tn(c, 'sawtooth', 226, 170, t + 0.02, 0.5, 0.07, { vib: 11, depth: 0.04 }); nz(c, t, 0.5, 0.07, 900, 0.9, 'bandpass', 600); },
    swingLight: function (c, t) { nz(c, t, 0.1, 0.1, 1400, 1.4, 'bandpass', 3200); }, swingHeavy: function (c, t) { nz(c, t, 0.2, 0.14, 500, 1.2, 'bandpass', 1500); },
    // ---- voices
    moan: function (c, t, fem) { var b = fem ? 290 : 150; if (A._vox) A._vox(t, b * 1.15, b, b * 0.72, 0.34 + R() * 0.2, 0.11, fem, 0.05, R() < 0.5 ? [650, 1100] : [520, 1400], false); },
    snarl: function (c, t) { if (A._vox) A._vox(t, 96, 84, 62, 0.3, 0.1, false, 0.14, [420, 900], false); nz(c, t, 0.25, 0.05, 300, 1); },
    rattle: function (c, t) { for (var i = 0; i < 5; i++) tn(c, 'triangle', 300 + R() * 500, 240, t + i * 0.05 + R() * 0.02, 0.04, 0.07); },
    cough: function (c, t) { nz(c, t, 0.08, 0.2, 800, 1.6); nz(c, t + 0.14, 0.11, 0.22, 650, 1.6); nz(c, t + 0.3, 0.07, 0.12, 900, 1.6); tn(c, 'sine', 150, 90, t + 0.14, 0.1, 0.1); },
    bodyfall: function (c, t) { tn(c, 'sine', 90, 34, t, 0.3, 0.36); nz(c, t, 0.16, 0.16, 240, 1); nz(c, t + 0.18, 0.22, 0.06, 900, 0.8, 'bandpass', 300); },
    // ---- furniture
    creak: function (c, t) { nz(c, t, 0.03, 0.16, 2600, 3); tn(c, 'sawtooth', 150 + R() * 40, 96, t + 0.05, 0.55, 0.05, { vib: 15 + R() * 8, depth: 0.09 }); tn(c, 'sawtooth', 320, 190, t + 0.12, 0.42, 0.028, { vib: 23, depth: 0.1 }); nz(c, t + 0.05, 0.5, 0.035, 1500, 6, 'bandpass', 900); tn(c, 'sine', 100, 60, t + 0.62, 0.1, 0.14); },
    lid: function (c, t) { tn(c, 'sawtooth', 190, 120, t, 0.32, 0.045, { vib: 19, depth: 0.09 }); nz(c, t, 0.3, 0.03, 1300, 5); tn(c, 'triangle', 150, 80, t + 0.36, 0.12, 0.26); nz(c, t + 0.36, 0.06, 0.14, 700, 1); },
    drawer: function (c, t) { nz(c, t, 0.26, 0.11, 500, 1.5, 'bandpass', 900); tn(c, 'triangle', 220, 150, t + 0.26, 0.06, 0.18); },
    hollow: function (c, t) { tn(c, 'sine', 150, 96, t, 0.16, 0.3); tn(c, 'sine', 300, 200, t, 0.08, 0.1); tn(c, 'sine', 138, 90, t + 0.2, 0.18, 0.22); nz(c, t, 0.03, 0.1, 900, 1); },
    pry: function (c, t) { tn(c, 'sine', 800, 1500, t, 0.22, 0.05, { vib: 28, depth: 0.05 }); nz(c, t + 0.22, 0.05, 0.24, 1800, 1); tn(c, 'triangle', 240, 120, t + 0.22, 0.1, 0.2); },
    knock: function (c, t) { tn(c, 'triangle', 190, 130, t, 0.07, 0.16); nz(c, t, 0.03, 0.06, 900, 1); },
    pegs: function (c, t) { for (var i = 0; i < 3; i++) { tn(c, 'sine', 1700 + R() * 900, 1500, t + i * 0.07, 0.12, 0.05); nz(c, t + i * 0.07, 0.02, 0.06, 4200, 3); } },
    chair: function (c, t) { tn(c, 'sawtooth', 130, 100, t, 0.22, 0.04, { vib: 17, depth: 0.08 }); nz(c, t + 0.2, 0.05, 0.08, 500, 1); },
    bedding: function (c, t) { nz(c, t, 0.22, 0.09, 800, 0.8, 'bandpass', 1500); nz(c, t + 0.18, 0.2, 0.06, 1100, 0.8); },
    clay: function (c, t) { tn(c, 'sine', 980 + R() * 200, 760, t, 0.07, 0.1); nz(c, t, 0.025, 0.08, 2000, 2); },
    /* v0.25: a flask breaking: the crack, the bright scatter of the pieces, and the wet of what was in it */
    shatter: function (c, t) { nz(c, t, 0.035, 0.34, 5200, 1.5); tn(c, 'triangle', 2600, 1400, t, 0.05, 0.12); for (var i = 0; i < 6; i++) ring(c, t + 0.02 + i * 0.028 + R() * 0.02, 2300 + R() * 3600, 0.16 + R() * 0.12, 0.05); nz(c, t + 0.04, 0.22, 0.12, 900, 1, 'lowpass', 300); },
    cork: function (c, t) { tn(c, 'sine', 420, 1300, t, 0.035, 0.2); nz(c, t, 0.02, 0.1, 1500, 2); },
    rungs: function (c, t) { for (var i = 0; i < 4; i++) { tn(c, 'triangle', 170 + i * 12, 110, t + i * 0.17, 0.08, 0.18); nz(c, t + i * 0.17, 0.03, 0.07, 800, 1); } },
    treads: function (c, t) { for (var i = 0; i < 4; i++) { tn(c, 'sine', 110, 60, t + i * 0.2, 0.09, 0.2); nz(c, t + i * 0.2, 0.05, 0.1, 1800, 1.2); } },
    /* doors and iron. A wooden door: the latch lifts, the hinges complain for as long as it swings, it settles against the wall. */
    doorWood: function (c, t) { nz(c, t, 0.025, 0.2, 3200, 4); tn(c, 'square', 420, 300, t, 0.03, 0.05); var f = 120 + R() * 50; tn(c, 'sawtooth', f, f * 0.62, t + 0.07, 0.62, 0.055, { vib: 13 + R() * 9, depth: 0.1 }); tn(c, 'sawtooth', f * 2.3, f * 1.3, t + 0.12, 0.5, 0.03, { vib: 21, depth: 0.12 }); nz(c, t + 0.07, 0.6, 0.03, 1700, 7, 'bandpass', 800); tn(c, 'sine', 92, 50, t + 0.72, 0.14, 0.24); nz(c, t + 0.72, 0.07, 0.12, 500, 1); },
    /* a barred door: the bolt is drawn, iron drags on iron, the whole frame rings when it stops. */
    doorIron: function (c, t) { nz(c, t, 0.05, 0.2, 2400, 3); ring(c, t, 610, 0.12, 0.07); nz(c, t + 0.08, 0.5, 0.07, 3400, 9, 'bandpass', 2100); tn(c, 'sawtooth', 240, 190, t + 0.08, 0.5, 0.04, { vib: 31, depth: 0.2 }); ring(c, t + 0.6, 233, 0.9, 0.16); tn(c, 'sine', 70, 42, t + 0.6, 0.2, 0.26); nz(c, t + 0.6, 0.08, 0.16, 900, 1); },
    /* a bolt or a lock giving: one hard iron clack, then the weight of what it held. */
    bolt: function (c, t) { nz(c, t, 0.03, 0.24, 2600, 3); ring(c, t, 520, 0.16, 0.09); nz(c, t + 0.09, 0.22, 0.08, 1500, 5, 'bandpass', 700); tn(c, 'sine', 84, 46, t + 0.3, 0.22, 0.26); nz(c, t + 0.3, 0.08, 0.14, 600, 1); },
    /* a lever: wood and iron thrown over, a ratchet, something heavy answering far off. */
    throwLever: function (c, t) { tn(c, 'triangle', 190, 110, t, 0.07, 0.2); nz(c, t, 0.04, 0.16, 1900, 2); for (var i = 0; i < 5; i++) nz(c, t + 0.1 + i * 0.055, 0.03, 0.07, 2500 + R() * 900, 6); tn(c, 'sawtooth', 62, 48, t + 0.42, 0.7, 0.1, { vib: 9, depth: 0.1 }); nz(c, t + 0.42, 0.7, 0.07, 240, 1, 'lowpass'); tn(c, 'sine', 58, 36, t + 1.1, 0.3, 0.26); },
    /* shackles struck off: links run out and land. */
    chains: function (c, t) { for (var i = 0; i < 7; i++) { ring(c, t + i * 0.045 + R() * 0.02, 900 + R() * 1400, 0.09, 0.05); } nz(c, t, 0.35, 0.05, 4200, 2); tn(c, 'sine', 100, 60, t + 0.36, 0.12, 0.2); ring(c, t + 0.36, 310, 0.5, 0.1); },
    drip: function (c, t) { tn(c, 'sine', 1400 + R() * 900, 700, t, 0.07, 0.07); tn(c, 'sine', 500, 900, t + 0.06, 0.05, 0.03); } };
  A.heard = [];                                          /* the last sounds asked for, whether or not there is a speaker: tests read this */
  var OLD = (A.FX || []).slice();                        /* names the older table already uses (wood, metal, cloth...): 'i:name' asks for that older, lighter sound */
  function play(name, a, b) { if (last) last.any = tick; A.heard.push(name); if (A.heard.length > 60) A.heard.shift(); var c = C(); if (!c) return false; try { if (name.slice(0, 2) === 'i:') fx0.call(A, name.slice(2), a, b); else if (FX[name]) FX[name](c, c.ac.currentTime + 0.01, a, b); else fx0.call(A, name, a, b); } catch (e) { return false; } return true; }
  A.clang = play; A.CLANG = Object.keys(FX);

  // ------------------------------------------------------------------ the mix
  var vol0 = A.volumes; A.volumes = function () { vol0.apply(A, arguments); var c = A._ctx && A._ctx(); if (!c) return; var s = COY.settings; try { c.out.gain.value = s.sfx * D.CLANGOUR.sfx; if (A._music) A._music().gain.value = s.music * D.CLANGOUR.music; } catch (e) { /* no speaker */ } };

  // ------------------------------------------------------------------ what things are made of
  g.hitMaterial = function (e) { if (!e || !e.def) return 'flesh'; var t = (e.def.tags || '') + ' ' + (e.id || '') + ' ' + (g.natureName ? g.natureName(e) : ''); return /phantom|ghost|wraith|shade|spectre/.test(t) ? 'ghost' : /ooze|slime|gel|jelly|pudding/.test(t) ? 'slime' : /skel|bone|lich/.test(t) ? 'bone' : /golem|gargoyle|construct|statue|elemental|stone/.test(t) ? 'stone' : /spider|insect|beetle|scorp|ant\b|crab|chitin/.test(t) ? 'chitin' : /treant|plant|fung|shroom|wood/.test(t) ? 'wood' : (e.def.ac >= 5 || /knight|halberd|manatarms|palaceguard|templar|armou?r/.test(t)) ? 'metal' : 'flesh'; };
  g.painVoice = function (e) { var t = (e.def.tags || '') + ' ' + (g.natureName ? g.natureName(e) : ''); return /undead/.test(t) ? (g.hitMaterial(e) === 'bone' ? 'rattle' : null) : /human|elf|dwarf|orc|goblin|giant|folk|guard|thrall/.test(t) ? 'moan' : /beast|vermin|hound|wolf|rat|bear/.test(t) ? 'snarl' : null; };
  function itemSound(it) { var d = it && D.ITEMS[it.k]; if (!d) return 'i:cloth'; if (/cup|inkpot|shard/.test(it.k)) return 'clay'; if (it.k === 'emptybottle') return 'i:glass'; if (/coin|nails|key/.test(it.k)) return 'i:coin'; if (/bone|skull|comb|dice|spoon/.test(it.k)) return 'i:bones'; if (/tarot|letter|quill/.test(it.k)) return 'i:paper'; if (/wood|trencher|candle/.test(it.k)) return 'knock';
    return 'i:' + (d.cls === 'potion' ? 'glass' : d.cls === 'scroll' ? 'paper' : d.cls === 'book' ? 'pages' : d.cls === 'weapon' ? (/slash|pierce/.test(d.dt || '') ? 'blade' : 'wood') : d.cls === 'armor' ? (/plate|mail|chain|helm|buckler|shield|scale/.test(it.k) ? 'metal' : 'leather') : d.cls === 'gem' || d.cls === 'ring' || d.cls === 'amulet' ? 'coin' : d.cls === 'wand' ? 'wood' : 'cloth'); }
  g.itemSound = itemSound;
  var FURN = { cabinet: 'creak', wardrobe: 'creak', chest: 'lid', drawers: 'drawer', barrel: 'hollow', crate: 'pry', shelves: 'knock', tabletop: 'knock', rack: 'pegs' };

  // ------------------------------------------------------------------ where they are heard
  var last = { mat: -1, hit: -1, pain: -1, mAt: null, pick: -1, any: -1, gave: null, gold: 0, gate: null, next: null }, fx0 = A.fx, sfx0 = A.sfx, clock = function () { return g.run ? g.run.frame || (g.run.frame = 0) : 0; }, tick = 0;
  /* the old names, sent to better sounds */
  A.fx = function (name, a, b) { last.any = tick; if (name === 'door' && last.gate) return false;   /* the door has already been heard */
    if (name === 'lever') return play('throwLever'); if (name === 'chest') return false;   /* heard when the lid comes up, not when you reach for it */ if (name === 'locker' && g.stashAt && g.peekView) return play(FURN[g.peekView(g.stashAt)] || 'knock'); if (FX[name] && OLD.indexOf(name) < 0) return play(name, a, b); A.heard.push(name); if (A.heard.length > 60) A.heard.shift(); return fx0.apply(A, arguments); };
  A.sfx = function (n) { if (n === 'pickup') { if (g.shop) { play('i:coin'); return; } last.pick = tick; return; }   /* no chirp: at the end of the frame, if nothing has sounded for it yet, the thing itself is heard */
    if (n === 'hit') { last.hit = tick; return; }                                                   /* decided at the end of the frame: was it flesh, or a table? */
    if (n === 'hurt') return; if (n === 'die') return play('bodyfall'); if (n === 'potion') { play('cork'); return fx0.call(A, 'gulp'); } if (n === 'swing') { var wd = g.weaponDef ? g.weaponDef() : null, wk = g.p && g.p.eq && g.p.eq.weapon ? g.p.eq.weapon.k : ''; if (/whip|scourge|lash/.test(wk)) return play('whipCrack'); return play(wd && (wd.two || wd.w >= 4) ? 'swingHeavy' : 'swingLight'); }
    if (n === 'gate') { var nx = last.next && tick <= last.next.until ? last.next.name : null; last.next = null; if (!last.gate && nx === 'chestOpen') { play('lid'); return play('i:coin'); } return play(last.gate || nx || 'bolt'); }                                             /* the old low buzz stood for every door, lock and lever alike: each now says what it is */
    return sfx0.apply(A, arguments); };
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var h0 = e ? e.hp : 0, r = hit0.apply(g, arguments); try { if (e && e.def && !(o && o.dot) && dt !== 'dot' && e.hp < h0 && g.p && g.dist(e, g.p) < 16 && last.mat !== tick) { last.mat = tick; var m = g.hitMaterial(e); play(m); if (dt === 'slash' || dt === 'pierce') play('edge'); else if (dt === 'blunt') play('weight'); var v = g.painVoice(e); if (v && !e.dead && tick - last.pain > 14 && R() < D.CLANGOUR.pain) { last.pain = tick; play(v, /woman|witch|maid|nun|queen|priestess|succub|harpy|dryad/.test(e.id + ' ' + (e.n || ''))); } } } catch (x) { /* a sound must never break a blow */ } return r; };
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p, h0 = p ? p.hp : 0, r = hurt0.apply(g, arguments); try { if (p && p.hp < h0 - 0.5 && dt !== 'dot' && last.mat !== tick) { last.mat = tick; var body = p.eq.body ? p.eq.body.k : ''; play(/chain|plate|mail|scale|splint/.test(body) ? 'metal' : 'flesh'); } } catch (x) { /* as above */ } return r; };
  var sm0 = g.smash; if (sm0) g.smash = function () { last.mAt = 'wood'; return sm0.apply(g, arguments); };
  /* which 'gate' is it? Set for the length of the call that opens the thing. */
  function during(name, what) { var f0 = g[name]; if (!f0) return; g[name] = function () { var was = last.gate; last.gate = typeof what === 'function' ? what.apply(null, arguments) : what; try { return f0.apply(g, arguments); } finally { last.gate = was; } }; }
  during('openDoor', function (d) { return d && (d.bars || d.cell) ? 'doorIron' : 'doorWood'; }); during('freeIrons', 'chains');
  /* levers and chests finish a moment after they are begun: remember what was begun */
  var uo0 = g.useObj; if (uo0) g.useObj = function (o) { if (o && (o.type === 'lever' || o.type === 'chest')) last.next = { name: o.type === 'chest' ? 'chestOpen' : 'bolt', until: tick + 240 }; return uo0.apply(g, arguments); };
  var tv0 = g.travel; if (tv0) g.travel = function (o) { var id0 = g.F && g.F.id, r = tv0.apply(g, arguments); try { if (g.F && g.F.id !== id0) play(o && o.stair ? 'treads' : 'rungs'); } catch (e) { /* silent */ } return r; };
  var gv0 = g.give; if (gv0) g.give = function (it) { if (it && it.k) last.gave = it; return gv0.apply(g, arguments); };
  var up0 = g.update; g.update = function () { var r = up0.apply(g, arguments); tick++; if (last.hit === tick - 1 && last.mat < tick - 1) play(last.mAt || 'wood'); if (last.hit < tick - 1) last.mAt = null;
    try { var gold = g.p ? g.p.gold : 0; if (last.pick === tick - 1 && last.any < tick - 1) play(gold > last.gold ? 'i:coin' : last.gave ? itemSound(last.gave) : 'i:cloth'); if (last.pick < tick - 1) last.gave = null; last.gold = gold; } catch (e2) { /* a sound must never stop the game */ } try { weather(); } catch (e) { /* no speaker */ } return r; };
  var st0 = g.stashTake; if (st0) g.stashTake = function (pr, i) { var it = pr.stash && pr.stash[i], r = st0.apply(g, arguments); if (r && it) play(itemSound(it)); return r; };
  var sp0 = g.stashPut; if (sp0) g.stashPut = function (pr, it) { var r = sp0.apply(g, arguments); if (r) play(itemSound(it)); return r; };
  var pk0 = g.peekAt; if (pk0) g.peekAt = function (pr) { var r = pk0.apply(g, arguments); play(FURN[g.peekView(pr)] || 'knock'); return r; };
  var sit0 = g.sit; if (sit0) g.sit = function (pr) { var r = sit0.apply(g, arguments); if (r && g.p.sit) play(/cushion|rug|bearskin|sacks|bed|divan|couch/.test(g.p.sit.id) ? 'bedding' : 'chair'); return r; };
  var sl0 = g.startSleep; if (sl0) g.startSleep = function () { var r = sl0.apply(g, arguments); if (r) play('bedding'); return r; };

  // ------------------------------------------------------------------ the air
  var rain = null, dripT = 0;
  function weather() { var c = C(); if (!c || !g.run || !g.area || COY.stateName !== 'play') { if (rain) rain.gain.setTargetAtTime(0, rain.context.currentTime, 0.3); return; } var id = g.weather(), out = g.area.def.out, want = out && (id === 'rain' ? 0.05 : id === 'storm' ? 0.085 : 0) || 0, now = c.ac.currentTime;
    if (!rain && want > 0) { var s = c.ac.createBufferSource(), f = c.ac.createBiquadFilter(), f2 = c.ac.createBiquadFilter(); rain = c.ac.createGain(); rain.gain.value = 0; s.buffer = c.noise; s.loop = true; f.type = 'highpass'; f.frequency.value = 1800; f2.type = 'lowpass'; f2.frequency.value = 7000; s.connect(f); f.connect(f2); f2.connect(rain); rain.connect(c.out); s.start(); }
    if (rain) rain.gain.setTargetAtTime(want, now, 0.8);
    if (!out && id === 'drip' && now > dripT) { dripT = now + 0.8 + R() * 2.6; play('drip'); } }
})(typeof window !== 'undefined' ? window : globalThis);
