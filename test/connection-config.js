/* Regression for the actual production artifact, not just the development client. */
'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),os=require('os'),{spawnSync}=require('child_process');
const ROOT=path.resolve(__dirname,'../..'),expected=require('./fixtures/production-connection.json').server;
const read=p=>fs.readFileSync(p,'utf8');
const rootHtml=read(path.join(ROOT,'index.html')),clientHtml=read(path.join(ROOT,'nca_server/client/hub_showcase.html'));
const config=html=>{const m=html.match(/<script id="nca-config">([\s\S]*?)<\/script>/);assert(m,'NCA_CONFIG script is present');return m[1];};
const netScript=[...rootHtml.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const NET=(()=>{'));
const resolver=netScript.slice(netScript.indexOf('O.url=()=>{'),netScript.indexOf('O.httpUrl='));
function resolve(html,href='https://game.example/index.html',remembered=''){
 const parsed=new URL(href),local=new Map(remembered?[['nca_server',remembered]]:[]),ctx={window:{},location:{pathname:parsed.pathname,protocol:parsed.protocol,host:parsed.host,hostname:parsed.hostname,search:parsed.search},URLSearchParams,Map,local};
 vm.createContext(ctx);vm.runInContext(config(html),ctx);vm.runInContext('const CFG=window.NCA_CONFIG;const O={};function ls(k,v){if(v===undefined)return local.get(k)||null;local.set(k,v);}'+resolver+';var result=O.url();',ctx);
 return {url:ctx.result,settings:JSON.parse(JSON.stringify(ctx.window.NCA_CONFIG)),local};
}
let passed=0;function test(name,fn){fn();passed++;console.log('  ok '+name);}
test('both shipped clients retain the original production Railway address',()=>{assert.equal(resolve(rootHtml).url,expected);assert.equal(resolve(clientHtml).url,expected);});
test('first launch from a downloaded HTML file needs no cached setting',()=>assert.equal(resolve(rootHtml,'file:///C:/games/index.html').url,expected));
test('static and Wix game hosts both use the existing Railway service',()=>{for(const url of ['https://example.github.io/ncm/index.html','https://www.getfirstpage.com/play-neon-codex-massive','https://static.example/play/'])assert.equal(resolve(rootHtml,url).url,expected);});
test('an explicit local test server override still works',()=>assert.equal(resolve(rootHtml,'http://localhost:8080/play/?server=ws://localhost:8080').url,'ws://localhost:8080'));
test('existing saved connection preferences remain supported',()=>assert.equal(resolve(rootHtml,'https://game.example/index.html','wss://other.example').url,'wss://other.example'));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ncm-build-config-'));
function fixture(server){
 const dir=fs.mkdtempSync(path.join(temp,'case-'));
 for(const part of ['scripts','nca_server/lib','nca_server/client/extensions','wix/backend'])fs.mkdirSync(path.join(dir,part),{recursive:true});
 fs.copyFileSync(path.join(ROOT,'scripts/build-client.py'),path.join(dir,'scripts/build-client.py'));
 for(const filename of ['catalog.json','towers-engine.js','story-enemies.json'])fs.copyFileSync(path.join(ROOT,'nca_server/lib',filename),path.join(dir,'nca_server/lib',filename));
 for(const filename of fs.readdirSync(path.join(ROOT,'nca_server/client/extensions')))fs.copyFileSync(path.join(ROOT,'nca_server/client/extensions',filename),path.join(dir,'nca_server/client/extensions',filename));
 const cfg='window.NCA_CONFIG='+JSON.stringify({server,shopUrl:'https://shop.example/store',wixOrigins:['https://www.getfirstpage.com'],packs:null})+';';
 // The production config is a JavaScript object literal; JSON property quoting is also valid.
 const jsCfg=cfg.replace('"server":','server:');
 fs.writeFileSync(path.join(dir,'index.html'),'<script id="nca-config">'+jsCfg+'</script>');
 fs.writeFileSync(path.join(dir,'nca_server/client/hub_showcase.html'),'<script id="nca-config">window.NCA_CONFIG={music:"../../music/",server:"",shopUrl:"",wixOrigins:[],packs:null};</script>\n<script>\n/* ============ MAIN · boot, mode switching, render loop ============ */\n</script>');
 return dir;
}
function build(dir){return spawnSync(process.env.NCM_PYTHON||'python3',[path.join(dir,'scripts/build-client.py')],{encoding:'utf8'});}
try{
 test('rebuilding from a blank development config keeps the production address',()=>{const dir=fixture(expected),r=build(dir);assert.equal(r.status,0,r.stderr||r.error?.message);assert.equal(resolve(read(path.join(dir,'index.html'))).url,expected);assert.equal(resolve(read(path.join(dir,'nca_server/client/hub_showcase.html'))).url,expected);});
 test('custom production endpoint, shop and Wix origins survive regeneration',()=>{const dir=fixture('wss://custom.example/game'),r=build(dir);assert.equal(r.status,0,r.stderr);const settings=resolve(read(path.join(dir,'index.html'))).settings;assert.equal(settings.server,'wss://custom.example/game');assert.equal(settings.shopUrl,'https://shop.example/store');assert.deepEqual(settings.wixOrigins,['https://www.getfirstpage.com']);});
 test('a blank production address stops the build before either HTML is overwritten',()=>{const dir=fixture(''),a=read(path.join(dir,'index.html')),b=read(path.join(dir,'nca_server/client/hub_showcase.html')),r=build(dir);assert.notEqual(r.status,0);assert.equal(read(path.join(dir,'index.html')),a);assert.equal(read(path.join(dir,'nca_server/client/hub_showcase.html')),b);});
 test('repeated builds preserve configuration and leave only the music path different',()=>{const dir=fixture(expected);assert.equal(build(dir).status,0);const a=read(path.join(dir,'index.html'));assert.equal(build(dir).status,0);assert.equal(read(path.join(dir,'index.html')),a);assert.equal(read(path.join(dir,'nca_server/client/hub_showcase.html')).replace('music:"../../music/"','music:"music/"'),a);});
}finally{fs.rmSync(temp,{recursive:true,force:true});}
console.log(passed+' production connection/build regression checks passed.');
