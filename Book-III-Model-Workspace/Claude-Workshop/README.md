# Book III Model Workshop (Claude)
Open `index.html` through any static server (for example `python3 -m http.server`) to orbit, animate, recolour and pose every
Book III model, compare it with the in-game reference champions and walk through the Chapter I–VII previews.
`book3-models.js` is the shared model pack: the workshop runs it on `kit_core.js` (a port of the game's primitives) and the game runs
the same file inside `nca_server/client/extensions/book3.js`. Edit the parts in `src/`, then run `sh src/build-book3.sh`.
