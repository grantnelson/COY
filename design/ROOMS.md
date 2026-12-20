# How a place gets into Crimes of Yore

This is the process every room, prop and side area goes through. It exists so that new places add variety without adding clutter, and so that nothing ships that has only been imagined.

## 1. Brief (design)
Write one paragraph per place before any model is built. It must answer:
- **Who used this room, and for what?** Every place belongs to somebody in the tower: the headsman, the cellarer, the laundry drudges, two people who should not have met.
- **What is the one line the player reads on walking in?** If the line is not worth reading, the room is not worth building.
- **Which zone does it belong to?** A place goes only where it would really be. A seraglio is upstairs. A kennel is by the cells.
- **Open or hidden?** Hidden places are only ever behind a secret door, and must reward the finding with a story, a container worth opening, or both.
- **Is there one thing to do here?** At most one interaction per place, used once or a few times, with a cost or a risk. Nothing is free.

## 2. Recipe (design)
A place is a backbone, not a floor plan. List its pieces in three groups:
- **wall**: pieces that stand against a wall. Anything with a face goes on the two far walls only.
- **mid**: one or two centrepieces, which need a clear tile all round.
- **soft**: flat or hanging things that never block the way.
Each generated room draws a subset, so two rooms of one kind differ.

## 3. Models (development)
- Built in room axes: back to the wall, face to the room. Never turned to face the camera.
- Colours come from the zone palette, so one model serves five zones.
- Anything short and wide is a true cylinder; anything on the floor is a flat disc. Capsules round their ends and turn into balls.
- A new name must not already be in use. Check before defining it.

## 4. Rules the generator enforces (development)
- A floor furnishes no more open rooms than its zone's cap. New kinds widen the choice; they do not add rooms.
- One of each special place to a floor.
- The tile in front of a wall piece stays clear. Nothing stands in a doorway.
- Nothing may cut off a ladder, lever, chest, creature or door.
- Progression (`D.PROGRESS`): the wake-up floor has no wandering friends, no teleports and one way up. Teleports begin on the tenth floor.

## 5. Tests (testing)
Automated, in `test/headless.js`:
- **HAUNTS / WAYS / ROOMS / MEND**: every model builds in five colourways and four facings; every recipe piece has a model, every room a line; hidden places are only behind unfound secret doors; caps hold; early floors have no teleports; every interaction is exercised, including its refusal cases and Save and Quit.
- **Room audit**: across three whole towers, count stacked props, blocked doors, blocked fronts, unreachable containers, bare rooms and cluttered rooms. All must be zero or explained.
- **Chase test, scenario runs, real starts**: creatures still reach the hero; no crashes or bad text at nine depths with three gear levels; the start is no easier than before.

By eye, in Chrome:
- A contact sheet of every new model.
- A screenshot of at least one room of each new kind before it ships. Anything that reads as a blob, a slab or a back is rebuilt.

## 6. The list
Open: fighting pit, lotus den, confessional, ossuary, well room, bathhouse, seraglio, dissection theatre, tasting vault, kennel, headsman's room, forbidden scriptorium, gaming den, branding room, black chapel, trophy hall, hall of mirrors, apothecary, laundry, mortuary.

Hidden: lovers' nest, smugglers' cache, cult cell, dead warder's hoard, poisoner's pantry, private gallery.
