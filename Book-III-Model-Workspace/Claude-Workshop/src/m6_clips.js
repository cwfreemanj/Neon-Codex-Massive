/* =====================================================================  ANIMATION CLIPS
   Humanoids: {d, loop, pose:(u,st)=>pose} for cycles, {d, rel, k:[[u,pose,ease]]} for actions (game CL format).
   Everything else: {d, loop, proc:(R,u,t)=>{}}.  fx = release effect previewed by the workshop. */
const S2=u=>Math.sin(u*PI*2);
const idleC=(a)=>({d:2.4,loop:1,pose:(u,st)=>({h:(st.h||0)-.012*(1+S2(u))*(a||1),cx:(st.cx||0)+.025*S2(u)*(a||1),Lz:(st.Lz||0)+.03*S2(u),Rz:(st.Rz||0)+.02*S2(u)})});
const walkC=(leg,arm,lean,heavy)=>({d:heavy?1.3:1.0,loop:1,pose:(u,st)=>{const s=S2(u),c=Math.cos(u*PI*2);return{rl:(st.rl||0)-s*leg,ll:(st.ll||0)+s*leg,rk:(st.rk||0)+Math.max(0,c)*leg*.9,lk:(st.lk||0)+Math.max(0,-c)*leg*.9,h:(st.h||0)-Math.abs(s)*.05*(heavy?1.6:1),cx:(st.cx||0)+lean,Lx:(st.Lx||0)+s*arm,by:s*.06,bz:heavy?s*.05:0}}});
const hitC={d:.45,rel:0,k:[[0,{}],[.22,{cx:-.28,hx:-.25,h:-.04,Rz:.35,Lz:.5},'o'],[1,{}]]};
const deathC={d:1.8,k:[[0,{}],[.25,{cx:-.2,hx:-.3,h:.02}],[.6,{h:-.32,rk:1.3,lk:1.1,rl:-.9,ll:-.7,cx:.5,Rx:-.2,Lx:-.2}],[1,{h:-.62,bx:1.35,rk:1.4,lk:1.2,rl:-.9,ll:-.7,cx:.3,Rx:-.1,Lx:-.1,hx:.3},'i']]};
const K=(d,rel,k,fx)=>({d,rel,k,fx});
const CL={
 husk:{idle:idleC(1.4),walk:Object.assign(walkC(.5,.15,.18,1),{d:1.4}),
  attack:K(.95,.55,[[0,{}],[.42,{Rx:-2.6,re:-.5,wx:.3,cx:-.12,h:.02}],[.58,{Rx:-.85,re:-.15,wx:.95,cx:.38,h:-.09,rk:.35,lk:.3},'o'],[1,{}]],{fx:'slash',col:0xff8a3a}),
  hit:hitC,death:deathC,
  'broken-vow':Object.assign(K(1.7,.5,[[0,{}],[.32,{cx:-.42,hx:-.45,Rx:-1.6,Lx:-1.6,Rz:.8,Lz:.8,re:-.2,le:-.2,h:.04}],[.5,{cx:-.5,hx:-.5,Rx:-1.9,Lx:-1.9,Rz:1.1,Lz:1.1},'o'],[.75,{cx:-.3}],[1,{}]],{fx:'burst',col:C3.jade,at:'chest'}),{proc:(R,u)=>{const k=Math.max(0,Math.sin(Math.min(1,u*1.4)*PI));R.seal.scale.setScalar(1+k*.8)}})},
 warden:{idle:idleC(.8),walk:walkC(.45,.12,.08,1),
  attack:K(1.05,.56,[[0,{}],[.44,{Rx:-2.85,re:-.6,wx:.2,cy:.25,cx:-.14,h:.03}],[.58,{Rx:-.75,re:-.1,wx:.75,cx:.38,cy:-.1,h:-.12,rk:.45,lk:.45},'o'],[1,{}]],{fx:'wave',col:0xffe6a0,r:2.2}),
  hit:Object.assign({},hitC,{k:[[0,{}],[.22,{cx:-.18,Lx:-1.1,le:-.4,h:-.04},'o'],[1,{}]]}),death:deathC,
  'absolute-verdict':K(1.7,.52,[[0,{}],[.34,{Lx:-1.55,le:-.25,h:.06,cx:-.12,Rx:-2.3,re:-.4}],[.52,{Lx:-.55,le:-.2,h:-.16,cx:.38,rk:.65,lk:.65,Rx:-2.6},'o'],[.75,{h:-.1}],[1,{}]],{fx:'wave',col:0xffc35a,r:3.6})},
 aequivar:{idle:idleC(1),walk:Object.assign(walkC(.42,.12,.06,1),{d:1.6}),
  attack:Object.assign(K(1.25,.56,[[0,{}],[.42,{Rx:-2.9,re:-.3,wx:.15,cx:-.18,cy:.2,h:.04,Lx:-1.2}],[.57,{Rx:-.8,re:-.05,wx:1.0,cx:.38,cy:-.15,h:-.12,rk:.45,lk:.4},'o'],[1,{}]],{fx:'wave',col:0xffb070,r:3}),{proc:(R,u)=>{R.wings.k=R.wings2.k=.15+.6*Math.sin(Math.min(1,u)*PI)}}),
  hit:hitC,
  death:Object.assign({d:2.6,k:[[0,{}],[.3,{cx:-.25,hx:-.35,h:.03,Rx:-1.2}],[.65,{h:-.34,rk:1.35,lk:.2,rl:-.95,ll:.4,cx:.32,Rx:-1.4,re:-.3,wx:1.1,Lx:-.9,le:-.6,hx:.35}],[1,{h:-.36,rk:1.4,lk:.2,rl:-1.0,ll:.42,cx:.42,Rx:-1.4,re:-.3,wx:1.1,Lx:-.7,le:-.4,hx:.55}]]},{proc:(R,u)=>{R.wings.k=R.wings2.k=Math.max(0,.15-u*.4);R.wheel.scale.setScalar(Math.max(.2,1-u*.8))}}),
  'concord-cleave':Object.assign(K(2.3,.6,[[0,{}],[.3,{Rx:-2.95,re:-.25,wx:.1,Lx:-2.5,le:-.35,h:.06,cx:-.2,hx:-.2}],[.48,{Rx:-2.95,by:-.7,h:.08}],[.6,{Rx:-1.0,re:-.1,wx:1.0,by:2.6,cx:.35,h:-.12,rk:.45,lk:.45},'o'],[.8,{by:6.283,Rx:-.9,cx:.2}],[1,{by:6.283}]],{fx:'nova',col:0xffb070,r:5}),{proc:(R,u)=>{R.wings.k=R.wings2.k=.15+.85*Math.sin(Math.min(1,u*1.2)*PI)}})},
 lexa:{idle:idleC(1),walk:walkC(.62,.3,.1),hit:hitC,death:deathC,
  'honest-offering':Object.assign(K(2.0,.4,[[0,{}],[.35,{Lx:-1.5,le:-.25,vx:-.35,hx:.22,cx:.1,Lz:0}],[.8,{Lx:-1.5,le:-.25,vx:-.35,hx:.28,cx:.12,Lz:0}],[1,{}]],{fx:'motes',col:0x5effc8,at:'tipL'}),{proc:(R,u)=>pagesK(R,1+1.2*Math.sin(u*PI))}),
  'quill-bolt':K(.46,.23/.46,[[0,{}],[.38,{Rx:-.95,re:-1.45,wx:.95,cy:.18}],[.5,{Rx:-1.4,re:-.3,wx:.25,cy:-.2},'o'],[1,{}]],{fx:'bolt',col:0x5effc8}),
  'seal-bolt':K(.48,.25/.48,[[0,{}],[.4,{Lx:-.95,le:-.7,vx:-.7,cy:-.25}],[.52,{Lx:-1.45,le:-.2,vx:-.2,cy:.22},'o'],[1,{}]],{fx:'bolt',col:0xe7924e,at:'tipL'}),
  'closed-clause':K(.65,.36/.65,[[0,{}],[.42,{Rx:-2.45,re:-.4,wx:.25,cx:-.12,h:.03}],[.56,{Rx:-1.2,re:-.2,cx:.18,h:-.05},'o'],[1,{}]],{fx:'bolt',col:0x5effc8,big:1}),
  'codex-guard':K(.65,.25,[[0,{}],[.3,{Lx:-1.45,le:-.55,vx:-.15,Lz:-.25,cy:-.22,h:-.03,rk:.2,lk:.2},'o'],[1,{Lx:-1.45,le:-.55,vx:-.15,Lz:-.25,cy:-.22,h:-.03,rk:.2,lk:.2}]],{fx:'ward',col:0xffc35a,r:.9,at:'tipL'}),
  'pact-step':K(.5,.1,[[0,{}],[.3,{h:-.14,cx:.4,rk:.75,lk:.65,rl:-.55,ll:.35,bz:.15}],[.7,{h:-.05,cx:.12}],[1,{}]],{fx:'dash',col:0x6a4ad0}),
  'binding-clause':K(.65,.32/.65,[[0,{}],[.34,{Rx:-1.05,Ry:.55,re:-.6,cy:.38}],[.5,{Rx:-1.25,Ry:-.55,re:-.4,cy:-.42},'o'],[1,{}]],{fx:'line',col:0x5effc8,r:5}),
  'promise-ward':Object.assign(K(.7,.28/.7,[[0,{}],[.4,{Lx:-2.65,le:-.3,vx:0,Lz:.1,hx:-.25},'o'],[1,{}]],{fx:'ward',col:0xffc35a,r:1.25}),{proc:(R,u)=>covers(R,.18+.9*Math.sin(u*PI))}),
  'restoration-matrix':K(.9,.4/.9,[[0,{}],[.34,{Rx:-.9,re:-1.65,h:.03}],[.45,{Rx:-.25,re:-.2,wx:.45,h:-.12,cx:.2,rk:.5,lk:.5},'o'],[1,{}]],{fx:'heal',col:0x5effc8,r:2.1}),
  'revised-path':K(.48,.1/.48,[[0,{}],[.22,{cx:.42,h:-.08,rl:-.6,ll:.5,rk:.4,lk:.3},'o'],[1,{}]],{fx:'dash',col:0x6a4ad0}),
  'pact-beacon':K(.85,.45/.85,[[0,{}],[.4,{Lx:-1.65,le:-.9,vx:-.2,cy:-.22}],[.53,{Lx:-.95,le:-.2,vx:.4,cy:.16},'o'],[1,{}]],{fx:'beacon',col:0x5effc8,r:1.8}),
  'grand-amendment':Object.assign(K(1.45,.78/1.45,[[0,{}],[.3,{Rx:-2.6,re:-.2,Lx:-2.6,le:-.2,vx:0,Rz:.35,Lz:.35,hx:-.3,h:.06}],[.5,{Rx:-2.75,Lx:-2.75,h:.1}],[.56,{Rx:-1.2,Lx:-1.2,re:-.4,le:-.4,cx:.25,h:-.1,rk:.45,lk:.45},'o'],[1,{}]],{fx:'nova',col:0xffc35a,r:3.5}),{proc:(R,u)=>{covers(R,.18+1.1*Math.sin(u*PI));pagesK(R,1+2.2*Math.sin(u*PI))}})},
 ethon:{idle:idleC(1),walk:walkC(.6,.28,.12),hit:hitC,death:deathC,
  'bear-witness':K(2.0,.4,[[0,{}],[.35,{Lx:-1.65,le:-1.25,vx:.35,hy:.18,hx:-.05,cy:-.1}],[.8,{Lx:-1.65,le:-1.25,vx:.35,hy:.22,hx:-.08,cy:-.1}],[1,{}]],{fx:'motes',col:0x7dffd6,at:'tipL'}),
  'outer-sweep':K(.5,.5,[[0,{}],[.34,{Rx:-1.2,Ry:.9,re:-.5,wx:1.05,cy:.6}],[.5,{Rx:-1.3,Ry:-.8,re:-.3,wx:1.2,cy:-.6},'o'],[1,{}]],{fx:'slash',col:0x7dffd6}),
  'returning-edge':K(.53,.27/.53,[[0,{}],[.34,{Rx:-1.3,Ry:-.8,re:-.3,cy:-.6,wx:1.2}],[.51,{Rx:-1.2,Ry:.9,re:-.5,cy:.6,wx:1.05},'o'],[1,{}]],{fx:'slash',col:0xd4a548}),
  'attested-finish':K(.7,.38/.7,[[0,{}],[.4,{Rx:-2.7,re:-.3,wx:.3,cx:-.15,Lx:-.5,h:.04}],[.55,{Rx:-1.1,re:-.1,wx:1.0,cx:.32,h:-.1,rk:.4,lk:.4},'o'],[1,{}]],{fx:'wave',col:0x7dffd6,r:2}),
  'sentinel-guard':K(.6,.25,[[0,{}],[.3,{Rx:-1.4,re:-.6,wx:1.45,wz:-1.2,Lx:-1.3,le:-.7,cy:-.1,h:-.04,rk:.2,lk:.2},'o'],[1,{Rx:-1.4,re:-.6,wx:1.45,wz:-1.2,Lx:-1.3,le:-.7,cy:-.1,h:-.04,rk:.2,lk:.2}]],{fx:'ward',col:0xd4a548,r:.9}),
  'bearing-dodge':K(.5,.1,[[0,{}],[.3,{h:-.15,bz:.35,cx:.3,rk:.65,lk:.65}],[1,{}]],{fx:'dash',col:0x7dffd6}),
  'attesting-thrust':K(.65,.32/.65,[[0,{}],[.36,{Rx:-1.0,re:-1.5,wx:1.4,cy:.3}],[.5,{Rx:-1.5,re:-.05,wx:1.55,cy:-.15,cx:.15},'o'],[1,{}]],{fx:'thrust',col:0xd4a548,r:3.5}),
  'witness-lantern':K(.8,.36/.8,[[0,{}],[.45,{Lx:-2.7,le:-.1,Lz:.15,hx:-.2},'o'],[1,{}]],{fx:'beacon',col:0x7dffd6,r:2.5,at:'tipL'}),
  countertestimony:K(.95,.12/.95,[[0,{}],[.12,{Rx:-1.3,re:-.6,wx:1.4,cy:.3,h:-.05},'o'],[.6,{Rx:-1.3,Ry:-.6,re:-.3,cy:-.4}],[1,{}]],{fx:'ring',col:0xd4a548,r:2}),
  'bearing-step':K(.55,.1/.55,[[0,{}],[.18,{cx:.38,h:-.08,rl:-.6,ll:.5,rk:.4,lk:.3},'o'],[1,{}]],{fx:'dash',col:0x7dffd6}),
  'unbroken-record':K(1.0,.48,[[0,{}],[.46,{Lx:-1.55,le:-.05,vx:0,cy:-.2},'o'],[.85,{Lx:-1.55,le:-.05,vx:0,cy:-.2}],[1,{}]],{fx:'cone',col:0xfff2c0,r:4,at:'tipL'}),
  'testament-unsworn':K(1.6,.9/1.6,[[0,{}],[.4,{Rx:-2.6,re:-.2,wx:.2,Lx:-2.6,le:-.2,h:.06,hx:-.3}],[.56,{Rx:-.9,re:-.2,wx:0,cx:.25,h:-.12,rk:.5,lk:.5,Lx:-2.3}],[1,{}]],{fx:'nova',col:0x7dffd6,r:3.6})},
 /* ---------- non-humanoid ---------- */
 cantor:{idle:{d:3,loop:1,proc:(R,u,t)=>cantorPose(R,t,0,0)},walk:{d:2,loop:1,proc:(R,u,t)=>cantorPose(R,t,.25,0)},
  attack:{d:1,rel:.55,fx:{fx:'bolt',col:0xd78bff},proc:(R,u,t)=>{const a=u<.45?u/.45:u<.6?1-(u-.45)/.15*1.6:Math.max(-.6,-.6+(u-.6)/.4*.6);cantorPose(R,t,0,0);R.shR.rotation.x=-.4-a*1.8;R.elR.rotation.x=-.6+a*.4}},
  hit:{d:.45,proc:(R,u,t)=>{cantorPose(R,t,0,0);const k=Math.sin(u*PI);R.chest.rotation.x=-.3*k;R.body.position.x=-.1*k}},
  death:{d:1.8,proc:(R,u,t)=>{cantorPose(R,t,0,0);R.body.position.y=1.05-u*.75;R.body.rotation.z=u*.5;R.masks.forEach((mk,i)=>{mk.position.y=.2+u*(.3+i*.2);mk.rotation.z=u*(i-1)*2})}},
  'echo-chorus':{d:2,rel:.45,fx:{fx:'ring',col:0xd78bff,r:2.4},proc:(R,u,t)=>{cantorPose(R,t,0,0);const k=Math.sin(u*PI);R.masks[1].position.x=.12+k*.35;R.masks[2].position.x=-.12-k*.35;R.masks[1].rotation.y=.5+k*.6;R.masks[2].rotation.y=-.5-k*.6;R.echo.forEach(e=>e.userData.k=1+k*1.5);R.shR.rotation.x=-.4-k*1.4;R.shL.rotation.x=-.3-k*1.6}}},
 moth:{idle:{d:2,loop:1,proc:(R,u,t)=>{mothFlap(R,t,5,.55,0);R.body.position.y=1.7+Math.sin(t*2.5)*.12;R.body.rotation.x=0}},
  flight:{d:1,loop:1,proc:(R,u,t)=>{mothFlap(R,t,11,.75,0);R.body.position.y=1.8+Math.sin(t*5)*.08;R.body.rotation.x=.35}},
  attack:{d:1,rel:.5,fx:{fx:'burst',col:C3.jade,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);mothFlap(R,t,9,.6+k*.3,0);R.body.position.y=1.7-k*.5;R.body.position.z=k*.8;R.body.rotation.x=k*.7}},
  hit:{d:.45,proc:(R,u,t)=>{mothFlap(R,t,14,.4,0);const k=Math.sin(u*PI);R.body.rotation.z=k*.5;R.body.position.x=-k*.2}},
  death:{d:2,proc:(R,u,t)=>{mothFlap(R,t*(1-u),6,.6*(1-u),0);R.body.position.y=Math.max(.35,1.7-u*u*1.6);R.body.rotation.set(u*.4,u*4,u*1.2)}},
  'testimony-flare':{d:1.8,rel:.4,fx:{fx:'nova',col:C3.jade,r:3},proc:(R,u,t)=>{const k=Math.sin(Math.min(1,u*1.3)*PI);mothFlap(R,t,4,.2*(1-k),k);R.body.position.y=1.7+k*.35;R.body.rotation.x=-k*.35;for(const h of R.wings)h.children[0].userData.eye.scale.setScalar(1+k*.5)}}},
 golem:{idle:{d:3,loop:1,proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1)}},
  walk:{d:1.6,loop:1,proc:(R,u,t)=>{golemPose(R,t,1,u);golemFrags(R,t,1)}},
  attack:{d:1.3,rel:.55,fx:{fx:'wave',col:C3.jade,r:2.8},proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1);const a=u<.45?u/.45:Math.max(0,1-(u-.45)/.15),k=u<.45?0:Math.min(1,(u-.45)/.12)*(1-Math.max(0,(u-.7)/.3));for(const s of['R','L']){R['sh'+s].rotation.x=-a*2.6+k*.2;R['el'+s].rotation.x=-a*.4}R.chest.rotation.x=.3-a*.25+k*.45;R.body.position.y=1.25-k*.18}},
  hit:{d:.5,proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1+Math.sin(u*PI)*.6);R.chest.rotation.x=.3-Math.sin(u*PI)*.25}},
  death:{d:2.2,proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1+u*1.5);R.body.position.y=1.25-u*.8;R.chest.rotation.x=.3+u*.8;R.head.position.y=.92-u*.6;R.heart.scale.setScalar(Math.max(.05,1-u))}},
  'mend-the-fracture':{d:2.6,rel:.6,fx:{fx:'heal',col:C3.jade,r:2.2},proc:(R,u,t)=>{golemPose(R,t,0,0);const k=Math.sin(u*PI);golemFrags(R,t,1-k);R.body.position.y=1.25-k*.3;R.chest.rotation.x=.3+k*.35;for(const s of['R','L']){R['sh'+s].rotation.x=-k*1.0;R['sh'+s].rotation.z=(s==='R'?-1:1)*k*.35;R['el'+s].rotation.x=-k*1.2}R.heart.scale.setScalar(1+k*.8)}}},
 gate:{idle:{d:4,loop:1,proc:(R,u,t)=>gateFrame(R,t,0)},activate:{d:3,rel:.4,fx:{fx:'pillar',col:C3.jade,r:1.8},proc:(R,u,t)=>gateFrame(R,t,Math.min(1,u*1.6))}},
 crucible:{idle:{d:4,loop:1,proc:(R,u,t)=>crucibleFrame(R,t,0)},activate:{d:3.2,rel:.55,fx:{fx:'pillar',col:C3.jade,r:1.2},proc:(R,u,t)=>crucibleFrame(R,t,Math.min(1,Math.max(0,(u-.1)/.5)))}},
 cairn:{idle:{d:4,loop:1,proc:(R,u,t)=>cairnFrame(R,t,0)},activate:{d:3,rel:.5,fx:{fx:'ring',col:C3.jade,r:2.2},proc:(R,u,t)=>cairnFrame(R,t,Math.min(1,u*1.5))}}};
function pagesK(R,k){for(const p of R.codex.userData.pages)p.userData.k=k}
function covers(R,a){const[L,Rr]=R.codex.userData.covers;L.rotation.z=a;Rr.rotation.z=-a}
function cantorPose(R,t,lean,_){R.body.position.y=1.05+Math.sin(t*1.6)*.07;R.body.position.x=0;R.body.rotation.set(lean,0,0);R.chest.rotation.set(-lean*.4,Math.sin(t*.7)*.08,0);R.head.rotation.set(0,Math.sin(t*.9)*.15,0);
 R.shR.rotation.set(-.45+Math.sin(t*1.3)*.05,0,.18);R.elR.rotation.x=-.7;R.handR.rotation.x=.55;R.shL.rotation.set(-.3,0,-.25+Math.sin(t*1.1)*.06);R.elL.rotation.x=-.9;R.masks[0].position.set(0,.18,.19);R.masks[1].position.set(.12,.2,.13);R.masks[2].position.set(-.12,.2,.13);
 R.masks[1].rotation.set(0,.5,0);R.masks[2].rotation.set(0,-.5,0);R.masks[0].rotation.set(0,0,0);R.echo.forEach(e=>e.userData.k=1);R.body.rotation.z=0}
function golemPose(R,t,walk,u){const s=walk?Math.sin(u*PI*2):0;R.body.position.set(0,1.25-(walk?Math.abs(s)*.08:Math.sin(t*1.2)*.02),0);R.body.rotation.set(0,walk?s*.06:0,walk?s*.05:0);R.chest.rotation.set(.3+Math.sin(t*1.2)*.02,0,0);R.head.position.y=.92;R.heart.scale.setScalar(1);
 R.legs[0].rotation.x=-s*.45;R.legs[1].rotation.x=s*.45;R.shR.rotation.set(s*.4,0,-.12);R.shL.rotation.set(-s*.4,0,.12);R.elR.rotation.x=-.35;R.elL.rotation.x=-.35}
function gateFrame(R,t,k){R.k=k;R.field.opacity=k*.32+(k>0?Math.sin(t*4)*.04*k:0);R.runesL.concat(R.runesR).forEach((r,i)=>{const on=k*8>(i%4)*2?1:.25;r.scale.setScalar(.6+on*.6)});
 R.motes.forEach((s,i)=>{const a=t*.6+i*.63,ph=(t*.25+i/10)%1;s.position.set(Math.cos(a)*1.4,1.2+ph*4.3,Math.sin(a)*.25);s.material.opacity=k*.7*Math.sin(ph*PI)})}
function cairnFrame(R,t,k){R.eye.position.y=R.eye.userData.y0??(R.eye.userData.y0=R.eye.position.y);R.eye.position.y=R.eye.userData.y0+Math.sin(t*1.4)*.08;R.ring.rotation.set(PI/2+Math.sin(t*.8)*.4,t*.9,0);R.ring.scale.setScalar(1+k*.5);
 const o=.15+k*.9;R.lids[0].rotation.set(0,0,PI/2+o*.6);R.lids[1].rotation.set(0,0,PI/2-o*.6);R.lids[0].position.y=o*.08;R.lids[1].position.y=-o*.08;
 R.sig.forEach((s,i)=>{const on=k*5>i+.5;s.scale.setScalar(on?1.15+Math.sin(t*4+i)*.05:.9)})}
