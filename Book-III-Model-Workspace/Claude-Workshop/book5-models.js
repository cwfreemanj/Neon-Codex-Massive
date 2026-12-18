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
