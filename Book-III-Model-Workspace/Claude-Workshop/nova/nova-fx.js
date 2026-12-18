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
