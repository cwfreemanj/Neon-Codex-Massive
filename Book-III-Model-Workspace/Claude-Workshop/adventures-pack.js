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
