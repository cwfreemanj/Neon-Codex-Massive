'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const {run:execute,context,warnings}=require('./fixtures/real-client')({html:process.env.NCM_CLIENT_HTML});
context.assert=assert;const run=code=>execute('{'+code+'\n}');let passed=0;
const test=(name,fn)=>{fn();passed++;console.log('  ok '+name);};
run(`localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();loadScene('hub',{});`);
test('champion card clicks cannot enter the appearance color picker',()=>run(`
 const old=Edit.tab;Edit.tab='look';const card={dataset:{hero:'lucia'}};
 try{assert.doesNotThrow(()=>$('rbody').events.get('click')({target:{dataset:{},closest:s=>s==='[data-hero]'?card:null}}));}finally{Edit.tab=old;}
`));
test('actual appearance swatches retain their color picker behavior',()=>run(`
 const old=Edit.tab,picker=openPicker,role=Object.keys(CHRN)[0],swatch={dataset:{heroColor:role},style:{}};let calls=0;Edit.tab='look';
 try{openPicker=(el,value)=>{calls++;assert.equal(el,swatch);assert.equal(value,palHex(Hero.key,role));};$('rbody').events.get('click')({target:{dataset:{},closest:s=>s==='[data-hero-color]'?swatch:null}});assert.equal(calls,1);}finally{openPicker=picker;Edit.tab=old;}
`));
test('denied pointer capture has a rejection handler and is not retried automatically',()=>run(`
 let calls=0,handled=0;const old=cv.requestPointerLock;
 try{cv.requestPointerLock=()=>{calls++;return{catch:fn=>{handled++;fn(new Error('gesture required'));}};};MGC.requestLock();assert.equal(calls,1);assert.equal(handled,1);}finally{cv.requestPointerLock=old;}
`));
let buyMessage;
test('game Buy sends one SKU request to the configured Wix parent and releases pointer capture',()=>{
 context.captureBuy=(m,origin)=>{assert.equal(origin,'https://www.getfirstpage.com');buyMessage=JSON.parse(JSON.stringify(m));};
 run(`localStorage.setItem('nca_acct',JSON.stringify({token:'a'.repeat(48)}));NET.authed=true;WIX.embedded=true;WIX.test=false;
  let released=0;window.postMessage=captureBuy;document.pointerLockElement=cv;document.exitPointerLock=()=>{released++;document.pointerLockElement=null;};
  WIX.buy('stars_100',()=>{});assert(NCM_SHOP.busy);assert.equal(released,1);`);
 assert.equal(buyMessage.type,'buy');assert.equal(buyMessage.sku,'stars_100');assert.equal(buyMessage.source,'nca');assert.equal(buyMessage.gameToken,'a'.repeat(48));assert(!('price' in buyMessage));
});
test('repeated Buy clicks do not post a second checkout request',()=>{
 let count=0;context.captureDuplicate=()=>count++;run(`window.postMessage=captureDuplicate;WIX.buy('stars_100',r=>assert(!r.ok));`);assert.equal(count,0);
});
const pageSource=fs.readFileSync(path.join(__dirname,'../../wix/page-code/neon-codex-massive.js'),'utf8').replace(/^import .*;\n/gm,'');
function wixPage({cancel=false,fail=false}={}){
 const calls=[],replies=[];let handler;
 const game={onMessage:fn=>{handler=fn;},postMessage:m=>replies.push(m)};
 const $w=id=>{assert.equal(id,'#game');return game;};$w.onReady=fn=>fn();
 const ctx={$w,Promise,String,setTimeout,authentication:{promptLogin:async()=>calls.push('login')},wixLocationFrontend:{query:{}},
 getMemberSession:async()=>({loggedIn:true}),getIdentity:async token=>{assert.equal(token,buyMessage.gameToken);if(fail)throw Error('Account link failed');calls.push('identity');return{id:'wix-member',ts:1,sig:'test-only'};},
 createOrder:async(sku,token)=>{assert.equal(sku,'stars_100');assert.equal(token,buyMessage.gameToken);calls.push('createOrder');return{paymentId:'wix-payment-1'};},
 wixPayFrontend:{startPayment:async id=>{assert.equal(id,'wix-payment-1');calls.push('startPayment');return{status:cancel?'Cancelled':'Successful'};}},
 getOrderStatus:async id=>{assert.equal(id,'wix-payment-1');calls.push('orderStatus');return{paid:!cancel,delivered:!cancel};}};
 vm.createContext(ctx);vm.runInContext(pageSource,ctx);return{calls,replies,handler};
}
(async()=>{
 const page=wixPage();await page.handler({data:buyMessage});
 test('actual Wix page code calls the native startPayment popup with the backend payment ID',()=>{
  assert.deepEqual(page.calls,['identity','createOrder','startPayment','orderStatus']);const result=page.replies.find(r=>r.type==='buyResult');assert(result.ok&&result.delivered);assert.equal(result.requestId,buyMessage.requestId);
 });
 const cancelled=wixPage({cancel:true});await cancelled.handler({data:buyMessage});
 test('cancelling the Wix popup does not confirm a purchase',()=>{const r=cancelled.replies.find(r=>r.type==='buyResult');assert(!r.ok&&!r.delivered);});
 const failed=wixPage({fail:true});await failed.handler({data:buyMessage});
 test('pre-checkout errors are returned to the game rather than opening an invalid payment',()=>{assert(!failed.calls.includes('startPayment'));const r=failed.replies.find(r=>r.type==='buyResult');assert(!r.ok);assert.equal(r.error,'Account link failed');});
 const faults=warnings.filter(w=>!String(w[0]).startsWith("THREE.MeshLambertMaterial: 'flatShading'"));assert.equal(faults.length,0);
 console.log(passed+' checkout UI/bridge regression groups passed; Wix popup boundary mocked.');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
