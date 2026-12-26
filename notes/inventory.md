# The pack and what you wear: notes (v0.53)

What I looked at before rebuilding the pack screen, and the rules that came out of it.

## What the good ones do

**Diablo II, Path of Exile, Grim Dawn (the ARPG pattern).**
- The figure and the bag are on one screen, side by side. Nothing is hidden behind a tab.
- Every worn thing has a fixed place laid out like a body: head at the top, hands at the sides, feet at the bottom, two rings on one row.
- An empty place shows a faint picture of what belongs there, so the layout explains itself without words.
- Picking a thing up lights every place it could go. A place it cannot go stays dark, or turns red under the cursor.
- Right-click is the fast path: it wears or uses the thing without dragging.
- Hovering a thing in the bag shows it beside what you wear in that place now, with what is better in green and worse in red.
- A two-handed weapon takes the other hand: the other hand's place shows it ghosted.
- Two rings: a new ring goes to the empty hand. With both full the game picks one, and you can always drop it on the hand you mean.

**Escape from Tarkov (the survival pattern).**
- The character is on the left with his slots; the bag is on the right. Health, hydration and energy sit with the character, because in a survival game the body is part of the gear.
- Everything is drag and drop, with the dragged thing drawn under the cursor and its old place left as a ghost.
- Its faults are worth avoiding: text too small to read, and facts (health, water) that can only be seen by opening the bag. The HUD here already shows those; the pack repeats them, it does not hide them.

**General rules from write-ups on inventory screens.**
- Cells of one size unless shape is the game. 48 to 64 px on a desktop screen.
- State on the cell itself: a border for quality, a count in the corner for stacks.
- On drag: a copy under the cursor, the source dimmed, valid targets lit, an immediate red state on an invalid one, and the thing goes home if dropped nowhere.
- A fixed order in the item card: name, kind, numbers, what it does, then what you can do with it.
- Sorting and filters only pay for themselves past thirty or forty things. A pack here holds thirty.
- Dragging must never be the only way. Select-then-place, and a key for everything.
- An invalid drop with no explanation is the commonest fault. Always say why.

## Rules for this game

1. **One screen: the body on the left, the pack in the middle, the card on the right.**
2. **Twelve places on the body**, in two columns either side of the figure, paired by row: head and neck, eyes and back, body and waist, right hand and left hand, hands and feet, ring and ring.
3. **The figure is the hero as he stands**, in what he is wearing. Put something on and he is seen in it.
4. **Survival under the figure**: life, focus, food, water, load, and armour and warmth as figures, with what ails him.
5. **Worn is a place, not a word.** A thing is worn if it is on the body. The old list said "(worn)" after a name; nothing depends on reading that now.
6. **Five ways to wear a thing**, all doing the same: drag it to a place; right-click it; double-click it; select it and click a lit place; select it and press Enter.
7. **What lights up.** Hold or select a thing and the places it fits are lit. Select a place and the things that fit it are lit and the rest dimmed.
8. **Refusals are said.** A cursed thing in the way, a thing made for another size, irons that are locked on: the place turns red and the line under the pack says why.
9. **Nothing hidden is given away.** The comparison uses only what the hero knows: an unidentified ring shows no numbers, and a +2 that is not yet known is not counted.
10. **Time is still paid.** Dressing took time before (0.6 s a piece, 2.5 s for body armour) and the pack stops the clock. So dressing in the pack is done at once, and the time is owed: it is spent when the pack shuts, before anything else. Swapping armour in a fight still costs what it cost.
11. **Two rings.** A ring goes to the empty hand. With both hands ringed it replaces the one worn longer, and says so. A cursed ring on one hand does not stop the other hand being used.
12. **Two hands.** A two-handed weapon empties the left hand and says so. Putting something in the left hand while holding a two-hander puts the weapon away first (only from the pack screen: the autoplay keeps the old refusal, so it never disarms itself to hold a torch).

## The fault that started this

"The second ring did not say (worn)." Three causes, all real:
- Putting on a ring shut the pack and took a moment. Opening the pack again at once and putting on a second did nothing, and said nothing: the first was still going on.
- With both hands ringed, a third ring took the place of the second without a word.
- With a cursed ring on the second hand, a new ring was refused although the first hand was free to swap.
