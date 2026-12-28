# Doors in the wall (v0.58)

The way into a side area was a free-standing glowing gate in the middle of a floor: the same picture for a storage closet,
a goblin warren and the royal quarters. The owner asked for it to be set into the wall the way stairs are, and to make sense
for both the zone it stands in and the place it leads to.

## What it is now

A doorway is a piece of the wall. It is seated like a stair (`seat()` in `src/ways.js`, now also `COY.seatAtWall`): against
a wall to the north or the west, turned to face the room, and painted in the palette of the zone it stands in. What is
set in the opening says where it goes.

Twenty-one styles (`src/doorways.js`), each with a barred twin for a door that is shut to you:

- side zones: closet, a plank door; tunnel, a hole behind loose stones; royal quarters, tall doors, gilt on black; throne,
  bronze doors; trove, a vault door; arsenal, an iron-bound door; goblin warren, a hide hung with bones; dwarf hold, a door of one
  squared stone; merchant, a door under a hanging sign; bank, a door behind a grille.
- byways: quarry, rails running into the dark; spring, grotto and vein, three kinds of cleft; collapse, a fall of stone with
  a gap; ossuary, a lintel of bones; cistern, a hatch; forge, a soot-blackened arch; shrine, worn steps; cache, a door
  left ajar.

Looking at one names it and where it goes, and says "(barred)" if it is.

## Rules

- Every `kind: 'door'` portal on a generated floor is seated, the arrival door on the far side included. If a spot beside a
  wall cannot be found the first time, a second, laxer search is made that minds only what is standing on the spot itself.
- The two gates between the fields and the grassland are not doors in a wall: there is no wall. They keep the free-standing
  gate, which lost its green glow.
- A seated doorway is not drawn with the old bars overlay; its barred twin is a different picture.
- Over ten whole runs 420 of 440 were seated; the other 20 were field gates.

Test section DOORS.
