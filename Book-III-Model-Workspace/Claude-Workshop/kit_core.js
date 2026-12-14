/* NCM model toolkit: a faithful port of the game's own character/enemy primitives (HUB.prim, charMats, humanoid,
   inverted-hull outlines, poses) so the workshop renders exactly like the live game. Book III builders use only these. */
const NCK=(()=>{
const PI=Math.PI;
let _gt=null;
function glowTex(){if(_gt)return _gt;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return _gt=new THREE.CanvasTexture(c)}
const GC=new Map();const gm=(k,f)=>{let g=GC.get(k);if(!g){g=f();GC.set(k,g)}return g};
const Bx=(w,h,d)=>gm('b'+w+'_'+h+'_'+d,()=>new THREE.BoxGeometry(w,h,d)),Cy=(a,b,h,s=8)=>gm('c'+a+'_'+b+'_'+h+'_'+s,()=>new THREE.CylinderGeometry(a,b,h,s)),Co=(r,h,s=8)=>gm('o'+r+'_'+h+'_'+s,()=>new THREE.ConeGeometry(r,h,s)),Sp=(r,s=8)=>gm('s'+r+'_'+s,()=>new THREE.SphereGeometry(r,s,Math.max(3,s-2))),Oc=(r)=>gm('oc'+r,()=>new THREE.OctahedronGeometry(r)),Tr=(R,r,a=6,b=24,arc=Math.PI*2)=>gm('t'+R+'_'+r+'_'+a+'_'+b+'_'+arc,()=>new THREE.TorusGeometry(R,r,a,b,arc));
function rngS(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function roughIco(r,seed,det=1){return gm('rk'+r+'_'+seed+'_'+det,()=>{const g=new THREE.IcosahedronGeometry(r,det),p=g.attributes.position,rn=rngS(seed*9301+49297),map={};for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);if(!(k in map))map[k]=.74+rn()*.5;const f=map[k];p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.9,p.getZ(i)*f)}g.computeVertexNormals();return g})}
/* partial cylinder (open robe panels, half discs) */
const CyP=(a,b,h,s,t0,tl,open)=>gm('cp'+[a,b,h,s,t0,tl,open].join('_'),()=>new THREE.CylinderGeometry(a,b,h,s,1,!!open,t0,tl));
function B(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;return o}
function halo(c,s,x,y,z,op=.75){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);sp.position.set(x,y,z);sp.userData.base=op;sp.userData.noPick=1;return sp}
const lightAt=(o,c,i=4,d=12,x=0,y=0,z=0)=>{o.userData.light={c,i,d,off:[x,y,z]};return o};
/* ---------- inverted-hull outlines (identical to the game) ---------- */
const OL={uniforms:{uC:{value:new THREE.Color(0x03040c)},uW:{value:.05},uFogC:{value:new THREE.Color(0x070b1c)},uFogD:{value:.0}},
 vertexShader:'attribute vec3 onorm;uniform float uW;varying float vD;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelViewMatrix)*onorm);float d=-mv.z;mv.xyz+=n*uW*(.35+d*.028);vD=d;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 uC,uFogC;uniform float uFogD;varying float vD;void main(){float f=1.-exp(-uFogD*uFogD*vD*vD);gl_FragColor=vec4(mix(uC,uFogC,f),1.);}'};
const OLMAT=new THREE.ShaderMaterial(Object.assign({side:THREE.BackSide,fog:false},OL));
const HULL=new WeakMap();
function hullGeo(g){let h=HULL.get(g);if(h)return h;const s=g.index?g.toNonIndexed():g,pos=s.attributes.position,nm=s.attributes.normal,n=pos.count,acc=new Map(),key=i=>Math.round(pos.getX(i)*400)+','+Math.round(pos.getY(i)*400)+','+Math.round(pos.getZ(i)*400);
 for(let i=0;i<n;i++){const k=key(i);let a=acc.get(k);if(!a)acc.set(k,a=[0,0,0]);a[0]+=nm.getX(i);a[1]+=nm.getY(i);a[2]+=nm.getZ(i)}
 const on=new Float32Array(n*3);for(let i=0;i<n;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;on[i*3]=a[0]/l;on[i*3+1]=a[1]/l;on[i*3+2]=a[2]/l}
 h=new THREE.BufferGeometry();h.setAttribute('position',pos);h.setAttribute('onorm',new THREE.BufferAttribute(on,3));HULL.set(g,h);return h}
const NOOL=new Set(['PlaneGeometry','CircleGeometry','RingGeometry']);
function outlineify(root){const list=[];root.traverse(o=>{if(o.isMesh&&!o.userData.hull&&!o.userData.noOutline&&o.geometry&&!NOOL.has(o.geometry.type)&&!(o.material&&o.material.isMeshBasicMaterial)&&(o.geometry.attributes.position.count<9000))list.push(o)});
 for(const o of list){const h=new THREE.Mesh(hullGeo(o.geometry),OLMAT);h.userData.hull=1;h.raycast=()=>{};h.frustumCulled=o.frustumCulled;o.add(h)}return list.length}
/* ---------- materials ---------- */
function charMats(pal){
 const ph=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.3,metalness:.3,clearcoat:.8,clearcoatRoughness:.16,flatShading:true},o));
 const st=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.05,flatShading:true},o));
 const M={armor:ph(pal.armor,{emissive:pal.armor,emissiveIntensity:.07}),trim:ph(pal.trim,{metalness:.8,roughness:.22,emissive:pal.trim,emissiveIntensity:.3}),
  cloth:st(pal.cloth,{emissive:pal.cloth,emissiveIntensity:.16,side:THREE.DoubleSide}),glow:new THREE.MeshBasicMaterial({color:pal.glow}),
  hair:st(pal.hair,{roughness:.55,emissive:pal.hair,emissiveIntensity:.1}),skin:st(pal.skin,{roughness:.6,emissive:pal.skin,emissiveIntensity:.14}),
  dark:st(0x141626,{roughness:.45,metalness:.4}),steel:ph(0xe6ecf8,{metalness:.85,roughness:.16,emissive:0x8a96b0,emissiveIntensity:.12}),wood:st(0x5a3a22,{roughness:.8})};
 M.halos=[];return M}
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.2,flatShading:true},o||{}));
const emi=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||1.2,roughness:.4,flatShading:true});
const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
const phy=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.42,metalness:.15,clearcoat:.5,clearcoatRoughness:.3,flatShading:true},o||{}));
/* ---------- humanoid rig (game-identical) ---------- */
function humanoid(m,o){
 o=Object.assign({tw:.54,th:.52,hs:.36,hw:.2,sw:.33,ul:.3,fl:.28,by0:.74},o);
 const R={o},root=new THREE.Group(),body=new THREE.Group();root.add(body);body.position.y=o.by0;R.root=root;R.body=body;
 body.add(B(Bx(o.hw*2+.04,.2,.32),m.dark,0,-.02,0),B(Bx(o.hw*2+.1,.07,.36),o.belt||m.trim,0,.09,0));
 const chest=new THREE.Group();chest.position.y=.1;body.add(chest);R.chest=chest;
 chest.add(B(Bx(o.tw,o.th,.4),o.tm||m.armor,0,o.th*.5,0));
 const head=new THREE.Group();head.position.set(0,o.th+.02,0);chest.add(head);R.head=head;
 if(!o.noFace)head.add(B(Bx(o.hs,o.hs,o.hs*.94),m.skin,0,o.hs*.5+.03,0));
 for(const sx of[-1,1]){const s=sx<0?'R':'L';
  const sh=new THREE.Group();sh.position.set(sx*o.sw,o.th-.07,0);chest.add(sh);R['sh'+s]=sh;
  sh.add(B(Bx(.16,o.ul,.16),o.am||m.armor,0,-o.ul/2,0));
  const el=new THREE.Group();el.position.y=-o.ul;sh.add(el);R['el'+s]=el;
  el.add(B(Bx(.14,o.fl,.14),o.fm||o.am||m.armor,0,-o.fl/2,0),B(Bx(.18,.09,.18),o.brc||m.trim,0,-o.fl*.62,0));
  const hd=new THREE.Group();hd.position.y=-o.fl;el.add(hd);R['hand'+s]=hd;hd.add(B(Bx(.13,.13,.13),o.gm||m.dark,0,-.03,0));
  const lg=new THREE.Group();lg.position.set(sx*o.hw*.55,-.06,0);body.add(lg);R['leg'+s]=lg;
  lg.add(B(Bx(.19,.36,.2),o.lm||m.armor,0,-.17,0));
  const kn=new THREE.Group();kn.position.y=-.34;lg.add(kn);R['knee'+s]=kn;
  kn.add(B(Bx(.17,.3,.18),o.sm||m.armor,0,-.15,0),B(Bx(.21,.12,.31),o.bm||m.dark,0,-.28,.05),B(Bx(.23,.04,.33),o.btr||m.trim,0,-.22,.05))}
 return R}
const PK=['h','bx','by','bz','cx','cy','cz','hx','hy','Rx','Ry','Rz','re','Lx','Ly','Lz','le','rl','ll','rk','lk','wx','wy','wz','vx'];
const PZ=()=>{const p={};for(const k of PK)p[k]=0;return p};
function poseApply(R,p){const b=R.body,c=R.chest;b.position.y=R.o.by0+p.h;b.rotation.set(p.bx,p.by,p.bz);c.rotation.set(p.cx,p.cy,p.cz);R.head.rotation.set(p.hx,p.hy,0);
 R.shR.rotation.set(p.Rx,p.Ry,-p.Rz);R.elR.rotation.x=p.re;R.handR.rotation.set(p.wx,p.wy,p.wz);R.shL.rotation.set(p.Lx,p.Ly,p.Lz);R.elL.rotation.x=p.le;R.handL.rotation.x=p.vx;
 R.legR.rotation.x=p.rl;R.legL.rotation.x=p.ll;R.kneeR.rotation.x=p.rk;R.kneeL.rotation.x=p.lk}
const ez=t=>t*t*(3-2*t);
function sampleClip(c,u,st){const k=c.k;u=Math.max(0,Math.min(1,u));let i=0;while(i<k.length-2&&u>k[i+1][0])i++;const a=k[i],b=k[i+1]||k[i],span=(b[0]-a[0])||1,e0=Math.max(0,Math.min(1,(u-a[0])/span)),md=b[2],e=md==='i'?e0*e0*e0:md==='o'?1-Math.pow(1-e0,3):md==='s'?e0:ez(e0),out={};
 for(const key of PK){const va=a[1][key]!==undefined?a[1][key]:st[key],vb=b[1][key]!==undefined?b[1][key]:st[key];out[key]=va+(vb-va)*e}return out}
const HaloL=(m,c,s,x,y,z,op)=>{const h=halo(c,s,x,y,z,op);m.halos.push(h);return h};
function blade(m,len,w,o={}){const g=new THREE.Group();g.add(B(Bx(.026,w,len),o.mat||m.steel,0,0,.2+len/2),B(Bx(.034,w*.22,len*.9),m.glow,0,0,.22+len/2),B(Co(w*.55,.18,4),o.mat||m.steel,0,0,.2+len+.09,PI/2,PI/4,0),B(Bx(.34,.05,.07),m.trim,0,0,.18),B(Cy(.03,.03,.3,6),m.dark,0,0,.02,PI/2,0,0),B(Sp(.05,6),m.glow,0,0,-.14));return g}
function addTip(g,z){const t=new THREE.Object3D();t.position.set(0,0,z);g.add(t);return t}
function cape(m,w,h,y,z,mat){const g=new THREE.Group();g.position.set(0,y,z);g.add(B(Bx(w,h,.04),mat||m.cloth,0,-h/2,0),B(Bx(w,.06,.06),m.trim,0,-h,0));return g}
function ponytail(m,n,x,y,z,len,mat){const g=new THREE.Group();g.position.set(x,y,z);let p=g;for(let i=0;i<n;i++){const s=new THREE.Group();s.position.y=i?-len:0;p.add(s);s.add(B(Bx(.1-i*.012,len,.1-i*.012),mat||m.hair,0,-len/2,0));s.rotation.x=.25;p=s}return g}
/* eyes for every character head that has none (v1.7.5): two small glowing eyes on the upper front of the head, in the
   character's glow colour, like the earlier champions and enemies. A head that already has glowing eyes or a visor keeps them.
   The eyes sit on the real front surface (face, helmet or hood), found by casting a ray at the head from the front. */
function ensureEyes(R,m,G){try{const h=R&&R.head;if(!h||R.noEyes||(G&&G.userData.noEyes)||h.userData.noEyes||!h.visible)return;(G||h).updateMatrixWorld(true);
 const inv=new THREE.Matrix4().copy(h.matrixWorld).invert(),solid=[],glow=[];let big=null,bv=0,face=null;
 h.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.hull||!o.material||Array.isArray(o.material)||o.name==='eye')return;let v=true,q=o;while(q&&q!==h){if(q.visible===false){v=false;break}q=q.parent}if(!v)return;
  o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)),mt=o.material,s=b.getSize(new THREE.Vector3());
  const lit=mt.isMeshBasicMaterial||(mt.emissive&&(mt.emissiveIntensity||0)>=.5&&mt.emissive.getHex()>0x181818);
  if(lit){if(mt.blending!==THREE.AdditiveBlending&&(mt.opacity===undefined||mt.opacity>.5))glow.push(b)}
  else if(mt.opacity===undefined||mt.opacity>=.5){solid.push(o);const box=o.geometry.type==='BoxGeometry',skin=!!(m&&m.skin&&mt===m.skin),vol=s.x*s.y*s.z*(skin?100:box?10:1);if(vol>bv){bv=vol;big=b;face=mt}}});
 if(!big||!solid.length)return;const sz=big.getSize(new THREE.Vector3()),c=big.getCenter(new THREE.Vector3());
 {let n=0,vis=false;for(const b of glow){const gc=b.getCenter(new THREE.Vector3()),gs=b.getSize(new THREE.Vector3());if(gc.z>=c.z+sz.z*.15&&gc.y>=big.min.y+sz.y*.4&&gc.y<=big.min.y+sz.y*.85&&gs.y<sz.y*.45&&gs.x<sz.x*1.1){n++;if(gs.y>=.045&&gs.x>=sz.x*.45)vis=true}}if(n>=2||vis)return}   /* a pair of eyes, or a real visor; a thin line across the face is not eyes */
 let col=(m&&((m.eye&&m.eye.color)||(m.glow&&m.glow.color)))?((m.eye&&m.eye.color)||m.glow.color).getHex():0xfff0c0;
 /* the eyes must read against the face: on a face of about the same lightness they turn dark */
 if(face&&face.color){const a={},b={};face.color.getHSL(a);new THREE.Color(col).getHSL(b);if(Math.abs(a.l-b.l)<.3)col=a.l>.45?0x16161f:0xfff0c0}
 const mat=new THREE.MeshBasicMaterial({color:col});
 const ey=big.min.y+sz.y*.6,ex=sz.x*.22,w=Math.min(.12,Math.max(.05,sz.x*.2)),hh=Math.min(.07,Math.max(.035,sz.y*.1)),rc=new THREE.Raycaster(),dir=new THREE.Vector3(0,0,-1).transformDirection(h.matrixWorld);
 for(const sx of[-1,1]){const o=new THREE.Vector3(sx*ex,ey,big.max.z+2).applyMatrix4(h.matrixWorld);rc.set(o,dir);const hit=rc.intersectObjects(solid,false)[0];let z=big.max.z+.01;
  if(hit){const p=hit.point.clone().applyMatrix4(inv);if(p.z>big.min.z)z=p.z+.012}
  const e=new THREE.Mesh(new THREE.BoxGeometry(w,hh,.03),mat);e.position.set(sx*ex,ey,z);e.name='eye';e.userData.noOutline=1;h.add(e)}
 h.userData.eyesAdded=1}catch(e){}}
function cmFinish(R,m,G){G.add(R.root);R.m=m;G.userData.rig=R;G.userData.cm=m;ensureEyes(R,m,G);outlineify(G);return G}
/* ---------- Corinthian wings (from the game's CORI module) ---------- */
function featherWing(mF,mG,mB,s){const w=new THREE.Group(),arm=new THREE.Group();w.add(arm);
 const pts=[],P2=[[0,0],[.55,.18],[1.15,.36],[1.6,.2],[1.75,-.25],[1.45,-.75],[1.0,-1.0],[.5,-.85],[.12,-.45]];for(let i=1;i<P2.length-1;i++)pts.push(P2[0][0],P2[0][1],0,P2[i][0],P2[i][1],0,P2[i+1][0],P2[i+1][1],0);
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));gg.computeVertexNormals();const fm=mF.clone();fm.side=THREE.DoubleSide;const fan=new THREE.Mesh(gg,fm);fan.castShadow=true;arm.add(fan);
 arm.add(B(Bx(.9,.08,.08),mB||mF,.45,.1,.02,0,0,.3),B(Bx(.7,.07,.07),mB||mF,1.2,.3,.02,0,0,-.15));
 const fth=(bx,by,phi,L,wd)=>{const dx=Math.cos(phi),dy=Math.sin(phi);arm.add(B(Bx(wd,L,.03),mF,bx+dx*L/2,by+dy*L/2,.03,0,0,phi-PI/2),B(Bx(wd*.9,.13,.035),mG,bx+dx*L*.9,by+dy*L*.9,.035,0,0,phi-PI/2))};
 for(let i=0;i<7;i++)fth(.25+i*.13,.1+i*.03,-1.62+i*.05,.55+i*.05,.19);
 for(let i=0;i<5;i++)fth(1.05+i*.13,.33-i*.02,-1.15+i*.22,.7+i*.04,.2);
 w.scale.setScalar(s||1);return w}
function batWing(mM,mB,mG,s){const w=new THREE.Group();const tips=[[1.35,.55],[1.55,-.05],[1.25,-.6],[.75,-.85]],root=[0,0],el=[.55,.15];
 w.add(B(Bx(.6,.08,.08),mB,.28,.07,0,0,0,.25));
 for(const t of tips){const dx=t[0]-el[0],dy=t[1]-el[1],L=Math.hypot(dx,dy);w.add(B(Bx(L,.045,.05),mB,el[0]+dx/2,el[1]+dy/2,0,0,0,Math.atan2(dy,dx)))}
 w.add(B(Co(.05,.22,4),mG,el[0],el[1]+.12,0));
 const pts=[];const add=(a,b,c)=>pts.push(a[0],a[1],0,b[0],b[1],0,c[0],c[1],0);
 add(root,el,tips[3]);for(let i=0;i<tips.length-1;i++){const a=tips[i],b=tips[i+1],mm=[(a[0]+b[0])/2-.18,(a[1]+b[1])/2-.05];add(el,a,mm);add(el,mm,b)}
 add(root,[.2,-.6],tips[3]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();
 const mm=mM.clone();mm.side=THREE.DoubleSide;const mem=new THREE.Mesh(g,mm);mem.castShadow=true;w.add(mem);
 w.scale.setScalar(s||1);return w}
function wingPair(parent,mk,y,z,spread){const W={L:new THREE.Group(),R:new THREE.Group(),k:0,spread:spread||1};
 for(const[side,G]of[[1,W.L],[-1,W.R]]){G.position.set(side*.1,y,z);G.add(mk());G.scale.x=side;G.userData.side=side;parent.add(G)}
 W.L.userData.anim=(o,t)=>wingPose(W,t);return W}
function wingPose(W,t){const k=W.k,f=k>0?Math.sin(t*(7+4*k))*.55*k:Math.sin(t*1.6)*.05;
 for(const G of[W.L,W.R]){const s=G.userData.side||1;G.rotation.y=s*((1-k)*1.15-.12*k);G.rotation.z=s*((1-k)*.25+k*(.2+f));G.rotation.x=.15*(1-k)}}
const prim={B,Bx,Cy,Co,Sp,Oc,Tr,CyP,roughIco,halo,lightAt};
return {PI,prim,glowTex,OLMAT,OL,hullGeo,outlineify,charMats,std,emi,bas,phy,humanoid,PK,PZ,poseApply,sampleClip,ez,HaloL,blade,addTip,cape,ponytail,cmFinish,featherWing,batWing,wingPair,wingPose,rngS};
})();
