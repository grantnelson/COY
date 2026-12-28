/* Crimes of Yore: crafts (v0.56). What each trade knows how to do to stay alive.

   Three kinds of thing, and every trade has its own of each:

   VIGILS      A discipline you keep. While it stands it holds back a share of your Focus (D.CRAFT.res, or its own); let it go and that
               share comes back empty and refills. You may keep as many as you can pay for, which is never many.
   CHARGES     Earned in a fight, up to three of a kind, and all of a kind lost a while after the last was earned. Grit (a blow that
               lands on you), Fervour (a kill by your hand), Omen (a kill by your spell).
   TECHNIQUES  On a key, beside the spells, paid in Focus (or in coin), each with a pause before it can be done again.
   and plain   KNACKS, which are simply true of you.

   A trade begins with two or three of its own and learns the rest at set levels (lv below). Every one is also a book, a 'treatise',
   that anyone may find and read; they are rare, and there are many of them.

   Nothing here gives life back. That is the necromancer's, and stays his.

   State, all on the hero so that it is saved with him:
     p.craft  {id: 1}        learned from a book        p.vig   {id: 1}     vigils kept
     p.chg    {kind: n}      charges                    p.chgT  {kind: t}   when the last was earned
     p.cd     {id: t}        when a technique may be done again
     p.cx     {...}          timers of what is running (brace, unyielding, stoneskin, veil, feint, riposte, ...), as times on the run's clock */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game, A = COY.audio || {};
  function now() { return g.run ? g.run.time : 0; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var K = D.CRAFT = {
    res: 0.4,                 /* the share of Focus a vigil holds back, unless it names its own */
    max: 3, fade: 12,         /* charges: how many of a kind, and seconds after the last before they are all lost */
    grit: 0.06, gritGap: 0.8, /* less harm a Grit; seconds between two Grit */
    fervour: [0.06, 0.03],    /* a Fervour: quicker, and blows missing */
    omen: [0.08, 1],          /* an Omen: more spell harm, and Focus off a spell */
    cantrip: 0.5,             /* a cantrip's strength beside the spell it is */
    hand: 2.4,                /* how near counts as 'in the hand' */
    people: /human|guard|goblin|orc|kobold|gnome|dwarf|elf|roman|cromagnon/, notPeople: /undead|beast|construct|plant|demon|phantom|ooze|spirit/,
    purse: 2,                 /* Open Purse: what anyone but a goblin costs, beside a goblin */
    bookP: 0.1               /* a treatise's weight among books (a skill book is 1) */
  };

  /* kind: 'knack' | 'charge' | 'vigil' | 'tech'.  cls: the trade it belongs to.  lv: the level at which that trade has it.  school: and only with this skill. */
  var C = D.CRAFTS = {
    // ---- melee: steel at arm's length
    shieldwork: { n: 'Shieldwork', kind: 'knack', cls: 'melee', lv: 1, turn: 0.1, d: 'With a shield on your arm, one blow in ten from the front is turned aside.' },
    grit: { n: 'Grit', kind: 'charge', cls: 'melee', lv: 1, d: 'A blow that lands on you hardens you. Up to three Grit, each six parts in a hundred less harm, lost twelve seconds after the last.' },
    brace: { n: 'Brace', kind: 'tech', cls: 'melee', lv: 2, fp: 5, cd: 9, t: 3, mul: 0.5, col: '#c8b890', d: 'For three seconds every blow on you is halved.' },
    ironvigil: { n: 'Iron Vigil', kind: 'vigil', cls: 'melee', lv: 4, ac: 4, col: '#a8b0b8', d: 'Kept: four more armour.' },
    unyielding: { n: 'Unyielding', kind: 'tech', cls: 'melee', lv: 7, fp: 3, cd: 20, col: '#e0d0b0', d: 'Spends all your Grit. For a second a Grit, no blow takes you below one life.' },
    // ---- ranged: death from across the room
    closeshot: { n: 'Close Shot', kind: 'knack', cls: 'ranged', lv: 1, r: 2, stun: 0.6, gap: 2, d: 'An arrow loosed at under two paces staggers what it hits and breaks the blow it was drawing back, though not the same one twice in two seconds.' },
    pin: { n: 'Pin', kind: 'tech', cls: 'ranged', lv: 1, fp: 4, cd: 5, t: 3, boss: 1, col: '#d8c890', d: 'Your next arrow goes through the foot. What it hits cannot move for three seconds, though it can still strike what is in its reach.' },
    giveground: { n: 'Give Ground', kind: 'tech', cls: 'ranged', lv: 3, fp: 5, cd: 7, far: 3, col: '#b8c8a0', d: 'Spring three paces back from whatever is nearest, and loose an arrow as you land.' },
    fervour: { n: 'Fervour', kind: 'charge', cls: 'ranged', lv: 3, d: 'A kill by your own hand quickens you. Up to three Fervour, each a little faster and a little harder to hit, lost twelve seconds after the last.' },
    huntersvigil: { n: 'Hunter\u2019s Vigil', kind: 'vigil', cls: 'ranged', lv: 5, miss: 0.25, off: 3, col: '#90b080', d: 'Kept: one blow in four misses you. A blow that does land ends that for three seconds.' },
    soundshafts: { n: 'Sound Shafts', kind: 'knack', cls: 'ranged', lv: 1, keep: 0.75, d: 'Your arrows are your own work. One that strikes home breaks one time in four, not one in two.' },
    // ---- elementalist: stone, tide, flame and storm
    cantrip: { n: 'Cantrip', kind: 'knack', cls: 'elem', lv: 1, side: 0.6, stun: 0, d: 'The first spell of your best element can always be cast for no Focus, at half its strength.' },   /* side: what it does besides harm lasts this share as long. stun: and a stun, this share (none: Stone Spike stuns 0.7 s and is cast every 0.84, so for no Focus one creature never struck again) */
    rimemantle: { n: 'Rime Mantle', kind: 'vigil', cls: 'elem', lv: 1, school: 'water', mul: 0.8, slow: 3, col: '#a0d8f0', d: 'Kept: blows from the hand land a fifth lighter, and whoever strikes you is slowed.' },
    cindershroud: { n: 'Cinder Shroud', kind: 'vigil', cls: 'elem', lv: 1, school: 'fire', burn: 3, col: '#f0a060', d: 'Kept: whoever strikes you in the hand burns.' },
    stormward: { n: 'Storm Ward', kind: 'vigil', cls: 'elem', lv: 1, school: 'electric', every: 6, stun: 1, col: '#f0f0a0', d: 'Kept: every six seconds the first blow at you is turned, and whoever threw it is stunned.' },
    stoneskin: { n: 'Stoneskin', kind: 'tech', cls: 'elem', lv: 1, school: 'ground', fp: 6, cd: 12, t: 6, soak: [10, 2], col: '#b0a088', d: 'For six seconds the stone takes the harm, as much as it can hold.' },
    omen: { n: 'Omen', kind: 'charge', cls: 'elem', lv: 4, d: 'A kill by your spell is an Omen. Up to three, each a little more harm in your spells and a point of Focus off their price, lost twelve seconds after the last.' },
    // ---- rogue: quiet work in dark places
    fade: { n: 'Fade', kind: 'knack', cls: 'rogue', lv: 1, t: 2, gap: 10, d: 'After a kill you are unseen for two seconds, not more than once in ten. What was watching loses you, and your next blow lands as on the unaware.' },
    slip: { n: 'Slip', kind: 'tech', cls: 'rogue', lv: 1, fp: 5, cd: 12, t: 3, col: '#8890a8', d: 'Unseen for three seconds. A blow of your own ends it.' },
    feint: { n: 'Feint', kind: 'tech', cls: 'rogue', lv: 3, fp: 3, cd: 6, t: 3, open: 4, col: '#a898b8', d: 'The next blow aimed at you misses, and whoever threw it is left open: your next blow on them is a critical.' },
    darksown: { n: 'Dark\u2019s Own', kind: 'vigil', cls: 'rogue', lv: 5, dim: [0.35, 0.15], dark: [0.7, 0.3], col: '#605878', d: 'Kept: in dim light some blows miss you, in the dark nearly one in three. Carrying a light, none.' },
    weakvenom: { n: 'Enfeebling Cut', kind: 'knack', cls: 'rogue', lv: 7, mul: 0.75, t: 8, d: 'What you have struck unseen, or poisoned, strikes a quarter lighter for a while.' },
    // ---- acuity: will made manifest upon a weapon
    wardaspect: { n: 'Warding Aspect', kind: 'knack', cls: 'acuity', lv: 1, mul: 0.8, burn: 3, stun: 1.5, gap: 4, d: 'The aspect on your weapon also guards you. Burning: who strikes you in the hand burns. Frozen and Toxic: what you have slowed or poisoned strikes you a fifth lighter. Shocking: a blow that lands on you jolts whoever threw it.' },
    riposte: { n: 'Riposte', kind: 'tech', cls: 'acuity', lv: 2, fp: 3, cd: 6, t: 3, col: '#d0c0e8', d: 'Turn the next blow from the hand and answer it at once. With an aspect lit, the answer carries it twice.' },
    willflesh: { n: 'Will before Flesh', kind: 'vigil', cls: 'acuity', lv: 5, res: 0.25, share: 1 / 3, rate: 2, col: '#b0a0e0', d: 'Kept: a third of every wound is paid in Focus while you have it, one Focus for two life.' },
    // ---- barter: everything is for sale
    scattercoin: { n: 'Scatter Coin', kind: 'tech', cls: 'barter', lv: 1, gold: 10, cd: 9, r: 5, t: 4, wake: 1, col: '#e8c860', d: 'Ten gold on the floor. Anyone near who can be bought, and can see it fall, stops to gather it until a blow reminds them what they were about, and with your gold in his fist hears an offer as if he had never marked you. Beasts and the dead do not care.' },
    openpurse: { n: 'Open Purse', kind: 'knack', cls: 'barter', lv: 1, max: 3, over: 4, not: /neutral|shop|vendor|pet|lodgekin|forgotten/, d: 'Not only goblins hear your offer. Jailers, guards and their like can be bought as well, at twice the price. No more than three bought blades will walk with you at once.' },
    retinue: { n: 'Retinue', kind: 'vigil', cls: 'barter', lv: 2, share: 1 / 3, r: 3, floor: 0.35, col: '#c8a878', d: 'Kept: while a follower stands within three paces, a third of each blow on you lands on them instead. One who is badly hurt will not step in.' },
    glamour: { n: 'Glamour', kind: 'vigil', cls: 'barter', lv: 4, t: 1.5, col: '#e0a8c8', d: 'Kept: people who see you for the first time falter before their first blow. Beasts and the dead are unmoved.' },
    // ---- fishing: patience by dark water
    castnet: { n: 'Cast Net', kind: 'tech', cls: 'fishing', lv: 1, fp: 5, cd: 10, range: 5, r: 1.6, n3: 3, t: 4, worth: [14, 3], at: 3.4, stand: 3, col: '#90a8a0', d: 'Throw the net. Up to three things standing together are held where they are for four seconds; they can still strike what is in reach.' },
    gutting: { n: 'Gutting', kind: 'knack', cls: 'fishing', lv: 1, d: 'Your blows on anything held, netted, pinned, slowed or stunned are criticals.' },
    hookline: { n: 'Hook and Line', kind: 'tech', cls: 'fishing', lv: 2, fp: 4, cd: 8, range: 6.5, hold: 2, boss: 1, near: 0.9, stun: 0.5, col: '#a0b0b8', d: 'Hook one thing up to six paces off and drag it to you. What is too big to drag is held where it stands.' },
    weathered: { n: 'Weathered', kind: 'knack', cls: 'fishing', lv: 1, ac: 2, d: 'Years of wind, salt and rope have made leather of you: two more armour.' },
    patience: { n: 'Patience', kind: 'vigil', cls: 'fishing', lv: 4, per: 0.08, cap: 0.2, stride: 0.7, keep: 0.5, wait: 1, col: '#88a0a8', d: 'Kept: each second you stand your ground in a fight you take a little less, up to a fifth. Each stride from where you set your feet loses half of it.' }
  };
  Object.keys(C).forEach(function (id) { C[id].id = id; });
  D.CRAFT_LIST = Object.keys(C).map(function (id) { return C[id]; });
  var KINDW = { knack: 'a knack', charge: 'a charge', vigil: 'a vigil', tech: 'a technique' };

  // ------------------------------------------------------------------ the books
  (function () {
    var more = ['thumbed', 'salt-stained', 'rat-gnawed', 'lead-backed', 'smoke-yellowed', 'ribbon-tied', 'cracked', 'horn-bound', 'oil-spotted', 'narrow', 'squat', 'nail-studded', 'grease-marked', 'unbound', 'rope-tied', 'scorched', 'limp', 'red-edged', 'black-edged', 'copper-clasped', 'mildewed', 'well-kept', 'torn', 'sewn-shut', 'foxed', 'candle-waxed', 'ink-blotted', 'pocket', 'heavy', 'thin', 'pigskin', 'goatskin', 'lettered', 'unlettered', 'waterlogged', 'dog-eared', 'blood-spotted', 'chained', 'buckled', 'wormed', 'gilt-edged', 'tallow-stained', 'much-mended', 'spineless', 'two-clasped', 'canvas-bound', 'sealskin', 'calfskin', 'vellum', 'hide-bound', 'thread-bare', 'stitched', 'riveted', 'warped', 'swollen', 'brittle', 'crumbling', 'faded', 'blackened', 'whitened', 'stained', 'tar-spotted', 'iron-cornered', 'brass-cornered', 'wax-sealed', 'string-tied', 'dusty', 'damp', 'singed', 'water-ringed', 'thumb-worn', 'slim', 'thick', 'broad', 'tall', 'small', 'quarto', 'folio', 'palm-sized', 'rolled', 'boarded', 'cloth-wrapped', 'leaden', 'bone-clasped'];
    if (D.LOOKS && D.LOOKS.book) more.forEach(function (w) { if (D.LOOKS.book.indexOf(w) < 0) D.LOOKS.book.push(w); });
    D.CRAFT_LIST.forEach(function (c) { var id = 'tome_' + c.id; D.ITEMS[id] = { id: id, k: id, cls: 'book', n: 'treatise on ' + c.n, craft: c.id, cost: 260, p: K.bookP, w: 3 }; });
  })();

  // ------------------------------------------------------------------ what you know
  function trade() { return g.school ? g.school.id : null; }
  function innate(c) { var p = g.p; return !!(p && c.cls === trade() && p.lvl >= c.lv && (!c.school || g.skill(c.school) >= 1)); }
  function knows(id) { var p = g.p, c = C[id]; return !!(p && c && !K.off && ((p.craft && p.craft[id]) || innate(c))); }   /* K.off: none of this, for measuring the game without it */
  function on(id) { var p = g.p; return !!(p && p.vig && p.vig[id] && knows(id)); }
  function st8() { var p = g.p; if (!p.craft) p.craft = {}; if (!p.vig) p.vig = {}; if (!p.chg) p.chg = {}; if (!p.chgT) p.chgT = {}; if (!p.cd) p.cd = {}; if (!p.cx) p.cx = {}; return p; }
  function share() { var p = g.p, s = 0; if (!p || !p.vig) return 0; for (var id in p.vig) if (on(id)) s += C[id].res || K.res; return s; }
  function chg(k) { var p = g.p; return (p && p.chg && p.chg[k]) || 0; }
  function tally(k) { var p = g.p; if (!p) return; if (!p.cu) p.cu = {}; p.cu[k] = (p.cu[k] || 0) + 1; }   /* how often each thing did its work: for the record of a sentence, and for tuning */
  g.ammoKeep = function () { return knows('soundshafts') ? C.soundshafts.keep : D.AMMO_KEEP; };
  g.craftKnows = knows; g.vigilOn = on; g.vigilShare = share; g.charges = chg;
  g.craftList = function () { return D.CRAFT_LIST.filter(function (c) { return knows(c.id); }); };
  g.craftLearn = function (id) { var p = st8(); if (!C[id] || knows(id)) return false; p.craft[id] = 1; g.recalc(); return true; };
  function person(e) { var t = (e && e.def && e.def.tags) || ''; return K.people.test(t) && !K.notPeople.test(t); }
  g.craftPerson = person;
  function gain(k) { var p = st8(), n = p.chg[k] || 0; p.chgT[k] = now(); tally(k); if (n >= K.max) return; p.chg[k] = n + 1; g.text(p, k + ' ' + (n + 1), k === 'grit' ? '#d8c8a8' : k === 'fervour' ? '#e0a070' : '#b0a0ff'); if (k !== 'grit') g.recalc(); }
  g.chargeGain = gain;
  function spend(k) { var p = st8(), n = p.chg[k] || 0; p.chg[k] = 0; if (n && k !== 'grit') g.recalc(); return n; }
  function cantripOf() { var best = null, lv = 0; ['ground', 'water', 'fire', 'electric'].forEach(function (s) { var l = g.skill(s); if (l > lv) { var sp = D.SPELLS.filter(function (q) { return q.sk === s && q.lv <= 1; })[0]; if (sp) { best = sp; lv = l; } } }); return best; }

  // ------------------------------------------------------------------ what it does to your numbers, and the list on the keys
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !g.school) return r; st8();
    var id, s = 0, c;
    for (id in p.vig) if (!knows(id)) delete p.vig[id];
    for (id in p.vig) s += C[id].res || K.res;
    d.maxFp0 = d.maxFp; if (s > 0) { d.maxFp = Math.max(1, Math.round(d.maxFp * (1 - Math.min(0.95, s)))); if (p.fp > d.maxFp) p.fp = d.maxFp; } d.kept = d.maxFp0 - d.maxFp;
    if (on('ironvigil')) d.ac += C.ironvigil.ac;
    if (knows('weathered')) d.ac += C.weathered.ac;
    if (g.run && g.run.app && !g.run.app.tome_grit) { var lk = D.LOOKS.book, li = 0; D.CRAFT_LIST.forEach(function (q) { if (!g.run.app['tome_' + q.id]) { g.run.app['tome_' + q.id] = { n: lk[(li * 7 + 3) % lk.length] + ' third spellbook' }; li++; } }); }   /* a sentence begun before these books were written has no look for them */
    var fv = chg('fervour'); if (fv) d.aspd *= 1 + K.fervour[0] * fv;
    if (p.imbue == null && !p.imbueLit && !K.off) { var asp = ['burning', 'frozen', 'shocking', 'toxic'].filter(function (q) { return g.skill(q) > 0; })[0]; if (asp) { p.imbue = asp; p.imbueLit = 1; if (g.relook) { try { g.relook(); } catch (e0) {} } } }   /* the acuity start's one skill is lit when he first has it; he may put it out again */
    if (g.spells) { var om = chg('omen'), list = g.spells;
      if (om) list = list.map(function (q) { if (q.tech || q.hp || q.kind === 'heal' || q.sk === 'divine' || !(q.fp > 1)) return q;   /* not what mends: nothing here gives life, or makes it cheaper */ var o = Object.create(q); o.fp = Math.max(1, q.fp - K.omen[1] * om); return o; });
      if (knows('cantrip')) { var cs = cantripOf(); if (cs && !list.some(function (q) { return q.cantrip; })) { var cc = Object.create(cs); cc.fp = 0; cc.cantrip = 1; cc.n = cs.n; cc.id = cs.id; list = list.concat([cc]); } }
      D.CRAFT_LIST.forEach(function (q) { if ((q.kind !== 'tech' && q.kind !== 'vigil') || !knows(q.id)) return; var isOn = q.kind === 'vigil' && p.vig[q.id]; list = list.concat([{ id: q.id, craft: 1, tech: 1, vigil: q.kind === 'vigil' ? 1 : 0, on: isOn ? 1 : 0, n: q.n, fp: q.fp || 0, col: isOn ? '#ffffff' : q.col || '#c0b090', d: q.d }]); });
      g.spells = list; }
    /* say what has just been learned by rising */
    if (!p.craftSaid) p.craftSaid = {}; D.CRAFT_LIST.forEach(function (q) { if (p.craftSaid[q.id] || !knows(q.id)) return; p.craftSaid[q.id] = 1; if (g.run && g.run.time > 0.5 && g.log) g.log('You have ' + q.n + ', ' + KINDW[q.kind] + '. ' + q.d, '#ffd060'); });
    return r; };

  // ------------------------------------------------------------------ being unseen
  function veil(t) { var p = st8(); p.cx.veil = Math.max(p.cx.veil || 0, now() + t); p.cx.veilN = (p.cx.veilN || 0) + 1; g.status(p, 'invis', t); if (!p.unseen) { p.unseen = 1; p.cx.veilOwn = 1; }
    g.foes.forEach(function (e) { if (e.dead || e.tame || (e.def && e.def.boss) || g.dist(e, p) > 14) return; if (e.aware >= 2 && !e.st.sleep) { e._veiled = now() + 8; e.heard = { x: p.x, y: p.y }; }   /* it was on him and has lost him: the fight with it is not over (the autoplay goes after it, and does not sit down to rest) */ e.aware = 0; e.wind = 0; e.tgtA = null; e.lost = 0; if (e.act === 'attack') e.act = 'idle'; });
    g.burst(p.x, p.y, '#404850', 10); }
  function unveil() { var p = st8(); if (!(p.cx.veil > now())) return; var left = p.cx.veil - now(); p.cx.veil = 0; if (p.st.invis && p.st.invis.t <= left + 0.2) { delete p.st.invis; g.recalc(); } }
  g.craftVeil = veil; g.craftUnseen = function () { var p = g.p; return !!(p && p.cx && p.cx.veil > now()); };
  /* The sound of his own swing does not give him away while he is unseen. g.attack makes its noise before the blow lands, and whatever could hear it within three paces was
     roused by it first: so the blow 'as on the unaware' only ever landed on the deaf (the dead, constructs), and never on a jailer. */
  var nz0 = g.noise; if (nz0) g.noise = function (r) { var p = g.p; if (p && g.school && p.cx && p.cx.veil > now() && r <= 6) return; return nz0.apply(g, arguments); };

  // ------------------------------------------------------------------ what reaches you
  var hu0 = g.hurt; g.hurt = function (dmg, src, dt) { var p = g.p; if (!p || !g.school || K.off || g.run.over || dt === 'dot' || dt === 'self' || !(dmg > 0) || dmg >= 9000 || !(src && src.def && !src.dead)) return hu0.apply(g, arguments); st8();   /* a creature's blow, and nothing else: not what burns over time, not what he does to himself, not the floor, not what is meant to kill outright */
    var t = now(), cx = p.cx, foe = src, d = foe ? g.dist(foe, p) : 99, hand = foe && d <= K.hand && dt !== 'magic', mul = 1, said = null;
    function turned(word, col) { g.text(p, word, col || '#c8d0d8'); if (A.sfx) A.sfx('clang'); tally(word); }
    if (foe) {
      if (cx.feint > t) { cx.feint = 0; foe._open = t + C.feint.open; turned('feint', '#a898b8'); return; }
      if (cx.riposte > t && hand) { cx.riposte = 0; g.text(p, 'riposte', '#d0c0e8'); if (A.sfx) A.sfx('clang'); tally('riposte turned'); answer(foe); return; }   /* counted apart from the doing of it: the two shared one name and each use was counted twice */
      if (on('stormward') && !(cx.storm > t)) { cx.storm = t + C.stormward.every; g.status(foe, 'stun', foe.def.boss ? C.stormward.stun * 0.4 : C.stormward.stun); foe.wind = 0; turned('storm ward', '#f0f0a0'); g.burst(p.x, p.y, '#f0f0a0', 8); return; }
      if (knows('shieldwork') && dt !== 'magic' && p.eq.offhand && D.ITEMS[p.eq.offhand.k].slot === 'shield' && Math.cos(g.angTo(p, foe) - p.ang) > -0.2 && g.rng() < C.shieldwork.turn) { turned('turned'); return; }
      if (on('huntersvigil') && !(cx.huntOff > t) && g.rng() < C.huntersvigil.miss) { g.text(p, 'miss', '#a0a0a0'); tally('hunter miss'); return; }
      if (on('darksown') && !(p.d.light > 0)) { var dk = g.darkAt ? g.darkAt(p.x, p.y) : 0, V = C.darksown, ch = dk >= V.dark[0] ? V.dark[1] : dk >= V.dim[0] ? V.dim[1] : 0; if (ch && g.rng() < ch) { g.text(p, 'miss', '#a0a0a0'); tally('dark miss'); return; } }
      var fv = chg('fervour'); if (fv && g.rng() < K.fervour[1] * fv) { g.text(p, 'miss', '#a0a0a0'); tally('fervour miss'); return; }
      if (on('rimemantle') && hand) { mul *= C.rimemantle.mul; g.status(foe, 'slow', C.rimemantle.slow); }
      if (on('cindershroud') && hand) g.status(foe, 'burn', C.cindershroud.burn, 1 + p.lvl * 0.35);
      if (knows('wardaspect') && p.imbue) { var W = C.wardaspect;
        if (p.imbue === 'burning' && hand) g.status(foe, 'burn', W.burn, 1 + g.skill('burning') * 0.5 + p.lvl * 0.2);
        if ((p.imbue === 'frozen' && foe.st.slow) || (p.imbue === 'toxic' && foe.st.poison)) mul *= W.mul; }
      if (knows('weakvenom') && (foe.st.poison || foe._cut > t)) mul *= C.weakvenom.mul;
      if (on('patience') && cx.still > 0) mul *= 1 - Math.min(C.patience.cap, C.patience.per * cx.still);
    }
    var gr = chg('grit'); if (gr) mul *= 1 - K.grit * gr;
    if (cx.brace > t) mul *= C.brace.mul;
    dmg *= mul; var thru = dt === 'magic' ? 1 : 12 / (12 + Math.max(0, p.d.ac || 0));   /* the share armour lets through: what is soaked, shared or paid for is reckoned on that, not on the raw blow */
    if (on('retinue') && foe) { var a = (g.allies || []).filter(function (q) { return !q.dead && q !== p.mount && g.dist(q, p) <= C.retinue.r && q.hp > (q.maxHp || 1) * C.retinue.floor; }).sort(function (x, y) { return y.hp - x.hp; })[0]; if (a) { var part = dmg * C.retinue.share, w; dmg -= part; part *= thru; tally('retinue'); a._ret = (a._ret || 0) + part * 0.8; w = Math.floor(a._ret);   /* what is moved is kept to the fraction: a rat's bite used to cost the follower three times what it saved */ if (w > 0) { a._ret -= w; a.hp -= w; a.flashT = 0.15; g.text(a, w, '#ffb090'); if (a.hp <= 0 && g.allyDown) g.allyDown(a); } } }
    if (cx.stone > t && cx.soak > 0) { var est = dmg * thru, ab = Math.min(cx.soak, est); cx.soak -= ab; dmg *= est > 0 ? (est - ab) / est : 0; if (ab >= 1) g.text(p, 'stone ' + Math.round(ab), '#b0a088'); if (cx.soak <= 0.5) { cx.stone = 0; g.log('The stone falls from you in flakes.', '#b0a088'); } if (dmg * thru < 0.5) return; }
    var paid = 0; if (on('willflesh') && p.fp > 0.5) { var Wf = C.willflesh, est2 = dmg * thru, pay = Math.min(est2 * Wf.share, p.fp * Wf.rate); if (pay > 0.5) { paid = pay / Wf.rate; p.fp -= paid; dmg *= (est2 - pay) / est2; } }
    var hp0 = p.hp, un = cx.unyield > t, big = 1e7, rcS = null, rcN = 0; if (un) { p.hp += big; rcS = g.recalc; g.recalc = function () { rcN = 1; }; }   /* while his life is held up, nothing may recalculate him: that clamps life to its ceiling, and the sum below would then read as a death blow */
    var r; try { r = hu0.call(g, dmg, src, dt); } finally { if (un) { g.recalc = rcS; var lost = hp0 + big - p.hp; p.hp = Math.max(1, hp0 - lost); if (hp0 - lost < 1) { g.text(p, 'unyielding', '#e0d0b0', true); tally('unyielding held'); } if (rcN) g.recalc(); } }
    if (paid && p.hp >= hp0) p.fp = Math.min(p.d.maxFp, p.fp + paid);   /* a blow that never landed costs his will nothing */
    if (p.hp < hp0 && !g.run.over) {
      if (foe) { cx.blow = t - (cx.blowT || -99) > 6 ? hp0 - p.hp : Math.max(cx.blow || 0, hp0 - p.hp); cx.blowT = t; }   /* the worst blow of this fight: what Unyielding is kept for */
      if (foe && on('huntersvigil')) cx.huntOff = t + C.huntersvigil.off;
      if (foe && knows('grit') && !(cx.gritT > t)) { cx.gritT = t + K.gritGap; gain('grit'); }
      if (foe && hand && knows('wardaspect') && p.imbue === 'shocking' && !(foe._jolt > t)) { foe._jolt = t + C.wardaspect.gap; g.status(foe, 'stun', foe.def.boss ? 0.2 : C.wardaspect.stun); foe.wind = 0; }   /* the jolt must outlast the pause every creature takes after a blow (1.1 s, and it runs on while stunned), or it costs the creature nothing: at half a second it was a guard in name only */
    }
    return r; };

  /* Riposte: the answer */
  function answer(foe) { var p = g.p, wd = g.weaponDef(), w = p.eq.weapon, reach = (wd.reach || 1.15) + 0.9; if (wd.ranged || g.dist(foe, p) > reach + 0.6) return; p.ang = g.angTo(p, foe);
    g.fx.push({ k: 'slash', x: p.x, y: p.y, a: p.ang, r: reach, t: 0.16, T: 0.16 }); if (A.sfx) A.sfx('swing'); var hp0 = foe.hp; g.strike(foe, wd, w, 1, reach);
    if (!foe.dead && foe.hp < hp0 && p.imbue && p.fp >= 1) {   /* the second light rides the blade: an answer that misses carries nothing (it used to land the aspect though the sword had not) */ var lv = g.skill(p.imbue), el = { burning: 'fire', frozen: 'frost', shocking: 'shock', toxic: 'poison' }[p.imbue]; g.hit(foe, 2 + lv * 1.3 + g.attr('acu') * 0.2, el, { burn: el === 'fire' ? 3 : 0, slow: el === 'frost' ? 4 : 0, stun: el === 'shock' ? 0.6 : 0, poison: el === 'poison' ? 2 + lv * 0.5 : 0 }); } }

  // ------------------------------------------------------------------ what you do to them
  var hand0 = null, cantNow = 0;   /* cantNow: a cantrip is being cast this instant: what it does besides harm is cut as its harm is */
  var hi0 = g.hit; g.hit = function (e, dmg, dt, o) { var p = g.p; if (!p || !g.school || !e || e.dead) return hi0.apply(g, arguments); o = o || {}; st8();
    var mine = !o.ally && !o.dot, t = now(), arrow = o.shot && !o.magic, veiled = mine && p.cx.veil > t, vN = p.cx.veilN;
    if (mine) {
      if (e._open > t && (o.melee || o.shot) && !o.crit) { e._open = 0; dmg *= p.d.critMul || 1.6; o.crit = true; }
      if (o.melee && !o.crit && knows('gutting') && (e.st.held || e.st.pin || e.st.slow || e.st.stun)) { dmg *= p.d.critMul || 1.6; o.crit = true; }
      if (o.magic) { var om = chg('omen'); if (om && dt !== 'dark' && dt !== 'blood') dmg *= 1 + K.omen[0] * om;   /* not Blood Drain: its return grows with its harm, and nothing here gives life */ if (cantNow) { if (o.stun) o.stun *= C.cantrip.stun; if (o.slow) o.slow *= C.cantrip.side; if (o.burn) o.burn *= C.cantrip.side; } }
    }
    var prev = hand0, wasUn = e.aware < 2 || !!e.st.sleep; hand0 = mine ? o : null; var r;
    try { r = hi0.call(g, e, dmg, dt, o); } finally { hand0 = prev; }
    if (mine && r && !e.dead) {
      if (o.melee && wasUn && knows('weakvenom')) e._cut = t + C.weakvenom.t;
      if (arrow && knows('closeshot') && g.dist(e, p) < C.closeshot.r && !(e._cs > t)) { e._cs = t + C.closeshot.gap; g.status(e, 'stun', e.def.boss ? C.closeshot.stun * 0.4 : C.closeshot.stun); e.wind = 0; tally('close shot'); }   /* gap: every arrow staggering was a lock: at arm's length he looses faster than a blow can be drawn back, and what he shot at never struck */
      if (arrow && p.cx.pin > t) { p.cx.pin = 0; g.status(e, 'pin', e.def.boss ? C.pin.boss : C.pin.t); g.text(e, 'pinned', '#d8c890', true); }
    }
    if (r && !o.dot && !e.dead && e._coin > t && C.scattercoin.wake) { e._coin = 0; if (e.st.held) { delete e.st.held; g.text(e, 'roused', '#e8c860'); } }   /* Scatter Coin: a blow, his or a follower's, ends the gathering */
    if (veiled && p.cx.veilN === vN) unveil();   /* his own blow ends it, unless that blow killed and Fade has just drawn a new one */
    return r; };
  var ki0 = g.kill; g.kill = function (e) { var was = e && !e.dead, r = ki0.apply(g, arguments), o = hand0;
    if (was && e.dead && o && g.p && g.school && !g.run.over) { if (knows('fervour')) gain('fervour'); if (o.magic && knows('omen')) gain('omen'); if (knows('fade') && !(g.p.cx.fadeT > now())) { g.p.cx.fadeT = now() + C.fade.gap; tally('fade'); veil(C.fade.t); } }
    return r; };
  /* a pinned or netted thing does not move */
  var mv0 = g.move; g.move = function (e) { if (e && e !== g.p && e.st && e.st.pin) return false; return mv0.apply(g, arguments); };

  // ------------------------------------------------------------------ the techniques
  function shoots(e) { return e.def.ai === 'ranged' || e.def.ai === 'caster' || !!e.bow || !!e.wand; }   /* what stands off and looses at him: it is not coming, and a pin is wasted on it */
  function nearest(r, pred) { var p = g.p, best = null, bd = r; g.foes.forEach(function (e) { if (e.dead || e.tame || !g.hostile(e) || (pred && !pred(e))) return; var d = g.dist(e, p); if (d < bd) { bd = d; best = e; } }); return best; }
  function loose(e) { var p = g.p, wd = g.weaponDef(), w = p.eq.weapon; if (!wd.ranged) return false; var ammo = g.findItem(wd.ranged); if (!ammo) return false; g.take(ammo); if (A.sfx) A.sfx('shoot'); g.noise(4);
    var a = e ? g.angTo(p, e) : p.ang, sp = wd.fast ? 30 : 15 + g.skill('arrowspeed') * 1.5, dmg = g.rng.int(wd.dmg[0], wd.dmg[1]) + ((w && w.ench) || 0) + (g.attr('acu') - 5) * 0.6 + p.lvl * 0.3; p.ang = a;
    g.projs.push({ x: p.x + Math.cos(a) * 0.5, y: p.y + Math.sin(a) * 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: dmg * (1 + g.skill('arrowspeed') * 0.03), dt: 'pierce', side: 'p', life: 1.2, col: '#e8d8a0', pen: Math.floor(g.skill('penetration') / 3), ranged: 1, ammo: wd.ranged }); return true; }
  /* where the line would set a thing down: along the line he can see it by, so never through a wall; over a bench or past a door's jamb (up to a pace and a half of it); only where there is
     floor to stand on. Bars he can see through stop it where it is: d is how far from him it would end. */
  function drag(e, c) { var p = g.p, a = g.angTo(e, p), d = g.dist(e, p), x = e.x, y = e.y, lx = x, ly = y, end = d, gap = 0, s; for (s = 0; s < 60 && d > c.near + 0.1 && gap < 8; s++) { lx += Math.cos(a) * 0.2; ly += Math.sin(a) * 0.2; d -= 0.2; if (g.F.free(lx, ly, Math.min(0.34, e.r || 0.3))) { x = lx; y = ly; end = d; gap = 0; } else gap++; } return { x: x, y: y, d: end }; }
  var waitFor = null, waitT = 0, waitD = 0, stepA = 0, stepZ = -9, stepNo = -9, hookAt = null, hookT = 0;   /* what the autoplay means the hook for: not kept on the hero, it is a creature */
  var aim = null;
  /* what he knows to hurt or hold whoever stands on it: a spring does not end there */
  function foul(x, y) { var F = g.F, P = F.perils || [], i; if (F.deep && F.deep[Math.floor(y) * F.n + Math.floor(x)] && g.canSwim && !g.canSwim()) return true; for (i = 0; i < P.length; i++) { var q = P[i]; if (q.gone || !q.seen || !/lava|vent|web|telepad|fairyring/.test(q.type)) continue; if (Math.abs(q.x - x) < 0.95 && Math.abs(q.y - y) < 0.95) return true; } return false; }
  /* Give Ground: where the spring ends. Back from the nearest, or as near to straight back as the room allows; never short of a pace and a half, never onto what burns or holds,
     and of the ways open the one that leaves him furthest from all of them. near: how far the nearest of them will then be. Null: his back is to the wall. */
  function ground(c) { var p = g.p, F = g.F, e = nearest(9), a0 = e ? g.angTo(e, p) : p.ang + Math.PI, turns = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35], best = null, i, s;
    var them = g.foes.filter(function (q) { return !q.dead && !q.tame && g.hostile(q) && q.aware >= 2 && !q.st.sleep && g.dist(q, p) < 12; });
    for (i = 0; i < turns.length; i++) { var a = a0 + turns[i], x = p.x, y = p.y, went = 0, at = null;
      for (s = 0; s < c.far * 4; s++) { var nx = x + Math.cos(a) * 0.25, ny = y + Math.sin(a) * 0.25; if (!F.free(nx, ny, 0.34)) break; x = nx; y = ny; went += 0.25; if (went >= 1.5 && !foul(x, y)) at = { x: x, y: y, d: went }; }
      if (!at) continue; at.near = 99; them.forEach(function (q) { at.near = Math.min(at.near, Math.hypot(q.x - at.x, q.y - at.y)); });
      at.sc = Math.min(at.near, 4.5) + at.d * 0.2 - Math.abs(turns[i]) * 0.4 + (e && F.los(at.x, at.y, e.x, e.y) ? 0.8 : 0); if (!best || at.sc > best.sc) best = at; }
    return best; }
  var DO = {
    brace: function (c) { var p = g.p; p.cx.brace = now() + c.t; g.text(p, 'braced', c.col, true); g.log('You set your feet.', c.col); },
    unyielding: function (c) { var p = g.p, n = spend('grit'); p.cx.unyield = now() + n; g.text(p, 'UNYIELDING', c.col, true); g.log('You will not go down. Not for ' + (n === 1 ? 'this next second' : 'these next ' + n + ' seconds') + '.', c.col); if (g.shake) g.shake(3); },
    pin: function (c) { var p = g.p, e = aim && !aim.dead && g.dist(aim, p) < 11 && g.F.los(p.x, p.y, aim.x, aim.y) ? aim : nearest(11, function (q) { return g.F.los(p.x, p.y, q.x, q.y); }); aim = null; p.cx.pin = now() + 4; if (e) loose(e); },   /* aim: the one the autoplay meant it for, which is seldom the nearest */
    giveground: function (c) { var p = g.p, e = nearest(9), to = ground(c); if (to) { g.burst(p.x, p.y, '#70684c', 5); p.x = to.x; p.y = to.y; } if (e) loose(e); },
    stoneskin: function (c) { var p = g.p; p.cx.stone = now() + c.t; p.cx.soak = c.soak[0] + c.soak[1] * p.lvl + g.skill('ground') * 1.5; g.text(p, 'stoneskin', c.col, true); g.burst(p.x, p.y, c.col, 10); g.log('Your skin greys and sets.', c.col); },
    slip: function (c) { var p = g.p; veil(c.t); g.text(p, 'unseen', c.col, true); g.log('You are not where they were looking.', c.col); },
    feint: function (c) { var p = g.p; p.cx.feint = now() + c.t; g.text(p, 'feint', c.col); },
    riposte: function (c) { var p = g.p; p.cx.riposte = now() + c.t; g.text(p, 'guard up', c.col); },
    scattercoin: function (c) { var p = g.p, n = 0; g.foes.forEach(function (e) { if (e.dead || e.tame || !g.hostile(e) || e.def.boss || !person(e) || g.dist(e, p) > c.r || e.st.sleep || !g.F.los(p.x, p.y, e.x, e.y)) return; n++; tally('coin taken'); g.status(e, 'held', c.t); e._coin = now() + c.t; e.wind = 0; g.text(e, 'coin!', c.col); }); if (A.fx) A.fx('coins'); g.noise(5); g.burst(p.x, p.y, c.col, 14); g.log(n ? 'Gold rings on the stones, and ' + (n === 1 ? 'one of them goes' : n + ' of them go') + ' down after it.' : 'Gold rings on the stones. Nothing here wants it.', c.col); },
    /* the net goes over the knot with the most in it that is not caught already (the nearest of two alike); nothing through a wall; and a throw at something a hair out of range is not a throw at nothing */
    castnet: function (c) { var p = g.p, ok = function (q) { return !q.dead && !q.tame && g.hostile(q); }, knotOf = function (q) { return g.foes.filter(function (o) { return ok(o) && g.dist(o, q) <= c.r && (o === q || g.F.los(q.x, q.y, o.x, o.y)); }); }, e = null, bn = -1, bd = 99;
      g.foes.forEach(function (q) { if (!ok(q)) return; var d = g.dist(q, p); if (d > c.range + 0.5 || !g.F.los(p.x, p.y, q.x, q.y)) return; var n = Math.min(c.n3, knotOf(q).filter(function (o) { return !o.st.pin; }).length); if (n > bn || (n === bn && d < bd)) { e = q; bn = n; bd = d; } });
      if (!e) { g.log('The net opens over nothing.'); return; } var got = knotOf(e).sort(function (x, y) { return (x.st.pin ? 1 : 0) - (y.st.pin ? 1 : 0) || g.dist(x, e) - g.dist(y, e); }).slice(0, c.n3);
      got.forEach(function (q) { g.status(q, 'pin', q.def.boss ? c.t * 0.4 : c.t); g.text(q, 'netted', c.col); }); p.ang = g.angTo(p, e); g.fx.push({ k: 'boom', x: e.x, y: e.y, r: c.r, c: c.col, t: 0.25, T: 0.25 }); if (A.sfx) A.sfx('swing'); g.noise(4); },
    /* the hook goes to what he means it for (the autoplay's choice, or the one you have marked), else the nearest that is not already in the hand */
    hookline: function (c) { var p = g.p, fit = function (q) { var d = q && !q.dead && !q.tame && g.hostile(q) ? g.dist(q, p) : 99; return d > 1.6 && d <= c.range + 0.5 && g.F.los(p.x, p.y, q.x, q.y); }, e = hookAt && Math.abs(now() - hookT) < 1.5 && g.foes.indexOf(hookAt) >= 0 && fit(hookAt) ? hookAt : fit(p.tgt) ? p.tgt : nearest(c.range + 0.5, fit); hookAt = null;
      if (!e) { g.log('The line comes back empty.'); return; } p.ang = g.angTo(p, e); if (A.sfx) A.sfx('shoot');
      if (e.def.boss || e.def.big || e.r > 0.5) { g.status(e, 'pin', e.def.boss ? c.boss : c.hold); g.text(e, 'hooked', c.col, true); if (e.aware < 2) { e.aware = 2; g.notice(e, true); } return; }
      var to = drag(e, c);
      e.x = to.x; e.y = to.y; e.wind = 0; g.status(e, 'stun', c.stun); g.text(e, 'hooked', c.col, true); if (e.aware < 2) { e.aware = 2; g.notice(e, true); } }
  };
  function can(c) { var p = g.p, wd = g.weaponDef();
    if (p.st && (p.st.stun || p.st.sleep)) return 'You cannot, as you are.';
    if (c.id === 'giveground' && p.st && p.st.held) return 'You are held where you stand.';
    if (c.id === 'unyielding' && !chg('grit')) return 'You have no Grit to spend.';
    if ((c.id === 'pin') && (!wd.ranged || !g.findItem(wd.ranged))) return 'You need a bow and an arrow for it.';
    if (c.id === 'giveground' && !ground(c)) return 'There is no ground behind you to give.';
    if (c.id === 'riposte' && wd.ranged) return 'Not with a bow.';
    if (c.gold && p.gold < c.gold) return 'You have not the coin.';
    return null; }
  g.craftCan = function (id) { var c = C[id], p = g.p; if (!c || !knows(id) || c.kind !== 'tech') return false; st8(); return !(p.cd[id] > now()) && p.fp >= (c.fp || 0) && !can(c); };
  g.craftDo = function (id) { var list = g.spells || [], i; for (i = 0; i < list.length; i++) if (list[i].craft && list[i].id === id) return g.cast(i); return false; };
  function toggle(c) { var p = st8();
    if (p.vig[c.id]) return g.act('equip', 0.6, function () { delete p.vig[c.id]; g.recalc(); g.log('You let the ' + c.n + ' go.', '#a0a8c0'); });
    if (share() + (c.res || K.res) > 1.0001) { g.log('You have not the Focus to keep another.', '#80a0ff'); return false; }
    return g.act('equip', 1.2, function () { if (share() + (c.res || K.res) > 1.0001) return; p.vig[c.id] = 1; g.recalc(); g.text(p, c.n, c.col, true); g.log('You take up the ' + c.n + '. ' + Math.round((c.res || K.res) * 100) + ' parts in a hundred of your Focus are kept for it.', c.col); if (A.sfx) A.sfx('cast'); }); }
  var ca0 = g.cast; g.cast = function (i) { var p = g.p, sp = g.spells && g.spells[i];
    if (sp && sp.craft) { var c = C[sp.id]; st8(); if (p.act) return false; if (c.kind === 'vigil') return toggle(c);
      if (p.cd[c.id] > now()) { g.log('Not yet.', '#a0a0a0'); return false; } if (p.fp < (c.fp || 0)) { g.log('You have not the Focus.', '#80a0ff'); return false; } var why = can(c); if (why) { g.log(why, '#a0a0a0'); return false; }
      return g.act('equip', c.id === 'castnet' || c.id === 'hookline' ? 0.4 : 0.25, function () { if (p.fp < (c.fp || 0) || can(c)) return; p.fp -= c.fp || 0; if (c.gold) p.gold -= c.gold; p.cd[c.id] = now() + c.cd; tally(c.id); DO[c.id](c); }); }
    if (sp && sp.cantrip) { var real = g.act, k = K.cantrip; g.act = function (name, dur, fn, at) { g.act = real; return real.call(g, name, dur, function () { var q = g.p, old = q.d.spell, L = g.skill(sp.sk) * 2.2 * (D.SPELL_POWER || 1); var low = q.d.spell = (old + L) * k - L, n0 = g.projs.length, j; cantNow = 1; var tr0 = g.train, ex0 = g.exercise; g.train = function () {}; g.exercise = function () {}; try { fn(); } finally { g.train = tr0; g.exercise = ex0; cantNow = 0;   /* a spell that costs nothing teaches nothing: or an idle hour of it is a mastery */ if (q.d.spell === low) q.d.spell = old; for (j = n0; j < g.projs.length; j++) { var b = g.projs[j]; if (b && b.side === 'p' && b.magic) { if (b.slow) b.slow *= C.cantrip.side; if (b.burn) b.burn *= C.cantrip.side; } } } }, at); };   /* put back only if nothing recalculated it meanwhile (a level, a skill, an Omen gained by this very cast): the fresh number stands, as in src/arcanum.js */
      try { return ca0.apply(g, arguments); } finally { g.act = real; } }
    return ca0.apply(g, arguments); };

  // ------------------------------------------------------------------ the clock
  var up0 = g.update; if (up0) g.update = function (dt) { var r = up0.apply(g, arguments), p = g.p; if (!p || !g.school || !g.run || g.run.over) return r; st8();
    var t = now(), cx = p.cx, k, ch = false;
    for (k in p.chg) if (p.chg[k] && t - (p.chgT[k] || 0) > K.fade) { p.chg[k] = 0; if (k !== 'grit') ch = true; }
    if (ch) g.recalc();
    /* Patience: seconds stood in a fight */
    if (on('patience')) { var V = C.patience, dtG = Math.max(0, t - (cx.pt === undefined ? t : cx.pt)), hot = g.foes.some(function (e) { return !e.dead && !e.tame && e.aware >= 2 && g.dist(e, p) < 9; }); cx.pt = t;
      /* the ground he stands is where he set his feet: a shuffle inside a stride of it is still standing; a stride away from it is a pace, and costs him half of what he had built */
      if (cx.px === undefined || Math.abs(p.x - cx.px) + Math.abs(p.y - cx.py) > V.stride) { cx.px = p.x; cx.py = p.y; cx.still = hot ? (cx.still || 0) * V.keep : 0; } else cx.still = hot ? Math.min(8, (cx.still || 0) + dtG) : 0; } else if (cx.still) cx.still = 0;
    /* the veil holds their eyes off him for as long as it lasts */
    if (cx.veil > t) { cx.veilUp = 1; g.foes.forEach(function (e) { if (e.dead || e.tame || (e.def && e.def.boss) || g.dist(e, p) > 14) return; if (e.aware > 0 && e.aware < 2) e.aware = 0; }); }
    else if (cx.veilUp) { cx.veilUp = 0; g.foes.forEach(function (e) { if (!e.dead && !e.tame && e._veiled > t && e.aware < 1 && !e.st.sleep && e.heard) e.aware = 1; });   /* it is over: what lost him has not forgotten him. It goes to look where it last saw him (it used to turn and wander home, and an archer across the room was simply out of the fight) */
      if (cx.veilOwn) { cx.veilOwn = 0; p.unseen = 0; } }   /* the veil has lapsed with no blow struck: the blow 'as on the unaware' lapses with it (it used to be kept for ever, for the Ambush and Cutthroat talents) */
    /* Glamour: people falter at the first sight of him */
    if (on('glamour')) g.foes.forEach(function (e) { if (e.dead || e.tame || e._met || e.aware < 2) return; e._met = 1; if (!person(e) || e.def.boss || e.st.sleep) return; g.status(e, 'stun', C.glamour.t); e.wind = 0; tally('glamour'); g.text(e, 'falters', '#e0a8c8'); });
    else g.foes.forEach(function (e) { if (!e._met && e.aware >= 2) e._met = 1; });
    return r; };

  // ------------------------------------------------------------------ the market, the shelf, the screen
  if (g.parleyable && D.PARLEY) { var pa0 = g.parleyable, tags0 = D.PARLEY.tags; g.parleyable = function (e) { if (g.p && g.school && knows('openpurse') && e && e.def && !tags0.test(e.def.tags || '') && person(e)) { var O = C.openpurse; if (O.not.test(e.def.tags || '') || e.vendor || e.shop || /stalker/.test(e.id || '') || (e.def.lv || 1) > g.p.lvl + O.over || (g.allies || []).filter(function (a) { return !a.dead && a.hired; }).length >= O.max) return false;   /* not keepers, the forgotten or the brethren, who are not enemies to be turned; and not a fourth */ var wide = { test: function () { return true; } }; D.PARLEY.tags = wide; try { return pa0.apply(g, arguments); } finally { D.PARLEY.tags = tags0; } } return pa0.apply(g, arguments); };
    var pp0 = g.parleyPrice; g.parleyPrice = function (e) { var c = pp0.apply(g, arguments); return e && e.def && !tags0.test(e.def.tags || '') ? Math.round(c * K.purse) : c; };
    /* whoever is bought brings what he carried: a jailer's key went with him out of the world, and the door had to be broken */
    var pl0 = g.parley; g.parley = function (e) { var k = e && e.carries, x = e && e.x, y = e && e.y, gob = e && e.def && tags0.test(e.def.tags || ''), aw = e && e.aware, stoop = e && e.st && e.st.held && e._coin > now() && knows('scattercoin'), r; if (stoop && aw >= 2) e.aware = 1;   /* one with your gold already in his fist hears the offer as if he had never marked you */ r = pl0.apply(g, arguments); if (stoop && !r && e.aware < 2) e.aware = aw; if (r) { if (!gob) tally('openpurse'); if (k && D.ITEMS[k] && g.dropAt && g.mkItem) { g.dropAt(g.mkItem(k), x, y); g.log('What it carried is at your feet.', '#ffd060'); } } return r; }; }
  var sd0 = g.study; g.study = function (it) { var d = it && D.ITEMS[it.k]; if (!d || !d.craft) return sd0.apply(g, arguments); var p = st8(), c = C[d.craft], need = 3 + g.attrNeg('moronic') * 2;
    if (g.run.known && g.run.known[it.k] && knows(c.id)) { g.log('A treatise on ' + c.n + ', which you have already. You leave it shut.', '#c0b090'); return; }   /* known for what it is, and known already: not read, not spent, no risk run */
    if (it.buc < 0 || g.attr('int') + g.attr('brn') * 0.5 + g.rng.int(0, 6) < need + 3) { g.take(it); g.status(p, 'confuse', 25); g.hurtSelf(4 + g.rng.int(0, 6), 'forbidden lore'); g.log('The hand is cramped and the matter beyond you. The book crumbles.', '#ff9060'); g.learn(it); return; }
    g.learn(it); g.take(it); if (knows(c.id)) { g.log('It tells you what you know already: ' + c.n + '.', '#c0b090'); return; }
    p.craft[c.id] = 1; if (!p.craftSaid) p.craftSaid = {}; p.craftSaid[c.id] = 1; g.recalc(); g.log('You have learned ' + c.n + ', ' + KINDW[c.kind] + '. ' + c.d, '#ffd060'); if (A.sfx) A.sfx('level'); g.exercise('int', 1); };
  var ci0 = g.cardInfo; g.cardInfo = function (it) { var d = it && D.ITEMS[it.k]; if (d && d.craft) return g.run && g.run.known && g.run.known[it.k] ? C[d.craft].n + ', ' + KINDW[C[d.craft].kind] + '. ' + C[d.craft].d + (knows(d.craft) ? ' You know it already.' : '') : 'A treatise on some craft of staying alive. Read it to learn which.'; return ci0 ? ci0.apply(g, arguments) : null; };
  var ht0 = g.hudTags; g.hudTags = function (tags) { if (ht0) ht0(tags); var p = g.p; if (!p || !g.school || !p.cx) return; var t = now(), cx = p.cx, id, k;
    for (k in p.chg) if (p.chg[k]) tags.push([k.toUpperCase() + ' ' + p.chg[k], '#80e0a0']);
    for (id in p.vig) if (on(id)) tags.push([C[id].n.toUpperCase(), '#a0b8ff']);
    if (cx.brace > t) tags.push(['BRACED', '#80e0a0']); if (cx.unyield > t) tags.push(['UNYIELDING', '#80e0a0']); if (cx.stone > t && cx.soak > 0) tags.push(['STONE ' + Math.round(cx.soak), '#80e0a0']); if (cx.feint > t) tags.push(['FEINT', '#80e0a0']); if (cx.riposte > t) tags.push(['GUARD UP', '#80e0a0']); if (cx.pin > t) tags.push(['PIN NOCKED', '#80e0a0']); };

  // ------------------------------------------------------------------ what the autoplay does with them
  /* called first thing in a fight (list: what he can see, each with _d). Returns true if it did something. */
  g.craftAuto = function (list) { var p = g.p; if (!p || p.act || !g.school || !(g.auto && g.auto.on)) return false; st8(); var t = now(), cx = p.cx, hpS = p.hp / p.d.maxHp;
    var onMe = list.filter(function (e) { return e.aware >= 2 && !e.st.sleep && !e.st.stun && !e.st.held; }), close = onMe.filter(function (e) { return e._d <= K.hand && !e.st.pin; }), winding = close.filter(function (e) { return e.wind > 0; }), wd = g.weaponDef();
    function use(id, state) { if (!g.craftCan(id)) return false; if (g.craftDo(id)) { if (g.auto) g.auto.state = state; return true; } return false; }
    if (!onMe.length) return false;
    /* turn a blow that is already on its way */
    if (winding.length) {
      /* Riposte is for a blow from something that will still be standing to throw it: not spent on what his next cut or two will finish, unless there are more of them or he is hurt */
      var blow = wd.dmg ? (wd.dmg[0] + wd.dmg[1]) / 2 + p.lvl * 0.35 + (p.imbue && p.fp >= 1 ? 2 + g.skill(p.imbue) * 1.3 + g.attr('acu') * 0.2 : 0) : 6;
      if ((close.length >= 2 || hpS < 0.5 || winding.some(function (e) { return e.hp > blow * 2.5; })) && use('riposte', 'answering a blow')) return true;
      if (use('feint', 'feinting')) return true; }
    /* the fighter. A blow is 'coming' when it is drawn back, or about to be: the arm free, the man in his reach (or a bowman in sight), nothing between.
       Waiting to see the blow in the air was too late: the fighter is in the middle of his own swing most of the time, and chooses only between swings.
       Unyielding is for the blow that would end him and not before, since it costs him his Grit: no more life left than the worst blow of this fight has
       taken (or an eighth). Brace is for two on him, or one and he is hurt, with a blow coming: not for men behind bars, or still out of reach. */
    function coming(e, wait, near) { if (e.wind > 0) return true; if (e.cd > wait || !g.F.los(p.x, p.y, e.x, e.y)) return false; return e.def.ai === 'ranged' || e.def.ai === 'caster' ? !near : e._d <= (e.def.reach || 1.15) + (e.def.big ? 0.9 : 0) + 0.8; }
    var nG = chg('grit'), threat = nG ? onMe.filter(function (e) { return e._d <= 10 && coming(e, nG - 0.8); }) : [];   /* a second a Grit: with one, only for a blow in the air; with three, for any that will fall inside them */
    if (threat.length && p.hp <= Math.max(p.d.maxHp * 0.125, (t - (cx.blowT || -99) < 6 ? cx.blow || 0 : 0) * 1.3) && !(cx.unyield > t) && use('unyielding', 'refusing to fall')) return true;
    if (close.length >= 2 || (close.length && hpS < 0.6)) { if (close.some(function (e) { return coming(e, 0.7, 1); }) && !(cx.brace > t) && !(cx.unyield > t) && use('brace', 'bracing')) return true; if (!(cx.stone > t) && use('stoneskin', 'turning to stone')) return true; }
    else if (!(cx.stone > t) && (winding.length || (close.length && p.fp >= p.d.maxFp * 0.5) || onMe.some(function (e) { return (e.def.ai === 'ranged' || e.def.ai === 'caster' || e.bow) && e._d < 9 && g.F.los(p.x, p.y, e.x, e.y); })) && use('stoneskin', 'turning to stone')) return true;
    /* the rogue: venom he knows for venom goes on the blade when something worth it, that can be poisoned, is on him */
    if (trade() === 'rogue' && close.length && !wd.ranged && p.eq.weapon && !p.eq.weapon.poisoned && close.some(function (e) { return !/undead|construct/.test(e.def.tags || '') && (e.def.boss || e.elite || e.hp > 14 + p.lvl * 3); })) { var vn = p.inv.filter(function (q) { return q.k === 'venom' && g.isKnown(q) && !(q.bknown && q.buc < 0); })[0]; if (vn && g.dip(vn)) { if (g.auto) g.auto.state = 'putting venom on his blade'; return true; } }
    /* the rogue: out of their sight, and back in through their ribs. Not against a master, who is not fooled (it only cost him the Focus).
       Tried and left out: waiting for a blow to be drawn back before slipping, and slipping to cross the floor to archers. In set battles neither did better than this. */
    if (!(cx.veil > t) && knows('slip')) { var mob = close.filter(function (e) { return !e.def.boss; });
      if (mob.length && (hpS < 0.75 || mob.length >= 2 || mob.some(function (e) { return e.hp > 14 + p.lvl * 3; })) && use('slip', 'slipping out of sight')) return true;
}
    /* the archer: one thing kept off him, and one clean break when it arrives */
    if (wd.ranged && g.findItem(wd.ranged)) { var byD = function (a, b) { return a._d - b._d; }, foot = onMe.filter(function (e) { return !shoots(e) && g.F.los(p.x, p.y, e.x, e.y); }),
        worth = function (e) { return e.hp > 6 + p.lvl || foot.length > 1; },   /* what the next arrow kills is not worth a pin */
        coming = foot.filter(function (e) { return e._d > 2.6 && e._d < 9 && !e.st.pin && !e.st.slow && worth(e); }).sort(byD)[0],
        onHim = foot.filter(function (e) { return e._d <= K.hand; }).sort(byD), loose1 = onHim.filter(function (e) { return !e.st.pin; });
      /* ground is given once, when they are on him, and only where it takes him clear of every one of them */
      if (loose1.length && (loose1.length > 1 || onHim.length > 1 || !g.craftCan('pin')) && g.craftCan('giveground')) { var to = ground(C.giveground); if (to && to.near >= 2.6 && use('giveground', 'giving ground')) return true; }
      if (coming && !loose1.length && !(cx.pin > t)) { aim = coming; if (use('pin', 'pinning ' + coming.def.n)) return true; aim = null; }
      /* one thing at his throat and nothing else near: it is pinned where it stands, and he steps out of its reach to shoot it */
      if (loose1.length === 1 && onHim.length === 1 && worth(loose1[0]) && !(cx.pin > t)) { aim = loose1[0]; if (use('pin', 'pinning ' + aim.def.n)) return true; aim = null; }
      var fast = onHim.filter(function (e) { return e.st.pin && e.st.pin.t > 0.4 && e._d < (e.def.reach || 1.15) + (e.def.big ? 0.9 : 0) + 0.75; })[0];
      if (fast && !loose1.length && g.autoAway && g.autoAway(fast.x, fast.y, true)) { if (g.auto) g.auto.state = 'stepping out of reach of ' + fast.def.n; return true; } }
    /* the barterer: coin on the floor when there are enough of them to be worth it */
    var buy = onMe.filter(function (e) { return e._d <= 3.5 && person(e) && !e.def.boss; }); if ((buy.length >= 2 || (buy.length && hpS < 0.5 && buy[0]._d <= K.hand)) && p.gold >= C.scattercoin.gold + (hpS < 0.6 || buy.length >= 3 ? 0 : 20) && use('scattercoin', 'scattering coin')) return true;   /* two or more of them coming and not yet all on him: thrown early, it parts them */
    /* the angler. The net: over a knot of two or more once it is near enough to walk to while the net holds (at), which keeps them off him and apart; over one alone only if it is
       worth a net (not something three blows would finish) and is in the hand, where every second of it is gutting, or is a shooter that would otherwise back away.
       The hook: for what stands off and shoots, when nothing loose is in the hand; never for a brute, who is coming anyway. */
    if (g.craftCan('castnet')) { var N = C.castnet, shooter = function (e) { return e.def.ai === 'ranged' || e.def.ai === 'caster'; }, loose = onMe.filter(function (e) { return !e.st.pin; }), bq = null, bn = 0;
      loose.forEach(function (q) { if (q._d > Math.min(N.at, N.range - 0.3) || !g.F.los(p.x, p.y, q.x, q.y)) return; var n = Math.min(N.n3, loose.filter(function (o) { return o === q || (g.dist(o, q) <= N.r && g.F.los(q.x, q.y, o.x, o.y)); }).length); if (n > bn) { bq = q; bn = n; } });
      if (bn >= 2 || (bn === 1 && bq.hp > N.worth[0] + p.lvl * N.worth[1] && (bq._d <= K.hand || (shooter(bq) && !g.craftCan('hookline'))))) { if (use('castnet', 'casting the net')) return true; } }
    if (g.craftCan('hookline') && !close.length) { var H = C.hookline, far = onMe.filter(function (e) { return e._d > 2.5 && e._d <= H.range - 0.3 && (e.def.ai === 'ranged' || e.def.ai === 'caster') && !e.def.boss && !e.def.big && !(e.r > 0.5) && !e.st.pin && g.F.los(p.x, p.y, e.x, e.y) && drag(e, H).d <= H.near + 0.6; })[0];
      if (far) { hookAt = far; hookT = t; if (use('hookline', 'hooking ' + far.def.n)) return true; } }
    return false; };
  /* called when the autoplay has chosen whom to fight (t, the nearest; list: what he can see, nearest first). The angler chooses again: what is in the net cannot come to him,
     so he fights what is loose first, out of the net's reach; then guts what is caught one at a time, standing where only one of them can reach him. With Patience kept he lets
     what is coming come. Returns null (fight t), or { t: whom } and with it perhaps { from: step out of this one's reach } or { x, y: stand here } or { wait: 1 }. */
  g.craftPick = function (list, t) { var p = g.p; if (!p || !g.school || !t || !(knows('castnet') || knows('patience'))) return null; st8();
    var N = C.castnet, tn = now(), shooter = function (e) { return e.def.ai === 'ranged' || e.def.ai === 'caster'; }, rch = function (e) { return (e.def.reach || 1.15) + (e.def.big ? 0.9 : 0) + 0.35; },
      up = list.filter(function (e) { return e.aware >= 2 && !e.st.sleep && g.F.los(p.x, p.y, e.x, e.y); }), netted = up.filter(function (e) { return e.st.pin && e.st.pin.t > 0.6 && !shooter(e); });
    if (netted.length && N.stand && knows('castnet')) { var loose = up.filter(function (e) { return !e.st.pin && e._d < 4; }), inR = netted.filter(function (e) { return e._d <= rch(e); });
      if (loose.length) { if (stepNo > tn + 5) stepNo = -9; if (N.stand >= 2 && inR.length && tn > stepNo && !loose.some(function (e) { return !shooter(e) && e._d <= rch(e) - 0.2 && e.wind > 0; })) { if (tn - stepZ > 0.3 || tn < stepA) stepA = tn; stepZ = tn; if (tn - stepA <= 0.6) return { t: loose[0], from: inR[0] }; stepNo = tn + 4;   /* cornered: he cannot get out of its reach, and does not go on trying */ } return { t: loose[0] }; }
      if (N.stand >= 3 && inR.length !== 1) { var best = null, bd = 3, i, k;
        for (i = 0; i < netted.length && i < 3; i++) { var T = netted[i]; for (k = 0; k < 12; k++) { var a = k * 0.5236, x = T.x + Math.cos(a) * 0.9, y = T.y + Math.sin(a) * 0.9, d = Math.hypot(x - p.x, y - p.y); if (d >= bd || !g.F.free(x, y, 0.32) || !g.F.los(x, y, T.x, T.y)) continue;
          if (netted.some(function (o) { return o !== T && Math.hypot(o.x - x, o.y - y) <= rch(o) + 0.1; })) continue; best = { t: T, x: x, y: y }; bd = d; } }
        if (best) return bd < 0.3 ? { t: best.t } : best; }
      if (inR.length && netted.indexOf(t) < 0) return { t: inR[0] };
      return null; }
    /* Patience: what is coming on its own feet is waited for, a second or two; what does not come is gone to */
    if (C.patience.wait && on('patience') && !shooter(t) && t.aware >= 2 && !t.st.sleep && !t.st.pin && !t.st.held && !t.st.fear && t._d > 1.5 && t._d < 7 && g.F.los(p.x, p.y, t.x, t.y) && !up.some(shooter) && !(g.spells || []).some(function (q) { return !q.tech; })) {
      if (waitFor !== t || tn - waitT > 6 || tn < waitT) { waitFor = t; waitT = tn; waitD = t._d; }
      if (tn - waitT < 0.8 || t._d < waitD - 0.6 * (tn - waitT)) return { t: t, wait: 1 }; }
    return null; };
  /* called when nothing is near: vigils taken up, the aspect lit, a shield put on the arm. Returns true if it did something. */
  g.craftAutoIdle = function () { var p = g.p; if (!p || p.act || !g.school || !(g.auto && g.auto.on)) return false; st8();
    var want = D.CRAFT_LIST.filter(function (c) { return c.kind === 'vigil' && knows(c.id); }), own = trade(), i;
    want.sort(function (a, b) { return (b.cls === own) - (a.cls === own) || (a.res || K.res) - (b.res || K.res); });
    /* a caster keeps one vigil at most: the rest of his Focus is his weapon */
    var cap = g.spells && g.spells.some(function (s) { return !s.tech && !s.cantrip && !s.hp && s.fp > 0; }) ? 0.45 : 0.85;
    /* the rogue and the dark. Dark's Own does nothing for a man carrying a light, and nothing where the place is lit. Where it is dark enough for it he puts his light away and keeps the vigil
       (he sees less far and finds less, is seen from half as far, and some blows miss him); where it is not, he lets it go and has the Focus back. */
    if (knows('darksown')) { var deep = (g.darkness ? g.darkness() : 0) >= C.darksown.dim[0], lt = p.eq.offhand && p.eq.offhand.lit && D.ITEMS[p.eq.offhand.k].light ? p.eq.offhand : null;
      if (deep && own === 'rogue' && g.auto) g.auto.lightNo = now() + 20;   /* src/light.js lights what he carries when it is dark, unless it is told to leave that a while */
      if (deep && lt && own === 'rogue' && !(lt.buc < 0) && g.equip(lt)) { if (g.auto) g.auto.state = 'putting his light away'; return true; }
      if (!deep && p.vig.darksown && toggle(C.darksown)) return true; }
    for (i = 0; i < want.length; i++) { var c = want[i]; if (p.vig[c.id]) continue; if (c.id === 'retinue' && !(g.allies || []).some(function (a) { return !a.dead && a !== p.mount; })) continue; if (c.id === 'darksown' && (p.d.light > 0 || !((g.darkness ? g.darkness() : 0) >= C.darksown.dim[0]))) continue; if (share() + (c.res || K.res) > cap + 0.0001) continue; if (toggle(c)) { if (g.auto) g.auto.state = 'taking up the ' + c.n; return true; } }
    if (p.vig.retinue && !(g.allies || []).some(function (a) { return !a.dead && a !== p.mount; })) { if (toggle(C.retinue)) return true; }
    if (!p.imbue) { var asp = ['burning', 'frozen', 'shocking', 'toxic'].filter(function (q) { return g.skill(q) > 0; }).sort(function (a, b) { return g.skill(b) - g.skill(a); })[0]; if (asp && p.d.maxFp >= 6) { p.imbue = asp; p.imbueLit = 1; if (g.relook) g.relook(); return false; } }
    if (knows('shieldwork') && !(p.eq.offhand && D.ITEMS[p.eq.offhand.k].slot === 'shield')) { var wdd = g.weaponDef(), sh = p.inv.filter(function (q) { var d = D.ITEMS[q.k]; return d && d.slot === 'shield' && !(q.bknown && q.buc < 0) && q !== p.eq.offhand; }).sort(function (a, b) { return (D.ITEMS[b.k].ac || 0) - (D.ITEMS[a.k].ac || 0); })[0];
      if (sh && !wdd.two && !wdd.ranged && !(p.eq.offhand && p.eq.offhand.bknown && p.eq.offhand.buc < 0) && !(p.cx.shNo > now())) { if (g.equipTo ? g.equipTo(sh, 'offhand') : g.equip(sh)) { if (g.auto) g.auto.state = 'strapping on a shield'; return true; } p.cx.shNo = now() + 60;   /* it would not go on (irons, a curse found out, the wrong size): not tried again, and not said again, every moment he stands idle */ } }
    return false; };

  // ------------------------------------------------------------------ the start
  /* The fighter's buckler. The kit list always named it; the rule that kits are bare dropped every shield. It goes in his pack: the off hand
     holds the torch, and whether to see or to be shielded is his to choose. */
  var bg0 = g.start; if (bg0) g.start = function () { var r = bg0.apply(g, arguments); try { var p = g.p; if (p && g.school) { st8(); if (g.school.id === 'melee' && !K.off && !p.inv.some(function (q) { return D.ITEMS[q.k] && D.ITEMS[q.k].slot === 'shield'; })) { var b = g.mkItem('buckler', { buc: 0 }); b.buc = 0; b.ench = 0; b.bknown = true; b.id = true; g.give(b, true); } g.recalc(); } } catch (e) { COY.craftError = COY.craftError || e; } return r; };
})(typeof window !== 'undefined' ? window : globalThis);
