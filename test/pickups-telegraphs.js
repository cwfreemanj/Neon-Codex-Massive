'use strict';
const assert=require('node:assert/strict');
const {run:execute,context,warnings}=require('./fixtures/real-client')({html:process.env.NCM_CLIENT_HTML});
context.assert=assert;
let count=0;
const run=code=>execute('{'+code+'\n}');
function test(name,code){run(code);count++;console.log('  ok '+name);}
run(`localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();loadScene('hub',{});document.body.classList.remove('hsel');`);

test('account/stat refresh detaches every XP mote before clearing its animation list',`
 hrec().lv=1;hrec().xp=0;rwSync();giveXP(21,P.x,P.y+1,P.z);
 const motes=RW.mote.map(m=>m.g),xp=hrec().xp;assert(motes.length>0);
 rwLoop(50);rwSync();assert.equal(RW.mote.length,0);
 for(const g of motes)assert(!g.parent,'orphaned XP mesh');
 assert.equal(hrec().xp,xp);assert.equal(RW.dxp,xp);assert.equal(RW.dlv,hrec().lv);
 assert.equal(JSON.parse(localStorage.getItem('nca_prog_v1')).PROG._hero[Hero.key].xp,xp);
`);
test('refresh removes the tracked star flights without crediting their reward twice',`
 const stars=PROG._stars;P.fort=0;starGain(7,P.x,P.y+1,P.z);
 const flights=RW.fly.slice();assert(flights.length>0);
 for(const f of flights)f.el.remove=()=>{f.removed=true;};
 rwSync();assert(flights.every(f=>f.removed));assert.equal(RW.fly.length,0);
 assert.equal(RW.pend,0);assert.equal(PROG._stars,stars+7);
`);
test('repeated save refreshes during successive kills leave no abandoned reward meshes',`
 const all=[],xp=hrec().xp,stars=PROG._stars;hrec().lv=1;hrec().xp=0;rwSync();
 for(let i=0;i<10;i++){giveXP(2,P.x+2,P.y+1,P.z);starGain(1,P.x,P.y+1,P.z);all.push(...RW.mote.map(m=>m.g));rwLoop(100+i*50);rwSync();}
 assert(all.every(g=>g.parent===null));assert.equal(hrec().xp,20);assert.equal(RW.dxp,20);assert.equal(PROG._stars,stars+10);
`);
test('ordinary XP absorption still finishes and awards XP exactly once',`
 hrec().lv=1;hrec().xp=0;rwSync();giveXP(14,P.x,P.y+2,P.z);const motes=RW.mote.map(m=>m.g);
 for(let i=1;i<=240;i++)rwLoop(1000+i*50);
 assert.equal(RW.mote.length,0);assert(motes.every(g=>!g.parent));assert.equal(hrec().xp,14);assert(Math.abs(RW.dxp-14)<1e-8);
`);
test('XP motes exactly at the absorption target are collected instead of freezing',`
 rwSync();const xp=hrec().xp;giveXP(7,P.x,P.y+1.15,P.z);const motes=RW.mote.slice();
 for(const m of motes){m.t=m.hold+.1;m.g.position.set(P.x,P.y+1.15,P.z);}
 rwLoop(RW.last+50);assert.equal(RW.mote.length,0);assert(motes.every(m=>!m.g.parent));
 assert.equal(hrec().xp,xp+7);assert(Math.abs(RW.dxp-hrec().xp)<1e-8);
`);
test('pausing and resuming does not strand in-flight XP',`
 rwSync();giveXP(7,P.x+1,P.y+2,P.z);const motes=RW.mote.slice();window.__pause=true;rwLoop(14000);
 assert(motes.every(m=>m.t===0));window.__pause=false;for(let i=1;i<=240;i++)rwLoop(14000+i*50);
 assert.equal(RW.mote.length,0);assert(motes.every(m=>!m.g.parent));assert.equal(hrec().xp,28);
`);
test('champion changes remove the prior champion’s XP visuals without transferring rewards',`
 const key=Hero.key;giveXP(7,P.x+1,P.y+2,P.z);const motes=RW.mote.map(m=>m.g),xp=hrec(key).xp;
 Hero.key=key==='starr'?'willow':'starr';const other=hrec().xp;rwSync();assert(motes.every(g=>!g.parent));
 assert.equal(hrec(key).xp,xp);assert.equal(hrec().xp,other);Hero.key=key;rwSync();
`);

for(const kind of ['hp','xp','st'])for(const thrown of [false,true]){
 test(kind+' '+(thrown?'bouncing':'ground')+' pickup remains collectible across reward refreshes',`
  hrec().lv=1;hrec().xp=0;rwSync();P.fort=0;P.hp=1;P.dead=0;
  const before={xp:hrec().xp,stars:PROG._stars,hp:P.hp};
  dropOrb(P.x+3,P.z,${JSON.stringify(kind)},{a:7${thrown?',y:P.y+2':''}});
  const o=ORB[ORB.length-1];let moved=false,previous=o.m.position.clone();
  for(let i=0;i<600&&ORB.includes(o);i++){
   P.x=o.x;P.z=o.z;P.y=RT.terr.H(P.x,P.z)+.1;updProximity(.02);
   if(o.m.position.distanceTo(previous)>0)moved=true;previous=o.m.position.clone();
   if(i%7===0)rwSync();
  }
  assert(moved);assert(!ORB.includes(o));assert.equal(o.m.parent,null);
  assert.equal(hrec().xp,before.xp+${kind==='xp'?7:0});assert.equal(PROG._stars,before.stars+${kind==='st'?7:0});
  assert.equal(P.hp,${kind==='hp'?'Math.min(P.max,before.hp+7)':'before.hp'});
  for(let i=0;i<20;i++)updProximity(.05);
  assert.equal(hrec().xp,before.xp+${kind==='xp'?7:0});assert.equal(PROG._stars,before.stars+${kind==='st'?7:0});
 `);
}
test('all seven story chapters collect health, XP and star pickups after save refresh',`
 for(const id of ['ch1','ch2','ch3','ch4','ch5','ch6','ch7']){
  loadScene(id,{});hrec().lv=1;hrec().xp=0;rwSync();P.hp=1;P.fort=0;
  const stars=PROG._stars;for(const k of ['hp','xp','st'])dropOrb(P.x,P.z,k,{a:3});
  const meshes=ORB.map(o=>o.m);rwSync();updProximity(.02);
  assert.equal(ORB.length,0,id);assert(meshes.every(m=>!m.parent),id);assert.equal(P.hp,4,id);assert.equal(hrec().xp,3,id);assert.equal(PROG._stars,stars+3,id);
 }
 loadScene('hub',{});
`);
test('Book II coverage includes exactly its seven real chapter scene IDs',`
 const chapters=CHAPTERS.filter(c=>c.book===2);
 assert.equal(JSON.stringify(chapters.map(c=>c.id)),JSON.stringify(['ch8','ch9','ch10','ch11','ch12','ch13','ch14']));
 for(const c of chapters)assert(DB.scenes[c.id]&&DB.scenes[c.id].quest,c.id);
`);
for(let chapter=1;chapter<=7;chapter++){
 test('Book II chapter '+chapter+' collects drops and clears native enemy warnings on stun and death',`
  const id='ch'+${chapter+7};loadScene(id,{});P.dead=0;P.fort=0;P.hp=1;hrec().lv=1;hrec().xp=0;rwSync();
  // Keep the shipped chapter's layout, enemy roster, boss and objective data intact.
  const scene=JSON.stringify(S),stars=PROG._stars;
  for(const thrown of [false,true])for(const k of ['hp','xp','st']){
   dropOrb(P.x+2,P.z,k,{a:3,...(thrown?{y:P.y+2}:{})});const o=ORB[ORB.length-1];
   for(let i=0;i<600&&ORB.includes(o);i++){
    P.x=o.x;P.z=o.z;P.y=RT.terr.H(P.x,P.z)+.1;updProximity(.02);if(i%7===0)rwSync();
   }
   assert(!ORB.includes(o),id+' '+k+' pickup remains tracked');assert(!o.m.parent,id+' '+k+' pickup mesh remains attached');
  }
  assert.equal(P.hp,7,id);assert.equal(hrec().xp,6,id);assert.equal(PROG._stars,stars+6,id);
  // Exercise a real enemy from this chapter through its normal AI wrapper, not a synthetic warning.
  const e=ENEM.find(e=>!e.boss&&!e.dead&&CORI.enemies.includes(e.kind)&&['archer','sniper','charger'].includes(EDEF[e.kind]?.ai));
  assert(e,id+' has a native ranged or charging enemy');
  e.x=P.x+8;e.z=P.z;e.y=RT.terr.H(e.x,e.z)+.05;e.aggro=true;e.st='idle';e.stun=0;e.ly=e.lvy=0;e.cd=0;
  aiEnemy(e,.02);const first=e.tele;assert(first&&first.parent,id+' '+e.kind+' did not create its normal warning');
  e.stun=1;aiEnemy(e,.02);assert(!first.parent,id+' warning survived stun');assert(!e.tele);
  e.stun=0;e.cd=0;aiEnemy(e,.02);const next=e.tele;assert(next&&next.parent,id+' replacement warning missing');
  rwSync();killEnemy(e);assert(e.dead);assert(!next.parent,id+' warning survived death');assert(!e.tele);
  const reward=JSON.stringify(hrec()),creditedStars=PROG._stars,motes=RW.mote.map(m=>m.g);assert(motes.length>0,id+' native kill XP missing');
  rwSync();assert(motes.every(g=>!g.parent),id+' orphaned kill reward visual');
  assert.equal(JSON.stringify(hrec()),reward,id+' refresh changed credited XP');assert.equal(PROG._stars,creditedStars,id+' refresh changed credited stars');
  killEnemy(e);assert.equal(JSON.stringify(hrec()),reward,id+' repeated death duplicated XP');assert.equal(PROG._stars,creditedStars);
  giveXP(3,P.x,P.y+1.15,P.z);const exact=RW.mote.slice();for(const m of exact){m.t=m.hold+.1;m.g.position.set(P.x,P.y+1.15,P.z);}
  rwLoop(RW.last+50);assert.equal(RW.mote.length,0,id+' exact-target XP did not absorb');assert(exact.every(m=>!m.g.parent));
  assert.equal(JSON.stringify(S),scene,id+' chapter data changed during pickup/warning checks');
 `);
}
test('Book II bosses clear their native charge lines and expire already-cast spell warnings after death',`
 const checked=new Set();
 for(const c of CHAPTERS.filter(c=>c.book===2)){
  loadScene(c.id,{});const boss=ENEM.find(e=>e.boss&&e.kind===c.boss);assert(boss,c.id+' native boss missing');
  boss.engaged=true;P.inv=1000;
  const moves=EDEF[boss.kind].moves,move=moves.find(m=>m[0]==='charge')||moves.find(m=>['rain','leap','slam'].includes(m[0]));
  if(!move){assert.equal(boss.kind,'twinecho');killEnemy(boss);assert(boss.dead);checked.add(c.id);continue;}
  const name=move[0],before=TELE.length;boss.st=name;boss.t=0;boss.fired=0;TX=P.x;TZ=P.z;
  if(name==='rain')BM[name].fire(boss);else BM[name].start(boss);
  const circles=TELE.slice(before),line=boss.tele;assert(circles.length||line,c.id+' native boss warning missing');
  const calls=new Map();for(const t of circles)if(t.fn){const fn=t.fn;calls.set(t,0);t.fn=()=>{calls.set(t,calls.get(t)+1);fn();};}
  killEnemy(boss);assert(boss.dead);if(line)assert(!line.parent,c.id+' boss line survived death');
  for(let i=0;i<80;i++)updFx(.05);
  assert(circles.every(t=>!t.m.parent&&!TELE.includes(t)),c.id+' expired boss circle remains');
  for(const n of calls.values())assert.equal(n,1,c.id+' delayed spell did not resolve exactly once');
  checked.add(c.id);
 }
 assert.equal(checked.size,7);loadScene('hub',{});
`);
test('an interrupted charge warning is removed before a replacement attack or death',`
 const e=spawnEnemy('pumpkin',P.x+8,P.z);e.st='tele';e.tele=lineTele(14,2.3);const first=e.tele;
 e.stun=1;stunnedAnim(e,.02);assert.equal(first.parent,null);assert.equal(e.tele,null);assert.equal(e.st,'idle');
 e.st='tele';e.tele=lineTele(14,2.3);const next=e.tele;killEnemy(e);
 assert.equal(first.parent,null);assert.equal(next.parent,null);assert.equal(e.tele,null);assert(e.dead);
`);
test('launching an enemy clears its interrupted warning immediately',`
 const e=spawnEnemy('pumpkin',P.x+8,P.z);e.st='tele';e.tele=lineTele(14,2.3);const g=e.tele;
 e.ly=.3;e.lvy=5;juggle(e,.02);assert.equal(g.parent,null);assert.equal(e.tele,null);
`);
test('reset and direct death paths clear warnings even when AI is culled',`
 for(const state of ['idle','rec','dead']){const e=spawnEnemy('pumpkin',P.x+150,P.z);e.tele=lineTele(14,2.3);const g=e.tele;e.st=state==='dead'?'tele':state;if(state==='dead'){e.dead=true;e.deadT=.01;}updEnemies(.02);assert.equal(g.parent,null);assert.equal(e.tele,null);}
`);
test('line cleanup detaches from its actual parent and releases each owned resource once',`
 const e={tele:lineTele(10,2)},g=e.tele,parent=new THREE.Group();RT.root.add(parent);parent.add(g);
 let geometries=0,materials=0;g.children[0].geometry.addEventListener('dispose',()=>geometries++);g.children[0].material.addEventListener('dispose',()=>materials++);
 cleanTele(e);cleanTele(e);assert.equal(g.parent,null);assert.equal(e.tele,null);assert.equal(geometries,1);assert.equal(materials,1);RT.root.remove(parent);
`);
test('normal charger and archer attacks still clear their warnings when they fire',`
 const c=spawnEnemy('pumpkin',P.x+8,P.z);c.st='tele';c.t=1;c.tele=lineTele(14,2.3);const cg=c.tele;
 aiPumpkin(c,.02,-8,0,8);assert.equal(c.st,'charge');assert.equal(cg.parent,null);
 const key=Object.keys(EDEF).find(k=>EDEF[k].ai==='archer'),a=spawnEnemy(key,P.x+8,P.z);a.aggro=true;a.st='aim';a.t=EDEF[key].draw+.01;a.tele=lineTele(20,.1);const ag=a.tele,n=PRJ.length;
 TX=P.x;TZ=P.z;AIX.archer(a,.02,-8,0,8,EDEF[key]);assert.equal(a.st,'idle');assert.equal(ag.parent,null);assert(PRJ.length>n);
`);
test('a pending circular spell still fires once after its caster dies',`
 const e=spawnEnemy('nightshade',P.x+8,P.z);let fired=0;telegraph(P.x+20,P.z,2,.1,()=>fired++);const t=TELE[TELE.length-1];
 killEnemy(e);updFx(.05);assert.equal(fired,0);assert(t.m.parent);updFx(.05);assert.equal(fired,1);assert.equal(t.m.parent,null);updFx(.05);assert.equal(fired,1);
`);
test('expired circular warnings release their fill and border before a failing callback',`
 let fired=0;telegraph(P.x+20,P.z,2,.01,()=>{fired++;throw Error('telegraph-test-only');});const t=TELE[TELE.length-1];let n=0;
 t.m.traverse(o=>{o.geometry?.addEventListener('dispose',()=>n++);o.material?.addEventListener('dispose',()=>n++);});
 assert.throws(()=>updFx(.02),/telegraph-test-only/);assert.equal(t.m.parent,null);assert(!TELE.includes(t));assert.equal(n,4);updFx(.02);assert.equal(fired,1);
`);
test('a circular warning callback can create the next warning without repeating itself',`
 let first=0,next=0;telegraph(P.x+20,P.z,2,.01,()=>{first++;telegraph(P.x+20,P.z,2,.1,()=>next++);});
 updFx(.02);assert.equal(first,1);assert.equal(next,0);updFx(.1);assert.equal(first,1);assert.equal(next,1);
`);
test('multiplayer host demotion removes warnings belonging to discarded local enemies',`
 loadScene('hub',{});const e=spawnEnemy('pumpkin',P.x+8,P.z);e.st='tele';e.tele=lineTele(14,2.3);const g=e.tele;
 const keys=['on','authed','me','room','roomCount','host','peers','sendCo'],old=Object.fromEntries(keys.map(k=>[k,NET[k]]));
 try{NET.on=true;NET.authed=true;NET.me={id:'test-local'};NET.room='test-room';NET.roomCount=2;NET.host='test-remote';NET.peers=()=>[];NET.sendCo=()=>{};updEnemies(.02);assert(COOP.guest());assert(!ENEM.includes(e));assert.equal(g.parent,null);assert.equal(e.tele,null);}
 finally{Object.assign(NET,old);updEnemies(.02);}
`);

test('v1.4: a culled enemy mid-attack hides its warning line instead of leaving it stuck',`
 loadScene('hub',{});const e=spawnEnemy('pumpkin',P.x+150,P.z);e.st='tele';e.tele=lineTele(14,2.3);const g=e.tele;
 updEnemies(.02);assert.equal(g.parent,null);assert.equal(e.tele,null);assert.equal(LTS.has(g),false);
`);
test('v1.4: a warning line replaced without cleanup is swept within a few frames',`
 const e=spawnEnemy('pumpkin',P.x+8,P.z);e.st='tele';const orphan=lineTele(14,2.3);e.tele=lineTele(14,2.3);const kept=e.tele;
 for(let i=0;i<10;i++)updEnemies(.02);assert.equal(orphan.parent,null);assert.equal(LTS.has(orphan),false);
 if(e.tele)assert.equal(e.tele,kept);killEnemy(e);updEnemies(.02);assert.equal(kept.parent,null);
`);
test('v1.4: a circle an enemy casts vanishes without firing when that enemy dies first',`
 const e=spawnEnemy('nightshade',P.x+8,P.z);let fired=0;CUR_E=e;telegraph(P.x+20,P.z,2,.2,()=>fired++);CUR_E=null;const t=TELE[TELE.length-1];
 assert.equal(t.own,e);killEnemy(e);updFx(.05);assert.equal(t.m.parent,null);assert(!TELE.includes(t));updFx(.3);assert.equal(fired,0);
`);
test('v1.4: an enemy that ends itself (a bomber) still lands its last circle',`
 const e=spawnEnemy('nightshade',P.x+8,P.z);let fired=0;CUR_E=e;telegraph(P.x+20,P.z,2,.05,()=>fired++);killEnemy(e);CUR_E=null;
 updFx(.1);assert.equal(fired,1);
`);
test('v1.4: leaving play clears every warning line and circle',`
 const e=spawnEnemy('pumpkin',P.x+8,P.z);e.st='tele';e.tele=lineTele(14,2.3);const g=e.tele;telegraph(P.x+20,P.z,2,5,null);const c=TELE[TELE.length-1].m;
 endPlay();assert.equal(g.parent,null);assert.equal(c.parent,null);assert.equal(TELE.length,0);assert.equal(LTS.size,0);loadScene('hub',{});
`);

const faults=warnings.filter(w=>!String(w[0]).startsWith("THREE.MeshLambertMaterial: 'flatShading'"));
assert.equal(faults.length,0,faults.map(w=>w.map(v=>v.stack||String(v)).join(' ')).join('\n'));
console.log(count+' pickup/telegraph regression groups passed against the shipped game scripts.');
