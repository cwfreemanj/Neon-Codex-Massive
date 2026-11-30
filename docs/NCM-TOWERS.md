# NCM Towers — official template by NCM

## Entering a match

Open the Hub Atlas and choose **Templates → NCM Towers → Play**. Campaign creates a local match. Multiplayer uses the updated server.

- A party leader starts the normal 20-second party Ready Up. Every member must accept before transport. A decline, cancellation, timeout or membership change cancels the ready check.
- Each accepted party gets a new private instance. Other parties and public solo players cannot enter it.
- A player without a party joins an existing public lobby that has not started, or creates one.
- Public warm-up lobbies have **no configured player cap**. Hardware and network capacity still determine practical performance.
- The **60-second match countdown begins when the first player actually enters**. Later arrivals inherit that same deadline; joining does not reset it.
- At the deadline the match locks to newcomers. Existing match members can reconnect while that instance remains alive.
- Empty instances are removed after about three minutes; ended instances also expire after three minutes. A server restart clears running matches.

## Team terminal and spawn

The team terminal stands directly in front of the return portal in the staging area. Interact with it or use **Team terminal** in the match HUD. Choose Red or Blue to teleport to that nexus and set your match respawn point. You may change teams until the countdown ends. Team sizes are not forced to be equal.

Unassigned players are placed on the smaller team when the match begins. Players cannot leave the spawn area or damage enemies during warm-up. The deadline is fixed by the server; opening a menu cannot postpone it. Match operations and HP remain server-owned in Multiplayer.

If exactly one connected human is present at match start, the game randomly chooses one of the existing 24 champions for the opposing team. The AI has separate lane/combat logic: it pushes with minions, selects targets, fights nearby champions, uses its normalized skill attacks, kites when ranged, avoids unsupported tower dives, retreats to recover, and defends its base. This is independent of story-mode hired allies.

## Winning

Each side has three lanes with three towers in each lane. The **outer → middle → inner** order is enforced separately in each lane.

1. Push with your minion waves and destroy a lane's outer, middle and inner towers.
2. Destroy that lane's inhibitor.
3. Destroy both nexus guard towers.
4. Destroy the nexus to win.

Shielded structures reject damage until their prerequisites are met. A breached inhibitor regenerates after three minutes; destroying it produces super minions for the opposing lane while it is down. At least one inhibitor must remain down to damage the nexus defenses/nexus.

Towers prioritize opposing minions. They switch to an enemy champion who attacks a defending champion nearby. Towers fire only at targets within range. Friendly champions, minions and structures cannot damage one another.

## Minions, jungle and progression

The first wave spawns at match start, followed by waves every 25 seconds in all three lanes for both teams. Melee and caster minions follow lane waypoints, stop to fight opponents, and continue their push. Every third wave includes a siege minion. Waves strengthen as the match goes on.

The four jungle camps use existing golem/hexer assets. Camps retaliate when attacked, return and recover after losing their target, and respawn 45 seconds after being cleared. Clearings between the lanes use the existing forest, rocks, bushes and crystal assets.

Nearby teammates gain **match-only gold and XP** from kills and structures, with passive gold over time. Levels raise match health and attack damage, up to level 18. Gold is a match score/resource in this first template; there is no additional item shop in this mode. Match gold and levels do not change your purchased stars or permanent champion progression.

## Fighting and recovering

Use the existing movement, attacks and ability controls. Enemy champions, minions, jungle monsters and structures are compatible targets for existing weapons and effects. The server applies normalized champion health, damage, armor, range and skill cooldowns, so permanent progression and browser-supplied damage amounts do not set PvP damage. Champion models, animations and attack/ability presentation come from the existing game.

The fountain heals and protects its own champions. A defeated champion respawns at their chosen team's nexus after a short level-scaled delay. **Recall** channels for five seconds, cancels if you move or take damage, and returns you to your team spawn. Leaving the match restores the ordinary game stat context.

This is the first playable PvP/AI template. The mode implements the lane-siege objectives requested; it has its own normalized combat/economy rules rather than reproducing every item, skill coefficient or ranked rule from another game.
