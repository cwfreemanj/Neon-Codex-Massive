/* =====================================================================  7 · LEXA PACTWRIGHT  (champion · Pactwright · support/artificer)
   A young copper-braided artificer who keeps promises by building them. Silhouette keys: long copper braid, brass goggles
   on the brow, a quill tucked behind the ear, teal work-plate over an ivory coat with long tails, split leather apron with
   tools, the PACTQUILL (a staff that is a giant quill pen with a jade nib) and an open CODEX with pages drifting out. */
const LEXA_PAL={armor:0x2f8a82,trim:0xe7924e,cloth:0xf3e9d6,glow:0x5effc8,hair:0xb8401a,skin:0xf2c8a6,leather:0x7a4a2e,paper:0xfbf3df};
function pactquill(m){const g=new THREE.Group();g.position.y=-.06;
 g.add(B(Cy(.03,.034,1.7,6),m.trim,0,0,.5,PI/2,0,0),B(Cy(.042,.042,.3,6),m.leather,0,0,.05,PI/2,0,0),B(Oc(.06),m.trim,0,0,-.38));for(let i=0;i<3;i++)g.add(B(Cy(.045,.045,.03,6),m.trim,0,0,.3+i*.26,PI/2,0,0));
 /* the feather vane: layered barbs on both sides of the rachis, ivory with a copper edge */
 const v=new THREE.Group();v.position.z=1.25;g.add(v);v.add(B(Bx(.03,.03,.7),m.paper,0,0,.3));
 for(let i=0;i<7;i++){const z=.05+i*.085,L=.3-Math.abs(i-2.5)*.035;for(const s of[-1,1])v.add(B(Bx(.02,L,.07),i%3===2?m.trim:m.paper,0,s*(L/2+.01),z+s*.0,s*.5,0,0))}
 /* jade nib at the bottom of the vane (the quill writes upward in her stance) */
 v.add(B(Co(.05,.16,4),m.trim,0,0,-.08,-PI/2,0,0),B(Oc(.08),m.glow,0,0,.75),HL(m,0x5effc8,.9,0,0,.75,.5));
 g.userData.tip=addTip(g,2.0);return g}
function codex(m){const g=new THREE.Group();
 /* open book held flat in the palm, covers teal with copper corners, glowing writing, three pages drifting up */
 const L=new THREE.Group(),Rr=new THREE.Group();g.add(L,Rr);L.position.x=.01;Rr.position.x=-.01;
 L.add(B(Bx(.28,.03,.38),m.armor,.14,0,0),B(Bx(.26,.035,.36),m.paper,.13,.02,0));Rr.add(B(Bx(.28,.03,.38),m.armor,-.14,0,0),B(Bx(.26,.035,.36),m.paper,-.13,.02,0));
 for(const[P,s]of[[L,1],[Rr,-1]]){for(const z of[-.17,.17])P.add(B(Bx(.06,.04,.06),m.trim,s*.26,0,z));for(let i=0;i<4;i++)P.add(B(Bx(.16,.01,.02),i===1?m.glow:m.leather,s*.13,.04,-.12+i*.08))}
 L.rotation.z=.18;Rr.rotation.z=-.18;g.add(B(Cy(.025,.025,.38,6),m.trim,0,-.01,0,PI/2,0,0));
 g.add(HL(m,0x5effc8,.6,0,.12,0,.35));g.userData.covers=[L,Rr];
 const pg=[];for(let i=0;i<3;i++){const p=new THREE.Group();p.add(B(Bx(.16,.008,.2),m.paper,0,0,0),B(Bx(.1,.012,.015),m.glow,0,.004,-.03),B(Bx(.08,.012,.015),m.glow,0,.004,.03));g.add(p);pg.push(p);
  p.userData.anim=(o,t)=>{const k=o.userData.k??1,a=t*.9+i*2.1;o.position.set(Math.cos(a)*.26*k,.2+((t*.25+i/3)%1)*.4*k,Math.sin(a)*.18*k);o.rotation.set(Math.sin(t+i)*.6,a,Math.cos(t*1.3+i)*.4)}}
 g.userData.pages=pg;return g}
function mkLexa(m){const R=humanoid(m,{tw:.47,th:.5,hs:.35,hw:.18,sw:.3,ul:.29,fl:.27,am:m.cloth,fm:m.cloth,gm:m.skin,brc:m.trim,lm:m.armor,sm:m.leather,bm:m.leather,btr:m.trim,tm:m.cloth,belt:m.leather}),{chest,head,body}=R,G=new THREE.Group();
 /* teal work-corset over the ivory coat, copper buttons and a jade pact-stone at the collar */
 chest.add(B(Bx(.5,.32,.43),m.armor,0,.2,0),B(Bx(.18,.2,.44),m.cloth,0,.42,0),B(Bx(.52,.05,.45),m.trim,0,.36,0),B(Bx(.52,.05,.45),m.trim,0,.05,0),B(Oc(.05),m.glow,0,.44,.23));
 for(let i=0;i<3;i++)chest.add(B(Cy(.022,.022,.02,6),m.trim,.08,.12+i*.08,.225,PI/2,0,0),B(Cy(.022,.022,.02,6),m.trim,-.08,.12+i*.08,.225,PI/2,0,0));
 /* shoulder caps with rivets; rolled sleeves; copper bracers */
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Sp(.14,6),m.armor,s*.03,.02,0),B(Bx(.2,.04,.2),m.trim,s*.03,.1,0,0,0,-s*.3),B(Sp(.025,4),m.trim,s*.12,.06,.06));R[s<0?'elR':'elL'].add(B(Bx(.17,.05,.17),m.cloth,0,-.02,0))}
 /* split leather apron with pockets and tools; long ivory coat tails behind */
 for(const s of[-1,1]){const ap=new THREE.Group();ap.position.set(s*.1,0,.19);body.add(ap);ap.add(B(Bx(.17,.56,.03),m.leather,0,-.3,0),B(Bx(.12,.1,.035),m.leather,0,-.2,.012),B(Bx(.13,.02,.04),m.trim,0,-.15,.014),B(Bx(.18,.03,.035),m.trim,0,-.58,0));ap.userData.anim=(o,t)=>{o.rotation.x=.04+Math.sin(t*2+s)*.03}}
 body.add(B(Bx(.03,.2,.03),m.dark,.24,-.1,.12),B(Bx(.1,.04,.05),m.dark,.24,-.02,.12),B(Bx(.025,.16,.025),m.trim,-.25,-.12,.1),B(Tr(.04,.012,4,8),m.trim,-.25,-.02,.1));
 const ct=new THREE.Group();ct.position.set(0,.02,-.17);body.add(ct);for(const s of[-1,1])ct.add(B(Bx(.2,.72,.03),m.cloth,s*.11,-.36,0,0,0,s*.04),B(Bx(.21,.04,.035),m.trim,s*.115,-.72,0,0,0,s*.04),B(Bx(.03,.6,.035),m.armor,s*.2,-.35,.002,0,0,s*.04));
 ct.userData.anim=(o,t)=>{o.rotation.x=.1+Math.sin(t*1.7)*.04};R.cape=ct;
 /* scroll satchel at the left hip */
 body.add(B(Bx(.1,.18,.2),m.leather,.25,-.14,-.02),B(Cy(.025,.025,.22,6),m.paper,.27,-.02,-.05,.3,0,0),B(Cy(.025,.025,.2,6),m.paper,.27,0,.03,-.2,0,0),B(Bx(.02,.3,.02),m.leather,.14,.18,-.08,0,0,.6));
 /* face, copper hair with fringe and side locks, the long braid, goggles on the brow, quill behind the ear */
 head.add(B(Bx(.065,.05,.02),m.dark,.085,.2,.175),B(Bx(.065,.05,.02),m.dark,-.085,.2,.175),B(Bx(.04,.02,.02),m.trim,.13,.14,.175),B(Bx(.04,.02,.02),m.trim,-.13,.14,.175),
  B(Bx(.38,.12,.38),m.hair,0,.4,-.01),B(Bx(.38,.36,.1),m.hair,0,.22,-.17),B(Bx(.08,.32,.09),m.hair,.165,.18,.07),B(Bx(.08,.32,.09),m.hair,-.165,.18,.07),B(Bx(.2,.07,.06),m.hair,.06,.33,.17,0,0,-.25));
 const gg=new THREE.Group();gg.position.set(0,.36,.13);gg.rotation.x=-.35;head.add(gg);gg.add(B(Bx(.4,.04,.04),m.leather,0,0,-.02));
 for(const s of[-1,1])gg.add(B(Cy(.075,.075,.06,10),m.trim,s*.085,.0,.03,PI/2,0,0),B(Cy(.055,.055,.065,10),m.glow,s*.085,0,.035,PI/2,0,0));gg.add(HL(m,0x5effc8,.35,0,0,.08,.25));
 head.add(B(Bx(.02,.04,.3),m.paper,-.2,.32,-.02,-.6,0,0),B(Bx(.015,.1,.26),m.paper,-.205,.33,-.03,-.6,0,0),B(Co(.015,.06,4),m.trim,-.2,.21,.12,PI/2-.6,0,0));
 const br=new THREE.Group();br.position.set(0,.34,-.22);head.add(br);let p=br;for(let i=0;i<6;i++){const sgm=new THREE.Group();sgm.position.y=i?-.13:0;p.add(sgm);sgm.add(B(Bx(.1-i*.008,.12,.1-i*.008),m.hair,0,-.06,0,0,i%2?.4:-.4,0));if(i%2)sgm.add(B(Tr(.05-i*.004,.012,4,8),m.trim,0,-.01,0,PI/2,0,0));sgm.rotation.x=i?.04:.3;p=sgm}
 p.add(B(Co(.05,.1,4),m.hair,0,-.17,0,PI,0,0));br.userData.anim=(o,t)=>{let c=o,i=0;while(c){c.rotation.z=Math.sin(t*1.8+i*.5)*.06;c=c.children.find(q=>q.isGroup);i++}};R.tail=br;
 /* Pactquill in the right hand, Codex in the left */
 const q=pactquill(m);R.handR.add(q);R.weapon=q;R.tip=q.userData.tip;
 const cx=codex(m);cx.position.set(0,-.1,.06);cx.rotation.x=1.95;R.handL.add(cx);R.codex=cx;R.tipL=addTip(cx,0);
 return cmFinish(R,m,G)}
const LEXA_ST={Rx:-.52,re:-.95,Rz:.1,wx:.55,Lx:-.35,le:-1.15,Lz:.22,vx:-.45,rk:.06,lk:.06,cy:-.06,hx:-.04};

/* =====================================================================  8 · ETHON, THE UNSWORN WITNESS  (champion · polearm/lantern)
   A traveling sentinel who refuses to swear to anything they did not see. Silhouette keys: tall testimony GLAIVE with a
   witness-bell, a caged memory LANTERN swinging from the off hand, a feathered quill mantle, long jade travel cloak,
   ivory layered breastplate with the witness-eye, bandolier of record cases, swept ash hair over a glowing scar. */
const ETHON_PAL={armor:0xe8e2d2,trim:0xd4a548,cloth:0x1d5a4e,glow:0x7dffd6,hair:0xc9d0dc,skin:0xc58f6a,leather:0x3a2a26,paper:0xf1e8d0};
function glaive(m){const g=new THREE.Group();g.position.y=-.05;
 g.add(B(Cy(.032,.036,2.2,6),m.leather,0,0,.7,PI/2,0,0),B(Oc(.06),m.trim,0,0,-.42));for(let i=0;i<4;i++)g.add(B(Cy(.045,.045,.04,6),m.trim,0,0,-.2+i*.5,PI/2,0,0));
 /* the blade: a long single-edged glaive curving forward, jade along the edge */
 const bl=new THREE.Group();bl.position.z=1.8;bl.scale.setScalar(1.55);g.add(bl);bl.add(B(Cy(.06,.06,.16,6),m.trim,0,0,0,PI/2,0,0),B(Bx(.1,.12,.06),m.trim,0,.05,.08));
 const segs=[[.02,.26,.0,.0],[.04,.26,.25,-.12],[.08,.24,.48,-.32],[.14,.2,.68,-.6]];for(const[y,L,z,a]of segs){bl.add(B(Bx(.035,.15,L),m.armor,0,y+.04,z+.15,a,0,0),B(Bx(.04,.035,L*.95),m.glow,0,y-.05,z+.15,a,0,0))}
 bl.add(B(Co(.07,.22,4),m.armor,0,.3,.95,-PI/2+.9,0,0),B(Co(.04,.18,4),m.trim,0,-.1,.08,PI,0,0));
 /* witness bell under the blade */
 const bel=new THREE.Group();bel.position.set(0,-.12,.1);bl.add(bel);bel.add(B(Bx(.015,.1,.015),m.trim,0,-.05,0),B(Co(.06,.1,6),m.trim,0,-.13,0),B(Sp(.025,4),m.glow,0,-.18,0));bel.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*2.6)*.25};
 bl.add(HL(m,0x7dffd6,.8,0,.1,.5,.45));g.userData.tip=addTip(g,2.7);return g}
function lantern(m){const g=new THREE.Group();const ch=new THREE.Group();g.add(ch);ch.add(B(Bx(.015,.16,.015),m.trim,0,-.08,0),B(Tr(.03,.01,4,8),m.trim,0,-.16,0));
 const cg=new THREE.Group();cg.position.y=-.38;ch.add(cg);cg.add(B(Cy(.1,.12,.04,6),m.trim,0,.15,0),B(Co(.11,.1,6),m.trim,0,.21,0),B(Cy(.12,.1,.05,6),m.trim,0,-.16,0),B(Oc(.04),m.trim,0,-.22,0));
 for(let i=0;i<6;i++){const a=i/6*PI*2;cg.add(B(Bx(.018,.3,.018),m.trim,Math.cos(a)*.11,0,Math.sin(a)*.11))}
 const fl=B(Oc(.065),m.glow,0,0,0);cg.add(fl,B(Oc(.035),bas(0xffffff),0,0,0),HL(m,0x7dffd6,.8,0,0,0,.6));fl.userData.anim=(o,t)=>{o.rotation.y=t*2;o.scale.set(1,1.2+Math.sin(t*7)*.15,1)};
 ch.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*1.9)*.18;o.rotation.z=Math.sin(t*1.3)*.08};g.userData.cage=cg;return g}
function mkEthon(m){const R=humanoid(m,{tw:.5,th:.54,hs:.34,hw:.19,sw:.32,ul:.31,fl:.29,am:m.cloth,fm:m.armor,gm:m.leather,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.leather,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* layered ivory breastplate, the witness-eye at the heart */
 chest.add(B(Bx(.54,.3,.45),m.armor,0,.36,0),B(Bx(.48,.12,.46),m.armor,0,.16,0),B(Bx(.56,.04,.47),m.trim,0,.22,0),B(Bx(.6,.06,.48),m.trim,0,.53,0));
 const ey=eyeGlyph(m.trim,m.glow,.75);ey.position.set(0,.37,.235);chest.add(ey);chest.add(HL(m,0x7dffd6,.5,0,.37,.28,.3));
 /* bandolier with three sealed record cases */
 const bd=new THREE.Group();bd.position.set(0,.3,.235);bd.rotation.z=.85;chest.add(bd);bd.add(B(Bx(.07,.72,.03),m.leather,0,0,0));for(let i=0;i<3;i++)bd.add(B(Cy(.04,.04,.12,6),m.paper,.0,-.18+i*.16,.035,0,0,PI/2),B(Cy(.045,.045,.025,6),m.trim,.06,-.18+i*.16,.035,0,0,PI/2),B(Cy(.045,.045,.025,6),m.trim,-.06,-.18+i*.16,.035,0,0,PI/2));
 /* feathered quill mantle and folded hood */
 for(let i=0;i<9;i++){const a=-1.5+i*.375;const f=B(Bx(.09,.26,.025),i%2?m.paper:m.armor,Math.sin(a)*.3,.5,Math.cos(a)*.24-.02,-.6*Math.cos(a)+.2,a,0);chest.add(f)}
 chest.add(B(Co(.2,.26,5),m.cloth,0,.58,-.2,-2.2,0,0),B(Bx(.62,.07,.5),m.cloth,0,.56,-.02));
 /* the long seven-panel travel cloak */
 const ck=new THREE.Group();ck.position.set(0,.54,-.24);chest.add(ck);for(let i=0;i<3;i++){const x=(i-1)*.19;ck.add(B(Bx(.19,1.25-Math.abs(i-1)*.12,.03),m.cloth,x,-(1.25-Math.abs(i-1)*.12)/2,0),B(Bx(.2,.05,.035),m.trim,x,-(1.25-Math.abs(i-1)*.12),0),B(Oc(.03),m.glow,x,-(1.25-Math.abs(i-1)*.12)-.05,.01))}
 ck.userData.anim=(o,t)=>{o.rotation.x=.14+Math.sin(t*1.5)*.05};R.cape=ck;
 /* split coat front over ivory tassets */
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.12,0,.19);body.add(p);p.add(B(Bx(.18,.6,.03),m.cloth,0,-.3,0,0,0,s*.06),B(Bx(.19,.04,.035),m.trim,0,-.6,0,0,0,s*.06));p.userData.anim=(o,t)=>{o.rotation.x=.05+Math.sin(t*2.1+s)*.03}}
 for(const s of[-1,1])body.add(B(Bx(.16,.24,.05),m.armor,s*.2,-.12,.02,0,0,s*.15));
 /* layered pauldrons */
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];for(let i=0;i<3;i++)sh.add(B(Bx(.24-i*.03,.05,.24),m.armor,s*(.03+i*.03),.08-i*.07,0,0,0,-s*(.3+i*.15)),B(Bx(.25-i*.03,.015,.25),m.trim,s*(.03+i*.03),.105-i*.07,0,0,0,-s*(.3+i*.15)))}
 /* face: one jade eye, the other crossed by the glowing witness-scar; swept ash hair; a gold circlet with a seal */
 head.add(B(Bx(.07,.04,.02),m.glow,.085,.2,.172),B(Bx(.07,.035,.02),m.dark,-.085,.2,.172),B(Bx(.018,.2,.02),m.glow,-.085,.2,.178,0,0,.35),
  B(Bx(.36,.12,.37),m.hair,0,.4,-.02),B(Bx(.36,.34,.1),m.hair,0,.22,-.17),B(Bx(.08,.3,.09),m.hair,.165,.2,.06),B(Bx(.24,.09,.08),m.hair,-.05,.37,.17,0,0,.35),B(Bx(.08,.42,.08),m.hair,-.17,.12,.08,0,0,.08),
  B(Bx(.38,.03,.38),m.trim,0,.33,0),B(Oc(.035),m.glow,0,.34,.19));
 const lk=new THREE.Group();lk.position.set(.05,.4,-.2);head.add(lk);lk.add(B(Bx(.1,.3,.06),m.hair,0,-.12,0,.35,0,0),B(Bx(.09,.25,.05),m.hair,0,-.35,-.06,.5,0,0));lk.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.7)*.08};
 /* glaive in the right hand, lantern from the left */
 const gl=glaive(m);R.handR.add(gl);R.weapon=gl;R.tip=gl.userData.tip;
 const ln=lantern(m);ln.position.y=-.06;R.handL.add(ln);R.lantern=ln;R.tipL=addTip(ln.userData.cage,0);
 return cmFinish(R,m,G)}
const ETHON_ST={Rx:-.45,re:-.95,Rz:.12,wx:.55,Lx:-.08,le:-.2,Lz:.2,vx:.2,rk:.08,lk:.08,cy:-.08};
