# v1.1.4 — Pickup animation and attack-warning cleanup

This is a narrow patch to the supplied v1.1.3 build. It changes the two HTML clients and adds this note and a regression test. The README identifies the update steps. Server runtime files, Railway address, save logic, champion abilities, story spawns, models, shop and Towers logic remain byte-for-byte unchanged.

## What was reproduced and fixed

- **Frozen reward visuals:** `rwSync()` discarded XP mote animation records during account/stat refreshes but left their Three.js groups attached to the scene. Those groups could never animate or be absorbed again. It now detaches the tracked groups and removes tracked star flight elements before clearing their records. XP and stars were already credited by the reward functions; the cleanup does not award them again or change the saved totals.
- **Exact-target XP absorption:** homing movement could land exactly on the player. The old zero-distance fallback then reported the orb as one unit away forever, so the absorption check never fired. Distance now remains zero for the absorption check, with division guarded only for movement. A deterministic regression places motes exactly at the target and verifies one-time removal and unchanged credited XP.
- **Interrupted warning lines:** stun and launch paths could stop the attack without removing its warning line. A later windup could overwrite the reference, making even death cleanup miss the older line. Those interruption paths now clear the line. Idle/recovery resets and direct death cleanup also clear it before enemy culling, and multiplayer demotion/removal clears warnings belonging to discarded local enemies. Cleanup uses the object's actual parent and releases the line's own geometry/material once.
- **Expired spell circles:** the warning used to be removed after invoking its spell callback. If that callback threw, the circle remained tracked and could invoke the callback on later frames. Expiration now removes the record, fill and border before invoking the callback. Callback errors remain visible to the caller. Already-cast delayed spells retain their normal timing and still resolve after their caster dies.

Ordinary physical health/XP/star pickups collected successfully in the isolated reproduction. Their movement, bounce physics, range, rewards and healing values have been preserved and tested across refreshes in Chapters 1–7 of both Book I and Book II.

## Book II verification update

Book II Chapters 1–7 use the same fixed reward and warning functions. Their scene IDs are `ch8` through `ch14`; the test explicitly verifies this mapping so Book II cannot be confused with Book I.

Every Book II chapter now has a dedicated regression group covering ground and bouncing health/XP/star pickups across reward refreshes, a native Book II enemy's real warning creation and stun/death cleanup, kill rewards without duplication, and XP motes landing exactly at the absorption target. The chapter's serialized layout, enemy roster and quest data are checked for changes during the test. Native chapter bosses are also checked: charge lines disappear on death, and already-cast delayed spell warnings expire and resolve once. Twin Echo has no timed circle or charge-line move; its death/reward path is checked instead.

This verified archive changes only the test, README and this note relative to the previously supplied v1.1.4 ZIP. Both game HTML files, Railway/server files, saves, abilities, enemy spawns and all other runtime files remain byte-for-byte identical to v1.1.4. If v1.1.4 is already installed, no additional game deployment is required for Book II.

## Installing over v1.1.3

1. Replace the game's deployed `index.html`.
2. If your Railway deployment serves `/play/` directly, replace `nca_server/client/hub_showcase.html` there as well.
3. Reload the game so the browser uses the updated HTML. No account/progress reset or backend migration is needed for this patch.

The included Railway server and Wix files are the same as v1.1.3. Earlier releases still need the v1.1.3 server correction for prestige persistence; see `PRESTIGE-FIX.md`.

## Verification

From `nca_server`, run:

```sh
npm ci
npm test
node test/pickups-telegraphs.js
```

The original v1.1.4 validation passed all **232 existing checks/groups**. The expanded test now passes **32 pickup/telegraph regression groups**, including the Book II checks, against both the development client and the production `index.html`. The earlier regression also fails on the original v1.1.3 at the abandoned XP mesh check.

The new test executes the actual shipped game scripts and Three.js objects with DOM, GPU, audio and clock boundaries replaced. It covers refresh during reward animation, repeat rewards, pause/resume, champion switching, health/XP/star drops with and without bouncing, pickup collection in Chapters I–VII of both books, warning interruption/death/reset, normal attack completion, one-shot spell expiry and multiplayer host demotion. The same test can target the production artifact with `NCM_CLIENT_HTML=../index.html node test/pickups-telegraphs.js`.

Live WebGL rendering and a production multiplayer play session were not verified in this environment. A final in-browser check should kill enemies through an account refresh, collect crystal drops, interrupt a charge, and kill an enemy during its windup. The patch was not deployed to the live game.
