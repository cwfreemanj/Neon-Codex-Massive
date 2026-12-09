'use strict';
const assert=require('node:assert/strict'),http=require('http'),crypto=require('crypto'),fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process'),WebSocket=require('ws');
const C=require('../lib/catalog.json'),service=require('../lib/towers-service');let count=0;
const test=(n,fn)=>{fn();count++;console.log('  ok '+n);};
// Real service with an injected clock: lock-time behavior without changing production time.
let time=1000,seq=0;const rooms=new Map(),online=new Map();const mk=id=>{const c={id,p:{hero:'starr',name:id},ws:{readyState:1},out:[]};online.set(id,c);return c;};
const T=service({rooms,online,send:(c,o)=>c.out.push(o),sendRoom:(r,o)=>{for(const id of r.members)online.get(id).out.push(o);},joinRoom:(c,r)=>{if(c.room){T.leave(c);c.room.members.delete(c.id);}c.room=r;r.members.add(c.id);},now:()=>time,rid:()=>String(++seq)});
const a=mk('a'),b=mk('b'),outsider=mk('outsider');
test('solo entrants share an unstarted public lobby',()=>{T.enter(a);T.enter(b);assert.equal(a.room,b.room);assert.equal(a.room.match.startAt,61000);});
const pub=a.room;
test('private party instances stay separate',()=>{const k=T.prepareParty({id:'p1',members:['outsider','friend']});T.enter(outsider,k);assert.notEqual(outsider.room,pub);assert.equal(outsider.room.private,true);const x=mk('intruder');T.enter(x,k);assert(!x.room);assert(x.out.some(o=>o.kind==='bad'));});
test('no public join at the exact countdown boundary',()=>{time=61000;const c=mk('late');T.enter(c);assert.notEqual(c.room,pub);T.tick();assert.equal(pub.match.phase,'playing');const x=mk('locktest');T.enter(x,pub.id);assert(!x.room);});
test('original members can reconnect while match is locked',()=>{T.leave(a,true);pub.members.delete(a.id);a.room=null;T.enter(a,pub.id);assert.equal(a.room,pub);});
const SECRET='test-expansion-secret',DIR=fs.mkdtempSync(path.join(os.tmpdir(),'ncm-expansion-')),PORT=18800+Math.floor(Math.random()*500),conns=[];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function client(name,token){return new Promise((resolve,reject)=>{const ws=new WebSocket('ws://127.0.0.1:'+PORT),log=[];conns.push(ws);const c={ws,log,send:m=>ws.send(JSON.stringify(m)),wait:async pred=>{for(let i=0;i<120;i++){const m=log.find(pred);if(m)return m;await sleep(25);}throw new Error('message timeout '+name);},clear:()=>log.splice(0)};ws.on('open',()=>c.send({t:'hello',name,token,hero:'starr'}));ws.on('error',reject);ws.on('message',d=>{const m=JSON.parse(d);log.push(m);if(m.t==='welcome'){c.w=m;resolve(c);}});});}
function post(route,data,signed=true){const body=JSON.stringify(data);return new Promise((resolve,reject)=>{const req=http.request({host:'127.0.0.1',port:PORT,path:route,method:'POST',headers:{'content-type':'application/json','x-signature':signed?crypto.createHmac('sha256',SECRET).update(body).digest('hex'):'wrong'}},res=>{let b='';res.on('data',d=>b+=d);res.on('end',()=>resolve({code:res.statusCode,j:JSON.parse(b)}));});req.on('error',reject);req.end(body);});}
async function launch(){const s=spawn(process.execPath,[path.join(__dirname,'../server.js')],{env:{...process.env,PORT:String(PORT),DATA_DIR:DIR,WIX_SHARED_SECRET:SECRET,DEV_GRANT:'0',COOL_SCALE:'0',AGENTS:'0'},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{s.once('exit',code=>reject(new Error('server exited '+code)));s.stdout.on('data',d=>{if(String(d).includes('on :'))resolve();});});return s;}
async function stop(s){for(const c of conns.splice(0))c.close();await sleep(50);s.kill('SIGTERM');await new Promise(r=>s.once('exit',r));}
(async()=>{let srv;try{
 srv=await launch();const A=await client('Buyer'),B=await client('Friend');
 let res=await post('/wix/link',{memberId:'member-one',token:A.w.token,ts:Date.now()},false);test('unsigned account binding rejected',()=>assert.equal(res.code,401));
 res=await post('/wix/link',{memberId:'member-one',token:A.w.token,ts:Date.now()-600000});test('expired account proof rejected',()=>assert.equal(res.code,400));
 res=await post('/wix/link',{memberId:'member-one',token:A.w.token,ts:Date.now()});test('Wix member links to existing game account without losing identity',()=>{assert.equal(res.code,200);assert.equal(res.j.playerId,A.w.id);});
 res=await post('/wix/link',{memberId:'member-one',token:B.w.token,ts:Date.now()});test('member cannot attach to a second game account',()=>assert.equal(res.code,409));
 res=await post('/wix/credit',{memberId:'member-one',orderId:'star-one',sku:'stars_100',stars:100});await A.wait(m=>m.t==='stars'&&m.bal===100);test('confirmed catalog star purchase reaches online account',()=>assert(res.j.credited));
 res=await post('/wix/credit',{memberId:'member-one',orderId:'star-one',sku:'stars_100',stars:100});test('payment retries never double-credit',()=>assert(res.j.duplicate));
 for(const stars of [0,-1,1.5,null]){res=await post('/wix/credit',{memberId:'member-one',orderId:'bad-'+stars,stars});test('invalid signed legacy amount '+stars+' rejected',()=>assert.equal(res.code,400));}
 res=await post('/wix/credit',{memberId:'member-one',orderId:'bad-sku',sku:'champ_imaginary'});test('unknown champion SKU rejected',()=>assert.equal(res.code,400));
 res=await post('/wix/credit',{memberId:'member-one',orderId:'tampered',sku:'stars_100',stars:10000});test('catalog star amount cannot be changed',()=>assert.equal(res.code,400));
 for(const product of Object.values(C).filter(p=>p.heroes)){res=await post('/wix/credit',{memberId:'member-one',orderId:'o-'+product.sku,sku:product.sku});assert.equal(res.code,200);}
 A.send({t:'ent'});let ent=await A.wait(m=>m.t==='ent'&&m.ent.skins&&m.ent.skins.luxio);test('all champion SKUs and promotional bundle deliver',()=>{assert.equal(Object.keys(ent.ent.heroes).length,18);assert(ent.ent.skins.lucia&&ent.ent.skins.luxio);});
 test('only the requested six champions cost $5.99; other paid champions $2.99',()=>{const expensive=Object.values(C).filter(p=>p.kind==='champion'&&p.price===5.99).flatMap(p=>p.heroes).sort();assert.deepEqual(expensive,['alita','convex','lucia','luxio','prime','rhoka']);assert(Object.values(C).filter(p=>p.kind==='champion'&&!expensive.includes(p.heroes[0])).every(p=>p.price===2.99));});
 A.clear();B.clear();A.send({t:'towers',op:'join'});const enter=await A.wait(m=>m.t==='towers_enter');B.send({t:'towers',op:'join'});const enterB=await B.wait(m=>m.t==='towers_enter');test('WebSocket matchmaking joins the same open lobby',()=>assert.equal(enter.inst,enterB.inst));
 A.send({t:'towers',op:'team',team:'red'});const warp=await A.wait(m=>m.t==='towers_warp');test('terminal selection warps to team spawn',()=>{assert.equal(warp.team,'red');assert.equal(warp.x,68);});
 A.send({t:'co',d:{k:'kl',cn:1}});await sleep(100);test('story co-op packets cannot control Towers enemies',()=>assert(!B.log.some(m=>m.t==='co')));
 // The normal story-mode party ready protocol also protects Towers.
 const C1=await client('Leader'),D=await client('Member');C1.send({t:'party',op:'invite',id:D.w.id});await D.wait(m=>m.t==='invite');D.send({t:'party',op:'accept',id:C1.w.id});await C1.wait(m=>m.t==='party'&&m.party);C1.clear();D.clear();C1.send({t:'towers',op:'join'});await D.wait(m=>m.t==='ready');await sleep(60);test('party waits for every member to accept',()=>assert(!C1.log.some(m=>m.t==='go')));D.send({t:'ready',op:'answer',ok:true});const go=await C1.wait(m=>m.t==='go');test('accepted party gets its own Towers instance',()=>{assert.equal(go.dest.type,'towers');assert(go.inst.startsWith('tw:p:'));assert.notEqual(go.inst,enter.inst);});
 for(const c of [C1,D])c.send({t:'join',scene:'ncm-towers',inst:go.inst});const state=await D.wait(m=>m.t==='towers_state'&&m.state.private);test('private map contains both accepted party members',()=>assert.equal(state.state.roster.length,2));
 const originalToken=A.w.token;await stop(srv);srv=await launch();const again=await client('',originalToken);test('wallet and entitlements survive server restart atomically',()=>{assert.equal(again.w.stars,100);assert(again.w.ent.heroes.prime);assert(again.w.ent.skins.luxio);assert(fs.existsSync(path.join(DIR,'economy.json')));});
 res=await post('/wix/credit',{memberId:'member-one',orderId:'star-one',sku:'stars_100',stars:100});test('idempotency survives server restart',()=>assert(res.j.duplicate));
 await stop(srv);srv=null;fs.rmSync(DIR,{recursive:true,force:true});console.log(count+' expansion integration/service checks passed.');
 }catch(e){console.error(e);process.exitCode=1;}finally{if(srv)await stop(srv);}
})();
