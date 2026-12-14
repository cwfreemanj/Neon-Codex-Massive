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
