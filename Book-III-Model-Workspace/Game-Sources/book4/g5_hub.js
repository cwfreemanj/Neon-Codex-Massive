/* =====================================================================================================
   BOOK IV · CAELIFEX · the kingdom itself, its own explorable map (from the chapter menu, at the top of Book IV).
   Five islands on their pillars, the Root Terrace below the Crown, bridges between them, two moored ships you can walk aboard
   (the Lantern Gull at the Galleon Docks, the Imperatrix Ventorum at the Ember Foundry), and a portal for every chapter.
   Off the edges is open sky: a fall costs a quarter of your health.
   ===================================================================================================== */
const ISL=[{id:'crown',name:'Crown Forum',x:0,z:0,r:24,h:0,p:0},{id:'foundry',name:'The Ember Foundry',x:-12,z:-66,r:15,h:3.6,p:3,hell:1},{id:'heaven',name:'The Gilded Quarter',x:64,z:-14,r:16,h:-3,p:0},
 {id:'docks',name:'Galleon Docks',x:-64,z:16,r:14,h:-1.8,p:1},{id:'gardens',name:'Hanging Gardens',x:20,z:62,r:13,h:1.2,p:2},{id:'root',name:'The Root Terrace',x:34,z:-36,r:11,h:-7,p:3}];
const ISI=Object.fromEntries(ISL.map(i=>[i.id,i]));
const BRG=[['crown','foundry'],['crown','heaven'],['crown','docks'],['crown','gardens'],['crown','root'],['heaven','root']];
/* walkable decks: the Lantern Gull (galleon) south of the docks, the Imperatrix Ventorum (warship) east of the foundry */
const DECKS=[{id:'gull',name:'The Lantern Gull',x0:-71,x1:-57,z0:36,z1:76,h:-1.8,style:'gal',ax:'z',plank:[[-64,30,-64,36.5]]},{id:'ventorum',name:'The Imperatrix Ventorum',x0:9,x1:51,z0:-75,z1:-57,h:3.6,style:'war',ax:'x',plank:[[3,-66,9.5,-66]]}];
const segD=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,L2=vx*vx+vz*vz||1;let t=((px-ax)*vx+(pz-az)*vz)/L2;t=Math.max(0,Math.min(1,t));return[Math.hypot(px-(ax+vx*t),pz-(az+vz*t)),t]};
function genHub(){const W=208,D=208;
 const sc=mkScene({id:HUBID,name:'Caelifex',parent:'hub',type:'dungeon',theme:'caelifex',mood:'skyday',ground:'stone',w:W,d:D,gen:1,tier:7,fx:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1},load:'lazy',desc:'Caelifex, the kingdom of the open sky. Explore the islands and take a portal into any chapter of Book IV.',spawn:{x:0,z:16,r:PI}});
 sc.b4sky=true;sc.b4env='skyday';sc.b4hub=1;
 const bridges=BRG.map(([a,b])=>{const A=ISI[a],Bq=ISI[b];return{A,B:Bq,w:6.5}});
 flatTerrain(sc,(x,z)=>{for(const i of ISL){if(Math.hypot(x-i.x,z-i.z)<=i.r)return{h:i.h,p:i.p}}
  for(const d of DECKS)if(x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1)return{h:d.h,p:1};
  for(const d of DECKS)for(const[ax,az,bx,bz]of d.plank){const[dd]=segD(x,z,ax,az,bx,bz);if(dd<1.8)return{h:d.h,p:1}}
  for(const b of bridges){const[dd,t]=segD(x,z,b.A.x,b.A.z,b.B.x,b.B.z);if(dd<=b.w/2){const L=Math.hypot(b.B.x-b.A.x,b.B.z-b.A.z),t0=b.A.r/L,t1=1-b.B.r/L,k=Math.max(0,Math.min(1,(t-t0)/Math.max(.01,t1-t0)));return{h:b.A.h+(b.B.h-b.A.h)*k,p:1}}}
  return{h:-60,p:4}});
 const A=adder(sc),H0=new Terrain(sc);
 /* island undersides, pillars into the clouds and rails round every rim (open at the bridges) */
 for(const i of ISL){A('b4isle',i.x,i.z,{d:{r:i.r,hell:i.hell?1:0,fall:i.id==='gardens'?1:0}});if(i.id!=='gardens')A('b4plaza',i.x,i.z,{d:{r:i.r-1.2,hell:i.hell?1:0}});
  const mouths=bridges.filter(b=>b.A===i||b.B===i).map(b=>{const o=b.A===i?b.B:b.A;return Math.atan2(o.x-i.x,o.z-i.z)});
  for(const d of DECKS)for(const[ax,az]of d.plank)if(Math.hypot(ax-i.x,az-i.z)<i.r+2)mouths.push(Math.atan2(ax-i.x,az-i.z));
  const n=Math.floor(TAU*i.r/4);for(let k=0;k<n;k++){const a=k/n*TAU;if(mouths.some(m=>Math.abs(angd(a,m))<(4.2/i.r)))continue;A('b4rail',i.x+Math.sin(a)*(i.r-.4),i.z+Math.cos(a)*(i.r-.4),{r:a})}}
 /* bridges: rails both sides, a slab beneath, lamps at each end */
 for(const b of bridges){const dx=b.B.x-b.A.x,dz=b.B.z-b.A.z,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz),ux=dx/L,uz=dz/L;
  for(let s=b.A.r+1;s<L-b.B.r-1;s+=4){const x=b.A.x+ux*s,z=b.A.z+uz*s;for(const sd of[-1,1])A('b4rail',x+uz*sd*(b.w/2-.2),z-ux*sd*(b.w/2-.2),{r:a+PI/2});A('b4under',x,z,{r:a,d:{w:b.w,len:4.4,nopillar:1,tilt:(b.B.h-b.A.h)/Math.max(1,L-b.A.r-b.B.r)}})}
  for(const s of[b.A.r+1.5,L-b.B.r-1.5]){const x=b.A.x+ux*s,z=b.A.z+uz*s;for(const sd of[-1,1])A('b4lamp',x+uz*sd*(b.w/2+.2),z-ux*sd*(b.w/2+.2),{r:a})}}
 /* the ships: hull, masts, gangplank rails */
 for(const d of DECKS){const cx=(d.x0+d.x1)/2,cz=(d.z0+d.z1)/2,w=d.ax==='z'?d.x1-d.x0:d.z1-d.z0,l=d.ax==='z'?d.z1-d.z0:d.x1-d.x0,r=d.ax==='z'?PI:PI/2;
  A('b4ship',cx,cz,{r,d:{w,len:l,style:d.style}});
  if(d.style==='gal')for(const k of[-.22,.22])A('b4shipmast',cx+(d.ax==='x'?k*l:0),cz+(d.ax==='z'?k*l:0),{d:{red:k<0}});
  else{A('b4deckcannon',cx-8,cz,{r:PI/2,s:1.6});A('b4deckcannon',cx+8,cz,{r:-PI/2,s:1.6});A('b4mast',cx,cz,{s:.7})}
  const side=(x0,z0,x1,z1,rr)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/4));for(let k=0;k<n;k++){const t=(k+.5)/n;A('b4rail',x0+(x1-x0)*t,z0+(z1-z0)*t,{r:rr})}};
  if(d.ax==='z'){side(d.x0+.3,d.z0+2,d.x0+.3,d.z1,PI/2);side(d.x1-.3,d.z0+2,d.x1-.3,d.z1,PI/2);side(d.x0,d.z1-.3,d.x1,d.z1-.3,0)}else{side(d.x0+2,d.z0+.3,d.x1,d.z0+.3,0);side(d.x0+2,d.z1-.3,d.x1,d.z1-.3,0);side(d.x1-.3,d.z0,d.x1-.3,d.z1,PI/2)}
  A('label',cx,cz,{d:{text:d.name.toUpperCase()}})}
 /* CROWN FORUM: the minaret and its lift, two monoliths, the colonnade, billboards, statues, banners, lamps, the herald */
 const C=ISI.crown;A('b4minaret',C.x+5,C.z-9,{s:1.5});A('b4lift',C.x+9,C.z-9,{d:{deco:1}});A('b4monolith',C.x-14,C.z-10,{s:.7,r:.4});A('b4monolith',C.x+15,C.z+4,{s:.55,r:-.6});A('b4colonnade',C.x-6,C.z+2,{s:.7,r:PI/2});
 A('b4billboard',C.x-12,C.z+8,{r:PI*.75});A('b4billboard',C.x+12,C.z-2,{r:-PI*.6});for(const a of[.4,1.2,2,2.8,3.6,4.4,5.2,6])A('b4lamp',C.x+Math.sin(a)*(C.r-3),C.z+Math.cos(a)*(C.r-3),{r:a+PI});
 A('b4statue',C.x-6,C.z+14,{r:PI});A('b4statue',C.x+6,C.z+14,{r:PI});A('b4banner',C.x-3,C.z-18);A('b4banner',C.x+3,C.z-18);A('label',C.x,C.z+21,{d:{text:'CAELIFEX · THE CROWN FORUM'}});
 A('npc',C.x-3,C.z+12,{r:0,d:{hero:'b4:herald',name:'Herald Signa',title:'Voice of the Imperator',text:'Welcome to Caelifex, the kingdom of the open sky! Mind the edges: the sky is very open.'}});
 A('portalS',C.x,C.z-21,{r:0,d:{label:'HUB',target:'hub'}});
 /* EMBER FOUNDRY (the Corinthian hell side): forges, cannons, ember cracks */
 const F=ISI.foundry;A('b4forge',F.x-5,F.z-4,{s:.9,r:.3});A('b4forge',F.x+6,F.z-6,{s:.7,r:-.5});A('b4dome',F.x+2,F.z+6,{s:.6});A('b4deckcannon',F.x-8,F.z+6,{r:2.4});A('b4stormlantern',F.x+9,F.z+3);A('label',F.x,F.z+11,{d:{text:'THE EMBER FOUNDRY'}});
 /* GILDED QUARTER (the heaven side): dome, cloud trees, statues */
 const Q=ISI.heaven;A('b4dome',Q.x+2,Q.z-2,{s:.9});for(const[dx,dz]of[[-8,6],[8,8],[-9,-6],[6,-10]])A('b4ctree',Q.x+dx,Q.z+dz,{s:1.2,r:dx});A('b4statue',Q.x-4,Q.z+10,{r:PI});A('label',Q.x,Q.z+13,{d:{text:'THE GILDED QUARTER'}});
 /* GALLEON DOCKS: watchtower, pier, a zeppelin moored overhead, Brann's stall */
 const K=ISI.docks;A('b4watchtower',K.x-8,K.z-4,{s:.7});A('b4pier',K.x+6,K.z-7,{r:PI/2});A('b4zeppelin',K.x+2,K.z-4,{y:14,s:1.3,r:.3});A('supplycrate',K.x+4,K.z+6,{r:.4});A('supplycrate',K.x+6,K.z+4,{r:1.1});A('label',K.x,K.z+11,{d:{text:'THE GALLEON DOCKS'}});
 A('b4npc',K.x+2,K.z+8,{r:PI,d:{who:'brann'}});
 /* HANGING GARDENS: cloud trees, wheat, the Undersky Well */
 const G=ISI.gardens;for(const[dx,dz]of[[-7,-4],[7,-6],[4,7],[-3,8],[9,3]])A('b4ctree',G.x+dx,G.z+dz,{s:1.1,r:dz});for(let k=0;k<6;k++)A('b4wheat',G.x+rr(-8,8),G.z+rr(-8,8));A('b4sunwell',G.x-6,G.z+5,{s:.7});A('label',G.x,G.z-10,{d:{text:'THE HANGING GARDENS'}});
 /* ROOT TERRACE: the Crown's oldest pillar root, storm lanterns */
 const R=ISI.root;A('b4rootpillar',R.x+4,R.z+4,{s:.6});A('b4stormlantern',R.x-6,R.z-3);A('b4stormlantern',R.x+7,R.z-6);A('label',R.x,R.z-8,{d:{text:'THE ROOT TERRACE'}});
 /* a portal for every chapter, where that chapter begins */
 const PO={22:['crown',0,19],23:['docks',-4,-8],24:['heaven',9,-8],25:['crown',-12,-2],26:['gardens',-6,5],27:['root',-3,2],28:['crown',9,-12]};
 for(const[n,[is,dx,dz]]of Object.entries(PO)){const I=ISI[is],x=I.x+dx,z=I.z+dz,pd=(B4M.PORTALS||[]).find(p=>p.n==+n)||{};A('b4portal',x,z,{r:Math.atan2(I.x-x,I.z-z)+PI,d:{n:+n,c:pd.c||0x5ad8ff,target:'ch'+n}})}
 return sc}
/* a round island underside (the hub's islands) */
function mkIsle(d){const r=(d&&d.r)||20,hell=d&&d.hell,g=new THREE.Group(),rk=hell?MB.dark():MB.rock(),cs=hell?MB.obs():MB.cloud(),gl=basM(hell?0xff6a2a:0x5ad8ff);
 g.add(B(Cy(r+.3,r+.1,1.4,32),cs,0,-.84,0),B(Tr(r+.25,.1,4,48),MB.brass(),0,-.06,0,PI/2),B(Tr(r+.32,.06,4,48),gl,0,-.5,0,PI/2));const cone=new THREE.Mesh(new THREE.ConeGeometry(r*.92,r*1.5,9,2),rk);cone.rotation.x=PI;cone.position.y=-1.4-r*.75;g.add(cone);
 const rn=H.rngS?H.rngS(Math.round(r*13)):Math.random;for(let i=0;i<10;i++){const a=rn()*TAU,dd=rn()*r*.7,L=3+rn()*9;g.add(B(Cy(.16,.16,L,6),MB.brass(),Math.sin(a)*dd,-1.5-L/2,Math.cos(a)*dd),B(Sp(.25,6),gl,Math.sin(a)*dd,-1.5-L,Math.cos(a)*dd))}
 if(!hell)for(let i=0;i<5;i++){const a=rn()*TAU;const p=B4M.cloudPuff(4+rn()*3,i+1);p.position.set(Math.sin(a)*r*.8,-r*.9-rn()*4,Math.cos(a)*r*.8);g.add(p)}
 if(d&&d.fall)for(let i=0;i<12;i++){const a=rn()*TAU,L=4+rn()*10;g.add(B(Cy(.05,.05,L,4),stdM(0x5a8a3a),Math.sin(a)*(r-.5),-L/2,Math.cos(a)*(r-.5)))}
 g.add(B(Cy(r*.16,r*.2,60,10),MB.stone(),0,-30-r*.8,0),B(Tr(r*.18,.2,4,20),basM(0x5ad8ff),0,-18,0,PI/2));if(hell)try{GR.cracks(g,10,r*.9,-6,-1,31)}catch(e){}return g}
/* plaza mosaics: concentric bands, radial spokes and neon inlay laid into the island floors */
function mkPlaza(d){const r=(d&&d.r)||14,hell=d&&d.hell,g=new THREE.Group();const a=hell?0x3a2a30:0xc8c0b0,b=hell?0x5a3a30:0x8a8290,n=hell?0xff6a2a:0x5ad8ff,pm=MB.brass();
 const ring=(r0,r1,c,y)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48),stdM(c,{roughness:.8}));m.rotation.x=-PI/2;m.position.y=y||.03;g.add(decal(m,1))};
 ring(r*.92,r,a,.03);ring(r*.6,r*.66,b,.05);ring(r*.3,r*.34,b,.05);const inl=new THREE.Mesh(new THREE.RingGeometry(r*.78,r*.8,64),basM(n));inl.rotation.x=-PI/2;inl.position.y=.095;g.add(decal(inl,3));
 for(let i=0;i<12;i++){const t=i/12*TAU,sp=B(Bx(.18,.03,r*.55),i%3?stdM(b):pm,Math.sin(t)*r*.62,.065,Math.cos(t)*r*.62);sp.rotation.y=t;g.add(decal(sp,2))}
 const core=new THREE.Mesh(new THREE.CircleGeometry(r*.28,32),stdM(hell?0x2a1a20:0xe8e0d0,{roughness:.6}));core.rotation.x=-PI/2;core.position.y=.05;g.add(decal(core,1));
 const star=new THREE.Mesh(new THREE.RingGeometry(r*.12,r*.14,6),basM(hell?0xffb347:0xffe6a0));star.rotation.x=-PI/2;star.position.y=.11;g.add(decal(star,4));
 if(hell)try{GR.cracks(g,8,r*.5,.02,.04,17)}catch(e){}return g}
H.def('b4plaza','Caelifex','Plaza Mosaic','Inlaid bands and neon in an island floor.',(M,d)=>mkPlaza(d||{}),{col:[]});
H.def('b4isle','Caelifex','Island Underside (round)','The cloudstone underside of a floating island.',(M,d)=>liveify(mkIsle(d||{})),{col:[]});
/* the people of the hub: a model, a name plate and an interaction */
function npcModel(key,name,title){const g=mkModel(key);rigUp(g);try{const pl=npcPlate(name,title,'#ffc94a');pl.position.set(0,2.75,0);pl.material.depthTest=false;pl.renderOrder=20;g.add(pl)}catch(e){}
 const a=new THREE.Object3D();a.userData.anim=(o,t)=>{const R=g.userData.rig;if(R&&R.body)R.body.position.y=(R.o?R.o.by0:R.body.position.y)+Math.sin(t*1.8)*.012;if(typeof playOn!=='undefined'&&playOn){const dx=P.x-g.position.x,dz=P.z-g.position.z;if(dx*dx+dz*dz<400)g.rotation.y=Math.atan2(dx,dz)}};g.add(a);return g}
const NPC4=Object.fromEntries((B4D.NPCS||[]).map(n=>[n.key,n]));
/* portraits: the kingdom's own people (Herald Signa, Ilsabet, Brann) show their own model in every dialogue frame, not Starr's */
{const _ht=heroThumb;heroThumb=function(k){if(typeof k==='string'&&k.startsWith('b4:')){try{thumbInit();const g=mkModel(k.slice(3));g.rotation.y=.55;return thumbOf(g,240)}catch(e){console.warn('[b4 portrait]',e)}}return _ht.apply(this,arguments)}}
{const _ss=storySay;storySay=function(hero,name,text,talk){if(!name&&typeof hero==='string'&&hero.startsWith('b4:')){const n=NPC4[hero.slice(3)];if(n)name=n.name}return _ss.call(this,hero,name,text,talk)}}
{const _to=talkOpen;talkOpen=function(o){const r=_to.apply(this,arguments);try{const h=o&&o.d&&o.d.hero;if(TK&&TK.o===o&&typeof h==='string'&&h.startsWith('b4:')){const th=(typeof HTH!=='undefined'&&HTH[h])||heroThumb(h);if(typeof HTH!=='undefined')HTH[h]=th;const el=document.querySelector('#talk .nt-p');if(el)el.innerHTML=th?'<img src="'+th+'">':''}}catch(e){console.warn('[b4 talk portrait]',e)}return r}}
H.def('b4npc','Caelifex','Caelifex Citizen','A person of the kingdom.',(M,d)=>{const n=NPC4[(d&&d.who)||'brann']||{name:'Citizen',title:''};return npcModel((d&&d.who)||'brann',n.name,n.title||'')},{col:[C_(0,0,.5,2)],dd:{who:'brann'}});
{const c=CATI.npc;if(c){const mk0=c.make;c.make=(M,d)=>{if(d&&typeof d.hero==='string'&&d.hero.startsWith('b4:')){const k=d.hero.slice(3);try{return npcModel(k,d.name||k,d.title||'')}catch(e){}}return mk0(M,d)}}}
{const _ni=npcInfo;npcInfo=function(o){const r=_ni.apply(this,arguments);try{if(o&&o.d&&typeof o.d.hero==='string'&&o.d.hero.startsWith('b4:')){r.hireable=false;r.cost=0}}catch(e){}return r}}
try{const L=n=>n.lines;for(const n of B4D.NPCS||[]){const k=n.name.toLowerCase();NPCD[k]={g:[L(n)[0]],r:[L(n)[1]||L(n)[0]],w:['Lead on.'],t:[['Tell me about yourself',[n.desc]],['What do you think of all this?',[L(n)[2]||L(n)[1]||L(n)[0]]]],p:['Not for hire. Not today.'],h:['Agreed.'],f:['Go on.'],n:['Come back later.']}}
 NPCD['herald signa']=Object.assign(NPCD['herald signa']||{},{});NPCD['ilsabet']=NPCD['elder ilsabet']}catch(e){}
/* the hub's portals and stalls */
B4BEGIN.push(()=>{if(S.id!==HUBID&&!S.b4hub)return;for(const o of S.objs){if(o.k==='b4portal'){const id=o.d.target,C=CHI[id];if(!C)continue;
   INTER.push({x:o.x,z:o.z,r:4,portal:1,label:()=>(chUnlocked(C)?'Enter ':'🔒 ')+'<b>Chapter '+ROMAN[C.n]+'</b> · '+E(C.title)+(PROG[id]&&PROG[id].done?' ✓':''),act:()=>{if(!chUnlocked(C)){try{toast('This portal is sealed: finish '+(C.n===22?'Book III · Chapter VII':'Book IV · Chapter '+ROMAN[C.n-1])+' first.','bad')}catch(e){}return}travel(id)}})}
  if(o.k==='b4npc'&&o.d&&o.d.who==='brann')INTER.push({x:o.x,z:o.z,r:3.4,portal:1,label:'Browse <b>Brann’s emotes</b>',act:()=>{try{EMO.openShop()}catch(e){}}});
  if(o.k==='b4lift'&&o.d&&o.d.deco)INTER.push({x:o.x,z:o.z,r:2.8,portal:1,label:'Take the <b>minaret lift</b> to the summit (Chapter VII)',act:()=>{const C=CHI.ch28;if(!chUnlocked(C)){try{toast('The summit is sealed until the other chapters are done.','bad')}catch(e){}return}travel('ch28')}})}
 try{titleCard('CAELIFEX','The Kingdom of the Open Sky','Walk the islands · a portal for every chapter · mind the edges')}catch(e){}});
onClear(()=>{for(let i=INTER.length-1;i>=0;i--)if(INTER[i].portal)INTER.splice(i,1)});
/* the b4lift object in the hub is the minaret lift, not the steppe's rising pillar */
/* the hub scene is (re)generated with the chapters */
{const _e=ensureChapters;ensureChapters=function(){const r=_e.apply(this,arguments);try{const s=DB.scenes[HUBID];if(!s||s.gen){DB.scenes[HUBID]=genHub();if(!DB.order.includes(HUBID))DB.order.push(HUBID)}}catch(e){console.warn('[b4 hub]',e)}
 try{const hub=DB.scenes.hub;if(hub&&!hub.objs.some(o=>o.k==='npc'&&o.d&&o.d.b4v===1)){const A=adder(hub);const gt=hub.objs.find(o=>o.k==='portal'&&o.d&&o.d.target==='ch1'),gx=gt?gt.x:0,gz=gt?gt.z:-33,x=gx+4.2,z=gz+2.8;
  A('npc',x,z,{r:Math.atan2(gx-x,(gz+14)-z),d:{hero:'aerin',name:'Aerin Vale',title:'Wingwright Lancer',b4v:1,text:'Book IV waits above the clouds: Caelifex, the kingdom of the open sky. Open the chapters gate and pick Caelifex at the top of Book IV to walk it. Mind the edges.'}})}}catch(e){console.warn('[b4] hub npc',e)}return r}}
