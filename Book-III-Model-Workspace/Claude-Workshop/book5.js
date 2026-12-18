/* =====================================================================================================
   BOOK V · THE AETHER — the concept window. Its own section of the workshop (🐉 Book V in the header), with its own
   stage, clips and ability effects, built on the Book IV window. Reads B5M (models) and B5D (story, kits, levels).
   Adds the Draco Warrior's transformation, Aether effects, the primordial spirits, the dragons and level maps.
   ===================================================================================================== */
(()=>{
const {PI,PZ,poseApply,ez}=NCK;const TAU=PI*2;const M5=B5M,D5=B5D;
const $=(s,r)=>(r||document).querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
const ROM=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII'][n]||n;
/* ---------------------------------------------------------------- style */
const css=document.createElement('style');css.textContent=`
#b5{--hdr:69px;--br:#ff9a4a;--cy:#c79bff;--ne:#b04dff;--iv:#f4f0ff;--mu:#b4a8d0;--ln:rgba(200,160,255,.22);position:fixed;left:0;right:0;bottom:0;top:var(--hdr);z-index:20;display:grid;grid-template-columns:210px minmax(0,1fr);
 background:radial-gradient(1200px 600px at 80% -10%,rgba(176,77,255,.18),transparent),radial-gradient(900px 500px at 0% 110%,rgba(255,138,42,.14),transparent),linear-gradient(180deg,#120a2a,#1a0f30 60%,#24122a);color:var(--iv);font:15px/1.5 Rajdhani,system-ui,sans-serif}
#b5[hidden]{display:none}#b5 h1,#b5 h2,#b5 h3,#b5 h4{font-family:Cinzel,Georgia,serif;margin:0;line-height:1.1}
#b5 .nav{display:flex;flex-direction:column;gap:4px;padding:14px 10px;border-right:1px solid var(--ln);background:rgba(6,8,24,.5);overflow:auto}
#b5 .nav .bk{padding:4px 8px 12px}#b5 .nav .bk small{display:block;font:700 11px Rajdhani;letter-spacing:.24em;color:var(--br)}#b5 .nav .bk b{display:block;font:700 22px Cinzel;letter-spacing:.06em;background:linear-gradient(90deg,#fff3e6,#ff9a4a 45%,#c79bff);-webkit-background-clip:text;background-clip:text;color:transparent}#b5 .nav .bk span{font-size:12.5px;color:var(--mu)}
#b5 .nav button{all:unset;cursor:pointer;padding:9px 12px;border-radius:10px;font-weight:600;font-size:15px;color:#d9def0;display:flex;gap:9px;align-items:center}#b5 .nav button:hover{background:rgba(255,255,255,.05)}#b5 .nav button.on{background:linear-gradient(90deg,rgba(255,138,42,.28),rgba(176,77,255,.12));color:#fff;box-shadow:inset 3px 0 0 var(--br)}#b5 .nav button:focus-visible{outline:2px solid var(--cy)}
#b5 .nav .note{margin-top:auto;padding:10px 8px;font-size:12.5px;color:var(--mu);border-top:1px solid var(--ln)}
#b5 .main{overflow:auto;min-height:0}
#b5 .mp{display:grid;grid-template-columns:250px minmax(0,1fr) 410px;height:100%;min-height:0}
#b5 .lst{overflow:auto;padding:12px 10px;border-right:1px solid var(--ln)}#b5 .lst h4{font:700 11px Rajdhani;letter-spacing:.22em;color:var(--br);margin:4px 6px 8px}
#b5 .it{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%;padding:7px 8px;border-radius:12px;margin-bottom:4px;border:1px solid transparent}#b5 .it:hover{background:rgba(255,255,255,.04)}#b5 .it.on{border-color:var(--br);background:rgba(200,145,58,.12)}#b5 .it:focus-visible{outline:2px solid var(--cy)}
#b5 .it img,#b5 .it .ph{width:52px;height:52px;border-radius:10px;object-fit:cover;background:radial-gradient(circle at 50% 30%,#2a3a7a,#0a0e26);flex:none}#b5 .it b{display:block;font-size:15px;color:#fff;line-height:1.15}#b5 .it small{color:var(--mu);font-size:12.5px}
#b5 .sc{display:flex;flex-direction:column;min-height:0;min-width:0}#b5 .stg{position:relative;flex:1;min-height:300px;overflow:hidden}#b5 .stg canvas{display:block;width:100%!important;height:100%!important;position:absolute;inset:0;z-index:0}#b5 .stg>div{z-index:2}
#b5 .stg .cap{position:absolute;left:14px;top:12px;pointer-events:none;text-shadow:0 2px 10px rgba(0,0,0,.6)}#b5 .stg .cap small{font:700 11px Rajdhani;letter-spacing:.22em;color:var(--br)}#b5 .stg .cap h2{font-size:26px;color:#fff}#b5 .stg .cap span{color:#cfe8ff;font-size:14px}
#b5 .stg .now{position:absolute;right:12px;top:12px;padding:5px 10px;border-radius:999px;background:rgba(6,8,24,.7);border:1px solid var(--ln);font-weight:700;font-size:13px;color:var(--cy);pointer-events:none}
#b5 .clips{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-top:1px solid var(--ln);background:rgba(6,8,24,.45)}
#b5 .clips button{all:unset;cursor:pointer;padding:6px 11px;border-radius:9px;border:1px solid var(--ln);font-weight:700;font-size:13.5px;color:#dfe6ff;background:rgba(255,255,255,.04)}#b5 .clips button:hover{border-color:var(--cy)}#b5 .clips button.ab{border-color:rgba(200,145,58,.6);color:#ffe2a8}#b5 .clips button.on{background:var(--br);color:#1a1206;border-color:var(--br)}#b5 .clips button:focus-visible{outline:2px solid var(--cy)}
#b5 .clips .lab{font:700 11px Rajdhani;letter-spacing:.2em;color:var(--mu);align-self:center;margin-right:4px}
#b5 .dt{overflow:auto;padding:16px 18px 24px;border-left:1px solid var(--ln);background:rgba(6,8,24,.35)}
#b5 .dt .kick{font:700 11px Rajdhani;letter-spacing:.24em;color:var(--br)}#b5 .dt h2{font-size:27px;color:#fff;margin:3px 0 2px}#b5 .dt .sub{color:var(--cy);font-weight:600}
#b5 .dt p{margin:8px 0;color:#dbe2f2}#b5 .dt h4{font:700 12px Rajdhani;letter-spacing:.22em;color:var(--br);margin:16px 0 8px}
#b5 .ab-r{display:grid;grid-template-columns:38px 1fr;gap:10px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.06);margin-bottom:6px;cursor:pointer}#b5 .ab-r:hover{border-color:rgba(90,216,255,.5)}
#b5 .ab-r .k{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;font:800 15px Cinzel;color:#1a1206;background:linear-gradient(160deg,#ffe2a8,#c8913a)}#b5 .ab-r .k.p{background:linear-gradient(160deg,#bfefff,#4a8aff);color:#061226}
#b5 .ab-r b{color:#fff}#b5 .ab-r small{display:block;color:var(--mu);font-size:13px;line-height:1.4;margin-top:2px}#b5 .ab-r i{font-style:normal;color:var(--cy);font-weight:700;font-size:12.5px;float:right}
#b5 .tags{display:flex;flex-wrap:wrap;gap:5px}#b5 .tags span{padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-size:13px;font-weight:600}
#b5 ul.bl{margin:6px 0;padding-left:18px;color:#dbe2f2}#b5 ul.bl li{margin:3px 0}
#b5 .ph3{display:grid;gap:6px}#b5 .ph3 div{padding:8px 10px;border-radius:10px;border-left:3px solid var(--cy);background:rgba(255,255,255,.035)}#b5 .ph3 div:nth-child(2){border-color:#ffb347}#b5 .ph3 div:nth-child(3){border-color:var(--ne)}#b5 .ph3 b{display:block;color:#fff}
#b5 .sb{display:grid;gap:8px}#b5 .fr{position:relative;padding:12px 14px 12px 48px;border-radius:14px;background:linear-gradient(160deg,rgba(90,216,255,.1),rgba(200,145,58,.08));border:1px solid rgba(255,255,255,.08)}#b5 .fr .n{position:absolute;left:12px;top:10px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 13px Cinzel;background:var(--br);color:#1a1206}#b5 .fr b{color:#fff}#b5 .fr p{margin:3px 0 0;font-size:14px}
#b5 .quote{padding:12px 14px;border-radius:12px;background:rgba(255,230,160,.07);border-left:3px solid #ffe6a0;font-style:italic;color:#f4ecd8}
#b5 .ov{display:grid;grid-template-rows:minmax(360px,58vh) auto}#b5 .ov .stg{min-height:360px}
#b5 .ov .hero{position:absolute;left:0;right:0;bottom:0;padding:26px max(3vw,20px) 22px;background:linear-gradient(0deg,rgba(8,10,30,.94),rgba(8,10,30,.55) 60%,transparent);pointer-events:none}
#b5 .ov .hero small{font:700 12px Rajdhani;letter-spacing:.3em;color:var(--br)}#b5 .ov .hero h1{font-size:clamp(36px,6vw,64px);letter-spacing:.04em;background:linear-gradient(90deg,#fff6dc,#ffc35a 45%,#5ad8ff 75%,#ff4fd8);-webkit-background-clip:text;background-clip:text;color:transparent}#b5 .ov .hero p{margin:4px 0 0;font-size:17px;color:#e6ecff;max-width:760px}
#b5 .ovb{padding:22px max(3vw,20px) 40px;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:26px}#b5 .ovb p{color:#dbe2f2;font-size:16px;margin:0 0 12px}
#b5 .th4{display:grid;grid-template-columns:1fr 1fr;gap:10px}#b5 .th4 div{padding:12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}#b5 .th4 i{font-style:normal;font-size:24px}#b5 .th4 b{display:block;color:#fff;margin:2px 0}#b5 .th4 span{font-size:13.5px;color:var(--mu)}
#b5 .chs{grid-column:1/-1;display:grid;grid-template-columns:repeat(7,minmax(150px,1fr));gap:10px;overflow-x:auto;padding-bottom:6px}
#b5 .chc{all:unset;box-sizing:border-box;cursor:pointer;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.1);background:#0a0e26;display:flex;flex-direction:column}#b5 .chc:hover{border-color:var(--br)}#b5 .chc:focus-visible{outline:2px solid var(--cy)}
#b5 .chc .im{height:110px;position:relative}#b5 .chc .im img{width:100%;height:100%;object-fit:cover}#b5 .chc .im em{position:absolute;left:8px;top:6px;font:800 22px Cinzel;font-style:normal;color:rgba(255,255,255,.85);text-shadow:0 2px 8px rgba(0,0,0,.6)}
#b5 .chc .tx{padding:8px 10px 10px}#b5 .chc b{display:block;color:#fff;font-family:Cinzel;font-size:14px;line-height:1.2}#b5 .chc small{color:var(--mu);font-size:12.5px}
#b5 .sec{font:700 12px Rajdhani;letter-spacing:.26em;color:var(--br);margin:0 0 10px}
#b5 .sw{display:flex;flex-wrap:wrap;gap:8px}#b5 .sw span{width:88px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,.1);font-size:12px;text-align:center}#b5 .sw span i{display:block;height:46px}
#b5 table.tj{width:100%;border-collapse:collapse;font-size:14.5px}#b5 table.tj td{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:top}#b5 table.tj td:first-child{color:var(--mu);width:48%}#b5 table.tj td:last-child{color:#fff}
#b5 .pg{padding:14px 16px;border-radius:12px;background:linear-gradient(180deg,#f3ead2,#e2d4ae);color:#2a2014;margin-bottom:10px}#b5 .pg b{font-family:Cinzel;font-size:16px}#b5 .pg i{display:block;font-size:13px;color:#6a4a2a;margin-bottom:6px}#b5 .pg p{margin:0;font:15px/1.55 Georgia,serif;color:#2a2014}
#b5 .lore{padding:22px max(3vw,20px) 40px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px}#b5 .lore section{min-width:0}
#b5 .emo{display:grid;grid-template-columns:1fr 1fr;gap:6px}#b5 .emo button{all:unset;cursor:pointer;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}#b5 .emo button:hover{border-color:var(--cy)}#b5 .emo b{display:block;color:#fff;font-size:14px}#b5 .emo small{color:var(--mu);font-size:12px}
#b5 .emob{all:unset;cursor:pointer;position:absolute;right:12px;bottom:12px;z-index:3;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:rgba(6,8,24,.75);border:1px solid var(--br)}#b5 .emob:hover{background:rgba(200,145,58,.3)}
#b5 .wheel{position:absolute;inset:0;z-index:4;background:radial-gradient(circle at 50% 50%,rgba(6,8,24,.55),rgba(6,8,24,.2) 60%,transparent)}#b5 .wheel[hidden]{display:none}#b5 .wheel button{all:unset;cursor:pointer;position:absolute;transform:translate(-50%,-50%);padding:8px 12px;border-radius:999px;background:rgba(12,16,40,.92);border:1px solid var(--br);font-weight:700;font-size:13.5px;color:#fff;white-space:nowrap}#b5 .wheel button:hover{background:var(--br);color:#1a1206}#b5 .wheel .hub{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:92px;height:92px;border-radius:50%;display:grid;place-items:center;text-align:center;font:700 12px Cinzel;letter-spacing:.1em;color:var(--br);background:rgba(6,8,24,.85);border:2px solid var(--br);align-content:center}#b5 .wheel .hub small{display:block;font:600 10px Rajdhani;color:var(--mu);letter-spacing:0}
#b5 .scl{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}#b5 .scl span{padding:5px 10px;border-radius:10px;background:rgba(255,79,216,.1);border:1px solid rgba(255,79,216,.35);font-weight:700;font-size:13px}
#b5 .hint{font-size:12.5px;color:var(--mu);padding:0 12px 10px}
@media(max-width:1180px){#b5 .mp{grid-template-columns:220px minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}#b5 .mp .dt{grid-column:1/-1;border-left:0;border-top:1px solid var(--ln);overflow:visible}#b5 .mp{height:auto;min-height:100%}#b5 .sc{height:auto}#b5 .stg{flex:none;height:min(62vh,600px)}}
@media(max-width:760px){#b5{grid-template-columns:1fr;grid-template-rows:auto 1fr}#b5 .nav{flex-direction:row;overflow-x:auto;padding:6px;border-right:0;border-bottom:1px solid var(--ln)}#b5 .nav .bk,#b5 .nav .note{display:none}#b5 .nav button{white-space:nowrap;padding:8px 10px;font-size:14px}
 #b5 .mp{grid-template-columns:1fr}#b5 .lst{display:flex;gap:6px;overflow-x:auto;border-right:0;border-bottom:1px solid var(--ln);padding:8px}#b5 .lst h4{display:none}#b5 .it{width:auto;flex:none;padding:5px}#b5 .it span{display:none}#b5 .sc{height:auto}#b5 .stg{flex:none;height:48vh;min-height:280px}
 #b5 .ovb,#b5 .lore{grid-template-columns:1fr}#b5 .th4{grid-template-columns:1fr}}
`;document.head.appendChild(css);

/* ---------------------------------------------------------------- shell */
const sec=document.createElement('section');sec.id='b5';sec.hidden=true;sec.setAttribute('aria-label','Book V concept');
sec.innerHTML=`<nav class="nav" aria-label="Book V"><div class="bk"><small>BOOK V · THE AETHER</small><b>Draco Warriors</b><span>and the Order of the Flaritivan Dragons</span></div>
 <button data-p="over" class="on">🐉 Overview</button><button data-p="pref">🕯 Preface</button><button data-p="ch">🗺 Chapters</button><button data-p="war">🔥 The Draco Warrior</button><button data-p="champ5">🛡 New champions</button><button data-p="spirit">✴ Primordial spirits</button><button data-p="dragon">🐲 Dragons of the Aether</button><button data-p="foe">👾 Enemies</button><button data-p="boss">👑 Bosses</button><button data-p="npc">👥 Characters</button><button data-p="kit">🪶 Aether kit</button><button data-p="lvl">🧭 Level designs</button><button data-p="story">📖 Story</button><button data-p="lore">📜 Art &amp; lore</button>
 <div class="note">Starter pack for Book V: every model is built from the game’s own primitives and animates itself. Preview it, then we port it as we did Book IV.</div></nav><div class="main" id="b5m"></div>`;
document.body.appendChild(sec);
const hdr=$('header.top');const setH=()=>sec.style.setProperty('--hdr',(hdr?hdr.offsetHeight:69)+'px');addEventListener('resize',setH);
const btn=document.createElement('button');btn.className='btn';btn.id='b5Btn';btn.type='button';btn.textContent='🐉 Book V';const advB=$('#b4Btn')||$('#advBtn');
if(advB)advB.after(btn);else (hdr||document.body).appendChild(btn);
const appEl=$('main.app');let OPEN=false;
function show(on){setH();OPEN=on;if(on&&window.ADVW&&$('#adv')&&!$('#adv').hidden)ADVW.showAdv(false);if(on&&window.B4W&&$('#b4')&&!$('#b4').hidden)B4W.show(false);sec.hidden=!on;if(appEl)appEl.style.display=on?'none':'';window.__advOn=on;btn.classList.toggle('on',on);btn.textContent=on?'← Book III models':'🐉 Book V';if(on){go(cur||'over');loop()}}
btn.onclick=()=>show(!OPEN);for(const id of['#advBtn','#b4Btn']){const o=$(id);if(o)o.addEventListener('click',()=>{if(OPEN)show(false)},true)}
let cur=null;const main=$('#b5m');sec.querySelector('.nav').addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(b)go(b.dataset.p)});

/* ---------------------------------------------------------------- the stage */
const R=new THREE.WebGLRenderer({antialias:true,alpha:false});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.85;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const SC=new THREE.Scene(),CAM=new THREE.PerspectiveCamera(36,1,.1,1200);CAM.position.set(5,3,8);
const CT=new THREE.OrbitControls(CAM,R.domElement);CT.enableDamping=true;CT.dampingFactor=.08;CT.target.set(0,1.2,0);CT.maxPolarAngle=PI*.495;
const dome=M5.skyDome(0x1a1040,0xff9a6a);SC.add(dome);SC.fog=new THREE.Fog(0x8a6aa8,60,420);
SC.add(new THREE.HemisphereLight(0xcfe4ff,0x4a3a5a,.55));const key=new THREE.DirectionalLight(0xffe2c0,1.35);key.position.set(6,10,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=key.shadow.camera.bottom=-12;key.shadow.camera.right=key.shadow.camera.top=12;SC.add(key);
const rim=new THREE.DirectionalLight(0xb04dff,1);rim.position.set(-6,5,-8);SC.add(rim);const fill=new THREE.PointLight(0xff8a2a,.7,30);fill.position.set(4,2,-4);SC.add(fill);
const plat=new THREE.Group();SC.add(plat);{const s=new THREE.MeshStandardMaterial({color:0xa898bc,roughness:.85,flatShading:true}),b=new THREE.MeshStandardMaterial({color:0xffd27a,metalness:.7,roughness:.3,flatShading:true}),g=new THREE.MeshBasicMaterial({color:0xb04dff});
 const top=new THREE.Mesh(new THREE.CylinderGeometry(5.2,4.8,.5,32),s);top.position.y=-.25;top.receiveShadow=true;plat.add(top);const rg=new THREE.Mesh(new THREE.TorusGeometry(5.2,.07,5,48),b);rg.rotation.x=PI/2;plat.add(rg);const nl=new THREE.Mesh(new THREE.TorusGeometry(4.9,.025,4,48),g);nl.rotation.x=PI/2;nl.position.y=.01;plat.add(nl);
 const und=new THREE.Mesh(new THREE.ConeGeometry(4.8,4.6,10),new THREE.MeshStandardMaterial({color:0x8a7a9a,roughness:.95,flatShading:true}));und.rotation.x=PI;und.position.y=-2.8;plat.add(und);
 for(let i=0;i<24;i++){const f=M5.feather(1.3,0xfffaf0,i%2?0xb04dff:0xffd27a);const a=i/24*TAU;f.position.set(Math.cos(a)*5.25,-.35,Math.sin(a)*5.25);f.rotation.set(PI*.82,-a+PI/2,0);plat.add(f)}}
let composer=null;try{composer=new THREE.EffectComposer(R);composer.addPass(new THREE.RenderPass(SC,CAM));composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(512,512),.5,.4,.82))}catch(e){composer=null}
let HOST=null;const ro=new ResizeObserver(()=>fit());function mount(el){HOST=el;el.appendChild(R.domElement);ro.disconnect();ro.observe(el);fit()}
function fit(){if(!HOST)return;const w=HOST.clientWidth||600,h=HOST.clientHeight||400;R.setSize(w,h,false);if(composer)composer.setSize(w,h);CAM.aspect=w/h;CAM.updateProjectionMatrix()}
function setSky(top,bot){dome.material.uniforms.a.value.set(top);dome.material.uniforms.b.value.set(bot);SC.fog.color.set(bot).lerp(new THREE.Color(top),.5)}

/* ---------------------------------------------------------------- the model on stage, its clips and effects */
let REF=null,MOD=null,MKEY=null,FXR=new THREE.Group(),CLIP={n:'idle',t0:0,dur:1,loop:true},T=0,last=performance.now();SC.add(FXR);
const FX=[];const FACE=-.55;
const IDLE={featherwisp:'hover',tallyseraph:'hover',wyvernling:'hover',vasha:'hover',vey:'hover',solvanyr:'hover',nimbrathe:'hover',thalveyn:'hover',umbriel:'hover',pyrellion:'idle',vorthaxis:'hover',ysmera:'float'};
const DUR={shoot:1.2,transform:2.6,revert:2.2,clawcombo:1.6,uppercut:1.1,diveslam:1.7,blast:1.6,fireball:1.2,nova:2.4,ward:1.6,breath:2,flap:1.6,swoop:1.6,pulse:1.6,shatter:1.4,grid:2.2,combo:1.5,dash:1,leap:1.5,plant:1.6,victory:1.6,fire:1.4,broadside:1.2,grapple:1.3,flare:1.6,reload:1.4,slash:1.1,hook:1.2,burrow:1.8,roar:2.2,sling:1.3,cast:1.1,raise:1.4,channel:2.6,write:2,throw:1.2,guard:1.4,hop:1.2,slam:1.4,claw:.9,blink:1.4,fadein:2.4,death:1.6,dive:1.4,stun:1.4,wave:1.6,call:1.5,crash:2,march:1.6,spiral:2,pillarfall:2.2,gaze:2,gale:2,search:2.2,build:2,crane:1.8,compass:1.6,rivets:2,tally:1.4,grid:2.2,rings:2,levy:1.6,reap:1.4,howl:1.8,rockfall:2.2,spear:1.3,starfall:2,testudo:2.2,lunge:1.2,carve:2,beam:2,strike:2,border:2,grace:2.8,discs:1.4,whirl:1.1,wingflare:1.2,point:1.3,hopback:1.1,stand:2.4,note:1.2,wingflex:2,wave:2,bow:1.8,salute:1.8,dance:2.4,sit:3,laugh:2,cheer:2,drop:1,run:1,walk:1.2,float:1.6,glide:2,hover:2,drift:2.4,idle:2};
function load(key,opt){opt=opt||{};if(MOD){SC.remove(MOD);MOD=null}clearFx();MKEY=key;if(!key)return;
 let g;if(key==='diorama'){g=M5.diorama({});plat.visible=false}else{g=M5.MK[key]();plat.visible=true}MOD=g;SC.add(g);g.rotation.y=key==='diorama'?0:FACE;FXR.rotation.y=g.rotation.y;g.userData._ticks=[];g.traverse(o=>{if(o.userData.ticks)g.userData._ticks.push(...o.userData.ticks)});if(REF){SC.remove(REF);REF=null}
 const box=new THREE.Box3().setFromObject(g),sz=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3());const big=Math.max(sz.x,sz.y*1.15,sz.z);
 if(key==='diorama'){SC.fog.near=260;SC.fog.far=900;CAM.position.set(98,46,112);CT.target.set(0,14,0);CT.autoRotate=true;CT.autoRotateSpeed=.3;CT.maxDistance=380;CT.minDistance=20}
 else{const pp=g.userData.parts||{};plat.scale.setScalar(Math.max(1,Math.max(sz.x,sz.z)/8));plat.visible=!pp.prop;if(pp.boss){REF=M5.scaleRef();REF.position.set(Math.max(sz.x,sz.z)*.42+1.2,0,1.5);SC.add(REF)}SC.fog.near=Math.max(60,big*5);SC.fog.far=Math.max(420,big*30);const d=Math.max(big<1.6?3.6:5.6,big*2.05);CT.autoRotate=false;CT.maxDistance=d*3;CT.minDistance=1.5;CT.target.set(0,Math.max(1,c.y*.9),0);CAM.position.set(d*.5,c.y+d*.14,d*.86)}
 CT.update();play(opt.clip||IDLE[key]||'idle',true)}
function play(n,loop,fx,swap){CLIP={n,t0:T,dur:DUR[n]||1.4,loop:!!loop,swap:swap||null,fx:(fx||[]).map(f=>({u:f[0],t:f[1],o:f[2]||{},done:false}))};if(MOD)MOD.userData.clip=n;const nw=$('#b5 .now');if(nw)nw.textContent='▶ '+n;
 sec.querySelectorAll('.clips button').forEach(b=>b.classList.toggle('on',b.dataset.c===n&&!b.dataset.fx))}
/* ---- clips: humanoids pose through the game's own pose table; everything else moves its parts ---- */
/* the Draco Warrior's transformation: the model changes form at the flash, the clip carries on */
/* test hook: a ground-level side view (used by the model checks) */
window.__b5dbg=()=>{const out={vis:FX.slice(-46).filter(f=>{const v=f.obj.getWorldPosition(new THREE.Vector3()).project(CAM);return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1}).length,ops:FX.slice(-5).map(f=>f.obj.material.opacity.toFixed(2)+'/'+f.obj.scale.x.toFixed(2)+'/'+f.obj.visible+'/'+f.obj.material.blending),fx:FX.length,fxrScale:FXR.scale.x,fxrPos:FXR.position.toArray().map(v=>+v.toFixed(2)),mod:MKEY,modScale:MOD&&MOD.scale.x};if(FX[0]){const p=FX[FX.length-1].obj.getWorldPosition(new THREE.Vector3());out.lastFx=p.toArray().map(v=>+v.toFixed(2));out.op=FX[FX.length-1].obj.material&&FX[FX.length-1].obj.material.opacity}const pp=MOD&&MOD.userData.parts;if(pp&&pp.jaw){out.jaw=pp.jaw.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(2))}return JSON.stringify(out)};
window.__b5side=(d)=>{try{const b=new THREE.Box3().setFromObject(MOD),sz=b.getSize(new THREE.Vector3());const D=d||Math.max(sz.x,sz.y,sz.z)*1.9+2;CT.autoRotate=false;CT.target.set(0,sz.y*.45,0);CAM.position.set(D,.35,0);CT.update();return true}catch(e){return false}};
function swapTo(key){const keep=CLIP,cam=CAM.position.clone(),tg=CT.target.clone();const old=MOD;if(old)SC.remove(old);const g=M5.MK[key]();MOD=g;MKEY=key;SC.add(g);g.rotation.y=FACE;g.userData._ticks=[];g.traverse(o=>{if(o.userData.ticks)g.userData._ticks.push(...o.userData.ticks)});g.userData.clip=keep.n;CLIP=keep;CAM.position.copy(cam);CT.target.copy(tg);if(window.__b5form)window.__b5form(key)}
function animate(dt){if(!MOD)return;let u=(T-CLIP.t0)/CLIP.dur;if(CLIP.swap&&u>=.5&&!CLIP.swapped){CLIP.swapped=1;swapTo(CLIP.swap)}
 const P=MOD.userData.parts||{},Rg=MOD.userData.rig,n=CLIP.n;MOD.userData.clip=n;
 if(u>=1){if(CLIP.loop)u=u%1;else{play(IDLE[MKEY]||'idle',true);u=0}}
 for(const f of CLIP.fx||[])if(!f.done&&u>=f.u){f.done=true;spawn(f.t,f.o)}
 const t=T,k=P.kind;MOD.position.set(0,0,0);let ry=FACE,sc=1,vis=1;
 if(MKEY==='diorama'){MOD.userData.anim&&MOD.userData.anim(t,dt);for(const f of MOD.userData._ticks||[])f(t,dt);return}
 /* always-on motion */
 for(const f of MOD.userData._ticks||[])f(t,dt);for(const p of P.props||[])p.rotation.z+=dt*(/gale|dive|strike/.test(n)?40:18);if(P.wings2)P.wings2.forEach((w,i)=>w.rotation.z=(i?-1:1)*(.15+Math.sin(t*1.3)*.12+(n==='grace'||n==='raise'?.35:0)));
 if(P.shield&&P.shieldHome){const gd=n==='guard'?Math.min(1,u*5):0,h=P.shieldHome;P.shield.position.set(h[0]*(1-gd),h[1],h[2]+gd*.15)}
 if(P.helix){P.helix.rotation.y+=dt*(n==='channel'?6:.6);const s=n==='channel'?1+Math.sin(u*PI)*.25:1;P.helix.scale.set(s,n==='channel'?1+Math.sin(u*PI)*.35:1,s)}
 if(P.barrel)P.barrel.rotation.z+=dt*(n==='fire'?40:n==='broadside'?20:1.5);
 if(P.drone){P.drone.position.set(Math.cos(t*.8)*1,2.1+Math.sin(t*2)*.12,Math.sin(t*.8)*1-.2);P.drone.rotation.y=-t*.8;P.drone.children[2]&&(P.drone.children[2].rotation.z+=dt*25)}
 if(P.bands)P.bands.forEach((b,i)=>b.rotation.y+=dt*(i%2?-1:1)*(n==='march'?1.4:n==='spiral'?2.4:.25)*(1+i*.15));
 if(P.rings)P.rings.forEach((r,i)=>r.rotation.y+=dt*(i%2?-1:1)*(n==='rings'?4:.6));
 if(P.legs){P.legs.forEach((L,i)=>{const ph=t*(n==='idle'?2:5)+i*PI/3;L.children[0].rotation.z=.7+Math.sin(ph)*.12})}
 if(P.crane)P.crane.rotation.y=n==='crane'?Math.sin(u*PI)*1.6:Math.sin(t*.4)*.3;
 if(P.draco)P.draco.children.forEach((s,i)=>{s.position.x=Math.sin(t*(n==='howl'?14:4)-i*.8)*.05*i;s.position.y=Math.cos(t*3-i)*.03*i});
 if(P.cape)P.cape.rotation.x=.12+Math.sin(t*2.2)*.06+(n==='lunge'||n==='reap'?.4:0);
 if(P.halo)P.halo.rotation.z+=dt*(n==='raise'||n==='grace'?2:.4);
 if(P.eagle&&MKEY==='signifer')P.eagle.rotation.y=Math.sin(t)*.3;
 if(P.wisp){const fl=n==='fadein'?Math.min(1,u*3)*(u>.8?(1-u)*5:1):n==='blink'?Math.abs(Math.cos(u*PI)):n==='death'?1-u:.72+Math.sin(t*6)*.08;P.wisp.opacity=.72*Math.max(.02,fl)}
 if(P.wings&&P.wings[0].userData.spread){const sp=/glide|leap|dash|victory|plant|wingflare|wingflex|cheer/.test(n)?1:.18+Math.sin(t*1.5)*.04;P.wings.forEach(w=>w.userData.spread(sp))}
 if(Rg){const p=PZ();humanPose(p,n,u,t,k,P);poseApply(Rg,p);if(p._y)MOD.position.y=p._y;if(p._z)MOD.position.z=p._z;if(p._ry)ry+=p._ry;if(p._s)sc=p._s}
 else partPose(n,u,t,P);
 if(P.shield&&P.shieldHand){MOD.rotation.y=FACE;MOD.updateMatrixWorld(true);const qh=new THREE.Quaternion(),qm=new THREE.Quaternion();P.shield.parent.getWorldQuaternion(qh);MOD.getWorldQuaternion(qm);P.shield.quaternion.copy(qh.invert().multiply(qm))}
 if(MKEY==='fleeting')sc*=n==='death'?1+u*.5:1;else if(!Rg&&n==='death')sc=Math.max(.02,1-u*.85);
 MOD.rotation.y=ry;MOD.scale.setScalar(sc*(MOD.userData.baseS||1));const fwdx=Math.sin(ry),fwdz=Math.cos(ry);if(MOD.position.z){const z=MOD.position.z;MOD.position.x=fwdx*z;MOD.position.z=fwdz*z}}
function humanPose(p,n,u,t,k,P){const s=Math.sin,c=Math.cos,b=s(t*2);
 const arms=()=>{p.Rx=-.2+b*.03;p.Lx=-.15-b*.03;p.re=-.35;p.le=-.35;if(k==='lance'){p.Rx=-.5;p.re=-.9;p.wx=1.2}if(k==='gun'){p.Rx=-1.1;p.re=-.4}if(k==='spear'){p.Lx=-.9;p.le=-.6;p.Rx=-.4;p.re=-.6}if(k==='bow'){p.Lx=-.45;p.le=-1.05}if(k==='heavy'){p.Rx=-.4;p.re=-.4}};
 const legs=(sp,a)=>{p.rl=s(t*sp)*a;p.ll=-s(t*sp)*a;p.rk=Math.max(0,-s(t*sp+.6))*a*1.3;p.lk=Math.max(0,s(t*sp+.6))*a*1.3};
 switch(n){
  case'idle':arms();p.h=b*.015;p.cx=b*.02;break;
  case'run':case'march':case'walk':case'float':{const sp=n==='run'?11:n==='march'?6:5;arms();legs(sp,n==='float'?0:.75);p.Rx+=s(t*sp)*.5;p.Lx-=s(t*sp)*.5;p.bx=n==='run'?.22:.06;p.h=Math.abs(s(t*sp))*.05;if(n==='float'){p._y=.25+s(t*2)*.08}if(n==='march'){p.Lx=-1.1;p.le=-.4}break}
  case'glide':p.bx=.95;p.Rx=.4;p.Lx=.4;p.rl=.2;p.ll=.3;p.rk=.3;p.lk=.4;p._y=1.4+s(t*1.6)*.25;p.bz=s(t*.8)*.2;break;
  case'combo':case'slash':case'claw':{const N=n==='combo'?3:2,i=Math.min(N-1,Math.floor(u*N)),v=(u*N)%1,hit=v<.35?v/.35:1-(v-.35)/.65*.9;p.bx=.15;
   if((k==='lance'||n==='combo')&&i===2&&N===3){p.Rx=-1.35;p.re=-.15;p.wx=1.5;p.Ry=1.3-ez(v)*2.6;p.cy=.55-v*1.1;p.bx=.25;p.Lx=-.6;p.Lz=.4}
   else if(k==='lance'||n==='combo'){p.Rx=-1.55;p.re=-1.2*(1-hit);p.wx=1.55;p._z=hit*.4;p.cy=-.3*hit;p.Lx=-.3}
   else{p.Rx=-1.2-hit*.6;p.Ry=(i%2?1:-1)*(1-hit*2)*1.1;p.re=-.4;p.cy=(i%2?-1:1)*hit*.5;p.Lx=-.5;if(n==='claw'){p.Lx=-1.4;p.Ly=(i%2?-1:1)*hit*.8}}legs(4,.15);break}
  case'dash':case'lunge':{const a=u<.25?u/.25:1,go=u<.25?0:ez(Math.min(1,(u-.25)/.4));p.bx=.2+a*.35;p.Rx=-1.55;p.re=-.1;p.wx=1.5;p.rl=-.6*a;p.ll=.5*a;p.lk=.4*a;p._z=go*1.7-(u>.75?(u-.75)/.25*1.7:0);break}
  case'leap':case'hop':{const H=n==='hop'?1.6:3.4;const a=u<.15?0:u>.85?0:s((u-.15)/.7*PI);p._y=a*H;p._ry=n==='leap'&&u>.15&&u<.85?(u-.15)/.7*TAU*1.5:0;p.rk=p.lk=u<.15||u>.85?.9:.4;p.rl=p.ll=-(u<.15||u>.85?.6:.3);p.h=u<.15||u>.85?-.15:0;p.Rx=u>.7?-2.4+(u-.7)*6:-1.8;p.Lx=-1.2;break}
  case'plant':case'starfall':{const up=u<.45?u/.45:1,down=u<.45?0:Math.min(1,(u-.45)/.15);p.Rx=-2.7*up+down*2.1;p.re=-.2;p.bx=down*.35;p.rk=p.lk=down*.4;if(n==='starfall'){p.Lx=-2.8*up;p.Rx=-.3;p.le=0}break}
  case'victory':p.Rx=-2.9;p.re=-.1;p.h=Math.abs(s(u*PI*2))*.12;p.Lx=-.4;p.hx=-.2;break;
  case'fire':p.Rx=-1.55;p.re=-.05;p.cy=s(t*40)*.03;p.bx=-.05+s(t*40)*.02;p.Lx=-1.2;p.le=-.9;legs(2,.1);break;
  case'broadside':{const r=u>.3&&u<.5?1-(u-.3)/.2:0;p.Rx=-1.5;p.re=0;p.Lx=-1.3;p.le=-.8;p.bx=-.25*r;p._z=-r*.25;p.rl=.3;p.ll=-.3;p.lk=.3;break}
  case'grapple':case'hook':{const th=u<.3?u/.3:1,pull=u>.5?Math.min(1,(u-.5)/.3):0;p.Rx=-2.2*th+pull*1.4;p.re=-(1-th)*1.2;p.cy=-.4*th+.4*pull;p.bx=-.1*pull;p._z=n==='grapple'?pull*1.1*(1-Math.max(0,(u-.85)/.15)):0;break}
  case'flare':p.Lx=-2.9;p.le=0;p.vx=0;p.Rx=-.8;p.re=-.3;p.hx=-.35;break;
  case'reload':p.Rx=-1.2;p.Lx=-1+s(u*TAU*2)*.6;p.Ly=c(u*TAU*2)*.6;p.le=-.9;break;
  case'burrow':{const dn=u<.35?u/.35:u<.7?1:Math.max(0,1-(u-.7)/.15);p._y=-dn*1.8+(u>.7&&u<.9?s((u-.7)/.2*PI)*1.4:0);p.bx=u<.35?.8*dn:0;p.Rx=p.Lx=u<.35?-2.6:-2.8;p._z=u>.35?Math.min(1,(u-.35)/.35)*1.5*(u>.9?(1-u)/.1:1):0;break}
  case'roar':case'howl':{const a=Math.min(1,u*3)*(u>.85?(1-u)/.15:1);p.Rz=-1.2*a;p.Lz=1.2*a;p.Rx=-.4;p.Lx=-.4;p.hx=-.45*a;p.cx=-.3*a;p.rl=.35*a;p.ll=-.35*a;p.h=-.08*a;break}
  case'sling':case'throw':case'spear':{const w=u<.45?u/.45:1,go=u>.45?Math.min(1,(u-.45)/.15):0;const arm=n==='sling'?'L':'R';p[arm+'x']=-2.8*w+go*2.2;p[arm==='R'?'re':'le']=-.6*(1-go);p.cy=(arm==='R'?.5:-.5)*w-(arm==='R'?.9:-.9)*go;p.bx=go*.2;if(n==='sling')p.vx=s(t*30)*w;break}
  case'cast':case'tally':case'discs':{const a=s(Math.min(1,u*1.6)*PI);p.Rx=-1.6*a-.2;p.re=-.2;p.Lx=-.9;p.le=-1;p.cy=-.15*a;p.hx=.05;break}
  case'raise':case'build':case'grace':{const a=u<.6?u/.6:1;p.Rx=-.3-2.4*a;p.Lx=-.3-2.4*a;p.Rz=.3*a;p.Lz=-.3*a;p.re=p.le=-.1;p.hx=-.25*a;p.h=.05*a;if(n==='grace')p._y=a*.6;break}
  case'channel':case'beam':case'carve':{p.Rx=-1.55+s(t*30)*.02;p.Lx=-1.55-s(t*30)*.02;p.re=p.le=0;p.bx=.08;p.rl=-.3;p.ll=.3;p.lk=.3;if(n==='carve'){p.Rx=-1.2-u*1.6;p.Lx=-.4}break}
  case'shoot':{const dr=u<.45?u/.45:1,rl=u>.45&&u<.6;p.Lx=-1.55;p.le=-.05;p.Ly=.15;p.Rx=-1.5;p.re=-1.6*dr*(rl?0:1)-.1;p.Ry=-.35*dr;p.cy=.35;p.hx=.05;if(u>.6){p.re=-.2;p.Rz=.4}break}
  case'call':{const a=Math.min(1,u*3),hold=u<.8?1:1-(u-.8)/.2;p.Rx=-2.7*a*hold-.2;p.re=-.15;p.Lx=-.6*a*hold;p.le=-.5;p.Lz=.35*a*hold;p.hx=-.35*a*hold;p.bx=-.12*a*hold;p.h=.03*a*hold;legs(1,.05);break}
  case'write':p.Lx=-1.1;p.le=-1.1;p.Rx=-1.2+s(t*12)*.08;p.re=-1.1;p.Ry=s(t*6)*.15;p.hx=.35;break;
  case'guard':case'testudo':{const a=Math.min(1,u*4);p.Lx=-1.5*a;p.le=-.2;p.Ly=.4*a;p.rk=p.lk=.5*a;p.rl=p.ll=-.35*a;p.h=-.14*a;p.bx=.15*a;break}
  case'slam':case'reap':case'strike':case'rockfall':{const up=u<.45?u/.45:1,dn=u<.45?0:Math.min(1,(u-.45)/.12);if(n==='reap'){p.Rx=-1.3;p.Ry=-1.6*up+3*dn;p.cy=.6*up-1.2*dn;p.Lx=-1.2;p.Ly=-1.2*up+2*dn}else{p.Rx=-2.9*up+2*dn;p.Lx=-2.9*up+2*dn;p.re=p.le=-.2;p.bx=-.15*up+.5*dn;p.rk=p.lk=.5*dn;p.h=-.1*dn}break}
  case'compass':case'crane':case'rivets':case'border':{p.Rx=-1.5;p.Ry=n==='compass'?s(u*TAU)*1.4:0;p.Lx=n==='border'?-1.5:-.6;p.le=n==='border'?0:-.8;p.re=0;p.bx=n==='border'?.25:0;if(n==='rivets'){p.Rx=-2.6;p.Lx=-2.6}break}
  case'whirl':{p._ry=-ez(u)*TAU*(k==='falx'?2:1);p.Rx=-1.5;p.Ry=-.6;p.re=-.1;p.Lx=-1.2;p.Lz=.8;p.bx=.25;p.rk=p.lk=.35;p.h=-.08;if(k==='lance'){p.wx=1.5}break}
  case'wingflare':{const a=s(Math.min(1,u*2.5)*PI/2);p.Rx=.6*a;p.Lx=.6*a;p.Rz=-.5*a;p.Lz=.5*a;p.cx=-.35*a;p.hx=-.15*a;p._y=.3*s(u*PI);break}
  case'point':p.Rx=-1.9;p.re=-.05;p.Lx=-.3;p.hx=-.1;p.cy=-.25;break;
  case'hopback':{p._z=-ez(u)*1.6;p._y=s(u*PI)*1;p.Rx=-1.2;p.Lx=-.9;p.le=-.9;p.rk=p.lk=.5*s(u*PI);p.bx=-.2;break}
  case'stand':{const a=Math.min(1,u*4);p.rl=.45*a;p.ll=-.45*a;p.rk=p.lk=.55*a;p.h=-.14*a;p.Rx=-2.2*a;p.re=-.3;p.Lx=-.9*a;p.Lz=.7*a;p.cx=-.2*a+s(t*30)*.01;p.hx=-.2*a;break}
  case'note':p.Rx=-1.5;p.re=-.1;p.Ry=-1+u*2;p.Lx=-1;p.le=-1;p.cy=(u-.5)*.5;break;
  case'blink':{const v=u<.3?1-u/.3:u<.5?0:Math.min(1,(u-.5)/.2);p._s=Math.max(.04,v);p._z=u<.4?0:2.5*(1-Math.max(0,(u-.85)/.15));p.Rx=-1;p.Lx=-1;break}
  case'wingflex':p.Rz=-1.2;p.Lz=1.2;p.re=-1.8;p.le=-1.8;p.Rx=-.2;p.Lx=-.2;p.cx=-.15+s(t*8)*.03;p.h=Math.abs(s(t*4))*.04;break;
  case'wave':p.Rx=-2.6;p.Rz=.2+s(t*10)*.35;p.re=-.4;p.Lx=-.2;p.hy=.2;break;
  case'bow':{const a=s(u*PI);p.bx=.65*a;p.hx=.3*a;p.Rx=-1.1*a;p.Ry=.9*a;p.re=-1.2*a;p.Lx=.3*a;break}
  case'salute':{const a=Math.min(1,u*4)*(u>.85?(1-u)/.15:1);p.Rx=-2.3*a;p.re=-2*a;p.Ry=.7*a;p.hx=-.1*a;p.Lx=-.1;break}
  case'dance':{const b2=s(t*9);p._y=Math.abs(b2)*.18;p._ry=s(t*2)*.6;p.Rx=-2.5+b2*.5;p.Lx=-2.5-b2*.5;p.rl=b2*.5;p.ll=-b2*.5;p.rk=p.lk=.3;p.bz=b2*.1;break}
  case'sit':{const a=Math.min(1,u*3);p._y=-.42*a;p.rl=p.ll=-1.45*a;p.rk=p.lk=1.5*a*.2;p.Rx=-.4*a;p.Lx=-.4*a;p.re=p.le=-.8*a;p.bx=-.1*a;p.hx=s(t)*.08;break}
  case'laugh':p.bx=-.22;p.hx=-.45;p.cx=s(t*22)*.04;p.Lx=-.7;p.le=-1.5;p.Rx=-.4;p.re=-.6;p.h=Math.abs(s(t*11))*.04;break;
  case'cheer':{const b2=s(t*10);p.Rx=-2.8+b2*.25;p.Lx=-2.8-b2*.25;p.re=p.le=-.2;p._y=Math.abs(s(t*5))*.25;p.hx=-.2;break}
  case'transform':case'revert':{const g=u<.45?ez(u/.45):u<.55?1:1-ez((u-.55)/.45);if(u<.5){p.rk=p.lk=.7*g;p.rl=p.ll=-.5*g;p.h=-.18*g;p.Rx=-.6*g;p.Lx=-.6*g;p.Rz=.9*g;p.Lz=-.9*g;p.re=p.le=-1.6*g;p.bx=.25*g;p.hx=.3*g}else{const a=1-g;p.Rz=-1.3*Math.min(1,a*1.5);p.Lz=1.3*Math.min(1,a*1.5);p.Rx=-.5;p.Lx=-.5;p.hx=-.45*Math.sin(Math.min(1,a)*PI);p.cx=-.25*Math.sin(Math.min(1,a)*PI);p._y=.5*Math.sin(Math.min(1,(u-.5)*2)*PI)}break}
  case'clawcombo':{const N=4,i=Math.min(N-1,Math.floor(u*N)),v=(u*N)%1,hit=v<.35?v/.35:1-(v-.35)/.65*.9;p.bx=.2;legs(4,.18);if(i<3){const R_=i%2===0;p[R_?'Rx':'Lx']=-1.3-hit*.5;p[R_?'Ry':'Ly']=(R_?-1:1)*(1-hit*2)*1;p[R_?'Lx':'Rx']=-.5;p.cy=(R_?1:-1)*hit*.5;p._z=hit*.3}else{p.Rx=-.4-hit*2.5;p.re=-.2;p.Lx=-.6;p._y=hit*.6;p.bx=-.15*hit;p.rk=.4*(1-hit)}break}
  case'uppercut':{const w=u<.3?u/.3:1,go=u>.3?Math.min(1,(u-.3)/.2):0;p.rk=p.lk=.6*w*(1-go);p.h=-.15*w*(1-go);p.Rx=-.3-2.6*go;p.re=-1.4*(1-go);p.Lx=-.6;p.bx=.25*w-.3*go;p._y=go*1.6*Math.sin(Math.min(1,(u-.3)/.7)*PI);break}
  case'diveslam':{const up=u<.4?ez(u/.4):1,dn=u<.7?0:ez(Math.min(1,(u-.7)/.12));p._y=u<.7?up*3.6:3.6*(1-dn);p.bx=u<.7?-.1:.5*dn;p.Rx=u<.7?-2.6:-.4;p.Lx=u<.7?-2.6:-.4;p.rk=p.lk=u<.7?.8:.6*dn;p._z=u<.7?up*1.6:1.6+dn*.6;p._ry=u>.2&&u<.6?(u-.2)/.4*TAU:0;break}
  case'blast':{const a=Math.min(1,u*5);p.Rx=-1.57*a;p.Lx=-1.57*a;p.re=p.le=0;p.Ry=-.15*a;p.Ly=.15*a;p.bx=.1;p.rl=-.35;p.ll=.4;p.lk=.35;p.cx=Math.sin(t*40)*.015;p._z=-.15*a*(u>.15?1:0);break}
  case'fireball':{const w=u<.4?u/.4:1,go=u>.4?Math.min(1,(u-.4)/.15):0;p.Rx=-1.4*w-.3+go*.1;p.Lx=-1.4*w-.3+go*.1;p.re=p.le=-1.4*(1-go);p.Rz=.6*w*(1-go);p.Lz=-.6*w*(1-go);p.bx=-.15*w+.3*go;p.cy=0;break}
  case'nova':{const a=u<.55?ez(u/.55):1,b2=u>.55?Math.min(1,(u-.55)/.1):0;p._y=a*2.4;p.Rx=-.3-2.6*a*(1-b2)-0;p.Lx=-.3-2.6*a*(1-b2);p.Rz=-1.4*b2;p.Lz=1.4*b2;p.re=p.le=-.2;p.rk=p.lk=.5*a;p.hx=-.3*b2;p.cx=-.3*b2;break}
  case'ward':{const a=Math.min(1,u*4);p.Rx=-1.6*a;p.Lx=-1.6*a;p.Rz=-.4*a;p.Lz=.4*a;p.re=p.le=-.3;p.rl=-.3;p.ll=.3;p.lk=.3;p.hx=.1;break}
  case'hover':{arms();p._y=.9+s(t*2.2)*.12;p.rl=-.15;p.ll=.2;p.rk=.35;p.lk=.5;p.bx=.08;break}
  case'death':{const a=ez(Math.min(1,u*1.4));p.bx=-1.45*a;p._y=-.55*a;p.Rx=-.6*a;p.Lx=-.6*a;p.rl=-.8*a;p.ll=-.5*a;p.hx=-.3*a;break}
  default:arms();
 }}
function partPose(n,u,t,P){const b=P.body||MOD,s=Math.sin;if(!b)return;const by=b.userData.by0!=null?b.userData.by0:(b.userData.by0=b.position.y);b.position.set(0,by,0);b.rotation.set(0,0,0);
 const bob=s(t*2.2)*.12;b.position.y=by+(P.flyer?bob:0);
 switch(n){case'dive':case'crash':{const a=s(u*PI);b.position.z=a*3.5;b.position.y=by-a*(n==='crash'?by-.4:1.4);b.rotation.x=a*.6;if(n==='crash'){b.rotation.z=u*1.2;b.position.y=by-ez(Math.min(1,u*1.3))*(by-.5)}break}
  case'stun':b.rotation.z=s(t*18)*.4*(1-u);b.position.y=by-.4*s(u*PI);break;
  case'death':b.rotation.z=u*6;b.position.y=by*(1-ez(u));break;
  case'wave':if(P.banner)P.banner.rotation.z=s(u*TAU*2)*.5;if(P.eagle)P.eagle.scale.setScalar(1+s(u*PI)*.4);break;
  case'call':if(P.eagle){P.eagle.position.y=2.05+s(u*PI)*.6;P.eagle.rotation.y=u*TAU}break;
  case'fire':{const r=((u*6)%1)<.25;if(P.ballista)P.ballista.position.x=.2-(r?.15:0);b.rotation.z=r?.05:0;b.position.y+=r?.03:0;break}
  case'lay':b.position.y=by-Math.sin(u*PI)*.25;b.rotation.x=Math.sin(u*PI)*.3;break;case'walk':b.position.y=by+Math.abs(s(t*10))*.04;break;
  case'drift':b.rotation.z=s(t*.9)*.06;b.position.x=s(t*.5)*.3;break;
  case'broadside':b.rotation.z=s(u*PI*4)*.12;break;case'gale':b.rotation.x=-.1;break;
  case'search':if(P.head)P.head.rotation.y=s(u*TAU)*.7;break;
  case'march':case'spiral':break;case'pillarfall':if(P.cap)P.cap.position.y=6.4+s(u*PI)*.4;break;case'gaze':if(P.eagle)P.eagle.rotation.y=s(u*TAU)*1.2;break;
  case'tally':case'levy':if(P.eye)P.eye.scale.setScalar(1+s(u*PI)*.35);break;case'grid':b.rotation.y=s(u*TAU)*.4;break;
  case'swoop':{const a=s(u*PI);b.position.z=a*4;b.position.y=by-a*1.2;b.rotation.x=a*.35;b.rotation.z=s(u*TAU)*.25;break}
  case'flap':b.position.y=by+s(u*PI)*.6;break;case'breath':b.rotation.x=-.08;break;
  case'pulse':case'shatter':break;
  case'hover':default:if(P.wings)P.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*s(t*1.4)*.06);}
 if(P.tapes)P.tapes.forEach((tp,i)=>tp.rotation.z=s(t*2+i)*.15)}
/* ---- ability effects, all in the model's own frame (forward is +z) ---- */
const addM=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function fxAdd(obj,life,upd){FXR.add(obj);FX.push({obj,t:0,life,upd})}
function clearFx(){for(const f of FX)FXR.remove(f.obj);FX.length=0}
function spawn(type,o){const c=o.c||0x5ad8ff,x=o.x||0,z=o.z||0,y=o.y||0;
 const ring=(r,yy,life,thick)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,thick||.06,6,48),addM(c));m.rotation.x=PI/2;m.position.set(x,yy,z);fxAdd(m,life,(f,k)=>{m.scale.setScalar(.2+k*r);m.material.opacity=.9*(1-k)})};
 switch(type){
  case'ring':ring(o.r||2,y+.05,.7);break;
  case'zone':{const m=new THREE.Mesh(new THREE.CircleGeometry(o.r||2,40),addM(c));m.rotation.x=-PI/2;m.position.set(x,.03,z);const e=new THREE.Mesh(new THREE.TorusGeometry(o.r||2,.05,4,48),addM(c));e.rotation.x=PI/2;e.position.set(x,.05,z);
   fxAdd(m,o.dur||2,(f,k)=>{m.material.opacity=.32*(k<.1?k/.1:1-Math.max(0,(k-.8)/.2))*(.75+Math.sin(T*10)*.25)});fxAdd(e,o.dur||2,(f,k)=>{e.material.opacity=.9*(1-k*k)});break}
  case'burst':for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,5,4),addM(c));const v=new THREE.Vector3(Math.random()-.5,Math.random()*.9+.1,Math.random()-.5).normalize().multiplyScalar(3+Math.random()*4);m.position.set(x,y+1,z);fxAdd(m,.8,(f,k,dt)=>{m.position.addScaledVector(v,dt);v.y-=dt*7;m.material.opacity=1-k})}break;
  case'wind':for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.04,.04,1.4),addM(c));const ox=(Math.random()-.5)*1.4+x,oy=.3+Math.random()*1.6+y,d=Math.random()*.3;fxAdd(m,.7,(f,k)=>{const kk=Math.max(0,k-d);m.position.set(ox,oy,kk*(o.len||6));m.material.opacity=.8*(1-kk)})}break;
  case'pillar':{const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,o.h||6,16,1,true),addM(c));m.position.set(x,(o.h||6)/2,z);fxAdd(m,1.4,(f,k)=>{m.scale.y=Math.min(1,k*4);m.position.y=(o.h||6)/2*m.scale.y;m.material.opacity=.6*(1-k)})}break;
  case'lightning':for(let n=0;n<(o.n||3);n++){const tx=x+(Math.random()-.5)*7,tz=(z||3)+(Math.random()-.5)*6;setTimeout(()=>{if(!MOD)return;const pts=[];let px=tx,pz=tz;for(let i=0;i<=8;i++){pts.push(new THREE.Vector3(px,9-i*9/8,pz));px+=(Math.random()-.5)*.8;pz+=(Math.random()-.5)*.8}pts[8].set(tx,0,tz);
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending}));fxAdd(l,.35,(f,k)=>{l.material.opacity=1-k});const prev=Object.assign({},o);spawnAt('ring',{c,r:1.4},tx,tz)},n*260)}break;
  case'volley':{const N=o.n||5,sp=o.spread||.6;for(let i=0;i<N;i++){const a=N>1?-sp/2+sp*i/(N-1):0;const g=o.tile?new THREE.BoxGeometry(.3,.22,.05):new THREE.SphereGeometry(o.big?.22:.12,8,6);const m=new THREE.Mesh(g,addM(c));const L=o.len||10;
    fxAdd(m,.9,(f,k)=>{m.position.set(Math.sin(a)*k*L+x,1.3+y,Math.cos(a)*k*L+.6+z);m.rotation.y+=.3;m.material.opacity=k>.85?(1-k)/.15:1})}break}
  case'beam':{const L=o.len||10,w=o.w||.2;const m=new THREE.Mesh(new THREE.CylinderGeometry(w,w,L,10,1,true),addM(c));m.rotation.x=PI/2;m.position.set(x,(o.y||1.3),L/2+.5);fxAdd(m,o.dur||1,(f,k)=>{m.scale.set(1,Math.min(1,k*6),1);m.position.z=(L*m.scale.y)/2+.5;m.material.opacity=.75*(k>.8?(1-k)/.2:1)*(.85+Math.sin(T*40)*.15)})}break;
  case'flare':{const m=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),addM(c));fxAdd(m,1.2,(f,k)=>{m.position.set(-.4,2+k*8,0);m.scale.setScalar(1+k*2);m.material.opacity=1-k*.6})}break;
  case'bombs':for(let i=0;i<(o.n||6);i++)setTimeout(()=>{if(MOD){spawnAt('ring',{c,r:2},0,2+i*(o.len||12)/(o.n||6));spawnAt('burst',{c},0,2+i*(o.len||12)/(o.n||6));spawnAt('zone',{c:0xff5a3a,r:1.2,dur:1.6},0,2+i*(o.len||12)/(o.n||6))}},i*150);break;
  case'dome':{const m=new THREE.Mesh(new THREE.SphereGeometry(o.r||1.5,24,12,0,TAU,0,PI/2),addM(c));m.position.set(x,0,z);fxAdd(m,o.dur||2,(f,k)=>{m.material.opacity=.28*(1-k)+Math.sin(T*8)*.05;m.scale.setScalar(Math.min(1,k*8))})}break;
  case'wall':{const W=o.w||4,H=o.h||2.4,ghost=o.ghost,m=new THREE.Mesh(new THREE.BoxGeometry(W,H,ghost?.12:.4),o.glow?addM(c):ghost?new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true,transparent:true}));m.position.set(x,H/2,z);const op0=ghost?.3:1;
   const edge=new THREE.Mesh(new THREE.BoxGeometry(W,.06,.42),addM(0x5ad8ff));edge.position.y=1.2;m.add(edge);fxAdd(m,o.dur||2.5,(f,k)=>{const rise=Math.min(1,k*6);m.scale.y=Math.max(.01,rise);m.position.y=H/2*rise;if(o.glow)m.position.z=z+k*(o.move||6);m.material.opacity=op0*(k>.8?(1-k)/.2:1)})}break;
  case'lanterns':{const N=o.n||12,r=o.r||8;for(let i=0;i<N;i++){const a=i/N*TAU,g=new THREE.Group(),fr=new THREE.MeshStandardMaterial({color:0xc8913a,metalness:.6,roughness:.4});g.add(new THREE.Mesh(new THREE.BoxGeometry(.32,.06,.32),fr));const t=new THREE.Mesh(new THREE.BoxGeometry(.32,.06,.32),fr);t.position.y=.42;g.add(t);const gl=new THREE.Mesh(new THREE.BoxGeometry(.24,.36,.24),addM(c));gl.position.y=.21;g.add(gl);const h=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),addM(c));h.position.y=.21;g.add(h);g.position.set(x+Math.cos(a)*r,0,(z||0)+Math.sin(a)*r);const d=i*.03;
    fxAdd(g,o.dur||3,(f,k)=>{const kk=Math.max(0,k-d),up=Math.min(1,kk*3);g.position.y=.2+up*2.2+Math.sin(T*2+i)*.15;g.rotation.y=T*.6+i;gl.material.opacity=h.material.opacity=k>.85?(1-k)/.15:.9;h.material.opacity*=.22;h.scale.setScalar(1+Math.sin(T*5+i)*.12)})}break}
  case'spiral':{const L=o.len||12,grp=new THREE.Group();for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.22,.16,.04),addM(c));grp.add(m)}fxAdd(grp,o.dur||2,(f,k)=>{grp.children.forEach((m,i)=>{const s=i/40*L*Math.min(1,k*3),a=i*.6+T*6;m.position.set(Math.cos(a)*.7,1.3+Math.sin(a)*.7,s+.6);m.material.opacity=k>.8?(1-k)/.2:.9})})}break;
  case'spiralOut':{const N=o.n||16;for(let i=0;i<N;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.28,.2,.05),addM(c));const a0=i/N*TAU;fxAdd(m,1.6,(f,k)=>{const r=1+k*9,a=a0+k*2.2;m.position.set(Math.cos(a)*r,(o.y||2)+Math.sin(k*PI)*.6,Math.sin(a)*r);m.rotation.y=-a;m.material.opacity=1-k})}break}
  case'pillars':{const N=o.n||3,r=o.r||3;for(let i=0;i<N;i++){const a=N===1?0:(i/(N-1)-.5)*PI*.9,px=x+Math.sin(a)*r,pz=(z||0)+Math.cos(a)*r*.6;const m=new THREE.Mesh(o.rock?new THREE.DodecahedronGeometry(.9,0):new THREE.CylinderGeometry(.55,.65,3.2,10),new THREE.MeshStandardMaterial({color:c,roughness:.85,flatShading:true,transparent:true}));
    fxAdd(m,2.4,(f,k)=>{if(o.rock){m.position.set(px,Math.max(.8,9-k*30),pz)}else{const up=Math.min(1,k*5);m.position.set(px,-1.6+up*3.2,pz)}m.material.opacity=k>.8?(1-k)/.2:1;if(k>.08&&!f.hit){f.hit=1;spawnAt('ring',{c:0xffffff,r:1.6},px,pz)}})}break}
  case'rain':{const N=60,r=o.r||4;for(let i=0;i<N;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.5,.03),addM(c));const px=x+(Math.random()-.5)*r*2,pz=(z||2)+(Math.random()-.5)*r*2,d=Math.random();fxAdd(m,o.dur||2,(f,k)=>{const kk=((k*3+d)%1);m.position.set(px,8-kk*8,pz);m.material.opacity=.8})}spawnAt('zone',{c,r,dur:o.dur||2},x,z||2);break}
  case'slash':{const m=new THREE.Mesh(new THREE.TorusGeometry(o.r||2,.08,4,32,PI*1.1),addM(c));m.rotation.x=PI/2;m.position.set(x,1.1,z);fxAdd(m,.45,(f,k)=>{m.rotation.z=-PI*.1+k*PI*.9-PI/2;m.material.opacity=1-k})}break;
  case'drop':{const m=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),addM(c));m.scale.set(1.6,1,1);fxAdd(m,.5,(f,k)=>{m.position.set(x,6-k*6,z);m.material.opacity=1})}break;
  case'smoke':{for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.5+Math.random()*.4,0),new THREE.MeshStandardMaterial({color:c,transparent:true,roughness:1,flatShading:true}));const a=Math.random()*TAU,d=Math.random()*(o.r||3);fxAdd(m,o.dur||4,(f,k)=>{const g=Math.min(1,k*6);m.position.set(x+Math.cos(a)*d*g,.5+g*1.2+Math.random()*.02,z+Math.sin(a)*d*g);m.scale.setScalar(.6+g*.9);m.material.opacity=.85*(k>.75?(1-k)/.25:1)})}break}
  case'roots':{const N=9;for(let i=0;i<N;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.22,1.6,5),new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,transparent:true}));const zz=.8+i*(o.len||7)/N,xx=(Math.random()-.5)*.8;fxAdd(m,2,(f,k)=>{const d=Math.max(0,Math.min(1,(k-i*.03)*6));m.position.set(xx,-.8+d*1.4,zz);m.rotation.z=xx*.4;m.material.opacity=k>.8?(1-k)/.2:1})}spawnAt('ring',{c:0x9dff7a,r:1.2},0,1);break}
  case'aetherBlast':{const L=o.len||14,yy=o.y||1.35;const outer=new THREE.Mesh(new THREE.CylinderGeometry(.42,.32,L,14,1,true),addM(0x7a1ad0)),core=new THREE.Mesh(new THREE.CylinderGeometry(.14,.1,L,10,1,true),addM(0xff6a10));
   for(const m of[outer,core]){m.rotation.x=PI/2;m.position.set(x,yy,L/2+.5)}fxAdd(outer,o.dur||1.1,(f,k)=>{const g=Math.min(1,k*7);outer.scale.set(1+Math.sin(T*50)*.08,g,1+Math.sin(T*50)*.08);outer.position.z=L*g/2+.5;outer.material.opacity=.45*(k>.8?(1-k)/.2:1)});
   fxAdd(core,o.dur||1.1,(f,k)=>{const g=Math.min(1,k*7);core.scale.set(1,g,1);core.position.z=L*g/2+.5;core.material.opacity=.75*(k>.8?(1-k)/.2:1)});spawnAt('ring',{c:0xff8a2a,r:1.2,y:yy},x,.6);
   const tip=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),addM(0xff7a3a));fxAdd(tip,o.dur||1.1,(f,k)=>{tip.position.set(x,yy,.6);tip.scale.setScalar(.6+Math.sin(T*30)*.15);tip.material.opacity=.9*(1-k)});break}
  case'fireball':{const N=o.n||1,sp=o.spread||0;for(let i=0;i<N;i++){const a=N>1?-sp/2+sp*i/(N-1):0,L=o.len||11,r=o.small?.18:.3;const g=new THREE.Group();const c=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),addM(0xff8a2a)),sh=new THREE.Mesh(new THREE.SphereGeometry(r*1.7,12,8),addM(0xb04dff));sh.material.opacity=.45;g.add(c,sh);
    fxAdd(g,.85,(f,k)=>{g.position.set(x+Math.sin(a)*k*L,1.4+Math.sin(k*PI)*.8,Math.cos(a)*k*L+.6);g.rotation.y+=.4;sh.scale.setScalar(1+Math.sin(T*30)*.15);if(k>.96&&!f.boom){f.boom=1;spawnAt('ring',{c:0xff8a2a,r:2.5},x+Math.sin(a)*L,Math.cos(a)*L+.6);spawnAt('burst',{c:0xff8a2a},x+Math.sin(a)*L,Math.cos(a)*L+.6);spawnAt('zone',{c:0xb04dff,r:1.6,dur:1.2},x+Math.sin(a)*L,Math.cos(a)*L+.6)}});
    for(let j=0;j<8;j++){const e=new THREE.Mesh(new THREE.SphereGeometry(.06,5,4),addM(j%2?0xb04dff:0xffb347));const d=j*.04;fxAdd(e,.85,(f,k)=>{const kk=Math.max(0,k-d);e.position.set(x+Math.sin(a)*kk*L+(Math.random()-.5)*.1,1.4+Math.sin(kk*PI)*.8,Math.cos(a)*kk*L+.6);e.material.opacity=.8*(1-j/8)})}}break}
  case'helixFlame':{const H=o.h||3.6,grp=new THREE.Group();for(let i=0;i<44;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),addM(i%2?0xb04dff:0xff8a2a));grp.add(m)}grp.position.set(x,0,z);fxAdd(grp,o.dur||1.4,(f,k)=>{grp.children.forEach((m,i)=>{const s2=i/44,a=s2*TAU*2.5+T*7+(i%2)*PI,r=1.1*(1-k*.7)*(1-s2*.4);m.position.set(Math.cos(a)*r,s2*H*Math.min(1,k*2),Math.sin(a)*r);m.material.opacity=.95*(k>.85?(1-k)/.15:1)})});spawnAt('zone',{c:0xb04dff,r:1.6,dur:o.dur||1.4},x,z);break}
  case'flash':{const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),addM(o.c||0xffffff));m.position.set(x,1.2,z);fxAdd(m,.55,(f,k)=>{m.scale.setScalar(.3+k*(o.r||3.5));m.material.opacity=1-k})}spawnAt('ring',{c:0xff8a2a,r:5,y:.1},x,z);spawnAt('ring',{c:0xb04dff,r:4,y:.3},x,z);break;
  case'feathersFall':{for(let i=0;i<16;i++){const f0=M5.feather(.35,0xffffff,c);const px=x+(Math.random()-.5)*3,pz=z+(Math.random()-.5)*3,ph=Math.random()*TAU;f0.traverse(n=>{if(n.material){n.material=n.material.clone();n.material.transparent=true}});fxAdd(f0,2.2,(f,k)=>{f0.position.set(px+Math.sin(T*2+ph)*.4,3.4-k*3.2,pz);f0.rotation.set(Math.sin(T*3+ph)*.6,T+ph,Math.cos(T*2+ph)*.5);f0.traverse(n=>{if(n.material)n.material.opacity=k>.8?(1-k)/.2:1})})}break}
  case'riftCrack':{const g=new THREE.Group();for(let i=0;i<7;i++){const a=i*.9+Math.random()*.4,len=1.2+Math.random()*2.2;const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.04,len),addM(i%2?0xff8a2a:0xb04dff));m.position.set(Math.sin(a)*len/2,.05,Math.cos(a)*len/2);m.rotation.y=a;g.add(m)}g.position.set(x,0,z);fxAdd(g,1.6,(f,k)=>{g.scale.setScalar(Math.min(1,k*6));g.children.forEach(m=>m.material.opacity=.95*(1-k))});break}
  case'breath':{const L=o.len||8;
   /* the flame pours from the dragon's own mouth (the jaw, else the head), wherever the neck has carried it, and falls toward the ground */
   const DIR=new THREE.Vector3();const mouth=()=>{try{const pp=MOD&&MOD.userData.parts,hd=pp&&(pp.jaw||pp.head);if(hd){MOD.updateMatrixWorld(true);FXR.updateMatrixWorld(true);const v=hd.getWorldPosition(new THREE.Vector3());FXR.worldToLocal(v);(pp.head||hd).getWorldDirection(DIR);DIR.y=0;if(DIR.lengthSq()<1e-4)DIR.set(Math.sin(MOD.rotation.y),0,Math.cos(MOD.rotation.y));DIR.normalize();return v}}catch(e){}DIR.set(Math.sin(MOD?MOD.rotation.y:0),0,Math.cos(MOD?MOD.rotation.y:0));return new THREE.Vector3(x,o.y||2.4,1)};
   {const cg=new THREE.ConeGeometry(1,1,14,1,true);cg.translate(0,-.5,0);cg.rotateX(-PI/2);const cone=new THREE.Group(),c1=new THREE.Mesh(cg,addM(c)),c2=new THREE.Mesh(cg,addM(0xffe6a0));c2.scale.set(.45,.45,.92);cone.add(c1,c2);
    fxAdd(cone,1.5,(f,k)=>{const M0=mouth(),grow=Math.min(1,k*4),fade=k>.75?(1-k)/.25:1,ey=Math.max(.3,M0.y-L*.55);cone.position.copy(M0);cone.lookAt(M0.x+DIR.x*L,ey,M0.z+DIR.z*L);const len=Math.hypot(L,M0.y-ey)*grow;cone.scale.set(L*.22*grow*(1+Math.sin(T*30)*.06),L*.22*grow,len);c1.material.opacity=(o.soft?.22:.5)*fade;c2.material.opacity=(o.soft?.3:.7)*fade})}
   for(let i=0;i<70;i++){const core=i%4===0,m=new THREE.Mesh(new THREE.SphereGeometry(core?.16:.24,6,4),core?new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}):i%2?addM(c):new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));const a=(Math.random()-.5)*.6,d=Math.random()*.5;
    fxAdd(m,1.5,(f,k)=>{const kk=Math.max(0,Math.min(1,(k-d)*1.6)),M0=mouth(),ey=Math.max(.3,M0.y-L*.55);const ca=Math.cos(a),sa=Math.sin(a),dx=DIR.x*ca+DIR.z*sa,dz=DIR.z*ca-DIR.x*sa;m.position.set(M0.x+dx*(.3+kk*L),M0.y+(ey-M0.y)*kk,M0.z+dz*(.3+kk*L));m.scale.setScalar(.7+kk*3.2);m.material.opacity=kk<=0?0:.92*Math.pow(1-kk,.8)})}break}
  case'scriptRing':{const m=new THREE.Mesh(new THREE.TorusGeometry(o.r||1.5,.035,4,48),addM(c));m.position.set(x,1.2,(z||0)+.6);const m2=m.clone();m2.material=addM(0xff8a2a);m2.scale.setScalar(.75);fxAdd(m,o.dur||2,(f,k)=>{m.rotation.z+=.05;m.material.opacity=.9*(k>.8?(1-k)/.2:1)});fxAdd(m2,o.dur||2,(f,k)=>{m2.position.copy(m.position);m2.rotation.z-=.08;m2.material.opacity=.9*(k>.8?(1-k)/.2:1)});break}
  case'boomerang':{const L=o.len||12,g=new THREE.Group();const b=new THREE.Mesh(new THREE.TorusGeometry(.35,.05,4,16,PI*1.2),addM(c));g.add(b);fxAdd(g,1.3,(f,k)=>{const d=Math.sin(k*PI)*L;g.position.set(x+Math.sin(k*TAU)*1.2,1.4,d+.6);b.rotation.z=T*25;b.rotation.x=PI/2;b.material.opacity=k>.9?(1-k)/.1:1});break}
  case'grid':{const g=new THREE.Group();for(let i=-4;i<=4;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(.06,.04,12),addM(c));a.position.set(i*1.4,.06,4);g.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(12,.04,.06),addM(c));b.position.set(0,.06,4+i*1.4);if(i%2)g.add(b)}fxAdd(g,o.dur||1.6,(f,k)=>{g.children.forEach((m,i)=>m.material.opacity=(Math.sin(T*16+i)>0?.9:.25)*(1-k*k))})}break;
 }}
function spawnAt(type,o,x,z){spawn(type,Object.assign({},o,{x,z}))}
function tickFx(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;const k=Math.min(1,f.t/f.life);f.upd(f,k,dt);if(k>=1){FXR.remove(f.obj);FX.splice(i,1)}}}
/* ---- the loop ---- */
function loop(){if(!OPEN)return;requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 if(!HOST||!HOST.isConnected||!HOST.clientWidth||!HOST.clientHeight)return;CT.update();animate(dt);tickFx(dt);if(composer)composer.render();else R.render(SC,CAM)}

/* ---------------------------------------------------------------- thumbnails (one small renderer) */
const TR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setSize(160,160);TR.outputEncoding=THREE.sRGBEncoding;TR.toneMapping=THREE.ACESFilmicToneMapping;
const TS=new THREE.Scene(),TC=new THREE.PerspectiveCamera(32,1,.1,500);TS.add(new THREE.HemisphereLight(0xcfe4ff,0x6a5a7a,.9));{const l=new THREE.DirectionalLight(0xffe2c0,1.5);l.position.set(4,8,6);TS.add(l);const l2=new THREE.DirectionalLight(0x5ad8ff,.8);l2.position.set(-5,3,-6);TS.add(l2)}
const THC={};function thumb(key,big){const id=key+(big?'_b':'');if(THC[id])return THC[id];let g;try{g=key==='diorama'?M5.diorama({}):M5.MK[key]()}catch(e){return ''}
 if(big){TR.setSize(320,200);TC.aspect=1.6}else{TR.setSize(160,160);TC.aspect=1}TC.updateProjectionMatrix();g.rotation.y=FACE;TS.add(g);
 const box=new THREE.Box3().setFromObject(g),sz=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),d=Math.max(sz.x,sz.y,sz.z)*(key==='diorama'?.55:1.45);
 TC.position.set(c.x+d*.5,c.y+d*.25,c.z+d*.85);TC.lookAt(c);if(key==='diorama'){TC.far=1200;TC.updateProjectionMatrix();TC.position.set(150,90,180);TC.lookAt(0,12,0)}TR.render(TS,TC);THC[id]=TR.domElement.toDataURL('image/png');TS.remove(g);return THC[id]}

/* ---------------------------------------------------------------- pages */
function go(p){cur=p;sec.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));main.scrollTop=0;
 ({over:pgOver,ch:pgCh,champ:pgChamp,foe:pgFoe,boss:pgBoss,kit:pgKit,lore:pgLore,hub:pgHub,npc:pgNpc,story:pgStory})[p]()}
const stageHTML=(cap)=>`<div class="stg"><div class="cap">${cap||''}</div><div class="now">▶ idle</div></div>`;
function clipBar(clips,abil){return`<div class="clips"><span class="lab">ANIMATIONS</span>${clips.map(c=>`<button data-c="${c}">${E(c)}</button>`).join('')}${abil&&abil.length?`<span class="lab" style="margin-left:8px">ABILITIES</span>${abil.map((a,i)=>`<button class="ab" data-c="${a.clip}" data-fx="${i}">${E(a.lab)}</button>`).join('')}`:''}</div><div class="hint">Drag to orbit · scroll to zoom · abilities play their animation with the effect.</div>`}
function wireClips(root,abil){root.querySelector('.clips').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;const fx=b.dataset.fx!=null?abil[+b.dataset.fx].fx:null;play(b.dataset.c,!fx&&/idle|run|march|walk|float|glide|hover|drift/.test(b.dataset.c),fx)})}
function listHTML(title,items,sel){return`<div class="lst"><h4>${title}</h4>${items.map(i=>`<button class="it ${i.key===sel?'on':''}" data-k="${i.key}">${i.img?`<img src="${i.img}" alt="">`:'<div class="ph"></div>'}<span><b>${E(i.name)}</b><small>${E(i.sub)}</small></span></button>`).join('')}</div>`}
function modelPage(o){main.innerHTML=`<div class="mp">${listHTML(o.title,o.items,o.sel)}<div class="sc">${stageHTML(o.cap)}${clipBar(o.clips,o.abil)}</div><div class="dt">${o.detail}</div></div>`;
 mount(main.querySelector('.stg'));setSky(o.sky?o.sky[0]:0x0a0e2a,o.sky?o.sky[1]:0x7a3a8a);load(o.model,{clip:o.start});wireClips(main,o.abil||[]);
 main.querySelector('.lst').addEventListener('click',e=>{const b=e.target.closest('.it');if(b)o.pick(b.dataset.k)});
 main.querySelector('.dt').addEventListener('click',e=>{const r=e.target.closest('[data-play]');if(!r)return;const a=(o.abil||[])[+r.dataset.play];if(a)play(a.clip,false,a.fx);const ab=main.querySelector('.stg');ab&&ab.scrollIntoView({block:'nearest',behavior:'smooth'})})}
/* ---------------------------------------------------------------- Book V styles that Book IV does not have */
{const c2=document.createElement('style');c2.textContent=`
#b5 .formbar{position:absolute;left:12px;bottom:12px;z-index:3;display:flex;gap:6px;flex-wrap:wrap}
#b5 .formbar button{all:unset;cursor:pointer;padding:8px 13px;border-radius:10px;font-weight:700;font-size:14px;color:#f4f0ff;background:rgba(20,10,40,.78);border:1px solid rgba(200,160,255,.35)}
#b5 .formbar button.on{background:linear-gradient(90deg,#b04dff,#ff8a2a);border-color:transparent;color:#fff}#b5 .formbar button.tf{background:linear-gradient(90deg,#ff8a2a,#b04dff);color:#fff;border-color:transparent}
#b5 .formbar button:focus-visible{outline:2px solid #fff}
#b5 .preface{padding:34px max(4vw,22px) 50px;max-width:860px;margin:0 auto}#b5 .preface h1{font-size:40px;background:linear-gradient(90deg,#fff3e6,#ff9a4a 45%,#c79bff);-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:6px}
#b5 .preface .k{font:700 12px Rajdhani;letter-spacing:.3em;color:var(--br)}#b5 .preface p{font:19px/1.65 Georgia,serif;color:#ece6fa;margin:18px 0}#b5 .preface p:first-of-type::first-letter{font:700 54px/0.9 Cinzel;float:left;margin:6px 10px 0 0;color:#ff9a4a}
#b5 .el{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12.5px;font-weight:700;background:rgba(176,77,255,.18);border:1px solid rgba(200,160,255,.35);color:#e8dcff;margin-right:4px}
#b5 .lvl{padding:20px max(3vw,20px) 40px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:22px}
#b5 .lvl svg{width:100%;height:auto;background:radial-gradient(circle at 50% 30%,#2a1a4a,#0c0618);border-radius:16px;border:1px solid var(--ln)}
#b5 .lvl .chtabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}#b5 .lvl .chtabs button{all:unset;cursor:pointer;padding:6px 11px;border-radius:9px;border:1px solid var(--ln);font-weight:700;font-size:13.5px;color:#e8dcff}#b5 .lvl .chtabs button.on{background:var(--br);color:#1a0e06;border-color:var(--br)}
#b5 .legend{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;font-size:13px;color:var(--mu)}#b5 .legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
@media(max-width:1100px){#b5 .lvl{grid-template-columns:1fr}}`;document.head.appendChild(c2)}
const hex2=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
/* ---------------------------------------------------------------- overview */
function pgOver(){const B=D5.BOOK;main.innerHTML=`<div class="ov"><div class="stg"><div class="hero"><small>BOOK ${B.num} · ${E(B.chapters.toUpperCase())} · ${E(B.realm.toUpperCase())}</small><h1>${E(B.title)}</h1><p>${E(B.sub)} · <i>${E(B.tag)}</i></p></div></div>
 <div class="ovb"><section><div class="sec">THE STORY</div>${B.synopsis.map(p=>`<p>${E(p)}</p>`).join('')}<div class="sec" style="margin-top:18px">RETURNING</div><p style="font-size:14px;color:var(--mu)">${B.returning.map(r=>`<b style="color:#fff">${E(r[0])}:</b> ${E(r[1])}`).join('<br>')}</p></section>
 <section><div class="sec">NOW IN THE GAME · v1.8</div><p style="font-size:14px;color:var(--mu)"><b style="color:#fff">Seven chapters</b> (XXIX–XXXV) over the open Aether, with live hazards: breathing steps, sinking isles, gusts, element floors, rifts, lit glyph paths and falling sky.<br><b style="color:#fff">The Flaritivan Roost</b>, a hub of its own with a portal to every chapter.<br><b style="color:#fff">${D5.ENEMIES.length} foes and 7 bosses</b> with their phases: the spark, the masks, the storm, the Order.<br><b style="color:#fff">Three champions</b>: Kaedrin Vey (Corinthian and Draco forms), Mirel and Corvane. See <i>New champions</i>.</p></section>
 <section><div class="sec">THEMES</div><div class="th4">${B.themes.map(t=>`<div><i>${t[0]}</i><b>${E(t[1])}</b><span>${E(t[2])}</span></div>`).join('')}</div></section>
 <div class="chs">${D5.CH.map(c=>`<button class="chc" data-ch="${c.id}"><div class="im"><img src="${thumb(c.boss,true)}" alt=""><em>${ROM(c.n)||'XXIX'}</em></div><div class="tx"><b>${E(c.title)}</b><small>${E(c.place)}</small></div></button>`).join('')}</div></div></div>`;
 mount(main.querySelector('.stg'));setSky(0x120a2a,0xff8a5a);load('diorama');main.querySelector('.chs').addEventListener('click',e=>{const b=e.target.closest('[data-ch]');if(b){CHSEL=b.dataset.ch;go('ch')}})}
const R5=n=>({29:'XXIX',30:'XXX',31:'XXXI',32:'XXXII',33:'XXXIII',34:'XXXIV',35:'XXXV'})[n]||ROM(n);
/* ---------------------------------------------------------------- preface */
function pgPref(){main.innerHTML=`<div class="preface"><div class="k">BOOK V · PREFACE</div><h1>The Fire That Did Not Burn</h1>${D5.PREFACE.map(p=>`<p>${E(p)}</p>`).join('')}</div>`;HOST=null}
/* ---------------------------------------------------------------- chapters */
let CHSEL='ch29';
const ANY=()=>[...D5.ENEMIES,...D5.DRAGONS,...D5.SPIRITS,...D5.NPCS,{key:'kaedrin',name:'Kaedrin Vey'},{key:'starr',name:'Starr'}];
function pgCh(){const c=D5.CH.find(x=>x.id===CHSEL)||D5.CH[0],bs=D5.BOSSES.find(b=>b.key===c.boss),L=D5.LEVELS[c.id];const nm=k=>{const f=ANY().find(x=>x.key===k);return f?f.name:k};
 modelPage({title:'SEVEN CHAPTERS',items:D5.CH.map(x=>({key:x.id,name:R5(x.n)+' · '+x.title,sub:x.place,img:thumb(x.boss)})),sel:c.id,model:c.boss,sky:c.sky,clips:bs.clips,abil:bs.moves.map(m=>({lab:m[0],clip:m[2],fx:m[3]})),
  cap:`<small>CHAPTER ${R5(c.n)}</small><h2>${E(c.title)}</h2><span>${E(c.place)} · boss: ${E(bs.name)}</span>`,
  detail:`<div class="kick">CHAPTER ${R5(c.n)} · ${E(c.place.toUpperCase())}</div><h2>${E(c.title)}</h2><p>${E(c.intro)}</p>
  <h4>STORYBOARD</h4><div class="sb">${c.beats.map((b,i)=>`<div class="fr"><span class="n">${i+1}</span><b>${E(b[0])}</b><p>${E(b[1])}</p></div>`).join('')}</div>
  <h4>HOW IT ENDS</h4><div class="quote">${E(c.outro)}</div>
  <h4>MECHANICS AND SET PIECES</h4><ul class="bl">${c.mech.map(m=>`<li>${E(m)}</li>`).join('')}</ul>
  ${L?`<h4>WHAT MAKES THIS ARENA UNIQUE</h4><p>${E(L.unique)}</p>`:''}
  <h4>THE BOSS FIGHT</h4><div class="ph3">${bs.phases.map(p=>`<div><b>${E(p[0])}</b>${E(p[1])}</div>`).join('')}</div>
  <h4>CAST</h4><div class="tags"><span>👑 ${E(bs.name)}, ${E(bs.title)}</span>${c.enemies.map(k=>`<span>👾 ${E(nm(k))}</span>`).join('')}<span>🛡 ${c.ally==='all'?'The whole Order':E(nm(c.ally))}</span></div>
  <p style="margin-top:14px"><button class="btn5" data-lvl="${c.id}" style="all:unset;cursor:pointer;padding:7px 12px;border-radius:9px;background:var(--br);color:#1a0e06;font-weight:700">🧭 Open the level design</button></p>`,
  pick:k=>{CHSEL=k;pgCh()}});
 main.querySelector('[data-lvl]').onclick=()=>{LVL=c.id;go('lvl')}}
/* ---------------------------------------------------------------- the Draco Warrior */
let FORM='kaedrin';
function pgWar(){const W=D5.WARRIOR,F=W.forms.find(f=>f.key===FORM),other=W.forms.find(f=>f.key!==FORM);
 const ab=[{lab:'Attack · '+F.basic[0],clip:F.basic[2],fx:F.basicFx},...F.abilities.map(a=>({lab:a.k+' · '+a.n,clip:a.clip,fx:a.fx,tf:a.transform}))];
 modelPage({title:'THE GREAT WARRIOR',items:W.forms.map(f=>({key:f.key,name:f.name,sub:W.name,img:thumb(f.key)})),sel:FORM,model:FORM,sky:FORM==='kaedrin'?[0x0c0626,0x4a2a7a]:[0x0a0414,0x5a2240],clips:F.clips,abil:ab,start:FORM==='kaedrinDraco'?'hover':'idle',
  cap:`<small>${E(W.role.toUpperCase())}</small><h2>${E(W.name)}</h2><span>${E(F.name)} · ${E(W.title)}</span>`,
  detail:`<div class="kick">THE DRACO WARRIOR · ${E(F.name.toUpperCase())}</div><h2 style="color:${W.col}">${E(W.name)}</h2><div class="sub">${E(W.title)}</div><p>${E(W.origin)}</p>
  <h4>THIS FORM</h4><p>${E(F.look)}</p>
  <h4>KIT · TAP TO PREVIEW</h4><div class="ab-r"><div class="k p">P</div><div><b>${E(F.passive[0])}</b><small>${E(F.passive[1])}</small></div></div><div class="ab-r" data-play="0"><div class="k">⚔</div><div><i>basic</i><b>${E(F.basic[0])}</b><small>${E(F.basic[1])}</small></div></div>
  ${F.abilities.map((a,i)=>`<div class="ab-r" data-play="${i+1}"><div class="k">${a.k}</div><div><i>${a.cd}s</i><b>${E(a.n)}</b><small>${E(a.d)}</small></div></div>`).join('')}
  <h4>THE TRANSFORMATION</h4><ul class="bl">${W.transform.map(x=>`<li>${E(x)}</li>`).join('')}</ul>
  <h4>EMOTES</h4><div class="emo">${W.emotes.map(e=>`<button data-emo="${e[1]}"><b>${E(e[0])}</b><small>${E(e[2])}</small></button>`).join('')}</div>
  <h4>ANIMATION SET</h4><ul class="bl">${F.anims.map(a=>`<li>${E(a)}</li>`).join('')}</ul>
  <h4>THE OTHER FORM</h4><p><b style="color:#fff">${E(other.name)}:</b> ${E(other.look)}</p>`,pick:k=>{FORM=k;pgWar()}});
 /* the transform plays the Ascension (or Release) and swaps the model at the flash */
 const doTf=()=>{const to=FORM==='kaedrin'?'kaedrinDraco':'kaedrin',up=to==='kaedrinDraco';play(up?'transform':'revert',false,[[.05,'helixFlame',{h:up?4.2:3.4,dur:1.25}],[.47,'flash',{c:0xffffff,r:up?4:3}],[.5,'burst',{c:up?0xff8a2a:0xd9b8ff}],[.52,'ring',{c:0xb04dff,r:6,y:.3}],[.56,up?'feathersFall':'burst',{c:0xd9b8ff}],[.62,'ring',{c:0xff8a2a,r:4,y:1.2}]],to)};
 window.__b5form=k=>{FORM=k;const items=main.querySelectorAll('.lst .it');items.forEach(b=>b.classList.toggle('on',b.dataset.k===k));const iv=setInterval(()=>{if(cur!=='war'){clearInterval(iv);return}if(!/transform|revert/.test(CLIP.n)){clearInterval(iv);const cam=CAM.position.clone();pgWar();CAM.position.copy(cam)}},120)};
 const stg=main.querySelector('.stg'),fb=document.createElement('div');fb.className='formbar';fb.innerHTML=W.forms.map(f=>`<button data-f="${f.key}" class="${f.key===FORM?'on':''}">${E(f.name)}</button>`).join('')+`<button class="tf" data-tf="1">✦ ${FORM==='kaedrin'?'Transform':'Release'}</button>`;stg.appendChild(fb);
 fb.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tf){doTf();return}if(b.dataset.f&&b.dataset.f!==FORM){FORM=b.dataset.f;pgWar()}};
 main.querySelector('.clips').addEventListener('click',e=>{const b=e.target.closest('button[data-fx]');if(!b)return;const a=ab[+b.dataset.fx];if(a&&a.tf){e.stopImmediatePropagation();doTf()}},true);
 main.querySelector('.dt').addEventListener('click',e=>{const r=e.target.closest('[data-play]');if(r){const a=ab[+r.dataset.play];if(a&&a.tf){e.stopImmediatePropagation();doTf()}}const em=e.target.closest('[data-emo]');if(em)play(em.dataset.emo,false)},true)}
/* ---------------------------------------------------------------- v1.8 · the new playable champions (Mirel, Corvane) */
let CH5K='mirel';
function pgChamp5(){const C=D5.CHAMPS.find(x=>x.key===CH5K);
 const ab=[{lab:'Attack · '+C.basic[0],clip:C.basic[2],fx:C.basicFx},...C.abilities.map(a=>({lab:a.k+' · '+a.n,clip:a.clip,fx:a.fx}))];
 modelPage({title:'NEW CHAMPIONS',items:[{key:'kaedrin',name:'Kaedrin Vey',sub:'The Draco Warrior · see its own page',img:thumb('kaedrin')},...D5.CHAMPS.map(c=>({key:c.key,name:c.name,sub:c.role,img:thumb(c.key)}))],sel:C.key,model:C.key,sky:C.key==='mirel'?[0x1a0f08,0x6a4a2a]:[0x0a0a24,0x3a2a6a],clips:C.clips,abil:ab,
  cap:`<small>${E(C.role.toUpperCase())}</small><h2>${E(C.name)}</h2><span>${E(C.title)} · joins in ${E(C.joins)}</span>`,
  detail:`<div class="kick">PLAYABLE CHAMPION · JOINS IN ${E(C.joins.toUpperCase())}</div><h2 style="color:${C.col}">${E(C.name)}</h2><div class="sub">${E(C.title)}</div><p>${E(C.origin)}</p>
  <h4>LOOK</h4><p>${E(C.look)}</p>
  <h4>KIT · TAP TO PREVIEW</h4><div class="ab-r"><div class="k p">P</div><div><b>${E(C.passive[0])}</b><small>${E(C.passive[1])}</small></div></div><div class="ab-r" data-play="0"><div class="k">⚔</div><div><i>basic</i><b>${E(C.basic[0])}</b><small>${E(C.basic[1])}</small></div></div>
  ${C.abilities.map((a,i)=>`<div class="ab-r" data-play="${i+1}"><div class="k">${a.k}</div><div><i>${a.cd}s</i><b>${E(a.n)}</b><small>${E(a.d)}</small></div></div>`).join('')}
  <h4>EMOTES</h4><div class="emo">${C.emotes.map(e=>`<button data-emo="${e[1]}"><b>${E(e[0])}</b><small>${E(e[2])}</small></button>`).join('')}</div>
  <h4>ANIMATION SET</h4><ul class="bl">${C.anims.map(a=>`<li>${E(a)}</li>`).join('')}</ul>
  <h4>IN THE GAME</h4><ul class="bl"><li>Unlocked when you clear ${E(C.joins)}; playable everywhere after that, in every book and in multiplayer.</li><li>Keys 1, 2, 3, 4, E and F like every other champion, with the basic combo, block and roll.</li></ul>`,
  pick:k=>{if(k==='kaedrin'){go('war');return}CH5K=k;pgChamp5()}});
 main.querySelector('.dt').addEventListener('click',e=>{const em=e.target.closest('[data-emo]');if(em)play(em.dataset.emo,false)},true)}
/* ---------------------------------------------------------------- primordial spirits */
let SPK='aurelith';
function pgSpirit(){const s=D5.SPIRITS.find(x=>x.key===SPK);
 modelPage({title:'PRIMORDIAL SPIRITS',items:D5.SPIRITS.map(x=>({key:x.key,name:x.name,sub:x.title,img:thumb(x.key)})),sel:s.key,model:s.key,sky:[0x05031a,0x3a2a6a],clips:['idle','pulse','cast','shatter'],
  abil:[{lab:'Manifest',clip:'pulse',fx:[[.2,'ring',{c:0xffd27a,r:4,y:2}],[.3,'feathersFall',{c:0xffffff}]]}],
  cap:`<small>PRIMORDIAL SPIRIT · ${E(s.elem.toUpperCase())}</small><h2>${E(s.name)}</h2><span>${E(s.title)}</span>`,
  detail:`<div class="kick">PRIMORDIAL SPIRIT · FORGED IN CHAPTER ${R5(s.ch)}</div><h2>${E(s.name)}</h2><div class="sub">${E(s.title)}</div><p><span class="el">${E(s.elem)}</span></p><p>${E(s.desc)}</p>
  <h4>ITS WISDOM</h4><div class="quote">${E(s.wisdom)}</div>
  <h4>THE SPIRITS IN THIS BOOK</h4><ul class="bl"><li>They existed before anything could think, and they will exist after.</li><li>In Book V the Order forges them into shapes for the first time; that is why they look half-finished, rings and ribbons still turning into place.</li><li>Each grants a blessing in its chapter: stand in its light to gain its element for a while.</li>${s.boss?'<li><b>This one is a boss:</b> the Forge was rushed.</li>':''}</ul>`,pick:k=>{SPK=k;pgSpirit()}})}
/* ---------------------------------------------------------------- the dragons of the Aether */
let DRK='solvanyr';
function pgDragon(){const d=D5.DRAGONS.find(x=>x.key===DRK);
 const moves=[{lab:'Breath',clip:'breath',fx:[[.25,'breath',{c:d.key==='thalveyn'?0x7af0ff:d.key==='nimbrathe'?0xbfefff:d.key==='solvanyr'?0xffe6a0:d.key==='umbriel'?0xb9a8ff:d.key==='grauvoth'?0x9a8a6a:d.key==='vasha'?0xff6fa8:0xff8a2a,len:9,y:d.key==='vey'?1:3}]]},{lab:'Wingbeat',clip:'flap',fx:[[.3,'wind',{c:0xd9b8ff,len:8}]]},{lab:'Roar',clip:'roar',fx:[[.3,'ring',{c:0xff8a2a,r:4}]]}];
 modelPage({title:'DRAGONS OF THE AETHER',items:D5.DRAGONS.map(x=>({key:x.key,name:x.name,sub:x.title,img:thumb(x.key)})),sel:d.key,model:d.key,sky:[0x0a0620,0x4a2a7a],clips:['idle','hover','flap','breath','roar','swoop'],abil:moves,start:'hover',
  cap:`<small>${E(d.role.toUpperCase())}</small><h2>${E(d.name)}</h2><span>${E(d.title)}</span>`,
  detail:`<div class="kick">THE ORDER OF THE FLARITIVAN DRAGONS</div><h2>${E(d.name)}</h2><div class="sub">${E(d.title)}</div><p><span class="el">${E(d.elem)}</span></p><p>${E(d.desc)}</p>
  <h4>ITS WISDOM</h4><div class="quote">${E(d.wisdom)}</div><h4>IN THE STORY</h4><p>${E(d.role)}</p>
  <h4>MOVES · TAP TO PREVIEW</h4>${moves.map((m,i)=>`<div class="ab-r" data-play="${i}"><div class="k">${i+1}</div><div><b>${E(m.lab)}</b><small>${['A cone of its element.','A gust that pushes everything back.','A roar that shakes the ground.'][i]}</small></div></div>`).join('')}
  <h4>DRAGONS IN THE GAME</h4><ul class="bl"><li>Every dragon flies its own route through its chapter and lands on set perches.</li><li>Order dragons are allies: stand near one in a raid to gain its element.</li><li>Solvanyr and Thalveyn are walkable: whole arenas take place on their backs.</li></ul>`,pick:k=>{DRK=k;pgDragon()}})}
/* ---------------------------------------------------------------- enemies */
let FOE='featherwisp';
function pgFoe(){const e=D5.ENEMIES.find(x=>x.key===FOE);const ab=e.abil.map(a=>({lab:a[0],clip:a[2],fx:a[3]}));
 modelPage({title:'ENEMIES OF THE AETHER',items:D5.ENEMIES.map(x=>({key:x.key,name:x.name,sub:x.role,img:thumb(x.key)})),sel:e.key,model:e.key,clips:e.clips,abil:ab,
  cap:`<small>${E(e.role.toUpperCase())}</small><h2>${E(e.name)}</h2><span>${E(e.where)}</span>`,
  detail:`<div class="kick">ENEMY · ${E(e.where.toUpperCase())}</div><h2>${E(e.name)}</h2><div class="sub">${E(e.role)}</div><p>${E(e.desc)}</p>
  <h4>BEHAVIOUR</h4><ul class="bl">${e.behave.map(b=>`<li>${E(b)}</li>`).join('')}</ul>
  <h4>ABILITIES · TAP TO PREVIEW</h4>${e.abil.map((a,i)=>`<div class="ab-r" data-play="${i}"><div class="k">${i+1}</div><div><b>${E(a[0])}</b><small>${E(a[1])}</small></div></div>`).join('')}
  <h4>BOOK V ENEMY DOCTRINE</h4><ul class="bl">${D5.DOCTRINE.map(d=>`<li>${E(d)}</li>`).join('')}</ul>`,pick:k=>{FOE=k;pgFoe()}})}
/* ---------------------------------------------------------------- bosses */
let BOSS='pyrellion';
function pgBoss(){const b=D5.BOSSES.find(x=>x.key===BOSS),c=D5.CH.find(x=>x.n===b.ch);const ab=b.moves.map(m=>({lab:m[0],clip:m[2],fx:m[3]}));
 modelPage({title:'SEVEN BOSSES',items:D5.BOSSES.map(x=>({key:x.key,name:x.name,sub:'Ch. '+R5(x.ch)+' · '+x.title,img:thumb(x.key)})),sel:b.key,model:b.key,sky:c.sky,clips:b.clips,abil:ab,
  cap:`<small>CHAPTER ${R5(b.ch)} BOSS</small><h2>${E(b.name)}</h2><span>${E(b.title)}</span>`,
  detail:`<div class="kick">BOSS · CHAPTER ${R5(b.ch)} · ${E(c.title.toUpperCase())}</div><h2>${E(b.name)}</h2><div class="sub">${E(b.title)}</div><p>${E(b.lore)}</p>
  <h4>PHASES</h4><div class="ph3">${b.phases.map(p=>`<div><b>${E(p[0])}</b>${E(p[1])}</div>`).join('')}</div>
  <h4>MOVES · TAP TO PREVIEW</h4>${b.moves.map((m,i)=>`<div class="ab-r" data-play="${i}"><div class="k">${i+1}</div><div><b>${E(m[0])}</b><small>${E(m[1])}</small></div></div>`).join('')}
  <h4>PROJECTILES</h4><p>${E(b.proj)}</p><h4>UNSAFE GROUND</h4><p>${E(b.ground)}</p>`,pick:k=>{BOSS=k;pgBoss()}})}
/* ---------------------------------------------------------------- characters */
let NPC='kindle';
function pgNpc(){const n=D5.NPCS.find(x=>x.key===NPC);
 modelPage({title:'STORY CHARACTERS',items:D5.NPCS.map(x=>({key:x.key,name:x.name,sub:x.title,img:thumb(x.key)})),sel:n.key,model:n.key,clips:n.clips,
  cap:`<small>${E(n.where.toUpperCase())}</small><h2>${E(n.name)}</h2><span>${E(n.title)}</span>`,
  detail:`<div class="kick">STORY CHARACTER · ${E(n.where.toUpperCase())}</div><h2>${E(n.name)}</h2><div class="sub">${E(n.title)}</div><p>${E(n.desc)}</p><h4>ROLE</h4><p>${E(n.role)}</p><h4>LINES</h4>${n.lines.map(l=>`<div class="quote" style="margin-bottom:6px">${E(l)}</div>`).join('')}`,pick:k=>{NPC=k;pgNpc()}})}
/* ---------------------------------------------------------------- the Aether kit */
let KITS='diorama';
function pgKit(){const k=D5.KIT.find(x=>x[0]===KITS);
 modelPage({title:'THE AETHER KIT',items:D5.KIT.map(x=>({key:x[0],name:x[1],sub:x[0]==='diorama'?'Set piece':'Object',img:thumb(x[0])})),sel:k[0],model:k[0],clips:['idle'],sky:[0x0e0824,0x5a3a6a],
  cap:`<small>AETHER KIT</small><h2>${E(k[1])}</h2>`,detail:`<div class="kick">AETHER KIT</div><h2>${E(k[1])}</h2><p>${E(k[2])}</p>
  <h4>BUILT FOR THE GAME</h4><ul class="bl"><li>Made only from the game’s primitives (boxes, cylinders, tori, rough icosahedra) with flat shading, so the port works the way Book IV’s did.</li><li>Shared pearl-stone, gold, violet and orange materials, so whole districts of the Aether can be dressed from the kit.</li><li>Islands bob, flames flicker, rings turn and bridges ripple on their own.</li><li>Floors are separated into layers, with no shared planes, so nothing tears or flickers.</li></ul>`,pick:x=>{KITS=x;pgKit()}})}
/* ---------------------------------------------------------------- level designs */
let LVL='ch29';
const TCOL={ground:'#c8b8a0',sky:'#9a7ad8',isle:'#e8dcff',skiff:'#d8a060',dragonback:'#ff9a4a',forge:'#6affc8',rift:'#ff4f7a',sanctum:'#ffd27a'};
const TLAB={ground:'Solid ground',sky:'Open sky edges (falls)',isle:'Drifting feather isles',skiff:'Moving skiff deck',dragonback:'On a flying dragon',forge:'Rotating forge ring',rift:'Rifts to a lower tier',sanctum:'Glyph-path floor'};
function mapSVG(L){const rooms=L.rooms,gap=10;let y=10;const W=Math.max(...rooms.map(r=>r[2]))+40;const placed=rooms.map((r,i)=>{const o={r,x:(W-r[2])/2+(i%2?-6:6),y,w:r[2],h:r[3]};y+=r[3]+gap;return o});const H=y+4,sc=Math.min(10,620/H);
 let s=`<svg viewBox="0 0 ${W*sc} ${H*sc}" role="img" aria-label="Level layout">`;
 for(let i=0;i<placed.length-1;i++){const a=placed[i],b=placed[i+1];s+=`<line x1="${(a.x+a.w/2)*sc}" y1="${(a.y+a.h)*sc}" x2="${(b.x+b.w/2)*sc}" y2="${b.y*sc}" stroke="#ffd27a" stroke-width="${2.5}" stroke-dasharray="6 5"/>`}
 placed.forEach((o,i)=>{const t=o.r[1],c=TCOL[t]||'#888',open=/sky|dragonback|rift|forge/.test(t);s+=`<g><rect x="${o.x*sc}" y="${o.y*sc}" width="${o.w*sc}" height="${o.h*sc}" rx="${t==='isle'||t==='forge'?o.w*sc/2.4:10}" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="2.5" ${open?'stroke-dasharray="9 6"':''}/>`;
  if(t==='forge')s+=`<circle cx="${(o.x+o.w/2)*sc}" cy="${(o.y+o.h/2)*sc}" r="${o.w*sc*.18}" fill="#6affc8" fill-opacity=".35"/>`;if(t==='dragonback')s+=`<path d="M${(o.x+o.w/2)*sc} ${(o.y+2)*sc} l${-o.w*sc*.9} ${o.h*sc*.35} l${o.w*sc*.9} ${o.h*sc*.15} l${o.w*sc*.9} ${-o.h*sc*.15}z" fill="#ff9a4a" fill-opacity=".25"/>`;
  s+=`<text x="${(o.x+o.w/2)*sc}" y="${(o.y+o.h/2)*sc}" fill="#fff" font-family="Rajdhani,sans-serif" font-weight="700" font-size="${Math.max(12,Math.min(16,o.w*sc/9))}" text-anchor="middle">${i+1}. ${E(o.r[0])}</text><text x="${(o.x+o.w/2)*sc}" y="${(o.y+o.h/2)*sc+16}" fill="#d9c8ff" font-family="Rajdhani,sans-serif" font-size="12" text-anchor="middle">${o.r[2]}×${o.r[3]} m</text></g>`});
 return s+'</svg>'}
function pgLvl(){const c=D5.CH.find(x=>x.id===LVL),L=D5.LEVELS[LVL];
 main.innerHTML=`<div class="lvl"><section><div class="chtabs">${D5.CH.map(x=>`<button data-l="${x.id}" class="${x.id===LVL?'on':''}">${R5(x.n)}</button>`).join('')}</div>${mapSVG(L)}
  <div class="legend">${Object.keys(TCOL).map(k=>`<span><i style="background:${TCOL[k]}"></i>${TLAB[k]}</span>`).join('')}</div><p style="font-size:13px;color:var(--mu)">Dashed outlines are open edges: walk or get knocked off and you fall (25% of your health, back to the last safe ground), except rift rooms, which drop you to the tier below.</p></section>
  <section><div class="sec">CHAPTER ${R5(c.n)} · ${E(c.place.toUpperCase())}</div><h2 style="font:700 28px Cinzel;color:#fff;margin:4px 0 10px">${E(c.title)}</h2><div class="quote">${E(L.unique)}</div>
  <h4 style="font:700 12px Rajdhani;letter-spacing:.22em;color:var(--br);margin:16px 0 8px">THE WORLD · ${E(L.feel.toUpperCase())}</h4><ul class="bl"><li><b>Sky:</b> ${E(L.sky)}</li><li><b>Underfoot:</b> ${E(L.ground)}</li><li><b>Getting around:</b> ${E(L.travel)}</li><li><b>Sound:</b> ${E(L.sound)}</li></ul>
  <h4 style="font:700 12px Rajdhani;letter-spacing:.22em;color:var(--br);margin:16px 0 8px">ROOMS IN ORDER</h4><div class="sb">${L.rooms.map((r,i)=>`<div class="fr"><span class="n">${i+1}</span><b>${E(r[0])}</b> <span class="el">${E(TLAB[r[1]]||r[1])}</span><p>${E(r[4])}</p></div>`).join('')}</div></section></div>`;HOST=null;
 main.querySelector('.chtabs').onclick=e=>{const b=e.target.closest('[data-l]');if(b){LVL=b.dataset.l;pgLvl()}}}
/* ---------------------------------------------------------------- story */
function pgStory(){const S=D5.STORY,byCh={};for(const p of D5.LORE5)(byCh[p[0]]=byCh[p[0]]||[]).push(p);
 main.innerHTML=`<div class="lore"><section><div class="sec">THREE ACTS</div><div class="sb">${S.acts.map((a,i)=>`<div class="fr"><span class="n">${i+1}</span><b>${E(a[0])}</b> <small style="color:var(--mu)">${E(a[1])}</small><p>${E(a[2])}</p></div>`).join('')}</div>
 <div class="sec" style="margin-top:20px">CHARACTER ARCS</div>${S.arcs.map(a=>`<div class="ab-r" style="cursor:default"><div class="k p">✦</div><div><b>${E(a[0])}</b><small>${E(a[1])}</small></div></div>`).join('')}
 <div class="sec" style="margin-top:20px">INTERLUDES</div>${S.interludes.map(a=>`<div class="quote" style="margin-bottom:8px"><b style="font-style:normal">${E(a[0])}.</b> ${E(a[1])}</div>`).join('')}</section>
 <section><div class="sec">BOOK V LORE PAGES · ${D5.LORE5.length} SAMPLES</div>${D5.CH.map(c=>`<h4 style="font:700 12px Rajdhani;letter-spacing:.22em;color:var(--br);margin:14px 0 8px">CHAPTER ${R5(c.n)} · ${E(c.title.toUpperCase())}</h4>${(byCh[c.id]||[]).map(p=>`<div class="pg"><b>${E(p[1])}</b><i>${E(p[2])}</i><p>${E(p[3])}</p></div>`).join('')}`).join('')}</section></div>`;HOST=null}
/* ---------------------------------------------------------------- art and lore */
function pgLore(){const A=D5.ART;
 main.innerHTML=`<div class="lore"><section><div class="sec">ART DIRECTION · THE AETHER</div><p>Feather-weight and enormously strong: pearl stone and feathers that float, gold Aurealia script turning in rings, and two lights everywhere, aether violet and ember orange. Where Book IV was brass and neon, Book V is light, script and fire.</p>
 <div class="sw">${A.palette.map(s=>`<span><i style="background:${hex2(s[1])}"></i>${E(s[0])}</span>`).join('')}</div>
 <h4 style="font:700 12px Rajdhani;letter-spacing:.22em;color:var(--br);margin:18px 0 8px">MOTIFS</h4><ul class="bl">${A.motifs.map(m=>`<li>${E(m)}</li>`).join('')}</ul>
 <div class="sec" style="margin-top:22px">THE RELINQUISHED ADVANCEMENT</div><p>The Order’s name for its oldest work: the Enlightened Augmentation of Knowledge, Information and Data, cultivated for thousands of millennia and given back to every realm. In Book V it accelerates beyond anyone’s ability to follow, and the census engines of the new Legions try to keep count. The book’s question is who gets left behind when knowing moves this fast.</p></section>
 <section><div class="sec">THE ORIGINAL AUREALIA</div><p>Before Aurealius Maximus founded the Aurealium Order there were the Aurealia: neither gods nor people, simply first. The most powerful of them, the Aurealavarians, specialised in the Flaritivan practices, giving fire without losing it. From those practices rose the dragons of the Aether, each with its own spiritual element and wisdom. The Order is a refounding of theirs.</p>
 <div class="sec" style="margin-top:22px">NEXT, AFTER YOUR PREVIEW</div><ul class="bl"><li>Kaedrin Vey as a playable champion with both forms, the transformation and flight</li><li>Full chapter scenes (ch29–ch35) built from these level designs, including the dragonback arenas</li><li>Game-ready AI for the enemies, dragons, spirits and bosses</li><li>The Book V lore pages in the Lore menu, and Book V emotes on the wheel</li></ul></section></div>`;HOST=null}
function go(p){cur=p;sec.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));main.scrollTop=0;
 ({over:pgOver,pref:pgPref,ch:pgCh,war:pgWar,champ5:pgChamp5,spirit:pgSpirit,dragon:pgDragon,foe:pgFoe,boss:pgBoss,npc:pgNpc,kit:pgKit,lvl:pgLvl,story:pgStory,lore:pgLore})[p]()}

window.B5W={show,go,play,load,spawn,get model(){return MOD},get clip(){return CLIP}};
})();
