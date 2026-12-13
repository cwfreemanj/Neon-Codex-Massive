# Book III Model Workshop (Claude)
Open `index.html` through any static server (for example `python3 -m http.server`) to orbit, animate, recolour and pose every
Book III model, compare it with the in-game reference champions and walk through the Chapter I–VII previews.
`book3-models.js` is the shared model pack: the workshop runs it on `kit_core.js` (a port of the game's primitives) and the game runs
the same file inside `nca_server/client/extensions/book3.js`. Edit the parts in `src/`, then run `sh src/build-book3.sh`.

## Book V · The Aether (🐉 Book V in the header)
`book5-models.js` (models), `book5-data.js` (book, preface, chapters XXIX–XXXV, kits, level designs, story) and `book5.js` (the window).
Pages: Overview, Preface, Chapters, The Draco Warrior (both forms and the transformation), Primordial spirits, Dragons of the Aether,
Enemies, Bosses, Characters, Aether kit, Level designs (room-by-room maps), Story, Art & lore. Every model animates itself; tap an
ability to play its animation with its effect. On the Draco Warrior page, ✦ Transform plays the Flaritivan Ascension and swaps forms.
