# Neon Codex Massive v1.1.3 — Story enemy and flyer correction

The earlier flyer patch changed the creature type on existing chapter spawners. It also appended the new kinds to pools used for detour generation. Both behaviors have been removed.

## Restored original enemies

The original supplied game was used to recover the actual spawner rosters and pools for Chapters I–VII. That reference includes the original flying creatures already in the story, such as Rift Wraiths and Gargoyles. Their encounters remain.

Previously migrated stock chapter spawners are matched by location, room and quest tag, then restored to their original creature types. Their IDs, counts, quest tags, saved kill keys and decorations are retained. There is no chapter-progress reset. Original bosses are unchanged. Custom player-authored scenes and Book II are not migrated by this correction.

## Small, separate additions

Every new flyer placement is a separate spawner containing one creature. The original groups stay present in full. Each placement uses an existing combat room's quest tag, so normal room-clear logic includes it. A room gets at most one new flyer placement.

| Chapter | Original enemies | New flyers | Medium total |
| --- | ---: | ---: | ---: |
| I — The Aurealium Order | 15 | 1 | 16 |
| II — The Whispering Wilds | 35 | 2 | 37 |
| III — The Ember Foundry | 54 | 2 | 56 |
| IV — The Glass Spire | 39 | 2 | 41 |
| V — The Drowned Archive | 43 | 3 | 46 |
| VI — The Bonecrown Keep | 50 | 3 | 53 |
| VII — The Neon Codex | 78 | 3 | 81 |

These are placed spawner counts, excluding bosses and creatures summoned during combat. The game's existing difficulty rules still apply. Chapter scaling raises flyer stats normally; later chapters do not gain an escalating number of new flyer packs. Repeated loading or migration does not duplicate their placements.

## Revised designs

- **Rift Manta:** layered indigo chitin, a split bone jaw, ribbed wings, a segmented tail and cyan Codex seams.
- **Storm Skimmer:** a corrupted Order beacon familiar with jade crystal pinions, an iron chest cage, a storm eye and broken crown.
- **Dusk Vespid:** a blighted hornet with copper-edged carapace, bone mandibles, hooked legs, four dusky wings and amber venom vents.

The models use the game's procedural mesh/material vocabulary, with animated wings and brighter eyes during attack wind-up. Their established dive, projectile fan and delayed sigil attacks remain. See `docs/Flyer-Models.png` for a shaded geometry preview.

## Install

1. Upload the enclosed root `index.html` in place of the hosted game HTML. Keep the existing soundtrack folder. If you use the separate client, update `nca_server/client/hub_showcase.html` too.
2. Reload the game to run the corrected chapter migration.
3. Deploy the included `nca_server` update to the existing Railway service too: the bundled prestige persistence fix changes save merging on the server. Keep the same Railway address, environment variables and persistent volume. No Wix code change or account reset is required.

The v1.1.2 Towers rendering/combat fixes are included. Existing saves and purchases remain on the same data volume.

## Verification

`npm test` runs the existing suites plus `test/story-flyers.js`. The story suite compares every original spawner and boss against the pre-expansion reference, simulates the bad earlier migration, verifies restoration without changing saved IDs/decorations, checks the exact sparse counts, tests repeat loading and inspects real animated model geometry and chapter scaling.

The automated suite does not render a live WebGL browser playthrough. After uploading, open an early and a late chapter to inspect the encounter mix and the updated materials under the game's lighting.
