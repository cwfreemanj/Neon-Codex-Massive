/* =====================================================================================================
   BOOK IV · CAELIFEX — concept data: the book, seven chapters, four champions, six enemies, seven bosses, the sky kit.
   Every ability names the animation clip it plays and the effects it shows, so the window can preview it,
   and so the game port can read the same table.
   ===================================================================================================== */
const B4D=(()=>{
const BOOK={num:'IV',title:'Caelifex',sub:'The Builders of the Open Sky',chapters:'Chapters XXII–XXVIII',
 tag:'Magnitude of creation. Brevity of presence.',
 synopsis:['When Corinth wrote its one line across the Unwritten Sky, the realms settled. In Book IV, that line begins to build.',
  'Overnight, white pillars of cloudstone rise out of the fields. On top of them, a kingdom lays itself out in the clouds: brass and neon minarets, monolithic towers, sky bridges on piers that stand on nothing, and a fleet of zeppelins and aerial dreadnoughts pushing its border outward a league at a time. It is not Heaven and it is not Hell. It is the new thing the Corinthians dreamed of when they were first forged: Caelifex, the kingdom of the sky-builders.',
  'Its Imperator is Optimar, the Best of Builders, the Corinthians’ first dream of creation given a body. He has promised that when the kingdom is finished, its grace will fall like rain on everything beneath it. But every new pillar puts a little more of the land in shade, and the people below have started to ask who the grace is for.',
  'Book IV follows the expansion from the ground up and the sky down: across the Gale Armada, over the Pontifex Span, through the Forum of the Four Winds and into Dacia Below, where King Deceval will not bow. Then it climbs inside the oldest pillar of all and finds the Aurealium Order’s own founding carved there, and the truth about where the Neon Codex came from.'],
 themes:[['🏛','Magnitude of creation','Everything here is built enormous: pillars, bridges, a forum on floating islands. The kingdom is splendid, and it is terrifying.'],
  ['🌫','Brevity of presence','Cloudstone does not last. Bridges assemble and dissolve, Fleetings exist for three seconds, pillars crumble. The book asks what a builder owes the ground once the building is done.'],
  ['🦅','Expansion and its cost','Modelled on Trajan, the emperor who carried Rome to its greatest extent: roads, a famous bridge, a great forum, a spiral column of victories, and the conquered kingdom of Dacia.'],
  ['📜','The Order’s foundation','The Aurealium Order began as a legion. The Neon Codex began as a column. The “page kept blank” from Book I was the empty space at the top of it.']],
 returning:[['Starr','The Order’s champion, sent up to ask the sky what it wants.'],['Corinth','Recognises its own handwriting in the first pillar and feels responsible for everything that follows.'],['Lucia and Luxio','Arrive in Chapter XXVIII with the Corinthian host.'],['Aequa Lis','Weighs the kingdom’s census against the Groundborn’s testimony in Chapter XXV.']]};

/* ---------- seven chapters ---------- */
const CH=[
 {n:22,id:'ch22',title:'The Line Made Stone',place:'Pillarfall Steppe',sky:[0x0c1440,0xff7a5a],boss:'columnar',enemies:['cogwing','mason','signifer'],ally:'aerin',
  intro:'The morning after the realms settled, the farmers of the steppe woke to a forest of white stone. Sky pillars stood where the wheat had been, each crowned in brass and humming with neon. Far above them, a city was already being laid out in the clouds.',
  beats:[['Shade over the wheat','Starr and Corinth arrive as the farmers measure how far the shade has spread. Corinth goes very quiet: the pillars are written in its hand.'],
   ['A wingwright falls','Aerin Vale crash-lands her glider in a barley field. She was sent to survey “the empty land below” and did not know anyone lived here.'],
   ['Ride the rising stone','Nimbus Masons raise new pillars mid-fight. Ride one up as it grows, past Cogwing swarms, to the brass crown at the top.'],
   ['The Spiral Herald','The first pillar wakes: Columnar, its frieze carved with the kingdom’s victories before they have happened.']],
  outro:'When Columnar falls still, one band of its frieze is left blank. “It’s waiting for us to win something,” Aerin says. Corinth puts its hand on the stone and says nothing at all.',
  mech:['Rising pillars make and break cover during fights','Shade zones: standing in a pillar’s shadow slows health regeneration','Set piece: ride a pillar from the steppe to the clouds']},
 {n:23,id:'ch23',title:'The Dreadnought Wind',place:'The Gale Armada',sky:[0x0a0f2e,0xff4f7a],boss:'aquilon',enemies:['skiff','legionary','cogwing'],ally:'odalys',
  intro:'The kingdom’s border does not stand still. It moves on the Gale Armada: zeppelins, gunboats and the aerial dreadnought Imperatrix Ventorum, pushing the edge of the sky outward a league at a time. Captain Odalys Brightwell runs cargo to both the sky and the land, and she offers the company a ride. For a price.',
  beats:[['The Lantern Gull','Board Odalys’s zeppelin at a cloud dock where Groundborn porters load crates bound for the kingdom.'],
   ['Running battle','Fight across swinging gondolas while Ballista Skiffs strafe and Sky Legionaries jet across the gaps.'],
   ['Grapple the giant','Odalys fires a line into the Imperatrix Ventorum’s hull. Climb the dreadnought under its broadside guns.'],
   ['The ship’s mind','The dreadnought is steered by Aquilon, an eagle-shaped war engine that thinks the whole fleet at once.']],
  outro:'In Aquilon’s log, the last entry reads: “Border advanced forty leagues. Population below: not recorded.” Odalys tears out the page and keeps it.',
  mech:['Wind lanes push you across the deck, and toward its edges','Moving arena: the deck tilts during broadsides','Grapple points between ships (Odalys’s Grapple Line in story form)']},
 {n:24,id:'ch24',title:'The Bridge Over Nothing',place:'The Pontifex Span',sky:[0x101a4a,0xffa04a],boss:'apollyx',enemies:['mason','fleeting','skiff'],ally:'aerin',
  intro:'The kingdom reaches east on the Pontifex Span: twenty piers standing on cloud, arches of white stone and brass, a road across a sky with nothing under it. It is the most beautiful thing anyone has ever built, and it is not finished. It is never finished.',
  beats:[['Built ahead of you','Span segments assemble in front of you as you walk, and dissolve behind you. Keep moving.'],
   ['The apprentices','Apollyx’s apprentice builders work faster than they think. Fleetings, built and forgotten, haunt the arches.'],
   ['The shadow below','From the middle of the Span, you can see its shadow on the land: a long dark arrow, pointing at the mountains of Dacia.'],
   ['The Bridgewright','Apollyx, the Bridgewright, builds faster than anyone can ask him why.']],
  outro:'“A bridge is a promise to arrive,” Apollyx says, folding his legs. Aerin asks: “Arrive where?” He points down the Span, toward the shadowed mountains, and cannot say why that makes him uneasy.',
  mech:['Bridge segments appear and dissolve on a rhythm: falling returns you to the last pier','Crane hooks swing across the path','Cloud pockets hide the gaps']},
 {n:25,id:'ch25',title:'The Forum of the Four Winds',place:'Forum Caelum',sky:[0x12082e,0xff4fd8],boss:'census',enemies:['legionary','signifer','cogwing'],ally:'vellum',
  intro:'At the heart of the kingdom, floating islands are chained into a forum: neon markets, brass bath-houses, a column of laws and the Aerarium, the sky treasury. The kingdom is celebrating. Groundborn workers, lifted up by contract, are setting out the lanterns.',
  beats:[['The Archivist','Magister Vellum, sent by the Order to record the kingdom’s founding, joins the company. She notices that the forum’s inscriptions use the Order’s oldest letters.'],
   ['Counted','The Census Engine counts everyone in the forum. The Groundborn are recorded under “materials”.'],
   ['The riot of lanterns','A riot breaks out, and in the middle of it you meet Tavi, a Groundborn runner smuggling families back down to the land.'],
   ['The Census Engine','It tallies, it levies, and it will not stop counting.']],
  outro:'Vellum traces the letters on the column of laws. “These are not new letters,” she says. “These are ours.” Aequa Lis is asked to weigh the census against the Groundborn’s testimony. She refuses to weigh people as materials.',
  mech:['“Tallied” marks stack on you; five stacks audit you (a short stun)','The forum islands drift apart and together','Punch-card laser grids on the floor']},
 {n:26,id:'ch26',title:'Dacia Below',place:'The Undersky',sky:[0x05070f,0x3a4a8a],boss:'deceval',enemies:['legionary','mason','fleeting'],ally:'tavi',
  intro:'Through the clouds and down, into the land beneath the kingdom. The highlands of Dacia have not seen full sun in a season. Their citadels are lit by storm-lanterns, and their king, Deceval, has raised the draco standard against the sky.',
  beats:[['Tavi’s road home','Tavi leads the company down the smugglers’ path. The fields are pale; the wells are dry where the pillars drank them.'],
   ['The legion descends','Sky Legionaries come down to take a sun-well for the kingdom. Choose to defend it.'],
   ['The howling standard','Deceval’s draco howls in the storm wind. He sees the company come down from the sky, and does not see anything else.'],
   ['The Unbowed','A king fighting for his people’s sun, against champions who came from the clouds.']],
  outro:'Deceval is beaten, and will not kneel, and nobody asks him to. He gives Tavi the draco and says: “Carry it up there. Make them hear it.” This is the turning point of the book.',
  mech:['Storm wind from the draco pushes and slows','Rockfall from the pillar roots above','Defend the sun-wells: a mixed objective fight']},
 {n:27,id:'ch27',title:'The Column of Every Victory',place:'The Spiral Archive',sky:[0x140c05,0xffa040],boss:'legate',enemies:['fleeting','signifer','legionary'],ally:'vellum',
  intro:'Vellum takes the company into the root of the kingdom’s very first pillar. It is hollow. Spiralling up the inside wall, scene after scene, is a frieze of a legion carrying a star.',
  beats:[['The First Legion','Before the Aurealium Order kept the Aurealia, a legion carried it, from realm to realm. It carved every victory into the spiral of a column.'],
   ['A hundred and fifty-five scenes','Climb the spiral and relive the scenes: marches, bridges, sieges, a star raised over burning walls.'],
   ['The first Codex','The column was the first Neon Codex. At its top, the legion stopped, unwound the column into a book, and swore to keep, not to conquer.'],
   ['The First Legate','At the summit waits the Order’s founder, as an echo in the stone. He wants Optimar to finish what he started.']],
  outro:'The “page kept blank” in Book I was the empty space at the top of the column, saved for the next conquest. The Legate kneels: “We stopped because we were afraid of what the top would say. Do better than stopping.”',
  mech:['Spiral climb arena that rotates as you rise','Frieze echoes: ghost legionaries step out of the walls','Lore beat: the Order’s founding, told in the frieze']},
 {n:28,id:'ch28',title:'The Grace That Falls',place:'The Crown Minaret of Caelifex',sky:[0x05061a,0xff2fb8],boss:'optimar',enemies:['legionary','cogwing','skiff','fleeting'],ally:'all',
  intro:'Optimar, Imperator of the Open Sky, climbs the Crown Minaret to carve the last band of the column: the sky itself. When it is finished, the kingdom’s grace will fall like rain. But it will fall only on what the kingdom has claimed.',
  beats:[['Every ally','Odalys’s fleet breaks the Armada line. Tavi carries the draco up the Span. Aerin flies the company to the minaret. Lucia, Luxio and the Corinthian host arrive.'],
   ['The Builder','Optimar raises pillars and aqueducts of light around the summit.'],
   ['The Conqueror','He calls the dreadnoughts and pushes the border at you as a wall of light.'],
   ['The Grace','He begins the rain. Stand under the falling bridges as they become shelter, and carve the last band yourself.']],
  outro:'Optimar learns brevity: “A builder who never leaves is only a wall.” He lets the kingdom’s grace fall on every land at once. The sky bridges lower and become roads; the pillars become aqueducts that carry light down. The last band of the column is not a victory. It is a road. The sky is still full of towers, but now they have doors at the bottom.',
  mech:['Three-phase finale: Builder, Conqueror, Grace','Falling bridges become shelter from the rain of grace','All Book IV allies fight beside you']}];

/* ---------- four champions ---------- */
const CHAMPS=[
 {key:'aerin',name:'Aerin Vale',title:'Wingwright Lancer',role:'Aerial bruiser',col:'#5ad8ff',origin:'Born in the cloud city and trained at the Wingwright Academy. She had never stood on the ground until her glider failed over Pillarfall Steppe. Brave, quick, and newly certain that the kingdom’s maps are wrong.',
  passive:['Thermals','Hold jump while falling to glide. Attacks made in the air deal 20% more damage.'],basic:['Lance Combo','Three thrusts; the third pierces through the first enemy.','combo'],
  abilities:[{k:'Q',n:'Updraft Lance',d:'Lunge 7 m forward on a gust, lifting every enemy you pass. Kills refund half the cooldown.',cd:7,clip:'dash',fx:[[.15,'wind',{c:0x5ad8ff,len:7}],[.5,'ring',{c:0x5ad8ff,r:2.5,z:5}]]},
   {k:'E',n:'Gyre Dive',d:'Leap high and spiral down onto an area. The 5 m slam leaves a wind vortex that pulls enemies in for 3 s.',cd:11,clip:'leap',fx:[[.85,'ring',{c:0x5ad8ff,r:5,z:3}],[.88,'zone',{c:0x5ad8ff,r:3,z:3,dur:3}],[.9,'burst',{c:0xffffff,z:3}]]},
   {k:'R',n:'Squall Banner',d:'Plant an eagle banner. For 8 s, allies inside glide and attack 25% faster; lightning strikes one enemy inside every second.',cd:70,clip:'plant',fx:[[.55,'pillar',{c:0x5ad8ff,z:1.2,h:7}],[.6,'zone',{c:0x5ad8ff,r:6,z:1.2,dur:4}],[.7,'lightning',{c:0xbfefff,n:4}]]}],
  anims:['Idle: wings flex, lance resting','Run: wings folded tight','Glide: wings spread, body forward','Lance Combo (3 hits)','Updraft lunge','Gyre Dive spiral and slam','Banner plant','Victory salute'],
  clips:['idle','run','glide','combo','dash','leap','plant','victory']},
 {key:'odalys',name:'Odalys Brightwell',title:'Zeppelin Corsair',role:'Ranged damage and utility',col:'#ffb347',origin:'Captain of the zeppelin Lantern Gull. She runs cargo to the sky and the land alike and owes money to both. Puffin, her pocket blimp drone, marks targets and carries her lunch.',
  passive:['Ballast','After standing still for 1 s, her shots steady: +30% range and they pierce one enemy.'],basic:['Rotary Volley','Hold to fire; the barrels spin up, firing faster the longer you hold.','fire'],
  abilities:[{k:'Q',n:'Broadside',d:'A cone of seven shells that knocks enemies back. Puffin-marked enemies take double from the centre shell.',cd:8,clip:'broadside',fx:[[.3,'volley',{c:0xffb347,n:7,spread:.7,len:10}],[.3,'burst',{c:0xffb347,z:1}]]},
   {k:'E',n:'Grapple Line',d:'Fire a hook. On terrain, reel yourself to it; on a small enemy, reel it to you.',cd:9,clip:'grapple',fx:[[.25,'beam',{c:0xc8913a,len:9,w:.04,dur:.5}],[.55,'ring',{c:0xffb347,r:1.5,z:8}]]},
   {k:'R',n:'Call the Lantern Gull',d:'Her zeppelin flies over the target line and carpet-bombs it: six blasts, each leaving burning ground for 3 s.',cd:80,clip:'flare',fx:[[.4,'flare',{c:0xff5a3a}],[.6,'bombs',{c:0xffb347,n:6,len:12}]]}],
  anims:['Idle: barrels idling, Puffin bobbing','Run with coat flaring','Rotary Volley (spin-up)','Broadside recoil','Grapple throw and reel','Signal flare','Crank reload'],
  clips:['idle','run','fire','broadside','grapple','flare','reload','victory']},
 {key:'tavi',name:'Tavi of the Groundborn',title:'Rootrunner',role:'Melee skirmisher and tank',col:'#9dff7a',origin:'Grew up in the highlands of Dacia in the kingdom’s shade. King Deceval’s nephew. Smuggles families back down to the land, one contract at a time. Fights low, fast and angry, and is learning to be less angry.',
  passive:['Groundsense','While grounded: +25% damage to flying or airborne enemies, and your hits slow them.'],basic:['Falx Sweep','Two hooking cuts; the second drags small enemies a step toward you.','slash'],
  abilities:[{k:'Q',n:'Falx Hook',d:'Hook an enemy 5 m away and pull it to you. Flyers are yanked to the ground and stunned for 1 s.',cd:8,clip:'hook',fx:[[.3,'beam',{c:0x9dff7a,len:5,w:.05,dur:.4}],[.5,'ring',{c:0x9dff7a,r:1.2,z:1}]]},
   {k:'E',n:'Burrowstep',d:'Dive into the earth, travel 6 m and erupt, knocking enemies up. Leaves a dust snare that slows for 2 s.',cd:10,clip:'burrow',fx:[[.2,'burst',{c:0x9a7a5a}],[.75,'ring',{c:0x9dff7a,r:2.5,z:5}],[.78,'zone',{c:0x9a7a5a,r:2,z:5,dur:2}]]},
   {k:'R',n:'Unbowed Stand',d:'Plant your feet for 6 s: take 50% less damage and taunt nearby enemies. Every hit you take charges a final shockwave.',cd:75,clip:'roar',fx:[[.3,'ring',{c:0x9dff7a,r:4}],[.35,'dome',{c:0x9dff7a,r:1.6,dur:2.5}],[.95,'ring',{c:0xffffff,r:6}]]}],
  anims:['Idle: crouched, falx low','Run: low to the ground','Falx Sweep (2 hits)','Hook throw and pull','Burrow dive and erupt','Roar and shockwave','Sling shot'],
  clips:['idle','run','slash','hook','burrow','roar','sling','victory']},
 {key:'vellum',name:'Magister Vellum',title:'Archivist of the Column',role:'Caster and support',col:'#ffe6a0',origin:'An archivist of the Aurealium Order, sent to record the kingdom’s founding. The first person in an age to read the letters on the Column of Every Victory, and the last to want to. A spiral frieze of stone tiles orbits her, unwinding when she writes.',
  passive:['Annotation','Damaging an enemy annotates it: annotated enemies take 10% more damage from allies. Three annotations stun for 1 s.'],basic:['Stylus Bolt','A homing glyph from the stylus.','cast'],
  abilities:[{k:'Q',n:'Frieze Bolt',d:'Three spinning stone tiles that bounce between annotated enemies.',cd:6,clip:'cast',fx:[[.4,'volley',{c:0xffe6a0,n:3,spread:.3,len:9,tile:1}]]},
   {k:'E',n:'Carve Ward',d:'Raise a carved frieze wall in front of you. It blocks projectiles for 5 s, and allies behind it regenerate.',cd:14,clip:'raise',fx:[[.45,'wall',{c:0xf2ead8,z:2.2,w:4,dur:3}]]},
   {k:'R',n:'Unwind the Column',d:'The helix around her unwinds into a spiralling beam for 3 s that pierces and pushes enemies back.',cd:80,clip:'channel',fx:[[.2,'beam',{c:0xffe6a0,len:14,w:.4,dur:2.2}],[.2,'spiral',{c:0xffe6a0,len:14,dur:2.2}]]}],
  anims:['Idle: helix slowly orbiting','Float-walk','Stylus cast','Raise the ward','Channel (helix unwinds)','Write in the book'],
  clips:['idle','float','cast','raise','channel','write','victory']}];

/* ---------- six enemies ---------- */
const ENEMIES=[
 {key:'cogwing',name:'Cogwing',where:'Chapters XXII–XXVIII',role:'Swarm flyer',desc:'A brass drone with twin propellers and one cyan eye. Cogwings come in flocks, circle high, and dive.',
  behave:['Circles the player in a flock of 4–8','Dives in a straight line; hitting a wall stuns it for 2 s (a free kill)','Bursts into sparks on death'],
  abil:[['Clang Dive','A fast dive along a telegraphed line; stuns on hit.','dive',[[.45,'wind',{c:0x5ad8ff,len:6}]]],['Spark Death','Pops into harmless sparks.','death',[[.3,'burst',{c:0xffc35a}]]]],
  clips:['hover','dive','stun','death']},
 {key:'legionary',name:'Sky Legionary',where:'Chapters XXIII–XXVIII',role:'Shield soldier',desc:'A soldier of the Ascendant Legion: tower shield with a neon rim, pilum, crested helmet and a twin-jet pack.',
  behave:['Advances behind its shield; immune to damage from the front while braced','Three or more lock into a testudo: a moving shield wall','Jet-hops over gaps and onto flanks'],
  abil:[['Pilum Throw','Throws a pilum that sticks in the ground as a small hazard for 4 s.','throw',[[.55,'volley',{c:0xbfefff,n:1,spread:0,len:10}]]],['Shield Brace','Raises the shield: blocks everything from the front.','guard',[[.4,'dome',{c:0x5ad8ff,r:1.1,dur:1,z:.4}]]],['Jet Hop','A short jet-pack leap.','hop',[[.2,'burst',{c:0x5ad8ff,y:.3}]]]],
  clips:['march','guard','throw','hop','death']},
 {key:'signifer',name:'Aquila Signifer',where:'Chapters XXII, XXV, XXVII',role:'Support drone',desc:'A hovering standard-bearer carrying a neon eagle. It rallies everything nearby and calls the sky down on you.',
  behave:['Rally aura: allies within 8 m move and hit 25% faster','Calls lightning on a marked circle (unsafe ground)','Flees when you close in. Kill it first.'],
  abil:[['Rally','The eagle flares: nearby enemies are hastened.','wave',[[.4,'ring',{c:0xffc35a,r:8}]]],['Call the Sky','Marks a circle; lightning strikes it 1 s later.','call',[[.3,'zone',{c:0xbfefff,r:2.2,z:4,dur:1}],[.8,'lightning',{c:0xbfefff,n:1,z:4}]]]],
  clips:['hover','wave','call','death']},
 {key:'mason',name:'Nimbus Mason',where:'Chapters XXII, XXIV, XXVI',role:'Builder golem',desc:'A golem of cloudstone and brass, with a trowel for a hand. It builds walls around you, and they never last.',
  behave:['Raises cloudstone pillars around the player to box them in','Its pillars crumble after 6 s','Slow, heavy ground slam'],
  abil:[['Raise Pillar','Three pillars rise around the target.','raise',[[.5,'pillars',{c:0xeef2f6,n:3,r:3,z:3}]]],['Trowel Slam','A heavy overhead slam with a shockwave.','slam',[[.6,'ring',{c:0xeef2f6,r:3,z:1.5}],[.62,'burst',{c:0xffffff,z:1.5}]]]],
  clips:['walk','raise','slam','death']},
 {key:'skiff',name:'Ballista Skiff',where:'Chapters XXIII, XXIV, XXVIII',role:'Flying artillery',desc:'A small gunboat hung under a patched blimp, with a ballista on the deck and a propeller at the stern.',
  behave:['Keeps its distance and fires heavy piercing bolts','Destroy the envelope and it crashes','The crash leaves a burning patch'],
  abil:[['Ballista Bolt','A slow, heavy, piercing bolt along a long telegraph.','fire',[[.5,'volley',{c:0xffb347,n:1,spread:0,len:14,big:1}]]],['Crash','Falls and burns.','crash',[[.8,'zone',{c:0xff5a3a,r:2.5,dur:2}],[.8,'burst',{c:0xff8a3a}]]]],
  clips:['drift','fire','crash']},
 {key:'fleeting',name:'Fleeting',where:'Chapters XXIV, XXVII, XXVIII',role:'Brevity wraith',desc:'A figure of cloud that exists for three seconds at a time: something the kingdom built and forgot. It hits hard if you’re slow, then is gone.',
  behave:['Fades in near the player, strikes once, fades out','Blinks to a new spot every 3 s','Shatters into mist that blurs your view for 1 s'],
  abil:[['Fleeting Strike','A fast double claw.','claw',[[.4,'slash',{c:0x8a6bff,r:1.4}]]],['Blink','Fades and reappears elsewhere.','blink',[[.5,'burst',{c:0xdde8ff}]]]],
  clips:['fadein','claw','blink','death']}];

/* ---------- seven bosses (with frenzy and enraged phases, own projectiles and unsafe ground) ---------- */
const BOSSES=[
 {key:'columnar',name:'Columnar',title:'The Spiral Herald',ch:22,hp:'Book IV tier 1',lore:'The first pillar of Caelifex. Its frieze bands are carved with the kingdom’s victories before they happen, and the carved legionaries can step out of them.',
  proj:'Frieze tiles: spinning stone tiles that spiral outward.',ground:'Pillar shadows (where the sky drops pillars) and pools of shade that slow healing.',
  moves:[['March of the Frieze','The bands turn and carved legionaries step down to fight.','march',[[.5,'burst',{c:0xeef2f6,z:2}]]],['Spiral Volley','Frieze tiles spiral out from every band.','spiral',[[.2,'spiralOut',{c:0xeef2f6,n:16}]]],['Pillarfall','Shadows mark the ground; pillars fall from the clouds into them.','pillarfall',[[.2,'zone',{c:0x1c2440,r:2,z:4,x:-3,dur:1}],[.2,'zone',{c:0x1c2440,r:2,z:3,x:3,dur:1}],[.75,'pillars',{c:0xeef2f6,n:2,r:3.6,z:3.5}]]],['Herald’s Gaze','The capital eagle sweeps a beam across the arena.','gaze',[[.3,'beam',{c:0x5ad8ff,len:16,w:.3,dur:1.2,y:7.6}]]]],
  phases:[['Normal','March of the Frieze, Spiral Volley, Pillarfall'],['Frenzy · 60%','The bands spin in opposite directions: two spirals at once, and pillars fall in pairs'],['Enraged · 30%','The eagle’s gaze sweeps constantly; the shade spreads across half the arena']],clips:['idle','march','spiral','pillarfall','gaze']},
 {key:'aquilon',name:'Aquilon',title:'The Dreadnought Eagle',ch:23,hp:'Book IV tier 2',lore:'The mind of the dreadnought Imperatrix Ventorum, built in the shape of the legion’s eagle. It thinks the whole fleet at once and records borders, never people.',
  proj:'Neon-pink shells in long broadside lines.',ground:'Searchlight targets (bombardment follows) and burning deck plates.',
  moves:[['Broadside','Lines of shells from both flanks.','broadside',[[.35,'volley',{c:0xff4fd8,n:9,spread:1.4,len:14}]]],['Propeller Gale','Its wing propellers blow wind lanes toward the deck edge.','gale',[[.2,'wind',{c:0xbfefff,len:12}],[.4,'wind',{c:0xbfefff,len:12,x:2}]]],['Talon Dive','A swooping dive along a telegraphed line.','dive',[[.5,'wind',{c:0xff4fd8,len:12}]]],['Searchlight','A sweeping beam marks a target for bombardment.','search',[[.3,'beam',{c:0xff4fd8,len:12,w:.25,dur:1.2,y:2}],[.8,'zone',{c:0xff4fd8,r:2.5,z:7,dur:1}]]]],
  phases:[['Normal','Broadside, Propeller Gale, Talon Dive'],['Frenzy · 60%','Two searchlights; broadsides fire in alternating lines'],['Enraged · 30%','The deck burns in patches and every propeller is overcharged']],clips:['hover','broadside','gale','dive','search']},
 {key:'apollyx',name:'Apollyx',title:'The Bridgewright',ch:24,hp:'Book IV tier 3',lore:'Architect of the Pontifex Span, on six mechanical legs with a crane on his back. He builds faster than anyone can ask him why, including himself.',
  proj:'Glowing rivets, fired in fans and dropped in rains.',ground:'Cracked span tiles that drop away, and rivet zones.',
  moves:[['Lay the Span','Bridge segments assemble across the arena, then collapse.','build',[[.5,'wall',{c:0xeef2f6,z:3,w:5,dur:2}]]],['Crane Hook','The crane swings a hook that pulls you in.','crane',[[.4,'beam',{c:0xc8913a,len:8,w:.05,dur:.6,y:3}]]],['Compass Sweep','The dividers cut a full circle around him.','compass',[[.3,'ring',{c:0x5ad8ff,r:4}],[.5,'slash',{c:0x5ad8ff,r:3.5}]]],['Rivet Rain','Glowing rivets rain over an area.','rivets',[[.3,'rain',{c:0x5ad8ff,r:4,z:3,dur:1.5}]]]],
  phases:[['Normal','Lay the Span, Crane Hook, Compass Sweep'],['Frenzy · 60%','His legs drill the span: cracks race across the floor'],['Enraged · 30%','He builds a ring of walls and fights you inside the cage']],clips:['idle','build','crane','compass','rivets']},
 {key:'census',name:'The Census Engine',title:'Counter of the Kingdom',ch:25,hp:'Book IV tier 4',lore:'The Aerarium’s counting machine: a drum of brass, rings of beads and a magenta lens. It records every soul in the kingdom. The Groundborn are filed under “materials”.',
  proj:'Magenta counting beads, flung outward in rings.',ground:'Punch-card laser grids across the forum floor.',
  moves:[['Tally','Marks a player. Five tallies audit them: a 1.5 s stun.','tally',[[.4,'beam',{c:0xff4fd8,len:8,w:.08,dur:.5,y:2.6}],[.6,'ring',{c:0xff4fd8,r:1,z:8}]]],['Punch-Card Grid','Laser lines rake the floor in a punch-card pattern.','grid',[[.2,'grid',{c:0xff4fd8,dur:1.6}]]],['Counting Rings','Its bead rings fling beads outward.','rings',[[.3,'spiralOut',{c:0xff4fd8,n:24,y:2.6}]]],['Levy','Steals your buffs and heals itself for each.','levy',[[.3,'ring',{c:0xffc35a,r:3}]]]],
  phases:[['Normal','Tally, Punch-Card Grid, Counting Rings'],['Frenzy · 60%','The rings spin twice as fast; beads come in double rings'],['Enraged · 30%','The grid covers half the arena at a time, alternating sides']],clips:['idle','tally','grid','rings','levy']},
 {key:'deceval',name:'Deceval',title:'The Unbowed',ch:26,hp:'Book IV tier 5',lore:'King of the Groundborn highlands. He has raised the howling draco against the sky because no one in the sky would listen. He is not a villain. He is the cost of the kingdom, with a falx.',
  proj:'Thrown storm-spears that leave crackling puddles.',ground:'Rockfall shadows from the pillar roots above, and storm puddles.',
  moves:[['Falx Reap','A huge two-handed sweep.','reap',[[.5,'slash',{c:0x7ab8ff,r:3.2}]]],['Draco Howl','The draco howls: a wind cone that pushes and frightens.','howl',[[.3,'wind',{c:0x7ab8ff,len:8}],[.35,'ring',{c:0x7ab8ff,r:3}]]],['Mountain’s Answer','Rocks fall from the pillar roots into marked circles.','rockfall',[[.2,'zone',{c:0x3a3020,r:1.8,z:3,x:-2,dur:1}],[.2,'zone',{c:0x3a3020,r:1.8,z:4,x:2,dur:1}],[.75,'pillars',{c:0x8a7a6a,n:2,r:3,z:3.5,rock:1}]]],['Storm Spear','Throws a spear of storm-light.','spear',[[.5,'volley',{c:0x7ab8ff,n:1,spread:0,len:12}]]]],
  phases:[['Normal','Falx Reap, Draco Howl, Storm Spear'],['Frenzy · 60%','Storm-lanterns call lightning onto the arena'],['Enraged · 30%','Unbowed: for 5 s he cannot fall below 1 health, then a final slam you must survive']],clips:['idle','reap','howl','rockfall','spear']},
 {key:'legate',name:'The First Legate',title:'Legatus Primus Aurel',ch:27,hp:'Book IV tier 6',lore:'The founder of the Aurealium Order, as an echo in the stone of the column. He carried the Aurealia across the realms as a legion standard, and stopped at the top of the column. He has regretted stopping ever since.',
  proj:'Golden stars from the Aurealia standard.',ground:'Sunburst zones that pulse from the standard, and the rotating spiral floor.',
  moves:[['Starfall','Stars rain from the standard.','starfall',[[.4,'rain',{c:0xffe6a0,r:5,z:2,dur:1.5}]]],['Testudo of Light','Golden shields form around him and reflect projectiles.','testudo',[[.3,'dome',{c:0xffe6a0,r:2,dur:2}]]],['Gladius Lunge','A fast lunge and stab.','lunge',[[.4,'wind',{c:0xffe6a0,len:5}],[.55,'burst',{c:0xffe6a0,z:4}]]],['Carve the Victory','A spiral beam carves up the arena wall.','carve',[[.2,'spiral',{c:0xffe6a0,len:12,dur:1.6}]]]],
  phases:[['Normal','Starfall, Testudo of Light, Gladius Lunge'],['Frenzy · 60%','Frieze echoes: ghost legionaries march out of the walls'],['Enraged · 30%','The spiral floor turns and the standard pulses sunburst zones']],clips:['idle','starfall','testudo','lunge','carve']},
 {key:'optimar',name:'Optimar',title:'The Caelifex, Imperator of the Open Sky',ch:28,hp:'Book IV final boss',lore:'The Best of Builders: the Corinthians’ first dream of creation, given a body and a crown of neon laurel. He believes in the kingdom completely. He has never once thought about leaving it.',
  proj:'Neon laurel discs that curve back to him.',ground:'Channels of light from his aqueducts, and pools of grace that heal him.',
  moves:[['Raise Pillar','Phase I · The Builder: pillars rise around the summit.','raise',[[.5,'pillars',{c:0xeef2f6,n:4,r:4,z:2}]]],['Aqueduct Beam','Light runs down channels across the floor.','beam',[[.3,'beam',{c:0x5ad8ff,len:16,w:.35,dur:1.4,y:.2}]]],['Dreadnought Strike','Phase II · The Conqueror: he calls broadsides from the fleet.','strike',[[.4,'bombs',{c:0xff4fd8,n:6,len:12}]]],['Border Line','A moving wall of light pushes you across the arena.','border',[[.3,'wall',{c:0x5ad8ff,z:1.5,w:8,dur:1.6,glow:1}]]],['Rain of Grace','Phase III · The Grace: rain that heals him unless you shelter under the falling bridges.','grace',[[.2,'rain',{c:0xbfefff,r:7,dur:2.5}]]],['Laurel Discs','Curving discs of neon laurel.','discs',[[.4,'volley',{c:0x9dff7a,n:5,spread:1.1,len:9,tile:1}]]]],
  phases:[['I · The Builder','Raise Pillar, Aqueduct Beam, Laurel Discs'],['II · The Conqueror · 60%','Dreadnought Strike, Border Line; Cogwings swarm the summit'],['III · The Grace · 30%','Rain of Grace; the bridges fall as shelter; carve the last band to end it']],clips:['idle','raise','beam','strike','border','grace','discs']}];

/* ---------- the sky kit ---------- */
const KIT=[['diorama','The Kingdom in the Clouds','The whole sky kingdom as one set piece: islands, minarets, monoliths, pillars and bridges over a sea of cloud, with zeppelins, a dreadnought and a Cogwing flock in flight.'],
 ['skypillar','Sky Pillar','Cloudstone drums, brass rings and neon veins, with cloud at the root. The kingdom stands on these. Chapter XXII’s rising-pillar set piece uses this piece.'],
 ['zeppelin','Zeppelin','A ribbed envelope, gondola with lit windows, tail fins, a stern propeller and a neon sign. Odalys’s Lantern Gull is one of these.'],
 ['dreadnought','Aerial Dreadnought','A warship of the Gale Armada: armoured hull, stepped bridge, smokestacks, turrets and four propeller pods. The Imperatrix Ventorum.'],
 ['island','Floating Island','An inverted rock cone with a grass top, a little tower, trees and a falling stream of light. The forum is built on chained islands.'],
 ['minaret','Minaret','A slender tower of white stone with brass balconies, neon rings and a dome with a beacon. The Crown Minaret is the finale arena.'],
 ['monolith','Monolithic Skyscraper','A dark tower with banded neon windows, brass buttresses and a beacon spire. The cyberpunk half of the kingdom.'],
 ['skybridge','Sky Bridge','A Pontifex-style span: arches on piers standing on cloud, brass railings and neon lamp posts.']];

/* ---------- the Trajan parallels, and the reveal ---------- */
const TRAJAN=[['Optimus Princeps, “the best of rulers”','Optimar, “the Best of Builders”'],['The Roman Empire at its greatest extent','The Gale Armada pushing the sky’s border outward'],['Trajan’s Bridge over the Danube, built by Apollodorus of Damascus on twenty piers','The Pontifex Span on twenty cloud piers, built by Apollyx'],
 ['Trajan’s Forum and Markets','The Forum of the Four Winds, with its markets, its column of laws and the Aerarium'],['The Dacian Wars and King Decebalus','Dacia Below and King Deceval, the Unbowed'],['The Dacian draco, a howling wolf-headed standard','Deceval’s draco, which Tavi carries up into the sky'],['Trajan’s Column, a spiral frieze of the Dacian Wars in about 155 scenes','The Column of Every Victory, a spiral frieze of the First Legion that became the Neon Codex'],['The legion’s eagle (aquila)','Aquilon, the Aquila Signifers and the eagle on Optimar’s sceptre']];
const REVEAL=['Before the Aurealium Order kept the Aurealia, a legion carried it. The First Legion of the Aurealia marched it from realm to realm as its standard and carved every victory into the spiral of a column.',
 'That column was the first Neon Codex. At the top, the legion stopped. Its legate, Aurel, unwound the column into a book and swore the Order’s first oath: to keep, not to conquer.',
 'The space at the top of the column was left blank, saved for a victory that was never carved. That is the “page kept blank” from Book I, which the Order was founded to protect. Optimar wants to carve it with the sky itself.',
 'The resolution is not to stop building. It is to build and then come down: grace falling on every land, bridges becoming roads, towers with doors at the bottom. The last band of the column is a road.'];
const PAGES=[['The Wingwright’s Primer','Wingwright Academy, first lesson','Rule one: the sky is not empty. Rule two: you will forget rule one the first time you see the view. Rule three: when you remember it, land and say sorry.'],
 ['The Gull’s Manifest','Odalys Brightwell’s cargo book','Brass rivets, 400. Lantern oil, 12 barrels. Groundborn passengers: 9, listed as “sundries”. Note to self: stop listing people as sundries. Note to self: stop needing to.'],
 ['What the Draco Says','A Groundborn saying','The draco only howls when the wind is moving. The wind only moves when something above it is pushing. So when you hear it, look up.'],
 ['The Last Band','From the Column of Every Victory, uncarved','The stone at the top is smooth and warm. The Legate’s chisel marks stop a finger’s width away, as if his hand had been held there.']];

/* ===================== REVISION 2 ===================== */
/* --- the lore, corrected: Aurealius Maximus and his cohorts founded the Aurealium Order; Kriss A. Starr curated the Neon Codex;
   the First Legate founded the Legion of Caelifex, one of the Order's first and most powerful legions --- */
BOOK.synopsis[3]='Book IV follows the expansion from the ground up and the sky down: across the Gale Armada, over the Pontifex Span, through the Forum of the Four Winds and into Dacia Below, where King Deceval will not bow. Then it climbs inside the oldest pillar of all and finds where the name Caelifex comes from: the Legion of Caelifex, one of the first and most powerful legions of the Aurealium Order, and the column of victories it never finished.';
BOOK.themes[3]=['📜','The Legion of Caelifex','Aurealius Maximus and his cohorts founded the Aurealium Order, and Kriss A. Starr kept the Neon Codex. Among the Order’s first legions, the Legion of Caelifex was the mightiest, and the most eager to keep marching.'];
BOOK.returning.push(['Kriss A. Starr','Curator of the Neon Codex. She is the one who bound the Legion’s column into the Codex, and the only living person who has read its top band.']);
BOOK.returning=BOOK.returning.filter(r=>r[0]!=='Starr');
const c27=CH.find(c=>c.n===27);
c27.intro='Vellum takes the company into the root of the kingdom’s very first pillar. It is hollow. Spiralling up the inside wall, scene after scene, is a frieze of a legion marching under the light of the Aurealia, and the name carved over the doorway is the kingdom’s own: CAELIFEX.';
c27.beats=[['The Legion of Caelifex','When Aurealius Maximus and his cohorts founded the Aurealium Order, its first legions carried the Aurealia’s light to the realms. The Legion of Caelifex was the mightiest of them, and it carved every victory into the spiral of a column.'],
 ['A hundred and fifty-five scenes','Climb the spiral and relive the scenes: marches, bridges, sieges, the Aurealia’s light raised over burning walls, and a Legate who never looked back.'],
 ['The Curator’s seal','The Order recalled the Legion. Kriss A. Starr, Curator of the Neon Codex, bound the column’s frieze into the Codex as its oldest chapter, and left its top band blank: the page kept blank.'],
 ['The First Legate','At the summit waits the Legion’s founder, as an echo in the stone. He obeyed the recall. He never accepted it. He wants Optimar to finish what his Legion started.']];
c27.outro='Optimar did not invent the name Caelifex. He found it carved over a doorway and raised a kingdom under it. The First Legate kneels at last: “We were called home before the top was carved, and I hated them for it. Starr was right to leave it blank. Do better than both of us.”';
const lg=BOSSES.find(b=>b.key==='legate');lg.title='Legatus Primus Aurel, founder of the Legion of Caelifex';
lg.lore='The founder of the Legion of Caelifex, one of the first and most powerful legions of the Aurealium Order, as an echo in the stone of his column. He carried the Aurealia’s light across the realms under Aurealius Maximus, obeyed when the Order called the Legion home, and has wanted to finish the column ever since.';
REVEAL.length=0;REVEAL.push('Aurealius Maximus and his cohorts founded the Aurealium Order to keep the Aurealia’s light. Kriss A. Starr was the Curator of the Neon Codex, the living book in which the Order keeps the record of the realms.',
 'Among the Order’s first legions, the Legion of Caelifex was the mightiest. Its founder, the First Legate, carried the Aurealia’s light from realm to realm and carved every victory into the spiral of a great column.',
 'The Order called the Legion home before the column was finished. Curator Starr bound its frieze into the Neon Codex as the Codex’s oldest chapter, and left the top band uncarved. That is the “page kept blank” from Book I, which the Order has protected ever since.',
 'Optimar found the Legion’s name carved over the column’s doorway and raised his kingdom under it. He means to carve the last band with the sky itself. The resolution is not to stop building, but to build and then come down: grace on every land, bridges that become roads, towers with doors at the bottom.');
TRAJAN[6]=['Trajan’s Column, a spiral frieze of the Dacian Wars in about 155 scenes','The Column of Every Victory, the Legion of Caelifex’s spiral frieze, bound into the Neon Codex by Curator Starr'];
PAGES[3]=['The Last Band','From the Column of Every Victory, uncarved','The stone at the top is smooth and warm. The Legate’s chisel marks stop a finger’s width away, where the Curator’s seal begins.'];
PAGES.push(['The Curator’s Note','Kriss A. Starr, in the margin of the Codex’s oldest chapter','Bound this day: the Column of the Legion of Caelifex, one hundred and fifty-five scenes. The top band I have left blank. The Legate asked me what for. I told him: for whoever comes next, and for something better than another victory.']);

/* --- champion kits on the game's keys: combo on attack, block and roll as standard, abilities on 1 2 3 4, E and F --- */
const KIT2={
 aerin:[{k:'1',n:'Updraft Lance',d:'Lunge 7 m forward on a gust, lifting every enemy you pass. Kills refund half the cooldown.',cd:7,clip:'dash',fx:[[.15,'wind',{c:0x5ad8ff,len:7}],[.5,'ring',{c:0x5ad8ff,r:2.5,z:5}]]},
  {k:'2',n:'Tailwind Sweep',d:'Whirl the lance through a full circle on a gust, knocking every enemy within 3 m back and away from you.',cd:9,clip:'whirl',fx:[[.2,'slash',{c:0x5ad8ff,r:2.6}],[.45,'ring',{c:0xbfefff,r:3}]]},
  {k:'3',n:'Pinion Volley',d:'Snap the wings open and loose six brass pinion-darts in a fan. Darts that hit the same enemy stack a short slow.',cd:10,clip:'wingflare',fx:[[.35,'volley',{c:0xffc35a,n:6,spread:1.1,len:10,tile:1}]]},
  {k:'4',n:'Thermal Column',d:'Raise a rising thermal for 4 s. Allies inside are lifted and can glide out of it; enemies inside are slowed.',cd:16,clip:'cast',fx:[[.45,'pillar',{c:0xbfefff,z:3,h:8}],[.45,'zone',{c:0x5ad8ff,r:2.2,z:3,dur:4}]]},
  {k:'E',n:'Gyre Dive',d:'Leap high and spiral down onto an area. The 5 m slam leaves a wind vortex that pulls enemies in for 3 s.',cd:11,clip:'leap',fx:[[.85,'ring',{c:0x5ad8ff,r:5,z:1.7}],[.88,'zone',{c:0x5ad8ff,r:3,z:1.7,dur:3}],[.9,'burst',{c:0xffffff,z:1.7}]]},
  {k:'F',n:'Squall Banner',d:'Plant an eagle banner. For 8 s, allies inside glide and attack 25% faster; lightning strikes one enemy inside every second.',cd:70,clip:'plant',fx:[[.55,'pillar',{c:0x5ad8ff,z:1.2,h:7}],[.6,'zone',{c:0x5ad8ff,r:6,z:1.2,dur:4}],[.7,'lightning',{c:0xbfefff,n:4}]]}],
 odalys:[{k:'1',n:'Broadside',d:'A cone of seven shells that knocks enemies back. Puffin-marked enemies take double from the centre shell.',cd:8,clip:'broadside',fx:[[.3,'volley',{c:0xffb347,n:7,spread:.7,len:10}],[.3,'burst',{c:0xffb347,z:1}]]},
  {k:'2',n:'Puffin Strike',d:'Puffin dives onto the target and bursts, marking every enemy in 2 m for 4 s.',cd:9,clip:'point',fx:[[.45,'drop',{c:0xff4fd8,z:6}],[.7,'ring',{c:0xff4fd8,r:2,z:6}],[.72,'zone',{c:0xff4fd8,r:2,z:6,dur:4}]]},
  {k:'3',n:'Chain Shot',d:'Two linked shells whirl out on a chain. The first two enemies hit are tethered together and slowed for 3 s.',cd:11,clip:'fire',fx:[[.3,'volley',{c:0xc8913a,n:2,spread:.18,len:11}],[.3,'beam',{c:0xc8913a,len:11,w:.03,dur:.5}]]},
  {k:'4',n:'Smoke Ballast',d:'Drop a smoke canister and hop 4 m back. The cloud lasts 4 s and blocks enemy line of sight.',cd:14,clip:'hopback',fx:[[.15,'smoke',{c:0x8a8090,r:3,dur:4}]]},
  {k:'E',n:'Grapple Line',d:'Fire a hook. On terrain, reel yourself to it; on a small enemy, reel it to you.',cd:9,clip:'grapple',fx:[[.25,'beam',{c:0xc8913a,len:9,w:.04,dur:.5}],[.55,'ring',{c:0xffb347,r:1.5,z:8}]]},
  {k:'F',n:'Call the Lantern Gull',d:'Her zeppelin flies over the target line and carpet-bombs it: six blasts, each leaving burning ground for 3 s.',cd:80,clip:'flare',fx:[[.4,'flare',{c:0xff5a3a}],[.6,'bombs',{c:0xffb347,n:6,len:12}]]}],
 tavi:[{k:'1',n:'Falx Hook',d:'Hook an enemy 5 m away and pull it to you. Flyers are yanked to the ground and stunned for 1 s.',cd:8,clip:'hook',fx:[[.3,'beam',{c:0x9dff7a,len:5,w:.05,dur:.4}],[.5,'ring',{c:0x9dff7a,r:1.2,z:1}]]},
  {k:'2',n:'Sling Stone',d:'Hold to charge a sling stone; released at full charge it knocks flyers out of the air.',cd:7,clip:'sling',fx:[[.55,'volley',{c:0x9dff7a,n:1,spread:0,len:12}]]},
  {k:'3',n:'Reaper’s Circle',d:'Spin the falx twice around you, cutting everything within 2.5 m and pulling small enemies inward.',cd:10,clip:'whirl',fx:[[.15,'slash',{c:0x9dff7a,r:2.2}],[.55,'slash',{c:0x9dff7a,r:2.4}],[.6,'ring',{c:0x9dff7a,r:2.5}]]},
  {k:'4',n:'Root Snare',d:'Slam the ground: roots erupt in a 7 m line and root the enemies they catch for 1.5 s.',cd:13,clip:'slam',fx:[[.6,'roots',{c:0x6a8a3a,len:7}]]},
  {k:'E',n:'Burrowstep',d:'Dive into the earth, travel 6 m and erupt, knocking enemies up. Leaves a dust snare that slows for 2 s.',cd:10,clip:'burrow',fx:[[.2,'burst',{c:0x9a7a5a}],[.75,'ring',{c:0x9dff7a,r:2.5,z:1.5}],[.78,'zone',{c:0x9a7a5a,r:2,z:1.5,dur:2}]]},
  {k:'F',n:'Unbowed Stand',d:'Plant your feet for 6 s: take 50% less damage and taunt nearby enemies. Every hit you take charges a final shockwave.',cd:75,clip:'stand',fx:[[.3,'ring',{c:0x9dff7a,r:4}],[.35,'dome',{c:0x9dff7a,r:1.6,dur:2.5}],[.95,'ring',{c:0xffffff,r:6}]]}],
 vellum:[{k:'1',n:'Frieze Bolt',d:'Three spinning stone tiles that bounce between annotated enemies.',cd:6,clip:'cast',fx:[[.4,'volley',{c:0xffe6a0,n:3,spread:.3,len:9,tile:1}]]},
  {k:'2',n:'Marginal Note',d:'Sweep the stylus across a cone: every enemy in it is annotated at once.',cd:9,clip:'note',fx:[[.4,'volley',{c:0xffe6a0,n:7,spread:1.1,len:7,tile:1}]]},
  {k:'3',n:'Restoring Chapter',d:'Lay a ring of glowing tiles for 4 s. Allies standing inside regenerate health.',cd:15,clip:'raise',fx:[[.45,'zone',{c:0x9dff7a,r:3,dur:4}],[.45,'spiralOut',{c:0xffe6a0,n:12,y:.6}]]},
  {k:'4',n:'Turn the Page',d:'Blink 6 m, leaving a paper decoy behind that taunts enemies for 2 s.',cd:12,clip:'blink',fx:[[.3,'burst',{c:0xefe6cf}],[.55,'ring',{c:0xffe6a0,r:1.5,z:2.5}]]},
  {k:'E',n:'Carve Ward',d:'Raise a carved frieze wall in front of you for 5 s. It is solid: it blocks movement and projectiles, and allies behind it regenerate.',cd:14,clip:'raise',solid:true,fx:[[.45,'wall',{c:0xf2ead8,z:2.2,w:4,dur:3}]]},
  {k:'F',n:'Unwind the Column',d:'The helix around her unwinds into a spiralling beam for 3 s that pierces and pushes enemies back.',cd:80,clip:'channel',fx:[[.2,'beam',{c:0xffe6a0,len:14,w:.4,dur:2.2}],[.2,'spiral',{c:0xffe6a0,len:14,dur:2.2}]]}]};
const EMO={aerin:[['Victory Salute','victory','Default'],['Wing Flex','wingflex','Default'],['Wave','wave','Default'],['Sky Salute','salute','Earned: clear Chapter XXII'],['Cloud Dance','dance','Shop · ✦ 300']],
 odalys:[['Victory','victory','Default'],['Crank the Barrels','reload','Default'],['Tip the Cap','bow','Default'],['Belly Laugh','laugh','Earned: clear Chapter XXIII'],['Captain’s Rest','sit','Shop · ✦ 300']],
 tavi:[['Victory','victory','Default'],['Highland Roar','roar','Default'],['Wave','wave','Default'],['Sit on the Ridge','sit','Earned: clear Chapter XXVI'],['Stomp Dance','dance','Shop · ✦ 300']],
 vellum:[['Victory','victory','Default'],['Take a Note','write','Default'],['Bow','bow','Default'],['Cheer','cheer','Earned: clear Chapter XXVII'],['Archive Waltz','dance','Shop · ✦ 300']]};
CHAMPS.forEach(h=>{h.abilities=KIT2[h.key];h.emotes=EMO[h.key];h.anims=h.anims.filter(a=>!/victory|salute|reload|write|roar and/i.test(a));
 h.clips=h.clips.filter(c=>!['victory','reload','write','roar'].includes(c));for(const a of h.abilities)if(!h.clips.includes(a.clip))h.clips.push(a.clip)});
const EMOTES={wheel:'Hold T (or tap the 🙂 button on phones) to open the emote wheel: eight slots around the cursor, release over one to play it. Moving, attacking or getting hit cancels an emote.',
 rules:['Every champion has a collection of emotes; you equip up to eight on the wheel.','Emotes are Default (owned), Earned (story clears, achievements, events) or bought in the shop for stars.','Universal emotes (Wave, Bow, Cheer, Sit, Dance) are shared by every champion; signature emotes belong to one champion.','In Multiplayer the emote plays for everyone nearby (a single small network message).','Cosmetic animations from the concept kits (Victory, Wing Flex, Crank the Barrels, Highland Roar, Take a Note) move here.']};

/* --- enemies: fast, hard-hitting and cunning --- */
const DOCTRINE=['Never stand still: every enemy moves between attacks, and most attack on the move.','Numbers: they arrive in mixed squads and attack in turns from different sides, so standing in one place gets you surrounded.','Distance: ranged enemies hold their range and back off when you close in; melee enemies cut off your escape lines.','Spacing: they spread out against area attacks and bunch up only behind shields.','Placement: builders and supports set up walls, zones and rally points ahead of you, not where you are.','They hit hard. Telegraphs are short and readable: dodge, block or reposition; trading hits loses.'];
const TAC={cogwing:['Flocks split into two groups and dive from opposite sides','Only one dives at a time; the rest circle to keep you looking up','Fast: 1.6× player speed in the air'],
 legionary:['Testudo pushes you toward hazards and ledges','Pilums land where you are going, not where you are','Jet-hops to flank the moment you turn your back','Fast and heavy: a shield bash knocks you down'],
 signifer:['Hangs back behind the squad and keeps out of line of sight','Calls the sky onto your escape route','Rallies the whole squad at once; kill it first or the fight speeds up'],
 mason:['Walls you in with pillars, then the squad attacks the only gap','Builds cover for ranged allies','Slow, but its slam hits harder than anything else in the squad'],
 skiff:['Holds long range and strafes along ledges','Fires along the lanes you have to cross','Pairs up to catch you in a crossfire'],
 fleeting:['Appears behind you or at your flank','Strikes once and is gone; punishes standing still','Three at once blink in a triangle around you']};
ENEMIES.forEach(e=>{e.tactics=TAC[e.key]});

/* --- bosses: far bigger, tougher and harder-hitting than Books I–III --- */
const SCALE={columnar:['about 13 m','×4 a Book III boss’s health','×1.8 damage'],aquilon:['wingspan about 25 m','×4.5 health','×1.9 damage'],apollyx:['about 8 m with legs','×4.5 health','×2 damage'],census:['about 10 m','×5 health','×2 damage'],deceval:['about 5 m','×5 health','×2.2 damage'],legate:['about 5.5 m','×5.5 health','×2.2 damage'],optimar:['about 10 m, wings 20 m','Raid boss: health scales with the party','×2.5 damage; built to need every member of the team']};
BOSSES.forEach(b=>{b.scale=SCALE[b.key]});
const om=BOSSES.find(b=>b.key==='optimar');om.raid=['Four Builder’s anchors on the summit must be held at the same time to break his pillars: one player each.','Phase II splits the party: two players board the dreadnoughts to silence the broadsides while the rest hold the summit.','Phase III: the Last Band can only be carved by the whole party channelling together under the bridges’ shelter.','Enrage timer: if the Grace finishes falling, he heals to full and the fight resets to Phase III.'];
/* --- walls are walls --- */
const SOLID=['Vellum’s Carve Ward (E)','Nimbus Mason’s Raise Pillar','Columnar’s Pillarfall pillars (stay as cover until they crumble)','Apollyx’s Lay the Span segments and his cage of walls','Deceval’s Mountain’s Answer boulders','Optimar’s Raise Pillar and Border Line (a moving wall that pushes you)'];
/* --- the walkable world --- */
KIT.length=0;KIT.push(['diorama','The Kingdom of Caelifex','The whole kingdom laid out: the Crown Forum on four sky pillars, the Ember Foundry (Corinthian Hell), the Gilded Quarter (Corinthian Heaven), the Galleon Docks and the Hanging Gardens, joined by bridges with gatehouses at both ends. Galleons, a warship, zeppelins, skiffs and Cogwings fly the lanes.'],
 ['galleon','Sky Galleon','A big walkable flying ship: a planked deck with forecastle and sterncastle, three masts of patched sails, four caged motor-fans on outriggers, a stern propeller, a boiler and a smoking stack, cannons and neon running lights.'],
 ['warship','Warship (walkable)','The Gale Armada’s dreadnought with a flat battle deck and railings, ready to fight on.'],
 ['island2','Sky Island','A real piece of land: a plaza, a riveted brass band with neon, pipes and roots underneath, glowing crystals and a waterfall. Hell-side islands get obsidian, ember cracks and smoke.'],
 ['span','Sky Bridge','Runs from island to island at any length and height, with railings, a truss of arches underneath, lamps and a gatehouse at each end.'],
 ['column','Sky Pillar (load-bearing)','The pillars the islands stand on, from the cloud sea to the island’s underside.'],
 ['forge','Ember Foundry','Corinthian Hell: obsidian halls, ember windows, three smoking stacks and a crane.'],
 ['dome','Gilded Dome','Corinthian Heaven: a colonnaded white drum under a brass dome and a gold beacon.'],
 ['mast','Mooring Mast','Where zeppelins tie up at the docks.'],
 ['zeppelin','Zeppelin','A ribbed envelope, a gondola with lit windows, fins and a stern propeller.'],
 ['minaret','Minaret','White stone, brass balconies and neon rings. The Crown Minaret is the finale arena.'],
 ['monolith','Monolithic Skyscraper','The cyberpunk half of the skyline: banded neon windows and brass buttresses.'],
 ['billboard','Neon Billboard','Brass frame, flickering colour-cycling screen.']);
const EXPLORE=['Every monument, island, bridge, zeppelin gondola, galleon and warship deck is walkable.','The edges are real: walk or get knocked off and you fall. A fall costs 25% of your health and drops you back at the last safe deck you stood on.','Ships fly their routes while you stand on them; moving decks carry you with them.','Grapple points, jump pads and Aerin-style updrafts link ships to islands.','Ledges are part of combat: Legionary testudos and Optimar’s Border Line push toward them.'];
return{BOOK,CH,CHAMPS,ENEMIES,BOSSES,KIT,TRAJAN,REVEAL,PAGES,EMOTES,DOCTRINE,SOLID,EXPLORE};
})();
