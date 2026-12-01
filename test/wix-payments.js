/* Execute the shipped Wix service against API-shaped mocks. No card checkout. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto');
const CATALOG=require('../lib/catalog.json'),rows=new Map(),posted=[],created=[];let user='member-a',failDelivery=false,sequence=0,passed=0;
const secretResponses={NCA_SECRET:{value:'secret'},NCA_SERVER_HTTP:{value:'https://server.example'}};
const clone=x=>structuredClone(x),DATA={get:async(c,id)=>{if(!rows.has(id))throw new Error('not found');return clone(rows.get(id));},insert:async(c,r)=>{rows.set(r._id,{...clone(r),_createdDate:new Date()});return clone(r);},update:async(c,r)=>{rows.set(r._id,clone(r));return clone(r);},query:()=>{let filter=()=>true;const q={eq:(k,v)=>{const old=filter;filter=r=>old(r)&&r[k]===v;return q;},ge:()=>q,count:async()=>[...rows.values()].filter(filter).length,limit:()=>q,find:async()=>({items:[...rows.values()].filter(filter).map(clone),hasNext:()=>false})};return q;}};
const context={console,Date,Math,Object,Number,String,Promise,Array,Error,CATALOG,wixData:DATA,wixPayBackend:{createPayment:async info=>{created.push(clone(info));return{id:'pay-'+(++sequence)}}},currentMember:{getMember:async()=>({_id:user})},secrets:{getSecretValue:async n=>secretResponses[n]},elevate:fn=>fn,createHmac:crypto.createHmac,fetch:async(url,o)=>{assert.equal(o.headers['x-signature'],crypto.createHmac('sha256','secret').update(o.body).digest('hex'));const body=JSON.parse(o.body);posted.push({url,body});if(url.endsWith('/wix/credit')&&failDelivery)return{ok:false,json:async()=>({ok:false,error:'server offline'})};return{ok:true,json:async()=>({ok:true,playerId:'p1',credited:true})};}};
vm.createContext(context);let source=fs.readFileSync(path.join(__dirname,'../../wix/backend/ncm-service.js'),'utf8').replace(/^import .*;\n/gm,'').replace(/^export /gm,'');vm.runInContext(source,context);const service=vm.runInContext('({identity,createOrder,orderStatus,paymentUpdate,retryPaidOrders})',context);
const test=async(n,f)=>{await f();passed++;console.log('  ok '+n);};
(async()=>{
 await test('backend-owned SKU price and member binding',async()=>{const o=await service.createOrder('stars_100','a'.repeat(48));assert.equal(o.amount,.99);assert.equal(created[0].amount,.99);assert.equal(created[0].currency,'USD');assert.equal(rows.get(o.paymentId).memberId,'member-a');assert.equal(posted[0].body.memberId,'member-a');});
 await test('browser polling and Pending events cannot grant purchases',async()=>{const o=await service.orderStatus('pay-1');assert(!o.paid&&!o.delivered);await service.paymentUpdate({status:'Pending',payment:{id:'pay-1'}});assert.equal(posted.filter(x=>x.url.endsWith('/wix/credit')).length,0);});
 await test('Successful Wix backend event grants exact catalog stars once',async()=>{const e={status:'Successful',payment:{id:'pay-1',amount:.99,currency:'USD'},transactionId:'tx-1'};await service.paymentUpdate(e);await service.paymentUpdate(e);const calls=posted.filter(x=>x.url.endsWith('/wix/credit'));assert.equal(calls.length,1);assert.equal(calls[0].body.stars,100);assert.equal(calls[0].body.orderId,'pay-1');assert(rows.get('pay-1').paid&&rows.get('pay-1').delivered);});
 await test('amount mismatch rejects fulfillment',async()=>{const o=await service.createOrder('champ_lucia','a'.repeat(48));await assert.rejects(()=>service.paymentUpdate({status:'Successful',payment:{id:o.paymentId,amount:.01,currency:'USD'}}),/mismatch/);assert(!rows.get(o.paymentId).paid);});
 await test('delivery failures remain paid and are safely retried',async()=>{const o=await service.createOrder('bundle_corinth','a'.repeat(48));failDelivery=true;await assert.rejects(()=>service.paymentUpdate({status:'Successful',payment:{id:o.paymentId,amount:10.99,currency:'USD'}}),/offline/);assert(rows.get(o.paymentId).paid&&!rows.get(o.paymentId).delivered);failDelivery=false;await service.retryPaidOrders();assert(rows.get(o.paymentId).delivered);});
 await test('members cannot inspect another member order',async()=>{user='member-b';await assert.rejects(()=>service.orderStatus('pay-1'),/not found/);user='member-a';});
 await test('unknown SKUs, invalid game tokens, unrelated payment events rejected or ignored',async()=>{await assert.rejects(()=>service.createOrder('champ_fake','a'.repeat(48)),/Unknown/);await assert.rejects(()=>service.identity('bad-token'),/Sign in/);await service.paymentUpdate({status:'Successful',payment:{id:'another-game',amount:3,currency:'USD'}});});
 await test('v2 response values sign identity and link requests without leaking secrets',async()=>{
  const r=await service.identity('a'.repeat(48));assert.equal(r.id,'member-a');
  assert.equal(r.sig,crypto.createHmac('sha256','secret').update(r.id+'|'+r.ts).digest('hex'));
  assert.deepEqual(Object.keys(r).sort(),['id','sig','ts']);
  assert(posted.every(p=>p.url.startsWith('https://server.example/wix/')));
 });
 await test('trailing slash is removed from the unwrapped HTTPS URL',async()=>{
  secretResponses.NCA_SERVER_HTTP={value:'https://server.example/'};
  try{await service.identity('a'.repeat(48));assert.equal(posted.at(-1).url,'https://server.example/wix/link');}
  finally{secretResponses.NCA_SERVER_HTTP={value:'https://server.example'};}
 });
 await test('missing, empty and non-string secret values reject before network/payment writes',async()=>{
  for(const name of ['NCA_SECRET','NCA_SERVER_HTTP'])for(const bad of [undefined,null,{}, {value:null},{value:''},{value:'   '},{value:42}]){
   const old=secretResponses[name],calls=posted.length,payments=created.length;
   secretResponses[name]=bad;
   try{await assert.rejects(()=>service.createOrder('stars_100','a'.repeat(48)),new RegExp('Missing or empty Wix secret: '+name));assert.equal(posted.length,calls);assert.equal(created.length,payments);}
   finally{secretResponses[name]=old;}
  }
 });
 await test('non-HTTPS URL still rejects after unwrapping',async()=>{
  const old=secretResponses.NCA_SERVER_HTTP,calls=posted.length;secretResponses.NCA_SERVER_HTTP={value:'http://server.example'};
  try{await assert.rejects(()=>service.identity('a'.repeat(48)),/HTTPS game server URL/);assert.equal(posted.length,calls);}
  finally{secretResponses.NCA_SERVER_HTTP=old;}
 });
 const web=fs.readFileSync(path.join(__dirname,'../../wix/backend/ncm.web.js'),'utf8');assert(web.includes('webMethod(Permissions.SiteMember, create)'));assert(web.includes('webMethod(Permissions.Admin, retryPaidOrders)'));assert(!web.includes('creditStars'));
 console.log(passed+' Wix payment mock tests passed; live Wix checkout still requires installation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
