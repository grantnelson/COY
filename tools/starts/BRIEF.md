# Brief: write the new beginnings for one severity of Crimes of Yore

You are writing data for a dark fantasy roguelike, "Crimes of Yore". The project is at the project root (READ ONLY for you: do
not edit anything there). You write ONE file: `work/starts/sev<K>.json`, where K is the severity you were given.

## What a beginning is

The hero wakes in a cell at the bottom of an under-jail, a hundred floors below the surface. A "beginning" is the thing that
happens in the first breath of the run that gets the cell door open: a card of text is shown, and the world outside the cell is
arranged to match it. The game already has thirty (read them: `src/jail.js`, the array `D.BREAKS`, about line 183). There will
now be TWENTY FOR EACH SEVERITY, and what happens must belong to that severity's place:

1. **The Drunk Tank** (petty crime: drunkards, addicts, the simple). A common pen by the stair, straw on the floor, barely locked. No irons. Four tiers up. The warders hardly care. Tone: squalid, careless, almost comic, and then not.
2. **The Common Cells** (lesser crime: perjurers, the bribable, adulterers). A barred cell among dozens. Somebody is always crying. No irons. Tone: crowded, overheard, other people's misfortune opening your door.
3. **The Irons** (grave crime: extortioners, dealers, manslaughterers, wildlings, atheists). A barred cell and a ball on your ankle. You can hear the questioners at their work. Tone: the machinery of the place; the torturers' business reaches down here.
4. **The Deep Cells** (high crime: spies, anarchists, saboteurs, witches, blood magicians, armed robbers). An iron door. Chained hand and foot. The rack is kept where you can see it. Tone: you are a matter of state; people with titles take an interest.
5. **The Oubliette** (unforgivable: war criminals, assassins, soul stealers). The bottom of everything. Chained to the wall in the dark, far from any stair, among those the crown wants forgotten. Tone: nobody has opened this door in years; what opens it is not a warder doing his rounds.

## The world (use it; sprinkle it, do not lecture)

- The realm is ruled by the **Imperator** ("the Imperator Majesty"). The under-jail is his. Above the seven tiers of cells are the torture rooms (questioners, torturers, sisters of mercy, confessors, penitents, iron maidens), then the labour pit (taskmasters, chain gangs, furnaces), then the experimental laboratory (things done to prisoners; noises like the sky tearing), the overseer's quarters, the liquor cellar, the keep.
- **The Jail Master** keeps the top tier of cells and "every key on seven floors". Warders are jailers, turnkeys, wardresses (a warder's coat, brass buttons, a whistle). Their hounds. A corpse collector with a cart. Slop is brought in buckets.
- **The kept**: some cells hold something chained to the wall that calls out as you pass. **The forgotten**: prisoners nobody remembers the charge for; drudges who scrub and are not looked at.
- **The order of the First Stone**: a secret lodge with chequered rooms under the jail, signets, knocks, favours owed. It reaches everywhere.
- **Jailers' signs**: a cipher cut into walls that says true things to those who can read it.
- The calendar: months such as Geol and Weodmath; years are "of the Count" (about 620 to 640). The moon is Phoebe. The stars have houses: the Jailer, the Widow.
- The gods answer prayer sometimes. The dead get up sometimes. Rats, slimes, ghosts of prisoners, flayed thralls ("a prisoner who stopped being one").
- Names are British, Old English or Arabic in feel: Wulfric, Eadburh, Hamo, Zaynab, Tariq, Clemence. No modern words. No jokes that break the world.
- Tone: dark, hard, adult, dry. Short sentences. The existing thirty are the model: concrete, physical, one image, one turn. "Damp has been at the lock for longer than you have been here. Tonight you lean on the door and it simply opens."
- Dark and, where it fits, sensual in the way the rest of the game is (a wardress's unbuttoned coat, a courtesan's perfume on a bribe): costume-level and suggestive only, never explicit. EVERY PERSON IS AN ADULT. Do not write children into these at all.
- Never use the old spelling of "jail" (the one that begins g-a-o). Write jail, jailer.
- Do not use em dashes. No semicolons where a full stop will do.

## What makes a good one

- It draws the player in at once and tells them where they are and what they are: a prisoner of THIS severity. The first minute of play should be what the card promised.
- It is different from the others in what the player must DO in the first ten seconds: slip past a sleeper, fight one warder with a key, run from three rats, wade, squeeze through a hole hurt, follow a stranger's gift, wake outside the cell.
- It leaves one question open about the world.
- Variety across your set: about a third give the player something (a key, bread, a companion, a weapon, knowledge), about a third cost something (life, a wound, noise, the dark), about a third set a creature on them or near them. Do not make them all fights.
- Difficulty by severity: severity 1 and 2 should mostly be gentle or merely tense; 3 mixed; 4 and 5 harsher and stranger. Never more than three creatures, and anything with two or more awake creatures on the hero at once must be marked `"hard": 1` (at most three hard ones in your set). The hero is weak, in irons at severity 3 and up, without their kit.
- Rarer ones are better for the player and more wondrous: uncommon is a stroke of luck or strangeness; rare is a gift from the world; "incredible" is something almost nobody will ever be given, and should read like a legend.
- DO NOT repeat an idea the existing thirty already use (read them first), and do not repeat yourself.

## The file

A JSON array. Each element:

```json
{ "rar": "common", "t": "The Bell Rope",
  "d": "The bell that calls the night warders has been ringing for an hour and nobody has come. When the rope finally parts, the turnkey outside your pen swears, drops his ring, and runs for the stair.",
  "art": ["bell", "greatkeys"],
  "ops": [["unlock"], ["cellkey"], ["prop", "greatkeys", "door"], ["prop", "ropecoil", "out"], ["foe", "jailer", 8, { "aware": 0 }], ["noise", 12]] }
```

- `rar`: "common", "uncommon", "rare", "incredible". Your counts are given in your task.
- `t`: the title, 3 to 28 characters, unique.
- `d`: the words on the card, 90 to 270 characters. Second person, present or recent past.
- `art`: one or two furniture ids (from the list below) that stand on the top of the card as its picture. Choose the one object the beginning is about.
- `hard`: 1 if two or more awake creatures are on the hero at once.
- `ops`: what is done to the world, in order.

### ops

Exactly ONE of these four must be present:
- `["unlock"]` the cell door is shut but no longer locked.
- `["open"]` the cell door stands open.
- `["hole"]` the door and a piece of wall are gone; rubble.
- `["out"]` the hero begins just outside the cell (the door stays locked behind them).

The rest are optional:
- `["alldoors"]` every door on the tier opens.
- `["foe", id, where, opts]` a creature. `where`: `"door"` (in the doorway), `"in"` (in the cell with you), or a number 2 to 12 (that many paces down the passage). `opts` (all optional): `{"key":1}` it carries a cell key; `{"aware":0}` it has not noticed you (1: it has heard something; default: it is on you); `{"sleep":60}` asleep for that many seconds; `{"hp":0.5}` at half its life. Creatures you may use: rat, jailer, thrall, slime, torturer, ghost, zombie, hound, wardress, cellbrute, sister, penitent, fleshknot, specimen, and the harmless wretch and drudge (forgotten people who do not fight).
- `["cellkey"]` a cell key in the pack (the hero must still choose to use it on door or irons). `["key"]` a cell key AND the irons fall away at once.
- `["free", "text"]` the irons are struck off, with a line saying how (severity 3 and up only).
- `["ally", "what they are called"]` a fellow prisoner fights beside the hero, e.g. "the one from the next cell".
- `["give", itemId, n]` items into the pack. `["drop", itemId, where]` an item lying on the floor (`where`: "in", "out", "door" or 2 to 12).
- `["gift", class, level]` a random good item, identified: class is weapon, armor, ring, amulet, potion, scroll, wand or food; level 0 to 40 (rare and incredible only above 10).
- `["gold", n]` 1 to 200.
- `["hurt", share, "Killed by ...", kind]` the hero loses that share of their life (0.01 to 0.3); the text is what the death screen says if it kills them; kind is "blunt", "fire" or "phys".
- `["hp", share]` life set to that share. `["fp", share]` Focus set to that share.
- `["status", name, seconds, strength]` name: slow, burn, bleed, poison, blind, confuse, glow, haste, invis, fear. (Not halluc: nobody begins hallucinating.)
- `["luck", n]` -3 to 3. `["attr", id, n]` an attribute up or down by at most 2 (str, end, int, acu, spd, lck, fth, brn, div, itr): rare and incredible only.
- `["noise", r]` a noise that carries r paces (up to 30): brings whatever hears it.
- `["calm"]` every creature on the tier forgets about you for a while. `["sleepfoes", seconds]` every creature on the tier sleeps.
- `["seen"]` the hero knows the plan of the whole tier. `["signs", n]` the hero learns n of the jailers' signs (up to 8).
- `["wet"]` soaked: slowed, bread ruined, torch out. `["dark"]` every light near the cell is out.
- `["prop", furnitureId, where]` furniture set down: "in" (a corner of the cell), "out" (the passage by the door), "door" (right at the door), or 2 to 12. USE THESE: they are what makes the card true. Two to four per beginning.
- `["stain", "in" or "out", n]` blood on the floor, n marks (up to 8).
- `["note", "TITLE", "text"]` a scrap of writing in the cell the hero can read (E): 40 to 420 characters. Use this for lore: a previous tenant, a warder's list, a line of a letter. At most a third of your beginnings.
- `["log", "text"]` one more line in the message log after the card.

### Items you may give or drop
bread hardtack cheese apple meat ale waterskin; bandage torch lantern lockpick whetstone holysymbol; club dagger gutknife shortsword staff sling sickle; stone arrow; potions: healing speed might focusp sight invis booze water oil; scrolls: identify uncurse teleport mapping light scare; junk: bone rag shard candlestub oldcoin dice oddkey cup trencher spoon emptybottle quill inkpot loveletter perfume silkcord; cellkey.

### Furniture you may set down (ids)
barrel crate cask torch lamp table bed chains bones cage cart sign scaffold banner altar coffin tomb gibbet bonepile slimepool rathole cushion rug candelabra desk shackles stocks block pikehead brazier skullpile bloodpool gallows strawpile bucket ballchain rubble lectern tombstone deadman chair torchout splinters bedroll ashes bench stool longtable footlocker keyrack toolrack tooltable strapchair slab meathook sacks cookpot screen mirror tub trough washstand wheelbarrow bier candlestand writingdesk drain hangcage noticeboard bell urn pillory soot puddle rushes sawdust petals bloodsand kennelstraw cobweb ropepost weaponbarrel gong incenseburner kneeler offertory skullheap winch dissectslab instrumenttray drainbucket dogcage feedtrough chainpost headblock axestand headbasket hoodrack booklectern inkdesk scrollrack dicetable cardtable tallyboard winejug brandrack brandbrazier restraintpost tongsbucket blackcandles bloodbowl effigy herbrack pillchest scales leechjar washtub dryingline linenbasket shroudedbody coffinstack embalmtable winebucket rosevase contraband hoodedlantern ropecoil barrow cultmask skeletonchair strongbox ledgerdesk vialrack toadjar velvetrope seep greatkeys lashrack ironsrack j_bone j_rag j_shard j_candlestub j_oldcoin j_dice j_oddkey j_cup j_trencher j_spoon j_emptybottle j_quill j_inkpot j_nails j_carddeck j_perfume j_silkcord j_waxletter j_tornwarrant j_cordend j_blindkey chalkcircle

## How to work

1. Read the existing thirty in `/home/claude/coy/src/jail.js` (search for `D.BREAKS = [`), and skim `/home/claude/coy/notes/roster.md` for the creatures.
2. Write your file.
3. Check it: `cd /home/claude/coy && tools/starts/check.sh <K> work/starts/sev<K>.json`. It validates every field and then actually starts a run with each beginning. Fix every `BAD` line. Read every `warn` line and fix it unless you meant it (a beginning that starts the hero under half life, or dead in six seconds if they stand still, is too cruel for anything but severity 5, and even there for one at most).
4. Read your own set through once more as a player would meet them. Cut any that are merely a different word for another. Make each one earn its place.
5. Finish with `CHECK OK`. Your final message: the counts by rarity, the titles, and anything you were unsure about. Do not paste the file.
