/* =====================================================================================================
   ADVENTURES · the game runtime (the workshop's Adventures section, ported onto the game's own engine)
   · The Labyrinth: a generated maze of three rings and a sanctum, played with your own champion, kit, enemies and combat.
     Breakable walls (anchors), ring gates (barriers), the Iron Key (a relic), the bell and its shifting walls, teleport pads,
     jump pads (the game's leap), conveyors, spikes, blades, crushers, light traps, shrines (the game's own buffs), Pell's shop,
     sealed chests and mimics, torches, wayfinders, Codex fragments, a secret duck and the builder's plaque.
   · Enemy twists: elite affixes, mimics, Gilded Runners, Mossbacks and the Unturning (a stalker you can only stun until the
     Sanctum, where it becomes a real boss with a boss bar). Maze steering: enemies follow a flow field through the corridors.
   · Modifiers and co-op scaling (party size from Multiplayer). Medals and best times are saved in PROG._adv.
   · The Grove: a pond and a dock for fishing, six garden plots that grow in real time (PROG._adv.grove), Pell's stall.
   ===================================================================================================== */
const A=ADV,H=HUB,PI=Math.PI,TAU=PI*2;
const O={A};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LAB='adv-labyrinth',GROVE='adv-grove';
const DATA=()=>{const a=PROG._adv||(PROG._adv={});for(const k of['lab','grove','fish','ach','bag','sold'])if(!a[k]||typeof a[k]!=='object')a[k]={};return a};
const hexs=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
const tone=(f,d,t,v,sl)=>{try{sfx(f,d,t||'sine',v||.04,sl||0)}catch(e){}};
const save=()=>{try{saveProg()}catch(e){}};
const ach=(id,text)=>{const a=DATA().ach;if(a[id])return;a[id]=Date.now();toast('🏅 <b>Achievement</b><br>'+text,'done');save()};
const mmss=s=>{s=Math.max(0,s|0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const lvl=()=>{try{return hrec().lv|0||1}catch(e){return 1}};
const partyN=()=>{try{if(typeof NET!=='undefined'&&NET.mp()&&NET.party&&NET.party.members)return Math.max(1,NET.party.members.length)}catch(e){}return 1};

/* =====================================================================  OBJECT KINDS  ===================================================================== */
const MARK=new Set(['spawner','hunter','runner','neutral','bossSpawn']);
const wall=h=>[['b',0,0,6.9,.9,h,0,0]];
const KD={mzgrid:['Labyrinth walls','Every wall of a generated maze, drawn as one instanced object.',[],'adv'],
 breakwall:['Cracked wall','Glowing seams. Three hits break it.',wall(3.8),'anchor'],shiftwall:['Shifting wall','Rises or sinks when the Labyrinth bell rings.',wall(4.2),'adv'],
 ringgate:['Ring gate','A great gate between rings. Opens with its key.',[['b',0,0,7.3,1.1,5.4,0,0]],'barrier'],ringkey:['Ring key','Carried by a mini-boss or kept in a vault.',[],'relic'],
 telepad:['Teleport pad','Paired pads in matching colours.',[],'adv'],jumppad:['Jump pad','Launches you over a wall into the next corridor.',[],'adv'],conveyor:['Conveyor floor','A foundry belt that pushes you along it.',[],'adv'],
 spikes:['Spike plate','Rises on a rhythm.',[],'adv'],blade:['Swinging blade','A pendulum across the corridor.',[],'adv'],crusher:['Crusher','A falling block with a red warning ring.',[],'adv'],
 lighttrap:['Light trap','Stuns the Unturning when it walks over.',[],'adv'],plate:['Pressure plate','Clicks when something stands on it.',[],'adv'],
 shrine:['Shrine','A one-use blessing.',[['c',0,0,1.15,1.8,0]],'adv'],chest:['Labyrinth chest','Common, sealed or a mimic.',[['b',0,0,1.3,.85,.8,0,0]],'adv'],
 torch:['Torch','Light it to mark where you have been.',[['c',0,0,.3,2.4,0]],'adv'],brazier:['Court brazier','Three of them open the Marble Gate.',[['c',0,0,.9,2,0]],'adv'],
 wayfinder:['Wayfinder','A statue that points to your next objective.',[['c',0,0,.6,2.4,0]],'adv'],altar:['Heart altar','The Heart of the Labyrinth.',[['c',0,0,2.3,1.9,0]],'adv'],
 fragment:['Codex fragment','A lost page of the Codex.',[],'adv'],duck:['Rubber duck','Quack.',[],'adv'],plaque:['Builder’s plaque','A note from the builder.',[['b',0,0,1.2,.4,1.6,0,0]],'adv'],
 merchant:['Pell','A travelling merchant with a lantern on a pole.',[['c',0,0,.8,2.2,0]],'adv'],lantern:['Lantern','',[],'adv'],sign:['Sign','',[],'adv'],
 pond:['Pond','Fish from the bank or the dock.',[],'adv'],dock:['Dock','',[],'adv'],plot:['Garden plot','Plant, water, wait.',[],'adv'],tree:['Grove tree','',[['c',0,0,.5,4,0]],null],flowers:['Flowers','',[],null]};
A.MK.mzgrid=d=>{const g=new THREE.Group();g.add(A.buildMazeFloor(d),A.buildMaze(d));return g};
for(const[k,v]of Object.entries(KD)){if(!A.MK[k]||H.CATI['a_'+k])continue;const[n,d,col,ent]=v;try{H.def('a_'+k,'Adventure',n,d,(M,dd)=>A.MK[k](dd||{}),Object.assign({col},ent?{ent}:{}))}catch(e){console.warn('[adv] def',k,e)}}

/* =====================================================================  CREATURES  ===================================================================== */
const rigN=g=>{const R=g.userData.rig||{};R.armL=R.armL||R.shL;R.armR=R.armR||R.shR;g.userData.rig=R;return R};
const mkUnt=s=>()=>{const g=A.MK.unturning();g.scale.setScalar(s);const R=rigN(g);try{if(R.o)H.poseApply(R,Object.assign(H.PZ(),A.UNT_ST))}catch(e){}return g};
const CREA={
 a_unturning:{n:'The Unturning',d:'The Labyrinth’s keeper. An unkillable stalker that walks the rings; a light trap stuns it. In the Sanctum its lantern heart opens.',mk:mkUnt(1.45),
  D:{hp:1400,spd:3.5,r:.8,h:3.2,agr:1e9,leash:1e9,dmg:30,arm:60,hc:0xffe6a0,heavy:1,ai:'advhunt',name:'THE UNTURNING'}},
 a_unturning_boss:{n:'The Unturning, Heart Opened',d:'Final boss of the Labyrinth. Lantern-heart open, key-maul swinging.',mk:mkUnt(1.75),
  D:{hp:1500,spd:3.2,r:1.1,h:3.8,agr:40,leash:140,dmg:28,arm:35,hc:0xffe6a0,boss:1,heavy:1,ai:'boss',name:'THE UNTURNING',sub:'Keeper of the Labyrinth · its lantern heart is open',
   moves:[['slam',3,{maxD:7}],['charge',2,{minD:5}],['b3thorns',2,{minD:4}],['b3hushfield',1,{cd:10}],['nova',1,{hp:.5,cd:12}]]}},
 a_mimic:{n:'Mimic',d:'Looks like a chest. Isn’t. A red glint and a missing hinge give it away.',mk:null,D:{hp:90,spd:4.8,r:.7,h:1.2,agr:18,leash:40,dmg:14,arm:10,hc:0xd04a6a}},
 a_gildrunner:{n:'Gilded Runner',d:'A treasure thief with a sack of gold. Catch it before it slips through a wall.',mk:()=>{const g=A.MK.gildrunner();rigN(g);return g},D:{hp:50,spd:5.8,r:.45,h:1.6,agr:12,leash:80,dmg:0,hc:0xffe080,ai:'advflee'}},
 a_mossback:{n:'Mossback',d:'A neutral grazer with a garden on its shell. Leave it be and it leaves you be.',mk:()=>{const g=A.MK.mossback();rigN(g);return g},D:{hp:160,spd:1.6,r:1,h:1.6,agr:60,leash:90,dmg:14,arm:20,hc:0x8a9a6a,ai:'advneutral'}}};
CREA.a_mimic.mk=()=>{const g=A.MK.mimic();rigN(g);return g};
for(const[k,c]of Object.entries(CREA)){EDEF[k]=Object.assign({},c.D);try{H.NE[k]={n:c.n,d:c.d,mk:c.mk,D:c.D,boss:!!c.D.boss};H.ENB[k]=M=>c.mk();if(!H.CATI[k])H.def(k,'Creatures',c.n,c.d,H.ENB[k],{})}catch(e){console.warn('[adv] creature',k,e)}}

/* =====================================================================  RUN STATE  ===================================================================== */
let AG={on:false};O.run=()=>AG;
const mod=k=>!!(AG.mods&&AG.mods.has(k));
const coop=()=>{const n=AG.party||1,row=A.COOP[Math.min(n,4)-1],ex=Math.max(0,n-4);return{hp:row[1]+ex*.3,sp:row[2]+ex*.25,el:row[3]}};
const rewardMult=()=>{let m=1;if(AG.mods)for(const k of AG.mods){const r=A.MODS.find(x=>x[0]===k);if(r)m*=r[4]}return m};
const inLab=()=>!!(AG.on&&S&&S.id===LAB&&S.adv==='lab'&&typeof playOn!=='undefined'&&playOn);
const inGrove=()=>!!(S&&S.id===GROVE&&typeof playOn!=='undefined'&&playOn);
O.inLab=inLab;O.inGrove=inGrove;

/* ---------- maze helpers (from the scene's grid object) ---------- */
let MZ=null;
function mzInit(){const d=S.grid;if(!d){MZ=null;return}const n=d.n,cell=d.cell,c=(n-1)/2;MZ={n,cell,c,ex:d.ex,ez:d.ez,band:d.band,dyn:new Map()};
 for(const ob of S.objs){if(ob.k!=='a_breakwall'&&ob.k!=='a_shiftwall'&&ob.k!=='a_ringgate')continue;const along=Math.abs(Math.sin(ob.r))>.5;let key;
  if(along)key='x'+Math.round(ob.x/cell+c+.5)+'_'+Math.round(ob.z/cell+c);else key='z'+Math.round(ob.z/cell+c+.5)+'_'+Math.round(ob.x/cell+c);MZ.dyn.set(key,ob)}}
const cellOf=(x,z)=>[Math.round(x/MZ.cell+MZ.c),Math.round(z/MZ.cell+MZ.c)];
const cellX=i=>(i-MZ.c)*MZ.cell;
const inGrid=(i,j)=>i>=0&&j>=0&&i<MZ.n&&j<MZ.n;
const bandAt=(i,j)=>inGrid(i,j)?+MZ.band[j*MZ.n+i]:4;
function edgeOpen(i,j,a,b){const n=MZ.n,o=a!==i?'x':'z',bb=o==='x'?Math.max(i,a):Math.max(j,b),k=o==='x'?j:i;if((o==='x'?MZ.ex:MZ.ez)[k*(n+1)+bb]==='1')return false;const ob=MZ.dyn.get(o+bb+'_'+k);return ob?RT.hidden.has(ob.id):true}
function flow(){const n=MZ.n;let[pi,pj]=cellOf(P.x,P.z);if(!inGrid(pi,pj)){pi=Math.round(MZ.c);pj=n-1}const D=new Int16Array(n*n).fill(-1),q=[pi,pj];D[pj*n+pi]=0;let h=0;
 while(h<q.length){const i=q[h++],j=q[h++];for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(!inGrid(a,b)||D[b*n+a]>=0||!edgeOpen(i,j,a,b))continue;D[b*n+a]=D[j*n+i]+1;q.push(a,b)}}AG.flow=D}
/* the next point on the way to the player through the corridors (null: go straight at them) */
function steer(e,noSanctum){if(!MZ||!AG.flow)return null;const n=MZ.n,[i,j]=cellOf(e.x,e.z);if(!inGrid(i,j))return null;const D=AG.flow,cur=D[j*n+i];if(cur<0)return[cellX(i),cellX(j)];if(cur===0)return null;
 let best=null,bv=cur;for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(!inGrid(a,b))continue;const v=D[b*n+a];if(v<0||v>=bv||!edgeOpen(i,j,a,b))continue;if(noSanctum&&bandAt(a,b)===0)continue;bv=v;best=[a,b]}
 if(!best)return[cellX(i),cellX(j)];const cx=cellX(i),cz=cellX(j),tx=cellX(best[0]),tz=cellX(best[1]);
 if(cur===1&&Math.hypot(P.x-e.x,P.z-e.z)<MZ.cell*1.3)return null;
 return(Math.abs(tx-cx)>0?Math.abs(e.z-cz)>1:Math.abs(e.x-cx)>1)?[cx,cz]:[tx,tz]}
/* maze walls as merged colliders: long runs of x-walls and z-walls become single boxes */
let MZC=null;
function mazeCols(){const d=S.grid;if(MZC&&MZC.d===d)return MZC.cols;const n=d.n,cell=d.cell,c=(n-1)/2,T=.9,H1=4.2,cols=[],mz=S.objs.find(o=>o.k==='a_mzgrid');
 const bx=b=>(b-.5-c)*cell,cc=i=>(i-c)*cell;
 for(let b=0;b<=n;b++){let k0=-1;for(let k=0;k<=n;k++){const on=k<n&&d.ex[k*(n+1)+b]==='1';if(on&&k0<0)k0=k;if(!on&&k0>=0){const z=(cc(k0)+cc(k-1))/2,hz=((k-k0)*cell+T)/2;cols.push({t:1,x:bx(b),z,hx:T/2,hz,c:1,s:0,y0:0,y1:H1,o:mz,qi:-1});k0=-1}}}
 for(let b=0;b<=n;b++){let k0=-1;for(let k=0;k<=n;k++){const on=k<n&&d.ez[k*(n+1)+b]==='1';if(on&&k0<0)k0=k;if(!on&&k0>=0){const x=(cc(k0)+cc(k-1))/2,hx=((k-k0)*cell+T)/2;cols.push({t:1,x,z:bx(b),hx,hz:T/2,c:1,s:0,y0:0,y1:H1,o:mz,qi:-1});k0=-1}}}
 MZC={d,cols};return cols}
{const bc=buildCols;buildCols=function(){const r=bc.apply(this,arguments);try{if(S&&S.grid&&RT.cols)for(const c of mazeCols())RT.cols.push(c)}catch(e){console.warn('[adv] cols',e)}return r}}

/* =====================================================================  THE LABYRINTH · scene  ===================================================================== */
function labQuest(){return{chapter:'ADVENTURE',title:'The Labyrinth',place:'Three rings and a sanctum',outro:'The Heart of the Labyrinth flares in your hands and every wall in the maze sinks an inch, as if the whole place had finally let out its breath.',steps:[
 {id:'thorn',type:'slay',tag:'thornwarden',text:'Defeat the Thornwarden in the Hedge Ring',hint:'It guards the Hedge Key in the furthest dead end'},
 {id:'hedge',type:'gate',tag:'hedge',text:'Open the Hedge Gate',hint:'Bring the Hedge Key to the gate'},
 {id:'vault',type:'destroy',tag:'vault',text:'Break into the Iron Ring’s cracked vault',hint:'Look for a wall with glowing seams: three hits break it'},
 {id:'ironkey',type:'collect',tag:'iron',text:'Take the Iron Key'},
 {id:'iron',type:'gate',tag:'iron',text:'Open the Iron Gate'},
 {id:'braziers',type:'light',tag:'braziers',text:'Light the three court braziers (0/3)',hint:'The Marble Gate opens on its own when all three burn'},
 {id:'sanctum',type:'reach',tag:'sanctum',text:'Enter the Sanctum'},
 {id:'unturning',type:'slay',tag:'unturning',text:'Defeat the Unturning'},
 {id:'heart',type:'claim',tag:'heart',text:'Claim the Heart of the Labyrinth'}]}}
function buildLab(seed,size,mods){const g=A.genLabyrinth(seed,size),objs=[],marks=[];
 for(const q of g.objs){if(MARK.has(q.k)){marks.push(q);continue}const d=Object.assign({},q.d);
  if(q.k==='ringgate')d.until=d.until?'braziers':d.key;if(q.k==='ringkey'){d.tag=d.key;d.text=d.name}if(q.k==='breakwall')d.hp=3;
  objs.push({id:q.id,k:'a_'+q.k,x:q.x,y:q.y||0,z:q.z,r:q.r||0,s:q.s||1,d,c:null})}
 const sz=g.spawn.z;objs.push(newObj('portalS',0,sz+6.5,{r:PI,d:{label:'RETURN TO HUB',target:'hub'}}));
 const W=Math.ceil(g.w/2)*2+8,Dp=Math.ceil(g.d/2)*2+12,n=g.maze.n,cell=g.maze.cell,c=(n-1)/2,band=objs.find(o=>o.k==='a_mzgrid').d.band;
 const sc=mkScene({id:LAB,name:'The Labyrinth',type:'dungeon',theme:'codex',mood:'night',ground:'dirt',w:W,d:Dp,tier:Math.max(1,Math.min(7,1+Math.floor((lvl()-1)/5))),gen:true,load:'all',
  spawn:{x:0,z:sz,r:PI},fog:mods.has('lightsout')?1.6:1,fx:{fireflies:1,dust:1,mist:mods.has('lightsout')?1:0,leaves:0,snow:0,ash:0},objs,quest:labQuest(),desc:'The Labyrinth · seed '+seed,
  adv:'lab',advMarks:marks,grid:objs.find(o=>o.k==='a_mzgrid').d,seed,size:n,ncmAdv:1});
 flatTerrain(sc,(x,z)=>{const i=Math.round(x/cell+c),j=Math.round(z/cell+c);const b=(i>=0&&j>=0&&i<n&&j<n)?+band[j*n+i]:4;return{h:0,p:b===3?2:b===2?1:b===1?0:b===0?3:1}});
 return sc}

/* ---------- start / leave ---------- */
O.startLab=function(o){o=o||{};const seed=(o.seed|0)>0?o.seed|0:1+Math.floor(Math.random()*99998),size=o.size||'standard',mods=new Set(o.mods||[]);
 const sc=buildLab(seed,size,mods);DB.scenes[LAB]=sc;if(!DB.order.includes(LAB))DB.order.push(LAB);delete PROG[LAB];
 AG={on:true,seed,sizeKey:size,mods,party:partyN(),gold:0,inv:{skey:0,draught:1,charge:0,torches:0},keys:new Set(),frag:0,duck:0,chests:0,deaths:0,t:0,bellT:mods.has('shifting')?30:90,bell:0,
  seen:new Uint8Array(sc.size*sc.size),mark:-1,flowT:0,spT:0,hudT:0,lastBand:undefined,finale:0,won:false,traps:[],doors:[],kills:0};
 const d=DATA().lab;d.runs=(d.runs|0)+1;save();closeP();try{ATLAS.close()}catch(e){}
 try{if(MODE!=='play')setMode('play')}catch(e){}
 if(S&&!transition)travel(LAB);else{loadScene(LAB,{})}};
O.leave=function(){closeP();if(S&&S.adv)travel('hub')};

/* ---------- begin / end hooks ---------- */
{const bp=beginPlay;beginPlay=function(){const r=bp.apply(this,arguments);try{if(S&&S.id===LAB&&S.adv==='lab')labBegin();else if(S&&S.id===GROVE)groveBegin();else hud(false)}catch(e){console.warn('[adv] begin',e)}return r}}
{const ep=endPlay;endPlay=function(){try{fishEnd(true);hud(false);mapShow(false);if(heroG&&heroG.userData.rig&&heroG.userData.rig.head&&AG.bigHead){heroG.userData.rig.head.scale.setScalar(1);AG.bigHead=0}}catch(e){}return ep.apply(this,arguments)}}
function labBegin(){if(!AG.on||AG.seed!==S.seed){/* a reload without a run (e.g. a saved tab): start a fresh run with the same seed */AG={on:true,seed:S.seed,sizeKey:'standard',mods:new Set(),party:partyN(),gold:0,inv:{skey:0,draught:1,charge:0,torches:0},keys:new Set(),frag:0,duck:0,chests:0,deaths:0,t:0,bellT:90,bell:0,seen:new Uint8Array(S.size*S.size),mark:-1,flowT:0,spT:0,hudT:0,finale:0,won:false,traps:[],doors:[],kills:0}}
 mzInit();AG.objs=[];AG.byId=new Map();for(const ob of S.objs){if(!/^a_/.test(ob.k))continue;const g=RT.inst.get(ob.id);if(!g)continue;const r={o:ob,g,k:ob.k.slice(2),u:1};AG.objs.push(r);AG.byId.set(ob.id,r)}
 for(const r of AG.objs){if(r.k==='shiftwall'){r.state=r.o.d.state|0;r.u=(r.state^AG.bell)?1:0;r.g.userData.setUp&&r.g.userData.setUp(r.u);if(!r.u)RT.hidden.add(r.o.id);else RT.hidden.delete(r.o.id)}
  if(r.k==='torch'||r.k==='brazier'){r.lit=!!r.o.d.lit;r.g.userData.lit&&r.g.userData.lit(r.lit)}if(r.k==='lighttrap'){r.ready=1;r.rc=0}if(r.k==='chest'&&PS.opened[r.o.id]){r.opened=1;try{r.g.userData.open&&r.g.userData.open(1)}catch(e){}}}
 buildCols();
 for(const a of ANCH)if(a.o.k==='a_breakwall'){a.cd=Infinity;if(!a.dead){a.hp=a.max=3}}
 /* spawners and the run's creatures */
 AG.sp=[];AG.lazy=[];for(const m of S.advMarks||[]){if(m.k==='spawner')AG.sp.push({x:m.x,z:m.z,kind:m.d.kind,count:m.d.count||1,rt:m.d.rt||25,tag:m.d.tag||'adv',elite:m.d.elite||'',name:m.d.name||'',once:!!m.d.once,alive:[],n:0,tm:0,ring:m.d.ring});
  else if(m.k==='hunter')AG.hunterAt={x:m.x,z:m.z};else if(m.k==='bossSpawn')AG.bossAt={x:m.x,z:m.z};else if(m.k==='runner'||m.k==='neutral')(AG.lazy=AG.lazy||[]).push({x:m.x,z:m.z,kind:m.k==='runner'?'a_gildrunner':'a_mossback',done:0})}
 for(const s of AG.sp){s.alive=[];s.tm=0;if(s.once&&PS.flags['slay:thornwarden'])s.n=1}
 AG.hunter=null;if(AG.hunterAt&&!PS.flags['reach:sanctum'])spawnHunter();
 if(PS.flags['reach:sanctum']&&!PS.flags['slay:unturning'])setTimeout(()=>{if(inLab())finale()},600);
 if(mod('bigheads')&&heroG&&heroG.userData.rig&&heroG.userData.rig.head){heroG.userData.rig.head.scale.setScalar(2.2);AG.bigHead=1}
 CY.pitch=Math.max(CY.pitch,.8);AG.flow=null;flow();updBraziers();hud(true);
 setTimeout(()=>{if(inLab())toast('<b>The Labyrinth</b> · seed '+AG.seed+' · '+S.size+'×'+S.size+(AG.party>1?' · party of '+AG.party:'')+(AG.mods.size?' · '+AG.mods.size+' modifier'+(AG.mods.size>1?'s':''):''),'obj')},3400)}
function spawnHunter(){const h=advSpawn('a_unturning',AG.hunterAt.x,AG.hunterAt.z,{tag:'hunter',noScale:1});if(!h)return;h.advInv=1;h.advAI=1;h.aggro=true;h.noDrop=true;AG.hunter=h}
/* every creature the run spawns goes through here: co-op health, elites and modifiers */
function advSpawn(kind,x,z,o){o=o||{};if(!EDEF[kind]||!CATI[kind])kind='mutant';const e=spawnEnemy(kind,x,z,o.tag||'adv',o.key||null);if(!e)return null;e.adv=1;
 if(!o.noScale){const cp=coop();e.hp=e.max=Math.round(e.max*cp.hp)}
 if(o.elite)elite(e,o.elite);if(o.name)e.bname=o.name;
 if(mod('turbo')){e.spd0*=1.25;e.spd=e.spd0}if(mod('bigheads')&&e.rig&&e.rig.head)e.rig.head.scale.multiplyScalar(2.2);return e}
function elite(e,af){const row=A.AFFIX.find(a=>a[0]===af);if(!row)return;e.affix=af;e.hp=e.max=Math.round(e.max*1.8);e.bname=row[1]+' '+(EDEF[e.kind]&&EDEF[e.kind].name||(CATI[e.kind]&&CATI[e.kind].name)||e.kind);
 try{const au=A.MK.eliteAura(row[2]),k=1/(e.g.scale.x||1);au.scale.setScalar(Math.max(.8,e.r*1.4)*k);if(au.userData.crown)au.userData.crown.position.y=(e.h+.35)/Math.max(.8,e.r*1.4);e.g.add(au);e.anims=H.collect(e.g)}catch(x){}
 if(af==='hasted'){e.spd0*=1.4;e.spd=e.spd0}if(af==='warded')e.advShield=e.max*.5}

/* ---------- enemies in the maze: flow-field steering, the stalker, runners and grazers ---------- */
const GH={ghost:1,x:0,y:0,z:0,hp:1,max:1,r:.4};
{const tf=thrallFor;thrallFor=function(e,dp){if(inLab()&&MZ&&!e.boss&&!e.advAI){const w=steer(e,false);if(w){GH.x=w[0];GH.z=w[1];GH.y=e.y;return GH}}return tf.apply(this,arguments)}}
{const ht=hurtThrall;hurtThrall=function(th){if(th&&th.ghost)return;return ht.apply(this,arguments)}}
AIX.advhunt=(e,dt,dxp,dzp,dp,D)=>{const hear=(mod('hunted')?20:14),sp=e.spd0*(mod('hunted')?1.3:1);let tx=null,tz=null,v=0;e.side=0;
 if(dp<hear&&!P.dead){const w=MZ?steer(e,true):null;if(w){tx=w[0];tz=w[1]}else if(!MZ||bandAt(...cellOf(P.x,P.z))!==0){tx=P.x;tz=P.z}v=sp}
 else{e.wt=(e.wt||0)-dt;if(!e.wp||e.wt<=0||Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)<=1){e.wt=4;e.wp=MZ?wanderCell(e):[e.home.x+(Math.random()-.5)*12,e.home.z+(Math.random()-.5)*12]}if(e.wp){tx=e.wp[0];tz=e.wp[1];v=sp*.6}}
 if(tx!==null&&Math.hypot(tx-e.x,tz-e.z)>.4)moveToward(e,tx,tz,v,dt);else v=0;
 if(dp<e.r+P.r+.9&&e.cd<=0&&!P.dead){e.cd=1.6;hurtPlayer(e.dmg,e.x,e.z,10);sparks.ring(e.x,e.y+.3,e.z,0xb9b4ff,22,6,.25,.5);if(e.rig.armR)e.rig.armR.rotation.x=-2}
 if(e.rig.armR&&e.rig.armR.rotation.x<-.2)e.rig.armR.rotation.x*=.9;
 e.stepT=(e.stepT||0)-dt;if(v>0&&e.stepT<=0){e.stepT=.55;const k=Math.max(0,1-dp/26);if(k>0){tone(55,.18,'sine',.05*k);if(k>.5)CY.shake=Math.max(CY.shake,.12*k)}}
 walkAnim(e,dt,v);return fin(e)};
AIX.advflee=(e,dt,dxp,dzp,dp,D)=>{e.life=(e.life||0)+dt;if(dp<11||e.st==='flee'){e.st='flee';const a=Math.atan2(-dxp,-dzp);moveToward(e,e.x+Math.sin(a)*3,e.z+Math.cos(a)*3,e.spd,dt);walkAnim(e,dt,e.spd);
  if(Math.random()<dt*4)sparks.emit(e.x,e.y+.6,e.z,0xffe080,1,1.5,.2,.4,2);if(e.life>22&&!e.dead){e.noDrop=true;e.gone=1;sparks.emit(e.x,e.y+1,e.z,0xffe080,24,6,.3,.7,-3);e.dead=true;e.deadT=.3;toast('💨 The Gilded Runner got away')}}else walkAnim(e,dt,0);return fin(e)};
AIX.advneutral=(e,dt,dxp,dzp,dp,D)=>{if(e.angry){if(dp>e.r+P.r+.7)moveToward(e,P.x,P.z,e.spd*1.3,dt);else{faceT(e,dt,8);if(e.cd<=0){e.cd=1.5;hurtPlayer(e.dmg,e.x,e.z,8)}}walkAnim(e,dt,e.spd)}
 else{e.wt=(e.wt||0)-dt;if(!e.wp||e.wt<=0){e.wt=5;e.wp=[e.x+(Math.random()-.5)*6,e.z+(Math.random()-.5)*6]}if(Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)>.6){moveToward(e,e.wp[0],e.wp[1],e.spd*.5,dt);walkAnim(e,dt,e.spd*.5)}else walkAnim(e,dt,0)}
 if(e.rig.legs)for(const l of e.rig.legs)l.rotation.x=Math.sin(e.t*6+(l.position.x>0?1:0))*.4;return fin(e)};
function wanderCell(e){const[i,j]=cellOf(e.x,e.z),n=MZ.n;const nb=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>inGrid(a,b)&&bandAt(a,b)>=1&&edgeOpen(i,j,a,b));let c=nb.filter(q=>!e.lastCell||q[0]!==e.lastCell[0]||q[1]!==e.lastCell[1]);if(!c.length)c=nb;if(!c.length)return null;const q=c[Math.floor(Math.random()*c.length)];e.lastCell=[i,j];return[cellX(q[0]),cellX(q[1])]}
/* damage rules: the stalker can't be hurt outside the Sanctum, ward shields, thorns, Pacifist, angry grazers */
{const he=hurtEnemy;hurtEnemy=function(e,dmg,dx,dz,kb,crit){try{if(e&&!e.dead&&e.adv){
  if(e.advInv){if(!e._imm||TIME-e._imm>.7){e._imm=TIME;dmgNum(e.x,e.y+e.h+.4,e.z,'UNTOUCHABLE','');sparks.emit(e.x,e.y+e.h*.6,e.z,0xffe6a0,8,4,.2,.4,-2)}return}
  if(mod('pacifist')&&!e.boss&&e.tag!=='thornwarden'){if(!e._pf||TIME-e._pf>.8){e._pf=TIME;dmgNum(e.x,e.y+e.h+.4,e.z,'PACIFIST','')}return}
  if(e.advShield>0&&dmg>0){const a=Math.min(e.advShield,dmg);e.advShield-=a;dmg-=a;sparks.emit(e.x,e.y+e.h*.6,e.z,0xffc35a,6,4,.2,.35,-2);if(e.advShield<=0)dmgNum(e.x,e.y+e.h+.6,e.z,'WARD BROKEN','crit')}
  if(e.kind==='a_mossback'&&!e.angry){e.angry=1;dmgNum(e.x,e.y+2.4,e.z,'!','crit')}
  if(e.affix==='thorned'&&dmg>0&&Math.hypot(P.x-e.x,P.z-e.z)<4.5&&!P.dead)hurtPlayer(Math.max(1,dmg*.2),e.x,e.z,1)}}catch(x){}
 return he.call(this,e,dmg,dx,dz,kb,crit)}}
{const hp=hurtPlayer;hurtPlayer=function(dmg,sx,sz,kb,unblock){if(inLab()&&!TGT){try{if(mod('glass')&&dmg>0)dmg=Math.max(dmg,P.max*.34*(100+(P.armor||0))/100);
  if(dmg>0&&sx!==undefined){let v=null,bd=3.5;for(const e of ENEM)if(!e.dead&&e.affix==='vampiric'){const d=Math.hypot(e.x-sx,e.z-sz);if(d<bd){bd=d;v=e}}if(v){v.hp=Math.min(v.max,v.hp+dmg*.5);sparks.emit(v.x,v.y+v.h*.6,v.z,0xd04a6a,8,3,.2,.4,2)}}}catch(x){}}
 return hp.apply(this,[dmg,sx,sz,kb,unblock])}}
{const ke=killEnemy;killEnemy=function(e){const was=!e||e.dead;const r=ke.apply(this,arguments);try{if(!was&&e.dead&&e.adv&&inLab())onKill(e)}catch(x){console.warn('[adv] kill',x)}return r}}
function onKill(e){AG.kills++;let g=e.boss?0:4+Math.floor(Math.random()*5);
 if(e.tag==='thornwarden'){AG.keys.add('hedge');PS.flags['slay:thornwarden']=1;g=40;toast('🗝 <b>The Hedge Key</b><br>The Thornwarden drops it as it falls.','done');tone(880,.3,'sine',.05,200);save();setTimeout(evalQuest,50)}
 if(e.kind==='a_unturning_boss'){PS.flags['slay:unturning']=1;g=150;save();setTimeout(evalQuest,50)}
 if(e.kind==='a_mimic')g=80;if(e.kind==='a_gildrunner'){g=90+Math.floor(Math.random()*40);toast('💰 You caught the Gilded Runner');ach('runner','Caught a Gilded Runner.')}
 if(e.affix){g+=25;if(e.affix==='volatile'){const x=e.x,z=e.z;telegraph(x,z,2.8,.9,()=>boomAt(x,z,2.8,22,0xff8a3a),0xff8a3a)}
  if(e.affix==='splitting'&&!e.split)for(let i=0;i<2;i++){const c=advSpawn(e.kind,e.x+(i?1:-1),e.z,{tag:'adv'});if(c){c.split=1;c.hp=c.max=Math.round(c.max*.45);c.g.scale.multiplyScalar(.7);c.sc=c.g.scale.x;c.aggro=true}}}
 if(g)gainGold(g,e.x,e.y+e.h,e.z)}
function gainGold(n,x,y,z){n=Math.round(n*(mod('golden')?2:1));AG.gold+=n;if(x!==undefined)dmgNum(x,y+.6,z,'+'+n+' gold','star');hudT()}

/* ---------- ring gates, breakable walls ---------- */
{const og=openGate;openGate=function(gt,instant){const was=gt&&gt.open;const r=og.apply(this,arguments);try{if(gt&&gt.o.k==='a_ringgate'&&!was){gt.t=1;gt.g.visible=true;gt.g.position.y=RT.terr.H(gt.o.x,gt.o.z)+gt.o.y;if(instant)gt.g.userData.open&&gt.g.userData.open(1);else AG.doors.push({g:gt.g,u:0});
   if(inLab()&&!instant){toast('🚪 <b>'+E(gt.o.d.name||'The gate')+'</b> opens','done');PS.cp={id:gt.o.id,x:gt.o.x,z:gt.o.z,y:0};save()}}}catch(x){}return r}}
{const ha=hurtAnchor;hurtAnchor=function(a,dmg){if(a&&a.o&&a.o.k==='a_breakwall'&&!a.dead){if(a._t&&TIME-a._t<.28)return;a._t=TIME;const hit=dmg>=1e8?a.hp:1;if(a.hp-hit>0){a.hp-=hit;a.flash=.15;try{a.g.userData.setHp&&a.g.userData.setHp(a.hp/a.max)}catch(x){}
   sparks.emit(a.o.x,1.6,a.o.z,0x4dffc3,14,5,.25,.5,-5);dmgNum(a.o.x,3.6,a.o.z,a.hp+' left','');tone(220,.12,'square',.05,-60);CY.shake=Math.max(CY.shake,.25);return}
  const r=ha.call(this,a,1e9);try{if(a.o.d.tag==='secret'){toast('🌿 A hidden garden behind the hedge…');ach('secret','Found the hidden garden in the Labyrinth.')}else toast('💥 The vault wall gives way','done')}catch(x){}return r}
 return ha.apply(this,arguments)}}

/* ---------- the bell ---------- */
function ringBell(){AG.bell^=1;tone(196,1.4,'sine',.07,-20);setTimeout(()=>tone(147,1.6,'sine',.05,-10),220);toast('🔔 <b>The bell rings.</b> The walls are moving.');CY.shake=Math.max(CY.shake,.3);
 for(const r of AG.objs)if(r.k==='shiftwall')sparks.emit(r.o.x,.4,r.o.z,0xe7924e,8,4,.2,.5,-3)}

/* ---------- the finale: the stalker follows you in and its heart opens ---------- */
function finale(){if(AG.finale)return;AG.finale=1;const h=AG.hunter,at=AG.bossAt||{x:0,z:-3};if(h&&!h.dead){h.noDrop=true;sparks.emit(h.x,h.y+2,h.z,0xffe6a0,40,8,.3,.8,-3);h.dead=true;h.deadT=.4}AG.hunter=null;
 const b=advSpawn('a_unturning_boss',at.x,at.z,{tag:'unturning',noScale:1});if(b){b.hp=b.max=Math.round(b.max*coop().hp*(1+.25*((S.tier||1)-1)));b.aggro=true}
 titleCard('THE UNTURNING','Its lantern heart opens','Now it can be hurt');tone(60,1.2,'sawtooth',.08,30);CY.shake=Math.max(CY.shake,.8)}

/* ---------- each frame ---------- */
function updBraziers(){const n=AG.objs?AG.objs.filter(r=>r.k==='brazier'&&r.lit).length:0;const s=S.quest&&S.quest.steps.find(s=>s.id==='braziers');if(s)s.text='Light the three court braziers ('+Math.min(3,n)+'/3)';if(n>=3&&!PS.flags['light:braziers']){PS.flags['light:braziers']=1;save();setTimeout(evalQuest,50)}try{renderTracker()}catch(e){}return n}
function revealAround(x,z,r){if(!MZ)return;const[i,j]=cellOf(x,z),n=MZ.n;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const q=[i+a,j+b];if(inGrid(...q)&&Math.hypot(a,b)<=r+.5)AG.seen[q[1]*n+q[0]]=1}}
function labTick(dt){AG.t+=dt;const n=MZ.n,[i,j]=cellOf(P.x,P.z);
 if(inGrid(i,j)){const rv=mod('lightsout')?0:1;for(let a=-rv-1;a<=rv+1;a++)for(let b=-rv-1;b<=rv+1;b++){const q=[i+a,j+b];if(inGrid(...q)&&Math.abs(a)+Math.abs(b)<=rv+1)AG.seen[q[1]*n+q[0]]=1}
  const bd=bandAt(i,j);if(bd<4&&AG.lastBand!==bd){if(AG.lastBand!==undefined&&bd<AG.lastBand){PS.cp={id:'ring'+bd,x:P.x,z:P.z,y:P.y};toast('<b>'+A.RING[['sanctum','marble','iron','hedge'][bd]].name+'</b><span class="sub">Checkpoint</span>','obj');save()}AG.lastBand=bd}
  if(bd===0&&!PS.flags['reach:sanctum']&&PS.flags['light:braziers']){PS.flags['reach:sanctum']=1;save();setTimeout(evalQuest,30);finale()}}
 AG.flowT-=dt;if(AG.flowT<=0){AG.flowT=.35;flow()}
 AG.bellT-=dt;if(AG.bellT<=0){ringBell();AG.bellT=mod('shifting')?30:90}
 const t=TIME;let reb=false;
 for(const r of AG.objs){const o=r.o,g=r.g;
  switch(r.k){
   case'shiftwall':{const tgt=(r.state^AG.bell)?1:0;if(Math.abs(r.u-tgt)>.001){r.u+=Math.sign(tgt-r.u)*Math.min(Math.abs(tgt-r.u),dt*.9);g.userData.setUp&&g.userData.setUp(r.u);const solid=r.u>.5;if(solid===RT.hidden.has(o.id)){if(solid)RT.hidden.delete(o.id);else RT.hidden.add(o.id);reb=true}}break}
   case'telepad':{const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<1.1&&P.grounded&&!P.dead){r.ch=(r.ch||0)+dt;if(r.ch>.7&&!(AG.tpcd>t)){const to=AG.objs.find(q=>q!==r&&q.k==='telepad'&&q.o.d.pair===o.d.pair);if(to){sparks.ring(P.x,P.y+.3,P.z,o.d.col,24,6,.25,.5);warp(to.o.x,to.o.z+.6);AG.tpcd=t+2;r.ch=0;sparks.ring(P.x,P.y+.3,P.z,o.d.col,24,6,.25,.5);tone(700,.3,'sine',.05,-400);ach('tp','Took a teleport pad.')}}}else r.ch=0;break}
   case'jumppad':{const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<1.1&&P.grounded&&!P.leap&&!P.dash&&!P.dead){const tx=o.d.tx,tz=o.d.tz,h=mod('feather')?9:6.5,vy=Math.sqrt(2*GRAV*h),T=2*vy/GRAV,dx=tx-P.x,dz=tz-P.z;
     P.vy=vy;P.grounded=false;P.leap={t:0,T,vx:dx/T,vz:dz/T,land:()=>{sparks.ring(P.x,P.y+.2,P.z,0x4de0ff,22,6,.25,.5)}};tone(300,.4,'triangle',.05,600);sparks.ring(o.x,.3,o.z,0x4de0ff,22,6,.25,.5)}break}
   case'spikes':{const per=o.d.period||3,ph=((t+(o.d.phase||0))%per)/per,up=ph>.72?1:ph>.6?(ph-.6)/.12*.25:0;g.userData.setUp&&g.userData.setUp(up);
     if(up>=1){if(Math.hypot(P.x-o.x,P.z-o.z)<1.35&&P.y<.6&&!(r.hitT>t)){r.hitT=t+.6;hurtPlayer(15,o.x,o.z,4)}for(const e of ENEM)if(!e.dead&&!e.fly&&!e.advInv&&!e.boss&&Math.hypot(e.x-o.x,e.z-o.z)<1.3){e.hp-=30*dt;e.flash=.1;if(e.hp<=0)killEnemy(e)}}break}
   case'blade':{const pv=g.userData.pivot;if(!pv)break;const a=pv.rotation.z,wx=o.x+Math.cos(o.r)*Math.sin(a)*2.7,wz=o.z-Math.sin(o.r)*Math.sin(a)*2.7,ly=4-Math.cos(a)*2.7;if(Math.hypot(P.x-wx,P.z-wz)<1.1&&P.y<ly&&!(r.hitT>t)){r.hitT=t+.7;hurtPlayer(18,wx,wz,9)}break}
   case'crusher':{const per=o.d.period||3.5,ph=((t+(o.d.phase||0))%per)/per;let y=3.6;if(ph>.55&&ph<.62)y=3.6-((ph-.55)/.07)*3;else if(ph>=.62&&ph<.72)y=.6;else if(ph>=.72)y=.6+((ph-.72)/.28)*3;g.userData.setY&&g.userData.setY(y);
     if(ph>.4&&ph<.55&&Math.random()<dt*10)sparks.ring(o.x,.2,o.z,0xff5a5a,10,3,.2,.3);if(y<1&&Math.hypot(P.x-o.x,P.z-o.z)<1.5&&P.y<1.5&&!(r.hitT>t)){r.hitT=t+.8;hurtPlayer(40,o.x,o.z,10)}break}
   case'lighttrap':{if(!r.ready){r.rc-=dt;if(r.rc<=0){r.ready=1;g.visible=true}}const h=AG.hunter;if(r.ready&&h&&!h.dead&&Math.hypot(h.x-o.x,h.z-o.z)<1.7){stunHunter(o.x,o.z);r.ready=0;r.rc=20;g.visible=false}break}
   case'plate':{const on=Math.hypot(P.x-o.x,P.z-o.z)<1||ENEM.some(e=>!e.dead&&Math.hypot(e.x-o.x,e.z-o.z)<1);g.userData.press&&g.userData.press(on?1:0);if(on&&!r.on)tone(400,.1,'square',.03);r.on=on;break}
   case'fragment':if(!r.taken&&Math.hypot(P.x-o.x,P.z-o.z)<1.5){r.taken=1;g.visible=false;AG.frag++;tone(990,.4,'sine',.05,-200);sparks.emit(o.x,1.4,o.z,0xffe6a0,24,6,.3,.7,-3);
     let pg=null;try{if(typeof NCM_LORE!=='undefined')pg=NCM_LORE.grantSet('labyrinth')}catch(x){}toast('📜 <b>Codex fragment</b> '+AG.frag+'/3'+(pg?'<span class="sub">Lore page: '+E(pg.title)+'</span>':''),'done');if(AG.frag>=3)ach('frags','Found every Codex fragment in one Labyrinth.')}break;
   case'duck':if(!r.taken&&Math.hypot(P.x-o.x,P.z-o.z)<1.5){r.taken=1;g.visible=false;AG.duck=1;toast('🦆 <b>Quack.</b> You found the rubber duck.');tone(700,.12,'square',.05,-300);setTimeout(()=>tone(650,.12,'square',.05,-300),140);ach('duck','Found a rubber duck in the Labyrinth.')}break;
   case'torch':if(!r.lit&&AG.inv.torches>0&&Math.hypot(P.x-o.x,P.z-o.z)<10){r.lit=1;AG.inv.torches--;g.userData.lit&&g.userData.lit(true);revealAround(o.x,o.z,2);tone(520,.15,'triangle',.03,200);hudT()}break;
  }}
 if(reb)buildCols();
 for(let k=AG.doors.length-1;k>=0;k--){const d=AG.doors[k];d.u=Math.min(1,d.u+dt*.8);d.g.userData.open&&d.g.userData.open(d.u);if(d.u>=1)AG.doors.splice(k,1)}
 for(let k=AG.traps.length-1;k>=0;k--){const tr=AG.traps[k];tr.t+=dt;const h=AG.hunter;if(h&&!h.dead&&Math.hypot(h.x-tr.x,h.z-tr.z)<1.8){stunHunter(tr.x,tr.z);tr.t=99}if(tr.t>10){tr.g.parent&&tr.g.parent.remove(tr.g);AG.traps.splice(k,1)}}
 /* spawners: keep their foes alive near you (more in co-op), a few at a time */
 AG.spT-=dt;if(AG.spT<=0){AG.spT=.3;const cp=coop(),alive=ENEM.filter(e=>!e.dead&&e.adv&&!e.boss&&!e.advAI).length;
  for(const s of AG.sp){const d=Math.hypot(P.x-s.x,P.z-s.z);s.alive=s.alive.filter(e=>!e.dead&&ENEM.includes(e));if(s.once){if(s.n>=1||d>30)continue}else if(d>34)continue;s.tm-=.3;
   const want=s.once?1:Math.max(1,Math.round(s.count*cp.sp));if(s.alive.length<want&&s.tm<=0&&(d>7||s.once)&&alive<16){const el=s.elite||(Math.random()<((.04+cp.el)*(mod('uprising')?3:1))?A.AFFIX[Math.floor(Math.random()*A.AFFIX.length)][0]:'');
    const e=advSpawn(s.kind,s.x+(Math.random()-.5)*2,s.z+(Math.random()-.5)*2,{tag:s.tag,elite:el,name:s.name,key:s.once?'thorn':null});if(e){s.alive.push(e);s.n++;if(s.once){e.hp=e.max=Math.round(e.max*2.2);e.agr=9;e.home={x:s.x,z:s.z}}}s.tm=s.rt}}
  for(const l of AG.lazy){if(l.done||Math.hypot(P.x-l.x,P.z-l.z)>32)continue;l.done=1;const e=advSpawn(l.kind,l.x,l.z,{tag:'adv',noScale:1});if(e&&l.kind==='a_mossback')e.advAI=1;if(e&&l.kind==='a_gildrunner')e.advAI=1}}
 AG.hudT-=dt;if(AG.hudT<=0){AG.hudT=.25;hudT();if(MAPON)drawMap()}}
function stunHunter(x,z){const h=AG.hunter;if(!h||h.dead)return;h.stun=4;sparks.emit(x,1.5,z,0xffe6a0,30,7,.3,.7,-3);sparks.ring(x,.3,z,0xffe6a0,30,8,.3,.6);dmgNum(h.x,h.y+h.h+.6,h.z,'STUNNED','crit');tone(900,.5,'sine',.06,-600);ach('stun','Stunned the Unturning with a light trap.')}
function warp(x,z){P.x=x;P.z=z;P.y=RT.terr.H(x,z)+.12;P.vx=P.vz=P.kx=P.kz=0;P.vy=0;P.safe={x,y:P.y,z};if(heroG)heroG.position.set(P.x,P.y,P.z)}
/* conveyors, Turbo and Featherfall act before the player moves */
{const uk=updKit2;updKit2=function(dt){const r=uk.apply(this,arguments);try{if(inLab()){let cx=0,cz=0;for(const q of AG.objs){if(q.k!=='conveyor')continue;const o=q.o,L2=(o.d.len||6)/2,lx=Math.cos(o.r)*(P.x-o.x)-Math.sin(o.r)*(P.z-o.z),lz=Math.sin(o.r)*(P.x-o.x)+Math.cos(o.r)*(P.z-o.z);
   if(Math.abs(lx)<1.1&&Math.abs(lz)<L2&&P.y<.4){const s=(o.d.spd||4.5)*(o.d.dir||1);cx+=Math.sin(o.r)*s;cz+=Math.cos(o.r)*s}}if((cx||cz)&&!P.dash){P.kx=cx;P.kz=cz}
  if(mod('turbo'))P.hasteT=Math.max(P.hasteT||0,.25);if(mod('feather')&&!P.grounded&&P.vy<0)P.vy+=GRAV*.45*dt}}catch(e){}return r}}
{const up=updatePlay;updatePlay=function(dt){const r=up.apply(this,arguments);try{if(inLab()&&MZ&&!window.__pause)labTick(dt);else if(inGrove()&&!window.__pause)groveTick(dt)}catch(e){console.warn('[adv] tick',e)}return r}}
{const mi=moveInput;moveInput=function(cb){if(FISH&&FISH.st)return cb(0,0,0);return mi.apply(this,arguments)}}
{const ua=useAbility;useAbility=function(){if(FISH&&FISH.st)return;return ua.apply(this,arguments)}}{const sa=startAttack;startAttack=function(){if(FISH&&FISH.st)return;return sa.apply(this,arguments)}}
{const dd=die;die=function(){const was=P.dead;const r=dd.apply(this,arguments);try{if(!was&&inLab()){AG.deaths++;hudT()}}catch(x){}return r}}
/* the objective marker only shows once a wayfinder, the Shrine of Sight or a map scroll has revealed it */
function nextTarget(){const s=S.quest&&S.quest.steps[PS.i];if(!s)return null;const f=k=>S.objs.find(k);
 switch(s.id){case'thorn':{const sp=AG.sp.find(q=>q.once);return sp?{x:sp.x,z:sp.z}:null}case'hedge':return f(o=>o.k==='a_ringgate'&&o.d.key==='hedge');case'vault':return f(o=>o.k==='a_breakwall'&&o.d.tag==='vault');
  case'ironkey':return f(o=>o.k==='a_ringkey');case'iron':return f(o=>o.k==='a_ringgate'&&o.d.key==='iron');case'braziers':{const b=AG.objs.find(r=>r.k==='brazier'&&!r.lit);return b?b.o:null}
  case'sanctum':return f(o=>o.k==='a_ringgate'&&o.d.until==='braziers');case'unturning':{const b=ENEM.find(e=>e.boss&&!e.dead);return b||AG.bossAt}default:return f(o=>o.k==='a_altar')}}
{const ot=objectiveTargets;objectiveTargets=function(){if(inLab()){if(AG.mark!==PS.i)return[];const t=nextTarget();return t?[{x:t.x,y:RT.terr.H(t.x,t.z),z:t.z}]:[]}return ot.apply(this,arguments)}}
function markNext(src){AG.mark=PS.i;const t=nextTarget();if(t){revealAround(t.x,t.z,1);toast(src+'<span class="sub">Your next objective is marked</span>','obj')}else toast(src+'<span class="sub">…but it is silent</span>');return t}

/* ---------- interaction ---------- */
const SHRB={haste:['Haste for 30 seconds',()=>{P.hasteT=Math.max(P.hasteT||0,30)}],might:['+50% damage for 30 seconds',()=>{buffDm(30)}],ward:['Warded: damage taken −70% for 20 seconds',()=>{P.wardT=Math.max(P.wardT||0,20);P.wardCol=0xffc35a}],
 renewal:['Restores 40% health over 8 seconds',()=>{P.hotT=8;P.hotV=P.max*.05}],sight:['Reveals the maze around you and marks your next objective',()=>{revealAround(P.x,P.z,4);markNext('👁 <b>Shrine of Sight</b>')}]};
{const si=storyInteract;storyInteract=function(cand){si.apply(this,arguments);try{if(inLab())labCand(cand);else if(inGrove())groveCand(cand)}catch(e){console.warn('[adv] cand',e)}}}
function labCand(cand){const step=S.quest.steps[PS.i];
 for(const r of AG.objs){const o=r.o;switch(r.k){
  case'ringgate':if(RT.hidden.has(o.id))break;if(o.d.until==='braziers'){const n=AG.objs.filter(q=>q.k==='brazier'&&q.lit).length;cand('adv',o,5,'<b>The Marble Gate</b> <i>light the three court braziers ('+n+'/3)</i>',()=>{})}
   else if(AG.keys.has(o.d.key)||PS.flags['collect:'+o.d.key])cand('adv',o,5,'Open <b>'+E(o.d.name)+'</b>',()=>{PS.flags['gate:'+o.d.key]=1;tone(200,1,'sine',.06,-60);save();evalQuest();if(!(step&&step.tag===o.d.key)){const gt=OB.gates.find(g=>g.o===o);if(gt)openGate(gt)}})
   else cand('adv',o,5,'<b>'+E(o.d.name)+'</b> <i>locked · needs the '+(o.d.key==='hedge'?'Hedge':'Iron')+' Key</i>',()=>{tone(150,.15,'square',.04)});break;
  case'chest':if(!r.opened)cand('adv',o,2.6,o.d.type==='sealed'?(AG.inv.skey?'Unlock the <b>sealed chest</b> <i>uses a small key</i>':'<b>Sealed chest</b> <i>needs a small key (Pell sells them)</i>'):'Open <b>chest</b>',()=>openChest(r));break;
  case'torch':if(!r.lit)cand('adv',o,2.4,'Light the <b>torch</b>',()=>{r.lit=1;r.g.userData.lit&&r.g.userData.lit(true);tone(520,.2,'triangle',.04,200);revealAround(o.x,o.z,2)});break;
  case'brazier':if(!r.lit)cand('adv',o,2.8,'Light the <b>court brazier</b>',()=>{r.lit=1;r.g.userData.lit&&r.g.userData.lit(true);tone(440,.4,'triangle',.05,220);sparks.emit(o.x,2.2,o.z,0xffc35a,22,6,.3,.7,-3);const n=updBraziers();toast('🔥 Court brazier '+Math.min(3,n)+'/3')});break;
  case'wayfinder':cand('adv',o,2.6,'Ask the <b>wayfinder</b>',()=>{const t=markNext('🗿 <b>The wayfinder points the way</b>');if(t&&r.g.userData.arm)r.g.userData.arm.rotation.y=Math.atan2(t.x-o.x,t.z-o.z)-o.r});break;
  case'shrine':if(!r.spent){const s=A.SHR[o.d.type]||A.SHR.haste,b=SHRB[o.d.type]||SHRB.haste;cand('adv',o,2.6,s.icon+' <b>'+E(s.name)+'</b> <i>'+b[0]+'</i>',()=>{r.spent=1;r.g.userData.spent&&r.g.userData.spent(true);b[1]();sparks.ring(P.x,P.y+.3,P.z,s.col,26,6,.3,.6);tone(780,.5,'sine',.05,-200);toast(s.icon+' <b>'+E(s.name)+'</b><br>'+b[0],'done');updateHud()})}break;
  case'merchant':cand('adv',o,3.2,'🛒 Trade with <b>Pell</b>',()=>shop());break;
  case'plaque':cand('adv',o,2.4,'Read the <b>plaque</b>',()=>{modal('THE BUILDER’S PLAQUE','<p class="adv-read">'+E(o.d.text)+'</p>');ach('plaque','Read the Builder’s plaque.')});break;
  case'altar':cand('adv',o,3.4,step&&step.id==='heart'?'Claim <b>the Heart of the Labyrinth</b>':'<b>The Heart of the Labyrinth</b> <i>sealed while the Unturning stands</i>',()=>{if(step&&step.id==='heart'){PS.flags['claim:heart']=1;save();evalQuest()}});break}}
 for(const e of ENEM)if(!e.dead&&e.kind==='a_mossback'&&!e.angry)cand('adv',e,2.8,'♥ Pet the <b>Mossback</b>',()=>{sparks.emit(e.x,2,e.z,0xff8ab0,10,3,.2,.5,2);dmgNum(e.x,e.y+2.4,e.z,'♥','heal');ach('pet','Petted a Mossback.')})}
function openChest(r){const o=r.o;if(o.d.type==='sealed'){if(!AG.inv.skey){tone(150,.15,'square',.04);return}AG.inv.skey--}r.opened=1;PS.opened[o.id]=1;PS.chests++;AG.chests++;
 if(o.d.type==='mimic'){r.g.visible=false;const e=advSpawn('a_mimic',o.x,o.z,{tag:'adv'});if(e){e.aggro=true;e.f=Math.atan2(P.x-o.x,P.z-o.z)}toast('🎁 <b>It’s a mimic!</b>','bad');tone(90,.5,'sawtooth',.06,40);ach('mimic','Opened a mimic.');save();return}
 try{r.g.userData.open&&r.g.userData.open(1)}catch(x){}gainGold(o.d.reward||40,o.x,1,o.z);sparks.emit(o.x,1,o.z,0xffc35a,16,5,.25,.6,-3);tone(660,.3,'triangle',.05,300);
 let extra='';if(Math.random()<.25){AG.inv.skey++;extra=' · and a <b>small key</b>'}else if(Math.random()<.3){AG.inv.draught=Math.min(3,AG.inv.draught+1);extra=' · and a <b>healing draught</b>'}
 try{if(typeof NCM_LORE!=='undefined'&&Math.random()<.18){const pg=NCM_LORE.grantSet('labyrinth');if(pg)extra+='<span class="sub">Lore page: '+E(pg.title)+'</span>'}}catch(x){}
 toast('🎁 Chest opened'+extra,'done');save()}
function drink(){if(!inLab())return;if(AG.inv.draught<=0){toast('No healing draughts left. Pell sells them.','bad');return}if(P.hp>=P.max)return;AG.inv.draught--;P.hp=Math.min(P.max,P.hp+P.max*.5);sparks.emit(P.x,P.y+1.2,P.z,0x4dffc3,16,4,.25,.6,2);dmgNum(P.x,P.y+2.3,P.z,'+'+Math.round(P.max*.5),'heal');updateHud();hudT()}
function dropCharge(){if(!inLab()||AG.inv.charge<=0){toast('No light charges. Pell sells them.','bad');return}AG.inv.charge--;const g=A.MK.lighttrap();g.position.set(P.x,RT.terr.H(P.x,P.z),P.z);RT.root.add(g);AG.traps.push({g,x:P.x,z:P.z,t:0});RT.anims.push(...H.collect(g));tone(800,.3,'sine',.05,-200);hudT()}
O.drink=drink;O.dropCharge=dropCharge;

/* =====================================================================  UI  ===================================================================== */
(function css(){const s=document.createElement('style');s.textContent=`
#advhud{position:fixed;z-index:24;top:182px;left:12px;display:none;flex-direction:column;align-items:stretch;gap:4px;width:200px;padding:8px 9px;border-radius:14px;border:1px solid rgba(255,201,74,.4);background:linear-gradient(180deg,rgba(20,26,62,.88),rgba(8,11,28,.9));font:600 12.5px var(--f);color:var(--tx);box-shadow:0 6px 24px rgba(0,0,0,.45)}
#advhud.on{display:flex}#advhud .t{font:700 12px var(--fs);letter-spacing:.16em;color:var(--go);text-align:center;margin-bottom:2px}#advhud .c{padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.06);white-space:nowrap}#advhud .r{display:grid;grid-template-columns:1fr 1fr;gap:4px}#advhud .c b{color:#fff}
#advhud button{border:1px solid var(--ln);background:rgba(255,255,255,.06);color:var(--tx);border-radius:9px;padding:4px 9px;font:700 12px var(--f);cursor:pointer}#advhud button:hover{border-color:var(--go);color:#fff}
#advhud .warn{color:#ffb0bf}html.mob #advhud{top:auto;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));width:auto;max-width:96vw;flex-direction:row;flex-wrap:wrap;justify-content:center;font-size:11px;padding:4px 6px;gap:4px}html.mob #advhud .r{display:contents}html.mob #advhud .hide-m{display:none}
#advmap{position:fixed;z-index:55;inset:0;display:none;align-items:center;justify-content:center;background:rgba(4,6,16,.6)}#advmap.on{display:flex}#advmap .box{border-radius:16px;border:1px solid rgba(255,201,74,.45);background:linear-gradient(180deg,rgba(20,26,62,.97),rgba(8,11,28,.98));padding:12px 14px;text-align:center;font-family:var(--f);color:var(--tx)}
#advmap canvas{width:min(520px,86vw,72vh);height:min(520px,86vw,72vh);border-radius:10px;background:#070a18;display:block}#advmap h4{margin:0 0 8px;font:700 13px var(--fs);letter-spacing:.2em;color:var(--go)}#advmap small{color:var(--mu)}
#advp .adv-read{font-size:15.5px;line-height:1.65;margin:4px 0 8px}#advp .adv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
#advp .adv-it{display:flex;gap:10px;align-items:center;text-align:left;padding:9px 11px;border-radius:11px;border:1px solid var(--ln);background:rgba(255,255,255,.04);color:var(--tx);font:600 13px var(--f);cursor:pointer}#advp .adv-it:hover{border-color:var(--go)}#advp .adv-it.on{border-color:var(--go);background:rgba(255,201,74,.12)}#advp .adv-it i{font-style:normal;font-size:20px}#advp .adv-it small{display:block;color:var(--mu);font-weight:500;font-size:11.5px;margin-top:2px}#advp .adv-it b.p{margin-left:auto;color:var(--go)}
#advp .adv-sec{font:700 11.5px var(--fs);letter-spacing:.2em;color:var(--go);margin:14px 0 8px}#advp .adv-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#advp .medal{padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.06);font-weight:700}#advp .medal.b{background:#7a5530}#advp .medal.s{background:#6a7398}#advp .medal.g{background:#ffc35a;color:#1a1206}
#advp input.seed{width:120px;padding:7px 10px;border-radius:9px;border:1px solid var(--ln);background:rgba(0,0,0,.35);color:#fff;font:600 13px var(--f)}
#complete .medals{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0}#complete .medals span{padding:5px 12px;border-radius:10px;background:rgba(255,255,255,.07);font-weight:700;opacity:.45}#complete .medals span.on{opacity:1}#complete .medals .b.on{background:#7a5530}#complete .medals .s.on{background:#6a7398}#complete .medals .g.on{background:#ffc35a;color:#1a1206}
#advfish{position:fixed;inset:0;z-index:30;pointer-events:none;display:none}#advfish.on{display:block}#advfish .cast{position:absolute;left:50%;bottom:170px;transform:translateX(-50%);width:260px;height:16px;border-radius:8px;background:rgba(5,8,20,.85);border:1px solid #4de0ff;overflow:hidden;display:none}#advfish .cast.on{display:block}#advfish .cast i{position:absolute;inset:0;background:linear-gradient(90deg,#4dffc3,#ffc35a,#ff5a5a);transform-origin:left;transform:scaleX(0)}
#advfish .reel{position:absolute;right:15%;top:50%;transform:translateY(-50%);width:48px;height:300px;border-radius:12px;background:rgba(5,8,20,.88);border:2px solid #4de0ff;display:none}#advfish .reel.on{display:block}#advfish .reel .zone{position:absolute;left:4px;right:4px;height:70px;border-radius:8px;background:rgba(77,255,195,.35);border:1px solid #4dffc3}#advfish .reel .fish{position:absolute;left:50%;width:26px;height:26px;margin-left:-13px;font-size:22px;line-height:26px;text-align:center}#advfish .reel .prog{position:absolute;right:-14px;bottom:0;width:8px;border-radius:4px;background:#4dffc3}
#advfish .tip{position:absolute;left:50%;bottom:200px;transform:translateX(-50%);padding:7px 14px;border-radius:10px;background:rgba(8,11,28,.88);border:1px solid var(--ln);font:600 13px var(--f);color:var(--tx);white-space:nowrap}
#advfish .hold{position:absolute;right:22px;bottom:150px;width:84px;height:84px;border-radius:50%;border:2px solid #4de0ff;background:rgba(77,224,255,.18);color:#fff;font:800 13px var(--f);pointer-events:auto;display:none;touch-action:none}html.mob #advfish .hold{display:block}
`;document.head.appendChild(s)})();
const hudEl=document.createElement('div');hudEl.id='advhud';document.body.appendChild(hudEl);
hudEl.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h;if(k==='map')mapShow(!MAPON);else if(k==='drink')drink();else if(k==='charge')dropCharge();else if(k==='leave')O.leave();else if(k==='bell'&&inLab())AG.bellT=0;else if(k==='stall')groveStall();else if(k==='journal')journal()});
function hud(on){hudEl.classList.toggle('on',!!on);if(on)hudT()}
function hudT(){if(!hudEl.classList.contains('on'))return;if(inGrove()){const a=DATA(),caught=Object.values(a.fish).reduce((x,y)=>x+(y|0),0);hudEl.innerHTML=`<span class="t">🌿 THE GROVE</span><span class="c">🐟 <b>${Object.keys(a.fish).length}</b>/${A.FISH.length} species · ${caught} caught</span><span class="c">🌱 ${growing()} of 6 plots growing</span><div class="r"><button data-h="journal">📖 Journal</button><button data-h="stall">🧺 Stall</button></div><button data-h="leave">⟵ Return to Hub</button>`;return}
 if(!AG.on)return;const keys=[...AG.keys,...(PS&&PS.flags['collect:iron']?['iron']:[])];
 hudEl.innerHTML=`<span class="t">🧭 THE LABYRINTH</span><div class="r"><span class="c" title="Time">⏱ <b>${mmss(AG.t)}</b></span><span class="c" title="Gold">💰 <b>${AG.gold}</b></span><span class="c" title="Codex fragments">📜 <b>${AG.frag}</b>/3</span><span class="c" title="The bell rings in">🔔 ${mmss(AG.bellT)}</span><span class="c hide-m" title="Small keys">🔑 ${AG.inv.skey}</span><span class="c hide-m" title="Torch bundle">🕯 ${AG.inv.torches}</span></div><span class="c" title="Ring keys">🗝 ${keys.length?keys.map(k=>k==='hedge'?'Hedge Key':'Iron Key').join(' · '):'no ring keys'}</span>${AG.deaths?`<span class="c warn">✖ ${AG.deaths} fall${AG.deaths>1?'s':''}</span>`:''}<div class="r"><button data-h="drink" title="Healing draught (Q)">🧪 ${AG.inv.draught} · Q</button><button data-h="charge" title="Light charge: a light trap at your feet">☀ ${AG.inv.charge}</button><button data-h="map" title="Labyrinth map (U)">🗺 Map · U</button><button data-h="leave">⟵ Leave</button></div>`}
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName)||e.repeat)return;if(typeof MODE!=='undefined'&&MODE!=='play')return;
 if(e.code==='KeyU'&&inLab()){mapShow(!MAPON);e.preventDefault()}else if(e.code==='KeyQ'&&inLab()){drink();e.preventDefault()}else if(e.code==='Escape'&&MAPON){mapShow(false)}});
/* the map */
let MAPON=false;const mapEl=document.createElement('div');mapEl.id='advmap';mapEl.innerHTML='<div class="box"><h4>THE LABYRINTH</h4><canvas width="520" height="520"></canvas><small>Cells you have seen · ◆ marked objective · U or tap to close</small></div>';document.body.appendChild(mapEl);mapEl.onclick=()=>mapShow(false);
function mapShow(on){MAPON=!!on&&inLab();mapEl.classList.toggle('on',MAPON);if(MAPON)drawMap()}
function drawMap(){const cv=mapEl.querySelector('canvas'),x=cv.getContext('2d'),n=MZ.n,W=cv.width,k=W/(n+2),o=k;x.fillStyle='#070a18';x.fillRect(0,0,W,W);const RC=['#5a4a2a','#d8d0c0','#8a5a3a','#2f5a33'];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!AG.seen[j*n+i])continue;x.fillStyle=RC[bandAt(i,j)]+'';x.globalAlpha=.42;x.fillRect(o+i*k,o+j*k,k,k);x.globalAlpha=1}
 x.strokeStyle='#e8e2d4';x.lineWidth=Math.max(1.5,k*.14);x.beginPath();const sn=(i,j)=>inGrid(i,j)&&AG.seen[j*n+i];
 for(let j=0;j<n;j++)for(let b=0;b<=n;b++)if(MZ.ex[j*(n+1)+b]==='1'&&(sn(b-1,j)||sn(b,j))){x.moveTo(o+b*k,o+j*k);x.lineTo(o+b*k,o+(j+1)*k)}
 for(let i=0;i<n;i++)for(let b=0;b<=n;b++)if(MZ.ez[i*(n+1)+b]==='1'&&(sn(i,b-1)||sn(i,b))){x.moveTo(o+i*k,o+b*k);x.lineTo(o+(i+1)*k,o+b*k)}x.stroke();
 const at=(wx,wz)=>[o+(wx/MZ.cell+MZ.c+.5)*k,o+(wz/MZ.cell+MZ.c+.5)*k];
 for(const r of AG.objs){const[i,j]=cellOf(r.o.x,r.o.z);if(!sn(i,j))continue;const[px,py]=at(r.o.x,r.o.z);
  if(r.k==='ringgate'&&!RT.hidden.has(r.o.id)){x.fillStyle=hexs(r.o.d.col||0xffc35a);x.fillRect(px-k*.4,py-k*.4,k*.8,k*.8)}else if(r.k==='shiftwall'&&!RT.hidden.has(r.o.id)){x.fillStyle='#e7924e';x.fillRect(px-k*.2,py-k*.2,k*.4,k*.4)}
  else if(r.k==='merchant'){x.fillStyle='#ffc35a';x.font=`${k*.8}px sans-serif`;x.fillText('🛒',px-k*.4,py+k*.3)}else if(r.k==='shrine'&&!r.spent){x.fillStyle=hexs(A.SHR[r.o.d.type].col);x.beginPath();x.arc(px,py,k*.25,0,TAU);x.fill()}
  else if((r.k==='torch'||r.k==='brazier')&&r.lit){x.fillStyle='#ffa040';x.beginPath();x.arc(px,py,k*.16,0,TAU);x.fill()}else if(r.k==='telepad'){x.strokeStyle=hexs(r.o.d.col);x.lineWidth=2;x.beginPath();x.arc(px,py,k*.28,0,TAU);x.stroke()}}
 if(AG.mark===PS.i){const t=nextTarget();if(t){const[px,py]=at(t.x,t.z);x.fillStyle='#ffe6a0';x.beginPath();x.moveTo(px,py-k*.45);x.lineTo(px+k*.35,py);x.lineTo(px,py+k*.45);x.lineTo(px-k*.35,py);x.fill()}}
 const[px,py]=at(P.x,P.z);x.save();x.translate(px,py);x.rotate(-P.face+PI);x.fillStyle='#4de0ff';x.beginPath();x.moveTo(0,-k*.45);x.lineTo(k*.3,k*.3);x.lineTo(-k*.3,k*.3);x.fill();x.restore()}
/* one panel for everything an adventure needs to say: setup, shop, plaque, garden, catches */
const U=NETUI;const PNL=U.mk('advp','🧭 ADVENTURE',true);if(U.panels&&!U.panels.includes('advp'))U.panels.push('advp');
U.onClose=U.onClose||{};U.onClose.advp=()=>{if(PNL._paused){window.__pause=PNL._prev;PNL._paused=false}PNL._on=null};
function modal(title,html,on){PNL.querySelector('.nh h3').textContent=title;PNL.querySelector('.nb').innerHTML=html;PNL._on=on||null;U.open('advp');if(!PNL._paused){PNL._prev=!!window.__pause;window.__pause=true;PNL._paused=true}try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
function closeP(){if(U.isOpen('advp'))U.close('advp')}
PNL.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b||b.classList.contains('x'))return;if(b.dataset.x==='close'){closeP();return}if(PNL._on)PNL._on(b.dataset.x,b,e)});
O.modal=modal;O.close=closeP;
/* Pell's shop */
function shop(){const pm=mod('golden')?2:1;const draw=()=>modal('🛒 PELL’S LABYRINTH STALL',`<p class="mu" style="margin:0 0 10px">“Lanterns, keys, little miracles. Gold only, no promises.” You have <b style="color:var(--go)">💰 ${AG.gold}</b>.</p><div class="adv-grid">${A.SHOP.map(s=>`<button class="adv-it" data-x="buy:${s[0]}" ${AG.gold<s[3]*pm?'disabled style="opacity:.45"':''}><i>${s[2]}</i><span><b>${E(s[1])}</b><small>${E(s[4])}</small></span><b class="p">${s[3]*pm}</b></button>`).join('')}</div><div class="adv-row" style="margin-top:12px"><button class="pb ghost" data-x="close">Leave the stall</button></div>`,(x)=>{if(!x.startsWith('buy:'))return;const id=x.slice(4),s=A.SHOP.find(q=>q[0]===id);if(!s||AG.gold<s[3]*pm)return;
  if(id==='draught'&&AG.inv.draught>=3){toast('You can only carry 3 draughts.','bad');return}AG.gold-=s[3]*pm;if(id==='skey')AG.inv.skey++;else if(id==='draught')AG.inv.draught++;else if(id==='charge')AG.inv.charge++;else if(id==='torches')AG.inv.torches+=3;
  else if(id==='scroll'){const[i,j]=cellOf(P.x,P.z),bd=bandAt(i,j);for(let q=0;q<MZ.n*MZ.n;q++)if(+MZ.band[q]===bd||+MZ.band[q]===Math.max(0,bd-1))AG.seen[q]=1;markNext('🗺 <b>Map scroll</b>')}
  tone(660,.15,'triangle',.04,200);hudT();draw()});draw()}
/* the setup screen (from the Atlas) */
const SZ=[['quick','Quick','15×15 · about 10 minutes'],['standard','Standard','21×21 · about 20 minutes'],['grand','Grand','25×25 · 30 minutes or more']];
let SET={size:'standard',mods:new Set(),seed:''};
O.openLab=function(){try{ATLAS.close()}catch(e){}const d=DATA().lab,best=d.bestS?100000-d.bestS:0;const draw=()=>{const m=[...SET.mods].reduce((a,k)=>a*(A.MODS.find(q=>q[0]===k)||[,,,,1])[4],1),n=partyN(),cp=A.COOP[Math.min(n,4)-1];
 modal('🧭 THE LABYRINTH',`<p class="adv-read" style="font-size:14px">Three walled rings and a sanctum. Every run is a new maze from its seed. The bell moves the walls, the Thornwarden keeps the Hedge Key, and something with a lantern for a heart walks the halls.</p>
 <div class="adv-row"><span class="medal b">🥉 ${d.b|0}</span><span class="medal s">🥈 ${d.s|0}</span><span class="medal g">🥇 ${d.g|0}</span><span class="mu">· ${d.clears|0} clear${(d.clears|0)===1?'':'s'} of ${d.runs|0} run${(d.runs|0)===1?'':'s'}${best?' · best '+mmss(best):''}</span></div>
 <div class="adv-sec">SIZE</div><div class="adv-grid">${SZ.map(s=>`<button class="adv-it ${SET.size===s[0]?'on':''}" data-x="size:${s[0]}"><i>🌀</i><span><b>${s[1]}</b><small>${s[2]}</small></span></button>`).join('')}</div>
 <div class="adv-sec">MODIFIERS · REWARDS ×${m.toFixed(2)}</div><div class="adv-grid">${A.MODS.map(q=>`<button class="adv-it ${SET.mods.has(q[0])?'on':''}" data-x="mod:${q[0]}"><i>${q[2]}</i><span><b>${E(q[1])}</b><small>${E(MODTXT[q[0]]||q[3])}</small></span>${q[4]>1?`<b class="p">×${q[4]}</b>`:''}</button>`).join('')}</div>
 <div class="adv-sec">PARTY</div><p class="mu" style="margin:0">${n>1?`Party of ${n}: foes have ×${(cp[1]+Math.max(0,n-4)*.3).toFixed(2)} health and spawners keep ×${(cp[2]+Math.max(0,n-4)*.25).toFixed(2)} as many alive. Each member plays their own copy of the seed: share it and race.`:'Solo. In a Multiplayer party, the Labyrinth scales foes to the party size; share a seed to run the same maze.'}</p>
 <div class="adv-row" style="margin-top:14px"><input class="seed" id="adv-seed" placeholder="Random seed" value="${E(SET.seed)}" maxlength="6" inputmode="numeric"><button class="pb" data-x="go">▶ Enter the Labyrinth</button><button class="pb ghost" data-x="close">Not now</button></div>`,(x)=>{
  const si=PNL.querySelector('#adv-seed');if(si)SET.seed=si.value.replace(/\D/g,'');if(x.startsWith('size:')){SET.size=x.slice(5);draw()}else if(x.startsWith('mod:')){const k=x.slice(4);if(SET.mods.has(k))SET.mods.delete(k);else SET.mods.add(k);draw()}
  else if(x==='go'){O.startLab({seed:+SET.seed||0,size:SET.size,mods:[...SET.mods]})}})};draw()};
const MODTXT={lightsout:'Thicker fog, and you map less of the maze around you.',hunted:'The Unturning moves 30% faster and hears you from further away.',glass:'You fall in three hits, however much health you have.',pacifist:'Your hits only hurt bosses, the Thornwarden and walls.',turbo:'You are always hasted and every foe is 25% faster.',feather:'Low gravity: jumps float and jump pads fling you higher.',golden:'Double gold, double prices.',bigheads:'Everyone’s head is much bigger. Purely for fun.'};
/* the run's end */
{const fc=finishChapter;finishChapter=function(){if(S&&S.id===LAB&&AG.on)return labVictory();return fc.apply(this,arguments)}}
function labVictory(){if(AG.won)return;AG.won=true;const el=$('complete'),mins=AG.t/60,mult=rewardMult(),silver=AG.frag>=3,gold=AG.deaths===0&&mins<18;const d=DATA().lab;
 d.clears=(d.clears|0)+1;d.b=(d.b|0)+1;if(silver)d.s=(d.s|0)+1;if(gold)d.g=(d.g|0)+1;const bs=100000-Math.round(AG.t);if(bs>(d.bestS|0))d.bestS=bs;const first=(d.clears|0)===1;
 const T=S.tier||1,xp=Math.round((260+70*T)*mult*(first?1.5:1)),st=Math.round((60+AG.gold*.5+(silver?40:0)+(gold?80:0))*mult);
 if(!PROG._cleared||typeof PROG._cleared!=='object')PROG._cleared={};PROG._cleared[LAB]=1;
 el.innerHTML=`<div class="cc"><div class="ck">ADVENTURE · CLEARED</div><div class="ct">The Labyrinth</div><div class="rune"></div><p>${E(S.quest.outro)}</p>
 <div class="stats"><div><b>${mmss(AG.t)}</b><span>Time</span></div><div><b>${PS.kills}</b><span>Foes slain</span></div><div><b>${AG.chests}</b><span>Chests</span></div><div><b>${AG.deaths}</b><span>Falls</span></div></div>
 <div class="medals"><span class="b on">🥉 Bronze · cleared</span><span class="s ${silver?'on':''}">🥈 Silver · fragments ${AG.frag}/3</span><span class="g ${gold?'on':''}">🥇 Gold · under 18:00, no falls</span></div>
 <div class="rwrow"><span class="r1">+${xp} XP</span><span class="r2">✦ +${st}</span>${first?'<span class="r3">FIRST CLEAR</span>':''}${mult>1?`<span class="r3">MODIFIERS ×${mult.toFixed(2)}</span>`:''}</div><div class="rwnext">Seed <b>${AG.seed}</b> · ${S.size}×${S.size}${AG.duck?' · 🦆':''} · 💰 ${AG.gold} gold banked as stars</div>
 <div class="btns"><button id="cb-again" class="pb">New maze ▶</button><button id="cb-same" class="pb ghost">Same seed</button><button id="cb-hub" class="pb ghost">Return to Hub</button><button id="cb-stay" class="pb ghost">Keep exploring</button></div></div>`;el.classList.add('on');
 tone(523,.6,'sine',.06);setTimeout(()=>tone(659,.6,'sine',.06),180);setTimeout(()=>tone(784,1,'sine',.06),360);
 try{giveXP(xp,P.x,P.y+1,P.z)}catch(e){}try{starGain(st,P.x,P.y+1,P.z)}catch(e){}ach('labyrinth','Cleared the Labyrinth.');if(gold)ach('labgold','Earned a gold medal in the Labyrinth.');save();
 const again=(same)=>{el.classList.remove('on');O.startLab({seed:same?AG.seed:0,size:AG.sizeKey,mods:[...AG.mods]})};
 $('cb-again').onclick=()=>again(false);$('cb-same').onclick=()=>again(true);$('cb-hub').onclick=()=>{el.classList.remove('on');travel('hub')};$('cb-stay').onclick=()=>el.classList.remove('on')}

/* =====================================================================  THE GROVE  ===================================================================== */
function buildGrove(){const g=A.genGrove(),objs=[];for(const q of g.objs)objs.push({id:q.id,k:'a_'+q.k,x:q.x,y:q.y||0,z:q.z,r:q.r||0,s:q.s||1,d:Object.assign({},q.d),c:null});
 objs.push(newObj('portalS',0,22,{r:PI,d:{label:'RETURN TO HUB',target:'hub'}}));
 const sc=mkScene({id:GROVE,name:'The Grove',type:'dungeon',theme:'jade',mood:'day',ground:'grass',w:60,d:60,tier:1,gen:true,load:'all',spawn:{x:0,z:14,r:PI},fog:.5,fx:{fireflies:1,dust:0,mist:0,leaves:1,snow:0,ash:0},objs,quest:null,desc:'The Grove',adv:'grove',ncmAdv:1});
 flatTerrain(sc,(x,z)=>({h:0,p:Math.hypot(x,z+8)<10.5?1:(Math.abs(x+8)<6&&z>5&&z<13)?2:0}));return sc}
O.startGrove=function(){try{ATLAS.close()}catch(e){}const sc=buildGrove();DB.scenes[GROVE]=sc;if(!DB.order.includes(GROVE))DB.order.push(GROVE);closeP();try{ATLAS.close()}catch(e){}try{if(MODE!=='play')setMode('play')}catch(e){}if(S&&!transition)travel(GROVE);else loadScene(GROVE,{})};
const GV={};
function groveBegin(){GV.objs=[];for(const ob of S.objs){const g=RT.inst.get(ob.id);if(!g)continue;const k=ob.k.replace(/^a_/,'');GV.objs.push({o:ob,g,k})}GV.plots=GV.objs.filter(r=>r.k==='plot');GV.plots.forEach((r,i)=>r.idx=i);GV.pond=GV.objs.find(r=>r.k==='pond');GV.dock=GV.objs.find(r=>r.k==='dock');
 for(const r of GV.plots){r.vis=null;updPlot(r)}hud(true);titleCard('ADVENTURE','The Grove','Fish from the dock · tend the garden');DATA().grove.visits=(DATA().grove.visits|0)+1;save()}
/* plots: real time, kept in PROG._adv.grove.p[i] with counters that only ever grow (so cloud merges are safe) */
const now=()=>Date.now();
function plotRec(i){const g=DATA().grove;g.p=g.p||{};return g.p[i]||(g.p[i]={n:0,h:0,crop:'',t0:0,wc:0,w0:0,wt:0})}
function plotState(r){const p=plotRec(r.idx);if(!p.n||p.h>=p.n||!p.crop)return{stage:-1,p};const C=A.CROPS.find(c=>c[0]===p.crop)||A.CROPS[0],third=C[4]*1000/3,w=p.wc-p.w0,el=Math.min(third,now()-p.wt);
 let stage=Math.min(3,(w-1)+(el>=third?1:0));const wet=el<third;const frac=Math.min(1,((w-1)*third+el)/(third*3));return{stage,wet,p,C,frac,ripe:stage>=3}}
function updPlot(r){const s=plotState(r),key=s.stage+'_'+s.wet+'_'+(s.p&&s.p.crop);if(r.vis!==key){r.vis=key;try{r.g.userData.setCrop(s.stage<0?null:s.p.crop,Math.max(0,s.stage),s.wet)}catch(e){}}}
const growing=()=>GV.plots?GV.plots.filter(r=>plotState(r).stage>=0).length:0;
function garden(r){const s=plotState(r);let body='';
 if(s.stage<0)body=`<p class="mu" style="margin:0 0 10px">An empty plot. Seeds are free; Pell buys what you grow.</p><div class="adv-grid">${A.CROPS.map(c=>`<button class="adv-it" data-x="plant:${c[0]}"><i style="color:${hexs(c[2])}">●</i><span><b>${E(c[1])}</b><small>${E(c[3])}</small></span><b class="p">${Math.round(c[4]/60)} min</b></button>`).join('')}</div>`;
 else if(s.ripe)body=`<p class="adv-read">${E(s.C[1])} is ripe.</p><button class="pb" data-x="harvest">🧺 Harvest</button>`;
 else body=`<p class="adv-read">${E(s.C[1])} · stage ${s.stage+1} of 3 · ${Math.round(s.frac*100)}% grown.<br>${s.wet?'The soil is wet: it is growing, even while you are away.':'<b>The soil is dry.</b> Water it to grow the next stage.'}</p><button class="pb" data-x="water" ${s.wet?'disabled':''}>💧 Water</button>`;
 modal('🌱 GARDEN PLOT '+(r.idx+1),body+'<div class="adv-row" style="margin-top:12px"><button class="pb ghost" data-x="close">Close</button></div>',x=>{const p=plotRec(r.idx);
  if(x.startsWith('plant:')){p.n=(p.n|0)+1;p.crop=x.slice(6);p.t0=now();p.wc=(p.wc|0)+1;p.w0=p.wc-1;p.wt=now();sparks.emit(r.o.x,.6,r.o.z,0x4dffc3,12,3,.2,.5,2);tone(500,.2,'triangle',.04);toast('🌱 Planted and watered.','done')}
  else if(x==='water'){p.wc=(p.wc|0)+1;p.wt=now();sparks.emit(r.o.x,.8,r.o.z,0x4de0ff,14,3,.2,.5,2);tone(700,.25,'sine',.03,-300)}
  else if(x==='harvest'){const b=DATA().bag;b[p.crop]=(b[p.crop]|0)+9;p.h=p.n;const C=A.CROPS.find(c=>c[0]===p.crop);sparks.emit(r.o.x,1,r.o.z,C?C[2]:0x4dffc3,20,5,.25,.6,-3);toast('🧺 +9 '+E(C?C[1]:p.crop),'done');ach('harvest','Harvested your first crop in the Grove.');try{if(typeof NCM_LORE!=='undefined'&&Math.random()<.5)NCM_LORE.grantSet('grove')}catch(x){}}
  save();r.vis=null;updPlot(r);hudT();closeP()})}
const CROPV={jade:4,ember:6,moon:9,sun:5,bell:8,gild:18};
function groveStall(){const a=DATA(),have=k=>Math.max(0,(a.bag[k]|0)-(a.sold[k]|0));const rows=A.CROPS.filter(c=>have(c[0])>0),tot=rows.reduce((s,c)=>s+have(c[0])*(CROPV[c[0]]||4),0);
 modal('🧺 PELL’S GROVE STALL',`<p class="mu" style="margin:0 0 10px">“Seeds are on the house. I’ll buy anything you grow.”</p>${rows.length?rows.map(c=>`<div class="li"><span style="color:${hexs(c[2])}">●</span><b>${E(c[1])}</b><span class="mu">×${have(c[0])}</span><span style="margin-left:auto">✦ ${have(c[0])*(CROPV[c[0]]||4)}</span></div>`).join(''):'<p class="mu">Nothing to sell yet. Plant something in the garden.</p>'}
 <div class="adv-row" style="margin-top:12px"><button class="pb" data-x="sell" ${tot?'':'disabled'}>Sell all · ✦ ${tot}</button><button class="pb ghost" data-x="close">Leave</button></div>`,x=>{if(x!=='sell')return;for(const c of rows)a.sold[c[0]]=(a.sold[c[0]]|0)+have(c[0]);save();closeP();try{starGain(tot,P.x,P.y+1,P.z)}catch(e){}hudT()})}
function journal(){const a=DATA();modal('📖 FISH JOURNAL',`<p class="mu" style="margin:0 0 10px">${Object.keys(a.fish).length}/${A.FISH.length} species. Rarer fish bite at their own times of day.</p>${A.FISH.map(f=>{const n=a.fish[f[0]]|0;return`<div class="li"><span style="color:${hexs(f[2])}">${n?'🐟':'?'}</span><b>${n?E(f[1]):'???'}</b><span class="mu">${f[3]} · ${E(f[5])}</span><span style="margin-left:auto">${n?'×'+n:''}</span></div>${n?`<p class="mu" style="margin:-2px 0 8px 32px;font-size:12px">${E(f[6])}</p>`:''}`}).join('')}<div class="adv-row" style="margin-top:12px"><button class="pb ghost" data-x="close">Close</button></div>`)}
function groveCand(cand){if(FISH.st)return;for(const r of GV.plots||[])cand('adv',r.o,2.2,'🌱 Tend <b>garden plot '+(r.idx+1)+'</b>',()=>garden(r));
 for(const r of GV.objs||[]){if(r.k==='merchant')cand('adv',r.o,3,'🧺 <b>Pell’s stall</b> <i>sell your harvest</i>',groveStall);if(r.k==='duck'&&r.g.visible)cand('adv',r.o,1.8,'Pick up the <b>rubber duck</b>',()=>{r.g.visible=false;tone(700,.12,'square',.05,-300);ach('gduck','Found the Grove’s rubber duck.')})}
 if(GV.pond){const pd=GV.pond.o,pr=pd.d.r||9,dp=Math.hypot(P.x-pd.x,P.z-pd.z),dk=GV.dock&&Math.abs(P.x-GV.dock.o.x)<1.3&&P.z<GV.dock.o.z-1.5&&P.z>GV.dock.o.z-7;
  if(dk||(dp<pr+2.4&&dp>pr-.6))cand('adv',{x:P.x,z:P.z},1,'🎣 <b>Fish</b> <i>hold to cast</i>',fishStart)}}
function groveTick(dt){if(GV.plots){GV.pt=(GV.pt||0)-dt;if(GV.pt<=0){GV.pt=1;for(const r of GV.plots)updPlot(r)}}if(FISH.st)fishTick(dt)}
/* fishing: hold to charge the cast, wait for the dip, then keep the fish inside the green */
const FISH={};const fx=document.createElement('div');fx.id='advfish';fx.innerHTML='<div class="cast"><i></i></div><div class="reel"><div class="zone"></div><div class="fish">🐟</div><div class="prog"></div></div><div class="tip"></div><button class="hold">HOLD</button>';document.body.appendChild(fx);
let HOLD=false;const hb=fx.querySelector('.hold');for(const ev of['pointerdown','touchstart'])hb.addEventListener(ev,e=>{HOLD=true;e.preventDefault()});for(const ev of['pointerup','pointercancel','touchend','pointerleave'])hb.addEventListener(ev,()=>{HOLD=false});
const held=()=>HOLD||!!K.KeyE;
function tip(t){fx.querySelector('.tip').textContent=t}
function fishStart(){if(FISH.st)return;const pd=GV.pond.o;Object.assign(FISH,{st:'charge',pow:0,t:0,arm:.25,prev:true});P.face=Math.atan2(pd.x-P.x,pd.z-P.z);fx.classList.add('on');fx.querySelector('.cast').classList.add('on');tip('Hold E (or the button) to charge your cast · let go to cast');HOLD=false}
function fishEnd(quiet){if(FISH.bob&&FISH.bob.parent)FISH.bob.parent.remove(FISH.bob);if(FISH.rod&&FISH.rod.parent)FISH.rod.parent.remove(FISH.rod);for(const k in FISH)delete FISH[k];fx.classList.remove('on');fx.querySelector('.cast').classList.remove('on');fx.querySelector('.reel').classList.remove('on');HOLD=false;if(!quiet)hudT()}
function pickFish(){const w={common:50,uncommon:26,rare:14,epic:7,legendary:2.5},L=A.FISH,h=new Date().getHours(),night=h<6||h>=20;let s=0;const wt=f=>w[f[3]]*(/Night/.test(f[5])&&!night?.35:1)*(/Morning/.test(f[5])&&!(h>=5&&h<11)?.4:1)*(/Day/.test(f[5])&&night?.4:1);for(const f of L)s+=wt(f);let r=Math.random()*s;for(const f of L){r-=wt(f);if(r<=0)return f}return L[0]}
function fishTick(dt){const F=FISH,h=held(),press=h&&!F.prev;F.prev=h;F.t+=dt;F.arm-=dt;
 if(!F.rod&&heroG){try{const R=heroG.userData.rig,hand=R&&(R.handR||R.armR);if(hand){F.rod=A.MK.rod();hand.add(F.rod);F.rod.rotation.x=-.6}}catch(e){}}
 if(F.st==='charge'){if(h&&F.arm<=0){F.pow=Math.min(1,F.pow+dt*.9);fx.querySelector('.cast i').style.transform='scaleX('+F.pow+')'}else if(F.pow>.05){fx.querySelector('.cast').classList.remove('on');const d=3+F.pow*6.5,x=P.x+Math.sin(P.face)*d,z=P.z+Math.cos(P.face)*d;
   F.bob=A.MK.bobber();F.bob.position.set(x,RT.terr.H(x,z)+.05,z);RT.root.add(F.bob);F.bx=x;F.bz=z;sparks.ring(x,.1,z,0xe8fbff,14,3,.2,.4);tone(300,.2,'sine',.03,-100);F.st='wait';F.t=0;F.bite=2+Math.random()*5;tip('Wait for the bobber to dip…')}else if(F.t>8)fishEnd()}
 else if(F.st==='wait'){F.bob.position.y=.05+Math.sin(TIME*2.2)*.03;if(F.t>F.bite){F.st='bite';F.t=0;sparks.ring(F.bx,.1,F.bz,0xe8fbff,18,4,.2,.4);tone(500,.15,'square',.04);dmgNum(F.bx,1.2,F.bz,'!','crit');tip('NOW! Press E')}else if(press&&F.t>.4){toast('Too early. Wait for the dip.');fishEnd()}}
 else if(F.st==='bite'){F.bob.position.y=-.12+Math.sin(TIME*20)*.05;if(press){F.st='reel';F.t=0;F.fy=.5;F.fv=0;F.zy=.4;F.zv=0;F.prog=.3;F.fish=pickFish();fx.querySelector('.reel').classList.add('on');tip('Hold to lift the green bar · keep the fish inside it')}else if(F.t>1.1){toast('It got away. Wait for the dip, then press quickly.');fishEnd()}}
 else if(F.st==='reel'){const rar={common:1,uncommon:1.4,rare:1.8,epic:2.3,legendary:2.8}[F.fish[3]];F.fv+=(Math.random()-.5)*dt*22*rar;F.fv*=Math.pow(.25,dt);F.fy=clamp(F.fy+F.fv*dt,0,1);if(F.fy<=0||F.fy>=1)F.fv*=-.6;
  F.zv+=(h?2.6:-2.2)*dt;F.zv*=Math.pow(.3,dt);F.zy=clamp(F.zy+F.zv*dt,0,1-.233);if(F.zy<=0||F.zy>=1-.233)F.zv=0;const inZ=F.fy>=F.zy&&F.fy<=F.zy+.233;F.prog=clamp(F.prog+(inZ?.32:-.24)/rar*dt*1.6,0,1);
  const rl=fx.querySelector('.reel');rl.querySelector('.zone').style.bottom=(F.zy*100)+'%';rl.querySelector('.fish').style.bottom='calc('+(F.fy*100)+'% - 13px)';rl.querySelector('.prog').style.height=(F.prog*100)+'%';F.bob.position.y=-.1+Math.sin(TIME*14)*.06;
  if(F.prog>=1){const f=F.fish,a=DATA();a.fish[f[0]]=(a.fish[f[0]]|0)+1;const st={common:2,uncommon:4,rare:8,epic:15,legendary:40}[f[3]];sparks.emit(F.bx,.6,F.bz,f[2],20,5,.25,.6,-3);tone(660,.3,'triangle',.05,300);save();
   if((a.fish[f[0]]|0)===1)try{if(typeof NCM_LORE!=='undefined')NCM_LORE.grantSet('grove')}catch(x){}if(f[3]==='legendary')ach('levi','Caught a Codex Leviathan fry.');if(Object.keys(a.fish).length>=A.FISH.length)ach('allfish','Caught every kind of fish in the Grove.');fishEnd();try{starGain(st,P.x,P.y+1,P.z)}catch(e){}
   modal('🐟 '+f[1].toUpperCase(),`<p class="adv-read"><b style="color:${hexs(f[2])}">${E(f[1])}</b> · ${f[3]} · ${E(f[5])}</p><p class="mu">${E(f[6])}</p><p>You have caught ${a.fish[f[0]]}. Journal: ${Object.keys(a.fish).length}/${A.FISH.length} species. Pell paid ✦ ${st}.</p><div class="adv-row"><button class="pb" data-x="close">Keep fishing</button></div>`)}
  else if(F.prog<=0){toast('The line went slack. It got away.');fishEnd()}}}

/* =====================================================================  ATLAS ENTRIES  ===================================================================== */
O.dbg={FISH,GV,get MZ(){return MZ}};
O.list=()=>A.ADVENTURES.map(a=>{const d=DATA();return Object.assign({},a,{stats:a.id==='adv-labyrinth'?d.lab:a.id==='adv-grove'?d.grove:null})});
O.play=function(id){if(id==='adv-labyrinth')return O.openLab();if(id==='adv-grove')return O.startGrove();if(id==='ncm-towers'&&typeof NCM_TOWERS!=='undefined'){try{ATLAS.close()}catch(e){}return NCM_TOWERS.join()}};
O.thumb=function(id){O._th=O._th||{};if(O._th[id]!==undefined)return O._th[id];let u='';try{if(typeof thumbOf==='function'){if(typeof thumbInit==='function')thumbInit();let g=null;
  if(id==='adv-labyrinth'){const gen=A.genLabyrinth(7,'quick');g=new THREE.Group();const mz=gen.objs.find(o=>o.k==='mzgrid');g.add(A.buildMaze(mz.d));const fl=new THREE.Mesh(new THREE.BoxGeometry(mz.d.n*mz.d.cell,.2,mz.d.n*mz.d.cell),new THREE.MeshStandardMaterial({color:0x1d2a1f,roughness:1}));fl.position.y=-.1;g.add(fl);for(const o of gen.objs)if(['ringgate','brazier','altar','shrine'].includes(o.k)){const m=A.MK[o.k](o.d);m.position.set(o.x,0,o.z);m.rotation.y=o.r||0;g.add(m)}g.rotation.x=.55;g.rotation.y=.4}
  else if(id==='adv-grove'){g=new THREE.Group();g.add(A.MK.pond({r:6}));const dk=A.MK.dock({len:5});dk.position.set(0,0,6);dk.rotation.y=PI;g.add(dk);for(let i=0;i<3;i++){const p=A.MK.plot({});p.position.set(-7+i*2.6,0,8);p.userData.setCrop&&p.userData.setCrop(A.CROPS[i][0],3,true);g.add(p)}for(let i=0;i<6;i++){const t=A.MK.tree({v:i});t.position.set(Math.cos(i)*11,0,Math.sin(i)*11-2);g.add(t)}g.rotation.x=.5}
  if(g)u=thumbOf(g,300)}}catch(e){console.warn('[adv] thumb',e)}return O._th[id]=u};
return O;
