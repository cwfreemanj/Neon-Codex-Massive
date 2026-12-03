/* Reference shelf: the live game's own champion builders, copied verbatim so new designs can be compared side by side. */
const NCREF=(()=>{
const {PI,prim,emi,bas,HaloL,blade,addTip,cape,ponytail,humanoid,cmFinish,featherWing,batWing,wingPair,wingPose}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,halo}=prim;
const H={humanoid,cmFinish,addTip};const CORI={featherWing,batWing,wingPair,wingPose};
const HL=HaloL;
/* ======= STARR · warrior ======= */
function mkStarr(m){const R=humanoid(m,{am:m.armor,gm:m.trim,bm:m.armor,btr:m.trim,fm:m.armor}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.5,.2,.44),m.armor,0,.38,0),B(Bx(.1,.3,.06),m.trim,0,.26,.23),B(Oc(.07),m.glow,0,.3,.26),B(Bx(.58,.07,.46),m.trim,0,.5,0),B(Bx(.56,.05,.44),m.trim,0,.04,0));
 for(const s of[-1,1]){body.add(B(Bx(.2,.32,.05),m.armor,s*.12,-.2,.17,.28,0,s*.08),B(Bx(.2,.32,.05),m.armor,s*.12,-.2,-.17,-.28,0,s*.08),B(Bx(.2,.04,.06),m.trim,s*.12,-.35,.2,.28,0,0))}
 R.shL.add(B(Sp(.22,7),m.armor,.04,.02,0),B(Tr(.22,.03,5,12),m.trim,.04,.02,0,PI/2,0,.4),B(Co(.06,.2,4),m.trim,.1,.17,0,0,0,-.5));R.shR.add(B(Sp(.17,6),m.armor,-.03,.02,0),B(Bx(.34,.07,.3),m.cloth,-.08,.1,0,0,0,.3));
 head.add(B(Bx(.4,.14,.4),m.hair,0,.4,-.01),B(Bx(.4,.2,.1),m.hair,0,.28,-.16),B(Bx(.07,.2,.07),m.hair,.2,.24,.12),B(Bx(.07,.2,.07),m.hair,-.2,.24,.12),B(Bx(.4,.05,.4),m.trim,0,.35,0),B(Oc(.045),m.glow,0,.35,.21),B(Bx(.06,.05,.02),m.dark,.09,.2,.18),B(Bx(.06,.05,.02),m.dark,-.09,.2,.18));
 const pt=ponytail(m,3,0,.38,-.22,.14);head.add(pt);R.tail=pt;
 const cp=cape(m,.5,.95,.46,-.24);chest.add(cp);R.cape=cp;
 const sw=blade(m,1.12,.17);R.handR.add(sw);sw.position.y=-.08;R.weapon=sw;R.tip=addTip(sw,1.4);
 R.handR.add(HaloL(m,0x39e8ff,.7,0,-.06,.9,.35));
 return cmFinish(R,m,G)}
/* ======= AUREALIUS · sorcerer ======= */
function mkAure(m){const R=humanoid(m,{tw:.5,th:.5,hs:.34,am:m.cloth,fm:m.cloth,gm:m.skin,brc:m.trim,lm:m.cloth,sm:m.cloth,bm:m.dark,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 body.add(B(Cy(.2,.46,.78,9),m.cloth,0,-.32,0),B(Cy(.47,.47,.05,9),m.trim,0,-.7,0),B(Bx(.1,.62,.04),m.trim,.12,-.3,.3,0,0,.12),B(Bx(.1,.62,.04),m.trim,-.12,-.3,-.3,0,0,.12));
 chest.add(B(Bx(.52,.52,.42),m.cloth,0,.26,0),B(Bx(.1,.5,.04),m.trim,.1,.28,.22,0,0,.3),B(Oc(.07),m.glow,0,.34,.25),B(Bx(.62,.1,.5),m.armor,0,.5,0),B(Cy(.34,.4,.1,8),m.armor,0,.56,0));
 for(const s of[-1,1]){chest.add(B(Co(.09,.34,4),m.trim,s*.36,.62,0,0,0,-s*.7),B(Sp(.15,6),m.armor,s*.33,.48,0))}
 head.add(B(Bx(.44,.4,.44),m.cloth,0,.2,-.02),B(Co(.22,.5,6),m.cloth,0,.58,-.1,-.3,0,0),B(Bx(.3,.28,.12),m.dark,0,.2,.2),B(Bx(.08,.04,.03),m.glow,.08,.22,.27),B(Bx(.08,.04,.03),m.glow,-.08,.22,.27),B(Bx(.44,.05,.46),m.trim,0,.42,0),B(Bx(.05,.4,.05),m.hair,.2,.0,.14),B(Bx(.05,.4,.05),m.hair,-.2,.0,.14));
 const st=new THREE.Group();st.position.y=-.1;st.add(B(Cy(.028,.034,1.7,6),m.wood,0,0,.55,PI/2,0,0),B(Oc(.15),m.glow,0,0,1.5),B(Tr(.2,.022,4,14),m.trim,0,0,1.5,0,PI/2,0),B(Co(.04,.26,4),m.trim,0,.14,1.34,PI/2+.3,0,0),B(Co(.04,.26,4),m.trim,0,-.14,1.34,PI/2-.3,0,0),B(Sp(.06,6),m.trim,0,0,-.3));
 R.handR.add(st);R.weapon=st;st.add(HaloL(m,0xff4d7a,1.3,0,0,1.5,.55));R.tip=addTip(st,1.5);
 const mkOrb=i=>{const o=B(Oc(.09),m.glow,0,0,0);o.castShadow=false;o.userData.anim=(ob,t)=>{const a=t*1.6+i*3.14159;ob.position.set(Math.cos(a)*.7,.95+Math.sin(t*2+i)*.12,Math.sin(a)*.7);ob.rotation.set(t*2,t*3,0)};return o};
 root_add(R,mkOrb(0),mkOrb(1));
 const cp=cape(m,.46,.8,.46,-.22);chest.add(cp);R.cape=cp;
 return cmFinish(R,m,G)}
function root_add(R,...o){for(const x of o)R.root.add(x)}

function excalibur(m){const g=new THREE.Group();g.position.y=-.05;
 g.add(B(Bx(.05,.11,1.15),m.steel,0,0,.82),B(Bx(.06,.035,1.1),m.glow,0,.055,.8),B(Bx(.06,.035,1.1),m.glow,0,-.055,.8),B(Co(.08,.24,4),m.steel,0,0,1.5,PI/2,PI/4,0),
  B(Bx(.42,.06,.08),m.trim,0,0,.22),B(Cy(.03,.03,.22,6),m.dark,0,0,.08,PI/2,0,0),B(Oc(.06),m.glow,0,0,.22),B(Sp(.045,6),m.trim,0,0,-.05));
 for(const s of[-1,1])g.add(B(Bx(.22,.03,.06),m.trim,s*.27,0,.27,0,s*.5,0),B(Bx(.16,.03,.05),m.trim,s*.3,0,.33,0,s*.9,0));
 for(let i=0;i<4;i++){const h=HL(m,0xffb347,.32,0,0,.5+i*.3,.5);g.add(h)}g.userData.tip=H.addTip(g,1.55);return g}
function caliburn(m){const g=new THREE.Group();g.position.y=-.05;g.add(B(Bx(.04,.14,1.2),m.glow,0,0,.85),B(Bx(.07,.07,.9),bas(0xffffff),0,0,.78),B(Co(.07,.22,4),m.glow,0,.05,1.52,PI/2,0,0),B(Co(.07,.22,4),m.glow,0,-.05,1.52,PI/2,0,0),
  B(Tr(.12,.02,4,14),m.trim,0,0,.24),B(Cy(.03,.03,.22,6),m.dark,0,0,.08,PI/2,0,0),B(Oc(.07),m.glow,0,0,.24));g.add(HL(m,0x8fd8ff,.9,0,0,.9,.45));g.userData.tip=H.addTip(g,1.6);return g}
function ruinbrand(m){const g=new THREE.Group();g.position.y=-.05;g.add(B(Bx(.06,.15,1.1),m.armor,0,0,.78),B(Bx(.07,.05,1.0),m.glow,0,0,.76),B(Co(.1,.3,4),m.armor,0,0,1.45,PI/2,PI/4,0));
 for(let i=0;i<5;i++)g.add(B(Co(.035,.12,3),m.trim,0,.1,.4+i*.2,-.6,0,0));
 g.add(B(Bx(.36,.08,.1),m.dark,0,0,.22),B(Co(.04,.18,4),m.trim,.2,0,.28,0,0,-1.2),B(Co(.04,.18,4),m.trim,-.2,0,.28,0,0,1.2),B(Cy(.035,.035,.24,6),m.dark,0,0,.08,PI/2,0,0),B(Oc(.06),m.glow,0,0,-.06));
 for(let i=0;i<3;i++)g.add(HL(m,0xff2a1a,.35,0,0,.5+i*.35,.55));g.userData.tip=H.addTip(g,1.5);return g}
function oblivion(m){const g=new THREE.Group();g.position.y=-.05;let x=0,z=.25;for(let i=0;i<6;i++){const a=i*.12;g.add(B(Bx(.05,.16,.26),m.armor,x,0,z,0,a,0),B(Bx(.06,.05,.24),m.glow,x,0,z,0,a,0));x+=Math.sin(a)*.24;z+=Math.cos(a)*.24}
 g.add(B(Co(.08,.3,4),m.glow,x+.08,0,z+.05,PI/2,0,-.8),B(Bx(.3,.08,.1),m.dark,0,0,.18),B(Cy(.035,.035,.24,6),m.dark,0,0,.05,PI/2,0,0));g.add(HL(m,0xc04aff,.9,x*.5,0,z*.6,.45));g.userData.tip=tip3(g,x+.1,0,z+.1);return g}
function tip3(g,x,y,z){const t=new THREE.Object3D();t.position.set(x,y,z);g.add(t);return t}
function mkLucia(m){const R=H.humanoid(m,{tw:.48,th:.52,hs:.34,hw:.18,sw:.31,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.trim,btr:m.glow,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 body.add(B(Cy(.22,.42,.7,10),m.cloth,0,-.3,0),B(Cy(.43,.43,.04,10),m.trim,0,-.64,0),B(Bx(.18,.66,.04),m.armor,0,-.3,.26,.12,0,0),B(Bx(.04,.62,.05),m.trim,0,-.3,.29,.12,0,0));
 chest.add(B(Bx(.52,.36,.44),m.armor,0,.32,0),B(Cy(.11,.11,.04,12),m.trim,0,.36,.22,PI/2,0,0),B(Oc(.06),m.glow,0,.36,.25),B(Bx(.6,.06,.46),m.trim,0,.52,0));
 for(let i=0;i<8;i++){const a=i*PI/4;chest.add(B(Bx(.016,.08,.02),m.trim,Math.cos(a)*.15,.36+Math.sin(a)*.15,.225,0,0,a))}
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Sp(.17,7),m.armor,s*.03,.02,0),B(Bx(.24,.05,.24),m.trim,s*.03,.12,0,0,0,-s*.3))}
 head.add(B(Bx(.36,.13,.36),m.hair,0,.38,-.01),B(Bx(.36,.6,.1),m.hair,0,.1,-.17),B(Bx(.07,.4,.08),m.hair,.165,.13,.08),B(Bx(.07,.4,.08),m.hair,-.165,.13,.08),B(Bx(.37,.035,.37),m.trim,0,.33,0),B(Bx(.075,.04,.02),m.glow,.085,.2,.172),B(Bx(.075,.04,.02),m.glow,-.085,.2,.172));
 const hg=new THREE.Group();hg.position.y=.62;head.add(hg);const h1=new THREE.Mesh(new THREE.TorusGeometry(.24,.025,4,24),m.glow);h1.rotation.x=PI/2;hg.add(h1);const h2=new THREE.Mesh(new THREE.TorusGeometry(.31,.015,4,24),m.trim);h2.rotation.x=PI/2;hg.add(h2);h2.visible=false;
 hg.add(HL(m,0xffc94a,.7,0,0,0,.35));hg.userData.anim=(o,t)=>{o.position.y=.62+Math.sin(t*2)*.02;o.rotation.y=t*.6};
 const wM=m.armor,wG=m.glow,wB=m.trim;R.wings=wingPair(chest,()=>featherWing(wM,wG,wB,.82),.46,-.24);
 const ex=excalibur(m),cb=caliburn(m);R.handR.add(ex,cb);R.weapon=ex;R.vars=[[ex],[cb,h2]];R.tips=[ex.userData.tip,cb.userData.tip];R.tip=ex.userData.tip;cb.visible=false;R._v=0;
 return H.cmFinish(R,m,G)}
function mkLuxio(m){const R=H.humanoid(m,{tw:.48,th:.52,hs:.34,hw:.18,sw:.31,am:m.armor,fm:m.armor,gm:m.dark,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.dark,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 body.add(B(Bx(.48,.42,.36),m.cloth,0,-.18,0),B(Bx(.18,.6,.04),m.armor,.12,-.32,.2,.1,0,.08),B(Bx(.18,.6,.04),m.armor,-.12,-.32,.2,.1,0,-.08),B(Bx(.5,.05,.38),m.trim,0,-.02,0));
 chest.add(B(Bx(.52,.36,.44),m.armor,0,.32,0),B(Oc(.07),m.glow,0,.36,.24),B(Bx(.08,.32,.05),m.trim,0,.3,.225),B(Bx(.6,.06,.46),m.trim,0,.52,0));
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Sp(.18,6),m.armor,s*.03,.02,0));for(let i=0;i<3;i++)sh.add(B(Co(.04,.2,4),m.trim,s*(.06+i*.06),.16,-.04+i*.03,0,0,-s*(.3+i*.15)))}
 head.add(B(Bx(.36,.13,.36),m.hair,0,.38,-.01),B(Bx(.36,.46,.1),m.hair,0,.14,-.17),B(Bx(.07,.3,.08),m.hair,.165,.17,.08),B(Bx(.07,.3,.08),m.hair,-.165,.17,.08),B(Bx(.075,.04,.02),m.glow,.085,.2,.172),B(Bx(.075,.04,.02),m.glow,-.085,.2,.172));
 const hornsA=[],hornsB=[];for(const s of[-1,1]){let x=s*.13,y=.4,z=0;for(let i=0;i<5;i++){const r=.055*(1-i*.15);const o=B(Cy(r*.7,r,.14,5),i>2?m.trim:m.dark,x,y,z,-.5,0,-s*(.35+i*.18));head.add(o);hornsA.push(o);x+=s*.05;y+=.1;z-=.05}
  let x2=s*.13,y2=.38,z2=0;for(let i=0;i<7;i++){const r=.06*(1-i*.11);const o=B(Cy(r*.7,r,.15,5),i>4?m.glow:m.dark,x2,y2,z2,-.2,0,-s*(.7+i*.12));head.add(o);hornsB.push(o);o.visible=false;x2+=s*.09;y2+=.08;z2-=.03}}
 const tail=new THREE.Group();tail.position.set(0,-.05,-.2);body.add(tail);let p=tail;for(let i=0;i<6;i++){const s=new THREE.Group();s.position.set(0,i?-.14:0,i?-.04:0);s.rotation.x=.35;p.add(s);s.add(B(Cy(.03*(1-i*.1),.035*(1-i*.1),.16,5),m.dark,0,-.08,0));p=s}p.add(B(Co(.06,.16,4),m.trim,0,-.2,0,PI,0,0));
 tail.userData.anim=(o,t)=>{let c=o,i=0;while(c&&c.children&&c.children.length){c.rotation.z=Math.sin(t*2+i*.6)*.18;c=c.children.find(q=>q.isGroup);i++}};
 R.wings=wingPair(chest,()=>batWing(m.armor,m.dark,m.glow,.95),.46,-.24);
 const rb=ruinbrand(m),ob=oblivion(m);R.handR.add(rb,ob);R.weapon=rb;R.vars=[[rb].concat(hornsA),[ob].concat(hornsB)];R.tips=[rb.userData.tip,ob.userData.tip];R.tip=rb.userData.tip;ob.visible=false;R._v=0;
 return H.cmFinish(R,m,G)}
function katana(m){const g=new THREE.Group();g.position.y=-.05;
 g.add(B(Cy(.032,.032,.3,6),m.dark,0,0,.04,PI/2,0,0),B(Bx(.18,.05,.07),m.trim,0,0,.21),B(Bx(.028,.11,1.08),m.dark,0,0,.79),B(Bx(.034,.032,1.06),m.glow,0,.058,.78),B(Co(.055,.2,3),m.glow,0,.03,1.41,PI/2,0,0));
 for(let i=0;i<3;i++)g.add(B(Bx(.036,.01,.06),m.trim,0,-.05,.45+i*.3));for(let i=0;i<3;i++)g.add(HL(m,0x2bf0ff,.28,0,.05,.5+i*.32,.45));g.userData.tip=H.addTip(g,1.45);return g}
function mkConvex(m){const R=H.humanoid(m,{tw:.47,th:.5,hs:.34,hw:.18,sw:.31,ul:.3,fl:.28,am:m.armor,fm:m.armor,gm:m.dark,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.dark,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* chest: angular plates + neon circuit lines */
 chest.add(B(Bx(.5,.24,.44),m.armor,0,.36,0),B(Bx(.36,.04,.03),m.glow,0,.4,.225),B(Bx(.04,.22,.03),m.glow,.1,.28,.225),B(Bx(.04,.16,.03),m.trim,-.1,.31,.225),B(Bx(.14,.04,.03),m.trim,-.05,.22,.225),
  B(Bx(.56,.05,.46),m.trim,0,.5,0),B(Oc(.05),m.glow,0,.3,.24));
 for(const s of[-1,1]){chest.add(B(Bx(.04,.3,.03),m.glow,s*.2,.3,-.225));body.add(B(Bx(.04,.3,.03),m.glow,s*.13,-.2,.11),B(Bx(.2,.3,.05),m.armor,s*.13,-.2,-.13,-.2,0,0))}
 /* shoulders: sharp pauldrons with neon edges */
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Bx(.24,.1,.26),m.armor,s*.03,.06,0,0,0,-s*.25),B(Bx(.26,.025,.05),m.trim,s*.03,.12,.12,0,0,-s*.25),B(Co(.05,.18,3),m.armor,s*.1,.17,0,0,0,-s*.6))}
 /* forearm / shin neon strips */
 for(const s of['R','L']){R['el'+s].add(B(Bx(.02,.2,.15),m.glow,s==='R'?-.075:.075,-.14,0));R['knee'+s].add(B(Bx(.18,.02,.03),m.trim,0,-.08,.1),B(Bx(.03,.2,.02),m.glow,0,-.15,.1))}
 /* head: helmet, glowing visor, mask, neon fins */
 head.add(B(Bx(.38,.18,.38),m.armor,0,.38,-.01),B(Bx(.39,.1,.1),m.armor,0,.24,-.16),B(Bx(.36,.07,.04),m.glow,0,.25,.178),B(Bx(.33,.11,.05),m.dark,0,.12,.168),B(Bx(.34,.02,.05),m.trim,0,.185,.17));
 for(const s of[-1,1])head.add(B(Co(.04,.22,3),m.trim,s*.2,.42,-.04,0,0,-s*.5),B(Bx(.02,.12,.12),m.glow,s*.195,.3,0));
 head.add(HL(m,0x2bf0ff,.5,0,.25,.2,.35));
 /* scarf: two neon-edged tails that stream behind */
 const sc=new THREE.Group();sc.position.set(0,.5,-.18);chest.add(sc);for(const s of[-1,1]){const t=new THREE.Group();t.position.x=s*.07;sc.add(t);t.add(B(Bx(.1,.6,.03),m.cloth,0,-.3,0),B(Bx(.1,.03,.035),m.trim,0,-.6,0));t.userData.anim=(o,tt)=>{o.rotation.x=.5+Math.sin(tt*5+s)*.12;o.rotation.z=s*.12+Math.sin(tt*3.3+s)*.06}}
 /* portal ring on the back */
 const pr=new THREE.Group();pr.position.set(0,.3,-.36);chest.add(pr);const r1=new THREE.Mesh(new THREE.TorusGeometry(.36,.035,5,28),m.glow),r2=new THREE.Mesh(new THREE.TorusGeometry(.28,.025,5,24),m.trim);r1.userData.noOutline=1;r2.userData.noOutline=1;pr.add(r1,r2);
 pr.add(HL(m,0x8a4aff,1.1,0,0,0,.35));r1.userData.anim=(o,tt)=>{o.rotation.z=tt*1.4};r2.userData.anim=(o,tt)=>{o.rotation.z=-tt*2.1;o.scale.setScalar(1+Math.sin(tt*3)*.06)};
 /* weapons: neon katana (right) and a kunai (left) */
 const k=katana(m);R.handR.add(k);R.weapon=k;R.tip=k.userData.tip;
 const ku=new THREE.Group();ku.add(B(Bx(.03,.03,.14),m.dark,0,-.04,.02),B(Co(.04,.18,4),m.glow,0,-.04,.17,PI/2,0,0),new THREE.Mesh(new THREE.TorusGeometry(.04,.01,4,10),m.trim));R.handL.add(ku);R.tipL=H.addTip(ku,.25);
 return H.cmFinish(R,m,G)}
function concord(m,red){const g=new THREE.Group();g.position.y=-.05;
 g.add(B(Cy(.035,.035,.32,6),m.dark,0,0,.06,PI/2,0,0),B(Oc(.07),m.glow,0,0,-.13),B(Bx(.5,.07,.1),m.trim,0,0,.25),B(Bx(.07,.15,1.3),m.armor,0,0,.95),B(Bx(.075,.035,1.26),m.trim,0,.07,.93),B(Bx(.075,.035,1.26),red,0,-.07,.93),B(Co(.1,.3,4),m.armor,0,0,1.72,PI/2,PI/4,0));
 for(const s of[-1,1])g.add(B(Bx(.24,.04,.06),s>0?m.trim:red,s*.3,0,.31,0,s*.6,0));g.add(HL(m,0xffc35a,.4,0,.07,.8,.5),HL(m,0xff3a1a,.4,0,-.07,1.2,.5));g.userData.tip=H.addTip(g,1.8);return g}
function mkPrime(m){const R=H.humanoid(m,{tw:.56,th:.56,hs:.36,hw:.2,sw:.35,ul:.32,fl:.3,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.trim,btr:m.glow,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 const red=emi(0xff3a1a,1.1),ob=new THREE.MeshStandardMaterial({color:0x1e1418,roughness:.3,metalness:.45,flatShading:true});m.halos=m.halos||[];
 /* robe split down the middle: holy white-gold on the left, obsidian-red on the right */
 /* a long open-front robe that reads as a cape: white-gold on the left, obsidian on the right, open at the front so the legs move freely */
 {const G0=.95,TL=PI-G0,H=.84,Y=-.33,wD=m.armor.clone(),oD=ob.clone();wD.side=THREE.DoubleSide;oD.side=THREE.DoubleSide;
  const part=(rt,rb,h,s,l,mat,y)=>{const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,8,1,true,s,l),mat);me.position.y=y;me.castShadow=true;return me};
  body.add(part(.25,.5,H,G0,TL,wD,Y),part(.25,.5,H,PI,TL,oD,Y),part(.505,.505,.06,G0,TL,m.trim,Y-H/2+.03),part(.505,.505,.06,PI,TL,red,Y-H/2+.03),
   part(.255,.505,H,G0-.07,.07,m.trim,Y),part(.255,.505,H,2*PI-G0,.07,red,Y),part(.255,.27,.08,G0,TL,m.trim,Y+H/2-.04),part(.255,.27,.08,PI,TL,red,Y+H/2-.04))}
 chest.add(B(Bx(.28,.38,.46),m.armor,.14,.33,0),B(Bx(.28,.38,.46),ob,-.14,.33,0),B(Bx(.64,.06,.5),m.trim,0,.53,0),B(Cy(.1,.1,.04,12),m.trim,0,.38,.24,PI/2,0,0),B(Oc(.07),m.glow,0,.38,.27));
 for(let i=0;i<5;i++)chest.add(B(Bx(.016,.08,.02),i%2?red:m.trim,Math.cos(i*1.26)*.15,.38+Math.sin(i*1.26)*.15,.25,0,0,i*1.26));
 /* pauldrons: feathered gold (left) and spiked obsidian (right) */
 R.shL.add(B(Sp(.2,7),m.armor,.04,.03,0),B(Bx(.28,.05,.28),m.trim,.04,.15,0,0,0,-.3));for(let i=0;i<3;i++)R.shL.add(B(Bx(.3-i*.05,.04,.12),m.armor,.14+i*.03,.2-i*.07,0,0,0,-.6-i*.2));
 R.shR.add(B(Sp(.2,7),ob,-.04,.03,0),B(Bx(.28,.05,.28),red,-.04,.15,0,0,0,.3));for(let i=0;i<3;i++)R.shR.add(B(Co(.05,.3,4),ob,-.08-i*.06,.22,(i-1)*.08,0,0,.5+i*.2));
 /* head: hair, half halo (gold) + single horn (right), glowing eyes */
 head.add(B(Bx(.38,.14,.38),m.hair,0,.4,-.01),B(Bx(.38,.6,.1),m.hair,0,.12,-.18),B(Bx(.07,.4,.08),m.hair,.17,.14,.08),B(Bx(.38,.035,.38),m.trim,0,.35,0),B(Bx(.075,.04,.02),m.glow,.085,.2,.18),B(Bx(.075,.04,.02),red,-.085,.2,.18));
 head.add(B(Co(.06,.34,5),ob,-.16,.55,0,0,0,.45),B(Co(.035,.18,4),red,-.27,.72,0,0,0,.9));
 const hg=new THREE.Group();hg.position.set(.04,.62,0);head.add(hg);const h1=new THREE.Mesh(new THREE.TorusGeometry(.26,.026,4,24,PI*1.15),emi(0xffc35a,1.4));h1.rotation.x=PI/2;hg.add(h1);const h2=new THREE.Mesh(new THREE.TorusGeometry(.26,.026,4,24,PI*.85),red);h2.rotation.set(PI/2,0,PI*1.15);hg.add(h2);
 hg.add(HL(m,0xffb070,.8,0,0,0,.35));hg.userData.anim=(o,t)=>{o.position.y=.62+Math.sin(t*2)*.02;o.rotation.y=t*.5};
 /* wings: a feathered pair and a membrane pair */
 try{const W=CORI.wingPair(chest,()=>CORI.featherWing(m.armor,m.glow,m.trim,.9),.48,-.24);const W2=CORI.wingPair(chest,()=>CORI.batWing(ob,m.dark,red,.8),.3,-.22);
  W.R.remove(W.R.children[0]);W.R.add(CORI.batWing(ob,m.dark,red,1));W2.L.remove(W2.L.children[0]);W2.L.add(CORI.featherWing(m.armor,m.glow,m.trim,.75));
  W.k=.25;W2.k=.25;W.L.userData.anim=(o,t)=>CORI.wingPose(W,t);W2.L.userData.anim=(o,t)=>CORI.wingPose(W2,t+.7);R.wings=W;R.wings2=W2}catch(e){console.warn('[c8] wings',e)}
 const s=concord(m,red);R.handR.add(s);R.weapon=s;R.tip=s.userData.tip;
 return H.cmFinish(R,m,G)}
const CHP={starr:{armor:0xf1f3fb,trim:0xffc94a,cloth:0xff7a2a,glow:0x39e8ff,hair:0xf3d58a,skin:0xf1c9a5},
 aurealius:{armor:0x2d2640,trim:0xff3a5c,cloth:0x1c1730,glow:0xff4d7a,hair:0xe8e8f4,skin:0xe3b99a},
 lucia:{armor:0xf4ecd8,trim:0xffc94a,cloth:0xe6e0f0,glow:0xffb347,hair:0xf3d27a,skin:0xe8c8b0},luxio:{armor:0x4a141a,trim:0xff4a2a,cloth:0x1a0a0c,glow:0xff2a1a,hair:0x1a1014,skin:0xc89a8a},
 convex:{armor:0x16141f,trim:0xff2bd6,cloth:0x1c1232,glow:0x2bf0ff,hair:0x0a0a12,skin:0xc9a48e},
 prime:{armor:0xf2ead8,trim:0xffc35a,cloth:0x1a0e14,glow:0xffb070,hair:0xece2cc,skin:0xd9b9a2}};
const STL={lucia:{Rx:-.55,re:-.95,Rz:.12,wx:.4,Lx:-.3,le:-.7,Lz:.35,rk:.08,lk:.08,cy:-.1},luxio:{Rx:-.45,re:-.8,Rz:.18,wx:.55,Lx:-.4,le:-1.0,Lz:.3,rk:.14,lk:.14,cy:-.18,cx:.06,rl:-.1,ll:.08}};
STL.prime=STL.lucia;Object.assign(STL,{starr:{Rx:-.55,re:-1.0,Rz:.1,wx:.35,Lx:-.25,le:-.55,Lz:.35,rk:.1,lk:.1,cy:-.15,rl:-.12,ll:.1},aurealius:{Rx:-.5,re:-.9,Rz:.15,wx:.1,Lx:-.35,le:-.7,Lz:.3,rk:.05,lk:.05},convex:{Rx:-.62,re:-1.15,Rz:.14,wx:.75,Lx:-.55,le:-1.35,Lz:.22,vx:.6,rk:.32,lk:.32,h:-.08,cx:.12,rl:-.24,ll:.26,cy:-.16}});
return {CHP,STL,BUILD:{starr:mkStarr,aurealius:mkAure,lucia:mkLucia,luxio:mkLuxio,convex:mkConvex,prime:mkPrime},
 INFO:{starr:['Starr','Book I · warrior'],aurealius:['Aurealius','Book I · sorcerer'],lucia:['Lucia','Book II · seraph'],luxio:['Luxio','Book II · archfiend'],convex:['Convex Dialatus','Voidsworn · portals'],prime:['The Prime Corinth','Book II · palette source']}};
})();
