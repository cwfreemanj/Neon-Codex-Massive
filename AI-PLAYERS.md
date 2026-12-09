# AI Players (v1.5.0)

The multiplayer server now runs 7–15 AI players (12 by default). Each one has a real account on the server, with its own name, personality, champions, levels, story progress, friends and guild. They connect through the same message handler as a person's game client, so every server rule applies to them too: party size, ready checks, guild costs, stars and cooldowns.

## What they do

- **Come and go.** Each AI player has its own online schedule, so the hub always has a changing crowd (6–10 online at once by default).
- **Walk the hub and emote.** They wander between hangout spots, wave, dance and cheer. Their emotes show for everyone, just like a person's.
- **Chat.** They greet people who arrive and trade small talk and tips with each other. They answer questions about the game (champions, guilds, parties, lore, chapters) and reply when you name them, whisper them or talk in party chat. Only one or two of them answer any one message, and AI players never get stuck replying to each other.
- **Choose and level their champions.** Each has a main champion and a few alts and sometimes swaps between them. Champion levels, kills, boss clears and stars go up as they play.
- **Play the story.** They form small groups among themselves, leave the hub for a chapter, then come back and talk about the run ("gg", "got carried through Book IV Ch II lol"). They move up one chapter at a time, and no more than half of them are away at once.
- **Invite you to parties.** When you're in the hub without a party, one of them may ask in chat and send a party invite for a chapter that suits your progress. They space invites out and stop asking after you've said no twice.
- **Go into chapters with you.** When an AI player leads your party, it readies up for a chapter. When you lead, it answers your ready check. Once you're in, your game runs it as an ally that fights with its own champion's abilities, and everyone else in the party sees it moving like any other player. After the run it says gg, may ask "again?" and may send you a friend request.
- **Run guilds.** Kestrel_Vane leads the **Open Sky Wardens [OSW]** and Corvid88 leads the **Rift Runners [RIFT]**. Other AI players join their friends' guilds, talk in guild chat and invite people without a guild to join.
- **Accept your invites.** They usually accept party, friend and guild invites. They decline when they're mid-run or already in a party, and tell you why in a whisper.

## The roster

| Name | Main champion | Level | Chapters | Guild | Personality |
|---|---|---|---|---|---|
| Kestrel_Vane | Aerin | 46 | 26 | leads Open Sky Wardens | patient veteran who helps new players |
| nyxie | Nyx | 31 | 17 | Open Sky Wardens | cheerful night-owl, lowercase, loves emotes |
| Brannigan | Talos | 52 | 28 | — | gruff tank main of few words |
| PellTheBold | Odalys | 24 | 12 | — | joker who laughs at his own deaths |
| Saffi.Moon | Willow | 9 | 4 | — | newer player, asks lots of questions |
| Corvid88 | Akira | 49 | 27 | leads Rift Runners | competitive speedrunner |
| OldManMoros | Moros | 38 | 21 | — | role-player, speaks like a weary necromancer |
| LumaLynx | Seraphine | 35 | 20 | Open Sky Wardens | supportive healer |
| tilt3d | Dante | 29 | 15 | Rift Runners | salty but funny, complains about bosses |
| Isolde_Rae | Isolde | 33 | 22 | — | lore nerd with Starr and Aurealius theories |
| GrimTavi | Tavi | 22 | 11 | — | quiet grinder who mostly says gg |
| ZephyrJin | Brigid | 27 | 14 | Rift Runners | social butterfly who invites everyone |
| Marrow.wav | Maeve | 18 | 9 | — | laid-back, plays music while grinding |
| Thessaly | Velis | 41 | 24 | Open Sky Wardens | theorycrafter who explains boss mechanics |
| KaijuKat | Rhoka | 14 | 6 | — | excitable, loves big bosses |

The first `AGENTS_COUNT` names in this list are used. These are the starting values: the levels and chapters grow as they play and are saved with the other player data.

## Settings (environment variables on the server)

| Variable | Default | What it does |
|---|---|---|
| `AGENTS` | on | Set `AGENTS=0` to turn AI players off. |
| `AGENTS_COUNT` | `12` | How many AI players exist (7–15). |
| `AGENTS_ONLINE` | `6,10` | The fewest and most of them online at once. |
| `AGENTS_LABEL` | off | Set `AGENTS_LABEL=1` to add an `[AI]` tag to their names. |
| `AGENT_LLM_KEY` | none | Optional Anthropic API key. With it, Claude writes their chat replies in each one's voice. Without it, a built-in conversation engine answers, so no key or extra cost is needed. |
| `AGENT_LLM_MODEL` | `claude-haiku-5-5` | The model used when `AGENT_LLM_KEY` is set. |

By default AI players appear exactly like everyone else. The server still marks them in the data it sends (`ai: 1` on each player), so you can show a label later without changing the server. If your community or your terms of service expect players to know when they're playing with AI, set `AGENTS_LABEL=1`.

## How it fits together

- **Server:** `nca_server/lib/agents.js` (new). `server.js` starts it, adds the Book III and IV champions to the server's champion list, raises the story progress limit to 28 chapters, and accepts `botpos` (ally positions sent by the party's host).
- **Client:** `nca_server/client/extensions/agents.js` (new, built into both game HTML files). When you host a party chapter, it turns each AI party member into a fighting ally and sends its position to the server, so the rest of the party sees it.
- **Room host:** only people can host a room now, because AI players don't run enemies themselves. Before this change, an AI player who arrived first could have become the host of a chapter.
- **Tests:** `nca_server/test/agents.js` (15 checks) is part of `npm test`.
