# Nova VFX in Neon Codex Massive

The Nova Orbit 117 library (117 animated 3D effects, 12 palettes) runs inside the game from v1.9.0. This file lists where each effect is used and how the library is grouped.

## How it runs

- `nca_server/client/extensions/book4.js` carries the library (`nova/orbit.js`), the engine (`nova/nova-fx.js`, `window.NOVA_FX`) and the game glue (`nv(name,{...})`).
- Each effect is one merged mesh with additive vertex colours. Its geometry is built once per effect and palette and cached; the hero's own effects are warmed when a scene starts.
- Effects follow what they are attached to (a hero, a foe, a boss), fade out, and are cleared with the scene. Large effects are drawn softer so they do not wash out under the bloom.
- At most 18 play at once (8 on low effects quality). On low quality only the important ones (bosses, transformations, level up, respawn) play.

## Replaced because they looked too plain

| Where | Before | Now |
|---|---|---|
| Kaedrin · Script Ward | two flat rings | Iris Lock |
| Kaedrin · transformation | two expanding rings | Phoenix Heart + Crown Break |
| Mirel · Everyone Came Looking | twelve plain pillars | Lotus Awakening + two Firefly Lanterns |
| Enemy wards (all books) | a flat spinning torus | Hex Cage |
| Boss rage bubble (Books I–III) | two flat rings round the shell | Aegis (the faint shell is kept) |
| Pyrellion · the spark | a plain octahedron and halo | a small Phoenix Heart |

## Every use in the game

| Effect | Used for |
|---|---|
| Iris Lock | Kaedrin · Script Ward (replaces the two plain rings: a void eye-sigil held in front of her for 3 s)<br>Quill Sentinel · core opens (a gold iris over the open heart while it takes double damage) |
| Phoenix Heart | Kaedrin · ascends into the Draco Warrior<br>Pyrellion · the Flaritivan spark you carry (replaces the plain octahedron glow)<br>Pyrellion · the egg hatches |
| Crown Break | Kaedrin · transformation flare<br>Kaedrin · Nova<br>Featherwisp · the flock’s dazzle<br>Every boss in Books I–V · each new phase |
| Warp Jump | Kaedrin · releases the Draco form |
| Blink Echo | Kaedrin · Starline Step afterimage |
| Helix Drive | Kaedrin · Halo Lance (the lance itself, stretched along the beam) |
| Solar Flare | Kaedrin · Ember Heart |
| Spiral Dash | Kaedrin (Draco) · Rising Talon |
| Meteor Dive | Kaedrin (Draco) · Drake Dive landing<br>Book V hazard · falling fragments |
| Flame Jet | Kaedrin (Draco) · Aether Blast (void fire)<br>Mirel · Unmask (lamplight) |
| Quasar Bloom | Kaedrin (Draco) · Nova |
| Firefly Lantern | Mirel · Lantern Toss<br>Mirel · Everyone Came Looking (two lanterns at the edge of the circle) |
| Ivy Ascent | Mirel · Ask the Ground |
| Life Pulse | Mirel · Hearthsong (a heartbeat over her head)<br>Tally Seraph · recounts an ally back to health |
| Crescent Sweep | Mirel · Harvest |
| Lotus Awakening | Mirel · Everyone Came Looking (replaces twelve plain pillars)<br>Dreadmire · each mask you calm |
| Drill Rush | Corvane · Lance of Record |
| Thunder Drum | Corvane · Strike from the Rolls<br>Weeping Mask · scream |
| Bass Cathedral | Corvane · Census Call |
| Revive Beacon | Corvane · Rewrite the Count<br>Every hero · level up |
| Doom Mark | Marked foes (Census of Light, Lance of Record) · violet sigil overhead<br>Taunted foes (Census Call) · red sigil overhead<br>You, when a Tally Seraph or Census Ward marks you |
| Hex Cage | Every enemy ward in every book (Cherub, Ember Acolyte, Census Ward, Signifer allies, Optimar’s mending…) · replaces the flat ring |
| Aegis | Every boss while it cannot be hurt (Book IV and V immunity phases, the Books I–III rage bubble)<br>Aurealavar · shields an ally from the storm |
| Spectrum Finale | Every boss’s death, in the boss’s own colour |
| Teleport Column | Every hero · respawn |
| Scan Lattice | Tally Seraph · counts you (the mark) |
| Obsidian Shatter | Fearling · splits in two |
| Ground Split | Rift Brute · slam |
| Prism Split | Prism Warden · splits its beam |
| Cinderfall | Pyrellion · Ember Rain |
| Sun Covenant | Pyrellion · the fire is given<br>Aurealavar · the prophecy (under the kneeling Echo) |
| Magma Caldera | The Unformed · becomes fire |
| Fountain Veil | The Unformed · becomes water |
| Sand Devil | The Unformed · becomes wind |
| Stone Leviathan | The Unformed · becomes stone |
| Hourglass Seal | The Unformed · Grauvoth’s stillness |
| Seraph Halo | Vorthaxis · the Order’s three gift zones |
| Radiant Mantle | Vorthaxis · standing in a gift zone<br>Vorthaxis · the Draco blessing (phase IV) |
| Gravity Implosion | Book V hazard · sinking ground |
| Rift Zipper | Book V hazard · rifts that tear open |

## The library grouped for gameplay

An effect can sit in more than one group. Effects marked ★ are used in the game.

- **Shields & wards** (9): Aegis ★, Iris Lock ★, Hex Cage ★, Frost Prison, Thorn Guard, Radiant Mantle ★, Seraph Halo ★, Winter Crown, Snow Globe
- **Heals, blessings & revives** (8): Life Pulse ★, Revive Beacon ★, Lotus Awakening ★, Mana Harvest, Spirit Tree, Fountain Veil ★, Seraph Halo ★, Radiant Mantle ★
- **Marks, curses & control** (8): Doom Mark ★, Hex Cage ★, Soul Link, Scan Lattice ★, Gravity Implosion ★, Frost Prison, Hourglass Seal ★, Nebula Eye
- **Melee trails & strikes** (9): Crescent Sweep ★, Triple Rend, Scissor Arc, Spiral Dash ★, Blink Echo ★, Drill Rush ★, Plasma Whip, Ribbon Waltz, Serpent Trail
- **Projectiles & beams** (10): Solar Comet, Helix Drive ★, Frost Needle, Star Swarm, Flame Jet ★, Ricochet, Prism Split ★, Pulsar Jets, Gravity Lens, Meteor Dive ★
- **Impacts & detonations** (11): Crown Break ★, Prism Detonation, Obsidian Shatter ★, Thunder Drum ★, Firework Bloom, Blossom Burst, Gravity Implosion ★, Shard Mine, Warp Jump ★, Quasar Bloom ★, Spectrum Finale ★
- **Ground, quakes & falling sky** (10): Fault Line, Seismic Steps, Ground Split ★, Meteor Dive ★, Cinderfall ★, Shard Mine, Magma Caldera ★, Stone Leviathan ★, Ice Spire, Ivy Ascent ★
- **Fire** (7): Flame Jet ★, Phoenix Heart ★, Ember Cyclone, Solar Flare ★, Magma Caldera ★, Cinderfall ★, Solar Comet
- **Frost & crystal** (7): Winter Crown, Ice Spire, Crystal Blizzard, Frost Prison, Snow Globe, Frost Needle, Shard Mine
- **Lightning & storm** (6): Tesla Orb, Ball Lightning, Thunder Fork, Thundercloud, Thunder Drum ★, Falling Rain
- **Water & wind** (8): Splash Crown, Maelstrom, Ocean Break, Fountain Veil ★, Bubble Jet, Falling Rain, Sand Devil ★, Aurora Curtain
- **Nature & poison** (8): Toxic Fumes, Ivy Ascent ★, Thorn Guard, Spirit Tree, Lotus Awakening ★, Petal Storm, Dandelion Wish, Blossom Burst
- **Gates, portals & teleports** (11): Cathedral Gate, Rift Zipper ★, Mirror Well, Teleport Column ★, Chain Portal, Warp Jump ★, Wormhole Dive, Summoning Pool, Star Key, Runic Stair, Triangle Cascade
- **Summons & spirits** (8): Summoning Pool, Monarch, Ghost Jelly, Manta Spirit, Koi Dance, Firefly Lantern ★, Drone Swarm, Phoenix Heart ★
- **Ultimates & transformations** (8): Phoenix Heart ★, Sun Covenant ★, Quasar Bloom ★, Event Horizon, Spectrum Finale ★, Radiant Mantle ★, Infinity Loop, Star Key
- **Boss auras & set pieces** (11): Nebula Eye, Eclipse Transit, Binary Suns, Ringworld, Orrery Drive, Clockwork Heart, Pulse Reactor, Hourglass Seal ★, Bass Cathedral ★, Data Tornado, Sun Covenant ★
- **Sky & ambience** (11): Aurora Curtain, Star Nursery, Spiral Galaxy, Comet Belt, Lunar Phases, Chime Rain, Pendulum Choir, Petal Storm, Dandelion Wish, Event Horizon, Pulsar Jets
- **Machines, signals & sound** (12): Scan Lattice ★, Hologram Grid, Signal Dish, Phase Assembly, Piston Array, Data Tornado, Trefoil Current, DNA Current, Resonant Shell, Bloom Matrix, Bass Cathedral ★, Clockwork Heart

## Palettes

Sun · Aurora · Rose · Void · Mint · Iris · Solar · Venom · Blood · Dream · Pearl · Ember

The workshop (Book-III-Model-Workspace/Claude-Workshop, ✨ Nova VFX in the header) plays every effect in every palette.
