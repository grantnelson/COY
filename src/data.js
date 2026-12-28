/* CRIMES OF YORE — the design doc as data, part 1: MENTAL and PHYSICAL DISPOSITION.
   Section numbers in comments point at docs/crimes_of_yore.md. Names here match the doc word for word;
   test/headless.js parses the doc and fails if any bullet is missing from these tables. */
(function (root) {
  'use strict';
  var COY = root.COY, D = COY.data = {};

  D.STUDIO = 'GRANT NELSON';
  D.TITLE = 'CRIMES OF YORE';
  D.TAGLINE = 'A Procedural Roguelike of Great Difficulty';
  D.ABSTRACT = [
    'The Imperator Majesty has imprisoned you', 'for your crimes against the kingdom!', '',
    'In a fight for a life of freedom you commit your', 'self-proclaimed genius to aid in a daring escape.', '',
    'Entrenched in a god forbidden prison cell deep', 'beneath the royal keep, you must fight your way', "to the outer castle wall and leave the kingdom's", 'jurisdiction forever.', '',
    'Using what fate has made available, ascend with', 'utmost perseverance to achieve freedom and', 'erase your criminal disposition.', '',
    'The ancient keep has many mysteries and surprises', 'hidden within that guard your safe passage.', '',
    'The ultimatum of death awaits.', 'Will you live freely at its arrival?'
  ];
  // Game Progression Overview > 1. Gameplay Loop  /  2. Key Game Design Concepts (where each lives in code)
  D.LOOP = ['Realize your mental disposition', 'Evaluate your physical disposition', 'Explore with caution', 'Reach free land in living flesh (victory condition)'];
  // the doc's own section headings, and where each one lives
  D.STRUCTURE = [['Gameplay Loop', 'screens: create > intro > play > dead | victory'], ['Key Game Design Concepts', 'D.CONCEPTS'], ['Mental Disposition', 'creation screen, left and centre'], ['Your Crime', 'D.CRIMES'], ['Your Knowledge', 'D.SCHOOLS'], ['Acquired Skills', 'g.train(): skills outside your Knowledge are acquired from books, runes, teachers and use'],
    ['Physical Disposition', 'creation screen, right'], ['Your Positive Attributes', 'D.ATTRS'], ['Your Negative Attributes', 'D.NEGS'], ['Optional Achievements', 'D.ACHIEVEMENTS'], ['Monster Encampment', 'area encamp, with Goblin Hideout and Dwarven Residence opening off it']];
  D.ACHIEVEMENTS = [{ id: 'princess', n: 'Save the princess' }, { id: 'prisoners', n: 'Free all those imprisoned' }, { id: 'throne', n: 'Usurp the throne' }];
  D.CONCEPTS = [
    ['Generative map with the same thematic layout', 'world.js: fixed graph of acts/areas, every area generated from the seed'],
    ['XYZ axis travel directions', 'world.js: X along a floor, Y by ladders and stairs, Z through doors into back chambers'],
    ['3D art', 'raster.js: every sprite is a lit, shaded solid rasterised to pixels'],
    ['Roguelike Perma-death', 'game.js: death ends the run; bones of the dead return in later runs'],
    ['Infinite time', 'game.js: the world only advances while the hero acts'],
    ['Single player', 'yes'],
    ['Identification System', 'items.js: shuffled appearances, blessed/uncursed/cursed, price and altar identification'],
    ['Character creation', 'screens2.js: every option changes the generated body'],
    ['Experience based skill system', 'game.js train(): all 36 skills rise by use'],
    ['Chaotic Randomness', 'game.js chaos(): wild events, wild magic, polymorph, weather'],
    ['Pet system', 'game.js: starting pet, taming, companions follow between areas'],
    ['Mount system', 'game.js: saddle and ride tamed beasts']
  ];

  // ================================================================= 1.) What was your Crime? (Immutable)
  // leaf: n name, perk, d description, mods attribute deltas, sk starting skills, items, gold, flag (checked in game code), look (rig overrides)
  function L(n, perk, d, o) { o = o || {}; o.n = n; o.id = n.toLowerCase().replace(/[^a-z]+/g, '_'); o.perk = perk; o.d = d; return o; }
  D.CRIMES = [
    { id: 'traitor', n: 'Traitor', col: [120, 36, 36], brand: 'T', mods: { itr: 1 }, d: 'You raised your hand against the crown.', groups: [
      { n: 'Enemy of the Kingdom', subs: [
        L('Spy/Snitch', 'Knows the Patrols', 'Exits of every area are marked on your map. Starts quiet.', { mods: { itr: 2 }, sk: { silence: 2 }, flag: 'spy', look: { hood: 1, cloak: [40, 40, 52] } }),
        L('War Criminal', 'Butcher', 'Stronger, practised at cleaving. Every guard knows your face.', { mods: { str: 2 }, sk: { cleave: 2 }, flag: 'hated', look: { scar: 2, medal: 1 } }),
        L('Wildling/Barbarian', 'Born to Frost', 'Hardy and immune to cold, but letters are scratches to you.', { mods: { str: 1, end: 2, int: -1 }, flag: 'wildling', look: { garb: 'fur', paint: [60, 120, 170], hair: 3 } })] },
      { n: 'Terrorist', subs: [
        L('Anarchist', 'Fire Starter', 'Begins with oil flasks and a spark of fire wizardry.', { sk: { fire: 1 }, items: ['oil', 'oil', 'oil'], flag: 'anarchist', look: { scarf: [190, 30, 30] } }),
        L('Saboteur', 'Spanner in the Works', 'Trapper. Constructs and machines strike you for less.', { sk: { trapping: 2 }, items: ['trapkit', 'trapkit'], flag: 'saboteur', look: { belt: 1, goggles: 1 } })] },
      { n: 'Religious Infidel', subs: [
        L('Blood Magician', 'Red Arts', 'Knows blood wizardry. Churches and clerics turn you away.', { sk: { blood: 2 }, flag: 'bloodmage', look: { runes: [200, 20, 30] } }),
        L('Atheist', 'Unbeliever', 'Cannot pray. Curses and hostile magic slide off more often.', { mods: { fth: -3 }, flag: 'atheist', look: { brokenSymbol: 1 } })] },
      { n: 'Corrupt Official', subs: [
        L('Extortioner', 'Leverage', 'Begins rich. Intimidation works on common folk.', { gold: 150, sk: { dealing: 1 }, flag: 'extort', look: { garb: 'fine', ledger: 1 } }),
        L('Perjurer', 'Silver Tongue', 'Charismatic. Lies told in encounters are believed.', { sk: { charisma: 2 }, flag: 'liar', look: { garb: 'fine', brandCheek: 1 } }),
        L('Bribable', 'Everyone Has a Price', 'Guards who have not yet attacked can be paid to look away.', { gold: 90, flag: 'briber', look: { garb: 'fine', purse: 1 } })] }] },
    { id: 'smuggler', n: 'Smuggler', col: [70, 110, 60], brand: 'S', mods: { lck: 1 }, d: 'You moved what the crown forbids.', groups: [
      { n: 'Narcotics', subs: [
        L('Substance Addict', 'Chasing It', 'Potions last half again as long. Go too long without one and you shake.', { items: ['?potion', '?potion', '?potion'], flag: 'addict', look: { sunken: 1 } }),
        L('Supplier/Dealer', 'Product Knowledge', 'Begins with identified potions; traders pay you more.', { items: ['healing', 'speed', '?potion', '?potion'], sk: { dealing: 1 }, flag: 'dealer', look: { belt: 1, vials: [200, 200, 220] } })] },
      { n: 'Radioactives', subs: [
        L('Polonium', 'Blue Death', 'Your blows irradiate. It has cost you some endurance.', { mods: { end: -1 }, flag: 'polonium', look: { glow: [80, 150, 255], vials: [80, 150, 255] } }),
        L('Plutonium', 'Warm Glow', 'You shine in the dark and sicken foes beside you. Your own health suffers.', { flag: 'plutonium', look: { glow: [110, 255, 90], vials: [110, 255, 90] } })] }] },
    { id: 'bandit', n: 'Bandit', col: [120, 96, 50], brand: 'B', mods: { str: 1 }, d: 'You took what was not yours, by force.', groups: [
      { n: 'Bandit', subs: [
        L('Armed Robber', 'Came Prepared', 'Begins with a real weapon. Intimidation works on common folk.', { items: ['shortsword'], flag: 'extort', look: { mask: 'bandana' } }),
        L('Soul Stealer', 'Thief of Breath', 'Every kill restores Focus. A whisper of dark wizardry.', { sk: { dark: 1 }, flag: 'soulstealer', look: { wisps: 1, sunken: 1 } }),
        L('Racketeer', 'Protection Money', 'More gold found. Criminals and bandits deal fairly with you.', { sk: { dealing: 1 }, flag: 'racketeer', look: { hat: 'feather', garb: 'fine' } })] }] },
    { id: 'sinner', n: 'Sinner', col: [130, 60, 130], brand: 'X', mods: { div: 1 }, d: 'You broke the church\u2019s law, which is also the king\u2019s.', groups: [
      { n: 'Sinner', subs: [
        L('Adulterer', 'Scarlet Letter', 'Charming. Nymphs and succubi look on you kindly.', { sk: { charisma: 2 }, items: ['harness'], flag: 'adulterer', look: { letter: 'A' } }),
        L('Homosexual', 'Found Family', 'Condemned for love. Those who walk with you are stronger and never desert.', { sk: { charisma: 1 }, flag: 'family', look: { sash: [150, 110, 200] } }),
        L('Witch', 'Familiar', 'Begins with a cat familiar and dark wizardry. Fire hurts you more; clerics refuse you.', { sk: { dark: 1, toxic: 1 }, flag: 'witch', look: { hat: 'witch' } })] }] },
    { id: 'murderer', n: 'Murderer', col: [60, 60, 70], brand: 'M', mods: { acu: 1 }, d: 'Someone is dead because of you.', groups: [
      { n: 'Murderer', subs: [
        L('Manslaughterer', 'Did Not Mean To', 'Strong hands, a knack for breaking bones.', { mods: { str: 2 }, sk: { bonecrack: 2 }, look: { shackle: 1 } }),
        L('Assassin', 'Paid in Advance', 'Stalker and poisoner. Begins with a dagger and venom.', { sk: { stalking: 2, poisoning: 1 }, items: ['dagger', 'venom'], flag: 'assassin', look: { hood: 1, cloak: [24, 24, 30] } }),
        L('Animal Abuser', 'Marked by Beasts', 'Animals smell it on you: they attack on sight and none will serve you. You know where they are soft.', { flag: 'beasthate', look: { scar: 3 } })] }] },
    { id: 'idiot', n: 'Idiot', col: [160, 140, 70], brand: 'I', mods: { lck: 2, int: -1 }, d: 'The court found you too foolish to be free.', groups: [
      { n: 'Idiot', subs: [
        L('Mental handicap', 'Overlooked', 'Nobody watches you closely: foes notice you later. Tough and lucky.', { mods: { end: 2, lck: 1, int: -1 }, flag: 'overlooked', look: { hat: 'cap' } }),
        L('Drunkard', 'Hollow Leg', 'Begins with booze. Booze mends you instead of muddling you.', { items: ['booze', 'booze', 'booze'], flag: 'drunkard', look: { rednose: 1, bottle: 1 } }),
        L('Drug Addict', 'Tolerance', 'Sickness, confusion and visions from potions pass in half the time.', { items: ['?potion', '?potion'], flag: 'tolerance', look: { sunken: 1, twitch: 1 } })] }] }
  ];
  D.CRIME_LEAVES = [];
  D.CRIMES.forEach(function (c) { c.groups.forEach(function (g) { g.subs.forEach(function (s) { s.cat = c; s.group = g; D.CRIME_LEAVES.push(s); }); }); });
  D.crimeLeaf = function (id) { for (var i = 0; i < D.CRIME_LEAVES.length; i++) if (D.CRIME_LEAVES[i].id === id) return D.CRIME_LEAVES[i]; return D.CRIME_LEAVES[0]; };

  // ================================================================= 1.) What is your Knowledge? (Mutable) — every sub-bullet is a skill, raised by use
  function S(id, n, d) { return { id: id, n: n, d: d }; }
  D.SCHOOLS = [
    { id: 'rogue', n: 'Rogue Art', col: [90, 80, 120], d: 'Quiet work in dark places.', kit: ['dagger', 'lockpick', 'lockpick', 'venom', 'cloak'], look: { cloak: [44, 40, 56], weapon: 'dagger' }, skills: [
      S('poisoning', 'Poisoning', 'Venom on your weapon bites harder and lasts longer.'), S('trapping', 'Trapping', 'Spot, disarm and set traps.'),
      S('stealing', 'Stealing', 'Pick pockets and lift goods from shops.'), S('silence', 'Silence', 'Your movement makes less noise.'),
      S('stalking', 'Stalking', 'Blows against the unaware strike far harder.'), S('skulking', 'Skulking', 'Harder to see, most of all in darkness.'),
      S('lockpick', 'Lockpick', 'Open locked doors, cells and chests.')] },
    { id: 'death', n: 'Death Sorcery', col: [110, 30, 60], d: 'Power bought with life.', kit: ['skullstaff', 'robe'], look: { robe: [28, 24, 34], weapon: 'skullstaff' }, skills: [
      S('blood', 'Blood Wizardry', 'Spells paid for in your own blood.'), S('dark', 'Dark Wizardry', 'Fear, decay and the walking dead.'), S('divine', 'Divine Wizardry', 'Mending and judgement.')] },
    { id: 'elem', n: 'Elemental Wizardry', col: [50, 100, 160], d: 'The four old forces.', kit: ['staff', 'robe'], look: { robe: [40, 60, 120], weapon: 'staff' }, skills: [
      S('ground', 'Ground Wizardry', 'Stone and tremor.'), S('water', 'Water Wizardry', 'Ice and flood.'), S('fire', 'Fire Wizardry', 'Flame.'), S('electric', 'Electric Wizardry', 'Lightning.')] },
    { id: 'melee', n: 'Melee Insight', col: [150, 110, 60], d: 'Steel at arm\u2019s length.', kit: ['longsword', 'leather', 'buckler'], look: { weapon: 'longsword', pauldron: 1 }, skills: [
      S('bonecrack', 'Bone Cracking', 'Blunt weapons hit harder and stun.'), S('stabbing', 'Stabbing', 'Piercing weapons hit harder and bleed.'),
      S('critchance', 'Critical Hit Chance', 'More melee blows are critical.'), S('massivecrit', 'Massive Critical Hits', 'Critical blows do more.'),
      S('m_aspd', 'Attack Speed', 'Swing faster.'), S('reach', 'Reach', 'Strike from further away.'),
      S('cleave', 'Cleave', 'One swing carries into the foes behind.'), S('m_pierce', 'Armor Pierce', 'Ignore part of a foe\u2019s armor.')] },
    { id: 'ranged', n: 'Ranged Insight', col: [90, 130, 70], d: 'Death from across the room.', kit: ['bow', 'arrow', 'dagger', 'leather'], look: { weapon: 'bow', quiver: 1 }, skills: [
      S('penetration', 'Penetration', 'Shots pass through to the next foe.'), S('r_aspd', 'Attack Speed', 'Draw and loose faster.'),
      S('arrowspeed', 'Arrow Speed', 'Faster, flatter, harder to dodge shots.'), S('r_pierce', 'Armor Pierce', 'Shots ignore part of a foe\u2019s armor.')] },
    { id: 'acuity', n: 'Acuity Skills', col: [200, 150, 60], d: 'Will made manifest upon a weapon.', kit: ['shortsword', 'leather'], look: { weapon: 'shortsword', glowWeapon: [255, 140, 40] }, skills: [
      S('burning', 'Burning Weapon', 'Wreathe your weapon in flame.'), S('frozen', 'Frozen Weapon', 'Rime your weapon; blows slow.'),
      S('shocking', 'Shocking Weapon', 'Charge your weapon; blows stun.'), S('toxic', 'Toxic Weapon', 'Your weapon weeps poison.')] },
    { id: 'barter', n: 'Bartering', col: [190, 170, 80], d: 'Everything is for sale.', kit: ['club', 'finecoat', 'gold120'], look: { hat: 'feather', purse: 1, weapon: 'club' }, skills: [
      S('dealing', 'Dealing', 'Buy for less, sell for more.'), S('charisma', 'Charisma', 'Encounters go your way; beasts and people follow you.'),
      S('eccentricity', 'Eccentricity', 'Strange offers, stranger luck.')] },
    { id: 'fishing', n: 'Fishing', col: [60, 130, 150], d: 'Patience by dark water.', kit: ['gutknife', 'rod'], look: { hat: 'straw', weapon: 'gutknife' }, skills: [
      S('castdist', 'Casting Distance', 'Reach the deep water where the strange things are.'), S('castspeed', 'Casting Speed', 'Less time per cast.'),
      S('fishsense', 'Fish Sensitivity', 'Feel the bite; lose fewer catches.')] }
  ];
  D.SKILLS = {}; D.SKILL_LIST = [];
  D.SCHOOLS.forEach(function (s) { s.skills.forEach(function (k) { k.school = s; D.SKILLS[k.id] = k; D.SKILL_LIST.push(k); }); });
  D.school = function (id) { for (var i = 0; i < D.SCHOOLS.length; i++) if (D.SCHOOLS[i].id === id) return D.SCHOOLS[i]; return D.SCHOOLS[0]; };

  // spells: unlocked by a wizardry skill reaching `lv` (and by reading the matching spellbook for level-1 access)
  D.SPELLS = [
    { id: 'drain', sk: 'blood', lv: 1, n: 'Blood Drain', hp: 5, fp: 0, d: 'Costs blood. Steal life from the nearest foe. The dead, the made and the phantom have none to steal.', col: '#d02030' },
    { id: 'hemorrhage', sk: 'blood', lv: 4, n: 'Hemorrhage', hp: 8, fp: 0, d: 'Costs blood. A foe bleeds terribly.', col: '#901020' },
    { id: 'terrify', sk: 'dark', lv: 1, n: 'Terrify', fp: 8, d: 'Foes ahead flee from you.', col: '#8050c0' },
    { id: 'raise', sk: 'dark', lv: 4, n: 'Raise Dead', fp: 16, d: 'A skeleton rises to serve.', col: '#c8c8b0' },
    { id: 'mend', sk: 'divine', lv: 1, n: 'Mend', fp: 10, d: 'Close your wounds.', col: '#fff0a0' },
    { id: 'smite', sk: 'divine', lv: 4, n: 'Smite', fp: 14, d: 'Judgement on the nearest foe; ruin to the unholy.', col: '#ffe060' },
    { id: 'spike', sk: 'ground', lv: 1, n: 'Stone Spike', fp: 7, d: 'The floor stabs upward ahead of you.', col: '#b0a080' },
    { id: 'tremor', sk: 'ground', lv: 4, n: 'Tremor', fp: 15, d: 'Stun everything on this floor.', col: '#907050' },
    { id: 'shard', sk: 'water', lv: 1, n: 'Ice Shard', fp: 7, d: 'A bolt of ice that slows.', col: '#80d0ff' },
    { id: 'wave', sk: 'water', lv: 4, n: 'Tidal Push', fp: 14, d: 'A wave hurls foes back.', col: '#4090e0' },
    { id: 'firebolt', sk: 'fire', lv: 1, n: 'Firebolt', fp: 7, d: 'A bolt of flame that burns.', col: '#ff7020' },
    { id: 'fireball', sk: 'fire', lv: 4, n: 'Fireball', fp: 16, d: 'Explodes among foes.', col: '#ff4010' },
    { id: 'spark', sk: 'electric', lv: 1, n: 'Spark', fp: 6, d: 'A quick jolt. Stronger on the wet.', col: '#f0f060' },
    { id: 'chain', sk: 'electric', lv: 4, n: 'Chain Lightning', fp: 16, d: 'Lightning leaps foe to foe.', col: '#ffffa0' }
  ];
  D.SPELL = {}; D.SPELLS.forEach(function (s) { D.SPELL[s.id] = s; });

  // ================================================================= 2.) Positive Physical Attributes (Mutable)
  D.ATTRS = [
    { id: 'str', n: 'Strength', d: 'Melee damage, carrying, forcing doors', look: 'Broader shoulders, thicker arms' },
    { id: 'end', n: 'Endurance', d: 'Health, hunger, resisting poison', look: 'Deeper chest' },
    { id: 'int', n: 'Intelligence', d: 'Spell power, Focus, reading', look: 'Larger brow' },
    { id: 'acu', n: 'Acuity', d: 'Accuracy, crits, spotting traps and secrets', look: 'Sharper, brighter eye' },
    { id: 'spd', n: 'Speed', d: 'Movement and action speed', look: 'Longer, leaner legs' },
    { id: 'lck', n: 'Luck', d: 'Loot, chance events, prayer', look: 'A charm at the belt' },
    { id: 'fth', n: 'Faith', d: 'Prayer, healing received, divine power', look: 'A holy pendant' },
    { id: 'brn', n: 'Brain Health', d: 'Skill learning; resisting confusion and madness', look: 'Clear brow, or a bandaged skull' },
    { id: 'div', n: 'Divinity', d: 'Focus regeneration, resisting magic', look: 'A halo, faint to bright' },
    { id: 'itr', n: 'Intrigue', d: 'Stealth, deceit, betrayal', look: 'Shadowed eyes, a turned-up collar' }
  ];
  // ================================================================= 2.) Negative Physical Attributes (Immutable)
  // Each is rolled at birth. Age and Gender are facts of the body the kingdom's law weighs against you; the rest are severities 0-3.
  // (Obesity, which the design doc lists here, was taken out at the owner's instruction.)
  D.NEGS = [
    { id: 'age', n: 'Age', kind: 'age', d: 'The young are weak and quick to learn; the old are slow, frail and wise.', look: 'Hair greys, back stoops, beard lengthens' },
    { id: 'gender', n: 'Gender', kind: 'gender', vals: ['Man', 'Woman'], d: 'The law burdens each differently. Men are marked for the levy: guards notice them sooner. Women may hold no coin in their own name: merchants and the church charge them more.', look: 'Frame, hair, beard' },
    { id: 'insanity', n: 'Insanity', d: 'You see and hear what is not there. Sometimes you act on it.', look: 'Wide staring eye, wild hair', lv: ['Sane', 'Odd', 'Mad', 'Raving'] },
    { id: 'bones', n: 'Bone Weakness', d: 'Blunt blows and falls break you.', look: 'Thin bowed limbs, a splint', lv: ['Sound', 'Brittle', 'Fragile', 'Glass'] },
    { id: 'heart', n: 'Heart Disease', d: 'Long exertion ends in a seizure of the chest.', look: 'Blue-grey pallor', lv: ['Sound', 'Murmur', 'Weak', 'Failing'] },
    { id: 'cancer', n: 'Cancerous', d: 'Health is capped lower and wounds close slowly.', look: 'Lumps, hair loss, sallow skin', lv: ['Clear', 'Growth', 'Spreading', 'Riddled'] },
    { id: 'shaky', n: 'Shaky', d: 'Shots stray, picks slip, potions spill.', look: 'The whole figure trembles', lv: ['Steady', 'Tremor', 'Shaking', 'Palsied'] },
    { id: 'moronic', n: 'Moronic', d: 'Skills come slowly; scrolls are misread.', look: 'Slack jaw, low brow', lv: ['Sharp', 'Slow', 'Dull', 'Vacant'] },
    { id: 'imbued', n: 'Imbued', d: 'Raw magic lives in your flesh: surges, misfires, and things notice you.', look: 'Glowing veins and runes', lv: ['Mundane', 'Touched', 'Charged', 'Overflowing'] }
  ];
  // Some crimes come with their mark. The tied affliction is never below minor; the roll may still make it worse.
  D.TIED = { mental_handicap: 'moronic', drunkard: 'shaky', drug_addict: 'insanity', substance_addict: 'heart', polonium: 'cancer', plutonium: 'cancer',
    blood_magician: 'imbued', witch: 'imbued', soul_stealer: 'insanity', war_criminal: 'insanity' };
  D.TIED_WHY = { mental_handicap: 'The court found your wits wanting, and so they are.', drunkard: 'The drink has left its tremor in your hands.', drug_addict: 'What you took took something back.',
    substance_addict: 'Your heart has carried too much of what you sold yourself.', polonium: 'You handled what glows. It is in you now.', plutonium: 'You handled what glows. It is in you now.',
    blood_magician: 'The blood rites left their magic in your veins.', witch: 'The craft lives in your flesh.', soul_stealer: 'The souls you took still talk.', war_criminal: 'What you did in the war will not leave you.' };
  D.TIED_MIN = { mental_handicap: 2 };   // the Idiot is at least Dull, and may be Vacant; every other tie is at least minor
  D.tieMin = function (leaf) { return D.TIED_MIN[leaf] || 1; };
  D.withTie = function (neg, leaf) { var o = JSON.parse(JSON.stringify(neg)), t = D.TIED[leaf], m = D.tieMin(leaf); if (t && !(o[t] >= m)) o[t] = m; return o; };
  D.negLabel = function (n, v) { if (n.kind === 'age') return v + ' years'; if (n.kind === 'gender') return n.vals[v]; return n.lv[v]; };

  COY.rollBody = function (rng) {
    var attrs = {}, neg = {}, i, pool = 22;      // 52 points in all, so every body is worth the same and only differs in shape
    D.ATTRS.forEach(function (a) { attrs[a.id] = 3; });
    while (pool-- > 0) { var a = rng.pick(D.ATTRS).id; if (attrs[a] < 9) attrs[a]++; }
    neg.age = rng.int(18, 78); neg.gender = rng.int(0, 1);
    // Afflictions are dealt, never chosen. Nobody is born clean (v0.10.2): most carry a single minor mark; a few are wretched.
    var ids = [], minor = 0, grave = 0, r = rng(); for (i = 2; i < D.NEGS.length; i++) { ids.push(D.NEGS[i].id); neg[D.NEGS[i].id] = 0; }
    for (i = ids.length - 1; i > 0; i--) { var j = rng.int(0, i), t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    if (r < 0.60) minor = 1; else if (r < 0.80) minor = 2; else if (r < 0.89) grave = 1; else if (r < 0.94) { grave = 1; minor = 1; } else if (r < 0.975) { grave = 2; minor = rng() < 0.4 ? 1 : 0; } else { grave = 3; minor = rng() < 0.3 ? 1 : 0; }
    for (i = 0; i < grave; i++) neg[ids[i]] = rng() < 0.72 ? 2 : 3; for (i = grave; i < grave + minor; i++) neg[ids[i]] = 1;
    return { attrs: attrs, neg: neg };
  };

  // flavour
  D.FORTUNES = [
    'Thou shalt die. The only question is where.', 'Time waits while you think. It will not wait while you run.',
    'Never read what you cannot name. Read it anyway.', 'A cursed ring is still a ring, right up until you want it off.',
    'Drop your goods upon an altar and the gods will tell you which are foul.', 'The Overseer keeps the key. The Overseer keeps everything.',
    'Pray when starving. Do not pray twice.', 'Something in the moat remembers the last swimmer.',
    'Best viewed at 800x600 by tallow candle.', 'Your predecessors are still down there. So are their things.',
    'A sleeping guard is a gift. A sleeping guard\u2019s keys doubly so.', 'The hedge maze goes deeper than it goes wide.'
  ];
  D.NAME_A = ['Gar', 'Mor', 'Ul', 'Bran', 'Eld', 'Vor', 'Ash', 'Grim', 'Hal', 'Isen', 'Kor', 'Mal', 'Oth', 'Rav', 'Sel', 'Thorn', 'Wyn', 'Zar', 'Dun', 'Fen'];
  D.NAME_B = ['rick', 'wen', 'gar', 'dred', 'ric', 'a', 'eth', 'old', 'is', 'mund', 'ra', 'thas', 'win', 'ek', 'ia', 'ulf', 'or', 'ane'];
  D.NAME_C = ['the Unrepentant', 'of the Lower Cells', 'the Twice-Condemned', 'Ratbane', 'the Unwashed', 'Chainbreaker', 'the Guilty', 'of No Fixed Abode', 'the Probably Innocent', 'Gallowsbait'];
  D.randName = function (rng) { return rng.pick(D.NAME_A) + rng.pick(D.NAME_B) + ' ' + rng.pick(D.NAME_C); };
  D.petName = function (rng) { return rng.pick(['Scab', 'Whisker', 'Mange', 'Bitey', 'Lord Nibs', 'Gristle', 'Tallow', 'Crumb', 'Vex', 'Soot']); };
})(typeof window !== 'undefined' ? window : globalThis);
