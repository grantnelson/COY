# What is missing (looked at after v0.59)

The owner: "Take some time to run the areas with these recent updates ... I want you to see what the gaps are or how you might
add to this masterpiece."

## How it was looked at

- About 590 whole autoplay runs made while building v0.58 and v0.59 (448 at the new pace, 144 at the old; six kits), read
  for where they end, what kills, what is used and where the time goes.
- One floor of each of the 35 zones on the main road, generated and counted: floor, water, deep water, creatures, kinds,
  furniture, doors, ways out, perils, traps, lairs, people.
- Set battles at level 3; 150 short runs for the beginnings; Chrome for what things look like.

What this cannot see: **nothing past the keep was ever reached.** Of 264 runs pooled for this note, 59 ended in the cells,
64 in the torture rooms, 86 in the labour pit, 31 in the laboratory, 18 in the overseer's quarters, 3 in the cellar and 3 in
the keep. The highest level reached was 14. Everything below about zones 8 to 35 is from generating floors, not playing them.

## Measured

1. **Nobody knows what level 30 is like.** The standing rule is that the game stays hard at level 30. No simulated hero has
   passed level 14, so there is no evidence either way. *Add:* a harness that begins a run in a chosen zone at a chosen level
   with the gear a run would have by then, and set battles at depth. Until then every balance number is about the first quarter.

2. **Deep water comes late.** There is not one tile of deep water in the first ten zones (cells to the workshop). The first is
   in the fields (`fields`); underground only the cave zone `chamber` has any. Most runs end in the pit, so swimming, sinking in iron and
   fighting empty-handed (v0.59) will be met by almost nobody. *Add:* flooded workings on a pit floor; a cistern floor under
   the cellar; real depth in the cistern, spring and grotto byways, which are already there.

3. **Three pairs of zones share one list of creatures exactly:** `fields` and `b_halls`; `chamber` and `passage`;
   `s_forest` and `s_hills`. (Their per-run visitors differ; the staples do not.) *Add:* a list of its
   own for each.

4. **Out of doors the way on is still a gate standing by itself.** v0.58 put every side door in a wall. All seventeen outdoor
   zones still leave by a free-standing gate, the same picture everywhere. *Add:* a stile, a ford, a toll bar, a city gate, a
   gap in a hedge, by zone, as the doors were done.

5. **Resting is now a sixth of all game time.** At the old pace the autoplay spent 48% of its time exploring and 10% resting.
   At the new pace, 35% and 17%. The walking is fixed; the sitting is what is left. *Add:* nothing mechanical needs to change;
   a rest could be shown as time passing (the light moving, a line or two) instead of watched second by second.

6. **Poison is the second most common named death** (20 of about 230; a jailer is first with 28). The words "Died of poison"
   are also used for death by radiation, which hides one behind the other. Cures exist (physic, leeches, a chemist, prayer).
   *Add:* name the two deaths apart; check that the autoplay reaches for a cure.

7. **Prayer is answered in full two times in three** (83 of 124 prayers), against the 45% it was set to in v0.57: luck and
   faith lift it, and the autoplay prays only in real trouble. If the wager is meant to be sharper, the weights are the dial.

8. **What is kept on a chain is seen and not met.** 1,225 shouts from behind locked doors in 264 runs; one door opened. That
   is the autoplay doing as it was told. But it means nothing has measured whether opening one is worth it, and they exist only
   in the cells, the torture rooms and the laboratory.

9. **Kits are far apart under autoplay.** Reaching the laboratory, pooled over v0.59: acuity 6 of 12, death 5 of 12, elementalist
   5 of 36, rogue 3 of 36, melee 1 of 12, ranged 0 of 12. Some of that is the autoplay playing them badly, not the kits. A
   ranged hero has not reached the laboratory more than once in any batch.

10. **Winter has no water at all**, and so no ice. Five winter zones, not one tile. *Add:* ice that bears you or does not
    (weight again, as in the water), which is swimming's other face.

11. **Caves and the open country have less to look at:** the built zones have 42 to 60 kinds of furniture on a floor; the
    caves and everything out of doors have 12 to 24, on floors four to six times the size.

12. **People thin out.** Three to a floor from the cells to the laboratory; two at most, and often none, everywhere after.

13. **A save test depends on what ran before it.** The check that a resumed run matches one that never stopped passes in the
    full suite and by itself, but fails for the animal abuser (who starts with a pet) when the BONDS section runs directly
    before it. The same is true of v0.58 as shipped, so it is not new. Something BONDS leaves behind makes a resumed run
    with a companion diverge. It may be only the tests; it may be a real thing that is not saved. Not yet run down.

## Not measured: judgement

- **v0.59 added no sound for water.** A swimmer makes none; going under makes none. Sounds must be lore-appropriate and were
  not attempted in that release.
- **The water under a swimmer was not seen drawn in play**, only the figure. Worth a look on a floor that has real deep water.
- **Elite motes may be too quiet.** They replaced a ring that was easy to see. If rare creatures now go unnoticed, they need
  a stronger tell that is still of the world: scale, a glint, a sound when first seen.
- **A beginning ends at the cell door.** The card and the staged passage are there; nothing carries on. A second beat a
  floor later (the turnkey you slipped past raising the tier; the stranger's gift being asked after) would make them stories.
- **Left behind and no way to find them.** A companion waiting where you vanished is not marked on the map.
- **Enemies have four behaviours now** (come at you, shoot, run, turn at bay). Still missing: holding a doorway, keeping a
  healer behind, going round.
- **The death screen says what the sky did, not what happened.** The last ten seconds (what hit you, for how much) would
  answer the question a player actually has.
- **The roadmap fits the gaps.** Fishing gives deep water a use. Cooking gives rest something to do. Lockpicking gives the
  chained doors a second way in. The leaderboard needs the project the owner creates.

## Still open with the owner

- The Divinity halo: keep, soften or remove.
- Whether the Castellan moves out of the Royal Quarters.
- Whether X for resume, with search on N, is what was meant.
- New in v0.58: a creature that has just noticed you takes about half a second before it comes (`D.BEAT`). It was not asked
  for; it was added because doubling the pace cost the elementalist and the rogue their opening. It can be set to 0.
