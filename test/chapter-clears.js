'use strict';
/* Chapter clears (v1.9.1): a save whose chapters were cleared but whose progress entries were later dropped (a replay deletes
 * the entry; older repairs did too) kept only its grades. Book IV then showed NEW / 1/4 for cleared chapters, Chapter VII stayed
 * locked, and Book V with it. Every record of a clear must count, and the save must be healed.
 * Run: node test/chapter-clears.js */
const assert=require('node:assert/strict'),path=require('path'),client=require('./fixtures/real-client');
const {run,context}=client({html:path.join(__dirname,'../../index.html')});context.assert=assert;
const out=run(`(()=>{localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();
 for(const k of Object.keys(PROG))delete PROG[k];
 /* Books I–III fully cleared the normal way */
 PROG._cleared={};PROG._fix192=1;for(let n=1;n<=21;n++)PROG._cleared['ch'+n]=1;
 /* Book IV: I–VI cleared (grades kept) but their entries are gone; III is being replayed at 1/4; VII never played */
 PROG._grades={};for(let n=22;n<=27;n++)PROG._grades['ch'+n]={stars:2};PROG._dcl={ch24:1};PROG.ch24={i:1,flags:{},killed:{},opened:{},done:false,t:0,kills:0,deaths:0,chests:0,cp:null,relic:false};
 const r={};r.before28=!!chUnlocked(CHI.ch28);r.status={};for(let n=22;n<=28;n++)r.status['ch'+n]=chStatus(CHI['ch'+n]);r.ch29=!!chUnlocked(CHI.ch29);
 r.healed=chHeal();r.cleared=Object.keys(PROG._cleared).filter(k=>/^ch2[2-8]$/.test(k)).sort();
 openChapters('ch24');renderChapters();const h=$('chsel').innerHTML,i=h.indexOf('data-id="ch24"'),j=h.indexOf('cs-s">',i);r.card24=i<0||j<0?'':h.slice(j+6,h.indexOf('</div>',j));closeChapters();
 /* clearing Chapter VII opens Book V */
 PROG._grades.ch28={stars:1};r.after29=!!chUnlocked(CHI.ch29);
 /* a lone grade further on proves the earlier clears (healing a save that lost even the clear list) */
 for(const k of Object.keys(PROG))delete PROG[k];PROG._grades={ch28:{stars:1}};chHeal();r.chain=['ch1','ch3','ch8','ch21','ch27','ch28'].map(k=>!!PROG._cleared[k]);
 return JSON.stringify(r)})()`);
const r=JSON.parse(out);
assert.equal(r.before28,true,'Book IV · Chapter VII opens once Chapter VI has a grade');
for(let n=22;n<=27;n++)if(n!==24)assert.equal(r.status['ch'+n],'done','ch'+n+' cleared (grade) must show as done, not '+r.status['ch'+n]);
assert.equal(r.status.ch24,'prog','a cleared chapter being replayed keeps its replay progress');
assert.equal(r.card24,'✓ 1/4','the replayed chapter card shows its tick');
assert.equal(r.status.ch28,'new','Chapter VII is open to play');
assert.equal(r.ch29,false,'Book V still asks for Chapter VII');
assert.equal(r.after29,true,'clearing Chapter VII opens Book V');
assert.deepEqual(r.cleared,['ch22','ch23','ch24','ch25','ch26','ch27'],'healing writes every Book IV clear back');
assert.deepEqual(r.chain,[true,true,true,true,true,true],'a clear further on proves the earlier ones');
console.log('Chapter clears: grades, best clears and replays all count; Book IV · VII and Book V open as they should.');
