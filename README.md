# Neon Codex Massive — Cash Shop, Sky Enemies & NCM Towers

Version 1.1.2 · Towers model and champion combat fix · November 30, 2026.

## Install this fix

**Update both your hosted game HTML and the included `nca_server` files on your existing Railway service.** The server and client now exchange actual champion-kit hits and defense results. The v1.1.1 server does not understand these new combat operations.

Keep your current Railway URL, environment variables and persistent data volume. Both HTML clients retain:

`wss://neon-codex-massive-production.up.railway.app`

No account, purchase or save reset is required. Restarting the server ends any matches currently in progress. See [`TOWERS-FIX.md`](TOWERS-FIX.md) for exact installation and test steps.

- **Ground placement:** minions and jungle creatures retain the body height built into their models during walk animation.
- **Champion visibility:** every pose starts with all required fields, preventing invalid transforms that made champions disappear. Remote human champions also use complete poses.
- **Shared champion combat:** solo opponents use the existing KITS, action runner, targeting helpers, animations, projectiles, delayed spells, summons, cooldowns, mana and defense functions. Generic invisible champion damage and slot-based skill multipliers are disabled in live Towers matches.
- **Effect ownership:** delayed effects, engineer entities, summons, poison and burns keep their caster and target the opposing team. Real damage, healing and defenses synchronize with match HP.

The earlier cash shop, flyers, elite counter repairs, party matchmaking and connection fix remain included. The build script continues to preserve the configured production server.

## Start here

1. Open a terminal in `nca_server`.
2. Run `npm ci`, then `npm start` (Node 18 or later).
3. Open `http://localhost:8080/play/?server=ws://localhost:8080` while keeping the complete extracted folder together.
4. Choose **Campaign** for a local game or **Multiplayer** for online accounts and matchmaking.
5. Visit the **Hub Atlas → Templates → NCM Towers**. Author: **NCM**.

For an existing hosted game, replace **both the client and server**. Keep your existing `DATA_DIR`/Railway volume. This ZIP intentionally contains no player/account save files.

**Real-money checkout requires the included Wix installation.** Read [`docs/WIX-CASH-SHOP-SETUP.md`](docs/WIX-CASH-SHOP-SETUP.md). The supplied game contains the shop and working integration code; downloading this ZIP does not install code into your live Wix site or activate a payment provider.

## Included changes

- **Cash shop:** five star packages; direct cash unlocks for all 18 paid champions; original Lucia, Luxio and Corinthian Bundle promotional buttons use the same checkout. Every paid champion can also be unlocked using stars.
- **Pricing:** standard paid champions **$2.99**. **The Prime Corinth, Luxio, Lucia, Convex Dialatus, Rhoka and Alita: $5.99** each. Original Corinthian bundle stays **$10.99**, including both alternate designs. Starter champions remain free.
- **Flying enemies:** **Rift Manta** (telegraphed dive), **Storm Skimmer** (projectile fan) and **Dusk Vespid** (delayed spell circles). Added to the Codex, builder creature catalog, chapter pools and existing first-seven-chapter spawners. Chapter and difficulty multipliers apply normally. Spawner IDs, tags, counts, quest requirements and saved kills are preserved.
- **Elite stats:** counts both rarity elites and older Swift/Ironclad/Volatile/Frenzied modifiers, with no double count for a creature having both. Repairs incomplete arrays and reconciles recoverable saved counts. All three browser/server save merge paths now merge rarity counters by their highest values instead of discarding newer equal-length arrays.
- **NCM Towers:** a playable official Atlas template with three lanes, nine lane towers per team, inhibitors, two nexus guards per team, a nexus, minion waves, jungle camps, team selection, respawns, recall, match levels/gold, a tactical map, and victory/defeat results. It uses existing champion and monster assets.

## Shop catalog

| Package | Stars | USD |
| --- | ---: | ---: |
| `stars_100` | 100 | $0.99 |
| `stars_550` | 550 | $4.99 |
| `stars_1200` | 1,200 | $9.99 |
| `stars_2600` | 2,600 | $19.99 |
| `stars_7000` | 7,000 | $49.99 |

There are no subscriptions. Prices are configured in `nca_server/lib/catalog.json`; run `python3 scripts/build-client.py` after a catalog change to regenerate both HTML files and the Wix catalog. Deploy the updated Wix catalog too.

## Files

| Location | Purpose |
| --- | --- |
| `index.html` | Standalone game, with inline expansion code and existing embedded art |
| `music/` | Existing seven-track soundtrack |
| `nca_server/server.js` | Updated WebSocket/HTTP multiplayer server and signed Wix endpoints |
| `nca_server/client/hub_showcase.html` | Matching client copy, retaining the original relative music path |
| `nca_server/lib/towers-engine.js` | Shared authoritative Towers simulation; offline Campaign uses the same code |
| `nca_server/lib/towers-service.js` | Rooms, matchmaking, team operations and server snapshots |
| `nca_server/lib/catalog.json` | Canonical purchasable SKUs and prices |
| `nca_server/client/extensions/` | Readable expansion source used to build the inline client |
| `wix/backend/` | Installable Velo Web Module, payment service, catalog and event handler |
| `wix/page-code/` | Page code for the Wix game HTML component |
| `docs/` | Wix installation, Towers rules, protocol, upgrade notes and validation report |
| `scripts/build-client.py` | Rebuild expansion scripts into both clients; no Python packages needed |
| `nca_server/test/` | Original regression suite and new engine, integration, Codex and payment checks |

## Hosting and configuration

Run the server with the same environment variables as before:

- `PORT` (default `8080`).
- `DATA_DIR` pointing at persistent storage; existing Railway volume detection remains supported.
- `WIX_SHARED_SECRET`, identical to Wix secret `NCA_SECRET`.
- `ALLOWED_ORIGINS` for the origin that hosts the game iframe. Include that origin when restricting WebSocket connections.
- `DEV_GRANT=1` **only on a separate test server**, with `?wixtest=1` on the game URL.

Both game files default to the original production Railway endpoint above. For local server testing, use the explicit `?server=ws://localhost:8080` URL in the start instructions. For a deliberate deployment change, edit `NCA_CONFIG.server` in the root `index.html` and run the build script; it preserves that configuration. Explicit URL overrides and existing saved server preferences retain their original behavior.

The optional `/play/` route expects the complete package layout. Existing separate frontend hosting still works; the client inside `nca_server/client` is supplied for compatibility. Keep the soundtrack alongside the root `index.html`.

New `economy.json` is an atomic checkpoint of accounts and purchase receipts. It is authoritative on startup and migrates automatically from the existing JSON files. Back up the **entire** data directory, including this file. Do not restore only `players.json` or delete `economy.json` independently. Ongoing Towers matches are in memory; a server restart ends those matches while preserving accounts and purchases.

## Validation

Run `npm test` from `nca_server` (Node plus Python 3 for the build-configuration regression checks). See [`docs/VALIDATION.md`](docs/VALIDATION.md) for the exact checks and the remaining live Wix/browser verification steps.
