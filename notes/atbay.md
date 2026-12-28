# At Bay (v0.59)

Seven things the owner asked for in one message, after v0.58.

## 1. The sky you died under (`src/starpage.js`)

"on the death screen say the current astrological sign, and how it was affecting you. (all astrology based buffs and debuffs
are listed on death screen)"

`S.atDeath()` is taken once, when the death screen opens: the date, the house the Sun stood in, the house the hero was born
under, the sums, and the whole list of what was leaning on him (birth, season, Age, what was passing in the sky, what it was
doing to him in particular). Two leaves are drawn either side of the epitaph: THE SKY YOU DIED UNDER (date, sign, birth sign,
the one-line feeling, ALL TOLD) and WHAT LEANED ON YOU (every influence with its effects, in numbers and coloured good or
bad). Death reads the sky for you: the numbers show whether or not you ever owned an ephemeris. If the list is too long for
the right leaf it runs on under the sums in the left; `S.deathLines(d)` is the same thing as plain lines, kept on the run.

## 2. Apart (`src/apart.js`)

"when you teleport, your followers shouldnt teleport with you, and they will wait for your return where they were and rejoin
if they see you again."

Nothing ever teleported a follower on purpose. The code that fetches a companion who has fallen hopelessly behind fetched
them the moment the hero landed. Now a jump of more than 3.2 paces in one instant (walking never is) marks every companion
who cannot see him as waiting (`a.waits = { x, y }`): it holds that spot as if told to stay, fights what comes at it, and is
not fetched. When it has a clear line to him within 11 paces it rejoins under whatever order it had. One still waiting is not
brought up a stair, and is there when he comes back to that floor. A mount goes where its rider goes. Nothing hooks the
individual teleports (trap, pad, scroll, ring, wand, spell): the jump itself is what is noticed, so a new one needs nothing.

## 3. The corner between two walls (`src/world.js`)

"Fix shooting through diagonal areas that should be closed off- ocassionally you can see through corners."

Line of sight walked cornerwise between two walls that touch only at their corners, where there is no gap. It is stopped
there now (`Floor.los`), and so is anything that flies in small steps (`Floor.shutTo`: arrows, bolts, wand rays, a thrown
bomb). Past a single wall you can still see round its corner. The wall tile standing in the inside corner of a room is still
seen, or rooms would have black corners.

## 4. The shield on the life bar (`src/hud.js`, `G.bar`)

The separate thin shield bar is gone. Cyan is laid on the upper part of the life bar from its left end, as long as the
shield is to your whole life, and the full length when it is that or more; the red under it can still be read. Duller while
the shield is broken and has not begun to return. The figures stay on the bar.

## 5. What runs, and what shoots (`src/game.js`, `src/nature.js`)

"some enemies will run too early and also will just be caught against the corner running. The enemies that kiting is too
much and too easy. They should switch to close quarters worst case."

- They ran too soon. Flight thresholds: vermin 0.5 to 0.3 of life, the craven 0.45 to 0.25, beasts 0.3 to 0.2, folk 0.15 to 0.12.
- A runner whose way straight from you is shut goes along the wall, whichever way takes it further off, and never takes a
  step that brings it nearer you.
- At bay (`D.BAY`): looked at over 0.45 s, a runner that has not put half a pace between you, with you within 2.6, stops
  running and fights. It does not run again.
- Shooters (`D.CLOSE`): one that fights from a distance gives ground for at most 0.9 s, then stands and looses for 2.5 s
  before it may give ground again. Pressed within 1.7 paces for 0.8 s, or pinned against something for a quarter of a second,
  it takes to close quarters: it comes at you and strikes by hand, at melee cadence, for 0.6 of its usual harm (an archer has
  a knife, a mage a staff). It stays that way until you have been further than 4.5 paces, or out of sight, for 2 s.

## 6. No rings (`src/render.js`, `src/bombs.js`)

"make any area circles removed. Area of effect areas should not be circles shown as ui in game. Gelatenos cubes had a circle
under them when you target them. Anything like that is immersion breaking."

Gone: the ring under whatever you are fighting; the ring under elites; the disc and closing hoop where something is about to
land; the hoop running out from a blast; the ring round where a thrown bomb will come down; the dial round a lit fuse; the
ring where you clicked to walk.

In their place, where something still has to be told: the floor where a blow is about to land stirs (motes rise off it, more
and brighter as it comes); a blast is a flash that swells and goes; an elite has a few motes of its colour rising off it,
and its name; a lit fuse spits faster and brighter as it shortens; where you are walking to is a small scratch on the floor.
Shadows are still shadows.

## 7. Swimming (`src/swim.js`, pose in `src/mesh.js`, drawing in `src/render.js`)

"add a swimming animation. Cannot attack with things in your hands while swimming. Too heavy and you instantly die in water -
adjust autoplay for this consideration."

- `g.swimState()`: `swim` (a fisher, a wildling or Endurance 4, lightly dressed, not overladen), `flounder` (no swimmer, or
  BURDENED: four seconds of breath, then drowning, as before), `sink` (body armour of weight 5 or more, or any plate, chain or
  mail; iron boots; or OVERLOADED). Furs weigh 5 and count.
- Sink means dead when the bottom drops away. No breath is counted.
- Not by accident: someone who would sink is stopped at the edge the first time and told; walking on by his own keys a moment
  later is his decision. A path never takes him in; a teleport never sets a non-swimmer down in it.
- In deep water, with anything in either hand, he cannot strike, loose, throw or point a wand. Spells are words.
- The picture: an overarm stroke (pose `swim`, eight frames), the figure set into the water to the shoulders and cut at the
  waterline, riding up and down, broken water either side.
- Autoplay: deep water is a wall unless he can swim, and a wall too while anything hostile is near; he does not put on heavy
  armour while in it; if something comes for him while he swims he gets out first (`getting out of the water`).

## Found on the way

The v0.58 test section for the pace had been given the name of an older section (`testPace`), and replaced it: the older
checks had not run since. They pass. The new one is `STRIDE`.

Test section LATER.
