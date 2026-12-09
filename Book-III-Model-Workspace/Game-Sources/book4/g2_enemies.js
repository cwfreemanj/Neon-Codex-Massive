/* =====================================================================================================
   BOOK IV · ENEMIES · sixteen foes of the open sky. They are fast, they hit hard, and they fight like a squad:
   they lead their shots, flank the side you are not watching, wall you in, take turns to dive, and pull you toward the edge.
   ===================================================================================================== */
const ED4=Object.fromEntries(B4D.ENEMIES.map(x=>[x.key,x]));
/* ---------- model hookup: game rigs (armL/armR), simple procedural life for the non-humanoids ---------- */
function rigUp(g){const R=g.userData.rig||{};R.armL=R.armL||R.shL;R.armR=R.armR||R.shR;const P4=g.userData.parts||{};if(!R.body&&P4.body)R.body=P4.body;g.userData.rig=R;return R}
function shieldFwd(g){const P4=g.userData.parts||{};if(!P4.shield||!P4.shieldHand)return;const qh=new THREE.Quaternion(),qm=new THREE.Quaternion(),o=new THREE.Object3D();
 o.userData.anim=()=>{try{const sh=P4.shield;if(!sh.parent)return;g.updateMatrixWorld(true);sh.parent.getWorldQuaternion(qh);g.getWorldQuaternion(qm);sh.quaternion.copy(qh.invert().multiply(qm))}catch(e){}};g.add(o)}
const EA4={
 cogwing:(g,P4,t)=>{if(P4.body)P4.body.rotation.z=Math.sin(t*3)*.12},
 signifer:(g,P4,t)=>{if(P4.eagle)P4.eagle.rotation.y=Math.sin(t*1.4)*.3;if(P4.banner)P4.banner.rotation.z=Math.sin(t*2.2)*.08},
 skiff:(g,P4,t)=>{if(P4.body)P4.body.rotation.z=Math.sin(t*1.1)*.05},
 cherub:(g,P4,t)=>{if(P4.wings2)P4.wings2.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.3+Math.sin(t*9)*.45));if(P4.halo2)P4.halo2.rotation.z=t*1.5},
 sentinel:(g,P4,t)=>{if(P4.wings2)P4.wings2.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.2+Math.sin(t*(i?5.3:4.1))*.25))},
 rivetspider:(g,P4,t)=>{if(P4.legs)P4.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*10+i*1.7)*.25)},
 levydrone:(g,P4,t)=>{if(P4.body)P4.body.rotation.y=t*1.2},
 fleeting:(g,P4,t)=>{if(P4.wisp)P4.wisp.rotation.y=t*2},
 columnar:(g,P4,t)=>{if(P4.bands)P4.bands.forEach((b,i)=>b.rotation.y=t*(.25+i*.06)*(i%2?-1:1)*(g.userData.bandK||1));if(P4.eagle)P4.eagle.rotation.y=Math.sin(t*.5)*.4},
 aquilon:(g,P4,t)=>{if(P4.wings)P4.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(t*1.8)*.12)},
 census:(g,P4,t)=>{if(P4.rings)P4.rings.forEach((r,i)=>{r.rotation.y=t*(.6+i*.3)*(i%2?-1:1);r.rotation.x=Math.sin(t*.4+i)*.3});if(P4.eye)P4.eye.rotation.y=Math.sin(t*.8)*.5},
 optimar:(g,P4,t)=>{if(P4.halo)P4.halo.rotation.z=t*.3;if(P4.wings2)P4.wings2.forEach((w,i)=>w.rotation.y=(i?-1:1)*(.15+Math.sin(t*(i?1.3:1.1))*.12))},
 legate:(g,P4,t)=>{if(P4.standard)P4.standard.rotation.y=Math.sin(t*.7)*.15},
 deceval:(g,P4,t)=>{if(P4.draco)P4.draco.rotation.z=Math.sin(t*3)*.2}};
function MK4(key,s,o){return()=>{const g=mkModel(key,o||{});rigUp(g);shieldFwd(g);const A=EA4[key];if(A){const P4=g.userData.parts||{},a=new THREE.Object3D();a.userData.anim=(x,t)=>A(g,P4,t);g.add(a)}g.scale.multiplyScalar(s||1);return g}}

/* ---------- shared attack pieces ---------- */
const GEO4={bolt:new THREE.BoxGeometry(.16,.16,1.1),rivet:new THREE.CylinderGeometry(.12,.12,.3,6),tile:new THREE.BoxGeometry(.6,.12,.6),bead:new THREE.SphereGeometry(.24,8,6),disc:new THREE.TorusGeometry(.42,.09,5,14),star:new THREE.OctahedronGeometry(.32),spear:new THREE.ConeGeometry(.14,1.4,5),coin:new THREE.CylinderGeometry(.24,.24,.06,10),shell:new THREE.SphereGeometry(.3,8,6),stone:new THREE.DodecahedronGeometry(.4)};
/* a visible projectile on a heading (always dodgeable) */
function shoot(x,y,z,a,o){o=o||{};const sp=o.sp||14,col=o.col||0xffb347,shape=o.shape||'bead';const m=new THREE.Mesh(GEO4[shape]||GEO4.bead,new THREE.MeshBasicMaterial({color:col}));m.add(halo(col,(o.size||1)*2,0,0,0,.85));m.scale.setScalar(o.size||1);
 if(shape==='bolt'||shape==='spear'){m.rotation.order='YXZ';m.rotation.y=a;if(shape==='spear')m.rotation.x=PI/2}else if(shape==='disc'||shape==='coin'||shape==='tile'){m.rotation.x=PI/2}
 RT.root.add(m);const vy=o.vy||0;PRJ.push({m,x,y,z,vx:Math.sin(a)*sp,vy,vz:Math.cos(a)*sp,life:o.life||3.5,dmg:o.dmg||10,col,grav:o.grav||0,boom:o.boom||0,hc:col});return m}
/* aimed from an enemy at the target (lead = seconds of prediction) */
function aimAt(e,lead){const tx=TX+(P.vx||0)*(lead||0),tz=TZ+(P.vz||0)*(lead||0);return Math.atan2(tx-e.x,tz-e.z)}
function eShot(e,a,o){o=o||{};const oy=e.y+(e.hop||0)+e.h*(o.oy===undefined?.6:o.oy);const sx=e.x+Math.sin(a)*e.r*.9,sz=e.z+Math.cos(a)*e.r*.9;
 const dy=(P.y+1.1)-oy,d=Math.hypot(TX-sx,TZ-sz)||1,sp=o.sp||14;return shoot(sx,oy,sz,a,Object.assign({vy:o.flat?0:dy/(d/sp)},o))}
/* lobbed shot: arcs onto a point, shadow first */
const LOB4=[];
function lob4(sx,sy,sz,x,z,T,h,shape,col,r,fn){const m=new THREE.Mesh(GEO4[shape]||GEO4.stone,new THREE.MeshBasicMaterial({color:col}));m.add(halo(col,1.6,0,0,0,.6));m.position.set(sx,sy,sz);RT.root.add(m);LOB4.push({m,sx,sy,sz,x,z,T,h,t:0,own:CUR_E});telegraph(x,z,r,T,fn,col)}
onTick(dt=>{for(let i=LOB4.length-1;i>=0;i--){const l=LOB4[i];l.t+=dt;const u=Math.min(1,l.t/l.T),gy=gY(l.x,l.z);l.m.position.set(l.sx+(l.x-l.sx)*u,l.sy+(gy-l.sy)*u+Math.sin(u*PI)*l.h,l.sz+(l.z-l.sz)*u);l.m.rotation.x+=dt*7;
  if(u>=1||(l.own&&l.own.dead&&!l.own._selfK)){try{RT.root.remove(l.m)}catch(e){}LOB4.splice(i,1)}}});
onClear(()=>{for(const l of LOB4)try{RT.root.remove(l.m)}catch(e){}LOB4.length=0});
/* a damaging patch on the ground for a while (burning plates, storm puddles, mines, pilums) */
const HZ4=[];
function patch(x,z,r,life,o){o=o||{};const col=o.col||0xff6a2a,g=new THREE.Group();g.position.set(x,gY(x,z)+.08,z);const d=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));d.rotation.x=-PI/2;g.add(d);
 const rg=new THREE.Mesh(new THREE.RingGeometry(r*.92,r,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));rg.rotation.x=-PI/2;g.add(rg);if(o.mesh)g.add(o.mesh);RT.root.add(g);
 const h={g,d,rg,x,z,r,life,t:0,arm:o.arm===undefined?.3:o.arm,dmg:o.dmg||0,tick:o.tick||.5,next:0,slow:o.slow||0,mine:!!o.mine,noHeal:!!o.noHeal,col,fn:o.fn||null,own:CUR_E};HZ4.push(h);return h}
let NOHEAL=0;
onTick(dt=>{NOHEAL=0;for(let i=HZ4.length-1;i>=0;i--){const h=HZ4[i];h.t+=dt;const k=Math.max(0,Math.min(1,h.t/Math.max(.05,h.arm),(h.life-h.t)/.4)),live=h.t>=h.arm;h.d.material.opacity=(h.mine?.18:.28)*k+(live?Math.sin(h.t*6)*.04:0);h.rg.material.opacity=.85*k;h.rg.rotation.z+=dt*.5;
  if(h.t>=h.life){try{h.g.parent.remove(h.g)}catch(e){}HZ4.splice(i,1);continue}if(!live||P.dead)continue;
  const inP=Math.hypot(P.x-h.x,P.z-h.z)<h.r+P.r*.3&&P.y-gY(h.x,h.z)<1.5;if(!inP)continue;if(h.noHeal)NOHEAL=1;if(h.slow){P.slow4=TIME+.2;P.slowK4=h.slow}
  if(h.mine){boomAt(h.x,h.z,h.r+1.2,h.dmg,h.col);HZ4.splice(i,1);try{h.g.parent.remove(h.g)}catch(e){}continue}
  h.next-=dt;if(h.dmg&&h.next<=0){h.next=h.tick;hurtPlayer(h.dmg,h.x,h.z,0,true)}if(h.fn)h.fn(h,dt)}});
onClear(()=>{for(const h of HZ4)try{h.g.parent.remove(h.g)}catch(e){}HZ4.length=0;P.slow4=0});
/* slows from Book IV ground (wading through shade, gale and storm water) */
{const _mi=moveInput;moveInput=function(cb){if(typeof AKC!=='undefined'&&AKC)return _mi.apply(this,arguments);if(P.slow4>TIME){const k=P.slowK4||.6;return _mi.call(this,(a,b,m)=>cb(a*k,b*k,m))}return _mi.apply(this,arguments)}}
{const _uk=updKit;updKit=function(dt){if(NOHEAL&&P.regen>0){const r0=P.regen;P.regen=0;try{return _uk.apply(this,arguments)}finally{P.regen=r0}}return _uk.apply(this,arguments)}}
/* standing in shade: your health does not regenerate (the Book IV shade, the Grace's open rain) */
{const _h=healP;if(typeof _h==='function'){healP=function(n){if(inB4()&&NOHEAL&&n>0&&n<P.max*.05)return;return _h.apply(this,arguments)}}}

const st4=(e,s)=>{e.st=s;e.t=0};
const arms=(e,a,b)=>{const r=e.rig;if(r.armR)r.armR.rotation.x=a;if(r.armL)r.armL.rotation.x=(b===undefined?a:b)};
const dirTo=(e,x,z)=>Math.atan2(x-e.x,z-e.z);
const pFacing=()=>P.face||0;
/* is the player looking away from this enemy? */
const behindP=e=>Math.abs(angd(pFacing(),FACE(e.x-P.x,e.z-P.z)))>2.0;
/* a point beside or behind the player, on the side they are not facing */
const flankPt=(d,side)=>{const a=pFacing()+(side===0?PI:side*PI*.6);return[TX+Math.sin(a)*d,TZ+Math.cos(a)*d]};
const inArena4=(x,z)=>[clamp(x,-S.w/2+2,S.w/2-2),clamp(z,-S.d/2+2,S.d/2-2)];
const squad=(e,r)=>ENEM.filter(o=>o!==e&&liveE(o)&&Math.hypot(o.x-e.x,o.z-e.z)<(r||14));
const meleeHit=(e,reach,dmg,kb,arc)=>{const dx=TX-e.x,dz=TZ-e.z,d=Math.hypot(dx,dz);if(d>e.r+P.r+reach||Math.abs(P.y-e.y)>1.8)return false;if(arc&&Math.abs(angd(e.f,FACE(dx,dz)))>arc)return false;return hurtPlayer(dmg,e.x,e.z,kb===undefined?6:kb)};
const slash4=(e,col)=>{try{sparks.emit(e.x+Math.sin(e.f)*1.3,e.y+1.1,e.z+Math.cos(e.f)*1.3,col||e.hc,10,5,.2,.3,-4)}catch(x){}};
const vis=(e,on)=>{for(const c of e.g.children)c.visible=on};
const turnSoft=(e,dt,k)=>faceT(e,dt,k);
const TOK={dive:0,pull:0};
/* boss and enemy haste/ward bookkeeping (Book IV support foes) */
onTick(dt=>{for(const e of ENEM){if(e.dead)continue;if(e.hasteT>0){e.hasteT-=dt;if(e.hasteT<=0)e.spd=e.spd0}if(e.b4ward>0){e.b4ward-=dt;e.wardT=Math.max(e.wardT||0,.1);if(e.wardG){e.wardG.rotation.z+=dt*2;if(e.b4ward<=0){try{e.g.remove(e.wardG)}catch(x){}e.wardG=null}}}}});
function wardE(o,t,col){o.b4ward=Math.max(o.b4ward||0,t);if(!o.wardG){const r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.06,4,24),new THREE.MeshBasicMaterial({color:col||0xffe6a0}));r.rotation.x=PI/2;r.position.y=o.h*.55/(o.sc||1);o.g.add(r);o.wardG=r}try{sparks.ring(o.x,o.y+o.h*.6,o.z,col||0xffe6a0,16,4,.25,.5)}catch(x){}}
function hasteE(o,t){if(!(o.hasteT>0))o.spd=o.spd0*1.35;o.hasteT=t;try{sparks.emit(o.x,o.y+.3,o.z,0x5ad8ff,8,4,.2,.4,-2)}catch(x){}}
function strike(x,z,r,dmg,col,T){telegraph(x,z,r,T||1,()=>{boomAt(x,z,r,dmg,col||0x9ad8ff);try{lightningFx(x,z,col)}catch(e){}},col||0x9ad8ff)}
function lightningFx(x,z,col){const y=gY(x,z),g=new THREE.Group();let px=x,py=y+18,pz=z;const m=new THREE.MeshBasicMaterial({color:col||0xdfe8ff});for(let i=0;i<7;i++){const nx=x+(i<6?rr(-.8,.8):0),ny=y+18-(i+1)*18/7,nz=z+(i<6?rr(-.8,.8):0);const d=Math.hypot(nx-px,ny-py,nz-pz),s=B(Cy(.07,.07,d,4),m);s.position.set((px+nx)/2,(py+ny)/2,(pz+nz)/2);s.lookAt(nx,ny,nz);s.rotateX(PI/2);g.add(s);px=nx;py=ny;pz=nz}
 RT.root.add(g);let t=0;TMR.push({t:.18,fn:()=>{try{RT.root.remove(g)}catch(e){}}});try{sparks.ring(x,y+.2,z,col||0xdfe8ff,20,6,.2,.4);CY.shake=Math.max(CY.shake,.35);sfx(1200,.15,'sawtooth',.04,-900)}catch(e){}}

/* ---------- definitions (stats are base values; the chapter tier scales them up) ---------- */
const NE5={
 cogwing:{s:1.1,D:{hp:46,spd:6.4,r:.55,h:1.2,agr:24,leash:40,dmg:13,hc:0x5ad8ff,fly:1,ai:'b4dive'}},
 legionary:{s:1.12,D:{hp:150,spd:4.4,r:.6,h:2.1,agr:22,leash:34,dmg:19,arm:22,hc:0xdfe6f0,sh:1,ai:'b4legion'}},
 signifer:{s:.95,D:{hp:90,spd:4.6,r:.6,h:3,agr:26,leash:40,dmg:16,hc:0xffc35a,fly:1,ai:'b4signifer'}},
 mason:{s:1.05,D:{hp:300,spd:2.6,r:.9,h:3.2,agr:22,leash:34,dmg:28,arm:30,hc:0x9ad8ff,ai:'b4mason'}},
 skiff:{s:1.05,D:{hp:160,spd:3.8,r:1.2,h:2.2,agr:30,leash:44,dmg:14,hc:0xffb347,fly:1,ai:'b4skiff'}},
 fleeting:{s:1,D:{hp:70,spd:5.4,r:.5,h:2.4,agr:24,leash:40,dmg:17,hc:0xd8c8ff,ai:'b4fleet'}},
 gearling:{s:1,D:{hp:40,spd:6.6,r:.4,h:1.1,agr:24,leash:40,dmg:10,hc:0xffb347,ai:'b4gear'}},
 cherub:{s:1,D:{hp:80,spd:4.8,r:.6,h:1.5,agr:26,leash:40,dmg:15,hc:0xfff2c0,fly:1,ai:'b4cherub'}},
 corsair:{s:1.05,D:{hp:120,spd:5.2,r:.5,h:1.9,agr:24,leash:38,dmg:16,hc:0xff4fd8,ai:'b4corsair'}},
 brute:{s:1,D:{hp:420,spd:3.2,r:1.1,h:3.1,agr:24,leash:38,dmg:30,arm:34,hc:0xff6a2a,ai:'b4brute'}},
 rivetspider:{s:1.1,D:{hp:90,spd:4.6,r:.8,h:1,agr:24,leash:38,dmg:14,hc:0xff8a3a,ai:'b4spider'}},
 levydrone:{s:1.05,D:{hp:84,spd:4.4,r:.6,h:1.2,agr:26,leash:40,dmg:12,hc:0xff4fd8,fly:1,ai:'b4levy'}},
 falxman:{s:1.05,D:{hp:170,spd:4.6,r:.55,h:2.1,agr:22,leash:34,dmg:24,arm:14,hc:0x9dff7a,ai:'b4falx'}},
 seer:{s:1,D:{hp:110,spd:3.8,r:.55,h:2.8,agr:26,leash:40,dmg:18,hc:0x9ad8ff,ai:'b4seer'}},
 echo:{s:1.05,D:{hp:130,spd:4.6,r:.55,h:2,agr:22,leash:34,dmg:17,arm:20,hc:0xffe6a0,sh:1,ai:'b4echo'}},
 sentinel:{s:1.1,D:{hp:380,spd:5.4,r:.65,h:2.5,agr:26,leash:40,dmg:30,arm:30,hc:0xffc35a,ai:'b4sentinel'}},
 /* breakable walls raised by bosses (Apollyx's cage, Optimar's pillars): hit them to bring them down */
 b4wall:{n:'Raised Span',d:'A wall raised mid-fight. It blocks you, them and every shot. Break it or use it.',D:{hp:260,spd:0,r:1.2,h:4,agr:0,leash:0,dmg:0,arm:40,hc:0xdfe6f0,ai:'b4wall'},mk:()=>{const g=wallMesh('stone',3,4,.9);g.userData.rig={};return g}},
 b4pillar:{n:"Builder's Pillar",d:'A pillar Optimar raises from the summit stone. While his pillars stand he cannot be hurt much.',D:{hp:520,spd:0,r:1.4,h:7,agr:0,leash:0,dmg:0,arm:60,hc:0x5ad8ff,ai:'b4wall'},mk:()=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xf2ead8,roughness:.7,flatShading:true});g.add(B(Cy(1.3,1.5,7,12),m,0,3.5,0),B(Tr(1.36,.1,4,20),new THREE.MeshBasicMaterial({color:0x5ad8ff}),0,5.4,0,PI/2),B(Cy(1.7,1.7,.4,12),m,0,7.1,0),B(Oc(.5),new THREE.MeshBasicMaterial({color:0xffe6a0}),0,7.8,0));try{H.outlineify(g)}catch(e){}g.userData.rig={};return g}},
 censusring:{n:'Counting Ring',d:'One of the Census Engine’s three rings. All three must fall within ten seconds of each other, or the count starts again.',D:{hp:900,spd:4.2,r:1.6,h:3,agr:40,leash:90,dmg:24,arm:20,hc:0xff4fd8,fly:1,ai:'b4ring'},
  mk:()=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xc8913a,metalness:.6,roughness:.35,flatShading:true}),gl=new THREE.MeshBasicMaterial({color:0xff4fd8});const ring=new THREE.Group();ring.position.y=1.6;g.add(ring);ring.add(B(Tr(1.5,.18,6,30),m));for(let i=0;i<10;i++){const a=i/10*TAU;ring.add(B(Sp(.22,8),gl,Math.cos(a)*1.5,Math.sin(a)*1.5,0))}ring.add(halo(0xff4fd8,4,0,0,0,.5));const a=new THREE.Object3D();a.userData.anim=(x,t)=>{ring.rotation.y=t*2;ring.rotation.x=Math.sin(t)*.4};g.add(a);try{H.outlineify(g)}catch(e){}g.userData.rig={body:ring};return g}},
 optlux:{n:'Optimar · the Feathered Half',d:'The heavenly half of the Imperator: it heals and shields its other half.',D:{hp:2600,spd:3.4,r:1.6,h:6,agr:40,leash:90,dmg:30,arm:30,hc:0xfff2c0,ai:'b4half'},mk:null},
 optnox:{n:'Optimar · the Bat-winged Half',d:'The hellish half of the Imperator: it burns and hunts.',D:{hp:2600,spd:5.2,r:1.6,h:6,agr:40,leash:90,dmg:38,arm:30,hc:0xff6a2a,ai:'b4half'},mk:null}};
/* the two halves are Optimar's own model, smaller, with one pair of wings each */
NE5.optlux.mk=()=>{const g=mkModel('optimar',{});rigUp(g);const p=g.userData.parts;if(p.wings2&&p.wings2[1])p.wings2[1].visible=false;g.scale.multiplyScalar(.42);g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.userData.hull){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0xfff2c0),.35)}});return g};
NE5.optnox.mk=()=>{const g=mkModel('optimar',{});rigUp(g);const p=g.userData.parts;if(p.wings2&&p.wings2[0])p.wings2[0].visible=false;g.scale.multiplyScalar(.42);g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.userData.hull){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x2a1a20),.45)}});return g};
for(const[k,n]of Object.entries(NE5)){const W=ED4[k];n.n=n.n||(W&&W.name)||k;n.d=n.d||(W&&W.desc)||'';n.mk=n.mk||MK4(k,n.s);}

/* =====================================================================  BEHAVIOURS  ===================================================================== */
/* COGWING · flocks circle overhead in two groups; one dives at a time down a telegraphed line */
AIX.b4dive=(e,dt,dxp,dzp,dp,D)=>{e.hover=e.st==='dive'?.4:2.6+Math.sin(e.t*2+e.x)*.3;
 if(e.st==='dtele'){faceT(e,dt,6);lineUpd(e,e.t/.7);if(e.t>.7){cleanTele(e);st4(e,'dive');e.dir=e.f;e.hitD=0;try{VX.eAtk(e);sfx(900,.2,'sawtooth',.04,-500)}catch(x){}}flyY(e,dt);return fin(e)}
 if(e.st==='dive'){e.f=e.dir;const sx=e.x,sz=e.z,p={x:e.x+Math.sin(e.dir)*22*dt,z:e.z+Math.cos(e.dir)*22*dt};pushOut(e,p);e.x=p.x;e.z=p.z;e.y+=(gY(e.x,e.z)+1-e.y)*Math.min(1,dt*10);
  if(!e.hitD&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.6&&Math.abs(P.y+1-e.y)<2)e.hitD=hurtPlayer(e.dmg,e.x,e.z,7)?1:0;
  const wall=Math.hypot(e.x-sx,e.z-sz)<22*dt*.4;if(wall){e.stun=2;try{dmgNum(e.x,e.y+1.5,e.z,'CLANG!','crit');sparks.ring(e.x,e.y,e.z,0x5ad8ff,14,4,.2,.4)}catch(x){}}
  if(wall||e.t>.5){st4(e,'rise');e.cd=2.2+Math.random()*1.4}return fin(e)}
 if(e.st==='rise'){flyY(e,dt);moveToward(e,TX,TZ,-e.spd*.5,dt);if(e.t>.8)st4(e,'idle');return fin(e)}
 /* circle the player; the flock splits into two directions */
 if(e.orb===undefined)e.orb=Math.random()<.5?1:-1;const R0=7+(e.orb>0?0:2),a=Math.atan2(e.x-TX,e.z-TZ)+e.orb*dt*e.spd/R0,tx=TX+Math.sin(a)*R0,tz=TZ+Math.cos(a)*R0;
 const p={x:e.x+(tx-e.x)*Math.min(1,dt*2.5),z:e.z+(tz-e.z)*Math.min(1,dt*2.5)};pushOut(e,p);e.x=p.x;e.z=p.z;flyY(e,dt);faceT(e,dt,6);
 if(e.aggro&&e.cd<=0&&TIME>TOK.dive&&dp<13){TOK.dive=TIME+.9;st4(e,'dtele');e.tele=lineTele(Math.min(16,dp+5),1.2)}fin(e)};
/* SKY LEGIONARY · shield front, pilums where you are going, jet-hops to your back */
AIX.b4legion=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(e.st==='throw'){faceT(e,dt,5);arms(e,-2.6*Math.min(1,e.t/.55),-.4);if(e.t>.55){const lx=TX+(P.vx||0)*.9,lz=TZ+(P.vz||0)*.9;const sx=e.x,sz=e.z,sy=e.y+2;lob4(sx,sy,sz,lx,lz,.75,2.2,'spear',0xdfe6f0,1.3,()=>{boomAt(lx,lz,1.3,e.dmg*.9,0xdfe6f0);patch(lx,lz,.9,4,{col:0xdfe6f0,dmg:e.dmg*.2,tick:.6})});st4(e,'rec');e.cd=1.2;arms(e,.6)}return fin(e)}
 if(e.st==='hop'){const k=Math.min(1,e.t/.55);e.x=e.sx+(e.jx-e.sx)*k;e.z=e.sz+(e.jz-e.sz)*k;e.y=Math.max(gY(e.x,e.z),ground(e.x,e.z,e.y+3));e.hop=Math.sin(k*PI)*2.6;try{sparks.emit(e.x,e.y+e.hop+.6,e.z,0x5ad8ff,2,2,.2,.3,-3)}catch(x){}
  if(k>=1){e.hop=0;st4(e,'wind');e.cd=0;faceT(e,1,99)}return fin(e)}
 if(e.st==='bash'){faceT(e,dt,4);if(e.t>.42&&!e.hitB){e.hitB=1;if(meleeHit(e,1.6,e.dmg*1.2,11,1.2)){P.stun4=TIME+.5}slash4(e,0xdfe6f0)}if(e.t>.8){st4(e,'idle');e.cd=1.4}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){
  if(behindP(e)&&dp>3&&dp<11&&Math.random()<.5){const[fx,fz]=inArena4(...flankPt(2.2,0));e.sx=e.x;e.sz=e.z;e.jx=fx;e.jz=fz;st4(e,'hop');try{sfx(300,.25,'sawtooth',.05,300)}catch(x){}return fin(e)}
  if(dp>5&&dp<15&&Math.random()<.45){st4(e,'throw');return fin(e)}
  if(dp<2.6&&Math.random()<.35){st4(e,'bash');e.hitB=0;return fin(e)}}
 if(e.side===undefined||e.side===0)e.side=(Math.random()-.5)*.8;
 return aiMelee(e,dt,dxp,dzp,dp,{reach:1.5,wind:.5,rec:.9,hit:1.8,kb:7})};
/* AQUILA SIGNIFER · hangs back, hastens the squad, calls the sky onto your escape route */
AIX.b4signifer=(e,dt,dxp,dzp,dp,D)=>{e.rc=(e.rc===undefined?3:e.rc)-dt;e.lc=(e.lc===undefined?2:e.lc)-dt;e.hover=3;
 const sq=squad(e,16);let hx=TX,hz=TZ;if(sq.length){let cx=0,cz=0;for(const o of sq){cx+=o.x;cz+=o.z}cx/=sq.length;cz/=sq.length;const a=Math.atan2(cx-TX,cz-TZ);hx=cx+Math.sin(a)*6;hz=cz+Math.cos(a)*6}
 if(e.st==='cast'){faceT(e,dt,5);if(e.t>.6){if(e.cx2==='rally'){for(const o of sq)hasteE(o,5);try{sparks.ring(e.x,e.y+1,e.z,0xffc35a,30,9,.3,.6);dmgNum(e.x,e.y+e.h+.5,e.z,'RALLY!','crit');sfx(660,.4,'triangle',.05,200)}catch(x){}}
   else{const side=Math.random()<.5?1:-1,a=Math.atan2(P.vx||0,P.vz||0)+side*.6,mv=Math.hypot(P.vx||0,P.vz||0)>1;const x=TX+(mv?Math.sin(a)*3:0),z=TZ+(mv?Math.cos(a)*3:0);const[ax,az]=inArena4(x,z);strike(ax,az,2.2,e.dmg*1.2,0x9ad8ff,1.05)}st4(e,'idle')}flyY(e,dt);return fin(e)}
 const d2=Math.hypot(hx-e.x,hz-e.z);if(d2>2)moveToward(e,hx,hz,e.spd*(d2>8?1:.5),dt);flyY(e,dt);faceT(e,dt,4);
 if(e.aggro&&e.rc<=0&&sq.length){e.rc=7;st4(e,'cast');e.cx2='rally';return fin(e)}if(e.aggro&&e.lc<=0&&dp<22){e.lc=3.4;st4(e,'cast');e.cx2='call'}fin(e)};
/* NIMBUS MASON · walls you in with pillars, then slams */
AIX.b4mason=(e,dt,dxp,dzp,dp,D)=>{e.pc=(e.pc===undefined?2.5:e.pc)-dt;
 if(e.st==='raise'){faceT(e,dt,3);arms(e,-2.8*Math.min(1,e.t/.9));if(e.t>.9&&!e.done2){e.done2=1;for(const[x,z]of e.pts)raisePillar(x,z,.85,3.4,7,'',e);try{CY.shake=Math.max(CY.shake,.5);sfx(80,.6,'sawtooth',.07,-30)}catch(x){}}if(e.t>1.3){st4(e,'idle');e.cd=.6;arms(e,0)}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.pc<=0&&dp<16){e.pc=9;const gap=Math.atan2(e.x-TX,e.z-TZ)+PI+rr(-.5,.5);e.pts=[];for(let i=0;i<5;i++){const a=gap+(i+1)*TAU/6;const[x,z]=inArena4(TX+Math.sin(a)*3.4,TZ+Math.cos(a)*3.4);e.pts.push([x,z]);telegraph(x,z,.9,.9,null,0x9ad8ff)}e.done2=0;st4(e,'raise');try{toast('A <b>Nimbus Mason</b> walls you in: find the gap!','bad')}catch(x){}return fin(e)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:1.9,wind:.85,rec:1.2,hit:2.2,kb:10,slam:true})};
/* BALLISTA SKIFF · long range, strafes, fires a steady barrage of six visible bolts; pairs up for crossfire */
AIX.b4skiff=(e,dt,dxp,dzp,dp,D)=>{e.hover=4.2;const pair=ENEM.find(o=>o!==e&&o.kind==='skiff'&&!o.dead);
 if(e.st==='aim'){faceT(e,dt,3);lineUpd(e,e.t/.75);flyY(e,dt);if(e.t>.75){cleanTele(e);st4(e,'fire');e.nb=0;e.bt=0}return fin(e)}
 if(e.st==='fire'){faceT(e,dt,2.4);flyY(e,dt);e.bt-=dt;if(e.bt<=0&&e.nb<6){e.bt=.25;e.nb++;const a=aimAt(e,.12)+(Math.random()-.5)*.06;eShot(e,a,{sp:20,dmg:e.dmg,col:0xffb347,shape:'bolt',size:1.15,oy:.35});try{sfx(240,.12,'square',.05,-120);if(e.rig.body)e.rig.body.position.z=-.15}catch(x){}}
  if(e.nb>=6&&e.bt<=-.3){st4(e,'idle');e.cd=2.6+Math.random()}return fin(e)}
 if(pair&&e.dirS===undefined)e.dirS=(ENEM.indexOf(e)<ENEM.indexOf(pair))?1:-1;
 kite(e,dt,dp,{lo:11,hi:19});if(e.aggro&&e.cd<=0&&dp<24){st4(e,'aim');e.tele=lineTele(Math.min(26,dp+6),.5)}fin(e)};
/* FLEETING · blinks to your flank or back, strikes twice, is gone; punishes standing still */
AIX.b4fleet=(e,dt,dxp,dzp,dp,D)=>{const still=Math.hypot(P.vx||0,P.vz||0)<.5;e.stillT=still?(e.stillT||0)+dt:0;
 if(e.st==='gone'){vis(e,false);e.faded=1;if(e.t>(e.stillT>1.2?.35:.8)){const n=ENEM.filter(o=>o.kind==='fleeting'&&!o.dead).indexOf(e);const side=[0,1,-1][Math.max(0,n)%3];const[x,z]=inArena4(...flankPt(2.2,side));e.x=x;e.z=z;e.y=gY(x,z);vis(e,true);e.faded=0;faceT(e,1,99);st4(e,'claw');e.h2=0;try{sparks.emit(x,e.y+1.2,z,0xd8c8ff,16,5,.25,.4,-2);sfx(1500,.12,'sine',.04,-900)}catch(q){}}return fin(e)}
 if(e.st==='claw'){faceT(e,dt,8);arms(e,-2.2*Math.min(1,e.t/.28));if(e.t>.3&&e.h2===0){e.h2=1;meleeHit(e,1.3,e.dmg,4,1.3);slash4(e,0xd8c8ff)}if(e.t>.5&&e.h2===1){e.h2=2;meleeHit(e,1.3,e.dmg,6,1.3);slash4(e,0xd8c8ff);arms(e,.6)}if(e.t>.75){st4(e,'gone');e.cd=1.5;try{sparks.emit(e.x,e.y+1.2,e.z,0xd8c8ff,14,4,.25,.4,-2)}catch(q){}}return fin(e)}
 vis(e,true);e.faded=0;faceT(e,dt,8);moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd);if(e.aggro&&e.cd<=0&&dp<14){st4(e,'gone')}fin(e)};
/* GEARLING · attacks the side you are not facing; retreats when hit so another can dart in; overclocks when the pack is nearly gone */
AIX.b4gear=(e,dt,dxp,dzp,dp,D)=>{const pack=ENEM.filter(o=>o.kind==='gearling'&&!o.dead).length;
 if(e.oc){e.oc-=dt;if(e.oc<=0){boomAt(e.x,e.z,2.2,e.dmg*2,0xffb347);e.hp=0;killEnemy(e);return}}
 else if(pack<=2&&e.aggro&&!e.ocd){e.ocd=1;e.oc=3;e.spd=e.spd0*2;try{dmgNum(e.x,e.y+1.6,e.z,'OVERCLOCK','crit')}catch(x){}}
 if(e.oc&&e.rig.body)e.rig.body.rotation.y+=dt*30;
 if(e.st==='crouch'){faceT(e,dt,10);if(e.t>.3){st4(e,'air');e.sx=e.x;e.sz=e.z}return fin(e)}
 if(e.st==='air'){const k=Math.min(1,e.t/.42);e.x=e.sx+(e.jx-e.sx)*k;e.z=e.sz+(e.jz-e.sz)*k;e.y=Math.max(gY(e.x,e.z),ground(e.x,e.z,e.y+2));e.hop=Math.sin(k*PI)*1.6;if(k>=1){e.hop=0;meleeHit(e,1,e.dmg,5);st4(e,'flee');e.cd=1.6+Math.random()}return fin(e)}
 if(e.st==='flee'){moveToward(e,TX,TZ,-e.spd,dt);walkAnim(e,dt,e.spd);if(e.t>.7)st4(e,'idle');return fin(e)}
 if(e.st==='fling'){faceT(e,dt,8);if(e.t>.35){eShot(e,aimAt(e,.3),{sp:15,dmg:e.dmg*.8,col:0xff8a3a,shape:'rivet',size:1});st4(e,'idle');e.cd=1.2}return fin(e)}
 if(e.fleeT>TIME){moveToward(e,TX,TZ,-e.spd,dt);walkAnim(e,dt,e.spd);return fin(e)}
 if(e.fs===undefined)e.fs=Math.random()<.5?1:-1;const[fx,fz]=flankPt(2.4,e.fs);moveToward(e,fx,fz,e.spd,dt);walkAnim(e,dt,e.spd);faceT(e,dt,10);
 if(e.aggro&&e.cd<=0){if(dp<4.5){e.jx=TX+(P.vx||0)*.3;e.jz=TZ+(P.vz||0)*.3;st4(e,'crouch')}else if(dp<11&&Math.random()<dt*2){st4(e,'fling')}}fin(e)};
/* CLOUDSTONE CHERUB · shields whoever you are about to finish, then drops like a stone */
AIX.b4cherub=(e,dt,dxp,dzp,dp,D)=>{e.wc=(e.wc===undefined?2:e.wc)-dt;const sq=squad(e,20).filter(o=>!o.boss&&o.kind!=='cherub');
 if(e.st==='dtele'){if(e.t>.75){st4(e,'drop');e.dx=e.tx;e.dz=e.tz}return fin(e)}
 if(e.st==='drop'){const k=Math.min(1,e.t/.3);e.x+=(e.dx-e.x)*k;e.z+=(e.dz-e.z)*k;e.y+=(gY(e.x,e.z)-e.y)*k;if(k>=1){boomAt(e.x,e.z,2.2,e.dmg*1.3,0xfff2c0);st4(e,'rise');e.cd=4}return fin(e)}
 if(e.st==='rise'){e.hover=3.2;flyY(e,dt);if(e.t>1)st4(e,'idle');return fin(e)}
 e.hover=3.2;let tgt=null,best=1e9;for(const o of sq){const d=Math.hypot(o.x-TX,o.z-TZ)+o.hp/o.max*6;if(d<best){best=d;tgt=o}}
 if(tgt){const d2=Math.hypot(tgt.x-e.x,tgt.z-e.z);if(d2>1.5)moveToward(e,tgt.x,tgt.z,e.spd,dt);if(e.wc<=0&&e.aggro){e.wc=5.5;wardE(tgt,4.5,0xfff2c0);try{dmgNum(tgt.x,tgt.y+tgt.h+.4,tgt.z,'WARDED','')}catch(x){}}}else moveToward(e,TX,TZ,e.spd*.6,dt);
 flyY(e,dt);faceT(e,dt,4);if(e.aggro&&e.cd<=0&&dp<10){e.tx=TX;e.tz=TZ;telegraph(e.tx,e.tz,2.2,.75+.3,null,0xfff2c0);st4(e,'dtele')}fin(e)};
/* DECKHAND CORSAIR · cuts twice, hooks you toward the edge, boards by swinging in, retreats when hurt */
AIX.b4corsair=(e,dt,dxp,dzp,dp,D)=>{
 if(e.st==='gtele'){faceT(e,dt,4);lineUpd(e,e.t/.6);if(e.t>.6){cleanTele(e);const a=e.f,dx=TX-e.x,dz=TZ-e.z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
   if(al>0&&al<10&&pe<1.2&&!P.dead&&P.roll<=0){const k=Math.max(4,al-1.5);P.kx=(P.kx||0)-Math.sin(a)*k*2.2;P.kz=(P.kz||0)-Math.cos(a)*k*2.2;hurtPlayer(e.dmg*.6,e.x,e.z,0);try{dmgNum(P.x,P.y+2,P.z,'HOOKED!','crit');sfx(700,.2,'sawtooth',.05,-400)}catch(x){}}
   st4(e,'idle');e.cd=.4;e.gc=5}return fin(e)}
 if(e.st==='flurry'){faceT(e,dt,7);arms(e,-2.4*Math.min(1,e.t/.2));if(e.t>.22&&!e.h1){e.h1=1;meleeHit(e,1.4,e.dmg*.8,3,1.2);slash4(e)}if(e.t>.42&&!e.h2){e.h2=1;meleeHit(e,1.4,e.dmg*.8,6,1.2);slash4(e);arms(e,.6)}if(e.t>.75){st4(e,'idle');e.cd=1.1}return fin(e)}
 if(e.st==='swing'){const k=Math.min(1,e.t/.6);e.x=e.sx+(e.jx-e.sx)*k;e.z=e.sz+(e.jz-e.sz)*k;e.y=Math.max(gY(e.x,e.z),ground(e.x,e.z,e.y+3));e.hop=Math.sin(k*PI)*3;if(k>=1){e.hop=0;meleeHit(e,1.6,e.dmg,8);slash4(e);st4(e,'idle');e.cd=1}return fin(e)}
 e.gc=(e.gc===undefined?2.5:e.gc)-dt;
 if(e.hp<e.max*.35&&!e.fled){e.fleeT=TIME+3;e.fled=1}
 if(e.fleeT>TIME){moveToward(e,TX,TZ,-e.spd,dt);walkAnim(e,dt,e.spd);faceT(e,dt,4);return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){if(dp>5&&dp<10&&e.gc<=0&&TIME>TOK.pull){TOK.pull=TIME+1.2;st4(e,'gtele');e.tele=lineTele(10,1.2);return fin(e)}
  if(dp>6&&dp<13&&Math.random()<.4){e.sx=e.x;e.sz=e.z;e.jx=TX;e.jz=TZ;telegraph(TX,TZ,1.8,.6,null,0xff4fd8);st4(e,'swing');return fin(e)}
  if(dp<2.4){st4(e,'flurry');e.h1=e.h2=0;return fin(e)}}
 if(e.side===undefined)e.side=(Math.random()-.5)*1.2;faceT(e,dt,8);moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd);fin(e)};
/* BOILER BRUTE · whistles and charges, scalds in a cone, slams; turns slowly — hit the boiler on its back */
AIX.b4brute=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(e.st==='tele'){e.f+=angd(e.f,FACE(TX-e.x,TZ-e.z))*Math.min(1,dt*(e.t<.6?1.6:0));e.dir=e.f;lineUpd(e,e.t/1);if(e.t>1){cleanTele(e);st4(e,'charge');e.hitC=0;try{sfx(1200,.5,'sawtooth',.05,-800)}catch(x){}}return fin(e)}
 if(e.st==='charge'){const sx=e.x,sz=e.z;moveActor(e,Math.sin(e.dir)*15*dt,Math.cos(e.dir)*15*dt,dt,false);walkAnim(e,dt,8);try{sparks.emit(e.x,e.y+2.8,e.z,0xdddddd,2,2,.3,.5,2)}catch(x){}
  if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.6&&Math.abs(P.y-e.y)<2.2)e.hitC=hurtPlayer(e.dmg*1.3,e.x,e.z,14)?1:0;const wall=Math.hypot(e.x-sx,e.z-sz)<15*dt*.3;
  if(wall||e.t>1.2){st4(e,'idle');e.cd=2.2;if(wall){e.stun=1.6;try{CY.shake=.6;dmgNum(e.x,e.y+3,e.z,'STUNNED','crit')}catch(x){}}}return fin(e)}
 if(e.st==='steam'){turnSoft(e,dt,1.5);if(e.t>.7&&!e.hs){e.hs=1;const a=e.f;for(let i=1;i<=3;i++){const x=e.x+Math.sin(a)*i*1.6,z=e.z+Math.cos(a)*i*1.6;boomAt(x,z,1.4,e.dmg*.45,0xdddddd);patch(x,z,1.2,2.5,{col:0xdddddd,slow:.55,dmg:e.dmg*.15})}try{sfx(1400,.6,'sawtooth',.03,-1000)}catch(x){}}if(e.t>1.1){st4(e,'idle');e.cd=1.4}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){const sq=squad(e,12).length;if(dp>6&&dp<18&&(sq>=2||Math.random()<.5)){st4(e,'tele');e.tele=lineTele(18,2.6);return fin(e)}
  if(dp<5&&Math.random()<.4){st4(e,'steam');e.hs=0;e.tele=lineTele(5.5,3.2);TM(.72,()=>cleanTele(e));return fin(e)}}
 turnSoft(e,dt,1.8);return aiMelee(e,dt,dxp,dzp,dp,{reach:2,wind:.95,rec:1.4,hit:2.4,kb:12,slam:true})};
/* RIVET SPIDER · mines the route you will take, then fires rivets from cover */
AIX.b4spider=(e,dt,dxp,dzp,dp,D)=>{e.mc=(e.mc===undefined?1.5:e.mc)-dt;
 if(e.st==='burst'){faceT(e,dt,6);e.bt-=dt;if(e.bt<=0&&e.nb<3){e.bt=.16;e.nb++;eShot(e,aimAt(e,.15),{sp:17,dmg:e.dmg*.7,col:0xff8a3a,shape:'rivet',size:.9,oy:.5})}if(e.nb>=3&&e.bt<=-.2){st4(e,'idle');e.cd=1.6}return fin(e)}
 if(e.aggro&&e.mc<=0){e.mc=3.2;const mv=Math.hypot(P.vx||0,P.vz||0)>1;const x=TX+(mv?(P.vx||0)*1.2:rr(-3,3)),z=TZ+(mv?(P.vz||0)*1.2:rr(-3,3));const[mx,mz]=inArena4(x,z);patch(mx,mz,.9,14,{col:0xff8a3a,dmg:e.dmg*1.2,mine:true,arm:.8,mesh:B(Cy(.3,.35,.2,8),new THREE.MeshBasicMaterial({color:0xff8a3a}),0,.1,0)})}
 kite(e,dt,dp,{lo:6,hi:10});if(e.aggro&&e.cd<=0&&dp<14){st4(e,'burst');e.nb=0;e.bt=.2}fin(e)};
/* LEVY DRONE · strips a buff from you and heals itself; hides behind a shield */
AIX.b4levy=(e,dt,dxp,dzp,dp,D)=>{e.hover=2.2;e.cc=(e.cc===undefined?3:e.cc)-dt;
 if(e.st==='levy'){faceT(e,dt,4);lineUpd(e,e.t/.7);flyY(e,dt);if(e.t>.7){cleanTele(e);const a=e.f,dx=TX-e.x,dz=TZ-e.z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
   if(al>0&&al<14&&pe<1){let took='';if(P.hasteT>0){P.hasteT=0;took='HASTE'}else if(P.wardT>0){P.wardT=0;took='WARD'}else if(P.shieldHP>0){P.shieldHP=0;took='SHIELD'}else if(P.mana>10){P.mana=Math.max(0,P.mana-25);took='MANA'}
    hurtPlayer(e.dmg*.5,e.x,e.z,0);e.hp=Math.min(e.max,e.hp+e.max*.25);try{dmgNum(P.x,P.y+2.2,P.z,'LEVIED'+(took?': '+took:''),'crit');sparks.ring(e.x,e.y,e.z,0xff4fd8,16,4,.2,.4)}catch(x){}}
   st4(e,'idle');e.cd=4}return fin(e)}
 /* hide: put an ally between us and the player */
 const sh=squad(e,14).filter(o=>o.kind==='legionary'||o.kind==='echo'||o.kind==='brute')[0];if(sh){const a=Math.atan2(sh.x-TX,sh.z-TZ);const hx=sh.x+Math.sin(a)*2.6,hz=sh.z+Math.cos(a)*2.6;moveToward(e,hx,hz,e.spd,dt);flyY(e,dt);faceT(e,dt,4)}else kite(e,dt,dp,{lo:7,hi:12});
 if(e.aggro&&e.cc<=0){e.cc=5;const n=8,a0=Math.random()*TAU;for(let i=0;i<n;i++)shoot(e.x,e.y+.6,e.z,a0+i*TAU/n,{sp:9,dmg:e.dmg*.6,col:0xffc35a,shape:'coin',life:3})}
 if(e.aggro&&e.cd<=0&&dp<14){st4(e,'levy');e.tele=lineTele(14,.5)}fin(e)};
/* HIGHLAND FALXMAN · hooks your guard aside so your next block fails, then reaps; works in pairs */
AIX.b4falx=(e,dt,dxp,dzp,dp,D)=>{
 if(e.st==='hook'){faceT(e,dt,6);arms(e,-1.8);if(e.t>.4){if(meleeHit(e,1.8,e.dmg*.4,2,1.2)){P.noBlock4=TIME+2.5;P.block=0;try{dmgNum(P.x,P.y+2.2,P.z,'GUARD BROKEN','crit');sfx(420,.2,'square',.05,-200)}catch(x){}}st4(e,'idle');e.cd=.35}return fin(e)}
 if(e.st==='reap'){faceT(e,dt,3);arms(e,-2.8*Math.min(1,e.t/.75));if(e.t>.75&&!e.h1){e.h1=1;meleeHit(e,2.4,e.dmg*1.35,9,1.6);try{sparks.ring(e.x,e.y+1,e.z,0x9dff7a,18,4,.2,.3);sfx(140,.3,'sawtooth',.06,-60)}catch(x){}arms(e,.8)}if(e.t>1.2){st4(e,'idle');e.cd=1.3}return fin(e)}
 const mate=ENEM.find(o=>o!==e&&o.kind==='falxman'&&!o.dead&&Math.hypot(o.x-e.x,o.z-e.z)<16);e.side=mate?(ENEM.indexOf(e)<ENEM.indexOf(mate)?.9:-.9):0;
 if(e.aggro&&e.st==='idle'&&e.cd<=0&&dp<3.2){if(P.block&&!(P.noBlock4>TIME)){st4(e,'hook');return fin(e)}st4(e,'reap');e.h1=0;telegraph(e.x+Math.sin(e.f)*2,e.z+Math.cos(e.f)*2,2.6,.75,null,0x9dff7a);return fin(e)}
 faceT(e,dt,8);if(dp>2.6){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);fin(e)};
/* the guard hook really breaks your block for a moment */
{const _hp=hurtPlayer;hurtPlayer=function(){if(P.noBlock4>TIME&&P.block)P.block=0;return _hp.apply(this,arguments)}}
/* STORM-LANTERN SEER · always behind the warriors: calls the storm onto your way out and wards the line */
AIX.b4seer=(e,dt,dxp,dzp,dp,D)=>{e.sc2=(e.sc2===undefined?2:e.sc2)-dt;e.wc=(e.wc===undefined?4:e.wc)-dt;
 if(e.st==='cast'){faceT(e,dt,4);arms(e,-2.6);if(e.t>.7){if(e.cx2==='ward'){for(const o of squad(e,10))wardE(o,4,0x9ad8ff);try{sparks.ring(e.x,e.y+1,e.z,0x9ad8ff,24,7,.3,.5)}catch(x){}}
   else{for(let i=0;i<3;i++){const a=Math.atan2(P.vx||0,P.vz||0)+(i-1)*.9,mv=Math.hypot(P.vx||0,P.vz||0)>1,d=i===1?(mv?2.5:0):3.4;const[x,z]=inArena4(TX+Math.sin(a)*d,TZ+Math.cos(a)*d);strike(x,z,1.9,e.dmg,0x9ad8ff,.9+i*.25);if(i===1)patch(x,z,1.6,4,{col:0x5ab8ff,slow:.6,arm:1.1})}}st4(e,'idle');arms(e,0)}return fin(e)}
 const sq=squad(e,14).filter(o=>o.kind!=='seer');if(sq.length){let cx=0,cz=0;for(const o of sq){cx+=o.x;cz+=o.z}cx/=sq.length;cz/=sq.length;const a=Math.atan2(cx-TX,cz-TZ);moveToward(e,cx+Math.sin(a)*5,cz+Math.cos(a)*5,e.spd,dt);walkAnim(e,dt,e.spd*.6);faceT(e,dt,4)}else kite(e,dt,dp,{lo:9,hi:14});
 if(e.aggro&&e.wc<=0&&sq.length){e.wc=8;st4(e,'cast');e.cx2='ward';return fin(e)}if(e.aggro&&e.sc2<=0&&dp<22){e.sc2=3.6;st4(e,'cast');e.cx2='storm'}fin(e)};
/* FRIEZE ECHO · locks shields with the echoes beside it; steps back into the frieze to heal */
AIX.b4echo=(e,dt,dxp,dzp,dp,D)=>{const line=squad(e,6).filter(o=>o.kind==='echo');
 if(e.st==='mend'){vis(e,e.t%0.3<.15);moveToward(e,TX,TZ,-e.spd,dt);if(e.t>1.6){e.hp=Math.min(e.max,e.hp+e.max*.3);vis(e,true);st4(e,'idle');e.mended=1;try{dmgNum(e.x,e.y+e.h,e.z,'RESTORED','heal')}catch(x){}}return fin(e)}
 if(e.hp<e.max*.4&&!e.mended&&e.aggro){st4(e,'mend');return fin(e)}
 if(e.st==='thrust'){faceT(e,dt,7);arms(e,-1.6*Math.min(1,e.t/.2),-.3);if(e.t>.24&&!e.h1){e.h1=1;meleeHit(e,1.8,e.dmg,5,.8);slash4(e,0xffe6a0);arms(e,.4,-.3)}if(e.t>.5){st4(e,'idle');e.cd=line.length?1.3:.9}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0&&dp<3){st4(e,'thrust');e.h1=0;return fin(e)}
 faceT(e,dt,8);const sp=line.length?e.spd*.55:e.spd;if(dp>2.4){moveToward(e,TX,TZ,sp,dt);walkAnim(e,dt,sp)}else walkAnim(e,dt,0);fin(e)};
/* the shield line: echoes standing together are much harder to break from the front */
{const _he=hurtEnemy;hurtEnemy=function(e,dmg,dx,dz,kb,crit){try{if(e&&!e.dead){if(e.faded)return;
   if(e.kind==='echo'&&squad(e,4).some(o=>o.kind==='echo')){const l=Math.hypot(dx,dz)||1;if(-(dx*Math.sin(e.f)+dz*Math.cos(e.f))/l>.3)dmg*=.6}
   if(e.kind==='brute'){const l=Math.hypot(dx,dz)||1;if((dx*Math.sin(e.f)+dz*Math.cos(e.f))/l>.4){dmg*=1.6;if(!e._bt||TIME-e._bt>.5){e._bt=TIME;try{dmgNum(e.x,e.y+e.h+.4,e.z,'BOILER!','crit')}catch(x){}}}}
   if(e.kind==='gearling'&&dmg>0)e.fleeT=TIME+.6}}catch(x){}return _he.call(this,e,dmg,dx,dz,kb,crit)}}
/* LAUREL SENTINEL · wide glaive sweeps, blinks to strike your back, wings that beat out of time */
AIX.b4sentinel=(e,dt,dxp,dzp,dp,D)=>{e.bc=(e.bc===undefined?3:e.bc)-dt;e.gc=(e.gc===undefined?5:e.gc)-dt;
 if(e.st==='sweep'){faceT(e,dt,3);arms(e,-2.4*Math.min(1,e.t/.6));if(e.t>.6&&!e.h1){e.h1=1;const dx=TX-e.x,dz=TZ-e.z;if(Math.hypot(dx,dz)<e.r+P.r+3.2&&Math.abs(P.y-e.y)<2)hurtPlayer(e.dmg,e.x,e.z,9);try{sparks.ring(e.x,e.y+1.2,e.z,0xffc35a,30,6,.2,.35);sfx(260,.3,'sawtooth',.05,-120)}catch(x){}arms(e,.6)}if(e.t>1){st4(e,'idle');e.cd=1.2}return fin(e)}
 if(e.st==='bgone'){vis(e,false);if(e.t>.6){const[x,z]=e.bp;e.x=x;e.z=z;e.y=gY(x,z);vis(e,true);faceT(e,1,99);meleeHit(e,1.8,e.dmg*1.2,8);slash4(e,0xffc35a);st4(e,'idle');e.cd=1}return fin(e)}
 if(e.st==='gust'){faceT(e,dt,4);if(e.t>.5&&!e.h1){e.h1=1;const dx=TX-e.x,dz=TZ-e.z,d=Math.hypot(dx,dz)||1;if(d<8&&Math.abs(angd(e.f,FACE(dx,dz)))<.8){P.kx=(P.kx||0)+dx/d*16;P.kz=(P.kz||0)+dz/d*16;hurtPlayer(e.dmg*.4,e.x,e.z,0)}windAdd(e.x+Math.sin(e.f)*4,e.z+Math.cos(e.f)*4,4,8,e.f,10,.6,0xffe6a0)}if(e.t>.9){st4(e,'idle');e.cd=.8}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){if(behindP(e)&&e.bc<=0||e.bc<=-4){e.bc=6;const[x,z]=inArena4(...flankPt(2,0));e.bp=[x,z];telegraph(x,z,1.6,.6,null,0xffc35a);st4(e,'bgone');try{sparks.emit(e.x,e.y+1.2,e.z,0xffc35a,16,5,.25,.4,-2)}catch(q){}return fin(e)}
  if(e.gc<=0&&dp<7){e.gc=6;st4(e,'gust');e.h1=0;return fin(e)}if(dp<4){st4(e,'sweep');e.h1=0;telegraph(e.x,e.z,3.6,.6,null,0xffc35a);return fin(e)}}
 faceT(e,dt,8);if(dp>3){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);fin(e)};
/* breakable walls: no behaviour, they just stand there */
AIX.b4wall=(e,dt)=>{e.kx=e.kz=0;fin(e)};
/* a breakable wall is also a real collider while it stands */
function wallFoe(kind,x,z,a,o){const e=spawnEnemy(kind,x,z,'minion',null,Object.assign({wall:1},o||{}));if(!e)return null;e.f=a||0;e.aggro=false;e.engaged=true;const D=EDEF[kind];
 const c=kind==='b4pillar'?{t:0,x,z,r:1.4,y0:e.y-.3,y1:e.y+7,dyn:1}:{t:1,x,z,hx:1.55,hz:.5,c:Math.cos(a||0),s:Math.sin(a||0),y0:e.y-.3,y1:e.y+4,dyn:1};e.wcol=c;RT.cols.push(c);e.g.rotation.y=a||0;
 DW.push({c,m:null,life:o&&o.life||1e9,t:0,rise:0,h:4,y0:e.y,owner:e});return e}
/* walls and the Recount rings never drop loot or count as kills */
{const _k=killEnemy;killEnemy=function(e){if(e&&e.wall&&!e.dead){e.dead=true;e.deadT=.4;try{cleanTele(e)}catch(x){}const w=DW.find(w=>w.owner===e);if(w)dwRemove(w);try{sparks.emit(e.x,e.y+2,e.z,0xdfe6f0,30,7,.3,.8,-5);CY.shake=Math.max(CY.shake,.4);sfx(90,.4,'sawtooth',.07,-30)}catch(x){}return}
  const r=_k.apply(this,arguments);try{if(e&&e.kind==='skiff'){const x=e.x,z=e.z;TM(.5,()=>{boomAt(x,z,2.4,(e.dmg||14)*1.2,0xff6a2a);patch(x,z,2.4,6,{col:0xff6a2a,dmg:(e.dmg||14)*.3,tick:.5})})}}catch(x){}return r}}

/* ---------- registration ---------- */
for(const[k,n]of Object.entries(NE5)){H.NE[k]={n:n.n,d:n.d,mk:n.mk,D:n.D,boss:false};EDEF[k]=Object.assign({},n.D);H.ENB[k]=M=>n.mk();H.def(k,'Creatures',n.n,n.d,H.ENB[k],{});if(!k.startsWith('b4')&&k!=='censusring'&&!k.startsWith('opt'))H.ENEMY_KINDS.push(k)}
try{if(typeof BIO!=='undefined')for(const w of B4D.ENEMIES)BIO[w.key]={b:w.desc,a:w.abil.map(a=>[a[0],a[1]]).concat(w.tactics.slice(0,1).map(t=>['Tactic',t]))}}catch(e){}
/* summoned help inside Book IV chapters belongs to the open sky */
const B4MIN={ch22:['cogwing','mason'],ch23:['corsair','skiff'],ch24:['rivetspider','legionary'],ch25:['levydrone','legionary'],ch26:['falxman','seer'],ch27:['echo','echo'],ch28:['sentinel','cherub']};
{const _s=spawnEnemy;spawnEnemy=function(kind,x,z,tag,key,opt){try{const m=S&&B4MIN[S.id];if(m&&(tag==='minion'||tag==='summon')&&!(opt&&opt.wall)){if(kind==='mutant'||kind==='razor')kind=m[0];else if(kind==='bulwark'||kind==='stalker')kind=m[1]}}catch(e){}return _s.call(this,kind,x,z,tag,key,opt)}}
const summon4=(e,kinds,n,col,rad)=>{const out=[];for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.4+e.f,x=e.x+Math.sin(a)*(rad||6),z=e.z+Math.cos(a)*(rad||6);const[ax,az]=inArena4(x,z);const h=spawnEnemy(kinds[i%kinds.length],ax,az,'summon',null);if(h){h.aggro=true;out.push(h);try{sparks.ring(ax,h.y+.2,az,col,14,5,.25,.5);sparks.emit(ax,h.y+1,az,col,14,5,.3,.6,-3)}catch(x){}}}return out};
