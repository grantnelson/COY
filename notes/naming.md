# Notes on naming systems (for v0.50, The Register)

What other games do, in my own words, and what Crimes of Yore took from each. Sources are linked so the claims can be checked.

## Diablo II: three short pools laid end to end
A randomly generated unique monster is named from three lists: a prefix, a suffix joined straight onto it, and an appellation after "the" (Gloom + Shank + the Hungry). A community re-implementation shows the whole rule in one line: prefix, suffix, " the ", appellation.
Any prefix may meet any suffix, so both lists have to be chosen so that every pair reads.
- https://rdrr.io/github/dnedveck/monNameGen/src/R/monNameGen.r
- https://diablo.fandom.com/wiki/Unique_Monsters

**Taken:** a creature's kenning is FRONT + REAR from two long lists (146 x 106), with more parts laid after it. Lesson kept: the lists were pruned until any pair reads; words that only suit some bodies (tail, wing, tusk) are held back for the bodies that have them.

## Middle-earth: Shadow of Mordor: a title that is true
Each captain has a name and a title, assembled from pieces in a database; the title usually says something about the character (a drunk carries bottles). The memorable ones are short: a name, then "the X", "of the X" or a hyphenated byname.
- https://www.pcgamer.com/uk/why-hasnt-anyone-copied-shadow-of-mordors-nemesis-system
- https://shadowofwar.fandom.com/wiki/Nemesis

**Taken:** a rare creature's epithet is drawn from what it can actually do (eight words for each of the thirteen modifiers: one that heals by its blows may be "the Thirsting"), and a prisoner's byname may come from the class of crime on the warrant.

## Dwarf Fortress: words know where they may stand
A dwarf has a one-word first name and a last name that is a compound of two words. Each word in the dictionary is marked for the positions it may take (front of a compound, rear of a compound, after "the", after "of"), and a civilisation favours words from its own symbol groups.
- https://dwarffortresswiki.org/Name
- https://dwarffortresswiki.org/index.php/Language_words.txt

**Taken:** every pool here is a position. For prisoners' kennings a rear lists the fronts it accepts (Rope-, Gallows-, Noose- may take -dancer; Gruel- may not), which is why none of the 258 is nonsense. And each of the three wells makes a second name its own way: FitzHugh and Tanner; Leofricson and "of Ashwick"; ibn Jabir and al-Qasri.

## The Elder Scrolls: Arena: names from particles, by culture
Names are assembled from stored particles by a rule per culture (a prefix, a vowel, a consonant, sometimes a suffix).
- https://en.uesp.net/wiki/Arena:Names

**Taken, in part:** place-names are built this way (58 fronts x 33 rears: Ashwick, Crowmere, Deadford). Given names are not: they are real names of the three wells, because invented syllables would lose the British, Old English and Arabic character the game is meant to have.

## Caves of Qud: text from a corpus
Qud generates some of its text with Markov chains over a body of existing text, and its names from tables built by script.
- https://wiki.cavesofqud.com/wiki/Markov_chain

**Not taken:** a Markov name is new every time but belongs to no language. See above.

## What history does (and Crusader Kings copies)
A medieval person is a given name, then at most one of: a father's name, a place, a trade; then a byname other people gave them. Parts are dropped when not needed.

**Taken:** this is the prisoner's grammar. Given name; then one part, or a name of kin, place or trade followed by a byname.

## Rules of this game's own
- A prisoner's name is never wider than the line it is shown on. The width is summed from each letter's real width in the game's text face, so the same seed gives the same name on every machine.
- A creature's name always ends in what it is. Nobody should have to guess what "Sorrowfang" might be.
- Arabic bynames agree with the person: al-Gharib of a man, al-Ghariba of a woman; al-Qasri, al-Qasriyya. A woman is "bint", a man "ibn". No real city is named.
- The soft words (silk, velvet, kiss) are kept for women.
- Naming takes no more throws of the dice than it used to, so nothing else in a seeded run has moved.
