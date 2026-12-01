# v1.1.5 — Cash-shop UI correction

The shop already uses the standard Wix Pay popup: the backend creates a payment, and the Wix page calls `wixPayFrontend.startPayment(paymentId)`. This release keeps that flow. The game does not collect card information or replace Wix's payment window. A trusted Wix backend payment event confirms fulfillment to the existing Railway server.

## Install over the supplied v1.1.4

1. Replace your deployed game `index.html`. If Railway serves the game at `/play/`, replace `nca_server/client/hub_showcase.html` as well. Keep the current music/assets and Railway address.
2. In Wix, replace `backend/ncm-service.js` if you have not already installed the separate Secrets v2 correction. It is included here.
3. Ensure the existing game page uses `wix/page-code/neon-codex-massive.js` and its HTML component is `#game` (or adapt that selector to your existing component ID). The included Wix page code is unchanged: it already calls the native payment popup. Publish the Wix site and reload the game so the new HTML is loaded.

If replacing the complete Wix integration, retain any unrelated page code and merge the payment handler into the existing `backend/events.js`; do not overwrite handlers used by your other games. No Railway server logic or data migration changes are needed for this release. Preserve your existing accounts, volume, secrets and payment settings.

## Confirmed fixes

- The screenshot's `palHex`/`toString` crash is reproducible when a champion card's `data-hero` attribute reaches the appearance editor's click handler while its Look tab is selected. The handler incorrectly treats a champion ID as a palette role. Appearance swatches now use `data-hero-color`, and the handler checks that the requested role exists. Champion-card clicks no longer enter the color picker; real color controls still work.
- Mouse capture could return a rejected Promise when there was no valid browser user gesture. A synchronous `try/catch` did not handle that rejection. Both capture entry points now attach a rejection handler, with no automatic retry. Shop checkout explicitly releases capture before requesting the Wix popup.
- This package includes the earlier Secrets v2 fix: read the string `response.value` before URL handling or HMAC signing. The payment tests now use the actual response shape instead of the earlier incorrect string mock.

## Other messages in the screenshot

| Message | Source and interpretation |
| --- | --- |
| ResponsiveVoice already running | The parent Wix page is loading the voice integration more than once. Review that site's custom scripts/embeds; they are not in these game files. |
| Weglot is not defined | A parent-page translation script references a missing global. The source is outside this game package. |
| Firebase already defined | A parent-page integration reports duplicate Firebase initialization. |
| Sentry HTTP 429 | Wix telemetry request throttling. |
| Railway `/prog` HTTP 429 | The account progress endpoint throttles closely spaced save uploads; it is not a `/wix/link` or `/wix/credit` payment response. Save behavior and limits are unchanged in this UI patch. |
| AudioContext requires a gesture | Browser audio activation policy. |
| `flatShading` material warning / unrecognized `vr` | Rendering or embed compatibility warnings. |

The screenshot does not contain a failed `createOrder` or `startPayment` response. If checkout fails after these changes, the game displays the error returned by the Wix page; the next useful evidence is that exact message or a failing payment/backend request. These files do not modify unrelated live-site scripts.

## Checks

`node test/checkout-ui.js` executes the real game UI and real Wix page code with the Wix API boundary mocked. It checks champion-card/color-picker isolation, valid swatches, rejected pointer capture, one SKU request per purchase, mouse release, the `startPayment` call using the backend payment ID, cancellation and pre-checkout failure reporting. `NCM_CLIENT_HTML=../index.html node test/checkout-ui.js` checks the shipped production HTML too. The palette regression fails on the original v1.1.4 HTML.

`npm test` includes the existing game/server checks and the corrected eleven payment/secret-response mock groups. `node test/pickups-telegraphs.js` retains coverage for both books' pickup and attack-warning fixes.

Validation passed: 236 existing game/server/payment checks and groups, 32 pickup/telegraph groups including both books, and 8 checkout UI/bridge groups. The checkout UI groups also passed against the production HTML.

Live Wix checkout and WebGL browser gameplay were not exercised here. No payment was created on your live site and this package was not deployed automatically.

References: [Wix Pay frontend](https://dev.wix.com/docs/velo/apis/wix-pay-frontend/start-payment), [backend payment creation](https://dev.wix.com/docs/velo/apis/wix-pay-backend/create-payment), [Secrets v2](https://dev.wix.com/docs/velo/apis/wix-secrets-backend-v2/secrets/get-secret-value).
