# Connect the NCM cash shop to your existing Wix site

Use the existing Get First Page Wix site and the existing game page. This is the same architectural flow already present in the game: **Wix member → backend-created Wix Pay payment → signed server credit → in-game delivery**. This package replaces the incomplete old README snippets with actual files. It uses `.web.js` Web Modules, not `.jsw`.

No Wix Stores catalog products are required for this custom Wix Pay flow. Product definitions live in the backend catalog included here.

## 1. Deploy the updated game server and client

Upload the updated `nca_server` code and deploy it with its `lib` folder. Run `npm ci` and `npm start` there. Keep your existing persistent `DATA_DIR`/Railway volume. Deploy the new `index.html` and existing `music/` to your normal frontend host too, or serve the complete package using the optional server `/play/` route.

Set these server environment variables:

| Variable | Value |
| --- | --- |
| `WIX_SHARED_SECRET` | A strong random secret, matching `NCA_SECRET` in Wix |
| `DATA_DIR` | Your persistent data directory, if not using automatic Railway volume detection |
| `ALLOWED_ORIGINS` | The exact HTTPS origin that hosts the game iframe, plus any other game host you deliberately use |
| `DEV_GRANT` | Leave unset for the live server |

You can generate a shared secret locally with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Put the resulting value only in the server environment and Wix Secrets Manager.

## 2. Create the private Wix CMS order collection

Create a collection whose **collection ID** is exactly `NcmOrders`. Set read, create, update and delete permissions to **Admin only**. The backend uses `suppressAuth` after checking the Wix member or a trusted payment event. Do not expose the collection through a page dataset.

| Field key | Field type | Purpose |
| --- | --- | --- |
| `memberId` | Text | Authenticated Wix member ID |
| `playerId` | Text | Existing linked NCM account |
| `sku` | Text | Server-defined product key |
| `amount` | Number | USD amount fixed when checkout was created |
| `currency` | Text | `USD` |
| `stars` | Number | Star package size, or zero for champions |
| `status` | Text | Created, Successful or Delivered |
| `paid` | Boolean | Set only by a Successful Wix backend payment event |
| `delivered` | Boolean | Signed game-server fulfillment acknowledged |
| `attempts` | Number | Failed delivery attempts |
| `lastError` | Text | Latest delivery error, if any |
| `transactionId` | Text | Wix transaction reference |
| `paidAt` | Date and Time | Confirmation time |
| `deliveredAt` | Date and Time | Delivery time |

Wix supplies `_id` and `_createdDate`; `_id` is set to the Wix payment ID by the service. Keep this collection private in the live site as well as during setup.

## 3. Add the two Wix secrets

In the existing site's Secrets Manager:

| Name | Value |
| --- | --- |
| `NCA_SECRET` | Exactly the server's `WIX_SHARED_SECRET` |
| `NCA_SERVER_HTTP` | Your HTTPS game-server origin, without a trailing slash, such as `https://YOUR-SERVER` |

`NCA_SERVER_HTTP` is the HTTP/HTTPS address, not a `wss://` WebSocket URL. These values are retrieved by the backend using `wix-secrets-backend.v2`; they are never sent to the game or page.

## 4. Install the supplied backend files

Copy into the Wix **Backend** area:

- `wix/backend/ncm-catalog.js` → `backend/ncm-catalog.js`
- `wix/backend/ncm-service.js` → `backend/ncm-service.js`
- `wix/backend/ncm.web.js` → `backend/ncm.web.js`
- Merge `wix/backend/events.js` into the site's existing `backend/events.js`.

If `wixPay_onPaymentUpdate` already exists for another game, retain its existing work and add a call to `paymentUpdate(event)` from `backend/ncm-service`. There must be one exported handler, not two handlers with the same name. The NCM function ignores payment IDs that are not in `NcmOrders`.

The catalog fixes both the amount and the SKU on the backend. The iframe passes only the SKU, request ID and its existing game account token for linking. It cannot set a price or mark an order paid.

## 5. Install the game page code

Use the existing game page. Its HTML component must have the ID **`#game`**, or replace that ID in the supplied page code with your actual component ID.

Copy `wix/page-code/neon-codex-massive.js` into that page's code, merging it with unrelated existing page logic. Remove the old NCM `buy` message handler that called `creditStars` from a browser result. Keep only the new NCM checkout handler so one click creates one checkout.

The supplied code:

1. Receives a shop request from that specific HTML component.
2. Prompts for Wix member login when needed.
3. Binds the currently signed-in game account to that Wix member through a signed backend request.
4. Creates the payment using the server-owned SKU catalog.
5. Opens `wixPayFrontend.startPayment`.
6. Displays status and polls an order belonging to that member. It never marks it paid or grants an item from the browser result.

If that Wix member already belongs to a different NCM account, linking is refused. Sign into the original linked game account. Accounts, balances and entitlements are not silently merged or overwritten.

## 6. Point the HTML component at the updated game

The client config block appears near the beginning of each HTML file:

```js
window.NCA_CONFIG = {
  music: 'music/',
  server: 'wss://neon-codex-massive-production.up.railway.app',
  shopUrl: '',
  wixOrigins: ['https://www.getfirstpage.com', 'https://getfirstpage.com'],
  packs: null
};
```

Preserve the appropriate music path for the client file you deploy. Use the exact live Wix origins; add an additional origin only if you actually host the site there. The bridge checks exact origins and the parent window. Do not use wildcard or suffix matching.

For separate frontend hosting, `server` is your WebSocket origin. Both clients already contain your original Railway endpoint. For local testing of a separately running Node server, use `?server=ws://localhost:8080` explicitly.

`shopUrl` is optional. If the standalone game is used outside Wix, set it to the existing Wix page containing this embedded game. It opens that page with `?sku=...`; after the game account is signed in and linked there, the requested item is shown in the cash shop for the player to confirm. No account token is put into a URL. Without `shopUrl`, purchases outside the Wix embed explain how to reach checkout instead of pretending a payment succeeded.

## 7. Publish and verify the checkout

The site must be configured to accept payments in **USD** and published. Wix Pay and backend payment events require the published site; preview alone does not verify fulfillment.

Use a test setup/payment method supported by your Wix configuration before enabling the live shop. Confirm:

- A signed-in NCM account is linked to the intended Wix member.
- Cancelling checkout grants nothing.
- A confirmed 100-star order adds exactly 100 stars.
- Repeated delivery of the same payment ID adds nothing extra.
- Lucia alone unlocks only Lucia; Luxio alone unlocks only Luxio.
- The $10.99 bundle unlocks both champions and both designs.
- A standard $2.99 champion unlocks the corresponding champion.
- The six designated premium champions show $5.99.
- Delivery still works after closing/reopening the game and after a game-server restart.

For free **local integration testing only**, use a separate server with `DEV_GRANT=1` and open the game with `?wixtest=1`. This exercises the game buttons and grants but does not test a Wix card payment.

## Delivery retries

The Wix backend saves an order as paid before attempting delivery. If the game server is unavailable, the paid order stays pending in `NcmOrders`, with its error and attempt count. The server treats its payment ID idempotently.

The new admin-only Web Module method `retryPurchases()` retries paid, undelivered orders. It can be called from an admin page you control. `getOrderStatus(paymentId)` may also retry an already-paid order belonging to the current member; it cannot mark a new order paid. The private backend function `retryPaidOrders()` can be connected to an existing backend job if you already use scheduled jobs. No new external schedule is created by this ZIP.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No checkout opens | Published Wix page uses the new page code; component ID matches; game is signed into Multiplayer; parent origin matches `wixOrigins` |
| “Sign in to Multiplayer” | The game needs its account token before money can be mapped to that account |
| Link conflict | Wix member was already linked to another game account; sign into that original account |
| Payment successful but no stars/unlock | Inspect `NcmOrders`: `paid`, `delivered`, `lastError`; check `events.js`, secret equality and server URL |
| Pending after a server outage | Run the admin retry method, then reconnect the game |
| Signature error | `NCA_SECRET` and `WIX_SHARED_SECRET` must be identical |
| Unknown SKU / star amount mismatch | Deploy the same catalog version in the game server, HTML clients and Wix backend |
| No payment events in preview | Verify the published site; preview does not run the required backend payment event |
| Account vanishes on redeploy | Restore persistent `DATA_DIR`/Railway volume and the entire backup; preserve `economy.json` |

## API references verified for this implementation

- [Backend-created payment and PaymentInfo](https://dev.wix.com/docs/velo/apis/wix-pay-backend/create-payment)
- [Frontend checkout result is for display](https://dev.wix.com/docs/velo/apis/wix-pay-frontend/start-payment)
- [Trusted backend payment update event](https://dev.wix.com/docs/velo/apis/wix-pay-backend/events/on-payment-update)
- [Web Modules and permissions](https://dev.wix.com/docs/velo/apis/wix-web-module/introduction)
- [Current member](https://dev.wix.com/docs/velo/apis/wix-members-backend/current-member/introduction)
- [Secret values in backend code](https://dev.wix.com/docs/velo/apis/wix-secrets-backend-v2/secrets/get-secret-value)
- [HTML component messages](https://dev.wix.com/docs/velo/velo-only-apis/$w/html-component/on-message)

The page uses the existing member login prompt; login state is checked by a small backend method. It does not use the deprecated frontend `authentication.loggedIn()` method.
