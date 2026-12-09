'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),http=require('http'),os=require('os'),{spawn}=require('child_process'),WebSocket=require('ws');
const {run:execute,context,scripts,warnings}=require('./fixtures/real-client')();context.assert=assert;const run=(code,name)=>execute('{'+code+'\n}',name);let count=0;
function test(name,fn){fn();count++;console.log('  ok '+name);}
const durable=scripts.find(s=>s.code.includes('const NCSAVE=(()=>{')).code,legacy=scripts.find(s=>s.code.includes('function mergeProg(')).code,server=fs.readFileSync(path.join(__dirname,'../server.js'),'utf8');
const mergeCtx=vm.createContext({assert});vm.runInContext(durable.slice(durable.indexOf('function mv('),durable.indexOf('/* put merged progress'))+'\n'+legacy.slice(legacy.indexOf('function mergeProg('),legacy.indexOf("O.on_('savedata'"))+'\n'+server.slice(server.indexOf('function mergeVal('),server.indexOf('function progScore(')),mergeCtx);
const merge=(a,b)=>JSON.parse(vm.runInContext('JSON.stringify(mergeProgress('+JSON.stringify(a)+','+JSON.stringify(b)+'))',mergeCtx));
test('all three real merge paths prefer prestige over level, XP and old allocated ranks in both directions',()=>{
 vm.runInContext(`const old={PROG:{_hero:{starr:{lv:30,xp:0,pts:0,r:{pm:12,hp:12}},willow:{pr:2,lv:10,xp:8,pts:3,r:{mm:4}}}}},fresh={PROG:{_hero:{starr:{pr:1,lv:1,xp:0,pts:0,r:{}}}}};for(const[a,b]of[[old,fresh],[fresh,old]])for(const m of [merge(a,b),mergeProgress(a,b),JSON.parse(mergeProg(JSON.stringify(a),JSON.stringify(b)))]){assert.equal(JSON.stringify(m.PROG._hero.starr),JSON.stringify(fresh.PROG._hero.starr));assert.equal(m.PROG._hero.willow.pr,2);assert.equal(m.PROG._hero.willow.lv,10);}`,mergeCtx);
});
test('new prestige cycles win over an earlier cycle even after re-leveling to 30',()=>{
 const a={PROG:{_hero:{starr:{pr:4,lv:30,xp:0,pts:0,r:{pm:12}}}}},b={PROG:{_hero:{starr:{pr:5,lv:1,xp:0,pts:0,r:{}}}}};for(const[x,y]of[[a,b],[b,a]])assert.deepEqual(merge(x,y).PROG._hero.starr,b.PROG._hero.starr);
});
test('level and XP still advance within a prestige, with allocations moving as a whole',()=>{
 const a={PROG:{_hero:{starr:{pr:2,lv:3,xp:1,pts:6,r:{pm:0}}}}},b={PROG:{_hero:{starr:{pr:2,lv:4,xp:0,pts:3,r:{hp:6}}}}};assert.deepEqual(merge(a,b).PROG._hero.starr,b.PROG._hero.starr);b.PROG._hero.starr.lv=3;b.PROG._hero.starr.xp=2;assert.deepEqual(merge(a,b).PROG._hero.starr,b.PROG._hero.starr);
});
run(`localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();loadScene('hub',{});STM.hero=Hero.key;`);
test('all 24 champions prestige to level 1 with cleared XP, points and attributes and one cost',()=>{
 run(`for(const k of NCMTowersEngine.HEROS){PROG._hero[k]={pr:0,lv:30,xp:0,pts:0,r:{pm:12,armor:10,hp:12,mm:12}};STM.hero=k;PROG._stars=100000;PRES.reset();PRES.click(k);assert.equal(hrec(k).lv,30);PRES.click(k);assert.equal(hrec(k).pr,1);assert.equal(hrec(k).lv,1);assert.equal(hrec(k).xp,0);assert.equal(hrec(k).pts,0);assert.equal(Object.keys(hrec(k).r).length,0);assert.equal(PROG._stars,99000);}assert.equal(RW.dlv,1);`);
});
test('prestige bonuses apply +10% per cycle to each newly allocated stat rank',()=>{
 run(`const h=hrec('starr');h.r={pm:1,armor:1};for(const pr of [1,2,5,25]){h.pr=pr;const b=statBonus('starr');assert(Math.abs(b.pm-.035*(1+.1*pr))<1e-10);assert(Math.abs(b.armor-3*(1+.1*pr))<1e-10);}h.pr=1;h.r={};applyStats();assert.equal(P.armor,KITS.starr.st.armor);`);
});
test('ordinary browser save/reload retains each champion’s prestige and reset build',()=>{
 run(`saveProg();const saved=localStorage.getItem('nca_prog_v1');assert(saved);delete PROG._hero;loadProg();for(const k of NCMTowersEngine.HEROS){assert.equal(hrec(k).pr,1);assert.equal(hrec(k).lv,1);assert.equal(Object.keys(hrec(k).r).length,0);}`);
});
test('level, cost and maximum-prestige guards remain enforced',()=>{
 run(`const h=hrec('starr');STM.hero='starr';h.lv=29;PRES.reset();PRES.click('starr');assert.equal(h.pr,1);h.lv=30;PROG._stars=0;PRES.reset();PRES.click('starr');PRES.click('starr');assert.equal(h.pr,1);assert.equal(h.lv,30);h.pr=25;PROG._stars=100000;PRES.reset();PRES.click('starr');PRES.click('starr');assert.equal(h.pr,25);assert.equal(h.lv,30);h.pr=1;h.lv=1;h.r={};h.pts=0;saveProg();`);
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 // Browser boundaries: the actual NCSAVE IndexedDB/login/HTTP routines execute unchanged.
 const mirror=new Map(),remote={camp:{PROG:{_hero:{starr:{pr:0,lv:30,xp:0,pts:0,r:{pm:12}}}}},mp:null};mirror.set('prog:camp',JSON.stringify(remote.camp));
 const later=f=>Promise.resolve().then(f);const db={transaction:()=>({objectStore:()=>({get:k=>{const q={};later(()=>{q.result=mirror.get(k);q.onsuccess?.()});return q;},put:(v,k)=>mirror.set(k,v)})})};
 context.indexedDB={open:()=>{const q={};later(()=>{q.result=db;q.onsuccess?.()});return q;}};
 context.fetch=async(url,opt)=>{const m=JSON.parse(opt.body);if(m.op==='put')remote[m.slot]=merge(remote[m.slot],JSON.parse(m.prog));return{ok:true,json:async()=>({ok:true,t:Date.now(),prog:JSON.stringify(remote[m.slot])})};};
 run(`localStorage.setItem('nca_acct',JSON.stringify({token:'test-only-token'}));`);
 await run(`NCSAVE.sync('signin')`);await Promise.resolve();test('actual IndexedDB and account sync cannot resurrect pre-prestige data',()=>{run(`assert.equal(hrec('starr').pr,1);assert.equal(hrec('starr').lv,1);assert.equal(Object.keys(hrec('starr').r).length,0);`);assert.equal(remote.camp.PROG._hero.starr.pr,1);assert.equal(JSON.parse(mirror.get('prog:camp')).PROG._hero.starr.pr,1);});
 run(`hrec('starr').lv=30;hrec('starr').r={pm:12,armor:12};applyKit();rwSync();`);remote.camp.PROG._hero.starr={pr:2,lv:1,xp:0,pts:0,r:{}};await run(`NCSAVE.sync('signin')`);
 test('a higher-prestige account save refreshes the live level display and actual attributes',()=>{run(`assert.equal(hrec('starr').pr,2);assert.equal(hrec('starr').lv,1);assert.equal(RW.dlv,1);assert.equal(P.armor,KITS.starr.st.armor);assert.equal(Object.keys(hrec('starr').r).length,0);`);});
 let resolveOld;const old={PROG:{_hero:{starr:{pr:2,lv:30,xp:0,pts:0,r:{hp:12}}}}};run(`hrec('starr').lv=30;STM.hero='starr';PROG._stars=100000;saveProg();`);
 context.fetch=()=>new Promise(r=>{resolveOld=r;});const pending=run('NCSAVE.upload(false)');run(`PRES.reset();PRES.click('starr');PRES.click('starr');assert.equal(hrec('starr').pr,3);`);resolveOld({ok:true,json:async()=>({ok:true,t:Date.now(),prog:JSON.stringify(old)})});await pending;
 test('a delayed old upload response preserves the new reset and its unsaved/exit-sync flag',()=>{run(`assert.equal(hrec('starr').pr,3);assert.equal(hrec('starr').lv,1);assert.equal(Object.keys(hrec('starr').r).length,0);assert(NCSAVE.status().dirty);`);});
 // Real local HTTP/WebSocket server, isolated account files and a complete restart.
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ncm-prestige-')),port=19900+Math.floor(Math.random()*500),clients=[];let srv;
 async function start(){const p=spawn(process.execPath,[path.join(__dirname,'../server.js')],{env:{...process.env,PORT:String(port),DATA_DIR:dir,COOL_SCALE:'0',AGENTS:'0'},stdio:['ignore','pipe','pipe']});await new Promise((ok,no)=>{p.once('exit',c=>no(new Error('server exit '+c)));p.stdout.on('data',s=>{if(String(s).includes('on :'))ok()});});return p;}
 async function stop(){for(const c of clients.splice(0))c.ws.close();await sleep(50);srv.kill('SIGTERM');await new Promise(r=>srv.once('exit',r));srv=null;}
 function connect(token){return new Promise((ok,no)=>{const ws=new WebSocket('ws://127.0.0.1:'+port),log=[],c={ws,log,send:m=>ws.send(JSON.stringify(m)),wait:async pred=>{for(let i=0;i<150;i++){const m=log.find(pred);if(m)return m;await sleep(20);}throw Error('WS timeout')}};clients.push(c);ws.on('error',no);ws.on('open',()=>c.send({t:'hello',name:token?'':'PrestigeCheck',token,hero:'starr'}));ws.on('message',d=>{const m=JSON.parse(d);log.push(m);if(m.t==='welcome'){c.w=m;ok(c)}});});}
 function prog(token,slot,op,data){return new Promise((ok,no)=>{const b=JSON.stringify({token,slot,op,prog:data&&JSON.stringify(data),final:1}),q=http.request({host:'127.0.0.1',port,path:'/prog',method:'POST',headers:{'content-type':'application/json','content-length':Buffer.byteLength(b)}},r=>{let out='';r.on('data',d=>out+=d);r.on('end',()=>{const j=JSON.parse(out);if(!j.ok)return no(Error(out));ok(j.prog?JSON.parse(j.prog):null);});});q.on('error',no);q.end(b);});}
 try{srv=await start();let c=await connect(),token=c.w.token;const before={PROG:{_hero:{starr:{pr:0,lv:30,xp:0,pts:0,r:{pm:12}},willow:{pr:3,lv:8,xp:10,pts:2,r:{hp:4}}}}},after=JSON.parse(JSON.stringify(before));after.PROG._hero.starr={pr:1,lv:1,xp:0,pts:0,r:{}};
 for(const slot of ['mp','camp']){await prog(token,slot,'put',before);await prog(token,slot,'put',after);const r=await prog(token,slot,'put',before);test('real '+slot+' progress endpoint preserves resets against a stale device',()=>{assert.deepEqual(r.PROG._hero,after.PROG._hero);});}
 c.log.length=0;c.send({t:'save',blob:{nca_prog_v1:JSON.stringify(before)}});await c.wait(m=>m.t==='saved');c.send({t:'loadsave'});const raw=await c.wait(m=>m.t==='savedata');test('legacy WebSocket save cannot overwrite the newer durable prestige',()=>assert.deepEqual(JSON.parse(raw.save.blob.nca_prog_v1).PROG._hero,after.PROG._hero));
 c.send({t:'stat',levels:{starr:1},pres:{starr:1}});c.send({t:'stat',levels:{starr:30},pres:{starr:0}});c.send({t:'appear',hero:'starr',pr:0});await sleep(80);await stop();srv=await start();c=await connect(token);
 for(const slot of ['mp','camp']){const r=await prog(token,slot,'get');test('server restart/login reloads '+slot+' champion prestige and reset attributes',()=>assert.deepEqual(r.PROG._hero,after.PROG._hero));}
 const economy=JSON.parse(fs.readFileSync(path.join(dir,'economy.json'),'utf8')),p=economy.players[c.w.id];test('profile prestige/level also resist stale stat and appearance packets',()=>{assert.equal(p.pres.starr,1);assert.equal(p.levels.starr,1);});
 const hist=path.join(dir,'saves/hist',c.w.id),snapshots=fs.readdirSync(hist);test('daily backup snapshots retain the prestige reset instead of the former higher level',()=>{for(const slot of ['mp','camp']){const file=snapshots.find(f=>f.startsWith(slot+'-')),j=JSON.parse(fs.readFileSync(path.join(hist,file),'utf8'));assert.deepEqual(j.PROG._hero,after.PROG._hero);}});
 await stop();fs.rmSync(dir,{recursive:true,force:true});
 }finally{if(srv)await stop();}
 const faults=warnings.filter(w=>!String(w[0]).startsWith("THREE.MeshLambertMaterial: 'flatShading'"));assert.equal(faults.length,0,faults.map(w=>w.map(v=>v.stack||String(v)).join(' ')).join('\n'));
 console.log(count+' prestige save/reset regression groups passed.');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
