/* =====================================================================================================
   ✨ NOVA VFX · the Nova Orbit 117 effects library in the workshop. Its own section (✨ Nova VFX in the header):
   all 117 effects grouped by what a game needs them for, each one playable in any of the 12 palettes,
   with notes on where Neon Codex Massive uses it. Uses the same engine as the game (nova/nova-fx.js).
   ===================================================================================================== */
(()=>{
if(!window.NOVA_FX||!window.THREE)return;
const NV=NOVA_FX,USES=window.NOVA_USES||{},REP=window.NOVA_REPLACED||[];
const $=(s,r)=>(r||document).querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS=Object.keys(NV.CAT),NAMES=NV.catalog.map(c=>c.name),PALS=Object.keys(NV.palettes);
const PALCOL={Sun:'#ffaa19',Aurora:'#18edff',Rose:'#ff3784',Void:'#b054ff',Mint:'#23ffbb',Iris:'#6185ff',Solar:'#ffc849',Venom:'#a9ed1c',Blood:'#ff2b17',Dream:'#ff5fb7',Pearl:'#c9f4ff',Ember:'#ff6a2a'};
const ICON={'Shields & wards':'🛡','Heals, blessings & revives':'✚','Marks, curses & control':'☩','Melee trails & strikes':'⚔','Projectiles & beams':'➶','Impacts & detonations':'✸','Ground, quakes & falling sky':'⛰','Fire':'🔥','Frost & crystal':'❄','Lightning & storm':'⚡','Water & wind':'🌊','Nature & poison':'🌿','Gates, portals & teleports':'⛩','Summons & spirits':'👻','Ultimates & transformations':'✴','Boss auras & set pieces':'👑','Sky & ambience':'🌌','Machines, signals & sound':'⚙'};
const css=document.createElement('style');css.textContent=`
#nvw{--hdr:69px;--ac:#c79bff;--iv:#f4f0ff;--mu:#a9a3c4;--ln:rgba(200,160,255,.2);position:fixed;left:0;right:0;bottom:0;top:var(--hdr);z-index:21;display:grid;grid-template-columns:220px minmax(0,1fr);
 background:radial-gradient(1100px 600px at 75% -10%,rgba(97,133,255,.16),transparent 60%),#0a0916;color:var(--iv);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#nvw[hidden]{display:none}
#nvw .nav{border-right:1px solid var(--ln);overflow:auto;padding:12px 8px 20px;display:flex;flex-direction:column;gap:2px}
#nvw .bk{padding:4px 8px 12px}#nvw .bk small{letter-spacing:.14em;color:var(--mu);font-size:10px}#nvw .bk b{display:block;font-size:18px}#nvw .bk span{color:var(--mu);font-size:12px}
#nvw .nav button{all:unset;cursor:pointer;padding:6px 10px;border-radius:8px;font-size:13px;display:flex;justify-content:space-between;gap:6px}
#nvw .nav button:hover{background:rgba(255,255,255,.06)}#nvw .nav button.on{background:rgba(199,155,255,.18);color:#fff}
#nvw .nav button i{font-style:normal;color:var(--mu);font-size:11px}
#nvw .main{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0}
#nvw .top{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(260px,1fr);gap:14px;padding:14px 16px;border-bottom:1px solid var(--ln)}
#nvw .stage{position:relative;height:min(46vh,430px);border-radius:14px;overflow:hidden;background:#05040c;border:1px solid var(--ln)}
#nvw .stage canvas{display:block;width:100%!important;height:100%!important}
#nvw .stage .lbl{position:absolute;left:12px;top:10px;font-weight:600;font-size:15px;text-shadow:0 1px 4px #000}
#nvw .stage .hint{position:absolute;right:12px;bottom:8px;font-size:11px;color:var(--mu)}
#nvw .info{overflow:auto;max-height:min(46vh,430px)}
#nvw .info h2{margin:0 0 4px;font-size:20px}#nvw .info .tags{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 10px}
#nvw .tag{font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.07);color:var(--mu)}
#nvw .pals{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 10px}#nvw .pals button{all:unset;cursor:pointer;width:22px;height:22px;border-radius:50%;border:2px solid transparent;box-shadow:0 0 0 1px rgba(255,255,255,.15) inset}
#nvw .pals button.on{border-color:#fff}
#nvw .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0}#nvw .row label{font-size:12px;color:var(--mu)}
#nvw .info ul{margin:4px 0 0;padding-left:18px}#nvw .info li{margin:3px 0}
#nvw .use{color:#ffe7a8}#nvw .nouse{color:var(--mu);font-style:italic}
#nvw .grid{overflow:auto;padding:14px 16px 30px}
#nvw .grid h3{margin:4px 0 2px;font-size:16px}#nvw .grid p.d{margin:0 0 10px;color:var(--mu);font-size:13px;max-width:900px}
#nvw .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}
#nvw .card{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid transparent;position:relative}
#nvw .card:hover{background:rgba(255,255,255,.07)}#nvw .card.on{border-color:var(--ac);background:rgba(199,155,255,.12)}
#nvw .card .th{width:80px;height:80px;background-image:url(nova-sprite.jpg);background-size:${12*80}px ${10*80}px;border-radius:8px}
#nvw .card b{font-weight:500;font-size:12px;text-align:center}
#nvw .card .g{position:absolute;top:6px;right:6px;font-size:10px;padding:1px 6px;border-radius:99px;background:#ffcf5a;color:#1a1200;font-weight:700}
#nvw table{border-collapse:collapse;width:100%;max-width:1000px;font-size:13px;margin:6px 0 18px}#nvw td,#nvw th{border-bottom:1px solid var(--ln);padding:6px 8px;text-align:left;vertical-align:top}
#nvw th{color:var(--mu);font-weight:500}#nvw td a{color:var(--ac);cursor:pointer;text-decoration:underline}
#nvw .btn2{all:unset;cursor:pointer;padding:4px 10px;border-radius:8px;background:rgba(255,255,255,.08);font-size:12px}#nvw .btn2.on{background:rgba(199,155,255,.3)}
@media (max-width:760px){#nvw{grid-template-columns:1fr}#nvw .nav{flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid var(--ln)}#nvw .bk{display:none}#nvw .top{grid-template-columns:1fr}}
`;document.head.appendChild(css);
const sec=document.createElement('section');sec.id='nvw';sec.hidden=true;sec.setAttribute('aria-label','Nova VFX');
const navB=[['all','✨ All 117',117],['game','🎮 In the game',Object.keys(USES).length],...CATS.map(c=>['c:'+c,(ICON[c]||'•')+' '+c,NV.CAT[c].length])];
sec.innerHTML=`<nav class="nav" aria-label="Nova VFX"><div class="bk"><small>NOVA ORBIT 117</small><b>Nova VFX</b><span>117 animated 3D effects · 12 palettes · grouped for gameplay</span></div>
 ${navB.map(([k,t,n],i)=>`<button data-k="${E(k)}"${i?'':' class="on"'}>${E(t)}<i>${n}</i></button>`).join('')}</nav>
 <div class="main"><div class="top"><div class="stage" id="nvStage"><div class="lbl" id="nvLbl"></div><div class="hint">drag to orbit · scroll to zoom</div></div><div class="info" id="nvInfo"></div></div><div class="grid" id="nvGrid"></div></div>`;
document.body.appendChild(sec);
const hdr=$('header.top');const setH=()=>sec.style.setProperty('--hdr',(hdr?hdr.offsetHeight:69)+'px');addEventListener('resize',()=>{setH();fit()});
const btn=document.createElement('button');btn.className='btn';btn.id='nvBtn';btn.type='button';btn.textContent='✨ Nova VFX';
const after=$('#b5Btn')||$('#b4Btn')||$('#advBtn');if(after)after.after(btn);else(hdr||document.body).appendChild(btn);
const appEl=$('main.app');let OPEN=false,sel=NV.id('Iris Lock'),pal=null,speed=1,loopOn=true,cur=null,view='all';
/* ---------- stage ---------- */
let R=null,SC,CAM,CTL,root,raf=0,last=0;
function initStage(){if(R)return;const st=$('#nvStage');R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;st.prepend(R.domElement);
 SC=new THREE.Scene();SC.background=new THREE.Color(0x05040c);CAM=new THREE.PerspectiveCamera(42,1,.05,200);CAM.position.set(4.2,3.1,5.4);
 root=new THREE.Group();SC.add(root);NV.setRoot(root);NV.setCam(CAM);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(3.4,64),new THREE.MeshBasicMaterial({color:0x07060f}));fl.rotation.x=-Math.PI/2;fl.position.y=-.01;SC.add(fl);
 const gr=new THREE.PolarGridHelper(3.4,12,4,64,0x2a2550,0x2a2550);SC.add(gr);
 if(THREE.OrbitControls){CTL=new THREE.OrbitControls(CAM,R.domElement);CTL.target.set(0,1,0);CTL.enableDamping=true;CTL.update()}else CAM.lookAt(0,1,0);fit()}
function fit(){if(!R)return;const st=$('#nvStage'),w=st.clientWidth,h=st.clientHeight;R.setSize(w,h,false);CAM.aspect=w/Math.max(1,h);CAM.updateProjectionMatrix()}
function loop(t){if(!OPEN){raf=0;return}raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-(last||t))/1000);last=t;
 if(cur&&!cur.alive&&loopOn)play();NV.tick(dt*speed);if(CTL)CTL.update();R.render(SC,CAM)}
function play(){NV.clear();const B=NV.BOUNDS[sel]||{y0:-1,y1:1,r:2},s=2/Math.max(1.2,B.r,(B.y1-B.y0)*.75);
 cur=NV.play(sel,{pal:pal||undefined,s,ground:true,loop:loopOn,hold:false,life:loopOn?1e9:undefined});
 $('#nvLbl').textContent=NAMES[sel]+(pal?' · '+pal:'')}
/* ---------- info panel ---------- */
function info(){const n=NAMES[sel],c=NV.catalog[sel],cats=CATS.filter(k=>NV.CAT[k].includes(n)),u=USES[n],th=NV.palettes[c.palette]?c.palette:'';
 $('#nvInfo').innerHTML=`<h2>${E(n)}</h2><div class="tags">${cats.map(k=>`<span class="tag">${E((ICON[k]||'')+' '+k)}</span>`).join('')||'<span class="tag">uncategorised</span>'}${c.loop?'<span class="tag">loops</span>':'<span class="tag">one-shot</span>'}<span class="tag">${(c.duration||0).toFixed(1)} s</span></div>
 <div class="row"><label>Palette</label></div><div class="pals">${['',...PALS].map(p=>`<button title="${p||'Own colours'}" data-p="${p}" class="${(pal||'')===p?'on':''}" style="background:${p?PALCOL[p]:'conic-gradient(#ffaa19,#18edff,#b054ff,#ff3784,#ffaa19)'}"></button>`).join('')}</div>
 <div class="row"><label>Speed</label>${[.5,1,2].map(v=>`<button class="btn2${speed===v?' on':''}" data-s="${v}">${v}×</button>`).join('')}<button class="btn2${loopOn?' on':''}" data-l="1">⟲ loop</button><button class="btn2" data-r="1">▶ replay</button></div>
 <div style="margin-top:10px"><b>In Neon Codex Massive</b>${u?`<ul>${u.map(x=>`<li class="use">${E(x)}</li>`).join('')}</ul>`:'<div class="nouse">Not used in the game yet — free for new abilities, foes and set pieces.</div>'}</div>`}
$('#nvInfo')||0;
sec.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p&&p.closest('.pals')){pal=p.dataset.p||null;info();play();return}
 const s=e.target.closest('[data-s]');if(s){speed=+s.dataset.s;info();return}
 if(e.target.closest('[data-l]')){loopOn=!loopOn;info();play();return}
 if(e.target.closest('[data-r]')){play();return}
 const c=e.target.closest('[data-i]');if(c){pick(+c.dataset.i);return}
 const nb=e.target.closest('.nav button[data-k]');if(nb){view=nb.dataset.k;sec.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b===nb));grid()}});
function pick(i){sel=i;pal=null;info();play();sec.querySelectorAll('.card').forEach(c=>c.classList.toggle('on',+c.dataset.i===i))}
/* ---------- grid ---------- */
const DESC={'all':'Every effect in the library. A gold badge means the game already uses it; click any card to play it above.',
 'game':'Where the library is used in Neon Codex Massive. Effects were judged strictly: an existing effect was only replaced when it looked too plain to read (first table); everywhere else a Nova effect was added on top of what was there, or gave a moment that had no visual at all its own effect.'};
const card=i=>{const n=NAMES[i];return`<button class="card${i===sel?' on':''}" data-i="${i}" title="${E(n)}"><span class="th" style="background-position:-${(i%12)*80}px -${Math.floor(i/12)*80}px"></span><b>${E(n)}</b>${USES[n]?'<span class="g">IN GAME</span>':''}</button>`};
function grid(){const g=$('#nvGrid');let h='';
 if(view==='all'){h=`<h3>All 117 effects</h3><p class="d">${DESC.all}</p><div class="cards">${NAMES.map((n,i)=>card(i)).join('')}</div>`}
 else if(view==='game'){const link=n=>`<a data-i="${NV.id(n)}">${E(n)}</a>`;
  h=`<h3>In the game</h3><p class="d">${DESC.game}</p><h3>Replaced (too plain)</h3><table><tr><th>Where</th><th>Before</th><th>Now</th></tr>${REP.map(r=>`<tr><td>${E(r[0])}</td><td>${E(r[1])}</td><td>${r[2].split(/ \+ /).map(x=>{let nm=x.replace(/^two |^a small | \(.*$/g,'');if(!(NV.id(nm)>=0))nm=nm.replace(/s$/,'');return NV.id(nm)>=0?link(nm)+(x.match(/\(.*\)/)?' '+E(x.match(/\(.*\)/)[0]):''):E(x)}).join(' + ')}</td></tr>`).join('')}</table>
  <h3>Every use</h3><table><tr><th>Effect</th><th>Used for</th></tr>${Object.keys(USES).map(n=>`<tr><td>${link(n)}</td><td>${USES[n].map(E).join('<br>')}</td></tr>`).join('')}</table><div class="cards">${Object.keys(USES).map(n=>card(NV.id(n))).join('')}</div>`}
 else{const c=view.slice(2);h=`<h3>${E((ICON[c]||'')+' '+c)}</h3><p class="d">${NV.CAT[c].length} effects that fit this part of a game’s kit.</p><div class="cards">${NV.CAT[c].map(n=>card(NV.id(n))).join('')}</div>`}
 g.innerHTML=h;g.scrollTop=0}
function show(on){setH();OPEN=on;for(const[id,api]of[['#adv','ADVW'],['#b4','B4W']]){const s=$(id);if(on&&s&&!s.hidden){try{api==='ADVW'?ADVW.showAdv(false):B4W.show(false)}catch(e){}}}
 const b5=$('#b5');if(on&&b5&&!b5.hidden){const b=$('#b5Btn');if(b)b.click()}
 sec.hidden=!on;if(appEl)appEl.style.display=on?'none':(window.__advOn?'none':'');btn.classList.toggle('on',on);btn.textContent=on?'← Back':'✨ Nova VFX';
 if(on){initStage();fit();info();grid();play();if(!raf){last=0;raf=requestAnimationFrame(loop)}}else NV.clear()}
btn.onclick=()=>show(!OPEN);for(const id of['#advBtn','#b4Btn','#b5Btn']){const o=$(id);if(o)o.addEventListener('click',()=>{if(OPEN)show(false)},true)}
window.NVW={show,pick};
})();
