# Validation report — v1.1.1 Railway hotfix, November 30, 2026

All automated suites passed using Node 24.22.3. The server still declares Node >=18, as in the supplied project.

| Suite | Result | Coverage |
| --- | ---: | --- |
| `test/connection-config.js` | 9 passed | Actual production/client configurations, fresh browser URL resolution, static/Wix hosting, existing overrides, preservation through regeneration, blank-address build refusal and rebuild stability |
| Existing `test/smoke.js` | 115 passed, 0 failed | Existing account authentication, recovery, room sharding, positions/chat, friends, parties, ready checks, co-op relay, guilds, stars, quests, premium delivery, hub publishing/Atlas and durable saves |
| `test/towers.js` | 14 passed | Exact warm-up boundary, either solo team, random AI opponent, more than 130 lobby entrants, start lock/reconnect, party authorization, spawn restriction, structure order, damage/cooldown rules, tower targeting, AI combat, fountain/respawn/recall, nexus victory, inhibitors, jungle respawns and a six-minute simulated match |
| `test/expansion.js` | 26 passed | Matchmaking service plus real HTTP/WebSocket server: public/private instance isolation, party acceptance and transport, team teleport, rejection of story-host control packets, signed Wix binding, catalog deliveries, malformed/duplicate credits, every champion SKU/bundle, exact requested price tiers and persistence/idempotency after restart |
| `test/client-adapters.js` | 8 passed | Real embedded Three.js/procedural factories with a DOM adapter: flyer geometry/animation, chapter migration, cash shop markup, NCM authorship, solo entry, team selection, minion/champion targeting proxies, original hit-path integration and mode cleanup |
| `test/codex.js` | 2 regression groups passed | Rarity/modifier elite counts, duplicate/summon exclusions, older short/null arrays, recoverable saved totals and all three actual browser/server progress-merge implementations |
| `test/wix-payments.js` | 7 passed | Shipped backend service with API-shaped mocks: backend prices, account binding, no grants from browser polling/Pending results, Successful-event delivery, duplicate events, amount mismatch, retry after outage and member ownership |

**181 named checks/regression groups passed.** The grouped Codex checks contain several assertions.

Additional checks:

- All **73 inline JavaScript blocks** compile.
- The supplied Wix modules parse as ES modules.
- Both game HTML copies contain identical game code; only the soundtrack path differs.
- Same-server `/play/`, `/play/?wixtest=1` and soundtrack HTTP delivery return the expected content successfully.
- No account database, production credentials or `node_modules` is included in the ZIP.

## What was not verified live

The client adapter suite executes integration logic and real procedural model factories **without WebGL rendering**. A browser render/play session could not be run in this environment, so visual layout, frame rate and full mouse/touch playthrough remain browser acceptance checks. The six-minute Towers run is a deterministic engine simulation, not a human playthrough.

Wix API documentation was checked against the installed source files. The Wix backend has not been installed or published to the user's site, and **no real card payment was made**. The mocked payment tests and signed local-server tests verify code paths, not a payment provider's live checkout.

## Acceptance checks after installation

1. Open the updated game on desktop and mobile, choose a champion, and confirm ordinary Hub/story play still works.
2. Open Cash Shop. Inspect star packages, $2.99 standard paid champions and the six $5.99 champions. Open the Rise of the Corinthians promotion and exercise Lucia, Luxio and bundle checkout independently.
3. Complete the published-site payment checks in `WIX-CASH-SHOP-SETUP.md`, including cancellation, duplicate delivery and an offline/reconnect case.
4. Fight the new flyers in early and late Book I chapters; confirm projectile/telegraph readability, chapter scaling and Codex entries.
5. Defeat rarity and modifier elites, check the overview/rarity breakdown, reload, and confirm counts survive cloud sync.
6. Start NCM Towers alone on each team; verify the team terminal, full minute warm-up, opposite-team AI, minions, jungle camps, recall and respawn.
7. Join the same public lobby with separate accounts before the deadline, then try a new account after it locks. Start a party instance and confirm all members must accept and outsiders remain separate.
8. Push a full lane, destroy its inhibitor and both nexus guards, then destroy the nexus. Confirm shield gates, victory/defeat, match cleanup and return to ordinary play.

## Reproduce the automated checks

From `nca_server`:

```sh
npm ci
npm test
```

The new build regression test requires Python 3 (`python3` on PATH, or set `NCM_PYTHON` to its executable). This hotfix restores the client connection setting; a live Railway login was not performed.

Use `npm run test:connection` for the new regression test, or `npm run test:legacy` or `npm run test:expansion` for the corresponding subsets. Tests create isolated temporary account data; they do not touch your live persistent data directory.
