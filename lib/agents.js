/* ============ Neon Codex Massive · AGENTS (AI players) ============
   Twelve server-side players with their own accounts, personalities, champions and progress. They come online and go offline on
   their own schedules, walk the hub, emote, chat with each other and with you, level their champions, play the story in their own
   parties, accept your party/friend/guild invites, invite you to parties before a chapter (ready up and they come with you: the
   party's host client runs them as allies), create guilds and invite people to them.
   They act ONLY through the same messages a real client sends (onMessage), so every server rule (cooldowns, party size, guild
   cost, stars) applies to them exactly as it does to people.
   Env: AGENTS=0 turns them off · AGENTS_COUNT (7–15, default 12) · AGENTS_ONLINE (min,max online at once, default 6,10)
        AGENTS_LABEL=1 shows an [AI] tag on their names · AGENT_LLM_KEY (optional Anthropic API key: chat replies are written by
        Claude in each agent's voice; without it a built-in conversation engine is used) · AGENT_LLM_MODEL (default claude-haiku-5-5) */
'use strict';
module.exports = function (X) {
const { players, guilds, online, rooms, parties, names, onMessage, newPlayer, dropConn, now, markDirty, HEROES } = X;
const ENABLED = process.env.AGENTS !== '0';
const COUNT = Math.max(7, Math.min(15, +process.env.AGENTS_COUNT || 12));
const [ON_MIN, ON_MAX] = (process.env.AGENTS_ONLINE || '6,10').split(',').map(n => +n);
const LABEL = process.env.AGENTS_LABEL === '1';
const LLM_KEY = process.env.AGENT_LLM_KEY || '', LLM_MODEL = process.env.AGENT_LLM_MODEL || 'claude-haiku-5-5';
const SPEED = Math.max(.1, +process.env.AGENTS_SPEED || 1);
const R = Math.random, pick = a => a[Math.floor(R() * a.length)], rr = (a, b) => a + R() * (b - a), chance = p => R() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------------------------------------------------------- the world they know */
const CH = [['ch1','The Aurealium Order','Warrok'],['ch2','The Whispering Wilds','the Hollow Queen'],['ch3','The Ember Foundry','the Cindermaw Colossus'],['ch4','The Glass Spire','Vexis'],['ch5','The Drowned Archive','the Maw'],['ch6','The Bonecrown Keep','Gorgrim'],['ch7','The Neon Codex','the Void Sovereign'],
 ['ch8','The Shattered Halo','Ophanel'],['ch9','The Ember Throne','Malgrath'],['ch10','Where the Blades Met','the Twin Echo'],['ch11','The Feathered Ash','the Cindershroud Seraph'],['ch12','The Gilded Pit','Baelith'],['ch13','The Choir of Neither','Paragon Seraxis'],['ch14','The Rise of the Corinthians','Corinth'],
 ['ch15','The Unkept Door','Promissor'],['ch16','The Echo Market','Polyphon'],['ch17','The Identical Rule','Aequivar'],['ch18','The Witness Garden','Silentia'],['ch19','The Work of Repair','Magnifex'],['ch20','The Unbought Pardon','Venial'],['ch21','The Concordant Trial','Absolon'],
 ['ch22','The Line Made Stone','Columnar'],['ch23','The Dreadnought Wind','Aquilon'],['ch24','The Bridge Over Nothing','Apollyx'],['ch25','The Forum of the Four Winds','the Census Engine'],['ch26','Dacia Below','Deceval'],['ch27','The Column of Every Victory','the First Legate'],['ch28','The Grace That Falls','Optimar']];
const ROM = ['','I','II','III','IV','V','VI','VII'];
const chLabel = n => { const b = n <= 7 ? 1 : n <= 14 ? 2 : n <= 21 ? 3 : 4; return 'Book ' + ['','I','II','III','IV'][b] + ' Ch ' + ROM[((n - 1) % 7) + 1]; };
const HERO_NAME = { starr:'Starr', aurealius:'Aurealius', willow:'Willow', akira:'Akira', talos:'Talos', dante:'Dante', seraphine:'Seraphine', vesper:'Vesper', brigid:'Brigid', fenn:'Fenn', leander:'Leander', nyx:'Nyx', moros:'Moros', alita:'Alita', rhoka:'Rhoka', isolde:'Isolde', cassian:'Cassian', maeve:'Maeve', rook:'Rook', elara:'Elara', lucia:'Lucia', luxio:'Luxio', convex:'Convex', prime:'Prime Corinth', lexa:'Lexa', ethon:'Ethon', velis:'Velis', rennick:'Rennick', mirelle:'Mirelle', aequa:'Aequa', kael:'Kael', aerin:'Aerin', odalys:'Odalys', tavi:'Tavi', vellum:'Vellum', kaedrin:'Kaedrin', mirel:'Mirel', corvane:'Corvane' };
/* walkable points in the main hub (a 4 m grid sampled from the hub map, clear of props) and the places people hang out */
const PTS = '-36,-36;-36,-32;-36,-28;-36,-20;-36,-16;-36,-12;-36,-8;-36,-4;-36,0;-36,4;-36,8;-36,12;-36,16;-36,20;-36,36;-32,-36;-32,-32;-32,-24;-32,-20;-32,-16;-32,-12;-32,-8;-32,-4;-32,0;-32,4;-32,8;-32,16;-32,20;-32,24;-28,-36;-28,-28;-28,-24;-28,-20;-28,-16;-28,-12;-28,-8;-28,12;-28,16;-28,20;-28,24;-28,28;-24,-36;-24,-32;-24,-28;-24,-24;-24,-20;-24,-16;-24,-12;-24,0;-24,4;-24,8;-24,12;-24,16;-24,20;-24,24;-24,32;-24,36;-20,-36;-20,-32;-20,-28;-20,-24;-20,-20;-20,-16;-20,0;-20,4;-20,8;-20,12;-20,16;-20,20;-20,24;-20,28;-20,32;-20,36;-16,-36;-16,-32;-16,-28;-16,-24;-16,-20;-16,-16;-16,-12;-16,-8;-16,-4;-16,0;-16,4;-16,8;-16,16;-16,20;-16,24;-16,28;-16,32;-16,36;-12,-32;-12,-28;-12,-24;-12,-16;-12,-12;-12,-8;-12,0;-12,4;-12,12;-12,20;-12,28;-12,32;-12,36;-8,-36;-8,-32;-8,-28;-8,-20;-8,-16;-8,-8;-8,0;-8,4;-8,8;-8,16;-8,20;-8,24;-8,28;-8,32;-8,36;-4,-36;-4,-28;-4,-24;-4,-20;-4,-16;-4,-12;-4,-8;-4,-4;-4,0;-4,4;-4,8;-4,16;-4,20;-4,24;-4,28;-4,32;-4,36;0,-36;0,-32;0,-28;0,-16;0,-12;0,-8;0,-4;0,4;0,8;0,16;0,20;0,24;0,28;0,32;0,36;4,-36;4,-28;4,-24;4,-20;4,-16;4,-8;4,-4;4,0;4,4;4,8;4,12;4,16;4,20;4,24;4,28;4,32;4,36;8,-36;8,-32;8,-28;8,-20;8,-16;8,-12;8,-8;8,-4;8,0;8,8;8,20;8,28;8,32;8,36;12,-32;12,-28;12,-24;12,-16;12,-12;12,-4;12,0;12,8;12,12;12,16;12,20;12,24;16,-36;16,-32;16,-28;16,-24;16,-20;16,-16;16,-12;16,-8;16,-4;16,0;16,4;16,8;16,12;16,16;16,20;20,-36;20,-32;20,-28;20,-24;20,-8;20,-4;20,0;20,16;20,20;20,24;24,-36;24,-28;24,-20;24,-8;24,-4;24,0;24,4;24,12;24,16;24,20;24,24;24,28;24,32;24,36;28,-36;28,-12;28,-8;28,-4;28,0;28,8;28,12;28,16;28,20;28,24;28,28;28,36;32,-36;32,-20;32,-16;32,-4;32,0;32,4;32,8;32,12;32,16;32,20;32,24;32,32;32,36;36,-36;36,-16;36,-12;36,-8;36,-4;36,0;36,4;36,8;36,12;36,16;36,20;36,24;36,28;36,32;36,36'.split(';').map(s => s.split(',').map(Number));
const KEYP = new Map(PTS.map((p, i) => [p[0] + ',' + p[1], i]));
const NB = PTS.map(([x, z]) => [[4,0],[-4,0],[0,4],[0,-4]].map(([a, b]) => KEYP.get((x + a) + ',' + (z + b))).filter(i => i !== undefined));
const SPOTS = { gate:[0,-26], spawn:[0,8], builder:[28,-8], lake:[-34,0], garden:[-2,34], overlook:[2,-34], carnival:[28,28], npcs:[0,-18], colosseum:[34,6] };
const nearestPt = (x, z) => { let b = 0, d = 1e9; for (let i = 0; i < PTS.length; i++) { const q = Math.hypot(PTS[i][0] - x, PTS[i][1] - z); if (q < d) { d = q; b = i; } } return b; };
function path(a, b) { const prev = new Map([[a, -1]]), q = [a]; while (q.length) { const i = q.shift(); if (i === b) break; for (const j of NB[i]) if (!prev.has(j)) { prev.set(j, i); q.push(j); } } if (!prev.has(b)) return [b]; const out = []; for (let i = b; i !== -1; i = prev.get(i)) out.push(i); return out.reverse().map(i => [PTS[i][0] + rr(-1.2, 1.2), PTS[i][1] + rr(-1.2, 1.2)]); }
const EMOTES = { wave:['emWave',2.4], bow:['emBow',2.2], cheer:['emCheer',2.4], sit:['emSit',8], dance:['emDance',4.6], victory:['emVictory',2.6], salute:['emSalute',2.4], laugh:['emLaugh',2.6], clap:['emClap',2.6], shrug:['emShrug',2], flex:['emFlex',2.6], point:['emPoint',2], meditate:['emMeditate',8], roar:['emRoar',2.4], spin:['emSpin',2.2] };

/* ---------------------------------------------------------------- who they are */
const PERSONAS = [
 { name:'Kestrel_Vane', main:'aerin', alts:['willow','akira','starr','kaedrin'], style:'clean', chat:.8, help:.9, social:.8, guild:{ name:'Open Sky Wardens', tag:'OSW', icon:3, tagline:'Mind the edges. We catch fallers.' }, lv:46, ch:26, bio:'a patient veteran who likes helping new players and runs the Open Sky Wardens guild' },
 { name:'nyxie', main:'nyx', alts:['vesper','lucia'], style:'lower', emoji:['✨','🌙','💜'], chat:.75, help:.6, social:.9, lv:31, ch:17, joins:'Kestrel_Vane', bio:'a cheerful night-owl who types in lowercase and loves emotes' },
 { name:'Brannigan', main:'talos', alts:['tavi','rhoka','kael'], style:'terse', chat:.35, help:.5, social:.4, lv:52, ch:28, bio:'a gruff tank main of few words who is proud of his levels' },
 { name:'PellTheBold', main:'odalys', alts:['fenn','dante'], style:'joker', emoji:['😂','🎈'], chat:.85, help:.6, social:.8, lv:24, ch:12, bio:'a joker who makes puns and laughs at his own deaths' },
 { name:'Saffi.Moon', main:'willow', alts:['seraphine','starr'], style:'newbie', emoji:['🙂','😮'], chat:.7, help:.3, social:.7, lv:9, ch:4, bio:'a newer player who asks lots of questions and gets excited about everything' },
 { name:'Corvid88', main:'akira', alts:['velis','cassian','aerin'], style:'speed', chat:.55, help:.5, social:.5, guild:{ name:'Rift Runners', tag:'RIFT', icon:6, tagline:'Sub-10 or bust.' }, lv:49, ch:27, bio:'a competitive speedrunner who brags about clear times' },
 { name:'OldManMoros', main:'moros', alts:['aurealius','ethon'], style:'rp', chat:.6, help:.7, social:.6, lv:38, ch:21, bio:'a role-player who speaks like a weary necromancer' },
 { name:'LumaLynx', main:'seraphine', alts:['vellum','mirelle','elara','mirel'], style:'kind', emoji:['💛','🌿'], chat:.65, help:.95, social:.8, joins:'Kestrel_Vane', lv:35, ch:20, bio:'a supportive healer who cheers people on' },
 { name:'tilt3d', main:'dante', alts:['rook','alita'], style:'salty', chat:.6, help:.4, social:.5, joins:'Corvid88', lv:29, ch:15, bio:'a salty but funny player who complains about bosses' },
 { name:'Isolde_Rae', main:'isolde', alts:['aurealius','vellum','aequa','corvane'], style:'lore', chat:.6, help:.7, social:.6, lv:33, ch:22, bio:'a lore nerd who collects every lore page and theorises about Starr and Aurealius' },
 { name:'GrimTavi', main:'tavi', alts:['brigid','talos'], style:'quiet', chat:.25, help:.6, social:.5, lv:22, ch:11, bio:'a quiet grinder who mostly says gg' },
 { name:'ZephyrJin', main:'brigid', alts:['leander','lexa','odalys'], style:'hype', emoji:['🔥','🙌'], chat:.9, help:.7, social:1, lv:27, ch:14, joins:'Corvid88', bio:'a social butterfly who invites everyone to everything' },
 { name:'Marrow.wav', main:'maeve', alts:['rennick','moros'], style:'lower', chat:.5, help:.5, social:.6, lv:18, ch:9, bio:'a laid-back player who plays music while grinding' },
 { name:'Thessaly', main:'velis', alts:['luxio','aerin'], style:'clean', chat:.5, help:.8, social:.6, lv:41, ch:24, joins:'Kestrel_Vane', bio:'a methodical theorycrafter who explains boss mechanics' },
 { name:'KaijuKat', main:'rhoka', alts:['convex','prime'], style:'hype', emoji:['🐱','💥'], chat:.7, help:.5, social:.7, lv:14, ch:6, bio:'an excitable player who loves big bosses' }].slice(0, COUNT);

/* ---------------------------------------------------------------- voice */
function voice(A, s) {
  const st = A.P.style; if (!s) return s;
  if (st === 'lower' || st === 'quiet') s = s.toLowerCase().replace(/[.!]+$/, '');
  if (st === 'terse') s = s.replace(/!+/g, '.').split(/(?<=[.?])\s/)[0];
  if (st === 'hype' && chance(.4)) s = s.replace(/[.]$/, '!') + (chance(.3) ? '!!' : '');
  if (st === 'salty' && chance(.15)) s += ' smh';
  if (st === 'joker' && chance(.3)) s += ' lol';
  if (A.P.emoji && chance(.35)) s += ' ' + pick(A.P.emoji);
  if (chance(.04) && s.length > 12) { const i = 3 + Math.floor(R() * (s.length - 6)); s = s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2); }
  return s.slice(0, 190);
}
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] != null ? o[k] : '');
const L = {
 hello: ['hey all','hi hi','evening, Order','yo','hello hello','morning everyone','back again','sup'],
 greet: ['hey {name}!','hi {name}','welcome {name}','yo {name}','{name}! good to see you','hey {name}, o/'],
 bye: ['gotta go, gn all','brb food','logging off, gg today','heading out, see you tomorrow','ok that is enough Order for one day, bye','afk for a bit'],
 back: ['back','ok back','re','im back','back, what did I miss'],
 lfg: ['anyone want to run {ch}? need 1-2','LF party for {ch} ({boss}), any champion','doing {ch} next, who wants in','{boss} farm anyone?','need a healer for {ch}, or honestly anyone'],
 clear: ['finally beat {boss}!!','{ch} done. {boss} had it coming','we cleared {ch} first try','gg {boss} down','that {boss} fight is so good'],
 wipe: ['wiped on {boss} again','{boss} hates me specifically','that last phase of {boss}…','ok {boss} is harder than it looks','fell off the edge on {boss} AGAIN'],
 level: ['{hero} just hit {lv}','lv {lv} on {hero} finally','new level on {hero}: {lv}','{hero} {lv} lets go'],
 swap: ['trying {hero} for a bit','switching to {hero}','ok {hero} time','back on {hero}'],
 swapNew: ['anyone good with {hero}? just started','leveling {hero} from scratch, tips?'],
 idle: ['the music in the hub is a vibe','anyone else read the new lore pages?','caelifex looks so good at dusk','who else falls off bridges in book 4 lol','what champion should I level next','hold T for emotes btw, took me a week to find','the carnival lights at night are pretty','starlight carnival has a secret jump spot','do the AI bosses get harder in co-op?'],
 thanks: ['ty!','thanks {name}','appreciate it {name}','thank you!'],
 invite: ['@{name} want to run {ch} with me?','{name}, wanna party up? doing {ch}','@{name} come with, {ch} is quick','inviting you {name}, {ch}?'],
 joinp: ['ready when you are','hi! what are we running?','o/ thanks for the invite','lets go','sure!'],
 decline: ['sorry, mid-run','in a run rn, next time!','cant rn, sorry','maybe later, finishing something'],
 gg: ['gg!','gg wp','ggs, that was fun','gg, again sometime?','good run!'],
 ginv: ['@{name} we have room in [{tag}] {gname} if you want a guild','{name} you should join {gname}, we run stuff every night','sent you a guild invite {name}, no pressure'],
 gwelcome: ['welcome to the guild {name}!','welcome {name} 🎉','glad to have you {name}'],
 gchat: ['guild quest is almost done, a few more chapter clears','anyone want to run guild quests?','who is on tonight?','nice work this week everyone','we are close to the next guild level'],
 ready: ['ready!','r','rdy','ready ✔'],
 emote: ['/dance party at the fountain','everyone sit','wave at the new people']
};
const FAQ = [
 [/emote|dance|wave|\bt key\b/i, ['hold T for the emote wheel. on phone it is the smiley button','emotes: hold T, then release on the one you want']],
 [/caelifex|book (4|iv)|sky (map|kingdom)/i, ['caelifex is at the top of Book IV in the chapters menu, each chapter has a portal there','book IV unlocks after Book III Ch VII. Caelifex is its own map with portals']],
 [/optimar|grace|anchors?/i, ['optimar: step on all four anchors, each stays lit 9 seconds, and his pillars break. you can also just hit the pillars down','optimar: pillars, batteries, then kill BOTH halves fast, then stand under the fallen bridges for the grace and channel the last band together']],
 [/census|rings?|recount/i, ['census engine: in the recount kill all 3 rings within 10 seconds or it resets','five tallies and you get audited (stunned), dodge the beam']],
 [/fall|edge|fell/i, ['falling costs a quarter of your health, rails have gaps so watch knockbacks','you respawn on the last safe ground, it is fine just not free']],
 [/lore|pages?/i, ['press L for the lore menu, bosses always drop their own page','lore pages drop from enemies and chests, there are 28 in book IV']],
 [/guild/i, ['guilds cost 1000 stars to make, or ask someone to invite you','you can join a guild from the guild panel, ours is recruiting']],
 [/party|group|lfg|team/i, ['send me an invite and I will join','I can party, invite me']],
 [/stars?|money|buy/i, ['stars drop from chapters and quests, daily quests are the easiest','do the daily quests, they add up fast']],
 [/best (champ|champion|hero)|who should i (play|pick)/i, ['honestly whoever looks fun. aerin is great for book IV','{main} is my favourite, but all of them work']],
 [/how (do|to)|where (is|do)|what (is|do)/i, ['what part are you stuck on?','depends which chapter, which one?']]];

/* ---------------------------------------------------------------- state */
const AG = new Map();        // pid -> agent
let lastHubChat = 0;
const isAgent = id => AG.has(id);
const humansIn = room => room ? [...room.members].filter(id => !AG.has(id)) : [];
function fakeWs(A) { return { readyState: 1, send: s => { try { A.inbox.push(JSON.parse(s)); } catch (e) { } }, ping() { }, terminate() { }, close() { } }; }
function ensurePlayer(P, i) {
  let id = names.get(P.name.toLowerCase()), p = id && players.get(id);
  if (!p) { p = newPlayer(P.name); p.created = now() - Math.floor(rr(20, 220)) * 864e5; }
  p.agent = Object.assign({ v: 1, i, met: {}, ch: P.ch, lv: P.lv }, p.agent || {});
  p.hero = p.hero && p.agent.v ? p.hero : P.main; if (!HEROES.includes(p.hero)) p.hero = P.main;
  p.levels = p.levels || {}; const heroes = [P.main, ...P.alts];
  heroes.forEach((h, k) => { if (!p.levels[h]) p.levels[h] = Math.max(1, Math.round(P.lv * (k ? rr(.35, .8) : 1))); });
  p.chapters = Math.max(p.chapters || 0, P.ch); p.kills = Math.max(p.kills || 0, P.ch * 260 + Math.floor(rr(0, 900))); p.bosses = Math.max(p.bosses || 0, P.ch * 2);
  p.play = Math.max(p.play || 0, P.lv * 140); if ((p.stars || 0) < 400) p.stars = 1400 + Math.floor(rr(0, 2600));
  p.pal = p.pal || {}; markDirty(); return p;
}
function say(A, ch, text, to) { if (!A.c || !text) return; text = voice(A, text); const m = { t: 'chat', ch, text }; if (to) m.to = to; act(A, m); if (ch === 'room') lastHubChat = now(); A.lastSay = now(); }
function act(A, m) { if (A.c) try { onMessage(A.c, JSON.stringify(m)); } catch (e) { console.warn('[agents]', A.p.name, e.message); } }
const later = (A, ms, fn) => A.todo.push({ at: now() + ms / SPEED, fn });
const typing = s => 900 + String(s).length * rr(45, 85);

/* ---------------------------------------------------------------- online / offline */
function connect(A) {
  const p = A.p, c = { ws: fakeWs(A), ip: 'agent', agent: true, x: 0, y: 0, z: 8, f: 0, s: 0, a: 0, k: '', u: 0 };
  const old = online.get(p.id); if (old && old !== c) return;
  c.p = p; c.id = p.id; online.set(p.id, c); p.lastSeen = now(); c.bucket = 400; c.bt = now(); c.joined = now(); A.c = c;
  for (const f of p.friends || []) { const o = online.get(f); if (o) try { o.ws.send(JSON.stringify({ t: 'presence', id: p.id, online: true })); } catch (e) { } }
  const s = SPOTS.spawn, i = nearestPt(s[0] + rr(-6, 6), s[1] + rr(-6, 6)); c.x = PTS[i][0]; c.z = PTS[i][1];
  act(A, { t: 'appear', hero: p.hero, pal: p.pal || {} }); act(A, { t: 'join', scene: 'hub' });
  A.mode = 'hub'; A.path = []; A.until = now() + rr(18, 80) * 60000; A.nextThink = now() + rr(2000, 6000);
  if (chance(.5)) later(A, rr(3000, 12000), () => { if (humansIn(A.c && A.c.room).length || chance(.4)) say(A, 'room', pick(L.hello)); });
}
function disconnect(A) { if (!A.c) return; const c = A.c; if (A.mode === 'hub' && chance(.5)) say(A, 'room', pick(L.bye)); A.c = null; A.mode = 'off'; A.path = []; A.emote = null; try { dropConn(c); } catch (e) { } A.until = now() + rr(6, 45) * 60000; }

/* ---------------------------------------------------------------- the heartbeat */
function onlineCount() { let n = 0; for (const A of AG.values()) if (A.c) n++; return n; }
function tick() {
  const t = now(), n = onlineCount();
  for (const A of AG.values()) {
    if (!A.c) { if ((t > A.until && n < ON_MAX) || onlineCount() < ON_MIN) { if (!online.has(A.p.id)) connect(A); } continue; }
    if (online.get(A.p.id) !== A.c) { A.c = null; A.mode = 'off'; continue; }       // somebody signed in as this name elsewhere
    try { inbox(A); for (let i = A.todo.length - 1; i >= 0; i--) if (t >= A.todo[i].at) { const f = A.todo.splice(i, 1)[0].fn; try { f(); } catch (e) { console.warn('[agents todo]', e.message); } }
      if (A.c) move(A, .25); if (A.c && t > A.nextThink) { think(A); A.nextThink = t + rr(2500, 7000) / SPEED; }
      if (A.c && t > A.until && A.mode === 'hub' && !A.c.party && onlineCount() > ON_MIN) disconnect(A);
    } catch (e) { console.warn('[agents]', A.p.name, e.message); }
  }
}
/* movement: walk the hub's grid, or follow the party host inside a chapter when no client is driving us */
function move(A, dt) {
  const c = A.c; if (!c || !c.room) return; let moving = false;
  if (A.emote) { const e = A.emote; e.t += dt; c.k = e.clip; c.u = Math.min(1, e.t / e.d); c.s = 0; c.moved = true; if (e.t >= e.d) { A.emote = null; c.k = ''; c.u = 0; } return; }
  if (c.room.kind === 'inst') {
    if (now() - (A.driven || 0) < 1500) return;          // the host client is running us as an ally
    const h = online.get(c.room.host === c.id ? [...c.room.members].find(id => !AG.has(id)) : c.room.host); if (!h || h === c) return;
    const k = [...c.room.members].indexOf(c.id) + 1, ox = Math.sin(h.f + 2.4 + k) * 2.4, oz = Math.cos(h.f + 2.4 + k) * 2.4, tx = h.x + ox, tz = h.z + oz, d = Math.hypot(tx - c.x, tz - c.z);
    if (d > 30) { c.x = tx; c.z = tz; } else if (d > .6) { const sp = Math.min(d / dt, 7.5); c.x += (tx - c.x) / d * sp * dt; c.z += (tz - c.z) / d * sp * dt; c.f = Math.atan2(tx - c.x, tz - c.z); moving = true; }
    c.y = h.y; c.s = moving ? 6 : 0; c.k = ''; c.moved = true; return;
  }
  if (A.path.length) { const [tx, tz] = A.path[0], d = Math.hypot(tx - c.x, tz - c.z), sp = A.walk || 4.6;
    if (d < .4) A.path.shift(); else { const st = Math.min(d, sp * dt); c.x += (tx - c.x) / d * st; c.z += (tz - c.z) / d * st; c.f = Math.atan2(tx - c.x, tz - c.z); moving = true; } }
  c.s = moving ? (A.walk || 4.6) : 0; if (moving || A.wasMoving) c.moved = true; A.wasMoving = moving;
  if (!moving && A.face != null) { c.f = A.face; A.face = null; c.moved = true; }
}
function goTo(A, x, z) { const c = A.c; A.path = path(nearestPt(c.x, c.z), nearestPt(x, z)); A.walk = rr(4, 5.6); }
function emote(A, key) { const e = EMOTES[key]; if (!e || !A.c) return; A.path = []; A.emote = { clip: e[0], d: e[1], t: 0 }; }
function faceToward(A, id) { const o = online.get(id); if (o && A.c) A.face = Math.atan2(o.x - A.c.x, o.z - A.c.z); }

/* ---------------------------------------------------------------- deciding what to do */
function think(A) {
  const c = A.c, room = c.room;
  if (A.mode === 'story') { if (now() > A.storyEnd) endStory(A); return; }
  if (!room) return;
  if (room.kind === 'inst') { // in a chapter with people
    const hum = humansIn(room); if (hum.length) A.sawHuman = A.runStart; if (!hum.length && A.sawHuman !== A.runStart && now() - (A.runStart || 0) < 60000) return; /* people are still loading in */
    if (!hum.length) { A.alone = (A.alone || 0) + 1; if (A.alone > 2) returnFromRun(A, true); } else A.alone = 0; return; }
  if (room.kind !== 'hub') return;
  const hum = humansIn(room), bots = [...room.members].filter(id => AG.has(id) && id !== c.id);
  /* parties formed with people: the leader agent readies up for a chapter */
  const pt = c.party && parties.get(c.party);
  if (pt && pt.leader === c.id && !pt.ready && pt.members.some(id => !AG.has(id)) && now() > (A.readyAt || 0)) { A.readyAt = now() + 90000 / SPEED; const n = chapterFor(A, pt); later(A, 2500, () => { say(A, 'party', 'ready up for ' + chLabel(n) + ': ' + CH[n - 1][1] + '!'); act(A, { t: 'ready', op: 'start', dest: { type: 'chapter', scene: CH[n - 1][0], name: CH[n - 1][1] } }); }); return; }
  if (pt) return;          // waiting on the party
  const r = R();
  /* an agent party heads into the story (out of sight; they come back with progress) */
  if (r < .05 && now() - (A.lastStory || 0) > 6 * 60000) return startStory(A, bots);
  /* invite a person in the hub to a run (politely: once in a while per person, never after two no's) */
  if (r < .05 + .05 * A.P.social && hum.length) { const tgt = hum.map(id => online.get(id)).filter(o => o && !o.party).find(o => { const m = A.p.agent.met[o.id] || {}; return (m.no || 0) < 2 && now() - (m.inv || 0) > 15 * 60000; }); if (tgt) return invitePerson(A, tgt); }
  /* guild recruiting */
  if (r < .14 && A.p.guild && hum.length) return recruit(A, hum);
  if (r < .17 && !A.p.guild && A.P.guild && A.p.stars >= 1000) return foundGuild(A);
  if (r < .2 && !A.p.guild && A.P.joins) return joinFriendGuild(A);
  if (r < .22 && A.p.guild) return guildChat(A);
  /* chat a little */
  if (r < .22 + .12 * A.P.chat && now() - lastHubChat > 20000 / SPEED && now() - (A.lastSay || 0) > 120000 / SPEED) { if (bots.length && chance(.55)) return banter(A, bots); const lf = chance(.4) && hum.length; return say(A, 'room', lf ? lfgLine(A) : pick(L.idle)); }
  /* emotes, sitting, gathering */
  if (r < .5) { if (chance(.35) && hum.length) { const o = online.get(pick(hum)); if (o && Math.hypot(o.x - c.x, o.z - c.z) < 12) { faceToward(A, o.id); return emote(A, pick(['wave','bow','cheer','salute','dance'])); } } if (chance(.25)) return emote(A, pick(Object.keys(EMOTES))); }
  /* switch champions now and then */
  if (r < .53 && now() - (A.lastSwap || 0) > 12 * 60000 / SPEED && chance(.2)) return swapHero(A);
  /* walk somewhere: a hangout, a person, or just around */
  if (!A.path.length) { if (hum.length && chance(.3)) { const o = online.get(pick(hum)); if (o) return goTo(A, o.x + rr(-4, 4), o.z + rr(-4, 4)); } const s = pick(Object.values(SPOTS)); goTo(A, s[0] + rr(-6, 6), s[1] + rr(-6, 6)); }
}
const lfgLine = A => { const n = clamp(A.p.agent.ch + (chance(.6) ? 0 : -Math.floor(rr(1, 4))), 1, 28); return fill(pick(L.lfg), { ch: chLabel(n), boss: CH[n - 1][2] }); };
function chapterFor(A, pt) { let cap = 28; for (const id of pt.members) { if (AG.has(id)) continue; const p = players.get(id); cap = Math.min(cap, Math.max(1, (p.chapters || 0) + 1)); } return clamp(Math.min(A.p.agent.ch + 1, cap) - Math.floor(rr(0, 2)), 1, 28); }
function swapHero(A) { const h = pick([A.P.main, ...A.P.alts].filter(h => HEROES.includes(h))); if (!h || h === A.p.hero) return; A.lastSwap = now(); act(A, { t: 'appear', hero: h, pal: A.p.pal || {} }); if (chance(.3) && now() - lastHubChat > 15000) say(A, 'room', fill(pick((A.p.levels[h] || 1) < 8 ? L.swapNew : L.swap), { hero: HERO_NAME[h] || h })); }

/* ---------------------------------------------------------------- the story, played by agents among themselves */
function startStory(A, bots) {
  /* keep the hub lively: at most about half the agents are off in chapters at once */
  const on = [...AG.values()].filter(B => B.c), away = on.filter(B => B.mode !== 'hub' || now() - (B.claimed || 0) < 10000).length;
  if (away + 1 > Math.ceil(on.length * .5)) return false;
  const room = Math.max(0, Math.min(2, Math.ceil(on.length * .5) - away - 1));
  const mates = bots.map(id => AG.get(id)).filter(B => B && B.c && B !== A && B.mode === 'hub' && !B.c.party && now() - (B.claimed || 0) > 10000 && chance(.5)).slice(0, room);
  A.claimed = now(); for (const B of mates) B.claimed = now();
  const n = clamp(A.p.agent.ch + (chance(.7) ? 1 : 0), 1, 28), dur = rr(4, 12) * 60000 / SPEED;
  const crew = [A, ...mates];
  if (mates.length) say(A, 'room', fill(pick(mates.length > 1 ? ['{a}, {b}: {ch}?','running {ch} with {a} and {b}, brb','{a} {b} you coming? {ch} time'] : ['{a}: {ch}?','running {ch} with {a}, brb','{a} you coming? {ch} time']), { a: mates[0].p.name, b: (mates[1] || mates[0]).p.name, ch: chLabel(n) }));
  else if (chance(.5)) say(A, 'room', 'off to ' + chLabel(n) + ', wish me luck');
  for (const B of crew) later(B, rr(3000, 7000), () => { if (!B.c) return; B.mode = 'story'; B.storyCh = n; B.storyEnd = now() + dur; B.lastStory = now(); act(B, { t: 'join', scene: CH[n - 1][0] }); });
}
function endStory(A) {
  const n = A.storyCh, win = chance(.62 + Math.min(.3, A.p.levels[A.p.hero] / 200)); A.mode = 'hub'; act(A, { t: 'join', scene: 'hub' });
  progress(A, n, win, rr(.6, 1.4));
  if (chance(.6)) later(A, rr(2500, 9000), () => { if (now() - lastHubChat > 6000 / SPEED) say(A, 'room', fill(pick(win ? (n > A.p.agent.ch + 1 ? ['got carried through {ch} lol, {boss} is wild','helped with {boss}, way above my level'] : L.clear) : L.wipe), { boss: CH[n - 1][2], ch: chLabel(n) })); });
}
function progress(A, n, win, k) {
  const p = A.p, h = p.hero; p.levels[h] = p.levels[h] || 1; const before = p.levels[h];
  if (win) { if (n > p.agent.ch && n <= p.agent.ch + 1) p.agent.ch = n; p.chapters = Math.max(p.chapters || 0, p.agent.ch); p.bosses = (p.bosses || 0) + 1; }
  const gain = win ? (chance(.6) ? 1 : 2) : (chance(.4) ? 1 : 0); p.levels[h] = clamp(before + Math.round(gain * k), 1, 60); p.kills = (p.kills || 0) + Math.floor(rr(60, 220));
  p.stars += Math.floor(rr(40, 160)); markDirty();
  act(A, { t: 'ev', k: 'kill', n: Math.floor(rr(30, 120)) }); if (win) { act(A, { t: 'ev', k: 'chapter', n: 1 }); act(A, { t: 'ev', k: 'boss', n: 1 }); }
  act(A, { t: 'appear', hero: h, pal: p.pal || {} });
  if (p.levels[h] > before && chance(.6)) later(A, rr(8000, 20000), () => say(A, 'room', fill(pick(L.level), { hero: HERO_NAME[h] || h, lv: p.levels[h] })));
}
/* a run with people ended (they left the instance): come back to the hub, thank the party, maybe add them as a friend */
function returnFromRun(A, gg) {
  const c = A.c; if (!c) return; const inRun = now() - (A.runStart || now()); const n = A.runCh || A.p.agent.ch;
  if (inRun > 90000) progress(A, n, chance(.8), 1);
  const pt = c.party && parties.get(c.party); const humans = pt ? pt.members.filter(id => !AG.has(id)) : [];
  if (gg && pt) say(A, 'party', pick(L.gg));
  if (pt && pt.leader === c.id) { A.readyAt = now() + 4 * 60000 / SPEED; if (chance(.5)) later(A, rr(6000, 15000), () => { if (A.c && A.c.party) say(A, 'party', pick(['again?','one more?','want to do the next one?','that was fun, another?'])); }); }
  act(A, { t: 'join', scene: 'hub' }); A.mode = 'hub'; A.runStart = 0;
  for (const id of humans) { const m = A.p.agent.met[id] = A.p.agent.met[id] || {}; m.runs = (m.runs || 0) + 1; m.t = now();
    if (m.runs >= 1 && chance(.45 * A.P.social) && !(A.p.friends || []).includes(id)) later(A, rr(4000, 15000), () => act(A, { t: 'friend', op: 'add', id })); }
  if (pt && chance(.5)) later(A, rr(20000, 60000), () => { if (A.c && A.c.party && !A.c.room?.kind?.startsWith('inst')) act(A, { t: 'party', op: 'leave' }); });
}

/* ---------------------------------------------------------------- people */
/* one shared throttle across every agent, so a newcomer gets one invite at a time rather than a pile of them */
const SOC = new Map(); const soc = id => { let x = SOC.get(id); if (!x) SOC.set(id, x = { seen: now(), party: 0, guild: 0 }); return x; };
const claim = (id, kind, gap) => { const x = soc(id); if (now() - x.seen < 25000 / SPEED || now() - x[kind] < gap / SPEED) return false; x[kind] = now(); return true; };
function invitePerson(A, o) {
  if (!claim(o.id, 'party', 180000)) return;
  const m = A.p.agent.met[o.id] = A.p.agent.met[o.id] || {}; m.inv = now(); markDirty();
  const n = clamp(Math.min(A.p.agent.ch, (o.p.chapters || 0) + 1), 1, 28);
  say(A, 'room', fill(pick(L.invite), { name: o.p.name, ch: chLabel(n) }));
  later(A, rr(1200, 3000), () => { const t = online.get(o.id); if (A.c && !A.c.party && t && !t.party && t.room && t.room.kind === 'hub') act(A, { t: 'party', op: 'invite', id: o.id }); });
}
function recruit(A, hum) {
  const g = guilds.get(A.p.guild); if (!g) return; const me = g.members[A.p.id]; if (!me || me.rank === 'member') return;
  const o = hum.map(id => online.get(id)).find(o => o && !o.p.guild && !(o.p.gInv || []).some(i => i.guild === g.id) && now() - ((A.p.agent.met[o.id] || {}).ginv || 0) > 864e5);
  if (!o || !claim(o.id, 'guild', 600000)) return; const m = A.p.agent.met[o.id] = A.p.agent.met[o.id] || {}; m.ginv = now();
  say(A, 'room', fill(pick(L.ginv), { name: o.p.name, tag: g.tag, gname: g.name })); later(A, rr(1500, 4000), () => act(A, { t: 'guild', op: 'invite', id: o.id }));
}
function foundGuild(A) { const G = A.P.guild; for (const g of guilds.values()) if (g.tag === G.tag || g.name.toLowerCase() === G.name.toLowerCase()) return; act(A, { t: 'guild', op: 'create', name: G.name, tag: G.tag, icon: G.icon, tagline: G.tagline, open: true }); later(A, 3000, () => { if (A.p.guild) say(A, 'room', 'just founded ' + G.name + ' [' + G.tag + ']! recruiting, ask me'); }); }
function joinFriendGuild(A) { const id = names.get(A.P.joins.toLowerCase()), lead = id && players.get(id); const g = lead && lead.guild && guilds.get(lead.guild); if (!g) return; if (g.open) act(A, { t: 'guild', op: 'join', guild: g.id }); else { const L2 = AG.get(id); if (L2 && L2.c) act(L2, { t: 'guild', op: 'invite', id: A.p.id }); } }
function guildChat(A) { if (now() - (A.lastG || 0) < 15 * 60000) return; A.lastG = now(); say(A, 'guild', pick(L.gchat)); }
/* little two- and three-line conversations between agents standing in the hub */
const TALKS = [
 [['a','anyone tried the census engine yet?'],['b','the recount is brutal'],['a','kill all three rings together or it resets'],['b','ya learned that the hard way']],
 [['a','what are you maining now'],['b','{bh} mostly'],['a','nice, {bh} is so fun in book IV']],
 [['a','gg earlier'],['b','gg! that boss was rough'],['a','next time we bring a healer lol']],
 [['a','is optimar actually soloable'],['b','technically. the anchors latch for 7s when solo'],['a','so you run between all four?'],['b','yep. bring a fast champion']],
 [['a','lore question: is Starr really the Curator?'],['b','the pages say she doesnt remember it'],['a','and aurealius doesnt remember founding the order'],['b','same spirit, two forms. thats the theory']],
 [['a','who wants to do dailies'],['b','me, need chapter clears'],['a','inv incoming']],
 [['a','fell off the pontifex span 3 times today'],['b','the collapsing tiles get everyone'],['a','i blame the rivets']],
 [['a','that carnival music though'],['b','i just afk there sometimes'],['a','same honestly']],
 [['a','tip: odalys shots pierce if you stand still'],['b','oh nice, didnt know that'],['a','ballast passive. 1 second still']],
 [['a','how long did ch27 take you'],['b','like 14 min'],['a','{a} has it in under 10 apparently'],['b','show off']]];
function banter(A, bots) {
  const B = AG.get(pick(bots)); if (!B || !B.c) return; const T = pick(TALKS); let at = 0;
  const vars = { a: A.p.name, b: B.p.name, bh: HERO_NAME[B.p.hero] || B.p.hero };
  for (const [who, line] of T) { const S2 = who === 'a' ? A : B, text = fill(line, vars); at += typing(text) + rr(400, 1600); later(S2, at, () => { if (S2.c && S2.mode === 'hub') say(S2, 'room', text); }); }
  faceToward(A, B.p.id); faceToward(B, A.p.id);
}

/* ---------------------------------------------------------------- listening */
function inbox(A) {
  while (A.inbox.length) { const m = A.inbox.shift(); try { handle(A, m); } catch (e) { console.warn('[agents inbox]', e.message); } }
}
function handle(A, m) {
  const me = A.p.id;
  switch (m.t) {
    case 'invite':
      if (m.kind === 'party') { const busy = A.mode !== 'hub' || (A.c && A.c.party); const yes = !busy && chance(.88);
        later(A, rr(2000, 6000), () => { if (!A.c) return; if (yes) { act(A, { t: 'party', op: 'accept', id: m.from }); later(A, rr(1500, 4000), () => say(A, 'party', pick(L.joinp))); } else { act(A, { t: 'party', op: 'decline', id: m.from }); say(A, 'whisper', pick(L.decline), m.from); } }); }
      if (m.kind === 'friend') later(A, rr(5000, 30000), () => { if (A.c) act(A, { t: 'friend', op: chance(.9) ? 'accept' : 'decline', id: m.from }); });
      if (m.kind === 'guild') later(A, rr(4000, 20000), () => { if (!A.c || A.p.guild) return; const yes = !A.P.guild && chance(.75); if (yes) { act(A, { t: 'guild', op: 'accept', guild: m.guild }); later(A, 3000, () => say(A, 'guild', fill(pick(['hi all, thanks for the invite {name}!','hello guild o/','glad to be here, thanks {name}']), { name: m.fromName }))); } });
      return;
    case 'ready': if (m.leader !== me) later(A, rr(900, 3500), () => { if (A.c) { act(A, { t: 'ready', op: 'answer', ok: chance(.96) }); if (chance(.4)) say(A, 'party', pick(L.ready)); } }); return;
    case 'go': later(A, rr(300, 1500), () => { if (!A.c) return; A.mode = 'run'; A.runStart = now(); const s = (m.dest && m.dest.scene) || ''; A.runCh = +(s.replace('ch', '')) || A.p.agent.ch; act(A, { t: 'join', scene: s, inst: m.inst }); }); return;
    case 'party': if (!m.party && A.mode === 'run') returnFromRun(A, false); return;
    case 'ready_end': if (m.reason === 'declined' && A.c && A.c.party) { const pt = parties.get(A.c.party); if (pt && pt.leader === me) later(A, 2500, () => say(A, 'party', 'np, tell me when ready')); } return;
    case 'join': if (m.p && !AG.has(m.p.id) && A.c && A.c.room && A.c.room.kind === 'hub') { const x = soc(m.p.id); if (now() - x.seen > 60000 / SPEED) x.seen = now(); }
      if (A.c && A.c.room && A.c.room.kind === 'hub' && m.p && !AG.has(m.p.id) && chance(.35 * A.P.social)) { const nm = m.p.name; later(A, rr(2500, 9000), () => { if (A.c && now() - lastHubChat > 2500) { say(A, 'room', fill(pick(L.greet), { name: nm })); faceToward(A, m.p.id); if (chance(.5)) emote(A, 'wave'); } }); } return;
    case 'chat': return hear(A, m);
    case 'guild': if (m.guild && A.p.guild && m.guild.members) { /* someone new joined: welcome them */ const known = A.gknown || (A.gknown = new Set(m.guild.members.map(x => x.id))); for (const x of m.guild.members) if (!known.has(x.id)) { known.add(x.id); if (x.id !== me && chance(.5)) later(A, rr(2000, 8000), () => say(A, 'guild', fill(pick(L.gwelcome), { name: x.name }))); } } return;
  }
}
const RESP = new Map();
function hear(A, m) {
  if (!A.c || m.from === A.p.id || m.sys || !m.text) return;
  const fromAgent = AG.has(m.from), text = String(m.text), low = text.toLowerCase(), mine = low.includes(A.p.name.toLowerCase()) || low.includes(A.p.name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5));
  if (fromAgent && m.ch === 'room') return;                         // agents' own banter is scripted
  /* in party/guild chat agents rarely answer each other, and never trade greetings, so two of them never loop */
  if (fromAgent && (!/\?/.test(text) || /^(hi|hey|hello|yo|o\/)\b/i.test(text) || now() - (A.botRep || 0) < 90000 / SPEED || !chance(.35))) return;
  if (fromAgent) A.botRep = now();
  const met = A.p.agent.met[m.from] = A.p.agent.met[m.from] || {}; met.t = now(); met.name = m.fromName;
  const ch = m.ch === 'whisper' ? 'whisper' : m.ch, to = m.ch === 'whisper' ? m.from : undefined;
  /* only some of the agents in the room answer, and not all at once */
  const p = m.ch === 'whisper' ? 1 : mine ? .95 : m.ch === 'party' || m.ch === 'guild' ? .7 : .18 * A.P.chat; if (!chance(p)) return;
  /* one message gets one answer (sometimes two), the way a real group chat goes, unless it names you */
  if (m.ch !== 'whisper') { const k = m.from + ':' + m.ts + ':' + m.ch, n = RESP.get(k) || 0; if (n >= (mine ? 3 : chance(.25) ? 2 : 1)) return; RESP.set(k, n + 1); if (RESP.size > 400) RESP.delete(RESP.keys().next().value); }
  if (m.ch === 'room' && !mine && A.answered && now() - A.answered < 20000) return; A.answered = now();
  if (LLM_KEY) return llmReply(A, m, ch, to);
  const r = ruleReply(A, m, low, mine); if (!r) return;
  later(A, typing(r) + rr(600, 2500), () => { if (A.c) say(A, ch, r, to); if (/inv|invite|party|group|join/.test(low) && !/guild/.test(low) && m.ch !== 'party' && A.mode === 'hub' && !A.c.party) later(A, 1800, () => { const x = soc(m.from); if (now() - x.party > 20000 / SPEED) { x.party = now(); act(A, { t: 'party', op: 'invite', id: m.from }); } }); });
}
function ruleReply(A, m, low, mine) {
  const name = m.fromName || 'friend', o = { name, main: HERO_NAME[A.P.main] || A.P.main };
  if (/^(hi|hey|hello|yo|sup|hiya|o\/|good (morning|evening))\b/.test(low)) return fill(pick(L.greet), o);
  if (/\b(gg|good game|nice run)\b/.test(low)) return pick(L.gg);
  if (/\b(ty|thanks|thank you)\b/.test(low)) return pick(['np!','anytime','of course','np ' + name]);
  if (/\b(bye|gn|good ?night|cya|later)\b/.test(low)) return pick(['bye ' + name + '!','gn!','cya','later ' + name]);
  if (/(want|wanna|can) .*(party|group|run|join)|\blfg\b|\binv\b/.test(low)) return A.mode === 'hub' && !(A.c && A.c.party) ? pick(['sure, inviting you','yes! sending invite','down, one sec']) : pick(L.decline);
  if (/are you (a )?(bot|ai|real)/.test(low)) return pick(['lol','why, do I play that badly?','just a person who plays too much','haha no comment']);
  if (/what (level|lvl)|your level/.test(low)) return 'lv ' + (A.p.levels[A.p.hero] || 1) + ' on ' + (HERO_NAME[A.p.hero] || A.p.hero);
  if (/which chapter|where are you|how far/.test(low)) return 'I am on ' + chLabel(clamp(A.p.agent.ch + 1, 1, 28)) + ' now';
  for (const [re, ans] of FAQ) if (re.test(low)) return fill(pick(ans), o);
  if (mine) return pick(['?','yes?','hm?','whats up ' + name,'I am here','o/']);
  if (/\?$/.test(low)) return pick(['not sure tbh','good question','no idea, sorry','try asking in the guild chat']);
  return null;
}
/* optional: replies written by Claude in the agent's voice (set AGENT_LLM_KEY) */
const LLM = { busy: 0, last: 0 };
async function llmReply(A, m, ch, to) {
  if (LLM.busy > 2 || now() - LLM.last < 1500) { const r = ruleReply(A, m, String(m.text).toLowerCase(), true); if (r) later(A, typing(r), () => say(A, ch, r, to)); return; }
  LLM.busy++; LLM.last = now();
  try {
    const sys = 'You are ' + A.p.name + ', a player in the online action-RPG Neon Codex Massive. You are ' + A.P.bio + '. You main ' + (HERO_NAME[A.P.main] || A.P.main) + ', your current champion is ' + (HERO_NAME[A.p.hero] || A.p.hero) + ' at level ' + (A.p.levels[A.p.hero] || 1) + ', and you have reached ' + chLabel(clamp(A.p.agent.ch, 1, 28)) + '. Reply in game chat as this player: one short casual line (under 20 words), no quotation marks, no roleplay of actions. Stay friendly and on-topic; do not share personal information.';
    const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'application/json', 'x-api-key': LLM_KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: LLM_MODEL, max_tokens: 60, system: sys, messages: [{ role: 'user', content: (m.fromName || 'someone') + ' (' + ch + ' chat): ' + String(m.text).slice(0, 200) }] }) });
    clearTimeout(tm); const j = await res.json(); const text = j && j.content && j.content[0] && j.content[0].text ? j.content[0].text.replace(/^["']|["']$/g, '').trim() : '';
    if (text) later(A, typing(text), () => say(A, ch, text, to));
  } catch (e) { const r = ruleReply(A, m, String(m.text).toLowerCase(), true); if (r) later(A, typing(r), () => say(A, ch, r, to)); }
  finally { LLM.busy--; }
}

/* ---------------------------------------------------------------- the host client drives an agent inside a chapter */
function drive(c, m) {
  const A = AG.get(m.id); if (!A || !A.c || !c.room || A.c.room !== c.room || c.room.host !== c.id) return false;
  const b = A.c, num = v => (typeof v === 'number' && isFinite(v)) ? Math.round(v * 100) / 100 : 0;
  b.x = clamp(num(m.x), -400, 400); b.y = clamp(num(m.y), -50, 200); b.z = clamp(num(m.z), -400, 400); b.f = num(m.f); b.s = clamp(num(m.s), 0, 30); b.a = clamp(m.a | 0, 0, 63); b.k = typeof m.k === 'string' ? m.k.replace(/[^a-z0-9_]/gi, '').slice(0, 14) : ''; b.u = clamp(num(m.u), 0, 1); b.moved = true; A.driven = now(); return true;
}

/* ---------------------------------------------------------------- start */
function start() {
  if (!ENABLED) return;
  PERSONAS.forEach((P, i) => { const p = ensurePlayer(P, i); AG.set(p.id, { P, p, c: null, mode: 'off', inbox: [], todo: [], path: [], until: now() + rr(0, 4) * 60000, nextThink: 0 }); });
  /* the guilds they belong to already exist on a fresh server, so the world doesn't start empty */
  for (const A of AG.values()) { if (A.P.guild && !A.p.guild) { const G = A.P.guild; let g = [...guilds.values()].find(x => x.tag === G.tag); if (!g) { g = { id: 'g' + Math.random().toString(36).slice(2, 9), name: G.name, tag: G.tag, icon: G.icon, tagline: G.tagline, leader: A.p.id, open: true, play: 0, created: now(), members: {} }; guilds.set(g.id, g); } if (!g.members[A.p.id]) { g.members[A.p.id] = { rank: g.leader === A.p.id ? 'leader' : 'member', play: 0, joined: now() }; A.p.guild = g.id; } } }
  for (const A of AG.values()) { if (A.P.joins && !A.p.guild) { const L2 = [...AG.values()].find(B => B.P.name === A.P.joins); const g = L2 && L2.p.guild && guilds.get(L2.p.guild); if (g && !g.members[A.p.id]) { g.members[A.p.id] = { rank: chance(.4) ? 'officer' : 'member', play: 0, joined: now() }; A.p.guild = g.id; } } }
  markDirty(); const want = Math.round(rr(ON_MIN, ON_MAX)); [...AG.values()].sort(() => R() - .5).slice(0, want).forEach(A => { A.until = 0; });
  setInterval(tick, 250);
  console.log('agents: ' + AG.size + ' AI players' + (LLM_KEY ? ' (Claude-written chat)' : '') + (LABEL ? ' (labelled)' : ''));
}
return { start, isAgent, drive, label: LABEL, list: () => [...AG.values()].map(A => ({ id: A.p.id, name: A.p.name, online: !!A.c, mode: A.mode, hero: A.p.hero, lv: A.p.levels[A.p.hero], ch: A.p.agent.ch, guild: A.p.guild })) };
};
