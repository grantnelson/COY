/* CRIMES OF YORE: v0.26. The armoury. Some two hundred base items: blades, hafts, bows and whips, body armour from padded cloth to
   Maximilian plate, helms, gloves, boots, belts (a slot of their own), shields, cloaks, and plain rings and necklaces. These are bases,
   as in Diablo: what turns up is one of these, of some quality (rusted to masterwork), and the old rarity roll still lays magic on top.

   Where things turn up: every base has places it belongs (D.ARMS.WH), and every area has the places it is (D.ARMS.PLACE). A base is
   commoner where it belongs, and foreign work (the far east, the south) is rare outside the markets, palaces and treasure rooms that would
   hold it. A base fades in as the road reaches its depth, and the old crude things grow scarce deep down. Now and then, with luck, a find is
   from deeper than you are. What a creature drops leans to what its kind would carry.

   The rules that changed with it: a cursed thing can be put down, sold to no one, left in a chest or thrown away; only once it is worn or
   wielded does it bind. And a weapon is thrown from the hand: it is taken up first, so a cursed one welds there instead of flying. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data, g = COY.game; if (!g || !g.mkItem || !g.lootify) return;
  var AR = D.ARMS = { WH: { g: 'the gaol', l: 'the legion', c: 'court', m: 'soldiers', s: 'smiths', w: 'the wild', t: 'the town', r: 'temples', n: 'the north', e: 'the far east', h: 'the south' },
    /* each area, the places it is. f: foreign goods are found here */
    PLACE: { cells: 'g', torture: 'g', closet: 'gt', tunnel: 'gw', pit: 'gw', lab: 'gs', overseer: 'gl', cellar: 'gt', k_halls: 'cl', fancy: 'cl', royal: 'c', throne: 'clf', trove: 'crf',
      b_halls: 'm', arsenal: 'msf', fields: 'mw', workshop: 's', passage: 'w', chamber: 'w', pitch: 'w', canyon: 'w', temple: 'r', encamp: 'wm', den: 'w', goblin: 'w', dwarf: 's',
      grassy: 'wt', street: 't', alley: 't', market: 'tf', merchant: 'tf', cafe: 'tf', bank: 'tcf', moat: 'tm', hedge: 'cw', plantation: 'wt', shanty: 'tw', hills: 'wn', forest: 'w', summer: 'cf',
      s_plantation: 'wn', s_shanty: 'tn', s_hills: 'wn', s_forest: 'wn', winter: 'cfn' },
    /* a creature, the places its gear comes from */
    KIN: { jailer: 'g', torturer: 'gr', thrall: 'g', legionary: 'l', centurion: 'l', pilum: 'l', halberdier: 'cm', royalguard: 'c', palaceguard: 'c', sentinel: 'c', courtmage: 'c', manatarms: 'm', sergeant: 'm',
      arbalist: 'm', sellsword: 'mt', watchman: 'tm', cutpurse: 't', radsmuggler: 't', taxman: 't', banditfoe: 'wt', outrider: 'wm', ranger: 'w', orc: 'w', orcbrute: 'w', orcshaman: 'w', goblin: 'w', gobshaman: 'w',
      kobold: 'w', koboldslinger: 'w', troll: 'w', cromagnon: 'w', cavepainter: 'w', hillgiant: 'wn', yeti: 'n', frostelf: 'cn', highelf: 'c', darkelf: 'ct', woodelf: 'w', dwarf: 's', dwarfsmith: 's', gnometinker: 's',
      skelknight: 'rc', skeleton: 'r', skelarcher: 'r', lich: 'r', inquisitor: 'r', vampire: 'c', vampiress: 'c', succubus: 'c', incubus: 'c', minotaur: 'w' },
    belong: 2.6, foreign: 0.3, other: 0.85, fade: 3, prime: 10, primeMul: 1.6, oldK: 6, oldMin: 0.15,
    lucky: { p: 0.06, luck: 0.006, add: [3, 7] },   /* v0.28: a little likelier, now that a lucky find is always from deeper */
    /* quality: [battered, crude, fine, masterwork] chances at item level 0, and how they move per item level */
    qual: { at0: [0.09, 0.15, 0.07, 0.012], per: [-0.0025, -0.003, 0.003, 0.0012], min: [0.02, 0.05, 0.07, 0.012], max: [0.09, 0.15, 0.17, 0.05] },
    QW: { metal: 'rusted', leather: 'cracked', cloth: 'moth-eaten', wood: 'split', bone: 'split' },
    belt: 'belt', bases: [] };

  // ------------------------------------------------------------------ the catalogue
  function cost(tier, base) { return Math.round(base + tier * 8); }
  function add(id, cls, n, o) { o.id = id; o.k = id; o.cls = cls; o.n = n; if (o.p === undefined) o.p = 3; if (o.w === undefined) o.w = 1; if (o.tier === undefined) o.tier = 0; o.base = 1; D.ITEMS[id] = o; AR.bases.push(id); return o; }
  /* a weapon: [lo, hi] harm, kind, reach, swing seconds, weight, depth, how common, where it belongs, extras */
  function W(id, n, lo, hi, dt, reach, t, w, tier, p, wh, x) { x = x || {}; var o = { dmg: [lo, hi], dt: dt, reach: reach, t: t, w: w, tier: tier, p: p, wh: wh, cost: cost(tier, x.two ? 22 : 10), mat: x.mat || (dt === 'blunt' && /club|cudgel|staff/.test(id) ? 'wood' : 'metal') }; for (var k in x) o[k] = x[k]; if (!o.trait) o.trait = trait(o); return add(id, 'weapon', n, o); }
  /* armour: slot, armour, weight, depth, how common, where it belongs, extras */
  function A(id, n, slot, ac, w, tier, p, wh, x) { x = x || {}; var o = { slot: slot, ac: ac, w: w, tier: tier, p: p, wh: wh, cost: Math.round(6 + ac * ac * 8 + tier * 6) }; for (var k in x) o[k] = x[k]; if (!o.mat) o.mat = slot === 'body' ? 'metal' : 'leather'; return add(id, 'armor', n, o); }
  /* a plain ring or necklace: what it gives just by being worn */
  function J(id, n, cls, tier, p, wh, imp, x) { var o = { plain: 1, imp: imp, tier: tier, p: p, wh: wh, cost: 30 + tier * 9, w: 0.1 }; for (var k in x || {}) o[k] = x[k]; return add(id, cls, n, o); }
  function trait(o) { var s = []; if (o.two) s.push('Two hands'); if (o.reach >= 1.85) s.push('long reach'); else if (o.reach <= 1.0 && !o.ranged) s.push('close work'); if (o.t <= 0.36) s.push('very quick'); else if (o.t <= 0.45) s.push('quick'); else if (o.t >= 0.86) s.push('slow');
    if (o.finesse) s.push('strikes with Acuity'); if (o.pen) s.push('pierces armour'); if (o.crit) s.push('keen: more critical blows'); if (o.bleed) s.push('opens wounds'); if (o.stagger >= 0.15) s.push('staggers'); if (o.cleave) s.push('catches more foes'); if (o.guard) s.push('+' + o.guard + ' armour in the hand'); if (o.sneak) s.push('cruel to the unaware'); if (o.bane) s.push('bane of ' + o.bane + 's'); if (o.thrown) s.push('can be thrown');
    var t = s.join(', '); return t.charAt(0).toUpperCase() + t.slice(1) + '.'; }

  // knives
  W('bootknife', 'boot knife', 2, 5, 'pierce', 0.95, 0.3, 0.5, 0, 5, 'gt', { finesse: 1, sneak: 0.75, thrown: 1 });
  W('bcleaver', "butcher's cleaver", 4, 8, 'slash', 1.0, 0.5, 2, 1, 4, 'gtw', { bane: 'beast' });
  W('sickle', 'sickle', 3, 7, 'slash', 1.1, 0.45, 1, 1, 3, 'w');
  W('kukri', 'kukri', 3, 8, 'slash', 1.0, 0.4, 1.5, 3, 4, 'wh', { bane: 'beast' });
  W('sai', 'sai', 2, 6, 'blunt', 1.0, 0.36, 1, 5, 3, 'e', { finesse: 1, guard: 1 });
  W('tanto', 'tanto', 3, 7, 'pierce', 1.0, 0.34, 1, 6, 3, 'e', { finesse: 1, sneak: 0.5, pen: 0.3 });
  W('kris', 'kris', 3, 7, 'pierce', 1.0, 0.35, 1, 7, 3, 'eh', { finesse: 1, bleed: 0.15 });
  W('stiletto', 'stiletto', 2, 6, 'pierce', 1.0, 0.32, 0.5, 7, 3, 'ct', { finesse: 1, sneak: 0.5, pen: 0.35 });
  W('rondel', 'rondel dagger', 3, 6, 'pierce', 1.0, 0.34, 1, 10, 3, 'm', { finesse: 1, pen: 0.4 });
  // clubs, maces, hammers, flails
  W('cudgel', 'cudgel', 3, 7, 'blunt', 1.1, 0.46, 2, 0, 6, 'gt', { stagger: 0.12, mat: 'wood' });
  W('spikedclub', 'spiked club', 4, 9, 'blunt', 1.2, 0.54, 3, 1, 5, 'gw', { stagger: 0.12, bleed: 0.08, mat: 'wood' });
  W('spikedmace', 'spiked mace', 4, 10, 'blunt', 1.2, 0.6, 4, 5, 4, 'mr', { bleed: 0.1 });
  W('flangedmace', 'flanged mace', 4, 10, 'blunt', 1.2, 0.6, 4, 6, 4, 'mrc', { pen: 0.3 });
  W('flail', 'flail', 4, 12, 'blunt', 1.4, 0.68, 5, 7, 4, 'mr', { pen: 0.2, stagger: 0.15, trait: 'The chain whips round a guard: pierces armour, staggers.' });
  W('morningstar', 'morningstar', 5, 12, 'blunt', 1.3, 0.66, 5, 8, 4, 'mrw', { stagger: 0.15, bleed: 0.06 });
  W('warpick', 'war pick', 4, 11, 'pierce', 1.2, 0.62, 4, 10, 3, 'ms', { pen: 0.45 });
  W('becdecorbin', 'bec de corbin', 6, 14, 'pierce', 2.0, 0.86, 7, 12, 3, 'cm', { two: 1, pen: 0.4 });
  W('warflail', 'war flail', 6, 15, 'blunt', 1.7, 0.9, 6, 13, 3, 'wm', { two: 1, stagger: 0.2, cleave: 1 });
  W('maul', 'maul', 8, 17, 'blunt', 1.4, 1.0, 9, 14, 3, 'ms', { two: 1, stagger: 0.3 });
  W('lucerne', 'lucerne hammer', 7, 15, 'blunt', 2.0, 0.88, 8, 16, 3, 'm', { two: 1, stagger: 0.2, pen: 0.2 });
  W('shodstaff', 'iron-shod staff', 4, 9, 'blunt', 1.7, 0.55, 4, 6, 3, 'wr', { two: 1, guard: 1, mat: 'wood' });
  // swords
  W('armingsword', 'arming sword', 4, 9, 'slash', 1.4, 0.52, 3, 3, 5, 'm');
  W('cutlass', 'cutlass', 4, 9, 'slash', 1.2, 0.48, 2.5, 3, 4, 't');
  W('falchion', 'falchion', 5, 11, 'slash', 1.2, 0.58, 3, 4, 4, 'mg');
  W('messer', 'messer', 4, 10, 'slash', 1.3, 0.55, 3, 4, 3, 'tw');
  W('gladius', 'gladius', 4, 8, 'pierce', 1.15, 0.42, 2, 4, 4, 'l');
  W('spadroon', 'spadroon', 3, 8, 'pierce', 1.4, 0.42, 2, 4, 3, 'ct', { finesse: 1 });
  W('scimitar', 'scimitar', 4, 10, 'slash', 1.3, 0.5, 3, 5, 4, 'h', { crit: 0.03 });
  W('backsword', 'back sword', 4, 10, 'slash', 1.4, 0.52, 3, 6, 4, 'mt');
  W('vikingsword', 'viking sword', 4, 11, 'slash', 1.4, 0.55, 3, 7, 4, 'nw');
  W('spatha', 'spatha', 4, 10, 'slash', 1.5, 0.55, 3, 8, 3, 'l');
  W('sabre', 'sabre', 4, 10, 'slash', 1.4, 0.48, 2.5, 8, 3, 'cm', { crit: 0.03 });
  W('wakizashi', 'wakizashi', 4, 9, 'slash', 1.2, 0.42, 2, 8, 3, 'e', { crit: 0.04 });
  W('tulwar', 'tulwar', 5, 11, 'slash', 1.3, 0.52, 3, 9, 3, 'h');
  W('rapier', 'rapier', 3, 10, 'pierce', 1.6, 0.42, 2, 9, 3, 'c', { finesse: 1, crit: 0.05 });
  W('bastardsword', 'bastard sword', 5, 12, 'slash', 1.55, 0.6, 4, 9, 4, 'mc');
  W('broadsword', 'basket-hilted broadsword', 4, 11, 'slash', 1.4, 0.54, 4, 10, 3, 'nm', { guard: 1 });
  W('khopesh', 'khopesh', 4, 11, 'slash', 1.2, 0.55, 3, 10, 2, 'hr');
  W('shamshir', 'shamshir', 5, 11, 'slash', 1.35, 0.5, 3, 11, 3, 'h', { crit: 0.05 });
  W('estoc', 'estoc', 5, 12, 'pierce', 1.7, 0.62, 4, 11, 3, 'cm', { pen: 0.4 });
  W('schiavona', 'schiavona', 5, 11, 'slash', 1.4, 0.54, 4, 13, 3, 'cm', { guard: 1 });
  W('katana', 'katana', 5, 13, 'slash', 1.5, 0.52, 3, 14, 3, 'e', { two: 1, crit: 0.06 });
  W('kilij', 'kilij', 6, 12, 'slash', 1.4, 0.54, 3, 15, 3, 'h', { crit: 0.04, bleed: 0.05 });
  W('claymore', 'claymore', 8, 17, 'slash', 1.75, 0.86, 7, 16, 3, 'nm', { two: 1 });
  W('flamberge', 'flamberge', 8, 18, 'slash', 1.8, 0.9, 7, 20, 2, 'cm', { two: 1, bleed: 0.12 });
  W('zweihander', 'zweihander', 9, 19, 'slash', 1.9, 0.95, 8, 22, 2, 'm', { two: 1, cleave: 1 });
  // axes and blades on poles
  W('hatchet', 'hatchet', 3, 8, 'slash', 1.0, 0.48, 2, 0, 5, 'wg', { thrown: 1 });
  W('beardedaxe', 'bearded axe', 5, 12, 'slash', 1.35, 0.64, 4, 6, 4, 'nw');
  W('scythe', 'scythe', 6, 15, 'slash', 1.9, 0.88, 5, 6, 3, 'w', { two: 1, cleave: 1 });
  W('halberd', 'halberd', 7, 15, 'slash', 2.1, 0.9, 7, 10, 3, 'cm', { two: 1 });
  W('glaive', 'glaive', 6, 14, 'slash', 2.0, 0.85, 6, 12, 3, 'm', { two: 1 });
  W('naginata', 'naginata', 6, 14, 'slash', 2.0, 0.8, 5, 12, 3, 'e', { two: 1 });
  W('bardiche', 'bardiche', 8, 16, 'slash', 1.9, 0.9, 7, 13, 3, 'nm', { two: 1 });
  W('daneaxe', 'dane axe', 8, 17, 'slash', 1.8, 0.92, 7, 14, 3, 'n', { two: 1 });
  W('pollaxe', 'pollaxe', 7, 15, 'pierce', 1.9, 0.88, 7, 18, 3, 'cm', { two: 1, pen: 0.3 });
  // spears
  W('javelin', 'javelin', 3, 8, 'pierce', 1.8, 0.55, 2, 2, 4, 'wl', { thrown: 1 });
  W('pilum', 'pilum', 4, 10, 'pierce', 1.9, 0.66, 3, 4, 3, 'l', { thrown: 1, pen: 0.3 });
  W('wingedspear', 'winged spear', 5, 11, 'pierce', 2.1, 0.66, 3, 7, 3, 'nwm', { bane: 'beast' });
  W('yari', 'yari', 4, 10, 'pierce', 2.2, 0.6, 3, 9, 3, 'e', { two: 1 });
  W('trident', 'trident', 4, 11, 'pierce', 1.9, 0.66, 4, 11, 2, 'tr');
  W('partisan', 'partisan', 6, 13, 'pierce', 2.1, 0.76, 5, 15, 3, 'c', { two: 1 });
  // bows
  W('shortbow', 'short bow', 2, 7, 'pierce', 0, 0.55, 1.5, 0, 4, 'w', { ranged: 'arrow', two: 1, mat: 'wood', trait: 'Light and quick to draw. Weak with an enemy on top of you.' });
  W('longbow', 'longbow', 4, 11, 'pierce', 0, 0.8, 2, 10, 3, 'wm', { ranged: 'arrow', two: 1, mat: 'wood', trait: 'Hits hard at a distance. Slow to draw; weak with an enemy on top of you.' });
  W('compbow', 'composite bow', 4, 10, 'pierce', 0, 0.64, 2, 12, 3, 'eh', { ranged: 'arrow', two: 1, mat: 'wood', trait: 'Horn, wood and sinew: strong and quick. Weak with an enemy on top of you.' });
  W('arbalest', 'arbalest', 8, 16, 'pierce', 0, 1.3, 7, 16, 2, 'm', { ranged: 'bolt', two: 1, trait: 'A steel bow on a stock: the hardest hitting thing you can carry, and the slowest.' });
  // whips
  W('scourge', 'scourge', 3, 7, 'slash', 1.6, 0.5, 1, 4, 2, 'gr', { bleed: 0.15, mat: 'leather' });

  // body armour. cloth and leather
  A('padded', 'padded armour', 'body', 1, 3, 0, 5, 'gm', { warm: 3, mat: 'cloth' });
  A('quilted', 'quilted armour', 'body', 1, 3, 0, 5, 'gt', { warm: 4, mat: 'cloth' });
  A('gambeson', 'gambeson', 'body', 2, 5, 1, 5, 'm', { warm: 5, mat: 'cloth' });
  A('aketon', 'aketon', 'body', 2, 4, 2, 4, 'mc', { warm: 3, mat: 'cloth' });
  A('subarmalis', 'subarmalis', 'body', 1, 3, 2, 3, 'l', { warm: 2, mat: 'cloth' });
  A('pourpoint', 'pourpoint', 'body', 2, 4, 5, 3, 'c', { cha: 1, mat: 'cloth' });
  A('linothorax', 'linothorax', 'body', 2, 3, 6, 3, 'lh', { mat: 'cloth' });
  A('doublet', 'doublet of defence', 'body', 2, 4, 7, 3, 'c', { cha: 1, stealth: 0.05, mat: 'cloth' });
  A('buffcoat', 'buff coat', 'body', 2, 5, 8, 3, 'mt', { warm: 4, mat: 'leather' });
  A('paper', 'paper armour', 'body', 2, 2, 10, 2, 'e', { stealth: 0.1, mat: 'cloth' });
  A('leatherarm', 'leather armour', 'body', 2, 5, 1, 5, 'mw', { mat: 'leather' });
  A('hardleather', 'hardened leather', 'body', 3, 6, 4, 4, 'mw', { mat: 'leather' });
  A('studded', 'studded leather', 'body', 3, 7, 6, 4, 'tm', { mat: 'leather' });
  A('cuirbouilli', 'cuir bouilli', 'body', 3, 5, 9, 3, 'c', { mat: 'leather' });
  // mail
  A('ringmail', 'ring mail', 'body', 3, 9, 3, 4, 'mw', { noisy: 1 });
  A('haubergeon', 'chain haubergeon', 'body', 3, 7, 4, 4, 'm', { noisy: 1 });
  A('byrnie', 'byrnie', 'body', 3, 8, 5, 3, 'n', { noisy: 1 });
  A('hamata', 'lorica hamata', 'body', 4, 10, 5, 3, 'l', { noisy: 1 });
  A('chainmail', 'chain mail', 'body', 4, 10, 7, 4, 'm', { noisy: 1 });
  A('jazeraint', 'jazeraint', 'body', 4, 8, 11, 3, 'h', {});
  A('greathauberk', 'great hauberk', 'body', 5, 13, 12, 3, 'mc', { noisy: 1 });
  A('kuyak', 'kuyak', 'body', 4, 9, 12, 3, 'n', {});
  A('kazarghand', 'kazar-ghand', 'body', 4, 9, 13, 2, 'h', { warm: 3 });
  A('kalantar', 'kalantar', 'body', 5, 11, 15, 2, 'h', { noisy: 1 });
  // scale and lamellar
  A('scalemail', 'scale mail', 'body', 4, 11, 6, 4, 'mw', { noisy: 1 });
  A('squamata', 'lorica squamata', 'body', 4, 10, 8, 3, 'l', { noisy: 1 });
  A('lamellar', 'lamellar armour', 'body', 4, 10, 9, 3, 'en', { noisy: 1 });
  A('haramaki', 'haramaki', 'body', 3, 6, 9, 3, 'e', {});
  A('kikko', 'kikko', 'body', 4, 8, 11, 2, 'e', {});
  A('domaru', 'do-maru', 'body', 5, 11, 13, 2, 'e', { noisy: 1 });
  A('cataphract', 'cataphract scale', 'body', 6, 16, 18, 2, 'hc', { noisy: 2 });
  A('oyoroi', 'o-yoroi', 'body', 6, 15, 19, 2, 'e', { noisy: 2 });
  A('toseigusoku', 'tosei-gusoku', 'body', 6, 13, 23, 2, 'e', { noisy: 1 });
  // plates
  A('jackplates', 'jack of plates', 'body', 4, 9, 7, 3, 'mt', {});
  A('brigandine', 'brigandine', 'body', 4, 9, 8, 4, 'm', {});
  A('cuirass', 'cuirass', 'body', 4, 9, 9, 3, 'cm', { noisy: 1 });
  A('coatplates', 'coat of plates', 'body', 5, 12, 10, 3, 'm', { noisy: 1 });
  A('segmentata', 'lorica segmentata', 'body', 5, 12, 10, 3, 'l', { noisy: 1 });
  A('splint', 'splint mail', 'body', 5, 13, 11, 3, 'm', { noisy: 1 });
  A('chilkapta', 'chilkapta', 'body', 4, 9, 12, 2, 'h', {});
  A('banded', 'banded mail', 'body', 5, 14, 12, 3, 'm', { noisy: 2 });
  A('fauld', 'fauld and cuirass', 'body', 5, 11, 12, 3, 'cm', { noisy: 1 });
  A('chaharaina', 'chahar-aina', 'body', 5, 11, 14, 2, 'h', { noisy: 1 });
  A('mirror', 'mirror armour', 'body', 5, 12, 16, 2, 'he', { noisy: 1 });
  A('fieldplate', 'field plate', 'body', 6, 16, 17, 2, 'm', { noisy: 2 });
  A('fullplate', 'full plate harness', 'body', 7, 17, 20, 2, 'cm', { noisy: 2 });
  A('milanese', 'Milanese harness', 'body', 7, 15, 22, 2, 'c', { noisy: 1 });
  A('gothic', 'Gothic plate', 'body', 7, 14, 25, 2, 'c', { noisy: 1 });
  A('maximilian', 'Maximilian plate', 'body', 7, 13, 28, 1, 'c', { noisy: 1, cha: 1 });
  // helms
  A('skullcap', 'iron skullcap', 'head', 1, 1, 0, 5, 'gm', { mat: 'metal' });
  A('coif', 'mail coif', 'head', 1, 2, 3, 4, 'm', { mat: 'metal' });
  A('kettlehat', 'kettle hat', 'head', 2, 3, 4, 4, 'm', { mat: 'metal' });
  A('nasalhelm', 'nasal helm', 'head', 2, 3, 4, 4, 'n', { mat: 'metal' });
  A('galea', 'galea', 'head', 2, 3, 4, 3, 'l', { mat: 'metal' });
  A('spangenhelm', 'spangenhelm', 'head', 2, 3, 6, 3, 'nw', { mat: 'metal' });
  A('bonehelm', 'bone helm', 'head', 2, 2, 6, 2, 'w', { mat: 'bone' });
  A('barbute', 'barbute', 'head', 2, 3, 8, 3, 'c', { mat: 'metal' });
  A('circlet', 'circlet', 'head', 0, 0.5, 8, 2, 'c', { focus: 8, cha: 1, mat: 'metal' });
  A('hornedhelm', 'horned helm', 'head', 2, 4, 9, 2, 'n', { mat: 'metal' });
  A('sallet', 'sallet', 'head', 2, 3, 10, 3, 'm', { mat: 'metal' });
  A('turbanhelm', 'turban helm', 'head', 2, 3, 10, 2, 'h', { mat: 'metal' });
  A('morion', 'morion', 'head', 2, 3, 11, 3, 'tm', { mat: 'metal' });
  A('kabuto', 'kabuto', 'head', 2, 3, 12, 2, 'e', { mat: 'metal' });
  A('bascinet', 'bascinet', 'head', 3, 4, 12, 3, 'mc', { mat: 'metal' });
  A('greathelm', 'great helm', 'head', 3, 5, 14, 3, 'cm', { mat: 'metal' });
  A('armet', 'armet', 'head', 3, 4, 18, 2, 'c', { mat: 'metal' });
  A('closehelm', 'close helm', 'head', 3, 4, 22, 2, 'c', { mat: 'metal' });
  // gloves
  A('wraps', 'hand wraps', 'hands', 0, 0.2, 0, 4, 'gw', { imp: { aspd: 3 }, mat: 'cloth' });
  A('heavygloves', 'heavy gloves', 'hands', 1, 1, 2, 4, 'mw', { warm: 2 });
  A('bracers', 'leather bracers', 'hands', 1, 1, 3, 3, 'w', {});
  A('vambraces', 'vambraces', 'hands', 1, 1.5, 5, 3, 'ml', { mat: 'metal' });
  A('silkgloves', 'silk gloves', 'hands', 0, 0.2, 6, 2, 'c', { cha: 1, focus: 4, mat: 'cloth' });
  A('chainmitts', 'chain mitts', 'hands', 1, 1.5, 6, 3, 'm', { mat: 'metal' });
  A('lobster', 'lobster gauntlets', 'hands', 2, 2, 11, 2, 'm', { mat: 'metal' });
  A('kote', 'kote', 'hands', 2, 1, 12, 2, 'e', { mat: 'cloth' });
  A('hourglass', 'hourglass gauntlets', 'hands', 2, 2, 13, 2, 'cm', { mat: 'metal' });
  A('plategaunt', 'plate gauntlets', 'hands', 2, 2, 20, 2, 'c', { mat: 'metal', imp: { crit: 2 } });
  // boots
  A('sandals', 'sandals', 'feet', 0, 0.5, 0, 4, 'gt', { stealth: 0.05 });
  A('heavyboots', 'heavy boots', 'feet', 1, 2, 2, 4, 'mw', { warm: 3 });
  A('caligae', 'caligae', 'feet', 1, 1.5, 4, 3, 'l', {});
  A('softboots', 'soft boots', 'feet', 1, 1, 5, 3, 't', { stealth: 0.08 });
  A('ridingboots', 'riding boots', 'feet', 1, 2, 6, 3, 'cm', {});
  A('furboots', 'fur boots', 'feet', 1, 2, 8, 3, 'n', { warm: 6 });
  A('poulaines', 'poulaines', 'feet', 1, 1, 8, 2, 'c', { cha: 1 });
  A('chainboots', 'chain boots', 'feet', 2, 3, 9, 3, 'm', { noisy: 1, mat: 'metal' });
  A('greaves', 'greaves', 'feet', 2, 3, 10, 3, 'ml', { mat: 'metal' });
  A('sabatons', 'sabatons', 'feet', 2, 3, 18, 2, 'c', { noisy: 1, mat: 'metal', warm: 2 });
  // belts: a slot of their own. A belt carries: what it adds to how much you can bear
  A('ropebelt', 'rope belt', 'belt', 0, 0.2, 0, 4, 'gw', { carry: 4, mat: 'cloth' });
  A('leatherbelt', 'leather belt', 'belt', 0, 0.5, 0, 5, 'mt', { carry: 6 });
  A('sash', 'silk sash', 'belt', 0, 0.2, 2, 3, 'ct', { carry: 3, cha: 1, mat: 'cloth' });
  A('baldric', 'baldric', 'belt', 0, 0.6, 3, 3, 'm', { carry: 6 });
  A('cingulum', 'cingulum', 'belt', 1, 1, 4, 3, 'l', { carry: 5 });
  A('studdedbelt', 'studded belt', 'belt', 1, 1, 5, 3, 'tw', { carry: 6 });
  A('heavybelt', 'heavy belt', 'belt', 1, 1.5, 7, 3, 'm', { carry: 9 });
  A('girdle', 'mail girdle', 'belt', 1, 2, 10, 2, 'mc', { carry: 8, mat: 'metal' });
  A('warbelt', 'war belt', 'belt', 1, 2, 13, 2, 'm', { carry: 12 });
  A('platebelt', 'plated belt', 'belt', 1, 3, 17, 2, 'c', { carry: 10, mat: 'metal' });
  // shields
  A('targe', 'targe', 'shield', 1, 2, 2, 3, 'n', { mat: 'wood' });
  A('parma', 'parma', 'shield', 1, 2, 3, 3, 'l', { mat: 'wood' });
  A('roundshield', 'round shield', 'shield', 2, 4, 3, 4, 'nw', { mat: 'wood' });
  A('scutum', 'scutum', 'shield', 3, 7, 5, 3, 'l', { mat: 'wood' });
  A('heater', 'heater shield', 'shield', 2, 4, 6, 4, 'mc', { mat: 'wood' });
  A('dhal', 'dhal', 'shield', 2, 3, 10, 2, 'h', { mat: 'leather' });
  A('towershield', 'tower shield', 'shield', 4, 11, 12, 2, 'm', { noisy: 1, mat: 'wood' });
  A('pavise', 'pavise', 'shield', 4, 10, 14, 2, 'm', { noisy: 1, mat: 'wood' });
  // cloaks
  A('cape', 'short cape', 'cloak', 0, 1, 2, 3, 'c', { cha: 1, stealth: 0.05, mat: 'cloth' });
  A('oilskin', 'oilskin cloak', 'cloak', 1, 2, 4, 3, 'tw', { warm: 4, mat: 'cloth' });
  A('mantle', 'velvet mantle', 'cloak', 1, 2, 6, 3, 'c', { cha: 1, warm: 3, mat: 'cloth' });
  A('surcoat', 'surcoat', 'cloak', 1, 1.5, 8, 3, 'm', { mat: 'cloth' });
  A('wolfcloak', 'wolfskin cloak', 'cloak', 1, 3, 12, 2, 'n', { warm: 10 });
  // plain rings and necklaces: no hidden power, only what the work itself gives
  J('ironband', 'iron band', 'ring', 0, 3, 'gm', { hp: 5 });
  J('copperband', 'copper band', 'ring', 0, 3, 't', { warm: 3 });
  J('bonering', 'bone ring', 'ring', 2, 3, 'w', { fp: 5 });
  J('silverring', 'silver band', 'ring', 4, 3, 'ct', { fp: 10 });
  J('signet', 'signet ring', 'ring', 5, 2, 'c', { cha: 1 });
  J('blackring', 'black iron ring', 'ring', 6, 2, 't', { stealth: 5 });
  J('garnetring', 'garnet ring', 'ring', 7, 2, 'c', { crit: 2 });
  J('thumbring', "archer's thumb ring", 'ring', 9, 2, 'eh', { aspd: 3 });
  J('goldring', 'gold ring', 'ring', 9, 2, 'c', { hp: 15 });
  J('jadering', 'jade ring', 'ring', 10, 2, 'e', { regen: 1 });
  J('toothcord', 'cord of teeth', 'amulet', 0, 3, 'w', { hp: 5 });
  J('beads', 'string of beads', 'amulet', 1, 3, 'tr', { fp: 5 });
  J('choker', 'velvet choker', 'amulet', 3, 2, 'ct', { cha: 1 });
  J('silverchain', 'silver chain', 'amulet', 4, 2, 'c', { fp: 10 });
  J('bonefetish', 'bone fetish', 'amulet', 5, 2, 'w', { crit: 2 });
  J('torc', 'iron torc', 'amulet', 6, 2, 'n', { hp: 15 });
  J('reliquary', 'reliquary', 'amulet', 8, 2, 'r', { regen: 1 });
  J('goldchain', 'gold chain', 'amulet', 9, 2, 'c', { cha: 1, hp: 10 });
  // the classes as a whole: jewellery a little commoner, so the hidden rings are as common as they were
  D.CLASS_W.ring = 3.6; D.CLASS_W.amulet = 1.5;
  // the old things get a material, so their quality can be named
  Object.keys(D.ITEMS).forEach(function (k) { var d = D.ITEMS[k]; if (d.mat || (d.cls !== 'weapon' && d.cls !== 'armor')) return; d.mat = d.cls === 'weapon' ? (/club|staff|bow|sling|rod/.test(k) ? 'wood' : 'metal') : /rags|robe|silks|coat|cloak|hat|wrap|cultrobe/.test(k) ? 'cloth' : /leather|harness|corset|gloves|boots|furs|cap|hide|buckler/.test(k) ? 'leather' : /bone/.test(k) ? 'bone' : 'metal'; });
  // a woman's cut of some of them, as the rest have
  if (D.CUT) { var CUT = { padded: ['padded armour', 'padded bodice'], leatherarm: ['leather armour', 'leather bustier'], studded: ['studded leather', 'studded bustier'], hardleather: ['hardened leather', 'hardened leather corselet'], chainmail: ['chain mail', 'chain bodice'], scalemail: ['scale mail', 'scale corselet'], brigandine: ['brigandine', 'brigandine corset'], doublet: ['doublet of defence', 'defensive bodice'], cuirass: ['cuirass', 'moulded cuirass'], gambeson: ['gambeson', 'quilted corset'] }; for (var c in CUT) D.CUT[c] = CUT[c]; }

  // ------------------------------------------------------------------ where things are found
  function placeOf() { var a = g.area || g.F, id = a && (a.areaId || (a.id ? String(a.id).replace(/#\d+$/, '') : '')); return AR.PLACE[id] || ''; }
  AR.placeOf = placeOf;
  /* how likely a base is here: where it belongs, whether it is foreign, how near its depth, and whether it is long out of date */
  g.lootWeight = function (d, tier, kin) { var p = d.p || 0; if (!p || (d.cls !== 'weapon' && d.cls !== 'armor' && !(d.plain && (d.cls === 'ring' || d.cls === 'amulet')))) return p;
    var here = (kin || '') + placeOf(), m = 1, wh = d.wh || '', i, hit = false, dt = d.tier || 0;
    if (wh) { for (i = 0; i < wh.length; i++) if (here.indexOf(wh.charAt(i)) >= 0 || (/[eh]/.test(wh.charAt(i)) && here.indexOf('f') >= 0)) hit = true; m = hit ? AR.belong : /^[eh]+$/.test(wh) ? AR.foreign : AR.other; }
    /* by depth: a thing fades in near the limit of what is found here, is at its commonest a little below it, and grows scarce far below. tier is the depth the finds are made at,
       held down to just past the deepest thing of the kind, so that at the very bottom the best of each kind are the commonest */
    if (tier !== undefined) { var gap = tier - dt; if (gap < AR.fade) m *= Math.max(0.15, (gap + 1) / AR.fade); else if (gap <= AR.prime) m *= AR.primeMul; else m *= Math.max(AR.oldMin, AR.primeMul * Math.exp(-(gap - AR.prime) / AR.oldK)); }
    return p * m; };
  /* now and then, with luck, a find from deeper down */
  g.luckyTier = function (cls) { if (cls && cls !== 'weapon' && cls !== 'armor' && cls !== 'ring' && cls !== 'amulet') return 0; var lk = g.p && g.p.d && g.p.d.a ? Math.max(0, g.p.d.a.lck - 5) : 0; if (g.rng() < AR.lucky.p + lk * AR.lucky.luck) return g.rng.int(AR.lucky.add[0], AR.lucky.add[1]); return 0; };
  /* quality, rolled with the rarity: rusted, crude, plain, fine, masterwork */
  g.rollQuality = function (it, ilvl) { var Q = AR.qual, r = g.rng(), ch = [0, 1, 2, 3].map(function (i) { return Math.max(Q.min[i], Math.min(Q.max[i], Q.at0[i] + Q.per[i] * (ilvl || 0))); });
    var q = r < ch[0] ? -2 : r < ch[0] + ch[1] ? -1 : r > 1 - ch[3] ? 2 : r > 1 - ch[3] - ch[2] ? 1 : 0; if (q) { it.qual = q; it.ench += q; } return q; };
  g.qualWord = function (it) { var d = D.ITEMS[it.k]; if (!it.qual) return ''; return it.qual <= -2 ? AR.QW[d.mat || 'metal'] || 'battered' : it.qual === -1 ? 'crude' : it.qual === 1 ? 'fine' : 'masterwork'; };

  // the belt is a slot
  if (g.SLOTS.indexOf('belt') < 0) g.SLOTS.splice(g.SLOTS.indexOf('feet') + 1, 0, 'belt');

  // ------------------------------------------------------------------ what a creature drops leans to what its kind carries
  AR.family = function (k) { var a = COY.armsArt && COY.armsArt.FAM; return (a && a[k]) || k; };
  var ld0 = g.lootDrop; g.lootDrop = function (e) { AR.kin = e && e.def ? (AR.KIN[e.def.id] || AR.KIN[e.def.race] || '') : ''; AR.wield = e && e.def && e.def.P ? e.def.P.weapon : null; try { return ld0.apply(g, arguments); } finally { AR.kin = ''; AR.wield = null; } };
  /* the pool lootDrop draws from is picked by weight, not evenly: rng.pick is borrowed for the moment it is asked for a base */
  AR.pickBase = function (pool, lim) { var wf = AR.wield && AR.family(AR.wield), top = 0; pool.forEach(function (k) { top = Math.max(top, D.ITEMS[k].tier || 0); }); lim = Math.min(lim, top + 2); return g.rng.weighted(pool, function (k) { var d = D.ITEMS[k], w = g.lootWeight(d.p ? d : Object.assign({}, d, { p: 0.6 }), lim, AR.kin) || 0.01;   /* what is never found lying about (prison rags) can still come off a body, in the shallows */ if (wf && AR.family(k) === wf) w *= 3; return w; }); };

  // ------------------------------------------------------------------ what the new properties do
  function sumImp(d, m) { var q; for (q in d.imp || {}) m[q] = (m[q] || 0) + d.imp[q]; }
  var rc0 = g.recalc; g.recalc = function () { var r = rc0.apply(g, arguments), p = g.p, d = p && p.d; if (!d || !p.eq) return r; var m = {}, carry = 0, wd = p.eq.weapon && D.ITEMS[p.eq.weapon.k];
    g.SLOTS.forEach(function (s) { var it = p.eq[s]; if (!it) return; var df = D.ITEMS[it.k]; if (!df) return; sumImp(df, m); if (df.carry) carry += df.carry; if (df.plain && df.cha) m.cha = (m.cha || 0) + df.cha; });
    if (m.hp) { d.maxHp += m.hp; } if (m.fp) d.maxFp += m.fp; if (m.crit) d.crit += m.crit / 100; if (m.aspd) d.aspd *= 1 + m.aspd / 100; if (m.stealth) d.stealth += m.stealth / 100; if (m.warm) d.warm += m.warm; if (m.regen) d.regenX = (d.regenX || 0) + m.regen; if (m.cha) d.cha = (d.cha || 0) + m.cha;
    if (wd && wd.crit) d.crit = Math.min(0.85, d.crit + wd.crit);
    if (carry) { var wt = g.weight(), old = d.burden, f0 = old ? (old > 1 ? 0.5 : 0.75) : 1; d.cap += carry; d.burden = wt > d.cap ? (wt > d.cap * 1.4 ? 2 : 1) : 0; var f1 = d.burden ? (d.burden > 1 ? 0.5 : 0.75) : 1; if (f1 !== f0) d.speed *= f1 / f0; }
    if (p.hp > d.maxHp) p.hp = d.maxHp; if (p.fp > d.maxFp) p.fp = d.maxFp; return r; };
  /* a blow from the hand: armour piercing and wounds, by the weapon */
  var hit0 = g.hit; g.hit = function (e, dmg, dt, o) { var p = g.p, wd = p && p.eq && p.eq.weapon && D.ITEMS[p.eq.weapon.k]; if (o && o.melee && wd && wd.cls === 'weapon') { if (wd.pen) o.pierce = Math.min(0.9, (o.pierce || 0) + wd.pen); if (wd.bleed && !o.bleed && g.rng() < wd.bleed) o.bleed = 2 + (wd.dmg[1] * 0.15); } return hit0.apply(g, arguments); };

  // ------------------------------------------------------------------ names: plain jewellery is plain, quality is said
  var nm0 = g.itemName; g.itemName = function (it, plain) { var s = nm0.apply(g, arguments), d = D.ITEMS[it.k]; if (!d) return s;
    if (d.plain) { s = s.replace(/\b(ring|amulet) of /, ''); }
    return s; };
  var known0 = g.isKnown; g.isKnown = function (it) { var d = D.ITEMS[it.k]; return d && d.plain ? true : known0.apply(g, arguments); };

  // ------------------------------------------------------------------ the curse binds when worn, not when carried
  AR.warned = false;
  var eq0 = g.equip; g.equip = function (it) { var p = g.p, d = it && D.ITEMS[it.k]; if (it && d && !g.slotOf(it) && !it.bknown && (d.cls === 'weapon' || d.cls === 'armor' || d.cls === 'ring' || d.cls === 'amulet') && !(g.run && g.run.curseWarned)) { if (g.run) g.run.curseWarned = 1; g.log('You do not know whether it is cursed. If it is, it will not come off again.', '#c0a0ff'); } return eq0.apply(g, arguments); };
  /* a weapon is thrown from the hand: it is taken up first. A cursed one welds there instead of flying, and is your weapon now */
  var th0 = g.throwItem; g.throwItem = function (it) { var p = g.p, d = it && D.ITEMS[it.k], cur = p.eq.weapon;
    if (d && d.cls === 'weapon' && !d.ranged && cur !== it && !(cur && cur.buc < 0) && !d.two) {
      if (it.buc < 0) { if (p.eq.offhand && D.ITEMS[it.k].two) return th0.apply(g, arguments); var ok = g.equip(it); if (ok) { it.bknown = true; g.log('You take it up to throw it, and your fingers will not open.', '#ff9060'); if (COY.audio && COY.audio.sfx) COY.audio.sfx('deny'); } return false; }
      p.eq.weapon = it; if (g.relook) g.relook(); var r = th0.apply(g, arguments); if (r === false) { p.eq.weapon = cur; if (g.relook) g.relook(); return r; }
      /* when it has flown, the old weapon comes back to the hand */
      var a = p.act; if (a && a.fn) { var fn0 = a.fn; a.fn = function () { var rr = fn0.apply(this, arguments); if (p.eq.weapon === it || !p.eq.weapon) { p.eq.weapon = cur && p.inv.indexOf(cur) >= 0 ? cur : null; g.recalc(); if (g.relook) g.relook(); } return rr; }; }
      return r; }
    if (it && it.buc < 0 && !g.slotOf(it)) { var b0 = it.buc; it.buc = 0; try { return th0.apply(g, arguments); } finally { it.buc = b0; } }   /* what is only carried can be thrown away, cursed or not */
    return th0.apply(g, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
