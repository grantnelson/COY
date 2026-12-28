# v0.60 Under the Hill: what was asked, what was built, what was measured

Everything here was asked for between v0.59 and v0.60. Numbers are in the tables named; nothing below is tuned by feel alone.

## The pack and what is under it
- `src/render.js`: while a screen is open (`g.overlay` other than the aim screens, a shop, a choice, talk, a card) the HUD is drawn with clicks withheld below the top bar. The Drop button sits over the technique bar; before this the bar took the press.
- `src/pack.js` `g.stackKeys()`, `src/items.js` `g.give`: keys of one kind are one stack.

## Bleeding, traps, drains
- `D.WOE.bleed` (rate 0.3, floor 0.6): an untreated wound kills a new prisoner in a little over two minutes.
- `D.BEARTRAP` (chunk 0.2, flat 5, bleed 0.06): a fifth of your life, held, and a wound opened.
- `g.lifeless(e)` (`D.LIFELESS`): Blood Drain takes nothing from the dead, the made, the ghostly.

## The screen
- "The UI disappeared while swimming and after" was **not reproduced** (deep water, floundering, drowning, pet, torch, shield, pack, every key, hallucination, 8,520 swim poses over 700 changes of gear, all creature models). What was done is what would stop the kind of fault that fits the report: a frame now unwinds whatever the last one left on the canvas (`src/main.js`), a fault while drawing resets the canvas and is written down (`COY.fault`, shown on the Settings page), the swimmer's clip is released in a `finally`, and Settings has **Refresh the screen** (`COY.refreshScreen`).
- `COY.save.floors` (new): the run is written at every floor, so a frozen screen costs a floor at most.

## Pace and sound
- `D.PACE = 1.76` (88% of 2): everything that walks, the hero and every creature alike, sneaking included.
- Footfall once a stride (`0.95 * D.PACE` paces), a quieter, lower step (`src/voice.js`).
- Music (`src/music.js`, `D.MUSIC_TURN`): a new place's music waits 0.9 s before it is believed; the old one plays on under it for 1.8 s; a theme left is taken up where it was left for five minutes.

## The far casters (`src/roster.js`, `D.ROSTER.far`)
pit-seer, far-eye, crag-witch: sight 13, spell 14 paces, first spell 0.55 s after sight, then one every 3.1 s. 0.6 a floor, from the labour pit on.

## The hulks (`src/hulks.js`, `D.HULK`)
A body of their own (`R3.rigs.hulk`): thurse, buggane, long man. Labour pit only; 0.45 + 0.3 + 0.35 a floor; the thurse asleep half the time. Blows 0.78 / 0.6 / 0.5 s in coming (0.36 for anybody else): slowed, bleeding, held. They do not flee.
Measured: 46 on 42 pit floors, never more than 3 on one; beside a jailer of 56 by 143 points the thurse is 301 by 274, the buggane 263 by 242, the long man 115 by 266.

## Words, webs, blows (`src/afflict.js`, `D.AFFLICT`)
Nine creatures speak a word (0.9 s to say; it misses if you are out of sight when it ends; it breaks if the speaker is hurt; never two within 6 s; never "Be silent" to somebody with no spells). Silence stops spells only. Six creatures leave a status in a wound some of the time. Giant spiders have webs where they wait (2 or 3 each) and spit one at where you stand (held 1.4 s; an old web holds 2.6).

## The spider
`spider: 1` on the sheet: two-part body, three-jointed legs, fangs, eight eyes; rears to bite; dies on its back with its legs drawn in. `R3.render` now tells a body when it is being drawn dead (`pose.dead`).

## The autoplay and deep water (`src/swim.js`)
Found by standing him on an island with something on the far bank:
- anything aware within ten paces made water a wall, reachable or not: a jailer who cannot swim held him on an island for good;
- a chosen foe was walked at in a straight line into the water, and in the water he got out by the nearest bank, the one he had left: 557 times in and out in forty seconds;
- in the water he threw a net he may not throw, for most of forty seconds;
- with a jailer on the nearest bank he trod water against him and drowned.
Now: only what can come at him over dry ground (or flies) keeps him out; a foe across water is crossed to, at a place on its bank it is not standing on; in the water he only travels; he comes out where nothing is standing.

## The card you wake to (`src/jail.js`, `D.START_CARD`, `g.startCard`)
A caption under the scene: place and severity in small gold capitals, the description in centred lines that end where sentences do (`g.startCardLines`), a hairline above and below, a darkness behind the words that fades at the ends. No box, no picture, no prompt. Rendered for all five places in Chrome and looked at; three rounds (left-aligned in a box over the cell; centred below the scene with even halves; centred with sentence breaks and more air).

## Saved at every floor (`src/save.js`)
`run.saveDue` is set on arriving at a floor and on taking a save up; `COY.save.tick()` (called by the frame loop and after `g.sim`) writes it at the first moment of play. One slot; dying empties it; the copy made when the tab is hidden is kept. 87 ms for a first floor in Chrome (21 thousand characters); a nine-floor run is 113 thousand.

## Measured
- 48 whole runs, six kits, seeds 1100 to 1147, against the same seeds with only the bleed changes: out of cells 38/48 (it was 35/48), through torture 30/38 (29/35), through pit 12/30 (10/29), median rung 14.5 (14.0), errors 0.
- Duels at level 7 in the pit, 32 each: jailer left 0.96, torturer 0.94, long man 0.83 (then 62 life, 7 to 13; now 78, 8 to 15), buggane 0.67 (one lost), thurse 0.51.
- Landed in those runs: slam 41, rend 32, clutch 8, weakened 63 (troglodyte then 0.3 for 6 s; now 0.2 for 5 s). No word was spoken: the speakers live past where the runs ended.

## Game Design (`src/screens2.js`)
The Bestiary had 159 entries in a page with room for 115, and ran over the Back button. It is in leaves (`this.page`, `foePrev` / `foeNext`), and entries are by name (`this.entries`: 149 names; `brother of the lodge` holds 9 ids, `sister of the lodge` 3). The Body page's longest description is fitted to its column. The siege drone's `size` is 3.3 (it was 6): 48 points across beside a jailer's 31 by 74; it was 87.

## Found along the way
- `src/music.js` first wrote its settings over the table of themes (`D.MUSIC`), which other files add to: every room and person lost its music. Caught by section SOUND before it shipped.
- `src/rooms.js`: in a quarrel between two of the same people, the one quarrelled with was not asked how far off it was; two could be at it nine paces from the stair.
- The splash screen flashed PRESS ANY KEY in green capitals. It says it once, quietly.

## The tests are not perfectly repeatable
Four full runs of the same code gave three different results. One check failed once on a dodge roll (the sky's share of harm: `g.hurt` dodges one blow in twelve), one once on a perception roll (the pit-seer had not seen him in six seconds). Both checks were wrong to depend on a roll and are fixed. But the same code giving different rolls from run to run means something in the game reads the clock or `Math.random` where it should read the run's dice (`g.mistSeed`, the frame budget in `R3.frame`, and `Date.now` in `src/swim.js` are candidates). Not found yet. Also: section SAVE fails when section JAIL runs directly before it, on v0.59 as well; in the full order it does not.

## Not verified
- The disappearing UI: not reproduced, so the fix is not proven against it.
- Sound: nothing here was heard. The footstep, the music changes and every cry were checked for running without error, not for how they sound.
- The hulks and the spider were looked at on a sheet and in the pit in Chrome at one zoom; not under every repaint.
