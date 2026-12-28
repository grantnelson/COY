/* CRIMES OF YORE — voice.js: things that make the dark feel inhabited.
   A.cry(id): every creature has its own synthesised cry, built from its name's hash, played when it first notices you.
   A.ambient(style): drips, chains, far moans, creaks. A.speak(): the condemned speaks when you click them -
   the words come from their sentence and their state, the voice from their age, gender and afflictions. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, A = COY.audio;
  function env(c, g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function osc(c, type, f, t, dur) { var o = c.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + 0.1); return o; }
  function noise(c, t, dur) { var s = c.ac.createBufferSource(); s.buffer = c.noise; s.loop = true; s.start(t, Math.random()); s.stop(t + dur + 0.1); return s; }
  function filt(c, type, f, q) { var b = c.ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 1; return b; }
  function pan(c, x) { if (!c.ac.createStereoPanner) return null; var p = c.ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, x || 0)); return p; }
  function chain(c, nodes, px) { var p = pan(c, px); for (var i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); var last = nodes[nodes.length - 1]; if (p) { last.connect(p); p.connect(c.out); } else last.connect(c.out); }

  // the recipe for a creature's cry: family from its body, the particulars from its name
  A.cryDef = function (id) {
    var d = D.FOES[id], h = COY.RNG(COY.hashStr('cry:' + id)), t = d.tags, fam = /construct/.test(t) ? 'machine' : /undead|phantom/.test(t) ? 'moan' : /ooze|plant/.test(t) || d.rig === 'blob' ? 'gurgle' : d.rig === 'fly' || id === 'spider' || id === 'rat' || id === 'petrat' ? 'chitter' : d.rig === 'worm' ? 'hiss' : /demon/.test(t) ? 'demon' : d.rig === 'quad' ? 'growl' : /goblin/.test(t) ? 'jabber' : /giant/.test(t) ? 'roar' : 'bark';
    var big = d.big || d.boss ? 0.6 : 1;
    return { fam: fam, f: ({ machine: 180, moan: 150, gurgle: 90, chitter: 1500, hiss: 2600, demon: 62, growl: 85, jabber: 330, roar: 70, bark: 135 })[fam] * h.range(0.7, 1.4) * big, dur: ({ machine: 0.5, moan: 1.4, gurgle: 0.7, chitter: 0.45, hiss: 0.8, demon: 1.3, growl: 0.8, jabber: 0.5, roar: 1.3, bark: 0.4 })[fam] * h.range(0.8, 1.3) / big, vib: h.range(4, 28), bend: h.range(0.5, 1.6), form: h.range(500, 1900), n: h.int(1, 4), q: h.range(2, 12), boss: !!d.boss };
  };
  A.cry = function (id, px, vol) {
    var c = A._ctx(), cd = A.cryDef(id); if (!c) return cd; var t = c.ac.currentTime + 0.01, g = c.ac.createGain(), v = (vol || 1) * (cd.boss ? 0.5 : 0.3), o, o2, f, l, lg, i, k;
    switch (cd.fam) {
      case 'growl': case 'roar': case 'demon': case 'bark':
        o = osc(c, 'sawtooth', cd.f, t, cd.dur); o.frequency.exponentialRampToValueAtTime(cd.f * cd.bend, t + cd.dur * 0.4); o.frequency.exponentialRampToValueAtTime(cd.f * 0.7, t + cd.dur);
        l = osc(c, 'sine', cd.vib, t, cd.dur); lg = c.ac.createGain(); lg.gain.value = cd.f * 0.25; l.connect(lg); lg.connect(o.frequency);
        f = filt(c, 'bandpass', cd.form * (cd.fam === 'bark' ? 1 : 0.5), cd.q * 0.4); f.frequency.exponentialRampToValueAtTime(cd.form * 0.3, t + cd.dur); env(c, g, t, 0.04, cd.dur, v * 2.4); chain(c, [o, f, g], px);
        if (cd.fam === 'demon') { o2 = osc(c, 'square', cd.f * 1.51, t, cd.dur); k = c.ac.createGain(); env(c, k, t, 0.1, cd.dur, v * 0.5); chain(c, [o2, filt(c, 'lowpass', 600), k], px); }
        k = noise(c, t, cd.dur); o2 = c.ac.createGain(); env(c, o2, t, 0.03, cd.dur * 0.7, v * 0.6); chain(c, [k, filt(c, 'bandpass', cd.form * 0.6, 1.5), o2], px); break;
      case 'moan':
        for (i = 0; i < 2; i++) { o = osc(c, i ? 'triangle' : 'sine', cd.f * (i ? 1.5 : 1), t, cd.dur); o.frequency.linearRampToValueAtTime(cd.f * (i ? 1.5 : 1) * (2 - cd.bend) , t + cd.dur * 0.5); o.frequency.linearRampToValueAtTime(cd.f * 0.8, t + cd.dur); l = osc(c, 'sine', cd.vib * 0.25, t, cd.dur); lg = c.ac.createGain(); lg.gain.value = cd.f * 0.04; l.connect(lg); lg.connect(o.frequency); k = c.ac.createGain(); env(c, k, t, cd.dur * 0.4, cd.dur * 0.6, v * (i ? 0.5 : 1.2)); chain(c, [o, filt(c, 'bandpass', cd.form, 3), k], px); }
        k = noise(c, t, cd.dur); env(c, g, t, cd.dur * 0.5, cd.dur * 0.5, v * 0.5); chain(c, [k, filt(c, 'bandpass', cd.form * 1.4, 9), g], px); break;
      case 'machine':
        for (i = 0; i < cd.n + 1; i++) { o = osc(c, 'square', cd.f * (1 + (i % 2) * cd.bend), t + i * 0.11, 0.09); k = c.ac.createGain(); env(c, k, t + i * 0.11, 0.005, 0.08, v * 0.7); chain(c, [o, filt(c, 'bandpass', cd.form * 1.5, cd.q), k], px); }
        o2 = osc(c, 'sine', cd.f * 7.1, t, 0.3); env(c, g, t, 0.002, 0.3, v * 0.5); chain(c, [o2, g], px); break;
      case 'gurgle':
        for (i = 0; i < cd.n + 3; i++) { o = osc(c, 'sine', cd.f * (1 + i * 0.3), t + i * 0.09, 0.12); o.frequency.exponentialRampToValueAtTime(cd.f * (2.2 + i * 0.4) * cd.bend, t + i * 0.09 + 0.1); k = c.ac.createGain(); env(c, k, t + i * 0.09, 0.01, 0.1, v * 1.6); chain(c, [o, k], px); } break;
      case 'chitter':
        k = noise(c, t, cd.dur); f = filt(c, 'bandpass', cd.f, cd.q); l = osc(c, 'square', cd.vib * 1.6, t, cd.dur); lg = c.ac.createGain(); lg.gain.value = v * 1.5; l.connect(lg); g.gain.value = 0; lg.connect(g.gain); chain(c, [k, f, g], px);
        o = osc(c, 'sine', cd.f * 1.8, t, cd.dur * 0.5); o.frequency.exponentialRampToValueAtTime(cd.f * 2.6 * cd.bend, t + cd.dur * 0.4); o2 = c.ac.createGain(); env(c, o2, t, 0.01, cd.dur * 0.45, v * 0.5); chain(c, [o, o2], px); break;
      case 'hiss':
        k = noise(c, t, cd.dur); f = filt(c, 'highpass', cd.f, 1); f.frequency.exponentialRampToValueAtTime(cd.f * 0.5, t + cd.dur); env(c, g, t, 0.08, cd.dur, v * 1.2); chain(c, [k, f, g], px); break;
      case 'jabber':
        for (i = 0; i < cd.n + 2; i++) { o = osc(c, 'sawtooth', cd.f * (1 + ((i * 7) % 3) * 0.18), t + i * 0.1, 0.09); o.frequency.exponentialRampToValueAtTime(cd.f * cd.bend, t + i * 0.1 + 0.09); k = c.ac.createGain(); env(c, k, t + i * 0.1, 0.01, 0.08, v * 1.3); chain(c, [o, filt(c, 'bandpass', cd.form * (1 + (i % 2) * 0.5), 5), k], px); } break;
    }
    return cd;
  };
  // eerie one-shots
  var AMB = { jail: ['drip', 'chain', 'moan', 'creak'], wood: ['creak', 'drip', 'scurry'], tunnel: ['drip', 'rumble', 'scurry'], pit: ['chain', 'moan', 'rumble'], lab: ['hum', 'drip', 'beep'], keep: ['creak', 'whisper', 'bell'], barracks: ['creak', 'chain', 'bell'], yard: ['wind', 'crow'], cave: ['drip', 'rumble', 'whisper', 'scurry'], canyon: ['wind', 'rumble', 'crow'], temple: ['whisper', 'bell', 'moan'], dwarf: ['chain', 'rumble'], out: ['wind', 'crow', 'whisper', 'howl'] };
  A.ambient = function (style, out) {
    var c = A._ctx(), list = AMB[style] || (out ? AMB.out : AMB.jail), k = list[Math.floor(Math.random() * list.length)]; if (!c) return k;
    var t = c.ac.currentTime + 0.02, g = c.ac.createGain(), px = Math.random() * 1.6 - 0.8, o, f, i, v = 0.12;
    switch (k) {
      case 'drip': for (i = 0; i < 1 + (Math.random() * 2 | 0); i++) { o = osc(c, 'sine', 900 + Math.random() * 900, t + i * 0.4, 0.12); o.frequency.exponentialRampToValueAtTime(2400, t + i * 0.4 + 0.05); f = c.ac.createGain(); env(c, f, t + i * 0.4, 0.004, 0.14, v); chain(c, [o, f], px); } break;
      case 'chain': for (i = 0; i < 6; i++) { o = osc(c, 'square', 1700 + Math.random() * 2600, t + i * 0.07 + Math.random() * 0.03, 0.05); f = c.ac.createGain(); env(c, f, t + i * 0.07, 0.002, 0.05, v * 0.35); chain(c, [o, filt(c, 'highpass', 1500), f], px); } break;
      case 'moan': case 'howl': o = osc(c, 'sine', k === 'howl' ? 420 : 170, t, 2.4); o.frequency.linearRampToValueAtTime(k === 'howl' ? 640 : 130, t + 1); o.frequency.linearRampToValueAtTime(k === 'howl' ? 360 : 110, t + 2.4); env(c, g, t, 1, 1.4, v * 0.5); chain(c, [o, filt(c, 'bandpass', 700, 2), g], px); break;
      case 'creak': o = osc(c, 'sawtooth', 70, t, 0.9); o.frequency.linearRampToValueAtTime(110 + Math.random() * 60, t + 0.9); env(c, g, t, 0.2, 0.7, v * 0.6); chain(c, [o, filt(c, 'bandpass', 1300, 14), g], px); break;
      case 'rumble': o = noise(c, t, 2.5); env(c, g, t, 0.8, 1.7, v * 2.2); chain(c, [o, filt(c, 'lowpass', 90), g], px); break;
      case 'whisper': o = noise(c, t, 1.4); f = filt(c, 'bandpass', 2400, 6); f.frequency.linearRampToValueAtTime(1500, t + 0.5); f.frequency.linearRampToValueAtTime(3000, t + 1.4); env(c, g, t, 0.3, 1.1, v * 0.5); chain(c, [o, f, g], px); break;
      case 'scurry': for (i = 0; i < 9; i++) { o = noise(c, t + i * 0.05, 0.02); f = c.ac.createGain(); env(c, f, t + i * 0.05, 0.002, 0.02, v * 0.6); chain(c, [o, filt(c, 'highpass', 3000), f], px + i * 0.05); } break;
      case 'bell': for (i = 0; i < 3; i++) { o = osc(c, 'sine', 196 * [1, 2.76, 5.4][i], t, 3); f = c.ac.createGain(); env(c, f, t, 0.005, 3 - i * 0.8, v * [0.5, 0.25, 0.12][i]); chain(c, [o, f], px); } break;
      case 'hum': o = osc(c, 'sawtooth', 55, t, 2); env(c, g, t, 0.6, 1.4, v * 0.4); chain(c, [o, filt(c, 'lowpass', 240), g], px); break;
      case 'beep': if (COY.data.KNELL && COY.data.KNELL.play) { COY.data.KNELL.play('relay', Math.min(1, v * 4)); break; } o = osc(c, 'square', 1320, t, 0.08); env(c, g, t, 0.003, 0.07, v * 0.2); chain(c, [o, g], px); break;   /* v0.29: an old relay's clack and hum, not a beep */
      case 'crow': for (i = 0; i < 2; i++) { o = osc(c, 'sawtooth', 520, t + i * 0.3, 0.2); o.frequency.exponentialRampToValueAtTime(380, t + i * 0.3 + 0.2); f = c.ac.createGain(); env(c, f, t + i * 0.3, 0.02, 0.18, v * 0.4); chain(c, [o, filt(c, 'bandpass', 1500, 4), f], px); } break;
      case 'wind': o = noise(c, t, 3); f = filt(c, 'bandpass', 400, 3); f.frequency.linearRampToValueAtTime(900, t + 1.5); f.frequency.linearRampToValueAtTime(350, t + 3); env(c, g, t, 1.2, 1.8, v * 1.2); chain(c, [o, f, g], px); break;
    }
    return k;
  };

  // ------------------------------------------------------------------ the condemned speaks
  var CRIME_LINES = {
    traitor: ['I served them twenty years. One night undid it.', 'They called it treason. I called it Tuesday.', 'A crown that fears its own servants deserves what comes.'],
    smuggler: ['I only moved what people wanted moved.', 'Everything has a buyer. Even the way out.', 'I have carried worse than myself through worse than this.'],
    bandit: ['I took from those who had it. That is all a tax is.', 'Your money or your life. They chose. Now I choose.', 'No wall yet built that I did not look over.'],
    sinner: ['If this is sin, the saints were bored.', 'They wrote the law about people like me. Then they wrote the dungeon.', 'I regret nothing they can name.'],
    murderer: ['I remember every face. That is the punishment.', 'One more will not weigh much.', 'They wanted a monster. Here is their monster.'],
    idiot: ['Which way did I come in?', 'I do not know what I did. They said it was bad.', 'Is it morning? It smells like morning.']
  };
  var LEAF_LINES = { spy: 'I know which guard sleeps. I know all of it.', hated: 'Orders. It was always orders.', wildling: 'Stone roofs. I was not born for stone roofs.', anarchist: 'No kings. No cells. No exceptions.', saboteur: 'Every machine has a pin you can pull.', bloodmage: 'Blood remembers. Mine remembers too much.', atheist: 'No one is watching. That is the good news.', extort: 'Everyone pays. I only collected.', liar: 'I swear on my life. Again.', briber: 'Every lock has a price. Most are cheap.', addict: 'My hands. Look at my hands. I need a draught.', dealer: 'First taste is free. It always is.', polonium: 'A pinch in the cup. They never tasted it.', plutonium: 'I glow a little. You get used to it.', soulstealer: 'I can hear the ones I took. They are not grateful.', racketeer: 'Protection is a fair trade. Ask anyone still standing.', adulterer: 'It was worth it. Mostly.', family: 'They jailed me for whom I loved. I will walk out for the same reason.', witch: 'They burn what they cannot bed or buy.', assassin: 'Quiet. Quiet is the whole craft.', beasthate: 'Filthy animals. All of them.', overlooked: 'Nobody looks at me. Good.', drunkard: 'I could walk straighter with a drink in me.', tolerance: 'It takes more every time. Everything does.' };
  // how they say it: afraid, proud, or only tired. The same convict is not always the same.
  COY.heroMood = function (g) { var p = g.p, n = p.neg, r = Math.random(), near = 0, fear = 0.18, pride = 0.2, i; for (i = 0; i < g.foes.length; i++) { var e = g.foes[i]; if (!e.dead && e.aware >= 2 && g.hostile(e) && g.dist(e, p) < 9) near++; }
    fear += (1 - p.hp / p.d.maxHp) * 0.7 + Math.min(0.3, near * 0.12) + (n.heart || 0) * 0.06 + (n.insanity || 0) * 0.05 + (n.age < 22 ? 0.1 : 0) + (p.ball ? 0.08 : 0) + (p.venom ? 0.1 : 0);
    pride += Math.min(0.35, (g.run.kills || 0) * 0.012) + (p.hp > p.d.maxHp * 0.8 ? 0.12 : 0) + (/war_criminal|assassin|racketeer|armed_robber|wildling|blood_magician|witch/.test(g.leaf.id) ? 0.2 : 0) + (p.attrs.str > 8 ? 0.08 : 0) - near * 0.04;
    fear = Math.max(0.03, fear); pride = Math.max(0.03, pride); var weary = 0.3, tot = fear + pride + weary; r *= tot; return r < fear ? 'fear' : r < fear + pride ? 'pride' : 'weary'; };
  COY.heroLine = function (g) {
    var p = g.p, n = p.neg, F = g.F, rng = Math.random, pool = [], foes = g.foes.filter(function (e) { return !e.dead && e.aware >= 2 && g.dist(e, p) < 9; }).length;
    if (p.hp < p.d.maxHp * 0.3) pool.push('I am bleeding out in the dark.', 'Not here. Not like this.', 'I can taste iron.');
    else if (foes) pool.push('They have seen me.', 'Come on, then.', foes > 2 ? 'Too many. Far too many.' : 'One of us is leaving.');
    else if (p.nut < 150) pool.push('I would kill for bread. I may have to.', 'My stomach is eating itself.');
    else if (p.cold > 0.5) pool.push('I cannot feel my hands.', 'So cold it burns.');
    else if (g.darkness() > 0.6 && !p.d.light) pool.push('I cannot see my own feet.', 'The dark here has weight.');
    if (!pool.length || rng() < 0.5) { pool = pool.concat(CRIME_LINES[g.leaf.cat.id] || []); if (LEAF_LINES[g.leaf.flag]) pool.push(LEAF_LINES[g.leaf.flag], LEAF_LINES[g.leaf.flag]); pool.push(g.depth() > 0 ? g.depth() + ' floors of stone above me.' : 'Open sky. I had forgotten the size of it.'); }
    if (n.age > 60) pool.push('These knees were old before this dungeon was dug.'); if (n.age < 20) pool.push('I am too young to die down here.');
    if (n.heart) pool.push('My heart is going like a trapped bird.'); if (n.cancer) pool.push('Something inside me is winning.'); if (n.bones) pool.push('Every step, something in me creaks.');
    var s = pool[Math.floor(rng() * pool.length)];
    if (n.insanity && rng() < n.insanity * 0.3) s = ['The walls agree with me.', 'Hush. He is listening. The one behind my eyes.', 'Ha. Ha ha. No, you would not understand.', 'We are fine. All of us in here are fine.'][Math.floor(rng() * 4)];
    if (n.moronic && rng() < n.moronic * 0.35) s = ['Me go up.', 'Bad place. Bad.', 'Uh. Door?', 'Hungry. Always hungry.'][Math.floor(rng() * 4)];
    if (n.shaky) s = s.replace(/\b([B-DF-HJ-NP-TV-Zb-df-hj-np-tv-z]{1,2})([aeiou][a-z]{2,})/g, function (m, a, b) { return rng() < n.shaky * 0.2 ? a + b.charAt(0) + '-' + a.toLowerCase() + b : m; });
    if (p.st.confuse || (g.flag('drunkard') && rng() < 0.3)) s = s.replace(/s/g, 'sh');
    return s;
  };
  A.voiceOf = function (neg) { // age and sex shape the voice; afflictions shake it
    var fem = neg.gender === 1, age = neg.age, old = age > 60, young = age < 24, pitch = (fem ? 1.12 : 0.9) * (young ? 1.07 : old ? (fem ? 0.93 : 0.9) : 1), rate = (old ? 0.84 : young ? 1.04 : 0.95) * (1 - (neg.moronic || 0) * 0.08) * (1 + (neg.insanity || 0) * 0.05);
    return { fem: fem, old: old, young: young, pitch: Math.max(0.3, Math.min(1.8, pitch)), rate: Math.max(0.5, Math.min(1.6, rate)), hz: (fem ? 205 : 112) * (young ? 1.12 : old ? 0.88 : 1), shake: (neg.shaky || 0) * 0.04 + (old ? 0.02 : 0) };
  };
  // the best human voice this machine has for a man or a woman: natural voices first, then anything of the right sex
  var FEM = /female|woman|zira|hazel|susan|samantha|victoria|karen|moira|tessa|fiona|aria|jenny|sonia|libby|michelle|\bana\b|emma|olivia|clara|natasha|sara|catherine|heather|linda|serena|kate|allison|\bava\b|joanna|salli|\bamy\b|kendra|kimberly|ivy|maisie|abbi|bella|hollie|molly|mia|luna|nova/i, MALE = /\bmale\b|\bman\b|david|mark|daniel|alex|fred|george|james|\btom\b|oliver|ryan|\bguy\b|davis|tony|eric|christopher|brian|thomas|arthur|liam|william|aaron|gordon|malcolm|roger|steffan|andrew|brandon|jacob|jason|noah|elliot|ethan|alfie|matthew|joey|justin|russell|rishi/i;
  A.pickVoice = function (fem, salt) { var ss = root.speechSynthesis; if (!ss) return null; var vs = ss.getVoices().filter(function (x) { return /^en/i.test(x.lang); }), sc = function (x) { var n = x.name, v = 0, f = FEM.test(n), m = MALE.test(n) && !f; if (fem ? f : m) v += 10; else if (fem ? m : f) v -= 10; if (/natural|neural|online|premium|enhanced/i.test(n)) v += 6; if (/google/i.test(n)) v += 2; if (/en-GB|en_GB/i.test(x.lang)) v += 2; return v; };
    vs.sort(function (a, b) { return sc(b) - sc(a); }); if (!vs.length) return null; var top = vs.filter(function (x) { return sc(x) >= sc(vs[0]) - 2; }); return top[(salt || 0) % top.length]; };
  if (root.speechSynthesis) { try { root.speechSynthesis.getVoices(); } catch (e) { /* not ready */ } }
  // what the engine should be given to read: no spelled-out stutters, no dashes read as letters
  A.spoken = function (text) { return text.replace(/\b[A-Za-z]{1,3}-(?=[a-z])/g, '').replace(/\s*[\u2014-]+\s*/g, ', ').replace(/\.\.\./g, ', ').replace(/\s+/g, ' ').replace(/[,\s]+$/, '').trim(); };
  // the sounds a body makes around its words
  function breath(c, t, d, vol, f) { var sN = c.ac.createBufferSource(), gn = c.ac.createGain(), fl = c.ac.createBiquadFilter(); sN.buffer = c.noise; sN.loop = true; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.linearRampToValueAtTime(f * 1.5, t + d); fl.Q.value = 1.2; gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + d * 0.5); gn.gain.linearRampToValueAtTime(0.0001, t + d); sN.connect(fl); fl.connect(gn); gn.connect(c.out); sN.start(t, Math.random()); sN.stop(t + d + 0.05); }
  A.utter = function (mood, v) { var c = A._ctx(); if (!c || !A._vox) return 0; var t = c.ac.currentTime + 0.02, hz = v.hz;
    if (mood === 'fear') { breath(c, t, 0.16, 0.12, 2600); breath(c, t + 0.2, 0.13, 0.1, 2900); if (Math.random() < 0.5) A._vox(t + 0.34, hz * 1.5, hz * 1.75, hz * 1.4, 0.16, 0.06, v.fem, 0.08, [500, 1700]); return 0.5; }
    if (mood === 'pride') { A._vox(t, hz * 0.8, hz * 0.84, hz * 0.7, 0.22, 0.07, v.fem, 0.01, [450, 900]); if (Math.random() < 0.4) A._vox(t + 0.26, hz * 0.9, hz * 0.8, hz * 0.66, 0.16, 0.06, v.fem, 0.01, [450, 900]); return 0.4; }
    breath(c, t, 0.5, 0.07, 1400); if (v.old && Math.random() < 0.5) { breath(c, t + 0.5, 0.09, 0.12, 700); breath(c, t + 0.66, 0.12, 0.13, 600); return 0.8; } return 0.5; };
  A.speak = function (text, neg, mood) {
    var v = A.voiceOf(neg), ss = root.speechSynthesis, s = COY.settings, g = COY.game; mood = mood || (g && g.p && COY.heroMood ? COY.heroMood(g) : 'weary'); v.mood = mood;
    if (s.voice === false || !(s.master > 0)) return v;
    var lead = 0; try { lead = A.utter(mood, v); } catch (e) { lead = 0; }
    if (ss && root.SpeechSynthesisUtterance) { try { ss.cancel(); var say = A.spoken(text), vc = A.pickVoice(v.fem, COY.hashStr((g && g.run && g.run.name) || 'x')), parts = mood === 'pride' ? [say] : say.split(/(?<=[.,;:!?])\s+/).filter(function (q) { return q; }), vol = Math.min(1, s.master * s.sfx * 1.4);
        var P = mood === 'fear' ? 1.14 : mood === 'pride' ? 0.94 : 0.99, Rt = mood === 'fear' ? 1.16 : mood === 'pride' ? 0.86 : 0.93, jit = mood === 'fear' ? 0.12 : mood === 'pride' ? 0.03 : 0.06;
        var go = function () { parts.forEach(function (q, i) { var u = new root.SpeechSynthesisUtterance(q); if (vc) u.voice = vc; u.lang = vc ? vc.lang : 'en-GB'; u.pitch = Math.max(0.1, Math.min(2, v.pitch * P * (1 + (Math.random() - 0.5) * jit * 2) * (i === parts.length - 1 && mood !== 'fear' ? 0.95 : 1))); u.rate = Math.max(0.5, Math.min(1.8, v.rate * Rt * (1 + (Math.random() - 0.5) * jit))); u.volume = vol * (mood === 'fear' ? 0.8 + Math.random() * 0.2 : 1); ss.speak(u); }); };
        if (lead > 0 && root.setTimeout) root.setTimeout(go, lead * 1000); else go(); return v; } catch (e) { /* fall through to the synth */ } }
    var c = A._ctx(); if (!c || !A._vox) return v; var t = c.ac.currentTime + 0.05 + lead, words = A.spoken(text).split(' '), i, k = mood === 'fear' ? 1.2 : mood === 'pride' ? 0.92 : 1, VW = [[750, 1200], [450, 1900], [350, 2200], [500, 900], [400, 1000]];   // no speech engine: wordless, but a throat
    for (i = 0; i < Math.min(14, words.length); i++) { var d = (0.09 + Math.min(0.16, words[i].length * 0.022)) / v.rate / (mood === 'fear' ? 1.15 : 1), f0 = v.hz * k * (1 + (Math.random() - 0.5) * (mood === 'fear' ? 0.3 : 0.14)); A._vox(t, f0, f0 * (i === words.length - 1 ? 0.9 : 1.06), f0 * (i === words.length - 1 ? 0.78 : 0.98), d, 0.1, v.fem, mood === 'fear' ? 0.06 : 0.02 + v.shake, VW[(words[i].charCodeAt(0) + i) % 5]); t += d * 1.12 + (/[.,;!?]$/.test(words[i]) ? 0.16 : 0.02); }
    return v;
  };
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) { // footsteps: soft, and different on stone, wood, earth and water
  'use strict';
  var COY = root.COY, A = COY.audio, base = A.sfx;
  A.sfx = function (n) {
    if (n !== 'step') return base(n); var c = A._ctx(); if (!c) return; var g = COY.game, F = g && g.F, gid = F ? COY.r3.GIDS[F.ground[Math.floor(g.p.y) * F.n + Math.floor(g.p.x)]] : 'flag', t = c.ac.currentTime, s = c.ac.createBufferSource(), f = c.ac.createBiquadFilter(), v = c.ac.createGain();
    /* v0.60: less brush and more foot. The noise is lower, quieter and shorter, no two alike; and under it there is the weight of the foot coming down, which is what a step on stone mostly is */
    var wet = /water|sludge|mud/.test(gid), wood = /plank/.test(gid), soft = /grass|moss|sand|snow|dirt|crop/.test(gid), jit = 0.85 + Math.random() * 0.3, len = wet ? 0.09 : 0.055;
    s.buffer = c.noise; s.start(t, Math.random()); s.stop(t + len + 0.02); f.type = wet ? 'bandpass' : 'lowpass'; f.frequency.value = (wet ? 1700 : wood ? 300 : soft ? 520 : 340) * jit; f.Q.value = wood ? 3 : 0.8;
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime((wet ? 0.06 : soft ? 0.022 : 0.03) * jit, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(v); v.connect(c.out);
    if (!wet) { var o = c.ac.createOscillator(), og = c.ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime((wood ? 150 : soft ? 70 : 95) * jit, t); o.frequency.exponentialRampToValueAtTime((wood ? 90 : 48) * jit, t + 0.07); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime((soft ? 0.03 : 0.05) * jit, t + 0.008); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.connect(og); og.connect(c.out); o.start(t); o.stop(t + 0.11); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
