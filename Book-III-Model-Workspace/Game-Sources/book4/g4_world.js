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
const sayB=(c,i,who)=>{const b=CHD[c].beats[i];return b?[who||'starr',b[0]+'. '+b[1]]:null};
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
for(const id of B4IDS){const c=CHD[id],L=B4L[id],n=c.n;
 const C={id,n,tier:7,book:4,title:c.title,place:c.place,icon:L.icon,accent:L.accent,theme:L.theme,mood:L.mood,ground:L.ground,boss:L.boss,rec:L.rec,pool:POOL4[id].slice(),len:L.len,blurb:c.world.feel+'. '+c.mech[0]+'.',intro:c.intro,outro:c.outro,fx:FX4[L.theme]};
 if(!CHI[id]){CHAPTERS.push(C);CHI[id]=C}
 const segs=[{t:'entry',npc:L.npc.map(x=>x.slice()),w:L.entryShip?20:30,len:L.entryShip?40:26,sky:L.sky||0,ship:L.entryShip||null},COR()];if(L.sky)segs[1].sky=1;
 /* objective lines are spoken by this chapter's own cast in turn (its two NPCs and the ally), each in their own portrait */
 const cast=[...new Set([...(L.npc||[]).map(n=>n[0]),L.ally].filter(Boolean))],cast2=cast.filter(h=>h!=='starr'),CAST=cast2.length?cast2:['starr'];
 L.rooms.forEach((r,i)=>{const sy=r.say!=null?sayB(id,r.say,CAST[r.say%CAST.length]):null;
  if(r.t==='corr'){const s=COR();if(r.lift)s.lift=1;if(r.sky||L.sky)s.sky=1;segs.push(s);return}
  const o={name:r.name,dress:L.theme,g:(r.g||[]).map(x=>x.slice()),sky:r.sky||L.sky||0,ship:r.ship||null,hz4:r.hz||null};if(r.w)o.w=r.w;if(r.len)o.len=r.len;if(sy)o.say=sy;if(r.n)o.n=r.n;if(r.t==='rift')o.chest=1;
  if(r.t==='boss'){segs.push(Object.assign(BOS({kind:L.boss,hp:L.bossHp,tag:'b'+i,dress:L.theme,say:sy}),{sky:r.sky||L.sky||0,ship:r.ship||null,w:r.w||WID4.boss,len:r.len||LEN4.boss}));return}
  segs.push(r.t==='rift'?RFT(o):ARN(o));const nx=L.rooms[i+1];if(nx&&nx.t!=='corr'){const s=COR();if(L.sky||(o.sky&&nx.sky))s.sky=1;segs.push(s)}});
 for(const s of segs){s.w=s.w||WID4[s.t];s.len=s.len||LEN4[s.t]}
 LAYOUT[id]={seed:L.seed,paint:L.paint,paintC:L.paintC,wall:L.wall,tag:L.theme,segs}}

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
 for(const o of sc.objs){if(SW[o.k]){o.k=SW[o.k];if(o.k==='b4lamp'&&o.y)o.y=0}if(o.k==='brazier'&&(sc.b4sky||inside))o.k='b4stormlantern';if(o.k==='portalS'&&o.d&&o.d.target==='hub'){o.d.target=HUBID;o.d.label='CAELIFEX'}}
 const KEEP4=new Set(['b4rail','b4under','b4lift','b4ship','b4shipmast','gate','portalS','spawner','bossSpawn','cp','npc']);
 sc.objs=sc.objs.filter(o=>{if(o.k==='spikes'&&sc.b4sky)return false;if(KEEP4.has(o.k))return true;const r=rooms.find(r=>o.z<=r.z1+.5&&o.z>=r.z0-.5);if(!r)return true;if(r.lift&&o.z<r.z1-5.5)return false;if(['anchor','chest','rift','altar','relic','zone'].includes(o.k)){o.x=Math.max(r.x0+2.5,Math.min(r.x1-2.5,o.x));return true}if((r.sky||r.lift)&&Math.abs(o.x)>(r.x1-r.x0)/2-.4)return false;return true});
 /* under every floating room: its underside; ships around deck rooms; masts on deck; the lift over the gap */
 for(const r of rooms){if(!r.sky&&!r.lift)continue;const w=r.x1-r.x0,l=r.z1-r.z0;
  if(r.ship){A('b4ship',0,r.cz,{r:PI,d:{w,len:l,style:r.ship==='war'?'war':'gal'}});if(r.t!=='boss')for(const z of[r.cz-l*.22,r.cz+l*.22])A('b4shipmast',0,z,{d:{red:z<r.cz}})}
  else if(r.lift){A('b4under',0,r.z1-2.5,{d:{w:6,len:5,nopillar:1}});A('b4lift',0,r.z1-2.5,{d:{tx:0,tz:r.z0-4}})}
  else A('b4under',0,r.cz,{d:{w,len:l,hell:id==='ch28'&&r.t==='boss'?0:(r.i%3===2?1:0),nopillar:r.t==='corr'}})}
 /* the sky around each floating room: pillars rising out of the clouds, islands and ships in the near distance */
 const DEC={steppe:[['b4skypillar',{y:-24,s:1.3}],['b4skypillar',{y:-30,s:1.6}]],armada:[['b4zeppelin',{y:10,s:1.2}],['b4galleon',{y:-4,s:1.1}]],span:[['b4skypillar',{y:-26,s:1.2}],['b4span',{y:-10,s:.9}]],forum:[['b4island2',{y:-8,s:.8}],['b4monolith',{y:-14,s:.8}]],crown:[['b4island2',{y:-6,s:.9}],['b4minaret',{y:-16,s:1.1}],['b4skypillar',{y:-28,s:1.4}]]};
 const dl=DEC[L.theme];if(dl&&sc.b4sky){let q=0;for(const r of rooms){if(!r.sky||r.t==='corr'||r.lift)continue;const w=r.x1-r.x0;for(const sd of[-1,1]){const[k,o]=dl[(q++)%dl.length];A(k,sd*(w/2+12+((q*7)%9)),r.cz+((q*13)%11)-5,Object.assign({r:sd>0?-PI/2:PI/2},o,{y:o.y+60}))}}}
 /* ground rooms under the kingdom: the shade of the islands overhead and the pillars that hold them */
 if(L.ground4||id==='ch22')for(const r of rooms){if(r.sky||r.lift||r.t==='corr')continue;A('b4rootpillar',r.x0-6,r.cz-4);A('b4rootpillar',r.x1+6,r.cz+5)}
 /* room hazards */
 for(const r of rooms){if(r.hz4==='grid')A('b4ledger',0,r.cz,{s:3})}
 sc.b4hz=rooms.filter(r=>r.hz4).map(r=>({hz:r.hz4,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,cz:r.cz}));
 return sc}
{const _g=genChapter;genChapter=function(C){const sc=_g.apply(this,arguments);try{if(C.book===4&&sc){b4Shape(C,sc);if(sc.quest){sc.quest.chapter='BOOK IV · CHAPTER '+ROMAN[C.n];sc.quest.steps.forEach(s=>{if(s.type==='boss'&&C.boss==='optimar')s.hint='A raid boss: hold the anchors, silence the batteries, split the halves, shelter from the Grace, carve the last band.'})}}}catch(e){console.warn('[b4 shape]',e)}return sc}}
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
