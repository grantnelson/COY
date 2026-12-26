# The autoplay in a fight: what was measured (v0.54)

The careful autoplay (max aggression off) was losing runs to its own caution. This is what was measured, what was changed, and what was tried and thrown out.

## How it was measured

Two harnesses, both run from the tests' own loader (the real game, headless).

**Whole sentences.** A mortal hero on autoplay, careful, pressing on, for up to 25 game minutes. 32 sentences across eight kinds of hero. Recorded: how long he lived, floors, kills, what killed him, what he was doing, where every second of fighting went, and where every point of hurt came from.

**Battles.** A hero at full life at level 2, with his own books read, on the fourth floor of the cells, against a set band in a set place: 48 fights of each (three kinds of hero, sixteen each).
- duel (one jailer), heavy (one torturer), two (two jailers), pair (jailer and zombie), three (three thralls), rats (four rats)
- archers2 (two skeleton archers, one on either side), archer1 (one, far off), archmix (an archer and two jailers), arch2z (two archers and a zombie)
- corner2 (two jailers, hero in a corner), cornerA (two archers, hero in a corner)

Sentences are not repeatable to the kill (the game uses the wall clock and unseeded dice in places), so everything is judged on batches.

## What was found

Before any change, over 32 sentences each:

- Careful: 30 kills and 2.0 floors for each death. 13 of 32 dead inside five minutes.
- Max aggression: 60 kills and 4.3 floors for each death. 12 of 32 dead inside five minutes.

The reckless hero got twice as far per death. In the battles the careful one was better in a duel (0.95 of his life left against 0.83) and far worse against archers:

- two archers on either side: careful won 60%, reckless 92%
- two archers, hero in a corner: 63% against 92%
- an archer and two jailers: 25% against 44%

Reading the fights second by second showed why.

1. **He ran from arrows.** Below 30% life he "got out, hurt": a straight line across open floor with an archer behind him. An archer is only a little slower than he is and shoots as it follows.
2. **He ran from blades he could not outrun.** With two things at arm's length he cycled through stepping aside, "drawing them out one at a time", "falling back: too many" and "getting out, hurt", struck in the back the whole time and landing nothing.
3. **He waited for openings under fire.** Standing a step outside a jailer's reach to let it swing first is right in a duel. With an archer loosing at him it is free arrows.
4. **A caster put his spells away at arm's length** and fought on with his staff.
5. **He could stand for ever.** The world only moves when he does. Set on something he could see and not reach, nothing happened, so no time passed, so nothing ever told him to give up.

## What was changed

Three facts are now worked out at the top of every careful decision, and every rule after is tried against them (`careful()` in `src/autoplay.js`; the numbers are in `D.AUTO.tune`).

- **shotBy**: who has a line to him and something to loose down it.
- **touch**: the blades already within their reach plus 0.8.
- **canBreak**: whether he could be out of the reach of everything in `touch` inside 0.4 s, at the difference between his pace and theirs. (A first version asked only whether he was 1.3 times as quick. Against halberdiers, whose reach is 2.1, he was quicker by a hair and still never got clear.)

The rules:

- **No falling back unless `canBreak`, and never while shot at.** Hurt and unable to get clear, he fights on (and still drinks, prays and gambles on an unknown draught as before).
- **No drawing them out, and no going to a doorway, once they have reached him.** Both are for before contact.
- **Under fire there is no waiting.** The blade at his throat first; else the nearest archer, bow or no bow.
- **A caster with Focus casts at arm's length.**
- **Kiting has to gain ground.** With a bow or a spell he opens the distance before he looses. Backed into a corner he used to stand for three seconds "keeping it at a distance" while it hit him. Now 0.4 s without ground gained and he turns and fights.
- **A stopped clock is noticed.** Ninety frames with no time passed and he drops what he was set on, ignores it for twenty seconds, and lets time pass.

What was kept exactly as it was, because it measured well: stepping out from under a blow in a duel, kiting with a bow or spell against what he can outpace, creeping up on a lone mark, resting.

## After

Battles at level 2 in the cells, 48 fights each (old careful / new careful / max aggression). Win rate; life left where it differs.

- duel: 100% / 100% / 100%, life left 0.95 / 0.94 / 0.83
- heavy: 100 / 100 / 100, life left 0.93 / 0.89 / 0.75
- two: 100 / 100 / 98, life left 0.61 / 0.69 / 0.45
- pair: 90 / 96 / 81
- three: 83 / 100 / 96
- rats: 100 / 100 / 100
- archers2: 60 / 92 / 92
- archer1: 100 / 98 / 100
- archmix: 25 / 46 / 44
- arch2z: 8 / 23 / 15
- corner2: 94 / 98 / 98
- cornerA: 63 / 90 / 92

Battles at level 5 in the halls above the cells (old 36 fights, new 48, max aggression 36):

- two hounds: 94 / 96 / 97
- two halberdiers: 31 / 65 / 53 (96 fights each for new and max aggression gave 68 / 68, with 0.29 of his life left against 0.15)
- an arbalist and two halberdiers: 3 / 2 / 8
- a court mage and a halberdier: 83 / 96 / 89
- two arbalists on either side: 64 / 88 / 97
- four rats and a jailer: 97 / 98 / 100

The careful hero now wins about as often as the reckless one everywhere and keeps more of his life in most. An arbalist with two halberdiers kills a level 5 hero in his starting gear almost every time, however he fights.

Whole sentences, careful, for each death: before, 30 kills and 2.0 floors, 13 of 32 dead inside five minutes. On the final code, 42 kills and 3.0 floors, 9 of 32. Over all four batches run during the work (128 sentences), 41 and 2.8, 32 of 128. Max aggression: 60 and 4.3, 12 of 32. The careful hero still covers less ground per death than the reckless one although he now fights as well: he kills 2.7 things a minute against 4.5, and what he does between fights was not taken apart.

## Tried and thrown out

- **Taking cover from archers** (a search for the nearest square none of them can see, a few steps off). Over 192 fights against archers it won 49.5% with cover and 54.3% without. In open rooms there is seldom cover near enough, and going to it is more arrows. Removed.
- **Not stepping aside while under fire.** No difference (48.0% against 49.5%). Not kept.
- **Stepping aside only from a single attacker** (not from two). No difference (87.5% against 88.2%). The old threshold of three stays.
- **Going openly at fights he would have walked round** (unaware bands he judged he could beat). Kills per death went from 43 to 46 and floors per death from 2.9 to 2.1 over 24 sentences: no clear gain, and it found the stopped-clock fault. Removed; the watchdog stayed.
- **A penalty for kiting into corners and dead ends.** Over 256 fights with a bow it won 77.3% with the penalty and 82.0% without. The corner was never the trouble: standing still in it was, and that is what the ground-gained rule stops. Removed.
- **Not kiting while under fire.** With a bow, 77.8% against 82.0%. Kiting away from the blade is still right with arrows coming. Not kept.

## Floor hazards

Lava burns within 0.62 of its middle, a flame vent throws 0.75, a web catches at 0.55. The autoplay used to treat only the square itself as closed to its own side-steps; paths and chases went where they liked.

Now every hazard he has seen (lava, vent, web, sending stone, fairy ring) is closed to him the way an armed boulder plate already was: the square is blocked while he is on his own, which keeps his middle at least 0.8 from the hazard's. If the only way anywhere is across one, it is opened again for six seconds and he goes through.

Measured on a floor strewn with seven hazards, 144 fights: before, 21 webs walked into and 3 burns; after, none of either.

## v0.55: one way of fighting

The careful fighter is gone. What is above is kept as the record of it; none of its rules is in the game any more.

Why: over whole sentences it never got as far as the hero who simply goes at everything. On the v0.54 code, careful made 42 kills and 3.0 floors for each death and the other 60 and 4.3. A mixture was tried for v0.55 (go at everything, but once it is on him fight it the careful way: step out, kite, fall back). 32 sentences each: score 753 against 1,187 on average, 632 against 677 at the middle, and it died to slimes and zombies it could have stood and killed. Not kept.

So the switch is gone and there is one fighter: he goes for what he sees, casts what he has Focus for, and otherwise closes and strikes. Removed with the switch: stepping out from under a blow, kiting, drawing them out, making for a doorway, falling back, creeping up on a sleeper, giving the unaware a wide berth, stopping at a guarded way on. Kept: everything about looking after himself, floor hazards, the stopped-clock watchdog, wands, bombs.

### What was changed to score more

Whole sentences, every class in turn, capped at 90 game minutes. Score is 100 a floor of the road, 250 a level, 1 a kill.

Where they died, 64 sentences on the v0.54 rules: 41 of 64 never left the cells, most at level 1 to 4, 19 inside five minutes. What killed them there, in order: zombies, jailers, things with bows and wands, the Jail Master.

- **Rest sooner.** He rested below 45% of his life, so most fights began half whole. Now below 70%. Alone (32 sentences, same seeds): score 1,187 to 1,492 on average, 677 to 834 at the middle; out of the cells 9 to 14.
- **Rest before the Jail Master.** On his floor, with him still behind his door, below 90%.
- **Rest for Focus.** One whose spells are paid for in Focus rests below half of it. 24 sentences each way (elementalist, acuity, death): elementalists went from 674 points a sentence to 1,628, and from floors 1, 1, 2, 3, 4, 6, 6, 8 to 3, 6, 7, 8, 8, 8, 9, 10. The other two classes do not pay in Focus and did not change.

### Class matters more than anything he does

Across the batches the class decides most of it: the necromancer (death) got to the 15th floor or further in 16 sentences of 16, and is the one that reaches the keep; elementalist, acuity and ranged mostly die in the cells. That is a matter of how the classes start, not of how he plays them.

### A mistake caught before it shipped

"Horrid zombie", "Bloated zombie" and the like in the cells were read as uncommon creatures and a rule was written to halve those there. They are not: the cells have no uncommon creatures on the road at all; those are the ordinary variants every race has. The rule did nothing and was taken out.
