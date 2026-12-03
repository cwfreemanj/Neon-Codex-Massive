/* =====================================================================  BOOK III · CHAPTERS I–II  ·  supporting cast, chapter bosses, arena dressing
   Ch I  THE UNKEPT DOOR   (The Commons Atelier)  warm ivory stone, copper fittings, jade lanterns, unfinished work.
   Ch II THE ECHO MARKET   (The Market of Echoes) ink-violet night market, mirror stalls, paper lanterns, banners of words. */
/* ---------- VOWLING: a little broken promise. A wax seal with one eye, paper wings and a snapped ribbon. (flyer · ch I) */
const VOWLING_PAL={armor:0xa8202a,trim:0xffc35a,cloth:0xf1e8d0,glow:0xff8a3a,hair:0x2c2140,skin:0x141626};
function mkVowling(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.35;root.add(body);R.body=body;
 body.add(B(Cy(.24,.24,.08,10),m.armor,0,0,0,PI/2,0,0),B(Tr(.24,.03,4,14),m.trim,0,0,0),B(Cy(.17,.17,.1,8),m.armor,0,0,0,PI/2,0,0));
 for(let i=0;i<6;i++){const a=i/6*PI*2;body.add(B(Bx(.07,.05,.06),m.armor,Math.cos(a)*.26,Math.sin(a)*.26,0,0,0,a))}
 const eye=new THREE.Group();eye.position.z=.06;body.add(eye);eye.add(B(Cy(.08,.08,.03,10),m.skin,0,0,0,PI/2,0,0),B(Oc(.05),m.glow,0,0,.03));R.head=eye;body.add(HL(m,0xff8a3a,.6,0,0,.1,.35));
 R.wings=[];for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.2,.05,-.02);body.add(w);w.add(B(Bx(.36,.02,.2),m.cloth,s*.18,0,0),B(Bx(.3,.025,.03),m.trim,s*.16,.005,.09),B(Bx(.2,.025,.015),m.skin,s*.2,.012,-.02));w.userData.s=s;R.wings.push(w)}
 const rb=new THREE.Group();rb.position.set(0,-.24,0);body.add(rb);rb.add(B(Bx(.05,.24,.012),m.armor,-.03,-.12,0,0,0,.15),B(Bx(.05,.18,.012),m.armor,.04,-.1,0,0,0,-.2),B(Tr(.03,.01,4,8),m.trim,.05,-.22,0));R.tail=rb;
 rb.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*4)*.3};
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function vowFlap(R,t,sp,a){for(const w of R.wings)w.rotation.z=w.userData.s*(Math.sin(t*sp)*a+.15)}
/* ---------- IDLE APPRENTICE: an apprentice shell still holding the tool it was handed, waiting for instructions that never came. (ch I) */
const APPR_PAL={armor:0xc9bca6,trim:0xe7924e,cloth:0x4a2f22,glow:0xff8a3a,hair:0x6a4428,skin:0x141626,paper:0xf1e8d0};
function mkApprentice(m){const R=humanoid(m,{tw:.46,th:.46,hs:.34,hw:.17,sw:.29,ul:.28,fl:.26,noFace:1,am:m.armor,fm:m.cloth,gm:m.cloth,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.cloth,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* work apron, pockets, a half-finished breastplate */
 chest.add(B(Bx(.42,.2,.43),m.armor,0,.34,0),B(Bx(.44,.04,.44),m.trim,0,.44,0));body.add(B(Bx(.36,.58,.03),m.cloth,0,-.24,.2),B(Bx(.14,.1,.035),m.cloth,-.08,-.16,.215),B(Bx(.15,.02,.04),m.trim,-.08,-.11,.215));
 /* open helm: the face is an empty dark hollow with two ember eyes; a flat apprentice cap */
 head.add(B(Bx(.34,.34,.34),m.armor,0,.19,0),B(Bx(.24,.18,.04),m.skin,0,.17,.16),B(Bx(.05,.04,.02),m.glow,.06,.2,.185),B(Bx(.05,.04,.02),m.glow,-.06,.2,.185),B(Cy(.22,.24,.08,8),m.hair,0,.4,-.02),B(Bx(.2,.03,.14),m.hair,0,.37,.18,.2,0,0));
 /* rolled plans on the back */
 const bk=new THREE.Group();bk.position.set(0,.3,-.24);chest.add(bk);for(let i=0;i<3;i++)bk.add(B(Cy(.04,.04,.4,6),m.paper,-.08+i*.08,.05+i*.03,0,0,0,.4-i*.3));bk.add(B(Bx(.3,.03,.03),m.trim,0,0,.03,0,0,.1));
 /* the smith's hammer it still carries */
 const hm=new THREE.Group();hm.position.y=-.05;hm.add(B(Cy(.03,.03,.62,6),m.hair,0,0,.22,PI/2,0,0),B(Bx(.16,.14,.24),m.trim,0,0,.56),B(Bx(.17,.04,.25),m.armor,0,.06,.56));R.handR.add(hm);R.weapon=hm;R.tip=addTip(hm,.6);
 R.handL.add(B(Bx(.03,.14,.12),m.paper,0,-.1,.04));
 return cmFinish(R,m,G)}
const APPR_ST={Rx:-.45,re:-.8,Rz:.1,wx:.4,Lx:-.2,le:-.5,Lz:.2,rk:.12,lk:.12,cx:.12,hx:.1,h:-.03};
/* ---------- MURMUR: a whisper with a face. An ivory mask trailing ink ribbons, its echo a beat behind it. (flyer · ch II) */
const MURMUR_PAL={armor:0xeee6d6,trim:0xffc35a,cloth:0x170c32,glow:0xd78bff,hair:0x170c32,skin:0x241a44,ghost:0xd78bff};
function mkMurmur(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.5;root.add(body);R.body=body;
 body.add(B(Co(.22,.4,6),m.cloth,0,.06,-.2,.55,0,0),B(Bx(.36,.12,.2),m.cloth,0,.16,-.08));
 const mk=new THREE.Group();mk.position.z=.06;body.add(mk);R.head=mk;mk.add(B(Bx(.3,.34,.06),m.armor,0,0,0),B(Bx(.08,.025,.02),m.glow,.07,.05,.035,0,0,-.15),B(Bx(.08,.025,.02),m.glow,-.07,.05,.035,0,0,.15),B(Tr(.035,.012,4,10),m.glow,0,-.08,.035),B(Bx(.32,.03,.07),m.trim,0,.16,0));
 const gh=new THREE.Group();gh.position.set(.14,.05,-.08);body.add(gh);gh.add(B(Bx(.28,.32,.04),m.ghost,0,0,0));gh.traverse(o=>{if(o.isMesh)o.userData.noOutline=1});gh.userData.anim=(o,t)=>{o.position.x=.14+Math.sin(t*2.2)*.06;o.position.y=.05+Math.sin(t*1.7)*.04};
 R.tails=[];for(let i=0;i<3;i++){const t=new THREE.Group();t.position.set(-.1+i*.1,-.16,-.05);body.add(t);let p=t;for(let j=0;j<3;j++){const s=new THREE.Group();s.position.y=j?-.16:0;p.add(s);s.add(B(Bx(.05-j*.01,.16,.01),j===2?m.glow:m.cloth,0,-.08,0));p=s}R.tails.push(t)}
 body.add(HL(m,0xd78bff,.6,0,0,.1,.3));
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function murmurFrame(R,t,k){R.tails.forEach((tl,i)=>{let c=tl,j=0;while(c){c.rotation.x=Math.sin(t*3+i+j)*.25*k+.1;c=c.children.find(q=>q.isGroup);j++}})}
/* ---------- GILDED BARKER: a market crier who sells the best version of you. Mirror shield, cane-blade, tall hat. (ch II) */
const BARKER_PAL={armor:0x2a2040,trim:0xffc35a,cloth:0x3b1f52,glow:0xd78bff,hair:0x170c32,skin:0x141626,mirror:0xcfd8ff,paper:0xf1e8d0};
function mkBarker(m){const R=humanoid(m,{tw:.56,th:.52,hs:.34,hw:.2,sw:.36,ul:.3,fl:.28,noFace:1,am:m.cloth,fm:m.cloth,gm:m.trim,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* frock coat with gold buttons and a waistcoat of paper notices */
 chest.add(B(Bx(.2,.36,.04),m.paper,0,.28,.21),B(Bx(.6,.06,.44),m.trim,0,.5,0));for(let i=0;i<3;i++)chest.add(B(Cy(.025,.025,.02,6),m.trim,.13,.16+i*.1,.215,PI/2,0,0),B(Bx(.14,.012,.02),m.skin,0,.36-i*.08,.232));
 for(const z of[1,-1])body.add(B(Bx(.46,.62,.03),m.cloth,0,-.3,z*.18,z*.05,0,0),B(Bx(.48,.04,.04),m.trim,0,-.61,z*.2,z*.05,0,0));
 /* mask with one monocle, tall hat with a gold band and a jaunty plume */
 head.add(B(Bx(.34,.34,.34),m.armor,0,.19,0),B(Bx(.28,.2,.04),m.mirror,0,.2,.17),B(Tr(.055,.015,4,12),m.trim,.07,.21,.2),B(Cy(.04,.04,.02,8),m.glow,.07,.21,.2,PI/2,0,0),B(Bx(.05,.02,.02),m.glow,-.07,.21,.2),
  B(Cy(.2,.2,.04,10),m.hair,0,.38,0),B(Cy(.15,.15,.36,10),m.hair,0,.58,0),B(Cy(.155,.155,.06,10),m.trim,0,.44,0),B(Bx(.03,.3,.06),m.paper,.13,.66,-.02,0,0,-.4));
 /* round mirror shield in the left hand, cane-blade in the right */
 const sh=new THREE.Group();sh.position.set(.1,-.08,.1);sh.add(B(Cy(.42,.42,.06,12),m.trim,0,0,0,0,0,PI/2),B(Cy(.36,.36,.07,12),m.mirror,0,0,0,0,0,PI/2),B(Tr(.36,.02,4,20),m.glow,.04,0,0,0,PI/2,0));sh.add(HL(m,0xd78bff,.6,.08,0,0,.25));R.handL.add(sh);R.shield=sh;
 const cn=new THREE.Group();cn.position.y=-.05;cn.add(B(Cy(.025,.025,.3,6),m.hair,0,0,.05,PI/2,0,0),B(Sp(.06,6),m.trim,0,0,-.13),B(Bx(.1,.04,.04),m.trim,0,0,.2),B(Bx(.025,.07,.72),m.mirror,0,0,.58),B(Bx(.03,.02,.7),m.glow,0,.02,.58),B(Co(.04,.12,4),m.mirror,0,0,.98,PI/2,0,0));R.handR.add(cn);R.weapon=cn;R.tip=addTip(cn,.98);
 return cmFinish(R,m,G)}
const BARKER_ST={Rx:-.5,re:-.85,Rz:.1,wx:.5,Lx:-.8,le:-.6,Lz:-.05,rk:.1,lk:.1,cy:.15,h:-.02};
/* ---------- PROMISSOR, THE ABSENT MAKER (boss · ch I): the promise itself, grown huge and hollow. Its chest is the workshop door
   that never opened (jade light at the keyhole), its head an empty lantern-cage whose flame has burned low, a scaffold of unfinished
   plans on its back, a great forge hammer in one hand and the Commons' ring of keys in the other. */
const PROM_PAL={armor:0x3e3a46,trim:0xe7924e,cloth:0x4a2f22,glow:C3.jade,hair:0x6a4428,skin:0x141626,paper:0xf1e8d0,ember:0xff8a3a};
function mkPromissor(m){const R=humanoid(m,{tw:.7,th:.62,hs:.34,hw:.24,sw:.47,ul:.33,fl:.31,by0:.8,noFace:1,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 for(const lg of[R.legL,R.legR])lg.scale.set(1.12,1.1,1.12);
 /* the door in its chest: planks, copper hinges and studs, a jade keyhole, notices still pinned to it */
 const dr=new THREE.Group();dr.position.set(0,.34,.25);chest.add(dr);dr.add(B(Bx(.46,.5,.05),m.hair,0,0,0),B(Bx(.5,.54,.03),m.trim,0,0,-.02));for(let i=0;i<3;i++)dr.add(B(Bx(.012,.48,.055),m.cloth,-.15+i*.15,0,.002));
 for(const y of[.16,-.16])dr.add(B(Bx(.22,.04,.06),m.trim,.13,y,.01),B(Sp(.025,4),m.trim,.22,y,.035));dr.add(B(Cy(.04,.04,.06,8),m.trim,-.12,0,.02,PI/2,0,0),B(Bx(.025,.06,.065),m.glow,-.12,-.03,.025),B(Sp(.018,4),m.glow,-.12,.01,.04));
 dr.add(B(Bx(.12,.15,.008),m.paper,.06,.1,.032,0,0,.08),B(Bx(.1,.12,.008),m.paper,-.05,-.13,.032,0,0,-.12));dr.add(HL(m,C3.jade,.5,-.12,0,.08,.4));
 chest.add(B(Bx(.74,.08,.5),m.trim,0,.6,0),B(Bx(.6,.06,.5),m.trim,0,.08,0));
 /* the lantern-cage head: copper bars, a cap, and a small jade flame that has nearly gone out */
 head.add(B(Cy(.2,.22,.06,6),m.trim,0,.04,0),B(Co(.24,.16,6),m.trim,0,.48,0),B(Cy(.24,.24,.04,6),m.trim,0,.39,0),B(Tr(.05,.015,4,8),m.trim,0,.6,0));
 for(let i=0;i<6;i++){const a=i/6*PI*2;head.add(B(Bx(.03,.36,.03),m.trim,Math.cos(a)*.2,.22,Math.sin(a)*.2))}
 const fl=B(Oc(.06),m.glow,0,.18,0);head.add(fl,HL(m,C3.jade,.45,0,.18,0,.5));fl.userData.anim=(o,t)=>{o.scale.set(1,.7+Math.sin(t*5)*.2,1);o.rotation.y=t};
 /* plank-and-crate pauldrons */
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Bx(.34,.2,.34),m.hair,s*.04,.06,0,0,0,-s*.15),B(Bx(.36,.04,.36),m.trim,s*.04,.17,0,0,0,-s*.15),B(Bx(.28,.06,.08),m.hair,s*.14,-.05,.14,0,0,-s*.5))}
 /* iron apron plates and a tool belt */
 body.add(B(Bx(.5,.56,.04),m.armor,0,-.3,.22),B(Bx(.52,.04,.05),m.trim,0,-.58,.23));for(let i=0;i<3;i++)body.add(B(Bx(.48,.012,.045),m.cloth,0,-.12-i*.14,.225));
 body.add(B(Bx(.05,.26,.05),m.hair,.28,-.12,.1),B(Bx(.12,.08,.08),m.trim,.28,0,.1),B(Bx(.04,.22,.04),m.trim,-.28,-.12,.1,0,0,.2));
 /* scaffold of unfinished plans on its back */
 const sc=new THREE.Group();sc.position.set(0,.5,-.3);chest.add(sc);for(const x of[-.28,.28])sc.add(B(Bx(.05,1.2,.05),m.hair,x,.2,0));for(const y of[-.2,.3,.7])sc.add(B(Bx(.66,.05,.06),m.hair,0,y,0));
 for(let i=0;i<4;i++)sc.add(B(Cy(.045,.045,.36,6),m.paper,-.18+i*.12,.52,.06,0,0,PI/2+(i%2?.2:-.15)));sc.add(B(Bx(.3,.22,.01),m.paper,.12,.05,.04,0,0,.1),B(Bx(.18,.012,.012),m.trim,.12,.1,.05,0,0,.1));
 /* the great forge hammer (cutting plane forward like every game weapon) */
 const hm=new THREE.Group();hm.position.y=-.06;hm.add(B(Cy(.045,.05,1.6,6),m.hair,0,0,.5,PI/2,0,0),B(Cy(.06,.06,.3,6),m.cloth,0,0,.05,PI/2,0,0),B(Oc(.08),m.trim,0,0,-.35));
 const hh=new THREE.Group();hh.position.z=1.3;hm.add(hh);hh.add(B(Bx(.32,.3,.62),m.armor,0,0,0),B(Bx(.34,.32,.08),m.trim,0,0,.28),B(Bx(.34,.32,.08),m.trim,0,0,-.28),B(Bx(.22,.2,.04),m.ember,0,0,.33),B(Bx(.33,.06,.5),m.trim,0,0,0));hh.rotation.x=PI/2;hm.add(HL(m,0xff8a3a,.5,0,0,1.3,.3));
 R.handR.add(hm);R.weapon=hm;R.tip=addTip(hm,1.4);
 /* ring of keys to the Commons, never used */
 const kr=new THREE.Group();kr.position.set(0,-.18,.04);R.handL.add(kr);kr.add(B(Tr(.12,.018,4,14),m.trim,0,0,0));for(let i=0;i<5;i++){const a=-1.2+i*.6,k=new THREE.Group();k.position.set(Math.sin(a)*.12,-Math.cos(a)*.12,0);k.rotation.z=a;kr.add(k);k.add(B(Bx(.02,.16,.02),m.trim,0,-.08,0),B(Tr(.025,.008,4,8),m.trim,0,0,0),B(Bx(.05,.02,.02),m.trim,.02,-.14,0))}
 kr.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*1.6)*.25};
 return cmFinish(R,m,G)}
const PROM_ST={Rx:-.45,re:-.75,Rz:.15,wx:.25,Lx:-.3,le:-.6,Lz:.25,rk:.12,lk:.12,cx:.08,cy:-.1,h:-.03};
/* ---------- POLYPHON, THE GRAND CANTOR (boss · ch II): the Echo Market's choirmaster, a giant Cantor wearing a crown of seven masks,
   organ pipes on its back, mirror-shard wings and a great tuning-fork staff. Everything it sings is repeated until it sounds true. */
const POLY_PAL={armor:0xeee6d6,trim:0xffc35a,cloth:0x170c32,glow:0xd78bff,hair:0x241a44,skin:0x241a44,mirror:0xcfd8ff,ghost:0xd78bff,ob:C3.ob};
function mkPolyphon(m){const G=mkCantor(m),R=G.userData.rig,{chest,head}=R;
 const cr=new THREE.Group();cr.position.set(0,.3,-.12);head.add(cr);const ms=[];for(let i=0;i<7;i++){const a=-1.25+i*(2.5/6);const k=new THREE.Group();k.position.set(Math.sin(a)*.42,Math.cos(a)*.42,0);k.rotation.z=-a;cr.add(k);
  k.add(B(Bx(.16,.2,.04),i%2?m.trim:i===3?m.armor:m.ob,0,0,0),B(Bx(.05,.015,.02),m.glow,.035,.03,.025),B(Bx(.05,.015,.02),m.glow,-.035,.03,.025),B(Tr(.02,.007,4,8),m.glow,0,-.05,.025));ms.push(k)}
 cr.add(nol(new THREE.Mesh(Tr(.42,.015,4,30,PI*.85),m.trim)));cr.children[cr.children.length-1].rotation.z=PI/2-PI*.425;R.crown=ms;cr.userData.anim=(o,t)=>{ms.forEach((k,i)=>{k.position.z=Math.sin(t*2+i)*.03})};
 /* organ pipes on its back */
 const op=new THREE.Group();op.position.set(0,.15,-.3);chest.add(op);for(let i=0;i<7;i++){const h=.5+Math.abs(3-i)*-.06+.25;op.add(B(Cy(.045,.045,h,8),m.trim,-.27+i*.09,h/2,0),B(Cy(.03,.03,.02,8),m.ob,-.27+i*.09,h,.0))}
 op.add(HL(m,0xd78bff,.9,0,.5,-.1,.25));
 /* mirror-shard wings */
 for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.2,.35,-.25);chest.add(w);for(let i=0;i<5;i++){const a=.35+i*.28;w.add(B(Bx(.07,.55-i*.05,.02),m.mirror,s*(Math.sin(a)*.3+.05),Math.cos(a)*.25+.1,-.02*i,0,0,-s*a))}w.userData.anim=(o,t)=>{o.rotation.y=s*(.3+Math.sin(t*1.2)*.08)}}
 /* hanging censers from the sleeves */
 for(const k of['handL']){const c=chain(4,.03,m.trim,0,-.1,.0);c.add(B(Oc(.07),m.glow,0,-.2,0),HL(m,0xd78bff,.4,0,-.2,0,.4));R[k].add(c);c.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*2)*.3}}
 G.scale.setScalar(1);return G}
/* =====================================================================  ARENA DRESSING · Ch I (Commons Atelier) and Ch II (Market of Echoes)  */
const PROP_PAL={armor:0xbdb6c6,trim:0xe7924e,cloth:0x3a2a22,glow:C3.jade,hair:0x6a4428,skin:0x141626,stone:0x3a3530,stone2:0x544c44,marble:0xd8cfbe,paper:0xf1e8d0,ink:0x241a44,inkg:0xd78bff,mirror:0xcfd8ff,seal:0xa8202a,gold:0xffc35a};
const EXK2={ink:'st',gold:'ph'};Object.assign(EXK,EXK2);
let _pm=null,_pmOver=null;const PM=()=>_pmOver||_pm||(_pm=mats(PROP_PAL));
const wood=()=>PM().hair,cop=()=>PM().trim;
const PR={
 workbench(){const m=PM(),g=new THREE.Group();g.add(B(Bx(2.4,.14,1.0),m.hair,0,.92,0),B(Bx(2.45,.05,1.05),m.trim,0,1.0,0));for(const x of[-1.05,1.05])for(const z of[-.38,.38])g.add(B(Bx(.12,.9,.12),m.hair,x,.45,z));g.add(B(Bx(2.2,.08,.8),m.hair,0,.3,0));
  g.add(B(Bx(.22,.2,.22),m.armor,-.8,1.12,.1),B(Bx(.3,.06,.1),m.trim,-.8,1.24,.1),B(Cy(.03,.03,.3,6),m.trim,-.8,1.12,.3,PI/2,0,0));for(let i=0;i<3;i++)g.add(B(Bx(.05,.04,.35),i%2?m.trim:m.armor,.1+i*.18,1.03,.1-i*.08,0,i*.4,0));
  g.add(B(Bx(.5,.02,.36),m.paper,.6,1.02,-.15,0,.2,0),B(Bx(.3,.012,.02),m.glow,.6,1.035,-.1,0,.2,0));const l=new THREE.Group();l.position.set(.95,1.0,.3);g.add(l);l.add(B(Cy(.08,.1,.05,6),m.trim,0,.02,0),B(Bx(.03,.4,.03),m.trim,0,.22,0),B(Co(.12,.12,6),m.trim,0,.44,0),B(Oc(.06),m.glow,0,.38,0),halo(C3.jade,.8,0,.38,0,.5));return g},
 toolrack(){const m=PM(),g=new THREE.Group();g.add(B(Bx(1.8,1.6,.1),m.hair,0,1.2,0),B(Bx(1.9,.08,.14),m.trim,0,2.02,0));for(const x of[-.8,.8])g.add(B(Bx(.1,2.1,.12),m.hair,x,1.05,0));
  const tool=(x,y,kind)=>{if(kind===0)g.add(B(Bx(.04,.5,.04),m.hair,x,y,.08),B(Bx(.18,.1,.08),m.armor,x,y+.26,.08));else if(kind===1)g.add(B(Bx(.05,.6,.02),m.armor,x,y,.08),B(Bx(.06,.14,.04),m.hair,x,y-.36,.08));else g.add(B(Bx(.04,.42,.04),m.trim,x,y,.08),B(Tr(.07,.02,4,8),m.trim,x,y+.24,.08))};
  for(let i=0;i<6;i++)tool(-.62+i*.25,1.25+(i%2)*.15,i%3);g.add(B(Bx(1.6,.05,.25),m.hair,0,.62,.12));for(let i=0;i<4;i++)g.add(B(Cy(.08,.08,.14,6),i%2?m.trim:m.paper,-.5+i*.33,.72,.12));return g},
 unkeptdoor(){const m=PM(),g=new THREE.Group();g.add(B(Bx(3.6,.3,1.4),m.stone2,0,.15,0),B(Bx(3.2,.25,1.2),m.marble,0,.42,0));
  for(const x of[-1.3,1.3])g.add(B(Bx(.5,4.3,.6),m.marble,x,2.6,0),B(Bx(.6,.12,.7),m.trim,x,.6,0),B(Bx(.6,.12,.7),m.trim,x,4.7,0));g.add(B(Bx(3.2,.6,.7),m.marble,0,5.0,0),B(Bx(3.3,.08,.75),m.trim,0,5.32,0),B(Bx(1.0,.5,.3),m.marble,0,5.55,0));
  const d=new THREE.Group();d.position.set(0,2.5,.05);g.add(d);d.add(B(Bx(2.1,3.9,.18),m.hair,0,0,0));for(let i=0;i<5;i++)d.add(B(Bx(.02,3.8,.2),m.cloth,-.84+i*.42,0,.01));for(const y of[1.3,0,-1.3])d.add(B(Bx(.8,.1,.22),m.trim,-.6,y,.02),B(Sp(.05,4),m.trim,-.2,y,.12));
  d.add(B(Cy(.12,.12,.1,8),m.trim,.65,0,.12,PI/2,0,0),B(Bx(.06,.16,.12),m.glow,.65,-.08,.14),halo(C3.jade,1.2,.65,0,.3,.55));for(const[x,y,a]of[[.3,1.1,.1],[-.2,.6,-.15],[.5,.5,.05],[-.5,-.6,.2]])d.add(B(Bx(.36,.46,.01),m.paper,x,y,.105,0,0,a));
  g.add(B(Bx(2.6,.06,.1),m.trim,0,4.55,.35));for(let i=0;i<3;i++){const c=chain(4,.05,m.trim,-.8+i*.8,4.5,.35);c.add(B(Cy(.12,.12,.04,8),m.seal,0,-.42,0,PI/2,0,0));g.add(c)}lightAt(g,C3.jade,2,8,.6,2.5,.6);return g},
 scaffold(){const m=PM(),g=new THREE.Group();for(const x of[-1.1,1.1])for(const z of[-.6,.6])g.add(B(Bx(.12,4.2,.12),m.hair,x,2.1,z));for(const y of[1.4,2.8,4.1])g.add(B(Bx(2.5,.1,1.4),m.hair,0,y,0),B(Bx(2.5,.04,.06),m.trim,0,y+.07,.68));
  for(const y of[.7,2.1,3.5])g.add(B(Bx(.06,1.6,.06),m.hair,0,y,.62,0,0,.95));g.add(B(Bx(.7,.5,.5),m.hair,.6,1.7,0),B(Bx(.72,.04,.52),m.trim,.6,1.95,0),B(Bx(.5,.3,.5),m.marble,-.5,3.0,0,0,.3,0),B(Cy(.05,.05,.6,6),m.paper,-.5,4.3,.1,0,0,PI/2),B(Bx(.4,.3,.01),m.paper,.3,3.1,.7,0,0,.1));return g},
 lanternpost(){const m=PM(),g=new THREE.Group();g.add(B(Cy(.22,.28,.3,6),m.stone2,0,.15,0),B(Cy(.06,.08,2.8,6),m.trim,0,1.6,0),B(Bx(.7,.06,.06),m.trim,.3,2.95,0));const c=chain(3,.04,m.trim,.6,2.92,0);g.add(c);
  const l=new THREE.Group();l.position.set(.6,2.45,0);g.add(l);l.add(B(Cy(.14,.16,.04,6),m.trim,0,.2,0),B(Co(.17,.14,6),m.trim,0,.28,0),B(Cy(.16,.14,.04,6),m.trim,0,-.2,0));for(let i=0;i<6;i++){const a=i/6*PI*2;l.add(B(Bx(.02,.38,.02),m.trim,Math.cos(a)*.15,0,Math.sin(a)*.15))}
  l.add(B(Oc(.09),m.glow,0,0,0),halo(C3.jade,1.6,0,0,0,.6));l.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.4)*.06};lightAt(g,C3.jade,2.5,9,.6,2.4,0);return g},
 supplycrate(){const m=PM(),g=new THREE.Group();const cr=(x,z,s,r)=>{g.add(B(Bx(s,s,s),m.hair,x,s/2,z,0,r,0),B(Bx(s+.03,.06,s+.03),m.trim,x,s*.8,z,0,r,0),B(Bx(s+.03,.06,s+.03),m.trim,x,s*.2,z,0,r,0))};
  cr(0,0,.8,.1);cr(.85,.2,.6,-.3);cr(.3,.1,.5,.6);g.children.slice(-3).forEach(o=>o.position.y+=.8);g.add(B(Cy(.16,.16,.5,8),m.trim,-.7,.3,.3,0,0,PI/2),B(Cy(.12,.12,.52,8),m.paper,-.7,.3,.3,0,0,PI/2),B(Cy(.18,.2,.45,8),m.hair,-.6,.22,-.4));return g},
 vowpost(){const m=PM(),g=new THREE.Group();g.add(B(Cy(.4,.5,.3,6),m.stone2,0,.15,0),B(Bx(.45,2.6,.45),m.marble,0,1.6,0),B(Co(.34,.5,4),m.marble,0,3.15,0,0,PI/4,0),B(Bx(.5,.08,.5),m.trim,0,2.6,0),B(Bx(.5,.08,.5),m.trim,0,.6,0));
  for(let i=0;i<4;i++){const a=i/4*PI*2+PI/4;const c=chain(5,.045,m.trim,Math.cos(a)*.28,2.5,Math.sin(a)*.28);c.add(B(Cy(.1,.1,.04,8),m.seal,0,-.5,0,PI/2,0,0));if(i%2)c.add(B(Bx(.02,.14,.04),m.seal,.04,-.62,0,0,0,.3));g.add(c);c.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.2+i)*.05}}
  g.add(B(Bx(.3,.3,.02),m.paper,0,1.7,.24),B(Bx(.2,.012,.02),m.glow,0,1.75,.25));return g},
 mirrorstall(){const m=PM(),g=new THREE.Group();g.add(B(Bx(2.4,.9,1.0),m.ink,0,.45,0),B(Bx(2.5,.08,1.1),m.gold,0,.92,0));for(const x of[-1.15,1.15])g.add(B(Bx(.1,2.6,.1),m.gold,x,1.3,-.4),B(Bx(.1,2.2,.1),m.gold,x,1.1,.45));
  for(let i=0;i<5;i++){const x=-1.0+i*.5;g.add(B(Bx(.5,.06,1.4),i%2?m.inkg:m.paper,x,2.55-.0,0,-.25,0,0))}g.add(B(Bx(2.5,.08,.1),m.gold,0,2.6,-.42));
  for(let i=0;i<3;i++){const x=-.7+i*.7;g.add(B(Bx(.42,.6,.04),m.gold,x,1.55,-.38),B(Bx(.36,.52,.05),m.mirror,x,1.55,-.36))}for(let i=0;i<4;i++)g.add(B(Bx(.18,.22,.04),i%2?m.armor:m.gold,-.75+i*.5,1.02,.25,-.4,0,0));
  g.add(halo(0xd78bff,1.4,0,1.6,0,.35));return g},
 echobell(){const m=PM(),g=new THREE.Group();for(const x of[-.9,.9])g.add(B(Bx(.18,3.2,.18),m.ink,x,1.6,0),B(Bx(.24,.1,.24),m.gold,x,.2,0));g.add(B(Bx(2.1,.2,.26),m.ink,0,3.2,0),B(Bx(2.2,.05,.3),m.gold,0,3.32,0));
  const b=new THREE.Group();b.position.set(0,3.05,0);g.add(b);b.add(B(Cy(.06,.06,.2,6),m.gold,0,-.1,0),B(Cy(.28,.55,.8,10,1),m.gold,0,-.55,0),B(Tr(.55,.04,4,18),m.gold,0,-.95,0,PI/2,0,0),B(Sp(.1,6),m.inkg,0,-.95,0));for(let i=0;i<4;i++)b.add(B(Bx(.1,.02,.02),m.inkg,Math.cos(i*1.57)*.42,-.6,Math.sin(i*1.57)*.42,0,-i*1.57,0));
  b.add(halo(0xd78bff,1.6,0,-.8,0,.4));b.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.1)*.08};return g},
 mirrorpillar(){const m=PM(),g=new THREE.Group();g.add(B(Cy(.6,.7,.3,8),m.ink,0,.15,0),B(Cy(.62,.62,.05,8),m.gold,0,.32,0));for(let i=0;i<7;i++){const a=i/7*PI*2,h=1.6+((i*37)%5)*.35;g.add(B(Bx(.24,h,.05),m.mirror,Math.cos(a)*.32,.32+h/2,Math.sin(a)*.32,0,-a+PI/2,(i%2?.08:-.08)))}
  const c=new THREE.Group();c.position.y=3.4;g.add(c);c.add(B(Oc(.22),m.inkg),halo(0xd78bff,2,0,0,0,.5));c.userData.anim=(o,t)=>{o.rotation.y=t;o.position.y=3.4+Math.sin(t*1.5)*.1};return g},
 wordbanner(){const m=PM(),g=new THREE.Group();g.add(B(Cy(.06,.08,4.4,6),m.gold,0,2.2,0),B(Bx(1.2,.06,.06),m.gold,.5,4.2,0),B(Oc(.08),m.gold,0,4.5,0));const f=new THREE.Group();f.position.set(.5,4.15,0);g.add(f);f.add(B(Bx(1.0,2.4,.03),m.ink,0,-1.2,0),B(Bx(1.04,.06,.04),m.gold,0,-2.4,0));
  for(let i=0;i<7;i++)f.add(B(Bx(.4+((i*13)%4)*.1,.04,.035),i%3?m.paper:m.inkg,-.1+((i*7)%3)*.05,-.35-i*.27,.01));f.add(B(Co(.5,.4,3),m.ink,0,-2.55,0,PI,0,0));f.userData.anim=(o,t)=>{o.rotation.y=Math.sin(t*.9)*.15};return g},
 lanternstring(){const m=PM(),g=new THREE.Group();for(const x of[-2.2,2.2])g.add(B(Cy(.07,.09,3.4,6),m.ink,x,1.7,0),B(Oc(.09),m.gold,x,3.45,0));const n=7;for(let i=0;i<n;i++){const u=i/(n-1),x=-2.2+u*4.4,y=3.3-Math.sin(u*PI)*.6;
  if(i<n-1){const u2=(i+1)/(n-1),x2=-2.2+u2*4.4,y2=3.3-Math.sin(u2*PI)*.6,L=Math.hypot(x2-x,y2-y);g.add(B(Bx(L,.02,.02),m.gold,(x+x2)/2,(y+y2)/2,0,0,0,Math.atan2(y2-y,x2-x)))}
  if(i>0&&i<n-1){const l=new THREE.Group();l.position.set(x,y-.25,0);g.add(l);l.add(B(Cy(.14,.14,.3,8),i%2?m.paper:m.inkg,0,0,0),B(Cy(.15,.15,.03,8),m.gold,0,.16,0),B(Cy(.15,.15,.03,8),m.gold,0,-.16,0),halo(i%2?0xffe6a0:0xd78bff,.9,0,0,0,.5));l.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.3+i)*.08}}}return g},
 grandscales(){const m=PM(),g=new THREE.Group();g.add(B(Cy(1.1,1.3,.4,8),m.stone2,0,.2,0),B(Cy(1.12,1.12,.05,8),m.gold,0,.42,0),B(Cy(.16,.22,3.6,8),m.marble,0,2.2,0),B(Oc(.28),m.gold,0,4.1,0));
  const bm=new THREE.Group();bm.position.y=3.9;g.add(bm);bm.add(B(Bx(3.4,.14,.16),m.gold,0,0,0));for(const s of[-1,1]){const p=new THREE.Group();p.position.x=s*1.6;bm.add(p);for(let i=0;i<3;i++){const a=i/3*PI*2;p.add(B(Bx(.02,1.4,.02),m.gold,Math.cos(a)*.35,-.7,Math.sin(a)*.35,Math.sin(a)*.24,0,-Math.cos(a)*.24))}p.add(B(Cy(.6,.4,.16,10),s<0?m.marble:std(0x1e1418,{roughness:.3,metalness:.4}),0,-1.45,0));p.userData.anim=(o,t)=>{o.rotation.z=-bm.rotation.z}}
  bm.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*.6)*.18};g.add(halo(0xffc35a,1.6,0,4.1,0,.4));return g},
 ledgerstack(){const m=PM(),g=new THREE.Group();const st=(x,z,n,r)=>{let y=0;for(let i=0;i<n;i++){const h=.16+((i*7)%3)*.04;g.add(B(Bx(.9-((i*5)%3)*.08,h,.65),i%3===1?m.ink:i%3===2?m.seal:m.cloth,x,y+h/2,z,0,r+((i*13)%5-2)*.06,0),B(Bx(.86-((i*5)%3)*.08,h*.8,.04),m.paper,x+.02,y+h/2,z+.33,0,r+((i*13)%5-2)*.06,0));y+=h}g.add(B(Bx(.12,.08,.12),m.gold,x,y+.04,z));return y};
  const h=st(0,0,9,0);st(.95,.2,6,.3);st(-.9,-.1,7,-.2);const q=B(Bx(.03,.7,.03),m.paper,.1,h+.35,0,.3,0,.2);g.add(q,B(Co(.02,.08,4),m.gold,.02,h,-.06,PI,0,0));g.add(halo(0xffe6a0,.8,0,h+.2,0,.3));return g},
 maskrack(){const m=PM(),g=new THREE.Group();g.add(B(Bx(1.6,.1,.4),m.ink,0,.05,0));for(const x of[-.7,.7])g.add(B(Bx(.08,2.0,.08),m.gold,x,1.05,0));g.add(B(Bx(1.5,.06,.08),m.gold,0,2.0,0),B(Bx(1.5,.06,.08),m.gold,0,1.2,0));
  for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-.52+i*.35,y=1.65-r*.8;g.add(B(Bx(.24,.28,.05),[m.armor,m.gold,m.ink,m.mirror][(i+r)%4],x,y,.06,0,0,((i*7+r)%3-1)*.1),B(Bx(.05,.02,.02),m.inkg,x+.05,y+.04,.09),B(Bx(.05,.02,.02),m.inkg,x-.05,y+.04,.09))}return g}};
const PROPS=[['workbench','Atelier workbench','A long workbench with a vise, scattered tools, a half-drawn plan and a jade work lamp.',1,'atelier'],['toolrack','Tool wall','A pegboard of hammers, saws and calipers, and a shelf of spools.',1,'atelier'],
 ['unkeptdoor','The Unkept Door','A great marble doorway around a door that never opened: copper hinges, a jade keyhole, old notices, and wax seals hanging on chains.',1,'atelier'],['scaffold','Scaffold','A timber scaffold around work that was never finished.',1,'atelier'],
 ['lanternpost','Jade lantern post','A copper post hung with a caged jade lantern.',1,'atelier'],['supplycrate','Supply crates','Copper-banded crates, a barrel and spools of thread for the Commons.',1,'atelier'],['vowpost','Vow post','A marble post where the Commons hung their promises as wax seals.',1,'atelier'],
 ['mirrorstall','Mirror stall','A night-market stall with an ink awning, selling mirrors that show a better version of you.',2,'echo'],['echobell','Echo bell','A great bell that rings every word twice.',2,'echo'],['mirrorpillar','Mirror pillar','A pillar of mirror shards around a floating violet crystal.',2,'echo'],
 ['wordbanner','Banner of words','A tall ink banner covered in grand promises.',2,'echo'],['lanternstring','Lantern string','Paper lanterns strung between two posts.',2,'echo'],['maskrack','Mask rack','A rack of masks for every occasion and every audience.',2,'echo'],
 ['grandscales','The Grand Scales','A marble pillar holding the court’s balance: one ivory pan, one obsidian, never quite still.',3,'concord'],['ledgerstack','Ledger stacks','Towers of bound verdicts with gilt clasps; every page the same sentence.',3,'concord']];
/* chapter dioramas: the workshop's preview of each chapter's cast and dressing */
function diorama(ch){const g=new THREE.Group(),R={root:new THREE.Group()};g.add(R.root);const pm=PM();
 const FL={1:[pm.stone,pm.hair],2:[std(0x0c0718,{roughness:.9}),std(0x1c1530,{roughness:.8})],3:[std(0x1a1418,{roughness:.6}),std(0xcfc6b6,{roughness:.5})]}[ch];
 const fl=new THREE.Mesh(new THREE.CylinderGeometry(9,9.4,.3,10),FL[0]);fl.position.y=-.15;R.root.add(fl);
 const tiles=new THREE.Mesh(new THREE.CylinderGeometry(6,6,.04,10),FL[1]);tiles.position.y=.02;R.root.add(tiles);
 const put=(o,x,z,ry,s)=>{o.position.set(x,0,z);o.rotation.y=ry||0;if(s)o.scale.setScalar(s);R.root.add(o);return o};
 if(ch===1){put(PR.unkeptdoor(),0,-6.5,0);put(PR.workbench(),-5.2,-1.5,1.2);put(PR.toolrack(),5.8,-2.5,-1.3);put(PR.scaffold(),-6.2,-5.2,.6);put(PR.lanternpost(),3.2,-5.6,0);put(PR.lanternpost(),-3.2,-5.6,PI);put(PR.supplycrate(),6.4,1.8,-.8);put(PR.vowpost(),-6.8,2.6,0)}
 else if(ch===2){put(PR.echobell(),0,-6.6,0);put(PR.mirrorstall(),-5.4,-3.4,.9);put(PR.mirrorstall(),5.4,-3.4,-.9);put(PR.mirrorpillar(),-6.5,1.8,0);put(PR.wordbanner(),6.6,1.0,-.6);put(PR.lanternstring(),0,-4.6,0);put(PR.maskrack(),-3.6,-6.2,.3)}
 else{const am=mats(ARENA_PAL);put(mkGate(am),0,-7.2,0,.85);put(PR.grandscales(),-5.6,-3.6,.7);put(PR.ledgerstack(),5.8,-3.4,-.6);put(PR.ledgerstack(),6.6,1.6,-1.2,.8);put(mkCairn(am),-6.6,2.2,0,.6);put(mkCrucible(am),5.4,4.6,0,.5)}
 const CAST={1:[['promissor',0,-3.4,0,1.9],['husk',-2.6,-.6,.5,1.15],['husk',2.8,-1.2,-.5,1.15],['apprentice',-1.4,1.2,.3,.95],['apprentice',1.6,1.0,-.3,.95],['vowling',-3.6,1.6,.2,1],['vowling',3.4,2.2,-.4,1],['lexa',-.8,4.2,PI,1],['rennick',.9,4.3,PI,1]],
  2:[['polyphon',0,-3.6,0,1.7],['cantor',-2.8,-1.0,.5,1.2],['cantor',2.8,-1.2,-.5,1.2],['barker',-1.4,1.2,.4,1.05],['barker',1.5,1.0,-.4,1.05],['murmur',-3.8,1.8,.4,1],['murmur',3.6,2.4,-.3,1],['ethon',-1.6,4.2,PI,1],['lexa',0,4.4,PI,1],['velis',1.6,4.2,PI,1]],
  3:[['aequivar',0,-3.4,0,1.75],['warden',-2.9,-.4,.5,1.25],['warden',2.9,-.6,-.5,1.25],['golem',-1.6,1.6,.4,.9],['moth',2.2,1.6,-.3,.8],['husk',-3.8,1.8,.3,1.1],['ethon',-2.4,4.4,PI,1],['lexa',-.8,4.6,PI,1],['aequa',.8,4.6,PI,1],['mirelle',2.4,4.4,PI,1],['kael',3.9,4.0,PI-.3,1]]}[ch];
 R.cast=[];for(const[k,x,z,ry,s]of CAST){const it=A.find(a=>a.key===k);if(!it)continue;const mm=mats(it.pal),o=it.build(mm),r=o.userData.rig;if(r&&r.o&&it.st)NCK.poseApply(r,Object.assign(NCK.PZ(),it.st));put(o,x,z,ry,s);R.cast.push({o,r,it})}
 g.userData.rig=R;R.m=pm;return g}
