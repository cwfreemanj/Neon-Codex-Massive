# Validation — v1.1.3 story flyer correction

The automated checks run on Node 24.22.3. The server's declared minimum remains Node 18.

| Suite | Checks / groups | Coverage |
| --- | ---: | --- |
| `connection-config.js` | 9 | Original Railway endpoint in both HTML copies; fresh/static/Wix connection resolution; overrides; protected rebuild configuration and blank-address refusal |
| `smoke.js` | 115 | Existing authentication, account recovery, room sharding, positions, chat, parties, ready checks, co-op relay, guilds, stars, quests, saves, Atlas, Wix delivery and restart persistence |
| `towers.js` | 14 | Deterministic historical engine rules: exact countdown, lobby admission, teams, objective order, minions, jungle, recall, respawn, victory and a six-minute simulation |
| `towers-combat.js` | 12 | Live kit-mode service; real stat registration; hit/defender ownership; single-use receipts; roll rejection; effect metadata; healing/costs; shields/fountain; minion control; native tower-defense handoff; bot ownership; network pose/elevation |
| `expansion.js` | 26 | Real HTTP/WebSocket integration: public/private lobbies, party acceptance, team warp, co-op isolation, signed Wix grants, every champion product/bundle, price tiers, malformed/duplicate credits and persistence |
| `client-adapters.js` | 2 | Flyer geometry and cash-shop markup |
| `story-flyers.js` | 9 | Exact comparison with the pre-expansion enemy/boss rosters; sparse additional counts; room placement; legacy repair; saved IDs/decorations; repeat migration/regeneration; original flyers, Book II and custom scenes; model animation; native spawn scaling |
| `towers-client.js` | 19 | Actual shipped browser scripts and Three.js geometry: all 24 champion rigs, remote human poses, minion body heights, all 145 ability callbacks, visible projectiles, delayed spells, summons, poison/Hellbrand ownership, mana, cooldowns, armor, block/roll/ward, healing, stun, real combos, bot defeat/respawn and exit to ordinary ability use |
| `codex.js` | 2 | Rarity/modifier elite counts, duplicate exclusions, incomplete arrays and the three real save-merge paths |
| `prestige.js` | 17 | All three real merge paths; all 24 champion resets; stat bonuses; browser reload; IndexedDB/account login sync; stale response/exit dirty flag; real HTTP/WebSocket uploads; independent campaign/multiplayer slots; stale device packets; server restart; profile persistence; daily backups |
| `wix-payments.js` | 7 | Backend payment code with Wix API-shaped mocks: backend prices, binding, successful-event fulfillment, duplicate suppression, amount checks, retries and member ownership |

**232 named checks/regression groups.** Grouped tests contain multiple assertions. The old Towers adapter tests used empty champion model stand-ins; the new Towers regression suite loads the actual champion models and combat functions instead.

## Rendering and combat test boundaries

`test/fixtures/real-client.js` loads the shipped game scripts, including champion extensions, shared KITS, model builders, pose functions, action runner, effects, collision functions and the Towers adapters. Browser DOM, GPU renderer, image loading, audio, scheduled timers and the clock are replaced at the environment boundary. Model world matrices and geometry are checked for finite values while the real animation functions run. The tests inspect meshes and effects without rendering pixels.

A live WebGL/browser playthrough, frame-rate assessment, mobile playthrough and deployment to the production Railway service were not performed. Automated geometry and gameplay checks are not a visual browser acceptance test. No live Wix checkout or real card payment was performed; the existing Wix installation guide remains applicable.

## Reproduce

From `nca_server`:

```sh
npm ci
npm test
```

The configuration tests also require Python 3 on PATH, or `NCM_PYTHON` pointing to its executable. `npm run test:towers` runs the Towers subsets. Tests use temporary account data and do not access the production persistent volume.

## Browser acceptance after deploying the corrected HTML and server

1. Reload the updated HTML. Confirm Multiplayer still connects to the original Railway endpoint and normal Hub/story play works.
2. Enter Towers on either team, wait through the full warm-up and approach minions, jungle creatures and the solo champion. Check full-height models, nameplates and real attack effects.
3. Exercise a melee combo, caster projectile, delayed area spell, summon, roll, block and ward. Confirm health, mana, cooldowns, defeat and team-spawn respawn.
4. Leave Towers and use the same champion in normal/story mode.
5. Check party-ready admission, separate private matches, public warm-up joining, start lock and nexus victory with two browsers/accounts.

The model image `Flyer-Models.png` is a shaded render of the actual procedural geometry, not an in-game browser screenshot. Original enemy reference data is in `nca_server/lib/story-enemies.json`, with the original upload SHA-256 recorded for provenance.

Prestige acceptance: prestige a level-30 champion, reload, reconnect and sign in on another browser. Confirm that champion stays level 1 with reset allocations and the new prestige badge; other champions keep their own progress. Gain a level, spend a stat point and confirm the prestige multiplier.
