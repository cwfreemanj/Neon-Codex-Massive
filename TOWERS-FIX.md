> Historical v1.1.2 installation notes. For the current v1.1.3 story correction on an existing v1.1.2 deployment, deploy both HTML and server for the bundled prestige fix, as described in `PRESTIGE-FIX.md`.

# Neon Codex Massive v1.1.2 — Towers fix

## What was wrong

Minion animation used `by0: 0` instead of each model's original torso height. It moved the torso into the floor while the legs stayed in place. Champion animation used partial stance objects without the missing default pose fields. That produced non-finite transforms, making those models disappear.

The previous Towers champion simulator also applied generic damage independently of the real champion kit. This version replaces that runtime path with the existing game KITS and action runner, so the solo opponent creates actual attacks and their effects. Caster, timer, projectile and summon ownership is preserved while their callbacks execute.

## Install

1. Replace the hosted game HTML with the enclosed root `index.html`. Keep the existing `music` folder beside it. If you use the separate client file, update `nca_server/client/hub_showcase.html` too.
2. Deploy the enclosed `nca_server` folder to your **existing Railway service**, using your normal deployment process. Include `server.js`, `lib/`, the client files and the matching package files. Run `npm start` from that folder, as before.
3. Keep your existing Railway address, environment variables and persistent data volume. Both HTML copies retain `wss://neon-codex-massive-production.up.railway.app`. The build script preserves that address on rebuild.
4. Reload the game in each browser after deployment so everyone receives the matching HTML.

Both sides are needed: the old v1.1.1 server cannot process the new real-kit hit/defense messages. This update needs no Wix payment changes or save migration. Existing accounts, stars, champions, purchases and progress stay on the current data volume. A server restart ends in-progress matches.

## Quick checks in the game

- Enter Towers on either team. At match start, minion and jungle models should stand at their normal height.
- Approach the opposing solo champion. Their model, normal attacks and ability effects should be visible. A distant enemy base remains outside the normal visibility distance.
- Test a caster's projectile, a delayed spell and Moros's summons. Damage, resources and cooldowns use the existing champion definitions.
- Test block, roll, ward, defeat and team-spawn respawn. Leave Towers and confirm normal Hub/story play still works.

## Verification

Run `npm ci` then `npm test` in `nca_server`. Node 18+ and Python 3 are required for the complete test suite.

The regression suite executes the shipped game scripts with the real Three.js models and combat functions. It checks all 24 champion models, all 145 champion ability definitions, minion body heights, effect ownership, resources, defenses and network authority boundaries. DOM, audio, GPU rendering and the clock are test adapters. A live WebGL/browser playthrough and deployment to your Railway service were not performed here.

The readable adapter is `nca_server/client/extensions/champion-combat.js`. Rebuild both HTML files with `python3 scripts/build-client.py` after editing the extension sources. See `docs/VALIDATION.md` for detailed results.
