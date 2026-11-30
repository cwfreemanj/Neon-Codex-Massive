# Neon Codex Massive — Cash Shop, Sky Enemies & NCM Towers

Updated November 30, 2026. Built on the supplied current game; original procedural assets, chapters, music, social systems and cloud saves are retained.

## Start here

1. Open a terminal in `nca_server`.
2. Run `npm ci`, then `npm start` (Node 18 or later).
3. Open `http://localhost:8080/play/` while keeping the complete extracted folder together.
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

At `/play/`, the game automatically chooses that server's WebSocket address. If you host `index.html` elsewhere, set `NCA_CONFIG.server` in the client config block or open the game with `?server=wss://YOUR-SERVER`. A URL override is remembered, so remove stale server overrides when changing deployments.

The optional `/play/` route expects the complete package layout. Existing separate frontend hosting still works; the client inside `nca_server/client` is supplied for compatibility. Keep the soundtrack alongside the root `index.html`.

New `economy.json` is an atomic checkpoint of accounts and purchase receipts. It is authoritative on startup and migrates automatically from the existing JSON files. Back up the **entire** data directory, including this file. Do not restore only `players.json` or delete `economy.json` independently. Ongoing Towers matches are in memory; a server restart ends those matches while preserving accounts and purchases.

## Validation

Run `npm test` from `nca_server`. See [`docs/VALIDATION.md`](docs/VALIDATION.md) for the exact checks and the remaining live Wix/browser verification steps.
