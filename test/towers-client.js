'use strict';
const assert=require('node:assert/strict'),client=require('./fixtures/real-client');
const {run,context,warnings}=client();context.assert=assert;let count=0;
const test=(name,code)=>{run('{'+code+'\n}',name);count++;console.log('  ok '+name);};
run(`
localStorage.setItem('nca_heropicked','1');ensureHero();
function snap(){NCM_TOWERS.receive(NCMTowersEngine.snapshot(NCM_TOWERS.local));}
function setupMatch(hero){
 if(S){NCM_TOWERS.loading=true;endPlay();NCM_TOWERS.loading=false;}
 NCM_TOWERS.active=false;NCM_TOWERS.team=null;NCM_TOWERS.state=null;P.dead=0;
 NCM_TOWERS.join();NCM_TOWERS.choose('blue');
 NCM_TOWERS.local.random=()=>NCMTowersEngine.HEROS.indexOf(hero)/24;
 NCMTowersEngine.tick(NCM_TOWERS.local,NCM_TOWERS.local.startAt);snap();snap();
 const b=Object.values(NCM_TOWERS.local.roster).find(p=>p.bot),a=NCM_KITS.actors.get(b.id),r=NCM_TOWERS.entities.get(b.id),p=NCM_TOWERS.local.roster.local;
 assert.equal(b.hero,hero);assert(a&&a.R.body);a.x=b.x=r.e.x=r.e.tx=0;a.z=b.z=r.e.z=r.e.tz=0;a.y=0;a.f=0;a.gcd=a.bgcd=999;
 p.x=P.x=0;p.z=P.z=2.1;P.y=0;P.inv=0;P.dead=0;P.max=P.hp=1000000;p.max=p.hp=1000000;NCM_TOWERS.storyStats.max=1000000;
 a.tgt=null;a.ps.inv=0;document.body.classList.remove('hsel');snap();
 return{a,b,r,p};
}
function advance(seconds){for(let t=0;t<seconds;t+=.02){TIME+=.02;updPlayer(.02);updProj(.02);updZones(.02);updFxL(.02);NCM_TOWERS.frame(.02);}}
function finiteModel(g,min=10){g.updateMatrixWorld(true);let meshes=0;g.traverse(o=>{for(const n of o.matrixWorld.elements)assert(Number.isFinite(n),'invalid world transform: '+o.type);if(o.geometry){meshes++;for(const n of o.geometry.attributes.position.array)assert(Number.isFinite(n));}});assert(meshes>min);}
`, 'setup');
test('Atlas still exposes NCM Towers with NCM author and join action',`assert(NCM_TOWERS.atlasCard().includes('AUTHOR NCM'));assert(NCM_TOWERS.atlasCard().includes('data-a="towers"'));`);
test('all 24 champion rigs keep finite idle, walking and attack poses',`
 for(const hero of NCMTowersEngine.HEROS){const q=setupMatch(hero);NCM_TOWERS.frame(.02);finiteModel(q.r.g);
  const s=Object.assign(PZ(),STANCE[hero]||{});poseApply(q.a.R,locoPose(hero,s,1.1,1,false,0,TIME));finiteModel(q.r.g);
  const def=KITS[hero].combo[0];if(def){const clip=HUB.CLX[hero]?.[def.clip]||HUB.CL[def.clip];if(clip){poseApply(q.a.R,sampleClip(clip,.5,s));finiteModel(q.r.g);}}
  assert(q.r.g.visible);assert(q.a.R.body.position.y>.3);
 }
`);
test('lane minions and jungle mobs preserve model body height through animation',`
 setupMatch('starr');for(const r of NCM_TOWERS.entities.values())if(r.d.kind==='minion'||r.d.kind==='jungle'){
  assert(r.e.by0>0);const expected=r.e.by0;for(let i=0;i<30;i++){r.e.tx=r.e.x+.15;TIME+=.02;NCM_TOWERS.frame(.02);assert(r.e.rig.body.position.y>=expected-.001);finiteModel(r.g);}
 }
`);
test('real champion mana and cooldown gates apply to the solo opponent',`
 var q=setupMatch('aurealius'),i=q.a.K.ab.findIndex(a=>a.mp>0),ab=q.a.K.ab[i],start=q.a.ps.mana;
 NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(i));q.a.act=q.a.ps.act;
 assert.equal(q.a.act.def,ab);assert.equal(q.a.ps.mana,start-ab.mp);assert.equal(q.a.pcd[ab.id],ab.cd);
 q.a.act=q.a.ps.act=null;const mana=q.a.ps.mana;NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(i));assert.equal(q.a.ps.act,null);assert.equal(q.a.ps.mana,mana);
 q.a.pcd[ab.id]=0;q.a.ps.mana=0;NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(i));assert.equal(q.a.ps.act,null);
`);
test('solo caster creates visible real projectiles and damages the player',`
 var q=setupMatch('aurealius');q.p.z=P.z=7;q.a.tgt=null;NCM_TOWERS.frame(.02);NCM_KITS.scope(q.a,()=>NCM_KITS.raw.attack());q.a.act=q.a.ps.act;
 advance(.3);assert(FPR.some(p=>p.ncmOwner===q.a.id));for(const p of FPR){assert(p.m.parent);finiteModel(p.m,0);}
 advance(1);assert(P.hp<P.max);assert(NCM_TOWERS.local.events.some(e=>e.type==='hit'&&e.source===q.a.id&&e.target==='local'));
 assert.equal(Hero.key,'starr');assert.equal(P.max,1000000);
`);
test('delayed opponent spells run as their original caster after the cast ends',`
 var q=setupMatch('seraphine');q.p.z=P.z=7;NCM_TOWERS.frame(.02);const i=q.a.K.ab.findIndex(a=>a.id==='smite');NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(i));q.a.act=q.a.ps.act;
 advance(.65);assert(TMR.some(t=>t.ncmOwner===q.a.id));advance(1);assert(P.hp<P.max);assert.equal(Hero.key,'starr');assert.equal(HR,heroG.userData.rig);
`);
test('opposing Moros summons remain visible and attack from their owner context',`
 var q=setupMatch('moros');NCM_TOWERS.frame(.02);const i=q.a.K.ab.findIndex(a=>a.id==='warrior');NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(i));q.a.act=q.a.ps.act;
 advance(2);assert(THR.some(t=>t.ncmOwner===q.a.id));for(const t of THR){assert(t.g.parent);finiteModel(t.g);}assert(P.hp<P.max);
`);
test('remote human models keep finite complete poses, including their real attack clips',`
 setupMatch('starr');const s=NCMTowersEngine.snapshot(NCM_TOWERS.local),base=s.roster[0];
 for(const [i,hero] of NCMTowersEngine.HEROS.entries())s.roster.push({...base,id:'peer-'+hero,hero,bot:false,team:'red',x:i*.7-8,z:5,y:0,clip:'',dead:false});
 NCM_TOWERS.receive(s);NCM_TOWERS.frame(.02);
 for(const hero of NCMTowersEngine.HEROS){const r=NCM_TOWERS.entities.get('peer-'+hero);assert(r&&!NCM_KITS.actors.has(r.d.id));finiteModel(r.g);assert(r.e.rig.body.position.y>.3);r.d.clip=KITS[hero].ab[0].clip;r.d.u=.5;r.e.tx+=.3;}
 NCM_TOWERS.frame(.02);for(const hero of NCMTowersEngine.HEROS)finiteModel(NCM_TOWERS.entities.get('peer-'+hero).g);
`);
test('player attacks damage the visible solo opponent using that champion’s actual armor',`
 var q=setupMatch('aurealius');q.a.ps.inv=0;q.a.ps.roll=0;const hp=q.b.hp,human=P.hp;
 hurtEnemy(q.r.e,80,0,1,0,false);NCM_KITS.flush();const expected=80*100/(100+KITS.aurealius.st.armor);
 assert(Math.abs(q.b.hp-(hp-expected))<.0001);assert.equal(P.hp,human);assert.equal(q.a.hp,q.b.hp);
`);
test('opponent roll, block and ward follow the normal player defense rules',`
 var q=setupMatch('dante');q.a.ps.roll=.5;const hp=q.b.hp;hurtEnemy(q.r.e,100,0,1,0,false);NCM_KITS.flush();assert.equal(q.b.hp,hp);
 q.a.ps.roll=q.a.ps.inv=0;q.a.ps.block=1;q.a.ps.parryT=0;q.a.f=0;hurtEnemy(q.r.e,100,0,1,0,false);NCM_KITS.flush();assert(Math.abs(q.b.hp-(hp-12*100/(100+KITS.dante.st.armor)))<.0001);
 q.a.ps.block=q.a.ps.inv=0;q.a.ps.wardT=2;const h=q.b.hp;hurtEnemy(q.r.e,100,0,1,0,false);NCM_KITS.flush();assert(Math.abs(q.b.hp-(h-30*100/(100+KITS.dante.st.armor)))<.0001);
`);
test('native healing stays with the bot and synchronizes to match health',`
 var q=setupMatch('aurealius');q.b.hp=q.a.hp=q.a.lastHP=q.a.max*.3;const hp=q.b.hp,human=P.hp;NCM_TOWERS.frame(.02);
 NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(q.a.K.ab.findIndex(a=>a.id==='heal')));q.a.act=q.a.ps.act;advance(1.8);
 assert(q.b.hp>hp);assert.equal(q.b.hp,q.a.hp);assert.equal(P.hp,human);
`);
test('explicit stun affects the defender and keeps the attacking player’s state intact',`
 var q=setupMatch('starr');q.a.ps.inv=q.a.ps.stunImm=0;P.stunT=0;hitE(q.r.e,12,{stun:1.5,kb:0,noRes:1});NCM_KITS.flush();assert(q.a.ps.stunT>0);assert(q.b.stunUntil>NCM_TOWERS.local.now);assert.equal(P.stunT,0);
`);
test('opposing poison and Hellbrand retain their caster through delayed damage',`
 var q=setupMatch('vesper');NCM_TOWERS.frame(.02);NCM_KITS.scope(q.a,()=>poison(q.a.tgt,10,2));advance(.65);assert(P.hp<P.max);assert(NCM_TOWERS.local.events.some(e=>e.type==='hit'&&e.source===q.a.id&&e.target==='local'));
 q=setupMatch('luxio');q.p.z=P.z=7;NCM_TOWERS.frame(.02);NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(q.a.K.ab.findIndex(a=>a.id==='brand')));q.a.act=q.a.ps.act;advance(3.4);assert(P.hp<P.max);assert(NCM_TOWERS.local.events.some(e=>e.type==='hit'&&e.source===q.a.id&&e.target==='local'));
`);
test('all champion ability callbacks execute without losing the human actor state',`
 for(const hero of NCMTowersEngine.HEROS){const q=setupMatch(hero);
  for(let i=0;i<q.a.K.ab.length;i++){
   clearKitFx();q.a.hp=q.a.max;q.a.down=0;q.a.ps.dead=0;q.a.act=q.a.ps.act=null;q.a.ps.dash=q.a.ps.leap=null;q.a.ps.mana=q.a.K.mana||0;q.a.ps.cd={};q.a.pcd=q.a.ps.cd;q.a.ps.cdMax={};q.a.x=q.r.e.x=q.r.e.tx=0;q.a.z=q.r.e.z=q.r.e.tz=0;q.a.y=0;q.a.grounded=true;q.a.f=0;q.a.gcd=q.a.bgcd=999;P.dead=0;P.hp=P.max;P.inv=0;P.x=0;P.z=2.1;NCM_TOWERS.frame(.02);
   NCM_KITS.scope(q.a,()=>NCM_KITS.raw.ability(i));q.a.act=q.a.ps.act;advance(2.8);finiteModel(q.r.g);assert.equal(Hero.key,'starr');assert.equal(HR,heroG.userData.rig);assert(Number.isFinite(P.hp));assert(Number.isFinite(q.a.hp));
  }
 }
`);
test('AI basics advance through the real combo rather than repeating the first attack',`
 var q=setupMatch('starr');q.a.ps.inv=0;q.a.ps.stunT=0;q.a.bgcd=0;const seen=new Set();for(let i=0;i<150;i++){advance(.02);if(q.a.act&&q.a.act.isAtk)seen.add(q.a.act.def);}assert(seen.size>=2);for(const def of seen)assert(KITS.starr.combo.includes(def));
`);
test('bot death does not open the human death screen and respawn restores a visible rig',`
 var q=setupMatch('starr');q.a.ps.inv=q.a.ps.roll=0;document.getElementById('death').classList.remove('on');hurtEnemy(q.r.e,1000000,0,1,0,false);NCM_KITS.flush();assert(q.b.dead);assert.equal(P.dead,0);assert(!document.getElementById('death').classList.contains('on'));snap();assert(!q.r.g.visible);
 NCMTowersEngine.tick(NCM_TOWERS.local,q.b.respawnAt);q.p.x=P.x=q.b.x-10;q.p.z=P.z=q.b.z;snap();NCM_TOWERS.frame(.02);assert(!q.b.dead);assert(q.r.g.visible);assert(Math.hypot(q.a.x-q.b.x,q.a.z-q.b.z)<1);finiteModel(q.r.g);
`);
test('using an ordinary story actor preserves the later Towers timer ownership hook',`
 var q=setupMatch('starr');const push=TMR.push;q.a.ncm=false;NCM_KITS.raw.context(q.a,()=>{});q.a.ncm=true;assert.equal(TMR.push,push);
`);
test('an interrupted defense acknowledgment cannot freeze health snapshots indefinitely',`
 NCM_KITS.pending.set('lost-receipt',Date.now()-9000);NCM_TOWERS.frame(.02);assert(!NCM_KITS.pending.has('lost-receipt'));
`);
test('leaving Towers restores ordinary stats and the unchanged normal ability runner',`
 DB.scenes['ordinary-check']=mkScene({id:'ordinary-check',name:'Ordinary',type:'hub',theme:'codex',mood:'dawn',ground:'grass',w:24,d:24,spawn:{x:0,z:0}});flatTerrain(DB.scenes['ordinary-check'],()=>({h:0,p:0}));loadScene('ordinary-check',{});
 assert(!NCM_TOWERS.activeNow());assert.equal(NCM_KITS.actors.size,0);assert(!document.body.classList.contains('nt-active'));assert.equal(P.armor,KITS.starr.st.armor);assert(P.max<1000000);P.act=null;P.dead=0;P.inv=0;P.stunT=0;P.roll=0;P.cd={};useAbility(0);assert.equal(P.act.def,KITS.starr.ab[0]);assert(P.cd[KITS.starr.ab[0].id]>0);finiteModel(heroG);
`);
const faults=warnings.filter(w=>!String(w[0]).startsWith("THREE.MeshLambertMaterial: 'flatShading'"));
assert.equal(faults.length,0,faults.map(w=>w.map(String).join(' ')).join('\n'));
console.log(count+' real-client Towers regression groups passed (24 models and every champion ability; no GPU rendering).');
