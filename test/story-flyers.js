'use strict';
const assert=require('node:assert/strict'),{run,context,warnings}=require('./fixtures/real-client')(),original=require('../lib/story-enemies.json');context.assert=assert;context.original=original;
let n=0;const test=(title,code)=>{run('{'+code+'\n}',title);n++;console.log('  ok '+title);};
run(`seedDefaults();ensureChapters();const flyer=k=>!!NCM_SKY.defs[k],normal=sc=>sc.objs.filter(o=>o.k==='spawner'&&!o.d.ncmSky),extra=sc=>sc.objs.filter(o=>o.k==='spawner'&&o.d.ncmSky),clone=x=>JSON.parse(JSON.stringify(x)),roster=sc=>normal(sc).map(o=>({x:o.x,z:o.z,d:o.d}));`);
test('every original enemy group and boss in chapters 1–7 exactly matches the pre-expansion game',`
 for(const C of CHAPTERS.filter(c=>c.n<=7)){const sc=DB.scenes[C.id],base=original.chapters[C.id];assert.deepEqual(clone(roster(sc)),clone(base.spawners),C.id);assert.deepEqual(clone(sc.objs.filter(o=>o.k==='bossSpawn').map(o=>({x:o.x,z:o.z,d:o.d}))),clone(base.bosses));assert.deepEqual(clone(C.pool),clone(base.pool));}
`);
test('new flyers are single-creature additions capped at 1/2/2/2/3/3/3 per chapter',`
 for(const C of CHAPTERS.filter(c=>c.n<=7)){const sc=DB.scenes[C.id],s=extra(sc);assert.equal(s.length,[1,2,2,2,3,3,3][C.n-1]);for(const o of s){assert.equal(o.d.count,1);assert(flyer(o.d.kind));assert(sc.quest.steps.some(q=>q.type==='kill'&&q.tag===o.d.tag));assert(!normal(sc).some(q=>q.id===o.id));}const total=normal(sc).reduce((a,o)=>a+o.d.count,0);assert(s.length/(total+s.length)<.08,C.id);}
`);
test('flyers occupy separate combat rooms, never extra replacements or boss spawners',`
 for(const C of CHAPTERS.filter(c=>c.n<=7)){const sc=DB.scenes[C.id],s=extra(sc);assert.equal(new Set(s.map(o=>o.d.tag)).size,s.length);assert(!normal(sc).some(o=>flyer(o.d.kind)));assert(!sc.objs.filter(o=>o.k==='bossSpawn').some(o=>flyer(o.d.kind)));}
`);
test('legacy skyV=1 swaps and polluted detour kinds are restored without changing saved IDs or decorations',`
 for(const C of CHAPTERS.filter(c=>c.n<=7)){
  const sc=DB.scenes[C.id];sc.objs=sc.objs.filter(o=>!o.d?.ncmSky);const list=normal(sc);let j=0;const mix=C.n<3?['riftmanta','stormskimmer']:Object.keys(NCM_SKY.defs);
  list.forEach((o,i)=>{if(i%3===0||i<2)o.d.kind=mix[(j+++C.n-1)%mix.length];});const det=list.find(o=>o.d.tag.startsWith('det'));if(det)det.d.kind='duskvespid';sc.skyV=1;const ids=list.map(o=>o.id),rest=JSON.stringify(sc.objs.filter(o=>o.k!=='spawner')),progress={};list.forEach(o=>progress[o.id+':0']=1);const progressBefore=JSON.stringify(progress);C.pool.push(...Object.keys(NCM_SKY.defs));
  NCM_SKY.migrate();assert.deepEqual(clone(roster(sc)),clone(original.chapters[C.id].spawners));assert.deepEqual(normal(sc).map(o=>o.id),ids);assert.equal(JSON.stringify(sc.objs.filter(o=>o.k!=='spawner')),rest);assert.equal(JSON.stringify(progress),progressBefore);assert(!C.pool.some(flyer));
 }
`);
test('repair also handles previously migrated edited official chapters without rebuilding their scenes',`
 const sc=DB.scenes.ch3,o=normal(sc)[0],saved=clone(o);sc.ed=1;sc.skyV=1;o.d.kind='riftmanta';sc.desc='Preserve this saved description';NCM_SKY.migrate();assert.equal(o.id,saved.id);assert.equal(o.d.kind,saved.d.kind);assert.equal(sc.desc,'Preserve this saved description');delete sc.ed;
`);
test('migration, chapter regeneration and round-tripping saved scenes never multiply flyers',`
 const first=CHAPTERS.filter(c=>c.n<=7).map(c=>extra(DB.scenes[c.id]).map(o=>o.id));for(let i=0;i<3;i++){NCM_SKY.migrate();ensureChapters();}
 for(const [i,C]of CHAPTERS.filter(c=>c.n<=7).entries()){let sc=DB.scenes[C.id];assert.deepEqual(extra(sc).map(o=>o.id),first[i]);sc=DB.scenes[C.id]=clone(sc);NCM_SKY.migrate();assert.deepEqual(extra(sc).map(o=>o.id),first[i]);assert.deepEqual(clone(roster(sc)),clone(original.chapters[C.id].spawners));}
`);
test('original flying enemies remain and Book II/custom scenes are untouched',`
 for(const id of ['ch5','ch6','ch7'])assert(normal(DB.scenes[id]).some(o=>['riftwraith','gargoyle'].includes(o.d.kind)));
 const book=JSON.stringify(CHAPTERS.filter(c=>c.n>7).map(c=>DB.scenes[c.id])),custom={id:'mine',mine:1,skyV:1,objs:[{k:'spawner',d:{kind:'riftmanta',count:5}}]};DB.scenes.mine=custom;const before=JSON.stringify(custom);NCM_SKY.migrate();assert.equal(JSON.stringify(custom),before);assert.equal(JSON.stringify(CHAPTERS.filter(c=>c.n>7).map(c=>DB.scenes[c.id])),book);
`);
test('models use layered native-style armor, bone wings and readable telegraphs with finite animation',`
 for(const k of Object.keys(NCM_SKY.defs)){const g=NCM_SKY.model(k);assert.equal(g.userData.ncmDesign,2);const anims=HUB.collect(g),rig=g.userData.rig;assert(rig.body.position.y>.5);let meshes=0;g.traverse(o=>{if(o.geometry)meshes++});assert(meshes>40,k);
  for(const st of ['idle','wind','charge','cast','aim']){g.userData.ncmActor={st};for(let t=0;t<3;t+=.2){HUB.tick(anims,t);g.updateMatrixWorld(true);assert(rig.body.position.y>.8);g.traverse(o=>{for(const v of o.matrixWorld.elements)assert(Number.isFinite(v));});}}
  assert(CDX.BIO[k].b.length>80);assert(HUB.NE[k]);assert(EDEF[k].fly);
 }
`);
test('actual spawned flyers inherit native chapter scaling and preserve ordinary ground enemies',`
 localStorage.setItem('nca_heropicked','1');ensureHero();loadScene('ch1',{});const early=spawnEnemy('riftmanta',0,12,'test',null,{rm:2});assert(early.fly);assert.equal(early.g.userData.ncmActor,early);const h=early.max,d=early.dmg;
 loadScene('ch7',{});const later=spawnEnemy('riftmanta',0,0,'test',null,{rm:2});assert(later.max>h);assert(later.dmg>d);for(const k of ['mutant','golem','nightshade','riftwraith']){const e=spawnEnemy(k,0,0,'test',null,{rm:2});assert.equal(e.kind,k);}
`);
const faults=warnings.filter(w=>!String(w[0]).startsWith("THREE.MeshLambertMaterial: 'flatShading'"));assert.equal(faults.length,0,faults.map(w=>w.map(v=>v.stack||String(v)).join(' ')).join('\n'));
console.log(n+' additive story/flyer regression groups passed against the original game roster.');
