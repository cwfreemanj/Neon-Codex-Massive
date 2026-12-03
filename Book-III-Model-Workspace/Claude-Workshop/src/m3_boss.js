/* =====================================================================  6 · AEQUIVAR, THE CONCORDANT  (boss · ch VII)
   A giant chivalric paladin demi-god forged by the yin and yang of the Corinthians: Lucia's heaven down his left side,
   Luxio's hell down his right, joined at a yin-yang breast-sigil. Prime Corinth palette (ivory, obsidian, gold, warm
   light, ember). Four wings, a split great-helm with plume and horn, a concord crown, a burning sun-and-moon wheel on his
   back, and PRAXIS: a double-bitted great axe — a gold crescent and an infernal saw-bit around a yin-yang heart. */
const AEQ_PAL={armor:0xf2ead8,trim:0xffc35a,cloth:0x1a0e14,glow:0xffb070,hair:0xfff2d0,skin:0xd9b9a2,ob:0x1e1418,ember:C3.ember,ob2:0x5a1820};
function praxis(m){const g=new THREE.Group();g.position.y=-.05;
 g.add(B(Cy(.042,.046,2.1,6),m.ob,0,0,.65,PI/2,0,0));for(let i=0;i<5;i++)g.add(B(Cy(.056,.056,.05,6),i%2?m.ember:m.trim,0,0,-.15+i*.34,PI/2,0,0));
 g.add(B(Cy(.05,.05,.38,6),m.cloth,0,0,.05,PI/2,0,0),B(Oc(.09),m.trim,0,0,-.44),B(Co(.05,.2,4),m.trim,0,0,-.6,-PI/2,0,0));
 const hd=new THREE.Group();hd.position.z=1.62;hd.scale.setScalar(.78);g.add(hd);
 hd.add(B(Cy(.1,.1,.42,8),m.trim,0,0,0,PI/2,0,0),B(Co(.075,.5,4),m.trim,0,0,.45,PI/2,0,0));
 const hb=crescent(m.armor,m.trim,.6,false);hb.position.y=.12;hd.add(hb);
 const ib=crescent(m.ob,m.ember,.6,true);ib.position.y=-.12;ib.rotation.x=PI;hd.add(ib);
 const yy=yinyang(.17,m.armor,m.ob,m.trim,.24);yy.rotation.z=PI/2;hd.add(yy);
 hd.add(HL(m,0xffc35a,.45,0,.5,0,.35),HL(m,0xff3a1a,.45,0,-.5,0,.35));g.userData.tip=addTip(g,1.95);return g}
function mkAequivar(m){const R=humanoid(m,{tw:.68,th:.62,hs:.32,hw:.23,sw:.45,ul:.33,fl:.31,by0:.83,noFace:1,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.trim,btr:m.glow,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 const L=m.armor,Rr=m.ob;for(const lg of[R.legL,R.legR])lg.scale.set(1.12,1.13,1.12);
 /* split breastplate, gilt gorget, the yin-yang accord on the heart */
 chest.add(B(Bx(.35,.42,.48),L,.17,.38,0),B(Bx(.35,.42,.48),Rr,-.17,.38,0),B(Bx(.74,.08,.52),m.trim,0,.6,0),B(Cy(.24,.28,.1,8),m.trim,0,.66,0),B(Bx(.6,.06,.5),m.trim,0,.08,0));
 const yy=yinyang(.17,m.armor,m.ob,m.trim,.06);yy.rotation.x=PI/2;yy.position.set(0,.38,.26);chest.add(yy);yy.userData.anim=(o,t)=>{o.rotation.y=t*.6};
 
 for(let i=0;i<4;i++){chest.add(B(Bx(.012,.1,.02),m.ember,-.12-i*.04,.2+((i*37)%5)*.06,.245,0,0,.4+i*.3))}
 /* faulds: an armoured skirt of plates, gold on the light half and ember-edged on the dark */
 {const part=(mat,t0,tl,y,h,r0,r1)=>{const me=new THREE.Mesh(CyP(r0,r1*.86,h,8,t0,tl,true),ds(mat));me.position.y=y;me.castShadow=true;return me};
  body.add(part(L,.4,PI-.4,-.24,.36,.27,.4),part(Rr,PI,PI-.4,-.24,.36,.27,.4),part(m.trim,.4,PI-.4,-.43,.05,.405,.405),part(m.ember,PI,PI-.4,-.43,.05,.405,.405))}
 /* tabard: one panel each colour, the gilt scales between */
 const tb=new THREE.Group();tb.position.set(0,0,.24);body.add(tb);tb.add(B(Bx(.14,.78,.03),L,.07,-.42,0),B(Bx(.14,.78,.03),m.cloth,-.07,-.42,0),B(Bx(.3,.05,.04),m.trim,0,-.82,0),B(Bx(.03,.2,.04),m.trim,0,-.3,.02),B(Bx(.18,.025,.04),m.trim,0,-.22,.02),B(Cy(.05,.03,.02,6),m.trim,.08,-.32,.02),B(Cy(.05,.03,.02,6),m.trim,-.08,-.32,.02));
 tb.userData.anim=(o,t)=>{o.rotation.x=-.04+Math.sin(t*1.8)*.03};
 /* back cape, split ivory/obsidian like the Prime Corinth */
 const cp=new THREE.Group();cp.position.set(0,.58,-.26);chest.add(cp);cp.add(B(Bx(.32,1.35,.04),L,.16,-.68,0),B(Bx(.32,1.35,.04),m.cloth,-.16,-.68,0),B(Bx(.66,.07,.07),m.trim,0,-1.36,0));R.cape=cp;cp.userData.anim=(o,t)=>{o.rotation.x=.12+Math.sin(t*1.4)*.04};
 /* pauldrons: three fanned holy plates with feather spikes / three obsidian plates with ember-tipped horns */
 R.shL.add(B(Sp(.24,7),L,.05,.04,0),B(Bx(.36,.06,.36),m.trim,.05,.2,0,0,0,-.25));for(let i=0;i<3;i++)R.shL.add(B(Bx(.4-i*.06,.05,.36-i*.04),L,.14+i*.05,.14-i*.09,0,0,0,-.5-i*.22),B(Bx(.4-i*.06,.02,.37-i*.04),m.trim,.14+i*.05,.165-i*.09,0,0,0,-.5-i*.22));
 for(let i=0;i<3;i++)R.shL.add(B(Bx(.07,.36,.025),L,.02+i*.08,.36,-.05+i*.04,-.2,0,-.25-i*.2),B(Bx(.07,.08,.03),m.glow,.02+i*.08+Math.sin(.25+i*.2)*.15,.52,-.05+i*.04,-.2,0,-.25-i*.2));
 R.shR.add(B(Sp(.24,7),Rr,-.05,.04,0),B(Bx(.36,.06,.36),m.ember,-.05,.2,0,0,0,.25));for(let i=0;i<3;i++)R.shR.add(B(Bx(.4-i*.06,.05,.36-i*.04),Rr,-.14-i*.05,.14-i*.09,0,0,0,.5+i*.22));
 for(let i=0;i<3;i++)R.shR.add(B(Co(.06,.4,4),Rr,-.08-i*.08,.36,-.06+i*.06,0,0,.35+i*.22),B(Co(.035,.12,4),m.ember,-.08-i*.08-Math.sin(.35+i*.22)*.24,.6,-.06+i*.06,0,0,.35+i*.22));
 /* gauntlets: gold and obsidian */
 R.handL.add(B(Bx(.16,.16,.16),m.trim,0,-.03,0));R.handR.add(B(Bx(.16,.16,.16),Rr,0,-.03,0));
 R.elL.add(B(Bx(.2,.12,.2),L,0,-.22,0));R.elR.add(B(Bx(.2,.12,.2),Rr,0,-.22,0),B(Co(.04,.14,4),m.ember,-.1,-.15,0,0,0,PI/2));
 /* greaves: knee cops and split sabatons */
 for(const s of[-1,1]){const k=s<0?'R':'L',mat=s<0?Rr:L;R['knee'+k].add(B(Bx(.21,.14,.08),mat,0,0,.1),B(Co(.05,.14,4),s<0?m.ember:m.trim,0,.02,.16,PI/2,0,0),B(Bx(.22,.2,.22),mat,0,-.16,0));R['leg'+k].add(B(Bx(.23,.3,.24),mat,0,-.15,0))}
 /* the split great-helm: T-visor with one gold eye and one ember eye, a plume on the light side, a horn on the dark */
 head.add(B(Bx(.18,.42,.38),L,.09,.22,0),B(Bx(.18,.42,.38),Rr,-.09,.22,0),B(Bx(.38,.05,.4),m.trim,0,.36,0),B(Bx(.04,.42,.42),m.trim,0,.22,0),
  B(Bx(.3,.05,.03),m.dark,0,.24,.195),B(Bx(.05,.18,.03),m.dark,0,.14,.195),B(Bx(.09,.035,.02),m.glow,.08,.24,.21),B(Bx(.09,.035,.02),m.ember,-.08,.24,.21),B(Cy(.2,.22,.12,8),m.trim,0,.0,0));
 for(let i=0;i<5;i++)head.add(B(Bx(.05,.32-i*.03,.07),i%2?m.trim:m.hair,.12,.5+i*.02,-.1-i*.07,-.5-i*.18,0,-.1));
 {let x=-.17,y=.42,z=0;for(let i=0;i<6;i++){const r=.1*(1-i*.13);head.add(B(Cy(r*.7,r,.2,5),i>3?m.ember:Rr,x,y,z,-.3,0,.5+i*.2));x-=.07+i*.012;y+=.13-i*.014;z-=.05}}
 /* concord crown: a gold half and an ember half, turning */
 const cr=new THREE.Group();cr.position.set(0,.72,-.02);head.add(cr);const c1=new THREE.Mesh(Tr(.3,.03,4,24,PI),m.trim),c2=new THREE.Mesh(Tr(.3,.03,4,24,PI),m.ember);c1.rotation.x=PI/2;c2.rotation.set(PI/2,0,PI);cr.add(c1,c2);
 for(let i=0;i<8;i++){const a=i/8*PI*2;cr.add(B(Co(.03,.12,4),i<4?m.trim:m.ember,Math.cos(a)*.3,.06,Math.sin(a)*.3))}cr.add(HL(m,0xffb070,.9,0,0,0,.3));cr.userData.anim=(o,t)=>{o.rotation.y=t*.4;o.position.y=.72+Math.sin(t*1.6)*.02};
 /* the sun-and-moon wheel behind him: what makes him read as a demi-god at arena distance */
 const wh=new THREE.Group();wh.position.set(0,.62,-.46);chest.add(wh);const w1=nol(new THREE.Mesh(Tr(.74,.04,4,40,PI),m.trim)),w2=nol(new THREE.Mesh(Tr(.74,.04,4,40,PI),m.ember));w2.rotation.z=PI;wh.add(w1,w2);
 const w3=nol(new THREE.Mesh(Tr(.6,.018,4,36),m.glow));wh.add(w3);for(let i=0;i<12;i++){const a=i/12*PI*2;wh.add(nol(B(Co(.045,.2,4),i<6?m.trim:m.ember,Math.cos(a)*.84,Math.sin(a)*.84,0,0,0,a-PI/2)))}
 wh.add(HL(m,0xffb070,1.6,0,0,-.05,.16));wh.userData.anim=(o,t)=>{o.rotation.z=t*.25};R.wheel=wh;
 /* four wings: feathered pair (light side) and membrane pair (dark side), mirrored across like the Prime */
 {const W=wingPair(chest,()=>featherWing(L,m.glow,m.trim,.95),.56,-.3);const W2=wingPair(chest,()=>batWing(m.ob2,m.dark,m.ember,.8),.36,-.28);
  W.R.remove(W.R.children[0]);W.R.add(batWing(m.ob2,m.dark,m.ember,1.05));W2.L.remove(W2.L.children[0]);W2.L.add(featherWing(L,m.glow,m.trim,.72));
  W.k=.15;W2.k=.15;W.L.userData.anim=(o,t)=>wingPose(W,t);W2.L.userData.anim=(o,t)=>wingPose(W2,t+.7);R.wings=W;R.wings2=W2}
 /* PRAXIS in the right hand; a small orb of balance hovering over the left */
 const ax=praxis(m);R.handR.add(ax);R.weapon=ax;R.tip=ax.userData.tip;
 const orb=new THREE.Group();orb.position.set(0,-.25,.12);R.handL.add(orb);const oy=yinyang(.08,m.armor,m.ob,m.trim,.06);oy.rotation.x=PI/2;orb.add(oy,HL(m,0xffb070,.6,0,0,0,.4));orb.userData.anim=(o,t)=>{o.rotation.y=t*1.5;o.position.y=-.25+Math.sin(t*2)*.03};
 return cmFinish(R,m,G)}
const AEQ_ST={Rx:-.32,re:-.78,Rz:.26,wx:-.42,wy:0,Lx:-.5,le:-.9,Lz:.3,rk:.12,lk:.12,cy:-.12,cx:.04,rl:-.12,ll:.1};
