/* ---------- groups: how the reader lays the pages out ---------- */
const GROUPS=[{id:'b1',name:'Book I',sub:'The Neon Codex',ch:['ch1','ch2','ch3','ch4','ch5','ch6','ch7','i1']},{id:'b2',name:'Book II',sub:'The Rise of the Corinthians',ch:['ch8','ch9','ch10','ch11','ch12','ch13','ch14','i2']},
 {id:'b3',name:'Book III',sub:'Ethopraxia',ch:['ch15','ch16','ch17','ch18','ch19','ch20','ch21']},{id:'adv',name:'Adventures',sub:'The Labyrinth · The Grove',ch:['labyrinth','grove']}];
const LABEL={i1:['Interlude','Between the Books'],i2:['Interlude','Between the Books'],labyrinth:['Adventure','The Labyrinth'],grove:['Adventure','The Grove']};
let BY=new Map(PAGES.map(p=>[p[0],p]));
/* later books add their own pages and shelf */
function addPages(list,group,label){for(const p of list)if(!BY.has(p[0])){PAGES.push(p);BY.set(p[0],p)}if(group&&!GROUPS.some(g=>g.id===group.id))GROUPS.push(group);if(label)Object.assign(LABEL,label)}
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII'];
const D=()=>{const l=PROG._lore||(PROG._lore={});if(!l.p||typeof l.p!=='object')l.p={};if(!l.r||typeof l.r!=='object')l.r={};return l};
const has=id=>!!D().p[id];
const chName=c=>{if(LABEL[c])return LABEL[c];try{const C=CHI[c];if(C)return['Chapter '+ROM[C.n],C.title]}catch(e){}return[c,'']};
const pagesOf=c=>PAGES.filter(p=>p[1]===c);
const count=()=>{let n=0;for(const p of PAGES)if(has(p[0]))n++;return n};
/* which pages can be found here: a chapter's own pages, plus the interlude on either side of a book */
function poolFor(sid){const out=pagesOf(sid);if(sid==='ch7'||sid==='ch8')out.push(...pagesOf('i1'));if(sid==='ch14'||sid==='ch15')out.push(...pagesOf('i2'));return out.filter(p=>!has(p[0]))}
function grant(id,o){o=o||{};const p=BY.get(id);if(!p||has(id))return null;D().p[id]=Date.now();try{saveProg()}catch(e){}const n=count();
 if(!o.quiet){try{toast('📜 <b>Lore page found</b><br>'+E(p[2])+'<span class="sub">'+E(chName(p[1]).join(' · '))+' · '+n+'/'+PAGES.length+' · press L to read</span>','done')}catch(e){}try{sfx(990,.35,'sine',.045,-300);setTimeout(()=>sfx(1320,.3,'sine',.03,-200),120)}catch(e){}}
 pulse();return{id,title:p[2]}}
function grantSet(set){const p=pagesOf(set).find(q=>!has(q[0]));return p?grant(p[0]):null}
function pick(sid,boss){const pool=poolFor(sid);if(!pool.length)return null;if(boss){const b=pool.find(p=>/b$/.test(p[0])&&p[1]===sid);if(b)return b}const own=pool.filter(p=>!/b$/.test(p[0]));return(own.length?own:pool)[Math.floor(Math.random()*(own.length?own.length:pool.length))]}
/* ---------- drops: pages flutter out of fallen enemies; chests hold them too ---------- */
const DROPS=[];let pageGeo=null;
function dropPage(p,x,z){if(!RT||!RT.root)return;pageGeo=pageGeo||new THREE.PlaneGeometry(.55,.72);const g=new THREE.Group(),m=new THREE.Mesh(pageGeo,new THREE.MeshBasicMaterial({color:0xf1e8d0,side:THREE.DoubleSide}));g.add(m);
 const ln=new THREE.Mesh(new THREE.PlaneGeometry(.38,.04),new THREE.MeshBasicMaterial({color:0x8a6a3a,side:THREE.DoubleSide}));for(let i=0;i<4;i++){const q=ln.clone();q.position.set(0,.18-i*.12,.002);g.add(q)}
 try{g.add(HUB.prim.halo(0xffe6a0,2.2,0,0,0,.6))}catch(e){}g.traverse(o=>{o.userData.noPick=1;o.userData.noOutline=1});const y=RT.terr.H(x,z)+1.1;g.position.set(x,y,z);RT.root.add(g);DROPS.push({g,p,x,z,y,t:0,root:RT.root});
 try{sparks.emit(x,y,z,0xffe6a0,14,4,.22,.6,-2)}catch(e){}}
function tickDrops(dt){for(let i=DROPS.length-1;i>=0;i--){const d=DROPS[i];if(d.root!==RT.root){DROPS.splice(i,1);continue}d.t+=dt;d.g.position.y=d.y+Math.sin(d.t*2.4)*.15;d.g.rotation.y+=dt*1.6;
  const dx=P.x-d.x,dz=P.z-d.z,dd=Math.hypot(dx,dz);if(dd<3.2&&d.t>.5){const k=Math.min(1,dt*5);d.x+=dx*k;d.z+=dz*k;d.g.position.x=d.x;d.g.position.z=d.z}
  if(dd<1.3&&d.t>.4&&!P.dead){d.root.remove(d.g);DROPS.splice(i,1);grant(d.p[0])}}}
const chapterHere=()=>{try{return S&&typeof CHI!=='undefined'&&CHI[S.id]&&typeof playOn!=='undefined'&&playOn?S.id:null}catch(e){return null}};
{const ke=killEnemy;killEnemy=function(e){const was=!e||e.dead;const r=ke.apply(this,arguments);try{const sid=chapterHere();if(sid&&!was&&e.dead&&!(e.tag==='summon'||e.tag==='minion'||e.tag==='dummy')){
   const pending=new Set(DROPS.filter(d=>d.root===RT.root).map(d=>d.p[0]));const ok=p=>p&&!pending.has(p[0]);
   const ch=e.boss?1:(e.rar||e.el||e.affix)?.15:.045;if(Math.random()<ch){let p=pick(sid,!!e.boss);if(!ok(p)){const pool=poolFor(sid).filter(ok);p=pool[0]}if(ok(p))dropPage(p,e.x,e.z)}}}catch(x){console.warn('[lore]',x)}return r}}
let lastChests=-1,lastSid=null;
{const up=updatePlay;updatePlay=function(dt){const r=up.apply(this,arguments);try{if(!window.__pause){tickDrops(dt);const sid=chapterHere();if(sid&&PS){if(sid!==lastSid){lastSid=sid;lastChests=PS.chests|0}else if((PS.chests|0)>lastChests){lastChests=PS.chests|0;if(Math.random()<.4){const p=pick(sid,false);if(p&&!DROPS.some(d=>d.p[0]===p[0]))grant(p[0])}}}else lastSid=null}}catch(e){}return r}}
/* ---------- the reader ---------- */
(function css(){const s=document.createElement('style');s.textContent=`
#lorep.np.wide{width:min(1060px,97vw)}#lorep .nb{padding:12px 16px 16px}
.lo-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.lo-prog{flex:1;min-width:180px}.lo-prog .bar{height:8px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}.lo-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#ffc35a,#ffe6a0)}.lo-prog small{color:var(--mu);font-size:11.5px}
.lo-wrap{display:grid;grid-template-columns:minmax(250px,330px) 1fr;gap:14px;min-height:min(62vh,560px)}
.lo-list{overflow:auto;max-height:min(66vh,600px);padding-right:4px}.lo-ch{margin:0 0 10px}.lo-ch h5{margin:0 0 5px;font:700 11px var(--fs);letter-spacing:.18em;color:var(--go);display:flex;gap:8px}.lo-ch h5 small{margin-left:auto;color:var(--mu);letter-spacing:.05em;font-family:var(--f)}.lo-ch h6{margin:-3px 0 6px;font:600 12.5px var(--f);color:#fff}
.lo-pg{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 10px;margin:0 0 4px;border-radius:9px;border:1px solid transparent;background:rgba(255,255,255,.04);color:var(--tx);font:600 12.5px var(--f);cursor:pointer}.lo-pg:hover{border-color:rgba(255,201,74,.5)}.lo-pg.on{border-color:var(--go);background:rgba(255,201,74,.12)}.lo-pg.lock{color:var(--mu);cursor:default;font-style:italic}.lo-pg .nw{margin-left:auto;font:800 9.5px var(--f);letter-spacing:.1em;color:#10142b;background:var(--go);border-radius:5px;padding:1px 5px}.lo-pg .bs{color:#ff8a9a}
.lo-read{position:relative;border-radius:14px;padding:26px 28px 22px;background:linear-gradient(180deg,#f3ead2,#e6d9b6);color:#2a2014;box-shadow:inset 0 0 40px rgba(120,80,30,.25),0 8px 30px rgba(0,0,0,.4);overflow:auto;max-height:min(66vh,600px)}
.lo-read .k{font:700 10.5px var(--fs);letter-spacing:.24em;color:#8a5a2a}.lo-read h2{margin:6px 0 2px;font:700 25px var(--fs);letter-spacing:.04em;color:#2a1a0a}.lo-read .by{font:italic 13px Georgia,serif;color:#6a4a2a;margin-bottom:14px}#lorep .lo-read p{font:16px/1.7 Georgia,'Times New Roman',serif;margin:0 0 12px;white-space:pre-line;color:#2a2014}#lorep .lo-read h2{color:#2a1a0a}
.lo-read .orn{height:1px;background:linear-gradient(90deg,transparent,#a07a40,transparent);margin:10px 0 14px}.lo-read .nav{display:flex;gap:8px;margin-top:12px}.lo-read .nav button{border:1px solid #a07a40;background:rgba(160,122,64,.12);color:#4a3018;border-radius:8px;padding:5px 12px;font:700 12px var(--f);cursor:pointer}
.lo-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#6a4a2a;height:100%;font:15px/1.6 Georgia,serif}.lo-empty b{font:700 20px var(--fs);color:#2a1a0a;margin-bottom:6px}
@media (max-width:720px){.lo-wrap{grid-template-columns:1fr}.lo-list{max-height:34vh}.lo-read{max-height:none;padding:18px}}
#lorebtn.pulse{animation:lopulse 1.2s ease 3}@keyframes lopulse{50%{box-shadow:0 0 0 3px rgba(255,201,74,.6)}}
`;document.head.appendChild(s)})();
const U=NETUI;const PN=U.mk('lorep','📜 LORE PAGES',true);if(U.panels&&!U.panels.includes('lorep'))U.panels.push('lorep');
U.onClose=U.onClose||{};U.onClose.lorep=()=>{if(PN._paused){window.__pause=PN._prev;PN._paused=false}};
const ST={g:'b1',sel:null};
function open(id){if(id&&BY.has(id)){ST.sel=id;ST.g=(GROUPS.find(g=>g.ch.includes(BY.get(id)[1]))||GROUPS[0]).id}else if(!ST.sel){const last=Object.entries(D().p).sort((a,b)=>b[1]-a[1])[0];if(last){ST.sel=last[0];ST.g=(GROUPS.find(g=>g.ch.includes(BY.get(last[0])&&BY.get(last[0])[1]))||GROUPS[0]).id}}
 U.open('lorep');if(!PN._paused){PN._prev=!!window.__pause;window.__pause=true;PN._paused=true}try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}render()}
function close(){U.close('lorep')}
function toggle(){if(U.isOpen('lorep'))close();else open()}
function render(){const b=PN.querySelector('.nb'),n=count(),G=GROUPS.find(g=>g.id===ST.g)||GROUPS[0];
 const tabs=GROUPS.map(g=>{const all=g.ch.flatMap(pagesOf),got=all.filter(p=>has(p[0])).length;return`<button data-g="${g.id}" class="${g.id===ST.g?'on':''}">${g.name} · ${got}/${all.length}</button>`}).join('');
 const list=G.ch.map(c=>{const ps=pagesOf(c);if(!ps.length)return'';const[k,t]=chName(c),got=ps.filter(p=>has(p[0])).length;
  return`<div class="lo-ch"><h5>${E(k.toUpperCase())}<small>${got}/${ps.length}</small></h5><h6>${E(t)}</h6>${ps.map(p=>has(p[0])?`<button class="lo-pg ${ST.sel===p[0]?'on':''}" data-p="${p[0]}">${/b$/.test(p[0])?'<span class="bs">☠</span>':'📜'} ${E(p[2])}${D().r[p[0]]?'':'<span class="nw">NEW</span>'}</button>`:`<div class="lo-pg lock">❔ ${/^(labyrinth|grove)$/.test(c)?(c==='grove'?'Found in the Grove':'Found as a Codex fragment or in a chest'):/b$/.test(p[0])?'Dropped by the chapter’s boss':'Dropped by foes or found in chests'}</div>`).join('')}</div>`}).join('');
 let read='';const p=ST.sel&&has(ST.sel)?BY.get(ST.sel):null;
 if(p){D().r[p[0]]=1;const[k,t]=chName(p[1]),own=GROUPS.flatMap(g=>g.ch).flatMap(pagesOf).filter(q=>has(q[0])),i=own.findIndex(q=>q[0]===p[0]);
  read=`<div class="lo-read"><div class="k">${E((k+' · '+t).toUpperCase())}</div><h2>${E(p[2])}</h2><div class="by">${E(p[3])}</div><div class="orn"></div>${p[4].split('\n\n').map(x=>`<p>${E(x)}</p>`).join('')}<div class="nav">${i>0?`<button data-p="${own[i-1][0]}">← ${E(own[i-1][2])}</button>`:''}${i<own.length-1?`<button data-p="${own[i+1][0]}" style="margin-left:auto">${E(own[i+1][2])} →</button>`:''}</div></div>`}
 else read=`<div class="lo-read"><div class="lo-empty"><b>${n?'Choose a page':'No pages yet'}</b>${n?'Pick any page you have found on the left.':'Lore pages flutter out of fallen foes and turn up in chests across all three Books. Bosses always drop their own. In the Labyrinth, Codex fragments are pages too.'}</div></div>`;
 b.innerHTML=`<div class="lo-top"><div class="tabs2" style="margin:0">${tabs}</div><div class="lo-prog"><div class="bar"><i style="width:${(n/PAGES.length*100).toFixed(1)}%"></i></div><small>${n} of ${PAGES.length} pages found · ${E(G.sub)}</small></div></div><div class="lo-wrap"><div class="lo-list">${list}</div>${read}</div>`;
 try{saveProg()}catch(e){}}
PN.addEventListener('click',e=>{const g=e.target.closest('[data-g]');if(g){ST.g=g.dataset.g;const first=GROUPS.find(x=>x.id===ST.g).ch.flatMap(pagesOf).find(q=>has(q[0]));ST.sel=first?first[0]:null;render();return}const p=e.target.closest('[data-p]');if(p){ST.sel=p.dataset.p;render();const r=PN.querySelector('.lo-read');if(r)r.scrollTop=0}});
addEventListener('keydown',e=>{if(e.code!=='KeyL'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName))return;if(document.body.classList.contains('mm'))return;if(typeof MODE!=='undefined'&&MODE!=='play')return;e.preventDefault();toggle()});
/* a top-bar button next to the Codex */
function topBtn(){if(document.getElementById('lorebtn'))return;const j=document.getElementById('cdxbtn')||document.getElementById('jbtn');if(!j)return;const b=j.cloneNode(false);b.id='lorebtn';b.innerHTML='📜 Lore';b.title='Lore pages you have found (L)';b.setAttribute('aria-label','Open your lore pages (L)');b.onclick=()=>toggle();j.after(b)}
function pulse(){const b=document.getElementById('lorebtn');if(b){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}}
setInterval(topBtn,1500);setTimeout(topBtn,200);
return{PAGES,GROUPS,addPages,grant,grantSet,open,close,toggle,count,has,dropPage,pick,poolFor,total:()=>PAGES.length,drops:()=>DROPS.length};
