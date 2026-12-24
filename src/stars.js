/* CRIMES OF YORE: v0.48. THE HEAVENS.

   THE WORLD'S SKY. One sun, Hyperion, and round it (as the lodges reckon it) the wanderers: Eos, Kypris, the world itself with
   its two moons Phoebe and Hecate, then Enyo, Themis, Kronos, and Erebos whom nobody has seen. Far out, a second and lesser sun,
   Nemesis, circles ours once in 360 years. Two of the fixed stars are near and heavy enough to matter: Sothis and Alghul.
   Each turns at its own pace, so each has its own horizon: Alghul's nine days, Phoebe's month, Hecate's season, the Sun's year,
   Enyo's two years, Themis's twelve, Kronos's thirty, Erebos's eighty-four, and the Ages of Nemesis.

   THE CALENDAR. A year is 365 days: twelve months of thirty, each the season of one house of the Girdle (the road the Sun walks),
   and five Hollow Days at the year's end when the Sun crosses the Breach, where no house stands. Years are counted "of the Count".

   A LIFE. Everyone is born under some sky. A character's chart is where each body stood at the hour of birth: it gives a small
   permanent leaning, and it is what the moving sky is measured against for the rest of the life.

   THE DAY. The sky of the day (the season, the two moons, and whatever is passing: an eclipse, a gathering of wanderers, Enyo at
   her nearest) leans on everyone a little, and on some more than others. Most of it is small. A few things a year are not.

   This file is the reckoning and the effects. The page, the ephemeris and what is said aloud are in starpage.js.
   Nothing here touches the dice: every roll is taken from the run's seed by hashing, so a save resumes to the same sky. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, fl = Math.floor, PI2 = Math.PI * 2;
  function frac(x) { return x - Math.floor(x); }
  function sep(a, b) { return Math.abs(((a - b) % 360 + 540) % 360 - 180); }   /* degrees apart, 0..180 */
  function ord(n) { var s = n % 100; return n + (s > 10 && s < 14 ? 'th' : ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'][n % 10]); }

  var S = D.STARS = {
    day: 900, year: 365, era: [612, 60], count: 'of the Count',
    months: ['Lencten', 'Blostm', 'Thrimilc', 'Litha', 'Hegmath', 'Weodmath', 'Haerfest', 'Winfyll', 'Blotmath', 'Aergeol', 'Geol', 'Solmath'],
    seasons: ['spring', 'summer', 'autumn', 'winter'], warmth: [0, 3, 0, -4],
    tempers: { iron: { n: 'Iron', of: 'the arm' }, salt: { n: 'Salt', of: 'the body' }, breath: { n: 'Breath', of: 'the wits' }, ash: { n: 'Ash', of: 'the art' } },
    signs: [
      { id: 'plough', n: 'the Plough', star: 'Al-Mihrath', temper: 'iron', ruler: 'kronos', says: 'Toil without complaint. Slow to start and slower to stop.', m: { taken: -0.03, magic: -0.03, crit: -0.01 } },
      { id: 'well', n: 'the Well', star: 'Al-Bi\u2019r', temper: 'salt', ruler: 'phoebe', says: 'What is deep keeps. Patient, private, hard to hurt for long.', m: { heal: 0.06, magic: -0.03 } },
      { id: 'thief', n: 'the Thief', star: 'Al-Sariq', temper: 'breath', ruler: 'eos', says: 'Quick hands and quick exits. Fortune likes them; so do blades.', m: { stealth: 0.05, luck: 1, taken: 0.03, resist: -0.03 } },
      { id: 'lantern', n: 'the Lantern', star: 'Al-Qindil', temper: 'ash', ruler: 'sun', says: 'Seen and seeing. The art comes easily, and nothing about them stays hidden.', m: { magic: 0.04, stealth: -0.05 } },
      { id: 'hound', n: 'the Hound', star: 'Al-Kalb', temper: 'iron', ruler: 'enyo', says: 'Loyal, loud, and hard to call off.', m: { might: 0.04, magic: -0.04 } },
      { id: 'widow', n: 'the Widow', star: 'Al-Armala', temper: 'salt', ruler: 'kypris', says: 'Has buried something and outlived it. Little frightens them. Little favours them.', m: { resist: 0.04, stealth: 0.03, luck: -1 } },
      { id: 'scribe', n: 'the Scribe', star: 'Al-Katib', temper: 'breath', ruler: 'eos', says: 'Counts, records, remembers. A cold eye and a weak arm.', m: { magic: 0.03, crit: 0.01, might: -0.03 } },
      { id: 'chalice', n: 'the Chalice', star: 'Al-Ka\u2019s', temper: 'ash', ruler: 'kypris', says: 'Generous, devout or drunk, and often all three.', m: { heal: 0.04, luck: 1, might: -0.03 } },
      { id: 'knife', n: 'the Knife', star: 'Al-Sikkin', temper: 'iron', ruler: 'enyo', says: 'Decides quickly and does not look back. Blood comes easily, their own as well.', m: { crit: 0.02, might: 0.03, heal: -0.04 } },
      { id: 'drowned', n: 'the Drowned Man', star: 'Al-Ghariq', temper: 'salt', ruler: 'hecate', says: 'Has been under and come back. Cold does not trouble them; warmth does not reach them.', m: { resist: 0.04, heal: -0.06 } },
      { id: 'gaoler', n: 'the Gaoler', star: 'Al-Sajjan', temper: 'breath', ruler: 'themis', says: 'Keeps what is given into their keeping. Watchful, immovable, heavy of foot.', m: { taken: -0.04, stealth: -0.04, luck: -1, crit: -0.01 } },
      { id: 'pyre', n: 'the Pyre', star: 'Al-Mihraqa', temper: 'ash', ruler: 'hecate', says: 'Burns to the end of things. The art is strong in them, and it costs them.', m: { magic: 0.05, taken: 0.04, resist: -0.04 } }],
    breach: { id: 'breach', n: 'the Breach', star: 'Al-Thughra', says: 'Born in no house. Nothing claims them and nothing shelters them.' },
    /* period in days; the two moons and the inner wanderers are reckoned from the Sun (see lon below) */
    bodies: [
      { id: 'sun', n: 'Hyperion', tag: 'Hy', kind: 'the Sun', per: 365, col: '#ffd070', of: 'The year, and the self. It walks the twelve houses of the Girdle, thirty days in each, and crosses the Breach in five.' },
      { id: 'phoebe', n: 'Phoebe', tag: 'Ph', kind: 'the bright moon', per: 30, col: '#d8dcec', of: 'Thirty days from dark to dark. She pulls the tides and the blood: wounds, sleep and beasts answer to her.' },
      { id: 'hecate', n: 'Hecate', tag: 'He', kind: 'the dark moon', per: 81, col: '#8a6ab8', of: 'Small and far, eighty-one days about, seen only when she crosses a light. The art is hers: strongest in her dark, weakest under her face.' },
      { id: 'eos', n: 'Eos', tag: 'Eo', kind: 'the dawn wanderer', per: 116, col: '#f0b8a0', of: 'Never far from the Sun. Thieves, messengers, luck. Three times a year she walks backward, and plans miscarry.' },
      { id: 'kypris', n: 'Kypris', tag: 'Ky', kind: 'the evening star', per: 584, col: '#a8e0c8', of: 'Desire, mercy, the closing of wounds. Kind at her brightest; absent when the Sun hides her.' },
      { id: 'enyo', n: 'Enyo', tag: 'En', kind: 'the red wanderer', per: 730, col: '#e06048', of: 'Two years about. Blows and bloodshed. Every second year she stands nearest, and every hand is heavier.' },
      { id: 'themis', n: 'Themis', tag: 'Th', kind: 'the pale wanderer', per: 4380, col: '#e8e0b0', of: 'Twelve years about. Law, judgement, fortune. She gives each year of a life its character.' },
      { id: 'kronos', n: 'Kronos', tag: 'Kr', kind: 'the ringed wanderer', per: 10950, col: '#b0a080', of: 'Thirty years about. Time, hardship, endings. He comes back to his place at your birth when you are thirty, and again at sixty.' },
      { id: 'erebos', n: 'Erebos', tag: 'Er', kind: 'the unseen wanderer', per: 30660, col: '#6878a8', of: 'Eighty-four years about; known to the lodges by reckoning, not by eye. The deep dark and the deep art. He opposes a life once, at forty-two.' }],
    suns: [
      { id: 'nemesis', n: 'Nemesis', kind: 'the Lesser Sun', per: 131400, of: 'A dull red ember that circles ours once in 360 years, with dead worlds of its own. Its houses are the Ages, thirty years each; its nearness shakes loose the bearded stars.' },
      { id: 'sothis', n: 'Sothis', kind: 'the Hound\u2019s Eye', of: 'The brightest fixed star: two suns, one white, one small and heavy that drags it. When it rises with Hyperion, late in Hegmath, the Hound\u2019s days begin.' },
      { id: 'alghul', n: 'Alghul', kind: 'the winking star', of: 'Two suns that pass before each other. Every ninth day its light fails for six hours, and the dead are bolder.' }],
    cap: { pct: 0.15, luck: 3, crit: 0.04, resist: 0.08, stealth: 0.1 },
    natal: { sun: 0.6, moon: 0.3, rising: 0.25 }
  };
  var BY = {}; S.bodies.forEach(function (b, i) { b.i = i; BY[b.id] = b; }); S.body = BY;

  // ------------------------------------------------------------------ the calendar
  S.date = function (T) { var N = fl(T), year = fl(N / 365), doy = N - year * 365, hollow = doy >= 360; return { N: N, year: year, doy: doy, month: hollow ? -1 : fl(doy / 30), day: hollow ? doy - 359 : doy % 30 + 1, hollow: hollow, season: hollow ? 3 : fl(doy / 90), hour: frac(T) * 24 }; };
  S.dateStr = function (T, noYear) { var d = S.date(T); return (d.hollow ? 'the ' + ord(d.day) + ' Hollow Day' : 'the ' + ord(d.day) + ' of ' + S.months[d.month]) + (noYear ? '' : ', ' + d.year); };
  S.watch = function (hour) { var h = fl(hour); return (h >= 6 && h < 18 ? ['first', 'second', 'third', 'fourth'][fl((h - 6) / 3)] + ' watch of the day' : ['first', 'second', 'third', 'fourth'][fl(((h + 6) % 24) / 3)] + ' watch of the night'); };
  S.signOf = function (lon) { var dd = ((lon % 360) + 360) % 360 / 360 * 365; return dd < 360 ? fl(dd / 30) : 12; };
  S.sign = function (i) { return i === 12 ? S.breach : S.signs[i]; };

  // ------------------------------------------------------------------ where everything is
  S.lon = function (id, T) { var s = 360 * frac(T / 365);
    switch (id) {
      case 'sun': return s;
      case 'phoebe': return (s + 360 * frac((T + 3) / 30)) % 360;
      case 'hecate': return (s + 360 * frac((T + 17) / 81)) % 360;
      case 'eos': return (s + 20 * Math.sin(PI2 * T / 116) + 360) % 360;
      case 'kypris': return (s + 46 * Math.sin(PI2 * (T + 40) / 584) + 360) % 360;
      case 'enyo': return 360 * frac(T / 730 + 0.31);
      case 'themis': return 360 * frac(T / 4380 + 0.07);
      case 'kronos': return 360 * frac(T / 10950 + 0.55);
      case 'erebos': return 360 * frac(T / 30660 + 0.8);
      case 'nemesis': return 360 * frac(T / 131400 + 0.2);
      case 'node': return 360 * frac(1 - frac(T / 6789));
    } return 0; };
  var OPP = { iron: 'breath', breath: 'iron', salt: 'ash', ash: 'salt' };
  function temperBoon(t, k) { return t === 'iron' ? { might: 0.03 * k } : t === 'salt' ? { heal: 0.05 * k } : t === 'breath' ? { crit: 0.01 * k, stealth: 0.03 * k } : { magic: 0.04 * k }; }

  /* everything that is passing in the sky at time T. Each: id, n (its name), say (what the ephemeris says of it), feel (what
     a body feels of a major one without being told), m (what it does to anyone), foe (what it does to the blows of some creatures) */
  S.sky = function (T) { var d = S.date(T), N = d.N, sun = S.lon('sun', T), L = {}, ev = [], i;
    S.bodies.forEach(function (b) { L[b.id] = S.lon(b.id, T); }); L.nemesis = S.lon('nemesis', T); L.node = S.lon('node', T);
    var pP = frac((T + 3) / 30), pH = frac((T + 17) / 81), nodeD = Math.min(sep(sun, L.node), sep(sun, L.node + 180)), newDay = (N + 3) % 30 === 0, fullDay = (N + 3) % 30 === 15,
      season = d.hollow ? 12 : d.month, eosRetro = 0.9863 + 20 * PI2 / 116 * Math.cos(PI2 * T / 116) < 0, kEl = 46 * Math.sin(PI2 * (T + 40) / 584);
    function E(o) { ev.push(o); }
    if (d.hollow) E({ id: 'hollow', major: 1, n: 'The Hollow Days', say: 'Hyperion is in the Breach, where no house stands. Nothing is as it should be until he is across.', feel: 'The air is wrong. It has the feel of a room somebody has just left.', m: { magic: 0.10, luck: -2, resist: -0.05 } });
    if (newDay && nodeD < 15) E({ id: 'sunout', major: 1, n: 'The Sun put out', say: 'Phoebe passes before Hyperion today. For an hour at noon there is no Sun.', feel: 'Far above, something passes over the Sun. You feel it in your teeth.', m: { magic: 0.12, luck: -2, taken: 0.05 } });
    else if (pP < 0.05 || pP > 0.95) E({ id: 'pdark', n: 'Phoebe is dark', say: 'No moon. The tide runs high. What hides, hides well; what is hurt mends slowly.', m: { stealth: 0.05, heal: -0.04 }, foe: [[/undead|ghost|spirit/, 1.05]] });
    if (fullDay && nodeD < 11) E({ id: 'redmoon', major: 1, n: 'Phoebe reddened', say: 'The world\u2019s shadow falls across Phoebe tonight and she turns the colour of old blood. Beasts go mad under her.', feel: 'Every animal in the place is awake. So, suddenly, are you.', m: { might: 0.06, heal: -0.08, luck: -1 }, foe: [[/beast/, 1.15]] });
    else if (Math.abs(pP - 0.5) < 0.05) E({ id: 'pfull', n: 'Phoebe is full', say: 'Full moon. The tide runs high, wounds close well, and nothing is hidden. Beasts are bold.', m: { heal: 0.04, stealth: -0.05 }, foe: [[/beast/, 1.08]] });
    if (fullDay && Math.abs(pH - 0.5) < 0.03) E({ id: 'veil', major: 1, n: 'The Veiling', say: 'Hecate crosses the full face of Phoebe: a black bead on a white coin. The art has not been this strong in years.', feel: 'Your hands will not keep still. Something in you wants to be let out.', m: { magic: 0.15, luck: 1 } });
    else if (pH < 0.12) E({ id: 'hdark', n: 'Hecate\u2019s Dark', say: 'The dark moon is hidden. The art runs strong, for everyone, and wards run thin.', m: { magic: 0.08, resist: -0.04 }, foe: [[/undead|ghost|spirit/, 1.06]] });
    else if (Math.abs(pH - 0.5) < 0.06) E({ id: 'hface', n: 'Hecate\u2019s Face', say: 'The dark moon is turned full toward the world, though no eye sees it. The art falters under her gaze; wards hold.', m: { magic: -0.06, resist: 0.04 } });
    if (eosRetro) E({ id: 'eosback', n: 'Eos walks backward', say: 'The dawn wanderer is retreating along her road. Plans miscarry and words go astray until she turns.', m: { luck: -1, magic: -0.03 } });
    if (Math.abs(kEl) >= 44) E({ id: 'kbright', n: 'Kypris at her brightest', say: 'The evening star stands high and clear. Wounds close easily.', m: { heal: 0.06 } });
    else if (Math.abs(kEl) <= 10) E({ id: 'klost', n: 'Kypris lost in the Sun', say: 'The evening star cannot be found. Mercy is short.', m: { heal: -0.06 } });
    if (sep(L.enyo, sun + 180) < 12) E({ id: 'enyo', n: 'Enyo at her nearest', say: 'The red wanderer burns opposite the Sun, as near as she comes. Every blow lands harder, yours and theirs.', m: { might: 0.06, taken: 0.06 } });
    if (sep(L.themis, L.kronos) < 6) E({ id: 'great', major: 1, n: 'The Great Conjunction', say: 'Themis and Kronos stand together, as they do once in twenty years. Judgement falls due. Those who serve the Crown strike with a will; fortune turns over.', feel: 'The gaolers are different. Something has been decided somewhere.', m: { luck: 1 }, foe: [[/guard|soldier|legion|crown|royal/, 1.08]] });
    var W5 = ['eos', 'kypris', 'enyo', 'themis', 'kronos'], best = 0, at = 0; W5.forEach(function (a) { var c = 0; W5.forEach(function (b) { var dl = ((L[b] - L[a]) % 360 + 360) % 360; if (dl <= 30) c++; }); if (c > best) { best = c; at = L[a] + 15; } });
    if (best >= 4) { var gs = S.signOf(at), gt = gs < 12 ? S.signs[gs].temper : 'ash', gm = gt === 'iron' ? { might: 0.10, luck: -1 } : gt === 'salt' ? { heal: 0.15, magic: -0.06 } : gt === 'breath' ? { luck: 2, might: -0.05 } : { magic: 0.12, heal: -0.08 };
      E({ id: 'gather', major: 1, n: 'A Gathering of Wanderers', say: (best === 5 ? 'All five' : 'Four') + ' of the wanderers stand together in ' + S.sign(gs).n + '. What that house governs is doubled, and its opposite is starved.', feel: 'Something is pulling all one way. You lean with it without meaning to.', m: gm }); }
    if (frac((T + 2) / 9) * 9 < 0.25) E({ id: 'wink', n: 'Alghul winks', say: 'The winking star has gone out. For six hours the dead are bolder and wards are thin.', m: { resist: -0.05 }, foe: [[/undead|ghost|spirit/, 1.12]] });
    if (d.doy >= 130 && d.doy < 150) E({ id: 'sothis', n: 'Sothis rises with the Sun', say: 'The Hound\u2019s days. Heat, short tempers, sour wounds. Beasts are fierce.', m: { might: 0.03, heal: -0.03 }, foe: [[/beast/, 1.08]] });
    if (d.doy === 0 || d.doy === 180) E({ id: 'even', n: 'The Even Day', say: 'Day and night are equal. For one day no star favours or hinders anyone by their birth.', still: 1, m: {} });
    if (d.doy === 90) E({ id: 'longday', n: 'The Long Day', say: 'The Sun stands highest. Wounds close; the art is thin in so much light.', m: { heal: 0.08, magic: -0.04 } });
    if (d.doy === 270) E({ id: 'longnight', n: 'The Long Night', say: 'The Sun stands lowest. The art is strong, and it is a good night to go unseen. Nothing heals well.', m: { magic: 0.08, stealth: 0.04, heal: -0.04 } });
    if (d.doy >= 161 && d.doy <= 163) E({ id: 'tears', n: 'The Widow\u2019s Tears', say: 'Stars are falling out of the Widow. Those who see one are lucky; those who do not are luckier than they were.', m: { luck: 1 } });
    if (d.doy >= 349 && d.doy <= 351) E({ id: 'sparks', n: 'Sparks from the Pyre', say: 'Stars are falling out of the Pyre. The art catches easily.', m: { magic: 0.05 } });
    var cy = COY.hash2(d.year, 77, 4801), c0 = fl(COY.hash2(d.year, 78, 4801) * 300); if (cy < 0.17 && d.doy >= c0 && d.doy < c0 + 40) E({ id: 'comet', major: 1, n: 'A bearded star', say: 'A bearded star hangs in ' + S.sign(S.signOf(sun + 60)).n + ', shaken loose by Nemesis. An ill sign for fortune; the art feeds on it.', feel: 'People are frightened of something in the sky. You can hear it in how they talk.', m: { luck: -1, magic: 0.08 } });
    var age = S.signOf(L.nemesis);
    return { T: T, date: d, lon: L, season: season, phoebe: pP, hecate: pH, kEl: kEl, eosRetro: eosRetro, events: ev, age: age, still: ev.some(function (e) { return e.still; }), tide: (Math.abs(pP - 0.5) < 0.07 || pP < 0.07 || pP > 0.93) ? 1 : (Math.abs(pP - 0.25) < 0.07 || Math.abs(pP - 0.75) < 0.07) ? -1 : 0,
      sunout: ev.some(function (e) { return e.id === 'sunout'; }) }; };
  S.moonWord = function (p) { return p < 0.05 || p > 0.95 ? 'dark' : Math.abs(p - 0.5) < 0.05 ? 'full' : p < 0.25 ? 'a waxing sliver' : p < 0.5 ? 'waxing, past half' : p < 0.75 ? 'waning, past half' : 'a waning sliver'; };

  // ------------------------------------------------------------------ a birth
  /* the chart of a birth at time T: where each body stood, the three signs that matter most, and any mark the sky put on the hour */
  S.chart = function (T) { var sk = S.sky(T), L = sk.lon, sg = {}, hour = frac(T) * 24, marks = [], k; for (k in L) sg[k] = S.signOf(L[k]);
    var sun = sg.sun, rising = sun === 12 ? 12 : (sun + fl(((hour - 6 + 24) % 24) / 2)) % 12, has = function (id) { return sk.events.some(function (e) { return e.id === id; }); };
    if (sun === 12) marks.push({ id: 'hollow', n: 'Hollow-born', say: 'Born while the Sun was in the Breach. The art comes unasked, and luck does not come at all.', m: { magic: 0.06, luck: -1 } });
    if (has('sunout')) marks.push({ id: 'sunout', n: 'Born with the Sun put out', say: 'The midwives did not want to touch you. The art knows you; fortune looks away.', m: { magic: 0.05, luck: -1 } });
    if (has('redmoon')) marks.push({ id: 'redmoon', n: 'Born under the red moon', say: 'A strong arm, and blood that is slow to stop.', m: { might: 0.03, heal: -0.03 } });
    else if (has('pfull')) marks.push({ id: 'pfull', n: 'Born at the full of Phoebe', say: 'You mend well.', m: { heal: 0.03 } });
    if (has('veil') || has('hdark')) marks.push({ id: 'hdark', n: 'Born in Hecate\u2019s Dark', say: 'The art is nearer to you than to most, and so is whatever it is nearer to.', m: { magic: 0.04, resist: -0.03 } });
    if (has('comet')) marks.push({ id: 'comet', n: 'Born under a bearded star', say: 'Marked. People remember it of you. Your blows find the place.', m: { crit: 0.02, luck: -1 } });
    return { T: T, date: sk.date, hour: hour, lon: L, sg: sg, sun: sun, moon: sg.phoebe, rising: rising, marks: marks }; };
  function add(to, m, k, why, list) { if (!m) return; var any = false, o = {}, c; for (c in m) if (c !== 'foe' && m[c]) { var v = m[c] * (k === undefined ? 1 : k); to[c] = (to[c] || 0) + v; o[c] = v; any = true; } if (any && list) list.push({ n: why, m: o }); }
  /* what the chart alone does, for life */
  S.nature = function (ch) { var m = {}, list = [], N = S.natal; if (ch.sun < 12) add(m, S.signs[ch.sun].m, N.sun, 'Sun in ' + S.signs[ch.sun].n, list); if (ch.moon < 12) add(m, S.signs[ch.moon].m, N.moon, 'Phoebe in ' + S.signs[ch.moon].n, list); if (ch.rising < 12) add(m, S.signs[ch.rising].m, N.rising, S.signs[ch.rising].n + ' rising', list);
    ch.marks.forEach(function (q) { add(m, q.m, 1, q.n, list); }); return { m: m, list: list }; };
  /* what today's sky does to this chart in particular */
  S.transits = function (ch, sk) { var out = [], P = function (n, say, m, major) { out.push({ n: n, say: say, m: m, major: major }); }; if (sk.still) return out;
    var ss = sk.season, ns = ch.sun, sg = {}, k; for (k in sk.lon) sg[k] = S.signOf(sk.lon[k]);
    if (ss < 12 && ns < 12) { var dk = (ss - ns + 12) % 12, tp = S.signs[ns].temper;
      if (dk === 0) P('Your own season', 'The Sun is back where it stood when you were born.', { luck: 1, magic: 0.04, might: 0.03 });
      else if (dk === 6) P('The Sun against your birth', 'The Sun stands in the house opposite your own. The year leans on you.', { luck: -1, taken: 0.03 });
      else if (dk === 4 || dk === 8) P('A kindred season', 'The Sun is in a house of your own temper, ' + S.tempers[tp].n + '.', temperBoon(tp, 1));
      else if (dk === 3 || dk === 9) P('A cross season', 'The Sun stands square to your birth. What you are best at comes hard.', temperBoon(tp, -1)); }
    if (ch.rising < 12 && ss === ch.rising && ss !== ns) P('The season of your rising sign', 'The house that was climbing at your birth has the Sun in it.', { stealth: 0.04, crit: 0.01 });
    if (ch.moon < 12 && sg.phoebe < 12) { var dm = (sg.phoebe - ch.moon + 12) % 12; if (dm === 0) P('Phoebe in your moon\u2019s house', 'For two days and a half she is where she was at your birth.', { heal: 0.05, resist: 0.03 }); else if (dm === 6) P('Phoebe against your moon', 'For two days and a half she stands opposite her place at your birth.', { heal: -0.05 }); }
    if (ch.sg.themis < 12 && sg.themis < 12) { var dt = (sg.themis - ch.sg.themis + 12) % 12; if (dt === 0) P('Themis come round', 'Themis is back in the house she held at your birth, as she is every twelfth year. A year of fortune.', { luck: 1 }); else if (dt === 6) P('Themis opposite', 'Themis stands across from her place at your birth. A year against the grain.', { luck: -1 }); }
    if (ch.sg.kronos < 12 && sg.kronos < 12) { var dkr = (sg.kronos - ch.sg.kronos + 12) % 12; if (dkr === 0 && sk.T - ch.T > 3000) P('The return of Kronos', 'Kronos has come back to where he stood when you were born. These are the reckoning years: everything is heavier, and so are you.', { taken: 0.04, might: 0.04 }, 1); else if (dkr === 6) P('Kronos opposite', 'Kronos stands across from his place at your birth. Old debts are called.', { taken: 0.03 }); }
    if (ch.sg.erebos < 12 && sg.erebos < 12) { var de = (sg.erebos - ch.sg.erebos + 12) % 12; if (de === 6) P('Erebos against your birth', 'The unseen wanderer stands opposite his place at your birth, as he does once in a life. The deep art opens; so do you.', { magic: 0.08, resist: -0.05 }, 1); else if (de === 3 || de === 9) P('Erebos square', 'The unseen wanderer stands square to your birth. The art stirs, and wards thin.', { magic: 0.04, resist: -0.03 }); }
    return out; };
  /* everything together for one person on one day: the sums, capped, and the list of what made them */
  S.reckon = function (ch, sk) { var m = {}, list = [], foe = [], C = S.cap, c;
    if (ch) { var nat = S.nature(ch); nat.list.forEach(function (q) { add(m, q.m, 1, q.n, null); list.push({ n: q.n, m: q.m, kind: 'birth' }); }); }
    if (sk.season < 12) { add(m, S.signs[sk.season].m, 1); list.push({ n: 'The season of ' + S.signs[sk.season].n, m: S.signs[sk.season].m, kind: 'season' }); }
    if (sk.age < 12) { var at = S.signs[sk.age].temper, am = temperBoon(at, 0.5), ao = temperBoon(OPP[at], -0.5), ak; for (ak in ao) am[ak] = (am[ak] || 0) + ao[ak]; add(m, am, 1); list.push({ n: 'The Age of ' + S.signs[sk.age].n, m: am, kind: 'age' }); }   /* an Age favours its own temper a little and starves the one across from it */
    sk.events.forEach(function (e) { add(m, e.m, 1); list.push({ n: e.n, m: e.m, kind: 'sky', major: e.major, say: e.say }); if (e.foe) e.foe.forEach(function (f) { foe.push(f); }); });
    if (ch) S.transits(ch, sk).forEach(function (t) { add(m, t.m, 1); list.push({ n: t.n, m: t.m, kind: 'you', major: t.major, say: t.say }); });
    var out = { luck: Math.max(-C.luck, Math.min(C.luck, Math.round(m.luck || 0))), crit: Math.max(-C.crit, Math.min(C.crit, m.crit || 0)), resist: Math.max(-C.resist, Math.min(C.resist, m.resist || 0)), stealth: Math.max(-C.stealth, Math.min(C.stealth, m.stealth || 0)) };
    ['magic', 'might', 'taken', 'heal'].forEach(function (k2) { out[k2] = Math.max(-C.pct, Math.min(C.pct, m[k2] || 0)); });
    for (c in out) out[c] = Math.round(out[c] * 1000) / 1000;
    out.score = out.luck * 0.03 + out.magic * 0.5 + out.might * 0.5 - out.taken + out.heal * 0.5 + out.crit * 2 + out.resist * 0.5 + out.stealth * 0.3;
    return { m: out, list: list, foe: foe }; };

  // ------------------------------------------------------------------ this run
  /* the run's calendar: the day it began (taken from the seed), and the hero's hour of birth (from the seed and their age) */
  g.cal = function () { var run = g.run, p = g.p; if (!run || !p) return null; if (run.cal) return run.cal; var h = COY.hashStr(String(run.seed) + '|stars'), year = S.era[0] + fl(COY.hash2(h, 1, 9) * S.era[1]), doy = fl(COY.hash2(h, 2, 9) * 365), t0 = year * 365 + doy + (run.clim ? run.clim.time : 0.4),
      age = Math.max(16, (p.neg && p.neg.age) || 18 + fl(COY.hash2(h, 3, 9) * 30)), bdoy = fl(COY.hash2(h, 4, 9) * 365), bh = COY.hash2(h, 5, 9), by = year - age - (bdoy > doy ? 1 : 0);
    run.cal = { t0: t0, time0: run.time || 0, birth: by * 365 + bdoy + bh, age: age, said: 0 }; return run.cal; };
  g.calNow = function () { var c = g.cal(); return c ? c.t0 + (g.run.time - c.time0) / S.day : 0; };
  var memo = { key: null, v: null };
  /* what the heavens are doing to the hero now. Reckoned afresh eight times a day; between, it is remembered */
  g.stars = function () { var c = g.cal(); if (!c) return null; var T = g.calNow(), key = g.run.seed + '|' + fl(T * 8) + '|' + c.birth; if (memo.key === key) return memo.v; var ch = S.chart(c.birth), sk = S.sky(fl(T * 8) / 8 + 0.0625), r = S.reckon(ch, sk); memo.key = key; memo.v = { T: T, chart: ch, sky: sk, m: r.m, list: r.list, foe: r.foe }; return memo.v; };
  S.NONE = { luck: 0, magic: 0, might: 0, taken: 0, heal: 0, crit: 0, resist: 0, stealth: 0, score: 0 };
  function mods() { if (g.noStars || !g.run || g.run.over && !g.p) return null; var s = g.stars(); return s ? s.m : null; }
  g.starMods = function () { return mods() || S.NONE; };

  // ------------------------------------------------------------------ what it does
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d, m = d && mods(); if (!d) return r; d.stars = m || null; if (!m) return r;
    if (m.luck && d.a) d.a.lck = Math.max(0, (d.a.lck || 0) + m.luck); if (m.magic && d.spell) d.spell *= 1 + m.magic; if (m.crit) d.crit = Math.max(0, Math.min(0.8, d.crit + m.crit + m.luck * 0.004)); else if (m.luck) d.crit = Math.max(0, Math.min(0.8, d.crit + m.luck * 0.004));
    if (m.resist) d.resist = Math.max(0, Math.min(0.8, d.resist + m.resist)); if (m.stealth) d.stealth = Math.max(-0.3, Math.min(0.8, d.stealth + m.stealth)); return r; };
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var m = mods(); if (m && m.might && e && !e.dead && !e.isHero && !(o && (o.ally || o.dot)) && dmg > 0) arguments[1] = dmg * (1 + m.might); return hit0.apply(g, arguments); };
  var hurt0 = g.hurt; g.hurt = function (dmg, src, dt) { var m = mods(); if (m && dmg > 0 && dt !== 'self') { var k = 1 + m.taken, tg = src && typeof src === 'object' && src.def && src.def.tags; if (tg) { var f = g.stars().foe, i; for (i = 0; i < f.length; i++) if (f[i][0].test(tg)) { k *= f[i][1]; break; } } if (k !== 1) arguments[0] = dmg * k; } return hurt0.apply(g, arguments); };
  var heal0 = g.heal; g.heal = function (n, quiet) { var m = mods(); if (m && m.heal && n > 0) arguments[0] = n * (1 + m.heal); return heal0.apply(g, arguments); };
  /* the earth itself: the season warms and cools the open country, Phoebe lights the night or does not, an eclipse puts the day out, and the tide follows her */
  var tp0 = g.temp; g.temp = function (raw) { var t = tp0.apply(g, arguments); if (g.noStars || !g.area || !g.area.def.out || !g.run || !g.run.cal) return t; return t + S.warmth[S.date(g.calNow()).season]; };
  var dk0 = g.darkness; g.darkness = function () { var d = dk0.apply(g, arguments); if (g.noStars || !g.area || !g.area.def.out || !g.run || !g.run.cal) return d; var s = g.stars(); if (!s) return d; if (s.sky.sunout && Math.abs(frac(g.calNow()) - 0.5) < 0.06) return Math.max(d, 0.62);   /* the hour itself, to the minute; the rest of the sky is only reckoned eight times a day */ var nt = g.night ? g.night() : 0; if (nt > 0.3) { var lit = (1 - Math.cos(PI2 * s.sky.phoebe)) / 2; d = Math.min(0.95, d * (1.08 - 0.3 * lit)); } return d; };
  g.tide = function () { if (g.noStars || !g.run || !g.run.cal) return 0; var s = g.stars(); return s ? s.sky.tide : 0; };
})(typeof window !== 'undefined' ? window : globalThis);
