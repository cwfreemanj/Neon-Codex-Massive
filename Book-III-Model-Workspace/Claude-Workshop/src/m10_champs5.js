/* =====================================================================  BOOK III · FIVE NEW CHAMPIONS
   Each carries one idea from the Living Lexicon into a playstyle the roster does not have yet:
   VELIS PARRHEN  (Parrhecura, frank speech kept safe)   bell-hammer herald · sonic bruiser, cone stuns and echoing shockwaves
   RENNICK STANT  (Reparastantia, repair without reward)  anchor-and-chain bridge-mender · tank, hooks and pulls, builds planks
   MIRELLE THRESH (Ethotransia, a vow carried across roles) threshold walker · glaive that splits into twin sabers (form swap)
   AEQUA LIS      (Aequicrescence, growing evenly)         gardener of the scales · seeds that grow stronger, then harvest
   KAEL ENDURAN   (Enduracura, endurance with limits)      the Long Watch · atlatl javelins, planted stakes and recall */
/* ---------- VELIS PARRHEN, THE OPEN VOICE ---------- */
const VELIS_PAL={armor:0xe8eef6,trim:0xd9a441,cloth:0x1f3a6a,glow:0x7fd8ff,hair:0x2a1a12,skin:0x8a5a3c,leather:0x4a2f22};
function bellHammer(m){const g=new THREE.Group();g.position.y=-.06;g.add(B(Cy(.035,.04,1.5,6),m.leather,0,0,.45,PI/2,0,0),B(Oc(.06),m.trim,0,0,-.32));for(let i=0;i<3;i++)g.add(B(Cy(.05,.05,.04,6),m.trim,0,0,.1+i*.38,PI/2,0,0));
 const h=new THREE.Group();h.position.z=1.25;g.add(h);h.add(B(Bx(.1,.1,.2),m.trim,0,0,0),B(Cy(.1,.24,.36,10),m.trim,0,.2,0),B(Tr(.24,.03,4,16),m.trim,0,.02,0,PI/2,0,0),B(Cy(.05,.05,.08,8),m.cloth,0,.42,0),B(Sp(.07,6),m.glow,0,.04,0),B(Cy(.16,.16,.08,8),m.armor,0,-.17,0));
 h.add(HL(m,0x7fd8ff,.6,0,.05,0,.35));g.userData.tip=addTip(g,1.35);return g}
function mkVelis(m){const R=humanoid(m,{tw:.56,th:.54,hs:.35,hw:.2,sw:.35,ul:.3,fl:.29,am:m.armor,fm:m.armor,gm:m.leather,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.leather,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.58,.3,.44),m.armor,0,.36,0),B(Bx(.62,.06,.46),m.trim,0,.53,0),B(Bx(.26,.34,.03),m.cloth,0,.26,.225));for(let i=0;i<3;i++)chest.add(B(Tr(.04+i*.035,.012,4,10,PI),m.glow,0,.25,.24,0,0,-PI/2));
 R.shL.add(B(Sp(.18,7),m.armor,.04,.04,0),B(Bx(.32,.06,.32),m.trim,.04,.16,0,0,0,-.3),B(Bx(.28,.05,.28),m.armor,.1,.06,0,0,0,-.6));R.shR.add(B(Sp(.14,6),m.armor,-.03,.02,0),B(Bx(.2,.04,.2),m.trim,-.03,.12,0,0,0,.3));
 const cp=new THREE.Group();cp.position.set(.08,.55,-.24);chest.add(cp);cp.add(B(Bx(.42,.95,.03),m.cloth,0,-.47,0,0,0,.05),B(Bx(.43,.05,.04),m.trim,0,-.95,0,0,0,.05));cp.userData.anim=(o,t)=>{o.rotation.x=.12+Math.sin(t*1.5)*.04};
 for(const s of[-1,1])body.add(B(Bx(.18,.5,.03),m.cloth,s*.11,-.28,.2,0,0,s*.05),B(Bx(.19,.04,.035),m.trim,s*.11,-.53,.2,0,0,s*.05));
 head.add(B(Bx(.065,.05,.02),m.dark,.085,.2,.175),B(Bx(.065,.05,.02),m.dark,-.085,.2,.175),B(Bx(.38,.1,.37),m.armor,0,.37,-.01),B(Bx(.38,.06,.06),m.trim,0,.34,.17),B(Bx(.04,.3,.04),m.trim,0,.48,.0));
 for(let i=0;i<6;i++){const a=-1.2+i*.48;head.add(B(Bx(.07,.22+(i%2)*.06,.07),m.hair,Math.sin(a)*.17,.15,-.12+Math.cos(a)*-.06,0,0,0))}head.add(B(Bx(.36,.2,.1),m.hair,0,.26,-.16));
 const bh=bellHammer(m);R.handR.add(bh);R.weapon=bh;R.tip=bh.userData.tip;
 return cmFinish(R,m,G)}
const VELIS_ST={Rx:-.5,re:-.9,Rz:.12,wx:.45,Lx:-.35,le:-.7,Lz:.28,rk:.1,lk:.1,cy:-.1,rl:-.08,ll:.08};
/* ---------- RENNICK STANT, THE BRIDGE-MENDER ---------- */
const RENNICK_PAL={armor:0x3f5f62,trim:0xc8783c,cloth:0xb9a27a,glow:0xffb347,hair:0x9a9aa0,skin:0xd8a888,leather:0x4a3324,wood:0x6a4428};
function anchor(m){const g=new THREE.Group();g.position.y=-.06;const c=new THREE.Group();g.add(c);for(let i=0;i<6;i++)c.add(B(Tr(.045,.014,4,8),m.trim,0,0,.05+i*.08,0,i%2?PI/2:0,0));
 const a=new THREE.Group();a.position.z=.6;g.add(a);a.add(B(Bx(.08,.08,.7),m.armor,0,0,.3),B(Tr(.08,.025,4,10),m.trim,0,0,-.08,0,PI/2,0),B(Bx(.5,.06,.08),m.armor,0,0,.12));
 for(const s of[-1,1])a.add(B(Bx(.07,.07,.36),m.armor,s*.2,0,.68,0,-s*.75,0),B(Co(.06,.16,4),m.trim,s*.33,0,.58,PI/2,0,s*.6));a.add(B(Bx(.42,.06,.08),m.armor,0,0,.72),B(Sp(.06,6),m.glow,0,0,.4));
 g.userData.tip=addTip(g,1.3);return g}
function mkRennick(m){const R=humanoid(m,{tw:.64,th:.56,hs:.35,hw:.22,sw:.4,ul:.31,fl:.3,am:m.armor,fm:m.cloth,gm:m.leather,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.leather,btr:m.trim,tm:m.armor,belt:m.leather}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.66,.3,.48),m.armor,0,.38,0),B(Bx(.7,.06,.5),m.trim,0,.55,0));for(let i=0;i<4;i++)chest.add(B(Sp(.025,4),m.trim,-.24+i*.16,.47,.245));
 const hr=new THREE.Group();hr.position.set(0,.3,.25);hr.rotation.z=.75;chest.add(hr);hr.add(B(Bx(.07,.8,.03),m.leather,0,0,0));for(let i=0;i<3;i++)hr.add(B(Tr(.06,.02,4,10),m.cloth,0,-.2+i*.18,.03));
 const bk=new THREE.Group();bk.position.set(0,.3,-.28);chest.add(bk);for(let i=0;i<4;i++)bk.add(B(Bx(.62,.12,.05),m.wood,0,-.2+i*.15,0,0,0,(i%2?.04:-.04)));bk.add(B(Bx(.06,.62,.06),m.trim,-.22,0,.03),B(Bx(.06,.62,.06),m.trim,.22,0,.03));
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Bx(.3,.16,.3),m.armor,s*.04,.06,0,0,0,-s*.2),B(Bx(.32,.04,.32),m.trim,s*.04,.15,0,0,0,-s*.2));R[s<0?'elR':'elL'].add(B(Bx(.2,.16,.2),m.armor,0,-.2,0))}
 R.handL.add(B(Bx(.2,.2,.2),m.trim,0,-.04,0),B(Sp(.03,4),m.glow,0,-.04,.11));
 head.add(B(Bx(.065,.04,.02),m.dark,.085,.21,.175),B(Bx(.065,.04,.02),m.dark,-.085,.21,.175),B(Bx(.1,.025,.02),m.hair,.085,.25,.176),B(Bx(.1,.025,.02),m.hair,-.085,.25,.176),
  B(Bx(.34,.18,.1),m.hair,0,.05,.15),B(Bx(.24,.1,.08),m.hair,0,-.04,.16),B(Bx(.38,.08,.38),m.hair,0,.38,-.02),B(Cy(.22,.24,.1,8),m.leather,0,.42,0),B(Bx(.2,.03,.2),m.trim,0,.38,.14,.3,0,0));
 for(const s of[-1,1])body.add(B(Bx(.2,.36,.04),m.leather,s*.12,-.2,.2));
 const an=anchor(m);R.handR.add(an);R.weapon=an;R.tip=an.userData.tip;return cmFinish(R,m,G)}
const RENNICK_ST={Rx:-.35,re:-.7,Rz:.15,wx:.1,Lx:-.4,le:-.9,Lz:.25,rk:.15,lk:.15,h:-.03,cx:.06,rl:-.12,ll:.12};
/* ---------- MIRELLE THRESH, THE THRESHOLD WALKER ---------- */
const MIRELLE_PAL={armor:0xb8b4d8,trim:0xe6ecf8,cloth:0x1f6f78,glow:0x6fffe0,hair:0xe8d8ff,skin:0xe8c4a8,leather:0x2a2440};
function saber(m,len){const g=new THREE.Group();g.add(B(Cy(.025,.025,.2,6),m.leather,0,0,0,PI/2,0,0),B(Bx(.2,.04,.05),m.trim,0,0,.11));const s=[[.0,.0],[.02,.25],[.05,.5]];for(const[y,z]of s)g.add(B(Bx(.025,.08,.27),m.trim,0,y,.25+z,-.08,0,0),B(Bx(.03,.025,.26),m.glow,0,y-.04,.25+z,-.08,0,0));g.add(B(Co(.04,.14,4),m.trim,0,.08,.95,PI/2-.15,0,0));return g}
function mkMirelle(m){const R=humanoid(m,{tw:.48,th:.5,hs:.34,hw:.18,sw:.31,ul:.3,fl:.28,am:m.armor,fm:m.armor,gm:m.leather,brc:m.trim,lm:m.leather,sm:m.armor,bm:m.leather,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.5,.28,.43),m.armor,0,.36,0),B(Bx(.52,.04,.45),m.trim,0,.5,0),B(Bx(.04,.3,.44),m.glow,0,.34,.0),B(Oc(.045),m.glow,0,.36,.225));
 /* a cloak over one shoulder only: one side of her is still the old role, one side the new */
 const ck=new THREE.Group();ck.position.set(.17,.56,-.05);chest.add(ck);ck.add(B(Bx(.3,1.05,.04),m.cloth,.02,-.5,-.18,.1,0,-.05),B(Bx(.36,.16,.36),m.cloth,0,-.02,.0),B(Bx(.31,.04,.05),m.trim,.02,-1.02,-.2,.1,0,-.05));ck.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*1.6)*.05};
 R.shR.add(B(Bx(.22,.05,.22),m.trim,-.03,.1,0,0,0,.35),B(Bx(.2,.05,.2),m.armor,-.06,.04,0,0,0,.6));
 for(const s of[-1,1])body.add(B(Bx(.15,.4,.03),s<0?m.leather:m.cloth,s*.1,-.22,.19,0,0,s*.05));
 head.add(B(Bx(.06,.04,.02),m.glow,.085,.2,.175),B(Bx(.065,.045,.02),m.dark,-.085,.2,.175),B(Bx(.36,.12,.37),m.hair,0,.4,-.01),B(Bx(.36,.36,.1),m.hair,0,.2,-.17),B(Bx(.08,.36,.09),m.hair,-.165,.15,.05),B(Bx(.2,.08,.06),m.hair,.07,.37,.17,0,0,-.3));
 /* the half-mask, worn pushed to the side of the head */
 head.add(B(Bx(.05,.2,.16),m.trim,.2,.24,.03,0,.2,0),B(Bx(.02,.03,.05),m.glow,.226,.27,.06));
 /* glaive form (default) and twin-saber form: the glaive's two halves ARE the sabers */
 const gl=new THREE.Group();gl.position.y=-.06;gl.add(B(Cy(.03,.03,1.3,6),m.leather,0,0,.35,PI/2,0,0),B(Cy(.045,.045,.06,6),m.glow,0,0,.35,PI/2,0,0));const s1=saber(m,1);s1.position.z=1.0;gl.add(s1);const s2=saber(m,1);s2.position.z=-.3;s2.rotation.y=PI;gl.add(s2);
 R.handR.add(gl);R.weapon=gl;R.tip=addTip(gl,1.95);const tw1=saber(m),tw2=saber(m);tw1.visible=tw2.visible=false;R.handR.add(tw1);R.handL.add(tw2);R.forms={glaive:[gl],twin:[tw1,tw2]};R.tipL=addTip(tw2,.95);
 const hs=new THREE.Group();hs.position.set(.2,-.12,.05);body.add(hs);hs.add(B(Bx(.05,.08,.3),m.leather,0,0,0,.5,0,0));
 return cmFinish(R,m,G)}
const MIRELLE_ST={Rx:-.55,re:-1.05,Rz:.12,wx:.95,wz:-.1,Lx:-.5,le:-1.1,Lz:.2,vx:.4,rk:.22,lk:.22,h:-.05,cx:.08,cy:-.2,rl:-.18,ll:.2};
function setForm(R,f){if(!R||!R.forms)return;for(const k in R.forms)for(const o of R.forms[k])o.visible=(k===f)}
/* ---------- AEQUA LIS, THE EVEN HAND ---------- */
const AEQUA_PAL={armor:0x4f6b3a,trim:0xd9b44a,cloth:0xefe6c8,glow:0x9dff6a,hair:0x7a3a1a,skin:0xc98d64,leather:0x5a3a22,wood:0x6a4428};
function mkAequa(m){const R=humanoid(m,{tw:.48,th:.5,hs:.35,hw:.18,sw:.3,ul:.29,fl:.27,am:m.cloth,fm:m.cloth,gm:m.skin,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.leather,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.5,.3,.43),m.armor,0,.32,0),B(Bx(.52,.05,.45),m.trim,0,.46,0));const sc=new THREE.Group();sc.position.set(0,.3,.225);chest.add(sc);sc.add(B(Bx(.02,.18,.02),m.trim,0,0,0),B(Bx(.18,.02,.02),m.trim,0,.08,0),B(Cy(.04,.03,.015,6),m.glow,.08,.02,0,PI/2,0,0),B(Cy(.04,.03,.015,6),m.trim,-.08,.02,0,PI/2,0,0));
 /* long robe split for walking, with leaf hems */
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.11,0,.17);body.add(p);p.add(B(Bx(.19,.7,.03),m.cloth,0,-.35,0,0,0,s*.06));for(let i=0;i<3;i++)p.add(B(Co(.04,.12,4),m.armor,-.06+i*.06,-.72,0,PI,0,0));p.userData.anim=(o,t)=>{o.rotation.x=.04+Math.sin(t*1.8+s)*.03}}
 const bk=new THREE.Group();bk.position.set(0,0,-.17);body.add(bk);bk.add(B(Bx(.42,.72,.03),m.cloth,0,-.36,0));for(let i=0;i<4;i++)bk.add(B(Co(.04,.12,4),m.armor,-.15+i*.1,-.74,0,PI,0,0));
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Sp(.13,6),m.armor,s*.02,.03,0));for(let i=0;i<3;i++)sh.add(B(Bx(.05,.14,.02),m.glow,s*(.05+i*.04),.12,.05-i*.05,0,0,-s*(.4+i*.3)))}
 /* broad gardener's hat with a ring of leaves */
 head.add(B(Bx(.065,.05,.02),m.dark,.085,.2,.175),B(Bx(.065,.05,.02),m.dark,-.085,.2,.175),B(Bx(.36,.3,.1),m.hair,0,.2,-.17),B(Bx(.08,.34,.09),m.hair,.165,.14,.04),B(Bx(.08,.34,.09),m.hair,-.165,.14,.04),
  B(Cy(.38,.4,.04,10),m.wood,0,.42,0),B(Cy(.2,.24,.16,8),m.wood,0,.5,0),B(Cy(.245,.245,.04,8),m.trim,0,.46,0));for(let i=0;i<7;i++){const a=i/7*PI*2;head.add(B(Bx(.1,.02,.05),m.glow,Math.cos(a)*.3,.44,Math.sin(a)*.3,0,-a,0))}
 /* sickle-scythe in the right hand, seed censer swinging from the left */
 const sy=new THREE.Group();sy.position.y=-.06;sy.add(B(Cy(.03,.034,1.4,6),m.wood,0,0,.42,PI/2,0,0),B(Cy(.045,.045,.05,6),m.trim,0,0,1.1,PI/2,0,0));const bl=new THREE.Group();bl.position.set(0,0,1.12);sy.add(bl);
 for(let i=0;i<5;i++){const a=i*.35;bl.add(B(Bx(.03,.08,.2),m.trim,0,Math.sin(a)*.3+.05,-Math.cos(a)*.3+.3,a,0,0),B(Bx(.035,.025,.19),m.glow,0,Math.sin(a)*.27+.02,-Math.cos(a)*.27+.3,a,0,0))}
 R.handR.add(sy);R.weapon=sy;R.tip=addTip(sy,1.3);
 const cz=chain(4,.03,m.trim,0,-.1,0);const cn=new THREE.Group();cn.position.y=-.38;cz.add(cn);cn.add(B(Sp(.11,7),m.trim,0,0,0),B(Cy(.1,.1,.04,8),m.trim,0,.08,0),B(Oc(.05),m.glow,0,0,.0),HL(m,0x9dff6a,.6,0,0,0,.45));for(let i=0;i<4;i++){const a=i*1.57;cn.add(B(Bx(.02,.12,.02),m.glow,Math.cos(a)*.08,.0,Math.sin(a)*.08))}
 R.handL.add(cz);cz.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*2.2)*.35;o.rotation.z=Math.cos(t*1.7)*.15};R.tipL=addTip(cn,0);
 return cmFinish(R,m,G)}
const AEQUA_ST={Rx:-.5,re:-.95,Rz:.12,wx:.5,Lx:-.3,le:-.5,Lz:.25,rk:.06,lk:.06,cy:-.08};
/* ---------- KAEL ENDURAN, THE LONG WATCH ---------- */
const KAEL_PAL={armor:0xc7a77a,trim:0xb8823a,cloth:0x7a2a22,glow:0xffd27a,hair:0x1a1414,skin:0x6a4630,leather:0x4a2f22,wood:0x7a5232};
function javelin(m,glow){const g=new THREE.Group();g.add(B(Cy(.02,.02,1.4,5),m.wood,0,0,0,PI/2,0,0),B(Co(.045,.2,4),m.trim,0,0,.78,PI/2,0,0),B(Bx(.05,.012,.14),m.cloth,0,0,-.62),B(Bx(.012,.05,.14),m.cloth,0,0,-.62));if(glow)g.add(B(Bx(.02,.02,.12),m.glow,0,0,.66));return g}
function mkKael(m){const R=humanoid(m,{tw:.5,th:.52,hs:.34,hw:.19,sw:.32,ul:.3,fl:.29,am:m.cloth,fm:m.skin,gm:m.leather,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.leather,btr:m.trim,tm:m.armor,belt:m.leather}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.52,.28,.44),m.armor,0,.34,0),B(Bx(.54,.04,.45),m.trim,0,.48,0),B(Cy(.06,.06,.02,8),m.trim,0,.4,.23,PI/2,0,0),B(Oc(.035),m.glow,0,.4,.245));
 /* scarf hood and a long sash */
 head.add(B(Bx(.065,.04,.02),m.glow,.085,.2,.175),B(Bx(.065,.04,.02),m.glow,-.085,.2,.175),B(Bx(.4,.14,.4),m.cloth,0,.38,-.01),B(Bx(.4,.36,.1),m.cloth,0,.2,-.18),B(Bx(.1,.34,.38),m.cloth,.17,.2,0),B(Bx(.1,.34,.38),m.cloth,-.17,.2,0),B(Bx(.36,.12,.1),m.cloth,0,.08,.16));
 const ss=new THREE.Group();ss.position.set(-.1,.42,-.2);head.add(ss);ss.add(B(Bx(.12,.5,.03),m.cloth,0,-.3,0,.3,0,.1));ss.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.8)*.12};
 /* quiver of javelins across the back */
 const qv=new THREE.Group();qv.position.set(0,.3,-.25);qv.rotation.z=-.5;chest.add(qv);qv.add(B(Cy(.09,.08,.7,8),m.leather,0,0,0),B(Cy(.095,.095,.04,8),m.trim,0,.3,0));for(let i=0;i<4;i++){const j=javelin(m,false);j.rotation.x=-PI/2;j.position.set(-.03+i*.02,.65,-.02+((i*7)%3)*.02);j.scale.setScalar(.75);qv.add(j)}
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Bx(.2,.08,.22),m.armor,s*.03,.08,0,0,0,-s*.3))}
 for(const s of[-1,1])body.add(B(Bx(.16,.36,.03),m.cloth,s*.1,-.2,.19,0,0,s*.06));body.add(B(Bx(.42,.1,.3),m.leather,0,-.04,0));
 /* atlatl (throwing stick) with a javelin nocked */
 const at=new THREE.Group();at.position.y=-.06;at.add(B(Bx(.06,.05,.6),m.wood,0,0,.25),B(Co(.03,.08,4),m.trim,0,.04,.56,0,0,0),B(Bx(.07,.06,.1),m.leather,0,0,0));const jv=javelin(m,true);jv.position.set(0,.06,.6);at.add(jv);R.javelin=jv;
 R.handR.add(at);R.weapon=at;R.tip=addTip(at,1.3);R.handL.add(B(Bx(.03,.16,.03),m.leather,0,-.08,.06));
 return cmFinish(R,m,G)}
const KAEL_ST={Rx:-.3,re:-.6,Rz:.18,wx:.5,Lx:-.5,le:-.7,Lz:.15,rk:.12,lk:.12,cy:.15,rl:-.1,ll:.1};
/* ---------- kit data (shared with the game: the game supplies the effects) ---------- */
const AB_=(id,key,name,cd,mp,clip,d0,rel,icon,col,desc,fx)=>({id,key,name,cd,mp,clip,d0,rel,icon,col,desc,fx});
const B3K={
 velis:{name:'Velis Parrhen',title:'The Open Voice',role:'Herald · Sonic Bruiser',st:[200,26,24,16,1.0,.95],mana:110,mrate:10,lex:'Parrhecura: frank speech kept safe for the one who speaks it.',
  passive:{name:'Frank Word',description:'Every third basic strike rings the bell: a 5m cone shockwave that staggers foes. While Safe Harbor is up, the ring also restores 2% health.'},
  combo:[['Bell Strike','slashR',.48,.5,'A heavy swing of the bell-hammer.'],['Back Peal','slashL',.5,.5,'A returning swing.'],['Rung Out','chop',.66,.55,'Overhead strike that rings the bell (Frank Word).']],
  ab:[AB_('plain','1','Plain Speech',8,18,'shout',.6,.45,'❝','#7fd8ff','Shout down a 7m cone: 24 damage and a 0.8s stun.',{fx:'cone',col:0x7fd8ff,r:4}),
   AB_('harbor','2','Safe Harbor',13,22,'pray',.6,.4,'⛨','#d9a441','For 4s you take far less damage and knockback; foes who strike you are pushed back by the bell.',{fx:'ward',col:0xd9a441,r:1.2}),
   AB_('peal','3','Peal',9,22,'leap',.8,.62,'🔔','#7fd8ff','Leap up to 8m and bring the bell down: 30 damage in 4m and a 0.6s stun.',{fx:'wave',col:0x7fd8ff,r:3}),
   AB_('hear','4','Hear Me',12,16,'shout',.6,.4,'◉','#d9a441','Every foe within 8m is pulled toward you and must answer you; you take 20% less damage for 3s.',{fx:'ring',col:0xd9a441,r:3.5}),
   AB_('line','E','Resonant Line',14,28,'chop',.7,.5,'≋','#7fd8ff','Strike the ground: a 16m line of sound for 30 damage that echoes twice more (18 each).',{fx:'line',col:0x7fd8ff,r:6}),
   AB_('unmuted','F','The Unmuted',22,45,'castUp',1.2,.55,'✺','#7fd8ff','Ring the great peal: three rings of sound in 9m (26, 26, 40 damage), each one staggering.',{fx:'nova',col:0x7fd8ff,r:4.5})]},
 rennick:{name:'Rennick Stant',title:'The Bridge-Mender',role:'Bridge-Mender · Tank & Control',st:[240,34,22,10,.95,.9],mana:100,mrate:9,lex:'Reparastantia: a repair is owed even when reconciliation is not promised.',
  passive:{name:'Owed Repair',description:'Damage you take fills Repair (up to 100). Rivet Slam and Span spend it: each point heals you for 0.4% of your health.'},
  combo:[['Anchor Swing','slashR',.55,.5,'A wide swing of the anchor.'],['Chain Lash','slashL',.55,.5,'The chain whips back.'],['Keel Drop','chop',.75,.55,'Drop the anchor: a small quake.']],
  ab:[AB_('hook','1','Anchor Cast',8,16,'thrust',.6,.4,'⚓','#ffb347','Throw the anchor 12m: the first foe it hits takes 22 damage and is hauled to you.',{fx:'thrust',col:0xffb347,r:6}),
   AB_('plank','2','Plank Wall',14,22,'castDown',.6,.45,'▤','#c8783c','Slam a wall of planks into the ground in front of you for 5s: foes in front are shoved back and you are warded.',{fx:'ward',col:0xc8783c,r:1.4}),
   AB_('rivet','3','Rivet Slam',9,18,'chop',.7,.55,'✚','#ffb347','Punch the ground with the rivet gauntlet: 26 damage in 3.5m and a 1s stun. Spends Repair to heal.',{fx:'wave',col:0xffb347,r:2.6}),
   AB_('tow','4','Tow Line',9,14,'thrust',.5,.3,'⇢','#ffb347','Cast the anchor ahead and haul yourself 10m along the chain, striking foes on arrival.',{fx:'dash',col:0xffb347}),
   AB_('keel','E','Keel',15,26,'spin',1.4,.2,'⟳','#c8783c','Spin the anchor on its chain for 2.5s: 10 damage in 4m every 0.25s, dragging foes inward.',{fx:'ring',col:0xc8783c,r:3.2}),
   AB_('span','F','Span',22,40,'castDown',1.1,.55,'⌇','#ffb347','Lay a bridge of light 14m long: 40 damage along it, then you are healed by Repair and warded while you stand on it for 5s.',{fx:'line',col:0xffb347,r:7})]},
 mirelle:{name:'Mirelle Thresh',title:'The Threshold Walker',role:'Threshold Walker · Form-Swap Duelist',st:[165,20,28,14,1.1,1.15],mana:100,mrate:12,lex:'Ethotransia: carrying a commitment worth keeping across a change of role.',
  passive:{name:'Carried Vow',description:'Swapping between Glaive and Twin forms keeps your combo going and empowers your next two hits by 40%. The Glaive reaches; the Twin sabers strike fast.'},
  combo:[['Glaive Sweep','slashR',.5,.5,'Glaive: a long sweep.'],['Glaive Return','slashL',.5,.5,'Glaive: the returning arc.'],['Glaive Lunge','thrust',.6,.5,'Glaive: a reaching thrust.']],
  ab:[AB_('cross','1','Crossing',6,14,'evade',.45,.2,'⇄','#6fffe0','Swap forms and dash 5m through foes, cutting each for 18. Starts Carried Vow.',{fx:'dash',col:0x6fffe0}),
   AB_('line','2','Threshold',12,20,'castDown',.6,.4,'⊟','#6fffe0','Draw a 10m threshold across your front for 5s: foes who cross it take 12 damage and are slowed 40%.',{fx:'line',col:0x6fffe0,r:5}),
   AB_('turn','3','Turning',8,18,'spin',.7,.45,'↻','#e6ecf8','Spin with both forms at once: 24 damage in 3.5m, twice.',{fx:'ring',col:0xe6ecf8,r:2.8}),
   AB_('kept','4','Kept Charge',14,16,'pray',.4,.2,'◇','#6fffe0','For 5s every hit restores 2 mana and each form swap releases a 3m burst of 16.',{fx:'burst',col:0x6fffe0}),
   AB_('door','E','Doorway Cut',13,28,'chop',.8,.55,'⊓','#6fffe0','A vertical cut that opens a doorway of light 14m long: 34 damage to everything in it.',{fx:'line',col:0x6fffe0,r:7}),
   AB_('passage','F','Passage',22,42,'evade',1.4,.1,'≫','#6fffe0','Pass through five doorways in a blink: five dashes between the nearest foes, 22 damage each, swapping form each time.',{fx:'dash',col:0x6fffe0})]},
 aequa:{name:'Aequa Lis',title:'The Even Hand',role:'Gardener of the Scales · Zone Mage',st:[150,16,10,30,1.0,1.0],mana:135,mrate:12,lex:'Aequicrescence: growing evenly, so that no one’s share is taken to feed another’s.',
  passive:{name:'Even Measure',description:'Dealing damage and restoring health within 4s of each other balances the scales: your next ability is 30% stronger.'},
  combo:[['Sickle Cut','slashR',.46,.5,'A short sickle cut that throws a seed (12m bolt).'],['Censer Swing','slashL',.46,.5,'The censer scatters a seed bolt.'],['Reap','chop',.62,.55,'A heavier seed burst.']],
  ab:[AB_('sow','1','Sow',7,16,'castDown',.55,.4,'❀','#9dff6a','Sow a 3m seed bed within 12m for 6s. It deals 4 damage per second, growing by 3 every second it lives.',{fx:'heal',col:0x9dff6a,r:2}),
   AB_('prune','2','Prune',7,14,'slashR',.5,.5,'✂','#d9b44a','A wide 4.5m sweep: 22 damage, slows 30%.',{fx:'slash',col:0xd9b44a}),
   AB_('tend','3','Tend',12,22,'pray',.6,.4,'✿','#9dff6a','Grow a 3.5m grove where you stand for 6s: it restores 6 × magic health each second while you stay in it.',{fx:'heal',col:0x9dff6a,r:2.2}),
   AB_('root','4','Rootbind',12,20,'castDown',.6,.45,'⌘','#9dff6a','Roots burst up in a 3.5m area within 12m: 18 damage and a 1.4s root.',{fx:'burst',col:0x9dff6a,at:'tip'}),
   AB_('even','E','Even Growth',14,24,'castUp',.7,.45,'⚖','#d9b44a','Every seed bed and grove you own pulses at once: 20 damage from each bed and 10 × magic healing for you per grove.',{fx:'ring',col:0xd9b44a,r:3}),
   AB_('harvest','F','Harvest',24,45,'cast',1.1,.55,'✸','#9dff6a','Reap everything you have grown: every bed bursts for 40 damage in 4m (more the longer it grew), then a 6m harvest wave deals 24.',{fx:'nova',col:0x9dff6a,r:4})]},
 kael:{name:'Kael Enduran',title:'The Long Watch',role:'The Long Watch · Javelin Marksman',st:[150,18,30,10,1.05,1.0],mana:100,mrate:11,lex:'Enduracura: endurance with limits, steady over a long watch, and knowing when to rest.',
  passive:{name:'Steady Watch',description:'Standing still for 1s steadies you: your next throw deals 50% more and pierces one more foe. Moving resets it.'},
  combo:[['Cast','thrust',.5,.45,'Throw a javelin (20m).'],['Cast','thrust',.5,.45,'Throw a javelin.'],['Heavy Cast','thrust',.7,.5,'A heavy javelin that pierces.']],
  ab:[AB_('long','1','Long Throw',7,16,'thrust',.7,.5,'➶','#ffd27a','A javelin flies 28m, piercing every foe for 30 damage.',{fx:'bolt',col:0xffd27a,big:1}),
   AB_('stake','2','Stake',10,18,'castDown',.6,.45,'⫯','#b8823a','Plant a javelin within 12m for 8s: foes within 3.5m are slowed 35% and take 6 damage each second.',{fx:'pillar',col:0xb8823a,r:.5}),
   AB_('volley','3','Volley',12,24,'castUp',.8,.5,'⁂','#ffd27a','Throw five javelins high; they land across a 5m area within 16m for 18 damage each.',{fx:'burst',col:0xffd27a,at:'tip'}),
   AB_('vault','4','Vault',9,12,'leap',.6,.2,'⤴','#ffd27a','Pole-vault 7m backward over your javelin; you cannot be hit in the air.',{fx:'dash',col:0xffd27a}),
   AB_('recall','E','Recall',12,20,'pray',.6,.4,'↩','#ffd27a','Call every planted javelin back to your hand; each one strikes everything on its path for 26.',{fx:'line',col:0xffd27a,r:6}),
   AB_('watch','F','Last Watch',24,40,'thrust',2.4,.1,'☼','#ffd27a','Plant your feet: for 2.4s throw a javelin every 0.2s at the nearest foe (14 damage each, piercing), and take 30% less damage.',{fx:'bolt',col:0xffd27a})]}};
