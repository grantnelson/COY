# Beginnings (v0.58)

What gets the cell door open in the first breath of a run. There were thirty, drawn from one list whatever the crime.
There are a hundred: twenty for each of the five severities, and a run draws only from the list its crime belongs to.

## Why

The owner asked for far more starting situations, twenty to each difficulty, lore friendly with lore sprinkled in, with art,
"drawing the player in quickly and centering the player into the reality of their circumstances".

The old thirty were a card of text and, mostly, an unlocked door. The card said a turnkey had fallen asleep; outside there was
no turnkey. Now the card is staged: what it says happened is standing, lying or burning outside the cell when it closes.

## The five places

1. The Drunk Tank (petty). A pen by the stair. Squalid, careless, nearly comic, and then not.
2. The Common Cells (lesser). Other people's misfortune opens your door.
3. The Irons (grave). The questioners' business reaches down here.
4. The Deep Cells (high). You are a matter of state. People with titles take an interest.
5. The Oubliette (unforgivable). Nobody has opened this door in years; what opens it is not a warder on his rounds.

Each list: 13 common, 4 uncommon, 2 rare, 1 incredible. The draw is 80% / 15% / 4.5% / 0.5%.
Rarer is better for the hero and stranger. An incredible one should read like a legend.

## How it is built

- `src/beginnings.js` holds the engine. `src/starts1.js` to `src/starts5.js` hold the seventy new ones as data, one file a
  severity. The first thirty stay in `src/jail.js`; `D.STARTS_OLD` in `beginnings.js` gives each its severity, its staging and
  its card art without touching the words.
- A beginning is `{ rar, t, d, art, hard, ops }`. `ops` is a short list of things done to the world, in order, from a fixed
  vocabulary (`D.BEGIN.ops`): unlock, open, hole, out, alldoors, foe, cellkey, key, free, ally, give, gift, gold, hurt, hp, fp,
  status, luck, attr, noise, calm, sleepfoes, seen, signs, wet, dark, prop, stain, drop, note, log.
- Places are words: `"in"` (a corner of the cell), `"out"` (the passage outside), `"door"`, or a number of paces from the door.
- Staging has its own dice, seeded from the run seed. The world's dice are not touched, so the floor, its creatures and its
  loot are what they would have been.
- A cost in life is kept. The start-of-run code that fills the hero up runs after the beginning; `beginCost` is recorded and
  put back afterwards. Focus is not kept unless `D.BEGIN.keepFp` is set.
- Five new pieces of furniture were made for the cards and the passage: a dead-cart, a broken door, spilt slop, a nailed
  proclamation, burning straw. The card shows up to two pieces of furniture standing on its top edge (`g.beginArt`).
- `D.BEGIN.legacy = 1` restores the old draw (the first thirty, any severity, nothing staged that costs). The test harness
  uses it so that the hundreds of older checks begin as they always did; the BEGIN section and the simulations do not.

## How they were written

Five writers, one a severity, were each given `tools/starts/BRIEF.md` (the world, the tone, the vocabulary, the counts) and a
checker, `tools/starts/check.sh <severity> <file.json>`, which validates the file and then plays every beginning in it: starts
a run, lets the hero act, and fails if the cell cannot be left, if anything throws, or if the stage is not what was asked.
Their files are kept in `tools/starts/src/`. The game does not read them; `src/starts*.js` is what ships, and one text was
edited after generation.

The writers found four faults in the engine while using it (costs erased, creatures set outside the cell they were said to be
in, notes lost when corners were full, given bread vanishing into the kit's loaf). All four were confirmed and fixed.
Ideas that collided between severities (two called The Staple, two last-tenant ghosts) were sent back and replaced.

## Rules that must hold (test section BEGIN, and JAIL)

- 100 beginnings, 20 a severity, titles unique, rarities 13/4/2/1.
- Every one begins without fault, leaves a way out of the cell, and puts something on the stage.
- A run of severity N draws only from list N.
- Never more than three creatures. Two or more awake and on the hero at once must be marked `hard`, at most three a list.
- Every person is an adult. No children are written into these at all.
- The old spelling of jail does not appear.
