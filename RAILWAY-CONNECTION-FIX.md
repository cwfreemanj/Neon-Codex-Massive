> These are historical v1.1.1 connection notes. For the current v1.1.2 Towers fix, deploy both client and server as described in `TOWERS-FIX.md`. The restored Railway address is preserved.

# v1.1.1 — what broke and what was fixed

**My v1.1.0 build erased your production server address.** The uploaded root `index.html` connected to:

```js
server: "wss://neon-codex-massive-production.up.railway.app"
```

The development copy at `nca_server/client/hub_showcase.html` had `server: ""`. I used that copy to rebuild the release HTML and copied the blank setting into the production game. With no saved override, the game could not connect to Railway, so multiplayer services reported no connection.

This ZIP restores the exact original address in both HTML files and changes the builder to preserve production deployment settings. It also adds regression checks against the **release HTML**, its runtime URL resolver and configuration preservation across rebuilds.

Replace the deployed game HTML with the corrected `index.html`. Keep your existing Railway service, environment variables, persistent data directory and accounts. Do not clear game storage to apply this fix.

The gameplay additions are retained. If you already deployed the updated server from v1.1.0, no further server change is needed for this address correction. If the server is still the original version, deploy the included updated server to support Towers and the new shop messages, using the same Railway address and persistent storage.
