/* =====================================================================  GAME REGISTRATION  */
const {B,Bx,Cy,Co,Sp,Oc,Tr,halo}=H.prim;
const v3=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0);
const gY=(x,z)=>RT.terr.H(x,z);
const TM=(t,fn)=>TMR.push({t,fn:()=>{if(playOn)try{fn()}catch(e){console.warn('[b3]',e)}}});
const KB=()=>{const K=KITS[Hero.key];return(K&&K.base)||Hero.key};
const iam=k=>KB()===k;
/* models: workshop builders + the extra material roles each palette needs */
function withExtras(m,key){const X=B3.mats(B3.PAL[key]);for(const k in X)if(!(k in m)&&k!=='halos'&&k!=='_pal')m[k]=X[k];return m}
function rigFor(g,key){const R=g.userData.rig||{};if(R.o&&B3.ST[key])try{H.poseApply(R,Object.assign(H.PZ(),B3.ST[key]))}catch(e){}R.armL=R.armL||R.shL;R.armR=R.armR||R.shR;g.userData.rig=R;return R}
const EANIM={vowling:(R,t)=>B3.vowFlap(R,t,9,.5),murmur:(R,t)=>B3.murmurFrame(R,t,1),moth:(R,t)=>B3.mothFlap(R,t,6,.55,0),golem:(R,t)=>B3.golemFrags(R,t,1)};
const MK=(key,s)=>()=>{const g=B3.BUILD[key](B3.mats(B3.PAL[key]));const R=rigFor(g,key);g.scale.setScalar(s||1);const A=EANIM[key];if(A&&R.root){const o=new THREE.Object3D();o.userData.anim=(x,t)=>A(R,t);R.root.add(o)}return g};

/* ---------- realms (palettes for the two new chapter themes) ---------- */
Object.assign(H.PALS,{
 atelier:{n:'The Commons Atelier',acc:0xe7924e,acc2:0x4dffc3,roof:0xd8cfbe,wall:0x8a7d6c,wood:0x6a4428,stone:0x6c645a,glow:0x4dffc3,sky:0x2a2234},
 concord:{n:'The Court of Equal Measure',acc:0xffc35a,acc2:0xff3a1a,roof:0xe8e2d4,wall:0x8a8296,wood:0x3a2a22,stone:0x6c6478,glow:0xffd98a,sky:0x26346a},
 garden:{n:'The Witness Garden',acc:0x4dffc3,acc2:0xb9b4ff,roof:0x2f4a33,wall:0x1d3a2a,wood:0x3a2a1a,stone:0x4a4a52,glow:0x4dffc3,sky:0x0c1a22},
 foundry:{n:'The Lexipact Foundry',acc:0xff8a3a,acc2:0x4dffc3,roof:0x2e2a30,wall:0x3a3030,wood:0x4a2f22,stone:0x3e3638,glow:0xff8a3a,sky:0x1a0e0c},
 pardon:{n:'The Pardon Exchange',acc:0xff6a8a,acc2:0xffc35a,roof:0xe8e2d4,wall:0x6a1a2a,wood:0x4a1020,stone:0x8a7a7e,glow:0xffc35a,sky:0x3a1424},
 trial:{n:'The Court Remade',acc:0xffe6a0,acc2:0x4dffc3,roof:0xf2ead8,wall:0xcfc6b6,wood:0x6a5a4a,stone:0xb8b0a4,glow:0x4dffc3,sky:0x5a7ab0},
 echomarket:{n:'The Market of Echoes',acc:0x9f7bff,acc2:0xffc35a,roof:0x241a44,wall:0x1c1530,wood:0x2a1f3a,stone:0x3a3450,glow:0xb48bff,sky:0x0c0a1c}});

/* ---------- props ---------- */
const C_=(x,z,r,h,y)=>['c',x,z,r,h,y||0],B_=(x,z,w,d,h,r,y)=>['b',x,z,w,d,h,r||0,y||0];
const PCOL={workbench:[B_(0,0,2.5,1.1,1.1)],toolrack:[B_(0,0,1.9,.5,2.1)],unkeptdoor:[C_(-1.3,0,.4,5.4),C_(1.3,0,.4,5.4),B_(0,0,2.3,.4,4.6)],scaffold:[B_(0,0,2.5,1.4,4.3)],lanternpost:[C_(0,0,.3,3)],supplycrate:[B_(0,0,2,1.2,1.4)],vowpost:[C_(0,0,.45,3.3)],
 mirrorstall:[B_(0,0,2.5,1.1,2.6)],echobell:[C_(-.9,0,.2,3.3),C_(.9,0,.2,3.3)],mirrorpillar:[C_(0,0,.6,4)],grandscales:[C_(0,0,1.2,4.2)],ledgerstack:[B_(0,0,2.6,.9,1.6)],wordbanner:[C_(0,0,.15,4.6)],lanternstring:[C_(-2.2,0,.15,3.4),C_(2.2,0,.15,3.4)],maskrack:[B_(0,0,1.6,.4,2.1)],
 hedgewall:[B_(0,0,3.6,1.1,2.2)],testimonytree:[C_(0,0,.5,4)],mutebell:[C_(-.8,0,.15,2.9),C_(.8,0,.15,2.9)],gardenarch:[C_(-1.5,0,.3,3.2),C_(1.5,0,.3,3.2)],jadeforge:[B_(0,0,2.4,1.8,2)],chaincrane:[C_(0,0,.4,4.8)],mendbridge:[C_(-1.6,-.8,.25,1.2),C_(1.6,-.8,.25,1.2),C_(-1.6,.8,.25,1.2),C_(1.6,.8,.25,1.2)],anvilblock:[C_(0,0,.6,1.2)],
 pardonbooth:[B_(0,0,2.3,1.2,3)],coinheap:[C_(0,0,1.1,1)],waxaltar:[B_(0,0,2,1.1,1.3)],stainedwindow:[B_(0,0,2.3,.5,4.6)],revisionpillar:[C_(0,0,.6,4.2)],jurybench:[B_(0,0,3.2,1,1.5)],mendedscales:[C_(0,0,1.2,4.2)]};
for(const[id,n,d]of B3.PROPS)H.def(id,'Ethopraxia',n,d,M=>{const g=B3.PR[id]();return g},{col:PCOL[id]||[]});
/* the three arena model types from the Book III package */
{const AP=()=>B3.mats(B3.ARENA_PAL),liv=(g,fn)=>{const R=g.userData.rig;const o=new THREE.Object3D();o.userData.anim=(x,t)=>{try{fn(R,t)}catch(e){}};g.add(o);return g};
 H.def('concordgate','Ethopraxia','Concordance Gate','A divided threshold: a marble pillar and an obsidian pillar meeting in one arch under a turning yin-yang keystone.',M=>liv(B3.ARENA.gate(AP()),(R,t)=>B3.ARENA.gateFrame(R,t,0)),{col:[C_(-1.8,0,.55,5.6),C_(1.8,0,.55,5.6),B_(0,0,6.4,2.6,.9)]});
 H.def('witnesscairn','Ethopraxia','Witness Cairn','Stacked testimony stones, each carved with a different sign, under a lidded witness-eye.',M=>liv(B3.ARENA.cairn(AP()),(R,t)=>B3.ARENA.cairnFrame(R,t,.4)),{col:[C_(0,0,1.6,3.6)]});
 H.def('lexicrucible','Ethopraxia','Lexipact Crucible','The repair forge: a crucible of molten jade with broken seal-shards orbiting its core.',M=>liv(B3.ARENA.crucible(AP()),(R,t)=>B3.ARENA.crucibleFrame(R,t,0)),{col:[C_(0,0,1.2,2.4),B_(1.9,.9,1,.5,1.2),B_(-1.9,.9,.6,.5,1.4)]})}

/* ---------- enemies ---------- */
const NE3={
 oathhusk:{n:'Oathbound Husk',d:'An empty oath-knight shell that still marches after the person inside stopped keeping the promise. Heavy two-step swings.',mk:MK('husk',1.15),
  D:{hp:210,spd:2.7,r:.7,h:2.5,agr:18,leash:32,dmg:17,arm:28,hc:0xff8a3a,ai:'b3oath',heavy:1,reach:1.9,wind:.7,rec:1.2,hit:1.9,kb:9}},
 apprentice:{n:'Idle Apprentice',d:'An apprentice shell still holding the hammer it was handed. Crouches, then leaps in hammer-first.',mk:MK('apprentice',.95),
  D:{hp:84,spd:3.6,r:.5,h:1.8,agr:20,leash:34,dmg:13,hc:0xff8a3a,ai:'jumper',jr:12,jmin:3.6,land:2.2,jt:.6,crouch:.5,cdJ:2.4,kb:8,wave:1}},
 vowling:{n:'Vowling',d:'A little broken promise: a wax seal with one ember eye and paper wings. Circles you, then darts in.',mk:MK('vowling',1),
  D:{hp:40,spd:5.8,r:.4,h:1.3,agr:20,leash:34,dmg:9,hc:0xff8a3a,fly:1,ai:'fast',dash:13,dashT:.26,tele:.3,reach:.95,cdA:1.0,ring:4.5,dashR:8}},
 cantor:{n:'Mirror Cantor',d:'A hovering choir-priest with three masks. Every bolt it sings comes back as three.',mk:MK('cantor',1.2),
  D:{hp:96,spd:2.8,r:.55,h:2.6,agr:24,leash:36,dmg:10,hc:0xd78bff,fly:1,ai:'b3echo',lo:8,hi:14,draw:.7,rate:2.8,n:3,spread:.26,pspd:15,pcol:0xd78bff,psize:.18}},
 barker:{n:'Gilded Barker',d:'A market crier who sells the best version of you. Its mirror shield blocks 80% from the front: flank it.',mk:MK('barker',1.05),
  D:{hp:230,spd:2.6,r:.7,h:2.4,agr:18,leash:32,dmg:16,arm:30,hc:0xd78bff,ai:'b3mirror',sh:1,heavy:1,reach:1.9,wind:.65,rec:1.2,hit:1.9,kb:9}},
 murmur:{n:'Murmur',d:'A whisper with a face, trailing ink ribbons. Circles you and darts in to repeat what it heard.',mk:MK('murmur',1.3),
  D:{hp:44,spd:5.4,r:.42,h:1.6,agr:22,leash:34,dmg:9,hc:0xd78bff,fly:1,ai:'b3whisper',cdA:1.4}},
 ledgerwarden:{n:'Ledger Warden',d:'A magistrate who gives everyone the same verdict. Its ledger shield blocks from the front; every third gavel blow becomes an Absolute Verdict down a line.',mk:MK('warden',1.3),
  D:{hp:300,spd:2.1,r:.85,h:3.0,agr:16,leash:30,dmg:20,arm:45,hc:0xffe6a0,ai:'b3verdict',sh:1,heavy:1}},
 witnessmoth:{n:'Witness Moth',d:'A great moth that keeps what it saw. Circles high, swoops through you in a line and calls a flare down where you stand.',mk:MK('moth',1),
  D:{hp:70,spd:4.4,r:.6,h:1.6,agr:24,leash:36,dmg:12,hc:0x4dffc3,fly:1,ai:'b3swoop',cdA:2.6}},
 contrition:{n:'Contrition Golem',d:'A broken statue held together with gold. When hurt it kneels to mend: hit it hard while it kneels to break the mend and expose its cracks.',mk:MK('golem',1.1),
  D:{hp:420,spd:1.9,r:1.3,h:3.2,agr:15,leash:28,dmg:24,arm:40,hc:0x4dffc3,ai:'b3mend',heavy:1,reach:2.3,wind:.9,rec:1.6,hit:2.5,kb:12}}};
const BOSS3={
 promissor:{n:'Promissor, the Absent Maker',d:'Boss of Book III · Chapter I. The promise itself, grown huge and hollow: a door for a chest, an empty lantern for a head, a forge hammer that never got to strike.',mk:MK('promissor',2.1),
  D:{hp:1300,spd:2.6,r:1.5,h:4.6,agr:32,leash:90,dmg:28,arm:40,hc:0x4dffc3,boss:1,heavy:1,ai:'boss',name:'PROMISSOR, THE ABSENT MAKER',sub:'It promised to come. It never did.',moves:[['slam',3,{maxD:9}],['b3quake',2,{minD:4}],['b3keys',2,{minD:5}],['charge',1,{minD:8}],['b3door',1,{hp:.75,cd:16}],['nova',1,{hp:.45,cd:11}]]}},
 polyphon:{n:'Polyphon, the Grand Cantor',d:'Boss of Book III · Chapter II. The Echo Market’s choirmaster: seven masks, one voice, no witness. Sings volleys of echoes and blinks between mirrors.',mk:MK('polyphon',2.0),
  D:{hp:1200,spd:3.0,r:1.2,h:4.8,agr:32,leash:90,dmg:24,arm:24,hc:0xd78bff,boss:1,fly:1,ai:'boss',name:'POLYPHON, THE GRAND CANTOR',sub:'Everything it sings is repeated until it sounds true',moves:[['b3echofan',3,{maxD:24}],['b3chorus',2,{maxD:14}],['blink',2,{cd:6}],['rain',1],['b3clones',1,{hp:.7,cd:15}],['nova',1,{hp:.4,cd:12}]]}},
 aequivar:{n:'Aequivar, the Concordant',d:'Boss of Book III · Chapter III. A giant paladin demi-god forged by the yin and yang of the Corinthians: heaven down one side, hell down the other, the great axe Praxis in his hands. Below half health his fire side wakes.',mk:MK('aequivar',2.4),
  D:{hp:1800,spd:2.8,r:1.8,h:6.4,agr:34,leash:100,dmg:30,arm:45,hc:0xffb070,boss:1,heavy:1,ai:'boss',name:'AEQUIVAR, THE CONCORDANT',sub:'Perfect balance. No witnesses.',moves:[['b3cleave',3,{maxD:8}],['b3praxis',2,{minD:5}],['b3dive',2,{minD:7,cd:7}],['b3wheel',2],['b3balance',2,{hp:.5}],['b3verdict',1,{hp:.6,cd:22}],['nova',1,{hp:.35,cd:12}]]}}};
for(const[k,n]of Object.entries(Object.assign({},NE3,BOSS3))){const boss=!!BOSS3[k];H.NE[k]={n:n.n,d:n.d,mk:n.mk,D:n.D,boss};EDEF[k]=Object.assign({},n.D);H.ENB[k]=M=>n.mk();H.def(k,'Creatures',n.n,n.d,H.ENB[k],{});(boss?H.BOSS_KINDS:H.ENEMY_KINDS).push(k)}
/* summoned minions inside Book III chapters belong to the new realm */
const BOOK3_MIN={ch15:['vowling','apprentice'],ch16:['murmur','barker'],ch17:['witnessmoth','ledgerwarden']};
{const _s=spawnEnemy;spawnEnemy=function(kind,x,z,tag,key,opt){try{const m=S&&BOOK3_MIN[S.id];if(m&&(tag==='minion'||tag==='summon')){if(kind==='mutant'||kind==='razor')kind=m[0];else if(kind==='bulwark'||kind==='stalker')kind=m[1]}}catch(e){}return _s.call(this,kind,x,z,tag,key,opt)}}

/* ---------- chapters ---------- */
const FX3={garden:{fireflies:1,dust:0,mist:1,leaves:1,snow:0,ash:0,runes:0},foundry:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:1},pardon:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},trial:{fireflies:1,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},concord:{fireflies:0,dust:1,mist:1,leaves:0,snow:0,ash:0,runes:1},atelier:{fireflies:1,dust:1,mist:0,leaves:0,snow:0,ash:0},echomarket:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1}};
const THEME={atelier:'atelier',echo:'echomarket',concord:'concord',garden:'garden',foundry:'foundry',pardon:'pardon',trial:'trial'};
ROMAN[15]='I';ROMAN[16]='II';ROMAN[17]='III';ROMAN[18]='IV';ROMAN[19]='V';ROMAN[20]='VI';ROMAN[21]='VII';
for(const c of B3.B3CH){const C={id:c.id,n:c.n,tier:c.tier,book:3,title:c.title,place:c.place,icon:c.icon,accent:c.accent,theme:THEME[c.theme],mood:c.mood,ground:c.ground,boss:c.boss,rec:c.rec,pool:c.pool.slice(),len:c.len,blurb:c.blurb,intro:c.intro,outro:c.outro,fx:FX3[THEME[c.theme]]};
 if(!CHI[C.id]){CHAPTERS.push(C);CHI[C.id]=C}
 const segs=[{t:'entry',npc:c.npc.map(n=>n.slice())},COR()];
 c.rooms.forEach((r,i)=>{const dress=THEME[r.dress]||r.dress;if(r.t==='boss')segs.push(BOS({kind:r.kind,hp:c.bossHp,tag:r.tag,dress,say:r.say}));
  else{const o={name:r.name,dress,g:r.g.map(x=>x.slice())};if(r.say)o.say=r.say;if(r.alt)o.alt=Object.assign({},r.alt);if(r.hz)o.hz=r.hz;if(r.chest)o.chest=r.chest;if(r.n)o.n=r.n;segs.push(r.t==='rift'?RFT(o):ARN(o));segs.push(COR())}});
 LAYOUT[c.id]={seed:c.seed,paint:c.paint,paintC:c.paintC,wall:c.wall,tag:c.theme,segs}}
const sc_=(A,R,rng,kinds,n,o)=>scatter(A,R,rng,kinds,n,o||{});
const rowsZ=(R,step)=>{const a=[];for(let z=R.z0+4;z<R.z1-4;z+=step)a.push(z);return a};
Object.assign(DRESS,{
 atelier(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,9)){A('lanternpost',R.x0+2.2,z,{r:Math.PI/2});A('lanternpost',R.x1-2.2,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['workbench','supplycrate','toolrack','vowpost','scaffold'],Math.round(ar/120),{minX:8});A('scaffold',o.i%2?-11:11,cz-3,{r:rng()*.6});A('vowpost',o.i%2?10:-10,cz+5);if(o.i%2===0)A('unkeptdoor',0,R.z0+3.5,{})},
 echomarket(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('mirrorstall',R.x0+2.6,z,{r:Math.PI/2});A('mirrorstall',R.x1-2.6,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['mirrorpillar','wordbanner','maskrack','lanternstring','brazier'],Math.round(ar/120),{minX:8});A('echobell',0,R.z0+3.5,{});A('mirrorpillar',o.i%2?-10:10,cz)},
 concord(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('marblecol',R.x0+2.5,z);A('corobelisk',R.x1-2.5,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['ledgerstack','ledgerstack','emberbloom','feathers','seraphstat'],Math.round(ar/110),{minX:8});A('grandscales',o.i%2?-10:10,cz-2);if(o.i===3)A('concordgate',0,R.z0+4,{});else if(o.i%2)A('witnesscairn',o.i%4===1?10:-10,cz+6);else A('lexicrucible',o.i%4===0?-10:10,cz+6)}});
Object.assign(DRESS,{
 garden(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('hedgewall',R.x0+2.4,z,{r:Math.PI/2});A('hedgewall',R.x1-2.4,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['testimonytree','gardenarch','hedgewall','lanternpost'],Math.round(ar/130),{minX:8});A('testimonytree',o.i%2?-10:10,cz-2);if(o.i===3)A('mutebell',0,R.z0+3.5,{});else if(o.i%2)A('witnesscairn',o.i%4===1?10:-10,cz+6);else A('gardenarch',0,R.z0+3.5,{})},
 foundry(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,11)){A('jadeforge',R.x0+2.6,z,{r:Math.PI/2});A('chaincrane',R.x1-2.4,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['anvilblock','supplycrate','anvilblock','toolrack'],Math.round(ar/120),{minX:8});A('mendbridge',o.i%2?-10:10,cz-2,{r:Math.PI/2});if(o.i%2===0)A('lexicrucible',o.i%4===0?-10:10,cz+6)},
 pardon(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('pardonbooth',R.x0+2.6,z,{r:Math.PI/2});A('stainedwindow',R.x1-1.6,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['coinheap','waxaltar','ledgerstack','coinheap'],Math.round(ar/120),{minX:8});A('waxaltar',0,R.z0+3.5,{});A('coinheap',o.i%2?-10:10,cz)},
 trial(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('revisionpillar',R.x0+2.5,z);A('revisionpillar',R.x1-2.5,z)}
  sc_(A,R,rng,['jurybench','grandscales','revisionpillar','testimonytree'],Math.round(ar/130),{minX:8});A('mendedscales',o.i%2?-10:10,cz-2);if(o.i===3)A('concordgate',0,R.z0+4,{});else A('jurybench',0,R.z0+3.5,{})}});
{const _g=genChapter;genChapter=function(C){const sc=_g.apply(this,arguments);try{if(C.book===3&&sc.quest)sc.quest.chapter='BOOK III · CHAPTER '+ROMAN[C.n]}catch(e){}return sc}}
(function(){const s=document.createElement('style');s.textContent='.cs-book.b3{color:#7dffd6;border-top:1px solid #ffffff22;margin-top:6px}';document.head.appendChild(s)})();
{const _r=renderChapters;renderChapters=function(){_r.apply(this,arguments);try{const el=$('chsel');const L=el.querySelector('.cs-list');if(!L)return;const c15=L.querySelector('[data-id="ch15"]');
  if(c15&&!L.querySelector('.cs-book.b3')){const h=document.createElement('div');h.className='cs-book b3';h.textContent='Book III · Ethopraxia · The Sembalist Perspective';L.insertBefore(h,c15)}
  const C=CHI[CSEL];if(C&&C.book===3){const k=el.querySelector('.cs-k');if(k)k.textContent='BOOK III · CHAPTER '+ROMAN[C.n];const b=el.querySelector('.cs-det button.pb[disabled]');if(b)b.textContent=C.n===15?'🔒 Finish Book II · Chapter VII to unlock':'🔒 Finish Book III · Chapter '+ROMAN[C.n-1]+' to unlock'}}catch(e){}}}
/* Book III's guide in the hub: Aequa Lis stands beside the chapters gate. The other Book III champions meet you inside the chapters,
   so any of them placed in the hub by an earlier version (v1.1.8–v1.2.0) are removed. */
{const B3H=['lexa','ethon','aequa','velis','rennick','mirelle','kael'];const _e=ensureChapters;ensureChapters=function(){const r=_e.apply(this,arguments);try{const hub=DB.scenes.hub;
 if(hub&&!hub.objs.some(o=>o.k==='npc'&&o.d&&o.d.hero==='aequa'&&o.d.b3v===3)){hub.objs=hub.objs.filter(o=>!(o.k==='npc'&&o.d&&B3H.includes(o.d.hero)));const A=adder(hub);
  const gt=hub.objs.find(o=>(o.k==='portal')&&o.d&&o.d.target==='ch1'),gx=gt?gt.x:0,gz=gt?gt.z:-33,x=gx-4.2,z=gz+2.8;
  A('npc',x,z,{r:Math.atan2(gx-x,(gz+14)-z),d:{hero:'aequa',name:'Aequa Lis',title:'The Even Hand',b3v:3,text:'Book III, Ethopraxia, waits through this gate: seven chapters, from the Unkept Door to the Concordant Trial. Everyone you will fight beside is somewhere along the way. Go on. I will keep the scales here.'}})}}catch(e){console.warn('[b3] hub',e)}return r}}

/* the title screen counts the new book */
{const fix=()=>{try{const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const R=[[/TWENTY-TWO CHAMPIONS/i,'Twenty-nine champions'],[/FOURTEEN CHAPTERS/i,'twenty-one chapters'],[/two books, fourteen chapters/i,'three books, twenty-one chapters'],[/the Rift and the rise of the Corinthians/i,'the Rift, the rise of the Corinthians and Ethopraxia'],[/BOOK II NOW LIVE/i,'Book III now live']];let n;while(n=W.nextNode()){let t=n.nodeValue,c=t;for(const[a,b]of R)if(a.test(t))t=t.replace(a,m=>m===m.toUpperCase()?b.toUpperCase():b);if(t!==c)n.nodeValue=t}}catch(e){}};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',fix);else fix();setTimeout(fix,1500);setTimeout(fix,5000)}
