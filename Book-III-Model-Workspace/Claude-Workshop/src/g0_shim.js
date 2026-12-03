/* ============ BOOK III · ETHOPRAXIA — THE SEMBALIST PERSPECTIVE · Chapters I–II ============
   Chapter XV  · I  THE UNKEPT DOOR   (The Commons Atelier)   boss: Promissor, the Absent Maker
   Chapter XVI · II THE ECHO MARKET   (The Market of Echoes)  boss: Polyphon, the Grand Cantor
   New enemies: Oathbound Husk, Idle Apprentice, Vowling, Mirror Cantor, Gilded Barker, Murmur.
   New champions: Lexa Pactwright (Pactwright · support/artificer) and Ethon, the Unsworn Witness (polearm/lantern).
   Arena dressing: the Commons Atelier and Market of Echoes prop sets.
   The models are the Book III workshop's own builders (book3-models.js), run here on the game's primitives through the NCK shim,
   so the workshop and the game share one source. Damage goes through hitE / aoe / proj / lineHit / cone, so party play forwards hits
   to the host as usual. Chapters unlock in order after Book II · Chapter VII. */
const B3G=(()=>{
const H=HUB,PI=Math.PI;
const NCK=(()=>{const p=H.prim,GC=new Map(),gm=(k,f)=>{let g=GC.get(k);if(!g){g=f();GC.set(k,g)}return g};
 const CyP=(a,b,h,s,t0,tl,open)=>gm('cp'+[a,b,h,s,t0,tl,open].join('_'),()=>new THREE.CylinderGeometry(a,b,h,s,1,!!open,t0,tl));
 const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.2,flatShading:true},o||{}));
 const emi=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||1.2,roughness:.4,flatShading:true});
 const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
 const phy=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.42,metalness:.15,clearcoat:.5,clearcoatRoughness:.3,flatShading:true},o||{}));
 const HaloL=(m,c,s,x,y,z,op)=>{const h=p.halo(c,s,x,y,z,op);(m.halos||(m.halos=[])).push(h);return h};
 return{PI,prim:Object.assign({},p,{CyP}),glowTex:p.glowTex,outlineify:H.outlineify,charMats:H.charMats,std,emi,bas,phy,humanoid:H.humanoid,PK:H.PK,PZ:H.PZ,poseApply:H.poseApply,sampleClip:H.sampleClip,
  HaloL,addTip:H.addTip,cmFinish:H.cmFinish,featherWing:CORI.featherWing,batWing:CORI.batWing,wingPair:CORI.wingPair,wingPose:CORI.wingPose,ponytail:()=>new THREE.Group(),rngS:H.rngS}})();
