/* Additional Book I encounters. Original spawners/pools are never substituted.
 * The baseline was extracted from the user's pre-expansion game (see story-enemies.json). */
const NCM_SKY=(()=>{
const H=HUB,baseline=window.NCM_STORY_ENEMIES.chapters,defs={
 riftmanta:{name:'Rift Manta',desc:'A rift-corrupted sky-ray plated in indigo chitin, bone ribs and cyan Codex seams. Its split jaw flashes before a short diving slash.',color:0x65e5e0,body:0x303755,ai:{hp:38,spd:5,r:.5,h:1.7,agr:20,leash:34,dmg:7,arm:0,fly:1,ai:'fast',dash:12,dashT:.3,tele:.6,reach:1,cdA:1.8,ring:5,dashR:8}},
 stormskimmer:{name:'Storm Skimmer',desc:'A broken beacon familiar of the Order: jade crystal pinions, an iron rib cage and a luminous storm eye. It keeps its distance to cast an electric fan.',color:0x8bdfbb,body:0x294b44,ai:{hp:52,spd:3.3,r:.44,h:2.1,agr:24,leash:36,dmg:8,arm:2,fly:1,ai:'archer',lo:7,hi:13,draw:.85,rate:2.8,n:3,spread:.3,pspd:13,pcol:0x8affdc,psize:.16}},
 duskvespid:{name:'Dusk Vespid',desc:'A hornet from the rift-blighted wilds. Bone mandibles, copper-edged carapace and four dusky pinions guard an amber venom sac. Violet sigils warn where its spells will erupt.',color:0xffb848,body:0x3c2c40,ai:{hp:66,spd:3.7,r:.48,h:1.8,agr:23,leash:36,dmg:10,arm:6,fly:1,ai:'hexer',lo:7,hi:12,rate:3.2,bursts:2,brad:1.7,btime:1.15}}
};
const PLAN={ch1:['riftmanta'],ch2:['stormskimmer','duskvespid'],ch3:['riftmanta','duskvespid'],ch4:['stormskimmer','riftmanta'],ch5:['duskvespid','riftmanta','stormskimmer'],ch6:['riftmanta','stormskimmer','duskvespid'],ch7:['riftmanta','duskvespid','stormskimmer']};
function material(c,glow){return new THREE.MeshPhysicalMaterial({color:c,flatShading:true,roughness:glow?.4:.62,metalness:glow?.25:.18,clearcoat:.28,emissive:glow?c:0,emissiveIntensity:glow?.65:0});}
function model(key){const d=defs[key],g=new THREE.Group(),body=new THREE.Group();body.position.y=.95;g.add(body);
 const shell=material(d.body),shade=material(0x141a24),trim=material(key==='duskvespid'?0x9e703f:0x66757a),bone=material(0xc9c3aa),glow=material(d.color,true),violet=material(0x9d6cc6,true);
 const add=(parent,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;parent.add(m);return m;};
 const box=(p,m,x,y,z,w,h,t,rx=0,ry=0,rz=0)=>add(p,new THREE.BoxGeometry(w,h,t),m,x,y,z,rx,ry,rz);
 const spike=(p,m,x,y,z,r,h,rx=0,rz=0)=>add(p,new THREE.ConeGeometry(r,h,4),m,x,y,z,rx,0,rz);
 const link=(p,m,a,b,r)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=add(p,new THREE.CylinderGeometry(r*.7,r,A.distanceTo(B),5),m);o.position.copy(A).lerp(B,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return o;};
 const wings=[],eyes=[];
 function wing(side,z,size,secondary){const w=new THREE.Group();w.position.set(side*.27,.18,z);body.add(w);wings.push({w,side,secondary});
  const pts=[0,0,.2,side*size,.05,-.45,side*size*.64,-.04,-.86,0,0,.2,side*size*.64,-.04,-.86,side*.24,-.08,-.54];
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
  const membrane=new THREE.MeshStandardMaterial({color:key==='riftmanta'?0x3c5362:key==='stormskimmer'?0x38695b:0x63506f,flatShading:true,side:THREE.DoubleSide,roughness:.75});add(w,geo,membrane);
  link(w,bone,[0,0,.2],[side*size,.05,-.45],.045);link(w,trim,[0,0,.2],[side*size*.64,-.04,-.86],.035);
  for(let i=0;i<3;i++){const x=side*(.36+i*.31)*size/1.4;box(w,shell,x,.025,-.11-i*.19,.43,.09,.33,0,side*.4,side*.08);box(w,glow,x,.078,-.04-i*.19,.24,.018,.025);}
  spike(w,bone,side*size,.05,-.45,.07,.28,Math.PI*.5,side*.6);return w;}
 if(key==='riftmanta'){
  box(body,shell,0,.03,0,.76,.34,1.15,.12);box(body,shade,0,-.16,.08,.54,.17,.84);
  for(let i=0;i<4;i++){const z=.36-i*.27;box(body,i%2?trim:shell,0,.26-i*.025,z,.64-i*.06,.13,.22,.13);box(body,glow,0,.34-i*.025,z,.055,.025,.17);spike(body,bone,0,.42-i*.035,z,.065,.28);}
  const head=box(body,shell,0,.05,.64,.52,.28,.38,-.15);for(const side of[-1,1]){eyes.push(box(head,glow,side*.15,.055,.2,.13,.045,.025));spike(head,bone,side*.2,-.13,.23,.07,.29,Math.PI*.65,side*.25);wing(side,-.04,1.65,false);
   link(body,bone,[side*.18,-.16,.25],[side*.3,-.48,.3],.045);spike(body,bone,side*.3,-.49,.35,.055,.2,Math.PI*.9,side*.3);}
  for(let i=0;i<5;i++){box(body,i%2?shell:shade,0,-.04-i*.04,-.7-i*.22,.22-i*.025,.13,.28,-.16);box(body,glow,0,.04-i*.04,-.75-i*.22,.04,.018,.13);}
  spike(body,bone,0,-.22,-1.84,.1,.44,-Math.PI/2);
 }else if(key==='stormskimmer'){
  box(body,shade,0,.15,0,.44,.67,.38);add(body,new THREE.OctahedronGeometry(.22,0),glow,0,.17,.16);
  for(const side of[-1,1]){box(body,shell,side*.22,.22,.05,.16,.54,.43,0,0,side*-.18);box(body,trim,side*.17,.5,.04,.15,.14,.43);link(body,bone,[side*.25,.32,.05],[side*.39,-.3,.21],.055);spike(body,trim,side*.39,-.39,.3,.07,.24,Math.PI*.75,side*.15);wing(side,-.17,1.2,false);}
  const head=box(body,shell,0,.68,0,.48,.31,.4);eyes.push(box(head,glow,0,.015,.215,.24,.07,.035));box(head,bone,0,.18,0,.55,.09,.46);
  for(const side of[-1,1])spike(head,trim,side*.18,.37,-.02,.08,.38,0,-side*.4);
  for(let i=0;i<3;i++){const crystal=add(body,new THREE.OctahedronGeometry(.18-i*.02,0),glow,(i-1)*.2,-.43-i*.09,-.02);crystal.scale.y=1.7;crystal.userData.anim=(o,t)=>{o.rotation.y=t*.6+i;};}
  for(let i=0;i<4;i++)box(body,i%2?bone:shell,0,-.34-i*.15,-.13-i*.06,.29-i*.045,.19,.25,.2);
 }else{
  box(body,shell,0,.08,.2,.52,.45,.64,.12);box(body,trim,0,.32,.18,.57,.08,.5);
  const head=box(body,shade,0,.1,.66,.44,.36,.37,.15);
  for(const side of[-1,1]){eyes.push(box(head,glow,side*.15,.065,.205,.15,.13,.055,0,side*.22));spike(head,bone,side*.14,-.19,.23,.08,.3,Math.PI*.65,side*-.25);
   link(head,trim,[side*.13,.16,.07],[side*.3,.46,.25],.03);add(head,new THREE.OctahedronGeometry(.055,0),violet,side*.3,.46,.25);
   wing(side,.08,1.32,false);wing(side,-.4,.91,true);
   for(let j=0;j<3;j++){const z=.3-j*.3;link(body,trim,[side*.22,-.05,z],[side*.53,-.26,z-.06],.035);link(body,bone,[side*.53,-.26,z-.06],[side*.46,-.64,z+.13],.027);}}
  for(let i=0;i<5;i++){const width=[.45,.64,.66,.5,.28][i];box(body,i%2?shell:trim,0,-.02-i*.045,-.35-i*.24,width,.36-i*.035,.3,-.12);box(body,glow,0,.17-i*.055,-.36-i*.24,width*.54,.023,.08);}
  spike(body,bone,0,-.29,-1.56,.11,.45,-Math.PI/2);box(body,violet,0,.15,.46,.055,.04,.18);
 }
 const by0=body.position.y;
 body.userData.anim=(o,t)=>{const e=g.userData.ncmActor,casting=e&&['wind','charge','cast','aim','tele'].includes(e.st),rush=e&&e.st==='dash';o.position.y=by0+Math.sin(t*3.1)*.045;o.rotation.x=(rush?.22:casting?-.1:0)+Math.sin(t*2)*.025;
  for(const a of wings)a.w.rotation.z=a.side*(.12+Math.sin(t*(key==='duskvespid'?18:6.5)+(a.secondary?1.1:0))*(key==='riftmanta'?.24:.34));
  for(const eye of eyes)eye.material.emissiveIntensity=casting?1.15:.6+Math.sin(t*2.5)*.1;};
 g.userData.rig={body,core:body};g.userData.ncmDesign=2;return g;
}
for(const [key,d] of Object.entries(defs)){EDEF[key]={...d.ai,hc:d.color};H.NE[key]={n:d.name,d:d.desc,mk:()=>model(key),D:EDEF[key]};H.ENB[key]=()=>model(key);H.def(key,'Creatures',d.name,d.desc,H.ENB[key],{});if(!H.ENEMY_KINDS.includes(key))H.ENEMY_KINDS.push(key);
 if(CDX.BIO)CDX.BIO[key]={b:d.desc,a:key==='riftmanta'?[['Dive slash','Circles and telegraphs a short dash, like the Ember Imp. Roll sideways.']]:key==='stormskimmer'?[['Electric fan','Three visible projectiles; close the distance or sidestep.']]:[['Venom sigils','Delayed ground bursts. Move out of the marked circles.']]};}
const keyOf=o=>[o.d.tag,o.d.rm??'',Number(o.x).toFixed(4),Number(o.z).toFixed(4)].join('|');
function cleanPool(c){c.pool=c.pool.filter(k=>!defs[k]);c.skyPool=(PLAN[c.id]||[]).slice();}
function repair(sc,c){if(sc.skyV!==1)return 0;const refs=new Map(baseline[c.id].spawners.map(o=>[keyOf(o),o]));let n=0;
 for(const o of sc.objs){if(o.k!=='spawner'||!o.d||!defs[o.d.kind])continue;const old=refs.get(keyOf(o));if(old){o.d.kind=old.d.kind;n++;}}
 return n;}
function add(sc,c){if(!sc||sc.mine||!PLAN[c.id])return sc;cleanPool(c);repair(sc,c);if(sc.skyV===2)return sc;
 const tags=[...new Set((sc.quest?.steps||[]).filter(s=>s.type==='kill').map(s=>s.tag))],plan=PLAN[c.id],n=Math.min(plan.length,tags.length);
 for(let i=0;i<n;i++){const tag=tags[Math.floor((i+.5)*tags.length/n)],anchor=sc.objs.find(o=>o.k==='spawner'&&o.d?.tag===tag&&!defs[o.d.kind]);if(!anchor)continue;
  const id=c.id+'_ncm_sky_'+i;if(sc.objs.some(o=>o.id===id))continue;
  sc.objs.push(newObj('spawner',anchor.x+(anchor.x<0?2.5:-2.5),anchor.z+1.5,{id,d:{kind:plan[i],count:1,radius:1.5,tag,rm:anchor.d.rm,ncmSky:2}}));
 }
 sc.skyV=2;return sc;}
function migrate(){let n=0;for(const c of CHAPTERS.filter(c=>c.n<=7)){cleanPool(c);const sc=DB.scenes[c.id];if(sc&&!sc.mine){const v=sc.skyV;add(sc,c);if(v!==2)n++;}}return n;}
for(const c of CHAPTERS.filter(c=>c.n<=7))cleanPool(c);
const oldGen=genChapter;genChapter=function(c){if(PLAN[c.id])cleanPool(c);return add(oldGen.apply(this,arguments),c);};
const oldEnsure=ensureChapters;ensureChapters=function(){migrate();const result=oldEnsure.apply(this,arguments);migrate();return result;};
const spawn=spawnEnemy;spawnEnemy=function(kind,x,z,tag,key,opt){const e=spawn.apply(this,arguments);if(e&&defs[e.kind]){e.hover=.7;e.fly=true;if(e.g)e.g.userData.ncmActor=e;}return e;};
return{defs,plan:PLAN,migrate,model,repair,add};
})();
