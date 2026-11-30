/* Three new low-hover flyers, built from the game's geometry/material vocabulary. */
const NCM_SKY=(()=>{
const H=HUB,defs={
 riftmanta:{name:'Rift Manta',desc:'An indigo sky-ray with luminous cyan fins. Circles, flashes its eyes, then dives in a short, dodgeable double slash.',color:0x35daff,body:0x263c76,ai:{hp:38,spd:5,r:.5,h:1.5,agr:20,leash:34,dmg:7,arm:0,fly:1,ai:'fast',dash:12,dashT:.3,tele:.6,reach:1,cdA:1.8,ring:5,dashR:8}},
 stormskimmer:{name:'Storm Skimmer',desc:'A jade crystal-winged sprite that kites at range and fires a three-bolt electric fan. Its casting glow warns you to sidestep.',color:0x8affdc,body:0x224e48,ai:{hp:52,spd:3.3,r:.44,h:1.8,agr:24,leash:36,dmg:8,arm:2,fly:1,ai:'archer',lo:7,hi:13,draw:.85,rate:2.8,n:3,spread:.3,pspd:13,pcol:0x8affdc,psize:.16}},
 duskvespid:{name:'Dusk Vespid',desc:'A black-and-amber rift hornet with four violet wings. Hovers while marking the ground with delayed venom sigils; leave the circles before they erupt.',color:0xffb848,body:0x322342,ai:{hp:66,spd:3.7,r:.48,h:1.6,agr:23,leash:36,dmg:10,arm:6,fly:1,ai:'hexer',lo:7,hi:12,rate:3.2,bursts:2,brad:1.7,btime:1.15}}
};
function material(c,glow){return new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.65,metalness:.15,emissive:glow?c:0,emissiveIntensity:glow?.8:0});}
function model(key){const d=defs[key],g=new THREE.Group(),body=new THREE.Group();g.add(body);const dark=material(d.body),bright=material(d.color,true),bone=material(0xbfcfea);
 const mesh=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);body.add(m);return m;};
 mesh(new THREE.IcosahedronGeometry(.55,1),dark,0,.85,0,key==='riftmanta'?1.15:.75,.6,key==='riftmanta'?1.4:1);
 for(const side of[-1,1])mesh(new THREE.SphereGeometry(.1,8,5),bright,side*.2,.99,.43);
 const wings=[];
 for(let i=0;i<(key==='duskvespid'?4:2);i++){const side=i%2?1:-1,wing=new THREE.Group();wing.position.set(side*.22,.95,i>1?-.34:-.05);body.add(wing);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, side*(key==='riftmanta'?1.8:1.25),.1,-.65,side*.6,0,.6],3));geo.computeVertexNormals();const wm=new THREE.MeshStandardMaterial({color:key==='duskvespid'?0xb47bff:d.color,emissive:d.color,emissiveIntensity:.3,transparent:true,opacity:.8,side:THREE.DoubleSide,flatShading:true});wing.add(new THREE.Mesh(geo,wm));
  const spar=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,1.5,5),bone);spar.rotation.z=side*1.35;spar.position.set(side*.6,0,-.22);wing.add(spar);wings.push({wing,side});}
 for(let i=0;i<4;i++){const m=mesh(new THREE.ConeGeometry(.13-i*.02,.55,5),i%2?bright:dark,0,.7-i*.06,-.5-i*.32);m.rotation.x=-Math.PI/2;}
 if(key==='stormskimmer'){for(let i=0;i<5;i++){const c=mesh(new THREE.OctahedronGeometry(.17,0),bright,Math.sin(i*1.25)*.6,1.3+i*.12,Math.cos(i*1.25)*.5);c.userData.anim=(o,t)=>{o.rotation.y=t*2;};}}
 if(key==='duskvespid'){const abdomen=mesh(new THREE.SphereGeometry(.4,10,6),bright,0,.8,-.4,1,.8,1.6);for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(.31,.06,5,10),dark,0,.8,-.25-i*.16);ring.rotation.x=.1;}}
 body.userData.anim=(o,t)=>{o.position.y=Math.sin(t*3)*.08;for(const w of wings)w.wing.rotation.z=w.side*(.15+Math.sin(t*(key==='duskvespid'?22:8))*.32);};
 g.userData.rig={body,core:body};return g;
}
for(const [key,d] of Object.entries(defs)){EDEF[key]={...d.ai,hc:d.color};H.NE[key]={n:d.name,d:d.desc,mk:()=>model(key),D:EDEF[key]};H.ENB[key]=()=>model(key);H.def(key,'Creatures',d.name,d.desc,H.ENB[key],{});if(!H.ENEMY_KINDS.includes(key))H.ENEMY_KINDS.push(key);
 if(CDX.BIO)CDX.BIO[key]={b:d.desc,a:key==='riftmanta'?[['Dive slash','Circles and telegraphs a short dash, like the Ember Imp. Roll sideways.']]:key==='stormskimmer'?[['Electric fan','Three visible projectiles; close the distance or sidestep.']]:[['Venom sigils','Delayed ground bursts. Move out of the marked circles.']]};}
function migrate(){let changed=0;for(const c of CHAPTERS.filter(c=>c.n<=7)){
 const mix=c.n<3?['riftmanta','stormskimmer']:['riftmanta','stormskimmer','duskvespid'];for(const k of mix)if(!c.pool.includes(k))c.pool.push(k);
 const sc=DB.scenes[c.id];if(!sc||sc.skyV===1)continue;const sp=sc.objs.filter(o=>o.k==='spawner'&&o.d&&o.d.tag!=='summon');
 // Replace kinds, preserving IDs, quest tags, counts, room scaling and saved kills.
 let j=0;sp.forEach((o,i)=>{if(i%3===0||i<Math.min(2,sp.length))o.d.kind=mix[((j++)+c.n-1)%mix.length];});sc.skyV=1;changed++;
 }return changed;}
const oldEnsure=ensureChapters;ensureChapters=function(){const result=oldEnsure.apply(this,arguments);migrate();return result;};
const spawn=spawnEnemy;spawnEnemy=function(kind,x,z,tag,key,opt){const e=spawn.apply(this,arguments);if(e&&defs[e.kind]){e.hover=.7;e.fly=true;}return e;};
return{defs,migrate,model};
})();
