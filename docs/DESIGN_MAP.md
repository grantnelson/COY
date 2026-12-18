# Crimes of Yore: design map

Generated from the game data by `node tools/design_map.js`. Every heading and bullet of `docs/crimes_of_yore.md` appears here with what it does in the game. `node test/headless.js` fails if any bullet of the doc is missing from the data.

## Game Progression Overview

### 1. Gameplay Loop

1. Realize your mental disposition
2. Evaluate your physical disposition
3. Explore with caution
4. Reach free land in living flesh (victory condition)
5. Optional Achievements: Save the princess; Free all those imprisoned; Usurp the throne

### 2. Key Game Design Concepts

| Concept | Where it lives |
| --- | --- |
| Generative map with the same thematic layout | world.js: fixed graph of acts/areas, every area generated from the seed |
| XYZ axis travel directions | world.js: X along a floor, Y by ladders and stairs, Z through doors into back chambers |
| 3D art | raster.js: every sprite is a lit, shaded solid rasterised to pixels |
| 2D Side-Scroller | render.js: side view, camera follows the hero |
| Roguelike Perma-death | game.js: death ends the run; bones of the dead return in later runs |
| Infinite time | game.js: the world only advances while the hero acts |
| Single player | yes |
| Identification System | items.js: shuffled appearances, blessed/uncursed/cursed, price and altar identification |
| Character creation | screens2.js: every option changes the generated body |
| Experience based skill system | game.js train(): all 36 skills rise by use |
| Chaotic Randomness | game.js chaos(): wild events, wild magic, polymorph, weather |
| Pet system | game.js: starting pet, taming, companions follow between areas |
| Mount system | game.js: saddle and ride tamed beasts |

### 3 and 4. Mental and Physical Disposition

| Doc heading | Where it lives |
| --- | --- |
| Gameplay Loop | screens: create > intro > play > dead | victory |
| Key Game Design Concepts | D.CONCEPTS |
| Mental Disposition | creation screen, left and centre |
| Your Crime | D.CRIMES |
| Your Knowledge | D.SCHOOLS |
| Acquired Skills | g.train(): skills outside your Knowledge are acquired from books, runes, teachers and use |
| Physical Disposition | creation screen, right |
| Your Positive Attributes | D.ATTRS |
| Your Negative Attributes | D.NEGS |
| Optional Achievements | D.ACHIEVEMENTS |
| Monster Encampment | area encamp, with Goblin Hideout and Dwarven Residence opening off it |

## 1.) What was your Crime? (Immutable)

### Traitor

You raised your hand against the crown.

**Enemy of the Kingdom**

| Crime | Perk | Effect |
| --- | --- | --- |
| Spy/Snitch | Knows the Patrols | Exits of every area are marked on your map. Starts quiet. |
| War Criminal | Butcher | Stronger, practised at cleaving. Every guard knows your face. |
| Wildling/Barbarian | Born to Frost | Hardy and immune to cold, but letters are scratches to you. |

**Terrorist**

| Crime | Perk | Effect |
| --- | --- | --- |
| Anarchist | Fire Starter | Begins with oil flasks and a spark of fire wizardry. |
| Saboteur | Spanner in the Works | Trapper. Constructs and machines strike you for less. |

**Religious Infidel**

| Crime | Perk | Effect |
| --- | --- | --- |
| Blood Magician | Red Arts | Knows blood wizardry. Churches and clerics turn you away. |
| Atheist | Unbeliever | Cannot pray. Curses and hostile magic slide off more often. |

**Corrupt Official**

| Crime | Perk | Effect |
| --- | --- | --- |
| Extortioner | Leverage | Begins rich. Intimidation works on common folk. |
| Perjurer | Silver Tongue | Charismatic. Lies told in encounters are believed. |
| Bribable | Everyone Has a Price | Guards who have not yet attacked can be paid to look away. |

### Smuggler

You moved what the crown forbids.

**Narcotics**

| Crime | Perk | Effect |
| --- | --- | --- |
| Substance Addict | Chasing It | Potions last half again as long. Go too long without one and you shake. |
| Supplier/Dealer | Product Knowledge | Begins with identified potions; traders pay you more. |

**Radioactives**

| Crime | Perk | Effect |
| --- | --- | --- |
| Polonium | Blue Death | Your blows irradiate. It has cost you some endurance. |
| Plutonium | Warm Glow | You shine in the dark and sicken foes beside you. Your own health suffers. |

### Bandit

You took what was not yours, by force.

| Crime | Perk | Effect |
| --- | --- | --- |
| Armed Robber | Came Prepared | Begins with a real weapon. Intimidation works on common folk. |
| Soul Stealer | Thief of Breath | Every kill restores Focus. A whisper of dark wizardry. |
| Racketeer | Protection Money | More gold found. Criminals and bandits deal fairly with you. |

### Sinner

You broke the church’s law, which is also the king’s.

| Crime | Perk | Effect |
| --- | --- | --- |
| Adulterer | Scarlet Letter | Charming. Nymphs and succubi look on you kindly. |
| Homosexual | Found Family | Condemned for love. Those who walk with you are stronger and never desert. |
| Witch | Familiar | Begins with a cat familiar and dark wizardry. Fire hurts you more; clerics refuse you. |

### Murderer

Someone is dead because of you.

| Crime | Perk | Effect |
| --- | --- | --- |
| Manslaughterer | Did Not Mean To | Strong hands, a knack for breaking bones. |
| Assassin | Paid in Advance | Stalker and poisoner. Begins with a dagger and venom. |
| Animal Abuser | Marked by Beasts | Animals smell it on you: they attack on sight and none will serve you. You know where they are soft. |

### Idiot

The court found you too foolish to be free.

| Crime | Perk | Effect |
| --- | --- | --- |
| Mental handicap | Overlooked | Nobody watches you closely: foes notice you later. Tough and lucky. |
| Drunkard | Hollow Leg | Begins with booze. Booze mends you instead of muddling you. |
| Drug Addict | Tolerance | Sickness, confusion and visions from potions pass in half the time. |

## 1.) What is your Knowledge? (Mutable)

Your Knowledge starts its skills at level 2 and trains them half again as fast. Every skill rises by use; skills outside your Knowledge are acquired from spellbooks, runes, teachers and practice.

### Rogue Art

Quiet work in dark places. Starting kit: dagger, lockpick, lockpick, venom, dark cloak.

| Skill | Effect |
| --- | --- |
| Poisoning | Venom on your weapon bites harder and lasts longer. |
| Trapping | Spot, disarm and set traps. |
| Stealing | Pick pockets and lift goods from shops. |
| Silence | Your movement makes less noise. |
| Stalking | Blows against the unaware strike far harder. |
| Skulking | Harder to see, most of all in darkness. |
| Lockpick | Open locked doors, cells and chests. |

### Death Sorcery

Power bought with life. Starting kit: skull staff, robe.

| Skill | Effect |
| --- | --- |
| Blood Wizardry | Spells paid for in your own blood. |
| Dark Wizardry | Fear, decay and the walking dead. |
| Divine Wizardry | Mending and judgement. |

### Elemental Wizardry

The four old forces. Starting kit: quarterstaff, robe.

| Skill | Effect |
| --- | --- |
| Ground Wizardry | Stone and tremor. |
| Water Wizardry | Ice and flood. |
| Fire Wizardry | Flame. |
| Electric Wizardry | Lightning. |

### Melee Insight

Steel at arm’s length. Starting kit: long sword, leather jerkin, buckler.

| Skill | Effect |
| --- | --- |
| Bone Cracking | Blunt weapons hit harder and stun. |
| Stabbing | Piercing weapons hit harder and bleed. |
| Critical Hit Chance | More melee blows are critical. |
| Massive Critical Hits | Critical blows do more. |
| Attack Speed | Swing faster. |
| Reach | Strike from further away. |
| Cleave | One swing carries into the foes behind. |
| Armor Pierce | Ignore part of a foe’s armor. |

### Ranged Insight

Death from across the room. Starting kit: bow, arrow, arrow, arrow, leather jerkin.

| Skill | Effect |
| --- | --- |
| Penetration | Shots pass through to the next foe. |
| Attack Speed | Draw and loose faster. |
| Arrow Speed | Faster, flatter, harder to dodge shots. |
| Armor Pierce | Shots ignore part of a foe’s armor. |

### Acuity Skills

Will made manifest upon a weapon. Starting kit: short sword, leather jerkin.

| Skill | Effect |
| --- | --- |
| Burning Weapon | Wreathe your weapon in flame. |
| Frozen Weapon | Rime your weapon; blows slow. |
| Shocking Weapon | Charge your weapon; blows stun. |
| Toxic Weapon | Your weapon weeps poison. |

### Bartering

Everything is for sale. Starting kit: club, fine coat, 120 gold.

| Skill | Effect |
| --- | --- |
| Dealing | Buy for less, sell for more. |
| Charisma | Encounters go your way; beasts and people follow you. |
| Eccentricity | Strange offers, stranger luck. |

### Fishing

Patience by dark water. Starting kit: fishing rod, spear, loaf of bread, loaf of bread.

| Skill | Effect |
| --- | --- |
| Casting Distance | Reach the deep water where the strange things are. |
| Casting Speed | Less time per cast. |
| Fish Sensitivity | Feel the bite; lose fewer catches. |

Spells: Blood Drain (Blood Wizardry 1), Hemorrhage (Blood Wizardry 4), Terrify (Dark Wizardry 1), Raise Dead (Dark Wizardry 4), Mend (Divine Wizardry 1), Smite (Divine Wizardry 4), Stone Spike (Ground Wizardry 1), Tremor (Ground Wizardry 4), Ice Shard (Water Wizardry 1), Tidal Push (Water Wizardry 4), Firebolt (Fire Wizardry 1), Fireball (Fire Wizardry 4), Spark (Electric Wizardry 1), Chain Lightning (Electric Wizardry 4).

## 2.) Positive Physical Attributes (Mutable)

| Attribute | Effect | On the body |
| --- | --- | --- |
| Strength | Melee damage, carrying, forcing doors | Broader shoulders, thicker arms |
| Endurance | Health, hunger, resisting poison | Deeper chest |
| Intelligence | Spell power, Focus, reading | Larger brow |
| Acuity | Accuracy, crits, spotting traps and secrets | Sharper, brighter eye |
| Speed | Movement and action speed | Longer, leaner legs |
| Luck | Loot, chance events, prayer | A charm at the belt |
| Faith | Prayer, healing received, divine power | A holy pendant |
| Brain Health | Skill learning; resisting confusion and madness | Clear brow, or a bandaged skull |
| Divinity | Focus regeneration, resisting magic | A halo, faint to bright |
| Intrigue | Stealth, deceit, betrayal | Shadowed eyes, a turned-up collar |

## 2.) Negative Physical Attributes (Immutable)

| Attribute | Effect | On the body |
| --- | --- | --- |
| Age | The young are weak and quick to learn; the old are slow, frail and wise. | Hair greys, back stoops, beard lengthens |
| Gender | The law burdens each differently. Men are marked for the levy: guards notice them sooner. Women may hold no coin in their own name: merchants and the church charge them more. | Frame, hair, beard |
| Insanity | You see and hear what is not there. Sometimes you act on it. | Wide staring eye, wild hair |
| Bone Weakness | Blunt blows and falls break you. | Thin bowed limbs, a splint |
| Heart Disease | Long exertion ends in a seizure of the chest. | Blue-grey pallor |
| Cancerous | Health is capped lower and wounds close slowly. | Lumps, hair loss, sallow skin |
| Shaky | Shots stray, picks slip, potions spill. | The whole figure trembles |
| Moronic | Skills come slowly; scrolls are misread. | Slack jaw, low brow |
| Imbued | Raw magic lives in your flesh: surges, misfires, and things notice you. | Glowing veins and runes |

## 3.) Ascend with Caution

Each sub-bullet is a separate generated area. Exits are marked X (walk off the end), Y (stairs) or Z (a door into the depth). Length is tiles of main path; the main road totals about two hours of walking.

### 1. Dungeon

A god forbidden gaol deep beneath the royal keep.

| Area | Road | Levels | Depth below surface | Leads to | Master |
| --- | --- | --- | --- | --- | --- |
| Prison Cells | main | 7 | 100 to 94 | Storage Closet (side door); Labour Pit (hidden trapdoor); Torture Room (ladder up) |  |
| Torture Room | main | 7 | 93 to 87 | Prison Cells (ladder down); Experimental Lab (hidden trapdoor); Labour Pit (ladder up) |  |
| Storage Closet | side | 1 | 93 | Prison Cells (side door); Hidden Tunnel (side door); Hidden Tunnel (hidden trapdoor) |  |
| Hidden Tunnel | side | 3 | 79 to 77 | Storage Closet (side door); Storage Closet (hidden trapdoor); Liquor Cellar (side door) |  |
| Overseer’s Quarters | main | 7 | 72 to 66 | Experimental Lab (ladder down); Halls (hidden trapdoor); Liquor Cellar (ladder up, Gaol Key) | the Overseer |
| Labour Pit | main | 7 | 86 to 80 | Torture Room (ladder down); Prison Cells (hidden trapdoor); Experimental Lab (ladder up) |  |
| Experimental Lab | main | 7 | 79 to 73 | Labour Pit (ladder down); Torture Room (hidden trapdoor); Overseer’s Quarters (ladder up) |  |

### 2. Keep

Gilded halls where the Imperator Majesty holds court.

| Area | Road | Levels | Depth below surface | Leads to | Master |
| --- | --- | --- | --- | --- | --- |
| Throne Room | side | 1 | 47 | Halls (side door); Treasure Trove (side door, Vault Key) | the Imperator Majesty |
| Royal Quarters | side | 2 | 53 to 52 | Halls (side door) | the Castellan |
| Halls | main | 6 | 59 to 54 | Liquor Cellar (ladder down); Overseer’s Quarters (hidden trapdoor); Royal Quarters (side door, Royal Key); Throne Room (side door); Fancy Room (ladder up) |  |
| Fancy Room | main | 6 | 53 to 48 | Halls (ladder down); Halls (ladder up) |  |
| Liquor Cellar | main | 6 | 65 to 60 | Overseer’s Quarters (ladder down); Hidden Tunnel (side door); Halls (hidden trapdoor); Halls (ladder up) |  |
| Treasure Trove | side | 1 | 47 | Throne Room (side door); Bank (hidden trapdoor) |  |

### 3. Barracks

Drill yards and arsenals of the royal host.

| Area | Road | Levels | Depth below surface | Leads to | Master |
| --- | --- | --- | --- | --- | --- |
| Arsenal | side | 2 | 42 to 41 | Halls (side door) | the Marshal of Iron |
| Halls | main | 5 | 47 to 43 | Fancy Room (ladder down); Arsenal (side door, pick); Liquor Cellar (hidden trapdoor); Workshop (ladder up) |  |
| Fields | main | 5 | 37 to 33 | Workshop (ladder down); Grassy Field (side door, Gate Key); Passage (ladder up) |  |
| Workshop | main | 5 | 42 to 38 | Halls (ladder down); Dwarven Residence (hidden trapdoor); Fields (ladder up) |  |

### 4. Cavern

The old dark under the hill.

| Area | Road | Levels | Depth below surface | Leads to | Master |
| --- | --- | --- | --- | --- | --- |
| Passage | main | 4 | 32 to 29 | Fields (ladder down); Den (hidden trapdoor); Chamber (ladder up) |  |
| Chamber | main | 5 | 28 to 24 | Passage (ladder down); Moat (hidden trapdoor); Pitch Alcove (ladder up) |  |
| Pitch Alcove | main | 4 | 23 to 20 | Chamber (ladder down); Forest (hidden trapdoor); Canyon (ladder up) |  |
| Canyon | main | 5 | 19 to 15 | Pitch Alcove (ladder down); Temple (ladder up) |  |
| Temple | main | 5 | 14 to 10 | Canyon (ladder down); Hedge Maze (hidden trapdoor); Monster Encampment (ladder up) |  |
| Den | main | 5 | 5 to 1 | Monster Encampment (ladder down); Passage (hidden trapdoor); Grassy Field (ladder up) | the Deep Mother |
| Monster Encampment | main | 4 | 9 to 6 | Temple (ladder down); Goblin Hideout (side door); Dwarven Residence (side door); Den (ladder up) |  |
| Goblin Hideout | side | 2 | 5 to 4 | Monster Encampment (side door) | the Goblin King |
| Dwarven Residence | side | 2 | 5 to 4 | Monster Encampment (side door); Workshop (hidden trapdoor) |  |

### 5. Bazaar

Coin, contraband and cutthroats in the castle town.

| Area | Road | Levels | Depth below surface | Leads to | Master |
| --- | --- | --- | --- | --- | --- |
| Grassy Field | main | 1 | surface | Den (ladder down); Street (gate); Fields (side door) |  |
| Street | main | 1 | surface | Grassy Field (gate); Alleyway (gate); Bank (side door) |  |
| Alleyway | main | 1 | surface | Street (gate); Market (gate) |  |
| Market | main | 1 | surface | Alleyway (gate); Cafe (gate); Merchant (side door) |  |
| Merchant | side | 1 | surface | Market (side door) |  |
| Bank | side | 2 | surface | Street (side door); Treasure Trove (hidden trapdoor) | the Guildmaster of Coin |
| Cafe | main | 1 | surface | Market (gate); Moat (gate) |  |

### 6. Kingdom

The last miles. Beyond the outer wall lies free land.

| Area | Road | Levels | Depth below surface | Leads to | Master |
| --- | --- | --- | --- | --- | --- |
| Moat | main | 1 | surface | Cafe (gate); Hedge Maze (gate); Chamber (hidden trapdoor) | the Moat Serpent |
| Hedge Maze | main | 1 | surface | Moat (gate); Plantation (gate); Temple (hidden trapdoor) |  |
| Plantation | main | 1 | surface | Hedge Maze (gate); Shanty (gate) |  |
| Shanty | main | 1 | surface | Plantation (gate); Hills (gate) |  |
| Hills | main | 1 | surface | Shanty (gate); Forest (gate) |  |
| Forest | main | 1 | surface | Hills (gate); Summer Palace (gate); Pitch Alcove (hidden trapdoor) |  |
| Summer Palace | main | 1 | surface | Forest (gate); Snowy Plantation (gate) |  |
| Snowy Plantation | main | 1 | surface | Summer Palace (gate); Snowy Shanty (gate) |  |
| Snowy Shanty | main | 1 | surface | Snowy Plantation (gate); Snowy Hills (gate) |  |
| Snowy Hills | main | 1 | surface | Snowy Shanty (gate); Snowy Forest (gate) |  |
| Snowy Forest | main | 1 | surface | Snowy Hills (gate); Winter Palace (gate) |  |
| Winter Palace | main | 1 | surface | Snowy Forest (gate); FREE LAND (gate, boss) | the Lord Executioner |

## 4.) Global Friendly Random Encounters

Any of these can appear in any area. The tier is rolled first (odds below), then one encounter inside it.

### Common Encounters (50% of encounters)

* **Trader**: Coin first. Then we talk.
* **Traveler**: Long road. Longer for you, by the look of that brand.

### Rare Encounters (36% of encounters)

* **Nomad**: A pale strider, broken to the saddle. Swift as regret.
* **Chemist**: Do not drink what you cannot name.
* **Cultist**: Blood for knowing. A fair trade.
* **Baker**: Bread. Real bread. No sawdust.
* **Church**: A wayside church, and its keeper. The door is open to the faithful.
* **Armorsmith**: Hold still. This will not fit, but it will hold.
* **Nymph**: She smiles as though she has known you a long time.
* **Cleric**: Even the condemned may be mended.
* **Trapped Prisoner**: Please. The lock is rusted through. Just pull!
* **Criminal**: You are no guard. Good. Neither am I.
* **Bandit**: This stretch has a toll. I am the toll.
* **Victim**: They took everything. I cannot stand.

### Extra Rare Encounters (11.5% of encounters)

* **Big Chief**: You fight well for a soft thing. Fight me, or pay me.
* **Mapmaker**: I drew this place before it was built.
* **Wandering Jew**: The wanderer of legend, who cannot rest until the world ends. He has seen this kingdom rise. He expects to see it fall.
* **Djinni**: ONE WISH, MORTAL. CHOOSE POORLY.
* **Stalker**: You only see it because it lets you. It has been behind you for some time.
* **Satanic Demon**: It offers you a contract. The ink is warm.

### Miraculous Encounters (2.5% of encounters)

* **Pleasure Succubus**: She asks nothing but an hour of your company. Nothing has ever been so obviously a trap.
* **Legendary Fisherman**: Caught this one in a puddle. Luck is everywhere, friend.
* **Koko the Ape**: (Koko regards you with enormous patience.)

## Items (Identification System)

* **Weapons** (18): club, mace, war hammer, dagger, short sword, spear, long sword, axe, great axe, quarterstaff, skull staff, bow, crossbow, sling, shock baton, plasma cutter, rail-sling, pick-axe
* **Armor** (32): prison rags, leather jerkin, robe, fine coat, furs, chain hauberk, plate harness, hazard suit, dark cloak, fur cloak, leather cap, iron helm, gloves, gauntlets, boots, iron boots, buckler, kite shield, leather harness, boned corset, corded silks, war-maiden plate, night silks, blood-laced corset, chain-link harness, beast-hide wrap, slit cult robe, bone-mail, witch's hat, straw hat, feathered hat, hooded cloak
* **Potions** (18): healing, extra healing, speed, gain strength, clarity, true sight, invisibility, levitation, sickness, confusion, blindness, hallucination, sleeping, acid, booze, water, oil, venom
* **Scrolls** (54): identify, enchant weapon, enchant armor, remove curse, teleportation, magic mapping, fire, light, scare monster, create monster, destroy armor, amnesia, gold detection, taming, genocide, punishment, charging, earth, Poisoning, Trapping, Stealing, Silence, Stalking, Skulking, Lockpick, Blood Wizardry, Dark Wizardry, Divine Wizardry, Ground Wizardry, Water Wizardry, Fire Wizardry, Electric Wizardry, Bone Cracking, Stabbing, Critical Hit Chance, Massive Critical Hits, Attack Speed (blade), Reach, Cleave, Armor Pierce (blade), Penetration, Attack Speed (bow), Arrow Speed, Armor Pierce (bow), Burning Weapon, Frozen Weapon, Shocking Weapon, Toxic Weapon, Dealing, Charisma, Eccentricity, Casting Distance, Casting Speed, Fish Sensitivity
* **Wands** (24): striking, magic missile, fire, cold, lightning, sleep, slow monster, opening, teleport away, polymorph, digging, nothing, light, secret door detection, create monster, enlightenment, locking, probing, speed monster, undead turning, cancellation, make invisible, death, wishing
* **Rings** (12): protection, regeneration, searching, stealth, might, hunger, teleportitis, fire resistance, warmth, aggravate monster, levitation, free action
* **Amulets** (6): life saving, strangulation, second sight, versus poison, reflection, warding
* **Comestibles** (14): loaf of bread, hardtack, cheese, apple, raw meat, fish, golden carp, strange mushroom, meat pie, mug of ale, waterskin, roast meat, grilled fish, vial of antivenom
* **Tools** (11): lockpick, skeleton key, torch, lantern, fishing rod, the Legendary Rod, trap kit, saddle, bandage, whetstone, holy symbol
* **Gems** (8): ruby, sapphire, emerald, diamond, worthless piece of red glass, worthless piece of blue glass, worthless piece of green glass, worthless piece of white glass
* **Spellbooks** (36): spellbook of Blood Wizardry, spellbook of Dark Wizardry, spellbook of Divine Wizardry, spellbook of Ground Wizardry, spellbook of Water Wizardry, spellbook of Fire Wizardry, spellbook of Electric Wizardry, manual of Poisoning, manual of Trapping, manual of Stealing, manual of Silence, manual of Stalking, manual of Skulking, manual of Lockpick, manual of Bone Cracking, manual of Stabbing, manual of Critical Hit Chance, manual of Massive Critical Hits, manual of Attack Speed (blade), manual of Reach, manual of Cleave, manual of Armor Pierce (blade), manual of Penetration, manual of Attack Speed (bow), manual of Arrow Speed, manual of Armor Pierce (bow), manual of Burning Weapon, manual of Frozen Weapon, manual of Shocking Weapon, manual of Toxic Weapon, manual of Dealing, manual of Charisma, manual of Eccentricity, manual of Casting Distance, manual of Casting Speed, manual of Fish Sensitivity
* **Runes** (4): rune of the Burning Weapon, rune of the Frozen Weapon, rune of the Shocking Weapon, rune of the Toxic Weapon
* **Ammunition** (3): arrow, bolt, sling stone
* **Keys** (5): cell key, Gaol Key, Royal Key, Vault Key, Gate Key

## Bestiary

gaol rat, jailer, flayed thrall, torturer, prisoner’s ghost, lab automaton, escaped specimen, glowing sludge, mimic, royal hound, halberdier, court sorcerer, gilded sentinel, royal guard, the Castellan, the Overseer, the Imperator Majesty, man-at-arms, arbalist, siege drone, drill sergeant, war dog, the Marshal of Iron, cave bat, goblin, goblin shaman, giant spider, cave lurker, cave worm, troll, skeleton, dwarf, dwarven rivet-gun, the Deep Mother, the Goblin King, cutpurse, sellsword, town watchman, street dog, rad-smuggler, tax collector, shopkeeper, the Guildmaster of Coin, border wolf, tusker, bear, outrider, border ranger, highwayman, inquisitor, hedge shade, scarecrow, snow wolf, yeti, frost wraith, palace guard, the Moat Serpent, the Lord Executioner, the Demon, the Stalker, cat, tame rat, mongrel, freed prisoner, fellow criminal, risen bones, pale strider, warg, Koko the Ape, high elf, dark elf, wood elf, frost elf, faun, minotaur, orc, orc brute, orc shaman, dwarf forgemaster, gnome, gnome tinker, legionary, velite, centurion, giant, kobold, kobold slinger, skeleton archer, bone knight, zombie, bloated dead, lich, troglodyte, cro-magnon, bone-caller, drake, dragon, slime, king slime, ochre ooze, gelatinous cube, wraith, vampire, vampire bride, trader, baker, blacksmith, priest, enchantress, alchemist.
