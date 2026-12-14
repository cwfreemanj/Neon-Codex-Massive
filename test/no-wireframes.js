'use strict';
/* No wireframes: every model in the game (all books, extensions included) is built in the real client and scanned.
 *  - no material anywhere in a model may be a wireframe;
 *  - no model (enemy, boss, champion or object) may carry traced edge lines: they read as a wireframe.
 * Run: node test/no-wireframes.js */
const assert=require('node:assert/strict'),path=require('path'),client=require('./fixtures/real-client');
const {run,context}=client({html:path.join(__dirname,'../../index.html')});context.assert=assert;
const out=run(`(()=>{localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();BLD.ensure();loadScene('mine-1',{});setMode('play');
 const bad=[],cnt={enemies:0,champions:0,objects:0};
 const scan=(g,label,character)=>{if(!g)return;g.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
   if(ms.some(m=>m&&m.wireframe))bad.push(label+': wireframe material');
   if((o.isLineSegments||o.isLine)&&o.geometry&&o.geometry.type==='EdgesGeometry')bad.push(label+(character?': edge lines on a character':': edge lines on an object'))})};
 for(const k of Object.keys(EDEF)){if(!CATI[k])continue;let e=null;try{e=spawnEnemy(k,0,0,'wf',null,{})}catch(x){continue}if(!e||!e.g)continue;cnt.enemies++;scan(e.g,'enemy '+k,true);e.dead=true;try{EG.remove(e.g)}catch(x){}}
 for(const k of Object.keys(HUB.CHBUILD||{})){let g=null;try{g=buildChar(k)}catch(x){continue}cnt.champions++;scan(g,'champion '+k,true)}
 for(const k of Object.keys(CATI)){const c=CATI[k];if(!c||c.ent==='spawner'||c.ent==='boss')continue;let g=null;try{g=makeObj({id:'wf_'+k,k,x:0,z:0,y:0,r:0,s:1,d:{}},RT.M)}catch(x){continue}if(!g)continue;cnt.objects++;scan(g,'object '+k,false)}
 return JSON.stringify({bad:[...new Set(bad)],cnt})})()`,'no-wireframes');
const r=JSON.parse(out);for(const b of r.bad)console.log('  FAIL '+b);
assert.equal(r.bad.length,0,r.bad.length+' model(s) show wireframes');
assert(r.cnt.enemies>80&&r.cnt.champions>20&&r.cnt.objects>100,'expected to scan every model: '+JSON.stringify(r.cnt));
console.log(`No wireframes: ${r.cnt.enemies} enemies and bosses, ${r.cnt.champions} champions and ${r.cnt.objects} object models scanned.`);
