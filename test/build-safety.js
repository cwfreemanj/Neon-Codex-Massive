'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const fixture=require('./fixtures/real-client'),codec=require('../client/extensions/build-safety');
let count=0;const ok=name=>{count++;console.log('  ok '+name)};
// IndexedDB is the boundary; shipped transaction/backup/recovery code executes unchanged.
function indexedBoundary(){
 const data=new Map(),state={fail:false};
 const db={objectStoreNames:{contains:()=>true},transaction(name,mode){
  const draft=new Map(data),tx={};let scheduled=false;
  const commit=()=>{if(scheduled)return;scheduled=true;setImmediate(()=>{if(mode==='readwrite'&&state.fail){tx.onabort?.();return}if(mode==='readwrite'){data.clear();for(const[k,v]of draft)data.set(k,v)}tx.oncomplete?.()})};
  tx.objectStore=()=>({get(k){const q={};setImmediate(()=>{q.result=draft.get(k);q.onsuccess?.();commit()});return q},put(v,k){draft.set(k,structuredClone(v));commit()},delete(k){draft.delete(k);commit()}});return tx;
 }};
 return{data,state,api:{open(){const q={};setImmediate(()=>{q.result=db;q.onsuccess?.()});return q}}};
}
function make(db){const f=fixture({html:process.env.NCM_CLIENT_HTML});f.context.assert=assert;if(db)f.context.indexedDB=db.api;return f;}
function init(f){f.run(`localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();BLD.ensure();loadScene('mine-1',{});setMode('build');`)}
(async()=>{
 const legacy={ver:3,order:['a'],scenes:{a:{id:'a',w:250,d:250,h:Array(63001).fill(0),p:Array(63001).fill(2),objs:[{k:'portalS',c:{misc:'#ff44cc'}}]}}};legacy.scenes.a.h[31200]=37;
 const packed=codec.stringify(legacy);assert(packed.length<JSON.stringify(legacy).length/50);assert.deepEqual(codec.parse(packed).scenes,legacy.scenes);assert.deepEqual(codec.parse(JSON.stringify(legacy)),legacy);assert.throws(()=>codec.decode({codec:'rle1',length:10,runs:[0,9]},10));assert.throws(()=>codec.decode({codec:'rle1',length:10,runs:[0,10]},20));
 ok('lossless full-resolution terrain codec, legacy saves and invalid backup validation');
 const db=indexedBoundary(),f=make(db),run=f.run;init(f);
 run(`createScene({name:'Edited 250',type:'dungeon',parent:'mine-1',w:250,d:250,theme:'codex',mood:'night',ground:'grass',terrain:'flat',ret:true,door:true});`);
 // This throws the exact screenshot error in the unpatched recolor().
 run(`{const M=HUB.mats(PALS.codex);for(const key of ['portalS','rift']){const g=CATI[key].make(M,CATI[key].dd||{});const shader=[];g.traverse(n=>{if(n.material?.isShaderMaterial)shader.push(n.material)});assert(shader.length);HUB.recolor(g,M,{misc:'#ff44cc',stone:'#ffaa33',glow:'#cc77ff'});for(const m of shader)assert.equal(m.color,undefined);const o=newObj(key,8,8,{c:{misc:'#ff44cc',stone:'#ffaa33',glow:'#cc77ff'}});addObj(o);assert(RT.inst.has(o.id));}const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x777777}),mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat);M._role.set(mat,'stone');g.add(mesh);HUB.recolor(g,M,{stone:'#ff00cc'});assert.equal(mesh.material.color.getHex(),0xff00cc);HUB.recolor(g,M,{});assert.equal(mesh.material,mat);}`);
 ok('recolored portals/rifts load safely; ordinary model colors still apply/reset');
 run(`{for(let j=112;j<=140;j++)for(let i=110;i<=137;i++){RT.terr.h[j*RT.terr.vx+i]=Math.round(Math.sin(i*.1)*30)*.05;RT.terr.p[j*RT.terr.vx+i]=3;}for(let i=0;i<35;i++)addObj(newObj(i%2?'tree':'dwall',i*3-55,12));terrainChanged(true);}`);
 run(`{const whole=RT.terr.build(S.ground,RT.pal);assert.equal(RT.tmesh.children.reduce((n,c)=>n+c.geometry.attributes.position.count,0),whole.attributes.position.count);const before=new Map([...RT.tmesh.userData.chunks].map(([k,m])=>[k,m.geometry]));rebuildTerrainMesh([119,119,123,123]);let changed=0;for(const[k,m]of RT.tmesh.userData.chunks)if(before.get(k)!==m.geometry)changed++;assert(changed>0&&changed<=4);const top=new Map();for(let i=0;i<250*250*6;i+=3){const p=whole.attributes.position,key=[p.getX(i),p.getZ(i),p.getX(i+1),p.getZ(i+1),p.getX(i+2),p.getZ(i+2)].join(',');top.set(key,{pos:Array.from(p.array.slice(i*3,i*3+9)),col:Array.from(whole.attributes.color.array.slice(i*3,i*3+9))});}let triangles=0;for(const c of RT.tmesh.children){const p=c.geometry.attributes.position,colors=c.geometry.attributes.color;for(let i=0;i<p.count;i+=3){const key=[p.getX(i),p.getZ(i),p.getX(i+1),p.getZ(i+1),p.getX(i+2),p.getZ(i+2)].join(',');const t=top.get(key);if(!t)continue;assert.deepEqual(Array.from(p.array.slice(i*3,i*3+9)),t.pos);assert.deepEqual(Array.from(colors.array.slice(i*3,i*3+9)),t.col);triangles++;}}assert.equal(triangles,250*250*2);whole.dispose();}`);
 ok('250×250 chunks retain every triangle/height/color; brush region rebuilds at most four chunks');
 run(`{const m=RT.tmesh.children[0].material;S.ground='grid';rebuildTerrainMesh();assert.notEqual(RT.tmesh.children[0].material,m);assert(RT.tmesh.children[0].material.emissiveMap);S.ground='grass';rebuildTerrainMesh();assert.equal(RT.tmesh.children[0].material.emissiveMap,null);}`);
 run(`{const baseline=snap();pushUndo();TB.mode='paint';TB.paint=2;TB.r=3;const before=new Map([...RT.tmesh.userData.chunks].map(([k,m])=>[k,m.geometry]));brushApply(-5,-5,.2);terrainFlush(true);assert.equal(RT.terr.P(-5,-5),2);let n=0;for(const[k,m]of RT.tmesh.userData.chunks)if(before.get(k)!==m.geometry)n++;assert(n>0&&n<=4);const edited=snap();doUndo();assert.deepEqual(S.h,baseline.h);assert.deepEqual(S.p,baseline.p);doRedo();assert.deepEqual(S.h,edited.h);assert.deepEqual(S.p,edited.p);}`);
 ok('real paint brush updates nearby sections and terrain Undo/Redo stays intact');
 run(`S.objs.push({id:'missing-test',k:'missing_custom_model',x:0,z:0,y:0,s:1,r:0,d:{original:'retained'}});`);
 assert.equal(await run('BLD.save()'),true);
 const expected=run('JSON.stringify(S)'),id=run('S.id');f.context.expected=expected;f.context.testId=id;
 for(let n=0;n<3;n++)run(`setMode('play');assert.equal(MODE,'play');assert(playOn);assert(heroG.visible);assert(RT.inst.size>=38);assert(JSON.stringify(S)===expected,'complete scene changed during Play');setMode('build');assert.equal(MODE,'build');`);
 await run('persist.pending');
 ok('edited 250×250 map, 35 props, recolored effects and missing asset survive repeated Play/Build');
 run(`loadScene('mine-1',{});setMode('play');travel(testId);updTransition(.46);assert.equal(S.id,testId);assert(playOn);updTransition(.6);assert.equal(transition,null);assert(JSON.stringify(S)===expected,'complete scene changed during Play');`);
 ok('portal entry starts the player and retains all placements');
 run(`setMode('build');RT.terr.h[0]=7.25;RT.terr.p[0]=3;TB.dirty=true;const originalSet=localStorage.setItem;localStorage.setItem=function(k,v){if(k==='nca_studio_v3')throw Error('QuotaExceededError');return originalSet.call(this,k,v)};dirty();`);
 assert.equal(await run('BLD.save()'),true);assert.equal(run('BLD.dirty'),false);assert.equal(run('JSON.parse(studioStoredText()).savedAt'),db.data.get('current:camp').at);assert.equal(codec.parse(db.data.get('current:camp').text).scenes[id].h[0],145);
 ok('storage quota failure waits for IndexedDB commit and includes active terrain edit');
 const reload=make(db);reload.context.testId=id;reload.context.savedLocal=run("localStorage.getItem('nca_studio_v3')");reload.run(`localStorage.setItem('nca_studio_v3',savedLocal);`);await reload.run('NCM_BUILD_STORE.recover()');reload.run(`assert(restore());assert.equal(DB.scenes[testId].h[0],145);assert.equal(DB.scenes[testId].p[0],3);assert(DB.scenes[testId].objs.some(o=>o.id==='missing-test'));`);
 ok('fresh session restores committed terrain/objects over stale localStorage');
 const previous=db.data.get('current:camp').text;run(`RT.terr.h[0]=9.5;dirty();`);assert.equal(await run('BLD.save()'),true);assert.equal(db.data.get('previous:camp').text,previous);
 ok('previous committed build retained for recovery');
 db.state.fail=true;run(`RT.terr.h[1]=8;dirty();`);const beforeFail=db.data.get('current:camp').text;assert.equal(await run('BLD.save()'),false);assert.equal(run('BLD.dirty'),true);run(`BLD.ui();assert.notEqual($('saved').textContent,'Saved ✓');setMode('play');`);await run('persist.pending');await Promise.resolve();assert.equal(run('MODE'),'build');assert.equal(run('RT.terr.h[1]'),8);assert.equal(db.data.get('current:camp').text,beforeFail);
 run(`openScene('mine-1');`);await run('persist.pending');await Promise.resolve();assert.equal(run('S.id'),id);
 ok('both stores fail: edits retained, no false Saved label, Play/scene switching cancelled');
 db.state.fail=false;run(`PROF.cur='mp';`);await run(`NCM_BUILD_STORE.record(JSON.stringify({savedAt:100,profile:'mp'}))`);assert(db.data.has('current:mp'));assert.equal(db.data.get('current:camp').text,beforeFail);await run(`NCM_BUILD_STORE.clear('mp')`);assert(!db.data.has('current:mp'));assert(db.data.has('current:camp'));
 ok('Campaign/Multiplayer backup isolation and profile reset');
 // Test the actual cloud blob builder and account-save preservation boundary.
 run(`localStorage.setItem=originalSet;PROF.cur='camp';NET.authed=true;NET.hold=false;NET.merging=false;NET.srvSave=false;saveProg();NET.testPackets=[];NET.send=m=>NET.testPackets.push(m);localStorage.setItem('nca_studio_v3',JSON.stringify({savedAt:Date.now()+10000,oversize:'x'.repeat(1700000)}));NET.cloudPush(true);assert.equal(NET.testPackets.at(-1).t,'save');assert.equal(NET.testPackets.at(-1).blob.nca_studio_v3,undefined);assert(NET.buildSaveOmitted);`);
 const vm=require('node:vm'),server=fs.readFileSync(path.join(__dirname,'../server.js'),'utf8');let account={t:1,blob:{nca_studio_v3:'previous full build',nca_designs_v1:'previous models',nca_heropicked:'1'}},ack;
 const ctx=vm.createContext({clearTimeout,console,now:()=>10,getBlob:()=>account,putBlob:(kind,id,v)=>account=v,send:(c,m)=>ack=m});vm.runInContext(server.slice(server.indexOf('function applySave('),server.indexOf('function applyHub(')),ctx);
 ctx.client={p:{id:'test'},savePend:{nca_prog_v1:'{}'}};vm.runInContext('applySave(client)',ctx);assert.equal(account.blob.nca_studio_v3,'previous full build');assert.equal(account.blob.nca_designs_v1,'previous models');assert.equal(ack.t,'saved');ctx.client.savePend={nca_prog_v1:'{}',nca_studio_v3:'new full build'};vm.runInContext('applySave(client)',ctx);assert.equal(account.blob.nca_studio_v3,'new full build');
 ok('oversize account sync is flagged and cannot erase the previously saved build/models');
 // Recovery export must read the live unsaved heightfield without changing the original data.
 f.context.Blob=class extends Blob{constructor(...args){super(...args);f.context.recoveredBlob=this}};
 f.context.URL={createObjectURL:()=> 'blob:test-backup',revokeObjectURL(){}};
 run(`window.__studio={DB,RT,get S(){return S}};`);const originalScene=run('JSON.stringify(S)');
 run(fs.readFileSync(path.join(__dirname,'../../scripts/recover-open-tab.js'),'utf8'),'recover-open-tab.js');
 const recovered=JSON.parse(await f.context.recoveredBlob.text());assert.equal(recovered.scenes[id].h[1],160);assert.equal(run('JSON.stringify(S)'),originalScene);
 ok('old-tab recovery script exports live unsaved terrain without mutating scene/save data');
 const errors=f.warnings.filter(w=>!String(w[0]).startsWith("THREE.MeshLambertMaterial: 'flatShading'")&&!String(w[0]).startsWith("Cloud save omitted "));assert.equal(errors.length,0,errors.map(String).join('\n'));
 console.log(count+' build-save/loading regression groups passed.');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
