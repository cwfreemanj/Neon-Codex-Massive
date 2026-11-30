/* Towers adapter for the EXISTING champion kit/actor engine. KITS callbacks create
 * the real attacks, projectiles, animations, summons, timers and sounds. */
const NCM_KITS=(()=>{
const O={actors:new Map(),current:null,pending:new Map(),updating:false,registered:null};
const raw={context:akCtx2,ability:useAbility,attack:startAttack,release:releaseAttack,kit:updKit,action:updAct,hurtPlayer,die,enemy:hurtEnemy,heal:healP,hit:hitE};
const privateLists=[...C6.ncmLists,...CORI.ncmLists,...C8.ncmLists];
const active=()=>typeof NCM_TOWERS!=='undefined'&&NCM_TOWERS.activeNow();
const game=()=>NCM_TOWERS;
const selfId=()=>game().online?NET.me&&NET.me.id:'local';
const host=()=>!game().online||(game().state?.combatHost||NET.host)===(NET.me&&NET.me.id);
const friendly=id=>{if(!id)return true;const a=game().state?.roster.find(p=>p.id===id),b=game().state?.roster.find(p=>p.id===owner());return!!(a&&b&&a.team===b.team);};
function isolate(lists,id){return lists.map(list=>{const other=list.filter(x=>(x.ncmOwner||selfId())!==id),owned=list.filter(x=>(x.ncmOwner||selfId())===id);list.splice(0,list.length,...owned);return{list,other};});}
function restore(lists){for(const{list,other}of lists)list.unshift(...other);}
function send(m){if(game().online)NET.send({t:'towers',...m});else{
 const g=game().local;if(m.op==='kit')NCMTowersEngine.setKit(g,m.id,m.stats);
 else if(m.op==='hit')NCMTowersEngine.kitHit(g,m.source,m.target,m.damage,m);
 else if(m.op==='defend')NCMTowersEngine.defend(g,selfId(),m.target,m.receipt,m.damage,m.affected);
 else if(m.op==='heal')NCMTowersEngine.kitHeal(g,m.id,m.amount);
 else if(m.op==='cost')NCMTowersEngine.kitCost(g,m.id,m.amount);
 else if(m.op==='bot_motion')NCMTowersEngine.botMotion(g,m.id,m);
 }}
function flush(){if(!active()||game().online)return;for(const hit of NCMTowersEngine.takeImpacts(game().local))impact(hit);}
function statsFromPlayer(){return{max:P.max,armor:P.armor||0,pm:P.pm,mm:P.mm,as:P.as,mana:P.mana||0,mmax:P.mmax||0,speed:6.5*(P.mv||1),range:(AKS[Hero.key]||{rng:2.7}).rng};}
function register(){const me=game().me();if(!me)return;const key=selfId()+':'+Hero.key;if(!me.kitReady&&(!O.lastRegister||TIME-O.lastRegister>1||O.registered!==key)){O.lastRegister=TIME;O.registered=key;send({op:'kit',id:selfId(),stats:game().storyStats||statsFromPlayer()});}}
function localTarget(){const me=game().me();if(!me)return null;let e=O.self;
 if(!e)e=O.self={ncmId:me.id,kind:'ncm_champion',tag:'minion',ncmSelf:true,pup:true,arm:0,sc:1,noDrop:true,st:'idle',kx:0,kz:0,ly:0,lvy:0,slowT:0,stun:0,flash:0,boss:false,aggro:true,rig:HR||{},g:heroG};
 Object.assign(e,{ncmId:me.id,x:P.x,y:P.y,z:P.z,f:P.face,h:P.h||1.9,r:P.r||.4,hp:P.hp,max:P.max,dead:!!P.dead,arm:P.armor||0,g:heroG,rig:HR||{}});return e;}
function targets(team){const out=[];for(const r of game().entities.values())if(r.d.team!==team&&r.d.hp>0&&!r.d.dead&&r.d.vulnerable!==false){r.e.dead=false;out.push(r.e);}const me=game().me();if(me&&me.team!==team&&!P.dead){const e=localTarget();if(e)out.push(e);}return out;}
function scope(a,fn){if(!a||!a.ncm)return raw.context(a,fn);if(O.current===a)return fn();
 const oldList=ENEM,oldOwner=O.current,savedKeys=Object.keys(P),keys=AKF.slice(),savedAlly=ALY.slice(),humanG=heroG,aim={...AIM,ray:{...AIM.ray}};
 const isolated=isolate([ENT,THR,...privateLists],a.id);
 ENEM=targets(a.team);O.current=a;ALY.length=0;
 for(const k of savedKeys)if(!AKF.includes(k))AKF.push(k);
 for(const k of AKF)if(!(k in a.ps))a.ps[k]=typeof P[k]==='number'?0:typeof P[k]==='boolean'?false:null;
 for(const [k,v] of Object.entries({pose:a.pose,cdMax:a.ps.cdMax||{},crit:0,ls:0,cdr:0,regen:0,mrate:a.K.mrate||0,mana:a.ps.mana,mmax:a.K.mana||0,armor:a.K.st.armor||0}))a.ps[k]=v;
 const hud=updateHud;updateHud=()=>{};heroG=a.g;AIM.on=false;AIM.ok=false;
 try{return raw.context(a,()=>{healP=raw.heal;return fn();});}finally{
  heroG=humanG;Object.assign(AIM,aim);restore(isolated);
  updateHud=hud;for(const k of Object.keys(P))if(!savedKeys.includes(k)){a.ps[k]=P[k];delete P[k];}
  AKF.splice(0,AKF.length,...keys);ALY.splice(0,ALY.length,...savedAlly);ENEM=oldList;O.current=oldOwner;
 }}
akCtx2=function(a,fn){return a&&a.ncm?scope(a,fn):raw.context(a,fn);};
function owner(){return O.current&&O.current.id||selfId();}
function runEffect(effect,fn){if(!active()||!effect||!effect.ncmOwner||effect.ncmOwner===selfId())return fn();const a=O.actors.get(effect.ncmOwner);if(a)return scope(a,()=>{const abort=ABORTING;try{if(a.hp<=0||a.down)ABORTING=true;return fn();}finally{ABORTING=abort;}});}
function split(array,dt,fn){if(!active()||O.updating)return fn(dt);const groups=new Map();for(const x of array.splice(0)){const id=x.ncmOwner||selfId();if(!groups.has(id))groups.set(id,[]);groups.get(id).push(x);}const kept=[];O.updating=true;
 try{for(const [id,list]of groups){array.push(...list);if(id===selfId())fn(dt);else{const a=O.actors.get(id);if(a&&a.hp>0&&!a.down)scope(a,()=>fn(dt));else for(const x of list){const g=x.g||x.m;if(g){g.parent&&g.parent.remove(g);HUB.disposeTree(g);}array.splice(0);}}kept.push(...array.splice(0));}}
 finally{array.push(...kept);O.updating=false;}}
for(const list of [FPR,FZ,FXL,ENT,THR,TMR,...privateLists]){const push=list.push;list.push=function(...items){if(active())for(const x of items)if(x&&typeof x==='object'&&!x.ncmOwner)x.ncmOwner=owner();return push.apply(this,items);};}
const kit2=updKit2;updKit2=function(dt){if(!active()||O.current)return kit2.apply(this,arguments);const saved=isolate(privateLists,selfId());try{return kit2.apply(this,arguments);}finally{restore(saved);}};
const psn=poison;poison=function(e,dps,T){const old=e&&e.pz&&e.pz.dps,r=psn.apply(this,arguments);if(active()&&e&&e.pz&&(!old||dps>=old))e.pz.ncmOwner=owner();return r;};
const burn=HZ.burnE;HZ.burnE=function(e,dps,T){const old=e&&e.brn&&e.brn.dps,r=burn.apply(this,arguments);if(active()&&e&&e.brn&&(!old||dps>=old))e.brn.ncmOwner=owner();return r;};
const freeze=HZ.freezeE;HZ.freezeE=function(e,t){const r=freeze.apply(this,arguments);if(active()&&e?.ncmId&&(e.ncmSelf||game().entities.get(e.ncmId)?.d.kind==='champion'))send({op:'hit',source:owner(),target:e.ncmId,damage:0,kb:0,status:{freeze:r}});return r;};
hitE=function(e,dmg,o){if(!active()||!e?.ncmId)return raw.hit.apply(this,arguments);const old=O.transaction,tx={packets:[]},before=e.stun||0;O.transaction=tx;
 try{return raw.hit.apply(this,arguments);}finally{O.transaction=old;if(dmg<=0&&(e.stun||0)>before)tx.packets.push({op:'hit',source:owner(),target:e.ncmId,damage:0,kb:o?.kb||0});for(const packet of tx.packets){packet.status={stun:(e.stun||0)>before?e.stun:0,slow:e.slowK||0,slowT:e.slowT||0,launch:o&&o.launch||0};send(packet);}}};
const player=updPlayer;updPlayer=function(dt){if(!active())return player.apply(this,arguments);const mv=P.mv;if(P.ncmSlowT>0){P.ncmSlowT=Math.max(0,P.ncmSlowT-dt);P.mv*=1-(P.ncmSlowK||0);}try{return player.apply(this,arguments);}finally{P.mv=mv;}};
function createActor(record){const d=record.d,K=KITS[d.hero];if(!K||!record.e.rig.body)return null;const ST=allyStats(d.hero,tierOf(S));
 const a={ncm:true,ally:true,id:d.id,team:d.team,hero:d.hero,name:K.name,K,g:record.g,R:record.e.rig,R0:ALR[d.hero]||ALR.starr,ST,x:d.x,z:d.z,y:RT.terr.H(d.x,d.z),f:d.f||0,vy:0,grounded:true,r:.5,h:record.e.h,hp:ST.hp,max:ST.hp,down:0,t:0,tgt:null,tgtT:0,flash:0,idx:0};
 akInit(a);a.ps.h=a.h;a.ps.mana=K.mana||0;a.ps.mmax=K.mana||0;a.ps.mrate=K.mrate||0;a.ps.pose=a.pose;a.ps.cdMax={};a.ps.parryCd=0;a.ps.cdr=0;O.actors.set(a.id,a);
 send({op:'kit',id:a.id,stats:{max:a.max,armor:K.st.armor,pm:a.pm,mm:a.mm,as:a.as0,mana:a.ps.mana,mmax:a.ps.mmax,speed:ST.spd,range:(AKS[a.hero]||{rng:2.7}).rng}});return a;}
function onState(){if(!active())return;register();for(const r of game().entities.values())if(r.d.bot){let a=O.actors.get(r.d.id);if(!a&&host())a=createActor(r);if(a){a.team=r.d.team;if(r.d.kitReady&&!O.pending.size){a.max=r.d.max;a.hp=r.d.hp;a.lastHP=a.hp;}a.down=r.d.dead?1:0;if(r.d.dead){a.act=null;a.ps.act=null;a.ps.dash=a.ps.leap=null;}else if(a.wasDead){a.x=r.d.x;a.z=r.d.z;a.y=RT.terr.H(a.x,a.z);a.ps.inv=1.5;a.ps.dead=0;r.e.x=r.e.tx=a.x;r.e.z=r.e.tz=a.z;akFade(a,1);}a.wasDead=!!r.d.dead;}}}
function tickActor(a,r,dt){if(!host()||a.down||a.hp<=0||game().state.phase!=='playing')return;
 const oldX=a.x,oldZ=a.z;const busy=!!(a.act||a.ps.dash||a.ps.leap||a.ps.drawing);
 if(!busy){a.x=r.e.x;a.z=r.e.z;if(a.grounded)a.y=RT.terr.H(a.x,a.z);}a.t+=dt;a.ps.comboT=Math.max(0,(a.ps.comboT||0)-dt);a.ps.inv=Math.max(0,(a.ps.inv||0)-dt);a.ps.roll=Math.max(0,(a.ps.roll||0)-dt);a.hurtT=Math.max(0,(a.hurtT||0)-dt);a.ps.stunT=Math.max(0,(a.ps.stunT||0)-dt);a.ps.stunImm=Math.max(0,(a.ps.stunImm||0)-dt);
 const list=targets(a.team);a.tgt=list.find(e=>e.ncmId===r.d.target)||list.filter(e=>Math.hypot(e.x-a.x,e.z-a.z)<(AKS[a.hero]?.rng||3)+12).sort((x,y)=>Math.hypot(x.x-a.x,x.z-a.z)-Math.hypot(y.x-a.x,y.z-a.z))[0]||null;
 if(a.tgt)a.f+=angd(a.f,FACE(a.tgt.x-a.x,a.tgt.z-a.z))*Math.min(1,dt*10);
 scope(a,()=>{const mute=['updAllies','updThralls','updEnts','updFox','updAim','updAct'];const keep={};for(const key of mute){keep[key]=window[key];window[key]=()=>{};}try{raw.kit(dt);EVA.tick(dt);if(P.frzT>0)P.frzT=Math.max(0,P.frzT-dt);}finally{for(const key of mute)window[key]=keep[key];}});
 a.act=a.ps.act||a.act;a.gcd=Math.max(0,(a.gcd||0)-dt);a.bgcd=Math.max(0,(a.bgcd||0)-dt);
 if(!a.act&&!a.ps.dash&&!a.ps.leap&&a.tgt){const c=scope(a,()=>akCtx(a,a.tgt)),priorities=AKAI[a.hero]||a.K.ab.map(ab=>[ab.id,c=>c.g<12]);c.pm=c.me;let chosen=-1;
  if(a.gcd<=0)for(const [id,cond] of priorities){const i=a.K.ab.findIndex(ab=>ab.id===id),ab=a.K.ab[i];if(i<0||(a.pcd[id]||0)>0||(ab.mp||0)>a.ps.mana)continue;if(cond(c)){chosen=i;break;}}
  if(chosen>=0){scope(a,()=>raw.ability(chosen));a.act=a.ps.act;a.gcd=.25;}
  if(!a.act&&a.bgcd<=0&&c.g<=(AKS[a.hero]||{rng:2.7}).rng){scope(a,()=>{if(a.K.bow){if(!P.drawing)raw.attack();else if(P.drawT>=.55)raw.release();}else raw.attack();});a.act=a.ps.act;a.bgcd=.06;}
 }
 if(a.ps.drawing&&a.ps.drawT>=.55){scope(a,()=>raw.release());a.act=a.ps.act;}
 scope(a,()=>{const mouse=K.mouse;K.mouse=false;try{raw.action(dt);}finally{K.mouse=mouse;}});a.act=a.ps.act;akMotion(a,dt);
 if(!a.grounded||a.ps.dash||a.ps.leap||Math.abs(a.ps.vx||0)+Math.abs(a.ps.vz||0)+Math.abs(a.kx||0)+Math.abs(a.kz||0)>.01)moveActor(a,(a.ps.vx+a.kx)*dt,(a.ps.vz+a.kz)*dt,dt,false);
 a.kx*=Math.exp(-dt*9);a.kz*=Math.exp(-dt*9);
 a.g.position.set(a.x,a.y,a.z);a.g.rotation.y=a.f;akAnim(a,dt,Math.min(9,Math.hypot(a.x-oldX,a.z-oldZ)/Math.max(dt,.001)));
 r.e.x=a.x;r.e.z=a.z;r.e.y=a.y;r.e.f=a.f;
 if(a.hero==='fenn')scope(a,()=>updFox(dt,true));
 a.motionT=(a.motionT||0)+dt;if(a.motionT>=.1){a.motionT=0;send({op:'bot_motion',id:a.id,x:a.x,y:a.y,z:a.z,f:a.f,busy:!!(a.act||a.ps.dash||a.ps.leap||a.ps.drawing||a.ps.stunT>0),clip:a.act?.clip||'',u:a.act?a.act.t/a.act.d:0});}
}
function syncHealth(id,hp,last){const delta=hp-(last??hp);if(Math.abs(delta)>.00001)send({op:delta>0?'heal':'cost',id,amount:Math.abs(delta)});}
function tick(dt){if(!active())return;for(const[id,at]of O.pending)if(Date.now()-at>8000)O.pending.delete(id);const me=game().me();if(me&&!P.dead)syncHealth(selfId(),P.hp,game().lastHP);game().lastHP=P.hp;
 for(const r of game().entities.values()){const a=O.actors.get(r.d.id);if(a){tickActor(a,r,dt);if(!a.down)syncHealth(a.id,a.hp,a.lastHP);a.lastHP=a.hp;}}flush();game().lastHP=P.hp;}
function hit(e,dmg,dx,dz,kb,crit){if(!active()||!e||!e.ncmId||!Number.isFinite(dmg)||dmg<=0)return false;
 const r=game().entities.get(e.ncmId),source=owner();if(ABORTING||O.current&&(O.current.down||O.current.hp<=0)||r&&r.d.vulnerable===false)return true;
 let amount=dmg;
 if(!e.ncmSelf&&r?.d.kind!=='champion'){
  const before=e.hp;raw.enemy(e,dmg,dx,dz,kb,crit);amount=Math.max(0,before-e.hp);e.hp=before;
 }
 if(amount>0){const packet={op:'hit',source,target:e.ncmId,damage:amount,kb:kb||0,unblock:false};if(O.transaction)O.transaction.packets.push(packet);else{packet.status={slow:e.slowK||0,slowT:e.slowT||0};send(packet);}}return true;
}
function feedback(event){const id=event.source,a=O.actors.get(id);if(id!==selfId()&&!a)return;const record=game().entities.get(event.target),e=record&&record.e;if(!e)return;
 const run=()=>{const before=P.hp;if(event.type==='hit'&&record.d.kind==='champion'&&P.ls>0&&!P.dead)raw.heal(Math.min(P.max-P.hp,event.d*P.ls));
  if(event.type==='kill'){onKillSoul(e);CORI.killPassive(!!(e.brn&&e.brn.T>0));}
  if(P.hp>before){send({op:'heal',id,amount:P.hp-before});if(a)a.lastHP=P.hp;else game().lastHP=P.hp;}
 };if(a)scope(a,run);else run();}
function impact(hit){if(!active()||!hit||O.pending.has(hit.id))return;const local=hit.target===selfId(),a=O.actors.get(hit.target);if(!local&&(!a||!host()))return;O.pending.set(hit.id,Date.now());
 let damage=0,affected=false;
 const apply=()=>{const h=P.hp,T=TGT;TGT=null;try{const st=hit.status||{};if(hit.raw>0)raw.hurtPlayer(hit.raw,hit.sx,hit.sz,hit.kb,hit.unblock);damage=Math.max(0,h-P.hp);affected=damage>0;
  if(st.freeze){if(O.current){if(!P.dead&&!P.inv&&!P.roll){DIFF.stagger(st.freeze);P.frzT=st.freeze;affected=true;}}else affected=HZ.freezeP(st.freeze)||affected;}
  if(hit.raw===0&&st.stun&&!P.dead&&!P.inv&&!P.roll)affected=true;
  if(affected){if(st.stun&&DIFF.stagger)DIFF.stagger(st.stun);if(st.slowT){P.ncmSlowK=st.slow||0;P.ncmSlowT=st.slowT;}if(st.launch){P.vy=Math.max(P.vy||0,st.launch);P.grounded=false;}}
 }finally{TGT=T;}};
 if(local){apply();game().lastHP=P.hp;}else{scope(a,apply);a.act=a.ps.act;a.hurtT=a.ps.hurtT;a.lastHP=a.hp;}
 send({op:'defend',target:hit.target,receipt:hit.id,damage,affected});if(!game().online)O.pending.delete(hit.id);
}
const die0=die;die=function(){if(O.current&&O.current.ncm){P.dead=1;P.hp=0;return;}return die0.apply(this,arguments);};
const bump=CDX.bump;CDX.bump=function(){if(O.current&&O.current.ncm)return;return bump.apply(this,arguments);};
NET.on_('welcome',()=>O.pending.clear());
NET.on_('msg:towers_impact',m=>impact(m.impact));NET.on_('msg:towers_defended',m=>O.pending.delete(m.receipt));
function removeActor(id){const a=O.actors.get(id);if(a)try{akKill(a);}catch(e){}O.actors.delete(id);}
function reset(){for(const id of O.actors.keys())removeActor(id);O.actors.clear();O.pending.clear();O.self=null;O.registered=null;O.lastRegister=0;}
return{actors:O.actors,raw,scope,onState,tick,hit,impact,feedback,send,flush,split,runEffect,register,statsFromPlayer,reset,removeActor,host,active,owner,friendly,currentActor:()=>O.current,invalidate:()=>{O.registered=null;O.lastRegister=0;},hasActor:a=>O.actors.get(a.id)===a&&a.hp>0&&!a.down,pending:O.pending};
})();
