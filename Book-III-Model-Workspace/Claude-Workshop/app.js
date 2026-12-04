{
const $=s=>document.querySelector(s),PI=Math.PI;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1600)};
const store={get(k){try{return JSON.parse(localStorage.getItem('b3ws.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('b3ws.'+k,JSON.stringify(v))}catch(e){}}};
if(!window.THREE){$('#loading').textContent='three.js could not load. Check your connection and reload.';throw new Error('no three')}
const {PZ,poseApply,sampleClip,charMats,outlineify,OLMAT}=NCK;

/* ---------------- items: Book III package + game reference shelf ---------------- */
const KLAB={enemy:'Enemy',boss:'Boss',character:'Champion',arena:'Arena',ref:'In game',chapter:'Chapter'};
const KMAP={ledgerwarden:'ledger-warden',witnessmoth:'witness-moth',contrition:'contrition-golem',aequivar:'aequivar',velis:'velis-parrhen',rennick:'rennick-stant',mirelle:'mirelle-thresh',aequa:'aequa-lis',kael:'kael-enduran',oathhusk:'oathbound-husk',apprentice:'idle-apprentice',vowling:'vowling',cantor:'mirror-cantor',barker:'gilded-barker',murmur:'murmur',promissor:'promissor',polyphon:'polyphon',lexa:'lexa-pactwright',ethon:'ethon-witness',hushwarden:'hushwarden',briar:'briar-sentinel',quietling:'quietling',silentia:'silentia',shardling:'shardling',shardlet:'shardling',oathsmith:'oathsmith',vowanvil:'vow-anvil',gilder:'gilder',magnifex:'magnifex',indulgent:'indulgent',absolver:'absolver',penitent:'penitent',venial:'venial',fixedrule:'fixed-rule',edict:'edict',absolon:'absolon'};
const ITEMS=B3.A.map(a=>Object.assign({},a,{src:'b3'})).sort((a,b)=>(b.kind==='chapter')-(a.kind==='chapter'));
for(const k in NCREF.BUILD){const[n,r]=NCREF.INFO[k];ITEMS.push({id:'ref-'+k,key:k,name:n,kind:'ref',role:r,scale:1,hum:1,src:'ref',build:NCREF.BUILD[k],pal:NCREF.CHP[k],st:NCREF.STL[k]||{},desc:'A live in-game model, built with the game’s own code. Use it to compare scale, proportions, outline weight and palette with the Book III designs.'})}
const REFCL={idle:B3.idleC(1),walk:B3.walkC(.62,.3,.1),hit:B3.hitC};
let BASECL={};const CLIPC={};
const fxBasic=c=>({fx:'slash',col:c});
function clipsOf(it){if(it.src==='ref')return REFCL;const c=B3.CL[it.key];if(!it.kit3)return c;if(CLIPC[it.id])return CLIPC[it.id];
 const K=B3.B3K[it.kit3],o=Object.assign({},c),bc=n=>(c[n]&&c[n].k)?c[n]:BASECL[n],col=parseInt(K.ab[0].col.slice(1),16);
 K.combo.forEach((x,i)=>{const b=bc(x[1]);if(b)o['c'+(i+1)]={d:x[2],rel:x[3],k:b.k,fx:fxBasic(col)}});
 K.ab.forEach(a=>{const b=bc(a.clip);if(!b)return;const cl={d:a.d0,rel:a.rel,k:b.k,fx:a.fx};if(it.kit3==='mirelle'&&['cross','passage','turn'].includes(a.id))cl.proc=(R,u)=>B3.setForm(R,u<.35?'glaive':'twin');o['ab-'+a.id]=cl});
 if(it.kit3==='mirelle')o.c1.proc=o.c2.proc=o.c3.proc=R=>B3.setForm(R,'glaive');
 if(Object.keys(BASECL).length)CLIPC[it.id]=o;return o}
fetch('cl_base.json').then(r=>r.json()).then(j=>{BASECL=j;if(S.it&&S.it.kit3){fillClips();if(S.tab==='kit')renderPane()}}).catch(()=>{});

/* ---------------- renderer / scene (lit like the game's character thumbnails, ACES like the game) ---------------- */
const view=$('#view'),R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
view.prepend(R.domElement);$('#loading').remove();
const SC=new THREE.Scene(),CAM=new THREE.PerspectiveCamera(34,1,.05,400);CAM.position.set(4,3,6);
const HEMI=new THREE.HemisphereLight(0x8fa6ff,0x141020,.6);SC.add(HEMI);
const SUN=new THREE.DirectionalLight(0xbfd0ff,.95);SUN.position.set(5,9,6);SUN.castShadow=true;SUN.shadow.mapSize.set(2048,2048);SUN.shadow.bias=-.0006;SUN.shadow.normalBias=.03;SC.add(SUN,SUN.target);
const RIM=new THREE.DirectionalLight(0xb36bff,.35);RIM.position.set(-6,3,-5);SC.add(RIM);
/* lighting presets taken from the game's own hub moods (night, dusk, void) and its champion-thumbnail rig */
const LIGHTS={night:{n:'Hub · night',hc:0x8fa6ff,gc:0x141020,hi:.6,sc:0xbfd0ff,si:.95,ri:.35,exp:1.1,top:'#141a3a',bot:'#05040c'},dusk:{n:'Hub · dusk',hc:0xff8a5c,gc:0x3a2352,hi:.62,sc:0xffd0a0,si:1.0,ri:.4,exp:1.1,top:'#3a2352',bot:'#120a18'},
 void:{n:'Arena · void',hc:0x5a2a9a,gc:0x12051f,hi:.55,sc:0xb36bff,si:.45,ri:.7,exp:1.15,top:'#22093a',bot:'#06020c'},studio:{n:'Champion menu',hc:0xcdd8ff,gc:0x3a3050,hi:1.1,sc:0xffffff,si:1.5,ri:.7,exp:1.0,top:'#2a2140',bot:'#0d0a16'}};
function bgTex(a,b){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function setLight(k){const L=LIGHTS[k]||LIGHTS.night;HEMI.color.setHex(L.hc);HEMI.groundColor.setHex(L.gc);HEMI.intensity=L.hi;SUN.color.setHex(L.sc);SUN.intensity=L.si;RIM.intensity=L.ri;R.toneMappingExposure=L.exp;if(SC.background&&SC.background.dispose)SC.background.dispose();SC.background=bgTex(L.top,L.bot);store.set('light',k)}
/* stage floor: a dark disc with a jade ring and a hex grid */
const floor=new THREE.Group();SC.add(floor);
const fl=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshStandardMaterial({color:0x0e0b16,roughness:.92,metalness:.05}));fl.rotation.x=-PI/2;fl.receiveShadow=true;floor.add(fl);
const ringM=new THREE.MeshBasicMaterial({color:0x4dffc3,transparent:true,opacity:.55});const ring=new THREE.Mesh(new THREE.RingGeometry(.985,1,96),ringM);ring.rotation.x=-PI/2;ring.position.y=.004;floor.add(ring);
const grid=new THREE.PolarGridHelper(1,12,6,64,0x3a3150,0x2a2338);grid.position.y=.003;floor.add(grid);
let ctrls=null;if(THREE.OrbitControls){ctrls=new THREE.OrbitControls(CAM,R.domElement);ctrls.enableDamping=true;ctrls.dampingFactor=.08;ctrls.maxPolarAngle=PI*.495}
/* glow (bloom), like the game's post stack */
let comp=null,bloom=null;try{if(THREE.EffectComposer&&THREE.UnrealBloomPass){comp=new THREE.EffectComposer(R);comp.addPass(new THREE.RenderPass(SC,CAM));bloom=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.36,.4,.92);comp.addPass(bloom);
 if(THREE.ShaderPass&&THREE.CopyShader){const gc=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:THREE.CopyShader.vertexShader,fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);gl_FragColor=vec4(mix(pow(c.rgb,vec3(.41666))*1.055-vec3(.055),c.rgb*12.92,vec3(lessThanEqual(c.rgb,vec3(.0031308)))),c.a);}'});comp.addPass(gc)}}}catch(e){comp=null}
const stage=new THREE.Group();SC.add(stage);const fxG=new THREE.Group();SC.add(fxG);
function resize(){const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix();if(comp){comp.setSize(w,h);bloom.resolution.set(w,h)}}
new ResizeObserver(resize).observe(view);

/* ---------------- state ---------------- */
const S={it:null,slots:[],R:null,M:null,G:null,clip:'idle',t:0,play:true,speed:1,turn:true,outline:true,glow:true,wire:false,line:false,before:false,hold:false,pose:null,tab:'design',filter:'all',q:'',kits:null,pack:''};
const rollHead=()=>{};
function palOf(it){const saved=store.get('pal.'+it.id);return Object.assign({},it.pal,saved||{})}
function makeModel(it,pal){const M=it.src==='ref'?charMats(pal):B3.mats(pal);const G=it.build(M);G.scale.setScalar(it.scale||1);G.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.hull&&!(o.material&&o.material.isMeshBasicMaterial);o.receiveShadow=false}});return{G,M,R:G.userData.rig}}
function disposeStage(){for(const s of S.slots)stage.remove(s.pivot);S.slots=[];fxG.clear()}
function addSlot(obj,x,label,R,it){const p=new THREE.Group();p.position.x=x;p.add(obj);stage.add(p);const s={pivot:p,obj,R,it,label};S.slots.push(s);return s}
function boxOf(o){o.updateMatrixWorld(true);const b=new THREE.Box3();o.traverse(c=>{if(c.isMesh&&!c.userData.hull&&c.visible&&c.geometry){c.geometry.computeBoundingBox();const bb=c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld);b.union(bb)}});return b}
function frame(){stage.updateMatrixWorld(true);const b=boxOf(stage);if(b.isEmpty())return;const c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3());const rad=Math.max(sz.x*.36,sz.y*.62,sz.z*.25,.9);const d=rad/Math.tan(CAM.fov*PI/360)*(CAM.aspect<1?1.45:1.05);
 const dir=(S.slots.length>1?new THREE.Vector3(.12,.26,1):new THREE.Vector3(.5,.32,1)).normalize();CAM.position.copy(c).addScaledVector(dir,d);CAM.near=Math.max(.02,d/200);CAM.far=d*20;CAM.updateProjectionMatrix();if(ctrls){ctrls.target.copy(c);ctrls.update()}else CAM.lookAt(c);
 const fr=Math.max(sz.x,sz.z)*.75+1.4;floor.scale.setScalar(fr);floor.position.x=c.x;
 const sh=SUN.shadow.camera,e=Math.max(sz.x,sz.y,sz.z)*.9+2;sh.left=-e;sh.right=e;sh.top=e;sh.bottom=-e;sh.far=e*6;sh.updateProjectionMatrix();SUN.position.set(c.x+e*.6,e*1.4,e*.7);SUN.target.position.set(c.x,0,0)}
function applyLook(){for(const s of S.slots)s.obj.traverse(o=>{if(!o.isMesh)return;if(o.userData.hull)o.visible=S.outline&&!S.wire;else if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if('wireframe'in m)m.wireframe=S.wire}})}

function load(it,keepClip){S.it=it;disposeStage();const pal=palOf(it);const{G,M,R:rig}=makeModel(it,pal);S.G=G;S.M=M;S.R=rig;
 const main=addSlot(G,0,'main',rig,it);
 $('#tagA').style.display='none';$('#tagB').style.display='none';$('#r5').hidden=true;
 if(S.line&&it.id!=='ref-prime'){const w=boxOf(G).getSize(new THREE.Vector3()).x;const ref=makeModel(ITEMS.find(x=>x.id==='ref-prime'),NCREF.CHP.prime);const gap=Math.max(1.6,w*.55+.9);
  addSlot(ref.G,-gap,'Prime Corinth',ref.R,ITEMS.find(x=>x.id==='ref-prime'));const l2=makeModel(ITEMS.find(x=>x.id==='ref-starr'),NCREF.CHP.starr);addSlot(l2.G,gap,'Starr',l2.R,ITEMS.find(x=>x.id==='ref-starr'))}
 if(S.before&&it.src==='b3')loadBefore(it);
 applyLook();
 const cl=clipsOf(it);if(!keepClip||!cl[S.clip])S.clip=it.hum||cl.idle?'idle':Object.keys(cl)[0];S.t=0;S.pose=null;S.hold=false;
 fillClips();frame();renderInfo();renderPane();
 if(location.hash.slice(1)!==it.id)history.replaceState(null,'','#'+it.id);
 for(const b of document.querySelectorAll('.item'))b.classList.toggle('on',b.dataset.id===it.id)}
function loadBefore(it){const f=$('#r5');$('#r5img').src='r5/'+it.id+'.jpg';f.hidden=false;$('#tagA').style.display='block'}
/* ---------------- animation ---------------- */
function fillClips(){const cl=clipsOf(S.it),sel=$('#clip');sel.innerHTML=Object.keys(cl).map(k=>`<option value="${esc(k)}">${esc(niceClip(k,S.it))}</option>`).join('');sel.value=S.clip;clipNote()}
function niceClip(k,it){if(it.kit3){const K=B3.B3K[it.kit3];if(k.startsWith('ab-')){const a=K.ab.find(x=>'ab-'+x.id===k);if(a)return a.key+' · '+a.name}if(/^c[123]$/.test(k))return'Basic '+k[1]+' · '+K.combo[+k[1]-1][0];if(k==='signature')return'Signature pose'}const kit=it.kit&&S.kits&&S.kits[it.kit];if(kit){for(const c of kit.combo)if(c.clip===k)return'Basic · '+c.name;for(const a of kit.ab)if(a.clip===k)return a.key+' · '+a.name;if(kit.defense.block.clip===k)return'Block · '+k.replace(/-/g,' ');if(kit.defense.roll.clip===k)return'Roll · '+k.replace(/-/g,' ')}
 if(k===it.sig)return'Signature · '+k.replace(/-/g,' ');return k[0].toUpperCase()+k.slice(1).replace(/-/g,' ')}
function clipNote(){const c=clipsOf(S.it)[S.clip];$('#clipNote').textContent=c&&c.fx?'Effect: '+c.fx.fx+(c.rel!=null?' at '+(c.rel*c.d).toFixed(2)+' s':''):''}
function setClip(k){S.clip=k;S.t=0;S.play=true;S.hold=false;$('#play').textContent='Pause';$('#clip').value=k;clipNote();if(S.tab==='pose')renderPane()}
let lastU=0;
function poseFor(it,R,c,u,t){if(it.reset)it.reset(R);if(R&&R.o){const st=Object.assign(PZ(),it.st||{});let p=st;if(c.pose)p=Object.assign({},st,c.pose(u,st));else if(c.k)p=sampleClip(c,u,st);if(S.hold&&S.pose&&it===S.it)p=S.pose;poseApply(R,p);S.cur=p}if(c.proc)c.proc(R,u,t)}

/* ---------------- ability effects ---------------- */
const glowTex=NCK.glowTex();
const sprite=(c,s,op)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:op??.9,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.set(s,s,1);return m};
const addM=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op??.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const FX=[];
function anchorPos(R,G,at){const v=new THREE.Vector3();const o=at==='tipL'?(R.tipL||R.handL):at==='chest'?R.chest:at==='head'?R.head:(R&&R.tip);if(o){o.getWorldPosition(v);return v}G.getWorldPosition(v);v.y+=1;return v}
function spawn(spec,slot){if(!$('#fx').checked||!spec)return;const it=slot.it,R=slot.R,G=slot.obj,s=it.scale||1,c=spec.col||0x4dffc3,r=(spec.r||1.6)*Math.max(1,s*.75);
 const q=new THREE.Quaternion();G.getWorldQuaternion(q);const fwd=new THREE.Vector3(0,0,1).applyQuaternion(q);const base=new THREE.Vector3();G.getWorldPosition(base);const at=anchorPos(R,G,spec.at);
 const add=(o,life,upd)=>{fxG.add(o);FX.push({o,life,age:0,upd})};
 const flatRing=(R0,col,w)=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,64),addM(col,.85));m.rotation.x=-PI/2;m.scale.setScalar(R0);return m};
 switch(spec.fx){
  case'ring':case'wave':case'nova':{const p=base.clone();if(spec.fx==='wave')p.addScaledVector(fwd,.9*s);p.y=.05;const m=flatRing(.2,c);m.position.copy(p);add(m,.8,(f,k)=>{m.scale.setScalar(.2+r*k);m.material.opacity=.85*(1-k)});
   const d=new THREE.Mesh(new THREE.CircleGeometry(1,48),addM(c,.35));d.rotation.x=-PI/2;d.position.copy(p);add(d,.5,(f,k)=>{d.scale.setScalar(.2+r*.8*k);d.material.opacity=.35*(1-k)});
   if(spec.fx==='nova'){const pl=new THREE.Mesh(new THREE.CylinderGeometry(.6*s,.9*s,6*s,24,1,true),addM(c,.4));pl.position.set(p.x,3*s,p.z);add(pl,.9,(f,k)=>{pl.scale.set(1+k,1-k*.5,1+k);pl.material.opacity=.4*(1-k)});for(let i=0;i<18;i++){const sp=sprite(c,.5*s);const a=i/18*PI*2;sp.position.set(p.x,1*s,p.z);add(sp,1,(f,k)=>{sp.position.set(p.x+Math.cos(a)*r*k,(1+2*k)*s,p.z+Math.sin(a)*r*k);sp.material.opacity=1-k})}}break}
  case'ward':{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r*.75,2),addM(c,.25));m.position.copy(at);const w=new THREE.Mesh(new THREE.IcosahedronGeometry(r*.76,1),new THREE.MeshBasicMaterial({color:c,wireframe:true,transparent:true,opacity:.6}));w.position.copy(at);add(m,1.2,(f,k)=>{const e=Math.min(1,k*5);m.scale.setScalar(e);m.material.opacity=.25*(1-k)});add(w,1.2,(f,k)=>{const e=Math.min(1,k*5);w.scale.setScalar(e);w.rotation.y=k*2;w.material.opacity=.6*(1-k)});break}
  case'heal':{const p=base.clone();p.y=.05;const m=flatRing(r,c);m.position.copy(p);add(m,1.4,(f,k)=>{m.rotation.z=k*3;m.material.opacity=.8*Math.sin(k*PI)});for(let i=0;i<16;i++){const sp=sprite(c,.35);const a=Math.random()*PI*2,rr=Math.random()*r;add(sp,1.4,(f,k)=>{sp.position.set(p.x+Math.cos(a)*rr,.2+k*2.2*s,p.z+Math.sin(a)*rr);sp.material.opacity=Math.sin(k*PI)})}break}
  case'beacon':case'pillar':{const p=spec.fx==='beacon'?at.clone().addScaledVector(fwd,1.2*s):base.clone();const h=(spec.fx==='pillar'?7:4)*s;const pl=new THREE.Mesh(new THREE.CylinderGeometry(.25*s*(spec.r||1),.25*s*(spec.r||1),h,20,1,true),addM(c,.5));pl.position.set(p.x,h/2,p.z);add(pl,1.3,(f,k)=>{pl.scale.set(1+Math.sin(k*PI)*1.5,Math.min(1,k*4),1+Math.sin(k*PI)*1.5);pl.material.opacity=.5*(1-k)});
   const m=flatRing(.3,c);m.position.set(p.x,.05,p.z);add(m,1.3,(f,k)=>{m.scale.setScalar(.3+r*k);m.material.opacity=.8*(1-k)});const o=sprite(c,1.4*s);o.position.set(p.x,Math.min(h,at.y+.3),p.z);add(o,1.3,(f,k)=>{o.material.opacity=1-k});break}
  case'bolt':{const sp=sprite(c,(spec.big?1.1:.7)*s),core=new THREE.Mesh(new THREE.OctahedronGeometry((spec.big?.16:.1)*s),new THREE.MeshBasicMaterial({color:0xffffff}));const g=new THREE.Group();g.add(sp,core);g.position.copy(at);add(g,.7,(f,k)=>{g.position.copy(at).addScaledVector(fwd,k*9*s);core.rotation.set(k*20,k*14,0);sp.material.opacity=1-k*.6});for(let i=1;i<5;i++){const t=sprite(c,.45*s,.5);add(t,.7,(f,k)=>{t.position.copy(at).addScaledVector(fwd,Math.max(0,k*9*s-i*.35*s));t.material.opacity=.5*(1-k)})}break}
  case'slash':{const m=new THREE.Mesh(new THREE.TorusGeometry(1.1*s,.06*s,4,32,PI*.9),addM(c,.9));const p=base.clone();p.y=(R&&R.chest?anchorPos(R,G,'chest').y:1.1);m.position.copy(p).addScaledVector(fwd,.3*s);m.rotation.x=PI/2;m.rotation.z=Math.atan2(fwd.x,fwd.z)-PI*.45;add(m,.35,(f,k)=>{m.rotation.z+=.25;m.scale.setScalar(1+k*.4);m.material.opacity=.9*(1-k)});break}
  case'thrust':{const L=r*s;const m=new THREE.Mesh(new THREE.ConeGeometry(.18*s,L,10,1,true),addM(c,.8));m.position.copy(at).addScaledVector(fwd,L/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),fwd);add(m,.4,(f,k)=>{m.material.opacity=.8*(1-k);m.scale.set(1-k*.6,1,1-k*.6)});break}
  case'line':{const L=r*s;const m=new THREE.Mesh(new THREE.BoxGeometry(.5*s,.04,L),addM(c,.7));m.position.copy(base).addScaledVector(fwd,L/2+.4);m.position.y=.06;m.rotation.y=Math.atan2(fwd.x,fwd.z);add(m,.9,(f,k)=>{m.scale.z=Math.min(1,k*5);m.material.opacity=.7*(1-k)});break}
  case'cone':{const L=r*s;const m=new THREE.Mesh(new THREE.ConeGeometry(L*.55,L,24,1,true),addM(c,.35));m.position.copy(at).addScaledVector(fwd,L/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),fwd.clone().negate());add(m,1.1,(f,k)=>{m.material.opacity=.35*Math.sin(k*PI)});break}
  case'dash':{for(let i=0;i<6;i++){const sp=sprite(c,.9*s,.6);const p=base.clone().addScaledVector(fwd,-i*.35*s);p.y=1*s;sp.position.copy(p);add(sp,.5,(f,k)=>{sp.material.opacity=.6*(1-k)*(1-i/6)})}const l=new THREE.Mesh(new THREE.BoxGeometry(.06*s,.06*s,2.4*s),addM(c,.7));l.position.copy(base).addScaledVector(fwd,-1.2*s);l.position.y=1*s;l.rotation.y=Math.atan2(fwd.x,fwd.z);add(l,.4,(f,k)=>{l.material.opacity=.7*(1-k)});break}
  case'burst':{for(let i=0;i<16;i++){const sp=sprite(c,.45*s);const d=new THREE.Vector3(Math.random()-.5,Math.random()-.2,Math.random()-.5).normalize();add(sp,.8,(f,k)=>{sp.position.copy(at).addScaledVector(d,k*1.8*s);sp.material.opacity=1-k})}const o=sprite(c,2*s);o.position.copy(at);add(o,.5,(f,k)=>{o.material.opacity=1-k;o.scale.setScalar(2*s*(1+k))});break}
  case'motes':{for(let i=0;i<12;i++){const sp=sprite(c,.22);const a=i/12*PI*2;add(sp,1.6,(f,k)=>{sp.position.set(at.x+Math.cos(a+k*3)*.35,at.y+k*1.2,at.z+Math.sin(a+k*3)*.35);sp.material.opacity=Math.sin(k*PI)})}break}}}
function tickFx(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.age+=dt;const k=Math.min(1,f.age/f.life);f.upd(f,k);if(k>=1){fxG.remove(f.o);f.o.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});FX.splice(i,1)}}}

/* ---------------- loop ---------------- */
let last=performance.now(),T=0;
function tick(now){requestAnimationFrame(tick);if(window.__advOn){last=now;return}const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 const it=S.it;if(!it)return;const cl=clipsOf(it),c=cl[S.clip]||cl.idle;
 if(S.play)S.t+=dt*S.speed;const loop=c.loop||$('#loop').checked;let u;
 if(loop)u=(S.t%c.d)/c.d;else{u=Math.min(1,S.t/c.d);if(S.t>c.d+.6&&S.play){S.t=0;S.clip=cl.idle?'idle':S.clip;$('#clip').value=S.clip;clipNote()}}
 if(c.rel!=null&&S.play&&!c.loop){const fired=(lastU<c.rel&&u>=c.rel)||(u<lastU&&c.rel<=u);if(fired)spawn(c.fx,S.slots[0])}lastU=u;
 for(const s of S.slots){if(!s.R)continue;if(s===S.slots[0])poseFor(s.it,s.R,c,u,T);else{const rc=(clipsOf(s.it).idle);poseFor(s.it,s.R,rc,(T%rc.d)/rc.d,T)}}
 for(const s of S.slots)s.obj.traverse(o=>{if(o.userData.anim)o.userData.anim(o,T)});
 if(S.turn)for(const s of S.slots)s.pivot.rotation.y+=dt*.35;
 $('#scrub').value=u;$('#time').textContent=(u*c.d).toFixed(2)+' / '+c.d.toFixed(2)+' s';
 tickFx(dt);ring.material.opacity=.4+Math.sin(T*1.5)*.15;if(ctrls)ctrls.update();
 if(S.tagUpd)S.tagUpd();
 if(comp&&S.glow)comp.render();else R.render(SC,CAM)}
requestAnimationFrame(tick);

/* ---------------- shelf ---------------- */
const FILTERS=[['all','All'],['chapter','Chapters'],['enemy','Enemies'],['boss','Boss'],['character','Champions'],['arena','Arena'],['ref','In-game refs']];
$('#filters').innerHTML=FILTERS.map(([k,n])=>`<button class="chip${k==='all'?' on':''}" data-f="${k}" type="button">${n}</button>`).join('');
$('#filters').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;S.filter=b.dataset.f;for(const c of document.querySelectorAll('.chip'))c.classList.toggle('on',c===b);renderList()});
$('#search').addEventListener('input',e=>{S.q=e.target.value.toLowerCase();renderList()});
function renderList(){const groups=[['Book III package',ITEMS.filter(i=>i.src==='b3')],['Game reference shelf',ITEMS.filter(i=>i.src==='ref')]];
 $('#list').innerHTML=groups.map(([g,arr])=>{const f=arr.filter(i=>(S.filter==='all'||i.kind===S.filter)&&(!S.q||(i.name+' '+i.role).toLowerCase().includes(S.q)));if(!f.length)return'';
  return`<div class="grp">${g}</div>`+f.map(i=>`<button class="item${S.it&&S.it.id===i.id?' on':''}" data-id="${i.id}" type="button"><i class="${i.kind}">${i.kind==='ref'?'G':i.ch?toRom(i.ch):''}</i><span><b>${esc(i.name)}</b><small>${KLAB[i.kind]} · ${esc(i.role)}</small></span></button>`).join('')}).join('')||'<p class="note" style="padding:8px">No model matches that search.</p>'}
const toRom=n=>['','I','II','III','IV','V','VI','VII'][n]||n;
$('#list').addEventListener('click',e=>{const b=e.target.closest('.item');if(b)load(ITEMS.find(i=>i.id===b.dataset.id))});

/* ---------------- header info ---------------- */
function renderInfo(){const it=S.it;$('#title').textContent=it.name;const bb=boxOf(S.G).getSize(new THREE.Vector3());
 $('#sub').textContent=it.kind==='chapter'?`Book III · Chapter ${toRom(it.ch)} · ${it.role.split(' · ').pop()} · whole cast and set dressing`:`${KLAB[it.kind]}${it.ch?' · Chapter '+toRom(it.ch):''} · ${it.role} · ${bb.y.toFixed(1)} m tall`;document.title=it.name+' · Book III Workshop'}

/* ---------------- panes ---------------- */
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;S.tab=b.dataset.t;for(const t of document.querySelectorAll('.tab'))t.classList.toggle('on',t===b);if(S.tab!=='pose'&&S.hold){S.hold=false}renderPane()});
function renderPane(){const it=S.it,P=$('#pane');if(!it)return;
 if(S.tab==='design'&&it.kind==='chapter'){const C=B3.B3CH.find(c=>c.num===it.ch);const chip=k=>{const id=KMAP[k],x=ITEMS.find(q=>q.id===id);return x?`<button class="chip mdl" data-go="${id}" type="button">${esc(x.name)}</button>`:`<span class="chip">${esc(k[0].toUpperCase()+k.slice(1))} (in game)</span>`};
  const who=w=>({lexa:'Lexa',ethon:'Ethon',brigid:'Brigid',aequa:'Aequa',mirelle:'Mirelle',kael:'Kael',velis:'Velis',rennick:'Rennick'}[w]||w);
  let h=`<h2>${esc(C.title)}</h2><div class="tags"><span>Book III · Chapter ${toRom(C.num)}</span><span>${esc(C.place)}</span><span>Rec. level ${C.rec}</span><span>${esc(C.len)}</span></div><p>${esc(C.intro)}</p>
  <h3>Cast</h3><div class="cast">${C.npc.map(n=>chip(n[0])).join('')}${C.pool.map(chip).join('')}${chip(C.boss)}</div>
  <h3>Route</h3><ol class="route"><li><b>Entry</b><p>${C.npc.map(n=>`<i>${esc(n[3])}:</i> ${esc(n[5])}`).join('<br>')}</p></li>${C.rooms.map(r=>`<li><b>${r.t==='boss'?'Boss · ':r.t==='rift'?'Rift · ':''}${esc(r.t==='boss'?(ITEMS.find(q=>q.id===KMAP[r.kind])||{}).name||r.kind:r.name.replace(/^the /,'The '))}</b>${r.g?`<span class="note"> ${r.g.map(([k,n])=>n+'× '+esc(((ITEMS.find(q=>q.id===KMAP[k])||{}).name)||k)).join(' · ')}${r.n?' · '+r.n+' rifts':''}${r.hz?' · floor hazards':''}</span>`:''}${r.alt?`<p class="note">Side room: ${esc(r.alt.title)} · ${esc(r.alt.altar)}</p>`:''}${r.say?`<p><i>${who(r.say[0])}:</i> ${esc(r.say[1])}</p>`:''}</li>`).join('')}</ol>
  <h3>Ending</h3><p>${esc(C.outro)}</p><h3>In the hub</h3><p><i>${esc(C.hub[1])}:</i> ${esc(C.hub[3])}</p>`;
  P.innerHTML=h;P.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>load(ITEMS.find(q=>q.id===b.dataset.go)));return}
 if(S.tab==='design'){let h=`<h2>${esc(it.name)}</h2><div class="tags"><span>${KLAB[it.kind]}</span>${it.ch?`<span>Chapter ${toRom(it.ch)}</span>`:''}<span>${esc(it.role)}</span>${it.sig?`<span>Signature: ${esc(it.sig.replace(/-/g,' '))}</span>`:''}</div><p>${esc(it.desc)}</p>`;
  if(it.notes)h+=`<h3>Design notes</h3><div class="cmp"><div class="now"><ul>${it.notes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
  if(it.was)h+=`<h3>What changed from the ChatGPT r5 design</h3><div class="cmp"><div class="was"><b>Where r5 missed</b><ul>${it.was.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="now"><b>Claude r1</b><ul>${it.now.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div><p class="note" style="margin-top:10px">Turn on <b>Before / after</b> to see the r5 model in a corner of the stage while you orbit this one.</p>`;
  const tri=countTri(S.G);h+=`<h3>Build</h3><p class="note">${tri.m} parts · ${tri.t.toLocaleString()} triangles · scale ${it.scale||1}× · ${Object.keys(clipsOf(it)).length} clips. Built with the game’s own primitives and outline hulls, so it drops into the live model factory.</p>`;P.innerHTML=h;return}
 if(S.tab==='palette'){const pal=palOf(it);const roles=Object.keys(it.pal);P.innerHTML=`<h2>Palette</h2><p class="note">Every material in the model reads from these roles, the same way the game’s champion palettes work. Changes are kept in this browser.</p><div class="pal">${roles.map(k=>`<label><input type="color" data-r="${k}" value="${hex(pal[k])}">${esc(B3.MAT_KIND[k]||k)}<code>${hex(pal[k])}</code></label>`).join('')}</div><p style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="palReset" type="button">Reset to design palette</button><button class="btn" id="palCopy" type="button">Copy palette</button></p><h3>Book III colour language</h3><div class="sw">${[['Ivory',0xf2ead8],['Gold',0xffc35a],['Obsidian',0x1e1418],['Ember',0xff3a1a],['Jade',0x4dffc3],['Ink violet',0x6a4ad0]].map(([n,c])=>`<span><i style="background:${hex(c)}"></i>${n}</span>`).join('')}</div><p class="note">Ivory and gold for oath and order, obsidian and ember for the Corinthian dark half, jade for testimony and repair (Book III’s own light), ink violet for empty words and echoes.</p>`;
  let raf=0;P.querySelectorAll('input[type=color]').forEach(inp=>inp.addEventListener('input',()=>{const p=palOf(it);p[inp.dataset.r]=parseInt(inp.value.slice(1),16);inp.nextElementSibling.textContent=inp.value;const diff={};for(const k in p)if(p[k]!==it.pal[k])diff[k]=p[k];store.set('pal.'+it.id,diff);cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>rebuildMain())}));
  $('#palReset').onclick=()=>{store.set('pal.'+it.id,null);rebuildMain();renderPane()};$('#palCopy').onclick=()=>copy(palText(it),'Palette copied');return}
 if(S.tab==='pose'){if(!(S.R&&S.R.o)){P.innerHTML=`<h2>Pose</h2><p>${esc(it.name)} is not on the humanoid rig, so it is animated by its own procedural clips instead of pose keys. Use the clip list and scrubber under the stage to step through them.</p>`;return}
  const p=S.pose||Object.assign({},S.cur||PZ());const L={h:'Height',bx:'Body pitch',by:'Body turn',bz:'Body roll',cx:'Chest pitch',cy:'Chest twist',cz:'Chest lean',hx:'Head nod',hy:'Head turn',Rx:'R arm raise',Ry:'R arm swing',Rz:'R arm out',re:'R elbow',Lx:'L arm raise',Ly:'L arm swing',Lz:'L arm out',le:'L elbow',rl:'R leg',ll:'L leg',rk:'R knee',lk:'L knee',wx:'R wrist',wy:'R wrist turn',wz:'R wrist roll',vx:'L wrist'};
  P.innerHTML=`<h2>Pose</h2><p class="note">These are the game’s own pose keys (the same ones every champion clip uses). Moving a slider freezes the clip and holds your pose; copy it straight into a clip key or a stance.</p><p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn${S.hold?' on':''}" id="pHold" type="button">${S.hold?'Holding pose':'Hold current frame'}</button><button class="btn" id="pCopy" type="button">Copy pose</button><button class="btn" id="pStance" type="button">Load stance</button></p><div style="display:grid;gap:6px;margin-top:8px">${NCK.PK.map(k=>`<div class="sl"><span title="${k}">${L[k]||k}</span><input type="range" min="${k==='h'?-.7:-3.2}" max="${k==='h'?.4:3.2}" step=".01" value="${(+p[k]||0).toFixed(2)}" data-k="${k}" aria-label="${L[k]||k}"><output>${(+p[k]||0).toFixed(2)}</output></div>`).join('')}</div>`;
  P.querySelectorAll('input[type=range]').forEach(r=>r.addEventListener('input',()=>{if(!S.hold){S.pose=Object.assign({},S.cur);S.hold=true;S.play=false;$('#play').textContent='Play';$('#pHold').classList.add('on');$('#pHold').textContent='Holding pose'}S.pose[r.dataset.k]=+r.value;r.nextElementSibling.textContent=(+r.value).toFixed(2)}));
  $('#pHold').onclick=()=>{S.hold=!S.hold;if(S.hold){S.pose=Object.assign({},S.cur);S.play=false;$('#play').textContent='Play'}else{S.play=true;$('#play').textContent='Pause'}renderPane()};
  $('#pCopy').onclick=()=>{const q=S.hold?S.pose:S.cur;const o={};for(const k of NCK.PK)if(Math.abs(q[k]||0)>.004)o[k]=+(+q[k]).toFixed(2);copy(JSON.stringify(o).replace(/"(\w+)":/g,'$1:'),'Pose copied')};
  $('#pStance').onclick=()=>{S.pose=Object.assign(PZ(),it.st||{});S.hold=true;S.play=false;$('#play').textContent='Play';renderPane()};return}
 if(S.tab==='kit'&&it.kit3){const K=B3.B3K[it.kit3],st=K.st,cl=clipsOf(it);
  P.innerHTML=`<h2>${esc(K.name)}</h2><div class="tags"><span>${esc(K.title)}</span><span>${esc(K.role)}</span></div><p class="note">${esc(K.lex)}</p><div class="stats">${[['HP',st[0]],['Armor',st[1]],['Phys',st[2]],['Magic',st[3]],['Move',st[4]],['Atk spd',st[5]],['Mana',K.mana],['Regen',K.mrate]].map(([n,v])=>`<div><b>${esc(v)}</b><small>${n}</small></div>`).join('')}</div>
   <h3>Passive · ${esc(K.passive.name)}</h3><p>${esc(K.passive.description)}</p>
   <h3>Basic combo</h3>${K.combo.map((c,i)=>`<div class="ab"><header><kbd>${i+1}</kbd><b>${esc(c[0])}</b><button class="btn play" data-c="c${i+1}" type="button">Play</button></header><p>${esc(c[4])}</p></div>`).join('')}
   <h3>Abilities</h3>${K.ab.map(a=>`<div class="ab"><header><kbd>${esc(a.key)}</kbd><b>${esc(a.name)}</b><span class="meta">${a.cd}s · ${a.mp} mp</span><button class="btn play" data-c="ab-${esc(a.id)}" type="button">Play</button></header><p>${esc(a.desc)}</p></div>`).join('')}`;
  P.querySelectorAll('.play').forEach(b=>b.onclick=()=>{if(cl[b.dataset.c])setClip(b.dataset.c);else toast('Clips are still loading')});return}
 if(S.tab==='kit'){const kit=it.kit&&S.kits&&S.kits[it.kit];const cl=clipsOf(it);
  if(!kit){P.innerHTML=`<h2>Moves</h2><p class="note">${it.kind==='arena'?'Arena pieces have an idle loop and an activation sequence.':'Enemy and boss move sets. Press play to preview each one with its effect.'}</p>${Object.keys(cl).map(k=>`<div class="ab"><header><b>${esc(niceClip(k,it))}</b><span class="meta">${cl[k].d.toFixed(2)} s</span><button class="btn play" data-c="${esc(k)}" type="button">Play</button></header></div>`).join('')}`}
  else{const st=kit.st;P.innerHTML=`<h2>${esc(kit.name)}</h2><div class="tags"><span>${esc(kit.role)}</span></div><div class="stats">${[['HP',st.hp],['Armor',st.armor],['Phys',st.phys],['Magic',st.magic],['Move',st.move],['Atk spd',st.as],['Mana',kit.mana],['Regen',kit.mrate]].map(([n,v])=>`<div><b>${esc(v)}</b><small>${n}</small></div>`).join('')}</div>
   <h3>Passive · ${esc(kit.passive.name)}</h3><p>${esc(kit.passive.description)}</p>
   <h3>Signature</h3><div class="ab"><header><b>${esc(niceClip(it.sig,it))}</b><button class="btn play" data-c="${esc(it.sig)}" type="button">Play</button></header></div>
   <h3>Basic combo</h3>${kit.combo.map((c,i)=>`<div class="ab"><header><kbd>${i+1}</kbd><b>${esc(c.name)}</b><span class="meta">${c.damage} dmg</span><button class="btn play" data-c="${esc(c.clip)}" type="button">Play</button></header><p>${esc(c.description)}</p></div>`).join('')}
   <h3>Defense</h3><div class="ab"><header><kbd>Q</kbd><b>Block</b><button class="btn play" data-c="${esc(kit.defense.block.clip)}" type="button">Play</button></header><p>${esc(kit.defense.block.description)}</p></div><div class="ab"><header><kbd>R</kbd><b>Roll</b><button class="btn play" data-c="${esc(kit.defense.roll.clip)}" type="button">Play</button></header><p>${esc(kit.defense.roll.description)}</p></div>
   <h3>Abilities</h3>${kit.ab.map(a=>`<div class="ab"><header><kbd>${esc(a.key)}</kbd><b>${esc(a.name)}</b><span class="meta">${a.cd}s · ${a.mp} mp</span><button class="btn play" data-c="${esc(a.clip)}" type="button">Play</button></header><p>${esc(a.description)}</p></div>`).join('')}
   <h3>Kit lineage</h3><p class="note">${kit.lineage.map(esc).join(' · ')}</p>`}
  P.querySelectorAll('.play').forEach(b=>b.onclick=()=>{if(cl[b.dataset.c])setClip(b.dataset.c);else toast('No clip named '+b.dataset.c)});return}
 if(S.tab==='code'){const src=codeOf(it);P.innerHTML=`<h2>Model code</h2><p class="note">${it.src==='ref'?'The live game builder for this champion.':'Drop-in builder written in the game’s modelling language (B, Bx, Cy, Co, Sp, Oc, Tr, humanoid, cmFinish). “Copy model pack” in the header copies the whole Book III file.'}</p><p><button class="btn pri" id="cCopy" type="button">Copy this model</button></p><pre><code>${esc(src)}</code></pre>`;$('#cCopy').onclick=()=>copy(src,'Model code copied')}}
function palText(it){const p=palOf(it);return'{'+Object.keys(p).map(k=>k+':0x'+(p[k]>>>0).toString(16).padStart(6,'0')).join(',')+'}'}
function codeOf(it){let s=`/* ${it.name} — palette */\nconst PAL=${palText(it)};\n\n`+it.build.toString();if(it.st)s+=`\n\n/* stance */\nconst STANCE=${JSON.stringify(it.st).replace(/"(\w+)":/g,'$1:')};`;return s}
function countTri(G){let m=0,t=0;G.traverse(o=>{if(o.isMesh&&!o.userData.hull){m++;const g=o.geometry;t+=Math.round((g.index?g.index.count:g.attributes.position.count)/3)}});return{m,t}}
function rebuildMain(){const it=S.it,slot=S.slots[0];const{G,M,R:rig}=makeModel(it,palOf(it));G.position.copy(slot.obj.position);slot.pivot.remove(slot.obj);slot.pivot.add(G);slot.obj=G;slot.R=rig;S.G=G;S.M=M;S.R=rig;applyLook()}
function copy(t,msg){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(msg),()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg)}catch(e){toast('Copy was blocked')}ta.remove()})}

/* ---------------- controls ---------------- */
$('#clip').addEventListener('change',e=>setClip(e.target.value));
$('#play').onclick=()=>{S.play=!S.play;if(S.play)S.hold=false;$('#play').textContent=S.play?'Pause':'Play'};
$('#restart').onclick=()=>{S.t=0;lastU=0;S.play=true;S.hold=false;$('#play').textContent='Pause'};
$('#speed').onchange=e=>S.speed=+e.target.value;
$('#scrub').addEventListener('input',e=>{const c=clipsOf(S.it)[S.clip];S.play=false;S.hold=false;$('#play').textContent='Play';S.t=+e.target.value*c.d*.9999});
const tg=(id,key,fn)=>$(id).onclick=()=>{S[key]=!S[key];$(id).classList.toggle('on',S[key]);$(id).setAttribute('aria-pressed',S[key]);fn&&fn()};
tg('#tTurn','turn',()=>{if(!S.turn)for(const s of S.slots)s.pivot.rotation.y=0});tg('#tOut','outline',applyLook);tg('#tBloom','glow');tg('#tWire','wire',applyLook);
tg('#tLine','line',()=>{if(S.line&&S.before){S.before=false;$('#tBefore').classList.remove('on')}load(S.it,true)});
tg('#tBefore','before',()=>{if(S.it.src!=='b3'){toast('Before / after is for Book III models');S.before=false;$('#tBefore').classList.remove('on');return}if(S.before&&S.line){S.line=false;$('#tLine').classList.remove('on')}load(S.it,true)});
$('#tFrame').onclick=frame;
$('#tSnap').onclick=()=>{if(comp&&S.glow)comp.render();else R.render(SC,CAM);$('#snapImg').src=R.domElement.toDataURL('image/png');$('#snapDlg').showModal()};
$('#exportBtn').onclick=()=>{if(S.pack)copy(S.pack,'Book III model pack copied');else fetch('book3-models.js').then(r=>r.text()).then(t=>{S.pack=t;copy(t,'Book III model pack copied')},()=>toast('Could not read the model pack'))};
fetch('book3-models.js').then(r=>r.text()).then(t=>S.pack=t).catch(()=>{});
fetch('kits.json').then(r=>r.json()).then(j=>{S.kits={};for(const c of j.champions)S.kits[c.id]=c;if(S.it){fillClips();if(S.tab==='kit')renderPane()}}).catch(()=>{});
addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;if(e.key===' '){e.preventDefault();$('#play').click()}if(e.key==='f'||e.key==='F')frame();if(e.key==='ArrowDown'||e.key==='ArrowUp'){const vis=[...document.querySelectorAll('.item')];const i=vis.findIndex(b=>b.dataset.id===S.it.id);const n=vis[(i+(e.key==='ArrowDown'?1:-1)+vis.length)%vis.length];if(n){e.preventDefault();n.click();n.focus()}}});

/* ---------------- story & style guide ---------------- */
const CH=[[1,'The Unkept Door','A promise opens a workshop but its maker never arrives.','Knowing and becoming','Promissor · Oathbound Husk · Idle Apprentice · Vowling · Lexa · Rennick'],[2,'The Echo Market','The Cantors trade polished accounts of deeds never completed.','Attention and self-knowledge','Polyphon · Mirror Cantor · Gilded Barker · Murmur · Ethon · Velis'],[3,'The Identical Rule','Ledger Wardens impose one verdict on people with unequal capacity.','Judgment in context: when consistency stops being fair','Aequivar, the Concordant · Ledger Warden · Witness Moth · Contrition Golem · Concordance Gate · Aequa · Mirelle · Kael'],[4,'The Witness Garden','A garden of unspoken testimony, ruled by the first witness the court ever silenced.','Voice under pressure (Parrhecura)','Silentia, the Hush Regent · Hushwarden · Briar Sentinel · Quietling · Velis · Ethon · Aequa'],[5,'The Work of Repair','The Oathsmiths answer every broken promise with a bigger one; Lexa mends hers a plank at a time.','Error and repair (Reparastantia)','Magnifex, the Grand Vow · Oathsmith · Vow Anvil · Gilder · Shardling · Rennick · Lexa · Kael'],[6,'The Unbought Pardon','The Pardon Exchange sells forgiveness without change; Lexa burns hers and Ethon will not sell his testimony.','Responsibility without the reward of forgiveness','Venial, the Pardon-Seller · Indulgent · Absolver · Penitent · Lexa · Ethon · Velis · Rennick'],[7,'The Concordant Trial','The certainty Aequivar set down stands up on its own; Aequivar stands trial beside you.','Does the will to be righteous survive the duty to revise itself?','Absolon, the Unrevised · Fixed Rule · Edict · Aequivar (ally) · the whole Book III company']];
$('#storyBody').innerHTML=`<h2>Ethopraxia · The Sembalist Perspective</h2><p class="note">Book III asks whether character is the principles held, the actions taken, or the consistency between the two. Each chapter tests one disposition from the Living Lexicon in a community workshop with ordinary stakes.</p>${CH.map(c=>`<div class="chap"><em>${toRom(c[0])}</em><div><b>${esc(c[1])}</b><p>${esc(c[2])}</p><p>Inquiry: ${esc(c[3])}</p><p>Models: ${esc(c[4])}</p></div></div>`).join('')}
<h3 style="margin-top:16px">How the models carry the story</h3><p class="note">The two champions are the Lexicon’s workshop viewpoints. Lexa is the well-intentioned over-promiser who learns to make smaller, honest commitments, so she literally builds her promises. Ethon is the affected participant who gives consequences a voice, so their lantern and records show what happened. The Ledger Warden is the steady but rigid participant: reliable, and blind to circumstance. Aequivar, met in Chapter III, is perfect balance that has stopped revising itself; he leaves the court to learn to weigh again. The five new champions each carry one Lexicon idea into play: Velis (Parrhecura), Rennick (Reparastantia), Mirelle (Ethotransia), Aequa (Aequicrescence) and Kael (Enduracura).</p>
<h3>Style rules this package follows</h3><p class="note">Built from the game’s own primitives with black inverted-hull outlines and flat shading. Champions use the game rig and proportions (2.0 m, 0.36 m head), so they stand in line with Starr, Lucia and the Prime Corinth. Every part does one readable job at arena distance: one silhouette idea per model, glow kept to eyes, edges and sigils. The Corinthian lineage (feathered and membrane wings, ivory/obsidian split, gold and ember) carries into Aequivar, and jade is Book III’s new light.</p>
<div class="sw">${[['Ivory',0xf2ead8],['Gold',0xffc35a],['Obsidian',0x1e1418],['Ember',0xff3a1a],['Jade',0x4dffc3],['Ink violet',0x6a4ad0],['Copper',0xe7924e]].map(([n,c])=>`<span><i style="background:${hex(c)}"></i>${n}</span>`).join('')}</div>
<p style="margin-top:14px"><button class="btn" type="button" onclick="this.closest('dialog').close()">Close</button></p>`;
$('#storyBtn').onclick=()=>$('#story').showModal();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d)d.close()});

/* ---------------- boot ---------------- */
{const sel=$('#light');sel.innerHTML=Object.entries(LIGHTS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');const k0=store.get('light')||'night';sel.value=k0;setLight(k0);sel.onchange=()=>setLight(sel.value)}
renderList();
const pick=()=>ITEMS.find(i=>i.id===location.hash.slice(1))||ITEMS.find(i=>i.id==='aequivar');
addEventListener('hashchange',()=>{const it=pick();if(it&&it!==S.it)load(it)});
resize();load(pick());
window.WS={S,load,ITEMS,frame,setClip,spawn,CAM,boxOf,stage};
}
