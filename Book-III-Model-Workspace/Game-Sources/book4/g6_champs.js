/* =====================================================================================================
   BOOK IV · CHAMPIONS · Aerin Vale, Odalys Brightwell, Tavi of the Groundborn, Magister Vellum.
   Keys 1, 2, 3, 4, E, F (no Q or R), with the basic combo, block and roll like every other champion.
   Their purely cosmetic animations (Victory, Wing Flex, Crank the Barrels, Highland Roar, Take a Note) are emotes now.
   ===================================================================================================== */
const K4=['aerin','odalys','tavi','vellum'];
const CH4=Object.fromEntries(B4D.CHAMPS.map(c=>[c.key,c]));
const PAL4C={aerin:{armor:0xdbe5f2,trim:0xc8913a,cloth:0x2fb8e0,glow:0x5ad8ff,hair:0xf4d27a,skin:0xf1c6a0},odalys:{armor:0x6a3a2a,trim:0xc8913a,cloth:0x8a1f3a,glow:0xffb347,hair:0x2a1a14,skin:0xc98e6a},
 tavi:{armor:0x4a5a3a,trim:0xb8643a,cloth:0x7a5a3a,glow:0x9dff7a,hair:0x3a2414,skin:0xb07a52},vellum:{armor:0x2a2f5a,trim:0xffc35a,cloth:0xefe6cf,glow:0xffe6a0,hair:0xd8d8e0,skin:0xe8c4a8}};
const SIM4={aerin:'leander',odalys:'willow',tavi:'talos',vellum:'seraphine'};
H.CHK.push(...K4);
const TIP4={aerin:[0,0,1.75],odalys:[0,0,.9],tavi:[0,.9,.2],vellum:[0,.5,0]};
for(const k of K4){H.CHP[k]=Object.assign({},PAL4C[k]);H.CHBUILD[k]=m=>{const g=mkModel(k,{},m);const R0=rigUp(g);try{if(!R0.tip){const w=(g.userData.parts||{}).weapon||R0.handR;const t=new THREE.Object3D();t.position.set(...TIP4[k]);w.add(t);R0.tip=t}if(!R0.tipL&&R0.handL){const t=new THREE.Object3D();R0.handL.add(t);R0.tipL=t}}catch(e){}try{const R=g.userData.rig;if(R&&R.o)H.poseApply(R,Object.assign(H.PZ(),H.STANCE[k]||{}))}catch(e){}return g};
 H.STANCE[k]=Object.assign({},H.STANCE[SIM4[k]]||{});H.LOCO[k]=Object.assign({},H.LOCO[SIM4[k]]||{leg:.9,arm:.3,lean:.12,bob:.05});H.CLX[k]=Object.assign({},H.CLX[SIM4[k]]||{})}
Object.assign(H.HGT2,{aerin:1.95,odalys:1.9,tavi:1.85,vellum:2.0});
Object.assign(H.STANCE.aerin,{Rx:-.5,re:-.9,Rz:.15,Lx:-.15,Lz:.12});Object.assign(H.STANCE.odalys,{Rx:-.35,re:-1.1,Lx:-.1,Lz:.12});Object.assign(H.STANCE.tavi,{Rx:-.3,re:-.6,Lx:-.2,Lz:.2,h:-.04});Object.assign(H.STANCE.vellum,{Lx:-.6,le:-1.1,Rx:-.2,re:-.4});
const SKY=0x5ad8ff,BRS=0xc8913a,AMB=0xffb347,LAU=0x9dff7a,GLD=0xffe6a0,PNK=0xff4fd8,EMB=0xff6a2a;
const ab4=(k,i)=>CH4[k].abilities[i];
const mk4=(k,i,id,icon,col,clip,dur,rel,fn,o)=>{const a=ab4(k,i);return AB(id,a.n,a.cd,icon,col,a.d,clip,dur,[[rel,fn]],Object.assign({mp:o&&o.mp||Math.round(12+a.cd*1.2)},o||{}))};
const sl4=(e,t,k)=>{e.slowT=Math.max(e.slowT||0,t);e.slowK=Math.max(e.slowK||0,k)};
const fwdPt=d=>[P.x+Math.sin(P.face)*d,P.z+Math.cos(P.face)*d];
const enemiesIn=(x,z,r)=>ENEM.filter(e=>!e.dead&&!(e.boss&&!e.engaged)&&Math.hypot(e.x-x,e.z-z)<r+(e.r||.5));
const inFront=(len,deg)=>ENEM.filter(e=>{if(e.dead||(e.boss&&!e.engaged))return false;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>len+(e.r||.5))return false;return Math.abs(angd(P.face,FACE(dx,dz)))<deg*PI/360||d<1.2});
const ping=(f,d)=>{try{sfx(f,d||.25,'triangle',.04,-f*.3)}catch(e){}};
/* champion passives that change how hits land */
{const _h=hitE;hitE=function(e,dmg,o){try{if(e&&!e.dead&&dmg>0){
  if(iam('aerin')&&!P.grounded)dmg*=1.2;
  if(iam('tavi')&&P.grounded&&(e.fly||e.ly>0)){dmg*=1.25;sl4(e,1.2,.35)}
  if(e.ann>0)dmg*=1.1;
  if(o&&o.puffC&&e.puffT>TIME)dmg*=2;
  if(iam('vellum')&&!(o&&o.noAnn)&&!e.wall){e.ann=(e.ann||0)+1;e.annT=TIME+6;if(e.ann>=3){e.ann=0;e.stun=Math.max(e.stun||0,e.boss?.25:1);try{dmgNum(e.x,e.y+e.h+.6,e.z,'ANNOTATED','crit')}catch(x){}}}}}catch(x){}return _h.call(this,e,dmg,o)}}
onTick(dt=>{for(const e of ENEM)if(e.ann>0&&TIME>e.annT)e.ann=0});

/* ---------- AERIN VALE · Wingwright Lancer ---------- */
let BANNER=null,THERM=null;
KITS.aerin={name:'Aerin Vale',role:'Wingwright Lancer · Aerial bruiser',desc:CH4.aerin.name+', '+CH4.aerin.title+'. '+CH4.aerin.origin+' Passive Thermals: hold jump while falling to glide; attacks made in the air deal 20% more damage.',
 st:ST(180,24,26,8,1.08,1.05),mana:110,mrate:9,imp:'impactSteel',block:{parry:.24,cd:.7},
 combo:[AX('thrust',.42,.45,()=>{lineHit(3.6,1.4,12*P.pm,{kb:3,col:SKY});slashFx('t',SKY,3.4);ping(520,.12)}),AX('thrust',.42,.45,()=>{lineHit(3.8,1.4,13*P.pm,{kb:3,col:SKY});slashFx('t',SKY,3.6);ping(560,.12)}),
  AX('sweep',.62,.5,()=>{melee(19,{type:'h',r:3.6,arc:200,kb:8,col:SKY,big:1});ping(330,.2)},{cancel:.7})],
 ab:[mk4('aerin',0,'updraft','⇗','#5ad8ff','thrust',.5,.18,()=>{const before=ENEM.filter(e=>!e.dead).length;lineHit(7.5,2.4,20*P.pm,{kb:3,launch:6.5,col:SKY});dashP(7,.24,{trail:SKY});TM(.35,()=>{const k=before-ENEM.filter(e=>!e.dead).length;if(k>0&&P.cd.updraft)P.cd.updraft*=.5});try{VX.wave(P.x,P.z,SKY,1.2,P.y)}catch(e){}}),
  mk4('aerin',1,'tailwind','⟳','#5ad8ff','spin',.6,.3,()=>{melee(17,{type:'s',r:3.2,arc:360,kb:13,col:SKY});fxRing(0xc0ecff,3,.5);ping(420,.3)}),
  mk4('aerin',2,'pinion','➶','#ffc35a','release',.55,.32,()=>{for(let i=0;i<6;i++){const a=P.face+(i/5-.5)*1.1;proj({sp:30,life:.5,dmg:9*P.pm,col:0xffc35a,size:.14,kb:2,dir:a})}for(const e of inFront(10,70))sl4(e,2,.3);ping(880,.15)}),
  mk4('aerin',3,'thermal','⇡','#c0ecff','castUp',.7,.42,()=>{const[x,z]=fwdPt(3);THERM={x,z,t:4};zone2({x,z,r:2.4,T:4,tick:.25,col:SKY,tickFn:()=>{for(const e of enemiesIn(x,z,2.4))sl4(e,.4,.4)},frame:()=>{try{VX.puff('glow',v3(x+rr(-1.5,1.5),gY(x,z)+.4,z+rr(-1.5,1.5)),v3(0,5,0),.5,.3,.1,0xc0ecff,.7)}catch(e){}}});pillarFx(x,z,0xc0ecff,2.4)}),
  mk4('aerin',4,'gyre','⤓','#5ad8ff','leap',.9,.1,()=>{const t=aimGround(10,6),dx=t.x-P.x,dz=t.z-P.z,T=.62;P.face=FACE(dx,dz);P.leap={t:0,T,vx:dx/T,vz:dz/T,land:()=>{aoe(P.x,P.z,5,26*P.pm,{kb:4,big:1,col:SKY});slamFx(P.x,P.z,SKY,5);const x=P.x,z=P.z;zone2({x,z,r:3,T:3,tick:.1,col:SKY,tickFn:()=>{for(const e of enemiesIn(x,z,4.5)){if(e.boss)continue;const ddx=x-e.x,ddz=z-e.z,l=Math.hypot(ddx,ddz)||1;e.kx+=ddx/l*2;e.kz+=ddz/l*2}}});CY.shake=Math.max(CY.shake,.5)}};P.vy=Math.max(P.vy||0,9);P.grounded=false}),
  mk4('aerin',5,'banner','⚑','#5ad8ff','pray',.8,.5,()=>{const x=P.x,z=P.z;BANNER={x,z,t:8,lt:0};zone2({x,z,r:6,T:8,tick:1,col:SKY,tickFn:()=>{const L=enemiesIn(x,z,6);if(L.length){const e=L[Math.floor(Math.random()*L.length)];hitE(e,24*P.mm,{mag:1,kb:2,stun:.3});try{lightningFx(e.x,e.z,0xc0ecff)}catch(q){}}}});pillarFx(x,z,SKY,6);try{toast('<b>Squall Banner</b>: fight inside it to glide and strike faster.','good')}catch(e){}})]};
/* Thermals: hold jump while falling to glide; the banner and the thermal column lift you */
onTick(dt=>{if(!heroG||!iam('aerin'))return;const p=heroG.userData.parts||{},glide=!P.grounded&&P.vy<0&&K.Space&&!P.dead;
 if(glide){P.vy=Math.max(P.vy,-2.2);P.glide4=1}else P.glide4=0;
 if(p.wings)for(const w of p.wings)try{w.userData.spread&&w.userData.spread(glide?1:.35+.1*Math.sin(TIME*2))}catch(e){}
 if(THERM){THERM.t-=dt;if(THERM.t<=0)THERM=null;else if(Math.hypot(P.x-THERM.x,P.z-THERM.z)<2.6&&P.vy<7){P.vy=7.5;P.grounded=false}}
 if(BANNER){BANNER.t-=dt;if(BANNER.t<=0)BANNER=null;else if(Math.hypot(P.x-BANNER.x,P.z-BANNER.z)<6)P.hasteT=Math.max(P.hasteT||0,.3)}});

/* ---------- ODALYS BRIGHTWELL · Zeppelin Corsair (the cannon is a gauntlet on her forearm) ---------- */
let SMOKE=null;P.odStill=0;
const odShot=(n,spread,dmg)=>{const steady=P.odStill>1;for(let i=0;i<n;i++){const a=P.face+(n>1?(i/(n-1)-.5)*spread:0)+(Math.random()-.5)*.03;proj({sp:34,life:steady?.62:.48,dmg:dmg*P.pm,col:AMB,size:.12,kb:1.5,aim:1,dir:a,pierce:steady?1:0})}P.odSpin=TIME+.6;ping(steady?300:360,.06)};
KITS.odalys={name:'Odalys Brightwell',role:'Zeppelin Corsair · Ranged damage',desc:CH4.odalys.name+', '+CH4.odalys.title+'. '+CH4.odalys.origin+' Passive Ballast: after standing still for 1 s her shots steady: +30% range and they pierce one enemy.',
 st:ST(150,16,24,10,1.04,1.1),mana:120,mrate:10,imp:'impactMagic',block:{parry:.2,cd:.65},
 combo:[AX('punch',.32,.35,()=>odShot(1,0,9)),AX('punch',.3,.35,()=>odShot(2,.12,8)),AX('punch',.34,.35,()=>odShot(3,.18,8),{cancel:.6})],
 ab:[mk4('odalys',0,'broadside','✸','#ffb347','punch',.55,.3,()=>{for(let i=0;i<7;i++){const a=P.face+(i/6-.5)*.8,c=i===3;proj({sp:30,life:.42,dmg:(c?20:13)*P.pm,col:c?PNK:AMB,size:c?.22:.16,kb:8,dir:a,puffC:c?1:0})}for(const e of inFront(10,46))if(e.puffT>TIME&&Math.abs(angd(P.face,FACE(e.x-P.x,e.z-P.z)))<.12)hitE(e,20*P.pm,{puffC:1,kb:2});CY.shake=Math.max(CY.shake,.3);ping(180,.3)}),
  mk4('odalys',1,'puffin','🐦','#ff4fd8','cast',.6,.35,()=>{const t=aimGround(12,7),x=t.x,z=t.z;telegraph(x,z,2,.45,()=>{aoe(x,z,2.2,20*P.pm,{kb:3,col:PNK});for(const e of enemiesIn(x,z,2.4)){e.puffT=TIME+4;try{dmgNum(e.x,e.y+e.h+.5,e.z,'MARKED','')}catch(q){}}try{sparks.ring(x,gY(x,z)+.3,z,PNK,24,6,.25,.5)}catch(q){}},PNK);ping(1200,.15)}),
  mk4('odalys',2,'chain','⛓','#ffb347','punch',.55,.3,()=>{const L=inFront(13,22).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,2);proj({sp:26,life:.55,dmg:14*P.pm,col:AMB,size:.26,kb:3,pierce:2,big:1});for(const e of L){sl4(e,3,.45);hitE(e,8*P.pm,{kb:0})}if(L.length===2){const[a,b]=L;const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([v3(a.x,a.y+1,a.z),v3(b.x,b.y+1,b.z)]),new THREE.LineBasicMaterial({color:AMB}));RT.root.add(ln);let t=0;const tk=()=>{t+=.05;try{ln.geometry.setFromPoints([v3(a.x,a.y+1,a.z),v3(b.x,b.y+1,b.z)]);if(Math.hypot(a.x-b.x,a.z-b.z)>4){const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;for(const e of[a,b]){if(e.boss)continue;e.kx+=(mx-e.x)*.6;e.kz+=(mz-e.z)*.6}}}catch(q){}if(t<3&&!a.dead&&!b.dead)TMR.push({t:.05,fn:tk});else try{RT.root.remove(ln)}catch(q){}};tk()}ping(240,.3)}),
  mk4('odalys',3,'smoke','☁','#c8c8d0','evade',.42,.12,()=>{const x=P.x,z=P.z;SMOKE={x,z,t:4};dashP(4,.22,{face:P.face+PI,keepFace:1,inv:.25});zone2({x,z,r:3.6,T:4,tick:.3,col:0xbcbcc8,tickFn:()=>{for(const e of enemiesIn(x,z,3.6))sl4(e,.5,.3)},frame:()=>{if(Math.random()<.6)try{VX.puff('smoke',v3(x+rr(-3,3),gY(x,z)+.6,z+rr(-3,3)),v3(0,.5,0),1.4,1.6,2.6,0x8a8a98,.55)}catch(e){}}});ping(200,.3)}),
  mk4('odalys',4,'grapple','⚓','#ffc35a','punch',.5,.22,()=>{const L=inFront(12,26).filter(e=>!e.boss&&(e.h||2)<2.6).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));
   if(L.length){const e=L[0],dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;e.kx+=dx/d*d*3.2;e.kz+=dz/d*d*3.2;e.stun=Math.max(e.stun||0,.6);hitE(e,10*P.pm,{kb:0});try{dmgNum(e.x,e.y+e.h,e.z,'REELED IN','')}catch(q){}}else{dashP(10,.32,{trail:AMB})}ping(700,.2)}),
  mk4('odalys',5,'gull','🎈','#ff4fd8','castUp',.8,.5,()=>{const f=P.face,x0=P.x,z0=P.z;try{toast('<b>The Lantern Gull</b> flies over: carpet bombs away!','good')}catch(e){}for(let i=0;i<6;i++){const d=3+i*3,x=x0+Math.sin(f)*d,z=z0+Math.cos(f)*d;TM(.35+i*.18,()=>{telegraph(x,z,2.4,.35,()=>{aoe(x,z,2.6,26*P.pm,{kb:5,big:1,col:EMB});slamFx(x,z,EMB,2.6);zone2({x,z,r:2,T:3,tick:.5,col:EMB,tickFn:()=>{for(const e of enemiesIn(x,z,2))hitE(e,5*P.pm,{kb:0,silent:1})}})},EMB)})}})]};
onTick(dt=>{if(!iam('odalys'))return;const sp=Math.hypot(P.vx||0,P.vz||0);P.odStill=sp<.4&&P.grounded?(P.odStill||0)+dt:0;if(heroG){const p=heroG.userData.parts||{};if(p.barrel)p.barrel.rotation.z+=dt*(P.odSpin>TIME?30:2);if(p.drone){p.drone.position.y=2.1+Math.sin(TIME*2)*.12;p.drone.rotation.y+=dt*.5}}
 if(SMOKE){SMOKE.t-=dt;if(SMOKE.t<=0)SMOKE=null;else if(Math.hypot(P.x-SMOKE.x,P.z-SMOKE.z)<3.8)for(const e of ENEM)if(!e.dead&&!e.boss&&Math.hypot(e.x-P.x,e.z-P.z)>3)e.cd=Math.max(e.cd,.4)}});

/* ---------- TAVI OF THE GROUNDBORN · Rootrunner ---------- */
let STAND=null;
KITS.tavi={name:'Tavi of the Groundborn',role:'Rootrunner · Melee skirmisher and tank',desc:CH4.tavi.name+', '+CH4.tavi.title+'. '+CH4.tavi.origin+' Passive Groundsense: while grounded, +25% damage to flying or airborne enemies, and your hits slow them.',
 st:ST(205,30,24,8,1.0,1.0),mana:100,mrate:8,imp:'impactSteel',block:{parry:.24,cd:.7},
 combo:[AX('slashR',.46,.48,()=>{melee(13,{type:'h',r:2.9,arc:140,kb:4,col:LAU});ping(300,.12)}),AX('slashL',.5,.5,()=>{melee(15,{type:'h',r:3,arc:140,kb:-3,flip:1,col:LAU});for(const e of inFront(3.2,140))if(!e.boss&&(e.h||2)<2.6){const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;e.kx+=dx/l*5;e.kz+=dz/l*5}ping(280,.14)},{cancel:.7})],
 ab:[mk4('tavi',0,'hook','⟲','#9dff7a','slashL',.5,.26,()=>{const L=inFront(5.8,50).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));const e=L[0];if(e){const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;if(!e.boss){e.kx+=dx/d*d*3;e.kz+=dz/d*d*3}if(e.fly&&!e.boss){e.y=gY(e.x,e.z);e.hover0=e.hover;e.hover=.05;e.stun=Math.max(e.stun||0,1);TM(2.2,()=>{if(!e.dead)e.hover=e.hover0||1})}hitE(e,16*P.pm,{kb:0,stun:.3});try{dmgNum(e.x,e.y+e.h,e.z,e.fly?'GROUNDED':'HOOKED','')}catch(q){}}ping(500,.18)}),
  mk4('tavi',1,'sling','●','#9dff7a','release',.55,.32,()=>{const L=inFront(18,16).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));proj({sp:36,life:.55,dmg:24*P.pm,col:0xbca08a,size:.24,kb:6,aim:1,big:1});const e=L[0];if(e&&e.fly&&!e.boss){e.stun=Math.max(e.stun||0,1.5);e.hover0=e.hover;e.hover=.05;TM(2.5,()=>{if(!e.dead)e.hover=e.hover0||1});try{dmgNum(e.x,e.y+e.h,e.z,'KNOCKED DOWN','crit')}catch(q){}}ping(240,.2)}),
  mk4('tavi',2,'reaper','◎','#9dff7a','spin',.75,.25,()=>{const spin=()=>{melee(14,{type:'s',r:2.6,arc:360,kb:-2,col:LAU});for(const e of enemiesIn(P.x,P.z,4))if(!e.boss){const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;e.kx+=dx/l*4;e.kz+=dz/l*4}};spin();TM(.3,spin);ping(330,.3)}),
  mk4('tavi',3,'snare','⋔','#9dff7a','castDown',.65,.42,()=>{const L=ENEM.filter(e=>{if(e.dead)return false;const dx=e.x-P.x,dz=e.z-P.z,al=dx*Math.sin(P.face)+dz*Math.cos(P.face),pe=Math.abs(dx*Math.cos(P.face)-dz*Math.sin(P.face));return al>0&&al<7.5&&pe<1.4+(e.r||.5)});lineHit(7.5,2.6,15*P.pm,{kb:0,col:LAU});for(const e of L)e.stun=Math.max(e.stun||0,e.boss?.3:1.5);
   for(let i=1;i<=6;i++){const x=P.x+Math.sin(P.face)*i*1.2,z=P.z+Math.cos(P.face)*i*1.2;TM(i*.03,()=>{try{sparks.emit(x,gY(x,z)+.3,z,0x6a4a2a,6,4,.3,.6,-2);VX.circle(x,z,.7,.6,LAU,'guard',gY(x,z))}catch(q){}})}CY.shake=Math.max(CY.shake,.35)}),
  mk4('tavi',4,'burrow','⇣','#c8a070','evade',.55,.08,()=>{P.inv=Math.max(P.inv,.5);dashP(6,.34,{inv:.4});TM(.36,()=>{aoe(P.x,P.z,2.6,18*P.pm,{kb:3,launch:6,col:0xc8a070});slamFx(P.x,P.z,0xc8a070,2.6);const x=P.x,z=P.z;zone2({x,z,r:2.2,T:2,tick:.25,col:0xc8a070,tickFn:()=>{for(const e of enemiesIn(x,z,2.2))sl4(e,.5,.4)}})});heroG&&(heroG.visible=false);TM(.34,()=>{if(heroG)heroG.visible=true})}),
  mk4('tavi',5,'stand','⛰','#9dff7a','shout',.7,.3,()=>{STAND={t:6,hits:0};startWard(6,LAU);for(const e of enemiesIn(P.x,P.z,10)){e.aggro=true;if(!e.boss)e.cd=Math.min(e.cd,.3)}fxRing(LAU,4,.6);try{toast('<b>Unbowed Stand</b>: every blow you take charges the shockwave.','good')}catch(e){}})]};
{const _hp=hurtPlayer;hurtPlayer=function(dmg){const r=_hp.apply(this,arguments);try{if(r&&STAND&&iam('tavi'))STAND.hits++}catch(e){}return r}}
onTick(dt=>{if(!STAND)return;STAND.t-=dt;if(STAND.t<=0||!iam('tavi')){const n=STAND.hits;STAND=null;if(iam('tavi')&&!P.dead){aoe(P.x,P.z,5,(20+8*n)*P.pm,{kb:10,big:1,col:LAU});slamFx(P.x,P.z,LAU,5);try{dmgNum(P.x,P.y+2.6,P.z,'UNBOWED ×'+n,'crit')}catch(e){}}}});

/* ---------- MAGISTER VELLUM · Archivist of the Column ---------- */
let WARD4=null,DECOY=null,UNWIND=null;
KITS.vellum={name:'Magister Vellum',role:'Archivist of the Column · Caster and support',desc:CH4.vellum.name+', '+CH4.vellum.title+'. '+CH4.vellum.origin+' Passive Annotation: damaging an enemy annotates it: annotated enemies take 10% more damage, and a third annotation stuns for 1 s.',
 st:ST(140,12,8,28,1.0,1.0),mana:140,mrate:11,imp:'impactMagic',block:{parry:.2,cd:.65},
 combo:[AX('cast',.44,.48,()=>{proj({sp:24,life:.9,dmg:10*P.mm,col:GLD,size:.18,kb:2,aim:1,mag:1,home:1});ping(990,.1)}),AX('cast',.44,.48,()=>{proj({sp:24,life:.9,dmg:11*P.mm,col:GLD,size:.18,kb:2,aim:1,mag:1,home:1});ping(1040,.1)}),
  AX('castUp',.6,.52,()=>{proj({sp:22,life:1,dmg:16*P.mm,col:GLD,size:.28,kb:4,aim:1,mag:1,home:1,big:1});ping(1320,.15)},{cancel:.7})],
 ab:[mk4('vellum',0,'frieze','▦','#ffe6a0','cast',.55,.3,()=>{let L=ENEM.filter(e=>!e.dead&&!(e.boss&&!e.engaged)&&Math.hypot(e.x-P.x,e.z-P.z)<14).sort((a,b)=>(b.ann||0)-(a.ann||0)||Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));
   if(!L.length){proj({sp:22,life:.8,dmg:16*P.mm,col:GLD,size:.3,mag:1});return}let px=P.x,pz=P.z;for(let i=0;i<3;i++){const e=L[i%L.length];TM(i*.18,()=>{if(e.dead)return;hitE(e,16*P.mm,{mag:1,kb:2});try{const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([v3(px,P.y+1.4,pz),v3(e.x,e.y+1.2,e.z)]),new THREE.LineBasicMaterial({color:GLD}));RT.root.add(ln);TMR.push({t:.15,fn:()=>RT.root.remove(ln)});px=e.x;pz=e.z;sparks.emit(e.x,e.y+1.2,e.z,GLD,8,4,.2,.3,-2)}catch(q){}})}ping(880,.2)}),
  mk4('vellum',1,'note','✎','#ffe6a0','sweep',.55,.3,()=>{for(const e of inFront(8,70)){e.ann=(e.ann||0);hitE(e,8*P.mm,{mag:1,kb:1})}slashFx('h',GLD,8);ping(760,.2)}),
  mk4('vellum',2,'chapter','✚','#ffe6a0','pray',.8,.45,()=>{const x=P.x,z=P.z;zone2({x,z,r:3.2,T:4,tick:.5,col:GLD,tickFn:()=>{if(Math.hypot(P.x-x,P.z-z)<3.4)healP(4*P.mm)},frame:()=>{if(Math.random()<.4)try{VX.puff('glow',v3(x+rr(-2.5,2.5),gY(x,z)+.2,z+rr(-2.5,2.5)),v3(0,2,0),.6,.3,.1,GLD,.7)}catch(e){}}});pillarFx(x,z,GLD,3)}),
  mk4('vellum',3,'page','📄','#ffe6a0','evade',.35,.05,()=>{const x=P.x,z=P.z;DECOY={x,z,y:gY(x,z),h:2,hp:1e6,max:1e6,type:'decoy',shield:0,flash:0,spawn:1,down:0,t:2.2,r:.5};const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1.8),new THREE.MeshBasicMaterial({color:0xefe6cf,side:THREE.DoubleSide}));m.position.set(x,gY(x,z)+1,z);m.rotation.y=P.face;RT.root.add(m);DECOY.m=m;dashP(6,.16,{inv:.3,trail:GLD});ping(1500,.12)}),
  mk4('vellum',4,'ward','▥','#ffe6a0','castDown',.7,.4,()=>{const[x,z]=fwdPt(2.4);const w=raiseWall(x,z,P.face+PI/2,4.4,3,5,'frieze');WARD4={x:x-Math.sin(P.face)*2.2,z:z-Math.cos(P.face)*2.2,t:5};try{toast('<b>Carve Ward</b>: a solid frieze. Allies behind it regenerate.','good')}catch(e){}CY.shake=Math.max(CY.shake,.3)}),
  mk4('vellum',5,'unwind','🌀','#ffe6a0','castUp',.6,.3,()=>{UNWIND={t:3,tk:0};try{toast('<b>Unwind the Column</b>!','good')}catch(e){}})]};
onTick(dt=>{if(WARD4){WARD4.t-=dt;if(WARD4.t<=0)WARD4=null;else if(iam('vellum')&&Math.hypot(P.x-WARD4.x,P.z-WARD4.z)<3)P.hp=Math.min(P.max,P.hp+P.max*.03*dt)}
 if(DECOY){DECOY.t-=dt;if(DECOY.t<=0){try{RT.root.remove(DECOY.m);aoe(DECOY.x,DECOY.z,2.2,12*P.mm,{kb:4,mag:1,col:GLD})}catch(e){}DECOY=null}}
 if(UNWIND){UNWIND.t-=dt;UNWIND.tk-=dt;if(UNWIND.tk<=0){UNWIND.tk=.25;lineHit(16,2.2,9*P.mm,{kb:5,mag:1,col:GLD});try{for(let i=1;i<8;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;VX.puff('glow',v3(x,P.y+1.4+Math.sin(TIME*12+i)*.4,z),v3(0,0,0),.25,.5,.2,GLD,.8)}}catch(e){}}if(UNWIND.t<=0||!iam('vellum')||P.dead)UNWIND=null}
 if(heroG&&iam('vellum')){const p=heroG.userData.parts||{};if(p.helix)p.helix.rotation.y+=dt*(UNWIND?14:1.2)}});
/* the paper decoy draws the enemies' attention for its two seconds */
{const _tf=thrallFor;thrallFor=function(e,dp){if(DECOY&&!e.boss&&Math.hypot(e.x-DECOY.x,e.z-DECOY.z)<14)return DECOY;return _tf.apply(this,arguments)}}
{const _ht=hurtThrall;hurtThrall=function(th,dmg){if(th&&th.type==='decoy'){try{sparks.emit(th.x,th.y+1,th.z,0xefe6cf,6,3,.2,.3,-2)}catch(e){}return}return _ht.apply(this,arguments)}}
onClear(()=>{BANNER=THERM=SMOKE=STAND=WARD4=UNWIND=null;if(DECOY){try{RT.root.remove(DECOY.m)}catch(e){}DECOY=null}});
{const _k=killKit2;killKit2=function(){_k();try{BANNER=THERM=SMOKE=STAND=WARD4=UNWIND=null}catch(e){}}}

/* ---------- registration in the other tables (hero select, shop, AI allies, dialogue) ---------- */
try{STORDER.push(...K4)}catch(e){}
try{Object.assign(TRK,{aerin:['tip'],odalys:['tip'],tavi:['tip'],vellum:['tip','tipL']})}catch(e){}
try{HERO_BASES.push(...K4)}catch(e){}
try{Object.assign(UNL.PRICE,{aerin:1200,odalys:1200,tavi:1200,vellum:1200})}catch(e){}
try{Object.assign(AKS,{aerin:{rng:3},odalys:{rng:12},tavi:{rng:3},vellum:{rng:12}})}catch(e){}
try{Object.assign(AKAI,{aerin:[['banner',c=>c.n6>=3||c.boss],['gyre',c=>c.n9>=2],['tailwind',c=>c.g<3],['updraft',c=>c.g>3&&c.g<8],['pinion',c=>c.g<10],['thermal',c=>c.pm<.5]],
 odalys:[['gull',c=>c.n9>=3||c.boss],['broadside',c=>c.g<8],['puffin',c=>c.g<12],['chain',c=>c.g<12],['smoke',c=>c.pm<.5&&c.g<4],['grapple',c=>c.g<10]],
 tavi:[['stand',c=>c.n6>=3||c.pm<.5],['snare',c=>c.g<7],['reaper',c=>c.g<3],['hook',c=>c.g<6],['burrow',c=>c.g>4&&c.g<8],['sling',c=>c.g<16]],
 vellum:[['unwind',c=>c.n9>=3||c.boss],['chapter',c=>c.pm<.7],['ward',c=>c.g<6],['frieze',c=>c.g<14],['note',c=>c.g<8],['page',c=>c.g<3]]})}catch(e){}
try{Object.assign(ALR,{aerin:{t:'m',sp:'slam',col:SKY,hpm:1.1,dmm:1.05},odalys:{t:'r',sp:'shot',col:AMB,hpm:.9,dmm:1.05},tavi:{t:'m',sp:'slam',col:LAU,hpm:1.2,dmm:1},vellum:{t:'r',sp:'heal',col:GLD,hpm:.85,dmm:1}})}catch(e){}
try{const ln=k=>CH4[k];Object.assign(NPCD,{
 aerin:{g:['Aerin pushes her goggles up. “I was sent to survey the empty land below. It wasn’t empty. I don’t think the maps are wrong by accident.”'],r:['“You again. Good. The sky is less lonely with you in it.”'],w:['“Updraft’s good. Let’s fly.”'],t:[['Why fly at all?',['“Because up there you can see everything, and still miss what matters.”']]],p:['“Wingwrights work for stars, same as anyone.”'],h:['“Then follow the wind.”'],f:['“Wings out!”'],n:['“Not yet.”']},
 odalys:{g:['Odalys taps her forearm cannon. “Captain Brightwell, the Lantern Gull. Ask nicely and I’ll fly you anywhere the Armada isn’t.”'],r:['“Back aboard? Mind the starboard fan.”'],w:['“Barrels are warm.”'],t:[['Why the puffin?',['“Puffin flies better than half my crew and complains less.”']]],p:['“Fuel isn’t free. Stars.”'],h:['“Welcome aboard.”'],f:['“Broadside!”'],n:['“Come back with a full purse.”']},
 tavi:{g:['Tavi grips the falx and looks you up and down. “You came down. Most of them only look down.”'],r:['“Still here. Good.”'],w:['“I’ll hold. You hit.”'],t:[['What is the Groundborn?',['“We are what the shade falls on. We were here before the pillars.”']]],p:['“The highlands need stars, same as the sky.”'],h:['“Then we stand together.”'],f:['“Unbowed!”'],n:['“Not yet.”']},
 vellum:{g:['Magister Vellum turns a page that is not there. “Every victory of the Legion is carved in the Column. Some of them have not happened yet. That troubles me.”'],r:['“A familiar hand. Welcome back.”'],w:['“I have annotated our foes.”'],t:[['What do you archive?',['“Everything the kingdom remembers, and a few things it would rather forget.”']]],p:['“Ink is dear in the clouds.”'],h:['“Then let us write it down together.”'],f:['“Turn the page!”'],n:['“Not yet.”']}})}catch(e){}
try{const A=TRAIN.A;const yard=(H2,id,name,x,z,n)=>{H2.dummies(id,name,x,z,n,{col:1,span:20,r:12});H2.lbl(name.toUpperCase()+' · free practice',x,z+9,3.4)};
 const mk=(k,title,theme,blurb,learn,t1,t2)=>{A[k]={title,theme,mood:'dusk',ground:'stone',dps:[220,380,600],blurb,learn,build(H2){yard(H2,k+'y',title,-40,-14,5);H2.trial(t1[0],t1[1],t1[2],40,-14,[{k:'cogwing',n:8,ring:8},{k:'gearling',n:4,ring:11}],[18,28,44],{r:15});H2.trial(t2[0],t2[1],t2[2],-40,24,[{k:'legionary',n:6,ring:7},{k:'brute',n:1,ring:5}],[24,36,56],{r:14})}}};
 mk('aerin','The Wingwright Yard','span','An aerial bruiser: lunge, launch, and strike from the air for +20% damage.',['Updraft Lance launches what it passes: follow up in the air.','Hold jump while falling to glide.','Squall Banner makes the fight inside it faster.'],['updraft','Updraft Lance','Launch the flock.'],['gyre','Gyre Dive','Dive into the shield wall.']);
 mk('odalys','The Lantern Gull’s Deck','armada','A ranged corsair: stand still to steady your shots, mark with the puffin, then broadside.',['Stand still for a second: your shots reach further and pierce.','Puffin-marked foes take double from Broadside’s centre shell.','Smoke Ballast to break line of sight.'],['broadside','Broadside','Mark them, then fire.'],['gull','Lantern Gull','Call the bombing run.']);
 mk('tavi','The Highland Ridge','undersky','A grounded skirmisher who brings flyers down and holds the line.',['Groundsense: stay on the ground to hit flyers harder.','Falx Hook and Sling Stone pull flyers out of the air.','Unbowed Stand turns every hit you take into the final shockwave.'],['hook','Falx Hook','Ground the flock.'],['stand','Unbowed Stand','Hold the ridge.']);
 mk('vellum','The Archive Stacks','archive','A caster who annotates foes: three annotations stun, and annotated foes take more damage.',['Marginal Note annotates a whole cone at once.','Frieze Bolt bounces between annotated foes.','Carve Ward is a real wall: fight from behind it.'],['frieze','Frieze Bolt','Bounce the tiles.'],['ward','Carve Ward','Hold the frieze.'])}catch(e){console.warn('[b4] training',e)}
