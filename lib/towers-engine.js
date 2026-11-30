/* NCM Towers. Pure, deterministic match simulation shared by Node and offline play.
 * All times are milliseconds. Production warm-up is always exactly 60,000 ms.
 * No rendering, sockets, account progress or browser globals enter this module. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.NCMTowersEngine=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const WARMUP=60000, WAVE_MS=25000, SIZE=192;
const BASE={blue:{x:-68,z:60},red:{x:68,z:-60}}, TERMINAL={x:0,z:85};
const PATHS=[ [BASE.blue,{x:-68,z:-48},{x:52,z:-60},BASE.red], [BASE.blue,BASE.red], [BASE.blue,{x:-52,z:60},{x:68,z:48},BASE.red] ];
const LANES=['Top','Mid','Bottom'];
const opposite=t=>t==='blue'?'red':'blue';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const HEROS=['starr','aurealius','willow','akira','talos','dante','seraphine','vesper','brigid','fenn','leander','nyx','moros','alita','rhoka','isolde','cassian','maeve','rook','elara','lucia','luxio','convex','prime'];
const RANGED=new Set(['aurealius','willow','seraphine','fenn','leander','nyx','moros','alita','isolde','cassian','maeve','elara','convex']);
const TANK=new Set(['talos','dante','brigid','rhoka','rook','luxio','prime']);
function profile(hero){return{max:TANK.has(hero)?1060:850,damage:TANK.has(hero)?52:46,range:RANGED.has(hero)?14:4.2,armor:TANK.has(hero)?24:12,speed:8.8,rate:RANGED.has(hero)?750:650};}
function route(team,lane){return team==='blue'?PATHS[lane]:PATHS[lane].slice().reverse();}
function along(points,t){const lens=points.slice(1).map((p,i)=>dist(p,points[i])),total=lens.reduce((a,b)=>a+b,0);let x=t*total;for(let i=0;i<lens.length;i++){if(x<=lens[i]||i===lens.length-1){const k=clamp(x/lens[i],0,1);return{x:points[i].x+(points[i+1].x-points[i].x)*k,z:points[i].z+(points[i+1].z-points[i].z)*k};}x-=lens[i];}return{...points[0]};}
function make(id,now,options={}){
 const m={combat:options.combat||'legacy',combatHost:null,pendingHits:{},outbox:[],hitSeq:0,id,author:'NCM',kind:'ncm-towers',phase:'waiting',created:now,startAt:now+WARMUP,now,private:!!options.private,allowed:options.allowed||null,roster:{},units:{},structures:{},seq:0,waves:0,nextWave:now+WARMUP,winner:null,events:[],kills:{blue:0,red:0},lastEvent:0};
 for(const team of ['blue','red']){
  for(let lane=0;lane<3;lane++){
   for(let tier=0;tier<3;tier++){const p=along(route(team,lane),[.42,.27,.14][tier]);const id=team+'-t'+lane+'-'+tier;m.structures[id]={id,kind:'tower',team,lane,tier,...p,hp:1500+tier*250,max:1500+tier*250,range:15,damage:115,cd:0,r:1.6};}
   const p=along(route(team,lane),.07),id=team+'-i'+lane;m.structures[id]={id,kind:'inhibitor',team,lane,...p,hp:1000,max:1000,r:1.8};
  }
  for(let i=0;i<2;i++){const p=along(route(team,i===0?0:2),.035),id=team+'-g'+i;m.structures[id]={id,kind:'guard',team,...p,hp:1900,max:1900,range:15,damage:135,cd:0,r:1.7};}
  const id=team+'-nexus';m.structures[id]={id,kind:'nexus',team,...BASE[team],hp:3200,max:3200,r:3.2};
 }
 // Neutral jungle camps: melee packs, a spell caster, and a stronger guardian.
 for(const [i,p] of [{x:-32,z:18},{x:32,z:-18},{x:-30,z:-25},{x:30,z:25}].entries())spawnCamp(m,i,p);
 return m;
}
function ev(m,type,data){m.events.push({n:++m.lastEvent,type,at:m.now,...data});if(m.events.length>50)m.events.shift();}
function spawnCamp(m,i,p){const id='j'+i;m.units[id]={id,kind:'jungle',model:i%2?'hexer':'golem',team:'neutral',camp:i,...p,home:{...p},hp:i<2?700:1100,max:i<2?700:1100,damage:i<2?30:48,range:i%2?10:3,r:1,cd:0,speed:3.6};}
function join(m,id,hero,name,now){
 if(m.roster[id]){m.roster[id].connected=true;return m.roster[id];}
 if(m.phase!=='waiting'||now>=m.startAt||m.private&&m.allowed&&!m.allowed.includes(id))return null;
 const h=HEROS.includes(hero)?hero:'starr',p=profile(h);
 const c={id,hero:h,name:String(name||'Champion').slice(0,32),team:null,kind:'champion',...TERMINAL,hp:p.max,max:p.max,armor:p.armor,damage:p.damage,range:p.range,speed:p.speed,rate:p.rate,r:.6,level:1,xp:0,gold:0,kills:0,deaths:0,assists:0,cd:{},connected:true,dead:false,bot:false,lastMove:now};
 m.roster[id]=c;return c;
}
function selectTeam(m,id,team){const p=m.roster[id];if(!p||!['blue','red'].includes(team)||m.phase!=='waiting')return false;p.team=team;Object.assign(p,BASE[team]);p.lastMove=m.now;ev(m,'team',{id,team});return true;}
function disconnect(m,id){const p=m.roster[id];if(p){p.connected=false;p.disconnectedAt=m.now;}}
function vulnerable(m,s){
 if(s.hp<=0)return false;
 const ss=Object.values(m.structures).filter(x=>x.team===s.team);
 if(s.kind==='tower')return !ss.some(x=>x.kind==='tower'&&x.lane===s.lane&&x.tier<s.tier&&x.hp>0);
 if(s.kind==='inhibitor')return !ss.some(x=>x.kind==='tower'&&x.lane===s.lane&&x.hp>0);
 const breach=ss.some(x=>x.kind==='inhibitor'&&x.hp<=0);
 if(s.kind==='guard')return breach;
 return breach&&!ss.some(x=>x.kind==='guard'&&x.hp>0);
}
function all(m){return [...Object.values(m.roster),...Object.values(m.units),...Object.values(m.structures)];}
function entity(m,id){return m.roster[id]||m.units[id]||m.structures[id];}
function alive(e){return e&&e.hp>0&&!e.dead&&(e.kind!=='champion'||e.team&&(e.connected||e.bot));}
function move(m,id,x,z,now){const p=m.roster[id];if(!p||p.bot||!Number.isFinite(x)||!Number.isFinite(z)||!alive(p))return p;
 if(!p.team){Object.assign(p,TERMINAL);return p;}
 if(m.phase==='waiting'){if(dist({x,z},BASE[p.team])<=8){p.x=x;p.z=z;}return p;}
 if(m.phase!=='playing')return p;
 const dt=clamp((now-p.lastMove)/1000,.016,.35),d=dist(p,{x,z}),limit=p.speed*2.5*dt+1.2;
 if(d>limit){const k=limit/d;p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;}else{p.x=x;p.z=z;}
 p.x=clamp(p.x,-90,90);p.z=clamp(p.z,-80,80);p.lastMove=now;return p;
}
function damage(m,source,target,value,resolved=false){if(!alive(target)||m.phase!=='playing'||source.team===target.team)return false;
 if(m.structures[target.id]&&!vulnerable(m,target))return false;
 if(target.kind==='champion'&&dist(target,BASE[target.team])<6)return false;
 if(m.combat==='kits'&&!resolved&&target.kind==='champion')return enqueueImpact(m,source,target,value);
 if(!resolved&&target.kind==='champion'&&target.rollUntil>m.now)return false;
 const d=resolved?value:Math.round(value*(target.blocking?.4:1)*100/(100+(target.armor||0)));target.hp=Math.max(0,target.hp-d);target.lastHurt=m.now;target.lastSource=source.id;
 if(target.kind==='jungle'){target.target=source.id;target.aggroUntil=m.now+7000;}
 if(source.kind==='champion'&&target.kind==='champion'){source.aggroUntil=m.now+3500;source.attackedTeam=target.team;}
 ev(m,'hit',{source:source.id,target:target.id,d});
 if(target.hp<=0){
  ev(m,'kill',{source:source.id,target:target.id,kind:target.kind,team:source.team});
  if(target.kind==='champion'){target.dead=true;target.deaths++;target.respawnAt=m.now+8000+target.level*800;if(source.kind==='champion'){source.kills++;m.kills[source.team]++;}for(const p of Object.values(m.roster))if(p.team===source.team&&p!==source&&dist(p,target)<22){p.assists++;p.gold+=50;}}
  else if(target.kind==='inhibitor')target.respawnAt=m.now+180000;
  else if(target.kind==='jungle')target.respawnAt=m.now+45000;
  if(target.kind==='nexus'){m.phase='ended';m.winner=source.team;m.endedAt=m.now;ev(m,'victory',{team:source.team});}
  const gold=target.kind==='champion'?200:target.kind==='tower'||target.kind==='guard'?160:target.kind==='jungle'?100:25;
  for(const p of Object.values(m.roster))if(p.team===source.team&&alive(p)&&dist(p,target)<30){p.gold+=gold;p.xp+=gold;if(p.xp>=p.level*130&&p.level<18){p.xp-=p.level*130;p.level++;p.max+=35;p.hp=Math.min(p.max,p.hp+100);p.damage+=3;ev(m,'level',{id:p.id,level:p.level});}}
 }
 return true;
}
function recall(m,id){const p=m.roster[id];if(!alive(p)||!p.team||m.phase!=='playing')return false;p.recall={at:m.now,x:p.x,z:p.z,hp:p.hp};return true;}
function stance(m,id,flags){const p=m.roster[id];if(!p)return;p.blocking=!!(flags&2);if((flags&1)&&m.now>(p.rollCD||0)){p.rollUntil=m.now+330;p.rollCD=m.now+3200;}}
// The ordinary game executes KITS callbacks and resolves each champion's defenses.
// The match owns HP/deaths/objectives; it does not replace those callbacks with slot multipliers.
function setKit(m,id,stats){const p=m.roster[id];if(!p||!stats||m.phase==='ended')return false;
 const max=Number(stats.max);if(!Number.isFinite(max)||max<1||max>1e8)return false;
 const first=!p.kitReady,ratio=p.max?p.hp/p.max:1;p.max=max;p.hp=first||m.phase==='waiting'?max:Math.min(max,Math.max(0,ratio*max));
 for(const k of ['armor','pm','mm','as','mana','mmax','speed','range']){const n=Number(stats[k]);if(Number.isFinite(n)&&n>=0&&n<=1e7)p[k]=n;}
 p.kitReady=true;return true;
}
function enqueueImpact(m,source,target,raw,opt={}){
 const id='hit-'+(++m.hitSeq);const hit={id,source:source.id,target:target.id,raw,sx:source.x,sz:source.z,kb:Number.isFinite(opt.kb)?clamp(opt.kb,0,40):6,unblock:!!opt.unblock,status:status(opt.status),at:m.now};
 m.pendingHits[id]=hit;m.outbox.push(hit);return true;
}
function kitHit(m,sourceId,targetId,value,opt={}){
 const source=entity(m,sourceId),target=entity(m,targetId),n=Number(value);
 const st=status(opt.status);if(!alive(source)||!alive(target)||source.team===target.team||m.phase!=='playing'||!Number.isFinite(n)||n<0||n===0&&!st.stun&&!st.freeze&&!st.slowT||n>1e8)return false;
 if(dist(source,target)>140)return false;
 if(m.structures[target.id]&&!vulnerable(m,target))return false;
 if(target.kind==='champion'&&dist(target,BASE[target.team])<6)return false;
 if(target.kind==='champion')return enqueueImpact(m,source,target,n,opt);
 const ok=damage(m,source,target,n,true);if(ok)applyStatus(m,target,st);return ok;
}
function status(o={}){const out={};for(const[k,max]of Object.entries({stun:6,freeze:6,slow:.9,slowT:10,launch:15})){const n=Number(o&&o[k]);if(Number.isFinite(n)&&n>0)out[k]=clamp(n,0,max);}return out;}
function applyStatus(m,t,o){const stun=Math.max(o.stun||0,o.freeze||0);if(stun)t.stunUntil=Math.max(t.stunUntil||0,m.now+stun*1000);if(o.slowT){t.slowUntil=m.now+o.slowT*1000;t.slowK=o.slow||0;}}
function defend(m,reporter,targetId,receiptId,dealt,affected=false){const hit=m.pendingHits[receiptId],t=m.roster[targetId];
 if(!hit||hit.target!==targetId||!t||m.now-hit.at>8000)return false;
 if(reporter!==targetId&&!(t.bot&&reporter===m.combatHost))return false;
 const n=Number(dealt);if(!Number.isFinite(n)||n<0||n>hit.raw+1e-5)return false;
 delete m.pendingHits[receiptId];if(n||affected)applyStatus(m,t,hit.status||{});if(!n)return true;const source=entity(m,hit.source);return source?damage(m,source,t,n,true):false;
}
function kitHeal(m,id,n){const p=m.roster[id];n=Number(n);if(!alive(p)||m.phase!=='playing'||!Number.isFinite(n)||n<=0)return false;p.hp=Math.min(p.max,p.hp+Math.min(n,p.max));return true;}
function kitCost(m,id,n){const p=m.roster[id];n=Number(n);if(!alive(p)||m.phase!=='playing'||!Number.isFinite(n)||n<=0)return false;p.hp=Math.max(1,p.hp-Math.min(n,p.max));return true;}
function botMotion(m,id,data){const b=m.roster[id];if(!b||!b.bot||!alive(b)||m.phase!=='playing')return false;
 if(Number.isFinite(data.x)&&Number.isFinite(data.z)&&Math.hypot(data.x-b.x,data.z-b.z)<45){b.x=clamp(data.x,-90,90);b.z=clamp(data.z,-80,80);}
 if(Number.isFinite(data.y))b.y=clamp(data.y,-1,35);if(Number.isFinite(data.f))b.f=data.f;
 b.kitBusy=!!data.busy;b.kitBusyUntil=m.now+400;b.clip=typeof data.clip==='string'?data.clip.slice(0,30):'';b.u=Number.isFinite(data.u)?clamp(data.u,0,1):0;return true;
}
function takeImpacts(m){const list=m.outbox.splice(0);return list;}

function attack(m,id,targetId,slot=-1){if(m.combat==='kits')return false;const p=m.roster[id],t=entity(m,targetId);if(!alive(p)||!p.team||!alive(t)||p.team===t.team||m.phase!=='playing')return false;
 slot=Number.isInteger(slot)&&slot>=0&&slot<5?slot:-1;const key=String(slot),range=slot>=0?Math.max(p.range,slot===3?17:12):p.range;
 if(dist(p,t)>range+(t.r||.5)+1.5)return false;
 if(slot===-1){if((p.cd[key]||0)>m.now)return false;p.cd[key]=m.now+p.rate;}
 else{p.casts=p.casts||{};let c=p.casts[key];if(!c||m.now-c.at>450){if((p.cd[key]||0)>m.now)return false;c=p.casts[key]={at:m.now,targets:[]};p.cd[key]=m.now+[5500,8000,10500,20000,6500][slot];}if(c.targets.includes(t.id)||c.targets.length>=8)return false;c.targets.push(t.id);}
 return damage(m,p,t,p.damage*(slot<0?1:[1.8,2,2.4,3.2,1.6][slot]));
}
function support(m,id,slot){if(m.combat==='kits')return false;const p=m.roster[id];if(!alive(p)||m.phase!=='playing'||(p.cd.support||0)>m.now)return false;if(!['lucia','seraphine','elara','isolde','aurealius'].includes(p.hero))return false;p.cd.support=m.now+12000;for(const a of Object.values(m.roster))if(a.team===p.team&&alive(a)&&dist(a,p)<12)a.hp=Math.min(a.max,a.hp+a.max*.12);ev(m,'heal',{id,slot});return true;}
function spawnWave(m){m.waves++;const scale=1+Math.min(2,(m.now-m.startAt)/600000)*.35;
 for(const team of ['blue','red'])for(let lane=0;lane<3;lane++){
  const superMinion=m.structures[opposite(team)+'-i'+lane].hp<=0;
  const types=['melee','melee','ranged',...(m.waves%3===0?['siege']:[]),...(superMinion?['super']:[])];
  types.forEach((type,i)=>{const id='m'+(++m.seq),p=along(route(team,lane),.012);const hp={melee:200,ranged:140,siege:420,super:700}[type]*scale;m.units[id]={id,kind:'minion',type,model:type==='ranged'?'archer':type==='siege'||type==='super'?'golem':'mutant',team,lane,...p,hp,max:hp,damage:{melee:22,ranged:18,siege:60,super:72}[type]*scale,range:type==='ranged'||type==='siege'?10:2.2,r:type==='super'?.9:.5,speed:4.1,cd:m.now+i*180,waitUntil:m.now+i*550,wp:1};});
 }
 ev(m,'wave',{wave:m.waves});
}
function walk(e,p,speed,dt){const d=dist(e,p);if(d<.01)return;e.f=Math.atan2(p.x-e.x,p.z-e.z);const k=Math.min(1,speed*(e.slowed?1-e.slowK:1)*dt/d);e.x+=(p.x-e.x)*k;e.z+=(p.z-e.z)*k;}
function index(m){const grid=new Map();for(const e of all(m)){if(!alive(e))continue;const key=Math.floor(e.x/20)+','+Math.floor(e.z/20);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(e);}m._grid=grid;}
function nearby(m,u,r){if(!m._grid)return all(m);const out=[],cx=Math.floor(u.x/20),cz=Math.floor(u.z/20),n=Math.ceil((r+4)/20);for(let x=cx-n;x<=cx+n;x++)for(let z=cz-n;z<=cz+n;z++){const a=m._grid.get(x+','+z);if(a)out.push(...a);}return out;}
function targetFor(m,u,aggro=14){const enemies=nearby(m,u,aggro).filter(e=>alive(e)&&e.id!==u.id&&e.team!==u.team&&e.team!=='neutral'&&(!m.structures[e.id]||vulnerable(m,e)));
 const near=enemies.filter(e=>dist(u,e)<=aggro+(e.r||0));
 near.sort((a,b)=>{
  const rank=e=>u.kind==='tower'||u.kind==='guard'?(e.kind==='champion'&&e.aggroUntil>m.now&&e.attackedTeam===u.team?-10:e.kind==='minion'?0:2):e.kind==='minion'?0:e.kind==='champion'?1:2;
  return rank(a)-rank(b)||dist(u,a)-dist(u,b);
 });return near[0]||null;}
function start(m){
 m.phase='playing';const humans=Object.values(m.roster).filter(p=>p.connected&&!p.bot);
 for(const p of humans)if(!p.team){const blue=Object.values(m.roster).filter(x=>x.team==='blue').length,red=Object.values(m.roster).filter(x=>x.team==='red').length;selectAtStart(m,p,blue<=red?'blue':'red');}
 if(humans.length===1){const p=humans[0],h=HEROS[Math.floor((m.random?m.random():Math.random())*HEROS.length)%HEROS.length],s=profile(h);m.roster['bot-'+m.id]={id:'bot-'+m.id,hero:h,name:'NCM '+h,kind:'champion',team:opposite(p.team),...BASE[opposite(p.team)],...s,hp:s.max,r:.6,level:1,xp:0,gold:0,kills:0,deaths:0,assists:0,connected:true,bot:true,dead:false,lane:1,wp:1,cd:{}};}
 ev(m,'start',{});
}
function selectAtStart(m,p,team){p.team=team;Object.assign(p,BASE[team]);}
function botTick(m,b,dt){if(m.combat==='kits'&&b.kitBusy&&b.kitBusyUntil>m.now)return;
 if(b.stunUntil>m.now)return;b.slowed=b.slowUntil>m.now;
 const foes=Object.values(m.roster).filter(x=>alive(x)&&x.team!==b.team),closest=foes.sort((a,c)=>dist(b,a)-dist(b,c))[0];
 const danger=Object.values(m.structures).find(s=>s.team!==b.team&&alive(s)&&s.range&&dist(b,s)<s.range+3&&!Object.values(m.units).some(u=>u.team===b.team&&alive(u)&&dist(u,s)<s.range));
 if(b.hp<b.max*.28)b.retreating=true;if(b.retreating&&b.hp>b.max*.85)b.retreating=false;
 if(b.retreating||danger){const back=along(route(b.team,b.lane),.02);walk(b,back,b.speed*1.1,dt);b.state='retreat';return;}
 const intruder=foes.find(p=>dist(p,BASE[b.team])<26);if(intruder&&dist(b,intruder)>18){walk(b,intruder,b.speed,dt);b.state='defend';return;}
 let t=closest&&dist(b,closest)<18&&dist(closest,BASE[closest.team])>7?closest:targetFor(m,b,18);
 if(t){b.state='combat';if(dist(b,t)>b.range*.85+(t.r||0)){walk(b,t,b.speed,dt);}else if(b.range>6&&dist(b,t)<5){const d=dist(b,t)||1;walk(b,{x:b.x+(b.x-t.x)/d*5,z:b.z+(b.z-t.z)/d*5},b.speed*.8,dt);}
  b.target=t.id;b.f=Math.atan2(t.x-b.x,t.z-b.z);
  if(m.combat==='kits')return;
  attack(m,b.id,t.id);if(t.kind==='champion'){const slot=b.hp<b.max*.5?3:0;attack(m,b.id,t.id,slot);support(m,b.id,1);}return;
 }
 b.target=null;b.state='push';const path=route(b.team,b.lane);if(dist(b,path[b.wp])<3)b.wp=Math.min(path.length-1,b.wp+1);walk(b,path[b.wp],b.speed*.75,dt);
 // Rotate toward a lane whose outer tower still stands; use a safe path through base.
 if(m.now>(b.rotateAt||m.startAt+90000)){b.rotateAt=m.now+90000;b.lane=(b.lane+1)%3;b.wp=1;}
}
function tick(m,now){
 const dt=clamp((now-m.now)/1000,0,.25);m.now=now;
 if(m.phase==='waiting'){if(now<m.startAt)return;if(!Object.values(m.roster).some(p=>p.connected))return;start(m);}
 if(m.phase!=='playing')return;
 for(const id of Object.keys(m.pendingHits))if(now-m.pendingHits[id].at>8000)delete m.pendingHits[id];
 if(now>=m.nextWave){spawnWave(m);m.nextWave=now+WAVE_MS;}
 index(m);
 for(const p of Object.values(m.roster)){
  if(p.dead&&now>=p.respawnAt){p.dead=false;p.hp=p.max;Object.assign(p,BASE[p.team]);p.wp=1;p.lastMove=now;ev(m,'respawn',{id:p.id});}
  if(!alive(p))continue;
  if(p.recall){const r=p.recall;if(dist(p,r)>1||p.hp<r.hp)p.recall=null;else if(now-r.at>=5000){Object.assign(p,BASE[p.team]);p.lastMove=now;p.recall=null;ev(m,'recall',{id:p.id});}}
  if(dist(p,BASE[p.team])<8)p.hp=Math.min(p.max,p.hp+p.max*.15*dt);
  if(p.bot)botTick(m,p,dt);
  p.gold+=dt*1.2;
 }
 for(const s of Object.values(m.structures)){
  if(s.kind==='inhibitor'&&s.hp<=0&&now>=s.respawnAt){s.hp=s.max;ev(m,'rebuild',{id:s.id});}
  if(s.hp<=0||!s.range)continue;
  const t=targetFor(m,s,s.range);s.target=t&&t.id||null;
  if(t&&dist(s,t)<=s.range+(t.r||0)&&now>=s.cd){s.cd=now+1050;damage(m,s,t,s.damage);ev(m,'shot',{source:s.id,target:t.id});}
 }
 for(const u of Object.values(m.units)){
  if(!alive(u)){if(u.kind==='jungle'){if(now>=u.respawnAt)spawnCamp(m,u.camp,u.home);}else delete m.units[u.id];continue;}
  if(u.stunUntil>now)continue;u.slowed=u.slowUntil>now;
  if(u.kind==='jungle'){
   let t=entity(m,u.target);if(!alive(t)||u.aggroUntil<now||dist(u,u.home)>15){u.target=null;walk(u,u.home,u.speed,dt);if(dist(u,u.home)<1)u.hp=Math.min(u.max,u.hp+dt*100);continue;}
   if(dist(u,t)>u.range)walk(u,t,u.speed,dt);else if(now>=u.cd){u.cd=now+1500;damage(m,u,t,u.damage);ev(m,'shot',{source:u.id,target:t.id});}continue;
  }
  if(now<u.waitUntil)continue;
  const t=targetFor(m,u,13);
  if(t){u.target=t.id;if(dist(u,t)>u.range+(t.r||0))walk(u,t,u.speed,dt);else if(now>=u.cd){u.cd=now+1200;damage(m,u,t,u.damage);if(u.range>5)ev(m,'shot',{source:u.id,target:t.id});}}
  else{u.target=null;const path=route(u.team,u.lane);if(dist(u,path[u.wp])<2)u.wp=Math.min(path.length-1,u.wp+1);walk(u,path[u.wp],u.speed,dt);}
 }
}
function snapshot(m){return{combat:m.combat,combatHost:m.combatHost,id:m.id,kind:m.kind,author:m.author,phase:m.phase,now:m.now,startAt:m.startAt,waves:m.waves,winner:m.winner,private:m.private,kills:{...m.kills},roster:Object.values(m.roster).map(p=>({id:p.id,kind:'champion',kitReady:!!p.kitReady,armor:p.armor||0,pm:p.pm,mm:p.mm,as:p.as,mana:p.mana,mmax:p.mmax,y:p.y||0,f:p.f||0,clip:p.clip||'',u:p.u||0,target:p.target||null,busy:!!p.kitBusy,name:p.name,hero:p.hero,team:p.team,x:p.x,z:p.z,hp:p.hp,max:p.max,level:p.level,gold:Math.floor(p.gold),kills:p.kills,deaths:p.deaths,assists:p.assists,dead:p.dead,respawnAt:p.respawnAt,connected:p.connected,bot:p.bot,state:p.state||'',range:p.range})),structures:Object.values(m.structures).map(s=>({...s,vulnerable:vulnerable(m,s)})),units:Object.values(m.units).map(u=>({id:u.id,kind:u.kind,model:u.model,team:u.team,lane:u.lane,x:u.x,z:u.z,hp:u.hp,max:u.max,r:u.r,f:u.f||0,target:u.target})),events:m.events.slice(-35)};}
return{WARMUP,WAVE_MS,SIZE,BASE,TERMINAL,PATHS,LANES,HEROS,profile,opposite,route,along,make,join,selectTeam,disconnect,move,attack,support,tick,snapshot,vulnerable,entity,damage,recall,stance,setKit,kitHit,defend,kitHeal,kitCost,botMotion,takeImpacts};
});
