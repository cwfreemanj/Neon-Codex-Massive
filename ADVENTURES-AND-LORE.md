# v1.3.0 · Adventures and Lore Pages

This release moves the workshop's Adventures section into the game, redesigns the Atlas around Adventures, and adds lore pages across all three Books.

## Install

Replace both game HTML copies: `index.html` and `nca_server/client/hub_showcase.html`. There are no server, Railway or Wix changes, and existing saves load without a reset. New progress is stored in the save as `PROG._adv` (adventure records, Grove garden, fish journal) and `PROG._lore` (pages found and read). Cloud merges only ever increase these counters, so syncing saves between devices does not undo them.

The new code lives in two extensions, which `scripts/build-client.py` inlines after `book3.js`:

| File | What it holds |
|---|---|
| `nca_server/client/extensions/adventures.js` | The workshop's shared Adventures pack (models, maze generator, data tables) plus the game runtime for the Labyrinth and the Grove. It runs on Book III's model shim (`B3G.NCK`). |
| `nca_server/client/extensions/lore.js` | 100 lore pages, the rules for dropping them, and the Lore menu. |

The Atlas changes are in the `nca-atlas` script inside `hub_showcase.html`. Look for the `ATLAS-ADV` marker.

## The Atlas

- The **⚔ Templates** tab is now **🧭 Adventures**. It opens on a header and a grid of adventure cards. Each card shows its thumbnail, who made it, its game types, length, player count, difficulty, feature icons and your record.
- Opening an adventure shows its own page: a hero banner, a numbered **storyboard** of what happens in it, the enemies you will meet, its features, rewards, medals and your best time.
- **Filters** (the 🎚 bar) work on every list:
  - Adventures can be filtered by game type, who made them (Official, Developer or Player-made), features, length and a specific enemy, and sorted.
  - Player hubs can be filtered by objectives, free roam, bosses or peaceful, and by a specific enemy.
- **NCM Towers** is now listed as an Adventure ("NCM OFFICIAL ADVENTURE"). It plays exactly as before.

## The Labyrinth

Choose **The Labyrinth → Choose a maze** in the Atlas. Pick a size (Quick 15×15, Standard 21×21 or Grand 25×25), an optional seed, and any modifiers. The reward multiplier is shown as you choose.

You play it with your own champion, kit, combat and level. Foes scale with your level and, in a Multiplayer party, with the party size.

The objectives run in order:

1. Defeat the Thornwarden, an elite Briar in the Hedge Ring's furthest dead end, for the Hedge Key.
2. Open the Hedge Gate.
3. Break into the Iron Ring's cracked vault. Any three hits break the wall.
4. Take the Iron Key.
5. Open the Iron Gate.
6. Light the three court braziers. The Marble Gate opens on its own.
7. Enter the Sanctum.
8. Defeat the Unturning.
9. Claim the Heart of the Labyrinth.

### Mechanics

- **The bell** rings every 90 seconds and the shifting walls trade places. The maze is always solvable in both states.
- **Movement:** teleport pads come in matching colours. Jump pads launch you over a wall into the next corridor. Conveyors push you along them.
- **Traps:** spike plates, swinging blades and crushers. Spikes hurt monsters too.
- **The Unturning** walks the rings, hears you from 14 m and follows the corridors to you. It cannot be hurt outside the Sanctum. A light trap, or a light charge dropped at your feet, stuns it.
  - In the Sanctum it becomes a real boss with a boss bar and its own attacks.
- **Shrines** use the game's own buffs:
  - Haste: haste for 30 seconds.
  - Might: +50% damage for 30 seconds.
  - Ward: 70% less damage taken for 20 seconds.
  - Renewal: restores 40% of your health over 8 seconds.
  - Sight: reveals the map around you and marks your next objective.
- **Pell's stall** sells small keys, healing draughts, light charges, map scrolls and torch bundles for Labyrinth gold.
- **Chests** can be common, sealed (needs a small key) or mimics.
- **Finding your way:**
  - Torches mark where you have been.
  - Wayfinders, the Shrine of Sight and map scrolls mark your next objective. The objective marker stays hidden until one of these reveals it.
- **Enemy twists:**
  - Elites have an affix: hasted, vampiric, thorned, warded, volatile or splitting.
  - Gilded Runners flee with a sack of gold.
  - Mossbacks are neutral grazers that only fight back if you hit them. You can pet them.
- **Secrets:** three Codex fragments (each is also a lore page), a hidden garden behind a cracked hedge with a rubber duck, and the builder's plaque.
- **Modifiers:** Hunted, Lights Out, Glass Champion, Restless Walls, Elite Uprising, Pacifist, Golden Touch, Turbo, Featherfall and Big Heads.
- **The HUD** card on the left shows your time, gold, fragments, the bell timer, keys and items.
  - Q drinks a healing draught.
  - U opens the Labyrinth map, which shows the cells you have seen.
- **Medals:**
  - 🥉 Bronze: clear the Labyrinth.
  - 🥈 Silver: find all three Codex fragments.
  - 🥇 Gold: clear it in under 18 minutes without falling.
- **Rewards:** clearing it gives XP and stars, scaled by the modifiers. Your gold is banked as stars. From the results screen you can start a new maze or replay the same seed.

**Co-op:** party size scales enemy health, how many enemies spawners keep alive, and the elite chance. Each party member runs their own copy of the maze from the seed, so share a seed to race. A shared-instance Labyrinth is the next networking step.

## The Grove

Choose **The Grove → Play** in the Atlas.

- **Fishing:** stand on the dock or the bank and press E. Hold E (or the on-screen HOLD button on phones) to charge the cast, then press when the bobber dips. Hold to lift the green bar and keep the fish inside it.
  - There are eight species from common to legendary, and some bite at certain times of day.
  - Every catch pays stars and goes into the 📖 Journal.
- **Garden:** there are six plots. Seeds are free.
  - Crops grow in real time, even while you are away, and the soil must be watered once per stage.
  - Pell's stall buys your harvest for stars.

## Lore pages

There are **100 pages**:

- 4 per chapter of Books I–III.
- An epilogue page in Chapter XXI.
- Two interludes: one between Books I and II and one between Books II and III.
- 6 Labyrinth pages and 3 Grove pages.

They add short stories that fit between the chapters, for example:

- The novice on watch the night the rift opened.
- Willow's unsent letter to her rangers.
- Old Number Seven, the golem who counted.
- How Vesper and Vexis trained together.
- The small hatchling between Lucia and Luxio's boots.
- The forty benches of the Commons.
- Aequa's teacup scales.
- Rennick on mending planks.
- Mirelle's unrefunded pardon.
- Each boss's own account.

**Where they drop:**

- **Enemies:** pages flutter out of fallen foes in the chapter they belong to. The chance is 4.5% for ordinary foes and 15% for elites, and the page drifts toward you.
- **Bosses** always drop their own page.
- **Chests** in a chapter hold a page 40% of the time.
- **Interlude** pages drop in the last chapter of one Book and the first chapter of the next.
- **Labyrinth** pages come from Codex fragments and some chests.
- **Grove** pages come from new fish species and harvests.

**The Lore menu:** press **L**, or use the **📜 Lore** button beside the Codex button. It has a tab for each Book and one for Adventures, with progress for each chapter and a parchment reader. New pages are flagged, and you can read through them with the previous and next buttons.

## Also in this release

- The star counter no longer shows long decimals while stars fly into it.
