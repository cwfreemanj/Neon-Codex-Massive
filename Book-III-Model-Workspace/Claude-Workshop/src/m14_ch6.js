/* =====================================================================  BOOK III · CHAPTER VI · THE UNBOUGHT PARDON  (responsibility without the reward of forgiveness)
   The Pardon Exchange: a cathedral turned counting-house. Crimson and ivory, gold coin, red wax and rose-glass light. Everything here
   can be bought, including forgiveness, which is exactly the problem. */
/* ---------- INDULGENT: a pardoner in coin-studded robes and a tall mitre. Lobs purses of coin that burst where they land. */
const INDUL_PAL={armor:0xf2ead8,trim:0xffc35a,cloth:0x8a1a2a,glow:0xff6a8a,hair:0x4a1020,skin:0x141626,gold:0xffc35a,seal:0xa8202a};
function mkIndulgent(m){const R=humanoid(m,{tw:.54,th:.5,hs:.34,hw:.21,sw:.33,ul:.29,fl:.28,noFace:1,am:m.cloth,fm:m.cloth,gm:m.armor,brc:m.trim,lm:m.cloth,sm:m.cloth,bm:m.hair,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 body.add(B(Co(.42,.9,8,1),m.cloth,0,-.4,0));for(let i=0;i<10;i++){const a=i/10*PI*2;body.add(B(Cy(.04,.04,.015,8),m.trim,Math.cos(a)*.34,-.6,Math.sin(a)*.34,PI/2,0,-a))}
 chest.add(B(Bx(.14,.6,.04),m.armor,0,.22,.21),B(Bx(.58,.08,.44),m.trim,0,.5,0));for(let i=0;i<4;i++)chest.add(B(Cy(.035,.035,.02,8),m.trim,0,.08+i*.12,.235,PI/2,0,0));
 head.add(B(Bx(.32,.32,.32),m.armor,0,.18,0),B(Bx(.24,.04,.02),m.glow,0,.2,.165),B(Bx(.04,.1,.02),m.trim,0,.1,.165));
 const mt=new THREE.Group();mt.position.y=.36;head.add(mt);mt.add(B(Co(.2,.55,4),m.armor,0,.28,0,0,PI/4,0),B(Bx(.05,.45,.21),m.trim,0,.22,.0),B(Bx(.3,.05,.21),m.trim,0,.04,0));mt.add(B(Cy(.06,.06,.015,8),m.trim,0,.32,.11,PI/2,0,0));
 /* a coin censer swinging from the left hand, a ledger of sold pardons in the right */
 const cs=chain(4,.03,m.trim,0,-.1,0);cs.add(B(Sp(.12,6),m.trim,0,-.25,0),B(Tr(.12,.02,4,10),m.trim,0,-.25,0,PI/2,0,0),HL(m,0xffc35a,.5,0,-.25,0,.4));R.handL.add(cs);cs.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*2.2)*.4};
 const lb=new THREE.Group();lb.position.set(0,-.1,.08);R.handR.add(lb);lb.add(B(Bx(.24,.32,.06),m.cloth,0,0,0),B(Bx(.22,.3,.065),m.armor,.012,0,0),B(Cy(.04,.04,.02,8),m.seal,0,-.08,.04,PI/2,0,0));R.weapon=lb;R.tip=addTip(lb,.2);
 return cmFinish(R,m,G)}
const INDUL_ST={Rx:-.6,re:-.9,Rz:.05,wx:.2,Lx:-.3,le:-.4,Lz:.1,rk:.05,lk:.05,cy:-.1,h:-.01};
/* ---------- ABSOLVER: a shrouded knight with a stole and a seal-staff. Stamps the fallen with a bought pardon and they rise again. */
const ABS_PAL={armor:0xf2ead8,trim:0xffc35a,cloth:0x4a1020,glow:0xff6a8a,hair:0x2a0a14,skin:0x141626,seal:0xa8202a,ghost:0xff6a8a};
function mkAbsolver(m){const R=humanoid(m,{tw:.6,th:.56,hs:.34,hw:.22,sw:.38,ul:.32,fl:.3,noFace:1,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.armor,sm:m.armor,bm:m.cloth,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* a crimson shroud over white plate, a gold stole embroidered with seals */
 chest.add(B(Bx(.64,.1,.46),m.trim,0,.56,0));for(const s of[-1,1])chest.add(B(Bx(.1,.85,.03),m.trim,s*.12,.18,.23),B(Cy(.04,.04,.02,8),m.seal,s*.12,.0,.25,PI/2,0,0));
 const sh=veil(m,.6,1.3,.55,-.22,m.cloth);chest.add(sh);sh.userData.anim=(o,t)=>{o.rotation.x=.06+Math.sin(t*1.1)*.04};
 head.add(B(Co(.28,.6,8),m.cloth,0,.3,-.02),B(Bx(.26,.24,.06),m.armor,0,.17,.14),B(Bx(.18,.03,.02),m.glow,0,.2,.175));
 for(const s of[-1,1]){const p=R[s<0?'shR':'shL'];p.add(B(Bx(.32,.18,.32),m.armor,s*.04,.06,0,0,0,-s*.15),B(Bx(.34,.03,.34),m.trim,s*.04,.16,0,0,0,-s*.15))}
 /* the seal-staff: a tall staff ending in a great wax stamp */
 const st=new THREE.Group();st.position.y=-.06;st.add(B(Cy(.03,.03,1.8,6),m.trim,0,0,.55,PI/2,0,0));const hd=new THREE.Group();hd.position.z=1.5;st.add(hd);hd.add(B(Cy(.2,.2,.18,10),m.trim,0,0,0,PI/2,0,0),B(Cy(.17,.17,.05,10),m.seal,0,0,.11,PI/2,0,0),B(Bx(.03,.16,.06),m.glow,0,0,.14),HL(m,0xff6a8a,.8,0,0,.15,.4));
 R.handR.add(st);R.weapon=st;R.tip=addTip(st,1.6);R.handL.add(B(Bx(.05,.14,.24),m.armor,0,-.06,.05));
 return cmFinish(R,m,G)}
const ABS_ST={Rx:-.4,re:-.7,Rz:.1,wx:.2,Lx:-.4,le:-.8,Lz:-.1,rk:.08,lk:.08,hx:.1,h:-.02};
/* ---------- PENITENT: a hooded flagellant whirling two chains weighted with seals. Spins into you, then reels dizzy. */
const PEN_PAL={armor:0x6a5a50,trim:0xffc35a,cloth:0x3a1a20,glow:0xff6a8a,hair:0x1a0a10,skin:0x141626,seal:0xa8202a};
function mkPenitent(m){const R=humanoid(m,{tw:.48,th:.48,hs:.32,hw:.19,sw:.31,ul:.29,fl:.28,noFace:1,am:m.skin,fm:m.skin,gm:m.cloth,brc:m.cloth,lm:m.cloth,sm:m.cloth,bm:m.hair,btr:m.trim,tm:m.cloth,belt:m.cloth}),{chest,head,body}=R,G=new THREE.Group();
 body.add(B(Co(.36,.7,7,1),m.cloth,0,-.3,0));chest.add(B(Bx(.5,.4,.44),m.armor,0,.22,0));for(let i=0;i<3;i++)chest.add(B(Bx(.52,.03,.45),m.cloth,0,.08+i*.12,0,0,0,(i-1)*.15));
 head.add(B(Co(.24,.5,6),m.cloth,0,.24,-.02),B(Bx(.2,.16,.05),m.hair,0,.13,.14),B(Bx(.05,.02,.02),m.glow,.05,.15,.17),B(Bx(.05,.02,.02),m.glow,-.05,.15,.17));
 /* a placard of debts on the chest, and the two seal-weighted chains */
 chest.add(B(Bx(.3,.22,.02),std(0xf1e8d0),0,.3,.24,.1,0,0),B(Bx(.2,.012,.02),m.seal,0,.33,.255),B(Bx(.16,.012,.02),m.seal,0,.28,.255));
 R.chains=[];for(const k of['handL','handR']){const c=chain(6,.04,m.trim,0,-.08,0);c.add(B(Cy(.12,.12,.05,10),m.seal,0,-.6,0,PI/2,0,0),B(Tr(.12,.02,4,10),m.trim,0,-.6,0));R[k].add(c);R.chains.push(c)}
 R.weapon=R.chains[1];R.tip=addTip(R.chains[1],0);R.tip.position.y=-.6;
 return cmFinish(R,m,G)}
const PEN_ST={Rx:-.3,re:-.4,Rz:.4,wx:0,Lx:-.3,le:-.4,Lz:.4,rk:.15,lk:.15,cx:.2,hx:.2,h:-.05};
/* ---------- VENIAL, THE PARDON-SELLER (boss · ch VI): a four-armed cardinal enthroned on a floating palanquin of coin. Mitre, a halo of
   coins, the Ledger of Debts, the Great Seal of Pardon and a scale weighted only ever in gold. */
const VEN_PAL={armor:0xf2ead8,trim:0xffc35a,cloth:0x8a1a2a,glow:0xff6a8a,hair:0x4a1020,skin:0x141626,gold:0xffc35a,seal:0xa8202a,paper:0xf1e8d0};
function mkVenial(m){const R=humanoid(m,{tw:.66,th:.6,hs:.36,hw:.24,sw:.42,ul:.32,fl:.31,by0:1.1,noFace:1,am:m.cloth,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.cloth,bm:m.hair,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* the palanquin: a gilded litter heaped with coin, hovering; the legs are hidden in the robe */
 const pq=new THREE.Group();pq.position.y=-.55;body.add(pq);R.palanquin=pq;pq.add(B(Bx(1.5,.24,1.2),m.trim,0,0,0),B(Bx(1.4,.3,1.1),m.cloth,0,.2,0),B(Bx(1.52,.05,1.22),m.trim,0,.36,0));
 for(const[x,z]of[[-.7,-.55],[.7,-.55],[-.7,.55],[.7,.55]])pq.add(B(Cy(.05,.05,.9,6),m.trim,x,.75,z),B(Sp(.08,6),m.trim,x,1.22,z));for(let i=0;i<14;i++)pq.add(B(Cy(.06,.06,.02,8),m.trim,-.6+((i*37)%12)*.1,.4+((i*7)%3)*.02,-.45+((i*13)%9)*.1,(i%2)*.3,0,0));
 for(let i=0;i<6;i++)pq.add(B(Bx(.18,.18,.01),m.cloth,-.6+i*.24,-.2,.61));pq.add(HL(m,0xffc35a,1.6,0,-.3,0,.3));for(const L of[R.legL,R.legR])L.visible=false;
 body.add(B(Co(.5,.7,10,1),m.cloth,0,-.2,0));
 chest.add(B(Bx(.7,.1,.48),m.trim,0,.6,0),B(Bx(.2,.62,.04),m.armor,0,.3,.23));for(let i=0;i<5;i++)chest.add(B(Cy(.04,.04,.02,8),m.trim,0,.06+i*.12,.255,PI/2,0,0));
 /* mitre and coin halo */
 head.add(B(Bx(.34,.34,.34),m.armor,0,.18,0),B(Bx(.26,.05,.02),m.glow,0,.22,.175),B(Bx(.18,.02,.02),m.trim,0,.1,.175));
 const mt=new THREE.Group();mt.position.y=.38;head.add(mt);mt.add(B(Co(.24,.7,4),m.armor,0,.35,0,0,PI/4,0),B(Bx(.06,.6,.25),m.trim,0,.28,0),B(Cy(.08,.08,.02,8),m.seal,0,.4,.13,PI/2,0,0));
 const ha=new THREE.Group();ha.position.set(0,.4,-.3);head.add(ha);for(let i=0;i<12;i++){const a=i/12*PI*2;ha.add(B(Cy(.08,.08,.02,8),m.trim,Math.cos(a)*.6,Math.sin(a)*.6,0,PI/2,0,0))}ha.add(HL(m,0xffc35a,1.4,0,0,0,.3));ha.userData.anim=(o,t)=>{o.rotation.z=t*.4};
 /* the second pair of arms, lower down: the Ledger of Debts and the coin scale */
 for(const s of[-1,1]){const k=s<0?'R2':'L2',sh=new THREE.Group();sh.position.set(s*.4,.2,.05);chest.add(sh);R['sh'+k]=sh;sh.add(B(Bx(.14,.28,.14),m.armor,0,-.14,0));const el=new THREE.Group();el.position.y=-.28;sh.add(el);R['el'+k]=el;el.add(B(Bx(.13,.26,.13),m.armor,0,-.13,0),B(Bx(.17,.08,.17),m.trim,0,-.18,0));
  const hd=new THREE.Group();hd.position.y=-.26;el.add(hd);R['hand'+k]=hd;hd.add(B(Bx(.12,.12,.12),m.trim,0,-.03,0));sh.rotation.set(-.9,0,s*-.3);el.rotation.x=-.6}
 const lg=new THREE.Group();lg.position.set(0,-.1,.1);R.handR2.add(lg);lg.add(B(Bx(.36,.48,.08),m.cloth,0,0,0),B(Bx(.34,.46,.085),m.paper,.01,0,0));for(let i=0;i<6;i++)lg.add(B(Bx(.22,.012,.09),m.seal,.01,.16-i*.06,0));
 const sc=new THREE.Group();sc.position.set(0,-.12,0);R.handL2.add(sc);sc.add(B(Cy(.02,.02,.3,6),m.trim,0,-.15,0),B(Bx(.6,.03,.03),m.trim,0,-.3,0));for(const x of[-.28,.28])sc.add(B(Cy(.1,.06,.04,8),m.trim,x,-.48,0),B(Cy(.06,.06,.06,8),m.trim,x,-.43,0));
 /* the Great Seal of Pardon (main right hand) and a sceptre-crozier (main left) */
 const gs=new THREE.Group();gs.position.y=-.08;gs.add(B(Cy(.04,.04,1.1,6),m.trim,0,0,.35,PI/2,0,0));const st=new THREE.Group();st.position.z=1.0;gs.add(st);st.add(B(Cy(.32,.32,.28,12),m.trim,0,0,0,PI/2,0,0),B(Cy(.28,.28,.06,12),m.seal,0,0,.16,PI/2,0,0),B(Bx(.04,.3,.07),m.glow,0,0,.2),B(Bx(.3,.04,.07),m.glow,0,0,.2),HL(m,0xff6a8a,1.1,0,0,.2,.4));
 R.handR.add(gs);R.weapon=gs;R.tip=addTip(gs,1.2);
 const cz=new THREE.Group();cz.position.y=-.06;R.handL.add(cz);cz.add(B(Cy(.03,.03,1.6,6),m.trim,0,0,.5,PI/2,0,0),B(Tr(.16,.03,4,12,PI*1.4),m.trim,0,.16,1.3,0,PI/2,0),B(Sp(.06,6),m.glow,0,.3,1.2));
 return cmFinish(R,m,G)}
const VEN_ST={Rx:-.6,re:-.6,Rz:.2,wx:.2,Lx:-.5,le:-.5,Lz:.15,rk:0,lk:0,h:0};
/* ---------- Chapter VI props (exchange) ---------- */
Object.assign(PR,{
 pardonbooth(){const m=PM(),g=new THREE.Group(),cr=std(0x8a1a2a,{roughness:.6});g.add(B(Bx(2.2,1.0,1.1),cr,0,.5,0),B(Bx(2.3,.08,1.2),m.gold,0,1.02,0));for(const x of[-1.05,1.05])g.add(B(Bx(.12,2.8,.12),m.gold,x,1.4,-.45));
  g.add(B(Bx(2.3,.6,.15),cr,0,2.7,-.45),B(Bx(2.3,.06,.18),m.gold,0,3.02,-.45),B(Bx(1.4,.24,.02),m.paper,0,2.7,-.36));for(let i=0;i<3;i++)g.add(B(Bx(.36,.48,.01),m.paper,-.6+i*.6,1.7,-.5,0,0,(i-1)*.05),B(Cy(.06,.06,.02,8),m.seal,-.6+i*.6,1.5,-.49,PI/2,0,0));
  for(let i=0;i<6;i++)g.add(B(Cy(.08,.08,.03,8),m.gold,-.7+i*.25,1.07,.2+(i%2)*.1));g.add(halo(0xff6a8a,1.4,0,1.6,0,.3));return g},
 coinheap(){const m=PM(),g=new THREE.Group();g.add(B(Co(1.1,.9,8),m.gold,0,.45,0),B(Co(.6,.5,7),m.gold,.8,.25,.4));for(let i=0;i<18;i++){const a=i*2.4,r=.6+(i%5)*.15;g.add(B(Cy(.09,.09,.03,8),m.gold,Math.cos(a)*r,.2+(i%4)*.15,Math.sin(a)*r,(i%3)*.5,0,(i%2)*.6))}
  g.add(B(Bx(.6,.4,.4),std(0x8a1a2a),-.7,.2,-.5,0,.5,0),B(Bx(.62,.06,.42),m.gold,-.7,.42,-.5,0,.5,0));g.add(halo(0xffc35a,1.6,0,.8,0,.3));return g},
 waxaltar(){const m=PM(),g=new THREE.Group();g.add(B(Bx(2,.3,1.1),m.marble,0,.15,0),B(Bx(1.7,.9,.8),m.marble,0,.75,0),B(Bx(1.8,.08,.9),m.gold,0,1.22,0));
  for(let i=0;i<9;i++){const x=-.75+(i%5)*.37,z=-.25+Math.floor(i/5)*.4,h=.2+((i*7)%4)*.12;g.add(B(Cy(.06,.07,h,6),m.paper,x,1.26+h/2,z),B(Oc(.04),emi(0xffb070,1.6),x,1.3+h,z))}
  for(let i=0;i<5;i++)g.add(B(Cy(.1,.12,.04,8),m.seal,-.6+i*.3,.6,.41,PI/2,0,0));lightAt(g,0xffb070,1.6,7,0,1.6,0);return g},
 stainedwindow(){const m=PM(),g=new THREE.Group();g.add(B(Bx(2.2,.3,.5),m.marble,0,.15,0));for(const x of[-1,1])g.add(B(Bx(.24,4,.4),m.marble,x,2.2,0));
  const cols=[0xff6a8a,0xffc35a,0x8a1a2a,0x4dffc3,0xb9b4ff,0xff6a8a];for(let i=0;i<12;i++){const x=-.6+(i%3)*.6,y=.9+Math.floor(i/3)*.75;g.add(B(Bx(.56,.7,.04),bas(cols[i%6],{transparent:true,opacity:.75}),x,y,0))}
  for(let i=0;i<6;i++){const a=i/5*PI;g.add(B(Bx(.24,.24,.4),m.marble,-Math.cos(a)*1,4.2+Math.sin(a)*.9,0,0,0,a-PI/2))}g.add(B(Bx(1.8,.04,.06),m.gold,0,2.4,.03),B(Bx(.04,3.2,.06),m.gold,0,2.2,.03),halo(0xff6a8a,2.2,0,2.6,.3,.25));return g}});
PROPS.push(['pardonbooth','Pardon booth','A gilded counter where forgiveness is sold by the page, each receipt sealed in red wax.',6,'pardon'],['coinheap','Heap of coin','Payment for pardons, piled where it fell.',6,'pardon'],
 ['waxaltar','Wax altar','A marble altar of candles and pressed seals.',6,'pardon'],['stainedwindow','Rose window','A tall window of rose, gold and crimson glass.',6,'pardon']);
