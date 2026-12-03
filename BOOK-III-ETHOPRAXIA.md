# Book III · Ethopraxia — The Sembalist Perspective (v1.1.9)

Book III opens in the campaign after **Book II · Chapter VII** and has its own heading in the chapter list.
Chapters unlock in order. This release contains Chapters I–III.

| | Chapter | Place | Boss | New enemies | Earlier enemies mixed in |
|---|---|---|---|---|---|
| I | The Unkept Door (`ch15`) | The Commons Atelier | Promissor, the Absent Maker | Oathbound Husk, Idle Apprentice, Vowling | Bulwark, Corinthian Hatchling, Ember Imp |
| II | The Echo Market (`ch16`) | The Market of Echoes | Polyphon, the Grand Cantor | Mirror Cantor, Gilded Barker, Murmur | Nightstalker, Corinthian Chorister, Seraphling, Oathbound Husk |
| III | The Identical Rule (`ch17`) | The Court of Equal Measure | **Aequivar, the Concordant** | Ledger Warden, Witness Moth, Contrition Golem | Halo Warden, Corinthian Paragon, Longeye, Husk, Cantor |

Chapter III is built from the Book III arena models:
- The **Concordance Gate** guards the last room.
- The **Witness Cairn** sits in the Witness Garden side room.
- The **Lexipact Crucible** is the Repair Forge side room.
- New dressing: the **Grand Scales** and **Ledger stacks**, plus Book II columns and obelisks.

## Enemy behaviours
Every Book III enemy has its own behaviour instead of a stock archetype:

| Enemy | How it fights |
|---|---|
| Oathbound Husk | Heavy blows, and an oath-chain that drags you in. **Broken Vow** below 40% health: faster, and its blows slam. |
| Idle Apprentice | Leaps in hammer-first and lands with a quake ring. |
| Vowling | Darts in. Its wax seal bursts when it dies, so step out of the ring. |
| Mirror Cantor | Each volley repeats as a white echo. Its chorus wards nearby allies. |
| Gilded Barker | Raises a mirror guard, then shield-bashes. Lunges in from mid range. |
| Murmur | Fades out, reappears behind you and strikes. Its afterimage bursts. |
| Ledger Warden | Slow shield advance and telegraphed gavel blows. Every third blow becomes an **Absolute Verdict** line. |
| Witness Moth | Circles high, swoops through you in a line, and calls flares where you stand. |
| Contrition Golem | Heavy slams. When hurt it kneels to **Mend**: hit it hard to break the mend and expose it for 50% extra damage. |

## Boss moves
- **Promissor:**
  - quake lines;
  - key volleys;
  - opens the Unkept Door to call Husks, Apprentices and Vowlings;
  - slams and charges.
- **Polyphon:**
  - echoing fans of bolts;
  - two rings of sound to jump;
  - a chorus of clones;
  - blinks;
  - falling notes.
- **Aequivar:**
  - Concord Cleave, a 7m spin;
  - Praxis thrown out and back along a line;
  - a wing dive onto your position;
  - sun-and-moon beams in gold and fire waves;
  - the yin-yang balance test: two circles that burst one after the other;
  - calls Ledger Wardens.

  Below half health his fire side wakes: he moves faster, his wings open, and the balance test is unlocked.

## Champions (1000 ★ each)

| Champion | Lexicon idea | Playstyle |
|---|---|---|
| **Lexa Pactwright** | Lexipactia | Support artificer. Kept Word: real hits and heals earn Commitments, and three empower the next ability. |
| **Ethon, the Unsworn Witness** | Testimony | Polearm and lantern. Abilities mark foes and the third basic strike cashes in the mark. Has a front-facing counter. |
| **Velis Parrhen, the Open Voice** | Parrhecura | Bell-hammer sonic bruiser. Every third strike rings a cone. Cone stun, echoing sound lines, three rings of sound. |
| **Rennick Stant, the Bridge-Mender** | Reparastantia | Anchor-and-chain tank. Hooks and pulls foes, raises plank walls. Damage taken becomes Repair, which heals. |
| **Mirelle Thresh, the Threshold Walker** | Ethotransia | Form-swap duelist. The glaive splits into twin sabers, and every swap empowers the next two hits. |
| **Aequa Lis, the Even Hand** | Aequicrescence | Zone mage. Seed beds grow stronger every second, then Harvest bursts them. Dealing damage and healing within 4s balances the scales. |
| **Kael Enduran, the Long Watch** | Enduracura | Javelin marksman. Standing still steadies his throws. Stakes slow foes, Recall drags every javelin back, and Last Watch throws a rapid volley. |

All seven are registered in every table the other champions use:
- models, stances, clips and kits;
- the select screen, store order and unlock prices;
- ally AI and NPC dialogue;
- a training ground each.

They appear in the chapters: Rennick in I, Velis in II, and Aequa, Mirelle and Kael in III. Lexa, Ethon and Aequa wait in the hub.

## Files
- `nca_server/client/extensions/book3.js` is the whole Book III module. `scripts/build-client.py` inlines it into both clients.
- `Book-III-Model-Workspace/Claude-Workshop/` holds the model workshop and its source parts. To rebuild the module and both clients after editing a model, run `sh src/build-book3.sh` from that folder.
- Deploy by replacing both game HTML copies. There are no server, Railway or Wix changes, and existing saves load without a reset.

## Checks
- `npm test`: 115 passed, 0 failed.
- Played in a local build with no errors:
  - Chapter III loads with its cast, props and NPCs.
  - All nine Book III enemy types used their new behaviours in a live fight.
  - Every new boss move was forced and ran, including Aequivar's second phase.
  - Every combo strike and ability of the five new champions ran.
