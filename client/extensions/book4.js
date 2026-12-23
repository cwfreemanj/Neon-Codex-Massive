/* ============ NEON CODEX · BOOK IV — CAELIFEX · THE BUILDERS OF THE OPEN SKY · Chapters XXII–XXVIII ============
   The Book IV workshop package (book4-models*.js, book4-data*.js) runs here on the game's own primitives through the Book III NCK
   shim, so the workshop and the game share one source. This extension adds:
   · Chapters XXII–XXVIII (sky chapters over open air: fall off and you take a quarter of your health; ground chapters under the shade)
   · Caelifex, the kingdom itself, as its own explorable map with walkable islands, bridges and ships and a portal to every chapter
   · 16 new enemies (fast, hard-hitting and cunning) and 7 bosses, larger than any before, each with its own phases
   · Aerin Vale, Odalys Brightwell, Tavi of the Groundborn and Magister Vellum as playable champions (keys 1–4, E, F)
   · Physical walls (abilities and bosses that raise walls block movement and shots)
   · The Emote Wheel (hold G, or 🙂 on phones) for every champion, with earned and shop emotes
   · 28 Book IV lore pages. Needs book3.js (B3G.NCK) and lore.js (NCM_LORE).
   v1.8 · BOOK V · THE AETHER rides the same runtime (book5-models.js, book5-data.js and g11–g15): Chapters XXIX–XXXV, the Flaritivan
   Roost hub, 12 foes, 7 bosses, Kaedrin Vey (two forms), Mirel and Corvane as champions, Book V emotes and 14 lore pages. */
const NCM_B4=(()=>{if(typeof B3G==='undefined'||!B3G||!B3G.NCK){console.warn('[b4] Book III shim missing');return null}
const H=HUB;let _MO=null;
const NCK=Object.assign({},B3G.NCK,{ez:t=>t*t*(3-2*t),charMats:p=>_MO||H.charMats(p)});
/* ---- workshop: book4-models.js ---- */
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

/* ---- workshop: book4-models2.js ---- */
/* =====================================================================================================
   BOOK IV · CAELIFEX — revision pass 2 (loaded after book4-models.js; overrides and adds to B4M.MK).
   · The Corinthian edge: neon edge lines, ember cracks, exposed pipes, smoke and flickering lights. Caelifex is built by
     the fusion of Heaven and Hell, and it shows: gold and white on one side, obsidian and ember on the other, never quite matched.
   · Bosses are rebuilt bigger and more detailed (each carries userData.baseS, its true scale against a champion).
   · Sky Legionary's shield now hangs from the chest, upright and facing forward in every animation.
   · New: the sky galleon (sails + motorised fans, walkable deck), the walkable warship, big islands, connecting bridges,
     and the Kingdom of Caelifex laid out properly: every building stands on an island, every island stands on pillars,
     and every bridge runs from island to island.
   ===================================================================================================== */
(()=>{
const {PI,prim,charMats,std,emi,humanoid,cmFinish,outlineify,rngS,featherWing,batWing}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,roughIco,halo}=prim;const TAU=PI*2,MK=B4M.MK,PAL=B4M.PAL,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const OLD={};for(const k in MK)OLD[k]=MK[k];
/* ---------- grit helpers ---------- */
const lineM=c=>new THREE.LineBasicMaterial({color:c,transparent:true,opacity:.9});
function edge(m,c,ang){const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,ang||30),lineM(c));e.userData.noPick=1;m.add(e);return e}
/* neon-edge the larger hard-surface pieces of a model (skips glow, cloth, skin) */
/* v1.7.5: edge trim is OFF everywhere (neonize.on=false): traced edges read as a wireframe on characters, enemies and props alike.
   When it is switched back on, it only traces large flat-sided structures (ships, decks, towers). Characters (anything with a rig) and rounded or faceted
   parts get none: on those the edge lines read as a wireframe. */
function neonize(G,c,min,max){if(!neonize.on)return;let rig=!!(G.userData&&G.userData.rig);if(!rig)G.traverse(o=>{if(o.userData&&o.userData.rig)rig=true});if(rig)return;
 const L=[];G.traverse(o=>{if(!o.isMesh||o.userData.hull||!o.geometry||o.geometry.type!=='BoxGeometry'||o.material.isMeshBasicMaterial||o.material.side===THREE.DoubleSide)return;o.geometry.computeBoundingBox();const s=o.geometry.boundingBox.getSize(V());const big=Math.max(s.x*o.scale.x,s.y*o.scale.y,s.z*o.scale.z);if(big>=(min||.3))L.push(o)});
 const flick=[];L.slice(0,max||40).forEach((o,i)=>{const e=edge(o,c);if(i%7===3)flick.push(e)});addTick(G,(t)=>{for(const e of flick)e.material.opacity=Math.random()<.04?.1:.9})}
neonize.on=false;
function addTick(G,f){(G.userData.ticks=G.userData.ticks||[]).push(f)}
const ember=()=>new THREE.MeshBasicMaterial({color:0xff6a2a});
/* ember cracks: thin glowing zig-zags laid on a surface */
function cracks(G,n,r,y0,y1,seed,mat){const rn=rngS(seed||5),m=mat||ember();for(let i=0;i<n;i++){let aa=rn()*TAU,yy=y0+rn()*(y1-y0);for(let k=0;k<4;k++){const ny=yy+.12+(rn()-.5)*.5,na=aa+(rn()-.5)*.35/Math.max(.2,r);const dh=(na-aa)*r,dv=ny-yy,L=Math.hypot(dh,dv),am=(aa+na)/2;const sg=B(Bx(.05,L,.03),m,Math.cos(am)*r*1.01,(yy+ny)/2,Math.sin(am)*r*1.01);sg.rotation.set(0,PI/2-am,Math.atan2(-dh,dv));G.add(sg);aa=na;yy=ny}}}
/* a smoke column of sprites that rise and fade */
let _st=null;function smokeTex(){if(_st)return _st;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return _st=new THREE.CanvasTexture(c)}
function smoke(G,x,y,z,col,s,n){const sp=[];for(let i=0;i<(n||5);i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex(),color:col||0x6a6070,transparent:true,depthWrite:false,opacity:.6}));m.userData.noPick=1;G.add(m);sp.push(m)}
 addTick(G,t=>{sp.forEach((m,i)=>{const k=((t*.35+i/sp.length)%1);m.position.set(x+Math.sin(t+i)*.3*k*(s||1),y+k*3*(s||1),z+k*.4*(s||1));m.scale.setScalar((.5+k*1.8)*(s||1));m.material.opacity=.55*(1-k)})})}
function pipe(G,a,b,r,m){const d=V().subVectors(b,a),L=d.length(),o=B(Cy(r,r,L,8),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());G.add(o);return o}
function rivets(G,m,pts){for(const p of pts)G.add(B(Sp(.04,5),m,p[0],p[1],p[2]))}
const hazard=(w,h)=>{const c=document.createElement('canvas');c.width=64;c.height=16;const x=c.getContext('2d');for(let i=-2;i<8;i++){x.fillStyle=i%2?'#111':'#ffc35a';x.beginPath();x.moveTo(i*10,16);x.lineTo(i*10+8,0);x.lineTo(i*10+18,0);x.lineTo(i*10+10,16);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.set(w||2,1);return new THREE.MeshStandardMaterial({map:t,roughness:.6,metalness:.3})};
function wrapGrit(k,c,extra){const f=OLD[k];if(!f)return;MK[k]=o=>{const G=f(o);neonize(G,c,.28);if(extra)extra(G);return G}}
B4M.grit={edge,neonize,cracks,smoke,pipe,addTick};

/* =====================================================================  ENEMIES & CHAMPIONS: the edge  ===================================================================== */
wrapGrit('cogwing',PAL.sky,G=>{const b=G.userData.parts.body;smoke(b,0,-.2,-.35,0x4a4450,.35,3);b.add(B(Bx(.5,.08,.08),hazard(2),0,-.3,.2))});
wrapGrit('signifer',PAL.gold,G=>{const b=G.userData.parts.body;b.add(B(Bx(.06,.5,.06),ember(),.12,.2,.2,0,0,.3));smoke(b,0,-.7,0,0x6a6070,.4,3)});
wrapGrit('mason',PAL.sky,G=>{cracks(G,8,.55,1.1,1.8,13,new THREE.MeshBasicMaterial({color:PAL.sky}));smoke(G,.3,2.6,-.3,0xc9d3e0,.5,4)});
wrapGrit('skiff',0xffb347,G=>{const b=G.userData.parts.body;smoke(b,-.6,.3,0,0x4a4048,.5,4);b.add(B(Bx(1.5,.1,.62),hazard(4),0,-.12,0));for(const x of[-.5,0,.5])b.add(B(Bx(.22,.2,.02),new THREE.MeshBasicMaterial({color:0x3a2a20}),x+.1,1.05,.66))});
wrapGrit('fleeting',PAL.aether);
/* the Sky Legionary, rebuilt: a curved scutum carried on the chest so it always faces forward */
MK.legionary=()=>{const M=charMats({armor:0xd7dee8,trim:PAL.brass,cloth:PAL.red,glow:PAL.sky,hair:0x222222,skin:0x2a3040}),G=new THREE.Group(),R=humanoid(M,{tw:.56,hs:.34,sw:.34});
 const hm=new THREE.Group();R.head.add(hm);hm.add(B(Sp(.235,10),M.armor,0,.22,0),B(Bx(.5,.06,.46),M.trim,0,.1,0),B(Bx(.1,.16,.52),M.cloth,0,.46,-.02),B(Bx(.32,.05,.04),M.glow,0,.2,.22),B(Bx(.07,.2,.28),M.armor,.22,.08,.03),B(Bx(.07,.2,.28),M.armor,-.22,.08,.03));
 for(let i=0;i<3;i++)R.chest.add(B(Bx(.6,.08,.46),M.trim,0,.12+i*.13,0));R.chest.add(B(Bx(.05,.4,.05),ember(),.2,.2,.23,0,0,.4));
 const jet=new THREE.Group();jet.position.set(0,.3,-.28);R.chest.add(jet);for(const sx of[-1,1]){jet.add(B(Cy(.08,.1,.42,8),M.trim,sx*.12,0,0),B(Co(.07,.18,8),M.glow,sx*.12,-.3,0,PI));pipe(jet,V(sx*.12,.2,0),V(sx*.25,.35,.15),.02,M.dark)}smoke(jet,0,-.45,0,0x8a8a9a,.25,3);
 const sh=new THREE.Group();sh.position.set(0,-.06,0);R.handL.add(sh);const shi=new THREE.Group();shi.position.set(-.04,.05,.13);sh.add(shi);const N=7;for(let i=0;i<N;i++){const a=(i/(N-1)-.5)*1.05;shi.add(B(Bx(.15,1.05,.06),i%2?M.cloth:M.armor,Math.sin(a)*.55,0,Math.cos(a)*.55-.55,0,a,0))}
 shi.add(B(Sp(.11,8),M.trim,0,0,.04),B(Bx(.75,.05,.08),M.trim,0,.5,-.08),B(Bx(.75,.05,.08),M.trim,0,-.5,-.08),B(Bx(.05,.18,.12),M.dark,0,0,-.08));for(const sx of[-1,1])shi.add(B(Bx(.04,1.08,.04),M.glow,sx*.37,0,-.1,0,sx*.52,0));shi.add(B(Bx(.6,.04,.04),M.glow,0,0,.02));
 const pil=new THREE.Group();R.handR.add(pil);pil.add(B(Cy(.025,.025,1.6,5),M.wood,0,0,.2,PI/2),B(Co(.05,.35,4),M.steel,0,0,1.1,PI/2),B(Sp(.04,5),M.glow,0,0,1.25));
 const G2=cmFinish(R,M,G);neonize(G2,PAL.sky,.3);G2.userData.parts={shield:sh,weapon:pil,jet,kind:'spear',shieldHand:true};return G2};
for(const[k,c]of[['aerin',PAL.sky],['odalys',0xffb347],['tavi',PAL.laurel],['vellum',0xffe6a0]])wrapGrit(k,c,G=>{if(k==='odalys')smoke(G.userData.parts.barrel,0,0,.4,0x8a8080,.2,3)});

/* =====================================================================  BOSSES, REBUILT BIGGER  ===================================================================== */
const big=(G,s)=>{G.scale.setScalar(s);G.userData.baseS=s;return G};
/* Columnar: cracked cloudstone with ember veins, steam pipes spiralling the shaft, a broken herald mask */
MK.columnar=()=>{const G=OLD.columnar(),P=G.userData.parts;const shaftY=.75;
 cracks(G,16,.79,1.2,5.8,21);const pm=std(PAL.copper,{metalness:.7,roughness:.35});for(let i=0;i<40;i++){const a=i*.42,y=1+i*.13;const p=B(Cy(.07,.07,.42,6),pm,Math.cos(a)*.98,y,Math.sin(a)*.98,0,0,0);p.rotation.set(.45,-a,0);G.add(p)}
 for(const a of[0,2.1,4.2]){smoke(G,Math.cos(a)*1.1,6.9,Math.sin(a)*1.1,0xd8d0e0,.7,4);G.add(B(Cy(.12,.15,.5,8),pm,Math.cos(a)*1.1,6.6,Math.sin(a)*1.1))}
 const cap=P.cap;cap.add(B(Bx(.45,1.1,.22),std(0x1a1622,{roughness:.4}),.24,.9,.26),B(Bx(.12,.06,.05),ember(),.25,1.05,.38),B(Bx(.12,.06,.05),new THREE.MeshBasicMaterial({color:PAL.sky}),-.2,1.05,.38));
 for(const sx of[-1,1])for(let i=0;i<5;i++)cap.add(B(Tr(.07,.02,4,8),pm,sx*.85,-.2-i*.14,.85,0,i%2?PI/2:0,0));
 neonize(G,PAL.sky,.6,30);return big(G,1.7)};
/* Aquilon: an eagle you can read from across the sky; feather-plate wings with sails, stacks, cannons */
MK.aquilon=()=>{const m=charMats({armor:0x2c3246,trim:PAL.brass,cloth:0xd8cfb8,glow:PAL.neon,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=3.2;const em=ember();
 const hull=B(Sp(1.1,14),m.armor);hull.scale.set(1.05,.85,2.6);b.add(hull);for(const z of[-1.8,-.6,.6,1.8])b.add(B(Tr(1.0,.06,5,24),m.trim,0,0,z));b.add(B(Bx(2,.2,4.6),m.trim,0,.8,0),B(Bx(1.9,.05,4.4),std(0x6a4a2a),0,.92,0));
 const head=new THREE.Group();head.position.set(0,.55,2.9);b.add(head);head.add(B(Sp(.78,12),m.armor),B(Co(.34,1.2,6),m.trim,0,-.25,.95,PI/2.2),B(Co(.18,.5,6),m.dark,0,-.55,.9,PI/1.6));
 for(const sx of[-1,1]){head.add(B(Bx(.22,.12,.1),m.glow,sx*.38,.18,.55,0,sx*.3,0),B(Bx(.6,.12,.3),m.trim,sx*.42,.42,.2,0,0,sx*-.4))}head.add(halo(PAL.neon,1.6,0,.2,.8,.8));
 for(let i=0;i<5;i++)head.add(B(Bx(.12,.45-i*.05,.6),m.armor,0,.6-i*.02,-.1-i*.2,-.5));
 const wings=[];for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*1,.45,.3);b.add(w);wings.push(w);
  for(let i=0;i<6;i++){const x=sd*(.8+i*1.05);w.add(B(Bx(1.15,.12,1.2-i*.1),i%2?m.trim:m.armor,x,i*.06,-i*.3));for(let f=0;f<3;f++)w.add(B(Bx(.25,.06,.9-i*.08),m.armor,x+sd*(f-1)*.3,i*.06-.05,-i*.3-.7-f*.1,0,sd*.1*f,0));w.add(B(Bx(1,.03,.04),m.glow,x,.1+i*.06,-i*.3+.6))}
  const mast=B(Cy(.05,.05,2.2,6),m.wood||std(0x5a3a22),sd*3.5,1.2,-.6);w.add(mast);const sail=B(Bx(2.2,1.6,.03),m.cloth,sd*3.5,1.5,-.6);w.add(sail);w.add(B(Bx(2.2,.05,.05),m.glow,sd*3.5,2.3,-.6));
  for(let i=0;i<3;i++){const pr=B4M.propeller(m.trim,m.glow,.5);pr.position.set(sd*(1.6+i*1.7),-.35,.5-i*.35);w.add(pr);w.add(B(Tr(.55,.04,5,20),m.trim,sd*(1.6+i*1.7),-.35,.5-i*.35));(G.userData.props=G.userData.props||[]).push(pr)}
  for(let i=0;i<4;i++)b.add(B(Cy(.1,.12,.7,8),m.dark,sd*1.05,-.15,-1.4+i*.9,0,0,sd*PI/2))}
 for(const z of[-1.2,-.2])b.add(B(Cy(.22,.28,1.4,8),m.trim,0,1.6,z),B(Cy(.24,.24,.1,8),m.dark,0,2.3,z));smoke(b,0,2.4,-1.2,0x3a3440,.9,5);smoke(b,0,2.4,-.2,0x3a3440,.9,5);
 const tail=new THREE.Group();tail.position.z=-2.9;b.add(tail);for(let i=-3;i<=3;i++)tail.add(B(Bx(.32,.08,1.6),i%2?m.trim:m.armor,i*.3,0,-.6,0,i*.22,0));tail.add(B(Bx(.05,.6,1.4),em,0,.2,-.4));
 b.add(B(Bx(.35,.8,3.8),m.armor,0,-.95,0));cracks(b,6,1.05,-.4,.4,31);
 const g2=G;outlineify(g2);neonize(g2,PAL.neon,.7,40);G.userData.parts={body:b,wings,props:G.userData.props,head,flyer:1,boss:1};return big(G,1.8)};
/* Apollyx: steam-backpack, piston legs, monocle, a blueprint cape and a riveted carriage */
MK.apollyx=()=>{const G=OLD.apollyx(),P=G.userData.parts,M=G.userData.cm,Rg=G.userData.rig;const pm=std(PAL.copper,{metalness:.7,roughness:.35});
 const pack=new THREE.Group();pack.position.set(0,.35,-.3);Rg.chest.add(pack);pack.add(B(Cy(.18,.18,.6,10),pm,0,0,0),B(Cy(.12,.12,.5,8),pm,.24,.05,0),B(Sp(.2,8),pm,0,.35,0));smoke(pack,0,.6,0,0xd8d0d8,.4,4);smoke(pack,.24,.4,0,0xd8d0d8,.3,3);
 Rg.head.add(B(Tr(.07,.015,4,12),M.trim,.1,.24,.2),B(Sp(.06,8),new THREE.MeshBasicMaterial({color:PAL.sky}),.1,.24,.21));
 const bp=new THREE.Group();bp.position.set(0,.45,-.24);Rg.chest.add(bp);bp.add(B(Bx(.62,.9,.03),std(0x2a4a8a,{side:THREE.DoubleSide}),0,-.45,0));for(let i=0;i<5;i++)bp.add(B(Bx(.5,.015,.035),new THREE.MeshBasicMaterial({color:0xbfe8ff}),0,-.15-i*.15,.01));
 for(const L of P.legs){const up=L.children[0];up.add(B(Cy(.05,.05,.8,6),pm,.55,.14,0,0,0,PI/2),B(Bx(.16,.16,.16),M.trim,1.05,0,0));const lo=up.children.find(c=>c.isGroup);if(lo)lo.add(B(Cy(.03,.03,1.5,6),M.glow,.8,.08,0,0,0,PI/2))}
 P.carriage.add(B(Bx(1.4,.1,.1),hazard(3),0,.3,.62));rivets(P.carriage,M.trim,Array.from({length:12},(_,i)=>[Math.cos(i/12*TAU)*.68,.05,Math.sin(i/12*TAU)*.68]));
 neonize(G,PAL.sky,.4,40);return big(G,2.2)};
/* the Census Engine: a cracked glass dome with an ember core, steam whistles, punch-card spools */
MK.census=()=>{const G=OLD.census(),P=G.userData.parts,b=P.body;const pm=std(PAL.brass,{metalness:.8,roughness:.25});
 const dome=B(Sp(.75,14,8),new THREE.MeshPhysicalMaterial({color:0xbfe8ff,transparent:true,opacity:.3,roughness:.05,transmission:.4}),0,1.4,0);dome.scale.y=.8;b.add(dome);b.add(B(Oc(.3),ember(),0,1.35,0),halo(0xff6a2a,1.4,0,1.35,0,.7));
 for(let i=0;i<5;i++)b.add(B(Bx(.02,.4,.01),new THREE.MeshBasicMaterial({color:0xffffff}),Math.cos(i)*.55,1.5+Math.sin(i*3)*.15,Math.sin(i)*.55,0,i,0.6));
 for(const a of[.6,2.4,4.2]){b.add(B(Cy(.06,.06,.5,8),pm,Math.cos(a)*.95,1.2,Math.sin(a)*.95),B(Co(.1,.15,8),pm,Math.cos(a)*.95,1.5,Math.sin(a)*.95));smoke(b,Math.cos(a)*.95,1.6,Math.sin(a)*.95,0xe8e0f0,.35,3)}
 for(const sd of[-1,1]){const sp=B(Cy(.22,.22,.4,10),pm,sd*1.3,-1.3,0,0,0,PI/2);b.add(sp);for(let i=0;i<8;i++)b.add(B(Bx(.36,.02,.25),new THREE.MeshStandardMaterial({color:0xefe6cf,side:THREE.DoubleSide}),sd*1.3,-1.55-i*.12,(i%2)*.05))}
 cracks(b,6,.91,-.9,.9,41);neonize(G,PAL.neon,.5,40);return big(G,1.9)};
/* Deceval: storm-lantern, war-paint, iron bracers, a heavier draco */
MK.deceval=()=>{const G=OLD.deceval(),Rg=G.userData.rig,M=G.userData.cm,P=G.userData.parts;const st=new THREE.MeshBasicMaterial({color:0x7ab8ff});
 const lan=new THREE.Group();lan.position.set(.32,-.1,.15);Rg.body.add(lan);lan.add(B(Cy(.09,.09,.22,6),M.trim),B(Oc(.07),st),halo(0x7ab8ff,.8,0,0,0,.8));
 Rg.head.add(B(Bx(.05,.18,.02),st,.09,.2,.19),B(Bx(.05,.18,.02),st,-.09,.2,.19));for(const s of['R','L'])Rg['el'+s].add(B(Bx(.2,.18,.2),std(0x4a3a30,{metalness:.6}),0,-.12,0),B(Bx(.21,.03,.21),st,0,-.08,0));
 for(let i=0;i<4;i++)Rg.chest.add(B(Bx(.66,.05,.44),std(0x6a4a30,{metalness:.5}),0,.05+i*.12,0));neonize(G,0x7ab8ff,.35,30);return big(G,2.3)};
/* the First Legate, founder of the Legion of Caelifex: lorica segmentata, a ghost-flame cape, a cracked echo */
MK.legate=()=>{const G=OLD.legate(),Rg=G.userData.rig,M=G.userData.cm;const gm=new THREE.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.7});
 for(let i=0;i<5;i++){Rg.chest.add(B(Bx(.64,.06,.47),M.trim,0,.02+i*.1,0))}for(const s of['R','L'])for(let i=0;i<3;i++)Rg['sh'+s].add(B(Bx(.22,.05,.22),M.trim,0,-.02-i*.06,0));
 for(let i=0;i<6;i++){const f=B(Co(.08,.5,5),gm,-.35+i*.14,-1.3-Math.random()*.2,-.26,PI);Rg.chest.add(f)}cracks(G,6,.3,1,1.7,51,new THREE.MeshBasicMaterial({color:0xfff0c0}));
 Rg.chest.add(B(Bx(.18,.18,.04),M.glow,0,.45,.25,0,0,PI/4));neonize(G,0xffe6a0,.35,30);addTick(G,t=>{gm.opacity=.5+Math.sin(t*9)*.2});return big(G,2.6)};
/* Optimar, the Caelifex — a raid boss. Heaven on one side, Hell on the other, a brass arm, a broken halo-gear */
MK.optimar=()=>{const M=charMats({armor:PAL.ivory,trim:PAL.gold,cloth:PAL.purple,glow:PAL.sky,hair:0xe8e0d0,skin:0xe6c2a0}),G=new THREE.Group(),R=humanoid(M,{tw:.66,hs:.38,sw:.4});const em=ember(),ob=std(0x1a1622,{metalness:.5,roughness:.35}),pm=std(PAL.brass,{metalness:.85,roughness:.22});
 const lr=new THREE.Group();lr.position.y=.42;R.head.add(lr);for(let i=0;i<7;i++){const a=PI/2+(.25+i*.3);const l=B(Oc(.075),i%2?M.glow:M.trim,Math.cos(a)*.25,0,Math.sin(a)*.25,0,a,.5);l.scale.set(1.4,.4,.8);lr.add(l)}
 R.head.add(B(Co(.06,.35,5),ob,-.16,.55,0,0,0,.5),B(Co(.04,.22,5),em,-.2,.62,0,0,0,.6),B(Bx(.4,.12,.4),M.hair,0,.36,-.02),B(Bx(.07,.04,.02),M.glow,.08,.22,.19),B(Bx(.07,.04,.02),em,-.08,.22,.19));
 R.chest.add(B(Bx(.36,.55,.42),ob,-.17,.28,0));for(const y of[.1,.22,.34])R.chest.add(B(Bx(.28,.015,.02),M.glow,.14,y,.215),B(Bx(.28,.015,.02),em,-.16,y,.215));cracks(R.chest,4,.22,0,.5,61);
 R.chest.add(B(Bx(.74,.1,.5),pm,0,.48,0));
 R.shL.children[0].visible=false;R.elL.children.forEach(c=>{if(c.isMesh)c.visible=false});R.shL.add(B(Cy(.09,.07,.32,8),pm,0,-.16,0),B(Sp(.11,8),pm,0,0,0));pipe(R.shL,V(.06,-.02,.08),V(.05,-.3,.08),.025,ob);R.elL.add(B(Cy(.07,.06,.3,8),pm,0,-.15,0),B(Sp(.09,8),M.glow,0,0,0));
 for(let i=0;i<3;i++)R.handL.add(B(Bx(.04,.16,.04),pm,-.05+i*.05,-.1,.05));
 const capeG=new THREE.Group();capeG.position.set(0,.5,-.25);R.chest.add(capeG);for(let i=0;i<7;i++){const h=1.3+((i*37)%5)*.08;capeG.add(B(Bx(.14,h,.03),i%3===2?ob:M.cloth,-.42+i*.14,-h/2,0),B(Bx(.14,.06,.035),i%2?em:M.glow,-.42+i*.14,-h,0))}capeG.userData.isCape=1;
 const halo2=new THREE.Group();halo2.position.set(0,.55,-.55);R.chest.add(halo2);const gr=B4M.gear(.9,.05,18,pm);halo2.add(gr);for(let i=0;i<10;i++){const a=i/10*TAU;if(i===7)continue;halo2.add(B(Bx(.03,.85,.03),i%2?M.glow:em,Math.cos(a)*.45,Math.sin(a)*.45,0,0,0,a-PI/2),B(Sp(.06,6),M.glow,Math.cos(a)*1.15,Math.sin(a)*1.15,0))}halo2.add(halo(PAL.sky,3,0,0,-.1,.4));
 const wR=featherWing(M.armor,M.glow,M.trim,1.6),wL=batWing(ob,pm,em,1.5);wR.position.set(.22,.5,-.3);wL.position.set(-.22,.5,-.3);wL.scale.x*=-1;wR.rotation.y=-.3;wL.rotation.y=.3;R.chest.add(wR,wL);
 const sc=new THREE.Group();R.handR.add(sc);sc.add(B(Cy(.035,.035,1.9,6),pm,0,.4,0));const aq=new THREE.Group();aq.position.y=1.4;sc.add(aq);aq.add(B(Sp(.13,8),pm),B(Co(.05,.14,4),pm,0,0,.14,PI/2));const props=[];
 for(const sd of[-1,1]){const pr=B4M.propeller(pm,M.glow,.2);pr.position.set(sd*.3,.05,0);pr.rotation.y=PI/2;aq.add(pr);props.push(pr)}aq.add(halo(PAL.sky,1,0,0,0,.8));
 smoke(R.shL,0,.15,-.1,0x4a4048,.25,3);
 const G2=cmFinish(R,M,G);neonize(G2,PAL.sky,.3,50);G2.userData.parts={halo:halo2,weapon:sc,cape:capeG,props,wings2:[wR,wL],kind:'cast',boss:1};return big(G2,4.2)};

/* =====================================================================  THE SKY KIT, ROUND TWO  ===================================================================== */
const stoneM=()=>new THREE.MeshStandardMaterial({color:0xd8dde6,roughness:.8,flatShading:true});
const brass=()=>std(PAL.brass,{metalness:.75,roughness:.28});const obs=()=>std(0x1a1622,{metalness:.4,roughness:.4});
const neonB=c=>new THREE.MeshBasicMaterial({color:c});
/* the sky galleon: a walkable deck, three masts of patched sails, caged motor-fans on outriggers, a boiler and stack */
MK.galleon=o=>{o=o||{};const G=new THREE.Group(),wd=std(0x5a3a22,{roughness:.8}),dk=std(0x8a6a44,{roughness:.85}),pm=brass(),cl=std(0xd8cfb8,{roughness:.9}),cl2=std(0x9a3a3a,{roughness:.9}),gl=neonB(PAL.sky),ng=neonB(PAL.neon),em=ember();const L=22;
 for(let i=0;i<5;i++){const w=5.6-i*.9,h=.8;G.add(B(Bx(L-i*2.2,h,w),i%2?wd:std(0x4a3020),0,-i*h,0))}G.add(B(Co(1.7,3.6,4),wd,L/2+1.4,-.3,0,0,PI/4,-PI/2),B(Cy(.08,.08,4,6),std(PAL.brass),L/2+3.2,1,0,0,0,-1.2));
 G.add(B(Bx(L,.12,5.4),dk,0,.47,0));for(const sd of[-1,1]){G.add(B(Bx(L,.5,.12),wd,0,.75,sd*2.7),B(Bx(L,.06,.14),pm,0,1.02,sd*2.7),B(Bx(L,.04,.04),gl,0,.5,sd*2.78));for(let i=0;i<7;i++)G.add(B(Cy(.16,.2,.8,8),obs(),-7+i*2.3,.2,sd*2.85,PI/2))}
 G.add(B(Bx(5,1.6,5.4),wd,-L/2+2.6,1.2,0),B(Bx(5,.12,5.4),dk,-L/2+2.6,2.05,0),B(Bx(4,1,5.2),wd,L/2-2.5,1,0),B(Bx(4,.12,5.2),dk,L/2-2.5,1.55,0));
 for(let i=0;i<5;i++)G.add(B(Bx(.5,.12,1.4),dk,-L/2+5.3+i*.3,.6+i*.3,0));
 const wheel=new THREE.Group();wheel.position.set(-L/2+3.5,2.6,0);G.add(wheel);wheel.add(B(Tr(.45,.05,5,16),pm,0,0,0,0,PI/2),B(Cy(.04,.04,.9,6),pm,0,-.5,0));
 const masts=[-3,2.5,7.5],sails=[];masts.forEach((x,i)=>{const h=10-i;G.add(B(Cy(.16,.2,h,8),wd,x,.5+h/2,0));for(let k=0;k<2;k++){const y=3+k*3.4,w=4.8-k*1;G.add(B(Cy(.07,.07,w+.6,6),wd,x,y+1.5,0,PI/2));
  const s=B(Bx(.05,2.8,w),k===1&&i===1?cl2:cl,x+.25,y,0);sails.push(s);G.add(s);G.add(B(Bx(.06,.05,w),ng,x+.3,y+1.4,0),B(Bx(.06,.6,.5),std(0x6a5a4a),x+.31,y-.6,w*.2))}G.add(B(Oc(.2),gl,x,h+.7,0),halo(PAL.sky,1.2,x,h+.7,0,.6))});
 const fans=[];for(const sd of[-1,1])for(const x of[-5,5]){const arm=B(Bx(.4,.3,3.4),pm,x,0,sd*4.2);G.add(arm);const cage=new THREE.Group();cage.position.set(x,0,sd*6.2);G.add(cage);cage.add(B(Tr(1.2,.08,6,24),pm,0,0,0,0,PI/2),B(Cy(.3,.3,.8,10),obs(),0,0,0,0,0,PI/2));for(let i=0;i<4;i++)cage.add(B(Bx(.04,2.4,.04),pm,0,0,0,i*PI/4));
  const pr=B4M.propeller(pm,gl,1);pr.rotation.y=PI/2;cage.add(pr);fans.push(pr);smoke(cage,-.6,.2,0,0x5a5060,.4,3)}
 const sp=B4M.propeller(pm,ng,1.6);sp.position.set(-L/2-1.2,-.6,0);sp.rotation.y=PI/2;G.add(sp);fans.push(sp);G.add(B(Bx(.6,.6,.6),obs(),-L/2-.5,-.6,0));
 G.add(B(Cy(1,1,1.8,12),pm,1.2,1.4,0),B(Cy(.4,.5,3.4,10),obs(),1.2,3.6,0),B(Tr(.45,.06,4,14),pm,1.2,5.2,0,PI/2));smoke(G,1.2,5.4,0,0x2a2430,1.4,6);
 G.add(B(Bx(L*.8,.2,1.2),em,0,-3.8,0));G.add(halo(0xff6a2a,6,0,-4.2,0,.35));
 for(const sd of[-1,1])G.add(B(Bx(L*.9,.05,.05),ng,0,-1.6,sd*2.3));
 G.add(B(Bx(2.6,1.4,.05),new THREE.MeshBasicMaterial({color:0xff4fd8,side:THREE.DoubleSide}),-L/2+2.6,1.4,2.75));
 outlineify(G);neonize(G,PAL.sky,3,16);G.userData.parts={props:fans,sails,prop:1,flyer:1,walk:{deck:.52,len:L,width:5.4}};addTick(G,t=>{sails.forEach((s,i)=>s.rotation.y=Math.sin(t*1.2+i)*.06)});return G};
/* the walkable warship: a flat battle deck on the dreadnought */
MK.warship=()=>{const G=OLD.dreadnought();const b=G.userData.parts.body,pm=brass();b.add(B(Bx(10,.12,3.8),std(0x4a4a58),0,1.15,0));for(const sd of[-1,1])b.add(B(Bx(10,.4,.08),pm,0,1.4,sd*1.9),B(Bx(10,.04,.04),neonB(PAL.neon),0,1.62,sd*1.9));
 smoke(b,-3.2,3.5,0,0x2a2430,1,5);smoke(b,-2.4,3.5,0,0x2a2430,1,5);cracks(b,5,2,-.5,.5,71);neonize(G,PAL.neon,1,30);G.userData.parts.walk={deck:1.2};return G};
/* islands that read as land: a big plaza, a riveted brass band with neon, roots and pipes underneath, crystals glowing */
MK.island2=o=>{o=o||{};const r=o.r||12,G=new THREE.Group(),rk=std(o.hell?0x3a2a2a:0x8a7a6a,{roughness:.95}),gr=std(o.hell?0x2a2028:0x5a9a4a,{roughness:.9}),pv=std(o.hell?0x3a3440:0xd8d2c4,{roughness:.8}),pm=brass(),rn=rngS(o.seed||7);
 G.add(B(Cy(r,r*.96,1.2,24),gr,0,-.6,0),B(Cy(r*.62,r*.62,.12,24),pv,0,.06,0),B(Tr(r,.25,5,40),pm,0,-.5,0,PI/2),B(Tr(r+.02,.06,4,40),neonB(o.hell?0xff6a2a:PAL.sky),0,-.2,0,PI/2));
 const und=B(Co(r*.95,r*1.1,14),rk,0,-1.2-r*.55,0);und.rotation.x=PI;G.add(und);
 for(let i=0;i<10;i++){const a=rn()*TAU,d=rn()*r*.7;G.add(B(roughIco(1+rn()*2,i+(o.seed||7),0),rk,Math.cos(a)*d,-3-rn()*r*.6,Math.sin(a)*d))}
 for(let i=0;i<8;i++){const a=i/8*TAU;G.add(B(Cy(.15,.15,r*.6,6),pm,Math.cos(a)*r*.75,-1.2-r*.3,Math.sin(a)*r*.75,0,0,(i%2?.2:-.2)));G.add(B(Oc(.5),neonB(o.hell?0xff6a2a:PAL.sky),Math.cos(a)*r*.55,-2-r*.5,Math.sin(a)*r*.55))}
 if(o.fall)G.add(B(Bx(1.2,r,.2),new THREE.MeshStandardMaterial({color:0xbfefff,emissive:0x4ab8ff,emissiveIntensity:.6,transparent:true,opacity:.55}),r*.9,-r/2,0));
 if(o.hell){cracks(G,10,r*.99,-1,0,o.seed||7);smoke(G,r*.6,-2,0,0x3a2a30,2,4)}
 for(let i=0;i<10;i++){const a=i/10*TAU;G.add(B(Cy(.05,.05,1.4,5),pm,Math.cos(a)*(r-.5),.7,Math.sin(a)*(r-.5)),B(Sp(.15,6),neonB(o.hell?0xff6a2a:PAL.sky),Math.cos(a)*(r-.5),1.45,Math.sin(a)*(r-.5)))}
 outlineify(G);G.userData.parts={prop:1,walk:{deck:0,radius:r}};return G};
/* a bridge between two points (any length, any height difference), with railings, a truss and gatehouses at both ends */
MK.span=o=>{o=o||{};const a=o.a||V(-12,0,0),b2=o.b||V(12,0,0),G=new THREE.Group(),s=stoneM(),pm=brass(),gl=neonB(o.c||PAL.sky);const d=V().subVectors(b2,a),L=d.length(),mid=V().addVectors(a,b2).multiplyScalar(.5);
 const deck=new THREE.Group();deck.position.copy(mid);deck.rotation.y=Math.atan2(-d.z,d.x);deck.rotation.z=Math.atan2(d.y,Math.hypot(d.x,d.z));G.add(deck);
 deck.add(B(Bx(L,.4,3.2),s,0,-.2,0),B(Bx(L,.06,2.4),std(0x6a5a4a),0,.02,0));for(const sd of[-1,1]){deck.add(B(Bx(L,.08,.08),pm,0,1.1,sd*1.55),B(Bx(L,.04,.04),gl,0,.08,sd*1.62));for(let i=0;i<=Math.floor(L/2);i++)deck.add(B(Bx(.08,1.1,.08),pm,-L/2+i*2,.55,sd*1.55))}
 const n=Math.max(2,Math.floor(L/7));for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;const ar=B(Tr(L/n/2-.3,.22,5,16,PI),pm,x,-.4,0);ar.rotation.z=PI;deck.add(ar);deck.add(B(Bx(.12,1.4,.12),pm,x,-1.1,0))}
 deck.add(B(Bx(L,.12,.12),pm,0,-1.8,0));for(let i=0;i<=Math.floor(L/6);i++){const x=-L/2+i*6;deck.add(B(Cy(.06,.06,1.6,5),pm,x,.8,1.4),B(Sp(.16,6),gl,x,1.65,1.4))}
 for(const[p,sg]of[[a,1],[b2,-1]]){const gh=new THREE.Group();gh.position.copy(p);gh.rotation.y=deck.rotation.y;G.add(gh);for(const sd of[-1,1])gh.add(B(Bx(.9,4.4,.9),s,0,2.2,sd*2.1),B(Co(.65,1,4),pm,0,4.9,sd*2.1,0,PI/4,0));gh.add(B(Bx(.9,.7,5.1),pm,0,4.2,0),B(Bx(.9,.08,4.2),gl,0,3.8,0))}
 outlineify(G);G.userData.parts={prop:1,walk:{deck:0}};return G};
/* buildings that sit on an island deck */
MK.forge=()=>{const G=new THREE.Group(),o=obs(),pm=brass(),em=ember();G.add(B(Bx(6,4,5),o,0,2,0),B(Bx(6.4,.4,5.4),pm,0,4.1,0));for(let i=0;i<4;i++)G.add(B(Bx(.8,1.2,.05),em,-2.2+i*1.5,1.6,2.53));
 for(let i=0;i<3;i++){const x=-1.8+i*1.8;G.add(B(Cy(.4,.55,5+i,10),pm,x,6+i/2,-1.4),B(Tr(.5,.08,4,14),o,x,8.5+i,-1.4,PI/2));smoke(G,x,9+i,-1.4,0x2a2028,1.6,5)}
 G.add(B(Bx(.4,6,.4),pm,3.6,3,1.8),B(Bx(4,.3,.3),pm,2,6,1.8),B(Cy(.02,.02,2,4),o,.4,5,1.8),B(Bx(.6,.5,.6),em,.4,3.8,1.8));cracks(G,6,2.5,.5,3.5,81);outlineify(G);neonize(G,0xff6a2a,1.5,12);return G};
MK.dome=()=>{const G=new THREE.Group(),w=std(0xf2ead8,{roughness:.5}),pm=brass();G.add(B(Cy(3,3.2,3,16),w,0,1.5,0),B(new THREE.SphereGeometry(3,16,8,0,TAU,0,PI/2),pm,0,3,0),B(Tr(3,.1,4,32),neonB(PAL.sky),0,3.05,0,PI/2));for(let i=0;i<8;i++){const a=i/8*TAU;G.add(B(Cy(.25,.25,3,8),w,Math.cos(a)*3.4,1.5,Math.sin(a)*3.4))}G.add(B(Co(.15,1.6,6),pm,0,6.6,0),B(Oc(.3),neonB(PAL.gold),0,7.6,0),halo(PAL.gold,2,0,7.6,0,.6));outlineify(G);neonize(G,PAL.gold,1.2,10);return G};
MK.mast=()=>{const G=new THREE.Group(),pm=brass();G.add(B(Cy(.6,1.1,14,8),pm,0,7,0));for(let i=0;i<5;i++)G.add(B(Tr(.9-i*.05,.08,4,16),neonB(i%2?PAL.neon:PAL.sky),0,2+i*2.6,0,PI/2));G.add(B(Cy(1.4,1.4,.4,12),obs(),0,14.2,0),B(Cy(.05,.05,3,5),pm,0,16,0),B(Oc(.3),neonB(PAL.neon),0,17.5,0));outlineify(G);return G};
MK.colonnade=o=>{const G=new THREE.Group(),w=std(0xeae4d6),pm=brass(),n=(o&&o.n)||9,r=(o&&o.r)||10,a0=(o&&o.a0)||0,a1=(o&&o.a1)||PI;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1);G.add(B(Cy(.4,.45,5,10),w,Math.cos(a)*r,2.5,Math.sin(a)*r),B(Bx(1.1,.4,1.1),pm,Math.cos(a)*r,5.1,Math.sin(a)*r))}
 for(let i=0;i<n-1;i++){const a=(a0+(a1-a0)*(i+.5)/(n-1)),ch=2*r*Math.sin((a1-a0)/(n-1)/2);G.add(B(Bx(ch+.6,.5,.9),w,Math.cos(a)*r,5.55,Math.sin(a)*r,0,-a+PI/2,0),B(Bx(ch,.05,.95),neonB(PAL.sky),Math.cos(a)*r,5.3,Math.sin(a)*r,0,-a+PI/2,0))}outlineify(G);return G};
MK.billboard=o=>{const G=new THREE.Group(),pm=brass();G.add(B(Bx(.2,4,.2),pm,-1.4,2,0),B(Bx(.2,4,.2),pm,1.4,2,0),B(Bx(3.2,1.8,.15),obs(),0,4,0));const sc=B(Bx(3,1.6,.02),neonB((o&&o.c)||PAL.neon),0,4,.09);G.add(sc);addTick(G,t=>{sc.material.color.setHSL(((t*.05)+((o&&o.h)||0))%1,.9,.6);sc.visible=Math.random()>.01});outlineify(G);return G};
/* tall sky pillar of any height that carries an island */
MK.column=o=>{o=o||{};const h=o.h||30,r=o.r||2,G=new THREE.Group(),s=stoneM(),pm=brass(),gl=neonB(o.hell?0xff6a2a:PAL.sky);const n=Math.ceil(h/4);for(let k=0;k<n;k++){G.add(B(Cy(r-k*.015,r-k*.015+.04,3.8,12),s,0,k*4+1.9,0),B(Tr(r+.05,.12,4,24),pm,0,k*4+3.9,0,PI/2))}
 for(let i=0;i<4;i++){const a=i/4*TAU+.4;G.add(B(Bx(.08,h,.08),gl,Math.cos(a)*(r+.02),h/2,Math.sin(a)*(r+.02)))}G.add(B(Cy(r*1.5,r,1.4,12),pm,0,h-.7,0));if(o.hell)cracks(G,8,r,0,h,o.seed||3);
 const c=B4M.cloudPuff(r*2.2,o.seed||4);c.position.y=1;G.add(c);outlineify(G);return G};

MK.pier=()=>{const G=new THREE.Group(),pm=brass(),wd=std(0x6a4a2a);G.add(B(Bx(5.5,.25,3),wd,-2.75,.1,0));for(const sd of[-1,1]){G.add(B(Bx(5.5,.08,.08),pm,-2.75,1.1,sd*1.45),B(Bx(5.5,.04,.04),neonB(PAL.sky),-2.75,.25,sd*1.5));for(let i=0;i<4;i++)G.add(B(Bx(.08,1,.08),pm,-i*1.8,.6,sd*1.45))}
 G.add(B(Bx(.2,5,.2),pm,-.5,2.5,-1.3),B(Bx(4,.2,.2),pm,-2.3,5,-1.3),B(Cy(.02,.02,2,4),obs(),-4,4,-1.3),B(Bx(.8,.6,.8),std(0x8a5a2a),-4,2.8,-1.3));for(let i=0;i<3;i++)G.add(B(Bx(.9,.9,.9),std(0x7a5a3a),-1-i*.4,.6+i*.9*0,1+(i%2)*.1));outlineify(G);return G};
MK.ctree=o=>{const G=new THREE.Group(),rn=rngS((o&&o.seed)||3),lf=std(0x4a8a5a,{roughness:.9});G.add(B(Cy(.2,.32,2.4,6),std(0x5a3a22),0,1.2,0));for(let i=0;i<3;i++)G.add(B(roughIco(1-i*.2,(o&&o.seed||3)*5+i,0),lf,(rn()-.5)*.6,2.6+i*.8,(rn()-.5)*.6));for(let i=0;i<4;i++)G.add(B(Sp(.1,5),neonB(i%2?PAL.neon:PAL.sky),(rn()-.5)*1.6,2.4+rn()*1.5,(rn()-.5)*1.6));outlineify(G);return G};
/* =====================================================================  THE KINGDOM OF CAELIFEX, laid out  ===================================================================== */
B4M.ISLANDS=[{id:'crown',name:'Crown Forum',x:0,z:0,y:14,r:24},{id:'foundry',name:'The Ember Foundry',x:-12,z:-66,y:20,r:15,hell:1},{id:'heaven',name:'The Gilded Quarter',x:64,z:-14,y:9,r:16},{id:'docks',name:'Galleon Docks',x:-64,z:16,y:11,r:14},{id:'gardens',name:'Hanging Gardens',x:20,z:62,y:16,r:13,fall:1}];
B4M.diorama=o=>{const G=new THREE.Group(),rn=rngS(42),anims=[];G.add(B4M.skyDome(0x0e1640,0xff8ab0));
 const sea=new THREE.Group();G.add(sea);for(let i=0;i<60;i++){const c=B4M.cloudPuff(4+rn()*5,i+1);c.position.set((rn()-.5)*260,-14+rn()*4,(rn()-.5)*260);sea.add(c)}
 const put=(k,x,y,z,s,r,opt)=>{const m=MK[k](opt);m.position.set(x,y,z);if(s)m.scale.setScalar(s);m.rotation.y=r||0;G.add(m);return m};
 const I={};for(const is of B4M.ISLANDS){I[is.id]=is;put('island2',is.x,is.y,is.z,1,0,{r:is.r,hell:is.hell,seed:is.x+is.z+50,fall:is.fall});
  const cols=is.r>20?[[0,0,3.2],[-9,6,2.2],[9,6,2.2],[0,-10,2.2]]:[[0,0,2.4]];for(const c of cols){const d=Math.hypot(c[0],c[1]),top=is.y-1.2-is.r*1.1*Math.max(0,1-d/(is.r*.95))+1.5;put('column',is.x+c[0],-14,is.z+c[1],1,0,{h:top+14,r:c[2],hell:is.hell,seed:Math.abs(is.x+c[0])+3})}}
 /* bridges: from the Crown Forum's rim to each quarter's rim, with gatehouses at both ends */
 for(const k of['foundry','heaven','docks','gardens']){const A=I.crown,Bi=I[k],dx=Bi.x-A.x,dz=Bi.z-A.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
  const a=V(A.x+ux*(A.r-1.5),A.y,A.z+uz*(A.r-1.5)),b=V(Bi.x-ux*(Bi.r-1.5),Bi.y,Bi.z-uz*(Bi.r-1.5));const sp=MK.span({a,b,c:Bi.hell?0xff6a2a:PAL.sky});G.add(sp)}
 {const A=I.heaven,Bi=I.gardens,dx=Bi.x-A.x,dz=Bi.z-A.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;G.add(MK.span({a:V(A.x+ux*(A.r-1.5),A.y,A.z+uz*(A.r-1.5)),b:V(Bi.x-ux*(Bi.r-1.5),Bi.y,Bi.z-uz*(Bi.r-1.5))}))}
 /* the Crown Forum: the Crown Minaret, two monoliths, a colonnade, billboards */
 const C=I.crown;put('minaret',C.x,C.y,C.z,2.2);put('monolith',C.x-13,C.y,C.z-8,.75);put('monolith',C.x+12,C.y,C.z-10,.65,.4);put('colonnade',C.x,C.y,C.z,1,0,{n:11,r:17,a0:.25,a1:PI-.25});
 put('billboard',C.x-15,C.y,C.z+3,1.4,.9,{h:.1});put('billboard',C.x+16,C.y,C.z+2,1.4,-.9,{h:.6});
 /* the Ember Foundry: Corinthian Hell, smoking */
 const F=I.foundry;put('forge',F.x-3,F.y,F.z+1,1.3,.2);put('forge',F.x+6,F.y,F.z-5,1,-.6);put('billboard',F.x+8,F.y,F.z+6,1.2,-.4,{h:.02});
 /* the Gilded Quarter: Corinthian Heaven */
 const H=I.heaven;put('dome',H.x,H.y,H.z,1.4);put('minaret',H.x-8,H.y,H.z+7,1.1);put('minaret',H.x+9,H.y,H.z+5,.9);
 /* the docks: a mooring mast with a zeppelin, a galleon tied at the pier */
 const Dk=I.docks;put('mast',Dk.x+3,Dk.y,Dk.z-2,1);const z1=put('zeppelin',Dk.x+3,Dk.y+15.5,Dk.z+8,1.2,PI/2);
 put('pier',Dk.x-Dk.r+1,Dk.y,Dk.z+2,1);
 const gal=put('galleon',Dk.x-Dk.r-6,Dk.y-.5,Dk.z+2,1,PI/2);
 /* the Hanging Gardens */
 const Gd=I.gardens;for(let i=0;i<7;i++){const a=i/7*TAU;put('ctree',Gd.x+Math.cos(a)*8,Gd.y,Gd.z+Math.sin(a)*8,1.3,a,{seed:i+3})}put('dome',Gd.x,Gd.y,Gd.z,.7);
 /* traffic */
 const g2=put('galleon',0,30,0,1.1),dn=put('warship',0,40,0,1.4),z2=put('zeppelin',0,26,0,.9),cw=[];for(let i=0;i<10;i++)cw.push(put('cogwing',0,0,0,1));const sk=[put('skiff',0,0,0,1.6),put('skiff',0,0,0,1.6)];
 G.userData.anim=(t,dt)=>{const p=(m,R,y,sp,ph,face)=>{const a=t*sp+ph;m.position.set(Math.cos(a)*R,y,Math.sin(a)*R);m.rotation.y=-a-(face||0)};
  p(g2,95,30,.05,0,PI);p(dn,120,40,.03,2);p(z2,70,26,.07,4,PI);cw.forEach((c,i)=>p(c,30+i,24+Math.sin(t+i)*2,.4,i*.6,PI/2));sk.forEach((s,i)=>p(s,50,20+i*4,.12,i*3,PI));
  z1.rotation.y=PI/2+Math.sin(t*.3)*.08;gal.position.y=Dk.y-.5+Math.sin(t*.8)*.15;
  for(const m of[g2,dn,z2,z1,gal,...cw,...sk])for(const pr of(m.userData.parts&&m.userData.parts.props)||[])pr.rotation.z+=dt*14;sea.children.forEach((c,i)=>c.position.x+=Math.sin(t*.1+i)*.01)};
 return G};
MK.diorama=()=>B4M.diorama();
/* a champion-sized silhouette for boss scale */
B4M.scaleRef=()=>{const m={armor:new THREE.MeshStandardMaterial({color:0x9fb0cf,transparent:true,opacity:.55}),trim:null,dark:null,skin:null,glow:null};m.trim=m.dark=m.skin=m.glow=m.armor;const R=humanoid(m,{});const G=new THREE.Group();G.add(R.root);return G};
})();

/* ---- workshop: book4-models3.js ---- */
/* =====================================================================================================
   BOOK IV · CAELIFEX — model pass 3: the rest of the book.
   Ten more enemies, three story characters, six more sky-kit pieces (chapter portals among them), Odalys's
   gauntlet cannon, and the Kingdom of Caelifex as an explorable hub with a portal to every chapter.
   ===================================================================================================== */
(()=>{
const {PI,prim,charMats,std,emi,humanoid,cmFinish,outlineify,rngS,featherWing,batWing}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,roughIco,halo}=prim;const TAU=PI*2,MK=B4M.MK,PAL=B4M.PAL,V=(x,y,z)=>new THREE.Vector3(x,y,z),GR=B4M.grit;
const {neonize,cracks,smoke,pipe,addTick}=GR;
const ember=()=>new THREE.MeshBasicMaterial({color:0xff6a2a}),neonB=c=>new THREE.MeshBasicMaterial({color:c}),brass=()=>std(PAL.brass,{metalness:.75,roughness:.28}),obs=()=>std(0x1a1622,{metalness:.4,roughness:.4});
const stoneM=c=>new THREE.MeshStandardMaterial({color:c||0xd8dde6,roughness:.8,flatShading:true});
const OLD={};for(const k in MK)OLD[k]=MK[k];
const done=(R,M,G,parts,c,s)=>{const g=cmFinish(R,M,G);neonize(g,c,.26,30);g.userData.parts=Object.assign(g.userData.parts||{},parts);if(s){g.scale.setScalar(s);g.userData.baseS=s}return g};
function textTex(txt,col,w,h){const c=document.createElement('canvas');c.width=w||256;c.height=h||128;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,0)';x.fillRect(0,0,c.width,c.height);x.font=`700 ${Math.round(c.height*.62)}px Cinzel,Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.shadowColor=col;x.shadowBlur=18;x.fillStyle=col;x.fillText(txt,c.width/2,c.height/2);const t=new THREE.CanvasTexture(c);return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide})}

/* =====================================================================  FIXES  ===================================================================== */
/* Odalys: the rotary cannon rides her right forearm like a gauntlet, barrels running forward past the fist */
MK.odalys=()=>{const G=OLD.odalys(),P=G.userData.parts,R=G.userData.rig,gun=P.weapon;gun.parent.remove(gun);R.elR.add(gun);gun.position.set(0,-.12,.14);gun.rotation.set(PI/2,0,0);
 const M=G.userData.cm;gun.add(B(Bx(.24,.06,.32),M.trim,0,-.1,.05),B(Bx(.26,.05,.05),M.dark,0,-.08,-.05),B(Bx(.26,.05,.05),M.dark,0,-.08,.18));pipe(gun,V(.1,.05,-.05),V(.12,.12,.35),.018,M.dark);return G};

MK.vellum=()=>{const G=OLD.vellum();G.traverse(o=>{if(o.isMesh&&o.geometry.type==='ConeGeometry'&&o.rotation.x===PI&&o.geometry.parameters.height>1){o.geometry=new THREE.CylinderGeometry(.27,.56,1.15,12);o.rotation.x=0;o.position.y=-.45}});return G};
/* =====================================================================  TEN MORE ENEMIES  ===================================================================== */
/* Gearling: a clockwork hell-imp with a wind-up key; skitters in packs and flings hot rivets */
MK.gearling=()=>{const M=charMats({armor:PAL.copper,trim:PAL.brass,cloth:0x2a1a1a,glow:0xff6a2a,hair:0,skin:0x3a2a22}),G=new THREE.Group(),R=humanoid(M,{tw:.42,hs:.36,noFace:true});
 R.head.add(B(Bx(.07,.04,.02),M.glow,-.08,.22,.2),B(Bx(.07,.04,.02),M.glow,.08,.22,.2),B(Co(.06,.22,4),M.dark,-.17,.45,0,0,0,.6),B(Co(.06,.22,4),M.dark,.17,.45,0,0,0,-.6),B(Bx(.2,.04,.04),M.trim,0,.08,.2));
 const key=new THREE.Group();key.position.set(0,.3,-.25);R.chest.add(key);key.add(B(Cy(.03,.03,.2,6),M.trim,0,0,-.05,PI/2),B(Bx(.3,.08,.03),M.trim,0,0,-.17),B(Bx(.08,.3,.03),M.trim,0,0,-.17));
 const tail=new THREE.Group();tail.position.set(0,-.05,-.18);R.body.add(tail);for(let i=0;i<6;i++)tail.add(B(Sp(.05-i*.004,6),i%2?M.trim:M.dark,0,-i*.06,-i*.07));tail.add(B(Co(.06,.14,4),M.glow,0,-.38,-.46,-1));
 R.handR.add(B(Bx(.08,.14,.08),M.glow,0,-.1,0));smoke(R.chest,0,.5,-.2,0x5a4a4a,.2,3);
 return done(R,M,G,{key,kind:'claw'},0xff6a2a,.62)};
/* Cloudstone Cherub: a stone putto from Heaven's half, cracked, with brass wings and a halo that shields */
MK.cherub=()=>{const st=new THREE.MeshStandardMaterial({color:0xe6e2d8,roughness:.85,flatShading:true}),M=charMats({armor:0xe6e2d8,trim:PAL.gold,cloth:0xf2ead8,glow:0xffe6a0,hair:0xd8c89a,skin:0xe6e2d8}),G=new THREE.Group();
 const R=humanoid(Object.assign({},M,{armor:st,skin:st}),{tw:.56,th:.55,hs:.42,sw:.3,ul:.24,fl:.22});R.chest.scale.set(1.15,1,1.1);
 const hl=new THREE.Group();hl.position.y=.62;R.head.add(hl);hl.add(B(Tr(.26,.03,5,24),M.trim,0,0,0,PI/2));for(let i=0;i<6;i++){const a=i/6*TAU;hl.add(B(Bx(.06,.03,.02),M.glow,Math.cos(a)*.26,0,Math.sin(a)*.26))}
 R.head.add(B(Bx(.18,.04,.02),ember(),.06,.18,.21,0,0,.6),B(Bx(.32,.16,.3),M.hair,0,.38,-.04));
 const wL=featherWing(M.trim,M.glow,M.armor,.55),wR=featherWing(M.trim,M.glow,M.armor,.55);wL.position.set(-.12,.4,-.22);wR.position.set(.12,.4,-.22);wR.scale.x*=-1;R.chest.add(wL,wR);
 cracks(R.chest,4,.3,0,.45,91);R.handR.add(B(Cy(.02,.02,.5,5),M.trim,0,-.25,.05),B(Oc(.06),M.glow,0,-.5,.05));
 const g=done(R,M,G,{wings2:[wL,wR],kind:'cast',hover:1},0xffe6a0,.75);g.userData.parts.halo2=hl;return g};
/* Deckhand Corsair: a sky raider who boards from skiffs: cutlass, grapple pistol, goggles, a patched coat */
MK.corsair=()=>{const M=charMats({armor:0x4a3a30,trim:PAL.brass,cloth:0x2a4a6a,glow:0xff4fd8,hair:0x1a1410,skin:0xb07a52}),G=new THREE.Group(),R=humanoid(M,{tw:.48,hs:.34,sw:.31});
 R.head.add(B(Bx(.42,.1,.42),M.cloth,0,.38,0),B(Bx(.16,.24,.04),M.cloth,-.18,.3,-.2,0,0,.4));for(const x of[-.08,.08])R.head.add(B(Cy(.05,.05,.05,8),M.trim,x,.27,.19,PI/2),B(Cy(.035,.035,.06,8),M.glow,x,.27,.21,PI/2));
 for(const sx of[-1,1])R.body.add(B(Bx(.24,.55,.05),sx<0?M.cloth:std(0x6a2a2a),sx*.13,-.3,-.2,.15));R.chest.add(B(Bx(.05,.6,.05),M.trim,.12,.25,.22,0,0,.6),B(Bx(.62,.06,.46),std(0x3a2a20),0,0,0));
 const cut=new THREE.Group();R.handR.add(cut);cut.add(B(Tr(.07,.015,4,10,PI),M.trim,0,-.05,.05),B(Bx(.05,.08,.62),std(0xc8ccd8,{metalness:.8,roughness:.25}),0,-.08,.4,0,0,0),B(Bx(.02,.02,.6),M.glow,0,-.04,.4));
 const gp=new THREE.Group();R.handL.add(gp);gp.add(B(Bx(.08,.14,.08),M.dark,0,-.08,0),B(Cy(.04,.04,.3,8),M.trim,0,-.05,.15,PI/2),B(Co(.06,.1,4),M.glow,0,-.05,.33,PI/2));
 return done(R,M,G,{weapon:cut,grapple:gp,kind:'sword'},0xff4fd8)};
/* Boiler Brute: a juggernaut with a boiler on its back, piston fists and a screaming steam whistle */
MK.brute=()=>{const M=charMats({armor:0x3a3a44,trim:PAL.brass,cloth:0x2a2a30,glow:0xff6a2a,hair:0,skin:0x6a5a50}),G=new THREE.Group(),R=humanoid(M,{tw:.95,th:.75,hs:.32,sw:.58,hw:.36,ul:.55,fl:.53,by0:.87});   /* legs reach the ground (was .36 m short) */
 const pm=brass(),boil=new THREE.Group();boil.position.set(0,.55,-.42);R.chest.add(boil);boil.add(B(Cy(.38,.38,.9,14),pm,0,0,0),B(Cy(.4,.4,.06,14),M.dark,0,.3,0),B(Cy(.4,.4,.06,14),M.dark,0,-.3,0),B(Cy(.12,.14,.7,8),M.dark,.22,.75,0),B(Cy(.08,.08,.3,6),pm,-.2,.55,0));
 boil.add(B(Cy(.13,.13,.04,12),new THREE.MeshBasicMaterial({color:0xf2ead8}),0,.05,.39,PI/2),B(Bx(.02,.1,.01),ember(),0,.08,.42,0,0,.6));smoke(boil,.22,1.15,0,0x3a3440,.6,5);smoke(boil,-.2,.75,0,0xe8e8f0,.3,3);
 R.chest.add(B(Bx(.98,.5,.6),M.armor,0,.28,0),B(Bx(.4,.3,.05),ember(),0,.22,.31));for(const s of['R','L']){R['hand'+s].add(B(Bx(.36,.34,.36),pm,0,-.12,0),B(Cy(.06,.06,.4,8),M.dark,0,.12,-.12));pipe(R['el'+s],V(0,0,-.12),V(0,-.3,-.14),.04,M.dark)}
 return done(R,M,G,{boiler:boil,kind:'slam'},0xff6a2a,1.15)};
/* Rivet Spider: one of Apollyx's little builders; six legs, a rivet gun for an abdomen, lays mines */
MK.rivetspider=()=>{const m=charMats({armor:0x5a4a3a,trim:PAL.brass,cloth:0,glow:PAL.sky,hair:0,skin:0}),G=new THREE.Group(),car=new THREE.Group();G.add(car);car.position.y=.8;
 car.add(B(Sp(.3,10),m.armor),B(Cy(.22,.18,.5,10),m.trim,0,0,-.4,PI/2),B(Cy(.08,.08,.3,8),m.dark,0,0,-.72,PI/2),B(Oc(.06),m.glow,.09,.12,.26),B(Oc(.06),m.glow,-.09,.12,.26),B(Oc(.04),m.glow,0,.18,.24));
 const legs=[];for(let i=0;i<6;i++){const sd=i<3?1:-1,k=i%3,L=new THREE.Group();L.position.set(sd*.2,0,.12-k*.15);L.rotation.y=sd>0?-(-.6+k*.6):PI+(-.6+k*.6);car.add(L);legs.push(L);const up=new THREE.Group();L.add(up);up.rotation.z=.7;up.add(B(Bx(.62,.06,.06),m.trim,.31,0,0));const lo=new THREE.Group();lo.position.x=.62;up.add(lo);lo.rotation.z=-2;lo.add(B(Bx(1.15,.05,.05),m.armor,.575,0,0),B(Co(.04,.12,4),m.glow,1.17,0,0,0,0,-PI/2))}   /* lower leg long enough to reach the ground from the .8 carriage */
 outlineify(G);neonize(G,PAL.sky,.25,12);G.userData.parts={legs,body:car};return G};
/* Levy Drone: a floating coin-collector from the Aerarium; a ring of coins, grabbing claws, a magenta lens */
MK.levydrone=()=>{const m=charMats({armor:0x2a2238,trim:PAL.gold,cloth:0,glow:PAL.neon,hair:0,skin:0}),G=new THREE.Group(),b=new THREE.Group();G.add(b);b.position.y=1.5;
 b.add(B(Cy(.3,.38,.36,12),m.armor),B(Sp(.18,10),m.glow,0,0,.28),B(Tr(.2,.03,4,16),m.trim,0,0,.3));const ring=new THREE.Group();b.add(ring);for(let i=0;i<10;i++){const a=i/10*TAU;ring.add(B(Cy(.08,.08,.02,10),m.trim,Math.cos(a)*.6,0,Math.sin(a)*.6,PI/2,0,a))}
 for(const sx of[-1,1]){const arm=new THREE.Group();arm.position.set(sx*.3,-.15,.1);b.add(arm);arm.add(B(Bx(.05,.4,.05),m.dark,0,-.2,0,.3),B(Co(.04,.14,4),m.trim,sx*.04,-.45,.08,2.6),B(Co(.04,.14,4),m.trim,-sx*.04,-.45,.08,2.6))}
 b.add(halo(PAL.neon,.9,0,0,.3,.7));outlineify(G);neonize(G,PAL.neon,.25,10);addTick(G,t=>{ring.rotation.y=t*1.5});G.userData.parts={body:b,flyer:1};return G};
/* Highland Falxman: a Groundborn warrior of Dacia, fur and war paint, a two-handed falx */
MK.falxman=()=>{const M=charMats({armor:0x5a4a3a,trim:PAL.copper,cloth:0x3a3a4a,glow:0x7ab8ff,hair:0x2a1a10,skin:0xa87048}),G=new THREE.Group(),R=humanoid(M,{tw:.52,hs:.35,sw:.33});
 R.head.add(B(Bx(.42,.16,.42),M.hair,0,.4,-.02),B(Bx(.05,.16,.02),M.glow,.09,.2,.19),B(Bx(.05,.16,.02),M.glow,-.09,.2,.19),B(Bx(.36,.18,.12),M.hair,0,.06,.16));
 const fur=B(roughIco(.3,17,1),new THREE.MeshStandardMaterial({color:0x7a6a5a,roughness:1,flatShading:true}),0,.48,-.04);fur.scale.set(1.5,.5,1);R.chest.add(fur);
 const fx=new THREE.Group();R.handR.add(fx);fx.add(B(Cy(.035,.035,.95,6),M.wood,0,-.1,0));for(let i=0;i<7;i++){const a=i*.22;fx.add(B(Bx(.08,.22,.03),M.steel,0,-.65-Math.sin(a)*.35,Math.cos(a)*.22-.22+i*.09,a))}fx.rotation.x=-.3;
 return done(R,M,G,{weapon:fx,kind:'heavy'},0x7ab8ff)};
/* Storm-Lantern Seer: a Groundborn shaman with a lantern staff that calls lightning */
MK.seer=()=>{const M=charMats({armor:0x3a3a4a,trim:PAL.copper,cloth:0x4a5a6a,glow:0x7ab8ff,hair:0xc8c8d0,skin:0xb08060}),G=new THREE.Group(),R=humanoid(M,{tw:.46,hs:.34});
 const robe=B(Cy(.25,.5,1.05,12),M.cloth,0,-.42,0);R.body.add(robe);R.legR.visible=R.legL.visible=false;R.head.add(B(Co(.3,.55,8),M.cloth,0,.42,-.04));
 const st=new THREE.Group();R.handL.add(st);st.add(B(Cy(.03,.03,2,6),M.wood,0,.6,0),B(Tr(.14,.02,4,12),M.trim,0,1.62,0));const lan=new THREE.Group();lan.position.y=1.45;st.add(lan);lan.add(B(Cy(.09,.09,.22,6),M.trim),B(Oc(.07),M.glow),halo(0x7ab8ff,1,0,0,0,.8));
 for(let i=0;i<5;i++)R.chest.add(B(Sp(.04,5),M.glow,-.2+i*.1,.5,.2));return done(R,M,G,{staff:st,kind:'cast'},0x7ab8ff)};
/* Frieze Echo: a carved legionary stepping out of the Column's frieze, glowing seams of the old light */
MK.echo=()=>{const st=new THREE.MeshStandardMaterial({color:0xd8d0bc,roughness:.85,flatShading:true}),M=charMats({armor:0xd8d0bc,trim:0xc8b88a,cloth:0xc8bca0,glow:0xffe6a0,hair:0,skin:0xd8d0bc}),G=new THREE.Group();
 const R=humanoid(Object.assign({},M,{armor:st,skin:st,dark:st}),{tw:.54,hs:.34,sw:.33,noFace:true});R.head.add(B(Sp(.235,8),st,0,.22,0),B(Bx(.6,.1,.1),M.trim,0,.46,0),B(Bx(.3,.04,.04),M.glow,0,.2,.22));
 const sh=new THREE.Group();R.handL.add(sh);sh.position.set(0,-.06,.1);sh.add(B(Bx(.62,.95,.08),st,0,0,0),B(Sp(.1,6),M.trim,0,0,.06));
 const gl=new THREE.Group();R.handR.add(gl);gl.add(B(Bx(.08,.08,.16),M.trim,0,-.05,0),B(Bx(.1,.04,.55),st,0,-.05,.38));cracks(R.chest,5,.3,0,.5,101,new THREE.MeshBasicMaterial({color:0xffe6a0}));
 const g=done(R,M,G,{shield:sh,shieldHand:true,weapon:gl,kind:'spear'},0xffe6a0);addTick(g,t=>{st.emissive=st.emissive||new THREE.Color();st.emissive.setRGB(.15+Math.sin(t*3)*.08,.12,.05)});return g};
/* Laurel Sentinel: Optimar's praetorian, half Heaven and half Hell, a glaive of neon laurel */
MK.sentinel=()=>{const M=charMats({armor:PAL.ivory,trim:PAL.gold,cloth:PAL.purple,glow:PAL.laurel,hair:0xe8e0d0,skin:0xe6c2a0}),G=new THREE.Group(),R=humanoid(M,{tw:.56,hs:.35,sw:.35}),ob=obs(),em=ember();
 R.head.add(B(Sp(.24,10),M.armor,0,.24,0),B(Bx(.36,.05,.04),M.glow,0,.2,.22),B(Co(.04,.25,4),ob,-.14,.5,0,0,0,.5),B(Bx(.5,.1,.08),M.glow,.05,.48,0));R.chest.add(B(Bx(.32,.5,.46),ob,-.16,.28,0),B(Bx(.05,.35,.02),em,-.15,.28,.235));
 const wR=featherWing(M.armor,M.glow,M.trim,.8),wL=batWing(ob,brass(),em,.75);wR.position.set(.15,.45,-.25);wL.position.set(-.15,.45,-.25);wL.scale.x*=-1;R.chest.add(wR,wL);
 const gv=new THREE.Group();R.handR.add(gv);gv.add(B(Cy(.03,.03,1.9,6),brass(),0,.2,.05,PI/2*0));for(let i=0;i<7;i++){const a=i*.35;gv.add(B(Oc(.07),i%2?M.glow:M.trim,Math.sin(a)*.06,1.05+i*.08,0))}gv.add(B(Bx(.06,.5,.16),M.glow,0,1.4,0));gv.rotation.x=.4;
 return done(R,M,G,{weapon:gv,wings2:[wR,wL],kind:'spear'},PAL.laurel)};

/* =====================================================================  STORY CHARACTERS  ===================================================================== */
MK.herald=()=>{const M=charMats({armor:PAL.ivory,trim:PAL.gold,cloth:PAL.purple,glow:PAL.sky,hair:0x2a1a14,skin:0xc98e6a}),G=new THREE.Group(),R=humanoid(M,{tw:.48,hs:.34});
 R.head.add(B(Bx(.4,.14,.4),M.hair,0,.38,0),B(Cy(.24,.26,.12,10),M.cloth,0,.48,0),B(Bx(.3,.04,.02),M.glow,0,.48,.25));const tr=new THREE.Group();R.handR.add(tr);tr.add(B(Cy(.02,.04,.8,8),brass(),0,-.05,.35,PI/2),B(Co(.12,.2,10),brass(),0,-.05,.78,-PI/2));
 const ban=new THREE.Group();ban.position.set(0,0,0);tr.add(ban);ban.add(B(Bx(.3,.35,.02),M.cloth,0,-.25,.5),B(Bx(.12,.12,.025),M.glow,0,-.25,.5,0,0,PI/4));
 const robe=B(Cy(.24,.46,.95,12),M.cloth,0,-.38,0);R.body.add(robe);R.legR.visible=R.legL.visible=false;return done(R,M,G,{weapon:tr,kind:'cast',npc:1},PAL.sky)};
MK.brann=()=>{const M=charMats({armor:0x5a4030,trim:PAL.brass,cloth:0x7a5a3a,glow:0xffb347,hair:0x8a5a2a,skin:0xb07a52}),G=new THREE.Group(),R=humanoid(M,{tw:.62,th:.55,hs:.36,sw:.38,ul:.3,fl:.3});
 R.head.add(B(Bx(.4,.2,.18),M.hair,0,.05,.16),B(Bx(.36,.08,.38),M.hair,0,.36,0));for(const x of[-.08,.08])R.head.add(B(Cy(.06,.06,.04,8),M.trim,x,.33,.18,PI/2));R.chest.add(B(Bx(.56,.7,.05),std(0x6a4a30),0,.05,.22));
 R.kneeL.children.forEach(c=>{if(c.isMesh)c.visible=false});R.kneeL.add(B(Cy(.04,.04,.3,6),brass(),0,-.15,0),B(Bx(.18,.08,.25),brass(),0,-.3,.04));
 const wr=new THREE.Group();R.handR.add(wr);wr.add(B(Bx(.05,.05,.6),std(0xa0a4b0,{metalness:.8}),0,-.05,.25),B(Tr(.07,.025,4,10,PI*1.5),std(0xa0a4b0,{metalness:.8}),0,-.05,.56));
 return done(R,M,G,{weapon:wr,kind:'heavy',npc:1},0xffb347)};
MK.ilsabet=()=>{const M=charMats({armor:0x4a4a5a,trim:PAL.copper,cloth:0x5a4a5a,glow:0x7ab8ff,hair:0xd8d8e0,skin:0xb08870}),G=new THREE.Group(),R=humanoid(M,{tw:.44,hs:.33});
 const robe=B(Cy(.24,.48,1,12),M.cloth,0,-.4,0);R.body.add(robe);R.legR.visible=R.legL.visible=false;R.head.add(B(Bx(.4,.4,.2),M.hair,0,.2,-.14),B(Co(.28,.4,8),std(0x3a3a4a),0,.42,-.04));
 R.chest.rotation.x=.25;const cane=new THREE.Group();R.handR.add(cane);cane.add(B(Cy(.025,.025,1.1,6),M.wood,0,-.45,0),B(Cy(.08,.08,.16,6),M.trim,0,.05,.12),B(Oc(.06),M.glow,0,.05,.12),halo(0x7ab8ff,.7,0,.05,.12,.8));
 return done(R,M,G,{weapon:cane,kind:'cast',npc:1},0x7ab8ff)};

/* =====================================================================  SKY KIT: MORE PIECES  ===================================================================== */
const ROM=['','','','','','','','','','','','','','','','','','','','','','','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII'];
MK.chportal=o=>{o=o||{};const n=o.n||22,c=o.c||PAL.sky,G=new THREE.Group(),s=stoneM(),pm=brass();G.add(B(Cy(2.6,2.9,.4,20),s,0,.2,0),B(Tr(2.6,.08,4,40),neonB(c),0,.42,0,PI/2));
 for(const sx of[-1,1])G.add(B(Bx(.6,5.4,.8),s,sx*2.1,2.9,0),B(Bx(.7,.3,.9),pm,sx*2.1,5.6,0),B(Bx(.08,5,.84),neonB(c),sx*1.78,2.9,0));G.add(B(Tr(2.1,.32,6,24,PI),s,0,5.6,0),B(Tr(2.1,.06,4,24,PI),neonB(c),0,5.6,.34));
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.75,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.45,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));disc.position.y=3.4;disc.scale.y=1.55;G.add(disc);
 const sw=new THREE.Group();sw.position.y=3.4;G.add(sw);for(let i=0;i<14;i++){const m=B(Bx(.12,.12,.12),neonB(i%2?c:0xffffff),0,0,0);sw.add(m)}
 const lab=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),textTex(ROM[n]||String(n),'#'+c.toString(16).padStart(6,'0')));lab.position.set(0,6.6,.1);G.add(lab);const lab2=lab.clone();lab2.rotation.y=PI;lab2.position.z=-.1;G.add(lab2);
 outlineify(G);addTick(G,t=>{disc.material.opacity=.35+Math.sin(t*3)*.12;sw.children.forEach((m,i)=>{const a=t*1.6+i/14*TAU;m.position.set(Math.cos(a)*1.6,Math.sin(a)*2.5,0)})});G.userData.parts={prop:1};return G};
MK.sunwell=()=>{const G=new THREE.Group(),s=stoneM(0x8a7a6a),pm=std(PAL.copper,{metalness:.6});G.add(B(Cy(2.4,2.8,1.2,16),s,0,.6,0),B(Cy(1.8,1.8,.1,16),new THREE.MeshBasicMaterial({color:0xffd27a}),0,1.19,0),halo(0xffd27a,4,0,1.4,0,.5));
 for(let i=0;i<8;i++){const a=i/8*TAU;G.add(B(Bx(.4,1.8,.4),s,Math.cos(a)*2.6,.9,Math.sin(a)*2.6))}for(const sx of[-1,1])G.add(B(Bx(.2,3.4,.2),pm,sx*1.9,1.7,0));G.add(B(Bx(4,.2,.2),pm,0,3.4,0),B(Cy(.02,.02,2.1,4),std(0x3a3a3a),0,2.3,0),B(Cy(.3,.25,.5,8),pm,0,1.4,0));
 outlineify(G);G.userData.parts={prop:1};return G};
MK.watchtower=()=>{const G=new THREE.Group(),s=stoneM(0x7a6a5a),wd=std(0x5a3a22),pm=std(PAL.copper,{metalness:.6});G.add(B(Cy(1.8,2.2,7,8),s,0,3.5,0),B(Cy(2.3,2.3,.4,8),wd,0,7.2,0));for(let i=0;i<8;i++){const a=i/8*TAU;G.add(B(Bx(.5,.9,.5),s,Math.cos(a)*2,7.8,Math.sin(a)*2))}
 G.add(B(Co(2.4,2.4,8),wd,0,9.6,0),B(Cy(.04,.04,3,5),wd,0,11.5,0));const dr=new THREE.Group();dr.position.set(0,12.6,0);G.add(dr);dr.add(B(Sp(.25,8),pm),B(Co(.15,.35,6),pm,0,0,.3,PI/2));for(let i=0;i<5;i++)dr.add(B(Cy(.2-i*.03,.18-i*.03,.4,8),i%2?std(0x3a3a4a):pm,0,0,-.3-i*.38,PI/2));
 G.add(B(Bx(.6,1,.05),new THREE.MeshBasicMaterial({color:0x7ab8ff}),0,4.5,1.95));outlineify(G);addTick(G,t=>{dr.rotation.y=Math.sin(t*.7)*.6;dr.children.forEach((c,i)=>{if(i>1)c.position.x=Math.sin(t*4-i)*.05*i})});G.userData.parts={prop:1};return G};
MK.stormlantern=()=>{const G=new THREE.Group(),wd=std(0x4a3a2a),pm=std(PAL.copper,{metalness:.6});G.add(B(Cy(.12,.16,3.4,6),wd,0,1.7,0),B(Bx(.9,.1,.1),wd,.4,3.3,0));const l=new THREE.Group();l.position.set(.8,2.9,0);G.add(l);l.add(B(Cy(.18,.18,.42,6),pm),B(Oc(.14),new THREE.MeshBasicMaterial({color:0x7ab8ff})),halo(0x7ab8ff,1.4,0,0,0,.8));outlineify(G);addTick(G,t=>{l.rotation.z=Math.sin(t*1.7)*.15});G.userData.parts={prop:1};return G};
MK.deckcannon=()=>{const G=new THREE.Group(),pm=brass(),ob=obs();G.add(B(Cy(.8,.9,.4,12),ob,0,.2,0),B(Bx(1,.6,1),pm,0,.7,0));const br=new THREE.Group();br.position.y=.9;G.add(br);br.add(B(Cy(.25,.32,2.4,12),ob,0,0,1,PI/2),B(Tr(.33,.05,4,14),pm,0,0,.3),B(Tr(.28,.05,4,14),pm,0,0,2.1),B(Cy(.2,.2,.05,12),new THREE.MeshBasicMaterial({color:PAL.neon}),0,0,2.22,PI/2));
 for(const sx of[-1,1])G.add(B(Cy(.4,.4,.1,12),pm,sx*.55,.6,0,0,0,PI/2));outlineify(G);smoke(br,0,.1,2.3,0x5a5060,.35,3);G.userData.parts={prop:1};return G};
MK.lift=()=>{const G=new THREE.Group(),pm=brass(),s=stoneM();G.add(B(Cy(1.6,1.6,.3,16),s,0,.15,0),B(Tr(1.6,.06,4,32),neonB(PAL.sky),0,.32,0,PI/2));for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;G.add(B(Cy(.06,.06,10,6),pm,Math.cos(a)*1.4,5,Math.sin(a)*1.4))}
 G.add(B(Tr(1.45,.08,4,24),pm,0,10,0,PI/2));const plat=new THREE.Group();G.add(plat);plat.add(B(Cy(1.25,1.25,.15,16),std(0x6a5a4a)),B(Tr(1.25,.04,4,28),neonB(PAL.neon),0,.1,0,PI/2));
 outlineify(G);addTick(G,t=>{plat.position.y=.4+(Math.sin(t*.5)*.5+.5)*9});G.userData.parts={prop:1,walk:{deck:'moving'}};return G};

/* =====================================================================  CAELIFEX: THE EXPLORABLE HUB  ===================================================================== */
const PORTALS=[{n:22,on:'crown',dx:0,dz:20,c:0xff7a5a,name:'Pillarfall Steppe',why:'At the Crown Forum’s south rim, where the first pillar meets the steppe far below.'},
 {n:23,on:'docks',dx:-4,dz:-8,c:0xff4f7a,name:'The Gale Armada',why:'On the Galleon Docks, beside the berth of the Lantern Gull.'},
 {n:24,on:'heaven',dx:9,dz:-8,c:0xffa04a,name:'The Pontifex Span',why:'At the far bridgehead of the Gilded Quarter, where the Span runs east into the sunrise.'},
 {n:25,on:'crown',dx:-8,dz:9,c:0xff4fd8,name:'Forum Caelum',why:'In the Crown Forum’s plaza, under the billboards and the colonnade.'},
 {n:26,on:'gardens',dx:-6,dz:5,c:0x7ab8ff,name:'Dacia Below',why:'At the Undersky Well in the Hanging Gardens: a hole in the clouds with the shaded highlands under it.'},
 {n:27,on:'root',dx:0,dz:0,c:0xffa040,name:'The Spiral Archive',why:'On the Root Terrace that rings the Crown Forum’s oldest pillar, below the island: the Column’s doorway.'},
 {n:28,on:'crown',dx:5,dz:-5,c:0xff2fb8,name:'The Crown Minaret',why:'At the foot of the Crown Minaret, whose lift climbs to the summit.'}];
B4M.PORTALS=PORTALS;
const OLD_D=B4M.diorama;
B4M.diorama=o=>{const G=OLD_D(o),I={};for(const is of B4M.ISLANDS)I[is.id]=is;const C=I.crown;
 const put=(k,x,y,z,s,r,opt)=>{const m=MK[k](opt);m.position.set(x,y,z);if(s)m.scale.setScalar(s);m.rotation.y=r||0;G.add(m);return m};
 /* the Root Terrace: a ring platform around the Crown Forum's central pillar, with a spiral stair up to the island */
 I.root={id:'root',x:0,z:0,y:-8};const rt=new THREE.Group();rt.position.set(0,-8,0);G.add(rt);const s=stoneM(),pm=brass();rt.add(B(Cy(11,10,1.2,28),s,0,-.6,0),B(Tr(11,.1,4,56),neonB(0xffa040),0,0,0,PI/2));for(let i=0;i<14;i++){const a=i/14*TAU;rt.add(B(Bx(.1,1.1,.1),pm,Math.cos(a)*10.7,.55,Math.sin(a)*10.7))}
 const pt=(r,a,y)=>V(Math.cos(a)*r,y,Math.sin(a)*r),P0=pt(10.5,0,-8),PA=pt(17.5,PI/3,3),P1=pt(22.6,2*PI/3,14);G.add(MK.span({a:P0,b:PA,c:0xffa040}),MK.span({a:PA,b:P1,c:0xffa040}));
 const land=new THREE.Group();land.position.copy(PA);G.add(land);land.add(B(Cy(3,2.6,.6,16),s,0,-.3,0),B(Tr(3,.06,4,32),neonB(0xffa040),0,0,0,PI/2));for(let i=0;i<3;i++){const a=i/3*TAU;pipe(land,V(Math.cos(a)*2.6,0,Math.sin(a)*2.6),V(Math.cos(a)*1.2,9,Math.sin(a)*1.2),.05,pm)}
 /* portals */
 for(const p of PORTALS){const is=I[p.on];const y=is.id==='root'?-6:is.y;const x=is.x+p.dx,z=is.z+p.dz;put('chportal',x,y,z,1,Math.atan2(-p.dx||0,-p.dz||1)+PI,{n:p.n,c:p.c})}
 /* the minaret lift, lanterns, cannons on the docks, storm lanterns around the Undersky Well */
 put('lift',C.x+3,C.y,C.z-3,1.2);const D=I.docks;put('deckcannon',D.x-6,D.y,D.z-6,1,PI/2);put('deckcannon',D.x-6,D.y,D.z+9,1,PI/2);
 const Gd=I.gardens;const well=new THREE.Mesh(new THREE.CircleGeometry(3.2,32),new THREE.MeshBasicMaterial({color:0x0a1030}));well.rotation.x=-PI/2;well.position.set(Gd.x-6,Gd.y+.08,Gd.z+1.5);G.add(well);G.add(B(Tr(3.2,.15,5,40),neonB(0x7ab8ff),Gd.x-6,Gd.y+.12,Gd.z+1.5,PI/2));for(let i=0;i<4;i++){const a=i/4*TAU+.4;put('stormlantern',Gd.x-6+Math.cos(a)*4.4,Gd.y,Gd.z+1.5+Math.sin(a)*4.4,.8,-a)}
 for(const k of['foundry','heaven','docks','gardens']){const is=I[k];for(let i=0;i<6;i++){const a=i/6*TAU+.3;const lp=new THREE.Group();lp.position.set(is.x+Math.cos(a)*(is.r*.55),is.y,is.z+Math.sin(a)*(is.r*.55));G.add(lp);lp.add(B(Cy(.06,.08,2.6,6),pm,0,1.3,0),B(Oc(.18),neonB(k==='foundry'?0xff6a2a:PAL.sky),0,2.7,0))}}
 const hl=put('herald',C.x+2,C.y,C.z+15,1.4,PI);return G};
})();

/* ---- workshop: book4-data.js ---- */
/* =====================================================================================================
   BOOK IV · CAELIFEX — concept data: the book, seven chapters, four champions, six enemies, seven bosses, the sky kit.
   Every ability names the animation clip it plays and the effects it shows, so the window can preview it,
   and so the game port can read the same table.
   ===================================================================================================== */
const B4D=(()=>{
const BOOK={num:'IV',title:'Caelifex',sub:'The Builders of the Open Sky',chapters:'Chapters XXII–XXVIII',
 tag:'Magnitude of creation. Brevity of presence.',
 synopsis:['When Corinth wrote its one line across the Unwritten Sky, the realms settled. In Book IV, that line begins to build.',
  'Overnight, white pillars of cloudstone rise out of the fields. On top of them, a kingdom lays itself out in the clouds: brass and neon minarets, monolithic towers, sky bridges on piers that stand on nothing, and a fleet of zeppelins and aerial dreadnoughts pushing its border outward a league at a time. It is not Heaven and it is not Hell. It is the new thing the Corinthians dreamed of when they were first forged: Caelifex, the kingdom of the sky-builders.',
  'Its Imperator is Optimar, the Best of Builders, the Corinthians’ first dream of creation given a body. He has promised that when the kingdom is finished, its grace will fall like rain on everything beneath it. But every new pillar puts a little more of the land in shade, and the people below have started to ask who the grace is for.',
  'Book IV follows the expansion from the ground up and the sky down: across the Gale Armada, over the Pontifex Span, through the Forum of the Four Winds and into Dacia Below, where King Deceval will not bow. Then it climbs inside the oldest pillar of all and finds the Aurealium Order’s own founding carved there, and the truth about where the Neon Codex came from.'],
 themes:[['🏛','Magnitude of creation','Everything here is built enormous: pillars, bridges, a forum on floating islands. The kingdom is splendid, and it is terrifying.'],
  ['🌫','Brevity of presence','Cloudstone does not last. Bridges assemble and dissolve, Fleetings exist for three seconds, pillars crumble. The book asks what a builder owes the ground once the building is done.'],
  ['🦅','Expansion and its cost','Modelled on Trajan, the emperor who carried Rome to its greatest extent: roads, a famous bridge, a great forum, a spiral column of victories, and the conquered kingdom of Dacia.'],
  ['📜','The Order’s foundation','The Aurealium Order began as a legion. The Neon Codex began as a column. The “page kept blank” from Book I was the empty space at the top of it.']],
 returning:[['Starr','The Order’s champion, sent up to ask the sky what it wants.'],['Corinth','Recognises its own handwriting in the first pillar and feels responsible for everything that follows.'],['Lucia and Luxio','Arrive in Chapter XXVIII with the Corinthian host.'],['Aequa Lis','Weighs the kingdom’s census against the Groundborn’s testimony in Chapter XXV.']]};

/* ---------- seven chapters ---------- */
const CH=[
 {n:22,id:'ch22',title:'The Line Made Stone',place:'Pillarfall Steppe',sky:[0x0c1440,0xff7a5a],boss:'columnar',enemies:['cogwing','mason','signifer'],ally:'aerin',
  intro:'The morning after the realms settled, the farmers of the steppe woke to a forest of white stone. Sky pillars stood where the wheat had been, each crowned in brass and humming with neon. Far above them, a city was already being laid out in the clouds.',
  beats:[['Shade over the wheat','Starr and Corinth arrive as the farmers measure how far the shade has spread. Corinth goes very quiet: the pillars are written in its hand.'],
   ['A wingwright falls','Aerin Vale crash-lands her glider in a barley field. She was sent to survey “the empty land below” and did not know anyone lived here.'],
   ['Ride the rising stone','Nimbus Masons raise new pillars mid-fight. Ride one up as it grows, past Cogwing swarms, to the brass crown at the top.'],
   ['The Spiral Herald','The first pillar wakes: Columnar, its frieze carved with the kingdom’s victories before they have happened.']],
  outro:'When Columnar falls still, one band of its frieze is left blank. “It’s waiting for us to win something,” Aerin says. Corinth puts its hand on the stone and says nothing at all.',
  mech:['Rising pillars make and break cover during fights','Shade zones: standing in a pillar’s shadow slows health regeneration','Set piece: ride a pillar from the steppe to the clouds']},
 {n:23,id:'ch23',title:'The Dreadnought Wind',place:'The Gale Armada',sky:[0x0a0f2e,0xff4f7a],boss:'aquilon',enemies:['skiff','legionary','cogwing'],ally:'odalys',
  intro:'The kingdom’s border does not stand still. It moves on the Gale Armada: zeppelins, gunboats and the aerial dreadnought Imperatrix Ventorum, pushing the edge of the sky outward a league at a time. Captain Odalys Brightwell runs cargo to both the sky and the land, and she offers the company a ride. For a price.',
  beats:[['The Lantern Gull','Board Odalys’s zeppelin at a cloud dock where Groundborn porters load crates bound for the kingdom.'],
   ['Running battle','Fight across swinging gondolas while Ballista Skiffs strafe and Sky Legionaries jet across the gaps.'],
   ['Grapple the giant','Odalys fires a line into the Imperatrix Ventorum’s hull. Climb the dreadnought under its broadside guns.'],
   ['The ship’s mind','The dreadnought is steered by Aquilon, an eagle-shaped war engine that thinks the whole fleet at once.']],
  outro:'In Aquilon’s log, the last entry reads: “Border advanced forty leagues. Population below: not recorded.” Odalys tears out the page and keeps it.',
  mech:['Wind lanes push you across the deck, and toward its edges','Moving arena: the deck tilts during broadsides','Grapple points between ships (Odalys’s Grapple Line in story form)']},
 {n:24,id:'ch24',title:'The Bridge Over Nothing',place:'The Pontifex Span',sky:[0x101a4a,0xffa04a],boss:'apollyx',enemies:['mason','fleeting','skiff'],ally:'aerin',
  intro:'The kingdom reaches east on the Pontifex Span: twenty piers standing on cloud, arches of white stone and brass, a road across a sky with nothing under it. It is the most beautiful thing anyone has ever built, and it is not finished. It is never finished.',
  beats:[['Built ahead of you','Span segments assemble in front of you as you walk, and dissolve behind you. Keep moving.'],
   ['The apprentices','Apollyx’s apprentice builders work faster than they think. Fleetings, built and forgotten, haunt the arches.'],
   ['The shadow below','From the middle of the Span, you can see its shadow on the land: a long dark arrow, pointing at the mountains of Dacia.'],
   ['The Bridgewright','Apollyx, the Bridgewright, builds faster than anyone can ask him why.']],
  outro:'“A bridge is a promise to arrive,” Apollyx says, folding his legs. Aerin asks: “Arrive where?” He points down the Span, toward the shadowed mountains, and cannot say why that makes him uneasy.',
  mech:['Bridge segments appear and dissolve on a rhythm: falling returns you to the last pier','Crane hooks swing across the path','Cloud pockets hide the gaps']},
 {n:25,id:'ch25',title:'The Forum of the Four Winds',place:'Forum Caelum',sky:[0x12082e,0xff4fd8],boss:'census',enemies:['legionary','signifer','cogwing'],ally:'vellum',
  intro:'At the heart of the kingdom, floating islands are chained into a forum: neon markets, brass bath-houses, a column of laws and the Aerarium, the sky treasury. The kingdom is celebrating. Groundborn workers, lifted up by contract, are setting out the lanterns.',
  beats:[['The Archivist','Magister Vellum, sent by the Order to record the kingdom’s founding, joins the company. She notices that the forum’s inscriptions use the Order’s oldest letters.'],
   ['Counted','The Census Engine counts everyone in the forum. The Groundborn are recorded under “materials”.'],
   ['The riot of lanterns','A riot breaks out, and in the middle of it you meet Tavi, a Groundborn runner smuggling families back down to the land.'],
   ['The Census Engine','It tallies, it levies, and it will not stop counting.']],
  outro:'Vellum traces the letters on the column of laws. “These are not new letters,” she says. “These are ours.” Aequa Lis is asked to weigh the census against the Groundborn’s testimony. She refuses to weigh people as materials.',
  mech:['“Tallied” marks stack on you; five stacks audit you (a short stun)','The forum islands drift apart and together','Punch-card laser grids on the floor']},
 {n:26,id:'ch26',title:'Dacia Below',place:'The Undersky',sky:[0x05070f,0x3a4a8a],boss:'deceval',enemies:['legionary','mason','fleeting'],ally:'tavi',
  intro:'Through the clouds and down, into the land beneath the kingdom. The highlands of Dacia have not seen full sun in a season. Their citadels are lit by storm-lanterns, and their king, Deceval, has raised the draco standard against the sky.',
  beats:[['Tavi’s road home','Tavi leads the company down the smugglers’ path. The fields are pale; the wells are dry where the pillars drank them.'],
   ['The legion descends','Sky Legionaries come down to take a sun-well for the kingdom. Choose to defend it.'],
   ['The howling standard','Deceval’s draco howls in the storm wind. He sees the company come down from the sky, and does not see anything else.'],
   ['The Unbowed','A king fighting for his people’s sun, against champions who came from the clouds.']],
  outro:'Deceval is beaten, and will not kneel, and nobody asks him to. He gives Tavi the draco and says: “Carry it up there. Make them hear it.” This is the turning point of the book.',
  mech:['Storm wind from the draco pushes and slows','Rockfall from the pillar roots above','Defend the sun-wells: a mixed objective fight']},
 {n:27,id:'ch27',title:'The Column of Every Victory',place:'The Spiral Archive',sky:[0x140c05,0xffa040],boss:'legate',enemies:['fleeting','signifer','legionary'],ally:'vellum',
  intro:'Vellum takes the company into the root of the kingdom’s very first pillar. It is hollow. Spiralling up the inside wall, scene after scene, is a frieze of a legion carrying a star.',
  beats:[['The First Legion','Before the Aurealium Order kept the Aurealia, a legion carried it, from realm to realm. It carved every victory into the spiral of a column.'],
   ['A hundred and fifty-five scenes','Climb the spiral and relive the scenes: marches, bridges, sieges, a star raised over burning walls.'],
   ['The first Codex','The column was the first Neon Codex. At its top, the legion stopped, unwound the column into a book, and swore to keep, not to conquer.'],
   ['The First Legate','At the summit waits the Order’s founder, as an echo in the stone. He wants Optimar to finish what he started.']],
  outro:'The “page kept blank” in Book I was the empty space at the top of the column, saved for the next conquest. The Legate kneels: “We stopped because we were afraid of what the top would say. Do better than stopping.”',
  mech:['Spiral climb arena that rotates as you rise','Frieze echoes: ghost legionaries step out of the walls','Lore beat: the Order’s founding, told in the frieze']},
 {n:28,id:'ch28',title:'The Grace That Falls',place:'The Crown Minaret of Caelifex',sky:[0x05061a,0xff2fb8],boss:'optimar',enemies:['legionary','cogwing','skiff','fleeting'],ally:'all',
  intro:'Optimar, Imperator of the Open Sky, climbs the Crown Minaret to carve the last band of the column: the sky itself. When it is finished, the kingdom’s grace will fall like rain. But it will fall only on what the kingdom has claimed.',
  beats:[['Every ally','Odalys’s fleet breaks the Armada line. Tavi carries the draco up the Span. Aerin flies the company to the minaret. Lucia, Luxio and the Corinthian host arrive.'],
   ['The Builder','Optimar raises pillars and aqueducts of light around the summit.'],
   ['The Conqueror','He calls the dreadnoughts and pushes the border at you as a wall of light.'],
   ['The Grace','He begins the rain. Stand under the falling bridges as they become shelter, and carve the last band yourself.']],
  outro:'Optimar learns brevity: “A builder who never leaves is only a wall.” He lets the kingdom’s grace fall on every land at once. The sky bridges lower and become roads; the pillars become aqueducts that carry light down. The last band of the column is not a victory. It is a road. The sky is still full of towers, but now they have doors at the bottom.',
  mech:['Three-phase finale: Builder, Conqueror, Grace','Falling bridges become shelter from the rain of grace','All Book IV allies fight beside you']}];

/* ---------- four champions ---------- */
const CHAMPS=[
 {key:'aerin',name:'Aerin Vale',title:'Wingwright Lancer',role:'Aerial bruiser',col:'#5ad8ff',origin:'Born in the cloud city and trained at the Wingwright Academy. She had never stood on the ground until her glider failed over Pillarfall Steppe. Brave, quick, and newly certain that the kingdom’s maps are wrong.',
  passive:['Thermals','Hold jump while falling to glide. Attacks made in the air deal 20% more damage.'],basic:['Lance Combo','Three thrusts; the third pierces through the first enemy.','combo'],
  abilities:[{k:'Q',n:'Updraft Lance',d:'Lunge 7 m forward on a gust, lifting every enemy you pass. Kills refund half the cooldown.',cd:7,clip:'dash',fx:[[.15,'wind',{c:0x5ad8ff,len:7}],[.5,'ring',{c:0x5ad8ff,r:2.5,z:5}]]},
   {k:'E',n:'Gyre Dive',d:'Leap high and spiral down onto an area. The 5 m slam leaves a wind vortex that pulls enemies in for 3 s.',cd:11,clip:'leap',fx:[[.85,'ring',{c:0x5ad8ff,r:5,z:3}],[.88,'zone',{c:0x5ad8ff,r:3,z:3,dur:3}],[.9,'burst',{c:0xffffff,z:3}]]},
   {k:'R',n:'Squall Banner',d:'Plant an eagle banner. For 8 s, allies inside glide and attack 25% faster; lightning strikes one enemy inside every second.',cd:70,clip:'plant',fx:[[.55,'pillar',{c:0x5ad8ff,z:1.2,h:7}],[.6,'zone',{c:0x5ad8ff,r:6,z:1.2,dur:4}],[.7,'lightning',{c:0xbfefff,n:4}]]}],
  anims:['Idle: wings flex, lance resting','Run: wings folded tight','Glide: wings spread, body forward','Lance Combo (3 hits)','Updraft lunge','Gyre Dive spiral and slam','Banner plant','Victory salute'],
  clips:['idle','run','glide','combo','dash','leap','plant','victory']},
 {key:'odalys',name:'Odalys Brightwell',title:'Zeppelin Corsair',role:'Ranged damage and utility',col:'#ffb347',origin:'Captain of the zeppelin Lantern Gull. She runs cargo to the sky and the land alike and owes money to both. Puffin, her pocket blimp drone, marks targets and carries her lunch.',
  passive:['Ballast','After standing still for 1 s, her shots steady: +30% range and they pierce one enemy.'],basic:['Rotary Volley','Hold to fire; the barrels spin up, firing faster the longer you hold.','fire'],
  abilities:[{k:'Q',n:'Broadside',d:'A cone of seven shells that knocks enemies back. Puffin-marked enemies take double from the centre shell.',cd:8,clip:'broadside',fx:[[.3,'volley',{c:0xffb347,n:7,spread:.7,len:10}],[.3,'burst',{c:0xffb347,z:1}]]},
   {k:'E',n:'Grapple Line',d:'Fire a hook. On terrain, reel yourself to it; on a small enemy, reel it to you.',cd:9,clip:'grapple',fx:[[.25,'beam',{c:0xc8913a,len:9,w:.04,dur:.5}],[.55,'ring',{c:0xffb347,r:1.5,z:8}]]},
   {k:'R',n:'Call the Lantern Gull',d:'Her zeppelin flies over the target line and carpet-bombs it: six blasts, each leaving burning ground for 3 s.',cd:80,clip:'flare',fx:[[.4,'flare',{c:0xff5a3a}],[.6,'bombs',{c:0xffb347,n:6,len:12}]]}],
  anims:['Idle: barrels idling, Puffin bobbing','Run with coat flaring','Rotary Volley (spin-up)','Broadside recoil','Grapple throw and reel','Signal flare','Crank reload'],
  clips:['idle','run','fire','broadside','grapple','flare','reload','victory']},
 {key:'tavi',name:'Tavi of the Groundborn',title:'Rootrunner',role:'Melee skirmisher and tank',col:'#9dff7a',origin:'Grew up in the highlands of Dacia in the kingdom’s shade. King Deceval’s nephew. Smuggles families back down to the land, one contract at a time. Fights low, fast and angry, and is learning to be less angry.',
  passive:['Groundsense','While grounded: +25% damage to flying or airborne enemies, and your hits slow them.'],basic:['Falx Sweep','Two hooking cuts; the second drags small enemies a step toward you.','slash'],
  abilities:[{k:'Q',n:'Falx Hook',d:'Hook an enemy 5 m away and pull it to you. Flyers are yanked to the ground and stunned for 1 s.',cd:8,clip:'hook',fx:[[.3,'beam',{c:0x9dff7a,len:5,w:.05,dur:.4}],[.5,'ring',{c:0x9dff7a,r:1.2,z:1}]]},
   {k:'E',n:'Burrowstep',d:'Dive into the earth, travel 6 m and erupt, knocking enemies up. Leaves a dust snare that slows for 2 s.',cd:10,clip:'burrow',fx:[[.2,'burst',{c:0x9a7a5a}],[.75,'ring',{c:0x9dff7a,r:2.5,z:5}],[.78,'zone',{c:0x9a7a5a,r:2,z:5,dur:2}]]},
   {k:'R',n:'Unbowed Stand',d:'Plant your feet for 6 s: take 50% less damage and taunt nearby enemies. Every hit you take charges a final shockwave.',cd:75,clip:'roar',fx:[[.3,'ring',{c:0x9dff7a,r:4}],[.35,'dome',{c:0x9dff7a,r:1.6,dur:2.5}],[.95,'ring',{c:0xffffff,r:6}]]}],
  anims:['Idle: crouched, falx low','Run: low to the ground','Falx Sweep (2 hits)','Hook throw and pull','Burrow dive and erupt','Roar and shockwave','Sling shot'],
  clips:['idle','run','slash','hook','burrow','roar','sling','victory']},
 {key:'vellum',name:'Magister Vellum',title:'Archivist of the Column',role:'Caster and support',col:'#ffe6a0',origin:'An archivist of the Aurealium Order, sent to record the kingdom’s founding. The first person in an age to read the letters on the Column of Every Victory, and the last to want to. A spiral frieze of stone tiles orbits her, unwinding when she writes.',
  passive:['Annotation','Damaging an enemy annotates it: annotated enemies take 10% more damage from allies. Three annotations stun for 1 s.'],basic:['Stylus Bolt','A homing glyph from the stylus.','cast'],
  abilities:[{k:'Q',n:'Frieze Bolt',d:'Three spinning stone tiles that bounce between annotated enemies.',cd:6,clip:'cast',fx:[[.4,'volley',{c:0xffe6a0,n:3,spread:.3,len:9,tile:1}]]},
   {k:'E',n:'Carve Ward',d:'Raise a carved frieze wall in front of you. It blocks projectiles for 5 s, and allies behind it regenerate.',cd:14,clip:'raise',fx:[[.45,'wall',{c:0xf2ead8,z:2.2,w:4,dur:3}]]},
   {k:'R',n:'Unwind the Column',d:'The helix around her unwinds into a spiralling beam for 3 s that pierces and pushes enemies back.',cd:80,clip:'channel',fx:[[.2,'beam',{c:0xffe6a0,len:14,w:.4,dur:2.2}],[.2,'spiral',{c:0xffe6a0,len:14,dur:2.2}]]}],
  anims:['Idle: helix slowly orbiting','Float-walk','Stylus cast','Raise the ward','Channel (helix unwinds)','Write in the book'],
  clips:['idle','float','cast','raise','channel','write','victory']}];

/* ---------- six enemies ---------- */
const ENEMIES=[
 {key:'cogwing',name:'Cogwing',where:'Chapters XXII–XXVIII',role:'Swarm flyer',desc:'A brass drone with twin propellers and one cyan eye. Cogwings come in flocks, circle high, and dive.',
  behave:['Circles the player in a flock of 4–8','Dives in a straight line; hitting a wall stuns it for 2 s (a free kill)','Bursts into sparks on death'],
  abil:[['Clang Dive','A fast dive along a telegraphed line; stuns on hit.','dive',[[.45,'wind',{c:0x5ad8ff,len:6}]]],['Spark Death','Pops into harmless sparks.','death',[[.3,'burst',{c:0xffc35a}]]]],
  clips:['hover','dive','stun','death']},
 {key:'legionary',name:'Sky Legionary',where:'Chapters XXIII–XXVIII',role:'Shield soldier',desc:'A soldier of the Ascendant Legion: tower shield with a neon rim, pilum, crested helmet and a twin-jet pack.',
  behave:['Advances behind its shield; immune to damage from the front while braced','Three or more lock into a testudo: a moving shield wall','Jet-hops over gaps and onto flanks'],
  abil:[['Pilum Throw','Throws a pilum that sticks in the ground as a small hazard for 4 s.','throw',[[.55,'volley',{c:0xbfefff,n:1,spread:0,len:10}]]],['Shield Brace','Raises the shield: blocks everything from the front.','guard',[[.4,'dome',{c:0x5ad8ff,r:1.1,dur:1,z:.4}]]],['Jet Hop','A short jet-pack leap.','hop',[[.2,'burst',{c:0x5ad8ff,y:.3}]]]],
  clips:['march','guard','throw','hop','death']},
 {key:'signifer',name:'Aquila Signifer',where:'Chapters XXII, XXV, XXVII',role:'Support drone',desc:'A hovering standard-bearer carrying a neon eagle. It rallies everything nearby and calls the sky down on you.',
  behave:['Rally aura: allies within 8 m move and hit 25% faster','Calls lightning on a marked circle (unsafe ground)','Flees when you close in. Kill it first.'],
  abil:[['Rally','The eagle flares: nearby enemies are hastened.','wave',[[.4,'ring',{c:0xffc35a,r:8}]]],['Call the Sky','Marks a circle; lightning strikes it 1 s later.','call',[[.3,'zone',{c:0xbfefff,r:2.2,z:4,dur:1}],[.8,'lightning',{c:0xbfefff,n:1,z:4}]]]],
  clips:['hover','wave','call','death']},
 {key:'mason',name:'Nimbus Mason',where:'Chapters XXII, XXIV, XXVI',role:'Builder golem',desc:'A golem of cloudstone and brass, with a trowel for a hand. It builds walls around you, and they never last.',
  behave:['Raises cloudstone pillars around the player to box them in','Its pillars crumble after 6 s','Slow, heavy ground slam'],
  abil:[['Raise Pillar','Three pillars rise around the target.','raise',[[.5,'pillars',{c:0xeef2f6,n:3,r:3,z:3}]]],['Trowel Slam','A heavy overhead slam with a shockwave.','slam',[[.6,'ring',{c:0xeef2f6,r:3,z:1.5}],[.62,'burst',{c:0xffffff,z:1.5}]]]],
  clips:['walk','raise','slam','death']},
 {key:'skiff',name:'Ballista Skiff',where:'Chapters XXIII, XXIV, XXVIII',role:'Flying artillery',desc:'A small gunboat hung under a patched blimp, with a ballista on the deck and a propeller at the stern.',
  behave:['Keeps its distance and fires heavy piercing bolts','Destroy the envelope and it crashes','The crash leaves a burning patch'],
  abil:[['Ballista Bolt','A slow, heavy, piercing bolt along a long telegraph.','fire',[[.5,'volley',{c:0xffb347,n:1,spread:0,len:14,big:1}]]],['Crash','Falls and burns.','crash',[[.8,'zone',{c:0xff5a3a,r:2.5,dur:2}],[.8,'burst',{c:0xff8a3a}]]]],
  clips:['drift','fire','crash']},
 {key:'fleeting',name:'Fleeting',where:'Chapters XXIV, XXVII, XXVIII',role:'Brevity wraith',desc:'A figure of cloud that exists for three seconds at a time: something the kingdom built and forgot. It hits hard if you’re slow, then is gone.',
  behave:['Fades in near the player, strikes once, fades out','Blinks to a new spot every 3 s','Shatters into mist that blurs your view for 1 s'],
  abil:[['Fleeting Strike','A fast double claw.','claw',[[.4,'slash',{c:0x8a6bff,r:1.4}]]],['Blink','Fades and reappears elsewhere.','blink',[[.5,'burst',{c:0xdde8ff}]]]],
  clips:['fadein','claw','blink','death']}];

/* ---------- seven bosses (with frenzy and enraged phases, own projectiles and unsafe ground) ---------- */
const BOSSES=[
 {key:'columnar',name:'Columnar',title:'The Spiral Herald',ch:22,hp:'Book IV tier 1',lore:'The first pillar of Caelifex. Its frieze bands are carved with the kingdom’s victories before they happen, and the carved legionaries can step out of them.',
  proj:'Frieze tiles: spinning stone tiles that spiral outward.',ground:'Pillar shadows (where the sky drops pillars) and pools of shade that slow healing.',
  moves:[['March of the Frieze','The bands turn and carved legionaries step down to fight.','march',[[.5,'burst',{c:0xeef2f6,z:2}]]],['Spiral Volley','Frieze tiles spiral out from every band.','spiral',[[.2,'spiralOut',{c:0xeef2f6,n:16}]]],['Pillarfall','Shadows mark the ground; pillars fall from the clouds into them.','pillarfall',[[.2,'zone',{c:0x1c2440,r:2,z:4,x:-3,dur:1}],[.2,'zone',{c:0x1c2440,r:2,z:3,x:3,dur:1}],[.75,'pillars',{c:0xeef2f6,n:2,r:3.6,z:3.5}]]],['Herald’s Gaze','The capital eagle sweeps a beam across the arena.','gaze',[[.3,'beam',{c:0x5ad8ff,len:16,w:.3,dur:1.2,y:7.6}]]]],
  phases:[['Normal','March of the Frieze, Spiral Volley, Pillarfall'],['Frenzy · 60%','The bands spin in opposite directions: two spirals at once, and pillars fall in pairs'],['Enraged · 30%','The eagle’s gaze sweeps constantly; the shade spreads across half the arena']],clips:['idle','march','spiral','pillarfall','gaze']},
 {key:'aquilon',name:'Aquilon',title:'The Dreadnought Eagle',ch:23,hp:'Book IV tier 2',lore:'The mind of the dreadnought Imperatrix Ventorum, built in the shape of the legion’s eagle. It thinks the whole fleet at once and records borders, never people.',
  proj:'Neon-pink shells in long broadside lines.',ground:'Searchlight targets (bombardment follows) and burning deck plates.',
  moves:[['Broadside','Lines of shells from both flanks.','broadside',[[.35,'volley',{c:0xff4fd8,n:9,spread:1.4,len:14}]]],['Propeller Gale','Its wing propellers blow wind lanes toward the deck edge.','gale',[[.2,'wind',{c:0xbfefff,len:12}],[.4,'wind',{c:0xbfefff,len:12,x:2}]]],['Talon Dive','A swooping dive along a telegraphed line.','dive',[[.5,'wind',{c:0xff4fd8,len:12}]]],['Searchlight','A sweeping beam marks a target for bombardment.','search',[[.3,'beam',{c:0xff4fd8,len:12,w:.25,dur:1.2,y:2}],[.8,'zone',{c:0xff4fd8,r:2.5,z:7,dur:1}]]]],
  phases:[['Normal','Broadside, Propeller Gale, Talon Dive'],['Frenzy · 60%','Two searchlights; broadsides fire in alternating lines'],['Enraged · 30%','The deck burns in patches and every propeller is overcharged']],clips:['hover','broadside','gale','dive','search']},
 {key:'apollyx',name:'Apollyx',title:'The Bridgewright',ch:24,hp:'Book IV tier 3',lore:'Architect of the Pontifex Span, on six mechanical legs with a crane on his back. He builds faster than anyone can ask him why, including himself.',
  proj:'Glowing rivets, fired in fans and dropped in rains.',ground:'Cracked span tiles that drop away, and rivet zones.',
  moves:[['Lay the Span','Bridge segments assemble across the arena, then collapse.','build',[[.5,'wall',{c:0xeef2f6,z:3,w:5,dur:2}]]],['Crane Hook','The crane swings a hook that pulls you in.','crane',[[.4,'beam',{c:0xc8913a,len:8,w:.05,dur:.6,y:3}]]],['Compass Sweep','The dividers cut a full circle around him.','compass',[[.3,'ring',{c:0x5ad8ff,r:4}],[.5,'slash',{c:0x5ad8ff,r:3.5}]]],['Rivet Rain','Glowing rivets rain over an area.','rivets',[[.3,'rain',{c:0x5ad8ff,r:4,z:3,dur:1.5}]]]],
  phases:[['Normal','Lay the Span, Crane Hook, Compass Sweep'],['Frenzy · 60%','His legs drill the span: cracks race across the floor'],['Enraged · 30%','He builds a ring of walls and fights you inside the cage']],clips:['idle','build','crane','compass','rivets']},
 {key:'census',name:'The Census Engine',title:'Counter of the Kingdom',ch:25,hp:'Book IV tier 4',lore:'The Aerarium’s counting machine: a drum of brass, rings of beads and a magenta lens. It records every soul in the kingdom. The Groundborn are filed under “materials”.',
  proj:'Magenta counting beads, flung outward in rings.',ground:'Punch-card laser grids across the forum floor.',
  moves:[['Tally','Marks a player. Five tallies audit them: a 1.5 s stun.','tally',[[.4,'beam',{c:0xff4fd8,len:8,w:.08,dur:.5,y:2.6}],[.6,'ring',{c:0xff4fd8,r:1,z:8}]]],['Punch-Card Grid','Laser lines rake the floor in a punch-card pattern.','grid',[[.2,'grid',{c:0xff4fd8,dur:1.6}]]],['Counting Rings','Its bead rings fling beads outward.','rings',[[.3,'spiralOut',{c:0xff4fd8,n:24,y:2.6}]]],['Levy','Steals your buffs and heals itself for each.','levy',[[.3,'ring',{c:0xffc35a,r:3}]]]],
  phases:[['Normal','Tally, Punch-Card Grid, Counting Rings'],['Frenzy · 60%','The rings spin twice as fast; beads come in double rings'],['Enraged · 30%','The grid covers half the arena at a time, alternating sides']],clips:['idle','tally','grid','rings','levy']},
 {key:'deceval',name:'Deceval',title:'The Unbowed',ch:26,hp:'Book IV tier 5',lore:'King of the Groundborn highlands. He has raised the howling draco against the sky because no one in the sky would listen. He is not a villain. He is the cost of the kingdom, with a falx.',
  proj:'Thrown storm-spears that leave crackling puddles.',ground:'Rockfall shadows from the pillar roots above, and storm puddles.',
  moves:[['Falx Reap','A huge two-handed sweep.','reap',[[.5,'slash',{c:0x7ab8ff,r:3.2}]]],['Draco Howl','The draco howls: a wind cone that pushes and frightens.','howl',[[.3,'wind',{c:0x7ab8ff,len:8}],[.35,'ring',{c:0x7ab8ff,r:3}]]],['Mountain’s Answer','Rocks fall from the pillar roots into marked circles.','rockfall',[[.2,'zone',{c:0x3a3020,r:1.8,z:3,x:-2,dur:1}],[.2,'zone',{c:0x3a3020,r:1.8,z:4,x:2,dur:1}],[.75,'pillars',{c:0x8a7a6a,n:2,r:3,z:3.5,rock:1}]]],['Storm Spear','Throws a spear of storm-light.','spear',[[.5,'volley',{c:0x7ab8ff,n:1,spread:0,len:12}]]]],
  phases:[['Normal','Falx Reap, Draco Howl, Storm Spear'],['Frenzy · 60%','Storm-lanterns call lightning onto the arena'],['Enraged · 30%','Unbowed: for 5 s he cannot fall below 1 health, then a final slam you must survive']],clips:['idle','reap','howl','rockfall','spear']},
 {key:'legate',name:'The First Legate',title:'Legatus Primus Aurel',ch:27,hp:'Book IV tier 6',lore:'The founder of the Aurealium Order, as an echo in the stone of the column. He carried the Aurealia across the realms as a legion standard, and stopped at the top of the column. He has regretted stopping ever since.',
  proj:'Golden stars from the Aurealia standard.',ground:'Sunburst zones that pulse from the standard, and the rotating spiral floor.',
  moves:[['Starfall','Stars rain from the standard.','starfall',[[.4,'rain',{c:0xffe6a0,r:5,z:2,dur:1.5}]]],['Testudo of Light','Golden shields form around him and reflect projectiles.','testudo',[[.3,'dome',{c:0xffe6a0,r:2,dur:2}]]],['Gladius Lunge','A fast lunge and stab.','lunge',[[.4,'wind',{c:0xffe6a0,len:5}],[.55,'burst',{c:0xffe6a0,z:4}]]],['Carve the Victory','A spiral beam carves up the arena wall.','carve',[[.2,'spiral',{c:0xffe6a0,len:12,dur:1.6}]]]],
  phases:[['Normal','Starfall, Testudo of Light, Gladius Lunge'],['Frenzy · 60%','Frieze echoes: ghost legionaries march out of the walls'],['Enraged · 30%','The spiral floor turns and the standard pulses sunburst zones']],clips:['idle','starfall','testudo','lunge','carve']},
 {key:'optimar',name:'Optimar',title:'The Caelifex, Imperator of the Open Sky',ch:28,hp:'Book IV final boss',lore:'The Best of Builders: the Corinthians’ first dream of creation, given a body and a crown of neon laurel. He believes in the kingdom completely. He has never once thought about leaving it.',
  proj:'Neon laurel discs that curve back to him.',ground:'Channels of light from his aqueducts, and pools of grace that heal him.',
  moves:[['Raise Pillar','Phase I · The Builder: pillars rise around the summit.','raise',[[.5,'pillars',{c:0xeef2f6,n:4,r:4,z:2}]]],['Aqueduct Beam','Light runs down channels across the floor.','beam',[[.3,'beam',{c:0x5ad8ff,len:16,w:.35,dur:1.4,y:.2}]]],['Dreadnought Strike','Phase II · The Conqueror: he calls broadsides from the fleet.','strike',[[.4,'bombs',{c:0xff4fd8,n:6,len:12}]]],['Border Line','A moving wall of light pushes you across the arena.','border',[[.3,'wall',{c:0x5ad8ff,z:1.5,w:8,dur:1.6,glow:1}]]],['Rain of Grace','Phase III · The Grace: rain that heals him unless you shelter under the falling bridges.','grace',[[.2,'rain',{c:0xbfefff,r:7,dur:2.5}]]],['Laurel Discs','Curving discs of neon laurel.','discs',[[.4,'volley',{c:0x9dff7a,n:5,spread:1.1,len:9,tile:1}]]]],
  phases:[['I · The Builder','Raise Pillar, Aqueduct Beam, Laurel Discs'],['II · The Conqueror · 60%','Dreadnought Strike, Border Line; Cogwings swarm the summit'],['III · The Grace · 30%','Rain of Grace; the bridges fall as shelter; carve the last band to end it']],clips:['idle','raise','beam','strike','border','grace','discs']}];

/* ---------- the sky kit ---------- */
const KIT=[['diorama','The Kingdom in the Clouds','The whole sky kingdom as one set piece: islands, minarets, monoliths, pillars and bridges over a sea of cloud, with zeppelins, a dreadnought and a Cogwing flock in flight.'],
 ['skypillar','Sky Pillar','Cloudstone drums, brass rings and neon veins, with cloud at the root. The kingdom stands on these. Chapter XXII’s rising-pillar set piece uses this piece.'],
 ['zeppelin','Zeppelin','A ribbed envelope, gondola with lit windows, tail fins, a stern propeller and a neon sign. Odalys’s Lantern Gull is one of these.'],
 ['dreadnought','Aerial Dreadnought','A warship of the Gale Armada: armoured hull, stepped bridge, smokestacks, turrets and four propeller pods. The Imperatrix Ventorum.'],
 ['island','Floating Island','An inverted rock cone with a grass top, a little tower, trees and a falling stream of light. The forum is built on chained islands.'],
 ['minaret','Minaret','A slender tower of white stone with brass balconies, neon rings and a dome with a beacon. The Crown Minaret is the finale arena.'],
 ['monolith','Monolithic Skyscraper','A dark tower with banded neon windows, brass buttresses and a beacon spire. The cyberpunk half of the kingdom.'],
 ['skybridge','Sky Bridge','A Pontifex-style span: arches on piers standing on cloud, brass railings and neon lamp posts.']];

/* ---------- the Trajan parallels, and the reveal ---------- */
const TRAJAN=[['Optimus Princeps, “the best of rulers”','Optimar, “the Best of Builders”'],['The Roman Empire at its greatest extent','The Gale Armada pushing the sky’s border outward'],['Trajan’s Bridge over the Danube, built by Apollodorus of Damascus on twenty piers','The Pontifex Span on twenty cloud piers, built by Apollyx'],
 ['Trajan’s Forum and Markets','The Forum of the Four Winds, with its markets, its column of laws and the Aerarium'],['The Dacian Wars and King Decebalus','Dacia Below and King Deceval, the Unbowed'],['The Dacian draco, a howling wolf-headed standard','Deceval’s draco, which Tavi carries up into the sky'],['Trajan’s Column, a spiral frieze of the Dacian Wars in about 155 scenes','The Column of Every Victory, a spiral frieze of the First Legion that became the Neon Codex'],['The legion’s eagle (aquila)','Aquilon, the Aquila Signifers and the eagle on Optimar’s sceptre']];
const REVEAL=['Before the Aurealium Order kept the Aurealia, a legion carried it. The First Legion of the Aurealia marched it from realm to realm as its standard and carved every victory into the spiral of a column.',
 'That column was the first Neon Codex. At the top, the legion stopped. Its legate, Aurel, unwound the column into a book and swore the Order’s first oath: to keep, not to conquer.',
 'The space at the top of the column was left blank, saved for a victory that was never carved. That is the “page kept blank” from Book I, which the Order was founded to protect. Optimar wants to carve it with the sky itself.',
 'The resolution is not to stop building. It is to build and then come down: grace falling on every land, bridges becoming roads, towers with doors at the bottom. The last band of the column is a road.'];
const PAGES=[['The Wingwright’s Primer','Wingwright Academy, first lesson','Rule one: the sky is not empty. Rule two: you will forget rule one the first time you see the view. Rule three: when you remember it, land and say sorry.'],
 ['The Gull’s Manifest','Odalys Brightwell’s cargo book','Brass rivets, 400. Lantern oil, 12 barrels. Groundborn passengers: 9, listed as “sundries”. Note to self: stop listing people as sundries. Note to self: stop needing to.'],
 ['What the Draco Says','A Groundborn saying','The draco only howls when the wind is moving. The wind only moves when something above it is pushing. So when you hear it, look up.'],
 ['The Last Band','From the Column of Every Victory, uncarved','The stone at the top is smooth and warm. The Legate’s chisel marks stop a finger’s width away, as if his hand had been held there.']];

/* ===================== REVISION 2 ===================== */
/* --- the lore, corrected: Aurealius Maximus and his cohorts founded the Aurealium Order; Kriss A. Starr curated the Neon Codex;
   the First Legate founded the Legion of Caelifex, one of the Order's first and most powerful legions --- */
BOOK.synopsis[3]='Book IV follows the expansion from the ground up and the sky down: across the Gale Armada, over the Pontifex Span, through the Forum of the Four Winds and into Dacia Below, where King Deceval will not bow. Then it climbs inside the oldest pillar of all and finds where the name Caelifex comes from: the Legion of Caelifex, one of the first and most powerful legions of the Aurealium Order, and the column of victories it never finished.';
BOOK.themes[3]=['📜','The Legion of Caelifex','Aurealius Maximus and his cohorts founded the Aurealium Order, and Kriss A. Starr kept the Neon Codex. Among the Order’s first legions, the Legion of Caelifex was the mightiest, and the most eager to keep marching.'];
BOOK.returning.push(['Kriss A. Starr','Curator of the Neon Codex. She is the one who bound the Legion’s column into the Codex, and the only living person who has read its top band.']);
BOOK.returning=BOOK.returning.filter(r=>r[0]!=='Starr');
const c27=CH.find(c=>c.n===27);
c27.intro='Vellum takes the company into the root of the kingdom’s very first pillar. It is hollow. Spiralling up the inside wall, scene after scene, is a frieze of a legion marching under the light of the Aurealia, and the name carved over the doorway is the kingdom’s own: CAELIFEX.';
c27.beats=[['The Legion of Caelifex','When Aurealius Maximus and his cohorts founded the Aurealium Order, its first legions carried the Aurealia’s light to the realms. The Legion of Caelifex was the mightiest of them, and it carved every victory into the spiral of a column.'],
 ['A hundred and fifty-five scenes','Climb the spiral and relive the scenes: marches, bridges, sieges, the Aurealia’s light raised over burning walls, and a Legate who never looked back.'],
 ['The Curator’s seal','The Order recalled the Legion. Kriss A. Starr, Curator of the Neon Codex, bound the column’s frieze into the Codex as its oldest chapter, and left its top band blank: the page kept blank.'],
 ['The First Legate','At the summit waits the Legion’s founder, as an echo in the stone. He obeyed the recall. He never accepted it. He wants Optimar to finish what his Legion started.']];
c27.outro='Optimar did not invent the name Caelifex. He found it carved over a doorway and raised a kingdom under it. The First Legate kneels at last: “We were called home before the top was carved, and I hated them for it. Starr was right to leave it blank. Do better than both of us.”';
const lg=BOSSES.find(b=>b.key==='legate');lg.title='Legatus Primus Aurel, founder of the Legion of Caelifex';
lg.lore='The founder of the Legion of Caelifex, one of the first and most powerful legions of the Aurealium Order, as an echo in the stone of his column. He carried the Aurealia’s light across the realms under Aurealius Maximus, obeyed when the Order called the Legion home, and has wanted to finish the column ever since.';
REVEAL.length=0;REVEAL.push('Aurealius Maximus and his cohorts founded the Aurealium Order to keep the Aurealia’s light. Kriss A. Starr was the Curator of the Neon Codex, the living book in which the Order keeps the record of the realms.',
 'Among the Order’s first legions, the Legion of Caelifex was the mightiest. Its founder, the First Legate, carried the Aurealia’s light from realm to realm and carved every victory into the spiral of a great column.',
 'The Order called the Legion home before the column was finished. Curator Starr bound its frieze into the Neon Codex as the Codex’s oldest chapter, and left the top band uncarved. That is the “page kept blank” from Book I, which the Order has protected ever since.',
 'Optimar found the Legion’s name carved over the column’s doorway and raised his kingdom under it. He means to carve the last band with the sky itself. The resolution is not to stop building, but to build and then come down: grace on every land, bridges that become roads, towers with doors at the bottom.');
TRAJAN[6]=['Trajan’s Column, a spiral frieze of the Dacian Wars in about 155 scenes','The Column of Every Victory, the Legion of Caelifex’s spiral frieze, bound into the Neon Codex by Curator Starr'];
PAGES[3]=['The Last Band','From the Column of Every Victory, uncarved','The stone at the top is smooth and warm. The Legate’s chisel marks stop a finger’s width away, where the Curator’s seal begins.'];
PAGES.push(['The Curator’s Note','Kriss A. Starr, in the margin of the Codex’s oldest chapter','Bound this day: the Column of the Legion of Caelifex, one hundred and fifty-five scenes. The top band I have left blank. The Legate asked me what for. I told him: for whoever comes next, and for something better than another victory.']);

/* --- champion kits on the game's keys: combo on attack, block and roll as standard, abilities on 1 2 3 4, E and F --- */
const KIT2={
 aerin:[{k:'1',n:'Updraft Lance',d:'Lunge 7 m forward on a gust, lifting every enemy you pass. Kills refund half the cooldown.',cd:7,clip:'dash',fx:[[.15,'wind',{c:0x5ad8ff,len:7}],[.5,'ring',{c:0x5ad8ff,r:2.5,z:5}]]},
  {k:'2',n:'Tailwind Sweep',d:'Whirl the lance through a full circle on a gust, knocking every enemy within 3 m back and away from you.',cd:9,clip:'whirl',fx:[[.2,'slash',{c:0x5ad8ff,r:2.6}],[.45,'ring',{c:0xbfefff,r:3}]]},
  {k:'3',n:'Pinion Volley',d:'Snap the wings open and loose six brass pinion-darts in a fan. Darts that hit the same enemy stack a short slow.',cd:10,clip:'wingflare',fx:[[.35,'volley',{c:0xffc35a,n:6,spread:1.1,len:10,tile:1}]]},
  {k:'4',n:'Thermal Column',d:'Raise a rising thermal for 4 s. Allies inside are lifted and can glide out of it; enemies inside are slowed.',cd:16,clip:'cast',fx:[[.45,'pillar',{c:0xbfefff,z:3,h:8}],[.45,'zone',{c:0x5ad8ff,r:2.2,z:3,dur:4}]]},
  {k:'E',n:'Gyre Dive',d:'Leap high and spiral down onto an area. The 5 m slam leaves a wind vortex that pulls enemies in for 3 s.',cd:11,clip:'leap',fx:[[.85,'ring',{c:0x5ad8ff,r:5,z:1.7}],[.88,'zone',{c:0x5ad8ff,r:3,z:1.7,dur:3}],[.9,'burst',{c:0xffffff,z:1.7}]]},
  {k:'F',n:'Squall Banner',d:'Plant an eagle banner. For 8 s, allies inside glide and attack 25% faster; lightning strikes one enemy inside every second.',cd:70,clip:'plant',fx:[[.55,'pillar',{c:0x5ad8ff,z:1.2,h:7}],[.6,'zone',{c:0x5ad8ff,r:6,z:1.2,dur:4}],[.7,'lightning',{c:0xbfefff,n:4}]]}],
 odalys:[{k:'1',n:'Broadside',d:'A cone of seven shells that knocks enemies back. Puffin-marked enemies take double from the centre shell.',cd:8,clip:'broadside',fx:[[.3,'volley',{c:0xffb347,n:7,spread:.7,len:10}],[.3,'burst',{c:0xffb347,z:1}]]},
  {k:'2',n:'Puffin Strike',d:'Puffin dives onto the target and bursts, marking every enemy in 2 m for 4 s.',cd:9,clip:'point',fx:[[.45,'drop',{c:0xff4fd8,z:6}],[.7,'ring',{c:0xff4fd8,r:2,z:6}],[.72,'zone',{c:0xff4fd8,r:2,z:6,dur:4}]]},
  {k:'3',n:'Chain Shot',d:'Two linked shells whirl out on a chain. The first two enemies hit are tethered together and slowed for 3 s.',cd:11,clip:'fire',fx:[[.3,'volley',{c:0xc8913a,n:2,spread:.18,len:11}],[.3,'beam',{c:0xc8913a,len:11,w:.03,dur:.5}]]},
  {k:'4',n:'Smoke Ballast',d:'Drop a smoke canister and hop 4 m back. The cloud lasts 4 s and blocks enemy line of sight.',cd:14,clip:'hopback',fx:[[.15,'smoke',{c:0x8a8090,r:3,dur:4}]]},
  {k:'E',n:'Grapple Line',d:'Fire a hook. On terrain, reel yourself to it; on a small enemy, reel it to you.',cd:9,clip:'grapple',fx:[[.25,'beam',{c:0xc8913a,len:9,w:.04,dur:.5}],[.55,'ring',{c:0xffb347,r:1.5,z:8}]]},
  {k:'F',n:'Call the Lantern Gull',d:'Her zeppelin flies over the target line and carpet-bombs it: six blasts, each leaving burning ground for 3 s.',cd:80,clip:'flare',fx:[[.4,'flare',{c:0xff5a3a}],[.6,'bombs',{c:0xffb347,n:6,len:12}]]}],
 tavi:[{k:'1',n:'Falx Hook',d:'Hook an enemy 5 m away and pull it to you. Flyers are yanked to the ground and stunned for 1 s.',cd:8,clip:'hook',fx:[[.3,'beam',{c:0x9dff7a,len:5,w:.05,dur:.4}],[.5,'ring',{c:0x9dff7a,r:1.2,z:1}]]},
  {k:'2',n:'Sling Stone',d:'Hold to charge a sling stone; released at full charge it knocks flyers out of the air.',cd:7,clip:'sling',fx:[[.55,'volley',{c:0x9dff7a,n:1,spread:0,len:12}]]},
  {k:'3',n:'Reaper’s Circle',d:'Spin the falx twice around you, cutting everything within 2.5 m and pulling small enemies inward.',cd:10,clip:'whirl',fx:[[.15,'slash',{c:0x9dff7a,r:2.2}],[.55,'slash',{c:0x9dff7a,r:2.4}],[.6,'ring',{c:0x9dff7a,r:2.5}]]},
  {k:'4',n:'Root Snare',d:'Slam the ground: roots erupt in a 7 m line and root the enemies they catch for 1.5 s.',cd:13,clip:'slam',fx:[[.6,'roots',{c:0x6a8a3a,len:7}]]},
  {k:'E',n:'Burrowstep',d:'Dive into the earth, travel 6 m and erupt, knocking enemies up. Leaves a dust snare that slows for 2 s.',cd:10,clip:'burrow',fx:[[.2,'burst',{c:0x9a7a5a}],[.75,'ring',{c:0x9dff7a,r:2.5,z:1.5}],[.78,'zone',{c:0x9a7a5a,r:2,z:1.5,dur:2}]]},
  {k:'F',n:'Unbowed Stand',d:'Plant your feet for 6 s: take 50% less damage and taunt nearby enemies. Every hit you take charges a final shockwave.',cd:75,clip:'stand',fx:[[.3,'ring',{c:0x9dff7a,r:4}],[.35,'dome',{c:0x9dff7a,r:1.6,dur:2.5}],[.95,'ring',{c:0xffffff,r:6}]]}],
 vellum:[{k:'1',n:'Frieze Bolt',d:'Three spinning stone tiles that bounce between annotated enemies.',cd:6,clip:'cast',fx:[[.4,'volley',{c:0xffe6a0,n:3,spread:.3,len:9,tile:1}]]},
  {k:'2',n:'Marginal Note',d:'Sweep the stylus across a cone: every enemy in it is annotated at once.',cd:9,clip:'note',fx:[[.4,'volley',{c:0xffe6a0,n:7,spread:1.1,len:7,tile:1}]]},
  {k:'3',n:'Restoring Chapter',d:'Lay a ring of glowing tiles for 4 s. Allies standing inside regenerate health.',cd:15,clip:'raise',fx:[[.45,'zone',{c:0x9dff7a,r:3,dur:4}],[.45,'spiralOut',{c:0xffe6a0,n:12,y:.6}]]},
  {k:'4',n:'Turn the Page',d:'Blink 6 m, leaving a paper decoy behind that taunts enemies for 2 s.',cd:12,clip:'blink',fx:[[.3,'burst',{c:0xefe6cf}],[.55,'ring',{c:0xffe6a0,r:1.5,z:2.5}]]},
  {k:'E',n:'Carve Ward',d:'Raise a carved frieze wall in front of you for 5 s. It is solid: it blocks movement and projectiles, and allies behind it regenerate.',cd:14,clip:'raise',solid:true,fx:[[.45,'wall',{c:0xf2ead8,z:2.2,w:4,dur:3}]]},
  {k:'F',n:'Unwind the Column',d:'The helix around her unwinds into a spiralling beam for 3 s that pierces and pushes enemies back.',cd:80,clip:'channel',fx:[[.2,'beam',{c:0xffe6a0,len:14,w:.4,dur:2.2}],[.2,'spiral',{c:0xffe6a0,len:14,dur:2.2}]]}]};
const EMO={aerin:[['Victory Salute','victory','Default'],['Wing Flex','wingflex','Default'],['Wave','wave','Default'],['Sky Salute','salute','Earned: clear Chapter XXII'],['Cloud Dance','dance','Shop · ✦ 300']],
 odalys:[['Victory','victory','Default'],['Crank the Barrels','reload','Default'],['Tip the Cap','bow','Default'],['Belly Laugh','laugh','Earned: clear Chapter XXIII'],['Captain’s Rest','sit','Shop · ✦ 300']],
 tavi:[['Victory','victory','Default'],['Highland Roar','roar','Default'],['Wave','wave','Default'],['Sit on the Ridge','sit','Earned: clear Chapter XXVI'],['Stomp Dance','dance','Shop · ✦ 300']],
 vellum:[['Victory','victory','Default'],['Take a Note','write','Default'],['Bow','bow','Default'],['Cheer','cheer','Earned: clear Chapter XXVII'],['Archive Waltz','dance','Shop · ✦ 300']]};
CHAMPS.forEach(h=>{h.abilities=KIT2[h.key];h.emotes=EMO[h.key];h.anims=h.anims.filter(a=>!/victory|salute|reload|write|roar and/i.test(a));
 h.clips=h.clips.filter(c=>!['victory','reload','write','roar'].includes(c));for(const a of h.abilities)if(!h.clips.includes(a.clip))h.clips.push(a.clip)});
const EMOTES={wheel:'Hold T (or tap the 🙂 button on phones) to open the emote wheel: eight slots around the cursor, release over one to play it. Moving, attacking or getting hit cancels an emote.',
 rules:['Every champion has a collection of emotes; you equip up to eight on the wheel.','Emotes are Default (owned), Earned (story clears, achievements, events) or bought in the shop for stars.','Universal emotes (Wave, Bow, Cheer, Sit, Dance) are shared by every champion; signature emotes belong to one champion.','In Multiplayer the emote plays for everyone nearby (a single small network message).','Cosmetic animations from the concept kits (Victory, Wing Flex, Crank the Barrels, Highland Roar, Take a Note) move here.']};

/* --- enemies: fast, hard-hitting and cunning --- */
const DOCTRINE=['Never stand still: every enemy moves between attacks, and most attack on the move.','Numbers: they arrive in mixed squads and attack in turns from different sides, so standing in one place gets you surrounded.','Distance: ranged enemies hold their range and back off when you close in; melee enemies cut off your escape lines.','Spacing: they spread out against area attacks and bunch up only behind shields.','Placement: builders and supports set up walls, zones and rally points ahead of you, not where you are.','They hit hard. Telegraphs are short and readable: dodge, block or reposition; trading hits loses.'];
const TAC={cogwing:['Flocks split into two groups and dive from opposite sides','Only one dives at a time; the rest circle to keep you looking up','Fast: 1.6× player speed in the air'],
 legionary:['Testudo pushes you toward hazards and ledges','Pilums land where you are going, not where you are','Jet-hops to flank the moment you turn your back','Fast and heavy: a shield bash knocks you down'],
 signifer:['Hangs back behind the squad and keeps out of line of sight','Calls the sky onto your escape route','Rallies the whole squad at once; kill it first or the fight speeds up'],
 mason:['Walls you in with pillars, then the squad attacks the only gap','Builds cover for ranged allies','Slow, but its slam hits harder than anything else in the squad'],
 skiff:['Holds long range and strafes along ledges','Fires along the lanes you have to cross','Pairs up to catch you in a crossfire'],
 fleeting:['Appears behind you or at your flank','Strikes once and is gone; punishes standing still','Three at once blink in a triangle around you']};
ENEMIES.forEach(e=>{e.tactics=TAC[e.key]});

/* --- bosses: far bigger, tougher and harder-hitting than Books I–III --- */
const SCALE={columnar:['about 13 m','×4 a Book III boss’s health','×1.8 damage'],aquilon:['wingspan about 25 m','×4.5 health','×1.9 damage'],apollyx:['about 8 m with legs','×4.5 health','×2 damage'],census:['about 10 m','×5 health','×2 damage'],deceval:['about 5 m','×5 health','×2.2 damage'],legate:['about 5.5 m','×5.5 health','×2.2 damage'],optimar:['about 10 m, wings 20 m','Raid boss: health scales with the party','×2.5 damage; built to need every member of the team']};
BOSSES.forEach(b=>{b.scale=SCALE[b.key]});
const om=BOSSES.find(b=>b.key==='optimar');om.raid=['Four Builder’s anchors on the summit must be held at the same time to break his pillars: one player each.','Phase II splits the party: two players board the dreadnoughts to silence the broadsides while the rest hold the summit.','Phase III: the Last Band can only be carved by the whole party channelling together under the bridges’ shelter.','Enrage timer: if the Grace finishes falling, he heals to full and the fight resets to Phase III.'];
/* --- walls are walls --- */
const SOLID=['Vellum’s Carve Ward (E)','Nimbus Mason’s Raise Pillar','Columnar’s Pillarfall pillars (stay as cover until they crumble)','Apollyx’s Lay the Span segments and his cage of walls','Deceval’s Mountain’s Answer boulders','Optimar’s Raise Pillar and Border Line (a moving wall that pushes you)'];
/* --- the walkable world --- */
KIT.length=0;KIT.push(['diorama','The Kingdom of Caelifex','The whole kingdom laid out: the Crown Forum on four sky pillars, the Ember Foundry (Corinthian Hell), the Gilded Quarter (Corinthian Heaven), the Galleon Docks and the Hanging Gardens, joined by bridges with gatehouses at both ends. Galleons, a warship, zeppelins, skiffs and Cogwings fly the lanes.'],
 ['galleon','Sky Galleon','A big walkable flying ship: a planked deck with forecastle and sterncastle, three masts of patched sails, four caged motor-fans on outriggers, a stern propeller, a boiler and a smoking stack, cannons and neon running lights.'],
 ['warship','Warship (walkable)','The Gale Armada’s dreadnought with a flat battle deck and railings, ready to fight on.'],
 ['island2','Sky Island','A real piece of land: a plaza, a riveted brass band with neon, pipes and roots underneath, glowing crystals and a waterfall. Hell-side islands get obsidian, ember cracks and smoke.'],
 ['span','Sky Bridge','Runs from island to island at any length and height, with railings, a truss of arches underneath, lamps and a gatehouse at each end.'],
 ['column','Sky Pillar (load-bearing)','The pillars the islands stand on, from the cloud sea to the island’s underside.'],
 ['forge','Ember Foundry','Corinthian Hell: obsidian halls, ember windows, three smoking stacks and a crane.'],
 ['dome','Gilded Dome','Corinthian Heaven: a colonnaded white drum under a brass dome and a gold beacon.'],
 ['mast','Mooring Mast','Where zeppelins tie up at the docks.'],
 ['zeppelin','Zeppelin','A ribbed envelope, a gondola with lit windows, fins and a stern propeller.'],
 ['minaret','Minaret','White stone, brass balconies and neon rings. The Crown Minaret is the finale arena.'],
 ['monolith','Monolithic Skyscraper','The cyberpunk half of the skyline: banded neon windows and brass buttresses.'],
 ['billboard','Neon Billboard','Brass frame, flickering colour-cycling screen.']);
const EXPLORE=['Every monument, island, bridge, zeppelin gondola, galleon and warship deck is walkable.','The edges are real: walk or get knocked off and you fall. A fall costs 25% of your health and drops you back at the last safe deck you stood on.','Ships fly their routes while you stand on them; moving decks carry you with them.','Grapple points, jump pads and Aerin-style updrafts link ships to islands.','Ledges are part of combat: Legionary testudos and Optimar’s Border Line push toward them.'];
return{BOOK,CH,CHAMPS,ENEMIES,BOSSES,KIT,TRAJAN,REVEAL,PAGES,EMOTES,DOCTRINE,SOLID,EXPLORE};
})();

/* ---- workshop: book4-data2.js ---- */
/* =====================================================================================================
   BOOK IV · CAELIFEX — data pass 3: the rest of the book. More enemies, the story characters, the boss fights
   phase by phase, how each chapter's world should feel, Caelifex as an explorable hub, the full story and lore.
   ===================================================================================================== */
(()=>{const D=B4D;
/* ---------- fixes ---------- */
const ae=D.CHAMPS.find(c=>c.key==='aerin');ae.basic=['Lance Combo','Two quick thrusts, then a wide sweeping swing that cuts everything in front of you.','combo'];
ae.basicFx=[[.12,'wind',{c:0x5ad8ff,len:3}],[.45,'wind',{c:0x5ad8ff,len:3}],[.8,'slash',{c:0x5ad8ff,r:2.2}]];
ae.anims[3]='Lance Combo: thrust, thrust, sweeping swing';
const od=D.CHAMPS.find(c=>c.key==='odalys');od.origin=od.origin.replace('Puffin, her pocket blimp drone','Her rotary cannon is bolted along her right forearm like a gauntlet. Puffin, her pocket blimp drone,');
const sk=D.ENEMIES.find(e=>e.key==='skiff');sk.abil[0]=['Ballista Barrage','Locks on and fires a steady barrage: a heavy bolt every quarter second for 1.5 s. Every bolt is a visible projectile you can weave between.','fire',[0,.16,.33,.5,.66,.83].map(u=>[u,'volley',{c:0xffb347,n:1,spread:0,len:14,big:1}])];
sk.behave[0]='Keeps its distance and fires steady barrages of heavy bolts: always visible, always dodgeable';

/* ---------- ten more enemies ---------- */
D.ENEMIES.push(
 {key:'gearling',name:'Gearling',where:'Chapters XXII, XXV, XXVIII',role:'Swarm skirmisher',desc:'A clockwork imp from the Foundry, Corinthian Hell in miniature: copper body, ember eyes, a wind-up key in its back and a tail of chain. Gearlings come in packs of five and never stop moving.',
  behave:['Packs of five circle at the edge of your reach','One darts in to bite while the others fling hot rivets','When its key winds down it overclocks: faster, then it bursts'],
  abil:[['Rivet Fling','Flings a hot rivet in an arc.','throw',[[.55,'volley',{c:0xff6a2a,n:1,len:8}]]],['Pounce','Leaps onto you and bites.','hop',[[.6,'slash',{c:0xff6a2a,r:1}]]],['Overclock','The key spins: twice as fast for 3 s, then it bursts.','stand',[[.3,'ring',{c:0xff6a2a,r:1.2}],[.95,'burst',{c:0xff6a2a}]]]],
  clips:['run','throw','hop','claw','death'],tactics:['Attacks from the side you are not facing','Retreats when hit, so another can dart in','Overclocks when the pack is down to one or two']},
 {key:'cherub',name:'Cloudstone Cherub',where:'Chapters XXII, XXIV, XXVII',role:'Flying support',desc:'A stone putto from Heaven’s half of the kingdom, with a cracked face and brass wings. Its halo shields the soldiers around it.',
  behave:['Hovers above the squad, out of melee reach','Throws its halo over an ally: a shield that absorbs one big hit','Dive-bombs anyone who reaches for a ranged weapon'],
  abil:[['Halo Ward','Lends its halo to an ally as a shield.','cast',[[.4,'dome',{c:0xffe6a0,r:1.1,z:3,dur:1.5}]]],['Stone Dive','Folds its wings and drops like a stone.','dive',[[.7,'ring',{c:0xffffff,r:1.6,z:3}]]]],
  clips:['hover','cast','dive','death'],tactics:['Stays above the squad’s strongest fighter','Shields whoever you are about to finish off','Kill it first or every fight runs twice as long']},
 {key:'corsair',name:'Deckhand Corsair',where:'Chapters XXIII, XXIV, XXVIII',role:'Boarding raider',desc:'A sky raider in a patched coat and goggles, with a cutlass and a grapple pistol. Corsairs board from skiffs and swing between ships.',
  behave:['Boards from skiffs and swings in on grapple lines','Cutlass combo, then backs off','Uses the grapple to pull you toward the deck edge'],
  abil:[['Cutlass Flurry','Two fast cuts.','slash',[[.2,'slash',{c:0xff4fd8,r:1.3}],[.65,'slash',{c:0xff4fd8,r:1.3}]]],['Grapple Pull','Hooks you and drags you toward him, and the edge.','grapple',[[.25,'beam',{c:0xc8913a,len:8,w:.03,dur:.5}]]],['Boarding Leap','Swings in from a line.','hop',[[.8,'ring',{c:0xff4fd8,r:1.4}]]]],
  clips:['run','slash','grapple','hop','death'],tactics:['Fights near ledges and pulls you toward them','Two corsairs pull from opposite sides','Retreats to a skiff when hurt']},
 {key:'brute',name:'Boiler Brute',where:'Chapters XXIII, XXV, XXVIII',role:'Heavy juggernaut',desc:'A walking boiler on legs with piston fists and a screaming steam whistle. Slow until it isn’t.',
  behave:['Builds pressure (the gauge on its boiler climbs), then charges','Steam blast cone that pushes you away','Its boiler is the weak point: hit it from behind'],
  abil:[['Pressure Charge','The whistle screams and it charges in a straight line.','dash',[[.3,'wind',{c:0xe8e8f0,len:6}]]],['Steam Blast','A cone of scalding steam.','roar',[[.35,'smoke',{c:0xe8e8f0,r:3,z:2,dur:1.5}]]],['Piston Slam','Both fists into the floor.','slam',[[.6,'ring',{c:0xff6a2a,r:3}],[.62,'burst',{c:0xff6a2a}]]]],
  clips:['walk','dash','roar','slam','death'],tactics:['Charges across the arena to break up groups','Waits for the squad to pin you, then charges','Turns slowly: circle it and hit the boiler']},
 {key:'rivetspider',name:'Rivet Spider',where:'Chapter XXIV',role:'Trap layer',desc:'One of Apollyx’s little builders: six legs, three blue eyes and a rivet gun for an abdomen. It lays rivet mines across the span.',
  behave:['Lays a rivet mine every few seconds along your path','Scuttles under span segments and out of reach','Fires rivets in short bursts'],
  abil:[['Rivet Mine','Drops a mine that bursts when stepped on.','lay',[[.5,'zone',{c:0x5ad8ff,r:.8,dur:2}]]],['Rivet Burst','Three quick rivets.','fire',[[.2,'volley',{c:0x5ad8ff,n:1,len:9}],[.45,'volley',{c:0x5ad8ff,n:1,len:9}],[.7,'volley',{c:0x5ad8ff,n:1,len:9}]]]],
  clips:['walk','lay','fire','death'],tactics:['Mines the route you will have to take','Hides under segments that are about to collapse','Comes in threes to cover a whole span']},
 {key:'levydrone',name:'Levy Drone',where:'Chapter XXV',role:'Buff thief',desc:'A coin-collector from the Aerarium: a ring of spinning coins, two grabbing claws and a magenta lens. It takes what you have.',
  behave:['Steals one of your buffs and carries it to its allies','Flees with what it stole','Drops the stolen buff back when destroyed'],
  abil:[['Levy','A beam that strips one buff from you.','tally',[[.4,'beam',{c:0xff4fd8,len:8,w:.06,dur:.6,y:1.5}]]],['Coin Scatter','Flings its coins outward.','rings',[[.3,'spiralOut',{c:0xffc35a,n:10,y:1.5}]]]],
  clips:['hover','tally','rings','death'],tactics:['Targets whoever has the most buffs','Hides behind shield soldiers','Two drones pass a stolen buff between them']},
 {key:'falxman',name:'Highland Falxman',where:'Chapter XXVI',role:'Groundborn warrior',desc:'A warrior of Dacia Below in fur and storm-blue war paint, with a two-handed falx. Defending his home, and very good at it.',
  behave:['Fights in pairs: one hooks your guard, the other cuts','Hooks shields aside with the falx','Falls back to the storm-lanterns to be healed'],
  abil:[['Guard Hook','Hooks your weapon aside: your next block fails.','hook',[[.3,'slash',{c:0x7ab8ff,r:1.2}]]],['Falx Reap','A heavy two-handed cut.','reap',[[.5,'slash',{c:0x7ab8ff,r:2.2}]]]],
  clips:['run','hook','reap','death'],tactics:['Pairs up to break your block','Fights on the high ground','Will not chase you past the sun-wells']},
 {key:'seer',name:'Storm-Lantern Seer',where:'Chapter XXVI',role:'Groundborn shaman',desc:'An elder who carries a storm-lantern on a staff. Seers call lightning on invaders and ward their warriors.',
  behave:['Stands back by a storm-lantern post','Calls lightning on a marked circle','Wards nearby warriors against the next hit'],
  abil:[['Call the Storm','Marks a circle; lightning strikes it.','cast',[[.3,'zone',{c:0x7ab8ff,r:2,z:4,dur:1}],[.8,'lightning',{c:0xbfefff,n:1,z:4}]]],['Storm Ward','Wards the warriors near it.','raise',[[.5,'ring',{c:0x7ab8ff,r:4}]]]],
  clips:['float','cast','raise','death'],tactics:['Always behind the warriors','Calls the storm on your escape route','Moves between lanterns: break the lanterns to stop it']},
 {key:'echo',name:'Frieze Echo',where:'Chapter XXVII',role:'Carved legionary',desc:'A legionary carved into the Column’s frieze, stepping out of the stone with the old light glowing in its seams. It fights the way the Legion fought.',
  behave:['Steps out of the wall beside you','Forms shield lines with other echoes','Steps back into the stone when badly hurt, and heals'],
  abil:[['Gladius Thrust','A short, fast stab from behind the shield.','combo',[[.2,'wind',{c:0xffe6a0,len:2}]]],['Shield Line','Locks shields with the echoes beside it.','guard',[[.4,'wall',{c:0xd8d0bc,z:1.2,w:3,dur:2}]]]],
  clips:['march','combo','guard','death'],tactics:['Appears in the walls of the spiral as you pass','Shield lines block the stair: break through or go around','Heals by stepping back into the frieze; finish them first']},
 {key:'sentinel',name:'Laurel Sentinel',where:'Chapter XXVIII',role:'Elite praetorian',desc:'Optimar’s guard: half Heaven and half Hell, one feathered wing and one bat wing, a glaive of neon laurel. The finest soldiers Caelifex has.',
  behave:['Glides between platforms on its mismatched wings','Glaive sweep with a long reach','Blink-strikes anyone attacking Optimar'],
  abil:[['Laurel Sweep','A wide glaive sweep.','whirl',[[.2,'slash',{c:0x9dff7a,r:2.6}]]],['Blink Strike','Vanishes and strikes from behind.','blink',[[.6,'slash',{c:0x9dff7a,r:1.4}]]],['Wing Gust','Its two wings beat out of time: a gust that shoves you.','wingflare',[[.35,'wind',{c:0x9dff7a,len:6}]]]],
  clips:['glide','whirl','blink','wingflare','death'],tactics:['Guards Optimar’s anchors in the finale','Punishes anyone who turns their back to it','Always in pairs: one heavenly, one hellish in its rhythm']});

/* ---------- story characters ---------- */
D.NPCS=[{key:'herald',name:'Herald Signa',title:'Voice of the Imperator',where:'The Crown Forum (Caelifex hub)',desc:'Optimar’s herald, who greets every visitor at the Crown Forum with a brass trumpet and a banner. She announces each chapter’s portal as it opens. She believes every word she announces, which becomes harder as the book goes on.',
  lines:['“Welcome to Caelifex, the kingdom of the open sky! Mind the edges: the sky is very open.”','“The Imperator has opened the way east. The Pontifex Span awaits you.”','“I was told the land below was empty. I announced it. I am… reconsidering my announcements.”'],role:'Hub greeter, chapter announcer',clips:['idle','cast','wave','bow']},
 {key:'brann',name:'Quartermaster Brann Coalhand',title:'First mate of the Lantern Gull',where:'The Galleon Docks (Caelifex hub)',desc:'Odalys’s first mate: a stocky Groundborn engineer with a brass leg, a wrench and opinions. He runs the dock stall in the hub, and repairs things nobody asked him to.',
  lines:['“She’ll fly. She always flies. Don’t ask what’s holding the starboard fan on.”','“My people built half these pillars. Nobody up here knows our names.”','“Bring me cloud-brass and I’ll make you something that doesn’t explode. Mostly.”'],role:'Hub vendor (gear and repairs)',clips:['idle','slam','wave','laugh']},
 {key:'ilsabet',name:'Elder Ilsabet',title:'Keeper of the sun-wells',where:'Dacia Below (Chapter XXVI)',desc:'The eldest of the Groundborn, who has kept the sun-wells lit through a season of shade. She raised Tavi. She is the first person in the book to ask the champions what they intend to do about it.',
  lines:['“You came down from the sky. Everyone who comes down from the sky wants something.”','“Light a well for us, and I’ll tell you what the draco says.”','“Deceval is not wrong. He is only alone.”'],role:'Chapter XXVI guide',clips:['idle','cast','bow']}];

/* ---------- more sky kit ---------- */
D.KIT.push(['chportal','Chapter Portal','A stone gate with a neon arch, a swirling field and the chapter’s numeral on top. Caelifex has one for every chapter of Book IV.'],
 ['sunwell','Sun-Well','A Groundborn well of stored sunlight, kept lit through the shade. Chapter XXVI is fought around them.'],
 ['watchtower','Dacian Watchtower','A stone tower of the Groundborn highlands with a howling draco on its spire.'],
 ['stormlantern','Storm-Lantern Post','The highlands’ light in the shade. Seers draw their power from them.'],
 ['deckcannon','Deck Cannon','A brass broadside cannon for galleons, warships and the docks.'],
 ['lift','Pillar Lift','A rising platform between brass rails: how you climb the Crown Minaret and the pillars.']);

/* ---------- every boss fight, phase by phase ---------- */
const PH={columnar:[['I · The Herald','Full health','A ground fight at the pillar’s foot: March of the Frieze, Spiral Volley, Pillarfall.'],
  ['II · The Rising','At 66%','The arena itself lifts: the pillar you stand on rises into the clouds while the frieze bands turn faster. Ride the rising pillars beside it to reach the bands and break their carved legionaries.'],
  ['III · The Unfinished Band','At 33%','The blank band at the top lights up. The spirals reverse, shade spreads across half the arena, and the Herald’s gaze sweeps constantly. Break the capital to end it.']],
 aquilon:[['I · Broadside','Full health','On the dreadnought’s deck: Broadside, Propeller Gale, Talon Dive.'],
  ['II · Takeoff','At 60%','Aquilon tears free of the ship and circles the fleet. The fight moves across the decks of the Armada: grapple between the warship, Odalys’s galleon and the skiffs to stay in reach.'],
  ['III · Crash Course','At 25%','It rams the Imperatrix Ventorum. The deck tilts and burns, cannons roll loose, and you finish the fight on a sinking ship.']],
 apollyx:[['I · The Span','Full health','He builds as he fights: Lay the Span, Crane Hook, Compass Sweep.'],
  ['II · The Cage','At 60%','He walls you into a ring of his own construction and fights inside it. The walls are solid: break them or use them.'],
  ['III · Collapse','At 30%','The span starts falling apart. Segments dissolve on a rhythm; fight on the piers that are left while rivet rain marks where the next pieces will fall.']],
 census:[['I · The Count','Full health','Tally, Punch-Card Grid, Counting Rings.'],
  ['II · The Audit','At 60%','The forum floor turns into a ledger grid. Tallied players are swapped with each other; the grid fires in rows you must read and cross.'],
  ['III · The Recount','At 30%','The Engine splits into three counting rings that fly apart. All three must fall within 10 seconds of each other, or the count restarts.']],
 deceval:[['I · The King','Full health','Falx Reap, Draco Howl, Storm Spear, with his highland warriors at his side.'],
  ['II · The Storm','At 60%','The draco calls the storm. Lightning strikes the storm-lanterns and the warriors fall back to the sun-wells. Keep the wells lit or he heals from the storm.'],
  ['III · Unbowed','At 25%','For 5 seconds he cannot fall below 1 health, then a final slam that must be survived. He does not die. He yields, and will not kneel.']],
 legate:[['I · The Echo','Full health','Starfall, Gladius Lunge and frieze echoes stepping out of the walls.'],
  ['II · Testudo of Light','At 70%','He forms a testudo of golden shields with his echo legion. Break the formation from the sides; projectiles bounce off the front.'],
  ['III · The Climb','At 40%','The spiral turns and the arena climbs. Fight up the Column while scenes of the Legion’s victories light around you.'],
  ['IV · The Top Band','At 15%','At the uncarved band, the standard pulses sunburst zones. Starr half-recognises the binding seal; Aurealius half-recognises the Legate. Finish him at the blank stone.']],
 optimar:[['I · The Builder','Full health','Raise Pillar, Aqueduct Beam, Laurel Discs. Four Builder’s anchors must be held at once, one player each, to break his pillars.'],
  ['II · The Conqueror','At 80%','He calls the Armada. The party splits: two board the dreadnoughts to silence the broadsides, the rest hold the summit against Border Line and Laurel Sentinels.'],
  ['III · The Divided','At 60%','His two halves fight separately. The feathered side heals and shields; the bat-winged side burns and hunts. Split the party to pressure both halves at once.'],
  ['IV · The Grace','At 35%','The Rain of Grace begins and heals him. The sky bridges fall and become shelter: fight from under them.'],
  ['V · The Last Band','At 10%','The whole party channels together under the shelter to carve the last band of the Column. If the Grace finishes falling first, he heals and Phase IV begins again.']]};
for(const b of D.BOSSES)b.phases=PH[b.key].map(p=>[p[0]+' · '+p[1],p[2]]);

/* ---------- what each chapter's world should feel like ---------- */
const WORLD={22:{feel:'Ground, with the sky arriving','sky':'A dawn of peach and violet. Pillars cut the sun into long stripes of shade across the wheat.',ground:'The steppe: golden wheat, farmsteads and windmills. The chapter starts on the ground and ends on a pillar crown above the clouds.',travel:'Ride rising pillars; cross pillar crowns on brass catwalks.',sound:'Wind through wheat, then a deep hum as the stone rises.'},
 23:{feel:'Pure sky, no ground at all','sky':'Endless cloud below, a red sunset ahead and the whole Armada in the air around you.',ground:'None: every surface is a deck. Zeppelin gondolas, galleon decks, skiffs and the dreadnought.',travel:'Walk the decks, grapple between ships, fall and you drop back to the last deck.',sound:'Propellers, creaking rigging, wind and broadside thunder.'},
 24:{feel:'Sky, on something not quite finished','sky':'Bright high sky, a sea of cloud and the far shadow of the highlands below.',ground:'The Pontifex Span: arches on cloud piers, scaffolds, half-built segments that come and go.',travel:'Keep moving across segments that assemble and dissolve; cranes swing overhead.',sound:'Hammers, rivet guns and wind under the arches.'},
 25:{feel:'The city in the clouds','sky':'A neon dusk: magenta and cyan billboards against a deep violet sky.',ground:'Floating islands chained into a forum: markets, bath-houses, the column of laws and the Aerarium.',travel:'Cross between islands as they drift; lifts and chain bridges.',sound:'Crowds, market calls, music from the bath-houses, the Census Engine’s ticking.'},
 26:{feel:'Ground, under the sky’s shadow','sky':'Barely any: the underside of the sky kingdom, dark islands and pillar roots blocking the sun. Shafts of light through the gaps.',ground:'The highlands of Dacia: stone citadels, storm-lantern posts, pale fields and dry sun-wells.',travel:'Mountain paths and watchtowers; the pillar roots above drop rocks.',sound:'Storm wind, the draco’s howl and distant thunder.'},
 27:{feel:'Inside the oldest pillar','sky':'None: a hollow column lit by the frieze’s glowing seams, with a disc of sky far above.',ground:'The Spiral Archive: a stair climbing the inside wall, every step a scene of the Legion’s march.',travel:'Climb the spiral as it turns; the frieze opens into side galleries.',sound:'Echoing footsteps, a choir in the stone, the scrape of carving.'},
 28:{feel:'The roof of the world','sky':'Night above the clouds: stars, the whole kingdom lit beneath you, the Armada in the air.',ground:'The Crown Minaret’s summit and the bridges that fall around it.',travel:'Climb the minaret by lift and stair, then fight on a summit that changes shape each phase.',sound:'The kingdom’s hum, wind, the Grace falling like rain on brass.'}};
for(const c of D.CH)c.world=WORLD[c.n];
D.SKYRULES=['Sky chapters never show ground underfoot: a cloud sea below, other islands and ships in view, wind you can see (streamers, cloud drift, particles).','Ground chapters (XXII’s steppe, XXVI’s highlands) always show the sky kingdom overhead: pillars, island undersides and shadow.','Book IV’s light is its own: low sun, long shadows, neon at dusk and night. Nothing like the Order’s halls, Book II’s heavens and pits or Book III’s commons.','Every chapter has a new traversal idea: rising pillars, ship decks, dissolving bridges, drifting islands, mountain paths, a turning spiral, a lift to the summit.'];

/* ---------- Caelifex, the explorable hub ---------- */
D.HUB={name:'Caelifex',sub:'The kingdom itself, explorable between chapters',
 about:'Caelifex is its own map, opened from the chapter menu (its own entry at the top of Book IV). Walk the whole kingdom: five islands on their pillars, the bridges, the docks and the ships moored there. A portal for every chapter stands where that chapter begins. The chapters are also in the chapter menu as usual.',
 districts:[['Crown Forum','The centre: the Crown Minaret and its lift, two monolithic towers, the colonnade, neon billboards and Herald Signa.'],['The Ember Foundry','Corinthian Hell: obsidian halls, smoking stacks, ember cracks and a crane.'],['The Gilded Quarter','Corinthian Heaven: the gilded dome and two minarets.'],['Galleon Docks','The mooring mast and its zeppelin, a galleon at the pier you can board, deck cannons and Quartermaster Brann’s stall.'],['Hanging Gardens','Trees with neon fruit, a little dome and the Undersky Well, a hole in the clouds looking down on Dacia.'],['The Root Terrace','A ring around the Crown Forum’s oldest pillar, below the island, reached by two stair-bridges: the Column’s doorway.']],
 portals:B4M.PORTALS.map(p=>[p.n,p.name,p.why]),
 more:['The moored galleon and the zeppelin gondola are walkable; a ship sails the hub’s ring route and can be boarded at the docks.','Edges are real: fall and you lose 25% of your health and return to the last safe deck.','Players meet each other in the hub in Multiplayer, like the main hub.']};

/* ---------- the story ---------- */
D.STORY={acts:[['Act I · The Kingdom Rises','Chapters XXII–XXIV','Caelifex appears and it is glorious. Aerin, Odalys and the company see it from the inside: pillars, an armada, a bridge to the horizon. Only small things are wrong: shade on the wheat, a log that does not count people, a shadow pointing at the mountains.'],
  ['Act II · The Cost','Chapters XXV–XXVI','The Forum counts the Groundborn as materials. Vellum sees the Order’s letters on the column of laws. Tavi takes the company down into Dacia, and Deceval fights them for his people’s sun. The book turns.'],
  ['Act III · The Foundation','Chapters XXVII–XXVIII','Inside the oldest pillar: the Legion of Caelifex, the Column, Curator Starr’s seal and the blank band. Then the Crown Minaret: Optimar, the Grace, and the choice to build and then come down.']],
 arcs:[['Starr and Aurealius','Two forms of one spirit, remembering. In XXII Starr feels the pillars hum like the Aurealia. In XXV the Order’s letters feel familiar to Aurealius. In XXVII Starr half-recognises the binding seal and Aurealius half-recognises the Legate. Neither can say why yet. In XXVIII they stand together under the Grace, and for one moment both remember the same thing.'],
  ['Aerin Vale','From “the land below is empty” to flying the company down to it. She learns the kingdom’s maps are wrong and decides to redraw them.'],
  ['Odalys Brightwell','From listing passengers as sundries to tearing the page out of Aquilon’s log and breaking the Armada line in XXVIII. Still owes everyone money.'],
  ['Tavi of the Groundborn','From smuggling families down to carrying the draco up. Learns that Deceval was right and that being right is not enough.'],
  ['Magister Vellum','From recording the kingdom’s founding to finding her own Order’s founding written on its pillar. Asks Starr, the Curator, the question nobody else will.'],
  ['Deceval','A king nobody listened to. Beaten, he will not kneel, and gives Tavi the draco instead. He arrives at the summit in XXVIII with his warriors.'],
  ['Optimar','Never thought about leaving. Learns brevity: “A builder who never leaves is only a wall.”'],
  ['Herald Signa','Announces everything, believes everything, and in XXVIII makes the only announcement she wrote herself.']],
 interludes:[['Between XXIV and XXV','Odalys and Brann repair the Lantern Gull’s starboard fan at night. Brann says his people built half the pillars and nobody up here knows their names. Odalys writes them down.'],['Between XXVI and XXVII','Ilsabet lights the last sun-well. Starr stares at it for a long time and says it looks like something they used to keep.']]};
D.LORE4=[
 ['ch22','The First Morning of Shade','A farmer of the steppe','The sun came up and then went out again, in stripes. My son ran from one stripe of light to the next, laughing. I did not laugh. I was counting how many rows of wheat were under the shade.'],
 ['ch22','Aerin’s Survey Order','Wingwright Academy, sealed orders','Survey the land below for the next ring of pillars. Note terrain, water and obstacles. The land is empty. (Margin, in Aerin’s hand: it is not empty. There is a boy running between the shadows.)'],
 ['ch22','The Hum','Starr, to no one in particular','The pillars hum. Not loudly. The same note the Aurealia made, the nights I could not sleep. I do not know how I know that.'],
 ['ch22','Columnar','Carved on the blank band','I was carved with every victory before it happened. I was told that was the same as winning. The band at my top was left blank, and it is the only part of me that ever felt like mine.'],
 ['ch23','Rules of the Armada','Posted on every gun deck','The border moves; the fleet moves with it. What is under the border is not the fleet’s concern. Report any population to the Census. (Scratched under it: we never have.)'],
 ['ch23','The Gull’s Debts','Odalys Brightwell','I owe the Forum, the Foundry, three harbourmasters and a woman in Dacia who fixed my fan for free. That last one is the only debt I intend to pay.'],
 ['ch23','Corsair Song','Sung on the skiffs','The sky is wide and the deck is small, so hold the line and don’t you fall. The sky is wide and the law is far, so take what floats and leave what are.'],
 ['ch23','Aquilon','From its last clean log entry','Border advanced. Weather fair. Fleet nominal. I have flown over the same mountains forty times. I have never once been told to look down.'],
 ['ch24','Twenty Piers','An apprentice of the Span','Twenty piers, and not one stands on stone. The Bridgewright says stone is for people who intend to stay. I asked him what we intend. He told me to fetch rivets.'],
 ['ch24','The Fleeting','A note left on the scaffold','Some of us were built for one task and forgotten when it was done. We flicker. We are very fast. We would like, just once, to be finished.'],
 ['ch24','The Shadow of the Span','Aerin Vale','From the middle of the bridge you can see its shadow on the land. It points straight at the mountains like an arrow. I do not think anyone up here has ever looked.'],
 ['ch24','Apollyx','Etched on his dividers','A bridge is a promise to arrive. I have promised to arrive everywhere. I have never once asked anyone on the other side if they wanted me to.'],
 ['ch25','The Column of Laws','Inscribed in the forum','EVERY STONE COUNTED. EVERY HAND COUNTED. EVERY GRACE EARNED. The letters are very old. Vellum says they are the Order’s, and older than the kingdom by a long way.'],
 ['ch25','Filed Under Materials','A page of the Census','Groundborn, adult, able: one unit of labour. Groundborn, elder: not counted. Groundborn, child: see future labour. (A clerk has written underneath, very small: these are people.)'],
 ['ch25','The Bath-House Rule','Painted over the door','Leave your rank at the door. (Underneath, newer paint: and your shoes. And your levy drones.)'],
 ['ch25','The Census Engine','Stamped inside its drum','I count. I am very good at it. I have counted every soul in the kingdom twice. Not one of them has ever been counted as more than one.'],
 ['ch26','The Sun-Wells','Elder Ilsabet','We store the summer in stone. A well holds a season’s light, if you are careful. This season we have been very careful. We have one well left.'],
 ['ch26','What the Draco Says','A Groundborn saying','The draco only howls when the wind is moving. The wind only moves when something above it is pushing. So when you hear it, look up.'],
 ['ch26','Tavi’s First Smuggle','Tavi of the Groundborn','Nine people in a crate marked “brass fittings”. Odalys signed for it without looking. I asked her why. She said she had never once looked at a crate and did not plan to start.'],
 ['ch26','Deceval','Spoken to Tavi, and written down by Ilsabet','I am not fighting the sky. I am fighting the fact that no one up there has ever come down to ask. You came down. Carry this, and make them hear it.'],
 ['ch27','The Legion of Caelifex','The Column, first band','Under the light of the Aurealia, sworn to Aurealius Maximus and his cohorts, the First Legate raised the Legion of Caelifex, and marched.'],
 ['ch27','A Hundred and Fifty-Five Scenes','Magister Vellum','I counted every scene on the climb. Bridges. Sieges. A star over burning walls. And on every one, the same Legate, never looking back.'],
 ['ch27','The Curator’s Seal','Found at the top of the frieze','Bound into the Neon Codex by the Curator, Kriss A. Starr. Top band reserved. (Starr read this twice and touched the seal, and did not say why.)'],
 ['ch27','The First Legate','From the uncarved band','I obeyed the recall. I never forgave it. The Curator left the top blank and called it hope. I called it a wall. I have stood at this wall for a very long time.'],
 ['ch28','The Last Announcement','Herald Signa','I have announced every victory of Caelifex. This one I wrote myself: the Imperator is coming down. All of us are coming down. Mind the edges.'],
 ['ch28','Optimar','Carved on the last band','A builder who never leaves is only a wall. I built a kingdom in the sky. Now let it rain.'],
 ['ch28','The Grace','Elder Ilsabet, looking up','It rained light for an hour, on the wheat and the wells and the mountains, on everyone at once. Then the bridges came down and became roads. Tavi was on the first one.'],
 ['ch28','Remembering','Aurealius Maximus','For one moment under the Grace, Starr and I remembered the same thing. I cannot write it down. I can only say that it felt like coming home to a house I had built and forgotten.']];
})();

/* ---- workshop: book5-models.js ---- */
/* =====================================================================================================
   BOOK V · THE AETHER — concept model pack (workshop). Rise of the Draco Warriors and the Order of the Flaritivan Dragons.
   Built only from the game's own primitives (NCK), like Books III and IV, so every piece can move into the game.
   Exposes window.B5M:
     B5M.MK[key](opts) → THREE.Group   (humanoids carry userData.rig; everything carries userData.parts; living
                                        things animate themselves through userData.ticks, reading G.userData.clip)
     B5M.PAL, B5M.diorama(), B5M.skyDome(top,bottom), B5M.feather(), B5M.scaleRef()
   The Aether: feather-weight and enormously strong. Pearl and feather-white stone, violet and orange aether light,
   gold Aurealia script, and air you can stand on.
   ===================================================================================================== */
const B5M=(()=>{
const {PI,prim,charMats,std,emi,bas,humanoid,cmFinish,outlineify,rngS}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,roughIco,halo}=prim;
const TAU=PI*2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---------- the Aether palette ---------- */
const PAL={violet:0xb04dff,orange:0xff8a2a,ember:0xffb347,pearl:0xf4f0ff,aether:0x8a6bff,feather:0xfff6e8,indigo:0x1a1240,gold:0xffd27a,teal:0x5ad8ff,rose:0xff6fa8,obsidian:0x221634,jade:0x6affc8,storm:0x9fd8ff,tide:0x3ab8e8,stone:0xb8a88a,night:0x3a2a7a};
/* ---------- helpers ---------- */
const parts=(G,o)=>{G.userData.parts=Object.assign(G.userData.parts||{},o);return G};
const tick=(G,f)=>{(G.userData.ticks=G.userData.ticks||[]).push(f);return G};
const clip=G=>G.userData.clip||'idle';
function tri(pts,m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();const mm=m.clone();mm.side=THREE.DoubleSide;const o=new THREE.Mesh(g,mm);o.castShadow=true;return o}
const rod=(a,b,r,m)=>{const d=new THREE.Vector3().subVectors(b,a),L=d.length(),o=B(Cy(r,r*.8,L,6),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
const glowM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide},o||{}));
const veil=(c,op,ei)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:ei||.5,transparent:true,opacity:op||.55,side:THREE.DoubleSide,depthWrite:false,roughness:.4,flatShading:true});
const stoneM=(c)=>std(c||0xece6f2,{roughness:.8});const goldM=()=>std(PAL.gold,{metalness:.75,roughness:.28});
/* a single feather: quill plus a vane of two flat halves */
function feather(len,c,c2){const g=new THREE.Group(),m=std(c||PAL.feather,{roughness:.6,side:THREE.DoubleSide}),q=std(c2||PAL.gold,{metalness:.5,roughness:.3});
 g.add(B(Cy(.012,.02,len,4),q,0,len/2,0));const w=len*.18;g.add(tri([0,len*.08,0,w,len*.35,0,0,len,0],m),tri([0,len*.08,0,-w*.8,len*.4,0,0,len,0],m));return g}
/* a ring of Aurealia script: a torus with glyph blocks riding it */
function scriptRing(r,c,n,th){const g=new THREE.Group(),m=emi(c,1.4);g.add(B(Tr(r,th||.02,4,40),m));for(let i=0;i<(n||12);i++){const a=i/(n||12)*TAU;g.add(B(Bx(r*.09,r*.05,.015),m,Math.cos(a)*r,Math.sin(a)*r,0,0,0,a))}return g}
/* orbiting motes (embers, feathers, droplets, sparks, stones, stars); call from a tick */
function motes(G,c,n,r,h,kind){const g=new THREE.Group();G.add(g);const L=[];const rn=rngS(n*7+r*13|0);
 for(let i=0;i<n;i++){let m;if(kind==='feather'){m=feather(.22,0xffffff,c);m.scale.setScalar(.8)}else if(kind==='stone')m=B(roughIco(.09,i+3,0),std(c,{roughness:.9}));else if(kind==='drop')m=B(Sp(.05,6),glowM(c));else m=B(Oc(kind==='star'?.035:.05),glowM(c));
  g.add(m);L.push({m,a:rn()*TAU,r:r*(.6+rn()*.6),y:rn()*h,s:.4+rn()*.9,ph:rn()*TAU})}
 tick(G,(t)=>{for(const o of L){const a=o.a+t*o.s*.6;o.m.position.set(Math.cos(a)*o.r,o.y+Math.sin(t*o.s+o.ph)*.25+(kind==='ember'?(t*o.s*.4+o.ph)%h-o.y*.0:0),Math.sin(a)*o.r);if(kind==='ember')o.m.position.y=((t*o.s*.5+o.ph)%1)*h;if(kind==='feather')o.m.rotation.set(Math.sin(t+o.ph)*.6,a,Math.cos(t*1.3+o.ph)*.5)}});return g}
/* a membrane wing: an arm bone, three finger bones, membrane panels; userData.flap(k) opens and folds it */
function dragonWing(side,len,mb,mm,me){const w=new THREE.Group(),arm=new THREE.Group();w.add(arm);
 const elbow=V(side*len*.42,len*.18,-len*.05);arm.add(rod(V(0,0,0),elbow,len*.03,mb));
 const tips=[V(side*len*1.0,len*.34,-len*.1),V(side*len*.92,-len*.02,-len*.22),V(side*len*.7,-len*.3,-len*.3),V(side*len*.36,-len*.42,-len*.26)];
 for(const t of tips){arm.add(rod(elbow,t,len*.016,mb));arm.add(B(Co(len*.025,len*.08,4),me,t.x,t.y,t.z,0,0,side*-PI/2))}
 const pts=[V(0,0,0),elbow,...tips,V(side*len*.12,-len*.2,-len*.05)];
 for(let i=0;i<pts.length-2;i++){const a=i===0?pts[0]:elbow,b=pts[i+1],c=pts[i+2];arm.add(tri([a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z],mm))}
 for(let i=0;i<tips.length-1;i++){const a=tips[i],b=tips[i+1],e=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:me.color||me.emissive,transparent:true,opacity:.9}));arm.add(e)}
 w.traverse(o=>{o.userData.noOutline=1});w.userData.flap=k=>{arm.rotation.z=side*k;arm.rotation.y=side*-k*.25};return w}

/* =====================================================================================================
   THE GREAT WARRIOR · KAEDRIN VEY — one champion, two forms
   ===================================================================================================== */
const P_KAE={armor:0xf1ecfb,trim:0xd9b8ff,cloth:0x4a2a8a,glow:PAL.violet,hair:0xeae6f8,skin:0xe2b896};
const P_DRA={armor:0x2a1842,trim:PAL.orange,cloth:0x1a0f2e,glow:PAL.violet,hair:0x120a20,skin:0x3a2458};
const MK={};
/* Corinthian-human form: pearl plate with violet script, a Corinthian halo of two turning script rings, aether sails
   (four feather-fins of light that let him hover), an ember heart, and the Lumen Glaive. */
MK.kaedrin=()=>{const M=charMats(P_KAE),G=new THREE.Group(),R=humanoid(M,{tw:.5,hs:.34,sw:.32});
 const hair=new THREE.Group();R.head.add(hair);hair.add(B(Bx(.38,.12,.36),M.hair,0,.4,-.01),B(Bx(.36,.26,.08),M.hair,0,.3,-.18));for(let i=0;i<4;i++)hair.add(B(Co(.05,.22,4),M.hair,-.13+i*.09,.46,-.12,-.9,0,0));
 hair.add(B(Bx(.07,.2,.05),emi(PAL.violet,1.5),.13,.3,-.18));
 R.head.add(B(Bx(.36,.04,.04),M.glow,0,.22,.17));for(const sx of[-1,1])R.head.add(B(Co(.03,.12,4),M.trim,sx*.16,.44,.02,-.4,0,sx*.5));
 const crown=new THREE.Group();crown.position.set(0,.36,-.26);R.head.add(crown);const r1=scriptRing(.34,PAL.violet,12,.012),r2=scriptRing(.26,PAL.orange,9,.01);crown.add(r1,r2);crown.add(halo(PAL.violet,.9,0,0,0,.35));
 R.chest.add(B(Bx(.56,.18,.44),M.trim,0,.4,0),B(Bx(.44,.3,.06),M.armor,0,.22,.21));const heart=B(Oc(.085),emi(PAL.orange,2),0,.3,.25);R.chest.add(heart,halo(PAL.orange,.5,0,.3,.28,.7));
 for(const sx of[-1,1]){R['sh'+(sx<0?'R':'L')].add(B(Bx(.22,.1,.24),M.trim,0,.02,0),B(Bx(.24,.04,.26),M.glow,0,.08,0))}
 const coat=new THREE.Group();R.body.add(coat);for(const sx of[-1,1]){coat.add(B(Bx(.22,.66,.04),M.cloth,sx*.12,-.36,-.21,.14));coat.add(B(Bx(.02,.62,.045),M.glow,sx*.23,-.35,-.215,.14))}
 const sails=new THREE.Group();sails.position.set(0,.4,-.24);R.chest.add(sails);const SL=[];
 for(let i=0;i<4;i++){const sd=i<2?1:-1,up=i%2;const f=new THREE.Group();const vm=veil(i%2?PAL.violet:0xd9b8ff,.5);f.add(tri([0,0,0,sd*.25,.12,-.05,sd*1.05,up?.75:.15,-.2],vm),tri([0,0,0,sd*1.05,up?.75:.15,-.2,sd*.5,up?.05:-.45,-.12],vm));
  f.add(rod(V(0,0,0),V(sd*1.05,up?.75:.15,-.2),.012,M.trim));f.position.y=up?.05:-.08;sails.add(f);SL.push({f,sd,up})}
 const glaive=new THREE.Group();R.handR.add(glaive);glaive.position.set(0,-.05,.05);glaive.add(B(Cy(.026,.026,2.1,6),M.trim,0,0,.25,PI/2));
 const blade=new THREE.Group();blade.position.z=1.32;glaive.add(blade);blade.add(B(Tr(.26,.035,4,16,PI*1.1),emi(PAL.violet,1.8),0,.05,.08,PI/2,0,PI*.45));blade.add(B(Co(.05,.42,4),emi(0xffffff,1.4),0,0,.22,PI/2));blade.add(halo(PAL.violet,.8,0,0,.15,.7));
 glaive.add(B(Oc(.07),emi(PAL.orange,2),0,0,-.8),B(Tr(.07,.02,4,10),M.trim,0,0,1.1));
 tick(G,(t,dt)=>{r1.rotation.z+=dt*.5;r2.rotation.z-=dt*.8;const c=clip(G),open=/hover|glide|transform|ward|blast|leap|nova/.test(c)?1:.35;for(const s of SL){s.f.rotation.y=s.sd*(-.15+(1-open)*.9)+Math.sin(t*2+(s.up?1:0))*.08;s.f.rotation.z=s.sd*(s.up?.1:-.05)*open}heart.scale.setScalar(1+Math.sin(t*4)*.12)});
 return parts(cmFinish(R,M,G),{weapon:glaive,kind:'lance',form:'human',sails})};
/* Draco form: the hybrid of Kaedrin and the Aether dragon Vey. Obsidian-violet scale armour with orange seams, a dragon
   helm, horns, great membrane wings of violet light veined in orange, a tail, and claws that burn. Hand to hand first,
   aether blasts and fireballs second. */
MK.kaedrinDraco=()=>{const M=charMats(P_DRA),G=new THREE.Group(),R=humanoid(M,{tw:.62,hs:.36,sw:.38,th:.56});
 const sc=std(0x3a2058,{metalness:.35,roughness:.4}),seam=emi(PAL.orange,1.8),vg=emi(PAL.violet,1.6);
 const helm=new THREE.Group();R.head.add(helm);helm.add(B(Bx(.4,.3,.42),sc,0,.24,0),B(Bx(.3,.14,.3),sc,0,.16,.24),B(Bx(.26,.05,.22),M.trim,0,.1,.32));
 for(const sx of[-1,1]){helm.add(B(Sp(.045,6),seam,sx*.1,.26,.2));const h=B(Co(.06,.5,5),M.trim,sx*.16,.42,-.12,-1.05,0,sx*-.35);helm.add(h);helm.add(B(Co(.04,.28,4),M.trim,sx*.21,.3,-.18,-1.3,0,sx*-.9))}
 helm.add(B(Bx(.04,.18,.36),seam,0,.42,-.02));for(let i=0;i<4;i++)helm.add(B(Co(.035,.14,4),M.trim,0,.44-i*.06,-.2-i*.06,-1.1));
 R.chest.add(B(Bx(.68,.22,.48),sc,0,.42,0),B(Bx(.5,.36,.07),sc,0,.22,.23));const core=B(Oc(.12),seam,0,.3,.27);R.chest.add(core,halo(PAL.orange,.8,0,.3,.3,.8));
 for(let i=0;i<3;i++)R.chest.add(B(Bx(.42-i*.08,.025,.02),seam,0,.12-i*.08,.27));
 for(const sx of[-1,1]){const s=R['sh'+(sx<0?'R':'L')];s.add(B(Bx(.28,.14,.3),sc,0,.03,0));for(let i=0;i<3;i++)s.add(B(Co(.05,.24-i*.04,4),M.trim,sx*(.06+i*.05),.12,-.04-i*.05,-.3,0,sx*-.5));s.add(halo(PAL.violet,.45,0,.12,0,.5))}
 for(const hd of[R.handR,R.handL]){hd.add(B(Bx(.17,.12,.17),sc,0,-.03,0));for(let i=0;i<3;i++)hd.add(B(Co(.025,.16,4),seam,-.05+i*.05,-.12,.08,.9));hd.add(halo(PAL.orange,.35,0,-.1,.06,.7))}
 for(const k of[R.kneeR,R.kneeL])k.add(B(Co(.05,.16,4),M.trim,0,.02,.1,-1.2));
 const wm=veil(0x8a2ae0,.8,.9),wl=dragonWing(1,1.55,M.trim,wm,seam),wr=dragonWing(-1,1.55,M.trim,wm,seam);wl.position.set(.16,.5,-.26);wr.position.set(-.16,.5,-.26);R.chest.add(wl,wr);
 const tail=new THREE.Group();tail.position.set(0,-.05,-.18);R.body.add(tail);let prev=tail;const TS=[];
 for(let i=0;i<7;i++){const s=new THREE.Group();s.position.set(0,-.02,i?-.2:0);prev.add(s);const r=.11-i*.012;s.add(B(Cy(r*.85,r,.22,6),sc,0,0,-.1,PI/2),B(Co(.025,.08,4),seam,0,r,-.1));TS.push(s);prev=s}
 prev.add(B(Oc(.12),seam,0,0,-.25));prev.children[prev.children.length-1].scale.set(1.3,.35,1.6);
 tick(G,(t,dt)=>{const c=clip(G),fly=/hover|glide|leap|diveslam|nova|transform|roar|uppercut/.test(c),k=fly?.25+Math.sin(t*(c==='hover'?6:9))*.55:-.55+Math.sin(t*1.2)*.05;wl.userData.flap(k);wr.userData.flap(k);
  TS.forEach((s,i)=>{s.rotation.y=Math.sin(t*2.2-i*.6)*.12;s.rotation.x=.08+(fly?.05:0)});core.scale.setScalar(1+Math.sin(t*5)*.15)});
 return parts(cmFinish(R,M,G),{kind:'claw',form:'draco',dwings:[wl,wr],tail})};

/* =====================================================================================================
   DRAGONS · one builder for the Order's dragons, the hatchling Vey, wyverns and the Rift Wyrm
   ===================================================================================================== */
function dragon(o){o=Object.assign({body:0x6a4aa8,belly:0xd9c8ff,mem:PAL.violet,edge:PAL.orange,eye:PAL.orange,horn:PAL.gold,s:1,legs:4,neck:5,tail:9,horns:'swept',aura:null,wyvern:false,rift:false,crown:false},o);
 const G=new THREE.Group(),S=o.s,bm=std(o.body,{metalness:.25,roughness:.45}),blm=std(o.belly,{roughness:.6}),hm=std(o.horn,{metalness:.6,roughness:.3}),em=emi(o.edge,1.7),ey=emi(o.eye,2.4);
 const body=new THREE.Group();body.position.y=1.5*S;G.add(body);
 body.add(B(Bx(1.15*S,1*S,2.3*S),bm,0,0,0),B(Bx(.9*S,.3*S,2*S),blm,0,-.5*S,0),B(Bx(1*S,.8*S,.7*S),bm,0,.12*S,.95*S));
 for(let i=0;i<6;i++)body.add(B(Co(.12*S,.4*S,4),em,0,.55*S,.9*S-i*.4*S,-.35));
 if(o.rift)for(let i=0;i<9;i++){const c=B(Bx(.05*S,.6*S,.03*S),emi(i%2?PAL.orange:PAL.violet,2.2),(Math.random()-.5)*1.1*S,(Math.random()-.4)*.8*S,(Math.random()-.5)*2*S,0,Math.random()*PI,Math.random()-.5);body.add(c)}
 /* neck and head */
 let prev=new THREE.Group();prev.position.set(0,.3*S,1.2*S);body.add(prev);const NK=[];
 for(let i=0;i<o.neck;i++){const s=new THREE.Group();s.position.set(0,.28*S,.22*S);s.rotation.x=-.18;prev.add(s);s.add(B(Cy(.26*S-i*.02*S,.32*S-i*.02*S,.45*S,7),bm,0,0,0,PI/2.6),B(Co(.07*S,.22*S,4),em,0,.28*S,-.05*S,-.3));NK.push(s);prev=s}
 const head=new THREE.Group();head.position.set(0,.18*S,.3*S);head.rotation.x=.6;prev.add(head);
 head.add(B(Bx(.55*S,.42*S,.6*S),bm,0,0,0),B(Bx(.4*S,.24*S,.6*S),bm,0,-.06*S,.5*S));const jaw=new THREE.Group();jaw.position.set(0,-.18*S,.1*S);head.add(jaw);jaw.add(B(Bx(.36*S,.1*S,.85*S),blm,0,-.02*S,.35*S));
 for(let i=0;i<4;i++)for(const sx of[-1,1])head.add(B(Co(.025*S,.09*S,3),bm.clone(),sx*.15*S,-.2*S,.35*S+i*.14*S,PI));
 for(const sx of[-1,1]){head.add(B(Bx(.1*S,.06*S,.12*S),ey,sx*.2*S,.08*S,.22*S));head.add(halo(o.eye,.35*S,sx*.22*S,.08*S,.26*S,.8));
  if(o.horns==='swept'){head.add(B(Co(.08*S,.9*S,5),hm,sx*.2*S,.25*S,-.3*S,-1.15,0,sx*-.25));head.add(B(Co(.05*S,.5*S,4),hm,sx*.3*S,.1*S,-.3*S,-1.4,0,sx*-.8))}
  else if(o.horns==='crown'){for(let i=0;i<3;i++)head.add(B(Co(.06*S,.55*S-i*.1*S,5),hm,sx*(.1+i*.1)*S,.3*S,-.15*S-i*.08*S,-.6,0,sx*-.4))}
  else if(o.horns==='antler'){const a=new THREE.Group();a.position.set(sx*.18*S,.28*S,-.2*S);head.add(a);a.add(rod(V(0,0,0),V(sx*.3*S,.6*S,-.2*S),.04*S,hm),rod(V(sx*.15*S,.3*S,-.1*S),V(sx*.45*S,.45*S,.05*S),.03*S,hm),rod(V(sx*.25*S,.5*S,-.15*S),V(sx*.2*S,.8*S,-.35*S),.025*S,hm))}
  head.add(B(Bx(.04*S,.3*S,.25*S),em,sx*.29*S,.05*S,-.15*S,0,0,sx*.3))}
 if(o.crown){const cr=scriptRing(.45*S,o.edge,10,.02*S);cr.position.set(0,.55*S,-.15*S);cr.rotation.x=PI/2.4;head.add(cr);tick(G,(t,dt)=>cr.rotation.z+=dt*.6)}
 /* tail */
 let tp=new THREE.Group();tp.position.set(0,.05*S,-1.15*S);body.add(tp);const TL=[];
 for(let i=0;i<o.tail;i++){const s=new THREE.Group();s.position.set(0,0,i?-.32*S:0);tp.add(s);const r=(.34-i*.03)*S;s.add(B(Cy(Math.max(.04*S,r*.8),Math.max(.05*S,r),.36*S,6),bm,0,0,-.16*S,PI/2));s.add(B(Co(.06*S,.18*S,4),em,0,r,-.16*S,-.3));TL.push(s);tp=s}
 const spade=B(Oc(.28*S),em,0,0,-.35*S);spade.scale.set(1.2,.3,1.6);tp.add(spade);
 /* legs */
 const LG=[];const legAt=(x,z,front)=>{const l=new THREE.Group();l.position.set(x,-.35*S,z);body.add(l);l.add(B(Bx(.28*S,.7*S,.34*S),bm,0,-.35*S,0));const sh=new THREE.Group();sh.position.y=-.7*S;l.add(sh);sh.add(B(Bx(.22*S,.6*S,.24*S),bm,0,-.25*S,front?.08*S:-.08*S,front?.2:-.25));const ft=B(Bx(.32*S,.12*S,.42*S),bm,0,-.58*S,.1*S);sh.add(ft);for(let i=-1;i<=1;i++)sh.add(B(Co(.04*S,.16*S,3),hm,i*.1*S,-.6*S,.34*S,PI/2));LG.push(l);return l};
 if(o.legs===4){legAt(.5*S,.75*S,1);legAt(-.5*S,.75*S,1);legAt(.5*S,-.75*S,0);legAt(-.5*S,-.75*S,0)}else{legAt(.45*S,-.5*S,0);legAt(-.45*S,-.5*S,0)}
 /* wings */
 const wlen=(o.wyvern?3.2:2.8)*S,wmm=veil(o.mem,.78,.8),wl=dragonWing(1,wlen,hm,wmm,em),wr=dragonWing(-1,wlen,hm,wmm,em);wl.position.set(.5*S,.45*S,.6*S);wr.position.set(-.5*S,.45*S,.6*S);body.add(wl,wr);
 if(o.aura)motes(G,o.aura.c,o.aura.n||18,o.aura.r||2.4*S,o.aura.h||3.5*S,o.aura.kind);
 tick(G,(t,dt)=>{const c=clip(G),fly=/hover|swoop|dive|breath|roar|flap|crash/.test(c);const sp=c==='flap'?7:fly?3.2:1.2,am=fly?.55:.12;const k=fly?Math.sin(t*sp)*am+.1:-.5+Math.sin(t*1.1)*.06;wl.userData.flap(k);wr.userData.flap(k);
  TL.forEach((s,i)=>{s.rotation.y=Math.sin(t*1.8-i*.5)*.14;s.rotation.x=Math.sin(t*1.2-i*.4)*.04});NK.forEach((s,i)=>s.rotation.y=Math.sin(t*.9-i*.3)*.05);
  const br=c==='breath'||c==='roar';head.rotation.x=.6+(br?-.35:0)+Math.sin(t*1.4)*.04;jaw.rotation.x=br?.55+Math.sin(t*20)*.04:.05+Math.sin(t*1.4)*.03;
  body.position.y=1.5*S+(fly?.5*S+Math.sin(t*sp)*.15*S:Math.sin(t*1.6)*.03*S);LG.forEach((l,i)=>l.rotation.x=fly?.6:0)});
 return parts(G,{dbody:body,head,jaw,dwings:[wl,wr],tail:TL,dragon:1,boss:S>=1.6})}
MK.vey=()=>parts(dragon({body:0x7a5ad0,belly:0xffe2c8,mem:PAL.violet,edge:PAL.orange,s:.38,neck:4,tail:7,horns:'swept',aura:{c:PAL.orange,kind:'ember',n:10,r:.8,h:1.6}}),{boss:false,small:1});
MK.solvanyr=()=>dragon({body:0xf2e6c8,belly:0xfff6e0,mem:0xffe6a0,edge:PAL.gold,eye:0xffffff,horn:0xfff0c0,s:1.35,horns:'antler',crown:true,aura:{c:PAL.gold,kind:'feather',n:16}});
MK.pyrellion=()=>dragon({body:0x8a2a1a,belly:0xffb347,mem:PAL.orange,edge:0xff5a1a,eye:0xffe08a,horn:0x2a1410,s:1.8,horns:'crown',aura:{c:PAL.ember,kind:'ember',n:26,h:5}});
MK.nimbrathe=()=>dragon({body:0x5a6a9a,belly:0xd8e8ff,mem:PAL.storm,edge:0xbfefff,eye:0xffffff,horn:0xd8e8ff,s:1.3,horns:'swept',aura:{c:0xbfefff,kind:'spark',n:20}});
MK.thalveyn=()=>dragon({body:0x1a5a7a,belly:0x9fe8ff,mem:PAL.tide,edge:0x7af0ff,eye:0xdfffff,horn:0xcff8ff,s:1.3,horns:'crown',aura:{c:0x7af0ff,kind:'drop',n:22}});
MK.grauvoth=()=>dragon({body:0x6a5a44,belly:0xc8b890,mem:0x9a8a5a,edge:PAL.jade,eye:PAL.jade,horn:0x4a3a2a,s:1.5,legs:4,horns:'antler',aura:{c:0x9a8a6a,kind:'stone',n:14}});
MK.umbriel=()=>dragon({body:0x1a1230,belly:0x4a3a7a,mem:PAL.night,edge:0xb9a8ff,eye:0xeae0ff,horn:0xb9a8ff,s:1.3,horns:'swept',aura:{c:0xeae0ff,kind:'star',n:28}});
MK.wyvernling=()=>parts(dragon({body:0x4a2a5a,belly:0xb88aa8,mem:0x8a3aa8,edge:PAL.orange,s:.42,legs:2,wyvern:true,neck:3,tail:6,horns:'swept'}),{flyer:1,boss:false});
MK.vasha=()=>{const G=dragon({body:0x3a1a4a,belly:0xc88ab8,mem:0xa83ac8,edge:PAL.rose,eye:0xffd0ff,horn:0xfff0ff,s:2.1,legs:2,wyvern:true,neck:5,tail:10,horns:'crown',crown:true,aura:{c:PAL.rose,kind:'feather',n:14}});return G};
MK.vorthaxis=()=>{const G=dragon({body:0x140c22,belly:0x3a2050,mem:0x3a1a5a,edge:PAL.orange,eye:PAL.violet,horn:0x0a0612,s:2.6,horns:'crown',rift:true,crown:true,tail:11,aura:{c:PAL.violet,kind:'spark',n:30,r:6,h:7}});
 const fr=new THREE.Group();G.add(fr);const F=[];for(let i=0;i<10;i++){const m=B(roughIco(.4+Math.random()*.5,i+40,0),std(0x1a1028,{roughness:.9}));m.add(B(Bx(.05,.9,.05),emi(i%2?PAL.orange:PAL.violet,2.4)));fr.add(m);F.push({m,a:i/10*TAU,r:5+Math.random()*2,y:2+Math.random()*5})}
 tick(G,t=>{for(const f of F){const a=f.a+t*.25;f.m.position.set(Math.cos(a)*f.r,f.y+Math.sin(t+f.a)*.6,Math.sin(a)*f.r);f.m.rotation.set(t*.3+f.a,t*.2,0)}});return G};

/* =====================================================================================================
   PRIMORDIAL SPIRITS · older than any sentient thing; forged into form in this book
   ===================================================================================================== */
function spirit(o){o=Object.assign({c:PAL.gold,c2:0xffffff,s:1,core:'ico',rings:3,spikes:0,ribbons:2,mask:false,shards:0,motes:null,veils:0},o);
 const G=new THREE.Group(),S=o.s,cg=new THREE.Group();cg.position.y=2.2*S;G.add(cg);const cm=emi(o.c,2.2);
 let core;if(o.core==='ico')core=B(roughIco(.55*S,7,1),cm);else if(o.core==='oct')core=B(Oc(.6*S),cm);else if(o.core==='orb')core=B(Sp(.55*S,16),new THREE.MeshStandardMaterial({color:o.c,emissive:o.c,emissiveIntensity:1.2,transparent:true,opacity:.9}));else{core=B(Sp(.45*S,12),cm)}
 cg.add(core,halo(o.c,2.6*S,0,0,0,.65),halo(o.c2,1.2*S,0,0,0,.6));
 for(let i=0;i<o.spikes;i++){const a=i/o.spikes*TAU;const sp=B(Co(.07*S,.9*S,4),emi(o.c2,1.6),Math.cos(a)*.75*S,Math.sin(a)*.75*S,0,0,0,a-PI/2);cg.add(sp)}
 const RG=[];for(let i=0;i<o.rings;i++){const r=scriptRing((1+i*.45)*S,i%2?o.c2:o.c,10+i*4,.025*S);r.rotation.x=PI/2+(i-1)*.5;r.rotation.y=i*.7;cg.add(r);RG.push(r)}
 const SH=[];for(let i=0;i<o.shards;i++){const m=B(Oc(.18*S),i%2?emi(o.c,1.8):std(0x1a1028,{roughness:.6}));m.scale.set(.6,1.6,.6);cg.add(m);SH.push({m,a:i/o.shards*TAU,r:(1.4+(i%3)*.35)*S,y:((i%4)-1.5)*.4*S})}
 if(o.mask){const mk=new THREE.Group();mk.position.set(0,0,.62*S);cg.add(mk);const mm=std(0xfff8f0,{roughness:.35,metalness:.1});mk.add(B(Bx(.6*S,.75*S,.12*S),mm),B(Bx(.14*S,.05*S,.05*S),emi(o.c,2),-.13*S,.1*S,.07*S),B(Bx(.14*S,.05*S,.05*S),emi(o.c,2),.13*S,.1*S,.07*S),B(Bx(.05*S,.25*S,.04*S),emi(o.c2,1.6),0,-.15*S,.07*S));cg.userData.mask=mk}
 const RB=[];for(let r=0;r<o.ribbons;r++){const grp=new THREE.Group();G.add(grp);const segs=[];for(let i=0;i<26;i++){const m=B(Bx(.14*S,.04*S,.22*S),glowM(r%2?o.c2:o.c,{opacity:.7}));grp.add(m);segs.push(m)}RB.push({segs,ph:r*PI})}
 const VL=[];for(let i=0;i<o.veils;i++){const v=new THREE.Mesh(new THREE.CylinderGeometry(.9*S+i*.4*S,1.6*S+i*.5*S,3.2*S,18,1,true),veil(o.c,.18));v.position.y=1.4*S;G.add(v);VL.push(v)}
 if(o.motes)motes(G,o.motes.c||o.c,o.motes.n||20,o.motes.r||2.2*S,o.motes.h||4*S,o.motes.kind);
 tick(G,(t,dt)=>{const c=clip(G),fast=/pulse|forge|cast|shatter/.test(c)?3:1;cg.position.y=2.2*S+Math.sin(t*1.2)*.18*S;core.rotation.y+=dt*.6*fast;core.rotation.x+=dt*.3;
  RG.forEach((r,i)=>{r.rotation.z+=dt*(i%2?-1:1)*(.4+i*.15)*fast});SH.forEach(s=>{const a=s.a+t*.5*fast;s.m.position.set(Math.cos(a)*s.r,s.y+Math.sin(t*2+s.a)*.15*S,Math.sin(a)*s.r);s.m.rotation.y=-a});
  RB.forEach(rb=>rb.segs.forEach((m,i)=>{const k=i/26,a=k*TAU*1.6+t*.9*fast+rb.ph,rr=(1.6-k*.9)*S;m.position.set(Math.cos(a)*rr,.2*S+k*4*S,Math.sin(a)*rr);m.rotation.y=-a;m.material.opacity=.75*(1-k*.6)}));
  VL.forEach((v,i)=>{v.rotation.y+=dt*(i%2?-.2:.3);v.material.opacity=.14+Math.sin(t*1.5+i)*.05});const sc=c==='pulse'?1+Math.sin(((t*2)%1)*PI)*.2:1;core.scale.setScalar(sc)});
 return parts(G,{core,rings:RG,spirit:1,prop:0,boss:S>=1.6})}
MK.aurelith=()=>spirit({c:PAL.gold,c2:0xffffff,core:'oct',spikes:12,rings:3,ribbons:2,motes:{c:0xffffff,kind:'star',n:18}});
MK.ignivar=()=>{const G=spirit({c:PAL.orange,c2:PAL.violet,core:'ico',rings:2,ribbons:2,shards:8,motes:{c:PAL.ember,kind:'ember',n:24,h:4.5}});
 const cage=new THREE.Group();cage.position.y=2.2;G.add(cage);for(let i=0;i<6;i++){const a=i/6*TAU;const b=B(Bx(.08,1.6,.08),std(0x1a1028,{roughness:.6}),Math.cos(a)*.85,0,Math.sin(a)*.85,0,0,Math.cos(a)*.25);cage.add(b)}
 tick(G,(t,dt)=>{cage.rotation.y+=dt*.3;cage.position.y=2.2+Math.sin(t*1.2)*.18});return G};
MK.thalassyne=()=>{const G=spirit({c:PAL.tide,c2:0xdfffff,core:'orb',rings:0,ribbons:3,mask:true,motes:{c:0x9ff0ff,kind:'drop',n:26}});
 const waves=[];for(let i=0;i<4;i++){const w=B(Tr(1.1+i*.35,.06,5,40),glowM(i%2?0x7af0ff:PAL.tide,{opacity:.6}));w.rotation.x=PI/2;w.position.y=.6+i*.25;G.add(w);waves.push(w)}
 tick(G,t=>waves.forEach((w,i)=>{w.position.y=.6+i*.25+Math.sin(t*1.4+i)*.12;w.scale.setScalar(1+Math.sin(t*1.1+i*.8)*.06)}));return G};
MK.zephyrion=()=>spirit({c:PAL.storm,c2:0xffffff,core:'orb',rings:1,ribbons:4,veils:2,motes:{c:0xffffff,kind:'feather',n:22,r:2.6}});
MK.gaiamnos=()=>{const G=spirit({c:PAL.jade,c2:PAL.gold,core:'ico',rings:0,ribbons:0,shards:0,motes:{c:0x9a8a6a,kind:'stone',n:16,r:2.8}});
 const sr=[];for(let i=0;i<3;i++){const ring=new THREE.Group();ring.position.y=2.2;ring.rotation.x=PI/2+(i-1)*.45;G.add(ring);for(let j=0;j<10+i*3;j++){const a=j/(10+i*3)*TAU,r=1.3+i*.5;const st=B(Bx(.3,.22,.18),std(PAL.stone,{roughness:.9}),Math.cos(a)*r,Math.sin(a)*r,0,0,0,a);st.add(B(Bx(.18,.04,.02),emi(PAL.jade,1.6),0,0,.1));ring.add(st)}sr.push(ring)}
 const mono=B(Bx(.4,1.4,.25),std(0x3a3428,{roughness:.8}),0,2.2,0);mono.add(B(Bx(.05,1,.03),emi(PAL.gold,1.6),0,0,.14));G.add(mono);
 tick(G,(t,dt)=>{sr.forEach((r,i)=>r.rotation.z+=dt*(i%2?-.2:.15));mono.rotation.y+=dt*.2;mono.position.y=2.2+Math.sin(t)*.1});return G};
MK.noxhara=()=>{const G=spirit({c:0x6a4aff,c2:0xeae0ff,core:'orb',rings:2,ribbons:1,veils:1,motes:{c:0xeae0ff,kind:'star',n:36,r:2.8}});
 const moons=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.32,.07,6,20,PI*1.2),emi(0xeae0ff,1.6));G.add(m);moons.push(m)}
 tick(G,t=>moons.forEach((m,i)=>{const a=t*.4+i*TAU/3;m.position.set(Math.cos(a)*2,2.2+Math.sin(t+i)*.5,Math.sin(a)*2);m.rotation.set(0,-a,PI*.6)}));return G};
MK.unformed=()=>{const G=spirit({c:PAL.violet,c2:PAL.orange,s:1.8,core:'ico',rings:4,ribbons:3,shards:14,motes:{c:PAL.orange,kind:'spark',n:30,r:4,h:6}});
 tick(G,t=>{const cg=G.children[0];cg.scale.set(1+Math.sin(t*7)*.08,1+Math.sin(t*5.3)*.1,1+Math.cos(t*6.1)*.08);cg.rotation.z=Math.sin(t*3.7)*.15});return parts(G,{boss:1})};

/* =====================================================================================================
   ENEMIES
   ===================================================================================================== */
MK.featherwisp=()=>{const G=new THREE.Group(),b=new THREE.Group();b.position.y=1.6;G.add(b);b.add(B(Oc(.16),emi(0xfff0d0,2)),halo(PAL.gold,.9,0,0,0,.7));
 const W=[];for(let i=0;i<4;i++){const sd=i<2?1:-1,f=feather(.75,0xfffaf0,PAL.gold);f.rotation.z=sd*(i%2?1.9:1.2);f.position.x=sd*.05;b.add(f);W.push({f,sd,b0:f.rotation.z})}
 motes(G,PAL.gold,8,.5,2.2,'star');tick(G,t=>{W.forEach((w,i)=>w.f.rotation.z=w.b0+w.sd*Math.sin(t*14+i)*.35);b.position.y=1.6+Math.sin(t*3)*.15});return parts(G,{body:b,flyer:1})};
MK.tallyseraph=()=>{const G=new THREE.Group(),b=new THREE.Group();b.position.y=2;G.add(b);const br=goldM(),pg=std(0xf2ead8,{roughness:.7,side:THREE.DoubleSide});
 b.add(B(Sp(.32,12),std(0x2a2238,{metalness:.5,roughness:.3})),B(Sp(.14,10),emi(PAL.violet,2.2),0,0,.24),B(Tr(.36,.04,5,24),br));
 const W=[];for(let i=0;i<6;i++){const a=i/6*TAU;const w=new THREE.Group();w.rotation.z=a;b.add(w);for(let j=0;j<4;j++){const sl=B(Bx(.16,.5-j*.08,.02),pg,0,.5+j*.32,-.05-j*.02);sl.rotation.z=.15;w.add(sl);sl.add(B(Bx(.12,.012,.025),emi(PAL.violet,1.5),0,0,.012))}W.push(w)}
 const quill=B(Co(.03,.5,4),br,.32,-.2,.15,0,0,-2.4);b.add(quill);
 tick(G,(t,dt)=>{b.rotation.z+=dt*.4;b.position.y=2+Math.sin(t*1.8)*.15;W.forEach((w,i)=>w.scale.setScalar(1+Math.sin(t*3+i)*.06));quill.rotation.y=Math.sin(t*8)*.3});return parts(G,{body:b,flyer:1,eye:b.children[1]})};
function fearBody(s,masks){const G=new THREE.Group(),sh=std(0x1a1028,{roughness:.9}),cr=emi(PAL.orange,2),cv=emi(PAL.violet,2);const body=new THREE.Group();body.position.y=1.1*s;G.add(body);
 body.add(B(roughIco(.55*s,11,1),sh));body.add(B(roughIco(.35*s,12,1),sh,0,.6*s,.1*s));/* shadow tendrils trail down to the floor: a fear has weight, it stands on the ground it haunts */for(let i=0;i<8;i++){const t=B(Bx(.1*s,1.1*s,.02*s),sh,Math.cos(i)*.4*s,-.6*s,Math.sin(i)*.4*s,(Math.random()-.5)*.3,i,(Math.random()-.5)*.3);body.add(t)}
 for(let i=0;i<5;i++)body.add(B(Bx(.03*s,.5*s,.03*s),i%2?cr:cv,(Math.random()-.5)*.8*s,(Math.random()-.3)*.6*s,.35*s,0,0,Math.random()-.5));
 const MS=[];const mm=std(0xfff8f0,{roughness:.35});for(let i=0;i<masks;i++){const m=new THREE.Group();m.add(B(Bx(.32*s,.4*s,.07*s),mm),B(Bx(.08*s,.03*s,.03*s),i%2?cr:cv,-.07*s,.06*s,.04*s),B(Bx(.08*s,.03*s,.03*s),i%2?cr:cv,.07*s,.06*s,.04*s),B(Bx(.14*s,.02*s,.03*s),std(0x1a1028),0,-.1*s,.04*s,0,0,i%2?.4:-.4));body.add(m);MS.push({m,a:i/Math.max(1,masks)*TAU})}
 for(const sx of[-1,1]){const arm=new THREE.Group();arm.position.set(sx*.5*s,.2*s,.1*s);body.add(arm);arm.add(B(Bx(.14*s,.7*s,.14*s),sh,0,-.3*s,0,0,0,sx*.3));for(let i=0;i<3;i++)arm.add(B(Co(.03*s,.25*s,3),cr,sx*.15*s+(i-1)*.05*s,-.72*s,.05*s,PI))}
 tick(G,t=>{body.position.y=1.1*s+Math.sin(t*2.4)*.05*s;MS.forEach((o,i)=>{if(i===0&&masks===1){o.m.position.set(0,.62*s,.45*s);o.m.rotation.y=Math.sin(t*1.5)*.2;return}const a=o.a+t*.5;o.m.position.set(Math.cos(a)*.75*s,.5*s+Math.sin(t*2+i)*.15*s,Math.sin(a)*.75*s);o.m.rotation.y=-a+PI/2})});return parts(G,{body})}
MK.fearling=()=>fearBody(1,1);
MK.riftbrute=()=>parts(fearBody(1.9,5),{heavy:1});
MK.acolyte=()=>{const M=charMats({armor:0x3a1a3a,trim:PAL.gold,cloth:0x6a1a3a,glow:PAL.orange,hair:0x1a0e10,skin:0xb07a5a}),G=new THREE.Group(),R=humanoid(M,{tw:.5,hs:.34,sw:.31});
 const hood=new THREE.Group();R.head.add(hood);hood.add(B(Bx(.42,.4,.42),M.cloth,0,.24,-.02),B(Bx(.34,.2,.36),std(0xf2e6d0,{roughness:.5}),0,.42,.06));for(const sx of[-1,1])hood.add(B(Co(.04,.3,4),std(0xf2e6d0),sx*.14,.55,-.05,-.8,0,sx*-.4));hood.add(B(Bx(.24,.04,.04),M.glow,0,.25,.2));
 const robe=new THREE.Group();R.body.add(robe);robe.add(B(Cy(.26,.42,.9,8),M.cloth,0,-.5,0),B(Bx(.06,.8,.05),M.trim,0,-.45,.25));
 const staff=new THREE.Group();R.handR.add(staff);staff.add(B(Cy(.025,.025,1.9,6),std(0x3a2418),0,0,.1,PI/2));const fl=new THREE.Group();fl.position.z=1.05;staff.add(fl);fl.add(B(Tr(.12,.025,4,12),M.trim),B(Sp(.09,8),emi(PAL.orange,2.4)),halo(PAL.orange,.9,0,0,0,.8));
 tick(G,t=>fl.scale.setScalar(1+Math.sin(t*9)*.1));return parts(cmFinish(R,M,G),{kind:'spear'})};
MK.quillsentinel=()=>{const G=new THREE.Group(),st=std(0xe8e0f0,{roughness:.85}),gl=emi(PAL.violet,1.8),gd=goldM();const body=new THREE.Group();body.position.y=1.6;G.add(body);
 body.add(B(roughIco(.9,21,1),st),B(Oc(.22),gl,0,.1,.75),halo(PAL.violet,.9,0,.1,.8,.7));const head=B(roughIco(.4,22,1),st,0,1,.2);body.add(head);head.add(B(Bx(.4,.06,.05),gl,0,0,.36));
 for(let i=0;i<9;i++){const q=feather(1.4,0xfff6ee,PAL.gold);q.position.set((i-4)*.16,.6,-.4);q.rotation.set(-.5,0,(i-4)*-.14);body.add(q)}
 for(const sx of[-1,1]){const a=new THREE.Group();a.position.set(sx*.95,.2,0);body.add(a);a.add(B(roughIco(.35,30+sx,1),st,0,-.3,0),B(roughIco(.3,32+sx,1),st,0,-.9,.1));a.add(B(Tr(.22,.05,4,12),gd,0,-.6,0,PI/2))}
 for(const sx of[-1,1])G.add(B(roughIco(.38,40+sx,1),st,sx*.45,.4,0));
 tick(G,t=>{body.position.y=1.6+Math.sin(t*1.4)*.03;head.rotation.y=Math.sin(t*.8)*.3});return parts(G,{body,head,heavy:1})};

/* =====================================================================================================
   BOSSES (beyond the dragons and spirits above)
   ===================================================================================================== */
MK.tallyforge=()=>{const G=new THREE.Group(),br=goldM(),ir=std(0x2a2238,{metalness:.6,roughness:.35}),pg=std(0xf2ead8,{roughness:.7}),gl=emi(PAL.violet,2);const body=new THREE.Group();G.add(body);
 body.add(B(Cy(2.6,3.2,1.2,12),ir,0,.6,0),B(Tr(2.9,.12,5,36),br,0,1.2,0,PI/2));const RG=[];
 for(let i=0;i<4;i++){const r=new THREE.Group();r.position.y=2.2+i*1.1;body.add(r);const rad=2.2-i*.35;r.add(B(Tr(rad,.12,5,32),br,0,0,0,PI/2));for(let j=0;j<14;j++){const a=j/14*TAU;const sl=B(Bx(.4,.7,.06),pg,Math.cos(a)*rad,0,Math.sin(a)*rad,0,-a+PI/2,0);sl.add(B(Bx(.3,.02,.07),gl,0,.15,0));r.add(sl)}RG.push(r)}
 const eye=new THREE.Group();eye.position.y=7.2;body.add(eye);eye.add(B(Sp(.9,16),ir),B(Sp(.42,12),gl,0,0,.62),halo(PAL.violet,3,0,0,.7,.8),B(Tr(1,.1,5,24),br));
 const ARM=[];for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;const arm=new THREE.Group();arm.position.set(Math.cos(a)*2,4,Math.sin(a)*2);arm.rotation.y=-a;body.add(arm);arm.add(rod(V(0,0,0),V(1.6,1.4,0),.12,br),rod(V(1.6,1.4,0),V(2.4,.2,0),.1,br));const q=feather(1.4,0xfff6ee,PAL.violet);q.position.set(2.4,.2,0);q.rotation.z=PI*.8;arm.add(q);ARM.push(arm)}
 for(const sx of[-1,1]){const ch=B(Cy(.3,.4,2.4,8),ir,sx*1.4,2.4,-1.6);body.add(ch);ch.add(halo(PAL.orange,1.6,0,1.4,0,.8))}
 tick(G,(t,dt)=>{const c=clip(G),f=/tally|levy|grid|count/.test(c)?3:1;RG.forEach((r,i)=>r.rotation.y+=dt*(i%2?-.3:.4)*f);eye.rotation.y=Math.sin(t*.6)*.6;ARM.forEach((a,i)=>a.rotation.z=Math.sin(t*2*f+i)*.12)});return parts(G,{body,eye:eye.children[1],boss:1})};
MK.dreadmire=()=>{const G=fearBody(3,9);const big=new THREE.Group();big.position.set(0,4.4,1.4);G.add(big);const mm=std(0xfff8f0,{roughness:.35});big.add(B(Bx(1.6,2,.25),mm),B(Bx(.4,.12,.1),emi(PAL.violet,2.4),-.35,.3,.13),B(Bx(.4,.12,.1),emi(PAL.orange,2.4),.35,.3,.13),B(Bx(.7,.08,.1),std(0x1a1028),0,-.45,.13,0,0,.1));
 const crown=new THREE.Group();crown.position.set(0,5.8,1);G.add(crown);for(let i=0;i<7;i++){const s=B(Co(.12,1.2,4),emi(i%2?PAL.violet:PAL.orange,2),(i-3)*.32,0,0,0,0,(i-3)*-.12);crown.add(s)}
 tick(G,t=>{big.rotation.z=Math.sin(t*.7)*.08;big.position.y=4.4+Math.sin(t*1.3)*.15});return parts(G,{boss:1})};
MK.aurealavar=()=>{const M=charMats({armor:0xfff6e0,trim:PAL.gold,cloth:0xf2e6ff,glow:0xffe6a0,hair:0xffffff,skin:0xfff0d8}),G=new THREE.Group(),R=humanoid(M,{tw:.56,hs:.36,sw:.35});
 R.head.add(scriptRing(.32,PAL.gold,12,.015).translateY(.42).translateZ(-.25));R.head.add(B(Bx(.38,.06,.05),M.glow,0,.22,.18));
 const robe=new THREE.Group();R.body.add(robe);robe.add(B(Cy(.28,.55,1.05,10),veil(0xf2e6ff,.65),0,-.55,0));R.chest.add(B(Oc(.12),emi(PAL.gold,2),0,.3,.24));
 const wings=new THREE.Group();wings.position.set(0,.4,-.25);R.chest.add(wings);const WG=[];for(const sd of[-1,1])for(let i=0;i<3;i++){const f=new THREE.Group();for(let j=0;j<5;j++){const fe=feather(.9-j*.1,0xfffaf0,j%2?PAL.orange:PAL.gold);fe.rotation.z=sd*(-1.2+j*.18);f.add(fe)}f.position.set(sd*.1,.2-i*.25,0);f.rotation.z=sd*(.3-i*.3);wings.add(f);WG.push({f,sd,i})}
 const orb=new THREE.Group();R.handR.add(orb);orb.add(B(Cy(.03,.03,2.2,6),M.trim,0,0,.3,PI/2));const top=new THREE.Group();top.position.z=1.45;orb.add(top);top.add(B(Sp(.18,12),emi(PAL.orange,2.4)),scriptRing(.3,PAL.gold,8,.015),halo(PAL.orange,1.2,0,0,0,.8));
 const g=cmFinish(R,M,G);g.scale.setScalar(2.4);g.userData.baseS=2.4;tick(G,(t,dt)=>{WG.forEach(w=>w.f.rotation.y=w.sd*Math.sin(t*1.5+w.i)*.15);top.rotation.y+=dt*1.5});return parts(g,{kind:'lance',boss:1})};

/* =====================================================================================================
   STORY CHARACTERS
   ===================================================================================================== */
MK.ysmera=()=>{const M=charMats({armor:0xeae0ff,trim:PAL.gold,cloth:0xb9a8ff,glow:0xffe6a0,hair:0xfff6e0,skin:0xf6e8ff}),G=new THREE.Group(),R=humanoid(M,{tw:.46,hs:.33,sw:.29});
 for(const k of['armor','cloth','skin','hair'])if(M[k]){M[k].transparent=true;M[k].opacity=.78}
 R.head.add(B(Bx(.36,.5,.1),M.hair,0,.2,-.18),scriptRing(.3,PAL.gold,12,.012).translateY(.4).translateZ(-.24),B(Bx(.32,.04,.04),M.glow,0,.22,.17));
 const robe=new THREE.Group();R.body.add(robe);robe.add(B(Cy(.24,.5,1,10),veil(0xb9a8ff,.55),0,-.55,0));R.legR.visible=R.legL.visible=false;
 const scroll=new THREE.Group();R.handL.add(scroll);scroll.add(B(Cy(.05,.05,.5,8),M.trim,0,-.05,.1,0,0,PI/2),B(Bx(.42,.02,.3),std(0xfff6e0,{side:THREE.DoubleSide}),0,-.05,.25));
 motes(G,0xffe6a0,10,.9,2.4,'star');tick(G,t=>{R.root.position.y=.15+Math.sin(t*1.4)*.08});G.userData.noGround=true;   /* a spirit seer: she drifts above the floor on purpose */
 return parts(cmFinish(R,M,G),{kind:'staff'})};
MK.kindle=()=>{const M=charMats({armor:0x6a3a2a,trim:0xc8913a,cloth:0xb85a2a,glow:PAL.orange,hair:0x2a1a14,skin:0xc98e6a}),G=new THREE.Group(),R=humanoid(M,{tw:.52,hs:.34,sw:.31});
 R.head.add(B(Bx(.36,.08,.34),M.skin,0,.4,0));R.head.add(B(Bx(.3,.03,.03),M.glow,0,.33,.18));const robe=new THREE.Group();R.body.add(robe);robe.add(B(Cy(.28,.44,.85,8),M.cloth,0,-.48,0),B(Bx(.6,.12,.44),M.trim,0,.02,0));
 R.chest.add(B(Bx(.14,.5,.46),M.cloth,.12,.25,0,0,0,.4));const lan=new THREE.Group();R.handR.add(lan);lan.position.set(0,-.2,.1);lan.add(B(Cy(.12,.14,.22,8),M.trim),B(Sp(.08,8),emi(PAL.orange,2.6)),halo(PAL.orange,1,0,0,0,.85),B(Tr(.08,.015,4,10),M.trim,0,.18,0));
 tick(G,t=>lan.children[1].scale.setScalar(1+Math.sin(t*8)*.12));return parts(cmFinish(R,M,G),{kind:'staff'})};

/* =====================================================================================================
   v1.8 · FIVE MORE FOES OF THE AETHER, and MIREL and CORVANE as full champions
   ===================================================================================================== */
/* CENSUS WARD · the Legion's counters: pearl plate, a ledger-shield that tallies every blow it takes, and a marking spear */
MK.censusward=()=>{const M=charMats({armor:0xe8e4f4,trim:PAL.gold,cloth:0x2a2a6a,glow:PAL.violet,hair:0x2a2030,skin:0xc89a78}),G=new THREE.Group(),R=humanoid(M,{tw:.56,hs:.34,sw:.34});
 const helm=new THREE.Group();R.head.add(helm);helm.add(B(Bx(.42,.36,.42),M.armor,0,.22,0),B(Bx(.44,.08,.46),M.trim,0,.36,0),B(Bx(.3,.05,.04),M.glow,0,.2,.22));for(let i=0;i<5;i++)helm.add(B(Bx(.04,.18,.04),M.trim,0,.48+i*.02,-.12+i*.06,-.4+i*.15));
 R.chest.add(B(Bx(.62,.5,.44),M.armor,0,.18,0),B(Bx(.64,.06,.46),M.trim,0,.4,0));for(let i=0;i<4;i++)R.chest.add(B(Bx(.05,.12,.02),M.glow,-.15+i*.1,.18,.23));
 const shield=new THREE.Group();R.handL.add(shield);shield.position.set(0,.05,.12);shield.rotation.x=PI/2;shield.add(B(Bx(.7,.95,.08),std(0xf4efe0,{roughness:.6}),0,0,0),B(Bx(.74,.06,.1),M.trim,0,.47,0),B(Bx(.74,.06,.1),M.trim,0,-.47,0));
 for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!(r===3&&c>1))shield.add(B(Bx(.05,.16,.02),emi(PAL.violet,1.6),-.2+c*.13,.25-r*.2,.05));shield.add(B(Bx(.6,.03,.02),emi(PAL.orange,1.8),0,-.38,.05,0,0,.3));
 const spear=new THREE.Group();R.handR.add(spear);spear.add(B(Cy(.03,.03,2.4,6),std(0x5a3a22),0,0,.2,PI/2),B(Co(.07,.4,4),M.trim,0,0,1.55,PI/2),B(Tr(.08,.02,4,10),emi(PAL.violet,1.6),0,0,1.28));
 return parts(cmFinish(R,M,G),{kind:'spear',shield,weapon:spear})};
/* QUILLWING ARCHER · scouts on four feather wings who loose quills that pin you where you stand */
MK.quillarcher=()=>{const M=charMats({armor:0xf4f0ff,trim:PAL.gold,cloth:0x3a7ac8,glow:PAL.teal,hair:0xf0e0c0,skin:0xe0b090}),G=new THREE.Group(),R=humanoid(M,{tw:.46,hs:.33,sw:.29});
 R.head.add(B(Bx(.4,.14,.4),M.hair,0,.36,-.02),B(Bx(.42,.06,.1),M.trim,0,.3,.18));for(const sx of[-1,1])R.head.add(B(Co(.03,.28,4),std(0xfff6e8),sx*.2,.36,-.05,-.6,0,sx*-.9));
 R.chest.add(B(Bx(.5,.42,.36),M.armor,0,.14,0),B(Bx(.52,.05,.38),M.trim,0,.36,0));const wings=[];
 for(const up of[0,1])for(const sx of[-1,1]){const w=new THREE.Group();w.position.set(sx*.16,.34-up*.26,-.22);R.chest.add(w);for(let i=0;i<4;i++){const f=feather((.62-i*.08)*(up?.75:1),i%2?0xf4ecff:0xfff6ee,PAL.gold);f.position.set(sx*i*.04,-i*.03,-i*.02);f.rotation.set(-.55-i*.06,0,sx*(-.55-i*.16)+(up?.9*sx:0));w.add(f)}wings.push(w)}
 const bow=new THREE.Group();R.handL.add(bow);bow.position.set(0,.02,.02);bow.rotation.x=PI/2;const lim=std(0xd8c088,{roughness:.5}),gl=emi(PAL.teal,1.8);bow.add(B(Cy(.025,.025,.6,5),lim,0,.32,0,.3),B(Cy(.025,.025,.6,5),lim,0,-.32,0,-.3),B(Bx(.07,.2,.07),M.trim,0,0,0),B(Cy(.006,.006,1.3,3),gl,0,0,-.1));
 const quiv=new THREE.Group();R.body.add(quiv);quiv.position.set(.18,.1,-.24);quiv.add(B(Cy(.08,.08,.6,6),std(0x5a3a22),0,0,0,.3));for(let i=0;i<4;i++)quiv.add(B(Cy(.008,.008,.3,3),emi(PAL.teal,1.4),(i-1.5)*.03,.38,0,.3));
 tick(G,t=>{const c=clip(G),fl=c==='hover'||c==='shoot'||c==='hopback'?1:0;wings.forEach((w,i)=>{const sx=i%2?1:-1;w.rotation.y=sx*-(.15+Math.sin(t*(fl?14:2)+i)*(fl?.35:.06));w.rotation.z=sx*(fl?Math.sin(t*14+i)*.15:0)})});
 return parts(cmFinish(R,M,G),{kind:'bow',wings2:wings,weapon:bow})};
/* WEEPING MASK · a porcelain mask that someone wore to hide a fear; the fear is still inside it. It weeps light and screams */
MK.weepingmask=()=>{const G=new THREE.Group(),por=std(0xf6f0ea,{roughness:.35}),sh=std(0x1a1028,{roughness:.9}),tear=emi(PAL.violet,2.2),or=emi(PAL.orange,2);const body=new THREE.Group();body.position.y=1.9;G.add(body);
 const mask=new THREE.Group();body.add(mask);mask.add(B(Sp(.55,16,10),por,0,0,0),B(Bx(.5,.05,.06),std(0xd8c8b0),0,.32,.22,0,0,0));mask.children[0].scale.set(1,1.25,.45);
 for(const sx of[-1,1]){mask.add(B(Bx(.18,.07,.06),sh,sx*.2,.1,.24,0,0,sx*.25));const tr=new THREE.Group();tr.position.set(sx*.2,.02,.25);mask.add(tr);for(let i=0;i<4;i++)tr.add(B(Bx(.035,.12,.02),tear,0,-i*.13,0))}
 mask.add(B(Bx(.24,.05,.05),sh,0,-.28,.24),B(Bx(.05,.16,.02),or,0,.36,.25));
 const veils=[];for(let i=0;i<9;i++){const v=new THREE.Group();const a=(i/8-.5)*PI*1.3;v.position.set(Math.sin(a)*.34,-.2,-Math.cos(a)*.12-.05);v.rotation.y=a*.5;body.add(v);const L=.7+((i*37)%5)*.08;v.add(B(Bx(.26,L,.025),veil(i%2?0x2a1a40:0x3a1a5a,.72,.25),0,-L/2,0));const tip=new THREE.Group();tip.position.y=-L;v.add(tip);tip.add(B(Bx(.2,.35,.02),veil(0x6a3aa8,.5,.6),0,-.17,0));v.userData.tip=tip;veils.push(v)}
 body.add(halo(PAL.violet,1.6,0,0,-.2,.35));
 tick(G,t=>{const c=clip(G);body.position.y=1.9+Math.sin(t*1.7)*.12;veils.forEach((v,i)=>{v.rotation.x=.18+Math.sin(t*2.1+i)*.2;v.rotation.z=Math.sin(t*1.6+i*1.3)*.16;v.userData.tip.rotation.x=Math.sin(t*2.6+i)*.4});mask.rotation.z=c==='howl'?Math.sin(t*30)*.08:Math.sin(t*.8)*.06;mask.scale.setScalar(c==='howl'?1.08:1)});
 G.userData.noGround=true;return parts(G,{body,mask,veils,float:1})};
/* PRISM WARDEN · a pearl-and-crystal construct around a turning prism heart; light that enters it leaves as three beams */
MK.prismwarden=()=>{const G=new THREE.Group(),st=std(0xece6f4,{roughness:.7}),gd=goldM(),cr=new THREE.MeshPhysicalMaterial({color:PAL.aether,emissive:PAL.aether,emissiveIntensity:.8,roughness:.1,transmission:.3,transparent:true,opacity:.85,flatShading:true});
 const vs=emi(PAL.violet,1.8),dk=std(0x3a2a5a,{roughness:.6});const body=new THREE.Group();body.position.y=2.2;G.add(body);body.add(B(Bx(1.6,1.4,1.1),st,0,0,0),B(Bx(1.7,.14,1.2),gd,0,.72,0),B(Bx(1.2,.5,.9),st,0,-.9,0),B(Bx(1.3,.1,.95),gd,0,-.62,0),B(Bx(.9,.9,.08),dk,0,.05,.56));for(const sx of[-1,1]){body.add(B(Bx(.05,1.2,.04),vs,sx*.55,0,.57),B(Bx(.05,.9,.04),vs,sx*.81,-.1,.3));const sh=crystal(.55,PAL.aether,sx>0?5:2);sh.position.set(sx*.85,.95,-.1);sh.rotation.z=sx*-.5;body.add(sh)}for(let i=0;i<3;i++){const c=crystal(.35+i*.1,PAL.violet,i+9);c.position.set(-.3+i*.3,.9,-.45);c.rotation.x=-.4;body.add(c)}
 const heart=new THREE.Group();heart.position.set(0,.05,.62);body.add(heart);heart.add(B(Oc(.5),cr),B(Oc(.24),emi(0xffffff,2)),halo(PAL.violet,1.8,0,0,0,.7));const hr=new THREE.Mesh(new THREE.TorusGeometry(.62,.035,4,28),gd);heart.parent.add(hr);hr.position.copy(heart.position);
 const head=new THREE.Group();head.position.y=1.05;body.add(head);head.add(B(Bx(.7,.55,.6),st),B(Bx(.74,.1,.64),gd,0,.3,0),B(Bx(.5,.08,.05),emi(PAL.violet,2),0,.02,.31));const hc=crystal(.45,PAL.aether,4);hc.position.y=.5;head.add(hc);
 const LG=[],AR=[];for(const sx of[-1,1]){const l=new THREE.Group();l.position.set(sx*.45,-1.1,0);body.add(l);l.add(B(Bx(.5,1.1,.55),st,0,-.55,0),B(Bx(.6,.2,.7),gd,0,-1.05,.05));LG.push(l);
  const a=new THREE.Group();a.position.set(sx*1,.45,0);body.add(a);a.add(B(Bx(.5,.5,.5),gd,0,0,0),B(Bx(.42,1.2,.42),st,0,-.75,0));const cl=crystal(.8,PAL.aether,sx>0?3:7);cl.position.y=-1.45;cl.rotation.x=PI;a.add(cl);AR.push(a)}
 tick(G,t=>{const c=clip(G);heart.rotation.y=t*(c==='beam'?6:1.2);heart.rotation.x=t*.7;LG.forEach((l,i)=>l.rotation.x=c==='walk'?Math.sin(t*4+i*PI)*.35:0);
  AR.forEach((a,i)=>a.rotation.x=c==='slam'?-Math.max(0,Math.sin(Math.min(1,(t%1.4)/1.4)*PI))*2.4:c==='beam'?-1.2:Math.sin(t*1.2+i)*.06)});
 return parts(G,{body,heart,head,arms:AR,legs:LG,heavy:1})};
/* ASH DRAKELING · a wingless young fire-drake from the Flaritivan's cinders: it scuttles, spits embers and charges */
MK.ashdrake=()=>{const G=new THREE.Group(),bm=std(0x3a2a2a,{roughness:.55,metalness:.2}),bl=std(0x8a4a2a,{roughness:.6}),em=emi(PAL.orange,2.2),ey=emi(PAL.ember,2.6);
 const body=new THREE.Group();body.position.y=.65;G.add(body);body.add(B(Bx(.7,.5,1.4),bm),B(Bx(.55,.18,1.2),bl,0,-.28,0));for(let i=0;i<5;i++)body.add(B(Co(.07,.24,4),em,0,.32,.5-i*.28,-.35));
 const head=new THREE.Group();head.position.set(0,.22,.85);body.add(head);head.add(B(Bx(.42,.32,.5),bm),B(Bx(.32,.18,.4),bm,0,-.05,.38));const jaw=new THREE.Group();jaw.position.set(0,-.14,.1);head.add(jaw);jaw.add(B(Bx(.3,.08,.6),bl,0,0,.25));
 for(const sx of[-1,1]){head.add(B(Bx(.08,.06,.04),ey,sx*.14,.06,.26),B(Co(.04,.26,4),std(PAL.gold,{metalness:.6}),sx*.14,.2,-.12,-1.1,0,sx*.3))}
 const TL=[];let prev=body;for(let i=0;i<5;i++){const s=new THREE.Group();s.position.set(0,0,i?-.32:-.7);prev.add(s);s.add(B(Bx(.4-i*.06,.3-i*.04,.4),bm,0,0,-.15));s.add(B(Co(.05,.16,4),em,0,.2-i*.02,-.15,-.3));TL.push(s);prev=s}
 const LG=[];for(const[sx,sz]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const l=new THREE.Group();l.position.set(sx*.38,-.1,sz*.45);body.add(l);l.add(B(Bx(.18,.55,.2),bm,0,-.25,0),B(Bx(.24,.08,.3),bl,0,-.52,.06));LG.push(l)}
 const flame=new THREE.Group();flame.position.set(0,-.05,.62);head.add(flame);flame.add(B(Sp(.12,8),em),halo(PAL.orange,.8,0,0,0,.6));
 tick(G,t=>{const c=clip(G),run=c==='lunge'||c==='walk';LG.forEach((l,i)=>l.rotation.x=Math.sin(t*(run?14:3)+(i===0||i===3?0:PI))*(run?.6:.08));TL.forEach((s,i)=>s.rotation.y=Math.sin(t*(run?8:2)-i*.6)*.25);
  jaw.rotation.x=c==='breath'?.45+Math.sin(t*24)*.05:.05;flame.scale.setScalar(c==='breath'?1.6+Math.sin(t*30)*.3:.6+Math.sin(t*6)*.15);body.position.y=.65+(run?Math.abs(Math.sin(t*14))*.06:0)});
 return parts(G,{body,head,jaw,tail:TL,legs:LG})};

/* MIREL OF THE LOWFIELDS · champion: the lampwright of the left-behind. A wide hat, a patched travelling coat over a feather
   mantle, and the Lowfield Lamp on a tall shepherd's staff: its warm light calms fear-masks and mends people */
MK.mirel=()=>{const M=charMats({armor:0x7a6a4a,trim:0xc8913a,cloth:0x8a6a4a,glow:0xffb347,hair:0x6a4a2a,skin:0xd8a880}),G=new THREE.Group(),R=humanoid(M,{tw:.48,hs:.34,sw:.3});
 const hat=new THREE.Group();R.head.add(hat);hat.add(B(Cy(.46,.46,.03,16),std(0xd8c088,{roughness:.9}),0,.4,0),B(Cy(.2,.25,.2,12),std(0xd8c088,{roughness:.9}),0,.5,0),B(Cy(.255,.255,.05,12),M.trim,0,.43,0));
 const fe=feather(.45,0xfff6ee,PAL.ember);fe.position.set(.2,.5,-.05);fe.rotation.set(-.6,0,-.5);hat.add(fe);R.head.add(B(Bx(.4,.18,.06),M.hair,0,.18,-.2));
 R.chest.add(B(Bx(.52,.44,.38),M.cloth,0,.16,0),B(Bx(.1,.46,.04),M.trim,.12,.16,.2),B(Bx(.18,.14,.04),std(0x5a6a7a),-.14,.24,.2));
 const mantle=new THREE.Group();R.chest.add(mantle);mantle.position.set(0,.36,-.2);for(let i=0;i<9;i++){const f=feather(.5,i%2?0xfff6ee:0xf0d8b0,PAL.gold);f.position.set((i-4)*.06,0,-.02);f.rotation.set(-2.95,0,(i-4)*.07);mantle.add(f)}
 const coat=new THREE.Group();R.body.add(coat);coat.add(B(Cy(.27,.4,.8,8),M.cloth,0,-.42,0),B(Bx(.2,.5,.05),std(0x6a5a3a),.18,-.5,.26,0,0,.1));
 const staff=new THREE.Group();R.handR.add(staff);staff.add(B(Cy(.03,.035,2.1,6),std(0x5a3a22),0,0,.15,PI/2),B(Tr(.18,.03,4,12),std(0x5a3a22),0,.18,1.2,0,PI/2,0),B(Bx(.34,.04,.2),std(0x8a8a90,{metalness:.7,roughness:.35}),0,-.16,1.12,.2));
 const lamp=new THREE.Group();lamp.position.set(0,0,1.25);staff.add(lamp);lamp.add(B(Bx(.22,.06,.22),M.trim,0,.14,0),B(Bx(.22,.06,.22),M.trim,0,-.14,0));for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])lamp.add(B(Bx(.025,.28,.025),M.trim,x*.1,0,z*.1));
 const fl=B(Sp(.08,8),emi(0xffd27a,2.6));lamp.add(fl,halo(0xffb347,1.4,0,0,0,.9));
 tick(G,t=>{fl.scale.setScalar(1+Math.sin(t*7)*.12+Math.sin(t*13)*.05);mantle.rotation.x=Math.sin(t*1.3)*.05});
 return parts(cmFinish(R,M,G),{kind:'staff',weapon:staff,lamp})};
/* CORVANE, THE TALLIED · champion: the Census captain who kept the count until he learned what it cost. Pearl-and-navy officer's
   plate, a ledger-shield whose script he can rewrite, and a long marking spear */
MK.corvane=()=>{const M=charMats({armor:0xdfe6f0,trim:0xc8913a,cloth:0x2a3a6a,glow:PAL.violet,hair:0x6a6a7a,skin:0xd0a080}),G=new THREE.Group(),R=humanoid(M,{tw:.54,hs:.35,sw:.33});
 R.head.add(B(Bx(.38,.1,.36),M.hair,0,.4,0),B(Bx(.4,.08,.08),M.trim,0,.3,.16));for(const x of[-.08,.08])R.head.add(B(Tr(.05,.012,4,10),M.trim,x,.24,.18));
 R.chest.add(B(Bx(.6,.48,.42),M.armor,0,.16,0),B(Bx(.62,.12,.46),M.trim,0,.42,0),B(Bx(.12,.2,.04),emi(PAL.violet,1.5),0,.16,.22));
 for(const sx of[-1,1])R.chest.add(B(Bx(.24,.12,.3),M.trim,sx*.36,.46,0,0,0,sx*-.3));
 const coat=new THREE.Group();R.body.add(coat);coat.add(B(Bx(.58,.9,.06),M.cloth,0,-.46,-.22,.1),B(Bx(.06,.9,.06),M.trim,0,-.46,-.25,.1));
 const shield=new THREE.Group();R.handL.add(shield);shield.position.set(0,.05,.12);shield.rotation.x=PI/2;shield.add(B(Bx(.62,.82,.08),std(0x3a2418),0,0,0),B(Bx(.56,.76,.09),std(0xf2ead8),0,0,.01));
 for(let i=0;i<7;i++)shield.add(B(Bx(.42,.012,.01),emi(i===6?PAL.orange:PAL.violet,1.4),0,.3-i*.09,.06));shield.add(B(Bx(.66,.05,.1),M.trim,0,.41,0),B(Bx(.66,.05,.1),M.trim,0,-.41,0));
 const spear=new THREE.Group();R.handR.add(spear);spear.add(B(Cy(.028,.028,2.5,6),std(0x2a2a3a),0,0,.25,PI/2),B(Co(.07,.42,4),M.trim,0,0,1.65,PI/2),B(Bx(.22,.04,.02),emi(PAL.violet,1.6),0,0,1.38));
 const qu=feather(.4,0xffffff,PAL.gold);qu.position.set(.18,-.1,.2);qu.rotation.x=1.2;R.body.add(qu);
 return parts(cmFinish(R,M,G),{kind:'spear',shield,weapon:spear})};

/* =====================================================================================================
   THE AETHER KIT · objects and set pieces
   ===================================================================================================== */
function crystal(h,c,seed){const g=new THREE.Group(),rn=rngS(seed||3),m=new THREE.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.5,roughness:.15,metalness:.1,transmission:.3,transparent:true,opacity:.85,flatShading:true});
 for(let i=0;i<5;i++){const s=h*(.5+rn()*.6);const cr=B(Cy(0,.18*h,s,5),m,(rn()-.5)*.35*h,s/2,(rn()-.5)*.35*h,(rn()-.5)*.5,rn()*PI,(rn()-.5)*.5);g.add(cr)}return g}
MK.aetherisle=()=>{const G=new THREE.Group(),st=stoneM(0xf0eaf8),rk=std(0x8a7a9a,{roughness:.95});G.add(B(Cy(4,4.2,.6,14),st,0,-.3,0));G.add(B(Co(3.8,5,10),rk,0,-3.1,0,PI));
 for(let i=0;i<4;i++){const c=crystal(1.2,i%2?PAL.violet:PAL.orange,i+5);const a=i/4*TAU;c.position.set(Math.cos(a)*1.4,-4.6,Math.sin(a)*1.4);c.rotation.x=PI;G.add(c)}
 for(let i=0;i<14;i++){const a=i/14*TAU;const f=feather(1.2,0xfffaf0,PAL.gold);f.position.set(Math.cos(a)*4.1,-.4,Math.sin(a)*4.1);f.rotation.set(PI*.85,-a+PI/2,0);G.add(f)}
 G.add(B(Tr(3.4,.04,4,48),emi(PAL.violet,1.4),0,.02,0,PI/2));const cr=crystal(1.4,PAL.violet,9);cr.position.set(1.5,0,-1);G.add(cr);
 tick(G,t=>{G.position.y=Math.sin(t*.7)*.15});return parts(G,{prop:1})};
MK.flarebrazier=()=>{const G=new THREE.Group(),gd=goldM(),st=stoneM();G.add(B(Cy(.9,1.1,.5,10),st,0,.25,0),B(Cy(.25,.35,1.6,8),st,0,1.3,0),B(Cy(1,.5,.6,12),gd,0,2.3,0),B(Tr(1,.06,5,24),gd,0,2.6,0,PI/2));
 const fl=new THREE.Group();fl.position.y=2.6;G.add(fl);const F=[];for(let i=0;i<7;i++){const c=B(Co(.22+Math.random()*.15,.9+Math.random()*.6,5),glowM(i%3?PAL.orange:PAL.violet,{opacity:.85}),(Math.random()-.5)*.6,.4,(Math.random()-.5)*.6);fl.add(c);F.push(c)}fl.add(halo(PAL.orange,3,0,.6,0,.85),halo(PAL.violet,1.6,0,1.2,0,.6));
 motes(G,PAL.ember,14,.7,4,'ember');tick(G,t=>F.forEach((c,i)=>{c.scale.set(1,.8+Math.sin(t*9+i)*.25,1);c.rotation.y=t*2+i}));return parts(G,{prop:1})};
MK.featherskiff=()=>{const G=new THREE.Group(),wd=std(0xf0e6d8,{roughness:.6}),gd=goldM();const hull=new THREE.Group();hull.position.y=1;G.add(hull);
 for(let i=0;i<3;i++)hull.add(B(Bx(1.8-i*.4,.3,6-i*1.2),wd,0,-i*.28,0));hull.add(B(Co(.9,1.6,4),wd,0,0,3.6,PI/2,PI/4),B(Bx(1.9,.06,5.6),gd,0,.17,0));
 const mast=B(Cy(.06,.08,4,6),gd,0,2.2,.4);hull.add(mast);const sail=new THREE.Group();sail.position.set(0,2.4,.4);hull.add(sail);for(let i=0;i<9;i++){const f=feather(2.4-Math.abs(i-4)*.25,0xfffaf0,PAL.violet);f.rotation.z=(i-4)*.16;f.position.y=-1;sail.add(f)}
 for(const sx of[-1,1]){const fin=new THREE.Group();fin.position.set(sx*.9,0,-.5);hull.add(fin);for(let i=0;i<4;i++){const f=feather(1.2,0xfffaf0,PAL.gold);f.rotation.z=sx*-1.4-i*sx*.15;fin.add(f)}fin.userData.sx=sx}
 hull.add(halo(PAL.violet,1.2,0,-.6,-3,.7));tick(G,t=>{hull.position.y=1+Math.sin(t*1.1)*.15;hull.rotation.z=Math.sin(t*.8)*.04;sail.rotation.y=Math.sin(t*.5)*.15});return parts(G,{prop:1})};
MK.censusobelisk=()=>{const G=new THREE.Group(),ir=std(0x2a2238,{metalness:.55,roughness:.35}),gd=goldM();G.add(B(Bx(1.6,.5,1.6),gd,0,.25,0),B(Bx(1,5,1),ir,0,3,0),B(Co(.72,1,4),gd,0,6,0,0,PI/4));
 for(let i=0;i<10;i++)G.add(B(Bx(1.02,.04,.02),emi(PAL.violet,1.6),0,1+i*.4,.51));const ring=scriptRing(1.2,PAL.violet,16,.03);ring.position.y=4.2;ring.rotation.x=PI/2;G.add(ring);
 const eye=B(Sp(.2,10),emi(PAL.orange,2.2),0,5.2,.52);G.add(eye);tick(G,(t,dt)=>{ring.rotation.z+=dt*.6;eye.scale.setScalar(1+Math.sin(t*3)*.15)});return parts(G,{prop:1})};
MK.riftcrack=()=>{const G=new THREE.Group(),dk=std(0x140c22,{roughness:.9});const L=[];for(let i=0;i<7;i++){const a=i*.9,len=1.6+Math.random()*2;const c=B(Bx(.18,.05,len),emi(i%2?PAL.orange:PAL.violet,2.4),Math.cos(a)*.8,.03,Math.sin(a)*.8,0,a,0);G.add(c);L.push(c)}
 G.add(B(Cy(1.4,1.6,.08,12),dk,0,.01,0));for(let i=0;i<6;i++){const m=B(roughIco(.25+Math.random()*.2,i+50,0),dk);m.position.set((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*2);G.add(m);m.userData.y0=m.position.y;L.push(m)}
 G.add(halo(PAL.violet,3,0,.4,0,.6));tick(G,t=>L.forEach((m,i)=>{if(m.userData.y0!=null){m.position.y=m.userData.y0+Math.sin(t*1.3+i)*.3;m.rotation.y=t*.5+i}else m.material.emissiveIntensity=1.8+Math.sin(t*6+i)*.8}));return parts(G,{prop:1})};
MK.roostspire=()=>{const G=new THREE.Group(),st=std(0x9a8aa8,{roughness:.9}),gd=goldM();G.add(B(Cy(1.2,2,8,7),st,0,4,0),B(Cy(.6,1.2,3,7),st,0,9.5,0));
 for(let i=0;i<3;i++){const y=4+i*2.5,a=i*2.1;const ledge=new THREE.Group();ledge.position.set(Math.cos(a)*1.6,y,Math.sin(a)*1.6);G.add(ledge);ledge.add(B(Cy(1.1,.9,.3,8),st));for(let j=0;j<8;j++){const f=feather(.6,0xd8c8b8,PAL.rose);f.position.set(Math.cos(j)*.8,.1,Math.sin(j)*.8);f.rotation.set(-1.2,-j,0);ledge.add(f)}}
 G.add(B(Tr(.8,.06,5,20),gd,0,11,0,PI/2),halo(PAL.rose,2,0,11.5,0,.6));return parts(G,{prop:1})};
MK.aureliaarch=()=>{const G=new THREE.Group(),st=stoneM(0xf6f0e0),gd=goldM(),gl=emi(PAL.gold,1.6);for(const x of[-3,3]){G.add(B(Bx(1.2,7,1.2),st,x,3.5,0));for(let i=0;i<6;i++)G.add(B(Bx(1.24,.05,.05),gl,x,1+i*1,.62))}
 G.add(B(Tr(3,.6,6,24,PI),st,0,7,0));const sr=scriptRing(2.2,PAL.gold,18,.04);sr.position.y=6.6;G.add(sr);G.add(B(Bx(2,.4,1),st,-2.4,.2,1.4,0,.3,.2),B(Bx(1.4,.3,.9),st,2.2,.15,1.2,0,-.4,0));
 tick(G,(t,dt)=>{sr.rotation.z+=dt*.25});return parts(G,{prop:1})};
MK.prophecystone=()=>{const G=new THREE.Group(),dk=std(0x2a2440,{metalness:.3,roughness:.5}),gd=goldM();G.add(B(Cy(1.4,1.6,.4,8),gd,0,.2,0),B(Bx(1.4,4.6,.6),dk,0,2.7,0));
 for(let i=0;i<8;i++)G.add(B(Bx(.9-((i*7)%3)*.2,.06,.02),emi(PAL.gold,1.5),0,1+i*.45,.31));const R1=scriptRing(1.6,PAL.violet,14,.03),R2=scriptRing(1.2,PAL.orange,10,.025);R1.position.y=R2.position.y=3;G.add(R1,R2);
 G.add(B(Oc(.3),emi(PAL.violet,2),0,5.4,0),halo(PAL.violet,1.8,0,5.4,0,.7));tick(G,(t,dt)=>{R1.rotation.y+=dt*.5;R2.rotation.x+=dt*.7});return parts(G,{prop:1})};
MK.aethercrystal=()=>{const G=new THREE.Group();G.add(B(roughIco(1,61,1),std(0xb8a8c8,{roughness:.9}),0,.3,0));const a=crystal(2.4,PAL.violet,13),b=crystal(1.6,PAL.orange,14);b.position.set(.9,.2,.4);G.add(a,b,halo(PAL.violet,3,0,1.6,0,.5));return parts(G,{prop:1})};
MK.lightbridge=()=>{const G=new THREE.Group(),L=16,gd=goldM();const S=[];for(let i=0;i<16;i++){const p=new THREE.Group();p.position.z=-L/2+i+.5;G.add(p);p.add(B(Bx(2.6,.08,.9),veil(i%2?0xd9b8ff:0xfff0f8,.6)));const f1=feather(.9,0xffffff,PAL.gold);f1.position.x=1.35;f1.rotation.z=-.3;const f2=feather(.9,0xffffff,PAL.gold);f2.position.x=-1.35;f2.rotation.z=.3;p.add(f1,f2);S.push(p)}
 for(const x of[-1.35,1.35])G.add(B(Bx(.04,.04,L),emi(PAL.violet,1.6),x,.9,0));tick(G,t=>S.forEach((p,i)=>{p.position.y=Math.sin(t*1.6+i*.5)*.06;p.children[0].material.opacity=.45+Math.sin(t*2+i*.7)*.15}));return parts(G,{prop:1})};
MK.dragonaltar=()=>{const G=new THREE.Group(),st=stoneM(0xe6dff0),gd=goldM();G.add(B(Cy(3,3.4,.6,16),st,0,.3,0),B(Cy(2.2,2.6,.4,16),st,0,.8,0),B(Tr(2.6,.08,5,40),gd,0,1.02,0,PI/2));
 for(let i=0;i<6;i++){const a=i/6*TAU;const p=new THREE.Group();p.position.set(Math.cos(a)*2.8,0,Math.sin(a)*2.8);G.add(p);p.add(B(Bx(.5,3,.5),st,0,1.5,0),B(Oc(.22),emi(i%2?PAL.violet:PAL.orange,2),0,3.3,0))}
 const sr=scriptRing(1.6,PAL.violet,14,.04);sr.position.y=1.1;sr.rotation.x=PI/2;G.add(sr);const fl=B(Oc(.35),emi(PAL.orange,2.4),0,2.2,0);G.add(fl,halo(PAL.orange,2.5,0,2.2,0,.7));
 tick(G,(t,dt)=>{sr.rotation.z+=dt*.5;fl.rotation.y+=dt;fl.position.y=2.2+Math.sin(t*1.5)*.15});return parts(G,{prop:1})};

/* ---------- a champion silhouette for scale beside bosses ---------- */
function scaleRef(){const M=charMats({armor:0xd8dce8,trim:0xa8acb8,cloth:0xb8bcc8,glow:0xffffff,hair:0xc8ccd8,skin:0xd8dce8}),G=new THREE.Group(),R=humanoid(M,{});cmFinish(R,M,G);return G}
/* ---------- sky dome (gradient) ---------- */
function skyDome(top,bot){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(bot)}},
 vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 vp;void main(){float k=clamp(vp.y*1.4+.25,0.,1.);vec3 c=mix(b,a,k);float au=sin(vp.x*7.+vp.z*5.)*.5+.5;c+=vec3(.18,.05,.26)*au*smoothstep(.15,.5,vp.y)*(1.-smoothstep(.5,.9,vp.y))*.3;gl_FragColor=vec4(c,1.);}'});
 const o=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),m);o.userData.noPick=1;return o}
/* =====================================================================================================
   THE AETHER EXPANSE · the whole realm as one diorama
   ===================================================================================================== */
function diorama(){const G=new THREE.Group();const add=(k,x,y,z,s,ry)=>{const m=MK[k]();m.position.set(x,y,z);if(s)m.scale.multiplyScalar(s);if(ry)m.rotation.y=ry;G.add(m);return m};
 const sea=new THREE.Mesh(new THREE.CircleGeometry(380,48),new THREE.MeshBasicMaterial({color:0xd8c8f0,transparent:true,opacity:.55}));sea.rotation.x=-PI/2;sea.position.y=-22;G.add(sea);
 for(let i=0;i<40;i++){const a=Math.random()*TAU,d=40+Math.random()*200;const p=B(roughIco(6+Math.random()*10,i+70,1),std(0xf6f0ff,{roughness:1,transparent:true,opacity:.85}),Math.cos(a)*d,-24+Math.random()*4,Math.sin(a)*d);p.scale.y=.4;G.add(p)}
 add('dragonaltar',0,0,0,2.2);add('flarebrazier',0,2,0,2);add('aetherisle',0,-1,0,4.2);
 const isles=[[46,8,-20,2.4],[-50,14,-10,2.6],[20,22,-58,2.2],[-26,-4,48,2.5],[64,-6,40,2],[-72,4,-52,2.2],[8,30,70,1.8]];for(const[x,y,z,s]of isles)add('aetherisle',x,y,z,s);
 add('aureliaarch',46,9.5,-20,1.6);add('prophecystone',-50,15.5,-10,1.6);add('censusobelisk',20,23.5,-58,1.8);add('roostspire',-26,-3,48,1.4);add('riftcrack',64,-5,40,2);add('aethercrystal',-72,5,-52,2);
 add('lightbridge',0,1,24,1.6,0).position.set(-12,1.4,24);const lb2=add('lightbridge',22,6,-10,1.6,1.1);
 const s1=add('solvanyr',30,34,10,1.2);const s2=add('nimbrathe',-40,40,30,1);const sk=add('featherskiff',-14,10,-32,1.6);const sk2=add('featherskiff',36,4,26,1.4,2);
 const sp=add('aurelith',0,48,-80,3);const nx=add('noxhara',-90,36,10,2.4);
 for(let i=0;i<10;i++)add('featherwisp',(Math.random()-.5)*40,12+Math.random()*16,(Math.random()-.5)*40,1.2);
 G.userData.anim=(t)=>{s1.position.set(Math.cos(t*.12)*60,34+Math.sin(t*.5)*4,Math.sin(t*.12)*60);s1.rotation.y=-t*.12;s2.position.set(Math.cos(-t*.09+2)*80,40+Math.sin(t*.4)*5,Math.sin(-t*.09+2)*80);s2.rotation.y=t*.09+PI;sk.position.x=-14+Math.sin(t*.2)*20;sk2.position.z=26+Math.cos(t*.18)*14};
 return G}
/* every living model's clip reaches its ticks through G.userData.clip, set by the window */
return{MK,PAL,diorama,skyDome,feather,scaleRef,dragon,spirit}})();

/* ---- workshop: book5-data.js ---- */
/* =====================================================================================================
   BOOK V · THE AETHER — concept data. Rise of the Draco Warriors and the Order of the Flaritivan Dragons.
   The book, its preface, seven chapters (XXIX–XXXV), the great warrior and both of his forms, the primordial spirits,
   the dragons of the Aether, enemies, bosses, characters, the Aether kit, level designs, story and lore.
   Every ability names the clip it plays and the effects it shows, so the window previews it and the port can read it.
   ===================================================================================================== */
const B5D=(()=>{
const BOOK={num:'V',title:'Rise of the Draco Warriors',sub:'and the Order of the Flaritivan Dragons',chapters:'Chapters XXIX–XXXV',realm:'The Aether',
 tag:'Light as a feather. Strong as the first fire.',
 synopsis:['At the end of Book IV, the Grace fell on everyone at once, and in the oldest pillar of Caelifex something answered it: a flame no one had lit in a hundred thousand years. The Flaritivan of the Aurealium Order is burning again.',
  'Its light opens the way into the Aether, the realm above the sky: islands that weigh no more than feathers and hold up mountains, rivers of light you can walk on, and machines and magicks so fine they are almost thought. The Order has tended the Aether for thousands of millennia, cultivating what its scholars call the Relinquished Advancement of the Enlightened Augmentation of Knowledge, Information and Data: everything every realm has learned, kept, and quietly given back.',
  'Now that advancement is accelerating faster than anyone in the Order can follow. The census engines of the new Legions count every soul in every realm, and the counting changes things. Keepers of wisdom rise to meet it. Dracos, wyverns and dragons wake across the Aether. Primordial spirits that existed before anything could think are being forged into shapes.',
  'And a great many people are afraid of being left behind. Their fears do not stay fears. In the Aether, fear has weight, and it cracks the sky into rifts of chaos.',
  'Book V follows Kaedrin Vey, a Corinthian-human warrior who binds himself to a newborn Aether dragon and becomes the first Draco Warrior in an age, and who chooses to stand with the frightened instead of the fast. Ancient prophecies of the original Aurealia wake as he climbs: beings who existed long before Aurealius Maximus founded the Order, and the Aurealavarians among them, whose Flaritivan practices first called the dragons of the Aether into being.'],
 themes:[['🪶','Feather-weight power','The Aether is built from almost nothing and holds up everything: islands on wind, bridges of light, engines that run on a thought.'],
  ['🔥','The first fire','The Flaritivan is a practice before it is a flame: tending, giving light without being consumed. Every dragon carries a piece of it.'],
  ['🧮','Counting and being counted','The census engines know everyone. Being known is a gift and a fear. The book asks what a record owes the person in it.'],
  ['🫂','No one left behind','Progress outruns people. The great warrior is not the fastest; he is the one who goes back.'],
  ['🌌','What came before','The original Aurealia, the Aurealavarians, the primordial spirits: the Order is younger than it thinks.']],
 returning:[['Starr','Senses the Aether as something remembered. Her dreams of the Aurealia become prophecy.'],['Aurealius Maximus','Learns the Order he founded was a refounding. It humbles him and steadies him.'],['Corinth','The Corinthian whose line built Caelifex; Kaedrin is part of what that line made.'],['Aerin, Odalys, Tavi, Vellum','Book IV’s champions; Vellum reads the prophecy aloud, Odalys flies the first skiff into the Aether.'],['Elder Ilsabet','Leads the people of Dacia Below who fear the Aether will leave them in its shade, as Caelifex once did.']]};

/* ---------- the preface, as it opens the book in the game ---------- */
const PREFACE=['Before the Order, before the founder, before the first word was written in the first book, there was a fire that did not burn.',
 'The Aurealia tended it. They were not gods and they were not people; they were simply first. The wisest of them, the Aurealavarians, learned to give the fire to others without losing any of it. They called this practice the Flaritivan, and from it rose the dragons of the Aether, each one carrying a spark, an element, and a kind of wisdom no one had thought of yet.',
 'Then the Aurealia were gone, and the fire went quiet, and a hundred thousand years passed like a held breath.',
 'At the end of the age of Caelifex, the Grace fell on everyone at once. In the oldest pillar of the sky kingdom, behind the last band of Columnar’s frieze, an ember answered. Brother Kindle, last keeper of an Order rite nobody practised any more, saw it first. He wept, then he ran.',
 'The Flaritivan is lit. The way to the Aether is open. The census engines of the new Legions are already counting what lies beyond it, and the count is enormous.',
 'Somewhere in the Ember Stair, a dragon is about to hatch with no one to raise it. Somewhere below, a farmer named Mirel is watching the light go up and wondering whether anyone will come back down.',
 'This is the age of the Relinquished Advancement. Everything is about to become possible, very quickly. This book is about the one who stayed to make sure that included everyone.'];

/* ---------- the great warrior ---------- */
const WARRIOR={key:'kaedrin',name:'Kaedrin Vey',title:'The Draco Warrior',role:'Melee bruiser · two forms',col:'#b04dff',
 origin:'Kaedrin was born of Corinth’s line and raised among people: a Corinthian-human, at home in neither place, which made him good at standing between them. He served as a Census Ward for the new Legions until he saw what the counting was doing to the people who feared it. In the Ember Stair he found the dragon egg the Order had forgotten, and when it hatched it chose him. The dragon is Vey. Kaedrin took its name. Bound by the Flaritivan, they can become one being.',
 forms:[{key:'kaedrin',name:'Corinthian Form',look:'Pearl plate written with violet Corinthian script, a long split coat, and a Corinthian halo of two script rings turning behind his head. Four aether sails of violet light fold from his back and let him hover. An ember heart burns in his chest. He fights with the Lumen Glaive, a staff that ends in a crescent of violet light.',
   passive:['Feather-Light','Hold jump in the air to hover on the aether sails for up to 3 s. Attacks while hovering deal 15% more damage. Every hit adds to the Ember Heart.'],
   basic:['Glaive Arc','Two crescent cuts, then a spinning sweep that strikes all around you.','combo'],basicFx:[[.12,'slash',{c:0xb04dff,r:1.6}],[.45,'slash',{c:0xd9b8ff,r:1.6}],[.8,'ring',{c:0xb04dff,r:2.4,y:1}]],
   abilities:[{k:'1',n:'Starline Step',d:'Blink 8 m along a line of Corinthian script. Enemies on the line are cut and slowed 30% for 2 s.',cd:6,clip:'blink',fx:[[.2,'wind',{c:0xd9b8ff,len:8}],[.55,'ring',{c:0xb04dff,r:2,z:6}]]},
    {k:'2',n:'Script Ward',d:'Raise a ward of turning script rings for 3 s. It blocks every projectile from the front and reflects the first one.',cd:12,clip:'ward',fx:[[.2,'dome',{c:0xb04dff,r:1.6,dur:2,z:.3}],[.25,'scriptRing',{c:0xd9b8ff,r:1.5,dur:2}]]},
    {k:'3',n:'Census of Light',d:'Throw the Lumen Glaive. It flies 12 m and returns, marking every enemy it passes: marked enemies take 20% more damage for 5 s.',cd:9,clip:'throw',fx:[[.5,'boomerang',{c:0xb04dff,len:12}]]},
    {k:'4',n:'Halo Lance',d:'Channel a lance of white-violet light for 1.5 s that pierces everything in a line and pushes it back.',cd:14,clip:'beam',fx:[[.15,'beam',{c:0xd9b8ff,len:14,w:.25,dur:1.4}],[.2,'beam',{c:0xffffff,len:14,w:.08,dur:1.4}]]},
    {k:'E',n:'Flaritivan Ascension',d:'Become one with Vey: transform into the Draco Form for 20 s. The transformation knocks nearby enemies back and heals you for 15%. Needs a full Ember Heart.',cd:45,clip:'transform',fx:[],transform:'kaedrinDraco'}],
   clips:['idle','run','hover','combo','blink','ward','throw','beam','victory'],
   anims:['Idle: script halo turning, sails folded','Run: coat streaming','Hover: sails open, glaive across the body','Glaive Arc (3 hits)','Starline Step blink','Script Ward','Glaive throw','Halo Lance channel','Transform into the Draco Form']},
  {key:'kaedrinDraco',name:'Draco Form',look:'Kaedrin and Vey fused: obsidian-violet dragon-scale armour with burning orange seams, a horned dragon helm with orange eyes, great membrane wings of violet light veined with orange, a tail ending in a blade, and clawed gauntlets that glow like coals. Taller and broader than the Corinthian Form.',
   passive:['Aether Furnace','You can fly: hold jump to rise, release to glide. Every hit stokes the Furnace; at full, your next ability is empowered (bigger, faster, and it burns).'],
   basic:['Talon Barrage','Four claw strikes; the fourth is an uppercut that launches light enemies.','clawcombo'],basicFx:[[.1,'slash',{c:0xff8a2a,r:1.2}],[.3,'slash',{c:0xb04dff,r:1.2}],[.5,'slash',{c:0xff8a2a,r:1.3}],[.75,'pillar',{c:0xff8a2a,h:3,z:1.2}]],
   abilities:[{k:'1',n:'Rising Talon',d:'An uppercut that launches you and every enemy in front 4 m into the air. Follow up with air attacks.',cd:6,clip:'uppercut',fx:[[.3,'pillar',{c:0xff8a2a,h:5,z:1}],[.32,'burst',{c:0xb04dff,z:1}]]},
    {k:'2',n:'Drake Dive',d:'Leap high and dive onto a target area. The 6 m impact leaves burning aether that slows for 3 s.',cd:10,clip:'diveslam',fx:[[.78,'ring',{c:0xff8a2a,r:6,z:2}],[.8,'zone',{c:0xb04dff,r:3.5,z:2,dur:3}],[.82,'burst',{c:0xff8a2a,z:2}],[.84,'riftCrack',{c:0xff8a2a,z:2}]]},
    {k:'3',n:'Aether Blast',d:'Thrust both hands forward and unleash a violet beam with a burning orange core for 1.2 s. Hits everything in a 14 m line.',cd:9,clip:'blast',fx:[[.18,'aetherBlast',{len:15,dur:1.1}]]},
    {k:'4',n:'Aether Fireball',d:'Hurl three aether fireballs in a fan. Each explodes in a 2.5 m burst; empowered, they leave burning ground.',cd:8,clip:'fireball',fx:[[.4,'fireball',{n:3,spread:.6,len:12}]]},
    {k:'R',n:'Flaritive Nova',d:'Rise into the air, gather the whole Furnace, and detonate a 10 m nova of violet and orange fire. Ultimate.',cd:75,clip:'nova',fx:[[.15,'helixFlame',{h:4}],[.55,'flash',{c:0xffffff,r:4}],[.56,'ring',{c:0xff8a2a,r:10,y:.5}],[.6,'ring',{c:0xb04dff,r:8,y:1}],[.62,'burst',{c:0xff8a2a}],[.62,'feathersFall',{c:0xd9b8ff}]]},
    {k:'E',n:'Release',d:'Let Vey go: return to the Corinthian Form early, keeping half of the remaining time as Ember Heart.',cd:1,clip:'revert',fx:[],transform:'kaedrin'}],
   clips:['idle','run','hover','glide','clawcombo','uppercut','diveslam','blast','fireball','nova','roar'],
   anims:['Idle: wings half-folded, tail swaying, claws smouldering','Run: low and fast, wings tucked','Hover: slow wingbeats','Glide: wings fully spread','Talon Barrage (4 hits, uppercut finisher)','Rising Talon','Drake Dive','Aether Blast (two-handed beam)','Aether Fireball (three-ball fan)','Flaritive Nova','Roar']}],
 transform:['Kaedrin plants his feet and the ember heart flares; violet and orange fire spirals up around him (0–0.45 s)','The spiral closes into a column of light and the screen flashes white; a shockwave ring knocks enemies back (0.45–0.55 s)','He steps out as the Draco Form, wings snapping open, and roars (0.55–1.0 s)','Reverting runs the spiral the other way: the wings fold into light and the sails unfold'],
 emotes:[['Wing Salute','salute','Draco Form: wings spread, fist to chest'],['Feather Bow','bow','A sweeping bow; a few feathers fall'],['Ember Cup','cheer','Cups the ember heart in both hands and lets it glow'],['Vey Says Hi','wave','A tiny Vey peeks over his shoulder and waves a wing']]};

/* ---------- the primordial spirits ---------- */
const SPIRITS=[
 {key:'aurelith',name:'Aurelith',title:'Spirit of the First Light',elem:'Light',wisdom:'Beginnings: everything worth knowing was once seen for the first time.',ch:29,desc:'A sunburst of gold and white, twelve rays and three turning rings of Aurealia script. It was the first thing anyone ever saw by. In the Ember Stair it gathers into a shape for the first time, and the shape is curious.'},
 {key:'ignivar',name:'Ignivar',title:'Spirit of the First Ember',elem:'Fire',wisdom:'Tending: a flame given away is not a flame lost.',ch:29,desc:'An ember heart inside an obsidian cage, shedding sparks that drift upward forever. The Flaritivan began here. Every dragon’s spark is a piece of Ignivar it gave away without getting smaller.'},
 {key:'thalassyne',name:'Thalassyne',title:'Spirit of the Long Tide',elem:'Water · Memory',wisdom:'Return: what leaves always comes back changed.',ch:32,desc:'A calm white mask in a sphere of water, rings of wave turning slowly around it. It remembers every shore. It speaks to the left-behind as if they had never been away.'},
 {key:'zephyrion',name:'Zephyrion',title:'Spirit of the Breath Between',elem:'Wind',wisdom:'Lightness: the strongest things in the Aether weigh almost nothing.',ch:30,desc:'Ribbons and veils of moving air with feathers caught in them, rising in a long spiral. It is why the islands float. It is also why the census engines’ ledgers keep blowing open.'},
 {key:'gaiamnos',name:'Gaiamnos',title:'Spirit of the Bedrock Memory',elem:'Stone · Time',wisdom:'Patience: whatever is built fast must stand on something built slowly.',ch:32,desc:'Three rings of floating stones carved with glyphs, turning around a single dark monolith. It holds the oldest record in any realm. It is the only thing the census engines cannot count.'},
 {key:'noxhara',name:'Noxhara',title:'Spirit of the Deep Quiet',elem:'Night · Silence',wisdom:'Rest: not knowing is a place, and it is allowed.',ch:33,desc:'A violet sphere of stars with three crescent moons in orbit. It is the quiet between thoughts. The rifts of chaos are loud; Noxhara is how Kaedrin learns to close them.'},
 {key:'unformed',name:'The Unformed',title:'A Spirit that Could Not Become',elem:'All · None',wisdom:'Fear: a self made too fast, from everything at once.',ch:32,desc:'What happens when the Primordial Forge is rushed: a spirit pulled from every element at once, rings that do not agree, shards that orbit in panic. The boss of Chapter XXXII.',boss:1}];

/* ---------- the dragons of the Aether ---------- */
const DRAGONS=[
 {key:'vey',name:'Vey',title:'The Hatchling of the Ember Stair',elem:'Aether fire',wisdom:'Trust, still learning what it is.',role:'Kaedrin’s bonded dragon',desc:'Hatched from the Order’s forgotten egg when the Flaritivan relit. Violet scales, orange sparks, and very large feelings. Rides on Kaedrin’s shoulder until they fuse.'},
 {key:'solvanyr',name:'Solvanyr',title:'Elder of Dawn, First of the Order',elem:'Light · Feather',wisdom:'Beginnings and mercy.',role:'Mentor · the dragon you ride in Chapter XXXI',desc:'The eldest dragon of the Order of the Flaritivan Dragons: ivory and gold, antlered, crowned with a turning script ring, shedding feathers of light. Remembers the Aurealavarians by name.'},
 {key:'pyrellion',name:'Pyrellion',title:'Keeper of the First Flame',elem:'Fire',wisdom:'Tending: give without being consumed.',role:'Trial boss of Chapter XXIX, then ally',desc:'A crowned red-black dragon wreathed in embers who guards the Flaritivan. Tests every would-be Draco Warrior by fire. Kaedrin is the first to pass in an age.',boss:1},
 {key:'nimbrathe',name:'Nimbrathe',title:'The Storm-Reader',elem:'Wind · Lightning',wisdom:'Change is a weather, not an enemy.',role:'Ally in Chapters XXX and XXXV',desc:'Slate-blue with white-lit wings, sparks crawling across its scales. Reads the census engines’ data the way sailors read clouds, and does not like the forecast.'},
 {key:'thalveyn',name:'Thalveyn',title:'Warden of the Long Tide',elem:'Water · Memory',wisdom:'Remember who you were before you were counted.',role:'Ally in Chapter XXXIII',desc:'Deep teal, crowned, dripping light. Guards Thalassyne’s shore and carries the left-behind across the rifts on its back.'},
 {key:'grauvoth',name:'Grauvoth',title:'The Patient Mountain',elem:'Stone · Time',wisdom:'Build slowly what must last.',role:'Ally in Chapter XXXII',desc:'Huge, antlered and mossy, stones orbiting its shoulders. Sleeps for centuries. Wakes only to tell the Forge-keepers to slow down.'},
 {key:'umbriel',name:'Umbriel',title:'The Quiet at the End',elem:'Night · Void',wisdom:'Endings are also openings.',role:'Ally in Chapter XXXIV',desc:'Midnight-violet, star-flecked. The Order’s keeper of what is forgotten. It knows the last prophecy of the Aurealavarians and has been waiting to say it.'},
 {key:'vasha',name:'Vasha',title:'Matriarch of the Roost',elem:'Wind · Fury',wisdom:'Protect the nest, even from the future.',role:'Boss of Chapter XXXI',desc:'A wyvern queen, rose and violet, crowned with a script ring. The census engines tagged her roost for relocation; she has decided no one is moving.',boss:1},
 {key:'vorthaxis',name:'Vorthaxis',title:'The Rift Wyrm',elem:'Chaos · Fear',wisdom:'None. It is what wisdom is for.',role:'Final boss of Chapter XXXV',desc:'A dragon formed out of the rifts themselves: obsidian scales split by violet and orange cracks, a crown of chaos, fragments of broken sky orbiting it. It is made of everyone’s fear of being left behind, and it is enormous.',boss:1}];

/* ---------- enemies ---------- */
const ENEMIES=[
 {key:'featherwisp',name:'Featherwisp',where:'Chapters XXIX–XXXV',role:'Swarm flyer',desc:'A moth of light with four feather wings. Harmless alone, blinding in a flock.',behave:['Flocks of 6–10 circle the player','Dazzle: a flock that surrounds you for 2 s blurs your screen edges','Pops into falling feathers on death'],abil:[['Dazzle Swirl','The flock circles tight and flares.','hover',[[.3,'ring',{c:0xffd27a,r:2,y:1.6}]]],['Feather Pop','Bursts into feathers.','death',[[.2,'feathersFall',{c:0xffd27a}]]]],clips:['hover','death']},
 {key:'wyvernling',name:'Wyvernling',where:'Chapters XXXI, XXXIII, XXXV',role:'Diving skirmisher',desc:'A young wyvern, violet and quick, with a spit of aether flame.',behave:['Hovers out of reach, then dives along a telegraphed line','Spits a small fireball that leaves a burning patch','Retreats to the nearest roost ledge when hurt'],abil:[['Flame Spit','A small arcing fireball.','breath',[[.4,'fireball',{n:1,len:10,small:1}]]],['Dive','A straight, fast dive.','dive',[[.3,'wind',{c:0xff8a2a,len:6}]]]],clips:['hover','breath','dive','death']},
 {key:'tallyseraph',name:'Tally Seraph',where:'Chapters XXX, XXXIV, XXXV',role:'Support drone',desc:'A census engine’s scout: an eye in six wings of ledger pages. It counts you, and then everyone else knows where you are.',behave:['Marks you for 4 s: every enemy targets the marked player','Re-counts: heals one ally by tallying it again','Flees and re-marks; kill it first'],abil:[['Count','Scans a cone and marks.','tally',[[.3,'beam',{c:0xb04dff,len:10,w:.35,dur:1,y:2}]]],['Re-tally','Restores an ally.','cast',[[.4,'ring',{c:0xb04dff,r:2}]]]],clips:['hover','tally','cast','death']},
 {key:'fearling',name:'Fearling',where:'Chapters XXXIII–XXXV',role:'Splitter',desc:'A small shape of rift-shadow wearing a mask: a fear, given weight. Each mask is someone’s worry.',behave:['Lunges and claws','Splits into two smaller Fearlings when hit by a big attack','Fades if a Noxhara stillness zone touches it'],abil:[['Claw','A quick double slash.','claw',[[.3,'slash',{c:0xff8a2a,r:1}]]],['Split','Divides in two.','stun',[[.2,'burst',{c:0xb04dff}]]]],clips:['idle','claw','stun','death']},
 {key:'riftbrute',name:'Rift Brute',where:'Chapters XXXIII, XXXV',role:'Heavy',desc:'Five fears wearing one body: a hulking rift-shape ringed with masks.',behave:['Slow; its slam cracks the floor into rift lines','Each mask is a weak point; break three and it collapses','Pulls Fearlings back into itself to heal'],abil:[['Rift Slam','Slams and cracks the ground.','slam',[[.5,'riftCrack',{c:0xb04dff,z:1.5}],[.5,'ring',{c:0xff8a2a,r:3,z:1.5}]]],['Gather','Absorbs nearby Fearlings.','channel',[[.2,'spiralOut',{c:0xb04dff,n:10,y:1.4}]]]],clips:['idle','slam','channel','death']},
 {key:'acolyte',name:'Draco Acolyte',where:'Chapters XXIX, XXXII, XXXIV',role:'Caster',desc:'A zealot in a dragon-skull hood who wants the fire without the tending. Carries a flame staff.',behave:['Keeps distance and casts fireballs','Raises a flame ward on allies','Shouts the old rites wrong; Kindle corrects them, mid-fight'],abil:[['Fire Bolt','A single fireball.','spear',[[.5,'fireball',{n:1,len:11}]]],['Flame Ward','Wards an ally.','cast',[[.4,'dome',{c:0xff8a2a,r:1.3,dur:1.5}]]]],clips:['idle','spear','cast','death']},
 {key:'quillsentinel',name:'Quill Sentinel',where:'Chapters XXX, XXXII, XXXIV',role:'Guardian',desc:'A pearl-stone golem with a crest of giant quills. Old Aurealia work, still guarding doors that no longer exist.',behave:['Plants and fires a volley of quills in a fan','Guards a spot; will not chase beyond 10 m','Its crystal core opens after a volley: hit it there'],abil:[['Quill Volley','A fan of quills.','fire',[[.3,'volley',{c:0xffd27a,n:7,spread:1.1,len:12,tile:1}]]],['Stone Guard','Hunkers down.','guard',[[.3,'dome',{c:0xb04dff,r:1.6,dur:1.2}]]]],clips:['idle','fire','guard','death']}];

/* ---------- bosses ---------- */
const BOSSES=[
 {key:'pyrellion',name:'Pyrellion',title:'Keeper of the First Flame',ch:29,lore:'The guardian of the Flaritivan, who has refused every would-be Draco Warrior for a hundred thousand years. It is not cruel. It is checking whether you will give the fire away.',
  proj:'Ember volleys that arc and burst.',ground:'Rings of fire around the Flaritivan brazier; the safe ground moves.',
  moves:[['Flame Breath','A sweeping cone of fire.','breath',[[.3,'breath',{c:0xff8a2a,len:9}]]],['Wing Gust','Knocks everything back.','flap',[[.3,'wind',{c:0xffb347,len:8}]]],['Ember Rain','Embers fall across the arena.','roar',[[.3,'rain',{c:0xff8a2a,r:5}]]]],
  phases:[['Trial of Heat','Breath and gusts; the brazier rings expand and contract'],['Trial of Giving · 60%','Pyrellion offers you a spark. Carry it to the brazier while it attacks; dropping it heals the dragon'],['Trial of Flight · 25%','It takes to the air; Vey hatches mid-fight and Kaedrin transforms for the first time']],clips:['idle','breath','flap','roar','hover']},
 {key:'tallyforge',name:'Tallyforge Prime',title:'The Census Engine',ch:30,lore:'The great census engine of the new Legions in the Aether: four rings of ledger pages, one eye, four quill arms. It is counting everything, and the count is making the islands sink.',
  proj:'Ledger pages that fly in grids and spirals.',ground:'Counted squares: a grid lights the floor, and the squares it calls out are struck.',
  moves:[['Grid Count','Lights a grid; called squares are struck.','grid',[[.2,'grid',{c:0xb04dff,dur:1.8}]]],['Page Storm','Spirals of ledger pages.','tally',[[.2,'spiralOut',{c:0xf2ead8,n:18,y:3}]]],['The Eye','A sweeping counting beam.','levy',[[.3,'beam',{c:0xb04dff,len:16,w:.4,dur:1.2,y:6}]]]],
  phases:[['Counting','Grid counts and page storms'],['Recount · 60%','Two rings counter-rotate: grids come in pairs; Tally Seraphs join'],['Overflow · 30%','The ledgers overflow and islands start to sink; finish it before the floor goes']],clips:['idle','grid','tally','levy']},
 {key:'vasha',name:'Vasha',title:'Matriarch of the Roost',ch:31,lore:'The wyvern queen whose roost the census tagged for relocation. You fight her in the air, standing on Solvanyr’s back.',
  proj:'Rose fire spat in arcs; feather blades.',ground:'Solvanyr’s back tilts as he banks: the deck is moving ground.',
  moves:[['Rose Fire','Spits arcing rose fire.','breath',[[.35,'breath',{c:0xff6fa8,len:9}]]],['Talon Pass','Swoops across the deck.','swoop',[[.3,'wind',{c:0xff6fa8,len:10}]]],['Brood Call','Calls Wyvernlings.','roar',[[.3,'ring',{c:0xff6fa8,r:4}]]]],
  phases:[['The Chase','Vasha strafes while Solvanyr flies; Wyvernlings land on the deck'],['Barrel Roll · 60%','Solvanyr rolls to dodge; hold on (block) or slide off the deck'],['Grounded · 25%','Kaedrin’s Drake Dive brings her down onto the roost spire for the last exchange']],clips:['hover','breath','swoop','roar']},
 {key:'unformed',name:'The Unformed',title:'A Spirit that Could Not Become',ch:32,lore:'The Primordial Forge was asked to make spirits faster. This is what came out: a self made from everything at once.',
  proj:'Shards of every element, mismatched.',ground:'Element floors that change every few seconds: fire, tide, stone, wind.',
  moves:[['Shatter','Throws a ring of shards.','shatter',[[.2,'spiralOut',{c:0xb04dff,n:14,y:2}]]],['Pulse','A wave of mismatched elements.','pulse',[[.3,'ring',{c:0xff8a2a,r:6,y:1}],[.4,'ring',{c:0x5ad8ff,r:5,y:1.3}]]],['Unmake','Pulls the floor apart.','cast',[[.3,'riftCrack',{c:0xb04dff}]]]],
  phases:[['Unsettled','Shards and pulses; the floor element changes every 6 s'],['Becoming · 60%','The four Forge spirits each anchor one element: stand in the matching zone to weaken it'],['Formed · 20%','Slow down: Grauvoth’s patience lets you stop the clock while it takes a shape of its own']],clips:['idle','shatter','pulse','cast']},
 {key:'dreadmire',name:'Dreadmire',title:'The Thousand Fears',ch:33,lore:'Every fear of being left behind, gathered into one mass of rift-shadow and masks. Each mask speaks in a voice from the Lowfields.',
  proj:'Mask-shards that home in, slowly.',ground:'Rift cracks that widen; falling through drops you to a lower platform.',
  moves:[['Masks','Masks fly out and circle.','channel',[[.2,'spiralOut',{c:0xfff8f0,n:9,y:3}]]],['Rift Slam','Cracks the arena.','slam',[[.5,'riftCrack',{c:0xff8a2a,z:2}],[.5,'ring',{c:0xb04dff,r:5,z:2}]]],['Whisper','Silences abilities in a zone.','roar',[[.3,'zone',{c:0x3a2a7a,r:4,dur:2}]]]],
  phases:[['Loud','Masks and slams; Fearlings pour from the cracks'],['Listen · 55%','Answer the masks: carry Mirel’s lamp to each mask to calm it instead of breaking it'],['Quiet · 25%','Noxhara’s stillness opens; Dreadmire can finally be hurt']],clips:['idle','channel','slam','roar']},
 {key:'aurealavar',name:'Aurealavar Echo',title:'The First Flaritive',ch:34,lore:'An echo of the first Aurealavarian, left in the prophecy sanctum to test whoever came next. Not hostile: it simply asks, with fire, whether you understand what you have been given.',
  proj:'Feathers of gold fire that circle and fall.',ground:'Glyph paths: only the lit glyphs are safe.',
  moves:[['Feather Gale','Gold feathers fan outward.','grace',[[.3,'feathersFall',{c:0xffd27a}],[.4,'spiralOut',{c:0xffd27a,n:16,y:3}]]],['Prophecy Lance','A beam of script.','beam',[[.2,'beam',{c:0xffd27a,len:16,w:.3,dur:1.2,y:2.5}]]],['Flaritive Rite','Calls fire from the glyphs.','raise',[[.4,'pillars',{c:0xffd27a,n:3,r:4}]]]],
  phases:[['The Question','It attacks; the glyph path changes with every move'],['The Answer · 50%','Give away power to win: Kaedrin must shield Mirel and Corvane through the storm instead of attacking'],['The Prophecy · 20%','The Echo kneels and speaks the last prophecy; the fight becomes a duet']],clips:['idle','grace','beam','raise']},
 {key:'vorthaxis',name:'Vorthaxis',title:'The Rift Wyrm',ch:35,lore:'A dragon made of the rifts themselves, grown from the fear of being left behind as the Relinquished Advancement races ahead. Raid boss: the whole Order of the Flaritivan Dragons flies with you.',
  proj:'Violet-orange chaos fire; orbiting sky fragments.',ground:'Broken sky fragments; the arena is a ring of floating pieces that drift and fall.',
  moves:[['Chaos Breath','A long beam of chaos fire.','breath',[[.3,'aetherBlast',{len:18,dur:1.4,y:3}]]],['Shatter Sky','Fragments crash down.','roar',[[.3,'pillars',{c:0x2a1a3a,n:3,r:5,rock:1}]]],['Rift Wing','A gust that drags you toward the edge.','flap',[[.3,'wind',{c:0xb04dff,len:12}]]]],
  phases:[['The Rift','Chaos breath and falling fragments'],['The Order Arrives · 70%','Each dragon of the Order takes a side: stand near one to gain its element'],['Left Behind · 40%','Vorthaxis drags whole platforms away; go back for the players and allies who fall'],['Rise of the Draco Warriors · 15%','Every player who has transformed becomes a Draco Warrior together; finish it in the air']],clips:['idle','breath','roar','flap','hover']}];

/* ---------- chapters ---------- */
const CH=[
 {n:29,id:'ch29',title:'The Flaritivan Lit',place:'The Ember Stair',sky:[0x12061e,0x8a3a2a],boss:'pyrellion',enemies:['featherwisp','acolyte'],ally:'kindle',
  intro:'Brother Kindle leads Starr and Aurealius up the Ember Stair, a staircase of floating steps rising from the top of Caelifex into the Aether. At the top, the Flaritivan burns. So does everything the Draco Acolytes have tried to steal from it.',
  beats:[['The ember answers','Kindle shows the relit flame. The steps beyond it are drifting apart; the way is opening and closing like a breath.'],['A warrior on the stair','Kaedrin Vey, a Census Ward, is already there, refusing his orders to count the Order’s relics.'],['The forgotten egg','Behind the brazier, an egg nobody has tended in an age. It is warm.'],['Trial by fire','Pyrellion descends. Mid-fight the egg hatches, Vey chooses Kaedrin, and Kaedrin transforms for the first time.']],
  outro:'Pyrellion bows its crowned head. “Given, not taken,” it says. “Go on, Draco Warrior. Everyone else is already flying ahead.”',
  mech:['Floating steps drift apart and together on a breathing rhythm','Featherwisp flocks dazzle; Kindle’s lantern clears them','First transformation, scripted into the boss fight']},
 {n:30,id:'ch30',title:'Census of Feathers',place:'The Feather Archipelago',sky:[0x0c0c2a,0x5a2a8a],boss:'tallyforge',enemies:['tallyseraph','quillsentinel','featherwisp'],ally:'starr',
  intro:'A chain of feather-light islands where the Legion has set up its census of the Aether. Everything is being counted, and every count makes an island a little heavier.',
  beats:[['Counted','Tally Seraphs mark Starr the moment she arrives. Corvane, the Archivist-General, apologises for the inconvenience.'],['The sinking isles','The more the engines count, the lower the islands ride. Zephyrion’s ribbons are tangled in ledger wire.'],['Skiff run','Odalys flies a feather skiff between sinking islands while Quill Sentinels fire from below.'],['The engine','Tallyforge Prime is counting faster than the Aether can hold.']],
  outro:'Corvane looks at the stopped engine for a long time. “It was only meant to make sure no one was missed,” he says. Kaedrin: “Then count the ones you’re leaving behind.”',
  mech:['Islands sink as counters rise; break census obelisks to lift them','Feather-skiff deck section between islands','Tally marks: whoever is marked becomes everyone’s target']},
 {n:31,id:'ch31',title:'The Wyvern Roost',place:'The Roost Spires',sky:[0x12061e,0x7a2a5a],boss:'vasha',enemies:['wyvernling','featherwisp'],ally:'solvanyr',
  intro:'Spires of feathered stone where the wyverns nest. The census tagged the roost for relocation to make room for a data spire. The wyverns disagree.',
  beats:[['Tagged','Every nest has a census tag on it. The wyvernlings are attacking the tags, and anyone who looks like they put them there.'],['Elder of Dawn','Solvanyr arrives and offers his back. The only way up the spires is to fly.'],['On the dragon’s back','The arena is Solvanyr himself, banking and rolling through the spires.'],['The Matriarch','Vasha strikes from the clouds.']],
  outro:'Kaedrin tears the tags off the spire one by one while Vasha watches. She lets him finish. Then she lets him leave.',
  mech:['The entire boss arena is the back of a flying dragon: the deck tilts and rolls','Spire ledges to hop between on the way up','Wyvernlings land on the deck mid-flight']},
 {n:32,id:'ch32',title:'The Forging of Spirits',place:'The Primordial Forge',sky:[0x060a14,0x1a5a4a],boss:'unformed',enemies:['acolyte','quillsentinel'],ally:'grauvoth',
  intro:'Deep in the Aether, the Order forges the primordial spirits into shapes: Thalassyne, Gaiamnos and more, beings older than thought being given form. Someone has been rushing the Forge.',
  beats:[['Hammer and tide','The Forge is a ring of floating anvils turning around a well of raw element.'],['Too fast','The Forge-keepers are behind quota. The Draco Acolytes have taken over the bellows.'],['The patient mountain','Grauvoth wakes, very annoyed, and tells everyone to slow down.'],['The Unformed','A spirit made from everything at once tears free of the Forge.']],
  outro:'The Unformed settles, finally, into a small grey stone that hums. Grauvoth puts it under its wing. “It will become something,” it says. “Slowly.”',
  mech:['Rotating ring of anvil platforms around an elemental well (fall in and you are thrown back up, hurt)','Element floors change every few seconds','Slow-time zones near Grauvoth']},
 {n:33,id:'ch33',title:'The Rift of the Left Behind',place:'The Lowfield Rifts',sky:[0x0a0612,0x3a2a7a],boss:'dreadmire',enemies:['fearling','riftbrute','wyvernling'],ally:'mirel',
  intro:'Below the Aether, where the light passes over the Lowfields, the sky has cracked. Every rift is made of fear. Mirel, a farmer, went up to see whether anyone would come back for them. No one did. So she came looking.',
  beats:[['A lamp in the dark','Mirel finds Kaedrin. She does not want rescuing; she wants to be asked.'],['The masks','Every Fearling’s mask has a face from the Lowfields.'],['Across the rifts','Thalveyn carries the left-behind across the cracks on its back while you hold the line.'],['The Thousand Fears','Dreadmire rises out of the widest rift.']],
  outro:'Mirel calms the last mask with her lamp. “They weren’t monsters,” she says. “They were us, asking.” Kaedrin closes the rift with Noxhara’s quiet and promises to come back. He does.',
  mech:['Platforms separated by widening rifts: fall and you drop to a lower tier','Calm masks with Mirel’s lamp instead of breaking them','Noxhara stillness zones fade Fearlings']},
 {n:34,id:'ch34',title:'The Aurealavarian Prophecy',place:'The Sanctum of the First',sky:[0x0c0618,0x7a5a2a],boss:'aurealavar',enemies:['quillsentinel','tallyseraph','acolyte'],ally:'umbriel',
  intro:'Umbriel guides Kaedrin and Starr to the oldest place in any realm: a sanctum of the original Aurealia, older than the Order, where the Aurealavarians practised the first Flaritivan.',
  beats:[['Older than the founder','Aurealius reads his own Order’s oath on an Aurealia arch. It was copied.'],['Glyph paths','The sanctum floor is a script: only the lit words are safe to stand on.'],['Starr remembers','Starr reads a line of prophecy before Vellum can translate it.'],['The First Flaritive','The Echo of the first Aurealavarian asks its question.']],
  outro:'The Echo kneels and speaks: “When the knowing outruns the known, a warrior of dragon and line will turn back, and the turning will be the rising.” Starr finishes the line with it.',
  mech:['Glyph-path floors: lit words are safe; the sentence changes','Prophecy stones open new routes when read','A boss that rewards protecting allies over damage']},
 {n:35,id:'ch35',title:'Rise of the Draco Warriors',place:'The Broken Sky',sky:[0x07040e,0xb04dff],boss:'vorthaxis',enemies:['fearling','riftbrute','wyvernling','tallyseraph'],ally:'all',
  intro:'The rifts join. Out of the fear of everyone the Advancement is leaving behind, the Rift Wyrm Vorthaxis forms, and the sky above the Aether breaks into floating pieces.',
  beats:[['The sky breaks','The arena is a ring of broken sky fragments drifting over nothing.'],['The Order flies','Solvanyr, Pyrellion, Nimbrathe, Thalveyn, Grauvoth and Umbriel take their sides.'],['Go back','When Vorthaxis drags platforms away, the warrior goes back for whoever falls.'],['Draco Warriors','Every champion who has followed Kaedrin rises with him.']],
  outro:'When Vorthaxis breaks apart, the rifts close into seams of orange light across the sky, like mended pottery. The census engines are rebuilt to count one more thing: who still needs help. Brother Kindle tends the Flaritivan. It has never burned brighter.',
  mech:['Raid boss on a ring of drifting, falling sky fragments','Dragon-element zones from each dragon of the Order','Rescue mechanic: allies and players knocked off can be caught by a flying Draco Warrior']}];

/* ---------- story characters ---------- */
const NPCS=[
 {key:'kindle',name:'Brother Kindle',title:'Last Keeper of the Flaritivan Rite',where:'Chapter XXIX · the Ember Stair',role:'Guide; he tends the flame and corrects the Acolytes’ rites mid-fight',desc:'A round, cheerful monk in ember-coloured robes, carrying a lantern lit from the Flaritivan itself. The only member of the Order who still practised the rite when nobody else remembered why.',lines:['It isn’t a fire you keep. It’s a fire you give. Keeping is how you lose it.','No, no, no: the third word is “tend”, not “take”. Honestly.'],clips:['idle','cast','bow','laugh']},
 {key:'corvane',name:'Archivist-General Corvane',title:'Census Master of the New Legions',where:'Chapters XXX, XXXIV, XXXV',role:'Not a villain: the man responsible for the count, and for learning what it costs',desc:'Spectacles with violet lenses, a ledger that writes itself, and a deep, sincere belief that being counted is a form of care. He is not wrong. He is not finished either.',lines:['Everyone counted, no one missed. That is the whole of it.','How many did the count leave behind? I… did not have a column for that.'],clips:['idle','write','point','bow']},
 {key:'mirel',name:'Mirel of the Lowfields',title:'The One Who Came Looking',where:'Chapters XXXIII, XXXV',role:'The voice of the left-behind; her lamp calms the masks',desc:'A farmer with a wide straw hat, a hoe and an old lamp. When the light went up and no one came back down, she climbed after it. She does not want to be saved. She wants to be asked.',lines:['You built a whole sky. Did anyone ask the ground?','They weren’t monsters. They were us, asking.'],clips:['idle','wave','point','sit']},
 {key:'ysmera',name:'Ysmera',title:'Oracle of the Aurealavarians',where:'Chapters XXXII, XXXIV',role:'An echo of the Aurealia who speaks in prophecy and, sometimes, jokes',desc:'Translucent, robed in violet light, a script halo turning behind her. She is a memory that has been waiting so long she has opinions about it.',lines:['You are not the first Draco Warrior. You are the first one who went back.','I have been prophesying at this wall for forty thousand years. Thank you for coming.'],clips:['float','cast','raise','bow']},
 {key:'vey',name:'Vey',title:'The Hatchling',where:'Every chapter',role:'Kaedrin’s bonded dragon; rides his shoulder until they fuse',desc:'A small violet dragon with orange sparks and very big feelings. Learns words from Kindle and bad habits from Odalys.',lines:['(an indignant chirp)','(a tiny roar that sets Kaedrin’s hair on fire)'],clips:['hover','breath','roar']}];

/* ---------- the Aether kit ---------- */
const KIT=[['diorama','The Aether Expanse','The whole realm as one set piece: feather islands drifting on a sea of pale cloud, the dragon altar and the Flaritivan at the centre, an Aurealia arch, a prophecy stone, a census obelisk, a roost spire and a rift, with dragons in flight and skiffs on the wind.'],
 ['aetherisle','Feather Isle','A pearl-stone disc on an inverted crystal root, fringed with feathers. Weighs almost nothing; bobs on the wind. The basic floor of the Aether.'],
 ['flarebrazier','The Flaritivan','A gold brazier on a stone pillar burning orange and violet fire that sheds embers upward forever. Chapter XXIX’s centrepiece.'],
 ['featherskiff','Feather Skiff','A pearl-wood skiff with a sail of giant feathers and feather fins. Walkable deck; carries you between islands in Chapter XXX.'],
 ['censusobelisk','Census Obelisk','The Legion’s counting pillar: banded violet light, a turning script ring and an orange eye. Breaking them lifts sinking islands.'],
 ['riftcrack','Rift of Chaos','A crack in the sky that glows violet and orange, with broken fragments floating above it. Made of fear.'],
 ['roostspire','Roost Spire','A feathered stone spire with nest ledges, home of the wyverns. Chapter XXXI climbs and flies around these.'],
 ['aureliaarch','Aurealia Arch','A ruin of the original Aurealia: white stone, gold glyph bands and a turning ring of script. Older than the Order.'],
 ['prophecystone','Prophecy Stone','A dark monolith written in gold, with two script rings turning around it. Reading one opens a route.'],
 ['aethercrystal','Aether Crystal','A cluster of violet and orange crystal on a pale rock. Pickup source for Ember Heart charge.'],
 ['lightbridge','Light Bridge','A bridge of translucent panels and feathers that ripples as you cross. It holds, mostly.'],
 ['dragonaltar','Dragon Altar','The Order’s binding altar: a stepped stone ring with six pillars and a floating ember. Where Kaedrin and Vey are bound.']];

/* ---------- level designs: rooms in order, with their type and the set piece that makes each arena unique ---------- */
const LEVELS={
 ch29:{feel:'Ascent by firelight',sky:'Dusk violet going to ember orange at the top',ground:'Pearl stone steps that float; gold bands of script',travel:'Floating steps that breathe apart and together; Kindle’s lantern lights safe steps',sound:'Low choir, crackling embers, wind chimes',
  rooms:[['Foot of the Stair','ground',22,18,'Caelifex’s top deck; the stair begins'],['The Breathing Steps','sky',14,34,'Steps drift apart on a rhythm; fall = 25% HP'],['Acolyte Landing','isle',26,22,'Draco Acolytes and Featherwisps'],['Egg Hollow','ground',16,14,'The forgotten egg; quiet moment'],['The Flaritivan','sky',36,36,'Boss: brazier at centre, fire rings move; edges are open sky']],
  unique:'The boss arena shrinks and grows with the brazier’s rings, and Vey hatches mid-fight to trigger the first transformation.'},
 ch30:{feel:'Weightless bureaucracy',sky:'Indigo with violet aurora',ground:'Feather isles; ledger-wire bridges',travel:'Feather skiff runs between islands; islands sink as counters rise',sound:'Turning pages, ticking counters, distant chimes',
  rooms:[['The Counting House','isle',24,22,'Tally Seraphs mark you on entry'],['Sinking Isles','isle',30,30,'Islands sink; break obelisks to lift them'],['Skiff Run','skiff',10,40,'A moving feather-skiff deck under Quill fire'],['Ledger Bridge','sky',8,26,'Narrow; pages blow across'],['Engine Floor','isle',40,40,'Boss on a grid floor that sinks in the last phase']],
  unique:'A walkable feather-skiff deck flying a route between islands, and an arena that sinks under its own count.'},
 ch31:{feel:'Vertical and wild',sky:'Rose clouds, violet thunderheads',ground:'Feathered stone ledges, nest litter',travel:'Ledge-hopping up the spires, then a flight on Solvanyr',sound:'Wyvern cries, wind, wingbeats',
  rooms:[['Spire Foot','ground',24,20,'Tagged nests; Wyvernlings attack'],['The Ledges','sky',16,30,'Ledge-hopping up a spire'],['Solvanyr’s Perch','isle',18,18,'Mount up'],['Dragonback','dragonback',12,30,'Boss arena: the back of a flying dragon that banks and rolls']],
  unique:'The whole boss fight happens on Solvanyr’s back as he banks and rolls through the spires; Wyvernlings land on the deck.'},
 ch32:{feel:'Molten and patient',sky:'Deep black-green with jade light from below',ground:'Floating anvils; stone rings; elemental floors',travel:'A rotating ring of anvil platforms around a well of element',sound:'Hammers, tides, a deep stone hum',
  rooms:[['Forge Gate','ground',22,18,'Acolytes at the bellows'],['Anvil Ring','forge',34,34,'Rotating anvil platforms around a well; fall = thrown back up, hurt'],['Grauvoth’s Sleep','ground',20,20,'Slow-time zone'],['The Well','forge',38,38,'Boss: element floors change every 6 s']],
  unique:'Platforms orbit the central well like a turning gear, and the floor’s element changes underfoot.'},
 ch33:{feel:'Dark, close, then open',sky:'Black with violet cracks; Lowfield lamps far below',ground:'Cracked platforms over rifts; fields seen through the gaps',travel:'Platforms separated by widening rifts; Thalveyn ferries across',sound:'Whispers, a heartbeat, a single lamp’s hiss',
  rooms:[['Lowfield Edge','ground',26,20,'Mirel and her lamp'],['The Cracks','rift',28,30,'Rifts widen; fall to the tier below'],['Thalveyn’s Crossing','dragonback',10,28,'Hold the line while the left-behind cross on the dragon'],['The Widest Rift','rift',38,34,'Boss: masks to calm, platforms that break into lower tiers']],
  unique:'Falling is not the end: rifts drop you to a lower tier you must climb back from, and the boss is calmed as much as beaten.'},
 ch34:{feel:'Sacred and ancient',sky:'Gold-lit violet; slow drifting script in the air',ground:'Glyph-path floors; Aurealia ruins',travel:'Only lit words are safe; prophecy stones open routes',sound:'Single held notes, stone settling, a voice reading',
  rooms:[['The Copied Oath','ground',24,18,'Aurealius reads the arch'],['Glyph Paths','sanctum',30,30,'The sentence on the floor changes; unlit words drop away'],['Starr’s Line','sanctum',18,18,'Prophecy stone puzzle'],['Sanctum of the First','sanctum',36,36,'Boss: shield allies to win the second phase']],
  unique:'The floor is a sentence: safe ground is whichever words are lit, and the second phase is won by protecting allies, not damage.'},
 ch35:{feel:'The sky in pieces',sky:'Black void cracked violet and orange; the Aether far above',ground:'Broken sky fragments that drift and fall',travel:'Fly between fragments as a Draco Warrior; catch falling allies',sound:'Every theme of the book at once',
  rooms:[['The Breaking','sky',30,24,'Fragments start to drift'],['The Order Gathers','isle',32,32,'Each dragon of the Order takes a side'],['The Broken Sky','sky',50,50,'Raid boss on a ring of drifting fragments over nothing']],
  unique:'A raid on a ring of drifting fragments: platforms are dragged away and players must go back for whoever falls.'}};

/* ---------- the story ---------- */
const STORY={acts:[['Act I · The Fire Given','Chapters XXIX–XXX','The Flaritivan relights and opens the Aether. Kaedrin refuses to count the Order’s relics, finds the forgotten egg and passes Pyrellion’s trial: Vey hatches, and the first Draco Warrior in an age rises. In the Feather Archipelago the census of the Aether is making islands sink, and Corvane learns there is no column for the people the count leaves behind.'],
  ['Act II · The Ones Who Fall Behind','Chapters XXXI–XXXIII','Progress keeps running. The wyverns’ roost is tagged for relocation; the Primordial Forge is rushed and produces the Unformed; and below the Aether, the Lowfield rifts open, made of fear. Mirel comes looking for anyone who will look back. Kaedrin is the one who does.'],
  ['Act III · The Turning Is the Rising','Chapters XXXIV–XXXV','In the sanctum of the original Aurealia, the Order learns it is younger than it thought, and the last Aurealavarian prophecy is spoken. The rifts join into Vorthaxis. The whole Order of the Flaritivan Dragons flies, every champion rises as a Draco Warrior, and the rifts are closed into seams of light.']],
 arcs:[['Kaedrin Vey','From a Census Ward who was very good at counting, to a warrior defined by going back. He never becomes the fastest; he becomes the one people wait for.'],
  ['Vey','From a hatchling with big feelings to a dragon who understands that being given a spark means giving it on.'],
  ['Archivist-General Corvane','From “everyone counted, no one missed” to adding the column he forgot: who still needs help.'],
  ['Mirel','From watching the light go up to climbing after it, and finally to being asked.'],
  ['Starr and Aurealius','Starr’s dreams become prophecy; Aurealius learns his Order was a refounding and is steadier for it. For one line of the prophecy they speak with one voice again.'],
  ['The Order of the Flaritivan Dragons','From guardians who had stopped flying to an Order that flies for everyone.']],
 interludes:[['The Count','Corvane, alone at night, counting islands. One of them is missing from the ledger and he cannot sleep until he finds it.'],['Vey’s First Word','Vey’s first word is Kindle’s name. Kindle pretends not to cry.'],['The Lamp','Mirel’s lamp, left burning at the edge of the Lowfields, so that whoever comes back can find the way.']]};
const LORE5=[['ch29','The Flaritivan','Order rite, recited by Brother Kindle','It is not a fire you keep. It is a fire you give. The Aurealavarians gave it to the dragons, and the dragons are still giving it to us.'],
 ['ch29','Given, Not Taken','Pyrellion','A hundred thousand years I have waited for someone who would carry the spark to the brazier instead of away from it.'],
 ['ch30','The Census of the Aether','Corvane’s ledger, first page','Everyone counted, no one missed. Note: islands riding lower than forecast. Recount.'],
 ['ch30','Weight','Zephyrion, through Starr','Knowing has weight. Here, where everything floats, you can see it: count a thing and it sinks a little.'],
 ['ch31','The Tagged Roost','A census tag, scorched','Relocation pending. Data spire, phase two. Occupants: wyvern (1 matriarch, 40 brood). Objections: noted.'],
 ['ch31','On Dragonback','Kaedrin','You do not ride a dragon. You agree with one, very quickly, over and over.'],
 ['ch32','The Primordial Forge','Gaiamnos','You may give a spirit a shape. You may not give it a deadline.'],
 ['ch32','The Unformed','Grauvoth','It will become something. Slowly. Like everything that lasts.'],
 ['ch33','The Rifts of Chaos','Ysmera','In the Aether, fear has weight, and enough of it cracks the sky. The rifts are not attacks. They are questions nobody answered.'],
 ['ch33','The Lamp','Mirel','They weren’t monsters. They were us, asking.'],
 ['ch34','The Original Aurealia','The arch of the copied oath','Before the founder, before the Order, there were the first. They were not gods and they were not people. They were simply first.'],
 ['ch34','The Last Prophecy','The Aurealavar Echo and Starr, together','When the knowing outruns the known, a warrior of dragon and line will turn back, and the turning will be the rising.'],
 ['ch35','Vorthaxis','The Order’s record','A wyrm grown from everyone’s fear of being left behind. It could only be fought by people willing to go back for each other.'],
 ['ch35','The Seams of Light','Brother Kindle','The rifts did not vanish. They closed into seams, orange in the violet, like mended pottery. We left them visible on purpose.']];
const DOCTRINE=['Every Book V enemy telegraphs in violet (fear and count) or orange (fire); gold telegraphs are always safe ground','Flyers dominate: most arenas have open edges, and many enemies attack from above','Calm, don’t only kill: masks, marks and counts can be undone as well as destroyed','No indicator outlives its attack: every telegraph is owned and cleared with its enemy'];
const ART={palette:[['Pearl stone',0xf4f0ff],['Feather white',0xfff6e8],['Aether violet',0xb04dff],['Ember orange',0xff8a2a],['Aurealia gold',0xffd27a],['Deep indigo',0x1a1240],['Obsidian',0x221634],['Rose',0xff6fa8],['Tide',0x3ab8e8],['Jade',0x6affc8]],
 motifs:['Feathers: everything that floats wears them, from islands to sails to quills','Script rings: turning circles of Aurealia writing on halos, crowns, spirits and stones','Embers that fall upward: the Flaritivan’s sign','Seams of light: cracks mended in orange, never hidden','Violet and orange together: the Draco Warrior’s colours and the Aether’s two lights']};
/* ---------------------------------------------------------------- v1.8 · five more foes of the Aether */
ENEMIES.push(
 {key:'censusward',name:'Census Ward',where:'Chapters XXX, XXXII, XXXIV',role:'Shield soldier',desc:'A soldier of the New Legions in pearl plate. The ledger-shield tallies every blow it takes, and the spear marks whoever it touches so the count can find them again.',
  behave:['Advances behind its shield: blocks every attack from the front','Thrusts with the marking spear; marked players take more damage from all Census foes for 4 s','Gets in line with other Wards to form a shield wall','Hit it from behind or break the shield with a heavy attack; Mirel’s Unmask strips the shield'],
  abil:[['Marking Thrust','A long spear thrust that marks you.','spear',[[0.3,'slash',{c:0xb04dff,r:1.6}],[0.4,'ring',{c:0xb04dff,r:.8,z:2.2,y:1.2}]]],['Ledger Guard','Plants the shield; its tally glows.','guard',[[0.2,'dome',{c:0xd9b8ff,r:1.3,dur:1}]]],['Shield Wall','Locks shields with nearby Wards.','testudo',[[0.25,'wall',{c:0xb04dff,w:2.6,h:2.2,z:1.4,ghost:1}]]]],clips:['idle','march','spear','guard','testudo','death']},
 {key:'quillarcher',name:'Quillwing Archer',where:'Chapters XXXI, XXXIV',role:'Flying ranged',desc:'A Legion scout on four small feather wings. It hovers out of reach and looses quills that pin you to the ground for a heartbeat.',
  behave:['Hovers 3 m up and keeps 10–14 m away','Looses a pinning quill: a hit roots you for 0.6 s','Every third shot is a fan of three','Hops back on its wings when you close in; knock it down with a launch, a pull or a stun'],
  abil:[['Pinning Quill','One quill that roots on hit.','shoot',[[0.45,'volley',{c:0x5ad8ff,n:1,spread:0,len:14}]]],['Quill Fan','Three quills in a fan.','shoot',[[0.45,'volley',{c:0x5ad8ff,n:3,spread:.5,len:13}]]],['Wing Hop','Springs back out of reach.','hopback',[[0.1,'wind',{c:0xfff6ee,len:4}]]]],clips:['idle','hover','shoot','hopback','death']},
 {key:'weepingmask',name:'Weeping Mask',where:'Chapters XXXIII, XXXV',role:'Fear caster',desc:'A porcelain mask someone wore to hide a fear. The fear is still inside it. It weeps violet light and, when it screams, everyone nearby forgets which way they were going.',
  behave:['Floats and drifts toward the nearest player','Scream: a 6 m ring that reverses your movement keys for 1.5 s','Weeps pools of violet light that slow','Mirel’s lamplight calms it: it stops screaming and takes extra damage'],
  abil:[['Scream','A ring of fear.','howl',[[0.25,'ring',{c:0xb04dff,r:6,y:1.5}],[0.3,'flash',{c:0xd9b8ff,r:2,y:1.9}]]],['Weep','Pools of slowing light.','cast',[[0.4,'zone',{c:0xb04dff,r:2.2,dur:2}]]]],clips:['idle','float','howl','cast','death']},
 {key:'prismwarden',name:'Prism Warden',where:'Chapters XXXII, XXXIV, XXXV',role:'Heavy reflector',desc:'Old Aurealia work like the Quill Sentinels: a pearl construct around a turning prism heart. Light that goes into it comes out as three beams.',
  behave:['Slow and heavy; shrugs off knockback','Reflects beams and bolts that hit its heart back as three split beams','Slams the ground with its crystal fists','Hit it while it is slamming: the prism heart is open and takes double damage'],
  abil:[['Split Beam','Three beams from the prism heart.','beam',[[0.35,'beam',{c:0x8a6bff,len:12,y:2.2}],[0.4,'beam',{c:0xd9b8ff,len:11,y:2.2,a:.35}],[0.45,'beam',{c:0xd9b8ff,len:11,y:2.2,a:-.35}]]],['Crystal Slam','Both fists into the ground.','slam',[[0.5,'ring',{c:0x8a6bff,r:3.5}],[0.55,'burst',{c:0xd9b8ff}]]]],clips:['idle','walk','beam','slam','death']},
 {key:'ashdrake',name:'Ash Drakeling',where:'Chapters XXIX, XXXI',role:'Fast skirmisher',desc:'A wingless young fire-drake hatched from the Flaritivan’s cinders. Too young to fly and too young to listen: it scuttles, spits embers and charges.',
  behave:['Runs in packs of two or three','Spits a short cone of embers that sets the ground burning for 2 s','Charges in a straight line and stuns itself if it hits a wall','Once Pyrellion is calmed, the Drakelings of chapter XXIX stop fighting and follow Kindle'],
  abil:[['Ember Spit','A short cone of embers.','breath',[[0.2,'breath',{c:0xff8a2a,len:5,y:.9}]]],['Cinder Charge','A straight-line charge.','lunge',[[0.1,'wind',{c:0xff8a2a,len:7}],[0.5,'burst',{c:0xffb347}]]]],clips:['idle','walk','breath','lunge','death']});
{const add={ch29:['ashdrake'],ch30:['censusward'],ch31:['quillarcher','ashdrake'],ch32:['prismwarden','censusward'],ch33:['weepingmask'],ch34:['prismwarden','quillarcher','censusward'],ch35:['weepingmask','prismwarden']};
 for(const c of CH)for(const k of add[c.id]||[])if(!c.enemies.includes(k))c.enemies.push(k)}
/* ---------------------------------------------------------------- v1.8 · new playable champions who join in the story */
const CHAMPS=[
 {key:'mirel',name:'Mirel of the Lowfields',title:'The One Who Came Looking',role:'Lampwright · Support and control',col:'#ffb347',joins:'Chapter XXXIII',
  origin:'A farmer from the Lowfields under the old Aurealia. When the light went up and nobody came back down, she climbed after it with a hoe and her grandmother’s lamp. She does not want to be saved; she wants to be asked. Its light calms the fear-masks, because it was made for finding people in the dark, not for winning.',
  look:'A wide straw hat with one ember feather, a patched travelling coat over a mantle of white feathers she has collected on the climb, and her long hoe with the old Lowfield lamp hung from its hook.',
  passive:['Lamplight','Allies within 6 m of Mirel heal 1.5% max health per second. Fear foes (Fearlings, Weeping Masks) in her light are slowed 30% and take 15% more damage.'],
  basic:['Hoe and Lamp','Two hoe strikes and a lamp swing that scorches the ground.','combo'],
  basicFx:[[0.12,'slash',{c:0xc8913a,r:1.4}],[0.45,'slash',{c:0xc8913a,r:1.4}],[0.8,'ring',{c:0xffb347,r:2,y:.3}]],
  abilities:[
   {k:'1',n:'Lantern Toss',d:'Throw the lamp 10 m. It bursts into a 3 m pool of warm light for 3 s that burns enemies and heals allies, then flies back to her.',cd:8,clip:'throw',fx:[[0.35,'drop',{c:0xffb347,z:8}],[0.6,'zone',{c:0xffb347,r:3,dur:2.5,z:8}]]},
   {k:'2',n:'Ask the Ground',d:'Plant the hoe. Roots rise in a 4 m circle and hold every enemy inside for 1.5 s.',cd:11,clip:'plant',fx:[[0.35,'roots',{c:0x9dff7a,r:4}]]},
   {k:'3',n:'Hearthsong',d:'Sing the old harvest song: you and allies within 7 m heal 25% max health over 2.5 s, and are cleansed of slows.',cd:14,clip:'channel',fx:[[0.1,'ring',{c:0xffb347,r:7,y:.3}],[0.3,'feathersFall',{c:0xffe6a0}]]},
   {k:'4',n:'Unmask',d:'Lift the lamp and open its shutters: an 8 m cone of light that stuns fear foes for 1.5 s, strips Census shields and burns everything else.',cd:12,clip:'beam',fx:[[0.25,'breath',{c:0xffd27a,len:8,y:1.6,soft:1}]]},
   {k:'E',n:'Lowfield Harvest',d:'Whirl the hoe in a 3.5 m circle that pulls enemies toward you and slows them.',cd:9,clip:'whirl',fx:[[0.2,'slash',{c:0xc8913a,r:3}],[0.4,'ring',{c:0xffb347,r:3.5}]]},
   {k:'F',n:'Everyone Came Looking',d:'Ultimate. Twelve Lowfield lanterns rise in a 10 m circle for 6 s: allies inside take 30% less damage and heal; enemies inside burn and are slowed.',cd:60,clip:'call',fx:[[0.2,'lanterns',{c:0xffb347,n:12,r:6,dur:3.2}],[0.6,'feathersFall',{c:0xffe6a0}]]}],
  anims:['Idle: the lamp swings gently on the hook; she watches the sky','Run: hat brim bobbing, hoe on the shoulder','Throw: an underarm toss of the lamp','Plant: drives the hoe in with both hands','Channel: sings with the lamp held close'],
  clips:['idle','run','combo','throw','plant','channel','beam','whirl','call','death'],
  emotes:[['Tip the Hat','bow','Tips the straw hat'],['Lantern Wave','wave','Waves the lamp in a slow arc, like a signal'],['Sit a While','sit','Sits on the ground, lamp beside her']]},
 {key:'corvane',name:'Corvane, the Tallied',title:'The Census Master who learned the cost',role:'Legion Captain · Tank and control',col:'#b04dff',joins:'Chapter XXXIV',
  origin:'Archivist-General Corvane kept the count of the New Legions and believed being counted was a form of care. In the Echo Grove he read his own ledger and found the names it had left out. He did not burn it. He took up the Legion’s marking spear, bound the ledger to his arm as a shield, and started again: this time asking.',
  look:'Pearl-and-navy officer’s plate with gold epaulettes, violet-lensed spectacles, a long navy coat, the ledger bound as a shield (its lines of script still rewrite themselves) and the Legion’s marking spear with a quill tucked at his belt.',
  passive:['Recount','Every hit he blocks adds a tally to the ledger-shield (up to 5). His next ability spends them: +10% damage and +0.2 s stun per tally.'],
  basic:['Marking Spear','Two spear thrusts and a shield bash.','combo'],
  basicFx:[[0.15,'slash',{c:0xb04dff,r:1.6}],[0.45,'slash',{c:0xb04dff,r:1.6}],[0.8,'burst',{c:0xd9b8ff}]],
  abilities:[
   {k:'1',n:'Lance of Record',d:'Lunge 6 m behind the spear. The first enemy hit is Marked: it takes 15% more damage from everyone for 5 s.',cd:7,clip:'lunge',fx:[[0.15,'wind',{c:0xb04dff,len:6}],[0.45,'ring',{c:0xb04dff,r:1.2,z:5,y:1.2}]]},
   {k:'2',n:'Ledger Wall',d:'Raise the ledger for 3 s: every projectile from the front is blocked, and quills and bolts are sent back.',cd:12,clip:'guard',fx:[[0.15,'wall',{c:0xb04dff,w:2.6,h:2.4,z:1.4,ghost:1,dur:3}],[0.2,'scriptRing',{c:0xd9b8ff,r:1.4}]]},
   {k:'3',n:'Strike from the Rolls',d:'A shield slam in a 4 m cone that stuns for 1 s. Marked enemies are stunned for twice as long.',cd:10,clip:'slam',fx:[[0.45,'ring',{c:0xb04dff,r:4,z:2}],[0.5,'burst',{c:0xd9b8ff}]]},
   {k:'4',n:'Census Call',d:'Call the roll: every enemy within 9 m must attack you for 2.5 s, and you take 30% less damage while it lasts.',cd:13,clip:'call',fx:[[0.2,'ring',{c:0xb04dff,r:9,y:.3}],[0.3,'scriptRing',{c:0xd9b8ff,r:2}]]},
   {k:'E',n:'Rewrite the Count',d:'Rewrite a line of the ledger: you and allies within 6 m are cleansed of slows, roots and stuns, and heal 12% max health.',cd:16,clip:'write',fx:[[0.2,'scriptRing',{c:0xd9b8ff,r:1.6}],[0.5,'ring',{c:0xffd27a,r:6,y:.3}]]},
   {k:'F',n:'The Uncounted March',d:'Ultimate. A phalanx of violet script-soldiers, everyone the ledger left out, marches 14 m forward with him, pushing enemies and dealing heavy damage.',cd:60,clip:'march',fx:[[0.1,'wall',{c:0xb04dff,w:5,h:2.2,z:1.5,glow:1,move:12}],[0.3,'wall',{c:0xd9b8ff,w:5,h:2.2,z:1.5,glow:1,move:12}],[0.5,'wall',{c:0xb04dff,w:5,h:2.2,z:1.5,glow:1,move:12}]]}],
  anims:['Idle: spear upright, shield on the arm, the ledger’s lines still moving','March: measured steps, shield first','Lunge: a long, straight thrust','Write: tucks the spear and writes in the air with the quill'],
  clips:['idle','run','march','combo','lunge','guard','slam','call','write','death'],
  emotes:[['Salute','salute','A Legion salute with the spear'],['Adjust Spectacles','point','Pushes up his spectacles and checks the count'],['Strike a Line','write','Strikes a name off the ledger, then writes it back in']]}];
return{BOOK,PREFACE,WARRIOR,SPIRITS,DRAGONS,ENEMIES,BOSSES,CH,NPCS,KIT,LEVELS,STORY,LORE5,DOCTRINE,ART,CHAMPS}})();

/* ---- nova: orbit.js ---- */

// NOVA • Orbit — world coordinates, right handed, +Y up, quaternions xyzw
(function(root){
'use strict'
const palettes={
 Sun:'ff451c ffaa19 fff7ae',Aurora:'2364ff 18edff c9ffff',Rose:'c00b54 ff3784 ffd9eb',Void:'5522e0 b054ff ffc6ff',Mint:'038578 23ffbb d2ffce',Iris:'3933cf 6185ff 96fbff',Solar:'db670d ffc849 fffff0',Venom:'307309 a9ed1c f9ffaf',Blood:'910827 ff2b17 ffa57b',Dream:'7827dc ff5fb7 fff9c9',Pearl:'3284be 85ecff ffffff',Ember:'ad1e18 ff5e00 ffd35c'
};
const groups=['Cosmos','Projectiles','Wards','Elements','Impacts']
const catalog=[
 ['Event Horizon','Sun',5],['Spiral Galaxy','Iris',6],['Nebula Eye','Void',4],['Warp Jump','Pearl',1.8,1],
 ['Solar Comet','Ember',2],['Helix Drive','Aurora',2.5],['Frost Needle','Pearl',2],['Star Swarm','Dream',3],
 ['Tesla Orb','Iris',2],['Aegis','Aurora',5],['Sun Covenant','Solar',6],['Summoning Pool','Void',4],
 ['Phoenix Heart','Sun',2.5],['Ember Cyclone','Ember',3],['Winter Crown','Pearl',2.4,1],['Crown Break','Solar',1.35,1],
 ['Fault Line','Ember',1.3,1]
].map(([name,palette,duration,once],i)=>({i,name,id:name.toLowerCase().replace(' ','-'),group:groups[i>>2],palette,duration,loop:!once,poster:i===16?.31:once?.38:.125}))
for(const item of [
 {
  "i": 17,
  "name": "Cathedral Gate",
  "id": "cathedral-gate",
  "group": "Gates & glyphs",
  "palette": "Solar",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 18,
  "name": "Rift Zipper",
  "id": "rift-zipper",
  "group": "Gates & glyphs",
  "palette": "Void",
  "duration": 1.9,
  "loop": false,
  "poster": 0.44,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 19,
  "name": "Iris Lock",
  "id": "iris-lock",
  "group": "Gates & glyphs",
  "palette": "Aurora",
  "duration": 3.5,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 20,
  "name": "Mirror Well",
  "id": "mirror-well",
  "group": "Gates & glyphs",
  "palette": "Dream",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 21,
  "name": "Hourglass Seal",
  "id": "hourglass-seal",
  "group": "Gates & glyphs",
  "palette": "Sun",
  "duration": 5.0,
  "loop": true,
  "poster": 0.037,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 22,
  "name": "Teleport Column",
  "id": "teleport-column",
  "group": "Gates & glyphs",
  "palette": "Iris",
  "duration": 1.8,
  "loop": false,
  "poster": 0.46
 },
 {
  "i": 23,
  "name": "Runic Stair",
  "id": "runic-stair",
  "group": "Gates & glyphs",
  "palette": "Pearl",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 24,
  "name": "Chain Portal",
  "id": "chain-portal",
  "group": "Gates & glyphs",
  "palette": "Blood",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 25,
  "name": "Triangle Cascade",
  "id": "triangle-cascade",
  "group": "Gates & glyphs",
  "palette": "Mint",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 26,
  "name": "Star Key",
  "id": "star-key",
  "group": "Gates & glyphs",
  "palette": "Solar",
  "duration": 2.3,
  "loop": false,
  "poster": 0.55,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 27,
  "name": "Flame Jet",
  "id": "flame-jet",
  "group": "Elemental forces",
  "palette": "Ember",
  "duration": 1.7,
  "loop": false,
  "poster": 0.41,
  "yaw": 0.26,
  "pitch": 0.8
 },
 {
  "i": 28,
  "name": "Magma Caldera",
  "id": "magma-caldera",
  "group": "Elemental forces",
  "palette": "Sun",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 29,
  "name": "Ball Lightning",
  "id": "ball-lightning",
  "group": "Elemental forces",
  "palette": "Aurora",
  "duration": 2.6,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 30,
  "name": "Thunder Fork",
  "id": "thunder-fork",
  "group": "Elemental forces",
  "palette": "Iris",
  "duration": 1.2,
  "loop": false,
  "poster": 0.34
 },
 {
  "i": 31,
  "name": "Ice Spire",
  "id": "ice-spire",
  "group": "Elemental forces",
  "palette": "Pearl",
  "duration": 1.8,
  "loop": false,
  "poster": 0.51
 },
 {
  "i": 32,
  "name": "Crystal Blizzard",
  "id": "crystal-blizzard",
  "group": "Elemental forces",
  "palette": "Aurora",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 33,
  "name": "Stone Leviathan",
  "id": "stone-leviathan",
  "group": "Elemental forces",
  "palette": "Solar",
  "duration": 3.2,
  "loop": false,
  "poster": 0.52
 },
 {
  "i": 34,
  "name": "Toxic Fumes",
  "id": "toxic-fumes",
  "group": "Elemental forces",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 35,
  "name": "Solar Flare",
  "id": "solar-flare",
  "group": "Elemental forces",
  "palette": "Sun",
  "duration": 1.9,
  "loop": false,
  "poster": 0.35
 },
 {
  "i": 36,
  "name": "Plasma Whip",
  "id": "plasma-whip",
  "group": "Elemental forces",
  "palette": "Rose",
  "duration": 2.2,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 37,
  "name": "Splash Crown",
  "id": "splash-crown",
  "group": "Tides & weather",
  "palette": "Aurora",
  "duration": 1.45,
  "loop": false,
  "poster": 0.36,
  "pitch": 0.72
 },
 {
  "i": 38,
  "name": "Maelstrom",
  "id": "maelstrom",
  "group": "Tides & weather",
  "palette": "Iris",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 39,
  "name": "Thundercloud",
  "id": "thundercloud",
  "group": "Tides & weather",
  "palette": "Void",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 40,
  "name": "Falling Rain",
  "id": "falling-rain",
  "group": "Tides & weather",
  "palette": "Pearl",
  "duration": 2.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 41,
  "name": "Fountain Veil",
  "id": "fountain-veil",
  "group": "Tides & weather",
  "palette": "Aurora",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 42,
  "name": "Ocean Break",
  "id": "ocean-break",
  "group": "Tides & weather",
  "palette": "Mint",
  "duration": 2.2,
  "loop": false,
  "poster": 0.48,
  "yaw": -0.58
 },
 {
  "i": 43,
  "name": "Aurora Curtain",
  "id": "aurora-curtain",
  "group": "Tides & weather",
  "palette": "Mint",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 44,
  "name": "Snow Globe",
  "id": "snow-globe",
  "group": "Tides & weather",
  "palette": "Pearl",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 45,
  "name": "Sand Devil",
  "id": "sand-devil",
  "group": "Tides & weather",
  "palette": "Solar",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 46,
  "name": "Bubble Jet",
  "id": "bubble-jet",
  "group": "Tides & weather",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 47,
  "name": "Lotus Awakening",
  "id": "lotus-awakening",
  "group": "Living magic",
  "palette": "Rose",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 1.01,
  "yaw": 0.21
 },
 {
  "i": 48,
  "name": "Monarch",
  "id": "monarch",
  "group": "Living magic",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 49,
  "name": "Ghost Jelly",
  "id": "ghost-jelly",
  "group": "Living magic",
  "palette": "Aurora",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 50,
  "name": "Spirit Tree",
  "id": "spirit-tree",
  "group": "Living magic",
  "palette": "Mint",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 51,
  "name": "Ivy Ascent",
  "id": "ivy-ascent",
  "group": "Living magic",
  "palette": "Venom",
  "duration": 2.4,
  "loop": false,
  "poster": 0.62
 },
 {
  "i": 52,
  "name": "Dandelion Wish",
  "id": "dandelion-wish",
  "group": "Living magic",
  "palette": "Solar",
  "duration": 3.0,
  "loop": false,
  "poster": 0.49
 },
 {
  "i": 53,
  "name": "Manta Spirit",
  "id": "manta-spirit",
  "group": "Living magic",
  "palette": "Iris",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 1.01,
  "yaw": 0.21
 },
 {
  "i": 54,
  "name": "Firefly Lantern",
  "id": "firefly-lantern",
  "group": "Living magic",
  "palette": "Sun",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 55,
  "name": "Petal Storm",
  "id": "petal-storm",
  "group": "Living magic",
  "palette": "Rose",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 56,
  "name": "Koi Dance",
  "id": "koi-dance",
  "group": "Living magic",
  "palette": "Ember",
  "duration": 5.0,
  "loop": true,
  "poster": 0.056,
  "pitch": 1.01,
  "yaw": 0.21
 },
 {
  "i": 57,
  "name": "Crescent Sweep",
  "id": "crescent-sweep",
  "group": "Trails & strikes",
  "palette": "Pearl",
  "duration": 1.0,
  "loop": false,
  "poster": 0.41,
  "pitch": 0.72
 },
 {
  "i": 58,
  "name": "Triple Rend",
  "id": "triple-rend",
  "group": "Trails & strikes",
  "palette": "Blood",
  "duration": 1.1,
  "loop": false,
  "poster": 0.48
 },
 {
  "i": 59,
  "name": "Spiral Dash",
  "id": "spiral-dash",
  "group": "Trails & strikes",
  "palette": "Aurora",
  "duration": 1.45,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 60,
  "name": "Blink Echo",
  "id": "blink-echo",
  "group": "Trails & strikes",
  "palette": "Void",
  "duration": 1.2,
  "loop": false,
  "poster": 0.49
 },
 {
  "i": 61,
  "name": "Ribbon Waltz",
  "id": "ribbon-waltz",
  "group": "Trails & strikes",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 62,
  "name": "Drill Rush",
  "id": "drill-rush",
  "group": "Trails & strikes",
  "palette": "Solar",
  "duration": 2.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 63,
  "name": "Ricochet",
  "id": "ricochet",
  "group": "Trails & strikes",
  "palette": "Mint",
  "duration": 2.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 64,
  "name": "Scissor Arc",
  "id": "scissor-arc",
  "group": "Trails & strikes",
  "palette": "Rose",
  "duration": 1.25,
  "loop": false,
  "poster": 0.45,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 65,
  "name": "Serpent Trail",
  "id": "serpent-trail",
  "group": "Trails & strikes",
  "palette": "Venom",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 66,
  "name": "Meteor Dive",
  "id": "meteor-dive",
  "group": "Trails & strikes",
  "palette": "Ember",
  "duration": 1.7,
  "loop": false,
  "poster": 0.68
 },
 {
  "i": 67,
  "name": "Seraph Halo",
  "id": "seraph-halo",
  "group": "Blessings & curses",
  "palette": "Solar",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 68,
  "name": "Revive Beacon",
  "id": "revive-beacon",
  "group": "Blessings & curses",
  "palette": "Mint",
  "duration": 2.4,
  "loop": false,
  "poster": 0.49
 },
 {
  "i": 69,
  "name": "Frost Prison",
  "id": "frost-prison",
  "group": "Blessings & curses",
  "palette": "Pearl",
  "duration": 3.0,
  "loop": false,
  "poster": 0.48
 },
 {
  "i": 70,
  "name": "Thorn Guard",
  "id": "thorn-guard",
  "group": "Blessings & curses",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 71,
  "name": "Soul Link",
  "id": "soul-link",
  "group": "Blessings & curses",
  "palette": "Dream",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 72,
  "name": "Radiant Mantle",
  "id": "radiant-mantle",
  "group": "Blessings & curses",
  "palette": "Solar",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 73,
  "name": "Hex Cage",
  "id": "hex-cage",
  "group": "Blessings & curses",
  "palette": "Void",
  "duration": 3.6,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 74,
  "name": "Life Pulse",
  "id": "life-pulse",
  "group": "Blessings & curses",
  "palette": "Mint",
  "duration": 1.6,
  "loop": false,
  "poster": 0.48,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 75,
  "name": "Doom Mark",
  "id": "doom-mark",
  "group": "Blessings & curses",
  "palette": "Blood",
  "duration": 2.8,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 76,
  "name": "Mana Harvest",
  "id": "mana-harvest",
  "group": "Blessings & curses",
  "palette": "Iris",
  "duration": 2.0,
  "loop": false,
  "poster": 0.55
 },
 {
  "i": 77,
  "name": "Obsidian Shatter",
  "id": "obsidian-shatter",
  "group": "Fractures & bursts",
  "palette": "Ember",
  "duration": 1.7,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 78,
  "name": "Seismic Steps",
  "id": "seismic-steps",
  "group": "Fractures & bursts",
  "palette": "Sun",
  "duration": 2.1,
  "loop": false,
  "poster": 0.57,
  "pitch": 0.72
 },
 {
  "i": 79,
  "name": "Prism Detonation",
  "id": "prism-detonation",
  "group": "Fractures & bursts",
  "palette": "Dream",
  "duration": 1.5,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 80,
  "name": "Gravity Implosion",
  "id": "gravity-implosion",
  "group": "Fractures & bursts",
  "palette": "Void",
  "duration": 1.65,
  "loop": false,
  "poster": 0.34
 },
 {
  "i": 81,
  "name": "Thunder Drum",
  "id": "thunder-drum",
  "group": "Fractures & bursts",
  "palette": "Aurora",
  "duration": 1.4,
  "loop": false,
  "poster": 0.46,
  "pitch": 0.72
 },
 {
  "i": 82,
  "name": "Shard Mine",
  "id": "shard-mine",
  "group": "Fractures & bursts",
  "palette": "Pearl",
  "duration": 1.7,
  "loop": false,
  "poster": 0.43
 },
 {
  "i": 83,
  "name": "Cinderfall",
  "id": "cinderfall",
  "group": "Fractures & bursts",
  "palette": "Ember",
  "duration": 2.3,
  "loop": false,
  "poster": 0.55
 },
 {
  "i": 84,
  "name": "Blossom Burst",
  "id": "blossom-burst",
  "group": "Fractures & bursts",
  "palette": "Rose",
  "duration": 1.7,
  "loop": false,
  "poster": 0.42
 },
 {
  "i": 85,
  "name": "Ground Split",
  "id": "ground-split",
  "group": "Fractures & bursts",
  "palette": "Solar",
  "duration": 1.9,
  "loop": false,
  "poster": 0.53,
  "pitch": 0.72
 },
 {
  "i": 86,
  "name": "Firework Bloom",
  "id": "firework-bloom",
  "group": "Fractures & bursts",
  "palette": "Sun",
  "duration": 2.3,
  "loop": false,
  "poster": 0.46
 },
 {
  "i": 87,
  "name": "Clockwork Heart",
  "id": "clockwork-heart",
  "group": "Machines & signals",
  "palette": "Solar",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 88,
  "name": "Scan Lattice",
  "id": "scan-lattice",
  "group": "Machines & signals",
  "palette": "Mint",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 89,
  "name": "Pulse Reactor",
  "id": "pulse-reactor",
  "group": "Machines & signals",
  "palette": "Aurora",
  "duration": 3.2,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 90,
  "name": "Data Tornado",
  "id": "data-tornado",
  "group": "Machines & signals",
  "palette": "Iris",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 91,
  "name": "Piston Array",
  "id": "piston-array",
  "group": "Machines & signals",
  "palette": "Ember",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 92,
  "name": "Drone Swarm",
  "id": "drone-swarm",
  "group": "Machines & signals",
  "palette": "Pearl",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 93,
  "name": "Signal Dish",
  "id": "signal-dish",
  "group": "Machines & signals",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 94,
  "name": "Phase Assembly",
  "id": "phase-assembly",
  "group": "Machines & signals",
  "palette": "Dream",
  "duration": 2.6,
  "loop": false,
  "poster": 0.59
 },
 {
  "i": 95,
  "name": "Orrery Drive",
  "id": "orrery-drive",
  "group": "Machines & signals",
  "palette": "Sun",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 96,
  "name": "Hologram Grid",
  "id": "hologram-grid",
  "group": "Machines & signals",
  "palette": "Aurora",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 97,
  "name": "Binary Suns",
  "id": "binary-suns",
  "group": "Deep space",
  "palette": "Sun",
  "duration": 5.0,
  "loop": true,
  "poster": 0.032,
  "pitch": 0.72
 },
 {
  "i": 98,
  "name": "Pulsar Jets",
  "id": "pulsar-jets",
  "group": "Deep space",
  "palette": "Iris",
  "duration": 3.5,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 99,
  "name": "Ringworld",
  "id": "ringworld",
  "group": "Deep space",
  "palette": "Aurora",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 100,
  "name": "Comet Belt",
  "id": "comet-belt",
  "group": "Deep space",
  "palette": "Ember",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "pitch": 0.72
 },
 {
  "i": 101,
  "name": "Quasar Bloom",
  "id": "quasar-bloom",
  "group": "Deep space",
  "palette": "Void",
  "duration": 2.2,
  "loop": false,
  "poster": 0.43
 },
 {
  "i": 102,
  "name": "Eclipse Transit",
  "id": "eclipse-transit",
  "group": "Deep space",
  "palette": "Rose",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 103,
  "name": "Star Nursery",
  "id": "star-nursery",
  "group": "Deep space",
  "palette": "Dream",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 104,
  "name": "Lunar Phases",
  "id": "lunar-phases",
  "group": "Deep space",
  "palette": "Pearl",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 105,
  "name": "Wormhole Dive",
  "id": "wormhole-dive",
  "group": "Deep space",
  "palette": "Mint",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.23,
  "pitch": 0.24
 },
 {
  "i": 106,
  "name": "Gravity Lens",
  "id": "gravity-lens",
  "group": "Deep space",
  "palette": "Solar",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 107,
  "name": "Bass Cathedral",
  "id": "bass-cathedral",
  "group": "Light & sound",
  "palette": "Iris",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 108,
  "name": "Chime Rain",
  "id": "chime-rain",
  "group": "Light & sound",
  "palette": "Pearl",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 109,
  "name": "Trefoil Current",
  "id": "trefoil-current",
  "group": "Light & sound",
  "palette": "Mint",
  "duration": 5.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 110,
  "name": "Infinity Loop",
  "id": "infinity-loop",
  "group": "Light & sound",
  "palette": "Dream",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 111,
  "name": "Prism Split",
  "id": "prism-split",
  "group": "Light & sound",
  "palette": "Aurora",
  "duration": 3.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 112,
  "name": "Pendulum Choir",
  "id": "pendulum-choir",
  "group": "Light & sound",
  "palette": "Solar",
  "duration": 6.0,
  "loop": true,
  "poster": 0.17,
  "yaw": 0.18,
  "pitch": 0.19
 },
 {
  "i": 113,
  "name": "Bloom Matrix",
  "id": "bloom-matrix",
  "group": "Light & sound",
  "palette": "Rose",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 114,
  "name": "DNA Current",
  "id": "dna-current",
  "group": "Light & sound",
  "palette": "Venom",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 115,
  "name": "Resonant Shell",
  "id": "resonant-shell",
  "group": "Light & sound",
  "palette": "Void",
  "duration": 4.0,
  "loop": true,
  "poster": 0.17
 },
 {
  "i": 116,
  "name": "Spectrum Finale",
  "id": "spectrum-finale",
  "group": "Light & sound",
  "palette": "Sun",
  "duration": 2.4,
  "loop": false,
  "poster": 0.56
 }
]){catalog.push(item);if(!groups.includes(item.group))groups.push(item.group)}
const {cos,sin,sqrt,hypot,PI,min,max,abs,pow,floor,round}=Math,T=PI*2,O=[0,0,0],I=[0,0,0,1],X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>a.map(x=>x*s),mix=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t),
 dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u],unit=a=>mul(a,1/(hypot(...a)||1)),around=(a,r=1,h=0)=>[r*cos(a),h,r*sin(a)],
 clamp=x=>min(1,max(0,x)),fr=x=>x-floor(x),ease=x=>1-(1-clamp(x))**3,
 Q=(axis,a)=>[...mul(unit(axis),sin(a/2)),cos(a/2)],qx=a=>Q(X,a),qy=a=>Q(Y,a),qz=a=>Q(Z,a)
function prod([a,b,c,d],[x,y,z,w]){return [a*w+d*x+b*z-c*y,b*w+d*y+c*x-a*z,c*w+d*z+a*y-b*x,d*w-a*x-b*y-c*z]}
function orient(v){let n=unit(v);return n[1]<-.99999?qx(PI):unit([n[2],0,-n[0],1+n[1]])}
function rot(v,q){return add(v,mul(cross(q,add(cross(q,v),mul(v,q[3]))),2))}
function pose(p=O,s=1,q=I){return [p,(Array.isArray(s)?s:[s,s,s]).map(x=>max(.00001,x)),q]}
function mesh(){return {pos:[],col:[],idx:[]}}
function vertex(g,p,c){g.pos.push(...p);g.col.push(...c.map(v=>clamp(v)));return g.pos.length/3-1}
function strip(g,j,k,n){for(let m=0;m<n;m++){let a=j+m,b=j+(m+1)%n,c=k+m,d=k+(m+1)%n;g.idx.push(a,b,c,c,b,d)}}
function tube(g,fn,w,col,count=48,N=5){
 let pts=Array.from({length:count+1},(_,k)=>fn(k/count)),v
 for(let k=0;k<=count;k++){
  const t=k/count,h=unit(sub(pts[min(count,k+1)],pts[max(0,k-1)]))
  if(!v||abs(dot(h,v))>.99)v=abs(h[1])<.9?Y:X
  const b=unit(cross(h,v));v=cross(b,h)
  let r=max(.0001,typeof w==='function'?w(t):w),c=typeof col==='function'?col(t):col,off=g.pos.length/3
  for(let m=0;m<N;m++){let a=T*m/N;vertex(g,add(pts[k],add(mul(v,r*cos(a)),mul(b,r*sin(a)))),mul(c,.84+.16*cos(a)))}
  if(k)strip(g,off-N,off,N)
 }
 return g
}
function jewel(low,high,N=5,shape=[[-1,0],[.24,1],[1,0]]){
 let g=mesh()
 for(let [j,[y,r]] of shape.entries()){
  let c=mix(low,high,(y+1)*.5),off=g.pos.length/3
  if(r===0){
   vertex(g,[0,y,0],c)
   if(j)for(let k=0;k<N;k++)g.idx.push(off-N+k,off-N+(k+1)%N,off)
  }else{
   for(let k=0;k<N;k++)vertex(g,around(T*k/N,r,y),mul(c,k%2?.72:1))
   if(shape[j-1][1]===0)for(let k=0;k<N;k++)g.idx.push(off-1,off+(k+1)%N,off+k)
   else strip(g,off-N,off,N)
  }
 }
 return g
}
function ball(a,b,N=14){return jewel(a,b,N,Array.from({length:11},(_,j)=>[-cos(PI*j/10),j===10?0:sin(PI*j/10)]))}
function color(s){return [0,2,4].map(k=>parseInt(s.slice(k,k+2),16)/255)}
function create(index,palette){
 const item=catalog[index],i=item.i,theme=palette||item.palette,[A,B,H]=palettes[theme].split(' ').map(color),white=[1,1,1],black=[.016,.013,.053],nodes=[],geos=[],steps=max(42,round(item.duration*24))
 let seed=71837+i*441,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function part(name,g,fn){
  if(!geos.includes(g))geos.push(g)
  let keys=[],n=steps
  for(let j=0;j<=n;j++){
   let t=j/n,k=fn(t,t*T)
   if(j&&dot(k[2],keys[j-1][2])<0)k[2]=mul(k[2],-1)
   keys.push(k)
  }
  // Collapse fast-recycling motes across the reset so they never streak backward.
  if(item.loop)for(let j=1;j<keys.length;j++){
   if(hypot(...sub(keys[j][0],keys[j-1][0]))>1.65){
    keys[j-1][1]=[.00001,.00001,.00001];keys[j][1]=[.00001,.00001,.00001]
    if(j===1||j===keys.length-1){keys[0][1]=[.00001,.00001,.00001];keys[keys.length-1][1]=[.00001,.00001,.00001]}
   }
  }
  nodes.push({name:name+' '+(nodes.length+1),g,keys})
 }
 const gem=jewel(A,H),spark=jewel(B,white,4),snow=jewel(mul(A,.38),H,6,[[-1,0],[-.85,.68],[.23,1],[1,0]]),bead=ball(B,white,8)
 const ring=(r,w,c)=>tube(mesh(),u=>around(u*T,r),w,c,72)
 function nucleus(r){
  part('Heart',ball(A,H),(_,q)=>pose(O,r*(1+.08*sin(2*q)),qy(q)))
  for(let j=0;j<3;j++)part('Corona',ring(r*1.24,.018,j===1?H:A),(_,q)=>pose(O,1,prod(qy(q),qx(j*PI/3+q))))
 }
 function dust(n,r,h,inner=.48){
  for(let j=0;j<n;j++){
   let b=rnd()*T,l=r*(inner+rnd()*(1-inner)),y=(rnd()-.5)*h,s=.011+.023*rnd(),v=j%2?-1:1
   part('Stardust',j%3?gem:spark,(_,q)=>pose(around(b+v*q,l,y+.06*sin(2*q+b)),mul([1,j%4?1.65:3.4,1],s*(.73+.27*sin(q*3+b))),qy(-q)))
  }
 }
 function rayset(n,r,pulse){
  const g=jewel(A,H,4)
  for(let j=0;j<n;j++){
   let a=rnd()*T,b=2*rnd()-1,d=around(a,sqrt(1-b*b),b),w=.012+.038*rnd(),l=r*(.55+.45*rnd()),shift=rnd()*.14,quat=orient(d)
   part('Spark',j%2?g:spark,(t,q)=>{
    let u=clamp((t-shift)/(1-shift)),k=sin(PI*u)**.6,dist=pulse?ease(u)*l:l*(1-u)**2
    return pose(mul(d,dist),[k*w,k*(.12+w*4),w*k],quat)
   })
  }
 }
 if(i===0){
  part('Singularity',ball(black,black,28),()=>pose(O,.81))
  for(let j=0;j<4;j++)part('Photon ring',ring(.84+.022*j,j===0?.022:.009,j%2?A:H),(_,q)=>pose(O,1,prod(qy(q),qx(1.55+.16*j))))
  for(let j=0;j<18;j++){
   let g=mesh(),r=.86+rnd()*1.07,a=rnd()*T,h=rnd()*.22-.11,b=rnd()*3+2
   tube(g,u=>around(a+u*b,r+.07*sin(5*u),h+.085*sin(a+6*u)),u=>.035*sin(PI*u)**.68,u=>mix(A,j%3===0?H:B,u),45)
   part('Accretion',g,(_,q)=>pose(O,1,prod(qz(.16),qy(q*(j%3+1)))))
  }
  dust(65,2.02,.45,.59)
 }else if(i===1){
  nucleus(.24)
  for(let j=0;j<5;j++){
   let fn=u=>around(j*T/5+u*4.52,.12+u*1.78,.15*sin(5*u+j)),g=tube(mesh(),fn,u=>.037*sin(PI*u),u=>mix(H,A,u),60)
   part('Spiral',g,(_,q)=>pose(O,1,qy(q)))
   for(let k=0;k<28;k++){
    let u=rnd(),p=add(fn(u),[rnd()*.33-.16,rnd()*.25-.125,rnd()*.33-.165]),s=.01+rnd()*.043
    part('Sun',k%4?gem:spark,(_,q)=>pose(rot(p,qy(q)),s*(1+.5*sin(q*3+u*27)),qy(q)))
   }
  }
  dust(45,2,.38)
 }else if(i===2){
  part('Eye',ball(black,A,24),(_,q)=>pose(O,.65,qy(q)))
  part('Slit',jewel(B,white),(_,q)=>pose([.18*sin(q),0,.64],[.11,.51,.1],qz(.18*sin(2*q))))
  for(let k of [-1,1])for(let j=0;j<7;j++){
   let g=tube(mesh(),u=>[3.65*(u-.5),k*sin(u*PI)*(.65+.068*j),.59*cos(PI*2*u+j*.85)],u=>.025*sin(u*PI),u=>mix(A,j%3?B:H,sin(PI*u)),54)
   part('Lid',g,(_,q)=>pose(O,[1,.92+.1*sin(2*q+j*.3),1],qx(.23*sin(q+j))))
  }
  for(let j=0;j<3;j++)part('Iris',ring(.69+j*.09,.013,j%2?A:H),(_,q)=>pose(O,1,prod(qx(1.57),qz(q+j*1.05))))
  dust(55,1.82,1.46)
 }else if(i===3){
  rayset(93,2.25,false)
  part('Flash',ball(A,H),t=>pose(O,.73*sin(PI*t)**6))
  for(let j=0;j<6;j++)part('Shock',ring(1,.018,j%2?H:B),t=>{let f=clamp((t-.31-j*.039)*1.75);return pose(O,2*sin(PI*f)**.75,prod(qx(j*.46),qz(t*3)))})
 }else if(i>=4&&i<=7){
  let head=[1.04,0,0]
  if(i!==7)part('Core',ball(A,H),(_,q)=>pose(head,i===6?[.48,.099,.099]:.252+.025*sin(4*q),qx(q*2)))
  if(i===6)for(let j=0;j<6;j++){
   let v=around(j*T/6,.19)
   part('Ice prism',snow,(_,q)=>pose(rot([.46,v[0],v[2]],qx(q)),[.095,1.14,.095],prod(qx(q),qz(-PI/2))))
  }
  const count=[13,3,6,6][i-4]
  for(let j=0;j<count;j++){
   let a=T*j/count,l=i===4?1.42+rnd()*1.66:2.78,b=i===7?.56:i===6?.20:i===4?.37:.48
   function trail(f){
    const k=a+f*(i===5?14:i===4?6:4.2),r=b*(i===7?(.92+.27*sin(f*5)):sin(PI*f)**.67)
    return [1.04-l*f+(i===7?.39*sin(a*3.5):0),r*cos(k),r*sin(k)]
   }
   let g=tube(mesh(),trail,u=>.056*(1-u)**.72,u=>mix(j%2?H:B,A,u),65)
   let angle=q=>qx(q*(i===4?1+j%2:2))
   part('Stream',g,(_,q)=>pose(O,1,angle(q)))
   if(i===7)part('Satellite',bead,(_,q)=>pose(rot(trail(0),angle(q)),.123))
  }
  if(i!==7)for(let j=0;j<3;j++)part('Bow',ring(.33+j*.1,.014,j===1?H:A),(_,q)=>pose([.94-.21*j,0,0],1,prod(qx(q+j*2),qz(1.38))))
  for(let j=0;j<44;j++){
   let a=rnd()*T,r=.21+rnd()*.57,phase=rnd(),s=rnd()*.028+.009
   part('Flecks',j%3?spark:gem,(t,q)=>{
    let f=fr(t*2+phase),w=s*sin(PI*f)
    return pose([1.25-f*3,.85*r*cos(a+q),.85*r*sin(a+q)],[w,(i===6?8:4)*w,w],qz(PI/2))
   })
  }
 }else if(i===8){
  nucleus(.47)
  for(let j=0;j<13;j++){
   let h=(j+.5)/6.5-1,d=around(j*2.4,sqrt(1-h*h),h),p=mul(d,1.6)
   let g=mesh(),pts=[mul(d,.33)]
   for(let k=1;k<17;k++)pts.push(add(mul(d,.33+k*.075),[rnd()*.24-.12,rnd()*.24-.12,rnd()*.24-.12]))
   pts.push(p)
   tube(g,u=>pts[round(u*17)],.018,j%3?H:B,17,5)
   for(let k=4;k<15;k+=5)tube(g,u=>add(pts[k],add(mul(d,u*.37),[.21*u,.06*sin(14*u),-.28*u])),.008,B,9,4)
   part('Lightning',g,(_,q)=>pose(O,1,prod(qy(q),Q(d,q*3+j))))
   part('Charge',bead,(_,q)=>pose(rot(p,qy(q)),.06+.042*cos(q*6+j)))
  }
  for(let j=0;j<3;j++)part('Field',ring(1.65,.009,A),(_,q)=>pose(O,1,prod(qy(q),qx(PI*j/3))))
 }else if(i===9){
  // Subdivide an icosahedron. Each facet is an independent beveled shield cell.
  let a=(1+sqrt(5))/2,vs=[]
  for(let x of [-1,1])for(let y of [-a,a])vs.push(unit([0,x,y]),unit([x,y,0]),unit([y,0,x]))
  let face=0
  function tile(v){
   let mid=unit(add(v[0],add(v[1],v[2]))),g=mesh(),points=v.map(x=>mul(mix(mid,x,.94),1.47))
   for(let j=0;j<3;j++)tube(g,u=>mix(points[j],points[(j+1)%3],u),.012,j%2?B:A,1,4)
   let b=vertex(g,mul(mid,1.48),mul(A,.09))
   for(let x of points)vertex(g,x,mul(B,.31))
   g.idx.push(b,b+1,b+2,b,b+2,b+3,b,b+3,b+1)
   let phase=mid[1]*4+mid[0]
   part('Facet',g,(_,q)=>pose(O,1+.09*max(0,sin(2*q+phase))**5,qy(q)))
   face++
  }
  for(let j=0;j<12;j++)for(let k=0;k<j;k++)for(let l=0;l<k;l++){
   let [a,b,d]=[vs[j],vs[k],vs[l]]
   if(min(dot(a,b),dot(a,d),dot(b,d))<.44)continue
   let p=unit(add(a,b)),q=unit(add(b,d)),r=unit(add(d,a))
   for(let v of [[a,p,r],[b,q,p],[d,r,q],[p,q,r]])tile(v)
  }
  for(let j=0;j<3;j++)part('Ward',ring(1.77,.015,H),(_,q)=>pose(O,1,prod(qy(q),qx(.63+j*1.1))))
  dust(39,1.97,1.1,.94)
 }else if(i===10||i===11){
  let pool=i===11,y=pool?-1.03:0
  function base(q){return pool?qy(q):prod(qz(.2),prod(qx(PI*.33),qy(q)))}
  for(let j=0;j<6;j++){
   let g=ring([.52,.56,1.2,1.32,1.61,1.66][j],j%2?.012:.02,j%3?B:H)
   part('Seal',g,(_,q)=>pose([0,y+.055*(j-2),0],1,base(q)))
  }
  let g=mesh()
  for(let j=0;j<36;j++){
   let a=j*T/36
   const p=(u,v)=>around(a+u*.038,1.46+v*.086)
   for(let [l,r] of [[[0,-1],[0,1]],[[0,1],[1,0]],[[0,0],[-1,j%2?1:-1]]])tube(g,u=>mix(p(...l),p(...r),u),.015,H,1,4)
  }
  part('Script',g,(_,q)=>pose([0,y,0],1,base(-q)))
  for(let j=0;j<8;j++){
   let a=j*T/8
   let g=tube(mesh(),u=>mix(around(a,1.24),around(a+3*PI/4,1.24),u),.012,j%2?B:H,1,5)
   part('Octagram',g,(_,q)=>pose([0,y,0],1,base(q)))
   part('Gem',snow,(_,q)=>pose(add([0,y,0],rot(around(a,1.67),base(q))),[.08,.27,.08],prod(base(q),orient(around(a)))))
  }
  if(pool){
   for(let j=0;j<5;j++){
    let g=tube(mesh(),u=>around(j*T/5+u*6,1.14-.92*u,2.48*u-1.04),u=>.03*(1-u),u=>mix(A,H,u))
    part('Invocation',g,(_,q)=>pose(O,1,qy(-q)))
   }
   for(let j=0;j<39;j++){
    let a=j*T/39,r=.4+rnd()*.95,d=rnd()
    part('Offering',spark,(t,q)=>{let f=fr(t*2+d),s=.035*sin(PI*f);return pose(around(a+q,r,2.52*f-1.03),[s,s*4,s])})
   }
   part('Focus',snow,(_,q)=>pose([0,.51+.22*sin(2*q),0],[.24,.57,.24],qy(q*2)))
  }else{
   nucleus(.31)
   for(let j=0;j<4;j++)part('Meridian',ring(.94,.017,j%2?H:B),(_,q)=>pose(O,1,prod(qy(q*2),qx(j*PI/4+q))))
  }
 }else if(i===12||i===13){
  let tornado=i===13
  for(let j=0;j<14;j++){
   let a=T*j/14,R=.42+rnd()*.32,h=tornado?2.94:1.28+rnd()*1.6
   let g=tube(mesh(),u=>around(a+u*(tornado?9:3.1),tornado?.13+R*u*1.91:R*sin(PI*u)**.8,h*u-1.34),u=>tornado?.058*sin(PI*u):.136*(1-u)**.67,u=>mix(j%3?H:B,A,u),50)
   part('Flame',g,(_,q)=>pose([0,.08*sin(q*2+j),0],[1,.96+.073*sin(3*q+j),1],qy(q*(j%3===0?3:2))))
  }
  if(!tornado){
   part('Coal',ball(A,H),(_,q)=>pose([0,-.62,0],[.37,.61+.08*sin(q*3),.37]))
   for(let k of [-1,1])for(let j=0;j<10;j++){
    let f=j/9
    let g=tube(mesh(),u=>[k*(u*(1.86-.85*f)),.32*sin(u*PI)+u*(1.04-1.46*f)-.47,.31*u*sin(f*5)],u=>.078*sin(PI*u),u=>mix(B,j%3?A:H,u),20)
    part('Feather',g,(_,q)=>pose(O,1,qz(k*.22*sin(2*q))))
   }
  }
  for(let j=0;j<61;j++){
   let a=rnd()*T,r=.42+rnd()*.95,d=rnd()
   part('Ember',j%2?gem:spark,(t,q)=>{let f=fr(2*t+d),s=.029*sin(PI*f);return pose(around(a+q*2,tornado?r*(.36+f):r,3.33*f-1.57),[s,s*2.7,s],qz(cos(q+a)*.57))})
  }
 }else if(i===14){
  let shard=jewel(mul(A,.29),B,5,[[-1,0],[-.79,.7],[.37,1],[1,0]])
  for(let j=0;j<23;j++){
   let a=T*j/13,d=around(a,j<13?.88:.34,1),r=.22+rnd()*.13,h=(j<13?.77:1.08)+rnd()*.42,k=rnd()*.23
   part('Crystal',shard,t=>{
    let e=ease((t-k)*4)*(1-clamp((t-.65)*2.86)**2),l=h*e
    return pose(add([0,-1.03,0],mul(unit(d),l*.75)),[r*e,l,r*e],prod(orient(d),qy(a)))
   })
  }
  for(let j=0;j<3;j++)part('Rime',ring(1,.02,j===1?H:B),t=>pose([0,-.96+.15*j,0],(1.97-.2*j)*ease(t*2)*clamp((1-t)*4)))
  rayset(46,2,true)
 }else if(i===16){
  // Fault Line: centered at the floor contact. Y is vertical.
  const decay=t=>1-clamp(t),envelope=t=>ease(25*t)*decay(t)
  const crust=mix(black,A,.36)
  // The front advances while its individual curved segments cool and narrow.
  for(let j=0;j<24;j++){
   let a=j*T/24,half=PI/24,g=mesh()
   tube(g,u=>{let b=(2*u-1)*half;return [cos(b)-1,0,sin(b)]},.0105,u=>mix(B,H,.61*sin(PI*u)),5,5)
   part('Seismic front',g,t=>{
    let r=2.10*ease(t),e=clamp((1-t)*1.48),width=r*e
    return pose(around(a,r,.024),[width,width,r],qy(-a))
   })
  }
  for(let j=0;j<10;j++){
   const a=T*j/10,delay=.012*rnd(),length=1.78+.28*rnd(),g=mesh()
   let pts=Array.from({length:14},(_,k)=>{
    let f=k/13,b=.09*sin(23*f+j)
    return around(b,length*f,.012)
   })
   function vein(v,w){
    for(let k=0;k<v.length-1;k++){
     let f=k/(v.length-1)
     tube(g,u=>mix(v[k],v[k+1],u),u=>w*(1-.85*(k+u)/(v.length-1)),u=>mix(H,B,(k+u)/(v.length-1)),1,4)
     if(k)tube(g,u=>add(v[k],[0,w*(1-f)*(u-.5),0]),w*(1-.83*f),B,1,5)
    }
   }
   vein(pts,.025)
   for(let k of [5,9]){
    let d=pts[k],v=[d],side=(k===5?1:-1)*(j%2?1:-1)
    for(let m=1;m<=4;m++)v.push(add(d,[.095*m,0,side*(m*.079+.042*sin(j+m*4))]))
    vein(v,.012)
   }
   part('Fissure',g,t=>{
    let u=clamp((t-delay)/(1-delay)),r=ease(u),e=1-u
    return pose([0,.015,0],[r,ease(13*u)*e,r*clamp(e*4)],qy(-a))
   })
  }
  // Eruption of hot streaks, fanning out in all azimuths.
  let plume=jewel(white,B,5,[[-1,0],[-.41,1],[.18,.42],[1,0]])
  for(let j=0;j<22;j++){
   let a=j*2.39996,tilt=.12+rnd()*.98,l=.74+rnd()*1.29,d=around(a,sin(tilt),cos(tilt))
   let w=j%3?.043:.102
   part('Rupture',j%2?plume:gem,t=>{
    let r=l*ease(t)*clamp((1-t)*2.3),s=w*ease(t*24)*(1-t)**2
    return pose(mul(d,.52*r),[s,.5*r,s],orient(d))
   })
  }
  // Fractured rock and hot splinters with independent ballistic flight.
  const basalt=jewel(crust,H,4,[[-1,0],[-.54,.78],[.24,1],[1,0]])
  for(let j=0;j<98;j++){
   let start=.106*rnd(),a=rnd()*T,reach=.59+rnd()*1.56,peak=.32+rnd()*1.65
   let life=min(1-start,.36+.48*sqrt(peak/2)+rnd()*.125),s=.037+rnd()**2*.181
   let axis=unit([rnd()-.5,rnd()-.5,rnd()-.5]),spin=(rnd()-.5)*10
   part('Ejecta',j%5===0?basalt:j%3?spark:gem,t=>{
    let f=clamp((t-start)/life),rise=4*peak*f*(1-f)
    let d=around(a,reach*(1.9-1.8*f),4*peak*(1-2*f)),p=around(a,reach*f*(1.9-.9*f),rise+.022)
    let r=s*ease(f*9)*pow(1-f,.86)
    return pose(p,[.34*r,r,.21*r],prod(Q(axis,spin*f),orient(d)))
   })
  }
  // Brief four-point flare and a low streak of heat just above the floor.
  part('Core',ball(H,white,20),t=>{let f=.49*ease(27*t)*(1-t)**4;return pose([0,.34*f+.016,0],[f*1.25,.55*f,f*1.25])})
  for(let j=0;j<4;j++){
   let a=j*PI/2+.17,v=around(a,1,.12)
   part('Flare',plume,t=>{
    let f=1.85*ease(27*t)*(1-t)**4
    return pose(mul(v,f*.48),[f*.18,f*.56,f*.19],orient(v))
   })
  }
  part('Heat',spark,t=>{let k=envelope(t);return pose([0,.047,0],[.041*k,2.26*k,.046*k],qz(PI/2))})
 }else if(i>=17){
  // The expansion uses the same glTF tracks as the original 17 effects.
  const id=i-17, v=id%10, dark=mix(black,A,.29),mid=mix(A,B,.65),soft=mix(B,H,.56),r=rnd,
   each=(n,cb)=>{for(let j=0;j<n;j++)cb(T*j/n,j,j/n)}, arc=(a,l=1,z=0)=>[l*cos(a),l*sin(a),z],
   tilt=(x,y,z)=>prod(qz(z),prod(qy(y),qx(x))),spin=(a,x=0)=>prod(qy(-a),qz(x)),
   U=(p,s,q)=>pose(p,s,q),bell=f=>sin(PI*clamp(f)),env=(t,start=0,end=1)=>bell((t-start)/(end-start))**.64,
   sweep=(t,d=0,len=.65)=>ease((t-d)/len),curve=(fn,w=.02,c=B,n=36)=>tube(mesh(),fn,w,c,n,5),
   line=(g,a,b,w=.018,c=H)=>tube(g,u=>mix(a,b,u),w,c,1,5),
   light=u=>mix(A,H,u),hot=u=>mix(A,H,bell(u)**.7),thin=u=>.03*bell(u),
   sphere=(a,b)=>ball(a,b,12),orb=sphere(A,H),darkOrb=sphere(black,dark),hotOrb=sphere(B,white),
   shard=jewel(A,H,5,[[-1,0],[-.65,.62],[.19,1],[1,0]]),
   rod=jewel(A,H,6,[[-1,0],[-.99,1],[.98,1],[1,0]]),
   chip=jewel(dark,B,5,[[-1,0],[-.66,.78],[.56,1],[1,0]]),
   flake=jewel(B,H,4),plume=jewel(A,H,5,[[-1,0],[.6,1],[1,0]]),
   vec=()=>{let h=r()*2-1;return around(T*r(),sqrt(1-h*h),h)}
  function put(name,g,fn){part(name,g,(t,q)=>{
    const k=fn(t,q)
    if(!item.loop){let e=clamp(t*18)*clamp((1-t)*12);k[1]=k[1].map(x=>max(.00001,e*x))}
    return k
  })}
  function surface(m,n,fn,color){
   let g=mesh()
   for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
    let u=j/m,f=k/n,h=vertex(g,fn(u,f),color(u,f))
    if(j&&k)g.idx.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
   }
   return g
  }
  function combine(g,h,pos=O,s=1,q=I){
   let base=g.pos.length/3
   for(let j=0;j<h.pos.length;j+=3){
    let p=h.pos.slice(j,j+3)
    vertex(g,add(pos,rot(p.map((x,i)=>x*(typeof s==='number'?s:s[i])),q)),h.col.slice(j,j+3))
   }
   for(let x of h.idx)g.idx.push(x+base)
   return g
  }
  function box(c1=dark,c2=B){
   let g=mesh()
   for(let h of [-1,1])for(let j=0;j<4;j++)vertex(g,around((j+.5)*PI/2,Math.SQRT2,h),mul(h===1?c2:c1,j%2?1:.73))
   strip(g,0,4,4);g.idx.push(0,1,2,2,3,0,4,6,5,6,4,7);return g
  }
  const cube=box(),glowbox=box(A,H)
  function hoop(n=6,R=1,w=.019,C=B,star=1){
   let g=mesh()
   each(n,(a,j)=>line(g,around(a,R),around(a+T*star/n,R),w,j%2?C:mix(H,C,.58)))
   return g
  }
  function dial(R,n,solid=false){
   let g=ring(R,.016,B);combine(g,ring(R*.83,.009,H))
   each(n,(a,j)=>{
    let p=(u,z)=>around(a+u*T/n,z*R)
    line(g,p(0,.85),p(0,.98),.012,j%2?H:B)
    if(solid)line(g,p(.17,.94),p(.82,.94),.028,j%3?A:B)
    else {line(g,p(0,.98),p(.23,.9),.009,H);line(g,p(.23,.9),p(.39,.96),.009,B)}
    if(j%4===0)combine(g,gem,p(0,1.03),[.056,.14,.056],orient(around(a)))
   });return g
  }
  function leaf(l=1,w=.2,h=.2,c=B){
   return surface(12,4,(u,f)=>[l*u,h*sin(PI*u)+.16*abs(f-.5)*sin(PI*u),w*(f*2-1)*bell(u)**.83],(u,f)=>mix(mix(dark,c,u),H,(f===.5?.55:.18)*u+.24*bell(u)))
  }
  function particles(N,R,h,mode=0,geo=spark,sz=.04){
   each(N,(a,j)=>{
    let b=r()*T,d=(.36+.64*r())*R,phase=r(),s=sz*(.34+.8*r()),rate=j%3===0?2:1
    put('Mote',geo,(t,q)=>{
     let u=fr(t*rate+phase),w=s*bell(u),p=around(a+q,d,h*sin(q+b))
     if(mode===1||mode===2)p=around(a+.23*sin(q+b),d,(mode===1?1:-1)*h*(2*u-1))
     if(mode===3)p=around(a+q,d*(1-u),h*sin(PI*u))
     return U(p,[w,w*(mode===2?4:1.64),w],qy(q+b))
    })
   })
  }
  function burst(n,R,up=0,start=0,size=.074,gravity=0,g=gem,center=O){
   each(n,(a,j)=>{
    let p=vec(),l=R*(.41+.59*r()),d=start+r()*.136,s=size*(.37+.78*r()),spin=r()*9-4.5,axis=vec()
    if(up)p=around(a,r()*.67+.32,up*(.18+.82*r()))
    put('Scatter',j%4?g:spark,t=>{
     let f=clamp((t-d)/(1-d)),k=s*bell(f)**.62
     let x=add(mul(p,l*ease(f*.92)),[0,gravity*f*f,0])
     return U(add(x,center),[k,k*(2.5-f),k*.7],prod(Q(axis,spin*f),orient(p)))
    })
   })
  }
  function ripple(n,R,y,vertical=false,delay=0){
   each(n,(a,j)=>{
    put('Wave',ring(1,.014,j%2?A:H),t=>{
     let f=clamp((t-delay-.095*j)/(.98-delay-.095*j)),s=R*ease(f)*clamp((1-f)*3.4)
     return U([0,y+j*.079,0],s,vertical?qx(PI/2):I)
    })
   })
  }
  function ribbon(fn,w=.16,c=H,n=44){
   const g=surface(n,3,(u,f)=>add(fn(u),mul([.15*sin(u*PI),1,.5*cos(T*u)],w*(2*f-1)*bell(u)**.66)),(u,f)=>mix(A,c,u*(1-f*.68)))
   return tube(g,fn,u=>.012*bell(u),u=>mix(B,H,u),n,4)
  }
  function bolt(a,b,amount=.17,N=12){
   let g=mesh(),p=a
   for(let j=1;j<=N;j++){
    let v=add(mix(a,b,j/N),mul(vec(),j===N?0:amount*r()))
    line(g,p,v,.023*(1-.56*j/N),j%3?H:B)
    if(j%4===1)line(g,p,add(v,mul(vec(),amount*1.8)),.009,B)
    p=v
   }return g
  }
  function pathDots(n,fn,geo=bead,size=.052){
   each(n,(a,j,k)=>put('Wake',geo,t=>{let f=fr(t+k);return U(fn(f),size*(.28+.72*bell(f)),orient(sub(fn(f+.001),fn(f))))}))
  }
  function heart(rad=.25){put('Light',orb,(t,q)=>U(O,rad*(1+.12*sin(q*2)),qz(q)))}
  function starburst(N,R){
   each(N,(a,j)=>put('Corona',j%3?gem:spark,(t,q)=>U(arc(a+q,R*.62),[.055,R*(.17+.18*(j%2)+.072*sin(3*q+j)),.055],qz(a+q-PI/2))))
  }
  const face=qx(PI/2)
  switch(id){
  // Gates & glyphs
  case 0:{
   put('Vault',dial(1.44,36),(_,q)=>U([0,-.21,0],1,prod(qz(q),face)))
   for(let k of [-1,1]){
    let g=mesh()
    for(let j=0;j<3;j++)tube(g,u=>[k*(1-u**3)*(.84+j*.17),-1.42+u*3.15-j*.11,j*.09],.031,j===1?H:B,28)
    for(let j=0;j<7;j++){let x=k*(j+.5)*.124;line(g,[x,-1.42,0],[x,1.42-.93*(j/7)**2,0],.017,j%2?H:A)}
    put('Gothic arch',g,(_,q)=>U([k*.25*(1-cos(q)),0,0],1,qy(k*.41*sin(q))))
   }
   particles(40,.88,1.41,1);heart()
  }break
  case 1:{
   for(let k of [-1,1]){
    let g=bolt([0,-1.8,0],[0,1.8,0],.23,25)
    put('Tear',g,t=>U([k*.39*env(t),0,0],[env(t),env(t),1],qy(k*t*4)))
    each(22,(a,j)=>put('Seam',j%2?plume:gem,t=>{let f=env(t,.01+j*.012,.78+j*.01);return U([k*.61*f,(j-11)*.145,.2*sin(a*3)], [.062*f,.4*f,.045*f],qz(k*1.21))}))
   }burst(34,1.8)
  }break
  case 2:{
   put('Lens',dial(1.7,40,true),(_,q)=>U(O,1,prod(qz(q),face)))
   each(12,(a,j)=>{
    let g=surface(9,4,(u,f)=>arc(.64*u+.42*f,1.54-1.4*u,.28*u+.094*f),(u,f)=>mix(dark,f===0?H:B,.18+.82*u))
    put('Iris blade',g,(_,q)=>{let b=a+q,k=.74*(1-cos(q));return U(sub(arc(b,1.52),arc(b+k,1.52)),1,qz(b+k))})
   });heart(.19)
  }break
  case 3:{
   for(let k of [-1,1]){
    put('Mirror',dial(1.32,28),(_,q)=>U([0,k*(1+.14*sin(q)),0],1,qy(k*q)))
    each(6,a=>put('Reflection',curve(u=>around(a+u*2,.2+u,k*u),thin,hot),(_,q)=>U(O,1,qy(k*q))))
   }particles(42,1.08,1,0);heart()
  }break
  case 4:{
   for(let k of [-1,1]){
    put('End cap',dial(1.02,24,true),(_,q)=>U(rot([0,1.31*k,0],qz(q)),1,prod(qz(q),qy(q*k))))
    each(12,a=>put('Glass rib',curve(u=>around(a+u*.72,.092+.91*u**1.58,1.31*u*k),.015,light),(_,q)=>U(O,1,qz(q))))
   }
   each(57,(a,j,f)=>put('Sand',flake,(t,q)=>{let u=fr(f+3*t),y=1.2-2.4*u;return U(rot(around(a,.45*y*y,y),qz(q)),.055*bell(u)**.42,qz(q))}))
  }break
  case 5:{
   ripple(3,1.73,-1.23)
   each(24,(a,j)=>put('Transport',j%3?rod:plume,t=>{let e=env(t,j%4*.057,.93);return U(around(a+3*t,1.15*(1-e*.5),.28*e-1.13*(1-e)),[.042*e,e*(1.12+.41*cos(3*a)),.042*e])}))
   put('Lift',dial(1.25,28),t=>U([0,-1.27+2.67*t,0],env(t),qy(t*5)));burst(39,1.52,1)
  }break
  case 6:{
   each(28,(a,j,f)=>put('Step',j%4?cube:glowbox,(t,q)=>{let u=fr(t+f);return U(around(2*T*u,1.01,3*u-1.5),mul([.51,.045,.23],clamp(7*bell(u))),qy(-2*T*u))}))
   put('Spine',curve(u=>around(u*2*T,1.49,3*u-1.5),thin,hot),(_,q)=>U(O,1,qy(q)))
   particles(26,.6,1.53,1)
  }break
  case 7:{
   each(30,(a,j)=>put('Link',ring(1,.151,j%2?B:H),(_,q)=>U(arc(a+q,1.36,.21*sin(a*3+2*q)),[.158,.135,.27],prod(qz(a+q),qx(j%2?.27:1.53)))))
   each(5,a=>put('Lock',curve(u=>arc(a+u*3,.22+u,.38*sin(u*PI)),thin,light),(_,q)=>U(O,1,qz(-q))))
   put('Void',darkOrb,(_,q)=>U(O,.46+.09*sin(q)))
  }break
  case 8:{
   each(10,(a,j,f)=>put('Triad',hoop(3,1,.027,j%2?H:A),(t,q)=>{let u=fr(f+t);return U([0,0,u*3-1.5],.31+1.38*bell(u),prod(qz(a+q),face))}))
   pathDots(28,t=>arc(T*3*t,.57,1.31*sin(T*t)))
  }break
  case 9:{
   put('Cipher',dial(1.58,32),t=>U(O,env(t)**.5,prod(qz(T*t),face)))
   put('Key',hoop(7,1.23,.03,H,3),t=>U(O,env(t),prod(qz(-2*T*t),face)))
   each(7,a=>put('Tooth',snow,t=>U(arc(a,.22+1.5*abs(cos(t*PI)),.4*sin(2*a+T*t)),[.13,.55,.13],qz(a-1.57))))
   burst(39,1.9,0,.43);heart(.36)
  }break
  // Elemental forces
  case 10:{
   each(14,(a,j)=>{
    const l=2.34+r()*.97,g=curve(u=>[u*l-1.62,u*(.45+.27*sin(5*u))*cos(a+u*4),.72*u*sin(a+u*4)],u=>.16*bell(u)**.54,u=>mix(H,j%3?A:B,u))
    put('Flare',g,t=>U([1.64*(env(t)-1),0,0],[env(t),env(t),env(t)],qx(4*t+j%2)))
   })
   each(37,(a,j,f)=>put('Spark',spark,t=>{let u=clamp(t*1.6-f*.58);return U([3.6*u-1.8,.84*u*sin(a),.82*u*cos(a)],mul([.016,.21,.016],bell(u)),qz(PI*.5))}))
  }break
  case 11:{
   each(19,(a,j)=>{
    let l=.48+r()*.54
    put('Basalt',chip,(_,q)=>U(around(a,1.08,-.88),[.43,l+.12*cos(2*q+j),.34],spin(a,-.58)))
   })
   each(44,(a,j,f)=>put('Lava',j%3?gem:bead,(t,q)=>{let u=fr(2*t+17.71*f);return U(around(a,1.56*u,7.9*u*(1-u)-.55),.077*bell(u),qx(q*2))}))
   put('Molten pool',orb,(_,q)=>U([0,-.53,0],[.99,.19+.1*sin(q*3),.99]))
  }break
  case 12:{
   each(7,(a,j)=>{
    let v=vec(),g=bolt(mul(v,-1.27),mul(v,1.27),.48,23)
    put('Discharge',g,(_,q)=>U(O,.96+.18*sin(6*q+j),prod(qy(q),Q(v,q*3))))
    for(let k of [-1,1])put('Pole',gem,(_,q)=>U(rot(mul(v,k*1.27*(.96+.18*sin(6*q+j))),qy(q)),.128,qz(3*q)))
   })
   heart(.34);dust(28,1.66,1.67)
  }break
  case 13:{
   let g=bolt([0,1.85,0],[0,-1.02,0],.34,18)
   each(7,(a,j)=>combine(g,bolt([0,1.2-j*.18,0],around(a,1.22,-1),.18,12)))
   put('Thunder',g,t=>U(O,[.9+.1*cos(64*t),1,1],qy(.11*sin(t*54))))
   ripple(3,1.65,-1);burst(45,1.7,.5,.17,.057,-.86)
  }break
  case 14:{
   put('Monolith',snow,t=>U([0,.44*env(t)-.53,0],[.46,1.7*env(t),.46],qy(t*2)))
   each(8,(a,j)=>put('Satellite',snow,t=>{let y=env(t,.13+j*.02);return U(around(a,.86,-.8+.58*y),[.19,.94*y,.21],spin(a,-.55))}))
   each(3,a=>put('Glint',curve(u=>around(a+u*5,.61,u*2.9-1.31),thin,H),t=>U(O,env(t),qy(6*t))))
  }break
  case 15:{
   each(36,(a,j,f)=>{
    let g=mesh(),d=.5+r()*1.13
    each(6,b=>{line(g,O,around(b),.056,H);for(let s of [-1,1])line(g,around(b,.53),around(b+s*.46,.85),.037,B)})
    put('Snow star',g,(t,q)=>{let u=fr(17.71*f+t);return U(around(a+q,d,3.12*(.5-u)),(.08+.113*bell(u))*bell(u)**.4,tilt(a+q,q,a))})
   });particles(55,1.65,1.6,2,flake,.025)
  }break
  case 16:{
   each(25,(a,j,f)=>{
    let s=.31-.145*f
    put('Spine',chip,t=>{let u=clamp((t-f*.41)*1.7),b=PI*(1-u);return U([1.75*cos(b),2.19*sin(b)-.92,.54*sin(a+5*t)],mul([s,s*1.57,s],env(u)**.56),qz(b))})
    put('Seam',spark,t=>{let u=clamp((t-f*.41)*1.7),b=PI*(1-u);return U([2*cos(b),2.42*sin(b)-.92,.54*sin(a+5*t)],mul([s*.32,s*1.6,s*.42],env(u)),qz(b-1.56))})
   });ripple(2,1.8,-1.12)
  }break
  case 17:{
   each(31,(a,j,f)=>{
    let R=r()*.7+.1,w=r()*.28+.18,b=ball(dark,j%3?B:H,8)
    put('Puff',b,(t,q)=>{let u=fr(t+17.71*f);return U(around(q+a,R*(.35+u),3*u-1.47),w*bell(u)**.67,tilt(a,q,q*2))})
   })
   particles(42,1.45,1.54,1);put('Pool',ring(1,.034,B),(_,q)=>U([0,-1.41,0],1+.1*sin(3*q)))
  }break
  case 18:{
   put('Sun',orb,t=>U(O,.77+.21*sin(T*t*2),qx(t*3)))
   each(18,(a,j)=>{
    let v=.44+r()*.68
    put('Prominence',curve(u=>around(a+u*.93,.75+v*bell(u),.44*cos(u*PI*2+a)),u=>.044*bell(u)**.5,hot),t=>U(O,.53+.58*env(t,.1*(j%3)),prod(qy(t*3),qx(a))))
   });burst(48,2.1,0,.21,.035)
  }break
  case 19:{
   each(38,(a,j,f)=>{
    let fn=q=>[3.4*f-1.7,(.15+f)*sin(q*2-a*1.75),.81*cos(q*2-a*1.75)*f]
    put('Arc bead',j%4?gem:hotOrb,(_,q)=>U(fn(q),[.13-.08*f,.19-.09*f,.107-.055*f],qz(a+q*2)))
   })
   for(let k of [-1,1])put('Arc',curve(u=>[3.4*u-1.7,(.15+u)*sin(-T*u*1.75),u*cos(-T*u*1.75)+k*.13],thin,H,80),(_,q)=>U(O,1,qx(-2*q)))
  }break
  // Tides and weather
  case 20:{
   each(19,(a,j)=>{
    let h=.8+1.18*r(),R=.98+.92*r()
    put('Splash',curve(u=>around(a+.09*sin(PI*u),R*u,h*bell(u)),u=>.11*(1-u)**1.2,light),t=>U([0,-.88,0],[ease(t*1.6),env(t),ease(t*1.6)]))
    put('Droplet',bead,t=>U(around(a,R*t,4*h*t*(1-t)-.88),.078*env(t)))
   });ripple(3,1.92,-.91)
  }break
  case 21:{
   each(11,(a,j)=>put('Current',ribbon(u=>around(a+u*6.1,.12+u*1.64,1.7*sqrt(u)-1.34),.27,j%3?B:H,57),(_,q)=>U(O,1+.05*cos(q*3+j),qy(q*2))))
   each(48,(a,j,f)=>put('Foam',bead,(t,q)=>{let u=fr(17.71*f-t*2);return U(around(q+a,.1+1.7*u,1.63*sqrt(u)-1.18),.047*bell(u))}))
  }break
  case 22:{
   each(14,(a,j)=>{let l=r()*.35+.32;put('Cloud',ball(black,j%3?A:mid,10),(_,q)=>U(around(a,.91,.94+.093*sin(q+a)),[l*1.3,l*.76,l],qy(q)))})
   each(4,(a,j)=>put('Strike',bolt(around(a,.56,.79),around(a,1.07,-1.41),.31,17),(_,q)=>U(O,.52+.48*sin(q*3+a),qy(.15*cos(q*7)))))
   particles(43,1.03,.87,2,flake,.019)
  }break
  case 23:{
   each(58,(a,j,f)=>{
    let P=around(a,sqrt(r())*1.53,-1.19)
    put('Rain',plume,t=>{let u=fr(17.71*f+2*t);return U(add(P,[.53*(u-1),2.74*(1-u),0]),mul([.016,.19,.016],bell(u)**.4),qz(.19))})
    if(j%3===0)put('Ripple',ring(1,.05,B),t=>U(P,.27*env(fr(17.71*f+2*t),0,.43)))
   })
  }break
  case 24:{
   each(12,(a,j)=>{
    let p=u=>around(a+u*.68,1.6*u,2.43*4*u*(1-u)-1.2)
    put('Stream',curve(p,u=>.037+.016*sin(PI*u),u=>mix(A,j%2?H:B,bell(u))),(_,q)=>U(O,[1,.94+.087*sin(q+a),1],qy(q)))
    for(let k=0;k<3;k++)put('Pearl',bead,(t,q)=>U(rot(p(fr(2*t+k/3)),qy(q)),.072*bell(fr(2*t+k/3))))
   });put('Basin',ring(1.7,.024,H),()=>U([0,-1.24,0]))
  }break
  case 25:{
   each(24,(a,j,f)=>{
    let x=f*3.17-1.58,g=curve(u=>[.092*sin(7*u),-cos(u*4.66)*1.11,sin(u*4.66)*.94],u=>.103-.063*u,u=>mix(A,H,u**3))
    put('Breaker',g,t=>U([x,-.33,.29*sin(a+T*t)],env(t)**.6,qx(.27+1.9*t+.14*sin(a*2))))
    const h=r()*.45,w=.04+r()*.058
    put('Spray',bead,t=>{
     const theta=.27+1.9*t+.14*sin(a*2),k=env(t)**.6,P=add([x,-.33,.29*sin(a+T*t)],rot(mul([.06,.058,-.94],k),qx(theta)))
     return U(add(P,[.09*cos(a*6)*k,h*env(t,.29),h*.61*sin(a*7)*k]),w*k)
    })
   })
  }break
  case 26:{
   each(53,(a,j,f)=>{
    let g=curve(u=>[.1*sin(PI*u),u*2-1,0],u=>.057*bell(u)**.6,u=>mix(j%3?B:H,dark,u))
    put('Veil',g,(_,q)=>U([f*3.46-1.73,.31*sin(2*a+q),.83*sin(a*1.63+q)],[1,.91+.37*cos(3*a+2*q),1],qz(.21*sin(a+q))))
   });dust(42,1.77,2.29)
  }break
  case 27:{
   put('Equator',dial(1.19,32,true),(_,q)=>U([0,-1.09,0],1,qy(q)))
   each(8,a=>put('Glass',curve(u=>[1.67*cos(a)*sin(2.28*u),1.67*cos(2.28*u),1.67*sin(a)*sin(2.28*u)],.011,B),(_,q)=>U(O,1,qy(q))))
   each(5,(a,j)=>put('Pine',jewel(dark,H,7,[[-1,0],[-.98,1],[1,0]]),()=>U(around(a,.51,-.41),[.38,.57+j*.042,.38])))
   particles(56,1.09,1.08,2,flake,.022)
  }break
  case 28:{
   each(15,(a,j,f)=>put('Dune',ring(1,.017,j%3?B:A),(_,q)=>U([.31*sin(q+a),f*3-1.44,.28*cos(a+q)],.26+f*.92,qz(.24*cos(a+q)))))
   each(73,(a,j,f)=>put('Grain',chip,(t,q)=>{let u=fr(17.71*f+t);return U(around(a+q*3,.23+1.36*u,u*3-1.43),.094*bell(u),qx(4*q+a))}))
  }break
  case 29:{
   each(19,(a,j,f)=>{
    let R=.24+r()*.99,S=.11+r()*.28,g=ring(1,.029,B)
    combine(g,ring(1,.032,A),O,1,face);combine(g,bead,[.47,.83,.18],.13)
    put('Bubble',g,(t,q)=>{let u=fr(t+17.71*f);return U(around(a+q,R*sqrt(u),3.26*u-1.63),S*bell(u)**.6,tilt(q*2,a,q))})
   });particles(40,.74,1.64,1,flake,.024)
  }break
  // Living magic
  case 30:{
   each(24,(a,j)=>{
    let k=floor(j/8),b=j*2.4
    put('Petal',leaf(1.8-.27*k,.59-.1*k,.31,j%2?H:B),(_,q)=>U([0,-.55+.14*k,0],1,spin(b+q,.53+k*.33+.47*cos(q+k*.78))))
   });particles(32,1.6,.89,1);heart(.32)
  }break
  case 31:{
   for(let k of [-1,1]){
    let g=mesh()
    for(let h=0;h<2;h++){
     let fn=(u,f)=>[k*u*(h?1.1:1.55),u*(h?-1.12:1.13)+(f-.5)*1.15*bell(u)**.68,.12*sin(u*PI)]
     combine(g,surface(16,7,fn,(u,f)=>mix(dark,h?A:B,bell(u)*(.58+.4*bell(f)))))
     each(5,(a,j)=>tube(g,u=>fn(u,j/4),.017,j%2?B:H,18,4))
     combine(g,bead,fn(.68,.48),.112)
    }
    put('Wing',g,(_,q)=>U([0,.21*sin(2*q),0],1,qy(k*.94*sin(3*q))))
   }
   put('Body',gem,(_,q)=>U([0,.21*sin(2*q),0],[.123,.72,.13]))
   dust(25,1.67,2.17)
  }break
  case 32:{
   let cap=surface(13,36,(u,f)=>around(T*f,1.02*sin(u*1.96),1.41*cos(u*1.8)+.063*cos(f*T*9)*u),(u,f)=>mix(mul(A,.29),H,.28+.62*u**4+.09*cos(f*T*9)))
   put('Bell',cap,(_,q)=>U([0,.2+.11*sin(2*q),0],[1+.115*cos(2*q),.84-.11*cos(2*q),1+.115*cos(2*q)],qy(q)))
   each(15,(a,j)=>{
    let l=1.1+r()*.68
    put('Tendril',curve(u=>around(a+u*1.6,.7-.43*u+.16*sin(10*u+j),-u*l),u=>.036*(1-u*.87),u=>mix(B,H,u),40),(_,q)=>U([0,.08+.14*sin(2*q),0],[1,.9+.13*sin(q+j),1],qy(q+.28*sin(q*3+j))))
   });particles(24,1.48,1.54,1)
  }break
  case 33:{
   let g=mesh()
   tube(g,u=>[.11*sin(u*6),2.43*u-1.58,.13*cos(u*6)],u=>.21*(1-u)**.68,light)
   each(11,(a,j)=>{
    let h=j/11,pt=u=>around(a,u*(1.36-.7*h),h*1.53-.93+.78*u+.57*u**3)
    tube(g,pt,u=>.087*(1-u)**.68,light,18)
    for(let k of [-1,1]){
     let p=pt(.55),d=around(a+.86*k,.62,.66)
     line(g,p,add(p,d),.032,B)
     for(let z=0;z<3;z++)combine(g,leaf(.42,.18,.13,j%3?B:H),add(p,mul(d,.56+.21*z)),1,spin(a+k*(.3+.73*z),.57))
    }
    tube(g,u=>around(a+.36*u,1.03*u,-1.29-.33*sqrt(u)),u=>.112*(1-u),A,9)
   });put('Boughs',g,(_,q)=>U(O,1,qy(.16*sin(q))));particles(45,1.35,1.42,1,gem,.064)
  }break
  case 34:{
   each(3,a=>put('Vine',curve(u=>around(a+9*u,.68,3*u),u=>.077-.052*u,light,56),t=>U([0,-1.46,0],[1,ease(t),1],qy(-t*2))))
   each(39,(a,j,f)=>{
    let b=9*f+j%3*T/3
    put('Bud',leaf(.84,.21,.23,j%3?B:H),t=>U(around(b+t*2,.67,-1.46+3*f*ease(t)),sweep(t,f*.54,.25),spin(b+t*2,.6)))
   })
  }break
  case 35:{
   put('Stem',curve(u=>[.13*sin(PI*u),u*1.99-1.69,0],.035,B),()=>U())
   each(48,(a,j)=>{
    let d=vec(),g=mesh()
    line(g,O,[0,.67,0],.011,B)
    each(6,b=>line(g,[0,.58,0],around(b,.15,.77),.009,H))
    let wait=r()*.47
    put('Seed',g,t=>{let f=sweep(t,wait,.91);return U(add([.69*f,.31,0],mul(d,f*1.45)),1-.4*f,prod(qz(f),orient(d)))})
   })
  }break
  case 36:{
   for(let k of [-1,1])each(16,(a,j,f)=>{
    let g=leaf(1.24-.96*f,.155,.24,j%3?B:H)
    put('Fin',g,(_,q)=>U([k*f*1.64,.43*sin(q*2-f*4)*(f+.48),.32*f],1,prod(qy(PI/2),qz(.15*sin(q+a)))))
   })
   put('Body',shard,(_,q)=>U([0,.22*sin(q*2),.24],[.34,1.14,.28],qx(1.58)))
   put('Tail',curve(u=>[.32*sin(u*4),-.31*sin(u*PI),-1.74*u],u=>.087*(1-u),B),(_,q)=>U(O,1,qy(.36*sin(2*q))))
   particles(23,1.68,.92)
  }break
  case 37:{
   let g=mesh()
   each(10,a=>tube(g,u=>around(a,.29+.56*bell(u)**.58,2*u-1),.029,H,26))
   for(let k of [-1,1])combine(g,dial(.38,12,true),[0,k,0])
   combine(g,ring(.3,.025,B),[0,1.27,0],1,face)
   put('Lantern',g,(_,q)=>U(O,1,prod(qz(.15*sin(q)),qy(q))))
   put('Wick',orb,(_,q)=>U(O,[.32,.55+.12*cos(4*q),.32]))
   particles(44,1.55,1.4,0,bead,.069)
  }break
  case 38:{
   each(77,(a,j)=>{
    let f=r(),R=.34+r()*1.37,g=leaf(.27+r()*.21,.118,.059,j%3?B:H)
    put('Blossom',g,(t,q)=>{let u=fr(f+t);return U(around(a+q*2,R,u*3.1-1.55),bell(u)**.44,tilt(q*3,a+q,q*2))})
   })
  }break
  case 39:{
   for(let k of [0,PI]){
    let g=mesh()
    combine(g,ball(A,H,12),O,[.29,.25,.64])
    for(let d of [-1,1]){combine(g,leaf(.38,.14,.04,H),[d*.186,0,.18],1,qy(d===1?.77:PI-.77));combine(g,darkOrb,[d*.152,.14,.39],.052)}
    put('Koi',g,(_,q)=>U(around(k+q,1,.25*sin(2*q+k)),1,qy(-k-q)))
    each(13,(a,j,f)=>put('Tail',j%2?gem:shard,(_,q)=>U(around(k+q-.42-.84*f,1+.25*f*sin(q*4-5*f),.25*sin(2*q+k-f)),[.23-.11*f,.23,.17-.11*f],prod(qy(f-k-q),qx(1.57)))))
   }dust(48,1.75,.74)
  }break
  // Trails & strikes
  case 40:{
   each(6,(a,j)=>{
    let g=ribbon(u=>around((u-.5)*4.53,1.46+.06*j,.25*sin(a)+.52*(u-.5)),j===0?.45:.065,j%2?H:B)
    put('Crescent',g,t=>U(O,env(t)**.62,prod(qz(.52),qy(-2.91*ease(t)))))
   });burst(27,1.83,0,.17,.025)
  }break
  case 41:{
   for(let k of [-1,0,1]){
    let g=ribbon(u=>[3.4*u-1.7,.49*sin(PI*u),.43*cos(PI*u)],.181,H)
    put('Talon',g,t=>{let f=clamp((t-.1*(k+1))*1.35);return U([0,.51*k,.42-.88*f],env(f)**.61,qz(-.58))})
   }burst(43,1.53,0,.29,.033,-.55)
  }break
  case 42:{
   each(4,a=>put('Helix',curve(u=>[3.48*u-1.74,.61*cos(u*12+a),.61*sin(12*u+a)],u=>.069*bell(u),light,66),t=>U(O,env(t),qx(8*t))))
   each(7,(a,j,f)=>put('Sonic wake',ring(.94,.026,j%3?A:H),t=>U([3*f-1.5,0,0],env(t,.55*f,.59+.4*f),qz(PI/2))))
   put('Tracer',spark,t=>U([3.45*t-1.73,0,0],[.14,.88*bell(t),.14],qz(PI/2)))
  }break
  case 43:{
   each(9,(a,j,f)=>{
    let g=hoop(6,.88,.04,j%2?H:B)
    combine(g,gem,O,[.15,.59,.15],qx(PI/2))
    put('Afterimage',g,t=>U([3.24*f-1.53,.36*sin(a),.29*cos(a)],env(t,.42*f,.63+.37*f),prod(qz(.36),qz(PI/2+.26*sin(a)))))
   });burst(26,1.75,0,.45,.024)
  }break
  case 44:{
   each(5,(a,j)=>put('Ribbon',ribbon(u=>around(a+5*u,.61+.91*bell(u),1.13*sin(a+T*u)),.19,j%2?H:B,70),(_,q)=>U(O,1,prod(qy(q),qz(.63*sin(q+a))))))
   pathDots(36,f=>around(T*f,1.61,.44*sin(f*T*3)))
  }break
  case 45:{
   each(6,a=>put('Twist',curve(u=>[3.35*u-1.64,(1-u)*cos(13*u+a),(1-u)*sin(13*u+a)],u=>.111*bell(u)**.51,hot,64),(_,q)=>U(O,1,qx(q*3))))
   put('Point',snow,(_,q)=>U([.61,0,0],[.26,1.4,.26],prod(qx(4*q),qz(PI/2))))
   particles(21,1.73,.41)
  }break
  case 46:{
   const pts=[[-1.55,-.78,.4],[.31,1.38,-.69],[1.57,-.44,.29],[-.5,.3,1.29],[.46,-.98,-1.35],[-1.55,-.78,.4]]
   const P=t=>{let x=fr(t)*5;return mix(pts[floor(x)],pts[floor(x)+1],fr(x))}
   each(5,(a,j)=>put('Bounce',ring(.28,.026,H),(t,q)=>U(pts[j],.62+.38*cos(q-a),qy(a+q))))
   each(27,(a,j,f)=>put('Trail',j?bead:orb,t=>U(P(t-f*.28),.18*(1-f)**1.22)))
  }break
  case 47:{
   for(let k of [-1,1]){
    each(4,(a,j)=>put('Sweep',ribbon(u=>arc((u-.5)*3.5,1.59+.074*j,.39*sin(a)),.113,j%2?H:B),t=>U(O,env(t)**.4,tilt(k*.6,.42,k*(t*4.5-.6)))))
   }burst(48,1.95,0,.29,.04)
  }break
  case 48:{
   let P=t=>[1.43*cos(T*t),.77*sin(2*T*t),1.04*sin(T*t)]
   each(46,(a,j,f)=>put('Scale',j%4?chip:snow,t=>U(P(t-f*.79),mul([.21,.29,.21],1-f*.89),orient(sub(P(t-f*.79+.01),P(t-f*.79))))))
   for(let k of [-1,1])put('Eye',bead,t=>U(add(P(t),[.18*k,.11,0]),.078))
  }break
  case 49:{
   each(29,(a,j,f)=>put('Falling star',j?gem:orb,t=>{
    let u=clamp((t-f*.19)/.52)
    return U([-1.55+u*1.65,.94+.54*f-1.99*u*u,.39*sin(a)*f],(j?.19:.43)*(1-.71*f)*clamp((1-u)*8),qz(.63))
   }));ripple(3,1.88,-1.06,false,.44);burst(63,1.68,1.35,.46,.091,-.98,gem,[.1,-.97,0])
  }break
  // Blessings and curses
  case 50:{
   for(let k of [-1,1])each(13,(a,j,f)=>{
    let g=leaf(1.87-.98*f,.19,.25,j%2?H:B)
    put('Pinion',g,(_,q)=>U([0,-.57,.18*cos(a)],1,tilt(.4,k>0?.18*sin(q):PI-.18*sin(q),k*(1.07-1.62*f+.14*sin(q*2+f)))))
   })
   put('Nimbus',dial(.65,20),(_,q)=>U([0,1.22+.07*sin(2*q),0],1,qy(q)));heart(.25)
  }break
  case 51:{
   for(let k of [0,1])put('Cross',glowbox,t=>U([0,t*.97-.47,0],mul([.18,.79,.18],env(t)**.6),prod(qy(T*t),qz(k*PI/2))))
   each(6,(a,j,f)=>put('Pulse',ring(1.3,.019,j%2?H:B),t=>{let u=clamp(1.5*t-.62*f);return U([0,u*2.74-1.35,0],bell(u)**.57)}))
   particles(45,1.21,1.52,1);ripple(2,1.64,-1.38)
  }break
  case 52:{
   each(13,(a,j)=>put('Bar',snow,t=>U(around(a,1.15,-1.15+1.29*env(t)),[.25,1.63*env(t),.26],spin(a,.17))))
   for(let k of [-1,1])put('Seal',dial(1.28,24,true),t=>U([0,k*env(t),0],env(t)**.53,qy(k*t*4)))
   heart(.25)
  }break
  case 53:{
   each(6,(a,j)=>{
    let g=mesh(),pt=u=>around(a+5*u,1.46*bell(u),1.48*cos(PI*u))
    tube(g,pt,.057,hot,39)
    for(let k=1;k<10;k++){let p=pt(k/10);combine(g,gem,mul(p,1.1),[.09,.32,.09],orient(p))}
    put('Briar',g,(_,q)=>U(O,1+.06*cos(q*2+j),qy(q)))
   });dust(30,1.88,1)
  }break
  case 54:{
   for(let k of [-1,1]){
    put('Soul',orb,(_,q)=>U([k*1.33,k*.37*sin(q),0],.31+.085*cos(q*k+1),qz(q)))
    put('Halo',ring(.49,.027,H),(_,q)=>U([k*1.33,k*.37*sin(q),0],1,qx(k*q)))
   }
   each(5,a=>put('Tether',curve(u=>[2.6*u-1.3,.51*bell(u)*sin(T*u+a),.51*bell(u)*cos(T*u+a)],.034,hot),(_,q)=>U(O,1,prod(qz(.27*sin(q)),qx(q)))))
  }break
  case 55:{
   each(24,(a,j)=>{
    let g=surface(11,3,(u,f)=>around((f-.5)*.245+u*.56,.58+.83*u,1.16-2.42*u+.15*f),(u,f)=>mix(dark,j%3?B:H,clamp(.13+.84*u+.22*f)))
    put('Mantle',g,(_,q)=>U(O,[1,1+.11*sin(q*2+a*3),1],qy(a+q)))
   });put('Clasp',dial(.68,24),(_,q)=>U([0,1.19,0],1,qy(-q)));dust(33,1.67,2.28)
  }break
  case 56:{
   for(let k of [-1,1])put('Hex',hoop(6,1.31,.045,H),(_,q)=>U([0,k*(1.07+.14*cos(q*3)),0],1,qy(q)))
   each(6,(a,j)=>{
    let g=bolt(around(a,1.31,-1.1),around(a,1.31,1.1),.19,11)
    put('Arc',g,(_,q)=>U(O,[1,1+.14*cos(q*3),1],qy(q)))
   });put('Heart',hoop(6,.87,.035,B,2),(_,q)=>U(O,1,prod(qy(-q),face)))
  }break
  case 57:{
   let p=u=>[1.42*sin(T*u)**3,.083*(13*cos(T*u)-5*cos(T*2*u)-2*cos(T*3*u)-cos(T*4*u)),.21*sin(3*T*u)]
   each(4,(a,j)=>put('Heart',curve(p,.041,j%2?B:H,84),t=>U([0,.28,j*.104],(.78+.26*abs(sin(t*PI*3)))*(1-.09*j),qy(.34*sin(T*t)))))
   burst(40,1.83,0,.39,.041);ripple(2,1.64,0,true,.33)
  }break
  case 58:{
   put('Brand',dial(1.41,24,true),(_,q)=>U(O,1,prod(qz(q),face)))
   for(let k of [-1,1])put('Sigil',hoop(3,1.22,.041,B),(_,q)=>U(O,1,prod(qz(-q+k*PI/2),face)))
   put('Mark',gem,(_,q)=>U(O,[.29,.81,.29],qy(2*q)))
   starburst(9,1.89)
  }break
  case 59:{
   each(64,(a,j)=>{
    let b=r(),R=1.08+.86*r()
    put('Mana',j%2?shard:spark,t=>{let u=clamp((t-b*.34)*1.61);return U(around(a+u*4,R*(1-u),.8*sin(u*PI*2+b)-.86*(1-u)),mul([.073,.182,.073],bell(u)**.44),qy(a+u*4))})
   });put('Vessel',snow,t=>U(O,[.55*t,1.4*t,.55*t],qy(t*T)));ripple(2,1.7,-.91)
  }break
  // Fractures and bursts
  case 60:{
   each(52,(a,j)=>{
    let d=vec(),l=.86+r()*.99,axis=vec(),ang=r()*9-4,b=r()*.21
    put('Obsidian',chip,t=>{let u=sweep(t,b,.94);return U(mul(d,.39+l*u),mul([.22,.54,.24],1-.69*u),prod(Q(axis,u*ang),orient(d)))})
   })
   burst(47,1.97,0,.12,.049);heart(.37)
  }break
  case 61:{
   each(8,(a,j,f)=>{
    let p=[3.33*f-1.44,-.94,j%2?.4:-.4],start=f*.61
    put('Tremor',ring(.69,.033,H),t=>U(p,env(t,start,start+.46)))
    each(6,(b,k)=>{
     let d=.32+.98*r()
     put('Crag',chip,t=>{let e=env(t,start,start+.43);return U(add(p,around(b,.34,d*e*.78)),[.17*e,d*e,.14*e],spin(b,-.3))})
    })
   })
  }break
  case 62:{
   for(let k of [-1,1])each(8,(a,j)=>{
    let g=surface(6,5,(u,f)=>around((f-.5)*PI/4,.81*(1-u),k*u),(u,f)=>mix(dark,j%2?H:B,.3+.7*f))
    let axis=vec()
    put('Prism',g,t=>{let x=sweep(t,.19,.73);return U(around(a,1.2*x,k*.92*x),1-.38*x,prod(Q(axis,x*4),qy(-a)))})
   })
   burst(65,2.04,0,.15,.061);ripple(2,1.92,0,true,.21)
  }break
  case 63:{
   each(73,(a,j)=>{
    let axis=vec(),b=r()*.26
    put('Collapse',j%3?cube:gem,t=>{let u=sweep(t,b,.84);return U(rot(mul(axis,1.89-1.85*u),qy(5*u)),mul([.075,.32,.075],1-u*.57),orient(rot(axis,qy(5*u))))})
   })
   put('Void',darkOrb,t=>U(O,.6*env(t)))
   each(4,a=>put('Horizon',ring(1,.024,B),t=>U(O,1.89*(1-sweep(t,.18,.92)),prod(qx(a/2),qz(2*t)))))
   burst(36,1.84,0,.68,.035)
  }break
  case 64:{
   each(10,(a,j)=>{
    let v=around(a,1.6)
    put('Bolt',bolt(O,v,.24),t=>U(O,env(t,.023*j),qy(.24*sin(t*17+j))))
    put('Pillar',rod,t=>U(v,[.077,1.34*env(t,j*.045)*(.63+.36*sin(T*3*t+j)),.077]))
   })
   for(let k of [-1,1])each(4,(a,j)=>put('Pulse',ring(1,.019,j%2?H:B),t=>{let e=env(t,j*.091);return U([0,k*(1-e),0],1.73*e)}))
  }break
  case 65:{
   each(24,(a,j)=>{
    let l=.61+r()*1.22
    put('Spike',snow,t=>{let u=sweep(t,j%4*.051),v=clamp((t-.44)*2);return U(around(a,1.44*u,-1.05+l*u*.76-.4*v),[.12,l*u*(1-v*.7),.12],spin(a,-.71*u))})
   })
   put('Heart',orb,t=>U([0,-.91,0],[1.13,.56,1.13],qy(t*4)))
   burst(52,1.7,1.23,.14,.055,-1.23)
  }break
  case 66:{
   each(13,(a,j)=>{
    let d=r()*.44,p=around(a,1.56*r(),-1.2)
    put('Cinder',plume,t=>{let u=clamp((t-d)*2.71);return U(add(p,[.54*(1-u),2.97*(1-u),0]),mul([.108,.64,.108],bell(u)**.67),qz(-.18))})
    put('Scorch',ring(.61,.031,B),t=>U(p,env(t,d+.33,d+.6)))
    each(5,b=>put('Spray',gem,t=>{let u=clamp((t-d-.34)*4.1);return U(add(p,around(b,.56*u,.77*bell(u))),[.044*bell(u),.17*bell(u),.05*bell(u)],qz(b+u*6))}))
   })
  }break
  case 67:{
   each(32,(a,j)=>{
    let v=vec(),ax=vec(),size=.52+.42*r()
    put('Petal',leaf(size,.19,.16,j%2?H:B),t=>{let u=ease(t);return U(add(mul(v,1.52*u),[0,-.61*t*t,0]),1-.28*t,prod(Q(ax,u*5),qy(-a)))})
   })
   burst(70,1.92,0,.06,.033,-.47,spark);heart(.23)
  }break
  case 68:{
   for(let k of [-1,1]){
    let g=mesh()
    each(10,(a,j,f)=>{
     let x=3.52*f-1.61,l=.7+r()*.47,h=.11+r()*.44
     combine(g,cube,[x,h*.43,k*(.09+l*.5)],[.174,h,l*.52],qx(.15*k))
     line(g,[x-.17,h*1.46,k*.072],[x+.17,h*1.46,k*.072],.036,H)
    })
    put('Shelf',g,t=>U([0,-.9,k*.52*env(t)],1,qx(k*.45*env(t))))
   }
   each(24,(a,j,f)=>put('Fissure',plume,t=>{let u=env(t,f*.34);return U([3.38*f-1.66,-.77+u*.67,.17*sin(a*6)],[.083,u*(1+.43*cos(a*7)),.074],qz(.28*cos(a*3)))}))
   burst(42,1.64,1,.13,.041,-1.16)
  }break
  case 69:{
   each(49,(a,j)=>{
    let d=vec(),l=1.19+.62*r()
    let g=curve(f=>add(mul(d,f*l),[0,-.87*f*f,0]),u=>.022*u,u=>mix(A,H,u*u),14)
    put('Comet',g,t=>U([0,.39,0],ease(t)*clamp((1-t)*3.5)))
    let v=add(mul(d,l),[0,-.87,0])
    put('Glitter',bead,t=>U(add([0,.39,0],mul(v,ease(t))),.089*env(t)*(.72+.28*cos(j+33*t))))
   });burst(36,1.14,0,.31,.057,-.56)
  }break
  // Machines and signals
  case 70:{
   function gear(n){
    let g=ring(.87,.117,mid);combine(g,ring(.36,.077,H))
    each(n,(a,j)=>{combine(g,glowbox,around(a,1),[.155,.097,1.48/n],qy(-a))
     if(j%3===0)line(g,around(a,.31),around(a,.86),.064,B)})
    return g
   }
   put('Pinion',gear(18),(_,q)=>U(O,.93,prod(qz(-q),face)))
   each(3,a=>put('Planet',gear(9),(_,q)=>U(arc(a,1.43),.455,prod(qz(2*q+a+.27),face))))
   heart(.26);dust(23,1.89,.77)
  }break
  case 71:{
   const g=mesh()
   for(let x of [-1,1])for(let y of [-1,1]){
    line(g,[x,y,-1],[x,y,1]);line(g,[x,-1,y],[x,1,y]);line(g,[-1,x,y],[1,x,y])
   }
   put('Volume',g,(_,q)=>U(O,1.13,qy(q)))
   each(12,(a,j,f)=>{
    let h=mesh(),x=f*2-1
    line(h,[x,0,-1],[x,0,1],.013,B);line(h,[-1,0,x],[1,0,x],.013,A)
    put('Scan',h,(_,q)=>U([0,1.07*sin(q*2),0],1.06,qy(q)))
   })
   each(47,a=>{let p=mul(vec(),.94*r());put('Voxel',glowbox,(_,q)=>U(rot(p,qy(q)),.044+.13*Math.exp(-8*(p[1]-sin(2*q))**2),qy(q)))})
  }break
  case 72:{
   for(let k of [-1,1]){
    put('Rotor',dial(1.17,28,true),(_,q)=>U([0,1.16*k,0],1,qy(q*k)))
    each(9,a=>put('Pylon',cube,(_,q)=>U(around(a,1.12,k*(.93+.15*sin(3*q+a))),[.22,.41,.15],qy(-a))))
   }
   each(6,a=>put('Arc',bolt(around(a,.82,-1.09),around(a,.82,1.09),.22),(_,q)=>U(O,1,qy(q*2))))
   put('Reactor',orb,(_,q)=>U(O,[.41+.12*sin(4*q),1.13,.41+.12*sin(4*q)]))
  }break
  case 73:{
   each(48,(a,j)=>{
    let g=mesh(),d=r()
    for(let k=0;k<4;k++)combine(g,k%3?cube:glowbox,[0,.097*k,0],[.042,.036,.04])
    put('Stream',g,(t,q)=>{let u=fr(t+d);return U(around(q*2+a,1.32-.73*bell(u),3*u-1.61),.89*bell(u)**.42,qy(-q*2-a))})
   })
   for(let k of [-1,1])put('Port',hoop(10,1.28),(_,q)=>U([0,k*1.46,0],1,qy(k*q)))
  }break
  case 74:{
   each(14,(a,j)=>{
    let p=around(a,1.21)
    put('Piston',rod,(_,q)=>U(add(p,[0,-.52+.38*sin(2*q+a*3),0]),[.105,.81+.38*sin(2*q+a*3),.105]))
    put('Piston head',glowbox,(_,q)=>U(around(a,1.21,.35+.76*sin(2*q+a*3)),[.36,.15,.22],qy(-a)))
   });put('Drive',dial(1.57,28,true),(_,q)=>U([0,-1.23,0],1,qy(q)));heart(.44)
  }break
  case 75:{
   let g=mesh()
   combine(g,snow,O,[.138,.33,.139],qz(PI/2))
   for(let k of [-1,1])combine(g,leaf(.38,.183,.09,H),[0,0,.09],1,qy(k>0?.6:2.54))
   each(18,(a,j)=>{
    let b=r()*T
    put('Drone',g,(_,q)=>U(around(a+q,1.45+.23*cos(3*q+b),.86*sin(2*q+b)),.74,tilt(.32*sin(3*q+b),-a-q+.4,.38*cos(q+a))))
   })
   put('Link',hoop(6,.69,.031,H),(_,q)=>U(O,1,tilt(q,q,0)));heart()
  }break
  case 76:{
   const g=mesh()
   each(18,(a,j)=>tube(g,u=>around(a,u*1.33,u*u*.74),.022,j%3?B:H,12))
   for(let k=1;k<=6;k++)combine(g,ring(1.33*k/6,.018,B),[0,.74*(k/6)**2,0])
   combine(g,rod,[0,.51,0],[.046,.6,.046]);combine(g,orb,[0,1.09,0],.16)
   put('Receiver',g,(_,q)=>U([0,-.96,0],1,prod(qy(q),qz(.44))))
   each(4,(a,j,f)=>put('Ping',ring(1,.036,H),t=>{let u=fr(2*t+f),b=prod(qy(T*t),qz(.44));return U(add([0,-.96,0],rot([0,1.22+1.42*u,0],b)),.94*bell(u),b)}))
  }break
  case 77:{
   for(let x of [-1,0,1])for(let y of [-1,0,1])for(let z of [-1,0,1]){
    let p=[x*.68,y*.68,z*.68],b=r()*.26,d=mul(vec(),1.93)
    put('Block',y===0&&x*z?glowbox:cube,t=>{let u=sweep(t,b,.56);return U(rot(mix(d,p,u),qy(t*4)),.31*sqrt(u),prod(qy(t*4),qx((1-u)*6)))})
   }
   ripple(2,1.91,-1,false,.52)
  }break
  case 78:{
   heart(.39)
   each(4,(a,j)=>{
    let r=.64+.37*j,h=tilt(j*.36,0,.23*sin(a))
    put('Orbit',ring(r,.017,mid),()=>U(O,1,h))
    put('Runner',j%2?hotOrb:orb,(_,q)=>U(rot(around(a+q*(4-j),r),h),.11+j*.027))
    put('Arm',rod,(_,q)=>{let p=rot(around(a+q*(4-j),r),h);return U(mul(p,.5),[.023,r*.5,.023],orient(p))})
   })
  }break
  case 79:{
   for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){
    let d=hypot(x,z)
    put('Pixel',d<3?glowbox:cube,(_,q)=>{let h=.1+.47*(1+sin(q*2-d*1.5));return U([x*.294,h-.83,z*.294],[.116,h,.116])})
   }
  }break
  // Deep space
  case 80:{
   for(let k of [-1,1]){
    let g=k===1?orb:ball(A,B,18)
    put('Binary',g,(_,q)=>U(around(q,k*.9,.31*k*sin(q)),k===1?.51:.37,qx(q)))
    each(5,(a,j)=>put('Solar wind',curve(u=>around(u*2.71,.9*k+.17*sin(a+u*4),.14*cos(a+u*6)),u=>.04*bell(u),j%2?B:H),(_,q)=>U(O,1,prod(qy(-q),qz(.31*sin(q))))))
   }dust(47,1.88,.73)
  }break
  case 81:{
   for(let k of [-1,1])each(7,(a,j)=>put('Jet',curve(u=>around(a+u*9,.034+.32*u,u*1.89*k),u=>.052*(1-u*.89),u=>mix(H,A,u)),(_,q)=>U(O,1,prod(qy(q),prod(qz(.49),qy(q*k*3))))))
   each(5,(a,j)=>put('Disc',ring(.61+.18*j,.02,j===1?H:A),(_,q)=>U([0,.13*sin(a+q),0],1,prod(qy(q),qz(.35)))))
   heart(.38)
  }break
  case 82:{
   let g=mesh()
   each(11,(a,j)=>{let p=(j-5)*.122;combine(g,ring(sqrt(.71-p*p),.021,j%3?mid:H),[0,p,0])})
   combine(g,ball(dark,A),O,.678)
   put('World',g,(_,q)=>U(O,1,prod(qz(.39),qx(q))))
   each(7,(a,j)=>put('Ring',curve(u=>around(a+u*5.66,1.08+j*.111),j%3?.022:.067,j%3?A:B,69),(_,q)=>U(O,1,prod(qz(-.32),qy(j%2?q:-q)))))
   put('Satellite',orb,(_,q)=>U(around(q,1.86,.44*sin(q)),.18))
  }break
  case 83:{
   each(6,(a,j)=>{
    let h=tilt(.23+j*.37,0,.37*j)
    put('Tail',curve(u=>around(u*2.31,1.46),u=>.057*u,light),(_,q)=>U(O,1,prod(h,qy(a-q))))
    put('Head',bead,(_,q)=>U(rot(around(2.31,1.46),prod(h,qy(a-q))),.119))
   })
   dust(68,1.68,1.73);heart(.23)
  }break
  case 84:{
   each(16,(a,j)=>{
    let g=curve(u=>around(a+u*3.6,1.7*bell(u),1.87*cos(PI*u)),u=>.063*bell(u),j%2?A:B)
    put('Loop',g,t=>U(O,[env(t),.88,env(t)],qy(t*5)))
   })
   put('Beam',spark,t=>U(O,[.21,2.13,.21],qy(t*12)))
   burst(80,2.06,0,.21,.045);heart(.46)
  }break
  case 85:{
   put('Sun',ball(B,H),()=>U(O,.93))
   put('Shadow',darkOrb,(_,q)=>U([1.14*sin(q),.22*sin(2*q),1.01*cos(q)],.88))
   each(28,(a,j)=>put('Corona',j%3?gem:plume,(_,q)=>U(arc(a+q,1.19),[.059,.26+.21*cos(q*4+j),.061],qz(a+q-1.57))))
   put('Meridian',ring(1.71,.018,H),(_,q)=>U(O,1,qx(1.23+.21*cos(q*2))))
  }break
  case 86:{
   each(7,(a,j)=>{
    let p=around(a,1.13,.67*sin(a*3)),d=r()*.14+.13
    put('Seed',orb,(_,q)=>U(rot(p,qy(q)),d*(1+.23*cos(3*q+a))))
    each(9,(b,k)=>put('Chaff',k%3?spark:gem,(_,q)=>U(rot(add(p,around(b-q*3,.28+.33*rFix(k),.26*sin(q+b))),qy(q)),[.034,.073,.034],qx(b+q))))
   })
   function rFix(x){return .5+.5*sin(x*26.31)}
   heart(.39)
  }break
  case 87:{
   each(10,(a,j)=>{
    let g=surface(11,18,(u,f)=>[sin(PI*u)*cos(T*f),cos(PI*u),sin(PI*u)*sin(T*f)],(u,f)=>cos(T*f)>.001?mix(A,H,u):dark)
    put('Moon',g,(_,q)=>U(arc(a+q,1.49,.26*sin(2*a+q)),.275,qy(a+q*2)))
   })
   put('Calendar',dial(.97,30),(_,q)=>U(O,1,prod(qz(-q),face)));heart(.29)
  }break
  case 88:{
   each(16,(a,j,f)=>put('Tunnel',ring(1,.021,j%3?A:H),t=>{let u=fr(t+f);return U([.21*sin(u*T),.21*cos(u*T),3.18*u-1.59],(.37+4.78*(u-.5)**2)*clamp(bell(u)*7),face)}))
   each(10,a=>put('Meridian',curve(u=>[.21*sin(T*u)+cos(a)*(.37+4.78*(u-.5)**2),.21*cos(T*u)+sin(a)*(.37+4.78*(u-.5)**2),3.18*u-1.59],.012,B),(_,q)=>U(O,1,qz(q))))
  }break
  case 89:{
   put('Lens',darkOrb,()=>U(O,.72))
   each(19,(a,j)=>{
    let b=.21+(j%5)*.16
    put('Bend',curve(u=>[u*3.65-1.825,cos(a)*(.96-b*.31*abs(2*u-1)),sin(a)*(.96-b*.31*abs(2*u-1))],u=>.031*bell(u),hot),(_,q)=>U(O,1,qx(q+b*sin(q))))
   })
   for(let k of [-1,1])put('Caustic',ring(.896,.03,H),(_,q)=>U([k*.24*cos(q),0,0],1,qz(PI*.5)))
  }break
  // Light and sound
  case 90:{
   each(36,(a,j)=>{
    let h=r()*.74+.25
    put('Level',j%4?cube:glowbox,(_,q)=>{let k=.13+h*(.79+.61*sin(q*4+sin(a*3)*1.9));return U(around(a,1.24,k-.99),[.19,k,.088],qy(-a))})
   })
   put('Monitor',dial(1.71,36),(_,q)=>U([0,-1,0],1,qy(q)))
   heart(.5)
  }break
  case 91:{
   each(19,(a,j,f)=>{
    let h=.46+.54*r(),p=around(a,1.16,1.01)
    put('Chime',rod,(_,q)=>U(add(p,[.14*sin(q*3+j),-h,0]),[.073,h,.073],qz(.12*sin(q*3+j))))
    put('Drop',gem,(_,q)=>U(around(a,1.16,.73-h*2+.16*cos(q*3+a*2)),[.094,.184,.094],qy(q)))
   })
   put('Crown',ring(1.21,.042,H),(_,q)=>U([0,1.11,0],1,qz(.046*sin(q))))
   particles(29,.85,1.45,2,flake,.031)
  }break
  case 92:{
   const knot=f=>[.57*(sin(T*f)+2*sin(T*f*2)),.57*(cos(T*f)-2*cos(T*f*2)),.74*sin(T*f*3)]
   put('Trefoil',curve(knot,.093,u=>mix(A,B,.5+.5*sin(u*T*3)),156),()=>U())
   each(4,(a,j,f)=>put('Runner',hotOrb,t=>U(knot(t+f),.154)))
   each(44,(a,j,f)=>put('Wave',gem,t=>U(mul(knot(t+f),1.19),.066,qy(a+T*t))))
  }break
  case 93:{
   const eight=f=>[1.7*cos(T*f),.77*sin(2*T*f),.61*sin(T*f)]
   put('Infinity',ribbon(eight,.18,H,114),(_,q)=>U(O,1,qx(.26*sin(2*q))))
   each(53,(a,j,f)=>put('Bead',j%4?flake:bead,t=>U(eight(t+f),.051+.083*(1-f)**3,qx(a+T*t))))
   dust(40,1.83,.65)
  }break
  case 94:{
   for(let k of [-1,1])put('Prism',hoop(3,.87,.048,H),(_,q)=>U([0,0,k*.51],1,prod(qz(q),face)))
   each(3,a=>put('Edge',rod,(_,q)=>U(arc(q+a,.87),[.031,.53,.031],face)))
   put('Input',rod,()=>U([-1.27,0,0],[.06,.81,.06],qz(PI/2)))
   each(11,(a,j,f)=>put('Beam',curve(u=>[.28+u*1.51,(f-.5)*u*2.56,.26*sin(PI*u)],.028,mix(A,H,f)),(_,q)=>U(O,1,qx(.73*sin(q)))))
  }break
  case 95:{
   each(14,(a,j,f)=>{
    let s=1.02+.92*f,b=[2.87*f-1.34,1.19,0],g=mesh()
    line(g,O,[0,-s,0],.01,H);combine(g,j%2?orb:hotOrb,[0,-s,0],.132)
    put('Pendulum',g,(_,q)=>U(b,1,qx(.82*sin(q*(j%5+2)+a))))
   })
   put('Rail',rod,()=>U([0,1.19,0],[.041,1.62,.041],qz(PI/2)))
  }break
  case 96:{
   each(60,(a,j)=>{
    let d=vec(),q0=orient(d)
    put('Resonator',j%3?gem:snow,(_,q)=>{let e=.5+.5*sin(q*3+5*d[1]+a*.22);return U(mul(d,.78+.54*e),[.139,.31+.39*e,.139],prod(q0,qy(q)))})
   });heart(.55)
  }break
  case 97:{
   for(let k of [0,PI])put('Strand',curve(u=>around(k+T*1.72*u,.66,3.3*u-1.65),.069,k?B:A,91),(_,q)=>U(O,1,qy(q)))
   each(23,(a,j,f)=>{
    put('Rung',j%3?rod:spark,(_,q)=>U([0,3.3*f-1.65,0],[.022,.64,.022],prod(qy(q-a*1.72),qz(PI/2))))
    put('Code',bead,(_,q)=>U(around(a*1.72-q,.66,3.3*f-1.65),.081+.04*sin(3*q+a)))
   })
  }break
  case 98:{
   each(23,(a,j,f)=>{
    let h=1.4*cos(PI*f),w=1.41*bell(f)+.08
    put('Shell',ring(w,.024,j%3?B:H),(_,q)=>U([0,h,0],1+.21*sin(a*3+3*q),tilt(.24*cos(a+q),0,.28*sin(a+q))))
   })
   heart(.43)
  }break
  case 99:{
   for(let k of [-1,1])each(12,(a,j)=>{
    let g=ribbon(u=>around(a+k*3.8*u,1.76*bell(u),3.13*u-1.56),.134,j%2?B:H)
    put('Fanfare',g,t=>U(O,env(t,j*.013),qy(k*T*t)))
   })
   burst(85,2.07,0,.34,.058);ripple(3,1.81,-.61,true,.42)
  }break

  }
 }else{
  rayset(115,2.04,true)
  part('Flash',ball(A,H),t=>pose(O,.6*sin(clamp(t*1.52)*PI)))
  for(let j=0;j<3;j++)part('Blast',ring(1,.02,j%2?H:B),t=>pose(O,1.82*ease(2*t)*clamp((1-t)*3),prod(qx(j*PI/3),qz(t))))
  for(let j=0;j<12;j++){
   let a=j*T/12,v=around(a,1,j%2?.41:-.15)
   part('Spike',snow,t=>{let k=sin(PI*t)**.7;return pose(mul(v,.92*ease(t*3)),[.11*k,.7*k,.11*k],orient(v))})
  }
 }
 return {item,theme,nodes,geos,steps,triangles:nodes.reduce((s,n)=>s+n.g.idx.length/3,0)}
}
function sample(node,t){
 let u=clamp(t)*(node.keys.length-1),i=floor(u),f=u-i,a=node.keys[i],b=node.keys[i+1]
 if(!b||f===0)return a
 let d=clamp(dot(a[2],b[2])),angle=Math.acos(d)
 let q=angle<.0001?a[2]:add4(a[2],b[2],sin(angle*(1-f))/sin(angle),sin(angle*f)/sin(angle))
 return [mix(a[0],b[0],f),mix(a[1],b[1],f),q]
}
function add4(a,b,x,y){return a.map((v,i)=>v*x+b[i]*y)}
function glb(scene){
 const {item,theme,nodes,geos,steps}=scene,anim={name:item.id,channels:[],samplers:[]}
 let g={asset:{version:'2.0',generator:'Nova Orbit'},extensionsUsed:['KHR_materials_unlit'],scene:0,scenes:[{nodes:[0]}],nodes:[{name:item.name,extras:{loop:item.loop,palette:theme,duration:item.duration},children:[]}],meshes:[],animations:[anim],materials:[{name:theme,doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1},extensions:{KHR_materials_unlit:{}}}],accessors:[],bufferViews:[]}
 let offset=0,chunks=[]
 function acc(data,n,index=false){
  let arr=index?new Uint16Array(data):new Float32Array(data),a={bufferView:g.bufferViews.length,componentType:index?5123:5126,count:data.length/n,type:n===1?'SCALAR':'VEC'+n,min:Array(n).fill(Infinity),max:Array(n).fill(-Infinity)}
  for(let j=0;j<arr.length;j++){let k=j%n;a.min[k]=min(a.min[k],arr[j]);a.max[k]=max(a.max[k],arr[j])}
  chunks.push([offset,new Uint8Array(arr.buffer)])
  g.bufferViews.push({buffer:0,byteOffset:offset,byteLength:arr.byteLength});offset=(offset+arr.byteLength+3)&~3
  return g.accessors.push(a)-1
 }
 for(let geo of geos){
  const POSITION=acc(geo.pos,3),COLOR_0=acc(geo.col.map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4),3)
  g.meshes.push({primitives:[{attributes:{POSITION,COLOR_0},indices:acc(geo.idx,1,true),material:0}]})
 }
 let input=acc(Array.from({length:steps+1},(_,j)=>item.duration*j/steps),1)
 for(let n of nodes){
  let obj={mesh:geos.indexOf(n.g),name:n.name},node=g.nodes.push(obj)-1;g.nodes[0].children.push(node)
  let poster=sample(n,item.poster)
  for(let [i,path] of ['translation','scale','rotation'].entries()){
   obj[path]=poster[i]
   if(n.keys.every(a=>a[i].every((v,j)=>abs(v-n.keys[0][i][j])<1e-8)))continue
   const output=acc(n.keys.flatMap(a=>a[i]),i===2?4:3)
   anim.channels.push({target:{node,path},sampler:anim.samplers.length})
   anim.samplers.push({input,output,interpolation:'LINEAR'})
  }
 }
 g.buffers=[{byteLength:offset}]
 let s=new TextEncoder().encode(JSON.stringify(g)),n=(s.length+3)&~3,out=new Uint8Array(n+28+offset)
 out.fill(32,20,n+20);out.set(s,20)
 out.set(new Uint8Array(new Uint32Array([0x46546c67,2,out.length,n,0x4e4f534a]).buffer))
 out.set(new Uint8Array(new Uint32Array([offset,0x004e4942]).buffer),20+n)
 for(let [p,b] of chunks)out.set(b,n+28+p)
 return out
}
root.Orbit={create,glb,catalog,palettes,sample,groups}
})(globalThis)


/* ---- nova: nova-fx.js ---- */
/* =====================================================================================================
   NOVA FX · the Nova Orbit 117 effect library (orbit.js, window.Orbit) running inside three.js scenes.
   Every effect is the library's own procedural geometry and keyframes. Here each effect becomes ONE mesh (one draw call):
   all of its parts are merged into a single vertex buffer, and each frame the parts' keyframed position, scale and rotation
   are applied on the CPU. Geometry and keys are built once per effect + palette and cached; instances share nothing else.
     NOVA_FX.play(id,{x,y,z,s,pal,dur,loop,life,speed,follow,yaw,dir,face,ground,op,root,tint,prio})  → handle {stop(),alive}
     NOVA_FX.tick(dt) · NOVA_FX.clear() · NOVA_FX.warm(ids) · NOVA_FX.list · NOVA_FX.CAT (categories) · NOVA_FX.id(name)
   Effects are additive glows with vertex colours (converted from the palette's sRGB to linear, like the GLB export).
   ===================================================================================================== */
const NOVA_FX=(()=>{
 const O=window.Orbit;if(!O){console.warn('[nova] Orbit library missing');return null}
 const N=O.catalog.length,BY={};O.catalog.forEach(c=>{BY[c.name.toLowerCase()]=c.i;BY[c.id]=c.i});
 const id=k=>typeof k==='number'?k:(BY[String(k).toLowerCase()]!==undefined?BY[String(k).toLowerCase()]:BY[String(k).toLowerCase().replace(/\s+/g,'-')]);
 const lin=v=>v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
 const CACHE=new Map(),BOUNDS={};
 /* build (or fetch) the merged buffers for an effect in a palette */
 function prep(i,pal){const key=i+'|'+(pal||'');let P=CACHE.get(key);if(P)return P;
  const sc=O.create(i,pal||undefined);let V=0,I=0;for(const n of sc.nodes){V+=n.g.pos.length/3;I+=n.g.idx.length}
  const base=new Float32Array(V*3),col=new Float32Array(V*3),idx=V>65535?new Uint32Array(I):new Uint16Array(I),parts=[];let v0=0,i0=0;
  for(const n of sc.nodes){const g=n.g,nv=g.pos.length/3;base.set(g.pos,v0*3);for(let k=0;k<g.col.length;k++)col[v0*3+k]=lin(g.col[k]);
   for(let k=0;k<g.idx.length;k++)idx[i0+k]=g.idx[k]+v0;
   const K=n.keys,nk=K.length,kk=new Float32Array(nk*10);for(let j=0;j<nk;j++){const a=K[j];kk.set(a[0],j*10);kk.set(a[1],j*10+3);kk.set(a[2],j*10+6)}
   parts.push({v0,nv,kk,nk});v0+=nv;i0+=g.idx.length}
  P={i,item:sc.item,base,col,idx,parts,V};CACHE.set(key,P);
  if(!BOUNDS[i])BOUNDS[i]=measure(P);return P}
 /* the effect's extent over its animation (used to sit ground effects on the floor and to size them) */
 function measure(P){const out=new Float32Array(P.V*3);let y0=1e9,y1=-1e9,r=0;for(const u of[0,.2,.4,.6,.8,1]){pose(P,u,out);for(let k=0;k<P.V;k++){const x=out[k*3],y=out[k*3+1],z=out[k*3+2];if(x!==x)continue;if(y<y0)y0=y;if(y>y1)y1=y;const h=Math.hypot(x,z);if(h>r)r=h}}return{y0,y1,r}}
 /* write every part at phase u (0..1) */
 function pose(P,u,out){const base=P.base;for(const p of P.parts){const kk=p.kk,f=Math.min(1,Math.max(0,u))*(p.nk-1),j=Math.floor(f),t=f-j,a=j*10,b=Math.min(p.nk-1,j+1)*10;
   const px=kk[a]+(kk[b]-kk[a])*t,py=kk[a+1]+(kk[b+1]-kk[a+1])*t,pz=kk[a+2]+(kk[b+2]-kk[a+2])*t,sx=kk[a+3]+(kk[b+3]-kk[a+3])*t,sy=kk[a+4]+(kk[b+4]-kk[a+4])*t,sz=kk[a+5]+(kk[b+5]-kk[a+5])*t;
   let qx=kk[a+6],qy=kk[a+7],qz=kk[a+8],qw=kk[a+9];const bx=kk[b+6],by=kk[b+7],bz=kk[b+8],bw=kk[b+9],d=qx*bx+qy*by+qz*bz+qw*bw,sg=d<0?-1:1;
   qx+=(bx*sg-qx)*t;qy+=(by*sg-qy)*t;qz+=(bz*sg-qz)*t;qw+=(bw*sg-qw)*t;const ql=1/(Math.hypot(qx,qy,qz,qw)||1);qx*=ql;qy*=ql;qz*=ql;qw*=ql;
   const xx=qx*qx,yy=qy*qy,zz=qz*qz,xy=qx*qy,xz=qx*qz,yz=qy*qz,wx=qw*qx,wy=qw*qy,wz=qw*qz;
   const m0=(1-2*(yy+zz))*sx,m1=2*(xy-wz)*sy,m2=2*(xz+wy)*sz,m3=2*(xy+wz)*sx,m4=(1-2*(xx+zz))*sy,m5=2*(yz-wx)*sz,m6=2*(xz-wy)*sx,m7=2*(yz+wx)*sy,m8=(1-2*(xx+yy))*sz;
   for(let k=p.v0*3,e=(p.v0+p.nv)*3;k<e;k+=3){const x=base[k],y=base[k+1],z=base[k+2];out[k]=m0*x+m1*y+m2*z+px;out[k+1]=m3*x+m4*y+m5*z+py;out[k+2]=m6*x+m7*y+m8*z+pz}}}
 const ACT=[];let MAXA=18,root0=null,camRef=null;
 const setRoot=r=>{root0=r},setCam=c=>{camRef=c};
 /* play an effect */
 function play(k,o){o=o||{};const i=id(k);if(i===undefined||i<0||i>=N)return null;
  if(ACT.length>=MAXA){const low=ACT.filter(a=>(a.prio||0)<=(o.prio||0)).sort((a,b)=>a.born-b.born)[0];if(!low)return null;low.stop(true)}
  let P;try{P=prep(i,o.pal)}catch(e){console.warn('[nova]',e);return null}
  const g=new THREE.BufferGeometry(),pos=new Float32Array(P.V*3);pose(P,0,pos);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(P.col,3));g.setIndex(new THREE.BufferAttribute(P.idx,1));
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:o.op===undefined?1:o.op,blending:o.normal?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});
  if(o.tint!==undefined)mat.color.setHex(o.tint);
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=o.order||8;m.userData.noPick=1;m.userData.noOutline=1;m.userData.noBatch=1;
  const B=BOUNDS[i],s=o.s||1,grp=new THREE.Group();grp.add(m);grp.userData.noPick=1;grp.userData.noOutline=1;grp.userData.noBatch=1;grp.userData.nova=i;
  if(o.ground)m.position.y=-B.y0*s*(o.sv?o.sv[1]:1);if(o.lift)m.position.y+=o.lift;if(o.sv)m.scale.set(o.sv[0]*s,o.sv[1]*s,o.sv[2]*s);else m.scale.setScalar(s);
  if(o.dir){const d=o.dir;grp.rotation.order='YXZ';grp.rotation.y=Math.atan2(-d[2],d[0]);grp.rotation.z=Math.atan2(d[1],Math.hypot(d[0],d[2]))}
  if(o.yaw!==undefined)grp.rotation.y=o.yaw;if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;
  grp.position.set(o.x||0,o.y||0,o.z||0);const parent=o.root||root0;if(parent)parent.add(grp);
  const dur=(o.dur||P.item.duration)/(o.speed||1),loop=o.loop!==undefined?o.loop:P.item.loop,life=o.life!==undefined?o.life:(loop?dur:dur);
  const h={i,P,g,mat,grp,m,pos,t:0,dur,loop,life,fade:o.fade===undefined?.3:o.fade,op:o.op===undefined?1:o.op,follow:o.follow||null,face:o.face||null,alive:true,born:performance.now(),prio:o.prio||0,u0:o.u0||0,hold:!!o.hold,s,
   stop(now){if(!h.alive)return;if(now||h.fade<=0){kill(h);return}h.life=Math.min(h.life,h.t+h.fade);h.hold=false}};
  ACT.push(h);return h}
 function kill(h){h.alive=false;const k=ACT.indexOf(h);if(k>=0)ACT.splice(k,1);try{if(h.grp.parent)h.grp.parent.remove(h.grp)}catch(e){}h.g.dispose();h.mat.dispose()}
 const _v=new THREE.Vector3();
 function tick(dt){for(let k=ACT.length-1;k>=0;k--){const h=ACT[k];if(!h.alive)continue;h.t+=dt;
   if(!h.hold&&h.t>=h.life){kill(h);continue}
   if(h.follow){try{const f=typeof h.follow==='function'?h.follow():h.follow;if(f===false){h.stop();continue}if(f){if(f.isObject3D){f.getWorldPosition(_v);h.grp.position.copy(_v)}else h.grp.position.set(f.x,f.y,f.z);if(f.yaw!==undefined)h.grp.rotation.y=f.yaw}}catch(e){}}
   if(h.face==='cam'&&camRef){h.grp.rotation.y=Math.atan2(camRef.position.x-h.grp.position.x,camRef.position.z-h.grp.position.z)}
   let u=h.t/h.dur;u=h.loop?((u+h.u0)%1):Math.min(1,u+h.u0);pose(h.P,u,h.pos);h.g.attributes.position.needsUpdate=true;
   const left=h.life-h.t;h.mat.opacity=h.op*(h.hold?1:Math.max(0,Math.min(1,left/Math.max(.001,h.fade))))*(h.t<.08?h.t/.08:1)}}
 function clear(){for(const h of ACT.slice())kill(h);ACT.length=0}
 function warm(ids,pal){for(const k of ids){try{prep(id(k),pal)}catch(e){}}}
 /* how the 117 group by what a game needs (the gallery's own families are kept on each item as .group) */
 const CAT={
  'Shields & wards':['Aegis','Iris Lock','Hex Cage','Frost Prison','Thorn Guard','Radiant Mantle','Seraph Halo','Winter Crown','Snow Globe'],
  'Heals, blessings & revives':['Life Pulse','Revive Beacon','Lotus Awakening','Mana Harvest','Spirit Tree','Fountain Veil','Seraph Halo','Radiant Mantle'],
  'Marks, curses & control':['Doom Mark','Hex Cage','Soul Link','Scan Lattice','Gravity Implosion','Frost Prison','Hourglass Seal','Nebula Eye'],
  'Melee trails & strikes':['Crescent Sweep','Triple Rend','Scissor Arc','Spiral Dash','Blink Echo','Drill Rush','Plasma Whip','Ribbon Waltz','Serpent Trail'],
  'Projectiles & beams':['Solar Comet','Helix Drive','Frost Needle','Star Swarm','Flame Jet','Ricochet','Prism Split','Pulsar Jets','Gravity Lens','Meteor Dive'],
  'Impacts & detonations':['Crown Break','Prism Detonation','Obsidian Shatter','Thunder Drum','Firework Bloom','Blossom Burst','Gravity Implosion','Shard Mine','Warp Jump','Quasar Bloom','Spectrum Finale'],
  'Ground, quakes & falling sky':['Fault Line','Seismic Steps','Ground Split','Meteor Dive','Cinderfall','Shard Mine','Magma Caldera','Stone Leviathan','Ice Spire','Ivy Ascent'],
  'Fire':['Flame Jet','Phoenix Heart','Ember Cyclone','Solar Flare','Magma Caldera','Cinderfall','Solar Comet'],
  'Frost & crystal':['Winter Crown','Ice Spire','Crystal Blizzard','Frost Prison','Snow Globe','Frost Needle','Shard Mine'],
  'Lightning & storm':['Tesla Orb','Ball Lightning','Thunder Fork','Thundercloud','Thunder Drum','Falling Rain'],
  'Water & wind':['Splash Crown','Maelstrom','Ocean Break','Fountain Veil','Bubble Jet','Falling Rain','Sand Devil','Aurora Curtain'],
  'Nature & poison':['Toxic Fumes','Ivy Ascent','Thorn Guard','Spirit Tree','Lotus Awakening','Petal Storm','Dandelion Wish','Blossom Burst'],
  'Gates, portals & teleports':['Cathedral Gate','Rift Zipper','Mirror Well','Teleport Column','Chain Portal','Warp Jump','Wormhole Dive','Summoning Pool','Star Key','Runic Stair','Triangle Cascade'],
  'Summons & spirits':['Summoning Pool','Monarch','Ghost Jelly','Manta Spirit','Koi Dance','Firefly Lantern','Drone Swarm','Phoenix Heart'],
  'Ultimates & transformations':['Phoenix Heart','Sun Covenant','Quasar Bloom','Event Horizon','Spectrum Finale','Radiant Mantle','Infinity Loop','Star Key'],
  'Boss auras & set pieces':['Nebula Eye','Eclipse Transit','Binary Suns','Ringworld','Orrery Drive','Clockwork Heart','Pulse Reactor','Hourglass Seal','Bass Cathedral','Data Tornado','Sun Covenant'],
  'Sky & ambience':['Aurora Curtain','Star Nursery','Spiral Galaxy','Comet Belt','Lunar Phases','Chime Rain','Pendulum Choir','Petal Storm','Dandelion Wish','Event Horizon','Pulsar Jets'],
  'Machines, signals & sound':['Scan Lattice','Hologram Grid','Signal Dish','Phase Assembly','Piston Array','Data Tornado','Trefoil Current','DNA Current','Resonant Shell','Bloom Matrix','Bass Cathedral','Clockwork Heart']};
 return{O,play,tick,clear,warm,prep,id,setRoot,setCam,CAT,BOUNDS,ACT,palettes:O.palettes,catalog:O.catalog,set max(v){MAXA=v},get max(){return MAXA}}})();
window.NOVA_FX=NOVA_FX;

/* ---- g1_core.js ---- */
/* =====================================================================================================
   BOOK IV · GAME RUNTIME · core: helpers, model hookup, physical walls, the open sky (falls, clouds, wind) and the per-frame tick
   ===================================================================================================== */
const PI=Math.PI,TAU=PI*2;
const {B,Bx,Cy,Co,Sp,Oc,Tr,halo,roughIco}=H.prim;
const GR=B4M.grit,PAL4=B4M.PAL;
const v3=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0);
const gY=(x,z)=>RT.terr.H(x,z);
const TM=(t,fn)=>TMR.push({t,fn:()=>{if(playOn)try{fn()}catch(e){console.warn('[b4]',e)}}});
const KB=()=>{const K=KITS[Hero.key];return(K&&K.base)||Hero.key};
const iam=k=>KB()===k;
const B4IDS=['ch22','ch23','ch24','ch25','ch26','ch27','ch28'],HUBID='caelifex';
/* Book V (v1.8) rides on the same open-sky runtime: its chapters and its hub are sky scenes too */
const B5IDS=['ch29','ch30','ch31','ch32','ch33','ch34','ch35'],HUB5='aetherroost';
const isB5=id=>B5IDS.includes(id)||id===HUB5;
const isB4=id=>B4IDS.includes(id)||id===HUBID||isB5(id);
const inB5=()=>!!(typeof S!=='undefined'&&S&&isB5(S.id));
const inB4=()=>!!(typeof S!=='undefined'&&S&&isB4(S.id));
const skyOn=()=>!!(typeof S!=='undefined'&&S&&S.b4sky);
const hexs=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
const tone=(f,d,t,v,sl)=>{try{sfx(f,d,t||'sine',v||.04,sl||0)}catch(e){}};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rr=(a,b)=>a+Math.random()*(b-a);
const near=(x,z,r)=>ENEM.filter(e=>!e.dead&&Math.hypot(e.x-x,e.z-z)<r+(e.r||.5));
const liveE=e=>e&&!e.dead&&!e.wall;
const partyN=()=>{try{if(typeof NET!=='undefined'&&NET.mp()&&NET.party&&NET.party.members)return Math.max(1,NET.party.members.length)}catch(e){}return 1};
const say=(who,txt,kind)=>{try{toast('<b>'+E(who)+'</b>: “'+E(txt)+'”',kind||'')}catch(e){}};

/* ---------- workshop models run in the game: ticks and spinning propellers become game animations ---------- */
function liveify(g){const T=[],props=[];let da=null;
 if(typeof g.userData.anim==='function'){da=g.userData.anim;delete g.userData.anim}
 g.traverse(n=>{const u=n.userData;if(!u)return;if(u.ticks)T.push(...u.ticks);const p=u.parts;if(p&&p.props)props.push(...p.props);if(u.props)props.push(...u.props)});
 if(!T.length&&!props.length&&!da)return g;
 const a=new THREE.Object3D();let last=-1;a.userData.anim=(x,t)=>{const dt=last<0?.016:Math.min(.1,Math.max(0,t-last));last=t;for(const f of T)try{f(t,dt)}catch(e){}for(const p of props)p.rotation.z+=dt*16;if(da)try{da(t,dt)}catch(e){}};g.add(a);return g}
/* a workshop model built for the game (the materials can be the player's own palette for champions) */
function mkModel(key,o,mats){_MO=mats||null;try{const g=B4M.MK[key](o||{});return liveify(g)}finally{_MO=null}}

/* =====================================================================  PHYSICAL WALLS  =====================================================================
   Any wall raised by an ability, an enemy or a boss is a real collider: it blocks movement (players and foes) and projectiles.
   Breakable walls are low-AI enemies (kind b4wall/b4pillar): hit them to bring them down. */
const DW=[];
function dwAdd(o){const y0=o.y0!==undefined?o.y0:gY(o.x,o.z)-.3,h=o.h||3;
 const c=o.r?{t:0,x:o.x,z:o.z,r:o.r,y0,y1:y0+h,dyn:1}:{t:1,x:o.x,z:o.z,hx:(o.w||4)/2,hz:(o.d||.8)/2,c:Math.cos(o.a||0),s:Math.sin(o.a||0),y0,y1:y0+h,dyn:1};
 const w={c,m:o.mesh||null,life:o.life||6,t:0,rise:o.rise===undefined?.25:o.rise,h,y0,owner:o.owner||null,onEnd:o.onEnd||null};
 if(w.m){w.m.position.set(o.x,y0,o.z);w.m.rotation.y=o.a||0;w.m.scale.y=w.rise?.01:1;RT.root.add(w.m)}
 RT.cols.push(c);DW.push(w);
 /* nobody is left stuck inside a wall */
 try{const p={x:P.x,z:P.z};pushOut(P,p);P.x=p.x;P.z=p.z;for(const e of ENEM)if(!e.dead&&!e.fly&&!e.wall){const q={x:e.x,z:e.z};pushOut(e,q);e.x=q.x;e.z=q.z}}catch(e){}
 return w}
function dwRemove(w){const i=DW.indexOf(w);if(i>=0)DW.splice(i,1);const j=RT.cols.indexOf(w.c);if(j>=0)RT.cols.splice(j,1);if(w.m){try{w.m.parent&&w.m.parent.remove(w.m)}catch(e){}}if(w.onEnd)try{w.onEnd(w)}catch(e){}}
function dwTick(dt){for(let i=DW.length-1;i>=0;i--){const w=DW[i];w.t+=dt;if(w.m){const up=w.rise?Math.min(1,w.t/w.rise):1,dn=Math.min(1,Math.max(0,(w.life-w.t)/.35));w.m.scale.y=Math.max(.01,Math.min(up,dn))}
  if(w.owner&&w.owner.dead&&w.t<w.life-.35)w.t=w.life-.35;if(w.t>=w.life)dwRemove(w)}}
function dwClear(){for(const w of DW.slice())dwRemove(w);DW.length=0}
{const _b=buildCols;buildCols=function(){const r=_b.apply(this,arguments);try{for(const w of DW)if(!RT.cols.includes(w.c))RT.cols.push(w.c)}catch(e){}return r}}
/* wall meshes */
const WM={};
function wallMesh(kind,w,h,d){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
 if(kind==='frieze'){const st=H.prim.std?null:null;const m=new THREE.MeshStandardMaterial({color:0xe8e2d4,roughness:.7,flatShading:true}),gm=new THREE.MeshBasicMaterial({color:0xffe6a0});
  inner.add(B(Bx(w,h,d),m,0,h/2,0));for(let i=0;i<3;i++)inner.add(B(Bx(w*1.02,.1,d*1.1),gm,0,h*(.25+i*.27),0));for(let i=0;i<Math.round(w/1.2);i++)inner.add(B(Bx(.5,h*.18,.06),m,-w/2+.6+i*1.2,h*.6,d/2+.03))}
 else if(kind==='stone'){const m=new THREE.MeshStandardMaterial({color:0xcfc6b6,roughness:.8,flatShading:true}),gm=new THREE.MeshBasicMaterial({color:0x5ad8ff});
  inner.add(B(Bx(w,h,d),m,0,h/2,0),B(Bx(w*1.03,.12,d*1.05),gm,0,h-.1,0),B(Bx(w*1.03,.08,d*1.05),new THREE.MeshBasicMaterial({color:0xff4fd8}),0,.4,0))}
 else if(kind==='light'){const m=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});inner.add(B(Bx(w,h,d),m,0,h/2,0));inner.add(B(Bx(w,.1,d*1.3),new THREE.MeshBasicMaterial({color:0xfff2c0}),0,h,0))}
 else{const m=new THREE.MeshStandardMaterial({color:0x8a6a44,roughness:.6,metalness:.4,flatShading:true});inner.add(B(Bx(w,h,d),m,0,h/2,0),B(Bx(w*1.02,.1,d*1.1),new THREE.MeshBasicMaterial({color:0xff6a2a}),0,h*.5,0))}
 try{H.outlineify(g)}catch(e){}return g}
/* a solid line of wall (centre x,z; facing angle a: the wall runs across a) */
function raiseWall(x,z,a,len,h,life,kind,owner){const m=wallMesh(kind||'stone',len,h,.8);return dwAdd({x,z,a:a,w:len,d:.8,h,life,mesh:m,owner})}
function raisePillar(x,z,r,h,life,kind,owner){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:kind==='hell'?0x3a2a30:0xe8e2d4,roughness:.7,flatShading:true});g.add(B(Cy(r,r*1.1,h,10),m,0,h/2,0),B(Tr(r*1.05,.08,4,16),new THREE.MeshBasicMaterial({color:kind==='hell'?0xff6a2a:0x5ad8ff}),0,h*.8,0,PI/2),B(Cy(r*1.2,r*1.2,.3,10),m,0,h,0));try{H.outlineify(g)}catch(e){}
 return dwAdd({x,z,r,h,life,mesh:g,owner})}

/* =====================================================================  THE OPEN SKY  =====================================================================
   In Book IV the sky is real. Off the edge of a deck, bridge or island there is only cloud: fall and you lose a quarter of your
   health and wake on the last safe ground. Foes can be knocked off too (they do not come back). */
{const _v=voidFall;voidFall=function(){if(!inB4())return _v.apply(this,arguments);
 const dmg=Math.max(20,Math.round(P.max*.25));P.hp-=dmg;sparks.emit(P.x,P.y+.5,P.z,0xeef2f6,26,7,.3,.8,-3);tone(220,.5,'sine',.06,-160);
 try{hurtEl.style.opacity=1;setTimeout(()=>hurtEl.style.opacity=0,220)}catch(e){}
 if(P.hp<=0){P.hp=0;die();return}const s=P.safe||S.spawn;P.x=s.x;P.z=s.z;P.y=(s.y!==undefined?s.y:gY(s.x,s.z))+.4;P.vy=0;P.vx=P.vz=0;P.kx=P.kz=0;P.inv=1.2;
 try{toast('You fall through the clouds… <b>−'+dmg+' HP</b> (a quarter of your health)','bad')}catch(e){}try{updateHud()}catch(e){}}}
/* foes do not wander off an edge on their own, but a knockback can still throw them over it */
{const _m=moveActor;moveActor=function(a,mx,mz,dt,j){if(a!==P&&!a.fly&&!a.boss&&!a.wall&&typeof S!=='undefined'&&S&&S.b4sky&&RT.terr){const nx=a.x+mx,nz=a.z+mz;if(gY(nx,nz)<a.y-3&&Math.hypot(a.kx||0,a.kz||0)<4){mx=0;mz=0}}return _m.call(this,a,mx,mz,dt,j)}}
function edgeFalls(){if(!skyOn())return;for(const e of ENEM){if(e.dead||e.fly||e.boss||e.wall||e.pup)continue;if(gY(e.x,e.z)<-20&&e.y<-4){e.y-=.4;try{dmgNum(e.x,e.y+2,e.z,'FELL!','crit')}catch(x){}try{killEnemy(e)}catch(x){}}}}

/* ---------- moods: an open sky (bright, far horizon), a gale, the shade below the kingdom, the inside of the pillar ---------- */
Object.assign(H.MOODS,{
 skyday:{n:'Open Sky',top:.55,hor:.9,hemiI:.62,sunI:.95,fog:.0036,exp:.98,stars:0,sunDir:[24,20,-16],warm:1,rim:.35,tc:0x2a5aa8,hc:0xffc8a8,gc:0xfff0d0},
 skydusk:{n:'Sky at Dusk',top:.6,hor:.9,hemiI:.6,sunI:.9,fog:.0042,exp:1.0,stars:.25,sunDir:[-30,8,-20],warm:1,rim:.45,tc:0x2a2a6a,hc:0xff8ab0,gc:0xffb070},
 skygale:{n:'Gale',top:.75,hor:.85,hemiI:.62,sunI:.7,fog:.0058,exp:1.0,stars:0,sunDir:[10,24,10],warm:0,rim:.35,tc:0x34406a,hc:0x9aa8c8,gc:0xd8e4ff},
 undersky:{n:'The Undersky',top:.15,hor:.5,hemiI:.48,sunI:.42,fog:.0125,exp:1.15,stars:0,sunDir:[4,30,2],warm:1,rim:.55,tc:0x0a0c14,hc:0x6a4a3a,gc:0xffb070},
 archive:{n:'Inside the Column',top:.1,hor:.55,hemiI:.62,sunI:.65,fog:.0105,exp:1.12,stars:.1,sunDir:[0,30,-2],warm:1,rim:.5,tc:0x1a1410,hc:0xb08a4a,gc:0xffe6a0},
 grace:{n:'The Grace',top:.6,hor:.9,hemiI:.7,sunI:1.0,fog:.0042,exp:1.02,stars:.4,sunDir:[0,30,-10],warm:1,rim:.6,tc:0x3a2a7a,hc:0xffd8a0,gc:0xfff2c0}});

/* ---------- the sky environment (built once per scene load, lives in the scene's root) ---------- */
let SKYG=null,SKYT=[];
const cloudTex=(()=>{let t=null;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<40;i++){const px=Math.random()*128,py=Math.random()*128,r=10+Math.random()*30,g=x.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}})();
/* the lowest floor anyone can stand on in this scene (terrain below -50 is open sky) */
function b4FloorMin(){let m=0;try{const T=RT.terr,w=(S.w||112)/2,d=(S.d||200)/2;for(let x=-w;x<=w;x+=4)for(let z=-d;z<=d;z+=4){const h=T.H(x,z);if(h>-50&&h<m)m=h}}catch(e){}return m}
function buildSky(kind){SKYT=[];const G=new THREE.Group();G.userData.noBatch=1;G.userData.noPick=1;const W=(S.w||112)+400,D=(S.d||200)+400;
 const shade=kind==='undersky',inside=kind==='archive';
 if(!inside){/* the cloud sea far below (or, under the kingdom, the cloud ceiling far above) */
  const tex=cloudTex();tex.repeat.set(10,10);const cm=new THREE.MeshBasicMaterial({color:shade?0x3a3448:(kind==='skygale'?0xc8d0e4:0xfff2ea),map:tex,transparent:true,opacity:shade?.55:.95,depthWrite:false,fog:true});
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(W,D),cm);sea.rotation.x=-PI/2;sea.position.y=shade?62:-16;if(shade)sea.rotation.x=PI/2;G.add(sea);
  const sea2=new THREE.Mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshBasicMaterial({color:shade?0x1a1620:(kind==='skydusk'?0xffb0c8:0xdfe8f8),transparent:true,opacity:shade?.9:1,fog:true}));sea2.rotation.x=shade?PI/2:-PI/2;sea2.position.y=shade?70:-22;G.add(sea2);
  SKYT.push(dt=>{tex.offset.x+=dt*.004;tex.offset.y+=dt*.0016});
  /* puffs: big soft cloud banks below and around */
  /* They rise out of the cloud sea but always stay below the lowest floor you can walk on, so they frame the islands without
     ever filling the camera. A puff the camera drops into (a fall off the edge) hides until the camera is clear of it. */
  if(!shade){const fl=b4FloorMin(),cap=Math.min(-11,fl-5),n=OPT&&OPT.fx===0?10:26;
   for(let i=0;i<n;i++){const r=6+Math.random()*7,s=1.2+Math.random()*.9,p=B4M.cloudPuff?B4M.cloudPuff(r,i+11):null;if(!p)break;const R=r*s,top=cap-Math.random()*7;
    const a=Math.random()*TAU,d=40+Math.random()*120;p.scale.multiplyScalar(s);p.position.set(Math.sin(a)*d*.6,top-1.35*R,Math.cos(a)*d);p.userData.R=R;p.userData.noBatch=1;G.add(p);
    const sp=.4+Math.random()*.8;SKYT.push(dt=>{p.position.x+=dt*sp;if(p.position.x>W/2)p.position.x=-W/2;
     const c=CAM.position,dx=c.x-p.position.x,dz=c.z-p.position.z;p.visible=!(c.y<top+3&&dx*dx+dz*dz<(2.3*R)*(2.3*R))})}}}
 /* the far kingdom: distant islands, pillars, ships drifting by */
 if(!inside){const far=(shade||inB5())?[]:[['island2',{r:14,seed:3}],['skypillar',{}],['island2',{r:10,seed:9,hell:1}],['minaret',{}],['monolith',{}],['island2',{r:12,seed:5,fall:1}]];
  far.forEach(([k,o],i)=>{try{const m=mkModel(k,o);const a=(i/far.length)*TAU+.4,d=150+(i%3)*40;m.position.set(Math.sin(a)*d,(k==='island2'?20:-30)+(i%2)*14,Math.cos(a)*d);m.scale.multiplyScalar(k==='island2'?1.6:2.2);G.add(m)}catch(e){}});
  const ships=(shade||inB5())?[]:['zeppelin','galleon','warship','zeppelin'];ships.forEach((k,i)=>{try{const m=mkModel(k,{});const r0=120+i*30,y0=28+i*9,sp=(.018+i*.006)*(i%2?1:-1),a0=i*1.7;m.scale.multiplyScalar(k==='zeppelin'?1.4:1);G.add(m);SKYT.push((dt,t)=>{const a=a0+t*sp;m.position.set(Math.sin(a)*r0,y0+Math.sin(t*.3+i)*2,Math.cos(a)*r0);m.rotation.y=a+(sp>0?PI/2:-PI/2)})}catch(e){}})}
 if(shade){/* the undersides of the sky kingdom hang overhead: rock, pillar roots, hanging chains and dripping light */
  const rk=new THREE.MeshStandardMaterial({color:0x3a3036,roughness:.95,flatShading:true}),ro=new THREE.MeshStandardMaterial({color:0x5a3a2a,roughness:.9,flatShading:true}),gl=new THREE.MeshBasicMaterial({color:0xffb347});
  for(let i=0;i<9;i++){const g=new THREE.Group();const x=(i%3-1)*70+rr(-15,15),z=(Math.floor(i/3)-1)*90+rr(-20,20),y=40+rr(0,14),r=18+rr(0,14);
   const rock=B(Co(r,r*1.6,8),rk,0,0,0,PI);g.add(rock);for(let k=0;k<6;k++){const a=k/6*TAU;g.add(B(Co(r*.25,r*.9,5),rk,Math.cos(a)*r*.6,-r*.5,Math.sin(a)*r*.6,PI))}
   for(let k=0;k<10;k++){const a=Math.random()*TAU,d=Math.random()*r*.8,L=6+Math.random()*14;g.add(B(Cy(.15,.3,L,4),ro,Math.cos(a)*d,-L/2-r*.2,Math.sin(a)*d))}
   for(let k=0;k<5;k++){const a=Math.random()*TAU,d=Math.random()*r*.7;g.add(B(Sp(.4,6),gl,Math.cos(a)*d,-r*.6-Math.random()*4,Math.sin(a)*d));}
   g.add(B(Cy(3,4,60,8),new THREE.MeshStandardMaterial({color:0xcfc6b6,roughness:.8,flatShading:true}),0,30,0));g.position.set(x,y,z);G.add(g)}}
 RT.root.add(G);SKYG=G;for(const f of SKYT)try{f(0,typeof TIME!=='undefined'?TIME:0)}catch(e){}return G}
function skyTick(dt){if(!SKYG||!SKYG.parent)return;for(const f of SKYT)try{f(dt,TIME)}catch(e){}}

/* ---------- wind lanes (sky chapters): strips that shove you along; a gust can carry you off an edge ---------- */
const WIND=[];
function windAdd(x,z,w,l,a,force,life,col){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:col||0xdfe8ff,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,l),m);pl.rotation.x=-PI/2;g.add(pl);const st=[];for(let i=0;i<8;i++){const s=B(Bx(.08,.05,1.6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),rr(-w/2,w/2),.3,rr(-l/2,l/2));g.add(s);st.push(s)}
 g.position.set(x,gY(x,z)+.1,z);g.rotation.y=a;RT.root.add(g);const o={g,x,z,w,l,a,force,life:life||1e9,t:0,st};WIND.push(o);return o}
function windTick(dt){for(let i=WIND.length-1;i>=0;i--){const o=WIND[i];o.t+=dt;for(const s of o.st){s.position.z+=dt*o.force*1.6;if(s.position.z>o.l/2)s.position.z=-o.l/2}
  if(o.t>o.life){try{o.g.parent.remove(o.g)}catch(e){}WIND.splice(i,1);continue}
  const dx=P.x-o.x,dz=P.z-o.z,c=Math.cos(o.a),s=Math.sin(o.a),lx=dx*c-dz*s,lz=dx*s+dz*c;
  if(Math.abs(lx)<o.w/2&&Math.abs(lz)<o.l/2&&!P.dead&&!(P.block&&iam('tavi'))){const k=(P.grounded?1:1.4)*(iam('tavi')?.5:1);P.kx=(P.kx||0)+Math.sin(o.a)*o.force*k*dt*2;P.kz=(P.kz||0)+Math.cos(o.a)*o.force*k*dt*2}}}
function windClear(){for(const o of WIND)try{o.g.parent.remove(o.g)}catch(e){}WIND.length=0}

/* ---------- custom interactions (E / the interact button): rising pillars, sun-wells, portals, the hub's people ---------- */
const INTER=[];
{const _ui=updInteract;updInteract=function(dt){const r=_ui.apply(this,arguments);try{if(!P.dead&&!transition&&INTER.length){let best=nearI&&nearI.o?Math.hypot(nearI.o.x-P.x,nearI.o.z-P.z):1e9,pick=null;
  for(const c of INTER){if(c.on&&!c.on())continue;const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<c.r&&d<best){best=d;pick=c}}
  if(pick){nearI={type:'b4',o:{x:pick.x,z:pick.z},label:typeof pick.label==='function'?pick.label():pick.label,act:pick.act};const pr=$('prompt');pr.innerHTML='<kbd>E</kbd> '+nearI.label;pr.classList.remove('lock');pr.classList.add('on')}}}catch(e){}return r}}
/* =====================================================================  PER-FRAME TICK  ===================================================================== */
const TICKS=[],CLEARS=[];
const onTick=f=>TICKS.push(f),onClear=f=>CLEARS.push(f);
{const _u=updKit2;updKit2=function(dt){const r=_u.apply(this,arguments);try{if(playOn){dwTick(dt);if(inB4()){windTick(dt);skyTick(dt);edgeFalls()}for(const f of TICKS)try{f(dt)}catch(e){console.warn('[b4 tick]',e)}}}catch(e){console.warn('[b4]',e)}return r}}
{const _c=clearKitFx;clearKitFx=function(){try{dwClear();windClear();for(const f of CLEARS)try{f()}catch(e){}}catch(e){}return _c.apply(this,arguments)}}
/* each Book IV scene builds its sky when play begins */
/* Bright sky scenes (white cloudstone under an open sky) bloomed into a white haze with the default bright-pass, so the
   sky moods raise the bloom threshold and soften its strength; every other scene keeps the player's own settings. */
const B4GLOW={skyday:1,skydusk:1,skygale:1,grace:1};
function b4Post(){try{const on=inB4()&&B4GLOW[S.b4env||'skyday'];post.cfg.thr=on?1.2:.8;post.cfg.bloom=OPT.bloom*(on?.6:1)}catch(e){}}
{const _ao=applyOpt;applyOpt=function(){const r=_ao.apply(this,arguments);b4Post();return r}}
{const _bp=beginPlay;beginPlay=function(o){const r=_bp.apply(this,arguments);b4Post();try{SKYG=null;SKYT=[];if(inB4()){buildSky(S.b4env||'skyday');for(const f of B4BEGIN)try{f()}catch(e){console.warn('[b4 begin]',e)}}}catch(e){console.warn('[b4 sky]',e)}return r}}
const B4BEGIN=[];

/* ---- g2_enemies.js ---- */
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
 apollyx:(g,P4,t)=>{const u=g.userData;if(!P4.legs)return;const dt=u._at===undefined?0:Math.min(.1,Math.max(0,t-u._at));u._at=t;const p=g.getWorldPosition(new THREE.Vector3());
  const v=u._ap&&dt>0?Math.min(8,p.distanceTo(u._ap)/dt):0;u._ap=p;u._av=(u._av||0)+(v-(u._av||0))*Math.min(1,dt*6);const k=Math.min(1,u._av/1.2);u._ph=(u._ph||0)+dt*(2.2+u._av*2.4);
  /* six legs, two alternating tripods: a swinging leg lifts and reaches forward, the planted ones push back */
  P4.legs.forEach((L,i)=>{if(L.userData.ry0===undefined)L.userData.ry0=L.rotation.y;const up=L.children[0],ph=u._ph+(i%2?Math.PI:0),sw=Math.sin(ph);
   L.rotation.y=L.userData.ry0+sw*.22*k;if(up){if(up.userData.rz0===undefined)up.userData.rz0=up.rotation.z;up.rotation.z=up.userData.rz0+Math.max(0,Math.cos(ph))*.16*k+Math.sin(t*1.6+i)*.02}});
  if(P4.carriage){if(P4.carriage.userData.y0===undefined)P4.carriage.userData.y0=P4.carriage.position.y;P4.carriage.position.y=P4.carriage.userData.y0+Math.abs(Math.sin(u._ph))*.05*k}},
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

/* ---- g3_bosses.js ---- */
/* =====================================================================================================
   BOOK IV · BOSSES · seven bosses far larger, tougher and harder-hitting than anything in Books I–III, each with its own phases:
   Columnar (3) · Aquilon (3) · Apollyx (3) · the Census Engine (3) · Deceval (3) · the First Legate (4) · Optimar, a raid boss (5)
   ===================================================================================================== */
const BD4=Object.fromEntries(B4D.BOSSES.map(x=>[x.key,x]));
const PHN={};for(const b of B4D.BOSSES)PHN[b.key]=b.phases.map(p=>p[0]);
const stunP4=(t,txt)=>{if(P.dead||P.inv>0||P.roll>0)return false;P.stunT=Math.max(P.stunT||0,t);try{endAct()}catch(x){}P.dash=null;P.leap=null;try{dmgNum(P.x,P.y+2.4,P.z,txt||'STUNNED','crit')}catch(x){}return true};
const pHere=()=>[TX,TZ];
const lead4=k=>inArena4(TX+(P.vx||0)*k,TZ+(P.vz||0)*k);
const nearPt4=r=>{const a=Math.random()*TAU,d=Math.random()*r;return inArena4(TX+Math.sin(a)*d,TZ+Math.cos(a)*d)};
/* the arena the boss stands in (the boss room's rectangle) */
const arenaOf=e=>{if(!e.ar){const R=(S.b4rooms||[]).find(r=>e.home&&e.home.x>=r.x0-1&&e.home.x<=r.x1+1&&e.home.z>=r.z0-1&&e.home.z<=r.z1+1);e.ar=R||{x0:-S.w/2+3,x1:S.w/2-3,z0:-S.d/2+3,z1:S.d/2-3}}return e.ar};
const inAr=(e,x,z)=>{const A=arenaOf(e);return[clamp(x,A.x0+1.5,A.x1-1.5),clamp(z,A.z0+1.5,A.z1-1.5)]};
const arC=e=>{const A=arenaOf(e);return[(A.x0+A.x1)/2,(A.z0+A.z1)/2]};
/* a spot on solid arena deck (v1.7.6): the deck under it and all round it (radius rr) sits at the boss's floor height, inside the arena.
   Pillars and anchors are placed here, so none can stand over the open sky or drop out of reach. */
function deckSpot(e,x,z,rr){const A=arenaOf(e),hx=e.home?e.home.x:e.x,hz=e.home?e.home.z:e.z,fy=gY(hx,hz);
 const ok=(px,pz)=>{if(px<A.x0+rr||px>A.x1-rr||pz<A.z0+rr||pz>A.z1-rr)return false;if(Math.abs(gY(px,pz)-fy)>1)return false;for(let k=0;k<8;k++){const a=k/8*TAU;if(Math.abs(gY(px+Math.sin(a)*rr,pz+Math.cos(a)*rr)-fy)>1)return false}return true};
 if(ok(x,z))return[x,z];const[cx,cz]=arC(e);
 for(let s=1;s<=14;s++){const t=s/14,mx=x+(cx-x)*t,mz=z+(cz-z)*t;if(ok(mx,mz))return[mx,mz];for(let k=0;k<8;k++){const a=k/8*TAU,px=mx+Math.sin(a)*s*.7,pz=mz+Math.cos(a)*s*.7;if(ok(px,pz))return[px,pz]}}
 for(let r=3;r<=14;r+=1.5)for(let k=0;k<12;k++){const a=k/12*TAU,px=hx+Math.sin(a)*r,pz=hz+Math.cos(a)*r;if(ok(px,pz))return[px,pz]}return[hx,hz]}
/* a rectangular warning (for grid lasers, collapsing span tiles, beams) */
function rectTele(x,z,w,d,a,T,col,fn){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:col||0xff3a4a,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));m.rotation.order='YXZ';m.rotation.y=a||0;m.rotation.x=-PI/2;m.position.set(x,gY(x,z)+.14,z);
 const rg=new THREE.Mesh(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w,d)),new THREE.LineBasicMaterial({color:col||0xff3a4a}));m.add(rg);RT.root.add(m);TELE.push({m,x,z,r:0,t:0,tt:T,fn,own:(CUR_E&&!CUR_E.dead)?CUR_E:null});return m}
const inRect=(px,pz,x,z,w,d,a)=>{const dx=px-x,dz=pz-z,c=Math.cos(a||0),s=Math.sin(a||0),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<w/2&&Math.abs(lz)<d/2};
function beamHit(x,z,w,d,a,dmg,col,jumpable){if(P.dead)return;if(inRect(P.x,P.z,x,z,w+P.r,d+P.r,a)&&(!jumpable||P.y-gY(P.x,P.z)<1.1))hurtPlayer(dmg,x,z,4);const g=new THREE.Mesh(new THREE.BoxGeometry(w,.5,d),new THREE.MeshBasicMaterial({color:col||0xff4fd8,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));g.rotation.y=a||0;g.position.set(x,gY(x,z)+.35,z);RT.root.add(g);TMR.push({t:.25,fn:()=>{try{RT.root.remove(g)}catch(e){}}})}
/* a sweeping beam that rotates around a point (Herald's Gaze, Carve the Victory, Aqueduct light) */
const SWEEP=[];
function sweep(o){const g=new THREE.Group(),len=o.len||20,m=new THREE.Mesh(new THREE.BoxGeometry(o.w||1,.4,len),new THREE.MeshBasicMaterial({color:o.col||0x5ad8ff,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.z=len/2;g.add(m);g.position.set(o.x,o.y!==undefined?o.y:gY(o.x,o.z)+.4,o.z);g.rotation.y=o.a0;RT.root.add(g);
 const s=Object.assign({g,m,t:0,warn:o.warn||.8,dur:o.dur||2,hitT:0,own:o.own||null},o,{len});SWEEP.push(s);return s}
onTick(dt=>{for(let i=SWEEP.length-1;i>=0;i--){const s=SWEEP[i];s.t+=dt;if(s.own&&s.own.dead){try{RT.root.remove(s.g)}catch(e){}SWEEP.splice(i,1);continue}
  const live=s.t>s.warn,k=live?Math.min(1,(s.t-s.warn)/s.dur):0;s.g.rotation.y=s.a0+(s.a1-s.a0)*k;s.m.material.opacity=live?.75:.12+.2*(s.t/s.warn);if(s.follow){s.g.position.set(s.own.x,s.g.position.y,s.own.z)}
  if(live&&!P.dead){s.hitT-=dt;const a=s.g.rotation.y,dx=P.x-s.g.position.x,dz=P.z-s.g.position.z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
   if(al>0&&al<s.len&&pe<(s.w||1)/2+P.r&&s.hitT<=0&&(!s.jump||P.y-gY(P.x,P.z)<1.1)){s.hitT=.45;hurtPlayer(s.dmg,s.g.position.x,s.g.position.z,5)}}
  if(s.t>s.warn+s.dur){try{RT.root.remove(s.g)}catch(e){}SWEEP.splice(i,1)}}});
onClear(()=>{for(const s of SWEEP)try{RT.root.remove(s.g)}catch(e){}SWEEP.length=0});
/* boomerang discs (Optimar's laurel discs) */
const DISC=[];
function disc(e,a,o){const m=new THREE.Mesh(GEO4.disc,new THREE.MeshBasicMaterial({color:o.col||0x9dff7a}));m.add(halo(o.col||0x9dff7a,2,0,0,0,.9));m.scale.setScalar(o.size||2);m.rotation.x=PI/2;RT.root.add(m);
 DISC.push({m,e,x:e.x,z:e.z,y:e.y+(o.oy||2),a,sp:o.sp||14,t:0,out:o.out||1.2,curve:o.curve||1.2,dmg:o.dmg,hitT:0})}
onTick(dt=>{for(let i=DISC.length-1;i>=0;i--){const d=DISC[i];d.t+=dt;if(d.e.dead||d.t>4){try{RT.root.remove(d.m)}catch(e){}DISC.splice(i,1);continue}
  if(d.t<d.out){d.a+=d.curve*dt;d.x+=Math.sin(d.a)*d.sp*dt;d.z+=Math.cos(d.a)*d.sp*dt}else{const dx=d.e.x-d.x,dz=d.e.z-d.z,l=Math.hypot(dx,dz)||1;if(l<2){try{RT.root.remove(d.m)}catch(e){}DISC.splice(i,1);continue}d.x+=dx/l*d.sp*1.2*dt;d.z+=dz/l*d.sp*1.2*dt}
  d.m.position.set(d.x,d.y,d.z);d.m.rotation.z+=dt*12;d.hitT-=dt;if(d.hitT<=0&&Math.hypot(P.x-d.x,P.z-d.z)<1.4+P.r&&Math.abs(P.y+1-d.y)<2){d.hitT=.6;hurtPlayer(d.dmg,d.x,d.z,5)}}});
onClear(()=>{for(const d of DISC)try{RT.root.remove(d.m)}catch(e){}DISC.length=0});
const radial=(e,n,sp,dmg,col,shape,a0,oy)=>{a0=a0===undefined?Math.random()*TAU:a0;for(let i=0;i<n;i++)shoot(e.x+Math.sin(a0+i*TAU/n)*e.r*.8,e.y+(oy||1.2),e.z+Math.cos(a0+i*TAU/n)*e.r*.8,a0+i*TAU/n,{sp,dmg,col,shape,life:4})};
const lineBooms=(x,z,a,n,step,r,T,stg,dmg,col)=>{for(let i=1;i<=n;i++){const px=x+Math.sin(a)*i*step,pz=z+Math.cos(a)*i*step;telegraph(px,pz,r,T+i*stg,()=>boomAt(px,pz,r,dmg,col),col)}};
const phTitle=(e,i,sub)=>{try{if(typeof nv==='function')nv('Crown Break',{pal:nvPal(e.hc),s:Math.max(1.2,e.h/3),x:e.x,y:e.y+e.h*.5,z:e.z,prio:1})}catch(x){}try{const n=PHN[e.kind]&&PHN[e.kind][i-1];titleCard(BD4[e.kind].name.toUpperCase(),n||('PHASE '+i),sub||'');sfx(70,1,'sawtooth',.08,40);CY.shake=Math.max(CY.shake,.9);sparks.ring(e.x,e.y+3,e.z,e.hc,50,12,.3,.8)}catch(x){}};
const bossSay=(e,txt)=>{try{toast('<b>'+E(BD4[e.kind].name)+'</b>: '+txt,'bad')}catch(x){}};
const rem=(e,k)=>{e.mcd=e.mcd||{};e.mcd[k]=0};

/* ---------- the phase engine: each Book IV boss changes phase at fixed health marks and only uses that phase's moves ---------- */
const PHS={columnar:[.66,.33],aquilon:[.6,.25],apollyx:[.6,.3],census:[.6,.3],deceval:[.6,.25],legate:[.7,.4,.15],optimar:[.8,.6,.35,.1]};
const PHENTER={};const BTICK={};const BDMG={};
function phaseCheck(e){const marks=PHS[e.kind];if(!marks)return;e.ph=e.ph||1;const f=e.hp/e.max;while(e.ph<=marks.length&&f<marks[e.ph-1]){e.ph++;try{(PHENTER[e.kind]||(()=>{}))(e,e.ph)}catch(x){console.warn('[b4 phase]',x)}}}
{const _bp=bossPick;bossPick=function(e,D,dp,hpf){if(e&&PHS[e.kind]){phaseCheck(e);if(e.hold>TIME||e.noAtk)return null;const ph=e.ph||1;const ms=D.moves.filter(m=>!m[2]||!m[2].ph||m[2].ph.includes(ph));if(!ms.length)return null;return _bp.call(this,e,Object.assign({},D,{moves:ms}),dp,hpf)}return _bp.apply(this,arguments)}}
onTick(dt=>{for(const e of ENEM){if(e.dead||!PHS[e.kind]||!e.engaged)continue;phaseCheck(e);const f=BTICK[e.kind];if(f)try{f(e,dt)}catch(x){console.warn('[b4 btick]',x)}}});
{const _he=hurtEnemy;hurtEnemy=function(e,dmg,dx,dz,kb,crit){try{if(e&&!e.dead){if(e.invuln4){if(!e._it||TIME-e._it>.6){e._it=TIME;try{dmgNum(e.x,e.y+e.h*.7,e.z,e.invTxt||'IMMUNE','')}catch(x){}}return}const f=BDMG[e.kind];if(f)dmg=f(e,dmg,dx||0,dz||0);if(e.expo4>TIME)dmg*=1.3}}catch(x){}return _he.call(this,e,dmg,dx,dz,kb,crit)}}

/* =====================================================================  COLUMNAR · THE SPIRAL HERALD  ===================================================================== */
Object.assign(BM,{
 b4march:{T:1,tick(e,dt){faceT(e,dt,1)},fire(e){summon4(e,e.ph>=2?['echo','echo','legionary']:['echo','echo'],e.ph>=2?3:2,0xeef2f6,5);bossSay(e,'the frieze turns and its legionaries step down.')},cd:()=>1.4},
 b4spiral:{T:.6,tick(e,dt){faceT(e,dt,1)},fire(e){e.sa=Math.random()*TAU;e.st2=0},act:2.4,actTick(e,dt){e.st2-=dt;if(e.st2<=0){e.st2=e.ph>=3?.1:.14;const dir=e.ph>=3?-1:1;e.sa+=.45*dir;const arms=e.ph>=3?4:3;for(let i=0;i<arms;i++){const a=e.sa+i*TAU/arms;shoot(e.x+Math.sin(a)*2.8,e.y+2+((i%3))*1.6,e.z+Math.cos(a)*2.8,a,{sp:9,dmg:e.dmg*.4,col:0xeef2f6,shape:'tile',life:4,vy:-.4})}}},cd:()=>1.2},
 b4pillarfall:{T:.9,start(e){const n=e.ph>=2?5:3;e.pf=[];for(let i=0;i<n;i++){const[x,z]=i?nearPt4(9):lead4(.8);e.pf.push([x,z]);telegraph(x,z,2,1.4,()=>{boomAt(x,z,2.2,e.dmg*.9,0xeef2f6);raisePillar(x,z,1.1,4.5,6,'',e)},0x1c2440)}try{toast('Shadows fall across the steppe: <b>pillars are coming down!</b>','bad')}catch(x){}},tick(e,dt){faceT(e,dt,1)},fire(e){CY.shake=Math.max(CY.shake,.4);sfx(60,.6,'sawtooth',.07,-20)},cd:()=>1.2},
 b4gaze:{T:.4,tick(e,dt){faceT(e,dt,1)},fire(e){const a0=FACE(TX-e.x,TZ-e.z)-1;sweep({x:e.x,z:e.z,y:gY(e.x,e.z)+1,a0,a1:a0+2,len:24,w:1.3,warn:.8,dur:1.8,dmg:e.dmg*.8,col:0x5ad8ff,own:e,jump:1});if(e.ph>=3)TM(1.4,()=>{const b=FACE(TX-e.x,TZ-e.z)+1;sweep({x:e.x,z:e.z,y:gY(e.x,e.z)+1,a0:b,a1:b-2,len:24,w:1.3,warn:.6,dur:1.6,dmg:e.dmg*.8,col:0xff4fd8,own:e,jump:1})});try{toast('The Herald’s Gaze sweeps: <b>jump the beam</b>!','bad')}catch(x){}},cd:()=>1.1}});
PHENTER.columnar=(e,ph)=>{if(ph===2){phTitle(e,2,'The pillar rises into the clouds');e.g.userData.bandK=2.6;try{if(SKYG){const sea=SKYG.children[0],sea2=SKYG.children[1];let t=0;TMR.push({t:0,fn:function step(){t+=.05;if(sea)sea.position.y=-16+Math.min(1,t/3)*12;if(sea2)sea2.position.y=-22+Math.min(1,t/3)*12;if(t<3)TMR.push({t:.05,fn:step})}})}}catch(x){}
  e.invuln4=1;e.invTxt='THE FRIEZE HOLDS';const add=summon4(e,['echo','echo','legionary'],3,0xeef2f6,7);for(const a of add){a.frieze=1;a.hp=a.max=Math.round(a.max*1.5)}e.frz=add;bossSay(e,'the carved legionaries hold the band. <b>Break them</b> to reach the Herald.')}
 if(ph===3){phTitle(e,3,'The blank band lights up');e.invuln4=0;e.g.userData.bandK=4;const[cx,cz]=arC(e),A=arenaOf(e),half=Math.random()<.5?-1:1;for(let x=A.x0+3;x<A.x1;x+=5)for(let z=A.z0+3;z<A.z1;z+=5)if(Math.sign(x-cx)===half)patch(x,z,2.8,60,{col:0x1c2440,noHeal:true,slow:.85,arm:1});bossSay(e,'shade spreads across half the crown. In the shade your health will not return.')}};
BTICK.columnar=(e,dt)=>{if(e.ph===2&&e.frz&&e.invuln4&&e.frz.every(a=>a.dead)){e.invuln4=0;e.expo4=TIME+4;e.stun=Math.max(e.stun||0,2);try{dmgNum(e.x,e.y+e.h*.6,e.z,'THE BAND BREAKS · STRIKE','crit');toast('The frieze is broken: <b>strike the Herald!</b>','good')}catch(x){}}
 if(e.ph>=3){e.gz=(e.gz||4)-dt;if(e.gz<=0){e.gz=5;const a0=FACE(TX-e.x,TZ-e.z)+1.4;sweep({x:e.x,z:e.z,y:gY(e.x,e.z)+1,a0,a1:a0-2.8,len:24,w:1.2,warn:.7,dur:2.2,dmg:e.dmg*.7,col:0xffe6a0,own:e,jump:1})}}};

/* =====================================================================  AQUILON · THE DREADNOUGHT EAGLE  ===================================================================== */
Object.assign(BM,{
 b4broadside:{T:.9,start(e){const a=e.f,sd=[-1,1];for(const s of sd){const ox=e.x+Math.cos(a)*s*5,oz=e.z-Math.sin(a)*s*5;lineBooms(ox,oz,a,7,2.4,1.5,1,.1,e.dmg*.7,0xff4fd8)}if(e.ph>=3){const b=a+PI/2;lineBooms(e.x,e.z,b,6,2.4,1.5,1.4,.1,e.dmg*.7,0xff4fd8);lineBooms(e.x,e.z,b+PI,6,2.4,1.5,1.4,.1,e.dmg*.7,0xff4fd8)}},tick(e,dt){faceT(e,dt,3)},fire(e){sfx(90,.5,'square',.08,-30);CY.shake=Math.max(CY.shake,.5)},cd:()=>1.2},
 b4gale:{T:.8,start(e){const A=arenaOf(e),[cx,cz]=arC(e),side=TX>cx?1:-1,w=A.x1-A.x0,l=A.z1-A.z0;for(let i=0;i<3;i++){const z=A.z0+l*(i+.5)/3;windAdd(cx,z,w,l/3-1.5,side*PI/2,11+(e.ph>=3?4:0),3.2,0xdfe8ff)}try{toast('<b>Propeller Gale</b>: brace against the wind or be blown off the deck!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,3)},fire(e){sfx(160,1.2,'sawtooth',.04,60)},cd:()=>1.3},
 b4talon:{T:.8,start(e){e.dir=FACE(TX-e.x,TZ-e.z);e.f=e.dir;e.tele=lineTele(22,4)},tick(e,dt){e.f+=angd(e.f,FACE(TX-e.x,TZ-e.z))*Math.min(1,dt*1.2);e.dir=e.f;lineUpd(e,e.t/.8)},fire(e){cleanTele(e);e.hitC=0;e.hover0=e.hover;e.hover=.3},act:.9,actTick(e,dt){const p={x:e.x+Math.sin(e.dir)*26*dt,z:e.z+Math.cos(e.dir)*26*dt};const[x,z]=inAr(e,p.x,p.z);e.x=x;e.z=z;flyY(e,dt);
  if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.8&&Math.abs(P.y-e.y)<3)e.hitC=hurtPlayer(e.dmg*1.3,e.x,e.z,14)?1:0},end(e){e.hover=e.ph>=2?.6:e.hover0||1;if(e.ph>=2){e.perch=TIME+2.6;try{dmgNum(e.x,e.y+e.h,e.z,'PERCHED · STRIKE','crit')}catch(x){}}},cd:()=>1},
 b4search:{T:.5,start(e){e.sl=[]},tick(e,dt){faceT(e,dt,3)},fire(e){e.slt=0;e.sx=TX;e.sz=TZ;try{toast('The <b>Searchlight</b> marks you: keep moving!','bad')}catch(x){}},act:2.6,actTick(e,dt){e.sx+=(TX-e.sx)*Math.min(1,dt*1.6);e.sz+=(TZ-e.sz)*Math.min(1,dt*1.6);e.slt-=dt;try{sparks.ring(e.sx,gY(e.sx,e.sz)+.2,e.sz,0xffffff,6,2.6,.1,.2)}catch(x){}
  if(e.slt<=0){e.slt=.42;const x=e.sx,z=e.sz;telegraph(x,z,2.2,1,()=>boomAt(x,z,2.2,e.dmg*.8,0xff4fd8),0xff4fd8)}},cd:()=>1.2}});
PHENTER.aquilon=(e,ph)=>{if(ph===2){phTitle(e,2,'Aquilon tears free of the ship');e.hover=7;e.fly=true;bossSay(e,'takes to the air. It lands only after a talon dive: <b>strike while it is perched</b>.')}
 if(ph===3){phTitle(e,3,'Crash course: the deck tilts and burns');e.hover=1;e.tilt=(Math.random()<.5?-1:1);bossSay(e,'rams the Imperatrix Ventorum! Keep your footing: the deck is sliding.');}};
BTICK.aquilon=(e,dt)=>{if(e.ph>=2&&e.ph<3){const target=(e.perch>TIME)?.6:7;e.hover+=(target-e.hover)*Math.min(1,dt*1.5)}
 if(e.ph>=3&&!P.dead){P.kx=(P.kx||0)+e.tilt*2.6*dt*2;e.bp=(e.bp||2)-dt;if(e.bp<=0){e.bp=1.4;const[x,z]=nearPt4(12);patch(x,z,2.2,7,{col:0xff6a2a,dmg:e.dmg*.22,tick:.5,arm:.6})}
  e.cn=(e.cn||4)-dt;if(e.cn<=0){e.cn=4.5;const A=arenaOf(e),z=TZ+rr(-3,3),x0=e.tilt>0?A.x0+1:A.x1-1;const a=e.tilt>0?PI/2:-PI/2;rectTele((A.x0+A.x1)/2,z,A.x1-A.x0,2.4,0,1.1,0xff6a2a,()=>{shoot(x0,gY(x0,z)+.6,z,a,{sp:16,dmg:e.dmg*.9,col:0x3a2a30,shape:'shell',size:2.2,life:3})});try{toast('A loose cannon rolls across the deck!','bad')}catch(x){}}}};
BDMG.aquilon=(e,dmg)=>{if(e.ph===2&&!(e.perch>TIME))return dmg*.35;return dmg};

/* =====================================================================  APOLLYX · THE BRIDGEWRIGHT  ===================================================================== */
Object.assign(BM,{
 b4span:{T:.9,start(e){const a=FACE(TX-e.x,TZ-e.z),n=e.ph>=2?5:4;e.sp2=[];for(let i=0;i<n;i++){const off=(i-(n-1)/2)*3.4,px=TX+Math.cos(a)*off-Math.sin(a)*2.5,pz=TZ-Math.sin(a)*off-Math.cos(a)*2.5;const[x,z]=inAr(e,px,pz);e.sp2.push([x,z]);rectTele(x,z,3.2,.9,a+PI/2,.9,0xdfe6f0)}},tick(e,dt){faceT(e,dt,3)},
  fire(e){const a=FACE(TX-e.x,TZ-e.z);for(const[x,z]of e.sp2){raiseWall(x,z,a+PI/2,3.2,3,5.5,'stone',e);TM(5.4,()=>boomAt(x,z,1.8,e.dmg*.7,0xdfe6f0))}try{toast('<b>Lay the Span</b>: walls assemble, then collapse. Get clear before they fall!','bad')}catch(x){}CY.shake=Math.max(CY.shake,.4)},cd:()=>1.2},
 b4crane:{T:.75,start(e){e.tele=lineTele(18,1.8)},tick(e,dt){faceT(e,dt,3);lineUpd(e,e.t/.75)},fire(e){cleanTele(e);const a=e.f,dx=TX-e.x,dz=TZ-e.z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
  if(al>0&&al<18&&pe<1.4&&P.roll<=0){P.kx=(P.kx||0)-Math.sin(a)*al*2;P.kz=(P.kz||0)-Math.cos(a)*al*2;hurtPlayer(e.dmg*.6,e.x,e.z,0);try{dmgNum(P.x,P.y+2,P.z,'HOOKED','crit')}catch(x){}}sfx(500,.3,'sawtooth',.05,-300)},cd:()=>.9},
 b4compass:{T:1.1,start(e){telegraph(e.x,e.z,7.5,1.1,null,0xc8913a);try{toast('<b>Compass Sweep</b>: get inside his reach or far outside it!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,1)},fire(e){shockwave(e.x,e.z,14,13,e.dmg*.9,0xc8913a,e.y);const dx=TX-e.x,dz=TZ-e.z,d=Math.hypot(dx,dz);if(d>2.6&&d<7.5&&Math.abs(P.y-e.y)<2)hurtPlayer(e.dmg,e.x,e.z,10);CY.shake=Math.max(CY.shake,.6)},cd:()=>1.2},
 b4rivets:{T:.7,tick(e,dt){faceT(e,dt,3)},fire(e){const n=e.ph>=3?12:9;for(let i=0;i<n;i++){const[x,z]=i?nearPt4(8):lead4(.7);lob4(e.x,e.y+6,e.z,x,z,1+i*.06,4,'rivet',0xff8a3a,1.5,()=>{boomAt(x,z,1.5,e.dmg*.6,0xff8a3a);if(Math.random()<.35)patch(x,z,1.2,4,{col:0xff8a3a,dmg:e.dmg*.15})})}},cd:()=>1.2}});
PHENTER.apollyx=(e,ph)=>{if(ph===2){phTitle(e,2,'He walls you in a ring of his own construction');const[cx,cz]=[(e.x+TX)/2,(e.z+TZ)/2],R=11,N=14;e.cage=[];for(let i=0;i<N;i++){const a=i/N*TAU;const[x,z]=inAr(e,cx+Math.sin(a)*R,cz+Math.cos(a)*R);const w=wallFoe('b4wall',x,z,a+PI/2,{life:18});if(w)e.cage.push(w)}bossSay(e,'builds a cage around you both. The walls are solid: <b>break them or use them</b>.')}
 if(ph===3){phTitle(e,3,'The span is falling apart');bossSay(e,'the span collapses on a rhythm. Read the rivets: <b>stay on the piers that are left</b>.')}};
BTICK.apollyx=(e,dt)=>{if(e.ph>=3){e.cl=(e.cl===undefined?2:e.cl)-dt;if(e.cl<=0){e.cl=3.2;const A=arenaOf(e),cs=6;const cells=[];for(let x=A.x0+cs/2;x<A.x1;x+=cs)for(let z=A.z0+cs/2;z<A.z1;z+=cs)if(Math.hypot(x-e.x,z-e.z)>5)cells.push([x,z]);
   cells.sort(()=>Math.random()-.5);const n=Math.round(cells.length*.28);for(let i=0;i<n;i++){const[x,z]=cells[i];rectTele(x,z,cs-.3,cs-.3,0,1.3,0xff8a3a,()=>holeAt(x,z,cs-.3,3.4))}}}};
/* a collapsed span tile: the deck tears open onto the sky far below for a few seconds (v1.7.3 look)
   - a torn, jagged break with hairline cracks running out across the deck
   - a dark shaft that falls away to open sky, with clouds slowly turning far below
   - a pulsing ember rim that marks the danger, and chunks of deck that tumble in as it opens
   The hazard itself is unchanged: the square of side s, for life seconds. */
const HOLES=[],HDEB=[];let HTX=null,HDG=null;window.NCM_B4HOLE=(x,z,s,l)=>holeAt(x,z,s,l);
function holeTex(){if(HTX)return HTX;let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,V=[];
 const mk=f=>{const c=document.createElement('canvas');c.width=c.height=256;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
 for(let v=0;v<3;v++){const pts=[],N=40,lo=26,hi=230;   // the hazard square fills the middle 80% of the texture
  for(let i=0;i<N;i++){const u=i/N*4,sd2=Math.floor(u),f=u-sd2;let x,y;if(sd2===0){x=lo+(hi-lo)*f;y=lo}else if(sd2===1){x=hi;y=lo+(hi-lo)*f}else if(sd2===2){x=hi-(hi-lo)*f;y=hi}else{x=lo;y=hi-(hi-lo)*f}
   const dx=128-x,dy=128-y,d=Math.hypot(dx,dy),j=(R()<.14?14+R()*12:1+R()*9);pts.push([x+dx/d*j,y+dy/d*j])}
  const path=g=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
  const base=mk(g=>{g.lineCap='round';g.lineJoin='round';
   for(let k=0;k<11;k++){const p=pts[Math.floor(R()*N)];let x=p[0],y=p[1],a=Math.atan2(y-128,x-128)+(R()-.5)*.9,w=2.6;g.strokeStyle='rgba(24,17,13,.8)';g.beginPath();g.moveTo(x,y);
    for(let q=0;q<5;q++){a+=(R()-.5)*.8;x+=Math.cos(a)*(4+R()*6);y+=Math.sin(a)*(4+R()*6);g.lineTo(x,y)}g.lineWidth=w;g.stroke()}
   g.save();path(g);g.clip();
   const gr=g.createRadialGradient(128,128,2,128,128,120);gr.addColorStop(0,'#b9d3f6');gr.addColorStop(.1,'#6688b8');gr.addColorStop(.24,'#1b2c4c');gr.addColorStop(.4,'#090f1c');gr.addColorStop(1,'#020203');g.fillStyle=gr;g.fillRect(0,0,256,256);
   for(let k=0;k<6;k++){const x=128+(R()-.5)*34,y=128+(R()-.5)*34,r=8+R()*12,c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba(240,246,255,.55)');c.addColorStop(1,'rgba(240,246,255,0)');g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)}
   /* the shaft walls: the same broken outline repeated smaller and darker, like girders and decking seen going down */
   for(let q=1;q<=4;q++){const k=1-q*.13;g.save();g.translate(128,128);g.scale(k,k);g.translate(-128,-128);path(g);g.strokeStyle='rgba(0,0,0,'+(.35+q*.1)+')';g.lineWidth=16/k;g.stroke();g.strokeStyle='rgba(120,96,70,'+(.32-q*.06)+')';g.lineWidth=1.6/k;g.stroke();g.restore()}
   path(g);g.strokeStyle='rgba(6,4,3,.98)';g.lineWidth=34;g.stroke();g.strokeStyle='rgba(46,34,25,.95)';g.lineWidth=12;g.stroke();g.strokeStyle='rgba(96,74,52,.9)';g.lineWidth=4;g.stroke();
   g.restore();path(g);g.strokeStyle='rgba(196,160,110,.95)';g.lineWidth=2.5;g.stroke()});
  const glow=mk(g=>{path(g);g.lineJoin='round';g.shadowColor='#ff5a14';g.shadowBlur=9;g.strokeStyle='rgba(255,128,48,.85)';g.lineWidth=2.6;g.stroke();g.shadowBlur=0;g.strokeStyle='rgba(255,226,180,.9)';g.lineWidth=1;g.stroke()});
  V.push({base,glow})}
 const cloud=mk(g=>{for(let k=0;k<18;k++){const a=R()*6.283,d=R()*58,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,r=14+R()*24,c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba(255,255,255,.6)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)}});
 return HTX={V,cloud}}
function holeAt(x,z,s,life){const T=holeTex(),v=T.V[Math.floor(Math.random()*3)],y=gY(x,z),G=new THREE.Group();
 const pm=(tex,sz,o,add,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:o,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,polygonOffset:true,polygonOffsetFactor:-2*k,polygonOffsetUnits:-4*k}));m.rotation.x=-PI/2;m.position.y=.012*k;m.renderOrder=4+k;G.add(m);return m};
 const base=pm(v.base,s/.797,1,false,1),cl=pm(T.cloud,s*.34,.55,false,2),gl=pm(v.glow,s/.797,.9,true,3);
 G.rotation.y=Math.floor(Math.random()*4)*PI/2;G.position.set(x,y+.06,z);G.scale.setScalar(.05);RT.root.add(G);
 HOLES.push({m:G,x,z,s,life,t:0,cl,gl,base});
 /* chunks of deck tumble into the break */
 if(!HDG)HDG=new THREE.BoxGeometry(1,1,1);for(let i=0;i<8;i++){const a=Math.random()*6.283,r=s*(.2+Math.random()*.28),c=new THREE.Mesh(HDG,new THREE.MeshStandardMaterial({color:i%3?0xb3a68c:0x7d6040,roughness:.85,metalness:i%3?0:.4}));
  const k=.22+Math.random()*.38;c.scale.set(k*1.4,k*.5,k);c.position.set(x+Math.sin(a)*r,y+.15,z+Math.cos(a)*r);RT.root.add(c);
  HDEB.push({m:c,vx:-Math.sin(a)*1.2,vy:1.5+Math.random()*2.5,vz:-Math.cos(a)*1.2,sx:(Math.random()-.5)*9,sz:(Math.random()-.5)*9,t:0})}
 try{sparks.emit(x,y+.2,z,0x9a8264,26,6,.3,.7,-6);sparks.emit(x,y+.1,z,0xffa060,10,4,.2,.4,-2)}catch(e){}}
onTick(dt=>{for(let i=HOLES.length-1;i>=0;i--){const h=HOLES[i];h.t+=dt;if(h.t>h.life){try{RT.root.remove(h.m)}catch(e){}HOLES.splice(i,1);continue}
  const o=Math.min(1,h.t/.22),ob=1+2.2*Math.pow(o-1,3)+1.2*Math.pow(o-1,2),left=h.life-h.t,cls=left<.4?left/.4:1;   // snap open with a small overshoot; seal shut at the end
  h.m.scale.setScalar(Math.max(.05,ob*cls));h.cl.rotation.z+=dt*.22;
  h.gl.material.opacity=left<.9?.35+.55*Math.abs(Math.sin(h.t*16)):.5+.22*Math.sin(h.t*7);
  if(!P.dead&&P.grounded&&!(P.inv>0)&&Math.abs(P.x-h.x)<h.s/2&&Math.abs(P.z-h.z)<h.s/2){voidFall();/* v1.8: never wake inside the hole you fell through (the last safe step can be right where it opened) */if(!P.dead){for(const q of HOLES)if(Math.abs(P.x-q.x)<q.s/2+.8&&Math.abs(P.z-q.z)<q.s/2+.8){const dz=P.z>=q.z?1:-1;P.z=q.z+dz*(q.s/2+1.4);P.y=gY(P.x,P.z)+.4}P.safe={x:P.x,y:gY(P.x,P.z),z:P.z};P.inv=Math.max(P.inv,1.2)}}}
 for(let i=HDEB.length-1;i>=0;i--){const d=HDEB[i];d.t+=dt;d.vy-=22*dt;d.m.position.x+=d.vx*dt;d.m.position.y+=d.vy*dt;d.m.position.z+=d.vz*dt;d.m.rotation.x+=d.sx*dt;d.m.rotation.z+=d.sz*dt;
  if(d.t>.7)d.m.scale.multiplyScalar(Math.pow(.02,dt));if(d.t>1.2){try{RT.root.remove(d.m);d.m.material.dispose()}catch(e){}HDEB.splice(i,1)}}});
onClear(()=>{for(const h of HOLES)try{RT.root.remove(h.m)}catch(e){}HOLES.length=0;for(const d of HDEB)try{RT.root.remove(d.m);d.m.material.dispose()}catch(e){}HDEB.length=0});

/* =====================================================================  THE CENSUS ENGINE · COUNTER OF THE KINGDOM  ===================================================================== */
let TALLY=0,TALLYG=null;
function tallyMark(){TALLY++;try{dmgNum(P.x,P.y+2.6,P.z,'TALLY '+TALLY+'/5','crit')}catch(x){}if(TALLY>=5){TALLY=0;stunP4(1.5,'AUDITED');try{toast('Five tallies: you are <b>audited</b>!','bad')}catch(x){}}}
onClear(()=>{TALLY=0});
Object.assign(BM,{
 b4tally:{T:.7,start(e){e.tele=lineTele(22,1.1)},tick(e,dt){faceT(e,dt,4);lineUpd(e,e.t/.7)},fire(e){cleanTele(e);const a=e.f,dx=TX-e.x,dz=TZ-e.z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));if(al>0&&al<22&&pe<1.2&&P.roll<=0){tallyMark();if(e.ph>=2)tallyMark();hurtPlayer(e.dmg*.4,e.x,e.z,0)}sfx(1600,.12,'square',.04,-600)},cd:()=>.8},
 b4grid:{T:.4,start(e){const A=arenaOf(e),vert=Math.random()<.5,n=e.ph>=2?6:4,gap=Math.floor(Math.random()*n);e.gl=[];for(let i=0;i<n;i++){if(i===gap&&e.ph<2)continue;const u=(i+.5)/n;const x=vert?A.x0+(A.x1-A.x0)*u:(A.x0+A.x1)/2,z=vert?(A.z0+A.z1)/2:A.z0+(A.z1-A.z0)*u,w=vert?1.6:A.x1-A.x0,d=vert?A.z1-A.z0:1.6;const T=e.ph>=2?1+i*.35:1.2;
   rectTele(x,z,w,d,0,T,0xff4fd8,()=>beamHit(x,z,w,d,0,e.dmg*.9,0xff4fd8))}try{toast('<b>Punch-Card Grid</b>: read the rows'+(e.ph>=2?' and cross them in order':'')+'!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,2)},fire(e){sfx(900,.3,'square',.04,-300)},cd:()=>1.2},
 b4rings:{T:.6,tick(e,dt){faceT(e,dt,2)},fire(e){radial(e,14,10,e.dmg*.45,0xff4fd8,'bead',undefined,1.6);e.w2=0},act:1,actTick(e){if(e.t>e.T+.5&&!e.w2){e.w2=1;radial(e,14,10,e.dmg*.45,0xffc35a,'bead',PI/14,2.2)}},cd:()=>1.1},
 b4levy:{T:.9,start(e){telegraph(TX,TZ,3,.9,null,0xff4fd8)},tick(e,dt){faceT(e,dt,3)},fire(e){let n=0;if(Math.hypot(TX-e.x,TZ-e.z)<30){if(P.hasteT>0){P.hasteT=0;n++}if(P.wardT>0){P.wardT=0;n++}if(P.mana>20){P.mana-=20;n++}}const h=e.max*(.015+n*.01);e.hp=Math.min(e.max,e.hp+h);try{dmgNum(e.x,e.y+e.h,e.z,'LEVY +'+Math.round(h),'heal');updateBoss(e)}catch(x){}},cd:()=>1.2}});
PHENTER.census=(e,ph)=>{if(ph===2){phTitle(e,2,'The forum floor becomes a ledger');bossSay(e,'begins the audit. Tallies count double, and the grid fires row by row.')}
 if(ph===3){phTitle(e,3,'The Recount: three rings fly apart');e.invuln4=1;e.noAtk=1;e.invTxt='RECOUNTING';e.hover0=e.hover;vis(e,false);e.rings=summon4(e,['censusring','censusring','censusring'],3,0xff4fd8,7);const hp=Math.round(e.max*.11*(1+.6*(partyN()-1)));for(const r of e.rings){r.hp=r.max=hp;r.engaged=true}e.rt=0;bossSay(e,'splits into three counting rings. <b>All three must fall within 10 seconds of each other</b> or the count restarts.')}};
BTICK.census=(e,dt)=>{if(e.ph>=3&&e.rings){const dead=e.rings.filter(r=>r.dead);if(dead.length&&dead.length<3){e.rt+=dt;if(e.rt>10){e.rt=0;for(let i=0;i<e.rings.length;i++){const r=e.rings[i];if(!r.dead)continue;const n=spawnEnemy('censusring',r.x,r.z,'summon',null,{hp:r.max});if(n){n.engaged=true;n.aggro=true;e.rings[i]=n}}try{toast('Too slow: <b>the count restarts</b>!','bad');titleCard('THE COUNT RESTARTS','','Bring all three rings down together')}catch(x){}}
   else if(Math.floor(e.rt)!==e.rtl){e.rtl=Math.floor(e.rt);try{dmgNum(e.x,e.y+2,e.z,'RECOUNT '+(10-e.rtl)+'s','crit')}catch(x){}}}
  if(dead.length===3&&!e.dead){e.invuln4=0;vis(e,true);e.hp=1;try{toast('The count is complete. <b>The Engine falls silent.</b>','good')}catch(x){}killEnemy(e)}}};
AIX.b4ring=(e,dt,dxp,dzp,dp,D)=>{e.hover=2.5;e.rc=(e.rc===undefined?1+Math.random()*2:e.rc)-dt;kite(e,dt,dp,{lo:6,hi:12});if(e.rc<=0){e.rc=2.6;radial(e,10,9,e.dmg*.4,0xff4fd8,'bead',undefined,.4)}fin(e)};

/* =====================================================================  DECEVAL · THE UNBOWED  ===================================================================== */
const WELLS=[];
Object.assign(BM,{
 b4reap:{T:1,start(e){const a=FACE(TX-e.x,TZ-e.z);for(let i=-3;i<=3;i++){const b=a+i*.32,x=e.x+Math.sin(b)*5.5,z=e.z+Math.cos(b)*5.5;telegraph(x,z,2.2,1,()=>boomAt(x,z,2.2,e.dmg,0x9dff7a),0x9dff7a)}},tick(e,dt){faceT(e,dt,2);arms(e,-2.8*Math.min(1,e.t))},fire(e){arms(e,.8);CY.shake=Math.max(CY.shake,.6);sfx(80,.5,'sawtooth',.08,-30)},cd:()=>1.2},
 b4howl:{T:.8,start(e){e.tele=lineTele(12,8)},tick(e,dt){faceT(e,dt,2);lineUpd(e,e.t/.8)},fire(e){cleanTele(e);const a=e.f,dx=TX-e.x,dz=TZ-e.z,d=Math.hypot(dx,dz)||1;if(d<13&&Math.abs(angd(a,FACE(dx,dz)))<.7){P.kx=(P.kx||0)+dx/d*18;P.kz=(P.kz||0)+dz/d*18;hurtPlayer(e.dmg*.5,e.x,e.z,0);P.slow4=TIME+2;P.slowK4=.5;try{dmgNum(P.x,P.y+2.2,P.z,'FRIGHTENED','crit')}catch(x){}}windAdd(e.x+Math.sin(a)*6,e.z+Math.cos(a)*6,8,12,a,14,.6,0x9dff7a);sfx(110,1,'sawtooth',.08,80)},cd:()=>1.2},
 b4rockfall:{T:.7,tick(e,dt){faceT(e,dt,2)},fire(e){const n=e.ph>=2?8:6;for(let i=0;i<n;i++){const[x,z]=i?nearPt4(10):lead4(.8);lob4(x+rr(-1,1),gY(x,z)+24,z,x,z,1.3+i*.08,.1,'stone',0x6a5a4a,2,()=>{boomAt(x,z,2,e.dmg*.85,0x8a7a6a);if(Math.random()<.4)raisePillar(x,z,.9,1.6,5,'hell',e)})}try{toast('The <b>Mountain answers</b>: rocks fall from the pillar roots!','bad')}catch(x){}},cd:()=>1.2},
 b4spear:{T:.7,tick(e,dt){faceT(e,dt,4);arms(e,-2.6)},fire(e){const a=aimAt(e,.25);eShot(e,a,{sp:22,dmg:e.dmg*.9,col:0x9ad8ff,shape:'spear',size:2,oy:.7});const[x,z]=lead4(.9);patch(x,z,2.2,6,{col:0x5ab8ff,dmg:e.dmg*.18,slow:.6,arm:.8});arms(e,.6);try{lightningFx(x,z,0x9ad8ff)}catch(q){}},cd:()=>1},
 b4final:{T:2.4,start(e){telegraph(e.x,e.z,16,2.4,null,0x9dff7a);try{titleCard('UNBOWED','The last blow','Survive it: roll, jump or block')}catch(x){}},tick(e,dt){arms(e,-3)},fire(e){e.hold=TIME+10;boomAt(e.x,e.z,6,e.dmg*1.6,0x9dff7a);for(let i=0;i<3;i++)TM(i*.45,()=>shockwave(e.x,e.z,11,22,e.dmg*.8,0x9dff7a,e.y));CY.shake=1.3;e.yieldAt=TIME+2.2},cd:()=>3}});
PHENTER.deceval=(e,ph)=>{if(ph===2){phTitle(e,2,'The draco calls the storm');bossSay(e,'calls the storm onto the lanterns. <b>Keep the sun-wells lit</b> (E) or he heals from the storm.');
  const[cx,cz]=arC(e);for(let i=0;i<3;i++){const a=i/3*TAU+.5;const[x,z]=inAr(e,cx+Math.sin(a)*12,cz+Math.cos(a)*12);const m=mkModel('sunwell');m.position.set(x,gY(x,z),z);m.scale.setScalar(.8);RT.root.add(m);const w={x,z,m,lit:true,t:6+i*3};WELLS.push(w);INTER.push({x,z,r:3.2,well:w,on:()=>!w.lit&&!P.dead,label:'Relight the <b>sun-well</b>',act:()=>{w.lit=true;w.t=9;try{sparks.ring(x,gY(x,z)+1.2,z,0xffd27a,30,7,.3,.6);sfx(660,.5,'sine',.05,200);toast('The sun-well burns again.','good')}catch(q){}}})}}
 if(ph===3){phTitle(e,3,'He will not fall. He will not kneel.');bossSay(e,'“For five breaths I cannot fall. Then you will see what holds a mountain up.”')}};
BTICK.deceval=(e,dt)=>{if(e.ph===2){let dark=0;for(const w of WELLS){w.t-=dt;if(w.lit&&w.t<=0){w.lit=false;lightningFx(w.x,w.z,0x9ad8ff);try{toast('Lightning strikes a sun-well: <b>it goes dark</b>.','bad')}catch(x){}}if(!w.lit){dark++;try{w.m.children.forEach(c=>{if(c.material&&c.material.color&&c.material.isMeshBasicMaterial)c.material.color.setHex(0x3a3a4a)})}catch(x){}}else try{w.m.children.forEach(c=>{if(c.material&&c.material.isMeshBasicMaterial)c.material.color.setHex(0xffd27a)})}catch(x){}}
  if(dark){e.hp=Math.min(e.max*.6,e.hp+e.max*.004*dark*dt);try{updateBoss(e)}catch(x){}}}
 if(e.ph===3&&e.unb&&TIME>e.unb&&!e.finQ){e.finQ=1;e.st='b4final';e.t=0;e.fired=0;BM.b4final.start(e)}
 if(e.yieldAt&&TIME>e.yieldAt&&!e.dead){e.yieldAt=0;try{titleCard('DECEVAL YIELDS','He does not kneel','“Then build your sky. But build it knowing what it stands on.”')}catch(x){}e.invuln4=0;e.hp=1;e.unbDone=1;killEnemy(e)}};
BDMG.deceval=(e,dmg)=>{if(e.ph>=3&&!e.unbDone){if(e.hp-dmg<1){if(!e.unb)e.unb=TIME+5;return Math.max(0,e.hp-1)}}return dmg};
onClear(()=>{for(const w of WELLS)try{RT.root.remove(w.m)}catch(e){}WELLS.length=0;for(let i=INTER.length-1;i>=0;i--)if(INTER[i].well)INTER.splice(i,1)});

/* =====================================================================  THE FIRST LEGATE · LEGATUS PRIMUS AUREL  ===================================================================== */
Object.assign(BM,{
 b4starfall:{T:.7,tick(e,dt){faceT(e,dt,3);arms(e,-3)},fire(e){const n=e.ph>=3?10:7;for(let i=0;i<n;i++){const[x,z]=i?nearPt4(9):lead4(.7);lob4(e.x,e.y+10,e.z,x,z,1.1+i*.07,6,'star',0xffc35a,1.8,()=>{boomAt(x,z,1.8,e.dmg*.75,0xffc35a)})}arms(e,0)},cd:()=>1.1},
 b4lunge:{T:.7,start(e){e.dir=FACE(TX-e.x,TZ-e.z);e.f=e.dir;e.tele=lineTele(16,2.2)},tick(e,dt){e.f+=angd(e.f,FACE(TX-e.x,TZ-e.z))*Math.min(1,dt*2);e.dir=e.f;lineUpd(e,e.t/.7)},fire(e){cleanTele(e);e.hitC=0},act:.55,actTick(e,dt){moveActor(e,Math.sin(e.dir)*28*dt,Math.cos(e.dir)*28*dt,dt,false);if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+1&&Math.abs(P.y-e.y)<2.4)e.hitC=hurtPlayer(e.dmg*1.2,e.x,e.z,12)?1:0},cd:()=>.9},
 b4echoes:{T:.9,tick(e,dt){faceT(e,dt,2)},fire(e){summon4(e,['echo','echo'],2,0xffe6a0,6);bossSay(e,'frieze echoes step out of the walls.')},cd:()=>1.2},
 b4carve:{T:.4,tick(e,dt){faceT(e,dt,2)},fire(e){const a0=Math.random()*TAU;for(let k=0;k<2;k++)sweep({x:e.x,z:e.z,y:gY(e.x,e.z)+.6,a0:a0+k*PI,a1:a0+k*PI+PI*1.2,len:18,w:1.1,warn:.9,dur:2.8,dmg:e.dmg*.7,col:0xffc35a,own:e,follow:1,jump:1});try{toast('<b>Carve the Victory</b>: jump the spiral beams!','bad')}catch(x){}},cd:()=>1.2},
 b4sunburst:{T:.8,tick(e,dt){faceT(e,dt,2)},fire(e){for(let i=0;i<3;i++)TM(i*.6,()=>shockwave(e.x,e.z,10,20,e.dmg*.55,0xffc35a,e.y));for(let i=0;i<4;i++){const[x,z]=nearPt4(10);patch(x,z,2.4,6,{col:0xffc35a,dmg:e.dmg*.2,arm:1})}},cd:()=>1.2}});
PHENTER.legate=(e,ph)=>{if(ph===2){phTitle(e,2,'Testudo of Light');e.testudo=TIME+16;const sh=summon4(e,['echo','echo','echo','echo'],4,0xffe6a0,4);bossSay(e,'and his echo legion lock shields. Projectiles bounce off the front: <b>break the formation from the sides</b>.')}
 if(ph===3){phTitle(e,3,'The spiral turns. The Column climbs.');e.climb=1;bossSay(e,'“Every victory of the Legion is carved here. Climb, and read them.”')}
 if(ph===4){phTitle(e,4,'The Top Band — the stone is blank');try{const R=B4D.REVEAL||[];toast('<b>Starr</b> sees the seal on the Legate’s standard and knows it, without knowing how.','good');TM(3,()=>toast('<b>Aurealius</b>: “I have stood before this man. I gave him that standard. I do not remember giving it.”','good'));TM(6.5,()=>toast('<b>The First Legate</b>: “You built the Order, Imperator of nothing. I built its Legion. Carve the last band, if you remember how.”','bad'))}catch(x){}}};
BDMG.legate=(e,dmg,dx,dz)=>{if(e.testudo>TIME){const l=Math.hypot(dx,dz)||1;if(-(dx*Math.sin(e.f)+dz*Math.cos(e.f))/l>.35){if(!e._tt||TIME-e._tt>.6){e._tt=TIME;try{dmgNum(e.x,e.y+e.h*.6,e.z,'TESTUDO','')}catch(x){}}return dmg*.15}}return dmg};
BTICK.legate=(e,dt)=>{if(e.ph>=3){e.sp4=(e.sp4===undefined?3:e.sp4)-dt;if(e.sp4<=0){e.sp4=6.5;const[cx,cz]=arC(e);const a0=Math.random()*TAU;for(let k=0;k<3;k++)sweep({x:cx,z:cz,y:gY(cx,cz)+.4,a0:a0+k*TAU/3,a1:a0+k*TAU/3+PI*.9,len:22,w:1.2,warn:1,dur:3.2,dmg:e.dmg*.55,col:0xffe6a0,jump:1})}}};

/* =====================================================================  OPTIMAR · THE CAELIFEX · IMPERATOR OF THE OPEN SKY (raid)  ===================================================================== */
const ANCH4=[],SHEL=[];let CHAN=null;
const playersAt=(x,z,r)=>{let n=0;if(!P.dead&&Math.hypot(P.x-x,P.z-z)<r)n++;try{if(typeof NET!=='undefined'&&NET.mp()&&NET.remote)for(const q of NET.remote.values())if(q&&Math.hypot((q.x||0)-x,(q.z||0)-z)<r)n++}catch(e){}return n};
function ringMesh(r,col,op){const m=new THREE.Mesh(new THREE.RingGeometry(r*.86,r,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op||.8,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-PI/2;return m}
function optAnchors(e){const[cx,cz]=arC(e),A=arenaOf(e),dx=(A.x1-A.x0)*.34,dz=(A.z1-A.z0)*.34;for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const[x,z]=deckSpot(e,cx+sx*dx,cz+sz*dz,2.6),g=new THREE.Group();g.position.set(x,gY(x,z)+.1,z);g.add(ringMesh(2.4,0x5ad8ff,.85));const core=new THREE.Mesh(new THREE.CircleGeometry(2.1,32),new THREE.MeshBasicMaterial({color:0x5ad8ff,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));core.rotation.x=-PI/2;g.add(core);
  const post=B(Cy(.2,.25,2.4,8),new THREE.MeshStandardMaterial({color:0xc8913a,metalness:.6,roughness:.35}),0,1.2,0);g.add(post,B(Oc(.35),new THREE.MeshBasicMaterial({color:0x5ad8ff}),0,2.7,0));RT.root.add(g);ANCH4.push({x,z,g,core,held:0})}}
onClear(()=>{try{if(S&&S._mood0){S.mood=S._mood0;delete S._mood0}}catch(e){}for(const a of ANCH4)try{RT.root.remove(a.g)}catch(e){}ANCH4.length=0;for(const s of SHEL)try{RT.root.remove(s.g)}catch(e){}SHEL.length=0;CHAN=null;try{$('b4chan')&&$('b4chan').remove()}catch(e){}});
function shelters(e){const[cx,cz]=arC(e),A=arenaOf(e);for(let i=0;i<3;i++){const x=A.x0+(A.x1-A.x0)*(i+.5)/3,z=cz+(i===1?-(A.z1-A.z0)*.22:(A.z1-A.z0)*.18);const g=mkModel('span',{a:new THREE.Vector3(-5,0,0),b:new THREE.Vector3(5,0,0)});const roof=new THREE.Group();roof.add(g);g.scale.setScalar(.55);roof.position.set(x,gY(x,z)+22,z);RT.root.add(roof);
  const m=ringMesh(4.6,0xffe6a0,.6);m.position.set(x,gY(x,z)+.12,z);RT.root.add(m);const s={x,z,r:4.6,g:roof,m,y0:gY(x,z)+22,t:0};SHEL.push(s);TM(.1,()=>{})}
 try{toast('The sky bridges fall: <b>shelter under them</b> from the Rain of Grace!','bad')}catch(x){}}
onTick(dt=>{for(const s of SHEL){s.t+=dt;const y=Math.max(gY(s.x,s.z)+4.2,s.y0-s.t*16);s.g.position.y=y;if(y<=gY(s.x,s.z)+4.3&&!s.land){s.land=1;try{boomAt(s.x,s.z,4,30,0xffe6a0);CY.shake=1}catch(x){}}}});
const sheltered=()=>SHEL.some(s=>s.land&&Math.hypot(P.x-s.x,P.z-s.z)<s.r);
Object.assign(BM,{
 b4raise:{T:1,start(e){const[cx,cz]=arC(e);e.pp=[];for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;const[x0,z0]=inAr(e,e.x+Math.sin(a)*6,e.z+Math.cos(a)*6);const[x,z]=deckSpot(e,x0,z0,1.8);e.pp.push([x,z]);telegraph(x,z,1.6,1,null,0x5ad8ff)}},tick(e,dt){faceT(e,dt,2);arms(e,-3)},fire(e){e.pillars=(e.pillars||[]).filter(p=>!p.dead);if(e.pillars.length>=2){e.pp=[]}let nr=0;for(const[x,z]of e.pp){if(e.pillars.length>=4||nr>=2)break;nr++;const p=wallFoe('b4pillar',x,z,0);if(p){e.pillars.push(p);boomAt(x,z,1.8,e.dmg*.6,0x5ad8ff)}}arms(e,0);bossSay(e,'raises the Builder’s pillars. While they stand he can barely be hurt: <b>hold all four anchors at once</b> to break them.')},cd:()=>1.2},
 b4aqueduct:{T:.5,start(e){const A=arenaOf(e),vert=Math.random()<.5,n=3;for(let i=0;i<n;i++){const u=(i+.5)/n+rr(-.08,.08);const x=vert?A.x0+(A.x1-A.x0)*u:(A.x0+A.x1)/2,z=vert?(A.z0+A.z1)/2:A.z0+(A.z1-A.z0)*u,w=vert?2:A.x1-A.x0,d=vert?A.z1-A.z0:2;rectTele(x,z,w,d,0,1.3,0x5ad8ff,()=>beamHit(x,z,w,d,0,e.dmg*.9,0x5ad8ff))}},tick(e,dt){faceT(e,dt,2)},fire(e){sfx(400,.6,'sine',.05,200)},cd:()=>1.1},
 b4discs:{T:.6,tick(e,dt){faceT(e,dt,3)},fire(e){const a=FACE(TX-e.x,TZ-e.z);for(let i=-2;i<=2;i++)disc(e,a+i*.35,{dmg:e.dmg*.55,sp:15,out:1.1,curve:i*.5,oy:3,col:i%2?0xff4fd8:0x9dff7a,size:2.2})},cd:()=>1},
 b4strike:{T:1,start(e){const A=arenaOf(e),fromL=Math.random()<.5;for(let r=0;r<3;r++){const z=TZ+(r-1)*4;for(let i=0;i<7;i++){const x=fromL?A.x0+2+i*((A.x1-A.x0-4)/6):A.x1-2-i*((A.x1-A.x0-4)/6);telegraph(x,z,1.7,1.2+i*.12,()=>boomAt(x,z,1.7,e.dmg*.7,0xff4fd8),0xff4fd8)}}try{toast('<b>Dreadnought Strike</b>: the Armada fires on the summit!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,2);arms(e,-2.6)},fire(e){arms(e,0)},cd:()=>1.2},
 b4border:{T:.8,start(e){const A=arenaOf(e),fromN=TZ<(A.z0+A.z1)/2,z0=fromN?A.z1-1:A.z0+1,gap=TX+rr(-6,6),w=A.x1-A.x0;e.bl={z:z0,dir:fromN?-1:1,gap,t:0,hit:0};rectTele((A.x0+A.x1)/2,z0,w,1.2,0,.8,0xffd27a)},tick(e,dt){faceT(e,dt,2)},
  fire(e){const A=arenaOf(e),b=e.bl,w=A.x1-A.x0;const segs=[];const m=new THREE.Group();for(let x=A.x0;x<A.x1;x+=2){if(Math.abs(x+1-b.gap)<2.2)continue;const s=new THREE.Mesh(new THREE.BoxGeometry(2,4,.6),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x+1,2,0);m.add(s);segs.push(x+1)}m.position.set(0,gY(0,b.z),b.z);RT.root.add(m);b.m=m;b.segs=segs;try{toast('<b>Border Line</b>: a wall of light sweeps the summit. Find the gap!','bad')}catch(x){}},
  act:3.2,actTick(e,dt){const b=e.bl;if(!b||!b.m)return;b.z+=b.dir*9*dt;b.m.position.z=b.z;if(!P.dead&&Math.abs(P.z-b.z)<.9&&b.segs.some(x=>Math.abs(P.x-x)<1.2+P.r)){P.kz=(P.kz||0)+b.dir*14*dt*4;if(!b.hit||TIME-b.hit>.6){b.hit=TIME;hurtPlayer(e.dmg*.5,P.x,b.z-b.dir,0)}}const A=arenaOf(e);if(b.z<A.z0||b.z>A.z1)return 1},end(e){try{RT.root.remove(e.bl.m)}catch(x){}e.bl=null},cd:()=>1},
 b4sentinels:{T:1,tick(e,dt){faceT(e,dt,2)},fire(e){summon4(e,['sentinel','sentinel'],2,0xffc35a,7)},cd:()=>1.2}});
PHENTER.optimar=(e,ph)=>{if(ph===2){phTitle(e,2,'The Conqueror calls the Armada');const A=arenaOf(e),cz=(A.z0+A.z1)/2;e.bat=[];for(const sx of[-1,1]){const x=sx<0?A.x0+2.5:A.x1-2.5;const b=spawnEnemy('b4battery',x,cz,'summon',null);if(b){b.aggro=true;b.engaged=true;e.bat.push(b)}}
  bossSay(e,'calls the Armada. <b>Silence the two broadside batteries</b> on the flanks while the rest of the party holds the summit.');summon4(e,['sentinel'],1,0xffc35a,6)}
 if(ph===3){phTitle(e,3,'The Divided: heaven and hell fight apart');e.invuln4=1;e.noAtk=1;e.invTxt='DIVIDED';vis(e,false);e.halves=[];const a=FACE(TX-e.x,TZ-e.z);for(const[k,s]of[['optlux',-1],['optnox',1]]){const[x,z]=inAr(e,e.x+Math.cos(a)*s*6,e.z-Math.sin(a)*s*6);const h=spawnEnemy(k,x,z,'summon',null,{hp:Math.round(e.max*.09)});if(h){h.aggro=true;h.engaged=true;e.halves.push(h)}}
  bossSay(e,'splits in two. The feathered half heals, the bat-winged half hunts: <b>pressure both at once</b>.')}
 if(ph===4){phTitle(e,4,'The Rain of Grace');e.grace=1;shelters(e);try{applyGrace(true)}catch(x){}bossSay(e,'“Grace falls on everything I have built.” The rain heals him: <b>fight from under the fallen bridges</b>.')}
 if(ph===5){phTitle(e,5,'The Last Band');const[cx,cz]=arC(e);const s=SHEL.length?SHEL[1]||SHEL[0]:{x:cx,z:cz};CHAN={x:s.x,z:s.z,r:4.6,p:0,graceT:50};e.invuln4=1;e.invTxt='ONLY THE LAST BAND';chanUI();bossSay(e,'stands at the Column. <b>Channel together under the shelter</b> to carve the last band before the Grace finishes falling!')}};
function applyGrace(on){try{const m=H.MOODS.grace;if(on&&m){S._mood0=S._mood0||S.mood;S.mood='grace';applyMoodScene()}}catch(e){}}
function chanUI(){let el=$('b4chan');if(!el){el=document.createElement('div');el.id='b4chan';el.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:60;width:min(420px,80vw);font:600 12px system-ui;color:#fff2c0;text-align:center;pointer-events:none';el.innerHTML='<div id="b4chT">THE LAST BAND</div><div style="height:10px;border:1px solid #ffe6a0;border-radius:6px;overflow:hidden;margin:4px 0"><div id="b4chF" style="height:100%;width:0;background:linear-gradient(90deg,#ffc35a,#fff2c0)"></div></div><div style="height:6px;border:1px solid #ff8ab0;border-radius:6px;overflow:hidden"><div id="b4grF" style="height:100%;width:100%;background:#ff8ab0"></div></div><div id="b4chS" style="opacity:.8;margin-top:3px">Stand in the light together to carve · the pink bar is the Grace</div>';document.body.appendChild(el)}}
BTICK.optimar=(e,dt)=>{if(!ANCH4.length)optAnchors(e);if(!e.r0){e.r0=1;e.pillars=[];for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;const[x0,z0]=inAr(e,e.x+Math.sin(a)*7,e.z+Math.cos(a)*7);const[x,z]=deckSpot(e,x0,z0,1.8);const p=wallFoe('b4pillar',x,z,0);if(p)e.pillars.push(p)}bossSay(e,'stands behind four Builder’s pillars. <b>Light all four anchors</b> (each stays lit for 9 seconds after you step off) to break them, or hit the pillars down.')}
 /* the Builder's anchors: all four lit at once breaks the pillars. v1.9.4: each stays lit 9 s after anyone leaves it, solo or in a party (AI allies follow you and never split up to hold them) */
 if(e.pillars){const fy=gY(e.home?e.home.x:e.x,e.home?e.home.z:e.z);for(const p of e.pillars){if(p.dead)continue;if(!(isFinite(p.x)&&isFinite(p.y))||p.y<fy-2||Math.abs(gY(p.x,p.z)-fy)>1){const[x,z]=deckSpot(e,isFinite(p.x)?p.x:e.x,isFinite(p.z)?p.z:e.z,1.8);p.x=x;p.z=z;p.y=gY(x,z);p.vy=0;p.kx=p.kz=0;try{p.g.position.set(x,p.y,z)}catch(x2){}if(p.wcol){p.wcol.x=x;p.wcol.z=z;p.wcol.y0=p.y-.3;p.wcol.y1=p.y+7}try{const w=DW.find(w=>w.owner===p);if(w)w.y0=p.y;buildCols()}catch(x2){}try{sparks.ring(x,p.y+.3,z,0x5ad8ff,26,5,.2,.5)}catch(x2){}}}}
 let all=e.pillars&&e.pillars.some(p=>!p.dead);for(const a of ANCH4){const n=playersAt(a.x,a.z,2.4);if(n)a.held=TIME+9;const on=a.held>TIME;a.core.material.opacity=on?.45:.12;a.core.material.color.setHex(on?0xffe6a0:0x5ad8ff);if(!on)all=false}
 if(all){for(const p of e.pillars)if(!p.dead){killEnemy(p)}e.pillars=[];e.stun=Math.max(e.stun||0,3.5);e.expo4=TIME+6;for(const a of ANCH4)a.held=0;try{titleCard('THE PILLARS BREAK','Optimar is exposed','Strike now!');CY.shake=1.2}catch(x){}}
 if(e.ph===2&&e.bat){e.bt4=(e.bt4||5)-dt;if(e.bt4<=0){e.bt4=6;for(const b of e.bat)if(!b.dead){const a=FACE(TX-b.x,TZ-b.z);lineBooms(b.x,b.z,a,8,2.6,1.6,.9,.08,e.dmg*.6,0xff4fd8)}}}
 if(e.ph===3&&e.halves){const lux=e.halves.find(h=>h.kind==='optlux'&&!h.dead),nox=e.halves.find(h=>h.kind==='optnox'&&!h.dead);if(lux&&nox){lux.hc2=(lux.hc2||3)-dt;if(lux.hc2<=0){lux.hc2=6;nox.hp=Math.min(nox.max,nox.hp+nox.max*.03);wardE(nox,2.5,0xfff2c0);try{dmgNum(nox.x,nox.y+nox.h,nox.z,'MENDED','heal')}catch(x){}}}
  if(e.halves.every(h=>h.dead)){e.halves=null;e.invuln4=0;e.noAtk=0;vis(e,true);e.hp=Math.min(e.hp,e.max*.36);try{updateBoss(e);toast('The halves rejoin: <b>Optimar is whole again</b>, and wounded.','good')}catch(x){}}}
 if(e.ph>=4&&e.grace&&!e.dead){e.gt4=(e.gt4||0)+dt;if(e.gt4>1){e.gt4=0;if(!sheltered()&&!P.dead){e.hp=Math.min(e.max,e.hp+e.max*.002);try{dmgNum(e.x,e.y+e.h,e.z,'+GRACE','heal');updateBoss(e)}catch(x){}}}
  if(Math.random()<dt*25){const x=TX+rr(-14,14),z=TZ+rr(-14,14);try{sparks.emit(x,gY(x,z)+10,z,0xffe6a0,1,0,.4,.8,-12)}catch(q){}}}
 if(e.ph>=5&&CHAN){const n=playersAt(CHAN.x,CHAN.z,CHAN.r);CHAN.p+=n*dt/(14/Math.max(1,partyN()*.8));CHAN.graceT-=dt;try{$('b4chF').style.width=Math.min(100,CHAN.p*100)+'%';$('b4grF').style.width=Math.max(0,CHAN.graceT/50*100)+'%';$('b4chT').textContent=n?'CARVING THE LAST BAND · '+n+' channelling':'THE LAST BAND · stand in the light'}catch(x){}
  if(CHAN.p>=1&&!e.dead){try{$('b4chan').remove()}catch(x){}CHAN=null;e.invuln4=0;e.hp=1;try{titleCard('THE LAST BAND IS CARVED','The Grace stops falling','“…So that is what I was building.”')}catch(x){}killEnemy(e)}
  else if(CHAN.graceT<=0){const cs=CHAN;CHAN=null;try{$('b4chan').remove()}catch(x){}e.invuln4=0;e.hp=Math.max(e.hp,e.max*.12);e.ph=4;try{updateBoss(e);titleCard('THE GRACE HAS FALLEN','The band is not finished','Carve it again: the light returns in a few seconds')}catch(x){}TM(6,()=>{if(!e.dead&&e.ph===4&&!CHAN){CHAN={x:cs.x,z:cs.z,r:cs.r,p:Math.max(0,cs.p*.5),graceT:50};e.ph=5;e.invuln4=1;e.invTxt='ONLY THE LAST BAND';chanUI()}})}}};
BDMG.optimar=(e,dmg)=>{if(e.pillars&&e.pillars.some(p=>!p.dead)){if(!e._pt||TIME-e._pt>.8){e._pt=TIME;try{dmgNum(e.x,e.y+e.h*.6,e.z,'PILLARS STAND','')}catch(x){}}return dmg*.5}return dmg};
/* the halves: one heals, one hunts */
AIX.b4half=(e,dt,dxp,dzp,dp,D)=>{if(e.kind==='optlux'){kite(e,dt,dp,{lo:8,hi:13});e.cc=(e.cc||2)-dt;if(e.cc<=0){e.cc=2.2;radial(e,10,9,e.dmg*.4,0xfff2c0,'star',undefined,2)}return fin(e)}
 e.cc=(e.cc||1)-dt;if(e.cc<=0&&dp<16&&dp>4){e.cc=3;const[x,z]=lead4(.6);telegraph(x,z,2.4,.8,()=>{e.x=x;e.z=z;e.y=gY(x,z);boomAt(x,z,2.6,e.dmg,0xff6a2a);patch(x,z,2,5,{col:0xff6a2a,dmg:e.dmg*.2})},0xff6a2a)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:2.2,wind:.55,rec:.8,hit:2.6,kb:10})};
/* the broadside battery: a fixed gun on the flank of the summit */
NE5.b4battery={n:'Broadside Battery',d:'A dreadnought gun moored to the summit. Silence both before the Armada levels the crown.',D:{hp:1400,spd:0,r:1.6,h:2.5,agr:60,leash:90,dmg:0,arm:40,hc:0xff4fd8,ai:'b4wall'},mk:()=>{const g=mkModel('deckcannon');g.scale.setScalar(2.2);g.userData.rig={};return g}};
{const n=NE5.b4battery;H.NE.b4battery={n:n.n,d:n.d,mk:n.mk,D:n.D,boss:false};EDEF.b4battery=Object.assign({},n.D);H.ENB.b4battery=M=>n.mk();H.def('b4battery','Creatures',n.n,n.d,H.ENB.b4battery,{})}

/* ---------- the seven bosses ---------- */
const BOSS5={
 columnar:{s:1,D:{hp:9500,spd:.6,r:2.6,h:15,agr:34,leash:120,dmg:44,arm:46,hc:0xeef2f6,boss:1,heavy:1,ai:'boss',moves:[['b4march',2,{cd:9}],['b4spiral',3],['b4pillarfall',3],['b4gaze',2,{ph:[2,3]}]]}},
 aquilon:{s:.72,D:{hp:10500,spd:4.4,r:3.2,h:5,agr:36,leash:120,dmg:46,arm:40,hc:0xff4fd8,boss:1,fly:1,ai:'boss',moves:[['b4broadside',3],['b4gale',2,{cd:9}],['b4talon',3,{minD:4}],['b4search',2,{ph:[2,3]}]]}},
 apollyx:{s:1.1,D:{hp:12000,spd:2.8,r:2.4,h:8.4,agr:34,leash:120,dmg:48,arm:50,hc:0xc8913a,boss:1,heavy:1,ai:'boss',moves:[['b4span',2,{cd:7}],['b4crane',2,{minD:5}],['b4compass',3,{maxD:9}],['b4rivets',3]]}},
 census:{s:1,D:{hp:13000,spd:3.2,r:2.6,h:8.5,agr:36,leash:120,dmg:46,arm:44,hc:0xff4fd8,boss:1,fly:1,ai:'boss',moves:[['b4tally',3],['b4grid',3,{cd:5}],['b4rings',2],['b4levy',1,{cd:12}]]}},
 deceval:{s:1,D:{hp:14000,spd:3.6,r:1.9,h:8.7,agr:34,leash:120,dmg:52,arm:50,hc:0x9dff7a,boss:1,heavy:1,ai:'boss',moves:[['b4reap',3,{maxD:9}],['b4howl',2,{maxD:13}],['b4rockfall',2],['b4spear',2,{minD:6}]]}},
 legate:{s:.86,D:{hp:16000,spd:4.2,r:2,h:11.5,agr:36,leash:120,dmg:54,arm:52,hc:0xffc35a,boss:1,heavy:1,ai:'boss',moves:[['b4starfall',3],['b4lunge',3,{minD:5}],['b4echoes',1,{cd:14,ph:[1,2,3]}],['b4carve',2,{ph:[3,4]}],['b4sunburst',2,{ph:[4]}]]}},
 optimar:{s:1.15,D:{hp:26000,spd:3.4,r:3.2,h:15,agr:40,leash:140,dmg:58,arm:56,hc:0xffe6a0,boss:1,heavy:1,ai:'boss',moves:[['b4raise',2,{cd:70,ph:[2,4]}],['b4aqueduct',3],['b4discs',3],['b4strike',2,{ph:[2,3,4,5]}],['b4border',2,{cd:10,ph:[2,4]}],['b4sentinels',1,{cd:24,ph:[2,4]}]]}}};
for(const[k,b]of Object.entries(BOSS5)){const W=BD4[k];b.n=W.name+', '+W.title;b.d=W.lore;b.D.name=(W.name+', '+W.title).toUpperCase();b.D.sub=W.phases[0][1].split('.')[0];b.mk=MK4(k,b.s);
 H.NE[k]={n:b.n,d:b.d,mk:b.mk,D:b.D,boss:true};EDEF[k]=Object.assign({},b.D);H.ENB[k]=M=>b.mk();H.def(k,'Creatures',b.n,b.d,H.ENB[k],{});H.BOSS_KINDS.push(k)}
try{if(typeof BIO!=='undefined')for(const b of B4D.BOSSES)BIO[b.key]={b:b.lore,a:b.moves.map(m=>[m[0],m[1]]).concat(b.phases.map(p=>[p[0],p[1]]))}}catch(e){}
/* a raid boss scales with the party (the whole team is needed) */
{const _s=spawnEnemy;spawnEnemy=function(kind,x,z,tag,key,opt){const e=_s.apply(this,arguments);try{if(e&&BOSS5[kind]){const n=partyN();if(n>1){const k=1+.35*(n-1);e.hp=e.max=Math.round(e.max*k)}e.ph=1}}catch(x){}return e}}

/* ---- g4_world.js ---- */
/* =====================================================================================================
   BOOK IV · WORLD · the props of the open sky, the seven chapters (XXII–XXVIII) and their maps.
   Sky chapters float: off the edge of every deck, bridge and pier there is only cloud. Ground chapters lie under the kingdom's
   shadow (the steppe's first rooms, Dacia Below), and the Spiral Archive is inside the pillar itself.
   ===================================================================================================== */
const C_=(x,z,r,h,y)=>['c',x,z,r,h,y||0],B_=(x,z,w,d,h,r,y)=>['b',x,z,w,d,h,r||0,y||0];
const stdM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.2,flatShading:true},o||{}));
const basM=c=>new THREE.MeshBasicMaterial({color:c});
const MB={brass:()=>stdM(0xc8913a,{metalness:.65,roughness:.35}),cloud:()=>stdM(0xeef2f6,{roughness:.75}),stone:()=>stdM(0xcfc6b6,{roughness:.8}),obs:()=>stdM(0x2a2230,{roughness:.5,metalness:.3}),wood:()=>stdM(0x6a4428,{roughness:.85}),rock:()=>stdM(0x6a5a5a,{roughness:.95}),dark:()=>stdM(0x3a3036,{roughness:.95})};
const OL=g=>{try{H.outlineify(g)}catch(e){}return g};
/* ---------- palettes ---------- */
Object.assign(H.PALS,{
 steppe:{n:'Pillarfall Steppe',acc:0xffc35a,acc2:0x5ad8ff,roof:0xd8b86a,wall:0x9a8a6a,wood:0x6a4428,stone:0x9a9488,glow:0x5ad8ff,sky:0x6a8ac8},
 armada:{n:'The Gale Armada',acc:0xff4fd8,acc2:0xffb347,roof:0x8a6a44,wall:0x5a3a22,wood:0x6a4428,stone:0x8a8a98,glow:0xff4fd8,sky:0x4a6aa8},
 span:{n:'The Pontifex Span',acc:0xc8913a,acc2:0x5ad8ff,roof:0xdfe6f0,wall:0xcfc6b6,wood:0x6a4428,stone:0xa49c90,glow:0x5ad8ff,sky:0x7a9ad8},
 forum:{n:'Forum Caelum',acc:0xff4fd8,acc2:0xffc35a,roof:0xf2ead8,wall:0xe0d8c8,wood:0x6a4428,stone:0xaea69a,glow:0xff4fd8,sky:0x6a7ac8},
 undersky:{n:'The Undersky',acc:0xffb070,acc2:0x9dff7a,roof:0x3a3036,wall:0x4a4040,wood:0x4a3020,stone:0x5a5050,glow:0xffb070,sky:0x1a1820},
 archive:{n:'The Spiral Archive',acc:0xffc35a,acc2:0xffe6a0,roof:0xe8e2d4,wall:0xcfc6b6,wood:0x6a4a2a,stone:0xd8cfbe,glow:0xffe6a0,sky:0x2a2018},
 crown:{n:'The Crown Minaret',acc:0xffe6a0,acc2:0xff4fd8,roof:0xf2ead8,wall:0xe8e2d4,wood:0x6a4428,stone:0xb0a89c,glow:0xffe6a0,sky:0x5a6ab8},
 caelifex:{n:'Caelifex',acc:0x5ad8ff,acc2:0xff4fd8,roof:0xf2ead8,wall:0xa8a0a8,wood:0x6a4428,stone:0x9a94a0,glow:0x5ad8ff,sky:0x5a7ac8}});

/* flat layers laid on a surface (deck plates, mosaics, inlays) get a depth bias by layer so they never flicker against it */
function decal(m,k){const t=Array.isArray(m.material)?m.material:[m.material];for(const x of t)if(x){x.polygonOffset=true;x.polygonOffsetFactor=-k;x.polygonOffsetUnits=-4*k}return m}
/* ---------- procedural props of the kingdom (brass, cloudstone, obsidian and neon; never quite matched) ---------- */
function mkRail(){const g=new THREE.Group(),b=MB.brass(),n=basM(0x5ad8ff);for(const x of[-1.9,0,1.9])g.add(B(Cy(.08,.1,1.1,6),b,x,.55,0));g.add(B(Bx(4,.08,.12),b,0,1.08,0),B(Bx(4,.05,.06),n,0,.6,0),B(Bx(4,.1,.2),MB.stone(),0,.05,0));for(const x of[-1,1])g.add(B(Cy(.03,.03,.9,4),b,x,.55,0));return OL(g)}
function mkLamp(){const g=new THREE.Group(),b=MB.brass();g.add(B(Cy(.1,.16,3.6,6),b,0,1.8,0),B(Bx(.9,.08,.08),b,.3,3.5,0),B(Oc(.2),basM(0x5ad8ff),.65,3.25,0),halo(0x5ad8ff,2.4,.65,3.25,0,.7),B(Tr(.18,.03,4,10),b,.65,3.25,0,PI/2));return OL(g)}
function mkBanner(){const g=new THREE.Group(),b=MB.brass();g.add(B(Cy(.07,.09,5,6),b,0,2.5,0),B(Bx(1.2,1.8,.05),stdM(0x8a1f3a),0,3.6,.1),B(Bx(1.24,.12,.08),b,0,4.55,.1),B(Oc(.24),basM(0xffc35a),0,5.2,0));const e=B(Bx(.5,.3,.06),b,0,3.7,.14);g.add(e);return OL(g)}
function mkStatue(){const g=new THREE.Group(),st=MB.stone();g.add(B(Bx(2,1,2),st,0,.5,0),B(Bx(2.2,.15,2.2),MB.brass(),0,1.05,0));try{const s=mkModel('legionary');s.traverse(o=>{if(o.isMesh&&!o.userData.hull&&o.material&&!o.material.isMeshBasicMaterial)o.material=st});s.position.y=1.1;s.scale.setScalar(1.3);g.add(s)}catch(e){}return OL(g)}
function mkArch(){const g=new THREE.Group(),b=MB.brass(),s=MB.cloud();for(const x of[-3.4,3.4])g.add(B(Bx(.8,5,.8),s,x,2.5,0),B(Bx(1,.2,1),b,x,4.98,0));g.add(B(Bx(7.6,.6,.8),s,0,5.4,0),B(Bx(7.8,.08,.9),basM(0xff4fd8),0,5.04,0));const gr=B4M.gear?B4M.gear(.8,.12,10,b):null;if(gr){gr.position.set(0,5.9,.45);g.add(gr)}return OL(g)}
/* the underside of a floating room: a rough slab of cloudstone, a cone of rock, hanging pipes and a pillar into the clouds */
function mkUnder(d){const w=(d&&d.w)||30,l=(d&&d.len)||30,hell=d&&d.hell,g0=new THREE.Group(),g=new THREE.Group();g0.add(g);if(d&&d.tilt)g.rotation.x=-Math.atan(d.tilt);const rk=hell?MB.dark():MB.rock(),cs=hell?MB.obs():MB.cloud(),gl=basM(hell?0xff6a2a:0x5ad8ff);
 g.add(B(Bx(w+.4,1.2,l+.4),cs,0,-.74,0),B(Bx(w+.6,.12,l+.6),MB.brass(),0,-.36,0));const sh=new THREE.Mesh(new THREE.CylinderGeometry(1,.15,1,7,1),rk);sh.scale.set(w*.55,Math.min(w,l)*.9,l*.55);sh.position.y=-1.2-Math.min(w,l)*.45;g.add(sh);
 const rn=H.rngS?H.rngS(Math.round(w*7+l)):Math.random;for(let i=0;i<8;i++){const x=(rn()-.5)*w*.8,z=(rn()-.5)*l*.8,L=3+rn()*8;g.add(B(Cy(.15,.15,L,6),MB.brass(),x,-1.2-L/2,z),B(Sp(.22,6),gl,x,-1.2-L,z))}
 for(let i=0;i<4;i++){const x=(rn()-.5)*w*.6,z=(rn()-.5)*l*.6;g.add(B(Bx(.06,.06,1.2),gl,x,-1.25,z))}
 if(!d||!d.nopillar)g.add(B(Cy(2.2,2.8,40,10),MB.stone(),0,-1.2-Math.min(w,l)*.6-20,0),B(Tr(2.4,.15,4,20),basM(0x5ad8ff),0,-14,0,PI/2));return g0}
/* a ship around a deck room: hull below, motorised fans on outriggers, bow, stern castle and smokestacks beyond the room's ends */
function mkShip(d){const w=(d&&d.w)||16,l=(d&&d.len)||40,war=d&&d.style==='war',g=new THREE.Group(),wd=war?stdM(0x3a4258,{metalness:.5,roughness:.4}):MB.wood(),dk=war?stdM(0x4a4a58):stdM(0x8a6a44,{roughness:.85}),pm=MB.brass(),gl=basM(war?0xff4fd8:0x5ad8ff),em=basM(0xff6a2a);
 for(let i=0;i<5;i++){const ww=w+1-i*(w/7),hh=1.1;g.add(B(Bx(ww,hh,l+2-i*2.4),i%2?wd:stdM(war?0x2a3040:0x4a3020),0,-.68-i*hh,0))}
 g.add(decal(B(Bx(w+.8,.08,l+1.6),dk,0,.005,0),1));for(let i=0;i<Math.floor(l/2.2);i++)g.add(decal(B(Bx(w,.02,.05),stdM(war?0x2a2a34:0x5a4028),0,.06,-l/2+1+i*2.2),2));
 for(const sd of[-1,1]){g.add(B(Bx(.16,.06,l),gl,sd*(w/2+.5),-.6,0),B(Bx(.1,.06,l),em,sd*(w/2+.4),-2.4,0));
  for(const k of[-.3,.3]){const z=k*l,arm=B(Bx(4,.35,.5),pm,sd*(w/2+2),-.5,z);g.add(arm);const cage=new THREE.Group();cage.position.set(sd*(w/2+4.4),-.5,z);g.add(cage);cage.add(B(Tr(1.8,.12,6,24),pm,0,0,0),B(Cy(.4,.4,1,10),MB.obs(),0,0,0,PI/2));const pr=B4M.propeller(pm,gl,1.5);cage.add(pr);(g.userData.props=g.userData.props||[]).push(pr);try{GR.smoke(cage,0,.4,-.8,0x5a5060,.6,3)}catch(e){}}}
 const bow=new THREE.Group();bow.position.set(0,-w*.32-.3,-l/2-1);g.add(bow);bow.add(B(Co(w*.42,7,4),wd,0,0,-3.4,-PI/2,PI/4),B(Cy(.1,.1,8,6),pm,0,w*.3,-6,-1.1),B(Sp(.5,8),basM(war?0xff4fd8:0x5ad8ff),0,w*.3+.3,-9.6));
 const stern=new THREE.Group();stern.position.set(0,0,l/2+3.4);g.add(stern);stern.add(B(Bx(w+.6,4,6),wd,0,-2.3,0),B(Bx(w*.6,1.2,.06),basM(war?0xff4fd8:0x5ad8ff),0,-2,3.04),B(Bx(w*.6,.1,.08),basM(0xffb347),0,-1.2,3.05));const sp=B4M.propeller(pm,basM(0xff4fd8),2.6);sp.position.set(0,-.6,3.6);stern.add(sp);g.userData.props.push(sp);
 for(const x of[-(w/2+1.4),w/2+1.4]){stern.add(B(Cy(.7,.8,9,10),MB.obs(),x,1.5,-1),B(Tr(.75,.1,4,14),pm,x,5.6,-1,PI/2),B(Tr(.75,.06,4,14),basM(0xff6a2a),x,3,-1,PI/2));try{GR.smoke(stern,x,6,-1,0x2a2430,1.4,5)}catch(e){}}
 if(war){for(const sd of[-1,1])for(let i=0;i<4;i++){const c=mkModel('deckcannon');c.position.set(sd*(w/2+.9),-.2,-l*.35+i*l*.23);c.rotation.y=sd*PI/2;c.scale.setScalar(1.4);g.add(c)}}
 g.add(halo(0xff6a2a,10,0,-6,0,.3));try{GR.neonize(g,war?0xff4fd8:0x5ad8ff,1,18)}catch(e){}return OL(g)}
function mkShipMast(d){const g=new THREE.Group(),wd=MB.wood(),cl=stdM(d&&d.red?0x9a3a3a:0xd8cfb8,{roughness:.9}),pm=MB.brass();const h=14;g.add(B(Cy(.3,.38,h,8),wd,0,h/2,0));
 for(let k=0;k<2;k++){const y=6+k*4.5,w=9-k*2;g.add(B(Cy(.1,.1,w,6),wd,0,y+2.2,0,0,0,PI/2));const s=B(Bx(w*.92,4,.06),cl,0,y,.2);g.add(s);g.add(B(Bx(w,.08,.08),basM(0xff4fd8),0,y+2,.24));const tk=t=>{s.rotation.y=Math.sin(t*1.1+k)*.05};(g.userData.ticks=g.userData.ticks||[]).push(tk)}
 g.add(B(Oc(.3),basM(0x5ad8ff),0,h+.5,0),halo(0x5ad8ff,1.6,0,h+.5,0,.6),B(Tr(.6,.06,4,14),pm,0,h-1,0,PI/2));return OL(g)}
function mkFrieze(){const g=new THREE.Group(),s=MB.stone(),gm=basM(0xffe6a0),dk=stdM(0xa89a84);g.add(B(Bx(4,8,.9),s,0,4,0));for(let i=0;i<3;i++){g.add(B(Bx(4.05,.12,1),gm,0,1.6+i*2.4,0));for(let k=0;k<3;k++){const f=new THREE.Group();f.position.set(-1.3+k*1.3,2.6+i*2.4,.47);g.add(f);f.add(B(Bx(.28,.9,.12),dk,0,0,0),B(Sp(.14,6),dk,0,.6,0),B(Bx(.5,.08,.1),dk,(k%2?.2:-.2),.2,0,0,0,k%2?-.6:.6))}}return OL(g)}
function mkRootPillar(){const g=new THREE.Group(),s=MB.stone(),ro=stdM(0x5a3a2a,{roughness:.9});g.add(B(Cy(2,3,30,10),s,0,15,0));for(let i=0;i<7;i++){const a=i/7*TAU;g.add(B(Co(.8,6,5),ro,Math.cos(a)*2.6,2.4,Math.sin(a)*2.6,0,0,Math.cos(a)*.4))}g.add(B(Tr(2.5,.15,4,20),basM(0xffb070),0,8,0,PI/2));return OL(g)}
function mkWheat(){const g=new THREE.Group(),m=stdM(0xe8c060,{roughness:.9});for(let i=0;i<14;i++){const x=(Math.random()-.5)*3,z=(Math.random()-.5)*3;g.add(B(Co(.12,1.1+Math.random()*.4,4),m,x,.6,z))}const a=new THREE.Object3D();a.userData.anim=(o,t)=>{g.rotation.z=Math.sin(t*1.3+g.id)*.04};g.add(a);return g}
function mkWindmill(){const g=new THREE.Group(),w=MB.wood(),s=MB.stone();g.add(B(Cy(1.4,2,7,8),s,0,3.5,0),B(Co(1.8,2,8),stdM(0x8a4a2a),0,8,0));const hub=new THREE.Group();hub.position.set(0,6.6,1.7);g.add(hub);for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.z=i*PI/2;hub.add(a);a.add(B(Bx(.2,5,.1),w,0,2.5,0),B(Bx(1.2,3.6,.05),stdM(0xe8dcc0),.7,3,0))}const an=new THREE.Object3D();an.userData.anim=(o,t)=>{hub.rotation.z=t*.6};g.add(an);return OL(g)}
function mkFarm(){const g=new THREE.Group(),w=MB.wood();g.add(B(Bx(5,3,4),stdM(0xd8c8a8),0,1.5,0),B(Co(3.8,2.4,4),stdM(0x8a4a2a),0,4.2,0,0,PI/4),B(Bx(1,1.8,.1),w,0,.9,2.02),B(Bx(.8,.7,.1),basM(0xffd27a),1.6,1.8,2.02));return OL(g)}
function mkGatehouse(){const g=new THREE.Group(),s=MB.cloud(),b=MB.brass();for(const x of[-4.5,4.5]){g.add(B(Bx(3,9,3),s,x,4.5,0),B(Co(2.3,2.6,4),stdM(0x3a4258),x,10.3,0,0,PI/4),B(Bx(3.1,.15,3.1),b,x,9,0),B(Bx(.6,1.2,.05),basM(0x5ad8ff),x,6,1.53))}g.add(B(Bx(6,1.6,2.4),s,0,7.6,0),B(Bx(6.1,.1,2.5),basM(0xff4fd8),0,6.8,0));const gr=B4M.gear(1,.15,12,b);gr.position.set(0,8.4,1.25);g.add(gr);return OL(g)}
function mkLedger(){const g=new THREE.Group(),m=decal({material:new THREE.MeshBasicMaterial({color:0xff4fd8,transparent:true,opacity:.35,depthWrite:false})},2).material;for(let i=0;i<5;i++){g.add(B(Bx(6,.02,.06),m,0,.03,-2.4+i*1.2));g.add(B(Bx(.06,.02,6),m,-2.4+i*1.2,.03,0))}for(let i=0;i<6;i++)g.add(decal(B(Bx(.3,.02,.3),basM(0xffc35a),(Math.random()-.5)*5,.07,(Math.random()-.5)*5),3));return g}
function mkLiftPad(){const g=mkModel('lift');return g}
const PROPS4=[
 ['b4rail','Sky Rail','A brass balustrade at the edge of the open sky.',()=>mkRail(),[B_(0,0,4,.3,1.15)]],
 ['b4lamp','Neon Lamp','A brass lamp post with a cyan neon lantern.',()=>mkLamp(),[C_(0,0,.18,3.6)]],
 ['b4banner','Aquila Banner','A legion banner under a brass eagle.',()=>mkBanner(),[C_(0,0,.14,5)]],
 ['b4statue','Legionary Statue','A carved Sky Legionary on a plinth.',()=>mkStatue(),[B_(0,0,2,2,4)]],
 ['b4arch','Brass Arch','A cloudstone arch with a turning gear.',()=>mkArch(),[B_(-3.4,0,.8,.8,5),B_(3.4,0,.8,.8,5)]],
 ['b4under','Island Underside','The rock and pipes under a floating floor.',(M,d)=>mkUnder(d),[]],
 ['b4ship','Sky Ship Hull','The hull, fans and stern castle of a flying ship around its deck.',(M,d)=>mkShip(d),[]],
 ['b4shipmast','Ship Mast','A mast with two sails and a neon spar.',(M,d)=>mkShipMast(d),[C_(0,0,.42,14)]],
 ['b4frieze','Frieze Wall','A carved band of the Column’s victories.',()=>mkFrieze(),[B_(0,0,4,.9,8)]],
 ['b4rootpillar','Pillar Root','Where a sky pillar meets the ground of Dacia.',()=>mkRootPillar(),[C_(0,0,2.6,30)]],
 ['b4wheat','Wheat','Golden steppe wheat.',()=>mkWheat(),[]],
 ['b4windmill','Windmill','A steppe windmill.',()=>mkWindmill(),[C_(0,0,1.8,8)]],
 ['b4farm','Farmstead','A steppe farmhouse.',()=>mkFarm(),[B_(0,0,5,4,4)]],
 ['b4gatehouse','Span Gatehouse','Twin towers over the Pontifex Span.',()=>mkGatehouse(),[B_(-4.5,0,3,3,9),B_(4.5,0,3,3,9)]],
 ['b4ledger','Ledger Floor','The forum floor, ruled like a ledger.',()=>mkLedger(),[]],
 ['b4lift','Rising Pillar','A pillar crown that rises when you stand on it (E).',()=>mkLiftPad(),[]]];
/* ---------- camera clarity: props that stand at eye height fade out while they're between the camera and you ---------- */
const FADEK=new Set(['b4ctree','b4statue','b4banner','b4stormlantern','b4lamp','b4billboard','b4mast','b4sunwell','b4deckcannon','b4dome','b4watchtower','b4skypillar','b4minaret','b4monolith','b4island2','b4zeppelin','b4galleon','b4span','b4column','b4rootpillar']);
function fadeReady(id,g){if(!FADEK.has(id)||!g)return g;g.traverse(n=>{if(n.isMesh&&n.material&&!Array.isArray(n.material)){const m=n.material.clone();m.userData=Object.assign({},m.userData,{b4op:m.transparent?m.opacity:1,b4tr:m.transparent});m.transparent=true;n.material=m}});g.userData.b4fade=1;return g}
let FADES=[];
B4BEGIN.push(()=>{FADES=[];for(const o of S.objs){if(!(FADEK.has(o.k)||o.k==='label'))continue;const g=RT.inst.get(o.id);if(!g)continue;
  g.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(g);if(box.isEmpty())continue;const mats=[];
  g.traverse(n=>{const m=n.material;if(!m||Array.isArray(m))return;if(n.isSprite||(m.userData&&m.userData.b4op!==undefined))mats.push([m,m.userData&&m.userData.b4op!==undefined?m.userData.b4op:m.opacity,n])});
  if(mats.length)FADES.push({box:box.expandByScalar(.3),c:box.getCenter(new THREE.Vector3()),mats,a:1,near:o.k==='label'?7:0})}});
const _fr=new THREE.Ray(),_fv=new THREE.Vector3(),_fh=new THREE.Vector3();
onTick(dt=>{if(!FADES.length)return;const c=CAM.position;_fh.set(P.x,P.y+1.3,P.z);_fv.copy(_fh).sub(c);const L=_fv.length();_fr.set(c,_fv.normalize());
 for(const F of FADES){if(F.box.distanceToPoint(_fh)>30){if(F.a<1){F.a=1;for(const[m,o,n]of F.mats){m.opacity=o;m.depthWrite=true;if(n.userData.hull)n.visible=true}}continue}
  let hit=F.box.containsPoint(c)||(F.near&&c.distanceTo(F.c)<F.near);if(!hit){const q=_fr.intersectBox(F.box,_fv);hit=!!q&&q.distanceTo(c)<L-.4}
  const t=hit?.16:1;if(Math.abs(F.a-t)<.01&&F.a===t)continue;F.a+=(t-F.a)*Math.min(1,dt*9);if(Math.abs(F.a-t)<.01)F.a=t;
  for(const[m,o,n]of F.mats){m.opacity=o*F.a;m.depthWrite=F.a>.95;if(n.userData.hull)n.visible=F.a>.7}}});
for(const[id,n,d,fn,col]of PROPS4)H.def(id,'Caelifex',n,d,(M,dd)=>fadeReady(id,liveify(fn(M,dd||{}))),{col});
/* the workshop's own set pieces, as placeable props */
const WS4=[['skypillar','Sky Pillar',[C_(0,0,2.4,20)]],['minaret','Minaret',[C_(0,0,1.5,19)]],['monolith','Monolith Tower',[B_(0,0,9,4.6,28)]],['forge','Ember Forge',[B_(0,0,6.6,5,11)]],['dome','Observatory Dome',[C_(0,0,3.5,8)]],['mast','Signal Mast',[C_(0,0,.6,17)]],
 ['colonnade','Colonnade',[]],['billboard','Neon Billboard',[C_(0,0,.3,5)]],['column','Column of Victories',[C_(0,0,5,34)]],['pier','Sky Pier',[]],['ctree','Cloud Tree',[C_(0,0,.4,4)]],['sunwell','Sun-well',[C_(0,0,2.6,1.4)]],['watchtower','Watchtower',[C_(0,0,2.1,13)]],
 ['stormlantern','Storm Lantern',[C_(0,0,.2,3.5)]],['deckcannon','Deck Cannon',[B_(0,0,1.6,2.6,1.4)]],['zeppelin','Zeppelin',[]],['galleon','Sky Galleon',[]],['warship','Warship',[]],['island2','Floating Island',[]],['span','Sky Bridge',[]],['dreadnought','Dreadnought',[]]];
for(const[k,n,col]of WS4)H.def('b4'+k,'Caelifex',n,'From the Caelifex workshop.',(M,d)=>fadeReady('b4'+k,mkModel(k,d||{})),{col});
H.def('b4portal','Caelifex','Chapter Portal','A ring of brass and neon that opens onto a chapter of Book IV.',(M,d)=>mkModel('chportal',{n:(d&&d.n)||22,c:(d&&d.c)||0x5ad8ff}),{col:[C_(-2.4,0,.4,7),C_(2.4,0,.4,7)]});

/* =====================================================================  THE CHAPTERS  ===================================================================== */
const CHD=Object.fromEntries(B4D.CH.map(c=>[c.id,c]));
for(let n=22;n<=28;n++)ROMAN[n]=['I','II','III','IV','V','VI','VII'][n-22];
const FX4={steppe:{fireflies:0,dust:1,mist:0,leaves:1,snow:0,ash:0},armada:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,smoke:1},span:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0},forum:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},
 undersky:{fireflies:1,dust:1,mist:1,leaves:0,snow:0,ash:0,embers:1},archive:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},crown:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1,embers:1}};
const CHDX={};/* Book V's chapters join here (g11) */
const sayB=(c,i,who)=>{const b=(CHD[c]||CHDX[c]).beats[i];return b?[who||'starr',b[0]+'. '+b[1]]:null};
/* room list: t, name, g (enemy groups), sky (floats), w/len, ship, lift (a void gap ridden by a rising pillar), hz */
const B4L={
 ch22:{theme:'steppe',mood:'dawn',env:'skyday',ground:'grass',paint:2,paintC:1,wall:'dwall2',seed:2201,icon:'🏛',accent:'#ffc35a',boss:'columnar',bossHp:9500,rec:21,len:'Long',ally:'aerin',
  npc:[['aerin',-5,-2,'Aerin Vale','Wingwright Lancer','I was sent to survey “the empty land below”. Nobody told me anyone lived here. Nobody told me about the shade.'],['starr',5,-2,'Starr','Curator of the Neon Codex','The pillars are written in a hand I almost know.']],
  rooms:[{t:'arena',name:'the shaded wheat',g:[['cogwing',5],['mason',1],['gearling',3]],say:0},{t:'arena',name:'the fallen glider',g:[['legionary',3],['signifer',1],['gearling',3]],say:1},{t:'corr',lift:1},{t:'arena',name:'the pillar crowns',sky:1,g:[['cogwing',6],['skiff',1],['legionary',2],['mason',1]],say:2},{t:'corr',sky:1},{t:'boss',sky:1,w:58,len:46,say:3}]},
 ch23:{theme:'armada',mood:'dusk',env:'skygale',ground:'stone',paint:1,paintC:1,wall:'dwall2',seed:2301,icon:'⛵',accent:'#ff4fd8',boss:'aquilon',bossHp:10500,rec:22,len:'Long',ally:'odalys',sky:1,entryShip:'galleon',
  npc:[['odalys',-5,-2,'Odalys Brightwell','Zeppelin Corsair','Welcome aboard the Lantern Gull. Mind the rail: below it is a very long way to anything.'],['aerin',5,-2,'Aerin Vale','Wingwright Lancer','The Armada sails tonight. If we board them from the gangplanks, they will never see us coming.']],
  rooms:[{t:'arena',name:'the corsair skiffs',ship:'galleon',w:20,len:44,g:[['corsair',4],['skiff',2],['gearling',3]],say:0},{t:'rift',name:'the broadside decks',ship:'war',w:24,len:44,g:[['legionary',3],['corsair',2],['cherub',1]],say:1,n:3},{t:'arena',name:'the galleon of the line',ship:'galleon',w:20,len:44,g:[['brute',1],['corsair',3],['skiff',2],['signifer',1]],say:2},{t:'boss',ship:'war',w:46,len:56,say:3}]},
 ch24:{theme:'span',mood:'dawn',env:'skyday',ground:'stone',paint:0,paintC:1,wall:'dwall2',seed:2401,icon:'🌉',accent:'#c8913a',boss:'apollyx',bossHp:12000,rec:23,len:'Long',ally:'aerin',sky:1,
  npc:[['aerin',-5,-2,'Aerin Vale','Wingwright Lancer','The Pontifex Span runs from the Crown to the eastern isles. Half of it is still scaffold.'],['vellum',5,-2,'Magister Vellum','Archivist of the Column','Every bridge is a promise that the far side exists. Mind which tiles keep theirs.']],
  rooms:[{t:'arena',name:'the first pier',w:22,len:42,g:[['rivetspider',3],['legionary',3],['cogwing',4]],say:0},{t:'arena',name:'the rivet run',w:18,len:46,g:[['rivetspider',3],['mason',2],['skiff',1]],hz:'collapse',say:1},{t:'rift',name:'the keystone',w:40,len:36,g:[['legionary',3],['brute',1],['cherub',1]],say:2,n:3},{t:'boss',w:54,len:48,say:3}]},
 ch25:{theme:'forum',mood:'dusk',env:'skydusk',ground:'stone',paint:0,paintC:1,wall:'dwall2',seed:2501,icon:'🏟',accent:'#ff4fd8',boss:'census',bossHp:13000,rec:24,len:'Long',ally:'vellum',sky:1,
  npc:[['vellum',-5,-2,'Magister Vellum','Archivist of the Column','The Forum counts everything: grain, sails, souls. It has never once counted itself.'],['odalys',5,-2,'Odalys Brightwell','Zeppelin Corsair','Four winds, four senate steps, one very large abacus. Keep your buffs close.']],
  rooms:[{t:'arena',name:'the north wind',g:[['levydrone',2],['legionary',3],['signifer',1],['cogwing',4]],hz:'wind',say:0},{t:'arena',name:'the ledger floor',g:[['levydrone',2],['echo',3],['seer',1],['gearling',3]],hz:'grid',say:1},{t:'rift',name:'the senate of winds',g:[['legionary',3],['cherub',2],['skiff',1]],hz:'wind',say:2,n:4},{t:'boss',w:54,len:50,say:3}]},
 ch26:{theme:'undersky',mood:'night',env:'undersky',ground:'dirt',paint:3,paintC:1,wall:'dwall2',seed:2601,icon:'⛰',accent:'#9dff7a',boss:'deceval',bossHp:14000,rec:25,len:'Long',ally:'tavi',ground4:1,
  npc:[['tavi',-5,-2,'Tavi of the Groundborn','Rootrunner','You came down. Most of them only look down. Welcome to Dacia: we are what the shade falls on.'],['b4:ilsabet',5,-2,'Ilsabet','Sun-well Keeper','Keep the wells lit. When the sky takes the sun, the wells are all the sun we have.']],
  rooms:[{t:'arena',name:'the root hollows',g:[['falxman',3],['seer',1],['gearling',3]],say:0},{t:'arena',name:'the sun-well village',g:[['falxman',2],['seer',2],['brute',1]],say:1},{t:'rift',name:'the storm lanterns',g:[['falxman',3],['seer',1],['fleeting',3]],say:2,n:3},{t:'boss',w:54,len:48,say:3}]},
 ch27:{theme:'archive',mood:'crypt',env:'archive',ground:'stone',paint:0,paintC:1,wall:'dwall2',seed:2701,icon:'📜',accent:'#ffe6a0',boss:'legate',bossHp:16000,rec:26,len:'Long',ally:'vellum',inside:1,
  npc:[['vellum',-5,-2,'Magister Vellum','Archivist of the Column','Inside the pillar every victory is carved, including the ones that have not happened yet.'],['aurealius',5,-2,'Aurealius Maximus','Founder of the Aurealium Order','I know this stair. I do not know how I know it.']],
  rooms:[{t:'arena',name:'the frieze of dawn',g:[['echo',4],['legionary',2],['fleeting',2]],say:0},{t:'arena',name:'the stair of victories',g:[['echo',4],['sentinel',1],['seer',1]],say:1},{t:'rift',name:'the uncarved bands',g:[['echo',4],['legionary',2],['cherub',1]],say:2,n:4},{t:'boss',w:50,len:48,say:3}]},
 ch28:{theme:'crown',mood:'dusk',env:'skydusk',ground:'stone',paint:0,paintC:1,wall:'dwall2',seed:2801,icon:'👑',accent:'#ffe6a0',boss:'optimar',bossHp:26000,rec:27,len:'Very long',ally:'odalys',sky:1,
  npc:[['b4:herald',-5,-2,'Herald Signa','Voice of the Imperator','The Imperator receives you at the summit. I was told to say that. I am… no longer sure what it means.'],['aurealius',5,-2,'Aurealius Maximus','Founder of the Aurealium Order','Whatever is at the top of this minaret, it was built with my name on it.']],
  rooms:[{t:'arena',name:'the laurel gate',g:[['sentinel',2],['cherub',2],['legionary',3]],say:0},{t:'arena',name:'the broadside terrace',g:[['skiff',2],['corsair',3],['brute',1],['cogwing',4]],say:1},{t:'rift',name:"the builder's anchors",g:[['sentinel',1],['legionary',3],['signifer',1],['echo',2]],say:2,n:4},{t:'boss',w:64,len:58,say:3}]}};
const POOL4={ch22:['cogwing','mason','signifer','gearling','legionary','skiff'],ch23:['corsair','skiff','legionary','gearling','cherub','brute','signifer'],ch24:['rivetspider','legionary','cogwing','mason','skiff','brute','cherub'],ch25:['levydrone','legionary','signifer','cogwing','echo','seer','gearling','cherub','skiff'],ch26:['falxman','seer','gearling','brute','fleeting'],ch27:['echo','legionary','fleeting','sentinel','seer','cherub'],ch28:['sentinel','cherub','legionary','skiff','corsair','brute','cogwing','signifer','echo']};
const WID4={entry:30,corr:8,arena:44,rift:46,boss:50},LEN4={entry:26,corr:13,arena:34,rift:34,boss:46};
function regCh4(id,book){const c=CHD[id]||CHDX[id],L=B4L[id],n=c.n;
 const C={id,n,tier:7,book,title:c.title,place:c.place,icon:L.icon,accent:L.accent,theme:L.theme,mood:L.mood,ground:L.ground,boss:L.boss,rec:L.rec,pool:POOL4[id].slice(),len:L.len,blurb:c.world.feel+'. '+c.mech[0]+'.',intro:c.intro,outro:c.outro,fx:FX4[L.theme]};
 if(!CHI[id]){CHAPTERS.push(C);CHI[id]=C}
 const segs=[{t:'entry',npc:L.npc.map(x=>x.slice()),w:L.entryShip?20:30,len:L.entryShip?40:26,sky:L.sky||0,ship:L.entryShip||null},COR()];if(L.sky)segs[1].sky=1;
 /* objective lines are spoken by this chapter's own cast in turn (its two NPCs and the ally), each in their own portrait */
 const cast=[...new Set([...(L.npc||[]).map(n=>n[0]),L.ally].filter(Boolean))],cast2=cast.filter(h=>h!=='starr'),CAST=cast2.length?cast2:['starr'];
 L.rooms.forEach((r,i)=>{const sy=r.say!=null?sayB(id,r.say,CAST[r.say%CAST.length]):null;
  if(r.t==='corr'){const s=COR();if(r.lift)s.lift=1;if(r.sky||L.sky)s.sky=1;segs.push(s);return}
  const o={name:r.name,dress:L.theme,g:(r.g||[]).map(x=>x.slice()),sky:r.sky||L.sky||0,ship:r.ship||null,hz4:r.hz||null,deck5:r.deck||null};if(r.w)o.w=r.w;if(r.len)o.len=r.len;if(sy)o.say=sy;if(r.n)o.n=r.n;if(r.t==='rift')o.chest=1;
  if(r.t==='boss'){segs.push(Object.assign(BOS({kind:L.boss,hp:L.bossHp,tag:'b'+i,dress:L.theme,say:sy}),{sky:r.sky||L.sky||0,ship:r.ship||null,deck5:r.deck||null,hz4:r.hz||null,w:r.w||WID4.boss,len:r.len||LEN4.boss}));return}
  segs.push(r.t==='rift'?RFT(o):ARN(o));const nx=L.rooms[i+1];if(nx&&nx.t!=='corr'){const s=COR();if(L.sky||(o.sky&&nx.sky))s.sky=1;segs.push(s)}});
 for(const s of segs){s.w=s.w||WID4[s.t];s.len=s.len||LEN4[s.t]}
 LAYOUT[id]={seed:L.seed,paint:L.paint,paintC:L.paintC,wall:L.wall,tag:L.theme,segs}}
for(const id of B4IDS)regCh4(id,4);

/* ---------- dressing for each theme ---------- */
const sc4=(A,R,rng,kinds,n,o)=>scatter(A,R,rng,kinds,n,o||{});
const rows4=(R,step)=>{const a=[];for(let z=R.z0+4;z<R.z1-4;z+=step)a.push(z);return a};
Object.assign(DRESS,{
 steppe(A,R,rng,o){const cz=(R.z0+R.z1)/2;if(R.sky){for(const z of rows4(R,11)){A('b4lamp',R.x0+2,z,{r:PI/2});A('b4lamp',R.x1-2,z,{r:-PI/2})}A('b4banner',o.i%2?-12:12,cz-4);A('b4statue',o.i%2?12:-12,cz+5,{r:fc(o.i%2?12:-12,cz+5)});return}
  sc4(A,R,rng,['b4wheat','b4wheat','b4wheat','b4wheat'],14,{minX:6});A('b4windmill',o.i%2?-15:15,cz-6,{r:rng()*6});A('b4farm',o.i%2?14:-14,cz+6,{r:rng()*.6});A('b4skypillar',o.i%2?9:-9,cz-2,{s:.75});A('b4lamp',-6,R.z1-6);A('b4lamp',6,R.z1-6)},
 armada(A,R,rng,o){const cz=(R.z0+R.z1)/2,w=R.x1-R.x0;A('b4deckcannon',R.x0+2,cz-6,{r:PI/2});A('b4deckcannon',R.x1-2,cz+6,{r:-PI/2});A('supplycrate',-w*.25,cz+3,{r:rng()});A('supplycrate',w*.25,cz-8,{r:rng()});A('b4lamp',R.x0+1.5,R.z0+4,{r:PI/2});A('b4lamp',R.x1-1.5,R.z1-6,{r:-PI/2})},
 span(A,R,rng,o){const cz=(R.z0+R.z1)/2;for(const z of rows4(R,9)){A('b4lamp',R.x0+1.6,z,{r:PI/2});A('b4lamp',R.x1-1.6,z,{r:-PI/2})}A('b4gatehouse',0,R.z0+4,{});A('b4banner',R.x0+4,cz,{r:PI/2});A('b4banner',R.x1-4,cz,{r:-PI/2});if(R.x1-R.x0>30){A('b4statue',-12,cz+4);A('b4statue',12,cz-4,{r:PI})}},
 forum(A,R,rng,o){const cz=(R.z0+R.z1)/2;for(const z of rows4(R,10)){A('b4lamp',R.x0+2,z,{r:PI/2});A('b4lamp',R.x1-2,z,{r:-PI/2})}A('b4billboard',o.i%2?-14:14,cz-6,{r:o.i%2?PI/2:-PI/2});A('b4statue',o.i%2?12:-12,cz+6);A('b4ledger',0,cz,{s:1.4});sc4(A,R,rng,['b4banner','b4lamp','b4stormlantern'],5,{minX:9})},
 undersky(A,R,rng,o){const cz=(R.z0+R.z1)/2;A('b4rootpillar',o.i%2?-14:14,cz-4);A('b4stormlantern',o.i%2?10:-10,cz+6);A('b4stormlantern',o.i%2?-8:8,cz-10);A('b4watchtower',o.i%2?16:-16,cz+8,{s:.6});A('b4sunwell',o.i%2?-6:6,cz+3,{s:.6});sc4(A,R,rng,['b4ctree','b4stormlantern','supplycrate','b4ctree'],8,{minX:7})},
 archive(A,R,rng,o){const cz=(R.z0+R.z1)/2;for(const z of rows4(R,10)){A('b4statue',R.x0+3,z,{r:PI/2});A('b4statue',R.x1-3,z,{r:-PI/2})}A('b4banner',o.i%2?-8:8,cz);A('b4lamp',-5,R.z0+4);A('b4lamp',5,R.z0+4)},
 crown(A,R,rng,o){const cz=(R.z0+R.z1)/2;for(const z of rows4(R,11)){A('b4lamp',R.x0+2,z,{r:PI/2});A('b4lamp',R.x1-2,z,{r:-PI/2})}A('b4statue',o.i%2?-13:13,cz-5);A('b4banner',o.i%2?13:-13,cz+5);A('b4deckcannon',o.i%2?-10:10,cz+9,{r:rng()*6});A('b4ctree',o.i%2?9:-9,cz-9)}});

/* ---------- the open sky: rebuild each Book IV chapter's terrain and walls after the generator has laid it out ---------- */
const WALLK=new Set(['dwall','dwall2','tree','fbush']);
function roomsOf(id,sc){const L=LAYOUT[id],segs=L.segs.map((s,i)=>Object.assign({i},s));let cur=sc.d/2-14;const out=[];for(const s of segs){const z1=cur,z0=cur-s.len;cur=z0;out.push(Object.assign({},s,{x0:-s.w/2,x1:s.w/2,z0,z1,cz:(z0+z1)/2,p:s.t==='corr'?L.paintC:L.paint}))}return out}
const hills=(x,z)=>8.6+2*Math.sin(x*.31+1)*Math.cos(z*.27)+1.2*Math.sin((x+z)*.7);
function b4Shape(C,sc){const id=C.id,L=B4L[id];const rooms=roomsOf(id,sc);sc.b4rooms=rooms.map(r=>({x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,t:r.t,sky:!!r.sky,i:r.i}));const A=adder(sc);
 sc.b4env=L.env;sc.b4sky=!!(L.sky||rooms.some(r=>r.sky));sc.fog=L.sky?1:sc.fog;
 const skyZ=rooms.filter(r=>r.sky&&!r.lift).reduce((m,r)=>Math.max(m,r.z1),-1e9);
 const inside=!!L.inside;
 flatTerrain(sc,(x,z)=>{for(const r of rooms){if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){if(r.lift&&z<r.z1-5)return{h:-60,p:4};return{h:0,p:(r.sky&&!L.sky)?1:r.p}}}
  if(inside)return{h:14+Math.sin(x*.4)*.6,p:0};const zr=rooms.find(r=>z<=r.z1+4&&z>=r.z0-4);if(sc.b4sky&&(z<=skyZ+3||(zr&&(zr.sky||zr.lift))))return{h:-60,p:4};return{h:hills(x,z),p:0}});
 /* walls: rails at the edge of the sky (with gaps you can be thrown through), frieze inside the pillar, stone on the ground */
 const objs=[];let k=0;for(const o of sc.objs){if(!WALLK.has(o.k)){objs.push(o);continue}const r=rooms.find(r=>o.z<=r.z1+1&&o.z>=r.z0-1);const sky=r&&(r.sky||r.lift);
  if(inside){o.k='b4frieze';objs.push(o);continue}if(r&&r.lift){if(o.z>r.z1-5.5){o.k='b4rail';objs.push(o)}continue}if(sky){k++;if(r.t==='corr'||r.ship||(k%3!==0)){o.k='b4rail';o.y=(o.y||0);objs.push(o)}continue}objs.push(o)}sc.objs=objs;
 /* generic dungeon dressing becomes the kingdom's own */
 const SW={chandelier:sc.b4sky?'b4lamp':'b4lamp',kstatue:'b4statue',dbanner:'b4banner',darch:'b4arch',pillar:inside?'b4statue':'b4lamp'};
 for(const o of sc.objs){if(SW[o.k]){o.k=SW[o.k];if(o.k==='b4lamp'&&o.y)o.y=0}if(o.k==='brazier'&&(sc.b4sky||inside))o.k='b4stormlantern';if(o.k==='portalS'&&o.d&&o.d.target==='hub'){o.d.target=L.b5?HUB5:HUBID;o.d.label=L.b5?'THE ROOST':'CAELIFEX'}}
 const KEEP4=new Set(['b4rail','b4under','b4lift','b4ship','b4shipmast','gate','portalS','spawner','bossSpawn','cp','npc']);
 sc.objs=sc.objs.filter(o=>{if(o.k==='spikes'&&sc.b4sky)return false;if(KEEP4.has(o.k))return true;const r=rooms.find(r=>o.z<=r.z1+.5&&o.z>=r.z0-.5);if(!r)return true;if(r.lift&&o.z<r.z1-5.5)return false;if(['anchor','chest','rift','altar','relic','zone'].includes(o.k)){o.x=Math.max(r.x0+2.5,Math.min(r.x1-2.5,o.x));return true}if((r.sky||r.lift)&&Math.abs(o.x)>(r.x1-r.x0)/2-.4)return false;return true});
 /* under every floating room: its underside; ships around deck rooms; masts on deck; the lift over the gap */
 for(const r of rooms){if(!r.sky&&!r.lift)continue;const w=r.x1-r.x0,l=r.z1-r.z0;
  if(L.b5){b5Under(r,A,L,id);continue}
  if(r.ship){A('b4ship',0,r.cz,{r:PI,d:{w,len:l,style:r.ship==='war'?'war':'gal'}});if(r.t!=='boss')for(const z of[r.cz-l*.22,r.cz+l*.22])A('b4shipmast',0,z,{d:{red:z<r.cz}})}
  else if(r.lift){A('b4under',0,r.z1-2.5,{d:{w:6,len:5,nopillar:1}});A('b4lift',0,r.z1-2.5,{d:{tx:0,tz:r.z0-4}})}
  else A('b4under',0,r.cz,{d:{w,len:l,hell:id==='ch28'&&r.t==='boss'?0:(r.i%3===2?1:0),nopillar:r.t==='corr'}})}
 /* the sky around each floating room: pillars rising out of the clouds, islands and ships in the near distance */
 const DEC={steppe:[['b4skypillar',{y:-24,s:1.3}],['b4skypillar',{y:-30,s:1.6}]],armada:[['b4zeppelin',{y:10,s:1.2}],['b4galleon',{y:-4,s:1.1}]],span:[['b4skypillar',{y:-26,s:1.2}],['b4span',{y:-10,s:.9}]],forum:[['b4island2',{y:-8,s:.8}],['b4monolith',{y:-14,s:.8}]],crown:[['b4island2',{y:-6,s:.9}],['b4minaret',{y:-16,s:1.1}],['b4skypillar',{y:-28,s:1.4}]]};
 const dl=L.b5?DEC5[L.theme]:DEC[L.theme];if(dl&&sc.b4sky){let q=0;for(const r of rooms){if(!r.sky||r.t==='corr'||r.lift)continue;const w=r.x1-r.x0;for(const sd of[-1,1]){const[k,o]=dl[(q++)%dl.length];A(k,sd*(w/2+12+((q*7)%9)),r.cz+((q*13)%11)-5,Object.assign({r:sd>0?-PI/2:PI/2},o,{y:o.y+60}))}}}
 /* ground rooms under the kingdom: the shade of the islands overhead and the pillars that hold them */
 if(L.ground4||id==='ch22')for(const r of rooms){if(r.sky||r.lift||r.t==='corr')continue;A('b4rootpillar',r.x0-6,r.cz-4);A('b4rootpillar',r.x1+6,r.cz+5)}
 /* room hazards */
 for(const r of rooms){if(r.hz4==='grid')A('b4ledger',0,r.cz,{s:3})}
 sc.b4hz=rooms.filter(r=>r.hz4).map(r=>({hz:r.hz4,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,cz:r.cz}));
 if(L.b5)b5Post(C,sc,rooms,A);
 return sc}
{const _g=genChapter;genChapter=function(C){const sc=_g.apply(this,arguments);try{if((C.book===4||C.book===5)&&sc){b4Shape(C,sc);if(sc.quest){sc.quest.chapter='BOOK '+(C.book===5?'V':'IV')+' · CHAPTER '+ROMAN[C.n];sc.quest.steps.forEach(s=>{if(s.type==='boss'&&C.boss==='optimar')s.hint='A raid boss: hold the anchors, silence the batteries, split the halves, shelter from the Grace, carve the last band.'})}}}catch(e){console.warn('[b4 shape]',e)}return sc}}
const fc=(x,z)=>Math.atan2(-x,-z);

/* ---------- live room hazards: wind lanes in the Forum, collapsing tiles on the Rivet Run, laser rows on the ledger floor ---------- */
B4BEGIN.push(()=>{const hz=S.b4hz||[];for(const h of hz){if(h.hz==='wind'){const l=h.z1-h.z0,w=h.x1-h.x0;for(let i=0;i<2;i++){const z=h.z0+l*(i===0?.3:.7);windAdd(0,z,w,5,(i?1:-1)*PI/2,7,1e9,0xdfe8ff)}}}});
onTick(dt=>{if(!S||!S.b4hz)return;for(const h of S.b4hz){if(P.z>h.z1||P.z<h.z0||P.dead)continue;h.t=(h.t||0)-dt;if(h.t>0)continue;
  if(h.hz==='collapse'){h.t=2.6;const x=clamp(P.x+rr(-4,4),h.x0+3,h.x1-3),z=clamp(P.z+(P.vz||0)*.8+rr(-4,4),h.z0+3,h.z1-3);rectTele(x,z,4,4,0,1.4,0xff8a3a,()=>holeAt(x,z,4,3))}
  if(h.hz==='grid'){h.t=4.2;const n=4,gap=Math.floor(Math.random()*n);for(let i=0;i<n;i++){if(i===gap)continue;const z=h.z0+(h.z1-h.z0)*(i+.5)/n;rectTele(0,z,h.x1-h.x0,1.4,0,1.3,0xff4fd8,()=>beamHit(0,z,h.x1-h.x0,1.4,0,30,0xff4fd8,true))}}}});

/* ---------- the rising pillar (Chapter XXII): stand on it and ride from the steppe into the clouds ---------- */
let RIDE=null;
B4BEGIN.push(()=>{for(const o of S.objs)if(o.k==='b4lift'&&!(o.d&&o.d.deco)){const g=RT.inst.get(o.id);INTER.push({x:o.x,z:o.z,r:2.8,lift:1,on:()=>!RIDE&&!P.dead,label:'Ride the <b>rising pillar</b> into the clouds',act:()=>{RIDE={t:0,o,g,y0:g?g.position.y:0,x:o.x,z:o.z};P.x=o.x;P.z=o.z;P.inv=4;try{titleCard('THE RISING STONE','Ride the pillar','From the steppe into the clouds');sfx(60,2.4,'sawtooth',.06,40)}catch(e){}}})}});
onTick(dt=>{if(!RIDE)return;RIDE.t+=dt;const k=Math.min(1,RIDE.t/2.6),y=RIDE.y0+k*k*30;if(RIDE.g)RIDE.g.position.y=y;P.x=RIDE.x;P.z=RIDE.z;P.y=y+.35;P.vy=0;P.grounded=true;try{CY.shake=Math.max(CY.shake,.15);sparks.emit(RIDE.x+rr(-2,2),y-1,RIDE.z+rr(-2,2),0xeef2f6,2,3,.3,.6,-4)}catch(e){}
 if(k>=1){const d=RIDE.o.d||{},tz=d.tz!==undefined?d.tz:RIDE.z-20;if(RIDE.g)RIDE.g.position.y=RIDE.y0;P.x=d.tx||0;P.z=tz;P.y=gY(P.x,P.z)+.3;P.safe={x:P.x,y:P.y,z:P.z};P.inv=1.2;RIDE=null;try{toast('Above the clouds. <b>Caelifex</b> is all around you.','good')}catch(e){}}});
onClear(()=>{RIDE=null;for(let i=INTER.length-1;i>=0;i--)if(INTER[i].lift)INTER.splice(i,1)});

/* ---------- the chapter menu: a Book IV header, Caelifex at the top of the book, and the unlock text ---------- */
(function(){const s=document.createElement('style');s.textContent='.cs-book.b4{color:#ffe6a0;border-top:1px solid #ffffff22;margin-top:6px}.cs-card.b4hub{--ac:#5ad8ff;background:linear-gradient(90deg,#5ad8ff22,#ff4fd811)}.cs-card.b4hub .cs-n{font-size:20px}';document.head.appendChild(s)})();
let B4SEL=false;
const hubOpen=()=>{try{return chUnlocked(CHI.ch22)||B4IDS.some(id=>PROG[id]&&(PROG[id].i>0||PROG[id].done))}catch(e){return false}};
{const _r=renderChapters;renderChapters=function(){_r.apply(this,arguments);try{const el=$('chsel');const L=el.querySelector('.cs-list');if(!L)return;const c22=L.querySelector('[data-id="ch22"]');
  if(c22&&!L.querySelector('.cs-book.b4')){const h=document.createElement('div');h.className='cs-book b4';h.textContent='Book IV · Caelifex · The Builders of the Open Sky';L.insertBefore(h,c22);
   const hc=document.createElement('div');hc.className='cs-card b4hub '+(hubOpen()?'new':'locked')+(B4SEL?' on':'');hc.dataset.b4='hub';hc.innerHTML='<div class="cs-n">☁</div><div class="cs-i"><b>Caelifex</b><small>The Kingdom of the Open Sky · explore</small><div class="cs-m">Islands, bridges, ships and a portal to every chapter</div></div><div class="cs-s">'+(hubOpen()?'MAP':'🔒')+'</div>';L.insertBefore(hc,c22);
   hc.onclick=()=>{B4SEL=true;renderChapters();try{sfx(420,.04,'sine',.03,60)}catch(e){}}}
  L.querySelectorAll('.cs-card:not(.b4hub)').forEach(c=>{const o=c.onclick;c.onclick=function(){B4SEL=false;return o&&o.apply(this,arguments)}});
  if(B4SEL){L.querySelectorAll('.cs-card.on:not(.b4hub)').forEach(c=>c.classList.remove('on'));const det=el.querySelector('.cs-det');const H4=B4D.HUB||{};
   if(det){det.style.setProperty('--ac','#5ad8ff');det.innerHTML='<div class="cs-ban"><div class="cs-bg"></div><div class="cs-bt"><div class="cs-k">BOOK IV · THE KINGDOM</div><div class="cs-h">Caelifex</div><div class="cs-p">'+E(H4.sub||'The kingdom itself, explorable between chapters')+'</div></div></div><div class="cs-body"><p class="cs-story">'+E(H4.about||'')+'</p><div class="cs-cols"><div><h4>Districts</h4><ol class="cs-obj">'+(H4.districts||[]).map(d=>'<li><b>'+E(d[0])+'</b> · '+E(d[1])+'</li>').join('')+'</ol></div><div><h4>Portals</h4><ol class="cs-obj">'+B4IDS.map(id=>'<li class="'+(PROG[id]&&PROG[id].done?'dn':'')+'">'+ROMAN[CHI[id].n]+' · '+E(CHI[id].title)+'</li>').join('')+'</ol><h4>Mind the edges</h4><div class="cs-rw"><span>A fall costs a quarter of your health</span></div></div></div><div class="btns">'+(hubOpen()?'<button class="pb" id="cs-b4go">☁ Enter Caelifex</button>':'<button class="pb" disabled>🔒 Finish Book III · Chapter VII to unlock</button>')+'</div></div>';
    const b=$('cs-b4go');if(b)b.onclick=()=>{closeChapters();travel(HUBID)}}return}
  const C=CHI[CSEL];if(C&&C.book===4){const k=el.querySelector('.cs-k');if(k)k.textContent='BOOK IV · CHAPTER '+ROMAN[C.n];const b=el.querySelector('.cs-det button.pb[disabled]');if(b)b.textContent=C.n===22?'🔒 Finish Book III · Chapter VII to unlock':'🔒 Finish Book IV · Chapter '+ROMAN[C.n-1]+' to unlock'}}catch(e){console.warn('[b4 menu]',e)}}}
{const _c=closeChapters;closeChapters=function(){B4SEL=false;return _c.apply(this,arguments)}}
/* the title screen counts the new book */
{const fix=()=>{try{const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const R=[[/Twenty-nine champions/i,'Thirty-three champions'],[/twenty-one chapters/i,'twenty-eight chapters'],[/three books, twenty-eight chapters/i,'four books, twenty-eight chapters'],[/three books, twenty-one chapters/i,'four books, twenty-eight chapters'],[/the Rift, the rise of the Corinthians and Ethopraxia/i,'the Rift, the Corinthians, Ethopraxia and Caelifex'],[/Book III now live/i,'Book IV now live']];let n;while(n=W.nextNode()){let t=n.nodeValue,c=t;for(const[a,b]of R)if(a.test(t))t=t.replace(a,m=>m===m.toUpperCase()?b.toUpperCase():b);if(t!==c)n.nodeValue=t}}catch(e){}};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',fix);else fix();setTimeout(fix,1700);setTimeout(fix,5200)}

/* ---- g5_hub.js ---- */
/* =====================================================================================================
   BOOK IV · CAELIFEX · the kingdom itself, its own explorable map (from the chapter menu, at the top of Book IV).
   Five islands on their pillars, the Root Terrace below the Crown, bridges between them, two moored ships you can walk aboard
   (the Lantern Gull at the Galleon Docks, the Imperatrix Ventorum at the Ember Foundry), and a portal for every chapter.
   Off the edges is open sky: a fall costs a quarter of your health.
   ===================================================================================================== */
const ISL=[{id:'crown',name:'Crown Forum',x:0,z:0,r:24,h:0,p:0},{id:'foundry',name:'The Ember Foundry',x:-12,z:-66,r:15,h:3.6,p:3,hell:1},{id:'heaven',name:'The Gilded Quarter',x:64,z:-14,r:16,h:-3,p:0},
 {id:'docks',name:'Galleon Docks',x:-64,z:16,r:14,h:-1.8,p:1},{id:'gardens',name:'Hanging Gardens',x:20,z:62,r:13,h:1.2,p:2},{id:'root',name:'The Root Terrace',x:34,z:-36,r:11,h:-7,p:3}];
const ISI=Object.fromEntries(ISL.map(i=>[i.id,i]));
const BRG=[['crown','foundry'],['crown','heaven'],['crown','docks'],['crown','gardens'],['crown','root'],['heaven','root']];
/* walkable decks: the Lantern Gull (galleon) south of the docks, the Imperatrix Ventorum (warship) east of the foundry */
const DECKS=[{id:'gull',name:'The Lantern Gull',x0:-71,x1:-57,z0:36,z1:76,h:-1.8,style:'gal',ax:'z',plank:[[-64,30,-64,36.5]]},{id:'ventorum',name:'The Imperatrix Ventorum',x0:9,x1:51,z0:-75,z1:-57,h:3.6,style:'war',ax:'x',plank:[[3,-66,9.5,-66]]}];
const segD=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1;let t=((px-ax)*vx+(pz-az)*vz)/L2;t=Math.max(0,Math.min(1,t));return[Math.hypot(px-(ax+vx*t),pz-(az+vz*t)),t]};
function genHub(){const W=208,D=208;
 const sc=mkScene({id:HUBID,name:'Caelifex',parent:'hub',type:'dungeon',theme:'caelifex',mood:'skyday',ground:'stone',w:W,d:D,gen:1,tier:7,fx:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1},load:'lazy',desc:'Caelifex, the kingdom of the open sky. Explore the islands and take a portal into any chapter of Book IV.',spawn:{x:0,z:16,r:PI}});
 sc.b4sky=true;sc.b4env='skyday';sc.b4hub=1;
 const bridges=BRG.map(([a,b])=>{const A=ISI[a],Bq=ISI[b];return{A,B:Bq,w:6.5}});
 flatTerrain(sc,(x,z)=>{for(const i of ISL){if(Math.hypot(x-i.x,z-i.z)<=i.r)return{h:i.h,p:i.p}}
  for(const d of DECKS)if(x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1)return{h:d.h,p:1};
  for(const d of DECKS)for(const[ax,az,bx,bz]of d.plank){const[dd]=segD(x,z,ax,az,bx,bz);if(dd<1.8)return{h:d.h,p:1}}
  for(const b of bridges){const[dd,t]=segD(x,z,b.A.x,b.A.z,b.B.x,b.B.z);if(dd<=b.w/2){const L=Math.hypot(b.B.x-b.A.x,b.B.z-b.A.z),t0=b.A.r/L,t1=1-b.B.r/L,k=Math.max(0,Math.min(1,(t-t0)/Math.max(.01,t1-t0)));return{h:b.A.h+(b.B.h-b.A.h)*k,p:1}}}
  return{h:-60,p:4}});
 const A=adder(sc),H0=new Terrain(sc);
 /* island undersides, pillars into the clouds and rails round every rim (open at the bridges) */
 for(const i of ISL){A('b4isle',i.x,i.z,{d:{r:i.r,hell:i.hell?1:0,fall:i.id==='gardens'?1:0}});if(i.id!=='gardens')A('b4plaza',i.x,i.z,{d:{r:i.r-1.2,hell:i.hell?1:0}});
  const mouths=bridges.filter(b=>b.A===i||b.B===i).map(b=>{const o=b.A===i?b.B:b.A;return Math.atan2(o.x-i.x,o.z-i.z)});
  for(const d of DECKS)for(const[ax,az]of d.plank)if(Math.hypot(ax-i.x,az-i.z)<i.r+2)mouths.push(Math.atan2(ax-i.x,az-i.z));
  const n=Math.floor(TAU*i.r/4);for(let k=0;k<n;k++){const a=k/n*TAU;if(mouths.some(m=>Math.abs(angd(a,m))<(4.2/i.r)))continue;A('b4rail',i.x+Math.sin(a)*(i.r-.4),i.z+Math.cos(a)*(i.r-.4),{r:a})}}
 /* bridges: rails both sides, a slab beneath, lamps at each end */
 for(const b of bridges){const dx=b.B.x-b.A.x,dz=b.B.z-b.A.z,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz),ux=dx/L,uz=dz/L;
  for(let s=b.A.r+1;s<L-b.B.r-1;s+=4){const x=b.A.x+ux*s,z=b.A.z+uz*s;for(const sd of[-1,1])A('b4rail',x+uz*sd*(b.w/2-.2),z-ux*sd*(b.w/2-.2),{r:a+PI/2});A('b4under',x,z,{r:a,d:{w:b.w,len:4.4,nopillar:1,tilt:(b.B.h-b.A.h)/Math.max(1,L-b.A.r-b.B.r)}})}
  for(const s of[b.A.r+1.5,L-b.B.r-1.5]){const x=b.A.x+ux*s,z=b.A.z+uz*s;for(const sd of[-1,1])A('b4lamp',x+uz*sd*(b.w/2+.2),z-ux*sd*(b.w/2+.2),{r:a})}}
 /* the ships: hull, masts, gangplank rails */
 for(const d of DECKS){const cx=(d.x0+d.x1)/2,cz=(d.z0+d.z1)/2,w=d.ax==='z'?d.x1-d.x0:d.z1-d.z0,l=d.ax==='z'?d.z1-d.z0:d.x1-d.x0,r=d.ax==='z'?PI:PI/2;
  A('b4ship',cx,cz,{r,d:{w,len:l,style:d.style}});
  if(d.style==='gal')for(const k of[-.22,.22])A('b4shipmast',cx+(d.ax==='x'?k*l:0),cz+(d.ax==='z'?k*l:0),{d:{red:k<0}});
  else{A('b4deckcannon',cx-8,cz,{r:PI/2,s:1.6});A('b4deckcannon',cx+8,cz,{r:-PI/2,s:1.6});A('b4mast',cx,cz,{s:.7})}
  const side=(x0,z0,x1,z1,rr)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/4));for(let k=0;k<n;k++){const t=(k+.5)/n;A('b4rail',x0+(x1-x0)*t,z0+(z1-z0)*t,{r:rr})}};
  if(d.ax==='z'){side(d.x0+.3,d.z0+2,d.x0+.3,d.z1,PI/2);side(d.x1-.3,d.z0+2,d.x1-.3,d.z1,PI/2);side(d.x0,d.z1-.3,d.x1,d.z1-.3,0)}else{side(d.x0+2,d.z0+.3,d.x1,d.z0+.3,0);side(d.x0+2,d.z1-.3,d.x1,d.z1-.3,0);side(d.x1-.3,d.z0,d.x1-.3,d.z1,PI/2)}
  A('label',cx,cz,{d:{text:d.name.toUpperCase()}})}
 /* CROWN FORUM: the minaret and its lift, two monoliths, the colonnade, billboards, statues, banners, lamps, the herald */
 const C=ISI.crown;A('b4minaret',C.x+5,C.z-9,{s:1.5});A('b4lift',C.x+9,C.z-9,{d:{deco:1}});A('b4monolith',C.x-14,C.z-10,{s:.7,r:.4});A('b4monolith',C.x+15,C.z+4,{s:.55,r:-.6});A('b4colonnade',C.x-6,C.z+2,{s:.7,r:PI/2});
 A('b4billboard',C.x-12,C.z+8,{r:PI*.75});A('b4billboard',C.x+12,C.z-2,{r:-PI*.6});for(const a of[.4,1.2,2,2.8,3.6,4.4,5.2,6])A('b4lamp',C.x+Math.sin(a)*(C.r-3),C.z+Math.cos(a)*(C.r-3),{r:a+PI});
 A('b4statue',C.x-6,C.z+14,{r:PI});A('b4statue',C.x+6,C.z+14,{r:PI});A('b4banner',C.x-3,C.z-18);A('b4banner',C.x+3,C.z-18);A('label',C.x,C.z+21,{d:{text:'CAELIFEX · THE CROWN FORUM'}});
 A('npc',C.x-3,C.z+12,{r:0,d:{hero:'b4:herald',name:'Herald Signa',title:'Voice of the Imperator',text:'Welcome to Caelifex, the kingdom of the open sky! Mind the edges: the sky is very open.'}});
 A('portalS',C.x,C.z-21,{r:0,d:{label:'HUB',target:'hub'}});
 /* EMBER FOUNDRY (the Corinthian hell side): forges, cannons, ember cracks */
 const F=ISI.foundry;A('b4forge',F.x-5,F.z-4,{s:.9,r:.3});A('b4forge',F.x+6,F.z-6,{s:.7,r:-.5});A('b4dome',F.x+2,F.z+6,{s:.6});A('b4deckcannon',F.x-8,F.z+6,{r:2.4});A('b4stormlantern',F.x+9,F.z+3);A('label',F.x,F.z+11,{d:{text:'THE EMBER FOUNDRY'}});
 /* GILDED QUARTER (the heaven side): dome, cloud trees, statues */
 const Q=ISI.heaven;A('b4dome',Q.x+2,Q.z-2,{s:.9});for(const[dx,dz]of[[-8,6],[8,8],[-9,-6],[6,-10]])A('b4ctree',Q.x+dx,Q.z+dz,{s:1.2,r:dx});A('b4statue',Q.x-4,Q.z+10,{r:PI});A('label',Q.x,Q.z+13,{d:{text:'THE GILDED QUARTER'}});
 /* GALLEON DOCKS: watchtower, pier, a zeppelin moored overhead, Brann's stall */
 const K=ISI.docks;A('b4watchtower',K.x-8,K.z-4,{s:.7});A('b4pier',K.x+6,K.z-7,{r:PI/2});A('b4zeppelin',K.x+2,K.z-4,{y:14,s:1.3,r:.3});A('supplycrate',K.x+4,K.z+6,{r:.4});A('supplycrate',K.x+6,K.z+4,{r:1.1});A('label',K.x,K.z+11,{d:{text:'THE GALLEON DOCKS'}});
 A('b4npc',K.x+2,K.z+8,{r:PI,d:{who:'brann'}});
 /* HANGING GARDENS: cloud trees, wheat, the Undersky Well */
 const G=ISI.gardens;for(const[dx,dz]of[[-7,-4],[7,-6],[4,7],[-3,8],[9,3]])A('b4ctree',G.x+dx,G.z+dz,{s:1.1,r:dz});for(let k=0;k<6;k++)A('b4wheat',G.x+rr(-8,8),G.z+rr(-8,8));A('b4sunwell',G.x-6,G.z+5,{s:.7});A('label',G.x,G.z-10,{d:{text:'THE HANGING GARDENS'}});
 /* ROOT TERRACE: the Crown's oldest pillar root, storm lanterns */
 const R=ISI.root;A('b4rootpillar',R.x+4,R.z+4,{s:.6});A('b4stormlantern',R.x-6,R.z-3);A('b4stormlantern',R.x+7,R.z-6);A('label',R.x,R.z-8,{d:{text:'THE ROOT TERRACE'}});
 /* a portal for every chapter, where that chapter begins */
 const PO={22:['crown',0,19],23:['docks',-4,-8],24:['heaven',9,-8],25:['crown',-12,-2],26:['gardens',-6,5],27:['root',-3,2],28:['crown',9,-12]};
 for(const[n,[is,dx,dz]]of Object.entries(PO)){const I=ISI[is],x=I.x+dx,z=I.z+dz,pd=(B4M.PORTALS||[]).find(p=>p.n==+n)||{};A('b4portal',x,z,{r:Math.atan2(I.x-x,I.z-z)+PI,d:{n:+n,c:pd.c||0x5ad8ff,target:'ch'+n}})}
 return sc}
/* a round island underside (the hub's islands) */
function mkIsle(d){const r=(d&&d.r)||20,hell=d&&d.hell,g=new THREE.Group(),rk=hell?MB.dark():MB.rock(),cs=hell?MB.obs():MB.cloud(),gl=basM(hell?0xff6a2a:0x5ad8ff);
 g.add(B(Cy(r+.3,r+.1,1.4,32),cs,0,-.84,0),B(Tr(r+.25,.1,4,48),MB.brass(),0,-.06,0,PI/2),B(Tr(r+.32,.06,4,48),gl,0,-.5,0,PI/2));const cone=new THREE.Mesh(new THREE.ConeGeometry(r*.92,r*1.5,9,2),rk);cone.rotation.x=PI;cone.position.y=-1.4-r*.75;g.add(cone);
 const rn=H.rngS?H.rngS(Math.round(r*13)):Math.random;for(let i=0;i<10;i++){const a=rn()*TAU,dd=rn()*r*.7,L=3+rn()*9;g.add(B(Cy(.16,.16,L,6),MB.brass(),Math.sin(a)*dd,-1.5-L/2,Math.cos(a)*dd),B(Sp(.25,6),gl,Math.sin(a)*dd,-1.5-L,Math.cos(a)*dd))}
 if(!hell)for(let i=0;i<5;i++){const a=rn()*TAU;const p=B4M.cloudPuff(4+rn()*3,i+1);p.position.set(Math.sin(a)*r*.8,-r*.9-rn()*4,Math.cos(a)*r*.8);g.add(p)}
 if(d&&d.fall)for(let i=0;i<12;i++){const a=rn()*TAU,L=4+rn()*10;g.add(B(Cy(.05,.05,L,4),stdM(0x5a8a3a),Math.sin(a)*(r-.5),-L/2,Math.cos(a)*(r-.5)))}
 g.add(B(Cy(r*.16,r*.2,60,10),MB.stone(),0,-30-r*.8,0),B(Tr(r*.18,.2,4,20),basM(0x5ad8ff),0,-18,0,PI/2));if(hell)try{GR.cracks(g,10,r*.9,-6,-1,31)}catch(e){}return g}
/* plaza mosaics: concentric bands, radial spokes and neon inlay laid into the island floors */
function mkPlaza(d){const r=(d&&d.r)||14,hell=d&&d.hell,g=new THREE.Group();const a=hell?0x3a2a30:0xc8c0b0,b=hell?0x5a3a30:0x8a8290,n=hell?0xff6a2a:0x5ad8ff,pm=MB.brass();
 const ring=(r0,r1,c,y)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48),stdM(c,{roughness:.8}));m.rotation.x=-PI/2;m.position.y=y||.03;g.add(decal(m,1))};
 ring(r*.92,r,a,.03);ring(r*.6,r*.66,b,.05);ring(r*.3,r*.34,b,.05);const inl=new THREE.Mesh(new THREE.RingGeometry(r*.78,r*.8,64),basM(n));inl.rotation.x=-PI/2;inl.position.y=.095;g.add(decal(inl,3));
 for(let i=0;i<12;i++){const t=i/12*TAU,sp=B(Bx(.18,.03,r*.55),i%3?stdM(b):pm,Math.sin(t)*r*.62,.065,Math.cos(t)*r*.62);sp.rotation.y=t;g.add(decal(sp,2))}
 const core=new THREE.Mesh(new THREE.CircleGeometry(r*.28,32),stdM(hell?0x2a1a20:0xe8e0d0,{roughness:.6}));core.rotation.x=-PI/2;core.position.y=.05;g.add(decal(core,1));
 const star=new THREE.Mesh(new THREE.RingGeometry(r*.12,r*.14,6),basM(hell?0xffb347:0xffe6a0));star.rotation.x=-PI/2;star.position.y=.11;g.add(decal(star,4));
 if(hell)try{GR.cracks(g,8,r*.5,.02,.04,17)}catch(e){}return g}
H.def('b4plaza','Caelifex','Plaza Mosaic','Inlaid bands and neon in an island floor.',(M,d)=>mkPlaza(d||{}),{col:[]});
H.def('b4isle','Caelifex','Island Underside (round)','The cloudstone underside of a floating island.',(M,d)=>liveify(mkIsle(d||{})),{col:[]});
/* the people of the hub: a model, a name plate and an interaction */
function npcModel(key,name,title){const g=mkModel(key);rigUp(g);try{const pl=npcPlate(name,title,'#ffc94a');pl.position.set(0,2.75,0);pl.material.depthTest=false;pl.renderOrder=20;g.add(pl)}catch(e){}
 const a=new THREE.Object3D();a.userData.anim=(o,t)=>{const R=g.userData.rig;if(R&&R.body)R.body.position.y=(R.o?R.o.by0:R.body.position.y)+Math.sin(t*1.8)*.012;if(typeof playOn!=='undefined'&&playOn){const dx=P.x-g.position.x,dz=P.z-g.position.z;if(dx*dx+dz*dz<400)g.rotation.y=Math.atan2(dx,dz)}};g.add(a);return g}
const NPC4=Object.fromEntries((B4D.NPCS||[]).map(n=>[n.key,n]));
/* portraits: the kingdom's own people (Herald Signa, Ilsabet, Brann) show their own model in every dialogue frame, not Starr's */
{const _ht=heroThumb;heroThumb=function(k){if(typeof k==='string'&&k.startsWith('b4:')){try{thumbInit();const g=mkModel(k.slice(3));g.rotation.y=.55;return thumbOf(g,240)}catch(e){console.warn('[b4 portrait]',e)}}return _ht.apply(this,arguments)}}
{const _ss=storySay;storySay=function(hero,name,text,talk){if(!name&&typeof hero==='string'&&hero.startsWith('b4:')){const n=NPC4[hero.slice(3)];if(n)name=n.name}return _ss.call(this,hero,name,text,talk)}}
{const _to=talkOpen;talkOpen=function(o){const r=_to.apply(this,arguments);try{const h=o&&o.d&&o.d.hero;if(TK&&TK.o===o&&typeof h==='string'&&h.startsWith('b4:')){const th=(typeof HTH!=='undefined'&&HTH[h])||heroThumb(h);if(typeof HTH!=='undefined')HTH[h]=th;const el=document.querySelector('#talk .nt-p');if(el)el.innerHTML=th?'<img src="'+th+'">':''}}catch(e){console.warn('[b4 talk portrait]',e)}return r}}
H.def('b4npc','Caelifex','Caelifex Citizen','A person of the kingdom.',(M,d)=>{const n=NPC4[(d&&d.who)||'brann']||{name:'Citizen',title:''};return npcModel((d&&d.who)||'brann',n.name,n.title||'')},{col:[C_(0,0,.5,2)],dd:{who:'brann'}});
{const c=CATI.npc;if(c){const mk0=c.make;c.make=(M,d)=>{if(d&&typeof d.hero==='string'&&d.hero.startsWith('b4:')){const k=d.hero.slice(3);try{return npcModel(k,d.name||k,d.title||'')}catch(e){}}return mk0(M,d)}}}
{const _ni=npcInfo;npcInfo=function(o){const r=_ni.apply(this,arguments);try{if(o&&o.d&&typeof o.d.hero==='string'&&o.d.hero.startsWith('b4:')){r.hireable=false;r.cost=0}}catch(e){}return r}}
try{const L=n=>n.lines;for(const n of B4D.NPCS||[]){const k=n.name.toLowerCase();NPCD[k]={g:[L(n)[0]],r:[L(n)[1]||L(n)[0]],w:['Lead on.'],t:[['Tell me about yourself',[n.desc]],['What do you think of all this?',[L(n)[2]||L(n)[1]||L(n)[0]]]],p:['Not for hire. Not today.'],h:['Agreed.'],f:['Go on.'],n:['Come back later.']}}
 NPCD['herald signa']=Object.assign(NPCD['herald signa']||{},{});NPCD['ilsabet']=NPCD['elder ilsabet']}catch(e){}
/* the hub's portals and stalls */
B4BEGIN.push(()=>{if(S.id!==HUBID&&!S.b4hub)return;for(const o of S.objs){if(o.k==='b4portal'){const id=o.d.target,C=CHI[id];if(!C)continue;
   INTER.push({x:o.x,z:o.z,r:4,portal:1,label:()=>(chUnlocked(C)?'Enter ':'🔒 ')+'<b>Chapter '+ROMAN[C.n]+'</b> · '+E(C.title)+(PROG[id]&&PROG[id].done?' ✓':''),act:()=>{if(!chUnlocked(C)){try{toast('This portal is sealed: finish '+(C.n===22?'Book III · Chapter VII':'Book IV · Chapter '+ROMAN[C.n-1])+' first.','bad')}catch(e){}return}travel(id)}})}
  if(o.k==='b4npc'&&o.d&&o.d.who==='brann')INTER.push({x:o.x,z:o.z,r:3.4,portal:1,label:'Browse <b>Brann’s emotes</b>',act:()=>{try{EMO.openShop()}catch(e){}}});
  if(o.k==='b4lift'&&o.d&&o.d.deco)INTER.push({x:o.x,z:o.z,r:2.8,portal:1,label:'Take the <b>minaret lift</b> to the summit (Chapter VII)',act:()=>{const C=CHI.ch28;if(!chUnlocked(C)){try{toast('The summit is sealed until the other chapters are done.','bad')}catch(e){}return}travel('ch28')}})}
 try{titleCard('CAELIFEX','The Kingdom of the Open Sky','Walk the islands · a portal for every chapter · mind the edges')}catch(e){}});
onClear(()=>{for(let i=INTER.length-1;i>=0;i--)if(INTER[i].portal)INTER.splice(i,1)});
/* the b4lift object in the hub is the minaret lift, not the steppe's rising pillar */
/* the hub scene is (re)generated with the chapters */
{const _e=ensureChapters;ensureChapters=function(){const r=_e.apply(this,arguments);try{const s=DB.scenes[HUBID];if(!s||s.gen){DB.scenes[HUBID]=genHub();if(!DB.order.includes(HUBID))DB.order.push(HUBID)}}catch(e){console.warn('[b4 hub]',e)}
 try{const hub=DB.scenes.hub;if(hub&&!hub.objs.some(o=>o.k==='npc'&&o.d&&o.d.b4v===1)){const A=adder(hub);const gt=hub.objs.find(o=>o.k==='portal'&&o.d&&o.d.target==='ch1'),gx=gt?gt.x:0,gz=gt?gt.z:-33,x=gx+4.2,z=gz+2.8;
  A('npc',x,z,{r:Math.atan2(gx-x,(gz+14)-z),d:{hero:'aerin',name:'Aerin Vale',title:'Wingwright Lancer',b4v:1,text:'Book IV waits above the clouds: Caelifex, the kingdom of the open sky. Open the chapters gate and pick Caelifex at the top of Book IV to walk it. Mind the edges.'}})}}catch(e){console.warn('[b4] hub npc',e)}return r}}

/* ---- g6_champs.js ---- */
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

/* ---- g7_emotes.js ---- */
/* =====================================================================================================
   EMOTES · the Emote Wheel, for every champion in the game.
   Hold G (or tap 🙂 on phones; the key can be changed in 🎮 Controls) to open the wheel: eight slots around the cursor; release over one to play it.
   Moving, attacking, using an ability or getting hit cancels an emote. In Multiplayer the emote plays for everyone nearby
   (it travels with your normal animation sync: no extra traffic).
   Every champion owns the universal emotes (Wave, Bow, Cheer, Sit, Dance) plus Victory and Salute; the Book IV champions also
   have signature emotes. More are earned (chapter clears, levels, bosses) or bought from Quartermaster Brann for stars.
   ===================================================================================================== */
const CLP={
 emWave:{k:[[0,{}],[.15,{Rz:2.5,re:-.5,Rx:-.2,hy:.15}],[.3,{Rz:2.9,re:-.9,Rx:-.2,hy:.15}],[.45,{Rz:2.5,re:-.4,Rx:-.2,hy:.15}],[.6,{Rz:2.9,re:-.9,Rx:-.2,hy:.15}],[.75,{Rz:2.5,re:-.5,Rx:-.2,hy:.15}],[1,{}]]},
 emBow:{k:[[0,{}],[.3,{bx:.75,hx:.35,Rx:.25,Lx:-.9,le:-1.6,Rz:.1,h:-.08,rl:-.15}],[.75,{bx:.75,hx:.35,Rx:.25,Lx:-.9,le:-1.6,Rz:.1,h:-.08,rl:-.15}],[1,{}]]},
 emCheer:{k:[[0,{}],[.15,{Rz:2.8,Lz:2.8,re:-.2,le:-.2,h:.12,hx:-.35}],[.3,{Rz:2.6,Lz:2.6,h:-.05,rk:.4,lk:.4}],[.45,{Rz:2.9,Lz:2.9,h:.2,hx:-.4}],[.6,{Rz:2.6,Lz:2.6,h:-.05,rk:.4,lk:.4}],[.75,{Rz:2.9,Lz:2.9,h:.2,hx:-.4}],[1,{}]]},
 emSit:{k:[[0,{}],[.08,{h:-.82,rl:-1.45,ll:-1.45,rk:.25,lk:.25,Rx:-.5,Lx:-.5,re:-.4,le:-.4,bx:-.12,cx:.05}],[.95,{h:-.82,rl:-1.45,ll:-1.45,rk:.25,lk:.25,Rx:-.5,Lx:-.5,re:-.4,le:-.4,bx:-.12,cx:.05,hy:.2}],[1,{}]]},
 emDance:{k:[[0,{}],[.1,{by:.4,bz:.12,Rz:1.6,Lz:.4,re:-1.2,h:.04,rl:-.3}],[.2,{by:-.4,bz:-.12,Rz:.4,Lz:1.6,le:-1.2,h:-.04,ll:-.3}],[.3,{by:.4,bz:.12,Rz:2.4,Lz:2.4,h:.08}],[.4,{by:-.4,bz:-.12,Rz:.4,Lz:1.6,le:-1.2,ll:-.3}],[.5,{by:.4,bz:.12,Rz:1.6,Lz:.4,re:-1.2,rl:-.3}],[.6,{by:0,Rx:-1.4,Lx:-1.4,cx:.2,h:-.12,rk:.5,lk:.5}],[.7,{by:-.5,Rz:2.5,Lz:2.5,h:.1}],[.8,{by:.5,Rz:1.4,Lz:1.4,re:-1.4,le:-1.4}],[.9,{by:0,Rz:2.7,Lz:2.7,h:.12}],[1,{}]]},
 emVictory:{k:[[0,{}],[.2,{Rx:-2.9,re:-.15,cx:-.25,hx:-.35,Lz:.4,h:.06}],[.85,{Rx:-2.95,re:-.1,cx:-.25,hx:-.35,Lz:.4,h:.06}],[1,{}]]},
 emSalute:{k:[[0,{}],[.25,{Rx:-1.25,Rz:.95,re:-2.25,hx:-.05,cx:-.12}],[.85,{Rx:-1.25,Rz:.95,re:-2.25,hx:-.05,cx:-.12}],[1,{}]]},
 emLaugh:{k:[[0,{}],[.12,{cx:.25,hx:-.4,Lx:-.6,le:-1.6,Rx:-.4,re:-1.3}],[.24,{cx:-.05,hx:-.2}],[.36,{cx:.25,hx:-.45}],[.48,{cx:-.05,hx:-.2}],[.6,{cx:.3,hx:-.5,bx:.1}],[.72,{cx:-.05}],[.86,{cx:.25,hx:-.4}],[1,{}]]},
 emRoar:{k:[[0,{}],[.2,{h:-.22,cx:.35,hx:.25,Rz:.4,Lz:.4,rk:.5,lk:.5}],[.35,{h:-.12,cx:-.45,hx:-.7,Rz:1.3,Lz:1.3,Rx:-.3,Lx:-.3,re:-1,le:-1,rk:.3,lk:.3},'i'],[.85,{h:-.12,cx:-.45,hx:-.7,Rz:1.3,Lz:1.3,Rx:-.3,Lx:-.3,re:-1,le:-1,rk:.3,lk:.3}],[1,{}]]},
 emWrite:{k:[[0,{}],[.15,{Lx:-1.05,le:-1.5,Rx:-.95,re:-1.6,hx:.45,cx:.1}],[.3,{Lx:-1.05,le:-1.5,Rx:-1,re:-1.5,wz:.3,hx:.45}],[.45,{Lx:-1.05,le:-1.5,Rx:-.9,re:-1.7,wz:-.3,hx:.45}],[.6,{Lx:-1.05,le:-1.5,Rx:-1,re:-1.5,wz:.3,hx:.45}],[.75,{Lx:-1.05,le:-1.5,Rx:-.9,re:-1.7,wz:-.3,hx:.5,hy:.2}],[.9,{Lx:-1.05,le:-1.5,hx:.1,hy:.3}],[1,{}]]},
 emWingflex:{k:[[0,{}],[.25,{Rz:1.5,Lz:1.5,Rx:.35,Lx:.35,cx:-.35,hx:-.25,h:.04}],[.5,{Rz:1.1,Lz:1.1,Rx:.2,Lx:.2,cx:-.15}],[.7,{Rz:1.6,Lz:1.6,Rx:.4,Lx:.4,cx:-.4,hx:-.3,h:.05}],[1,{}]]},
 emReload:{k:[[0,{}],[.15,{Rx:-1.4,re:-.6,Lx:-1.2,le:-1.4,vx:0,hx:.2}],[.3,{Rx:-1.4,re:-.6,Lx:-1.3,le:-1.2,vx:1.2,hx:.2}],[.45,{Rx:-1.4,re:-.6,Lx:-1.1,le:-1.6,vx:2.4,hx:.2}],[.6,{Rx:-1.4,re:-.6,Lx:-1.3,le:-1.2,vx:3.6,hx:.2}],[.75,{Rx:-1.4,re:-.6,Lx:-1.1,le:-1.6,vx:4.8,hx:.2}],[.88,{Rx:-2.2,re:-.3,Lz:.3,hx:-.2}],[1,{}]]},
 emPoint:{k:[[0,{}],[.2,{Rx:-1.6,re:0,cy:-.2,hx:-.05}],[.85,{Rx:-1.6,re:0,cy:-.2}],[1,{}]]},
 emClap:{k:[[0,{}],[.12,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55,re:-.6,le:-.6}],[.24,{Rx:-1.2,Lx:-1.2,Rz:-.15,Lz:-.15,re:-.6,le:-.6}],[.36,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55,re:-.6,le:-.6}],[.48,{Rx:-1.2,Lx:-1.2,Rz:-.15,Lz:-.15,re:-.6,le:-.6}],[.6,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55}],[.72,{Rx:-1.2,Lx:-1.2,Rz:-.15,Lz:-.15}],[.86,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55}],[1,{}]]},
 emShrug:{k:[[0,{}],[.3,{Rz:.7,Lz:.7,re:-1.7,le:-1.7,Rx:-.3,Lx:-.3,h:.04,hx:.15,hy:.25}],[.75,{Rz:.7,Lz:.7,re:-1.7,le:-1.7,Rx:-.3,Lx:-.3,h:.04,hx:.15,hy:.25}],[1,{}]]},
 emFlex:{k:[[0,{}],[.25,{Rz:1.55,Lz:1.55,re:-2.3,le:-2.3,cx:-.25,h:-.04}],[.5,{Rz:1.4,Lz:1.4,re:-2.1,le:-2.1,cx:-.1,by:.3}],[.75,{Rz:1.55,Lz:1.55,re:-2.3,le:-2.3,cx:-.3,by:-.3}],[1,{}]]},
 emMeditate:{k:[[0,{}],[.1,{h:-.82,rl:-1.45,ll:-1.45,rk:.6,lk:.6,Rx:-1,Lx:-1,re:-1.9,le:-1.9,hx:.3,cx:.05}],[.95,{h:-.82,rl:-1.45,ll:-1.45,rk:.6,lk:.6,Rx:-1,Lx:-1,re:-1.9,le:-1.9,hx:.35,cx:.05}],[1,{}]]},
 emSpin:{k:[[0,{}],[.15,{Rz:1.5,Lz:1.5,by:1.6}],[.35,{Rz:1.6,Lz:1.6,by:3.2,h:.05}],[.55,{Rz:1.5,Lz:1.5,by:4.8}],[.75,{Rz:1.6,Lz:1.6,by:6.28,h:.05}],[1,{}]]}};
try{Object.assign(CL,CLP)}catch(e){}try{if(H.CL&&H.CL!==CL)Object.assign(H.CL,CLP)}catch(e){}
/* the catalogue: id, name, clip, seconds, icon, source ('d' default, 'e:<cond>' earned, 's:<price>' shop), who (champion or all), sparkle colour */
const EM=[
 ['wave','Wave','emWave',2.4,'👋','d'],['bow','Bow','emBow',2.2,'🙇','d'],['cheer','Cheer','emCheer',2.4,'🙌','d'],['sit','Sit','emSit',8,'🪑','d'],['dance','Dance','emDance',4.6,'💃','d'],
 ['victory','Victory','emVictory',2.6,'🏆','d'],['salute','Salute','emSalute',2.4,'🫡','d'],
 ['laugh','Laugh','emLaugh',2.6,'😂','e:ch1'],['meditate','Meditate','emMeditate',8,'🧘','e:lv10'],['roar','Battle Roar','emRoar',2.4,'🦁','e:b4boss'],
 ['point','Point','emPoint',2,'👉','s:120'],['clap','Applause','emClap',2.6,'👏','s:150'],['shrug','Shrug','emShrug',2,'🤷','s:150'],['flex','Flex','emFlex',2.6,'💪','s:200'],['spin','Twirl','emSpin',2.2,'🌀','s:250'],
 /* Book IV signature emotes (the champions' cosmetic animations from the concept kits) */
 ['aerin.victory','Victory Salute','emVictory',2.6,'🦅','d','aerin',0x5ad8ff],['aerin.wingflex','Wing Flex','emWingflex',2.8,'🪽','d','aerin',0x5ad8ff],['aerin.salute','Sky Salute','emSalute',2.4,'☁','e:ch22','aerin',0xc0ecff],['aerin.dance','Cloud Dance','emDance',4.6,'🌬','s:300','aerin',0xeef2f6],
 ['odalys.victory','Victory','emVictory',2.6,'🎈','d','odalys',0xffb347],['odalys.reload','Crank the Barrels','emReload',2.6,'⚙','d','odalys',0xffb347],['odalys.bow','Tip the Cap','emBow',2.2,'🎩','d','odalys',0xffb347],['odalys.laugh','Belly Laugh','emLaugh',2.6,'😆','e:ch23','odalys',0xff4fd8],['odalys.sit','Captain’s Rest','emSit',8,'⚓','s:300','odalys',0xffb347],
 ['tavi.victory','Victory','emVictory',2.6,'⛰','d','tavi',0x9dff7a],['tavi.roar','Highland Roar','emRoar',2.4,'🐉','d','tavi',0x9dff7a],['tavi.sit','Sit on the Ridge','emSit',8,'🌄','e:ch26','tavi',0x9dff7a],['tavi.dance','Stomp Dance','emDance',4.6,'🥁','s:300','tavi',0xc8a070],
 ['vellum.victory','Victory','emVictory',2.6,'📜','d','vellum',0xffe6a0],['vellum.write','Take a Note','emWrite',3,'✒','d','vellum',0xffe6a0],['vellum.bow','Archivist’s Bow','emBow',2.2,'📖','d','vellum',0xffe6a0],['vellum.cheer','Cheer','emCheer',2.4,'✨','e:ch27','vellum',0xffe6a0],['vellum.dance','Archive Waltz','emDance',4.6,'🎼','s:300','vellum',0xffe6a0]];
const EMI={};for(const r of EM)EMI[r[0]]={id:r[0],n:r[1],clip:r[2],d:r[3],icon:r[4],src:r[5],who:r[6]||'all',col:r[7]||0xffe6a0};
const EDATA=()=>{const a=PROG._emo||(PROG._emo={});a.own=a.own||{};a.eq=a.eq||{};a.seen=a.seen||{};return a};
const cleared=id=>!!((PROG[id]&&PROG[id].done)||(PROG._cleared&&PROG._cleared[id]));
const b4bossDone=()=>B4IDS.some(cleared);
function earned(cond){if(cond==='lv10')try{return lvOf()>=10}catch(e){return false}if(cond==='b4boss')return b4bossDone();return cleared(cond)}
function owns(m){if(m.src==='d')return true;if(m.src.startsWith('e:'))return earned(m.src.slice(2))||!!EDATA().own[m.id];return!!EDATA().own[m.id]}
const forHero=k=>EM.map(r=>EMI[r[0]]).filter(m=>m.who==='all'||m.who===k);
function wheelOf(k){const D=EDATA();let eq=(D.eq[k]||[]).filter(id=>EMI[id]&&owns(EMI[id])&&(EMI[id].who==='all'||EMI[id].who===k));if(!eq.length){const L=forHero(k).filter(owns);const sig=L.filter(m=>m.who===k),uni=L.filter(m=>m.who==='all');eq=sig.concat(uni).slice(0,8).map(m=>m.id)}return eq.slice(0,8)}
/* playing an emote */
let EMOT=null;
function playEmote(id,quiet){const m=EMI[id];if(!m||!playOn||P.dead||transition||P.dash||P.leap||P.roll>0)return false;if(!owns(m))return false;if(P.act&&!P.act.emote)return false;if(P.act)endAct();
 beginAct({clip:m.clip,d0:m.d,ev:[],mv:0,noAs:1,aim:false,cancel:1},false);P.act.emote=1;P.act.emId=id;EMOT={id,t:0,col:m.col};
 try{sparks.ring(P.x,P.y+.2,P.z,m.col,14,3,.2,.4);if(!quiet)tone(660,.15,'sine',.03,200)}catch(e){}return true}
const stopEmote=()=>{if(P.act&&P.act.emote){try{endAct()}catch(e){}}EMOT=null};
{const _mi=moveInput;moveInput=function(cb){if(P.act&&P.act.emote)return _mi.call(this,(a,b,m)=>{if(m&&(a||b))stopEmote();cb(a,b,m)});return _mi.apply(this,arguments)}}
{const _sa=startAttack;startAttack=function(){if(P.act&&P.act.emote)stopEmote();return _sa.apply(this,arguments)}}
{const _ua=useAbility;useAbility=function(i){if(P.act&&P.act.emote)stopEmote();return _ua.apply(this,arguments)}}
{const _hp=hurtPlayer;hurtPlayer=function(){const r=_hp.apply(this,arguments);if(r&&P.act&&P.act.emote)stopEmote();return r}}
onTick(dt=>{if(!EMOT)return;if(!P.act||!P.act.emote){EMOT=null;return}EMOT.t+=dt;if(Math.random()<dt*6)try{sparks.emit(P.x+rr(-.6,.6),P.y+1.8+rr(0,.6),P.z+rr(-.6,.6),EMOT.col,1,1,.2,.5,1)}catch(e){}
 if(heroG&&iam('aerin')&&/wingflex|victory/.test(EMOT.id)){const p=heroG.userData.parts||{};if(p.wings)for(const w of p.wings)try{w.userData.spread(1)}catch(e){}}
 if(heroG&&iam('odalys')&&EMOT.id==='odalys.reload'){const p=heroG.userData.parts||{};if(p.barrel)p.barrel.rotation.z+=dt*20}});
/* ---------- the wheel ---------- */
(function(){const s=document.createElement('style');s.textContent=`
#b4wheel{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:radial-gradient(circle,#0008 0,#0000 60%);user-select:none;-webkit-user-select:none}
#b4wheel.on{display:flex}#b4wheel .wr{position:relative;width:340px;height:340px;border-radius:50%;background:#0c1428dd;border:1px solid #5ad8ff66;box-shadow:0 0 40px #5ad8ff33 inset}
#b4wheel .sl{position:absolute;width:86px;height:86px;margin:-43px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#eef2f6;font:600 11px system-ui;text-align:center;background:#ffffff0d;border:1px solid #ffffff22;cursor:pointer;transition:transform .08s,background .08s}
#b4wheel .sl b{font-size:28px;line-height:32px}#b4wheel .sl.hi{background:#5ad8ff44;border-color:#5ad8ff;transform:scale(1.12)}#b4wheel .sl.em{opacity:.35}
#b4wheel .ct{position:absolute;left:50%;top:50%;width:120px;margin-left:-60px;margin-top:-30px;text-align:center;color:#ffe6a0;font:700 12px system-ui}#b4wheel .ct small{display:block;color:#9ab;font-weight:500;margin-top:3px}
#b4wheel .ct button{margin-top:6px;pointer-events:auto;background:#ffc35a22;border:1px solid #ffc35a88;color:#ffe6a0;border-radius:8px;padding:4px 8px;font:600 11px system-ui;cursor:pointer}
#b4emo{position:fixed;right:12px;top:calc(50% - 120px);z-index:40;width:46px;height:46px;border-radius:50%;display:none;align-items:center;justify-content:center;font-size:24px;background:#0c1428cc;border:1px solid #5ad8ff88;color:#fff}
html.mob body.mob-play #b4emo{display:flex}
#b4emp{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;background:#000a}#b4emp.on{display:flex}
#b4emp .bx{width:min(720px,94vw);max-height:86vh;overflow:auto;background:#0c1428;border:1px solid #5ad8ff55;border-radius:14px;padding:14px 16px;color:#eef2f6;font:13px system-ui}
#b4emp h3{margin:0 0 4px;color:#ffe6a0}#b4emp .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px}
#b4emp .it{border:1px solid #ffffff22;border-radius:10px;padding:8px;background:#ffffff08;cursor:pointer}#b4emp .it.eq{border-color:#5ad8ff;background:#5ad8ff1a}#b4emp .it.lk{opacity:.6}
#b4emp .it b{font-size:22px;margin-right:6px}#b4emp .it .s{display:block;font-size:11px;color:#9ab;margin-top:4px}#b4emp .it button{margin-top:6px;background:#ffc35a22;border:1px solid #ffc35a88;color:#ffe6a0;border-radius:8px;padding:3px 8px;font:600 11px system-ui;cursor:pointer}
#b4emp .x{float:right;background:none;border:0;color:#fff;font-size:22px;cursor:pointer}`;document.head.appendChild(s)})();
const WEL=document.createElement('div');WEL.id='b4wheel';WEL.innerHTML='<div class="wr"></div>';document.body.appendChild(WEL);
const BTN=document.createElement('div');BTN.id='b4emo';BTN.textContent='🙂';BTN.title='Emotes';document.body.appendChild(BTN);
const PAN=document.createElement('div');PAN.id='b4emp';PAN.innerHTML='<div class="bx"></div>';document.body.appendChild(PAN);
let WON=false,WSEL=-1,WLIST=[],WTOUCH=false;
function wheelOpen(touch){if(!playOn||P.dead||transition)return;WTOUCH=!!touch;WLIST=wheelOf(Hero.key);WSEL=-1;WX=0;WY=0;const wr=WEL.querySelector('.wr');const N=8;let h='';for(let i=0;i<N;i++){const a=i/N*TAU-PI/2,x=170+Math.cos(a)*120,y=170+Math.sin(a)*120,m=EMI[WLIST[i]];h+=`<div class="sl ${m?'':'em'}" data-i="${i}" style="left:${x}px;top:${y}px">${m?`<b>${m.icon}</b>${E(m.n)}`:'<b>·</b>empty'}</div>`}
 h+=`<div class="ct">EMOTES<small>${WTOUCH?'Tap one':'Release '+(window.NCM_BIND?NCM_BIND.label('emote'):'G')+' over one'}</small><button id="b4emc">⚙ Collection</button></div>`;wr.innerHTML=h;WEL.classList.add('on');WON=true;
 wr.querySelectorAll('.sl').forEach(el=>{el.onpointerenter=()=>hi(+el.dataset.i);el.onclick=()=>{hi(+el.dataset.i);wheelClose(true)}});$('b4emc').onclick=e=>{e.stopPropagation();wheelClose(false);openColl()};
 WEL.onclick=e=>{if(e.target===WEL)wheelClose(false)}}
function hi(i){WSEL=i;WEL.querySelectorAll('.sl').forEach(el=>el.classList.toggle('hi',+el.dataset.i===i))}
function wheelClose(play){if(!WON)return;WON=false;WEL.classList.remove('on');if(play&&WSEL>=0&&WLIST[WSEL])playEmote(WLIST[WSEL])}
/* Pick a slot by direction from the centre. With the mouse locked to the camera (aim mode) the pointer never moves, so the
   wheel keeps its own cursor from the mouse's movement and holds the camera still while it is open. Controllers aim
   it with a stick (NCM_BIND). Every camera and control mode selects the same way. */
let WX=0,WY=0;
function wheelAim(dx,dy){if(!WON)return;if(Math.hypot(dx,dy)<40)return hi(-1);let a=Math.atan2(dy,dx)+PI/2;if(a<0)a+=TAU;hi(Math.round(a/(TAU/8))%8)}
addEventListener('mousemove',e=>{if(!WON||WTOUCH)return;
 if(document.pointerLockElement){e.stopImmediatePropagation();WX+=e.movementX||0;WY+=e.movementY||0;const r=Math.hypot(WX,WY);if(r>150){WX*=150/r;WY*=150/r}wheelAim(WX,WY)}
 else wheelAim(e.clientX-innerWidth/2,e.clientY-innerHeight/2)},true);
window.NCM_WHEEL={on:()=>WON,aim:(x,y)=>{if(!WON)return;if(Math.hypot(x,y)<.45)return;wheelAim(x*100,y*100)}};
const typing=()=>{const a=document.activeElement;return a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable)};
addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||typing())return;if(typeof MODE!=='undefined'&&MODE!=='play')return;if(!playOn)return;e.preventDefault();e.stopPropagation();wheelOpen(false)},true);
addEventListener('keyup',e=>{if(e.code!=='KeyG')return;if(WON&&!WTOUCH){e.preventDefault();wheelClose(true)}},true);
BTN.addEventListener('click',e=>{e.stopPropagation();WON?wheelClose(false):wheelOpen(true)});
/* ---------- the collection (and Brann's shop) ---------- */
function openColl(shop){const k=Hero.key,D=EDATA(),eq=wheelOf(k),L=forHero(k),stars=PROG._stars||0;const bx=PAN.querySelector('.bx');
 const srcT=m=>m.src==='d'?'Default':m.src.startsWith('e:')?('Earned · '+({ch1:'clear Chapter I',lv10:'reach level 10',b4boss:'clear any Book IV chapter'}[m.src.slice(2)]||('clear Book IV · Chapter '+(CHI[m.src.slice(2)]?ROMAN[CHI[m.src.slice(2)].n]:m.src.slice(2))))):('Shop · ✦ '+m.src.slice(2));
 bx.innerHTML=`<button class="x" id="b4emx">×</button><h3>${shop?'Quartermaster Brann’s Emotes':'Emote Collection'} · ${E((KITS[k]&&KITS[k].name)||k)}</h3><div style="color:#9ab">Click an owned emote to put it on (or take it off) your wheel (8 slots). ✦ ${stars} stars. Hold <b>${window.NCM_BIND?NCM_BIND.label('emote'):'G'}</b> in play to use the wheel${typeof NET!=='undefined'?'; in Multiplayer everyone nearby sees it':''}.</div><div class="gr">${L.map(m=>{const o=owns(m),on=eq.includes(m.id),price=m.src.startsWith('s:')?+m.src.slice(2):0;return`<div class="it ${on?'eq':''} ${o?'':'lk'}" data-id="${m.id}"><b>${m.icon}</b>${E(m.n)}${m.who!=='all'?' <small style="color:#ffe6a0">signature</small>':''}<span class="s">${o?(on?'On your wheel':'Owned'):srcT(m)}</span>${!o&&price?`<button data-buy="${m.id}" ${stars<price?'disabled':''}>Buy ✦ ${price}</button>`:''}</div>`}).join('')}</div>`;
 PAN.classList.add('on');$('b4emx').onclick=()=>PAN.classList.remove('on');PAN.onclick=e=>{if(e.target===PAN)PAN.classList.remove('on')};
 bx.querySelectorAll('[data-buy]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const m=EMI[b.dataset.buy],price=+m.src.slice(2);if((PROG._stars||0)<price)return;PROG._stars-=price;D.own[m.id]=1;try{saveProg();toast('Bought <b>'+E(m.n)+'</b>. It is on your collection: add it to your wheel.','good');updateHud&&updateHud()}catch(e){}openColl(shop)});
 bx.querySelectorAll('.it').forEach(el=>el.onclick=()=>{const m=EMI[el.dataset.id];if(!owns(m))return;let w=wheelOf(k).slice();if(w.includes(m.id))w=w.filter(x=>x!==m.id);else{if(w.length>=8){try{toast('Your wheel is full (8). Take one off first.','bad')}catch(e){}return}w.push(m.id)}D.eq[k]=w;try{saveProg()}catch(e){}openColl(shop)})}
const EMO={openShop:()=>openColl(true),open:openColl,play:playEmote,list:EM.map(r=>r[0]),stop:stopEmote,wheelOf};
try{window.NCM_EMOTES=EMO}catch(e){}
/* new emotes announce themselves once */
onTick(dt=>{EMO._t=(EMO._t||0)-dt;if(EMO._t>0)return;EMO._t=3;try{const D=EDATA();for(const m of Object.values(EMI)){if(!m.src.startsWith('e:')||D.seen[m.id])continue;if(m.who!=='all'&&m.who!==Hero.key)continue;if(earned(m.src.slice(2))){D.seen[m.id]=1;toast('🎉 New emote unlocked: <b>'+m.icon+' '+E(m.n)+'</b> (hold '+((window.NCM_BIND&&NCM_BIND.label('emote'))||'G')+')','good');saveProg()}}}catch(e){}});

/* ---- g8_lore.js ---- */
/* =====================================================================================================
   BOOK IV · LORE PAGES · twenty-eight pages, four in each chapter (the fourth is the boss's own page: the boss always drops it),
   on their own shelf in the Lore menu (L). Pages flutter out of fallen foes and turn up in chests.
   ===================================================================================================== */
try{if(typeof NCM_LORE!=='undefined'&&NCM_LORE&&NCM_LORE.addPages){const n={};const L=[];
  for(const p of B4D.LORE4||[]){const c=p[0],k=(n[c]=(n[c]||0)+1);const id='k'+c.slice(2)+['a','c','d','b','e','f'][k-1];L.push([id,c,p[1],p[2],p[3]])}
  /* the fourth page of each chapter is the boss's own: give it the 'b' suffix the drop rules look for */
  NCM_LORE.addPages(L,{id:'b4',name:'Book IV',sub:'Caelifex',ch:B4IDS.slice()})}}catch(e){console.warn('[b4 lore]',e)}
/* the Codex bios of Starr and Aurealius follow the canon: two forms of one spirit, remembering */
try{if(KITS.starr&&!/Curator/.test(KITS.starr.desc||''))KITS.starr.desc=(KITS.starr.desc||'')+' Some say Starr was once the Curator of the Neon Codex. Starr does not remember it, only that the Codex feels like something already promised.';
 if(KITS.aurealius&&!/founded/.test(KITS.aurealius.desc||''))KITS.aurealius.desc=(KITS.aurealius.desc||'')+' The Order was founded by Aurealius Maximus and his cohorts. He does not remember founding it. He simply is it, and is still learning what that means.'}catch(e){}
const B4API={sky:()=>({g:!!SKYG,par:!!(SKYG&&SKYG.parent),n:SKYT.length,inb4:inB4(),play:playOn}),skyTick,rooms:()=>S&&S.b4rooms,inB4,EMO,DW,INTER,genHub,playEmote,wheelOf,NE5,BOSS5,KITS4:K4,hz:()=>HZ4.length,sweep:()=>SWEEP.length};

/* ---- g9_guard.js ---- */
/* =====================================================================================================
   GUARD (v1.7.2) · safety systems for every chapter in every book
   1. Falls     · a foe that drops off the map dies at once and counts for the objective ("FELL!"). A boss is carried back into its arena instead.
   2. Edge sense· foes look ahead along their path and never walk, strafe, dodge or get nudged off a ledge, deck edge or void on their own.
                  Only a real throw (a strong knockback from a player) can send one over, and then rule 1 applies.
                  Every foe remembers the last solid ground it stood on: one that starts to drop off without being thrown is put back.
   3. Warden    · once a second the current objective re-checks its win conditions:
                  - every door / path of an objective that is already complete is open (and every door once the chapter is done);
                  - a door waiting on an objective that does not exist opens;
                  - a foe slot that has no living foe (environment, despawn, failed spawn) counts as cleared;
                  - a foe that is stranded (below the map, hanging over the void, outside the map) is resolved;
                  - foes that the fight has left behind (asleep, far away, behind something) are drawn back to the players;
                  - a missing anchor counts as destroyed; a missing boss is brought back to its arena.
   4. Footwork  · bosses keep moving between and after their attacks: they close the distance, hold their preferred range,
                  circle and strafe, back off when crowded, and shuffle as they turn, with walk / run / strafe / backpedal animation.
   ===================================================================================================== */
const GUARD={fell:0,saved:0,lured:0,slots:0,doors:0,bosses:0,anchors:0,log:[],THROW:6,on:true};
window.NCM_GUARD=GUARD;
const gGuest=()=>{try{return typeof COOP!=='undefined'&&COOP.guest()}catch(e){return false}};
const gFloor=(x,z,y)=>{try{return typeof ground==='function'?ground(x,z,y):RT.terr.H(x,z)}catch(e){return RT.terr.H(x,z)}};
const gVoid=(x,z,h)=>{try{const T=RT.terr;return !!(T.P&&T.P(x,z)===4&&h<=T.H(x,z)+.4)}catch(e){return false}};
const gNum=v=>typeof v==='number'&&isFinite(v);
const gLive=e=>e&&!e.dead&&!e.pup&&!e.wall&&!e.ally&&e.team!=='p';
const gDist=e=>{try{return typeof COOP!=='undefined'&&COOP.dist?COOP.dist(e):Math.hypot(P.x-e.x,P.z-e.z)}catch(x){return Math.hypot(P.x-e.x,P.z-e.z)}};
let GFLOOR=-30,GSID=null;
const killY=()=>Math.min(-18,GFLOOR-5);

/* ---------- 2 · edge sense: look ahead before every step ---------- */
{const _m=moveActor;moveActor=function(a,mx,mz,dt,j){
 try{if(GUARD.on&&a!==P&&!a.fly&&!a.wall&&!a.pup&&RT.terr&&(mx||mz)&&!(a.ly>0||a.lvy>0)&&playOn){
  const kn=Math.hypot(a.kx||0,a.kz||0);if(!a.boss&&kn>=GUARD.THROW)a._thT=TIME;const thrown=!a.boss&&a._thT&&TIME-a._thT<.5&&kn>.8;
  if(!thrown&&a.grounded!==false){const base=a.y,drop=a.boss?3.2:2.4,la=(a.r||.5)+.7,len=Math.hypot(mx,mz);
   const onV=gVoid(a.x,a.z,gFloor(a.x,a.z,base+STEP)),bad=(x,z)=>{const h=gFloor(x,z,base+STEP);return h<base-drop||(!onV&&gVoid(x,z,h))};
   const probe=(dx,dz)=>{const l=Math.hypot(dx,dz);if(l<1e-6)return false;return bad(a.x+dx+dx/l*la,a.z+dz+dz/l*la)||bad(a.x+dx,a.z+dz)};
   if(len>1e-6&&probe(mx,mz)){if(Math.abs(mx)>1e-6&&!probe(mx,0))mz=0;else if(Math.abs(mz)>1e-6&&!probe(0,mz))mx=0;else{mx=0;mz=0}
    if(Math.hypot(a.kx||0,a.kz||0)<GUARD.THROW){a.kx=0;a.kz=0}a._edge=TIME}}}}catch(e){}
 return _m.call(this,a,mx,mz,dt,j)}}

/* ---------- 1 · falls ---------- */
function gFell(e){if(e.dead)return;GUARD.fell++;e.noDrop=true;e._fell=1;const y=Math.max(e.y,e._safe?e._safe.y:e.y);
 try{dmgNum(e.x,y+2,e.z,'FELL!','crit');sparks.emit(e.x,y+.5,e.z,0xeef2f6,22,7,.3,.8,-4)}catch(x){}
 try{killEnemy(e)}catch(x){e.dead=true;e.deadT=.2;if(e.key&&PS&&PS.killed)PS.killed[e.key]=e.tag||1}}
function gHome(e){const A=e.boss&&typeof arenaOf==='function'&&(S.b4rooms||[]).length?arenaOf(e):null;let x,z;
 if(A){x=(A.x0+A.x1)/2;z=(A.z0+A.z1)/2}else if(e.home){x=e.home.x;z=e.home.z}else{x=S.spawn?S.spawn.x:0;z=S.spawn?S.spawn.z:0}
 const s=gSpot(x,z,null,0,8)||{x,z,y:gFloor(x,z,999)};return s}
function gRecover(e,why){const s=e._safe&&!why?e._safe:gHome(e);e.x=s.x;e.z=s.z;e.y=s.y+.05;e.vy=0;e.kx=e.kz=0;e.grounded=true;e._ft=0;
 if(e.g)e.g.position.set(e.x,e.y,e.z);GUARD.saved++;if(e.boss){GUARD.bosses++;try{sparks.ring(e.x,e.y+.4,e.z,e.hc||0xffc94a,40,9,.3,.8);toast('<b>'+(e.bname||'The boss')+'</b> claws back onto the arena!','bad')}catch(x){}}}
/* a free spot on solid ground near (cx,cz): same height band as cy (if given), not void, not inside anything, not at an edge */
function gSpot(cx,cz,cy,r0,r1){for(let r=r0;r<=r1;r+=1.5)for(let i=0;i<14;i++){const a=i/14*6.283+r*.7,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,h=gFloor(x,z,(cy!==null&&cy!==undefined?cy:h0(x,z))+2.5);
  if(!gNum(h)||h<GFLOOR-1||gVoid(x,z,h))continue;if(cy!==null&&cy!==undefined&&Math.abs(h-cy)>1.6)continue;
  if(typeof blockedS==='function'&&(blockedS(x,h+.7,z)||blockedS(x,h+1.7,z)))continue;
  let edge=false;for(let k=0;k<6&&!edge;k++){const b=k/6*6.283,hh=gFloor(x+Math.sin(b)*1.6,z+Math.cos(b)*1.6,h+2.5);if(hh<h-2.4||gVoid(x+Math.sin(b)*1.6,z+Math.cos(b)*1.6,hh))edge=true}
  if(!edge)return{x,z,y:h}}return null}
const h0=(x,z)=>{let h=RT.terr.H(x,z);return h<-50?0:h};
let gSafeT=0;
onTick(dt=>{if(!GUARD.on||!playOn||!S||gGuest()||!RT.terr)return;
 if(S.id!==GSID){GSID=S.id;try{GFLOOR=b4FloorMin()}catch(e){GFLOOR=-10}}
 gSafeT-=dt;const upd=gSafeT<=0;if(upd)gSafeT=.25;const KY=killY();
 for(const e of ENEM){if(!gLive(e))continue;
  if(!gNum(e.x)||!gNum(e.z)||!gNum(e.y)){if(e.boss)gRecover(e,1);else gFell(e);continue}
  if(e.fly){if(e.y<KY){if(e.boss)gRecover(e,1);else gFell(e)}continue}
  if(e.ly>0||e.lvy>0)continue;
  const H=gFloor(e.x,e.z,e.y+.6);
  /* standing on solid ground: remember it */
  if(e.grounded!==false&&e.y-H<.3&&!gVoid(e.x,e.z,H)&&H>KY+2){if(upd)e._safe={x:e.x,y:e.y,z:e.z};e._ft=0;continue}
  /* on a void tile */
  if(e.grounded!==false&&gVoid(e.x,e.z,H)){if(e._safe&&!e._vs){if(e.boss)gRecover(e);else gFell(e)}else e._vs=1;continue}
  /* off the ground: falling, or hanging in the air while asleep / out of view */
  e._ft=(e._ft||0)+dt;const thrown=e._thT&&TIME-e._thT<1.5,below=gFloor(e.x,e.z,e.y+.6),drop=e._safe?e._safe.y-below:0;
  if(e.y<KY||below<KY){if(e.boss)gRecover(e,1);else gFell(e);continue}
  if(drop>2.4&&!thrown&&e._safe&&e._ft<.6){gRecover(e);continue}           // slipped off without being thrown: put it back
  if(e._slp&&e._ft>.5){if(drop>6.5||below<GFLOOR-1){if(e.boss)gRecover(e,1);else gFell(e)}else{e.y=below+.05;e.vy=0;e.grounded=true;if(e.g)e.g.position.y=e.y}continue}
  if(e._safe&&e._safe.y-e.y>6.5&&e._ft>.3){if(e.boss)gRecover(e,1);else gFell(e)}}});
/* landing after a long drop also counts (fell onto a lower deck, ledge or island that is not part of the fight) */
{const _m=moveActor;moveActor=function(a,mx,mz,dt,j){const was=a.grounded,y0=a.y;const r=_m.apply(this,arguments);
 try{if(a!==P&&gLive(a)&&!a.fly&&!was&&a.grounded&&a._safe&&a._safe.y-a.y>6.5&&playOn&&!gGuest()){if(a.boss)gRecover(a,1);else gFell(a)}}catch(e){}return r}}

/* ---------- 3 · objective warden ---------- */
const WARD={miss:{},far:{},t:0,stepT:0,stepI:-1,sid:null,orph:0};
function gStepFoes(s){const out=[];for(const o of S.objs){const c=CATI[o.k];if(!c||c.ent!=='spawner'||o.d.tag!==s.tag)continue;const n=typeof DIFF!=='undefined'?DIFF.count(o.d.count||1):(o.d.count||1);for(let i=0;i<n;i++)out.push({key:o.id+':'+i,o})}return out}
function gLure(e){const s=gSpot(P.x,P.z,P.y,6,12);if(!s)return false;e.x=s.x;e.z=s.z;e.y=s.y+.05;e.vy=0;e.kx=e.kz=0;e.grounded=true;e._safe={x:s.x,y:s.y,z:s.z};e.aggro=true;e._slp=0;
 if(e.g){e.g.position.set(e.x,e.y,e.z);e.g.visible=true}try{sparks.ring(e.x,e.y+.3,e.z,e.hc||0xb36bff,26,6,.25,.6);dmgNum(e.x,e.y+e.h+.6,e.z,'HERE!','crit')}catch(x){}GUARD.lured++;return true}
function gDoors(Q){const n=PS.done?Q.steps.length:Math.min(PS.i,Q.steps.length),done=new Set(Q.steps.slice(0,n).map(s=>s.id)),ids=new Set(Q.steps.map(s=>s.id));let ch=0;
 for(const gt of OB.gates){if(gt.open)continue;const u=gt.o.d&&gt.o.d.until;if(PS.done||done.has(u)||(u&&!ids.has(u)&&WARD.orph>2)){openGate(gt);ch++;GUARD.doors++;GUARD.log.push(['door',S.id,u]);if(GUARD.log.length>200)GUARD.log.splice(0,50)}}
 for(const cn of OB.conns){const sh=cn.o.d&&cn.o.d.show;if(sh&&done.has(sh)&&(!cn.g.visible||RT.hidden.has(cn.o.id))){cn.g.visible=true;RT.hidden.delete(cn.o.id);ch++}}
 if(ch)try{buildCols()}catch(e){}}
function ward(dt){const Q=S&&S.quest;if(!Q||!PS||typeof CHI==='undefined'||!CHI[S.id])return;
 if(WARD.sid!==S.id){WARD.sid=S.id;WARD.miss={};WARD.far={};WARD.stepI=-1;WARD.orph=0}WARD.orph+=dt;
 gDoors(Q);if(PS.done)return;
 const s=Q.steps[PS.i];if(!s)return;if(WARD.stepI!==PS.i){WARD.stepI=PS.i;WARD.stepT=0;WARD.far={}}WARD.stepT+=dt;let fix=0;
 if(s.type==='kill'){const slots=gStepFoes(s);let killed=0;const live=[];
  for(const sl of slots){if(PS.killed[sl.key]){killed++;continue}const e=ENEM.find(q=>q.key===sl.key&&!q.dead);
   if(!e){WARD.miss[sl.key]=(WARD.miss[sl.key]||0)+dt;if(WARD.miss[sl.key]>=3){PS.killed[sl.key]=sl.o.d.tag||1;GUARD.slots++;fix++;GUARD.log.push(['slot',S.id,sl.key])}continue}
   WARD.miss[sl.key]=0;live.push(e)}
  /* the fight has started here (a foe of this objective is down, or it has run a while) and a foe sits out of it: asleep, far away, or out of reach */
  const begun=killed>0||WARD.stepT>45;
  for(const e of live){const d=gDist(e),away=d>26&&!(e.engaged)&&(e._slp||e.st==='idle'||!e.aggro),hi=Math.abs(e.y-P.y)>7&&d>8;
   if(away||hi)WARD.far[e.key]=(WARD.far[e.key]||0)+dt;else WARD.far[e.key]=0;
   const lim=live.length<=3?8:14;if(begun&&WARD.far[e.key]>=lim){if(gLure(e)){WARD.far[e.key]=0;fix++;GUARD.log.push(['lure',S.id,e.key])}}}
  if(live.length&&live.length<=3&&begun&&!WARD.told&&fix){WARD.told=1;try{toast('The last foes of this objective are drawn to you.','obj')}catch(x){}}}
 else if(s.type==='destroy'){for(const o of S.objs){const c=CATI[o.k];if(!c||c.ent!=='anchor'||o.d.tag!==s.tag||PS.killed[o.id])continue;const a=ANCH.find(q=>q.o.id===o.id);
   if(!a||a.dead){WARD.miss[o.id]=(WARD.miss[o.id]||0)+dt;if(WARD.miss[o.id]>=3){PS.killed[o.id]=o.d.tag||1;GUARD.anchors++;fix++;if(a){a.dead=true;try{a.g.visible=false;RT.hidden.add(o.id)}catch(x){}}}}else WARD.miss[o.id]=0}}
 else if(s.type==='boss'){for(const o of S.objs){const c=CATI[o.k];if(!c||c.ent!=='boss'||o.d.tag!==s.tag||PS.killed[o.id])continue;const b=ENEM.find(q=>q.key===o.id&&!q.dead);
   if(!b){WARD.miss[o.id]=(WARD.miss[o.id]||0)+dt;if(WARD.miss[o.id]>=4){WARD.miss[o.id]=0;try{spawnEnemy(o.d.kind||'warrok',o.x,o.z,o.d.tag,o.id,Object.assign(o.d.hp&&o.d.hp!==900?{hp:o.d.hp}:{},o.d.name?{bname:o.d.name}:{}));GUARD.bosses++;fix++;GUARD.log.push(['boss',S.id,o.id])}catch(x){console.warn('[guard] boss',x)}}}
   else{WARD.miss[o.id]=0;if(b.home&&Math.hypot(b.x-b.home.x,b.z-b.home.z)>70)gRecover(b,1)}}}
 if(fix){try{renderTracker()}catch(x){}try{saveProg()}catch(x){}}
 try{evalQuest()}catch(x){}}
onTick(dt=>{if(!GUARD.on||!playOn||!S||gGuest())return;WARD.t+=dt;if(WARD.t<1)return;const d=WARD.t;WARD.t=0;try{ward(d)}catch(e){console.warn('[guard] ward',e)}});
onClear(()=>{WARD.sid=null;WARD.told=0});

/* ---------- 4 · boss footwork ---------- */
const prefOf=e=>{if(e._pref)return e._pref;const D=EDEF[e.kind]||{},ms=D.moves||[];let far=0,tot=0,reach=1e9;for(const m of ms){const o=m[2]||{};tot+=m[1];if((o.minD||0)>=5)far+=m[1];if(o.maxD&&!o.minD)reach=Math.min(reach,o.maxD)}
 let p=D.pref||(D.fly||e.fly?9:Math.max(3.6,Math.min(8.5,(e.r||1)*1.3+2.6+(tot?far/tot*5:0))));if(reach<1e9)p=Math.min(p,Math.max(3,reach*.8));e._pref=p;e._rng=tot&&far/tot>.25;return p};
function bossFoot(e,dt,dp,x0,z0,st0){if(!GUARD.on||e.dead||!e.engaged||P.dead||e.stun>0||(e.spd||0)<=0||e.noMove||e.wall)return;const r=e.rig||{};
 if(e.st!==st0&&e.st==='rec'){const pref=prefOf(e),off=Math.abs(dp-pref);e.cd=(e.cd||0)+(off>2.5?1.1:.7)+Math.random()*.6}   // a beat of footwork between attacks
 const moving=e.st==='idle'||e.st==='rec',moved=Math.hypot(e.x-x0,e.z-z0);
 if(!moving){/* winding up or attacking: turn on the spot with a shuffle; the attack itself owns the position */
  const tf=Math.abs(angd(e._lf===undefined?e.f:e._lf,e.f));e._lf=e.f;if(!e.fly&&tf>dt*.6&&moved<1e-3)walkAnim(e,dt,Math.min(2.2,tf/dt*1.1));if(r.body)r.body.rotation.z*=.85;return}
 const pref=prefOf(e),spd=e.spd*(e.st==='rec'?.45:1);
 if(moved>spd*dt*.35){/* the boss is already closing in: lean into the run */if(r.body&&!e.fly)r.body.rotation.x+=(-.07-r.body.rotation.x)*Math.min(1,dt*5);if(r.body)r.body.rotation.z*=.85;e._fwm=1;return}
 e._sdT=(e._sdT||0)-dt;if(e._sdT<=0||!e._sd){e._sd=e._sd?(Math.random()<.65?-e._sd:e._sd):(Math.random()<.5?1:-1);e._sdT=1.8+Math.random()*2.2}
 let mode='strafe';if(dp>pref+2)mode='close';else if(dp<pref-1.6&&e._rng)mode='back';
 /* leash: never drift far from home */
 if(e.home&&Math.hypot(e.x-e.home.x,e.z-e.home.z)>(EDEF[e.kind].leash||60)*.6){mode='home'}
 const bx=e.x,bz=e.z;
 if(mode==='close')moveToward(e,TX,TZ,spd*1.05,dt);
 else if(mode==='back')moveToward(e,TX,TZ,-spd*.62,dt);
 else if(mode==='home')moveToward(e,e.home.x,e.home.z,spd*.8,dt);
 else strafe(e,dt,spd*.72,e._sd);
 const mv=Math.hypot(e.x-bx,e.z-bz);if(mode==='strafe'&&mv<spd*dt*.15){e._st=(e._st||0)+dt;if(e._st>.4){e._sd=-e._sd;e._st=0}}else e._st=0;
 e.f+=angd(e.f,FACE(TX-e.x,TZ-e.z))*Math.min(1,dt*6);
 /* animation: walk / run cycle by the real speed; lean into the run, back for a backpedal, sideways for a strafe */
 const sp=mv/Math.max(dt,1e-3);if(!e.fly){walkAnim(e,dt,sp);if(mode==='back')e.bob-=2*dt*sp*2.6}else{try{flyY(e,dt)}catch(x){}}
 if(r.body){const lx=mode==='close'?-.08:mode==='back'?.07:0,lz=mode==='strafe'?-e._sd*.1:0;r.body.rotation.x+=(lx-r.body.rotation.x)*Math.min(1,dt*5);r.body.rotation.z+=(lz-r.body.rotation.z)*Math.min(1,dt*5)}
 try{e.g.position.set(e.x,e.y+(e.hop||0),e.z);e.g.rotation.y=e.f}catch(x){}}
if(typeof aiBossX==='function'){const _ab=aiBossX;aiBossX=function(e,dt,dxp,dzp,dp){const x0=e.x,z0=e.z,st0=e.st;const r=_ab.apply(this,arguments);try{bossFoot(e,dt,dp,x0,z0,st0)}catch(x){}return r}}
if(typeof aiWarden==='function'){const _aw=aiWarden;aiWarden=function(e,dt,dxp,dzp,dp){const x0=e.x,z0=e.z,st0=e.st;const r=_aw.apply(this,arguments);try{if(e.boss)bossFoot(e,dt,dp,x0,z0,st0)}catch(x){}return r}}

/* ---------- 5 · planted feet: a legged model whose feet end above its ground point is lowered onto it once, when it spawns ---------- */
const PLANT={};
function gPlant(e){if(!e||!e.g||e.fly||e._plant!==undefined)return;let off=PLANT[e.kind];const r=e.rig||{};
 if(off===undefined&&(r.legL||r.legR)){e.g.position.set(e.x,e.y,e.z);e.g.updateMatrixWorld(true);let mn=1e9;for(const n of['legL','legR']){const L=r[n];if(!L||!L.visible)continue;const b=new THREE.Box3().setFromObject(L);if(isFinite(b.min.y))mn=Math.min(mn,b.min.y)}
  const f=mn-e.y;off=mn<1e8&&f>.08&&f<.7?-f:0}
 e._plant=off||0;if(off)for(const c of e.g.children)c.position.y+=off}
if(typeof spawnEnemy==='function'){const _sp=spawnEnemy;spawnEnemy=function(){const e=_sp.apply(this,arguments);try{gPlant(e)}catch(x){}return e}}

/* ---------- 6 · players never get stuck under the platforms (Book IV, v1.7.6) ----------
   Every Book IV chapter is built on one floor level (the decks, islands and bridges at the rooms' floor height, with raised decks above it).
   Anything well below that floor is the underside of the kingdom: hidden terrain under the spans, undersides of islands, the cloud bank.
   A player who ends up there (standing more than 2.5 m under the floor, or falling more than 7 m below it, or outside the map)
   falls through the clouds like the void: a quarter of their health, and they wake on the last open-sky ground they stood on.
   That safe point is kept here, not taken from wherever they last touched down, so it can never be a spot under a platform. */
const PSAFE={sid:null,floor:0,spot:null,t:0,n:0};
function b4Floor(){const R=S.b4rooms||[];const fl=[];for(const r of R){const hs=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)hs.push(gFloor(r.x0+(r.x1-r.x0)*(i+.5)/5,r.z0+(r.z1-r.z0)*(j+.5)/5,60));hs.sort((a,b)=>a-b);const m=hs[12];if(m>-20)fl.push(m)}
 if(!fl.length)try{fl.push(gFloor(S.spawn.x,S.spawn.z,60))}catch(e){fl.push(0)}return Math.min(...fl)}
onTick(dt=>{if(!GUARD.on||!playOn||!S||!RT.terr||typeof inB4!=='function'||!inB4())return;
 if(PSAFE.sid!==S.id){PSAFE.sid=S.id;PSAFE.floor=b4Floor();PSAFE.spot=null;PSAFE.n=0}
 const F=PSAFE.floor;
 /* foes: the same floor rule (a foe stranded under the platforms dies; a boss is carried back) */
 if(!gGuest())for(const e of ENEM){if(!gLive(e)||e.fly||e.ly>0)continue;if(e.grounded!==false&&e.y<F-2.5){if(e.boss)gRecover(e,1);else gFell(e)}}
 if(P.dead)return;PSAFE.t-=dt;
 const out=Math.abs(P.x)>S.w/2+2||Math.abs(P.z)>S.d/2+2;
 if(P.grounded&&P.y>=F-.6&&!out){if(PSAFE.t<=0){PSAFE.t=.25;PSAFE.spot={x:P.x,y:P.y,z:P.z}}return}
 if((P.grounded&&P.y<F-2.5)||P.y<F-7||out){PSAFE.n++;GUARD.log.push(['player',S.id,P.x.toFixed(1),P.y.toFixed(1),P.z.toFixed(1)]);
  P.safe=PSAFE.spot||{x:S.spawn.x,y:gFloor(S.spawn.x,S.spawn.z,60),z:S.spawn.z};try{voidFall()}catch(e){P.x=P.safe.x;P.z=P.safe.z;P.y=P.safe.y+.4;P.vy=0}}});
window.NCM_PSAFE=PSAFE;

/* ---- g10_props.js ---- */
/* =====================================================================================================
   DESTRUCTIBLE PROPS (v1.7.5) · every book, like Book I
   Adds the chapter dressing of Books I–IV to the smashable-prop system (DST): hit them and they shake, chip and then break,
   and the shards are built from the prop's own meshes, so each one breaks the way it is made:
     wood -> splinters and planks · metal -> bright bars and sparks · stone -> cubes and dust · leaf/cloth/paper -> flutter
     glowing props (lanterns, lamps, braziers, ember blooms) also burst into sparks of their own glow colour and their light goes out.
   Structural pieces (walls, rails, pillars, arches, spans, lifts, islands, towers, big statues) and anything an objective uses stay whole.
   hp = hits to break · nocol = reach for props without a collider · fall = trees topple · glow = spark burst · role = what unnamed parts are made of
   ===================================================================================================== */
(()=>{if(typeof DST==='undefined'||!DST.DEF)return;const D=DST.DEF,add=(k,v)=>{if(!D[k])D[k]=Object.assign({nocol:.9},v)};
 /* Books I–II: the dungeon, cloud and rift dressing */
 add('brazier',{hp:2,glow:1,drop:.15});add('lamp',{hp:2,glow:1});add('bones',{hp:1,nocol:.7,role:'bone'});add('rubble',{hp:2,role:'stone'});
 add('skullpole',{hp:2});add('cobweb',{hp:1,nocol:.8,role:'cloth'});add('stalag',{hp:3,role:'stone'});add('banner',{hp:2,role:'cloth'});
 add('waystone',{hp:3,role:'stone',drop:.2});add('feathers',{hp:1,nocol:.8,role:'cloth'});add('emberbloom',{hp:1,nocol:.7,glow:1,role:'leaf'});
 add('fallenwing',{hp:3,role:'cloth'});add('chainpyl',{hp:3,role:'metal'});
 /* Book III: workshops, ledgers and courts */
 add('lanternpost',{hp:2,glow:1});add('workbench',{hp:3,drop:.25});add('scaffold',{hp:3});add('vowpost',{hp:2});
 add('supplycrate',{hp:1,drop:.4});add('toolrack',{hp:2,drop:.2});add('ledgerstack',{hp:1,nocol:.8,role:'cloth'});
 add('jurybench',{hp:2});add('testimonytree',{hp:4,fall:1});add('anvilblock',{hp:3,role:'metal'});
 /* Book IV: the sky kingdom */
 add('b4stormlantern',{hp:2,glow:1});add('b4lamp',{hp:2,glow:1});add('b4banner',{hp:2,role:'cloth'});
 add('b4wheat',{hp:1,straw:1,nocol:.75});add('b4ctree',{hp:4,fall:1.1});add('b4deckcannon',{hp:4,role:'metal',drop:.3});
})();

/* ---- g105_novacore.js ---- */
/* =====================================================================================================
   NOVA VFX in the game (v1.9) · the Nova Orbit 117 library (nova/orbit.js + nova/nova-fx.js) running in every scene.
   nv(name,{...}) plays an effect in the current scene's root; effects tick with the game, follow what they are told to,
   fade out, and are cleared with the scene. The 'Effects' quality option drops the minor ones (prio 0) on low settings.
   ===================================================================================================== */
const NV=window.NOVA_FX||null;
const NVPAL={Sun:1,Aurora:1,Rose:1,Void:1,Mint:1,Iris:1,Solar:1,Venom:1,Blood:1,Dream:1,Pearl:1,Ember:1};
/* the nearest Nova palette to a game colour (for effects that take an enemy's or a boss's own colour) */
const NVHUE=[['Ember',0xff6a2a],['Sun',0xffaa19],['Solar',0xffc849],['Venom',0xa9ed1c],['Mint',0x23ffbb],['Aurora',0x18edff],['Pearl',0x85ecff],['Iris',0x6185ff],['Void',0xb054ff],['Dream',0xff5fb7],['Rose',0xff3784],['Blood',0xff2b17]];
function nvPal(c){if(c===undefined||c===null)return'Void';const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<.12)return'Pearl';
 let best='Void',bd=1e9;for(const[n,h]of NVHUE){const R=(h>>16&255)/255,G=(h>>8&255)/255,Bq=(h&255)/255,d=(R-r)**2+(G-g)**2+(Bq-b)**2;if(d<bd){bd=d;best=n}}return best}
function nv(name,o){if(!NV||typeof RT==='undefined'||!RT.root)return null;o=o||{};
 try{if(typeof OPT!=='undefined'&&OPT&&OPT.fx===0&&!(o.prio>0))return null;
  /* an effect started by an ally's ability follows that ally, not the player (allies run their abilities with the player's code) */
  if(typeof AKC!=='undefined'&&AKC&&typeof o.follow==='function'){const a=AKC,f0=o.follow;o.follow=()=>{if(!ALY.includes(a)||a.down>0)return false;return akCtx2(a,f0)}}
  /* big additive effects over bright floors wash out to white under the bloom: the larger the effect, the softer it is drawn */
  if(o.op===undefined){const S=o.s||1;o.op=S>=2.2?.6:S>=1.4?.75:S>=1?.88:1}return NV.play(name,Object.assign({root:RT.root},o))}catch(e){console.warn('[nova]',e);return null}}
/* the effect's own height and width in Nova units (≈ 2 m across at scale 1) */
const nvAt=(x,z,dy)=>({x,y:gY(x,z)+(dy||0),z});
const nvFace=f=>Math.atan2(-Math.cos(f),Math.sin(f));   /* a Nova effect laid along +X, turned to a game facing */
if(NV){
 onTick(dt=>{try{NV.setCam(CAM);NV.max=(typeof OPT!=='undefined'&&OPT&&OPT.fx===0)?8:18;NV.tick(dt)}catch(e){}});
 onClear(()=>{try{NV.clear()}catch(e){}});
 /* effects are built once and cached: build the ones this scene will need a few per frame, so the first cast never stalls */
 const WARMQ=[];NV.warmQ=WARMQ;
 const nvWarm=list=>{for(const k of list)if(!WARMQ.includes(k))WARMQ.push(k)};
 onTick(()=>{const k=WARMQ.shift();if(k)try{const[n,p]=k.split('|');NV.prep(NV.id(n),p||undefined)}catch(e){}});
 {const _bp=beginPlay;beginPlay=function(){const r=_bp.apply(this,arguments);try{const L=['Crown Break|Void','Spectrum Finale|Void','Doom Mark|Void','Doom Mark|Blood','Hex Cage|Solar','Aegis|Void'];const k=typeof Hero!=='undefined'?Hero.key:'';const H5=(NV.KIT&&NV.KIT[k])||[];nvWarm(L.concat(H5))}catch(e){}return r}}
 NV.nvWarm=nvWarm;
}

/* ---- g11_b5world.js ---- */
/* =====================================================================================================
   BOOK V · THE AETHER · Rise of the Draco Warriors and the Order of the Flaritivan Dragons · Chapters XXIX–XXXV (v1.8)
   The workshop pack (book5-models.js, book5-data.js) runs here on the same NCK shim as Book IV, and the chapters ride the
   Book IV open-sky runtime (falls, rails, wind, walls, guard, warden). This file: the Aether's look (palettes, moods, sky),
   its props, the seven chapters and their maps, their live hazards and the Book V section of the chapter menu.
   ===================================================================================================== */
const CH5=Object.fromEntries(B5D.CH.map(c=>[c.id,c])),LV5=B5D.LEVELS,PAL5=B5M.PAL;
const VIO=0xb04dff,ORG=0xff8a2a,EMB5=0xffb347,PRL=0xf4f0ff,GLD5=0xffd27a,AET=0x8a6bff;
/* a Book V workshop model built for the game (champions pass their own palette) */
function mkModel5(key,o,mats){_MO=mats||null;try{const g=B5M.MK[key](o||{});g.userData.isB5=1;g.userData.b5key=key;return liveify(g)}finally{_MO=null}}
for(let n=29;n<=35;n++)ROMAN[n]=['I','II','III','IV','V','VI','VII'][n-29];

/* ---------- palettes, moods and the sky of the Aether ---------- */
Object.assign(H.PALS,{
 a5flaritivan:{n:'The Ember Stair',acc:ORG,acc2:VIO,roof:0xf4f0ff,wall:0xd8d0e8,wood:0x6a4428,stone:0xcfc6dc,glow:ORG,sky:0x6a3a8a},
 a5archipelago:{n:'The Feather Archipelago',acc:VIO,acc2:GLD5,roof:0xf4f0ff,wall:0xe0d8ec,wood:0x6a4428,stone:0xbfb6d0,glow:VIO,sky:0x2a2a6a},
 a5roost:{n:'The Roost Spires',acc:0xff6fa8,acc2:VIO,roof:0xf0e0e8,wall:0xc8b0bc,wood:0x6a4428,stone:0xb8a0ac,glow:0xff6fa8,sky:0x8a4a7a},
 a5forge:{n:'The Primordial Forge',acc:0x6affc8,acc2:ORG,roof:0x2a3a36,wall:0x3a4a44,wood:0x4a3020,stone:0x4a5a54,glow:0x6affc8,sky:0x0a1a16},
 a5lowfields:{n:'The Lowfield Rifts',acc:VIO,acc2:EMB5,roof:0x3a2a40,wall:0x4a3a50,wood:0x5a4030,stone:0x5a4a60,glow:VIO,sky:0x14081e},
 a5sanctum:{n:'The Sanctum of the First',acc:GLD5,acc2:VIO,roof:0xfff2d8,wall:0xe8dcc0,wood:0x6a4428,stone:0xd8ccb0,glow:GLD5,sky:0x4a2a6a},
 a5broken:{n:'The Broken Sky',acc:ORG,acc2:VIO,roof:0x2a1a30,wall:0x3a2a40,wood:0x3a2a20,stone:0x4a3a50,glow:ORG,sky:0x0a0612},
 aetherroost:{n:'The Flaritivan Roost',acc:ORG,acc2:VIO,roof:0xf4f0ff,wall:0xd8d0e8,wood:0x6a4428,stone:0xcfc6dc,glow:ORG,sky:0x5a3a8a}});
Object.assign(H.MOODS,{
 a5dusk:{n:'Aether Dusk',top:.6,hor:.92,hemiI:.62,sunI:.95,fog:.0034,exp:1.0,stars:.35,sunDir:[-20,14,-24],warm:1,rim:.5,tc:0x2a1450,hc:0xff9a6a,gc:0xffd8b0},
 a5aurora:{n:'Aurora',top:.55,hor:.8,hemiI:.58,sunI:.7,fog:.0042,exp:1.06,stars:.8,sunDir:[10,26,-12],warm:0,rim:.55,tc:0x0e0a34,hc:0x8a5aff,gc:0xd8c8ff},
 a5rose:{n:'Rose Thunderheads',top:.62,hor:.9,hemiI:.62,sunI:.9,fog:.0042,exp:1.0,stars:.15,sunDir:[24,18,-10],warm:1,rim:.45,tc:0x4a2050,hc:0xff8ab0,gc:0xffc0d0},
 a5jade:{n:'Jade Well',top:.2,hor:.5,hemiI:.5,sunI:.5,fog:.009,exp:1.14,stars:.2,sunDir:[2,30,4],warm:0,rim:.6,tc:0x06120e,hc:0x2a8a6a,gc:0x9affd8},
 a5rift:{n:'The Rift',top:.25,hor:.55,hemiI:.5,sunI:.55,fog:.0078,exp:1.12,stars:.6,sunDir:[-6,24,10],warm:0,rim:.6,tc:0x0a0412,hc:0x6a2a8a,gc:0xff9a5a},
 a5gold:{n:'Gold Script',top:.6,hor:.9,hemiI:.7,sunI:1.0,fog:.004,exp:1.02,stars:.3,sunDir:[0,30,-10],warm:1,rim:.6,tc:0x3a2060,hc:0xffd8a0,gc:0xfff2c0},
 a5void:{n:'The Broken Sky',top:.2,hor:.6,hemiI:.5,sunI:.6,fog:.0062,exp:1.14,stars:.9,sunDir:[14,22,-14],warm:1,rim:.65,tc:0x06020c,hc:0xff6a3a,gc:0xb04dff}});
Object.assign(B4GLOW,{a5dusk:1,a5rose:1,a5gold:1});
/* the cloud sea of each sky, and what floats in it: far isles, roost spires and the dragons of the Order on their circuits */
const SEA5={a5dusk:[0xffd0e8,0xc8a0ff],a5aurora:[0x8a7ad8,0x2a2060],a5rose:[0xffc0d8,0xd890b8],a5jade:[0x2a5a4a,0x0a1a16],a5rift:[0x3a2050,0x140820],a5gold:[0xffe6b8,0xe0b8ff],a5void:[0x2a1030,0x080410]};
const FLY5={a5dusk:['pyrellion','solvanyr'],a5aurora:['nimbrathe','umbriel'],a5rose:['vasha','solvanyr'],a5jade:['grauvoth'],a5rift:['thalveyn','umbriel'],a5gold:['solvanyr','pyrellion'],a5void:['vorthaxis','solvanyr','nimbrathe']};
{const _bs=buildSky;buildSky=function(kind){const G=_bs.apply(this,arguments);try{if(!inB5()||!G)return G;const sea=SEA5[kind]||SEA5.a5dusk;
  if(G.children[0]&&G.children[0].material)G.children[0].material.color.setHex(sea[0]);if(G.children[1]&&G.children[1].material)G.children[1].material.color.setHex(sea[1]);
  const lite=typeof OPT!=='undefined'&&OPT&&OPT.fx===0;
  /* far isles and spires */
  const far=[['aetherisle',1],['roostspire',.9],['aetherisle',1.4],['aethercrystal',2.2],['aetherisle',.8],['roostspire',1.2]];
  far.forEach(([k,s],i)=>{try{const m=mkModel5(k,{});const a=(i/far.length)*TAU+.3,d=150+(i%3)*45;m.position.set(Math.sin(a)*d,-6+(i%2)*22,Math.cos(a)*d);m.scale.multiplyScalar(s*3.2);m.userData.noBatch=1;G.add(m)}catch(e){}});
  /* the Order on the wing: two dragons fly long circuits round the scene (one in the lite setting) */
  (FLY5[kind]||[]).slice(0,lite?1:2).forEach((k,i)=>{try{const m=mkModel5(k,{});m.userData.clip='hover';m.scale.multiplyScalar(2.4);m.userData.noBatch=1;G.add(m);const r0=110+i*40,y0=26+i*14,sp=(.05+i*.02)*(i%2?-1:1),a0=i*2.2;
   SKYT.push((dt,t)=>{const a=a0+t*sp;m.position.set(Math.sin(a)*r0,y0+Math.sin(t*.4+i)*5,Math.cos(a)*r0*.8);m.rotation.y=a+(sp>0?PI/2:-PI/2);m.rotation.z=(sp>0?-1:1)*.18})}catch(e){}});
  /* motes of aether drifting upward */
  if(!lite){const N=60,geo=new THREE.BufferGeometry(),pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=rr(-90,90);pos[i*3+1]=rr(-10,50);pos[i*3+2]=rr(-120,120)}geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
   const pm=new THREE.Points(geo,new THREE.PointsMaterial({color:kind==='a5jade'?0x6affc8:kind==='a5gold'?GLD5:0xd9b8ff,size:.55,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));pm.userData.noBatch=1;G.add(pm);
   SKYT.push(dt=>{const p=geo.attributes.position;for(let i=0;i<N;i++){let y=p.getY(i)+dt*(.8+(i%5)*.3);if(y>55)y=-10;p.setY(i,y)}p.needsUpdate=true})}
 }catch(e){console.warn('[b5 sky]',e)}return G}}

/* =====================================================================  PROPS OF THE AETHER  ===================================================================== */
const pearl=()=>stdM(0xece6f4,{roughness:.55,metalness:.08}),gold5=()=>stdM(GLD5,{metalness:.7,roughness:.3}),glw=c=>basM(c);
/* the underside of a floating isle: a pearl slab ringed in gold script, an inverted crystal spur, hanging feathers and two lights */
function mk5Under(d){const w=(d&&d.w)||30,l=(d&&d.len)||30,dark=d&&d.dark,g=new THREE.Group(),pm=dark?stdM(0x3a2a44,{roughness:.8}):pearl(),gm=gold5();
 g.add(B(Bx(w+.4,1.1,l+.4),pm,0,-.66,0),B(Bx(w+.6,.12,l+.6),gm,0,-.32,0),B(Bx(w+.5,.06,l+.5),glw(VIO),0,-.82,0),B(Bx(w+.45,.06,l+.45),glw(ORG),0,-1.05,0));
 const sp=new THREE.Mesh(new THREE.ConeGeometry(1,1,6,1),dark?stdM(0x2a1a34,{roughness:.9}):stdM(0xd8d0e8,{roughness:.7}));sp.rotation.x=PI;sp.scale.set(w*.5,Math.min(w,l)*.85,l*.5);sp.position.y=-1.2-Math.min(w,l)*.42;g.add(sp);
 const rn=H.rngS?H.rngS(Math.round(w*11+l)):Math.random;
 for(let i=0;i<7;i++){const a=rn()*TAU,dd=rn()*.35,x=Math.sin(a)*w*dd,z=Math.cos(a)*l*dd;const c=new THREE.Mesh(new THREE.OctahedronGeometry(.7+rn()*1.2,0),new THREE.MeshStandardMaterial({color:i%2?AET:0xd9b8ff,emissive:i%2?AET:0xd9b8ff,emissiveIntensity:.6,roughness:.2,flatShading:true}));c.scale.y=2.2;c.position.set(x,-2-rn()*Math.min(w,l)*.4,z);g.add(c)}
 if(!dark)for(let i=0;i<8;i++){try{const f=B5M.feather(1.6+rn()*1.6,0xfff6ee,GLD5);f.rotation.x=PI+rn()*.4;f.position.set((rn()-.5)*w*.9,-1.1,(rn()-.5)*l*.9);g.add(f)}catch(e){break}}
 g.add(halo(dark?VIO:ORG,Math.max(8,w*.5),0,-6,0,.28));return g}
/* a bridge of light between rooms */
function mk5Bridge(d){const w=(d&&d.w)||8,l=(d&&d.len)||13,g=new THREE.Group();g.add(B(Bx(w,.3,l),new THREE.MeshStandardMaterial({color:0xd9b8ff,emissive:0x8a6bff,emissiveIntensity:.55,roughness:.2,transparent:true,opacity:.82}),0,-.2,0));
 for(const sx of[-1,1])g.add(B(Bx(.14,.1,l),glw(GLD5),sx*(w/2-.07),.0,0),B(Bx(.08,.06,l),glw(ORG),sx*(w/2-.07),-.38,0));for(let i=0;i<Math.floor(l/2);i++)g.add(B(Bx(w*.7,.02,.06),glw(0xfff2c0),0,-.04,-l/2+1+i*2));return g}
/* the feather skiff: a long hull of pearl planking under the deck, feather sails off both sides, a gold prow and an ember keel light */
function mk5Skiff(d){const w=(d&&d.w)||16,l=(d&&d.len)||40,g=new THREE.Group(),pm=pearl(),gm=gold5(),wd=stdM(0x8a6a4a,{roughness:.8});
 for(let i=0;i<4;i++){const ww=w+.6-i*(w/6);g.add(B(Bx(ww,1,l+1-i*3),i%2?pm:wd,0,-.6-i,0))}g.add(B(Bx(w+.8,.08,l+1),gm,0,-.08,0));
 const bow=new THREE.Group();bow.position.set(0,-1,-l/2-1);g.add(bow);bow.add(B(Co(w*.38,6,4),pm,0,0,-3,-PI/2,PI/4),B(Sp(.6,8),glw(ORG),0,1.6,-6.2),halo(ORG,3,0,1.6,-6.2,.6));
 const sails=[];for(const sx of[-1,1])for(const k of[-.25,.2]){const s=new THREE.Group();s.position.set(sx*(w/2+.4),0,k*l);g.add(s);for(let i=0;i<6;i++){try{const f=B5M.feather(4.2-i*.35,0xfff6ee,GLD5);f.rotation.z=sx*(-1.25-i*.08);f.rotation.x=-.2+i*.08;s.add(f)}catch(e){}}sails.push([s,sx])}
 g.add(B(Bx(.3,.3,l*.9),glw(ORG),0,-4.2,0),halo(VIO,10,0,-5,0,.3));
 const a=new THREE.Object3D();a.userData.anim=(o,t)=>{for(const[s,sx]of sails)s.rotation.z=sx*Math.sin(t*1.4+sx)*.08;g.position.y=Math.sin(t*.9)*.04};g.add(a);return g}
/* a dragon of the Order flying under the deck: the room is its back */
function mk5Dragonback(d){const k=(d&&d.dragon)||'solvanyr',w=(d&&d.w)||20,L=(d&&d.len)||40,g=new THREE.Group();let m=null;try{m=mkModel5(k,{})}catch(e){}if(!m)return g;
 /* the room rides on its back. v1.9.5: the dragon is many times the room's size, and his wings, neck and spine plates used to rise straight
    through the deck with nothing solid in them, so you walked through him and he filled the screen. Everything of him above the deck is now cut
    away (a clipping plane that follows the deck), and the deck itself is dressed as his back: scaled hide, a spine and a rim of plates.
    v1.9.6: only the box of space over the deck is cut now (five planes, clipIntersection), so his head, neck, wings and tail are back,
    flying all around the room, and nothing of him rises inside the deck where you and the enemies walk. */
 m.userData.clip='idle';const s=w/1.6;m.scale.multiplyScalar(s);m.rotation.y=PI;m.position.y=-2.6*s;g.add(m);
 try{R.localClippingEnabled=true}catch(e){}const hx=w/2+.6,hz=L/2+.6,LOC=[[0,-1,0,-.35],[1,0,0,-hx],[-1,0,0,-hx],[0,0,1,-hz],[0,0,-1,-hz]].map(q=>new THREE.Plane(new THREE.Vector3(q[0],q[1],q[2]),q[3])),cuts=LOC.map(p=>p.clone());
 const place=()=>{g.updateMatrixWorld(true);for(let i=0;i<5;i++)cuts[i].copy(LOC[i]).applyMatrix4(g.matrixWorld)};
 /* v1.9.7: a cut through a solid part shows its hollow inside (the see-through neck rings). So the dragon is placed so his neck and head rise
    just past the end of the deck and his body sits under it; parts clear of the deck are not cut at all (and keep their outline), parts wholly
    inside the deck's space are hidden, and only what crosses its edge (the wing roots) is cut, drawn two-sided so the cut never looks hollow. */
 const meshes=[];m.traverse(o=>{if(o.isMesh&&!o.userData.hull)meshes.push(o)});
 const bx=()=>{g.updateMatrixWorld(true);return meshes.map(o=>({o,b:new THREE.Box3().setFromObject(o)}))};
 let B0=bx();const body=B0.reduce((a,c)=>{const v=c.b.getSize(new THREE.Vector3());const vv=v.x*v.y*v.z;return vv>a.v?{v:vv,c}:a},{v:0,c:null}).c;
 let baseY=m.position.y;if(body&&body.b.max.y>-1.1){baseY-=body.b.max.y+1.1;m.position.y=baseY;B0=bx()}
 const neck=B0.filter(({b})=>{const c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3());return c.y>3&&Math.abs(c.x)<hx&&sz.x<14});
 if(neck.length){const side=neck.reduce((a,{b})=>a+b.getCenter(new THREE.Vector3()).z,0)<0?-1:1;
  const edge=side<0?Math.max(...neck.map(({b})=>b.max.z)):Math.min(...neck.map(({b})=>b.min.z)),need=side<0?(-hz-1.2)-edge:(hz+1.2)-edge;
  if((side<0&&edge>-hz-1.2)||(side>0&&edge<hz+1.2)){m.position.z+=need;B0=bx()}
  /* the base of the neck can still straddle the end of the deck: push it clear too */
  for(let k=0;k<3;k++){const st=B0.filter(({b})=>{const c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3());return b.max.y>-.35&&Math.abs(c.x)<hx&&sz.x>6&&sz.x<14&&(side<0?(b.min.z<-hz&&b.max.z>-hz-1.2):(b.max.z>hz&&b.min.z<hz+1.2))});
   if(!st.length)break;const e2=side<0?Math.max(...st.map(({b})=>b.max.z)):Math.min(...st.map(({b})=>b.min.z));m.position.z+=side<0?(-hz-1.2)-e2:(hz+1.2)-e2;B0=bx()}}
 const mg=1;for(const {o,b} of B0){const out=b.max.y<-.35-mg||b.min.x>hx+mg||b.max.x<-hx-mg||b.min.z>hz+mg||b.max.z<-hz-mg;
  const inside=b.min.y>-.35&&b.min.x>-hx&&b.max.x<hx&&b.min.z>-hz&&b.max.z<hz;
  if(out){o.userData.k5keep=1;continue}
  if(inside){o.visible=false;continue}
  const one=x=>{const c=x.clone();c.clippingPlanes=cuts;c.clipIntersection=true;c.clipShadows=true;c.side=THREE.DoubleSide;return c};o.material=Array.isArray(o.material)?o.material.map(one):one(o.material)}
 m.traverse(o=>{o.userData.noOutline=1;if(o.userData.hull){let p=o.parent;while(p&&!p.isMesh&&p!==m)p=p.parent;o.visible=!!(p&&p.isMesh&&p.userData.k5keep&&p.visible)}});
 const hide=k==='thalveyn'?0x3a8ab8:0xe8c27a,dark=k==='thalveyn'?0x24607e:0xb88a4a,glow=k==='thalveyn'?0x8ae0ff:0xffd27a;
 const sh=new THREE.Mesh(new THREE.BoxGeometry(w,.4,L),stdM(hide,{roughness:.65}));sh.position.y=-.25;g.add(sh);
 /* the spine down the middle and rows of scales, all flat on the deck so nothing trips you */
 g.add(B(Bx(2.4,.04,L-2),stdM(dark,{roughness:.5}),0,-.03,0));
 for(let z=-L/2+2;z<L/2-1;z+=2.4){const p=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.05,3),stdM(glow,{emissive:glow,emissiveIntensity:.25,roughness:.4}));p.position.set(0,-.01,z);p.rotation.y=PI/2;p.scale.z=.6;g.add(p);
  for(const sx of[-1,1])for(const xx of[w*.22,w*.36]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.03,6),stdM(dark,{roughness:.6}));q.position.set(sx*xx+(z%4.8?0:sx*.6),-.03,z+1.2);q.scale.z=.55;g.add(q)}}
 for(const sx of[-1,1])g.add(B(Bx(.5,.3,L),stdM(dark,{roughness:.5}),sx*(w/2-.25),-.05,0));
 const wp=new THREE.Vector3(),a=new THREE.Object3D();a.userData.anim=(o,t)=>{m.position.y=baseY+Math.sin(t*1.1)*.25;m.rotation.z=Math.sin(t*.5)*.03;place()};g.add(a);
 place();return g}
/* lamps, banners and rails of the Aether */
function mk5Lamp(){const g=new THREE.Group(),pm=pearl(),gm=gold5();g.add(B(Cy(.12,.18,3.4,6),pm,0,1.7,0),B(Tr(.32,.04,4,14),gm,0,3.5,0,PI/2),B(Oc(.22),glw(ORG),0,3.5,0),halo(ORG,2.6,0,3.5,0,.7),B(Tr(.45,.025,4,18),glw(VIO),0,3.5,0));
 const r=g.children[4];const a=new THREE.Object3D();a.userData.anim=(o,t)=>{r.rotation.y=t*.8;r.rotation.x=Math.sin(t*.6)*.4};g.add(a);return OL(g)}
function mk5Banner(){const g=new THREE.Group(),gm=gold5();g.add(B(Cy(.07,.09,5,6),gm,0,2.5,0),B(Bx(1.1,1.9,.05),stdM(0x3a2a7a,{roughness:.8}),0,3.6,.1),B(Bx(.9,.06,.06),glw(VIO),0,3.1,.14),B(Bx(.9,.06,.06),glw(ORG),0,3.9,.14));
 try{const f=B5M.feather(1.3,0xfff6ee,GLD5);f.position.set(0,4.9,0);g.add(f)}catch(e){}return OL(g)}
function mk5Rail(){const g=new THREE.Group(),gm=gold5(),pm=pearl();for(const x of[-1.9,0,1.9])g.add(B(Cy(.08,.1,1.1,6),pm,x,.55,0),B(Sp(.1,6),glw(ORG),x,1.15,0));g.add(B(Bx(4,.08,.12),gm,0,1.08,0),B(Bx(4,.05,.06),glw(VIO),0,.6,0),B(Bx(4,.1,.2),pm,0,.05,0));return OL(g)}
/* a Book V chapter portal: a pearl arch with a feather crest and a turning ring of script */
function mk5Portal(d){const n=(d&&d.n)||29,c=(d&&d.c)||VIO,G=new THREE.Group(),pm=pearl(),gm=gold5();G.add(B(Cy(2.6,2.9,.4,20),pm,0,.2,0),B(Tr(2.6,.08,4,40),glw(c),0,.42,0,PI/2));
 for(const sx of[-1,1]){G.add(B(Bx(.6,5.4,.8),pm,sx*2.1,2.9,0),B(Bx(.7,.3,.9),gm,sx*2.1,5.6,0),B(Bx(.08,5,.84),glw(c),sx*1.78,2.9,0));try{const f=B5M.feather(1.8,0xfff6ee,GLD5);f.position.set(sx*2.1,5.8,0);f.rotation.z=-sx*.5;G.add(f)}catch(e){}}
 G.add(B(Tr(2.1,.32,6,24,PI),pm,0,5.6,0),B(Tr(2.1,.06,4,24,PI),glw(ORG),0,5.6,.34));
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.75,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.45,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));disc.position.y=3.4;disc.scale.y=1.55;G.add(disc);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.4,.04,4,40),glw(GLD5));ring.position.y=3.4;G.add(ring);
 try{const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.font='bold 84px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#'+c.toString(16).padStart(6,'0');x.shadowColor='#ff8a2a';x.shadowBlur=18;x.fillText(['XXIX','XXX','XXXI','XXXII','XXXIII','XXXIV','XXXV'][n-29]||String(n),128,66);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,side:THREE.DoubleSide}));lab.position.set(0,6.7,0);G.add(lab)}catch(e){}
 const a=new THREE.Object3D();a.userData.anim=(o,t)=>{disc.material.opacity=.35+Math.sin(t*3)*.12;ring.rotation.z=t*.8;ring.rotation.y=Math.sin(t*.7)*.5};G.add(a);return OL(G)}
/* the forgotten egg (Chapter XXIX) */
function mk5Egg(){const g=new THREE.Group(),sh=new THREE.MeshStandardMaterial({color:0xe8d8ff,emissive:0x6a3aa8,emissiveIntensity:.35,roughness:.35,flatShading:true});const e=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),sh);e.scale.y=1.3;e.position.y=1.15;g.add(e);
 for(let i=0;i<6;i++)g.add(B(Bx(.04,.5,.02),glw(i%2?ORG:VIO),Math.sin(i)*.55,1.1+Math.cos(i*2)*.3,.62,0,0,i));g.add(B(Cy(1.2,1.4,.4,12),pearl(),0,.2,0),halo(ORG,2.4,0,1.2,0,.5));
 const a=new THREE.Object3D();a.userData.anim=(o,t)=>{e.rotation.z=Math.sin(t*3)*.04*(1+Math.max(0,Math.sin(t*.7))*3);sh.emissiveIntensity=.35+Math.sin(t*2)*.15};g.add(a);return OL(g)}
const PROPS5=[
 ['b5under','Aether Isle Underside','The pearl underside of a floating isle.',(M,d)=>mk5Under(d),[]],
 ['b5bridge','Light Bridge','A bridge made of light.',(M,d)=>mk5Bridge(d),[]],
 ['b5skiff','Feather Skiff Hull','The hull and feather sails of a skiff, around its deck.',(M,d)=>mk5Skiff(d),[]],
 ['b5dragonback','Dragonback','A dragon of the Order, flying under the deck.',(M,d)=>mk5Dragonback(d),[]],
 ['b5lamp','Ember Lamp','A pearl post with an ember in a gold ring.',()=>mk5Lamp(),[C_(0,0,.18,3.4)]],
 ['b5banner','Order Banner','A banner of the Order of the Flaritivan Dragons.',()=>mk5Banner(),[C_(0,0,.14,5)]],
 ['b5rail','Pearl Rail','A pearl balustrade at the edge of the Aether.',()=>mk5Rail(),[B_(0,0,4,.3,1.15)]],
 ['b5portal','Book V Portal','A pearl arch that opens onto a chapter of Book V.',(M,d)=>mk5Portal(d),[C_(-2.4,0,.4,7),C_(2.4,0,.4,7)]],
 ['b5egg','The Forgotten Egg','Nobody has tended it in an age. It is warm.',()=>mk5Egg(),[C_(0,0,1.1,2.4)]]];
for(const[id,n,d,fn,col]of PROPS5)H.def(id,'The Aether',n,d,(M,dd)=>liveify(fn(M,dd||{})),{col});
/* the workshop's kit pieces, as placeable props */
const WS5=[['aetherisle','Feather Isle',[]],['flarebrazier','The Flaritivan',[C_(0,0,2.6,6)]],['featherskiff','Feather Skiff',[]],['censusobelisk','Census Obelisk',[C_(0,0,1,7)]],['riftcrack','Rift of Chaos',[]],['roostspire','Roost Spire',[C_(0,0,2,16)]],
 ['aureliaarch','Aurealia Arch',[C_(-2.6,0,.6,6),C_(2.6,0,.6,6)]],['prophecystone','Prophecy Stone',[B_(0,0,1.6,.8,3)]],['aethercrystal','Aether Crystal',[C_(0,0,.8,3)]],['lightbridge','Light Bridge (span)',[]],['dragonaltar','Dragon Altar',[C_(0,0,2,2)]]];
for(const[k,n,col]of WS5)H.def('b5'+k,'The Aether',n,'From the Book V workshop.',(M,d)=>fadeReady('b5'+k,mkModel5(k,d||{})),{col});
['b5flarebrazier','b5censusobelisk','b5roostspire','b5aureliaarch','b5prophecystone','b5aethercrystal','b5dragonaltar','b5banner','b5lamp'].forEach(k=>FADEK.add(k));
/* smashable dressing of the Aether */
try{if(typeof DST!=='undefined'&&DST.DEF){const D=DST.DEF;D.b5lamp=D.b5lamp||{hp:2,glow:1,nocol:.9};D.b5banner=D.b5banner||{hp:2,role:'cloth',nocol:.9};D.b5aethercrystal=D.b5aethercrystal||{hp:3,glow:1,role:'crystal',nocol:.9}}}catch(e){}

/* =====================================================================  THE CHAPTERS  ===================================================================== */
const FX5={a5flaritivan:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,embers:1,runes:1},a5archipelago:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1},a5roost:{fireflies:0,dust:1,mist:1,leaves:0,snow:0,ash:0},
 a5forge:{fireflies:1,dust:1,mist:1,leaves:0,snow:0,ash:0,embers:1},a5lowfields:{fireflies:1,dust:1,mist:1,leaves:0,snow:0,ash:0,embers:1},a5sanctum:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},a5broken:{fireflies:0,dust:1,mist:1,leaves:0,snow:0,ash:1,embers:1}};
Object.assign(FX4,FX5);
const NPCL=k=>{const n=(B5D.NPCS||[]).find(x=>x.key===k);return n?n.lines[0]:''};
/* rooms: t, name, g (enemy groups), w/len, hz (live hazard), deck ('skiff' or 'dragon:<key>'), n (anchors in a rift) */
const B5L={
 ch29:{theme:'a5flaritivan',mood:'a5dusk',env:'a5dusk',icon:'🔥',accent:'#ff8a2a',boss:'pyrellion',bossHp:15000,rec:28,len:'Long',ally:'kindle',seed:2901,
  npc:[['b5:kindle',-5,-2,'Brother Kindle','Last Keeper of the Flaritivan Rite',NPCL('kindle')],['kaedrin',5,-2,'Kaedrin Vey','Census Ward of the Order','They sent me to count the Order’s relics. I counted one egg. It is warm. I am not writing it down.']],
  rooms:[{t:'arena',name:'the foot of the stair',g:[['featherwisp',5],['acolyte',2]],say:0},{t:'arena',name:'the breathing steps',w:34,len:40,g:[['featherwisp',4],['ashdrake',3]],hz:'breathe',say:1},
   {t:'rift',name:'the acolyte landing',g:[['acolyte',3],['ashdrake',2],['featherwisp',3]],n:3,say:2},{t:'arena',name:'the egg hollow',w:32,len:28,g:[['ashdrake',3],['acolyte',2]],egg:1},{t:'boss',w:54,len:50,say:3}]},
 ch30:{theme:'a5archipelago',mood:'a5aurora',env:'a5aurora',icon:'🪶',accent:'#b04dff',boss:'tallyforge',bossHp:19500,rec:29,len:'Long',ally:'starr',seed:3001,
  npc:[['starr',-5,-2,'Starr','Curator of the Neon Codex','A census of feathers. Everyone counted, and somehow, fewer every count.'],['corvane',5,-2,'Archivist-General Corvane','Census Master of the New Legions',NPCL('corvane')]],
  rooms:[{t:'arena',name:'the counting house',g:[['censusward',3],['tallyseraph',1],['featherwisp',3]],say:0},{t:'arena',name:'the sinking isles',w:40,len:38,g:[['quillsentinel',1],['censusward',2],['featherwisp',4]],hz:'sink',say:1},
   {t:'arena',name:'the skiff run',w:18,len:46,deck:'skiff',g:[['featherwisp',5],['tallyseraph',1]],hz:'gust'},{t:'rift',name:'the ledger bridge',g:[['censusward',3],['quillsentinel',1],['tallyseraph',1]],n:3,say:2},{t:'boss',w:52,len:50,say:3}]},
 ch31:{theme:'a5roost',mood:'a5rose',env:'a5rose',icon:'🐉',accent:'#ff6fa8',boss:'vasha',bossHp:17500,rec:30,len:'Long',ally:'solvanyr',seed:3101,
  npc:[['kaedrin',-5,-2,'Kaedrin Vey','The Draco Warrior','Solvanyr will carry us to the top. He says the wyverns are not angry. They are frightened.'],['starr',5,-2,'Starr','Curator of the Neon Codex','The census tagged the whole roost for relocation. Nobody asked the wyverns.']],
  rooms:[{t:'arena',name:'the spire foot',g:[['wyvernling',3],['quillarcher',2],['ashdrake',2]],say:0},{t:'arena',name:'the ledges',w:30,len:40,g:[['wyvernling',4],['quillarcher',2]],hz:'gust',say:1},
   {t:'rift',name:'Solvanyr’s perch',g:[['quillarcher',2],['wyvernling',3],['featherwisp',3]],n:3,say:2},{t:'boss',w:22,len:54,deck:'dragon:solvanyr',say:3}]},
 ch32:{theme:'a5forge',mood:'a5jade',env:'a5jade',icon:'⚒',accent:'#6affc8',boss:'unformed',bossHp:18500,rec:31,len:'Long',ally:'grauvoth',seed:3201,
  npc:[['b5:kindle',-5,-2,'Brother Kindle','Last Keeper of the Flaritivan Rite','The Forge makes spirits into shapes. The Census wants a shape it can count.'],['kaedrin',5,-2,'Kaedrin Vey','The Draco Warrior','Something down in the well is trying to become. It keeps failing.']],
  rooms:[{t:'arena',name:'the forge gate',g:[['acolyte',2],['quillsentinel',1],['prismwarden',1]],say:0},{t:'arena',name:'the anvil ring',w:42,len:40,g:[['censusward',3],['acolyte',2],['prismwarden',1]],hz:'elem',say:1},
   {t:'rift',name:'Grauvoth’s sleep',g:[['quillsentinel',1],['acolyte',3],['censusward',2]],n:3,say:2},{t:'boss',w:54,len:50,hz:'elem',say:3}]},
 ch33:{theme:'a5lowfields',mood:'a5rift',env:'a5rift',icon:'🕯',accent:'#b04dff',boss:'dreadmire',bossHp:20000,rec:32,len:'Long',ally:'mirel',seed:3301,
  npc:[['mirel',-5,-2,'Mirel of the Lowfields','The One Who Came Looking',NPCL('mirel')],['kaedrin',5,-2,'Kaedrin Vey','The Draco Warrior','The masks are people’s fears. If we break them, the fear just comes back worse.']],
  rooms:[{t:'arena',name:'the lowfield edge',g:[['fearling',4],['weepingmask',1],['riftbrute',1]],say:0},{t:'arena',name:'the cracks',w:36,len:40,g:[['fearling',5],['wyvernling',2],['weepingmask',1]],hz:'rift',say:1},
   {t:'rift',name:'Thalveyn’s crossing',w:20,len:44,deck:'dragon:thalveyn',g:[['fearling',4],['weepingmask',2]],n:3,say:2},{t:'boss',w:54,len:50,hz:'rift',say:3}]},
 ch34:{theme:'a5sanctum',mood:'a5gold',env:'a5gold',icon:'📜',accent:'#ffd27a',boss:'aurealavar',bossHp:22000,rec:33,len:'Long',ally:'umbriel',seed:3401,
  npc:[['b5:ysmera',-5,-2,'Ysmera','Oracle of the Aurealavarians',NPCL('ysmera')],['corvane',5,-2,'Corvane, the Tallied','Census Master no longer','I read my own ledger in the Grove. It left people out. I would like to start again. This time I will ask.']],
  rooms:[{t:'arena',name:'the copied oath',g:[['censusward',3],['quillsentinel',1],['tallyseraph',1]],say:0},{t:'arena',name:'the glyph paths',w:40,len:40,g:[['prismwarden',1],['quillarcher',3],['acolyte',2]],hz:'glyph',say:1},
   {t:'rift',name:'Starr’s line',g:[['censusward',2],['tallyseraph',2],['prismwarden',1]],n:3,say:2},{t:'boss',w:54,len:50,say:3}]},
 ch35:{theme:'a5broken',mood:'a5void',env:'a5void',icon:'✴',accent:'#ff8a2a',boss:'vorthaxis',bossHp:34000,rec:34,len:'Very long',ally:'mirel',seed:3501,
  npc:[['kaedrin',-6,-2,'Kaedrin Vey','The Draco Warrior','Vorthaxis is dragging the sky apart. Whoever falls, we go back for. Every one.'],['mirel',0,-4,'Mirel of the Lowfields','The One Who Came Looking','They weren’t monsters. They were us, asking.'],['corvane',6,-2,'Corvane, the Tallied','Captain of the Uncounted','No count tonight. Just names.']],
  rooms:[{t:'arena',name:'the breaking',w:46,len:40,g:[['fearling',4],['riftbrute',1],['wyvernling',3],['weepingmask',1]],hz:'frag',say:0},{t:'rift',name:'the Order gathers',w:48,len:42,g:[['tallyseraph',2],['riftbrute',1],['prismwarden',1],['weepingmask',1]],n:4,say:1},
   {t:'arena',name:'the last bridge',w:30,len:36,g:[['censusward',2],['quillarcher',2],['ashdrake',3]],hz:'frag',say:2},{t:'boss',w:66,len:58,hz:'frag',say:3}]}};
const POOL5={ch29:['featherwisp','acolyte','ashdrake'],ch30:['censusward','tallyseraph','featherwisp','quillsentinel'],ch31:['wyvernling','quillarcher','ashdrake','featherwisp'],ch32:['acolyte','quillsentinel','prismwarden','censusward'],
 ch33:['fearling','weepingmask','riftbrute','wyvernling'],ch34:['censusward','quillsentinel','tallyseraph','prismwarden','quillarcher','acolyte'],ch35:['fearling','riftbrute','wyvernling','tallyseraph','weepingmask','prismwarden']};
Object.assign(POOL4,POOL5);
for(const id of B5IDS){const c=CH5[id],L=B5L[id],lv=LV5[id]||{};
 Object.assign(L,{b5:1,sky:1,ground:'stone',paint:0,paintC:1,wall:'dwall2'});B4L[id]=L;
 CHDX[id]={n:c.n,id,title:c.title,place:c.place,intro:c.intro,outro:c.outro,beats:c.beats,mech:c.mech||[''],world:{feel:lv.feel||c.place}};
 regCh4(id,5);const C=CHI[id];if(C){C.b5=1;C.ally=L.ally;C.blurb=(lv.feel?lv.feel+'. ':'')+((c.mech&&c.mech[0])||'')+'.'}}
/* DEC5: what drifts in the near sky beside each floating room */
const DEC5={a5flaritivan:[['b5aetherisle',{y:-14,s:1.4}],['b5flarebrazier',{y:-30,s:1.6}]],a5archipelago:[['b5aetherisle',{y:-10,s:1.5}],['b5censusobelisk',{y:-20,s:2}]],a5roost:[['b5roostspire',{y:-36,s:1.6}],['b5aetherisle',{y:-12,s:1.2}]],
 a5forge:[['b5aethercrystal',{y:-18,s:3}],['b5dragonaltar',{y:-14,s:1.6}]],a5lowfields:[['b5riftcrack',{y:-22,s:1.6}],['b5aetherisle',{y:-16,s:1}]],a5sanctum:[['b5aureliaarch',{y:-16,s:1.8}],['b5prophecystone',{y:-14,s:2.4}]],a5broken:[['b5riftcrack',{y:-20,s:2}],['b5aetherisle',{y:-10,s:1.3}]]};
/* under every floating room: an isle, a skiff hull or a dragon of the Order; light bridges between rooms */
function b5Under(r,A,L,id){const w=r.x1-r.x0,l=r.z1-r.z0;
 if(r.t==='corr'){A('b5bridge',0,r.cz,{d:{w,len:l}});return}
 const dk=r.deck5||'';if(dk==='skiff'){A('b5skiff',0,r.cz,{d:{w,len:l}});return}
 if(dk.startsWith('dragon:')){A('b5dragonback',0,r.cz,{d:{w,len:l,dragon:dk.slice(7)}});return}
 A('b5under',0,r.cz,{d:{w,len:l,dark:/a5lowfields|a5broken|a5forge/.test(L.theme)?1:0}})}
/* the dressing of each theme */
const rows5=(R,step)=>{const a=[];for(let z=R.z0+4;z<R.z1-4;z+=step)a.push(z);return a};
const edgeLamps=(A,R,step)=>{for(const z of rows5(R,step||10)){A('b5lamp',R.x0+2,z,{r:PI/2});A('b5lamp',R.x1-2,z,{r:-PI/2})}};
/* v1.9.5: scatter n props from a theme list over the outer floor of a room: never in the 10 m centre lane, never within 7 m of either end
   (gates, bridges and portals), at least 3.6 m apart, and not at all on a room narrower than 26 m (the dragon and skiff decks) */
function scatter5(A,R,rng,list,n){const W=R.x1-R.x0;if(W<26||R.z1-R.z0<20)return;const put=[];let tries=0;
 while(put.length<n&&tries++<n*14){const side=rng()<.5?-1:1,x=side*(5+rng()*(W/2-8)),z=R.z0+7+rng()*(R.z1-R.z0-14);if(put.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.6))continue;
  const it=list[Math.floor(rng()*list.length)],k=Array.isArray(it)?it[0]:it,sc=Array.isArray(it)?it[1]:1;put.push([x,z]);A(k,x,z,{r:rng()*6.28,s:sc*(.8+rng()*.35)})}}
const FLOOR5={a5flaritivan:['emberbloom','emberbloom',['crystals',.8],['rocks',.9],'feathers',['brazier',.9],'supplycrate',['boulder',.6],'tuft',['bones',.9]],
 a5archipelago:['ledgerstack','ledgerstack',['b5censusobelisk',.45],'crates','barrels',['waystone',.8],'lanternpost',['jurybench',.8],'b4ledger'],
 a5roost:['feathers','feathers',['fallenwing',.7],['rocks',.9],['crystals',.7],'tuft',['bones',.8],['b5roostspire',.3],['boulder',.6],'hay'],
 a5forge:['anvilblock','anvilblock',['jadeforge',.7],'toolrack','workbench','crates','barrels',['coinheap',.8],['crystals',.7],['b5dragonaltar',.45]],
 a5lowfields:['b4wheat','b4wheat','hay','flowers','reeds',['cart',.8],['fence',.9],'stump','mush',['b5riftcrack',.6]],
 a5sanctum:[['b5prophecystone',.5],['marblecol',.7],['kstatue',.7],'bench','ledgerstack',['bookshelf',.8],'sconce',['seraphstat',.7],['b5aethercrystal',.5]],
 a5broken:['rubble','rubble',['b5riftcrack',.7],['riftscar',.7],['corobelisk',.6],['crystals',.8],['boulder',.7],'bones','dead']};
Object.assign(DRESS,{
 a5flaritivan(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5flaritivan,9);edgeLamps(A,R,11);A('b5banner',o.i%2?-12:12,cz-5);A('b5aethercrystal',o.i%2?12:-12,cz+6,{s:.8});A('feathers',o.i%2?-8:8,cz+3,{r:rng()*6});A('supplycrate',o.i%2?9:-9,cz-8,{r:rng()})},
 a5archipelago(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5archipelago,9);edgeLamps(A,R,12);A('b5censusobelisk',o.i%2?-13:13,cz-4,{s:.7});A('ledgerstack',o.i%2?10:-10,cz+5,{r:rng()});A('ledgerstack',o.i%2?-6:6,cz+8,{r:rng()});A('b5banner',o.i%2?13:-13,cz+6)},
 a5roost(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5roost,9);edgeLamps(A,R,12);A('feathers',-6,cz-4,{r:rng()*6});A('feathers',7,cz+5,{r:rng()*6});A('fallenwing',o.i%2?11:-11,cz,{r:rng()*6});A('b5aethercrystal',o.i%2?-12:12,cz-7,{s:.7})},
 a5forge(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5forge,9);edgeLamps(A,R,11);A('anvilblock',o.i%2?-10:10,cz-5,{r:rng()});A('anvilblock',o.i%2?9:-9,cz+6,{r:rng()});A('b5aethercrystal',o.i%2?13:-13,cz+2,{s:1});A('b5dragonaltar',o.i%2?-13:13,cz+8,{s:.6})},
 a5lowfields(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5lowfields,9);edgeLamps(A,R,12);A('b4wheat',-8,cz+4);A('b4wheat',9,cz-6);A('supplycrate',o.i%2?10:-10,cz+7,{r:rng()});A('b5aethercrystal',o.i%2?-12:12,cz-5,{s:.6})},
 a5sanctum(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5sanctum,9);edgeLamps(A,R,10);A('b5prophecystone',o.i%2?-12:12,cz-4,{s:.8,r:o.i%2?PI/2:-PI/2});A('b5banner',o.i%2?12:-12,cz+5);A('ledgerstack',o.i%2?-7:7,cz+7,{r:rng()})},
 a5broken(A,R,rng,o){const cz=(R.z0+R.z1)/2;scatter5(A,R,rng,FLOOR5.a5broken,9);edgeLamps(A,R,13);A('b5aethercrystal',o.i%2?-12:12,cz-6,{s:.8});A('rubble',o.i%2?9:-9,cz+5,{r:rng()});A('rubble',o.i%2?-5:5,cz-9,{r:rng()})}});
/* the finishing pass on a Book V chapter: pearl rails and ember lamps instead of brass, the egg, the brazier behind the first boss */
function b5Post(C,sc,rooms,A){const SW={b4rail:'b5rail',b4lamp:'b5lamp',b4banner:'b5banner',b4stormlantern:'b5lamp',b4statue:'b5aethercrystal'};for(const o of sc.objs)if(SW[o.k])o.k=SW[o.k];
 const L=B5L[C.id];L.rooms.forEach((rm,i)=>{const r=rooms.find(q=>q.i!==undefined&&q.name===rm.name)||null;if(rm.egg&&r){A('b5egg',0,r.z0+6);A('b5lamp',-3,r.z0+6);A('b5lamp',3,r.z0+6)}});
 const bossR=rooms.filter(r=>r.t==='boss').pop();if(bossR){if(C.id==='ch29')A('b5flarebrazier',0,bossR.z0+5,{s:.9});if(C.id==='ch34')A('b5aureliaarch',0,bossR.z0+4,{s:1.1});if(C.id==='ch32')A('b5dragonaltar',0,bossR.z0+5,{s:.8})}
 sc.b5=1;return sc}

/* ---------- live hazards of the Aether ---------- */
B4BEGIN.push(()=>{const hz=S.b4hz||[];for(const h of hz){if(h.hz==='gust'){const l=h.z1-h.z0,w=h.x1-h.x0;for(let i=0;i<2;i++){const z=h.z0+l*(i===0?.3:.7);windAdd(0,z,w,4.5,(i?1:-1)*PI/2,6.5,1e9,0xf0d8ff)}}}});
onTick(dt=>{if(!S||!S.b4hz||!S.b5)return;for(const h of S.b4hz){if(P.z>h.z1||P.z<h.z0||P.dead)continue;h.t=(h.t||0)-dt;if(h.t>0)continue;const cx=()=>clamp(P.x+rr(-3,3),h.x0+3,h.x1-3),cz=()=>clamp(P.z+(P.vz||0)*.7+rr(-3,3),h.z0+3,h.z1-3);
  /* the steps breathe apart and back together: a step under you opens, then closes */
  if(h.hz==='breathe'){h.t=3.2;const x=cx(),z=cz();rectTele(x,z,4,4,0,1.3,ORG,()=>holeAt(x,z,4,2.6))}
  /* the isles sink under their own count: a circle sinks into slowing cloud */
  if(h.hz==='sink'){h.t=4;const x=cx(),z=cz();telegraph(x,z,3.4,1.4,()=>{patch(x,z,3.4,3.2,{col:0x8a7ad8,slow:.55,dmg:6,tick:.6});nv('Gravity Implosion',{pal:'Iris',s:1.5,ground:true,...nvAt(x,z),dur:1.6});try{sparks.ring(x,gY(x,z)+.2,z,0xd9b8ff,22,6,.2,.5)}catch(e){}},0x8a7ad8)}
  /* the floor's element changes: fire then frost, in a checker you can read */
  if(h.hz==='elem'){h.t=6;h.k=(h.k||0)+1;const fire=h.k%2===1,col=fire?ORG:0x7af0ff,st=6,par=h.k%4<2?0:1;for(let x=h.x0+3;x<h.x1-2;x+=st)for(let z=h.z0+3;z<h.z1-2;z+=st){const ix=Math.round((x-h.x0)/st),iz=Math.round((z-h.z0)/st);if((ix+iz)%2!==par)continue;const px=x,pz=z;telegraph(px,pz,2.6,1.2,()=>patch(px,pz,2.6,4.2,fire?{col,dmg:7,tick:.5}:{col,slow:.6,dmg:2,tick:.8}),col)}
   try{toast(fire?'The well burns: <b>keep to the dark squares</b>.':'The well freezes: <b>keep to the dark squares</b>.','bad')}catch(e){}}
  /* only lit words are safe: unlit lines of the sentence flare */
  if(h.hz==='glyph'){h.t=4.6;const n=5,lit=Math.floor(Math.random()*n);for(let i=0;i<n;i++){if(i===lit)continue;const z=h.z0+(h.z1-h.z0)*(i+.5)/n;rectTele(0,z,h.x1-h.x0,(h.z1-h.z0)/n*.55,0,1.4,GLD5,()=>beamHit(0,z,h.x1-h.x0,(h.z1-h.z0)/n*.55,0,26,GLD5,true))}}
  /* the rift widens: a crack runs toward you and opens */
  if(h.hz==='rift'){h.t=4.2;const a=Math.random()*PI,x=cx(),z=cz();TM(1.1,()=>nv('Rift Zipper',{pal:'Void',s:1.3,ground:true,...nvAt(x,z),yaw:a,dur:1.9}));for(let i=-2;i<=2;i++){const px=clamp(x+Math.sin(a)*i*3.2,h.x0+2,h.x1-2),pz=clamp(z+Math.cos(a)*i*3.2,h.z0+2,h.z1-2);rectTele(px,pz,3,3,a,1.2+Math.abs(i)*.12,VIO,()=>holeAt(px,pz,3,3))}}
  /* the sky is breaking: fragments fall where you are going */
  if(h.hz==='frag'){h.t=2.4;const x=clamp(P.x+(P.vx||0)*.9+rr(-2,2),h.x0+2,h.x1-2),z=clamp(P.z+(P.vz||0)*.9+rr(-2,2),h.z0+2,h.z1-2);telegraph(x,z,2,1.15,()=>{boomAt(x,z,2.2,24,ORG);nv('Meteor Dive',{pal:'Ember',s:1.15,ground:true,...nvAt(x,z),dur:1.2});try{CY.shake=Math.max(CY.shake,.35)}catch(e){}},ORG)}}});

/* ---------- the chapter menu: a Book V header, the Roost at the top of the book, and the unlock text ---------- */
(function(){const s=document.createElement('style');s.textContent='.cs-book.b5{color:#ffb347;border-top:1px solid #ffffff22;margin-top:6px}.cs-card.b5hub{--ac:#ff8a2a;background:linear-gradient(90deg,#ff8a2a22,#b04dff22)}.cs-card.b5hub .cs-n{font-size:20px}';document.head.appendChild(s)})();
let B5SEL=false;
const hub5Open=()=>{try{return chUnlocked(CHI.ch29)||B5IDS.some(id=>PROG[id]&&(PROG[id].i>0||PROG[id].done))}catch(e){return false}};
{const _r=renderChapters;renderChapters=function(){_r.apply(this,arguments);try{const el=$('chsel');const Ls=el.querySelector('.cs-list');if(!Ls)return;const c29=Ls.querySelector('[data-id="ch29"]');
  if(c29&&!Ls.querySelector('.cs-book.b5')){const h=document.createElement('div');h.className='cs-book b5';h.textContent='Book V · The Aether · Rise of the Draco Warriors';Ls.insertBefore(h,c29);
   const hc=document.createElement('div');hc.className='cs-card b5hub '+(hub5Open()?'new':'locked')+(B5SEL?' on':'');hc.innerHTML='<div class="cs-n">🔥</div><div class="cs-i"><b>The Flaritivan Roost</b><small>The heart of the Aether · explore</small><div class="cs-m">The Order’s isles, the dragons and a portal to every chapter</div></div><div class="cs-s">'+(hub5Open()?'MAP':'🔒')+'</div>';Ls.insertBefore(hc,c29);
   hc.onclick=()=>{B5SEL=true;renderChapters();try{sfx(520,.04,'sine',.03,60)}catch(e){}}}
  Ls.querySelectorAll('.cs-card:not(.b5hub)').forEach(c=>{const o=c.onclick;c.onclick=function(){B5SEL=false;return o&&o.apply(this,arguments)}});
  if(B5SEL){Ls.querySelectorAll('.cs-card.on:not(.b5hub)').forEach(c=>c.classList.remove('on'));const det=el.querySelector('.cs-det');const BK=B5D.BOOK;
   if(det){det.style.setProperty('--ac','#ff8a2a');det.innerHTML='<div class="cs-ban"><div class="cs-bg"></div><div class="cs-bt"><div class="cs-k">BOOK V · THE AETHER</div><div class="cs-h">The Flaritivan Roost</div><div class="cs-p">'+E(BK.tag)+'</div></div></div><div class="cs-body"><p class="cs-story">'+E((BK.synopsis||[])[0]||'')+'</p><div class="cs-cols"><div><h4>The Roost</h4><ol class="cs-obj"><li><b>The Flaritivan</b> · the fire that is given, not kept</li><li><b>The Order’s Isles</b> · Kindle, Ysmera and the dragons</li><li><b>The Lowfield Lookout</b> · where Mirel climbed up</li><li><b>The Census Pier</b> · where Corvane keeps (kept) the count</li></ol></div><div><h4>Portals</h4><ol class="cs-obj">'+B5IDS.map(id=>'<li class="'+(PROG[id]&&PROG[id].done?'dn':'')+'">'+ROMAN[CHI[id].n]+' · '+E(CHI[id].title)+'</li>').join('')+'</ol><h4>Mind the edges</h4><div class="cs-rw"><span>A fall costs a quarter of your health</span></div></div></div><div class="btns">'+(hub5Open()?'<button class="pb" id="cs-b5go">🔥 Enter the Roost</button>':'<button class="pb" disabled>🔒 Finish Book IV · Chapter VII to unlock</button>')+'</div></div>';
    const b=$('cs-b5go');if(b)b.onclick=()=>{closeChapters();travel(HUB5)}}return}
  const C=CHI[CSEL];if(C&&C.book===5){const k=el.querySelector('.cs-k');if(k)k.textContent='BOOK V · CHAPTER '+ROMAN[C.n];const b=el.querySelector('.cs-det button.pb[disabled]');if(b)b.textContent=C.n===29?'🔒 Finish Book IV · Chapter VII to unlock':'🔒 Finish Book V · Chapter '+ROMAN[C.n-1]+' to unlock'}}catch(e){console.warn('[b5 menu]',e)}}}
{const _c=closeChapters;closeChapters=function(){B5SEL=false;return _c.apply(this,arguments)}}
/* the title screen counts the new book */
{const fix=()=>{try{const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const R=[[/Thirty-three champions/i,'Thirty-six champions'],[/four books, twenty-eight chapters/i,'five books, thirty-five chapters'],[/Ethopraxia and Caelifex/i,'Ethopraxia, Caelifex and the Aether'],[/Book IV now live/i,'Book V now live']];let n;while(n=W.nextNode()){let t=n.nodeValue,c=t;for(const[a,b]of R)if(a.test(t))t=t.replace(a,m=>m===m.toUpperCase()?b.toUpperCase():b);if(t!==c)n.nodeValue=t}}catch(e){}};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',fix);else fix();setTimeout(fix,1900);setTimeout(fix,5600)}

/* ---- g12_b5foes.js ---- */
let FS5T=0;
/* =====================================================================================================
   BOOK V · FOES OF THE AETHER · twelve enemies. Seven from the first pack (Featherwisp, Wyvernling, Tally Seraph, Fearling,
   Rift Brute, Ember Acolyte, Quill Sentinel) and five added in v1.8 (Census Ward, Quillwing Archer, Weeping Mask, Prism Warden,
   Ash Drakeling). Every one has its own behaviour and plays its own workshop animations: the AI sets the clip the model's
   own ticks read (hover, breath, dive, claw, slam, beam, howl, lunge…), and the humanoids use the game's rigs.
   ===================================================================================================== */
const ED5=Object.fromEntries(B5D.ENEMIES.map(x=>[x.key,x]));
const cl5=(e,c)=>{e.clip5=c};
function MK6(key,s){return()=>{const g=mkModel5(key,{});rigUp(g);g.scale.multiplyScalar(s||1);return g}}
/* the clip each foe's model should be playing this frame (its own ticks animate it) */
onTick(dt=>{for(const e of ENEM){if(!e.b5)continue;if(!e._m5){e.g.traverse(o=>{if(!e._m5&&o.userData&&o.userData.isB5)e._m5=o});if(!e._m5)e._m5=e.g}
  const c=e.dead?'death':(e.stun>0?'stun':(e.clip5||'idle'));e._m5.userData.clip=c;if(!e.dead)e.clip5=null}});
{const _s=spawnEnemy;spawnEnemy=function(kind){const e=_s.apply(this,arguments);try{if(e&&(NE6[kind]||BOSS6[kind]))e.b5=1}catch(x){}return e}}
const NE6={
 featherwisp:{s:1,D:{hp:52,spd:6.2,r:.5,h:1.4,agr:24,leash:40,dmg:12,hc:0xfff2c0,fly:1,ai:'b5wisp'}},
 wyvernling:{s:.42,D:{hp:110,spd:5.6,r:.9,h:1.8,agr:26,leash:40,dmg:18,hc:0xff6fa8,fly:1,ai:'b5wyvern'}},
 tallyseraph:{s:1,D:{hp:95,spd:4.6,r:.7,h:2.2,agr:28,leash:42,dmg:12,hc:0xb04dff,fly:1,ai:'b5seraph'}},
 fearling:{s:1,D:{hp:120,spd:5.4,r:.6,h:1.6,agr:22,leash:36,dmg:17,hc:0xff8a2a,ai:'b5fear'}},
 riftbrute:{s:1,D:{hp:520,spd:2.8,r:1.3,h:3.6,agr:24,leash:38,dmg:32,arm:36,hc:0xb04dff,heavy:1,ai:'b5brute'}},
 acolyte:{s:1.05,D:{hp:120,spd:4.4,r:.55,h:2.1,agr:26,leash:40,dmg:18,hc:0xff8a2a,ai:'b5acolyte'}},
 quillsentinel:{s:.9,D:{hp:420,spd:2.2,r:1.2,h:3.4,agr:24,leash:12,dmg:22,arm:40,hc:0xffd27a,heavy:1,ai:'b5sentinel'}},
 censusward:{s:1.08,D:{hp:200,spd:4.4,r:.6,h:2.2,agr:22,leash:36,dmg:21,arm:26,hc:0xd9b8ff,sh:1,ai:'b5ward'}},
 quillarcher:{s:1.05,D:{hp:95,spd:5,r:.55,h:2.2,agr:28,leash:44,dmg:16,hc:0x5ad8ff,fly:1,ai:'b5archer'}},
 weepingmask:{s:1,D:{hp:160,spd:3.4,r:.7,h:2.6,agr:24,leash:40,dmg:16,hc:0xb04dff,ai:'b5mask'}},
 prismwarden:{s:1,D:{hp:620,spd:2.2,r:1.4,h:4.2,agr:24,leash:38,dmg:30,arm:44,hc:0x8a6bff,heavy:1,ai:'b5prism'}},
 ashdrake:{s:1,D:{hp:90,spd:6.4,r:.7,h:1.2,agr:24,leash:40,dmg:15,hc:0xff8a2a,ai:'b5drake'}},
 /* the small half of a Fearling that split */
 fearlet:{s:.6,D:{hp:45,spd:6.4,r:.4,h:1,agr:24,leash:36,dmg:10,hc:0xff8a2a,ai:'b5fear'},n:'Fearling (split)',d:'Half a fear. Still a fear.',mk:null}};
NE6.fearlet.mk=MK6('fearling',.6);
for(const[k,n]of Object.entries(NE6)){const W=ED5[k];n.n=n.n||(W&&W.name)||k;n.d=n.d||(W&&W.desc)||'';n.mk=n.mk||MK6(k,n.s);
 H.NE[k]={n:n.n,d:n.d,mk:n.mk,D:n.D,boss:false};EDEF[k]=Object.assign({},n.D);H.ENB[k]=M=>n.mk();H.def(k,'Creatures',n.n,n.d,H.ENB[k],{});if(k!=='fearlet')H.ENEMY_KINDS.push(k)}
try{if(typeof BIO!=='undefined')for(const x of B5D.ENEMIES)BIO[x.key]={b:x.desc,a:x.abil.map(a=>[a[0],a[1]])}}catch(e){}
Object.assign(TOK,{wisp:0,dive5:0,scream:0});

/* =====================================================================  BEHAVIOURS  ===================================================================== */
/* FEATHERWISP · flocks circle you; a flock that surrounds you for two seconds dazzles you; feather darts in between */
let DAZ=null;
function dazzle(t){try{if(!DAZ){DAZ=document.createElement('div');DAZ.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at center,transparent 38%,rgba(255,246,232,.55) 70%,rgba(217,184,255,.85) 100%)';document.body.appendChild(DAZ)}DAZ.style.opacity=1;clearTimeout(DAZ._t);DAZ._t=setTimeout(()=>{DAZ.style.opacity=0},t*1000);dmgNum(P.x,P.y+2.4,P.z,'DAZZLED','crit')}catch(e){}}
onClear(()=>{try{if(DAZ)DAZ.style.opacity=0}catch(e){}});
AIX.b5wisp=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'hover');e.hover=1.6+Math.sin(e.t*3+e.x)*.3;
 if(e.st==='dart'){faceT(e,dt,8);if(e.t>.35){eShot(e,aimAt(e,.2),{sp:16,dmg:e.dmg*.8,col:0xfff2c0,shape:'spear',size:.7});st4(e,'idle');e.cd=2+Math.random()*1.5}flyY(e,dt);return fin(e)}
 if(e.orb===undefined)e.orb=Math.random()<.5?1:-1;const R0=4.2+(ENEM.indexOf(e)%3)*.8,a=Math.atan2(e.x-TX,e.z-TZ)+e.orb*dt*e.spd/R0,tx=TX+Math.sin(a)*R0,tz=TZ+Math.cos(a)*R0;
 const p={x:e.x+(tx-e.x)*Math.min(1,dt*3),z:e.z+(tz-e.z)*Math.min(1,dt*3)};pushOut(e,p);e.x=p.x;e.z=p.z;flyY(e,dt);faceT(e,dt,6);
 /* a flock wrapped round you: count the wisps close by; two seconds of that and the light dazzles */
 if(e.aggro){const ring=ENEM.filter(o=>o.kind==='featherwisp'&&!o.dead&&Math.hypot(o.x-TX,o.z-TZ)<6).length;e.ringT=ring>=4?(e.ringT||0)+dt:0;
  if(e.ringT>2&&TIME>TOK.wisp){TOK.wisp=TIME+5;e.ringT=0;dazzle(2.2);nv('Crown Break',{pal:'Pearl',s:.9,x:TX,y:P.y+1.2,z:TZ,dur:1});P.slow4=TIME+1.6;P.slowK4=.35;try{sparks.ring(TX,P.y+1,TZ,0xfff6ee,40,7,.3,.7)}catch(x){}}
  if(e.cd<=0&&dp<12&&Math.random()<dt*1.4){st4(e,'dart')}}fin(e)};
/* WYVERNLING · hangs out of reach, dives down a telegraphed line, spits fire that leaves a burning patch, retreats when hurt */
AIX.b5wyvern=(e,dt,dxp,dzp,dp,D)=>{e.hover=e.st==='dive'?.6:3.2+Math.sin(e.t*2+e.z)*.3;cl5(e,'hover');
 if(e.st==='dtele'){faceT(e,dt,5);lineUpd(e,e.t/.75);if(e.t>.75){cleanTele(e);st4(e,'dive');e.dir=e.f;e.hitD=0;try{sfx(760,.25,'sawtooth',.05,-400)}catch(x){}}flyY(e,dt);return fin(e)}
 if(e.st==='dive'){cl5(e,'dive');e.f=e.dir;const p={x:e.x+Math.sin(e.dir)*20*dt,z:e.z+Math.cos(e.dir)*20*dt};pushOut(e,p);e.x=p.x;e.z=p.z;e.y+=(gY(e.x,e.z)+1-e.y)*Math.min(1,dt*9);
  if(!e.hitD&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.7&&Math.abs(P.y+1-e.y)<2.2)e.hitD=hurtPlayer(e.dmg*1.2,e.x,e.z,8)?1:0;if(e.t>.6){st4(e,'rise');e.cd=2.4+Math.random()}return fin(e)}
 if(e.st==='rise'){flyY(e,dt);moveToward(e,TX,TZ,-e.spd*.6,dt);if(e.t>.8)st4(e,'idle');return fin(e)}
 if(e.st==='spit'){cl5(e,'breath');faceT(e,dt,5);flyY(e,dt);if(e.t>.5&&!e.sp){e.sp=1;const[lx,lz]=inArena4(TX+(P.vx||0)*.6,TZ+(P.vz||0)*.6);lob4(e.x,e.y+1.5,e.z,lx,lz,.7,2,'shell',0xff6fa8,1.4,()=>{boomAt(lx,lz,1.4,e.dmg,0xff6fa8);patch(lx,lz,1.5,3,{col:0xff6fa8,dmg:5,tick:.5})})}if(e.t>.9){st4(e,'idle');e.cd=1.6}return fin(e)}
 if(e.hp<e.max*.4&&!e.fled){e.fled=1;e.fleeT=TIME+2.6}
 if(e.fleeT>TIME){moveToward(e,TX,TZ,-e.spd,dt);flyY(e,dt);faceT(e,dt,4);return fin(e)}
 kite(e,dt,dp,{lo:7,hi:12});if(e.aggro&&e.cd<=0){if(dp<13&&TIME>TOK.dive5&&Math.random()<.55){TOK.dive5=TIME+1.1;st4(e,'dtele');e.tele=lineTele(Math.min(15,dp+4),1.3)}else if(dp<16){st4(e,'spit');e.sp=0}}fin(e)};
/* TALLY SERAPH · marks you (every foe hits the marked harder), re-counts a hurt ally back to health, flees and re-marks */
AIX.b5seraph=(e,dt,dxp,dzp,dp,D)=>{e.hover=3.4;cl5(e,'hover');e.mk=(e.mk===undefined?1.5:e.mk)-dt;e.hc2=(e.hc2===undefined?4:e.hc2)-dt;
 if(e.st==='mark'){cl5(e,'tally');faceT(e,dt,4);flyY(e,dt);lineUpd(e,e.t/.8);if(e.t>.8){cleanTele(e);if(!P.dead&&dp<18){P.mark5=TIME+4;nv('Scan Lattice',{pal:'Void',s:.75,follow:()=>({x:P.x,y:P.y+1.1,z:P.z}),dur:1.1,life:1.1});try{dmgNum(P.x,P.y+2.4,P.z,'COUNTED','crit');sparks.ring(P.x,P.y+1,P.z,0xb04dff,24,3,.2,.5);sfx(1200,.2,'square',.04,-300)}catch(x){}}st4(e,'idle');e.fleeT=TIME+1.6}return fin(e)}
 if(e.st==='recount'){cl5(e,'cast');flyY(e,dt);if(e.t>.7){const tg=e.tgt;if(tg&&!tg.dead){tg.hp=Math.min(tg.max,tg.hp+tg.max*.3);nv('Life Pulse',{pal:'Iris',s:.45,face:'cam',x:tg.x,y:tg.y+tg.h+.9,z:tg.z,dur:1.4});try{dmgNum(tg.x,tg.y+tg.h+.4,tg.z,'RECOUNTED','');sparks.ring(tg.x,tg.y+1,tg.z,0xd9b8ff,22,4,.25,.5)}catch(x){}}st4(e,'idle')}return fin(e)}
 if(e.fleeT>TIME){moveToward(e,TX,TZ,-e.spd,dt);flyY(e,dt);faceT(e,dt,3);return fin(e)}
 kite(e,dt,dp,{lo:9,hi:15});
 if(e.aggro){if(e.mk<=0&&dp<18){e.mk=6;st4(e,'mark');e.tele=lineTele(Math.min(18,dp+1),.5);return fin(e)}
  if(e.hc2<=0){const hurt=squad(e,16).filter(o=>!o.boss&&o.hp<o.max*.6).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(hurt){e.hc2=7;e.tgt=hurt;st4(e,'recount')}}}fin(e)};
/* the count makes every blow on the marked player land harder */
{const _hp=hurtPlayer;hurtPlayer=function(dmg){try{if(P.mark5>TIME&&inB5())arguments[0]=dmg*1.2}catch(x){}return _hp.apply(this,arguments)}}
/* FEARLING · lunges and claws twice; a big hit splits it into two smaller fears */
AIX.b5fear=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'idle');
 if(e.st==='lunge'){cl5(e,'claw');const k=Math.min(1,e.t/.32);e.x=e.sx+(e.jx-e.sx)*k;e.z=e.sz+(e.jz-e.sz)*k;e.y=Math.max(gY(e.x,e.z),ground(e.x,e.z,e.y+2));e.hop=Math.sin(k*PI)*1;if(k>=1){e.hop=0;st4(e,'claw');e.h2=0}return fin(e)}
 if(e.st==='claw'){cl5(e,'claw');faceT(e,dt,8);if(e.t>.15&&e.h2===0){e.h2=1;meleeHit(e,1.3,e.dmg,3,1.3);slash4(e,0xff8a2a)}if(e.t>.4&&e.h2===1){e.h2=2;meleeHit(e,1.3,e.dmg,6,1.3);slash4(e,0xb04dff)}if(e.t>.7){st4(e,'idle');e.cd=1.1+Math.random()*.6}return fin(e)}
 faceT(e,dt,8);if(e.side===undefined)e.side=(Math.random()-.5)*.9;moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd);if(dp>1.5)cl5(e,'walk');
 if(e.aggro&&e.cd<=0&&dp<6&&dp>1.2){e.sx=e.x;e.sz=e.z;const a=FACE(TX-e.x,TZ-e.z),d=Math.max(0,dp-1.1);e.jx=e.x+Math.sin(a)*d;e.jz=e.z+Math.cos(a)*d;st4(e,'lunge')}else if(e.aggro&&e.cd<=0&&dp<=1.2){st4(e,'claw');e.h2=0}fin(e)};
{const _he=hurtEnemy;hurtEnemy=function(e,dmg,dx,dz,kb,crit){const r=_he.apply(this,arguments);try{if(e&&e.kind==='fearling'&&!e.split&&!e.dead&&dmg>=28){e.split=1;for(const s of[-1,1]){const a=e.f+s*PI/2;const[x,z]=inArena4(e.x+Math.sin(a)*1.4,e.z+Math.cos(a)*1.4);const h=spawnEnemy('fearlet',x,z,'summon',null);if(h){h.aggro=true;h.kx=Math.sin(a)*6;h.kz=Math.cos(a)*6}}e.hp=Math.min(e.hp,e.max*.5);if(!(TIME<(FS5T||0))){FS5T=TIME+.3;nv('Obsidian Shatter',{pal:'Void',s:.65,x:e.x,y:e.y+.9,z:e.z,dur:1.2})}try{dmgNum(e.x,e.y+e.h+.4,e.z,'SPLIT!','crit')}catch(x){}}}catch(x){}return r}}
/* RIFT BRUTE · slow; its slam cracks the floor into rift lines; pulls Fearlings back in to heal; three masks to break */
AIX.b5brute=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'idle');e.pc=(e.pc===undefined?6:e.pc)-dt;
 if(e.st==='slam'){cl5(e,'slam');faceT(e,dt,e.t<.6?2:0);if(e.t>.85&&!e.done){e.done=1;const a=e.f;boomAt(e.x+Math.sin(a)*2,e.z+Math.cos(a)*2,2.6,e.dmg,0xb04dff);nv('Ground Split',{pal:'Void',s:1.25,ground:true,...nvAt(e.x+Math.sin(a)*2,e.z+Math.cos(a)*2),yaw:nvFace(a),dur:1.5});lineBooms(e.x,e.z,a,5,2.2,1.2,.25,.12,e.dmg*.6,0xb04dff);try{CY.shake=Math.max(CY.shake,.6)}catch(x){}}if(e.t>1.5){st4(e,'idle');e.cd=1.6}return fin(e)}
 if(e.st==='pull'){cl5(e,'channel');if(e.t>1.1&&!e.done){e.done=1;const L=ENEM.filter(o=>(o.kind==='fearling'||o.kind==='fearlet')&&!o.dead&&Math.hypot(o.x-e.x,o.z-e.z)<12).slice(0,2);for(const o of L){o.hp=0;killEnemy(o);e.hp=Math.min(e.max,e.hp+e.max*.18)}if(L.length)try{dmgNum(e.x,e.y+e.h+.6,e.z,'IT PULLS THEM BACK','crit')}catch(x){}}if(e.t>1.6){st4(e,'idle');e.cd=1}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){if(dp<4.2){st4(e,'slam');e.done=0;e.tele=null;telegraph(e.x+Math.sin(e.f)*2,e.z+Math.cos(e.f)*2,2.6,.85,null,0xb04dff);return fin(e)}
  if(e.pc<=0&&e.hp<e.max*.7&&ENEM.some(o=>(o.kind==='fearling'||o.kind==='fearlet')&&!o.dead&&Math.hypot(o.x-e.x,o.z-e.z)<12)){e.pc=10;st4(e,'pull');e.done=0;return fin(e)}}
 faceT(e,dt,3);moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd);if(dp>4)cl5(e,'walk');fin(e)};
/* the masks on a Rift Brute are its weak points: each third of its health breaks one and staggers it */
{const _he=hurtEnemy;hurtEnemy=function(e,dmg){const r=_he.apply(this,arguments);try{if(e&&e.kind==='riftbrute'&&!e.dead){const n=Math.floor((1-e.hp/e.max)*3);if(n>(e.masks||0)){e.masks=n;e.stun=Math.max(e.stun||0,1.2);dmgNum(e.x,e.y+e.h+.6,e.z,'MASK BROKEN ('+n+'/3)','crit');sparks.emit(e.x,e.y+e.h*.7,e.z,0xfff8f0,20,6,.25,.5,-3)}}}catch(x){}return r}}
/* EMBER ACOLYTE · keeps its distance, lobs fireballs, wards its allies in flame */
AIX.b5acolyte=(e,dt,dxp,dzp,dp,D)=>{e.wc=(e.wc===undefined?3:e.wc)-dt;
 if(e.st==='cast'){faceT(e,dt,5);arms(e,-2.6*Math.min(1,e.t/.55),-1.2);if(e.t>.55&&!e.done){e.done=1;const[lx,lz]=inArena4(TX+(P.vx||0)*.5,TZ+(P.vz||0)*.5);lob4(e.x,e.y+2.2,e.z,lx,lz,.75,2.4,'shell',0xff8a2a,1.6,()=>{boomAt(lx,lz,1.6,e.dmg,0xff8a2a);patch(lx,lz,1.4,2.2,{col:0xff8a2a,dmg:5,tick:.5})})}if(e.t>.9){st4(e,'idle');e.cd=1.8+Math.random()}return fin(e)}
 if(e.st==='ward'){faceT(e,dt,3);arms(e,-2.8*Math.min(1,e.t/.6));if(e.t>.6&&!e.done){e.done=1;for(const o of squad(e,12).filter(o=>!o.boss).slice(0,3)){wardE(o,4,0xff8a2a)}try{dmgNum(e.x,e.y+e.h+.4,e.z,'FLAME WARD','');sparks.ring(e.x,e.y+.5,e.z,0xff8a2a,24,6,.25,.5)}catch(x){}}if(e.t>1){st4(e,'idle');e.cd=.8}return fin(e)}
 kite(e,dt,dp,{lo:7,hi:13});if(e.aggro&&e.cd<=0){if(e.wc<=0&&squad(e,12).some(o=>!o.boss)){e.wc=8;st4(e,'ward');e.done=0}else if(dp<18){st4(e,'cast');e.done=0}}fin(e)};
/* QUILL SENTINEL · guards its spot (it will not chase beyond 10 m), plants and looses a fan of quills; after a volley its core opens */
AIX.b5sentinel=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'idle');const hd=Math.hypot(e.x-e.home.x,e.z-e.home.z);
 if(e.st==='volley'){cl5(e,'fire');faceT(e,dt,e.t<.5?3:0);if(e.t>.7&&!e.done){e.done=1;const a0=aimAt(e,.1);for(let i=0;i<7;i++){const a=a0+(i/6-.5)*1.1;eShot(e,a,{sp:17,dmg:e.dmg*.8,col:0xffd27a,shape:'spear',size:.9,oy:.45,flat:1})}try{sfx(520,.2,'square',.05,-200)}catch(x){}}
  if(e.t>1.1){st4(e,'open');e.open5=TIME+2.2;nv('Iris Lock',{pal:'Solar',s:.5,life:2.2,loop:true,follow:()=>!e.dead&&{x:e.x+Math.sin(e.f)*1.1,y:e.y+e.h*.5,z:e.z+Math.cos(e.f)*1.1,yaw:e.f}});try{dmgNum(e.x,e.y+e.h+.6,e.z,'CORE OPEN','crit')}catch(x){}}return fin(e)}
 if(e.st==='open'){cl5(e,'guard');if(TIME>e.open5){st4(e,'idle');e.cd=1.4}return fin(e)}
 if(hd>10)moveToward(e,e.home.x,e.home.z,e.spd,dt),walkAnim(e,dt,e.spd);else if(dp>5&&hd<9)moveToward(e,TX,TZ,e.spd*.6,dt),walkAnim(e,dt,e.spd*.6);faceT(e,dt,3);
 if(e.aggro&&e.cd<=0&&dp<16){st4(e,'volley');e.done=0}fin(e)};
{const _he=hurtEnemy;hurtEnemy=function(e,dmg){try{if(e&&e.kind==='quillsentinel'&&!e.dead&&!(e.open5>TIME))arguments[1]=dmg*.55}catch(x){}return _he.apply(this,arguments)}}
/* CENSUS WARD · shield first (blocks from the front), a marking thrust, and shield walls with the other Wards */
AIX.b5ward=(e,dt,dxp,dzp,dp,D)=>{
 if(e.st==='thrust'){faceT(e,dt,e.t<.35?5:0);arms(e,-1.6*Math.min(1,e.t/.4)+(e.t>.45?1.4:0),-1.3);if(e.t>.48&&!e.done){e.done=1;const hit=meleeHit(e,2.4,e.dmg*1.1,6,.6);slash4(e,0xb04dff);if(hit){P.mark5=TIME+4;try{dmgNum(P.x,P.y+2.4,P.z,'MARKED','crit')}catch(x){}}}if(e.t>.9){st4(e,'idle');e.cd=1.2}return fin(e)}
 if(e.st==='wall'){faceT(e,dt,4);arms(e,-.6,-1.5);if(e.t>.4&&!e.done){e.done=1;const W=squad(e,7).filter(o=>o.kind==='censusward');for(const o of[e,...W])wardE(o,3.5,0xd9b8ff);try{dmgNum(e.x,e.y+e.h+.4,e.z,'SHIELD WALL','')}catch(x){}}if(e.t>1.2){st4(e,'idle');e.cd=1}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){if(dp<3.4){st4(e,'thrust');e.done=0;return fin(e)}if(squad(e,7).some(o=>o.kind==='censusward')&&Math.random()<.3&&!(e.b4ward>0)){st4(e,'wall');e.done=0;return fin(e)}}
 if(e.side===undefined)e.side=(Math.random()-.5)*.6;return aiMelee(e,dt,dxp,dzp,dp,{reach:1.6,wind:.5,rec:.9,hit:1.9,kb:7})};
/* QUILLWING ARCHER · hovers out of reach; pinning quills root you for a moment; every third shot is a fan; wing-hops back from you */
AIX.b5archer=(e,dt,dxp,dzp,dp,D)=>{e.hover=2.8;
 if(e.st==='aim'){faceT(e,dt,4);arms(e,-1.5,-1.55);lineUpd(e,e.t/.6);flyY(e,dt);if(e.t>.6){cleanTele(e);e.ns=(e.ns||0)+1;const fan=e.ns%3===0,a0=aimAt(e,.15);for(let i=0;i<(fan?3:1);i++){const a=a0+(fan?(i-1)*.22:0);const m=eShot(e,a,{sp:22,dmg:e.dmg,col:0x5ad8ff,shape:'spear',size:.8,oy:.5});if(m)m.userData.pin5=1}try{sfx(880,.12,'triangle',.05,-300)}catch(x){}st4(e,'idle');e.cd=1.5+Math.random()*.6}return fin(e)}
 if(e.st==='hop'){const k=Math.min(1,e.t/.45);e.x=e.sx+(e.jx-e.sx)*k;e.z=e.sz+(e.jz-e.sz)*k;flyY(e,dt);if(k>=1){st4(e,'idle')}return fin(e)}
 if(e.aggro&&dp<4&&e.st==='idle'&&!(e.hopT>TIME)){e.hopT=TIME+2.5;const a=FACE(e.x-TX,e.z-TZ);const[x,z]=inArena4(e.x+Math.sin(a)*7,e.z+Math.cos(a)*7);e.sx=e.x;e.sz=e.z;e.jx=x;e.jz=z;st4(e,'hop');try{sparks.emit(e.x,e.y+1.5,e.z,0xfff6ee,10,4,.2,.4,-2)}catch(x){}return fin(e)}
 kite(e,dt,dp,{lo:10,hi:15});if(e.aggro&&e.cd<=0&&dp<22){st4(e,'aim');e.tele=lineTele(Math.min(22,dp+2),.35)}fin(e)};
/* a pinning quill that lands roots you for 0.6 s */
onTick(dt=>{if(!inB5())return;for(const q of PRJ)if(q.m&&q.m.userData.pin5&&Math.hypot(q.x-P.x,q.z-P.z)<P.r+1.4)P.pin5=TIME+.15});
{const _hp=hurtPlayer;hurtPlayer=function(dmg,sx,sz){const r=_hp.apply(this,arguments);try{if(r&&P.pin5>TIME){P.pin5=0;P.slow4=TIME+.6;P.slowK4=.08;dmgNum(P.x,P.y+2.2,P.z,'PINNED','')}}catch(x){}return r}}
/* WEEPING MASK · drifts toward you, screams (a ring of fear that slows and staggers), weeps pools of slowing light */
AIX.b5mask=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'idle');
 if(e.st==='scream'){cl5(e,'howl');if(e.t>.9&&!e.done){e.done=1;nv('Thunder Drum',{pal:'Void',s:2,ground:true,...nvAt(e.x,e.z),dur:1.1});try{sparks.ring(e.x,e.y+1.8,e.z,0xb04dff,40,10,.35,.7);sfx(300,.8,'sawtooth',.06,500);CY.shake=Math.max(CY.shake,.3)}catch(x){}
   if(dp<6.5&&!P.dead){hurtPlayer(e.dmg,e.x,e.z,4);P.slow4=TIME+1.5;P.slowK4=.55;try{dmgNum(P.x,P.y+2.4,P.z,'FEAR','crit')}catch(x){}}}if(e.t>1.4){st4(e,'idle');e.cd=2.2}return fin(e)}
 if(e.st==='weep'){cl5(e,'cast');if(e.t>.6&&!e.done){e.done=1;for(let i=0;i<3;i++){const a=FACE(TX-e.x,TZ-e.z)+(i-1)*.7,d=3+i;const[x,z]=inArena4(e.x+Math.sin(a)*d,e.z+Math.cos(a)*d);patch(x,z,1.8,4,{col:0xb04dff,slow:.45,dmg:3,tick:.7,arm:.6})}}if(e.t>1){st4(e,'idle');e.cd=1.4}return fin(e)}
 faceT(e,dt,3);if(dp>3)moveToward(e,TX,TZ,e.spd,dt);
 if(e.aggro&&e.cd<=0){if(dp<5.5&&TIME>TOK.scream){TOK.scream=TIME+2.6;st4(e,'scream');e.done=0;telegraph(e.x,e.z,6.5,.9,null,0xb04dff)}else if(dp<12){st4(e,'weep');e.done=0}}fin(e)};
/* PRISM WARDEN · heavy and slow; splits its beam into three; its crystal fists slam; the heart is open while it slams (double damage) and closed otherwise (half) */
AIX.b5prism=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'idle');
 if(e.st==='beam'){cl5(e,'beam');if(e.t<.9){faceT(e,dt,2);if(!e.bt){e.bt=1;const a=e.f;nv('Prism Split',{pal:'Iris',s:1.4,x:e.x+Math.sin(a)*2.4,y:e.y+2.4,z:e.z+Math.cos(a)*2.4,yaw:nvFace(a),life:1.5,loop:true});for(const da of[0,.4,-.4]){const ang=a+da,cx=e.x+Math.sin(ang)*7.5,cz=e.z+Math.cos(ang)*7.5;rectTele(cx,cz,1.3,14,ang,.9,0x8a6bff,()=>beamHit(cx,cz,1.3,14,ang,e.dmg*.9,0xd9b8ff))}}}
  if(e.t>1.5){st4(e,'idle');e.cd=1.8;e.bt=0}return fin(e)}
 if(e.st==='slam'){cl5(e,'slam');e.open5=TIME+.6;if(e.t>.9&&!e.done){e.done=1;boomAt(e.x+Math.sin(e.f)*1.8,e.z+Math.cos(e.f)*1.8,3.5,e.dmg,0x8a6bff);try{shockwave(e.x,e.z,7,7,e.dmg*.5,0x8a6bff,e.y);CY.shake=Math.max(CY.shake,.6)}catch(x){}}if(e.t>1.6){st4(e,'idle');e.cd=1.4}return fin(e)}
 if(e.aggro&&e.st==='idle'&&e.cd<=0){if(dp<4.5){st4(e,'slam');e.done=0;telegraph(e.x+Math.sin(e.f)*1.8,e.z+Math.cos(e.f)*1.8,3.5,.9,null,0x8a6bff)}else if(dp<16){st4(e,'beam');e.bt=0}return fin(e)}
 faceT(e,dt,2);moveToward(e,TX,TZ,e.spd,dt);if(dp>4.5)cl5(e,'walk');fin(e)};
{const _he=hurtEnemy;hurtEnemy=function(e,dmg){try{if(e&&e.kind==='prismwarden'&&!e.dead)arguments[1]=dmg*((e.open5>TIME||e.st==='slam')?2:.5)}catch(x){}return _he.apply(this,arguments)}}
/* ASH DRAKELING · runs in packs, spits a short cone of embers that burns the ground, charges in a straight line (and stuns itself on a wall) */
AIX.b5drake=(e,dt,dxp,dzp,dp,D)=>{cl5(e,'idle');
 if(e.st==='spit'){cl5(e,'breath');faceT(e,dt,4);if(e.t>.35&&!e.done){e.done=1;for(let i=0;i<3;i++){const a=e.f+(i-1)*.35,d=2.4;const x=e.x+Math.sin(a)*d,z=e.z+Math.cos(a)*d;patch(x,z,1.2,2,{col:0xff8a2a,dmg:6,tick:.4,arm:.1})}meleeHit(e,3,e.dmg,3,.7)}if(e.t>.9){st4(e,'idle');e.cd=1.4+Math.random()}return fin(e)}
 if(e.st==='ctele'){faceT(e,dt,4);lineUpd(e,e.t/.6);if(e.t>.6){cleanTele(e);st4(e,'charge');e.dir=e.f;e.hitC=0}return fin(e)}
 if(e.st==='charge'){cl5(e,'lunge');const sx=e.x,sz=e.z;moveActor(e,Math.sin(e.dir)*16*dt,Math.cos(e.dir)*16*dt,dt,false);walkAnim(e,dt,10);if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.5)e.hitC=hurtPlayer(e.dmg*1.2,e.x,e.z,9)?1:0;
  const wall=Math.hypot(e.x-sx,e.z-sz)<16*dt*.35;if(wall){e.stun=1.6;try{dmgNum(e.x,e.y+1.4,e.z,'THUD','')}catch(x){}}if(wall||e.t>.6){st4(e,'idle');e.cd=1.8}return fin(e)}
 if(e.fs===undefined)e.fs=Math.random()<.5?1:-1;const[fx,fz]=flankPt(3,e.fs);moveToward(e,fx,fz,e.spd,dt);walkAnim(e,dt,e.spd);faceT(e,dt,8);cl5(e,'walk');
 if(e.aggro&&e.cd<=0){if(dp<3.2){st4(e,'spit');e.done=0}else if(dp<11&&Math.random()<dt*1.5){st4(e,'ctele');e.tele=lineTele(Math.min(12,dp+3),1)}}fin(e)};

/* ---- g13_b5bosses.js ---- */
/* =====================================================================================================
   BOOK V · BOSSES · seven, each with the phases of the concept pack:
   Pyrellion (3) · Tallyforge Prime (3) · Vasha (3, on Solvanyr's back) · the Unformed (3) · Dreadmire (3) · Aurealavar Echo (3) ·
   Vorthaxis (4, a raid boss). Dragons breathe from their own mouths: the fire starts at the jaw, wherever the neck has carried it.
   ===================================================================================================== */
for(const b of B5D.BOSSES){BD4[b.key]=b;PHN[b.key]=b.phases.map(p=>p[0].split(' · ')[0])}
/* ---------- the dragon's mouth, and fire that pours from it ---------- */
function mouth5(e){try{const p=e._m5&&e._m5.userData.parts,hd=p&&(p.jaw||p.head);if(hd){e.g.updateMatrixWorld(true);return hd.getWorldPosition(new THREE.Vector3())}}catch(x){}return v3(e.x+Math.sin(e.f)*e.r*1.4,e.y+e.h*.7,e.z+Math.cos(e.f)*e.r*1.4)}
const FLM=[],FPOOL=[];
function flameBit(col){let m=FPOOL.pop();if(!m){m=new THREE.Mesh(new THREE.SphereGeometry(.35,6,4),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.userData.noPick=1}m.material.color.setHex(col);m.material.blending=Math.random()<.6?THREE.AdditiveBlending:THREE.NormalBlending;m.material.needsUpdate=true;RT.root.add(m);return m}
/* a sweeping cone of breath: the ground warning and the damage are a sweep; the fire itself streams from the jaw to the swept line */
function breath5(e,o){const M=mouth5(e),s=sweep({x:M.x,z:M.z,y:gY(M.x,M.z)+.45,a0:o.a0,a1:o.a1,len:o.len||16,w:o.w||3,warn:o.warn||.7,dur:o.dur||1.6,dmg:o.dmg,col:o.col||0xff8a2a,own:e});FLM.push({e,s,t:0,col:o.col||0xff8a2a,col2:o.col2||0xffe6a0,len:o.len||16,warn:o.warn||.7,life:(o.warn||.7)+(o.dur||1.6),bits:[]});return s}
onTick(dt=>{for(let i=FLM.length-1;i>=0;i--){const F=FLM[i];F.t+=dt;if(F.t>F.warn&&F.t<F.life&&!F.e.dead){const M=mouth5(F.e),a=F.s.g.rotation.y;F.s.g.position.x=M.x;F.s.g.position.z=M.z;
   for(let k=0;k<4;k++){const d=F.len*(.25+Math.random()*.8),sp=(Math.random()-.5)*.35,tx=M.x+Math.sin(a+sp)*d,tz=M.z+Math.cos(a+sp)*d;const m=flameBit(Math.random()<.3?F.col2:F.col);F.bits.push({m,sx:M.x,sy:M.y,sz:M.z,tx,ty:gY(tx,tz)+.4,tz,t:0,T:.35+Math.random()*.25})}}
  for(let j=F.bits.length-1;j>=0;j--){const b=F.bits[j];b.t+=dt;const k=Math.min(1,b.t/b.T);b.m.position.set(b.sx+(b.tx-b.sx)*k,b.sy+(b.ty-b.sy)*k+Math.sin(k*PI)*.4,b.sz+(b.tz-b.sz)*k);b.m.scale.setScalar(.6+k*3.2);b.m.material.opacity=.9*(1-k);
   if(k>=1){RT.root.remove(b.m);FPOOL.push(b.m);F.bits.splice(j,1)}}
  if(F.t>F.life+.7||(F.e.dead&&!F.bits.length)){for(const b of F.bits){RT.root.remove(b.m);FPOOL.push(b.m)}FLM.splice(i,1)}}});
onClear(()=>{for(const F of FLM)for(const b of F.bits)try{RT.root.remove(b.m)}catch(x){}FLM.length=0});
const fwd5=(e,d)=>[e.x+Math.sin(e.f)*d,e.z+Math.cos(e.f)*d];
const say5=(e,t)=>{try{toast('<b>'+E(BD4[e.kind].name)+'</b>: '+t,'bad')}catch(x){}};
const good5=t=>{try{toast(t,'good')}catch(x){}};

/* =====================================================================  PYRELLION · KEEPER OF THE FIRST FLAME  ===================================================================== */
Object.assign(BM,{
 b5breath:{T:.75,clip:'breath',start(e){const a=FACE(TX-e.x,TZ-e.z);e.f=a;const sw=e.ph>=3?1.3:.9,dir=Math.random()<.5?1:-1;breath5(e,{a0:a-sw*dir,a1:a+sw*dir,len:e.kind==='vorthaxis'?24:17,w:e.kind==='vorthaxis'?2.4:3.2,warn:.75,dur:e.ph>=2?2:1.6,dmg:e.dmg*.55,col:e.kind==='vasha'?0xff6fa8:e.kind==='vorthaxis'?0xb04dff:0xff8a2a,col2:e.kind==='vorthaxis'?0xff8a2a:0xffe6a0});try{sfx(110,1.6,'sawtooth',.06,60)}catch(x){}},tick(e,dt){},fire(e){},act:1.9,cd:()=>1.3},
 b5gust:{T:.8,clip:'flap',start(e){telegraph(e.x,e.z,7,.8,null,0xffb347)},tick(e,dt){faceT(e,dt,2)},fire(e){const d=Math.hypot(TX-e.x,TZ-e.z);if(d<9&&!P.dead){const a=FACE(TX-e.x,TZ-e.z);P.kx=(P.kx||0)+Math.sin(a)*22;P.kz=(P.kz||0)+Math.cos(a)*22;hurtPlayer(e.dmg*.4,e.x,e.z,0)}
   windAdd(...fwd5(e,8),10,10,e.f,9,2.4,0xffd8b0);try{sparks.ring(e.x,e.y+1,e.z,0xffd8b0,40,10,.3,.6);sfx(160,.9,'sawtooth',.05,80)}catch(x){}},cd:()=>1.2},
 b5emberrain:{T:.9,clip:'roar',start(e){const n=e.ph>=2?9:6;for(let i=0;i<n;i++){const[x,z]=i<2?lead4(.6):nearPt4(9);TM(i*.12,()=>telegraph(x,z,1.7,1.1,()=>{boomAt(x,z,1.7,e.dmg*.6,0xff8a2a);patch(x,z,1.4,2.6,{col:0xff8a2a,dmg:5,tick:.5})},0xff8a2a))}say5(e,'embers rain on the stair.');nv('Cinderfall',{pal:'Ember',s:2.4,x:e.x,y:e.y+e.h*.7,z:e.z,prio:1})},tick(e,dt){faceT(e,dt,1)},fire(e){try{CY.shake=Math.max(CY.shake,.4)}catch(x){}},cd:()=>1.2},
 b5dive:{T:.8,clip:'swoop',start(e){e.dir=FACE(TX-e.x,TZ-e.z);e.f=e.dir;e.tele=lineTele(24,4)},tick(e,dt){e.f+=angd(e.f,FACE(TX-e.x,TZ-e.z))*Math.min(1,dt*1.4);e.dir=e.f;lineUpd(e,e.t/.8)},fire(e){cleanTele(e);e.hitC=0;e.hv0=e.hover;e.hover=.5},act:.95,actTick(e,dt){const[x,z]=inAr(e,e.x+Math.sin(e.dir)*26*dt,e.z+Math.cos(e.dir)*26*dt);e.x=x;e.z=z;flyY(e,dt);if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.8)e.hitC=hurtPlayer(e.dmg,e.x,e.z,10)?1:0},end(e){e.hover=e.hv0||5},cd:()=>1.2}});
/* the Trial of Giving: a spark appears; carry it to the Flaritivan while Pyrellion attacks. Get hit and you drop it, and the dragon drinks it back */
let SPARK5=null;
function brazierPt(e){const o=(S.objs||[]).find(o=>o.k==='b5flarebrazier');if(o)return[o.x,o.z];const A=arenaOf(e);return[(A.x0+A.x1)/2,A.z0+5]}
function sparkSpawn(e){const[x,z]=nearPt4(10),g=new THREE.Group(),c=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:0xfff2c0}));g.add(c,halo(0xff8a2a,2,0,0,0,.6));nv('Phoenix Heart',{pal:'Sun',s:.38,loop:true,hold:true,prio:1,follow:()=>SPARK5&&SPARK5.g===g?g:false});g.position.set(x,gY(x,z)+1.2,z);RT.root.add(g);SPARK5={g,x,z,held:0,e};try{titleCard('THE TRIAL OF GIVING','Carry the spark to the Flaritivan','Get hit and you drop it')}catch(x){}}
onTick(dt=>{const s=SPARK5;if(!s)return;if(s.e.dead||!S.b5){try{RT.root.remove(s.g)}catch(x){}SPARK5=null;return}s.g.rotation.y+=dt*3;
 if(!s.held){if(Math.hypot(P.x-s.x,P.z-s.z)<1.6&&!P.dead){s.held=1;good5('You carry the <b>spark</b>. Bring it to the <b>Flaritivan</b>.')}}
 else{s.g.position.set(P.x,P.y+2.6,P.z);const[bx,bz]=brazierPt(s.e);if(Math.hypot(P.x-bx,P.z-bz)<4){const e=s.e;try{RT.root.remove(s.g)}catch(x){}SPARK5=null;hurtEnemy(e,e.max*.07,0,0,0,true);e.stun=Math.max(e.stun||0,3);e.expo4=TIME+6;nv('Sun Covenant',{pal:'Solar',s:1.6,rx:-PI/2,...nvAt(bx,bz,.3),life:3,prio:1});try{titleCard('THE FIRE IS GIVEN','Pyrellion bows its head','Strike while it listens');sparks.ring(bx,gY(bx,bz)+1,bz,0xff8a2a,60,12,.35,.8)}catch(x){}TM(9,()=>{if(!e.dead&&e.ph===2)sparkSpawn(e)})}}});
{const _hp=hurtPlayer;hurtPlayer=function(){const r=_hp.apply(this,arguments);try{const s=SPARK5;if(r&&s&&s.held){s.held=0;s.x=P.x+rr(-3,3);s.z=P.z+rr(-3,3);s.g.position.set(s.x,gY(s.x,s.z)+1.2,s.z);const e=s.e;e.hp=Math.min(e.max,e.hp+e.max*.03);dmgNum(P.x,P.y+2.4,P.z,'SPARK DROPPED','crit')}}catch(x){}return r}}
onClear(()=>{if(SPARK5)try{RT.root.remove(SPARK5.g)}catch(x){}SPARK5=null});

/* =====================================================================  TALLYFORGE PRIME · THE CENSUS ENGINE  ===================================================================== */
Object.assign(BM,{
 b5grid:{T:.4,clip:'grid',start(e){const A=arenaOf(e),cs=6,cx0=clamp(TX-cs*2,A.x0+3,A.x1-cs*4-1),cz0=clamp(TZ-cs*2,A.z0+3,A.z1-cs*4-1),pick=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)pick.push([cx0+cs*(i+.5),cz0+cs*(j+.5)]);
   pick.sort(()=>Math.random()-.5);const n=e.ph>=2?11:8;pick.slice(0,n).forEach(([x,z],k)=>rectTele(x,z,cs-.4,cs-.4,0,1.25+(e.ph>=2&&k>=n/2?1:0),0xb04dff,()=>beamHit(x,z,cs-.4,cs-.4,0,e.dmg*.7,0xd9b8ff)))},tick(e,dt){},fire(e){try{sfx(900,.3,'square',.05,-300)}catch(x){}},cd:()=>1},
 b5pages:{T:.5,clip:'tally',start(e){e.pa=Math.random()*TAU;e.pt=0},fire(e){},act:2.6,actTick(e,dt){e.pt-=dt;if(e.pt<=0){e.pt=e.ph>=3?.1:.15;e.pa+=.38;for(let i=0;i<3;i++){const a=e.pa+i*TAU/3;shoot(e.x+Math.sin(a)*2.4,e.y+2.6,e.z+Math.cos(a)*2.4,a,{sp:9,dmg:e.dmg*.35,col:0xf2ead8,shape:'tile',life:4})}}},cd:()=>1.2},
 b5eye:{T:.5,clip:'levy',start(e){},fire(e){const a0=FACE(TX-e.x,TZ-e.z)-1.1;sweep({x:e.x,z:e.z,y:gY(e.x,e.z)+1,a0,a1:a0+2.2,len:24,w:1.2,warn:.8,dur:1.8,dmg:e.dmg*.75,col:0xb04dff,own:e,jump:1});try{toast('The Eye counts: <b>jump the beam</b>!','bad')}catch(x){}},cd:()=>1.1}});

/* v1.9.5 · four more ways for the Tallyforge to count you
   · Ledger Cross: two ruled lines cross where you stand (two crosses, offset, from phase II)
   · Recount: rings of ledger tiles burst out of it, each ring turned half a tile from the last (four rings from phase III)
   · Census Seal: a seal stamps down where you are going, then again, then again (three stamps in phase III)
   · The Audit: it rises, marks the floor in a grid of columns around you and brings them all down at once, leaving one safe column */
Object.assign(BM,{
 b5ledgercross:{T:.55,clip:'levy',start(e){const x=TX,z=TZ,a=Math.random()*PI,n=e.ph>=2?2:1;for(let k=0;k<n;k++){const ra=a+k*PI/4,d=1.1+k*.7;for(const r of[ra,ra+PI/2])rectTele(x,z,2.8,46,r,d,0xb04dff,()=>beamHit(x,z,2.8,46,r,e.dmg*.8,0xd9b8ff))}try{sfx(700,.25,'square',.05,-200)}catch(x){}},fire(e){},cd:()=>1},
 b5recount:{T:.6,clip:'tally',start(e){e.rc=0;e.rt=0;try{say5(e,'recounts. <b>Slip between the tiles</b>.')}catch(x){}},fire(e){},act:2.6,actTick(e,dt){e.rt-=dt;const N=e.ph>=3?4:3;if(e.rt<=0&&e.rc<N){e.rt=.6;const off=(e.rc%2)*(TAU/28);for(let i=0;i<14;i++){const a=off+i*TAU/14;shoot(e.x+Math.sin(a)*2,e.y+2.2,e.z+Math.cos(a)*2,a,{sp:8.5,dmg:e.dmg*.4,col:0xf2ead8,shape:'tile',life:4.5})}e.rc++;try{sfx(520+e.rc*60,.12,'triangle',.05)}catch(x){}}},cd:()=>1.1},
 b5seal:{T:.5,clip:'grid',start(e){try{toast('The Census raises its <b>seal</b>. Keep moving!','bad')}catch(x){}},fire(e){const n=e.ph>=3?3:2;for(let i=0;i<n;i++)TM(i*1.05,()=>{if(e.dead)return;const[x,z]=lead4(.9);telegraph(x,z,3.4,1.15,()=>{boomAt(x,z,3.4,e.dmg*1.05,0xb04dff);try{patch(x,z,2.6,3,{col:0xb04dff,slow:.5,dmg:4,tick:.5})}catch(q){}},0xb04dff)})},cd:()=>1.2},
 b5audit:{T:.9,clip:'levy',start(e){const A=arenaOf(e),cs=5.5,cx0=clamp(TX-cs*2,A.x0+3,A.x1-cs*4-1),cz0=clamp(TZ-cs*2,A.z0+3,A.z1-cs*4-1),safe=Math.floor(Math.random()*16);let k=0;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=cx0+cs*(i+.5),z=cz0+cs*(j+.5);if(k++===safe){try{telegraph(x,z,1.6,2.2,null,0x7dffb0)}catch(q){}continue}rectTele(x,z,cs-.3,cs-.3,0,2.2,0xb04dff,()=>beamHit(x,z,cs-.3,cs-.3,0,e.dmg*.9,0xd9b8ff))}
   try{titleCard('THE AUDIT','Every square is counted','Find the one square it left out')}catch(x){}},fire(e){try{CY.shake=1}catch(x){}},cd:()=>1.4}});
/* =====================================================================  VASHA · MATRIARCH OF THE ROOST  ===================================================================== */
Object.assign(BM,{
 b5rosefire:{T:.6,clip:'breath',start(e){},fire(e){const n=e.ph>=2?4:3;for(let i=0;i<n;i++){const[lx,lz]=i===0?lead4(.7):nearPt4(6);TM(i*.18,()=>{const m=mouth5(e);lob4(m.x,m.y,m.z,lx,lz,.8,3,'shell',0xff6fa8,1.6,()=>{boomAt(lx,lz,1.6,e.dmg*.6,0xff6fa8);patch(lx,lz,1.6,3,{col:0xff6fa8,dmg:5,tick:.5})})})}},cd:()=>1.1},
 b5brood:{T:.8,clip:'roar',start(e){},fire(e){summon4(e,['wyvernling'],e.ph>=2?3:2,0xff6fa8,7);say5(e,'calls her brood down onto the deck.')},cd:()=>1.3}});

/* =====================================================================  THE UNFORMED  ===================================================================== */
Object.assign(BM,{
 b5shatter:{T:.6,clip:'shatter',start(e){},fire(e){radial(e,e.ph>=3?18:14,10,e.dmg*.45,0xb04dff,'star');TM(.5,()=>{if(!e.dead)radial(e,12,8,e.dmg*.45,0xff8a2a,'star')})},cd:()=>1.1},
 b5pulse:{T:.7,clip:'pulse',start(e){telegraph(e.x,e.z,4,.7,null,0x5ad8ff)},fire(e){try{shockwave(e.x,e.z,9,14,e.dmg*.5,0xff8a2a,e.y);TM(.45,()=>{if(!e.dead)shockwave(e.x,e.z,9,14,e.dmg*.5,0x5ad8ff,e.y)})}catch(x){}},cd:()=>1.1},
 b5unmake:{T:.6,clip:'cast',start(e){for(let i=0;i<(e.ph>=2?4:3);i++){const[x,z]=i?nearPt4(7):lead4(.6);rectTele(x,z,3.4,3.4,0,1.2+i*.15,0xb04dff,()=>holeAt(x,z,3.4,3))}},fire(e){},cd:()=>1.2}});

/* =====================================================================  DREADMIRE · THE THOUSAND FEARS  ===================================================================== */
Object.assign(BM,{
 b5masks:{T:.6,clip:'channel',start(e){e.ma=Math.random()*TAU;e.mt=0},fire(e){},act:2,actTick(e,dt){e.mt-=dt;if(e.mt<=0){e.mt=.22;e.ma+=.55;for(let i=0;i<2;i++){const a=e.ma+i*PI;shoot(e.x+Math.sin(a)*2,e.y+3,e.z+Math.cos(a)*2,a,{sp:8,dmg:e.dmg*.35,col:0xfff8f0,shape:'disc',size:1.1,life:4})}}},cd:()=>1.1},
 b5riftslam:{T:.9,clip:'slam',start(e){telegraph(...fwd5(e,3),3,.9,null,0xb04dff)},tick(e,dt){faceT(e,dt,1.5)},fire(e){boomAt(...fwd5(e,3),3,e.dmg,0xb04dff);for(const da of[0,.7,-.7])lineBooms(e.x,e.z,e.f+da,6,2.3,1.3,.3,.1,e.dmg*.55,0xff8a2a);try{CY.shake=Math.max(CY.shake,.7)}catch(x){}},cd:()=>1.2},
 b5whisper:{T:.6,clip:'roar',start(e){},fire(e){const[x,z]=lead4(.5);patch(x,z,4,4,{col:0x3a2a7a,slow:.5,dmg:4,tick:.6,noHeal:true,arm:.7});say5(e,'whispers. <b>In the quiet your health will not return.</b>')},cd:()=>1},
 b5spill:{T:.8,clip:'slam',start(e){},fire(e){summon4(e,['fearling'],2,0xff8a2a,6)},cd:()=>1.2}});

/* =====================================================================  AUREALAVAR ECHO · THE FIRST FLARITIVE  ===================================================================== */
Object.assign(BM,{
 b5feathers:{T:.6,clip:'grace',start(e){},fire(e){radial(e,16,9,e.dmg*.4,0xffd27a,'spear',FACE(TX-e.x,TZ-e.z),2);if(e.ph>=2)TM(.4,()=>{if(!e.dead)radial(e,16,9,e.dmg*.4,0xffd27a,'spear',FACE(TX-e.x,TZ-e.z)+.2,2)})},cd:()=>1.1},
 b5lance:{T:.7,clip:'beam',start(e){e.la=FACE(TX-e.x,TZ-e.z);const cx=e.x+Math.sin(e.la)*11,cz=e.z+Math.cos(e.la)*11;rectTele(cx,cz,1.6,22,e.la,.9,0xffd27a,()=>beamHit(cx,cz,1.6,22,e.la,e.dmg*.9,0xffd27a))},tick(e,dt){e.f=e.la},fire(e){},cd:()=>1.1},
 b5rite:{T:.8,clip:'raise',start(e){for(let i=0;i<(e.ph>=2?5:3);i++){const[x,z]=i?nearPt4(7):lead4(.7);strike(x,z,2.2,e.dmg*.75,0xffd27a,1.1+i*.1)}},fire(e){},cd:()=>1.1}});

/* =====================================================================  VORTHAXIS · THE RIFT WYRM  ===================================================================== */
Object.assign(BM,{
 b5shatsky:{T:.9,clip:'roar',start(e){const n=e.ph>=3?7:5;for(let i=0;i<n;i++){const[x,z]=i?nearPt4(11):lead4(.8);telegraph(x,z,2.4,1.3+i*.08,()=>{boomAt(x,z,2.4,e.dmg*.7,0x2a1a3a);raisePillar(x,z,.9,2.6,5,'hell',e)},0xff8a2a)}say5(e,'shatters the sky. Fragments fall.')},fire(e){try{CY.shake=Math.max(CY.shake,.5)}catch(x){}},cd:()=>1.2},
 b5riftwing:{T:.8,clip:'flap',start(e){},fire(e){const A=arenaOf(e),[cx]=arC(e),side=TX>cx?1:-1,l=A.z1-A.z0;windAdd(cx,(A.z0+A.z1)/2,A.x1-A.x0,l*.8,side*PI/2,10,2.6,0xb04dff);try{toast('<b>Rift Wing</b>: the gust drags you toward the edge. Brace!','bad')}catch(x){}},cd:()=>1.2}});

/* ---------- the seven bosses ---------- */
const BOSS6={
 pyrellion:{s:.85,D:{hp:15000,spd:3.2,r:2.8,h:8,agr:34,leash:120,dmg:48,arm:46,hc:0xff8a2a,boss:1,heavy:1,ai:'boss',moves:[['b5breath',3,{maxD:16}],['b5gust',2,{maxD:9,cd:6}],['b5emberrain',3],['b5dive',3,{ph:[3],minD:4}]]}},
 tallyforge:{s:1,D:{hp:19500,spd:2.8,r:2.6,h:8.5,agr:36,leash:120,dmg:52,arm:48,hc:0xb04dff,boss:1,fly:1,ai:'boss',moves:[['b5grid',3,{cd:4}],['b5pages',3],['b5eye',2],['b5ledgercross',3,{cd:5}],['b5recount',2,{cd:7}],['b5seal',2,{cd:9,ph:[2,3]}],['b5audit',2,{cd:12,ph:[2,3]}]]}},
 vasha:{s:.62,D:{hp:17500,spd:4.6,r:2.6,h:5.5,agr:40,leash:120,dmg:50,arm:42,hc:0xff6fa8,boss:1,fly:1,ai:'boss',moves:[['b5rosefire',3],['b5breath',2,{maxD:14}],['b5dive',3,{minD:4}],['b5brood',1,{cd:14,ph:[1,2]}]]}},
 unformed:{s:1,D:{hp:18500,spd:2.4,r:2.4,h:7,agr:36,leash:120,dmg:50,arm:48,hc:0xb04dff,boss:1,fly:1,ai:'boss',moves:[['b5shatter',3],['b5pulse',2,{maxD:12}],['b5unmake',2]]}},
 dreadmire:{s:1,D:{hp:20000,spd:2.8,r:3,h:9,agr:36,leash:120,dmg:52,arm:50,hc:0xb04dff,boss:1,heavy:1,ai:'boss',moves:[['b5masks',3],['b5riftslam',3,{maxD:12}],['b5whisper',2],['b5spill',1,{cd:12}]]}},
 aurealavar:{s:1,D:{hp:22000,spd:3.6,r:2.2,h:9,agr:36,leash:120,dmg:54,arm:52,hc:0xffd27a,boss:1,heavy:1,ai:'boss',moves:[['b5feathers',3],['b5lance',3,{minD:3}],['b5rite',3]]}},
 vorthaxis:{s:1.05,D:{hp:34000,spd:3.4,r:3.6,h:10,agr:44,leash:150,dmg:60,arm:56,hc:0xb04dff,boss:1,fly:1,heavy:1,ai:'boss',moves:[['b5breath',3],['b5shatsky',3],['b5riftwing',2,{cd:9}],['b5dive',2,{ph:[3,4],minD:5}]]}}};
for(const[k,b]of Object.entries(BOSS6)){const W=BD4[k];b.n=W.name+', '+W.title;b.d=W.lore;b.D.name=(W.name+', '+W.title).toUpperCase();b.D.sub=W.phases[0][1].split(';')[0];b.mk=MK6(k,b.s);
 H.NE[k]={n:b.n,d:b.d,mk:b.mk,D:b.D,boss:true};EDEF[k]=Object.assign({},b.D);H.ENB[k]=M=>b.mk();H.def(k,'Creatures',b.n,b.d,H.ENB[k],{});H.BOSS_KINDS.push(k)}
try{if(typeof BIO!=='undefined')for(const b of B5D.BOSSES)BIO[b.key]={b:b.lore,a:b.moves.map(m=>[m[0],m[1]]).concat(b.phases.map(p=>[p[0],p[1]]))}}catch(e){}
{const _s=spawnEnemy;spawnEnemy=function(kind){const e=_s.apply(this,arguments);try{if(e&&BOSS6[kind]){const n=partyN();if(n>1){const k=kind==='vorthaxis'?1+.6*(n-1):1+.35*(n-1);e.hp=e.max=Math.round(e.max*k)}e.ph=1;e.b5=1;if(e.fly)e.hover=kind==='vasha'?3.2:4}}catch(x){}return e}}
/* the boss's clip follows its move: breath, flap, roar, slam… idle or hover between */
onTick(dt=>{for(const e of ENEM){if(!e.b5||!e.boss||e.dead)continue;const B=BM[e.st];e.clip5=(B&&B.clip)||(e.fly?'hover':(Math.hypot(e.kx||0,e.kz||0)>.5||e.st==='idle'?'walk':'idle'))}});

/* ---------- phases ---------- */
/* v1.9.5: a Book V boss sleeps behind its gate. Until its objective is the current one (or you are inside its arena) it holds its spawn point, cannot be hurt, and cannot
   be pulled by your ally or a long-range hit. Tallyforge (Chapter II), a flier, used to be pulled early and get stuck between the last gate
   and its arena. */
onTick(()=>{try{if(!S||!S.b5||!S.quest||!PS)return;const bi=S.quest.steps.findIndex(q=>q.type==='boss');if(bi<0)return;const open=PS.i>=bi;
 for(const e of ENEM){if(!e.boss||e.dead||!PHS[e.kind])continue;let inside=false;try{const A=arenaOf(e);inside=!!A&&P.x>=A.x0-1&&P.x<=A.x1+1&&P.z>=A.z0-1&&P.z<=A.z1+1}catch(x){}if(open||inside){if(e.dorm5){e.dorm5=0;e.invuln4=0;e.invTxt='';e.hold=0;e.aggro=true}continue}
  if(!e.home5)e.home5={x:e.x,y:e.y,z:e.z};e.dorm5=1;e.aggro=false;e.engaged=false;e.hold=TIME+.5;if(e.st&&e.st!=='idle'){e.st='idle';e.t=0;try{cleanTele(e)}catch(x){}}
  e.x=e.home5.x;e.z=e.home5.z;e.y=e.home5.y;e.vx=e.vz=0;if(!e.invuln4)e.invuln4=1;e.invTxt='BEHIND THE GATE'}}catch(x){}});
Object.assign(PHS,{pyrellion:[.6,.25],tallyforge:[.6,.3],vasha:[.6,.25],unformed:[.6,.2],dreadmire:[.55,.25],aurealavar:[.5,.2],vorthaxis:[.7,.4,.15]});
const ph5=(e,i)=>{try{nv('Crown Break',{pal:nvPal(e.hc),s:Math.max(1.2,e.h/3),x:e.x,y:e.y+e.h*.5,z:e.z,prio:1})}catch(x){}try{const p=BD4[e.kind].phases[i-1];titleCard(BD4[e.kind].name.toUpperCase(),p[0].split(' · ')[0],p[1].split(';')[0]);sfx(70,1,'sawtooth',.08,40);CY.shake=Math.max(CY.shake,.9);sparks.ring(e.x,e.y+3,e.z,e.hc,50,12,.3,.8)}catch(x){}};
PHENTER.pyrellion=(e,ph)=>{ph5(e,ph);if(ph===2){sparkSpawn(e);say5(e,'offers you a spark. <b>Give it to the Flaritivan.</b>')}
 if(ph===3){if(SPARK5)try{RT.root.remove(SPARK5.g)}catch(x){}SPARK5=null;e.fly=1;e.hover=5;e.g.userData.b5fly=1;
  /* Vey hatches and chooses Kaedrin: whoever plays him transforms for the first time, free */
  try{titleCard('THE EGG HATCHES','Vey chooses','The first Draco Warrior in an age rises');const eg=(S.objs||[]).find(o=>o.k==='b5egg');if(eg){sparks.ring(eg.x,gY(eg.x,eg.z)+1,eg.z,0xb04dff,60,10,.35,.8);nv('Phoenix Heart',{pal:'Void',s:1.2,ground:true,...nvAt(eg.x,eg.z),life:2.5,prio:1})}}catch(x){}
  try{if(typeof K5!=='undefined'&&K5.free)K5.free()}catch(x){}}};
PHENTER.tallyforge=(e,ph)=>{ph5(e,ph);if(ph===2){summon4(e,['tallyseraph','censusward'],4,0xb04dff,8);e.g.userData.bandK=2}if(ph===3){e.flood=1;say5(e,'overflows. <b>The floor is going. Finish it.</b>')}};
BTICK.tallyforge=(e,dt)=>{if(e.flood){e.fl=(e.fl||2)-dt;if(e.fl<=0){e.fl=2.2;const[x,z]=nearPt4(8);rectTele(x,z,4,4,0,1.2,0xb04dff,()=>holeAt(x,z,4,7))}}};
PHENTER.vasha=(e,ph)=>{ph5(e,ph);if(ph===3){e.fly=0;e.hover=.3;e.expo4=TIME+1e6;say5(e,'is brought down onto the roost spire. <b>She is grounded.</b>')}};
BTICK.vasha=(e,dt)=>{if(e.ph===2){e.rl=(e.rl===undefined?5:e.rl)-dt;if(e.rl<=0){e.rl=9;const sd=Math.random()<.5?1:-1;try{titleCard('BARREL ROLL','Solvanyr rolls','BLOCK to hold on!')}catch(x){}TM(1,()=>{e.rollT=TIME+1.4;e.rollS=sd})}
  if(e.rollT>TIME&&!P.dead&&!P.block){P.kx=(P.kx||0)+e.rollS*dt*60}}};
PHENTER.unformed=(e,ph)=>{ph5(e,ph);if(ph===2){const A=arenaOf(e),[cx,cz]=arC(e),EL=[[0xff8a2a,'FIRE'],[0x5ad8ff,'WATER'],[0xd8f0ff,'WIND'],[0x9a8a6a,'STONE']];e.zones5=EL.map(([c,n],i)=>{const a=i*PI/2+PI/4,x=cx+Math.sin(a)*Math.min(14,(A.x1-A.x0)/2-5),z=cz+Math.cos(a)*Math.min(14,(A.z1-A.z0)/2-5);patch(x,z,3.2,200,{col:c,arm:.5});return{x,z,c,n}});e.el5=0;e.elT=0;say5(e,'cannot become. <b>Stand in the element it is taking</b> to weaken it.')}
 if(ph===3){e.spd*=.6;e.zones5=null;if(e.elFx){e.elFx.stop();e.elFx=null}say5(e,'slows. Grauvoth’s patience: <b>stand in the stillness</b> and strike.')}};
BTICK.unformed=(e,dt)=>{if(e.zones5){e.elT-=dt;if(e.elT<=0){e.elT=8;e.el5=Math.floor(Math.random()*4);const Z=e.zones5[e.el5];if(e.elFx)e.elFx.stop();const EF={FIRE:['Magma Caldera','Ember'],WATER:['Fountain Veil','Aurora'],WIND:['Sand Devil','Pearl'],STONE:['Stone Leviathan','Solar']}[Z.n];e.elFx=nv(EF[0],{pal:EF[1],s:1.3,ground:true,...nvAt(Z.x,Z.z),loop:true,life:8,prio:1});try{dmgNum(e.x,e.y+e.h+.6,e.z,'IT BECOMES '+Z.n,'crit');sparks.ring(e.x,e.y+2,e.z,Z.c,40,8,.3,.6)}catch(x){}}}
 if(e.ph>=3){e.st5=(e.st5===undefined?2:e.st5)-dt;if(e.st5<=0){e.st5=10;const[x,z]=nearPt4(5);patch(x,z,3.6,7,{col:0x3a2a7a,arm:.4});e.still5={x,z,t:TIME+7};nv('Hourglass Seal',{pal:'Pearl',s:1.5,ground:true,...nvAt(x,z),life:7,loop:true,prio:1})}}};
BDMG.unformed=(e,dmg)=>{if(e.zones5){const Z=e.zones5[e.el5];return Math.hypot(P.x-Z.x,P.z-Z.z)<3.4?dmg*1.5:dmg*.4}if(e.still5&&TIME<e.still5.t&&Math.hypot(P.x-e.still5.x,P.z-e.still5.z)<3.8)return dmg*1.6;return dmg};
/* Dreadmire's Listen phase: three masks scream; carry Mirel's lamp to each (E) to calm it instead of breaking it */
PHENTER.dreadmire=(e,ph)=>{ph5(e,ph);if(ph===2){e.invuln4=1;e.invTxt='THE MASKS ARE SCREAMING';e.calm5=0;const A=arenaOf(e),[cx,cz]=arC(e);e.mk5=[];for(let i=0;i<3;i++){const a=i*TAU/3+.4,x=clamp(cx+Math.sin(a)*12,A.x0+3,A.x1-3),z=clamp(cz+Math.cos(a)*12,A.z0+3,A.z1-3);let m=null;try{m=mkModel5('weepingmask');m.position.set(x,gY(x,z),z);m.userData.clip='howl';RT.root.add(m)}catch(x){}
   const it={x,z,r:3,portal:1,m,label:'<b>Calm the mask</b> with Mirel’s lamp',on:()=>!it.done&&!e.dead,act:()=>{it.done=1;nv('Lotus Awakening',{pal:'Sun',s:1.1,ground:true,...nvAt(x,z),life:2.4,prio:1});if(m){m.userData.clip='idle';TM(.6,()=>{try{RT.root.remove(m)}catch(q){}})}e.calm5++;try{sparks.ring(x,gY(x,z)+2,z,0xffb347,30,6,.3,.6);dmgNum(x,gY(x,z)+3,z,'CALMED','crit')}catch(q){}
     if(e.calm5>=3){e.invuln4=0;e.stun=Math.max(e.stun||0,3);e.expo4=TIME+6;good5('Every mask is calm. <b>Dreadmire is quiet: strike now.</b>')}}};INTER.push(it);e.mk5.push(it)}
  say5(e,'is a thousand fears. <b>Answer the masks</b>: go to each one and press E.')}
 if(ph===3){e.invuln4=0;say5(e,'falls quiet. Noxhara’s stillness opens: <b>it can finally be hurt.</b>');e.expo4=TIME+1e6}};
onClear(()=>{for(const e of ENEM)if(e.mk5)for(const it of e.mk5){try{if(it.m)RT.root.remove(it.m)}catch(x){}}});
/* Aurealavar's Answer: shield Mirel and Corvane through the storm instead of attacking */
PHENTER.aurealavar=(e,ph)=>{ph5(e,ph);if(ph===2){const[cx,cz]=arC(e);e.invuln4=1;e.invTxt='IT IS ASKING, NOT FIGHTING';e.al5=[];for(const[k,dx]of[['mirel',-7],['corvane',7]]){let m=null;try{m=mkModel5(k,{});m.position.set(cx+dx,gY(cx+dx,cz+6),cz+6);RT.root.add(m)}catch(x){}e.al5.push({k,x:cx+dx,z:cz+6,m})}
  e.storm=14;e.sh5=0;e.hit5=0;e.sk=1.2;say5(e,'asks a question that cannot be answered with a sword. <b>Stand by Mirel and Corvane and shield them.</b>')}
 if(ph===3){e.spd*=.6;e.expo4=TIME+1e6;nv('Sun Covenant',{pal:'Solar',s:2.6,rx:-PI/2,hold:true,loop:true,prio:1,follow:()=>!e.dead&&{x:e.x,y:gY(e.x,e.z)+.25,z:e.z}});try{titleCard('THE PROPHECY','The Echo kneels','“You are not the first Draco Warrior. You are the first one who went back.”')}catch(x){}}};
BTICK.aurealavar=(e,dt)=>{if(e.storm>0){e.storm-=dt;e.noAtk=1;e.sk-=dt;if(e.sk<=0&&e.al5){e.sk=1.6;const a=e.al5[Math.floor(Math.random()*2)];telegraph(a.x,a.z,2.2,1.2,()=>{if(Math.hypot(P.x-a.x,P.z-a.z)<3.4&&!P.dead){e.sh5++;nv('Aegis',{pal:'Solar',s:.85,x:a.x,y:gY(a.x,a.z)+1.3,z:a.z,life:1.1,dur:1.1});try{dmgNum(a.x,gY(a.x,a.z)+3,a.z,'SHIELDED','crit');sparks.ring(a.x,gY(a.x,a.z)+1.5,a.z,0xffd27a,24,4,.3,.5)}catch(x){}}else{e.hit5++;boomAt(a.x,a.z,2.2,e.dmg*.6,0xffd27a);try{dmgNum(a.x,gY(a.x,a.z)+3,a.z,(a.k==='mirel'?'MIREL':'CORVANE')+' IS HIT','')}catch(x){}}},0xffd27a)}
  if(e.storm<=0){e.noAtk=0;e.invuln4=0;for(const a of e.al5||[])try{RT.root.remove(a.m)}catch(x){}e.al5=null;if(e.sh5>=e.hit5){e.stun=Math.max(e.stun||0,3);e.expo4=TIME+8;good5('You answered with care. <b>The Echo is open to you.</b>')}else{e.hp=Math.min(e.max,e.hp+e.max*.08);say5(e,'heals on the answer you did not give.')}}}};
onClear(()=>{for(const e of ENEM)if(e.al5)for(const a of e.al5)try{RT.root.remove(a.m)}catch(x){}});
/* Vorthaxis: the Order arrives (stand near a dragon for its gift), platforms are dragged away, and at the last every player rises as a Draco Warrior */
PHENTER.vorthaxis=(e,ph)=>{ph5(e,ph);const[cx,cz]=arC(e),A=arenaOf(e);
 if(ph===2){e.ord5=[['pyrellion',-1,'FIRE · +25% damage'],['solvanyr',0,'LIGHT · regenerate'],['grauvoth',1,'STONE · −25% damage taken']].map(([k,s,txt])=>{const x=cx+s*((A.x1-A.x0)/2-3),z=s===0?A.z1-4:cz;let m=null;try{m=mkModel5(k);m.userData.clip='hover';m.scale.multiplyScalar(.7);m.position.set(x+s*6,gY(x,z)+3,z+(s===0?6:0));m.rotation.y=Math.atan2(cx-x,cz-z);RT.root.add(m)}catch(q){}const PALG={pyrellion:'Ember',solvanyr:'Solar',grauvoth:'Mint'};const g5=nv('Seraph Halo',{pal:PALG[k],s:1.7,ground:true,...nvAt(x,z),hold:true,loop:true,prio:1});return{k,x,z,m,txt,g5}});
  good5('<b>The Order arrives.</b> Stand near a dragon to take its gift.')}
 if(ph===3){e.drag5=1;say5(e,'drags the sky apart. <b>Go back for whoever falls.</b>')}
 if(ph===4){e.drag5=0;P.draco5=1;nv('Radiant Mantle',{pal:'Void',s:.8,loop:true,hold:true,prio:1,follow:()=>P.draco5&&!P.dead&&{x:P.x,y:P.y+1.1,z:P.z}});try{titleCard('RISE OF THE DRACO WARRIORS','Every one of you','Wings of light: hold jump to glide · +30% damage');if(typeof K5!=='undefined'&&K5.free)K5.free()}catch(q){}}};
BTICK.vorthaxis=(e,dt)=>{const was=P.ordG5;P.ordG5=null;if(e.ord5)for(const o of e.ord5){if(o.m)o.m.position.y=gY(o.x,o.z)+3+Math.sin(TIME*1.3+o.x)*.4;if(Math.hypot(P.x-o.x,P.z-o.z)<8)P.ordG5=o.k}
 if(P.ordG5!==was){if(e.mant5){e.mant5.stop();e.mant5=null}if(P.ordG5)e.mant5=nv('Radiant Mantle',{pal:{pyrellion:'Ember',solvanyr:'Solar',grauvoth:'Mint'}[P.ordG5],s:.72,loop:true,hold:true,prio:1,follow:()=>({x:P.x,y:P.y+1.05,z:P.z})})}
 if(P.ordG5==='solvanyr'&&!P.dead)P.hp=Math.min(P.max,P.hp+P.max*.02*dt);
 if(e.drag5){e.dg=(e.dg||3)-dt;if(e.dg<=0){e.dg=3.4;const A=arenaOf(e),side=Math.random()<.5?A.x0+6:A.x1-6,z=rr(A.z0+6,A.z1-6);rectTele(side,z,10,10,0,1.6,0xb04dff,()=>holeAt(side,z,9,8))}}};
onClear(()=>{P.draco5=0;P.ordG5=null;for(const e of ENEM)if(e.ord5)for(const o of e.ord5)try{RT.root.remove(o.m)}catch(x){}});
{const _hp=hurtPlayer;hurtPlayer=function(dmg){try{if(P.ordG5==='grauvoth')arguments[0]=dmg*.75}catch(x){}return _hp.apply(this,arguments)}}
{const _h=hitE;hitE=function(e,dmg,o){try{if(dmg>0){if(P.ordG5==='pyrellion')dmg*=1.25;if(P.draco5)dmg*=1.3}}catch(x){}return _h.call(this,e,dmg,o)}}
/* the Draco blessing: hold jump in the air to glide on wings of light */
onTick(dt=>{if(!P.draco5||P.dead)return;if(!P.grounded&&P.vy<0&&K.Space)P.vy=Math.max(P.vy,-2)});

/* ---- g14_b5champs.js ---- */
/* =====================================================================================================
   BOOK V · CHAMPIONS · Kaedrin Vey, the Draco Warrior (two forms: Corinthian and Draco, with the Flaritivan Ascension between
   them), Mirel of the Lowfields and Corvane, the Tallied. Keys 1, 2, 3, 4, E, F with the basic combo, block and roll.
   Kaedrin joins when Chapter XXIX is cleared, Mirel with Chapter XXXIII and Corvane with Chapter XXXIV (or for stars).
   ===================================================================================================== */
const K5K=['kaedrin','mirel','corvane'];
const W5=B5D.WARRIOR,FC=W5.forms.find(f=>f.key==='kaedrin'),FD=W5.forms.find(f=>f.key==='kaedrinDraco'),CH5C=Object.fromEntries((B5D.CHAMPS||[]).map(c=>[c.key,c]));
const PAL5C={kaedrin:{armor:0xf1ecfb,trim:0xd9b8ff,cloth:0x4a2a8a,glow:0xb04dff,hair:0xeae6f8,skin:0xe2b896},mirel:{armor:0x7a6a4a,trim:0xc8913a,cloth:0x8a6a4a,glow:0xffb347,hair:0x6a4a2a,skin:0xd8a880},corvane:{armor:0xdfe6f0,trim:0xc8913a,cloth:0x2a3a6a,glow:0xb04dff,hair:0x6a6a7a,skin:0xd0a080}};
const SIM5={kaedrin:'leander',mirel:'seraphine',corvane:'dante'},TIP5={kaedrin:[0,0,1.5],mirel:[0,0,1.25],corvane:[0,0,1.7]};
/* Kaedrin's model follows his form: the Draco build only while he is transformed (K5.next is set just for that rebuild) */
const K5={form:'kaedrin',next:null};
H.CHK.push(...K5K);
for(const k of K5K){H.CHP[k]=Object.assign({},PAL5C[k]);H.CHBUILD[k]=m=>{const draco=k==='kaedrin'&&K5.next==='draco';const g=draco?mkModel5('kaedrinDraco',{}):mkModel5(k,{},m);const R0=rigUp(g);
  try{if(!R0.tip){const w=(g.userData.parts||{}).weapon||R0.handR;const t=new THREE.Object3D();t.position.set(...TIP5[k]);w.add(t);R0.tip=t}if(!R0.tipL&&R0.handL){const t=new THREE.Object3D();R0.handL.add(t);R0.tipL=t}}catch(e){}
  try{const R=g.userData.rig;if(R&&R.o)H.poseApply(R,Object.assign(H.PZ(),H.STANCE[k]||{}))}catch(e){}return g};
 H.STANCE[k]=Object.assign({},H.STANCE[SIM5[k]]||{});H.LOCO[k]=Object.assign({},H.LOCO[SIM5[k]]||{leg:.9,arm:.3,lean:.12,bob:.05});H.CLX[k]=Object.assign({},H.CLX[SIM5[k]]||{})}
Object.assign(H.HGT2,{kaedrin:2.0,mirel:1.85,corvane:2.0});
Object.assign(H.STANCE.kaedrin,{Rx:-.5,re:-.9,Rz:.15,Lx:-.2,Lz:.15});Object.assign(H.STANCE.mirel,{Rx:-.35,re:-.9,Rz:.1,Lx:-.15,Lz:.15});Object.assign(H.STANCE.corvane,{Rx:-.4,re:-.8,Rz:.12,Lx:-1.0,le:-.6,Ly:.3});
const ab5=(list,i,id,icon,col,clip,dur,rel,fn,o)=>{const a=list[i]||{n:id,d:'',cd:8};return AB(id,a.n,a.cd,icon,col,a.d,clip,dur,[[rel,fn]],Object.assign({mp:Math.round(12+a.cd*1.2)},o||{}))};
const VI5=0xb04dff,OR5=0xff8a2a,LMP=0xffb347,LDG=0xd9b8ff;

/* ---------- passives that change how hits land and how hits are taken ---------- */
{const _h=hitE;hitE=function(e,dmg,o){try{if(e&&!e.dead&&dmg>0){
  if(iam('kaedrin')){if(!P.grounded&&K5.form==='kaedrin')dmg*=1.15;if(K5.emp>0){dmg*=1.5}P.heart5=Math.min(100,(P.heart5||0)+(o&&o.big?4:2))}
  if(e.mark5>TIME)dmg*=1.2;
  if(iam('mirel')&&(e.kind==='fearling'||e.kind==='fearlet'||e.kind==='weepingmask'||e.kind==='dreadmire')&&Math.hypot(e.x-P.x,e.z-P.z)<6)dmg*=1.15;
  if(iam('corvane')&&P.recT5>TIME)dmg*=1+.1*(P.rec5||0)}}catch(x){}return _h.call(this,e,dmg,o)}}
{const _hp=hurtPlayer;hurtPlayer=function(dmg,sx,sz){try{
  if(iam('kaedrin')&&P.ward5>TIME&&sx!==undefined){const dx=sx-P.x,dz=sz-P.z,l=Math.hypot(dx,dz)||1;if((dx*Math.sin(P.face)+dz*Math.cos(P.face))/l>.25){try{dmgNum(P.x,P.y+2.2,P.z,'WARDED','');sparks.emit(P.x+Math.sin(P.face),P.y+1.3,P.z+Math.cos(P.face),VI5,8,4,.2,.3,-2)}catch(x){}return false}}
  if(iam('corvane')){if(P.block)P.tally5=Math.min(5,(P.tally5||0)+1);if(P.call5>TIME)arguments[0]=dmg*.7}
  if(P.lant5&&TIME<P.lant5.t&&Math.hypot(P.x-P.lant5.x,P.z-P.lant5.z)<10)arguments[0]=arguments[0]*.7}catch(x){}return _hp.apply(this,arguments)}}

/* =====================================================================  KAEDRIN VEY · THE DRACO WARRIOR  ===================================================================== */
const ring5=(col,r,y)=>{try{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.05,4,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9}));m.rotation.x=PI/2;m.position.set(P.x,P.y+(y||1.2),P.z);RT.root.add(m);let t=0;TMR.push({t:0,fn:function st(){t+=.03;m.scale.setScalar(1+t*2);m.material.opacity=.9*(1-t);if(t<1)TMR.push({t:.03,fn:st});else RT.root.remove(m)}})}catch(e){}};
/* the transformation: a spiral of violet and orange fire, a white flash and a shockwave, and he steps out with wings open */
/* v1.9.6: a recruited Kaedrin transforms on his own. Allies run their abilities with the player's code (P and Hero.key briefly swapped to them),
   so his transformation used to rebuild the player's model and rewrite the shared Kaedrin kit: the player transformed instead of him,
   with broken animations, and the player's own transformation changed the ally's abilities. Now an ally Kaedrin has his own kit copy,
   his own model swap and his own 20 s timer, and the player's Kaedrin is never touched. */
const k5Kit=up=>Object.assign({},KITS.kaedrin,{combo:up?K5.dra.combo:K5.cor.combo,ab:up?K5.dra.ab:K5.cor.ab,role:up?'The Draco Warrior · Draco Form':'The Draco Warrior · Corinthian Form'});
function k5AllySwap(a,to,free){const up=to==='draco';if((a.k5form==='draco')===up)return;a.k5form=up?'draco':'cor';a.K=k5Kit(up);
 try{K5.next=up?'draco':null;const g2=buildChar('kaedrin',palFor('kaedrin'));K5.next=null;const rig=g2.userData.rig;HUB.poseApply(rig,Object.assign(HUB.PZ(),HUB.STANCE.kaedrin||{}));try{HUB.outlineify(g2)}catch(e){}
  const old=a.g;g2.position.copy(old.position);g2.rotation.copy(old.rotation);g2.scale.copy(old.scale);if(a.plate){old.remove(a.plate);g2.add(a.plate);a.plate.position.set(0,(g2.userData.hgt||1.9)+.65,0)}
  if(old.parent){old.parent.add(g2);old.parent.remove(old)}try{HUB.disposeTree(old)}catch(e){}a.g=g2;a.R=rig;if(typeof AKC!=='undefined'&&AKC===a)HR=rig;
  a.b={aL:rig.armL?rig.armL.rotation.x:0,aR:rig.armR?rig.armR.rotation.x:0,lL:rig.legL?rig.legL.rotation.x:0,lR:rig.legR?rig.legR.rotation.x:0};a.act=null;if(a.ps)a.ps.act=null}catch(e){K5.next=null;console.warn('[k5 ally swap]',e)}
 a.pcd=a.pcd||{};if(up){a.k5t=20;a.pcd.release=1;if(!free)a.pcd.ascend=45*1.45}else{a.k5t=0;a.pcd.ascend=Math.max(a.pcd.ascend||0,free?0:45*1.45)}
 try{const x=a.x,y=a.y,z=a.z;pillarFx(x,z,up?OR5:VI5,3);if(up){nv('Phoenix Heart',{pal:'Void',s:1.1,ground:true,...nvAt(x,z),life:2,prio:1});nv('Crown Break',{pal:'Ember',s:1,x,y:y+1.3,z,prio:1})}else nv('Warp Jump',{pal:'Dream',s:.75,x,y:y+1.2,z,dur:1.2});
  if(up)dmgNum(x,y+2.6,z,'DRACO FORM','crit')}catch(e){}}
/* an ally Kaedrin keeps his own kit from the moment he joins, and drops back to his Corinthian form when his 20 s run out or he goes down */
onTick(dt=>{try{if(typeof ALY==='undefined')return;for(const a of ALY){if(a.hero!=='kaedrin')continue;if(!a.k5form){a.k5form='cor';a.K=k5Kit(false)}
  if(a.k5form==='draco'){a.k5t-=dt;if(a.k5t<=0||a.down>0)akCtx2(a,()=>k5AllySwap(a,'cor'))}}}catch(e){}});
function k5Swap(to,free){if(typeof AKC!=='undefined'&&AKC){if(AKC.hero==='kaedrin')k5AllySwap(AKC,to,free);return}if(!iam('kaedrin'))return;const up=to==='draco';K5.form=up?'kaedrinDraco':'kaedrin';const K=KITS.kaedrin;K.combo=up?K5.dra.combo:K5.cor.combo;K.ab=up?K5.dra.ab:K5.cor.ab;K.role=up?'The Draco Warrior · Draco Form':'The Draco Warrior · Corinthian Form';
 const saved=Object.assign({},P.cd);try{K5.next=up?'draco':null;heroG.userData.key='__k5';ensureHero();K5.next=null;applyKit()}catch(e){K5.next=null;console.warn('[k5 swap]',e)}
 for(const k in saved)if(P.cd[k]!==undefined||K.ab.some(a=>a.id===k))P.cd[k]=saved[k];
 if(up){K5.t=20;P.cd.release=1;if(!free)P.cd.ascend=45}else{K5.t=0;P.cd.ascend=Math.max(P.cd.ascend||0,free?0:45)}
 try{aoe(P.x,P.z,5,(up?24:12)*P.pm,{kb:9,col:up?OR5:LDG});pillarFx(P.x,P.z,up?OR5:VI5,3);if(up){nv('Phoenix Heart',{pal:'Void',s:1.25,ground:true,...nvAt(P.x,P.z),life:2.2,prio:1});nv('Crown Break',{pal:'Ember',s:1.15,x:P.x,y:P.y+1.3,z:P.z,prio:1})}else nv('Warp Jump',{pal:'Dream',s:.8,x:P.x,y:P.y+1.2,z:P.z,dur:1.2});CY.shake=Math.max(CY.shake,.6);
  if(up)titleCard('FLARITIVAN ASCENSION','Kaedrin and Vey, as one','Draco Form · fly with jump · 20 s');sfx(up?140:420,1.2,'sawtooth',.06,up?260:-200)}catch(e){}}
try{window.B4K5={get form(){return K5.form},swap:(t,f)=>k5Swap(t,f)}}catch(e){}
K5.free=()=>{if(typeof AKC!=='undefined'&&AKC){if(AKC.hero==='kaedrin')k5AllySwap(AKC,'draco',true);return}if(iam('kaedrin')&&K5.form!=='kaedrinDraco')k5Swap('draco',true)};
onTick(dt=>{if(!iam('kaedrin')||!heroG)return;
 if(K5.form==='kaedrinDraco'){K5.t-=dt;if(K5.t<=0||P.dead)k5Swap('cor')}
 /* Feather-Light (hover on the sails up to 3 s) and, as a dragon, real flight: hold jump to rise, release to glide */
 const air=!P.grounded&&!P.dead;if(!air)K5.hov=0;
 if(air&&K.Space){if(K5.form==='kaedrinDraco'){if(P.y<gY(P.x,P.z)+9)P.vy=Math.max(P.vy,5.5);else P.vy=Math.max(P.vy,0)}else if((K5.hov||0)<3){K5.hov=(K5.hov||0)+dt;P.vy=Math.max(P.vy,0)}}
 else if(air&&K5.form==='kaedrinDraco'&&P.vy<0)P.vy=Math.max(P.vy,-3);
 try{heroG.userData.clip=air?(K5.form==='kaedrinDraco'?'hover':'hover'):'idle'}catch(e){}
 if(K5.emp>0)K5.emp-=dt});
const CORK={combo:[AX('thrust',.42,.45,()=>{lineHit(3.6,1.5,12*P.pm,{kb:3,col:VI5});slashFx('t',VI5,3.4)}),AX('sweep',.42,.45,()=>{melee(13,{type:'h',r:3.2,arc:160,kb:4,col:LDG})}),
  AX('spin',.6,.5,()=>{melee(18,{type:'s',r:3.4,arc:360,kb:7,col:VI5,big:1});fxRing(VI5,3.2,.4)},{cancel:.7})],
 ab:[ab5(FC.abilities,0,'starline','✦','#d9b8ff','thrust',.45,.12,()=>{const L=inFront(8,40);lineHit(8,1.8,16*P.pm,{kb:1,col:VI5});for(const e of L)sl4(e,2,.3);nv('Blink Echo',{pal:'Void',x:P.x+Math.sin(P.face)*4,y:P.y+1.1,z:P.z+Math.cos(P.face)*4,yaw:nvFace(P.face)+PI,sv:[2.4,.9,.9],dur:.9});dashP(8,.2,{inv:.25,trail:VI5})}),
  ab5(FC.abilities,1,'scriptward','◎','#d9b8ff','castUp',.5,.2,()=>{P.ward5=TIME+3;/* a shield of turning script in front of him (Nova · Iris Lock) */nv('Iris Lock',{pal:'Void',s:.5,loop:true,life:3,prio:1,follow:()=>P.ward5>TIME&&!P.dead&&{x:P.x+Math.sin(P.face)*1,y:P.y+1.3,z:P.z+Math.cos(P.face)*1,yaw:P.face}})}),
  ab5(FC.abilities,2,'census','⟲','#d9b8ff','release',.5,.25,()=>{const f=P.face,sx=P.x,sz=P.z;proj({sp:26,life:.46,dmg:14*P.pm,col:LDG,size:.32,kb:2,pierce:9,dir:f});for(const e of inFront(12,30)){e.mark5=TIME+5;try{dmgNum(e.x,e.y+e.h+.3,e.z,'MARKED','')}catch(x){}}
   TM(.48,()=>{/* the glaive comes back along the same line, cutting again */for(const e of ENEM){if(e.dead||(e.boss&&!e.engaged))continue;const dx=e.x-sx,dz=e.z-sz,al=dx*Math.sin(f)+dz*Math.cos(f),pe=Math.abs(dx*Math.cos(f)-dz*Math.sin(f));if(al>0&&al<12&&pe<1.6+(e.r||.5))hitE(e,10*P.pm,{kb:1})}try{for(let i=1;i<7;i++)VX.puff('glow',v3(sx+Math.sin(f)*i*2,P.y+1.3,sz+Math.cos(f)*i*2),v3(0,0,0),.25,.4,.2,VI5,.8)}catch(q){}})}),
  ab5(FC.abilities,3,'halolance','☄','#b04dff','castUp',1.6,.2,()=>{K5.lance=1.5;K5.lt=0;nv('Helix Drive',{pal:'Void',sv:[4.4,.95,.95],life:1.6,loop:true,follow:()=>K5.lance>0&&{x:P.x+Math.sin(P.face)*7.6,y:P.y+1.35,z:P.z+Math.cos(P.face)*7.6,yaw:nvFace(P.face)}})}),
  ab5(FC.abilities,4,'ascend','🐉','#ff8a2a','castUp',.6,.4,()=>k5Swap('draco')),
  AB('emberheart','Ember Heart',24,'❤','#ff8a2a','Release the Ember Heart your hits have stored: heal up to 25% of your health and burst 5 m of ember fire. Needs a third of a heart.','castDown',.6,[[.35,()=>{const h=P.heart5||0;if(h<33){try{toast('The <b>Ember Heart</b> is not warm enough yet ('+Math.round(h)+'%).','bad')}catch(e){}P.cd.emberheart=1;return}P.heart5=0;healP(P.max*.25*h/100);aoe(P.x,P.z,5,(14+h*.22)*P.mm,{kb:6,mag:1,col:OR5});pillarFx(P.x,P.z,OR5,3);nv('Solar Flare',{pal:'Ember',s:1.4,ground:true,...nvAt(P.x,P.z)})}]],{mp:20})]};
onTick(dt=>{if(K5.lance>0){K5.lance-=dt;K5.lt-=dt;if(K5.lt<=0){K5.lt=.22;lineHit(15,2,10*P.mm,{kb:4,mag:1,col:VI5});try{for(let i=1;i<8;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;VX.puff('glow',v3(x,P.y+1.4,z),v3(0,0,0),.25,.5,.2,i%2?VI5:0xffffff,.8)}}catch(e){}}if(!iam('kaedrin')||P.dead)K5.lance=0}});
const DRAK={combo:[AX('punch',.34,.4,()=>{melee(13,{type:'h',r:2.6,arc:120,kb:3,col:OR5})}),AX('punch',.34,.4,()=>{melee(14,{type:'h',r:2.6,arc:120,kb:3,col:VI5})}),AX('punch',.34,.4,()=>{melee(15,{type:'h',r:2.6,arc:120,kb:4,col:OR5})}),
  AX('slashR',.55,.48,()=>{melee(22,{type:'h',r:3,arc:150,kb:6,col:OR5,launch:5,big:1});fxRing(OR5,2.6,.4)},{cancel:.7})],
 ab:[ab5(FD.abilities,0,'talon','⇡','#ff8a2a','punch',.5,.2,()=>{for(const e of inFront(4,120)){hitE(e,22*P.pm,{kb:2,launch:7});}P.vy=Math.max(P.vy||0,8);P.grounded=false;slamFx(P.x,P.z,OR5,2);nv('Spiral Dash',{pal:'Ember',s:.9,rz:PI/2,x:P.x+Math.sin(P.face),y:P.y+1.6,z:P.z+Math.cos(P.face),dur:.8})}),
  ab5(FD.abilities,1,'drakedive','⤓','#ff8a2a','leap',.9,.1,()=>{const t=aimGround(12,7),dx=t.x-P.x,dz=t.z-P.z,T=.6;P.face=FACE(dx,dz);P.leap={t:0,T,vx:dx/T,vz:dz/T,land:()=>{aoe(P.x,P.z,6,30*P.pm*(K5.emp>0?1.5:1),{kb:5,big:1,col:OR5});slamFx(P.x,P.z,OR5,6);nv('Meteor Dive',{pal:'Ember',s:2,ground:true,...nvAt(P.x,P.z),dur:1.3});const x=P.x,z=P.z;zone2({x,z,r:3.4,T:3,tick:.3,col:OR5,tickFn:()=>{for(const e of enemiesIn(x,z,3.4))sl4(e,.4,.45)}});CY.shake=Math.max(CY.shake,.6)}};P.vy=Math.max(P.vy||0,10);P.grounded=false}),
  ab5(FD.abilities,2,'aetherblast','✸','#b04dff','castUp',1.3,.15,()=>{K5.blast=1.2;K5.bt=0;nv('Flame Jet',{pal:'Void',sv:[4.2,1.15,1.15],dur:1.25,follow:()=>K5.blast>0&&{x:P.x+Math.sin(P.face)*7,y:P.y+1.3,z:P.z+Math.cos(P.face)*7,yaw:nvFace(P.face)}})}),
  ab5(FD.abilities,3,'fireball','☄','#ff8a2a','release',.5,.28,()=>{for(let i=0;i<3;i++){const a=P.face+(i-1)*.22;proj({sp:22,life:.9,dmg:16*P.mm,col:i===1?OR5:VI5,size:.3,kb:4,dir:a,mag:1,expl:2.5,explDmg:12*P.mm})}}),
  ab5(FD.abilities,5,'release','⇣','#d9b8ff','castDown',.4,.2,()=>{P.heart5=Math.min(100,(P.heart5||0)+Math.max(0,K5.t)*2.5);k5Swap('cor')}),
  ab5(FD.abilities,4,'nova','✺','#ff8a2a','castUp',1.1,.55,()=>{P.vy=Math.max(P.vy||0,9);P.grounded=false;TM(.35,()=>{aoe(P.x,P.z,10,60*P.mm,{kb:12,mag:1,big:1,col:OR5});slamFx(P.x,P.z,OR5,10);pillarFx(P.x,P.z,VI5,5);nv('Quasar Bloom',{pal:'Void',s:2.6,ground:true,...nvAt(P.x,P.z),prio:1});nv('Crown Break',{pal:'Ember',s:2.2,x:P.x,y:P.y+1.5,z:P.z,prio:1});CY.shake=Math.max(CY.shake,1)})},{mp:40})]};
onTick(dt=>{if(K5.blast>0){K5.blast-=dt;K5.bt-=dt;if(K5.bt<=0){K5.bt=.2;lineHit(14,2.2,12*P.mm,{kb:3,mag:1,col:OR5});try{for(let i=1;i<7;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;VX.puff('glow',v3(x,P.y+1.3,z),v3(0,0,0),.3,.45,.2,i%2?VI5:OR5,.85)}}catch(e){}}if(!iam('kaedrin')||P.dead)K5.blast=0}
 /* the Aether Furnace: a full heart empowers the next Draco ability */
 if(iam('kaedrin')&&K5.form==='kaedrinDraco'&&(P.heart5||0)>=100&&!(K5.emp>0)){P.heart5=0;K5.emp=6;try{dmgNum(P.x,P.y+2.6,P.z,'FURNACE FULL','crit')}catch(e){}}});
K5.cor=CORK;K5.dra=DRAK;
KITS.kaedrin={name:'Kaedrin Vey',role:'The Draco Warrior · Corinthian Form',desc:W5.name+', '+W5.title+'. '+W5.origin+' Passive Feather-Light: hold jump in the air to hover on the aether sails for up to 3 s; attacks while airborne deal 15% more. Every hit warms the Ember Heart. Flaritivan Ascension (E) becomes the Draco Form for 20 s: fly with jump, hand-to-hand bursts and aether fire; a full Furnace empowers the next ability.',
 st:ST(175,20,24,20,1.06,1.05),mana:130,mrate:10,imp:'impactMagic',block:{parry:.24,cd:.7},combo:CORK.combo,ab:CORK.ab};

/* =====================================================================  MIREL OF THE LOWFIELDS · LAMPWRIGHT  ===================================================================== */
const MI=CH5C.mirel;let LANT5=null;
KITS.mirel={name:MI.name,role:MI.role,desc:MI.name+', '+MI.title+'. '+MI.origin+' Passive Lamplight: you heal slowly while the lamp burns, and fear foes near you are slowed and take 15% more damage.',
 st:ST(150,14,12,26,1.02,1.0),mana:150,mrate:12,imp:'impactMagic',block:{parry:.2,cd:.65},
 combo:[AX('slashR',.42,.45,()=>{melee(11,{type:'h',r:2.6,arc:130,kb:3,col:0xc8913a})}),AX('slashL',.42,.45,()=>{melee(12,{type:'h',r:2.6,arc:130,kb:3,col:0xc8913a})}),
  AX('sweep',.6,.5,()=>{melee(16,{type:'h',r:3.2,arc:200,kb:5,col:LMP,big:1});const[x,z]=fwdPt(2);zone2({x,z,r:1.6,T:1.6,tick:.4,col:LMP,tickFn:()=>{for(const e of enemiesIn(x,z,1.6))hitE(e,4*P.mm,{mag:1,kb:0})}})},{cancel:.7})],
 ab:[ab5(MI.abilities,0,'lantern','🏮','#ffb347','release',.5,.3,()=>{const t=aimGround(10,8);const x=t.x,z=t.z;try{lob4(P.x,P.y+1.6,P.z,x,z,.45,2,'shell',LMP,0,()=>{})}catch(e){}TM(.45,()=>{zone2({x,z,r:3,T:3,tick:.4,col:LMP,tickFn:()=>{for(const e of enemiesIn(x,z,3))hitE(e,7*P.mm,{mag:1,kb:0});if(Math.hypot(P.x-x,P.z-z)<3.2)healP(P.max*.012)}});nv('Firefly Lantern',{pal:'Sun',s:.95,ground:true,...nvAt(x,z),life:3,loop:true})})}),
  ab5(MI.abilities,1,'askground','❦','#9dff7a','castDown',.7,.35,()=>{for(const e of enemiesIn(P.x,P.z,4)){e.stun=Math.max(e.stun||0,e.boss?.3:1.5);hitE(e,10*P.mm,{mag:1,kb:0})}nv('Ivy Ascent',{pal:'Venom',s:1.7,ground:true,...nvAt(P.x,P.z)});try{toast('<b>Ask the Ground</b>: the roots hold them.','good')}catch(e){}}),
  ab5(MI.abilities,2,'hearthsong','♫','#ffb347','pray',.9,.3,()=>{P.slow4=0;for(let i=0;i<5;i++)TM(i*.5,()=>{if(!P.dead)healP(P.max*.05)});pillarFx(P.x,P.z,LMP,7);nv('Life Pulse',{pal:'Solar',s:.55,face:'cam',loop:true,life:2.5,follow:()=>({x:P.x,y:P.y+2.9,z:P.z})})}),
  ab5(MI.abilities,3,'unmask','☀','#ffd27a','castUp',.6,.25,()=>{for(const e of inFront(8,60)){const fear=/fear|mask|dreadmire/.test(e.kind);if(fear||e.kind==='censusward')e.stun=Math.max(e.stun||0,e.boss?.4:(fear?1.5:1));hitE(e,(fear?18:12)*P.mm,{mag:1,kb:2})}slashFx('h',0xffd27a,8);nv('Flame Jet',{pal:'Solar',sv:[2.5,1.5,1.5],x:P.x+Math.sin(P.face)*4.2,y:P.y+1.5,z:P.z+Math.cos(P.face)*4.2,yaw:nvFace(P.face),dur:1})}),
  ab5(MI.abilities,4,'harvest','⟳','#c8913a','spin',.6,.3,()=>{for(const e of enemiesIn(P.x,P.z,3.5)){hitE(e,16*P.pm,{kb:0});if(!e.boss){const dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;e.kx+=dx/l*4;e.kz+=dz/l*4}sl4(e,1.5,.4)}fxRing(0xc8913a,3.5,.4);nv('Crescent Sweep',{pal:'Solar',s:1.5,x:P.x,y:P.y+1.1,z:P.z,yaw:nvFace(P.face),dur:.7})}),
  ab5(MI.abilities,5,'everyone','✺','#ffb347','pray',1,.5,()=>{const x=P.x,z=P.z;LANT5={x,z,t:6};P.lant5={x,z,t:TIME+6};nv('Lotus Awakening',{pal:'Sun',s:2.4,ground:true,...nvAt(x,z),life:6,loop:true,prio:1});for(const a of[0,PI])nv('Firefly Lantern',{pal:'Solar',s:1.1,ground:true,...nvAt(x+Math.sin(a+.6)*6,z+Math.cos(a+.6)*6),life:6,loop:true});
   zone2({x,z,r:10,T:6,tick:.5,col:LMP,tickFn:()=>{for(const e of enemiesIn(x,z,10)){hitE(e,6*P.mm,{mag:1,kb:0});sl4(e,.6,.35)}if(Math.hypot(P.x-x,P.z-z)<10)healP(P.max*.02)}});try{titleCard('EVERYONE CAME LOOKING','The Lowfield lanterns rise','')}catch(e){}},{mp:40})]};
onTick(dt=>{if(!iam('mirel')||P.dead)return;P.hp=Math.min(P.max,P.hp+P.max*.006*dt);for(const e of ENEM)if(!e.dead&&/fear|mask/.test(e.kind)&&Math.hypot(e.x-P.x,e.z-P.z)<6)sl4(e,.3,.3)});

/* =====================================================================  CORVANE, THE TALLIED · LEGION CAPTAIN  ===================================================================== */
const CV=CH5C.corvane;
const recount=()=>{P.rec5=P.tally5||0;P.tally5=0;P.recT5=TIME+1.4;if(P.rec5)try{dmgNum(P.x,P.y+2.5,P.z,'RECOUNT ×'+P.rec5,'crit')}catch(e){}};
KITS.corvane={name:CV.name,role:CV.role,desc:CV.name+', '+CV.title+'. '+CV.origin+' Passive Recount: every hit you block adds a tally to the ledger-shield (up to 5); your next ability spends them for 10% more damage each.',
 st:ST(210,30,22,10,.98,1.0),mana:110,mrate:9,imp:'impactSteel',block:{parry:.3,cd:.6},
 combo:[AX('thrust',.42,.45,()=>{lineHit(3.8,1.4,13*P.pm,{kb:3,col:VI5});slashFx('t',VI5,3.6)}),AX('thrust',.42,.45,()=>{lineHit(3.8,1.4,13*P.pm,{kb:3,col:VI5});slashFx('t',VI5,3.6)}),
  AX('punch',.6,.48,()=>{melee(18,{type:'h',r:2.6,arc:120,kb:9,col:LDG,big:1})},{cancel:.7})],
 ab:[ab5(CV.abilities,0,'record','➶','#b04dff','thrust',.5,.15,()=>{recount();const L=inFront(6.5,30).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));if(L[0]){L[0].mark5=TIME+5;try{dmgNum(L[0].x,L[0].y+L[0].h+.4,L[0].z,'OF RECORD','crit')}catch(e){}}lineHit(6.5,1.6,18*P.pm,{kb:4,col:VI5});nv('Drill Rush',{pal:'Void',sv:[1.8,.8,.8],x:P.x+Math.sin(P.face)*3,y:P.y+1.2,z:P.z+Math.cos(P.face)*3,yaw:nvFace(P.face),dur:.8});dashP(6,.22,{trail:VI5})}),
  ab5(CV.abilities,1,'ledgerwall','▥','#d9b8ff','castDown',.6,.3,()=>{recount();const[x,z]=fwdPt(2.2);raiseWall(x,z,P.face+PI/2,4,2.6,3,'light');P.ward5c=TIME+3}),
  ab5(CV.abilities,2,'strike','⛨','#b04dff','punch',.55,.3,()=>{recount();for(const e of inFront(4,80)){e.stun=Math.max(e.stun||0,e.boss?.3:(e.mark5>TIME?2:1));hitE(e,20*P.pm,{kb:6})}slamFx(P.x+Math.sin(P.face)*2,P.z+Math.cos(P.face)*2,VI5,3);nv('Thunder Drum',{pal:'Void',s:1.15,ground:true,...nvAt(P.x+Math.sin(P.face)*2,P.z+Math.cos(P.face)*2),dur:1})}),
  ab5(CV.abilities,3,'censuscall','📣','#b04dff','shout',.6,.25,()=>{recount();P.call5=TIME+2.5;for(const e of enemiesIn(P.x,P.z,9)){e.aggro=true;e.cd=Math.min(e.cd||0,.3);e.taunt5=TIME+2.5}fxRing(VI5,9,.3);nv('Bass Cathedral',{pal:'Void',s:1.7,ground:true,...nvAt(P.x,P.z),life:2.5,loop:true});try{toast('<b>Census Call</b>: they answer to you now.','good')}catch(e){}}),
  ab5(CV.abilities,4,'rewrite','✎','#ffd27a','castUp',.6,.3,()=>{P.slow4=0;P.stunT=0;healP(P.max*.12);nv('Revive Beacon',{pal:'Solar',s:1.25,ground:true,...nvAt(P.x,P.z)})}),
  ab5(CV.abilities,5,'march','⚑','#b04dff','castUp',.9,.4,()=>{recount();const f=P.face,sx=P.x,sz=P.z,hit=new Set();try{titleCard('THE UNCOUNTED MARCH','Everyone the ledger left out','')}catch(e){}
   for(let i=0;i<7;i++)TM(i*.2,()=>{const d=2+i*2,x=sx+Math.sin(f)*d,z=sz+Math.cos(f)*d;for(const e of enemiesIn(x,z,3)){if(!e.boss){e.kx+=Math.sin(f)*8;e.kz+=Math.cos(f)*8}if(!hit.has(e)){hit.add(e);hitE(e,34*P.pm,{kb:4})}}
    try{const m=wallMesh('light',5,2.2,.4);m.position.set(x,gY(x,z),z);m.rotation.y=f+PI/2;RT.root.add(m);TMR.push({t:.35,fn:()=>{try{RT.root.remove(m)}catch(q){}}})}catch(q){}})},{mp:40})]};

/* ---------- registration in the other tables (hero select, shop, AI allies, dialogue, training) ---------- */
try{STORDER.push(...K5K)}catch(e){}
try{Object.assign(TRK,{kaedrin:['tip'],mirel:['tip'],corvane:['tip']})}catch(e){}
try{HERO_BASES.push(...K5K)}catch(e){}
try{Object.assign(UNL.PRICE,{kaedrin:1500,mirel:1500,corvane:1500})}catch(e){}
try{Object.assign(AKS,{kaedrin:{rng:3.4},mirel:{rng:7,keep:4},corvane:{rng:3}})}catch(e){}
try{Object.assign(AKAI,{kaedrin:[['ascend',c=>c.n6>=3||c.boss],['nova',c=>c.n6>=2||c.boss],['drakedive',c=>c.g>3&&c.g<10],['fireball',c=>c.g<14],['aetherblast',c=>c.g<8],['talon',c=>c.g<3],['halolance',c=>c.g<12],['census',c=>c.g<10],['starline',c=>c.g>3&&c.g<8],['scriptward',c=>c.pm<.6],['emberheart',c=>c.pm<.5]],
 mirel:[['everyone',c=>c.n9>=3||c.boss],['hearthsong',c=>c.pm<.6],['askground',c=>c.n6>=2],['unmask',c=>c.g<8],['lantern',c=>c.g<10],['harvest',c=>c.g<3.5]],
 corvane:[['march',c=>c.n9>=3||c.boss],['censuscall',c=>c.n6>=3],['strike',c=>c.g<4],['record',c=>c.g<7],['ledgerwall',c=>c.pm<.5],['rewrite',c=>c.pm<.4]]})}catch(e){}
try{Object.assign(ALR,{kaedrin:{t:'m',sp:'slam',col:VI5,hpm:1.1,dmm:1.08},mirel:{t:'r',sp:'heal',col:LMP,hpm:.9,dmm:.95},corvane:{t:'m',sp:'slam',col:LDG,hpm:1.3,dmm:1}})}catch(e){}
try{Object.assign(NPCD,{
 kaedrin:{g:['Kaedrin rests the Lumen Glaive on his shoulder. A small violet dragon peers out from behind his collar. “They sent me to count the Order’s relics. I counted one egg, and it hatched.”'],r:['“Vey remembers you. She says hello. Loudly.”'],w:['“Sails up. Let’s go.”'],t:[['What is a Draco Warrior?',['“Someone a dragon chose. Not a weapon. A promise, kept by two.”']]],p:['“The Order runs on stars, same as the Census did. Only we give ours away.”'],h:['“Then we fly together.”'],f:['“Ascend!”'],n:['“Not yet.”']},
 mirel:{g:['Mirel tips her straw hat back and lifts the lamp. “You built a whole sky. Did anyone ask the ground?”'],r:['“Back again. Good. Somebody should keep coming back.”'],w:['“Lamp’s lit.”'],t:[['Why the lamp?',['“My grandmother’s. It was made for finding people in the dark, not for winning.”']]],p:['“Lowfields don’t eat on promises. Stars.”'],h:['“Then let’s go looking.”'],f:['“Everyone came looking!”'],n:['“Not yet.”']},
 corvane:{g:['Corvane pushes his spectacles up and turns a page of the ledger on his arm. The lines move as he reads. “I counted everyone. I did not ask anyone. I am trying to learn the difference.”'],r:['“Present and accounted for. Both of us.”'],w:['“Shield up.”'],t:[['What changed?',['“I read my own ledger. It had left people out. So I am writing them back in.”']]],p:['“The ledger runs on stars. Old habits.”'],h:['“Then we march.”'],f:['“The Uncounted March!”'],n:['“Not yet.”']}})}catch(e){}
try{const A=TRAIN.A;const yard=(H2,id,name,x,z,n)=>{H2.dummies(id,name,x,z,n,{col:1,span:20,r:12});H2.lbl(name.toUpperCase()+' · free practice',x,z+9,3.4)};
 const mk=(k,title,theme,blurb,learn,t1,t2,f1,f2)=>{A[k]={title,theme,mood:'a5dusk',ground:'stone',dps:[240,400,640],blurb,learn,build(H2){yard(H2,k+'y',title,-40,-14,5);H2.trial(t1[0],t1[1],t1[2],40,-14,f1,[18,28,44],{r:15});H2.trial(t2[0],t2[1],t2[2],-40,24,f2,[24,36,56],{r:14})}}};
 mk('kaedrin','The Ember Stair','a5flaritivan','A hybrid that changes shape mid-fight: hover and cut in Corinthian Form, then ascend and fight hand to hand as a dragon.',['Hold jump in the air to hover; airborne hits deal 15% more.','Every hit warms the Ember Heart: spend it with F, or fill the Furnace as a dragon.','Flaritivan Ascension (E) turns you into the Draco Form for 20 s: fly with jump.'],['ascend','Flaritivan Ascension','Become one with Vey.'],['halolance','Halo Lance','Pierce the line.'],[{k:'featherwisp',n:8,ring:8},{k:'ashdrake',n:4,ring:11}],[{k:'censusward',n:5,ring:7},{k:'riftbrute',n:1,ring:5}]);
 mk('mirel','The Lowfield Lookout','a5lowfields','A lampwright: heal and protect, calm the fear-masks and hold the enemy with the roots.',['Lamplight: fear foes near you are slowed and take 15% more.','Lantern Toss heals you when you stand in its light.','Everyone Came Looking: fight inside the lanterns.'],['unmask','Unmask','Calm the fears.'],['askground','Ask the Ground','Hold the line.'],[{k:'fearling',n:6,ring:8},{k:'weepingmask',n:2,ring:11}],[{k:'censusward',n:4,ring:7},{k:'acolyte',n:2,ring:9}]);
 mk('corvane','The Census Pier','a5archipelago','A shield captain: block to tally, then spend the count on the hit that matters.',['Block hits to tally them on the ledger-shield (up to 5).','Lance of Record marks a foe: everyone hits it 20% harder.','Ledger Wall is a real wall: fight from behind it.'],['strike','Strike from the Rolls','Stun the line.'],['march','The Uncounted March','March them off the pier.'],[{k:'censusward',n:6,ring:7},{k:'quillarcher',n:2,ring:11}],[{k:'prismwarden',n:1,ring:5},{k:'fearling',n:4,ring:8}])}catch(e){console.warn('[b5] training',e)}
/* the story brings them to you: Kaedrin with Chapter XXIX, Mirel with XXXIII, Corvane with XXXIV */
const JOIN5={kaedrin:'ch29',mirel:'ch33',corvane:'ch34'};
onTick(dt=>{K5._j=(K5._j||0)-dt;if(K5._j>0)return;K5._j=2;try{for(const[k,ch]of Object.entries(JOIN5)){if(!UNL.locked(k))continue;if((PROG[ch]&&PROG[ch].done)||(PROG._cleared&&PROG._cleared[ch])){PROG._unl=PROG._unl||{};PROG._unl[k]=1;saveProg();toast('🎉 <b>'+KITS[k].name+'</b> joins you: playable now in every book!','good')}}}catch(e){}});
/* keep the form honest when the hero changes */
{const _ak=applyKit;applyKit=function(){try{if(!iam('kaedrin')&&K5.form!=='kaedrin'){K5.form='kaedrin';const K=KITS.kaedrin;K.combo=CORK.combo;K.ab=CORK.ab}}catch(e){}return _ak.apply(this,arguments)}}
onClear(()=>{LANT5=null;P.lant5=null;K5.lance=0;K5.blast=0;try{if(iam('kaedrin')&&K5.form!=='kaedrin')k5Swap('cor')}catch(e){}});

/* ---- g15_b5hub.js ---- */
/* =====================================================================================================
   BOOK V · THE FLARITIVAN ROOST · the heart of the Aether, its own explorable map (from the chapter menu, at the top of Book V).
   The Roost (the Flaritivan itself), the Order's Isles, the Roost Spires, the Census Pier and the Lowfield Lookout, joined by
   bridges of light, with the people of the book, dragons of the Order at rest, and a portal for every chapter.
   Also here: Book V emotes, its lore pages, and the 'b5:' people (Kindle, Ysmera, Vey) in dialogue.
   ===================================================================================================== */
const ISL5=[{id:'roost',name:'The Flaritivan Roost',x:0,z:0,r:23,h:0,p:0},{id:'order',name:'The Order’s Isles',x:62,z:-18,r:15,h:2.4,p:0},{id:'spires',name:'The Roost Spires',x:-18,z:-64,r:14,h:4.2,p:3},
 {id:'pier',name:'The Census Pier',x:16,z:62,r:13,h:-1.6,p:1},{id:'lookout',name:'The Lowfield Lookout',x:-60,z:16,r:13,h:-3.2,p:2}];
const IS5=Object.fromEntries(ISL5.map(i=>[i.id,i]));
const BRG5=[['roost','order'],['roost','spires'],['roost','pier'],['roost','lookout'],['order','spires']];
function mk5Isle(d){const r=(d&&d.r)||20,g=new THREE.Group(),pm=pearl();g.add(B(Cy(r+.3,r+.1,1.3,32),pm,0,-.78,0),B(Tr(r+.25,.1,4,48),gold5(),0,-.06,0,PI/2),B(Tr(r+.32,.06,4,48),glw(VIO),0,-.5,0,PI/2),B(Tr(r+.3,.05,4,48),glw(ORG),0,-1.1,0,PI/2));
 const cone=new THREE.Mesh(new THREE.ConeGeometry(r*.9,r*1.4,8,2),stdM(0xd8d0e8,{roughness:.75}));cone.rotation.x=PI;cone.position.y=-1.4-r*.7;g.add(cone);
 const rn=H.rngS?H.rngS(Math.round(r*17)):Math.random;for(let i=0;i<8;i++){const a=rn()*TAU,dd=rn()*r*.6;const c=new THREE.Mesh(new THREE.OctahedronGeometry(1+rn()*1.6,0),new THREE.MeshStandardMaterial({color:i%2?AET:0xd9b8ff,emissive:i%2?AET:0xd9b8ff,emissiveIntensity:.6,roughness:.2,flatShading:true}));c.scale.y=2.4;c.position.set(Math.sin(a)*dd,-3-rn()*r*.6,Math.cos(a)*dd);g.add(c)}
 for(let i=0;i<10;i++){try{const f=B5M.feather(2+rn()*2,0xfff6ee,GLD5);const a=rn()*TAU;f.rotation.x=PI+rn()*.3;f.position.set(Math.sin(a)*(r-1),-1.1,Math.cos(a)*(r-1));g.add(f)}catch(e){break}}
 g.add(halo(ORG,r*.8,0,-8,0,.25));return g}
function mk5Plaza(d){const r=(d&&d.r)||14,g=new THREE.Group(),ring=(r0,r1,c,y)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48),stdM(c,{roughness:.8}));m.rotation.x=-PI/2;m.position.y=y||.03;g.add(decal(m,1))};
 ring(r*.92,r,0xd8d0e8,.03);ring(r*.6,r*.64,0xc8bce0,.05);ring(r*.3,r*.33,0xc8bce0,.05);const inl=new THREE.Mesh(new THREE.RingGeometry(r*.78,r*.8,64),glw(VIO));inl.rotation.x=-PI/2;inl.position.y=.09;g.add(decal(inl,3));
 const inl2=new THREE.Mesh(new THREE.RingGeometry(r*.5,r*.515,64),glw(ORG));inl2.rotation.x=-PI/2;inl2.position.y=.09;g.add(decal(inl2,3));
 for(let i=0;i<10;i++){const t=i/10*TAU,sp=B(Bx(.16,.03,r*.5),i%2?stdM(0xc8bce0):gold5(),Math.sin(t)*r*.62,.065,Math.cos(t)*r*.62);sp.rotation.y=t;g.add(decal(sp,2))}return g}
H.def('b5isle','The Aether','Aether Isle (round)','The pearl underside of a round floating isle.',(M,d)=>liveify(mk5Isle(d||{})),{col:[]});
H.def('b5plaza','The Aether','Script Mosaic','Inlaid rings of script in an isle floor.',(M,d)=>mk5Plaza(d||{}),{col:[]});
/* a dragon of the Order at rest on an isle */
H.def('b5perch','The Aether','Dragon at Rest','A dragon of the Order, resting.',(M,d)=>{const k=(d&&d.key)||'solvanyr';const g=mkModel5(k,{});g.userData.clip=(d&&d.clip)||'idle';g.scale.multiplyScalar((d&&d.s)||.55);return g},{col:[C_(0,0,2.6,4)],dd:{key:'solvanyr'}});
/* the people of the book: Kindle, Ysmera and Vey are workshop models with name plates */
function npcModel5(key,name,title){const g=mkModel5(key,{});rigUp(g);try{const pl=npcPlate(name,title,'#ffb347');pl.position.set(0,2.85,0);pl.material.depthTest=false;pl.renderOrder=20;g.add(pl)}catch(e){}
 const a=new THREE.Object3D();a.userData.anim=(o,t)=>{if(typeof playOn!=='undefined'&&playOn){const dx=P.x-g.position.x,dz=P.z-g.position.z;if(dx*dx+dz*dz<400)g.rotation.y=Math.atan2(dx,dz)}};g.add(a);return g}
const NPC5=Object.fromEntries((B5D.NPCS||[]).map(n=>[n.key,n]));
/* v1.9.5: Book V characters are sometimes named without their 'b5:' tag (objective lines spoken by a chapter's ally: Kindle, Solvanyr,
   Grauvoth, Umbriel). A name that is not a champion but is a Book V character is read as that character, so its portrait and name show. */
const B5DRG=(()=>{const o={};try{for(const L of Object.values(B5D))if(Array.isArray(L))for(const n of L)if(n&&n.key&&n.name&&!o[n.key])o[n.key]=n}catch(e){}return o})();
const b5Seen={};const b5Key=k=>{if(typeof k!=='string'||!k||k.startsWith('b5:'))return k;try{if(typeof KITS!=='undefined'&&KITS[k])return k;if(NPC5[k]||B5DRG[k])return'b5:'+k;
 if(b5Seen[k]===undefined){b5Seen[k]=false;try{b5Seen[k]=!!mkModel5(k,{})}catch(e){}}if(b5Seen[k])return'b5:'+k}catch(e){}return k};
{const _ht=heroThumb;heroThumb=function(k){k=b5Key(k);if(typeof k==='string'&&k.startsWith('b5:')){try{thumbInit();const g=mkModel5(k.slice(3),{});g.rotation.y=.55;return thumbOf(g,240)}catch(e){console.warn('[b5 portrait]',e)}}return _ht.apply(this,arguments)}}
{const _ss=storySay;storySay=function(hero,name,text,talk){hero=b5Key(hero);if(!name&&typeof hero==='string'&&hero.startsWith('b5:')){const n=NPC5[hero.slice(3)]||B5DRG[hero.slice(3)];if(n)name=n.name}return _ss.call(this,hero,name,text,talk)}}
{const _to=talkOpen;talkOpen=function(o){const r=_to.apply(this,arguments);try{const h=o&&o.d&&o.d.hero;if(TK&&TK.o===o&&typeof h==='string'&&h.startsWith('b5:')){const th=(typeof HTH!=='undefined'&&HTH[h])||heroThumb(h);if(typeof HTH!=='undefined')HTH[h]=th;const el=document.querySelector('#talk .nt-p');if(el)el.innerHTML=th?'<img src="'+th+'">':''}}catch(e){console.warn('[b5 talk portrait]',e)}return r}}
{const c=CATI.npc;if(c){const mk0=c.make;c.make=(M,d)=>{if(d&&typeof d.hero==='string'&&d.hero.startsWith('b5:')){const k=d.hero.slice(3);try{return npcModel5(k,d.name||(NPC5[k]&&NPC5[k].name)||k,d.title||(NPC5[k]&&NPC5[k].title)||'')}catch(e){}}return mk0(M,d)}}}
{const _ni=npcInfo;npcInfo=function(o){const r=_ni.apply(this,arguments);try{if(o&&o.d&&typeof o.d.hero==='string'&&o.d.hero.startsWith('b5:')){r.hireable=false;r.cost=0}}catch(e){}return r}}
try{for(const n of B5D.NPCS||[]){const k=n.name.toLowerCase();if(NPCD[k])continue;NPCD[k]={g:[n.lines[0]],r:[n.lines[1]||n.lines[0]],w:['Lead on.'],t:[['Tell me about yourself',[n.desc]],['What do you think of all this?',[n.lines[1]||n.lines[0]]]],p:['Not for hire. Not today.'],h:['Agreed.'],f:['Go on.'],n:['Come back later.']}}}catch(e){}

function genHub5(){const W=200,D=200;
 const sc=mkScene({id:HUB5,name:'The Flaritivan Roost',parent:'hub',type:'dungeon',theme:'aetherroost',mood:'a5dusk',ground:'stone',w:W,d:D,gen:1,tier:7,fx:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1,embers:1},load:'lazy',desc:'The Flaritivan Roost, the heart of the Aether. Walk the Order’s isles and take a portal into any chapter of Book V.',spawn:{x:0,z:16,r:PI}});
 sc.b4sky=true;sc.b4env='a5dusk';sc.b4hub=1;sc.b5=1;
 const bridges=BRG5.map(([a,b])=>({A:IS5[a],B:IS5[b],w:6}));
 flatTerrain(sc,(x,z)=>{for(const i of ISL5){if(Math.hypot(x-i.x,z-i.z)<=i.r)return{h:i.h,p:i.p}}
  for(const b of bridges){const[dd,t]=segD(x,z,b.A.x,b.A.z,b.B.x,b.B.z);if(dd<=b.w/2){const L=Math.hypot(b.B.x-b.A.x,b.B.z-b.A.z),t0=b.A.r/L,t1=1-b.B.r/L,k=Math.max(0,Math.min(1,(t-t0)/Math.max(.01,t1-t0)));return{h:b.A.h+(b.B.h-b.A.h)*k,p:1}}}
  return{h:-60,p:4}});
 const A=adder(sc);
 for(const i of ISL5){A('b5isle',i.x,i.z,{d:{r:i.r}});A('b5plaza',i.x,i.z,{d:{r:i.r-1.2}});
  const mouths=bridges.filter(b=>b.A===i||b.B===i).map(b=>{const o=b.A===i?b.B:b.A;return Math.atan2(o.x-i.x,o.z-i.z)});
  const n=Math.floor(TAU*i.r/4);for(let k=0;k<n;k++){const a=k/n*TAU;if(mouths.some(m=>Math.abs(angd(a,m))<(4/i.r)))continue;A('b5rail',i.x+Math.sin(a)*(i.r-.4),i.z+Math.cos(a)*(i.r-.4),{r:a})}}
 for(const b of bridges){const dx=b.B.x-b.A.x,dz=b.B.z-b.A.z,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz),ux=dx/L,uz=dz/L;
  for(let s=b.A.r+1;s<L-b.B.r-1;s+=4){const x=b.A.x+ux*s,z=b.A.z+uz*s;for(const sd of[-1,1])A('b5rail',x+uz*sd*(b.w/2-.2),z-ux*sd*(b.w/2-.2),{r:a+PI/2});A('b5bridge',x,z,{r:a,d:{w:b.w,len:4.4}})}
  for(const s of[b.A.r+1.5,L-b.B.r-1.5]){const x=b.A.x+ux*s,z=b.A.z+uz*s;for(const sd of[-1,1])A('b5lamp',x+uz*sd*(b.w/2+.2),z-ux*sd*(b.w/2+.2),{r:a})}}
 /* THE ROOST: the Flaritivan, a ring of ember lamps, banners and Kindle */
 const R=IS5.roost;A('b5flarebrazier',R.x,R.z-6,{s:1.15});for(const a of[.5,1.3,2.1,2.9,3.7,4.5,5.3,6.1])A('b5lamp',R.x+Math.sin(a)*(R.r-3),R.z+Math.cos(a)*(R.r-3),{r:a+PI});
 A('b5banner',R.x-4,R.z-17);A('b5banner',R.x+4,R.z-17);A('label',R.x,R.z+21,{d:{text:'THE FLARITIVAN ROOST'}});
 A('npc',R.x-4,R.z+9,{r:0,d:{hero:'b5:kindle',name:'Brother Kindle',title:'Last Keeper of the Flaritivan Rite',text:'It isn’t a fire you keep. It’s a fire you give. Welcome to the Aether: every portal here opens onto a chapter of Book V. Mind the edges.'}});
 A('npc',R.x+4,R.z+9,{r:0,d:{hero:'kaedrin',name:'Kaedrin Vey',title:'The Draco Warrior',text:'Vey says the sky is bigger than I think. Vey is usually right.'}});
 A('portalS',R.x,R.z+20.5,{r:PI,d:{label:'HUB',target:'hub'}});
 /* THE ORDER'S ISLES: the dragon altar, crystals, Ysmera, Grauvoth at rest */
 const O=IS5.order;A('b5dragonaltar',O.x-2,O.z-3,{s:.9});A('b5aethercrystal',O.x+8,O.z+5,{s:1.2});A('b5aethercrystal',O.x-9,O.z+6,{s:.9});A('b5perch',O.x+6,O.z-8,{r:-.8,d:{key:'grauvoth',s:.45}});A('label',O.x,O.z+13,{d:{text:'THE ORDER’S ISLES'}});
 A('npc',O.x-4,O.z+6,{r:PI,d:{hero:'b5:ysmera',name:'Ysmera',title:'Oracle of the Aurealavarians',text:'You are not the first Draco Warrior. You are the first one who went back.'}});
 /* THE ROOST SPIRES: spires, nests, Solvanyr at rest, Vey */
 const SP=IS5.spires;A('b5roostspire',SP.x-6,SP.z-4,{s:.6});A('b5roostspire',SP.x+7,SP.z-6,{s:.45,r:1});A('b5perch',SP.x+2,SP.z+4,{r:PI*.8,d:{key:'solvanyr',s:.5}});A('feathers',SP.x-4,SP.z+6);A('fallenwing',SP.x+8,SP.z+4,{r:1});A('label',SP.x,SP.z+12,{d:{text:'THE ROOST SPIRES'}});
 A('npc',SP.x-6,SP.z+4,{r:PI,d:{hero:'b5:vey',name:'Vey',title:'The Hatchling',text:'(an indignant chirp, then a very small puff of violet fire)'}});
 /* THE CENSUS PIER: the obelisk, a moored feather skiff, ledgers, Corvane */
 const C=IS5.pier;A('b5censusobelisk',C.x-5,C.z+3,{s:.8});A('b5featherskiff',C.x+20,C.z+2,{s:1.1,r:PI/2,y:-1.2});A('ledgerstack',C.x+4,C.z+5);A('ledgerstack',C.x+6,C.z+3,{r:.6});A('label',C.x,C.z-10,{d:{text:'THE CENSUS PIER'}});
 A('npc',C.x+2,C.z-4,{r:PI,d:{hero:'corvane',name:'Corvane, the Tallied',title:'Census Master no longer',text:'No count today. Just names. Would you tell me yours?'}});
 /* THE LOWFIELD LOOKOUT: wheat, lamps, Thalveyn at rest, Mirel */
 const L=IS5.lookout;for(let k=0;k<6;k++)A('b4wheat',L.x+rr(-7,7),L.z+rr(-7,7));A('b5perch',L.x-4,L.z-6,{r:.6,d:{key:'thalveyn',s:.45}});A('b5lamp',L.x+6,L.z+6);A('label',L.x,L.z+11,{d:{text:'THE LOWFIELD LOOKOUT'}});
 A('npc',L.x+3,L.z+3,{r:PI,d:{hero:'mirel',name:'Mirel of the Lowfields',title:'The One Who Came Looking',text:'From here you can see the Lowfields. Most people up here never look. I am glad you did.'}});
 /* a portal for every chapter */
 const PO={29:['roost',-11,-9,0xff8a2a],30:['pier',5,-6,0xb04dff],31:['spires',6,5,0xff6fa8],32:['order',6,6,0x6affc8],33:['lookout',-6,-4,0xd9b8ff],34:['order',-8,-6,0xffd27a],35:['roost',11,-9,0xff8a2a]};
 for(const[n,[is,dx,dz,c]]of Object.entries(PO)){const I=IS5[is],x=I.x+dx,z=I.z+dz;A('b5portal',x,z,{r:Math.atan2(I.x-x,I.z-z)+PI,d:{n:+n,c,target:'ch'+n}})}
 return sc}
B4BEGIN.push(()=>{if(S.id!==HUB5)return;for(const o of S.objs){if(o.k==='b5portal'){const id=o.d.target,C=CHI[id];if(!C)continue;
   INTER.push({x:o.x,z:o.z,r:4,portal:1,label:()=>(chUnlocked(C)?'Enter ':'🔒 ')+'<b>Chapter '+ROMAN[C.n]+'</b> · '+E(C.title)+(PROG[id]&&PROG[id].done?' ✓':''),act:()=>{if(!chUnlocked(C)){try{toast('This portal is sealed: finish '+(C.n===29?'Book IV · Chapter VII':'Book V · Chapter '+ROMAN[C.n-1])+' first.','bad')}catch(e){}return}travel(id)}})}}
 try{titleCard('THE AETHER','The Flaritivan Roost','A portal for every chapter · the Order at rest · mind the edges')}catch(e){}});
/* Book V chapter portals left in Book V scenes point home to the Roost; the hub scene is (re)generated with the chapters */
{const _e=ensureChapters;ensureChapters=function(){const r=_e.apply(this,arguments);try{const s=DB.scenes[HUB5];if(!s||s.gen){DB.scenes[HUB5]=genHub5();if(!DB.order.includes(HUB5))DB.order.push(HUB5)}}catch(e){console.warn('[b5 hub]',e)}
 /* Brother Kindle stands left of the chapter gate, beside (not on top of) Aequa Lis and Aerin; saves from v1.8.0 that put him on Aequa's spot are moved */
 try{const hub=DB.scenes.hub;if(hub){const gt=hub.objs.find(o=>o.k==='portal'&&o.d&&o.d.target==='ch1'),gx=gt?gt.x:0,gz=gt?gt.z:-33;let x=gx-11.8,z=gz+2.6;/* clear of the gate statue's shadow, so you see him as you walk up to the gate */
  const taken=(px,pz)=>hub.objs.some(o=>!(o.d&&o.d.b5v)&&['npc','kstatue','lamp','banner','b4npc'].includes(o.k)&&Math.hypot(o.x-px,o.z-pz)<2.2);
  if(taken(x,z))for(const[dx,dz]of[[-11.8,.6],[-10.4,4.4],[-12.6,-1.4],[-2.4,5.4]]){if(!taken(gx+dx,gz+dz)){x=gx+dx;z=gz+dz;break}}
  const old=hub.objs.find(o=>o.k==='npc'&&o.d&&o.d.b5v);const face=Math.atan2(gx-x,(gz+14)-z);
  if(old){if(Math.hypot(old.x-x,old.z-z)>.5){old.x=x;old.z=z;old.r=face}old.d.b5v=2}
  else{const A=adder(hub);A('npc',x,z,{r:face,d:{hero:'b5:kindle',name:'Brother Kindle',title:'Last Keeper of the Flaritivan Rite',b5v:2,text:'The Flaritivan burns again, and the way into the Aether is open: Book V. Open the chapters gate and pick the Flaritivan Roost at the top of Book V. Bring someone. The fire is given, not kept.'}})}}}catch(e){console.warn('[b5] hub npc',e)}return r}}
/* the Roost's own picture of the sky: dragons fly and isles drift there too */

/* ---------- Book V emotes ---------- */
try{const R5=[
 ['kaedrin.salute','Wing Salute','emSalute',2.4,'🐉','d','kaedrin',0xb04dff],['kaedrin.bow','Feather Bow','emBow',2.2,'🪶','d','kaedrin',0xd9b8ff],['kaedrin.cup','Ember Cup','emMeditate',6,'❤','e:ch29','kaedrin',0xff8a2a],['kaedrin.vey','Vey Says Hi','emWave',2.4,'🐲','d','kaedrin',0xb04dff],['kaedrin.victory','Victory','emVictory',2.6,'✦','d','kaedrin',0xff8a2a],
 ['mirel.tip','Tip the Hat','emBow',2.2,'👒','d','mirel',0xffb347],['mirel.lantern','Lantern Wave','emWave',2.4,'🏮','d','mirel',0xffb347],['mirel.sit','Sit a While','emSit',8,'🌾','e:ch33','mirel',0xffb347],['mirel.victory','Victory','emVictory',2.6,'🕯','d','mirel',0xffb347],
 ['corvane.salute','Legion Salute','emSalute',2.4,'⚑','d','corvane',0xb04dff],['corvane.spect','Adjust Spectacles','emPoint',2,'👓','d','corvane',0xd9b8ff],['corvane.write','Strike a Line','emWrite',3,'✒','e:ch34','corvane',0xffd27a],['corvane.victory','Victory','emVictory',2.6,'📜','d','corvane',0xb04dff],
 ['aether.dance','Aether Waltz','emDance',4.6,'🪽','e:ch35','all',0xd9b8ff]];
 for(const r of R5){EM.push(r);EMI[r[0]]={id:r[0],n:r[1],clip:r[2],d:r[3],icon:r[4],src:r[5],who:r[6]||'all',col:r[7]||0xffe6a0}}try{EMO.list=EM.map(r=>r[0])}catch(e){}}catch(e){console.warn('[b5 emotes]',e)}
/* ---------- Book V lore pages: two in each chapter (the second is the boss's own page) ---------- */
try{if(typeof NCM_LORE!=='undefined'&&NCM_LORE&&NCM_LORE.addPages){const n={};const L=[];for(const p of B5D.LORE5||[]){const c=p[0],k=(n[c]=(n[c]||0)+1);L.push(['k'+c.slice(2)+['a','b','c','d'][k-1],c,p[1],p[2],p[3]])}
  NCM_LORE.addPages(L,{id:'b5',name:'Book V',sub:'The Aether',ch:B5IDS.slice()})}}catch(e){console.warn('[b5 lore]',e)}
try{if(KITS.starr&&!/Aether/.test(KITS.starr.desc||''))KITS.starr.desc=(KITS.starr.desc||'')+' In the Aether, Starr walked the Feather Archipelago beside the census and did not let a single name go uncounted, or unasked.'}catch(e){}
/* ---------- a test surface ---------- */
window.NCM_B5API={genHub5,B5L,BOSS6,NE6,K5,inB5,isB5,CH5,mouth5,FLM:()=>FLM.length,KITS5:K5K};

/* ---- g16_novahooks.js ---- */
/* =====================================================================================================
   NOVA VFX · game-wide upgrades (v1.9). Judged strictly: only effects that were too plain to read well are replaced,
   and Nova effects are added where a moment had no visual at all or needed more weight.
   · Enemy wards (Cherub, Ember Acolyte, Census Ward, Signifer allies…): a plain ring → a hexagonal cage of light (Hex Cage)
   · Bosses that cannot be hurt (Book IV and V immunity phases; the rage bubble of Books I–III): a dome of light (Aegis)
   · Marked or taunted foes, and you when a Tally Seraph or Census Ward marks you: a sigil overhead (Doom Mark)
   · Every boss's death: a finale burst in its own colour (Spectrum Finale); every boss phase: a crown of light (Crown Break)
   · Level up: a beacon rises round you (Revive Beacon); respawning: a column of light where you return (Teleport Column)
   ===================================================================================================== */
if(NV){
 /* ---------- enemy wards: a hex cage in the ward's colour instead of a flat ring ---------- */
 {const _w=wardE;wardE=function(o,t,col){const r=_w.apply(this,arguments);try{if(o.wardG)o.wardG.visible=false;if(!o.nvW||!o.nvW.alive){const s=Math.max(.55,(o.h||2)/2.3);
   o.nvW=nv('Hex Cage',{pal:nvPal(col||0xffe6a0),s,op:.85,loop:true,hold:true,follow:()=>!o.dead&&o.b4ward>0&&{x:o.x,y:o.y+(o.hop||0)+(o.h||2)*.5,z:o.z}})}}catch(x){}return r}}
 /* ---------- immune bosses: a geodesic dome of light for as long as they cannot be hurt ---------- */
 const domeFor=(e,R)=>nv('Aegis',{pal:nvPal(e.hc),s:R/1.9,op:.75,loop:true,hold:true,prio:1,follow:()=>!e.dead&&(e.invuln4||e.bub)&&{x:e.x,y:e.y+(e.hop||0)+e.h*.5,z:e.z}});
 onTick(()=>{for(const e of ENEM){if(!e.boss||e.dead)continue;if(e.invuln4&&!(e.nvD&&e.nvD.alive))e.nvD=domeFor(e,Math.max(e.r*1.5,e.h*.62))}});
 /* the Books I–III rage bubble (core) keeps its faint shell; its two flat rings give way to the dome */
 window.NV_BUBBLE=(e,g,R)=>{try{g.children.forEach((c,i)=>{if(c.geometry&&c.geometry.type==='TorusGeometry')c.visible=false});if(!(e.nvD&&e.nvD.alive))e.nvD=domeFor(e,R*e.sc)}catch(x){}};
 window.NV_UNBUBBLE=e=>{try{if(e.nvD&&!e.invuln4){e.nvD.stop();e.nvD=null}}catch(x){}};
 /* ---------- marks: a sigil over every marked foe (Census of Light, Lance of Record), taunted foe (Census Call) and over you ---------- */
 onTick(()=>{let n=0;for(const e of ENEM){const on=!e.dead&&(e.mark5>TIME||e.taunt5>TIME);if(on&&!(e.nvM&&e.nvM.alive)&&n<8){const s=Math.max(.32,(e.h||2)/7);
    e.nvM=nv('Doom Mark',{pal:e.taunt5>TIME?'Blood':'Void',s,face:'cam',loop:true,hold:true,follow:()=>!e.dead&&(e.mark5>TIME||e.taunt5>TIME)&&{x:e.x,y:e.y+(e.hop||0)+(e.h||2)+s*2.2,z:e.z}})}if(on)n++}
  if(P.mark5>TIME&&!P.dead&&!(P.nvM&&P.nvM.alive))P.nvM=nv('Doom Mark',{pal:'Blood',s:.34,face:'cam',loop:true,hold:true,prio:1,follow:()=>P.mark5>TIME&&!P.dead&&{x:P.x,y:P.y+3.1,z:P.z}})});
 /* ---------- every boss's death ends in a finale burst of its own colour; its lingering effects stop ---------- */
 {const _k=killEnemy;killEnemy=function(e){const was=e&&!e.dead;const r=_k.apply(this,arguments);try{if(was&&e.boss){nv('Spectrum Finale',{pal:nvPal(e.hc),s:Math.max(1.6,e.h/2.6),ground:true,...nvAt(e.x,e.z),prio:1});
    for(const k of['nvD','elFx','mant5','nvM'])if(e[k]&&e[k].stop)e[k].stop();if(e.ord5)for(const o of e.ord5)if(o.g5)o.g5.stop()}}catch(x){}return r}}
 /* ---------- level up and respawn ---------- */
 if(typeof rwLevelFx==='function'){const _l=rwLevelFx;rwLevelFx=function(){const r=_l.apply(this,arguments);try{if(playOn)nv('Revive Beacon',{pal:'Solar',s:1.3,ground:true,prio:1,follow:()=>({x:P.x,y:gY(P.x,P.z)+1.82,z:P.z})})}catch(x){}return r};window.rwLevelFx=rwLevelFx}
 {const _r=respawn;respawn=function(){const r=_r.apply(this,arguments);try{nv('Teleport Column',{pal:'Pearl',s:1.05,ground:true,...nvAt(P.x,P.z),prio:1})}catch(x){}return r}}
 /* ---------- the hero's own effects are warmed when a scene starts ---------- */
 NV.KIT={kaedrin:['Iris Lock|Void','Phoenix Heart|Void','Crown Break|Ember','Helix Drive|Void','Flame Jet|Void','Blink Echo|Void','Solar Flare|Ember','Meteor Dive|Ember','Quasar Bloom|Void','Spiral Dash|Ember'],
  mirel:['Firefly Lantern|Sun','Ivy Ascent|Venom','Life Pulse|Solar','Flame Jet|Solar','Crescent Sweep|Solar','Lotus Awakening|Sun','Firefly Lantern|Solar'],
  corvane:['Drill Rush|Void','Thunder Drum|Void','Bass Cathedral|Void','Revive Beacon|Solar','Doom Mark|Blood']};
}
window.NV_TEST={wardE:(...a)=>wardE(...a)};

/* ---- g17_novaall.js ---- */
/* =====================================================================================================
   NOVA VFX · every book (v1.9.1). Every champion ability, every enemy attack and every boss move in Books I–V
   now plays a Nova Orbit effect.
   · Champions: each ability's effect plays the moment the ability lands (its first event). An ability judged too plain
     (it had almost no effect of its own: a lone ring, a few puffs, or nothing) is marked ! and gets its Nova effect at
     full strength; the rest get a Nova accent layered on what was already there.
   · Enemies: each attack plays its effect when the enemy enters that attack (a swing, a dash, a cast, a slam).
   · Bosses: each scripted move plays its effect when it fires.
   · Ground strikes and explosions from anyone land with a Nova impact in their own colour.
   Budgets keep it readable: an enemy plays at most one effect a second, all enemies together a few a second,
   and the same spot is never hit by two impacts at once.
   ===================================================================================================== */
if(NV){
/* ---------------------------------------------------------------- champions
   'Effect|Palette|where|size|options'   where: g ground under you · c at your chest · o over your head · a aura that follows you
   f in front, along your facing · f2 burst just in front · b trail behind a dash · t on your target · tc over your target
   p on the aimed spot · pf on the ground just ahead · G laid flat on the ground under you.   options: L=life (s), d=distance */
const NVAB={
 /* Book I */
 'starr.power':'Radiant Mantle|Sun|a|.8|L3','starr.spell':'Thunder Drum|Sun|g|1.4','starr.cast':'Life Pulse|Mint|o|.5','starr.bcry':'Bass Cathedral|Ember|g|1.1','starr.slide':'Spiral Dash|Sun|f|.9','starr.kick':'Crown Break|Sun|f2|.6',
 'aurealius.meteor':'Meteor Dive|Ember|p|1.3','aurealius.nova':'Quasar Bloom|Iris|g|1.5','aurealius.heal':'Life Pulse|Mint|o|.55','aurealius.barrage':'Star Swarm|Iris|f|1','aurealius.lightning':'!Thunder Fork|Aurora|t|1.1','aurealius.lance':'Helix Drive|Iris|f|1|d3','aurealius.ward':'Aegis|Iris|a|.85|L4',
 'willow.volley':'Star Swarm|Mint|f|1','willow.pierce':'Solar Comet|Venom|f|1','willow.explosive':'Firework Bloom|Ember|t|.9','willow.rain':'Falling Rain|Mint|p|1.4','willow.kick':'!Crown Break|Mint|f2|.6','willow.punch':'!Crown Break|Mint|f2|.5','willow.disengage':'Blink Echo|Mint|b|.8',
 'akira.knee':'Spiral Dash|Blood|f|.8','akira.whirl':'Ember Cyclone|Blood|a|.85|L1.2','akira.leapk':'Meteor Dive|Void|g|1.1','akira.rush':'Triple Rend|Blood|f|1','akira.fkick':'Drill Rush|Blood|f|.9|L1','akira.push':'!Crown Break|Sun|f2|.8','akira.esq':'Blink Echo|Pearl|b|.8',
 'talos.hbreak':'Ground Split|Solar|pf|1.3','talos.smash':'Meteor Dive|Solar|g|1.4','talos.cry':'Bass Cathedral|Ember|g|1.1','talos.quake':'Fault Line|Solar|g|1.4','talos.boot':'Crown Break|Solar|f2|.7',
 'dante.bash':'Crown Break|Solar|f2|.7','dante.rend':'Crescent Sweep|Solar|c|1.4','dante.smite':'Sun Covenant|Solar|G|1.4|L2','dante.light':'Seraph Halo|Solar|g|1|L2','dante.aegis':'Aegis|Solar|a|.9|L4','dante.dkick':'Crown Break|Solar|f2|.6',
 /* Book II */
 'seraphine.mend':'Life Pulse|Pearl|o|.55','seraphine.smite':'Prism Detonation|Solar|t|.9','seraphine.chain':'Soul Link|Solar|tc|.8|L2','seraphine.sanct':'Lotus Awakening|Pearl|g|1.3|L3|o.5','seraphine.halo':'Seraph Halo|Pearl|a|.8|L3','seraphine.bash':'Crown Break|Pearl|f2|.6',
 'vesper.step':'Blink Echo|Void|b|.9','vesper.smoke':'Toxic Fumes|Void|g|1.1|L2.5','vesper.fan':'Star Swarm|Void|f|1','vesper.venom':'Toxic Fumes|Venom|a|.55|L2','vesper.vanish':'Warp Jump|Void|c|.9','vesper.blossom':'Blossom Burst|Rose|g|1.3',
 'brigid.turret':'!Clockwork Heart|Solar|pf|.7|L2.5','brigid.mine':'!Shard Mine|Aurora|pf|.8','brigid.overclock':'Pulse Reactor|Solar|a|.7|L2.5','brigid.scatter':'Ricochet|Solar|f|.9','brigid.drone':'Drone Swarm|Aurora|a|.7|L3','brigid.gren':'Prism Detonation|Ember|p|1',
 'fenn.call':'Summoning Pool|Mint|pf|1|L2','fenn.pounce':'Spiral Dash|Mint|t|.9','fenn.howl':'Bass Cathedral|Mint|g|1.1','fenn.snare':'Thorn Guard|Venom|t|.7|L2','fenn.link':'Soul Link|Mint|c|.8|L2',
 'leander.impale':'Helix Drive|Solar|f|1|d2.6','leander.vault':'Meteor Dive|Solar|g|1.1','leander.guard':'Ember Cyclone|Solar|a|.8|L1.5','leander.jav':'Solar Comet|Solar|f|1','leander.rally':'Bass Cathedral|Solar|g|1.1','leander.sun':'Solar Flare|Sun|pf|1.1',
 'nyx.well':'Gravity Implosion|Void|p|1.3','nyx.blink':'Wormhole Dive|Void|c|.7|L1.2','nyx.lance':'Helix Drive|Void|f|1|d3','nyx.entropy':'Event Horizon|Void|p|1|L2.5','nyx.phase':'Warp Jump|Dream|c|.9',
 'moros.warrior':'!Summoning Pool|Void|pf|1|L2','moros.archer':'!Summoning Pool|Mint|pf|1|L2','moros.command':'!Nebula Eye|Void|o|.45|L1.8','moros.vigor':'Radiant Mantle|Blood|a|.8|L3','moros.wraiths':'Ghost Jelly|Void|g|1.1|L2.5','moros.pact':'Soul Link|Blood|c|.8|L2','moros.colossus':'Summoning Pool|Void|pf|1.6|L2.5',
 'alita.kbarrage':'Star Swarm|Pearl|f|1','alita.smokeb':'Toxic Fumes|Pearl|p|1.1|L2.5','alita.freezeb':'Frost Prison|Aurora|p|1','alita.fireb':'Magma Caldera|Ember|p|1|L2.5','alita.slip':'Blink Echo|Aurora|b|.8','alita.flipv':'Star Swarm|Pearl|f|.9',
 'rhoka.grab':'!Crown Break|Ember|f2|.8','rhoka.suplex':'!Thunder Drum|Ember|g|1.2','rhoka.hurl':'!Solar Comet|Ember|f|1','rhoka.cline':'Spiral Dash|Ember|f|1','rhoka.elbow':'Meteor Dive|Ember|g|1.1','rhoka.flop':'Thunder Drum|Ember|g|1.5',
 'isolde.spike':'Ice Spire|Aurora|t|.9','isolde.wall':'!Ice Spire|Pearl|pf|1.3','isolde.nova':'Crystal Blizzard|Aurora|g|1.3|L2','isolde.shatter':'!Obsidian Shatter|Aurora|t|1','isolde.bliz':'Crystal Blizzard|Pearl|p|1.5|L3','isolde.farmor':'Winter Crown|Aurora|a|.8|L2.4',
 'cassian.valor':'Bass Cathedral|Solar|g|1.1','cassian.wardS':'Seraph Halo|Aurora|g|1|L2','cassian.hasteS':'Ribbon Waltz|Mint|a|.8|L2.5','cassian.cresc':'Thunder Drum|Dream|g|1.3','cassian.lunge':'Spiral Dash|Dream|f|.9','cassian.disso':'Pulse Reactor|Rose|g|1|L2',
 'maeve.shift':'!Monarch|Mint|c|.8|L2','maeve.mA':'Ivy Ascent|Venom|t|1','maeve.mB':'Dandelion Wish|Mint|g|1.1','maeve.mC':'Thorn Guard|Venom|g|.8|L1.6','maeve.mE':'!Petal Storm|Mint|c|1.6|L1.6','maeve.mD':'Spirit Tree|Mint|g|1|L3',
 'rook.reload':'!Clockwork Heart|Solar|c|.45|L1.2','rook.rico':'Ricochet|Solar|f|.9','rook.fan':'Star Swarm|Ember|f|1','rook.qdraw':'Blink Echo|Solar|b|.8','rook.dead':'!Doom Mark|Blood|tc|.45|L1.6','rook.dyn':'Firework Bloom|Ember|p|1',
 'elara.rewind':'Infinity Loop|Iris|a|.7|L2','elara.bubble':'Hourglass Seal|Iris|p|1.1|L3','elara.haste':'Ribbon Waltz|Aurora|a|.8|L2.5','elara.echo':'Mirror Well|Iris|c|.8|L2','elara.tstop':'Hourglass Seal|Pearl|g|1.6|L3','elara.accel':'Spiral Dash|Aurora|f|.9',
 'lucia.wings':'Seraph Halo|Solar|a|.8|L3','lucia.dive':'Meteor Dive|Solar|g|1.2','lucia.judg':'Sun Covenant|Sun|G|1.6|L2.5','lucia.mend':'Life Pulse|Solar|o|.55','lucia.feath':'Star Swarm|Pearl|g|1.1','lucia.sanct':'Lotus Awakening|Solar|g|1.3|L3|o.5',
 'luxio.wings':'Phoenix Heart|Ember|a|.7|L2.5','luxio.dive':'Meteor Dive|Ember|g|1.3','luxio.cleave':'Crescent Sweep|Ember|c|1.4','luxio.rain':'Cinderfall|Ember|p|1.5','luxio.brand':'!Doom Mark|Ember|tc|.45|L2','luxio.cata':'Magma Caldera|Ember|g|1.6|L2.5',
 'convex.pgate':'Chain Portal|Aurora|pf|.9|L2.5','convex.phase':'Warp Jump|Aurora|c|.9','convex.vbar':'Star Swarm|Void|c|1.1','convex.rift':'Rift Zipper|Void|p|1.1','convex.kunai':'Frost Needle|Aurora|f|.9','convex.ult':'Wormhole Dive|Void|p|1.5|L2.5',
 'prime.stars':'Binary Suns|Solar|p|1.1|L2','prime.wings':'Seraph Halo|Solar|a|.85|L3','prime.lance':'Helix Drive|Solar|f|1.1|d3','prime.nova':'Quasar Bloom|Solar|g|1.6','prime.aegis':'Aegis|Solar|a|.95|L4','prime.gen':'Spectrum Finale|Solar|g|1.8',
 /* Book III */
 'lexa.bind':'Soul Link|Iris|tc|.8|L2','lexa.ward':'Hex Cage|Iris|a|.8|L3','lexa.matrix':'Triangle Cascade|Mint|g|1.1|L2.5','lexa.revise':'Infinity Loop|Iris|c|.8|L2','lexa.beacon':'!Revive Beacon|Iris|pf|1.1','lexa.amend':'Runic Stair|Iris|g|1.4|L2.5',
 'ethon.thrust':'!Helix Drive|Pearl|f|1|d2.6','ethon.lantern':'Firefly Lantern|Solar|pf|1|L3','ethon.counter':'Mirror Well|Pearl|c|.8|L1.6','ethon.step':'Blink Echo|Pearl|b|.8','ethon.record':'Scan Lattice|Pearl|t|.9|L2','ethon.testament':'Sun Covenant|Pearl|G|1.5|L2.5',
 'velis.plain':'!Bass Cathedral|Aurora|f2|.8','velis.harbor':'Aegis|Aurora|g|1.1|L3','velis.peal':'Thunder Drum|Aurora|g|1.3','velis.hear':'!Nebula Eye|Aurora|o|.45|L1.8','velis.line':'Prism Split|Aurora|f|1','velis.unmuted':'Bass Cathedral|Aurora|g|1.6|L2.5',
 'rennick.hook':'!Drill Rush|Solar|f|.9|L1','rennick.plank':'!Runic Stair|Solar|pf|1|L2.5','rennick.rivet':'Shard Mine|Solar|pf|.9','rennick.tow':'Soul Link|Solar|tc|.8|L1.8','rennick.keel':'Ember Cyclone|Solar|a|.85|L1.2','rennick.span':'Runic Stair|Solar|g|1.5|L3',
 'mirelle.cross':'Teleport Column|Dream|g|.9','mirelle.line':'Rift Zipper|Dream|pf|1','mirelle.turn':'Spiral Dash|Dream|f|.9','mirelle.kept':'!Hourglass Seal|Dream|a|.55|L2','mirelle.door':'Cathedral Gate|Dream|pf|.8|L2','mirelle.passage':'Wormhole Dive|Dream|g|1|L2',
 'aequa.sow':'!Dandelion Wish|Venom|p|1.2','aequa.prune':'!Scissor Arc|Venom|f2|.7','aequa.tend':'Spirit Tree|Mint|g|1|L3','aequa.root':'!Ivy Ascent|Venom|t|1','aequa.even':'!Lotus Awakening|Mint|g|1.2|L2.5|o.6','aequa.harvest':'Mana Harvest|Venom|g|1.2',
 /* Book IV */
 'kael.long':'Solar Comet|Sun|f|1','kael.stake':'Firefly Lantern|Sun|p|.9|L2.5','kael.volley':'Star Swarm|Sun|f|1','kael.vault':'Meteor Dive|Sun|g|1.1','kael.recall':'!Teleport Column|Sun|g|1','kael.watch':'Radiant Mantle|Sun|a|.85|L3',
 'aerin.updraft':'Helix Drive|Aurora|f|1|d2.6','aerin.tailwind':'Ribbon Waltz|Aurora|c|1|L1.5','aerin.pinion':'Star Swarm|Aurora|f|1','aerin.thermal':'Sand Devil|Aurora|p|1.1|L2.5','aerin.gyre':'Spiral Dash|Aurora|g|1','aerin.banner':'Aurora Curtain|Aurora|g|1.2|L3',
 'odalys.broadside':'Pulsar Jets|Solar|pf|.9|L1.6','odalys.puffin':'!Monarch|Pearl|t|.8|L1.6','odalys.chain':'Ricochet|Solar|f|.9','odalys.smoke':'Toxic Fumes|Pearl|g|1.1|L2.5','odalys.grapple':'Drill Rush|Pearl|f|.9|L1','odalys.gull':'Firefly Lantern|Solar|pf|1|L3',
 'tavi.hook':'!Crescent Sweep|Venom|c|1.1','tavi.sling':'Solar Comet|Venom|f|.9','tavi.reaper':'Ember Cyclone|Venom|a|.9|L1.2','tavi.snare':'Ivy Ascent|Venom|t|1','tavi.burrow':'Ground Split|Venom|g|1.1','tavi.stand':'Stone Leviathan|Venom|g|1.2',
 'vellum.frieze':'Prism Split|Pearl|f|1','vellum.note':'!Star Key|Pearl|t|.8','vellum.chapter':'Life Pulse|Pearl|o|.55','vellum.page':'Ribbon Waltz|Pearl|c|.9|L1.5','vellum.ward':'!Hex Cage|Pearl|a|.8|L3','vellum.unwind':'Data Tornado|Pearl|g|1.2|L2.5'
};
NV.AB=NVAB;
const nvSpec=str=>{const plain=str[0]==='!';const p=(plain?str.slice(1):str).split('|');const o={name:p[0],pal:p[1],mode:p[2],s:+p[3]||1,plain};for(const q of p.slice(4)){if(q[0]==='L')o.L=+q.slice(1);if(q[0]==='d')o.d=+q.slice(1);if(q[0]==='o')o.op=+q.slice(1)}return o};
function nvHeroFx(str){const S=nvSpec(str),f=P.face,fx=Math.sin(f),fz=Math.cos(f),s=S.s,o={pal:S.pal,s,prio:S.plain?1:0};
 if(!S.plain)o.op=s>=2.2?.55:s>=1.4?.68:.8;if(S.op)o.op=S.op;
 const L=S.L;if(L){o.loop=true;o.life=L}
 const tgt=()=>{let t=null;try{t=aimTarget(16)}catch(e){}return t};
 switch(S.mode){
  case'g':Object.assign(o,nvAt(P.x,P.z),{ground:true});break;
  case'G':Object.assign(o,nvAt(P.x,P.z,.15),{rx:-PI/2});break;
  case'c':Object.assign(o,{x:P.x,y:P.y+1.15,z:P.z,yaw:f});break;
  case'o':Object.assign(o,{face:'cam',follow:()=>!P.dead&&{x:P.x,y:P.y+3,z:P.z}});break;
  case'a':Object.assign(o,{loop:true,life:L||2.5,follow:()=>!P.dead&&{x:P.x,y:P.y+1.1,z:P.z}});break;
  case'f':{const d=S.d||2.2;Object.assign(o,{x:P.x+fx*d*s,y:P.y+1.15,z:P.z+fz*d*s,yaw:nvFace(f)});break}
  case'f2':Object.assign(o,{x:P.x+fx*1.4,y:P.y+1.1,z:P.z+fz*1.4,yaw:f});break;
  case'b':Object.assign(o,{x:P.x,y:P.y+1.1,z:P.z,yaw:nvFace(f)+PI});break;
  case't':{const t=tgt();const x=t?t.x:P.x+fx*6,z=t?t.z:P.z+fz*6;Object.assign(o,nvAt(x,z),{ground:true});break}
  case'tc':{const t=tgt();if(t)Object.assign(o,{face:'cam',follow:()=>!t.dead&&{x:t.x,y:t.y+(t.hop||0)+(t.h||2)+.9,z:t.z}});else Object.assign(o,{face:'cam',x:P.x+fx*6,y:P.y+2.4,z:P.z+fz*6});break}
  case'p':{let q=null;try{q=aimGround(14,7)}catch(e){}if(!q)q={x:P.x+fx*7,z:P.z+fz*7};Object.assign(o,nvAt(q.x,q.z),{ground:true});break}
  case'pf':Object.assign(o,nvAt(P.x+fx*2.6,P.z+fz*2.6),{ground:true,yaw:f});break}
 return nv(S.name,o)}
NV.heroFx=nvHeroFx;
/* the effect plays when the ability lands: on its first event, or at once if it has none */
{const _ba=beginAct;beginAct=function(def,isAtk){const r=_ba.apply(this,arguments);
  try{if(!isAtk&&def&&P.act&&P.act.def===def&&typeof Hero!=='undefined'){const K=KIT(),ab=K&&K.ab&&K.ab.includes(def)?def:null;const sp=ab&&NVAB[Hero.key+'.'+ab.id];
   if(sp){const evs=P.act.ev.slice().sort((a,b)=>a.u-b.u);const ev=evs[0];if(ev&&!ev.done){const f0=ev.fn;let did=0;ev.fn=function(){const q=f0.apply(this,arguments);if(!did){did=1;try{nvHeroFx(sp)}catch(e){}}return q}}else nvHeroFx(sp)}}}catch(e){}
  return r};window.beginAct=beginAct}
/* warm the current hero's effects when a scene starts */
{const _bp=beginPlay;beginPlay=function(){const r=_bp.apply(this,arguments);try{const k=Hero.key;const L=[];for(const id in NVAB)if(id.startsWith(k+'.')){const S=nvSpec(NVAB[id]);L.push(S.name+'|'+S.pal)}if(NV.nvWarm)NV.nvWarm(L)}catch(e){}return r}}

/* ---------------------------------------------------------------- enemies
   'Effect|Palette|where|size|options'   palette * = the enemy's own colour.
   where: E at its chest · Eg under it · Ed along its facing, travelling with it · Ef2 burst in front of it · Efg on the ground in front
   Ea an aura that follows it · Eo over its head · Po over your head (it has marked you) · P under you */
const NVEN={
 'melee:rec':'Crescent Sweep|*|Ef2|.55','charger:rec':'Crescent Sweep|*|Ef2|.6','charger:tele':'Spiral Dash|*|Ed|.6|L.6','b3oath:rec':'Crescent Sweep|*|Ef2|.7','b3mend:rec':'Crescent Sweep|*|Ef2|.6','b3absolve:rec':'Crescent Sweep|Pearl|Ef2|.6',
 'melee:wind>':'Crescent Sweep|*|Ef2|.55','sniper:aim':'Doom Mark|Blood|Po|.3|L1.2','spitter:aim>':'Toxic Fumes|*|Ef2|.4','b4skiff:aim':'Scan Lattice|*|P|.6|L1','b4gear:air>':'Thunder Drum|Solar|Eg|.5','fast:dash':'Blink Echo|*|Ed|.6|L.6','jumper:rec':'Thunder Drum|*|Eg|.6','charger:charge':'Drill Rush|*|Ed|.7|L1',
 'hexer:cast':'Summoning Pool|*|Eg|.55|L1.2','summoner:raise':'Summoning Pool|Void|Eg|.9|L2','mender:heal':'Life Pulse|Mint|Eo|.4','bomber:fuse':'Pulse Reactor|Ember|Ea|.5|L1.5',
 'b3oath:chain':'Soul Link|*|Ed|.7|L1.2','b3mirror:bash':'Crown Break|Pearl|Ef2|.6','b3mirror:lunge':'Spiral Dash|Pearl|Ed|.7','b3mirror:guard':'Aegis|Pearl|Ea|.5|L1.5',
 'b3whisper:fade':'Warp Jump|Void|E|.6','b3whisper:strike':'Scissor Arc|Void|Ef2|.6','b3verdict:vrec':'Thunder Drum|Solar|Efg|.8','b3verdict:verdict':'Doom Mark|Blood|Po|.35|L2',
 'b3swoop:flare':'Crown Break|Pearl|E|.8','b3swoop:swoop':'Blink Echo|Pearl|Ed|.7','b3mend:mend':'Life Pulse|Mint|Eo|.4','b3mend:broken':'Obsidian Shatter|*|E|.7',
 'b3hush:hcast':'Hourglass Seal|Iris|Eg|.6|L2','b3burrow:sink':'Ground Split|Venom|Eg|.6','b3burrow:erupt':'Ivy Ascent|Venom|Eg|.8','b3burrow:root':'Thorn Guard|Venom|P|.5|L1.5',
 'b3cling:cling':'Hex Cage|Void|Pa|.5|L1.5','b3smith:build':'Clockwork Heart|Solar|Eg|.6|L2','b3absolve:absolve':'Seraph Halo|Pearl|Eg|.7|L1.5','b3spin:spin':'Ember Cyclone|*|Ea|.7|L1.5',
 'b3rook:rdash':'Drill Rush|*|Ed|.8|L.8','b3rook:judge':'Crown Break|Solar|E|.8','b3sweep:sweep':'Crescent Sweep|*|Ef2|.9','b3shard:rec':'Crescent Sweep|*|Ef2|.45',
 'b4dive:dive':'Spiral Dash|*|Ed|.7|L.8','b4legion:bash':'Crown Break|Solar|Ef2|.55','b4legion:rec':'Crescent Sweep|Solar|Ef2|.55','b4signifer:cast':'Seraph Halo|Solar|Eg|.7|L1.2','b4mason:raise':'Seismic Steps|Solar|Eg|.8',
 'b4skiff:fire':'Solar Comet|*|Ed|.6|L.8','b4fleet:gone':'Warp Jump|Pearl|E|.6','b4fleet:claw':'Triple Rend|Pearl|Ed|.5','b4gear:fling':'Spiral Dash|Solar|Ed|.5','b4cherub:drop':'Meteor Dive|Solar|Eg|.6',
 'b4corsair:flurry':'Triple Rend|*|Ed|.6','b4corsair:swing':'Crescent Sweep|*|Ef2|.6','b4brute:steam':'Toxic Fumes|Pearl|Eg|.6|L1.5','b4brute:charge':'Drill Rush|*|Ed|.8|L1',
 'b4spider:burst':'Shard Mine|*|Eg|.6','b4levy:levy':'Mana Harvest|Solar|P|.6','b4falx:reap':'Crescent Sweep|Venom|Ef2|.8','b4falx:hook':'Scissor Arc|Venom|Ef2|.5','b4seer:cast':'Nebula Eye|*|Eo|.35|L1.2',
 'b4echo:thrust':'Helix Drive|Solar|Ed|.5|L.6','b4echo:mend':'Life Pulse|Mint|Eo|.4','b4sentinel:sweep':'Crescent Sweep|Solar|Ef2|1','b4sentinel:bgone':'Warp Jump|Solar|E|.7','b4sentinel:gust':'Sand Devil|Pearl|Eg|.7|L1.2',
 'b5wisp:dart':'Blink Echo|Pearl|Ed|.45','b5wyvern:dive':'Spiral Dash|Ember|Ed|.7','b5fear:lunge':'Spiral Dash|Void|Ed|.6','b5fear:claw':'Triple Rend|Void|Ed|.5','b5brute:pull':'Gravity Implosion|Void|Ef2|.6',
 'b5acolyte:cast':'Summoning Pool|Ember|Eg|.55|L1.2','b5sentinel:volley':'Star Swarm|Solar|Ed|.6|L.8','b5ward:thrust':'Helix Drive|Void|Ed|.6|L.6','b5archer:hop':'Blink Echo|Solar|E|.5',
 'b5mask:weep':'Falling Rain|Void|Eg|.6|L1.5','b5prism:slam':'Prism Detonation|Iris|Efg|.8','b5drake:charge':'Drill Rush|Ember|Ed|.7|L1'
};
NV.EN=NVEN;
const eCol=e=>{const D=(typeof EDEF!=='undefined'&&EDEF[e.kind])||{};return D.hc!==undefined?D.hc:(typeof e.hc==='number'&&e.hc>1?e.hc:0xb054ff)};
let enBudget=4;onTick(dt=>{enBudget=Math.min(4,enBudget+dt*3)});
function nvEnemyFx(e,str){const S=nvSpec(str),f=e.f||0,k=Math.max(.6,Math.min(2,(e.h||2)/2)),s=S.s*k,y=e.y+(e.hop||0);
 const o={pal:S.pal==='*'?nvPal(eCol(e)):S.pal,s,prio:0,op:.8};if(S.L){o.loop=true;o.life=S.L}
 const alive=()=>!e.dead&&ENEM.includes(e);
 switch(S.mode){
  case'E':Object.assign(o,{x:e.x,y:y+(e.h||2)*.55,z:e.z,yaw:f});break;
  case'Eg':Object.assign(o,nvAt(e.x,e.z),{ground:true});break;
  case'Ed':Object.assign(o,{yaw:nvFace(f),follow:()=>alive()&&{x:e.x+Math.sin(e.f)*s,y:e.y+(e.hop||0)+(e.h||2)*.5,z:e.z+Math.cos(e.f)*s,yaw:nvFace(e.f)}});if(!S.L)o.life=Math.min(1,o.life||1);break;
  case'Ef2':Object.assign(o,{x:e.x+Math.sin(f)*(e.r+.9),y:y+(e.h||2)*.5,z:e.z+Math.cos(f)*(e.r+.9),yaw:f});break;
  case'Efg':{const d=e.r+1.4;Object.assign(o,nvAt(e.x+Math.sin(f)*d,e.z+Math.cos(f)*d),{ground:true});break}
  case'Ea':Object.assign(o,{loop:true,life:S.L||1.5,follow:()=>alive()&&{x:e.x,y:e.y+(e.hop||0)+(e.h||2)*.5,z:e.z}});break;
  case'Eo':Object.assign(o,{face:'cam',follow:()=>alive()&&{x:e.x,y:e.y+(e.hop||0)+(e.h||2)+.8,z:e.z}});break;
  case'Po':Object.assign(o,{face:'cam',s:S.s,prio:1,follow:()=>!P.dead&&{x:P.x,y:P.y+3,z:P.z}});break;
  case'Pa':Object.assign(o,{s:S.s,follow:()=>!P.dead&&{x:P.x,y:P.y+1.1,z:P.z}});break;
  case'P':Object.assign(o,nvAt(P.x,P.z),{ground:true,s:S.s});break}
 return nv(S.name,o)}
NV.enemyFx=nvEnemyFx;
/* every enemy shot leaves the muzzle with a needle of light in the shot's colour (projectiles themselves are unchanged) */
{const _ep=eproj;eproj=function(e,o){const r=_ep.apply(this,arguments);try{if(playOn&&e&&!e.boss&&!e.dead&&TIME>=(e.nvP||0)&&enBudget>=1&&Math.hypot(e.x-P.x,e.z-P.z)<40){e.nvP=TIME+1.2;enBudget-=1;
  const f=FACE(TX-e.x,TZ-e.z),k=Math.max(.6,Math.min(1.6,(e.h||2)/2));nv('Frost Needle',{pal:nvPal(o&&o.col!==undefined?o.col:eCol(e)),s:.42*k,op:.8,x:e.x+Math.sin(f)*(e.r+.9*k),y:e.y+(e.hop||0)+(e.h||2)*((o&&o.oy)||.6),z:e.z+Math.cos(f)*(e.r+.9*k),yaw:nvFace(f),dur:.7})}}catch(x){}return r};window.eproj=eproj}
/* a Gilder's healing tether: a heartbeat of light over the foe it is mending */
onTick(()=>{if(!playOn)return;for(const e of ENEM){if(e.dead||e.kind!=='gilder'||!e.beam||!e.pat||e.pat.dead)continue;if(TIME<(e.nvG||0))continue;e.nvG=TIME+1.6;const p=e.pat;nv('Life Pulse',{pal:'Solar',s:.38,op:.85,face:'cam',x:p.x,y:p.y+(p.h||2)+.9,z:p.z})}});
/* an enemy plays its attack's effect when it enters that attack: at most one a second each, and a few a second in all */
onTick(()=>{if(!playOn)return;for(const e of ENEM){if(e.dead||e.boss){continue}const st=e.st;if(st===e.nvSt)continue;const was=e.nvSt;e.nvSt=st;
  const D=(typeof EDEF!=='undefined'&&EDEF[e.kind])||{},ai=D.ai||'melee';const sp=(st&&st!=='idle'&&NVEN[ai+':'+st])||(was&&NVEN[ai+':'+was+'>']);if(!sp)continue;
  if(TIME<(e.nvT||0)||enBudget<1)continue;if(Math.hypot(e.x-P.x,e.z-P.z)>40)continue;e.nvT=TIME+1;enBudget-=1;try{nvEnemyFx(e,sp)}catch(x){}}});

/* ---------------------------------------------------------------- bosses
   'Effect|Palette|where|size|options'   palette * = the boss's own colour.
   where: B under the boss · Bc at its chest · Bo over its head · F along its facing · Ff2 burst in front · T on its target spot (or you)
   P under you · G laid flat under the boss */
const NVBM={
 slam:'Thunder Drum|*|T|1.5',charge:'Drill Rush|*|F|1.3|L1',bash:'Crown Break|*|Ff2|1.1',rally:'Bass Cathedral|*|B|1.6',brood:'Summoning Pool|*|B|1.6|L2.5',nova:'Quasar Bloom|*|B|2',
 fan:'Prism Split|*|F|1.4|L1.2',rain:'Cinderfall|*|P|1.6',blink:'Warp Jump|*|Bc|1.2',flurry:'Triple Rend|*|F|1.3',blinkstrike:'Scissor Arc|*|Ff2|1.2',knives:'Star Swarm|*|F|1.3|L1',
 leap:'Meteor Dive|*|B|1.6',spiral:'Spiral Galaxy|*|B|1.6|L2.5',quake:'Fault Line|*|B|1.8',well:'Gravity Implosion|*|T|1.5',sludge:'Toxic Fumes|Venom|P|1.3|L3',frost:'Ice Spire|Aurora|P|1.3',
 inferno:'Magma Caldera|Ember|B|1.5|L3|o.55',rift:'Rift Zipper|Void|P|1.4',
 b3door:'Cathedral Gate|*|B|1.4|L3',b3quake:'Seismic Steps|*|B|1.7',b3keys:'Star Key|*|P|1.2',b3chorus:'Bass Cathedral|*|B|1.6|L2',b3echofan:'Prism Split|*|F|1.4|L1.2',b3clones:'Mirror Well|*|B|1.5|L2',
 b3cleave:'Crescent Sweep|*|Ff2|1.8',b3praxis:'Prism Detonation|*|T|1.5',b3dive:'Meteor Dive|*|B|1.6',b3wheel:'Orrery Drive|*|B|1.6|L3',b3balance:'Binary Suns|*|B|1.6|L3',b3verdict:'Doom Mark|Blood|Po|.45|L2.5',
 b3bell:'Thunder Drum|*|B|1.8',b3thorns:'Ivy Ascent|Venom|P|1.2',b3hedge:'Thorn Guard|Venom|B|1.4|L3',b3hushfield:'Hourglass Seal|*|B|1.6|L3',b3quiet:'Event Horizon|*|B|1.4|L3',b3petals:'Petal Storm|Rose|B|3|L3',
 b3maul:'Ground Split|*|T|1.6',b3pour:'Magma Caldera|Ember|T|1.1|L3|o.5',b3anvils:'Meteor Dive|Solar|P|1.4',b3gesture:'Crown Break|*|Bc|1.6',b3smiths:'Clockwork Heart|Solar|B|1.4|L3',b3rush:'Drill Rush|*|F|1.3|L1',
 b3coins:'Ricochet|Solar|F|1.3|L1.2',b3seal:'Hex Cage|*|P|1|L2.5',b3toll:'Pulse Reactor|*|B|1.5|L2',b3ledger:'Scan Lattice|*|P|1.2|L2',b3glide:'Blink Echo|*|Bc|1.4',b3choir:'Seraph Halo|*|B|1.6|L3',
 b3rverdict:'Sun Covenant|*|PG|1.4|L2.5',b3rcross:'Scissor Arc|*|Ff2|1.6',b3rprec:'Shard Mine|*|T|1.4',b3rweigh:'Binary Suns|*|B|1.6|L3',b3revise:'Infinity Loop|*|Bc|1.4|L2.5',b3edicts:'Runic Stair|*|B|1.6|L3',b3yinyang:'Eclipse Transit|*|B|1.8|L3',
 b4march:'Seismic Steps|*|B|1.7',b4spiral:'Spiral Galaxy|*|B|1.7|L3',b4pillarfall:'Meteor Dive|Pearl|P|1.4',b4gaze:'Nebula Eye|*|Bo|.8|L2.5',b4broadside:'Pulsar Jets|*|Ff2|1.3|L2',b4gale:'Sand Devil|Pearl|B|1.6|L3',
 b4talon:'Triple Rend|*|F|1.5',b4search:'Scan Lattice|*|P|1.3|L2.5',b4span:'Runic Stair|*|B|1.6|L3',b4crane:'Meteor Dive|*|T|1.5',b4compass:'Orrery Drive|*|B|1.6|L2.5',b4rivets:'Shard Mine|Solar|P|1.3',
 b4tally:'Data Tornado|*|B|1.6|L3',b4grid:'Triangle Cascade|*|P|1.4|L2',b4rings:'Ringworld|*|B|1.6|L3',b4levy:'Mana Harvest|*|B|1.6',b4reap:'Crescent Sweep|*|Ff2|1.8',b4howl:'Bass Cathedral|*|B|1.7|L2',
 b4rockfall:'Meteor Dive|Solar|P|1.5',b4spear:'Helix Drive|*|F|1.5|L1.2',b4starfall:'Star Swarm|Solar|P|1.6|L2',b4lunge:'Spiral Dash|*|F|1.5',b4echoes:'Mirror Well|*|B|1.6|L2.5',b4carve:'Scissor Arc|*|Ff2|1.6',
 b4sunburst:'Solar Flare|Sun|B|2',b4raise:'Summoning Pool|*|B|1.8|L3',b4aqueduct:'Ocean Break|Aurora|F|1.1|o.5',b4discs:'Ricochet|*|F|1.4|L1.5',b4strike:'Thunder Fork|*|P|1.4',b4border:'Aurora Curtain|*|B|2|L3',b4sentinels:'Teleport Column|*|B|1.6',
 b5breath:'Flame Jet|*|F|1.8|L1.5',b5gust:'Sand Devil|Pearl|B|1.6|L2',b5dive:'Meteor Dive|*|B|1.6',b5grid:'Triangle Cascade|*|P|1.4|L2',b5pages:'Star Swarm|Pearl|F|1.4|L1.5',b5eye:'Nebula Eye|*|Bo|.8|L2.5',
 b5rosefire:'Blossom Burst|Rose|P|1.4',b5brood:'Summoning Pool|*|B|1.6|L2.5',b5shatter:'Obsidian Shatter|*|Bc|1.6',b5pulse:'Pulse Reactor|*|B|1.6|L2',b5unmake:'Event Horizon|*|Bc|1.4|L2.5',
 b5riftslam:'Ground Split|Void|T|1.6',b5whisper:'Toxic Fumes|Void|P|1.2|L2.5',b5spill:'Maelstrom|Void|B|1.6|L3',b5feathers:'Star Swarm|Solar|F|1.5|L1.5',b5lance:'Helix Drive|Solar|F|1.6|L1.2',b5shatsky:'Cinderfall|Void|P|1.6',b5riftwing:'Rift Zipper|Void|P|1.5'
};
NV.BM=NVBM;
function nvBossFx(e,str){const S=nvSpec(str),f=e.f||0,s=S.s*Math.max(1,Math.min(1.6,(e.sc||1.5)/1.5)),o={pal:S.pal==='*'?nvPal(e.hc):S.pal,s,prio:.5};
 o.op=s>=2.2?.55:s>=1.4?.68:.8;if(S.op)o.op=S.op;if(S.L){o.loop=true;o.life=S.L}const y=e.y+(e.hop||0);
 switch(S.mode){
  case'B':Object.assign(o,nvAt(e.x,e.z),{ground:true});break;
  case'Bc':Object.assign(o,{x:e.x,y:y+e.h*.5,z:e.z,yaw:f});break;
  case'Bo':Object.assign(o,{face:'cam',follow:()=>!e.dead&&{x:e.x,y:e.y+(e.hop||0)+e.h+1.6,z:e.z}});break;
  case'F':Object.assign(o,{yaw:nvFace(f),follow:()=>!e.dead&&{x:e.x+Math.sin(e.f)*(e.r+2*s),y:e.y+(e.hop||0)+Math.min(e.h*.5,2.5),z:e.z+Math.cos(e.f)*(e.r+2*s),yaw:nvFace(e.f)}});if(!S.L)o.life=1.3;break;
  case'Ff2':Object.assign(o,{x:e.x+Math.sin(f)*(e.r+1.6),y:y+Math.min(e.h*.5,2.5),z:e.z+Math.cos(f)*(e.r+1.6),yaw:f});break;
  case'T':{const x=e.tx!==undefined&&e.tx!==null&&isFinite(e.tx)?e.tx:P.x,z=e.tz!==undefined&&e.tz!==null&&isFinite(e.tz)?e.tz:P.z;Object.assign(o,nvAt(x,z),{ground:true});break}
  case'P':Object.assign(o,nvAt(P.x,P.z),{ground:true});break;
  case'PG':Object.assign(o,nvAt(P.x,P.z,.15),{rx:-PI/2});break;
  case'Po':Object.assign(o,{face:'cam',s:S.s,follow:()=>!P.dead&&{x:P.x,y:P.y+3.1,z:P.z}});break}
 return nv(S.name,o)}
NV.bossFx=nvBossFx;
for(const k in NVBM){const B=BM[k];if(!B||typeof B.fire!=='function'||B.nvWrapped)continue;const f0=B.fire;B.nvWrapped=1;B.fire=function(e){const r=f0.apply(this,arguments);try{if(e&&!e.dead)nvBossFx(e,NVBM[k])}catch(x){}return r}}

/* ---------------------------------------------------------------- ground strikes and explosions, from anyone */
const RECENT=[];const near=(x,z,r)=>{const t=TIME;for(let i=RECENT.length-1;i>=0;i--){const q=RECENT[i];if(t-q.t>.35){RECENT.splice(i,1);continue}if(Math.hypot(q.x-x,q.z-z)<r)return true}return false};
/* any effect placed on the ground marks that spot for a moment, so a strike's own effect is never doubled by a generic impact */
{const _pl=NV.play;NV.play=function(k,o){const h=_pl.apply(this,arguments);try{if(h&&o&&o.ground&&isFinite(o.x)&&isFinite(o.z))RECENT.push({x:o.x,z:o.z,t:TIME})}catch(e){}return h}}
let imBudget=3;onTick(dt=>{imBudget=Math.min(3,imBudget+dt*2.5)});
function nvImpact(x,z,r,col){if(!playOn||r<1.1||imBudget<1||near(x,z,Math.max(1.2,r*.6)))return;if(Math.hypot(x-P.x,z-P.z)>45)return;imBudget-=1;
 const big=r>2.2;nv(big?'Thunder Drum':'Prism Detonation',Object.assign(nvAt(x,z),{ground:true,pal:nvPal(col),s:Math.max(.5,Math.min(2.4,r*(big?.42:.55))),op:.7,dur:big?1.1:1.2}))}
NV.impact=nvImpact;
const relayHeld=()=>{try{return typeof O!=='undefined'&&O&&O.sup>0&&!O.relayIn}catch(e){return false}};
{const _t=telegraph;telegraph=function(x,z,r,t,fn,col){const root=RT.root;const res=_t.apply(this,arguments);try{if(!relayHeld()&&isFinite(x)&&isFinite(z)&&t>0)TM(t,()=>{if(RT.root===root)nvImpact(x,z,r||1.5,col===undefined?0xff3a4a:col)})}catch(e){}return res};window.telegraph=telegraph}
{const _b=boomAt;boomAt=function(x,z,rad,dmg,col,y){const res=_b.apply(this,arguments);try{if(!relayHeld())nvImpact(x,z,rad||2,col===undefined?0xffa040:col)}catch(e){}return res};window.boomAt=boomAt}
}

/* ---- g18_progheal.js ---- */
/* v1.9.1 · chapter clears are written back on every scene start (see chHeal in the core): a cleared chapter can never
   again look NEW or 1/4, and the chapter after it, or the next book, can never stay locked because a flag went missing. */
{const _bp=beginPlay;beginPlay=function(){try{if(typeof chHeal==='function'&&chHeal())saveProg()}catch(e){}return _bp.apply(this,arguments)}}
/* read-only view of Book IV boss set pieces, for the automated boss tests */
window.B4DBG={gy:(x,z)=>gY(x,z),get anch(){return ANCH4},get shel(){return SHEL},get chan(){return CHAN}};
/* ---------- 💾 Save check (v1.9.3): one place that shows what this browser and the account really hold, with a report to copy.
   On the title screen footer, and from the chapter menu. Nothing here changes the save. ---------- */
const SAVECHK=(()=>{const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function report(){const L=[],st=(()=>{try{return NCSAVE.status()}catch(e){return{}}})();
  L.push('Neon Codex Massive v'+(window.NCM_VERSION||'?')+' · '+new Date().toISOString());
  L.push('Profile '+(typeof PROF!=='undefined'?PROF.cur:'?')+' · signed in '+(!!st.signedIn)+' · server '+(st.server||'none')+' · last account sync '+(st.last?new Date(st.last).toISOString():'never')+' · ok '+st.ok+(st.err?' · error '+st.err:'')+' · waiting '+(!!st.dirty));
  let ls='ok',sz=0;try{const k='__ncm_t';localStorage.setItem(k,'1');localStorage.removeItem(k);sz=(localStorage.getItem('nca_prog_v1')||'').length}catch(e){ls='FAILS ('+(e.name||e)+')'}
  let tot=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);tot+=(k.length+(localStorage.getItem(k)||'').length)}}catch(e){}
  L.push('Browser save '+ls+' · progress '+Math.round(sz/1024)+' KB · all game storage '+Math.round(tot/1024)+' KB'+(window.__saveErr?' · last save error '+window.__saveErr:''));
  const gr=PROG._grades||{},cl=PROG._cleared||{},dc=PROG._dcl||{};
  for(let n=22;n<=35;n++){const id='ch'+n,C=CHI[id];if(!C)continue;const p=PROG[id];
   L.push((n<29?'IV':'V')+'·'+ROMAN[n-(n<29?21:28)]+' '+C.title+': '+chStatus(C)+' · saved '+(p?(p.done?'done':'step '+p.i):'none')+' · clear records ['+[cl[id]&&'cleared',dc[id]&&'difficulty',gr[id]&&'grade',PROG['rw_'+id]&&'reward'].filter(Boolean).join(', ')+'] · open '+(!!chUnlocked(C)))}
  return L.join('\n')}
 function open(){let el=document.getElementById('ncm-savechk');if(el)el.remove();el=document.createElement('div');el.id='ncm-savechk';
  el.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(4,6,18,.82);display:flex;align-items:center;justify-content:center;font:13px/1.45 system-ui,sans-serif;color:#eef';
  const r=report(),b5=!!chUnlocked(CHI.ch29);
  el.innerHTML='<div style="width:min(760px,94vw);max-height:88vh;overflow:auto;background:#10132a;border:1px solid #5a6bd8;border-radius:14px;padding:18px 20px"><div style="font:700 18px system-ui;margin-bottom:4px">💾 Save check</div>'
   +'<div style="color:#aab;margin-bottom:10px">What this browser and your account hold right now. Book V is <b style="color:'+(b5?'#7dffb0">open':'#ff9a9a">locked: Book IV · Chapter VII has no clear on record yet')+'</b>.</div>'
   +'<pre id="ncm-sc-r" style="white-space:pre-wrap;background:#070916;border-radius:8px;padding:10px;font:12px/1.5 ui-monospace,monospace;color:#dde">'+E(r)+'</pre>'
   +'<div style="display:flex;gap:8px;margin-top:10px"><button id="ncm-sc-c" class="pb">Copy report</button><button id="ncm-sc-s" class="pb ghost">Sync with my account now</button><button id="ncm-sc-x" class="pb ghost">Close</button></div></div>';
  document.body.appendChild(el);
  el.querySelector('#ncm-sc-x').onclick=()=>el.remove();el.onclick=e=>{if(e.target===el)el.remove()};
  el.querySelector('#ncm-sc-c').onclick=async()=>{const t=report();try{await navigator.clipboard.writeText(t);el.querySelector('#ncm-sc-c').textContent='Copied ✓'}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(x){}ta.remove();el.querySelector('#ncm-sc-c').textContent='Copied ✓'}};
  el.querySelector('#ncm-sc-s').onclick=async()=>{const b=el.querySelector('#ncm-sc-s');b.textContent='Syncing…';try{saveProg();await NCSAVE.sync('signin')}catch(e){}open()}}
 /* a button on the title screen footer and in the chapter menu */
 setInterval(()=>{try{const f=document.querySelector('.mm-f');if(f&&!f.querySelector('[data-ncmsc]')){const b=document.createElement('button');b.className='pb ghost';b.dataset.ncmsc=1;b.textContent='💾 Save check';b.onclick=e=>{e.stopPropagation();open()};f.appendChild(b)}
  const c=document.querySelector('#chsel.on');if(c&&!document.getElementById('ncm-sc-b')){const b=document.createElement('button');b.id='ncm-sc-b';b.className='pb ghost';b.textContent='💾 Save check';b.style.cssText='position:absolute;right:16px;bottom:14px;z-index:5';b.onclick=e=>{e.stopPropagation();open()};c.appendChild(b)}}catch(e){}},1000);
 return{open,report}})();
window.SAVECHK=SAVECHK;

return{B4M,B4D,B5M,B5D,API:typeof B4API!=='undefined'?B4API:null}})();
