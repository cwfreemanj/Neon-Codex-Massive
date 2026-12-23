# Neon Codex Massive v1.9.7 — Book V: the dragons' necks are solid again

- **Book V · Chapter III: Solvanyr's neck no longer turns see-through up close.** In v1.9.6 his neck rose from the end of the deck and his head leaned back over it, so the cut that keeps the deck clear sliced through his neck rings. A cut through a solid piece shows its hollow inside, which is what made the rings look transparent when you walked up to them.
  - He now flies a little lower and further forward: his body sits under the deck, and his neck and head rise just past the end of it.
  - Nothing of his neck or head is cut any more, and the dark outlines on those parts are back, so they look like the original dragon.
  - Only the parts that still cross the deck's edge (the roots of his wings and the small plates of his spine, under the deck) are cut. They are thin, and their cut faces are now drawn solid, so nothing looks hollow.
  - Nothing of him rises inside the deck, so the clipping fix from v1.9.5 still holds.
- **The same fix applies to Thalveyn's crossing in Chapter V.** The base of his neck straddled the end of his deck and is now pushed clear as well.
- The title screen now reads v1.9.7.

# Neon Codex Massive v1.9.6 — Book V: the flying dragon is back, and a recruited Kaedrin transforms on his own

- **Book V · Chapter III: Solvanyr's head, neck, wings and tail are back.** v1.9.5 cut away everything of him above the deck, which took the whole flying dragon with it. Now only the box of space directly over the deck is cut, so:
  - his neck and head rise from the front of the deck, his wings spread out on both sides and his tail trails behind, and you are flying on his back again;
  - nothing of him rises inside the deck where you, your party and the enemies walk, so there is no clipping through his back;
  - the scaled hide, spine and plate rim on the deck stay.
  - The same fix applies to Thalveyn's crossing in Chapter V.
- **A recruited Kaedrin Vey no longer transforms your Kaedrin.** When you played Kaedrin and recruited Kaedrin as a party member in a Book V chapter, his E (Flaritivan Ascension) rebuilt *your* model and swapped *your* kit, which broke your animations. Allies run their abilities with the player's own code, and the transformation only checked "is this Kaedrin?", so it changed the player.
  - The recruited Kaedrin now has his own copy of the kit, his own model swap into Draco form, and his own 20-second timer. He changes back when the timer runs out or when he goes down.
  - Your Kaedrin is never touched by his transformation, and your own transformation no longer changes his abilities.
  - Effects that follow the caster (the Draco Ascension fire) now follow the ally who cast them.
  - In Draco form the recruited Kaedrin now uses his Draco abilities (Talon, Drake Dive, Aether Blast, Fireball, Nova) instead of basic attacks only.
- The title screen now reads v1.9.6.

# Neon Codex Massive v1.9.5 — Book V: the dragon's back, the gate, Tallyforge, portraits and fuller arenas

- **Book V · Chapter III: you stand on Solvanyr's back again.** The dragon under the boss arena is many times the arena's size. His wings, neck and spine plates rose about 51 m above the deck and spread 63 m to each side, with nothing solid in them. You walked through him and he filled the screen.
  - Everything of him above the deck is now cut away, with no outline either. He stays visible below the deck.
  - The deck itself is dressed as his back: scaled hide, a glowing spine down the middle and a rim of plates. All of it is flat, so nothing trips you.
  - The same fix applies to Thalveyn's crossing in Chapter V.
- **Book V · Chapter II: the boss waits behind his gate.**
  - Tallyforge flies, and a hit through the closed gate (from your ally or a long-range ability) used to pull him early, so he got stuck between the gate and his arena.
  - Every Book V boss now sleeps until his objective is the current one, or until you are inside his arena. While asleep he holds his spawn point, cannot be hurt and cannot be pulled.
- **Tallyforge is a real fight now:**
  - 19,500 health (was 16,500), and he hits a little harder.
  - **Ledger Cross:** two ruled beams cross where you stand. From phase II there are two crosses, offset.
  - **Recount:** rings of ledger tiles burst out of him, each ring turned half a tile from the last. Four rings from phase III.
  - **Census Seal** (from phase II): a seal stamps down where you are heading, two or three times, and leaves a slowing pool.
  - **The Audit** (from phase II): he marks a 4×4 grid of columns around you and brings them all down at once. One square, marked green, is safe.
- **Book V objective pop-ups always show who is talking.** Brother Kindle, Solvanyr, Grauvoth and Umbriel were passed to the pop-up without their Book V tag, so it looked for them among the champions and showed no portrait. They now show their portrait and name.
- **Fuller arenas in every Book V chapter.** Each arena floor gets 8–10 more props in its chapter's theme:
  - I: embers, braziers, crystals and bones.
  - II: ledger stacks, crates and obelisks.
  - III: feathers, fallen wings and rocks.
  - IV: anvils, forges, workbenches and coin heaps.
  - V: wheat, hay, carts and fences.
  - VI: prophecy stones, columns, statues and bookshelves.
  - VII: rubble, rift-cracks and broken obelisks.
  - The centre lane, the gates and the narrow dragon and skiff decks are kept clear.
- The title screen now reads v1.9.5.

## v1.9.4 — Optimar can be beaten

Book IV · Chapter VII's raid boss, Optimar, was close to unbeatable in a party.

- **His pillars come back far less often.**
  - Before, he raised four new pillars every 22 seconds in phases I, II and IV.
  - Now he raises at most two, at most once every 70 seconds, and only in phases II and IV (none come back in phase I once you break the first set).
  - In a simulated solo fight, he raised pillars 2 times instead of 5.
- **The anchors can be held.**
  - Before, an anchor stayed lit 7 seconds after you stepped off when you were alone, but only 0.3 seconds in a party. So a party needed four real players on four anchors at the same moment.
  - AI party members follow you and never split up to stand on them, so a party with AI allies could not break the pillars at all.
  - Now every anchor stays lit 9 seconds after anyone leaves it, solo or in a party. One player can run between all four.
- **Standing pillars soften the damage he takes to half** (it was a quarter).
- **He heals far less.**
  - The feathered half mends the bat-winged half for 3% every 6 seconds (it was 6% every 4 seconds).
  - The Rain of Grace heals him a third as fast when you are out of shelter.
  - A failed Last Band no longer heals him back to 35%. He keeps the damage you did, and the band can be carved again 6 seconds later.
- **His health in a party now grows like every other boss: 35% more per extra member** (it was 60%). His two halves are no longer scaled for the party twice.
  - In a five-person party he has 62,400 health instead of 88,400.
- The boss's opening line and the AI players' tips explain the new anchors.
- The title screen now reads v1.9.4.

## v1.9.3 — Saves you can see, and old saves repaired

- **v1.9.2's fix was right, but it could not repair every save the old bug had already damaged, and you had no way to see which version you were running.** This release reproduces the real setup: the actual game server, a signed-in account, and a browser that keeps its storage between reloads.
  - On the old v1.9.0 build, Book IV · Chapter III finished all four objectives but stayed saved at 1/4, exactly as reported.
  - Opening the same account in v1.9.3 repaired it to done.
  - The next chapter kept its progress through a reload half-way through and after it was finished.
- **The real version is now on the title screen** (it said "v1.0" whatever you were running).
- **💾 Save check** sits on the title screen and in the chapter menu. It shows what this browser and your account actually hold:
  - which version is running, whether you are signed in, when the last account sync happened and any error;
  - whether this browser is accepting saves;
  - for every Book IV and Book V chapter: its saved progress and every clear on record.
  - It says plainly whether Book V is open, and what it is waiting for.
  - "Copy report" puts all of it on the clipboard.
- **Finishing a chapter records the clear first**, before the complete screen works out rewards and grades, so nothing on that screen can lose it.
- **Older clears count too.** Every version has set a first-clear reward flag when a chapter is finished, so that flag now counts as a clear. Chapters that the old sync left part-way are marked done once more, using it.
- **A save this browser refuses** (for example, storage full or blocked) now shows a warning instead of failing silently. The backup copy and your account still hold the progress.
- An account upload the server asks to slow down is retried a moment later instead of waiting a minute.

## v1.9.2 — Chapters finished while signed in save again

- **Fixed: a chapter played while signed in could stay stuck at the objective it had reached at the first cloud sync.** This is why Book IV · Chapter III kept going back to 1/4 however many times it was cleared. It could happen in any chapter of any book.
  - **The cause:** a few seconds after each save, the account sync merges the server's copy into the game. The merge keeps the smaller of the two chapter timers, so while you play it almost always differs from your own copy. Each time it did, the sync replaced every chapter record with a fresh copy. The game went on recording the chapter you were playing onto the old record, which was no longer the one saved.
  - **What you saw:** the clear itself was saved (the grade and the ✓ on the difficulty), but the chapter stayed at 1/4 with "Continue chapter".
  - **The fix:** the sync now writes merged values into the game's own records and never touches the chapter being played. Every save also puts the live chapter record back if anything else has swapped it out.
  - **Saves stuck by the old bug are repaired once, when you next load in:** every cleared chapter whose record stopped part-way is marked done.
  - **Book V** opens as soon as Book IV · Chapter VII is cleared. If VII had been held back by a lost clear, it is open to play.
  - A new test (`test/chapter-sync.js`) plays a chapter while signed in, against a server that merges like the real one. It fails on v1.9.1 and passes now, and it is part of `npm test`.

## v1.9.1 — Nova VFX in every book · Book IV clears count again

- **Book IV · Chapter III no longer looks unfinished, and Book V opens as it should.**
  - **The cause:** a chapter only counted as cleared while its progress entry still said "done". Replaying a chapter deletes that entry, and older versions and repairs could drop it too. Your clears were still recorded in other places (the grade stars on each card, the ✓ on a difficulty, the clear list), but the menu ignored them. So cleared chapters showed NEW or 1/4, the chapter after them could stay locked, and so could Book V.
  - **The fix:** any record of a clear now counts. Every scene start and every opening of the chapter menu writes those clears back into your save, and a clear further on proves the ones before it. A cleared chapter you are replaying shows "✓ 1/4", keeps its tick, and never locks anything.
  - Book V still opens when Book IV · Chapter VII is cleared. If VII was locked behind a lost clear, it is open now.
  - A new test (`test/chapter-clears.js`) rebuilds a save like the one reported and is part of `npm test`.
- **The Nova effects now cover every book.**
  - **Every champion's abilities.** All 35 Book I–IV champions get one Nova effect per ability, 211 in all, played the moment the ability lands; Book V's three already had theirs.
    - 35 abilities that had almost no effect of their own get theirs at full strength. Among them: Chain Lightning, Willow's Kick and Punch, Deploy Turret, Arc Mine, Raise Warrior and Raise Archer, Grab, Suplex and Hurl, Shatter, Deadeye, Hellbrand, Reload, Pact Beacon, Sow, Prune, Rootbind and Even Growth, Recall, Carve Ward, Falx Hook and Anchor Cast.
    - The rest get a softer accent on top of what they had.
  - **Every enemy.** Each attack plays an effect as it starts: swings, dashes, charges, casts, summons, heals, burrows, slams and dives, in the enemy's own colour. Every enemy shot leaves the muzzle with a needle of light. Snipers put a red sigil over you while they aim.
  - **Every boss move**, all 106 across Books I–V, plays an effect when it fires.
  - **Ground strikes and explosions** from anyone land with an impact in their own colour.
  - **Kept readable.** Each enemy plays at most one effect a second and all enemies together only a few. The same spot is never hit by two effects at once. Big bright effects are drawn softer. 93 of the 117 effects are now in use.
  - The workshop's ✨ Nova VFX page and `NOVA-VFX.md` list every use.

## v1.9.0 — Nova VFX: 117 animated 3D effects, brought into the game

- **The Nova Orbit 117 effects library now runs in the game.** It has 117 animated 3D effects in 12 palettes. Each one is cached the first time it is built, warmed before you need it, follows whatever it is attached to, and fades out. The ✨ effects quality option drops the minor ones on low settings, and no more than 8 (low) or 18 play at once.
- **Judged strictly.** An existing effect was replaced only when it looked too plain to read; everywhere else a Nova effect was added on top of what was there. Replaced:
  - **Kaedrin · Script Ward:** two flat rings → a void eye-sigil (Iris Lock) held in front of her.
  - **Kaedrin · transformation:** two expanding rings → a Phoenix Heart and a Crown Break. Releasing the form plays a Warp Jump.
  - **Mirel · Everyone Came Looking:** twelve plain pillars → a Lotus Awakening with two Firefly Lanterns.
  - **Enemy wards, in every book:** a flat spinning torus → a hexagonal cage of light (Hex Cage) in the ward's colour.
  - **The Books I–III boss rage bubble:** its two flat rings → a dome of light (Aegis). The faint shell is kept.
  - **Pyrellion's spark:** a plain octahedron → a small Phoenix Heart.
- **Book V champions:** every ability in all three kits has its own effect now.
  - Kaedrin: Blink Echo, Helix Drive, Solar Flare, Spiral Dash, Meteor Dive, Flame Jet and Quasar Bloom.
  - Mirel: Firefly Lantern, Ivy Ascent, Life Pulse, Flame Jet and Crescent Sweep.
  - Corvane: Drill Rush, Thunder Drum, Bass Cathedral and Revive Beacon.
- **Book V foes:**
  - Tally Seraph: Scan Lattice when it counts you, Life Pulse when it heals an ally.
  - Prism Warden: Prism Split. Quill Sentinel: Iris Lock while its core is open. Rift Brute: Ground Split.
  - Weeping Mask: Thunder Drum on its scream. Fearling: Obsidian Shatter when it splits. Featherwisp: Crown Break on the dazzle.
- **Book V bosses:**
  - Pyrellion: Cinderfall, Sun Covenant when the fire is given, and a Phoenix Heart when the egg hatches.
  - The Unformed: Magma Caldera, Fountain Veil, Sand Devil or Stone Leviathan in the element zone it takes, and Hourglass Seal on Grauvoth's stillness.
  - Dreadmire: a Lotus Awakening for each mask you calm.
  - Aurealavar: Aegis when it shields an ally, and Sun Covenant for the prophecy.
  - Vorthaxis: a Seraph Halo on each gift zone, and a Radiant Mantle on you inside a zone or under the Draco blessing.
- **Book V hazards:** falling fragments (Meteor Dive), rifts (Rift Zipper) and sinking ground (Gravity Implosion).
- **Across all books:**
  - Every boss gets a dome while it cannot be hurt, a Crown Break on each new phase, and a Spectrum Finale in its own colour when it dies.
  - Marked and taunted foes carry a Doom Mark overhead, and so do you when a Tally Seraph or Census Ward marks you.
  - Levelling up raises a Revive Beacon round you, and respawning brings you in on a Teleport Column.
  - Large effects are drawn softer so they do not wash out to white under the bloom.
- **The workshop has a ✨ Nova VFX page.** It shows all 117 effects, grouped into 18 gameplay categories (shields, heals, marks, melee, projectiles, impacts, ground, fire, frost, storm, water and wind, nature, portals, summons, ultimates, boss set pieces, sky, machines).
  - Each effect plays in any palette and shows where the game uses it.
  - The full list is in `NOVA-VFX.md`.

## v1.8.1 — The chapter menu opens again · Brother Kindle has his own spot

- **The chapter menu opens again.** In v1.8.0 it stayed blank (only the blurred backdrop), so no chapter could be picked.
  - **The cause:** Book V chapters were set to difficulty tier 8, but the menu draws the tier as a row of seven skulls. Drawing "seven minus eight" empty skulls threw an error, which stopped the whole menu.
  - **The fix:** Book V uses the top tier, 7, like Book IV. Its foes and bosses keep their own higher stats, so it is still the hardest book.
  - **A new test (`test/chapter-menu.js`)** opens the menu and renders every chapter for a new player and for a finished one. It is part of `npm test`, and it fails against v1.8.0.
- **Brother Kindle no longer stands on top of Aequa Lis** at the chapter gate in Hub Town. He now stands to the left of the gate, clear of the statue, so you can see him as you walk up.
  - If you played v1.8.0, its save had him on Aequa's spot. That save is moved to the new spot automatically.

## v1.8.0 — Book V · Rise of the Draco Warriors is in the game

- **Book V, Chapters XXIX–XXXV, set in the Aether.** It opens when Book IV · Chapter VII is cleared, with its own section in the chapter menu.
  - Every chapter is a run of floating isles over open cloud, joined by bridges of light.
  - Each chapter has its own sky, palette and dressing. The Order's dragons fly circuits overhead.
  - **Live hazards:**
    - steps that breathe apart under you (XXIX);
    - isles that sink as the count rises (XXX);
    - gusts on the skiff and the ledges (XXX, XXXI);
    - fire and frost floors in a checker you can read (XXXII);
    - rifts that crack open (XXXIII);
    - only the lit lines of a sentence are safe (XXXIV);
    - fragments of the broken sky falling where you're heading (XXXV).
  - **Two rooms ride on dragons of the Order:** the fight with Vasha is on Solvanyr's back, and the Crossing is on Thalveyn's. In Chapter XXX one room is a feather skiff's deck.
  - Falls work as in Book IV: a quarter of your health, and you wake on the last safe ground.
- **The Flaritivan Roost**, the Book V hub. It's at the top of Book V in the chapter menu.
  - Five isles: the Roost, the Order's Isles, the Roost Spires, the Census Pier and the Lowfield Lookout.
  - Brother Kindle, Ysmera, Vey, Kaedrin, Mirel and Corvane are there.
  - Grauvoth, Solvanyr and Thalveyn rest on the isles.
  - There's a portal to every chapter. Brother Kindle in Hub Town points the way.
- **Twelve foes**, each with its own behaviour and its own workshop animations (hover, breath, dive, claw, slam, beam, howl, lunge…):
  - **From the first Book V pack:**
    - Featherwisp: flocks circle you and dazzle you;
    - Wyvernling: dives and spits fire;
    - Tally Seraph: marks you so every foe hits harder, and heals its allies;
    - Fearling: splits in two when hit hard;
    - Rift Brute: three masks to break, and it pulls Fearlings back in to heal;
    - Ember Acolyte: fireballs and flame wards;
    - Quill Sentinel: guards its spot; its core opens after a volley.
  - **New in this version:**
    - Census Ward: shield wall, and a marking thrust;
    - Quillwing Archer: pinning quills, and hops back on its wings;
    - Weeping Mask: a scream that slows you, and pools of slowing light;
    - Prism Warden: split beams; its heart opens while it slams;
    - Ash Drakeling: ember spit and a straight charge.
- **Seven bosses, with the phases from the design:**
  - **Pyrellion:** flame breath, a wing gust and ember rain.
    - At 60% comes the Trial of Giving: carry the spark to the Flaritivan.
    - At 25% it takes to the air, the egg hatches and Kaedrin transforms for free.
  - **Tallyforge Prime:** grid counts, page storms and the Eye. Seraphs and Wards join, then the floor gives way.
  - **Vasha, on Solvanyr's back:** rose fire, talon passes and a brood call. Hold block through the barrel rolls; at the end she's grounded.
  - **The Unformed:** shards, pulses and an unmade floor.
    - Then stand in the element it is taking to weaken it.
    - At the end, fight in Grauvoth's stillness.
  - **Dreadmire:** masks, rift slams and a whisper zone where you don't heal. In the Listen phase, calm each mask with E (Mirel's lamp).
  - **Aurealavar Echo:** feather gales, the Prophecy Lance and fire from the glyphs. In the Answer phase, shield Mirel and Corvane through the storm instead of attacking.
  - **Vorthaxis**, a raid boss that scales with the party:
    - chaos breath, a shattered sky and a rift wing;
    - in the Order phase, stand by a dragon for its gift (fire, light or stone);
    - then the platforms are dragged away;
    - at the last, everyone rises as a Draco Warrior (+30% damage, glide).
  - **Dragons breathe from their own mouths.** The fire starts at the jaw, wherever the neck has carried it, and streams to the swept line on the ground. The same fix is in the workshop (Pyrellion's breath used to start at the platform's edge).
- **Three new champions**, on keys 1–4, E and F with the basic combo, block and roll. Each joins you when their chapter is cleared, or can be bought for 1,500 ★. They work as AI allies and in multiplayer, and each has a training yard and emotes.
  - **Kaedrin Vey, the Draco Warrior** (joins with XXIX).
    - **Corinthian Form:**
      - hold jump to hover on the sails; airborne hits deal +15%;
      - abilities: Starline Step, Script Ward, Census of Light, Halo Lance;
      - Ember Heart (F) spends the heat your hits stored.
    - **Flaritivan Ascension (E)** turns him into the **Draco Form** for 20 s, with a new model and kit:
      - fly with jump;
      - abilities: Rising Talon, Drake Dive, Aether Blast, Aether Fireball and Flaritive Nova;
      - a full Furnace empowers the next ability;
      - Release (E) returns to Corinthian Form early.
  - **Mirel of the Lowfields**, support and control (joins with XXXIII).
    - **Lamplight:** you heal slowly, and fear foes near you are slowed and take 15% more.
    - **Abilities:** Lantern Toss, Ask the Ground, Hearthsong, Unmask, Lowfield Harvest, and Everyone Came Looking.
  - **Corvane, the Tallied**, a tank with a ledger-shield (joins with XXXIV).
    - **Recount:** blocked hits tally up, and your next ability spends the tally.
    - **Abilities:** Lance of Record (marks a foe), Ledger Wall (a real wall), Strike from the Rolls, Census Call, Rewrite the Count, and The Uncounted March.
- **Book V emotes and lore.** There are 14 new emotes; some are earned by clearing chapters. Fourteen lore pages are on their own Book V shelf.
- **Workshop:**
  - five new foes, with their abilities and animations;
  - Mirel and Corvane rebuilt as champions (hat, feather mantle, lamp-hoe; officer's plate, ledger-shield, marking spear, spectacles);
  - a 🛡 **New champions** page with both full kits;
  - new animation clips: a bow draw, a rallying call, a lantern ring and a shield wall of light;
  - a "now in the game" summary on the Book V overview.
  - Every model passes the ground check (with a side view) and the no-edges check.
- **Fixes:**
  - **Collapsing tiles no longer drop you back into the same hole.** This affected Book IV too: the last safe step could be right where the hole opened, so you could fall again and again.
  - The fear bodies' shadow tendrils now reach the floor, so the Rift Brute and Dreadmire stand on the ground.
- The server and the AI players know the three new champions.
- **Tested:**
  - all fourteen Book IV and V chapters walk through to the end;
  - every Book V boss reaches its phases with no errors;
  - every ability of the three champions lands, and Kaedrin's form swap, flight and timed return work;
  - Book V edge falls: no stuck player;
  - npm test is all green, with 114 grounded walkers, 157 enemies and 38 champions free of wireframes, and the story-roster regression.

## v1.7.6 — Nobody gets stuck under Book IV's platforms · Optimar's pillars stay reachable

- **Players can't get stranded under the platforms in Book IV.**
  - **The cause:** stepping off an edge could land you on the hidden structures under the decks and islands, 15–30 m down. You stayed alive, and the fall-recovery never fired, because it only looked for the true void.
  - **What happens now:** every Book IV chapter is built on one floor level, with decks, islands and bridges at floor height and raised decks above it. If you're standing more than 2.5 m below that floor, falling more than 7 m below it, or outside the map, you fall through the clouds like the void: you lose a quarter of your health and wake on the last open-sky ground you stood on.
  - That return point only updates while you're standing on the deck, so it can never be a spot under a platform.
  - Foes stranded down there die (bosses are carried back), the same rule as on the deck.
  - Tested: in every Book IV chapter, the player was dropped off edges and placed on the lowest spots under the platforms. All came straight back to the deck, and a normal playthrough triggered no recoveries.
- **Optimar's pillars (Chapter XXVIII) can't fall out of reach.**
  - **The cause:** the pillars and the four anchors were placed at fixed points around Optimar, only kept inside the arena's rectangle, so some landed over open sky.
  - **What happens now:** the pillars and anchors are placed on solid deck, with the ground all round them checked at the arena's floor height. A pillar that ever ends up off the deck is put back on it.
  - Tested: in three fights every pillar stood on the deck, and a pillar pushed out into the sky was put back.
- The AI-player test waits longer for a bot to accept a friend request, matching the bots' human-like delays.

## v1.7.5 — No wireframes · props break in every book · everyone has eyes

- **No more wireframe look.** Book IV traced neon lines along the edges of its models. On rounded and faceted parts that drew every facet, like the Sky Legionary's face.
  - Edge tracing is now off everywhere.
  - The two remaining wireframe effects are redrawn: the boss shield bubble is a soft glowing shell with two crossed rings, and the monument's hologram globe has latitude and longitude rings.
  - `npm test` now includes `test/no-wireframes.js`. It builds every enemy, boss, champion and object model (137 + 35 + 375) and fails if any has a wireframe or traced edges. On v1.7.4 it flags 62 models.
- **Props break in every book, like Book I.** Hit them and they shake, chip, then break apart into pieces of what they're made of: wood splinters, metal bars, stone and dust, or fluttering leaves, cloth and paper. Lanterns, lamps, braziers and ember blooms burst into sparks of their own glow colour and their light goes out.
  - **Books I–II:** braziers, lamps, bones, rubble, skull poles, cobwebs, stalagmites, banners, waystones, feather piles, ember blooms, fallen wings, chain pylons.
  - **Book III:** lantern posts, workbenches, scaffolds, vow posts, supply crates, tool racks, ledger stacks, jury benches, anvil blocks; testimony trees topple.
  - **Book IV:** storm lanterns, lamps, banners, wheat, deck cannons, supply crates; cloud trees topple.
  - Walls, rails, pillars, arches, spans, lifts, islands, towers, large statues and anything an objective uses stay unbreakable, so no path or objective can be broken.
  - Pieces from props that don't name their materials are matched by the material itself: metal, stone, leaf, cloth or wood.
- **Eyes on every character.** Characters built with the Book III–V kit that had no eyes get two glowing eyes on the upper front of the face, in their own glow colour, like the earlier champions and enemies.
  - The eyes sit on the real face, helmet or hood surface. On a face of similar colour they turn dark so they read clearly.
  - A pair of eyes or a real visor counts as eyes already. A thin line across the face doesn't.
  - Book I–II characters are unchanged.
  - **Gained eyes:** Lexa, Ethon, Velis, Rennick, Aequa, Tavi, Vellum, Brute, Cherub, Promissor, Indulgent, Absolver, Penitent, Absolon, the Unturning, the Falxman, the Seer, Echo, Apollyx and Deceval. In the workshop also Herald, Brann, Ilsabet and the Book V cast.
- The emote-unlock message now shows your real emote key (default G) instead of the old "hold T".

## v1.7.4 — Every walker stands on the ground

- **Apollyx, the Chapter XXIV boss, no longer floats.** Its six crane legs were too short: they ended about 1.8 m above the deck.
  - The lower legs are longer now, so the tips plant on the floor.
  - Apollyx walks on them with a six-leg gait (two alternating tripods) instead of sliding.
- **Three more models fixed the same way:** the rivet spider (0.33 m), the Book IV Brute (0.36 m) and the Mason (0.16 m). The ground under each foe is also checked when it spawns: any legged foe whose feet end above the floor is lowered onto it.
- **This can't ship again unnoticed:**
  - `npm test` now includes `test/ground-contact.js`. It spawns all 103 walking enemies and bosses in the real client and fails the build if any model's lowest solid part is more than 15 cm off the ground. Run against v1.7.3, it catches all four floating models.
  - The workshop has a ground check too (`ground-check.js`). Any walking character that floats gets a red ring on the floor and a red bar across the gap, in every viewer. Type `NCK_GROUND.audit()` in the console to check every Book IV and V character at once. Ysmera, the Book V spirit seer, floats on purpose and is exempt.
- The AI-player test waits for the bots' human-like delays instead of a fixed time, so it no longer fails now and then.

## v1.7.3 — Collapsing deck tiles redrawn

- **The collapsing deck tiles in Book IV look like a real break.** These are the ground hazards that drop you and reset you, like the void: Apollyx's collapsing span and the collapsing-deck hazard in other Book IV chapters. Each now shows:
  - a torn, jagged edge, with cracks running out across the deck;
  - a dark shaft falling away to a small patch of open sky, with clouds slowly turning far below;
  - a thin ember-orange rim that pulses, and pulses faster just before the tile seals;
  - deck chunks tumbling in as it snaps open, and a quick seal at the end.
  
  The hazard area and timing are unchanged.

## v1.7.2 — Enemies stay on the map · objectives always open the way · bosses on the move

- **Enemies no longer fall off the map and get stuck.** This applies in every chapter of every book:
  - A foe that falls off a deck, bridge or island dies at once ("FELL!") and counts toward the objective. That includes one that lands on a lower ledge, or is left hanging in the air out of view.
  - Foes look ahead along their path and never walk, strafe or get nudged off an edge on their own. Only a real throw from a strong hit can send one over.
  - A foe that starts to slip off without being thrown is put back where it last stood.
  - A boss that falls is carried back into its arena instead of dying.
- **Objectives keep checking their win conditions** (Book IV first, but every chapter is covered). Once a second, the current objective makes sure that:
  - every door of a finished objective is open, and every door once the chapter is complete;
  - a foe that was destroyed by the environment, despawned or never spawned counts as cleared;
  - the last foes of a fight that are stranded, asleep far away or out of reach are drawn back to you;
  - a missing anchor counts as destroyed, and a missing boss returns to its arena.
- **Bosses move like fighters.** Every boss in Books I, III and IV now:
  - closes the distance and holds its own preferred range;
  - circles and strafes around you, and backs off if it fights at range;
  - shuffles as it turns, with walk, run, strafe and backpedal animation.

  The Chapter XXIV boss, Apollyx, used to stand in place. It now moves for about 60% of the fight. Book IV bosses cover 30–50 m in 20 seconds.

## v1.7.0 — No lingering attack paths · Book V workshop

- **Enemy attack paths no longer stay on the ground, anywhere in the game.** The ones in your Book III screenshots were the Edict's sweeping beam. It was left behind when an Edict died, fell asleep or was staggered mid-sweep. The Gilder's healing beam had the same problem. Every effect an enemy makes during its turn is now tracked with that enemy:
  - Effects an enemy is holding go when it dies, falls asleep or leaves.
  - A beam tied to an attack goes the moment the enemy stops that attack.
  - Twice a second, a game-wide check removes anything an enemy left behind that has stopped changing. It also removes any see-through effect that hasn't changed for 20 seconds.
- **Book V starter pack in the workshop** (🐉 Book V, next to 🌤 Book IV), for *Rise of the Draco Warriors and the Order of the Flaritivan Dragons*, set in the Aether:
  - the preface and seven chapters (XXIX–XXXV);
  - the great warrior Kaedrin Vey, with his Corinthian and Draco forms and the transformation between them;
  - six primordial spirits, the dragons of the Aether, seven enemies, seven bosses and story characters;
  - the Aether kit of objects and a diorama;
  - level designs drawn room by room;
  - the story and lore pages.

  The pack is described in [BOOK-V-AETHER.md](BOOK-V-AETHER.md).

To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server changes. To preview Book V, open `Book-III-Model-Workspace/Claude-Workshop/index.html` through a static server and press 🐉 Book V.

# v1.6.1 — Emote wheel works in every camera mode

- **The emote wheel now selects in aim mode.** With the mouse locked to the camera, the pointer never moved, so the wheel stayed on one emote. The wheel now follows the mouse's movement while it's open and holds the camera still, so G → flick → release works in aim mode, with a free mouse and in classic camera alike.
- **Controllers:** while the wheel is held open, either stick picks the slot (the right stick first), and your champion stops walking until it closes.

To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server changes.

# v1.6.0 — Clearer skies, rebindable controls

- **Caelifex clouds no longer block the view.** The cloud banks now rise out of the cloud sea but always stay below every floor you can walk on, in the kingdom and in every Book IV chapter. A cloud the camera drops into (a fall off the edge) hides until the camera is clear of it. Bright sky scenes also bloom less, so the white haze over cloudstone floors is gone.
- **Props step aside for the camera.** Cloud trees, statues, lamps, banners, sky pillars, minarets, islands, ships and signs fade out while they're between the camera and your champion, and come back when they're not.
- **No more texture tearing on Book IV models.** The flickering stripes on the sky bridges, island rims, plaza mosaics, ship decks, the brass arch, the sun-well and the ledger floor came from surfaces sharing the same plane. Those layers are separated now, and each bridge underside follows its bridge's slope instead of stepping through it.
- **Book IV dialogue shows the right face.** Objective lines are spoken in turn by each chapter's own cast (Aerin, Odalys, Tavi, Vellum, Aurealius, Ilsabet, Herald Signa), and Herald Signa, Ilsabet and Brann show their own models in every dialogue frame instead of Starr's.
- **Emote wheel on G** (it was T, which also opens chat in Multiplayer).
- **🎮 Controls menu** (top bar): change the key for every action and menu (movement, jump, sprint, roll, block, attack, all seven abilities, camera, emote wheel, journal, lore, codex, stats, champion select, chat, profile, friends, ready check, map, sound). A **Controller** tab supports standard gamepads (Xbox, PlayStation and most others): the left stick moves, the right stick turns the camera (with invert and speed options), and every button can be changed. The hotbar shows your keys, and bindings are saved on each device.

To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server changes, and existing saves load without a reset.

# v1.5.1 — WebGL start-up fix

- **If the browser won't start 3D graphics (WebGL),** the game now retries with gentler graphics settings. If every attempt fails, it shows a screen explaining the fix (restart the browser, turn on graphics acceleration) instead of freezing on "Building the Hub…". Before, the error stopped the game's code partway through, which caused the follow-on errors (`sparks`, `CATI`, `Hooks` is not defined).
- If the browser drops the 3D graphics during play, the same screen appears with a Try again button.

To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server changes.

# v1.5.0 — AI Players

- **12 AI players** (7–15, you choose) live on the multiplayer server as real accounts. Each has its own name, personality, champions, levels and story progress.
- **They play like people:** they walk the hub, emote, chat with each other and with you, swap and level champions, and run the story in their own groups.
- **Play an arena with them:** they invite you to parties before a chapter. Ready up and they come in with you, fighting with their own champion's abilities. You can also invite them, and they answer your ready checks.
- **Guilds:** Kestrel_Vane runs the Open Sky Wardens and Corvid88 runs the Rift Runners. Other AI players join, talk in guild chat and invite players who have no guild.
- **Fixes:** only people can host a room, so the enemies in a chapter always run on a person's game. Sky clouds built without a seed no longer produce broken (NaN) geometry.

Read [AI-PLAYERS.md](AI-PLAYERS.md) for the roster and settings (`AGENTS=0` turns them off; `AGENTS_LABEL=1` tags their names with `[AI]`). To deploy, update the server (`nca_server/`, including the new `lib/agents.js`) and replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). Existing saves load without a reset. The Book V brief, *Rise of the Draco Warriors and the Order of the Flaritivan Dragons*, is recorded in [LORE-CANON.md](LORE-CANON.md).

# v1.4.0 — Book IV · Caelifex, The Builders of the Open Sky

- **Book IV, Chapters XXII–XXVIII:** sky chapters where a fall costs a quarter of your health, walkable ships, ground chapters in the kingdom's shade, and the Spiral Archive inside the pillar.
- **Caelifex:** the kingdom as its own explorable map, the first entry under Book IV in the chapters menu, with a portal to every chapter.
- **Enemies and bosses:** 16 fast, hard-hitting, squad-minded enemies and 7 far larger bosses, each with its own phases. Optimar is a five-phase raid boss.
- **Champions:** Aerin Vale, Odalys Brightwell, Tavi of the Groundborn and Magister Vellum, on keys 1–4, E and F.
- **Physical walls:** walls raised by abilities and bosses block movement and shots.
- **Emote Wheel for every champion:** hold T, or tap 🙂 on phones, with earned and shop emotes. Emotes are visible in Multiplayer.
- **28 Book IV lore pages,** plus the Starr and Aurealius canon revisions.
- **Fix:** enemy attack indicators no longer get stuck after the attack, the enemy's death or a room change.

Read [BOOK-IV-CAELIFEX.md](BOOK-IV-CAELIFEX.md). To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server, Railway or Wix payment changes, and existing saves load without a reset.

# v1.3.0 — Adventures and Lore Pages

- **Adventures in the Atlas:** the Templates tab is now **🧭 Adventures**, with styled cards, a storyboard page for each adventure and filters for every list (game type, who made it, features, length and enemies). NCM Towers is listed as an Adventure.
- **The Labyrinth:** a generated three-ring maze played with your own champion. It has the bell and shifting walls, teleport and jump pads, conveyors, traps, shrines, Pell's stall, mimics, elites, Gilded Runners, Mossbacks and the Unturning, a stalker that becomes the final boss. You can add modifiers, party scaling applies in Multiplayer, and clears earn bronze, silver and gold medals.
- **The Grove:** fishing from the dock (eight species and a journal) and six garden plots that grow in real time.
- **100 lore pages** across Books I–III, two interludes and the Adventures. Pages drop from foes and chests, bosses always drop their own, and you read them in the Lore menu (L).

Read [ADVENTURES-AND-LORE.md](ADVENTURES-AND-LORE.md). To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server, Railway or Wix payment changes, and existing saves load without a reset.

# v1.2.1 — Book III · Ethopraxia complete (Chapters I–VII)

- **v1.2.1:** the Book III champions no longer crowd the chapters gate in the hub. Only Aequa Lis stands beside it; saves that already had the others are cleaned up on load.

- **Chapters IV–VII:** The Witness Garden (Silentia, the Hush Regent), The Work of Repair (Magnifex, the Grand Vow), The Unbought Pardon (Venial, the Pardon-Seller) and The Concordant Trial (Absolon, the Unrevised, with Aequivar at your side). Book III now has all seven chapters.
- **Thirteen new enemies** with new movement styles: burrowing, clinging, splitting, turret-building, healing, lobbing, reviving, spinning, rook-dashing and beam-sweeping.
- **Frenzy and enraged phases** for all seven Book III bosses on every difficulty, each with its own barrage and projectile.
- **Ground hazards:** thorns, Hush domes, molten gold, gilt, wax, echo pools, sun/ember ground and rule lines that hurt, slow or silence you while you stand in them.
- **Fix:** champion abilities no longer come off cooldown at random (level-up, ally kills, save sync). See `COOLDOWN-RESET-FIX.md`.

Read [BOOK-III-ETHOPRAXIA.md](BOOK-III-ETHOPRAXIA.md). To deploy, replace both game HTML copies (`index.html` and `nca_server/client/hub_showcase.html`). There are no server, Railway or Wix payment changes, and existing saves load without a reset.

# v1.1.9 — Book III Chapters I–III
Chapter III (Aequivar), five new champions, new enemy behaviours (now described in BOOK-III-ETHOPRAXIA.md).

# v1.1.8 — Book III Chapters I–II
Chapters I–II, Lexa Pactwright and Ethon, six enemies, two bosses (now described in BOOK-III-ETHOPRAXIA.md).

# v1.1.7 — large-map loading and save correction

Fixes the recolored-object loading crash shown in the Console screenshot, confirms browser save success before leaving the builder, adds durable build backups and renders terrain in smaller sections. Read [LARGE-MAP-LOADING-FIX.md](LARGE-MAP-LOADING-FIX.md) for installation and validation. **Before refreshing a still-open frozen tab**, read [RECOVER-YOUR-MAP.md](RECOVER-YOUR-MAP.md).

Replace both deployed game HTML copies and deploy the included server preservation change while retaining Railway configuration and persistent data. No Wix payment changes are needed. Existing saves load without a reset; Book III models and other assets are retained from v1.1.6.

The following sections document earlier features and fixes. For this release, use the installation steps in `LARGE-MAP-LOADING-FIX.md`.

# v1.1.6 · Custom scene size

See `CUSTOM-SCENE-SIZE-FIX.md` for installation, scope and validation. Custom map dimensions no longer have a configured maximum. Corrected Book III model-workspace files are included.

# Neon Codex Massive — Cash Shop, Sky Enemies & NCM Towers

Version 1.1.5 · Cash-shop UI correction, retaining the v1.1.4 pickup and warning fixes.

For this update, read [`CHECKOUT-FIX.md`](CHECKOUT-FIX.md). Replace the game HTML; install the included corrected Wix `ncm-service.js` if the Secrets v2 correction is not already installed. The existing Wix page code already opens Wix’s standard payment popup. Railway server runtime files remain unchanged.

**Book II verification update:** the shared fixes also cover all seven chapters of **The Rise of the Corinthians**. The included regression test now exercises health/XP/star drops, kill reward refreshes, exact-target XP absorption and native enemy warning cleanup in every Book II chapter, plus native boss warnings. This verification update changes no game runtime files.

## Install this correction

**Updating from v1.1.3:** replace the deployed `index.html` with this version and reload the game. If Railway serves `/play/` from `nca_server/client/hub_showcase.html`, replace that HTML too. Both updated clients are included. This patch changes no Railway server logic, account data, configuration or save formats. Keep your current assets and persistent volume.

The patch detaches XP animation meshes before save/stat refreshes clear their animation records, fixes absorption when an orb reaches the exact target position, and clears enemy warning lines on interruption, death, reset and multiplayer host handoff. Expired spell circles are removed before their callback runs, so a callback failure cannot strand or repeatedly trigger a warning. Health/XP/star pickup collection is covered by the new regression tests; reward amounts and pickup physics are unchanged. See [`PICKUP-TELEGRAPH-FIX.md`](PICKUP-TELEGRAPH-FIX.md).

**Updating from an older version than v1.1.3:** also deploy the included v1.1.3 Railway server changes for the earlier prestige correction. Keep your Railway address, environment variables, accounts and persistent data volume. Do not reset chapter or champion progress.

Both clients retain `wss://neon-codex-massive-production.up.railway.app`.

- Restores original enemy types on chapter spawners changed by the earlier flyer migration, using the original supplied game's roster.
- Keeps the original chapter pools, enemy counts, bosses, existing flying creatures, quest tags and saved spawner IDs.
- Adds separate single-creature encounters: **1 / 2 / 2 / 2 / 3 / 3 / 3** new flyers across Chapters I–VII. No original group is removed to make room for them.
- Redesigns the three new flyers with layered carapace/armor, bone wing frames and native-style glowing runes, while keeping their established attacks and chapter/difficulty scaling.
- Fixes prestige resets being overwritten by old level-30 saves across browser storage, IndexedDB, account sync, legacy saves and daily backups. Keeps the existing +10% stat-rank bonus per prestige and independent champion records. See `PRESTIGE-FIX.md`.
- Retains the v1.1.2 Towers model/combat fixes, cash shop, Wix integration and elite counter fixes.

Read [`STORY-FLYER-FIX.md`](STORY-FLYER-FIX.md) for the placement counts, repair behavior and model preview.

## Start here

1. Open a terminal in `nca_server`.
2. Run `npm ci`, then `npm start` (Node 18 or later).
3. Open `http://localhost:8080/play/?server=ws://localhost:8080` while keeping the complete extracted folder together.
4. Choose **Campaign** for a local game or **Multiplayer** for online accounts and matchmaking.
5. Visit the **Hub Atlas → Templates → NCM Towers**. Author: **NCM**.

For an existing hosted game, follow the version-specific update steps above. Keep your existing `DATA_DIR`/Railway volume. This ZIP intentionally contains no player/account save files.

**Real-money checkout requires the included Wix installation.** Read [`docs/WIX-CASH-SHOP-SETUP.md`](docs/WIX-CASH-SHOP-SETUP.md). The supplied game contains the shop and working integration code; downloading this ZIP does not install code into your live Wix site or activate a payment provider.

## Included changes

- **Cash shop:** five star packages; direct cash unlocks for all 18 paid champions; original Lucia, Luxio and Corinthian Bundle promotional buttons use the same checkout. Every paid champion can also be unlocked using stars.
- **Pricing:** standard paid champions **$2.99**. **The Prime Corinth, Luxio, Lucia, Convex Dialatus, Rhoka and Alita: $5.99** each. Original Corinthian bundle stays **$10.99**, including both alternate designs. Starter champions remain free.
- **Flying enemies:** **Rift Manta** (telegraphed dive), **Storm Skimmer** (projectile fan) and **Dusk Vespid** (delayed spell circles). Added to the Codex and builder creature catalog, with a few separate additional spawners in the first seven chapters. Original enemy pools and spawners remain intact. Chapter and difficulty multipliers apply normally. Spawner IDs, tags, counts, quest requirements and saved kills are preserved.
- **Elite stats:** counts both rarity elites and older Swift/Ironclad/Volatile/Frenzied modifiers, with no double count for a creature having both. Repairs incomplete arrays and reconciles recoverable saved counts. All three browser/server save merge paths now merge rarity counters by their highest values instead of discarding newer equal-length arrays.
- **NCM Towers:** a playable official Atlas template with three lanes, nine lane towers per team, inhibitors, two nexus guards per team, a nexus, minion waves, jungle camps, team selection, respawns, recall, match levels/gold, a tactical map, and victory/defeat results. It uses existing champion and monster assets.

## Shop catalog

| Package | Stars | USD |
| --- | ---: | ---: |
| `stars_100` | 100 | $0.99 |
| `stars_550` | 550 | $4.99 |
| `stars_1200` | 1,200 | $9.99 |
| `stars_2600` | 2,600 | $19.99 |
| `stars_7000` | 7,000 | $49.99 |

There are no subscriptions. Prices are configured in `nca_server/lib/catalog.json`; run `python3 scripts/build-client.py` after a catalog change to regenerate both HTML files and the Wix catalog. Deploy the updated Wix catalog too.

## Files

| Location | Purpose |
| --- | --- |
| `index.html` | Standalone game, with inline expansion code and existing embedded art |
| `music/` | Existing seven-track soundtrack |
| `nca_server/server.js` | Updated WebSocket/HTTP multiplayer server and signed Wix endpoints |
| `nca_server/client/hub_showcase.html` | Matching client copy, retaining the original relative music path |
| `nca_server/lib/towers-engine.js` | Shared authoritative Towers simulation; offline Campaign uses the same code |
| `nca_server/lib/towers-service.js` | Rooms, matchmaking, team operations and server snapshots |
| `nca_server/lib/catalog.json` | Canonical purchasable SKUs and prices |
| `nca_server/client/extensions/` | Readable expansion source used to build the inline client |
| `wix/backend/` | Installable Velo Web Module, payment service, catalog and event handler |
| `wix/page-code/` | Page code for the Wix game HTML component |
| `docs/` | Wix installation, Towers rules, protocol, upgrade notes and validation report |
| `scripts/build-client.py` | Rebuild expansion scripts into both clients; no Python packages needed |
| `nca_server/test/` | Original regression suite and new engine, integration, Codex and payment checks |

## Hosting and configuration

Run the server with the same environment variables as before:

- `PORT` (default `8080`).
- `DATA_DIR` pointing at persistent storage; existing Railway volume detection remains supported.
- `WIX_SHARED_SECRET`, identical to Wix secret `NCA_SECRET`.
- `ALLOWED_ORIGINS` for the origin that hosts the game iframe. Include that origin when restricting WebSocket connections.
- `DEV_GRANT=1` **only on a separate test server**, with `?wixtest=1` on the game URL.

Both game files default to the original production Railway endpoint above. For local server testing, use the explicit `?server=ws://localhost:8080` URL in the start instructions. For a deliberate deployment change, edit `NCA_CONFIG.server` in the root `index.html` and run the build script; it preserves that configuration. Explicit URL overrides and existing saved server preferences retain their original behavior.

The optional `/play/` route expects the complete package layout. Existing separate frontend hosting still works; the client inside `nca_server/client` is supplied for compatibility. Keep the soundtrack alongside the root `index.html`.

New `economy.json` is an atomic checkpoint of accounts and purchase receipts. It is authoritative on startup and migrates automatically from the existing JSON files. Back up the **entire** data directory, including this file. Do not restore only `players.json` or delete `economy.json` independently. Ongoing Towers matches are in memory; a server restart ends those matches while preserving accounts and purchases.

## Validation

Run `npm test` and `node test/pickups-telegraphs.js` from `nca_server` (Node plus Python 3 for the build-configuration regression checks). See [`docs/VALIDATION.md`](docs/VALIDATION.md) for the exact checks and the remaining live Wix/browser verification steps.
