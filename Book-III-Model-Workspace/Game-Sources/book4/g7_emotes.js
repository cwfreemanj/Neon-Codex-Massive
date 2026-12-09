/* =====================================================================================================
   EMOTES · the Emote Wheel, for every champion in the game.
   Hold G (or tap 🙂 on phones; the key can be changed in 🎮 Controls) to open the wheel: eight slots around the cursor; release over one to play it.
   Moving, attacking, using an ability or getting hit cancels an emote. In Multiplayer the emote plays for everyone nearby
   (it travels with your normal animation sync: no extra traffic).
   Every champion owns the universal emotes (Wave, Bow, Cheer, Sit, Dance) plus Victory and Salute; the Book IV champions also
   have signature emotes. More are earned (chapter clears, levels, bosses) or bought from Quartermaster Brann for stars.
   ===================================================================================================== */
const CLP={
 emWave:{k:[[0,{}],[.15,{Rz:2.5,re:-.5,Rx:-.2,hy:.15}],[.3,{Rz:2.9,re:-.9,Rx:-.2,hy:.15}],[.45,{Rz:2.5,re:-.4,Rx:-.2,hy:.15}],[.6,{Rz:2.9,re:-.9,Rx:-.2,hy:.15}],[.75,{Rz:2.5,re:-.5,Rx:-.2,hy:.15}],[1,{}]]},
 emBow:{k:[[0,{}],[.3,{bx:.75,hx:.35,Rx:.25,Lx:-.9,le:-1.6,Rz:.1,h:-.08,rl:-.15}],[.75,{bx:.75,hx:.35,Rx:.25,Lx:-.9,le:-1.6,Rz:.1,h:-.08,rl:-.15}],[1,{}]]},
 emCheer:{k:[[0,{}],[.15,{Rz:2.8,Lz:2.8,re:-.2,le:-.2,h:.12,hx:-.35}],[.3,{Rz:2.6,Lz:2.6,h:-.05,rk:.4,lk:.4}],[.45,{Rz:2.9,Lz:2.9,h:.2,hx:-.4}],[.6,{Rz:2.6,Lz:2.6,h:-.05,rk:.4,lk:.4}],[.75,{Rz:2.9,Lz:2.9,h:.2,hx:-.4}],[1,{}]]},
 emSit:{k:[[0,{}],[.08,{h:-.82,rl:-1.45,ll:-1.45,rk:.25,lk:.25,Rx:-.5,Lx:-.5,re:-.4,le:-.4,bx:-.12,cx:.05}],[.95,{h:-.82,rl:-1.45,ll:-1.45,rk:.25,lk:.25,Rx:-.5,Lx:-.5,re:-.4,le:-.4,bx:-.12,cx:.05,hy:.2}],[1,{}]]},
 emDance:{k:[[0,{}],[.1,{by:.4,bz:.12,Rz:1.6,Lz:.4,re:-1.2,h:.04,rl:-.3}],[.2,{by:-.4,bz:-.12,Rz:.4,Lz:1.6,le:-1.2,h:-.04,ll:-.3}],[.3,{by:.4,bz:.12,Rz:2.4,Lz:2.4,h:.08}],[.4,{by:-.4,bz:-.12,Rz:.4,Lz:1.6,le:-1.2,ll:-.3}],[.5,{by:.4,bz:.12,Rz:1.6,Lz:.4,re:-1.2,rl:-.3}],[.6,{by:0,Rx:-1.4,Lx:-1.4,cx:.2,h:-.12,rk:.5,lk:.5}],[.7,{by:-.5,Rz:2.5,Lz:2.5,h:.1}],[.8,{by:.5,Rz:1.4,Lz:1.4,re:-1.4,le:-1.4}],[.9,{by:0,Rz:2.7,Lz:2.7,h:.12}],[1,{}]]},
 emVictory:{k:[[0,{}],[.2,{Rx:-2.9,re:-.15,cx:-.25,hx:-.35,Lz:.4,h:.06}],[.85,{Rx:-2.95,re:-.1,cx:-.25,hx:-.35,Lz:.4,h:.06}],[1,{}]]},
 emSalute:{k:[[0,{}],[.25,{Rx:-1.25,Rz:.95,re:-2.25,hx:-.05,cx:-.12}],[.85,{Rx:-1.25,Rz:.95,re:-2.25,hx:-.05,cx:-.12}],[1,{}]]},
 emLaugh:{k:[[0,{}],[.12,{cx:.25,hx:-.4,Lx:-.6,le:-1.6,Rx:-.4,re:-1.3}],[.24,{cx:-.05,hx:-.2}],[.36,{cx:.25,hx:-.45}],[.48,{cx:-.05,hx:-.2}],[.6,{cx:.3,hx:-.5,bx:.1}],[.72,{cx:-.05}],[.86,{cx:.25,hx:-.4}],[1,{}]]},
 emRoar:{k:[[0,{}],[.2,{h:-.22,cx:.35,hx:.25,Rz:.4,Lz:.4,rk:.5,lk:.5}],[.35,{h:-.12,cx:-.45,hx:-.7,Rz:1.3,Lz:1.3,Rx:-.3,Lx:-.3,re:-1,le:-1,rk:.3,lk:.3},'i'],[.85,{h:-.12,cx:-.45,hx:-.7,Rz:1.3,Lz:1.3,Rx:-.3,Lx:-.3,re:-1,le:-1,rk:.3,lk:.3}],[1,{}]]},
 emWrite:{k:[[0,{}],[.15,{Lx:-1.05,le:-1.5,Rx:-.95,re:-1.6,hx:.45,cx:.1}],[.3,{Lx:-1.05,le:-1.5,Rx:-1,re:-1.5,wz:.3,hx:.45}],[.45,{Lx:-1.05,le:-1.5,Rx:-.9,re:-1.7,wz:-.3,hx:.45}],[.6,{Lx:-1.05,le:-1.5,Rx:-1,re:-1.5,wz:.3,hx:.45}],[.75,{Lx:-1.05,le:-1.5,Rx:-.9,re:-1.7,wz:-.3,hx:.5,hy:.2}],[.9,{Lx:-1.05,le:-1.5,hx:.1,hy:.3}],[1,{}]]},
 emWingflex:{k:[[0,{}],[.25,{Rz:1.5,Lz:1.5,Rx:.35,Lx:.35,cx:-.35,hx:-.25,h:.04}],[.5,{Rz:1.1,Lz:1.1,Rx:.2,Lx:.2,cx:-.15}],[.7,{Rz:1.6,Lz:1.6,Rx:.4,Lx:.4,cx:-.4,hx:-.3,h:.05}],[1,{}]]},
 emReload:{k:[[0,{}],[.15,{Rx:-1.4,re:-.6,Lx:-1.2,le:-1.4,vx:0,hx:.2}],[.3,{Rx:-1.4,re:-.6,Lx:-1.3,le:-1.2,vx:1.2,hx:.2}],[.45,{Rx:-1.4,re:-.6,Lx:-1.1,le:-1.6,vx:2.4,hx:.2}],[.6,{Rx:-1.4,re:-.6,Lx:-1.3,le:-1.2,vx:3.6,hx:.2}],[.75,{Rx:-1.4,re:-.6,Lx:-1.1,le:-1.6,vx:4.8,hx:.2}],[.88,{Rx:-2.2,re:-.3,Lz:.3,hx:-.2}],[1,{}]]},
 emPoint:{k:[[0,{}],[.2,{Rx:-1.6,re:0,cy:-.2,hx:-.05}],[.85,{Rx:-1.6,re:0,cy:-.2}],[1,{}]]},
 emClap:{k:[[0,{}],[.12,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55,re:-.6,le:-.6}],[.24,{Rx:-1.2,Lx:-1.2,Rz:-.15,Lz:-.15,re:-.6,le:-.6}],[.36,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55,re:-.6,le:-.6}],[.48,{Rx:-1.2,Lx:-1.2,Rz:-.15,Lz:-.15,re:-.6,le:-.6}],[.6,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55}],[.72,{Rx:-1.2,Lx:-1.2,Rz:-.15,Lz:-.15}],[.86,{Rx:-1.2,Lx:-1.2,Rz:.55,Lz:.55}],[1,{}]]},
 emShrug:{k:[[0,{}],[.3,{Rz:.7,Lz:.7,re:-1.7,le:-1.7,Rx:-.3,Lx:-.3,h:.04,hx:.15,hy:.25}],[.75,{Rz:.7,Lz:.7,re:-1.7,le:-1.7,Rx:-.3,Lx:-.3,h:.04,hx:.15,hy:.25}],[1,{}]]},
 emFlex:{k:[[0,{}],[.25,{Rz:1.55,Lz:1.55,re:-2.3,le:-2.3,cx:-.25,h:-.04}],[.5,{Rz:1.4,Lz:1.4,re:-2.1,le:-2.1,cx:-.1,by:.3}],[.75,{Rz:1.55,Lz:1.55,re:-2.3,le:-2.3,cx:-.3,by:-.3}],[1,{}]]},
 emMeditate:{k:[[0,{}],[.1,{h:-.82,rl:-1.45,ll:-1.45,rk:.6,lk:.6,Rx:-1,Lx:-1,re:-1.9,le:-1.9,hx:.3,cx:.05}],[.95,{h:-.82,rl:-1.45,ll:-1.45,rk:.6,lk:.6,Rx:-1,Lx:-1,re:-1.9,le:-1.9,hx:.35,cx:.05}],[1,{}]]},
 emSpin:{k:[[0,{}],[.15,{Rz:1.5,Lz:1.5,by:1.6}],[.35,{Rz:1.6,Lz:1.6,by:3.2,h:.05}],[.55,{Rz:1.5,Lz:1.5,by:4.8}],[.75,{Rz:1.6,Lz:1.6,by:6.28,h:.05}],[1,{}]]}};
try{Object.assign(CL,CLP)}catch(e){}try{if(H.CL&&H.CL!==CL)Object.assign(H.CL,CLP)}catch(e){}
/* the catalogue: id, name, clip, seconds, icon, source ('d' default, 'e:<cond>' earned, 's:<price>' shop), who (champion or all), sparkle colour */
const EM=[
 ['wave','Wave','emWave',2.4,'👋','d'],['bow','Bow','emBow',2.2,'🙇','d'],['cheer','Cheer','emCheer',2.4,'🙌','d'],['sit','Sit','emSit',8,'🪑','d'],['dance','Dance','emDance',4.6,'💃','d'],
 ['victory','Victory','emVictory',2.6,'🏆','d'],['salute','Salute','emSalute',2.4,'🫡','d'],
 ['laugh','Laugh','emLaugh',2.6,'😂','e:ch1'],['meditate','Meditate','emMeditate',8,'🧘','e:lv10'],['roar','Battle Roar','emRoar',2.4,'🦁','e:b4boss'],
 ['point','Point','emPoint',2,'👉','s:120'],['clap','Applause','emClap',2.6,'👏','s:150'],['shrug','Shrug','emShrug',2,'🤷','s:150'],['flex','Flex','emFlex',2.6,'💪','s:200'],['spin','Twirl','emSpin',2.2,'🌀','s:250'],
 /* Book IV signature emotes (the champions' cosmetic animations from the concept kits) */
 ['aerin.victory','Victory Salute','emVictory',2.6,'🦅','d','aerin',0x5ad8ff],['aerin.wingflex','Wing Flex','emWingflex',2.8,'🪽','d','aerin',0x5ad8ff],['aerin.salute','Sky Salute','emSalute',2.4,'☁','e:ch22','aerin',0xc0ecff],['aerin.dance','Cloud Dance','emDance',4.6,'🌬','s:300','aerin',0xeef2f6],
 ['odalys.victory','Victory','emVictory',2.6,'🎈','d','odalys',0xffb347],['odalys.reload','Crank the Barrels','emReload',2.6,'⚙','d','odalys',0xffb347],['odalys.bow','Tip the Cap','emBow',2.2,'🎩','d','odalys',0xffb347],['odalys.laugh','Belly Laugh','emLaugh',2.6,'😆','e:ch23','odalys',0xff4fd8],['odalys.sit','Captain’s Rest','emSit',8,'⚓','s:300','odalys',0xffb347],
 ['tavi.victory','Victory','emVictory',2.6,'⛰','d','tavi',0x9dff7a],['tavi.roar','Highland Roar','emRoar',2.4,'🐉','d','tavi',0x9dff7a],['tavi.sit','Sit on the Ridge','emSit',8,'🌄','e:ch26','tavi',0x9dff7a],['tavi.dance','Stomp Dance','emDance',4.6,'🥁','s:300','tavi',0xc8a070],
 ['vellum.victory','Victory','emVictory',2.6,'📜','d','vellum',0xffe6a0],['vellum.write','Take a Note','emWrite',3,'✒','d','vellum',0xffe6a0],['vellum.bow','Archivist’s Bow','emBow',2.2,'📖','d','vellum',0xffe6a0],['vellum.cheer','Cheer','emCheer',2.4,'✨','e:ch27','vellum',0xffe6a0],['vellum.dance','Archive Waltz','emDance',4.6,'🎼','s:300','vellum',0xffe6a0]];
const EMI={};for(const r of EM)EMI[r[0]]={id:r[0],n:r[1],clip:r[2],d:r[3],icon:r[4],src:r[5],who:r[6]||'all',col:r[7]||0xffe6a0};
const EDATA=()=>{const a=PROG._emo||(PROG._emo={});a.own=a.own||{};a.eq=a.eq||{};a.seen=a.seen||{};return a};
const cleared=id=>!!((PROG[id]&&PROG[id].done)||(PROG._cleared&&PROG._cleared[id]));
const b4bossDone=()=>B4IDS.some(cleared);
function earned(cond){if(cond==='lv10')try{return lvOf()>=10}catch(e){return false}if(cond==='b4boss')return b4bossDone();return cleared(cond)}
function owns(m){if(m.src==='d')return true;if(m.src.startsWith('e:'))return earned(m.src.slice(2))||!!EDATA().own[m.id];return!!EDATA().own[m.id]}
const forHero=k=>EM.map(r=>EMI[r[0]]).filter(m=>m.who==='all'||m.who===k);
function wheelOf(k){const D=EDATA();let eq=(D.eq[k]||[]).filter(id=>EMI[id]&&owns(EMI[id])&&(EMI[id].who==='all'||EMI[id].who===k));if(!eq.length){const L=forHero(k).filter(owns);const sig=L.filter(m=>m.who===k),uni=L.filter(m=>m.who==='all');eq=sig.concat(uni).slice(0,8).map(m=>m.id)}return eq.slice(0,8)}
/* playing an emote */
let EMOT=null;
function playEmote(id,quiet){const m=EMI[id];if(!m||!playOn||P.dead||transition||P.dash||P.leap||P.roll>0)return false;if(!owns(m))return false;if(P.act&&!P.act.emote)return false;if(P.act)endAct();
 beginAct({clip:m.clip,d0:m.d,ev:[],mv:0,noAs:1,aim:false,cancel:1},false);P.act.emote=1;P.act.emId=id;EMOT={id,t:0,col:m.col};
 try{sparks.ring(P.x,P.y+.2,P.z,m.col,14,3,.2,.4);if(!quiet)tone(660,.15,'sine',.03,200)}catch(e){}return true}
const stopEmote=()=>{if(P.act&&P.act.emote){try{endAct()}catch(e){}}EMOT=null};
{const _mi=moveInput;moveInput=function(cb){if(P.act&&P.act.emote)return _mi.call(this,(a,b,m)=>{if(m&&(a||b))stopEmote();cb(a,b,m)});return _mi.apply(this,arguments)}}
{const _sa=startAttack;startAttack=function(){if(P.act&&P.act.emote)stopEmote();return _sa.apply(this,arguments)}}
{const _ua=useAbility;useAbility=function(i){if(P.act&&P.act.emote)stopEmote();return _ua.apply(this,arguments)}}
{const _hp=hurtPlayer;hurtPlayer=function(){const r=_hp.apply(this,arguments);if(r&&P.act&&P.act.emote)stopEmote();return r}}
onTick(dt=>{if(!EMOT)return;if(!P.act||!P.act.emote){EMOT=null;return}EMOT.t+=dt;if(Math.random()<dt*6)try{sparks.emit(P.x+rr(-.6,.6),P.y+1.8+rr(0,.6),P.z+rr(-.6,.6),EMOT.col,1,1,.2,.5,1)}catch(e){}
 if(heroG&&iam('aerin')&&/wingflex|victory/.test(EMOT.id)){const p=heroG.userData.parts||{};if(p.wings)for(const w of p.wings)try{w.userData.spread(1)}catch(e){}}
 if(heroG&&iam('odalys')&&EMOT.id==='odalys.reload'){const p=heroG.userData.parts||{};if(p.barrel)p.barrel.rotation.z+=dt*20}});
/* ---------- the wheel ---------- */
(function(){const s=document.createElement('style');s.textContent=`
#b4wheel{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:radial-gradient(circle,#0008 0,#0000 60%);user-select:none;-webkit-user-select:none}
#b4wheel.on{display:flex}#b4wheel .wr{position:relative;width:340px;height:340px;border-radius:50%;background:#0c1428dd;border:1px solid #5ad8ff66;box-shadow:0 0 40px #5ad8ff33 inset}
#b4wheel .sl{position:absolute;width:86px;height:86px;margin:-43px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#eef2f6;font:600 11px system-ui;text-align:center;background:#ffffff0d;border:1px solid #ffffff22;cursor:pointer;transition:transform .08s,background .08s}
#b4wheel .sl b{font-size:28px;line-height:32px}#b4wheel .sl.hi{background:#5ad8ff44;border-color:#5ad8ff;transform:scale(1.12)}#b4wheel .sl.em{opacity:.35}
#b4wheel .ct{position:absolute;left:50%;top:50%;width:120px;margin-left:-60px;margin-top:-30px;text-align:center;color:#ffe6a0;font:700 12px system-ui}#b4wheel .ct small{display:block;color:#9ab;font-weight:500;margin-top:3px}
#b4wheel .ct button{margin-top:6px;pointer-events:auto;background:#ffc35a22;border:1px solid #ffc35a88;color:#ffe6a0;border-radius:8px;padding:4px 8px;font:600 11px system-ui;cursor:pointer}
#b4emo{position:fixed;right:12px;top:calc(50% - 120px);z-index:40;width:46px;height:46px;border-radius:50%;display:none;align-items:center;justify-content:center;font-size:24px;background:#0c1428cc;border:1px solid #5ad8ff88;color:#fff}
html.mob body.mob-play #b4emo{display:flex}
#b4emp{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;background:#000a}#b4emp.on{display:flex}
#b4emp .bx{width:min(720px,94vw);max-height:86vh;overflow:auto;background:#0c1428;border:1px solid #5ad8ff55;border-radius:14px;padding:14px 16px;color:#eef2f6;font:13px system-ui}
#b4emp h3{margin:0 0 4px;color:#ffe6a0}#b4emp .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px}
#b4emp .it{border:1px solid #ffffff22;border-radius:10px;padding:8px;background:#ffffff08;cursor:pointer}#b4emp .it.eq{border-color:#5ad8ff;background:#5ad8ff1a}#b4emp .it.lk{opacity:.6}
#b4emp .it b{font-size:22px;margin-right:6px}#b4emp .it .s{display:block;font-size:11px;color:#9ab;margin-top:4px}#b4emp .it button{margin-top:6px;background:#ffc35a22;border:1px solid #ffc35a88;color:#ffe6a0;border-radius:8px;padding:3px 8px;font:600 11px system-ui;cursor:pointer}
#b4emp .x{float:right;background:none;border:0;color:#fff;font-size:22px;cursor:pointer}`;document.head.appendChild(s)})();
const WEL=document.createElement('div');WEL.id='b4wheel';WEL.innerHTML='<div class="wr"></div>';document.body.appendChild(WEL);
const BTN=document.createElement('div');BTN.id='b4emo';BTN.textContent='🙂';BTN.title='Emotes';document.body.appendChild(BTN);
const PAN=document.createElement('div');PAN.id='b4emp';PAN.innerHTML='<div class="bx"></div>';document.body.appendChild(PAN);
let WON=false,WSEL=-1,WLIST=[],WTOUCH=false;
function wheelOpen(touch){if(!playOn||P.dead||transition)return;WTOUCH=!!touch;WLIST=wheelOf(Hero.key);WSEL=-1;WX=0;WY=0;const wr=WEL.querySelector('.wr');const N=8;let h='';for(let i=0;i<N;i++){const a=i/N*TAU-PI/2,x=170+Math.cos(a)*120,y=170+Math.sin(a)*120,m=EMI[WLIST[i]];h+=`<div class="sl ${m?'':'em'}" data-i="${i}" style="left:${x}px;top:${y}px">${m?`<b>${m.icon}</b>${E(m.n)}`:'<b>·</b>empty'}</div>`}
 h+=`<div class="ct">EMOTES<small>${WTOUCH?'Tap one':'Release '+(window.NCM_BIND?NCM_BIND.label('emote'):'G')+' over one'}</small><button id="b4emc">⚙ Collection</button></div>`;wr.innerHTML=h;WEL.classList.add('on');WON=true;
 wr.querySelectorAll('.sl').forEach(el=>{el.onpointerenter=()=>hi(+el.dataset.i);el.onclick=()=>{hi(+el.dataset.i);wheelClose(true)}});$('b4emc').onclick=e=>{e.stopPropagation();wheelClose(false);openColl()};
 WEL.onclick=e=>{if(e.target===WEL)wheelClose(false)}}
function hi(i){WSEL=i;WEL.querySelectorAll('.sl').forEach(el=>el.classList.toggle('hi',+el.dataset.i===i))}
function wheelClose(play){if(!WON)return;WON=false;WEL.classList.remove('on');if(play&&WSEL>=0&&WLIST[WSEL])playEmote(WLIST[WSEL])}
/* Pick a slot by direction from the centre. With the mouse locked to the camera (aim mode) the pointer never moves, so the
   wheel keeps its own cursor from the mouse's movement and holds the camera still while it is open. Controllers aim
   it with a stick (NCM_BIND). Every camera and control mode selects the same way. */
let WX=0,WY=0;
function wheelAim(dx,dy){if(!WON)return;if(Math.hypot(dx,dy)<40)return hi(-1);let a=Math.atan2(dy,dx)+PI/2;if(a<0)a+=TAU;hi(Math.round(a/(TAU/8))%8)}
addEventListener('mousemove',e=>{if(!WON||WTOUCH)return;
 if(document.pointerLockElement){e.stopImmediatePropagation();WX+=e.movementX||0;WY+=e.movementY||0;const r=Math.hypot(WX,WY);if(r>150){WX*=150/r;WY*=150/r}wheelAim(WX,WY)}
 else wheelAim(e.clientX-innerWidth/2,e.clientY-innerHeight/2)},true);
window.NCM_WHEEL={on:()=>WON,aim:(x,y)=>{if(!WON)return;if(Math.hypot(x,y)<.45)return;wheelAim(x*100,y*100)}};
const typing=()=>{const a=document.activeElement;return a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable)};
addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||typing())return;if(typeof MODE!=='undefined'&&MODE!=='play')return;if(!playOn)return;e.preventDefault();e.stopPropagation();wheelOpen(false)},true);
addEventListener('keyup',e=>{if(e.code!=='KeyG')return;if(WON&&!WTOUCH){e.preventDefault();wheelClose(true)}},true);
BTN.addEventListener('click',e=>{e.stopPropagation();WON?wheelClose(false):wheelOpen(true)});
/* ---------- the collection (and Brann's shop) ---------- */
function openColl(shop){const k=Hero.key,D=EDATA(),eq=wheelOf(k),L=forHero(k),stars=PROG._stars||0;const bx=PAN.querySelector('.bx');
 const srcT=m=>m.src==='d'?'Default':m.src.startsWith('e:')?('Earned · '+({ch1:'clear Chapter I',lv10:'reach level 10',b4boss:'clear any Book IV chapter'}[m.src.slice(2)]||('clear Book IV · Chapter '+(CHI[m.src.slice(2)]?ROMAN[CHI[m.src.slice(2)].n]:m.src.slice(2))))):('Shop · ✦ '+m.src.slice(2));
 bx.innerHTML=`<button class="x" id="b4emx">×</button><h3>${shop?'Quartermaster Brann’s Emotes':'Emote Collection'} · ${E((KITS[k]&&KITS[k].name)||k)}</h3><div style="color:#9ab">Click an owned emote to put it on (or take it off) your wheel (8 slots). ✦ ${stars} stars. Hold <b>${window.NCM_BIND?NCM_BIND.label('emote'):'G'}</b> in play to use the wheel${typeof NET!=='undefined'?'; in Multiplayer everyone nearby sees it':''}.</div><div class="gr">${L.map(m=>{const o=owns(m),on=eq.includes(m.id),price=m.src.startsWith('s:')?+m.src.slice(2):0;return`<div class="it ${on?'eq':''} ${o?'':'lk'}" data-id="${m.id}"><b>${m.icon}</b>${E(m.n)}${m.who!=='all'?' <small style="color:#ffe6a0">signature</small>':''}<span class="s">${o?(on?'On your wheel':'Owned'):srcT(m)}</span>${!o&&price?`<button data-buy="${m.id}" ${stars<price?'disabled':''}>Buy ✦ ${price}</button>`:''}</div>`}).join('')}</div>`;
 PAN.classList.add('on');$('b4emx').onclick=()=>PAN.classList.remove('on');PAN.onclick=e=>{if(e.target===PAN)PAN.classList.remove('on')};
 bx.querySelectorAll('[data-buy]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const m=EMI[b.dataset.buy],price=+m.src.slice(2);if((PROG._stars||0)<price)return;PROG._stars-=price;D.own[m.id]=1;try{saveProg();toast('Bought <b>'+E(m.n)+'</b>. It is on your collection: add it to your wheel.','good');updateHud&&updateHud()}catch(e){}openColl(shop)});
 bx.querySelectorAll('.it').forEach(el=>el.onclick=()=>{const m=EMI[el.dataset.id];if(!owns(m))return;let w=wheelOf(k).slice();if(w.includes(m.id))w=w.filter(x=>x!==m.id);else{if(w.length>=8){try{toast('Your wheel is full (8). Take one off first.','bad')}catch(e){}return}w.push(m.id)}D.eq[k]=w;try{saveProg()}catch(e){}openColl(shop)})}
const EMO={openShop:()=>openColl(true),open:openColl,play:playEmote,list:EM.map(r=>r[0]),stop:stopEmote,wheelOf};
try{window.NCM_EMOTES=EMO}catch(e){}
/* new emotes announce themselves once */
onTick(dt=>{EMO._t=(EMO._t||0)-dt;if(EMO._t>0)return;EMO._t=3;try{const D=EDATA();for(const m of Object.values(EMI)){if(!m.src.startsWith('e:')||D.seen[m.id])continue;if(m.who!=='all'&&m.who!==Hero.key)continue;if(earned(m.src.slice(2))){D.seen[m.id]=1;toast('🎉 New emote unlocked: <b>'+m.icon+' '+E(m.n)+'</b> (hold T)','good');saveProg()}}}catch(e){}});
