/* =====================================================================================================
   BOOK IV · CAELIFEX — concept model pack (workshop). Built only from the game's own primitives (NCK), so every piece
   here can move into the game the same way Book III did. Exposes window.B4M:
     B4M.MK[key](opts) → THREE.Group   (characters carry userData.rig + userData.parts for the animation clips)
     B4M.PAL, B4M.diorama(opts)        (the Sky Kingdom set piece)
   ===================================================================================================== */
const B4M=(()=>{
const {PI,prim,charMats,std,emi,bas,phy,humanoid,cmFinish,outlineify,rngS}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,CyP,roughIco,halo}=prim;
const TAU=PI*2;
/* ---------- the palette of the sky kingdom: brass + cloudstone + neon ---------- */
const PAL={brass:0xc8913a,copper:0xb8643a,cloud:0xeef2f6,cloud2:0xc9d3e0,sky:0x5ad8ff,neon:0xff4fd8,aether:0x8a6bff,navy:0x1c2440,laurel:0x9dff7a,gold:0xffc35a,purple:0x6a2a8a,red:0xc23a3a,ivory:0xf2ead8};
const P_AERIN={armor:0xdbe5f2,trim:PAL.brass,cloth:0x2fb8e0,glow:PAL.sky,hair:0xf4d27a,skin:0xf1c6a0};
const P_ODA={armor:0x6a3a2a,trim:PAL.brass,cloth:0x8a1f3a,glow:0xffb347,hair:0x2a1a14,skin:0xc98e6a};
const P_TAVI={armor:0x4a5a3a,trim:PAL.copper,cloth:0x7a5a3a,glow:PAL.laurel,hair:0x3a2414,skin:0xb07a52};
const P_VEL={armor:0x2a2f5a,trim:PAL.gold,cloth:0xefe6cf,glow:0xffe6a0,hair:0xd8d8e0,skin:0xe8c4a8};
const P_LEG={armor:0xdfe6f0,trim:PAL.brass,cloth:PAL.red,glow:PAL.sky,hair:0x222222,skin:0x2a3040};
const P_OPT={armor:PAL.ivory,trim:PAL.gold,cloth:PAL.purple,glow:PAL.sky,hair:0xe8e0d0,skin:0xe6c2a0};
const P_DEC={armor:0x5a4030,trim:PAL.copper,cloth:0x3a3a4a,glow:0x7ab8ff,hair:0x1a1410,skin:0xa87048};
const P_LGT={armor:0xe8d48a,trim:0xfff0c0,cloth:PAL.red,glow:0xffe6a0,hair:0xffffff,skin:0xf0e0b0};
const P_APO={armor:0x8a5a2a,trim:PAL.brass,cloth:0x2a3a5a,glow:PAL.sky,hair:0x9a9a9a,skin:0xd0a080};
/* ---------- helpers ---------- */
const fin=(g,anim)=>{if(anim)g.userData.anim=anim;return g};
function tri(pts,m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();const mm=m.clone();mm.side=THREE.DoubleSide;const o=new THREE.Mesh(g,mm);o.castShadow=true;return o}
const rod=(a,b,r,m)=>{const d=new THREE.Vector3().subVectors(b,a),L=d.length(),o=B(Cy(r,r,L,6),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function propeller(m,mg,r){const g=new THREE.Group();g.add(B(Cy(r*.16,r*.16,r*.25,8),m,0,0,0,PI/2));for(let i=0;i<3;i++){const bl=B(Bx(r,.04,r*.22),m,0,0,0);bl.position.set(Math.cos(i*TAU/3)*r*.5,Math.sin(i*TAU/3)*r*.5,0);bl.rotation.z=i*TAU/3;bl.rotation.x=.35;g.add(bl)}g.add(B(Tr(r,.025,4,24),mg));g.userData.spin=1;return g}
function gear(r,t,teeth,m){const g=new THREE.Group();g.add(B(Tr(r,t,5,Math.max(12,teeth*2)),m));for(let i=0;i<teeth;i++){const a=i/teeth*TAU;g.add(B(Bx(t*2.2,t*2.4,t*1.6),m,Math.cos(a)*(r+t*1.4),Math.sin(a)*(r+t*1.4),0,0,0,a))}for(let i=0;i<4;i++)g.add(B(Bx(r*2,t*.9,t*.9),m,0,0,0,0,0,i*PI/4));return g}
/* a clockwork glider wing: brass ribs and coloured panels; userData.spread(k) folds it */
function gliderWing(M,side,s){const w=new THREE.Group(),arm=new THREE.Group();w.add(arm);const tips=[];const A=[.62,.25,-.12,-.48],L=[1.55,1.7,1.45,1.1];
 arm.add(B(Cy(.08,.08,.1,10),M.trim,0,0,0,0,0,PI/2));
 for(let i=0;i<4;i++){const t=V(side*Math.cos(A[i])*L[i],Math.sin(A[i])*L[i],0);tips.push(t);arm.add(rod(V(0,0,0),t,.028,M.trim));arm.add(B(Sp(.045,6),M.glow,t.x,t.y,t.z))}
 for(let i=0;i<3;i++){const a=tips[i],b=tips[i+1];arm.add(tri([0,0,-.01,a.x,a.y,-.01,b.x,b.y,-.01],M.cloth))}
 arm.add(rod(V(0,0,0),V(side*.5,-.65,0),.024,M.trim));arm.add(tri([0,0,-.01,tips[3].x,tips[3].y,-.01,side*.5,-.65,-.01],M.cloth));
 w.scale.setScalar(s||1);w.userData.spread=k=>{arm.rotation.z=side*(1-k)*-1.15;arm.scale.set(.35+.65*k,1,1)};w.userData.spread(1);return w}
function cape(M,w,h,y,z){const c=new THREE.Group();c.position.set(0,y,z);c.add(B(Bx(w,h,.04),M.cloth,0,-h/2,0));c.add(B(Bx(w*1.02,.06,.06),M.trim,0,0,0));c.userData.isCape=1;return c}
function laurel(r,m,mg){const g=new THREE.Group();for(const sd of[-1,1])for(let i=0;i<7;i++){const a=PI/2+sd*(.25+i*.33);const l=B(Oc(.075),i%2?mg:m,Math.cos(a)*r,0,Math.sin(a)*r,0,a,sd*.5);l.scale.set(1.4,.4,.8);g.add(l)}return g}
function galea(M,crest,cm){const h=new THREE.Group();h.add(B(Sp(.235,10),M.armor,0,.22,0),B(Bx(.5,.06,.46),M.trim,0,.1,0),B(Bx(.07,.2,.28),M.armor,.22,.08,.03),B(Bx(.07,.2,.28),M.armor,-.22,.08,.03));
 if(crest==='side')h.add(B(Bx(.62,.12,.1),cm||M.cloth,0,.46,0));else if(crest)h.add(B(Bx(.1,.14,.5),cm||M.cloth,0,.46,-.02));h.add(B(Bx(.3,.045,.04),M.glow,0,.2,.22));return h}
const mk=(pal)=>charMats(pal);
const parts=(G,o)=>{G.userData.parts=Object.assign(G.userData.parts||{},o);return G};

/* =====================================================================  CHAMPIONS  ===================================================================== */
const MK={};
MK.aerin=()=>{const M=mk(P_AERIN),G=new THREE.Group(),R=humanoid(M,{tw:.5,hs:.34});
 const hm=galea(M,'side',M.glow);R.head.add(hm);hm.add(B(Co(.06,.32,4),M.trim,0,.58,-.18,-.6));
 R.chest.add(B(Bx(.56,.2,.44),M.trim,0,.36,0),B(Oc(.09),M.glow,0,.28,.22));
 const back=new THREE.Group();back.position.set(0,.36,-.24);R.chest.add(back);back.add(B(Cy(.13,.13,.34,10),M.trim,0,0,0),gear(.12,.025,8,M.trim));
 const wl=gliderWing(M,1,.95),wr=gliderWing(M,-1,.95);wl.position.set(.12,.05,-.05);wr.position.set(-.12,.05,-.05);back.add(wl,wr);
 const lance=new THREE.Group();R.handR.add(lance);lance.add(B(Cy(.035,.035,2.4,6),M.trim,0,0,.35,PI/2),B(Co(.08,.5,4),M.glow,0,0,1.7,PI/2),B(Tr(.1,.025,4,12),M.trim,0,0,1.38,0),B(Co(.11,.2,6),M.armor,0,0,-.9,-PI/2));
 lance.add(halo(PAL.sky,.7,0,0,1.75,.8));
 R.handL.add(B(Bx(.05,.4,.3),M.trim,-.08,-.05,0));
 return parts(cmFinish(R,M,G),{wings:[wl,wr],weapon:lance,kind:'lance'})};
MK.odalys=()=>{const M=mk(P_ODA),G=new THREE.Group(),R=humanoid(M,{tw:.5,hs:.34,sw:.32});
 const cap=new THREE.Group();R.head.add(cap);cap.add(B(Cy(.25,.27,.14,10),M.cloth,0,.42,0),B(Cy(.36,.36,.03,14),M.cloth,0,.36,0),B(Bx(.42,.05,.05),M.trim,0,.36,.18));
 for(const x of[-.09,.09]){cap.add(B(Cy(.07,.07,.05,10),M.trim,x,.3,.17,PI/2),B(Cy(.05,.05,.06,10),M.glow,x,.3,.19,PI/2))}
 R.chest.add(B(Bx(.58,.12,.44),M.trim,0,.1,0),B(Bx(.08,.5,.06),M.trim,.16,.26,.21,0,0,.5));
 const coat=new THREE.Group();R.body.add(coat);for(const sx of[-1,1])coat.add(B(Bx(.26,.62,.05),M.cloth,sx*.14,-.32,-.2,.12));coat.add(B(Bx(.52,.62,.05),M.cloth,0,-.32,-.22,.15));
 const gun=new THREE.Group();R.handR.add(gun);gun.position.set(0,-.08,.1);gun.add(B(Cy(.12,.12,.36,10),M.trim,0,0,.1,PI/2));const bar=new THREE.Group();bar.position.z=.4;gun.add(bar);
 for(let i=0;i<6;i++){const a=i/6*TAU;bar.add(B(Cy(.035,.035,.55,6),M.dark,Math.cos(a)*.07,Math.sin(a)*.07,0,PI/2))}bar.add(B(Tr(.1,.02,4,12),M.trim,0,0,.22));bar.add(halo(0xffb347,.4,0,0,.32,.0));
 const drone=new THREE.Group();G.add(drone);drone.position.set(.9,2.1,-.3);const env=B(Sp(.22,10),M.cloth,0,0,0);env.scale.set(1.7,.9,.9);drone.add(env,B(Bx(.16,.08,.12),M.trim,0,-.22,0),propeller(M.trim,M.glow,.1));drone.children[2].position.set(-.42,0,0);drone.children[2].rotation.y=PI/2;
 return parts(cmFinish(R,M,G),{weapon:gun,barrel:bar,drone,coat,kind:'gun'})};
MK.tavi=()=>{const M=mk(P_TAVI),G=new THREE.Group(),R=humanoid(M,{tw:.48,hs:.34,sw:.31});
 const hood=new THREE.Group();R.head.add(hood);hood.add(B(Co(.3,.5,8),M.cloth,0,.44,-.04),B(Bx(.42,.2,.12),M.cloth,0,.25,-.18));
 R.head.add(B(Bx(.26,.03,.02),M.glow,0,.25,.17));
 const pelt=B(roughIco(.24,7,1),new THREE.MeshStandardMaterial({color:0x8a7a6a,roughness:1,flatShading:true}),.26,.48,-.02);pelt.scale.set(1,.6,1);R.chest.add(pelt);
 for(const y of[.1,.22])R.shL.add(B(Bx(.18,.02,.18),M.glow,0,-y,0));
 const falx=new THREE.Group();R.handR.add(falx);falx.add(B(Cy(.03,.03,.5,6),M.wood,0,-.05,0));for(let i=0;i<5;i++){const a=i*.28;falx.add(B(Bx(.07,.22,.03),M.steel,0,-.3-Math.sin(a)*.25,Math.cos(a)*.15-.15+i*.08,a))}falx.rotation.x=-.4;
 const sling=new THREE.Group();R.handL.add(sling);sling.add(B(Cy(.01,.01,.4,4),M.cloth,0,-.2,0),B(Sp(.06,6),M.glow,0,-.42,0));
 return parts(cmFinish(R,M,G),{weapon:falx,sling,kind:'falx'})};
MK.vellum=()=>{const M=mk(P_VEL),G=new THREE.Group(),R=humanoid(M,{tw:.5,hs:.34});
 R.head.add(B(Bx(.38,.12,.36),M.hair,0,.47,-.02),B(Bx(.16,.22,.06),M.hair,0,.12,.18));
 const robe=B(Co(.52,1.15,10),M.cloth,0,-.28,0);robe.rotation.x=PI;R.body.add(robe);R.legR.visible=R.legL.visible=false;
 R.chest.add(B(Bx(.6,.12,.46),M.trim,0,.44,0),B(Bx(.12,.55,.05),M.trim,0,.25,.21));
 const helix=new THREE.Group();G.add(helix);helix.position.y=1.15;for(let i=0;i<26;i++){const a=i*.62,y=-.7+i*.07;const tl=B(Bx(.16,.11,.02),i%3?M.cloth:M.glow,Math.cos(a)*.78,y,Math.sin(a)*.78,0,-a+PI/2,0);helix.add(tl)}
 const book=new THREE.Group();R.handL.add(book);book.position.set(0,-.12,.1);book.add(B(Bx(.32,.05,.24),M.armor),B(Bx(.3,.03,.22),M.cloth,0,.04,0));
 const sty=B(Cy(.015,.015,.45,5),M.trim,0,-.12,.15,PI/2.4);R.handR.add(sty);R.handR.add(halo(0xffe6a0,.35,0,-.12,.38,.7));
 return parts(cmFinish(R,M,G),{helix,book,weapon:sty,kind:'cast'})};

/* =====================================================================  ENEMIES  ===================================================================== */
MK.cogwing=()=>{const m=charMats({armor:PAL.brass,trim:PAL.copper,cloth:PAL.navy,glow:PAL.sky,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=1.4;
 b.add(B(Sp(.34,10),m.armor),B(Tr(.42,.04,5,20),m.trim,0,0,0,PI/2),B(Cy(.15,.15,.1,10),m.dark,0,0,.3,PI/2),B(Sp(.1,8),m.glow,0,0,.36));
 const pL=propeller(m.trim,m.glow,.34),pR=propeller(m.trim,m.glow,.34);pL.position.set(.36,.36,0);pR.position.set(-.36,.36,0);pL.rotation.x=pR.rotation.x=PI/2;b.add(pL,pR);
 for(const sx of[-1,1]){b.add(B(Bx(.04,.3,.04),m.dark,sx*.14,-.42,.06,.3),B(Co(.04,.12,4),m.trim,sx*.14,-.6,.14,PI))}b.add(halo(PAL.sky,.6,0,0,.4,.7));
 outlineify(G);return parts(G,{body:b,props:[pL,pR],flyer:1})};
MK.legionary=()=>{const M=mk(P_LEG),G=new THREE.Group(),R=humanoid(M,{tw:.56,hs:.34,sw:.34});R.head.add(galea(M,true));
 R.chest.add(B(Bx(.6,.1,.46),M.trim,0,.15,0),B(Bx(.6,.1,.46),M.trim,0,.3,0));
 const jet=new THREE.Group();jet.position.set(0,.3,-.28);R.chest.add(jet);for(const sx of[-1,1]){jet.add(B(Cy(.08,.1,.42,8),M.trim,sx*.12,0,0),B(Co(.07,.18,8),M.glow,sx*.12,-.3,0,PI))}jet.add(halo(PAL.sky,.6,0,-.4,0,.0));
 const sh=new THREE.Group();R.handL.add(sh);sh.position.set(-.06,-.05,.12);sh.add(B(CyP(.55,.55,1.1,12,-.6,1.2,true),M.cloth,0,0,-.5),B(Oc(.1),M.trim,0,0,.06));
 const rim=B(Tr(.62,.022,4,20),M.glow,0,0,.04);rim.scale.set(.55,1,1);sh.add(rim);
 const pil=new THREE.Group();R.handR.add(pil);pil.add(B(Cy(.025,.025,1.6,5),M.wood,0,0,.2,PI/2),B(Co(.05,.35,4),M.steel,0,0,1.1,PI/2),B(Sp(.04,5),M.glow,0,0,1.25));
 return parts(cmFinish(R,M,G),{shield:sh,weapon:pil,jet,kind:'spear'})};
MK.signifer=()=>{const m=charMats({armor:PAL.navy,trim:PAL.gold,cloth:PAL.red,glow:PAL.sky,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=.9;
 const cap=B(Sp(.3,10),m.armor,0,0,0);cap.scale.set(1,1.4,1);b.add(cap,B(Tr(.32,.04,5,18),m.trim,0,0,0,PI/2),B(Sp(.08,6),m.glow,0,.1,.28));
 const pr=propeller(m.trim,m.glow,.36);pr.position.y=-.5;pr.rotation.x=PI/2;b.add(pr);
 b.add(B(Cy(.035,.035,1.8,6),m.trim,0,1.1,0));const eagle=new THREE.Group();eagle.position.y=2.05;b.add(eagle);
 eagle.add(B(Sp(.14,8),m.trim,0,0,0),B(Co(.05,.15,4),m.trim,0,.02,.16,PI/2),B(Bx(.2,.06,.08),m.trim,0,-.15,0));
 for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*.1,.05,0);eagle.add(w);for(let i=0;i<4;i++)w.add(B(Bx(.32-i*.04,.04,.1),i===0?m.glow:m.trim,sd*(.16+i*.02),.18-i*.1+.12*i*.3,0,0,0,sd*(.5-i*.28)))}
 eagle.add(halo(PAL.gold,1.1,0,0,0,.55));
 const ban=new THREE.Group();ban.position.set(0,1.75,0);b.add(ban);ban.add(B(Bx(.62,.04,.04),m.trim),B(Bx(.56,.62,.03),m.cloth,0,-.34,0),B(Bx(.18,.18,.035),m.glow,0,-.32,.01,0,0,PI/4));
 outlineify(G);return parts(G,{body:b,props:[pr],eagle,banner:ban,flyer:1})};
MK.mason=()=>{const cm=new THREE.MeshStandardMaterial({color:PAL.cloud2,roughness:.9,flatShading:true}),m=charMats({armor:PAL.cloud,trim:PAL.brass,cloth:PAL.navy,glow:PAL.sky,hair:0,skin:0}),G=new THREE.Group(),R=humanoid(Object.assign({},m,{armor:cm}),{tw:.9,th:.8,hs:.4,sw:.56,hw:.32,ul:.48,fl:.46,by0:.82});   /* legs reach the ground (was .16 m short) */
 R.chest.add(B(roughIco(.5,3,1),cm,0,.45,-.08),B(Tr(.5,.05,5,20),m.trim,0,.3,0,PI/2),B(Oc(.16),m.glow,0,.42,.32));R.head.add(B(Bx(.3,.06,.05),m.glow,0,.25,.22));
 for(const s of['R','L'])R['sh'+s].add(B(roughIco(.24,s==='R'?5:9,0),cm,0,.02,0));
 const tr=new THREE.Group();R.handR.add(tr);tr.add(B(Bx(.08,.08,.3),m.trim,0,-.05,.1),B(Bx(.42,.03,.32),m.steel,0,-.08,.36));
 const hm=new THREE.Group();R.handL.add(hm);hm.add(B(Cy(.035,.035,.6,5),m.wood,0,-.25,0),B(Bx(.32,.2,.2),m.trim,0,-.55,0));
 return parts(cmFinish(R,m,G),{weapon:tr,hammer:hm,kind:'slam'})};
MK.skiff=()=>{const m=charMats({armor:0x5a3a22,trim:PAL.brass,cloth:0xd8cfb8,glow:0xffb347,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=1.6;
 const env=B(Sp(.7,12),m.cloth,0,1.05,0);env.scale.set(1.9,.85,.85);b.add(env);for(const x of[-.6,0,.6])b.add(B(Tr(.62,.02,4,18),m.trim,x,1.05,0,0,PI/2));
 for(const sx of[-1,1])for(const sz of[-1,1])b.add(B(Cy(.012,.012,.62,4),m.dark,sx*.6,.55,sz*.2));
 const hull=B(Bx(1.5,.32,.6),m.armor,0,0,0);b.add(hull,B(Bx(1.6,.06,.66),m.trim,0,.17,0),B(Co(.3,.4,4),m.armor,.92,0,0,0,0,-PI/2));
 const bal=new THREE.Group();bal.position.set(.2,.3,0);b.add(bal);bal.add(B(Bx(.5,.08,.08),m.wood,0,0,0),B(Bx(.06,.04,.7),m.trim,-.05,.02,0),B(Cy(.02,.02,.55,4),m.steel,.15,.06,0,0,0,PI/2),B(Co(.04,.12,4),m.glow,.45,.06,0,0,0,-PI/2));
 const pr=propeller(m.trim,m.glow,.3);pr.position.set(-1.0,.0,0);pr.rotation.y=PI/2;b.add(pr);b.add(B(Bx(.05,.4,.4),m.trim,-1.25,.1,0));
 outlineify(G);return parts(G,{body:b,props:[pr],ballista:bal,flyer:1})};
MK.fleeting=()=>{const wm=new THREE.MeshStandardMaterial({color:0xeef6ff,emissive:0x8fb8ff,emissiveIntensity:.35,transparent:true,opacity:.72,roughness:.5,flatShading:true}),m=charMats({armor:0xeef6ff,trim:PAL.aether,cloth:0xdde8ff,glow:PAL.aether,hair:0,skin:0}),G=new THREE.Group();
 const R=humanoid(Object.assign({},m,{armor:wm,dark:wm,skin:wm}),{tw:.44,hs:.32,noFace:true});R.legR.visible=R.legL.visible=false;
 const tail=B(Co(.34,1.1,8),wm,0,-.5,0);tail.rotation.x=PI;R.body.add(tail);
 R.head.add(B(Bx(.3,.36,.06),m.trim,0,.2,.16),B(Bx(.07,.03,.02),m.glow,-.07,.24,.2),B(Bx(.07,.03,.02),m.glow,.07,.24,.2));
 for(let i=0;i<4;i++)R.body.add(B(Sp(.12+i*.03,6),wm,Math.sin(i)*.2,-.8-i*.22,-.1));
 R.handR.add(B(Co(.05,.5,4),m.glow,0,-.3,0,PI));R.handL.add(B(Co(.05,.5,4),m.glow,0,-.3,0,PI));
 const G2=cmFinish(R,m,G);G2.userData.wisp=wm;return parts(G2,{wisp:wm,kind:'claw',hover:1})};

/* =====================================================================  BOSSES  ===================================================================== */
MK.columnar=()=>{const stone=new THREE.MeshStandardMaterial({color:PAL.cloud,roughness:.75,flatShading:true}),m=charMats({armor:PAL.cloud,trim:PAL.brass,cloth:PAL.navy,glow:PAL.sky,hair:0,skin:0}),G=new THREE.Group();
 G.add(B(Bx(2.4,.5,2.4),stone,0,.25,0),B(Bx(2.1,.3,2.1),m.trim,0,.6,0));const shaft=new THREE.Group();shaft.position.y=.75;G.add(shaft);
 shaft.add(B(Cy(.7,.78,5.6,16),stone,0,2.8,0));const bands=[];
 for(let k=0;k<4;k++){const band=new THREE.Group();band.position.y=.8+k*1.3;shaft.add(band);bands.push(band);for(let i=0;i<10;i++){const a=i/10*TAU;const f=new THREE.Group();f.position.set(Math.cos(a)*.8,0,Math.sin(a)*.8);f.rotation.y=-a+PI/2;band.add(f);
   f.add(B(Bx(.14,.34,.1),stone,0,.05,0),B(Sp(.07,6),stone,0,.29,0),B(Bx(.18,.24,.04),i%2?m.trim:stone,.12,.06,.04));f.add(B(Bx(.04,.04,.02),m.glow,0,.3,.06))}
  band.add(B(Tr(.8,.035,4,28),k%2?m.glow:m.trim,0,-.25,0,PI/2))}
 const cap=new THREE.Group();cap.position.y=6.4;G.add(cap);cap.add(B(Bx(1.9,.35,1.9),m.trim,0,0,0),B(Cy(.95,.7,.4,16),stone,0,-.3,0));
 const mask=B(Bx(.9,1.1,.2),m.trim,0,.9,.25);cap.add(mask,B(Bx(.6,.08,.05),m.glow,0,1.05,.36),B(Bx(.08,.4,.05),m.glow,0,.8,.36));
 const eg=new THREE.Group();eg.position.y=1.8;cap.add(eg);eg.add(B(Sp(.25,8),m.trim));for(const sd of[-1,1])for(let i=0;i<4;i++)eg.add(B(Bx(.55-i*.08,.06,.16),i?m.trim:m.glow,sd*(.4+i*.06),.25-i*.12,0,0,0,sd*(.6-i*.3)));
 cap.add(halo(PAL.sky,3,0,1,0,.45));
 outlineify(G);return parts(G,{bands,cap,eagle:eg,boss:1})};
MK.aquilon=()=>{const m=charMats({armor:0x3a4258,trim:PAL.brass,cloth:0x6a2a2a,glow:PAL.neon,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=3;
 const hull=B(Sp(1.1,14),m.armor,0,0,0);hull.scale.set(1,.8,2.4);b.add(hull);for(const z of[-1.6,-.5,.6,1.6])b.add(B(Tr(.95,.06,5,24),m.trim,0,0,z));
 const head=new THREE.Group();head.position.z=2.6;b.add(head);head.add(B(Sp(.7,12),m.armor),B(Co(.32,.9,6),m.trim,0,-.15,.75,PI/2.3),B(Bx(.8,.1,.1),m.glow,0,.18,.55));head.add(halo(PAL.neon,1.4,0,.2,.7,.8));
 const wings=[];for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*.9,.3,.2);b.add(w);wings.push(w);
  for(let i=0;i<5;i++){const p=B(Bx(1.3,.12,.9-i*.08),i%2?m.trim:m.armor,sd*(.7+i*1.05),i*.05,-i*.25);w.add(p);w.add(B(Bx(1,.03,.04),m.glow,sd*(.7+i*1.05),.08,-i*.25+.42))}
  for(let i=0;i<3;i++){const pr=propeller(m.trim,m.glow,.42);pr.position.set(sd*(1.4+i*1.5),-.25,.35-i*.3);w.add(pr);(G.userData.props=G.userData.props||[]).push(pr)}
  w.add(B(Cy(.12,.12,1.4,8),m.dark,sd*2.4,-.25,.2,PI/2))}
 const tail=new THREE.Group();tail.position.z=-2.6;b.add(tail);for(let i=-2;i<=2;i++)tail.add(B(Bx(.35,.08,1.3),i%2?m.trim:m.armor,i*.32,0,-.5,0,i*.25,0));
 for(const sd of[-1,1])for(let i=0;i<4;i++)b.add(B(Cy(.09,.09,.5,8),m.dark,sd*.98,-.25,-1.2+i*.8,0,0,sd*PI/2));
 const keel=B(Bx(.3,.7,3.4),m.armor,0,-.85,0);b.add(keel,B(Cy(.25,.35,.5,8),m.trim,0,-1.25,0.4));
 outlineify(G);return parts(G,{body:b,wings,props:G.userData.props,head,flyer:1,boss:1})};
MK.apollyx=()=>{const M=mk(P_APO),G=new THREE.Group(),R=humanoid(M,{tw:.56,hs:.36});R.legR.visible=R.legL.visible=false;R.o.by0=1.9;R.body.position.y=1.9;
 R.head.add(B(Bx(.44,.06,.42),M.trim,0,.45,0),B(Cy(.2,.2,.16,10),M.trim,0,.55,0),B(Cy(.07,.07,.05,8),M.glow,.1,.24,.18,PI/2));
 const car=new THREE.Group();car.position.y=1.5;G.add(car);car.add(B(Cy(.6,.7,.5,12),M.trim),B(Tr(.65,.05,4,20),M.glow,0,.1,0,PI/2),gear(.4,.04,10,M.trim));car.children[2].rotation.x=PI/2;car.children[2].position.y=-.28;
 const legs=[];for(let i=0;i<6;i++){const a=i/6*TAU+PI/6,L=new THREE.Group();L.position.set(Math.cos(a)*.55,0,Math.sin(a)*.55);L.rotation.y=-a;car.add(L);legs.push(L);
  const up=new THREE.Group();L.add(up);up.rotation.z=.7;up.add(B(Bx(1.1,.1,.1),M.armor,.55,0,0));const lo=new THREE.Group();lo.position.x=1.1;up.add(lo);lo.rotation.z=-2;lo.add(B(Bx(2.18,.09,.09),M.trim,1.09,0,0),B(Bx(.16,.16,.16),M.armor,1.2,0,0),B(Co(.06,.2,4),M.glow,2.2,0,0,0,0,-PI/2))}   /* the lower leg reaches the ground: the tip plants at y≈0 under the 1.5 carriage */
 const crane=new THREE.Group();crane.position.set(0,.6,-.25);R.chest.add(crane);crane.add(B(Bx(.1,1.6,.1),M.trim,0,.8,0),B(Bx(1.6,.1,.1),M.trim,.6,1.6,0),B(Cy(.008,.008,.8,3),M.dark,1.3,1.2,0),B(Bx(.18,.14,.18),M.glow,1.3,.8,0));
 const div=new THREE.Group();R.handR.add(div);div.add(B(Cy(.02,.01,.9,4),M.steel,.06,-.45,0,0,0,.15),B(Cy(.02,.01,.9,4),M.steel,-.06,-.45,0,0,0,-.15),B(Sp(.06,6),M.trim));
 R.handL.add(B(Bx(.5,.03,.36),M.cloth,0,-.1,.12));
 return parts(cmFinish(R,M,G),{legs,carriage:car,crane,weapon:div,kind:'cast',boss:1})};
MK.census=()=>{const m=charMats({armor:0x2a2238,trim:PAL.brass,cloth:0xefe6cf,glow:PAL.neon,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=2.6;
 b.add(B(Cy(.9,.9,2.2,14),m.armor),B(Cy(1.05,1.05,.14,14),m.trim,0,1.15,0),B(Cy(1.05,1.05,.14,14),m.trim,0,-1.15,0));
 const eye=new THREE.Group();eye.position.z=.92;b.add(eye);eye.add(B(Cy(.45,.45,.12,16),m.trim,0,0,0,PI/2),B(Sp(.32,12),m.glow,0,0,.05),B(Sp(.12,8),m.dark,0,0,.33));eye.add(halo(PAL.neon,1.6,0,0,.3,.8));
 const rings=[];for(let k=0;k<3;k++){const r=new THREE.Group();r.position.y=-.7+k*.7;b.add(r);rings.push(r);r.add(B(Tr(1.35+k*.1,.03,4,32),m.trim,0,0,0,PI/2));for(let i=0;i<12;i++){const a=i/12*TAU;r.add(B(Sp(.11,6),i%4?m.cloth:m.glow,Math.cos(a)*(1.35+k*.1),0,Math.sin(a)*(1.35+k*.1)))}}
 const tapes=[];for(const sd of[-1,1]){const t=new THREE.Group();t.position.set(sd*.95,.6,0);b.add(t);tapes.push(t);for(let i=0;i<6;i++)t.add(B(Bx(.36,.3,.02),m.cloth,sd*.2,-i*.32,.0,0,0,sd*.1*i));t.add(B(Cy(.08,.08,.5,8),m.trim,0,.1,0,PI/2))}
 b.add(B(Co(.4,.6,10),m.trim,0,1.6,0),B(Sp(.1,6),m.glow,0,1.95,0));
 outlineify(G);return parts(G,{body:b,rings,eye,tapes,flyer:1,boss:1})};
MK.deceval=()=>{const M=mk(P_DEC),G=new THREE.Group(),R=humanoid(M,{tw:.62,hs:.38,sw:.37});
 const cr=new THREE.Group();R.head.add(cr);cr.add(B(Cy(.24,.24,.1,8),M.trim,0,.42,0));for(let i=0;i<8;i++){const a=i/8*TAU;cr.add(B(Co(.04,.18,4),M.trim,Math.cos(a)*.22,.53,Math.sin(a)*.22))}R.head.add(B(Bx(.38,.22,.1),M.hair,0,.04,.17));
 const fur=B(roughIco(.4,11,1),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:1,flatShading:true}),0,.48,-.06);fur.scale.set(1.5,.55,1);R.chest.add(fur);
 const cl=cape(M,.85,1.3,.5,-.24);R.chest.add(cl);
 const falx=new THREE.Group();R.handR.add(falx);falx.add(B(Cy(.04,.04,1.2,6),M.wood,0,-.2,0));for(let i=0;i<8;i++){const a=i*.2;falx.add(B(Bx(.09,.26,.035),M.steel,0,-.85-Math.sin(a)*.42,Math.cos(a)*.28-.28+i*.1,a))}falx.add(B(Bx(.1,.6,.02),M.glow,0,-1.0,.25,.6));falx.rotation.x=-.3;
 const draco=new THREE.Group();draco.position.set(-.5,1.2,-.4);G.add(draco);draco.add(B(Cy(.03,.03,2.6,5),M.wood,0,.6,0));const hd=new THREE.Group();hd.position.y=1.95;draco.add(hd);hd.add(B(Sp(.18,8),M.trim,0,0,0),B(Co(.12,.3,6),M.trim,0,0,.26,PI/2),B(Bx(.05,.04,.03),M.glow,.07,.07,.15),B(Bx(.05,.04,.03),M.glow,-.07,.07,.15));
 const tube=new THREE.Group();hd.add(tube);for(let i=0;i<6;i++){const s=B(Cy(.16-i*.02,.14-i*.02,.32,8),i%2?M.cloth:M.trim,0,0,-.25-i*.3,PI/2);tube.add(s)}
 return parts(cmFinish(R,M,G),{weapon:falx,draco:tube,cape:cl,kind:'heavy',boss:1})};
MK.legate=()=>{const M=mk(P_LGT),G=new THREE.Group(),R=humanoid(M,{tw:.6,hs:.36,sw:.36});
 for(const k of['armor','trim']){M[k].transparent=true;M[k].opacity=.86;M[k].emissiveIntensity=.4}
 R.head.add(galea(M,'side'));R.chest.add(B(Bx(.66,.12,.48),M.trim,0,.4,0),B(Oc(.12),M.glow,0,.3,.24));
 const cl=cape(M,.9,1.4,.48,-.24);R.chest.add(cl);
 const std=new THREE.Group();R.handL.add(std);std.position.set(0,-.05,.05);std.add(B(Cy(.03,.03,3,6),M.trim,0,.9,0));const top=new THREE.Group();top.position.y=2.5;std.add(top);
 top.add(B(Sp(.24,12),new THREE.MeshBasicMaterial({color:0xfff6d0})),B(Tr(.38,.03,4,20),M.trim),B(Tr(.38,.03,4,20),M.trim,0,0,0,PI/2));const lr=laurel(.48,M.trim,M.glow);lr.rotation.x=PI/2;top.add(lr);top.add(halo(0xffe6a0,2.4,0,0,0,.8));
 const gl=new THREE.Group();R.handR.add(gl);gl.add(B(Bx(.08,.08,.18),M.trim,0,-.05,0),B(Bx(.12,.05,.62),M.steel,0,-.05,.42));
 return parts(cmFinish(R,M,G),{standard:top,weapon:gl,cape:cl,kind:'sword',boss:1})};
MK.optimar=()=>{const M=mk(P_OPT),G=new THREE.Group(),R=humanoid(M,{tw:.62,hs:.38,sw:.37});
 const lr=laurel(.25,M.glow,M.trim);lr.position.y=.4;R.head.add(lr);R.head.add(B(Bx(.4,.12,.4),M.hair,0,.36,-.02));
 R.chest.add(B(Bx(.66,.1,.48),M.trim,0,.42,0));for(const y of[.1,.2,.3])R.chest.add(B(Bx(.5,.015,.02),M.glow,0,y,.21));
 const cl=cape(M,.95,1.5,.5,-.25);R.chest.add(cl);
 const ring=new THREE.Group();ring.position.set(0,.5,-.45);R.chest.add(ring);ring.add(gear(.75,.05,16,M.trim));for(let i=0;i<8;i++){const a=i/8*TAU;ring.add(B(Sp(.06,6),M.glow,Math.cos(a)*1.0,Math.sin(a)*1.0,0))}ring.add(halo(PAL.sky,2.6,0,0,-.1,.4));
 const sc=new THREE.Group();R.handR.add(sc);sc.add(B(Cy(.03,.03,1.7,6),M.trim,0,.35,0));const aq=new THREE.Group();aq.position.y=1.25;sc.add(aq);aq.add(B(Sp(.11,8),M.trim),B(Co(.04,.12,4),M.trim,0,0,.12,PI/2));
 for(const sd of[-1,1]){const pr=propeller(M.trim,M.glow,.16);pr.position.set(sd*.24,.05,0);pr.rotation.y=PI/2;aq.add(pr);(G.userData.props=G.userData.props||[]).push(pr)}aq.add(halo(PAL.sky,.8,0,0,0,.8));
 return parts(cmFinish(R,M,G),{halo:ring,weapon:sc,cape:cl,props:G.userData.props,kind:'cast',boss:1})};

/* =====================================================================  THE SKY KIT (props)  ===================================================================== */
const stoneM=()=>new THREE.MeshStandardMaterial({color:PAL.cloud,roughness:.8,flatShading:true});
const brassM=()=>std(PAL.brass,{metalness:.7,roughness:.3});
const cloudM=()=>new THREE.MeshStandardMaterial({color:0xdfe6f2,roughness:1,transparent:true,opacity:.9,flatShading:true});
function cloudPuff(r,seed){seed=+seed||3;const g=new THREE.Group(),rn=rngS(seed),m=cloudM();for(let i=0;i<7;i++){const s=r*(.45+rn()*.5);g.add(B(roughIco(s,seed*7+i,1),m,(rn()-.5)*r*2.2,(rn()-.2)*r*.5,(rn()-.5)*r*1.4))}return g}
MK.skypillar=()=>{const G=new THREE.Group(),s=stoneM(),b=brassM(),g=emi(PAL.sky,1.4);G.add(B(Cy(1.4,1.9,1,10),s,0,.5,0));
 for(let k=0;k<6;k++){G.add(B(Cy(1.15-k*.06,1.2-k*.06,2.4,10),s,0,2.2+k*2.4,0),B(Tr(1.2-k*.06,.08,4,22),b,0,1+k*2.4+2.4,0,PI/2))}
 for(let i=0;i<4;i++){const a=i/4*TAU;G.add(B(Bx(.06,13,.06),g,Math.cos(a)*1.12,8,Math.sin(a)*1.12))}
 G.add(B(Cy(1.7,1.1,.6,10),b,0,16,0),B(Oc(.5),g,0,17,0),halo(PAL.sky,4,0,17,0,.6));const c=cloudPuff(2.2,5);c.position.y=1;G.add(c);outlineify(G);return parts(G,{prop:1})};
MK.zeppelin=()=>{const G=new THREE.Group(),b=brassM(),cm=std(0xd8cfb8,{roughness:.8}),dk=std(0x3a2418),gl=emi(0xffb347,1.4),body=new THREE.Group();G.add(body);body.position.y=5;
 const env=B(Sp(2,16),cm);env.scale.set(3,1,1);body.add(env);for(let i=-2;i<=2;i++)body.add(B(Tr(2*Math.cos(i*.42)*.98,.04,4,24),b,i*1.25,0,0,0,PI/2));
 for(const r of[0,PI/2,PI,PI*1.5]){const f=B(Bx(1.4,.06,1.1),cm,-5.6,0,0,r,0,0);f.position.set(-5.4,Math.sin(r)*.8,Math.cos(r)*.8);f.rotation.x=r;body.add(f)}
 const gd=B(Bx(2.6,.6,.8),dk,0,-2.3,0);body.add(gd,B(Bx(2.7,.05,.85),b,0,-1.98,0));for(let i=0;i<5;i++)body.add(B(Bx(.3,.18,.02),gl,-1+i*.5,-2.25,.41));
 for(const x of[-.9,.9])body.add(B(Cy(.02,.02,.5,4),dk,x,-1.85,0));const pr=propeller(b,gl,.6);pr.position.set(-1.6,-2.3,0);pr.rotation.y=PI/2;body.add(pr);
 const sig=B(Bx(1.4,.6,.02),emi(PAL.neon,1.2),0,.2,1.92);body.add(sig);outlineify(G);return parts(G,{body,props:[pr],prop:1,flyer:1})};
MK.dreadnought=()=>{const G=new THREE.Group(),b=brassM(),ar=std(0x3a4258,{metalness:.5,roughness:.4}),dk=std(0x20263a),gl=emi(PAL.neon,1.4),body=new THREE.Group();G.add(body);body.position.y=6;
 const hull=B(Sp(2,14),ar);hull.scale.set(4,1,1.2);body.add(hull);body.add(B(Bx(12,.3,2.6),dk,0,.9,0),B(Bx(12.2,.08,2.7),b,0,1.08,0));
 for(let i=0;i<3;i++){body.add(B(Bx(2.2-i*.4,1.1,1.8-i*.3),ar,-1.5+i*.4,1.6+i*1.0,0))}body.add(B(Cy(.25,.3,2.4,8),b,-3.2,2.2,0),B(Cy(.25,.3,2.4,8),b,-2.4,2.2,0));
 for(const sd of[-1,1])for(let i=0;i<4;i++){const t=new THREE.Group();t.position.set(-2+i*1.6,1.2,sd*.9);body.add(t);t.add(B(Cy(.3,.35,.3,8),b),B(Cy(.06,.06,1.1,6),dk,0,.1,sd*.5,PI/2))}
 for(let i=0;i<5;i++)body.add(B(Bx(.4,.12,.02),gl,-3+i*1.5,0,1.48));const props=[];
 for(const sd of[-1,1]){const arm=B(Bx(.3,.3,2.6),ar,1.5,0,sd*2);body.add(arm);for(const x of[-1.5,1.5]){const pr=propeller(b,gl,.9);pr.position.set(x,0,sd*3.2);pr.rotation.x=PI/2;body.add(pr);props.push(pr)}}
 const bk=B(Co(1,2,8),ar,8.6,0,0,0,0,-PI/2);body.add(bk);const eye=B(Oc(.4),gl,7.6,.6,0);body.add(eye,halo(PAL.neon,2.5,7.6,.6,0,.6));outlineify(G);return parts(G,{body,props,prop:1,flyer:1})};
MK.island=()=>{const G=new THREE.Group(),rk=std(0x8a7a6a,{roughness:.95}),gr=std(0x6aa84a,{roughness:.9}),s=stoneM(),b=brassM(),g=emi(PAL.sky,1.3),body=new THREE.Group();G.add(body);body.position.y=4;
 const base=B(Co(4,5,9),rk,0,-2.5,0);base.rotation.x=PI;body.add(base);body.add(B(Cy(4.2,4,.5,9),gr,0,.2,0));
 for(let i=0;i<5;i++){const r=B(roughIco(.9,i+2,0),rk,Math.cos(i*1.3)*2.4,-1.5-i*.5,Math.sin(i*1.3)*2.4);body.add(r)}
 body.add(B(Cy(.9,1.1,3,8),s,1.2,1.9,-.6),B(Co(1.2,1.4,8),b,1.2,4.1,-.6),B(Oc(.25),g,1.2,5,-.6));for(const a of[0,2,4]){const t=B(Co(.5,1.4,6),gr,-2+Math.cos(a)*.6,1.1,1.2+Math.sin(a)*.6);body.add(t)}
 const fall=B(Bx(.5,6,.1),new THREE.MeshStandardMaterial({color:0xbfefff,emissive:0x4ab8ff,emissiveIntensity:.5,transparent:true,opacity:.6}),-3,-2.8,1.8);body.add(fall);
 const c=cloudPuff(2.6,9);c.position.y=-5.4;body.add(c);outlineify(G);return parts(G,{body,prop:1,float:1})};
MK.minaret=()=>{const G=new THREE.Group(),s=std(0xe8e2d4,{roughness:.6}),b=brassM(),g=emi(PAL.sky,1.5),n=emi(PAL.neon,1.4);G.add(B(Cy(1.4,1.6,1.2,12),s,0,.6,0));
 let y=1.2;for(let k=0;k<4;k++){const r=1.1-k*.18,h=4-k*.5;G.add(B(Cy(r,r+.05,h,12),s,0,y+h/2,0));y+=h;G.add(B(Cy(r+.45,r+.25,.25,12),b,0,y,0),B(Tr(r+.45,.04,4,24),k%2?n:g,0,y+.15,0,PI/2));
  for(let i=0;i<6;i++){const a=i/6*TAU;G.add(B(Bx(.08,.5,.08),b,Math.cos(a)*(r+.4),y+.4,Math.sin(a)*(r+.4)))}y+=.25}
 G.add(B(Sp(.75,12),b,0,y+.4,0),B(Co(.12,1.8,6),b,0,y+1.9,0),B(Oc(.22),n,0,y+2.9,0),halo(PAL.neon,2.4,0,y+2.9,0,.65));
 for(let i=0;i<8;i++)G.add(B(Bx(.05,y-1.5,.05),g,Math.cos(i/8*TAU)*1.12,y/2+.4,Math.sin(i/8*TAU)*1.12));outlineify(G);return parts(G,{prop:1})};
MK.monolith=()=>{const G=new THREE.Group(),dk=std(0x1c2440,{metalness:.5,roughness:.35}),b=brassM(),gw=emi(PAL.sky,1.3),gn=emi(PAL.neon,1.3),H=22;
 G.add(B(Bx(4,H,4),dk,0,H/2,0));for(let y=2;y<H;y+=1.4)for(const sd of[-1,1]){G.add(B(Bx(3.4,.35,.04),(y|0)%3?gw:gn,0,y,sd*2.02),B(Bx(.04,.35,3.4),(y|0)%2?gw:gn,sd*2.02,y,0))}
 for(const x of[-2.2,2.2])for(const z of[-2.2,2.2])G.add(B(Bx(.5,H+1,.5),b,x,(H+1)/2,z));
 for(const sd of[-1,1]){G.add(B(Bx(.4,8,.4),b,sd*3.2,6,0,0,0,sd*-.35))}G.add(B(Bx(4.6,.5,4.6),b,0,H+.4,0),B(Cy(.08,.08,4,6),b,0,H+2.6,0),B(Oc(.3),gn,0,H+4.8,0),halo(PAL.neon,2.4,0,H+4.8,0,.6));
 outlineify(G);return parts(G,{prop:1})};
MK.skybridge=()=>{const G=new THREE.Group(),s=stoneM(),b=brassM(),g=emi(PAL.sky,1.3),L=24;
 G.add(B(Bx(L,.5,2.6),s,0,6,0));for(let i=0;i<5;i++){const x=-L/2+i*L/4;G.add(B(Bx(1.4,6,1.8),s,x,3,0),B(Bx(1.6,.3,2),b,x,6.3,0));const c=cloudPuff(1.8,11+i);c.position.set(x,.4,0);G.add(c)}
 for(let i=0;i<4;i++){const x=-L/2+L/8+i*L/4;const ar=B(Tr(L/8-.7,.25,5,16,PI),s,x,6,0);ar.rotation.z=PI;G.add(ar)}
 for(const sd of[-1,1]){G.add(B(Bx(L,.08,.08),b,0,7.1,sd*1.25),B(Bx(L,.04,.04),g,0,6.32,sd*1.32));for(let i=0;i<=12;i++)G.add(B(Bx(.08,.8,.08),b,-L/2+i*L/12,6.7,sd*1.25))}
 for(let i=0;i<=6;i++){const x=-L/2+i*L/6;G.add(B(Cy(.06,.06,1.5,5),b,x,7.3,1.25),B(Sp(.14,6),g,x,8.1,1.25),halo(PAL.sky,.8,x,8.1,1.25,.6))}outlineify(G);return parts(G,{prop:1})};

/* =====================================================================  THE SKY KINGDOM (diorama)  ===================================================================== */
function skyDome(top,bot){const g=new THREE.SphereGeometry(400,24,12),m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(bot)}},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec3 vP;void main(){float h=clamp(normalize(vP).y*1.4+.25,0.,1.);gl_FragColor=vec4(mix(b,a,h),1.);}'});const o=new THREE.Mesh(g,m);o.userData.noPick=1;return o}
function diorama(o){o=o||{};const G=new THREE.Group(),rn=rngS(o.seed||42),anims=[];G.add(skyDome(o.top||0x1a2a6a,o.bot||0xffb9a0));
 const sea=new THREE.Group();G.add(sea);for(let i=0;i<46;i++){const c=cloudPuff(3+rn()*4,i+1);c.position.set((rn()-.5)*160,-6+rn()*3,(rn()-.5)*160);sea.add(c)}
 const place=(k,x,y,z,s,r)=>{const m=MK[k]();m.position.set(x,y,z);m.scale.setScalar(s||1);m.rotation.y=r||0;G.add(m);return m};
 const isl=[[0,0,0,2.2],[-28,6,-14,1.3],[26,-2,-20,1.5],[-18,-4,22,1.1],[30,8,16,1.2]].map(a=>place('island',a[0],a[1],a[2],a[3]));
 place('minaret',2,8.8+4,-2,1.4);place('minaret',-6,8.8+4,4,1);place('monolith',8,9+4,4,.8);place('monolith',-29,12+6,-14,.6);place('minaret',27,6.4+5,-21,.9);
 for(const p of[[-12,-6,-30],[14,-6,-34],[-40,-6,6],[40,-6,-2],[0,-6,40]])place('skypillar',p[0],p[1],p[2],1.3);
 const br=place('skybridge',-13,3,-6,.9,.45);place('skybridge',15,3,-8,.85,-.5);
 const z1=place('zeppelin',-10,16,10,.9,.3),z2=place('zeppelin',22,22,-4,.7,-1.2),dn=place('dreadnought',-30,22,-36,1.2,.5);
 const cw=[];for(let i=0;i<8;i++){const c=place('cogwing',0,0,0,.8);cw.push(c)}
 G.userData.anim=(t)=>{z1.position.x=-10+Math.sin(t*.08)*14;z1.position.z=10+Math.cos(t*.08)*8;z1.rotation.y=-t*.08+PI/2;z2.position.x=22+Math.cos(t*.06)*10;z2.position.z=-4+Math.sin(t*.06)*12;z2.rotation.y=t*.06+PI;
  dn.position.x=-30+((t*1.4)%120)-10;for(const k of[z1,z2,dn])for(const p of k.userData.parts.props||[])p.rotation.z+=.3;
  cw.forEach((c,i)=>{const a=t*.5+i*.8;c.position.set(Math.cos(a)*16,18+Math.sin(t+i)*2,Math.sin(a)*16);c.rotation.y=-a;for(const p of c.userData.parts.props)p.rotation.z+=.4});
  isl.forEach((s,i)=>{s.position.y+=Math.sin(t*.5+i)*.004});sea.children.forEach((c,i)=>{c.position.x+=Math.sin(t*.1+i)*.01})};
 return G}
return{PAL,MK,diorama,skyDome,cloudPuff,gliderWing,propeller,gear};
})();
