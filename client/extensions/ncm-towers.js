/* NCM Towers presentation. The same engine runs on the server, or locally in Campaign.
 * Existing weapons/abilities hit enemy proxies; only the engine may change match HP.
 * Story NPC companions and co-op host simulation never control these match actors. */
const NCM_TOWERS=(()=>{
const E=NCMTowersEngine,O={active:false,online:false,state:null,local:null,entities:new Map(),lastEvent:0,lastSnapshot:0,castSlot:-1,castUntil:0};
const ID='ncm-towers',col=t=>t==='blue'?0x45baff:t==='red'?0xff526c:0xffd064,css=t=>'#'+col(t).toString(16).padStart(6,'0');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const active=()=>O.active&&S&&S.id===ID,me=()=>O.state&&O.state.roster.find(x=>x.id===(O.online?NET.me&&NET.me.id:'local'));
function lineDistance(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a.x-dx*k,z-a.z-dz*k);}
function pathDistance(x,z){let d=1e6;for(const path of E.PATHS)for(let i=1;i<path.length;i++)d=Math.min(d,lineDistance(x,z,path[i-1],path[i]));return d;}
function mat(c,em){return new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.65,metalness:.25,emissive:em?c:0,emissiveIntensity:em?.6:0});}
function structure(s){const g=new THREE.Group(),stone=mat(s.team==='red'?0x392d40:0x293d57),metal=mat(col(s.team)),glow=mat(col(s.team),true);
 const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
 if(s.kind==='nexus'){
  add(new THREE.CylinderGeometry(3.5,4,.6,10),stone,0,.3,0);add(new THREE.CylinderGeometry(2.2,2.7,1.1,8),metal,0,1.1,0);
  const core=add(new THREE.OctahedronGeometry(2,0),glow,0,3.6,0);core.scale.set(.8,1.5,.8);core.userData.anim=(o,t)=>{o.rotation.y=t*.5;o.position.y=3.6+Math.sin(t*2)*.15;};
  for(let i=0;i<3;i++){const ring=add(new THREE.TorusGeometry(2.5+i*.3,.05,6,40),glow,0,2.6+i*.6,0);ring.rotation.x=Math.PI/2;ring.userData.noOutline=1;}
 }else if(s.kind==='inhibitor'){
  add(new THREE.CylinderGeometry(1.8,2.2,.5,8),stone,0,.25,0);const core=add(new THREE.OctahedronGeometry(1.1,0),glow,0,1.5,0);core.scale.y=1.4;core.userData.anim=(o,t)=>{o.rotation.y=t;};
 }else{
  add(new THREE.CylinderGeometry(1.6,2,.6,8),stone,0,.3,0);add(new THREE.CylinderGeometry(.85,1.3,3.8,8),stone,0,2.4,0);add(new THREE.CylinderGeometry(1.4,1.1,.5,8),metal,0,4.4,0);
  const core=add(new THREE.OctahedronGeometry(.65,0),glow,0,5.2,0);core.userData.anim=(o,t)=>{o.rotation.y=t*.9;};
  for(let i=0;i<4;i++){const a=i*Math.PI/2;add(new THREE.BoxGeometry(.3,.8,.3),metal,Math.cos(a)*1.1,4.9,Math.sin(a)*1.1);}
 }
 return g;
}
function terminalModel(){const g=structure({kind:'inhibitor',team:'blue'});const other=new THREE.Mesh(new THREE.OctahedronGeometry(.55),mat(col('red'),true));other.position.set(1,2,0);g.add(other);return g;}
HUB.def('ncm_terminal','Town','Towers team terminal','Choose your Red or Blue team for NCM Towers.',terminalModel,{col:[]});
O.ensureMap=function(){
 if(DB.scenes[ID]&&DB.scenes[ID].ncmVersion===1)return DB.scenes[ID];
 const sc=mkScene({id:ID,name:'NCM Towers',type:'dungeon',theme:'codex',mood:'dawn',ground:'grass',w:192,d:200,tier:1,ncmVersion:1,gen:true,load:'all',spawn:{x:0,z:87,r:Math.PI},fog:.25,fx:{fireflies:0,dust:0,mist:0,leaves:0,snow:0,ash:0},desc:'NCM official template — three lanes, jungle camps and Red vs Blue nexus siege.'});
 flatTerrain(sc,(x,z)=>{const path=pathDistance(x,z),base=Math.min(Math.hypot(x+68,z-60),Math.hypot(x-68,z+60));return{h:0,p:base<13||path<4.5||Math.hypot(x,z-86)<9?1:Math.sin(x*.12)*Math.cos(z*.1)>.1?2:3};});
 sc.objs.push(newObj('ncm_terminal',0,83),newObj('portalS',0,93,{r:Math.PI,d:{label:'RETURN TO HUB',target:'hub'}}));
 const random=rngS(883711);for(let i=0;i<165;i++){const x=(random()-.5)*166,z=(random()-.5)*145;
  if([{x:-32,z:18},{x:32,z:-18},{x:-30,z:-25},{x:30,z:25}].some(p=>Math.hypot(x-p.x,z-p.z)<7))continue;
  if(pathDistance(x,z)<8||Math.min(Math.hypot(x+68,z-60),Math.hypot(x-68,z+60))<16||Math.hypot(x,z-85)<14)continue;
  const k=i%8===0?'crystals':i%5===0?'rocks':i%3===0?'bush':'tree';sc.objs.push(newObj(k,x,z,{s:k==='tree'?.7+random()*.5:.6+random()*.7,r:random()*6.28}));}
 for(const b of Object.values(E.BASE)){sc.objs.push(newObj('brazier',b.x-9,b.z),newObj('brazier',b.x+9,b.z));}
 DB.scenes[ID]=sc;if(!DB.order.includes(ID))DB.order.push(ID);return sc;
};
O.atlasCard=()=>`<div class="ncm-template"><div class="ncm-template-map">${mapSvg()}</div><div><small>OFFICIAL TEMPLATE · AUTHOR NCM</small><h2>NCM Towers</h2><p>Choose Red or Blue, push three lanes with your minions, clear the towers and inhibitors, and destroy the enemy nexus. Explore the jungle for match gold and XP.</p><p class="mu">Party ready check · Private party instances · Open solo lobbies · 60-second warm-up · Solo AI champion · No lobby player cap</p><button class="pb" data-a="towers">▶ Play NCM Towers</button><p class="mu">Campaign runs a local match. Multiplayer joins the live matchmaker.</p></div></div>`;
function mapSvg(){const path=p=>p.map((v,i)=>(i?'L':'M')+(v.x+96)+','+(v.z+100)).join(' ');return `<svg viewBox="0 0 192 200" aria-label="Three lanes between the Red and Blue nexus"><rect width="192" height="200" rx="12" fill="#102326"/>${E.PATHS.map(p=>`<path d="${path(p)}" fill="none" stroke="#a39172" stroke-width="5"/>`).join('')}<circle cx="28" cy="160" r="8" fill="${css('blue')}"/><circle cx="164" cy="40" r="8" fill="${css('red')}"/><text x="48" y="29" fill="#b9e2cf" font-size="11">NCM TOWERS</text></svg>`;}
O.join=function(){
 if(NET.mp()){
  if(!NET.authed){NET.ensure(true);toast('Connect to Multiplayer, then choose NCM Towers in the Atlas.','bad');return;}
  if(NET.party&&NET.party.leader!==NET.me.id){toast('The party leader starts the NCM Towers ready check.','bad');return;}
  O.ensureMap();NET.send({t:'towers',op:'join'});return;
 }
 O.ensureMap();O.online=false;O.local=E.make('local-'+Date.now(),Date.now());E.join(O.local,'local',Hero.key,KITS[Hero.key].name,Date.now());O.active=true;O.lastEvent=0;O.state=E.snapshot(O.local);NET.inst=null;enterMap();
};
function enterMap(){
 try{ATLAS.close();NETUI.close('ntteam');}catch(e){}
 O.savedStats={max:P.max,armor:P.armor,pm:P.pm,mm:P.mm,mv:P.mv,as:P.as};
 if(MODE!=='play')setMode('play');O.loading=true;try{loadScene(ID,{});}finally{O.loading=false;}window.__pause=false;O.lastSnapshot=performance.now();
 setTimeout(()=>{if(active()&&!me()?.team)O.openTerminal();},500);
 titleCard('NCM OFFICIAL TEMPLATE','NCM Towers','Choose your team · Minions march exactly one minute after entry');
}
NET.on_('msg:towers_enter',m=>{
 const same=active()&&O.online&&O.matchId===m.inst;O.online=true;O.active=true;O.matchId=m.inst;NET.inst={key:m.inst,scene:ID};O.ensureMap();
 if(!same){O.state=null;O.lastEvent=0;enterMap();}
});
NET.on_('msg:towers_state',m=>{if(!O.online||!O.active||!m.state||m.state.id!==O.matchId)return;receive(m.state);});
NET.on_('msg:towers_warp',m=>{if(active())warp(m.x,m.z);});
NET.on_('welcome',()=>{if(O.online&&active()&&O.matchId){NET.inst={key:O.matchId,scene:ID};NET.send({t:'join',scene:ID,inst:O.matchId});}});
function warp(x,z){P.x=x;P.z=z;P.y=RT.terr.H(x,z)+.12;P.vx=P.vz=P.kx=P.kz=0;P.vy=0;P.safe={x,y:P.y,z};if(heroG)heroG.position.set(P.x,P.y,P.z);}
function choose(team){if(!active())return;if(O.online)NET.send({t:'towers',op:'team',team});else if(E.selectTeam(O.local,'local',team)){receive(E.snapshot(O.local));warp(E.BASE[team].x,E.BASE[team].z);}NETUI.close('ntteam');window.__pause=false;}
const teamPanel=NETUI.mk('ntteam','NCM TOWERS · TEAM TERMINAL',true);
if(NETUI.panels&&!NETUI.panels.includes('ntteam'))NETUI.panels.push('ntteam');
O.openTerminal=function(){if(!active())return;const s=O.state,p=me(),left=s?Math.max(0,Math.ceil((s.startAt-s.now)/1000)):60;teamPanel.querySelector('.nb').innerHTML=`<p>Choose a side. You will teleport to that team's nexus, which becomes your respawn point for this match.</p><div class="ncm-team-choices">${['blue','red'].map(t=>`<button class="pb" style="border-color:${css(t)};color:${css(t)}" data-nt-team="${t}" ${s&&s.phase!=='waiting'?'disabled':''}>${t.toUpperCase()} TEAM · ${s?s.roster.filter(p=>p.team===t).length:0}</button>`).join('')}</div><p class="mu">${s&&s.phase!=='waiting'?'Team selection is locked for this match.':left+' seconds until minions march. Players remain inside their spawn area during warm-up.'}</p><p>${p&&p.team?'Your team: '+p.team.toUpperCase():''}</p><button class="pb ghost" data-nt-exit>Return to Hub</button>`;NETUI.open('ntteam');};
teamPanel.addEventListener('click',e=>{const t=e.target.closest('[data-nt-team]');if(t)choose(t.dataset.ntTeam);if(e.target.closest('[data-nt-exit]'))O.exit();});
const hud=document.createElement('div');hud.id='ncm-towers-hud';hud.innerHTML='<div class="nt-head"></div><canvas width="192" height="200"></canvas><div class="nt-roster"></div><div class="nt-actions"><button data-nt-terminal>Team terminal</button><button data-nt-recall>Recall · 5s</button><button data-nt-exit>Exit match</button></div>';document.body.appendChild(hud);
hud.addEventListener('click',e=>{if(e.target.closest('[data-nt-terminal]'))O.openTerminal();if(e.target.closest('[data-nt-exit]'))O.exit();if(e.target.closest('[data-nt-recall]'))recall();});
function recall(){const p=me();if(!p||!p.team||p.dead)return;O.recall={at:Date.now(),x:P.x,z:P.z,hp:p.hp};if(O.online)NET.send({t:'towers',op:'recall_begin'});else E.recall(O.local,'local');toast('Recalling… remain still and avoid damage for 5 seconds.');}
function setup(){
 O.entities.clear();O.effects=[];hud.classList.add('on');O.paintedAt=0;PS.cp=null;
 // Fountain rings show the protected team spawn; return portal stays at the staging terminal.
 for(const team of ['blue','red']){const b=E.BASE[team],ring=new THREE.Mesh(new THREE.RingGeometry(7.8,8,64),new THREE.MeshBasicMaterial({color:col(team),side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(b.x,.08,b.z);RT.root.add(ring);}
 if(O.state)receive(O.state);
}
const bp=beginPlay;beginPlay=function(){const r=bp.apply(this,arguments);if(S&&S.id===ID){O.active=true;setup();}return r;};
const ep=endPlay;endPlay=function(){const was=active();const r=ep.apply(this,arguments);if(was&&!O.loading){O.active=false;O.state=null;O.local=null;O.entities.clear();hud.classList.remove('on');NETUI.close('ntteam');O.recall=null;if(O.savedStats)Object.assign(P,O.savedStats);applyKit();}return r;};
O.exit=function(){if(!active())return;NETUI.close('ntteam');window.__pause=false;NET.inst=null;travel('hub');};
const tr=travel;travel=function(id){if(active()&&id!==ID){NET.inst=null;O.online&&NET.send({t:'join',scene:'hub'});}return tr.apply(this,arguments);};
const si=storyInteract;storyInteract=function(cand){si.apply(this,arguments);if(active()){const o=S.objs.find(o=>o.k==='ncm_terminal');if(o)cand('bld',o,5,'Choose a <b>Red or Blue</b> team',O.openTerminal);}};
EDEF.ncm_champion={hp:850,r:.6,h:1.9,hc:0xff526c};EDEF.ncm_structure={hp:1500,r:1.6,h:5.6,hc:0xff526c,heavy:1};
function label(text,color){const c=document.createElement('canvas');c.width=320;c.height=72;const x=c.getContext('2d');x.textAlign='center';x.font='bold 23px system-ui';x.strokeStyle='#030713';x.lineWidth=5;x.strokeText(text,160,28);x.fillStyle=color;x.fillText(text,160,28);const tex=new THREE.CanvasTexture(c);tex.minFilter=THREE.LinearFilter;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,depthWrite:false}));sp.scale.set(3.8,.85,1);sp.userData.cv=c;sp.renderOrder=22;sp.userData.noOutline=1;return sp;}
function makeActor(d){let g,kind;
 if(d.kind==='champion'){g=buildChar(d.hero,palFor(d.hero));kind='ncm_champion';try{poseApply(g.userData.rig,Object.assign(PZ(),STANCE[d.hero]||{}));}catch(e){}}
 else if(['tower','guard','nexus','inhibitor'].includes(d.kind)){g=structure(d);kind='ncm_structure';}
 else{kind=d.model||'mutant';g=makeObj({id:d.id,k:kind,c:null,d:{}},RT.M);}
 if(!g)return null;EG.add(g);const e={ncmId:d.id,kind,g,rig:g.userData.rig||{},anims:HUB.collect(g),x:d.x,z:d.z,y:0,tx:d.x,tz:d.z,f:0,tf:0,h:d.kind==='champion'?1.9:kind==='ncm_structure'?(d.kind==='nexus'?6:5.8):(EDEF[kind]?.h||1.8),r:d.r||(d.kind==='nexus'?3.2:kind==='ncm_structure'?1.7:.5),hp:d.hp,max:d.max,hc:col(d.team),arm:0,flash:0,dead:false,noDrop:true,noBlock:kind==='ncm_structure',st:'idle',t:0,sc:g.scale.x,spd:0,spd0:4,kx:0,kz:0,ly:0,lvy:0,stun:0,slowT:0,home:{x:d.x,z:d.z},by0:0,tag:'minion',boss:false,bob:0};
 const title=d.kind==='champion'?(d.name||KITS[d.hero]?.name||d.hero):d.kind==='minion'?d.model==='archer'?'Caster minion':'Lane minion':d.kind==='jungle'?'Jungle guardian':d.kind==='tower'?E.LANES[d.lane]+' tower':d.kind;
 const tag=label(title.toUpperCase(),css(d.team));tag.position.y=e.h+.7;g.add(tag);const ring=new THREE.Mesh(new THREE.RingGeometry(e.r+.15,e.r+.25,22),new THREE.MeshBasicMaterial({color:col(d.team),side:THREE.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);
 return{e,g,d,tag,ring,anims:e.anims,pose:d.kind==='champion'?Object.assign(PZ(),STANCE[d.hero]||{}):null};
}
function refreshProxy(r){const d=r.d,p=me(),enemy=!!(p&&p.team&&d.team!==p.team),should=enemy&&d.hp>0&&!(d.kind==='champion'&&d.dead);const i=ENEM.indexOf(r.e);if(should&&i<0)ENEM.push(r.e);else if(!should&&i>=0)ENEM.splice(i,1);r.e.dead=!should;r.e.hp=d.hp;r.e.max=d.max;r.e.noBar=true;}
function removeActor(id){const r=O.entities.get(id);if(!r)return;const i=ENEM.indexOf(r.e);if(i>=0)ENEM.splice(i,1);r.g.parent&&r.g.parent.remove(r.g);HUB.disposeTree(r.g);O.entities.delete(id);}
function receive(s){
 if(!active())return;O.state=s;O.lastSnapshot=performance.now();const p=me();if(!p)return;
 if(p.team!==O.team){O.team=p.team;if(p.team){warp(p.x,p.z);PS.cp={...E.BASE[p.team]};}}
 const oldHp=P.hp;P.max=p.max;P.armor=0;P.hp=p.hp;if(p.dead&&!P.dead){die();}else if(!p.dead&&P.dead){P.dead=0;document.getElementById('death').classList.remove('on');warp(p.x,p.z);P.inv=1.5;}
 if(p.hp<oldHp&&!p.dead)dmgNum(P.x,P.y+2,P.z,Math.round(oldHp-p.hp),'me');
 if(Math.hypot(P.x-p.x,P.z-p.z)>8)warp(p.x,p.z);
 const data=[...s.structures,...s.units,...s.roster.filter(x=>x.id!==p.id)],seen=new Set();
 for(const d of data){if(d.kind==='champion'&&d.connected===false)continue;seen.add(d.id);let r=O.entities.get(d.id);if(!r){r=makeActor(d);if(!r)continue;O.entities.set(d.id,r);}r.d=d;r.e.tx=d.x;r.e.tz=d.z;r.e.tf=d.f||r.e.tf;refreshProxy(r);
  r.g.visible=d.hp>0&&!d.dead;if(d.kind==='tower'||d.kind==='guard'||d.kind==='nexus'||d.kind==='inhibitor'){r.g.visible=true;r.g.scale.y=d.hp>0?1:.12;r.ring.material.opacity=d.vulnerable?.9:.25;}
  const bucket=Math.ceil(d.hp/d.max*30),key=bucket+'|'+d.vulnerable;if(r.labelKey!==key){r.labelKey=key;const ctx=r.tag.userData.cv.getContext('2d');ctx.clearRect(35,39,250,18);ctx.fillStyle='#181521';ctx.fillRect(35,41,250,10);ctx.fillStyle=css(d.team);ctx.fillRect(35,41,250*Math.max(0,d.hp/d.max),10);if(d.vulnerable===false&&d.hp>0){ctx.fillStyle='#ded6ba';ctx.fillText('SHIELDED',160,70);}else ctx.clearRect(0,56,320,16);r.tag.material.map.needsUpdate=true;}
 }
 for(const id of O.entities.keys())if(!seen.has(id))removeActor(id);
 for(const event of s.events||[])if(event.n>O.lastEvent){O.lastEvent=event.n;eventFx(event);}
 updateHud(true);renderHud();
}
function point(id){const r=O.entities.get(id);if(r)return{x:r.e.x,y:r.e.h*.6,z:r.e.z};const p=me();return p&&p.id===id?{x:P.x,y:1.2,z:P.z}:null;}
function eventFx(event){
 if(event.type==='start'){titleCard('MATCH STARTED','Minions are marching','Destroy a lane’s defenses, then the enemy nexus');NETUI.close('ntteam');window.__pause=false;}
 if(event.type==='victory'){const p=me(),won=p&&p.team===event.team;titleCard(won?'VICTORY':'DEFEAT',event.team.toUpperCase()+' TEAM WINS','The nexus has fallen');renderResult();}
 if(event.type==='shot'){const a=point(event.source),b=point(event.target);if(a&&b){const orb=new THREE.Mesh(new THREE.SphereGeometry(.18,7,5),new THREE.MeshBasicMaterial({color:col(O.entities.get(event.source)?.d.team)}));orb.position.set(a.x,a.y,a.z);RT.root.add(orb);O.effects.push({g:orb,a,b,t:0,T:.3});}}
 if(event.type==='hit'){const b=point(event.target);if(b&&Math.hypot(P.x-b.x,P.z-b.z)<38){dmgNum(b.x,b.y+1,b.z,event.d,event.target===me()?.id?'me':'');sparks.emit(b.x,b.y,b.z,col(O.entities.get(event.source)?.d.team),4,3,.18,.25,-2);}}
 if(event.type==='kill'){const b=point(event.target);if(b)sparks.ring(b.x,.2,b.z,col(event.team),18,6,.25,.5);}
}
function renderResult(){const s=O.state,p=me();if(!s||!p)return;const box=document.createElement('div');box.className='nt-result';box.innerHTML=`<div><h1>${s.winner===p.team?'VICTORY':'DEFEAT'}</h1><h2>${s.winner.toUpperCase()} team destroyed the nexus</h2><p>${p.kills} kills · ${p.deaths} deaths · ${p.assists} assists · Level ${p.level}</p><p>Match gold and levels belong to this match.</p><button class="pb" data-nt-done>Return to Hub</button></div>`;box.querySelector('button').onclick=()=>{box.remove();O.exit();};document.body.appendChild(box);O.result=box;}
function renderHud(){const s=O.state,p=me();if(!s||!p)return;const left=Math.max(0,Math.ceil((s.startAt-s.now)/1000));hud.querySelector('.nt-head').innerHTML=`<b>NCM TOWERS</b><strong style="color:${css(p.team)}">${p.team?p.team.toUpperCase()+' TEAM':'CHOOSE A TEAM'}</strong><span>${s.phase==='waiting'?'Minions march in '+left+'s':s.phase==='ended'?'Match complete':'Wave '+s.waves+' · '+s.kills.blue+' : '+s.kills.red}</span><small>Lv ${p.level} · ${Math.floor(p.gold)} gold · ${p.kills}/${p.deaths}/${p.assists}${p.dead?' · Respawn '+Math.max(0,Math.ceil((p.respawnAt-s.now)/1000))+'s':''}${O.online&&!NET.authed?' · RECONNECTING':''}</small>`;
 hud.querySelector('[data-nt-terminal]').hidden=s.phase!=='waiting';
 hud.querySelector('.nt-roster').innerHTML=s.roster.map(x=>`<span style="border-color:${css(x.team)};color:${css(x.team)}">${x.bot?'AI ':''}${esc(x.name)} ${x.dead?'☠':''}</span>`).join('');
 const c=hud.querySelector('canvas'),ctx=c.getContext('2d');ctx.fillStyle='#102326';ctx.fillRect(0,0,192,200);ctx.strokeStyle='#8e8067';ctx.lineWidth=4;for(const path of E.PATHS){ctx.beginPath();path.forEach((v,i)=>{i?ctx.lineTo(v.x+96,v.z+100):ctx.moveTo(v.x+96,v.z+100)});ctx.stroke();}
 for(const d of [...s.structures,...s.units,...s.roster]){if(d.hp<=0||d.dead)continue;ctx.fillStyle=d.id===p.id?'#ffffff':css(d.team);const r=d.kind==='nexus'?4:d.kind==='champion'?3:d.kind==='minion'?1.4:2;ctx.beginPath();ctx.arc(d.x+96,d.z+100,r,0,Math.PI*2);ctx.fill();}
}
const up=updatePlay;updatePlay=function(dt){const r=up.apply(this,arguments);if(active())frame(dt);return r;};
setInterval(()=>{if(active()&&O.local){E.move(O.local,'local',P.x,P.z,Date.now());E.stance(O.local,'local',(P.roll>0?1:0)|(P.block?2:0));E.tick(O.local,Date.now());receive(E.snapshot(O.local));}},100);
function frame(dt){const p=me();
 if(!p)return;
 if(O.state.phase==='waiting'){const b=p.team?E.BASE[p.team]:E.TERMINAL,range=p.team?8:7,dx=P.x-b.x,dz=P.z-b.z,d=Math.hypot(dx,dz);if(d>range)warp(b.x+dx/d*range,b.z+dz/d*range);}
 if(O.state.phase==='ended'){P.vx=P.vz=0;}
 if(O.recall){const r=O.recall;if(Math.hypot(P.x-r.x,P.z-r.z)>1||p.hp<r.hp||p.dead){O.recall=null;toast('Recall interrupted.','bad');}else if(Date.now()-r.at>=5000){O.recall=null;if(!O.online)warp(O.local.roster.local.x,O.local.roster.local.z); }}
 for(const r of O.entities.values()){
  const e=r.e,dx=e.tx-e.x,dz=e.tz-e.z,k=Math.min(1,dt*12),spd=Math.hypot(dx,dz)*10;e.x+=dx*k;e.z+=dz*k;e.y=RT.terr.H(e.x,e.z);e.t+=dt;
  if(Math.hypot(dx,dz)>.04)e.f=Math.atan2(dx,dz);e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;
  if(r.d.kind==='champion'){try{const remote=O.online&&NET.remote.get(r.d.id),a=remote&&remote.k,clip=a&&((HUB.CLX[r.d.hero]&&HUB.CLX[r.d.hero][a])||HUB.CL[a]);const atk=r.d.state==='combat'&&Math.sin(TIME*6)>.4;const pose=clip?sampleClip(clip,remote.u,STANCE[r.d.hero]||PZ()):atk?sampleClip(HUB.CL.slash||HUB.CL.hurt,(TIME*1.5)%1,STANCE[r.d.hero]||PZ()):locoPose(r.d.hero,STANCE[r.d.hero]||PZ(),TIME*6,Math.min(1,spd/5),false,0,TIME);poseApply(e.rig,pose);}catch(x){}}
  else if(r.d.kind==='minion'||r.d.kind==='jungle'){try{walkAnim(e,dt,Math.min(spd,6));}catch(x){}}
  HUB.tick(r.anims,TIME);const isBuilding=['tower','guard','nexus','inhibitor'].includes(r.d.kind);r.g.visible=isBuilding||r.d.hp>0&&!r.d.dead&&Math.hypot(e.x-P.x,e.z-P.z)<85;
 }
 for(const r of NET.remote.values()){if(r.g)r.g.visible=false;if(r.tag)r.tag.visible=false;}
 for(let i=O.effects.length-1;i>=0;i--){const f=O.effects[i];f.t+=dt;const k=Math.min(1,f.t/f.T);f.g.position.set(f.a.x+(f.b.x-f.a.x)*k,f.a.y+(f.b.y-f.a.y)*k,f.a.z+(f.b.z-f.a.z)*k);if(k>=1){RT.root.remove(f.g);HUB.disposeTree(f.g);O.effects.splice(i,1);}}
 O.hudT=(O.hudT||0)+dt;if(O.hudT>.5){O.hudT=0;renderHud();}
}
// Existing enemy update never simulates proxies or removes their authoritative HP.
const ue=updEnemies;updEnemies=function(dt){if(!active())return ue.apply(this,arguments);};
const he=hurtEnemy;hurtEnemy=function(e,dmg){if(active()&&e&&e.ncmId){const p=me();if(!p||!p.team||O.state.phase!=='playing'||dmg<=0)return;const r=O.entities.get(e.ncmId);if(r?.d.vulnerable===false){if(!O.shieldT||TIME-O.shieldT>1){O.shieldT=TIME;toast('Destroy the lane defenses in order to break this shield.');}return;}
 const slot=O.castUntil>TIME?O.castSlot:-1;
 if(O.online)NET.send({t:'towers',op:'attack',target:e.ncmId,slot});else E.attack(O.local,'local',e.ncmId,slot);e.flash=.1;return;}
 return he.apply(this,arguments);};
const ke=killEnemy;killEnemy=function(e){if(e&&e.ncmId)return;return ke.apply(this,arguments);};
const hp=hurtPlayer;hurtPlayer=function(){if(active())return false;return hp.apply(this,arguments);};
const rs=respawn;respawn=function(){if(active())return;return rs.apply(this,arguments);};
const ab=useAbility;useAbility=function(i){if(active()){if(!me()?.team||O.state?.phase!=='playing'||me()?.dead)return;O.castSlot=i;O.castUntil=TIME+2;if([0,1,2,3,4].includes(i)){if(O.online)NET.send({t:'towers',op:'support',slot:i});else E.support(O.local,'local',i);}}return ab.apply(this,arguments);};
const sa=startAttack;startAttack=function(){if(active()){if(!me()?.team||O.state?.phase!=='playing'||me()?.dead)return;O.castSlot=-1;O.castUntil=0;}return sa.apply(this,arguments);};
const ua=updAllies;updAllies=function(){if(active())return;return ua.apply(this,arguments);};
const kit=applyKit;applyKit=function(){const r=kit.apply(this,arguments);if(active()&&me()){P.max=me().max;P.hp=Math.min(P.hp,P.max);}return r;};
const hero=setHeroKey;setHeroKey=function(){if(active()&&O.state?.phase==='playing'){toast('Choose your champion before the match starts.','bad');return;}const r=hero.apply(this,arguments);if(active()){if(O.online)NET.send({t:'towers',op:'hero',hero:Hero.key});else{const p=O.local.roster.local,prof=E.profile(Hero.key);p.hero=Hero.key;Object.assign(p,prof);p.hp=p.max;}}return r;};
// Before the match starts a changed champion is synchronized to the engine too.
NET.on_('msg:towers_hero',()=>{});
const style=document.createElement('style');style.textContent=`.ncm-template{display:grid;grid-template-columns:240px 1fr;gap:24px;padding:20px;border:1px solid var(--ln);border-radius:16px;background:linear-gradient(130deg,#11283b,#181129)}.ncm-template-map svg{width:100%;max-height:280px}.ncm-template h2{font:800 32px var(--fs);margin:10px 0;color:var(--go)}.ncm-template small{color:var(--cy);letter-spacing:.12em}.ncm-team-choices{display:flex;gap:12px;flex-wrap:wrap}.ncm-team-choices button{padding:20px;flex:1}#ncm-towers-hud{display:none;position:fixed;right:14px;top:70px;width:222px;z-index:28;background:rgba(7,14,30,.93);border:1px solid #4b628d;border-radius:12px;padding:12px;box-shadow:0 8px 25px #0008;max-height:calc(100vh - 160px);overflow:auto}#ncm-towers-hud.on{display:block}.nt-head>*{display:block;margin-bottom:5px}.nt-head>b{font:800 16px var(--fs);color:var(--go)}.nt-head span{color:#d0e7ff}.nt-head small{color:var(--mu)}#ncm-towers-hud canvas{width:100%;height:auto;border-radius:8px}.nt-roster{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0;max-height:100px;overflow:auto}.nt-roster span{border:1px solid;padding:3px 5px;border-radius:5px;font-size:11px}.nt-actions{display:flex;gap:5px;flex-wrap:wrap}.nt-actions button{background:#23364e;border:1px solid #47647a;border-radius:6px;color:#e5f4ff;padding:6px;font:600 12px var(--f)}.nt-result{position:fixed;inset:0;z-index:200;background:#040b19d9;display:grid;place-items:center;text-align:center;padding:20px}.nt-result>div{max-width:650px;padding:35px;background:linear-gradient(140deg,#142841,#24122d);border:1px solid var(--go);border-radius:20px}.nt-result h1{color:var(--go);font:800 54px var(--fs)}body.nt-active #miniw,body.nt-active #tracker{display:none!important}@media(max-width:700px){.ncm-template{grid-template-columns:1fr;padding:12px;gap:10px}.ncm-template-map svg{max-height:170px}#ncm-towers-hud{width:155px;right:8px;top:58px;padding:8px;max-height:42vh}#ncm-towers-hud canvas{max-height:110px}.nt-head>b{font-size:12px}.nt-roster{display:none}.nt-head small{font-size:10px}}`;
 document.head.appendChild(style);
const setup0=setup;setup=function(){document.body.classList.add('nt-active');return setup0();};
const end0=endPlay;endPlay=function(){const was=active(),r=end0.apply(this,arguments);if(was&&!O.loading){document.body.classList.remove('nt-active');if(O.result){O.result.remove();O.result=null;}O.team=null;O.effects=[];}return r;};
O.choose=choose;O.me=me;O.receive=receive;O.frame=frame;O.activeNow=active;
return O;
})();
