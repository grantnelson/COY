# Crimes of Yore — v0.6 "Your Time Is Come"

A dark, hard, isometric roguelike ARPG sketch built word for word on `docs/crimes_of_yore.md`.
No dependencies, no asset files: open `index.html` in a browser.

## What it is

* **Isometric, free movement.** You walk in any direction (click or WASD). The camera follows you; the wheel zooms.
* **100 floors to the surface.** The Dungeon, Keep, Barracks and Cavern are 100 generated levels below ground,
  joined by ladders. The Bazaar and the Kingdom are the surface. Every sub-bullet of the doc is its own area.
  Hidden trapdoors join far-apart areas for those who search (X).
* **Infinite time.** Nothing moves unless you act. Stand still and arrows hang in the air.
* **Races and afflictions.** Elves (high, dark, wood, frost), fauns, minotaurs, orcs, goblins, dwarfs, gnomes, Romans,
  giants, kobolds, skeletons, zombies, dragons, liches, troglodytes, Cro-Magnons, oozes, slimes and gelatinous cubes.
  Each race has its own afflictions (Rotting, Melting, Charred, Horrid, Gilded...) that repaint the model and change the fight.
* **Real 3D models, pre-rendered.** `src/r3.js` is a small software 3D renderer. Every character, creature and prop
  is a 3D model, rendered to a sprite for each of 8 facings and each animation frame the first time it is needed.
* **Everything generated per run** from the seed: levels, textures, weather, temperature, wind, item appearances.
* **Sound.** Every creature has its own synthesised cry when it notices you. Levels drip, creak and moan.
  Click your character and they speak: the words follow their crime and state, the voice their age and gender.
* **Diablo-style loot.** Rarity (magic, rare, exalted), prefix and suffix affixes in tiers gated by item level, low-skewed rolls with a quality percentage, men's and women's cuts, and gear sized for the creature that dropped it. Heads are sculpted (jaw, chin, cheeks, eye sockets, lips) and a woman's figure is built as one surface from hip to thigh. The body always shows exactly what is worn, slot by slot: body, head, cloak, hands, feet, amulet, rings, weapon and shield. Take everything off and you stand in smallclothes (a red bikini, or red boxers with white spots). What you wear is by trade: you begin in your crime's and Knowledge's kit (the Adulterer in a strapped harness) and every other outfit, 17 in all, is found as loot.
* **The gaol you start in.** Each crime has a severity from 1 to 5, and that is the difficulty of the run. The Drunk
  Tank is a pen four tiers up, near the stair. The Oubliette is the very bottom, far from any stair, in irons. The
  creation screen shows your cell and lets you hear it. Irons (ball and chain from severity 3, manacles from 4) come
  off with a warder's key, a lockpick or an anvil.
* **Thirty beginnings.** You get out because something happens: 20 common (80% between them), 5 uncommon (15%),
  3 rare (4.5%) and 2 that almost nobody will see (0.5%). The gaoler opens the door and says your time is come; an
  argument outside takes out the wall; and so on up to the Imperator himself.
* **Written on.** Notes on desks, scratchings and paintings on walls, and signs in a cipher. A sign always says
  something true about this run (what a potion or wand really is, how the way up is locked). You learn the cipher a
  letter at a time, from crib sheets and from studying it.
* **A body for each trade.** Every pairing of crime and trade has its own fixed attributes, one lower across the
  board than before; three points are yours to place and only those can be taken back.
* **Skills come from books.** Nothing is known at the start. The books of your trade are in your pack, unidentified:
  read them. Every one of the 36 skills has a book (rare at the bottom, commoner near the sky) and a scroll that
  lends mastery for two minutes. A skill you were never taught does not grow by use.
* **Wands.** 24 kinds with charges, after the old roguelikes: striking, magic missile, fire, cold, lightning, sleep,
  slow, speed, opening, locking, digging, light, probing, secret door detection, enlightenment, undead turning,
  cancellation, create monster, make invisible, teleport away, polymorph, death, wishing, nothing.
* **v0.15, rooms.** (`src/rooms.js`.) Zone recipe books (`D.ROOMS.book`, `D.ROOMS.recipes`: 30 room kinds) furnish built rooms generatively along walls; 34 new furniture models; no furniture on cave or open floors; reachability of every portal, object, creature and doorway is rechecked and an offending room emptied. Conversations (unintelligible voices, slower to notice) and quarrels between creatures are staged on arrival (`D.ROOMS.talk`, `.brawl`). Tests: section ROOMS (90 floors against an unfurnished baseline).
* **v0.16, other ways.** (`src/ways.js`, `src/rooms.js`.) Stairs as a second, never-barred way up on about two indoor floors in three (`D.STAIRS`, `COY.stairTo`, portals with `stair`, seated against a north or west wall, landing at the matching stair, watched by up to two of the floor's own creatures). Levers placed near their hatch (`src/world.js`). Half of locked doors only pulled to (`D.WAYS.unlock`). Room furniture is built in room axes (`D.ROOMS.axes`) so the four facings are true views; wall pieces use `D.ROOMS.rotFor`/`flip`; five zone palettes (`D.ROOMS.palettes`). 20 new models (`D.WAYS_MODELS`), room actions (`D.ROOM_ACTS`: bell, notice board, looking glass, divan, bath, idol), floor marks (`D.ROOMS.marks`), boudoir and shrine recipes, sleepers and vermin (`D.LIFE2`). The adulterer's harness shows the 'domina' fit again (`D.LOOT_LOOK.harness`). Tests: section WAYS.
* **v0.17, mending.** (`src/mend.js`.) No creature of the tower can be ordered aside (`g.hostile` drops any `bribed` that is not `why: 'paid'`); the two pardons give a head start (`g.lullAll`, `e.lull`, `D.MEND.lull`). The forgotten (`wretch`, `drudge`, `pilgrim`, tag `forgotten`, `D.MEND.forgotten`) bring the hostile share to about 96%. Movement: `g.move` caps body width at 0.42, `stepDir` in `src/game.js` slides round corners and falls back to the path field at a wall face, sleepers do not shove. `D.MEND.tidy` removes stacked scenery and loose props sealing a door, then refreshes `F.d0`. Furniture toughness (`D.MEND.tough`, `pr.dents`), doors `D.WAYS.doorHp = [45, 10]`. Rooms: faced pieces on far walls only (`D.ROOMS.low`), front tile kept clear, at least three wall pieces. Click paths avoid deep water for a hero who cannot swim (`g.goTo`). `g.an` and the log fix articles. Tests: section MEND.
* **v0.18, haunts.** (`src/haunts.js` models, `src/haunts2.js` rooms and rules, `design/ROOMS.md` the process.) 109 new props (`D.HAUNT_MODELS`) for 26 new room kinds; six are hidden (`D.ROOMS.hidden`, `D.ROOMS.hiddenBook`) and furnish only chambers behind a secret door. A zone's cap (`book[i][2]`) keeps the number of open furnished rooms per floor where it was. New room actions in `D.ROOM_ACTS` (gong and champion, black altar, chained book, card and dice tables, confessional, lotus pipes, well, tapped cask, mirrors). Floor marks are flat discs and wide round shapes are true cylinders (`CY`, `CZ`), not capsules. Progression (`D.PROGRESS`, `D.mainIndex`, `D.isStart`): no teleport traps or pads before main floor 10; the wake-up floor has no non-fixed encounters, no forgotten, no stair, and 0.62 (was 0.5) of normal creature density. Tests: section HAUNTS.
* **v0.19, repose.** (`src/repose.js`.) Sitting (`g.sit`, `p.sit`) and sleeping (`g.startSleep`, `p.slp`, kinds bed/roll/straw/floor) with rates and risk in `D.REPOSE`; `g.sleepRisk` (depth, darkness, awake creatures, recent noise, lairs, a cleared floor) and `g.ambush`. Time runs 4x seated and 8x asleep (main loop in `src/game2.js`). State lives on the hero so it saves. R beside a seat sits; Shift+R sleeps on the floor. Held axes, halberds and scythes turn their edge outward (`R3.weapon2(..., held)`). Tests: section REPOSE.
* **v0.20, inside things.** (`src/inside.js`.) The container screen is a picture of the furniture (`g.drawPeek`, called from `drawStash` in `src/things.js`): nine views (`D.INSIDE.view`), a slot layout per view (`D.INSIDE.layout`, tarot spreads on table tops), contents by furniture (`D.INSIDE.pool`, `g.stashOf`), eight new junk items. Table tops, shelves and racks become holders that never roll real loot. `g.sit` at a seat beside a table opens the table (`g.tableBy`, `g.peekAt`). Rest lists widened (`D.REPOSE.seats`, `.beds`); when E is taken the context adds `R: Sit` and `Shift+R: Sleep`. Tests: section INSIDE.
* **v0.21, foul airs.** (`src/airs.js`, `src/clangour.js`.) Every weather id has a row in `D.AIRS` (noise `hush`, notice range `seen`, damage multipliers `dmg`, `sleep`/`rest`, and per-weather effects: soak and rain to drink, coughing, spores, torches guttering via `g.gutter`, lightning seeking iron, scent on a draft); timers live on `g.run.clim.air` and `p.soak`, so they save; a `rag` in the pack is a mask (`g.airs.masked`). The tag under the corner map is placed by `D.AIRS.tagAt`. Rooms get a wall-to-wall floor by kind (`D.ROOMS.floorOf`, `D.ROOMS.layFloors` in `src/haunts2.js`); the bathing pool is one rectangle whose lip is set by variant bits (`D.ROOMS.poolBits`). The furniture panel is laid out in rows (`D.INSIDE.rows`). `src/clangour.js` adds 36 synthesised sounds, routes hits by what was struck (`g.hitMaterial`, `g.painVoice`), items by what they are (`g.itemSound`), furniture by its view, every old `gate` request by what is being opened, and sets the mix in `D.CLANGOUR`; `A.heard` logs requested sounds for tests. Tests: section AIRS.
* **v0.22, joinery.** (`src/seats.js`, `src/woodart.js`.) Seats have a front (`D.SEATS.face`, `.open`, measured on screen); `g.sit` turns a chair to its table, faces the hero the way the seat faces, and records where to draw him (`p.sit.dx/dy/h/ang`); `g.draw` draws him there without moving him in the world; chairs and pews are built in room axes and set to their table, wall or altar when a level is made (`D.SEATS.setChairs`). `src/woodart.js` paints the nine furniture views procedurally (boards, iron, stone, straw, cloth: `D.INSIDE.kit`), once per piece at 2x, cached (`D.INSIDE.paintView`); it owns the geometry (`D.INSIDE.geo`), the layout (`D.INSIDE.layout`), item drawing (`D.INSIDE.thing`) and the panel frame. Items in the views use close-up sprites (`COY.closeSprite`, `R3.propClose`). Tests: section JOINERY.
* **v0.23, at rest.** The furniture panel has no words but the name of the thing under the mouse (`g.drawPeek` in `src/inside.js`; rows in `D.INSIDE.rows`; the two picture buttons register as `TakeAll` and `StashClose`). Things are set out by sort (`D.INSIDE.kindOf`, eight kinds in `D.INSIDE.kinds`; rows planned by `rowsOf`, spaced by `across`, table zones in `D.INSIDE.zones`, all in `src/woodart.js`). The rigs have a seated pose (`sneak === 'sit'` in `src/r3.js` and `src/mesh.js`); `src/seats.js` chooses pose, lift and place per seat (`D.SEATS.floor`, `.lift`, `.out`, `.edge`), lays a sleeper along each bed (`D.SEATS.lie`, `p.slp.fx/fy/ang/h`; the renderer draws the lying figure by its feet), and only shows the table when you sit at it. Coffins and graves are not seats. Simulations kept in the notes: every real seat and bed sat on and slept on, every real piece of furniture opened and emptied. Tests: section JOINERY.
* **v0.24, on his own.** (`src/autoplay.js`.) Autoplay: `g.autoplay(on, why)` toggles it, `g.autoStep()` is one decision a frame (called from a `g.input` wrapper, which also keeps time flowing), `g.auto` is its session state (never saved; a save hook turns it off on load) and `D.AUTO` holds every number it uses, the five switches (`toggles`, defaults in `def`, stored in `COY.settings.auto` via `g.autoSet()`), the panel rectangle and the hot area over the time indicator. Order of a decision: warn (sight, then hearing) → self-care → fight (`bold` or `careful`) → what bars the way → own locker and irons → loot → the way on if pressing on (`onward`) → explore (`search`: nearest unseen edge or openable door over SEEN tiles only) → stop or `onward(true)`. Careful fighting: `canDodge`, the stand-outside-reach band, `fleeTile` (kiting route that never passes under a blade), `toChoke`, `retreat`. Keys: `kept`/`spare` hold a cell key back for the way on; locked doors only once `au.locks`. Per-object marks are `_auS` (seen, warned), `_auH` (heard), `_auSkip`, `_auIgn`, `_auTry`, `_auWay`; `scrub()` clears all but the first two each time it is begun. Tests: the AUTO section. Simulations kept outside the repo: every-floor soak and real-start batches (numbers in `patchnotes/v0.24.md`). The help page layout was also repaired (`src/hud.js`).
* **v0.25, round the corner.** (`src/game2.js`, `src/splash.js`, `src/autoplay.js`.) Walking no longer catches on corners or furniture. `g.lineFree(x0, y0, x1, y1)` asks whether a body 0.3 wide can walk a straight line (props block it, though they do not block sight); `g.steer(field, x, y)` follows the distance field but aims at the furthest tile on the way that passes `lineFree`, falling back to the middle of the hero's own tile; `g.walk` closes up to a wall with part-steps, keeps full pace when sliding along one, and `sidestep` finds the shift of up to half a tile that lets him past an edge he is pushing at. Autoplay marks an unaware creature across its path after 1.2 s without moving, and `D.AUTO.stuck` is 5.  Thrown potions: `g.potionHit(e, k, x, y, item)` is replaced in `src/splash.js`; every potion has a row in `D.SPLASH.fx` with `foe(f, m, buc, tier)` (or `burst`) and `self(buc)`; radius `D.SPLASH.r`, self-splash within `D.SPLASH.self`; creatures gain `st.haste` (speed), `st.blind` (notice range, `sightOf`), `st.invis` (`g.canSee` wrapper); a broken flask no longer also drops whole (`b.item = null`), and the hero's own missiles keep time running until they land (`g.running`). Autoplay speed: `COY.settings.auto.speed` (1 to 4), `g.autoSpeed()`, and a `g.update` wrapper that takes the same step that many times with keys and clicks given to the first only. Tests: GAIT, SPLASH, AUTO (the speed comparison runs `test/headless.js --speedprobe N T` in child processes, because a second game in one session inherits a little from the first).
* **v0.26, the armoury.** (`src/armoury.js`, `src/forge.js`, `src/armsart.js`.) `D.ARMS.bases` lists 194 base items (66 weapons, 49 body armours, helms, gloves, boots, belts in the new `belt` slot, shields, cloaks, plain rings and necklaces), each with `wh` place codes (`D.ARMS.WH`); `D.ARMS.PLACE` and `D.ARMS.KIN` say what belongs where. `g.lootWeight(d, tier, kin)` weights a base by place and depth, `g.luckyTier(cls)` sometimes reaches deeper, `D.ARMS.pickBase` picks a creature's drop (leaning to its own weapon's family), `g.rollQuality(it, ilvl)` gives rusted/crude/fine/masterwork. New weapon flags: `pen` (armour piercing), `crit`, `bleed`, `cleave`; armour: `carry`, `imp` (implicit stats). Weapon models are parametric (`COY.armsArt.SPEC`, built by `src/forge.js`, which also wraps `R3.weapon2`); everything else is drawn from `D.ARMS.ART` in `src/armsart.js` (`COY.artHook`, worn looks through `RA.lookFromCfg`, `R3.shieldDraw`, `R3.beltDraw`, helm extras on `R3.head`); `Art.fitPic` fits pack pictures. A curse binds only what is equipped (`g.stuck` in `src/arcana.js`); throwing a one-handed weapon takes it into the hand (`g.throwItem` wrapper in `src/armoury.js`). Tested by the ARMOURY section.
* **v0.27, physic.** (`src/physic.js`.) The festering sickness runs a course (`D.SICK.course(tier)`, 16 game minutes in the cells, never under 8) in three stages (`g.sickStage()`, `g.sickWord()`; the hero carries `p.sickT` and `p.sickStage`), slowed while sitting or asleep (`D.SICK.rest`), and a fever can break in sleep (`breakBed`, `breakFloor`; `repose.js` lets the sick lie down and keeps them asleep `D.SICK.sleep` seconds). Remedies: `garlic`, `eucalyptus`, `theriac` (food), `leeches`, `unihorn` (tools), sold by the baker, priest and alchemist events; `g.cureSick(say)`; `g.sickCure()` is autoplay's choice of remedy or prayer. Hardiness lengthens the sickness (`talents.js`); the healer treats the sick at full health (`lairs.js`). Drawing: the mist is drawn to a quarter-size layer (`mistL` in `render.js`), ground chunks are blitted at zoom 1, the world is clipped above the bottom panel, `R3.slow` (milliseconds of new prop pictures a frame, held only while `g.draw` runs) and `R3.fms` (milliseconds of new poses a frame) spread picture building across frames. `Art.fitPic` makes every pack icon from the item's model. Tested by the PHYSIC and PACE sections.
* **v0.28, the arcanum.** (`src/arcanum.js`, `src/arcart.js`.) 221 caster bases (`D.ARC.list`, also in `D.ARMS.bases`; `caster: 1`): wands (`zap: { e, dmg, cost, st, drain, pen }`, a bolt for focus through a `g.attack` wrapper), sceptres and staves (`spell`), off-hand foci (slot `shield`, drawn in the hand by `R3.shieldDraw` through `P.focusX`), robes, headwear (`ART.hd`, worn through `P.arcX` and the new `P.hoodC`/`P.crownC`), gloves, boots, belts, cloaks, rings, amulets. Worn stats live in `imp` and affix `mods`, named in `D.IMPN`: `ward`/`wardp`/`wrec` (the aegis: `p.aegis`, `p.d.aegis`, taken in `g.wardTake` from `g.hurt`, back after `D.ARC.ward.delay` calm seconds), `spell`, `cspd`, `cost`, `fpr`, `res`, `s_<school>`, `wild`, `echo`, `dream`, `visions`, `seeinv`, `bloodcast`, `fpk`, `frail`, `light`, `int`, `div`. Caster affixes in `D.AFFIXES` carry a fifth element, a test of the base (`lootify` honours it). The arcane place code is `a` (`D.ARMS.WH`, `PLACE`, `KIN`). Lucky finds are now always from deeper (`randItem`, `lootDrop`). Forge kinds `wand`, `sceptre`, `mstaff`; robe weaves in `D.ARMS.TEX`. Tested by the ARCANUM section.
* **v0.29, the knell.** (`src/knell.js`, loaded after `clangour.js`.) The last arcade sounds replaced. `D.KNELL.S` holds the synthesised sounds of things (blade, anvil, chop, crunch, twang, xbow, sling, shield, whet, tumblers, cloak, vial, coins, dice, pages, angler, heart, breath, the seven schools, bowl, swallow, spring, parry, deny, tap, relay), built from oscillators, noise, a Karplus-Strong pluck, an inharmonic bell, a formant choir and a generated stone-hall reverb. `D.KNELL.play(name)` plays one (and records it in `D.KNELL.heard`); `D.KNELL.playOn(ctx, name)` renders into any context. Growth: `levelup` (`g.levelUp`), `skill:<sound>` (`g.train`, by `D.KNELL.skillSound`), `talent:<sound>` (`g.talentUp`, `D.KNELL.TALENT`), `attr:<sound>` (`g.raise`, `D.KNELL.ATTR`), `book:<sound>` (`g.study`), `victory`; the old `level`/`learn`/`bell` are hushed while those run. `A.sfx` and `A.fx` wrappers send click, shoot, cast, zap, frost, drain, deny, gulp, chime, trap, block, crack, metal and glass to the new sounds; the lab's `beep` voice is a relay. Tested by the KNELL section.
* **v0.30, the muster.** (`src/muster.js`, loaded before `autoplay.js`; `src/autoplay.js`.) Autoplay errands after fights and before loot: `errand(s)` walks to a seen merchant, prisoner, crook or goblin chief once a level (`DEALS`), `deal` runs the NPC's own options (prisoner: pick/key/break chains then come or run past `D.AUTO.bandMax`; criminal: team up, fence; armorsmith: mend, edge, reinforce; cleric: heal, cure, uncurse; baker; chemist), `trade(n)` sells outgrown arms (`D.AUTO.worthOf`), buys food, water, bandages, known healing and ammunition, then one clear upgrade above a reserve of 20 + 6 per tier, and equips it; `parley(list)` walks up to an affordable goblin and buys it. Switches `trade`, `band`, `again`, grouped by `D.AUTO.groups`; `again` restarts with `COY.quickplay()` six seconds after a death under autoplay (`COY.states.dead` wrapped), and cards are put by after `D.AUTO.card` seconds. Goblins for coin: `g.parleyable(e)`, `g.parleyPrice(e)`, `g.parley(e, 'gold'|'shiny')`, E beside one opens a Parley dialog (`def.tag`). Spinning fixed: `e.wind` is cleared on stun, hold, sleep, fear or truce, autoplay ignores a stale wind-up, holds its ground for `D.AUTO.hold` seconds after stepping back out of sight, and keeps a line when stepping out, falling back or kiting. The panel became a bar at `D.AUTO.bar` in the bottom panel (`D.AUTO.layout()`), the strip map gave way to it, open overlays shade the bottom panel. Tested by the MUSTER and AUTO sections.
* **v0.31, the ascent.** (`src/ascent.js`, loaded after `muster.js`; `src/arcanum.js`.) `D.ASCENT`: `D.LEVEL_HP` 3 and `D.LEVEL_FP` 1, a level heals a further quarter, every third level +1 to `g.leanAttr()` (the highest of Strength, Acuity, Intelligence, Speed; the school breaks ties), every fourth +1 Endurance, every fifth a second talent point; `D.TIER_HP` 0.07 and `D.TIER_DMG` [0.032, 0.0008]; `g.threat()` unchanged on tier-0 floors, elsewhere 0.009 a minute to +25% then 0.003 a minute, capped at +50%; `g.randItem` makes arms and armour found past the cells one better with chance 1.2% a tier (to 30%), sometimes two. Energy shield: `g.wardTake(dmg, dt, src)` takes the whole blow that breaks it when `src` is a creature (or a cause beginning "Killed by"), up to `ARC.ward.hold` (3) times the shield; traps, falls, boulders and poison go through; a broken shield waits `ARC.ward.broken` (1.5 s) longer. Twelve mage armours, eight shield rings and eight shield amulets added to the caster catalogue. A shield bar sits above the life bar. Tested by the ASCENT section.
* **v0.32, the byways.** (`src/egress.js`, `src/elites.js`, `src/byways.js`, loaded after `ascent.js`.) Egress: `g.ensureWay()` (every 1.5 s and on E) turns a key-locked way up whose key is nowhere on the floor (`g.keyAbout`) into `lock: 'worn'`, broken with E in `D.EGRESS.secs`; a boss lock with no living keeper opens. Elites: `g.elite(e, 'magic'|'rare'|'unique'|'tainted', {mods, place})` gives the creature a copied `def` (saved as plain data), `e.elite = {r, mods, kind}` and a name; `g.spawnFoe` rolls them where `F.tier > 0` or `F.byway` (`D.ELITE`), never on tier-0 road floors; mods act through `g.foeStrike`, `g.hit`, `g.kill` and `g.sim` wrappers; render draws a ring (`g.eliteCol`). Byways: `g.bywayOf(seed, fid)` decides per road floor (`D.BYWAY`: chance 0.3, skip 0.2, taint 0.1, boss 1/3); definitions `D.AREA['kind@host']` are registered for all ten `D.BYWAYS` kinds and every road area; floor ids are `kind@host#idx`; `COY.genFloor` is wrapped to append the door (and the way back down from a skip) with its own RNG after the floor is built, and to furnish and flag the side floor (`F.byway`); `g.enterFloor` spawns the unique and, in contaminated ones, `D.FREAKS`. Airs `dust`, `mist`, `miasma` via `def.air`. Tested by the BYWAYS section.
* **v0.37, Harrow.** (`src/cards.js`, `src/cardtable.js`.) `D.CARDS`: six aspects in a ring, `C.trick(lead, reply)` (who takes a trick), `C.fate(hand)` (what four cards mean), prefixes and suffixes, cards felt in the pack (`g.cardMods`, cap `C.held`), `g.mkCard(n, how)`. `COY.cardArt` (60x92 pictures), card case (`carddeck`, `g.openDeck`, `g.deckOf`). `D.READING` and `g.startReading` (cards laid on the table view, `FATE` effects, `g.callLucifer`); `D.HARROW` (`H.sim`, `H.aiLead`, `H.aiReply`, `g.startHarrow`, overlay `harrow`). Dens may seat their keeper at a table (`D.DENS[id].table`). Test section CARDS.
* **v0.38, Bones.** (`src/tarotart.js`, `src/tarotscenes.js`, `src/bones.js`.) The card pictures are repainted after the classic deck: `COY.tarot` (`Pix`, flat paint as plain numbers; `Scene`, a front-on stage with its own camera; `T.beast`, posed four-legged animals; `T.SCENES[n](pix)`), `COY.cardArtBig` (120x184) and `COY.cardArt` (60x92, the same picture halved). `R3.human` takes an optional `P.pose` (limb directions, hip height, lean, face, drape; writes hand and head positions to `pose.out`); nothing in the world sets it. The Dicer: `D.BONES` (stakes, pays, `B.judge(kind, me, him, clean)`, `B.luckOf`, `B.dieAt`), `g.rollBones(n, kind)`, `g.settleBones`, `g.endBones`, overlay `'bones'` (`g.drawBones`), den `dicepit` with a `dicemat` (`D.DENS.dicer.mat`), sound `diceRoll`. Tests: section BONES.
* **v0.39, Tally.** (`src/tally.js`, `src/remodel.js`.) Points: `D.SCORE`, `D.rungOf(fid)`, `g.score()`, `COY.scoreOf(record)`, `COY.ranked()`, `COY.trimRecords`; the hall of records (`S.records`) is drawn from `COY.ranked()`. Cards seen: `COY.seeCard`, `COY.seenCard(n)`, `COY.cardRank`, kept under `card` in `coy_seen`; page `COY.drawTarotTab` (Game Design tab 7). `COY.resetAll()` burns records, discoveries and the saved sentence. `remodel.js` re-registers the oldest props with `R3.addProp` (same ids, same flags) and wraps `R3.rigs.blob` and `R3.rigs.fly`. Display: `COY.scaleFor(w, h, dpr)` sizes the canvas to the window (`COY.rescale`, `COY.fixedScale`), `COY.FRAME_GAP` and the `steady` setting pace frames, `Floor.bfs` reads a flat solidity table, lights use cached pictures, unseen ground chunks are skipped (`F.chSeen`). Tests: sections TALLY, REMADE, DISPLAY, PROMISE.
* **v0.40, Dowser.** (`src/water.js`, `src/stalker.js`, `src/poison.js`, `src/wands.js`.) Water: `D.WATER` (furniture that gives water, the rock seep), `g.drinkAt`, `g.waterAt`, `g.fillSkins`, `g.skinRoom`, `g.skinLeft`, `g.waterNeed`; the actions are entries in `D.ROOM_ACTS`. Autoplay: `mealK`/`drinkK`/`cureK`, `AU.meal`, `AU.sip`, `water()`, `wandUse()`, a sidearm for an archer. Kept rooms: `D.DENS_CFG.keep`, `.basic`, `.basicIn`; `D.PLAIN_KEEPERS`. Stalker: `D.STALK`, `g.stalker()`, `g.stalkLeft()`, `g.stalkStrike()`, state in `run.stalk`. Poison: `D.POISON`, items `ven_*`, `g.poisonChance(pr)`, `g.coatBlade`, wraps `g.stashOf`. Wands: `D.WAND`, `g.wandKind`, `g.wandTrace`, `g.aimWand`/`g.aimFire`/`g.aimCancel` (overlay `'aim'`), `g.zapAt(it, ang)`; `g.zap` is wrapped so the old effects read their targets from the traced line (`g.foesAhead` answers from it during a zap); `g.updateProjs` is wrapped for the bounce. Tests: sections WATER, STALK, WANDS, POISON, PLAIN.
* **v0.41, Turnkey.** (`src/gaoler.js`.) The Gaol Master's room on the last floor of the cells: `D.GAOLER`, `D.MAIN_LOCK.cells = 'gaolerkey'` (so no lever and no second stair there), `F.gaoler` (the room, its door, where he stands), `g.gaolerKeeper()`, `g.gaolerDoor()`, `g.gaolerReward(great)`, `g.gaolerShout(e)`. The door has `gaoler: 1` and is broken through `g.useDoor` (or any swing); the keeper is spawned plain and made a `magic` elite with one modifier from `D.GAOLER.mods`; what he drops comes from `g.kill` (or a watch in `g.sim` if he dies some other way). Furniture is nine room models added with `D.ROOMS.addModels` plus the prop `gaolerdoor`. If the key is lost the existing guarantee in `src/egress.js` turns the lock `worn`. Wands: `g.drawAim` now draws a direction only (`D.WAND.aimLen`); the target rings, notes, Tab and the hand-wand line are removed. Tests: section GAOLER.
* **v0.45, Sharp Eyes.** (`src/traps.js`.) Traps: models `trap_<type>` (the trap door is `trap_hatch`), `COY.trapSprite(t)` asked by the ground pass in `src/render.js`, `COY.trapKinds`. Followers: the hero is stopped by a companion in `g.walk` (`D.SHOVE` = seconds of pushing before squeezing past, seconds it keeps stepping aside), `a.aside` / `a.pushT` read in `g.updateAllies`, `D.FOLLOW_FAN` (each follower's place behind `g.trailAng`), pairwise separation at the end of `g.updateAllies`. HUD: the key legend is a fixed grid (`g.hudKeys` = rows, need, squeeze, bottom), spell buttons carry names, `bust(c, aspect)` crops the portrait. Bombs: `g.drawLob` draws no radius. Autoplay: `spell(target, d, blood)` (Focus first), `cutOff` no longer exempts thrown weapons, a wait before the explored stop while hostile creatures are near. Tests: section TIDY.
* **v0.46, By Torchlight.** (`src/light.js`, `src/bestiary.js`.) Light: `D.LIGHT` (torch and lantern light, `warn` seconds, `shade` = how much of the dark is left where a light reaches, `reach` = how much of a light's radius counts, `find`, `rain`, `auto`), `P.offLight` (`torch`, `torchout`, `lantern`, `lanternout`) drawn by `R3.offLight` in the off hand (`src/mesh.js` raises that arm), the flame's place on a sprite (`c.flame`, read into `g.heroFlameAt` by the renderer), `g.drawHeroLight` / `g.drawHeroFlame`, `g.darkAt(x, y)` and `g.litBy(x, y)` (used by a creature's notice distance, `g.noticeR(e)`), `g.lightTags(tags)` for the HUD, `g.snuffLight(why)`. Run state: `g.run.trail` (the followers' trail, kept in the save). Creature bodies: `R3.rigs.blob` (the lump: every blob without `P.kind` or `P.box`; `P.alpha` for the half-seen), `R3.rigs.worm` (one loft, `P.len`, `P.fin`), `R3.rigs.fly` (the bat: anything not `P.metal`, `P.eyeSwarm` or `P.noBat`); a beast's eyes are spheres in a socket in `src/races.js`; surface effects `pelt` and `leather` in `fxApply` (`src/mesh.js`). Bombs: smaller `r` for every kind in `D.BOMBS.kinds`, `D.BOMBS.auto.safe` 1.2, a burn flagged `cautery` never cooks off the pack (`src/woe.js`). Autoplay: at the top of `g.autoStep` it gets clear of anything `g.bombNear(0.7)` and holds off from anything `g.bombNear(2.4)` unless something is on it; `powder()` throws nothing while a fuse burns near. Tests: v0.46 checks in POWDER and BODY.
* **v0.44, Powder.** (`src/press.js`, `src/bombs.js`.) The press: `D.PRESS` (`melee` gap between blows begun at the hero, `more` per attacker past the second, `ranged`, `alarm` multiplier on `g.alarm` radii, `trio` chance a generated band of three is two, `cap` written into `D.FOE_CAP`), `g.press(e, ranged, target)` asked by `g.updateFoes` before a blow begins, `g.pressN` attackers in reach; `D.PRESS.off = 1` restores the old fight for simulation. Powder: `D.BOMBS` (`kinds`, `furn` chances, `zone` multipliers, `carry`, `cook`, `carrierCook`, `heat`, `auto`), items `bomb_<kind>` (class tool, `bomb: kind`), `g.bombItem(kind, q)`, `g.throwBomb(it, x, y)`, `g.lobAim(it)` (overlay `lob`), `g.bombLand`, `g.bombRange`, `g.explode(x, y, K, o)`, `g.bombHeat(x, y, r, chance)`, `g.bombIn(prop)` (what a piece of furniture holds, by hash, before it is opened), per-floor `F.bombs` (in the air, lit, arming, armed), a carrier has `e.bombK`; autoplay: `g.bombAuto(list)`, `g.bombNear()`, `D.AUTO.noBomb`, `D.AUTO.crowd`. Talents: a fifth bough `powder` with eight talents (`steadyhand`, `cookfuse`, `oilcloth`, `sapper`, `nailsglass`, `demolition`, `powdernose`, `thrifty`). Tests: sections PRESS, POWDER.
* **v0.43, Company.** (`src/books.js`, `src/retinue.js`.) Company: `D.RETINUE` (hunger, thirst, regen, bond tiers, pack sizes, orders, lines), `g.company()`, `g.compKind/compTier/compMood/compStats(a)`, `g.compFeed/compWater/compTend/compCure/compOrder/compDismiss/compTurn/compPack(a)`, `g.compPanel(a)`, `g.companyPanel()` (key C), `g.compAutoCare()` for autoplay; an ally has `a.fed`, `a.wet`, `a.bond`, `a.order` (`follow`/`stay`/`heel`/`hunt`, read in `g.updateAllies`), `a.pack`. `D.RETINUE.off = 1` switches needs off for simulation. Lodges: `D.ORDER.total` (7) and `firstBy`, `g.lodgeFloors(run)`, `g.lodgeWanted(run, fid)`, a block built on open ground where no solid rock is free (`F.built`); the signet `lodgesignet1..3` (`g.lodgeSignet()`, `g.lodgeMarked()`, `g.lodgeGiveSignet(deg)`), `D.ORDER.refuse` (church, cleric, nurse), `D.ORDER.follow` (20) and `g.lodgeWalkWith(e)`, `D.ORDER.junk`. Books: `D.BOOKS`, `D.SERIALS`, items `alshia`, `chap_<id>`, `opus_<id>` with `carry` attributes summed once per kind by `g.carried()`, `g.bindSerial(id)`, `g.libraryFloors(run)`, `F.library`, NPC `librarian` (`rar: 'kept'`, never met by chance), `g.libraryCopy()`. Autoplay: errand `nests()` (`D.AUTO.nestR`). Tests: sections COMPANY, BOOKS, NESTS.
* **v0.42, First Stone.** (`src/names.js`, `src/lodges.js`, `src/order.js`; `src/lodge.js` is now `src/gaoler.js`.) Names: `D.NAMES` (three wells, by sex), `D.personName(rng, gender, well)`, `g.proper(name)` (a creature with its own name is never written "the X"). The gaoler's room: every `lodge` identifier of v0.41 is now `gaoler` (`D.GAOLER`, `F.gaoler`, `g.gaolerKeeper()`, item `gaolerkey`, foe `gaolmaster`); a v0.41 save is migrated by a save hook. Lodges: `g.lodgeOn(seed, fid)` (one in most blocks of four floors of the built road, `D.ORDER.hewn()`), `F.chapter` (upper room, `lo` the sealed lower room on the same map, `hatch`/`steps`, `up`/`down`, `roster`), ground kinds `chequerw`/`chequerb` (`R3.SURF.slab`; `R3.SURF` is now exported), thirteen models, the brethren as foes `lodgekin_*` with `e.brother = 1` and a role. The order: `g.order()` (`deg`, `done`, `bid`, `forsworn`, `shunned`), `D.ORDER.need`, `g.orderPeace(e)`, `g.orderWar(F, why)`, `g.orderItem(ilvl, rar, cls)`; talk is a proxy dialog from a `g.interact` wrapper; the stair is two `D.ROOM_ACTS`; `e.brother = 2` marks the few abroad. Items may carry their own picture: `D.ITEMS[k].art(b, f, COY.itemKit)`. Tests: section ORDER; LODGE is now GAOLER.
* **v0.36, kept rooms.** (`src/dens.js`.) `D.DENS`: a room (or, in caves and open country, a camp) for 25 of the 31 people; doors shut, never locked (`d.den`, `d.kept`); `F.dens`, `g.denAt`. `D.ROAD` and `g.roadEncounter`: who may walk in, from where, one a floor. Eight new people, `D.LACE` (venom on a blade for gold), `D.ENC_W` (weights inside a rarity tier), `D.ENC_ODDS` (common 0.5, rare 0.489). Six art props. Encounters page without odds (`screens2.js`). Test section DENS.
* **v0.35, the lash.** (`src/lash.js`, `src/boons.js`, `src/talents.js`, `src/autoplay.js`.) `D.LASH`: wounds from criticals both ways, creature criticals, `D.BLOODLESS`/`g.bloodless`, torturers with whips (`o.lash`), sounds `whipCrack` and `warCry`. Talent tree of 56 on four tabs (`g.talTab`, `D.TALENT_TIERS`, single-rank fifth tier); effects and the four skills (`D.TECHS`) in boons.js. Autoplay switch `talents`, plans in `D.AUTO.builds`/`buildsFor`, `g.autoBuild`. Test section BLOOD. Tests set `g.plainFights` so older fight checks see no new dice.
* **v0.34, woe.** (`src/woe.js`, `src/hud.js`, `src/ascent.js`.) `D.WOE`/`D.WOES`: persistent bleeding (`g.tend`, key B, `g.cauterize`), thirteen poisons, diseases and curses with cures in `D.WOE_CURES`, added to the enemy pool by road tier (`eras`); foe debuffs by damage type and four `D.VENOMS`. `D.SPITE`: one survived killing blow a run. Bottom panel rebuilt (`g.hudV2`, `g.hudChips`). Test section WOE.
* **v0.33, the long walk.** (`src/autoplay.js`, `src/byways.js`, `src/ascent.js`.) Autoplay: `keepV(it)` scores what is worth carrying, `tidy()` drops the least when `p.inv.length >= D.AUTO.packFull` or burdened (dropped entries get `_auSkip`), `loot()` skips what has no room, `gearUp()` equips clear upgrades, `progress()` is a watchdog (`D.AUTO.idle` seconds with no kill, find, new ground, coin, mending or enemy life lost: target ignored, goal dropped, sidestep/kite/hold banned for a while), `plates()` blocks seen armed boulder plates while autoplay is on, `g.goTo` routes round them for clicks, bandages are used below `D.AUTO.bandHp`, switch `side` (`sideDoor`, `sideOut`). Byways: none off `D.MAIN[0]`; `D.BYWAY_DOOR[kind]` gives each door a label (`o.entry`), props, a light and a first-sight line. `D.START_BOOST` adds life (and +1 on the weapon for barter and rogue) at `g.start`. Elites skip creatures that are not hostile. Tested by the SMOOTH section.
* **v0.14.2, the nature of things.** (`src/nature.js`.) Creature natures layered on the existing state machine (`D.NATURE`: ooze, undead, construct, phantom, vermin, beast, craven, guard, ambusher, thrall, folk) decide sensing, cries, fleeing and traps. Mindless creatures trip traps. A third of non-cell locked doors are pulled to; wooden doors break (`D.WAYS`). Rare blocked passages (rubble, barricade) span the passage and clear by hand. Tests: section NATURE (every trap kind, each nature, doors, blocked ways); the world test passes through blocked ways; the test bot clears them.
* **v0.14.1, those who are not your enemies.** (`src/manners.js`.) Bribed and ordered-aside creatures no longer stand frozen when attacked: guards warn once then turn, thralls turn at once, witnesses turn with them; a truce breaks for the whole tribe; the hover line gives the reason a creature is at peace (`g.whyCalm`); peaceful creatures turn away, watch, or wander. Tests: section MANNERS, including every creature kind.
* **v0.14, lived in.** (`src/things.js`.) Containers with a take/put screen (crates, barrels, shelves, bookshelves, new cabinets; contents persist; `D.THINGS.stash` odds). Junk items in their own class, including a named 22-card tarot deck with a small use. Heads come off pikes, torches go out and relight, furniture breaks for wood and spills its contents. One or two composed scenes per floor chosen by zone (`D.SCENES`, `D.sceneZones`). `g.dropAt` now stacks like with like, keeps things apart and off blocked tiles. Tests: section THINGS (40 floors surveyed against a baseline without the furnishing; containers, breaking, torches, tarot, Save and Quit).
* **v0.13.5, irons and company.** (`src/bonds.js`.) Manacles and the ball and chain are worn, cursed items in the pack; a cell key opens them from the item (a second key while still locked in the cell), or a wand or spell blasts them off (`D.IRONS`: 25% fail and hurt, 50% work and hurt, 25% clean). Companions answer when clicked or with E; animals make their noise. Freed prisoners are one of ten sorts with their own weapons (`D.PRISONERS`). Enemies target the nearest of the hero and companions (`D.AGGRO`). No walking animation against walls (`D.STILL`); followers match the hero's pace when close (`D.FOLLOW`). Tests: section BONDS.
* **v0.13.4, unnamed things.** (`src/arcana.js`.) Armed creatures are drawn with what they fight with (archers held clubs). Everything found is unidentified: gear hides enchantment and blessing or curse, magic gear is unnamed; named by a scroll, by use, by familiarity (30 blows), by price, or by a keeper. Identify asks which thing (1; blessed 2; cursed picks for you) and one lies on the floor you wake on. Scroll tiers in `D.SCROLL_TIERS`: identify 20.5% and the only scroll costing 20. Loot halved from floors, creatures and containers (`D.LOOT`); late arrivals drop half as much per four minutes on the floor. Cursed things cannot be dropped, thrown or sold; remove curse also frees the two heaviest carried things; holy water works. Floor items drawn near true size (`D.ITEM_SCALE`). Tests: section ARCANA. 78 real starts: 63% / 22% / 5% alive at 2 / 5 / 10 game-minutes, unchanged.
* **v0.13.3, arrows in the dark.** Enemies at a distance: on the first floors about 1 thinking creature in 10 carries a bow (5-9 arrows) and 1 in 20 a wand of magic missile; slimes, spiders, worms, drakes and others spit. Each starting weapon has a trait shown in the pack; long sword 4-10, club 4-8 and quicker. Archers wake with 24-30 arrows and keep a dagger; a missed arrow is never lost; traders sell arrows; a bow is weaker with an enemy on top of you; a missile spoils the aim of a wand or bow. Starts are drawn from a bell curve (about 1 in 10 kind, 1 in 10 cruel). Fixed swings being pulled toward creatures behind walls. Hovering anything names it and says what E does; E picks up. Tests: section FRAY. Measured on 78 real starts: 63% / 23% / 6% alive at 2 / 5 / 10 game-minutes.
* **v0.13.2, the first minutes.** Tuned against real starts: 78 runs (every crime, three seeds) played by the test bot
  from the cell, through the beginning its seed deals, to the locker and on, for ten game-minutes. Before: 36% alive at
  two minutes, 8% at five, none at ten, median 3 kills. After: 72%, 24%, 4%, median 10 kills, 62 of 78 reach a second
  floor. The bot fights everything and never runs, so a person does better.
  * Kits: a ranged weapon keeps its ammunition at waking (`jail.js`); Fishing's kit is `gutknife` in the hand and `rod`
    in the locker; one bandage in every locker (`survival.js`); `finesse` weapons use the better of Strength and Acuity.
  * `D.FOE_CAP = [2.1, 1.8]` caps the health and damage raise, which changes only creatures of levels 1 to 4 (levels 1
    to 2 for damage). Later floors measure the same as in v0.13.1.
  * `D.START_EASE` 0.85/0.8 to 0.75/0.7; `D.HERO_HP` 0.55 to 0.6; `D.REST_RATE` 0.012 to 0.015; zombie weight on the
    cells floors 3 to 1; `D.LINGER_GRACE` and `D.LINGER_EARLY` give the first four stages of the road longer before
    lingering spawns begin (360 s on the first, 120 s from the fifth) and 1.5 times the gap below stage 3.
* **v0.13.1, a fairer first hour.** The line in `src/talents.js` that sets `D.FOE_HP = [1.3, 1.5, 5]` and
  `D.FOE_DMG = [1.0, 1.2, 4]` had been swallowed by a trailing comment since v0.10, so `survival.js`'s harsher
  `[1.3, 2.3, 5]` / `[1.0, 2.0, 4]` stayed in force: a first-level creature had 3.6 times its sheet health and 3 times
  its bite, where 2.8 and 2.2 were meant. Restored (a test now pins it). Also `D.HIT_BASE` 0.74 to 0.80; dagger, club,
  staff and skull staff +1/+1; `D.ROD_WEAPON` (a rod in hand is 2-4, reach 1.7, not a fist); the multi-enemy
  beginnings weighted 0.57 (`D.HARD_BREAKS`, about 1 start in 15); the far two zombies of The Dead Get Up start unaware.
  Measured with real starting kits at level 1: before, a dagger needed 25 to 30 swings for a jailer and lost 3 fights in
  5; after, 17 to 21 swings and all won at 36 to 42% health lost. Floors 4 to 35 at levels 3 to 12: one foe costs 10 to
  40% of your health, two cost 60 to 95%.
* **v0.13, A Stay of Execution.** Save and Quit (`src/save.js`). One slot in the browser's store (`coy_save`, with a small
  `coy_save_meta` for the menu), erased when it is read, when you die, and when a new run starts. Closing or hiding the
  tab mid-run writes it (`pagehide`, `beforeunload`, `visibilitychange`); coming back to the tab erases that copy.
  * The whole run is written generically: `COY.save.pack` walks everything reachable from `g.run`, `g.p` and a few lists
    on `g`. Shared objects stay shared; anything that is part of `COY.data` is written as a reference by name (arrays of
    things with ids by id, so adding content does not shift them); typed arrays are run-length packed; `Floor` and
    `World` get their prototypes back; models and pictures are rebuilt; random generators keep their state.
  * The text is squeezed (LZW, 15 bits to a character): one floor is about 15 thousand characters, the whole main road
    (117 floors) 1.75 million of the roughly 5 million a browser allows, written in about a second and read in a third.
  * **For later features.** State kept on `g.run`, `g.p`, a floor or a creature is saved with no further work. A plain
    function stored there is not saved: keep data, or point at a function in `COY.data`. A module with its own
    variables adds `(COY.saveHooks = COY.saveHooks || {}).name = { get, set }`. A new class goes in `CLASSES` in
    `save.js`. Bump `COY.save.FORMAT` when an old save can no longer be understood. `COY.save.last.dropped` lists
    anything a save could not write; the tests fail if it is not empty.
* **v0.12, Burnt and Corroded.** Fire and poison wear armour, after NetHack's erosion (`src/wear.js`, numbers in
  `D.WEAR`). A fire touch (fire damage taken, catching fire, 2 s of burning, a brazier walked into) burns one worn piece
  20% of the time; a poison touch (poisoned, venom, poison damage) corrodes one 6% of the time; a sludge's acid 12% per
  hit. Metal resists fire (x0.3), cloth and leather resist poison (x0.4), blessed resists half, the hazard suit is
  proof, `r_fire` and `a_poison` protect the gear as well as the body. Three steps each (`it.burnt`, `it.corr`), one
  armour point a step and never more than the piece gives; past that a 10% chance of -1 enchantment, floor -3. At most
  one touch of each kind per second. Fire damage sets you alight 35% of the time. Smiths mend for 35 gold a step; a
  scroll of enchant armour mends the piece it lands on and prefers a damaged one. The old `corrode` attack (20% for -1
  enchantment on the body) now uses this. Measured with a hero healed every step: 0.4 to 0.8 steps per 100 hits taken.
* **v0.11, Likenesses of the Dead.** Quickplay on the menu (`src/quick.js`, `COY.quickCfg`): everything random, straight
  into the cell, two extra bandages, a die in the Hall of Records. Each record keeps a portrait of the prisoner at the
  end (`COY.portrait`): the hero's own model rendered once at a larger size, cropped, and stored as a WebP data URL of
  about 6 KB, so thirty records take about 200 KB of the browser's 5 MB. The record also notes stripped, manacled, ball
  and chain. Irons show on the figure in play. A beard chosen at creation now reaches the run.
* **v0.10.2.** Walking is 15% faster (`D.WALK_BOOST`); sneaking divides it back out and is unchanged. Nobody is born
  clean: every body rolls at least one minor affliction. Ten crimes carry a tied affliction (`D.TIED` in `src/data.js`),
  never below minor (the Idiot never below Dull, `D.TIED_MIN`), marked CRIME on the creation screen and enforced at the
  start of the run. The Design, Realized is now Game Design, and 2D Side-Scroller is out of the key concepts.
* **v0.10, What You Have Become.** Levels are back, after WazHack.
  * **Experience.** 15 experience takes you to level 2, and each level after costs more (15 x level^1.8). The cap is 30.
    A creature is worth more the higher its level: a gaol rat gives 3, a jailer 6, a gnome 25, a kobold 31. You earn
    experience only for a killing blow of your own, by weapon, spell, wand or trap. A kill by your animal teaches you
    nothing. A kind of creature is worth full experience for the first 12 you kill, then less with each, and nothing
    from the 60th; the log tells you when a kind is spent. On the main road a careful player ends somewhere in the
    middle to high twenties.
  * **Less to start with.** Health begins at 55% and Focus at 60% of what they were. Each level adds a little of
    both and gives one talent point.
  * **The talent tree (L).** 32 talents of three ranks in four boughs: the Body, the Arm, the Wit and the Art. Not every
    life can learn every talent. Which ones are open depends on your knowledge, and your crime can open a few more
    (an assassin gets Acrobatics and Marksmanship whatever they studied) or close some (a wildling never learns
    Wizardry, Literacy or Wandcraft; an animal abuser never masters beasts; an atheist is never inspired). Each life sees
    12 to 22 of the 32; the rest show on the tree in chains. A talent needs the one above it in its bough (a barred
    one is passed over). None may take its second or third rank until some other talent stands at the rank below,
    so you spread before you deepen. 29 points never fill a tree.
  * Talents: First Aid, Gastronomy, Acrobatics, Nightmare (more harm taken, more experience), Vigor, Courage (Focus
    soaks wounds when you are low), Fury, Hardiness, Weapon Precision, Mighty Blows, Cleave, Weapon Knowledge,
    Marksmanship, Quick Hands, Shield Parry, Battle Magery, Commerce, Literacy, Mycology, Larceny, Burglary, Dungeon
    Sense, Beast Mastery, Inspiration, Wizardry, Spellcraft, Magic Precision, Blood Rite, Meditation, Wandcraft,
    Dweomery, Scribing.
  * **The road grows with you.** Every creature is stronger the further along the road it stands (about 8.5% more
    health and 4% more bite per stage of the road, a little more deep down). The hours of a run still harden it,
    though less than before. Spells and shots grow with your level; a blade grows with the blade.
  * **Creatures with wits.** Men, goblins, kobolds, orcs, elves, dwarves, gnomes, legionaries and cavemen pick up what
    lies on the floor, carry up to three things, fight harder with a better weapon, and drop it all when they die.
    About one kobold in seven (one in five goblin shamans, one in thirty-three of the others) carries an attack
    wand with 2 to 5 charges: magic missile, striking, fire, cold, lightning, sleep or slowness. It keeps its distance
    and zaps until the wand is empty, then closes in. Seeing a wand used tells you what it is, and the spent wand is
    yours when the creature dies. There are no wands on the floor you wake on.
  * Fixed: a quick arrow could pass straight through a foe standing next to you without hitting it.
  * Tested at five stages of the road with a fighter, a caster and an archer, each with talents spent and gear for
    that depth. At every level one foe is a fair fight, two are dangerous, and three can kill you, level 30 included.
* **v0.9, The Door Was Never Locked.**
  * Game Design (then called The Design, Realized) shows only what you have come across. Its Ascent, Encounters and Bestiary pages list a place
    once you have set foot in it, a person once you have met them and a creature once you have seen or killed it; the
    rest is there as a blur. This is kept in the browser between runs (`src/seen.js`). Each blurred entry is blurred
    once and kept as a picture, so the pages cost no more to draw than the others.
  * The cursor is a rotting hand (`cursor.png`); the fingertip is the point.
  * For the website: an icon (`favicon.ico` and friends), a description and share image for links, a `LICENSE` (all
    rights reserved, Grant Nelson), and a line on the first card saying it is best played in Chrome.
  * Trades by crime. Each crime opens two to four of the eight trades (`D.KNOW_FOR` in `src/growth.js`) and the rest
    are greyed out on the creation screen: a wildling may take Melee, Ranged or Fishing and no sorcery; a witch Death
    Sorcery, Elemental Wizardry or Acuity. Changing the crime moves you off a trade it does not allow.
  * Looks are dealt per run from a hidden seed. What an unidentified potion, scroll, wand, ring, amulet, book or
    runestone looks like no longer follows the world seed: the same seed gives the same rooms but different looks
    every time, constant within the run. The pools are larger than the classes (34 potion colours for 18 potions, 40
    wand materials for 24 wands, 60 bindings for 36 books), so each run also sees a different set. Pictures follow the
    look, not the hidden kind.
  * Fixed: seven of the twenty common beginnings (The Lock, The Drunk Turnkey, The Slop Boy, A Promise, Shift Change,
    The Last Tenant, Something Outside) leave the cell door shut but unlocked, and nothing a player could do opened a
    door in that state. Walking into it, clicking it and E beside it now all open it; E tries a door before it reads a
    wall; the log says the door is not locked. The tests used to open the door by calling the game directly, which is
    why they never caught it; they now walk into it and press E for every beginning.
  * Fixed: nothing is picked up, opened, read or spoken to through a wall, a shut door, or the corner where two walls
    meet (`g.reach`).
  * A starting animal is caged under the gaoler's locker and joins you when you open it, not in the cell.
  * Launch is one key. The Grant Nelson card starts its sound and the menu music on the first frame and is the only
    screen that says PRESS ANY KEY. That key brings up CRIMES OF YORE for three seconds, which then fades into the menu
    by itself, the music running unbroken throughout. A browser keeps any page silent until the first key or click, so
    from a plain double-click of `index.html` the card is silent and its sound and the music begin at that one key.
    **`Play Crimes of Yore.bat`** starts the game in its own Chrome or Edge window with that restriction switched off
    (`--autoplay-policy=no-user-gesture-required`), so both are there from launch. It uses its own browser profile in
    `%LOCALAPPDATA%\CrimesOfYore`, which is also where that window keeps its Hall of Records.
  * The menu's figures are the game's own creatures rendered by the call that makes their sprites: the Lord
    Executioner with his greataxe, a gaoler at the brazier, the skeleton in the gibbet, the prisoner on the rope.
  * Things on the floor are small models now, not twelve-pixel icons (`src/itemart.js`): 245 kinds, each rendered once
    by the game's renderer. A dropped weapon is the weapon creatures hold; potions are glass in three bottle shapes
    with the colour of their appearance; books have spines and clasps; gold lies in three sizes of spill. The pack's
    preview uses the same models.
* **v0.8, The Crimes of Yore.** What changed in this version:
  * No gate before the splash. The first key or click anywhere wakes the sound.
  * Hairstyles are back where you can see them: a *Hairstyle* button beside the afflictions (by nature, twin tails, high
    tail, war crest, long braid, undercut, blunt bob, wild mane), *Hair colour* separately, and for men a *Beard* button
    (by age, none, short, full, long).
  * Bare-bones starts. Two books, not the whole school: the heart of your trade and either what your crime taught you
    or one more page of the trade (`D.startBooks`). Kits are what you wear, one weapon, at most one tool of the trade,
    one thing from the crime, a loaf, a torch and a waterskin. No shields, no free potion or scroll, a third of the gold.
  * The menu is built by the game's own renderer from the game's own models (`src/menuart.js`): the gaol's towers under
    the red moon, a scaffold with a hanged prisoner swaying on the rope and the hooded man who hanged him, a gibbet, heads
    on pikes, a burning brazier.
  * A second layer of texture (`src/textures.js`): about one ground tile in seven and one wall block in five carries a
    mark that suits the place. 28 for the ground (cracks, drains, tallies scratched by someone counting days, drag
    marks, creep in the pits, hazard stripes in the laboratories, inlay and carpet motifs in the keep, runes, flowers,
    cart ruts) and 26 for the walls (damp, iron rings and chains, a hand dragged downward in blood, arrow slits, a skull
    in a niche, the gaolers' signs in chalk, banners, WANTED posters, veins of ore, cave paintings, pipes and rivets).
  * The long way down (`src/lore.js`). Every seed has a history: six rulers, three wardens, a plague, an order, a relic
    described the way Dwarf Fortress would, and a thing under the gaol. It is in 30 pieces across the hundred floors:
    memorial stones, letters on the dead, and nine pages of a ledger called THE CRIMES OF YORE, one for each ninth of
    the road, each naming a crime of the crown and carrying one letter of a name in its margin. **J** opens what you
    have gathered. All nine letters give you the Name: the gaol's ghosts stand down, you may say it once a row (every
    foe near you is stunned and flees; it costs an eighth of your life), and walking out with it is a different ending.
    The turnkeys' ward word (after NetHack's Elbereth) can be scratched in the dust: beasts and the dead recoil, it
    scuffs, and it fails if you fight from it. The bones of your own earlier prisoners lie where they died, from the
    Hall of Records. The succubus and the incubus visit the keep, the palace and the temple, and do not come to fight.
  * Found by playing it: a warder's key now takes your irons off the moment you pick it up (it used to wait for the
    next thing you picked up); the row you wake on is a little gentler (85% health, 80% damage); a ghost's touch takes
    half the Focus it did.
* **The gaoler's locker.** You wake with your clothes and your weapon. Everything else you own (shield, torch, food,
  water, potions, scrolls, gold, the books of your trade) is in a locker right outside your cell. E opens it.
* **Fights are a struggle.** (Written before v0.10 brought levels back; the numbers below were the first-floor
  measurements then.) The weak are raised a great deal (a gaol rat has 3.6 times its sheet health and hits 3 times as hard) and the
  strong hardly at all (a level 30 creature: 1.3 times and 1.0). Your blows land less often and skills take more than
  twice as long to grow. Spells do half what they did, cost 60% more Focus (or blood), take 40% longer to cast, and
  Focus comes back at half the rate: a full bar is about one gaoler. Measured on the first level (simulated duels, hero standing his ground): a warrior
  beats one gaoler and loses a fifth of his health; a gaoler and a thrall together take half; three rats a third. A
  wizard spends five sixths of his Focus on one gaoler, and with none left loses to the next one three times in four.
  Whoever the opening event sets on you is weaker than his kind, since you meet him in irons with your kit in the locker. All of it is in `src/survival.js` (`D.FOE_HP`, `D.FOE_DMG`,
  `D.SPELL_POWER`, `D.SPELL_COST`, `D.CAST_TIME`, `D.FOCUS_REGEN`).
* **Music.** Every piece is composed as it plays from a theme, in a long form (introduction, verses, second subject, a
  break, a full return, an ending): about five minutes for the dungeon's own music before the form comes round, and the
  melodies are new each time. The gaol and the open country take after Diablo II (twelve-string guitar, drones, frame
  drum); the pits and laboratories after the StarCraft Zerg theme (grinding pulsing bass, wailing lead, hard drums);
  the menu is a desert at night. Each keeper's room and each of the 25 people you can meet has a theme: a choir for the
  priest, sitar and tabla for the trader, an anvil for the smith.
* **Sound.** 45 synthesised effects on top of the old ones: what you pick up sounds like what it is, doors creak, each
  kind of creature dies in its own voice, you grunt when hit and your heart is audible when you are nearly dead, fires
  crackle, fountains run, thunder follows the title screen's lightning.
* **Dealt, not chosen.** Afflictions (insanity, bone weakness, heart disease, cancer, shakes, dullness, raw magic) are
  rolled at birth and cannot be picked: reroll the flesh for another body. Nine bodies in ten carry at least a minor
  one; about 2.5% carry three grave ones. The creation screen shows the figure at its in-game size, facing you.
  (The design doc also lists Obesity; it was removed at the owner's instruction.)
* **Splash sounds.** The studio card, the title and the opening crawl each have their own sound. Browsers will not
  play audio before a first click or key, so the game waits for one before the first card.
* **NetHack-style items**: potions, scrolls, wands, rings, amulets, books; blessed / cursed; identification.
* **Lairs and spawners.** Every kind of creature has a structure of its own: a grave for the risen, a torture rack
  for skeletons, a gibbet for wraiths, a coffin for vampires, a hillside door too small for you for gnomes, a hide
  hovel for goblins, and seventeen more. They are scattered over the floors where that creature lives. Those that
  land in a room (and some others) are spawners: they keep sending their own out until you break them.
* **Keepers' rooms.** Trader (most common), baker, blacksmith, priest, enchantress, alchemist (rarest). Each room has
  its own music, written in code: the trader's is a sitar over a drone and tabla, in a room with a carpet, cushions
  and a shisha. Goods lie in the open. Reach for one and you are warned; take it and the keeper comes for you.
  Keepers have 1,600 health and hit for 48 to 86. Kill one and everything in the room is yours.
* **The dark fills up.** Stay on a floor and things begin to come out of the unlit places behind you, faster the
  longer you stay. Creatures grow the further along the road they stand and, a little, with the hours of the run.
* **Hunger, thirst and rot.** A waterskin, wells, fountains and open water (which may be foul). Food goes stale and
  then rotten. Raw meat may sicken you; hold it over a fire (E) to cook it. Magic gear drops unidentified.
* **Rare places.** Fountains (drink: healing, luck, sight, a nymph, or worse), paired teleport stones, a boulder on a
  wedge with its pressure plate in plain sight (it kills), deep water that drowns anyone in heavy gear, lava, webs,
  flame vents, spider venom that stacks until treated, fairy rings, and a sword in a stone for the strong.

## Patch notes

One file per version in `patchnotes/` (`v0.10.md`, `v0.10.1.md`...), written for players. Pushing a new file there
posts it to the Discord channel (`.github/workflows/patchnotes.yml`, `tools/post_patchnotes.js`, secret
`DISCORD_WEBHOOK`). To post the whole history, or to post one version again: Actions > Patch notes to Discord > Run
workflow, with `all` or a version. Try it locally with `DRY=1 WHICH=all node tools/post_patchnotes.js`.

## Controls

| | |
| --- | --- |
| Left click | Walk there. Click a foe to fight it, a thing to use it, yourself to speak |
| W A S D | Walk |
| Right click / Space | Attack toward the cursor / the nearest foe |
| Mouse wheel | Zoom |
| E | Interact: ladders, doors, levers, chests, people |
| G, I, K, M, H | Pick up, pack, skills, map, help |
| L, J | Talent tree, ledger |
| 1-9, T, F | Spells, weapon imbue, throw |
| X, Z, R, P, Q | Search, wait, rest, pray, speak |
| Shift | Sneak |
| O | Autoplay. Its bar is at the bottom right: the cog opens its switches |

## Test

    node test/headless.js            everything (about five minutes)
    node test/headless.js --quick    one world seed, short bots
    node test/headless.js --only GEAR   (every crime x knowledge x sex, every item worn, removed and dropped)
    node test/headless.js --only JAIL   (every beginning at three severities, irons, lore, cipher, books, scrolls, every wand)
    node test/headless.js --only SOUND  (a theme for every room and person, long forms, the effect bank, toughness)
    node test/headless.js --only LEAN   (two books, bare kits, hair and beards, no gate, key and irons)
    node test/headless.js --only DEEP   (history, the nine pages, the Name, the ward, bones, visitors, textures, menu art)
    node test/headless.js --only START  (the softened numbers are in force, starter weapons, every class beats a lone gaoler, cruel beginnings 1 in 15)
    node test/headless.js --only SAVE   (the packer, the squeezer, save/load lossless, resumed runs match unbroken ones, the slot's rules)
    node test/headless.js --only WEAR   (words, armour cost and cap, odds by material, sources, rings, braziers, mending)
    node test/headless.js --only QUICK  (quickplay deals every crime legally, two bandages, the record's mark, likeness and state)
    node test/headless.js --only GROW   (experience, kill credit, fading, level 30, the tree and its rules, deeper creatures, arrows)
    node test/headless.js --only WITS   (who has wits, wand odds, a kobold zapping, a goblin taking a sword, drops)
    node test/headless.js --only LIFE   (lairs, spawners, keepers, theft, thirst, rot, venom, every peril)
    node test/headless.js --only AUTO   (autoplay: the bar and switches, warnings, careful and bold fighting, exploring, keys, speeds)
    node test/headless.js --only MUSTER (broken-off blows, no dancing, buying goblins, freeing prisoners, trading, beginning again)
    node test/headless.js --only ASCENT (energy shield rules and gear, levels, the hardening past the cells, the shield bar)
    node test/headless.js --only BYWAYS (always a way up, side areas, shortcuts, contamination, uniques, every creature modifier)
    node test/headless.js --only SMOOTH (autoplay's pack, upgrades, watchdog and plates; side-area doors and switch; start boosts)
    node test/headless.js --only FLOW

The test fails if any bullet of the design doc is missing, if any character option does not change the model,
if any ladder, lever, key or hidden trapdoor cannot be reached, or if the road is not about a two-hour walk.

## Files

`src/r3.js` 3D renderer · `src/mesh.js`, `src/mesh2.js` character meshes, painted textures, heads, weapons · `src/races.js` races, beasts, slimes, afflictions · `src/world.js` level generation · `src/game.js`, `src/game2.js` rules ·
`src/jail.js` severity, the cell, thirty beginnings, irons, lore and cipher, cruel furniture · `src/growth.js` books, scrolls, wands · `src/talents.js` levels and the talent tree · `src/wits.js` creatures that pick things up and use wands ·
`src/itemart.js` models for things on the floor · `src/lore.js` history, ledger, ward, bones, visitors · `src/textures.js` ground and wall marks · `src/menuart.js` the menu's hill ·
`src/music.js` composed long-form music and all themes · `src/sounds.js` effects and where they are heard ·
`src/scenery.js` lathed and painted models for lairs, furniture and rare places · `src/lairs.js` lairs, spawners, keepers' rooms, room music, wraiths and vampires · `src/survival.js` thirst, rot, scaling, shadow spawns, perils ·
`src/autoplay.js` autoplay · `src/muster.js` buying goblins · `src/ascent.js` levels and the road's steepness · `src/egress.js` worn locks · `src/elites.js` uncommon, rare and unique creatures · `src/byways.js` side areas · `src/render.js` isometric view · `src/voice.js` cries, ambience, speech · `src/data*.js`, `src/npcs.js` the doc as data ·
`docs/DESIGN_MAP.md` every doc bullet and what it does (regenerate with `node tools/design_map.js`).
