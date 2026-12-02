# v1.1.7 validation

`npm test` completed with exit code 0 on Node 24.22.3.

- 9 production connection/build regression checks passed.
- 115 passed, 0 failed
- 14 Towers engine tests passed.
- 12 real-kit combat/authority regression groups passed.
- 26 expansion integration/service checks passed.
- 2 client adapter tests passed (no WebGL rendering).
- 9 additive story/flyer regression groups passed against the original game roster.
- 19 real-client Towers regression groups passed (24 models and every champion ability; no GPU rendering).
- 2 Codex regression groups passed.
- 17 prestige save/reset regression groups passed.
- 11 Wix payment mock tests passed; live Wix checkout still requires installation.
- Scene size checks passed: player creation >100 and >240, terrain load/save, resize, portal links, whole-number validation and synchronized clients.
- 13 build-save/loading regression groups passed.
- 32 pickup/telegraph regression groups passed against the shipped game scripts.
- 8 checkout UI/bridge regression groups passed; Wix popup boundary mocked.

Both shipped HTML files also compiled all 76 inline JavaScript blocks successfully. The Railway production endpoint is unchanged. Book III model workspace, Wix files and soundtrack match the v1.1.6 package byte for byte.

The added brush test exercises painting, selective section rebuilds and terrain Undo/Redo. The open-tab recovery script was tested against live unsaved terrain without mutating the scene.

Tests use real game logic with DOM/GPU/audio/browser-storage boundaries substituted; server tests run local HTTP/WebSocket services. Live hosting, the actual user map and hardware WebGL rendering were not available for validation.
