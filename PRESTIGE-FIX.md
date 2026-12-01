# Prestige persistence correction — v1.1.3

The reset itself worked, but browser/cloud merging chose the highest character level before considering prestige. An older level-30 copy could therefore replace a new prestige's level-1 record, including all old stat allocations. Daily backups also favored the older high-level score.

## Correct behavior

At level 30, the existing prestige action increments that champion's prestige and resets their character level to 1, XP to 0, unspent points to 0 and allocated stat ranks to the starting build. Other champions keep their own progress. Existing prestige costs, maximum prestige and stat caps are unchanged.

Newly allocated stat ranks use the existing formula:

`rank bonus × (1 + 0.1 × prestige)`

Prestige 1 is ×1.1; prestige 2 is ×1.2; prestige 5 is ×1.5. For example, one Might rank normally adds 3.5% physical power; at prestige 1 it adds 3.85%. Innate champion stats are retained when allocations reset.

## Saves

A champion record moves as one unit: `pr`, `lv`, `xp`, `pts` and allocated ranks `r`. Merges compare prestige first, then level and XP within that prestige cycle. They never combine old allocations with a newer reset.

This rule applies to the browser's IndexedDB restore, legacy login saves and Railway `/prog` storage. Legacy WebSocket saves share the same protected progression records. Daily snapshots merge each champion using the same rule. A delayed pre-reset upload response cannot clear the flag indicating newer progress still needs saving. Public profile level/prestige values also reject stale lower-prestige packets.

Campaign and Multiplayer continue using their separate progress slots. No new database or collection is required. Any surviving saved record with a higher prestige wins over an older level-30 record; the patch does not invent lost prestige records from level alone.

## Deploy

1. Upload the included `index.html` (and the separate client HTML if you host it).
2. Deploy the included `nca_server` files to the existing Railway service, including `server.js` and package files.
3. Keep the existing Railway URL, environment variables and persistent volume. Reload the game after deployment. No account, champion, star or save reset is needed.

The server change is necessary even if v1.1.2 was already deployed: its old merge rule can undo a client-only prestige fix. Restarting the service ends any in-progress Towers matches, as before.

## Checks

`npm run test:prestige` exercises all 24 champions' resets and the real save functions, then starts an isolated local server to verify HTTP/WebSocket persistence, stale uploads, separate slots, daily snapshots and a complete restart/login. The existing multiplayer, story/flyer and Towers tests remain in `npm test`.
