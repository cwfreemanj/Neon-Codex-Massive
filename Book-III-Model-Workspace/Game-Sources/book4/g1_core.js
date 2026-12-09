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
const isB4=id=>B4IDS.includes(id)||id===HUBID;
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
 if(!inside){const far=shade?[]:[['island2',{r:14,seed:3}],['skypillar',{}],['island2',{r:10,seed:9,hell:1}],['minaret',{}],['monolith',{}],['island2',{r:12,seed:5,fall:1}]];
  far.forEach(([k,o],i)=>{try{const m=mkModel(k,o);const a=(i/far.length)*TAU+.4,d=150+(i%3)*40;m.position.set(Math.sin(a)*d,(k==='island2'?20:-30)+(i%2)*14,Math.cos(a)*d);m.scale.multiplyScalar(k==='island2'?1.6:2.2);G.add(m)}catch(e){}});
  const ships=shade?[]:['zeppelin','galleon','warship','zeppelin'];ships.forEach((k,i)=>{try{const m=mkModel(k,{});const r0=120+i*30,y0=28+i*9,sp=(.018+i*.006)*(i%2?1:-1),a0=i*1.7;m.scale.multiplyScalar(k==='zeppelin'?1.4:1);G.add(m);SKYT.push((dt,t)=>{const a=a0+t*sp;m.position.set(Math.sin(a)*r0,y0+Math.sin(t*.3+i)*2,Math.cos(a)*r0);m.rotation.y=a+(sp>0?PI/2:-PI/2)})}catch(e){}})}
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
