/* =====================================================================  BOOK III · CHAPTERS IV–VII
   Chapter XVIII · IV  THE WITNESS GARDEN      boss: Silentia, the Hush Regent
   Chapter XIX   · V   THE WORK OF REPAIR      boss: Magnifex, the Grand Vow
   Chapter XX    · VI  THE UNBOUGHT PARDON     boss: Venial, the Pardon-Seller
   Chapter XXI   · VII THE CONCORDANT TRIAL    boss: Absolon, the Unrevised (final boss of Book III; Aequivar fights at your side)
   Also here:
   - GROUND HAZARDS: lingering patches that are unsafe to stand on: thorns (cut + slow), Hush domes (silence abilities + slow),
     molten gold and gilt (burn), wax (slow), echo pools, scorched sun/ember ground and rule lines. Every Book III boss leaves them.
   - FRENZY and ENRAGED phases for all seven Book III bosses on every difficulty, each with its own signature barrage on top of
     the standard shield-break, and a signature projectile per boss (keys, echoes, sun/ember orbs, petals, molten gold, coins, rule glyphs).
   - Thirteen new enemies with new movement styles: burrowing, clinging, splitting, building, healing, lobbing, reviving, spinning,
     rook-dashing and beam-sweeping. */
const TAU=Math.PI*2;
/* ---------- ground hazards ---------- */
const HZ3=[],LOB3=[],BEAM3=[];
const GEO3={disc:new THREE.CircleGeometry(1,30),ring:new THREE.RingGeometry(.9,1,30),dome:new THREE.SphereGeometry(1,18,8,0,TAU,0,Math.PI/2),cone:new THREE.ConeGeometry(.12,.5,4),
 coin:new THREE.CylinderGeometry(.22,.22,.06,10),key:new THREE.BoxGeometry(.12,.4,.06),petal:new THREE.SphereGeometry(.22,6,4),thorn:new THREE.ConeGeometry(.14,.5,4),torus:new THREE.TorusGeometry(.22,.06,4,12),orb:new THREE.SphereGeometry(.24,8,6),glyph:new THREE.OctahedronGeometry(.26),ingot:new THREE.BoxGeometry(.3,.16,.5)};
const hzMat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
const HZK={thorn:{col:0x4dffc3,slow:.6},hush:{col:0xb9b4ff,slow:.6,hush:1},gold:{col:0xffb040},gilt:{col:0xffd27a,slow:.8},wax:{col:0xff4a6a,slow:.55},echo:{col:0xd78bff,slow:.75},sun:{col:0xffc35a},ember:{col:0xff3a1a},rule:{col:0xffe6a0},jade:{col:0x4dffc3}};
function hazard(x,z,r,life,o){o=o||{};while(HZ3.length>=110){const q=HZ3.shift();try{q.g.parent&&q.g.parent.remove(q.g);q.d.material.dispose();q.rg.material.dispose()}catch(e){}}const K=HZK[o.kind]||{},col=o.col||K.col||0xff5a5a;const g=new THREE.Group(),y=RT.terr.H(x,z)+.07;g.position.set(x,y,z);
 const d=new THREE.Mesh(GEO3.disc,hzMat(col,.0));d.rotation.x=-Math.PI/2;d.scale.setScalar(r);g.add(d);const rg=new THREE.Mesh(GEO3.ring,hzMat(col,0));rg.rotation.x=-Math.PI/2;rg.scale.setScalar(r);g.add(rg);
 if(o.kind==='hush'){const dm=new THREE.Mesh(GEO3.dome,hzMat(col,0));dm.scale.set(r,r*.7,r);g.add(dm);g.userData.dome=dm}
 if(o.kind==='thorn'||o.kind==='rule'){const n=Math.round(3+r*3);for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n)*r*.85,c=new THREE.Mesh(o.kind==='thorn'?GEO3.cone:GEO3.glyph,new THREE.MeshBasicMaterial({color:col}));c.position.set(Math.cos(a)*q,.2,Math.sin(a)*q);c.scale.setScalar(o.kind==='rule'?.6:1);c.rotation.z=(i%3-1)*.3;g.add(c)}}
 RT.root.add(g);const h={g,d,rg,x,z,r,t:0,life,arm:o.delay!==undefined?o.delay:.35,dmg:o.dmg||0,tick:o.tick||.55,next:0,slow:o.slow!==undefined?o.slow:(K.slow||0),hush:o.hush||K.hush||0,col,kind:o.kind||'',op:o.op||.3};HZ3.push(h);return h}
const hzLine=(x,z,a,n,step,r,life,o)=>{for(let i=1;i<=n;i++)hazard(x+Math.sin(a)*i*step,z+Math.cos(a)*i*step,r,life,Object.assign({},o,{delay:(o&&o.delay||0)+i*(o&&o.stagger||0)}))};
function hzClear(){for(const h of HZ3)try{h.g.parent&&h.g.parent.remove(h.g)}catch(e){}HZ3.length=0;for(const l of LOB3)try{l.m.parent&&l.m.parent.remove(l.m)}catch(e){}LOB3.length=0;for(const b of BEAM3)try{b.m.parent&&b.m.parent.remove(b.m)}catch(e){}BEAM3.length=0}
/* a lobbed shot: the telegraph is the shadow, the mesh flies in an arc, the landing fires fn */
function lob(sx,sy,sz,x,z,T,h,shape,col,r,fn){const m=new THREE.Mesh(GEO3[shape]||GEO3.orb,new THREE.MeshBasicMaterial({color:col}));m.add(HUB.prim.halo(col,1.4,0,0,0,.6));m.position.set(sx,sy,sz);RT.root.add(m);
 LOB3.push({m,sx,sy,sz,x,z,T,h,t:0});telegraph(x,z,r,T,fn,col)}
/* a radial shot with its own shape (each boss has one) */
function rshot(e,a,sp,dmg,col,shape,oy){const m=new THREE.Mesh(GEO3[shape]||GEO3.orb,new THREE.MeshBasicMaterial({color:col}));m.add(HUB.prim.halo(col,1.8,0,0,0,.8));if(shape==='coin')m.rotation.x=Math.PI/2;m.rotation.y=a;RT.root.add(m);
 PRJ.push({m,x:e.x+Math.sin(a)*e.r*.8,y:(oy!==undefined?oy:P.y+1.05),z:e.z+Math.cos(a)*e.r*.8,vx:Math.sin(a)*sp,vy:0,vz:Math.cos(a)*sp,life:4,dmg,col,grav:0,boom:0,hc:col});return m}
const ringShots=(e,n,sp,dmg,col,shape,a0)=>{a0=a0===undefined?Math.random()*TAU:a0;for(let i=0;i<n;i++)rshot(e,a0+i*TAU/n,sp,dmg,col,shape)};
const inArena=(x,z)=>[clamp(x,-S.w/2+2,S.w/2-2),clamp(z,-S.d/2+2,S.d/2-2)];
const nearPt=(r)=>{const a=Math.random()*TAU,d=Math.random()*r;return inArena(TX+Math.sin(a)*d,TZ+Math.cos(a)*d)};
const leadPt=(k)=>inArena(TX+(P.vx||0)*k,TZ+(P.vz||0)*k);
function hzTick(dt){
 for(let i=HZ3.length-1;i>=0;i--){const h=HZ3[i];h.t+=dt;const fadeIn=Math.min(1,h.t/Math.max(.05,h.arm)),fadeOut=Math.min(1,(h.life-h.t)/.5),k=Math.max(0,Math.min(fadeIn,fadeOut)),live=h.t>=h.arm;
  h.d.material.opacity=h.op*k*(live?1:.4)+(live?Math.sin(h.t*6)*.04:0);h.rg.material.opacity=.85*k;h.rg.rotation.z+=dt*.6;if(h.g.userData.dome)h.g.userData.dome.material.opacity=.16*k;
  if(h.t>=h.life){try{h.g.parent&&h.g.parent.remove(h.g);h.d.material.dispose();h.rg.material.dispose();if(h.g.userData.dome)h.g.userData.dome.material.dispose()}catch(e){}HZ3.splice(i,1);continue}
  if(!live||P.dead)continue;const gy=RT.terr.H(h.x,h.z);if(Math.hypot(P.x-h.x,P.z-h.z)<h.r+P.r*.4&&P.y-gy<1.4){
   if(h.slow){P.slow3=TIME+.2;P.slowK3=Math.min(P.slowK3T>TIME?P.slowK3:1,h.slow);P.slowK3T=TIME+.2}
   if(h.hush&&!iam('velis'))P.hush3=TIME+.3;
   h.next-=dt;if(h.dmg&&h.next<=0){h.next=h.tick;hurtPlayer(h.dmg,h.x,h.z,0,true)}}}
 for(let i=LOB3.length-1;i>=0;i--){const l=LOB3[i];l.t+=dt;const u=Math.min(1,l.t/l.T),x=l.sx+(l.x-l.sx)*u,z=l.sz+(l.z-l.sz)*u,gy=RT.terr.H(l.x,l.z),y=l.sy+(gy-l.sy)*u+Math.sin(u*Math.PI)*l.h;l.m.position.set(x,y,z);l.m.rotation.x+=dt*8;l.m.rotation.y+=dt*5;
  if(u>=1){try{RT.root.remove(l.m)}catch(e){}LOB3.splice(i,1)}}
 if(P.hush3>TIME&&Math.random()<dt*14)sparks.emit(P.x,P.y+1.7,P.z,0xb9b4ff,1,1.2,.2,.35,1);
 if(P.mark3>TIME&&Math.random()<dt*20){const a=TIME*4;sparks.emit(P.x+Math.sin(a)*.8,P.y+2.3,P.z+Math.cos(a)*.8,0xff6a8a,1,.5,.25,.4,0)}}
{const _u=updKit2;updKit2=function(dt){const r=_u.apply(this,arguments);try{if(playOn)hzTick(dt)}catch(e){console.warn('[b3 hz]',e)}return r}}
{const _c=clearKitFx;clearKitFx=function(){try{hzClear()}catch(e){}P.hush3=0;P.slow3=0;P.mark3=0;return _c.apply(this,arguments)}}
/* standing in thorns, Hush, wax or gilt slows you; a Quietling on your back slows you too */
{const _mi=moveInput;moveInput=function(cb){if(typeof AKC!=='undefined'&&AKC)return _mi.apply(this,arguments);let k=1;if(P.slow3>TIME)k=Math.min(k,P.slowK3||.6);if(P.cling3>TIME)k=Math.min(k,.6);if(k<1)return _mi.call(this,(a,b,m)=>cb(a*k,b*k,m));return _mi.apply(this,arguments)}}
/* inside a Hush dome your abilities make no sound (Velis is immune: speaking up is her whole kit) */
{const _ua=useAbility;useAbility=function(i){if(!(typeof AKC!=='undefined'&&AKC)&&P.hush3>TIME&&!iam('velis')){if(!P._hushT||TIME-P._hushT>.9){P._hushT=TIME;try{toast('<b>Hushed</b>: no abilities inside the Hush. Step out!','bad')}catch(x){}sfx(180,.15,'sine',.04,-100)}return}return _ua.apply(this,arguments)}}

/* ---------- new enemies ---------- */
const NE4={
 hushwarden:{n:'Hushwarden',d:'A veiled usher of silence. Plants domes of Hush: inside one you cannot use abilities and move as if wading. Velis is immune.',mk:MK('hush',1.15),
  D:{hp:120,spd:2.6,r:.55,h:2.4,agr:22,leash:34,dmg:12,arm:10,hc:0xb9b4ff,ai:'b3hush'}},
 briar:{n:'Briar Sentinel',d:'A root-mound with a thorn crown. Burrows, erupts under you and leaves a bramble patch, then roots and sprays thorns.',mk:MK('briar',1),
  D:{hp:180,spd:1.6,r:.9,h:1.6,agr:20,leash:32,dmg:16,arm:20,hc:0x4dffc3,ai:'b3burrow'}},
 quietling:{n:'Quietling',d:'A stitched mouth on thread legs. Leaps on and clings, slowing you, until you dodge or hit it off.',mk:MK('quietling',1),
  D:{hp:38,spd:5.6,r:.38,h:.9,agr:20,leash:34,dmg:6,hc:0xb9b4ff,ai:'b3cling'}},
 shardling:{n:'Shardling',d:'A shard of a broken seal on wax legs. Hops in zigzags and bites; breaks into two smaller shards when it dies.',mk:MK('shardling',1),
  D:{hp:70,spd:4.2,r:.5,h:1,agr:20,leash:34,dmg:10,hc:0xff8a3a,ai:'b3shard',reach:1.3,wind:.35,rec:.6,hit:1.3,kb:5}},
 shardlet:{n:'Shardlet',d:'Half of a Shardling. Smaller, quicker, and it does not split again.',mk:MK('shardling',.62),
  D:{hp:28,spd:5,r:.35,h:.7,agr:22,leash:34,dmg:6,hc:0xff8a3a,ai:'b3shard',reach:1,wind:.3,rec:.5,hit:1,kb:4}},
 oathsmith:{n:'Oathsmith',d:'A forge-priest who answers failure with bigger promises. Sets down Vow Anvils that fire at you; swings a heavy hammer.',mk:MK('oathsmith',1.1),
  D:{hp:240,spd:2.4,r:.75,h:2.5,agr:18,leash:32,dmg:18,arm:30,hc:0xff8a3a,ai:'b3smith',heavy:1,reach:2,wind:.75,rec:1.2,hit:2,kb:10}},
 vowanvil:{n:'Vow Anvil',d:'An Oathsmith’s forge-turret. Stationary; fires jade bolts until broken.',mk:MK('vowanvil',1),
  D:{hp:90,spd:0,r:.7,h:1.6,agr:26,leash:40,dmg:10,arm:30,hc:0x4dffc3,ai:'b3turret'}},
 gilder:{n:'Gilder',d:'A flying gilding pot. Paints gold over its allies’ cracks: a beam that heals and wards them. Kill it first.',mk:MK('gilder',1),
  D:{hp:64,spd:4,r:.45,h:1.8,agr:26,leash:38,dmg:8,hc:0xffe080,fly:1,ai:'b3gild'}},
 indulgent:{n:'Indulgent',d:'A pardoner who lobs purses of coin in high arcs. Each bursts and leaves a puddle of burning gilt.',mk:MK('indulgent',1.1),
  D:{hp:110,spd:2.6,r:.55,h:2.4,agr:24,leash:36,dmg:14,hc:0xffc35a,ai:'b3lob'}},
 absolver:{n:'Absolver',d:'A shrouded knight. Stamps fallen allies with a bought pardon and they rise again. Interrupt the stamp by hitting it hard.',mk:MK('absolver',1.15),
  D:{hp:280,spd:2.2,r:.75,h:2.6,agr:18,leash:32,dmg:18,arm:35,hc:0xff6a8a,ai:'b3absolve',heavy:1,reach:2.1,wind:.8,rec:1.3,hit:2,kb:9}},
 penitent:{n:'Penitent',d:'A flagellant whirling seal-weighted chains. Spins into you for seconds, then reels dizzy and takes extra damage.',mk:MK('penitent',1),
  D:{hp:150,spd:3.2,r:.6,h:2.2,agr:20,leash:34,dmg:11,hc:0xff6a8a,ai:'b3spin'}},
 fixedrule:{n:'Fixed Rule',d:'A marble obelisk with one law carved in it. Moves only in straight lines and judges the cross of ground it stands on.',mk:MK('fixedrule',1),
  D:{hp:200,spd:2,r:.7,h:3,agr:24,leash:36,dmg:16,arm:35,hc:0xffe6a0,fly:1,ai:'b3rook'}},
 edict:{n:'Edict',d:'A seraph of unrolled scroll. Anchors and sweeps a beam of law around itself: jump or roll through it.',mk:MK('edict',1),
  D:{hp:120,spd:3.4,r:.6,h:2.4,agr:26,leash:38,dmg:15,hc:0xffe6a0,fly:1,ai:'b3sweep'}}};
const BOSS4={
 silentia:{n:'Silentia, the Hush Regent',d:'Boss of Book III · Chapter IV. The first witness the court silenced, who made silence law. Hush domes, thorn lines, hedge rings with one gap and a storm of petals.',mk:MK('silentia',2.0),
  D:{hp:1600,spd:2.5,r:1.4,h:5,agr:32,leash:90,dmg:26,arm:30,hc:0xb9b4ff,boss:1,ai:'boss',name:'SILENTIA, THE HUSH REGENT',sub:'In her garden no one is punished for speaking. No one speaks.',
   moves:[['b3bell',3,{maxD:7}],['b3thorns',2,{minD:4}],['b3hedge',2,{cd:11}],['b3hushfield',2,{cd:9}],['b3quiet',1,{hp:.8,cd:16}],['b3petals',2,{hp:.55,cd:9}],['nova',1,{hp:.35,cd:12}]]}},
 magnifex:{n:'Magnifex, the Grand Vow',d:'Boss of Book III · Chapter V. A colossus of gold plate bolted over nothing. Molten gold, falling anvils and the Grand Gesture; below 45% its plating falls away.',mk:MK('magnifex',2.0),
  D:{hp:1800,spd:2.4,r:1.6,h:5,agr:32,leash:90,dmg:30,arm:50,hc:0xffc35a,boss:1,heavy:1,ai:'boss',name:'MAGNIFEX, THE GRAND VOW',sub:'Everything it ever promised, plated in gold',
   moves:[['b3maul',3,{maxD:8}],['b3pour',2,{minD:4}],['b3anvils',2,{cd:8}],['b3gesture',1,{cd:15}],['b3smiths',1,{hp:.8,cd:18}],['b3rush',2,{hp:.45,minD:5,cd:6}],['nova',1,{hp:.35,cd:12}]]}},
 venial:{n:'Venial, the Pardon-Seller',d:'Boss of Book III · Chapter VI. A four-armed cardinal on a palanquin of coin. While his Seal of Pardon marks you, every hit you land heals him: wait it out.',mk:MK('venial',1.8),
  D:{hp:1700,spd:3,r:1.4,h:4.8,agr:32,leash:90,dmg:26,arm:30,hc:0xff6a8a,boss:1,fly:1,ai:'boss',name:'VENIAL, THE PARDON-SELLER',sub:'Forgiveness, sealed and paid for',
   moves:[['b3coins',3,{maxD:22}],['b3seal',2,{cd:14}],['b3toll',2,{maxD:14}],['b3ledger',2,{cd:8}],['b3glide',1,{cd:8}],['b3choir',1,{hp:.7,cd:18}],['nova',1,{hp:.35,cd:12}]]}},
 absolon:{n:'Absolon, the Unrevised',d:'Final boss of Book III. The certainty Aequivar set down, risen on its own. It fights by a fixed four-step rule until its scales break; then Aequivar joins the fight and Absolon starts to change.',mk:MK('absolon',2.3),
  D:{hp:2400,spd:2.7,r:1.8,h:6.2,agr:34,leash:100,dmg:30,arm:45,hc:0xffe6a0,boss:1,heavy:1,ai:'boss',name:'ABSOLON, THE UNREVISED',sub:'It cannot change, so it cannot be wrong',
   moves:[['b3rverdict',2,{}],['b3rcross',2,{}],['b3rprec',2,{minD:3}],['b3rweigh',2,{}],['b3revise',2,{hp:.6,cd:9}],['b3edicts',1,{hp:.6,cd:20}],['b3yinyang',2,{hp:.25,cd:10}],['nova',1,{hp:.3,cd:12}]]}}};
for(const[k,n]of Object.entries(Object.assign({},NE4,BOSS4))){const boss=!!BOSS4[k];H.NE[k]={n:n.n,d:n.d,mk:n.mk,D:n.D,boss};EDEF[k]=Object.assign({},n.D);H.ENB[k]=M=>n.mk();H.def(k,'Creatures',n.n,n.d,H.ENB[k],{});(boss?H.BOSS_KINDS:H.ENEMY_KINDS).push(k)}
Object.assign(EANIM,{briar:(R,t)=>B3.briarWrithe(R,t,1),quietling:(R,t)=>B3.quietScuttle(R,t,9),edict:(R,t)=>B3.edictFlap(R,t,4,.3),shardling:(R,t)=>{for(const l of R.legs)l.rotation.x=Math.sin(t*9+l.userData.k*Math.PI+(l.userData.s>0?1.5:0))*.5}});
Object.assign(BOOK3_MIN,{ch18:['quietling','briar'],ch19:['shardling','oathsmith'],ch20:['penitent','absolver'],ch21:['edict','fixedrule']});
/* the bestiary learns every Book III foe */
try{if(typeof BIO!=='undefined')Object.assign(BIO,{
 oathhusk:{b:'An oath-knight shell still marching after its promise was broken.',a:[['Oath-chain','Drags you in down a line.'],['Broken vow','Below 40% it gets faster and slams.']]},apprentice:{b:'An apprentice shell still holding its hammer.',a:[['Hammer leap','Crouches, leaps and lands with a quake.']]},
 vowling:{b:'A little broken promise with paper wings.',a:[['Dart','Circles, then darts in.'],['Seal burst','Its seal bursts where it dies.']]},cantor:{b:'A three-masked choir-priest.',a:[['Echo volley','Every volley repeats as a white echo.'],['Chorus','Wards its allies.']]},
 barker:{b:'A market crier with a mirror shield.',a:[['Mirror guard','Blocks from the front, then bashes.'],['Lunge','Closes from mid range.']]},murmur:{b:'A whisper with a face.',a:[['Behind you','Fades and strikes from behind.']]},
 ledgerwarden:{b:'A magistrate who gives every person the same verdict.',a:[['Gavel','Telegraphed blows.'],['Absolute verdict','Every third blow runs down a line.']]},witnessmoth:{b:'A moth that keeps what it saw.',a:[['Swoop','Dives through you in a line.'],['Flare','Calls light down where you stand.']]},
 contrition:{b:'A broken statue mended with gold.',a:[['Mend','Kneels to heal: hit it hard to break the mend.']]},
 hushwarden:{b:NE4.hushwarden.d,a:[['Hush dome','No abilities inside, and you wade.']]},briar:{b:NE4.briar.d,a:[['Burrow','Surfaces under you and leaves brambles.'],['Thorn ring','Roots and sprays thorns.']]},quietling:{b:NE4.quietling.d,a:[['Cling','Dodge-roll or dash to throw it off.']]},
 shardling:{b:NE4.shardling.d,a:[['Split','Becomes two Shardlets.']]},oathsmith:{b:NE4.oathsmith.d,a:[['Vow Anvil','Builds turrets.'],['Hammer','Heavy melee.']]},vowanvil:{b:NE4.vowanvil.d,a:[['Jade volley','Three bolts at a time.']]},gilder:{b:NE4.gilder.d,a:[['Gilding beam','Heals and wards an ally.']]},
 indulgent:{b:NE4.indulgent.d,a:[['Coin purse','Lobbed; leaves burning gilt.']]},absolver:{b:NE4.absolver.d,a:[['Absolve','Raises the fallen once.']]},penitent:{b:NE4.penitent.d,a:[['Whirl','Spinning chains.'],['Reel','Dizzy and exposed after.']]},
 fixedrule:{b:NE4.fixedrule.d,a:[['Rook dash','Straight lines only.'],['Cross judgement','Both axes at once.']]},edict:{b:NE4.edict.d,a:[['Sweeping law','A rotating beam.']]}})}catch(e){}

/* ---------- enemy behaviours ---------- */
const dP=e=>Math.hypot(TX-e.x,TZ-e.z);
AIX.b3hush=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.hc2=(e.hc2===undefined?2.5:e.hc2)-dt;
 if(e.st==='hcast'){faceT(e,dt,4);if(r.armL)r.armL.rotation.x=-2.4;if(r.armR)r.armR.rotation.x=-1.4;if(e.t>.9){const x=e.hx,z=e.hz;hazard(x,z,3.2,5.5,{kind:'hush',dmg:e.dmg*.2,tick:.9,delay:0});sparks.ring(x,RT.terr.H(x,z)+.3,z,0xb9b4ff,30,7,.3,.6);sfx(160,.4,'sine',.05,-60);e.st='idle';e.t=0;e.hc2=7;if(r.armL)r.armL.rotation.x=0}return fin(e)}
 kite(e,dt,dp,{lo:7,hi:11});if(e.hc2<=0&&dp<15){e.st='hcast';e.t=0;[e.hx,e.hz]=leadPt(.6);telegraph(e.hx,e.hz,3.2,.9,null,0xb9b4ff)}else if(e.cd<=0&&dp<14){e.cd=2.6;eproj(e,{n:1,spd:11,col:0xb9b4ff,size:.2,dmg:e.dmg*.7,lead:.2})}fin(e)};
AIX.b3burrow=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.bc=(e.bc===undefined?2:e.bc)-dt;
 if(e.st==='sink'){const k=Math.min(1,e.t/.6);if(r.body)r.body.position.y=e.by0-k*1.2;if(Math.random()<dt*20)sparks.emit(e.x,e.y+.2,e.z,0x6a4428,2,3,.2,.4,-2);if(e.t>.6){e.st='under';e.t=0;e.under=1;e.g.visible=false}return fin(e)}
 if(e.st==='under'){moveToward(e,TX,TZ,7,dt);if(Math.random()<dt*22)sparks.emit(e.x,RT.terr.H(e.x,e.z)+.1,e.z,0x4dffc3,1,2,.2,.4,-1);if(dp<1.6||e.t>2.2){e.st='erupt';e.t=0;e.ex=TX;e.ez=TZ;telegraph(e.ex,e.ez,2.3,.75,null,0x4dffc3)}return fin(e)}
 if(e.st==='erupt'){if(e.t>.75){e.x=e.ex;e.z=e.ez;e.y=RT.terr.H(e.x,e.z);e.g.visible=true;e.under=0;if(r.body)r.body.position.y=e.by0;boomAt(e.x,e.z,2.3,e.dmg,0x4dffc3);hazard(e.x,e.z,2.4,6,{kind:'thorn',dmg:e.dmg*.3});CY.shake=Math.max(CY.shake,.4);e.st='root';e.t=0;e.rn=0}return fin(e)}
 if(e.st==='root'){faceT(e,dt,2);walkAnim(e,dt,0);if(e.t>.5&&e.rn<2&&e.t>.5+e.rn*.9){e.rn++;ringShots(e,8,8,e.dmg*.5,0x4dffc3,'thorn',e.rn*.4)}if(e.t>2.4){e.st='idle';e.t=0;e.bc=5}return fin(e)}
 faceT(e,dt,3);if(dp>2.4){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);
 if(e.bc<=0&&dp>3){e.st='sink';e.t=0}else if(e.cd<=0&&dp<3){e.cd=2;boomAt(e.x+Math.sin(e.f)*1.4,e.z+Math.cos(e.f)*1.4,1.8,e.dmg*.8,0x4dffc3)}fin(e)};
AIX.b3cling=(e,dt,dxp,dzp,dp,D)=>{
 if(e.st==='cling'){P.cling3=TIME+.15;e.x=P.x-Math.sin(P.face)*.35;e.z=P.z-Math.cos(P.face)*.35;e.y=P.y+1.2;e.f=P.face;e.ct=(e.ct||0)-dt;if(e.ct<=0){e.ct=.8;hurtPlayer(e.dmg*.6,e.x,e.z,0,true)}
  if(Math.random()<dt*10)sparks.emit(e.x,e.y+.3,e.z,0xb9b4ff,1,1,.2,.3,0);
  if(P.roll>0||P.dash||P.leap||e.t>3.2||P.dead){e.st='thrown';e.t=0;e.y=RT.terr.H(e.x,e.z);e.kx=-Math.sin(P.face)*10;e.kz=-Math.cos(P.face)*10;e.stun=Math.max(e.stun||0,.9);try{dmgNum(e.x,e.y+1,e.z,'SHAKEN OFF','')}catch(x){}}
  e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;return}
 if(e.st==='thrown'){moveActor(e,e.kx*dt,e.kz*dt,dt,false);if(e.t>.9){e.st='idle';e.t=0;e.cd=2.5}return fin(e)}
 if(e.st==='leap'){const k=Math.min(1,e.t/.45);e.x=e.sx+(e.lx-e.sx)*k;e.z=e.sz+(e.lz-e.sz)*k;e.hop=Math.sin(k*Math.PI)*1.6;if(k>=1){e.hop=0;if(Math.hypot(P.x-e.x,P.z-e.z)<1.4&&!P.dead&&P.roll<=0&&!(typeof TGT!=='undefined'&&TGT)){e.st='cling';e.t=0;e.ct=.4;sfx(700,.1,'sine',.04,-300);try{toast('A <b>Quietling</b> clings to you: dodge to shake it off','bad')}catch(x){}}else{e.st='idle';e.t=0;e.cd=1.6}}return fin(e)}
 faceT(e,dt,10);if(dp>1.2){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);if(e.cd<=0&&dp<4.2){e.st='leap';e.t=0;e.sx=e.x;e.sz=e.z;e.lx=TX;e.lz=TZ}fin(e)};
AIX.b3shard=(e,dt,dxp,dzp,dp,D)=>{if(stIdle(e)&&dp>D.reach+1){e.zz=(e.zz||0)+dt;const side=Math.sin(e.zz*3.2)>0?1:-1;e.side=side*.7}else e.side=0;const r=aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,hit:D.hit,kb:D.kb});e.side=0;return r};
AIX.b3smith=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.sc2=(e.sc2===undefined?3:e.sc2)-dt;
 if(e.st==='build'){faceT(e,dt,2);if(r.body)r.body.position.y=e.by0-.3*Math.min(1,e.t/.5);if(r.armR)r.armR.rotation.x=-2.4+Math.min(1,e.t)*1.8;if(Math.random()<dt*16)sparks.emit(e.bx,RT.terr.H(e.bx,e.bz)+.4,e.bz,0x4dffc3,2,3,.2,.4,-2);
  if(e.t>1.2){const a=spawnEnemy('vowanvil',e.bx,e.bz,'summon',null);if(a){a.aggro=true;a.owner=e;sparks.ring(e.bx,a.y+.3,e.bz,0x4dffc3,22,6,.3,.5)}sfx(240,.3,'square',.05,-60);if(r.body)r.body.position.y=e.by0;e.st='idle';e.t=0;e.sc2=9}return fin(e)}
 if(stIdle(e)&&e.sc2<=0&&dp<16){let n=0;for(const q of ENEM)if(!q.dead&&q.kind==='vowanvil'&&q.owner===e)n++;if(n<2){e.st='build';e.t=0;const a=e.f+(Math.random()<.5?1:-1)*1.1;[e.bx,e.bz]=inArena(e.x+Math.sin(a)*2.4,e.z+Math.cos(a)*2.4);telegraph(e.bx,e.bz,1.2,1.2,null,0x4dffc3);return fin(e)}e.sc2=4}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,slam:1,hit:D.hit,kb:D.kb})};
AIX.b3turret=(e,dt,dxp,dzp,dp,D)=>{faceT(e,dt,3);e.kx=e.kz=0;if(e.cd<=0&&dp<20&&e.aggro){e.cd=2.4;eproj(e,{n:3,spread:.35,spd:12,col:0x4dffc3,size:.2,dmg:e.dmg,oy:.8,lead:.15,sfx:520})}fin(e)};
const killBeam=e=>{if(e.beam){try{RT.root.remove(e.beam)}catch(x){}e.beam=null}};
AIX.b3gild=(e,dt,dxp,dzp,dp,D)=>{flyY(e,dt);e.gt=(e.gt||0)-dt;
 if(e.gt<=0||!e.pat||e.pat.dead||e.pat.hp>=e.pat.max){e.gt=1;let b=null,bf=.98;for(const q of ENEM){if(q===e||q.dead||q.kind==='vowanvil'||q.kind==='gilder')continue;const f=q.hp/q.max,d=Math.hypot(q.x-e.x,q.z-e.z);if(d<16&&f<bf){bf=f;b=q}}e.pat=b}
 const p=e.pat;if(p){const a=Math.atan2(e.x-p.x,e.z-p.z),tx=p.x+Math.sin(a)*3.4,tz=p.z+Math.cos(a)*3.4;moveToward(e,tx,tz,e.spd,dt);e.f+=angd(e.f,FACE(p.x-e.x,p.z-e.z))*Math.min(1,dt*6);
  if(Math.hypot(p.x-e.x,p.z-e.z)<6){p.hp=Math.min(p.max,p.hp+p.max*.055*dt);p.wardT=Math.max(p.wardT||0,.4);if(!e.beam){e.beam=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffe080,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));RT.root.add(e.beam)}
   const y1=e.y+1.6,y2=p.y+p.h*.6,dx=p.x-e.x,dz=p.z-e.z,L=Math.hypot(dx,dz,y2-y1);e.beam.position.set((e.x+p.x)/2,(y1+y2)/2,(e.z+p.z)/2);e.beam.scale.set(.09,.09,L);e.beam.lookAt(p.x,y2,p.z);if(Math.random()<dt*14)sparks.emit(p.x,p.y+p.h*.6,p.z,0xffe080,2,2,.2,.4,1)}else killBeam(e)}
 else{killBeam(e);kite(e,dt,dp,{lo:7,hi:11});if(e.cd<=0&&dp<12){e.cd=3.2;const[x,z]=leadPt(.4);hazard(x,z,1.5,4.5,{kind:'gilt',dmg:e.dmg*.4,delay:.6})}}
 e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f};
AIX.b3lob=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(e.st==='throw'){faceT(e,dt,5);if(r.armL)r.armL.rotation.x=-2.6*Math.min(1,e.t/.45);if(e.t>.5){if(r.armL)r.armL.rotation.x=.4;const n=e.hp<e.max*.5?3:2;for(let i=0;i<n;i++){const[x,z]=i?nearPt(3.5):leadPt(.9),dm=e.dmg;lob(e.x,e.y+2.4,e.z,x,z,1.1,4,'coin',0xffc35a,1.8,()=>{boomAt(x,z,1.8,dm,0xffc35a);hazard(x,z,1.6,5,{kind:'gilt',dmg:dm*.3,delay:0})})}sfx(700,.15,'triangle',.05,-200);e.st='idle';e.t=0;e.cd=2.8+Math.random()}return fin(e)}
 kite(e,dt,dp,{lo:8,hi:13});if(e.cd<=0&&dp<18){e.st='throw';e.t=0}fin(e)};
/* the Absolver remembers allies who fall near it and raises them again */
AIX.b3absolve=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.q=e.q||[];e.nrev=e.nrev||0;
 if(e.st==='absolve'){const c=e.cur;faceT(e,dt,4);if(r.armR)r.armR.rotation.x=-2.6;if(Math.random()<dt*18)sparks.emit(c.x,RT.terr.H(c.x,c.z)+.2+Math.random()*2,c.z,0xff6a8a,1,1.5,.25,.5,2);
  if(e.ab0-e.hp>e.max*.1){e.st='idle';e.t=0;e.cd=1.5;e.stun=Math.max(e.stun||0,1.2);try{dmgNum(e.x,e.y+e.h+.4,e.z,'ABSOLUTION BROKEN','crit')}catch(x){}sparks.ring(c.x,RT.terr.H(c.x,c.z)+.2,c.z,0xffffff,22,6,.3,.5);if(r.armR)r.armR.rotation.x=0;return fin(e)}
  if(e.t>1.7){const h=spawnEnemy(c.kind,c.x,c.z,'pardoned',null);if(h){h.aggro=true;h.hp=h.max=Math.round(h.max*.6);sparks.ring(c.x,h.y+.3,c.z,0xff6a8a,30,7,.3,.6);sparks.emit(c.x,h.y+1,c.z,0xffc35a,20,6,.3,.6,-3);try{dmgNum(c.x,h.y+h.h+.4,c.z,'PARDONED','crit')}catch(x){}}e.nrev++;sfx(520,.4,'sine',.05,260);if(r.armR)r.armR.rotation.x=1;e.st='idle';e.t=0;e.cd=1.2}return fin(e)}
 if(stIdle(e)&&e.q.length&&e.nrev<3){const c=e.q[0];const d=Math.hypot(c.x-e.x,c.z-e.z);if(d>5.5){faceT(e,dt,4);moveToward(e,c.x,c.z,e.spd*1.3,dt);walkAnim(e,dt,e.spd);return fin(e)}e.q.shift();e.cur=c;e.st='absolve';e.t=0;e.ab0=e.hp;telegraph(c.x,c.z,1.6,1.7,null,0xff6a8a);return fin(e)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,hit:D.hit,kb:D.kb})};
{const _k=killEnemy;killEnemy=function(e){const ok=e&&!e.dead&&!e.boss&&e.tag!=='pardoned'&&e.tag!=='split'&&!['absolver','vowanvil','shardlet','quietling'].includes(e.kind);const x=e&&e.x,z=e&&e.z,k=e&&e.kind,splits=e&&!e.dead&&e.kind==='shardling';
 if(e)killBeam(e);if(e&&e.sweep){try{RT.root.remove(e.sweep.m)}catch(x){}e.sweep=null}if(e&&e.st==='cling'){e.st='idle'}
 const r=_k.apply(this,arguments);try{if(ok)for(const q of ENEM)if(!q.dead&&q.kind==='absolver'&&Math.hypot(q.x-x,q.z-z)<13&&(q.q||(q.q=[])).length<3){q.q.push({kind:k,x,z});break}
  if(splits)for(const s of[-1,1]){const h=spawnEnemy('shardlet',x+s*.8,z+s*.4,'split',null);if(h){h.aggro=true;h.kx=s*6;sparks.emit(x,h.y+.6,z,0xff8a3a,8,4,.2,.4,-2)}}}catch(x){}return r}}
AIX.b3spin=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(e.st==='swind'){faceT(e,dt,6);if(r.armL)r.armL.rotation.z=.8*Math.min(1,e.t/.5);if(r.armR)r.armR.rotation.z=-.8*Math.min(1,e.t/.5);if(e.t>.5){e.st='spin';e.t=0;e.wt=0}return fin(e)}
 if(e.st==='spin'){moveToward(e,TX,TZ,e.spd*1.25,dt);e.f+=dt*16;if(r.armL){r.armL.rotation.z=1.5;r.armR.rotation.z=-1.5}e.wt-=dt;if(e.wt<=0){e.wt=.4;if(Math.hypot(TX-e.x,TZ-e.z)<2.3+P.r&&Math.abs(P.y-e.y)<2)hurtPlayer(e.dmg,e.x,e.z,7);sparks.ring(e.x,e.y+1.2,e.z,0xff6a8a,14,5,.2,.3);sfx(300+Math.random()*80,.06,'square',.03,-80)}
  if(e.t>2.4){e.st='dizzy';e.t=0;e.expo=TIME+1.8;try{dmgNum(e.x,e.y+e.h+.4,e.z,'REELING','crit')}catch(x){}if(r.armL){r.armL.rotation.z=0;r.armR.rotation.z=0}}e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;return}
 if(e.st==='dizzy'){e.f+=dt*2*Math.sin(e.t*5);if(Math.random()<dt*8)sparks.emit(e.x,e.y+e.h+.2,e.z,0xffe6a0,1,1,.2,.3,0);if(e.t>1.8){e.st='idle';e.t=0;e.cd=2.2}return fin(e)}
 faceT(e,dt,6);if(dp>2){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);if(e.cd<=0&&dp<5.5){e.st='swind';e.t=0}fin(e)};
AIX.b3rook=(e,dt,dxp,dzp,dp,D)=>{flyY(e,dt);
 if(e.st==='rdash'){const k=Math.min(1,e.t/.55);e.x=e.sx+(e.dx-e.sx)*k;e.z=e.sz+(e.dz-e.sz)*k;lineUpd(e,0);if(Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.6&&!e.hitC&&Math.abs(P.y-e.y)<3)e.hitC=hurtPlayer(e.dmg,e.x,e.z,10)?1:0;if(k>=1){cleanTele(e);e.st='idle';e.t=0;e.cd=Math.max(e.cd,.6)}e.g.position.set(e.x,e.y,e.z);return}
 if(e.st==='rtele'){lineUpd(e,e.t/.6);if(e.t>.6){e.st='rdash';e.t=0;e.hitC=0}return fin(e)}
 if(e.st==='judge'){if(e.t>1.1){const dm=e.dmg*.9;for(let q=0;q<4;q++){const a=q*Math.PI/2;lineOf(e,a,6,2.1,1.1,.02,.05,dm,0xffe6a0);hzLine(e.x,e.z,a,6,2.1,.9,3.5,{kind:'rule',dmg:e.dmg*.25,delay:.4})}CY.shake=Math.max(CY.shake,.5);sfx(90,.4,'sawtooth',.07,-20);e.st='idle';e.t=0;e.cd=2.6}return fin(e)}
 e.f+=dt*.4;const ax=Math.abs(TX-e.x),az=Math.abs(TZ-e.z);
 if(e.cd<=0&&dp<16){if(ax<1.6||az<1.6){e.st='judge';e.t=0;for(let q=0;q<4;q++){const a=q*Math.PI/2;for(let i=1;i<=6;i++)telegraph(e.x+Math.sin(a)*i*2.1,e.z+Math.cos(a)*i*2.1,1.1,1.1,null,0xffe6a0)}}
  else{e.st='rtele';e.t=0;e.sx=e.x;e.sz=e.z;if(ax<az){e.dx=e.x;[,e.dz]=inArena(0,TZ);e.f=TZ>e.z?0:Math.PI}else{[e.dx]=inArena(TX,0);e.dz=e.z;e.f=TX>e.x?Math.PI/2:-Math.PI/2}e.tele=lineTele(Math.hypot(e.dx-e.x,e.dz-e.z)+1,1.4)}}
 fin(e)};
AIX.b3sweep=(e,dt,dxp,dzp,dp,D)=>{e.sw=(e.sw===undefined?3:e.sw)-dt;
 if(e.st==='sweep'){flyY(e,dt);const S_=e.sweep;S_.a+=S_.dir*1.55*dt;S_.m.position.set(e.x,RT.terr.H(e.x,e.z)+.6,e.z);S_.m.rotation.y=S_.a;S_.m.material.opacity=.55+Math.sin(e.t*12)*.15;e.f=S_.a;
  const dx=P.x-e.x,dz=P.z-e.z,al=dx*Math.sin(S_.a)+dz*Math.cos(S_.a),pe=Math.abs(dx*Math.cos(S_.a)-dz*Math.sin(S_.a)),air=P.y-RT.terr.H(P.x,P.z)>.8;
  if(e.t>.6&&al>0&&al<11.5&&pe<.8&&!air&&P.roll<=0){if(!S_.ht||TIME-S_.ht>.6){S_.ht=TIME;hurtPlayer(e.dmg,e.x,e.z,7)}}
  if(e.t>3.4){try{RT.root.remove(S_.m)}catch(x){}e.sweep=null;e.st='idle';e.t=0;e.sw=7}e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;return}
 kite(e,dt,dp,{lo:7,hi:11});
 if(e.sw<=0&&dp<11){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,11.5).translate(0,5.75,0).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));RT.root.add(m);
  e.sweep={m,a:FACE(TX-e.x,TZ-e.z)+(Math.random()<.5?1.4:-1.4),dir:Math.random()<.5?1:-1};e.st='sweep';e.t=0;sfx(400,.5,'sawtooth',.04,200);try{toast('An <b>Edict</b> sweeps the floor: jump or roll through the beam','bad')}catch(x){}}
 else if(e.cd<=0&&dp<14){e.cd=2.4;eproj(e,{n:1,spd:10,col:0xffe6a0,size:.24,dmg:e.dmg*.7,lead:.2})}fin(e)};
/* damage rules: a burrowed Briar can't be hit; a clinging Quietling drops off when hurt; Venial's seal turns your hits into his healing */
{const _h=hurtEnemy;hurtEnemy=function(e,d,dx,dz,kb,crit){
 if(e&&e.under){if(!e._ut||TIME-e._ut>.4){e._ut=TIME;try{dmgNum(e.x,RT.terr.H(e.x,e.z)+1,e.z,'BURROWED','')}catch(x){}}return}
 if(e&&e.kind==='venial'&&P.mark3>TIME&&!e.dead&&!(typeof AKC!=='undefined'&&AKC)){const g=Math.round(d*.8);e.hp=Math.min(e.max,e.hp+g);try{dmgNum(e.x,e.y+e.h+.4,e.z,'PARDON PAID +'+g,'heal');updateBoss(e)}catch(x){}sparks.emit(e.x,e.y+e.h*.6,e.z,0xff6a8a,6,4,.2,.3,1);return}
 const r=_h.apply(this,arguments);try{if(e&&e.st==='cling'&&!e.dead){e.st='thrown';e.t=0;e.y=RT.terr.H(e.x,e.z);e.kx=(dx||0)*8;e.kz=(dz||0)*8}}catch(x){}return r}}

/* ---------- boss moves · Silentia ---------- */
const silPhase=e=>{};
Object.assign(BM,{
 b3bell:{T:1.0,start(e){e.tx=e.x+Math.sin(e.f)*3.4;e.tz=e.z+Math.cos(e.f)*3.4;telegraph(e.tx,e.tz,3.6,1,null,e.hc)},tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.8*Math.min(1,e.t/.9)},
  fire(e){boomAt(e.tx,e.tz,3.6,e.dmg,e.hc,e.y);hazard(e.tx,e.tz,3,4.5,{kind:'hush',dmg:e.dmg*.15,tick:.9,delay:.2});CY.shake=.7;sfx(200,.6,'sine',.07,-80);if(e.rig.armR)e.rig.armR.rotation.x=1},cd:h=>h<.5?1:1.4},
 b3thorns:{T:.9,start(e){const dm=e.dmg*.7;for(const o of[-.4,0,.4]){lineOf(e,e.f+o,6,2.3,1.3,.9,.1,dm,0x4dffc3);hzLine(e.x,e.z,e.f+o,6,2.3,1.2,6,{kind:'thorn',dmg:e.dmg*.22,delay:1,stagger:.1})}},tick(e,dt){faceT(e,dt,5);if(e.rig.armL)e.rig.armL.rotation.x=-2.2},fire(e){sfx(140,.4,'sawtooth',.06,-40);CY.shake=.5},cd:()=>1.3},
 b3hedge:{T:1.6,start(e){const cx=TX,cz=TZ,gap=Math.random()*TAU,N=14;e.hx=cx;e.hz=cz;for(let i=0;i<N;i++){const a=i/N*TAU;if(Math.abs(angd(a,gap))<.5)continue;const x=cx+Math.sin(a)*4.8,z=cz+Math.cos(a)*4.8;hazard(x,z,1.15,7,{kind:'thorn',dmg:e.dmg*.3,delay:.2})}
   telegraph(cx,cz,4.2,1.6,()=>boomAt(cx,cz,4.2,e.dmg*1.1,0x4dffc3),0x4dffc3);try{toast('<b>Silentia</b> raises a hedge: find the gap!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8;if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){CY.shake=.6;sfx(80,.5,'sawtooth',.08,-20)},cd:()=>1.4},
 b3hushfield:{T:.9,start(e){const pts=[leadPt(.5),nearPt(6),nearPt(7)];for(const[x,z]of pts){telegraph(x,z,3,.9,null,0xb9b4ff);hazard(x,z,3,5.5,{kind:'hush',dmg:e.dmg*.15,tick:.9,delay:.9})}},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.6},fire(e){sfx(160,.6,'sine',.06,-60);sparks.ring(e.x,e.y+3,e.z,0xb9b4ff,30,7,.3,.6)},cd:()=>1.2},
 b3quiet:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['quietling','quietling','quietling'],3,0xb9b4ff)},cd:()=>1.2},
 b3petals:{T:.6,tick(e,dt){faceT(e,dt,3)},fire(e){e.pa=Math.random()*TAU;e.pt=0},act:2.4,actTick(e,dt){e.pt-=dt;if(e.pt<=0){e.pt=.18;e.pa+=.42;for(let i=0;i<3;i++)rshot(e,e.pa+i*TAU/3,8,e.dmg*.4,i%2?0xb9b4ff:0x4dffc3,'petal')}},cd:()=>1.2}});
/* ---------- Magnifex ---------- */
const magPhase=e=>{if(!e.ph2&&e.hp/e.max<.45){e.ph2=1;try{B3.magPlates(e.rig,false)}catch(x){}e.spd*=1.4;e.spd0=e.spd;e.arm=Math.round((e.arm||0)*.3);try{toast('<b>Magnifex</b> drops its plating: smaller, faster, honest!','bad')}catch(x){}
 for(let i=0;i<8;i++){const a=i/8*TAU;hazard(e.x+Math.sin(a)*4,e.z+Math.cos(a)*4,1.4,8,{kind:'gold',dmg:e.dmg*.3,delay:.3})}sparks.ring(e.x,e.y+2,e.z,0xffc35a,50,10,.3,.8);CY.shake=1;sfx(70,.8,'sawtooth',.09,-30)}};
Object.assign(BM,{
 b3maul:{T:1.1,start(e){magPhase(e);e.tx=e.x+Math.sin(e.f)*3.6;e.tz=e.z+Math.cos(e.f)*3.6;telegraph(e.tx,e.tz,4,1.1,null,0xffc35a)},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.9*Math.min(1,e.t/1)},
  fire(e){boomAt(e.tx,e.tz,4,e.dmg,0xffc35a,e.y);hazard(e.tx,e.tz,2.6,7,{kind:'gold',dmg:e.dmg*.3,delay:.2});shockwave(e.tx,e.tz,10,14,e.dmg*.45,0xffb040,e.y);CY.shake=1;HS=.06;sfx(50,.6,'sawtooth',.1,-20);if(e.rig.armR)e.rig.armR.rotation.x=1},cd:h=>h<.45?.9:1.5},
 b3pour:{T:.9,start(e){magPhase(e);const dm=e.dmg*.65;lineOf(e,e.f,7,2.2,1.4,.9,.12,dm,0xffb040);hzLine(e.x,e.z,e.f,7,2.2,1.5,6,{kind:'gold',dmg:e.dmg*.28,delay:1,stagger:.12})},tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-2},fire(e){sfx(120,.6,'sawtooth',.06,-30)},cd:()=>1.3},
 b3anvils:{T:.8,start(e){magPhase(e);for(let i=0;i<6;i++){const[x,z]=i?nearPt(7):leadPt(.8),dm=e.dmg*.8,gold=i%2===0;lob(x+(Math.random()-.5)*2,RT.terr.H(x,z)+14,z,x,z,1.1+i*.12,.1,'ingot',0x2e2a30,2.1,()=>{boomAt(x,z,2.1,dm,0xffc35a);if(gold)hazard(x,z,1.6,6,{kind:'gold',dmg:dm*.3,delay:0})})}try{toast('Anvils fall from the cranes!','bad')}catch(x){}},
  tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8},fire(e){sfx(300,.3,'square',.05,-100)},cd:()=>1.3},
 b3gesture:{T:2.0,start(e){magPhase(e);telegraph(e.x,e.z,6,2,null,0xffc35a);try{toast('<b>The Grand Gesture</b>: jump the waves!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,2);if(e.rig.armR)e.rig.armR.rotation.x=-3;if(e.rig.armL)e.rig.armL.rotation.x=-3;if(Math.random()<dt*30)sparks.emit(e.x,e.y+e.h,e.z,0xffc35a,2,4,.3,.6,2)},
  fire(e){boomAt(e.x,e.z,6,e.dmg*1.2,0xffc35a,e.y);e.w2=0;shockwave(e.x,e.z,9,24,e.dmg*.55,0xffc35a,e.y);CY.shake=1.2;HS=.08;sfx(40,.8,'sawtooth',.1,-20)},act:1.6,actTick(e){if(e.t>2.5&&e.w2===0){e.w2=1;shockwave(e.x,e.z,10,24,e.dmg*.55,0xfff0c0,e.y)}if(e.t>3.1&&e.w2===1){e.w2=2;shockwave(e.x,e.z,11,24,e.dmg*.55,0xffb040,e.y)}},cd:()=>1.8},
 b3smiths:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['oathsmith','shardling','shardling'],3,0xffc35a)},cd:()=>1.2},
 b3rush:{T:.7,start(e){e.dir=FACE(TX-e.x,TZ-e.z);e.f=e.dir;e.tele=lineTele(14,2.4)},tick(e,dt){lineUpd(e,e.t/.7)},fire(e){cleanTele(e);e.hitC=0;e.trT=0},act:.8,actTick(e,dt){moveActor(e,Math.sin(e.dir)*18*dt,Math.cos(e.dir)*18*dt,dt,false);e.trT-=dt;if(e.trT<=0){e.trT=.12;hazard(e.x,e.z,1.3,5,{kind:'gold',dmg:e.dmg*.25,delay:.15})}
  if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.8&&Math.abs(P.y-e.y)<2.5)e.hitC=hurtPlayer(e.dmg,e.x,e.z,12)?1:0},cd:()=>1}});
/* ---------- Venial ---------- */
Object.assign(BM,{
 b3coins:{T:.7,tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-2.4},fire(e){const n=e.hp/e.max<.5?7:5;for(let i=0;i<n;i++){const[x,z]=i?nearPt(6):leadPt(.9),dm=e.dmg*.75;lob(e.x,e.y+3,e.z,x,z,1.1+i*.08,5,'coin',0xffc35a,1.9,()=>{boomAt(x,z,1.9,dm,0xffc35a);hazard(x,z,1.6,5,{kind:'gilt',dmg:dm*.3,delay:0})})}sfx(800,.2,'triangle',.05,-300)},cd:()=>1.2},
 b3seal:{T:1.2,tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){P.mark3=TIME+4.2;try{toast('<b>Seal of Pardon</b>: every hit you land heals Venial. <b>Stop attacking</b> for 4 seconds!','bad');titleCard('SEAL OF PARDON','Stop attacking','Your blows pay for his forgiveness')}catch(x){}sparks.ring(P.x,P.y+2.4,P.z,0xff6a8a,30,5,.3,.6);sfx(300,.6,'sine',.07,300)},cd:()=>1.3},
 b3toll:{T:.9,tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8;if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){shockwave(e.x,e.z,8,20,e.dmg*.55,0xff6a8a,e.y);ringShots(e,12,9,e.dmg*.4,0xffc35a,'coin');e.n2=0;sfx(220,.8,'sine',.08,-40);CY.shake=.5},act:1,actTick(e){if(e.t>1.5&&!e.n2){e.n2=1;shockwave(e.x,e.z,9,20,e.dmg*.55,0xffc35a,e.y);ringShots(e,12,9,e.dmg*.4,0xff6a8a,'coin',.26)}},cd:()=>1.4},
 b3ledger:{T:1.0,start(e){const cx=TX,cz=TZ,a0=Math.random()*Math.PI/2;for(let q=0;q<4;q++){const a=a0+q*Math.PI/2;for(let i=0;i<5;i++){const x=cx+Math.sin(a)*i*1.8,z=cz+Math.cos(a)*i*1.8;telegraph(x,z,1,1,null,0xff4a6a)}hzLine(cx-Math.sin(a)*1.8,cz-Math.cos(a)*1.8,a,5,1.8,1,5,{kind:'wax',dmg:e.dmg*.25,delay:1})}telegraph(cx,cz,1.6,1,()=>boomAt(cx,cz,1.6,e.dmg*.8,0xff4a6a),0xff4a6a)},
  tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-1.8},fire(e){sfx(180,.4,'square',.05,-80)},cd:()=>1.3},
 b3glide:{T:.5,start(e){const a=FACE(TX-e.x,TZ-e.z)+(Math.random()<.5?1.6:-1.6);[e.gx,e.gz]=inArena(TX+Math.sin(a)*9,TZ+Math.cos(a)*9);e.sx=e.x;e.sz=e.z},tick(e,dt){faceT(e,dt,3)},fire(e){e.trT=0},act:1.1,
  actTick(e,dt){const k=Math.min(1,(e.t-.5)/1.1);e.x=e.sx+(e.gx-e.sx)*k;e.z=e.sz+(e.gz-e.sz)*k;e.trT-=dt;if(e.trT<=0){e.trT=.14;hazard(e.x,e.z,1.3,5,{kind:'gilt',dmg:e.dmg*.25,delay:.2})}if(k>=1)return 1},cd:()=>.8},
 b3choir:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['penitent','penitent','absolver'],3,0xff6a8a);try{toast('<b>Venial</b> calls his choir of the pardoned','bad')}catch(x){}},cd:()=>1.2}});
/* ---------- Absolon: a fixed rule, then the scales break ---------- */
const ARULE=['b3rverdict','b3rcross','b3rprec','b3rweigh'],ARULEN={b3rverdict:'VERDICT',b3rcross:'CROSS',b3rprec:'PRECEDENT',b3rweigh:'WEIGHING'};
const absoPhase=e=>{const f=e.hp/e.max;
 if(!e.ph2&&f<.6){e.ph2=1;e.praxT=4;try{B3.absoBreak(e.rig,true)}catch(x){}try{titleCard('THE SCALES BREAK','Aequivar joins the trial','"I set you down. I will help you stand up differently."');toast('<b>Aequivar</b> joins the fight: when Praxis falls on Absolon, <b>strike!</b>','good')}catch(x){}CY.shake=1;sfx(60,1,'sawtooth',.09,30);sparks.ring(e.x,e.y+3,e.z,0xffc35a,50,11,.3,.8)}
 if(!e.ph3&&f<.25){e.ph3=1;e.spd*=1.25;e.spd0=e.spd;try{toast('<b>Absolon</b> tries to revise itself all at once…','bad')}catch(x){}sparks.ring(e.x,e.y+3,e.z,0xff3a1a,50,11,.3,.8)}};
{const _bp=bossPick;bossPick=function(e,D,dp,hpf){if(e&&e.kind==='absolon'){absoPhase(e);if(!e.ph2){const k=ARULE[(e.ri||0)%4];e.ri=(e.ri||0)+1;const nx=ARULEN[ARULE[e.ri%4]];try{dmgNum(e.x,e.y+e.h+1,e.z,'THE RULE · NEXT: '+nx,'')}catch(x){}return D.moves.find(m=>m[0]===k)||[k,1,{}]}}return _bp.apply(this,arguments)}}
const absoRule=(e,k)=>({b3rverdict(){e.tx=e.x+Math.sin(e.f)*3.8;e.tz=e.z+Math.cos(e.f)*3.8;telegraph(e.tx,e.tz,4.6,1.1,()=>{boomAt(e.tx,e.tz,4.6,e.dmg,0xffe6a0,e.y);hazard(e.tx,e.tz,2.4,4,{kind:'rule',dmg:e.dmg*.25})},0xffe6a0)},
 b3rcross(){const cx=TX,cz=TZ;for(let q=0;q<4;q++){const a=q*Math.PI/2+(e.ph3?Math.PI/4:0);for(let i=0;i<7;i++){const x=cx+Math.sin(a)*i*2,z=cz+Math.cos(a)*i*2;if(q>0&&i===0)continue;telegraph(x,z,1.2,1.1,()=>boomAt(x,z,1.2,e.dmg*.8,0xffe6a0),0xffe6a0)}hzLine(cx,cz,a,6,2,1,4,{kind:'rule',dmg:e.dmg*.22,delay:1.2})}},
 b3rweigh(){const a=Math.random()*TAU,x1=TX+Math.sin(a)*1.8,z1=TZ+Math.cos(a)*1.8,x2=TX-Math.sin(a)*1.8,z2=TZ-Math.cos(a)*1.8,dm=e.dmg;telegraph(x1,z1,3.8,1.3,()=>{boomAt(x1,z1,3.8,dm,0xffc35a);hazard(x1,z1,3,5,{kind:'sun',dmg:dm*.25})},0xffc35a);telegraph(x2,z2,3.8,2.2,()=>{boomAt(x2,z2,3.8,dm,0xff3a1a);hazard(x2,z2,3,5,{kind:'ember',dmg:dm*.25})},0xff3a1a)}})[k]();
Object.assign(BM,{
 b3rverdict:{T:1.1,start(e){absoRule(e,'b3rverdict')},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.9*Math.min(1,e.t/1)},fire(e){CY.shake=.9;HS=.05;sfx(55,.6,'sawtooth',.09,-20);if(e.rig.armR)e.rig.armR.rotation.x=1},cd:h=>h<.25?.8:1.2},
 b3rcross:{T:1.1,start(e){absoRule(e,'b3rcross')},tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8;if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){CY.shake=.6;sfx(90,.5,'sawtooth',.07,-20)},cd:()=>1.2},
 b3rprec:{T:.6,start(e){e.jn=0},tick(e,dt){faceT(e,dt,4)},fire(e){e.jt=0},act:3,actTick(e,dt){e.jt-=dt;if(e.jt<=0&&e.jn<3){e.jt=.95;e.jn++;const x=TX,z=TZ,dm=e.dmg*.85;telegraph(x,z,3,.8,()=>{e.x=x;e.z=z;e.y=RT.terr.H(x,z);boomAt(x,z,3,dm,0xffe6a0,e.y);shockwave(x,z,9,10,dm*.4,0xffe6a0,e.y);hazard(x,z,1.8,4,{kind:'rule',dmg:dm*.2});CY.shake=.8},0xffe6a0)}if(e.jn>=3&&e.jt<=-.1)return 1},cd:()=>1.2},
 b3rweigh:{T:1.0,start(e){absoRule(e,'b3rweigh')},tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-1.8},fire(e){sfx(520,.5,'sine',.05,-260)},cd:()=>1.4},
 b3revise:{T:1.2,start(e){absoPhase(e);const a=ARULE.filter(k=>k!=='b3rprec');const k1=a[Math.floor(Math.random()*a.length)];let k2=a[Math.floor(Math.random()*a.length)];if(k2===k1)k2=a[(a.indexOf(k1)+1)%a.length];absoRule(e,k1);absoRule(e,k2);try{dmgNum(e.x,e.y+e.h+1,e.z,'REVISING: '+ARULEN[k1]+' + '+ARULEN[k2],'crit')}catch(x){}},
  tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.8;if(e.rig.armL)e.rig.armL.rotation.x=-2.8},fire(e){CY.shake=.8;sfx(70,.6,'sawtooth',.08,-20)},cd:()=>1.4},
 b3edicts:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['edict','fixedrule'],2,0xffe6a0)},cd:()=>1.2},
 b3yinyang:{T:1.4,start(e){const a0=FACE(TX-e.x,TZ-e.z);for(const[side,col,kd,t0]of[[0,0xffc35a,'sun',1.4],[Math.PI,0xff3a1a,'ember',2.6]])for(let rr=3;rr<=13;rr+=3.3)for(let j=-2;j<=2;j++){const a=a0+side+j*.55,x=e.x+Math.sin(a)*rr,z=e.z+Math.cos(a)*rr;const dm=e.dmg*.7;telegraph(x,z,1.7,t0,()=>{boomAt(x,z,1.7,dm,col);if((j+rr)%2<1)hazard(x,z,1.4,3.5,{kind:kd,dmg:dm*.25})},col)}
   try{toast('Sun, then ember: <b>switch sides!</b>','bad')}catch(x){}},tick(e,dt){faceT(e,dt,2);if(e.rig.armR)e.rig.armR.rotation.x=-3;if(e.rig.armL)e.rig.armL.rotation.x=-3},fire(e){sfx(330,.8,'sine',.07,-120)},cd:()=>1.4}});
/* Aequivar fights beside you after the scales break: Praxis falls on Absolon and stuns it */
function praxisAssist(e,dt){if(!e.ph2||e.dead||e.act||P.dead)return;e.praxT=(e.praxT||10)-dt;if(e.praxT>0)return;e.praxT=13;const x=e.x,z=e.z;
 lob(x+6,RT.terr.H(x,z)+16,z+4,x,z,1.3,.1,'glyph',0xffc35a,3.4,()=>{if(e.dead)return;boomAt(x,z,0,0,0xffc35a);sparks.ring(x,RT.terr.H(x,z)+.4,z,0xffc35a,40,9,.3,.7);sparks.ring(x,RT.terr.H(x,z)+.6,z,0xff3a1a,30,7,.3,.6);
  if(Math.hypot(e.x-x,e.z-z)<4.5&&!e.invuln){try{hurtEnemy(e,e.max*.035,0,0,0,true)}catch(q){}e.stun=Math.max(e.stun||0,2.2);e.expo=TIME+3.2;try{dmgNum(e.x,e.y+e.h+1,e.z,'PRAXIS! STRIKE NOW','crit')}catch(q){}}CY.shake=1;HS=.08;sfx(50,.8,'sawtooth',.1,-20)});
 try{toast('<b>Aequivar</b>: "Praxis — now!"','good')}catch(q){}}

/* ---------- old bosses leave their ground behind too ---------- */
const wrapFire=(k,fn)=>{const B=BM[k];if(!B)return;const f=B.fire;B.fire=function(e){const r=f.apply(this,arguments);try{fn(e)}catch(x){console.warn('[b3 hz]',x)}return r}};
wrapFire('b3quake',e=>{for(const o of[-.45,0,.45])hzLine(e.x,e.z,e.f+o,5,2.4,1,5,{kind:'ember',dmg:e.dmg*.2,delay:.4,stagger:.12})});
wrapFire('b3chorus',e=>{hazard(e.x,e.z,4,4.5,{kind:'echo',dmg:e.dmg*.18,delay:.3})});
wrapFire('b3echofan',e=>{const[x,z]=leadPt(.5);hazard(x,z,2.2,5,{kind:'echo',dmg:e.dmg*.18,delay:.5})});
wrapFire('b3cleave',e=>{for(let i=0;i<6;i++){const a=i/6*TAU;hazard(e.x+Math.sin(a)*5.5,e.z+Math.cos(a)*5.5,1.4,5,{kind:e.ph2?'ember':'sun',dmg:e.dmg*.22,delay:.3})}});
wrapFire('b3balance',e=>{const[x,z]=leadPt(0);hazard(x,z,2.6,5,{kind:e.ph2?'ember':'sun',dmg:e.dmg*.2,delay:2.6})});
wrapFire('b3dive',e=>{});

/* ---------- FRENZY and ENRAGED for every Book III boss ---------- */
const PH3={promissor:['The Door Swings Open','The Promise Collapses'],polyphon:['Every Voice at Once','The Last Chorus'],aequivar:['The Wheel Turns','Perfect Judgement'],silentia:['The Garden Overgrows','The Last Silence'],
 magnifex:['The Promise Grows','Everything I Said I’d Do'],venial:['The Price Goes Up','Paid in Full'],absolon:['The Rule Bends','Judgement Without Appeal']};
const PLAN3={n:[[['haste',.55],['rage',.28]],[['haste',.68],['rage',.4]],[['rage',.76],['haste',.52],['rage',.26]]],
 f:[[['haste',.6],['rage',.3]],[['rage',.8],['haste',.56],['rage',.36],['haste',.16]],[['rage',.85],['haste',.66],['rage',.46],['haste',.28],['rage',.12]]]};
function phases3(e){const nm=PH3[e.kind];if(!nm)return null;const fin=e.kind==='absolon',L=(PLAN3[fin?'f':'n'])[e.lvI===undefined?1:e.lvI]||[];
 return L.map(([t,at])=>({type:t,at,fin,name:(t==='haste'?'FRENZY · ':'ENRAGED · ')+nm[t==='haste'?0:1].toUpperCase(),sub:t==='haste'?'Hasted — it strikes from every side':'Invulnerable — survive the barrage, then break the shield'}))}
{const _s=spawnEnemy;spawnEnemy=function(kind){const e=_s.apply(this,arguments);try{if(e&&e.boss&&PH3[e.kind]&&e.dd){const p=phases3(e);if(p){e.phases=p;e.phI=0}}}catch(x){}return e}}
/* each boss's own barrage on top of the standard one, and its own projectile */
const OVL={
 promissor:{rage(e,A){if(A.c1<=0){A.c1=1.5;ringShots(e,10,8.5,e.dmg*.35,0xe7924e,'key')}if(A.c2<=0){A.c2=2.4;const a=FACE(TX-e.x,TZ-e.z)+(Math.random()-.5);hzLine(e.x,e.z,a,6,2.2,1,5,{kind:'ember',dmg:e.dmg*.22,delay:.6,stagger:.08});lineOf(e,a,6,2.2,1.1,.6,.08,e.dmg*.6,0xff8a3a)}},
  haste(e,A){if(A.c1<=0){A.c1=2.2;const[x,z]=leadPt(.6);hazard(x,z,1.8,4.5,{kind:'ember',dmg:e.dmg*.22,delay:.6});telegraph(x,z,1.8,.6,null,0xff8a3a)}}},
 polyphon:{rage(e,A){if(A.c1<=0){A.c1=1.1;ringShots(e,10,8,e.dmg*.32,(A.n=(A.n||0)+1)%2?0xd78bff:0xffffff,'torus')}if(A.c2<=0){A.c2=2;const[x,z]=nearPt(8);hazard(x,z,2.2,5,{kind:'echo',dmg:e.dmg*.2,delay:.7});telegraph(x,z,2.2,.7,null,0xd78bff)}},
  haste(e,A){if(A.c1<=0){A.c1=2.4;const[x,z]=leadPt(.5);hazard(x,z,2,4.5,{kind:'echo',dmg:e.dmg*.2,delay:.6});telegraph(x,z,2,.6,null,0xd78bff)}}},
 aequivar:{rage(e,A){if(A.c1<=0){A.c1=1.3;A.n=(A.n||0)+1;const c=A.n%2?0xffc35a:0xff3a1a,a0=Math.random()*TAU;for(let i=0;i<8;i++)rshot(e,a0+i*Math.PI/8*(A.n%2?1:-1)+(A.n%2?0:Math.PI),8.5,e.dmg*.35,c,'orb')}if(A.c2<=0){A.c2=2;const[x,z]=nearPt(7);hazard(x,z,2.4,5,{kind:A.n%2?'sun':'ember',dmg:e.dmg*.22,delay:.7});telegraph(x,z,2.4,.7,null,0xffb070)}},
  haste(e,A){if(A.c1<=0){A.c1=2;const[x,z]=leadPt(.6);hazard(x,z,2,4.5,{kind:Math.random()<.5?'sun':'ember',dmg:e.dmg*.22,delay:.6});telegraph(x,z,2,.6,null,0xffb070)}}},
 silentia:{rage(e,A){if(A.c1<=0){A.c1=1.6;const[x,z]=nearPt(8);hazard(x,z,3,5,{kind:'hush',dmg:e.dmg*.15,tick:.9,delay:.8});telegraph(x,z,3,.8,null,0xb9b4ff)}if(A.c2<=0){A.c2=1.2;ringShots(e,9,7.5,e.dmg*.32,0x4dffc3,'thorn')}},
  haste(e,A){if(A.c1<=0){A.c1=1.8;const[x,z]=leadPt(.7);hazard(x,z,1.6,6,{kind:'thorn',dmg:e.dmg*.22,delay:.5});telegraph(x,z,1.6,.5,null,0x4dffc3)}}},
 magnifex:{rage(e,A){if(A.c1<=0){A.c1=.95;const[x,z]=Math.random()<.5?leadPt(.6):nearPt(8),dm=e.dmg*.6;lob(x,RT.terr.H(x,z)+12,z,x,z,1,.1,'ingot',0xffb040,1.9,()=>{boomAt(x,z,1.9,dm,0xffb040);hazard(x,z,1.5,5,{kind:'gold',dmg:dm*.3,delay:0})})}if(A.c2<=0){A.c2=.2;A.sa=(A.sa||0)+.5;rshot(e,A.sa,8,e.dmg*.3,0xffc35a,'ingot');rshot(e,A.sa+Math.PI,8,e.dmg*.3,0xffc35a,'ingot')}},
  haste(e,A){if(A.c1<=0){A.c1=.35;hazard(e.x,e.z,1.4,4,{kind:'gold',dmg:e.dmg*.22,delay:.3})}}},
 venial:{rage(e,A){if(A.c1<=0){A.c1=1.2;const[x,z]=leadPt(.8),dm=e.dmg*.6;lob(e.x,e.y+3,e.z,x,z,1.1,5,'coin',0xffc35a,1.8,()=>{boomAt(x,z,1.8,dm,0xffc35a);hazard(x,z,1.5,5,{kind:'gilt',dmg:dm*.3,delay:0})})}if(A.c2<=0){A.c2=.9;A.sa=(A.sa||0)+.3;ringShots(e,6,8,e.dmg*.3,0xff6a8a,'coin',A.sa)}},
  haste(e,A){if(A.c1<=0){A.c1=.3;hazard(e.x,e.z,1.3,4.5,{kind:'gilt',dmg:e.dmg*.22,delay:.3})}}},
 absolon:{rage(e,A){if(A.c1<=0){A.c1=2;const cx=TX,cz=TZ,off=(A.n=(A.n||0)+1)%2?0:Math.PI/4;for(let q=0;q<4;q++){const a=q*Math.PI/2+off;lineOf({x:cx,z:cz},a,5,2,1.1,.8,.04,e.dmg*.6,0xffe6a0);hzLine(cx,cz,a,5,2,1,3.5,{kind:'rule',dmg:e.dmg*.2,delay:.9})}}
   if(A.c2<=0){A.c2=.16;A.sa=(A.sa||0)+.37;rshot(e,A.sa,8,e.dmg*.3,(Math.floor(A.sa*2))%2?0xffc35a:0xff3a1a,'glyph')}},
  haste(e,A){if(A.c1<=0){A.c1=1.8;const[x,z]=leadPt(.5);const a=Math.random()<.5?0:Math.PI/2;for(const s of[0,Math.PI])hzLine(x,z,a+s,3,1.8,.9,3.5,{kind:'rule',dmg:e.dmg*.2,delay:.6});hazard(x,z,.9,3.5,{kind:'rule',dmg:e.dmg*.2,delay:.6});telegraph(x,z,1.2,.6,null,0xffe6a0)}}}};
{const _ai=aiEnemy;aiEnemy=function(e,dt){try{if(e&&e.boss&&!e.dead&&e.engaged&&!P.dead){const O=OVL[e.kind],A=e.act;
  if(O&&A&&A.s!=='roar'){A.c1=(A.c1===undefined?.8:A.c1)-dt;A.c2=(A.c2===undefined?1.2:A.c2)-dt;(A.p.type==='rage'?O.rage:O.haste)(e,A)}
  if(e.kind==='absolon')praxisAssist(e,dt)}}catch(x){console.warn('[b3 boss]',x)}return _ai.apply(this,arguments)}}

/* the difficulty picker says what Book III bosses do */
{const _r=renderChapters;renderChapters=function(){const r=_r.apply(this,arguments);try{const C=CHI[CSEL];if(C&&C.book===3){const d=$('chsel').querySelector('.df-d');if(d&&!d.querySelector('.b3n'))d.insertAdjacentHTML('beforeend',' <em class="b3n">Book III bosses: a frenzy and an enraged phase on every difficulty, and they leave ground that is unsafe to stand on.</em>')}}catch(e){}return r}}
