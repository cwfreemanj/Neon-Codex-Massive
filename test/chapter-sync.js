'use strict';
/* Chapter progress while signed in (v1.9.2). The account sync merges the server copy into the game a few seconds after each save.
 * It used to swap every chapter record for a new object, so the run being played kept recording onto an object nobody saved:
 * a chapter finished while signed in stayed at the objective it had reached at the first sync (Book IV · Chapter III at 1/4).
 * The live chapter record must stay the saved one through any sync, and saves already frozen this way are healed.
 * Run: node test/chapter-sync.js */
const assert=require('node:assert/strict'),path=require('path'),client=require('./fixtures/real-client');
(async()=>{
const {run}=client({html:path.join(__dirname,'../../index.html')});
run(`localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();for(const k of Object.keys(PROG))delete PROG[k];PROG._cleared={};PROG._fix193=1;
 for(let n=1;n<=23;n++)PROG._cleared['ch'+n]=1;
 /* signed in, with a server that merges like the real one */
 localStorage.setItem('nca_acct',JSON.stringify({token:'t'}));NET.url=()=>'ws://test';globalThis.__stored=null;
 fetch=async(u,o)=>{const m=JSON.parse(o.body);if(m.op==='put'){const inc=JSON.parse(m.prog);__stored=__stored?NCSAVE.merge(__stored,inc):inc}return{ok:true,status:200,json:async()=>({ok:true,t:1,prog:JSON.stringify(__stored)})}};
 S={id:'ch24'};PS=prog('ch24');Object.defineProperty(PS,'__id',{value:'ch24',configurable:true});PS.i=1;PS.t=30;saveProg();`);
await run(`NCSAVE.upload(false)`);
/* the run goes on: more time passes (the server keeps the earlier, smaller time), so the next merge differs from the game */
run(`PS.t=95;PS.i=2;saveProg();`);await run(`NCSAVE.upload(false)`);
run(`PS.i=4;PS.done=true;PROG._cleared.ch24=1;saveProg();`);await run(`NCSAVE.upload(false)`);
const r=JSON.parse(run(`JSON.stringify({same:PROG.ch24===PS,i:PROG.ch24.i,done:PROG.ch24.done,saved:JSON.parse(localStorage.getItem('nca_prog_v1')).PROG.ch24,server:__stored.PROG.ch24,status:chStatus(CHI.ch24)})`));
assert.equal(r.same,true,'the chapter being played stays the saved record after a sync');
assert.deepEqual([r.i,r.done],[4,true],'the finished run is in the game');
assert.deepEqual([r.saved.i,r.saved.done],[4,true],'and in the browser save');
assert.deepEqual([r.server.i,r.server.done],[4,true],'and on the account');
assert.equal(r.status,'done','the chapter menu shows it cleared');
/* a save already frozen by the old bug heals once: cleared chapter, record stuck at 1/4, not being played */
const h=JSON.parse(run(`(()=>{S=null;PS=null;PROG.ch25={i:1,flags:{},killed:{},opened:{},done:false,t:0,kills:0,deaths:0,chests:0,cp:null,relic:false};PROG._cleared.ch25=1;delete PROG._fix193;chHeal();
 const a={i:PROG.ch25.i,done:PROG.ch25.done,status:chStatus(CHI.ch25)};
 /* after that one repair, a replay you start yourself keeps its progress and its tick */
 PROG.ch25={i:1,flags:{},killed:{},opened:{},done:false,t:0,kills:0,deaths:0,chests:0,cp:null,relic:false};chHeal();a.replay=chStatus(CHI.ch25);a.replayDone=PROG.ch25.done;return JSON.stringify(a)})()`));
assert.equal(h.done,true,'a frozen cleared chapter is repaired to done');
assert.equal(h.status,'done');
assert.equal(h.replay,'prog','a later replay is left alone');assert.equal(h.replayDone,false);
/* the oldest saves recorded a clear only as the first-clear reward flag: that counts too, and opens Book V when it is Chapter VII's */
const o=JSON.parse(run(`(()=>{S=null;PS=null;for(const k of Object.keys(PROG))delete PROG[k];for(let n=1;n<=28;n++)PROG['rw_ch'+n]=1;PROG.ch28={i:2,flags:{},killed:{},opened:{},done:false,t:0,kills:0,deaths:0,chests:0,cp:null,relic:false};chHeal();
 return JSON.stringify({st28:chStatus(CHI.ch28),done28:PROG.ch28.done,b5:!!chUnlocked(CHI.ch29),st22:chStatus(CHI.ch22)})})()`));
assert.deepEqual(o,{st28:'done',done28:true,b5:true,st22:'done'},'first-clear reward flags count as clears');
/* finishing a chapter records the clear before the complete screen does anything else */
const f=JSON.parse(run(`(()=>{let thrown='';const g=gradeChapter;gradeChapter=()=>{throw new Error('grade broke')};S={id:'ch30',quest:{steps:[1],title:'t',chapter:'c'},objs:[]};PS=prog('ch30');PS.i=1;
 try{finishChapter()}catch(e){thrown=e.message}gradeChapter=g;return JSON.stringify({thrown,done:PROG.ch30.done,cleared:PROG._cleared.ch30,saved:JSON.parse(localStorage.getItem('nca_prog_v1')).PROG._cleared.ch30})})()`));
assert.equal(f.done,true,'the chapter is done even if the complete screen fails');assert.equal(f.cleared,1);assert.equal(f.saved,1,'and the clear is in the browser save');
console.log('Chapter sync: a run finished while signed in saves as done, and chapters frozen at 1/4 by the old sync are repaired.');
})().catch(e=>{console.error(e);process.exit(1)});
