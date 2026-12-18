# Book V · Rise of the Draco Warriors and the Order of the Flaritivan Dragons

**In the game since v1.8.0:** Chapters XXIX–XXXV, the Flaritivan Roost hub, twelve foes, seven bosses with their phases, and Kaedrin Vey, Mirel and Corvane as playable champions (see the README for the full list). The game runs the same model and data files, so whatever you see here is what plays.

This is also the workshop's model and story pack. To view it, open `Book-III-Model-Workspace/Claude-Workshop/index.html` through a static server (for example `python3 -m http.server`) and press **🐉 Book V** in the header.

| File | What it holds |
|---|---|
| `book5-models.js` | Every model, built from the game's own primitives. Each one animates itself. |
| `book5-data.js` | The book, preface, chapters, kits, enemies, bosses, characters, kit, level designs, story and lore. |
| `book5.js` | The Book V window: its stage, clips, aether effects, transformation and pages. |

## The realm
Book V is set in the **Aether**, above the sky. It is feather-weight and enormously strong: islands that weigh almost nothing hold up mountains, bridges are made of light, and engines run on a thought. The palette is pearl stone and feathers, gold Aurealia script turning in rings, and two lights everywhere: aether violet and ember orange.

## The great warrior: Kaedrin Vey, the Draco Warrior
Kaedrin is a Corinthian-human and a former Census Ward. He is bound by the Flaritivan to **Vey**, a newborn Aether dragon. Each form has its own look, kit and animations.

**Corinthian Form**
- **Look:** pearl plate written with violet script, a Corinthian halo of two turning script rings, and four aether sails that let him hover. He fights with the Lumen Glaive.
- **Kit:**
  - **Glaive Arc** (basic attack)
  - **Starline Step:** a blink
  - **Script Ward:** blocks and reflects projectiles
  - **Census of Light:** a returning glaive throw that marks enemies
  - **Halo Lance:** a beam
  - **Flaritivan Ascension:** the transformation

**Draco Form**
- **Look:** obsidian-violet dragon-scale armour with orange seams, a horned dragon helm, membrane wings, a tail and burning claws. He can fly.
- **Kit:** hand-to-hand bursts first:
  - **Talon Barrage:** four hits ending in an uppercut
  - **Rising Talon**
  - **Drake Dive**

  Then aether magic:
  - **Aether Blast:** a two-handed violet beam with an orange core
  - **Aether Fireball:** a three-ball fan
  - **Flaritive Nova** (ultimate)
  - **Release:** back to the Corinthian Form

**The transformation**
1. Violet and orange fire spirals around him.
2. A column of light and a white flash knock enemies back.
3. He steps out in the other form, and the wings snap open.

In the workshop, ✦ Transform plays the transformation and swaps the forms.

## The pack at a glance
- **Chapters XXIX–XXXV:**

  | Chapter | Title | Setting |
  |---|---|---|
  | XXIX | The Flaritivan Lit | the Ember Stair |
  | XXX | Census of Feathers | the Feather Archipelago |
  | XXXI | The Wyvern Roost | the Roost Spires; the boss is fought on a flying dragon's back |
  | XXXII | The Forging of Spirits | the Primordial Forge |
  | XXXIII | The Rift of the Left Behind | the Lowfield Rifts |
  | XXXIV | The Aurealavarian Prophecy | the Sanctum of the First |
  | XXXV | Rise of the Draco Warriors | the Broken Sky; a raid |

- **Primordial spirits:** Aurelith, Ignivar, Thalassyne, Zephyrion, Gaiamnos, Noxhara, and the Unformed (a boss).
- **Dragons of the Aether:** Vey, Solvanyr, Pyrellion, Nimbrathe, Thalveyn, Grauvoth, Umbriel, Vasha and Vorthaxis.
- **Enemies:** Featherwisp, Wyvernling, Tally Seraph, Fearling, Rift Brute, Draco Acolyte and Quill Sentinel.
- **Bosses:** Pyrellion, Tallyforge Prime, Vasha, the Unformed, Dreadmire, the Aurealavar Echo and Vorthaxis.
- **Characters:** Brother Kindle, Archivist-General Corvane, Mirel of the Lowfields, Ysmera and Vey.
- **Aether kit:** the Aether Expanse diorama, Feather Isle, the Flaritivan brazier, Feather Skiff, Census Obelisk, Rift of Chaos, Roost Spire, Aurealia Arch, Prophecy Stone, Aether Crystal, Light Bridge and Dragon Altar.
- **Level designs:** a room-by-room map for each chapter, showing which rooms have open edges, drifting isles, moving decks, dragonback arenas, rotating forge rings, rifts that drop you to the tier below, or glyph-path floors.

## Next, after your preview
- Kaedrin Vey becomes playable, with both forms, the transformation and flight.
- The chapter scenes (ch29–ch35) are built from these level designs.
- AI is written for every enemy, dragon, spirit and boss.
- The Book V lore pages go into the Lore menu, and the Book V emotes go onto the wheel.


## v1.8.0 · the port
- **New foes:** the Census Ward, the Quillwing Archer, the Weeping Mask, the Prism Warden and the Ash Drakeling, with models, abilities and animations.
- **New champions:**
  - Mirel and Corvane get full kits (`CHAMPS` in `book5-data.js`) and champion-grade models.
  - Kaedrin plays as two forms: Corinthian, and the Draco Form through the Flaritivan Ascension.
- **Dragon breath** starts at the jaw (`breath` in `book5.js` follows the head), in the workshop and in the game.
- **In the game:** `nca_server/client/extensions/book4.js` now carries Book V too (`g11`–`g15` in the build: world, foes, bosses, champions, hub).
