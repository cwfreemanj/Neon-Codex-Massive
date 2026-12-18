'use strict';
/* Ground contact: every enemy and boss that walks must stand on the ground.
 * Spawns each walking kind the game defines (all books, extensions included) in the real client and measures the lowest
 * solid point of its model against the point it stands on. A gap over GAP metres fails, so a floating model can never ship again.
 * Flyers and the few kinds listed in HOVER (they float by design) are skipped. Run: node test/ground-contact.js */
const assert=require('node:assert/strict'),path=require('path'),client=require('./fixtures/real-client');
const {run,context}=client({html:path.join(__dirname,'../../index.html')});context.assert=assert;
const GAP=.15;
const HOVER=['quietling','weepingmask'];   // wisp-like foes (and Book V's floating mask) that drift above the floor on purpose
const out=run(`(()=>{localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();BLD.ensure();loadScene('mine-1',{});setMode('play');
 const kinds=Object.keys(EDEF).filter(k=>CATI[k]&&!EDEF[k].fly&&!EDEF[k].wall&&(ENEMY_ALIAS[k]||k)===k),res=[];
 for(const k of kinds){let e=null;try{e=spawnEnemy(k,0,0,'gc',null,{})}catch(x){res.push({k,err:String(x).slice(0,120)});continue}if(!e||!e.g){res.push({k,err:'no model'});continue}
  if(e.fly){continue}
  e.g.position.set(e.x,e.y,e.z);e.g.updateMatrixWorld(true);let mn=Infinity;
  e.g.traverse(o=>{if(!o.isMesh||!o.visible)return;const m=o.material;if(!m||Array.isArray(m)||m.blending===THREE.AdditiveBlending||m.opacity<.6||m.side===THREE.BackSide)return;
   let v=true,q=o;while(q&&q!==e.g){if(q.visible===false){v=false;break}q=q.parent}if(!v)return;const b=new THREE.Box3().setFromObject(o);if(Number.isFinite(b.min.y))mn=Math.min(mn,b.min.y)});
  res.push({k,boss:!!e.boss,gap:+(mn-e.y).toFixed(3)});e.dead=true;try{EG.remove(e.g)}catch(x){}}
 return JSON.stringify(res)})()`,'ground-contact');
const res=JSON.parse(out);let checked=0;const bad=[];
for(const r of res){if(r.err){bad.push(r.k+': '+r.err);continue}if(HOVER.includes(r.k))continue;checked++;if(r.gap>GAP)bad.push(`${r.k}${r.boss?' (boss)':''} floats ${r.gap.toFixed(2)} m above the ground`)}
for(const b of bad)console.log('  FAIL '+b);
assert.equal(bad.length,0,bad.length+' model(s) do not touch the ground');
assert(checked>40,'expected to check every walking kind, checked '+checked);
console.log(`${checked} walking enemy and boss models stand on the ground (gap ≤ ${GAP} m).`);
