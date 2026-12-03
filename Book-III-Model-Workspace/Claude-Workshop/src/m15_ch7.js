/* =====================================================================  BOOK III · CHAPTER VII · THE CONCORDANT TRIAL  (does the will to be righteous survive the duty to revise itself?)
   The Court Remade. Ivory and jade, gold seams in old marble, morning light. What remains of the old court's certainty has stood up
   on its own: the rules that never bend, the edicts that sweep, and the Unrevised itself. */
/* ---------- FIXED RULE: a floating marble obelisk carved with one law and a single gold eye. Moves only in straight lines, like a rook,
   and judges along the cross it stands on. */
const RULE_PAL={armor:0xf2ead8,trim:0xffc35a,cloth:0x8a8296,glow:0xffe6a0,hair:0x2a2232,skin:0x141626,marble:0xe8e2d4};
function mkFixedRule(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.6;root.add(body);R.body=body;
 body.add(B(Bx(.6,2.0,.6),m.armor,0,0,0),B(Co(.43,.5,4),m.armor,0,1.25,0,0,PI/4,0),B(Bx(.66,.08,.66),m.trim,0,.9,0),B(Bx(.66,.08,.66),m.trim,0,-.9,0),B(Co(.35,.4,4),m.armor,0,-1.2,0,PI,PI/4,0));
 for(let i=0;i<6;i++)body.add(B(Bx(.36-((i*7)%3)*.06,.035,.02),m.hair,0,.55-i*.18,.31));
 const head=new THREE.Group();head.position.set(0,.78,.31);body.add(head);R.head=head;head.add(eyeGlyph(m.trim,m.glow,.9),HL(m,0xffe6a0,.6,0,0,.05,.4));
 const ring=new THREE.Group();body.add(ring);ring.add(B(Tr(.65,.03,4,24),m.trim,0,0,0,PI/2,0,0));for(let i=0;i<4;i++){const a=i/4*PI*2;ring.add(B(Bx(.1,.1,.1),m.glow,Math.cos(a)*.65,0,Math.sin(a)*.65))}ring.userData.anim=(o,t)=>{o.rotation.y=t*.8;o.position.y=Math.sin(t*1.4)*.2};
 R.shL=ring;R.shR=ring;G.userData.rig=R;R.m=m;outlineify(G);return G}
/* ---------- EDICT: a seraph made of an unrolled scroll, four paper wings and a gavel-halo. Sweeps a beam of law around itself. */
const EDICT_PAL={armor:0xf1e8d0,trim:0xffc35a,cloth:0xe8e2d4,glow:0xffe6a0,hair:0x8a8296,skin:0x141626,paper:0xf1e8d0};
function mkEdict(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=2;root.add(body);R.body=body;
 /* the scroll: two gold rods and a long unrolled page between them */
 body.add(B(Cy(.06,.06,.7,8),m.trim,0,.55,0,0,0,PI/2),B(Cy(.06,.06,.7,8),m.trim,0,-.75,.05,0,0,PI/2),B(Bx(.6,1.3,.02),m.paper,0,-.1,0));for(let i=0;i<7;i++)body.add(B(Bx(.4-((i*5)%3)*.08,.025,.025),m.hair,0,.35-i*.15,.015));
 for(const x of[-.38,.38])body.add(B(Sp(.07,6),m.trim,x,.55,0),B(Sp(.07,6),m.trim,x,-.75,.05));
 const head=new THREE.Group();head.position.set(0,.85,0);body.add(head);R.head=head;head.add(B(Tr(.25,.03,4,18),m.trim,0,0,0),B(Bx(.18,.08,.08),m.trim,0,.0,0),B(Bx(.04,.24,.04),m.trim,0,-.14,0),HL(m,0xffe6a0,.9,0,0,0,.45));
 R.wings=[];for(const s of[-1,1])for(const up of[1,0]){const w=new THREE.Group();w.position.set(s*.32,up?.35:-.2,-.05);body.add(w);for(let i=0;i<4;i++)w.add(B(Bx(.5-i*.06,.14,.01),m.paper,s*(.25+i*.04),-.05-i*.1,0,0,0,s*(.2+i*.12)));w.userData.s=s;w.userData.up=up;R.wings.push(w)}
 R.shL=R.wings[2];R.shR=R.wings[0];G.userData.rig=R;R.m=m;outlineify(G);return G}
function edictFlap(R,t,sp,a){for(const w of R.wings)w.rotation.z=w.userData.s*(Math.sin(t*sp+(w.userData.up?0:1.2))*a+.1)}
/* ---------- ABSOLON, THE UNREVISED (final boss · ch VII): the certainty Aequivar set down in Chapter III, risen by itself. A faceless
   colossus of white marble and black glass, hollow, the Grand Scales set into its chest and a gavel-sword in its hand. It cannot change,
   so it repeats; when its scales break it starts to change, badly. */
const ABSO_PAL={armor:0xf2ead8,trim:0xffc35a,cloth:0x1e1418,glow:0xffe6a0,hair:0x1e1418,skin:0x141626,ob:C3.ob,ember:C3.ember,jade:C3.jade,marble:0xe8e2d4};
function mkAbsolon(m){const R=humanoid(m,{tw:.76,th:.66,hs:.36,hw:.27,sw:.5,ul:.36,fl:.34,by0:.84,noFace:1,am:m.armor,fm:m.ob,gm:m.ob,brc:m.trim,lm:m.armor,sm:m.ob,bm:m.ob,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 for(const lg of[R.legL,R.legR])lg.scale.set(1.15,1.1,1.15);
 /* split down the middle: marble on its right, black glass on its left, joined by a gold seam */
 chest.add(B(Bx(.4,.66,.48),m.armor,-.2,.33,0),B(Bx(.4,.66,.48),m.ob,.2,.33,0),B(Bx(.04,.7,.5),m.trim,0,.33,0),B(Bx(.86,.08,.52),m.trim,0,.66,0));
 /* the Grand Scales in its chest: a beam and two pans in a recess */
 const sc=new THREE.Group();sc.position.set(0,.38,.26);chest.add(sc);R.scales=sc;sc.add(B(Bx(.6,.04,.04),m.trim,0,.12,0),B(Bx(.04,.2,.04),m.trim,0,.02,0),B(Oc(.05),m.glow,0,.15,.02));
 R.pans=[];for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.28,.12,0);sc.add(p);p.add(B(Bx(.01,.18,.01),m.trim,0,-.09,0),B(Cy(.1,.06,.03,10),s<0?m.armor:m.ob,0,-.18,0));R.pans.push(p)}
 sc.add(HL(m,0xffe6a0,1,0,0,.05,.35));sc.userData.anim=(o,t)=>{o.children[0].rotation.z=Math.sin(t*.8)*.12};
 /* faceless helm: a smooth ovoid, half and half, crowned with a broken laurel */
 head.add(B(Sp(.22,10),m.armor,-.0,.24,0),B(CyP(.225,.225,.4,10,0,PI),m.ob,0,.24,0,0,0,0),B(Tr(.22,.015,4,18),m.trim,0,.24,0,0,0,PI/2));head.children[0].scale.set(1,1.3,1);head.children[1].scale.set(1,1.02,1);
 for(let i=0;i<7;i++){const a=-1.2+i*.4;head.add(B(Bx(.12,.04,.04),m.trim,Math.sin(a)*.22,.5,Math.cos(a)*.22-.02,0,a,.4))}
 /* pauldrons, one marble wing-plate and one glass */
 for(const s of[-1,1]){const p=R[s<0?'shR':'shL'];p.add(B(Sp(.28,7),s<0?m.armor:m.ob,s*.05,.06,0),B(Bx(.44,.06,.4),m.trim,s*.05,.18,0,0,0,-s*.2));const w=new THREE.Group();w.position.set(s*.1,.3,-.15);p.add(w);for(let i=0;i<4;i++)w.add(B(Bx(.08,.7-i*.12,.04),s<0?m.armor:m.ob,s*i*.1,.3,-i*.04,0,0,-s*(.2+i*.15)))}
 /* the gavel-sword: a blade with a hammer-head guard */
 const sw=new THREE.Group();sw.position.y=-.06;sw.add(B(Cy(.04,.05,.5,6),m.ob,0,0,0,PI/2,0,0),B(Bx(.5,.24,.24),m.trim,0,0,.3),B(Bx(.52,.08,.26),m.armor,0,0,.3));
 sw.add(B(Bx(.05,.24,1.9),m.armor,0,0,1.35),B(Bx(.06,.08,1.85),m.jade,0,.0,1.35),B(Co(.14,.4,4),m.armor,0,0,2.45,PI/2,PI/4,0));sw.add(HL(m,0xffe6a0,.9,0,0,1.6,.25));R.handR.add(sw);R.weapon=sw;R.tip=addTip(sw,2.4);
 R.handL.add(B(Bx(.18,.16,.2),m.ob,0,-.05,0));
 return cmFinish(R,m,G)}
const ABSO_ST={Rx:-.35,re:-.6,Rz:.12,wx:.2,Lx:-.25,le:-.4,Lz:.18,rk:.1,lk:.1,h:-.03};
/* break the scales in Absolon's chest (phase two) */
function absoBreak(R,on){if(!R.pans)return;R.pans.forEach((p,i)=>{p.visible=!on;});if(R.scales)R.scales.children[0].rotation.z=on?.6:0}
/* ---------- Chapter VII props (the court remade) ---------- */
Object.assign(PR,{
 revisionpillar(){const m=PM(),g=new THREE.Group();g.add(B(Cy(.7,.85,.3,8),m.stone2,0,.15,0),B(Cy(.42,.48,3.6,8),m.marble,0,2.1,0),B(Cy(.6,.5,.3,8),m.marble,0,4.05,0));
  for(let i=0;i<4;i++){const y=.8+i*.85,a=i*1.3;g.add(B(Bx(.05,.6,.05),emi(C3.jade,1.2),Math.cos(a)*.44,y,Math.sin(a)*.44,0,-a,.4))}g.add(B(Tr(.46,.04,4,16),m.gold,0,2.4,0,PI/2,0,0),halo(C3.jade,1.2,0,2.4,0,.35));return g},
 jurybench(){const m=PM(),g=new THREE.Group();g.add(B(Bx(3.2,.5,.9),m.marble,0,.25,0),B(Bx(3.2,1.2,.15),m.marble,0,.9,-.4),B(Bx(3.3,.06,.2),m.gold,0,1.52,-.4),B(Bx(3.25,.06,.95),m.gold,0,.52,0));
  for(let i=0;i<5;i++){const x=-1.2+i*.6;g.add(B(Bx(.24,.32,.02),m.paper,x,.95,-.32,0,0,(i%2?.06:-.06)),B(Cy(.04,.04,.02,8),i%2?emi(C3.jade,1.2):m.seal,x,.82,-.31,PI/2,0,0))}return g},
 mendedscales(){const m=PM(),g=PR.grandscales();g.add(B(Tr(.28,.05,4,14),emi(C3.jade,1.4),0,4.1,0,PI/2,0,0),B(Bx(.06,1.2,.06),emi(C3.jade,1.2),.08,2.6,.17,0,0,.12),B(Bx(.06,.8,.06),emi(C3.jade,1.2),-.1,1.4,.18,0,0,-.2),halo(C3.jade,1.6,0,2,0,.3));return g}});
PROPS.push(['revisionpillar','Revision pillar','A court pillar whose cracks have been filled with jade instead of plaster: the repair left visible.',7,'trial'],['jurybench','Witness bench','A long marble bench for witnesses, where anyone may now sit and be heard.',7,'trial'],
 ['mendedscales','The Mended Scales','The Grand Scales, cracked through in Chapter III and mended in jade. They still sway.',7,'trial']);
