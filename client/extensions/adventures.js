/* ============ NEON CODEX · ADVENTURES — the Labyrinth and the Grove (Atlas adventures) ============
   Built from the Book III workshop's Adventures section: adventures-pack.js (models, maze generator, data) + g7_adventures.js (the game runtime).
   Needs book3.js (B3G.NCK). */
const NCM_ADV=(()=>{if(typeof B3G==='undefined'||!B3G.NCK){console.warn('[adv] Book III shim missing');return null}const NCK=B3G.NCK;
/* =====================================================================================================
   NEON CODEX · ADVENTURES — shared pack (workshop + game)
   One file, two hosts: in the workshop it runs on kit_core.js (NCK); in the game it runs through the same NCK shim that
   book3.js uses. Everything here is engine-agnostic:
     · MODELS  built from the game's primitives (flat-shaded, outline hulls), every map object, twist and grove item
     · MAZE    the Labyrinth's walls as ONE grid object (bit-strings + instanced meshes) so 500+ walls cost a few draw calls
     · GEN     seeded generators that output scenes in the game's own scene format {id,name,type,theme,w,d,spawn,objs,quest}
     · DATA    objects, shrines, merchant stock, enemy twists, modifiers, co-op scaling, fish, crops, Atlas taxonomy
   ===================================================================================================== */
const ADV=(()=>{
const {PI,prim,charMats,std,emi,bas,humanoid,HaloL,addTip,cmFinish,outlineify,rngS}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,CyP,roughIco,halo,lightAt}=prim;
const TAU=PI*2;
/* ---------- palettes ---------- */
const RING={hedge:{name:'The Hedge Ring',wall:0x1f3d26,cap:0x2f5a33,leaf:0x3f7a3a,floor:0x22301f,acc:0x4dffc3,h:3.2},
 iron:{name:'The Iron Ring',wall:0x2e2a30,cap:0x463a34,band:0xe7924e,floor:0x241f22,acc:0xff8a3a,h:3.4},
 marble:{name:'The Marble Ring',wall:0xe6e0d4,cap:0xcfc6b6,band:0xffc35a,floor:0xb8b0a2,acc:0xffe6a0,h:3.6},
 sanctum:{name:'The Sanctum',floor:0x2a2240,acc:0xffc35a,h:3.6}};
const MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
const M={gold:()=>mat('gold',()=>std(0xffc35a,{metalness:.8,roughness:.25,emissive:0xffc35a,emissiveIntensity:.25})),wood:()=>mat('wood',()=>std(0x6a4428,{roughness:.8})),wood2:()=>mat('wood2',()=>std(0x4a2f1c,{roughness:.85})),
 iron:()=>mat('iron',()=>std(0x2e2a30,{metalness:.6,roughness:.45})),stone:()=>mat('stone',()=>std(0x6a6670,{roughness:.9})),stone2:()=>mat('stone2',()=>std(0x4a4652,{roughness:.9})),marble:()=>mat('marble',()=>std(0xe8e2d4,{roughness:.45})),
 cop:()=>mat('cop',()=>std(0xe7924e,{metalness:.7,roughness:.3})),leaf:()=>mat('leaf',()=>std(0x3f7a3a,{roughness:.85})),leaf2:()=>mat('leaf2',()=>std(0x2a5a2e,{roughness:.85})),soil:()=>mat('soil',()=>std(0x3a2618,{roughness:1})),
 cloth:c=>mat('cl'+c,()=>std(c,{roughness:.8,side:THREE.DoubleSide})),col:c=>mat('c'+c,()=>std(c,{roughness:.6})),glow:c=>mat('g'+c,()=>emi(c,1.6)),flat:c=>mat('b'+c,()=>bas(c)),
 paper:()=>mat('paper',()=>std(0xf1e8d0,{roughness:.9})),dark:()=>mat('dark',()=>std(0x15121a,{roughness:.7}))};
const G_=()=>new THREE.Group();
const fin=(g,anim)=>{if(anim)g.userData.anim=anim;outlineify(g);return g};

/* =====================================================================  MAZE WALLS (one object)  ===================================================================== */
/* d:{n,cell,c, ex:'01..' (n+1)*n x-walls, ez:'01..' (n+1)*n z-walls, band:'0123..' n*n band per cell}
   x-wall at boundary b (0..n) on row j sits between cell(b-1,j) and cell(b,j); z-wall at boundary b on column i between cell(i,b-1) and cell(i,b). */
const BANDTH=['sanctum','marble','iron','hedge'];
function mazeWorld(d){const n=d.n,c=(n-1)/2,cell=d.cell;return{x:i=>(i-c)*cell,z:j=>(j-c)*cell,bx:b=>(b-.5-c)*cell,cell}}
function wallTheme(d,i,j,i2,j2){const bd=k=>(k[0]<0||k[1]<0||k[0]>=d.n||k[1]>=d.n)?3:+d.band[k[1]*d.n+k[0]];return BANDTH[Math.max(bd([i,j]),bd([i2,j2]))]}
function mazeSegs(d){const n=d.n,W=mazeWorld(d),out=[];
 for(let j=0;j<n;j++)for(let b=0;b<=n;b++)if(d.ex[j*(n+1)+b]==='1')out.push({o:'x',b,k:j,x:W.bx(b),z:W.z(j),rot:PI/2,th:wallTheme(d,b-1,j,b,j)});
 for(let i=0;i<n;i++)for(let b=0;b<=n;b++)if(d.ez[i*(n+1)+b]==='1')out.push({o:'z',b,k:i,x:W.x(i),z:W.bx(b),rot:0,th:wallTheme(d,i,b-1,i,b)});
 return out}
/* build the whole maze as instanced meshes: body + cap per theme, plus corner posts */
function buildMaze(d){const g=G_(),segs=mazeSegs(d),cell=d.cell,T=.9,by={};for(const s of segs)(by[s.th]=by[s.th]||[]).push(s);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 const inst=(geo,mt,list,fn)=>{const im=new THREE.InstancedMesh(geo,mt,list.length);list.forEach((s,i)=>{fn(s,ps,sc);q.setFromAxisAngle(up,s.rot);m4.compose(ps,q,sc);im.setMatrixAt(i,m4)});im.instanceMatrix.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;g.add(im);return im};
 const box=new THREE.BoxGeometry(1,1,1);
 for(const th in by){const P=RING[th],L=by[th],h=P.h;
  inst(box,mat('mzw'+th,()=>std(P.wall,{roughness:th==='marble'?.45:.85,metalness:th==='iron'?.5:.05})),L,(s,p,k)=>{p.set(s.x,h/2,s.z);k.set(cell+T,h,T)});
  inst(box,mat('mzc'+th,()=>std(P.cap,{roughness:.7})),L,(s,p,k)=>{p.set(s.x,h+.12,s.z);k.set(cell+T+.1,.24,T+.25)});
  if(th==='hedge'){inst(new THREE.IcosahedronGeometry(.6,0),mat('mzleaf',()=>std(P.leaf,{roughness:.9,flatShading:true})),L,(s,p,k)=>{const r=((s.b*7+s.k*13)%5)/5;p.set(s.x+(r-.5)*2,h+.35,s.z);k.set(1.3+r,.8,1.1)})}
  if(th==='iron'){inst(box,M.cop(),L,(s,p,k)=>{p.set(s.x,h*.62,s.z);k.set(cell+T+.02,.14,T+.06)})}
  if(th==='marble'){inst(box,M.gold(),L,(s,p,k)=>{p.set(s.x,h-.05,s.z);k.set(cell+T+.03,.07,T+.05)})}}
 /* posts where walls meet */
 const posts=new Map();for(const s of segs){const a=s.o==='x'?[[s.x,s.z-cell/2],[s.x,s.z+cell/2]]:[[s.x-cell/2,s.z],[s.x+cell/2,s.z]];for(const[x,z]of a){const k=x.toFixed(1)+','+z.toFixed(1);if(!posts.has(k))posts.set(k,{x,z,rot:0,th:s.th})}}
 const PL=[...posts.values()],byp={};for(const p of PL)(byp[p.th]=byp[p.th]||[]).push(p);
 for(const th in byp){const P=RING[th];inst(box,mat('mzp'+th,()=>std(th==='hedge'?0x4a4652:th==='iron'?0x463a34:0xf2ead8,{roughness:.6})),byp[th],(s,p,k)=>{p.set(s.x,(P.h+.5)/2,s.z);k.set(T+.35,P.h+.5,T+.35)})}
 g.userData.segs=segs;g.userData.kind='mzgrid';return g}
/* the floor: one plane per band ring + a path tint, instanced tiles for the paved sanctum */
function buildMazeFloor(d){const g=G_(),n=d.n,W=mazeWorld(d),cell=d.cell,tile=new THREE.BoxGeometry(cell,.1,cell),by={};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const th=BANDTH[+d.band[j*n+i]];(by[th]=by[th]||[]).push([W.x(i),W.z(j),(i+j)%2])}
 const m4=new THREE.Matrix4();for(const th in by){for(const alt of[0,1]){const L=by[th].filter(t=>t[2]===alt);if(!L.length)continue;const c=new THREE.Color(RING[th].floor).multiplyScalar(alt?.9:1);
  const im=new THREE.InstancedMesh(tile,mat('fl'+th+alt,()=>std(c.getHex(),{roughness:.95})),L.length);L.forEach((t,k)=>{m4.makeTranslation(t[0],-.05,t[1]);im.setMatrixAt(k,m4)});im.receiveShadow=true;g.add(im)}}
 return g}

/* =====================================================================  MAP OBJECTS  ===================================================================== */
const MK={};
/* walls that are objects: breakable, shifting, ring gates */
const wallBox=(th,len)=>{const P=RING[th]||RING.hedge,g=G_();g.add(B(Bx(len,P.h,.9),mat('mzw'+th,()=>std(P.wall,{roughness:.85})),0,P.h/2,0),B(Bx(len+.1,.24,1.15),mat('mzc'+th,()=>std(P.cap,{roughness:.7})),0,P.h+.12,0));return g};
MK.breakwall=(d={})=>{const th=d.th||'hedge',P=RING[th],g=wallBox(th,(d.len||6.9)),cr=G_();g.add(cr);
 for(let i=0;i<7;i++){const x=-2.2+i*.7,y=.5+((i*37)%5)*.5;cr.add(B(Bx(.08,.7+((i*13)%3)*.3,.95),M.glow(P.acc||0x4dffc3),x,y,0,0,0,(i%2?.5:-.4)))}
 for(let i=0;i<4;i++)g.add(B(roughIco(.28,i+3,0),M.stone2(),-1.6+i*1.1,.2,.55));g.add(halo(P.acc||0x4dffc3,1.6,0,1.4,.6,.35));
 g.userData.crack=cr;g.userData.setHp=f=>{cr.children.forEach((c,i)=>c.visible=i<Math.ceil((1-f)*7)+2)};return fin(g)};
MK.shiftwall=(d={})=>{const th=d.th||'hedge',g=G_(),w=wallBox(th,d.len||6.9);g.add(w);g.userData.wall=w;
 for(const s of[-1,1])g.add(B(Bx(6.6,.08,.18),M.cop(),0,.04,s*.55));const gear=G_();gear.position.set(2.8,.3,.62);g.add(gear);gear.add(B(Cy(.3,.3,.1,10),M.cop(),0,0,0,PI/2,0,0));for(let i=0;i<6;i++){const a=i/6*TAU;gear.add(B(Bx(.1,.12,.1),M.cop(),Math.cos(a)*.34,Math.sin(a)*.34,0))}
 g.userData.anim=(o,t)=>{gear.rotation.z=t*.8};g.userData.setUp=u=>{w.position.y=-(1-u)*(RING[th].h+.4);w.visible=u>.02};return fin(g)};
MK.ringgate=(d={})=>{const th=d.th||'hedge',P=RING[th],col=d.col||P.acc,g=G_(),h=P.h+1.2;
 for(const s of[-1,1])g.add(B(Bx(.9,h,1.1),th==='hedge'?M.stone():th==='iron'?M.iron():M.marble(),s*3.2,h/2,0),B(Bx(1.1,.3,1.3),M.gold(),s*3.2,h,0));g.add(B(Bx(7.3,.6,1.1),th==='hedge'?M.stone():th==='iron'?M.iron():M.marble(),0,h+.3,0));
 const doors=[];for(const s of[-1,1]){const dr=G_();dr.position.set(s*2.75,0,0);g.add(dr);dr.add(B(Bx(2.75,h-.2,.3),th==='marble'?M.marble():th==='iron'?M.iron():M.wood2(),-s*1.375,(h-.2)/2,0));for(let i=0;i<4;i++)dr.add(B(Bx(2.6,.1,.34),M.gold(),-s*1.375,.6+i*(h-1)/3,0));doors.push(dr)}
 const sig=G_();sig.position.set(0,h-.9,.2);g.add(sig);sig.add(B(Tr(.55,.07,4,20),M.gold(),0,0,0),B(Oc(.22),M.glow(col),0,0,0),halo(col,2.2,0,0,.2,.5));
 g.userData.open=u=>{doors[0].rotation.y=-u*1.5;doors[1].rotation.y=u*1.5;sig.visible=u<.95};g.userData.anim=(o,t)=>{sig.rotation.z=t*.6};return fin(g)};
MK.ringkey=(d={})=>{const col=d.col||0x4dffc3,g=G_(),k=G_();k.position.y=1.2;g.add(k);k.add(B(Tr(.26,.06,6,16),M.gold(),0,.35,0),B(Bx(.08,.7,.08),M.gold(),0,-.1,0),B(Bx(.22,.08,.08),M.gold(),.11,-.32,0),B(Bx(.16,.08,.08),M.gold(),.08,-.18,0),B(Oc(.12),M.glow(col),0,.35,0),halo(col,1.8,0,.2,0,.55));
 return fin(g,(o,t)=>{k.rotation.y=t*1.6;k.position.y=1.2+Math.sin(t*2)*.15})};
MK.telepad=(d={})=>{const col=d.col||0x8a6aff,g=G_();g.add(B(Cy(1.3,1.45,.2,14),M.stone2(),0,.1,0),B(Tr(1.1,.06,4,24),M.glow(col),0,.22,0,PI/2,0,0),B(Cy(1,1,.03,14),mat('tp'+col,()=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false})),0,.23,0));
 const rn=G_();g.add(rn);for(let i=0;i<6;i++){const a=i/6*TAU;rn.add(B(Bx(.14,.03,.32),M.glow(col),Math.cos(a)*.8,.24,Math.sin(a)*.8,0,-a,0))}const col2=G_();g.add(col2);for(let i=0;i<3;i++)col2.add(B(Tr(.7-i*.15,.02,4,20),M.glow(col),0,.6+i*.6,0,PI/2,0,0));
 g.add(halo(col,2.6,0,.6,0,.4));return fin(g,(o,t)=>{rn.rotation.y=t*.9;col2.children.forEach((c,i)=>{c.position.y=.3+((t*.6+i/3)%1)*2;c.scale.setScalar(1-((t*.6+i/3)%1)*.5)})})};
MK.jumppad=(d={})=>{const g=G_();g.add(B(Cy(1.1,1.2,.25,8),M.iron(),0,.12,0),B(Cy(.95,.95,.06,8),M.glow(0x4de0ff),0,.27,0));const top=G_();g.add(top);top.add(B(Cy(.9,.9,.12,8),M.cop(),0,.38,0));for(let i=0;i<3;i++)top.add(B(Co(.22,.3,3),M.glow(0x4de0ff),0,.46,.3-i*.32,PI/2,0,0));
 for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;g.add(B(Cy(.08,.08,.3,6),M.cop(),Math.cos(a)*.6,.3,Math.sin(a)*.6))}g.add(halo(0x4de0ff,1.8,0,.5,0,.4));g.userData.top=top;return fin(g,(o,t)=>{top.position.y=Math.max(0,Math.sin(t*4))*.08})};
MK.conveyor=(d={})=>{const g=G_(),L=d.len||5.6;g.add(B(Bx(2.2,.16,L),M.iron(),0,.08,0));for(const s of[-1,1])g.add(B(Bx(.14,.24,L),M.cop(),s*1.1,.14,0));const ch=G_();g.add(ch);const n=Math.round(L/.9);
 for(let i=0;i<n;i++){const c=G_();c.position.z=-L/2+i*.9;ch.add(c);c.add(B(Bx(.9,.04,.14),M.glow(0xff8a3a),-.35,.18,0,0,.6,0),B(Bx(.9,.04,.14),M.glow(0xff8a3a),.35,.18,0,0,-.6,0))}
 return fin(g,(o,t)=>{ch.children.forEach((c,i)=>{c.position.z=-L/2+((i*.9+t*2.4)%(n*.9))})})};
MK.spikes=(d={})=>{const g=G_();g.add(B(Bx(2.6,.12,2.6),M.stone2(),0,.06,0));const sp=G_();g.add(sp);for(let i=0;i<16;i++)sp.add(B(Co(.12,.6,4),M.iron(),-.9+(i%4)*.6,.3,-.9+Math.floor(i/4)*.6));for(let i=0;i<4;i++)g.add(B(Bx(.6,.02,.06),M.glow(0xff5a5a),-.9+i*.6,.13,1.2));
 g.userData.spikes=sp;g.userData.setUp=u=>{sp.position.y=-.55+u*.55};g.userData.setUp(0);return fin(g)};
MK.blade=(d={})=>{const g=G_();for(const s of[-1,1])g.add(B(Bx(.4,4.2,.4),M.iron(),s*2.9,2.1,0));g.add(B(Bx(6.2,.35,.45),M.iron(),0,4.2,0));const pv=G_();pv.position.y=4;g.add(pv);
 pv.add(B(Cy(.05,.05,2.6,6),M.iron(),0,-1.3,0));const bl=G_();bl.position.y=-2.7;pv.add(bl);bl.add(CyP?B(CyP(.85,.85,.1,14,0,PI),M.col(0xc8ccd8),0,0,0,PI/2,0,PI/2):B(Bx(1.6,.8,.1),M.col(0xc8ccd8)),B(Bx(.1,.3,.12),M.glow(0xff5a5a),0,.05,0));
 g.userData.pivot=pv;return fin(g,(o,t)=>{pv.rotation.z=Math.sin(t*(d.spd||1.6)+(d.ph||0))*1.05})};
MK.crusher=(d={})=>{const g=G_();for(const s of[-1,1])g.add(B(Bx(.35,4.6,.35),M.iron(),s*1.6,2.3,s*1.6),B(Bx(.35,4.6,.35),M.iron(),s*1.6,2.3,-s*1.6));g.add(B(Bx(3.6,.3,3.6),M.iron(),0,4.6,0),B(Bx(2.4,.04,2.4),M.glow(0xff5a5a),0,.03,0));
 const bk=G_();g.add(bk);bk.add(B(Bx(2.8,1.2,2.8),M.iron(),0,0,0),B(Bx(2.9,.12,2.9),M.cop(),0,-.55,0),B(Cy(.15,.15,1.6,6),M.cop(),0,1.4,0));g.userData.block=bk;g.userData.setY=y=>{bk.position.y=y};g.userData.setY(3.6);return fin(g)};
MK.lighttrap=(d={})=>{const g=G_();g.add(B(Cy(.9,1,.15,8),M.marble(),0,.08,0));const s=G_();g.add(s);for(let i=0;i<8;i++){const a=i/8*TAU;s.add(B(Bx(.12,.03,.5),M.glow(0xffe6a0),Math.cos(a)*.55,.17,Math.sin(a)*.55,0,-a,0))}s.add(B(Oc(.2),M.glow(0xffe6a0),0,.3,0));g.add(halo(0xffe6a0,1.8,0,.4,0,.45));
 return fin(g,(o,t)=>{s.rotation.y=t*.7})};
MK.plate=(d={})=>{const g=G_();g.add(B(Bx(1.8,.1,1.8),M.stone2(),0,.05,0));const p=G_();g.add(p);p.add(B(Bx(1.4,.12,1.4),M.marble(),0,.14,0),B(Tr(.4,.04,4,14),M.glow(0xffc35a),0,.21,0,PI/2,0,0));g.userData.press=u=>{p.position.y=-u*.08};return fin(g)};
/* shrines: an altar with a crystal in the shrine's colour */
const SHR={haste:{name:'Shrine of Haste',col:0x4de0ff,icon:'💨',desc:'+35% move speed for 30 seconds.',dur:30},might:{name:'Shrine of Might',col:0xff5a5a,icon:'⚔',desc:'+30% damage for 30 seconds.',dur:30},
 ward:{name:'Shrine of Ward',col:0xffc35a,icon:'🛡',desc:'A shield that absorbs 60 damage.',dur:60},renewal:{name:'Shrine of Renewal',col:0x4dffc3,icon:'✚',desc:'Restores 40% health over 8 seconds.',dur:8},
 sight:{name:'Shrine of Sight',col:0xb9b4ff,icon:'👁',desc:'Reveals the map around you and the next objective.',dur:0}};
MK.shrine=(d={})=>{const S=SHR[d.type||'haste'],g=G_();g.add(B(Cy(1.1,1.3,.3,8),M.stone(),0,.15,0),B(Cy(.7,.85,.9,8),M.marble(),0,.75,0),B(Cy(.85,.85,.08,8),M.gold(),0,1.22,0));
 for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;g.add(B(Bx(.12,1.8,.12),M.marble(),Math.cos(a)*.95,.9,Math.sin(a)*.95),B(Oc(.08),M.glow(S.col),Math.cos(a)*.95,1.86,Math.sin(a)*.95))}
 const cr=G_();cr.position.y=1.8;g.add(cr);cr.add(B(Oc(.32),M.glow(S.col)),halo(S.col,2.4,0,0,0,.5));g.userData.crystal=cr;g.userData.spent=on=>{cr.visible=!on};return fin(g,(o,t)=>{cr.rotation.y=t*1.2;cr.position.y=1.8+Math.sin(t*1.8)*.1})};
/* chests: common (gold), sealed (needs a small key), mimic (looks common, isn't) */
MK.chest=(d={})=>{const g=G_(),sealed=d.type==='sealed',mimic=d.type==='mimic',body=sealed?M.iron():M.wood();g.add(B(Bx(1.3,.7,.85),body,0,.35,0),B(Bx(1.34,.08,.89),M.gold(),0,.12,0),B(Bx(1.34,.08,.89),M.gold(),0,.6,0));
 const lid=G_();lid.position.set(0,.7,-.42);g.add(lid);lid.add(B(CyP(.43,.43,1.3,8,0,PI),body,0,0,.42,0,0,PI/2),B(Bx(1.34,.06,.06),M.gold(),0,.43,.42));
 if(sealed){g.add(B(Bx(.3,.36,.12),M.gold(),0,.45,.46),B(Tr(.1,.03,4,10),M.gold(),0,.66,.46),B(Oc(.06),M.glow(0x4dffc3),0,.43,.53))}else g.add(B(Bx(.18,.2,.08),M.gold(),0,.5,.45));
 if(mimic){for(let i=0;i<6;i++)lid.add(B(Co(.04,.12,3),M.col(0xf2ead8),-.5+i*.2,-.02,.84,PI,0,0));g.add(B(Bx(.04,.04,.04),M.glow(0xff3a3a),.4,.66,.45))}
 g.userData.lid=lid;g.userData.open=u=>{lid.rotation.x=-u*1.9};return fin(g)};
MK.torch=(d={})=>{const g=G_();g.add(B(Cy(.25,.35,.25,6),M.stone2(),0,.12,0),B(Cy(.07,.09,2,6),M.iron(),0,1.2,0),B(Cy(.3,.18,.3,8),M.iron(),0,2.3,0));const fl=G_();fl.position.y=2.55;g.add(fl);fl.add(B(Oc(.22),M.glow(0xffa040)),B(Co(.14,.4,5),M.glow(0xffd27a),0,.2,0),halo(0xffa040,2.6,0,.1,0,.6));
 g.userData.flame=fl;g.userData.lit=on=>{fl.visible=on};g.userData.lit(!!d.lit);return fin(g,(o,t)=>{fl.scale.setScalar(1+Math.sin(t*12)*.08)})};
MK.brazier=(d={})=>{const g=G_();g.add(B(Cy(.9,1.1,.3,8),M.marble(),0,.15,0),B(Cy(.35,.45,1.2,8),M.marble(),0,.9,0),B(Cy(.9,.5,.4,10),M.gold(),0,1.7,0));const fl=G_();fl.position.y=2;g.add(fl);fl.add(B(Oc(.45),M.glow(0xffe6a0)),B(Co(.3,.8,6),M.glow(0xffc35a),0,.4,0),halo(0xffc35a,4,0,.3,0,.6));
 g.userData.flame=fl;g.userData.lit=on=>{fl.visible=on};g.userData.lit(!!d.lit);return fin(g,(o,t)=>{fl.scale.setScalar(1+Math.sin(t*9)*.07)})};
MK.wayfinder=(d={})=>{const g=G_();g.add(B(Bx(1.2,.5,1.2),M.stone(),0,.25,0),B(Bx(.8,1.4,.6),M.stone(),0,1.2,0),B(Sp(.32,7),M.stone(),0,2.2,0));const arm=G_();arm.position.set(0,1.7,0);g.add(arm);arm.add(B(Bx(.18,.18,1.2),M.stone(),0,0,.6),B(Co(.16,.3,4),M.glow(0x4dffc3),0,0,1.3,PI/2,0,0));
 g.add(B(Oc(.06),M.glow(0x4dffc3),.1,2.25,.28),B(Oc(.06),M.glow(0x4dffc3),-.1,2.25,.28));g.userData.arm=arm;return fin(g)};
MK.altar=(d={})=>{const g=G_();g.add(B(Cy(2.2,2.5,.4,10),M.marble(),0,.2,0),B(Cy(1.6,1.8,.3,10),M.gold(),0,.55,0),B(Cy(1,1.2,1.2,10),M.marble(),0,1.3,0));const ht=G_();ht.position.y=2.6;g.add(ht);
 ht.add(B(Oc(.5),M.glow(0x4dffc3)),B(Tr(.75,.05,4,24),M.gold(),0,0,0),B(Tr(.75,.05,4,24),M.gold(),0,0,0,PI/2,0,0),halo(0x4dffc3,4,0,0,0,.6),halo(0xffc35a,2.6,0,0,0,.4));g.userData.heart=ht;
 return fin(g,(o,t)=>{ht.rotation.y=t*.8;ht.children[1].rotation.x=t;ht.position.y=2.6+Math.sin(t*1.5)*.12})};
MK.fragment=(d={})=>{const g=G_(),p=G_();p.position.y=1.1;g.add(p);p.add(B(Bx(.5,.66,.02),M.paper(),0,0,0),B(Bx(.36,.03,.03),M.gold(),0,.2,.02),B(Bx(.3,.03,.03),M.gold(),0,.1,.02),B(Bx(.34,.03,.03),M.gold(),0,0,.02),B(Oc(.07),M.glow(0xffc35a),0,-.18,.03),halo(0xffc35a,1.4,0,0,0,.45));
 return fin(g,(o,t)=>{p.rotation.y=t*1.3;p.position.y=1.1+Math.sin(t*2.2)*.12})};
MK.duck=(d={})=>{const g=G_(),y=M.col(0xffd23a);g.add(B(Sp(.32,8),y,0,.3,0),B(Sp(.2,8),y,0,.62,.18),B(Co(.08,.18,6),M.col(0xff8a3a),0,.6,.4,PI/2,0,0),B(Sp(.04,4),M.dark(),.08,.68,.32),B(Sp(.04,4),M.dark(),-.08,.68,.32),B(Co(.1,.2,4),y,0,.38,-.32,-PI/2.4,0,0));g.children[0].scale.set(1,.8,1.25);return fin(g,(o,t)=>{o.rotation.z=Math.sin(t*2)*.06})};
MK.plaque=(d={})=>{const g=G_();g.add(B(Bx(1.4,.3,.8),M.stone(),0,.15,0),B(Bx(1.1,1.5,.25),M.marble(),0,1,0,-.1,0,0),B(Bx(.9,.06,.27),M.gold(),0,1.6,.02,-.1,0,0));for(let i=0;i<4;i++)g.add(B(Bx(.7-i*.1,.03,.27),M.gold(),0,1.3-i*.18,.03,-.1,0,0));return fin(g)};
MK.lantern=(d={})=>{const g=G_();g.add(B(Cy(.06,.06,2.4,6),M.iron(),0,1.2,0),B(Bx(.5,.06,.06),M.iron(),.25,2.4,0));const l=G_();l.position.set(.5,2.05,0);g.add(l);l.add(B(Cy(.16,.18,.4,6),M.paper(),0,0,0),B(Oc(.08),M.glow(0xffd27a)),halo(0xffd27a,1.8,0,0,0,.6));return fin(g,(o,t)=>{l.rotation.z=Math.sin(t*1.5)*.08})};
/* the merchant: Pell, a travelling trader with a stall and a backpack bigger than he is */
const PELL_PAL={armor:0x6a4428,trim:0xffc35a,cloth:0x4a6a8a,glow:0x4dffc3,hair:0x3a2a1e,skin:0xe0b090};
function mkPell(m){const R=humanoid(m,{tw:.46,th:.44,hs:.36,hw:.2,sw:.3,ul:.26,fl:.24,am:m.cloth,fm:m.armor,gm:m.armor,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.cloth,belt:m.armor}),{chest,head}=R,G=new THREE.Group();
 head.add(B(Cy(.42,.42,.06,10),m.armor,0,.38,0),B(Cy(.2,.24,.22,8),m.armor,0,.5,0),B(Bx(.42,.05,.06),m.trim,0,.44,0),B(Bx(.06,.05,.02),m.hair,.08,.2,.17),B(Bx(.06,.05,.02),m.hair,-.08,.2,.17),B(Bx(.2,.06,.04),m.hair,0,.08,.17));
 const pk=G_();pk.position.set(0,.3,-.32);chest.add(pk);pk.add(B(Bx(.6,.8,.42),m.armor,0,.1,0),B(Bx(.62,.06,.44),m.trim,0,.3,0),B(Cy(.12,.12,.7,8),m.cloth,0,.62,0,0,0,PI/2),B(Bx(.2,.2,.2),M.col(0x8a6aff),.26,-.2,.1),B(Cy(.06,.06,.5,6),M.wood(),-.22,.6,.12,.3,0,0));
 const lt=G_();lt.position.set(.32,.8,0);pk.add(lt);lt.add(B(Cy(.08,.1,.2,6),M.paper()),halo(0xffd27a,.9,0,0,0,.6));
 return cmFinish(R,m,G)}
MK.merchant=(d={})=>{const g=G_();g.add(B(Bx(3.2,.9,1.1),M.wood(),0,.45,.6),B(Bx(3.3,.08,1.2),M.gold(),0,.92,.6));for(const s of[-1,1])g.add(B(Bx(.14,2.8,.14),M.wood2(),s*1.5,1.4,1.1),B(Bx(.14,2.8,.14),M.wood2(),s*1.5,1.4,.1));
 for(let i=0;i<6;i++)g.add(B(Bx(.55,.12,1.4),M.cloth(i%2?0x4a6a8a:0xf2ead8),-1.4+i*.56,2.9,.6,-.25,0,0));
 for(let i=0;i<5;i++){const t=i%3;g.add(t===0?B(Cy(.12,.14,.28,6),M.col(0x8a6aff),-1.2+i*.6,1.08,.5):t===1?B(Bx(.26,.26,.26),M.wood2(),-1.2+i*.6,1.08,.5):B(Oc(.13),M.glow(0x4dffc3),-1.2+i*.6,1.08,.5))}
 const pm=charMats(PELL_PAL),pell=mkPell(pm);pell.position.set(0,0,-.5);pell.scale.setScalar(.95);g.add(pell);g.userData.pell=pell;g.add(lightAt(G_(),0xffd27a,1.5,6,0,2.2,.6));return fin(g)};
/* =====================================================================  CREATURES · twists  ===================================================================== */
const UNT_PAL={armor:0x2a2232,trim:0xffc35a,cloth:0x1a1424,glow:0xffe6a0,hair:0x15121a,skin:0x15121a};
function mkUnturning(m){const R=humanoid(m,{tw:.7,th:.62,hs:.34,hw:.26,sw:.46,ul:.36,fl:.34,by0:.9,noFace:1,am:m.armor,fm:m.armor,gm:m.armor,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 for(const lg of[R.legL,R.legR])lg.scale.set(1.15,1.1,1.15);
 /* a lantern cage for a heart: the one thing in the maze that can stun it is more light */
 const cage=G_();cage.position.set(0,.34,.18);chest.add(cage);for(let i=0;i<6;i++){const a=i/6*TAU;cage.add(B(Bx(.04,.46,.04),m.trim,Math.cos(a)*.2,0,Math.sin(a)*.12))}cage.add(B(Oc(.13),m.glow),halo(0xffe6a0,1.6,0,0,0,.5));R.heart=cage;
 chest.add(B(Bx(.78,.1,.5),m.trim,0,.62,0),B(Bx(.6,.5,.06),m.armor,0,.32,-.24));
 /* faceless helm crowned with horns made of maze keys */
 head.add(B(Bx(.4,.46,.42),m.armor,0,.22,0),B(Bx(.3,.04,.02),m.glow,0,.26,.215));for(const s of[-1,1]){const h=G_();h.position.set(s*.2,.38,0);head.add(h);h.add(B(Bx(.5,.07,.07),m.trim,s*.25,.05,0,0,0,s*.4),B(Bx(.07,.36,.07),m.trim,s*.5,.25,0),B(Tr(.09,.025,4,10),m.trim,s*.5,.48,0,0,PI/2,0),B(Bx(.12,.05,.05),m.trim,s*.56,.14,0))}
 for(const s of[-1,1]){const p=R[s<0?'shR':'shL'];p.add(B(Bx(.36,.2,.36),m.armor,s*.05,.06,0),B(Bx(.38,.04,.38),m.trim,s*.05,.17,0))}
 const tr=G_();tr.position.set(0,-.1,-.25);body.add(tr);tr.add(B(Bx(.6,1.1,.04),m.cloth,0,-.55,0));tr.userData.anim=(o,t)=>{o.rotation.x=.1+Math.sin(t*1.4)*.06};
 /* a great maze-key used as a maul */
 const w=G_();w.position.y=-.06;w.add(B(Cy(.05,.05,1.8,6),m.trim,0,0,.6,PI/2,0,0),B(Tr(.28,.06,4,14),m.trim,0,0,-.42,0,0,0));const bit=G_();bit.position.z=1.45;w.add(bit);bit.add(B(Bx(.18,.6,.34),m.trim,0,-.2,0),B(Bx(.18,.18,.2),m.trim,0,-.5,.14),B(Bx(.18,.18,.2),m.trim,0,-.5,-.14));
 R.handR.add(w);R.weapon=w;R.tip=addTip(w,1.5);return cmFinish(R,m,G)}
const UNT_ST={Rx:-.3,re:-.5,Rz:.1,wx:.2,Lx:-.2,le:-.5,Lz:.25,rk:.1,lk:.1,cx:.15,h:-.03};
MK.unturning=()=>{const g=mkUnturning(charMats(UNT_PAL));g.scale.setScalar(1.55);return g};
/* mimic: the chest stands up on four little legs and opens its mouth */
MK.mimic=()=>{const g=G_(),R={},root=G_();g.add(root);R.root=root;const body=G_();body.position.y=.55;root.add(body);R.body=body;const c=MK.chest({type:'mimic'});c.position.y=-.35;body.add(c);R.lid=c.userData.lid;
 const tg=B(Bx(.3,.05,.6),M.col(0xd04a6a),0,.32,.2,.3,0,0);body.add(tg);R.tongue=tg;R.legs=[];for(let i=0;i<4;i++){const l=G_();l.position.set(i<2?-.5:.5,-.35,i%2?.3:-.3);body.add(l);l.add(B(Bx(.12,.5,.12),M.wood2(),0,-.25,0),B(Bx(.18,.08,.2),M.iron(),0,-.5,.04));R.legs.push(l)}
 const ey=G_();ey.position.set(0,.35,.45);body.add(ey);ey.add(B(Oc(.07),M.glow(0xff3a3a),.25,0,0),B(Oc(.07),M.glow(0xff3a3a),-.25,0,0));R.head=ey;R.shL=R.legs[0];R.shR=R.legs[2];g.userData.rig=R;outlineify(g);return g};
/* the Gilded Runner: a treasure thief who flees with a sack of gold */
const RUN_PAL={armor:0x4a3a2a,trim:0xffc35a,cloth:0x6a5a3a,glow:0xffe080,hair:0x2a1e14,skin:0x7a9a5a};
MK.gildrunner=()=>{const m=charMats(RUN_PAL),R=humanoid(m,{tw:.36,th:.34,hs:.3,hw:.16,sw:.24,ul:.22,fl:.2,am:m.cloth,fm:m.armor,gm:m.armor,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.cloth,belt:m.trim}),G=new THREE.Group();
 R.head.add(B(Co(.24,.46,6),m.cloth,0,.32,-.05,-.3,0,0),B(Bx(.05,.04,.02),m.glow,.06,.18,.16),B(Bx(.05,.04,.02),m.glow,-.06,.18,.16),B(Co(.06,.22,4),m.skin,.2,.24,0,0,0,-1.2),B(Co(.06,.22,4),m.skin,-.2,.24,0,0,0,1.2));
 const sk=G_();sk.position.set(0,.3,-.3);R.chest.add(sk);sk.add(B(Sp(.32,7),m.cloth,0,0,0),B(Tr(.12,.03,4,10),m.trim,0,.3,0,PI/2,0,0));for(let i=0;i<5;i++)sk.add(B(Cy(.06,.06,.02,8),M.gold(),-.15+i*.08,.34+((i*7)%3)*.03,0,(i%2)*.6,0,0));sk.add(halo(0xffe080,1.4,0,.2,0,.4));
 const g=cmFinish(R,m,G);return g};
/* Mossback: a neutral grazer with a little garden on its shell. Leave it be and it leaves you be. */
MK.mossback=()=>{const g=G_(),R={},root=G_();g.add(root);R.root=root;const body=G_();body.position.y=.7;root.add(body);R.body=body;
 body.add(B(Sp(.9,8),M.col(0x6a5a3a),0,0,0),B(Cy(.92,.92,.12,10),M.col(0x4a3a2a),0,-.25,0));body.children[0].scale.set(1.2,.65,1.4);for(let i=0;i<7;i++){const a=i*1.9,r=.3+(i%3)*.2;body.add(B(roughIco(.22,i+5,0),i%2?M.leaf():M.leaf2(),Math.cos(a)*r,.45,Math.sin(a)*r))}
 body.add(B(Co(.05,.3,4),M.col(0xff8ab0),.2,.75,.1),B(Sp(.08,5),M.col(0xffd27a),-.25,.7,-.2));const head=G_();head.position.set(0,-.05,1.25);body.add(head);R.head=head;head.add(B(Sp(.3,7),M.col(0x8a9a6a),0,0,0),B(Oc(.05),M.dark(),.14,.08,.22),B(Oc(.05),M.dark(),-.14,.08,.22));
 R.legs=[];for(let i=0;i<4;i++){const l=G_();l.position.set(i<2?-.7:.7,-.35,i%2?.6:-.6);body.add(l);l.add(B(Cy(.16,.18,.5,6),M.col(0x8a9a6a),0,-.2,0));R.legs.push(l)}R.shL=R.legs[0];R.shR=R.legs[2];g.userData.rig=R;outlineify(g);return g};
/* the elite aura: added to any enemy that rolls an affix */
MK.eliteAura=(col)=>{const g=G_();g.add(B(Tr(1,.05,4,28),M.glow(col),0,.08,0,PI/2,0,0),halo(col,3,0,.6,0,.25));const cr=G_();cr.position.y=0;g.add(cr);for(let i=0;i<5;i++){const a=i/5*TAU;cr.add(B(Co(.06,.2,4),M.gold(),Math.cos(a)*.18,0,Math.sin(a)*.18))}cr.add(B(Tr(.18,.03,4,12),M.gold(),0,-.08,0,PI/2,0,0));g.userData.crown=cr;
 g.userData.anim=(o,t)=>{o.children[0].rotation.z=t;o.children[0].scale.setScalar(1+Math.sin(t*3)*.05)};return g};

/* =====================================================================  THE GROVE · water, fishing, gardens  ===================================================================== */
/* water: one shader that works for a pond now and an ocean later (island exploration) — waves, depth tint, sparkles, shoreline foam */
function water(w,d,o={}){const seg=Math.max(8,Math.min(90,Math.round(Math.max(w,d)/1.2)));const geo=new THREE.PlaneGeometry(w,d,seg,seg);geo.rotateX(-PI/2);
 const u={t:{value:0},deep:{value:new THREE.Color(o.deep||0x0a3a5a)},shal:{value:new THREE.Color(o.shallow||0x2ab0c0)},foam:{value:new THREE.Color(0xe8fbff)},amp:{value:o.amp||.12},size:{value:new THREE.Vector2(w,d)},round:{value:o.round?1:0}};
 const mt=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`uniform float t,amp;varying vec2 vUv;varying float vH;void main(){vUv=uv;vec3 p=position;float h=sin(p.x*.55+t*1.3)*.5+sin(p.z*.7-t*1.1)*.35+sin((p.x+p.z)*1.3+t*2.1)*.15;p.y+=h*amp;vH=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float t,round;uniform vec3 deep,shal,foam;uniform vec2 size;varying vec2 vUv;varying float vH;
  float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec2 q=vUv-.5;float e=round>.5?length(q)*2.:max(abs(q.x),abs(q.y))*2.;if(round>.5&&e>1.)discard;float edge=smoothstep(.72,1.,e);
   vec3 c=mix(deep,shal,edge*.85+vH*.12);vec2 g=floor(vUv*size*2.5);float sp=step(.985,hs(g+floor(t*2.)))*smoothstep(.3,1.,vH+.6);
   float f=smoothstep(.9,.97,e)*(.6+.4*sin(t*2.+e*40.));c=mix(c,foam,max(f,0.)*.8)+sp*.6;gl_FragColor=vec4(c,mix(.82,.95,edge));}`});
 const m=new THREE.Mesh(geo,mt);m.userData.anim=(o2,t)=>{u.t.value=t};m.userData.water=1;return m}
MK.pond=(d={})=>{const g=G_(),r=d.r||7;g.add(B(Cy(r+.6,r+.9,.5,24),M.stone2(),0,-.3,0),B(Cy(r,r,.4,24),M.col(0x0a2a3a),0,-.25,0));for(let i=0;i<18;i++){const a=i/18*TAU;g.add(B(roughIco(.5+(i%3)*.15,i+20,0),i%4?M.stone():M.stone2(),Math.cos(a)*(r+.5),0,Math.sin(a)*(r+.5)))}
 const w=water(r*2,r*2,{round:1});w.position.y=-.05;g.add(w);for(let i=0;i<5;i++){const a=i*1.3+.4,q=r*(.35+(i%3)*.15);const lp=G_();lp.position.set(Math.cos(a)*q,.0,Math.sin(a)*q);g.add(lp);lp.add(B(Cy(.45,.45,.03,8),M.col(0x3f7a3a),0,0,0));if(i%2)lp.add(B(Sp(.12,6),M.col(0xff8ab0),.1,.1,0))}
 for(let i=0;i<6;i++){const a=i*1.05+2,q=r+.2;g.add(B(Cy(.03,.03,1.4,4),M.leaf2(),Math.cos(a)*q,.6,Math.sin(a)*q),B(Cy(.06,.06,.35,5),M.col(0x6a4428),Math.cos(a)*q,1.3,Math.sin(a)*q))}g.userData.water=w;return fin(g)};
MK.dock=(d={})=>{const g=G_(),L=d.len||6;for(let i=0;i<Math.round(L/.6);i++)g.add(B(Bx(2.2,.12,.55),i%2?M.wood():M.wood2(),0,.55,i*.6));for(let i=0;i<=Math.round(L/2);i++)for(const s of[-1,1])g.add(B(Cy(.1,.12,1.4,6),M.wood2(),s*1.05,0,i*2));
 g.add(B(Cy(.25,.25,.4,8),M.wood(),.7,.8,L-.4),B(Bx(.5,.4,.4),M.wood2(),-.6,.8,L-1));return fin(g)};
MK.rod=()=>{const g=G_();g.add(B(Cy(.03,.02,2.2,5),M.wood(),0,0,1.1,PI/2,0,0),B(Cy(.06,.06,.12,8),M.iron(),.04,0,.3,0,0,PI/2),B(Oc(.04),M.glow(0x4dffc3),0,0,2.2));return g};
MK.bobber=()=>{const g=G_();g.add(B(Sp(.12,8),M.col(0xff3a3a),0,0,0),B(Sp(.12,8),M.col(0xf2ead8),0,-.02,0),B(Cy(.015,.015,.2,4),M.dark(),0,.14,0));g.children[1].scale.y=.5;return g};
const FISH=[['minnow','Jade Minnow',0x4dffc3,'common',.6,'Any time','A little fish that glows faintly. The garden fish of the Codex.'],['carp','Lantern Carp',0xffa040,'common',1,'Dusk & night','It follows the lanterns on the bank.'],['perch','Bell Perch',0xb9b4ff,'uncommon',1,'Day','Hums when it bites.'],
 ['eel','Ink Eel',0x6a4ad0,'uncommon',1.4,'Night','Leaves a little trail of violet ink in the water.'],['koi','Gilded Koi',0xffc35a,'rare',1.2,'Morning','Scales like hammered gold coins.'],['trout','Ember Trout',0xff3a1a,'rare',1.1,'Rain','Warm to the touch, even out of the water.'],
 ['ray','Mirror Ray',0xe8fbff,'epic',1.6,'Fog','Its back reflects whoever is fishing for it.'],['leviathan','Codex Leviathan (fry)',0x2ab0c0,'legendary',2,'Night, rain','A baby. Somewhere, a very large mother is looking for it.']];
MK.fish=(d={})=>{const F=FISH.find(f=>f[0]===d.type)||FISH[0],g=G_(),c=M.col(F[2]),c2=mat('fd'+F[2],()=>std(new THREE.Color(F[2]).multiplyScalar(.6).getHex(),{roughness:.5})),s=F[4]*.4;g.add(B(Sp(s,8),c,0,0,0));g.children[0].scale.set(.55,.8,1.45);
 const tl=G_();tl.position.z=-s*1.3;g.add(tl);for(const k of[-1,1])tl.add(B(Bx(.03,s*.75,s*.6),c2,0,k*s*.28,-s*.25,k*.6,0,0));g.add(B(Bx(.03,s*.5,s*.9),c2,0,s*.72,-s*.1,-.3,0,0),B(Bx(s*.5,.03,s*.3),c2,s*.45,-s*.2,s*.2,0,0,-.5),B(Bx(s*.5,.03,s*.3),c2,-s*.45,-s*.2,s*.2,0,0,.5),B(Oc(s*.1),M.dark(),s*.38,s*.18,s*.95),B(Oc(s*.1),M.dark(),-s*.38,s*.18,s*.95),B(Bx(s*.3,.02,.02),c2,0,-s*.1,s*1.15));if(F[0]==='eel'){g.children[0].scale.set(.35,.45,2.6)}if(F[0]==='ray'){g.children[0].scale.set(1.8,.3,1.2)}
 if(F[3]==='legendary'||F[3]==='epic')g.add(halo(F[2],s*5,0,0,0,.4));return fin(g)};
const CROPS=[['jade','Jade Sprout',0x4dffc3,'Ready in 4 minutes. Brews a small healing draught.',240],['ember','Ember Pepper',0xff3a1a,'Ready in 6 minutes. Spicy: a few seconds of Might.',360],['moon','Moonbloom',0xb9b4ff,'Blooms only at night. A dye for the cosmetic loom.',480],
 ['sun','Sunwheat',0xffc35a,'Ready in 5 minutes. Bakes into bread for the merchant.',300],['bell','Bellflower',0x8a6aff,'Ready in 7 minutes. Rings softly when ripe.',420],['gild','Gildroot',0xffd27a,'Ready in 12 minutes. Sells for gold.',720]];
MK.plot=(d={})=>{const g=G_();g.add(B(Bx(2.4,.3,2.4),M.wood2(),0,.15,0),B(Bx(2.1,.32,2.1),M.soil(),0,.17,0));for(let i=0;i<3;i++)g.add(B(Bx(2,.04,.12),M.col(0x2a1a10),0,.34,-.65+i*.65));const c=G_();g.add(c);g.userData.crop=c;
 g.userData.setCrop=(type,stage,wet)=>{while(c.children.length)c.remove(c.children[0]);g.children[1].material=wet?mat('soilw',()=>std(0x241810,{roughness:.6})):M.soil();if(!type||stage<0)return;const C=CROPS.find(k=>k[0]===type)||CROPS[0];
  for(let i=0;i<9;i++){const x=-.65+(i%3)*.65,z=-.65+Math.floor(i/3)*.65,p=G_();p.position.set(x,.34,z);c.add(p);
   if(stage===0)p.add(B(Sp(.05,4),M.col(0xe0d0a0),0,.03,0));
   else{const h=stage===1?.18:stage===2?.42:.55;p.add(B(Cy(.025,.03,h,4),M.leaf2(),0,h/2,0),B(Bx(.18,.02,.08),M.leaf(),.06,h*.6,0,0,0,.4),B(Bx(.18,.02,.08),M.leaf(),-.06,h*.45,0,0,0,-.4));
    if(stage>=2){const f=stage===3;p.add(B(type==='sun'?Bx(.08,.22,.08):type==='ember'?Co(.07,.2,5):Oc(f?.12:.07),f?M.glow(C[2]):M.col(C[2]),0,h+.06,0,type==='ember'?PI:0,0,0))}}}
  if(stage===3)c.add(halo(C[2],2.4,0,.8,0,.25))};return fin(g)};
MK.watercan=()=>{const g=G_();g.add(B(Cy(.2,.22,.35,8),M.cop(),0,.18,0),B(Cy(.03,.05,.45,5),M.cop(),.25,.3,0,0,0,-.9),B(Tr(.12,.025,4,10,PI),M.cop(),-.15,.4,0,0,0,PI/2));return fin(g)};
MK.sign=(d={})=>{const g=G_();g.add(B(Cy(.08,.08,1.6,5),M.wood2(),0,.8,0),B(Bx(1.6,.6,.1),M.wood(),0,1.5,0));return fin(g)};
MK.tree=(d={})=>{const g=G_(),s=d.s||1;g.add(B(Cy(.2*s,.3*s,2*s,6),M.wood2(),0,s,0));for(let i=0;i<3;i++)g.add(B(roughIco((1-i*.2)*s,i+7+(d.v||0),0),i%2?M.leaf():M.leaf2(),(i-1)*.4*s,(2+i*.6)*s,(i%2?.3:-.2)*s));return fin(g)};
MK.flowers=(d={})=>{const g=G_();for(let i=0;i<7;i++){const a=i*2.4,r=.3+(i%3)*.25;g.add(B(Cy(.015,.015,.35,3),M.leaf2(),Math.cos(a)*r,.17,Math.sin(a)*r),B(Oc(.07),M.col([0xff8ab0,0xffd27a,0xb9b4ff,0xffffff][i%4]),Math.cos(a)*r,.37,Math.sin(a)*r))}return g};

/* =====================================================================  DATA  ===================================================================== */
/* every map object: what it is, how it plays, and how it ports into the game (scene obj kind + d params) */
const OBJ=[
 ['mzgrid','Maze grid','structure','🧱','All of a maze’s walls as one object: two bit-strings and a band map. Drawn with instanced meshes (5–12 draw calls for 500+ walls), with collision built from the same data.','k:"mzgrid", d:{n,cell,ex,ez,band}'],
 ['breakwall','Breakable wall','structure','💥','A cracked wall with glowing seams. Three hits break it (the cracks spread each hit). Hides vaults and secrets; heavy attacks count double.','k:"breakwall", d:{th,hp:3,tag}'],
 ['shiftwall','Shifting wall','structure','⚙','Rises or sinks on the Labyrinth bell. Shifting walls come in pairs on the same loop, so the maze is always solvable in both positions.','k:"shiftwall", d:{th,pair,state}'],
 ['ringgate','Ring gate','structure','🚪','A great gate between rings. Opens with that ring’s key (or, for the Marble Gate, when the three braziers burn).','k:"ringgate", d:{th,key|until}'],
 ['ringkey','Ring key','pickup','🗝','Carried by a mini-boss or kept in a vault. Shared by the whole party in co-op.','k:"ringkey", d:{key,col}'],
 ['telepad','Teleport pad','movement','🌀','Paired pads in matching colours. Step on one and arrive at the other after a short charge; enemies can’t follow.','k:"telepad", d:{pair,col}'],
 ['jumppad','Jump pad','movement','⤴','Launches you over one wall into the next corridor along a shown arc. Works for enemies too.','k:"jumppad", d:{tx,tz}'],
 ['conveyor','Conveyor floor','movement','⏩','A foundry belt that pushes everything along it. Running against it is slow; dashing works.','k:"conveyor", d:{dir,spd}'],
 ['spikes','Spike plate','trap','▲','Rises on a timer with a red warning flash first. Reuses the game’s existing spikes kind, with a timer added.','k:"spikes", d:{period,phase}'],
 ['blade','Swinging blade','trap','🪓','A pendulum across a corridor. Time your run; it also hits enemies.','k:"blade", d:{spd,ph}'],
 ['crusher','Crusher','trap','⬛','A foundry block that slams down on a cycle. The floor glows red before it falls.','k:"crusher", d:{period,phase}'],
 ['lighttrap','Light trap','trap','☀','A sunburst plate. Lure the Unturning across it to stun it for 4 seconds. Recharges.','k:"lighttrap"'],
 ['plate','Pressure plate','puzzle','⬜','Pressed while something stands on it. In co-op some doors need two plates at once.','k:"plate", d:{tag}'],
 ['brazier','Court brazier','puzzle','🔥','Light all three to open the Marble Gate.','k:"brazier", d:{tag}'],
 ['torch','Torch','light','🕯','Light it to clear the fog around it on the minimap. A breadcrumb trail of where you’ve been.','k:"torch"'],
 ['wayfinder','Wayfinder statue','guide','🗿','Points once toward your next objective, then goes quiet.','k:"wayfinder"'],
 ['shrine','Shrine','buff','✨','Five kinds: Haste, Might, Ward, Renewal, Sight. One use per shrine (per player in co-op).','k:"shrine", d:{type}'],
 ['merchant','Merchant (Pell)','service','🛒','A safe stall where no enemies spawn. Sells keys, draughts, light charges and map scrolls for maze gold.','k:"merchant", d:{stock}'],
 ['chest','Chest','pickup','🎁','Common (gold), sealed (needs a small key) or a mimic in disguise.','k:"chest", d:{type,reward}'],
 ['fragment','Codex fragment','secret','📜','Three per Labyrinth. Collect all to unlock a Codex page.','k:"fragment", d:{n}'],
 ['duck','Rubber duck','secret','🦆','Easter egg hidden on every adventure map. There’s an achievement for finding them all.','k:"duck"'],
 ['plaque','Builder’s plaque','secret','🪧','A plaque in a dead end, signed by the maker of the map.','k:"plaque", d:{text}'],
 ['altar','Heart of the Labyrinth','goal','💠','The Labyrinth’s final reward. Claim it to finish the run.','k:"altar"'],
 ['pond','Pond','grove','🌊','Water with the shared wave shader (built to scale up to an island ocean later). Fish from the dock or the bank.','k:"pond", d:{r}'],
 ['dock','Dock','grove','🛶','A wooden jetty: the best casting spot.','k:"dock", d:{len}'],
 ['plot','Garden plot','grove','🌱','Plant a seed, water it, and it grows in real time through four stages.','k:"plot", d:{crop,planted,watered}']];
const OBJI=Object.fromEntries(OBJ.map(o=>[o[0],o]));
const SHOP=[['skey','Small key','🗝',40,'Opens one sealed chest.'],['draught','Healing draught','🧪',30,'Restores 50% health. Carry up to 3.'],['charge','Light charge','☀',50,'Throw it down: a light trap that lasts 10 seconds.'],['scroll','Map scroll','🗺',80,'Reveals this ring on the minimap.'],['torches','Torch bundle','🕯',20,'Lights the next 3 torches from a distance.']];
/* enemy twists: elite affixes, mimics, runners, neutrals */
const AFFIX=[['hasted','Hasted',0x4de0ff,'Moves and attacks 40% faster.'],['vampiric','Vampiric',0xd04a6a,'Heals for half the damage it deals.'],['thorned','Thorned',0x4dffc3,'Reflects 20% of melee damage back to you.'],
 ['warded','Warded',0xffc35a,'Starts with a shield worth 50% of its health.'],['volatile','Volatile',0xff8a3a,'Explodes a moment after it dies: get clear.'],['splitting','Splitting',0xb9b4ff,'Splits into two smaller copies of itself on death.']];
const TWIST=[['elite','Elites','👑','Any enemy can roll an elite affix: a coloured aura ring, a crown, +80% health and better drops. Chance rises with co-op size and the Elite Uprising modifier.'],
 ['mimic','Mimics','🎁','Some chests are mimics. A red glint and a missing hinge give them away. They chase you on four little legs and drop double gold.'],
 ['runner','Gilded Runners','💰','Treasure thieves that flee when they see you. Catch one before it vanishes through a wall for a sack of gold.'],
 ['neutral','Mossbacks','🐢','Neutral grazers with little gardens on their shells. Leave them alone and they leave you alone; hit one and it fights back. Pet one for a secret achievement.'],
 ['hunter','The Unturning','🗝','The Labyrinth’s keeper: an unkillable stalker that walks the rings. You hear its steps before you see it. Lure it over a light trap to stun it. In the Sanctum its lantern heart finally opens, and it can be beaten.']];
/* modifiers: toggled on the run, each scales the reward */
const MODS=[['hunted','Hunted','🗝','The Unturning moves 30% faster and hears you from further away.',1.2],['lightsout','Lights Out','🌑','Fog radius halved and torches burn dimmer.',1.25],['glass','Glass Champion','💎','You fall in 3 hits, however much health you have.',1.5],
 ['shifting','Restless Walls','⚙','The bell rings every 30 seconds instead of 90.',1.2],['uprising','Elite Uprising','👑','Three times the elite chance.',1.3],['pacifist','Pacifist','🕊','No attacks. Reach the centre without fighting (bosses excepted).',2],
 ['golden','Golden Touch','💰','Double gold, double merchant prices.',1],['turbo','Turbo','⚡','Everything runs 25% faster, you included.',1.15],['feather','Featherfall','🪶','Low gravity: jumps float and jump pads fling you twice as far.',1],['bigheads','Big Heads','🎈','Everyone’s head is three times bigger. Purely for fun.',1]];
/* co-op scaling, by party size */
const COOP=[[1,1,1,0,'Solo: the baseline.'],[2,1.5,1.3,.05,'Keys and gates are shared; chests drop per player.'],[3,1.9,1.6,.1,'Two-plate doors in the Iron Ring become available.'],[4,2.25,1.9,.15,'The Unturning splits its attention between the two nearest players.'],[5,2.55,2.15,.18,'Above 4: +0.3 health and +0.25 spawns per extra player.']];
/* the Atlas: categories and filters */
const ATLAS={types:[['adventure','Adventure','🧭'],['maze','Maze','🌀'],['arena','Arena / PvP','⚔'],['explore','Exploration','🗺'],['puzzle','Puzzle','🧩'],['social','Social','🎉'],['hub','Player hub','🏰']],
 features:[['coop','Co-op'],['boss','Bosses'],['puzzles','Puzzles'],['secrets','Secrets'],['traps','Traps'],['merchant','Merchants'],['fishing','Fishing'],['garden','Gardens'],['mods','Modifiers'],['freeroam','Free roam'],['timed','Best times']],
 authors:[['official','Official · NCM'],['developer','Developer'],['player','Player-made']],
 length:[['short','Under 10 min'],['medium','10–25 min'],['long','25+ min']],
 sorts:[['featured','★ Featured'],['liked','♥ Most liked'],['played','▶ Most played'],['done','🏆 Most cleared'],['new','✦ Newest']]};
/* the park: ideas saved for later */
const PARKED=[['wave','Wave survival','Waves of enemies in an arena, with upgrades between waves. Chosen over “Last Light”.'],['island','Island exploration','A future exploration mode. The Grove’s water shader and fishing are built to scale up to it.'],
 ['bossrush','Boss Rush',''],['heist','The Vault heist',''],['mimicmarket','Mimic Market (prop hunt)',''],['kingscales','King of the Scales',''],['captureseal','Capture the Seal',''],['snowball','Snowball Courtyard',''],['lightwell','Lightwell Temple',''],['belfry','Bellringers’ Belfry',''],['ascent','The Ascent',''],['skyfall','Skyfall Cliffs time trial',''],['goldrush','Gold Rush minecart',''],['escort','Lantern-Bearer escort','']];

/* =====================================================================  GENERATORS  ===================================================================== */
const SIZES={quick:15,standard:21,grand:25};
/* the Labyrinth: three themed rings around a sanctum, each ring sealed by a gate; returns a game-format scene */
function genLabyrinth(seed,size){const n=SIZES[size]||+size||21,cell=6,c=(n-1)/2,rnd=rngS((seed|0)*7919+17),R=()=>rnd(),pick=a=>a[Math.floor(R()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const b1=1+Math.max(1,Math.round((c-1)*.25)),b2=b1+Math.max(1,Math.round((c-1)*.35));const ringOf=(i,j)=>Math.max(Math.abs(i-c),Math.abs(j-c));const bandOf=(i,j)=>{const r=ringOf(i,j);return r<=1?0:r<=b1?1:r<=b2?2:3};
 const N=n*n,id=(i,j)=>j*n+i,band=new Uint8Array(N);for(let j=0;j<n;j++)for(let i=0;i<n;i++)band[id(i,j)]=bandOf(i,j);
 const ex=new Uint8Array((n+1)*n).fill(1),ez=new Uint8Array((n+1)*n).fill(1);/* ex[j*(n+1)+b], ez[i*(n+1)+b] */
 const edge=(i,j,i2,j2)=>i2!==i?{o:'x',b:Math.max(i,i2),k:j}:{o:'z',b:Math.max(j,j2),k:i};const eget=e=>e.o==='x'?ex[e.k*(n+1)+e.b]:ez[e.k*(n+1)+e.b];const eset=(e,v)=>{if(e.o==='x')ex[e.k*(n+1)+e.b]=v;else ez[e.k*(n+1)+e.b]=v};
 const NB=(i,j)=>[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n);const open=(i,j,i2,j2)=>!eget(edge(i,j,i2,j2));
 /* 1. carve each band as its own perfect maze */
 for(let bd=1;bd<=3;bd++){const cells=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(band[id(i,j)]===bd)cells.push([i,j]);const seen=new Uint8Array(N),st=[pick(cells)];seen[id(...st[0])]=1;
  while(st.length){const[i,j]=st[st.length-1],nb=shuf(NB(i,j).filter(([a,b])=>band[id(a,b)]===bd&&!seen[id(a,b)]));if(!nb.length){st.pop();continue}const[a,b]=nb[0];eset(edge(i,j,a,b),0);seen[id(a,b)]=1;st.push([a,b])}}
 /* the sanctum is an open courtyard */
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(band[id(i,j)]===0)for(const[a,b]of NB(i,j))if(band[id(a,b)]===0)eset(edge(i,j,a,b),0);
 /* 2. a few loops so co-op groups and the Unturning can circle */
 const loops=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)for(const[a,b]of[[i+1,j],[i,j+1]]){if(a>=n||b>=n)continue;if(band[id(i,j)]!==band[id(a,b)]||band[id(i,j)]===0)continue;const e=edge(i,j,a,b);if(eget(e)&&R()<.07){eset(e,0);loops.push({e,a:[i,j],b:[a,b],bd:band[id(i,j)]})}}
 /* 3. gates between bands, on the side away from the previous gate so the run spirals */
 const gates=[];let lastSide=Math.floor(R()*4);for(let bd=3;bd>=1;bd--){const side=(lastSide+2)%4;lastSide=side;const all=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(band[id(i,j)]===bd)for(const[a,b]of NB(i,j))if(band[id(a,b)]===bd-1){const di=a-i,dj=b-j,sd=dj>0?0:di<0?1:dj<0?2:3;all.push({p:[i,j,a,b],sd})}
  /* side 0 = the gate faces north (the cell is south of the inner band), 1 = east, 2 = south, 3 = west */
  let pool=all.filter(q=>q.sd===side).map(q=>q.p);if(!pool.length)pool=all.map(q=>q.p);pool.sort((p,q)=>(p[0]+p[1]*.001)-(q[0]+q[1]*.001));if(side===1||side===3)pool.sort((p,q)=>p[1]-q[1]);
  const mid=pool[Math.floor(pool.length/2)];const e=edge(mid[0],mid[1],mid[2],mid[3]);eset(e,0);gates.push({bd,e,out:[mid[0],mid[1]],in:[mid[2],mid[3]]})}
 /* 4. the entrance: south middle */
 const ent=[c,n-1];ez[c*(n+1)+n]=0;
 /* helpers: BFS from a cell over open edges (optionally blocking some) */
 const bfs=(s,blk)=>{const D=new Int16Array(N).fill(-1),q=[s];D[id(...s)]=0;while(q.length){const[i,j]=q.shift();for(const[a,b]of NB(i,j)){if(D[id(a,b)]>=0)continue;const e=edge(i,j,a,b);if(eget(e))continue;if(blk&&blk(e))continue;D[id(a,b)]=D[id(i,j)]+1;q.push([a,b])}}return D};
 const deg=(i,j)=>NB(i,j).filter(([a,b])=>open(i,j,a,b)).length;
 /* 5. shifting wall pairs: an open loop edge E and an edge F on the same cycle; the bell toggles E/F together */
 const shifts=[],used=new Set(),ek=e=>e.o+e.b+'_'+e.k;
 for(const L of shuf(loops.slice())){if(shifts.length>=Math.round(n/3))break;if(L.bd===1)continue;eset(L.e,1);const D=bfs(L.a);if(D[id(...L.b)]<0){eset(L.e,0);continue}
  const path=[L.b];let cur=L.b;while(D[id(...cur)]>0){const nx=NB(...cur).find(([a,b])=>D[id(a,b)]===D[id(...cur)]-1&&!eget(edge(cur[0],cur[1],a,b)));cur=nx;path.push(cur)}eset(L.e,0);
  if(path.length<4){continue}const k=1+Math.floor(R()*(path.length-2)),F=edge(path[k][0],path[k][1],path[k+1][0],path[k+1][1]);if(used.has(ek(F))||used.has(ek(L.e)))continue;
  if(gates.some(g=>ek(g.e)===ek(F)))continue;used.add(ek(F));used.add(ek(L.e));shifts.push({E:L.e,F,bd:L.bd})}
 const stateOK=s=>{for(const p of shifts){eset(p.E,s?1:0);eset(p.F,s?0:1)}const D=bfs(ent);let ok=true;for(let q=0;q<N;q++)if(D[q]<0)ok=false;for(const p of shifts){eset(p.E,0);eset(p.F,0)}return ok};
 while(shifts.length&&!(stateOK(0)&&stateOK(1)))shifts.pop();
 /* 6. distances and dead ends for placement */
 const D0=bfs(ent),dead=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(band[id(i,j)]===0)continue;if(deg(i,j)===1&&!(i===ent[0]&&j===ent[1]))dead.push([i,j])}
 const W=mazeWorld({n,cell}),X=i=>W.x(i),Z=j=>W.z(j),objs=[],taken=new Set(),take=(i,j)=>{taken.add(id(i,j))},free=(i,j)=>!taken.has(id(i,j));
 let uid=0;const add=(k,x,z,d,r)=>{const o={id:'lb'+(uid++),k,x:+x.toFixed(2),y:0,z:+z.toFixed(2),r:r||0,s:1,d:d||{}};objs.push(o);return o};
 const deadIn=bd=>shuf(dead.filter(([i,j])=>band[id(i,j)]===bd&&free(i,j)));const facing=(i,j)=>{const nb=NB(i,j).find(([a,b])=>open(i,j,a,b));return nb?Math.atan2(X(nb[0])-X(i),Z(nb[1])-Z(j)):0};
 const TH=['sanctum','marble','iron','hedge'],KC=[0,0xffe6a0,0xff8a3a,0x4dffc3];
 /* gates */
 for(const g of gates){const th=TH[g.bd];const x=(X(g.out[0])+X(g.in[0]))/2,z=(Z(g.out[1])+Z(g.in[1]))/2,r=g.e.o==='x'?PI/2:0;add('ringgate',x,z,g.bd===1?{th,until:'braziers',name:'The Marble Gate'}:{th,key:th,col:KC[g.bd],name:g.bd===3?'The Hedge Gate':'The Iron Gate'},r);take(...g.out)}
 /* shifting walls (E starts open, F starts closed) */
 shifts.forEach((p,q)=>{for(const[e,st]of[[p.E,0],[p.F,1]]){const x=e.o==='x'?W.bx(e.b):X(e.k),z=e.o==='x'?Z(e.k):W.bx(e.b);add('shiftwall',x,z,{th:TH[p.bd],pair:q,state:st},e.o==='x'?PI/2:0)}});
 /* key 1 (hedge): the Thornwarden, an elite Briar Sentinel, in the outer ring's furthest dead end */
 const far=(bd)=>dead.filter(([i,j])=>band[id(i,j)]===bd&&free(i,j)).sort((a,b)=>D0[id(...b)]-D0[id(...a)])[0];
 const kd=far(3);take(...kd);add('spawner',X(kd[0]),Z(kd[1]),{kind:'briar',count:1,radius:1,rt:0,tag:'thornwarden',elite:'thorned',drop:'hedge',name:'The Thornwarden',once:1});
 /* key 2 (iron): a vault behind a breakable wall */
 const vd=deadIn(2)[0];take(...vd);{const nb=NB(...vd).find(([a,b])=>open(vd[0],vd[1],a,b)),e=edge(vd[0],vd[1],nb[0],nb[1]);eset(e,1);const x=e.o==='x'?W.bx(e.b):X(e.k),z=e.o==='x'?Z(e.k):W.bx(e.b);add('breakwall',x,z,{th:'iron',hp:3,tag:'vault'},e.o==='x'?PI/2:0);eset(e,0);
  add('ringkey',X(vd[0]),Z(vd[1]),{key:'iron',col:0xff8a3a,name:'The Iron Key'});add('chest',X(vd[0])+1.6,Z(vd[1])+1.2,{type:'common',reward:60},facing(...vd))}
 /* the three court braziers in the marble ring */
 {let bz=deadIn(1).slice(0,3);if(bz.length<3){const g1=gates.find(g=>g.bd===1),gx=g1?g1.out[0]:c,gz=g1?g1.out[1]:c;const more=[...Array(N).keys()].map(k=>[k%n,Math.floor(k/n)]).filter(([i,j])=>band[id(i,j)]===1&&free(i,j)&&!bz.some(q=>q[0]===i&&q[1]===j)&&!(i===gx&&j===gz)).sort((p,q)=>Math.hypot(q[0]-gx,q[1]-gz)-Math.hypot(p[0]-gx,p[1]-gz));
  for(const q of more){if(bz.length>=3)break;if(bz.every(r=>Math.abs(r[0]-q[0])+Math.abs(r[1]-q[1])>=2))bz.push(q)}}for(const[i,j]of bz){take(i,j);add('brazier',X(i),Z(j),{tag:'braziers'})}}
 /* the sanctum: the altar and the Unturning's last stand */
 add('altar',0,0,{name:'The Heart of the Labyrinth'});add('bossSpawn',0,-cell*.6,{kind:'unturning',final:1});
 /* the hunter starts in the iron ring */
 {const hs=shuf(dead.filter(([i,j])=>band[id(i,j)]===2&&free(i,j)))[0]||[c+b2,c];add('hunter',X(hs[0]),Z(hs[1]),{kind:'unturning'})}
 /* the secret garden: a closed dead end behind a cracked hedge with the duck and a fragment */
 {const sd=deadIn(3).find(([i,j])=>D0[id(i,j)]>4);if(sd){take(...sd);const nb=NB(...sd).find(([a,b])=>open(sd[0],sd[1],a,b)),e=edge(sd[0],sd[1],nb[0],nb[1]);const x=e.o==='x'?W.bx(e.b):X(e.k),z=e.o==='x'?Z(e.k):W.bx(e.b);add('breakwall',x,z,{th:'hedge',hp:3,tag:'secret',subtle:1},e.o==='x'?PI/2:0);add('duck',X(sd[0]),Z(sd[1]),{});add('flowers',X(sd[0])+1.5,Z(sd[1])-1.4,{})}}
 /* codex fragments, one per ring; the builder's plaque in the marble ring */
 for(let bd=1;bd<=3;bd++){const f=deadIn(bd)[0];if(f){take(...f);add('fragment',X(f[0]),Z(f[1]),{n:4-bd})}}
 {const p=deadIn(1)[0]||deadIn(2)[0];if(p){take(...p);add('plaque',X(p[0]),Z(p[1]),{text:'This Labyrinth was drawn for Neon Codex Massive by its builder. If you found this, you looked everywhere. Thank you for playing.'},facing(...p))}}
 /* shrines and merchants */
 const shrineT=shuf(Object.keys(SHR));let si=0;for(const bd of[3,3,2,2,1]){const s=deadIn(bd)[0];if(!s)continue;take(...s);add('shrine',X(s[0]),Z(s[1]),{type:shrineT[si++%shrineT.length]},facing(...s))}
 for(const bd of[3,2]){const cells=shuf([...Array(N).keys()].map(q=>[q%n,Math.floor(q/n)]).filter(([i,j])=>band[id(i,j)]===bd&&deg(i,j)>=3&&free(i,j)));const m=cells[0];if(m){take(...m);add('merchant',X(m[0]),Z(m[1]),{stock:SHOP.map(s=>s[0]),safe:2},R()*TAU)}}
 /* chests (some sealed, some mimics) */
 for(const[i,j]of shuf(dead.filter(([i,j])=>free(i,j)))){if(R()<.45){take(i,j);const t=R()<.14?'mimic':R()<.2?'sealed':'common';add('chest',X(i),Z(j),{type:t,reward:t==='sealed'?120:40+Math.floor(R()*40)},facing(i,j))}}
 /* corridors: straight runs for traps, conveyors and blades */
 const straight=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!free(i,j)||band[id(i,j)]===0)continue;const ox=i>0&&i<n-1&&open(i,j,i-1,j)&&open(i,j,i+1,j),oz=j>0&&j<n-1&&open(i,j,i,j-1)&&open(i,j,i,j+1);if((ox||oz)&&deg(i,j)===2)straight.push([i,j,ox?'x':'z'])}
 shuf(straight);let nsp=0,nbl=0,ncr=0,ncv=0;for(const[i,j,ax]of straight){const bd=band[id(i,j)],r=ax==='x'?PI/2:0;if(D0[id(i,j)]<3)continue;
  if(bd===3&&nsp<Math.round(n/3)){add('spikes',X(i),Z(j),{period:3,phase:R()*3});take(i,j);nsp++}
  else if(bd===2&&ncv<Math.round(n/3)){add('conveyor',X(i),Z(j),{dir:R()<.5?1:-1,spd:4.5,len:cell},r);take(i,j);ncv++}
  else if(bd===2&&nbl<Math.round(n/5)){add('blade',X(i),Z(j),{spd:1.6+R()*.8,ph:R()*6},r+PI/2);take(i,j);nbl++}
  else if(bd===2&&ncr<Math.round(n/6)){add('crusher',X(i),Z(j),{period:3.5,phase:R()*3});take(i,j);ncr++}
  else if(bd===1&&nsp<Math.round(n/3)+3){add('spikes',X(i),Z(j),{period:2.4,phase:R()*2});take(i,j);nsp++}}
 /* teleport pairs: two pairs linking far parts of the outer and iron rings */
 const TPC=[0x8a6aff,0x4de0ff];for(let q=0;q<2;q++){const bd=q?2:3,cells=shuf([...Array(N).keys()].map(k=>[k%n,Math.floor(k/n)]).filter(([i,j])=>band[id(i,j)]===bd&&free(i,j)&&deg(i,j)<=2));let a=cells[0],b=cells.slice(1).sort((p,r)=>Math.hypot(r[0]-a[0],r[1]-a[1])-Math.hypot(p[0]-a[0],p[1]-a[1]))[0];
  if(a&&b){take(...a);take(...b);add('telepad',X(a[0]),Z(a[1]),{pair:'tp'+q,col:TPC[q]});add('telepad',X(b[0]),Z(b[1]),{pair:'tp'+q,col:TPC[q]})}}
 /* jump pads: over a closed wall into the same ring */
 let nj=0;for(const[i,j]of shuf([...Array(N).keys()].map(k=>[k%n,Math.floor(k/n)]))){if(nj>=Math.round(n/4))break;const bd=band[id(i,j)];if(bd<2||!free(i,j))continue;for(const[a,b]of shuf(NB(i,j))){if(band[id(a,b)]!==bd||open(i,j,a,b)||!free(a,b))continue;const d=bfs([i,j])[id(a,b)];if(d<6)continue;add('jumppad',X(i),Z(j),{tx:X(a),tz:Z(b)});take(i,j);nj++;break}}
 /* light traps for the hunter, torches, wayfinders, lanterns */
 for(const bd of[3,3,2,2,1]){const s=shuf([...Array(N).keys()].map(k=>[k%n,Math.floor(k/n)]).filter(([i,j])=>band[id(i,j)]===bd&&free(i,j)&&deg(i,j)>=3))[0];if(s){take(...s);add('lighttrap',X(s[0]),Z(s[1]),{})}}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!free(i,j)||band[id(i,j)]===0)continue;if((i*7+j*11+seed)%9===0&&deg(i,j)>=2){const nb=NB(i,j).find(([a,b])=>!open(i,j,a,b));if(!nb)continue;add('torch',X(i)+(nb[0]-i)*(cell/2-.9),Z(j)+(nb[1]-j)*(cell/2-.9),{});}}
 for(const g of gates){const nb=NB(...g.out).filter(([a,b])=>open(g.out[0],g.out[1],a,b)&&band[id(a,b)]===g.bd&&free(a,b));const w=nb[0];if(w){take(...w);add('wayfinder',X(w[0]),Z(w[1]),{})}}
 /* spawners by ring; twists ride on them */
 const SPK={3:['quietling','briar','murmur','vowling'],2:['shardling','oathsmith','gilder','apprentice'],1:['fixedrule','edict','ledgerwarden','hushwarden']};
 const spCells=shuf([...Array(N).keys()].map(k=>[k%n,Math.floor(k/n)]).filter(([i,j])=>band[id(i,j)]>0&&free(i,j)&&D0[id(i,j)]>4));let nsp2=0;
 for(const[i,j]of spCells){if(nsp2>=Math.round(N/14))break;const bd=band[id(i,j)];if(objs.some(o=>o.k==='merchant'&&Math.hypot(o.x-X(i),o.z-Z(j))<cell*2.1))continue;take(i,j);nsp2++;
  add('spawner',X(i),Z(j),{kind:pick(SPK[bd]),count:bd===3?2:1,radius:2,rt:25,ring:bd,elite:R()<.12?pick(AFFIX)[0]:''})}
 for(const[i,j]of spCells.slice(nsp2,nsp2+3))if(free(i,j)&&band[id(i,j)]>=2){take(i,j);add('runner',X(i),Z(j),{kind:'gildrunner'})}
 for(const[i,j]of spCells.slice(nsp2+3,nsp2+6))if(free(i,j)&&band[id(i,j)]===3){take(i,j);add('neutral',X(i),Z(j),{kind:'mossback'})}
 /* the maze itself and the start plaza */
 const s01=a=>Array.from(a).join('');add('mzgrid',0,0,{n,cell,ex:s01(ex),ez:s01(ez),band:Array.from(band).join(''),gates:gates.length,shifts:shifts.length});
 const sz=Z(n-1)+cell*1.6;add('torch',-3.2,sz-1,{lit:1});add('torch',3.2,sz-1,{lit:1});add('sign',-4.5,sz+1.5,{text:'THE LABYRINTH'},0);
 const quest={id:'adv-labyrinth',chapter:'ADVENTURE',title:'The Labyrinth',place:'The Labyrinth',steps:[
  {kind:'boss',tag:'thornwarden',text:'Defeat the Thornwarden in the Hedge Ring for the Hedge Key'},{kind:'gate',tag:'hedge',text:'Open the Hedge Gate'},
  {kind:'destroy',tag:'vault',text:'Find the Iron Ring’s cracked vault and break in'},{kind:'collect',tag:'iron',text:'Take the Iron Key'},{kind:'gate',tag:'iron',text:'Open the Iron Gate'},
  {kind:'altar',tag:'braziers',n:3,text:'Light the three court braziers'},{kind:'gate',tag:'marble',text:'Pass the Marble Gate'},{kind:'boss',tag:'unturning',text:'Defeat the Unturning in the Sanctum'},{kind:'altar',tag:'heart',text:'Claim the Heart of the Labyrinth'}],
  optional:[{kind:'collect',tag:'fragment',n:3,text:'Codex fragments'},{kind:'collect',tag:'duck',n:1,text:'???'},{kind:'chest',tag:'chests',text:'Chests opened'}]};
 return{id:'adv-labyrinth',name:'The Labyrinth',type:'adventure',theme:'labyrinth',mood:'night',fog:1,w:n*cell+cell*2,d:n*cell+cell*5,ground:'stone',seed,size:n,
  spawn:{x:0,z:sz,r:PI},objs,quest,maze:{n,cell,c,b1,b2,ent}}}
/* the kit range: every object in a row, labelled, to try one at a time */
function genKitRange(){const objs=[];let uid=0,z=0;const add=(k,x,zz,d,r)=>objs.push({id:'kr'+(uid++),k,x,y:0,z:zz,r:r||0,s:1,d:d||{}});const lane=(k,d,lbl,r,dx)=>{add(k,dx||0,z,d,r);add('label',-6,z,{text:lbl});z-=9};
 lane('torch',{},'Torch · interact to light');lane('wayfinder',{},'Wayfinder · points to the next objective');lane('chest',{type:'common',reward:40},'Chest · common');lane('chest',{type:'sealed',reward:120},'Chest · sealed (needs a small key)');lane('chest',{type:'mimic',reward:80},'Chest · …is that a mimic?');
 lane('shrine',{type:'haste'},'Shrine of Haste');lane('shrine',{type:'might'},'Shrine of Might');lane('shrine',{type:'ward'},'Shrine of Ward');lane('shrine',{type:'renewal'},'Shrine of Renewal');lane('shrine',{type:'sight'},'Shrine of Sight');
 lane('merchant',{stock:SHOP.map(s=>s[0])},'Merchant · Pell');lane('jumppad',{tx:7,tz:z},'Jump pad · launches you onto the ledge');add('plat',7,z+9,{});
 add('telepad',0,z,{pair:'k1',col:0x8a6aff});add('telepad',9,z,{pair:'k1',col:0x8a6aff});add('label',-6,z,{text:'Teleport pads · a pair'});z-=9;
 lane('conveyor',{dir:1,spd:4.5,len:6},'Conveyor floor');lane('spikes',{period:3,phase:0},'Spike plate · timed');lane('blade',{spd:1.6,ph:0},'Swinging blade',PI/2);lane('crusher',{period:3.5,phase:0},'Crusher');lane('lighttrap',{},'Light trap · stuns the Unturning');
 lane('plate',{tag:'p1'},'Pressure plate');lane('breakwall',{th:'iron',hp:3,tag:'demo'},'Breakable wall · hit it 3 times');lane('shiftwall',{th:'marble',pair:0,state:0},'Shifting wall · press B to ring the bell');lane('ringgate',{th:'hedge',key:'hedge',col:0x4dffc3,name:'Gate'},'Ring gate · take the key first');add('ringkey',4,z+16,{key:'hedge',col:0x4dffc3});
 lane('fragment',{n:1},'Codex fragment');lane('duck',{},'Rubber duck');lane('plaque',{text:'Every adventure map has a maker. This is where they sign it.'},'Builder’s plaque');
 add('spawner',0,z,{kind:'quietling',count:1,radius:1,rt:12,elite:'hasted'});add('label',-6,z,{text:'Elite (Hasted) · respawns'});z-=9;add('runner',0,z,{kind:'gildrunner'});add('label',-6,z,{text:'Gilded Runner · catch it'});z-=9;
 add('neutral',0,z,{kind:'mossback'});add('label',-6,z,{text:'Mossback · neutral (pet it with E)'});z-=9;add('hunter',0,z-6,{kind:'unturning',tame:1});add('lighttrap',0,z,{});add('label',-6,z,{text:'The Unturning · lure it over the light'});z-=14;
 return{id:'adv-kitrange',name:'Kit Range',type:'adventure',theme:'range',mood:'day',w:30,d:-z+16,spawn:{x:0,z:9,r:PI},objs,quest:{title:'Kit Range',steps:[]},range:{z0:9,z1:z}}}
/* the grove: pond, dock and garden plots */
function genGrove(){const objs=[];let uid=0;const add=(k,x,z,d,r)=>objs.push({id:'gv'+(uid++),k,x,y:0,z,r:r||0,s:1,d:d||{}});
 add('pond',0,-8,{r:9});add('dock',0,1.2,{len:6},PI);for(let i=0;i<6;i++)add('plot',-11+(i%3)*3.2,8+Math.floor(i/3)*3.2,{});add('sign',-14,6,{text:'GARDEN'});add('merchant',12,9,{stock:['seeds'],grove:1},-PI/2);
 for(let i=0;i<14;i++){const a=i/14*TAU,r=17+((i*7)%3)*2;add('tree',Math.cos(a)*r,Math.sin(a)*r-4,{v:i,s:1+((i*5)%3)*.2})}for(let i=0;i<8;i++){const a=i*.8+.3;add('flowers',Math.cos(a)*12,Math.sin(a)*12-6,{})}add('lantern',3,4,{});add('lantern',-3,4,{});add('duck',7.5,-14,{});
 return{id:'adv-grove',name:'The Grove',type:'social',theme:'grove',mood:'day',w:44,d:44,spawn:{x:0,z:12,r:PI},objs,quest:{title:'The Grove',steps:[]}}}
/* the Atlas entries for adventures (the game’s Atlas reads these) */
const ADVENTURES=[{id:'adv-labyrinth',title:'The Labyrinth',author:'official',types:['adventure','maze'],features:['coop','boss','puzzles','secrets','traps','merchant','mods','timed'],length:'long',players:'1–4',diff:3,
  blurb:'Three walled rings and a sanctum at the heart. The walls move when the bell rings, and something with a lantern for a heart walks the halls.',
  enemies:['quietling','briar','murmur','vowling','shardling','oathsmith','gilder','apprentice','fixedrule','edict','ledgerwarden','hushwarden','unturning','gildrunner','mossback'],
  story:[['The Hedge Ring','Enter through the south arch. Torches show where you’ve been, and the Thornwarden guards the Hedge Key in the furthest dead end.','hedge'],
   ['The Bell','Every 90 seconds the Labyrinth bell rings and the shifting walls trade places. The maze is always solvable; just not the way you remember.','bell'],
   ['The Iron Ring','Conveyors, crushers and swinging blades. The Iron Key is sealed in a vault: find the cracked wall and break in.','iron'],
   ['The Unturning','You can’t kill it out here. You can stun it: lure it across a light trap and run.','hunter'],
   ['The Marble Ring','Light the three court braziers and the Marble Gate opens on its own.','marble'],
   ['The Sanctum','The Unturning’s lantern heart finally opens. Beat it, then claim the Heart of the Labyrinth.','sanctum']],
  rewards:['Bronze: finish','Silver: all 3 Codex fragments','Gold: under 18 minutes without dying'],secrets:3},
 {id:'ncm-towers',title:'NCM Towers',author:'official',types:['arena'],features:['coop','boss','timed'],length:'medium',players:'1–10',diff:3,blurb:'Choose Red or Blue, push three lanes with your minions, clear the towers and inhibitors, and destroy the enemy nexus.',enemies:[],story:[],rewards:[],existing:1},
 {id:'adv-grove',title:'The Grove',author:'official',types:['social','explore'],features:['fishing','garden','freeroam','secrets'],length:'short',players:'1–8',diff:0,blurb:'A quiet pond and a garden. Fish from the dock, plant seeds that grow in real time, and come back when they bloom.',
  enemies:[],story:[['The Pond','Cast from the dock and watch the bobber. When it dips, keep the fish in the green.','pond'],['The Garden','Plant, water, wait. Crops grow while you play elsewhere.','garden']],rewards:['Fish journal','Seasonal seeds'],secrets:1,preview:1}];
return{RING,MK,SHR,FISH,CROPS,OBJ,OBJI,SHOP,AFFIX,TWIST,MODS,COOP,ATLAS,PARKED,ADVENTURES,SIZES,buildMaze,buildMazeFloor,mazeSegs,mazeWorld,water,genLabyrinth,genKitRange,genGrove,UNT_ST,mkUnturning,mkPell,PELL_PAL,UNT_PAL};
})();
/* =====================================================================================================
   ADVENTURES · the game runtime (the workshop's Adventures section, ported onto the game's own engine)
   · The Labyrinth: a generated maze of three rings and a sanctum, played with your own champion, kit, enemies and combat.
     Breakable walls (anchors), ring gates (barriers), the Iron Key (a relic), the bell and its shifting walls, teleport pads,
     jump pads (the game's leap), conveyors, spikes, blades, crushers, light traps, shrines (the game's own buffs), Pell's shop,
     sealed chests and mimics, torches, wayfinders, Codex fragments, a secret duck and the builder's plaque.
   · Enemy twists: elite affixes, mimics, Gilded Runners, Mossbacks and the Unturning (a stalker you can only stun until the
     Sanctum, where it becomes a real boss with a boss bar). Maze steering: enemies follow a flow field through the corridors.
   · Modifiers and co-op scaling (party size from Multiplayer). Medals and best times are saved in PROG._adv.
   · The Grove: a pond and a dock for fishing, six garden plots that grow in real time (PROG._adv.grove), Pell's stall.
   ===================================================================================================== */
const A=ADV,H=HUB,PI=Math.PI,TAU=PI*2;
const O={A};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LAB='adv-labyrinth',GROVE='adv-grove';
const DATA=()=>{const a=PROG._adv||(PROG._adv={});for(const k of['lab','grove','fish','ach','bag','sold'])if(!a[k]||typeof a[k]!=='object')a[k]={};return a};
const hexs=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
const tone=(f,d,t,v,sl)=>{try{sfx(f,d,t||'sine',v||.04,sl||0)}catch(e){}};
const save=()=>{try{saveProg()}catch(e){}};
const ach=(id,text)=>{const a=DATA().ach;if(a[id])return;a[id]=Date.now();toast('🏅 <b>Achievement</b><br>'+text,'done');save()};
const mmss=s=>{s=Math.max(0,s|0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const lvl=()=>{try{return hrec().lv|0||1}catch(e){return 1}};
const partyN=()=>{try{if(typeof NET!=='undefined'&&NET.mp()&&NET.party&&NET.party.members)return Math.max(1,NET.party.members.length)}catch(e){}return 1};

/* =====================================================================  OBJECT KINDS  ===================================================================== */
const MARK=new Set(['spawner','hunter','runner','neutral','bossSpawn']);
const wall=h=>[['b',0,0,6.9,.9,h,0,0]];
const KD={mzgrid:['Labyrinth walls','Every wall of a generated maze, drawn as one instanced object.',[],'adv'],
 breakwall:['Cracked wall','Glowing seams. Three hits break it.',wall(3.8),'anchor'],shiftwall:['Shifting wall','Rises or sinks when the Labyrinth bell rings.',wall(4.2),'adv'],
 ringgate:['Ring gate','A great gate between rings. Opens with its key.',[['b',0,0,7.3,1.1,5.4,0,0]],'barrier'],ringkey:['Ring key','Carried by a mini-boss or kept in a vault.',[],'relic'],
 telepad:['Teleport pad','Paired pads in matching colours.',[],'adv'],jumppad:['Jump pad','Launches you over a wall into the next corridor.',[],'adv'],conveyor:['Conveyor floor','A foundry belt that pushes you along it.',[],'adv'],
 spikes:['Spike plate','Rises on a rhythm.',[],'adv'],blade:['Swinging blade','A pendulum across the corridor.',[],'adv'],crusher:['Crusher','A falling block with a red warning ring.',[],'adv'],
 lighttrap:['Light trap','Stuns the Unturning when it walks over.',[],'adv'],plate:['Pressure plate','Clicks when something stands on it.',[],'adv'],
 shrine:['Shrine','A one-use blessing.',[['c',0,0,1.15,1.8,0]],'adv'],chest:['Labyrinth chest','Common, sealed or a mimic.',[['b',0,0,1.3,.85,.8,0,0]],'adv'],
 torch:['Torch','Light it to mark where you have been.',[['c',0,0,.3,2.4,0]],'adv'],brazier:['Court brazier','Three of them open the Marble Gate.',[['c',0,0,.9,2,0]],'adv'],
 wayfinder:['Wayfinder','A statue that points to your next objective.',[['c',0,0,.6,2.4,0]],'adv'],altar:['Heart altar','The Heart of the Labyrinth.',[['c',0,0,2.3,1.9,0]],'adv'],
 fragment:['Codex fragment','A lost page of the Codex.',[],'adv'],duck:['Rubber duck','Quack.',[],'adv'],plaque:['Builder’s plaque','A note from the builder.',[['b',0,0,1.2,.4,1.6,0,0]],'adv'],
 merchant:['Pell','A travelling merchant with a lantern on a pole.',[['c',0,0,.8,2.2,0]],'adv'],lantern:['Lantern','',[],'adv'],sign:['Sign','',[],'adv'],
 pond:['Pond','Fish from the bank or the dock.',[],'adv'],dock:['Dock','',[],'adv'],plot:['Garden plot','Plant, water, wait.',[],'adv'],tree:['Grove tree','',[['c',0,0,.5,4,0]],null],flowers:['Flowers','',[],null]};
A.MK.mzgrid=d=>{const g=new THREE.Group();g.add(A.buildMazeFloor(d),A.buildMaze(d));return g};
for(const[k,v]of Object.entries(KD)){if(!A.MK[k]||H.CATI['a_'+k])continue;const[n,d,col,ent]=v;try{H.def('a_'+k,'Adventure',n,d,(M,dd)=>A.MK[k](dd||{}),Object.assign({col},ent?{ent}:{}))}catch(e){console.warn('[adv] def',k,e)}}

/* =====================================================================  CREATURES  ===================================================================== */
const rigN=g=>{const R=g.userData.rig||{};R.armL=R.armL||R.shL;R.armR=R.armR||R.shR;g.userData.rig=R;return R};
const mkUnt=s=>()=>{const g=A.MK.unturning();g.scale.setScalar(s);const R=rigN(g);try{if(R.o)H.poseApply(R,Object.assign(H.PZ(),A.UNT_ST))}catch(e){}return g};
const CREA={
 a_unturning:{n:'The Unturning',d:'The Labyrinth’s keeper. An unkillable stalker that walks the rings; a light trap stuns it. In the Sanctum its lantern heart opens.',mk:mkUnt(1.45),
  D:{hp:1400,spd:3.5,r:.8,h:3.2,agr:1e9,leash:1e9,dmg:30,arm:60,hc:0xffe6a0,heavy:1,ai:'advhunt',name:'THE UNTURNING'}},
 a_unturning_boss:{n:'The Unturning, Heart Opened',d:'Final boss of the Labyrinth. Lantern-heart open, key-maul swinging.',mk:mkUnt(1.75),
  D:{hp:1500,spd:3.2,r:1.1,h:3.8,agr:40,leash:140,dmg:28,arm:35,hc:0xffe6a0,boss:1,heavy:1,ai:'boss',name:'THE UNTURNING',sub:'Keeper of the Labyrinth · its lantern heart is open',
   moves:[['slam',3,{maxD:7}],['charge',2,{minD:5}],['b3thorns',2,{minD:4}],['b3hushfield',1,{cd:10}],['nova',1,{hp:.5,cd:12}]]}},
 a_mimic:{n:'Mimic',d:'Looks like a chest. Isn’t. A red glint and a missing hinge give it away.',mk:null,D:{hp:90,spd:4.8,r:.7,h:1.2,agr:18,leash:40,dmg:14,arm:10,hc:0xd04a6a}},
 a_gildrunner:{n:'Gilded Runner',d:'A treasure thief with a sack of gold. Catch it before it slips through a wall.',mk:()=>{const g=A.MK.gildrunner();rigN(g);return g},D:{hp:50,spd:5.8,r:.45,h:1.6,agr:12,leash:80,dmg:0,hc:0xffe080,ai:'advflee'}},
 a_mossback:{n:'Mossback',d:'A neutral grazer with a garden on its shell. Leave it be and it leaves you be.',mk:()=>{const g=A.MK.mossback();rigN(g);return g},D:{hp:160,spd:1.6,r:1,h:1.6,agr:60,leash:90,dmg:14,arm:20,hc:0x8a9a6a,ai:'advneutral'}}};
CREA.a_mimic.mk=()=>{const g=A.MK.mimic();rigN(g);return g};
for(const[k,c]of Object.entries(CREA)){EDEF[k]=Object.assign({},c.D);try{H.NE[k]={n:c.n,d:c.d,mk:c.mk,D:c.D,boss:!!c.D.boss};H.ENB[k]=M=>c.mk();if(!H.CATI[k])H.def(k,'Creatures',c.n,c.d,H.ENB[k],{})}catch(e){console.warn('[adv] creature',k,e)}}

/* =====================================================================  RUN STATE  ===================================================================== */
let AG={on:false};O.run=()=>AG;
const mod=k=>!!(AG.mods&&AG.mods.has(k));
const coop=()=>{const n=AG.party||1,row=A.COOP[Math.min(n,4)-1],ex=Math.max(0,n-4);return{hp:row[1]+ex*.3,sp:row[2]+ex*.25,el:row[3]}};
const rewardMult=()=>{let m=1;if(AG.mods)for(const k of AG.mods){const r=A.MODS.find(x=>x[0]===k);if(r)m*=r[4]}return m};
const inLab=()=>!!(AG.on&&S&&S.id===LAB&&S.adv==='lab'&&typeof playOn!=='undefined'&&playOn);
const inGrove=()=>!!(S&&S.id===GROVE&&typeof playOn!=='undefined'&&playOn);
O.inLab=inLab;O.inGrove=inGrove;

/* ---------- maze helpers (from the scene's grid object) ---------- */
let MZ=null;
function mzInit(){const d=S.grid;if(!d){MZ=null;return}const n=d.n,cell=d.cell,c=(n-1)/2;MZ={n,cell,c,ex:d.ex,ez:d.ez,band:d.band,dyn:new Map()};
 for(const ob of S.objs){if(ob.k!=='a_breakwall'&&ob.k!=='a_shiftwall'&&ob.k!=='a_ringgate')continue;const along=Math.abs(Math.sin(ob.r))>.5;let key;
  if(along)key='x'+Math.round(ob.x/cell+c+.5)+'_'+Math.round(ob.z/cell+c);else key='z'+Math.round(ob.z/cell+c+.5)+'_'+Math.round(ob.x/cell+c);MZ.dyn.set(key,ob)}}
const cellOf=(x,z)=>[Math.round(x/MZ.cell+MZ.c),Math.round(z/MZ.cell+MZ.c)];
const cellX=i=>(i-MZ.c)*MZ.cell;
const inGrid=(i,j)=>i>=0&&j>=0&&i<MZ.n&&j<MZ.n;
const bandAt=(i,j)=>inGrid(i,j)?+MZ.band[j*MZ.n+i]:4;
function edgeOpen(i,j,a,b){const n=MZ.n,o=a!==i?'x':'z',bb=o==='x'?Math.max(i,a):Math.max(j,b),k=o==='x'?j:i;if((o==='x'?MZ.ex:MZ.ez)[k*(n+1)+bb]==='1')return false;const ob=MZ.dyn.get(o+bb+'_'+k);return ob?RT.hidden.has(ob.id):true}
function flow(){const n=MZ.n;let[pi,pj]=cellOf(P.x,P.z);if(!inGrid(pi,pj)){pi=Math.round(MZ.c);pj=n-1}const D=new Int16Array(n*n).fill(-1),q=[pi,pj];D[pj*n+pi]=0;let h=0;
 while(h<q.length){const i=q[h++],j=q[h++];for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(!inGrid(a,b)||D[b*n+a]>=0||!edgeOpen(i,j,a,b))continue;D[b*n+a]=D[j*n+i]+1;q.push(a,b)}}AG.flow=D}
/* the next point on the way to the player through the corridors (null: go straight at them) */
function steer(e,noSanctum){if(!MZ||!AG.flow)return null;const n=MZ.n,[i,j]=cellOf(e.x,e.z);if(!inGrid(i,j))return null;const D=AG.flow,cur=D[j*n+i];if(cur<0)return[cellX(i),cellX(j)];if(cur===0)return null;
 let best=null,bv=cur;for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(!inGrid(a,b))continue;const v=D[b*n+a];if(v<0||v>=bv||!edgeOpen(i,j,a,b))continue;if(noSanctum&&bandAt(a,b)===0)continue;bv=v;best=[a,b]}
 if(!best)return[cellX(i),cellX(j)];const cx=cellX(i),cz=cellX(j),tx=cellX(best[0]),tz=cellX(best[1]);
 if(cur===1&&Math.hypot(P.x-e.x,P.z-e.z)<MZ.cell*1.3)return null;
 return(Math.abs(tx-cx)>0?Math.abs(e.z-cz)>1:Math.abs(e.x-cx)>1)?[cx,cz]:[tx,tz]}
/* maze walls as merged colliders: long runs of x-walls and z-walls become single boxes */
let MZC=null;
function mazeCols(){const d=S.grid;if(MZC&&MZC.d===d)return MZC.cols;const n=d.n,cell=d.cell,c=(n-1)/2,T=.9,H1=4.2,cols=[],mz=S.objs.find(o=>o.k==='a_mzgrid');
 const bx=b=>(b-.5-c)*cell,cc=i=>(i-c)*cell;
 for(let b=0;b<=n;b++){let k0=-1;for(let k=0;k<=n;k++){const on=k<n&&d.ex[k*(n+1)+b]==='1';if(on&&k0<0)k0=k;if(!on&&k0>=0){const z=(cc(k0)+cc(k-1))/2,hz=((k-k0)*cell+T)/2;cols.push({t:1,x:bx(b),z,hx:T/2,hz,c:1,s:0,y0:0,y1:H1,o:mz,qi:-1});k0=-1}}}
 for(let b=0;b<=n;b++){let k0=-1;for(let k=0;k<=n;k++){const on=k<n&&d.ez[k*(n+1)+b]==='1';if(on&&k0<0)k0=k;if(!on&&k0>=0){const x=(cc(k0)+cc(k-1))/2,hx=((k-k0)*cell+T)/2;cols.push({t:1,x,z:bx(b),hx,hz:T/2,c:1,s:0,y0:0,y1:H1,o:mz,qi:-1});k0=-1}}}
 MZC={d,cols};return cols}
{const bc=buildCols;buildCols=function(){const r=bc.apply(this,arguments);try{if(S&&S.grid&&RT.cols)for(const c of mazeCols())RT.cols.push(c)}catch(e){console.warn('[adv] cols',e)}return r}}

/* =====================================================================  THE LABYRINTH · scene  ===================================================================== */
function labQuest(){return{chapter:'ADVENTURE',title:'The Labyrinth',place:'Three rings and a sanctum',outro:'The Heart of the Labyrinth flares in your hands and every wall in the maze sinks an inch, as if the whole place had finally let out its breath.',steps:[
 {id:'thorn',type:'slay',tag:'thornwarden',text:'Defeat the Thornwarden in the Hedge Ring',hint:'It guards the Hedge Key in the furthest dead end'},
 {id:'hedge',type:'gate',tag:'hedge',text:'Open the Hedge Gate',hint:'Bring the Hedge Key to the gate'},
 {id:'vault',type:'destroy',tag:'vault',text:'Break into the Iron Ring’s cracked vault',hint:'Look for a wall with glowing seams: three hits break it'},
 {id:'ironkey',type:'collect',tag:'iron',text:'Take the Iron Key'},
 {id:'iron',type:'gate',tag:'iron',text:'Open the Iron Gate'},
 {id:'braziers',type:'light',tag:'braziers',text:'Light the three court braziers (0/3)',hint:'The Marble Gate opens on its own when all three burn'},
 {id:'sanctum',type:'reach',tag:'sanctum',text:'Enter the Sanctum'},
 {id:'unturning',type:'slay',tag:'unturning',text:'Defeat the Unturning'},
 {id:'heart',type:'claim',tag:'heart',text:'Claim the Heart of the Labyrinth'}]}}
function buildLab(seed,size,mods){const g=A.genLabyrinth(seed,size),objs=[],marks=[];
 for(const q of g.objs){if(MARK.has(q.k)){marks.push(q);continue}const d=Object.assign({},q.d);
  if(q.k==='ringgate')d.until=d.until?'braziers':d.key;if(q.k==='ringkey'){d.tag=d.key;d.text=d.name}if(q.k==='breakwall')d.hp=3;
  objs.push({id:q.id,k:'a_'+q.k,x:q.x,y:q.y||0,z:q.z,r:q.r||0,s:q.s||1,d,c:null})}
 const sz=g.spawn.z;objs.push(newObj('portalS',0,sz+6.5,{r:PI,d:{label:'RETURN TO HUB',target:'hub'}}));
 const W=Math.ceil(g.w/2)*2+8,Dp=Math.ceil(g.d/2)*2+12,n=g.maze.n,cell=g.maze.cell,c=(n-1)/2,band=objs.find(o=>o.k==='a_mzgrid').d.band;
 const sc=mkScene({id:LAB,name:'The Labyrinth',type:'dungeon',theme:'codex',mood:'night',ground:'dirt',w:W,d:Dp,tier:Math.max(1,Math.min(7,1+Math.floor((lvl()-1)/5))),gen:true,load:'all',
  spawn:{x:0,z:sz,r:PI},fog:mods.has('lightsout')?1.6:1,fx:{fireflies:1,dust:1,mist:mods.has('lightsout')?1:0,leaves:0,snow:0,ash:0},objs,quest:labQuest(),desc:'The Labyrinth · seed '+seed,
  adv:'lab',advMarks:marks,grid:objs.find(o=>o.k==='a_mzgrid').d,seed,size:n,ncmAdv:1});
 flatTerrain(sc,(x,z)=>{const i=Math.round(x/cell+c),j=Math.round(z/cell+c);const b=(i>=0&&j>=0&&i<n&&j<n)?+band[j*n+i]:4;return{h:0,p:b===3?2:b===2?1:b===1?0:b===0?3:1}});
 return sc}

/* ---------- start / leave ---------- */
O.startLab=function(o){o=o||{};const seed=(o.seed|0)>0?o.seed|0:1+Math.floor(Math.random()*99998),size=o.size||'standard',mods=new Set(o.mods||[]);
 const sc=buildLab(seed,size,mods);DB.scenes[LAB]=sc;if(!DB.order.includes(LAB))DB.order.push(LAB);delete PROG[LAB];
 AG={on:true,seed,sizeKey:size,mods,party:partyN(),gold:0,inv:{skey:0,draught:1,charge:0,torches:0},keys:new Set(),frag:0,duck:0,chests:0,deaths:0,t:0,bellT:mods.has('shifting')?30:90,bell:0,
  seen:new Uint8Array(sc.size*sc.size),mark:-1,flowT:0,spT:0,hudT:0,lastBand:undefined,finale:0,won:false,traps:[],doors:[],kills:0};
 const d=DATA().lab;d.runs=(d.runs|0)+1;save();closeP();try{ATLAS.close()}catch(e){}
 try{if(MODE!=='play')setMode('play')}catch(e){}
 if(S&&!transition)travel(LAB);else{loadScene(LAB,{})}};
O.leave=function(){closeP();if(S&&S.adv)travel('hub')};

/* ---------- begin / end hooks ---------- */
{const bp=beginPlay;beginPlay=function(){const r=bp.apply(this,arguments);try{if(S&&S.id===LAB&&S.adv==='lab')labBegin();else if(S&&S.id===GROVE)groveBegin();else hud(false)}catch(e){console.warn('[adv] begin',e)}return r}}
{const ep=endPlay;endPlay=function(){try{fishEnd(true);hud(false);mapShow(false);if(heroG&&heroG.userData.rig&&heroG.userData.rig.head&&AG.bigHead){heroG.userData.rig.head.scale.setScalar(1);AG.bigHead=0}}catch(e){}return ep.apply(this,arguments)}}
function labBegin(){if(!AG.on||AG.seed!==S.seed){/* a reload without a run (e.g. a saved tab): start a fresh run with the same seed */AG={on:true,seed:S.seed,sizeKey:'standard',mods:new Set(),party:partyN(),gold:0,inv:{skey:0,draught:1,charge:0,torches:0},keys:new Set(),frag:0,duck:0,chests:0,deaths:0,t:0,bellT:90,bell:0,seen:new Uint8Array(S.size*S.size),mark:-1,flowT:0,spT:0,hudT:0,finale:0,won:false,traps:[],doors:[],kills:0}}
 mzInit();AG.objs=[];AG.byId=new Map();for(const ob of S.objs){if(!/^a_/.test(ob.k))continue;const g=RT.inst.get(ob.id);if(!g)continue;const r={o:ob,g,k:ob.k.slice(2),u:1};AG.objs.push(r);AG.byId.set(ob.id,r)}
 for(const r of AG.objs){if(r.k==='shiftwall'){r.state=r.o.d.state|0;r.u=(r.state^AG.bell)?1:0;r.g.userData.setUp&&r.g.userData.setUp(r.u);if(!r.u)RT.hidden.add(r.o.id);else RT.hidden.delete(r.o.id)}
  if(r.k==='torch'||r.k==='brazier'){r.lit=!!r.o.d.lit;r.g.userData.lit&&r.g.userData.lit(r.lit)}if(r.k==='lighttrap'){r.ready=1;r.rc=0}if(r.k==='chest'&&PS.opened[r.o.id]){r.opened=1;try{r.g.userData.open&&r.g.userData.open(1)}catch(e){}}}
 buildCols();
 for(const a of ANCH)if(a.o.k==='a_breakwall'){a.cd=Infinity;if(!a.dead){a.hp=a.max=3}}
 /* spawners and the run's creatures */
 AG.sp=[];AG.lazy=[];for(const m of S.advMarks||[]){if(m.k==='spawner')AG.sp.push({x:m.x,z:m.z,kind:m.d.kind,count:m.d.count||1,rt:m.d.rt||25,tag:m.d.tag||'adv',elite:m.d.elite||'',name:m.d.name||'',once:!!m.d.once,alive:[],n:0,tm:0,ring:m.d.ring});
  else if(m.k==='hunter')AG.hunterAt={x:m.x,z:m.z};else if(m.k==='bossSpawn')AG.bossAt={x:m.x,z:m.z};else if(m.k==='runner'||m.k==='neutral')(AG.lazy=AG.lazy||[]).push({x:m.x,z:m.z,kind:m.k==='runner'?'a_gildrunner':'a_mossback',done:0})}
 for(const s of AG.sp){s.alive=[];s.tm=0;if(s.once&&PS.flags['slay:thornwarden'])s.n=1}
 AG.hunter=null;if(AG.hunterAt&&!PS.flags['reach:sanctum'])spawnHunter();
 if(PS.flags['reach:sanctum']&&!PS.flags['slay:unturning'])setTimeout(()=>{if(inLab())finale()},600);
 if(mod('bigheads')&&heroG&&heroG.userData.rig&&heroG.userData.rig.head){heroG.userData.rig.head.scale.setScalar(2.2);AG.bigHead=1}
 CY.pitch=Math.max(CY.pitch,.8);AG.flow=null;flow();updBraziers();hud(true);
 setTimeout(()=>{if(inLab())toast('<b>The Labyrinth</b> · seed '+AG.seed+' · '+S.size+'×'+S.size+(AG.party>1?' · party of '+AG.party:'')+(AG.mods.size?' · '+AG.mods.size+' modifier'+(AG.mods.size>1?'s':''):''),'obj')},3400)}
function spawnHunter(){const h=advSpawn('a_unturning',AG.hunterAt.x,AG.hunterAt.z,{tag:'hunter',noScale:1});if(!h)return;h.advInv=1;h.advAI=1;h.aggro=true;h.noDrop=true;AG.hunter=h}
/* every creature the run spawns goes through here: co-op health, elites and modifiers */
function advSpawn(kind,x,z,o){o=o||{};if(!EDEF[kind]||!CATI[kind])kind='mutant';const e=spawnEnemy(kind,x,z,o.tag||'adv',o.key||null);if(!e)return null;e.adv=1;
 if(!o.noScale){const cp=coop();e.hp=e.max=Math.round(e.max*cp.hp)}
 if(o.elite)elite(e,o.elite);if(o.name)e.bname=o.name;
 if(mod('turbo')){e.spd0*=1.25;e.spd=e.spd0}if(mod('bigheads')&&e.rig&&e.rig.head)e.rig.head.scale.multiplyScalar(2.2);return e}
function elite(e,af){const row=A.AFFIX.find(a=>a[0]===af);if(!row)return;e.affix=af;e.hp=e.max=Math.round(e.max*1.8);e.bname=row[1]+' '+(EDEF[e.kind]&&EDEF[e.kind].name||(CATI[e.kind]&&CATI[e.kind].name)||e.kind);
 try{const au=A.MK.eliteAura(row[2]),k=1/(e.g.scale.x||1);au.scale.setScalar(Math.max(.8,e.r*1.4)*k);if(au.userData.crown)au.userData.crown.position.y=(e.h+.35)/Math.max(.8,e.r*1.4);e.g.add(au);e.anims=H.collect(e.g)}catch(x){}
 if(af==='hasted'){e.spd0*=1.4;e.spd=e.spd0}if(af==='warded')e.advShield=e.max*.5}

/* ---------- enemies in the maze: flow-field steering, the stalker, runners and grazers ---------- */
const GH={ghost:1,x:0,y:0,z:0,hp:1,max:1,r:.4};
{const tf=thrallFor;thrallFor=function(e,dp){if(inLab()&&MZ&&!e.boss&&!e.advAI){const w=steer(e,false);if(w){GH.x=w[0];GH.z=w[1];GH.y=e.y;return GH}}return tf.apply(this,arguments)}}
{const ht=hurtThrall;hurtThrall=function(th){if(th&&th.ghost)return;return ht.apply(this,arguments)}}
AIX.advhunt=(e,dt,dxp,dzp,dp,D)=>{const hear=(mod('hunted')?20:14),sp=e.spd0*(mod('hunted')?1.3:1);let tx=null,tz=null,v=0;e.side=0;
 if(dp<hear&&!P.dead){const w=MZ?steer(e,true):null;if(w){tx=w[0];tz=w[1]}else if(!MZ||bandAt(...cellOf(P.x,P.z))!==0){tx=P.x;tz=P.z}v=sp}
 else{e.wt=(e.wt||0)-dt;if(!e.wp||e.wt<=0||Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)<=1){e.wt=4;e.wp=MZ?wanderCell(e):[e.home.x+(Math.random()-.5)*12,e.home.z+(Math.random()-.5)*12]}if(e.wp){tx=e.wp[0];tz=e.wp[1];v=sp*.6}}
 if(tx!==null&&Math.hypot(tx-e.x,tz-e.z)>.4)moveToward(e,tx,tz,v,dt);else v=0;
 if(dp<e.r+P.r+.9&&e.cd<=0&&!P.dead){e.cd=1.6;hurtPlayer(e.dmg,e.x,e.z,10);sparks.ring(e.x,e.y+.3,e.z,0xb9b4ff,22,6,.25,.5);if(e.rig.armR)e.rig.armR.rotation.x=-2}
 if(e.rig.armR&&e.rig.armR.rotation.x<-.2)e.rig.armR.rotation.x*=.9;
 e.stepT=(e.stepT||0)-dt;if(v>0&&e.stepT<=0){e.stepT=.55;const k=Math.max(0,1-dp/26);if(k>0){tone(55,.18,'sine',.05*k);if(k>.5)CY.shake=Math.max(CY.shake,.12*k)}}
 walkAnim(e,dt,v);return fin(e)};
AIX.advflee=(e,dt,dxp,dzp,dp,D)=>{e.life=(e.life||0)+dt;if(dp<11||e.st==='flee'){e.st='flee';const a=Math.atan2(-dxp,-dzp);moveToward(e,e.x+Math.sin(a)*3,e.z+Math.cos(a)*3,e.spd,dt);walkAnim(e,dt,e.spd);
  if(Math.random()<dt*4)sparks.emit(e.x,e.y+.6,e.z,0xffe080,1,1.5,.2,.4,2);if(e.life>22&&!e.dead){e.noDrop=true;e.gone=1;sparks.emit(e.x,e.y+1,e.z,0xffe080,24,6,.3,.7,-3);e.dead=true;e.deadT=.3;toast('💨 The Gilded Runner got away')}}else walkAnim(e,dt,0);return fin(e)};
AIX.advneutral=(e,dt,dxp,dzp,dp,D)=>{if(e.angry){if(dp>e.r+P.r+.7)moveToward(e,P.x,P.z,e.spd*1.3,dt);else{faceT(e,dt,8);if(e.cd<=0){e.cd=1.5;hurtPlayer(e.dmg,e.x,e.z,8)}}walkAnim(e,dt,e.spd)}
 else{e.wt=(e.wt||0)-dt;if(!e.wp||e.wt<=0){e.wt=5;e.wp=[e.x+(Math.random()-.5)*6,e.z+(Math.random()-.5)*6]}if(Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)>.6){moveToward(e,e.wp[0],e.wp[1],e.spd*.5,dt);walkAnim(e,dt,e.spd*.5)}else walkAnim(e,dt,0)}
 if(e.rig.legs)for(const l of e.rig.legs)l.rotation.x=Math.sin(e.t*6+(l.position.x>0?1:0))*.4;return fin(e)};
function wanderCell(e){const[i,j]=cellOf(e.x,e.z),n=MZ.n;const nb=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>inGrid(a,b)&&bandAt(a,b)>=1&&edgeOpen(i,j,a,b));let c=nb.filter(q=>!e.lastCell||q[0]!==e.lastCell[0]||q[1]!==e.lastCell[1]);if(!c.length)c=nb;if(!c.length)return null;const q=c[Math.floor(Math.random()*c.length)];e.lastCell=[i,j];return[cellX(q[0]),cellX(q[1])]}
/* damage rules: the stalker can't be hurt outside the Sanctum, ward shields, thorns, Pacifist, angry grazers */
{const he=hurtEnemy;hurtEnemy=function(e,dmg,dx,dz,kb,crit){try{if(e&&!e.dead&&e.adv){
  if(e.advInv){if(!e._imm||TIME-e._imm>.7){e._imm=TIME;dmgNum(e.x,e.y+e.h+.4,e.z,'UNTOUCHABLE','');sparks.emit(e.x,e.y+e.h*.6,e.z,0xffe6a0,8,4,.2,.4,-2)}return}
  if(mod('pacifist')&&!e.boss&&e.tag!=='thornwarden'){if(!e._pf||TIME-e._pf>.8){e._pf=TIME;dmgNum(e.x,e.y+e.h+.4,e.z,'PACIFIST','')}return}
  if(e.advShield>0&&dmg>0){const a=Math.min(e.advShield,dmg);e.advShield-=a;dmg-=a;sparks.emit(e.x,e.y+e.h*.6,e.z,0xffc35a,6,4,.2,.35,-2);if(e.advShield<=0)dmgNum(e.x,e.y+e.h+.6,e.z,'WARD BROKEN','crit')}
  if(e.kind==='a_mossback'&&!e.angry){e.angry=1;dmgNum(e.x,e.y+2.4,e.z,'!','crit')}
  if(e.affix==='thorned'&&dmg>0&&Math.hypot(P.x-e.x,P.z-e.z)<4.5&&!P.dead)hurtPlayer(Math.max(1,dmg*.2),e.x,e.z,1)}}catch(x){}
 return he.call(this,e,dmg,dx,dz,kb,crit)}}
{const hp=hurtPlayer;hurtPlayer=function(dmg,sx,sz,kb,unblock){if(inLab()&&!TGT){try{if(mod('glass')&&dmg>0)dmg=Math.max(dmg,P.max*.34*(100+(P.armor||0))/100);
  if(dmg>0&&sx!==undefined){let v=null,bd=3.5;for(const e of ENEM)if(!e.dead&&e.affix==='vampiric'){const d=Math.hypot(e.x-sx,e.z-sz);if(d<bd){bd=d;v=e}}if(v){v.hp=Math.min(v.max,v.hp+dmg*.5);sparks.emit(v.x,v.y+v.h*.6,v.z,0xd04a6a,8,3,.2,.4,2)}}}catch(x){}}
 return hp.apply(this,[dmg,sx,sz,kb,unblock])}}
{const ke=killEnemy;killEnemy=function(e){const was=!e||e.dead;const r=ke.apply(this,arguments);try{if(!was&&e.dead&&e.adv&&inLab())onKill(e)}catch(x){console.warn('[adv] kill',x)}return r}}
function onKill(e){AG.kills++;let g=e.boss?0:4+Math.floor(Math.random()*5);
 if(e.tag==='thornwarden'){AG.keys.add('hedge');PS.flags['slay:thornwarden']=1;g=40;toast('🗝 <b>The Hedge Key</b><br>The Thornwarden drops it as it falls.','done');tone(880,.3,'sine',.05,200);save();setTimeout(evalQuest,50)}
 if(e.kind==='a_unturning_boss'){PS.flags['slay:unturning']=1;g=150;save();setTimeout(evalQuest,50)}
 if(e.kind==='a_mimic')g=80;if(e.kind==='a_gildrunner'){g=90+Math.floor(Math.random()*40);toast('💰 You caught the Gilded Runner');ach('runner','Caught a Gilded Runner.')}
 if(e.affix){g+=25;if(e.affix==='volatile'){const x=e.x,z=e.z;telegraph(x,z,2.8,.9,()=>boomAt(x,z,2.8,22,0xff8a3a),0xff8a3a)}
  if(e.affix==='splitting'&&!e.split)for(let i=0;i<2;i++){const c=advSpawn(e.kind,e.x+(i?1:-1),e.z,{tag:'adv'});if(c){c.split=1;c.hp=c.max=Math.round(c.max*.45);c.g.scale.multiplyScalar(.7);c.sc=c.g.scale.x;c.aggro=true}}}
 if(g)gainGold(g,e.x,e.y+e.h,e.z)}
function gainGold(n,x,y,z){n=Math.round(n*(mod('golden')?2:1));AG.gold+=n;if(x!==undefined)dmgNum(x,y+.6,z,'+'+n+' gold','star');hudT()}

/* ---------- ring gates, breakable walls ---------- */
{const og=openGate;openGate=function(gt,instant){const was=gt&&gt.open;const r=og.apply(this,arguments);try{if(gt&&gt.o.k==='a_ringgate'&&!was){gt.t=1;gt.g.visible=true;gt.g.position.y=RT.terr.H(gt.o.x,gt.o.z)+gt.o.y;if(instant)gt.g.userData.open&&gt.g.userData.open(1);else AG.doors.push({g:gt.g,u:0});
   if(inLab()&&!instant){toast('🚪 <b>'+E(gt.o.d.name||'The gate')+'</b> opens','done');PS.cp={id:gt.o.id,x:gt.o.x,z:gt.o.z,y:0};save()}}}catch(x){}return r}}
{const ha=hurtAnchor;hurtAnchor=function(a,dmg){if(a&&a.o&&a.o.k==='a_breakwall'&&!a.dead){if(a._t&&TIME-a._t<.28)return;a._t=TIME;const hit=dmg>=1e8?a.hp:1;if(a.hp-hit>0){a.hp-=hit;a.flash=.15;try{a.g.userData.setHp&&a.g.userData.setHp(a.hp/a.max)}catch(x){}
   sparks.emit(a.o.x,1.6,a.o.z,0x4dffc3,14,5,.25,.5,-5);dmgNum(a.o.x,3.6,a.o.z,a.hp+' left','');tone(220,.12,'square',.05,-60);CY.shake=Math.max(CY.shake,.25);return}
  const r=ha.call(this,a,1e9);try{if(a.o.d.tag==='secret'){toast('🌿 A hidden garden behind the hedge…');ach('secret','Found the hidden garden in the Labyrinth.')}else toast('💥 The vault wall gives way','done')}catch(x){}return r}
 return ha.apply(this,arguments)}}

/* ---------- the bell ---------- */
function ringBell(){AG.bell^=1;tone(196,1.4,'sine',.07,-20);setTimeout(()=>tone(147,1.6,'sine',.05,-10),220);toast('🔔 <b>The bell rings.</b> The walls are moving.');CY.shake=Math.max(CY.shake,.3);
 for(const r of AG.objs)if(r.k==='shiftwall')sparks.emit(r.o.x,.4,r.o.z,0xe7924e,8,4,.2,.5,-3)}

/* ---------- the finale: the stalker follows you in and its heart opens ---------- */
function finale(){if(AG.finale)return;AG.finale=1;const h=AG.hunter,at=AG.bossAt||{x:0,z:-3};if(h&&!h.dead){h.noDrop=true;sparks.emit(h.x,h.y+2,h.z,0xffe6a0,40,8,.3,.8,-3);h.dead=true;h.deadT=.4}AG.hunter=null;
 const b=advSpawn('a_unturning_boss',at.x,at.z,{tag:'unturning',noScale:1});if(b){b.hp=b.max=Math.round(b.max*coop().hp*(1+.25*((S.tier||1)-1)));b.aggro=true}
 titleCard('THE UNTURNING','Its lantern heart opens','Now it can be hurt');tone(60,1.2,'sawtooth',.08,30);CY.shake=Math.max(CY.shake,.8)}

/* ---------- each frame ---------- */
function updBraziers(){const n=AG.objs?AG.objs.filter(r=>r.k==='brazier'&&r.lit).length:0;const s=S.quest&&S.quest.steps.find(s=>s.id==='braziers');if(s)s.text='Light the three court braziers ('+Math.min(3,n)+'/3)';if(n>=3&&!PS.flags['light:braziers']){PS.flags['light:braziers']=1;save();setTimeout(evalQuest,50)}try{renderTracker()}catch(e){}return n}
function revealAround(x,z,r){if(!MZ)return;const[i,j]=cellOf(x,z),n=MZ.n;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const q=[i+a,j+b];if(inGrid(...q)&&Math.hypot(a,b)<=r+.5)AG.seen[q[1]*n+q[0]]=1}}
function labTick(dt){AG.t+=dt;const n=MZ.n,[i,j]=cellOf(P.x,P.z);
 if(inGrid(i,j)){const rv=mod('lightsout')?0:1;for(let a=-rv-1;a<=rv+1;a++)for(let b=-rv-1;b<=rv+1;b++){const q=[i+a,j+b];if(inGrid(...q)&&Math.abs(a)+Math.abs(b)<=rv+1)AG.seen[q[1]*n+q[0]]=1}
  const bd=bandAt(i,j);if(bd<4&&AG.lastBand!==bd){if(AG.lastBand!==undefined&&bd<AG.lastBand){PS.cp={id:'ring'+bd,x:P.x,z:P.z,y:P.y};toast('<b>'+A.RING[['sanctum','marble','iron','hedge'][bd]].name+'</b><span class="sub">Checkpoint</span>','obj');save()}AG.lastBand=bd}
  if(bd===0&&!PS.flags['reach:sanctum']&&PS.flags['light:braziers']){PS.flags['reach:sanctum']=1;save();setTimeout(evalQuest,30);finale()}}
 AG.flowT-=dt;if(AG.flowT<=0){AG.flowT=.35;flow()}
 AG.bellT-=dt;if(AG.bellT<=0){ringBell();AG.bellT=mod('shifting')?30:90}
 const t=TIME;let reb=false;
 for(const r of AG.objs){const o=r.o,g=r.g;
  switch(r.k){
   case'shiftwall':{const tgt=(r.state^AG.bell)?1:0;if(Math.abs(r.u-tgt)>.001){r.u+=Math.sign(tgt-r.u)*Math.min(Math.abs(tgt-r.u),dt*.9);g.userData.setUp&&g.userData.setUp(r.u);const solid=r.u>.5;if(solid===RT.hidden.has(o.id)){if(solid)RT.hidden.delete(o.id);else RT.hidden.add(o.id);reb=true}}break}
   case'telepad':{const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<1.1&&P.grounded&&!P.dead){r.ch=(r.ch||0)+dt;if(r.ch>.7&&!(AG.tpcd>t)){const to=AG.objs.find(q=>q!==r&&q.k==='telepad'&&q.o.d.pair===o.d.pair);if(to){sparks.ring(P.x,P.y+.3,P.z,o.d.col,24,6,.25,.5);warp(to.o.x,to.o.z+.6);AG.tpcd=t+2;r.ch=0;sparks.ring(P.x,P.y+.3,P.z,o.d.col,24,6,.25,.5);tone(700,.3,'sine',.05,-400);ach('tp','Took a teleport pad.')}}}else r.ch=0;break}
   case'jumppad':{const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<1.1&&P.grounded&&!P.leap&&!P.dash&&!P.dead){const tx=o.d.tx,tz=o.d.tz,h=mod('feather')?9:6.5,vy=Math.sqrt(2*GRAV*h),T=2*vy/GRAV,dx=tx-P.x,dz=tz-P.z;
     P.vy=vy;P.grounded=false;P.leap={t:0,T,vx:dx/T,vz:dz/T,land:()=>{sparks.ring(P.x,P.y+.2,P.z,0x4de0ff,22,6,.25,.5)}};tone(300,.4,'triangle',.05,600);sparks.ring(o.x,.3,o.z,0x4de0ff,22,6,.25,.5)}break}
   case'spikes':{const per=o.d.period||3,ph=((t+(o.d.phase||0))%per)/per,up=ph>.72?1:ph>.6?(ph-.6)/.12*.25:0;g.userData.setUp&&g.userData.setUp(up);
     if(up>=1){if(Math.hypot(P.x-o.x,P.z-o.z)<1.35&&P.y<.6&&!(r.hitT>t)){r.hitT=t+.6;hurtPlayer(15,o.x,o.z,4)}for(const e of ENEM)if(!e.dead&&!e.fly&&!e.advInv&&!e.boss&&Math.hypot(e.x-o.x,e.z-o.z)<1.3){e.hp-=30*dt;e.flash=.1;if(e.hp<=0)killEnemy(e)}}break}
   case'blade':{const pv=g.userData.pivot;if(!pv)break;const a=pv.rotation.z,wx=o.x+Math.cos(o.r)*Math.sin(a)*2.7,wz=o.z-Math.sin(o.r)*Math.sin(a)*2.7,ly=4-Math.cos(a)*2.7;if(Math.hypot(P.x-wx,P.z-wz)<1.1&&P.y<ly&&!(r.hitT>t)){r.hitT=t+.7;hurtPlayer(18,wx,wz,9)}break}
   case'crusher':{const per=o.d.period||3.5,ph=((t+(o.d.phase||0))%per)/per;let y=3.6;if(ph>.55&&ph<.62)y=3.6-((ph-.55)/.07)*3;else if(ph>=.62&&ph<.72)y=.6;else if(ph>=.72)y=.6+((ph-.72)/.28)*3;g.userData.setY&&g.userData.setY(y);
     if(ph>.4&&ph<.55&&Math.random()<dt*10)sparks.ring(o.x,.2,o.z,0xff5a5a,10,3,.2,.3);if(y<1&&Math.hypot(P.x-o.x,P.z-o.z)<1.5&&P.y<1.5&&!(r.hitT>t)){r.hitT=t+.8;hurtPlayer(40,o.x,o.z,10)}break}
   case'lighttrap':{if(!r.ready){r.rc-=dt;if(r.rc<=0){r.ready=1;g.visible=true}}const h=AG.hunter;if(r.ready&&h&&!h.dead&&Math.hypot(h.x-o.x,h.z-o.z)<1.7){stunHunter(o.x,o.z);r.ready=0;r.rc=20;g.visible=false}break}
   case'plate':{const on=Math.hypot(P.x-o.x,P.z-o.z)<1||ENEM.some(e=>!e.dead&&Math.hypot(e.x-o.x,e.z-o.z)<1);g.userData.press&&g.userData.press(on?1:0);if(on&&!r.on)tone(400,.1,'square',.03);r.on=on;break}
   case'fragment':if(!r.taken&&Math.hypot(P.x-o.x,P.z-o.z)<1.5){r.taken=1;g.visible=false;AG.frag++;tone(990,.4,'sine',.05,-200);sparks.emit(o.x,1.4,o.z,0xffe6a0,24,6,.3,.7,-3);
     let pg=null;try{if(typeof NCM_LORE!=='undefined')pg=NCM_LORE.grantSet('labyrinth')}catch(x){}toast('📜 <b>Codex fragment</b> '+AG.frag+'/3'+(pg?'<span class="sub">Lore page: '+E(pg.title)+'</span>':''),'done');if(AG.frag>=3)ach('frags','Found every Codex fragment in one Labyrinth.')}break;
   case'duck':if(!r.taken&&Math.hypot(P.x-o.x,P.z-o.z)<1.5){r.taken=1;g.visible=false;AG.duck=1;toast('🦆 <b>Quack.</b> You found the rubber duck.');tone(700,.12,'square',.05,-300);setTimeout(()=>tone(650,.12,'square',.05,-300),140);ach('duck','Found a rubber duck in the Labyrinth.')}break;
   case'torch':if(!r.lit&&AG.inv.torches>0&&Math.hypot(P.x-o.x,P.z-o.z)<10){r.lit=1;AG.inv.torches--;g.userData.lit&&g.userData.lit(true);revealAround(o.x,o.z,2);tone(520,.15,'triangle',.03,200);hudT()}break;
  }}
 if(reb)buildCols();
 for(let k=AG.doors.length-1;k>=0;k--){const d=AG.doors[k];d.u=Math.min(1,d.u+dt*.8);d.g.userData.open&&d.g.userData.open(d.u);if(d.u>=1)AG.doors.splice(k,1)}
 for(let k=AG.traps.length-1;k>=0;k--){const tr=AG.traps[k];tr.t+=dt;const h=AG.hunter;if(h&&!h.dead&&Math.hypot(h.x-tr.x,h.z-tr.z)<1.8){stunHunter(tr.x,tr.z);tr.t=99}if(tr.t>10){tr.g.parent&&tr.g.parent.remove(tr.g);AG.traps.splice(k,1)}}
 /* spawners: keep their foes alive near you (more in co-op), a few at a time */
 AG.spT-=dt;if(AG.spT<=0){AG.spT=.3;const cp=coop(),alive=ENEM.filter(e=>!e.dead&&e.adv&&!e.boss&&!e.advAI).length;
  for(const s of AG.sp){const d=Math.hypot(P.x-s.x,P.z-s.z);s.alive=s.alive.filter(e=>!e.dead&&ENEM.includes(e));if(s.once){if(s.n>=1||d>30)continue}else if(d>34)continue;s.tm-=.3;
   const want=s.once?1:Math.max(1,Math.round(s.count*cp.sp));if(s.alive.length<want&&s.tm<=0&&(d>7||s.once)&&alive<16){const el=s.elite||(Math.random()<((.04+cp.el)*(mod('uprising')?3:1))?A.AFFIX[Math.floor(Math.random()*A.AFFIX.length)][0]:'');
    const e=advSpawn(s.kind,s.x+(Math.random()-.5)*2,s.z+(Math.random()-.5)*2,{tag:s.tag,elite:el,name:s.name,key:s.once?'thorn':null});if(e){s.alive.push(e);s.n++;if(s.once){e.hp=e.max=Math.round(e.max*2.2);e.agr=9;e.home={x:s.x,z:s.z}}}s.tm=s.rt}}
  for(const l of AG.lazy){if(l.done||Math.hypot(P.x-l.x,P.z-l.z)>32)continue;l.done=1;const e=advSpawn(l.kind,l.x,l.z,{tag:'adv',noScale:1});if(e&&l.kind==='a_mossback')e.advAI=1;if(e&&l.kind==='a_gildrunner')e.advAI=1}}
 AG.hudT-=dt;if(AG.hudT<=0){AG.hudT=.25;hudT();if(MAPON)drawMap()}}
function stunHunter(x,z){const h=AG.hunter;if(!h||h.dead)return;h.stun=4;sparks.emit(x,1.5,z,0xffe6a0,30,7,.3,.7,-3);sparks.ring(x,.3,z,0xffe6a0,30,8,.3,.6);dmgNum(h.x,h.y+h.h+.6,h.z,'STUNNED','crit');tone(900,.5,'sine',.06,-600);ach('stun','Stunned the Unturning with a light trap.')}
function warp(x,z){P.x=x;P.z=z;P.y=RT.terr.H(x,z)+.12;P.vx=P.vz=P.kx=P.kz=0;P.vy=0;P.safe={x,y:P.y,z};if(heroG)heroG.position.set(P.x,P.y,P.z)}
/* conveyors, Turbo and Featherfall act before the player moves */
{const uk=updKit2;updKit2=function(dt){const r=uk.apply(this,arguments);try{if(inLab()){let cx=0,cz=0;for(const q of AG.objs){if(q.k!=='conveyor')continue;const o=q.o,L2=(o.d.len||6)/2,lx=Math.cos(o.r)*(P.x-o.x)-Math.sin(o.r)*(P.z-o.z),lz=Math.sin(o.r)*(P.x-o.x)+Math.cos(o.r)*(P.z-o.z);
   if(Math.abs(lx)<1.1&&Math.abs(lz)<L2&&P.y<.4){const s=(o.d.spd||4.5)*(o.d.dir||1);cx+=Math.sin(o.r)*s;cz+=Math.cos(o.r)*s}}if((cx||cz)&&!P.dash){P.kx=cx;P.kz=cz}
  if(mod('turbo'))P.hasteT=Math.max(P.hasteT||0,.25);if(mod('feather')&&!P.grounded&&P.vy<0)P.vy+=GRAV*.45*dt}}catch(e){}return r}}
{const up=updatePlay;updatePlay=function(dt){const r=up.apply(this,arguments);try{if(inLab()&&MZ&&!window.__pause)labTick(dt);else if(inGrove()&&!window.__pause)groveTick(dt)}catch(e){console.warn('[adv] tick',e)}return r}}
{const mi=moveInput;moveInput=function(cb){if(FISH&&FISH.st)return cb(0,0,0);return mi.apply(this,arguments)}}
{const ua=useAbility;useAbility=function(){if(FISH&&FISH.st)return;return ua.apply(this,arguments)}}{const sa=startAttack;startAttack=function(){if(FISH&&FISH.st)return;return sa.apply(this,arguments)}}
{const dd=die;die=function(){const was=P.dead;const r=dd.apply(this,arguments);try{if(!was&&inLab()){AG.deaths++;hudT()}}catch(x){}return r}}
/* the objective marker only shows once a wayfinder, the Shrine of Sight or a map scroll has revealed it */
function nextTarget(){const s=S.quest&&S.quest.steps[PS.i];if(!s)return null;const f=k=>S.objs.find(k);
 switch(s.id){case'thorn':{const sp=AG.sp.find(q=>q.once);return sp?{x:sp.x,z:sp.z}:null}case'hedge':return f(o=>o.k==='a_ringgate'&&o.d.key==='hedge');case'vault':return f(o=>o.k==='a_breakwall'&&o.d.tag==='vault');
  case'ironkey':return f(o=>o.k==='a_ringkey');case'iron':return f(o=>o.k==='a_ringgate'&&o.d.key==='iron');case'braziers':{const b=AG.objs.find(r=>r.k==='brazier'&&!r.lit);return b?b.o:null}
  case'sanctum':return f(o=>o.k==='a_ringgate'&&o.d.until==='braziers');case'unturning':{const b=ENEM.find(e=>e.boss&&!e.dead);return b||AG.bossAt}default:return f(o=>o.k==='a_altar')}}
{const ot=objectiveTargets;objectiveTargets=function(){if(inLab()){if(AG.mark!==PS.i)return[];const t=nextTarget();return t?[{x:t.x,y:RT.terr.H(t.x,t.z),z:t.z}]:[]}return ot.apply(this,arguments)}}
function markNext(src){AG.mark=PS.i;const t=nextTarget();if(t){revealAround(t.x,t.z,1);toast(src+'<span class="sub">Your next objective is marked</span>','obj')}else toast(src+'<span class="sub">…but it is silent</span>');return t}

/* ---------- interaction ---------- */
const SHRB={haste:['Haste for 30 seconds',()=>{P.hasteT=Math.max(P.hasteT||0,30)}],might:['+50% damage for 30 seconds',()=>{buffDm(30)}],ward:['Warded: damage taken −70% for 20 seconds',()=>{P.wardT=Math.max(P.wardT||0,20);P.wardCol=0xffc35a}],
 renewal:['Restores 40% health over 8 seconds',()=>{P.hotT=8;P.hotV=P.max*.05}],sight:['Reveals the maze around you and marks your next objective',()=>{revealAround(P.x,P.z,4);markNext('👁 <b>Shrine of Sight</b>')}]};
{const si=storyInteract;storyInteract=function(cand){si.apply(this,arguments);try{if(inLab())labCand(cand);else if(inGrove())groveCand(cand)}catch(e){console.warn('[adv] cand',e)}}}
function labCand(cand){const step=S.quest.steps[PS.i];
 for(const r of AG.objs){const o=r.o;switch(r.k){
  case'ringgate':if(RT.hidden.has(o.id))break;if(o.d.until==='braziers'){const n=AG.objs.filter(q=>q.k==='brazier'&&q.lit).length;cand('adv',o,5,'<b>The Marble Gate</b> <i>light the three court braziers ('+n+'/3)</i>',()=>{})}
   else if(AG.keys.has(o.d.key)||PS.flags['collect:'+o.d.key])cand('adv',o,5,'Open <b>'+E(o.d.name)+'</b>',()=>{PS.flags['gate:'+o.d.key]=1;tone(200,1,'sine',.06,-60);save();evalQuest();if(!(step&&step.tag===o.d.key)){const gt=OB.gates.find(g=>g.o===o);if(gt)openGate(gt)}})
   else cand('adv',o,5,'<b>'+E(o.d.name)+'</b> <i>locked · needs the '+(o.d.key==='hedge'?'Hedge':'Iron')+' Key</i>',()=>{tone(150,.15,'square',.04)});break;
  case'chest':if(!r.opened)cand('adv',o,2.6,o.d.type==='sealed'?(AG.inv.skey?'Unlock the <b>sealed chest</b> <i>uses a small key</i>':'<b>Sealed chest</b> <i>needs a small key (Pell sells them)</i>'):'Open <b>chest</b>',()=>openChest(r));break;
  case'torch':if(!r.lit)cand('adv',o,2.4,'Light the <b>torch</b>',()=>{r.lit=1;r.g.userData.lit&&r.g.userData.lit(true);tone(520,.2,'triangle',.04,200);revealAround(o.x,o.z,2)});break;
  case'brazier':if(!r.lit)cand('adv',o,2.8,'Light the <b>court brazier</b>',()=>{r.lit=1;r.g.userData.lit&&r.g.userData.lit(true);tone(440,.4,'triangle',.05,220);sparks.emit(o.x,2.2,o.z,0xffc35a,22,6,.3,.7,-3);const n=updBraziers();toast('🔥 Court brazier '+Math.min(3,n)+'/3')});break;
  case'wayfinder':cand('adv',o,2.6,'Ask the <b>wayfinder</b>',()=>{const t=markNext('🗿 <b>The wayfinder points the way</b>');if(t&&r.g.userData.arm)r.g.userData.arm.rotation.y=Math.atan2(t.x-o.x,t.z-o.z)-o.r});break;
  case'shrine':if(!r.spent){const s=A.SHR[o.d.type]||A.SHR.haste,b=SHRB[o.d.type]||SHRB.haste;cand('adv',o,2.6,s.icon+' <b>'+E(s.name)+'</b> <i>'+b[0]+'</i>',()=>{r.spent=1;r.g.userData.spent&&r.g.userData.spent(true);b[1]();sparks.ring(P.x,P.y+.3,P.z,s.col,26,6,.3,.6);tone(780,.5,'sine',.05,-200);toast(s.icon+' <b>'+E(s.name)+'</b><br>'+b[0],'done');updateHud()})}break;
  case'merchant':cand('adv',o,3.2,'🛒 Trade with <b>Pell</b>',()=>shop());break;
  case'plaque':cand('adv',o,2.4,'Read the <b>plaque</b>',()=>{modal('THE BUILDER’S PLAQUE','<p class="adv-read">'+E(o.d.text)+'</p>');ach('plaque','Read the Builder’s plaque.')});break;
  case'altar':cand('adv',o,3.4,step&&step.id==='heart'?'Claim <b>the Heart of the Labyrinth</b>':'<b>The Heart of the Labyrinth</b> <i>sealed while the Unturning stands</i>',()=>{if(step&&step.id==='heart'){PS.flags['claim:heart']=1;save();evalQuest()}});break}}
 for(const e of ENEM)if(!e.dead&&e.kind==='a_mossback'&&!e.angry)cand('adv',e,2.8,'♥ Pet the <b>Mossback</b>',()=>{sparks.emit(e.x,2,e.z,0xff8ab0,10,3,.2,.5,2);dmgNum(e.x,e.y+2.4,e.z,'♥','heal');ach('pet','Petted a Mossback.')})}
function openChest(r){const o=r.o;if(o.d.type==='sealed'){if(!AG.inv.skey){tone(150,.15,'square',.04);return}AG.inv.skey--}r.opened=1;PS.opened[o.id]=1;PS.chests++;AG.chests++;
 if(o.d.type==='mimic'){r.g.visible=false;const e=advSpawn('a_mimic',o.x,o.z,{tag:'adv'});if(e){e.aggro=true;e.f=Math.atan2(P.x-o.x,P.z-o.z)}toast('🎁 <b>It’s a mimic!</b>','bad');tone(90,.5,'sawtooth',.06,40);ach('mimic','Opened a mimic.');save();return}
 try{r.g.userData.open&&r.g.userData.open(1)}catch(x){}gainGold(o.d.reward||40,o.x,1,o.z);sparks.emit(o.x,1,o.z,0xffc35a,16,5,.25,.6,-3);tone(660,.3,'triangle',.05,300);
 let extra='';if(Math.random()<.25){AG.inv.skey++;extra=' · and a <b>small key</b>'}else if(Math.random()<.3){AG.inv.draught=Math.min(3,AG.inv.draught+1);extra=' · and a <b>healing draught</b>'}
 try{if(typeof NCM_LORE!=='undefined'&&Math.random()<.18){const pg=NCM_LORE.grantSet('labyrinth');if(pg)extra+='<span class="sub">Lore page: '+E(pg.title)+'</span>'}}catch(x){}
 toast('🎁 Chest opened'+extra,'done');save()}
function drink(){if(!inLab())return;if(AG.inv.draught<=0){toast('No healing draughts left. Pell sells them.','bad');return}if(P.hp>=P.max)return;AG.inv.draught--;P.hp=Math.min(P.max,P.hp+P.max*.5);sparks.emit(P.x,P.y+1.2,P.z,0x4dffc3,16,4,.25,.6,2);dmgNum(P.x,P.y+2.3,P.z,'+'+Math.round(P.max*.5),'heal');updateHud();hudT()}
function dropCharge(){if(!inLab()||AG.inv.charge<=0){toast('No light charges. Pell sells them.','bad');return}AG.inv.charge--;const g=A.MK.lighttrap();g.position.set(P.x,RT.terr.H(P.x,P.z),P.z);RT.root.add(g);AG.traps.push({g,x:P.x,z:P.z,t:0});RT.anims.push(...H.collect(g));tone(800,.3,'sine',.05,-200);hudT()}
O.drink=drink;O.dropCharge=dropCharge;

/* =====================================================================  UI  ===================================================================== */
(function css(){const s=document.createElement('style');s.textContent=`
#advhud{position:fixed;z-index:24;top:182px;left:12px;display:none;flex-direction:column;align-items:stretch;gap:4px;width:200px;padding:8px 9px;border-radius:14px;border:1px solid rgba(255,201,74,.4);background:linear-gradient(180deg,rgba(20,26,62,.88),rgba(8,11,28,.9));font:600 12.5px var(--f);color:var(--tx);box-shadow:0 6px 24px rgba(0,0,0,.45)}
#advhud.on{display:flex}#advhud .t{font:700 12px var(--fs);letter-spacing:.16em;color:var(--go);text-align:center;margin-bottom:2px}#advhud .c{padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.06);white-space:nowrap}#advhud .r{display:grid;grid-template-columns:1fr 1fr;gap:4px}#advhud .c b{color:#fff}
#advhud button{border:1px solid var(--ln);background:rgba(255,255,255,.06);color:var(--tx);border-radius:9px;padding:4px 9px;font:700 12px var(--f);cursor:pointer}#advhud button:hover{border-color:var(--go);color:#fff}
#advhud .warn{color:#ffb0bf}html.mob #advhud{top:auto;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));width:auto;max-width:96vw;flex-direction:row;flex-wrap:wrap;justify-content:center;font-size:11px;padding:4px 6px;gap:4px}html.mob #advhud .r{display:contents}html.mob #advhud .hide-m{display:none}
#advmap{position:fixed;z-index:55;inset:0;display:none;align-items:center;justify-content:center;background:rgba(4,6,16,.6)}#advmap.on{display:flex}#advmap .box{border-radius:16px;border:1px solid rgba(255,201,74,.45);background:linear-gradient(180deg,rgba(20,26,62,.97),rgba(8,11,28,.98));padding:12px 14px;text-align:center;font-family:var(--f);color:var(--tx)}
#advmap canvas{width:min(520px,86vw,72vh);height:min(520px,86vw,72vh);border-radius:10px;background:#070a18;display:block}#advmap h4{margin:0 0 8px;font:700 13px var(--fs);letter-spacing:.2em;color:var(--go)}#advmap small{color:var(--mu)}
#advp .adv-read{font-size:15.5px;line-height:1.65;margin:4px 0 8px}#advp .adv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
#advp .adv-it{display:flex;gap:10px;align-items:center;text-align:left;padding:9px 11px;border-radius:11px;border:1px solid var(--ln);background:rgba(255,255,255,.04);color:var(--tx);font:600 13px var(--f);cursor:pointer}#advp .adv-it:hover{border-color:var(--go)}#advp .adv-it.on{border-color:var(--go);background:rgba(255,201,74,.12)}#advp .adv-it i{font-style:normal;font-size:20px}#advp .adv-it small{display:block;color:var(--mu);font-weight:500;font-size:11.5px;margin-top:2px}#advp .adv-it b.p{margin-left:auto;color:var(--go)}
#advp .adv-sec{font:700 11.5px var(--fs);letter-spacing:.2em;color:var(--go);margin:14px 0 8px}#advp .adv-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#advp .medal{padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.06);font-weight:700}#advp .medal.b{background:#7a5530}#advp .medal.s{background:#6a7398}#advp .medal.g{background:#ffc35a;color:#1a1206}
#advp input.seed{width:120px;padding:7px 10px;border-radius:9px;border:1px solid var(--ln);background:rgba(0,0,0,.35);color:#fff;font:600 13px var(--f)}
#complete .medals{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0}#complete .medals span{padding:5px 12px;border-radius:10px;background:rgba(255,255,255,.07);font-weight:700;opacity:.45}#complete .medals span.on{opacity:1}#complete .medals .b.on{background:#7a5530}#complete .medals .s.on{background:#6a7398}#complete .medals .g.on{background:#ffc35a;color:#1a1206}
#advfish{position:fixed;inset:0;z-index:30;pointer-events:none;display:none}#advfish.on{display:block}#advfish .cast{position:absolute;left:50%;bottom:170px;transform:translateX(-50%);width:260px;height:16px;border-radius:8px;background:rgba(5,8,20,.85);border:1px solid #4de0ff;overflow:hidden;display:none}#advfish .cast.on{display:block}#advfish .cast i{position:absolute;inset:0;background:linear-gradient(90deg,#4dffc3,#ffc35a,#ff5a5a);transform-origin:left;transform:scaleX(0)}
#advfish .reel{position:absolute;right:15%;top:50%;transform:translateY(-50%);width:48px;height:300px;border-radius:12px;background:rgba(5,8,20,.88);border:2px solid #4de0ff;display:none}#advfish .reel.on{display:block}#advfish .reel .zone{position:absolute;left:4px;right:4px;height:70px;border-radius:8px;background:rgba(77,255,195,.35);border:1px solid #4dffc3}#advfish .reel .fish{position:absolute;left:50%;width:26px;height:26px;margin-left:-13px;font-size:22px;line-height:26px;text-align:center}#advfish .reel .prog{position:absolute;right:-14px;bottom:0;width:8px;border-radius:4px;background:#4dffc3}
#advfish .tip{position:absolute;left:50%;bottom:200px;transform:translateX(-50%);padding:7px 14px;border-radius:10px;background:rgba(8,11,28,.88);border:1px solid var(--ln);font:600 13px var(--f);color:var(--tx);white-space:nowrap}
#advfish .hold{position:absolute;right:22px;bottom:150px;width:84px;height:84px;border-radius:50%;border:2px solid #4de0ff;background:rgba(77,224,255,.18);color:#fff;font:800 13px var(--f);pointer-events:auto;display:none;touch-action:none}html.mob #advfish .hold{display:block}
`;document.head.appendChild(s)})();
const hudEl=document.createElement('div');hudEl.id='advhud';document.body.appendChild(hudEl);
hudEl.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h;if(k==='map')mapShow(!MAPON);else if(k==='drink')drink();else if(k==='charge')dropCharge();else if(k==='leave')O.leave();else if(k==='bell'&&inLab())AG.bellT=0;else if(k==='stall')groveStall();else if(k==='journal')journal()});
function hud(on){hudEl.classList.toggle('on',!!on);if(on)hudT()}
function hudT(){if(!hudEl.classList.contains('on'))return;if(inGrove()){const a=DATA(),caught=Object.values(a.fish).reduce((x,y)=>x+(y|0),0);hudEl.innerHTML=`<span class="t">🌿 THE GROVE</span><span class="c">🐟 <b>${Object.keys(a.fish).length}</b>/${A.FISH.length} species · ${caught} caught</span><span class="c">🌱 ${growing()} of 6 plots growing</span><div class="r"><button data-h="journal">📖 Journal</button><button data-h="stall">🧺 Stall</button></div><button data-h="leave">⟵ Return to Hub</button>`;return}
 if(!AG.on)return;const keys=[...AG.keys,...(PS&&PS.flags['collect:iron']?['iron']:[])];
 hudEl.innerHTML=`<span class="t">🧭 THE LABYRINTH</span><div class="r"><span class="c" title="Time">⏱ <b>${mmss(AG.t)}</b></span><span class="c" title="Gold">💰 <b>${AG.gold}</b></span><span class="c" title="Codex fragments">📜 <b>${AG.frag}</b>/3</span><span class="c" title="The bell rings in">🔔 ${mmss(AG.bellT)}</span><span class="c hide-m" title="Small keys">🔑 ${AG.inv.skey}</span><span class="c hide-m" title="Torch bundle">🕯 ${AG.inv.torches}</span></div><span class="c" title="Ring keys">🗝 ${keys.length?keys.map(k=>k==='hedge'?'Hedge Key':'Iron Key').join(' · '):'no ring keys'}</span>${AG.deaths?`<span class="c warn">✖ ${AG.deaths} fall${AG.deaths>1?'s':''}</span>`:''}<div class="r"><button data-h="drink" title="Healing draught (Q)">🧪 ${AG.inv.draught} · Q</button><button data-h="charge" title="Light charge: a light trap at your feet">☀ ${AG.inv.charge}</button><button data-h="map" title="Labyrinth map (U)">🗺 Map · U</button><button data-h="leave">⟵ Leave</button></div>`}
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName)||e.repeat)return;if(typeof MODE!=='undefined'&&MODE!=='play')return;
 if(e.code==='KeyU'&&inLab()){mapShow(!MAPON);e.preventDefault()}else if(e.code==='KeyQ'&&inLab()){drink();e.preventDefault()}else if(e.code==='Escape'&&MAPON){mapShow(false)}});
/* the map */
let MAPON=false;const mapEl=document.createElement('div');mapEl.id='advmap';mapEl.innerHTML='<div class="box"><h4>THE LABYRINTH</h4><canvas width="520" height="520"></canvas><small>Cells you have seen · ◆ marked objective · U or tap to close</small></div>';document.body.appendChild(mapEl);mapEl.onclick=()=>mapShow(false);
function mapShow(on){MAPON=!!on&&inLab();mapEl.classList.toggle('on',MAPON);if(MAPON)drawMap()}
function drawMap(){const cv=mapEl.querySelector('canvas'),x=cv.getContext('2d'),n=MZ.n,W=cv.width,k=W/(n+2),o=k;x.fillStyle='#070a18';x.fillRect(0,0,W,W);const RC=['#5a4a2a','#d8d0c0','#8a5a3a','#2f5a33'];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!AG.seen[j*n+i])continue;x.fillStyle=RC[bandAt(i,j)]+'';x.globalAlpha=.42;x.fillRect(o+i*k,o+j*k,k,k);x.globalAlpha=1}
 x.strokeStyle='#e8e2d4';x.lineWidth=Math.max(1.5,k*.14);x.beginPath();const sn=(i,j)=>inGrid(i,j)&&AG.seen[j*n+i];
 for(let j=0;j<n;j++)for(let b=0;b<=n;b++)if(MZ.ex[j*(n+1)+b]==='1'&&(sn(b-1,j)||sn(b,j))){x.moveTo(o+b*k,o+j*k);x.lineTo(o+b*k,o+(j+1)*k)}
 for(let i=0;i<n;i++)for(let b=0;b<=n;b++)if(MZ.ez[i*(n+1)+b]==='1'&&(sn(i,b-1)||sn(i,b))){x.moveTo(o+i*k,o+b*k);x.lineTo(o+(i+1)*k,o+b*k)}x.stroke();
 const at=(wx,wz)=>[o+(wx/MZ.cell+MZ.c+.5)*k,o+(wz/MZ.cell+MZ.c+.5)*k];
 for(const r of AG.objs){const[i,j]=cellOf(r.o.x,r.o.z);if(!sn(i,j))continue;const[px,py]=at(r.o.x,r.o.z);
  if(r.k==='ringgate'&&!RT.hidden.has(r.o.id)){x.fillStyle=hexs(r.o.d.col||0xffc35a);x.fillRect(px-k*.4,py-k*.4,k*.8,k*.8)}else if(r.k==='shiftwall'&&!RT.hidden.has(r.o.id)){x.fillStyle='#e7924e';x.fillRect(px-k*.2,py-k*.2,k*.4,k*.4)}
  else if(r.k==='merchant'){x.fillStyle='#ffc35a';x.font=`${k*.8}px sans-serif`;x.fillText('🛒',px-k*.4,py+k*.3)}else if(r.k==='shrine'&&!r.spent){x.fillStyle=hexs(A.SHR[r.o.d.type].col);x.beginPath();x.arc(px,py,k*.25,0,TAU);x.fill()}
  else if((r.k==='torch'||r.k==='brazier')&&r.lit){x.fillStyle='#ffa040';x.beginPath();x.arc(px,py,k*.16,0,TAU);x.fill()}else if(r.k==='telepad'){x.strokeStyle=hexs(r.o.d.col);x.lineWidth=2;x.beginPath();x.arc(px,py,k*.28,0,TAU);x.stroke()}}
 if(AG.mark===PS.i){const t=nextTarget();if(t){const[px,py]=at(t.x,t.z);x.fillStyle='#ffe6a0';x.beginPath();x.moveTo(px,py-k*.45);x.lineTo(px+k*.35,py);x.lineTo(px,py+k*.45);x.lineTo(px-k*.35,py);x.fill()}}
 const[px,py]=at(P.x,P.z);x.save();x.translate(px,py);x.rotate(-P.face+PI);x.fillStyle='#4de0ff';x.beginPath();x.moveTo(0,-k*.45);x.lineTo(k*.3,k*.3);x.lineTo(-k*.3,k*.3);x.fill();x.restore()}
/* one panel for everything an adventure needs to say: setup, shop, plaque, garden, catches */
const U=NETUI;const PNL=U.mk('advp','🧭 ADVENTURE',true);if(U.panels&&!U.panels.includes('advp'))U.panels.push('advp');
U.onClose=U.onClose||{};U.onClose.advp=()=>{if(PNL._paused){window.__pause=PNL._prev;PNL._paused=false}PNL._on=null};
function modal(title,html,on){PNL.querySelector('.nh h3').textContent=title;PNL.querySelector('.nb').innerHTML=html;PNL._on=on||null;U.open('advp');if(!PNL._paused){PNL._prev=!!window.__pause;window.__pause=true;PNL._paused=true}try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
function closeP(){if(U.isOpen('advp'))U.close('advp')}
PNL.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b||b.classList.contains('x'))return;if(b.dataset.x==='close'){closeP();return}if(PNL._on)PNL._on(b.dataset.x,b,e)});
O.modal=modal;O.close=closeP;
/* Pell's shop */
function shop(){const pm=mod('golden')?2:1;const draw=()=>modal('🛒 PELL’S LABYRINTH STALL',`<p class="mu" style="margin:0 0 10px">“Lanterns, keys, little miracles. Gold only, no promises.” You have <b style="color:var(--go)">💰 ${AG.gold}</b>.</p><div class="adv-grid">${A.SHOP.map(s=>`<button class="adv-it" data-x="buy:${s[0]}" ${AG.gold<s[3]*pm?'disabled style="opacity:.45"':''}><i>${s[2]}</i><span><b>${E(s[1])}</b><small>${E(s[4])}</small></span><b class="p">${s[3]*pm}</b></button>`).join('')}</div><div class="adv-row" style="margin-top:12px"><button class="pb ghost" data-x="close">Leave the stall</button></div>`,(x)=>{if(!x.startsWith('buy:'))return;const id=x.slice(4),s=A.SHOP.find(q=>q[0]===id);if(!s||AG.gold<s[3]*pm)return;
  if(id==='draught'&&AG.inv.draught>=3){toast('You can only carry 3 draughts.','bad');return}AG.gold-=s[3]*pm;if(id==='skey')AG.inv.skey++;else if(id==='draught')AG.inv.draught++;else if(id==='charge')AG.inv.charge++;else if(id==='torches')AG.inv.torches+=3;
  else if(id==='scroll'){const[i,j]=cellOf(P.x,P.z),bd=bandAt(i,j);for(let q=0;q<MZ.n*MZ.n;q++)if(+MZ.band[q]===bd||+MZ.band[q]===Math.max(0,bd-1))AG.seen[q]=1;markNext('🗺 <b>Map scroll</b>')}
  tone(660,.15,'triangle',.04,200);hudT();draw()});draw()}
/* the setup screen (from the Atlas) */
const SZ=[['quick','Quick','15×15 · about 10 minutes'],['standard','Standard','21×21 · about 20 minutes'],['grand','Grand','25×25 · 30 minutes or more']];
let SET={size:'standard',mods:new Set(),seed:''};
O.openLab=function(){try{ATLAS.close()}catch(e){}const d=DATA().lab,best=d.bestS?100000-d.bestS:0;const draw=()=>{const m=[...SET.mods].reduce((a,k)=>a*(A.MODS.find(q=>q[0]===k)||[,,,,1])[4],1),n=partyN(),cp=A.COOP[Math.min(n,4)-1];
 modal('🧭 THE LABYRINTH',`<p class="adv-read" style="font-size:14px">Three walled rings and a sanctum. Every run is a new maze from its seed. The bell moves the walls, the Thornwarden keeps the Hedge Key, and something with a lantern for a heart walks the halls.</p>
 <div class="adv-row"><span class="medal b">🥉 ${d.b|0}</span><span class="medal s">🥈 ${d.s|0}</span><span class="medal g">🥇 ${d.g|0}</span><span class="mu">· ${d.clears|0} clear${(d.clears|0)===1?'':'s'} of ${d.runs|0} run${(d.runs|0)===1?'':'s'}${best?' · best '+mmss(best):''}</span></div>
 <div class="adv-sec">SIZE</div><div class="adv-grid">${SZ.map(s=>`<button class="adv-it ${SET.size===s[0]?'on':''}" data-x="size:${s[0]}"><i>🌀</i><span><b>${s[1]}</b><small>${s[2]}</small></span></button>`).join('')}</div>
 <div class="adv-sec">MODIFIERS · REWARDS ×${m.toFixed(2)}</div><div class="adv-grid">${A.MODS.map(q=>`<button class="adv-it ${SET.mods.has(q[0])?'on':''}" data-x="mod:${q[0]}"><i>${q[2]}</i><span><b>${E(q[1])}</b><small>${E(MODTXT[q[0]]||q[3])}</small></span>${q[4]>1?`<b class="p">×${q[4]}</b>`:''}</button>`).join('')}</div>
 <div class="adv-sec">PARTY</div><p class="mu" style="margin:0">${n>1?`Party of ${n}: foes have ×${(cp[1]+Math.max(0,n-4)*.3).toFixed(2)} health and spawners keep ×${(cp[2]+Math.max(0,n-4)*.25).toFixed(2)} as many alive. Each member plays their own copy of the seed: share it and race.`:'Solo. In a Multiplayer party, the Labyrinth scales foes to the party size; share a seed to run the same maze.'}</p>
 <div class="adv-row" style="margin-top:14px"><input class="seed" id="adv-seed" placeholder="Random seed" value="${E(SET.seed)}" maxlength="6" inputmode="numeric"><button class="pb" data-x="go">▶ Enter the Labyrinth</button><button class="pb ghost" data-x="close">Not now</button></div>`,(x)=>{
  const si=PNL.querySelector('#adv-seed');if(si)SET.seed=si.value.replace(/\D/g,'');if(x.startsWith('size:')){SET.size=x.slice(5);draw()}else if(x.startsWith('mod:')){const k=x.slice(4);if(SET.mods.has(k))SET.mods.delete(k);else SET.mods.add(k);draw()}
  else if(x==='go'){O.startLab({seed:+SET.seed||0,size:SET.size,mods:[...SET.mods]})}})};draw()};
const MODTXT={lightsout:'Thicker fog, and you map less of the maze around you.',hunted:'The Unturning moves 30% faster and hears you from further away.',glass:'You fall in three hits, however much health you have.',pacifist:'Your hits only hurt bosses, the Thornwarden and walls.',turbo:'You are always hasted and every foe is 25% faster.',feather:'Low gravity: jumps float and jump pads fling you higher.',golden:'Double gold, double prices.',bigheads:'Everyone’s head is much bigger. Purely for fun.'};
/* the run's end */
{const fc=finishChapter;finishChapter=function(){if(S&&S.id===LAB&&AG.on)return labVictory();return fc.apply(this,arguments)}}
function labVictory(){if(AG.won)return;AG.won=true;const el=$('complete'),mins=AG.t/60,mult=rewardMult(),silver=AG.frag>=3,gold=AG.deaths===0&&mins<18;const d=DATA().lab;
 d.clears=(d.clears|0)+1;d.b=(d.b|0)+1;if(silver)d.s=(d.s|0)+1;if(gold)d.g=(d.g|0)+1;const bs=100000-Math.round(AG.t);if(bs>(d.bestS|0))d.bestS=bs;const first=(d.clears|0)===1;
 const T=S.tier||1,xp=Math.round((260+70*T)*mult*(first?1.5:1)),st=Math.round((60+AG.gold*.5+(silver?40:0)+(gold?80:0))*mult);
 if(!PROG._cleared||typeof PROG._cleared!=='object')PROG._cleared={};PROG._cleared[LAB]=1;
 el.innerHTML=`<div class="cc"><div class="ck">ADVENTURE · CLEARED</div><div class="ct">The Labyrinth</div><div class="rune"></div><p>${E(S.quest.outro)}</p>
 <div class="stats"><div><b>${mmss(AG.t)}</b><span>Time</span></div><div><b>${PS.kills}</b><span>Foes slain</span></div><div><b>${AG.chests}</b><span>Chests</span></div><div><b>${AG.deaths}</b><span>Falls</span></div></div>
 <div class="medals"><span class="b on">🥉 Bronze · cleared</span><span class="s ${silver?'on':''}">🥈 Silver · fragments ${AG.frag}/3</span><span class="g ${gold?'on':''}">🥇 Gold · under 18:00, no falls</span></div>
 <div class="rwrow"><span class="r1">+${xp} XP</span><span class="r2">✦ +${st}</span>${first?'<span class="r3">FIRST CLEAR</span>':''}${mult>1?`<span class="r3">MODIFIERS ×${mult.toFixed(2)}</span>`:''}</div><div class="rwnext">Seed <b>${AG.seed}</b> · ${S.size}×${S.size}${AG.duck?' · 🦆':''} · 💰 ${AG.gold} gold banked as stars</div>
 <div class="btns"><button id="cb-again" class="pb">New maze ▶</button><button id="cb-same" class="pb ghost">Same seed</button><button id="cb-hub" class="pb ghost">Return to Hub</button><button id="cb-stay" class="pb ghost">Keep exploring</button></div></div>`;el.classList.add('on');
 tone(523,.6,'sine',.06);setTimeout(()=>tone(659,.6,'sine',.06),180);setTimeout(()=>tone(784,1,'sine',.06),360);
 try{giveXP(xp,P.x,P.y+1,P.z)}catch(e){}try{starGain(st,P.x,P.y+1,P.z)}catch(e){}ach('labyrinth','Cleared the Labyrinth.');if(gold)ach('labgold','Earned a gold medal in the Labyrinth.');save();
 const again=(same)=>{el.classList.remove('on');O.startLab({seed:same?AG.seed:0,size:AG.sizeKey,mods:[...AG.mods]})};
 $('cb-again').onclick=()=>again(false);$('cb-same').onclick=()=>again(true);$('cb-hub').onclick=()=>{el.classList.remove('on');travel('hub')};$('cb-stay').onclick=()=>el.classList.remove('on')}

/* =====================================================================  THE GROVE  ===================================================================== */
function buildGrove(){const g=A.genGrove(),objs=[];for(const q of g.objs)objs.push({id:q.id,k:'a_'+q.k,x:q.x,y:q.y||0,z:q.z,r:q.r||0,s:q.s||1,d:Object.assign({},q.d),c:null});
 objs.push(newObj('portalS',0,22,{r:PI,d:{label:'RETURN TO HUB',target:'hub'}}));
 const sc=mkScene({id:GROVE,name:'The Grove',type:'dungeon',theme:'jade',mood:'day',ground:'grass',w:60,d:60,tier:1,gen:true,load:'all',spawn:{x:0,z:14,r:PI},fog:.5,fx:{fireflies:1,dust:0,mist:0,leaves:1,snow:0,ash:0},objs,quest:null,desc:'The Grove',adv:'grove',ncmAdv:1});
 flatTerrain(sc,(x,z)=>({h:0,p:Math.hypot(x,z+8)<10.5?1:(Math.abs(x+8)<6&&z>5&&z<13)?2:0}));return sc}
O.startGrove=function(){try{ATLAS.close()}catch(e){}const sc=buildGrove();DB.scenes[GROVE]=sc;if(!DB.order.includes(GROVE))DB.order.push(GROVE);closeP();try{ATLAS.close()}catch(e){}try{if(MODE!=='play')setMode('play')}catch(e){}if(S&&!transition)travel(GROVE);else loadScene(GROVE,{})};
const GV={};
function groveBegin(){GV.objs=[];for(const ob of S.objs){const g=RT.inst.get(ob.id);if(!g)continue;const k=ob.k.replace(/^a_/,'');GV.objs.push({o:ob,g,k})}GV.plots=GV.objs.filter(r=>r.k==='plot');GV.plots.forEach((r,i)=>r.idx=i);GV.pond=GV.objs.find(r=>r.k==='pond');GV.dock=GV.objs.find(r=>r.k==='dock');
 for(const r of GV.plots){r.vis=null;updPlot(r)}hud(true);titleCard('ADVENTURE','The Grove','Fish from the dock · tend the garden');DATA().grove.visits=(DATA().grove.visits|0)+1;save()}
/* plots: real time, kept in PROG._adv.grove.p[i] with counters that only ever grow (so cloud merges are safe) */
const now=()=>Date.now();
function plotRec(i){const g=DATA().grove;g.p=g.p||{};return g.p[i]||(g.p[i]={n:0,h:0,crop:'',t0:0,wc:0,w0:0,wt:0})}
function plotState(r){const p=plotRec(r.idx);if(!p.n||p.h>=p.n||!p.crop)return{stage:-1,p};const C=A.CROPS.find(c=>c[0]===p.crop)||A.CROPS[0],third=C[4]*1000/3,w=p.wc-p.w0,el=Math.min(third,now()-p.wt);
 let stage=Math.min(3,(w-1)+(el>=third?1:0));const wet=el<third;const frac=Math.min(1,((w-1)*third+el)/(third*3));return{stage,wet,p,C,frac,ripe:stage>=3}}
function updPlot(r){const s=plotState(r),key=s.stage+'_'+s.wet+'_'+(s.p&&s.p.crop);if(r.vis!==key){r.vis=key;try{r.g.userData.setCrop(s.stage<0?null:s.p.crop,Math.max(0,s.stage),s.wet)}catch(e){}}}
const growing=()=>GV.plots?GV.plots.filter(r=>plotState(r).stage>=0).length:0;
function garden(r){const s=plotState(r);let body='';
 if(s.stage<0)body=`<p class="mu" style="margin:0 0 10px">An empty plot. Seeds are free; Pell buys what you grow.</p><div class="adv-grid">${A.CROPS.map(c=>`<button class="adv-it" data-x="plant:${c[0]}"><i style="color:${hexs(c[2])}">●</i><span><b>${E(c[1])}</b><small>${E(c[3])}</small></span><b class="p">${Math.round(c[4]/60)} min</b></button>`).join('')}</div>`;
 else if(s.ripe)body=`<p class="adv-read">${E(s.C[1])} is ripe.</p><button class="pb" data-x="harvest">🧺 Harvest</button>`;
 else body=`<p class="adv-read">${E(s.C[1])} · stage ${s.stage+1} of 3 · ${Math.round(s.frac*100)}% grown.<br>${s.wet?'The soil is wet: it is growing, even while you are away.':'<b>The soil is dry.</b> Water it to grow the next stage.'}</p><button class="pb" data-x="water" ${s.wet?'disabled':''}>💧 Water</button>`;
 modal('🌱 GARDEN PLOT '+(r.idx+1),body+'<div class="adv-row" style="margin-top:12px"><button class="pb ghost" data-x="close">Close</button></div>',x=>{const p=plotRec(r.idx);
  if(x.startsWith('plant:')){p.n=(p.n|0)+1;p.crop=x.slice(6);p.t0=now();p.wc=(p.wc|0)+1;p.w0=p.wc-1;p.wt=now();sparks.emit(r.o.x,.6,r.o.z,0x4dffc3,12,3,.2,.5,2);tone(500,.2,'triangle',.04);toast('🌱 Planted and watered.','done')}
  else if(x==='water'){p.wc=(p.wc|0)+1;p.wt=now();sparks.emit(r.o.x,.8,r.o.z,0x4de0ff,14,3,.2,.5,2);tone(700,.25,'sine',.03,-300)}
  else if(x==='harvest'){const b=DATA().bag;b[p.crop]=(b[p.crop]|0)+9;p.h=p.n;const C=A.CROPS.find(c=>c[0]===p.crop);sparks.emit(r.o.x,1,r.o.z,C?C[2]:0x4dffc3,20,5,.25,.6,-3);toast('🧺 +9 '+E(C?C[1]:p.crop),'done');ach('harvest','Harvested your first crop in the Grove.');try{if(typeof NCM_LORE!=='undefined'&&Math.random()<.5)NCM_LORE.grantSet('grove')}catch(x){}}
  save();r.vis=null;updPlot(r);hudT();closeP()})}
const CROPV={jade:4,ember:6,moon:9,sun:5,bell:8,gild:18};
function groveStall(){const a=DATA(),have=k=>Math.max(0,(a.bag[k]|0)-(a.sold[k]|0));const rows=A.CROPS.filter(c=>have(c[0])>0),tot=rows.reduce((s,c)=>s+have(c[0])*(CROPV[c[0]]||4),0);
 modal('🧺 PELL’S GROVE STALL',`<p class="mu" style="margin:0 0 10px">“Seeds are on the house. I’ll buy anything you grow.”</p>${rows.length?rows.map(c=>`<div class="li"><span style="color:${hexs(c[2])}">●</span><b>${E(c[1])}</b><span class="mu">×${have(c[0])}</span><span style="margin-left:auto">✦ ${have(c[0])*(CROPV[c[0]]||4)}</span></div>`).join(''):'<p class="mu">Nothing to sell yet. Plant something in the garden.</p>'}
 <div class="adv-row" style="margin-top:12px"><button class="pb" data-x="sell" ${tot?'':'disabled'}>Sell all · ✦ ${tot}</button><button class="pb ghost" data-x="close">Leave</button></div>`,x=>{if(x!=='sell')return;for(const c of rows)a.sold[c[0]]=(a.sold[c[0]]|0)+have(c[0]);save();closeP();try{starGain(tot,P.x,P.y+1,P.z)}catch(e){}hudT()})}
function journal(){const a=DATA();modal('📖 FISH JOURNAL',`<p class="mu" style="margin:0 0 10px">${Object.keys(a.fish).length}/${A.FISH.length} species. Rarer fish bite at their own times of day.</p>${A.FISH.map(f=>{const n=a.fish[f[0]]|0;return`<div class="li"><span style="color:${hexs(f[2])}">${n?'🐟':'?'}</span><b>${n?E(f[1]):'???'}</b><span class="mu">${f[3]} · ${E(f[5])}</span><span style="margin-left:auto">${n?'×'+n:''}</span></div>${n?`<p class="mu" style="margin:-2px 0 8px 32px;font-size:12px">${E(f[6])}</p>`:''}`}).join('')}<div class="adv-row" style="margin-top:12px"><button class="pb ghost" data-x="close">Close</button></div>`)}
function groveCand(cand){if(FISH.st)return;for(const r of GV.plots||[])cand('adv',r.o,2.2,'🌱 Tend <b>garden plot '+(r.idx+1)+'</b>',()=>garden(r));
 for(const r of GV.objs||[]){if(r.k==='merchant')cand('adv',r.o,3,'🧺 <b>Pell’s stall</b> <i>sell your harvest</i>',groveStall);if(r.k==='duck'&&r.g.visible)cand('adv',r.o,1.8,'Pick up the <b>rubber duck</b>',()=>{r.g.visible=false;tone(700,.12,'square',.05,-300);ach('gduck','Found the Grove’s rubber duck.')})}
 if(GV.pond){const pd=GV.pond.o,pr=pd.d.r||9,dp=Math.hypot(P.x-pd.x,P.z-pd.z),dk=GV.dock&&Math.abs(P.x-GV.dock.o.x)<1.3&&P.z<GV.dock.o.z-1.5&&P.z>GV.dock.o.z-7;
  if(dk||(dp<pr+2.4&&dp>pr-.6))cand('adv',{x:P.x,z:P.z},1,'🎣 <b>Fish</b> <i>hold to cast</i>',fishStart)}}
function groveTick(dt){if(GV.plots){GV.pt=(GV.pt||0)-dt;if(GV.pt<=0){GV.pt=1;for(const r of GV.plots)updPlot(r)}}if(FISH.st)fishTick(dt)}
/* fishing: hold to charge the cast, wait for the dip, then keep the fish inside the green */
const FISH={};const fx=document.createElement('div');fx.id='advfish';fx.innerHTML='<div class="cast"><i></i></div><div class="reel"><div class="zone"></div><div class="fish">🐟</div><div class="prog"></div></div><div class="tip"></div><button class="hold">HOLD</button>';document.body.appendChild(fx);
let HOLD=false;const hb=fx.querySelector('.hold');for(const ev of['pointerdown','touchstart'])hb.addEventListener(ev,e=>{HOLD=true;e.preventDefault()});for(const ev of['pointerup','pointercancel','touchend','pointerleave'])hb.addEventListener(ev,()=>{HOLD=false});
const held=()=>HOLD||!!K.KeyE;
function tip(t){fx.querySelector('.tip').textContent=t}
function fishStart(){if(FISH.st)return;const pd=GV.pond.o;Object.assign(FISH,{st:'charge',pow:0,t:0,arm:.25,prev:true});P.face=Math.atan2(pd.x-P.x,pd.z-P.z);fx.classList.add('on');fx.querySelector('.cast').classList.add('on');tip('Hold E (or the button) to charge your cast · let go to cast');HOLD=false}
function fishEnd(quiet){if(FISH.bob&&FISH.bob.parent)FISH.bob.parent.remove(FISH.bob);if(FISH.rod&&FISH.rod.parent)FISH.rod.parent.remove(FISH.rod);for(const k in FISH)delete FISH[k];fx.classList.remove('on');fx.querySelector('.cast').classList.remove('on');fx.querySelector('.reel').classList.remove('on');HOLD=false;if(!quiet)hudT()}
function pickFish(){const w={common:50,uncommon:26,rare:14,epic:7,legendary:2.5},L=A.FISH,h=new Date().getHours(),night=h<6||h>=20;let s=0;const wt=f=>w[f[3]]*(/Night/.test(f[5])&&!night?.35:1)*(/Morning/.test(f[5])&&!(h>=5&&h<11)?.4:1)*(/Day/.test(f[5])&&night?.4:1);for(const f of L)s+=wt(f);let r=Math.random()*s;for(const f of L){r-=wt(f);if(r<=0)return f}return L[0]}
function fishTick(dt){const F=FISH,h=held(),press=h&&!F.prev;F.prev=h;F.t+=dt;F.arm-=dt;
 if(!F.rod&&heroG){try{const R=heroG.userData.rig,hand=R&&(R.handR||R.armR);if(hand){F.rod=A.MK.rod();hand.add(F.rod);F.rod.rotation.x=-.6}}catch(e){}}
 if(F.st==='charge'){if(h&&F.arm<=0){F.pow=Math.min(1,F.pow+dt*.9);fx.querySelector('.cast i').style.transform='scaleX('+F.pow+')'}else if(F.pow>.05){fx.querySelector('.cast').classList.remove('on');const d=3+F.pow*6.5,x=P.x+Math.sin(P.face)*d,z=P.z+Math.cos(P.face)*d;
   F.bob=A.MK.bobber();F.bob.position.set(x,RT.terr.H(x,z)+.05,z);RT.root.add(F.bob);F.bx=x;F.bz=z;sparks.ring(x,.1,z,0xe8fbff,14,3,.2,.4);tone(300,.2,'sine',.03,-100);F.st='wait';F.t=0;F.bite=2+Math.random()*5;tip('Wait for the bobber to dip…')}else if(F.t>8)fishEnd()}
 else if(F.st==='wait'){F.bob.position.y=.05+Math.sin(TIME*2.2)*.03;if(F.t>F.bite){F.st='bite';F.t=0;sparks.ring(F.bx,.1,F.bz,0xe8fbff,18,4,.2,.4);tone(500,.15,'square',.04);dmgNum(F.bx,1.2,F.bz,'!','crit');tip('NOW! Press E')}else if(press&&F.t>.4){toast('Too early. Wait for the dip.');fishEnd()}}
 else if(F.st==='bite'){F.bob.position.y=-.12+Math.sin(TIME*20)*.05;if(press){F.st='reel';F.t=0;F.fy=.5;F.fv=0;F.zy=.4;F.zv=0;F.prog=.3;F.fish=pickFish();fx.querySelector('.reel').classList.add('on');tip('Hold to lift the green bar · keep the fish inside it')}else if(F.t>1.1){toast('It got away. Wait for the dip, then press quickly.');fishEnd()}}
 else if(F.st==='reel'){const rar={common:1,uncommon:1.4,rare:1.8,epic:2.3,legendary:2.8}[F.fish[3]];F.fv+=(Math.random()-.5)*dt*22*rar;F.fv*=Math.pow(.25,dt);F.fy=clamp(F.fy+F.fv*dt,0,1);if(F.fy<=0||F.fy>=1)F.fv*=-.6;
  F.zv+=(h?2.6:-2.2)*dt;F.zv*=Math.pow(.3,dt);F.zy=clamp(F.zy+F.zv*dt,0,1-.233);if(F.zy<=0||F.zy>=1-.233)F.zv=0;const inZ=F.fy>=F.zy&&F.fy<=F.zy+.233;F.prog=clamp(F.prog+(inZ?.32:-.24)/rar*dt*1.6,0,1);
  const rl=fx.querySelector('.reel');rl.querySelector('.zone').style.bottom=(F.zy*100)+'%';rl.querySelector('.fish').style.bottom='calc('+(F.fy*100)+'% - 13px)';rl.querySelector('.prog').style.height=(F.prog*100)+'%';F.bob.position.y=-.1+Math.sin(TIME*14)*.06;
  if(F.prog>=1){const f=F.fish,a=DATA();a.fish[f[0]]=(a.fish[f[0]]|0)+1;const st={common:2,uncommon:4,rare:8,epic:15,legendary:40}[f[3]];sparks.emit(F.bx,.6,F.bz,f[2],20,5,.25,.6,-3);tone(660,.3,'triangle',.05,300);save();
   if((a.fish[f[0]]|0)===1)try{if(typeof NCM_LORE!=='undefined')NCM_LORE.grantSet('grove')}catch(x){}if(f[3]==='legendary')ach('levi','Caught a Codex Leviathan fry.');if(Object.keys(a.fish).length>=A.FISH.length)ach('allfish','Caught every kind of fish in the Grove.');fishEnd();try{starGain(st,P.x,P.y+1,P.z)}catch(e){}
   modal('🐟 '+f[1].toUpperCase(),`<p class="adv-read"><b style="color:${hexs(f[2])}">${E(f[1])}</b> · ${f[3]} · ${E(f[5])}</p><p class="mu">${E(f[6])}</p><p>You have caught ${a.fish[f[0]]}. Journal: ${Object.keys(a.fish).length}/${A.FISH.length} species. Pell paid ✦ ${st}.</p><div class="adv-row"><button class="pb" data-x="close">Keep fishing</button></div>`)}
  else if(F.prog<=0){toast('The line went slack. It got away.');fishEnd()}}}

/* =====================================================================  ATLAS ENTRIES  ===================================================================== */
O.dbg={FISH,GV,get MZ(){return MZ}};
O.list=()=>A.ADVENTURES.map(a=>{const d=DATA();return Object.assign({},a,{stats:a.id==='adv-labyrinth'?d.lab:a.id==='adv-grove'?d.grove:null})});
O.play=function(id){if(id==='adv-labyrinth')return O.openLab();if(id==='adv-grove')return O.startGrove();if(id==='ncm-towers'&&typeof NCM_TOWERS!=='undefined'){try{ATLAS.close()}catch(e){}return NCM_TOWERS.join()}};
O.thumb=function(id){O._th=O._th||{};if(O._th[id]!==undefined)return O._th[id];let u='';try{if(typeof thumbOf==='function'){if(typeof thumbInit==='function')thumbInit();let g=null;
  if(id==='adv-labyrinth'){const gen=A.genLabyrinth(7,'quick');g=new THREE.Group();const mz=gen.objs.find(o=>o.k==='mzgrid');g.add(A.buildMaze(mz.d));const fl=new THREE.Mesh(new THREE.BoxGeometry(mz.d.n*mz.d.cell,.2,mz.d.n*mz.d.cell),new THREE.MeshStandardMaterial({color:0x1d2a1f,roughness:1}));fl.position.y=-.1;g.add(fl);for(const o of gen.objs)if(['ringgate','brazier','altar','shrine'].includes(o.k)){const m=A.MK[o.k](o.d);m.position.set(o.x,0,o.z);m.rotation.y=o.r||0;g.add(m)}g.rotation.x=.55;g.rotation.y=.4}
  else if(id==='adv-grove'){g=new THREE.Group();g.add(A.MK.pond({r:6}));const dk=A.MK.dock({len:5});dk.position.set(0,0,6);dk.rotation.y=PI;g.add(dk);for(let i=0;i<3;i++){const p=A.MK.plot({});p.position.set(-7+i*2.6,0,8);p.userData.setCrop&&p.userData.setCrop(A.CROPS[i][0],3,true);g.add(p)}for(let i=0;i<6;i++){const t=A.MK.tree({v:i});t.position.set(Math.cos(i)*11,0,Math.sin(i)*11-2);g.add(t)}g.rotation.x=.5}
  if(g)u=thumbOf(g,300)}}catch(e){console.warn('[adv] thumb',e)}return O._th[id]=u};
return O;
})();
