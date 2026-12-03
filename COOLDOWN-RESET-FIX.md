# Ability cooldowns resetting at random (fixed in v1.2.0)

## Symptom
A champion's abilities would sometimes all come off cooldown at once, mid-fight, without the player doing anything. Mana also refilled and the current attack was cancelled.

## Cause
`applyKit()` rebuilds a champion's stats and hotbar. It also ran `P.cd={}` (every cooldown to zero), set mana to full and cleared the current action. That is right when you pick a different champion, but `applyKit()` is called from several other places:

| Caller | When it happens |
|---|---|
| `giveXP()` | Every level-up. |
| Ally kit context (`AKPEND`) | An AI ally's kill levels you up; the call is deferred and then runs on **your** champion. |
| Cloud-save merge | When the cloud copy of your progress differs and is merged in. |
| Server progress sync | When the server pushes progress changes. |
| Skin / design change | The model is rebuilt. |
| Leaving Towers mode | Stats are restored. |

Each of these looked random from the player's side.

## Fix
`nca_server/client/extensions/kit-state.js` wraps `applyKit()` and `ensureHero()`:
- If the champion has changed, the kit starts fresh as before.
- If it is the same champion, cooldowns, maximum cooldowns, mana, combo, haste, ward, heal-over-time, parry and hurt timers are kept, and the hotbar is redrawn.
- If the model was rebuilt (a skin change), the action in progress is dropped, because it belongs to the old rig. Cooldowns are still kept.

The fix covers every champion, including the Book III seven. `scripts/build-client.py` inlines the new extension into both clients.

## Verified
- Set every cooldown to 7s, gave enough XP for 29 level-ups: all cooldowns stayed at 7s and mana stayed where it was.
- Called `applyKit()` directly: cooldowns kept.
- Switched to another champion: cooldowns reset, as intended.
