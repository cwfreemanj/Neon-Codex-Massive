# Nova VFX in Neon Codex Massive

The Nova Orbit 117 library (117 animated 3D effects, 12 palettes) runs inside the game from v1.9.0 (every book from v1.9.1). This file lists where each effect is used and how the library is grouped.

## How it runs

- `nca_server/client/extensions/book4.js` carries the library (`nova/orbit.js`), the engine (`nova/nova-fx.js`, `window.NOVA_FX`) and the game glue (`nv(name,{...})`).
- Each effect is one merged mesh with additive vertex colours. Its geometry is built once per effect and palette and cached; the hero's own effects are warmed when a scene starts.
- Effects follow what they are attached to (a hero, a foe, a boss), fade out, and are cleared with the scene. Large effects are drawn softer so they do not wash out under the bloom.
- At most 18 play at once (8 on low effects quality). On low quality only the important ones (bosses, transformations, level up, respawn) play.
- Every champion ability in Books I–V plays its effect the moment it lands. Abilities that were too plain (almost no effect of their own) get theirs at full strength; the rest get an accent on top of what they had.
- Every enemy plays an effect as it enters an attack (at most one a second each, a few a second in all), every enemy shot leaves the muzzle with a needle of light, and every boss move plays an effect when it fires.
- Ground strikes and explosions from anyone land with an impact in their own colour; a spot that already has an effect is never hit twice at once.

## Replaced because they looked too plain

| Where | Before | Now |
|---|---|---|
| Kaedrin · Script Ward | two flat rings | Iris Lock |
| Kaedrin · transformation | two expanding rings | Phoenix Heart + Crown Break |
| Mirel · Everyone Came Looking | twelve plain pillars | Lotus Awakening + two Firefly Lanterns |
| Enemy wards (all books) | a flat spinning torus | Hex Cage |
| Boss rage bubble (Books I–III) | two flat rings round the shell | Aegis (the faint shell is kept) |
| Pyrellion · the spark | a plain octahedron and halo | a small Phoenix Heart |
| Aurealius · Chain Lightning | almost no effect of its own | Thunder Fork |
| Willow · Kick | almost no effect of its own | Crown Break |
| Willow · Punch | almost no effect of its own | Crown Break |
| Akira · Bênção Kick | almost no effect of its own | Crown Break |
| Brigid · Deploy Turret | almost no effect of its own | Clockwork Heart |
| Brigid · Arc Mine | almost no effect of its own | Shard Mine |
| Moros · Raise Warrior | almost no effect of its own | Summoning Pool |
| Moros · Raise Archer | almost no effect of its own | Summoning Pool |
| Moros · Dark Command | almost no effect of its own | Nebula Eye |
| Rhoka · Grab / Slam | almost no effect of its own | Crown Break |
| Rhoka · Suplex | almost no effect of its own | Thunder Drum |
| Rhoka · Hurl | almost no effect of its own | Solar Comet |
| Isolde · Ice Wall | almost no effect of its own | Ice Spire |
| Isolde · Shatter | almost no effect of its own | Obsidian Shatter |
| Maeve · Shapeshift | almost no effect of its own | Monarch |
| Maeve · Fawn Step | almost no effect of its own | Petal Storm |
| Rook · Reload | almost no effect of its own | Clockwork Heart |
| Rook · Deadeye | almost no effect of its own | Doom Mark |
| Luxio · Hellbrand | almost no effect of its own | Doom Mark |
| Lexa Pactwright · Pact Beacon | almost no effect of its own | Revive Beacon |
| Ethon · Attesting Thrust | almost no effect of its own | Helix Drive |
| Velis Parrhen · Plain Speech | almost no effect of its own | Bass Cathedral |
| Velis Parrhen · Hear Me | almost no effect of its own | Nebula Eye |
| Rennick Stant · Anchor Cast | almost no effect of its own | Drill Rush |
| Rennick Stant · Plank Wall | almost no effect of its own | Runic Stair |
| Mirelle Thresh · Kept Charge | almost no effect of its own | Hourglass Seal |
| Aequa Lis · Sow | almost no effect of its own | Dandelion Wish |
| Aequa Lis · Prune | almost no effect of its own | Scissor Arc |
| Aequa Lis · Rootbind | almost no effect of its own | Ivy Ascent |
| Aequa Lis · Even Growth | almost no effect of its own | Lotus Awakening |
| Kael Enduran · Recall | almost no effect of its own | Teleport Column |
| Odalys Brightwell · Puffin Strike | almost no effect of its own | Monarch |
| Tavi of the Groundborn · Falx Hook | almost no effect of its own | Crescent Sweep |
| Magister Vellum · Marginal Note | almost no effect of its own | Star Key |
| Magister Vellum · Carve Ward | almost no effect of its own | Hex Cage |

## Every use in the game

| Effect | Used for |
|---|---|
| Iris Lock | Kaedrin · Script Ward (replaces the two plain rings: a void eye-sigil held in front of her for 3 s)<br>Quill Sentinel · core opens (a gold iris over the open heart while it takes double damage) |
| Phoenix Heart | Kaedrin · ascends into the Draco Warrior<br>Pyrellion · the Flaritivan spark you carry (replaces the plain octahedron glow)<br>Pyrellion · the egg hatches<br>Luxio · Infernal Ascent |
| Crown Break | Kaedrin · transformation flare<br>Kaedrin · Nova<br>Featherwisp · the flock’s dazzle<br>Every boss in Books I–V · each new phase<br>Starr · Kick<br>Willow · Kick (replaces an effect that was too plain)<br>Willow · Punch (replaces an effect that was too plain)<br>Akira · Bênção Kick (replaces an effect that was too plain)<br>Talos · Mule Kick<br>Dante · Shield Bash<br>Dante · Kick<br>Seraphine · Mace Bash<br>Rhoka · Grab / Slam (replaces an effect that was too plain)<br>Gilded Barker · shield bash<br>Witness Moth · flare<br>Fixed Rule · judgement<br>Sky Legionary · shield bash<br>Gorgrim, Baelith the Haloed · bash<br>Magnifex · gesture |
| Warp Jump | Kaedrin · releases the Draco form<br>Vesper · Vanish<br>Nyx · Phase Cloak<br>Convex Dialatus · Phase Shift<br>Murmur · fades<br>Fleeting · vanishes<br>Laurel Sentinel · vanishes<br>The Hollow Queen, The Void Sovereign, Ophanel, The Cindershroud Seraph, Corinth, Polyphon · blink |
| Blink Echo | Kaedrin · Starline Step afterimage<br>Willow · Disengage<br>Akira · Esquiva<br>Vesper · Shadow Step<br>Alita · Slipstream<br>Rook · Quickdraw<br>Ethon · Bearing Step<br>Razorling, Nightstalker, Ember Imp, Gargoyle, Cinder Drake, Vowling and others · dash<br>Witness Moth · swoop<br>Featherwisp · dart<br>Quillwing Archer · hop<br>Venial · glide |
| Helix Drive | Kaedrin · Halo Lance (the lance itself, stretched along the beam)<br>Aurealius · Arcane Lance<br>Leander · Impale<br>Nyx · Void Lance<br>The Prime Corinth · Concord Lance<br>Ethon · Attesting Thrust (replaces an effect that was too plain)<br>Aerin Vale · Updraft Lance<br>Frieze Echo · thrust<br>Census Ward · thrust<br>Deceval · spear<br>Aurealavar Echo · lance |
| Solar Flare | Kaedrin · Ember Heart<br>Leander · Sunburst Thrust<br>The First Legate · sunburst |
| Spiral Dash | Kaedrin (Draco) · Rising Talon<br>Starr · Slide Strike<br>Akira · Flying Knee<br>Fenn · Pounce Command<br>Rhoka · Clothesline Rush<br>Cassian · Riposte Lunge<br>Elara · Accelerate<br>Mirelle Thresh · Turning<br>Aerin Vale · Gyre Dive<br>Gorebull, Ramshell Beetle, Hellhound, Corinthian Paragon · charge-up<br>Gilded Barker · lunge<br>Cogwing · dive<br>Gearling · flings itself<br>Wyvernling · dive<br>Fearling, Fearling (split) · lunge<br>The First Legate · lunge |
| Meteor Dive | Kaedrin (Draco) · Drake Dive landing<br>Book V hazard · falling fragments<br>Aurealius · Meteor<br>Akira · Shadow Leap<br>Talos · Titan Leap<br>Leander · Pole Vault<br>Rhoka · Elbow Drop<br>Lucia · Seraph Dive<br>Luxio · Meteor Fall<br>Kael Enduran · Vault<br>Cloudstone Cherub · drops<br>Cindermaw Colossus, Malgrath, Paragon Seraxis · leap<br>Aequivar · dive<br>Magnifex · anvils<br>Columnar · pillarfall<br>Apollyx · crane<br>Deceval · rockfall<br>Pyrellion, Vasha, Vorthaxis · dive |
| Flame Jet | Kaedrin (Draco) · Aether Blast (void fire)<br>Mirel · Unmask (lamplight)<br>Pyrellion, Vasha, Vorthaxis · breath |
| Quasar Bloom | Kaedrin (Draco) · Nova<br>Aurealius · Arcane Nova<br>The Prime Corinth · Prime Nova<br>Gorgrim, The Hollow Queen, Vexis, Cindermaw Colossus, The Void Sovereign, Ophanel, Malgrath, The Twin Echo, The Cindershroud Seraph, Baelith the Haloed, Paragon Seraxis, Corinth, Promissor, Polyphon, Aequivar, Silentia, Magnifex, Venial, Absolon, The Unturning · nova |
| Firefly Lantern | Mirel · Lantern Toss<br>Mirel · Everyone Came Looking (two lanterns at the edge of the circle)<br>Ethon · Witness Lantern<br>Kael Enduran · Stake<br>Odalys Brightwell · Call the Lantern Gull |
| Ivy Ascent | Mirel · Ask the Ground<br>Maeve · Entangling Roots<br>Aequa Lis · Rootbind (replaces an effect that was too plain)<br>Tavi of the Groundborn · Root Snare<br>Briar Sentinel · erupts<br>Silentia, The Unturning · thorns |
| Life Pulse | Mirel · Hearthsong (a heartbeat over her head)<br>Tally Seraph · recounts an ally back to health<br>Starr · Mend<br>Aurealius · Renew<br>Seraphine · Mend Pulse<br>Lucia · Halo of Mending<br>Magister Vellum · Restoring Chapter<br>Rift Mender, Choir Wisp · heal<br>Contrition Golem · mends<br>Frieze Echo · mends<br>Gilder · heartbeat over the foe it mends |
| Crescent Sweep | Mirel · Harvest<br>Dante · Crusader Sweep<br>Luxio · Ruinbrand Cleave<br>Tavi of the Groundborn · Falx Hook (replaces an effect that was too plain)<br>Mutant, Parasite, Nightshade, Pumpkin, Bulwark, Ironhide Golem and others · swing<br>Gorebull, Ramshell Beetle, Hellhound, Corinthian Paragon · swing<br>Oathbound Husk · swing<br>Contrition Golem · swing<br>Absolver · swing<br>Mutant, Parasite, Nightshade, Pumpkin, Bulwark, Ironhide Golem and others · swing ends<br>Edict · sweep<br>Shardling, Shardlet · swing<br>Sky Legionary · swing<br>Deckhand Corsair · swing<br>Highland Falxman · reap<br>Laurel Sentinel · sweep<br>Aequivar · cleave<br>Deceval · reap |
| Lotus Awakening | Mirel · Everyone Came Looking (replaces twelve plain pillars)<br>Dreadmire · each mask you calm<br>Seraphine · Sanctuary<br>Lucia · Sun’s Sanctuary<br>Aequa Lis · Even Growth (replaces an effect that was too plain) |
| Drill Rush | Corvane · Lance of Record<br>Akira · Flying Kick<br>Rennick Stant · Anchor Cast (replaces an effect that was too plain)<br>Odalys Brightwell · Grapple Line<br>Gorebull, Ramshell Beetle, Hellhound, Corinthian Paragon · charge<br>Fixed Rule · dash<br>Boiler Brute · charge<br>Ash Drakeling · charge<br>Gorgrim, Cindermaw Colossus, Malgrath, Baelith the Haloed, Promissor, The Unturning · charge<br>Magnifex · rush |
| Thunder Drum | Corvane · Strike from the Rolls<br>Weeping Mask · scream<br>Starr · Shockwave<br>Rhoka · Suplex (replaces an effect that was too plain)<br>Rhoka · Belly Flop<br>Cassian · Crescendo<br>Velis Parrhen · Peal<br>Gearling · lands<br>Rift Leaper, Shockhopper, Corinthian Hatchling, Idle Apprentice · swing<br>Ledger Warden · gavel<br>Any large ground strike from anyone · lands in its own colour<br>Gorgrim, Cindermaw Colossus, Malgrath, Baelith the Haloed, Promissor, The Unturning · slam<br>Silentia · bell |
| Bass Cathedral | Corvane · Census Call<br>Starr · Battle Cry<br>Talos · Battle Cry<br>Fenn · Spirit Howl<br>Leander · Rally Charge<br>Cassian · Song of Valor<br>Velis Parrhen · Plain Speech (replaces an effect that was too plain)<br>Velis Parrhen · The Unmuted<br>Gorgrim, Baelith the Haloed · rally<br>Polyphon · chorus<br>Deceval · howl |
| Revive Beacon | Corvane · Rewrite the Count<br>Every hero · level up<br>Lexa Pactwright · Pact Beacon (replaces an effect that was too plain) |
| Doom Mark | Marked foes (Census of Light, Lance of Record) · violet sigil overhead<br>Taunted foes (Census Call) · red sigil overhead<br>You, when a Tally Seraph or Census Ward marks you<br>Rook · Deadeye (replaces an effect that was too plain)<br>Luxio · Hellbrand (replaces an effect that was too plain)<br>Longeye · takes aim<br>Ledger Warden · verdict<br>Aequivar · verdict |
| Hex Cage | Every enemy ward in every book (Cherub, Ember Acolyte, Census Ward, Signifer allies, Optimar’s mending…) · replaces the flat ring<br>Lexa Pactwright · Promise Ward<br>Magister Vellum · Carve Ward (replaces an effect that was too plain)<br>Quietling · clings to you<br>Venial · seal |
| Aegis | Every boss while it cannot be hurt (Book IV and V immunity phases, the Books I–III rage bubble)<br>Aurealavar · shields an ally from the storm<br>Aurealius · Ward<br>Dante · Divine Aegis<br>The Prime Corinth · Aegis of Both<br>Velis Parrhen · Safe Harbor<br>Gilded Barker · guard |
| Spectrum Finale | Every boss’s death, in the boss’s own colour<br>The Prime Corinth · Genesis Cataclysm |
| Teleport Column | Every hero · respawn<br>Mirelle Thresh · Crossing<br>Kael Enduran · Recall (replaces an effect that was too plain)<br>Optimar · sentinels |
| Scan Lattice | Tally Seraph · counts you (the mark)<br>Ethon · Unbroken Record<br>Ballista Skiff · takes aim<br>Venial · ledger<br>Aquilon · search |
| Obsidian Shatter | Fearling · splits in two<br>Isolde · Shatter (replaces an effect that was too plain)<br>Contrition Golem · breaks<br>The Unformed · shatter |
| Ground Split | Rift Brute · slam<br>Talos · Heaven Breaker<br>Tavi of the Groundborn · Burrowstep<br>Briar Sentinel · burrows<br>Magnifex · maul<br>Dreadmire · riftslam |
| Prism Split | Prism Warden · splits its beam<br>Velis Parrhen · Resonant Line<br>Magister Vellum · Frieze Bolt<br>The Hollow Queen, The Void Sovereign, Ophanel, The Cindershroud Seraph, Corinth · fan<br>Polyphon · echofan |
| Cinderfall | Pyrellion · Ember Rain<br>Luxio · Brimstone Rain<br>The Hollow Queen, Cindermaw Colossus, The Void Sovereign, Ophanel, Malgrath, The Cindershroud Seraph, Corinth, Polyphon · rain<br>Vorthaxis · shatsky |
| Sun Covenant | Pyrellion · the fire is given<br>Aurealavar · the prophecy (under the kneeling Echo)<br>Dante · Divine Descent<br>Lucia · Excalibur’s Judgement<br>Ethon · Testament of the Unsworn<br>Absolon · rverdict |
| Magma Caldera | The Unformed · becomes fire<br>Alita · Fire Bomb<br>Luxio · Cataclysm<br>Cindermaw Colossus, The Void Sovereign · inferno<br>Magnifex · pour |
| Fountain Veil | The Unformed · becomes water |
| Sand Devil | The Unformed · becomes wind<br>Aerin Vale · Thermal Column<br>Laurel Sentinel · gust<br>Aquilon · gale<br>Pyrellion · gust |
| Stone Leviathan | The Unformed · becomes stone<br>Tavi of the Groundborn · Unbowed Stand |
| Hourglass Seal | The Unformed · Grauvoth’s stillness<br>Elara · Time Bubble<br>Elara · Time Stop<br>Mirelle Thresh · Kept Charge (replaces an effect that was too plain)<br>Hushwarden · hush<br>Silentia, The Unturning · hushfield |
| Seraph Halo | Vorthaxis · the Order’s three gift zones<br>Dante · Holy Light<br>Seraphine · Halo Shield<br>Cassian · Song of Warding<br>Lucia · Wings of Dawn<br>The Prime Corinth · Ascendant Wings<br>Absolver · absolves<br>Aquila Signifer · cast<br>Venial · choir |
| Radiant Mantle | Vorthaxis · standing in a gift zone<br>Vorthaxis · the Draco blessing (phase IV)<br>Starr · Power Up<br>Moros · Unholy Vigor<br>Kael Enduran · Last Watch |
| Gravity Implosion | Book V hazard · sinking ground<br>Nyx · Gravity Well<br>Rift Brute · pull |
| Rift Zipper | Book V hazard · rifts that tear open<br>Convex Dialatus · Rift Collapse<br>Mirelle Thresh · Threshold<br>The Hollow Queen, The Void Sovereign · rift<br>Vorthaxis · riftwing |
| Star Swarm | Aurealius · Barrage<br>Willow · Volley<br>Vesper · Fan of Knives<br>Alita · Knife Barrage<br>Alita · Backflip Volley<br>Rook · Fan the Hammer<br>Lucia · Feather Storm<br>Convex Dialatus · Void Barrage<br>Kael Enduran · Volley<br>Aerin Vale · Pinion Volley<br>Quill Sentinel · volley<br>Vexis, The Void Sovereign, The Twin Echo, Corinth · knives<br>The First Legate · starfall<br>Tallyforge Prime · pages<br>Aurealavar Echo · feathers |
| Thunder Fork | Aurealius · Chain Lightning (replaces an effect that was too plain)<br>Optimar · strike |
| Solar Comet | Willow · Piercing Shot<br>Leander · Javelin Throw<br>Rhoka · Hurl (replaces an effect that was too plain)<br>Kael Enduran · Long Throw<br>Tavi of the Groundborn · Sling Stone<br>Ballista Skiff · cannon |
| Firework Bloom | Willow · Explosive Arrow<br>Rook · Dynamite |
| Falling Rain | Willow · Arrow Rain<br>Weeping Mask · weeps |
| Ember Cyclone | Akira · Whirlwind Kick<br>Leander · Whirling Guard<br>Rennick Stant · Keel<br>Tavi of the Groundborn · Reaper’s Circle<br>Penitent · spin |
| Triple Rend | Akira · Flip Kick Rush<br>Fleeting · claws<br>Deckhand Corsair · flurry<br>Fearling, Fearling (split) · claws<br>Vexis, The Twin Echo, Paragon Seraxis · flurry<br>Aquilon · talon |
| Fault Line | Talos · Earthsplitter |
| Prism Detonation | Seraphine · Smite<br>Brigid · Grenade<br>Prism Warden · slam<br>Any small ground strike or explosion from anyone · lands in its own colour<br>Aequivar · praxis |
| Soul Link | Seraphine · Radiant Chain<br>Fenn · Soul Link<br>Moros · Death Pact<br>Lexa Pactwright · Binding Clause<br>Rennick Stant · Tow Line<br>Oathbound Husk · chain |
| Toxic Fumes | Vesper · Smoke Bomb<br>Vesper · Venom Edge<br>Alita · Smoke Bomb<br>Odalys Brightwell · Smoke Ballast<br>Acid Spitter, Cinder Witch · shoots<br>Boiler Brute · steam<br>The Void Sovereign · sludge<br>Dreadmire · whisper |
| Blossom Burst | Vesper · Death Blossom<br>Vasha · rosefire |
| Clockwork Heart | Brigid · Deploy Turret (replaces an effect that was too plain)<br>Rook · Reload (replaces an effect that was too plain)<br>Oathsmith · builds<br>Magnifex · smiths |
| Shard Mine | Brigid · Arc Mine (replaces an effect that was too plain)<br>Rennick Stant · Rivet Slam<br>Rivet Spider · rivet burst<br>Absolon · rprec<br>Apollyx · rivets |
| Pulse Reactor | Brigid · Overclock<br>Cassian · Dissonance<br>Cinder Bomber · fuse<br>Venial · toll<br>The Unformed · pulse |
| Ricochet | Brigid · Scatter Shot<br>Rook · Ricochet<br>Odalys Brightwell · Chain Shot<br>Venial · coins<br>Optimar · discs |
| Drone Swarm | Brigid · Repair Drone |
| Summoning Pool | Fenn · Call Companion<br>Moros · Raise Warrior (replaces an effect that was too plain)<br>Moros · Raise Archer (replaces an effect that was too plain)<br>Moros · Raise Colossus<br>Hexer, Corinthian Seraphim, Dusk Vespid · cast<br>Gravecaller, Corinthian Chorister · raises the dead<br>Draco Acolyte · cast<br>The Hollow Queen, The Void Sovereign, The Cindershroud Seraph, Paragon Seraxis, Corinth · brood<br>Optimar · raise<br>Vasha · brood |
| Thorn Guard | Fenn · Thorn Snare<br>Maeve · Thornburst<br>Briar Sentinel · roots you<br>Silentia · hedge |
| Wormhole Dive | Nyx · Rift Blink<br>Convex Dialatus · Dimensional Rend<br>Mirelle Thresh · Passage |
| Event Horizon | Nyx · Entropy Field<br>Silentia · quiet<br>The Unformed · unmake |
| Nebula Eye | Moros · Dark Command (replaces an effect that was too plain)<br>Velis Parrhen · Hear Me (replaces an effect that was too plain)<br>Storm-Lantern Seer · cast<br>Columnar · gaze<br>Tallyforge Prime · eye |
| Ghost Jelly | Moros · Spectral Wraiths |
| Frost Prison | Alita · Freeze Bomb |
| Ice Spire | Isolde · Glacial Spike<br>Isolde · Ice Wall (replaces an effect that was too plain)<br>Vexis, The Void Sovereign · frost |
| Crystal Blizzard | Isolde · Frost Nova<br>Isolde · Blizzard |
| Winter Crown | Isolde · Frost Armor |
| Ribbon Waltz | Cassian · Song of Haste<br>Elara · Haste<br>Aerin Vale · Tailwind Sweep<br>Magister Vellum · Turn the Page |
| Monarch | Maeve · Shapeshift (replaces an effect that was too plain)<br>Odalys Brightwell · Puffin Strike (replaces an effect that was too plain) |
| Dandelion Wish | Maeve · Healing Spores<br>Aequa Lis · Sow (replaces an effect that was too plain) |
| Petal Storm | Maeve · Fawn Step (replaces an effect that was too plain)<br>Silentia · petals |
| Spirit Tree | Maeve · Wild Growth<br>Aequa Lis · Tend |
| Infinity Loop | Elara · Rewind<br>Lexa Pactwright · Revised Path<br>Absolon · revise |
| Mirror Well | Elara · Echo<br>Ethon · Countertestimony<br>Polyphon · clones<br>The First Legate · echoes |
| Chain Portal | Convex Dialatus · Portal Gate |
| Frost Needle | Convex Dialatus · Neon Kunai<br>Every enemy shot · a needle of light leaves the muzzle in the shot’s colour |
| Binary Suns | The Prime Corinth · Twin Star Fall<br>Aequivar · balance<br>Absolon · rweigh |
| Triangle Cascade | Lexa Pactwright · Restoration Matrix<br>The Census Engine · grid<br>Tallyforge Prime · grid |
| Runic Stair | Lexa Pactwright · Grand Amendment<br>Rennick Stant · Plank Wall (replaces an effect that was too plain)<br>Rennick Stant · Span<br>Absolon · edicts<br>Apollyx · span |
| Cathedral Gate | Mirelle Thresh · Doorway Cut<br>Promissor · door |
| Scissor Arc | Aequa Lis · Prune (replaces an effect that was too plain)<br>Murmur · strike<br>Highland Falxman · hook<br>Vexis, The Twin Echo, Paragon Seraxis · blinkstrike<br>Absolon · rcross<br>The First Legate · carve |
| Mana Harvest | Aequa Lis · Harvest<br>Levy Drone · levy<br>The Census Engine · levy |
| Aurora Curtain | Aerin Vale · Squall Banner<br>Optimar · border |
| Pulsar Jets | Odalys Brightwell · Broadside<br>Aquilon · broadside |
| Star Key | Magister Vellum · Marginal Note (replaces an effect that was too plain)<br>Promissor · keys |
| Data Tornado | Magister Vellum · Unwind the Column<br>The Census Engine · tally |
| Seismic Steps | Nimbus Mason · raises the dead<br>Promissor · quake<br>Columnar · march |
| Orrery Drive | Aequivar · wheel<br>Apollyx · compass |
| Eclipse Transit | Absolon · yinyang |
| Spiral Galaxy | Columnar · spiral |
| Ringworld | The Census Engine · rings |
| Ocean Break | Optimar · aqueduct |
| Maelstrom | Dreadmire · spill |

## The library grouped for gameplay

An effect can sit in more than one group. Effects marked ★ are used in the game.

- **Shields & wards** (9): Aegis ★, Iris Lock ★, Hex Cage ★, Frost Prison ★, Thorn Guard ★, Radiant Mantle ★, Seraph Halo ★, Winter Crown ★, Snow Globe
- **Heals, blessings & revives** (8): Life Pulse ★, Revive Beacon ★, Lotus Awakening ★, Mana Harvest ★, Spirit Tree ★, Fountain Veil ★, Seraph Halo ★, Radiant Mantle ★
- **Marks, curses & control** (8): Doom Mark ★, Hex Cage ★, Soul Link ★, Scan Lattice ★, Gravity Implosion ★, Frost Prison ★, Hourglass Seal ★, Nebula Eye ★
- **Melee trails & strikes** (9): Crescent Sweep ★, Triple Rend ★, Scissor Arc ★, Spiral Dash ★, Blink Echo ★, Drill Rush ★, Plasma Whip, Ribbon Waltz ★, Serpent Trail
- **Projectiles & beams** (10): Solar Comet ★, Helix Drive ★, Frost Needle ★, Star Swarm ★, Flame Jet ★, Ricochet ★, Prism Split ★, Pulsar Jets ★, Gravity Lens, Meteor Dive ★
- **Impacts & detonations** (11): Crown Break ★, Prism Detonation ★, Obsidian Shatter ★, Thunder Drum ★, Firework Bloom ★, Blossom Burst ★, Gravity Implosion ★, Shard Mine ★, Warp Jump ★, Quasar Bloom ★, Spectrum Finale ★
- **Ground, quakes & falling sky** (10): Fault Line ★, Seismic Steps ★, Ground Split ★, Meteor Dive ★, Cinderfall ★, Shard Mine ★, Magma Caldera ★, Stone Leviathan ★, Ice Spire ★, Ivy Ascent ★
- **Fire** (7): Flame Jet ★, Phoenix Heart ★, Ember Cyclone ★, Solar Flare ★, Magma Caldera ★, Cinderfall ★, Solar Comet ★
- **Frost & crystal** (7): Winter Crown ★, Ice Spire ★, Crystal Blizzard ★, Frost Prison ★, Snow Globe, Frost Needle ★, Shard Mine ★
- **Lightning & storm** (6): Tesla Orb, Ball Lightning, Thunder Fork ★, Thundercloud, Thunder Drum ★, Falling Rain ★
- **Water & wind** (8): Splash Crown, Maelstrom ★, Ocean Break ★, Fountain Veil ★, Bubble Jet, Falling Rain ★, Sand Devil ★, Aurora Curtain ★
- **Nature & poison** (8): Toxic Fumes ★, Ivy Ascent ★, Thorn Guard ★, Spirit Tree ★, Lotus Awakening ★, Petal Storm ★, Dandelion Wish ★, Blossom Burst ★
- **Gates, portals & teleports** (11): Cathedral Gate ★, Rift Zipper ★, Mirror Well ★, Teleport Column ★, Chain Portal ★, Warp Jump ★, Wormhole Dive ★, Summoning Pool ★, Star Key ★, Runic Stair ★, Triangle Cascade ★
- **Summons & spirits** (8): Summoning Pool ★, Monarch ★, Ghost Jelly ★, Manta Spirit, Koi Dance, Firefly Lantern ★, Drone Swarm ★, Phoenix Heart ★
- **Ultimates & transformations** (8): Phoenix Heart ★, Sun Covenant ★, Quasar Bloom ★, Event Horizon ★, Spectrum Finale ★, Radiant Mantle ★, Infinity Loop ★, Star Key ★
- **Boss auras & set pieces** (11): Nebula Eye ★, Eclipse Transit ★, Binary Suns ★, Ringworld ★, Orrery Drive ★, Clockwork Heart ★, Pulse Reactor ★, Hourglass Seal ★, Bass Cathedral ★, Data Tornado ★, Sun Covenant ★
- **Sky & ambience** (11): Aurora Curtain ★, Star Nursery, Spiral Galaxy ★, Comet Belt, Lunar Phases, Chime Rain, Pendulum Choir, Petal Storm ★, Dandelion Wish ★, Event Horizon ★, Pulsar Jets ★
- **Machines, signals & sound** (12): Scan Lattice ★, Hologram Grid, Signal Dish, Phase Assembly, Piston Array, Data Tornado ★, Trefoil Current, DNA Current, Resonant Shell, Bloom Matrix, Bass Cathedral ★, Clockwork Heart ★

## Palettes

Sun · Aurora · Rose · Void · Mint · Iris · Solar · Venom · Blood · Dream · Pearl · Ember

The workshop (Book-III-Model-Workspace/Claude-Workshop, ✨ Nova VFX in the header) plays every effect in every palette.
