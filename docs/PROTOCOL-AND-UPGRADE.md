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
