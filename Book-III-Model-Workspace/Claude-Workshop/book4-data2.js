/* =====================================================================================================
   BOOK IV · CAELIFEX — data pass 3: the rest of the book. More enemies, the story characters, the boss fights
   phase by phase, how each chapter's world should feel, Caelifex as an explorable hub, the full story and lore.
   ===================================================================================================== */
(()=>{const D=B4D;
/* ---------- fixes ---------- */
const ae=D.CHAMPS.find(c=>c.key==='aerin');ae.basic=['Lance Combo','Two quick thrusts, then a wide sweeping swing that cuts everything in front of you.','combo'];
ae.basicFx=[[.12,'wind',{c:0x5ad8ff,len:3}],[.45,'wind',{c:0x5ad8ff,len:3}],[.8,'slash',{c:0x5ad8ff,r:2.2}]];
ae.anims[3]='Lance Combo: thrust, thrust, sweeping swing';
const od=D.CHAMPS.find(c=>c.key==='odalys');od.origin=od.origin.replace('Puffin, her pocket blimp drone','Her rotary cannon is bolted along her right forearm like a gauntlet. Puffin, her pocket blimp drone,');
const sk=D.ENEMIES.find(e=>e.key==='skiff');sk.abil[0]=['Ballista Barrage','Locks on and fires a steady barrage: a heavy bolt every quarter second for 1.5 s. Every bolt is a visible projectile you can weave between.','fire',[0,.16,.33,.5,.66,.83].map(u=>[u,'volley',{c:0xffb347,n:1,spread:0,len:14,big:1}])];
sk.behave[0]='Keeps its distance and fires steady barrages of heavy bolts: always visible, always dodgeable';

/* ---------- ten more enemies ---------- */
D.ENEMIES.push(
 {key:'gearling',name:'Gearling',where:'Chapters XXII, XXV, XXVIII',role:'Swarm skirmisher',desc:'A clockwork imp from the Foundry, Corinthian Hell in miniature: copper body, ember eyes, a wind-up key in its back and a tail of chain. Gearlings come in packs of five and never stop moving.',
  behave:['Packs of five circle at the edge of your reach','One darts in to bite while the others fling hot rivets','When its key winds down it overclocks: faster, then it bursts'],
  abil:[['Rivet Fling','Flings a hot rivet in an arc.','throw',[[.55,'volley',{c:0xff6a2a,n:1,len:8}]]],['Pounce','Leaps onto you and bites.','hop',[[.6,'slash',{c:0xff6a2a,r:1}]]],['Overclock','The key spins: twice as fast for 3 s, then it bursts.','stand',[[.3,'ring',{c:0xff6a2a,r:1.2}],[.95,'burst',{c:0xff6a2a}]]]],
  clips:['run','throw','hop','claw','death'],tactics:['Attacks from the side you are not facing','Retreats when hit, so another can dart in','Overclocks when the pack is down to one or two']},
 {key:'cherub',name:'Cloudstone Cherub',where:'Chapters XXII, XXIV, XXVII',role:'Flying support',desc:'A stone putto from Heaven’s half of the kingdom, with a cracked face and brass wings. Its halo shields the soldiers around it.',
  behave:['Hovers above the squad, out of melee reach','Throws its halo over an ally: a shield that absorbs one big hit','Dive-bombs anyone who reaches for a ranged weapon'],
  abil:[['Halo Ward','Lends its halo to an ally as a shield.','cast',[[.4,'dome',{c:0xffe6a0,r:1.1,z:3,dur:1.5}]]],['Stone Dive','Folds its wings and drops like a stone.','dive',[[.7,'ring',{c:0xffffff,r:1.6,z:3}]]]],
  clips:['hover','cast','dive','death'],tactics:['Stays above the squad’s strongest fighter','Shields whoever you are about to finish off','Kill it first or every fight runs twice as long']},
 {key:'corsair',name:'Deckhand Corsair',where:'Chapters XXIII, XXIV, XXVIII',role:'Boarding raider',desc:'A sky raider in a patched coat and goggles, with a cutlass and a grapple pistol. Corsairs board from skiffs and swing between ships.',
  behave:['Boards from skiffs and swings in on grapple lines','Cutlass combo, then backs off','Uses the grapple to pull you toward the deck edge'],
  abil:[['Cutlass Flurry','Two fast cuts.','slash',[[.2,'slash',{c:0xff4fd8,r:1.3}],[.65,'slash',{c:0xff4fd8,r:1.3}]]],['Grapple Pull','Hooks you and drags you toward him, and the edge.','grapple',[[.25,'beam',{c:0xc8913a,len:8,w:.03,dur:.5}]]],['Boarding Leap','Swings in from a line.','hop',[[.8,'ring',{c:0xff4fd8,r:1.4}]]]],
  clips:['run','slash','grapple','hop','death'],tactics:['Fights near ledges and pulls you toward them','Two corsairs pull from opposite sides','Retreats to a skiff when hurt']},
 {key:'brute',name:'Boiler Brute',where:'Chapters XXIII, XXV, XXVIII',role:'Heavy juggernaut',desc:'A walking boiler on legs with piston fists and a screaming steam whistle. Slow until it isn’t.',
  behave:['Builds pressure (the gauge on its boiler climbs), then charges','Steam blast cone that pushes you away','Its boiler is the weak point: hit it from behind'],
  abil:[['Pressure Charge','The whistle screams and it charges in a straight line.','dash',[[.3,'wind',{c:0xe8e8f0,len:6}]]],['Steam Blast','A cone of scalding steam.','roar',[[.35,'smoke',{c:0xe8e8f0,r:3,z:2,dur:1.5}]]],['Piston Slam','Both fists into the floor.','slam',[[.6,'ring',{c:0xff6a2a,r:3}],[.62,'burst',{c:0xff6a2a}]]]],
  clips:['walk','dash','roar','slam','death'],tactics:['Charges across the arena to break up groups','Waits for the squad to pin you, then charges','Turns slowly: circle it and hit the boiler']},
 {key:'rivetspider',name:'Rivet Spider',where:'Chapter XXIV',role:'Trap layer',desc:'One of Apollyx’s little builders: six legs, three blue eyes and a rivet gun for an abdomen. It lays rivet mines across the span.',
  behave:['Lays a rivet mine every few seconds along your path','Scuttles under span segments and out of reach','Fires rivets in short bursts'],
  abil:[['Rivet Mine','Drops a mine that bursts when stepped on.','lay',[[.5,'zone',{c:0x5ad8ff,r:.8,dur:2}]]],['Rivet Burst','Three quick rivets.','fire',[[.2,'volley',{c:0x5ad8ff,n:1,len:9}],[.45,'volley',{c:0x5ad8ff,n:1,len:9}],[.7,'volley',{c:0x5ad8ff,n:1,len:9}]]]],
  clips:['walk','lay','fire','death'],tactics:['Mines the route you will have to take','Hides under segments that are about to collapse','Comes in threes to cover a whole span']},
 {key:'levydrone',name:'Levy Drone',where:'Chapter XXV',role:'Buff thief',desc:'A coin-collector from the Aerarium: a ring of spinning coins, two grabbing claws and a magenta lens. It takes what you have.',
  behave:['Steals one of your buffs and carries it to its allies','Flees with what it stole','Drops the stolen buff back when destroyed'],
  abil:[['Levy','A beam that strips one buff from you.','tally',[[.4,'beam',{c:0xff4fd8,len:8,w:.06,dur:.6,y:1.5}]]],['Coin Scatter','Flings its coins outward.','rings',[[.3,'spiralOut',{c:0xffc35a,n:10,y:1.5}]]]],
  clips:['hover','tally','rings','death'],tactics:['Targets whoever has the most buffs','Hides behind shield soldiers','Two drones pass a stolen buff between them']},
 {key:'falxman',name:'Highland Falxman',where:'Chapter XXVI',role:'Groundborn warrior',desc:'A warrior of Dacia Below in fur and storm-blue war paint, with a two-handed falx. Defending his home, and very good at it.',
  behave:['Fights in pairs: one hooks your guard, the other cuts','Hooks shields aside with the falx','Falls back to the storm-lanterns to be healed'],
  abil:[['Guard Hook','Hooks your weapon aside: your next block fails.','hook',[[.3,'slash',{c:0x7ab8ff,r:1.2}]]],['Falx Reap','A heavy two-handed cut.','reap',[[.5,'slash',{c:0x7ab8ff,r:2.2}]]]],
  clips:['run','hook','reap','death'],tactics:['Pairs up to break your block','Fights on the high ground','Will not chase you past the sun-wells']},
 {key:'seer',name:'Storm-Lantern Seer',where:'Chapter XXVI',role:'Groundborn shaman',desc:'An elder who carries a storm-lantern on a staff. Seers call lightning on invaders and ward their warriors.',
  behave:['Stands back by a storm-lantern post','Calls lightning on a marked circle','Wards nearby warriors against the next hit'],
  abil:[['Call the Storm','Marks a circle; lightning strikes it.','cast',[[.3,'zone',{c:0x7ab8ff,r:2,z:4,dur:1}],[.8,'lightning',{c:0xbfefff,n:1,z:4}]]],['Storm Ward','Wards the warriors near it.','raise',[[.5,'ring',{c:0x7ab8ff,r:4}]]]],
  clips:['float','cast','raise','death'],tactics:['Always behind the warriors','Calls the storm on your escape route','Moves between lanterns: break the lanterns to stop it']},
 {key:'echo',name:'Frieze Echo',where:'Chapter XXVII',role:'Carved legionary',desc:'A legionary carved into the Column’s frieze, stepping out of the stone with the old light glowing in its seams. It fights the way the Legion fought.',
  behave:['Steps out of the wall beside you','Forms shield lines with other echoes','Steps back into the stone when badly hurt, and heals'],
  abil:[['Gladius Thrust','A short, fast stab from behind the shield.','combo',[[.2,'wind',{c:0xffe6a0,len:2}]]],['Shield Line','Locks shields with the echoes beside it.','guard',[[.4,'wall',{c:0xd8d0bc,z:1.2,w:3,dur:2}]]]],
  clips:['march','combo','guard','death'],tactics:['Appears in the walls of the spiral as you pass','Shield lines block the stair: break through or go around','Heals by stepping back into the frieze; finish them first']},
 {key:'sentinel',name:'Laurel Sentinel',where:'Chapter XXVIII',role:'Elite praetorian',desc:'Optimar’s guard: half Heaven and half Hell, one feathered wing and one bat wing, a glaive of neon laurel. The finest soldiers Caelifex has.',
  behave:['Glides between platforms on its mismatched wings','Glaive sweep with a long reach','Blink-strikes anyone attacking Optimar'],
  abil:[['Laurel Sweep','A wide glaive sweep.','whirl',[[.2,'slash',{c:0x9dff7a,r:2.6}]]],['Blink Strike','Vanishes and strikes from behind.','blink',[[.6,'slash',{c:0x9dff7a,r:1.4}]]],['Wing Gust','Its two wings beat out of time: a gust that shoves you.','wingflare',[[.35,'wind',{c:0x9dff7a,len:6}]]]],
  clips:['glide','whirl','blink','wingflare','death'],tactics:['Guards Optimar’s anchors in the finale','Punishes anyone who turns their back to it','Always in pairs: one heavenly, one hellish in its rhythm']});

/* ---------- story characters ---------- */
D.NPCS=[{key:'herald',name:'Herald Signa',title:'Voice of the Imperator',where:'The Crown Forum (Caelifex hub)',desc:'Optimar’s herald, who greets every visitor at the Crown Forum with a brass trumpet and a banner. She announces each chapter’s portal as it opens. She believes every word she announces, which becomes harder as the book goes on.',
  lines:['“Welcome to Caelifex, the kingdom of the open sky! Mind the edges: the sky is very open.”','“The Imperator has opened the way east. The Pontifex Span awaits you.”','“I was told the land below was empty. I announced it. I am… reconsidering my announcements.”'],role:'Hub greeter, chapter announcer',clips:['idle','cast','wave','bow']},
 {key:'brann',name:'Quartermaster Brann Coalhand',title:'First mate of the Lantern Gull',where:'The Galleon Docks (Caelifex hub)',desc:'Odalys’s first mate: a stocky Groundborn engineer with a brass leg, a wrench and opinions. He runs the dock stall in the hub, and repairs things nobody asked him to.',
  lines:['“She’ll fly. She always flies. Don’t ask what’s holding the starboard fan on.”','“My people built half these pillars. Nobody up here knows our names.”','“Bring me cloud-brass and I’ll make you something that doesn’t explode. Mostly.”'],role:'Hub vendor (gear and repairs)',clips:['idle','slam','wave','laugh']},
 {key:'ilsabet',name:'Elder Ilsabet',title:'Keeper of the sun-wells',where:'Dacia Below (Chapter XXVI)',desc:'The eldest of the Groundborn, who has kept the sun-wells lit through a season of shade. She raised Tavi. She is the first person in the book to ask the champions what they intend to do about it.',
  lines:['“You came down from the sky. Everyone who comes down from the sky wants something.”','“Light a well for us, and I’ll tell you what the draco says.”','“Deceval is not wrong. He is only alone.”'],role:'Chapter XXVI guide',clips:['idle','cast','bow']}];

/* ---------- more sky kit ---------- */
D.KIT.push(['chportal','Chapter Portal','A stone gate with a neon arch, a swirling field and the chapter’s numeral on top. Caelifex has one for every chapter of Book IV.'],
 ['sunwell','Sun-Well','A Groundborn well of stored sunlight, kept lit through the shade. Chapter XXVI is fought around them.'],
 ['watchtower','Dacian Watchtower','A stone tower of the Groundborn highlands with a howling draco on its spire.'],
 ['stormlantern','Storm-Lantern Post','The highlands’ light in the shade. Seers draw their power from them.'],
 ['deckcannon','Deck Cannon','A brass broadside cannon for galleons, warships and the docks.'],
 ['lift','Pillar Lift','A rising platform between brass rails: how you climb the Crown Minaret and the pillars.']);

/* ---------- every boss fight, phase by phase ---------- */
const PH={columnar:[['I · The Herald','Full health','A ground fight at the pillar’s foot: March of the Frieze, Spiral Volley, Pillarfall.'],
  ['II · The Rising','At 66%','The arena itself lifts: the pillar you stand on rises into the clouds while the frieze bands turn faster. Ride the rising pillars beside it to reach the bands and break their carved legionaries.'],
  ['III · The Unfinished Band','At 33%','The blank band at the top lights up. The spirals reverse, shade spreads across half the arena, and the Herald’s gaze sweeps constantly. Break the capital to end it.']],
 aquilon:[['I · Broadside','Full health','On the dreadnought’s deck: Broadside, Propeller Gale, Talon Dive.'],
  ['II · Takeoff','At 60%','Aquilon tears free of the ship and circles the fleet. The fight moves across the decks of the Armada: grapple between the warship, Odalys’s galleon and the skiffs to stay in reach.'],
  ['III · Crash Course','At 25%','It rams the Imperatrix Ventorum. The deck tilts and burns, cannons roll loose, and you finish the fight on a sinking ship.']],
 apollyx:[['I · The Span','Full health','He builds as he fights: Lay the Span, Crane Hook, Compass Sweep.'],
  ['II · The Cage','At 60%','He walls you into a ring of his own construction and fights inside it. The walls are solid: break them or use them.'],
  ['III · Collapse','At 30%','The span starts falling apart. Segments dissolve on a rhythm; fight on the piers that are left while rivet rain marks where the next pieces will fall.']],
 census:[['I · The Count','Full health','Tally, Punch-Card Grid, Counting Rings.'],
  ['II · The Audit','At 60%','The forum floor turns into a ledger grid. Tallied players are swapped with each other; the grid fires in rows you must read and cross.'],
  ['III · The Recount','At 30%','The Engine splits into three counting rings that fly apart. All three must fall within 10 seconds of each other, or the count restarts.']],
 deceval:[['I · The King','Full health','Falx Reap, Draco Howl, Storm Spear, with his highland warriors at his side.'],
  ['II · The Storm','At 60%','The draco calls the storm. Lightning strikes the storm-lanterns and the warriors fall back to the sun-wells. Keep the wells lit or he heals from the storm.'],
  ['III · Unbowed','At 25%','For 5 seconds he cannot fall below 1 health, then a final slam that must be survived. He does not die. He yields, and will not kneel.']],
 legate:[['I · The Echo','Full health','Starfall, Gladius Lunge and frieze echoes stepping out of the walls.'],
  ['II · Testudo of Light','At 70%','He forms a testudo of golden shields with his echo legion. Break the formation from the sides; projectiles bounce off the front.'],
  ['III · The Climb','At 40%','The spiral turns and the arena climbs. Fight up the Column while scenes of the Legion’s victories light around you.'],
  ['IV · The Top Band','At 15%','At the uncarved band, the standard pulses sunburst zones. Starr half-recognises the binding seal; Aurealius half-recognises the Legate. Finish him at the blank stone.']],
 optimar:[['I · The Builder','Full health','Raise Pillar, Aqueduct Beam, Laurel Discs. Four Builder’s anchors must be held at once, one player each, to break his pillars.'],
  ['II · The Conqueror','At 80%','He calls the Armada. The party splits: two board the dreadnoughts to silence the broadsides, the rest hold the summit against Border Line and Laurel Sentinels.'],
  ['III · The Divided','At 60%','His two halves fight separately. The feathered side heals and shields; the bat-winged side burns and hunts. Split the party to pressure both halves at once.'],
  ['IV · The Grace','At 35%','The Rain of Grace begins and heals him. The sky bridges fall and become shelter: fight from under them.'],
  ['V · The Last Band','At 10%','The whole party channels together under the shelter to carve the last band of the Column. If the Grace finishes falling first, he heals and Phase IV begins again.']]};
for(const b of D.BOSSES)b.phases=PH[b.key].map(p=>[p[0]+' · '+p[1],p[2]]);

/* ---------- what each chapter's world should feel like ---------- */
const WORLD={22:{feel:'Ground, with the sky arriving','sky':'A dawn of peach and violet. Pillars cut the sun into long stripes of shade across the wheat.',ground:'The steppe: golden wheat, farmsteads and windmills. The chapter starts on the ground and ends on a pillar crown above the clouds.',travel:'Ride rising pillars; cross pillar crowns on brass catwalks.',sound:'Wind through wheat, then a deep hum as the stone rises.'},
 23:{feel:'Pure sky, no ground at all','sky':'Endless cloud below, a red sunset ahead and the whole Armada in the air around you.',ground:'None: every surface is a deck. Zeppelin gondolas, galleon decks, skiffs and the dreadnought.',travel:'Walk the decks, grapple between ships, fall and you drop back to the last deck.',sound:'Propellers, creaking rigging, wind and broadside thunder.'},
 24:{feel:'Sky, on something not quite finished','sky':'Bright high sky, a sea of cloud and the far shadow of the highlands below.',ground:'The Pontifex Span: arches on cloud piers, scaffolds, half-built segments that come and go.',travel:'Keep moving across segments that assemble and dissolve; cranes swing overhead.',sound:'Hammers, rivet guns and wind under the arches.'},
 25:{feel:'The city in the clouds','sky':'A neon dusk: magenta and cyan billboards against a deep violet sky.',ground:'Floating islands chained into a forum: markets, bath-houses, the column of laws and the Aerarium.',travel:'Cross between islands as they drift; lifts and chain bridges.',sound:'Crowds, market calls, music from the bath-houses, the Census Engine’s ticking.'},
 26:{feel:'Ground, under the sky’s shadow','sky':'Barely any: the underside of the sky kingdom, dark islands and pillar roots blocking the sun. Shafts of light through the gaps.',ground:'The highlands of Dacia: stone citadels, storm-lantern posts, pale fields and dry sun-wells.',travel:'Mountain paths and watchtowers; the pillar roots above drop rocks.',sound:'Storm wind, the draco’s howl and distant thunder.'},
 27:{feel:'Inside the oldest pillar','sky':'None: a hollow column lit by the frieze’s glowing seams, with a disc of sky far above.',ground:'The Spiral Archive: a stair climbing the inside wall, every step a scene of the Legion’s march.',travel:'Climb the spiral as it turns; the frieze opens into side galleries.',sound:'Echoing footsteps, a choir in the stone, the scrape of carving.'},
 28:{feel:'The roof of the world','sky':'Night above the clouds: stars, the whole kingdom lit beneath you, the Armada in the air.',ground:'The Crown Minaret’s summit and the bridges that fall around it.',travel:'Climb the minaret by lift and stair, then fight on a summit that changes shape each phase.',sound:'The kingdom’s hum, wind, the Grace falling like rain on brass.'}};
for(const c of D.CH)c.world=WORLD[c.n];
D.SKYRULES=['Sky chapters never show ground underfoot: a cloud sea below, other islands and ships in view, wind you can see (streamers, cloud drift, particles).','Ground chapters (XXII’s steppe, XXVI’s highlands) always show the sky kingdom overhead: pillars, island undersides and shadow.','Book IV’s light is its own: low sun, long shadows, neon at dusk and night. Nothing like the Order’s halls, Book II’s heavens and pits or Book III’s commons.','Every chapter has a new traversal idea: rising pillars, ship decks, dissolving bridges, drifting islands, mountain paths, a turning spiral, a lift to the summit.'];

/* ---------- Caelifex, the explorable hub ---------- */
D.HUB={name:'Caelifex',sub:'The kingdom itself, explorable between chapters',
 about:'Caelifex is its own map, opened from the chapter menu (its own entry at the top of Book IV). Walk the whole kingdom: five islands on their pillars, the bridges, the docks and the ships moored there. A portal for every chapter stands where that chapter begins. The chapters are also in the chapter menu as usual.',
 districts:[['Crown Forum','The centre: the Crown Minaret and its lift, two monolithic towers, the colonnade, neon billboards and Herald Signa.'],['The Ember Foundry','Corinthian Hell: obsidian halls, smoking stacks, ember cracks and a crane.'],['The Gilded Quarter','Corinthian Heaven: the gilded dome and two minarets.'],['Galleon Docks','The mooring mast and its zeppelin, a galleon at the pier you can board, deck cannons and Quartermaster Brann’s stall.'],['Hanging Gardens','Trees with neon fruit, a little dome and the Undersky Well, a hole in the clouds looking down on Dacia.'],['The Root Terrace','A ring around the Crown Forum’s oldest pillar, below the island, reached by two stair-bridges: the Column’s doorway.']],
 portals:B4M.PORTALS.map(p=>[p.n,p.name,p.why]),
 more:['The moored galleon and the zeppelin gondola are walkable; a ship sails the hub’s ring route and can be boarded at the docks.','Edges are real: fall and you lose 25% of your health and return to the last safe deck.','Players meet each other in the hub in Multiplayer, like the main hub.']};

/* ---------- the story ---------- */
D.STORY={acts:[['Act I · The Kingdom Rises','Chapters XXII–XXIV','Caelifex appears and it is glorious. Aerin, Odalys and the company see it from the inside: pillars, an armada, a bridge to the horizon. Only small things are wrong: shade on the wheat, a log that does not count people, a shadow pointing at the mountains.'],
  ['Act II · The Cost','Chapters XXV–XXVI','The Forum counts the Groundborn as materials. Vellum sees the Order’s letters on the column of laws. Tavi takes the company down into Dacia, and Deceval fights them for his people’s sun. The book turns.'],
  ['Act III · The Foundation','Chapters XXVII–XXVIII','Inside the oldest pillar: the Legion of Caelifex, the Column, Curator Starr’s seal and the blank band. Then the Crown Minaret: Optimar, the Grace, and the choice to build and then come down.']],
 arcs:[['Starr and Aurealius','Two forms of one spirit, remembering. In XXII Starr feels the pillars hum like the Aurealia. In XXV the Order’s letters feel familiar to Aurealius. In XXVII Starr half-recognises the binding seal and Aurealius half-recognises the Legate. Neither can say why yet. In XXVIII they stand together under the Grace, and for one moment both remember the same thing.'],
  ['Aerin Vale','From “the land below is empty” to flying the company down to it. She learns the kingdom’s maps are wrong and decides to redraw them.'],
  ['Odalys Brightwell','From listing passengers as sundries to tearing the page out of Aquilon’s log and breaking the Armada line in XXVIII. Still owes everyone money.'],
  ['Tavi of the Groundborn','From smuggling families down to carrying the draco up. Learns that Deceval was right and that being right is not enough.'],
  ['Magister Vellum','From recording the kingdom’s founding to finding her own Order’s founding written on its pillar. Asks Starr, the Curator, the question nobody else will.'],
  ['Deceval','A king nobody listened to. Beaten, he will not kneel, and gives Tavi the draco instead. He arrives at the summit in XXVIII with his warriors.'],
  ['Optimar','Never thought about leaving. Learns brevity: “A builder who never leaves is only a wall.”'],
  ['Herald Signa','Announces everything, believes everything, and in XXVIII makes the only announcement she wrote herself.']],
 interludes:[['Between XXIV and XXV','Odalys and Brann repair the Lantern Gull’s starboard fan at night. Brann says his people built half the pillars and nobody up here knows their names. Odalys writes them down.'],['Between XXVI and XXVII','Ilsabet lights the last sun-well. Starr stares at it for a long time and says it looks like something they used to keep.']]};
D.LORE4=[
 ['ch22','The First Morning of Shade','A farmer of the steppe','The sun came up and then went out again, in stripes. My son ran from one stripe of light to the next, laughing. I did not laugh. I was counting how many rows of wheat were under the shade.'],
 ['ch22','Aerin’s Survey Order','Wingwright Academy, sealed orders','Survey the land below for the next ring of pillars. Note terrain, water and obstacles. The land is empty. (Margin, in Aerin’s hand: it is not empty. There is a boy running between the shadows.)'],
 ['ch22','The Hum','Starr, to no one in particular','The pillars hum. Not loudly. The same note the Aurealia made, the nights I could not sleep. I do not know how I know that.'],
 ['ch22','Columnar','Carved on the blank band','I was carved with every victory before it happened. I was told that was the same as winning. The band at my top was left blank, and it is the only part of me that ever felt like mine.'],
 ['ch23','Rules of the Armada','Posted on every gun deck','The border moves; the fleet moves with it. What is under the border is not the fleet’s concern. Report any population to the Census. (Scratched under it: we never have.)'],
 ['ch23','The Gull’s Debts','Odalys Brightwell','I owe the Forum, the Foundry, three harbourmasters and a woman in Dacia who fixed my fan for free. That last one is the only debt I intend to pay.'],
 ['ch23','Corsair Song','Sung on the skiffs','The sky is wide and the deck is small, so hold the line and don’t you fall. The sky is wide and the law is far, so take what floats and leave what are.'],
 ['ch23','Aquilon','From its last clean log entry','Border advanced. Weather fair. Fleet nominal. I have flown over the same mountains forty times. I have never once been told to look down.'],
 ['ch24','Twenty Piers','An apprentice of the Span','Twenty piers, and not one stands on stone. The Bridgewright says stone is for people who intend to stay. I asked him what we intend. He told me to fetch rivets.'],
 ['ch24','The Fleeting','A note left on the scaffold','Some of us were built for one task and forgotten when it was done. We flicker. We are very fast. We would like, just once, to be finished.'],
 ['ch24','The Shadow of the Span','Aerin Vale','From the middle of the bridge you can see its shadow on the land. It points straight at the mountains like an arrow. I do not think anyone up here has ever looked.'],
 ['ch24','Apollyx','Etched on his dividers','A bridge is a promise to arrive. I have promised to arrive everywhere. I have never once asked anyone on the other side if they wanted me to.'],
 ['ch25','The Column of Laws','Inscribed in the forum','EVERY STONE COUNTED. EVERY HAND COUNTED. EVERY GRACE EARNED. The letters are very old. Vellum says they are the Order’s, and older than the kingdom by a long way.'],
 ['ch25','Filed Under Materials','A page of the Census','Groundborn, adult, able: one unit of labour. Groundborn, elder: not counted. Groundborn, child: see future labour. (A clerk has written underneath, very small: these are people.)'],
 ['ch25','The Bath-House Rule','Painted over the door','Leave your rank at the door. (Underneath, newer paint: and your shoes. And your levy drones.)'],
 ['ch25','The Census Engine','Stamped inside its drum','I count. I am very good at it. I have counted every soul in the kingdom twice. Not one of them has ever been counted as more than one.'],
 ['ch26','The Sun-Wells','Elder Ilsabet','We store the summer in stone. A well holds a season’s light, if you are careful. This season we have been very careful. We have one well left.'],
 ['ch26','What the Draco Says','A Groundborn saying','The draco only howls when the wind is moving. The wind only moves when something above it is pushing. So when you hear it, look up.'],
 ['ch26','Tavi’s First Smuggle','Tavi of the Groundborn','Nine people in a crate marked “brass fittings”. Odalys signed for it without looking. I asked her why. She said she had never once looked at a crate and did not plan to start.'],
 ['ch26','Deceval','Spoken to Tavi, and written down by Ilsabet','I am not fighting the sky. I am fighting the fact that no one up there has ever come down to ask. You came down. Carry this, and make them hear it.'],
 ['ch27','The Legion of Caelifex','The Column, first band','Under the light of the Aurealia, sworn to Aurealius Maximus and his cohorts, the First Legate raised the Legion of Caelifex, and marched.'],
 ['ch27','A Hundred and Fifty-Five Scenes','Magister Vellum','I counted every scene on the climb. Bridges. Sieges. A star over burning walls. And on every one, the same Legate, never looking back.'],
 ['ch27','The Curator’s Seal','Found at the top of the frieze','Bound into the Neon Codex by the Curator, Kriss A. Starr. Top band reserved. (Starr read this twice and touched the seal, and did not say why.)'],
 ['ch27','The First Legate','From the uncarved band','I obeyed the recall. I never forgave it. The Curator left the top blank and called it hope. I called it a wall. I have stood at this wall for a very long time.'],
 ['ch28','The Last Announcement','Herald Signa','I have announced every victory of Caelifex. This one I wrote myself: the Imperator is coming down. All of us are coming down. Mind the edges.'],
 ['ch28','Optimar','Carved on the last band','A builder who never leaves is only a wall. I built a kingdom in the sky. Now let it rain.'],
 ['ch28','The Grace','Elder Ilsabet, looking up','It rained light for an hour, on the wheat and the wells and the mountains, on everyone at once. Then the bridges came down and became roads. Tavi was on the first one.'],
 ['ch28','Remembering','Aurealius Maximus','For one moment under the Grace, Starr and I remembered the same thing. I cannot write it down. I can only say that it felt like coming home to a house I had built and forgotten.']];
})();
