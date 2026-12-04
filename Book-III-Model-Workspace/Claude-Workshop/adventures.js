/* =====================================================================================================
   WORKSHOP · ADVENTURES — a separate section of the workshop for adventure and mini-game maps.
   Panels: Playtest (Labyrinth, Kit Range, Grove) · Map kit · Enemies & twists · Modifiers & co-op · The Grove ·
           Atlas preview · Port plan.
   The playtest runs a small engine that reads the same game-format scenes ADV generates, so what you play here is what the
   game port will load. Desktop: WASD, mouse, keys. Phone: a joystick and big buttons.
   ===================================================================================================== */
(()=>{
const A=ADV,$=s=>document.querySelector(s),E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const {PZ,poseApply,charMats,outlineify}=NCK;const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,angd=(a,b)=>{let d=b-a;while(d>PI)d-=TAU;while(d<-PI)d+=TAU;return d};
const store={get(k,d){try{const v=localStorage.getItem('adv.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('adv.'+k,JSON.stringify(v))}catch(e){}}};
/* ---------------------------------------------------------------- styles */
const css=document.createElement('style');css.textContent=`
#adv{position:fixed;left:0;right:0;top:var(--hdr,58px);bottom:0;display:grid;grid-template-columns:210px 1fr;background:#070a18;z-index:5;color:#e8ecff;font:14px/1.45 Inter,system-ui,sans-serif}
#adv[hidden]{display:none}
#adv .an{border-right:1px solid rgba(255,255,255,.08);padding:14px 10px;display:flex;flex-direction:column;gap:4px;overflow:auto;background:linear-gradient(180deg,#0b1024,#070a18)}
#adv .an h3{margin:4px 8px 10px;font:800 11px/1 Inter,sans-serif;letter-spacing:.22em;color:#ffc35a}
#adv .an button{all:unset;cursor:pointer;padding:10px 12px;border-radius:10px;color:#cdd5f5;font-weight:600;display:flex;gap:10px;align-items:center}
#adv .an button:hover{background:rgba(255,255,255,.05)}#adv .an button.on{background:rgba(77,255,195,.1);color:#fff;box-shadow:inset 3px 0 0 #4dffc3}
#adv .an .ft{margin-top:auto;font-size:11.5px;color:#8a93b8;padding:8px}
#adv .am{position:relative;overflow:auto}
#adv .pg{padding:22px 26px 40px;max-width:1240px}
#adv h1{margin:0 0 4px;font:800 26px/1.2 'Cinzel',Georgia,serif;color:#fff;letter-spacing:.02em}#adv h2{margin:22px 0 10px;font:700 15px/1.2 Inter,sans-serif;color:#ffc35a;letter-spacing:.12em;text-transform:uppercase}
#adv .lede{color:#aab3d6;max-width:760px;margin:0 0 16px}
#adv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
#adv .card{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
#adv .card img{width:100%;aspect-ratio:4/3;object-fit:cover;background:#0b1024;display:block}
#adv .card .cb{padding:11px 13px 13px;display:flex;flex-direction:column;gap:6px;flex:1}
#adv .card b{font-size:15px;color:#fff}#adv .card p{margin:0;color:#b8c0e0;font-size:13px}#adv .card code{font:11.5px ui-monospace,monospace;color:#8af0cf;background:rgba(77,255,195,.06);padding:5px 7px;border-radius:7px;display:block;white-space:pre-wrap}
#adv .pill{display:inline-flex;gap:5px;align-items:center;font:700 10.5px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.07);color:#cdd5f5}
#adv .btn2{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:11px;background:linear-gradient(180deg,#ffd27a,#e0a030);color:#1a1206;font-weight:800;letter-spacing:.02em}
#adv .btn2.gh{background:rgba(255,255,255,.06);color:#e8ecff;border:1px solid rgba(255,255,255,.12);font-weight:700}
#adv table{border-collapse:collapse;width:100%;font-size:13px}#adv th,#adv td{text-align:left;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:top}#adv th{color:#8a93b8;font-weight:700;font-size:11px;letter-spacing:.12em;text-transform:uppercase}
#adv .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#adv .tog{all:unset;cursor:pointer;display:flex;gap:10px;align-items:flex-start;padding:11px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.03)}
#adv .tog.on{border-color:#4dffc3;background:rgba(77,255,195,.08)}#adv .tog i{font-style:normal;font-size:20px}#adv .tog small{display:block;color:#aab3d6}#adv .tog em{font-style:normal;color:#ffc35a;font-weight:700;margin-left:auto;white-space:nowrap}
/* playtest */
#adv .pt{position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr}
#adv .pbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.08);background:#0a0f22}
#adv .pbar select,#adv .pbar input{background:#121a36;color:#e8ecff;border:1px solid rgba(255,255,255,.14);border-radius:9px;padding:7px 9px;font:600 13px Inter,sans-serif}
#adv .pv{position:relative;overflow:hidden;touch-action:none;background:#05070f}#adv .pv>canvas{display:block;width:100%;height:100%}
#adv .hud{position:absolute;inset:0;pointer-events:none;font-family:Inter,sans-serif}
#adv .hud .hp{position:absolute;left:14px;top:12px;width:min(280px,46vw)}#adv .hud .bar{height:12px;border-radius:7px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.15);overflow:hidden;position:relative}
#adv .hud .bar i{position:absolute;inset:0;background:linear-gradient(90deg,#4dffc3,#2ab08a);transform-origin:left}#adv .hud .bar u{position:absolute;inset:0;background:rgba(255,195,90,.7);transform-origin:left}
#adv .hud .st{display:flex;gap:10px;margin-top:6px;font:800 13px Inter;text-shadow:0 1px 3px #000;flex-wrap:wrap}#adv .hud .st span{background:rgba(5,8,20,.6);padding:3px 8px;border-radius:8px}
#adv .hud .obj{position:absolute;right:14px;top:206px;width:min(300px,44vw);background:rgba(5,8,20,.72);border:1px solid rgba(255,195,90,.35);border-radius:12px;padding:10px 12px;font-size:12.5px}
#adv .hud .obj b{display:block;color:#ffc35a;font-size:10.5px;letter-spacing:.2em;margin-bottom:4px}#adv .hud .obj .o{color:#fff;font-weight:700}#adv .hud .obj .x{color:#8a93b8;margin-top:4px}
#adv .hud canvas.mm{position:absolute;right:14px;top:12px;width:186px;height:186px;border-radius:14px;border:2px solid rgba(255,195,90,.55);background:rgba(5,8,20,.8)}
#adv .hud .bell{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:rgba(5,8,20,.72);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:5px 14px;font:700 12.5px Inter;white-space:nowrap}
#adv .hud .prompt{position:absolute;left:50%;bottom:120px;transform:translateX(-50%);background:rgba(5,8,20,.85);border:1px solid #ffc35a;border-radius:999px;padding:7px 16px;font:700 14px Inter;display:none}
#adv .hud .toast3{position:absolute;left:50%;top:56px;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center}
#adv .hud .toast3 div{background:rgba(5,8,20,.88);border:1px solid rgba(77,255,195,.5);border-radius:10px;padding:7px 14px;font:600 13.5px Inter;animation:advt 3.2s forwards}
@keyframes advt{0%{opacity:0;transform:translateY(-6px)}8%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0}}
#adv .hud .dn{position:absolute;font:900 15px Inter;color:#fff;text-shadow:0 2px 4px #000;transform:translate(-50%,-50%);white-space:nowrap}
#adv .hud .buffs{position:absolute;left:14px;top:84px;display:flex;gap:6px}#adv .hud .buffs span{background:rgba(5,8,20,.7);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:3px 7px;font:700 12px Inter}
#adv .hud .keys{position:absolute;left:14px;bottom:14px;font:600 11.5px Inter;color:#aab3d6;background:rgba(5,8,20,.6);padding:6px 10px;border-radius:9px}
#adv .ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(3,5,12,.66);pointer-events:auto;z-index:3}#adv .ov.on{display:flex}
#adv .box{background:#0d1330;border:1px solid rgba(255,195,90,.4);border-radius:18px;padding:20px 22px;width:min(520px,92%);max-height:86%;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#adv .box h3{margin:0 0 6px;font:800 20px 'Cinzel',Georgia,serif;color:#ffc35a}
#adv .shop{display:grid;gap:8px;margin:12px 0}#adv .shop button{all:unset;cursor:pointer;display:grid;grid-template-columns:32px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}
#adv .shop button:disabled{opacity:.45;cursor:default}#adv .shop i{font-style:normal;font-size:22px}#adv .shop small{display:block;color:#aab3d6}
#adv .bigmap{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(78vh,84%);height:auto;aspect-ratio:1;border-radius:18px;border:2px solid #ffc35a;background:rgba(5,8,20,.92);display:none;pointer-events:auto;z-index:2}#adv .bigmap.on{display:block}
/* touch controls */
#adv .tc{position:absolute;inset:0;pointer-events:none;display:none}#adv.touch .tc{display:block}
#adv .joy{position:absolute;left:22px;bottom:26px;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.18);pointer-events:auto}
#adv .joy i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;border-radius:50%;background:rgba(77,255,195,.35);border:2px solid #4dffc3}
#adv .tb{position:absolute;right:16px;bottom:18px;display:grid;grid-template-columns:62px 62px 84px;grid-template-rows:62px 62px;gap:10px;pointer-events:auto}#adv .tb .a{grid-column:3;grid-row:1/3}
#adv .tb button{all:unset;border-radius:50%;background:rgba(10,15,34,.75);border:2px solid rgba(255,255,255,.22);color:#fff;font:800 12px Inter;display:flex;align-items:center;justify-content:center;text-align:center;touch-action:none}
#adv .tb button.a{background:rgba(255,90,90,.35);border-color:#ff8a8a;width:84px;height:84px;align-self:center;font-size:26px}#adv .tb button:active{transform:scale(.92)}
#adv .tr{position:absolute;right:18px;top:206px;display:flex;flex-direction:column;gap:8px;pointer-events:auto}#adv .tr button{all:unset;width:46px;height:46px;border-radius:12px;background:rgba(10,15,34,.75);border:1px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:18px}
/* fishing / garden */
#adv .reel{position:absolute;right:16%;top:50%;transform:translateY(-50%);width:46px;height:300px;border-radius:12px;background:rgba(5,8,20,.85);border:2px solid #4de0ff;display:none;pointer-events:none}#adv .reel.on{display:block}
#adv .reel .zone{position:absolute;left:4px;right:4px;height:70px;border-radius:8px;background:rgba(77,255,195,.35);border:1px solid #4dffc3}#adv .reel .fish{position:absolute;left:50%;width:26px;height:26px;margin-left:-13px;font-size:22px;line-height:26px;text-align:center}
#adv .reel .prog{position:absolute;right:-14px;bottom:0;width:8px;background:#ffc35a;border-radius:4px}
#adv .cast{position:absolute;left:50%;bottom:160px;transform:translateX(-50%);width:240px;height:14px;border-radius:7px;background:rgba(5,8,20,.8);border:1px solid #4de0ff;display:none;overflow:hidden}#adv .cast.on{display:block}#adv .cast i{position:absolute;inset:0;background:linear-gradient(90deg,#4dffc3,#ffc35a,#ff5a5a);transform-origin:left}
/* atlas preview */
#adv .atl{background:radial-gradient(1200px 600px at 20% -10%,rgba(77,90,255,.14),transparent),#080c1e;border:1px solid rgba(255,195,90,.35);border-radius:20px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)}
#adv .atl .ah{display:flex;align-items:center;gap:14px;padding:16px 20px;border-bottom:1px solid rgba(255,255,255,.08);background:linear-gradient(90deg,rgba(255,195,90,.08),transparent)}
#adv .atl .ah b{font:800 20px 'Cinzel',Georgia,serif;color:#ffc35a;letter-spacing:.06em}#adv .atl .ah .sp{flex:1}
#adv .atl .at{display:flex;gap:6px}#adv .atl .at button{all:unset;cursor:pointer;padding:8px 14px;border-radius:999px;font:700 13px Inter;color:#cdd5f5;border:1px solid rgba(255,255,255,.12)}#adv .atl .at button.on{background:#ffc35a;color:#1a1206;border-color:#ffc35a}
#adv .atl .ab{display:grid;grid-template-columns:240px 1fr;min-height:560px}
#adv .atl .af{padding:14px;border-right:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:14px;background:rgba(0,0,0,.18)}
#adv .atl .af h5{margin:0 0 7px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8}
#adv .atl .ch{display:flex;flex-wrap:wrap;gap:5px}#adv .atl .ch button{all:unset;cursor:pointer;padding:5px 9px;border-radius:8px;font:600 12px Inter;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#cdd5f5}
#adv .atl .ch button.on{background:rgba(77,255,195,.14);border-color:#4dffc3;color:#fff}
#adv .atl .ch button img{width:18px;height:18px;border-radius:50%;vertical-align:middle;margin-right:4px;object-fit:cover}
#adv .atl .ac{padding:16px 18px;overflow:auto;max-height:720px}
#adv .atl .ag{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
#adv .atl .acd{all:unset;cursor:pointer;border-radius:16px;overflow:hidden;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;transition:transform .15s}
#adv .atl .acd:hover{transform:translateY(-2px);border-color:rgba(255,195,90,.5)}
#adv .atl .acd .im{position:relative;aspect-ratio:16/9;background:#0b1024}#adv .atl .acd .im img{width:100%;height:100%;object-fit:cover;display:block}
#adv .atl .acd .im .tg{position:absolute;left:8px;top:8px;display:flex;gap:5px;flex-wrap:wrap}#adv .atl .tgx{font:800 10px Inter;letter-spacing:.1em;padding:3px 7px;border-radius:6px;background:rgba(5,8,20,.8);border:1px solid rgba(255,255,255,.2)}
#adv .atl .tgx.go{color:#1a1206;background:#ffc35a;border-color:#ffc35a}#adv .atl .tgx.cy{color:#4dffc3;border-color:#4dffc3}
#adv .atl .acd .bd{padding:12px 14px;display:flex;flex-direction:column;gap:6px}#adv .atl .acd .bd b{font:800 17px 'Cinzel',Georgia,serif;color:#fff}#adv .atl .acd .bd p{margin:0;font-size:12.5px;color:#b8c0e0}
#adv .atl .meta{display:flex;gap:10px;font:600 12px Inter;color:#aab3d6;flex-wrap:wrap}
#adv .atl .sb{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#adv .atl .sbf{border-radius:12px;overflow:hidden;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}#adv .atl .sbf img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block}
#adv .atl .sbf div{padding:8px 10px;font-size:12px;color:#b8c0e0}#adv .atl .sbf b{display:block;color:#ffc35a;font:800 11px Inter;letter-spacing:.12em;margin-bottom:3px}
#adv .atl .hero{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:21/8;background:#0b1024}#adv .atl .hero img{width:100%;height:100%;object-fit:cover}
#adv .atl .hero .ov2{position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,8,20,.92),rgba(5,8,20,.2));padding:22px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px}
#adv .atl .hero h2{all:unset;font:800 30px 'Cinzel',Georgia,serif;color:#fff}
#adv .atl .dt{display:grid;grid-template-columns:1fr 300px;gap:18px;margin-top:16px}
#adv .atl .side{display:flex;flex-direction:column;gap:12px}#adv .atl .side section{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:12px}
#adv .atl .mons{display:flex;flex-wrap:wrap;gap:6px}#adv .atl .mons img{width:40px;height:40px;border-radius:50%;object-fit:cover;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}
#adv.playing{top:0;grid-template-columns:1fr;grid-template-rows:1fr;z-index:50}#adv.playing .an,#adv.playing .pbar{display:none}#adv.playing .pt{grid-template-rows:1fr}
#adv .fx{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:4;display:none;pointer-events:auto;all:unset;cursor:pointer;background:rgba(5,8,20,.8);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:6px 14px;font:700 12.5px Inter;color:#fff}
#adv.playing .fx{display:block;position:absolute;left:50%;top:44px;transform:translateX(-50%)}
@media (max-height:540px){#adv .hud .obj{left:14px;right:auto;top:72px!important;width:min(250px,40vw);padding:6px 9px;font-size:11.5px}#adv .hud .obj .x{display:none}#adv .hud .buffs{top:140px}
 #adv .tr{flex-direction:row;top:12px;right:146px}#adv .hud canvas.mm{width:120px;height:120px}#adv .hud .bell{top:auto;bottom:12px;font-size:11px}#adv.playing .fx{top:auto;bottom:44px}#adv .hud .toast3{top:40px}#adv .hud .prompt{bottom:96px}}
@media (max-width:900px){#adv{grid-template-columns:1fr;grid-template-rows:auto 1fr}#adv .an{flex-direction:row;overflow-x:auto;padding:6px;border-right:0;border-bottom:1px solid rgba(255,255,255,.08)}#adv .an h3,#adv .an .ft{display:none}#adv .an button{white-space:nowrap;padding:8px 10px}
 #adv .atl .ab{grid-template-columns:1fr}#adv .atl .dt{grid-template-columns:1fr}#adv .atl .sb{grid-template-columns:1fr 1fr}#adv .hud canvas.mm{width:120px;height:120px}#adv .hud .obj{top:142px}#adv .tr{top:142px}#adv .hud .keys{display:none}}
`;document.head.appendChild(css);
/* ---------------------------------------------------------------- shell */
const sec=document.createElement('section');sec.id='adv';sec.hidden=true;sec.innerHTML=`<nav class="an" aria-label="Adventures">
 <h3>ADVENTURES</h3>
 <button data-p="play" class="on">🎮 Playtest</button><button data-p="kit">🧱 Map kit</button><button data-p="twist">👑 Enemies &amp; twists</button><button data-p="mods">⚙ Modifiers &amp; co-op</button><button data-p="grove">🎣 The Grove</button><button data-p="atlas">🗺 Atlas preview</button><button data-p="port">📦 Port plan</button>
 <div class="ft">Everything here is designed to drop into the game: one shared pack, game-format scenes, and the Atlas reading the same data.</div></nav><div class="am" id="advMain"></div>`;
document.body.appendChild(sec);
const hdr=document.querySelector('header.top');const setH=()=>sec.style.setProperty('--hdr',(hdr?hdr.offsetHeight:58)+'px');addEventListener('resize',setH);
const btn=document.createElement('button');btn.className='btn';btn.id='advBtn';btn.type='button';btn.textContent='🧭 Adventures';(hdr||document.body).insertBefore(btn,document.getElementById('storyBtn'));
const appEl=document.querySelector('main.app');
function showAdv(on){setH();if(!on)sec.classList.remove('playing');sec.hidden=!on;if(appEl)appEl.style.display=on?'none':'';window.__advOn=on;btn.classList.toggle('on',on);btn.textContent=on?'← Book III models':'🧭 Adventures';if(on)go(cur||'play');else G.stop()}
btn.onclick=()=>showAdv(sec.hidden);
let cur=null;const main=$('#advMain');
sec.querySelector('.an').addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(b)go(b.dataset.p)});
function go(p){cur=p;if(p!=='play')sec.classList.remove('playing');sec.querySelectorAll('.an button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));if(p!=='play'&&p!=='groveplay')G.stop();main.scrollTop=0;(PAGES[p]||PAGES.play)()}
if(matchMedia('(pointer:coarse)').matches)sec.classList.add('touch');

/* ---------------------------------------------------------------- thumbnails: one offscreen renderer for every card */
const TH={};let thR=null;
function thumb(key,build,o={}){if(TH[key])return TH[key];try{if(!thR){thR=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});thR.setPixelRatio(1);thR.outputEncoding=THREE.sRGBEncoding}
 const w=o.w||320,h=o.h||240;thR.setSize(w,h);const sc=new THREE.Scene();sc.background=new THREE.Color(o.bg||0x0b1024);sc.add(new THREE.HemisphereLight(0xc8d4ff,0x202030,.95));const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(4,8,6);sc.add(dl);
 const g=build();sc.add(g);g.updateMatrixWorld(true);g.traverse(c=>{if(c.userData&&c.userData.anim)try{c.userData.anim(c,1.3)}catch(e){}});const bx=new THREE.Box3(),m4=new THREE.Matrix4(),tb=new THREE.Box3();g.traverse(c=>{if(c.isInstancedMesh){if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();for(let i=0;i<c.count;i++){c.getMatrixAt(i,m4);tb.copy(c.geometry.boundingBox).applyMatrix4(m4).applyMatrix4(c.matrixWorld);bx.union(tb)}}else if(c.isMesh&&!c.userData.hull)bx.expandByObject(c)});if(bx.isEmpty())bx.setFromObject(g);
 const cen=bx.getCenter(new THREE.Vector3()),sz=bx.getSize(new THREE.Vector3()),rad=Math.max(sz.x,sz.y*1.1,sz.z)*.62+.4,cam=new THREE.PerspectiveCamera(34,w/h,.05,500);const a=o.yaw!==undefined?o.yaw:.7,el=o.el!==undefined?o.el:.42,dist=rad/Math.tan(17*PI/180)*(o.zoom||1);
 cam.position.set(cen.x+Math.sin(a)*Math.cos(el)*dist,cen.y+Math.sin(el)*dist,cen.z+Math.cos(a)*Math.cos(el)*dist);cam.lookAt(cen);thR.render(sc,cam);TH[key]=thR.domElement.toDataURL('image/jpeg',.85);
 sc.traverse(c=>{if(c.isMesh&&c.material&&c.material.map)c.material.map.dispose()});return TH[key]}catch(e){console.warn('[adv thumb]',key,e);return ''}}
const B3K={hushwarden:'hush',ledgerwarden:'warden',oathhusk:'husk',contrition:'golem',witnessmoth:'moth'};
function b3model(k){const key=B3K[k]||k,it=typeof B3!=='undefined'&&B3.A.find(a=>a.key===key);if(!it)return null;const g=it.build(B3.mats(it.pal));const R=g.userData.rig;if(R&&R.o&&it.st)poseApply(R,Object.assign(PZ(),it.st));return{g,R,it}}
function creature(k){if(k==='unturning'){const g=A.MK.unturning();const R=g.children[0]&&g.children[0].userData.rig||g.userData.rig;return{g,R,st:A.UNT_ST,hum:1}}
 if(k==='mimic'||k==='gildrunner'||k==='mossback'){const g=A.MK[k]();const R=g.userData.rig;return{g,R,hum:k==='gildrunner',st:{Rx:-.4,Lx:-.4,cx:.3,h:-.05}}}
 const m=b3model(k);if(!m)return{g:new THREE.Group(),R:null};return{g:m.g,R:m.R,st:m.it.st,hum:!!(m.R&&m.R.o),it:m.it}}
const monThumb=k=>thumb('mon_'+k,()=>{const c=creature(k);return c.g},{bg:0x101630,yaw:.5,el:.2});

/* ---------------------------------------------------------------- sound (tiny) */
let AC=null;function tone(f,d,type,v,slide){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),AC.currentTime+d);g.gain.value=v||.05;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const bellSound=()=>{tone(392,1.6,'sine',.08);setTimeout(()=>tone(523,1.4,'sine',.06),120);setTimeout(()=>tone(311,1.8,'triangle',.05),260)};

/* =====================================================================================================  THE PLAYTEST ENGINE  */
const ST={kind:store.get('kind','labyrinth'),size:store.get('size','quick'),seed:store.get('seed',7),party:store.get('party',1),mods:new Set(store.get('mods',[])),fish:store.get('fish',{}),bag:store.get('bag',{}),plots:store.get('plots',[]),gspeed:store.get('gspeed',60),ach:new Set(store.get('ach',[]))};
const saveST=()=>{store.set('kind',ST.kind);store.set('size',ST.size);store.set('seed',ST.seed);store.set('party',ST.party);store.set('mods',[...ST.mods]);store.set('fish',ST.fish);store.set('bag',ST.bag);store.set('plots',ST.plots);store.set('gspeed',ST.gspeed);store.set('ach',[...ST.ach])};
const MOD=k=>ST.mods.has(k);
const COOPx=()=>{const n=ST.party,row=A.COOP[Math.min(n,4)-1];const ex=Math.max(0,n-4);return{hp:row[1]+ex*.3,sp:row[2]+ex*.25,el:row[3]}};
const EN={quietling:[30,5.2,7,'leap'],briar:[80,2,12,'melee'],murmur:[45,4.2,9,'melee'],vowling:[24,5,6,'fly'],shardling:[40,4.4,8,'melee'],oathsmith:[120,2.4,16,'melee'],gilder:[40,3.6,0,'heal'],apprentice:[60,3,12,'melee'],
 fixedrule:[130,2.6,14,'melee'],edict:[70,3,10,'ranged'],ledgerwarden:[150,2.4,18,'melee'],hushwarden:[70,2.8,8,'ranged'],mimic:[90,4.8,14,'melee'],gildrunner:[50,5.8,0,'flee'],mossback:[160,1.6,14,'neutral'],unturning:[1400,3.5,30,'hunter']};
const G={on:false};
G.stop=function(){G.on=false;if(G.raf)cancelAnimationFrame(G.raf);G.raf=0;if(G.ui)G.ui.hidden=true};
function pageShell(){main.innerHTML=`<div class="pt"><div class="pbar" id="ptbar"></div><div class="pv" id="pv"><button class="fx" id="fxit" type="button">☰ Workshop</button><div class="hud" id="hud"></div><div class="tc" id="tc"></div><div class="ov" id="ov"><div class="box" id="ovb"></div></div></div></div>`}
function bar(){const b=$('#ptbar');b.innerHTML=`<b style="margin-right:4px">Playtest</b>
 <select id="pk"><option value="labyrinth">The Labyrinth</option><option value="kitrange">Kit Range (every object)</option><option value="grove">The Grove (fishing &amp; garden)</option></select>
 <select id="psz" title="Labyrinth size"><option value="quick">Quick · 15×15</option><option value="standard">Standard · 21×21</option><option value="grand">Grand · 25×25</option></select>
 <label class="row" style="gap:6px;font-weight:600">Seed <input id="pseed" type="number" min="1" max="99999" style="width:84px"></label><button class="btn2 gh" id="prnd" type="button">🎲</button>
 <label class="row" style="gap:6px;font-weight:600">Party <input id="pparty" type="range" min="1" max="6" style="width:90px"><span id="ppv"></span></label>
 <span class="pill" id="pmods"></span><span style="flex:1"></span><button class="btn2 gh" id="pfocus" type="button" title="Hide the workshop around the game">⛶ Focus</button><button class="btn2" id="pgo" type="button">▶ Start</button>`;
 $('#pk').value=ST.kind;$('#psz').value=ST.size;$('#pseed').value=ST.seed;$('#pparty').value=ST.party;$('#ppv').textContent=ST.party+(ST.party>1?' (simulated)':'');$('#pmods').textContent=ST.mods.size?('⚙ '+ST.mods.size+' modifier'+(ST.mods.size>1?'s':'')+' · ×'+rewardMult().toFixed(2)):'No modifiers';
 const sync=()=>{ST.kind=$('#pk').value;ST.size=$('#psz').value;ST.seed=+$('#pseed').value||1;ST.party=+$('#pparty').value;$('#ppv').textContent=ST.party+(ST.party>1?' (simulated)':'');$('#psz').style.display=ST.kind==='labyrinth'?'':'none';$('#pseed').parentNode.style.display=$('#prnd').style.display=ST.kind==='labyrinth'?'':'none';saveST()};
 b.querySelectorAll('select,input').forEach(x=>x.addEventListener('change',sync));$('#pparty').addEventListener('input',sync);$('#prnd').onclick=()=>{$('#pseed').value=1+Math.floor(Math.random()*99999);sync();start()};$('#pgo').onclick=()=>{sync();if(sec.classList.contains('touch'))focus(true);start()};$('#pfocus').onclick=()=>focus(true);sync()}
function focus(on){sec.classList.toggle('playing',on);try{if(on&&sec.classList.contains('touch')&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{});if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}setTimeout(()=>{const pv=$('#pv');if(pv&&R3){R3.setSize(pv.clientWidth,pv.clientHeight);CAM.aspect=pv.clientWidth/pv.clientHeight;CAM.updateProjectionMatrix()}},120)}
const rewardMult=()=>[...ST.mods].reduce((m,k)=>m*((A.MODS.find(x=>x[0]===k)||[])[4]||1),1);

/* ---------- renderer ---------- */
let R3=null,CAM=null;
function ensureR(){const pv=$('#pv');if(!R3){R3=new THREE.WebGLRenderer({antialias:!matchMedia('(pointer:coarse)').matches});R3.setPixelRatio(Math.min(2,devicePixelRatio||1));R3.outputEncoding=THREE.sRGBEncoding;R3.shadowMap.enabled=false;CAM=new THREE.PerspectiveCamera(55,1,.1,400)}
 pv.prepend(R3.domElement);const rs=()=>{const w=pv.clientWidth,h=pv.clientHeight;if(!w||!h)return;R3.setSize(w,h);CAM.aspect=w/h;CAM.updateProjectionMatrix()};rs();if(!G.ro){G.ro=new ResizeObserver(rs);}G.ro.disconnect();G.ro.observe(pv)}
/* ---------- input ---------- */
const KEY={};let joy={x:0,y:0,on:false};const TAP={};
addEventListener('keydown',e=>{if(!G.on||sec.hidden)return;if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const k=e.key.toLowerCase();KEY[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(k==='e')TAP.use=1;if(k==='j')TAP.atk=1;if(k==='shift'||k==='k')TAP.dash=1;if(k===' ')TAP.jump=1;if(k==='m')G.toggleMap&&G.toggleMap();if(k==='b')TAP.bell=1;if(k==='escape'||k==='p')G.pause&&G.pause();if(k==='1')TAP.draught=1;if(k==='t')TAP.topdown=1});
addEventListener('keyup',e=>{KEY[e.key.toLowerCase()]=false;if(e.key===' '||e.key.toLowerCase()==='e')TAP.up=1});
function touchUI(){const tc=$('#tc');tc.innerHTML=`<div class="joy" id="joy"><i></i></div><div class="tb"><button data-b="dash">DASH</button><button data-b="jump">JUMP</button><button class="a" data-b="atk">⚔</button><button data-b="use">USE</button><button data-b="map">MAP</button></div><div class="tr"><button data-b="rl">⟲</button><button data-b="rr">⟳</button><button data-b="draught">🧪</button></div>`;
 const jo=$('#joy'),kn=jo.querySelector('i');let pid=null;const mv=e=>{const r=jo.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const L=Math.hypot(dx,dy);if(L>1){dx/=L;dy/=L}joy={x:dx,y:dy,on:true};kn.style.transform=`translate(${dx*36}px,${dy*36}px)`};
 jo.addEventListener('pointerdown',e=>{pid=e.pointerId;jo.setPointerCapture(pid);mv(e)});jo.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e)});const up=e=>{if(e.pointerId!==pid)return;pid=null;joy={x:0,y:0,on:false};kn.style.transform=''};jo.addEventListener('pointerup',up);jo.addEventListener('pointercancel',up);
 tc.querySelectorAll('[data-b]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();const k=b.dataset.b;if(k==='map')G.toggleMap();else if(k==='rl')G.yawT+=PI/4;else if(k==='rr')G.yawT-=PI/4;else{TAP[k]=1;KEY['_'+k]=true}});b.addEventListener('pointerup',()=>{KEY['_'+b.dataset.b]=false;TAP.up=1})})}
/* mouse: right-drag to turn the camera, wheel to zoom, left click to attack */
function mouseUI(cv){let drag=null;cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;if(e.button===2||e.button===1)drag={x:e.clientX};else if(e.button===0)TAP.atk=1});
 addEventListener('pointermove',e=>{if(drag){G.yawT-=(e.clientX-drag.x)*.008;drag.x=e.clientX}});addEventListener('pointerup',()=>drag=null);cv.addEventListener('wheel',e=>{e.preventDefault();G.zoom=clamp(G.zoom*(e.deltaY>0?1.1:.9),.55,1.9)},{passive:false})}

/* ---------- level loading ---------- */
function start(){pageShell();bar();ensureR();touchUI();mouseUI(R3.domElement);G.stop();G.toggleMap=toggleMap;G.pause=()=>{if(G.modal)closeModal();else modal('<h3>Paused</h3><p class="lede" style="margin:6px 0 14px">Take a breath.</p><div class="row"><button class="btn2" data-x="resume">Resume</button><button class="btn2 gh" data-x="restart">Restart</button></div>')};
 let sc;try{sc=ST.kind==='kitrange'?A.genKitRange():ST.kind==='grove'?A.genGrove():A.genLabyrinth(ST.seed,ST.size)}catch(e){console.error(e);$('#hud').innerHTML='<div class="obj">Could not build this level: '+E(e.message)+'</div>';return}
 load(sc);G.on=true;G.last=performance.now();G.raf=requestAnimationFrame(frame);$('#fxit').onclick=()=>focus(false)}
function load(sc){const S=new THREE.Scene();G.S=S;G.sc=sc;G.t=0;G.ents=[];G.objs=[];G.statics=[];G.bucket=new Map();G.fx=[];G.dn=[];G.toastQ=[];G.seen=null;G.modal=null;G.quest=0;G.done={};G.bellT=MOD('shifting')?30:90;G.bellState=0;
 G.yaw=G.yawT=(sc.spawn.r||PI)-PI;G.zoom=1;G.circles=[];G.plats=[];G.mz=null;G.seen=null;G.pond=null;G.dock=null;G.hunter=null;G.finale=0;G.mark=null;G.dynEdge=null;G.lastBand=undefined;G.flow=null;G.fishing=null;G.shake=0;G.flowT=0;G.top=false;G.deaths=0;G.time=0;G.won=false;G.gold=0;G.keys=new Set();G.inv={skey:0,draught:1,charge:0,torches:0};G.buff={};G.frag=0;G.duck=0;G.chests=0;G.lit=0;G.ckpt={x:sc.spawn.x,z:sc.spawn.z};
 const lab=sc.type==='adventure'&&sc.maze,dark=lab;S.background=new THREE.Color(dark?0x0c1230:sc.theme==='grove'?0x9ec8e8:0x1a2240);const fogN=MOD('lightsout')&&lab?8:lab?20:40,fogF=MOD('lightsout')&&lab?30:lab?72:140;S.fog=new THREE.Fog(S.background.getHex(),fogN,fogF);
 S.add(new THREE.HemisphereLight(dark?0xa0b0e8:0xe8f0ff,dark?0x282838:0x406040,dark?1.05:1.05));const dl=new THREE.DirectionalLight(dark?0xc0d0ff:0xfff4e0,dark?.75:1);dl.position.set(20,40,10);S.add(dl);
 G.plight=new THREE.PointLight(0xffd8a0,dark?1.3:.4,dark?18:10);S.add(G.plight);
 /* ground */
 const gcol=sc.theme==='grove'?0x5a8a4a:sc.theme==='range'?0x2a3350:0x1a1e2a;const gr=new THREE.Mesh(new THREE.PlaneGeometry(sc.w+60,sc.d+60),new THREE.MeshStandardMaterial({color:gcol,roughness:1}));gr.rotation.x=-PI/2;gr.position.y=-.06;S.add(gr);
 if(sc.theme==='range'){const ln=new THREE.Mesh(new THREE.PlaneGeometry(12,sc.d),new THREE.MeshStandardMaterial({color:0x323c60,roughness:1}));ln.rotation.x=-PI/2;ln.position.set(2,-.05,-sc.d/2+10);S.add(ln)}
 for(const o of sc.objs)spawnObj(o);
 /* player */
 const pm=charMats(NCREF.CHP.starr),pg=NCREF.BUILD.starr(pm);S.add(pg);const P={g:pg,R:pg.userData.rig,st:NCREF.STL.starr,x:sc.spawn.x,z:sc.spawn.z,y:0,vy:0,f:sc.spawn.r||PI,hp:120,max:120,sh:0,r:.5,dash:0,dcd:0,acd:0,atk:0,inv:0,air:false,lp:null,walkU:0,ground:0};G.P=P;if(MOD('bigheads')&&P.R)P.R.head.scale.setScalar(2.4);
 if(lab){G.mz=sc.maze;const n=G.mz.n;G.seen=new Uint8Array(n*n);G.mm=document.createElement('canvas')}
 hud();if(lab)toast('<b>The Labyrinth</b> · seed '+sc.seed+' · '+sc.size+'×'+sc.size+(ST.party>1?' · party of '+ST.party+' (simulated)':''));if(sc.theme==='grove')toast('<b>The Grove</b> · fish from the dock, or plant something in the garden');if(sc.theme==='range')toast('<b>Kit Range</b> · walk the lane and try every object');}
/* ---------- collision: static AABBs bucketed by 6m cells; dynamic objects carry their own box and a solid flag ---------- */
const bk=(x,z)=>Math.floor(x/6)+','+Math.floor(z/6);
function addBox(x,z,hx,hz,ref,h){const b={x,z,hx,hz,ref,h:h||9};for(let i=Math.floor((x-hx)/6);i<=Math.floor((x+hx)/6);i++)for(let j=Math.floor((z-hz)/6);j<=Math.floor((z+hz)/6);j++){const k=i+','+j;if(!G.bucket.has(k))G.bucket.set(k,[]);G.bucket.get(k).push(b)}return b}
function boxesNear(x,z){const out=new Set();const i0=Math.floor(x/6),j0=Math.floor(z/6);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const L=G.bucket.get(i+','+j);if(L)for(const b of L)out.add(b)}return out}
function collide(e,ignoreAbove){for(const b of boxesNear(e.x,e.z)){if(b.ref&&!b.ref.solid)continue;if(ignoreAbove&&e.y>b.h-.1)continue;const cx=clamp(e.x,b.x-b.hx,b.x+b.hx),cz=clamp(e.z,b.z-b.hz,b.z+b.hz),dx=e.x-cx,dz=e.z-cz,d=Math.hypot(dx,dz);
  if(d<e.r){if(d<1e-4){const ox=b.hx-Math.abs(e.x-b.x),oz=b.hz-Math.abs(e.z-b.z);if(ox<oz)e.x=b.x+Math.sign(e.x-b.x||1)*(b.hx+e.r);else e.z=b.z+Math.sign(e.z-b.z||1)*(b.hz+e.r)}else{e.x=cx+dx/d*e.r;e.z=cz+dz/d*e.r}}}
 for(const c of G.circles||[]){const dx=e.x-c.x,dz=e.z-c.z,d=Math.hypot(dx,dz);if(c.exc&&c.exc(e.x,e.z))continue;if(d<c.r+e.r&&d>1e-4){e.x=c.x+dx/d*(c.r+e.r);e.z=c.z+dz/d*(c.r+e.r)}}}
function groundAt(x,z){let y=0;for(const p of G.plats||[])if(Math.abs(x-p.x)<p.hx&&Math.abs(z-p.z)<p.hz)y=Math.max(y,p.h);return y}
/* ---------- objects ---------- */
function spawnObj(o){const S=G.S,d=o.d||{},MK=A.MK;let g=null;const ob={o,k:o.k,d,x:o.x,z:o.z,r:o.r||0,solid:false,t:0,state:0};
 const place=gg=>{gg.position.set(o.x,o.y||0,o.z);gg.rotation.y=o.r||0;S.add(gg);ob.g=gg;return gg};
 const wallBoxFor=(len)=>{const along=Math.abs(Math.sin(o.r||0))>.5;return addBox(o.x,o.z,along?.45:len/2,along?len/2:.45,ob,(A.RING[d.th]||A.RING.hedge).h)};
 switch(o.k){
  case'mzgrid':{const m=A.buildMaze(d);S.add(m);S.add(A.buildMazeFloor(d));for(const s of m.userData.segs){const along=s.o==='x';addBox(s.x,s.z,along?.45:(d.cell+.9)/2,along?(d.cell+.9)/2:.45,null,A.RING[s.th].h)}
   /* the outer border opens only at the entrance; a low hedge rim frames the plaza */
   return}
  case'breakwall':place(MK.breakwall(d));ob.hp=d.hp||3;ob.solid=true;ob.box=wallBoxFor(6.9);ob.g.userData.setHp(1);break;
  case'shiftwall':place(MK.shiftwall(d));ob.state=d.state;ob.u=d.state?1:0;ob.solid=!!d.state;ob.box=wallBoxFor(6.9);ob.g.userData.setUp(ob.u);break;
  case'ringgate':place(MK.ringgate(d));ob.solid=true;ob.u=0;{const along=Math.abs(Math.sin(o.r||0))>.5;ob.box=addBox(o.x,o.z,along?.55:3.6,along?3.6:.55,ob,6)}break;
  case'ringkey':place(MK.ringkey(d));break;
  case'telepad':place(MK.telepad(d));break;case'jumppad':place(MK.jumppad(d));break;case'conveyor':place(MK.conveyor(d));break;
  case'spikes':place(MK.spikes(d));break;case'blade':place(MK.blade(d));break;case'crusher':place(MK.crusher(d));break;case'lighttrap':place(MK.lighttrap(d));ob.ready=1;break;case'plate':place(MK.plate(d));break;
  case'shrine':place(MK.shrine(d));ob.circ=1.1;break;case'chest':place(MK.chest(d));ob.circ=.8;break;case'torch':place(MK.torch(d));ob.lit=!!d.lit;break;case'brazier':place(MK.brazier(d));ob.circ=1;break;
  case'wayfinder':place(MK.wayfinder(d));ob.circ=.7;break;case'altar':place(MK.altar(d));ob.circ=2.3;break;case'fragment':place(MK.fragment(d));break;case'duck':place(MK.duck(d));break;case'plaque':place(MK.plaque(d));ob.circ=.7;break;
  case'merchant':place(MK.merchant(d));ob.circ=1.6;break;case'flowers':place(MK.flowers(d));break;case'lantern':place(MK.lantern(d));break;case'sign':place(MK.sign(d));if(d.text)place(label(d.text,'#ffe6a0',1.4)).position.y=2.5;ob.g=null;break;
  case'tree':place(MK.tree(d));ob.circ=.4*(d.s||1);break;
  case'pond':place(MK.pond(d));G.pond=ob;(G.circles=G.circles||[]).push({x:o.x,z:o.z,r:(d.r||7)+.2,exc:(x,z)=>G.dock&&Math.abs(x-G.dock.x)<1.2&&z<G.dock.z+.4&&z>G.dock.z-(G.dock.d.len||6)-.2});break;
  case'dock':place(MK.dock(d));G.dock=ob;(G.plats=G.plats||[]).push({x:o.x,z:o.z-(d.len||6)/2+.3,hx:1.15,hz:(d.len||6)/2,h:.61});break;
  case'plot':place(MK.plot(d));ob.idx=G.objs.filter(q=>q.k==='plot').length;ob.circ=0;break;
  case'plat':{const m=new THREE.Mesh(new THREE.BoxGeometry(6,2.2,6),new THREE.MeshStandardMaterial({color:0x4a4652,roughness:.9}));m.position.set(o.x,1.1,o.z);S.add(m);(G.plats=G.plats||[]).push({x:o.x,z:o.z,hx:3,hz:3,h:2.2});return}
  case'label':place(label(d.text,'#cfe8ff',1.1)).position.y=2.2;break;
  case'spawner':ob.alive=[];ob.tm=0;ob.n=0;break;
  case'bossSpawn':break;
  case'hunter':ob.spawned=0;break;case'runner':case'neutral':ob.spawned=0;break;
 }
 if(ob.g){ob.anims=[];ob.g.traverse(c=>{if(c.userData&&c.userData.anim)ob.anims.push(c)})}
 if(ob.circ&&ob.g)(G.circles=G.circles||[]).push({x:o.x,z:o.z,r:ob.circ,ob});
 G.objs.push(ob);return ob}
function label(text,col,s){const cv=document.createElement('canvas'),cx=cv.getContext('2d');cv.width=512;cv.height=96;cx.font='700 34px Inter,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='rgba(5,8,20,.72)';const w=Math.min(500,cx.measureText(text).width+40);cx.fillRect(256-w/2,14,w,68);cx.fillStyle=col;cx.fillText(text,256,49);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(5.2*s,.98*s,1);const g=new THREE.Group();g.add(sp);return g}
/* ---------- creatures ---------- */
function spawnEnt(kind,x,z,o={}){const S=G.S,c=creature(kind==='shardlet'?'shardling':kind),base=EN[kind]||EN.shardling,cp=COOPx();const e={kind,g:c.g,R:c.R,st:c.st,hum:c.hum,x,z,y:0,f:Math.random()*TAU,r:kind==='unturning'?1.1:kind==='mossback'?1.1:kind==='mimic'?.8:.6,
  hp:base[0],max:base[0],spd:base[1],dmg:base[2],ai:base[3],state:'idle',t:0,cd:1+Math.random(),hit:0,kx:0,kz:0,ref:o.ref,elite:o.elite||'',boss:false,stun:0,sh:0,life:0};
 if(kind!=='unturning'&&kind!=='mossback'){e.hp=e.max=Math.round(e.max*cp.hp)}
 if(kind==='shardlet'){e.max=e.hp=18;e.spd=5;e.dmg=5;e.g.scale.setScalar(.6);e.r=.4}
 if(e.elite){const af=A.AFFIX.find(a=>a[0]===e.elite);if(af){e.max=e.hp=Math.round(e.max*1.8);const au=A.MK.eliteAura(af[2]);e.g.add(au);e.aura=au;if(e.elite==='hasted')e.spd*=1.4;if(e.elite==='warded')e.sh=e.max*.5;e.dmg*=1.25}}
 if(o.name){e.name=o.name;const lb=label(o.name,'#ffc35a',.9);lb.position.y=(kind==='briar'?2.6:3.6);e.g.add(lb)}
 if(MOD('bigheads')&&e.R&&e.R.head)e.R.head.scale.setScalar(2.6);
 e.g.position.set(x,0,z);S.add(e.g);G.ents.push(e);return e}
function kill(e,by){if(e.dead)return;e.dead=true;e.dt=0;fxBurst(e.x,1,e.z,e.elite?0xffc35a:0xffffff,18);tone(160,.25,'square',.04,-60);
 const goldMul=MOD('golden')?2:1;let gold=e.kind==='mimic'?60:e.kind==='gildrunner'?70+Math.floor(Math.random()*40):e.elite?25:6+Math.floor(Math.random()*6);if(e.kind==='unturning')gold=200;G.gold+=gold*goldMul;dn(e.x,2.2,e.z,'+'+gold*goldMul+' gold','#ffc35a');
 if(e.elite==='volatile'){const x=e.x,z=e.z;tele(x,z,2.6,1,()=>{boom(x,z,2.6,22,0xff8a3a)},0xff8a3a)}
 if(e.elite==='splitting'||(e.kind==='shardling'&&!e.split))for(const s of[-1,1]){const h=spawnEnt(e.kind==='shardling'?'shardlet':e.kind,e.x+s*.8,e.z+s*.5,{});h.split=1;h.state='chase';if(e.elite==='splitting'){h.max=h.hp=Math.round(e.max*.3);h.g.scale.setScalar(.7)}}
 if(e.ref&&e.ref.d.drop){const k=e.ref.d.drop;const o={id:'drop',k:'ringkey',x:e.x,y:0,z:e.z,r:0,s:1,d:{key:k,col:0x4dffc3,name:'The Hedge Key'}};spawnObj(o);questEvent('boss',e.ref.d.tag);toast('<b>'+(e.name||'Elite')+'</b> defeated: it dropped the <b>Hedge Key</b>')}
 if(e.kind==='unturning'&&e.boss){questEvent('boss','unturning');toast('<b>The Unturning</b> kneels. Its lantern heart goes dark. Claim the Heart of the Labyrinth.');titleCard('THE UNTURNING FALLS','Claim the Heart of the Labyrinth')}
 if(e.kind==='mossback')ach('mossfight','You fought a Mossback. It wasn’t looking for trouble.')}
/* ---------- effects ---------- */
function fxBurst(x,y,z,col,n){const g=new THREE.Group();for(let i=0;i<(n||12);i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.08+Math.random()*.08),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);m.userData.v=new THREE.Vector3((Math.random()-.5)*6,Math.random()*5+1,(Math.random()-.5)*6);g.add(m)}G.S.add(g);G.fx.push({g,t:0,life:.8,upd:(f,k,dt)=>{f.g.children.forEach(m=>{m.userData.v.y-=12*dt;m.position.addScaledVector(m.userData.v,dt);m.scale.setScalar(1-k)})}})}
function ring(x,z,r,col,life,y){const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,(y||0)+.08,z);m.scale.setScalar(r);G.S.add(m);G.fx.push({g:m,t:0,life:life||.5,upd:(f,k)=>{f.g.scale.setScalar(r*(.6+k*.6));f.g.material.opacity=.9*(1-k)}});return m}
function tele(x,z,r,T,fn,col){const m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({color:col||0xff5a5a,transparent:true,opacity:.25,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,groundAt(x,z)+.07,z);G.S.add(m);
 const rr=new THREE.Mesh(new THREE.RingGeometry(.94,1,40),new THREE.MeshBasicMaterial({color:col||0xff5a5a,transparent:true,opacity:.9,depthWrite:false}));rr.rotation.x=-PI/2;rr.position.copy(m.position);rr.scale.setScalar(r);G.S.add(rr);
 G.fx.push({g:m,g2:rr,t:0,life:T,upd:(f,k)=>{f.g.material.opacity=.15+k*.25;f.g.scale.setScalar(.2+k*.8)},end:fn})}
function boom(x,z,r,dmg,col,src){ring(x,z,r,col||0xff8a3a,.45);fxBurst(x,.8,z,col||0xff8a3a,10);if(Math.hypot(G.P.x-x,G.P.z-z)<r+G.P.r&&G.P.y<2.5)hurtP(dmg,x,z,src)}
function dn(x,y,z,txt,col){G.dn.push({x,y,z,txt,col:col||'#fff',t:0})}
function toast(html){const q=$('#hud .toast3');if(!q)return;const d=document.createElement('div');d.innerHTML=html;q.appendChild(d);setTimeout(()=>d.remove(),3300);while(q.children.length>3)q.firstChild.remove()}
function titleCard(a,b){toast('<b style="color:#ffc35a;letter-spacing:.12em">'+E(a)+'</b>'+(b?' · '+E(b):''))}
function ach(id,text){if(ST.ach.has(id))return;ST.ach.add(id);saveST();toast('🏅 <b>Achievement</b> · '+E(text))}
/* ---------- player damage ---------- */
function hurtP(dmg,sx,sz,src){const P=G.P;if(P.inv>0||P.dead||G.won)return false;if(MOD('glass'))dmg=Math.max(dmg,P.max/3+.1);if(P.sh>0){const a=Math.min(P.sh,dmg);P.sh-=a;dmg-=a;if(dmg<=0){ring(P.x,P.z,1.2,0xffc35a,.3);return true}}
 P.hp-=dmg;P.inv=.55;const d=Math.hypot(P.x-sx,P.z-sz)||1;P.kx=(P.x-sx)/d*9;P.kz=(P.z-sz)/d*9;dn(P.x,2.4,P.z,'-'+Math.round(dmg),'#ff8a8a');tone(120,.15,'sawtooth',.05,-40);
 if(src&&src.elite==='vampiric'){src.hp=Math.min(src.max,src.hp+dmg*.5)}if(P.hp<=0)die();return true}
function die(){const P=G.P;G.deaths++;P.hp=0;P.dead=1;toast('<b>You fell.</b> Back to the last gate. (−20% gold)');G.gold=Math.floor(G.gold*.8);setTimeout(()=>{P.dead=0;P.hp=P.max;P.x=G.ckpt.x;P.z=G.ckpt.z;P.inv=2},1400)}
/* ---------- quest ---------- */
function questEvent(kind,tag){const Q=G.sc.quest.steps;if(!Q||!Q.length)return;const s=Q[G.quest];if(!s)return;
 if(s.kind===kind&&(s.tag===tag||!s.tag)){if(s.n){G.done[tag]=(G.done[tag]||0)+1;if(G.done[tag]<s.n){hudObj();return}}G.quest++;tone(660,.25,'sine',.05,200);hudObj();const nx=Q[G.quest];if(nx)toast('✦ <b>Objective</b> · '+E(nx.text))}}
function nextTarget(){const s=(G.sc.quest.steps||[])[G.quest];if(!s)return null;const f=k=>G.objs.find(k);
 switch(s.kind+':'+s.tag){case'boss:thornwarden':return f(o=>o.k==='spawner'&&o.d.tag==='thornwarden');case'gate:hedge':return f(o=>o.k==='ringgate'&&o.d.key==='hedge');case'destroy:vault':return f(o=>o.k==='breakwall'&&o.d.tag==='vault');
  case'collect:iron':return f(o=>o.k==='ringkey'&&o.d.key==='iron'&&!o.taken);case'gate:iron':return f(o=>o.k==='ringgate'&&o.d.key==='iron');case'altar:braziers':return f(o=>o.k==='brazier'&&!o.lit);case'gate:marble':return f(o=>o.k==='ringgate'&&o.d.until);
  default:return f(o=>o.k==='altar')}}
/* ---------- maze helpers ---------- */
const cellOf=(x,z)=>{const m=G.mz;return[Math.round(x/m.cell+m.c),Math.round(z/m.cell+m.c)]};
const bandAt=(i,j)=>{const m=G.mz;if(i<0||j<0||i>=m.n||j>=m.n)return 4;return+G.sc.objs.find(o=>o.k==='mzgrid').d.band[j*m.n+i]};
let MZD=null;const mzd=()=>MZD&&MZD.sc===G.sc?MZD:(MZD={sc:G.sc,d:G.sc.objs.find(o=>o.k==='mzgrid').d});
function edgeOpen(i,j,a,b){const d=mzd().d,n=d.n;if(a<0||b<0||a>=n||b>=n)return false;let open=a!==i?d.ex[j*(n+1)+Math.max(i,a)]==='0':d.ez[i*(n+1)+Math.max(j,b)]==='0';if(!open)return false;
 const dy=G.dynEdge&&G.dynEdge.get(a!==i?'x'+Math.max(i,a)+'_'+j:'z'+Math.max(j,b)+'_'+i);if(dy&&dy.solid)return false;return true}
function buildDynEdges(){G.dynEdge=new Map();const m=G.mz;for(const ob of G.objs){if(!['breakwall','shiftwall','ringgate'].includes(ob.k))continue;const along=Math.abs(Math.sin(ob.r))>.5;
 if(along){const b=Math.round(ob.x/m.cell+m.c+.5),k=Math.round(ob.z/m.cell+m.c);G.dynEdge.set('x'+b+'_'+k,ob)}else{const b=Math.round(ob.z/m.cell+m.c+.5),k=Math.round(ob.x/m.cell+m.c);G.dynEdge.set('z'+b+'_'+k,ob)}}}
function flow(){const m=G.mz,n=m.n,[pi,pj]=cellOf(G.P.x,G.P.z),D=new Int16Array(n*n).fill(-1);if(pi<0||pj<0||pi>=n||pj>=n){G.flow=D;return}const q=[[pi,pj]];D[pj*n+pi]=0;
 while(q.length){const[i,j]=q.shift();for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=n||b>=n||D[b*n+a]>=0)continue;if(!edgeOpen(i,j,a,b))continue;D[b*n+a]=D[j*n+i]+1;q.push([a,b])}}G.flow=D}
function stepToward(e,noSanctum){if(!G.mz)return[G.P.x,G.P.z];const m=G.mz,n=m.n,[i,j]=cellOf(e.x,e.z);if(i<0||j<0||i>=n||j>=n)return[G.P.x,G.P.z];const D=G.flow;if(!D)return null;const cur=D[j*n+i];if(cur<0)return null;if(cur===0)return[G.P.x,G.P.z];
 let best=null,bv=cur;for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=n||b>=n)continue;const v=D[b*n+a];if(v<0||v>=bv||!edgeOpen(i,j,a,b))continue;if(noSanctum&&bandAt(a,b)===0)continue;bv=v;best=[a,b]}
 if(!best)return null;const cx=(i-m.c)*m.cell,cz=(j-m.c)*m.cell;const tx=(best[0]-m.c)*m.cell,tz=(best[1]-m.c)*m.cell;/* stay near the corridor centre line while turning */const off=Math.hypot(e.x-cx,e.z-cz);return off>1.2&&(Math.abs(tx-cx)>0?Math.abs(e.z-cz)>1:Math.abs(e.x-cx)>1)?[cx,cz]:[tx,tz]}
/* ---------- the frame ---------- */
function frame(now){if(!G.on)return;G.raf=requestAnimationFrame(frame);let dt=Math.min(.05,(now-G.last)/1000);G.last=now;if(G.modal&&!G.fishing){render();return}if(MOD('turbo'))dt*=1.25;G.t+=dt;if(!G.won)G.time+=dt;
 try{update(dt)}catch(e){console.error('[adv]',e);G.on=false;toast('Playtest error: '+E(e.message))}render()}
function update(dt){const P=G.P,S=G.S;G.yaw+=angd(G.yaw,G.yawT)*Math.min(1,dt*8);
 /* input */
 let ix=(KEY.d||KEY.arrowright?1:0)-(KEY.a||KEY.arrowleft?1:0),iz=(KEY.s||KEY.arrowdown?1:0)-(KEY.w||KEY.arrowup?1:0);if(joy.on){ix=joy.x;iz=joy.y}if(KEY.z)G.yawT+=dt*2;if(KEY.c)G.yawT-=dt*2;if(TAP.topdown){G.top=!G.top;TAP.topdown=0}
 const L=Math.hypot(ix,iz);if(L>1){ix/=L;iz/=L}const cy=Math.cos(G.yaw),sy=Math.sin(G.yaw);let mx=ix*cy+iz*sy,mz=-ix*sy+iz*cy;
 let spd=6.4*(G.buff.haste>G.t?1.35:1);if(P.dead){mx=mz=0}if(G.fishing){mx=mz=0}
 /* conveyors push */
 let cvx=0,cvz=0;for(const ob of G.objs){if(ob.k!=='conveyor')continue;const L2=(ob.d.len||6)/2,lx=Math.cos(ob.r)*(P.x-ob.x)-Math.sin(ob.r)*(P.z-ob.z),lz=Math.sin(ob.r)*(P.x-ob.x)+Math.cos(ob.r)*(P.z-ob.z);if(Math.abs(lx)<1.1&&Math.abs(lz)<L2&&P.y<.3){const s=(ob.d.spd||4.5)*(ob.d.dir||1);cvx+=Math.sin(ob.r)*s;cvz+=Math.cos(ob.r)*s}}
 /* dash, jump, attack */
 P.dcd-=dt;P.acd-=dt;P.inv-=dt;if(TAP.dash&&P.dcd<=0&&!P.dead){P.dash=.22;P.dcd=1.1;P.inv=Math.max(P.inv,.25);P.dx=L>.1?mx:Math.sin(P.f);P.dz=L>.1?mz:Math.cos(P.f);tone(500,.1,'triangle',.03,300)}
 const grav=MOD('feather')?13:30;const gy=groundAt(P.x,P.z);if(TAP.jump&&!P.air&&!P.dead){P.vy=MOD('feather')?9:10.5;P.air=true}
 if(TAP.atk&&P.acd<=0&&!P.dead&&!G.fishing){attack()}
 if(TAP.draught&&G.inv.draught>0&&P.hp<P.max){G.inv.draught--;P.hp=Math.min(P.max,P.hp+P.max*.5);fxBurst(P.x,1.2,P.z,0x4dffc3,14);toast('🧪 Healing draught')}
 if(TAP.bell&&G.mz){G.bellT=0}if(TAP.bell&&!G.mz&&G.objs.some(o=>o.k==='shiftwall'))ringBell();
 if(P.dash>0){P.dash-=dt;P.x+=P.dx*18*dt;P.z+=P.dz*18*dt}else if(P.lp){/* jump-pad flight */P.lp.t+=dt;const k=Math.min(1,P.lp.t/P.lp.T);P.x=lerp(P.lp.sx,P.lp.tx,k);P.z=lerp(P.lp.sz,P.lp.tz,k);P.y=lerp(P.lp.sy,P.lp.ty,k)+Math.sin(k*PI)*P.lp.h;if(k>=1){P.lp=null;P.air=false;P.vy=0;ring(P.x,P.z,1.4,0x4de0ff,.4)}}
 else{P.x+=(mx*spd+cvx+(P.kx||0))*dt;P.z+=(mz*spd+cvz+(P.kz||0))*dt}
 P.kx=(P.kx||0)*Math.pow(.02,dt);P.kz=(P.kz||0)*Math.pow(.02,dt);
 if(!P.lp){P.vy-=grav*dt;P.y+=P.vy*dt;const g2=groundAt(P.x,P.z);if(P.y<=g2){P.y=g2;P.vy=0;P.air=false}}
 if(!P.lp)collide(P,true);
 if(L>.1&&!P.dead)P.f+=angd(P.f,Math.atan2(mx,mz))*Math.min(1,dt*14);
 /* player animation */
 if(P.R&&P.R.o){const st=Object.assign(PZ(),P.st);P.walkU+=dt*(L>.1?1.6:0);const s=Math.sin(P.walkU*TAU)*L,c=Math.cos(P.walkU*TAU)*L;let p=Object.assign(st,{rl:(st.rl||0)-s*.6,ll:(st.ll||0)+s*.6,rk:(st.rk||0)+Math.max(0,c)*.5,lk:(st.lk||0)+Math.max(0,-c)*.5,h:(st.h||0)-Math.abs(s)*.04,Lx:(st.Lx||0)+s*.4});
  if(P.atk>0){const k=1-P.atk/.32;p.Rx=k<.4?lerp(st.Rx,-2.7,k/.4):lerp(-2.7,.5,(k-.4)/.6);p.cx=(st.cx||0)+(k<.4?-.15:.3);P.atk-=dt}if(P.air)Object.assign(p,{rk:.9,lk:.9,rl:-.5,ll:-.3});if(P.dash>0)p.cx=.45;if(P.dead)Object.assign(p,{h:-.6,cx:.8});poseApply(P.R,p)}
 P.g.position.set(P.x,P.y,P.z);P.g.rotation.y=P.f;P.g.visible=!(P.inv>0&&!P.dead&&Math.floor(G.t*20)%2&&P.inv<.5);
 G.plight.position.set(P.x,P.y+3.4,P.z);
 /* fog of war */
 if(G.mz){const[i,j]=cellOf(P.x,P.z),n=G.mz.n,rv=MOD('lightsout')?0:1;for(let a=-rv-1;a<=rv+1;a++)for(let b=-rv-1;b<=rv+1;b++){const q=[i+a,j+b];if(q[0]>=0&&q[1]>=0&&q[0]<n&&q[1]<n&&Math.abs(a)+Math.abs(b)<=rv+1)G.seen[q[1]*n+q[0]]=1}
  const bd=bandAt(i,j);if(bd>=0&&bd<4&&G.lastBand!==bd){if(G.lastBand!==undefined&&bd<G.lastBand){G.ckpt={x:P.x,z:P.z};toast('<b>'+A.RING[['sanctum','marble','iron','hedge'][bd]].name+'</b>')}G.lastBand=bd}
  if(bd===0&&!G.finale&&G.quest>=6)finale();
  G.flowT=(G.flowT||0)-dt;if(G.flowT<=0){G.flowT=.35;if(!G.dynEdge)buildDynEdges();flow()}
  G.bellT-=dt;if(G.bellT<=0){ringBell();G.bellT=MOD('shifting')?30:90}}
 updObjs(dt);updEnts(dt);
 for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.t+=dt;const k=Math.min(1,f.t/f.life);f.upd(f,k,dt);if(k>=1){G.S.remove(f.g);if(f.g2)G.S.remove(f.g2);if(f.end)try{f.end()}catch(e){console.warn(e)}G.fx.splice(i,1)}}
 if(G.fishing)fishTick(dt);
 for(const k in TAP)delete TAP[k];
 hudTick(dt)}
function attack(){const P=G.P;if(MOD('pacifist')){const near=G.objs.some(o=>o.k==='breakwall'&&o.solid&&Math.hypot(o.x-P.x,o.z-P.z)<4)||G.ents.some(e=>e.boss&&!e.dead);if(!near){toast('🕊 Pacifist: no attacks (walls and the final boss excepted)');P.acd=.6;return}}
 P.acd=.42;P.atk=.32;tone(300,.08,'square',.025,200);const dmg=22*(G.buff.might>G.t?1.3:1),fx=Math.sin(P.f),fz=Math.cos(P.f);ring(P.x+fx*1.3,P.z+fz*1.3,1.4,0xffffff,.2,P.y);
 for(const e of G.ents){if(e.dead)continue;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>2.4+e.r)continue;if(Math.abs(angd(P.f,Math.atan2(dx,dz)))>1.15&&d>1.2)continue;if(MOD('pacifist')&&!e.boss)continue;hitE(e,dmg,dx/d,dz/d)}
 for(const ob of G.objs){if(ob.k!=='breakwall'||!ob.solid)continue;const lx=P.x+fx*1.4-ob.x,lz=P.z+fz*1.4-ob.z;const along=Math.abs(Math.sin(ob.r))>.5;if((along?Math.abs(lx)<1.2&&Math.abs(lz)<3.6:Math.abs(lz)<1.2&&Math.abs(lx)<3.6)){ob.hp--;ob.g.userData.setHp(ob.hp/(ob.d.hp||3));fxBurst(P.x+fx*1.6,1.4,P.z+fz*1.6,0x8a8a8a,10);tone(110,.12,'square',.05,-30);dn(P.x+fx*1.6,2.4,P.z+fz*1.6,ob.hp>0?'CRACK':'BREAK','#ffe6a0');
  if(ob.hp<=0){ob.solid=false;const g=ob.g;G.fx.push({g:new THREE.Group(),t:0,life:.6,upd:(f,k)=>{g.position.y=-k*4;g.scale.y=1-k*.6},end:()=>{G.S.remove(g)}});fxBurst(ob.x,1.5,ob.z,0xb0a080,30);questEvent('destroy',ob.d.tag);if(ob.d.tag==='secret')toast('A hidden garden!');}}}}
function hitE(e,dmg,dx,dz){if(e.kind==='unturning'&&!e.boss){dn(e.x,4.4,e.z,'UNSTOPPABLE','#b9b4ff');tone(80,.2,'sine',.05);return}
 if(e.elite==='thorned')hurtP(dmg*.2,e.x,e.z);if(e.sh>0){const a=Math.min(e.sh,dmg);e.sh-=a;dmg-=a;dn(e.x,2.6,e.z,'WARD','#ffc35a');if(dmg<=0)return}
 e.hp-=dmg;e.hit=.18;e.kx=dx*7;e.kz=dz*7;dn(e.x,2.6+(e.boss?2:0),e.z,Math.round(dmg),'#fff');if(e.ai==='neutral'&&e.state!=='angry'){e.state='angry';dn(e.x,2.8,e.z,'!','#ff5a5a')}if(e.kind==='gildrunner')e.state='flee';if(e.hp<=0)kill(e)}
/* ---------- objects each frame ---------- */
function updObjs(dt){const P=G.P,t=G.t;let prompt=null,pd=9;const near=(ob,r)=>Math.hypot(P.x-ob.x,P.z-ob.z)<r;
 for(const ob of G.objs){if(ob.anims)for(const c of ob.anims)c.userData.anim(c,t);
  const d=Math.hypot(P.x-ob.x,P.z-ob.z);
  switch(ob.k){
   case'spawner':{if(d>34&&!ob.d.once)break;const cp=COOPx(),want=Math.max(1,Math.round((ob.d.count||1)*(ob.d.once?1:cp.sp)));ob.alive=ob.alive.filter(e=>!e.dead);ob.tm-=dt;if(ob.d.once&&ob.n>=1)break;
    if(ob.alive.length<want&&ob.tm<=0&&d>7){const elc=(ob.d.elite?1:0)||Math.random()<((.04+cp.el)*(MOD('uprising')?3:1));const el=ob.d.elite||(elc?A.AFFIX[Math.floor(Math.random()*A.AFFIX.length)][0]:'');const e=spawnEnt(ob.d.kind,ob.x+(Math.random()-.5)*2,ob.z+(Math.random()-.5)*2,{ref:ob,elite:el,name:ob.d.name});ob.alive.push(e);ob.n++;ob.tm=ob.d.rt||20;if(ob.d.once)e.state='guard'}break}
   case'hunter':if(!ob.spawned){ob.spawned=1;const e=spawnEnt('unturning',ob.x,ob.z,{});e.tame=ob.d.tame;G.hunter=e}break;
   case'runner':if(!ob.spawned&&d<30){ob.spawned=1;spawnEnt('gildrunner',ob.x,ob.z,{})}break;case'neutral':if(!ob.spawned&&d<36){ob.spawned=1;const e=spawnEnt('mossback',ob.x,ob.z,{});e.state='graze'}break;
   case'ringkey':if(!ob.taken&&d<1.5){ob.taken=1;G.S.remove(ob.g);G.keys.add(ob.d.key);toast('🗝 <b>'+E(ob.d.name||'Key')+'</b>');tone(880,.3,'sine',.05,200);questEvent('collect',ob.d.key)}break;
   case'ringgate':if(ob.u<1&&!ob.solid){ob.u=Math.min(1,ob.u+dt*.8);ob.g.userData.open(ob.u)}if(ob.solid&&d<5){if(ob.d.until){const lit=G.objs.filter(o=>o.k==='brazier'&&o.lit).length;if(lit>=3){openGate(ob)}else{prompt=prompt||['The Marble Gate: light the three braziers ('+lit+'/3)',ob,null]}}else if(G.keys.has(ob.d.key)){if(d<pd){pd=d;prompt=['Open '+(ob.d.name||'the gate'),ob,()=>openGate(ob)]}}else prompt=prompt||['Locked: '+(ob.d.name||'gate')+' needs its key',ob,null]}break;
   case'shiftwall':{const tgt=(ob.state^G.bellState)?1:0;if(Math.abs(ob.u-tgt)>.001){ob.u+=Math.sign(tgt-ob.u)*Math.min(Math.abs(tgt-ob.u),dt*.9);ob.g.userData.setUp(ob.u);ob.solid=ob.u>.5}break}
   case'telepad':if(d<1.1&&!P.lp){ob.ch=(ob.ch||0)+dt;if(ob.ch>.7&&!(G.tpcd>G.t)){const to=G.objs.find(q=>q!==ob&&q.k==='telepad'&&q.d.pair===ob.d.pair);if(to){ring(P.x,P.z,1.4,ob.d.col,.4);P.x=to.x;P.z=to.z+.01;G.tpcd=G.t+2;ob.ch=0;ring(P.x,P.z,1.6,ob.d.col,.5);tone(700,.3,'sine',.05,-400);ach('tp','Took a teleport pad.')}}}else ob.ch=0;break;
   case'jumppad':if(d<1.1&&!P.lp&&P.y<.3){const h=MOD('feather')?11:7;P.lp={sx:P.x,sz:P.z,sy:P.y,tx:ob.d.tx,tz:ob.d.tz,ty:groundAt(ob.d.tx,ob.d.tz),T:1.05,t:0,h};P.air=true;tone(300,.4,'triangle',.05,600);ring(ob.x,ob.z,1.4,0x4de0ff,.4)}break;
   case'spikes':{const per=ob.d.period||3,ph=((t+(ob.d.phase||0))%per)/per;const up=ph>.72?1:ph>.6?(ph-.6)/.12*.25:0;ob.g.userData.setUp(up);if(up>=1&&d<1.35&&P.y<.5)hurtP(15,ob.x,ob.z);for(const e of G.ents)if(!e.dead&&up>=1&&Math.hypot(e.x-ob.x,e.z-ob.z)<1.3&&e.kind!=='unturning'&&!e.fly){e.hp-=30*dt;if(e.hp<=0)kill(e)}break}
   case'blade':{const pv=ob.g.userData.pivot;const a=pv.rotation.z,lx=Math.sin(-a)*2.7*-1,ly=4-Math.cos(a)*2.7;const wx=ob.x+Math.cos(ob.r)*Math.sin(a)*2.7,wz=ob.z-Math.sin(ob.r)*Math.sin(a)*2.7;if(Math.hypot(P.x-wx,P.z-wz)<1.1&&P.y<ly)hurtP(18,wx,wz);break}
   case'crusher':{const per=ob.d.period||3.5,ph=((t+(ob.d.phase||0))%per)/per;let y=3.6;if(ph>.55&&ph<.62)y=3.6-((ph-.55)/.07)*3.0;else if(ph>=.62&&ph<.72)y=.6;else if(ph>=.72)y=.6+((ph-.72)/.28)*3;ob.g.userData.setY(y);
    if(ph>.4&&ph<.55&&Math.random()<dt*10)ring(ob.x,ob.z,1.3,0xff5a5a,.3);if(y<1&&d<1.5&&P.y<1.5)hurtP(40,ob.x,ob.z);break}
   case'lighttrap':{if(!ob.ready){ob.rc-=dt;if(ob.rc<=0){ob.ready=1;ob.g.visible=true}}const h=G.hunter;if(ob.ready&&h&&!h.dead&&Math.hypot(h.x-ob.x,h.z-ob.z)<1.6&&!h.boss){h.stun=4;ob.ready=0;ob.rc=20;ob.g.visible=false;fxBurst(ob.x,1.5,ob.z,0xffe6a0,30);ring(ob.x,ob.z,4,0xffe6a0,.6);dn(h.x,4.6,h.z,'STUNNED','#ffe6a0');tone(900,.5,'sine',.06,-600);ach('stun','Stunned the Unturning with a light trap.')}break}
   case'plate':{const on=d<1||G.ents.some(e=>!e.dead&&Math.hypot(e.x-ob.x,e.z-ob.z)<1);ob.g.userData.press(on?1:0);if(on&&!ob.on)tone(400,.1,'square',.03);ob.on=on;break}
   case'chest':if(!ob.opened&&d<2.2&&d<pd){pd=d;prompt=[ob.d.type==='sealed'?(G.inv.skey?'Unlock the sealed chest (small key)':'Sealed: needs a small key'):'Open chest',ob,()=>openChest(ob)]}break;
   case'torch':if(!ob.lit&&d<2.2&&d<pd){pd=d;prompt=['Light torch',ob,()=>{ob.lit=1;ob.g.userData.lit(true);tone(520,.2,'triangle',.04,200);revealAround(ob.x,ob.z,2)}]}if(ob.lit&&G.inv.torches>0&&!ob.l2&&d<10){}break;
   case'brazier':if(!ob.lit&&d<2.6&&d<pd){pd=d;prompt=['Light the court brazier',ob,()=>{ob.lit=1;ob.g.userData.lit(true);tone(440,.4,'triangle',.05,220);fxBurst(ob.x,2.2,ob.z,0xffc35a,20);questEvent('altar','braziers');const n=G.objs.filter(o=>o.k==='brazier'&&o.lit).length;toast('🔥 Brazier '+n+'/3')}]}break;
   case'wayfinder':if(!ob.used&&d<2.4&&d<pd){pd=d;prompt=['Ask the wayfinder',ob,()=>{ob.used=1;const tg=nextTarget();if(tg){const a=Math.atan2(tg.x-ob.x,tg.z-ob.z)-ob.r;ob.g.userData.arm.rotation.y=a;G.mark=tg;toast('🗿 The wayfinder points the way. Your next objective is marked on the map.')}else toast('🗿 The wayfinder is silent.')}]}break;
   case'shrine':if(!ob.spent&&d<2.4&&d<pd){pd=d;const S=A.SHR[ob.d.type];prompt=[S.icon+' '+S.name,ob,()=>useShrine(ob)]}break;
   case'merchant':if(d<3&&d<pd){pd=d;prompt=['🛒 Trade with Pell',ob,()=>shop(ob)]}break;
   case'fragment':if(!ob.taken&&d<1.4){ob.taken=1;G.S.remove(ob.g);G.frag++;toast('📜 <b>Codex fragment</b> '+G.frag+'/3');tone(990,.4,'sine',.05,-200);if(G.frag>=3)ach('frags','Found every Codex fragment in a Labyrinth.')}break;
   case'duck':if(!ob.taken&&d<1.4){ob.taken=1;G.S.remove(ob.g);G.duck=1;toast('🦆 <b>Quack.</b> You found the rubber duck.');tone(700,.12,'square',.05,-300);setTimeout(()=>tone(650,.12,'square',.05,-300),140);ach('duck','Found a rubber duck.')}break;
   case'plaque':if(d<2.2&&d<pd){pd=d;prompt=['Read the plaque',ob,()=>{modal('<h3>The Builder’s Plaque</h3><p style="font-size:15px;line-height:1.6">'+E(ob.d.text)+'</p><button class="btn2" data-x="resume">Close</button>');ach('plaque','Read the Builder’s plaque.')}]}break;
   case'altar':if(d<3.2&&d<pd){pd=d;const ready=!G.sc.quest.steps.length||G.quest>=G.sc.quest.steps.length-1;prompt=[ready?'Claim the Heart of the Labyrinth':'The Heart is sealed while the Unturning stands',ob,ready?()=>victory():null]}break;
   case'dock':break;
   case'plot':if(d<2&&d<pd){pd=d;prompt=['🌱 Tend plot '+(ob.idx+1),ob,()=>garden(ob)]}updPlot(ob);break;
  }}
 /* fishing spot: the end of the dock, or the bank */
 if(G.pond&&!G.fishing){const pr=G.pond.d.r||7,dp=Math.hypot(P.x-G.pond.x,P.z-G.pond.z);const onDock=G.dock&&Math.abs(P.x-G.dock.x)<1.2&&P.z<G.dock.z-2;if((onDock||(dp<pr+2.2&&dp>pr-.2))&&pd>=9){prompt=['🎣 Fish',G.pond,()=>fishStart()]}}
 G.prompt=prompt;const pe=$('#hud .prompt');if(pe){if(prompt&&!P.dead&&!G.fishing){pe.style.display='block';pe.textContent=(sec.classList.contains('touch')?'USE · ':'E · ')+prompt[0]}else pe.style.display='none'}
 if(TAP.use&&prompt&&prompt[2]&&!G.fishing)prompt[2]();
 if(TAP.use&&!prompt&&!G.fishing){const m=G.ents.find(e=>!e.dead&&e.kind==='mossback'&&e.state!=='angry'&&Math.hypot(e.x-P.x,e.z-P.z)<2.6);if(m){fxBurst(m.x,2,m.z,0xff8ab0,10);dn(m.x,2.6,m.z,'♥','#ff8ab0');ach('pet','Petted a Mossback.')}}}
function openGate(ob){ob.solid=false;ob.u=0;tone(200,1,'sine',.06,-60);toast('🚪 <b>'+E(ob.d.name||'The gate')+'</b> opens');G.ckpt={x:ob.x,z:ob.z};const tag=ob.d.until?'marble':ob.d.key;questEvent('gate',tag)}
function openChest(ob){if(ob.d.type==='sealed'){if(!G.inv.skey){tone(150,.15,'square',.04);return}G.inv.skey--}ob.opened=1;G.chests++;
 if(ob.d.type==='mimic'){G.S.remove(ob.g);const e=spawnEnt('mimic',ob.x,ob.z,{});e.state='chase';e.f=Math.atan2(G.P.x-ob.x,G.P.z-ob.z);toast('🎁 <b>It’s a mimic!</b>');tone(90,.5,'sawtooth',.06,40);ach('mimic','Opened a mimic.');return}
 let t=0;G.fx.push({g:new THREE.Group(),t:0,life:.5,upd:(f,k)=>{ob.g.userData.open(k)}});const gold=(ob.d.reward||40)*(MOD('golden')?2:1);G.gold+=gold;fxBurst(ob.x,1,ob.z,0xffc35a,16);dn(ob.x,2,ob.z,'+'+gold+' gold','#ffc35a');tone(660,.3,'triangle',.05,300);
 if(Math.random()<.25){G.inv.skey++;toast('🎁 +'+gold+' gold · and a <b>small key</b>')}else if(Math.random()<.3){G.inv.draught=Math.min(3,G.inv.draught+1);toast('🎁 +'+gold+' gold · and a <b>healing draught</b>')}else toast('🎁 +'+gold+' gold')}
function useShrine(ob){const S=A.SHR[ob.d.type],P=G.P;ob.spent=1;ob.g.userData.spent(true);fxBurst(ob.x,2,ob.z,S.col,24);ring(P.x,P.z,2,S.col,.6);tone(780,.5,'sine',.05,-200);
 if(ob.d.type==='haste')G.buff.haste=G.t+S.dur;if(ob.d.type==='might')G.buff.might=G.t+S.dur;if(ob.d.type==='ward')P.sh=60;if(ob.d.type==='renewal'){G.buff.renew=G.t+8}if(ob.d.type==='sight'){revealAround(P.x,P.z,4);const tg=nextTarget();if(tg)G.mark=tg}toast(S.icon+' <b>'+S.name+'</b> · '+S.desc)}
function revealAround(x,z,r){if(!G.mz)return;const[i,j]=cellOf(x,z),n=G.mz.n;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const q=[i+a,j+b];if(q[0]>=0&&q[1]>=0&&q[0]<n&&q[1]<n&&Math.hypot(a,b)<=r+.5)G.seen[q[1]*n+q[0]]=1}}
function ringBell(){G.bellState^=1;bellSound();toast('🔔 <b>The bell rings.</b> The walls are moving.');for(const ob of G.objs)if(ob.k==='shiftwall'){fxBurst(ob.x,.4,ob.z,0xe7924e,8)}
 /* push the player out of a wall that is rising on them */setTimeout(()=>{if(G.P)collide(G.P,false)},1200)}
function finale(){G.finale=1;const h=G.hunter,bs=G.objs.find(o=>o.k==='bossSpawn');if(!h||h.dead)return;h.boss=true;h.stun=0;h.x=bs?bs.x:0;h.z=bs?bs.z:-3;h.max=h.hp=Math.round(1400*COOPx().hp);h.state='boss';h.cd=2;
 titleCard('THE UNTURNING','Its lantern heart opens');toast('The Unturning has followed you into the Sanctum. <b>Now it can be hurt.</b>');tone(60,1.2,'sawtooth',.08,30);if(h.R&&h.R.heart)h.R.heart.scale.setScalar(1.8)}
function victory(){if(G.won)return;G.won=true;const steps=G.sc.quest.steps||[];if(steps.length)questEvent('altar','heart');const mins=G.time/60,mult=rewardMult();const bronze=true,silver=G.frag>=3,gold=G.deaths===0&&mins<18;
 tone(523,.6,'sine',.06);setTimeout(()=>tone(659,.6,'sine',.06),180);setTimeout(()=>tone(784,1,'sine',.06),360);
 modal(`<h3>The Heart of the Labyrinth</h3><p class="lede" style="margin:4px 0 12px">Cleared in <b>${Math.floor(mins)}:${String(Math.floor(G.time%60)).padStart(2,'0')}</b> · ${G.deaths} fall${G.deaths===1?'':'s'} · party ${ST.party}${ST.mods.size?' · modifiers ×'+mult.toFixed(2):''}</p>
 <div class="row" style="gap:8px;margin-bottom:12px"><span class="pill" style="background:${bronze?'#a0703a':'#333'}">🥉 Bronze</span><span class="pill" style="background:${silver?'#8a93b8':'#333'}">🥈 Silver · fragments ${G.frag}/3</span><span class="pill" style="background:${gold?'#ffc35a;color:#1a1206':'#333'}">🥇 Gold · under 18:00, no falls</span></div>
 <table><tr><td>Gold</td><td><b>${G.gold}</b> → <b>${Math.round(G.gold*mult)}</b> with modifiers</td></tr><tr><td>Chests</td><td>${G.chests}</td></tr><tr><td>Secrets</td><td>${G.frag} fragments${G.duck?' · 🦆':''}</td></tr></table>
 <div class="row" style="margin-top:14px"><button class="btn2" data-x="restart">Play again</button><button class="btn2 gh" data-x="newseed">New seed</button></div>`);ach('labyrinth','Cleared the Labyrinth.')}
/* ---------- creatures each frame ---------- */
function updEnts(dt){const P=G.P;for(let i=G.ents.length-1;i>=0;i--){const e=G.ents[i];if(e.dead){e.dt+=dt;e.g.scale.multiplyScalar(Math.pow(.02,dt));e.g.position.y-=dt*.5;if(e.dt>.8){G.S.remove(e.g);G.ents.splice(i,1)}continue}
  e.t+=dt;e.cd-=dt;e.life+=dt;if(e.hit>0)e.hit-=dt;e.x+=e.kx*dt;e.z+=e.kz*dt;e.kx*=Math.pow(.01,dt);e.kz*=Math.pow(.01,dt);const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);let mv=0;
  if(e.stun>0){e.stun-=dt;if(Math.random()<dt*12)fxBurst(e.x,e.kind==='unturning'?5:2,e.z,0xffe6a0,1)}
  else switch(e.ai){
   case'hunter':{if(e.boss){bossAI(e,dt,d);mv=e.mv||0;break}const hear=(MOD('hunted')?20:14)*(e.tame?.6:1),sp=e.spd*(MOD('hunted')?1.3:1);
    if(d<hear&&!P.dead){const tgt=e.tame?[P.x,P.z]:stepToward(e,true);if(tgt){mvTo(e,tgt[0],tgt[1],sp,dt);mv=sp}if(d<e.r+P.r+.5&&e.cd<=0){e.cd=1.6;hurtP(30,e.x,e.z);ring(e.x,e.z,2,0xb9b4ff,.4)}}
    else{e.wt=(e.wt||0)-dt;if(!e.wp||e.wt<=0||Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)<=1){e.wt=4;e.wp=G.mz?wanderCell(e):[e.x+(Math.random()-.5)*10,e.z+(Math.random()-.5)*10]}if(e.wp&&Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)>1){mvTo(e,e.wp[0],e.wp[1],e.spd*.6,dt);mv=e.spd*.6}}
    e.stepT=(e.stepT||0)-dt;if(mv>0&&e.stepT<=0){e.stepT=.55;const v=clamp(1-d/26,0,1);if(v>0){tone(55,.18,'sine',.05*v);if(v>.5)G.shake=Math.max(G.shake||0,.12*v)}}break}
   case'flee':{if(d<11||e.state==='flee'){e.state='flee';const a=Math.atan2(-dx,-dz);mvTo(e,e.x+Math.sin(a)*3,e.z+Math.cos(a)*3,e.spd,dt);mv=e.spd;if(e.life>22){fxBurst(e.x,1,e.z,0xffe080,20);e.dead=true;e.dt=0;toast('💨 The Gilded Runner got away')}}if(Math.random()<dt*4)fxBurst(e.x,.5,e.z,0xffe080,1);break}
   case'neutral':{if(e.state==='angry'){mv=chase(e,dt,d,1.3)}else{e.wt=(e.wt||0)-dt;if(!e.wp||e.wt<=0){e.wt=5;e.wp=[e.x+(Math.random()-.5)*6,e.z+(Math.random()-.5)*6]}if(Math.hypot(e.wp[0]-e.x,e.wp[1]-e.z)>.6){mvTo(e,e.wp[0],e.wp[1],e.spd*.5,dt);mv=e.spd*.5}}break}
   case'heal':{const pat=G.ents.find(q=>!q.dead&&q!==e&&q.hp<q.max&&q.ai!=='heal'&&q.kind!=='unturning'&&Math.hypot(q.x-e.x,q.z-e.z)<12);if(pat){const a=Math.atan2(e.x-pat.x,e.z-pat.z);mvTo(e,pat.x+Math.sin(a)*3,pat.z+Math.cos(a)*3,e.spd,dt);mv=e.spd;pat.hp=Math.min(pat.max,pat.hp+pat.max*.06*dt);if(Math.random()<dt*8)fxBurst(pat.x,1.6,pat.z,0xffe080,1)}else if(d<12){const a=Math.atan2(-dx,-dz);mvTo(e,e.x+Math.sin(a)*2,e.z+Math.cos(a)*2,e.spd*.6,dt);mv=e.spd*.6}break}
   case'ranged':{if(d<16){if(d>8)mv=chase(e,dt,d,1);else if(d<5){const a=Math.atan2(-dx,-dz);mvTo(e,e.x+Math.sin(a)*2,e.z+Math.cos(a)*2,e.spd,dt);mv=e.spd}e.f+=angd(e.f,Math.atan2(dx,dz))*Math.min(1,dt*6);
    if(e.cd<=0&&d<14){e.cd=2.4;const x=P.x,z=P.z,dm=e.dmg,slow=e.kind==='hushwarden';tele(x,z,1.6,.9,()=>{boom(x,z,1.6,dm,slow?0xb9b4ff:0xffe6a0,e)},slow?0xb9b4ff:0xffe6a0)}}break}
   case'leap':{if(e.state==='leap'){const k=Math.min(1,e.t/.45);e.x=lerp(e.sx,e.lx,k);e.z=lerp(e.sz,e.lz,k);e.y=Math.sin(k*PI)*1.4;if(k>=1){e.y=0;e.state='chase';e.cd=1.8;if(Math.hypot(P.x-e.x,P.z-e.z)<1.3)hurtP(e.dmg,e.x,e.z,e)}break}
    mv=chase(e,dt,d,1);if(e.cd<=0&&d<4.5&&d>1.2){e.state='leap';e.t=0;e.sx=e.x;e.sz=e.z;e.lx=P.x;e.lz=P.z}break}
   case'fly':default:{if(d<18||e.state==='chase'||e.state==='guard'&&d<9){e.state=e.state==='guard'&&d>=9?'guard':'chase';if(e.state!=='guard'){if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(Math.hypot(P.x-e.x,P.z-e.z)<e.r+P.r+1.3)hurtP(e.dmg,e.x,e.z,e);e.cd=1.1}}else{mv=chase(e,dt,d,1);if(d<e.r+P.r+1&&e.cd<=0){e.wind=.45;ring(e.x+dx/d*.9,e.z+dz/d*.9,1.2,0xff5a5a,.45)}}}}else if(e.state==='guard'){}break}}
  if(e.elite==='vampiric'&&Math.random()<dt)fxBurst(e.x,1.2,e.z,0xd04a6a,1);
  if(!e.lp)collide(e,false);if(e.ai==='fly'||e.kind==='gilder'||e.kind==='edict'){e.y=1.2+Math.sin(e.t*2)*.2}
  e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;if(e.hit>0)e.g.scale.setScalar(1.08);else if(e.kind!=='shardlet')e.g.scale.setScalar(e.split&&e.elite==='splitting'?.7:1);
  animEnt(e,mv,dt);if(e.aura)e.aura.userData.anim(e.aura,G.t)}}
function chase(e,dt,d,k){if(G.P.dead)return 0;const tgt=G.mz?stepToward(e,false):[G.P.x,G.P.z];if(!tgt)return 0;if(d<e.r+G.P.r+.6){e.f+=angd(e.f,Math.atan2(G.P.x-e.x,G.P.z-e.z))*Math.min(1,dt*8);return 0}const s=e.spd*k;mvTo(e,tgt[0],tgt[1],s,dt);return s}
function mvTo(e,tx,tz,s,dt){const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);if(d<.05)return;const st=Math.min(d,s*dt);e.x+=dx/d*st;e.z+=dz/d*st;e.f+=angd(e.f,Math.atan2(dx,dz))*Math.min(1,dt*10)}
function wanderCell(e){const m=G.mz,n=m.n,[i,j]=cellOf(e.x,e.z);const nb=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n&&bandAt(a,b)>=1&&edgeOpen(i,j,a,b));const back=e.lastCell;let c=nb.filter(q=>!back||q[0]!==back[0]||q[1]!==back[1]);if(!c.length)c=nb;if(!c.length)return null;const q=c[Math.floor(Math.random()*c.length)];e.lastCell=[i,j];return[(q[0]-m.c)*m.cell,(q[1]-m.c)*m.cell]}
function randCellPos(e){const m=G.mz;for(let k=0;k<20;k++){const i=Math.floor(Math.random()*m.n),j=Math.floor(Math.random()*m.n);if(bandAt(i,j)>=1&&Math.hypot((i-m.c)*m.cell-e.x,(j-m.c)*m.cell-e.z)<30){return stepToward({x:e.x,z:e.z},true)||[(i-m.c)*m.cell,(j-m.c)*m.cell]}}return null}
function animEnt(e,mv,dt){const R=e.R;if(!R)return;e.wu=(e.wu||0)+dt*(mv>0?Math.min(2.2,mv/2.2):0);const t=G.t;
 if(e.hum&&R.o){const st=Object.assign(PZ(),e.st||{});const s=Math.sin(e.wu*TAU)*(mv>0?1:0),c=Math.cos(e.wu*TAU)*(mv>0?1:0);const p=Object.assign(st,{rl:(st.rl||0)-s*.5,ll:(st.ll||0)+s*.5,rk:(st.rk||0)+Math.max(0,c)*.45,lk:(st.lk||0)+Math.max(0,-c)*.45,h:(st.h||0)-Math.abs(s)*.04});
  if(e.wind>0||(e.boss&&e.bw>0))p.Rx=-2.6;if(e.hit>0){p.cx=(st.cx||0)-.25;p.hx=-.2}poseApply(R,p);return}
 try{if(e.kind==='quietling')B3.quietScuttle(R,t,mv>0?16:5);else if(e.kind==='briar')B3.briarWrithe(R,t,1+(mv>0?.5:0));else if(e.kind==='edict')B3.edictFlap(R,t,5,.3);else if(e.kind==='vowling')B3.vowFlap(R,t,10,.5);else if(e.kind==='murmur')B3.murmurFrame(R,t,1);
  else if((e.kind==='shardling'||e.kind==='shardlet')&&R.legs)for(const l of R.legs)l.rotation.x=Math.sin(t*(mv>0?14:5)+l.userData.k*PI+(l.userData.s>0?1.5:0))*.5;
  else if(e.kind==='mimic'&&R.legs){R.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*12+i*1.6)*.6);if(R.lid)R.lid.rotation.x=-.4-Math.abs(Math.sin(t*6))*.5}
  else if(e.kind==='mossback'&&R.legs)R.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*4+i*1.6)*(mv>0?.4:0))}catch(x){}}
/* the Unturning as the Sanctum boss: a slam, a thrown key-line, a charge */
function bossAI(e,dt,d){const P=G.P;e.mv=0;if(e.bw>0){e.bw-=dt;return}
 if(e.state==='charge'){e.ct-=dt;mvTo(e,e.cx2,e.cz2,14,dt);e.mv=14;if(Math.hypot(P.x-e.x,P.z-e.z)<e.r+P.r+.6&&!e.hitc){e.hitc=1;hurtP(28,e.x,e.z)}if(e.ct<=0||Math.hypot(e.cx2-e.x,e.cz2-e.z)<.5){e.state='boss';e.cd=1.2}return}
 if(d>3.5){e.mv=chase(e,dt,d,1)}else e.f+=angd(e.f,Math.atan2(P.x-e.x,P.z-e.z))*Math.min(1,dt*5);
 if(e.cd<=0){const r=Math.random(),hp=e.hp/e.max;
  if(r<.4&&d<7){const x=e.x+Math.sin(e.f)*2.4,z=e.z+Math.cos(e.f)*2.4;e.bw=.9;tele(x,z,3.4,.9,()=>{boom(x,z,3.4,26,0xb9b4ff,e);G.shake=.4},0xb9b4ff);e.cd=2.2}
  else if(r<.7){const a=Math.atan2(P.x-e.x,P.z-e.z);for(let i=1;i<=6;i++){const x=e.x+Math.sin(a)*i*2,z=e.z+Math.cos(a)*i*2;tele(x,z,1.2,.6+i*.08,()=>boom(x,z,1.2,18,0xffc35a,e),0xffc35a)}e.bw=.6;e.cd=2.4}
  else{e.state='charge';e.ct=1.2;e.hitc=0;const a=Math.atan2(P.x-e.x,P.z-e.z);e.cx2=e.x+Math.sin(a)*14;e.cz2=e.z+Math.cos(a)*14;ring(e.x,e.z,2,0xff5a5a,.4);e.cd=2.6}
  if(hp<.5&&Math.random()<.35){for(let i=0;i<8;i++){const a=i/8*TAU+G.t,x=e.x+Math.sin(a)*6,z=e.z+Math.cos(a)*6;tele(x,z,1.6,1.1,()=>boom(x,z,1.6,16,0xb9b4ff,e),0xb9b4ff)}}}}

/* ---------- HUD ---------- */
function hud(){const h=$('#hud');h.innerHTML=`<div class="hp"><div class="bar"><i></i><u></u></div><div class="st"><span id="hg">0 gold</span><span id="hk"></span><span id="hi"></span></div></div><div class="buffs" id="hb"></div>
 <canvas class="mm" id="mm" width="372" height="372"></canvas><div class="bell" id="hbell"></div><div class="obj" id="hobj"></div><div class="prompt"></div><div class="toast3"></div><div id="hdn"></div>
 <div class="keys">WASD move · Space jump · Shift dash · J / click attack · E use · 1 draught · M map · Z / C or right-drag turn · B ring bell · T top-down · Esc pause</div>
 <canvas class="bigmap" id="bigmap" width="900" height="900"></canvas><div class="cast" id="cast"><i></i></div><div class="reel" id="reel"><div class="zone"></div><div class="fish">🐟</div><div class="prog"></div></div>`;
 G.ui=h;h.hidden=false;hudObj();$('#mm').style.display=G.mz?'':'none';$('#hbell').style.display=G.mz?'':'none';$('#hobj').style.top=G.mz?'':'12px';
 $('#ov').onclick=e=>{const x=e.target.closest('[data-x]');if(!x)return;const a=x.dataset.x;if(a==='resume')closeModal();if(a==='restart'){closeModal();start()}if(a==='newseed'){ST.seed=1+Math.floor(Math.random()*99999);saveST();closeModal();start()}if(a.startsWith('buy:'))buy(a.slice(4));if(a.startsWith('plant:'))plant(a.slice(6));if(a==='water')water();if(a==='harvest')harvest();if(a==='sell')sellGrove()}}
function hudObj(){const o=$('#hobj');if(!o)return;const Q=G.sc.quest.steps||[];const s=Q[G.quest];
 if(G.sc.theme==='grove'){const caught=Object.values(ST.fish).reduce((a,b)=>a+b,0);o.innerHTML=`<b>THE GROVE</b><div class="o">Fish from the dock · tend the garden</div><div class="x">Fish caught: ${caught} · species ${Object.keys(ST.fish).length}/${A.FISH.length} · bag: ${Object.entries(ST.bag).filter(([k,v])=>v).map(([k,v])=>k+'×'+v).join(', ')||'empty'}</div>`;return}
 if(G.sc.theme==='range'){o.innerHTML='<b>KIT RANGE</b><div class="o">Walk the lane: every object, labelled</div><div class="x">Gold '+G.gold+' · small keys '+G.inv.skey+'</div>';return}
 o.innerHTML=`<b>OBJECTIVE ${Math.min(G.quest+1,Q.length)}/${Q.length}</b><div class="o">${s?E(s.text)+(s.n?' ('+(G.done[s.tag]||0)+'/'+s.n+')':''):'The Labyrinth is cleared'}</div><div class="x">Fragments ${G.frag}/3 · chests ${G.chests}${G.duck?' · 🦆':''} · deaths ${G.deaths}</div>`}
function hudTick(dt){const P=G.P;const b=$('#hud .bar i');if(!b)return;b.style.transform='scaleX('+clamp(P.hp/P.max,0,1)+')';$('#hud .bar u').style.transform='scaleX('+clamp(P.sh/P.max,0,1)+')';
 if(G.buff.renew>G.t)P.hp=Math.min(P.max,P.hp+P.max*.05*dt);
 $('#hg').textContent='💰 '+G.gold;$('#hk').textContent=[...G.keys].map(k=>'🗝 '+k).join(' ')||'no keys';$('#hi').textContent='🔑'+G.inv.skey+' 🧪'+G.inv.draught+' ⏱ '+Math.floor(G.time/60)+':'+String(Math.floor(G.time%60)).padStart(2,'0');
 const bf=[];if(G.buff.haste>G.t)bf.push('💨 '+Math.ceil(G.buff.haste-G.t));if(G.buff.might>G.t)bf.push('⚔ '+Math.ceil(G.buff.might-G.t));if(P.sh>0)bf.push('🛡 '+Math.ceil(P.sh));if(G.buff.renew>G.t)bf.push('✚');$('#hb').innerHTML=bf.map(x=>'<span>'+x+'</span>').join('');
 if(G.mz){$('#hbell').textContent='🔔 bell in '+Math.ceil(G.bellT)+'s'+(G.hunter&&!G.hunter.dead&&!G.hunter.boss?' · '+(Math.hypot(G.hunter.x-P.x,G.hunter.z-P.z)<16?'⚠ footsteps nearby':'the halls are quiet'):'');G.mmT=(G.mmT||0)-dt;if(G.mmT<=0){G.mmT=.12;drawMap($('#mm'),true);if($('#bigmap').classList.contains('on'))drawMap($('#bigmap'),false)}}
 const h=$('#hdn');let html='';const v=new THREE.Vector3(),w=R3.domElement.clientWidth,hh=R3.domElement.clientHeight;for(let i=G.dn.length-1;i>=0;i--){const n=G.dn[i];n.t+=dt;if(n.t>1){G.dn.splice(i,1);continue}v.set(n.x,n.y+n.t*1.2,n.z).project(CAM);if(v.z>1)continue;html+=`<div class="dn" style="left:${(v.x*.5+.5)*w}px;top:${(-v.y*.5+.5)*hh}px;color:${n.col};opacity:${1-n.t}">${E(n.txt)}</div>`}h.innerHTML=html}
function drawMap(cv,mini){const m=G.mz,n=m.n,cx=cv.getContext('2d'),W=cv.width,P=G.P,d=mzd().d;cx.clearRect(0,0,W,W);const span=mini?11:n+2,cell=W/span,ox=mini?P.x/m.cell+m.c:m.c,oz=mini?P.z/m.cell+m.c:m.c;
 const X=i=>(i-ox+span/2)*cell,Z=j=>(j-oz+span/2)*cell;const TC=['#3a2f5a','#bdb4a4','#4a3c36','#2f5a33'];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!G.seen[j*n+i])continue;cx.fillStyle=TC[+d.band[j*n+i]];cx.fillRect(X(i-.5),Z(j-.5),cell+.5,cell+.5)}
 cx.strokeStyle='#ffe6a0';cx.lineWidth=Math.max(1.5,cell*.12);cx.beginPath();
 for(let j=0;j<n;j++)for(let b=0;b<=n;b++){if(d.ex[j*(n+1)+b]!=='1')continue;const s1=G.seen[j*n+Math.min(n-1,b)]||G.seen[j*n+Math.max(0,b-1)];if(!s1)continue;cx.moveTo(X(b-.5),Z(j-.5));cx.lineTo(X(b-.5),Z(j+.5))}
 for(let i=0;i<n;i++)for(let b=0;b<=n;b++){if(d.ez[i*(n+1)+b]!=='1')continue;const s1=G.seen[Math.min(n-1,b)*n+i]||G.seen[Math.max(0,b-1)*n+i];if(!s1)continue;cx.moveTo(X(i-.5),Z(b-.5));cx.lineTo(X(i+.5),Z(b-.5))}cx.stroke();
 const dot=(x,z,col,r)=>{const i=x/m.cell+m.c,j=z/m.cell+m.c;const ci=Math.round(i),cj=Math.round(j);if(ci>=0&&cj>=0&&ci<n&&cj<n&&!G.seen[cj*n+ci])return;cx.fillStyle=col;cx.beginPath();cx.arc(X(i),Z(j),r,0,TAU);cx.fill()};
 for(const ob of G.objs){if(ob.k==='shiftwall'||ob.k==='breakwall'||ob.k==='ringgate'){if(!ob.solid&&ob.k!=='ringgate')continue;const i=ob.x/m.cell+m.c,j=ob.z/m.cell+m.c,ci=Math.round(i),cj=Math.round(j);if(!G.seen[clamp(cj,0,n-1)*n+clamp(ci,0,n-1)])continue;const along=Math.abs(Math.sin(ob.r))>.5;
  cx.strokeStyle=ob.k==='ringgate'?(ob.solid?'#ff8a3a':'#4dffc3'):ob.k==='shiftwall'?'#e7924e':'#9a9aa0';cx.lineWidth=cell*.22;cx.beginPath();if(along){cx.moveTo(X(i),Z(j-.5));cx.lineTo(X(i),Z(j+.5))}else{cx.moveTo(X(i-.5),Z(j));cx.lineTo(X(i+.5),Z(j))}cx.stroke()}
  else if(ob.k==='torch'&&ob.lit)dot(ob.x,ob.z,'#ffa040',cell*.18);else if(ob.k==='merchant')dot(ob.x,ob.z,'#4de0ff',cell*.3);else if(ob.k==='shrine'&&!ob.spent)dot(ob.x,ob.z,'#b9b4ff',cell*.25);else if(ob.k==='chest'&&!ob.opened)dot(ob.x,ob.z,'#ffc35a',cell*.2);else if(ob.k==='telepad')dot(ob.x,ob.z,'#8a6aff',cell*.22)}
 if(G.mark){const i=G.mark.x/m.cell+m.c,j=G.mark.z/m.cell+m.c;cx.strokeStyle='#4dffc3';cx.lineWidth=3;cx.beginPath();cx.arc(X(i),Z(j),cell*.45+Math.sin(G.t*4)*2,0,TAU);cx.stroke()}
 const h=G.hunter;if(h&&!h.dead&&Math.hypot(h.x-P.x,h.z-P.z)<14){const i=h.x/m.cell+m.c,j=h.z/m.cell+m.c;cx.fillStyle='rgba(185,180,255,'+(.5+Math.sin(G.t*6)*.3)+')';cx.beginPath();cx.arc(X(i),Z(j),cell*.35,0,TAU);cx.fill()}
 const pi=P.x/m.cell+m.c,pj=P.z/m.cell+m.c;cx.save();cx.translate(X(pi),Z(pj));cx.rotate(-P.f+PI);cx.fillStyle='#fff';cx.beginPath();cx.moveTo(0,-cell*.42);cx.lineTo(cell*.28,cell*.3);cx.lineTo(-cell*.28,cell*.3);cx.fill();cx.restore()}
function toggleMap(){const b=$('#bigmap');if(b&&G.mz)b.classList.toggle('on')}
function modal(html){G.modal=true;$('#ovb').innerHTML=html;$('#ov').classList.add('on')}
function closeModal(){G.modal=false;$('#ov').classList.remove('on');G.last=performance.now()}
/* ---------- merchant ---------- */
function shop(ob){if(ob.d.grove)return groveShop();const mul=MOD('golden')?2:1;modal(`<h3>Pell’s Stall</h3><p class="lede" style="margin:0">“Safe here. Nothing spawns near my stall. Buy something, would you?”</p><div class="shop">${A.SHOP.map(s=>`<button data-x="buy:${s[0]}" ${G.gold<s[3]*mul?'disabled':''}><i>${s[2]}</i><span><b>${s[1]}</b><small>${s[4]}</small></span><b>${s[3]*mul} g</b></button>`).join('')}</div><div class="row"><span>💰 ${G.gold} gold</span><span style="flex:1"></span><button class="btn2 gh" data-x="resume">Leave</button></div>`)}
function buy(id){const s=A.SHOP.find(x=>x[0]===id),mul=MOD('golden')?2:1;if(!s||G.gold<s[3]*mul)return;G.gold-=s[3]*mul;tone(880,.15,'triangle',.04);
 if(id==='skey')G.inv.skey++;if(id==='draught')G.inv.draught=Math.min(3,G.inv.draught+1);if(id==='charge'){const P=G.P;const o={id:'lc',k:'lighttrap',x:P.x+Math.sin(P.f)*1.6,y:0,z:P.z+Math.cos(P.f)*1.6,r:0,s:1,d:{}};spawnObj(o);toast('☀ A light trap glows at your feet')}
 if(id==='scroll'&&G.mz){const[i,j]=cellOf(G.P.x,G.P.z),bd=bandAt(i,j),n=G.mz.n;for(let q=0;q<n*n;q++)if(bandAt(q%n,Math.floor(q/n))===bd)G.seen[q]=1;toast('🗺 This ring is revealed')}
 if(id==='torches'){let k=0;for(const ob of G.objs)if(ob.k==='torch'&&!ob.lit&&k<3){ob.lit=1;ob.g.userData.lit(true);revealAround(ob.x,ob.z,2);k++}toast('🕯 '+k+' torches lit')}
 shop(G.objs.find(o=>o.k==='merchant'))}

/* =====================================================================================================  THE GROVE · fishing & gardens  */
function fishStart(){const P=G.P,pd=G.pond;G.fishing={st:'charge',pow:0,t:0};P.f=Math.atan2(pd.x-P.x,pd.z-P.z);const c=$('#cast');c.classList.add('on');toast('Hold <b>'+(sec.classList.contains('touch')?'USE':'E')+'</b> to charge the cast, then let go')}
function fishTick(dt){const F=G.fishing;if(!F)return;const P=G.P,held=KEY.e||KEY._use;F.t+=dt;
 if(F.st==='charge'){if(held){F.pow=Math.min(1,F.pow+dt*.9);$('#cast i').style.transform='scaleX('+F.pow+')'}else if(F.pow>.05){$('#cast').classList.remove('on');const d=2+F.pow*7,x=P.x+Math.sin(P.f)*d,z=P.z+Math.cos(P.f)*d;if(!F.bob){F.bob=A.MK.bobber();G.S.add(F.bob)}F.bob.position.set(x,.05,z);F.bx=x;F.bz=z;ring(x,z,.8,0xe8fbff,.6);tone(300,.2,'sine',.03,-100);F.st='wait';F.t=0;F.bite=2+Math.random()*5;if(!F.rod){F.rod=A.MK.rod();P.R.handR.add(F.rod);F.rod.rotation.x=-.6}}else if(F.t>6){fishEnd()}}
 else if(F.st==='wait'){F.bob.position.y=.05+Math.sin(G.t*2.2)*.03;if(F.t>F.bite){F.st='bite';F.t=0;ring(F.bx,F.bz,1,0xe8fbff,.4);tone(500,.15,'square',.04);dn(F.bx,1.2,F.bz,'!','#fff')}if(TAP.use&&F.t>.3){fishEnd()}}
 else if(F.st==='bite'){F.bob.position.y=-.12+Math.sin(G.t*20)*.05;if(TAP.use){F.st='reel';F.t=0;F.fy=.5;F.fv=0;F.zy=.4;F.zv=0;F.prog=.3;F.fish=pickFish();$('#reel').classList.add('on')}else if(F.t>1.1){toast('It got away. Wait for the bobber to dip, then press quickly.');fishEnd()}}
 else if(F.st==='reel'){const rar={common:1,uncommon:1.4,rare:1.8,epic:2.3,legendary:2.8}[F.fish[3]];F.fv+=(Math.random()-.5)*dt*22*rar;F.fv*=Math.pow(.25,dt);F.fy=clamp(F.fy+F.fv*dt,0,1);if(F.fy<=0||F.fy>=1)F.fv*=-.6;
  F.zv+=(held?2.6:-2.2)*dt;F.zv*=Math.pow(.3,dt);F.zy=clamp(F.zy+F.zv*dt,0,1-.233);if(F.zy<=0||F.zy>=1-.233)F.zv=0;const inZ=F.fy>=F.zy&&F.fy<=F.zy+.233;F.prog=clamp(F.prog+(inZ?.32:-.24)/rar*dt*1.6,0,1);
  const rl=$('#reel');rl.querySelector('.zone').style.bottom=(F.zy*100)+'%';rl.querySelector('.fish').style.bottom='calc('+(F.fy*100)+'% - 13px)';rl.querySelector('.prog').style.height=(F.prog*100)+'%';F.bob.position.y=-.1+Math.sin(G.t*14)*.06;
  if(F.prog>=1){const f=F.fish;ST.fish[f[0]]=(ST.fish[f[0]]||0)+1;saveST();toast('🐟 Caught a <b>'+E(f[1])+'</b> · '+f[3]);fxBurst(F.bx,.6,F.bz,f[2],18);tone(660,.3,'triangle',.05,300);if(f[3]==='legendary')ach('levi','Caught a Codex Leviathan fry.');showCatch(f);fishEnd()}else if(F.prog<=0){toast('The line went slack. It got away.');fishEnd()}}}
function fishEnd(){const F=G.fishing;if(F){if(F.bob)G.S.remove(F.bob);if(F.rod&&F.rod.parent)F.rod.parent.remove(F.rod)}G.fishing=null;$('#cast').classList.remove('on');$('#reel').classList.remove('on');hudObj()}
function pickFish(){const w={common:50,uncommon:26,rare:14,epic:7,legendary:2.5},L=A.FISH;let s=0;for(const f of L)s+=w[f[3]];let r=Math.random()*s;for(const f of L){r-=w[f[3]];if(r<=0)return f}return L[0]}
function showCatch(f){const img=thumb('fish_'+f[0],()=>A.MK.fish({type:f[0]}),{bg:0x0b2030,yaw:1.4,el:.1});modal(`<h3>${E(f[1])}</h3><img src="${img}" style="width:100%;border-radius:12px;margin:6px 0" alt=""><p><span class="pill">${f[3]}</span> <span class="pill">${E(f[5])}</span></p><p class="lede">${E(f[6])}</p><p>You’ve caught ${ST.fish[f[0]]}. Journal: ${Object.keys(ST.fish).length}/${A.FISH.length} species.</p><button class="btn2" data-x="resume">Keep fishing</button>`)}
/* gardens grow in real time; the workshop can speed time up so a 4-minute crop takes 4 seconds */
const plotKey=ob=>ob.idx;const gnow=()=>Date.now();
function plotState(ob){const p=ST.plots[plotKey(ob)];if(!p||!p.crop)return{stage:-1};const C=A.CROPS.find(c=>c[0]===p.crop),need=C[4]*1000/(ST.gspeed||1);const grown=p.grown+(p.wetUntil>gnow()?0:0);const el=(p.wet?Math.min(gnow(),p.wetUntil)-p.t0:0)+p.acc;const stage=p.done?3:Math.min(3,Math.floor(el/(need/3)));return{stage,wet:p.wetUntil>gnow(),p,C,frac:Math.min(1,el/need)}}
function updPlot(ob){const s=plotState(ob);const key=s.stage+'_'+s.wet+'_'+(s.p&&s.p.crop);if(ob.vis!==key){ob.vis=key;ob.g.userData.setCrop(s.p&&s.p.crop,s.stage,s.wet)}}
function garden(ob){G.gplot=ob;const s=plotState(ob);let body='';
 if(s.stage<0)body=`<p class="lede" style="margin:0 0 8px">An empty plot. Choose a seed:</p><div class="shop">${A.CROPS.map(c=>`<button data-x="plant:${c[0]}"><i style="color:#${c[2].toString(16).padStart(6,'0')}">●</i><span><b>${c[1]}</b><small>${c[3]}</small></span><b>${Math.round(c[4]/60)} min</b></button>`).join('')}</div>`;
 else if(s.stage>=3)body=`<p class="lede">${E(s.C[1])} is ripe.</p><button class="btn2" data-x="harvest">🧺 Harvest</button>`;
 else body=`<p class="lede">${E(s.C[1])} · stage ${s.stage+1} of 3 · ${Math.round(s.frac*100)}% grown. ${s.wet?'The soil is wet: it’s growing.':'<b>The soil is dry: water it to keep it growing.</b>'}</p><div class="row"><button class="btn2" data-x="water" ${s.wet?'disabled':''}>💧 Water</button></div>`;
 modal(`<h3>Garden plot ${ob.idx+1}</h3>${body}<p class="note" style="color:#8a93b8;font-size:12px;margin-top:12px">Workshop time speed ×${ST.gspeed} (set it in The Grove panel). In the game, crops grow in real time, even while you’re away.</p><div class="row" style="margin-top:10px"><button class="btn2 gh" data-x="resume">Close</button></div>`)}
function plant(id){const ob=G.gplot;ST.plots[plotKey(ob)]={crop:id,t0:gnow(),acc:0,wet:true,wetUntil:gnow()+ (A.CROPS.find(c=>c[0]===id)[4]*1000/(ST.gspeed||1))/3,grown:0};saveST();tone(500,.2,'triangle',.04);toast('🌱 Planted. Watered for the first stage.');closeModal()}
function water(){const ob=G.gplot,p=ST.plots[plotKey(ob)];if(!p)return;const C=A.CROPS.find(c=>c[0]===p.crop),need=C[4]*1000/(ST.gspeed||1);/* bank the time already grown, then wet for the next third */p.acc+=Math.max(0,Math.min(gnow(),p.wetUntil)-p.t0);p.t0=gnow();p.wetUntil=gnow()+need/3;p.wet=true;saveST();fxBurst(ob.x,.8,ob.z,0x4de0ff,14);tone(700,.25,'sine',.03,-300);closeModal()}
function harvest(){const ob=G.gplot,p=ST.plots[plotKey(ob)];if(!p)return;ST.bag[p.crop]=(ST.bag[p.crop]||0)+9;ST.plots[plotKey(ob)]=null;saveST();const C=A.CROPS.find(c=>c[0]===p.crop);fxBurst(ob.x,1,ob.z,C[2],20);toast('🧺 +9 '+C[1]);ach('harvest','Harvested your first crop.');closeModal();hudObj()}
function groveShop(){const val={jade:4,ember:6,moon:9,sun:5,bell:8,gild:18};const tot=Object.entries(ST.bag).reduce((a,[k,v])=>a+(val[k]||0)*v,0);modal(`<h3>Pell’s Grove Stall</h3><p class="lede">Seeds are free in the workshop. Pell buys your harvest for gold.</p><table>${Object.entries(ST.bag).filter(([k,v])=>v).map(([k,v])=>`<tr><td>${E((A.CROPS.find(c=>c[0]===k)||[,k])[1])}</td><td>×${v}</td><td>${(val[k]||0)*v} g</td></tr>`).join('')||'<tr><td>Nothing to sell yet.</td></tr>'}</table><div class="row" style="margin-top:12px"><button class="btn2" data-x="sell" ${tot?'':'disabled'}>Sell all · ${tot} g</button><button class="btn2 gh" data-x="resume">Leave</button></div>`)}
function sellGrove(){const val={jade:4,ember:6,moon:9,sun:5,bell:8,gild:18};let tot=0;for(const[k,v]of Object.entries(ST.bag))tot+=(val[k]||0)*v;ST.bag={};saveST();G.gold+=tot;toast('💰 Sold for '+tot+' gold');closeModal();hudObj()}

/* ---------- render ---------- */
function render(){if(!R3||!G.S)return;const P=G.P;const top=G.top;const dist=(top?26:14)*G.zoom,pitch=top?1.45:.95;const sh=G.shake>0?(G.shake-=1/60,(Math.random()-.5)*G.shake):0;
 const tx=P.x,ty=P.y+1.4,tz=P.z;CAM.position.set(tx+Math.sin(G.yaw)*Math.cos(pitch)*dist*-1+sh,ty+Math.sin(pitch)*dist,tz-Math.cos(G.yaw)*Math.cos(pitch)*dist*-1+sh);CAM.lookAt(tx,ty,tz);R3.render(G.S,CAM)}

/* =====================================================================================================  PAGES  */
const PAGES={};
PAGES.play=()=>{start()};
/* ---------- the map kit ---------- */
const objThumb=k=>thumb('obj_'+k,()=>{const MK=A.MK,g=new THREE.Group();switch(k){
 case'mzgrid':{const sc=A.genLabyrinth(3,'quick'),d=sc.objs.find(o=>o.k==='mzgrid').d;g.add(A.buildMaze(d));g.add(A.buildMazeFloor(d));return g}
 case'breakwall':g.add(MK.breakwall({th:'iron'}));break;case'shiftwall':g.add(MK.shiftwall({th:'marble'}));break;case'ringgate':g.add(MK.ringgate({th:'hedge'}));break;case'ringkey':g.add(MK.ringkey({col:0x4dffc3}));break;case'telepad':g.add(MK.telepad({col:0x8a6aff}));break;
 case'jumppad':g.add(MK.jumppad());break;case'conveyor':g.add(MK.conveyor({len:5}));break;case'spikes':{const s=MK.spikes();s.userData.setUp(1);g.add(s);break}case'blade':g.add(MK.blade({ph:1}));break;case'crusher':{const c=MK.crusher();c.userData.setY(2);g.add(c);break}
 case'lighttrap':g.add(MK.lighttrap());break;case'plate':g.add(MK.plate());break;case'brazier':g.add(MK.brazier({lit:1}));break;case'torch':g.add(MK.torch({lit:1}));break;case'wayfinder':g.add(MK.wayfinder());break;
 case'shrine':['haste','might','ward','renewal','sight'].forEach((t,i)=>{const s=MK.shrine({type:t});s.position.x=(i-2)*2.6;g.add(s)});break;case'merchant':g.add(MK.merchant());break;
 case'chest':['common','sealed','mimic'].forEach((t,i)=>{const c=MK.chest({type:t});c.position.x=(i-1)*1.8;g.add(c)});break;case'fragment':g.add(MK.fragment());break;case'duck':g.add(MK.duck());break;case'plaque':g.add(MK.plaque());break;case'altar':g.add(MK.altar());break;
 case'pond':g.add(MK.pond({r:4}));break;case'dock':g.add(MK.dock({len:4}));break;case'plot':{const p=MK.plot();p.userData.setCrop('ember',3,true);g.add(p);break}}return g},{yaw:k==='mzgrid'?.6:.7,el:k==='mzgrid'?.9:.4});
PAGES.kit=()=>{const cats=[['structure','Structure'],['movement','Movement'],['trap','Traps'],['puzzle','Puzzles & light'],['light','Puzzles & light'],['guide','Puzzles & light'],['buff','Shrines & service'],['service','Shrines & service'],['pickup','Pickups & secrets'],['secret','Pickups & secrets'],['goal','Pickups & secrets'],['grove','The Grove']];
 const groups={};for(const o of A.OBJ){const c=(cats.find(x=>x[0]===o[2])||[0,'Other'])[1];(groups[c]=groups[c]||[]).push(o)}
 main.innerHTML=`<div class="pg"><h1>Map kit</h1><p class="lede">Every building block for adventure maps. Each card shows the model, how it plays, and the scene object the game will load. Walk through all of them in the <b>Kit Range</b>.</p><button class="btn2" id="toRange">▶ Play the Kit Range</button>
 ${Object.entries(groups).map(([g,L])=>`<h2>${g}</h2><div class="grid">${L.map(o=>`<div class="card"><img loading="lazy" data-th="${o[0]}" alt=""><div class="cb"><b>${o[3]} ${E(o[1])}</b><p>${E(o[4])}</p><code>${E(o[5])}</code></div></div>`).join('')}</div>`).join('')}</div>`;
 $('#toRange').onclick=()=>{ST.kind='kitrange';saveST();go('play')};lazyThumbs(objThumb)};
function lazyThumbs(fn){const imgs=[...main.querySelectorAll('img[data-th]')];let i=0;const step=()=>{if(i>=imgs.length||!document.body.contains(imgs[0]))return;const im=imgs[i++];im.src=fn(im.dataset.th);setTimeout(step,10)};step()}
/* ---------- enemies & twists ---------- */
PAGES.twist=()=>{const tk={elite:'quietling',mimic:'mimic',runner:'gildrunner',neutral:'mossback',hunter:'unturning'};
 main.innerHTML=`<div class="pg"><h1>Enemies &amp; twists</h1><p class="lede">Adventure maps reuse the whole bestiary, then twist it. These rules live in the shared pack and apply to any map that turns them on.</p>
 <div class="grid">${A.TWIST.map(t=>`<div class="card"><img data-th="${t[0]==='elite'?'elite':tk[t[0]]}" alt=""><div class="cb"><b>${t[2]} ${E(t[1])}</b><p>${E(t[3])}</p></div></div>`).join('')}</div>
 <h2>Elite affixes</h2><table><tr><th>Affix</th><th>Effect</th><th>Aura</th></tr>${A.AFFIX.map(a=>`<tr><td><b>${E(a[1])}</b></td><td>${E(a[3])}</td><td><span class="pill" style="background:#${a[2].toString(16).padStart(6,'0')}33;color:#${a[2].toString(16).padStart(6,'0')}">●</span></td></tr>`).join('')}</table>
 <h2>Labyrinth roster by ring</h2><table><tr><th>Ring</th><th>Enemies</th></tr><tr><td>Hedge (outer)</td><td>Quietling, Briar Sentinel, Murmur, Vowling · Mossbacks graze here · the Thornwarden guards the Hedge Key</td></tr><tr><td>Iron (middle)</td><td>Shardling, Oathsmith, Gilder, Idle Apprentice · Gilded Runners</td></tr><tr><td>Marble (inner)</td><td>Fixed Rule, Edict, Ledger Warden, Hushwarden</td></tr><tr><td>Everywhere</td><td>The Unturning (unkillable until the Sanctum) · mimics in chests</td></tr></table></div>`;
 lazyThumbs(k=>k==='elite'?thumb('elite',()=>{const c=creature('quietling'),au=A.MK.eliteAura(0x4de0ff);au.position.y=0;c.g.add(au);return c.g},{yaw:.5,el:.3}):monThumb(k))};
/* ---------- modifiers & co-op ---------- */
PAGES.mods=()=>{main.innerHTML=`<div class="pg"><h1>Modifiers &amp; co-op</h1><p class="lede">Turn modifiers on here and they apply to your next playtest. Each one scales the reward. The game will offer the same list on an adventure’s start screen.</p>
 <div class="grid" id="modg">${A.MODS.map(m=>`<button class="tog ${ST.mods.has(m[0])?'on':''}" data-m="${m[0]}"><i>${m[2]}</i><span><b>${E(m[1])}</b><small>${E(m[3])}</small></span><em>×${m[4]}</em></button>`).join('')}</div>
 <p style="margin-top:12px">Reward multiplier: <b id="rm">×${rewardMult().toFixed(2)}</b></p>
 <h2>Co-op scaling</h2><p class="lede">Party size scales enemy health and spawn counts, and raises the elite chance. Keys and gates are shared; chests drop per player. The playtest simulates any party size with the Party slider.</p>
 <table><tr><th>Players</th><th>Enemy health</th><th>Spawns</th><th>Elite chance</th><th>Notes</th></tr>${A.COOP.map(r=>`<tr><td><b>${r[0]===5?'5+':r[0]}</b></td><td>×${r[1]}</td><td>×${r[2]}</td><td>+${Math.round(r[3]*100)}%</td><td>${E(r[4])}</td></tr>`).join('')}</table>
 <h2>Phone-friendly design</h2><ul class="lede" style="max-width:860px"><li>Corridors are 6 m wide with no precision jumps; jump pads aim for you.</li><li>A joystick and big buttons (attack, dash, jump, use, map, camera turn). Interactions are one button, labelled on screen.</li><li>The minimap and objective card resize on small screens; the full map opens with one tap.</li><li>Walls are drawn with instanced meshes, so a Grand Labyrinth costs about a dozen draw calls.</li><li>No hover-only information anywhere.</li></ul></div>`;
 $('#modg').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m;ST.mods.has(k)?ST.mods.delete(k):ST.mods.add(k);b.classList.toggle('on');$('#rm').textContent='×'+rewardMult().toFixed(2);saveST()}};
/* ---------- the grove ---------- */
PAGES.grove=()=>{main.innerHTML=`<div class="pg"><h1>The Grove</h1><p class="lede">A calm space for fishing and gardening, and the first use of the shared water shader. That same shader will scale up to an ocean when island exploration comes later.</p>
 <div class="row"><button class="btn2" id="toGrove">▶ Play the Grove</button><label class="row" style="gap:8px">Workshop time speed <select id="gsp">${[1,10,60,240].map(v=>`<option value="${v}" ${ST.gspeed==v?'selected':''}>×${v}</option>`).join('')}</select></label><button class="btn2 gh" id="gclr">Clear garden &amp; journal</button></div>
 <h2>Fishing</h2><p class="lede">Hold to charge the cast and let go. When the bobber dips, press once to hook. Then keep the fish inside the green zone: hold to lift the zone, let go to drop it. Rarer fish fight harder.</p>
 <div class="grid">${A.FISH.map(f=>`<div class="card"><img data-th="fish_${f[0]}" alt=""><div class="cb"><b>${E(f[1])}</b><p><span class="pill">${f[3]}</span> <span class="pill">${E(f[5])}</span></p><p>${E(f[6])}</p><p>Caught: <b>${ST.fish[f[0]]||0}</b></p></div></div>`).join('')}</div>
 <h2>Gardens</h2><p class="lede">Plant, water, wait. A crop grows in three stages and only while its soil is wet, so it needs watering once per stage. In the game it grows in real time, even while you’re away.</p>
 <div class="grid">${A.CROPS.map(c=>`<div class="card"><img data-th="crop_${c[0]}" alt=""><div class="cb"><b>${E(c[1])}</b><p>${E(c[3])}</p></div></div>`).join('')}</div></div>`;
 $('#toGrove').onclick=()=>{ST.kind='grove';saveST();go('play')};$('#gsp').onchange=e=>{ST.gspeed=+e.target.value;saveST()};$('#gclr').onclick=()=>{ST.plots=[];ST.fish={};ST.bag={};saveST();PAGES.grove()};
 lazyThumbs(k=>k.startsWith('fish_')?thumb(k,()=>A.MK.fish({type:k.slice(5)}),{bg:0x0b2030,yaw:1.4,el:.1}):thumb(k,()=>{const p=A.MK.plot();p.userData.setCrop(k.slice(5),3,true);return p},{bg:0x14200f,el:.6}))};
/* ---------- port plan ---------- */
PAGES.port=()=>{main.innerHTML=`<div class="pg"><h1>Port plan</h1><p class="lede">How this section moves into the game once you’ve signed it off. Nothing here changes the game until then.</p>
 <h2>What goes where</h2><table><tr><th>Piece</th><th>In the game</th></tr>
 <tr><td><b>adventures-pack.js</b></td><td>Inlined as a client extension (like book3.js) through the same NCK shim: models, generators and data tables, unchanged.</td></tr>
 <tr><td><b>Scenes</b></td><td>The generators already output the game’s scene format, so the Labyrinth loads through <code>loadScene</code> like a chapter. The seed is stored on the run, so co-op players share one maze.</td></tr>
 <tr><td><b>New object kinds</b></td><td>Registered with <code>HUB.def</code>, each with collision and an interaction hook (the code line on every Map kit card).</td></tr>
 <tr><td><b>Enemies</b></td><td>The Unturning, Mimic, Gilded Runner and Mossback register like the Book III enemies. Elite affixes ride on any spawner through <code>d.elite</code>.</td></tr>
 <tr><td><b>Quest</b></td><td>Steps use the game’s step kinds (boss, gate, destroy, collect, altar), so the existing objective HUD and journal work as they are.</td></tr>
 <tr><td><b>The Atlas</b></td><td>The “Templates” tab becomes <b>Adventures</b>, with the filter sidebar and storyboard pages from the Atlas preview. NCM Towers moves into it as an Adventure. Player hubs keep their tabs and gain the same filters.</td></tr>
 <tr><td><b>Modifiers &amp; co-op</b></td><td>Chosen on the adventure’s start screen; the party leader’s choice applies to everyone. Scaling uses the party size the server reports.</td></tr>
 <tr><td><b>The Grove</b></td><td>Plots and the fish journal save with the player’s progress (cloud save), and crops grow against server time.</td></tr></table>
 <h2>Map objects → scene kinds</h2><table><tr><th>Object</th><th>Kind &amp; data</th></tr>${A.OBJ.map(o=>`<tr><td>${o[3]} ${E(o[1])}</td><td><code>${E(o[5])}</code></td></tr>`).join('')}</table>
 <h2>Parked for later</h2><div class="grid">${A.PARKED.map(p=>`<div class="card"><div class="cb"><b>${E(p[1])}</b><p>${E(p[2]||'Saved for a later round.')}</p></div></div>`).join('')}</div></div>`};

/* =====================================================================================================  ATLAS PREVIEW  */
const SAMPLE_HUBS=[{id:'s1',title:'Ember Keep',name:'sample player',types:['hub'],author:'player',features:['boss','traps'],mons:['briar','oathsmith','mimic'],plays:412,likes:88,done:57,len:'medium'},
 {id:'s2',title:'The Quiet Orchard',name:'sample player',types:['hub','explore'],author:'player',features:['freeroam','secrets','garden'],mons:[],plays:230,likes:61,done:0,len:'short'},
 {id:'s3',title:'Gauntlet of Hooks',name:'sample developer',types:['hub','maze'],author:'developer',features:['traps','puzzles','timed'],mons:['quietling','shardling','fixedrule'],plays:980,likes:204,done:121,len:'long'}];
const AT={tab:'adv',type:new Set(),feat:new Set(),auth:new Set(),mon:new Set(),len:new Set(),q:'',sort:'featured',sel:null};
const STORYSHOT=k=>thumb('sb_'+k,()=>{const MK=A.MK,g=new THREE.Group(),th=k==='iron'?'iron':k==='marble'||k==='sanctum'?'marble':'hedge';const P=A.RING[th]||A.RING.hedge;const wb=(x,z,r)=>{const w=new THREE.Mesh(new THREE.BoxGeometry(6.9,P.h||3.4,.9),new THREE.MeshStandardMaterial({color:P.wall||0x2a2a30,roughness:.8,flatShading:true}));w.position.set(x,(P.h||3.4)/2,z);w.rotation.y=r;g.add(w)};
 const fl=new THREE.Mesh(new THREE.BoxGeometry(14,.1,14),new THREE.MeshStandardMaterial({color:P.floor||0x222,roughness:1}));fl.position.y=-.05;g.add(fl);
 if(k==='hedge'){wb(-3,0,PI/2);wb(3,-3,0);wb(3,3,0);const t=MK.torch({lit:1});t.position.set(-2.2,0,-2);g.add(t);const e=creature('quietling');e.g.position.set(1,0,1);g.add(e.g);const b=creature('briar');b.g.position.set(2.6,0,-1.6);g.add(b.g)}
 if(k==='bell'){const s1=MK.shiftwall({th:'iron'});s1.userData.setUp(.6);g.add(s1);const s2=MK.shiftwall({th:'iron'});s2.position.z=-3;s2.rotation.y=PI/2;s2.userData.setUp(1);g.add(s2);const b=MK.brazier({lit:1});b.position.set(3,0,2);g.add(b)}
 if(k==='iron'){wb(-3,0,PI/2);wb(3,0,PI/2);const c=MK.conveyor({len:6});g.add(c);const bl=MK.blade({ph:.8});bl.rotation.y=PI/2;bl.position.z=-2;g.add(bl);const cr=MK.crusher();cr.userData.setY(2.4);cr.position.z=3;g.add(cr)}
 if(k==='hunter'){wb(-3,0,PI/2);wb(3,0,PI/2);const h=creature('unturning');h.g.position.z=-1;h.g.rotation.y=.4;g.add(h.g);const l=MK.lighttrap();l.position.set(.5,0,2.4);g.add(l)}
 if(k==='marble'){const gt=MK.ringgate({th:'marble'});gt.position.z=-3;g.add(gt);for(const x of[-3.5,0,3.5]){const b=MK.brazier({lit:x<3});b.position.set(x,0,2);g.add(b)}}
 if(k==='sanctum'){const a=MK.altar();g.add(a);const h=creature('unturning');h.g.position.set(0,0,-4);g.add(h.g)}
 if(k==='pond'){const p=MK.pond({r:5});g.add(p);const d=MK.dock({len:4});d.position.z=4.5;d.rotation.y=PI;g.add(d)}
 if(k==='garden'){['jade','ember','sun','moon'].forEach((c,i)=>{const p=MK.plot();p.userData.setCrop(c,Math.min(3,i+1),i%2===0);p.position.set((i%2)*2.8-1.4,0,Math.floor(i/2)*2.8-1.4);g.add(p)})}
 if(k==='hero_lab'){const sc=A.genLabyrinth(11,'quick'),d=sc.objs.find(o=>o.k==='mzgrid').d;g.remove(fl);g.add(A.buildMaze(d));g.add(A.buildMazeFloor(d));const al=MK.altar();g.add(al)}
 if(k==='hero_towers'){g.remove(fl);const f2=new THREE.Mesh(new THREE.BoxGeometry(24,.2,24),new THREE.MeshStandardMaterial({color:0x102326}));g.add(f2);for(const[x,z,c]of[[-8,8,0x4d8aff],[8,-8,0xff5a5a]]){const t=new THREE.Mesh(new THREE.CylinderGeometry(1,1.4,5,8),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3}));t.position.set(x,2.5,z);g.add(t)}for(let i=-1;i<=1;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(2,.05,30),new THREE.MeshStandardMaterial({color:0xa39172}));l.rotation.y=PI/4+i*.5;l.position.y=.12;g.add(l)}}
 if(k==='hero_grove'){g.remove(fl);const p=MK.pond({r:5});g.add(p);for(let i=0;i<5;i++){const t=MK.tree({v:i});t.position.set(Math.cos(i*1.2)*8,0,Math.sin(i*1.2)*8);g.add(t)}const pl=MK.plot();pl.userData.setCrop('moon',3,true);pl.position.set(5,0,4);g.add(pl)}
 return g},{w:k.startsWith('hero')?640:420,h:k.startsWith('hero')?300:260,el:k==='hero_lab'?.75:.5,yaw:.8,zoom:k.startsWith('hero')?1:.7,bg:k==='pond'||k==='garden'||k==='hero_grove'?0x9ec8e8:0x0b1024});
function atlasRows(){if(AT.tab==='adv')return A.ADVENTURES.map(a=>({...a,isAdv:1,mons:a.enemies}));return SAMPLE_HUBS}
function matches(r){const has=(set,list)=>!set.size||[...set].some(x=>(list||[]).includes(x));if(!has(AT.type,r.types))return false;if(!has(AT.feat,r.features))return false;if(AT.auth.size&&!AT.auth.has(r.author))return false;if(AT.len.size&&!AT.len.has(r.length||r.len))return false;
 if(AT.mon.size&&![...AT.mon].every(m=>(r.mons||[]).includes(m)))return false;if(AT.q&&!(r.title+' '+(r.blurb||'')).toLowerCase().includes(AT.q.toLowerCase()))return false;return true}
PAGES.atlas=()=>{main.innerHTML=`<div class="pg" style="max-width:1400px"><h1>Atlas preview</h1><p class="lede">The redesigned Atlas, built against the game’s real data: “Templates” become <b>Adventures</b>, with a filter sidebar and a storyboard page for each adventure. The player hubs shown are labelled sample data.</p><div class="atl" id="atl"></div></div>`;atlasRender()};
function atlasRender(){const el=$('#atl');if(!el)return;if(AT.sel){el.innerHTML=atlasDetail(AT.sel);bindAtlas();return}const rows=atlasRows().filter(matches),allMons=[...new Set(atlasRows().flatMap(r=>r.mons||[]))];
 const chip=(set,k,label,img)=>`<button class="${set.has(k)?'on':''}" data-f="${k}">${img?`<img src="${img}" alt="">`:''}${E(label)}</button>`;
 el.innerHTML=`<div class="ah"><b>🗺 THE ATLAS</b><div class="at"><button data-tab="adv" class="${AT.tab==='adv'?'on':''}">🧭 Adventures</button><button data-tab="hubs" class="${AT.tab==='hubs'?'on':''}">🏰 Player hubs</button></div><span class="sp"></span><input class="at-q" id="atq" placeholder="Search maps or makers…" value="${E(AT.q)}" style="background:#121a36;border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:8px 14px;color:#fff;min-width:200px"></div>
 <div class="ab"><aside class="af">
  <div><h5>GAME TYPE</h5><div class="ch" data-set="type">${A.ATLAS.types.map(t=>chip(AT.type,t[0],t[2]+' '+t[1])).join('')}</div></div>
  <div><h5>MADE BY</h5><div class="ch" data-set="auth">${A.ATLAS.authors.map(t=>chip(AT.auth,t[0],t[1])).join('')}</div></div>
  <div><h5>FEATURES</h5><div class="ch" data-set="feat">${A.ATLAS.features.map(t=>chip(AT.feat,t[0],t[1])).join('')}</div></div>
  <div><h5>LENGTH</h5><div class="ch" data-set="len">${A.ATLAS.length.map(t=>chip(AT.len,t[0],t[1])).join('')}</div></div>
  <div><h5>ENEMIES IN THE MAP</h5><div class="ch" data-set="mon">${allMons.map(m=>chip(AT.mon,m,monName(m),monThumb(m))).join('')||'<span style="color:#8a93b8;font-size:12px">No enemies listed</span>'}</div></div>
  <div><h5>SORT</h5><div class="ch" data-set="sort">${A.ATLAS.sorts.map(t=>`<button class="${AT.sort===t[0]?'on':''}" data-s="${t[0]}">${t[1]}</button>`).join('')}</div></div>
  <button class="btn2 gh" id="atclr" style="justify-content:center">Clear filters</button></aside>
 <div class="ac"><p style="margin:0 0 12px;color:#aab3d6">${rows.length} ${AT.tab==='adv'?'adventure':'hub'}${rows.length===1?'':'s'}${AT.tab==='hubs'?' · <i>sample data</i>':''}</p><div class="ag">${rows.map(r=>atlasCard(r)).join('')||'<p>No maps match those filters.</p>'}</div></div></div>`;bindAtlas()}
function monName(k){const n={quietling:'Quietling',briar:'Briar Sentinel',murmur:'Murmur',vowling:'Vowling',shardling:'Shardling',oathsmith:'Oathsmith',gilder:'Gilder',apprentice:'Idle Apprentice',fixedrule:'Fixed Rule',edict:'Edict',ledgerwarden:'Ledger Warden',hushwarden:'Hushwarden',unturning:'The Unturning',gildrunner:'Gilded Runner',mossback:'Mossback',mimic:'Mimic'};return n[k]||k}
const skulls=n=>'☠'.repeat(n)+'<span style="opacity:.25">'+'☠'.repeat(5-n)+'</span>';
function atlasCard(r){const img=r.isAdv?STORYSHOT(r.id==='adv-labyrinth'?'hero_lab':r.id==='ncm-towers'?'hero_towers':'hero_grove'):'';const auth=(A.ATLAS.authors.find(a=>a[0]===r.author)||[,''])[1];
 return `<button class="acd" data-id="${r.id}"><div class="im">${img?`<img src="${img}" alt="">`:`<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:42px">🏰</div>`}<div class="tg">${r.author==='official'?'<span class="tgx go">★ OFFICIAL</span>':r.author==='developer'?'<span class="tgx cy">DEVELOPER</span>':''}${(r.types||[]).map(t=>`<span class="tgx">${E(((A.ATLAS.types.find(x=>x[0]===t)||[])[1])||t).toUpperCase()}</span>`).join('')}${r.preview?'<span class="tgx cy">IN THE WORKSHOP</span>':''}</div></div>
 <div class="bd"><b>${E(r.title)}</b><p>${E(r.blurb||'A player-built hub.')}</p><div class="meta">${r.isAdv?`<span>${skulls(r.diff||0)}</span><span>👥 ${E(r.players)}</span><span>⏱ ${E((A.ATLAS.length.find(l=>l[0]===r.length)||[,''])[1])}</span>`:`<span>▶ ${r.plays}</span><span>♥ ${r.likes}</span><span>🏆 ${r.done}</span><span>by ${E(r.name)}</span>`}</div>
 ${(r.mons||[]).length?`<div class="mons" style="margin-top:4px">${r.mons.slice(0,8).map(m=>`<img src="${monThumb(m)}" title="${E(monName(m))}" alt="" style="width:28px;height:28px">`).join('')}${r.mons.length>8?`<span style="font-size:12px;color:#aab3d6;align-self:center">+${r.mons.length-8}</span>`:''}</div>`:''}<div style="font-size:11.5px;color:#8a93b8">${E(auth)}</div></div></button>`}
function atlasDetail(r){const hero=STORYSHOT(r.id==='adv-labyrinth'?'hero_lab':r.id==='ncm-towers'?'hero_towers':'hero_grove');const feats=(r.features||[]).map(f=>`<span class="pill">${E((A.ATLAS.features.find(x=>x[0]===f)||[,f])[1])}</span>`).join(' ');
 return `<div class="ac" style="max-height:none"><button class="btn2 gh" data-a="back" style="margin-bottom:12px">← All adventures</button>
 <div class="hero"><img src="${hero}" alt=""><div class="ov2"><span class="tgx go" style="align-self:flex-start">★ OFFICIAL ADVENTURE</span><h2>${E(r.title)}</h2><p style="margin:0;max-width:620px;color:#dfe6ff">${E(r.blurb)}</p>
  <div class="row"><button class="btn2" data-a="play">▶ ${r.existing?'Play':'Playtest in the workshop'}</button><span class="pill">${skulls(r.diff||0)}</span><span class="pill">👥 ${E(r.players)}</span><span class="pill">⏱ ${E((A.ATLAS.length.find(l=>l[0]===r.length)||[,''])[1])}</span></div></div></div>
 <div class="dt"><div>${(r.story||[]).length?`<h2 style="margin-top:0">STORYBOARD</h2><div class="sb">${r.story.map((s,i)=>`<div class="sbf"><img src="${STORYSHOT(s[2])}" alt=""><div><b>${i+1} · ${E(s[0]).toUpperCase()}</b>${E(s[1])}</div></div>`).join('')}</div>`:'<p class="lede">This adventure already exists in the game. In the new Atlas it gets the same layout as the others.</p>'}
  ${r.id==='adv-labyrinth'?`<h2>OBJECTIVES</h2><ol style="color:#dfe6ff;line-height:1.8;margin:0;padding-left:20px">${A.genLabyrinth(1,'quick').quest.steps.map(s=>`<li>${E(s.text)}</li>`).join('')}</ol>`:''}</div>
  <div class="side">${(r.enemies||[]).length?`<section><h5 style="margin:0 0 8px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8">ENEMIES · ${r.enemies.length}</h5><div class="mons">${r.enemies.map(m=>`<img src="${monThumb(m)}" title="${E(monName(m))}" alt="">`).join('')}</div></section>`:''}
   <section><h5 style="margin:0 0 8px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8">FEATURES</h5><div class="row" style="gap:5px">${feats}</div></section>
   ${(r.rewards||[]).length?`<section><h5 style="margin:0 0 8px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8">MEDALS &amp; REWARDS</h5>${r.rewards.map(x=>`<div style="font-size:13px;margin:3px 0">🏅 ${E(x)}</div>`).join('')}</section>`:''}
   ${r.id==='adv-labyrinth'?`<section><h5 style="margin:0 0 8px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8">MODIFIERS</h5><div style="font-size:13px">${A.MODS.map(m=>m[2]).join(' ')} · up to ×${A.MODS.reduce((a,m)=>a*m[4],1).toFixed(1)} rewards</div></section>
   <section><h5 style="margin:0 0 8px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8">SECRETS</h5><div style="font-size:13px">${r.secrets} secrets to find · 🔒 hidden until found</div></section>
   <section><h5 style="margin:0 0 8px;font:800 10.5px Inter;letter-spacing:.2em;color:#8a93b8">BEST TIMES</h5><div style="font-size:13px;color:#aab3d6">Times appear here once runs are recorded in the game.</div></section>`:''}</div></div></div>`}
function bindAtlas(){const el=$('#atl');el.onclick=e=>{const t=e.target.closest('[data-tab]');if(t){AT.tab=t.dataset.tab;AT.sel=null;atlasRender();return}const f=e.target.closest('[data-f]');if(f){const set={type:AT.type,auth:AT.auth,feat:AT.feat,len:AT.len,mon:AT.mon}[f.parentNode.dataset.set];set.has(f.dataset.f)?set.delete(f.dataset.f):set.add(f.dataset.f);atlasRender();return}
 const s=e.target.closest('[data-s]');if(s){AT.sort=s.dataset.s;atlasRender();return}if(e.target.id==='atclr'){for(const k of['type','auth','feat','len','mon'])AT[k].clear();AT.q='';atlasRender();return}
 const c=e.target.closest('.acd');if(c){const r=atlasRows().find(x=>x.id===c.dataset.id);if(r&&r.isAdv){AT.sel=r;atlasRender();main.scrollTop=0}return}const a=e.target.closest('[data-a]');if(a){if(a.dataset.a==='back'){AT.sel=null;atlasRender()}if(a.dataset.a==='play'){const id=AT.sel.id;if(id==='adv-labyrinth'){ST.kind='labyrinth'}else if(id==='adv-grove'){ST.kind='grove'}else{toast2('NCM Towers already runs in the game; there’s nothing to playtest here.');return}saveST();go('play')}}};
 const q=$('#atq');if(q)q.oninput=()=>{AT.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{const p=q.selectionStart;atlasRender();const q2=$('#atq');q2.focus();q2.setSelectionRange(p,p)},250)}}
function toast2(t){const d=document.getElementById('toast');if(d){d.textContent=t;d.classList.add('on');setTimeout(()=>d.classList.remove('on'),2600)}else alert(t)}
PAGES.groveplay=()=>{ST.kind='grove';start()};
/* open straight into Adventures with #adventures */
if(location.hash==='#adventures')setTimeout(()=>showAdv(true),300);
window.ADVW={showAdv,go,G,ST,start,step:(n,dt)=>{for(let i=0;i<n;i++){G.t+=dt||.05;G.time+=dt||.05;update(dt||.05)}},tap:k=>{TAP[k]=1},key:(k,v)=>{KEY[k]=v},closeModal,questEvent};
})();
