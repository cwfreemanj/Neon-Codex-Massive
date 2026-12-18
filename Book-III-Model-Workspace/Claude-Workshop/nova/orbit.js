
// NOVA • Orbit — world coordinates, right handed, +Y up, quaternions xyzw
(function(root){
'use strict'
const palettes={
 Sun:'ff451c ffaa19 fff7ae',Aurora:'2364ff 18edff c9ffff',Rose:'c00b54 ff3784 ffd9eb',Void:'5522e0 b054ff ffc6ff',Mint:'038578 23ffbb d2ffce',Iris:'3933cf 6185ff 96fbff',Solar:'db670d ffc849 fffff0',Venom:'307309 a9ed1c f9ffaf',Blood:'910827 ff2b17 ffa57b',Dream:'7827dc ff5fb7 fff9c9',Pearl:'3284be 85ecff ffffff',Ember:'ad1e18 ff5e00 ffd35c'
};
const groups=['Cosmos','Projectiles','Wards','Elements','Impacts']
const catalog=[
 ['Event Horizon','Sun',5],['Spiral Galaxy','Iris',6],['Nebula Eye','Void',4],['Warp Jump','Pearl',1.8,1],
 ['Solar Comet','Ember',2],['Helix Drive','Aurora',2.5],['Frost Needle','Pearl',2],['Star Swarm','Dream',3],
 ['Tesla Orb','Iris',2],['Aegis','Aurora',5],['Sun Covenant','Solar',6],['Summoning Pool','Void',4],
 ['Phoenix Heart','Sun',2.5],['Ember Cyclone','Ember',3],['Winter Crown','Pearl',2.4,1],['Crown Break','Solar',1.35,1],
 ['Fault Line','Ember',1.3,1]
].map(([name,palette,duration,once],i)=>({i,name,id:name.toLowerCase().replace(' ','-'),group:groups[i>>2],palette,duration,loop:!once,poster:i===16?.31:once?.38:.125}))
for(const item of [
 {
  "i": 17,
  "name": "Cathedral Gate",
  "id": "cathedral-gate",
  "group": "Gates & glyphs",
  "palette": "Solar",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 18,
  "name": "Rift Zipper",
  "id": "rift-zipper",
  "group": "Gates & glyphs",
  "palette": "Void",
  "duration": 1.9,
  "loop": false,
  "poster": 0.44,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 19,
  "name": "Iris Lock",
  "id": "iris-lock",
  "group": "Gates & glyphs",
  "palette": "Aurora",
  "duration": 3.5,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 20,
  "name": "Mirror Well",
  "id": "mirror-well",
  "group": "Gates & glyphs",
  "palette": "Dream",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 21,
  "name": "Hourglass Seal",
  "id": "hourglass-seal",
  "group": "Gates & glyphs",
  "palette": "Sun",
  "duration": 5.0,
  "loop": true,
  "poster": 0.037,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 22,
  "name": "Teleport Column",
  "id": "teleport-column",
  "group": "Gates & glyphs",
  "palette": "Iris",
  "duration": 1.8,
  "loop": false,
  "poster": 0.46
 },
 {
  "i": 23,
  "name": "Runic Stair",
  "id": "runic-stair",
  "group": "Gates & glyphs",
  "palette": "Pearl",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 24,
  "name": "Chain Portal",
  "id": "chain-portal",
  "group": "Gates & glyphs",
  "palette": "Blood",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 25,
  "name": "Triangle Cascade",
  "id": "triangle-cascade",
  "group": "Gates & glyphs",
  "palette": "Mint",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 26,
  "name": "Star Key",
  "id": "star-key",
  "group": "Gates & glyphs",
  "palette": "Solar",
  "duration": 2.3,
  "loop": false,
  "poster": 0.55,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 27,
  "name": "Flame Jet",
  "id": "flame-jet",
  "group": "Elemental forces",
  "palette": "Ember",
  "duration": 1.7,
  "loop": false,
  "poster": 0.41,
  "yaw": 0.26,
  "pitch": 0.8
 },
 {
  "i": 28,
  "name": "Magma Caldera",
  "id": "magma-caldera",
  "group": "Elemental forces",
  "palette": "Sun",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 29,
  "name": "Ball Lightning",
  "id": "ball-lightning",
  "group": "Elemental forces",
  "palette": "Aurora",
  "duration": 2.6,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 30,
  "name": "Thunder Fork",
  "id": "thunder-fork",
  "group": "Elemental forces",
  "palette": "Iris",
  "duration": 1.2,
  "loop": false,
  "poster": 0.34
 },
 {
  "i": 31,
  "name": "Ice Spire",
  "id": "ice-spire",
  "group": "Elemental forces",
  "palette": "Pearl",
  "duration": 1.8,
  "loop": false,
  "poster": 0.51
 },
 {
  "i": 32,
  "name": "Crystal Blizzard",
  "id": "crystal-blizzard",
  "group": "Elemental forces",
  "palette": "Aurora",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 33,
  "name": "Stone Leviathan",
  "id": "stone-leviathan",
  "group": "Elemental forces",
  "palette": "Solar",
  "duration": 3.2,
  "loop": false,
  "poster": 0.52
 },
 {
  "i": 34,
  "name": "Toxic Fumes",
  "id": "toxic-fumes",
  "group": "Elemental forces",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 35,
  "name": "Solar Flare",
  "id": "solar-flare",
  "group": "Elemental forces",
  "palette": "Sun",
  "duration": 1.9,
  "loop": false,
  "poster": 0.35
 },
 {
  "i": 36,
  "name": "Plasma Whip",
  "id": "plasma-whip",
  "group": "Elemental forces",
  "palette": "Rose",
  "duration": 2.2,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 37,
  "name": "Splash Crown",
  "id": "splash-crown",
  "group": "Tides & weather",
  "palette": "Aurora",
  "duration": 1.45,
  "loop": false,
  "poster": 0.36,
  "pitch": 0.72
 },
 {
  "i": 38,
  "name": "Maelstrom",
  "id": "maelstrom",
  "group": "Tides & weather",
  "palette": "Iris",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 39,
  "name": "Thundercloud",
  "id": "thundercloud",
  "group": "Tides & weather",
  "palette": "Void",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 40,
  "name": "Falling Rain",
  "id": "falling-rain",
  "group": "Tides & weather",
  "palette": "Pearl",
  "duration": 2.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 41,
  "name": "Fountain Veil",
  "id": "fountain-veil",
  "group": "Tides & weather",
  "palette": "Aurora",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 42,
  "name": "Ocean Break",
  "id": "ocean-break",
  "group": "Tides & weather",
  "palette": "Mint",
  "duration": 2.2,
  "loop": false,
  "poster": 0.48,
  "yaw": -0.58
 },
 {
  "i": 43,
  "name": "Aurora Curtain",
  "id": "aurora-curtain",
  "group": "Tides & weather",
  "palette": "Mint",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 44,
  "name": "Snow Globe",
  "id": "snow-globe",
  "group": "Tides & weather",
  "palette": "Pearl",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 45,
  "name": "Sand Devil",
  "id": "sand-devil",
  "group": "Tides & weather",
  "palette": "Solar",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 46,
  "name": "Bubble Jet",
  "id": "bubble-jet",
  "group": "Tides & weather",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 47,
  "name": "Lotus Awakening",
  "id": "lotus-awakening",
  "group": "Living magic",
  "palette": "Rose",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 1.01,
  "yaw": 0.21
 },
 {
  "i": 48,
  "name": "Monarch",
  "id": "monarch",
  "group": "Living magic",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 49,
  "name": "Ghost Jelly",
  "id": "ghost-jelly",
  "group": "Living magic",
  "palette": "Aurora",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 50,
  "name": "Spirit Tree",
  "id": "spirit-tree",
  "group": "Living magic",
  "palette": "Mint",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 51,
  "name": "Ivy Ascent",
  "id": "ivy-ascent",
  "group": "Living magic",
  "palette": "Venom",
  "duration": 2.4,
  "loop": false,
  "poster": 0.62
 },
 {
  "i": 52,
  "name": "Dandelion Wish",
  "id": "dandelion-wish",
  "group": "Living magic",
  "palette": "Solar",
  "duration": 3.0,
  "loop": false,
  "poster": 0.49
 },
 {
  "i": 53,
  "name": "Manta Spirit",
  "id": "manta-spirit",
  "group": "Living magic",
  "palette": "Iris",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 1.01,
  "yaw": 0.21
 },
 {
  "i": 54,
  "name": "Firefly Lantern",
  "id": "firefly-lantern",
  "group": "Living magic",
  "palette": "Sun",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 55,
  "name": "Petal Storm",
  "id": "petal-storm",
  "group": "Living magic",
  "palette": "Rose",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 56,
  "name": "Koi Dance",
  "id": "koi-dance",
  "group": "Living magic",
  "palette": "Ember",
  "duration": 5.0,
  "loop": true,
  "poster": 0.056,
  "pitch": 1.01,
  "yaw": 0.21
 },
 {
  "i": 57,
  "name": "Crescent Sweep",
  "id": "crescent-sweep",
  "group": "Trails & strikes",
  "palette": "Pearl",
  "duration": 1.0,
  "loop": false,
  "poster": 0.41,
  "pitch": 0.72
 },
 {
  "i": 58,
  "name": "Triple Rend",
  "id": "triple-rend",
  "group": "Trails & strikes",
  "palette": "Blood",
  "duration": 1.1,
  "loop": false,
  "poster": 0.48
 },
 {
  "i": 59,
  "name": "Spiral Dash",
  "id": "spiral-dash",
  "group": "Trails & strikes",
  "palette": "Aurora",
  "duration": 1.45,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 60,
  "name": "Blink Echo",
  "id": "blink-echo",
  "group": "Trails & strikes",
  "palette": "Void",
  "duration": 1.2,
  "loop": false,
  "poster": 0.49
 },
 {
  "i": 61,
  "name": "Ribbon Waltz",
  "id": "ribbon-waltz",
  "group": "Trails & strikes",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 62,
  "name": "Drill Rush",
  "id": "drill-rush",
  "group": "Trails & strikes",
  "palette": "Solar",
  "duration": 2.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 63,
  "name": "Ricochet",
  "id": "ricochet",
  "group": "Trails & strikes",
  "palette": "Mint",
  "duration": 2.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 64,
  "name": "Scissor Arc",
  "id": "scissor-arc",
  "group": "Trails & strikes",
  "palette": "Rose",
  "duration": 1.25,
  "loop": false,
  "poster": 0.45,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 65,
  "name": "Serpent Trail",
  "id": "serpent-trail",
  "group": "Trails & strikes",
  "palette": "Venom",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 66,
  "name": "Meteor Dive",
  "id": "meteor-dive",
  "group": "Trails & strikes",
  "palette": "Ember",
  "duration": 1.7,
  "loop": false,
  "poster": 0.68
 },
 {
  "i": 67,
  "name": "Seraph Halo",
  "id": "seraph-halo",
  "group": "Blessings & curses",
  "palette": "Solar",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 68,
  "name": "Revive Beacon",
  "id": "revive-beacon",
  "group": "Blessings & curses",
  "palette": "Mint",
  "duration": 2.4,
  "loop": false,
  "poster": 0.49
 },
 {
  "i": 69,
  "name": "Frost Prison",
  "id": "frost-prison",
  "group": "Blessings & curses",
  "palette": "Pearl",
  "duration": 3.0,
  "loop": false,
  "poster": 0.48
 },
 {
  "i": 70,
  "name": "Thorn Guard",
  "id": "thorn-guard",
  "group": "Blessings & curses",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 71,
  "name": "Soul Link",
  "id": "soul-link",
  "group": "Blessings & curses",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 72,
  "name": "Radiant Mantle",
  "id": "radiant-mantle",
  "group": "Blessings & curses",
  "palette": "Solar",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 73,
  "name": "Hex Cage",
  "id": "hex-cage",
  "group": "Blessings & curses",
  "palette": "Void",
  "duration": 3.6,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 74,
  "name": "Life Pulse",
  "id": "life-pulse",
  "group": "Blessings & curses",
  "palette": "Mint",
  "duration": 1.6,
  "loop": false,
  "poster": 0.48,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 75,
  "name": "Doom Mark",
  "id": "doom-mark",
  "group": "Blessings & curses",
  "palette": "Blood",
  "duration": 2.8,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 76,
  "name": "Mana Harvest",
  "id": "mana-harvest",
  "group": "Blessings & curses",
  "palette": "Iris",
  "duration": 2.0,
  "loop": false,
  "poster": 0.55
 },
 {
  "i": 77,
  "name": "Obsidian Shatter",
  "id": "obsidian-shatter",
  "group": "Fractures & bursts",
  "palette": "Ember",
  "duration": 1.7,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 78,
  "name": "Seismic Steps",
  "id": "seismic-steps",
  "group": "Fractures & bursts",
  "palette": "Sun",
  "duration": 2.1,
  "loop": false,
  "poster": 0.57,
  "pitch": 0.72
 },
 {
  "i": 79,
  "name": "Prism Detonation",
  "id": "prism-detonation",
  "group": "Fractures & bursts",
  "palette": "Dream",
  "duration": 1.5,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 80,
  "name": "Gravity Implosion",
  "id": "gravity-implosion",
  "group": "Fractures & bursts",
  "palette": "Void",
  "duration": 1.65,
  "loop": false,
  "poster": 0.34
 },
 {
  "i": 81,
  "name": "Thunder Drum",
  "id": "thunder-drum",
  "group": "Fractures & bursts",
  "palette": "Aurora",
  "duration": 1.4,
  "loop": false,
  "poster": 0.46,
  "pitch": 0.72
 },
 {
  "i": 82,
  "name": "Shard Mine",
  "id": "shard-mine",
  "group": "Fractures & bursts",
  "palette": "Pearl",
  "duration": 1.7,
  "loop": false,
  "poster": 0.43
 },
 {
  "i": 83,
  "name": "Cinderfall",
  "id": "cinderfall",
  "group": "Fractures & bursts",
  "palette": "Ember",
  "duration": 2.3,
  "loop": false,
  "poster": 0.55
 },
 {
  "i": 84,
  "name": "Blossom Burst",
  "id": "blossom-burst",
  "group": "Fractures & bursts",
  "palette": "Rose",
  "duration": 1.7,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 85,
  "name": "Ground Split",
  "id": "ground-split",
  "group": "Fractures & bursts",
  "palette": "Solar",
  "duration": 1.9,
  "loop": false,
  "poster": 0.53,
  "pitch": 0.72
 },
 {
  "i": 86,
  "name": "Firework Bloom",
  "id": "firework-bloom",
  "group": "Fractures & bursts",
  "palette": "Sun",
  "duration": 2.3,
  "loop": false,
  "poster": 0.46
 },
 {
  "i": 87,
  "name": "Clockwork Heart",
  "id": "clockwork-heart",
  "group": "Machines & signals",
  "palette": "Solar",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 88,
  "name": "Scan Lattice",
  "id": "scan-lattice",
  "group": "Machines & signals",
  "palette": "Mint",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 89,
  "name": "Pulse Reactor",
  "id": "pulse-reactor",
  "group": "Machines & signals",
  "palette": "Aurora",
  "duration": 3.2,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 90,
  "name": "Data Tornado",
  "id": "data-tornado",
  "group": "Machines & signals",
  "palette": "Iris",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 91,
  "name": "Piston Array",
  "id": "piston-array",
  "group": "Machines & signals",
  "palette": "Ember",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 92,
  "name": "Drone Swarm",
  "id": "drone-swarm",
  "group": "Machines & signals",
  "palette": "Pearl",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 93,
  "name": "Signal Dish",
  "id": "signal-dish",
  "group": "Machines & signals",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 94,
  "name": "Phase Assembly",
  "id": "phase-assembly",
  "group": "Machines & signals",
  "palette": "Dream",
  "duration": 2.6,
  "loop": false,
  "poster": 0.59
 },
 {
  "i": 95,
  "name": "Orrery Drive",
  "id": "orrery-drive",
  "group": "Machines & signals",
  "palette": "Sun",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 96,
  "name": "Hologram Grid",
  "id": "hologram-grid",
  "group": "Machines & signals",
  "palette": "Aurora",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 97,
  "name": "Binary Suns",
  "id": "binary-suns",
  "group": "Deep space",
  "palette": "Sun",
  "duration": 5.0,
  "loop": true,
  "poster": 0.032,
  "pitch": 0.72
 },
 {
  "i": 98,
  "name": "Pulsar Jets",
  "id": "pulsar-jets",
  "group": "Deep space",
  "palette": "Iris",
  "duration": 3.5,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 99,
  "name": "Ringworld",
  "id": "ringworld",
  "group": "Deep space",
  "palette": "Aurora",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 100,
  "name": "Comet Belt",
  "id": "comet-belt",
  "group": "Deep space",
  "palette": "Ember",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 101,
  "name": "Quasar Bloom",
  "id": "quasar-bloom",
  "group": "Deep space",
  "palette": "Void",
  "duration": 2.2,
  "loop": false,
  "poster": 0.43
 },
 {
  "i": 102,
  "name": "Eclipse Transit",
  "id": "eclipse-transit",
  "group": "Deep space",
  "palette": "Rose",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 103,
  "name": "Star Nursery",
  "id": "star-nursery",
  "group": "Deep space",
  "palette": "Dream",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 104,
  "name": "Lunar Phases",
  "id": "lunar-phases",
  "group": "Deep space",
  "palette": "Pearl",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 105,
  "name": "Wormhole Dive",
  "id": "wormhole-dive",
  "group": "Deep space",
  "palette": "Mint",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.23,
  "pitch": 0.24
 },
 {
  "i": 106,
  "name": "Gravity Lens",
  "id": "gravity-lens",
  "group": "Deep space",
  "palette": "Solar",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 107,
  "name": "Bass Cathedral",
  "id": "bass-cathedral",
  "group": "Light & sound",
  "palette": "Iris",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 108,
  "name": "Chime Rain",
  "id": "chime-rain",
  "group": "Light & sound",
  "palette": "Pearl",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 109,
  "name": "Trefoil Current",
  "id": "trefoil-current",
  "group": "Light & sound",
  "palette": "Mint",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 110,
  "name": "Infinity Loop",
  "id": "infinity-loop",
  "group": "Light & sound",
  "palette": "Dream",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 111,
  "name": "Prism Split",
  "id": "prism-split",
  "group": "Light & sound",
  "palette": "Aurora",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 112,
  "name": "Pendulum Choir",
  "id": "pendulum-choir",
  "group": "Light & sound",
  "palette": "Solar",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 113,
  "name": "Bloom Matrix",
  "id": "bloom-matrix",
  "group": "Light & sound",
  "palette": "Rose",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 114,
  "name": "DNA Current",
  "id": "dna-current",
  "group": "Light & sound",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 115,
  "name": "Resonant Shell",
  "id": "resonant-shell",
  "group": "Light & sound",
  "palette": "Void",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 116,
  "name": "Spectrum Finale",
  "id": "spectrum-finale",
  "group": "Light & sound",
  "palette": "Sun",
  "duration": 2.4,
  "loop": false,
  "poster": 0.56
 }
]){catalog.push(item);if(!groups.includes(item.group))groups.push(item.group)}
const {cos,sin,sqrt,hypot,PI,min,max,abs,pow,floor,round}=Math,T=PI*2,O=[0,0,0],I=[0,0,0,1],X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>a.map(x=>x*s),mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t),
 dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],unit=a=>mul(a,1/(hypot(...a)||1)),around=(a,r=1,h=0)=>[r*cos(a),h,r*sin(a)],
 clamp=x=>min(1,max(0,x)),fr=x=>x-floor(x),ease=x=>1-(1-clamp(x))**3,
 Q=(axis,a)=>[...mul(unit(axis),sin(a/2)),cos(a/2)],qx=a=>Q(X,a),qy=a=>Q(Y,a),qz=a=>Q(Z,a)
function prod([a,b,c,d],[x,y,z,w]){return [a*w+d*x+b*z-c*y,b*w+d*y+c*x-a*z,c*w+d*z+a*y-b*x,d*w-a*x-b*y-c*z]}
function orient(v){let n=unit(v);return n[1]<-.99999?qx(PI):unit([n[2],0,-n[0],1+n[1]])}
function rot(v,q){return add(v,mul(cross(q,add(cross(q,v),mul(v,q[3]))),2))}
function pose(p=O,s=1,q=I){return [p,(Array.isArray(s)?s:[s,s,s]).map(x=>max(.00001,x)),q]}
function mesh(){return {pos:[],col:[],idx:[]}}
function vertex(g,p,c){g.pos.push(...p);g.col.push(...c.map(v=>clamp(v)));return g.pos.length/3-1}
function strip(g,j,k,n){for(let m=0;m<n;m++){let a=j+m,b=j+(m+1)%n,c=k+m,d=k+(m+1)%n;g.idx.push(a,b,c,c,b,d)}}
function tube(g,fn,w,col,count=48,N=5){
 let pts=Array.from({length:count+1},(_,k)=>fn(k/count)),v
 for(let k=0;k<=count;k++){
  const t=k/count,h=unit(sub(pts[min(count,k+1)],pts[max(0,k-1)]))
  if(!v||abs(dot(h,v))>.99)v=abs(h[1])<.9?Y:X
  const b=unit(cross(h,v));v=cross(b,h)
  let r=max(.0001,typeof w==='function'?w(t):w),c=typeof col==='function'?col(t):col,off=g.pos.length/3
  for(let m=0;m<N;m++){let a=T*m/N;vertex(g,add(pts[k],add(mul(v,r*cos(a)),mul(b,r*sin(a)))),mul(c,.84+.16*cos(a)))}
  if(k)strip(g,off-N,off,N)
 }
 return g
}
function jewel(low,high,N=5,shape=[[-1,0],[.24,1],[1,0]]){
 let g=mesh()
 for(let [j,[y,r]] of shape.entries()){
  let c=mix(low,high,(y+1)*.5),off=g.pos.length/3
  if(r===0){
   vertex(g,[0,y,0],c)
   if(j)for(let k=0;k<N;k++)g.idx.push(off-N+k,off-N+(k+1)%N,off)
  }else{
   for(let k=0;k<N;k++)vertex(g,around(T*k/N,r,y),mul(c,k%2?.72:1))
   if(shape[j-1][1]===0)for(let k=0;k<N;k++)g.idx.push(off-1,off+(k+1)%N,off+k)
   else strip(g,off-N,off,N)
  }
 }
 return g
}
function ball(a,b,N=14){return jewel(a,b,N,Array.from({length:11},(_,j)=>[-cos(PI*j/10),j===10?0:sin(PI*j/10)]))}
function color(s){return [0,2,4].map(k=>parseInt(s.slice(k,k+2),16)/255)}
function create(index,palette){
 const item=catalog[index],i=item.i,theme=palette||item.palette,[A,B,H]=palettes[theme].split(' ').map(color),white=[1,1,1],black=[.016,.013,.053],nodes=[],geos=[],steps=max(42,round(item.duration*24))
 let seed=71837+i*441,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function part(name,g,fn){
  if(!geos.includes(g))geos.push(g)
  let keys=[],n=steps
  for(let j=0;j<=n;j++){
   let t=j/n,k=fn(t,t*T)
   if(j&&dot(k[2],keys[j-1][2])<0)k[2]=mul(k[2],-1)
   keys.push(k)
  }
  // Collapse fast-recycling motes across the reset so they never streak backward.
  if(item.loop)for(let j=1;j<keys.length;j++){
   if(hypot(...sub(keys[j][0],keys[j-1][0]))>1.65){
    keys[j-1][1]=[.00001,.00001,.00001];keys[j][1]=[.00001,.00001,.00001]
    if(j===1||j===keys.length-1){keys[0][1]=[.00001,.00001,.00001];keys[keys.length-1][1]=[.00001,.00001,.00001]}
   }
  }
  nodes.push({name:name+' '+(nodes.length+1),g,keys})
 }
 const gem=jewel(A,H),spark=jewel(B,white,4),snow=jewel(mul(A,.38),H,6,[[-1,0],[-.85,.68],[.23,1],[1,0]]),bead=ball(B,white,8)
 const ring=(r,w,c)=>tube(mesh(),u=>around(u*T,r),w,c,72)
 function nucleus(r){
  part('Heart',ball(A,H),(_,q)=>pose(O,r*(1+.08*sin(2*q)),qy(q)))
  for(let j=0;j<3;j++)part('Corona',ring(r*1.24,.018,j===1?H:A),(_,q)=>pose(O,1,prod(qy(q),qx(j*PI/3+q))))
 }
 function dust(n,r,h,inner=.48){
  for(let j=0;j<n;j++){
   let b=rnd()*T,l=r*(inner+rnd()*(1-inner)),y=(rnd()-.5)*h,s=.011+.023*rnd(),v=j%2?-1:1
   part('Stardust',j%3?gem:spark,(_,q)=>pose(around(b+v*q,l,y+.06*sin(2*q+b)),mul([1,j%4?1.65:3.4,1],s*(.73+.27*sin(q*3+b))),qy(-q)))
  }
 }
 function rayset(n,r,pulse){
  const g=jewel(A,H,4)
  for(let j=0;j<n;j++){
   let a=rnd()*T,b=2*rnd()-1,d=around(a,sqrt(1-b*b),b),w=.012+.038*rnd(),l=r*(.55+.45*rnd()),shift=rnd()*.14,quat=orient(d)
   part('Spark',j%2?g:spark,(t,q)=>{
    let u=clamp((t-shift)/(1-shift)),k=sin(PI*u)**.6,dist=pulse?ease(u)*l:l*(1-u)**2
    return pose(mul(d,dist),[k*w,k*(.12+w*4),w*k],quat)
   })
  }
 }
 if(i===0){
  part('Singularity',ball(black,black,28),()=>pose(O,.81))
  for(let j=0;j<4;j++)part('Photon ring',ring(.84+.022*j,j===0?.022:.009,j%2?A:H),(_,q)=>pose(O,1,prod(qy(q),qx(1.55+.16*j))))
  for(let j=0;j<18;j++){
   let g=mesh(),r=.86+rnd()*1.07,a=rnd()*T,h=rnd()*.22-.11,b=rnd()*3+2
   tube(g,u=>around(a+u*b,r+.07*sin(5*u),h+.085*sin(a+6*u)),u=>.035*sin(PI*u)**.68,u=>mix(A,j%3===0?H:B,u),45)
   part('Accretion',g,(_,q)=>pose(O,1,prod(qz(.16),qy(q*(j%3+1)))))
  }
  dust(65,2.02,.45,.59)
 }else if(i===1){
  nucleus(.24)
  for(let j=0;j<5;j++){
   let fn=u=>around(j*T/5+u*4.52,.12+u*1.78,.15*sin(5*u+j)),g=tube(mesh(),fn,u=>.037*sin(PI*u),u=>mix(H,A,u),60)
   part('Spiral',g,(_,q)=>pose(O,1,qy(q)))
   for(let k=0;k<28;k++){
    let u=rnd(),p=add(fn(u),[rnd()*.33-.16,rnd()*.25-.125,rnd()*.33-.165]),s=.01+rnd()*.043
    part('Sun',k%4?gem:spark,(_,q)=>pose(rot(p,qy(q)),s*(1+.5*sin(q*3+u*27)),qy(q)))
   }
  }
  dust(45,2,.38)
 }else if(i===2){
  part('Eye',ball(black,A,24),(_,q)=>pose(O,.65,qy(q)))
  part('Slit',jewel(B,white),(_,q)=>pose([.18*sin(q),0,.64],[.11,.51,.1],qz(.18*sin(2*q))))
  for(let k of [-1,1])for(let j=0;j<7;j++){
   let g=tube(mesh(),u=>[3.65*(u-.5),k*sin(u*PI)*(.65+.068*j),.59*cos(PI*2*u+j*.85)],u=>.025*sin(u*PI),u=>mix(A,j%3?B:H,sin(PI*u)),54)
   part('Lid',g,(_,q)=>pose(O,[1,.92+.1*sin(2*q+j*.3),1],qx(.23*sin(q+j))))
  }
  for(let j=0;j<3;j++)part('Iris',ring(.69+j*.09,.013,j%2?A:H),(_,q)=>pose(O,1,prod(qx(1.57),qz(q+j*1.05))))
  dust(55,1.82,1.46)
 }else if(i===3){
  rayset(93,2.25,false)
  part('Flash',ball(A,H),t=>pose(O,.73*sin(PI*t)**6))
  for(let j=0;j<6;j++)part('Shock',ring(1,.018,j%2?H:B),t=>{let f=clamp((t-.31-j*.039)*1.75);return pose(O,2*sin(PI*f)**.75,prod(qx(j*.46),qz(t*3)))})
 }else if(i>=4&&i<=7){
  let head=[1.04,0,0]
  if(i!==7)part('Core',ball(A,H),(_,q)=>pose(head,i===6?[.48,.099,.099]:.252+.025*sin(4*q),qx(q*2)))
  if(i===6)for(let j=0;j<6;j++){
   let v=around(j*T/6,.19)
   part('Ice prism',snow,(_,q)=>pose(rot([.46,v[0],v[2]],qx(q)),[.095,1.14,.095],prod(qx(q),qz(-PI/2))))
  }
  const count=[13,3,6,6][i-4]
  for(let j=0;j<count;j++){
   let a=T*j/count,l=i===4?1.42+rnd()*1.66:2.78,b=i===7?.56:i===6?.20:i===4?.37:.48
   function trail(f){
    const k=a+f*(i===5?14:i===4?6:4.2),r=b*(i===7?(.92+.27*sin(f*5)):sin(PI*f)**.67)
    return [1.04-l*f+(i===7?.39*sin(a*3.5):0),r*cos(k),r*sin(k)]
   }
   let g=tube(mesh(),trail,u=>.056*(1-u)**.72,u=>mix(j%2?H:B,A,u),65)
   let angle=q=>qx(q*(i===4?1+j%2:2))
   part('Stream',g,(_,q)=>pose(O,1,angle(q)))
   if(i===7)part('Satellite',bead,(_,q)=>pose(rot(trail(0),angle(q)),.123))
  }
  if(i!==7)for(let j=0;j<3;j++)part('Bow',ring(.33+j*.1,.014,j===1?H:A),(_,q)=>pose([.94-.21*j,0,0],1,prod(qx(q+j*2),qz(1.38))))
  for(let j=0;j<44;j++){
   let a=rnd()*T,r=.21+rnd()*.57,phase=rnd(),s=rnd()*.028+.009
   part('Flecks',j%3?spark:gem,(t,q)=>{
    let f=fr(t*2+phase),w=s*sin(PI*f)
    return pose([1.25-f*3,.85*r*cos(a+q),.85*r*sin(a+q)],[w,(i===6?8:4)*w,w],qz(PI/2))
   })
  }
 }else if(i===8){
  nucleus(.47)
  for(let j=0;j<13;j++){
   let h=(j+.5)/6.5-1,d=around(j*2.4,sqrt(1-h*h),h),p=mul(d,1.6)
   let g=mesh(),pts=[mul(d,.33)]
   for(let k=1;k<17;k++)pts.push(add(mul(d,.33+k*.075),[rnd()*.24-.12,rnd()*.24-.12,rnd()*.24-.12]))
   pts.push(p)
   tube(g,u=>pts[round(u*17)],.018,j%3?H:B,17,5)
   for(let k=4;k<15;k+=5)tube(g,u=>add(pts[k],add(mul(d,u*.37),[.21*u,.06*sin(14*u),-.28*u])),.008,B,9,4)
   part('Lightning',g,(_,q)=>pose(O,1,prod(qy(q),Q(d,q*3+j))))
   part('Charge',bead,(_,q)=>pose(rot(p,qy(q)),.06+.042*cos(q*6+j)))
  }
  for(let j=0;j<3;j++)part('Field',ring(1.65,.009,A),(_,q)=>pose(O,1,prod(qy(q),qx(PI*j/3))))
 }else if(i===9){
  // Subdivide an icosahedron. Each facet is an independent beveled shield cell.
  let a=(1+sqrt(5))/2,vs=[]
  for(let x of [-1,1])for(let y of [-a,a])vs.push(unit([0,x,y]),unit([x,y,0]),unit([y,0,x]))
  let face=0
  function tile(v){
   let mid=unit(add(v[0],add(v[1],v[2]))),g=mesh(),points=v.map(x=>mul(mix(mid,x,.94),1.47))
   for(let j=0;j<3;j++)tube(g,u=>mix(points[j],points[(j+1)%3],u),.012,j%2?B:A,1,4)
   let b=vertex(g,mul(mid,1.48),mul(A,.09))
   for(let x of points)vertex(g,x,mul(B,.31))
   g.idx.push(b,b+1,b+2,b,b+2,b+3,b,b+3,b+1)
   let phase=mid[1]*4+mid[0]
   part('Facet',g,(_,q)=>pose(O,1+.09*max(0,sin(2*q+phase))**5,qy(q)))
   face++
  }
  for(let j=0;j<12;j++)for(let k=0;k<j;k++)for(let l=0;l<k;l++){
   let [a,b,d]=[vs[j],vs[k],vs[l]]
   if(min(dot(a,b),dot(a,d),dot(b,d))<.44)continue
   let p=unit(add(a,b)),q=unit(add(b,d)),r=unit(add(d,a))
   for(let v of [[a,p,r],[b,q,p],[d,r,q],[p,q,r]])tile(v)
  }
  for(let j=0;j<3;j++)part('Ward',ring(1.77,.015,H),(_,q)=>pose(O,1,prod(qy(q),qx(.63+j*1.1))))
  dust(39,1.97,1.1,.94)
 }else if(i===10||i===11){
  let pool=i===11,y=pool?-1.03:0
  function base(q){return pool?qy(q):prod(qz(.2),prod(qx(PI*.33),qy(q)))}
  for(let j=0;j<6;j++){
   let g=ring([.52,.56,1.2,1.32,1.61,1.66][j],j%2?.012:.02,j%3?B:H)
   part('Seal',g,(_,q)=>pose([0,y+.055*(j-2),0],1,base(q)))
  }
  let g=mesh()
  for(let j=0;j<36;j++){
   let a=j*T/36
   const p=(u,v)=>around(a+u*.038,1.46+v*.086)
   for(let [l,r] of [[[0,-1],[0,1]],[[0,1],[1,0]],[[0,0],[-1,j%2?1:-1]]])tube(g,u=>mix(p(...l),p(...r),u),.015,H,1,4)
  }
  part('Script',g,(_,q)=>pose([0,y,0],1,base(-q)))
  for(let j=0;j<8;j++){
   let a=j*T/8
   let g=tube(mesh(),u=>mix(around(a,1.24),around(a+3*PI/4,1.24),u),.012,j%2?B:H,1,5)
   part('Octagram',g,(_,q)=>pose([0,y,0],1,base(q)))
   part('Gem',snow,(_,q)=>pose(add([0,y,0],rot(around(a,1.67),base(q))),[.08,.27,.08],prod(base(q),orient(around(a)))))
  }
  if(pool){
   for(let j=0;j<5;j++){
    let g=tube(mesh(),u=>around(j*T/5+u*6,1.14-.92*u,2.48*u-1.04),u=>.03*(1-u),u=>mix(A,H,u))
    part('Invocation',g,(_,q)=>pose(O,1,qy(-q)))
   }
   for(let j=0;j<39;j++){
    let a=j*T/39,r=.4+rnd()*.95,d=rnd()
    part('Offering',spark,(t,q)=>{let f=fr(t*2+d),s=.035*sin(PI*f);return pose(around(a+q,r,2.52*f-1.03),[s,s*4,s])})
   }
   part('Focus',snow,(_,q)=>pose([0,.51+.22*sin(2*q),0],[.24,.57,.24],qy(q*2)))
  }else{
   nucleus(.31)
   for(let j=0;j<4;j++)part('Meridian',ring(.94,.017,j%2?H:B),(_,q)=>pose(O,1,prod(qy(q*2),qx(j*PI/4+q))))
  }
 }else if(i===12||i===13){
  let tornado=i===13
  for(let j=0;j<14;j++){
   let a=T*j/14,R=.42+rnd()*.32,h=tornado?2.94:1.28+rnd()*1.6
   let g=tube(mesh(),u=>around(a+u*(tornado?9:3.1),tornado?.13+R*u*1.91:R*sin(PI*u)**.8,h*u-1.34),u=>tornado?.058*sin(PI*u):.136*(1-u)**.67,u=>mix(j%3?H:B,A,u),50)
   part('Flame',g,(_,q)=>pose([0,.08*sin(q*2+j),0],[1,.96+.073*sin(3*q+j),1],qy(q*(j%3===0?3:2))))
  }
  if(!tornado){
   part('Coal',ball(A,H),(_,q)=>pose([0,-.62,0],[.37,.61+.08*sin(q*3),.37]))
   for(let k of [-1,1])for(let j=0;j<10;j++){
    let f=j/9
    let g=tube(mesh(),u=>[k*(u*(1.86-.85*f)),.32*sin(u*PI)+u*(1.04-1.46*f)-.47,.31*u*sin(f*5)],u=>.078*sin(PI*u),u=>mix(B,j%3?A:H,u),20)
    part('Feather',g,(_,q)=>pose(O,1,qz(k*.22*sin(2*q))))
   }
  }
  for(let j=0;j<61;j++){
   let a=rnd()*T,r=.42+rnd()*.95,d=rnd()
   part('Ember',j%2?gem:spark,(t,q)=>{let f=fr(2*t+d),s=.029*sin(PI*f);return pose(around(a+q*2,tornado?r*(.36+f):r,3.33*f-1.57),[s,s*2.7,s],qz(cos(q+a)*.57))})
  }
 }else if(i===14){
  let shard=jewel(mul(A,.29),B,5,[[-1,0],[-.79,.7],[.37,1],[1,0]])
  for(let j=0;j<23;j++){
   let a=T*j/13,d=around(a,j<13?.88:.34,1),r=.22+rnd()*.13,h=(j<13?.77:1.08)+rnd()*.42,k=rnd()*.23
   part('Crystal',shard,t=>{
    let e=ease((t-k)*4)*(1-clamp((t-.65)*2.86)**2),l=h*e
    return pose(add([0,-1.03,0],mul(unit(d),l*.75)),[r*e,l,r*e],prod(orient(d),qy(a)))
   })
  }
  for(let j=0;j<3;j++)part('Rime',ring(1,.02,j===1?H:B),t=>pose([0,-.96+.15*j,0],(1.97-.2*j)*ease(t*2)*clamp((1-t)*4)))
  rayset(46,2,true)
 }else if(i===16){
  // Fault Line: centered at the floor contact. Y is vertical.
  const decay=t=>1-clamp(t),envelope=t=>ease(25*t)*decay(t)
  const crust=mix(black,A,.36)
  // The front advances while its individual curved segments cool and narrow.
  for(let j=0;j<24;j++){
   let a=j*T/24,half=PI/24,g=mesh()
   tube(g,u=>{let b=(2*u-1)*half;return [cos(b)-1,0,sin(b)]},.0105,u=>mix(B,H,.61*sin(PI*u)),5,5)
   part('Seismic front',g,t=>{
    let r=2.10*ease(t),e=clamp((1-t)*1.48),width=r*e
    return pose(around(a,r,.024),[width,width,r],qy(-a))
   })
  }
  for(let j=0;j<10;j++){
   const a=T*j/10,delay=.012*rnd(),length=1.78+.28*rnd(),g=mesh()
   let pts=Array.from({length:14},(_,k)=>{
    let f=k/13,b=.09*sin(23*f+j)
    return around(b,length*f,.012)
   })
   function vein(v,w){
    for(let k=0;k<v.length-1;k++){
     let f=k/(v.length-1)
     tube(g,u=>mix(v[k],v[k+1],u),u=>w*(1-.85*(k+u)/(v.length-1)),u=>mix(H,B,(k+u)/(v.length-1)),1,4)
     if(k)tube(g,u=>add(v[k],[0,w*(1-f)*(u-.5),0]),w*(1-.83*f),B,1,5)
    }
   }
   vein(pts,.025)
   for(let k of [5,9]){
    let d=pts[k],v=[d],side=(k===5?1:-1)*(j%2?1:-1)
    for(let m=1;m<=4;m++)v.push(add(d,[.095*m,0,side*(m*.079+.042*sin(j+m*4))]))
    vein(v,.012)
   }
   part('Fissure',g,t=>{
    let u=clamp((t-delay)/(1-delay)),r=ease(u),e=1-u
    return pose([0,.015,0],[r,ease(13*u)*e,r*clamp(e*4)],qy(-a))
   })
  }
  // Eruption of hot streaks, fanning out in all azimuths.
  let plume=jewel(white,B,5,[[-1,0],[-.41,1],[.18,.42],[1,0]])
  for(let j=0;j<22;j++){
   let a=j*2.39996,tilt=.12+rnd()*.98,l=.74+rnd()*1.29,d=around(a,sin(tilt),cos(tilt))
   let w=j%3?.043:.102
   part('Rupture',j%2?plume:gem,t=>{
    let r=l*ease(t)*clamp((1-t)*2.3),s=w*ease(t*24)*(1-t)**2
    return pose(mul(d,.52*r),[s,.5*r,s],orient(d))
   })
  }
  // Fractured rock and hot splinters with independent ballistic flight.
  const basalt=jewel(crust,H,4,[[-1,0],[-.54,.78],[.24,1],[1,0]])
  for(let j=0;j<98;j++){
   let start=.106*rnd(),a=rnd()*T,reach=.59+rnd()*1.56,peak=.32+rnd()*1.65
   let life=min(1-start,.36+.48*sqrt(peak/2)+rnd()*.125),s=.037+rnd()**2*.181
   let axis=unit([rnd()-.5,rnd()-.5,rnd()-.5]),spin=(rnd()-.5)*10
   part('Ejecta',j%5===0?basalt:j%3?spark:gem,t=>{
    let f=clamp((t-start)/life),rise=4*peak*f*(1-f)
    let d=around(a,reach*(1.9-1.8*f),4*peak*(1-2*f)),p=around(a,reach*f*(1.9-.9*f),rise+.022)
    let r=s*ease(f*9)*pow(1-f,.86)
    return pose(p,[.34*r,r,.21*r],prod(Q(axis,spin*f),orient(d)))
   })
  }
  // Brief four-point flare and a low streak of heat just above the floor.
  part('Core',ball(H,white,20),t=>{let f=.49*ease(27*t)*(1-t)**4;return pose([0,.34*f+.016,0],[f*1.25,.55*f,f*1.25])})
  for(let j=0;j<4;j++){
   let a=j*PI/2+.17,v=around(a,1,.12)
   part('Flare',plume,t=>{
    let f=1.85*ease(27*t)*(1-t)**4
    return pose(mul(v,f*.48),[f*.18,f*.56,f*.19],orient(v))
   })
  }
  part('Heat',spark,t=>{let k=envelope(t);return pose([0,.047,0],[.041*k,2.26*k,.046*k],qz(PI/2))})
 }else if(i>=17){
  // The expansion uses the same glTF tracks as the original 17 effects.
  const id=i-17, v=id%10, dark=mix(black,A,.29),mid=mix(A,B,.65),soft=mix(B,H,.56),r=rnd,
   each=(n,cb)=>{for(let j=0;j<n;j++)cb(T*j/n,j,j/n)}, arc=(a,l=1,z=0)=>[l*cos(a),l*sin(a),z],
   tilt=(x,y,z)=>prod(qz(z),prod(qy(y),qx(x))),spin=(a,x=0)=>prod(qy(-a),qz(x)),
   U=(p,s,q)=>pose(p,s,q),bell=f=>sin(PI*clamp(f)),env=(t,start=0,end=1)=>bell((t-start)/(end-start))**.64,
   sweep=(t,d=0,len=.65)=>ease((t-d)/len),curve=(fn,w=.02,c=B,n=36)=>tube(mesh(),fn,w,c,n,5),
   line=(g,a,b,w=.018,c=H)=>tube(g,u=>mix(a,b,u),w,c,1,5),
   light=u=>mix(A,H,u),hot=u=>mix(A,H,bell(u)**.7),thin=u=>.03*bell(u),
   sphere=(a,b)=>ball(a,b,12),orb=sphere(A,H),darkOrb=sphere(black,dark),hotOrb=sphere(B,white),
   shard=jewel(A,H,5,[[-1,0],[-.65,.62],[.19,1],[1,0]]),
   rod=jewel(A,H,6,[[-1,0],[-.99,1],[.98,1],[1,0]]),
   chip=jewel(dark,B,5,[[-1,0],[-.66,.78],[.56,1],[1,0]]),
   flake=jewel(B,H,4),plume=jewel(A,H,5,[[-1,0],[.6,1],[1,0]]),
   vec=()=>{let h=r()*2-1;return around(T*r(),sqrt(1-h*h),h)}
  function put(name,g,fn){part(name,g,(t,q)=>{
    const k=fn(t,q)
    if(!item.loop){let e=clamp(t*18)*clamp((1-t)*12);k[1]=k[1].map(x=>max(.00001,e*x))}
    return k
  })}
  function surface(m,n,fn,color){
   let g=mesh()
   for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
    let u=j/m,f=k/n,h=vertex(g,fn(u,f),color(u,f))
    if(j&&k)g.idx.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
   }
   return g
  }
  function combine(g,h,pos=O,s=1,q=I){
   let base=g.pos.length/3
   for(let j=0;j<h.pos.length;j+=3){
    let p=h.pos.slice(j,j+3)
    vertex(g,add(pos,rot(p.map((x,i)=>x*(typeof s==='number'?s:s[i])),q)),h.col.slice(j,j+3))
   }
   for(let x of h.idx)g.idx.push(x+base)
   return g
  }
  function box(c1=dark,c2=B){
   let g=mesh()
   for(let h of [-1,1])for(let j=0;j<4;j++)vertex(g,around((j+.5)*PI/2,Math.SQRT2,h),mul(h===1?c2:c1,j%2?1:.73))
   strip(g,0,4,4);g.idx.push(0,1,2,2,3,0,4,6,5,6,4,7);return g
  }
  const cube=box(),glowbox=box(A,H)
  function hoop(n=6,R=1,w=.019,C=B,star=1){
   let g=mesh()
   each(n,(a,j)=>line(g,around(a,R),around(a+T*star/n,R),w,j%2?C:mix(H,C,.58)))
   return g
  }
  function dial(R,n,solid=false){
   let g=ring(R,.016,B);combine(g,ring(R*.83,.009,H))
   each(n,(a,j)=>{
    let p=(u,z)=>around(a+u*T/n,z*R)
    line(g,p(0,.85),p(0,.98),.012,j%2?H:B)
    if(solid)line(g,p(.17,.94),p(.82,.94),.028,j%3?A:B)
    else {line(g,p(0,.98),p(.23,.9),.009,H);line(g,p(.23,.9),p(.39,.96),.009,B)}
    if(j%4===0)combine(g,gem,p(0,1.03),[.056,.14,.056],orient(around(a)))
   });return g
  }
  function leaf(l=1,w=.2,h=.2,c=B){
   return surface(12,4,(u,f)=>[l*u,h*sin(PI*u)+.16*abs(f-.5)*sin(PI*u),w*(f*2-1)*bell(u)**.83],(u,f)=>mix(mix(dark,c,u),H,(f===.5?.55:.18)*u+.24*bell(u)))
  }
  function particles(N,R,h,mode=0,geo=spark,sz=.04){
   each(N,(a,j)=>{
    let b=r()*T,d=(.36+.64*r())*R,phase=r(),s=sz*(.34+.8*r()),rate=j%3===0?2:1
    put('Mote',geo,(t,q)=>{
     let u=fr(t*rate+phase),w=s*bell(u),p=around(a+q,d,h*sin(q+b))
     if(mode===1||mode===2)p=around(a+.23*sin(q+b),d,(mode===1?1:-1)*h*(2*u-1))
     if(mode===3)p=around(a+q,d*(1-u),h*sin(PI*u))
     return U(p,[w,w*(mode===2?4:1.64),w],qy(q+b))
    })
   })
  }
  function burst(n,R,up=0,start=0,size=.074,gravity=0,g=gem,center=O){
   each(n,(a,j)=>{
    let p=vec(),l=R*(.41+.59*r()),d=start+r()*.136,s=size*(.37+.78*r()),spin=r()*9-4.5,axis=vec()
    if(up)p=around(a,r()*.67+.32,up*(.18+.82*r()))
    put('Scatter',j%4?g:spark,t=>{
     let f=clamp((t-d)/(1-d)),k=s*bell(f)**.62
     let x=add(mul(p,l*ease(f*.92)),[0,gravity*f*f,0])
     return U(add(x,center),[k,k*(2.5-f),k*.7],prod(Q(axis,spin*f),orient(p)))
    })
   })
  }
  function ripple(n,R,y,vertical=false,delay=0){
   each(n,(a,j)=>{
    put('Wave',ring(1,.014,j%2?A:H),t=>{
     let f=clamp((t-delay-.095*j)/(.98-delay-.095*j)),s=R*ease(f)*clamp((1-f)*3.4)
     return U([0,y+j*.079,0],s,vertical?qx(PI/2):I)
    })
   })
  }
  function ribbon(fn,w=.16,c=H,n=44){
   const g=surface(n,3,(u,f)=>add(fn(u),mul([.15*sin(u*PI),1,.5*cos(T*u)],w*(2*f-1)*bell(u)**.66)),(u,f)=>mix(A,c,u*(1-f*.68)))
   return tube(g,fn,u=>.012*bell(u),u=>mix(B,H,u),n,4)
  }
  function bolt(a,b,amount=.17,N=12){
   let g=mesh(),p=a
   for(let j=1;j<=N;j++){
    let v=add(mix(a,b,j/N),mul(vec(),j===N?0:amount*r()))
    line(g,p,v,.023*(1-.56*j/N),j%3?H:B)
    if(j%4===1)line(g,p,add(v,mul(vec(),amount*1.8)),.009,B)
    p=v
   }return g
  }
  function pathDots(n,fn,geo=bead,size=.052){
   each(n,(a,j,k)=>put('Wake',geo,t=>{let f=fr(t+k);return U(fn(f),size*(.28+.72*bell(f)),orient(sub(fn(f+.001),fn(f))))}))
  }
  function heart(rad=.25){put('Light',orb,(t,q)=>U(O,rad*(1+.12*sin(q*2)),qz(q)))}
  function starburst(N,R){
   each(N,(a,j)=>put('Corona',j%3?gem:spark,(t,q)=>U(arc(a+q,R*.62),[.055,R*(.17+.18*(j%2)+.072*sin(3*q+j)),.055],qz(a+q-PI/2))))
  }
  const face=qx(PI/2)
  switch(id){
  // Gates & glyphs
  case 0:{
   put('Vault',dial(1.44,36),(_,q)=>U([0,-.21,0],1,prod(qz(q),face)))
   for(let k of [-1,1]){
    let g=mesh()
    for(let j=0;j<3;j++)tube(g,u=>[k*(1-u**3)*(.84+j*.17),-1.42+u*3.15-j*.11,j*.09],.031,j===1?H:B,28)
    for(let j=0;j<7;j++){let x=k*(j+.5)*.124;line(g,[x,-1.42,0],[x,1.42-.93*(j/7)**2,0],.017,j%2?H:A)}
    put('Gothic arch',g,(_,q)=>U([k*.25*(1-cos(q)),0,0],1,qy(k*.41*sin(q))))
   }
   particles(40,.88,1.41,1);heart()
  }break
  case 1:{
   for(let k of [-1,1]){
    let g=bolt([0,-1.8,0],[0,1.8,0],.23,25)
    put('Tear',g,t=>U([k*.39*env(t),0,0],[env(t),env(t),1],qy(k*t*4)))
    each(22,(a,j)=>put('Seam',j%2?plume:gem,t=>{let f=env(t,.01+j*.012,.78+j*.01);return U([k*.61*f,(j-11)*.145,.2*sin(a*3)], [.062*f,.4*f,.045*f],qz(k*1.21))}))
   }burst(34,1.8)
  }break
  case 2:{
   put('Lens',dial(1.7,40,true),(_,q)=>U(O,1,prod(qz(q),face)))
   each(12,(a,j)=>{
    let g=surface(9,4,(u,f)=>arc(.64*u+.42*f,1.54-1.4*u,.28*u+.094*f),(u,f)=>mix(dark,f===0?H:B,.18+.82*u))
    put('Iris blade',g,(_,q)=>{let b=a+q,k=.74*(1-cos(q));return U(sub(arc(b,1.52),arc(b+k,1.52)),1,qz(b+k))})
   });heart(.19)
  }break
  case 3:{
   for(let k of [-1,1]){
    put('Mirror',dial(1.32,28),(_,q)=>U([0,k*(1+.14*sin(q)),0],1,qy(k*q)))
    each(6,a=>put('Reflection',curve(u=>around(a+u*2,.2+u,k*u),thin,hot),(_,q)=>U(O,1,qy(k*q))))
   }particles(42,1.08,1,0);heart()
  }break
  case 4:{
   for(let k of [-1,1]){
    put('End cap',dial(1.02,24,true),(_,q)=>U(rot([0,1.31*k,0],qz(q)),1,prod(qz(q),qy(q*k))))
    each(12,a=>put('Glass rib',curve(u=>around(a+u*.72,.092+.91*u**1.58,1.31*u*k),.015,light),(_,q)=>U(O,1,qz(q))))
   }
   each(57,(a,j,f)=>put('Sand',flake,(t,q)=>{let u=fr(f+3*t),y=1.2-2.4*u;return U(rot(around(a,.45*y*y,y),qz(q)),.055*bell(u)**.42,qz(q))}))
  }break
  case 5:{
   ripple(3,1.73,-1.23)
   each(24,(a,j)=>put('Transport',j%3?rod:plume,t=>{let e=env(t,j%4*.057,.93);return U(around(a+3*t,1.15*(1-e*.5),.28*e-1.13*(1-e)),[.042*e,e*(1.12+.41*cos(3*a)),.042*e])}))
   put('Lift',dial(1.25,28),t=>U([0,-1.27+2.67*t,0],env(t),qy(t*5)));burst(39,1.52,1)
  }break
  case 6:{
   each(28,(a,j,f)=>put('Step',j%4?cube:glowbox,(t,q)=>{let u=fr(t+f);return U(around(2*T*u,1.01,3*u-1.5),mul([.51,.045,.23],clamp(7*bell(u))),qy(-2*T*u))}))
   put('Spine',curve(u=>around(u*2*T,1.49,3*u-1.5),thin,hot),(_,q)=>U(O,1,qy(q)))
   particles(26,.6,1.53,1)
  }break
  case 7:{
   each(30,(a,j)=>put('Link',ring(1,.151,j%2?B:H),(_,q)=>U(arc(a+q,1.36,.21*sin(a*3+2*q)),[.158,.135,.27],prod(qz(a+q),qx(j%2?.27:1.53)))))
   each(5,a=>put('Lock',curve(u=>arc(a+u*3,.22+u,.38*sin(u*PI)),thin,light),(_,q)=>U(O,1,qz(-q))))
   put('Void',darkOrb,(_,q)=>U(O,.46+.09*sin(q)))
  }break
  case 8:{
   each(10,(a,j,f)=>put('Triad',hoop(3,1,.027,j%2?H:A),(t,q)=>{let u=fr(f+t);return U([0,0,u*3-1.5],.31+1.38*bell(u),prod(qz(a+q),face))}))
   pathDots(28,t=>arc(T*3*t,.57,1.31*sin(T*t)))
  }break
  case 9:{
   put('Cipher',dial(1.58,32),t=>U(O,env(t)**.5,prod(qz(T*t),face)))
   put('Key',hoop(7,1.23,.03,H,3),t=>U(O,env(t),prod(qz(-2*T*t),face)))
   each(7,a=>put('Tooth',snow,t=>U(arc(a,.22+1.5*abs(cos(t*PI)),.4*sin(2*a+T*t)),[.13,.55,.13],qz(a-1.57))))
   burst(39,1.9,0,.43);heart(.36)
  }break
  // Elemental forces
  case 10:{
   each(14,(a,j)=>{
    const l=2.34+r()*.97,g=curve(u=>[u*l-1.62,u*(.45+.27*sin(5*u))*cos(a+u*4),.72*u*sin(a+u*4)],u=>.16*bell(u)**.54,u=>mix(H,j%3?A:B,u))
    put('Flare',g,t=>U([1.64*(env(t)-1),0,0],[env(t),env(t),env(t)],qx(4*t+j%2)))
   })
   each(37,(a,j,f)=>put('Spark',spark,t=>{let u=clamp(t*1.6-f*.58);return U([3.6*u-1.8,.84*u*sin(a),.82*u*cos(a)],mul([.016,.21,.016],bell(u)),qz(PI*.5))}))
  }break
  case 11:{
   each(19,(a,j)=>{
    let l=.48+r()*.54
    put('Basalt',chip,(_,q)=>U(around(a,1.08,-.88),[.43,l+.12*cos(2*q+j),.34],spin(a,-.58)))
   })
   each(44,(a,j,f)=>put('Lava',j%3?gem:bead,(t,q)=>{let u=fr(2*t+17.71*f);return U(around(a,1.56*u,7.9*u*(1-u)-.55),.077*bell(u),qx(q*2))}))
   put('Molten pool',orb,(_,q)=>U([0,-.53,0],[.99,.19+.1*sin(q*3),.99]))
  }break
  case 12:{
   each(7,(a,j)=>{
    let v=vec(),g=bolt(mul(v,-1.27),mul(v,1.27),.48,23)
    put('Discharge',g,(_,q)=>U(O,.96+.18*sin(6*q+j),prod(qy(q),Q(v,q*3))))
    for(let k of [-1,1])put('Pole',gem,(_,q)=>U(rot(mul(v,k*1.27*(.96+.18*sin(6*q+j))),qy(q)),.128,qz(3*q)))
   })
   heart(.34);dust(28,1.66,1.67)
  }break
  case 13:{
   let g=bolt([0,1.85,0],[0,-1.02,0],.34,18)
   each(7,(a,j)=>combine(g,bolt([0,1.2-j*.18,0],around(a,1.22,-1),.18,12)))
   put('Thunder',g,t=>U(O,[.9+.1*cos(64*t),1,1],qy(.11*sin(t*54))))
   ripple(3,1.65,-1);burst(45,1.7,.5,.17,.057,-.86)
  }break
  case 14:{
   put('Monolith',snow,t=>U([0,.44*env(t)-.53,0],[.46,1.7*env(t),.46],qy(t*2)))
   each(8,(a,j)=>put('Satellite',snow,t=>{let y=env(t,.13+j*.02);return U(around(a,.86,-.8+.58*y),[.19,.94*y,.21],spin(a,-.55))}))
   each(3,a=>put('Glint',curve(u=>around(a+u*5,.61,u*2.9-1.31),thin,H),t=>U(O,env(t),qy(6*t))))
  }break
  case 15:{
   each(36,(a,j,f)=>{
    let g=mesh(),d=.5+r()*1.13
    each(6,b=>{line(g,O,around(b),.056,H);for(let s of [-1,1])line(g,around(b,.53),around(b+s*.46,.85),.037,B)})
    put('Snow star',g,(t,q)=>{let u=fr(17.71*f+t);return U(around(a+q,d,3.12*(.5-u)),(.08+.113*bell(u))*bell(u)**.4,tilt(a+q,q,a))})
   });particles(55,1.65,1.6,2,flake,.025)
  }break
  case 16:{
   each(25,(a,j,f)=>{
    let s=.31-.145*f
    put('Spine',chip,t=>{let u=clamp((t-f*.41)*1.7),b=PI*(1-u);return U([1.75*cos(b),2.19*sin(b)-.92,.54*sin(a+5*t)],mul([s,s*1.57,s],env(u)**.56),qz(b))})
    put('Seam',spark,t=>{let u=clamp((t-f*.41)*1.7),b=PI*(1-u);return U([2*cos(b),2.42*sin(b)-.92,.54*sin(a+5*t)],mul([s*.32,s*1.6,s*.42],env(u)),qz(b-1.56))})
   });ripple(2,1.8,-1.12)
  }break
  case 17:{
   each(31,(a,j,f)=>{
    let R=r()*.7+.1,w=r()*.28+.18,b=ball(dark,j%3?B:H,8)
    put('Puff',b,(t,q)=>{let u=fr(t+17.71*f);return U(around(q+a,R*(.35+u),3*u-1.47),w*bell(u)**.67,tilt(a,q,q*2))})
   })
   particles(42,1.45,1.54,1);put('Pool',ring(1,.034,B),(_,q)=>U([0,-1.41,0],1+.1*sin(3*q)))
  }break
  case 18:{
   put('Sun',orb,t=>U(O,.77+.21*sin(T*t*2),qx(t*3)))
   each(18,(a,j)=>{
    let v=.44+r()*.68
    put('Prominence',curve(u=>around(a+u*.93,.75+v*bell(u),.44*cos(u*PI*2+a)),u=>.044*bell(u)**.5,hot),t=>U(O,.53+.58*env(t,.1*(j%3)),prod(qy(t*3),qx(a))))
   });burst(48,2.1,0,.21,.035)
  }break
  case 19:{
   each(38,(a,j,f)=>{
    let fn=q=>[3.4*f-1.7,(.15+f)*sin(q*2-a*1.75),.81*cos(q*2-a*1.75)*f]
    put('Arc bead',j%4?gem:hotOrb,(_,q)=>U(fn(q),[.13-.08*f,.19-.09*f,.107-.055*f],qz(a+q*2)))
   })
   for(let k of [-1,1])put('Arc',curve(u=>[3.4*u-1.7,(.15+u)*sin(-T*u*1.75),u*cos(-T*u*1.75)+k*.13],thin,H,80),(_,q)=>U(O,1,qx(-2*q)))
  }break
  // Tides and weather
  case 20:{
   each(19,(a,j)=>{
    let h=.8+1.18*r(),R=.98+.92*r()
    put('Splash',curve(u=>around(a+.09*sin(PI*u),R*u,h*bell(u)),u=>.11*(1-u)**1.2,light),t=>U([0,-.88,0],[ease(t*1.6),env(t),ease(t*1.6)]))
    put('Droplet',bead,t=>U(around(a,R*t,4*h*t*(1-t)-.88),.078*env(t)))
   });ripple(3,1.92,-.91)
  }break
  case 21:{
   each(11,(a,j)=>put('Current',ribbon(u=>around(a+u*6.1,.12+u*1.64,1.7*sqrt(u)-1.34),.27,j%3?B:H,57),(_,q)=>U(O,1+.05*cos(q*3+j),qy(q*2))))
   each(48,(a,j,f)=>put('Foam',bead,(t,q)=>{let u=fr(17.71*f-t*2);return U(around(q+a,.1+1.7*u,1.63*sqrt(u)-1.18),.047*bell(u))}))
  }break
  case 22:{
   each(14,(a,j)=>{let l=r()*.35+.32;put('Cloud',ball(black,j%3?A:mid,10),(_,q)=>U(around(a,.91,.94+.093*sin(q+a)),[l*1.3,l*.76,l],qy(q)))})
   each(4,(a,j)=>put('Strike',bolt(around(a,.56,.79),around(a,1.07,-1.41),.31,17),(_,q)=>U(O,.52+.48*sin(q*3+a),qy(.15*cos(q*7)))))
   particles(43,1.03,.87,2,flake,.019)
  }break
  case 23:{
   each(58,(a,j,f)=>{
    let P=around(a,sqrt(r())*1.53,-1.19)
    put('Rain',plume,t=>{let u=fr(17.71*f+2*t);return U(add(P,[.53*(u-1),2.74*(1-u),0]),mul([.016,.19,.016],bell(u)**.4),qz(.19))})
    if(j%3===0)put('Ripple',ring(1,.05,B),t=>U(P,.27*env(fr(17.71*f+2*t),0,.43)))
   })
  }break
  case 24:{
   each(12,(a,j)=>{
    let p=u=>around(a+u*.68,1.6*u,2.43*4*u*(1-u)-1.2)
    put('Stream',curve(p,u=>.037+.016*sin(PI*u),u=>mix(A,j%2?H:B,bell(u))),(_,q)=>U(O,[1,.94+.087*sin(q+a),1],qy(q)))
    for(let k=0;k<3;k++)put('Pearl',bead,(t,q)=>U(rot(p(fr(2*t+k/3)),qy(q)),.072*bell(fr(2*t+k/3))))
   });put('Basin',ring(1.7,.024,H),()=>U([0,-1.24,0]))
  }break
  case 25:{
   each(24,(a,j,f)=>{
    let x=f*3.17-1.58,g=curve(u=>[.092*sin(7*u),-cos(u*4.66)*1.11,sin(u*4.66)*.94],u=>.103-.063*u,u=>mix(A,H,u**3))
    put('Breaker',g,t=>U([x,-.33,.29*sin(a+T*t)],env(t)**.6,qx(.27+1.9*t+.14*sin(a*2))))
    const h=r()*.45,w=.04+r()*.058
    put('Spray',bead,t=>{
     const theta=.27+1.9*t+.14*sin(a*2),k=env(t)**.6,P=add([x,-.33,.29*sin(a+T*t)],rot(mul([.06,.058,-.94],k),qx(theta)))
     return U(add(P,[.09*cos(a*6)*k,h*env(t,.29),h*.61*sin(a*7)*k]),w*k)
    })
   })
  }break
  case 26:{
   each(53,(a,j,f)=>{
    let g=curve(u=>[.1*sin(PI*u),u*2-1,0],u=>.057*bell(u)**.6,u=>mix(j%3?B:H,dark,u))
    put('Veil',g,(_,q)=>U([f*3.46-1.73,.31*sin(2*a+q),.83*sin(a*1.63+q)],[1,.91+.37*cos(3*a+2*q),1],qz(.21*sin(a+q))))
   });dust(42,1.77,2.29)
  }break
  case 27:{
   put('Equator',dial(1.19,32,true),(_,q)=>U([0,-1.09,0],1,qy(q)))
   each(8,a=>put('Glass',curve(u=>[1.67*cos(a)*sin(2.28*u),1.67*cos(2.28*u),1.67*sin(a)*sin(2.28*u)],.011,B),(_,q)=>U(O,1,qy(q))))
   each(5,(a,j)=>put('Pine',jewel(dark,H,7,[[-1,0],[-.98,1],[1,0]]),()=>U(around(a,.51,-.41),[.38,.57+j*.042,.38])))
   particles(56,1.09,1.08,2,flake,.022)
  }break
  case 28:{
   each(15,(a,j,f)=>put('Dune',ring(1,.017,j%3?B:A),(_,q)=>U([.31*sin(q+a),f*3-1.44,.28*cos(a+q)],.26+f*.92,qz(.24*cos(a+q)))))
   each(73,(a,j,f)=>put('Grain',chip,(t,q)=>{let u=fr(17.71*f+t);return U(around(a+q*3,.23+1.36*u,u*3-1.43),.094*bell(u),qx(4*q+a))}))
  }break
  case 29:{
   each(19,(a,j,f)=>{
    let R=.24+r()*.99,S=.11+r()*.28,g=ring(1,.029,B)
    combine(g,ring(1,.032,A),O,1,face);combine(g,bead,[.47,.83,.18],.13)
    put('Bubble',g,(t,q)=>{let u=fr(t+17.71*f);return U(around(a+q,R*sqrt(u),3.26*u-1.63),S*bell(u)**.6,tilt(q*2,a,q))})
   });particles(40,.74,1.64,1,flake,.024)
  }break
  // Living magic
  case 30:{
   each(24,(a,j)=>{
    let k=floor(j/8),b=j*2.4
    put('Petal',leaf(1.8-.27*k,.59-.1*k,.31,j%2?H:B),(_,q)=>U([0,-.55+.14*k,0],1,spin(b+q,.53+k*.33+.47*cos(q+k*.78))))
   });particles(32,1.6,.89,1);heart(.32)
  }break
  case 31:{
   for(let k of [-1,1]){
    let g=mesh()
    for(let h=0;h<2;h++){
     let fn=(u,f)=>[k*u*(h?1.1:1.55),u*(h?-1.12:1.13)+(f-.5)*1.15*bell(u)**.68,.12*sin(u*PI)]
     combine(g,surface(16,7,fn,(u,f)=>mix(dark,h?A:B,bell(u)*(.58+.4*bell(f)))))
     each(5,(a,j)=>tube(g,u=>fn(u,j/4),.017,j%2?B:H,18,4))
     combine(g,bead,fn(.68,.48),.112)
    }
    put('Wing',g,(_,q)=>U([0,.21*sin(2*q),0],1,qy(k*.94*sin(3*q))))
   }
   put('Body',gem,(_,q)=>U([0,.21*sin(2*q),0],[.123,.72,.13]))
   dust(25,1.67,2.17)
  }break
  case 32:{
   let cap=surface(13,36,(u,f)=>around(T*f,1.02*sin(u*1.96),1.41*cos(u*1.8)+.063*cos(f*T*9)*u),(u,f)=>mix(mul(A,.29),H,.28+.62*u**4+.09*cos(f*T*9)))
   put('Bell',cap,(_,q)=>U([0,.2+.11*sin(2*q),0],[1+.115*cos(2*q),.84-.11*cos(2*q),1+.115*cos(2*q)],qy(q)))
   each(15,(a,j)=>{
    let l=1.1+r()*.68
    put('Tendril',curve(u=>around(a+u*1.6,.7-.43*u+.16*sin(10*u+j),-u*l),u=>.036*(1-u*.87),u=>mix(B,H,u),40),(_,q)=>U([0,.08+.14*sin(2*q),0],[1,.9+.13*sin(q+j),1],qy(q+.28*sin(q*3+j))))
   });particles(24,1.48,1.54,1)
  }break
  case 33:{
   let g=mesh()
   tube(g,u=>[.11*sin(u*6),2.43*u-1.58,.13*cos(u*6)],u=>.21*(1-u)**.68,light)
   each(11,(a,j)=>{
    let h=j/11,pt=u=>around(a,u*(1.36-.7*h),h*1.53-.93+.78*u+.57*u**3)
    tube(g,pt,u=>.087*(1-u)**.68,light,18)
    for(let k of [-1,1]){
     let p=pt(.55),d=around(a+.86*k,.62,.66)
     line(g,p,add(p,d),.032,B)
     for(let z=0;z<3;z++)combine(g,leaf(.42,.18,.13,j%3?B:H),add(p,mul(d,.56+.21*z)),1,spin(a+k*(.3+.73*z),.57))
    }
    tube(g,u=>around(a+.36*u,1.03*u,-1.29-.33*sqrt(u)),u=>.112*(1-u),A,9)
   });put('Boughs',g,(_,q)=>U(O,1,qy(.16*sin(q))));particles(45,1.35,1.42,1,gem,.064)
  }break
  case 34:{
   each(3,a=>put('Vine',curve(u=>around(a+9*u,.68,3*u),u=>.077-.052*u,light,56),t=>U([0,-1.46,0],[1,ease(t),1],qy(-t*2))))
   each(39,(a,j,f)=>{
    let b=9*f+j%3*T/3
    put('Bud',leaf(.84,.21,.23,j%3?B:H),t=>U(around(b+t*2,.67,-1.46+3*f*ease(t)),sweep(t,f*.54,.25),spin(b+t*2,.6)))
   })
  }break
  case 35:{
   put('Stem',curve(u=>[.13*sin(PI*u),u*1.99-1.69,0],.035,B),()=>U())
   each(48,(a,j)=>{
    let d=vec(),g=mesh()
    line(g,O,[0,.67,0],.011,B)
    each(6,b=>line(g,[0,.58,0],around(b,.15,.77),.009,H))
    let wait=r()*.47
    put('Seed',g,t=>{let f=sweep(t,wait,.91);return U(add([.69*f,.31,0],mul(d,f*1.45)),1-.4*f,prod(qz(f),orient(d)))})
   })
  }break
  case 36:{
   for(let k of [-1,1])each(16,(a,j,f)=>{
    let g=leaf(1.24-.96*f,.155,.24,j%3?B:H)
    put('Fin',g,(_,q)=>U([k*f*1.64,.43*sin(q*2-f*4)*(f+.48),.32*f],1,prod(qy(PI/2),qz(.15*sin(q+a)))))
   })
   put('Body',shard,(_,q)=>U([0,.22*sin(q*2),.24],[.34,1.14,.28],qx(1.58)))
   put('Tail',curve(u=>[.32*sin(u*4),-.31*sin(u*PI),-1.74*u],u=>.087*(1-u),B),(_,q)=>U(O,1,qy(.36*sin(2*q))))
   particles(23,1.68,.92)
  }break
  case 37:{
   let g=mesh()
   each(10,a=>tube(g,u=>around(a,.29+.56*bell(u)**.58,2*u-1),.029,H,26))
   for(let k of [-1,1])combine(g,dial(.38,12,true),[0,k,0])
   combine(g,ring(.3,.025,B),[0,1.27,0],1,face)
   put('Lantern',g,(_,q)=>U(O,1,prod(qz(.15*sin(q)),qy(q))))
   put('Wick',orb,(_,q)=>U(O,[.32,.55+.12*cos(4*q),.32]))
   particles(44,1.55,1.4,0,bead,.069)
  }break
  case 38:{
   each(77,(a,j)=>{
    let f=r(),R=.34+r()*1.37,g=leaf(.27+r()*.21,.118,.059,j%3?B:H)
    put('Blossom',g,(t,q)=>{let u=fr(f+t);return U(around(a+q*2,R,u*3.1-1.55),bell(u)**.44,tilt(q*3,a+q,q*2))})
   })
  }break
  case 39:{
   for(let k of [0,PI]){
    let g=mesh()
    combine(g,ball(A,H,12),O,[.29,.25,.64])
    for(let d of [-1,1]){combine(g,leaf(.38,.14,.04,H),[d*.186,0,.18],1,qy(d===1?.77:PI-.77));combine(g,darkOrb,[d*.152,.14,.39],.052)}
    put('Koi',g,(_,q)=>U(around(k+q,1,.25*sin(2*q+k)),1,qy(-k-q)))
    each(13,(a,j,f)=>put('Tail',j%2?gem:shard,(_,q)=>U(around(k+q-.42-.84*f,1+.25*f*sin(q*4-5*f),.25*sin(2*q+k-f)),[.23-.11*f,.23,.17-.11*f],prod(qy(f-k-q),qx(1.57)))))
   }dust(48,1.75,.74)
  }break
  // Trails & strikes
  case 40:{
   each(6,(a,j)=>{
    let g=ribbon(u=>around((u-.5)*4.53,1.46+.06*j,.25*sin(a)+.52*(u-.5)),j===0?.45:.065,j%2?H:B)
    put('Crescent',g,t=>U(O,env(t)**.62,prod(qz(.52),qy(-2.91*ease(t)))))
   });burst(27,1.83,0,.17,.025)
  }break
  case 41:{
   for(let k of [-1,0,1]){
    let g=ribbon(u=>[3.4*u-1.7,.49*sin(PI*u),.43*cos(PI*u)],.181,H)
    put('Talon',g,t=>{let f=clamp((t-.1*(k+1))*1.35);return U([0,.51*k,.42-.88*f],env(f)**.61,qz(-.58))})
   }burst(43,1.53,0,.29,.033,-.55)
  }break
  case 42:{
   each(4,a=>put('Helix',curve(u=>[3.48*u-1.74,.61*cos(u*12+a),.61*sin(12*u+a)],u=>.069*bell(u),light,66),t=>U(O,env(t),qx(8*t))))
   each(7,(a,j,f)=>put('Sonic wake',ring(.94,.026,j%3?A:H),t=>U([3*f-1.5,0,0],env(t,.55*f,.59+.4*f),qz(PI/2))))
   put('Tracer',spark,t=>U([3.45*t-1.73,0,0],[.14,.88*bell(t),.14],qz(PI/2)))
  }break
  case 43:{
   each(9,(a,j,f)=>{
    let g=hoop(6,.88,.04,j%2?H:B)
    combine(g,gem,O,[.15,.59,.15],qx(PI/2))
    put('Afterimage',g,t=>U([3.24*f-1.53,.36*sin(a),.29*cos(a)],env(t,.42*f,.63+.37*f),prod(qz(.36),qz(PI/2+.26*sin(a)))))
   });burst(26,1.75,0,.45,.024)
  }break
  case 44:{
   each(5,(a,j)=>put('Ribbon',ribbon(u=>around(a+5*u,.61+.91*bell(u),1.13*sin(a+T*u)),.19,j%2?H:B,70),(_,q)=>U(O,1,prod(qy(q),qz(.63*sin(q+a))))))
   pathDots(36,f=>around(T*f,1.61,.44*sin(f*T*3)))
  }break
  case 45:{
   each(6,a=>put('Twist',curve(u=>[3.35*u-1.64,(1-u)*cos(13*u+a),(1-u)*sin(13*u+a)],u=>.111*bell(u)**.51,hot,64),(_,q)=>U(O,1,qx(q*3))))
   put('Point',snow,(_,q)=>U([.61,0,0],[.26,1.4,.26],prod(qx(4*q),qz(PI/2))))
   particles(21,1.73,.41)
  }break
  case 46:{
   const pts=[[-1.55,-.78,.4],[.31,1.38,-.69],[1.57,-.44,.29],[-.5,.3,1.29],[.46,-.98,-1.35],[-1.55,-.78,.4]]
   const P=t=>{let x=fr(t)*5;return mix(pts[floor(x)],pts[floor(x)+1],fr(x))}
   each(5,(a,j)=>put('Bounce',ring(.28,.026,H),(t,q)=>U(pts[j],.62+.38*cos(q-a),qy(a+q))))
   each(27,(a,j,f)=>put('Trail',j?bead:orb,t=>U(P(t-f*.28),.18*(1-f)**1.22)))
  }break
  case 47:{
   for(let k of [-1,1]){
    each(4,(a,j)=>put('Sweep',ribbon(u=>arc((u-.5)*3.5,1.59+.074*j,.39*sin(a)),.113,j%2?H:B),t=>U(O,env(t)**.4,tilt(k*.6,.42,k*(t*4.5-.6)))))
   }burst(48,1.95,0,.29,.04)
  }break
  case 48:{
   let P=t=>[1.43*cos(T*t),.77*sin(2*T*t),1.04*sin(T*t)]
   each(46,(a,j,f)=>put('Scale',j%4?chip:snow,t=>U(P(t-f*.79),mul([.21,.29,.21],1-f*.89),orient(sub(P(t-f*.79+.01),P(t-f*.79))))))
   for(let k of [-1,1])put('Eye',bead,t=>U(add(P(t),[.18*k,.11,0]),.078))
  }break
  case 49:{
   each(29,(a,j,f)=>put('Falling star',j?gem:orb,t=>{
    let u=clamp((t-f*.19)/.52)
    return U([-1.55+u*1.65,.94+.54*f-1.99*u*u,.39*sin(a)*f],(j?.19:.43)*(1-.71*f)*clamp((1-u)*8),qz(.63))
   }));ripple(3,1.88,-1.06,false,.44);burst(63,1.68,1.35,.46,.091,-.98,gem,[.1,-.97,0])
  }break
  // Blessings and curses
  case 50:{
   for(let k of [-1,1])each(13,(a,j,f)=>{
    let g=leaf(1.87-.98*f,.19,.25,j%2?H:B)
    put('Pinion',g,(_,q)=>U([0,-.57,.18*cos(a)],1,tilt(.4,k>0?.18*sin(q):PI-.18*sin(q),k*(1.07-1.62*f+.14*sin(q*2+f)))))
   })
   put('Nimbus',dial(.65,20),(_,q)=>U([0,1.22+.07*sin(2*q),0],1,qy(q)));heart(.25)
  }break
  case 51:{
   for(let k of [0,1])put('Cross',glowbox,t=>U([0,t*.97-.47,0],mul([.18,.79,.18],env(t)**.6),prod(qy(T*t),qz(k*PI/2))))
   each(6,(a,j,f)=>put('Pulse',ring(1.3,.019,j%2?H:B),t=>{let u=clamp(1.5*t-.62*f);return U([0,u*2.74-1.35,0],bell(u)**.57)}))
   particles(45,1.21,1.52,1);ripple(2,1.64,-1.38)
  }break
  case 52:{
   each(13,(a,j)=>put('Bar',snow,t=>U(around(a,1.15,-1.15+1.29*env(t)),[.25,1.63*env(t),.26],spin(a,.17))))
   for(let k of [-1,1])put('Seal',dial(1.28,24,true),t=>U([0,k*env(t),0],env(t)**.53,qy(k*t*4)))
   heart(.25)
  }break
  case 53:{
   each(6,(a,j)=>{
    let g=mesh(),pt=u=>around(a+5*u,1.46*bell(u),1.48*cos(PI*u))
    tube(g,pt,.057,hot,39)
    for(let k=1;k<10;k++){let p=pt(k/10);combine(g,gem,mul(p,1.1),[.09,.32,.09],orient(p))}
    put('Briar',g,(_,q)=>U(O,1+.06*cos(q*2+j),qy(q)))
   });dust(30,1.88,1)
  }break
  case 54:{
   for(let k of [-1,1]){
    put('Soul',orb,(_,q)=>U([k*1.33,k*.37*sin(q),0],.31+.085*cos(q*k+1),qz(q)))
    put('Halo',ring(.49,.027,H),(_,q)=>U([k*1.33,k*.37*sin(q),0],1,qx(k*q)))
   }
   each(5,a=>put('Tether',curve(u=>[2.6*u-1.3,.51*bell(u)*sin(T*u+a),.51*bell(u)*cos(T*u+a)],.034,hot),(_,q)=>U(O,1,prod(qz(.27*sin(q)),qx(q)))))
  }break
  case 55:{
   each(24,(a,j)=>{
    let g=surface(11,3,(u,f)=>around((f-.5)*.245+u*.56,.58+.83*u,1.16-2.42*u+.15*f),(u,f)=>mix(dark,j%3?B:H,clamp(.13+.84*u+.22*f)))
    put('Mantle',g,(_,q)=>U(O,[1,1+.11*sin(q*2+a*3),1],qy(a+q)))
   });put('Clasp',dial(.68,24),(_,q)=>U([0,1.19,0],1,qy(-q)));dust(33,1.67,2.28)
  }break
  case 56:{
   for(let k of [-1,1])put('Hex',hoop(6,1.31,.045,H),(_,q)=>U([0,k*(1.07+.14*cos(q*3)),0],1,qy(q)))
   each(6,(a,j)=>{
    let g=bolt(around(a,1.31,-1.1),around(a,1.31,1.1),.19,11)
    put('Arc',g,(_,q)=>U(O,[1,1+.14*cos(q*3),1],qy(q)))
   });put('Heart',hoop(6,.87,.035,B,2),(_,q)=>U(O,1,prod(qy(-q),face)))
  }break
  case 57:{
   let p=u=>[1.42*sin(T*u)**3,.083*(13*cos(T*u)-5*cos(T*2*u)-2*cos(T*3*u)-cos(T*4*u)),.21*sin(3*T*u)]
   each(4,(a,j)=>put('Heart',curve(p,.041,j%2?B:H,84),t=>U([0,.28,j*.104],(.78+.26*abs(sin(t*PI*3)))*(1-.09*j),qy(.34*sin(T*t)))))
   burst(40,1.83,0,.39,.041);ripple(2,1.64,0,true,.33)
  }break
  case 58:{
   put('Brand',dial(1.41,24,true),(_,q)=>U(O,1,prod(qz(q),face)))
   for(let k of [-1,1])put('Sigil',hoop(3,1.22,.041,B),(_,q)=>U(O,1,prod(qz(-q+k*PI/2),face)))
   put('Mark',gem,(_,q)=>U(O,[.29,.81,.29],qy(2*q)))
   starburst(9,1.89)
  }break
  case 59:{
   each(64,(a,j)=>{
    let b=r(),R=1.08+.86*r()
    put('Mana',j%2?shard:spark,t=>{let u=clamp((t-b*.34)*1.61);return U(around(a+u*4,R*(1-u),.8*sin(u*PI*2+b)-.86*(1-u)),mul([.073,.182,.073],bell(u)**.44),qy(a+u*4))})
   });put('Vessel',snow,t=>U(O,[.55*t,1.4*t,.55*t],qy(t*T)));ripple(2,1.7,-.91)
  }break
  // Fractures and bursts
  case 60:{
   each(52,(a,j)=>{
    let d=vec(),l=.86+r()*.99,axis=vec(),ang=r()*9-4,b=r()*.21
    put('Obsidian',chip,t=>{let u=sweep(t,b,.94);return U(mul(d,.39+l*u),mul([.22,.54,.24],1-.69*u),prod(Q(axis,u*ang),orient(d)))})
   })
   burst(47,1.97,0,.12,.049);heart(.37)
  }break
  case 61:{
   each(8,(a,j,f)=>{
    let p=[3.33*f-1.44,-.94,j%2?.4:-.4],start=f*.61
    put('Tremor',ring(.69,.033,H),t=>U(p,env(t,start,start+.46)))
    each(6,(b,k)=>{
     let d=.32+.98*r()
     put('Crag',chip,t=>{let e=env(t,start,start+.43);return U(add(p,around(b,.34,d*e*.78)),[.17*e,d*e,.14*e],spin(b,-.3))})
    })
   })
  }break
  case 62:{
   for(let k of [-1,1])each(8,(a,j)=>{
    let g=surface(6,5,(u,f)=>around((f-.5)*PI/4,.81*(1-u),k*u),(u,f)=>mix(dark,j%2?H:B,.3+.7*f))
    let axis=vec()
    put('Prism',g,t=>{let x=sweep(t,.19,.73);return U(around(a,1.2*x,k*.92*x),1-.38*x,prod(Q(axis,x*4),qy(-a)))})
   })
   burst(65,2.04,0,.15,.061);ripple(2,1.92,0,true,.21)
  }break
  case 63:{
   each(73,(a,j)=>{
    let axis=vec(),b=r()*.26
    put('Collapse',j%3?cube:gem,t=>{let u=sweep(t,b,.84);return U(rot(mul(axis,1.89-1.85*u),qy(5*u)),mul([.075,.32,.075],1-u*.57),orient(rot(axis,qy(5*u))))})
   })
   put('Void',darkOrb,t=>U(O,.6*env(t)))
   each(4,a=>put('Horizon',ring(1,.024,B),t=>U(O,1.89*(1-sweep(t,.18,.92)),prod(qx(a/2),qz(2*t)))))
   burst(36,1.84,0,.68,.035)
  }break
  case 64:{
   each(10,(a,j)=>{
    let v=around(a,1.6)
    put('Bolt',bolt(O,v,.24),t=>U(O,env(t,.023*j),qy(.24*sin(t*17+j))))
    put('Pillar',rod,t=>U(v,[.077,1.34*env(t,j*.045)*(.63+.36*sin(T*3*t+j)),.077]))
   })
   for(let k of [-1,1])each(4,(a,j)=>put('Pulse',ring(1,.019,j%2?H:B),t=>{let e=env(t,j*.091);return U([0,k*(1-e),0],1.73*e)}))
  }break
  case 65:{
   each(24,(a,j)=>{
    let l=.61+r()*1.22
    put('Spike',snow,t=>{let u=sweep(t,j%4*.051),v=clamp((t-.44)*2);return U(around(a,1.44*u,-1.05+l*u*.76-.4*v),[.12,l*u*(1-v*.7),.12],spin(a,-.71*u))})
   })
   put('Heart',orb,t=>U([0,-.91,0],[1.13,.56,1.13],qy(t*4)))
   burst(52,1.7,1.23,.14,.055,-1.23)
  }break
  case 66:{
   each(13,(a,j)=>{
    let d=r()*.44,p=around(a,1.56*r(),-1.2)
    put('Cinder',plume,t=>{let u=clamp((t-d)*2.71);return U(add(p,[.54*(1-u),2.97*(1-u),0]),mul([.108,.64,.108],bell(u)**.67),qz(-.18))})
    put('Scorch',ring(.61,.031,B),t=>U(p,env(t,d+.33,d+.6)))
    each(5,b=>put('Spray',gem,t=>{let u=clamp((t-d-.34)*4.1);return U(add(p,around(b,.56*u,.77*bell(u))),[.044*bell(u),.17*bell(u),.05*bell(u)],qz(b+u*6))}))
   })
  }break
  case 67:{
   each(32,(a,j)=>{
    let v=vec(),ax=vec(),size=.52+.42*r()
    put('Petal',leaf(size,.19,.16,j%2?H:B),t=>{let u=ease(t);return U(add(mul(v,1.52*u),[0,-.61*t*t,0]),1-.28*t,prod(Q(ax,u*5),qy(-a)))})
   })
   burst(70,1.92,0,.06,.033,-.47,spark);heart(.23)
  }break
  case 68:{
   for(let k of [-1,1]){
    let g=mesh()
    each(10,(a,j,f)=>{
     let x=3.52*f-1.61,l=.7+r()*.47,h=.11+r()*.44
     combine(g,cube,[x,h*.43,k*(.09+l*.5)],[.174,h,l*.52],qx(.15*k))
     line(g,[x-.17,h*1.46,k*.072],[x+.17,h*1.46,k*.072],.036,H)
    })
    put('Shelf',g,t=>U([0,-.9,k*.52*env(t)],1,qx(k*.45*env(t))))
   }
   each(24,(a,j,f)=>put('Fissure',plume,t=>{let u=env(t,f*.34);return U([3.38*f-1.66,-.77+u*.67,.17*sin(a*6)],[.083,u*(1+.43*cos(a*7)),.074],qz(.28*cos(a*3)))}))
   burst(42,1.64,1,.13,.041,-1.16)
  }break
  case 69:{
   each(49,(a,j)=>{
    let d=vec(),l=1.19+.62*r()
    let g=curve(f=>add(mul(d,f*l),[0,-.87*f*f,0]),u=>.022*u,u=>mix(A,H,u*u),14)
    put('Comet',g,t=>U([0,.39,0],ease(t)*clamp((1-t)*3.5)))
    let v=add(mul(d,l),[0,-.87,0])
    put('Glitter',bead,t=>U(add([0,.39,0],mul(v,ease(t))),.089*env(t)*(.72+.28*cos(j+33*t))))
   });burst(36,1.14,0,.31,.057,-.56)
  }break
  // Machines and signals
  case 70:{
   function gear(n){
    let g=ring(.87,.117,mid);combine(g,ring(.36,.077,H))
    each(n,(a,j)=>{combine(g,glowbox,around(a,1),[.155,.097,1.48/n],qy(-a))
     if(j%3===0)line(g,around(a,.31),around(a,.86),.064,B)})
    return g
   }
   put('Pinion',gear(18),(_,q)=>U(O,.93,prod(qz(-q),face)))
   each(3,a=>put('Planet',gear(9),(_,q)=>U(arc(a,1.43),.455,prod(qz(2*q+a+.27),face))))
   heart(.26);dust(23,1.89,.77)
  }break
  case 71:{
   const g=mesh()
   for(let x of [-1,1])for(let y of [-1,1]){
    line(g,[x,y,-1],[x,y,1]);line(g,[x,-1,y],[x,1,y]);line(g,[-1,x,y],[1,x,y])
   }
   put('Volume',g,(_,q)=>U(O,1.13,qy(q)))
   each(12,(a,j,f)=>{
    let h=mesh(),x=f*2-1
    line(h,[x,0,-1],[x,0,1],.013,B);line(h,[-1,0,x],[1,0,x],.013,A)
    put('Scan',h,(_,q)=>U([0,1.07*sin(q*2),0],1.06,qy(q)))
   })
   each(47,a=>{let p=mul(vec(),.94*r());put('Voxel',glowbox,(_,q)=>U(rot(p,qy(q)),.044+.13*Math.exp(-8*(p[1]-sin(2*q))**2),qy(q)))})
  }break
  case 72:{
   for(let k of [-1,1]){
    put('Rotor',dial(1.17,28,true),(_,q)=>U([0,1.16*k,0],1,qy(q*k)))
    each(9,a=>put('Pylon',cube,(_,q)=>U(around(a,1.12,k*(.93+.15*sin(3*q+a))),[.22,.41,.15],qy(-a))))
   }
   each(6,a=>put('Arc',bolt(around(a,.82,-1.09),around(a,.82,1.09),.22),(_,q)=>U(O,1,qy(q*2))))
   put('Reactor',orb,(_,q)=>U(O,[.41+.12*sin(4*q),1.13,.41+.12*sin(4*q)]))
  }break
  case 73:{
   each(48,(a,j)=>{
    let g=mesh(),d=r()
    for(let k=0;k<4;k++)combine(g,k%3?cube:glowbox,[0,.097*k,0],[.042,.036,.04])
    put('Stream',g,(t,q)=>{let u=fr(t+d);return U(around(q*2+a,1.32-.73*bell(u),3*u-1.61),.89*bell(u)**.42,qy(-q*2-a))})
   })
   for(let k of [-1,1])put('Port',hoop(10,1.28),(_,q)=>U([0,k*1.46,0],1,qy(k*q)))
  }break
  case 74:{
   each(14,(a,j)=>{
    let p=around(a,1.21)
    put('Piston',rod,(_,q)=>U(add(p,[0,-.52+.38*sin(2*q+a*3),0]),[.105,.81+.38*sin(2*q+a*3),.105]))
    put('Piston head',glowbox,(_,q)=>U(around(a,1.21,.35+.76*sin(2*q+a*3)),[.36,.15,.22],qy(-a)))
   });put('Drive',dial(1.57,28,true),(_,q)=>U([0,-1.23,0],1,qy(q)));heart(.44)
  }break
  case 75:{
   let g=mesh()
   combine(g,snow,O,[.138,.33,.139],qz(PI/2))
   for(let k of [-1,1])combine(g,leaf(.38,.183,.09,H),[0,0,.09],1,qy(k>0?.6:2.54))
   each(18,(a,j)=>{
    let b=r()*T
    put('Drone',g,(_,q)=>U(around(a+q,1.45+.23*cos(3*q+b),.86*sin(2*q+b)),.74,tilt(.32*sin(3*q+b),-a-q+.4,.38*cos(q+a))))
   })
   put('Link',hoop(6,.69,.031,H),(_,q)=>U(O,1,tilt(q,q,0)));heart()
  }break
  case 76:{
   const g=mesh()
   each(18,(a,j)=>tube(g,u=>around(a,u*1.33,u*u*.74),.022,j%3?B:H,12))
   for(let k=1;k<=6;k++)combine(g,ring(1.33*k/6,.018,B),[0,.74*(k/6)**2,0])
   combine(g,rod,[0,.51,0],[.046,.6,.046]);combine(g,orb,[0,1.09,0],.16)
   put('Receiver',g,(_,q)=>U([0,-.96,0],1,prod(qy(q),qz(.44))))
   each(4,(a,j,f)=>put('Ping',ring(1,.036,H),t=>{let u=fr(2*t+f),b=prod(qy(T*t),qz(.44));return U(add([0,-.96,0],rot([0,1.22+1.42*u,0],b)),.94*bell(u),b)}))
  }break
  case 77:{
   for(let x of [-1,0,1])for(let y of [-1,0,1])for(let z of [-1,0,1]){
    let p=[x*.68,y*.68,z*.68],b=r()*.26,d=mul(vec(),1.93)
    put('Block',y===0&&x*z?glowbox:cube,t=>{let u=sweep(t,b,.56);return U(rot(mix(d,p,u),qy(t*4)),.31*sqrt(u),prod(qy(t*4),qx((1-u)*6)))})
   }
   ripple(2,1.91,-1,false,.52)
  }break
  case 78:{
   heart(.39)
   each(4,(a,j)=>{
    let r=.64+.37*j,h=tilt(j*.36,0,.23*sin(a))
    put('Orbit',ring(r,.017,mid),()=>U(O,1,h))
    put('Runner',j%2?hotOrb:orb,(_,q)=>U(rot(around(a+q*(4-j),r),h),.11+j*.027))
    put('Arm',rod,(_,q)=>{let p=rot(around(a+q*(4-j),r),h);return U(mul(p,.5),[.023,r*.5,.023],orient(p))})
   })
  }break
  case 79:{
   for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){
    let d=hypot(x,z)
    put('Pixel',d<3?glowbox:cube,(_,q)=>{let h=.1+.47*(1+sin(q*2-d*1.5));return U([x*.294,h-.83,z*.294],[.116,h,.116])})
   }
  }break
  // Deep space
  case 80:{
   for(let k of [-1,1]){
    let g=k===1?orb:ball(A,B,18)
    put('Binary',g,(_,q)=>U(around(q,k*.9,.31*k*sin(q)),k===1?.51:.37,qx(q)))
    each(5,(a,j)=>put('Solar wind',curve(u=>around(u*2.71,.9*k+.17*sin(a+u*4),.14*cos(a+u*6)),u=>.04*bell(u),j%2?B:H),(_,q)=>U(O,1,prod(qy(-q),qz(.31*sin(q))))))
   }dust(47,1.88,.73)
  }break
  case 81:{
   for(let k of [-1,1])each(7,(a,j)=>put('Jet',curve(u=>around(a+u*9,.034+.32*u,u*1.89*k),u=>.052*(1-u*.89),u=>mix(H,A,u)),(_,q)=>U(O,1,prod(qy(q),prod(qz(.49),qy(q*k*3))))))
   each(5,(a,j)=>put('Disc',ring(.61+.18*j,.02,j===1?H:A),(_,q)=>U([0,.13*sin(a+q),0],1,prod(qy(q),qz(.35)))))
   heart(.38)
  }break
  case 82:{
   let g=mesh()
   each(11,(a,j)=>{let p=(j-5)*.122;combine(g,ring(sqrt(.71-p*p),.021,j%3?mid:H),[0,p,0])})
   combine(g,ball(dark,A),O,.678)
   put('World',g,(_,q)=>U(O,1,prod(qz(.39),qx(q))))
   each(7,(a,j)=>put('Ring',curve(u=>around(a+u*5.66,1.08+j*.111),j%3?.022:.067,j%3?A:B,69),(_,q)=>U(O,1,prod(qz(-.32),qy(j%2?q:-q)))))
   put('Satellite',orb,(_,q)=>U(around(q,1.86,.44*sin(q)),.18))
  }break
  case 83:{
   each(6,(a,j)=>{
    let h=tilt(.23+j*.37,0,.37*j)
    put('Tail',curve(u=>around(u*2.31,1.46),u=>.057*u,light),(_,q)=>U(O,1,prod(h,qy(a-q))))
    put('Head',bead,(_,q)=>U(rot(around(2.31,1.46),prod(h,qy(a-q))),.119))
   })
   dust(68,1.68,1.73);heart(.23)
  }break
  case 84:{
   each(16,(a,j)=>{
    let g=curve(u=>around(a+u*3.6,1.7*bell(u),1.87*cos(PI*u)),u=>.063*bell(u),j%2?A:B)
    put('Loop',g,t=>U(O,[env(t),.88,env(t)],qy(t*5)))
   })
   put('Beam',spark,t=>U(O,[.21,2.13,.21],qy(t*12)))
   burst(80,2.06,0,.21,.045);heart(.46)
  }break
  case 85:{
   put('Sun',ball(B,H),()=>U(O,.93))
   put('Shadow',darkOrb,(_,q)=>U([1.14*sin(q),.22*sin(2*q),1.01*cos(q)],.88))
   each(28,(a,j)=>put('Corona',j%3?gem:plume,(_,q)=>U(arc(a+q,1.19),[.059,.26+.21*cos(q*4+j),.061],qz(a+q-1.57))))
   put('Meridian',ring(1.71,.018,H),(_,q)=>U(O,1,qx(1.23+.21*cos(q*2))))
  }break
  case 86:{
   each(7,(a,j)=>{
    let p=around(a,1.13,.67*sin(a*3)),d=r()*.14+.13
    put('Seed',orb,(_,q)=>U(rot(p,qy(q)),d*(1+.23*cos(3*q+a))))
    each(9,(b,k)=>put('Chaff',k%3?spark:gem,(_,q)=>U(rot(add(p,around(b-q*3,.28+.33*rFix(k),.26*sin(q+b))),qy(q)),[.034,.073,.034],qx(b+q))))
   })
   function rFix(x){return .5+.5*sin(x*26.31)}
   heart(.39)
  }break
  case 87:{
   each(10,(a,j)=>{
    let g=surface(11,18,(u,f)=>[sin(PI*u)*cos(T*f),cos(PI*u),sin(PI*u)*sin(T*f)],(u,f)=>cos(T*f)>.001?mix(A,H,u):dark)
    put('Moon',g,(_,q)=>U(arc(a+q,1.49,.26*sin(2*a+q)),.275,qy(a+q*2)))
   })
   put('Calendar',dial(.97,30),(_,q)=>U(O,1,prod(qz(-q),face)));heart(.29)
  }break
  case 88:{
   each(16,(a,j,f)=>put('Tunnel',ring(1,.021,j%3?A:H),t=>{let u=fr(t+f);return U([.21*sin(u*T),.21*cos(u*T),3.18*u-1.59],(.37+4.78*(u-.5)**2)*clamp(bell(u)*7),face)}))
   each(10,a=>put('Meridian',curve(u=>[.21*sin(T*u)+cos(a)*(.37+4.78*(u-.5)**2),.21*cos(T*u)+sin(a)*(.37+4.78*(u-.5)**2),3.18*u-1.59],.012,B),(_,q)=>U(O,1,qz(q))))
  }break
  case 89:{
   put('Lens',darkOrb,()=>U(O,.72))
   each(19,(a,j)=>{
    let b=.21+(j%5)*.16
    put('Bend',curve(u=>[u*3.65-1.825,cos(a)*(.96-b*.31*abs(2*u-1)),sin(a)*(.96-b*.31*abs(2*u-1))],u=>.031*bell(u),hot),(_,q)=>U(O,1,qx(q+b*sin(q))))
   })
   for(let k of [-1,1])put('Caustic',ring(.896,.03,H),(_,q)=>U([k*.24*cos(q),0,0],1,qz(PI*.5)))
  }break
  // Light and sound
  case 90:{
   each(36,(a,j)=>{
    let h=r()*.74+.25
    put('Level',j%4?cube:glowbox,(_,q)=>{let k=.13+h*(.79+.61*sin(q*4+sin(a*3)*1.9));return U(around(a,1.24,k-.99),[.19,k,.088],qy(-a))})
   })
   put('Monitor',dial(1.71,36),(_,q)=>U([0,-1,0],1,qy(q)))
   heart(.5)
  }break
  case 91:{
   each(19,(a,j,f)=>{
    let h=.46+.54*r(),p=around(a,1.16,1.01)
    put('Chime',rod,(_,q)=>U(add(p,[.14*sin(q*3+j),-h,0]),[.073,h,.073],qz(.12*sin(q*3+j))))
    put('Drop',gem,(_,q)=>U(around(a,1.16,.73-h*2+.16*cos(q*3+a*2)),[.094,.184,.094],qy(q)))
   })
   put('Crown',ring(1.21,.042,H),(_,q)=>U([0,1.11,0],1,qz(.046*sin(q))))
   particles(29,.85,1.45,2,flake,.031)
  }break
  case 92:{
   const knot=f=>[.57*(sin(T*f)+2*sin(T*f*2)),.57*(cos(T*f)-2*cos(T*f*2)),.74*sin(T*f*3)]
   put('Trefoil',curve(knot,.093,u=>mix(A,B,.5+.5*sin(u*T*3)),156),()=>U())
   each(4,(a,j,f)=>put('Runner',hotOrb,t=>U(knot(t+f),.154)))
   each(44,(a,j,f)=>put('Wave',gem,t=>U(mul(knot(t+f),1.19),.066,qy(a+T*t))))
  }break
  case 93:{
   const eight=f=>[1.7*cos(T*f),.77*sin(2*T*f),.61*sin(T*f)]
   put('Infinity',ribbon(eight,.18,H,114),(_,q)=>U(O,1,qx(.26*sin(2*q))))
   each(53,(a,j,f)=>put('Bead',j%4?flake:bead,t=>U(eight(t+f),.051+.083*(1-f)**3,qx(a+T*t))))
   dust(40,1.83,.65)
  }break
  case 94:{
   for(let k of [-1,1])put('Prism',hoop(3,.87,.048,H),(_,q)=>U([0,0,k*.51],1,prod(qz(q),face)))
   each(3,a=>put('Edge',rod,(_,q)=>U(arc(q+a,.87),[.031,.53,.031],face)))
   put('Input',rod,()=>U([-1.27,0,0],[.06,.81,.06],qz(PI/2)))
   each(11,(a,j,f)=>put('Beam',curve(u=>[.28+u*1.51,(f-.5)*u*2.56,.26*sin(PI*u)],.028,mix(A,H,f)),(_,q)=>U(O,1,qx(.73*sin(q)))))
  }break
  case 95:{
   each(14,(a,j,f)=>{
    let s=1.02+.92*f,b=[2.87*f-1.34,1.19,0],g=mesh()
    line(g,O,[0,-s,0],.01,H);combine(g,j%2?orb:hotOrb,[0,-s,0],.132)
    put('Pendulum',g,(_,q)=>U(b,1,qx(.82*sin(q*(j%5+2)+a))))
   })
   put('Rail',rod,()=>U([0,1.19,0],[.041,1.62,.041],qz(PI/2)))
  }break
  case 96:{
   each(60,(a,j)=>{
    let d=vec(),q0=orient(d)
    put('Resonator',j%3?gem:snow,(_,q)=>{let e=.5+.5*sin(q*3+5*d[1]+a*.22);return U(mul(d,.78+.54*e),[.139,.31+.39*e,.139],prod(q0,qy(q)))})
   });heart(.55)
  }break
  case 97:{
   for(let k of [0,PI])put('Strand',curve(u=>around(k+T*1.72*u,.66,3.3*u-1.65),.069,k?B:A,91),(_,q)=>U(O,1,qy(q)))
   each(23,(a,j,f)=>{
    put('Rung',j%3?rod:spark,(_,q)=>U([0,3.3*f-1.65,0],[.022,.64,.022],prod(qy(q-a*1.72),qz(PI/2))))
    put('Code',bead,(_,q)=>U(around(a*1.72-q,.66,3.3*f-1.65),.081+.04*sin(3*q+a)))
   })
  }break
  case 98:{
   each(23,(a,j,f)=>{
    let h=1.4*cos(PI*f),w=1.41*bell(f)+.08
    put('Shell',ring(w,.024,j%3?B:H),(_,q)=>U([0,h,0],1+.21*sin(a*3+3*q),tilt(.24*cos(a+q),0,.28*sin(a+q))))
   })
   heart(.43)
  }break
  case 99:{
   for(let k of [-1,1])each(12,(a,j)=>{
    let g=ribbon(u=>around(a+k*3.8*u,1.76*bell(u),3.13*u-1.56),.134,j%2?B:H)
    put('Fanfare',g,t=>U(O,env(t,j*.013),qy(k*T*t)))
   })
   burst(85,2.07,0,.34,.058);ripple(3,1.81,-.61,true,.42)
  }break

  }
 }else{
  rayset(115,2.04,true)
  part('Flash',ball(A,H),t=>pose(O,.6*sin(clamp(t*1.52)*PI)))
  for(let j=0;j<3;j++)part('Blast',ring(1,.02,j%2?H:B),t=>pose(O,1.82*ease(2*t)*clamp((1-t)*3),prod(qx(j*PI/3),qz(t))))
  for(let j=0;j<12;j++){
   let a=j*T/12,v=around(a,1,j%2?.41:-.15)
   part('Spike',snow,t=>{let k=sin(PI*t)**.7;return pose(mul(v,.92*ease(t*3)),[.11*k,.7*k,.11*k],orient(v))})
  }
 }
 return {item,theme,nodes,geos,steps,triangles:nodes.reduce((s,n)=>s+n.g.idx.length/3,0)}
}
function sample(node,t){
 let u=clamp(t)*(node.keys.length-1),i=floor(u),f=u-i,a=node.keys[i],b=node.keys[i+1]
 if(!b||f===0)return a
 let d=clamp(dot(a[2],b[2])),angle=Math.acos(d)
 let q=angle<.0001?a[2]:add4(a[2],b[2],sin(angle*(1-f))/sin(angle),sin(angle*f)/sin(angle))
 return [mix(a[0],b[0],f),mix(a[1],b[1],f),q]
}
function add4(a,b,x,y){return a.map((v,i)=>v*x+b[i]*y)}
function glb(scene){
 const {item,theme,nodes,geos,steps}=scene,anim={name:item.id,channels:[],samplers:[]}
 let g={asset:{version:'2.0',generator:'Nova Orbit'},extensionsUsed:['KHR_materials_unlit'],scene:0,scenes:[{nodes:[0]}],nodes:[{name:item.name,extras:{loop:item.loop,palette:theme,duration:item.duration},children:[]}],meshes:[],animations:[anim],materials:[{name:theme,doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1},extensions:{KHR_materials_unlit:{}}}],accessors:[],bufferViews:[]}
 let offset=0,chunks=[]
 function acc(data,n,index=false){
  let arr=index?new Uint16Array(data):new Float32Array(data),a={bufferView:g.bufferViews.length,componentType:index?5123:5126,count:data.length/n,type:n===1?'SCALAR':'VEC'+n,min:Array(n).fill(Infinity),max:Array(n).fill(-Infinity)}
  for(let j=0;j<arr.length;j++){let k=j%n;a.min[k]=min(a.min[k],arr[j]);a.max[k]=max(a.max[k],arr[j])}
  chunks.push([offset,new Uint8Array(arr.buffer)])
  g.bufferViews.push({buffer:0,byteOffset:offset,byteLength:arr.byteLength});offset=(offset+arr.byteLength+3)&~3
  return g.accessors.push(a)-1
 }
 for(let geo of geos){
  const POSITION=acc(geo.pos,3),COLOR_0=acc(geo.col.map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4),3)
  g.meshes.push({primitives:[{attributes:{POSITION,COLOR_0},indices:acc(geo.idx,1,true),material:0}]})
 }
 let input=acc(Array.from({length:steps+1},(_,j)=>item.duration*j/steps),1)
 for(let n of nodes){
  let obj={mesh:geos.indexOf(n.g),name:n.name},node=g.nodes.push(obj)-1;g.nodes[0].children.push(node)
  let poster=sample(n,item.poster)
  for(let [i,path] of ['translation','scale','rotation'].entries()){
   obj[path]=poster[i]
   if(n.keys.every(a=>a[i].every((v,j)=>abs(v-n.keys[0][i][j])<1e-8)))continue
   const output=acc(n.keys.flatMap(a=>a[i]),i===2?4:3)
   anim.channels.push({target:{node,path},sampler:anim.samplers.length})
   anim.samplers.push({input,output,interpolation:'LINEAR'})
  }
 }
 g.buffers=[{byteLength:offset}]
 let s=new TextEncoder().encode(JSON.stringify(g)),n=(s.length+3)&~3,out=new Uint8Array(n+28+offset)
 out.fill(32,20,n+20);out.set(s,20)
 out.set(new Uint8Array(new Uint32Array([0x46546c67,2,out.length,n,0x4e4f534a]).buffer))
 out.set(new Uint8Array(new Uint32Array([offset,0x004e4942]).buffer),20+n)
 for(let [p,b] of chunks)out.set(b,n+28+p)
 return out
}
root.Orbit={create,glb,catalog,palettes,sample,groups}
})(globalThis)

