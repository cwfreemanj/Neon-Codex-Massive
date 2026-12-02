# Export the map from the still-open frozen tab

Do this **before refreshing or installing the update** if the original tab remains open. Work not written to storage may still exist in that tab's memory.

1. Open browser Developer Tools → Console.
2. Select the game iframe in the Console's execution-context dropdown (often initially labelled `top`). The script needs the frame running Neon Codex Massive.
3. Open `scripts/recover-open-tab.js` from this package, copy its contents into that Console, and run it. It downloads `neon-codex-recovered-scenes.json` containing the current scene database plus the active terrain data. The script reads a copy; it does not overwrite browser or account saves.
4. Keep that file before refreshing. After installing the correction, it can be imported through **Build → Look → Data → Import** in the author view (`?dev=1`). Import replaces the scene database, so export the destination's existing scenes first if they also contain work. Return to normal player view with `?dev=0` afterward.

If the script reports that the game iframe must be selected, change the Console context and retry. If an older local copy is all that remains, the patch can load it, but cannot reconstruct edits already overwritten or absent from every saved/live copy. Keep the recovered JSON even if it contains only some of the missing work.

For future work, use the new **↓ Backup** button in your normal player builder before major editing sessions or deployments. The new build IndexedDB store keeps the current and preceding committed snapshots for each profile; it cannot retroactively create backups from earlier releases.
