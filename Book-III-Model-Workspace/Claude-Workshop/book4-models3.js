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
