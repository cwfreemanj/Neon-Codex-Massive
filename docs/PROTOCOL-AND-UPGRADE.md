# v1.1.3 — Additive story flyer correction

This release changes story placement/models and fixes prestige-aware save merging in both browser and server code. It adds no new network operations, but **both the updated HTML and server must be deployed** for prestige persistence. Keep the current Railway endpoint and persistent volume. The existing per-champion `pr`, `lv`, `xp`, `pts` and `r` fields are retained; no account migration or reset is needed.

The browser's IndexedDB merge, legacy login merge, server `/prog` merge, WebSocket save path and daily backups now honor the higher prestige before comparing levels and XP. Older stat/appearance packets cannot lower the stored public prestige. A delayed upload response leaves newer local progress marked dirty for subsequent/exit saving.

The new `story-enemies.json` records the original supplied game's chapter rosters. The build embeds this data in the HTML so affected saved chapter spawners can be repaired locally without an extra network request. See `STORY-FLYER-FIX.md`.

The following sections describe the earlier releases.

# v1.1.2 — Towers rendering and shared champion combat

Deploy the included HTML and `nca_server` together to your current hosting/Railway setup. Preserve the production address and existing persistent volume. This version adds Towers combat operations; it makes no migration to accounts, tokens, friends, parties, guilds, saves, purchases or the Railway URL.

| Towers operation | Purpose |
| --- | --- |
| `kit` | Register the player's actual stats, or story AI stats for a bot owned by the match host |
| `hit` | Report an actual KITS hit with damage/effect data; friendly fire, shields, fountain protection and ownership still apply |
| `towers_impact` | Deliver an incoming champion hit to the defending client, or to the host for a bot |
| `defend` / `towers_defended` | Commit the result of native defenses using a target-specific, single-use receipt |
| `heal` / `cost` | Synchronize actual healing or a kit's health cost for the owning champion |
| `bot_motion` | Publish the host-simulated bot's position, height, facing and real action clip |

Kit mode disables the old generic `attack` and `support` slot operations. The pure engine retains its legacy simulation option for deterministic historical tests; both Campaign Towers and the live matchmaking service explicitly select kit mode. Server-controlled lane minions, structures, jungle behavior, countdown and room rules remain in the shared engine.

Champion effects run through the same callbacks as the rest of the game. Multiplayer uses owned-client simulation, as existing co-op does; native hitboxes/cooldowns are evaluated in that runtime rather than replayed by Node. The server validates room/source/defender ownership, friendly teams, protected objectives, finite values and receipt reuse, and owns the resulting match state. It does not claim to prevent a deliberately modified client from inventing its own kit events.

The following notes describe the earlier releases.

# Expansion protocol and upgrade notes

## v1.1.1 connection hotfix

The v1.1.0 production HTML inherited a blank server address from the development client. Both HTML clients now restore the Railway endpoint from the original upload. `scripts/build-client.py` treats the root `index.html` configuration as authoritative, preserves its server/shop/origin settings during rebuilds, and refuses to emit a release with a blank production server. No WebSocket protocol, server logic or persistence code changes in v1.1.1.

## Upgrade

Back up the complete persistent data directory, then replace the HTML client and multiplayer server together. Preserve the existing `PORT`, `DATA_DIR`, origins and secret. Install the updated Wix files separately. Do not copy any test data into your live `DATA_DIR`.

The game still understands existing accounts, story ready checks, published hubs, guilds, friends, coupons, progress and entitlement messages. The new checkpoint `economy.json` is written atomically with accounts and payment receipts in the same snapshot; the ordinary account/misc files remain present for compatibility. Future starts prefer the checkpoint when it exists. Restore the whole data directory as a unit.

The root client and `nca_server/client/hub_showcase.html` have identical game code, differing only in soundtrack path. Readable expansion files are in `client/extensions`. Run `python3 scripts/build-client.py` after editing them or the shared engine/catalog. The existing game remains inline so HTML embeds need no new JavaScript CDN or module host.

## Commerce

`POST /wix/link`: body `{memberId, token, ts}`. Requires `x-signature = HMAC_SHA256(secret, exactRawBody)` and timestamp within five minutes. The server verifies the existing game token and refuses conflicting member/account bindings.

`POST /wix/credit`: body `{memberId, orderId, sku, stars?}`. Same HMAC header. Recognized champion/bundle SKUs grant their canonical entitlements. Recognized star SKUs grant their canonical star amount; a conflicting amount is rejected. Legacy signed custom star packages with a positive integer amount remain supported. Missing, fractional, zero and negative star amounts are rejected. Payment IDs are idempotent and persisted before acknowledgment. Unlinked historical deliveries remain pending for later account linking.

The browser has no payment-fulfillment endpoint or shared secret. The Wix backend alone marks an order paid from its Successful payment event and posts the signed delivery.

WebSocket `{t:'champbuy',hero}` purchases a champion using its configured star cost on the server. The response is `{t:'champbought',hero,ok,error?}` plus the existing stars and entitlement messages. Offline Campaign retains ordinary local star unlocks.

## Towers messages

| Client message | Server behavior |
| --- | --- |
| `{t:'towers',op:'join'}` | Solo public matchmaking; a party initiates normal Ready Up |
| `{t:'ready',op:'start',dest:{type:'towers',scene:'ncm-towers',name:'NCM Towers'}}` | Leader-only ready check; all must accept |
| `{t:'join',scene:'ncm-towers',inst}` | Enter authorized room or reconnect as an existing member |
| `{t:'towers',op:'team',team:'red'\|'blue'}` | Warm-up team selection and authoritative teleport |
| `{t:'towers',op:'hero',hero}` | Champion selection before match start |
| `{t:'pos',x,z,...}` | Speed/range-clamped match position and existing animation state |
| `{t:'towers',op:'attack',target,slot}` | Server validates opponent, range, cooldown, life and structure shield; `slot=-1` basic, `0..4` skill |
| `{t:'towers',op:'support',slot}` | Mode-specific support effect for healing champions with a server cooldown |
| `{t:'towers',op:'recall_begin'}` | Five-second recall; server cancels movement/damage interruptions |
| `{t:'towers',op:'state'}` | Fresh match snapshot |

Server messages:

- `towers_enter {inst,scene}`: initialize the local map presentation.
- `towers_warp {x,z,team}`: apply team teleport or position correction.
- `towers_state {state}`: match phase, server time/deadline, roster/teams, HP, structures/shields, units, waves, scores and recent sequenced effects.

Match IDs are `tw:s:...` for public solo lobbies and `tw:p:...` for party instances. Rooms have no lobby player-cap setting. Story `co` host/guest enemy packets are rejected inside Towers rooms; this mode runs independently on the server rather than transferring ownership to a player host.

The server simulation and offline simulation share `lib/towers-engine.js`. Target acquisition uses a spatial grid. Structures and minions do not depend on what a player's camera can currently see.
