'use strict';
const assert=require('node:assert/strict'),E=require('../lib/towers-engine'),service=require('../lib/towers-service');let count=0;
const test=(name,fn)=>{fn();count++;console.log('  ok '+name);};
let time=1000,seq=0;const rooms=new Map(),online=new Map();
const mk=id=>{const c={id,p:{name:id,hero:'starr'},out:[]};online.set(id,c);return c;};
const T=service({rooms,online,send:(c,msg)=>{if(c)c.out.push(msg);},sendRoom:(r,msg)=>{for(const id of r.members)online.get(id).out.push(msg);},joinRoom:(c,r)=>{c.room=r;r.members.add(c.id);r.host=r.host||c.id;},now:()=>time,rid:()=>String(++seq)});
const a=mk('a'),b=mk('b');T.enter(a);T.enter(b);const m=a.room.match;
const kit={max:200,armor:35,pm:1.2,mm:.6,as:1,mana:0,mmax:0,speed:6.4,range:2.7};
test('live match service selects real-kit combat and accepts only own stat registration',()=>{
 assert.equal(m.combat,'kits');T.action(a,{op:'kit',id:'a',stats:kit});assert.equal(m.roster.a.max,200);
 T.action(a,{op:'kit',id:'b',stats:kit});assert(!m.roster.b.kitReady);T.action(b,{op:'kit',id:'b',stats:{...kit,max:300}});
 assert.equal(m.roster.b.max,300);assert.equal(m.roster.b.armor,35);
});
T.action(a,{op:'team',team:'blue'});T.action(b,{op:'team',team:'red'});time=m.startAt;T.tick();Object.assign(m.roster.a,{x:0,z:0});Object.assign(m.roster.b,{x:0,z:2});
test('legacy slot multipliers cannot deal damage in real-kit matches',()=>{
 const hp=m.roster.b.hp;assert.equal(E.attack(m,'a','b',3),false);assert.equal(E.support(m,'a',0),false);assert.equal(m.roster.b.hp,hp);
});
let receipt;
test('real hit forwards damage and effect data to the defender without bypassing defenses',()=>{
 const hp=m.roster.b.hp;T.action(a,{op:'hit',source:'a',target:'b',damage:80,kb:8,status:{stun:1.2,slow:.4,slowT:2}});
 const packet=b.out.filter(p=>p.t==='towers_impact').pop();assert(packet);receipt=packet.impact.id;assert.equal(packet.impact.raw,80);assert.equal(packet.impact.status.stun,1.2);assert.equal(m.roster.b.hp,hp);
});
test('another player cannot forge the damage source or resolve somebody else’s defense',()=>{
 const n=Object.keys(m.pendingHits).length;T.action(b,{op:'hit',source:'a',target:'b',damage:90});assert.equal(Object.keys(m.pendingHits).length,n);
 T.action(a,{op:'defend',target:'b',receipt,damage:40});assert(m.pendingHits[receipt]);
});
test('resolved real damage commits once, including native crowd control',()=>{
 const hp=m.roster.b.hp;T.action(b,{op:'defend',target:'b',receipt,damage:800});assert(m.pendingHits[receipt]);
 T.action(b,{op:'defend',target:'b',receipt,damage:40,affected:true});assert.equal(m.roster.b.hp,hp-40);assert.equal(m.roster.b.stunUntil,m.now+1200);assert.equal(m.roster.b.slowUntil,m.now+2000);
 T.action(b,{op:'defend',target:'b',receipt,damage:40});assert.equal(m.roster.b.hp,hp-40);
});
test('dodge or roll can reject an impact completely',()=>{
 const hp=m.roster.b.hp;T.action(a,{op:'hit',target:'b',damage:80,status:{stun:2}});const r=b.out.filter(p=>p.t==='towers_impact').pop().impact;
 T.action(b,{op:'defend',receipt:r.id,damage:0,affected:false});assert.equal(m.roster.b.hp,hp);assert.equal(m.roster.b.stunUntil,m.now+1200);
});
test('healing and health costs stay with their actual champion and respect maximum health',()=>{
 const h=m.roster.b.hp;T.action(a,{op:'heal',id:'b',amount:100});assert.equal(m.roster.b.hp,h);
 T.action(b,{op:'heal',amount:20});assert.equal(m.roster.b.hp,h+20);T.action(b,{op:'cost',amount:8});assert.equal(m.roster.b.hp,h+12);
 T.action(b,{op:'heal',amount:1e6});assert.equal(m.roster.b.hp,m.roster.b.max);T.action(b,{op:'cost',amount:1e6});assert.equal(m.roster.b.hp,1);
});
test('warm-up, friendly team, structure shields, fountain and malformed hits are rejected',()=>{
 const p=m.roster.a,q=m.roster.b;const h=q.hp;q.team=p.team;assert(!E.kitHit(m,'a','b',10));q.team='red';Object.assign(q,E.BASE.red);assert(!E.kitHit(m,'a','b',10));Object.assign(q,{x:0,z:2});
 for(const n of [NaN,Infinity,-1,1e9])assert(!E.kitHit(m,'a','b',n));assert(!E.kitHit(m,'missing','b',10));assert(!E.kitHit(m,'a','red-nexus',10));assert.equal(q.hp,h);
 m.phase='waiting';assert(!E.kitHit(m,'a','b',10));m.phase='playing';
});
test('minions use real damage values and obey stun and slow effects',()=>{
 const u=Object.values(m.units).find(u=>u.team==='red');u.x=0;u.z=3;const hp=u.hp;
 assert(E.kitHit(m,'a',u.id,13,{status:{stun:1.5,slow:.5,slowT:3}}));assert.equal(u.hp,hp-13);const x=u.x,z=u.z;E.tick(m,m.now+100);assert.equal(u.x,x);assert.equal(u.z,z);
});
test('tower and jungle hits also pass through native champion defense',()=>{
 const p=m.roster.a,hp=p.hp,tower=m.structures['red-t1-0'];assert(E.damage(m,tower,p,115));const hit=E.takeImpacts(m).find(h=>h.target==='a');assert(hit&&hit.raw===115);assert.equal(p.hp,hp);assert(E.defend(m,'a','a',hit.id,23));assert.equal(p.hp,hp-23);
});
test('solo AI navigation cannot make invisible normalized attacks',()=>{
 const s=E.make('solo',0,{combat:'kits'});E.join(s,'host','starr','Host',0);E.selectTeam(s,'host','blue');s.random=()=>0;E.tick(s,60000);const bot=Object.values(s.roster).find(p=>p.bot);s.combatHost='host';
 Object.assign(s.roster.host,{x:0,z:0});Object.assign(bot,{x:0,z:2});const hp=s.roster.host.hp;E.tick(s,60100);assert.equal(s.roster.host.hp,hp);assert(!E.takeImpacts(s).some(h=>h.source===bot.id));
 assert(E.setKit(s,bot.id,{...kit,max:345}));assert(E.kitHit(s,bot.id,'host',12));const hit=E.takeImpacts(s)[0];assert(!E.defend(s,'stranger','host',hit.id,12));assert(E.defend(s,'host','host',hit.id,12));
 assert(E.kitHit(s,'host',bot.id,30));const bh=E.takeImpacts(s)[0];assert(!E.defend(s,'stranger',bot.id,bh.id,15));assert(E.defend(s,'host',bot.id,bh.id,15));
});
test('champion pose, elevation and bot motion survive network snapshots',()=>{
 T.move(a,{x:0,z:0,y:3.5,f:1.1,k:'jump',u:.4});const p=E.snapshot(m).roster.find(p=>p.id==='a');assert.equal(p.y,3.5);assert.equal(p.clip,'jump');assert.equal(p.u,.4);assert.equal(p.f,1.1);
 const s=E.make('pose',0,{combat:'kits'});E.join(s,'a','starr','a',0);E.selectTeam(s,'a','red');s.random=()=>0;E.tick(s,60000);const bot=Object.values(s.roster).find(p=>p.bot);assert(E.botMotion(s,bot.id,{x:bot.x,y:2,z:bot.z,f:.3,busy:true,clip:'cast',u:.5}));const snap=E.snapshot(s).roster.find(p=>p.bot);assert.equal(snap.y,2);assert.equal(snap.clip,'cast');assert.equal(snap.u,.5);assert(snap.busy);
});
console.log(count+' real-kit combat/authority regression groups passed.');
