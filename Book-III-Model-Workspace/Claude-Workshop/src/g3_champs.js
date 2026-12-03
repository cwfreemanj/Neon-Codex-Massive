/* =====================================================================  CHAMPIONS · LEXA PACTWRIGHT & ETHON, THE UNSWORN WITNESS  */
const KEYS=['lexa','ethon'];
const JD=0x5effc8,GOLD=0xffc35a,INK=0x6a4ad0,COP=0xe7924e,EJ=0x7dffd6,EG=0xd4a548,LT=0xfff2c0;
H.CHK.push(...KEYS);
Object.assign(H.CHP,{lexa:Object.assign({},B3.PAL.lexa),ethon:Object.assign({},B3.PAL.ethon)});
for(const k of KEYS)for(const r of['leather','paper'])delete H.CHP[k][r];   /* extra roles are added by the builder, not the design palette */
Object.assign(H.HGT2,{lexa:1.9,ethon:2.0});
Object.assign(H.CHBUILD,{lexa:m=>B3.BUILD.lexa(withExtras(m,'lexa')),ethon:m=>B3.BUILD.ethon(withExtras(m,'ethon'))});
H.STANCE.lexa=Object.assign({},B3.ST.lexa);H.STANCE.ethon=Object.assign({},B3.ST.ethon);
Object.assign(H.LOCO,{lexa:{leg:.95,arm:.3,lean:.12,bob:.05},ethon:{leg:.85,arm:.25,lean:.1,bob:.04}});
const clipsOf=k=>{const o={};for(const[n,c]of Object.entries(B3.CL[k]))if(c.k)o[n]={k:c.k};return o};
H.CLX.lexa=Object.assign({},H.CLX.seraphine||{},clipsOf('lexa'));H.CLX.ethon=Object.assign({},H.CLX.leander||{},clipsOf('ethon'));
const ab=(c,id)=>{const a=c.ab.find(x=>x.id===id);return a};
const SPEC=(()=>{try{return null}catch(e){return null}})();
/* ---------- shared ---------- */
function chime(hi){try{sfx(hi?1320:990,.12,'sine',.03,hi?400:-200);sfx(hi?1980:1480,.1,'triangle',.015,0)}catch(e){}try{VX.snd('spellRelease')}catch(e){}}
function bellS(){try{sfx(660,.5,'sine',.04,-60);sfx(990,.4,'sine',.02,-40)}catch(e){}}
function boomS(){try{VX.snd('bigExp')}catch(e){}}
const inLine=(e,len,w)=>{const fx=Math.sin(P.face),fz=Math.cos(P.face),dx=e.x-P.x,dz=e.z-P.z,al=dx*fx+dz*fz,pe=Math.abs(dx*fz-dz*fx);return al>0&&al<len&&pe<w+(e.r||.5)};
const inCone=(e,len,deg)=>{const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>len+(e.r||.5)||d<.01)return d<1.2;const a=Math.abs(angd(P.face,FACE(dx,dz)));return a<deg*PI/360};
const slowE=(e,t,k)=>{e.slowT=Math.max(e.slowT||0,t);e.slowK=Math.max(e.slowK||0,k)};
/* ---------- LEXA · Kept Word: a cast earns one Commitment only when it actually damages a foe or restores missing health (max 3).
   At 3, the next ability is empowered and spends them all. */
const KW={n:0,t:0};
function kwGain(tok,n){if(!iam('lexa')||!n||(tok&&tok.g))return;if(tok)tok.g=1;KW.n=Math.min(3,KW.n+1);KW.t=TIME;try{sparks.ring(P.x,P.y+1.2,P.z,KW.n>=3?GOLD:JD,14,1.2,.2,.4);if(KW.n>=3)chime(true)}catch(e){}}
function kwTake(){if(KW.n>=3){KW.n=0;try{fxRing(GOLD,2.4,.5)}catch(e){}return true}return false}
const healEff=n=>{const before=P.hp;healP(n);return P.hp>before};
const lxCombo=[AX('quill-bolt',.46,.5,()=>{proj({sp:30,life:.75,dmg:9*P.mm,col:JD,size:.16,kb:2,aim:1,mag:1});chime(false)}),
 AX('seal-bolt',.48,.52,()=>{proj({sp:30,life:.75,dmg:10*P.mm,col:COP,size:.18,kb:2,aim:1,mag:1});chime(false)}),
 AX('closed-clause',.65,.55,()=>{proj({sp:28,life:.8,dmg:15*P.mm,col:JD,size:.28,kb:4,aim:1,mag:1,pierce:1,big:1});chime(true)},{cancel:.7})];
let BEACON=null;
KITS.lexa={name:'Lexa Pactwright',role:'Pactwright · Support Artificer',desc:'A young copper-braided artificer who keeps promises by building them. Writes with the Pactquill and casts from an open Codex: Binding Clause, Promise Ward, Restoration Matrix, Revised Path, Pact Beacon and Grand Amendment. Passive Kept Word: a cast that really damages a foe or restores missing health earns a Commitment; at three, the next ability is empowered.',
 st:ST(145,18,12,29,1.02,1.0),mana:125,mrate:10,imp:'impactMagic',block:{parry:.22,cd:.65},combo:lxCombo,
 ab:[
  AB('bind','Binding Clause',7,'⟿','#5effc8','Write a 14m seal-line: 22 damage and a 35% slow for 2s to every foe on it. Empowered: roots them for 0.8s instead.','binding-clause',.65,[[.49,()=>{const emp=kwTake(),tok={};const L=ENEM.filter(e=>liveE(e)&&inLine(e,14,.75));
    const n=lineHit(14,1.5,22*P.mm,{mag:1,kb:2,col:JD});for(const e of L){if(emp)e.stun=Math.max(e.stun||0,e.boss?.3:.8);else slowE(e,2,.35)}kwGain(tok,n||L.length);
    for(let i=1;i<=7;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;TM(i*.03,()=>{try{VX.circle(x,z,.8,.5,emp?GOLD:JD,'guard',gY(x,z))}catch(e){}})}slashFx('t',JD,7);chime(true)}]],{mp:18}),
  AB('ward','Promise Ward',12,'◍','#ffc35a','Ward yourself for 3s (damage and knockback taken cut sharply). Empowered: lasts 4s and restores 10 × magic health.','promise-ward',.7,[[.4,()=>{const emp=kwTake();startWard(emp?4:3,GOLD);fxRing(GOLD,2,.6);if(emp)healP(10*P.mm);bellS()}]],{mp:24}),
  AB('matrix','Restoration Matrix',14,'✚','#5effc8','Place a 3m repair field within 12m for 4s. While you stand in it you regain 8 × magic health each second (missing health only). Empowered: the first pulse lands at once.','restoration-matrix',.9,[[.44,()=>{const emp=kwTake(),tok={},t=aimGround(12,5),x=t.x,z=t.z,mm=P.mm;
    const pulse=()=>{if(Math.hypot(P.x-x,P.z-z)<3.4&&healEff(8*mm))kwGain(tok,1);try{VX.wave(x,z,JD,.8,gY(x,z))}catch(e){}};
    zone2({x,z,r:3,T:4,tick:1,col:JD,tickFn:pulse,frame:()=>{if(Math.random()<.5)try{VX.puff('glow',v3(x+(Math.random()-.5)*4,gY(x,z)+.2,z+(Math.random()-.5)*4),v3(0,2,0),.6,.3,.1,JD,.7)}catch(e){}}});if(emp)pulse();pillarFx(x,z,JD,2)}]],{mp:30}),
  AB('revise','Revised Path',8,'↷','#6a4ad0','Dash 6m toward your aim and leave an ink trail that slows foes 30% for 2s. Empowered: you are warded for 1s as you land.','revised-path',.48,[[.2,()=>{const emp=kwTake(),x0=P.x,z0=P.z,f=P.face;dashP(6,.22,{trail:INK});
    for(let i=1;i<=3;i++){const x=x0+Math.sin(f)*i*1.6,z=z0+Math.cos(f)*i*1.6;zone2({x,z,r:1.4,T:2,tick:.25,col:INK,tickFn:()=>{for(const e of ENEM)if(liveE(e)&&inR(e,x,z,1.4))slowE(e,.6,.3)}})}if(emp)startWard(1,INK);chime(false)}]],{mp:16}),
  AB('beacon','Pact Beacon',16,'✧','#5effc8','Place a beacon within 10m for 8s. Every 2s it pulses: 6 × magic damage to foes within 4m, and 6 × magic healing if you are inside. One beacon at a time. Empowered: lasts 10s.','pact-beacon',.85,[[.53,()=>{const emp=kwTake(),tok={},t=aimGround(10,6),x=t.x,z=t.z,mm=P.mm,y=gY(x,z);
    if(BEACON&&BEACON.g)try{RT.root.remove(BEACON.g)}catch(e){}const g=new THREE.Group();g.position.set(x,y,z);const m1=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,1.6,6),new THREE.MeshStandardMaterial({color:COP,metalness:.7,roughness:.3,flatShading:true}));m1.position.y=.8;
    const c=new THREE.Mesh(new THREE.OctahedronGeometry(.3),new THREE.MeshBasicMaterial({color:JD}));c.position.y=1.9;g.add(m1,c,halo(JD,2.2,0,1.9,0,.6));RT.root.add(g);const me={g};BEACON=me;
    zone2({x,z,r:4,T:emp?10:8,tick:2,col:JD,tickFn:()=>{const sv=P.mm;P.mm=mm;const n=aoe(x,z,4,6*P.mm,{mag:1,kb:1,col:JD,silent:1});P.mm=sv;let h=0;if(Math.hypot(P.x-x,P.z-z)<4.4)h=healEff(6*mm)?1:0;kwGain(tok,(n||0)+h);try{VX.wave(x,z,JD,1,y);sparks.ring(x,y+1.9,z,JD,16,3,.25,.4)}catch(e){}},
     frame:(dt)=>{c.rotation.y+=dt*2;c.position.y=1.9+Math.sin(TIME*3)*.1},end:()=>{if(BEACON===me){try{RT.root.remove(g)}catch(e){}BEACON=null}}});chime(true)}]],{mp:28}),
  AB('amend','Grand Amendment',24,'❖','#ffc35a','Unfold the Codex into a 6m amendment seal: 36 × magic damage to foes and 32 × magic healing for you. Empowered: also wards you for 1.5s.','grand-amendment',1.45,[[.54,()=>{const emp=kwTake(),tok={},x=P.x,z=P.z;slamFx(x,z,GOLD,6);slamFx(x,z,JD,4);
    try{VX.explode(v3(x,P.y+.8,z),2.6,GOLD,true,true)}catch(e){}const n=aoe(x,z,6,36*P.mm,{mag:1,kb:8,stun:.5,big:1,col:GOLD});const h=healEff(32*P.mm);kwGain(tok,(n||0)+(h?1:0));if(emp)startWard(1.5,GOLD);shake(.5);HS=Math.max(HS,.06);boomS();bellS()}]],{mp:45,armor:1})]};
/* ---------- ETHON · Confirmed Account: an ability's direct hit marks the foe for 4s. The next basic-chain finisher against a marked foe
   adds 8 × magic damage and restores 4 mana, then spends the mark (once per second). */
const mark=e=>{e.ethM=TIME+4;try{sparks.emit(e.x,e.y+(e.h||2)*.9,e.z,EJ,6,2,.2,.35,0)}catch(x){}};
let finCd=0;
function finisher(){const L=ENEM.filter(e=>liveE(e)&&inLine(e,3.6,1.2));lineHit(3.6,1.2,18*P.pm,{kb:6,stun:.3,col:EJ});slashFx('t',EJ,3.4);
 if(TIME>finCd)for(const e of L)if((e.ethM||0)>TIME){e.ethM=0;hitE(e,8*P.mm,{mag:1,col:EG});P.mana=Math.min(P.mmax||P.mana,P.mana+4);finCd=TIME+1;try{pillarFx(e.x,e.z,EG,1.2);bellS()}catch(x){}break}}
const etCombo=[AX('outer-sweep',.5,.5,()=>{melee(10,{type:'h',r:3,arc:110,kb:2,lunge:1.5,col:EJ});try{VX.snd('blade')}catch(e){}}),
 AX('returning-edge',.53,.51,()=>{melee(11,{type:'h',flip:1,r:3,arc:110,kb:2,lunge:1,col:EG});try{VX.snd('blade')}catch(e){}}),
 AX('attested-finish',.7,.55,()=>{finisher();try{VX.snd('bladeHeavy')}catch(e){}},{cancel:.72})];
KITS.ethon={name:'Ethon, the Unsworn Witness',role:'Witness Sentinel · Polearm & Lantern',desc:'A traveling sentinel who will not swear to anything they did not see. Sweeps a long testimony glaive and carries a caged memory lantern: Attesting Thrust, Witness Lantern, Countertestimony, Bearing Step, Unbroken Record and Testament of the Unsworn. Passive Confirmed Account: abilities mark foes; your third basic strike cashes the mark for bonus damage and mana.',
 st:ST(185,26,22,20,1.02,.98),mana:110,mrate:9,imp:'impactSteel',block:{parry:.25,cd:.65},combo:etCombo,
 ab:[
  AB('thrust','Attesting Thrust',6,'➶','#d4a548','Thrust through a 3.8m line for 26 damage with knockback. Direct hits apply Confirmed Account.','attesting-thrust',.65,[[.5,()=>{const L=ENEM.filter(e=>liveE(e)&&inLine(e,3.8,.5));lineHit(3.8,1,26*P.pm,{kb:8,stun:.3,col:EG});for(const e of L)mark(e);slashFx('t',EG,4);try{VX.snd('bladeHeavy')}catch(e){}}]],{mp:14}),
  AB('lantern','Witness Lantern',12,'☼','#7dffd6','Send a spectral copy of your lantern to a point within 12m for 6s. While you stand within 5m of it you take 15% less damage, and foes inside are marked.','witness-lantern',.8,[[.45,()=>{const t=aimGround(12,7),x=t.x,z=t.z,y=gY(x,z);const g=new THREE.Group();g.position.set(x,y+2.2,z);const c=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:EJ}));g.add(c,halo(EJ,3.2,0,0,0,.6));RT.root.add(g);pillarFx(x,z,EJ,2);
    zone2({x,z,r:5,T:6,tick:.5,col:EJ,tickFn:()=>{if(Math.hypot(P.x-x,P.z-z)<5)P.ethDR=TIME+.6;for(const e of ENEM)if(liveE(e)&&inR(e,x,z,5)&&!((e.ethM||0)>TIME))mark(e)},frame:dt=>{c.rotation.y+=dt*2;g.position.y=y+2.2+Math.sin(TIME*2)*.15},end:()=>{try{RT.root.remove(g)}catch(e){}}});bellS()}]],{mp:24}),
  AB('counter','Countertestimony',10,'⛉','#d4a548','Brace for a moment. If a foe strikes you from the front during the brace, the blow is turned aside and your lantern answers: 18 × magic damage in 3.5m and a short stun. A miss gives no counter.','countertestimony',.95,[[.13,()=>{P.ethBrace=TIME+.32;try{VX.circle(P.x,P.z,1.4,.35,EG,'guard',P.y)}catch(e){}}]],{mp:18}),
  AB('step','Bearing Step',7,'⇥','#7dffd6','Drive 5m forward with the glaive (a short dodge window), then sweep for 18 damage in 2.2m.','bearing-step',.55,[[.18,()=>{dashP(5,.2,{inv:.2,trail:EJ});TM(.24,()=>{const L=ENEM.filter(e=>liveE(e)&&inR(e,P.x,P.z,2.2));aoe(P.x,P.z,2.2,18*P.pm,{kb:5,col:EJ});for(const e of L)mark(e);slashFx('h',EJ,2.4);try{VX.snd('blade')}catch(e){}})}]],{mp:16}),
  AB('record','Unbroken Record',16,'◭','#fff2c0','Lift the lantern and cast a 12m cone of testimony: 24 × magic damage, a 35% slow for 2s, and marks every foe it touches.','unbroken-record',1.0,[[.48,()=>{const L=ENEM.filter(e=>liveE(e)&&inCone(e,12,70));cone(12,70,24*P.mm,{mag:1,kb:3,col:LT});for(const e of L){slowE(e,2,.35);mark(e)}
    for(let i=1;i<=6;i++){const r=i*2;TM(i*.04,()=>{for(const s of[-1,0,1]){const a=P.face+s*.45*(i/6),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;try{VX.puff('flare',v3(x,gY(x,z)+1,z),v3(0,1,0),.4,.6+i*.1,.2,LT,.7)}catch(e){}}})}bellS()}]],{mp:28}),
  AB('testament','Testament of the Unsworn',24,'✺','#7dffd6','Plant the glaive and raise the lantern: a 6m pulse deals 36 × magic damage, marks every foe hit, and wards you for 4s.','testament-unsworn',1.6,[[.56,()=>{const x=P.x,z=P.z,L=ENEM.filter(e=>liveE(e)&&inR(e,x,z,6));slamFx(x,z,EJ,6);pillarFx(x,z,LT,3);try{VX.explode(v3(x,P.y+1,z),2.6,EJ,true,true)}catch(e){}
    aoe(x,z,6,36*P.mm,{mag:1,kb:9,stun:.6,big:1,col:EJ});for(const e of L)mark(e);startWard(4,EJ);shake(.5);HS=Math.max(HS,.06);boomS();bellS()}]],{mp:40,armor:1})]};
for(const k of KEYS){const K=KITS[k];K.key=k;try{NEWK.push(k)}catch(e){}}
try{Object.assign(TRK,{lexa:['tip','tipL'],ethon:['tip']})}catch(e){}
try{AKF.push('ethBrace','ethDR')}catch(e){}
/* Countertestimony and the lantern's ward: the only engine hook Ethon needs */
{const _h=hurtPlayer;hurtPlayer=function(dmg,sx,sz,kb,unblock){try{if(iam('ethon')&&!P.dead){
  if(TIME<(P.ethBrace||0)){const a=Math.abs(angd(P.face,FACE((sx||P.x)-P.x,(sz||P.z)-P.z)));if(a<1.6){P.ethBrace=0;P.inv=Math.max(P.inv,.35);const L=ENEM.filter(e=>liveE(e)&&inR(e,P.x,P.z,3.5));
    aoe(P.x,P.z,3.5,18*P.mm,{mag:1,kb:7,stun:.65,col:EG});for(const e of L)mark(e);fxRing(EG,3.5,.5);try{VX.explode(v3(P.x,P.y+1.2,P.z),1.6,LT,false,true)}catch(e){}bellS();return false}}
  if(TIME<(P.ethDR||0))dmg*=.85}}catch(e){}return _h.call(this,dmg,sx,sz,kb,unblock)}}
/* per frame: Lexa's Commitments circle her, and her Codex opens while she casts */
{const _u=updKit2;updKit2=function(dt){_u(dt);try{if(iam('lexa')&&HR){if(HR.codex){const k=P.act?1+Math.min(2,(P.act.t||0)*3):1;for(const p of HR.codex.userData.pages)p.userData.k=k;const[L,R]=HR.codex.userData.covers;const a=P.act?.6:.18;L.rotation.z+=(a-L.rotation.z)*Math.min(1,dt*8);R.rotation.z=-L.rotation.z}
  if(KW.n>0&&Math.random()<dt*10*KW.n){const a=TIME*3+Math.random()*6.28;try{VX.puff('spark',v3(P.x+Math.cos(a)*.7,P.y+1.1+Math.random()*.4,P.z+Math.sin(a)*.7),v3(0,.6,0),.4,.18,.05,KW.n>=3?GOLD:JD,.9)}catch(e){}}}
 if(iam('ethon')&&TIME<(P.ethBrace||0)&&Math.random()<dt*20)try{sparks.emit(P.x,P.y+1.2,P.z,EG,2,2,.15,.3,0)}catch(e){}}catch(e){}}}
{const _k=killKit2;killKit2=function(){_k();try{KW.n=0;P.ethBrace=0;P.ethDR=0;if(BEACON&&BEACON.g){RT.root.remove(BEACON.g);BEACON=null}}catch(e){}}}
/* ---------- registration in the other tables ---------- */
try{STORDER.push(...KEYS)}catch(e){}
try{HERO_BASES.push(...KEYS)}catch(e){}
try{Object.assign(UNL.PRICE,{lexa:1000,ethon:1000})}catch(e){}
try{Object.assign(AKS,{lexa:{rng:12},ethon:{rng:3}})}catch(e){}
try{Object.assign(AKAI,{lexa:[['amend',c=>c.n6>=3||c.pm<.45||c.boss],['ward',c=>c.pm<.6],['matrix',c=>c.pm<.75],['beacon',c=>c.n9>=2],['bind',c=>c.g<14],['revise',c=>c.g<3]],
 ethon:[['counter',c=>c.g<3&&c.pm<.7],['testament',c=>c.n6>=3||c.boss],['record',c=>c.n9>=2],['lantern',c=>c.nT>=2],['thrust',c=>c.g<4],['step',c=>c.g>4&&c.g<9]]})}catch(e){}
try{Object.assign(ALR,{lexa:{t:'r',sp:'heal',col:JD,hpm:.9,dmm:1.0},ethon:{t:'m',sp:'slam',col:EJ,hpm:1.15,dmm:1.05}})}catch(e){}
try{Object.assign(NPCD,{
 lexa:{g:["Lexa pushes her goggles up and grins, a little too fast. “Hi! I fix things. I promise things too. I am trying to get better at doing both in the right order.”","“I used to say yes to everything. Now I say yes to the next hinge, the next bolt, the next honest day.”"],r:["“You came back. Good. Not everyone does.”"],w:["“I’ll keep you standing. That one I can promise.”"],t:[["What is a Commitment?",["“Every time something I do actually helps, I keep it. Three kept things, and the next one counts double.”"]],["What happened in the Commons?",["“I promised more than I could build. People waited. Ethon was one of them. I owe them the truth, and then the work.”"]]],p:["“Artificers need materials. Stars will do.”"],h:["“Then let’s build something that stays built.”"],f:["“Our pact holds. I wrote it small on purpose.”"],n:["“Not yet. Come back when the tithe is ready.”"]},
 ethon:{g:["Ethon lifts the lantern and looks at you for a long moment before speaking. “I won’t swear to anything I didn’t see. So tell me what you saw.”","“People keep asking me to forgive. I tell them I’m still deciding what happened.”"],r:["“You came back. I noticed.”"],w:["“I’ll hold the line. Mark them, and I’ll finish it.”"],t:[["Why the lantern?",["“It remembers what it lit. That’s more than most songs do.”"]],["Do you forgive Lexa?",["“That’s mine to decide, and I haven’t. She’s doing the work. I’m watching.”"]]],p:["“A witness travels light, but not for free. Stars.”"],h:["“Then I’ll walk with you, and I’ll tell it as it was.”"],f:["“What we agreed stands. I saw it.”"],n:["“Not yet.”"]}})}catch(e){}
try{const A=TRAIN.A;const yard=(H2,id,name,x,z,n)=>{H2.dummies(id,name,x,z,n,{col:1,span:20,r:12});H2.lbl(name.toUpperCase()+' · free practice',x,z+9,3.4)};
 A.lexa={title:'The Commons Bench',theme:'atelier',mood:'dusk',ground:'stone',dps:[200,360,560],fx:FX3.atelier,
  blurb:'A support artificer: land real hits and real heals to bank Commitments, then spend all three on an empowered ability.',
  learn:['Only casts that really damage or heal earn a Commitment: aim Binding Clause through the pack.','Stand in your Restoration Matrix and Pact Beacon to keep healing between pulls.','At three Commitments, empower Grand Amendment or Binding Clause (it roots).'],
  build(H2){yard(H2,'bench','Commons Bench',-40,-14,5);H2.trial('clause','Binding Clause','Line them up and bind them.',40,-14,[{k:'mutant',n:10,ring:8},{k:'razor',n:3,ring:11}],[18,28,44],{r:15});
   H2.trial('amend','Grand Amendment','Hold the line with wards and beacons, then amend.',-40,24,[{k:'mutant',n:12,ring:7},{k:'brute',n:2,ring:5}],[22,34,52],{r:14})}};
 A.ethon={title:'The Witness Steps',theme:'echomarket',mood:'night',ground:'stone',dps:[240,420,660],fx:FX3.echomarket,
  blurb:'A polearm sentinel: abilities mark foes and your third basic strike cashes the mark for bonus damage and mana.',
  learn:['Mark with Attesting Thrust, Unbroken Record or Bearing Step, then finish with your third basic strike.','Countertestimony only answers a blow from the front: brace just before a hit lands.','Fight inside your Witness Lantern to take less damage.'],
  build(H2){yard(H2,'steps','Witness Steps',-40,-14,5);H2.trial('record','Unbroken Record','Mark the crowd with the lantern, then finish them.',40,-14,[{k:'mutant',n:10,ring:8},{k:'razor',n:3,ring:11}],[20,30,46],{r:15});
   H2.trial('testament','Testament','Stand your ground and plant the glaive.',-40,24,[{k:'mutant',n:12,ring:7},{k:'brute',n:2,ring:5}],[24,36,56],{r:14})}}}catch(e){console.warn('[b3] training',e)}

