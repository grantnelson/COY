# Pace (v0.58)

The owner: "adjust the movement speed to be like it is on 2x autoplay ... I like projectile speeds and other speeds, I just
want to be able to move faster. Enemies too. Make it the same but all movement is essentially 2x and sneaking also."

## What was done

`src/pace.js`, loaded last before the save code.

- `D.PACE = 2`. Applied once: to `D.WALK` (the hero's walk, and so his sneak, which is a share of it) and to every creature's
  `spd`. A creature's sheet is marked `paced`; a sheet that arrives unmarked (a named creature out of an old save carries its
  own copy) is quickened the first time it is seen, once.
- Nothing else. A blow, a spell, a draw, a reload, a fuse, an arrow, a bolt, hunger, thirst and a torch all take what they took.
- `D.STEP` slows the leg animation per pace of speed, so that nobody's feet blur.
- Followers push apart twice as hard, or at double speed they stood inside each other.

Because the world only moves when the hero does, and everything in it was doubled with him, who can catch whom is as it was.

## What it changes, on purpose

- A floor takes about half as long to cross. Hunger, thirst and torchlight are by the clock, so each reaches about twice as far.
- There is half as long between being seen and being reached.

## The breath

That second point was measured, not guessed. Same code, same seeds, autoplay, double pace against the old pace:

- Six kits, 48 runs each way: 12 reached the laboratory at double pace, 11 at the old (4 more were still alive short of it
  when the clock ran out). Overall, no difference that 48 runs can show.
- Set battles at level 3 (duel, two, three, rats, hounds, archers, a mixed band, a pack of five; 12 fights each, six kits):
  wins within a few points of each other everywhere. A fight that has begun is the same fight.
- But kit by kit, over 44 runs each: the elementalist reached the laboratory 3 times against 11, the rogue 7 against 19.
  Both live on what they do before a thing arrives. (Acuity went the other way, 14 of 20 against 9 of 20.)
  Hurt taken per second of fighting was up by a tenth to a fifth for every kit measured.

So `D.BEAT = 0.5`: a creature that has just noticed you spends about half a second on it (0.4 to 0.6, fixed by where it
stands). It turns to you, cries out, and then comes. It does not wait if you are already within its reach, and it does not
wait if what made it notice was your blow. The autoplay's bomb lead allows for it.

With it, on the same 48 elementalist and rogue seeds: 11 reached the laboratory, against 7 without and 15 at the old pace;
median rung, elementalist 11 (7.5 without, 10 old), rogue 14.5 (13 without, 16 old). On the six-kit mix: 12 of 48, as before.
A longer breath (0.75) did no better. These samples are small and a run is chaotic: one changed placement of one prop
turns a death on the first floor into a walk to the torture rooms. The direction is believed; the sizes are not exact.

`D.BEAT = 0` is the game without it.

## What else had to move with it

- The autoplay's wand rule tried only the nearest target. When the ray at that one would have come back off a wall onto him
  he kept the wand in his belt, though the creature beside it was a clean shot; at the old pace there was a second moment to
  think again. It now tries the nearest three.
- The autoplay does not throw a bomb at a band five paces off any more: they would be on him before it burst. That falls out
  of the lead it already computed, and is now tested.
- A named creature that later armed itself got a sheet made from a sheet made from a sheet, which could not be saved. Found
  by the save test once things moved fast enough to trip it; the fault was older than this release.

Test section STRIDE; the wand, bomb and walk checks elsewhere were re-staged for the new speeds.
