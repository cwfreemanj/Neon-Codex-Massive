/* ============ NEON CODEX MASSIVE · CONTROLS ============
   Rebindable controls for keyboard and controller, with a 🎮 Controls menu (top bar).
   How it works: every game system listens for its own original key codes. A tiny listener at the very top of the page
   hands real key presses to NCM_BIND.route first; when you've moved an action to another key, route swallows the
   physical press and re-sends it as the action's original code, so every system (abilities, menus, chat, emotes)
   follows your binding without being rewritten. Keys an action has moved away from are released for other uses.
   Controllers: standard-layout gamepads are polled every frame. Buttons fire the same original codes; the left stick
   walks (W/A/S/D), the right stick turns the camera, and Attack presses the attack like the left mouse button.
   Bindings are saved on this device (localStorage ncm_binds_v1). */
window.NCM_BIND=(()=>{
const LS='ncm_binds_v1';
/* id, label, group, original code, default controller button (standard mapping), keyboard rebindable */
const A=[
 ['fwd','Move forward','Movement','KeyW',null,1],['back','Move back','Movement','KeyS',null,1],['left','Move left','Movement','KeyA',null,1],['right','Move right','Movement','KeyD',null,1],
 ['jump','Jump','Movement','Space',0,1],['sprint','Sprint (hold)','Movement','ShiftLeft',10,1],['roll','Roll','Movement','KeyR',1,1],['block','Block · parry (hold)','Movement','KeyB',6,1],
 ['attack','Attack (the left mouse button always works too)','Combat','@atk',7,1],
 ['ab1','Ability 1','Combat','Digit1',2,1],['ab2','Ability 2','Combat','Digit2',3,1],['ab3','Ability 3','Combat','Digit3',4,1],['ab4','Ability 4','Combat','Digit4',5,1],
 ['ab5','Ability 5 · Interact · Talk','Combat','KeyE',12,1],['ab6','Ability 6','Combat','KeyF',15,1],['ab7','Ability 7 · Labyrinth potion','Combat','KeyQ',13,1],
 ['cam','Classic camera on/off','Camera','KeyV',11,1],['aim','Aim mode on/off','Camera','KeyX',null,1],
 ['emote','Emote wheel (hold)','Menus','KeyG',14,1],['journal','Journal','Menus','KeyJ',8,1],['lore','Lore pages','Menus','KeyL',null,1],['codex','Codex','Menus','KeyK',null,1],
 ['stats','Champion stats','Menus','KeyC',null,1],['hero','Champion select','Menus','KeyH',null,1],
 ['chat','Chat (Multiplayer)','Menus','Enter',null,1],['profile','Profile (Multiplayer)','Menus','KeyI',null,1],['social','Friends & party (Multiplayer)','Menus','KeyP',null,1],
 ['rdyY','Ready check: yes','Menus','KeyY',null,1],['rdyN','Ready check: no','Menus','KeyN',null,1],['map','Labyrinth map','Menus','KeyU',null,1],['mute','Sound on/off','Menus','KeyM',null,1],
 ['pause','Pause · back · close','Menus','Escape',9,0]];
const AI=Object.fromEntries(A.map(a=>[a[0],a]));
const defK=()=>Object.fromEntries(A.map(a=>[a[0],a[0]==='attack'?null:a[3]]));
const defP=()=>Object.fromEntries(A.map(a=>[a[0],a[4]]));
let S={k:defK(),p:defP(),inv:false,sens:1};
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j){Object.assign(S.k,j.k||{});Object.assign(S.p,j.p||{});S.inv=!!j.inv;S.sens=+j.sens||1}}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};

/* ---------- names ---------- */
const KN={Space:'␣',Enter:'Enter',Escape:'Esc',ShiftLeft:'⇧ Shift',ShiftRight:'R ⇧',ControlLeft:'Ctrl',ControlRight:'R Ctrl',AltLeft:'Alt',AltRight:'R Alt',Tab:'Tab',CapsLock:'Caps',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backspace:'⌫',Delete:'Del',Insert:'Ins',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn'};
const keyName=c=>!c?'—':KN[c]||(c.startsWith('Key')?c.slice(3):c.startsWith('Digit')?c.slice(5):c.startsWith('Numpad')?'Num '+c.slice(6):c);
const keyOf=c=>c==='Space'?' ':c.startsWith('Key')?c.slice(3).toLowerCase():c.startsWith('Digit')?c.slice(5):c.startsWith('Shift')?'Shift':c;
const PN=['A (bottom)','B (right)','X (left)','Y (top)','LB','RB','LT','RT','View · Back','Menu · Start','L-stick press','R-stick press','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','Home'];
const padName=b=>b==null?'—':(PN[b]||'Button '+b);
const PS=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→','Home'];
function label(id){const k=S.k[id];if(id==='attack')return k?'LMB / '+keyName(k):'LMB';return keyName(k)}

/* ---------- keyboard routing ---------- */
let MAP=new Map(),BLOCK=new Set(),ACTIVE=false;
function rebuild(){MAP=new Map();BLOCK=new Set();ACTIVE=false;
 for(const a of A){const[id,,,nat,,rb]=a;if(!rb)continue;const k=S.k[id];if(id==='attack'){if(k){MAP.set(k,'@atk');ACTIVE=true}continue}
  if(k!==nat){ACTIVE=true;BLOCK.add(nat);if(k)MAP.set(k,nat)}}
 for(const k of MAP.keys())BLOCK.delete(k);
 for(const a of A)if(S.k[a[0]]===a[3])BLOCK.delete(a[3]);
 labels()}
const typing=t=>!!t&&(/INPUT|TEXTAREA|SELECT/.test(t.tagName||'')||t.isContentEditable);
const inPlay=()=>typeof MODE==='undefined'||MODE==='play';
function fire(type,code,rep){const ev=new KeyboardEvent(type,{code,key:keyOf(code),repeat:!!rep,bubbles:true,cancelable:true});ev.__ncm=1;(document.body||document.documentElement).dispatchEvent(ev)}
let atkHeld=false;
function atkDown(){if(atkHeld)return;atkHeld=true;try{const cv=document.getElementById('c');cv&&cv.dispatchEvent(new MouseEvent('mousedown',{button:0,buttons:1,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}))}catch(e){}}
function atkUp(){if(!atkHeld)return;atkHeld=false;try{dispatchEvent(new MouseEvent('mouseup',{button:0,buttons:0,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}))}catch(e){}}
let CAP=null;   // {kind:'k'|'p', id}
function route(e){
 if(e.__ncm||!e.isTrusted)return;   // our own re-sent keys and the phone controls' keys pass straight through
 if(PANEL&&PANEL.classList.contains('on')){e.stopImmediatePropagation();e.preventDefault();if(e.type!=='keydown'||e.repeat)return;
  if(CAP&&CAP.kind==='k'){if(e.code==='Escape'){CAP=null;render();return}if(e.code==='Backspace'||e.code==='Delete'){setKey(CAP.id,null);CAP=null;render();return}setKey(CAP.id,e.code);CAP=null;render();return}
  if(e.code==='Escape')close();return}
 if(!ACTIVE||typing(e.target)||!inPlay())return;
 const to=MAP.get(e.code);
 /* a key an action moved away from goes quiet during play; menus and dialogues (which pause the game) still get it */
 if(to===undefined){if(BLOCK.has(e.code)&&typeof playOn!=='undefined'&&playOn&&!window.__pause){e.stopImmediatePropagation();e.preventDefault()}return}
 e.stopImmediatePropagation();e.preventDefault();
 if(to==='@atk'){e.type==='keydown'?(!e.repeat&&atkDown()):atkUp();return}
 fire(e.type,to,e.repeat)}
function setKey(id,code){const a=AI[id];if(!a||!a[5])return;if(code==='Escape')return;
 if(code){for(const b of A){if(b[0]!==id&&S.k[b[0]]===code){S.k[b[0]]=S.k[id]&&S.k[id]!=='Escape'?S.k[id]:null}}}
 S.k[id]=code;save();rebuild()}
function setPad(id,b){if(b!=null)for(const x of A)if(x[0]!==id&&S.p[x[0]]===b)S.p[x[0]]=S.p[id];S.p[id]=b;save()}

/* ---------- hotbar and hint labels follow your bindings ---------- */
function labels(){try{if(typeof ABLBL!=='undefined')['ab1','ab2','ab3','ab4','ab5','ab6','ab7'].forEach((id,i)=>{ABLBL[i]=keyName(S.k[id])})}catch(e){}patchBar()}
function patchBar(){try{const el=document.getElementById('abil');if(!el)return;const set=(sel,t)=>{const k=el.querySelector(sel);if(k)k.textContent=t};
 set('[data-k=atk] kbd',label('attack'));set('[data-k=roll] kbd',keyName(S.k.roll));set('[data-k=blk] kbd',keyName(S.k.block));
 el.querySelectorAll('[data-i]').forEach(d=>{const i=+d.dataset.i,k=d.querySelector('kbd');if(k)k.textContent=keyName(S.k['ab'+(i+1)])});
 const last=[...el.querySelectorAll('.ab')].pop();if(last&&!last.dataset.k&&!last.dataset.i){const k=last.querySelector('kbd');if(k)k.textContent=keyName(S.k.jump)}}catch(e){}}
try{if(typeof buildHotbar==='function'){const _bh=buildHotbar;buildHotbar=function(){const r=_bh.apply(this,arguments);patchBar();return r}}}catch(e){}

/* ---------- controller ---------- */
const PAD={prev:[],stick:{fwd:0,back:0,left:0,right:0},last:0,on:false};
const padDown=(gp,b)=>{const x=gp.buttons[b];return!!x&&(x.pressed||x.value>.5)};
function press(id,down){const a=AI[id];if(!a)return;const nat=a[3];
 if(PANEL&&PANEL.classList.contains('on'))return;
 if(nat==='@atk'){down?atkDown():atkUp();return}
 if(typing(document.activeElement))return;
 fire(down?'keydown':'keyup',nat,false)}
function padLoop(t){requestAnimationFrame(padLoop);let gp=null;try{const gs=navigator.getGamepads?navigator.getGamepads():[];for(const g of gs)if(g&&g.connected&&g.buttons&&g.buttons.length){gp=g;break}}catch(e){}
 const dt=Math.min(.05,PAD.last?(t-PAD.last)/1000:0);PAD.last=t;
 if(!gp){if(PAD.on){PAD.on=false;for(const k in PAD.stick)if(PAD.stick[k]){PAD.stick[k]=0;press(k,false)}for(const a of A)if(S.p[a[0]]!=null&&PAD.prev[S.p[a[0]]])press(a[0],false);PAD.prev=[]}return}
 if(!PAD.on){PAD.on=true;try{toast('🎮 Controller connected. Open <b>🎮 Controls</b> to change its buttons.','good')}catch(e){}}
 const now=gp.buttons.map((_,i)=>padDown(gp,i));
 if(CAP&&CAP.kind==='p'){for(let i=0;i<now.length;i++)if(now[i]&&!PAD.prev[i]){setPad(CAP.id,i);CAP=null;render();break}PAD.prev=now;return}
 if(PANEL&&PANEL.classList.contains('on')){if(now[1]&&!PAD.prev[1])close();PAD.prev=now;return}
 for(const a of A){const b=S.p[a[0]];if(b==null)continue;if(now[b]&&!PAD.prev[b])press(a[0],true);else if(!now[b]&&PAD.prev[b])press(a[0],false)}
 PAD.prev=now;
 /* left stick walks (sends the move keys' original codes), right stick turns the camera */
 const ax=gp.axes||[],dz=.35,lx=ax[0]||0,ly=ax[1]||0;
 /* with the emote wheel open, either stick picks a slot instead of walking or turning the camera */
 if(window.NCM_WHEEL&&NCM_WHEEL.on()){const rx=ax[2]||0,ry=ax[3]||0;if(Math.hypot(rx,ry)>.45)NCM_WHEEL.aim(rx,ry);else NCM_WHEEL.aim(lx,ly);for(const k in PAD.stick)if(PAD.stick[k]){PAD.stick[k]=0;press(k,false)}return}
 const want={fwd:ly<-dz,back:ly>dz,left:lx<-dz,right:lx>dz};for(const k in want)if(want[k]!==!!PAD.stick[k]){PAD.stick[k]=want[k]?1:0;press(k,want[k])}
 const rx=ax[2]||0,ry=ax[3]||0;
 try{if(typeof playOn!=='undefined'&&playOn&&typeof CY!=='undefined'){const s=S.sens;if(Math.abs(rx)>.15)CY.yaw-=rx*dt*2.8*s;if(Math.abs(ry)>.15){CY.pitch=Math.max(-.2,Math.min(1.25,CY.pitch+(S.inv?-ry:ry)*dt*1.7*s))}if(Math.abs(rx)>.15||Math.abs(ry)>.15)CY.auto=0}}catch(e){}}
requestAnimationFrame(padLoop);

/* ---------- the Controls menu ---------- */
let PANEL=null,TAB='k',PREVP=null;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function css(){if(document.getElementById('ncm-ctl-css'))return;const st=document.createElement('style');st.id='ncm-ctl-css';st.textContent=`
#ncm-ctl{position:fixed;inset:0;z-index:9500;display:none;align-items:center;justify-content:center;background:rgba(3,5,12,.72);backdrop-filter:blur(3px);font:14px/1.4 system-ui,Segoe UI,Arial,sans-serif;color:#dfe6f3}
#ncm-ctl.on{display:flex}#ncm-ctl .bx{width:min(760px,94vw);max-height:88vh;display:flex;flex-direction:column;background:#0b1020;border:1px solid #2a3a5a;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#ncm-ctl .hd{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #1d2a44}#ncm-ctl h3{margin:0;font-size:17px;color:#f2c14e;letter-spacing:.08em;flex:1}
#ncm-ctl .tb{display:flex;gap:6px;padding:10px 16px 0}#ncm-ctl .tb button,#ncm-ctl .ft button,#ncm-ctl .x{background:#141c33;color:#cfe;border:1px solid #2a3a5a;border-radius:7px;padding:7px 12px;cursor:pointer;font:inherit}
#ncm-ctl .tb button.on{background:#f2c14e;color:#141006;border-color:#f2c14e;font-weight:700}
#ncm-ctl .bd{overflow:auto;padding:8px 16px 4px}#ncm-ctl .g{margin:12px 0 4px;color:#7fd8ff;font-size:12px;letter-spacing:.15em;text-transform:uppercase}
#ncm-ctl .r{display:flex;align-items:center;gap:10px;padding:5px 8px;border-radius:6px}#ncm-ctl .r:nth-child(even){background:#0f1628}#ncm-ctl .r span{flex:1;font:14px/1.3 system-ui,Segoe UI,Arial,sans-serif;letter-spacing:0;text-transform:none;color:#dfe6f3}
#ncm-ctl .r button{min-width:130px;background:#162038;color:#fff;border:1px solid #33456a;border-radius:6px;padding:6px 10px;cursor:pointer;font:600 13px system-ui,sans-serif}
#ncm-ctl .r button.cap{background:#f2c14e;color:#141006;animation:ncmpulse 1s infinite}#ncm-ctl .r button:disabled{opacity:.55;cursor:default}
@keyframes ncmpulse{50%{opacity:.6}}#ncm-ctl .nt{color:#8a98b4;font-size:12.5px;padding:6px 16px}#ncm-ctl .ft{display:flex;gap:8px;align-items:center;padding:12px 16px;border-top:1px solid #1d2a44;flex-wrap:wrap}
#ncm-ctl .ft label{display:flex;align-items:center;gap:6px;color:#aab}`;document.head.appendChild(st)}
function render(){if(!PANEL)return;const pad=TAB==='p';let h=`<div class="bx"><div class="hd"><h3>🎮 CONTROLS</h3><button class="x" data-a="x">✕</button></div>
 <div class="tb"><button data-t="k" class="${pad?'':'on'}">⌨ Keyboard</button><button data-t="p" class="${pad?'on':''}">🎮 Controller</button></div>
 <div class="nt">${pad?(PAD.on?'Controller connected. ':'No controller detected yet: plug one in or press any of its buttons. ')+'Click a binding, then press a button on your controller. The left stick moves and the right stick turns the camera.':'Click a binding, then press the new key. <b>Esc</b> cancels, <b>Backspace</b> clears it. If the key is already used, the two actions swap.'}</div><div class="bd">`;
 let g='';for(const a of A){const[id,lb,grp,,,rb]=a;if(grp!==g){g=grp;h+=`<div class="g">${E(grp)}</div>`}
  if(pad&&(id==='fwd'||id==='back'||id==='left'||id==='right')){if(id==='fwd')h+=`<div class="r"><span>Move</span><button disabled>Left stick</button></div>`;continue}
  const cap=CAP&&CAP.id===id&&CAP.kind===TAB,val=pad?padName(S.p[id]):(id==='attack'?(S.k.attack?keyName(S.k.attack):'— (LMB)'):keyName(S.k[id]));
  h+=`<div class="r"><span>${E(lb)}</span><button data-b="${id}" class="${cap?'cap':''}" ${!pad&&!rb?'disabled':''}>${cap?(pad?'Press a button…':'Press a key…'):E(val)}</button></div>`}
 if(pad)h+=`<div class="g">Camera</div><div class="r"><span>Turn the camera</span><button disabled>Right stick</button></div>`;
 h+=`</div><div class="ft"><button data-a="reset">Reset ${pad?'controller':'keyboard'} to defaults</button>${pad?`<label><input type="checkbox" data-o="inv" ${S.inv?'checked':''}> Invert camera up/down</label><label>Camera speed <input type="range" min=".4" max="2" step=".1" value="${S.sens}" data-o="sens"></label>`:''}<span style="flex:1"></span><button data-a="x">Done</button></div></div>`;
 PANEL.innerHTML=h}
function open(){css();if(!PANEL){PANEL=document.createElement('div');PANEL.id='ncm-ctl';document.body.appendChild(PANEL);
  PANEL.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target===PANEL){close();return}if(!t||t.disabled)return;
   if(t.dataset.t){TAB=t.dataset.t;CAP=null;render();return}if(t.dataset.a==='x'){close();return}
   if(t.dataset.a==='reset'){if(TAB==='k')S.k=defK();else S.p=defP();save();rebuild();CAP=null;render();return}
   if(t.dataset.b){CAP={kind:TAB,id:t.dataset.b};render()}});
  PANEL.addEventListener('input',e=>{const o=e.target.dataset.o;if(o==='inv')S.inv=e.target.checked;if(o==='sens')S.sens=+e.target.value;save()})}
 CAP=null;render();PANEL.classList.add('on');try{PREVP=window.__pause;window.__pause=true}catch(e){}}
function close(){CAP=null;if(PANEL)PANEL.classList.remove('on');try{window.__pause=PREVP||false}catch(e){}patchBar()}
function topBtn(){if(document.getElementById('ncm-ctl-btn'))return;const hb=document.getElementById('ncm-shop-btn')||document.getElementById('herobtn');if(!hb)return;
 const b=document.createElement('button');b.id='ncm-ctl-btn';b.className='ib2';b.textContent='🎮 Controls';b.title='Change keyboard and controller bindings';b.onclick=open;hb.after(b)}
try{topBtn()}catch(e){}setTimeout(()=>{try{topBtn()}catch(e){}},1500);
rebuild();
return{route,open,close,label,keyName,get:()=>JSON.parse(JSON.stringify(S)),setKey,setPad,A}})();
