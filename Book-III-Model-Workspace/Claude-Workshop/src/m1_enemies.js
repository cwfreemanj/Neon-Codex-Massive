/* =====================================================================  1 · OATHBOUND HUSK  (enemy · ch I)
   An empty oath-knight shell. The armour is whole; the person inside is gone. Light leaks from the split helm and the
   hollow chest where the oath-seal used to sit. Broken half-halo, oath-chains, a sword snapped at the vow-mark. */
const HUSK_PAL={armor:0xd8cdb6,trim:0xc9963a,cloth:0x2c2140,glow:0xff8a3a,hair:0x2c2140,skin:0x141626,seal:0xa8202a,jade:C3.jade};
function mkHusk(m){const R=humanoid(m,{tw:.52,th:.5,hs:.36,hw:.19,sw:.34,ul:.31,fl:.29,noFace:1,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.dark,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* hollow chest: two breastplate halves with a lit cavity between them, the oath-seal hovering inside */
 chest.add(B(Bx(.2,.4,.44),m.armor,.15,.3,0,0,0,-.04),B(Bx(.2,.4,.44),m.armor,-.15,.3,0,0,0,.04),B(Bx(.58,.07,.46),m.trim,0,.52,0),B(Bx(.1,.34,.04),m.glow,0,.3,.17));
 const seal=new THREE.Group();seal.position.set(0,.32,.2);chest.add(seal);seal.add(B(Cy(.1,.1,.04,10),m.seal,0,0,0,PI/2,0,0),B(Tr(.1,.018,4,14),m.trim,0,0,0),B(Bx(.1,.03,.05),m.trim,0,0,.02),B(Bx(.03,.1,.05),m.trim,0,0,.02));R.seal=seal;
 seal.userData.anim=(o,t)=>{o.position.z=.2+Math.sin(t*2.2)*.02;o.rotation.z=Math.sin(t*1.3)*.25};
 for(const[x,y,a]of[[.16,.42,.5],[.13,.22,-.4],[-.17,.38,-.6],[-.12,.2,.3]])chest.add(B(Bx(.012,.13,.02),m.glow,x,y,.225,0,0,a));
 chest.add(HL(m,0xff8a3a,.9,0,.32,.26,.4));
 /* oath-chain across the chest */
 {const c=new THREE.Group();c.position.set(.24,.5,.23);c.rotation.z=-.95;chest.add(c);for(let i=0;i<9;i++)c.add(B(Tr(.04,.012,4,8),m.trim,0,-i*.06,0,0,i%2?PI/2:0,0))}
 /* asymmetric shoulders: one great pauldron, the other torn away with a loose chain */
 R.shR.add(B(Sp(.2,7),m.armor,-.03,.03,0),B(Bx(.3,.06,.3),m.trim,-.04,.16,0,0,0,.3),B(Bx(.28,.05,.26),m.armor,-.08,.08,0,0,0,.55),B(Bx(.24,.05,.24),m.armor,-.11,0,0,0,0,.8));
 R.shL.add(B(Bx(.14,.12,.14),m.dark,0,.02,0),B(Bx(.06,.1,.05),m.armor,.08,.1,.05,0,0,-.6));const lc=chain(6,.04,m.trim,.06,-.02,.06);R.shL.add(lc);lc.userData.anim=(o,t)=>{o.rotation.z=.2+Math.sin(t*2.1)*.12};
 /* closed great-helm split down the middle, light behind the seam, a broken half-halo */
 head.add(B(Bx(.19,.4,.38),m.armor,.1,.2,0,0,0,-.03),B(Bx(.19,.4,.38),m.armor,-.1,.2,0,0,0,.03),B(Bx(.04,.36,.04),m.glow,0,.2,.17),B(Bx(.4,.05,.4),m.trim,0,.33,0),
  B(Bx(.3,.035,.04),m.dark,0,.24,.2),B(Bx(.08,.03,.02),m.glow,.08,.24,.21),B(Bx(.08,.03,.02),m.glow,-.08,.24,.21),B(Co(.1,.12,4),m.armor,0,.02,.12,PI*.85,PI/4,0));
 const hh=new THREE.Group();hh.position.set(0,.3,-.26);hh.rotation.set(.1,0,.35);head.add(hh);const ar=new THREE.Mesh(Tr(.34,.03,4,22,PI*1.2),m.trim);hh.add(ar);
 for(const[x,y,s]of[[-.3,-.16,.4],[-.12,-.33,1.4]]){const f=B(Bx(.08,.04,.04),m.trim,x,y,0,0,0,s);hh.add(f);f.userData.anim=(o,t)=>{o.position.z=Math.sin(t*2.4+x*9)*.03-.02}}hh.add(HL(m,0xffc35a,.5,0,0,0,.25));
 /* tattered tabard: front and back panels ending in rag points */
 for(const z of[1,-1]){const tb=new THREE.Group();tb.position.set(0,0,z*.17);body.add(tb);tb.add(B(Bx(.3,.5,.03),m.cloth,0,-.28,0));for(let i=0;i<3;i++)tb.add(B(Co(.06,.16,4),m.cloth,-.1+i*.1,-.58-(i%2)*.04,0,PI,PI/4,0));tb.add(B(Bx(.32,.04,.04),m.trim,0,-.04,0));tb.userData.anim=(o,t)=>{o.rotation.x=z*(.05+Math.sin(t*2.3+z)*.05)}}
 /* broken oath-sword: snapped at the vow-mark, a red seal ribbon still tied to the guard */
 const sw=new THREE.Group();sw.position.y=-.06;sw.add(B(Cy(.03,.03,.28,6),m.dark,0,0,.04,PI/2,0,0),B(Oc(.05),m.trim,0,0,-.13),B(Bx(.4,.06,.08),m.trim,0,0,.2),B(Co(.04,.12,4),m.trim,.22,0,.22,0,0,-PI/2),B(Co(.04,.12,4),m.trim,-.22,0,.22,0,0,PI/2),
  B(Bx(.03,.17,.62),m.armor,0,0,.54),B(Bx(.035,.04,.6),m.glow,0,0,.54),B(Co(.07,.14,3),m.armor,0,.04,.89,PI/2,0,0),B(Co(.045,.1,3),m.armor,0,-.05,.88,PI/2,0,.4));
 const rib=new THREE.Group();rib.position.set(.1,-.04,.2);sw.add(rib);rib.add(B(Bx(.03,.22,.015),m.seal,0,-.11,0),B(Cy(.05,.05,.025,8),m.seal,0,-.24,0,PI/2,0,0));rib.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*3)*.3};
 R.handR.add(sw);R.weapon=sw;R.tip=addTip(sw,.95);
 /* broken padlock hanging from the left gauntlet */
 const lk=chain(3,.035,m.trim,0,-.08,0);lk.add(B(Bx(.12,.1,.06),m.trim,0,-.2,0),B(Tr(.04,.012,4,8,PI),m.trim,.02,-.14,0,0,0,.4));R.handL.add(lk);lk.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*2)*.2};
 return cmFinish(R,m,G)}
const HUSK_ST={Rx:-.5,re:-.85,Rz:.1,wx:.35,Lx:-.15,le:-.4,Lz:.25,rk:.18,lk:.12,cx:.22,cy:-.1,h:-.06,hx:.12,rl:-.1,ll:.12};

/* =====================================================================  2 · MIRROR CANTOR  (enemy · ch II)
   A hovering choir-priest who repeats a good intention until it sounds like a finished deed. Three masks on one face
   (the speaker and its echoes), a collar of mirror blades, a tuning-fork staff. Its robe ends in a point; it never walks. */
const CANTOR_PAL={armor:0xeee6d6,trim:0xffc35a,cloth:0x170c32,glow:0xd78bff,hair:0x241a44,skin:0x241a44,mirror:0xcfd8ff,ghost:0xd78bff,ob:C3.ob};
function mkCantor(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.05;root.add(body);R.body=body;
 /* robe tapering to a point (no legs: the Cantor floats) */
 body.add(B(Cy(.24,.42,.5,8),m.cloth,0,-.05,0),B(Co(.42,.75,8),m.cloth,0,-.67,0,PI,0,0),B(Cy(.43,.43,.05,8),m.trim,0,-.3,0),B(Bx(.16,.62,.03),m.armor,0,-.36,.27,-.36,0,0));
 for(let i=0;i<3;i++)body.add(B(Bx(.08,.03,.02),m.glow,0,-.18-i*.17,.29-i*.06,-.36,0,0));
 body.add(B(Oc(.05),m.trim,0,-1.07,0));const hem=B(Tr(.3,.02,4,16),m.glow,0,-.48,0,PI/2,0,0);body.add(hem);
 const chest=new THREE.Group();chest.position.y=.2;body.add(chest);R.chest=chest;
 chest.add(B(Bx(.46,.4,.36),m.armor,0,.18,0),B(Bx(.52,.06,.4),m.trim,0,.4,0),B(Cy(.06,.06,.03,8),m.trim,0,.22,.19,PI/2,0,0),B(Oc(.045),m.glow,0,.22,.21));
 /* mirror-blade collar: a choir ruff of reflecting shards fanned behind the head */
 const col=new THREE.Group();col.position.set(0,.42,-.12);chest.add(col);for(let i=0;i<7;i++){const a=-1.2+i*.4;const s=B(Bx(.07,.46,.02),m.mirror,Math.sin(a)*.2,.18+Math.cos(a)*.12,0,0,0,-a);col.add(s);col.add(B(Bx(.075,.04,.025),m.trim,Math.sin(a)*.08,Math.cos(a)*.03,0,0,0,-a))}
 col.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*.9)*.06};R.collar=col;
 /* the head: a deep hood and three masks — the speaker, and two echoes turned slightly away */
 const head=new THREE.Group();head.position.set(0,.45,0);chest.add(head);R.head=head;
 head.add(B(Bx(.36,.38,.34),m.hair,0,.19,-.02),B(Co(.24,.42,4),m.cloth,0,.48,-.06,-.2,PI/4,0),B(Bx(.4,.06,.38),m.trim,0,.04,-.02));
 const mk=(mat,ey)=>{const g=new THREE.Group();g.add(B(Bx(.28,.32,.06),mat,0,0,0),B(Bx(.07,.025,.02),ey,.065,.05,.035),B(Bx(.07,.025,.02),ey,-.065,.05,.035),B(Tr(.03,.01,4,10),ey,0,-.08,.035),B(Bx(.3,.03,.07),m.trim,0,.15,0),B(Co(.05,.1,3),m.trim,0,-.2,0,PI,0,0));return g};
 const M0=mk(m.armor,m.glow);M0.position.set(0,.18,.19);const M1=mk(m.trim,m.glow);M1.position.set(.12,.2,.13);M1.rotation.y=.5;const M2=mk(m.ob,m.glow);M2.position.set(-.12,.2,.13);M2.rotation.y=-.5;
 head.add(M1,M2,M0);R.masks=[M0,M1,M2];head.add(HL(m,0xd78bff,.55,0,.2,.24,.3));
 /* two ghost echoes of the mask that orbit the head */
 R.echo=[];for(let i=0;i<2;i++){const e=new THREE.Group();const gm=mk(m.ghost,m.ghost);gm.traverse(o=>{if(o.isMesh)o.userData.noOutline=1});e.add(gm);head.add(e);R.echo.push(e);
  e.userData.anim=(o,t)=>{const a=t*.8+i*PI,r=.55*(o.userData.k||1);o.position.set(Math.sin(a)*r,.22+Math.sin(t*2+i)*.05,Math.cos(a)*r);o.rotation.y=a}}
 /* arms: draped sleeves */
 for(const sx of[-1,1]){const s=sx<0?'R':'L';const sh=new THREE.Group();sh.position.set(sx*.29,.34,0);chest.add(sh);R['sh'+s]=sh;
  sh.add(B(Sp(.13,6),m.armor,0,0,0),B(Co(.14,.42,6),m.cloth,0,-.2,0),B(Cy(.14,.14,.04,6),m.trim,0,-.41,0));const el=new THREE.Group();el.position.y=-.38;sh.add(el);R['el'+s]=el;
  el.add(B(Bx(.1,.24,.1),m.hair,0,-.1,0));const hd=new THREE.Group();hd.position.y=-.24;el.add(hd);R['hand'+s]=hd;hd.add(B(Bx(.11,.12,.11),m.armor,0,-.03,0))}
 /* tuning-fork staff with a hovering mirror prism between the tines */
 const st=new THREE.Group();st.position.y=-.05;st.add(B(Cy(.03,.03,1.55,6),m.trim,0,0,.45,PI/2,0,0),B(Oc(.06),m.trim,0,0,-.35),B(Bx(.36,.05,.06),m.trim,0,0,1.24),B(Bx(.05,.05,.5),m.trim,.16,0,1.48),B(Bx(.05,.05,.5),m.trim,-.16,0,1.48),B(Cy(.05,.05,.12,6),m.ob,0,0,.2,PI/2,0,0));
 const pr=B(Oc(.1),m.mirror,0,0,1.5);st.add(pr,B(Oc(.05),m.glow,0,0,1.5));pr.userData.anim=(o,t)=>{o.rotation.set(t*1.5,t*2,0)};st.add(HL(m,0xd78bff,.8,0,0,1.5,.5));
 R.handR.add(st);R.weapon=st;R.tip=addTip(st,1.5);
 const note=new THREE.Group();note.position.set(0,-.12,.08);note.add(B(Bx(.03,.14,.02),m.glow,0,0,0),B(Sp(.04,5),m.glow,-.03,-.07,0),B(Bx(.07,.025,.02),m.glow,.02,.06,0,0,0,-.4));R.handL.add(note);note.userData.anim=(o,t)=>{o.position.y=-.14+Math.sin(t*3)*.03;o.rotation.y=t*2};
 G.userData.rig=R;R.m=m;outlineify(G);return G}

/* =====================================================================  3 · LEDGER WARDEN  (enemy · ch III)
   A magistrate who gives every person the same verdict. Its tower shield is a closed ledger stamped with the scales;
   its weapon is a gavel-maul. Wig-roll helm and a mortarboard crown make it readable as "judge" at any distance. */
const WARDEN_PAL={armor:0x2e2c44,trim:0xffc35a,cloth:0x5e1f30,glow:0xffe6a0,hair:0xefe6d0,skin:0x141626,leather:0x4a2a24,paper:0xf1e8d0};
function mkWarden(m){const R=humanoid(m,{tw:.7,th:.58,hs:.34,hw:.24,sw:.47,ul:.32,fl:.3,noFace:1,am:m.armor,fm:m.armor,gm:m.trim,brc:m.trim,lm:m.cloth,sm:m.armor,bm:m.armor,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 chest.add(B(Bx(.74,.26,.46),m.armor,0,.42,0),B(Bx(.8,.07,.5),m.trim,0,.58,0),B(Bx(.6,.05,.47),m.trim,0,.06,0),B(Bx(.24,.36,.05),m.paper,0,.3,.235),B(Bx(.26,.04,.06),m.trim,0,.48,.24),B(Bx(.26,.04,.06),m.trim,0,.12,.24));
 for(let i=0;i<4;i++)chest.add(B(Bx(.16,.012,.02),m.dark,0,.4-i*.06,.262));
 /* judicial robe front and back to the knees, gold border */
 for(const z of[1,-1]){body.add(B(Bx(.48,.62,.04),m.cloth,0,-.34,z*.19,z*.08,0,0),B(Bx(.5,.05,.05),m.trim,0,-.65,z*.215,z*.08,0,0))}
 for(const s of[-1,1])body.add(B(Bx(.05,.62,.05),m.trim,s*.24,-.34,.2,.08,0,0));
 /* massive stepped pauldrons */
 for(const s of[-1,1]){const sh=R[s<0?'shR':'shL'];sh.add(B(Bx(.34,.14,.36),m.armor,s*.05,.08,0,0,0,-s*.2),B(Bx(.3,.12,.32),m.armor,s*.1,-.02,0,0,0,-s*.45),B(Bx(.36,.04,.38),m.trim,s*.05,.16,0,0,0,-s*.2),B(Cy(.04,.04,.36,6),m.trim,s*.2,.1,0,PI/2,0,0))}
 /* the helm: wig rolls, gold visor bar, mortarboard crown with two quill plumes */
 head.add(B(Bx(.36,.36,.36),m.armor,0,.2,0),B(Bx(.3,.05,.04),m.glow,0,.22,.185),B(Bx(.04,.18,.04),m.trim,0,.12,.185),B(Bx(.38,.06,.38),m.trim,0,.4,0),B(Bx(.56,.05,.56),m.dark,0,.47,0,0,PI/4,0),B(Bx(.16,.08,.16),m.trim,0,.44,0));
 for(const s of[-1,1])for(let i=0;i<3;i++)head.add(B(Cy(.06,.06,.1,8),m.hair,s*.2,.3-i*.11,-.02,0,0,PI/2));
 for(const s of[-1,1]){head.add(B(Bx(.04,.4,.015),m.paper,s*.08,.66,-.12,-.35,0,s*.25),B(Bx(.012,.36,.02),m.trim,s*.08,.65,-.115,-.35,0,s*.25))}
 head.add(HL(m,0xffe6a0,.5,0,.22,.22,.3));
 /* tower shield = the closed Ledger: leather covers, gilt corners, page-block edge, the scales on its face */
 const sh=new THREE.Group();sh.position.set(.12,-.1,.12);
 sh.add(B(Bx(.08,1.5,.95),m.leather,0,0,0),B(Bx(.1,1.42,.06),m.paper,0,0,.47));for(let i=0;i<7;i++)sh.add(B(Bx(.105,.012,.065),m.dark,0,-.6+i*.2,.47));
 for(const y of[-.7,.7])for(const z of[-.42,.42])sh.add(B(Bx(.11,.16,.16),m.trim,0,y,z));
 sh.add(B(Bx(.12,.05,.95),m.trim,0,.3,0),B(Bx(.12,.05,.95),m.trim,0,-.3,0));
 const sc=new THREE.Group();sc.position.set(.07,.05,0);sh.add(sc);sc.add(B(Bx(.03,.5,.05),m.trim,0,0,0),B(Bx(.03,.05,.46),m.trim,0,.2,0),B(Oc(.05),m.glow,0,.28,0));
 for(const z of[-.21,.21]){sc.add(B(Bx(.02,.18,.012),m.trim,0,.1,z),B(Cy(.09,.05,.04,8),m.trim,0,0,z,0,0,PI/2))}
 sh.add(HL(m,0xffe6a0,.6,.1,.3,0,.35));sh.add(B(Bx(.06,.24,.1),m.dark,-.06,0,0));
 R.handL.add(sh);R.shield=sh;
 /* gavel-maul: the striking face points forward along the swing */
 const gv=new THREE.Group();gv.position.y=-.05;gv.add(B(Cy(.04,.045,1.15,6),m.leather,0,0,.36,PI/2,0,0),B(Oc(.06),m.trim,0,0,-.25),B(Cy(.06,.06,.08,6),m.trim,0,0,.75,PI/2,0,0));
 const hd=new THREE.Group();hd.position.set(0,0,.98);gv.add(hd);hd.add(B(Cy(.17,.17,.5,8),m.armor,0,0,0),B(Cy(.19,.19,.06,8),m.trim,0,.2,0),B(Cy(.19,.19,.06,8),m.trim,0,-.2,0),B(Cy(.12,.12,.04,8),m.glow,0,.26,0),B(Cy(.12,.12,.04,8),m.glow,0,-.26,0));hd.rotation.x=PI/2;hd.rotation.z=PI/2;
 R.handR.add(gv);R.weapon=gv;R.tip=addTip(gv,1);
 /* seal-stamp hanging at the belt */
 body.add(B(Bx(.02,.16,.02),m.trim,.2,-.06,.22),B(Cy(.07,.06,.08,8),m.trim,.2,-.18,.22),B(Cy(.06,.06,.02,8),m.cloth,.2,-.23,.22));
 return cmFinish(R,m,G)}
const WARDEN_ST={Rx:-.55,re:-.9,Rz:.12,wx:.4,Lx:-.85,le:-.55,Lz:-.05,vx:.0,rk:.16,lk:.16,h:-.05,cy:.18,rl:-.12,ll:.14};
