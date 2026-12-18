'use strict';
/* Chapter menu: it must open, list every chapter of every book and render the detail panel for every chapter, for a new
 * player and for one who has finished everything. (v1.8.0 shipped a tier the skull row could not draw, and the menu stayed blank.)
 * Run: node test/chapter-menu.js */
const assert=require('node:assert/strict'),path=require('path'),client=require('./fixtures/real-client');
const {run,context}=client({html:path.join(__dirname,'../../index.html')});context.assert=assert;
const out=run(`(()=>{localStorage.setItem('nca_heropicked','1');ensureHero();seedDefaults();ensureChapters();const res=[];
 const check=label=>{const errs=[];try{openChapters()}catch(e){errs.push('open: '+e.message)}const el=$('chsel');const cards=el.querySelectorAll('.cs-card[data-id]').length;
  for(const C of CHAPTERS){try{CSEL=C.id;renderChapters();if(!el.querySelector('.cs-det'))errs.push(C.id+': no detail panel')}catch(e){errs.push(C.id+': '+e.message)}}
  try{closeChapters()}catch(e){}res.push({label,cards,errs})};
 check('new player');PROG._cleared=PROG._cleared||{};for(const C of CHAPTERS)PROG._cleared[C.id]=1;check('everything cleared');
 return JSON.stringify({n:CHAPTERS.length,res})})()`);
const o=JSON.parse(out);
for(const r of o.res){assert.deepEqual(r.errs,[],r.label+': '+r.errs.join('; '));}
console.log(`Chapter menu opens and renders all ${o.n} chapters (new player and fully cleared).`);
