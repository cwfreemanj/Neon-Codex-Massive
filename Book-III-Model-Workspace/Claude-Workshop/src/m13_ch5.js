/* =====================================================================  BOOK III · CHAPTER V · THE WORK OF REPAIR  (Reparastantia · error and repair)
   The Lexipact Foundry, under the court: soot iron, copper, ember, and the molten jade of the Crucible. Its enemies are false
   repairs: broken seals that only split, smiths who forge bigger promises, and gilders who paint gold over cracks. */
/* ---------- SHARDLING: a shard of a broken seal that scuttles on wax legs. Break it and it breaks in two. */
const SHARD_PAL={armor:0xa8202a,trim:0xffc35a,cloth:0x5a1a20,glow:0xff8a3a,hair:0x2e2a30,skin:0x141626};
function mkShardling(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=.55;root.add(body);R.body=body;
 /* a jagged wedge of seal wax, the gold stamp half-visible, cracked through */
 body.add(B(CyP(.42,.42,.16,10,0,PI*1.25),m.armor,0,0,0,PI/2,0,0),B(Tr(.42,.03,4,12,PI*1.25),m.trim,0,0,.085),B(Bx(.05,.5,.18),m.glow,.05,0,0,0,0,.4));
 body.add(B(Bx(.18,.04,.03),m.trim,-.12,.1,.1),B(Bx(.04,.18,.03),m.trim,-.12,.1,.1));
 const head=new THREE.Group();head.position.set(.1,.16,.12);body.add(head);R.head=head;head.add(B(Oc(.06),m.glow,0,0,0),HL(m,0xff8a3a,.4,0,0,.05,.4));
 R.legs=[];for(let i=0;i<4;i++){const s=i<2?-1:1,l=new THREE.Group();l.position.set(s*.25,-.2,i%2?.06:-.06);body.add(l);l.add(B(Co(.05,.36,4),m.cloth,s*.1,-.12,0,0,0,s*.5));l.userData.s=s;l.userData.k=i%2;R.legs.push(l)}
 R.shL=R.legs[0];R.shR=R.legs[2];G.userData.rig=R;R.m=m;outlineify(G);return G}
function shardHop(R,t,sp){for(const l of R.legs)l.rotation.x=Math.sin(t*sp+l.userData.k*PI+(l.userData.s>0?1.5:0))*.5;R.body.position.y=.55+Math.abs(Math.sin(t*sp))*.08}
/* ---------- OATHSMITH: a forge-priest who answers every failure with a bigger promise. Chimney-hood helm, apron, tongs and hammer.
   It sets down Vow Anvils, small forges that fire until you break them. */
const SMITH_PAL={armor:0x2e2a30,trim:0xe7924e,cloth:0x4a2f22,glow:0xff8a3a,hair:0x1a1618,skin:0x141626,leather:0x6a4428,jade:C3.jade};
function mkOathsmith(m){const R=humanoid(m,{tw:.62,th:.54,hs:.34,hw:.22,sw:.4,ul:.31,fl:.3,noFace:1,am:m.leather,fm:m.leather,gm:m.armor,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.66,.1,.46),m.trim,0,.52,0),B(Bx(.4,.3,.05),m.leather,0,.25,.22));body.add(B(Bx(.48,.7,.04),m.leather,0,-.3,.22),B(Bx(.5,.04,.05),m.trim,0,-.64,.23));
 for(let i=0;i<3;i++)chest.add(B(Bx(.16,.05,.05),m.trim,.0,.12+i*.11,.25));
 /* the chimney-hood helm: a riveted iron flue, ember light where a face should be, smoke rising */
 head.add(B(Bx(.36,.36,.36),m.armor,0,.2,0),B(Bx(.26,.12,.04),m.glow,0,.18,.17),B(Cy(.1,.14,.18,6),m.armor,0,.45,-.06),B(Cy(.12,.12,.04,6),m.trim,0,.54,-.06));
 for(let i=0;i<4;i++)head.add(B(Sp(.02,4),m.trim,-.12+i*.08,.36,.18));const sm=new THREE.Group();sm.position.set(0,.6,-.06);head.add(sm);for(let i=0;i<3;i++)sm.add(B(Sp(.08+i*.03,5),std(0x3a3436,{roughness:1,transparent:true,opacity:.6}),0,i*.16,0));sm.userData.anim=(o,t)=>{o.children.forEach((c,i)=>{c.position.y=((t*.4+i/3)%1)*.5;c.scale.setScalar(.6+((t*.4+i/3)%1))})};
 /* shoulder bellows and a jade coal-pan on the back */
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Bx(.3,.16,.32),m.leather,s*.04,.06,0),B(Bx(.32,.03,.34),m.trim,s*.04,.15,0))}
 const bk=new THREE.Group();bk.position.set(0,.35,-.3);chest.add(bk);bk.add(B(Cy(.22,.18,.16,8),m.armor,0,0,0,PI/2,0,0),B(Cy(.18,.18,.03,8),m.jade,0,0,.08,PI/2,0,0),HL(m,C3.jade,.7,0,0,.12,.4));
 /* the hammer (right) and the tongs holding a glowing seal (left) */
 const hm=new THREE.Group();hm.position.y=-.06;hm.add(B(Cy(.035,.04,.8,6),m.leather,0,0,.3,PI/2,0,0));const hh=new THREE.Group();hh.position.z=.72;hm.add(hh);hh.add(B(Bx(.24,.22,.4),m.armor,0,0,0),B(Bx(.25,.23,.06),m.trim,0,0,.16),B(Bx(.25,.23,.06),m.trim,0,0,-.16));hh.rotation.x=PI/2;R.handR.add(hm);R.weapon=hm;R.tip=addTip(hm,.8);
 const tg=new THREE.Group();tg.position.y=-.08;R.handL.add(tg);tg.add(B(Bx(.03,.03,.5),m.armor,.03,0,.25),B(Bx(.03,.03,.5),m.armor,-.03,0,.25),B(Cy(.09,.09,.04,10),m.glow,0,0,.52,0,0,PI/2),HL(m,0xff8a3a,.5,0,0,.52,.4));
 return cmFinish(R,m,G)}
const SMITH_ST={Rx:-.5,re:-.8,Rz:.12,wx:.4,Lx:-.6,le:-.7,Lz:.05,rk:.12,lk:.12,cx:.1,h:-.03};
/* ---------- VOW ANVIL: the Oathsmith's forge-turret. An anvil on a brazier, a jade promise-crystal turning over it. */
const ANVIL_PAL={armor:0x2e2a30,trim:0xe7924e,cloth:0x4a2f22,glow:C3.jade,hair:0x1a1618,skin:0x141626,ember:0xff8a3a};
function mkVowAnvil(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=0;root.add(body);R.body=body;
 body.add(B(Cy(.5,.6,.35,8),m.armor,0,.18,0),B(Cy(.52,.52,.05,8),m.trim,0,.36,0),B(Bx(.3,.4,.3),m.armor,0,.56,0),B(Bx(.8,.24,.36),m.armor,0,.86,0),B(Co(.18,.4,4),m.armor,.5,.86,0,0,0,-PI/2),B(Bx(.82,.03,.38),m.trim,0,.99,0));
 for(let i=0;i<6;i++){const a=i/6*PI*2;body.add(B(Bx(.08,.1,.02),m.ember,Math.cos(a)*.52,.22,Math.sin(a)*.52,0,-a+PI/2,0))}
 const cr=new THREE.Group();cr.position.y=1.4;body.add(cr);cr.add(B(Oc(.2),m.glow),HL(m,C3.jade,1.2,0,0,0,.5));R.head=cr;cr.userData.anim=(o,t)=>{o.rotation.y=t*2;o.position.y=1.4+Math.sin(t*3)*.06};
 G.userData.rig=R;R.m=m;outlineify(G);return G}
/* ---------- GILDER: a floating gilding pot with brush arms and a single gold-leaf wing. It paints gold over the cracks of its allies. */
const GILD_PAL={armor:0xe0a030,trim:0xfff0c0,cloth:0x6a4428,glow:0xffe080,hair:0x2e2a30,skin:0x141626,gold:0xffc35a};
function mkGilder(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.6;root.add(body);R.body=body;
 body.add(B(Cy(.24,.18,.32,10),m.armor,0,0,0),B(Tr(.24,.03,4,14),m.trim,0,.16,0,PI/2,0,0),B(Cy(.2,.2,.02,10),m.glow,0,.15,0),HL(m,0xfff0a0,.45,0,.2,0,.3));
 const head=new THREE.Group();head.position.set(0,0,.22);body.add(head);R.head=head;head.add(B(Cy(.06,.06,.04,8),m.hair,0,0,0,PI/2,0,0),B(Oc(.04),m.glow,0,0,.03));
 for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.24,0,0);body.add(a);a.add(B(Bx(.4,.03,.03),m.hair,s*.2,0,0),B(Bx(.03,.03,.3),m.hair,s*.4,0,.15),B(Co(.05,.14,5),m.cloth,s*.4,0,.36,PI/2,0,0),B(Co(.04,.08,5),m.armor,s*.4,0,.46,PI/2,0,0));R[s<0?'shR':'shL']=a}
 const w=new THREE.Group();w.position.set(0,.1,-.2);body.add(w);for(let i=0;i<4;i++)w.add(B(Bx(.18,.5-i*.08,.01),m.armor,(i-1.5)*.12,.25,0,0,0,(i-1.5)*.25));w.userData.anim=(o,t)=>{o.rotation.x=-.3+Math.sin(t*6)*.25};
 const dr=new THREE.Group();dr.position.y=-.2;body.add(dr);for(let i=0;i<3;i++)dr.add(B(Sp(.03,4),m.armor,(i-1)*.08,-i*.08,0));dr.userData.anim=(o,t)=>{o.children.forEach((c,i)=>{c.position.y=-((t*.8+i/3)%1)*.5})};
 G.userData.rig=R;R.m=m;outlineify(G);return G}
/* ---------- MAGNIFEX, THE GRAND VOW (boss · ch V): a colossus built out of one magnificent promise. Its gold plates are hollow and
   bolted over nothing; the Grand Seal on its chest still bears the vow. When the plating comes away, a small cracked iron frame is all
   that was ever inside, holding a forge-heart of jade. */
const MAG_PAL={armor:0xffc35a,trim:0xfff0c0,cloth:0x2e2a30,glow:C3.jade,hair:0x1a1618,skin:0x141626,ember:0xff8a3a,seal:0xa8202a,paper:0xf1e8d0};
function mkMagnifex(m){const R=humanoid(m,{tw:.74,th:.64,hs:.34,hw:.26,sw:.5,ul:.34,fl:.33,by0:.82,noFace:1,am:m.armor,fm:m.armor,gm:m.cloth,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.cloth,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 for(const lg of[R.legL,R.legR])lg.scale.set(1.2,1.1,1.2);
 /* the inner frame (always there) and the jade forge-heart */
 chest.add(B(Bx(.4,.5,.3),m.cloth,0,.3,0));const ht=new THREE.Group();ht.position.set(0,.34,.1);chest.add(ht);ht.add(B(Oc(.12),m.glow),HL(m,C3.jade,1.2,0,0,.08,.5));R.heart=ht;ht.userData.anim=(o,t)=>{o.scale.setScalar(1+Math.sin(t*3)*.08)};
 /* the gold plating: chest cuirass, the Grand Seal, pauldrons, a crown of promise scrolls. R.plates can be dropped. */
 const pl=new THREE.Group();chest.add(pl);R.plates=pl;
 pl.add(B(Bx(.8,.62,.46),m.armor,0,.32,.02),B(Bx(.84,.06,.5),m.trim,0,.64,.02),B(Bx(.84,.06,.5),m.trim,0,.02,.02));
 const sl=new THREE.Group();sl.position.set(0,.34,.26);pl.add(sl);sl.add(B(Cy(.24,.24,.06,14),m.seal,0,0,0,PI/2,0,0),B(Tr(.24,.03,4,16),m.trim,0,0,.03),B(Bx(.22,.03,.02),m.trim,0,.05,.04),B(Bx(.16,.03,.02),m.trim,0,-.02,.04),B(Bx(.18,.03,.02),m.trim,0,-.09,.04));
 for(let i=0;i<8;i++){const a=i/8*PI*2;pl.add(B(Sp(.03,4),m.trim,Math.cos(a)*.36,.32+Math.sin(a)*.26,.25))}
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'],p=new THREE.Group();sh.add(p);p.add(B(Sp(.3,7),m.armor,s*.06,.06,0),B(Tr(.28,.03,4,14),m.trim,s*.06,.02,0,PI/2,0,0),B(Co(.08,.3,4),m.trim,s*.2,.3,0,0,0,-s*.5));p.userData.plate=1;sh.userData.pl=p}
 head.add(B(Bx(.32,.34,.32),m.cloth,0,.18,0),B(Bx(.24,.06,.04),m.ember,0,.2,.16));const hp=new THREE.Group();head.add(hp);R.helm=hp;hp.add(B(Bx(.4,.4,.38),m.armor,0,.2,0),B(Bx(.3,.05,.04),m.glow,0,.22,.2),B(Bx(.42,.04,.4),m.trim,0,.4,0));
 for(let i=0;i<7;i++){const a=-1.1+i*(2.2/6);hp.add(B(Cy(.045,.045,.36,6),m.paper,Math.sin(a)*.2,.58,Math.cos(a)*.08-.04,0,0,a*.6),B(Cy(.05,.05,.04,6),m.seal,Math.sin(a)*.2+Math.sin(a*.6)*.17,.75,Math.cos(a)*.08-.04))}
 /* smoke and ember from the seams */
 const ch=new THREE.Group();ch.position.set(0,.6,-.28);chest.add(ch);for(const x of[-.22,.22])ch.add(B(Cy(.07,.09,.4,6),m.cloth,x,.2,0),B(Cy(.08,.08,.03,6),m.trim,x,.4,0));ch.add(HL(m,0xff8a3a,.8,0,.45,0,.35));
 /* the Promise Maul: a great hammer whose head is a second gold seal */
 const ml=new THREE.Group();ml.position.y=-.06;ml.add(B(Cy(.05,.055,1.9,6),m.cloth,0,0,.6,PI/2,0,0),B(Oc(.09),m.trim,0,0,-.4));const mh=new THREE.Group();mh.position.z=1.5;ml.add(mh);
 mh.add(B(Cy(.34,.34,.5,10),m.armor,0,0,0,0,0,PI/2),B(Tr(.34,.04,4,16),m.trim,.25,0,0,0,PI/2,0),B(Tr(.34,.04,4,16),m.trim,-.25,0,0,0,PI/2,0),B(Cy(.22,.22,.04,12),m.seal,.27,0,0,0,0,PI/2),B(Cy(.22,.22,.04,12),m.seal,-.27,0,0,0,0,PI/2));ml.add(HL(m,0xffc35a,.9,0,0,1.5,.3));
 R.handR.add(ml);R.weapon=ml;R.tip=addTip(ml,1.6);
 R.handL.add(B(Bx(.18,.16,.2),m.armor,0,-.05,0));
 return cmFinish(R,m,G)}
const MAG_ST={Rx:-.4,re:-.7,Rz:.15,wx:.3,Lx:-.3,le:-.5,Lz:.2,rk:.14,lk:.14,cx:.08,h:-.04};
/* drop or restore Magnifex's gold plating (phase two) */
function magPlates(R,on){if(R.plates)R.plates.visible=on;if(R.helm)R.helm.visible=on;for(const k of['shL','shR'])if(R[k]&&R[k].userData.pl)R[k].userData.pl.visible=on}
/* ---------- Chapter V props (foundry) ---------- */
Object.assign(PR,{
 jadeforge(){const m=PM(),g=new THREE.Group(),ir=std(0x2e2a30,{roughness:.6,metalness:.5});g.add(B(Bx(2.4,.3,1.8),m.stone2,0,.15,0),B(Bx(2,1.6,1.4),ir,0,1.1,0),B(Bx(2.1,.1,1.5),m.trim,0,1.92,0),B(Bx(1.1,.7,.1),emi(C3.jade,1.6),0,.95,.71));
  for(const x of[-.7,.7])g.add(B(Cy(.16,.2,1.8,6),ir,x,2.8,-.3),B(Cy(.2,.2,.08,6),m.trim,x,3.7,-.3));for(let i=0;i<5;i++)g.add(B(Bx(.05,.6,.04),m.trim,-.4+i*.2,.95,.74));
  g.add(halo(C3.jade,2.2,0,1,.9,.5));lightAt(g,C3.jade,2.5,9,0,1.2,1.2);return g},
 chaincrane(){const m=PM(),g=new THREE.Group(),ir=std(0x2e2a30,{roughness:.6,metalness:.5});g.add(B(Bx(.8,.3,.8),m.stone2,0,.15,0),B(Bx(.3,4.6,.3),ir,0,2.5,0),B(Bx(3.2,.25,.25),ir,1.3,4.7,0),B(Bx(.6,.6,.6),m.trim,0,4.7,0));
  for(let i=0;i<5;i++)g.add(B(Bx(.04,.8,.04),m.trim,0,.8+i*.8,0,0,0,.6),B(Bx(.04,.8,.04),m.trim,0,.8+i*.8,0,0,0,-.6));const c=chain(10,.07,m.trim,2.6,4.55,0);c.add(B(Bx(.5,.5,.5),m.seal,0,-1.65,0),B(Bx(.52,.05,.52),m.trim,0,-1.42,0));g.add(c);c.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*.8)*.06};return g},
 mendbridge(){const m=PM(),g=new THREE.Group();for(const x of[-1.6,1.6])g.add(B(Bx(.4,1.2,.4),m.stone2,x,.6,-.8),B(Bx(.4,1.2,.4),m.stone2,x,.6,.8));
  for(let i=0;i<9;i++){const x=-1.6+i*.4,broken=i===4||i===5;if(broken)continue;g.add(B(Bx(.36,.1,1.8),i>5?emi(C3.jade,.5):m.hair,x,1.25,0,0,0,(i%3-1)*.03))}
  g.add(B(Bx(3.6,.08,.08),m.trim,0,1.6,.9),B(Bx(3.6,.08,.08),m.trim,0,1.6,-.9));for(const[x,z]of[[0,.6],[.2,-.3]])g.add(B(Bx(.4,.08,.2),m.hair,x,.05,z,0,(x*3),.3));g.add(halo(C3.jade,1.2,1.2,1.3,0,.4));return g},
 anvilblock(){const m=PM(),g=new THREE.Group(),ir=std(0x2e2a30,{roughness:.5,metalness:.6});g.add(B(Cy(.55,.65,.6,8),m.hair,0,.3,0),B(Bx(.3,.36,.3),ir,0,.78,0),B(Bx(.9,.22,.36),ir,0,1.06,0),B(Co(.18,.45,4),ir,.62,1.06,0,0,0,-PI/2),B(Bx(.92,.03,.38),m.trim,0,1.18,0));
  g.add(B(Cy(.03,.03,.6,6),m.hair,-.2,1.25,.1,0,.6,PI/2),B(Bx(.14,.12,.2),ir,-.45,1.25,-.05),B(Cy(.12,.12,.04,10),m.seal,.15,1.22,0),B(Bx(.6,.05,.5),m.trim,.9,.03,.4,0,.4,0));return g}});
PROPS.push(['jadeforge','Jade forge','An iron furnace whose fire burns jade: the Crucible’s heat, piped up to every bench in the foundry.',5,'foundry'],['chaincrane','Chain crane','A foundry crane hauling a block of seal-wax on a long chain.',5,'foundry'],
 ['mendbridge','Mending bridge','A bridge with the middle planks missing; the new ones glow jade where somebody has started the repair.',5,'foundry'],['anvilblock','Anvil','An anvil on a stump, a hammer and a half-struck seal left on top.',5,'foundry']);
