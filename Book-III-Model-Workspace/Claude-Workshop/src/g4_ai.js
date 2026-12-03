/* =====================================================================  BOOK III · NEW ENEMY BEHAVIOURS AND BOSS MOVES
   Every Book III foe fights in its own way instead of reusing a stock archetype:
   Oathbound Husk  b3oath    heavy blows, an oath-chain that drags you in, and BROKEN VOW (faster and slamming below 40%)
   Idle Apprentice jumper    leaps hammer-first and lands with a quake ring
   Vowling         fast      darts in; when it dies its wax seal bursts (step out of the ring)
   Mirror Cantor   b3echo    every volley repeats as a white echo half a second later; the chorus wards nearby allies
   Gilded Barker   b3mirror  raises the mirror (heavily warded), then shield-bashes; lunges in from mid range
   Murmur          b3whisper fades out, reappears behind you and strikes; the afterimage it leaves bursts
   Ledger Warden   b3verdict slow shield advance, telegraphed gavel blows, and every third an ABSOLUTE VERDICT line
   Witness Moth    b3swoop   circles high, swoops through you in a line, and calls a flare where you stand
   Contrition Golem b3mend   heavy slams; when hurt it kneels to MEND: interrupt it to break the mend and expose it (+50% damage)
   Bosses: Promissor (quake lines, key volleys, opens the Unkept Door), Polyphon (echo fans, rings of sound to jump, a chorus of
   clones), Aequivar (Concord Cleave, a thrown and returning Praxis, wing dive, sun-and-moon beams, the yin-yang balance test,
   and a second phase when the fire side wakes). */
const stIdle=e=>e.st!=='wind'&&e.st!=='rec';
AIX.b3oath=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(!e.vow&&e.hp<e.max*.4){e.vow=1;e.spd0*=1.35;e.spd=e.spd0;sparks.ring(e.x,e.y+1,e.z,0x4dffc3,24,6,.3,.6);sparks.emit(e.x,e.y+1.2,e.z,0xff8a3a,18,5,.3,.6,-2);sfx(220,.4,'sawtooth',.06,-80);try{dmgNum(e.x,e.y+e.h+.4,e.z,'VOW BROKEN','crit')}catch(x){}}
 const sp=e.vow?.7:1;e.cd2=(e.cd2===undefined?3:e.cd2)-dt;
 if(e.st==='chain'){faceT(e,dt,3);lineUpd(e,e.t/(.75*sp));if(r.armL)r.armL.rotation.x=-1.6;
  if(e.t>.75*sp){cleanTele(e);const fx=Math.sin(e.f),fz=Math.cos(e.f),dx=TX-e.x,dz=TZ-e.z,al=dx*fx+dz*fz,pe=Math.abs(dx*fz-dz*fx);for(let i=1;i<=6;i++)sparks.emit(e.x+fx*i*1.6,e.y+1,e.z+fz*i*1.6,e.hc,3,2,.2,.3,0);
   if(al>0&&al<10.5&&pe<1.2&&Math.abs(P.y-e.y)<2&&hurtPlayer(e.dmg*.5,e.x,e.z,0)){P.kx-=fx*15;P.kz-=fz*15}sfx(300,.2,'square',.05,-200);e.st='idle';e.t=0;e.cd2=7;e.cd=Math.max(e.cd,.3);if(r.armL)r.armL.rotation.x=0}return fin(e)}
 if(stIdle(e)&&e.cd2<=0&&dp>4.5&&dp<9.5){e.st='chain';e.t=0;e.tele=lineTele(10.5,1.2);return fin(e)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind*sp,rec:D.rec*sp,hit:D.hit,kb:D.kb,slam:e.vow?1:0})};
AIX.b3echo=(e,dt,dxp,dzp,dp,D)=>{if(e.echoQ>0){e.echoQ-=dt;if(e.echoQ<=0)eproj(e,{n:3,spread:.6,spd:D.pspd*.8,col:0xffffff,size:.14,dmg:e.dmg*.6,lead:.3})}
 e.chT=(e.chT===undefined?6:e.chT)-dt;if(e.chT<=0&&e.st!=='aim'){e.chT=9;let n=0;for(const q of ENEM)if(q!==e&&!q.dead&&Math.hypot(q.x-e.x,q.z-e.z)<9){q.wardT=Math.max(q.wardT||0,3);n++;sparks.ring(q.x,q.y+.3,q.z,e.hc,12,3,.25,.4)}if(n){sparks.ring(e.x,e.y+1,e.z,e.hc,24,9,.3,.6);sfx(520,.3,'sine',.04,200)}}
 const was=e.st;AIX.archer(e,dt,dxp,dzp,dp,D);if(was==='aim'&&e.st==='idle')e.echoQ=.55};
AIX.b3mirror=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.gc=(e.gc===undefined?4:e.gc)-dt;e.lc=(e.lc===undefined?3:e.lc)-dt;
 if(e.st==='guard'){faceT(e,dt,8);e.wardT=Math.max(e.wardT||0,.2);if(r.armL)r.armL.rotation.x=-1.4;if(Math.random()<dt*12)sparks.emit(e.x+Math.sin(e.f)*.8,e.y+1.2,e.z+Math.cos(e.f)*.8,0xcfd8ff,2,2,.2,.3,0);walkAnim(e,dt,0);if(e.t>1.3){e.st='bash';e.t=0;e.hitD=0}return fin(e)}
 if(e.st==='bash'){faceT(e,dt,6);if(e.t>.25&&!e.hitD){e.hitD=1;const fx=Math.sin(e.f),fz=Math.cos(e.f),dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;if(l<e.r+P.r+2.6&&(dx*fx+dz*fz)/l>.2&&Math.abs(P.y-e.y)<2)hurtPlayer(e.dmg*1.1,e.x,e.z,14);sparks.ring(e.x+fx*1.5,e.y+1,e.z+fz*1.5,0xcfd8ff,18,6,.25,.4);sfx(400,.2,'square',.05,-200)}
  if(e.t>.7){e.st='idle';e.t=0;e.gc=7;if(r.armL)r.armL.rotation.x=0}return fin(e)}
 if(e.st==='ltele'){faceT(e,dt,2.5);lineUpd(e,e.t/.55);if(e.t>.55){cleanTele(e);e.st='lunge';e.t=0;e.hitC=0;e.dir=e.f}return fin(e)}
 if(e.st==='lunge'){moveActor(e,Math.sin(e.dir)*15*dt,Math.cos(e.dir)*15*dt,dt,false);walkAnim(e,dt,8);if(r.armR)r.armR.rotation.x=-1.5;if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.9&&Math.abs(P.y-e.y)<2)e.hitC=hurtPlayer(e.dmg,e.x,e.z,8)?1:0;if(e.t>.42){e.st='idle';e.t=0;e.lc=5;if(r.armR)r.armR.rotation.x=0}return fin(e)}
 if(stIdle(e)&&e.gc<=0&&dp<4.5){e.st='guard';e.t=0;return fin(e)}
 if(stIdle(e)&&e.lc<=0&&dp>4&&dp<9){e.st='ltele';e.t=0;e.tele=lineTele(8,1);return fin(e)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,hit:D.hit,kb:D.kb})};
AIX.b3whisper=(e,dt,dxp,dzp,dp,D)=>{
 if(e.st==='fade'){const k=1-Math.min(1,e.t/.3);e.g.scale.setScalar(Math.max(.02,e.sc*k));if(e.t>.3){const ox=e.x,oz=e.z,dm=e.dmg*.8,hc=e.hc;telegraph(ox,oz,1.7,.7,()=>boomAt(ox,oz,1.7,dm,hc),hc);
   const a=P.face+Math.PI+(Math.random()-.5)*1.6,d=2.2;e.x=clamp(P.x+Math.sin(a)*d,-S.w/2+2,S.w/2-2);e.z=clamp(P.z+Math.cos(a)*d,-S.d/2+2,S.d/2-2);e.g.scale.setScalar(e.sc);e.st='strike';e.t=0;e.hitC=0;sparks.ring(e.x,e.y+.5,e.z,e.hc,16,4,.25,.4);sfx(700,.15,'sine',.05,-300)}return fin(e)}
 if(e.st==='strike'){flyY(e,dt);faceT(e,dt,14);if(e.t>.32&&!e.hitC){e.hitC=1;if(Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+1.3&&Math.abs(P.y-e.y)<2.4)hurtPlayer(e.dmg,e.x,e.z,6);sparks.emit(e.x+Math.sin(e.f),e.y+1,e.z+Math.cos(e.f),e.hc,10,4,.2,.3,-3)}if(e.t>.6){e.st='idle';e.t=0;e.cd=(D.cdA||1.2)+1.5}return fin(e)}
 kite(e,dt,dp,{lo:4,hi:7});if(e.cd<=0&&dp<10){e.st='fade';e.t=0}fin(e)};
AIX.b3verdict=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.vc=e.vc||0;
 if(e.st==='gavel'){faceT(e,dt,3);if(r.armR)r.armR.rotation.x=-2.6*Math.min(1,e.t/.8);if(e.t>.85){boomAt(e.tx,e.tz,2.6,e.dmg,e.hc);CY.shake=Math.max(CY.shake,.5);if(r.armR)r.armR.rotation.x=1;e.st='vrec';e.t=0;e.vc++}return fin(e)}
 if(e.st==='verdict'){faceT(e,dt,1.2);lineUpd(e,e.t/1.1);if(r.armL)r.armL.rotation.x=-1.5;if(r.armR)r.armR.rotation.x=-2.8;
  if(e.t>1.1){cleanTele(e);const fx=Math.sin(e.f),fz=Math.cos(e.f),dm=e.dmg*.9;for(let i=1;i<=6;i++){const x=e.x+fx*i*2.2,z=e.z+fz*i*2.2;telegraph(x,z,1.6,.05+i*.08,()=>boomAt(x,z,1.6,dm,0xffe6a0),0xffe6a0)}CY.shake=.7;sfx(70,.5,'sawtooth',.08,-20);if(r.armR)r.armR.rotation.x=1;e.st='vrec';e.t=0;e.vc=0}return fin(e)}
 if(e.st==='vrec'){walkAnim(e,dt,0);if(r.armR)r.armR.rotation.x*=.9;if(r.armL)r.armL.rotation.x*=.9;if(e.t>.9){e.st='idle';e.t=0;e.cd=1.2}return fin(e)}
 faceT(e,dt,4);if(dp>2.6){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);if(r.armL)r.armL.rotation.x=-.9;
 if(e.cd<=0){if(e.vc>=2&&dp<12){e.st='verdict';e.t=0;e.tele=lineTele(13,2)}else if(dp<4.2){e.st='gavel';e.t=0;e.tx=e.x+Math.sin(e.f)*2.4;e.tz=e.z+Math.cos(e.f)*2.4;telegraph(e.tx,e.tz,2.6,.85,null,e.hc);try{VX.eAtk(e)}catch(x){}}}fin(e)};
AIX.b3swoop=(e,dt,dxp,dzp,dp,D)=>{e.fc=(e.fc===undefined?4:e.fc)-dt;
 if(e.st==='stele'){faceT(e,dt,3);lineUpd(e,e.t/.6);flyY(e,dt);if(e.t>.6){cleanTele(e);e.st='swoop';e.t=0;e.dir=e.f;e.hitC=0}return fin(e)}
 if(e.st==='swoop'){const p={x:e.x+Math.sin(e.dir)*16*dt,z:e.z+Math.cos(e.dir)*16*dt};pushOut(e,p);e.x=p.x;e.z=p.z;const gy=RT.terr.H(e.x,e.z);e.y+=((gy+.4)-e.y)*Math.min(1,dt*8);
  if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.9&&Math.abs(P.y-e.y)<2.4)e.hitC=hurtPlayer(e.dmg,e.x,e.z,8)?1:0;sparks.emit(e.x,e.y+.5,e.z,e.hc,2,2,.2,.3,0);if(e.t>.75){e.st='idle';e.t=0;e.cd=(D.cdA||2.5)+1}return fin(e)}
 if(e.st==='flare'){flyY(e,dt);faceT(e,dt,4);if(e.t>.4&&!e.cast){e.cast=1;const x=TX,z=TZ,dm=e.dmg*.9,hc=e.hc;telegraph(x,z,2.6,1.1,()=>{boomAt(x,z,2.6,dm,0xffffff);sparks.ring(x,RT.terr.H(x,z)+.3,z,hc,24,6,.3,.5)},hc);sfx(880,.3,'sine',.04,300)}if(e.t>.8){e.cast=0;e.st='idle';e.t=0;e.fc=7}return fin(e)}
 kite(e,dt,dp,{lo:6,hi:10});if(e.fc<=0&&dp<16){e.st='flare';e.t=0}else if(e.cd<=0&&dp<12&&dp>3){e.st='stele';e.t=0;e.tele=lineTele(12,1.4)}fin(e)};
AIX.b3mend=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.mc=(e.mc===undefined?3:e.mc)-dt;
 if(e.st==='mend'){faceT(e,dt,1);if(r.armR)r.armR.rotation.x=-1.0;if(r.armL)r.armL.rotation.x=-1.0;if(r.body)r.body.position.y=e.by0-.3;e.hp=Math.min(e.max,e.hp+e.max*.07*dt);if(Math.random()<dt*14)sparks.emit(e.x+(Math.random()-.5)*2,e.y+.5,e.z+(Math.random()-.5)*2,0x4dffc3,2,2,.3,.5,2);
  if((e.mdmg||0)>e.max*.07){e.st='broken';e.t=0;e.stun=Math.max(e.stun||0,1.6);e.expo=TIME+3.5;try{dmgNum(e.x,e.y+e.h+.4,e.z,'MEND BROKEN','crit')}catch(x){}sparks.ring(e.x,e.y+1,e.z,0xffc35a,24,6,.3,.5);sfx(150,.4,'square',.06,-60);if(r.body)r.body.position.y=e.by0;return fin(e)}
  if(e.t>3){e.st='idle';e.t=0;e.mc=14;if(r.body)r.body.position.y=e.by0}return fin(e)}
 if(e.st==='broken'){if(e.t>1.6){e.st='idle';e.t=0}return fin(e)}
 if(stIdle(e)&&e.mc<=0&&e.hp<e.max*.6&&dp>3){e.st='mend';e.t=0;e.mdmg=0;telegraph(e.x,e.z,2,3,null,0x4dffc3);sfx(300,.5,'sine',.04,200);return fin(e)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,slam:1,hit:D.hit,kb:D.kb})};
/* the mend heals continuously, so track the lowest health reached during it: any real damage beyond 7% of max breaks it */
{const _h=hurtEnemy;hurtEnemy=function(e,d,dx,dz,kb,crit){if(e&&e.expo>TIME)d*=1.5;const h0=e?e.hp:0;const r=_h.call(this,e,d,dx,dz,kb,crit);try{if(e&&e.st==='mend')e.mdmg=(e.mdmg||0)+Math.max(0,h0-e.hp)}catch(x){}return r}}
/* a Vowling's seal bursts when it dies */
{const _k=killEnemy;killEnemy=function(e){const v=e&&!e.dead&&e.kind==='vowling'&&!e.noDrop;const r=_k.apply(this,arguments);try{if(v){const x=e.x,z=e.z,dm=(e.dmg||9)*.8;telegraph(x,z,1.8,.5,()=>boomAt(x,z,1.8,dm,0xff8a3a),0xff8a3a)}}catch(x){}return r}}

/* ---------- boss moves ---------- */
const summon=(e,kinds,n,col)=>{for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4+e.f,x=e.x+Math.sin(a)*5,z=e.z+Math.cos(a)*5,h=spawnEnemy(kinds[i%kinds.length],x,z,'summon',null);if(h){h.aggro=true;sparks.ring(x,h.y+.2,z,col,14,5,.25,.5);sparks.emit(x,h.y+1,z,col,14,5,.3,.6,-3)}}};
const lineOf=(e,a,n,step,r,t0,dt0,dm,col)=>{for(let i=1;i<=n;i++){const x=e.x+Math.sin(a)*i*step,z=e.z+Math.cos(a)*i*step;telegraph(x,z,r,t0+i*dt0,()=>boomAt(x,z,r,dm,col),col)}};
const aqCol=e=>(e.hp/e.max>.5)?0xffc35a:0xff3a1a,aqCol2=e=>(e.hp/e.max>.5)?0xff3a1a:0xffc35a;
const aqPhase=e=>{if(!e.ph2&&e.hp/e.max<.5){e.ph2=1;e.spd*=1.2;e.spd0=e.spd;try{toast('<b>Aequivar</b> turns the wheel: his fire side wakes!','bad')}catch(x){}sparks.ring(e.x,e.y+2,e.z,0xff3a1a,40,10,.3,.8);CY.shake=.8;sfx(60,.8,'sawtooth',.09,30);try{const R=e.rig;if(R.wings)R.wings.k=1;if(R.wings2)R.wings2.k=1}catch(x){}}};
Object.assign(BM,{
 b3door:{T:1.3,tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.6;if(e.rig.armL)e.rig.armL.rotation.x=-2.6},fire(e){try{toast('<b>Promissor</b> opens the Unkept Door!','bad')}catch(x){}shockwave(e.x,e.z,8,18,e.dmg*.5,0x4dffc3,e.y);summon(e,['oathhusk','apprentice','vowling'],3,0x4dffc3);sparks.ring(e.x,e.y+1.5,e.z,0x4dffc3,36,9,.3,.8);CY.shake=.6;sfx(90,.8,'sawtooth',.07,60)},cd:()=>1.4},
 b3quake:{T:.95,start(e){const dm=e.dmg*.75;for(const o of[-.45,0,.45])lineOf(e,e.f+o,5,2.4,1.5,.95,.12,dm,0xff8a3a)},tick(e,dt){if(e.rig.armR)e.rig.armR.rotation.x=-2.7*Math.min(1,e.t/.8)},fire(e){CY.shake=.8;HS=.05;sfx(55,.5,'sawtooth',.09,-20);if(e.rig.armR)e.rig.armR.rotation.x=1.1;sparks.ring(e.x+Math.sin(e.f)*2,e.y+.3,e.z+Math.cos(e.f)*2,0xffffff,28,7,.3,.5)},cd:h=>h<.5?1:1.5},
 b3keys:{T:.55,tick(e,dt){faceT(e,dt,6);if(e.rig.armL)e.rig.armL.rotation.x=-1.8},fire(e){eproj(e,{n:5,spread:1.1,spd:12,col:0xe7924e,size:.22,dmg:e.dmg*.55,oy:.6,sfx:600});e.v2=0},act:.9,actTick(e){if(e.t>1.1&&!e.v2){e.v2=1;eproj(e,{n:4,spread:.8,spd:14,col:0x4dffc3,size:.2,dmg:e.dmg*.5,oy:.6,lead:.25})}},cd:()=>1.2},
 b3chorus:{T:.9,tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.8;if(e.rig.armL)e.rig.armL.rotation.x=-2.8},fire(e){e.n=0;shockwave(e.x,e.z,7,22,e.dmg*.6,e.hc,e.y);sparks.ring(e.x,e.y+1,e.z,e.hc,40,9,.3,.8);sfx(440,.6,'sine',.06,220);CY.shake=.4},act:1.4,actTick(e){if(e.t>1.6&&!e.n){e.n=1;shockwave(e.x,e.z,9,22,e.dmg*.6,0xffffff,e.y);sparks.ring(e.x,e.y+1,e.z,0xffffff,40,9,.3,.8);sfx(660,.6,'sine',.06,220)}},cd:()=>1.4},
 b3echofan:{T:.7,tick(e,dt){faceT(e,dt,6);if(e.rig.armR)e.rig.armR.rotation.x=-1.6},fire(e){eproj(e,{n:7,spread:1.4,spd:11,col:e.hc,size:.26,dmg:e.dmg*.55,oy:.7,sfx:300});e.v2=0},act:.8,actTick(e){if(e.t>1.3&&!e.v2){e.v2=1;eproj(e,{n:6,spread:1.2,spd:13,col:0xffffff,size:.2,dmg:e.dmg*.5,oy:.7,lead:.2})}},cd:h=>h<.5?.9:1.4},
 b3clones:{T:1.0,tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.6},fire(e){try{toast('<b>Polyphon</b> sings in more voices…','bad')}catch(x){}summon(e,['murmur','murmur','cantor'],3,e.hc);sfx(330,.6,'sine',.06,330)},cd:()=>1.2},
 b3cleave:{T:1.1,start(e){aqPhase(e);e.c1=aqCol(e);telegraph(e.x,e.z,7,1.1,null,e.c1)},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.9*Math.min(1,e.t/1);if(e.rig.body)e.rig.body.rotation.y=-.6*Math.min(1,e.t)},
  fire(e){boomAt(e.x,e.z,7,e.dmg,e.c1,e.y);shockwave(e.x,e.z,10,16,e.dmg*.5,aqCol2(e),e.y);CY.shake=1;HS=.06;sfx(50,.6,'sawtooth',.1,-20);if(e.rig.armR)e.rig.armR.rotation.x=1;if(e.rig.body)e.rig.body.rotation.y=0},cd:h=>h<.5?1.1:1.6},
 b3praxis:{T:.8,start(e){aqPhase(e);e.dir=e.f;e.tele=lineTele(18,2.6)},tick(e,dt){e.f+=angd(e.f,FACE(TX-e.x,TZ-e.z))*Math.min(1,dt*1.6);e.dir=e.f;lineUpd(e,e.t/.8);if(e.rig.armR)e.rig.armR.rotation.x=-2.4},
  fire(e){cleanTele(e);if(e.rig.armR)e.rig.armR.rotation.x=.6;const g=new THREE.Group(),c1=aqCol(e),c2=aqCol2(e);g.add(new THREE.Mesh(new THREE.TorusGeometry(1.1,.18,4,12,Math.PI),new THREE.MeshBasicMaterial({color:c1})));const b=new THREE.Mesh(new THREE.TorusGeometry(1.1,.18,4,12,Math.PI),new THREE.MeshBasicMaterial({color:c2}));b.rotation.z=Math.PI;g.add(b,HUB.prim.halo(c1,4,0,0,0,.6));g.rotation.x=Math.PI/2;RT.root.add(g);
   e.ax={g,x:e.x,z:e.z,d:0,h1:0,h2:0,ox:e.x,oz:e.z};sfx(260,.5,'sawtooth',.05,200)},act:1.6,actTick(e,dt){const A=e.ax;if(!A)return 1;const k=(e.t-.8)/1.6,dist=16*Math.sin(Math.min(1,k)*Math.PI);A.x=A.ox+Math.sin(e.dir)*dist;A.z=A.oz+Math.cos(e.dir)*dist;A.g.position.set(A.x,RT.terr.H(A.x,A.z)+1.3,A.z);A.g.rotation.z+=dt*18;
   const out=k<.5;if(Math.hypot(P.x-A.x,P.z-A.z)<1.9&&Math.abs(P.y-RT.terr.H(A.x,A.z))<2.4){if(out&&!A.h1)A.h1=hurtPlayer(e.dmg*.8,A.x,A.z,10)?1:0;if(!out&&!A.h2)A.h2=hurtPlayer(e.dmg*.8,A.x,A.z,10)?1:0}sparks.emit(A.x,RT.terr.H(A.x,A.z)+1.3,A.z,out?aqCol(e):aqCol2(e),2,2,.2,.3,0)},
  end(e){if(e.ax){try{RT.root.remove(e.ax.g);e.ax.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}catch(x){}e.ax=null}},cd:()=>1.3},
 b3dive:{T:1.0,start(e){aqPhase(e);e.jx=TX;e.jz=TZ;e.c1=aqCol(e);telegraph(TX,TZ,5,1.75,null,e.c1);try{if(e.rig.wings)e.rig.wings.k=1}catch(x){}},tick(e,dt){faceT(e,dt,4);e.hop=6*Math.min(1,e.t/.9)},fire(e){e.sx=e.x;e.sz=e.z},act:.75,
  actTick(e,dt){const k=Math.min(1,(e.t-1)/.75);e.x=e.sx+(e.jx-e.sx)*k;e.z=e.sz+(e.jz-e.sz)*k;e.y=Math.max(RT.terr.H(e.x,e.z),ground(e.x,e.z,e.y+3));e.hop=6*(1-k*k);if(k>=1){e.hop=0;boomAt(e.x,e.z,5,e.dmg*1.1,e.c1,e.y);shockwave(e.x,e.z,11,15,e.dmg*.5,aqCol2(e),e.y);CY.shake=1;HS=.07;return 1}},end(e){e.hop=0;try{if(e.rig.wings&&!e.ph2)e.rig.wings.k=.15}catch(x){}},cd:()=>1.4},
 b3wheel:{T:.8,start(e){aqPhase(e);const dm=e.dmg*.7,o=Math.random()*.8;for(let q=0;q<4;q++)lineOf(e,o+q*Math.PI/2,6,2.6,1.4,.9,.06,dm,0xffc35a);for(let q=0;q<4;q++)lineOf(e,o+Math.PI/4+q*Math.PI/2,6,2.6,1.4,1.6,.06,dm,0xff3a1a)},
  tick(e,dt){if(e.rig.armL)e.rig.armL.rotation.x=-2.6;if(e.rig.armR)e.rig.armR.rotation.x=-2.6},fire(e){sparks.ring(e.x,e.y+2.5,e.z,0xffb070,40,8,.3,.7);sfx(330,.6,'sine',.06,-100)},cd:()=>1.6},
 b3balance:{T:1.0,start(e){aqPhase(e);const a=Math.random()*6.28,x1=TX+Math.sin(a)*1.6,z1=TZ+Math.cos(a)*1.6,x2=TX-Math.sin(a)*1.6,z2=TZ-Math.cos(a)*1.6,dm=e.dmg;
   telegraph(x1,z1,3.4,1.5,()=>boomAt(x1,z1,3.4,dm,0xffc35a),0xffc35a);telegraph(x2,z2,3.4,2.4,()=>boomAt(x2,z2,3.4,dm,0xff3a1a),0xff3a1a)},tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-1.8},fire(e){sfx(520,.5,'sine',.05,-260);sparks.ring(e.x,e.y+2,e.z,0xffffff,30,7,.3,.6)},cd:()=>1.4},
 b3verdict:{T:1.2,tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){try{toast('<b>Aequivar</b> calls the Ledger Wardens to judgement!','bad')}catch(x){}summon(e,['ledgerwarden','ledgerwarden'],2,0xffc35a);CY.shake=.5;sfx(180,.5,'sawtooth',.07,120)},cd:()=>1.3}});
