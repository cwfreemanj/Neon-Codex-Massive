# Neon Codex Massive v1.1.7 — scene loading and large-map saves

## Diagnosed crash

The supplied Console screenshot shows `Cannot read properties of undefined (reading 'set')` in `recolor`, called by `makeObj` during `loadScene`. A saved **misc** color override was applied to a particle shader material, which has no `.color` property. Recolored portals and rifts reproduce the same error in v1.1.6. Loading stopped after the ground appeared and before the player initialized. The screenshot's Wix connection warnings are separate from this reproducible JavaScript exception.

The corrected recolorer skips materials without a color channel. Mesh and sprite recoloring still works; shader effects retain their native colors. Saved object colors and placements are retained. An unavailable or broken custom model no longer aborts the entire scene; its placement data stays in the save. Play/portal loading also releases the transition overlay on failure and attempts to return to the builder or originating scene.

## Save correction

Previously, failed localStorage writes still displayed **Saved**, and Play proceeded. Oversized account saves could omit the entire build without warning. These paths could leave only an older build available after reopening.

This release:

- Flushes active terrain edits before saving or changing scenes/mode.
- Uses lossless run-length encoding for repetitive terrain arrays at the storage boundary. Every height sample, paint sample and placement remains intact. Legacy saves still load; exported JSON remains ordinary full scene data.
- Adds an IndexedDB build copy and the preceding committed snapshot, separate for Campaign and Multiplayer. Startup restores a newer committed copy when localStorage is stale or unavailable.
- Reports Save success only after a browser store accepts the write. If both stores fail, Save remains unsaved and Play/scene switching stays in the builder with the edits in memory.
- Adds **↓ Backup** beside Save/Discard in the player's builder. Downloaded JSON is independent of browser storage quotas.
- Warns when the complete account payload exceeds the existing sync budget. The server preserves the prior account build/model library if an optional field is omitted. Transport and publication limits have not been removed.

Existing browser/profile storage names are retained. No account, champion, story or scene reset is required. Compression applies to newly written internal saves; deploy the updated clients together rather than mixing old and new client versions.

## Terrain editing

Sculpting used to rebuild all 125,000 top-surface triangles on a 250×250 map repeatedly during a brush stroke. Terrain now uses 32×32-cell render sections and rebuilds only sections touched by a brush. Terrain resolution, triangles, paint, collision sampling and custom dimensions are preserved. Large scenes still depend on the device's available memory; this release does not add a configured map-size ceiling.

## Install

1. Before refreshing an older frozen tab, follow `RECOVER-YOUR-MAP.md` and keep its exported JSON if available.
2. Replace the hosted `index.html`. If using Railway's `/play/` route, replace `nca_server/client/hub_showcase.html` too. The existing Railway WebSocket address is retained in both.
3. Deploy the included `nca_server/server.js` to enable preservation of omitted account build/model fields. Keep the existing environment variables and persistent data volume. No Wix payment code changes or secret changes are needed for this correction.
4. Keep the package's existing `music/` directory next to the root HTML. The development client uses its corresponding relative music path.
5. Open the updated game in the same browser/profile/origin to access its existing local builds. Enter the builder, save, download a Backup, then test Play and the dungeon portal. Browser storage is tied to its origin; opening the ZIP from a different host does not import the old host's saves automatically.

The Book III model workspace, payment files, combat kits and other assets are unchanged from v1.1.6.

## Verification

`npm ci` then `npm test` in `nca_server`.

The new tests execute the shipped game scripts with only browser/GPU/storage boundaries substituted. They cover the exact recolored-portal/rift exception, edited 250×250 maps with placed props, repeated Play/Build, portal entry, every terrain triangle/color across sections, selective brush rebuilds, lossless/legacy saves, simulated storage quota failures, committed backup restore, retained unsaved edits, profile isolation, reset and account-save omission preservation. Existing multiplayer, Towers, story roster, prestige, pickup/telegraph and checkout regression tests are included.

These are automated logic and local-server checks. The user's exact saved map was not supplied, and rendering on the user's hardware and live hosting remain to be confirmed after installation.
