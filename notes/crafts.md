# Crafts (v0.56): what each trade knows how to do to stay alive

Code: `src/crafts.js` (all of it), two hooks in `src/autoplay.js` (`g.craftAuto(list)` in a fight, `g.craftAutoIdle()` out of one).
Harness: `tools/sim/sim.sh` (whole runs and set battles), `tools/sim/summary.py`.

## Why

On v0.55 the necromancer got through the cells 20 times in 24 and through the torture rooms 18 times in 20. No other start got
through the torture rooms more than half the time. His edge is Blood Drain: no Focus, a fixed price in life, and a return that
grows. The owner asked for the other starts to be brought to about his level by defences of their own, taken from what works in
other ARPGs (Path of Exile's reservation, charges and guard skills above all), without copying him.

## The owner's rules (his words, in force)

- "Dont put anything cheesy in. Anything lame or cheesy gets left out."
- "Prioritize mechanics that are fun, tested in other games, and are complex and give the user lots of choice."
- "this is not meant to be an easy game so dont introduce anything OP"
- "Do not add anything to classes that copy the necromancers life gain ability."
- "Do not add something to a class that doesnt represent what it is lore-wise. Like a melee brute should not suddenly get life for
  kills or lifesteal easily. respect the class system - making sure they are all distinct."
- "collect all the new mechanics and add them as books as well. Make it so any classes books can drop but they are all rare - and
  even rarer to get one you want considering the loot pool has so many. These are not meant to be stacked to OP ability. Stacking
  them should be hard considering the cost of use/limited amount of actions that can be performed."
- "Make changes that are going to make every class fun - some may still be more viable than others and that is okay."
- Standing: the game stays hard at level 30; the necromancer is the yardstick and is not touched; dark fantasy, no arcade tone.

## What there is

Four kinds. A trade starts with two or three of its own and learns the rest at set levels (`lv`). Each is also a book
(`tome_<id>`, "treatise on ..."), weight `D.CRAFT.bookP` among books, readable by anyone.

- **Vigil**: kept, and holds back a share of Focus while kept (`D.CRAFT.res` 0.4, or its own `res`). Any number, if the shares fit.
- **Charge**: up to 3 of a kind, all lost `D.CRAFT.fade` seconds after the last was earned. Grit, Fervour, Omen.
- **Technique**: on a key beside the spells; a price in Focus (or gold) and a pause (`cd`) before it can be done again.
- **Knack**: simply true.

| Trade | Level 1 | Later |
| --- | --- | --- |
| Melee | Shieldwork (knack), Grit (charge) | Brace 2, Iron Vigil 4, Unyielding 7 |
| Ranged | Close Shot, Sound Shafts (knacks), Pin | Give Ground 3, Fervour 3, Hunter's Vigil 5 |
| Elementalist | Cantrip (knack), the mantle of each element he knows: Rime Mantle, Cinder Shroud, Storm Ward (vigils), Stoneskin | Omen 4 |
| Rogue | Fade (knack), Slip | Feint 3, Dark's Own 5, Enfeebling Cut 7 |
| Acuity | Warding Aspect (knack); his aspect is lit from the start | Riposte 2, Will before Flesh 5 |
| Barter | Scatter Coin, Open Purse (knack) | Retinue 2, Glamour 4 |
| Fishing | Cast Net, Gutting, Weathered (knacks) | Hook and Line 2, Patience 4 |
| Necromancer | nothing | nothing |

Left out on purpose: anything that returns life (Red Vigil, Battle-fed, the spoils of a kill, The first cut, A full belly); and
Blood money, Fortune's favourite, Bait, Eel-slick, Knife-hand, the pedlar, blinding powder, Mettle, wire snares, passive Parry.

## How it is measured

Whole mortal autoplay runs, one class at a time, each stopped at a set number of game minutes. Runs are NOT repeatable: the same
seed gives a different run each time, and twelve runs is a small sample. Read the whole picture (how far, what killed him, what
he spent his time on, how often each craft did its work), not one number.

The road: cells 0-6, torture rooms 7-13, labour pit 14-20, laboratory 21-27, overseers 28-34, cellar 35-40, the keep from 41.
Points: 100 a floor of the road, 250 a level, 1 a kill.

v0.55, before any of this (24 runs a class, stopped at 90 game minutes; points from 8):

| Start | Through the cells | Through the torture rooms | Resting | Points |
| --- | --- | --- | --- | --- |
| Necromancer | 20 of 24 | 18 of 20 | 0% | 4,719 |
| Melee | 18 of 24 | 6 of 18 | 22% | 2,116 |
| Fishing | 15 of 24 | 6 of 15 | 14% | 2,426 |
| Rogue | 18 of 24 | 6 of 18 | 16% | 1,684 |
| Barter | 9 of 24 | 1 of 9 | 19% | 1,028 |
| Ranged | 6 of 24 | 3 of 6 | 16% | 1,104 |
| Elementalist | 5 of 24 | 2 of 5 | 39% | 1,575 |
| Acuity | 3 of 24 | 0 of 3 | 23% | 905 |

Target for each start: out of the cells about 16 times in 24 or better, through the torture rooms at least half the times it
reaches them, and NOT better than the necromancer. A start that walks to the keep every time is a failure of this work.
