# The roll: who is expected, and who happens to be there (v0.57)

Code: `src/roster.js`; the kept, `src/held.js`. Prayer: `D.PRAY` and `g.pray` in `src/game2.js`. Tests: sections ROLL and HELD.

## What the owner asked for

- More creatures in the labour pit (a lot), the torture rooms (some) and the cells (a little).
- New creatures in those three zones, dark, evil and sexy, in keeping with the rest. Not overwhelming; not a different game.
- Every zone to have creatures that are expected there (a jail has jailers) and creatures that are there in some runs and not in others.
- Prayer to be a gamble: sometimes you do not get what you asked for.
- The road up to the laboratory to be a bit harder, because the trades of v0.56 made it much easier.

## How it is built

**Expected.** A zone's own list (`D.AREA[id].foes`) is not touched. A floor is generated exactly as before, then `muster()` adds to
it with its own dice. So nothing that was there has moved, and a seed still makes the floor it made.

**This time.** `D.ROSTER.zones[id].some` is the list of who may be in a zone. `D.ROSTER.drawn(run, id)` draws `take` of them
(two, unless the zone says one) from the run's seed and the zone's name alone: nothing is saved, and it cannot drift. A floor then
gets `visits` bands of them. A band is one creature, or several (`kinds[k].n`), sometimes with company (`kinds[k].with`; `'*'`
is one of the zone's own).

**More.** `more` is extra bands of the zone's own list. `always` is bands that are there every run (the pit's work gangs).

**Where they stand.** In the open, well away from where you arrive, never inside a room, a cell, a den, a lodge or the jail
master's room, never on the floor you wake on, never on a side level.

**What you are told.** The first time you come into a zone, one line hints at one of the kinds drawn for it (`kinds[k].omen`).
One line a zone, and only for kinds that have one.

## The numbers as shipped

| Zone | more | always | drawn | bands a floor | creatures a floor, before and after |
|---|---|---|---|---|---|
| Cells | 0 | none | 2 of 5 | 1 | see the test's note (about +5%) |
| Torture rooms | 0.5 | none | 2 of 5 | 1 | about +15% |
| Labour pit | 1 | 1.5 work gangs | 2 of 4 | 1 or 2 | about +50% |
| Everywhere else | 0 | none | 2 (or 1) of 3 to 6 | 0 or 1 | about +4% |

The merchant's floor is a shop and gets nobody.

## The ten new creatures

Each does one thing, and each thing is one that has been proven elsewhere: an alarm, a slow heavy hitter, a healer, an enrager,
a holder, a resource burner, an aura leader, a burner at range, a suicide bomber.

| Creature | Where | The one thing | What it asks of you |
|---|---|---|---|
| Wardress | cells (some runs) | whistles when she sees you; the row comes | reach her unseen, or be ready for company |
| Chained brute | cells from the third row (some runs) | slow, hits like a door | walk away, or do not stand in front of him |
| Sister of mercy | torture (some runs) | keeps back; every 4 s mends the living thing nearest her that is worst hurt | kill her first |
| Penitent | torture (some runs), in twos and threes | under half his life he strikes two fifths harder, and hurries | finish what you start |
| Iron maiden | torture (some runs) | slow, armour 7; a blow that lands may hold you and open you | do not be caught; she cannot be bled |
| Confessor | torture (some runs) | his bolt takes Focus | close with him, or spend the Focus first |
| Taskmaster | pit (always) | a whip that reaches two paces; those he drives are quicker; they falter for 3 s when he falls | kill him first |
| Chain-gang labourer | pit (always, with a taskmaster) | slow, and the sledge lands hard | keep moving |
| Cinder-witch | pit (some runs) | her bolt sets you alight | the pit had nobody who fought at range |
| Powder-man | pit (some runs) | dies with a 1.6 s fuse lit; it goes up on whoever is there | kill him among his friends, then step back |

Costumes are what the game already had (a warder's coat, an open robe, plate in a woman's shape, straps and ash). Everyone is an adult.

They also turn up further along the road where they belong: sisters, confessors and penitents in the temple; maidens in the keep,
the trove and the workshop; taskmasters with their gangs on the plantation; powder-men wherever there is powder.

## Prayer

When the gods would have answered, the whole answer now comes only so often: `0.45 + 0.03 a point of Faith + 0.02 a point of Luck
+ 0.12 at an altar`, never under 0.3 or over 0.85. At Faith 5 that is three times in five. (It began at 0.5 and 0.04 a point of Luck;
in the runs luck climbed and 84 prayers in 98 were answered in full, which is not much of a wager.) Otherwise:

- **Half an answer** (55% of the rest): the worst of your troubles, and that one only; a dying hero is left with half his life.
- **Silence** (25%): nothing, no anger, and the gods can be asked again in four to six minutes.
- **An answer at a price** (20%): the whole answer, from something else, and one thing you carry is cursed (or your luck is, if you carry nothing).

A prayer said too soon is punished as it always was, except that 3% to 15% of the time (Faith and Luck) one of them is sorry
for you: half an answer, and they stay angry five minutes longer.

The autoplay prays once a floor when it is dying, as before, and again only if the first prayer met with silence.

## How it was measured

`tools/sim/sim.sh runs <tag> death,rogue,elem,melee,acuity,ranged 24 <firstSeed>` with `MAXT=5400` (ninety game minutes, long
enough to reach the laboratory). The world before this release is the same code with `"D.ROSTER.off=1;D.PRAY.force='full'"`.
Pooled with `tools/sim/pool.py`.

| Round | Runs | What was different | Reached the laboratory |
|---|---|---|---|
| Before | 72 | all of this off, prayer certain | 40% |
| 1 | 24 | torture more 1, visits 1 to 2; pit more 2, 2 gangs; labourer 30 life, 4 to 10 | 21% |
| 2 to 4 | 96 | torture more 0.5, visits 1; pit more 1.5 then 1, 1.5 gangs; no bows for the ten; autoplay does not walk past an attacker | 25% |
| 5 | 48 | labourer 26 life, 3 to 8; taskmaster 3 to 8 | 40% |
| 6 and 7 | 48 | labourer 28 life, 3 to 9; taskmaster 4 to 9 (shipped) | 27% |

The owner asked for "a bit harder". Round 1 was a lot harder; round 5 was no harder; the shipped numbers sit between.

## The held (asked for while the rest was being measured)

The owner asked for really dangerous enemies in locked cells and in torture rooms: chained to the wall on a leash of random
length, at most one pace past their own door; lots of them; all shaped like people; unique kinds among them, and prisoners like
the hero; names built like every other name; able to be uncommon or rare; with something to say; avoided by the autoplay; the
Jail Master's key to open every such cell without being spent; and not one friendly captive fewer.

**Where.** After a floor is generated, each barred cell, cage, torture room and oubliette that holds no friendly captive and
nothing that matters (a key-carrier, a lever, a stair) may be taken: cells 75%, cages and torture rooms 60%, oubliettes 40%.
Whatever ordinary creature was loose in the room is removed; the door is locked to a cell key. About two a floor in the cells
and the torture rooms. Friendly captives are counted in the test before and after: the same.

**The chain.** Stapled to the wall opposite the door. Length uniform between 0.7 paces and the distance to the tile outside
the door. Enforced every step after the creature has moved. It is drawn on the floor, under the creature.

**Behind a shut door** the creature has the game's own `held` status, renewed every step: it does not notice, does not rouse
its neighbours, does not stop you resting, and cannot be fought. It can still be heard.

**The answer to shooting it from safety.** Damage taken while the hero is out of its reach is added up; at a third of its life
the staple comes out of the wall and it is loose, and angry.

**Who** (`D.HELD.kinds`): a condemned prisoner (built from the same generator as a quick start: a crime, a trade, a face; one
trait by trade), a starveling, a chained brute, a bound witch, a moon-turned man, and from the torture rooms on an oathbroken
knight and a vampire bride. Life times 1.8 and bite times 1.4 against the same thing met loose, before rank. 35% uncommon, 12% rare.

**Why open the door.** A strongbox stands beside the staple. The warders keep their valuables where nobody will go for them.

**Lines.** Three in five call out when you come within five and a half paces of the door; seven in ten have something to say
when it opens. Each kind has its own.

**Keys.** A cell key opens the door and is spent. The Jail Master's key opens any cell-key lock and is never spent.

**Autoplay.** Never opens such a door; never counts a chained creature as something to fight; steps out of the circle of any
chain whose door stands open; leaves the strongbox until its keeper is dead.
