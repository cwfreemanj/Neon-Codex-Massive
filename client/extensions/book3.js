/* ============ BOOK III · ETHOPRAXIA — THE SEMBALIST PERSPECTIVE · Chapters I–II ============
   Chapter XV  · I  THE UNKEPT DOOR   (The Commons Atelier)   boss: Promissor, the Absent Maker
   Chapter XVI · II THE ECHO MARKET   (The Market of Echoes)  boss: Polyphon, the Grand Cantor
   New enemies: Oathbound Husk, Idle Apprentice, Vowling, Mirror Cantor, Gilded Barker, Murmur.
   New champions: Lexa Pactwright (Pactwright · support/artificer) and Ethon, the Unsworn Witness (polearm/lantern).
   Arena dressing: the Commons Atelier and Market of Echoes prop sets.
   The models are the Book III workshop's own builders (book3-models.js), run here on the game's primitives through the NCK shim,
   so the workshop and the game share one source. Damage goes through hitE / aoe / proj / lineHit / cone, so party play forwards hits
   to the host as usual. Chapters unlock in order after Book II · Chapter VII. */
const B3G=(()=>{
const H=HUB,PI=Math.PI;
const NCK=(()=>{const p=H.prim,GC=new Map(),gm=(k,f)=>{let g=GC.get(k);if(!g){g=f();GC.set(k,g)}return g};
 const CyP=(a,b,h,s,t0,tl,open)=>gm('cp'+[a,b,h,s,t0,tl,open].join('_'),()=>new THREE.CylinderGeometry(a,b,h,s,1,!!open,t0,tl));
 const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.2,flatShading:true},o||{}));
 const emi=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||1.2,roughness:.4,flatShading:true});
 const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
 const phy=(c,o)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.42,metalness:.15,clearcoat:.5,clearcoatRoughness:.3,flatShading:true},o||{}));
 const HaloL=(m,c,s,x,y,z,op)=>{const h=p.halo(c,s,x,y,z,op);(m.halos||(m.halos=[])).push(h);return h};
 return{PI,prim:Object.assign({},p,{CyP}),glowTex:p.glowTex,outlineify:H.outlineify,charMats:H.charMats,std,emi,bas,phy,humanoid:H.humanoid,PK:H.PK,PZ:H.PZ,poseApply:H.poseApply,sampleClip:H.sampleClip,
  HaloL,addTip:H.addTip,cmFinish:(R,m,G)=>{const g=H.cmFinish(R,m,G);ensureEyes(R,m,g);return g},featherWing:CORI.featherWing,batWing:CORI.batWing,wingPair:CORI.wingPair,wingPose:CORI.wingPose,ponytail:()=>new THREE.Group(),rngS:H.rngS}})();
/* =====================================================================================================
   NEON CODEX · BOOK III — ETHOPRAXIA: THE SEMBALIST PERSPECTIVE  ·  model package (Claude revision 1)
   Every model is built from the game's own primitives (B/Bx/Cy/Co/Sp/Oc/Tr, charMats, humanoid, outline hulls,
   Corinthian wings) so it drops into the live factory with the same flat-shaded, black-outlined look.
   Book III colour language: ivory + gold (oath / order), obsidian + ember (the Corinthian dark half),
   JADE (testimony & repair, the book's new signature light) and INK violet (empty words, echoes).
   Humanoid clips use the game's CL format: {d, k:[[u,pose,ease]], rel}. Others use proc(R,u,t).
   ===================================================================================================== */
const B3=(()=>{
const {PI,prim,charMats,std,emi,bas,phy,humanoid,HaloL,addTip,ponytail,cmFinish,outlineify,featherWing,batWing,wingPair,wingPose}=NCK;
const {B,Bx,Cy,Co,Sp,Oc,Tr,CyP,roughIco,halo,lightAt}=prim;
const HL=HaloL;
const C3={ivory:0xf2ead8,gold:0xffc35a,ob:0x1e1418,ember:0xff3a1a,jade:0x4dffc3,ink:0x6a4ad0,cop:0xe7924e};
/* ---------- materials: the game's charMats roles plus Book III extra roles ---------- */
const EXK={ob:'ph',ob2:'ph',ember:'emi',jade:'emi',inkg:'emi',stone:'st',stone2:'st',leather:'st',paper:'st',marble:'st',mirror:'mir',ghost:'ghost',seal:'ph'};
function mats(pal){const M=charMats(pal);M._pal=Object.assign({},pal);
 for(const k in pal){if(M[k])continue;const c=pal[k],t=EXK[k]||'st';
  M[k]=t==='ph'?phy(c,{metalness:.45,roughness:.3,clearcoat:.7}):t==='emi'?emi(c,1.25):t==='mir'?phy(c,{metalness:.95,roughness:.08,clearcoat:1,emissive:c,emissiveIntensity:.18}):
   t==='ghost'?bas(c,{transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}):std(c,{roughness:.85,metalness:.05})}
 return M}
const ds=m=>{const c=m.clone();c.side=THREE.DoubleSide;return c};
const nol=o=>{o.userData.noOutline=1;return o};
/* chain of torus links hanging along -Y */
function chain(n,r,mat,x,y,z){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);for(let i=0;i<n;i++)g.add(B(Tr(r,r*.28,4,8),mat,0,-i*r*1.5,0,0,i%2?PI/2:0,0));return g}
/* yin–yang medallion, axis +Y (rotate to face). The Corinthian accord: light and fire, each holding a seed of the other */
function yinyang(r,a,b,rim,th){th=th||.06;const g=new THREE.Group();
 g.add(nol(B(CyP(r,r,th,18,0,PI),a)),nol(B(CyP(r,r,th,18,PI,PI),b)),nol(B(Cy(r/2,r/2,th+.006,14),a,0,0,r/2)),nol(B(Cy(r/2,r/2,th+.006,14),b,0,0,-r/2)),
  nol(B(Cy(r*.15,r*.15,th+.012,8),b,0,0,r/2)),nol(B(Cy(r*.15,r*.15,th+.012,8),a,0,0,-r/2)),B(Tr(r+.012,.02+r*.06,4,22),rim,0,0,0,PI/2,0,0));return g}
/* a crescent axe bit in the Y–Z plane (thin in X), bulging toward +Y; serr adds an infernal saw edge */
function crescent(m,edge,R0,serr){const g=new THREE.Group(),N=7;
 g.add(B(Bx(.05,R0*.62,R0*.95),m,0,R0*.36,0));
 for(let i=0;i<N;i++){const a=-1.15+i*(2.3/(N-1)),y=Math.cos(a)*R0,z=Math.sin(a)*R0;g.add(B(Bx(.055,.16,R0*.42),m,0,y,z,-a,0,0),B(Bx(.06,.05,R0*.4),edge,0,y+Math.cos(a)*.07,z+Math.sin(a)*.07,-a,0,0));
  if(serr&&i%2===0)g.add(B(Co(.05,.18,4),edge,0,y+Math.cos(a)*.16,z+Math.sin(a)*.16,-a,0,0))}
 g.add(B(Co(.06,.3,4),m,0,Math.cos(1.25)*R0,Math.sin(1.25)*R0+.12,PI/2-.3,0,0),B(Co(.06,.3,4),m,0,Math.cos(-1.25)*R0,-Math.sin(1.25)*R0-.12,-PI/2+.3,0,0));
 return g}
/* small floating glyph (eye) used on cairn, warden, ethon */
function eyeGlyph(m,glow,s){const g=new THREE.Group();g.add(B(Bx(.34*s,.05*s,.03),m,0,.07*s,0,0,0,.25),B(Bx(.34*s,.05*s,.03),m,0,.07*s,0,0,0,-.25),B(Bx(.34*s,.05*s,.03),m,0,-.07*s,0,0,0,-.25),B(Bx(.34*s,.05*s,.03),m,0,-.07*s,0,0,0,.25),B(Oc(.07*s),glow,0,0,.02));
 g.children[0].position.x=-.08*s;g.children[1].position.x=.08*s;g.children[2].position.x=-.08*s;g.children[3].position.x=.08*s;return g}
const bob=(o,base,amp,sp,ph)=>{o.userData.anim=(ob,t)=>{ob.position.y=base+Math.sin(t*sp+(ph||0))*amp}};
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
/* =====================================================================  4 · WITNESS MOTH  (enemy flyer · ch IV)
   A great moth that keeps what it saw. Two pairs of wings, each painted with a staring witness-eye; feathered antennae;
   six eyes; legs clutching a sealed testimony scroll; swallowtail streamers. Ivory and dusk-lilac with jade eyespots. */
const MOTH_PAL={armor:0xece3cf,trim:0xffc35a,cloth:0xb9a6d8,glow:C3.jade,hair:0xf7f0e0,skin:0x2a1e3a,ob:C3.ob,paper:0xf1e8d0};
function wingShape(pts){const a=[];for(let i=1;i<pts.length-1;i++)a.push(pts[0][0],pts[0][1],0,pts[i][0],pts[i][1],0,pts[i+1][0],pts[i+1][1],0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g}
function mothWing(m,fore){const w=new THREE.Group();
 const P=fore?[[0,0],[.35,.32],[.9,.55],[1.35,.5],[1.55,.25],[1.45,-.12],[1.05,-.32],[.5,-.3],[.12,-.12]]:[[0,0],[.3,-.05],[.85,-.12],[1.05,-.35],[.9,-.6],[.55,-.62],[.25,-.42],[.05,-.15]];
 const mem=new THREE.Mesh(wingShape(P),ds(m.cloth));mem.castShadow=true;w.add(mem);
 /* rim and veins */
 for(let i=1;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(i===P.length-1)break;const dx=b[0]-a[0],dy=b[1]-a[1];w.add(B(Bx(Math.hypot(dx,dy)+.02,.04,.03),m.armor,(a[0]+b[0])/2,(a[1]+b[1])/2,.01,0,0,Math.atan2(dy,dx)))}
 for(const i of fore?[2,4,6]:[3,5]){const p=P[i],L=Math.hypot(p[0],p[1]);w.add(B(Bx(L*.9,.025,.025),m.ob,p[0]*.45,p[1]*.45,.012,0,0,Math.atan2(p[1],p[0])))}
 /* the witness eyespot */
 const c=fore?[.95,.12]:[.6,-.36],r=fore?.2:.13;const eye=new THREE.Group();eye.position.set(c[0],c[1],.02);w.add(eye);
 eye.add(B(Cy(r,r,.02,12),m.ob,0,0,0,PI/2,0,0),B(Tr(r,.025,4,16),m.trim,0,0,.01),B(Cy(r*.45,r*.45,.03,10),m.glow,0,0,.01,PI/2,0,0),B(Cy(r*.15,r*.15,.04,6),m.skin,0,0,.02,PI/2,0,0));
 eye.add(HL(m,C3.jade,r*3.2,0,0,.05,.35));w.userData.eye=eye;
 if(!fore){const tl=new THREE.Group();tl.position.set(.75,-.6,0);w.add(tl);tl.add(B(Bx(.07,.34,.02),m.cloth,0,-.17,0),B(Bx(.09,.06,.025),m.glow,0,-.34,0));tl.userData.anim=(o,t)=>{o.rotation.z=.25+Math.sin(t*4)*.15}}
 return w}
function mkMoth(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.7;root.add(body);R.body=body;
 /* thorax with a furred collar, segmented abdomen ending in a small lamp */
 body.add(B(Sp(.24,7),m.armor,0,0,0),B(Bx(.3,.3,.42),m.armor,0,0,-.05));for(let i=0;i<10;i++){const a=i/10*PI*2;body.add(B(Co(.06,.2,4),m.hair,Math.sin(a)*.2,Math.cos(a)*.2,.16,PI/2,0,0))}
 const ab=new THREE.Group();ab.position.set(0,-.05,-.22);body.add(ab);R.abd=ab;let z=0;for(let i=0;i<5;i++){const r=.17-i*.025;ab.add(B(Cy(r,r*.92,.15,8),i%2?m.ob:m.armor,0,0,z,PI/2,0,0));z-=.14}
 ab.add(B(Oc(.06),m.glow,0,0,z-.02),HL(m,C3.jade,.5,0,0,z-.05,.4));ab.userData.anim=(o,t)=>{o.rotation.x=-.35+Math.sin(t*2.2)*.08};
 /* head: six eyes (two great compound eyes, four small), feathered antennae */
 const head=new THREE.Group();head.position.set(0,.06,.26);body.add(head);R.head=head;
 head.add(B(Bx(.24,.2,.2),m.armor,0,0,0),B(Sp(.08,6),m.glow,.1,.03,.07),B(Sp(.08,6),m.glow,-.1,.03,.07));for(const[x,y]of[[.05,.09],[-.05,.09],[.04,-.04],[-.04,-.04]])head.add(B(Sp(.03,4),m.glow,x,y,.11));
 for(const s of[-1,1]){const an=new THREE.Group();an.position.set(s*.06,.1,.06);an.rotation.set(-.6,0,-s*.5);head.add(an);an.add(B(Bx(.025,.5,.025),m.trim,0,.25,0));for(let i=0;i<6;i++)an.add(B(Bx(.18-i*.02,.015,.015),m.trim,0,.1+i*.07,0,0,0,s*.3));an.userData.anim=(o,t)=>{o.rotation.x=-.6+Math.sin(t*3+s)*.08}}
 head.add(HL(m,C3.jade,.55,0,.03,.12,.35));
 /* two pairs of wings on hinges */
 R.wings=[];for(const side of[1,-1])for(const fore of[1,0]){const h=new THREE.Group();h.position.set(side*.12,fore?.06:-.02,fore?.02:-.14);h.scale.x=side;body.add(h);const w=mothWing(m,fore);h.add(w);h.userData.side=side;h.userData.fore=fore;R.wings.push(h)}
 /* six legs clutching a sealed testimony scroll */
 const sc=new THREE.Group();sc.position.set(0,-.36,.02);body.add(sc);sc.add(B(Cy(.06,.06,.42,8),m.paper,0,0,0,0,0,PI/2),B(Cy(.075,.075,.04,8),m.trim,.22,0,0,0,0,PI/2),B(Cy(.075,.075,.04,8),m.trim,-.22,0,0,0,0,PI/2),B(Cy(.05,.05,.02,8),m.glow,0,-.02,.06,PI/2,0,0));
 R.scroll=sc;for(let i=0;i<3;i++)for(const s of[-1,1]){const lg=B(Bx(.025,.3,.025),m.ob,s*.08,-.2,.1-i*.1,.2,0,s*.3);body.add(lg)}
 for(let i=0;i<3;i++){const st=new THREE.Group();st.position.set(-.1+i*.1,-.4,.04);body.add(st);st.add(B(Bx(.05,.22,.008),m.paper,0,-.11,0),B(Bx(.05,.012,.012),m.glow,0,-.16,0));st.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*3+i)*.25;o.rotation.x=Math.sin(t*2.4+i)*.2}}
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function mothFlap(R,t,sp,amp,open){for(const h of R.wings){const s=h.userData.side,f=h.userData.fore,ph=f?0:.5;const a=Math.sin(t*sp+ph)*amp;h.rotation.set(0,s*(f?.15:.35)*(1-open),s*(a+.15+(f?.1:-.15)))}}

/* =====================================================================  5 · CONTRITION GOLEM  (enemy brute · ch V)
   A kintsugi golem: a broken statue held together by GOLD seams and a jade heart. Fragments orbit its cracks; when it
   mends, they return and the seams flare. Moss and small jade shoots grow where repair has held. */
const GOLEM_PAL={armor:0x5c4f40,trim:0xffc35a,cloth:0x352d28,glow:C3.jade,hair:0x5e8a4a,skin:0x141626,ob:C3.ob};
function seam(g,mat,x,y,z,len,rz,rx){g.add(B(Bx(.05,len,.05),mat,x,y,z,rx||0,0,rz||0))}
function mkGolem(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=1.25;root.add(body);R.body=body;
 const tor=new THREE.Group();tor.rotation.x=.3;body.add(tor);R.chest=tor;
 /* torso: two great broken halves joined by gold, the jade heart showing through the seam */
 tor.add(B(roughIco(.5,3,0),m.armor,.2,.38,0),B(roughIco(.48,7,0),m.cloth,-.22,.36,0),B(roughIco(.36,11,0),m.armor,0,-.08,0),B(Bx(.72,.12,.5),m.cloth,0,.82,-.05));
 seam(tor,m.trim,0,.42,.38,.7,.08,.1);seam(tor,m.trim,.1,.12,.33,.35,-.9);seam(tor,m.trim,-.25,.7,.34,.3,1.2);seam(tor,m.trim,.32,.66,.3,.28,.5);
 const heart=new THREE.Group();heart.position.set(0,.4,.42);tor.add(heart);heart.add(B(Oc(.14),m.glow),HL(m,C3.jade,1.2,0,0,.05,.5));R.heart=heart;heart.userData.anim=(o,t)=>{const s=1+Math.sin(t*2.4)*.08;o.scale.setScalar(s)};
 for(const[x,y,z]of[[.32,.8,.15],[-.36,.78,.1],[.1,.9,-.1]]){tor.add(B(Bx(.2,.06,.2),m.hair,x,y,z,0,.5,0));tor.add(B(Co(.025,.12,4),m.glow,x+.03,y+.08,z),B(Co(.025,.1,4),m.glow,x-.04,y+.07,z+.03,.3,0,0))}
 /* small head sunk between the shoulders: a single jade eye behind a gold-bound brow */
 const head=new THREE.Group();head.position.set(0,.92,.3);tor.add(head);R.head=head;head.add(B(roughIco(.21,17,0),m.cloth,0,.06,0),B(Bx(.3,.05,.1),m.trim,0,.08,.15),B(Bx(.12,.06,.04),m.glow,0,.0,.18),B(Bx(.04,.18,.04),m.trim,.06,.18,.12,0,0,.3));head.add(HL(m,C3.jade,.4,0,0,.22,.35));
 /* huge arms of stacked stone, bound with gold bands; fists are boulders */
 for(const s of[-1,1]){const k=s<0?'R':'L';const sh=new THREE.Group();sh.position.set(s*.62,.66,0);tor.add(sh);R['sh'+k]=sh;
  sh.add(B(roughIco(.3,21+s,0),m.cloth,0,0,0),B(Bx(.18,.06,.5),m.trim,s*.05,.12,0,0,0,s*.4));
  const ua=B(roughIco(.22,31+s,0),m.cloth,0,-.36,0);ua.scale.set(1,1.5,1);sh.add(ua);
  const el=new THREE.Group();el.position.y=-.66;sh.add(el);R['el'+k]=el;const fa=B(roughIco(.26,41+s,0),m.armor,0,-.3,0);fa.scale.set(1,1.4,1);el.add(fa);
  el.add(B(Tr(.25,.035,4,10),m.trim,0,-.18,0,PI/2,0,0),B(Tr(.24,.035,4,10),m.trim,0,-.38,0,PI/2,0,0));
  const hd=new THREE.Group();hd.position.y=-.66;el.add(hd);R['hand'+k]=hd;hd.add(B(roughIco(.3,51+s,0),m.armor,0,-.08,0));seam(hd,m.trim,0,-.08,.27,.3,s*.6)}
 /* stumpy legs */
 R.legs=[];for(const s of[-1,1]){const lg=new THREE.Group();lg.position.set(s*.28,-.2,0);body.add(lg);const l=B(roughIco(.24,61+s,0),m.cloth,0,-.4,0);l.scale.set(1,1.6,1);lg.add(l,B(Bx(.42,.22,.52),m.armor,0,-.94,.06),B(Bx(.44,.04,.54),m.trim,0,-.84,.06));R.legs.push(lg)}
 /* fragments that orbit the cracks */
 R.frags=[];for(let i=0;i<6;i++){const f=B(roughIco(.09+(i%3)*.03,71+i,0),i%2?m.armor:m.cloth,0,0,0);f.userData.i=i;tor.add(f);R.frags.push(f)}
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function golemFrags(R,t,k){for(const f of R.frags){const i=f.userData.i,a=t*(.6+i*.07)+i*1.05,r=(.85+(i%2)*.2)*k+.42*(1-k);f.position.set(Math.cos(a)*r,.4+Math.sin(t*1.2+i)*.25*k+(i%3-1)*.25,Math.sin(a)*r*.7);f.rotation.set(t+i,t*.7,0)}}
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
/* =====================================================================  ARENA MODEL TYPES  (props, built like the game's hub/realm props)  */
const ARENA_PAL={armor:0xbdb6c6,trim:0xffc35a,cloth:0x3a3448,glow:C3.jade,hair:0x2a6a4a,skin:0x141626,ob:0x241a22,ember:C3.ember,marble:0xbdb6c6,stone:0x231f2b,stone2:0x37313f,paper:0xf1e8d0};
/* ---- 9 · CONCORDANCE GATE: a threshold whose two halves only become an arch where they meet. Light pillar, dark pillar,
   a semicircular arch built from both, a turning yin-yang keystone, and a jade threshold field that wakes on activation. */
function mkGate(m){const G=new THREE.Group(),R={root:new THREE.Group()};G.add(R.root);const g=R.root;
 g.add(B(Bx(6.4,.3,2.6),m.stone,0,.15,0),B(Bx(5.6,.3,2.1),m.stone2,0,.45,0),B(Bx(4.8,.3,1.6),m.marble,0,.75,0),B(Bx(4.82,.05,1.62),m.trim,0,.92,0));
 for(let i=0;i<5;i++)g.add(B(Bx(.4,.04,.42),m.glow,-1.6+i*.8,.92,.55));
 /* light pillar (left as you face it) */
 const pl=new THREE.Group();pl.position.set(1.8,.9,0);g.add(pl);pl.add(B(Bx(.9,.3,.9),m.marble,0,.15,0),B(Bx(.66,3.6,.66),m.marble,0,2.1,0),B(Bx(.92,.12,.92),m.trim,0,.33,0),B(Bx(.86,.25,.86),m.marble,0,3.98,0),B(Bx(.9,.08,.9),m.trim,0,4.13,0));
 for(let i=0;i<3;i++)pl.add(B(Bx(.06,3.3,.08),m.trim,-.2+i*.2,2.1,.34));
 for(let i=0;i<5;i++){const a=-1+i*.5;pl.add(B(Bx(.12,.6,.03),m.marble,Math.sin(a)*.3,4.4,.35,0,0,-a),B(Bx(.1,.12,.035),m.trim,Math.sin(a)*.52,4.66,.36,0,0,-a))}
 R.runesL=[];for(let i=0;i<4;i++){const r=B(Bx(.16,.16,.04),m.glow,0,1.1+i*.75,.35);pl.add(r);R.runesL.push(r)}
 /* dark pillar */
 const pr=new THREE.Group();pr.position.set(-1.8,.9,0);g.add(pr);pr.add(B(Bx(.9,.3,.9),m.ob,0,.15,0),B(Bx(.66,3.6,.66),m.ob,0,2.1,0),B(Bx(.92,.12,.92),m.ember,0,.33,0),B(Bx(.86,.25,.86),m.ob,0,3.98,0),B(Bx(.9,.08,.9),m.ember,0,4.13,0));
 for(const[x,y,a]of[[.12,1.2,.4],[-.15,1.9,-.5],[.1,2.7,.6],[-.05,3.3,-.3]])pr.add(B(Bx(.03,.5,.03),m.ember,x,y,.335,0,0,a));
 for(let i=0;i<3;i++)pr.add(B(Co(.1,.7,4),m.ob,-.25+i*.25,4.5,0,0,0,(i-1)*.3),B(Co(.05,.2,4),m.ember,-.25+i*.25-Math.sin((i-1)*.3)*.4,4.92,0,0,0,(i-1)*.3));
 R.runesR=[];for(let i=0;i<4;i++){const r=B(Bx(.16,.16,.04),m.ember,0,1.1+i*.75,.35);pr.add(r);R.runesR.push(r)}
 /* the arch: a gold half and an ember half meeting at the keystone */
 const ar=new THREE.Group();ar.position.set(0,5.1,0);g.add(ar);const a1=new THREE.Mesh(Tr(1.8,.28,4,12,PI/2),m.marble),a2=new THREE.Mesh(Tr(1.8,.28,4,12,PI/2),m.ob);a2.rotation.z=PI/2;ar.add(a1,a2);
 const t1=nol(new THREE.Mesh(Tr(1.52,.05,4,12,PI/2),m.trim)),t2=nol(new THREE.Mesh(Tr(1.52,.05,4,12,PI/2),m.ember));t2.rotation.z=PI/2;t1.position.z=t2.position.z=.25;ar.add(t1,t2);
 ar.position.y=4.9;ar.scale.y=.7;
 const ks=yinyang(.55,m.marble,m.ob,m.trim,.3);ks.rotation.x=PI/2;ks.position.set(0,6.25,.1);g.add(ks);ks.userData.anim=(o,t)=>{o.rotation.y=t*(.3+(R.k||0)*1.5)};g.add(HL({halos:[]},0xffc35a,2.2,0,6.25,.5,.3));
 /* hanging lanterns and the threshold field */
 for(const s of[-1,1]){const l=chain(5,.05,m.trim,s*.9,4.85,0);l.add(B(Oc(.12),s>0?m.trim:m.ember,0,-.42,0),halo(s>0?0xffc35a:0xff3a1a,.8,0,-.42,0,.5));g.add(l);l.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.3+s)*.06}}
 const fieldM=new THREE.MeshBasicMaterial({color:C3.jade,transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
 const fd=new THREE.Mesh(new THREE.CircleGeometry(1.75,24,0,PI),fieldM);fd.position.set(0,4.9,0);fd.scale.y=.7;const fq=new THREE.Mesh(new THREE.PlaneGeometry(3.5,3.9),fieldM);fq.position.set(0,2.95,0);g.add(fd,fq);R.field=fieldM;
 R.motes=[];for(let i=0;i<10;i++){const s=halo(C3.jade,.25,0,0,0,.0);g.add(s);R.motes.push(s)}
 G.userData.rig=R;R.m=m;outlineify(G);return G}
/* ---- 10 · LEXIPACT CRUCIBLE: the repair forge. A hex dais, a three-legged crucible of molten jade, a floating core,
   broken seal-shards orbiting it, an anvil and the pact lectern. On activation the shards are reforged into one new seal. */
function mkCrucible(m){const G=new THREE.Group(),R={root:new THREE.Group()};G.add(R.root);const g=R.root;
 g.add(B(Cy(3.2,3.4,.3,6),m.stone,0,.15,0),B(Cy(2.6,2.8,.3,6),m.stone2,0,.45,0),B(Cy(2.62,2.62,.04,6),m.trim,0,.6,0),B(Cy(1.6,1.6,.06,6),m.ob,0,.63,0));
 for(let i=0;i<6;i++){const a=i/6*PI*2+PI/6;g.add(B(Bx(.3,.06,.8),m.glow,Math.cos(a)*2.05,.62,Math.sin(a)*2.05,0,-a,0))}
 /* the crucible */
 const cr=new THREE.Group();cr.position.y=.6;g.add(cr);for(let i=0;i<3;i++){const a=i/3*PI*2;cr.add(B(Bx(.16,1.0,.16),m.trim,Math.cos(a)*.75,.45,Math.sin(a)*.75,Math.sin(a)*.25,0,-Math.cos(a)*.25),B(Co(.14,.3,4),m.trim,Math.cos(a)*.9,.05,Math.sin(a)*.9,0,0,0))}
 cr.add(B(Cy(1.05,.6,.7,8),m.ob,0,1.15,0),B(Tr(1.05,.07,4,16),m.trim,0,1.5,0,PI/2,0,0),B(Cy(.95,.95,.04,8),m.glow,0,1.42,0));for(let i=0;i<8;i++){const a=i/8*PI*2;cr.add(B(Bx(.05,.5,.05),m.trim,Math.cos(a)*.86,1.15,Math.sin(a)*.86,Math.sin(a)*.3,0,-Math.cos(a)*.3))}
 cr.add(HL({halos:[]},C3.jade,2.4,0,1.6,0,.4));
 const core=new THREE.Group();core.position.y=2.55;g.add(core);core.add(B(Oc(.36),m.glow),B(Oc(.18),bas(0xffffff)),halo(C3.jade,2.0,0,0,0,.5));R.core=core;
 /* broken seal shards and the reforged seal */
 R.shards=[];for(let i=0;i<7;i++){const s=new THREE.Group();s.add(B(Cy(.28,.28,.06,3,),i%2?m.marble:m.trim,0,0,0,PI/2,0,0),B(Bx(.04,.2,.07),m.glow,0,0,0));g.add(s);s.userData.i=i;R.shards.push(s)}
 const sl=new THREE.Group();sl.position.y=2.55;sl.add(B(Cy(.55,.55,.1,16),m.trim,0,0,0,PI/2,0,0),B(Tr(.5,.04,4,20),m.glow,0,0,.06),B(Bx(.4,.06,.04),m.glow,0,0,.07),B(Bx(.06,.4,.04),m.glow,0,0,.07));sl.scale.setScalar(.001);g.add(sl);R.seal=sl;
 /* anvil with a resting hammer */
 const av=new THREE.Group();av.position.set(1.9,.62,.9);av.rotation.y=-.6;g.add(av);av.add(B(Bx(.6,.15,.5),m.ob,0,.07,0),B(Bx(.32,.35,.3),m.ob,0,.32,0),B(Bx(.9,.22,.36),m.stone2,0,.6,0),B(Co(.18,.4,4),m.stone2,.6,.6,0,0,0,-PI/2),B(Bx(.92,.03,.38),m.trim,0,.72,0));
 av.add(B(Bx(.05,.05,.6),m.cloth,-.1,.8,.1,.2,.5,0),B(Bx(.12,.14,.24),m.trim,-.25,.82,.32,.2,.5,0));
 /* lectern with the pact codex */
 const lc=new THREE.Group();lc.position.set(-1.9,.62,.9);lc.rotation.y=.6;g.add(lc);lc.add(B(Bx(.5,.1,.5),m.ob,0,.05,0),B(Bx(.16,1.0,.16),m.trim,0,.55,0),B(Bx(.6,.06,.45),m.ob,0,1.08,0,-.35,0,0),B(Bx(.26,.03,.36),m.paper,.13,1.13,0,-.35,0,.1),B(Bx(.26,.03,.36),m.paper,-.13,1.13,0,-.35,0,-.1),B(Bx(.18,.012,.02),m.glow,.13,1.16,-.05,-.35,0,.1),halo(C3.jade,.7,0,1.3,0,.4));
 /* four corner posts with chains */
 for(let i=0;i<4;i++){const a=i/4*PI*2+PI/4,x=Math.cos(a)*2.35,z=Math.sin(a)*2.35;g.add(B(Bx(.2,1.5,.2),m.ob,x,1.35,z),B(Bx(.26,.08,.26),m.trim,x,2.1,z),B(Oc(.1),m.glow,x,2.28,z));const c=chain(4,.05,m.trim,x,2.0,z);g.add(c)}
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function crucibleFrame(R,t,k){for(const s of R.shards){const i=s.userData.i,a=t*.5+i/7*PI*2,r=1.3*(1-k)+.45*k;s.position.set(Math.cos(a)*r,2.55+Math.sin(t*1.4+i)*.25*(1-k),Math.sin(a)*r);s.rotation.set(t*(1-k)+i,a*(1-k)+(PI/2)*k,0);s.scale.setScalar(1-k*.85)}
 R.core.position.y=2.55+Math.sin(t*1.6)*.12;R.core.rotation.y=t*.8;R.core.scale.setScalar(1-k*.4);R.seal.scale.setScalar(Math.max(.001,k));R.seal.rotation.y=t*1.2}
/* ---- 11 · WITNESS CAIRN: stacked testimony stones, each face carving a different sign (eye, hand, scales, quill) — no face
   is the whole record. A lidded witness-eye hovers on top; paper ribbons of testimony hang from three standing stones. */
function mkCairn(m){const G=new THREE.Group(),R={root:new THREE.Group()};G.add(R.root);const g=R.root;
 g.add(B(Cy(1.8,2.0,.25,10),m.stone,0,.12,0),B(Cy(1.82,1.82,.04,10),m.trim,0,.26,0));
 for(let i=0;i<12;i++){const a=i/12*PI*2;g.add(B(Co(.05,.2+(i%3)*.08,4),m.hair,Math.cos(a)*1.55,.32,Math.sin(a)*1.55))}
 const st=[[1.5,.5,1.3,.0,.0],[1.25,.48,1.1,.1,.4],[1.05,.46,.95,-.08,-.3],[.85,.42,.8,.06,.7],[.62,.36,.6,-.05,.2]];let y=.28;R.sig=[];
 const sigils=[ (p)=>{const e=eyeGlyph(m.trim,m.glow,.8);p.add(e);return e},
  (p)=>{const h=new THREE.Group();h.add(B(Bx(.18,.2,.04),m.glow,0,-.04,0));for(let i=0;i<4;i++)h.add(B(Bx(.035,.14,.04),m.glow,-.06+i*.04,.13,0));h.add(B(Bx(.035,.1,.04),m.glow,.12,0,0,0,0,-.6));p.add(h);return h},
  (p)=>{const s=new THREE.Group();s.add(B(Bx(.03,.3,.04),m.trim,0,0,0),B(Bx(.32,.03,.04),m.trim,0,.13,0),B(Cy(.08,.05,.03,6),m.glow,.14,-.02,0),B(Cy(.08,.05,.03,6),m.glow,-.14,-.02,0));p.add(s);return s},
  (p)=>{const q=new THREE.Group();q.add(B(Bx(.05,.36,.03),m.glow,0,0,0,0,0,.5));for(let i=0;i<4;i++)q.add(B(Bx(.1,.03,.03),m.trim,-.03+i*.035,.08-i*.06,0,0,0,.9));p.add(q);return q}];
 st.forEach(([w,h,d,rz,ry],i)=>{const s=new THREE.Group();s.position.y=y+h/2;s.rotation.set(0,ry,rz);g.add(s);s.add(B(Bx(w,h,d),i%2?m.stone2:m.stone,0,0,0),B(Bx(w+.02,.035,d+.02),m.trim,0,h/2-.03,0));
  if(i<4){const sg=new THREE.Group();sg.position.set(0,0,d/2+.02);s.add(sg);R.sig.push(sigils[i](sg))}y+=h-.02});
 /* the witness eye on top: lids open on activation */
 const ey=new THREE.Group();ey.position.y=y+.75;g.add(ey);R.eye=ey;ey.add(B(Oc(.24),m.glow),halo(C3.jade,1.6,0,0,0,.45));const rg=new THREE.Mesh(Tr(.45,.035,4,24),m.trim);ey.add(rg);R.ring=rg;
 const lu=B(CyP(.3,.3,.5,10,0,PI),m.marble,0,0,0,0,0,PI/2),ld=B(CyP(.3,.3,.5,10,PI,PI),m.marble,0,0,0,0,0,PI/2);ey.add(lu,ld);R.lids=[lu,ld];
 /* three standing stones with paper ribbons of testimony */
 for(let i=0;i<3;i++){const a=i/3*PI*2+.5,x=Math.cos(a)*1.35,z=Math.sin(a)*1.35;const s=new THREE.Group();s.position.set(x,.26,z);s.rotation.y=-a;g.add(s);s.add(B(Bx(.22,.9,.2),m.stone2,0,.45,0,0,0,.06),B(Bx(.24,.04,.22),m.trim,0,.8,0));
  for(let j=0;j<3;j++){const r=new THREE.Group();r.position.set(0,.78,-.08+j*.08);s.add(r);r.add(B(Bx(.05,.32,.008),m.paper,0,-.16,0),B(Bx(.05,.015,.012),j===1?m.glow:m.trim,0,-.22,0));r.userData.anim=(o,t)=>{o.rotation.x=Math.sin(t*2.4+j+i)*.3+.2}}}
 G.userData.rig=R;R.m=m;outlineify(G);return G}
/* =====================================================================  ANIMATION CLIPS
   Humanoids: {d, loop, pose:(u,st)=>pose} for cycles, {d, rel, k:[[u,pose,ease]]} for actions (game CL format).
   Everything else: {d, loop, proc:(R,u,t)=>{}}.  fx = release effect previewed by the workshop. */
const S2=u=>Math.sin(u*PI*2);
const idleC=(a)=>({d:2.4,loop:1,pose:(u,st)=>({h:(st.h||0)-.012*(1+S2(u))*(a||1),cx:(st.cx||0)+.025*S2(u)*(a||1),Lz:(st.Lz||0)+.03*S2(u),Rz:(st.Rz||0)+.02*S2(u)})});
const walkC=(leg,arm,lean,heavy)=>({d:heavy?1.3:1.0,loop:1,pose:(u,st)=>{const s=S2(u),c=Math.cos(u*PI*2);return{rl:(st.rl||0)-s*leg,ll:(st.ll||0)+s*leg,rk:(st.rk||0)+Math.max(0,c)*leg*.9,lk:(st.lk||0)+Math.max(0,-c)*leg*.9,h:(st.h||0)-Math.abs(s)*.05*(heavy?1.6:1),cx:(st.cx||0)+lean,Lx:(st.Lx||0)+s*arm,by:s*.06,bz:heavy?s*.05:0}}});
const hitC={d:.45,rel:0,k:[[0,{}],[.22,{cx:-.28,hx:-.25,h:-.04,Rz:.35,Lz:.5},'o'],[1,{}]]};
const deathC={d:1.8,k:[[0,{}],[.25,{cx:-.2,hx:-.3,h:.02}],[.6,{h:-.32,rk:1.3,lk:1.1,rl:-.9,ll:-.7,cx:.5,Rx:-.2,Lx:-.2}],[1,{h:-.62,bx:1.35,rk:1.4,lk:1.2,rl:-.9,ll:-.7,cx:.3,Rx:-.1,Lx:-.1,hx:.3},'i']]};
const K=(d,rel,k,fx)=>({d,rel,k,fx});
const CL={
 husk:{idle:idleC(1.4),walk:Object.assign(walkC(.5,.15,.18,1),{d:1.4}),
  attack:K(.95,.55,[[0,{}],[.42,{Rx:-2.6,re:-.5,wx:.3,cx:-.12,h:.02}],[.58,{Rx:-.85,re:-.15,wx:.95,cx:.38,h:-.09,rk:.35,lk:.3},'o'],[1,{}]],{fx:'slash',col:0xff8a3a}),
  hit:hitC,death:deathC,
  'broken-vow':Object.assign(K(1.7,.5,[[0,{}],[.32,{cx:-.42,hx:-.45,Rx:-1.6,Lx:-1.6,Rz:.8,Lz:.8,re:-.2,le:-.2,h:.04}],[.5,{cx:-.5,hx:-.5,Rx:-1.9,Lx:-1.9,Rz:1.1,Lz:1.1},'o'],[.75,{cx:-.3}],[1,{}]],{fx:'burst',col:C3.jade,at:'chest'}),{proc:(R,u)=>{const k=Math.max(0,Math.sin(Math.min(1,u*1.4)*PI));R.seal.scale.setScalar(1+k*.8)}})},
 warden:{idle:idleC(.8),walk:walkC(.45,.12,.08,1),
  attack:K(1.05,.56,[[0,{}],[.44,{Rx:-2.85,re:-.6,wx:.2,cy:.25,cx:-.14,h:.03}],[.58,{Rx:-.75,re:-.1,wx:.75,cx:.38,cy:-.1,h:-.12,rk:.45,lk:.45},'o'],[1,{}]],{fx:'wave',col:0xffe6a0,r:2.2}),
  hit:Object.assign({},hitC,{k:[[0,{}],[.22,{cx:-.18,Lx:-1.1,le:-.4,h:-.04},'o'],[1,{}]]}),death:deathC,
  'absolute-verdict':K(1.7,.52,[[0,{}],[.34,{Lx:-1.55,le:-.25,h:.06,cx:-.12,Rx:-2.3,re:-.4}],[.52,{Lx:-.55,le:-.2,h:-.16,cx:.38,rk:.65,lk:.65,Rx:-2.6},'o'],[.75,{h:-.1}],[1,{}]],{fx:'wave',col:0xffc35a,r:3.6})},
 aequivar:{idle:idleC(1),walk:Object.assign(walkC(.42,.12,.06,1),{d:1.6}),
  attack:Object.assign(K(1.25,.56,[[0,{}],[.42,{Rx:-2.9,re:-.3,wx:.15,cx:-.18,cy:.2,h:.04,Lx:-1.2}],[.57,{Rx:-.8,re:-.05,wx:1.0,cx:.38,cy:-.15,h:-.12,rk:.45,lk:.4},'o'],[1,{}]],{fx:'wave',col:0xffb070,r:3}),{proc:(R,u)=>{R.wings.k=R.wings2.k=.15+.6*Math.sin(Math.min(1,u)*PI)}}),
  hit:hitC,
  death:Object.assign({d:2.6,k:[[0,{}],[.3,{cx:-.25,hx:-.35,h:.03,Rx:-1.2}],[.65,{h:-.34,rk:1.35,lk:.2,rl:-.95,ll:.4,cx:.32,Rx:-1.4,re:-.3,wx:1.1,Lx:-.9,le:-.6,hx:.35}],[1,{h:-.36,rk:1.4,lk:.2,rl:-1.0,ll:.42,cx:.42,Rx:-1.4,re:-.3,wx:1.1,Lx:-.7,le:-.4,hx:.55}]]},{proc:(R,u)=>{R.wings.k=R.wings2.k=Math.max(0,.15-u*.4);R.wheel.scale.setScalar(Math.max(.2,1-u*.8))}}),
  'concord-cleave':Object.assign(K(2.3,.6,[[0,{}],[.3,{Rx:-2.95,re:-.25,wx:.1,Lx:-2.5,le:-.35,h:.06,cx:-.2,hx:-.2}],[.48,{Rx:-2.95,by:-.7,h:.08}],[.6,{Rx:-1.0,re:-.1,wx:1.0,by:2.6,cx:.35,h:-.12,rk:.45,lk:.45},'o'],[.8,{by:6.283,Rx:-.9,cx:.2}],[1,{by:6.283}]],{fx:'nova',col:0xffb070,r:5}),{proc:(R,u)=>{R.wings.k=R.wings2.k=.15+.85*Math.sin(Math.min(1,u*1.2)*PI)}})},
 lexa:{idle:idleC(1),walk:walkC(.62,.3,.1),hit:hitC,death:deathC,
  'honest-offering':Object.assign(K(2.0,.4,[[0,{}],[.35,{Lx:-1.5,le:-.25,vx:-.35,hx:.22,cx:.1,Lz:0}],[.8,{Lx:-1.5,le:-.25,vx:-.35,hx:.28,cx:.12,Lz:0}],[1,{}]],{fx:'motes',col:0x5effc8,at:'tipL'}),{proc:(R,u)=>pagesK(R,1+1.2*Math.sin(u*PI))}),
  'quill-bolt':K(.46,.23/.46,[[0,{}],[.38,{Rx:-.95,re:-1.45,wx:.95,cy:.18}],[.5,{Rx:-1.4,re:-.3,wx:.25,cy:-.2},'o'],[1,{}]],{fx:'bolt',col:0x5effc8}),
  'seal-bolt':K(.48,.25/.48,[[0,{}],[.4,{Lx:-.95,le:-.7,vx:-.7,cy:-.25}],[.52,{Lx:-1.45,le:-.2,vx:-.2,cy:.22},'o'],[1,{}]],{fx:'bolt',col:0xe7924e,at:'tipL'}),
  'closed-clause':K(.65,.36/.65,[[0,{}],[.42,{Rx:-2.45,re:-.4,wx:.25,cx:-.12,h:.03}],[.56,{Rx:-1.2,re:-.2,cx:.18,h:-.05},'o'],[1,{}]],{fx:'bolt',col:0x5effc8,big:1}),
  'codex-guard':K(.65,.25,[[0,{}],[.3,{Lx:-1.45,le:-.55,vx:-.15,Lz:-.25,cy:-.22,h:-.03,rk:.2,lk:.2},'o'],[1,{Lx:-1.45,le:-.55,vx:-.15,Lz:-.25,cy:-.22,h:-.03,rk:.2,lk:.2}]],{fx:'ward',col:0xffc35a,r:.9,at:'tipL'}),
  'pact-step':K(.5,.1,[[0,{}],[.3,{h:-.14,cx:.4,rk:.75,lk:.65,rl:-.55,ll:.35,bz:.15}],[.7,{h:-.05,cx:.12}],[1,{}]],{fx:'dash',col:0x6a4ad0}),
  'binding-clause':K(.65,.32/.65,[[0,{}],[.34,{Rx:-1.05,Ry:.55,re:-.6,cy:.38}],[.5,{Rx:-1.25,Ry:-.55,re:-.4,cy:-.42},'o'],[1,{}]],{fx:'line',col:0x5effc8,r:5}),
  'promise-ward':Object.assign(K(.7,.28/.7,[[0,{}],[.4,{Lx:-2.65,le:-.3,vx:0,Lz:.1,hx:-.25},'o'],[1,{}]],{fx:'ward',col:0xffc35a,r:1.25}),{proc:(R,u)=>covers(R,.18+.9*Math.sin(u*PI))}),
  'restoration-matrix':K(.9,.4/.9,[[0,{}],[.34,{Rx:-.9,re:-1.65,h:.03}],[.45,{Rx:-.25,re:-.2,wx:.45,h:-.12,cx:.2,rk:.5,lk:.5},'o'],[1,{}]],{fx:'heal',col:0x5effc8,r:2.1}),
  'revised-path':K(.48,.1/.48,[[0,{}],[.22,{cx:.42,h:-.08,rl:-.6,ll:.5,rk:.4,lk:.3},'o'],[1,{}]],{fx:'dash',col:0x6a4ad0}),
  'pact-beacon':K(.85,.45/.85,[[0,{}],[.4,{Lx:-1.65,le:-.9,vx:-.2,cy:-.22}],[.53,{Lx:-.95,le:-.2,vx:.4,cy:.16},'o'],[1,{}]],{fx:'beacon',col:0x5effc8,r:1.8}),
  'grand-amendment':Object.assign(K(1.45,.78/1.45,[[0,{}],[.3,{Rx:-2.6,re:-.2,Lx:-2.6,le:-.2,vx:0,Rz:.35,Lz:.35,hx:-.3,h:.06}],[.5,{Rx:-2.75,Lx:-2.75,h:.1}],[.56,{Rx:-1.2,Lx:-1.2,re:-.4,le:-.4,cx:.25,h:-.1,rk:.45,lk:.45},'o'],[1,{}]],{fx:'nova',col:0xffc35a,r:3.5}),{proc:(R,u)=>{covers(R,.18+1.1*Math.sin(u*PI));pagesK(R,1+2.2*Math.sin(u*PI))}})},
 ethon:{idle:idleC(1),walk:walkC(.6,.28,.12),hit:hitC,death:deathC,
  'bear-witness':K(2.0,.4,[[0,{}],[.35,{Lx:-1.65,le:-1.25,vx:.35,hy:.18,hx:-.05,cy:-.1}],[.8,{Lx:-1.65,le:-1.25,vx:.35,hy:.22,hx:-.08,cy:-.1}],[1,{}]],{fx:'motes',col:0x7dffd6,at:'tipL'}),
  'outer-sweep':K(.5,.5,[[0,{}],[.34,{Rx:-1.2,Ry:.9,re:-.5,wx:1.05,cy:.6}],[.5,{Rx:-1.3,Ry:-.8,re:-.3,wx:1.2,cy:-.6},'o'],[1,{}]],{fx:'slash',col:0x7dffd6}),
  'returning-edge':K(.53,.27/.53,[[0,{}],[.34,{Rx:-1.3,Ry:-.8,re:-.3,cy:-.6,wx:1.2}],[.51,{Rx:-1.2,Ry:.9,re:-.5,cy:.6,wx:1.05},'o'],[1,{}]],{fx:'slash',col:0xd4a548}),
  'attested-finish':K(.7,.38/.7,[[0,{}],[.4,{Rx:-2.7,re:-.3,wx:.3,cx:-.15,Lx:-.5,h:.04}],[.55,{Rx:-1.1,re:-.1,wx:1.0,cx:.32,h:-.1,rk:.4,lk:.4},'o'],[1,{}]],{fx:'wave',col:0x7dffd6,r:2}),
  'sentinel-guard':K(.6,.25,[[0,{}],[.3,{Rx:-1.4,re:-.6,wx:1.45,wz:-1.2,Lx:-1.3,le:-.7,cy:-.1,h:-.04,rk:.2,lk:.2},'o'],[1,{Rx:-1.4,re:-.6,wx:1.45,wz:-1.2,Lx:-1.3,le:-.7,cy:-.1,h:-.04,rk:.2,lk:.2}]],{fx:'ward',col:0xd4a548,r:.9}),
  'bearing-dodge':K(.5,.1,[[0,{}],[.3,{h:-.15,bz:.35,cx:.3,rk:.65,lk:.65}],[1,{}]],{fx:'dash',col:0x7dffd6}),
  'attesting-thrust':K(.65,.32/.65,[[0,{}],[.36,{Rx:-1.0,re:-1.5,wx:1.4,cy:.3}],[.5,{Rx:-1.5,re:-.05,wx:1.55,cy:-.15,cx:.15},'o'],[1,{}]],{fx:'thrust',col:0xd4a548,r:3.5}),
  'witness-lantern':K(.8,.36/.8,[[0,{}],[.45,{Lx:-2.7,le:-.1,Lz:.15,hx:-.2},'o'],[1,{}]],{fx:'beacon',col:0x7dffd6,r:2.5,at:'tipL'}),
  countertestimony:K(.95,.12/.95,[[0,{}],[.12,{Rx:-1.3,re:-.6,wx:1.4,cy:.3,h:-.05},'o'],[.6,{Rx:-1.3,Ry:-.6,re:-.3,cy:-.4}],[1,{}]],{fx:'ring',col:0xd4a548,r:2}),
  'bearing-step':K(.55,.1/.55,[[0,{}],[.18,{cx:.38,h:-.08,rl:-.6,ll:.5,rk:.4,lk:.3},'o'],[1,{}]],{fx:'dash',col:0x7dffd6}),
  'unbroken-record':K(1.0,.48,[[0,{}],[.46,{Lx:-1.55,le:-.05,vx:0,cy:-.2},'o'],[.85,{Lx:-1.55,le:-.05,vx:0,cy:-.2}],[1,{}]],{fx:'cone',col:0xfff2c0,r:4,at:'tipL'}),
  'testament-unsworn':K(1.6,.9/1.6,[[0,{}],[.4,{Rx:-2.6,re:-.2,wx:.2,Lx:-2.6,le:-.2,h:.06,hx:-.3}],[.56,{Rx:-.9,re:-.2,wx:0,cx:.25,h:-.12,rk:.5,lk:.5,Lx:-2.3}],[1,{}]],{fx:'nova',col:0x7dffd6,r:3.6})},
 /* ---------- non-humanoid ---------- */
 cantor:{idle:{d:3,loop:1,proc:(R,u,t)=>cantorPose(R,t,0,0)},walk:{d:2,loop:1,proc:(R,u,t)=>cantorPose(R,t,.25,0)},
  attack:{d:1,rel:.55,fx:{fx:'bolt',col:0xd78bff},proc:(R,u,t)=>{const a=u<.45?u/.45:u<.6?1-(u-.45)/.15*1.6:Math.max(-.6,-.6+(u-.6)/.4*.6);cantorPose(R,t,0,0);R.shR.rotation.x=-.4-a*1.8;R.elR.rotation.x=-.6+a*.4}},
  hit:{d:.45,proc:(R,u,t)=>{cantorPose(R,t,0,0);const k=Math.sin(u*PI);R.chest.rotation.x=-.3*k;R.body.position.x=-.1*k}},
  death:{d:1.8,proc:(R,u,t)=>{cantorPose(R,t,0,0);R.body.position.y=1.05-u*.75;R.body.rotation.z=u*.5;R.masks.forEach((mk,i)=>{mk.position.y=.2+u*(.3+i*.2);mk.rotation.z=u*(i-1)*2})}},
  'echo-chorus':{d:2,rel:.45,fx:{fx:'ring',col:0xd78bff,r:2.4},proc:(R,u,t)=>{cantorPose(R,t,0,0);const k=Math.sin(u*PI);R.masks[1].position.x=.12+k*.35;R.masks[2].position.x=-.12-k*.35;R.masks[1].rotation.y=.5+k*.6;R.masks[2].rotation.y=-.5-k*.6;R.echo.forEach(e=>e.userData.k=1+k*1.5);R.shR.rotation.x=-.4-k*1.4;R.shL.rotation.x=-.3-k*1.6}}},
 moth:{idle:{d:2,loop:1,proc:(R,u,t)=>{mothFlap(R,t,5,.55,0);R.body.position.y=1.7+Math.sin(t*2.5)*.12;R.body.rotation.x=0}},
  flight:{d:1,loop:1,proc:(R,u,t)=>{mothFlap(R,t,11,.75,0);R.body.position.y=1.8+Math.sin(t*5)*.08;R.body.rotation.x=.35}},
  attack:{d:1,rel:.5,fx:{fx:'burst',col:C3.jade,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);mothFlap(R,t,9,.6+k*.3,0);R.body.position.y=1.7-k*.5;R.body.position.z=k*.8;R.body.rotation.x=k*.7}},
  hit:{d:.45,proc:(R,u,t)=>{mothFlap(R,t,14,.4,0);const k=Math.sin(u*PI);R.body.rotation.z=k*.5;R.body.position.x=-k*.2}},
  death:{d:2,proc:(R,u,t)=>{mothFlap(R,t*(1-u),6,.6*(1-u),0);R.body.position.y=Math.max(.35,1.7-u*u*1.6);R.body.rotation.set(u*.4,u*4,u*1.2)}},
  'testimony-flare':{d:1.8,rel:.4,fx:{fx:'nova',col:C3.jade,r:3},proc:(R,u,t)=>{const k=Math.sin(Math.min(1,u*1.3)*PI);mothFlap(R,t,4,.2*(1-k),k);R.body.position.y=1.7+k*.35;R.body.rotation.x=-k*.35;for(const h of R.wings)h.children[0].userData.eye.scale.setScalar(1+k*.5)}}},
 golem:{idle:{d:3,loop:1,proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1)}},
  walk:{d:1.6,loop:1,proc:(R,u,t)=>{golemPose(R,t,1,u);golemFrags(R,t,1)}},
  attack:{d:1.3,rel:.55,fx:{fx:'wave',col:C3.jade,r:2.8},proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1);const a=u<.45?u/.45:Math.max(0,1-(u-.45)/.15),k=u<.45?0:Math.min(1,(u-.45)/.12)*(1-Math.max(0,(u-.7)/.3));for(const s of['R','L']){R['sh'+s].rotation.x=-a*2.6+k*.2;R['el'+s].rotation.x=-a*.4}R.chest.rotation.x=.3-a*.25+k*.45;R.body.position.y=1.25-k*.18}},
  hit:{d:.5,proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1+Math.sin(u*PI)*.6);R.chest.rotation.x=.3-Math.sin(u*PI)*.25}},
  death:{d:2.2,proc:(R,u,t)=>{golemPose(R,t,0,0);golemFrags(R,t,1+u*1.5);R.body.position.y=1.25-u*.8;R.chest.rotation.x=.3+u*.8;R.head.position.y=.92-u*.6;R.heart.scale.setScalar(Math.max(.05,1-u))}},
  'mend-the-fracture':{d:2.6,rel:.6,fx:{fx:'heal',col:C3.jade,r:2.2},proc:(R,u,t)=>{golemPose(R,t,0,0);const k=Math.sin(u*PI);golemFrags(R,t,1-k);R.body.position.y=1.25-k*.3;R.chest.rotation.x=.3+k*.35;for(const s of['R','L']){R['sh'+s].rotation.x=-k*1.0;R['sh'+s].rotation.z=(s==='R'?-1:1)*k*.35;R['el'+s].rotation.x=-k*1.2}R.heart.scale.setScalar(1+k*.8)}}},
 gate:{idle:{d:4,loop:1,proc:(R,u,t)=>gateFrame(R,t,0)},activate:{d:3,rel:.4,fx:{fx:'pillar',col:C3.jade,r:1.8},proc:(R,u,t)=>gateFrame(R,t,Math.min(1,u*1.6))}},
 crucible:{idle:{d:4,loop:1,proc:(R,u,t)=>crucibleFrame(R,t,0)},activate:{d:3.2,rel:.55,fx:{fx:'pillar',col:C3.jade,r:1.2},proc:(R,u,t)=>crucibleFrame(R,t,Math.min(1,Math.max(0,(u-.1)/.5)))}},
 cairn:{idle:{d:4,loop:1,proc:(R,u,t)=>cairnFrame(R,t,0)},activate:{d:3,rel:.5,fx:{fx:'ring',col:C3.jade,r:2.2},proc:(R,u,t)=>cairnFrame(R,t,Math.min(1,u*1.5))}}};
function pagesK(R,k){for(const p of R.codex.userData.pages)p.userData.k=k}
function covers(R,a){const[L,Rr]=R.codex.userData.covers;L.rotation.z=a;Rr.rotation.z=-a}
function cantorPose(R,t,lean,_){R.body.position.y=1.05+Math.sin(t*1.6)*.07;R.body.position.x=0;R.body.rotation.set(lean,0,0);R.chest.rotation.set(-lean*.4,Math.sin(t*.7)*.08,0);R.head.rotation.set(0,Math.sin(t*.9)*.15,0);
 R.shR.rotation.set(-.45+Math.sin(t*1.3)*.05,0,.18);R.elR.rotation.x=-.7;R.handR.rotation.x=.55;R.shL.rotation.set(-.3,0,-.25+Math.sin(t*1.1)*.06);R.elL.rotation.x=-.9;R.masks[0].position.set(0,.18,.19);R.masks[1].position.set(.12,.2,.13);R.masks[2].position.set(-.12,.2,.13);
 R.masks[1].rotation.set(0,.5,0);R.masks[2].rotation.set(0,-.5,0);R.masks[0].rotation.set(0,0,0);R.echo.forEach(e=>e.userData.k=1);R.body.rotation.z=0}
function golemPose(R,t,walk,u){const s=walk?Math.sin(u*PI*2):0;R.body.position.set(0,1.25-(walk?Math.abs(s)*.08:Math.sin(t*1.2)*.02),0);R.body.rotation.set(0,walk?s*.06:0,walk?s*.05:0);R.chest.rotation.set(.3+Math.sin(t*1.2)*.02,0,0);R.head.position.y=.92;R.heart.scale.setScalar(1);
 R.legs[0].rotation.x=-s*.45;R.legs[1].rotation.x=s*.45;R.shR.rotation.set(s*.4,0,-.12);R.shL.rotation.set(-s*.4,0,.12);R.elR.rotation.x=-.35;R.elL.rotation.x=-.35}
function gateFrame(R,t,k){R.k=k;R.field.opacity=k*.32+(k>0?Math.sin(t*4)*.04*k:0);R.runesL.concat(R.runesR).forEach((r,i)=>{const on=k*8>(i%4)*2?1:.25;r.scale.setScalar(.6+on*.6)});
 R.motes.forEach((s,i)=>{const a=t*.6+i*.63,ph=(t*.25+i/10)%1;s.position.set(Math.cos(a)*1.4,1.2+ph*4.3,Math.sin(a)*.25);s.material.opacity=k*.7*Math.sin(ph*PI)})}
function cairnFrame(R,t,k){R.eye.position.y=R.eye.userData.y0??(R.eye.userData.y0=R.eye.position.y);R.eye.position.y=R.eye.userData.y0+Math.sin(t*1.4)*.08;R.ring.rotation.set(PI/2+Math.sin(t*.8)*.4,t*.9,0);R.ring.scale.setScalar(1+k*.5);
 const o=.15+k*.9;R.lids[0].rotation.set(0,0,PI/2+o*.6);R.lids[1].rotation.set(0,0,PI/2-o*.6);R.lids[0].position.y=o*.08;R.lids[1].position.y=-o*.08;
 R.sig.forEach((s,i)=>{const on=k*5>i+.5;s.scale.setScalar(on?1.15+Math.sin(t*4+i)*.05:.9)})}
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
/* =====================================================================  CATALOG  */
const A=[
 {id:'oathbound-husk',key:'husk',name:'Oathbound Husk',kind:'enemy',ch:1,role:'Melee interrupter',sig:'broken-vow',scale:1.15,build:mkHusk,pal:HUSK_PAL,st:HUSK_ST,hum:1,
  desc:'An oath-knight shell that still marches after the person inside stopped keeping the promise. Light leaks from the split helm and the hollow where the oath-seal used to sit. Breaking its chain lets jade light (repair) show through.',
  was:['Read as a generic grey robot: same gold picture-frame chest as every other enemy, no outline hulls, boxy limbs.','Nothing in the silhouette said “oath” or “broken”.'],
  now:['Built on the game humanoid rig with outline hulls, hunched predator stance.','Split great-helm with light behind the seam, a broken half-halo with floating pieces.','Hollow chest with the wax oath-seal hovering inside; oath-chain across the body; one pauldron torn off.','Sword snapped at the vow-mark, a red seal ribbon still tied to the guard; broken padlock on the off hand.'],
  reset:R=>R.seal.scale.setScalar(1)},
 {id:'mirror-cantor',key:'cantor',name:'Mirror Cantor',kind:'enemy',ch:2,role:'Ranged echo caster',sig:'echo-chorus',scale:1.2,build:mkCantor,pal:CANTOR_PAL,
  desc:'A hovering choir-priest whose three masks repeat an intention until it sounds like a finished deed. Clearing its echo masks leaves the one face that can admit uncertainty.',
  was:['A standing armoured figure with a halo hoop: nothing communicated “echo”, “mask” or “caster”.','Shared the same chest plate and legs as the Husk and Warden.'],
  now:['No legs: a robe that tapers to a point, so it floats like the game’s spectral casters.','Three masks on one face (the speaker and two turned-away echoes) plus two ghost masks orbiting.','A choir ruff of mirror blades behind the head; a tuning-fork staff holding a spinning mirror prism.','Ink-violet and lilac light: Book III uses violet for empty words, so the Cantor reads as deceptive at a glance.']},
 {id:'ledger-warden',key:'warden',name:'Ledger Warden',kind:'enemy',ch:3,role:'Shield tank / lane holder',sig:'absolute-verdict',scale:1.3,build:mkWarden,pal:WARDEN_PAL,st:WARDEN_ST,hum:1,
  desc:'A magistrate who mistakes equal rules for equal circumstances. Its tower shield is a closed ledger stamped with the scales; it swings a gavel-maul. Only the flank it refuses to consider is open.',
  was:['A floating paper slab detached from a dark box body; the “ledger” read as a door.','The shield hung far from the hand and blocked the model from most angles.'],
  now:['Wide, low, heavy humanoid (1.3× scale) with stepped pauldrons and a judicial robe.','The shield IS a ledger: leather covers, gilt corners, page-block edge with ruled lines, the scales on its face, held in the hand.','Gavel-maul with glowing striking faces, so its slam reads from across the arena.','Wig-roll helm, mortarboard crown and two quill plumes: “judge” at any distance.']},
 {id:'witness-moth',key:'moth',name:'Witness Moth',kind:'enemy',ch:4,role:'Flying mark / reveal creature',sig:'testimony-flare',scale:1,build:mkMoth,pal:MOTH_PAL,fly:1,
  desc:'A great moth that keeps what it saw. Each wing carries a staring witness-eye; its legs clutch a sealed testimony scroll. Its flare marks what a combatant actually did.',
  was:['A dark box with two feather fans copied from the Corinthian wings: a bird, not a moth.','The “six veils” and testimony idea were invisible.'],
  now:['Two pairs of true moth wings built as solid fans with veins and rims, flapping on hinges.','A jade witness-eye painted on every wing; the eyes swell during Testimony Flare.','Furred collar, segmented abdomen with a lamp, six eyes and feathered antennae.','Swallowtail streamers, testimony paper strips, and a sealed scroll held in its legs.']},
 {id:'contrition-golem',key:'golem',name:'Contrition Golem',kind:'enemy',ch:5,role:'Heavy bruiser / self-repair',sig:'mend-the-fracture',scale:1,build:mkGolem,pal:GOLEM_PAL,
  desc:'A broken statue held together by gold seams and a jade heart: kintsugi given weight. Fragments orbit its cracks; when it mends, they return and the seams flare. Interrupt the mend to expose the damage.',
  was:['A literal stack of grey cubes; the “repair” idea had no visual.','Its jade core sat inside the same picture-frame plate used on four other models.'],
  now:['Rough-hewn boulder anatomy (the game’s rough icosahedra) with a gorilla stance and boulder fists.','Kintsugi: gold seams run along every break; the jade heart shows through the main fracture.','Six fragments orbit the cracks and fly home during Mend the Fracture.','Moss and small jade shoots grow where the repair has held.']},
 {id:'aequivar',key:'aequivar',name:'Aequivar, the Concordant',kind:'boss',ch:7,role:'Giant paladin / great-axe demi-god',sig:'concord-cleave',scale:2.4,build:mkAequivar,pal:AEQ_PAL,st:AEQ_ST,hum:1,
  desc:'A giant chivalric paladin, a demi-god forged by the yin and yang of the Corinthians: Lucia’s heaven down his left side, Luxio’s hell down his right, joined at a yin-yang breast-sigil. He wears the Prime Corinth’s ivory, obsidian and gold. His great axe, Praxis, tests whether conviction survives the testimony of those it harms.',
  was:['The axe head covered his face from the front; the body was stubby and the wings were a tangle of loose feathers.','At 1× it read as another soldier. Nothing said demi-god, and there was no yin-yang anywhere.'],
  now:['2.4× giant on a heroic frame: broad split breastplate, small head, layered pauldrons (feathered light / horned dark).','The yin-yang made literal: a turning breast-sigil, the axe’s heart, a balance orb in his off hand.','Split great-helm: gold eye and ember eye, a plume on the light side, a Luxio horn on the dark, and a turning concord crown.','Four Corinthian wings (two feathered, two membrane), a split cape, and a burning sun-and-moon wheel on his back for arena-distance silhouette.','PRAXIS: a double-bitted great axe (gold crescent / infernal saw-bit) held clear of the head, cutting plane forward.'],
  reset:R=>{R.wings.k=R.wings2.k=.15;R.wheel.scale.setScalar(1)}},
 {id:'lexa-pactwright',key:'lexa',name:'Lexa Pactwright',kind:'character',ch:1,role:'Pactwright · support / artificer',sig:'honest-offering',scale:1,build:mkLexa,pal:LEXA_PAL,st:LEXA_ST,hum:1,kit:'lexa',
  desc:'A young copper-braided artificer who keeps promises by building them. Her tools, goggles and illuminated codex make responsibility visible as work. She offers concrete repair without demanding forgiveness.',
  was:['237 parts of clutter: she read as an elderly, pale figure in lavender with spectacles; the braid and the copper were lost.','Not on the game’s champion proportions, so she would not have matched the roster in the champion menu.'],
  now:['Built on the champion rig at Lucia’s proportions, so she stands in line with the roster.','One clear colour story: copper hair and fittings, teal work-plate, ivory coat, jade light.','Silhouette keys you can read at thumbnail size: long braid, goggles on the brow, quill behind the ear, coat tails, split apron.','The PACTQUILL, a staff shaped as a giant quill pen with a jade nib, and an open CODEX whose pages drift up while she casts.']},
 {id:'ethon-witness',key:'ethon',name:'Ethon, the Unsworn Witness',kind:'character',ch:2,role:'Witness Sentinel · polearm / lantern',sig:'bear-witness',scale:1,build:mkEthon,pal:ETHON_PAL,st:ETHON_ST,hum:1,kit:'ethon',
  desc:'A traveling sentinel who will not swear to anything they did not see. A long testimony glaive, a caged memory lantern, a jade travel cloak and sealed records give consequences a voice. Their future stays their own.',
  was:['Pale and busy: the jade cloak, the lantern and the glaive merged into one white silhouette.','The glaive head was a thin spike; the lantern sat on the hip.'],
  now:['Tall sentinel on the champion rig. The long jade cloak and the gold-ringed glaive give it a strong vertical read.','The witness-eye on the breastplate (Book III’s sigil) and a glowing scar over one eye.','The lantern now swings from the off hand, its jade flame lighting the face; a bell hangs under the glaive blade.','Feathered quill mantle, bandolier of sealed record cases and swept ash hair: one distinct idea per part.']},
 {id:'concordance-gate',key:'gate',name:'Concordance Gate',kind:'arena',ch:3,role:'Arena entrance / threshold',sig:'activate',scale:1,build:mkGate,pal:ARENA_PAL,
  desc:'A divided threshold: a marble pillar and an obsidian pillar that only become an arch where they meet. The yin-yang keystone turns; on activation a jade field fills the doorway.',
  was:['Two unconnected slabs with a floating diamond: it did not read as a gate.'],
  now:['Stepped dais, fluted marble pillar with feather capital, cracked obsidian pillar with horn capital.','A true arch: gold half and ember half meeting at a turning yin-yang keystone.','Pillar runes light in sequence; a jade threshold field and motes fill the arch on activation.']},
 {id:'lexipact-crucible',key:'crucible',name:'Lexipact Crucible',kind:'arena',ch:5,role:'Arena repair / crafting station',sig:'activate',scale:1,build:mkCrucible,pal:ARENA_PAL,
  desc:'The repair forge. Broken seal-shards orbit a jade core above a three-legged crucible; on activation they are reforged into one specific, achievable seal.',
  was:['A dark disc on blocks with a jade gem: the “forge” and “repair” were missing.'],
  now:['Hex dais with jade inlays, a three-legged crucible of molten jade and a floating core.','Seven broken seal-shards that converge and become a new seal when activated.','An anvil and hammer, a lectern with the pact codex, and chained corner posts make it read as a workshop.']},
 {id:'witness-cairn',key:'cairn',name:'Witness Cairn',kind:'arena',ch:4,role:'Arena testimony / memory marker',sig:'activate',scale:1,build:mkCairn,pal:ARENA_PAL,
  desc:'Stacked testimony stones, each face carved with a different sign (eye, hand, scales, quill). No face is the whole record. A lidded witness-eye hovers on top.',
  was:['A plain stack of grey cubes with two floating panels.'],
  now:['Tilted cairn stones banded in gold, each carrying a different glowing sign that lights in turn.','A lidded witness-eye with a turning ring that opens on activation.','Standing stones hung with paper ribbons of testimony, on a mossy round base.']}];
/* =====================================================================  CHAPTERS I–II · clips, catalog, and the chapter data the game reads  */
Object.assign(CL,{
 vowling:{idle:{d:2,loop:1,proc:(R,u,t)=>{vowFlap(R,t,9,.5);R.body.position.y=1.35+Math.sin(t*3)*.08;R.body.rotation.set(0,0,Math.sin(t*1.5)*.15)}},
  attack:{d:.8,rel:.5,fx:{fx:'burst',col:0xff8a3a,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);vowFlap(R,t,16,.6);R.body.position.set(0,1.35-k*.5,k*1.2);R.body.rotation.set(k*.8,0,0)}},
  hit:{d:.4,proc:(R,u,t)=>{vowFlap(R,t,20,.4);R.body.rotation.z=Math.sin(u*PI)*.8}},
  death:{d:1.4,proc:(R,u,t)=>{vowFlap(R,t*(1-u),8,.5*(1-u));R.body.position.y=Math.max(.2,1.35-u*u*1.3);R.body.rotation.set(u*2,u*3,0)}}},
 apprentice:{idle:idleC(1),walk:walkC(.55,.25,.1),
  attack:K(.9,.55,[[0,{}],[.3,{h:-.12,rk:.7,lk:.7,cx:.25,Rx:-2.4,re:-.5}],[.45,{h:.25,Rx:-2.7,cx:-.1}],[.6,{h:-.1,Rx:-.8,re:-.1,wx:.9,cx:.4,rk:.4,lk:.4},'o'],[1,{}]],{fx:'wave',col:0xff8a3a,r:1.6}),hit:hitC,death:deathC},
 murmur:{idle:{d:3,loop:1,proc:(R,u,t)=>{R.body.position.y=1.5+Math.sin(t*2)*.1;R.body.rotation.set(0,Math.sin(t*.8)*.3,Math.sin(t*1.2)*.1);murmurFrame(R,t,1)}},
  attack:{d:.9,rel:.5,fx:{fx:'bolt',col:0xd78bff,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);R.body.position.set(0,1.5+k*.2,k*.4);R.body.rotation.x=-k*.4;murmurFrame(R,t,1+k)}},
  hit:{d:.4,proc:(R,u,t)=>{R.body.rotation.z=Math.sin(u*PI)*.6;murmurFrame(R,t,2)}},
  death:{d:1.6,proc:(R,u,t)=>{R.body.position.y=1.5-u*1.2;R.body.rotation.set(u*1.5,u*4,0);murmurFrame(R,t,1-u)}}},
 barker:{idle:idleC(1),walk:walkC(.5,.2,.06),
  attack:K(.85,.5,[[0,{}],[.38,{Rx:-1.3,Ry:.8,re:-.4,wx:1.0,cy:.5}],[.52,{Rx:-1.4,Ry:-.7,re:-.2,wx:1.1,cy:-.55},'o'],[1,{}]],{fx:'slash',col:0xd78bff}),
  hit:Object.assign({},hitC,{k:[[0,{}],[.22,{cx:-.18,Lx:-1.2,le:-.3,h:-.04},'o'],[1,{}]]}),death:deathC,
  'polish':K(1.4,.4,[[0,{}],[.35,{Lx:-1.5,le:-.2,vx:0,Lz:-.3,cy:-.3,hx:-.1}],[.8,{Lx:-1.5,le:-.2,Lz:-.3,cy:-.3}],[1,{}]],{fx:'ward',col:0xd78bff,r:1.1,at:'tipL'})},
 promissor:{idle:idleC(.8),walk:Object.assign(walkC(.42,.12,.06,1),{d:1.6}),
  attack:K(1.3,.56,[[0,{}],[.42,{Rx:-2.95,re:-.35,wx:.1,cx:-.18,h:.04,Lx:-1.0}],[.57,{Rx:-.8,re:-.05,wx:.9,cx:.4,h:-.12,rk:.45,lk:.4},'o'],[1,{}]],{fx:'wave',col:0xff8a3a,r:3}),hit:hitC,death:deathC,
  'open-the-door':K(2.2,.55,[[0,{}],[.35,{cx:-.4,hx:-.3,Rx:-.6,Lx:-.6,Rz:1.1,Lz:1.1,re:-.2,le:-.2,h:.05}],[.55,{cx:-.48,Rz:1.3,Lz:1.3},'o'],[.85,{cx:-.3}],[1,{}]],{fx:'nova',col:C3.jade,r:4.5,at:'chest'})},
 polyphon:{idle:{d:3,loop:1,proc:(R,u,t)=>cantorPose(R,t,0,0)},walk:{d:2,loop:1,proc:(R,u,t)=>cantorPose(R,t,.25,0)},
  attack:{d:1.1,rel:.55,fx:{fx:'bolt',col:0xd78bff,big:1},proc:(R,u,t)=>{const a=u<.45?u/.45:u<.6?1-(u-.45)/.15*1.6:Math.max(-.6,-.6+(u-.6)/.4*.6);cantorPose(R,t,0,0);R.shR.rotation.x=-.4-a*1.8;R.elR.rotation.x=-.6+a*.4}},
  hit:CL.cantor.hit,death:CL.cantor.death,
  'grand-chorus':{d:2.4,rel:.5,fx:{fx:'nova',col:0xd78bff,r:5},proc:(R,u,t)=>{cantorPose(R,t,0,0);const k=Math.sin(u*PI);R.crown.forEach((c,i)=>{c.position.z=k*(.2+Math.abs(3-i)*.05);c.scale.setScalar(1+k*.4)});R.echo.forEach(e=>e.userData.k=1+k*2.5);R.shR.rotation.x=-.4-k*1.6;R.shL.rotation.x=-.3-k*1.7;R.body.position.y=1.05+k*.3}}},
 chapter1:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}},chapter2:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}}});
function dioIdle(R,u,t){for(const c of R.cast){const cl=CL[c.it.key]&&CL[c.it.key].idle;if(!cl)continue;if(c.r&&c.r.o&&cl.pose){const st=Object.assign(NCK.PZ(),c.it.st||{});NCK.poseApply(c.r,Object.assign({},st,cl.pose((t/cl.d+c.o.position.x*.1)%1,st)))}else if(cl.proc)cl.proc(c.r,(t/cl.d)%1,t+c.o.position.x)}}
for(const[id]of PROPS)CL['p_'+id]={idle:{d:4,loop:1,proc:()=>{}}};
/* ---------- catalog entries ---------- */
A.push(
 {id:'chapter-1',key:'chapter1',name:'Chapter I · The Unkept Door',kind:'chapter',ch:1,role:'Chapter preview · The Commons Atelier',scale:1,build:m=>{_pmOver=m;try{return diorama(1)}finally{_pmOver=null}},pal:PROP_PAL,
  desc:'The whole cast and dressing of Chapter I in one place: Promissor, the Absent Maker, standing in front of the Unkept Door, with Oathbound Husks, Idle Apprentices and Vowlings, and Lexa at the threshold.',notes:['Warm marble and copper with jade lamps: the workshop that was built around a promise.','Every prop is in the game’s prop factory with collision, so the chapter rooms are dressed from it.']},
 {id:'chapter-2',key:'chapter2',name:'Chapter II · The Echo Market',kind:'chapter',ch:2,role:'Chapter preview · The Market of Echoes',scale:1,build:m=>{_pmOver=m;try{return diorama(2)}finally{_pmOver=null}},pal:PROP_PAL,
  desc:'Chapter II’s night market: Polyphon, the Grand Cantor, under the Echo Bell, with Mirror Cantors, Gilded Barkers and Murmurs, and Ethon and Lexa at the gate.',notes:['Ink violet, lilac light and gold: Book III’s colour for empty words.','The market sells mirrors and masks; the only honest light in it is Ethon’s jade lantern.']},
 {id:'vowling',key:'vowling',name:'Vowling',kind:'enemy',ch:1,role:'Flying skirmisher',sig:'attack',scale:1,build:mkVowling,pal:VOWLING_PAL,fly:1,
  desc:'A little broken promise: a wax seal with one ember eye, paper wings and a snapped ribbon. They swarm the Commons and dart at anyone who comes near the door.',notes:['Reads at a glance as “a seal with wings”: the same wax-seal red as the Husk’s oath-seal.','Small flyer for wave filler, like the game’s Ember Imps.']},
 {id:'idle-apprentice',key:'apprentice',name:'Idle Apprentice',kind:'enemy',ch:1,role:'Leaping bruiser',sig:'attack',scale:.95,build:mkApprentice,pal:APPR_PAL,st:APPR_ST,hum:1,
  desc:'An apprentice shell still holding the hammer it was handed, waiting for instructions that never came. It leaps in with the hammer when you get close.',notes:['A lighter cousin of the Oathbound Husk: open helm with an empty face, work apron, rolled plans on its back.','Leaping attacker (the game’s jumper type), so Chapter I mixes leapers with the Husks’ heavy swings.']},
 {id:'murmur',key:'murmur',name:'Murmur',kind:'enemy',ch:2,role:'Flying skirmisher',sig:'attack',scale:1.3,build:mkMurmur,pal:MURMUR_PAL,fly:1,
  desc:'A whisper with a face: an ivory mask trailing ink ribbons, its echo a beat behind it. Murmurs circle you and dart in to repeat whatever they heard last.',notes:['A small piece of the Cantor’s design language: one mask, one ghost echo.']},
 {id:'gilded-barker',key:'barker',name:'Gilded Barker',kind:'enemy',ch:2,role:'Shield duelist',sig:'polish',scale:1.05,build:mkBarker,pal:BARKER_PAL,st:BARKER_ST,hum:1,
  desc:'A market crier who sells the best version of you. Its round mirror shield turns blows from the front; its cane hides a blade.',notes:['Mirror shield blocks from the front like the Halo Warden: flank it.','Tall hat, frock coat of paper notices, monocle mask: readable as “merchant” at any distance.']},
 {id:'promissor',key:'promissor',name:'Promissor, the Absent Maker',kind:'boss',ch:1,role:'Chapter I boss',sig:'open-the-door',scale:2.1,build:mkPromissor,pal:PROM_PAL,st:PROM_ST,hum:1,
  desc:'The promise itself, grown huge and hollow. Its chest is the workshop door that never opened, with jade light at the keyhole. Its head is an empty lantern-cage whose flame has burned low. It swings a great forge hammer and carries the Commons’ ring of keys, never used.',notes:['Shares the Oathbound Husk’s language (hollow, oath-seals, copper) at boss scale, so the chapter reads as one idea.','Boss moves: hammer slams, a charge, falling tools, and Open the Door, which calls Husks and Apprentices out of the dark doorway.']},
 {id:'polyphon',key:'polyphon',name:'Polyphon, the Grand Cantor',kind:'boss',ch:2,role:'Chapter II boss',sig:'grand-chorus',scale:2.0,build:mkPolyphon,pal:POLY_PAL,fly:1,
  desc:'The Echo Market’s choirmaster: a giant Cantor crowned with seven masks, organ pipes on its back, mirror-shard wings and a great tuning-fork staff. Everything it sings is repeated until it sounds true.',notes:['A Mirror Cantor at boss scale, so the boss is clearly the source of the chapter’s enemies.','Boss moves: volleys of echo bolts, blinking between mirrors, a rain of falling notes, and the Grand Chorus that calls Murmurs.']});
for(const[id,n,d,ch,dress]of PROPS)A.push({id:'prop-'+id,key:'p_'+id,name:n,kind:'arena',ch,role:(ch===1?'Chapter I':'Chapter II')+' arena dressing',scale:1,build:m=>{_pmOver=m;try{const g=PR[id]();const R={root:g};g.userData.rig=R;outlineify(g);return g}finally{_pmOver=null}},pal:PROP_PAL,desc:d,notes:[(ch===1?'The Commons Atelier':'The Market of Echoes')+' set: registered in the game’s prop factory with collision, and placed by the chapter’s room dressing.']});
/* ---------- the chapters themselves (the game turns these into rooms; the workshop shows them as a script) ---------- */
const B3CH=[
 {id:'ch15',n:15,num:1,tier:7,book:3,title:'The Unkept Door',place:'The Commons Atelier',icon:'⌂',accent:'#e7924e',theme:'atelier',mood:'dusk',ground:'stone',boss:'promissor',bossHp:3600,rec:14,len:'Long',
  pool:['oathhusk','apprentice','vowling','bulwark','hatchling','imp'],seed:151,wall:'dwall2',paint:1,paintC:3,
  blurb:'A workshop was raised around a promise. The door was painted, the benches set, the lamps hung. The maker never came.',
  intro:'When Corinth wrote its line across the blank sky, the realms settled, and a new page of the Codex turned. Its title was a word nobody had read before: Ethopraxia. Its first picture is a workshop. Years ago, someone promised the people of the Commons a place to build together, and they raised the Atelier around that promise. They painted the door, set out the benches and hung the lamps. The maker never came. The promise is still standing there, hollow, and it has learned to walk. A young artificer named Lexa waits outside the door. She made promises here too.',
  outro:'Promissor’s hammer falls still, and the great door in its chest swings open onto nothing. There is no maker inside, only the dust of a promise nobody kept. Lexa steps through and sets one small tool on the first bench. "I told them I would fix the whole Commons by spring," she says. "I didn’t. I can fix this hinge today." It is not much. It is the first thing in the Atelier that is actually finished.',
  npc:[['lexa',-8,-4,'Lexa Pactwright','Pactwright of the Commons','You came. Good. Not everyone does, around here. The door has been shut for years, and the things that waited for the maker have started waiting for us instead. Help me get inside? I’ll explain on the way. Probably too much.'],
       ['brigid',9,-6,'Brigid','Artificer','Brigid runs a thumb along a cold workbench. "Good tools, never used. Somebody planned this place with love and then left it to rust."'],
       ['rennick',2,-9,'Rennick Stant','The Bridge-Mender','A broad man with an anchor on a chain is already fixing the gate hinge. "I’m not here to be thanked. The bridge was broken, so I’m mending it. Mind the loose boards."']],
  rooms:[
   {t:'arena',name:'the Waiting Yard',dress:'atelier',g:[['oathhusk',2],['vowling',3],['apprentice',1],['bulwark',1]],say:['lexa','They are not angry, they are just still here. The maker’s ledger is in the Tool Loft to the east. If we can read what was promised, maybe we can work out what is owed.']},
   {t:'arena',name:'the Hall of Half-Built Things',dress:'atelier',g:[['apprentice',3],['oathhusk',2],['vowling',2],['hatchling',2]],alt:{side:'E',title:'Tool Loft',relic:'the Maker’s Ledger',altar:'Open the Maker’s Ledger',hard:1,say:['lexa','Every page is a promise: a roof by autumn, a school by winter, a bridge in the spring. None of it was ever started. Some of these are in my handwriting.']},chest:2},
   {t:'rift',name:'the Unswept Floor',dress:'atelier',n:3,g:[['vowling',3],['oathhusk',1],['apprentice',2],['imp',2]],say:['brigid','The rifts are sealed. Listen: something huge is walking behind that door. It sounds like a hammer that never got to strike.']},
   {t:'arena',name:'the Door Court',dress:'atelier',g:[['oathhusk',3],['apprentice',2],['vowling',3],['bulwark',1],['hatchling',2]],hz:'spikes',chest:1},
   {t:'boss',kind:'promissor',tag:'promissor',dress:'atelier',say:['lexa','Promissor. The promise itself, grown huge and hollow. It is not evil. It is just empty. Don’t let it pull you into the doorway!']}],
  hub:['lexa','Lexa Pactwright','Pactwright of the Commons','Book III of the Codex has opened: Ethopraxia. There is a workshop in the Commons with a door that never opened. I would like to open it. Honestly this time.']},
 {id:'ch16',n:16,num:2,tier:7,book:3,title:'The Echo Market',place:'The Market of Echoes',icon:'◈',accent:'#b48bff',theme:'echo',mood:'night',ground:'stone',boss:'polyphon',bossHp:3800,rec:15,len:'Long',
  pool:['cantor','barker','murmur','oathhusk','stalker','chorister','seraphling'],seed:161,wall:'dwall2',paint:1,paintC:0,
  blurb:'A night market where nothing is sold but stories about yourself. The louder an account is sung, the truer the market believes it.',
  intro:'Past the Commons lies a night market where nothing is sold but stories about yourself. The Mirror Cantors trade polished accounts of deeds never done, and the louder an account is sung, the truer the market believes it. Lexa wants to buy back her good name there. A traveller with a lantern stands at the gate and will not let her pass with a story they know is not true. Their name is Ethon. They were in the Commons when the door stayed shut.',
  outro:'Polyphon’s masks fall away one by one until only a plain face is left, and it has nothing to sing. In the quiet, Ethon lifts the lantern and tells what actually happened in the Commons: the waiting, the cold benches, the people who stopped coming. Lexa listens without interrupting. When it is over she does not ask to be forgiven. "Then I’ll start with what I owe," she says. Ethon nods once. "Start. I’ll decide later what I think of it." Far beyond the market, a great set of scales is turning.',
  npc:[['ethon',-8,-4,'Ethon','The Unsworn Witness','I was in the Commons the winter the door stayed shut. I won’t swear to anything I didn’t see, and I won’t sing anything I can’t stand behind. In there, everyone sings. Walk with me and keep your eyes open.'],
       ['lexa',9,-6,'Lexa Pactwright','Pactwright of the Commons','Lexa will not quite meet Ethon’s eyes. "They say you can buy a better story here. I want to see what mine sounds like. Then I want to see what it actually was."'],
       ['velis',2,-9,'Velis Parrhen','The Open Voice','A herald with a bell on a pole grins at the noise of the market. "Everyone here is singing. Nobody is saying anything. Let me ring once and you will hear the difference."']],
  rooms:[
   {t:'arena',name:'the Lantern Row',dress:'echo',g:[['murmur',3],['cantor',2],['barker',1],['stalker',2]],say:['ethon','Hear that? Every one of them is singing about a deed. Not one of them has done it. The quiet stall to the west keeps the accounts nobody wanted to buy.']},
   {t:'arena',name:'the Hall of Mirrors',dress:'echo',g:[['barker',2],['cantor',2],['murmur',2],['seraphling',2]],alt:{side:'W',title:'Quiet Stall',relic:'the Unpolished Account',altar:'Read the Unpolished Account',hard:1,say:['ethon','No music, no mirrors. Just what happened, written down by someone who was cold that winter. Lexa, you should read it.']},chest:2},
   {t:'rift',name:'the Chorus Pits',dress:'echo',n:4,g:[['cantor',2],['murmur',3],['oathhusk',1],['chorister',1]],say:['lexa','I read it. It was worse than the song and better than I feared. Polyphon is on the auction stage. It will sing my story back to me. Let it try.']},
   {t:'arena',name:'the Auction Stage',dress:'echo',g:[['barker',2],['cantor',2],['murmur',3],['stalker',2],['seraphling',2]],chest:1},
   {t:'boss',kind:'polyphon',tag:'polyphon',dress:'echo',say:['ethon','Polyphon, the Grand Cantor. Seven masks, one voice, no witness. Break the chorus and it has nothing left to repeat!']}],
  hub:['ethon','Ethon','The Unsworn Witness','I don’t trust promises. I trust what I saw. Come and see the Echo Market with me, and then tell me what you saw.']}];
/* =====================================================================  CHAPTER III · THE IDENTICAL RULE · the five new champions in the catalog  */
for(const a of A){if(['aequivar','ledger-warden','witness-moth','contrition-golem','concordance-gate','witness-cairn','lexipact-crucible'].includes(a.id))a.ch=3}
{const aq=A.find(a=>a.id==='aequivar');aq.role='Chapter III boss · giant paladin demi-god';aq.sig='concord-cleave'}
const CH_POSE={sig:K(1.6,.45,[[0,{}],[.35,{Rx:-2.4,re:-.4,Lx:-1.2,le:-.6,hx:-.2,h:.03}],[.8,{Rx:-2.4,re:-.4,Lx:-1.2,le:-.6,hx:-.2,h:.03}],[1,{}]],{fx:'motes',col:0xffffff,at:'tip'})};
const champCL=(fx)=>({idle:idleC(1),walk:walkC(.6,.28,.1),hit:hitC,death:deathC,signature:Object.assign({},CH_POSE.sig,{fx:{fx:'motes',col:fx,at:'tip'}})});
Object.assign(CL,{velis:champCL(0x7fd8ff),rennick:champCL(0xffb347),mirelle:champCL(0x6fffe0),aequa:champCL(0x9dff6a),kael:champCL(0xffd27a),chapter3:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}}});
CL.mirelle.swap=K(.5,.4,[[0,{}],[.35,{Rx:-1.6,re:-.3,Lx:-1.6,le:-.3,Rz:.6,Lz:.6,h:.04}],[1,{}]],{fx:'burst',col:0x6fffe0,at:'tip'});
CL.mirelle.swap.proc=(R,u)=>setForm(R,u<.4?'glaive':'twin');CL.mirelle.signature.proc=(R,u)=>setForm(R,'glaive');
const champ=(id,key,ch,build,pal,st,desc,notes)=>({id,key,name:B3K[key].name+', '+B3K[key].title,kind:'character',ch,role:B3K[key].role,sig:'signature',scale:1,build,pal,st,hum:1,kit3:key,desc,notes});
A.push(
 champ('velis-parrhen','velis',2,mkVelis,VELIS_PAL,VELIS_ST,'A herald who says the true thing loudly, and makes it safe for others to say it too. Velis rings a bronze war-bell on a pole: shouts that stun, peals that shake the ground, and lines of sound that echo.',['Silhouette keys: the bell-hammer, a crested open-face helm, a single cape and a big left pauldron.','Sky blue and brass, so the sound waves read as part of the outfit.','Parrhecura (frank speech kept safe) becomes a bruiser who protects allies by being the loudest target.']),
 champ('rennick-stant','rennick',1,mkRennick,RENNICK_PAL,RENNICK_ST,'An old dock-hand turned bridge-mender who fixes what is broken without asking to be thanked. He throws an anchor on a chain to haul foes in, raises plank walls and lays down bridges of light.',['Broad, bearded, in iron-teal plate, with planks lashed to his back and rope coils at his chest.','The anchor and chain is a weapon nobody else in the roster uses: hooks, pulls and spins.','Reparastantia (repair without a promise of reconciliation) becomes a tank whose damage taken becomes healing.']),
 champ('mirelle-thresh','mirelle',3,mkMirelle,MIRELLE_PAL,MIRELLE_ST,'A duelist who walks between roles and keeps her word in both. Her glaive splits into two sabers; every swap between forms carries her momentum into the next strike.',['Half of her outfit is the old role (cloak over one shoulder), half the new; a mask is pushed to the side of her head.','The glaive’s two blades are the twin sabers: the form swap is shown, not just told.','Ethotransia (carrying a commitment across a change of role) becomes a form-swap duelist.']),
 champ('aequa-lis','aequa',3,mkAequa,AEQUA_PAL,AEQUA_ST,'A gardener of the scales who grows things evenly so no one’s share feeds another’s. She sows seed beds that grow stronger the longer they live, tends groves that heal, and harvests everything at once.',['Broad gardener’s hat ringed with leaves, a long split robe with leaf hems, a scale emblem on her chest.','A sickle-scythe in one hand and a seed censer swinging from the other.','Aequicrescence (growing evenly) becomes a zone mage whose fields grow over time.']),
 champ('kael-enduran','kael',3,mkKael,KAEL_PAL,KAEL_ST,'The Long Watch: a marksman who throws javelins from an atlatl and knows how long he can hold a line. He plants stakes, vaults away, recalls every javelin in a sweep and holds the Last Watch.',['Scarf hood with a trailing sash, a quiver of javelins across his back, an atlatl with a javelin nocked.','Sand and deep red with ember-gold light.','Enduracura (endurance with limits) becomes a marksman rewarded for standing his ground.']),
 {id:'chapter-3',key:'chapter3',name:'Chapter III · The Identical Rule',kind:'chapter',ch:3,role:'Chapter preview · The Court of Equal Measure',scale:1,build:m=>{_pmOver=m;try{return diorama(3)}finally{_pmOver=null}},pal:PROP_PAL,
  desc:'Aequivar, the Concordant, before the Concordance Gate, with Ledger Wardens, a Contrition Golem, a Witness Moth and an Oathbound Husk. Ethon, Lexa, Aequa, Mirelle and Kael stand at the threshold.',notes:['The court is built from the arena package: the Concordance Gate is the boss doorway, the Witness Cairn and Lexipact Crucible are the side rooms.','New dressing: the Grand Scales and the Ledger stacks.']});
for(const[id,n,d,ch]of PROPS.filter(p=>p[3]===3))A.push({id:'prop-'+id,key:'p_'+id,name:n,kind:'arena',ch,role:'Chapter III arena dressing',scale:1,build:m=>{_pmOver=m;try{const g=PR[id]();const R={root:g};g.userData.rig=R;outlineify(g);return g}finally{_pmOver=null}},pal:PROP_PAL,desc:d,notes:['The Court of Equal Measure set.']});
for(const[id]of PROPS)if(!CL['p_'+id])CL['p_'+id]={idle:{d:4,loop:1,proc:()=>{}}};
B3CH.push({id:'ch17',n:17,num:3,tier:7,book:3,title:'The Identical Rule',place:'The Court of Equal Measure',icon:'⚖',accent:'#ffc35a',theme:'concord',mood:'dawn',ground:'stone',boss:'aequivar',bossHp:5200,rec:16,len:'Very long',
  pool:['ledgerwarden','witnessmoth','contrition','oathhusk','cantor','halowarden','paragon','sniper'],seed:171,wall:'dwall2',paint:1,paintC:1,
  blurb:'Ledger Wardens give every person the same verdict, whatever they can carry. At the top of the court, something perfectly balanced is waiting.',
  intro:'Beyond the market rises the Court of Equal Measure, where the Ledger Wardens give every person the same verdict, whatever they can carry. The old and the young, the rested and the exhausted, the ones who promised and the ones who waited: one rule, one sentence, one weight. It was built in honour of the Corinthians, who were forged from the meeting of light and fire, and it is ruled by the purest thing their meeting ever made: Aequivar, the Concordant, a demi-god of perfect balance. Ethon has come to give testimony. Lexa has come to be judged. Neither of them expects the court to listen.',
  outro:'Praxis falls from Aequivar’s hands and lands across the Grand Scales, and for the first time in an age the scales tip. Aequivar does not rise. "I gave every soul the same weight," he says, "and I called it justice." Ethon steps forward with the lantern and tells him about the Commons: who waited, who could not, who had nothing left to wait with. The demi-god listens. When Ethon is done, Aequivar lifts the axe and sets it down unfinished, half gold and half ember. "Then I must learn to weigh again," he says, and the Concordance Gate opens onto a garden that should not grow in stone.',
  npc:[['ethon',-9,-4,'Ethon','The Unsworn Witness','Every door in this court is the same size. They say that’s fair. Tell that to the ones who had to crawl to reach the handle. I came to testify. Walk with me.'],
       ['aequa',9,-5,'Aequa Lis','The Even Hand','A gardener in a broad hat kneels by a crack in the marble where a seedling is growing. "Equal is not the same as even. Even means everyone gets what they need to grow. Come; I will show you what the Wardens keep cutting down."'],
       ['mirelle',-3,-9,'Mirelle Thresh','The Threshold Walker','Mirelle spins her glaive and it comes apart into two sabers. "I was a Warden once. I swore the same oath they did. I’m keeping the part of it that was worth keeping."'],
       ['kael',4,-10,'Kael Enduran','The Long Watch','Kael leans on a javelin and watches the gate. "I have stood here a long time. Long enough to know I can’t hold it alone, and long enough to know you can’t either."']],
  rooms:[
   {t:'arena',name:'the Hall of Identical Doors',dress:'concord',g:[['ledgerwarden',2],['oathhusk',2],['witnessmoth',2],['halowarden',1]],say:['ethon','Their shields are ledgers. Their sentences are already written. Hit them from the side, they only ever look straight ahead. The Witness Garden is east: there’s testimony there they never read.']},
   {t:'arena',name:'the Ledger Stacks',dress:'concord',g:[['ledgerwarden',2],['cantor',2],['witnessmoth',2],['sniper',1]],alt:{side:'E',title:'Witness Garden',relic:'the Uncounted Testimony',altar:'Lay the testimony on the Witness Cairn',hard:1,say:['aequa','Every stone here is a voice the court refused to weigh. Lay it down. The cairn will remember even if the court will not.']},chest:2},
   {t:'rift',name:'the Weighing Floor',dress:'concord',n:4,g:[['contrition',1],['witnessmoth',2],['cantor',1],['oathhusk',2]],say:['mirelle','That golem was a Warden once. When it breaks it mends itself and tries again. Hit it while it kneels, that’s when the cracks are open.']},
   {t:'arena',name:'the Concordance Gate',dress:'concord',g:[['ledgerwarden',3],['contrition',1],['paragon',1],['witnessmoth',2],['sniper',1]],alt:{side:'W',title:'Repair Forge',relic:'the Broken Seal',altar:'Reforge the seal at the Lexipact Crucible',hard:1,say:['lexa','The seal was mine: the promise I broke in the Commons. I can’t un-break it. I can reforge it smaller, into something I’ll actually keep.']},chest:1},
   {t:'boss',kind:'aequivar',tag:'aequivar',dress:'concord',say:['ethon','Aequivar, the Concordant. Light down one side, fire down the other, and not one witness. He is not cruel. He is certain. Make him listen!']}],
  hub:['aequa','Aequa Lis','The Even Hand','The Court of Equal Measure is waiting past the market. Equal is not the same as even. Come and see what grows when somebody finally weighs the difference.']});
/* =====================================================================  BOOK III · CHAPTER IV · THE WITNESS GARDEN  (Parrhecura · voice under pressure)
   A night garden grown through the stone of the court. Hedge-green and moss, moon silver, jade testimony light, and the grey-violet
   veils of the Hush: everything here has been told to be quiet. */
/* ---------- HUSHWARDEN: a veiled usher of silence. Stitched porcelain mask, a lantern wrapped shut with cloth. Plants domes of Hush. */
/* a hanging cloth panel (cape/train), pivot at the top edge */
function veil(m,w,h,y,z,mat){const g=new THREE.Group();g.position.set(0,y,z);g.add(B(Bx(w,h,.04),mat||m.cloth,0,-h/2,0),B(Bx(w,.06,.06),m.trim,0,-h,0));return g}
const HUSH_PAL={armor:0xd9d4e6,trim:0x9fc8ff,cloth:0x5c5878,glow:0xb9b4ff,hair:0x3a3650,skin:0x1a1828,paper:0xf1e8d0,ghost:0xb9b4ff};
function mkHushwarden(m){const R=humanoid(m,{tw:.46,th:.54,hs:.34,hw:.18,sw:.3,ul:.3,fl:.29,by0:.8,noFace:1,am:m.cloth,fm:m.cloth,gm:m.armor,brc:m.trim,lm:m.cloth,sm:m.cloth,bm:m.hair,btr:m.trim,tm:m.cloth,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* layered veils fall from the shoulders to the floor */
 for(let i=0;i<3;i++){const s=1+i*.08;body.add(B(Co(.34*s,1.0-i*.12,8,1),i%2?m.hair:m.cloth,0,-.38-i*.04,0,0,i*.3,0))}
 chest.add(B(Bx(.5,.08,.44),m.trim,0,.5,0),B(Bx(.12,.4,.03),m.paper,0,.28,.21));for(let i=0;i<4;i++)chest.add(B(Bx(.1,.012,.034),m.hair,0,.4-i*.07,.226,0,0,(i%2?.3:-.3)));
 /* the hood and the stitched mask: a mouth sewn shut with silver thread */
 head.add(B(Sp(.27,8),m.cloth,0,.24,-.04),B(Co(.24,.3,8),m.cloth,0,.48,-.08,-.3,0,0),B(Bx(.24,.3,.05),m.armor,0,.18,.15),B(Bx(.06,.02,.02),m.glow,.06,.24,.18),B(Bx(.06,.02,.02),m.glow,-.06,.24,.18));
 for(let i=0;i<5;i++)head.add(B(Bx(.012,.06,.02),m.trim,-.06+i*.03,.08,.18));head.add(B(Bx(.15,.01,.02),m.trim,0,.08,.182));
 /* a long veil-train down the back */
 const tr=veil(m,.5,1.25,.48,-.21,m.hair);chest.add(tr);tr.userData.anim=(o,t)=>{o.rotation.x=.08+Math.sin(t*1.3)*.05};
 /* the hush lantern: a cage wrapped shut, violet light leaking through */
 const ln=new THREE.Group();ln.position.set(0,-.12,.04);R.handL.add(ln);ln.add(B(Cy(.02,.02,.3,6),m.trim,0,.1,0),B(Cy(.13,.15,.04,6),m.trim,0,-.08,0),B(Cy(.15,.13,.04,6),m.trim,0,-.38,0));
 for(let i=0;i<5;i++)ln.add(B(Cy(.15,.15,.05,8),i%2?m.cloth:m.paper,0,-.13-i*.05,0,0,i*.4,0));ln.add(B(Oc(.06),m.glow,0,-.23,0),HL(m,0xb9b4ff,.7,0,-.23,0,.45));ln.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.7)*.1};
 /* a long silver usher's rod */
 const rd=new THREE.Group();rd.position.y=-.06;rd.add(B(Cy(.025,.025,1.5,6),m.trim,0,0,.45,PI/2,0,0),B(Sp(.06,6),m.armor,0,0,1.22),B(Tr(.08,.015,4,10),m.trim,0,0,1.22,0,PI/2,0),B(Bx(.18,.02,.02),m.glow,0,0,1.33));R.handR.add(rd);R.weapon=rd;R.tip=addTip(rd,1.3);
 return cmFinish(R,m,G)}
const HUSH_ST={Rx:-.35,re:-.6,Rz:.1,wx:.3,Lx:-.7,le:-.9,Lz:-.05,rk:.06,lk:.06,hx:.12,h:-.02};
/* ---------- BRIAR SENTINEL: a root-mound that guards the garden by burrowing. Thorn crown, one lantern eye, root tendrils. */
const BRIAR_PAL={armor:0x3f6b3a,trim:0xc9b27a,cloth:0x2a3a24,glow:C3.jade,hair:0x1d2a1a,skin:0x141626,paper:0xf1e8d0,stone:0x4a4a52};
function mkBriar(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=.55;root.add(body);R.body=body;
 body.add(B(roughIco(.75,5,0),m.cloth,0,0,0),B(roughIco(.55,9,0),m.armor,.15,.35,.05),B(roughIco(.4,13,0),m.hair,-.25,.3,-.1));body.children[0].scale.set(1.1,.7,1);
 /* thorn crown */
 for(let i=0;i<9;i++){const a=i/9*PI*2;body.add(B(Co(.06,.42+(i%3)*.12,4),i%2?m.trim:m.hair,Math.cos(a)*.42,.62,Math.sin(a)*.42,Math.sin(a)*.5,0,-Math.cos(a)*.5))}
 /* the lantern eye, set in bark, with testimony papers caught in the thorns */
 const head=new THREE.Group();head.position.set(0,.48,.52);body.add(head);R.head=head;head.add(B(Bx(.34,.24,.12),m.hair,0,0,0),B(Oc(.1),m.glow,0,0,.07),HL(m,C3.jade,.9,0,0,.12,.5));
 for(const[x,y,z,a]of[[.4,.4,.3,.3],[-.45,.35,.2,-.4],[.1,.7,-.3,.1]])body.add(B(Bx(.16,.2,.01),m.paper,x,y,z,0,a,a*.5));
 /* root tendrils, which are its "arms" */
 R.roots=[];for(let i=0;i<6;i++){const a=i/6*PI*2+.3,t=new THREE.Group();t.position.set(Math.cos(a)*.6,-.25,Math.sin(a)*.6);t.rotation.y=-a;body.add(t);let p=t;for(let j=0;j<3;j++){const s=new THREE.Group();s.position.x=j?.3:0;p.add(s);s.add(B(Bx(.32,.09-j*.02,.09-j*.02),j===2?m.armor:m.cloth,.16,0,0));s.rotation.z=-.25;p=s}R.roots.push(t)}
 R.shL=R.roots[1];R.shR=R.roots[4];
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function briarWrithe(R,t,k){R.roots.forEach((r,i)=>{let c=r,j=0;while(c){c.rotation.z=-.25+Math.sin(t*2+i+j)*.2*k;c=c.children.find(q=>q.isGroup);j++}})}
/* ---------- QUIETLING: a little stitched mouth on thread legs. It clings to whoever speaks and makes them small. */
const QUIET_PAL={armor:0xf1e8d0,trim:0x9fc8ff,cloth:0x5c5878,glow:0xb9b4ff,hair:0x3a3650,skin:0x1a1828};
function mkQuietling(m){const G=new THREE.Group(),R={},root=new THREE.Group();G.add(root);R.root=root;const body=new THREE.Group();body.position.y=.55;root.add(body);R.body=body;
 body.add(B(Sp(.28,8),m.armor,0,0,0),B(Bx(.36,.03,.06),m.hair,0,-.02,.26));body.children[0].scale.set(1,.8,1.1);
 for(let i=0;i<6;i++)body.add(B(Bx(.014,.1,.02),m.trim,-.15+i*.06,-.02,.28));
 const head=new THREE.Group();head.position.set(0,.14,.18);body.add(head);R.head=head;head.add(B(Bx(.07,.02,.02),m.glow,.07,0,.05),B(Bx(.07,.02,.02),m.glow,-.07,0,.05));
 R.legs=[];for(let i=0;i<6;i++){const s=i<3?-1:1,k=i%3,l=new THREE.Group();l.position.set(s*.2,-.05,-.12+k*.14);body.add(l);l.add(B(Bx(.32,.025,.025),m.cloth,s*.16,.08,0,0,0,s*-.5),B(Bx(.025,.36,.025),m.cloth,s*.32,-.12,0,0,0,s*.25));l.userData.s=s;l.userData.k=k;R.legs.push(l)}
 body.add(HL(m,0xb9b4ff,.4,0,0,.2,.3));R.shL=R.legs[0];R.shR=R.legs[3];
 G.userData.rig=R;R.m=m;outlineify(G);return G}
function quietScuttle(R,t,sp){for(const l of R.legs){const ph=l.userData.k*2.1+(l.userData.s>0?PI:0);l.rotation.z=Math.sin(t*sp+ph)*.3;l.rotation.y=Math.cos(t*sp+ph)*.25}}
/* ---------- SILENTIA, THE HUSH REGENT (boss · ch IV): the garden's queen, who was silenced first and now silences everyone. A gown of
   layered veils, a hedge crown hung with paper lanterns, a stitched mask, and the Mute Bell sceptre, its clapper bound in cloth. */
const SIL_PAL={armor:0xe6e0ee,trim:0x9fc8ff,cloth:0x4a4666,glow:0xb9b4ff,hair:0x1d3a2a,skin:0x1a1828,paper:0xf1e8d0,ghost:0xb9b4ff,jade:C3.jade};
function mkSilentia(m){const R=humanoid(m,{tw:.6,th:.6,hs:.36,hw:.22,sw:.4,ul:.34,fl:.32,by0:.9,noFace:1,am:m.cloth,fm:m.armor,gm:m.armor,brc:m.trim,lm:m.cloth,sm:m.cloth,bm:m.hair,btr:m.trim,tm:m.armor,belt:m.trim}),{chest,head,body}=R,G=new THREE.Group();
 /* the gown: four layers of veil, the outer one hedge-green with leaf hems */
 const gw=new THREE.Group();body.add(gw);for(let i=0;i<4;i++){const s=1+i*.12;gw.add(B(Co(.45*s,1.2-i*.1,10,1),[m.armor,m.cloth,m.hair,m.cloth][i],0,-.45-i*.03,0,0,i*.2,0))}
 for(let i=0;i<10;i++){const a=i/10*PI*2;gw.add(B(Bx(.14,.06,.2),m.hair,Math.cos(a)*.78,-1.02,Math.sin(a)*.78,0,-a,0))}gw.userData.anim=(o,t)=>{o.rotation.y=Math.sin(t*.7)*.06};R.gown=gw;
 /* bodice of pale porcelain with silver stitches; high collar of folded paper */
 chest.add(B(Bx(.62,.08,.44),m.trim,0,.62,0),B(Bx(.4,.16,.05),m.trim,0,.3,.21));for(let i=0;i<6;i++)chest.add(B(Bx(.05,.18,.03),m.paper,Math.cos(i/5*PI)*.28,.72,-.02+Math.sin(i/5*PI)*.2,0,i/5*PI-PI/2,0));
 /* face: the stitched mask, two violet eyes, a crown of hedge with hanging lanterns */
 head.add(B(Bx(.32,.36,.32),m.armor,0,.2,0),B(Bx(.07,.025,.02),m.glow,.07,.26,.17),B(Bx(.07,.025,.02),m.glow,-.07,.26,.17));for(let i=0;i<7;i++)head.add(B(Bx(.012,.07,.02),m.trim,-.09+i*.03,.1,.165));
 const cr=new THREE.Group();cr.position.y=.42;head.add(cr);for(let i=0;i<10;i++){const a=i/10*PI*2;cr.add(B(roughIco(.1,i+3,0),m.hair,Math.cos(a)*.24,(i%2)*.08,Math.sin(a)*.24));if(i%3===0){const c=chain(2,.02,m.trim,Math.cos(a)*.3,-.02,Math.sin(a)*.3);c.add(B(Cy(.05,.05,.1,6),m.paper,0,-.12,0),HL(m,0xffe6a0,.3,0,-.12,0,.5));cr.add(c)}}
 cr.add(B(Co(.04,.3,4),m.jade,0,.2,0),HL(m,C3.jade,.6,0,.32,0,.4));
 /* a train of hedge vines behind her */
 const tr=new THREE.Group();tr.position.set(0,-.2,-.3);body.add(tr);for(let i=0;i<5;i++)tr.add(B(roughIco(.18,20+i,0),m.hair,(i%2?.12:-.12),-.8+i*.05,-.25-i*.22));
 /* the Mute Bell sceptre */
 const sc=new THREE.Group();sc.position.y=-.08;sc.add(B(Cy(.035,.035,2.1,6),m.trim,0,0,.7,PI/2,0,0),B(Oc(.08),m.armor,0,0,-.35));const bl=new THREE.Group();bl.position.z=1.85;sc.add(bl);
 bl.add(B(Cy(.16,.36,.5,10,1),m.armor,0,0,0,PI/2,0,0),B(Tr(.36,.03,4,16),m.trim,0,0,.25),B(Sp(.12,6),m.cloth,0,0,.22));for(let i=0;i<4;i++)bl.add(B(Bx(.4,.03,.05),m.cloth,0,0,-.1+i*.1,0,0,i*.7));bl.add(HL(m,0xb9b4ff,1.2,0,0,0,.4));
 R.handR.add(sc);R.weapon=sc;R.tip=addTip(sc,1.9);
 /* a lantern of testimony she holds closed in her left hand */
 const ln=new THREE.Group();ln.position.set(0,-.15,.04);R.handL.add(ln);ln.add(B(Cy(.12,.14,.3,6),m.paper,0,0,0),B(Cy(.15,.15,.03,6),m.trim,0,.16,0),B(Cy(.15,.15,.03,6),m.trim,0,-.16,0),B(Oc(.06),m.jade,0,0,0),HL(m,C3.jade,.8,0,0,0,.35));
 return cmFinish(R,m,G)}
const SIL_ST={Rx:-.3,re:-.6,Rz:.15,wx:.2,Lx:-.6,le:-.9,Lz:.1,rk:0,lk:0,hx:.08,h:0};
/* ---------- Chapter IV props (garden) ---------- */
Object.assign(PR,{
 hedgewall(){const m=PM(),g=new THREE.Group(),hm=std(0x1d3a2a,{roughness:.9}),hm2=std(0x2f5a33,{roughness:.9});g.add(B(Bx(3.6,.3,1.1),m.stone2,0,.15,0));for(let i=0;i<6;i++)g.add(B(roughIco(.7,i+40,0),i%2?hm:hm2,-1.4+i*.56,.95+(i%2)*.2,0));
  for(let i=0;i<5;i++)g.add(B(roughIco(.55,i+60,0),i%2?hm2:hm,-1.2+i*.6,1.7,(i%2?.1:-.1)));for(const[x,y]of[[-.9,1.3],[.4,1.9],[1.2,1.1]])g.add(B(Bx(.2,.26,.01),m.paper,x,y,.62,0,0,(x*.3)));return g},
 testimonytree(){const m=PM(),g=new THREE.Group();g.add(B(Cy(.7,.9,.3,8),m.stone2,0,.15,0),B(Cy(.22,.36,3,7),m.hair,0,1.6,0));const lf=std(0x2f5a33,{roughness:.8});
  for(const[a,y,l]of[[.4,2.6,1.4],[2.4,2.9,1.2],[4.2,2.5,1.3],[1.4,3.3,1.0],[3.3,3.4,1.0]]){const br=new THREE.Group();br.position.y=y;br.rotation.y=a;g.add(br);br.add(B(Cy(.06,.12,l,5),m.hair,l*.45,.2,0,0,0,-1.1),B(roughIco(.5,Math.round(a*10),0),lf,l*.85,.55,0));
   for(let i=0;i<3;i++){const c=chain(2,.02,m.trim,l*.5+i*.18,.25,(i-1)*.2);c.add(i%2?B(Bx(.14,.2,.01),m.paper,0,-.15,0):B(Cy(.06,.06,.12,6),m.paper,0,-.15,0));if(!(i%2))c.add(halo(C3.jade,.5,0,-.15,0,.5));br.add(c);c.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*1.4+i+a)*.12}}}
  g.add(B(roughIco(1.1,77,0),lf,0,3.8,0));lightAt(g,C3.jade,1.8,8,0,2.6,0);return g},
 mutebell(){const m=PM(),g=new THREE.Group();for(const x of[-.8,.8])g.add(B(Bx(.16,2.8,.16),m.hair,x,1.4,0));g.add(B(Bx(1.9,.16,.24),m.hair,0,2.85,0),B(Bx(2,.04,.28),m.trim,0,2.95,0));
  const b=new THREE.Group();b.position.y=2.7;g.add(b);b.add(B(Cy(.25,.5,.75,10,1),m.armor,0,-.45,0),B(Tr(.5,.04,4,16),m.trim,0,-.82,0,PI/2,0,0));for(let i=0;i<5;i++)b.add(B(Cy(.5-i*.04,.52-i*.04,.06,10),i%2?std(0x5c5878,{roughness:.9}):m.paper,0,-.3-i*.1,0));
  b.add(halo(0xb9b4ff,1.2,0,-.6,0,.35));b.userData.anim=(o,t)=>{o.rotation.z=Math.sin(t*.7)*.04};return g},
 gardenarch(){const m=PM(),g=new THREE.Group(),hm=std(0x2f5a33,{roughness:.9});for(const x of[-1.5,1.5])g.add(B(Bx(.4,3.2,.4),m.marble,x,1.6,0),B(Bx(.5,.12,.5),m.trim,x,.1,0));
  for(let i=0;i<9;i++){const a=i/8*PI;g.add(B(Bx(.42,.4,.42),m.marble,-Math.cos(a)*1.5,3.2+Math.sin(a)*1.1,0,0,0,a-PI/2))}for(let i=0;i<8;i++){const a=i/7*PI;g.add(B(roughIco(.35,i+90,0),hm,-Math.cos(a)*1.55,3.3+Math.sin(a)*1.2,.2))}
  const l=chain(3,.03,m.trim,0,4.1,.1);l.add(B(Cy(.12,.12,.24,6),m.paper,0,-.3,0),halo(C3.jade,.9,0,-.3,0,.5));g.add(l);return g}});
PROPS.push(['hedgewall','Hedge wall','A garden wall of dark hedge on a stone kerb, with testimony slips caught in the leaves.',4,'garden'],['testimonytree','Testimony tree','An old tree hung with paper slips and jade lanterns: every one a thing someone was afraid to say aloud.',4,'garden'],
 ['mutebell','The Mute Bell','A great bell bound in layers of cloth so it can never ring.',4,'garden'],['gardenarch','Garden arch','A marble arch overgrown with hedge, a single jade lantern hanging at its crown.',4,'garden']);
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
/* =====================================================================  CHAPTERS IV–VII · clips, catalog entries, dioramas and the chapter data the game reads  */
const hq=K(.9,.5,[[0,{}],[.35,{Rx:-2.2,re:-.5,cx:-.1}],[.5,{Rx:-.6,re:-.1,wx:.8,cx:.3},'o'],[1,{}]],{fx:'slash',col:0xffffff});
const cast=(col,fx)=>K(1.1,.55,[[0,{}],[.4,{Lx:-1.6,le:-.3,Rx:-1.2,re:-.5,hx:-.15,h:.03}],[.6,{Lx:-2.1,le:-.1,Rx:-1.6,re:-.3,hx:-.25},'o'],[1,{}]],{fx:fx||'nova',col,r:2.2,at:'tipL'});
Object.assign(CL,{
 hush:{idle:idleC(.7),walk:walkC(.35,.15,.06),attack:hq,hit:hitC,death:deathC,'hush-dome':cast(0xb9b4ff,'ward')},
 briar:{idle:{d:3,loop:1,proc:(R,u,t)=>{briarWrithe(R,t,1);R.body.scale.y=1+Math.sin(t*1.5)*.03}},
  attack:{d:1.2,rel:.6,fx:{fx:'wave',col:C3.jade,r:2},proc:(R,u,t)=>{const k=Math.sin(u*PI);R.body.position.y=.55-k*.9;briarWrithe(R,t*2,1+k)}},
  burrow:{d:1.6,rel:.75,fx:{fx:'nova',col:C3.jade,r:2.4},proc:(R,u,t)=>{const k=u<.5?u/.5:1-(u-.5)/.5;R.body.position.y=.55-k*1.3;briarWrithe(R,t*3,1+k)}},
  hit:{d:.4,proc:(R,u,t)=>{R.body.rotation.z=Math.sin(u*PI)*.2;briarWrithe(R,t,2)}},death:{d:1.6,proc:(R,u,t)=>{R.body.position.y=.55-u*1.1;R.body.rotation.x=u*.4;briarWrithe(R,t,1-u)}}},
 quietling:{idle:{d:1,loop:1,proc:(R,u,t)=>quietScuttle(R,t,6)},walk:{d:.5,loop:1,proc:(R,u,t)=>quietScuttle(R,t,16)},
  attack:{d:.7,rel:.45,fx:{fx:'burst',col:0xb9b4ff,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);R.body.position.set(0,.55+k*.9,k*1.1);quietScuttle(R,t,20)}},
  hit:{d:.35,proc:(R,u,t)=>{R.body.rotation.z=Math.sin(u*PI)*.6}},death:{d:1.2,proc:(R,u,t)=>{R.body.rotation.z=u*PI;R.body.position.y=.55-u*.3}}},
 silentia:{idle:idleC(.6),walk:Object.assign(walkC(.25,.1,.04,1),{d:1.8}),attack:K(1.3,.55,[[0,{}],[.4,{Rx:-2.8,re:-.3,cx:-.15,h:.03}],[.56,{Rx:-.7,wx:.9,cx:.35,h:-.08},'o'],[1,{}]],{fx:'wave',col:0xb9b4ff,r:3}),hit:hitC,death:deathC,
  'the-hush':K(2.4,.5,[[0,{}],[.35,{Rx:-2.9,Lx:-2.9,re:-.2,le:-.2,hx:-.3,h:.05}],[.55,{Rx:-2.9,Lx:-2.9,hx:-.35},'o'],[1,{}]],{fx:'nova',col:0xb9b4ff,r:5,at:'chest'})},
 shardling:{idle:{d:1,loop:1,proc:(R,u,t)=>shardHop(R,t,4)},walk:{d:.5,loop:1,proc:(R,u,t)=>shardHop(R,t,14)},
  attack:{d:.7,rel:.45,fx:{fx:'burst',col:0xff8a3a,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);R.body.position.set(0,.55+k*.6,k*.9);R.body.rotation.x=k*.6}},
  hit:{d:.35,proc:(R,u,t)=>{R.body.rotation.z=Math.sin(u*PI)*.5}},death:{d:1,proc:(R,u,t)=>{R.body.scale.setScalar(Math.max(.05,1-u));R.body.rotation.y=u*6}}},
 oathsmith:{idle:idleC(1),walk:walkC(.5,.22,.08,1),attack:K(1.0,.55,[[0,{}],[.38,{Rx:-2.8,re:-.3,cx:-.2,h:.02}],[.52,{Rx:-.6,wx:1,cx:.4,h:-.1,rk:.4,lk:.4},'o'],[1,{}]],{fx:'wave',col:0xff8a3a,r:1.8}),hit:hitC,death:deathC,
  'set-anvil':K(1.4,.6,[[0,{}],[.4,{cx:.5,h:-.25,rk:1,lk:1,Rx:-1.2,Lx:-1.2}],[.6,{cx:.6,h:-.3,rk:1.1,lk:1.1,Rx:-.5,Lx:-.5},'o'],[1,{}]],{fx:'burst',col:C3.jade,at:'tipL'})},
 vowanvil:{idle:{d:3,loop:1,proc:()=>{}},attack:{d:.6,rel:.4,fx:{fx:'bolt',col:C3.jade,at:'head'},proc:(R,u)=>{R.head.scale.setScalar(1+Math.sin(u*PI)*.5)}}},
 gilder:{idle:{d:2,loop:1,proc:(R,u,t)=>{R.body.position.y=1.6+Math.sin(t*2)*.12;R.body.rotation.z=Math.sin(t*1.3)*.1}},
  attack:{d:1.2,rel:.5,fx:{fx:'ward',col:0xfff0a0,r:1.4,at:'head'},proc:(R,u,t)=>{const k=Math.sin(u*PI);R.body.rotation.x=-k*.6;R.shL.rotation.y=k;R.shR.rotation.y=-k}},
  hit:{d:.35,proc:(R,u)=>{R.body.rotation.z=Math.sin(u*PI)*.6}},death:{d:1.4,proc:(R,u)=>{R.body.position.y=1.6-u*1.4;R.body.rotation.set(u*1.2,u*3,0)}}},
 magnifex:{idle:idleC(.8),walk:Object.assign(walkC(.42,.12,.06,1),{d:1.7}),attack:K(1.5,.56,[[0,{}],[.45,{Rx:-2.95,re:-.35,cx:-.2,h:.04,Lx:-1}],[.6,{Rx:-.8,wx:.9,cx:.45,h:-.14,rk:.5,lk:.45},'o'],[1,{}]],{fx:'wave',col:0xffc35a,r:3.4}),hit:hitC,death:deathC,
  'grand-gesture':K(2.4,.55,[[0,{}],[.4,{Rx:-3,Lx:-2.4,re:-.2,le:-.3,cx:-.3,hx:-.3,h:.06}],[.58,{Rx:-.6,Lx:-.4,cx:.5,h:-.16,rk:.6,lk:.6},'o'],[1,{}]],{fx:'nova',col:0xffc35a,r:5,at:'chest'}),
  'unplated':{d:3,loop:1,proc:(R,u,t)=>{magPlates(R,false);NCK.poseApply(R,Object.assign(NCK.PZ(),MAG_ST,{h:-.1+Math.sin(t*2)*.02,cx:.2}))}}},
 indulgent:{idle:idleC(.8),walk:walkC(.35,.15,.05),attack:K(1.0,.55,[[0,{}],[.4,{Lx:-2.6,le:-.4,cy:.4,h:.02}],[.55,{Lx:-.8,le:-.1,cy:-.3},'o'],[1,{}]],{fx:'bolt',col:0xffc35a,at:'tipL'}),hit:hitC,death:deathC},
 absolver:{idle:idleC(.7),walk:walkC(.4,.18,.05),attack:K(1.1,.55,[[0,{}],[.4,{Rx:-2.9,re:-.3,cx:-.15}],[.55,{Rx:-.4,wx:.9,cx:.35,h:-.08},'o'],[1,{}]],{fx:'wave',col:0xff6a8a,r:2}),hit:hitC,death:deathC,
  absolve:K(1.6,.55,[[0,{}],[.4,{Rx:-2.6,re:-.4,hx:-.25}],[.6,{Rx:-.3,cx:.4,h:-.1,rk:.5,lk:.5},'o'],[1,{}]],{fx:'nova',col:0xff6a8a,r:2.4,at:'tip'})},
 penitent:{idle:idleC(1.2),walk:walkC(.55,.25,.15),attack:{d:1.4,rel:.5,fx:{fx:'slash',col:0xff6a8a},proc:(R,u,t)=>{const st=Object.assign(NCK.PZ(),PEN_ST);NCK.poseApply(R,Object.assign(st,{Rz:1.5,Lz:1.5,Rx:-.2,Lx:-.2,by:u*PI*6}));R.chains.forEach(c=>c.rotation.z=1.2)}},hit:hitC,death:deathC},
 venial:{idle:{d:3,loop:1,pose:(u,st)=>({h:(st.h||0)+Math.sin(u*PI*2)*.08,cx:(st.cx||0)+.02*Math.sin(u*PI*2)})},attack:K(1.2,.55,[[0,{}],[.4,{Rx:-2.9,re:-.2,hx:-.2}],[.55,{Rx:-.5,wx:.6,cx:.3},'o'],[1,{}]],{fx:'wave',col:0xff6a8a,r:3}),hit:hitC,death:deathC,
  'seal-of-pardon':K(2.0,.5,[[0,{}],[.4,{Rx:-2.9,Lx:-2.2,le:-.3,re:-.2,hx:-.3,h:.08}],[.6,{Rx:-1.0,Lx:-1.6,cx:.3},'o'],[1,{}]],{fx:'nova',col:0xff6a8a,r:4.5,at:'tip'})},
 fixedrule:{idle:{d:3,loop:1,proc:(R,u,t)=>{R.body.position.y=1.6+Math.sin(t*1.4)*.1}},attack:{d:1.2,rel:.6,fx:{fx:'nova',col:0xffe6a0,r:2.6,at:'head'},proc:(R,u)=>{const k=Math.sin(u*PI);R.body.position.y=1.6-k*.8;R.body.rotation.y=u*PI/2}},
  hit:{d:.35,proc:(R,u)=>{R.body.rotation.z=Math.sin(u*PI)*.15}},death:{d:1.6,proc:(R,u)=>{R.body.position.y=1.6-u*1.4;R.body.rotation.z=u*1.2}}},
 edict:{idle:{d:2,loop:1,proc:(R,u,t)=>{edictFlap(R,t,4,.3);R.body.position.y=2+Math.sin(t*1.6)*.12}},attack:{d:1.4,rel:.5,fx:{fx:'bolt',col:0xffe6a0,at:'head',big:1},proc:(R,u,t)=>{edictFlap(R,t,9,.4);R.body.rotation.y=u*PI*2}},
  hit:{d:.35,proc:(R,u,t)=>{edictFlap(R,t,12,.5);R.body.rotation.z=Math.sin(u*PI)*.5}},death:{d:1.6,proc:(R,u,t)=>{edictFlap(R,t*(1-u),5,.3);R.body.position.y=2-u*1.8;R.body.rotation.x=u*1.4}}},
 absolon:{idle:idleC(.7),walk:Object.assign(walkC(.4,.12,.05,1),{d:1.7}),attack:K(1.4,.56,[[0,{}],[.42,{Rx:-2.95,re:-.3,cx:-.2,h:.03,Lx:-1}],[.57,{Rx:-.8,wx:.9,cx:.45,h:-.12,rk:.45,lk:.4},'o'],[1,{}]],{fx:'wave',col:0xffe6a0,r:3.6}),hit:hitC,death:deathC,
  'the-rule':K(2.2,.5,[[0,{}],[.3,{Rx:-3,Lx:-3,re:-.1,le:-.1,hx:-.3}],[.5,{Rx:-1.4,Lx:-1.4,cx:.3,h:-.1},'o'],[.7,{Rx:-1.4,Lx:-1.4}],[1,{}]],{fx:'nova',col:0xffe6a0,r:5,at:'chest'}),
  'scales-broken':{d:3,loop:1,proc:(R,u,t)=>{absoBreak(R,true);NCK.poseApply(R,Object.assign(NCK.PZ(),ABSO_ST,{h:-.04,cx:.15+Math.sin(t*3)*.04}))}}},
 chapter4:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}},chapter5:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}},chapter6:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}},chapter7:{idle:{d:4,loop:1,proc:(R,u,t)=>dioIdle(R,u,t)}}});
for(const[id]of PROPS)if(!CL['p_'+id])CL['p_'+id]={idle:{d:4,loop:1,proc:()=>{}}};
/* ---------- the chapter IV–VII dioramas ---------- */
function diorama2(ch){const g=new THREE.Group(),R={root:new THREE.Group()};g.add(R.root);const pm=PM();
 const FL={4:[std(0x16241a,{roughness:.95}),std(0x2f4a33,{roughness:.9})],5:[std(0x1a1618,{roughness:.8}),std(0x3a3030,{roughness:.7})],6:[std(0x2a0a14,{roughness:.7}),std(0xe8e2d4,{roughness:.5})],7:[std(0xcfc6b6,{roughness:.6}),std(0xf2ead8,{roughness:.45})]}[ch];
 const fl=new THREE.Mesh(new THREE.CylinderGeometry(9,9.4,.3,10),FL[0]);fl.position.y=-.15;R.root.add(fl);const tiles=new THREE.Mesh(new THREE.CylinderGeometry(6,6,.04,10),FL[1]);tiles.position.y=.02;R.root.add(tiles);
 const put=(o,x,z,ry,s)=>{o.position.set(x,0,z);o.rotation.y=ry||0;if(s)o.scale.setScalar(s);R.root.add(o);return o};
 if(ch===4){put(PR.mutebell(),0,-6.8,0);put(PR.hedgewall(),-5.4,-4.6,.6);put(PR.hedgewall(),5.4,-4.6,-.6);put(PR.testimonytree(),-6.4,1.2,0,.9);put(PR.gardenarch(),5.8,1.0,-1.2,.85);put(mkCairn(mats(ARENA_PAL)),3.4,-6.2,0,.5)}
 else if(ch===5){put(PR.jadeforge(),0,-6.8,0);put(PR.chaincrane(),-6,-3.4,.4);put(PR.mendbridge(),5.6,-3.8,-.7,.85);put(PR.anvilblock(),-6.2,2.2,.5);put(mkCrucible(mats(ARENA_PAL)),6.4,1.8,0,.55)}
 else if(ch===6){put(PR.stainedwindow(),0,-7,0);put(PR.pardonbooth(),-5.6,-3.6,.8);put(PR.pardonbooth(),5.6,-3.6,-.8);put(PR.coinheap(),-6.4,1.8,0,.9);put(PR.waxaltar(),6.2,1.6,-1.2,.85)}
 else{put(PR.mendedscales(),0,-6.8,0,.9);put(PR.revisionpillar(),-5.8,-4.2,0);put(PR.revisionpillar(),5.8,-4.2,0);put(PR.jurybench(),-6.2,1.6,1.2,.85);put(PR.jurybench(),6.2,1.6,-1.2,.85)}
 const CAST={4:[['silentia',0,-3.6,0,1.9],['hush',-2.8,-.8,.5,1.15],['hush',2.8,-1.0,-.5,1.15],['briar',-1.4,1.2,.4,1],['briar',1.8,1.4,-.4,.9],['quietling',-3.8,2.0,.3,1],['quietling',3.6,2.4,-.4,1],['velis',-1.6,4.4,PI,1],['ethon',0,4.6,PI,1],['aequa',1.6,4.4,PI,1]],
  5:[['magnifex',0,-3.4,0,1.9],['oathsmith',-2.8,-.6,.5,1.1],['vowanvil',-3.8,-2.2,0,1],['gilder',2.8,-.8,-.5,1],['shardling',-1.4,1.4,.3,1],['shardling',1.6,1.2,-.3,1],['shardling',.2,1.8,0,.65],['rennick',-1.6,4.4,PI,1],['lexa',0,4.6,PI,1],['kael',1.6,4.4,PI,1]],
  6:[['venial',0,-3.6,0,1.7],['indulgent',-2.8,-.8,.5,1.1],['absolver',2.8,-1.0,-.5,1.15],['penitent',-1.4,1.4,.4,1],['penitent',1.6,1.2,-.4,1],['indulgent',3.8,1.6,-.3,1.05],['lexa',-1.6,4.4,PI,1],['ethon',0,4.6,PI,1],['velis',1.6,4.4,PI,1],['rennick',3.0,4.0,PI-.3,1]],
  7:[['absolon',0,-3.4,0,1.9],['fixedrule',-3.0,-1.0,.4,1],['fixedrule',3.0,-1.0,-.4,1],['edict',-1.6,1.0,.3,1],['edict',1.8,1.2,-.3,1],['aequivar',-4.2,1.6,.8,1.2],['ethon',-2.8,4.6,PI,1],['lexa',-1.4,4.8,PI,1],['velis',0,4.9,PI,1],['rennick',1.4,4.8,PI,1],['mirelle',2.8,4.6,PI,1],['aequa',4.0,4.0,PI-.4,1],['kael',4.8,2.8,PI-.7,1]]}[ch];
 R.cast=[];for(const[k,x,z,ry,s]of CAST){const it=A.find(a=>a.key===k);if(!it)continue;const mm=mats(it.pal),o=it.build(mm),r=o.userData.rig;if(r&&r.o&&it.st)NCK.poseApply(r,Object.assign(NCK.PZ(),it.st));put(o,x,z,ry,s);R.cast.push({o,r,it})}
 g.userData.rig=R;R.m=pm;return g}
/* ---------- catalog ---------- */
const en=(id,key,name,ch,role,sig,scale,build,pal,st,desc,notes,x)=>Object.assign({id,key,name,kind:'enemy',ch,role,sig,scale,build,pal,desc,notes},st?{st,hum:1}:{},x||{});
const bo=(id,key,name,ch,role,sig,scale,build,pal,st,desc,notes)=>({id,key,name,kind:'boss',ch,role,sig,scale,build,pal,st,hum:1,desc,notes});
const chp=(n,name,role,desc,notes)=>({id:'chapter-'+n,key:'chapter'+n,name,kind:'chapter',ch:n,role,scale:1,build:m=>{_pmOver=m;try{return diorama2(n)}finally{_pmOver=null}},pal:PROP_PAL,desc,notes});
A.push(
 chp(4,'Chapter IV · The Witness Garden','Chapter preview · The Witness Garden','Silentia, the Hush Regent, under the Mute Bell, with Hushwardens, Briar Sentinels and Quietlings. Velis, Ethon and Aequa at the gate.',['Night garden: hedge-green, moon silver and jade testimony light, with the Hush’s grey violet.','The Witness Cairn from the arena package stands in the garden it was named for.']),
 en('hushwarden','hush','Hushwarden',4,'Silencing caster','hush-dome',1.15,mkHushwarden,HUSH_PAL,HUSH_ST,'A veiled usher of silence with a stitched porcelain mask. It plants domes of Hush: inside one you cannot use your abilities, and you move as if wading.',['The lantern is wrapped shut: the light leaks out, the words don’t.','Velis is immune to the Hush. Speaking up is her whole kit.']),
 en('briar-sentinel','briar','Briar Sentinel',4,'Burrowing ambusher','burrow',1,mkBriar,BRIAR_PAL,null,'A mound of roots with a thorn crown and one lantern eye. It sinks into the earth, surfaces under you, and leaves a patch of bramble behind.',['Non-humanoid: the root tendrils writhe as its arms.','Brambles are a lingering hazard: they cut and slow while you stand in them.']),
 en('quietling','quietling','Quietling',4,'Clinging swarmer','attack',1,mkQuietling,QUIET_PAL,null,'A little stitched mouth on thread legs. It leaps onto whoever speaks and clings there, slowing them, until shaken off with a dodge or a hit.',['The clinger is a new archetype: dodge-roll or dash to throw it off.']),
 bo('silentia','silentia','Silentia, the Hush Regent',4,'Chapter IV boss','the-hush',1.9,mkSilentia,SIL_PAL,SIL_ST,'The first witness the court ever silenced, who made her silence into law. She rings the Mute Bell to lay domes of Hush, raises hedge walls with one gap, and drives thorn lines through the garden.',['A gown of four veils, the outermost hedge-green with leaf hems; a crown of hedge hung with paper lanterns.','Frenzy: The Garden Overgrows. Enraged: The Last Silence.']),
 chp(5,'Chapter V · The Work of Repair','Chapter preview · The Lexipact Foundry','Magnifex, the Grand Vow, before the jade forge, with an Oathsmith and its Vow Anvil, a Gilder and Shardlings. Rennick, Lexa and Kael at the gate.',['Soot iron, copper and molten jade: Book III’s repair colour at full heat.','The Lexipact Crucible from the arena package is the foundry’s heart.']),
 en('shardling','shardling','Shardling',5,'Splitting skirmisher','attack',1,mkShardling,SHARD_PAL,null,'A shard of a broken seal on wax legs. Break it and it breaks into two smaller shards, which do not split again.',['Splitter archetype: kill the pieces before they reach you.']),
 en('oathsmith','oathsmith','Oathsmith',5,'Turret builder','set-anvil',1.1,mkOathsmith,SMITH_PAL,SMITH_ST,'A forge-priest who answers every failure with a bigger promise. It sets down Vow Anvils that fire jade bolts until you break them, and swings a heavy hammer up close.',['Builder archetype: the Vow Anvil is its own enemy with low health and no movement.']),
 en('vow-anvil','vowanvil','Vow Anvil',5,'Stationary turret','attack',1,mkVowAnvil,ANVIL_PAL,null,'An anvil on a brazier with a jade promise-crystal turning over it. It fires at you until someone breaks it.',['Spawned by Oathsmiths.']),
 en('gilder','gilder','Gilder',5,'Flying healer','attack',1,mkGilder,GILD_PAL,null,'A floating gilding pot with brush arms. It paints gold over its allies’ cracks: a beam that heals and wards them. Kill it first.',['Healer archetype: the beam is a visible gold line between the Gilder and its patient.'],{fly:1}),
 bo('magnifex','magnifex','Magnifex, the Grand Vow',5,'Chapter V boss','grand-gesture',1.9,mkMagnifex,MAG_PAL,MAG_ST,'A colossus built from one magnificent promise: gold plate bolted over nothing. It pours molten gold across the floor, drops anvils from the cranes and winds up a Grand Gesture. Break enough plating and it drops its armour: smaller, faster, and finally honest.',['The plating is a separate group, so phase two removes it (clip “unplated”).','Frenzy: The Promise Grows. Enraged: Everything I Said I’d Do.']),
 chp(6,'Chapter VI · The Unbought Pardon','Chapter preview · The Pardon Exchange','Venial, the Pardon-Seller, enthroned under the rose window, with Indulgents, an Absolver and Penitents. Lexa, Ethon, Velis and Rennick at the gate.',['Crimson, ivory and gold: a cathedral turned counting-house.','Every pardon is a red-wax receipt.']),
 en('indulgent','indulgent','Indulgent',6,'Lobbing artillery','attack',1.1,mkIndulgent,INDUL_PAL,INDUL_ST,'A pardoner in coin-studded robes. It lobs purses of coin in high arcs that burst where they land and leave a puddle of gilt that burns to stand in.',['Artillery archetype: watch the shadow circle, not the purse.']),
 en('absolver','absolver','Absolver',6,'Reviving knight','absolve',1.15,mkAbsolver,ABS_PAL,ABS_ST,'A shrouded knight with a seal-staff. When an ally falls nearby, it stamps the body with a bought pardon and the ally rises again, once. Kill the Absolver first.',['Reviver archetype: the stamp is a telegraphed channel you can interrupt by staggering it.']),
 en('penitent','penitent','Penitent',6,'Spinning berserker','attack',1,mkPenitent,PEN_PAL,PEN_ST,'A hooded flagellant whirling two seal-weighted chains. It spins into you for seconds at a time, then reels dizzy and open.',['Spinner archetype: back off while it spins, punish while it reels.']),
 bo('venial','venial','Venial, the Pardon-Seller',6,'Chapter VI boss','seal-of-pardon',1.7,mkVenial,VEN_PAL,VEN_ST,'A four-armed cardinal on a palanquin of coin. Coin storms, gilt puddles, a toll bell, and the Seal of Pardon: while you are marked, every hit you land heals him. Stop attacking until the mark expires.',['The second pair of arms holds the Ledger of Debts and a scale weighted in gold.','Frenzy: The Price Goes Up. Enraged: Paid in Full.']),
 chp(7,'Chapter VII · The Concordant Trial','Chapter preview · The Court Remade','Absolon, the Unrevised, before the Mended Scales, with Fixed Rules and Edicts. Aequivar stands with the whole Book III company: Ethon, Lexa, Velis, Rennick, Mirelle, Aequa and Kael.',['Ivory and jade under morning light: the old court with its cracks filled in jade.','Aequivar returns as an ally: in the fight he throws Praxis to break Absolon’s guard.']),
 en('fixed-rule','fixedrule','Fixed Rule',7,'Grid-locked sentinel','attack',1,mkFixedRule,RULE_PAL,null,'A floating marble obelisk carved with one law. It moves only in straight lines, like a rook, and judges the cross of ground it stands on.',['Rook archetype: its dashes and cross beams are always on the two axes.']),
 en('edict','edict','Edict',7,'Flying beam caster','attack',1,mkEdict,EDICT_PAL,null,'A seraph of unrolled scroll with four paper wings. It anchors itself and sweeps a beam of law around in a slow circle: jump or roll through it.',['Sweep archetype: a rotating line hazard around the caster.'],{fly:1}),
 bo('absolon','absolon','Absolon, the Unrevised',7,'Final boss of Book III','the-rule',1.9,mkAbsolon,ABSO_PAL,ABSO_ST,'The certainty Aequivar set down, risen on its own: a faceless colossus of marble and black glass with the Grand Scales in its chest. It fights in a fixed rotation that never changes, until its scales break. Then it starts to revise itself, badly, and Aequivar steps in.',['Phase one is a learnable four-move rule; the HUD shows which step is next.','Frenzy: The Rule Bends. Enraged: Judgement Without Appeal.']));
for(const[id,n,d,ch]of PROPS.filter(p=>p[3]>=4))A.push({id:'prop-'+id,key:'p_'+id,name:n,kind:'arena',ch,role:['','','','','Chapter IV garden dressing','Chapter V foundry dressing','Chapter VI exchange dressing','Chapter VII court dressing'][ch],scale:1,build:m=>{_pmOver=m;try{const g=PR[id]();const R={root:g};g.userData.rig=R;outlineify(g);return g}finally{_pmOver=null}},pal:PROP_PAL,desc:d,notes:['Registered in the game’s prop factory with collision.']});
/* ---------- chapters IV–VII ---------- */
B3CH.push(
{id:'ch18',n:18,num:4,tier:7,book:3,title:'The Witness Garden',place:'The Witness Garden',icon:'❀',accent:'#4dffc3',theme:'garden',mood:'night',ground:'grass',boss:'silentia',bossHp:5600,rec:17,len:'Very long',
 pool:['hushwarden','briar','quietling','witnessmoth','murmur','nightshade','stalker'],seed:181,wall:'hedge',paint:0,paintC:0,
 blurb:'A garden of testimony has grown through the court’s stone, and its queen has made silence the law. Velis has come to ring the bell anyway.',
 intro:'Beyond the Concordance Gate a garden has grown through the court’s stone. Every leaf on every tree is a slip of testimony: something somebody was too frightened to say aloud. Silentia, the Hush Regent, keeps it quiet. She was the first witness the court ever silenced, and she has turned her silence into law: no one in her garden is punished for speaking, because no one speaks. Her Hushwardens lay domes where words will not come; her Quietlings cling to anyone who tries. Velis Parrhen has come to ring the Mute Bell anyway, and Ethon has come to read what the leaves say.',
 outro:'The Mute Bell cracks and the cloth falls away. It rings once, and Silentia flinches as if she had been struck. Then she reaches up and pulls the stitches from her own mask. "They told me it was safer," she says, in a voice nobody has heard for an age. "It was. It was never kinder." A wind no one can feel turns the testimony leaves over, and every slip in the garden can be read. Ethon gathers them all. Below the garden, the foundry fires are burning, and Lexa’s crucible is waiting.',
 npc:[['velis',-6,-4,'Velis Parrhen','The Bell Herald','Velis taps her bell-hammer against her palm and it hums. "They’ll put a dome over your mouth and call it peace. I don’t care. I came to ring that bell. Stand behind me when it gets quiet."'],
      ['ethon',6,-4,'Ethon','The Unsworn Witness','Every slip on those trees is somebody’s testimony. Nobody read them, so nobody had to answer for them. I’m going to read them all.'],
      ['aequa',-2,-9,'Aequa Lis','The Even Hand','The brambles here were planted to keep people out, not to keep anything safe. Cut them and something will grow back in their place. That is how a garden works.'],
      ['mirelle',3,-9,'Mirelle Thresh','The Threshold Walker','Watch the little ones. The Quietlings. They jump on you and make you small. Roll, and they fall off.']],
 rooms:[
  {t:'arena',name:'the Hedge Walk',dress:'garden',g:[['hushwarden',2],['quietling',4],['briar',1],['witnessmoth',1]],say:['velis','The domes! Stay out of the domes, nothing you know will work in there. I can still shout in them. That’s what I’m for.']},
  {t:'arena',name:'the Lantern Rows',dress:'garden',g:[['briar',2],['hushwarden',1],['murmur',2],['quietling',3],['nightshade',1]],alt:{side:'E',title:'Whispering Well',relic:'the First Testimony',altar:'Lay the testimony at the Witness Cairn',hard:1,say:['ethon','This is the first thing anyone ever told the court, and the court made her swallow it. The cairn will keep it now.']},chest:2},
  {t:'rift',name:'the Testimony Grove',dress:'garden',n:4,g:[['briar',2],['quietling',4],['witnessmoth',2],['stalker',1]],say:['aequa','The Briars come up under you. Keep moving, and when they surface, cut the brambles they leave.']},
  {t:'arena',name:'the Mute Belfry',dress:'garden',g:[['hushwarden',3],['briar',1],['quietling',3],['murmur',2]],alt:{side:'W',title:'Velis’s Belltower',relic:'the Bell Tongue',altar:'Return the tongue to the Mute Bell',hard:1,say:['velis','They took the bell’s tongue so it couldn’t ring. Give it back. Let her hear it once.']},chest:1},
  {t:'boss',kind:'silentia',tag:'silentia',dress:'garden',say:['velis','Silentia. She was silenced first, and she’s been passing it on ever since. Get out of her domes, and when the hedges rise, find the gap!']}],
 hub:['velis','Velis Parrhen','The Bell Herald','There’s a garden past the court where nobody is allowed to speak. I intend to be very loud in it. Come with me.']},
{id:'ch19',n:19,num:5,tier:7,book:3,title:'The Work of Repair',place:'The Lexipact Foundry',icon:'⚒',accent:'#ff8a3a',theme:'foundry',mood:'night',ground:'stone',boss:'magnifex',bossHp:6000,rec:18,len:'Very long',
 pool:['shardling','oathsmith','gilder','contrition','oathhusk','apprentice','vowling','brute'],seed:191,wall:'dwall',paint:1,paintC:1,
 blurb:'Beneath the court, the Oathsmiths answer every broken promise by forging a bigger one. Lexa has to repair hers with her own hands.',
 intro:'Under the court, the Lexipact Foundry works through the night. Its Oathsmiths answer every broken promise in exactly the same way: they forge a bigger one. Their masterpiece walks the foundry floor, Magnifex, the Grand Vow, a colossus of gold plate bolted over nothing, every inch of it engraved with what it will one day do. Lexa broke her promise in the Commons. She has come here to make it right. Rennick has come to remind her that a repair is not a speech. It is a plank, and then another plank.',
 outro:'The gold plating crashes to the foundry floor, and the colossus stands there small: an iron frame around a jade coal. It does not attack. It waits to be told what to promise next. Lexa does not promise it anything. She picks up a hammer and mends one plank of the broken bridge, then another, while Rennick holds the boards and Kael keeps watch. When the last plank is set, the frame lays down its maul and starts carrying planks for her. Up above, the bells of the Pardon Exchange are ringing. Forgiveness is on sale.',
 npc:[['rennick',-6,-4,'Rennick Stant','The Bridge-Mender','Rennick sets down an armful of planks. "Everyone down here is forging promises. Nobody’s fixing anything. You fix things one board at a time, and you don’t ask for thanks. Come on."'],
      ['lexa',6,-4,'Lexa Pactwright','The Pactwright','I don’t need a bigger promise. I need the one I broke to be mended. Small. Something I can actually keep.'],
      ['kael',-2,-9,'Kael Enduran','The Long Watch','Kael watches the furnaces. "Pace yourself. Repair is long work. The ones who burn out are the ones who promised they wouldn’t."'],
      ['mirelle',3,-9,'Mirelle Thresh','The Threshold Walker','Kill the Gilders first. They paint gold over the cracks and call it mended. It isn’t.']],
 rooms:[
  {t:'arena',name:'the Slag Floor',dress:'foundry',g:[['shardling',4],['oathsmith',1],['apprentice',2],['vowling',2]],say:['rennick','Those shards split when you break them. Break the halves too. And smash the anvils that smith puts down before they get going.']},
  {t:'arena',name:'the Seal Vats',dress:'foundry',g:[['oathsmith',2],['gilder',1],['shardling',3],['oathhusk',1]],alt:{side:'E',title:'Cooling Pools',relic:'the Cracked Seal',altar:'Quench the seal at the Lexipact Crucible',hard:1,say:['lexa','This is my seal. The one I broke. I won’t pretend it isn’t cracked. I’ll quench it as it is.']},chest:2},
  {t:'rift',name:'the Crucible Stair',dress:'foundry',n:4,g:[['shardling',4],['gilder',1],['contrition',1],['vowling',3]],say:['kael','Watch the floor. Where the gold spills, it burns for a while. Don’t stand in it to make a point.']},
  {t:'arena',name:'the Grand Anvil',dress:'foundry',g:[['oathsmith',2],['contrition',1],['gilder',2],['shardling',3],['brute',1]],alt:{side:'W',title:'Rennick’s Bridge',relic:'the Last Plank',altar:'Set the last plank in the Mending Bridge',hard:1,say:['rennick','One plank. That’s all this is. And it’s the one that lets people across.']},chest:1},
  {t:'boss',kind:'magnifex',tag:'magnifex',dress:'foundry',say:['lexa','Magnifex. Everything we ever swore, plated in gold. Break the plating. Whatever’s underneath, that’s what we actually have to work with.']}],
 hub:['rennick','Rennick Stant','The Bridge-Mender','The foundry under the court has stopped repairing anything. It makes promises now, big ones. I could use a hand with the planks.']},
{id:'ch20',n:20,num:6,tier:7,book:3,title:'The Unbought Pardon',place:'The Pardon Exchange',icon:'✠',accent:'#ff6a8a',theme:'pardon',mood:'dusk',ground:'stone',boss:'venial',bossHp:6400,rec:19,len:'Very long',
 pool:['indulgent','absolver','penitent','barker','cantor','ledgerwarden','murmur','chorister'],seed:201,wall:'dwall2',paint:1,paintC:1,
 blurb:'The Pardon Exchange sells forgiveness without change. Lexa is offered hers already paid for, and Ethon is offered a price for his testimony.',
 intro:'The Pardon Exchange sells what everyone in the Commons wants most: to be forgiven without having to change. Its master, Venial, the Pardon-Seller, has already drawn up a pardon for Lexa, sealed in red wax and paid for by the court. All she has to do is take it. Ethon has a choice to make as well: the Exchange has offered to buy the testimony he carries and burn it, and to repay every debt he was ever owed in gold. Nobody would blame either of them. That is exactly what Venial is counting on.',
 outro:'Venial’s palanquin crashes down and a river of coin pours across the floor of the Exchange. Lexa holds the sealed pardon over a candle and watches it burn. "I don’t get to decide whether I’m forgiven," she says. "I only get to decide what I do next." Ethon tears his own receipt in half, the one that would have paid him back for everything. "I’m not selling it," he tells the Pardon-Seller, "and I’m not keeping score." Across the court, the Grand Scales have begun to move by themselves. The thing Aequivar set down in the Court of Equal Measure has stood back up.',
 npc:[['lexa',-6,-4,'Lexa Pactwright','The Pactwright','They’ve written me a pardon. It’s beautiful. It says I never have to think about the Commons again. I don’t want it, and I’m scared of how much I want it.'],
      ['ethon',6,-4,'Ethon','The Unsworn Witness','They’ll buy the testimony and pay me for every year I waited. Everybody I ever spoke for would just… be paid off. And forgotten.'],
      ['velis',-2,-9,'Velis Parrhen','The Bell Herald','Every bell in this place rings for a sale. Let’s give them something else to ring about.'],
      ['rennick',3,-9,'Rennick Stant','The Bridge-Mender','Watch the knights with the stamps. Absolvers. Drop someone near one and it’ll get back up. Take the knight first.']],
 rooms:[
  {t:'arena',name:'the Counting Nave',dress:'pardon',g:[['indulgent',2],['penitent',2],['barker',1],['murmur',2]],say:['velis','The coin they throw burns where it lands. Watch the shadows on the floor, not the purses.']},
  {t:'arena',name:'the Receipt Galleries',dress:'pardon',g:[['absolver',1],['penitent',2],['indulgent',2],['cantor',1],['chorister',1]],alt:{side:'E',title:'Ledger Crypt',relic:'the Unpaid Ledger',altar:'Lay the ledger at the Witness Cairn, unpaid',hard:1,say:['ethon','Every debt in this book is real. I’m not going to cash it. I’m going to keep it where people can see it.']},chest:2},
  {t:'rift',name:'the Collection Plate',dress:'pardon',n:4,g:[['penitent',3],['indulgent',2],['absolver',1],['murmur',2]],say:['rennick','When the Penitent stops spinning it staggers. That’s your opening. Don’t trade blows with it while it’s still turning.']},
  {t:'arena',name:'the Gilded Choir',dress:'pardon',g:[['absolver',2],['ledgerwarden',1],['indulgent',2],['penitent',2],['barker',1]],alt:{side:'W',title:'Penitents’ Walk',relic:'Lexa’s Pardon',altar:'Burn the pardon at the Lexipact Crucible',hard:1,say:['lexa','I’m going to burn it. And I’m still going to go back to the Commons and fix what I broke.']},chest:1},
  {t:'boss',kind:'venial',tag:'venial',dress:'pardon',say:['ethon','Venial. When he marks you with the seal, stop hitting him. Every blow you land while you’re marked pays for his pardon!']}],
 hub:['mirelle','Mirelle Thresh','The Threshold Walker','The Pardon Exchange sells forgiveness by the page. Lexa has been offered hers, already paid for. She is going to refuse it in person, and I am going with her.']},
{id:'ch21',n:21,num:7,tier:7,book:3,title:'The Concordant Trial',place:'The Court Remade',icon:'☯',accent:'#ffe6a0',theme:'trial',mood:'dawn',ground:'stone',boss:'absolon',bossHp:8200,rec:20,len:'Epic',
 pool:['fixedrule','edict','ledgerwarden','hushwarden','absolver','oathsmith','contrition','paragon'],seed:211,wall:'stone',paint:1,paintC:1,
 blurb:'The certainty Aequivar set down has stood up on its own. The whole company of Book III comes to bear witness at the last trial.',
 intro:'When Aequivar set down his certainty in the Court of Equal Measure, he thought it would stay where he left it. It did not. The old perfect balance has stood up by itself: Absolon, the Unrevised, a colossus with the Grand Scales in its chest and no face at all. It cannot change, so it cannot be wrong, and it has begun to judge the court again by the one rule it knows. Aequivar has spent every chapter since learning to weigh again. Now he asks to stand trial beside you. Everyone you met in Book III has come to bear witness: Ethon, Lexa, Velis, Rennick, Mirelle, Aequa and Kael.',
 outro:'Absolon’s scales split down the middle and the colossus kneels. For a long time it says nothing; it has never needed to. Then Aequivar sets Praxis down beside it, half gold and half ember, and kneels too. "You are what I was," he says. "You were right, often. You were never willing to be wrong. That was the part that made us cruel." The Unrevised lifts its head. Very slowly, the pans of the broken scales begin to drift, one a little higher, then the other, never quite settling. It is the first decision it has ever made. Ethon writes it down. Lexa mends the crack with jade. Velis rings the bell. The court is not finished, and it never will be. That is the point.',
 npc:[['ethon',-8,-4,'Ethon','The Unsworn Witness','This is the last trial, and every witness is here. Even the ones who were too frightened to speak in the garden. Let’s give them something worth testifying to.'],
      ['lexa',-4,-7,'Lexa Pactwright','The Pactwright','I came back to the Commons. I mended what I broke. It took a long time and nobody thanked me. I think that’s how you know it was real.'],
      ['velis',0,-9,'Velis Parrhen','The Bell Herald','When it gets quiet in there, I’ll be the loud one. That’s the deal.'],
      ['rennick',4,-7,'Rennick Stant','The Bridge-Mender','Bridges are mended. Foundry’s working again. One more job and then I’m sitting down.'],
      ['mirelle',8,-4,'Mirelle Thresh','The Threshold Walker','I swore the Wardens’ oath once. Absolon is that oath with nobody left inside it. I’m keeping my word by breaking that one.'],
      ['aequa',-6,0,'Aequa Lis','The Even Hand','Its scales never move. That is not balance. Balance is something you keep doing.'],
      ['kael',6,0,'Kael Enduran','The Long Watch','Long watch, nearly over. Stand where I can see you.']],
 rooms:[
  {t:'arena',name:'the Witness Stand',dress:'trial',g:[['fixedrule',2],['edict',1],['ledgerwarden',1],['hushwarden',1]],say:['aequa','The obelisks only move in straight lines, and only judge the cross they stand on. Stand off the line.']},
  {t:'arena',name:'the Hall of Precedent',dress:'trial',g:[['edict',2],['fixedrule',2],['absolver',1],['oathsmith',1]],alt:{side:'E',title:'Jury Garden',relic:'the Read Testimony',altar:'Lay every testimony on the Witness Cairn',hard:1,say:['ethon','Everything from the garden. Every slip. Read and answered. Put them on the cairn.']},chest:2},
  {t:'rift',name:'the Weighing Floor, Remade',dress:'trial',n:5,g:[['fixedrule',2],['edict',2],['contrition',1],['hushwarden',1],['paragon',1]],say:['mirelle','The Edicts sweep a beam in a circle. Jump it, roll it, or get behind the scroll.']},
  {t:'arena',name:'the Bench of Revision',dress:'trial',g:[['fixedrule',3],['edict',2],['ledgerwarden',1],['absolver',1],['contrition',1]],alt:{side:'W',title:'Archive of Appeals',relic:'Aequivar’s Revision',altar:'Lay the revision in the Lexipact Crucible',hard:1,say:['kael','Aequivar wrote down everything he got wrong. It’s a long list. He asked for it to be kept.']},chest:1},
  {t:'boss',kind:'absolon',tag:'absolon',dress:'trial',say:['ethon','Absolon. It repeats the same rule, in the same order, every time. Learn the rule. When its scales break, it’ll start to change, and Aequivar is coming!']}],
 hub:['kael','Kael Enduran','The Long Watch','The Grand Scales are moving on their own. Whatever Aequivar set down has stood back up, and every witness is gathering at the court for the last trial. Stand the watch with me.']});
const MAT_KIND={wood:'Wood',armor:'Armor',trim:'Trim',cloth:'Cloth',glow:'Glow',hair:'Hair',skin:'Skin',ob:'Obsidian',ember:'Ember',jade:'Jade',seal:'Seal wax',mirror:'Mirror',ob2:'Membrane',ink:'Ink',inkg:'Ink glow',gold:'Gold',ghost:'Echo',leather:'Leather',paper:'Paper',marble:'Marble',stone:'Stone',stone2:'Stone 2'};
return {A,CL,C3,mats,MAT_KIND,S2,idleC,walkC,hitC,B3CH,PR,PROPS,diorama,diorama2,B3K,setForm,ARENA:{gate:mkGate,cairn:mkCairn,crucible:mkCrucible,gateFrame,cairnFrame,crucibleFrame},ARENA_PAL,BUILD:{velis:mkVelis,rennick:mkRennick,mirelle:mkMirelle,aequa:mkAequa,kael:mkKael,husk:mkHusk,cantor:mkCantor,warden:mkWarden,moth:mkMoth,golem:mkGolem,aequivar:mkAequivar,lexa:mkLexa,ethon:mkEthon,vowling:mkVowling,apprentice:mkApprentice,murmur:mkMurmur,barker:mkBarker,promissor:mkPromissor,polyphon:mkPolyphon,hush:mkHushwarden,briar:mkBriar,quietling:mkQuietling,silentia:mkSilentia,shardling:mkShardling,oathsmith:mkOathsmith,vowanvil:mkVowAnvil,gilder:mkGilder,magnifex:mkMagnifex,indulgent:mkIndulgent,absolver:mkAbsolver,penitent:mkPenitent,venial:mkVenial,fixedrule:mkFixedRule,edict:mkEdict,absolon:mkAbsolon},ST:{velis:VELIS_ST,rennick:RENNICK_ST,mirelle:MIRELLE_ST,aequa:AEQUA_ST,kael:KAEL_ST,husk:HUSK_ST,warden:WARDEN_ST,aequivar:AEQ_ST,lexa:LEXA_ST,ethon:ETHON_ST,apprentice:APPR_ST,barker:BARKER_ST,promissor:PROM_ST,hush:HUSH_ST,silentia:SIL_ST,oathsmith:SMITH_ST,magnifex:MAG_ST,indulgent:INDUL_ST,absolver:ABS_ST,penitent:PEN_ST,venial:VEN_ST,absolon:ABSO_ST},PAL:{velis:VELIS_PAL,rennick:RENNICK_PAL,mirelle:MIRELLE_PAL,aequa:AEQUA_PAL,kael:KAEL_PAL,husk:HUSK_PAL,cantor:CANTOR_PAL,warden:WARDEN_PAL,moth:MOTH_PAL,golem:GOLEM_PAL,aequivar:AEQ_PAL,lexa:LEXA_PAL,ethon:ETHON_PAL,vowling:VOWLING_PAL,apprentice:APPR_PAL,murmur:MURMUR_PAL,barker:BARKER_PAL,promissor:PROM_PAL,polyphon:POLY_PAL,hush:HUSH_PAL,briar:BRIAR_PAL,quietling:QUIET_PAL,silentia:SIL_PAL,shardling:SHARD_PAL,oathsmith:SMITH_PAL,vowanvil:ANVIL_PAL,gilder:GILD_PAL,magnifex:MAG_PAL,indulgent:INDUL_PAL,absolver:ABS_PAL,penitent:PEN_PAL,venial:VEN_PAL,fixedrule:RULE_PAL,edict:EDICT_PAL,absolon:ABSO_PAL},vowFlap,murmurFrame,mothFlap,golemFrags,cantorPose,briarWrithe,quietScuttle,shardHop,magPlates,absoBreak,edictFlap};
})();
/* =====================================================================  GAME REGISTRATION  */
const {B,Bx,Cy,Co,Sp,Oc,Tr,halo}=H.prim;
const v3=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0);
const gY=(x,z)=>RT.terr.H(x,z);
const TM=(t,fn)=>TMR.push({t,fn:()=>{if(playOn)try{fn()}catch(e){console.warn('[b3]',e)}}});
const KB=()=>{const K=KITS[Hero.key];return(K&&K.base)||Hero.key};
const iam=k=>KB()===k;
/* models: workshop builders + the extra material roles each palette needs */
function withExtras(m,key){const X=B3.mats(B3.PAL[key]);for(const k in X)if(!(k in m)&&k!=='halos'&&k!=='_pal')m[k]=X[k];return m}
function rigFor(g,key){const R=g.userData.rig||{};if(R.o&&B3.ST[key])try{H.poseApply(R,Object.assign(H.PZ(),B3.ST[key]))}catch(e){}R.armL=R.armL||R.shL;R.armR=R.armR||R.shR;g.userData.rig=R;return R}
const EANIM={vowling:(R,t)=>B3.vowFlap(R,t,9,.5),murmur:(R,t)=>B3.murmurFrame(R,t,1),moth:(R,t)=>B3.mothFlap(R,t,6,.55,0),golem:(R,t)=>B3.golemFrags(R,t,1)};
const MK=(key,s)=>()=>{const g=B3.BUILD[key](B3.mats(B3.PAL[key]));const R=rigFor(g,key);g.scale.setScalar(s||1);const A=EANIM[key];if(A&&R.root){const o=new THREE.Object3D();o.userData.anim=(x,t)=>A(R,t);R.root.add(o)}return g};

/* ---------- realms (palettes for the two new chapter themes) ---------- */
Object.assign(H.PALS,{
 atelier:{n:'The Commons Atelier',acc:0xe7924e,acc2:0x4dffc3,roof:0xd8cfbe,wall:0x8a7d6c,wood:0x6a4428,stone:0x6c645a,glow:0x4dffc3,sky:0x2a2234},
 concord:{n:'The Court of Equal Measure',acc:0xffc35a,acc2:0xff3a1a,roof:0xe8e2d4,wall:0x8a8296,wood:0x3a2a22,stone:0x6c6478,glow:0xffd98a,sky:0x26346a},
 garden:{n:'The Witness Garden',acc:0x4dffc3,acc2:0xb9b4ff,roof:0x2f4a33,wall:0x1d3a2a,wood:0x3a2a1a,stone:0x4a4a52,glow:0x4dffc3,sky:0x0c1a22},
 foundry:{n:'The Lexipact Foundry',acc:0xff8a3a,acc2:0x4dffc3,roof:0x2e2a30,wall:0x3a3030,wood:0x4a2f22,stone:0x3e3638,glow:0xff8a3a,sky:0x1a0e0c},
 pardon:{n:'The Pardon Exchange',acc:0xff6a8a,acc2:0xffc35a,roof:0xe8e2d4,wall:0x6a1a2a,wood:0x4a1020,stone:0x8a7a7e,glow:0xffc35a,sky:0x3a1424},
 trial:{n:'The Court Remade',acc:0xffe6a0,acc2:0x4dffc3,roof:0xf2ead8,wall:0xcfc6b6,wood:0x6a5a4a,stone:0xb8b0a4,glow:0x4dffc3,sky:0x5a7ab0},
 echomarket:{n:'The Market of Echoes',acc:0x9f7bff,acc2:0xffc35a,roof:0x241a44,wall:0x1c1530,wood:0x2a1f3a,stone:0x3a3450,glow:0xb48bff,sky:0x0c0a1c}});

/* ---------- props ---------- */
const C_=(x,z,r,h,y)=>['c',x,z,r,h,y||0],B_=(x,z,w,d,h,r,y)=>['b',x,z,w,d,h,r||0,y||0];
const PCOL={workbench:[B_(0,0,2.5,1.1,1.1)],toolrack:[B_(0,0,1.9,.5,2.1)],unkeptdoor:[C_(-1.3,0,.4,5.4),C_(1.3,0,.4,5.4),B_(0,0,2.3,.4,4.6)],scaffold:[B_(0,0,2.5,1.4,4.3)],lanternpost:[C_(0,0,.3,3)],supplycrate:[B_(0,0,2,1.2,1.4)],vowpost:[C_(0,0,.45,3.3)],
 mirrorstall:[B_(0,0,2.5,1.1,2.6)],echobell:[C_(-.9,0,.2,3.3),C_(.9,0,.2,3.3)],mirrorpillar:[C_(0,0,.6,4)],grandscales:[C_(0,0,1.2,4.2)],ledgerstack:[B_(0,0,2.6,.9,1.6)],wordbanner:[C_(0,0,.15,4.6)],lanternstring:[C_(-2.2,0,.15,3.4),C_(2.2,0,.15,3.4)],maskrack:[B_(0,0,1.6,.4,2.1)],
 hedgewall:[B_(0,0,3.6,1.1,2.2)],testimonytree:[C_(0,0,.5,4)],mutebell:[C_(-.8,0,.15,2.9),C_(.8,0,.15,2.9)],gardenarch:[C_(-1.5,0,.3,3.2),C_(1.5,0,.3,3.2)],jadeforge:[B_(0,0,2.4,1.8,2)],chaincrane:[C_(0,0,.4,4.8)],mendbridge:[C_(-1.6,-.8,.25,1.2),C_(1.6,-.8,.25,1.2),C_(-1.6,.8,.25,1.2),C_(1.6,.8,.25,1.2)],anvilblock:[C_(0,0,.6,1.2)],
 pardonbooth:[B_(0,0,2.3,1.2,3)],coinheap:[C_(0,0,1.1,1)],waxaltar:[B_(0,0,2,1.1,1.3)],stainedwindow:[B_(0,0,2.3,.5,4.6)],revisionpillar:[C_(0,0,.6,4.2)],jurybench:[B_(0,0,3.2,1,1.5)],mendedscales:[C_(0,0,1.2,4.2)]};
for(const[id,n,d]of B3.PROPS)H.def(id,'Ethopraxia',n,d,M=>{const g=B3.PR[id]();return g},{col:PCOL[id]||[]});
/* the three arena model types from the Book III package */
{const AP=()=>B3.mats(B3.ARENA_PAL),liv=(g,fn)=>{const R=g.userData.rig;const o=new THREE.Object3D();o.userData.anim=(x,t)=>{try{fn(R,t)}catch(e){}};g.add(o);return g};
 H.def('concordgate','Ethopraxia','Concordance Gate','A divided threshold: a marble pillar and an obsidian pillar meeting in one arch under a turning yin-yang keystone.',M=>liv(B3.ARENA.gate(AP()),(R,t)=>B3.ARENA.gateFrame(R,t,0)),{col:[C_(-1.8,0,.55,5.6),C_(1.8,0,.55,5.6),B_(0,0,6.4,2.6,.9)]});
 H.def('witnesscairn','Ethopraxia','Witness Cairn','Stacked testimony stones, each carved with a different sign, under a lidded witness-eye.',M=>liv(B3.ARENA.cairn(AP()),(R,t)=>B3.ARENA.cairnFrame(R,t,.4)),{col:[C_(0,0,1.6,3.6)]});
 H.def('lexicrucible','Ethopraxia','Lexipact Crucible','The repair forge: a crucible of molten jade with broken seal-shards orbiting its core.',M=>liv(B3.ARENA.crucible(AP()),(R,t)=>B3.ARENA.crucibleFrame(R,t,0)),{col:[C_(0,0,1.2,2.4),B_(1.9,.9,1,.5,1.2),B_(-1.9,.9,.6,.5,1.4)]})}

/* ---------- enemies ---------- */
const NE3={
 oathhusk:{n:'Oathbound Husk',d:'An empty oath-knight shell that still marches after the person inside stopped keeping the promise. Heavy two-step swings.',mk:MK('husk',1.15),
  D:{hp:210,spd:2.7,r:.7,h:2.5,agr:18,leash:32,dmg:17,arm:28,hc:0xff8a3a,ai:'b3oath',heavy:1,reach:1.9,wind:.7,rec:1.2,hit:1.9,kb:9}},
 apprentice:{n:'Idle Apprentice',d:'An apprentice shell still holding the hammer it was handed. Crouches, then leaps in hammer-first.',mk:MK('apprentice',.95),
  D:{hp:84,spd:3.6,r:.5,h:1.8,agr:20,leash:34,dmg:13,hc:0xff8a3a,ai:'jumper',jr:12,jmin:3.6,land:2.2,jt:.6,crouch:.5,cdJ:2.4,kb:8,wave:1}},
 vowling:{n:'Vowling',d:'A little broken promise: a wax seal with one ember eye and paper wings. Circles you, then darts in.',mk:MK('vowling',1),
  D:{hp:40,spd:5.8,r:.4,h:1.3,agr:20,leash:34,dmg:9,hc:0xff8a3a,fly:1,ai:'fast',dash:13,dashT:.26,tele:.3,reach:.95,cdA:1.0,ring:4.5,dashR:8}},
 cantor:{n:'Mirror Cantor',d:'A hovering choir-priest with three masks. Every bolt it sings comes back as three.',mk:MK('cantor',1.2),
  D:{hp:96,spd:2.8,r:.55,h:2.6,agr:24,leash:36,dmg:10,hc:0xd78bff,fly:1,ai:'b3echo',lo:8,hi:14,draw:.7,rate:2.8,n:3,spread:.26,pspd:15,pcol:0xd78bff,psize:.18}},
 barker:{n:'Gilded Barker',d:'A market crier who sells the best version of you. Its mirror shield blocks 80% from the front: flank it.',mk:MK('barker',1.05),
  D:{hp:230,spd:2.6,r:.7,h:2.4,agr:18,leash:32,dmg:16,arm:30,hc:0xd78bff,ai:'b3mirror',sh:1,heavy:1,reach:1.9,wind:.65,rec:1.2,hit:1.9,kb:9}},
 murmur:{n:'Murmur',d:'A whisper with a face, trailing ink ribbons. Circles you and darts in to repeat what it heard.',mk:MK('murmur',1.3),
  D:{hp:44,spd:5.4,r:.42,h:1.6,agr:22,leash:34,dmg:9,hc:0xd78bff,fly:1,ai:'b3whisper',cdA:1.4}},
 ledgerwarden:{n:'Ledger Warden',d:'A magistrate who gives everyone the same verdict. Its ledger shield blocks from the front; every third gavel blow becomes an Absolute Verdict down a line.',mk:MK('warden',1.3),
  D:{hp:300,spd:2.1,r:.85,h:3.0,agr:16,leash:30,dmg:20,arm:45,hc:0xffe6a0,ai:'b3verdict',sh:1,heavy:1}},
 witnessmoth:{n:'Witness Moth',d:'A great moth that keeps what it saw. Circles high, swoops through you in a line and calls a flare down where you stand.',mk:MK('moth',1),
  D:{hp:70,spd:4.4,r:.6,h:1.6,agr:24,leash:36,dmg:12,hc:0x4dffc3,fly:1,ai:'b3swoop',cdA:2.6}},
 contrition:{n:'Contrition Golem',d:'A broken statue held together with gold. When hurt it kneels to mend: hit it hard while it kneels to break the mend and expose its cracks.',mk:MK('golem',1.1),
  D:{hp:420,spd:1.9,r:1.3,h:3.2,agr:15,leash:28,dmg:24,arm:40,hc:0x4dffc3,ai:'b3mend',heavy:1,reach:2.3,wind:.9,rec:1.6,hit:2.5,kb:12}}};
const BOSS3={
 promissor:{n:'Promissor, the Absent Maker',d:'Boss of Book III · Chapter I. The promise itself, grown huge and hollow: a door for a chest, an empty lantern for a head, a forge hammer that never got to strike.',mk:MK('promissor',2.1),
  D:{hp:1300,spd:2.6,r:1.5,h:4.6,agr:32,leash:90,dmg:28,arm:40,hc:0x4dffc3,boss:1,heavy:1,ai:'boss',name:'PROMISSOR, THE ABSENT MAKER',sub:'It promised to come. It never did.',moves:[['slam',3,{maxD:9}],['b3quake',2,{minD:4}],['b3keys',2,{minD:5}],['charge',1,{minD:8}],['b3door',1,{hp:.75,cd:16}],['nova',1,{hp:.45,cd:11}]]}},
 polyphon:{n:'Polyphon, the Grand Cantor',d:'Boss of Book III · Chapter II. The Echo Market’s choirmaster: seven masks, one voice, no witness. Sings volleys of echoes and blinks between mirrors.',mk:MK('polyphon',2.0),
  D:{hp:1200,spd:3.0,r:1.2,h:4.8,agr:32,leash:90,dmg:24,arm:24,hc:0xd78bff,boss:1,fly:1,ai:'boss',name:'POLYPHON, THE GRAND CANTOR',sub:'Everything it sings is repeated until it sounds true',moves:[['b3echofan',3,{maxD:24}],['b3chorus',2,{maxD:14}],['blink',2,{cd:6}],['rain',1],['b3clones',1,{hp:.7,cd:15}],['nova',1,{hp:.4,cd:12}]]}},
 aequivar:{n:'Aequivar, the Concordant',d:'Boss of Book III · Chapter III. A giant paladin demi-god forged by the yin and yang of the Corinthians: heaven down one side, hell down the other, the great axe Praxis in his hands. Below half health his fire side wakes.',mk:MK('aequivar',2.4),
  D:{hp:1800,spd:2.8,r:1.8,h:6.4,agr:34,leash:100,dmg:30,arm:45,hc:0xffb070,boss:1,heavy:1,ai:'boss',name:'AEQUIVAR, THE CONCORDANT',sub:'Perfect balance. No witnesses.',moves:[['b3cleave',3,{maxD:8}],['b3praxis',2,{minD:5}],['b3dive',2,{minD:7,cd:7}],['b3wheel',2],['b3balance',2,{hp:.5}],['b3verdict',1,{hp:.6,cd:22}],['nova',1,{hp:.35,cd:12}]]}}};
for(const[k,n]of Object.entries(Object.assign({},NE3,BOSS3))){const boss=!!BOSS3[k];H.NE[k]={n:n.n,d:n.d,mk:n.mk,D:n.D,boss};EDEF[k]=Object.assign({},n.D);H.ENB[k]=M=>n.mk();H.def(k,'Creatures',n.n,n.d,H.ENB[k],{});(boss?H.BOSS_KINDS:H.ENEMY_KINDS).push(k)}
/* summoned minions inside Book III chapters belong to the new realm */
const BOOK3_MIN={ch15:['vowling','apprentice'],ch16:['murmur','barker'],ch17:['witnessmoth','ledgerwarden']};
{const _s=spawnEnemy;spawnEnemy=function(kind,x,z,tag,key,opt){try{const m=S&&BOOK3_MIN[S.id];if(m&&(tag==='minion'||tag==='summon')){if(kind==='mutant'||kind==='razor')kind=m[0];else if(kind==='bulwark'||kind==='stalker')kind=m[1]}}catch(e){}return _s.call(this,kind,x,z,tag,key,opt)}}

/* ---------- chapters ---------- */
const FX3={garden:{fireflies:1,dust:0,mist:1,leaves:1,snow:0,ash:0,runes:0},foundry:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:1},pardon:{fireflies:0,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},trial:{fireflies:1,dust:1,mist:0,leaves:0,snow:0,ash:0,runes:1},concord:{fireflies:0,dust:1,mist:1,leaves:0,snow:0,ash:0,runes:1},atelier:{fireflies:1,dust:1,mist:0,leaves:0,snow:0,ash:0},echomarket:{fireflies:0,dust:0,mist:1,leaves:0,snow:0,ash:0,runes:1}};
const THEME={atelier:'atelier',echo:'echomarket',concord:'concord',garden:'garden',foundry:'foundry',pardon:'pardon',trial:'trial'};
ROMAN[15]='I';ROMAN[16]='II';ROMAN[17]='III';ROMAN[18]='IV';ROMAN[19]='V';ROMAN[20]='VI';ROMAN[21]='VII';
for(const c of B3.B3CH){const C={id:c.id,n:c.n,tier:c.tier,book:3,title:c.title,place:c.place,icon:c.icon,accent:c.accent,theme:THEME[c.theme],mood:c.mood,ground:c.ground,boss:c.boss,rec:c.rec,pool:c.pool.slice(),len:c.len,blurb:c.blurb,intro:c.intro,outro:c.outro,fx:FX3[THEME[c.theme]]};
 if(!CHI[C.id]){CHAPTERS.push(C);CHI[C.id]=C}
 const segs=[{t:'entry',npc:c.npc.map(n=>n.slice())},COR()];
 c.rooms.forEach((r,i)=>{const dress=THEME[r.dress]||r.dress;if(r.t==='boss')segs.push(BOS({kind:r.kind,hp:c.bossHp,tag:r.tag,dress,say:r.say}));
  else{const o={name:r.name,dress,g:r.g.map(x=>x.slice())};if(r.say)o.say=r.say;if(r.alt)o.alt=Object.assign({},r.alt);if(r.hz)o.hz=r.hz;if(r.chest)o.chest=r.chest;if(r.n)o.n=r.n;segs.push(r.t==='rift'?RFT(o):ARN(o));segs.push(COR())}});
 LAYOUT[c.id]={seed:c.seed,paint:c.paint,paintC:c.paintC,wall:c.wall,tag:c.theme,segs}}
const sc_=(A,R,rng,kinds,n,o)=>scatter(A,R,rng,kinds,n,o||{});
const rowsZ=(R,step)=>{const a=[];for(let z=R.z0+4;z<R.z1-4;z+=step)a.push(z);return a};
Object.assign(DRESS,{
 atelier(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,9)){A('lanternpost',R.x0+2.2,z,{r:Math.PI/2});A('lanternpost',R.x1-2.2,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['workbench','supplycrate','toolrack','vowpost','scaffold'],Math.round(ar/120),{minX:8});A('scaffold',o.i%2?-11:11,cz-3,{r:rng()*.6});A('vowpost',o.i%2?10:-10,cz+5);if(o.i%2===0)A('unkeptdoor',0,R.z0+3.5,{})},
 echomarket(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('mirrorstall',R.x0+2.6,z,{r:Math.PI/2});A('mirrorstall',R.x1-2.6,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['mirrorpillar','wordbanner','maskrack','lanternstring','brazier'],Math.round(ar/120),{minX:8});A('echobell',0,R.z0+3.5,{});A('mirrorpillar',o.i%2?-10:10,cz)},
 concord(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('marblecol',R.x0+2.5,z);A('corobelisk',R.x1-2.5,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['ledgerstack','ledgerstack','emberbloom','feathers','seraphstat'],Math.round(ar/110),{minX:8});A('grandscales',o.i%2?-10:10,cz-2);if(o.i===3)A('concordgate',0,R.z0+4,{});else if(o.i%2)A('witnesscairn',o.i%4===1?10:-10,cz+6);else A('lexicrucible',o.i%4===0?-10:10,cz+6)}});
Object.assign(DRESS,{
 garden(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('hedgewall',R.x0+2.4,z,{r:Math.PI/2});A('hedgewall',R.x1-2.4,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['testimonytree','gardenarch','hedgewall','lanternpost'],Math.round(ar/130),{minX:8});A('testimonytree',o.i%2?-10:10,cz-2);if(o.i===3)A('mutebell',0,R.z0+3.5,{});else if(o.i%2)A('witnesscairn',o.i%4===1?10:-10,cz+6);else A('gardenarch',0,R.z0+3.5,{})},
 foundry(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,11)){A('jadeforge',R.x0+2.6,z,{r:Math.PI/2});A('chaincrane',R.x1-2.4,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['anvilblock','supplycrate','anvilblock','toolrack'],Math.round(ar/120),{minX:8});A('mendbridge',o.i%2?-10:10,cz-2,{r:Math.PI/2});if(o.i%2===0)A('lexicrucible',o.i%4===0?-10:10,cz+6)},
 pardon(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('pardonbooth',R.x0+2.6,z,{r:Math.PI/2});A('stainedwindow',R.x1-1.6,z,{r:-Math.PI/2})}
  sc_(A,R,rng,['coinheap','waxaltar','ledgerstack','coinheap'],Math.round(ar/120),{minX:8});A('waxaltar',0,R.z0+3.5,{});A('coinheap',o.i%2?-10:10,cz)},
 trial(A,R,rng,o){const cz=(R.z0+R.z1)/2,ar=(R.x1-R.x0)*(R.z1-R.z0);for(const z of rowsZ(R,10)){A('revisionpillar',R.x0+2.5,z);A('revisionpillar',R.x1-2.5,z)}
  sc_(A,R,rng,['jurybench','grandscales','revisionpillar','testimonytree'],Math.round(ar/130),{minX:8});A('mendedscales',o.i%2?-10:10,cz-2);if(o.i===3)A('concordgate',0,R.z0+4,{});else A('jurybench',0,R.z0+3.5,{})}});
{const _g=genChapter;genChapter=function(C){const sc=_g.apply(this,arguments);try{if(C.book===3&&sc.quest)sc.quest.chapter='BOOK III · CHAPTER '+ROMAN[C.n]}catch(e){}return sc}}
(function(){const s=document.createElement('style');s.textContent='.cs-book.b3{color:#7dffd6;border-top:1px solid #ffffff22;margin-top:6px}';document.head.appendChild(s)})();
{const _r=renderChapters;renderChapters=function(){_r.apply(this,arguments);try{const el=$('chsel');const L=el.querySelector('.cs-list');if(!L)return;const c15=L.querySelector('[data-id="ch15"]');
  if(c15&&!L.querySelector('.cs-book.b3')){const h=document.createElement('div');h.className='cs-book b3';h.textContent='Book III · Ethopraxia · The Sembalist Perspective';L.insertBefore(h,c15)}
  const C=CHI[CSEL];if(C&&C.book===3){const k=el.querySelector('.cs-k');if(k)k.textContent='BOOK III · CHAPTER '+ROMAN[C.n];const b=el.querySelector('.cs-det button.pb[disabled]');if(b)b.textContent=C.n===15?'🔒 Finish Book II · Chapter VII to unlock':'🔒 Finish Book III · Chapter '+ROMAN[C.n-1]+' to unlock'}}catch(e){}}}
/* Book III's guide in the hub: Aequa Lis stands beside the chapters gate. The other Book III champions meet you inside the chapters,
   so any of them placed in the hub by an earlier version (v1.1.8–v1.2.0) are removed. */
{const B3H=['lexa','ethon','aequa','velis','rennick','mirelle','kael'];const _e=ensureChapters;ensureChapters=function(){const r=_e.apply(this,arguments);try{const hub=DB.scenes.hub;
 if(hub&&!hub.objs.some(o=>o.k==='npc'&&o.d&&o.d.hero==='aequa'&&o.d.b3v===3)){hub.objs=hub.objs.filter(o=>!(o.k==='npc'&&o.d&&B3H.includes(o.d.hero)));const A=adder(hub);
  const gt=hub.objs.find(o=>(o.k==='portal')&&o.d&&o.d.target==='ch1'),gx=gt?gt.x:0,gz=gt?gt.z:-33,x=gx-4.2,z=gz+2.8;
  A('npc',x,z,{r:Math.atan2(gx-x,(gz+14)-z),d:{hero:'aequa',name:'Aequa Lis',title:'The Even Hand',b3v:3,text:'Book III, Ethopraxia, waits through this gate: seven chapters, from the Unkept Door to the Concordant Trial. Everyone you will fight beside is somewhere along the way. Go on. I will keep the scales here.'}})}}catch(e){console.warn('[b3] hub',e)}return r}}

/* the title screen counts the new book */
{const fix=()=>{try{const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const R=[[/TWENTY-TWO CHAMPIONS/i,'Twenty-nine champions'],[/FOURTEEN CHAPTERS/i,'twenty-one chapters'],[/two books, fourteen chapters/i,'three books, twenty-one chapters'],[/the Rift and the rise of the Corinthians/i,'the Rift, the rise of the Corinthians and Ethopraxia'],[/BOOK II NOW LIVE/i,'Book III now live']];let n;while(n=W.nextNode()){let t=n.nodeValue,c=t;for(const[a,b]of R)if(a.test(t))t=t.replace(a,m=>m===m.toUpperCase()?b.toUpperCase():b);if(t!==c)n.nodeValue=t}}catch(e){}};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',fix);else fix();setTimeout(fix,1500);setTimeout(fix,5000)}
/* =====================================================================  CHAMPIONS · LEXA PACTWRIGHT & ETHON, THE UNSWORN WITNESS  */
const KEYS=['lexa','ethon'];
const JD=0x5effc8,GOLD=0xffc35a,INK=0x6a4ad0,COP=0xe7924e,EJ=0x7dffd6,EG=0xd4a548,LT=0xfff2c0;
H.CHK.push(...KEYS);
Object.assign(H.CHP,{lexa:Object.assign({},B3.PAL.lexa),ethon:Object.assign({},B3.PAL.ethon)});
for(const k of KEYS)for(const r of['leather','paper'])delete H.CHP[k][r];   /* extra roles are added by the builder, not the design palette */
Object.assign(H.HGT2,{lexa:1.9,ethon:2.0});
Object.assign(H.CHBUILD,{lexa:m=>B3.BUILD.lexa(withExtras(m,'lexa')),ethon:m=>B3.BUILD.ethon(withExtras(m,'ethon'))});
H.STANCE.lexa=Object.assign({},B3.ST.lexa);H.STANCE.ethon=Object.assign({},B3.ST.ethon);
Object.assign(H.LOCO,{lexa:{leg:.95,arm:.3,lean:.12,bob:.05},ethon:{leg:.85,arm:.25,lean:.1,bob:.04}});
const clipsOf=k=>{const o={};for(const[n,c]of Object.entries(B3.CL[k]))if(c.k)o[n]={k:c.k};return o};
H.CLX.lexa=Object.assign({},H.CLX.seraphine||{},clipsOf('lexa'));H.CLX.ethon=Object.assign({},H.CLX.leander||{},clipsOf('ethon'));
const ab=(c,id)=>{const a=c.ab.find(x=>x.id===id);return a};
const SPEC=(()=>{try{return null}catch(e){return null}})();
/* ---------- shared ---------- */
function chime(hi){try{sfx(hi?1320:990,.12,'sine',.03,hi?400:-200);sfx(hi?1980:1480,.1,'triangle',.015,0)}catch(e){}try{VX.snd('spellRelease')}catch(e){}}
function bellS(){try{sfx(660,.5,'sine',.04,-60);sfx(990,.4,'sine',.02,-40)}catch(e){}}
function boomS(){try{VX.snd('bigExp')}catch(e){}}
const inLine=(e,len,w)=>{const fx=Math.sin(P.face),fz=Math.cos(P.face),dx=e.x-P.x,dz=e.z-P.z,al=dx*fx+dz*fz,pe=Math.abs(dx*fz-dz*fx);return al>0&&al<len&&pe<w+(e.r||.5)};
const inCone=(e,len,deg)=>{const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>len+(e.r||.5)||d<.01)return d<1.2;const a=Math.abs(angd(P.face,FACE(dx,dz)));return a<deg*PI/360};
const slowE=(e,t,k)=>{e.slowT=Math.max(e.slowT||0,t);e.slowK=Math.max(e.slowK||0,k)};
/* ---------- LEXA · Kept Word: a cast earns one Commitment only when it actually damages a foe or restores missing health (max 3).
   At 3, the next ability is empowered and spends them all. */
const KW={n:0,t:0};
function kwGain(tok,n){if(!iam('lexa')||!n||(tok&&tok.g))return;if(tok)tok.g=1;KW.n=Math.min(3,KW.n+1);KW.t=TIME;try{sparks.ring(P.x,P.y+1.2,P.z,KW.n>=3?GOLD:JD,14,1.2,.2,.4);if(KW.n>=3)chime(true)}catch(e){}}
function kwTake(){if(KW.n>=3){KW.n=0;try{fxRing(GOLD,2.4,.5)}catch(e){}return true}return false}
const healEff=n=>{const before=P.hp;healP(n);return P.hp>before};
const lxCombo=[AX('quill-bolt',.46,.5,()=>{proj({sp:30,life:.75,dmg:9*P.mm,col:JD,size:.16,kb:2,aim:1,mag:1});chime(false)}),
 AX('seal-bolt',.48,.52,()=>{proj({sp:30,life:.75,dmg:10*P.mm,col:COP,size:.18,kb:2,aim:1,mag:1});chime(false)}),
 AX('closed-clause',.65,.55,()=>{proj({sp:28,life:.8,dmg:15*P.mm,col:JD,size:.28,kb:4,aim:1,mag:1,pierce:1,big:1});chime(true)},{cancel:.7})];
let BEACON=null;
KITS.lexa={name:'Lexa Pactwright',role:'Pactwright · Support Artificer',desc:'A young copper-braided artificer who keeps promises by building them. Writes with the Pactquill and casts from an open Codex: Binding Clause, Promise Ward, Restoration Matrix, Revised Path, Pact Beacon and Grand Amendment. Passive Kept Word: a cast that really damages a foe or restores missing health earns a Commitment; at three, the next ability is empowered.',
 st:ST(145,18,12,29,1.02,1.0),mana:125,mrate:10,imp:'impactMagic',block:{parry:.22,cd:.65},combo:lxCombo,
 ab:[
  AB('bind','Binding Clause',7,'⟿','#5effc8','Write a 14m seal-line: 22 damage and a 35% slow for 2s to every foe on it. Empowered: roots them for 0.8s instead.','binding-clause',.65,[[.49,()=>{const emp=kwTake(),tok={};const L=ENEM.filter(e=>liveE(e)&&inLine(e,14,.75));
    const n=lineHit(14,1.5,22*P.mm,{mag:1,kb:2,col:JD});for(const e of L){if(emp)e.stun=Math.max(e.stun||0,e.boss?.3:.8);else slowE(e,2,.35)}kwGain(tok,n||L.length);
    for(let i=1;i<=7;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;TM(i*.03,()=>{try{VX.circle(x,z,.8,.5,emp?GOLD:JD,'guard',gY(x,z))}catch(e){}})}slashFx('t',JD,7);chime(true)}]],{mp:18}),
  AB('ward','Promise Ward',12,'◍','#ffc35a','Ward yourself for 3s (damage and knockback taken cut sharply). Empowered: lasts 4s and restores 10 × magic health.','promise-ward',.7,[[.4,()=>{const emp=kwTake();startWard(emp?4:3,GOLD);fxRing(GOLD,2,.6);if(emp)healP(10*P.mm);bellS()}]],{mp:24}),
  AB('matrix','Restoration Matrix',14,'✚','#5effc8','Place a 3m repair field within 12m for 4s. While you stand in it you regain 8 × magic health each second (missing health only). Empowered: the first pulse lands at once.','restoration-matrix',.9,[[.44,()=>{const emp=kwTake(),tok={},t=aimGround(12,5),x=t.x,z=t.z,mm=P.mm;
    const pulse=()=>{if(Math.hypot(P.x-x,P.z-z)<3.4&&healEff(8*mm))kwGain(tok,1);try{VX.wave(x,z,JD,.8,gY(x,z))}catch(e){}};
    zone2({x,z,r:3,T:4,tick:1,col:JD,tickFn:pulse,frame:()=>{if(Math.random()<.5)try{VX.puff('glow',v3(x+(Math.random()-.5)*4,gY(x,z)+.2,z+(Math.random()-.5)*4),v3(0,2,0),.6,.3,.1,JD,.7)}catch(e){}}});if(emp)pulse();pillarFx(x,z,JD,2)}]],{mp:30}),
  AB('revise','Revised Path',8,'↷','#6a4ad0','Dash 6m toward your aim and leave an ink trail that slows foes 30% for 2s. Empowered: you are warded for 1s as you land.','revised-path',.48,[[.2,()=>{const emp=kwTake(),x0=P.x,z0=P.z,f=P.face;dashP(6,.22,{trail:INK});
    for(let i=1;i<=3;i++){const x=x0+Math.sin(f)*i*1.6,z=z0+Math.cos(f)*i*1.6;zone2({x,z,r:1.4,T:2,tick:.25,col:INK,tickFn:()=>{for(const e of ENEM)if(liveE(e)&&inR(e,x,z,1.4))slowE(e,.6,.3)}})}if(emp)startWard(1,INK);chime(false)}]],{mp:16}),
  AB('beacon','Pact Beacon',16,'✧','#5effc8','Place a beacon within 10m for 8s. Every 2s it pulses: 6 × magic damage to foes within 4m, and 6 × magic healing if you are inside. One beacon at a time. Empowered: lasts 10s.','pact-beacon',.85,[[.53,()=>{const emp=kwTake(),tok={},t=aimGround(10,6),x=t.x,z=t.z,mm=P.mm,y=gY(x,z);
    if(BEACON&&BEACON.g)try{RT.root.remove(BEACON.g)}catch(e){}const g=new THREE.Group();g.position.set(x,y,z);const m1=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,1.6,6),new THREE.MeshStandardMaterial({color:COP,metalness:.7,roughness:.3,flatShading:true}));m1.position.y=.8;
    const c=new THREE.Mesh(new THREE.OctahedronGeometry(.3),new THREE.MeshBasicMaterial({color:JD}));c.position.y=1.9;g.add(m1,c,halo(JD,2.2,0,1.9,0,.6));RT.root.add(g);const me={g};BEACON=me;
    zone2({x,z,r:4,T:emp?10:8,tick:2,col:JD,tickFn:()=>{const sv=P.mm;P.mm=mm;const n=aoe(x,z,4,6*P.mm,{mag:1,kb:1,col:JD,silent:1});P.mm=sv;let h=0;if(Math.hypot(P.x-x,P.z-z)<4.4)h=healEff(6*mm)?1:0;kwGain(tok,(n||0)+h);try{VX.wave(x,z,JD,1,y);sparks.ring(x,y+1.9,z,JD,16,3,.25,.4)}catch(e){}},
     frame:(dt)=>{c.rotation.y+=dt*2;c.position.y=1.9+Math.sin(TIME*3)*.1},end:()=>{if(BEACON===me){try{RT.root.remove(g)}catch(e){}BEACON=null}}});chime(true)}]],{mp:28}),
  AB('amend','Grand Amendment',24,'❖','#ffc35a','Unfold the Codex into a 6m amendment seal: 36 × magic damage to foes and 32 × magic healing for you. Empowered: also wards you for 1.5s.','grand-amendment',1.45,[[.54,()=>{const emp=kwTake(),tok={},x=P.x,z=P.z;slamFx(x,z,GOLD,6);slamFx(x,z,JD,4);
    try{VX.explode(v3(x,P.y+.8,z),2.6,GOLD,true,true)}catch(e){}const n=aoe(x,z,6,36*P.mm,{mag:1,kb:8,stun:.5,big:1,col:GOLD});const h=healEff(32*P.mm);kwGain(tok,(n||0)+(h?1:0));if(emp)startWard(1.5,GOLD);shake(.5);HS=Math.max(HS,.06);boomS();bellS()}]],{mp:45,armor:1})]};
/* ---------- ETHON · Confirmed Account: an ability's direct hit marks the foe for 4s. The next basic-chain finisher against a marked foe
   adds 8 × magic damage and restores 4 mana, then spends the mark (once per second). */
const mark=e=>{e.ethM=TIME+4;try{sparks.emit(e.x,e.y+(e.h||2)*.9,e.z,EJ,6,2,.2,.35,0)}catch(x){}};
let finCd=0;
function finisher(){const L=ENEM.filter(e=>liveE(e)&&inLine(e,3.6,1.2));lineHit(3.6,1.2,18*P.pm,{kb:6,stun:.3,col:EJ});slashFx('t',EJ,3.4);
 if(TIME>finCd)for(const e of L)if((e.ethM||0)>TIME){e.ethM=0;hitE(e,8*P.mm,{mag:1,col:EG});P.mana=Math.min(P.mmax||P.mana,P.mana+4);finCd=TIME+1;try{pillarFx(e.x,e.z,EG,1.2);bellS()}catch(x){}break}}
const etCombo=[AX('outer-sweep',.5,.5,()=>{melee(10,{type:'h',r:3,arc:110,kb:2,lunge:1.5,col:EJ});try{VX.snd('blade')}catch(e){}}),
 AX('returning-edge',.53,.51,()=>{melee(11,{type:'h',flip:1,r:3,arc:110,kb:2,lunge:1,col:EG});try{VX.snd('blade')}catch(e){}}),
 AX('attested-finish',.7,.55,()=>{finisher();try{VX.snd('bladeHeavy')}catch(e){}},{cancel:.72})];
KITS.ethon={name:'Ethon, the Unsworn Witness',role:'Witness Sentinel · Polearm & Lantern',desc:'A traveling sentinel who will not swear to anything they did not see. Sweeps a long testimony glaive and carries a caged memory lantern: Attesting Thrust, Witness Lantern, Countertestimony, Bearing Step, Unbroken Record and Testament of the Unsworn. Passive Confirmed Account: abilities mark foes; your third basic strike cashes the mark for bonus damage and mana.',
 st:ST(185,26,22,20,1.02,.98),mana:110,mrate:9,imp:'impactSteel',block:{parry:.25,cd:.65},combo:etCombo,
 ab:[
  AB('thrust','Attesting Thrust',6,'➶','#d4a548','Thrust through a 3.8m line for 26 damage with knockback. Direct hits apply Confirmed Account.','attesting-thrust',.65,[[.5,()=>{const L=ENEM.filter(e=>liveE(e)&&inLine(e,3.8,.5));lineHit(3.8,1,26*P.pm,{kb:8,stun:.3,col:EG});for(const e of L)mark(e);slashFx('t',EG,4);try{VX.snd('bladeHeavy')}catch(e){}}]],{mp:14}),
  AB('lantern','Witness Lantern',12,'☼','#7dffd6','Send a spectral copy of your lantern to a point within 12m for 6s. While you stand within 5m of it you take 15% less damage, and foes inside are marked.','witness-lantern',.8,[[.45,()=>{const t=aimGround(12,7),x=t.x,z=t.z,y=gY(x,z);const g=new THREE.Group();g.position.set(x,y+2.2,z);const c=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:EJ}));g.add(c,halo(EJ,3.2,0,0,0,.6));RT.root.add(g);pillarFx(x,z,EJ,2);
    zone2({x,z,r:5,T:6,tick:.5,col:EJ,tickFn:()=>{if(Math.hypot(P.x-x,P.z-z)<5)P.ethDR=TIME+.6;for(const e of ENEM)if(liveE(e)&&inR(e,x,z,5)&&!((e.ethM||0)>TIME))mark(e)},frame:dt=>{c.rotation.y+=dt*2;g.position.y=y+2.2+Math.sin(TIME*2)*.15},end:()=>{try{RT.root.remove(g)}catch(e){}}});bellS()}]],{mp:24}),
  AB('counter','Countertestimony',10,'⛉','#d4a548','Brace for a moment. If a foe strikes you from the front during the brace, the blow is turned aside and your lantern answers: 18 × magic damage in 3.5m and a short stun. A miss gives no counter.','countertestimony',.95,[[.13,()=>{P.ethBrace=TIME+.32;try{VX.circle(P.x,P.z,1.4,.35,EG,'guard',P.y)}catch(e){}}]],{mp:18}),
  AB('step','Bearing Step',7,'⇥','#7dffd6','Drive 5m forward with the glaive (a short dodge window), then sweep for 18 damage in 2.2m.','bearing-step',.55,[[.18,()=>{dashP(5,.2,{inv:.2,trail:EJ});TM(.24,()=>{const L=ENEM.filter(e=>liveE(e)&&inR(e,P.x,P.z,2.2));aoe(P.x,P.z,2.2,18*P.pm,{kb:5,col:EJ});for(const e of L)mark(e);slashFx('h',EJ,2.4);try{VX.snd('blade')}catch(e){}})}]],{mp:16}),
  AB('record','Unbroken Record',16,'◭','#fff2c0','Lift the lantern and cast a 12m cone of testimony: 24 × magic damage, a 35% slow for 2s, and marks every foe it touches.','unbroken-record',1.0,[[.48,()=>{const L=ENEM.filter(e=>liveE(e)&&inCone(e,12,70));cone(12,70,24*P.mm,{mag:1,kb:3,col:LT});for(const e of L){slowE(e,2,.35);mark(e)}
    for(let i=1;i<=6;i++){const r=i*2;TM(i*.04,()=>{for(const s of[-1,0,1]){const a=P.face+s*.45*(i/6),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;try{VX.puff('flare',v3(x,gY(x,z)+1,z),v3(0,1,0),.4,.6+i*.1,.2,LT,.7)}catch(e){}}})}bellS()}]],{mp:28}),
  AB('testament','Testament of the Unsworn',24,'✺','#7dffd6','Plant the glaive and raise the lantern: a 6m pulse deals 36 × magic damage, marks every foe hit, and wards you for 4s.','testament-unsworn',1.6,[[.56,()=>{const x=P.x,z=P.z,L=ENEM.filter(e=>liveE(e)&&inR(e,x,z,6));slamFx(x,z,EJ,6);pillarFx(x,z,LT,3);try{VX.explode(v3(x,P.y+1,z),2.6,EJ,true,true)}catch(e){}
    aoe(x,z,6,36*P.mm,{mag:1,kb:9,stun:.6,big:1,col:EJ});for(const e of L)mark(e);startWard(4,EJ);shake(.5);HS=Math.max(HS,.06);boomS();bellS()}]],{mp:40,armor:1})]};
for(const k of KEYS){const K=KITS[k];K.key=k;try{NEWK.push(k)}catch(e){}}
try{Object.assign(TRK,{lexa:['tip','tipL'],ethon:['tip']})}catch(e){}
try{AKF.push('ethBrace','ethDR')}catch(e){}
/* Countertestimony and the lantern's ward: the only engine hook Ethon needs */
{const _h=hurtPlayer;hurtPlayer=function(dmg,sx,sz,kb,unblock){try{if(iam('ethon')&&!P.dead){
  if(TIME<(P.ethBrace||0)){const a=Math.abs(angd(P.face,FACE((sx||P.x)-P.x,(sz||P.z)-P.z)));if(a<1.6){P.ethBrace=0;P.inv=Math.max(P.inv,.35);const L=ENEM.filter(e=>liveE(e)&&inR(e,P.x,P.z,3.5));
    aoe(P.x,P.z,3.5,18*P.mm,{mag:1,kb:7,stun:.65,col:EG});for(const e of L)mark(e);fxRing(EG,3.5,.5);try{VX.explode(v3(P.x,P.y+1.2,P.z),1.6,LT,false,true)}catch(e){}bellS();return false}}
  if(TIME<(P.ethDR||0))dmg*=.85}}catch(e){}return _h.call(this,dmg,sx,sz,kb,unblock)}}
/* per frame: Lexa's Commitments circle her, and her Codex opens while she casts */
{const _u=updKit2;updKit2=function(dt){_u(dt);try{if(iam('lexa')&&HR){if(HR.codex){const k=P.act?1+Math.min(2,(P.act.t||0)*3):1;for(const p of HR.codex.userData.pages)p.userData.k=k;const[L,R]=HR.codex.userData.covers;const a=P.act?.6:.18;L.rotation.z+=(a-L.rotation.z)*Math.min(1,dt*8);R.rotation.z=-L.rotation.z}
  if(KW.n>0&&Math.random()<dt*10*KW.n){const a=TIME*3+Math.random()*6.28;try{VX.puff('spark',v3(P.x+Math.cos(a)*.7,P.y+1.1+Math.random()*.4,P.z+Math.sin(a)*.7),v3(0,.6,0),.4,.18,.05,KW.n>=3?GOLD:JD,.9)}catch(e){}}}
 if(iam('ethon')&&TIME<(P.ethBrace||0)&&Math.random()<dt*20)try{sparks.emit(P.x,P.y+1.2,P.z,EG,2,2,.15,.3,0)}catch(e){}}catch(e){}}}
{const _k=killKit2;killKit2=function(){_k();try{KW.n=0;P.ethBrace=0;P.ethDR=0;if(BEACON&&BEACON.g){RT.root.remove(BEACON.g);BEACON=null}}catch(e){}}}
/* ---------- registration in the other tables ---------- */
try{STORDER.push(...KEYS)}catch(e){}
try{HERO_BASES.push(...KEYS)}catch(e){}
try{Object.assign(UNL.PRICE,{lexa:1000,ethon:1000})}catch(e){}
try{Object.assign(AKS,{lexa:{rng:12},ethon:{rng:3}})}catch(e){}
try{Object.assign(AKAI,{lexa:[['amend',c=>c.n6>=3||c.pm<.45||c.boss],['ward',c=>c.pm<.6],['matrix',c=>c.pm<.75],['beacon',c=>c.n9>=2],['bind',c=>c.g<14],['revise',c=>c.g<3]],
 ethon:[['counter',c=>c.g<3&&c.pm<.7],['testament',c=>c.n6>=3||c.boss],['record',c=>c.n9>=2],['lantern',c=>c.nT>=2],['thrust',c=>c.g<4],['step',c=>c.g>4&&c.g<9]]})}catch(e){}
try{Object.assign(ALR,{lexa:{t:'r',sp:'heal',col:JD,hpm:.9,dmm:1.0},ethon:{t:'m',sp:'slam',col:EJ,hpm:1.15,dmm:1.05}})}catch(e){}
try{Object.assign(NPCD,{
 lexa:{g:["Lexa pushes her goggles up and grins, a little too fast. “Hi! I fix things. I promise things too. I am trying to get better at doing both in the right order.”","“I used to say yes to everything. Now I say yes to the next hinge, the next bolt, the next honest day.”"],r:["“You came back. Good. Not everyone does.”"],w:["“I’ll keep you standing. That one I can promise.”"],t:[["What is a Commitment?",["“Every time something I do actually helps, I keep it. Three kept things, and the next one counts double.”"]],["What happened in the Commons?",["“I promised more than I could build. People waited. Ethon was one of them. I owe them the truth, and then the work.”"]]],p:["“Artificers need materials. Stars will do.”"],h:["“Then let’s build something that stays built.”"],f:["“Our pact holds. I wrote it small on purpose.”"],n:["“Not yet. Come back when the tithe is ready.”"]},
 ethon:{g:["Ethon lifts the lantern and looks at you for a long moment before speaking. “I won’t swear to anything I didn’t see. So tell me what you saw.”","“People keep asking me to forgive. I tell them I’m still deciding what happened.”"],r:["“You came back. I noticed.”"],w:["“I’ll hold the line. Mark them, and I’ll finish it.”"],t:[["Why the lantern?",["“It remembers what it lit. That’s more than most songs do.”"]],["Do you forgive Lexa?",["“That’s mine to decide, and I haven’t. She’s doing the work. I’m watching.”"]]],p:["“A witness travels light, but not for free. Stars.”"],h:["“Then I’ll walk with you, and I’ll tell it as it was.”"],f:["“What we agreed stands. I saw it.”"],n:["“Not yet.”"]}})}catch(e){}
try{const A=TRAIN.A;const yard=(H2,id,name,x,z,n)=>{H2.dummies(id,name,x,z,n,{col:1,span:20,r:12});H2.lbl(name.toUpperCase()+' · free practice',x,z+9,3.4)};
 A.lexa={title:'The Commons Bench',theme:'atelier',mood:'dusk',ground:'stone',dps:[200,360,560],fx:FX3.atelier,
  blurb:'A support artificer: land real hits and real heals to bank Commitments, then spend all three on an empowered ability.',
  learn:['Only casts that really damage or heal earn a Commitment: aim Binding Clause through the pack.','Stand in your Restoration Matrix and Pact Beacon to keep healing between pulls.','At three Commitments, empower Grand Amendment or Binding Clause (it roots).'],
  build(H2){yard(H2,'bench','Commons Bench',-40,-14,5);H2.trial('clause','Binding Clause','Line them up and bind them.',40,-14,[{k:'mutant',n:10,ring:8},{k:'razor',n:3,ring:11}],[18,28,44],{r:15});
   H2.trial('amend','Grand Amendment','Hold the line with wards and beacons, then amend.',-40,24,[{k:'mutant',n:12,ring:7},{k:'brute',n:2,ring:5}],[22,34,52],{r:14})}};
 A.ethon={title:'The Witness Steps',theme:'echomarket',mood:'night',ground:'stone',dps:[240,420,660],fx:FX3.echomarket,
  blurb:'A polearm sentinel: abilities mark foes and your third basic strike cashes the mark for bonus damage and mana.',
  learn:['Mark with Attesting Thrust, Unbroken Record or Bearing Step, then finish with your third basic strike.','Countertestimony only answers a blow from the front: brace just before a hit lands.','Fight inside your Witness Lantern to take less damage.'],
  build(H2){yard(H2,'steps','Witness Steps',-40,-14,5);H2.trial('record','Unbroken Record','Mark the crowd with the lantern, then finish them.',40,-14,[{k:'mutant',n:10,ring:8},{k:'razor',n:3,ring:11}],[20,30,46],{r:15});
   H2.trial('testament','Testament','Stand your ground and plant the glaive.',-40,24,[{k:'mutant',n:12,ring:7},{k:'brute',n:2,ring:5}],[24,36,56],{r:14})}}}catch(e){console.warn('[b3] training',e)}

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
/* =====================================================================  FIVE NEW BOOK III CHAMPIONS · effects  (metadata, models and clips come from the shared model pack: B3.B3K) */
const K5=['velis','rennick','mirelle','aequa','kael'];
const SKY=0x7fd8ff,BRS=0xd9a441,AMB=0xffb347,CU=0xc8783c,MINT=0x6fffe0,SLV=0xe6ecf8,LEAF=0x9dff6a,GLD=0xd9b44a,EMB=0xffd27a,BRZ=0xb8823a;
const SIM={velis:'talos',rennick:'talos',mirelle:'leander',aequa:'seraphine',kael:'fenn'};
H.CHK.push(...K5);
for(const k of K5){const p=Object.assign({},B3.PAL[k]);for(const r of['leather','wood','paper'])delete p[r];H.CHP[k]=p;H.CHBUILD[k]=m=>B3.BUILD[k](withExtras(m,k));H.STANCE[k]=Object.assign({},B3.ST[k]);
 H.CLX[k]=Object.assign({},H.CLX[SIM[k]]||{});}
Object.assign(H.HGT2,{velis:2.0,rennick:1.9,mirelle:1.82,aequa:2.0,kael:1.9});
Object.assign(H.LOCO,{velis:{leg:.85,arm:.3,lean:.1,bob:.05},rennick:{leg:.75,arm:.25,lean:.08,bob:.05},mirelle:{leg:1.05,arm:.3,lean:.2,bob:.05},aequa:{leg:.85,arm:.3,lean:.08,bob:.04},kael:{leg:1.0,arm:.3,lean:.15,bob:.05}});
const mkAB=(k,id,fn,o)=>{const a=B3.B3K[k].ab.find(x=>x.id===id);return AB(a.id,a.name,a.cd,a.icon,a.col,a.desc,a.clip,a.d0,[[a.rel,fn]],Object.assign({mp:a.mp},o||{}))};
const kitBase=(k,imp,block)=>{const D=B3.B3K[k];return{name:D.name,role:D.title+' · '+D.role.split(' · ').pop(),desc:D.name+', '+D.title+'. '+D.lex+' Passive '+D.passive.name+': '+D.passive.description,st:ST(...D.st),mana:D.mana,mrate:D.mrate,imp,block:block||{parry:.22,cd:.65}}};
const near=(x,z,r)=>ENEM.filter(e=>liveE(e)&&inR(e,x,z,r));
const pullE=(e,x,z,sp)=>{const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz)||1;const s=sp*(e.boss?.25:1);e.kx+=dx/d*s;e.kz+=dz/d*s};
const ringS=(f,d)=>{try{sfx(f,d||.4,'sine',.05,-f*.3);sfx(f*1.5,d||.3,'triangle',.02,0)}catch(e){}};
/* ---------- VELIS · Frank Word ---------- */
const frank=()=>{const n=cone(5,90,12*P.pm,{kb:7,stun:.3,col:SKY});slashFx('v',SKY,4);ringS(520,.6);if(TIME<(P.vHarbor||0))healP(P.max*.02);return n};
KITS.velis=Object.assign(kitBase('velis','impactSteel',{parry:.25,cd:.7}),{combo:[AX('slashR',.48,.5,()=>{melee(13,{r:3,arc:130,kb:4,col:SKY});ringS(330,.2)}),AX('slashL',.5,.5,()=>{melee(14,{r:3,arc:130,kb:4,flip:1,col:BRS});ringS(370,.2)}),AX('chop',.66,.55,()=>{melee(18,{type:'v',r:3.2,arc:110,kb:6,stun:.3,big:1,col:SKY});frank()},{cancel:.72})],
 ab:[mkAB('velis','plain',()=>{const L=ENEM.filter(e=>liveE(e)&&inCone(e,7,70));cone(7,70,24*P.pm,{kb:5,stun:.8,col:SKY});for(let i=1;i<=4;i++){const x=P.x+Math.sin(P.face)*i*1.6,z=P.z+Math.cos(P.face)*i*1.6;TM(i*.04,()=>{try{VX.puff('flare',v3(x,gY(x,z)+1.2,z),v3(0,.5,0),.35,.6+i*.25,.2,SKY,.6)}catch(e){}})}ringS(440,.7)}),
  mkAB('velis','harbor',()=>{startWard(4,BRS);P.vHarbor=TIME+4;fxRing(BRS,2.4,.6);ringS(660,.8)}),
  mkAB('velis','peal',()=>{const t=aimGround(8,5),dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz);P.face=FACE(dx,dz);P.vy=8;P.grounded=false;dashP(Math.max(1,d),.42,{});TM(.45,()=>{aoe(P.x,P.z,4,30*P.pm,{kb:8,stun:.6,big:1,col:SKY});slamFx(P.x,P.z,SKY,4);shake(.45);ringS(260,.8)})}),
  mkAB('velis','hear',()=>{for(const e of near(P.x,P.z,8)){pullE(e,P.x,P.z,16);e.aggro=true}P.vHear=TIME+3;fxRing(BRS,8,.6);ringS(300,.9)}),
  mkAB('velis','line',()=>{const pm=P.pm,hit=(d)=>{const sv=P.pm;P.pm=pm;lineHit(16,1.5,d*P.pm,{kb:4,col:SKY});P.pm=sv;for(let i=1;i<=8;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;try{VX.circle(x,z,.9,.4,SKY,'guard',gY(x,z))}catch(e){}}ringS(400,.5)};hit(30);TM(.4,()=>hit(18));TM(.8,()=>hit(18))}),
  mkAB('velis','unmuted',()=>{const x=P.x,z=P.z,pm=P.pm;[[0,26],[.4,26],[.8,40]].forEach(([t,d],i)=>TM(t,()=>{const sv=P.pm;P.pm=pm;aoe(x,z,9,d*P.pm,{kb:6+i*3,stun:.3,big:1,col:i===2?BRS:SKY});P.pm=sv;slamFx(x,z,i===2?BRS:SKY,9);shake(.35+i*.15);ringS(220+i*110,1)}))},{armor:1})]});
/* ---------- RENNICK · Owed Repair ---------- */
P.rRep=P.rRep||0;const spendRep=()=>{const r=P.rRep||0;if(r>0){healP(P.max*.004*r);P.rRep=0;try{sparks.ring(P.x,P.y+1,P.z,AMB,18,3,.25,.4)}catch(e){}}};
const hookFirst=(len,w)=>{let b=null,bd=1e9;for(const e of ENEM)if(liveE(e)&&inLine(e,len,w)){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;b=e}}return b};
let PLANK=null;
KITS.rennick=Object.assign(kitBase('rennick','impactSteel',{parry:.25,cd:.7}),{combo:[AX('slashR',.55,.5,()=>{melee(14,{r:3.2,arc:140,kb:5,col:CU})}),AX('slashL',.55,.5,()=>{melee(15,{r:3.2,arc:140,kb:5,flip:1,col:AMB})}),AX('chop',.75,.55,()=>{melee(20,{type:'v',r:3,arc:100,kb:7,stun:.3,big:1,col:AMB});aoe(P.x+Math.sin(P.face)*2,P.z+Math.cos(P.face)*2,2.5,8*P.pm,{kb:3,col:AMB,silent:1});slamFx(P.x+Math.sin(P.face)*2,P.z+Math.cos(P.face)*2,AMB,2.5)},{cancel:.72})],
 ab:[mkAB('rennick','hook',()=>{const e=hookFirst(12,.7);for(let i=1;i<=6;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;TM(i*.03,()=>{try{sparks.emit(x,gY(x,z)+1,z,AMB,3,2,.2,.3,0)}catch(x){}})}if(e){hitE(e,22*P.pm,{kb:0,col:AMB});const d=Math.hypot(P.x-e.x,P.z-e.z);if(!e.boss){e.kx+=(P.x-e.x)/d*Math.min(30,d*3.2);e.kz+=(P.z-e.z)/d*Math.min(30,d*3.2);e.stun=Math.max(e.stun||0,.6)}else e.stun=Math.max(e.stun||0,.2)}try{VX.snd('blade')}catch(x){}}),
  mkAB('rennick','plank',()=>{startWard(5,CU);cone(4,120,10*P.pm,{kb:14,col:CU});const g=new THREE.Group(),f=P.face;for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,1.8,.15),new THREE.MeshStandardMaterial({color:0x6a4428,flatShading:true}));b.position.set((i-2)*.52,.9,0);b.rotation.z=(i%2?.05:-.05);g.add(b)}g.position.set(P.x+Math.sin(f)*2,P.y,P.z+Math.cos(f)*2);g.rotation.y=f;RT.root.add(g);if(PLANK)try{RT.root.remove(PLANK)}catch(e){}PLANK=g;TM(5,()=>{if(PLANK===g){RT.root.remove(g);PLANK=null}});shake(.3)}),
  mkAB('rennick','rivet',()=>{aoe(P.x,P.z,3.5,26*P.pm,{kb:6,stun:1,big:1,col:AMB});slamFx(P.x,P.z,AMB,3.5);spendRep();shake(.4)}),
  mkAB('rennick','tow',()=>{const t=aimGround(10,8),dx=t.x-P.x,dz=t.z-P.z,d=Math.max(2,Math.hypot(dx,dz));P.face=FACE(dx,dz);dashP(d,.3,{dmg:16*P.pm,r:1.8,trail:AMB,inv:.15})}),
  mkAB('rennick','keel',()=>{const pm=P.pm;for(let i=0;i<10;i++)TM(i*.25,()=>{if(!iam('rennick'))return;const sv=P.pm;P.pm=pm;for(const e of near(P.x,P.z,4))pullE(e,P.x,P.z,5);aoe(P.x,P.z,4,10*P.pm,{kb:0,col:CU,silent:i>0});P.pm=sv;try{sparks.ring(P.x,P.y+1,P.z,i%2?CU:AMB,14,4,.2,.3)}catch(e){}})},{armor:1}),
  mkAB('rennick','span',()=>{const x0=P.x,z0=P.z,f=P.face;lineHit(14,2,40*P.pm,{kb:6,stun:.4,big:1,col:AMB});for(let i=1;i<=7;i++){const x=x0+Math.sin(f)*i*2,z=z0+Math.cos(f)*i*2;TM(i*.04,()=>pillarFx(x,z,AMB,1));zone2({x,z,r:1.6,T:5,tick:.5,col:AMB,tickFn:()=>{if(Math.hypot(P.x-x,P.z-z)<1.8)startWard(.6,AMB)}})}spendRep();shake(.5)},{armor:1})]});
/* ---------- MIRELLE · Carried Vow ---------- */
const vowM=()=>{if((P.mVow||0)>0){P.mVow--;return 1.4}return 1};
const keptHit=n=>{if(TIME<(P.mKept||0)&&n)P.mana=Math.min(P.mmax||P.mana+99,P.mana+2*n)};
const glaiveC=[AX('slashR',.5,.5,()=>{keptHit(melee(12*vowM(),{r:3.4,arc:120,kb:3,col:MINT})||0)}),AX('slashL',.5,.5,()=>{keptHit(melee(12*vowM(),{r:3.4,arc:120,kb:3,flip:1,col:SLV})||0)}),AX('thrust',.6,.5,()=>{keptHit(lineHit(4.2,1.1,18*vowM()*P.pm,{kb:5,col:MINT})||0);slashFx('t',MINT,4)},{cancel:.7})];
const twinC=[AX('slashR',.32,.5,()=>{keptHit(melee(9*vowM(),{r:2.4,arc:110,kb:2,col:MINT})||0)}),AX('slashL',.32,.5,()=>{keptHit(melee(9*vowM(),{r:2.4,arc:110,kb:2,flip:1,col:SLV})||0)}),AX('spin',.45,.5,()=>{keptHit(aoe(P.x,P.z,2.6,14*vowM()*P.pm,{kb:4,col:MINT})||0);fxRing(MINT,2.6,.4)},{cancel:.7})];
function swapForm(){P.mForm=P.mForm==='twin'?'glaive':'twin';KITS.mirelle.combo=P.mForm==='twin'?twinC:glaiveC;P.mVow=2;try{B3.setForm(HR,P.mForm);sparks.ring(P.x,P.y+1,P.z,MINT,16,3,.25,.4)}catch(e){}if(TIME<(P.mKept||0))aoe(P.x,P.z,3,16*P.pm,{kb:4,col:MINT});ringS(780,.25)}
KITS.mirelle=Object.assign(kitBase('mirelle','impactSteel',{parry:.24,cd:.6}),{combo:glaiveC,_glaive:glaiveC,_twin:twinC,
 ab:[mkAB('mirelle','cross',()=>{swapForm();dashP(5,.2,{dmg:18*P.pm,r:1.8,trail:MINT,inv:.2})}),
  mkAB('mirelle','line',()=>{const f=P.face,cx=P.x+Math.sin(f)*3,cz=P.z+Math.cos(f)*3,lx=Math.cos(f),lz=-Math.sin(f),pm=P.pm;for(let i=-2;i<=2;i++){const x=cx+lx*i*2,z=cz+lz*i*2;zone2({x,z,r:1.4,T:5,tick:.25,col:MINT,tickFn:()=>{for(const e of near(x,z,1.4)){slowE(e,.5,.4);if(TIME>(e.mTh||0)){e.mTh=TIME+1;const sv=P.pm;P.pm=pm;hitE(e,12*P.pm,{kb:1,col:MINT});P.pm=sv}}}})}}),
  mkAB('mirelle','turn',()=>{aoe(P.x,P.z,3.5,24*P.pm*vowM(),{kb:4,col:MINT});fxRing(MINT,3.5,.4);TM(.3,()=>{aoe(P.x,P.z,3.5,24*P.pm,{kb:4,col:SLV});fxRing(SLV,3.5,.4)})}),
  mkAB('mirelle','kept',()=>{P.mKept=TIME+5;try{sparks.ring(P.x,P.y+1.2,P.z,MINT,22,3,.3,.5)}catch(e){}ringS(880,.4)}),
  mkAB('mirelle','door',()=>{lineHit(14,1.6,34*P.pm*vowM(),{kb:6,stun:.4,big:1,col:MINT});for(let i=1;i<=7;i++){const x=P.x+Math.sin(P.face)*i*2,z=P.z+Math.cos(P.face)*i*2;TM(i*.03,()=>pillarFx(x,z,MINT,1.1))}slashFx('v',MINT,6);shake(.35)}),
  mkAB('mirelle','passage',()=>{const L=ENEM.filter(e=>liveE(e)&&inR(e,P.x,P.z,10)).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,5),pm=P.pm;P.inv=Math.max(P.inv,1.2);
    if(!L.length){swapForm();dashP(6,.25,{trail:MINT});return}L.forEach((e,i)=>TM(i*.2,()=>{if(e.dead)return;const a=Math.atan2(P.x-e.x,P.z-e.z),r=(e.r||.5)+.9;safeTp(e.x+Math.sin(a)*r,e.z+Math.cos(a)*r);P.face=FACE(e.x-P.x,e.z-P.z);swapForm();const sv=P.pm;P.pm=pm;hitE(e,22*P.pm,{kb:3,stun:.3,col:i%2?SLV:MINT});P.pm=sv;slashFx(i%2?'h':'v',MINT,2.6,i%2)}))},{armor:1})]});
/* ---------- AEQUA · Even Measure ---------- */
const BEDS=[];const evenMul=()=>{if(P.aEven){P.aEven=0;try{fxRing(GLD,1.8,.3)}catch(e){}return 1.3}return 1};
const noteD=n=>{if(!n)return;P.aDmgT=TIME;if(TIME-(P.aHealT||-9)<4&&!P.aEven){P.aEven=1;try{sparks.ring(P.x,P.y+1.4,P.z,GLD,18,2,.25,.4)}catch(e){}}};
const noteH=ok=>{if(!ok)return;P.aHealT=TIME;if(TIME-(P.aDmgT||-9)<4&&!P.aEven){P.aEven=1;try{sparks.ring(P.x,P.y+1.4,P.z,GLD,18,2,.25,.4)}catch(e){}}};
const heal5=n=>{const h=P.hp;healP(n);return P.hp>h};
const seed=(dmg,size,o)=>proj(Object.assign({sp:24,life:.6,dmg:dmg*P.mm,col:LEAF,size,aim:1,mag:1,kb:2},o||{}));
KITS.aequa=Object.assign(kitBase('aequa','impactMagic'),{combo:[AX('slashR',.46,.5,()=>seed(10,.16)),AX('slashL',.46,.5,()=>seed(10,.16,{col:GLD})),AX('chop',.62,.55,()=>seed(15,.24,{expl:1.8,explDmg:6*P.mm}),{cancel:.7})],
 ab:[mkAB('aequa','sow',()=>{const m=evenMul(),t=aimGround(12,6),x=t.x,z=t.z,mm=P.mm,b={x,z,r:3,t0:TIME,k:'sow',dead:0};BEDS.push(b);zone2({x,z,r:3,T:6,tick:1,col:LEAF,tickFn:()=>{if(b.dead)return;const age=TIME-b.t0,sv=P.mm;P.mm=mm;noteD(aoe(x,z,3,(4+3*age)*m*P.mm,{mag:1,kb:0,col:LEAF,silent:1}));P.mm=sv;try{VX.wave(x,z,LEAF,.6+age*.08,gY(x,z))}catch(e){}},end:()=>{b.dead=1}})}),
  mkAB('aequa','prune',()=>{const L=ENEM.filter(e=>liveE(e)&&inCone(e,4.5,130));noteD(cone(4.5,130,22*P.mm*evenMul(),{mag:1,kb:3,col:GLD}));for(const e of L)slowE(e,2,.3);slashFx('h',GLD,4)}),
  mkAB('aequa','tend',()=>{const x=P.x,z=P.z,mm=P.mm,m=evenMul(),b={x,z,r:3.5,t0:TIME,k:'tend',dead:0};BEDS.push(b);zone2({x,z,r:3.5,T:6,tick:1,col:LEAF,tickFn:()=>{if(Math.hypot(P.x-x,P.z-z)<3.7)noteH(heal5(6*mm*m))},end:()=>{b.dead=1}});pillarFx(x,z,LEAF,1.5)}),
  mkAB('aequa','root',()=>{const t=aimGround(12,6),L=near(t.x,t.z,3.5);noteD(aoe(t.x,t.z,3.5,18*P.mm*evenMul(),{mag:1,kb:0,col:LEAF}));for(const e of L)e.stun=Math.max(e.stun||0,e.boss?.4:1.4);for(let i=0;i<8;i++){const a=i/8*6.28;try{VX.puff('flare',v3(t.x+Math.cos(a)*2,gY(t.x,t.z)+.4,t.z+Math.sin(a)*2),v3(0,3,0),.5,.4,.2,LEAF,.8)}catch(e){}}}),
  mkAB('aequa','even',()=>{const m=evenMul();for(const b of BEDS){if(b.dead)continue;if(b.k==='sow'){noteD(aoe(b.x,b.z,b.r,20*P.mm*m,{mag:1,kb:2,col:GLD}));slamFx(b.x,b.z,GLD,b.r)}else if(Math.hypot(P.x-b.x,P.z-b.z)<b.r+.2)noteH(heal5(10*P.mm*m))}fxRing(GLD,3,.4)}),
  mkAB('aequa','harvest',()=>{const m=evenMul();for(const b of BEDS){if(b.dead||b.k!=='sow')continue;const age=TIME-b.t0;b.dead=1;noteD(aoe(b.x,b.z,4,(40+8*age)*P.mm*m,{mag:1,kb:8,big:1,col:LEAF}));try{VX.explode(v3(b.x,gY(b.x,b.z)+.5,b.z),2,LEAF,true,true)}catch(e){}slamFx(b.x,b.z,LEAF,4)}
    noteD(aoe(P.x,P.z,6,24*P.mm*m,{mag:1,kb:6,col:GLD}));slamFx(P.x,P.z,GLD,6);shake(.5);for(let i=BEDS.length-1;i>=0;i--)if(BEDS[i].dead)BEDS.splice(i,1)},{armor:1})]});
/* ---------- KAEL · Steady Watch ---------- */
const STAKES=[];const steady=()=>{if((P.kStill||0)>1){P.kStill=0;try{sparks.ring(P.x,P.y+1.3,P.z,EMB,14,2,.2,.3)}catch(e){}return 1.5}return 1};
const jav=(d,o)=>{const s=steady();proj(Object.assign({sp:36,life:.62,dmg:d*s*P.pm,col:EMB,size:.12,r:.5,aim:1,kb:3,pierce:s>1?1:0,knife:1},o||{}));try{VX.snd('blade')}catch(e){}};
const stakeMesh=(x,z)=>{const g=new THREE.Group(),y=gY(x,z);g.position.set(x,y,z);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.8,5),new THREE.MeshStandardMaterial({color:0x7a5232,flatShading:true}));sh.position.y=.9;sh.rotation.z=.12;const tp=new THREE.Mesh(new THREE.ConeGeometry(.07,.25,4),new THREE.MeshBasicMaterial({color:EMB}));tp.position.set(-.1,1.85,0);g.add(sh,tp,halo(EMB,1,0,1.8,0,.5));RT.root.add(g);return g};
KITS.kael=Object.assign(kitBase('kael','impactSteel',{parry:.2,cd:.6}),{combo:[AX('thrust',.5,.45,()=>jav(12)),AX('thrust',.5,.45,()=>jav(12)),AX('thrust',.7,.5,()=>jav(18,{size:.16,pierce:1}),{cancel:.7})],
 ab:[mkAB('kael','long',()=>{const s=steady();proj({sp:44,life:.7,dmg:30*s*P.pm,col:EMB,size:.18,r:.6,aim:1,kb:6,pierce:9,big:1,knife:1});try{VX.snd('blade')}catch(e){}}),
  mkAB('kael','stake',()=>{const t=aimGround(12,7),x=t.x,z=t.z,pm=P.pm,st={x,z,g:stakeMesh(x,z)};STAKES.push(st);zone2({x,z,r:3.5,T:8,tick:1,col:BRZ,tickFn:()=>{if(st.gone)return;for(const e of near(x,z,3.5))slowE(e,1.1,.35);const sv=P.pm;P.pm=pm;aoe(x,z,3.5,6*P.pm,{kb:0,col:BRZ,silent:1});P.pm=sv},end:()=>{if(!st.gone){st.gone=1;try{RT.root.remove(st.g)}catch(e){}}}})}),
  mkAB('kael','volley',()=>{const t=aimGround(16,10),pm=P.pm;for(let i=0;i<5;i++){const a=i*1.26+Math.random(),d=i?1.5+Math.random()*2.5:0,x=t.x+Math.sin(a)*d,z=t.z+Math.cos(a)*d;telegraph(x,z,1.6,.45+i*.08,null,EMB);TM(.45+i*.08,()=>{const sv=P.pm;P.pm=pm;aoe(x,z,1.6,18*P.pm,{kb:3,col:EMB});P.pm=sv;try{VX.puff('flare',v3(x,gY(x,z)+.6,z),v3(0,1,0),.3,.8,.2,EMB,.8);sparks.emit(x,gY(x,z)+.3,z,EMB,10,4,.2,.35,-3)}catch(e){}})}}),
  mkAB('kael','vault',()=>{P.vy=7;P.grounded=false;dashP(7,.38,{face:P.face+Math.PI,inv:.45,trail:EMB})}),
  mkAB('kael','recall',()=>{const pm=P.pm;for(const st of STAKES){if(st.gone)continue;st.gone=1;try{RT.root.remove(st.g)}catch(e){}const dx=P.x-st.x,dz=P.z-st.z,L=Math.hypot(dx,dz)||1;for(const e of ENEM){if(!liveE(e))continue;const ex=e.x-st.x,ez=e.z-st.z,al=(ex*dx+ez*dz)/L,pe=Math.abs(ex*dz-ez*dx)/L;if(al>0&&al<L&&pe<1.2+(e.r||.5)){const sv=P.pm;P.pm=pm;hitE(e,26*P.pm,{kb:3,col:EMB});P.pm=sv}}
     for(let i=0;i<8;i++){const k=i/8;TM(k*.25,()=>{try{sparks.emit(st.x+dx*k,gY(st.x+dx*k,st.z+dz*k)+1,st.z+dz*k,EMB,3,2,.2,.3,0)}catch(e){}})}}STAKES.length=0}),
  mkAB('kael','watch',()=>{P.kWatch=TIME+2.4;P.kNext=0},{armor:1})]});
for(const k of K5){KITS[k].key=k;try{NEWK.push(k)}catch(e){}}
try{Object.assign(TRK,{velis:['tip'],rennick:['tip'],mirelle:['tip','tipL'],aequa:['tip','tipL'],kael:['tip']})}catch(e){}
try{AKF.push('vHarbor','vHear','rRep','mVow','mKept','aEven','kWatch','kStill')}catch(e){}
/* hooks: harbor push-back and Hear Me ward, Rennick's Repair, Kael's Last Watch */
{const _h=hurtPlayer;hurtPlayer=function(dmg,sx,sz,kb,unblock){try{if(!P.dead){if(iam('velis')){if(TIME<(P.vHear||0))dmg*=.8;if(TIME<(P.vHarbor||0))for(const e of near(P.x,P.z,3.2))pullE(e,P.x+(P.x-e.x)*4,P.z+(P.z-e.z)*4,14)}
  if(iam('kael')&&TIME<(P.kWatch||0))dmg*=.7}}catch(e){}const before=P.hp;const r=_h.call(this,dmg,sx,sz,kb,unblock);try{if(iam('rennick')&&P.hp<before)P.rRep=Math.min(100,(P.rRep||0)+(before-P.hp)*1.5)}catch(e){}return r}}
{const _u=updKit2;updKit2=function(dt){_u(dt);try{
 if(iam('kael')){const mv=Math.hypot(P.vx||0,P.vz||0)>.6||(P.dash&&P.dash.t<P.dash.T);P.kStill=mv?0:(P.kStill||0)+dt;if(P.kStill>1&&Math.random()<dt*8)try{VX.puff('spark',v3(P.x,P.y+1.6,P.z),v3(0,.4,0),.4,.15,.05,EMB,.9)}catch(e){}
  if(TIME<(P.kWatch||0)&&TIME>(P.kNext||0)){P.kNext=TIME+.2;let b=null,bd=26;for(const e of ENEM)if(liveE(e)){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;b=e}}const f=b?FACE(b.x-P.x,b.z-P.z):P.face;P.face=f;proj({sp:38,life:.7,dmg:14*P.pm,col:EMB,size:.12,r:.5,kb:2,pierce:1,dir:f,knife:1})}}
 if(iam('mirelle')&&HR&&HR.forms){const f=P.mForm||'glaive';if(HR._form!==f){B3.setForm(HR,f);HR._form=f}}
 if(iam('rennick')&&(P.rRep||0)>30&&Math.random()<dt*P.rRep/20)try{VX.puff('spark',v3(P.x+(Math.random()-.5),P.y+1+Math.random(),P.z+(Math.random()-.5)),v3(0,1,0),.4,.15,.05,AMB,.8)}catch(e){}
 if(iam('aequa')&&P.aEven&&Math.random()<dt*10)try{VX.puff('spark',v3(P.x,P.y+2.1,P.z),v3(0,.3,0),.4,.18,.05,GLD,.9)}catch(e){}}catch(e){}}}
{const _k=killKit2;killKit2=function(){_k();try{P.mForm='glaive';if(KITS.mirelle)KITS.mirelle.combo=glaiveC;P.kWatch=0;for(const s of STAKES)if(!s.gone){s.gone=1;try{RT.root.remove(s.g)}catch(e){}}STAKES.length=0;BEDS.length=0;if(PLANK){RT.root.remove(PLANK);PLANK=null}}catch(e){}}}
try{STORDER.push(...K5)}catch(e){}
try{HERO_BASES.push(...K5)}catch(e){}
try{for(const k of K5)UNL.PRICE[k]=1000}catch(e){}
try{Object.assign(AKS,{velis:{rng:3},rennick:{rng:3},mirelle:{rng:3.2},aequa:{rng:12},kael:{rng:18}})}catch(e){}
try{Object.assign(AKAI,{velis:[['unmuted',c=>c.n9>=3||c.boss],['harbor',c=>c.pm<.5],['plain',c=>c.g<6],['peal',c=>c.g>3&&c.g<8],['line',c=>c.nT>=2],['hear',c=>c.n9>=3]],
 rennick:[['span',c=>c.nT>=3||c.boss],['plank',c=>c.pm<.55],['rivet',c=>c.n6>=2],['keel',c=>c.n6>=3],['hook',c=>c.g>4&&c.g<12],['tow',c=>c.g>6]],
 mirelle:[['passage',c=>c.n9>=3||c.boss],['turn',c=>c.n6>=2],['door',c=>c.nT>=2],['cross',c=>c.g<6],['kept',c=>c.n6>=1],['line',c=>c.g<5]],
 aequa:[['harvest',c=>c.n9>=3||c.boss],['tend',c=>c.pm<.6],['sow',c=>c.g<12],['root',c=>c.nT>=2],['prune',c=>c.g<4],['even',c=>c.n9>=2]],
 kael:[['watch',c=>c.n9>=3||c.boss],['volley',c=>c.nT>=3],['long',c=>c.g<24],['stake',c=>c.g<10],['vault',c=>c.g<3],['recall',c=>c.g<10]]})}catch(e){}
try{Object.assign(ALR,{velis:{t:'m',sp:'slam',col:SKY,hpm:1.15,dmm:1.05},rennick:{t:'m',sp:'slam',col:AMB,hpm:1.3,dmm:.95},mirelle:{t:'m',sp:'flurry',col:MINT,hpm:1.0,dmm:1.15},aequa:{t:'r',sp:'heal',col:LEAF,hpm:.95,dmm:1.0},kael:{t:'r',sp:'volley',col:EMB,hpm:.9,dmm:1.1}})}catch(e){}
try{Object.assign(NPCD,{
 velis:{g:["Velis rests a hand on the bell. “I say the true thing loudly. Then I stand next to whoever says it after me.”","“A frank word is only safe if somebody guards the one who said it. That’s my job.”"],r:["“There you are! I’d recognise your footsteps anywhere. Loud, like mine.”"],w:["“Let them hear us coming.”"],t:[["Why a bell?",["“A bell can’t lie. It rings what it is.”"]],["What is Parrhecura?",["“Speaking frankly, and making it safe for others to do the same.”"]]],p:["“Heralds eat too. Stars, please.”"],h:["“Then I’ll ring for you.”"],f:["“Our word is spoken, and it carries.”"],n:["“Not yet. Come back with the tithe.”"]},
 rennick:{g:["Rennick sets down a plank. “Bridge was broken. So I’m fixing it. Doesn’t matter whose fault it was.”","“I don’t mend things to be forgiven. I mend them because they’re broken.”"],r:["“Back again. Watch the loose board.”"],w:["“Stand behind the planks.”"],t:[["What does the anchor do?",["“Holds things where they belong. Sometimes that’s next to me.”"]],["What is Reparastantia?",["“Repair you owe, done without asking for anything back.”"]]],p:["“Planks cost. Stars.”"],h:["“Right. Let’s mend something.”"],f:["“The bridge holds.”"],n:["“Not yet.”"]},
 mirelle:{g:["Mirelle’s glaive comes apart into two sabers and snaps back together. “I was a Warden. Now I’m not. I kept the part of the vow worth keeping.”","“Changing your role doesn’t change what you owe. It changes how you pay it.”"],r:["“You came back. I thought you might.”"],w:["“Glaive for the line, sabers for the gap.”"],t:[["Why two forms?",["“Because I’m both. The trick is carrying the same promise through either.”"]],["What is Ethotransia?",["“Carrying a commitment worth keeping across a change of role.”"]]],p:["“Thresholds have tolls. Stars.”"],h:["“Then we cross together.”"],f:["“My vow carries.”"],n:["“Not yet.”"]},
 aequa:{g:["Aequa brushes soil off her hands. “Equal is not the same as even. Even means everyone gets enough to grow.”","“The Wardens cut everything to the same height. I’d rather plant.”"],r:["“Welcome back. Something new has sprouted.”"],w:["“I’ll grow the field; you hold it.”"],t:[["What do the seeds do?",["“They grow the longer you leave them. Patience is a weapon.”"]],["What is Aequicrescence?",["“Growing evenly, so nobody’s share feeds somebody else’s.”"]]],p:["“Seeds cost. Stars.”"],h:["“Then let’s tend something together.”"],f:["“Our garden grows.”"],n:["“Not yet.”"]},
 kael:{g:["Kael plants a javelin and leans on it. “I can hold a line a long time. Not forever. Knowing the difference keeps me alive.”","“A long watch needs rest, or it breaks.”"],r:["“Still standing. Good.”"],w:["“I’ll watch the far side.”"],t:[["Why javelins?",["“Throw them, plant them, call them back. Every one of them comes home.”"]],["What is Enduracura?",["“Endurance with limits: staying steady, and knowing when to rest.”"]]],p:["“Watchmen get paid. Stars.”"],h:["“Then I’ll keep the watch with you.”"],f:["“The watch holds.”"],n:["“Not yet.”"]}})}catch(e){}
try{const A=TRAIN.A;const yard=(H2,id,name,x,z,n)=>{H2.dummies(id,name,x,z,n,{col:1,span:20,r:12});H2.lbl(name.toUpperCase()+' · free practice',x,z+9,3.4)};
 const tr=(k,title,theme,mood,blurb,learn,a,b)=>{A[k]={title,theme,mood,ground:'stone',dps:[240,420,660],fx:FX3[theme]||FX3.concord,blurb,learn,build(H2){yard(H2,k,title,-40,-14,5);H2.trial(a[0],a[1],a[2],40,-14,[{k:'mutant',n:10,ring:8},{k:'razor',n:3,ring:11}],[18,28,44],{r:15});H2.trial(b[0],b[1],b[2],-40,24,[{k:'mutant',n:12,ring:7},{k:'brute',n:2,ring:5}],[22,34,52],{r:14})}}};
 tr('velis','The Bell Yard','echomarket','dusk','A sonic bruiser: every third strike rings the bell; Plain Speech stuns a cone and Resonant Line echoes.',['Every third basic strike rings a cone shockwave (Frank Word).','Hear Me pulls the pack in: follow it with The Unmuted.','Safe Harbor turns attackers back while you stand firm.'],['plain','Plain Speech','Stun the crowd, then ring them out.'],['unmuted','The Unmuted','Three rings: stand in the middle of the pack.']);
 tr('rennick','The Dry Dock','atelier','dusk','A tank who hooks foes in and turns damage taken into Repair.',['Anchor Cast hauls the first foe it hits to you.','Taking hits fills Repair; Rivet Slam and Span spend it as healing.','Keel drags everything inward while it spins.'],['hook','Anchor Cast','Haul them in one by one.'],['span','Span','Lay a bridge and hold it.']);
 tr('mirelle','The Two Doors','concord','dawn','A form-swap duelist: glaive for reach, twin sabers for speed; every swap empowers the next two hits.',['Crossing swaps form and dashes: swap, then strike twice for +40%.','Threshold slows and cuts everything that crosses it.','Passage blinks through five foes, swapping each time.'],['cross','Crossing','Swap and strike through the line.'],['passage','Passage','Pass through the pack.']);
 tr('aequa','The Even Garden','atelier','dawn','A zone mage: seed beds grow stronger over time; harvest them all at once.',['Sow early: a bed grows 3 damage stronger every second.','Deal damage and heal within 4s to balance the scales (+30%).','Harvest bursts every bed at once.'],['sow','Sow','Plant ahead of the pack.'],['harvest','Harvest','Grow the field, then reap.']);
 tr('kael','The Long Watch','concord','dusk','A javelin marksman rewarded for standing still: plant stakes, recall them, and hold the Last Watch.',['Stand still for a second to steady your next throw (+50%, pierces).','Stakes slow; Recall drags every javelin back through the pack.','Vault away, then hold the Last Watch.'],['volley','Volley','Rain javelins on the pack.'],['watch','Last Watch','Hold the line.'])}catch(e){console.warn('[b3] training5',e)}
/* =====================================================================  BOOK III · CHAPTERS IV–VII
   Chapter XVIII · IV  THE WITNESS GARDEN      boss: Silentia, the Hush Regent
   Chapter XIX   · V   THE WORK OF REPAIR      boss: Magnifex, the Grand Vow
   Chapter XX    · VI  THE UNBOUGHT PARDON     boss: Venial, the Pardon-Seller
   Chapter XXI   · VII THE CONCORDANT TRIAL    boss: Absolon, the Unrevised (final boss of Book III; Aequivar fights at your side)
   Also here:
   - GROUND HAZARDS: lingering patches that are unsafe to stand on: thorns (cut + slow), Hush domes (silence abilities + slow),
     molten gold and gilt (burn), wax (slow), echo pools, scorched sun/ember ground and rule lines. Every Book III boss leaves them.
   - FRENZY and ENRAGED phases for all seven Book III bosses on every difficulty, each with its own signature barrage on top of
     the standard shield-break, and a signature projectile per boss (keys, echoes, sun/ember orbs, petals, molten gold, coins, rule glyphs).
   - Thirteen new enemies with new movement styles: burrowing, clinging, splitting, building, healing, lobbing, reviving, spinning,
     rook-dashing and beam-sweeping. */
const TAU=Math.PI*2;
/* ---------- ground hazards ---------- */
const HZ3=[],LOB3=[],BEAM3=[];
const GEO3={disc:new THREE.CircleGeometry(1,30),ring:new THREE.RingGeometry(.9,1,30),dome:new THREE.SphereGeometry(1,18,8,0,TAU,0,Math.PI/2),cone:new THREE.ConeGeometry(.12,.5,4),
 coin:new THREE.CylinderGeometry(.22,.22,.06,10),key:new THREE.BoxGeometry(.12,.4,.06),petal:new THREE.SphereGeometry(.22,6,4),thorn:new THREE.ConeGeometry(.14,.5,4),torus:new THREE.TorusGeometry(.22,.06,4,12),orb:new THREE.SphereGeometry(.24,8,6),glyph:new THREE.OctahedronGeometry(.26),ingot:new THREE.BoxGeometry(.3,.16,.5)};
const hzMat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
const HZK={thorn:{col:0x4dffc3,slow:.6},hush:{col:0xb9b4ff,slow:.6,hush:1},gold:{col:0xffb040},gilt:{col:0xffd27a,slow:.8},wax:{col:0xff4a6a,slow:.55},echo:{col:0xd78bff,slow:.75},sun:{col:0xffc35a},ember:{col:0xff3a1a},rule:{col:0xffe6a0},jade:{col:0x4dffc3}};
function hazard(x,z,r,life,o){o=o||{};while(HZ3.length>=110){const q=HZ3.shift();try{q.g.parent&&q.g.parent.remove(q.g);q.d.material.dispose();q.rg.material.dispose()}catch(e){}}const K=HZK[o.kind]||{},col=o.col||K.col||0xff5a5a;const g=new THREE.Group(),y=RT.terr.H(x,z)+.07;g.position.set(x,y,z);
 const d=new THREE.Mesh(GEO3.disc,hzMat(col,.0));d.rotation.x=-Math.PI/2;d.scale.setScalar(r);g.add(d);const rg=new THREE.Mesh(GEO3.ring,hzMat(col,0));rg.rotation.x=-Math.PI/2;rg.scale.setScalar(r);g.add(rg);
 if(o.kind==='hush'){const dm=new THREE.Mesh(GEO3.dome,hzMat(col,0));dm.scale.set(r,r*.7,r);g.add(dm);g.userData.dome=dm}
 if(o.kind==='thorn'||o.kind==='rule'){const n=Math.round(3+r*3);for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n)*r*.85,c=new THREE.Mesh(o.kind==='thorn'?GEO3.cone:GEO3.glyph,new THREE.MeshBasicMaterial({color:col}));c.position.set(Math.cos(a)*q,.2,Math.sin(a)*q);c.scale.setScalar(o.kind==='rule'?.6:1);c.rotation.z=(i%3-1)*.3;g.add(c)}}
 RT.root.add(g);const h={g,d,rg,x,z,r,t:0,life,arm:o.delay!==undefined?o.delay:.35,dmg:o.dmg||0,tick:o.tick||.55,next:0,slow:o.slow!==undefined?o.slow:(K.slow||0),hush:o.hush||K.hush||0,col,kind:o.kind||'',op:o.op||.3};HZ3.push(h);return h}
const hzLine=(x,z,a,n,step,r,life,o)=>{for(let i=1;i<=n;i++)hazard(x+Math.sin(a)*i*step,z+Math.cos(a)*i*step,r,life,Object.assign({},o,{delay:(o&&o.delay||0)+i*(o&&o.stagger||0)}))};
function hzClear(){for(const h of HZ3)try{h.g.parent&&h.g.parent.remove(h.g)}catch(e){}HZ3.length=0;for(const l of LOB3)try{l.m.parent&&l.m.parent.remove(l.m)}catch(e){}LOB3.length=0;for(const b of BEAM3)try{b.m.parent&&b.m.parent.remove(b.m)}catch(e){}BEAM3.length=0}
/* a lobbed shot: the telegraph is the shadow, the mesh flies in an arc, the landing fires fn */
function lob(sx,sy,sz,x,z,T,h,shape,col,r,fn){const m=new THREE.Mesh(GEO3[shape]||GEO3.orb,new THREE.MeshBasicMaterial({color:col}));m.add(HUB.prim.halo(col,1.4,0,0,0,.6));m.position.set(sx,sy,sz);RT.root.add(m);
 LOB3.push({m,sx,sy,sz,x,z,T,h,t:0});telegraph(x,z,r,T,fn,col)}
/* a radial shot with its own shape (each boss has one) */
function rshot(e,a,sp,dmg,col,shape,oy){const m=new THREE.Mesh(GEO3[shape]||GEO3.orb,new THREE.MeshBasicMaterial({color:col}));m.add(HUB.prim.halo(col,1.8,0,0,0,.8));if(shape==='coin')m.rotation.x=Math.PI/2;m.rotation.y=a;RT.root.add(m);
 PRJ.push({m,x:e.x+Math.sin(a)*e.r*.8,y:(oy!==undefined?oy:P.y+1.05),z:e.z+Math.cos(a)*e.r*.8,vx:Math.sin(a)*sp,vy:0,vz:Math.cos(a)*sp,life:4,dmg,col,grav:0,boom:0,hc:col});return m}
const ringShots=(e,n,sp,dmg,col,shape,a0)=>{a0=a0===undefined?Math.random()*TAU:a0;for(let i=0;i<n;i++)rshot(e,a0+i*TAU/n,sp,dmg,col,shape)};
const inArena=(x,z)=>[clamp(x,-S.w/2+2,S.w/2-2),clamp(z,-S.d/2+2,S.d/2-2)];
const nearPt=(r)=>{const a=Math.random()*TAU,d=Math.random()*r;return inArena(TX+Math.sin(a)*d,TZ+Math.cos(a)*d)};
const leadPt=(k)=>inArena(TX+(P.vx||0)*k,TZ+(P.vz||0)*k);
function hzTick(dt){
 for(let i=HZ3.length-1;i>=0;i--){const h=HZ3[i];h.t+=dt;const fadeIn=Math.min(1,h.t/Math.max(.05,h.arm)),fadeOut=Math.min(1,(h.life-h.t)/.5),k=Math.max(0,Math.min(fadeIn,fadeOut)),live=h.t>=h.arm;
  h.d.material.opacity=h.op*k*(live?1:.4)+(live?Math.sin(h.t*6)*.04:0);h.rg.material.opacity=.85*k;h.rg.rotation.z+=dt*.6;if(h.g.userData.dome)h.g.userData.dome.material.opacity=.16*k;
  if(h.t>=h.life){try{h.g.parent&&h.g.parent.remove(h.g);h.d.material.dispose();h.rg.material.dispose();if(h.g.userData.dome)h.g.userData.dome.material.dispose()}catch(e){}HZ3.splice(i,1);continue}
  if(!live||P.dead)continue;const gy=RT.terr.H(h.x,h.z);if(Math.hypot(P.x-h.x,P.z-h.z)<h.r+P.r*.4&&P.y-gy<1.4){
   if(h.slow){P.slow3=TIME+.2;P.slowK3=Math.min(P.slowK3T>TIME?P.slowK3:1,h.slow);P.slowK3T=TIME+.2}
   if(h.hush&&!iam('velis'))P.hush3=TIME+.3;
   h.next-=dt;if(h.dmg&&h.next<=0){h.next=h.tick;hurtPlayer(h.dmg,h.x,h.z,0,true)}}}
 for(let i=LOB3.length-1;i>=0;i--){const l=LOB3[i];l.t+=dt;const u=Math.min(1,l.t/l.T),x=l.sx+(l.x-l.sx)*u,z=l.sz+(l.z-l.sz)*u,gy=RT.terr.H(l.x,l.z),y=l.sy+(gy-l.sy)*u+Math.sin(u*Math.PI)*l.h;l.m.position.set(x,y,z);l.m.rotation.x+=dt*8;l.m.rotation.y+=dt*5;
  if(u>=1){try{RT.root.remove(l.m)}catch(e){}LOB3.splice(i,1)}}
 if(P.hush3>TIME&&Math.random()<dt*14)sparks.emit(P.x,P.y+1.7,P.z,0xb9b4ff,1,1.2,.2,.35,1);
 if(P.mark3>TIME&&Math.random()<dt*20){const a=TIME*4;sparks.emit(P.x+Math.sin(a)*.8,P.y+2.3,P.z+Math.cos(a)*.8,0xff6a8a,1,.5,.25,.4,0)}}
{const _u=updKit2;updKit2=function(dt){const r=_u.apply(this,arguments);try{if(playOn)hzTick(dt)}catch(e){console.warn('[b3 hz]',e)}return r}}
{const _c=clearKitFx;clearKitFx=function(){try{hzClear()}catch(e){}P.hush3=0;P.slow3=0;P.mark3=0;return _c.apply(this,arguments)}}
/* standing in thorns, Hush, wax or gilt slows you; a Quietling on your back slows you too */
{const _mi=moveInput;moveInput=function(cb){if(typeof AKC!=='undefined'&&AKC)return _mi.apply(this,arguments);let k=1;if(P.slow3>TIME)k=Math.min(k,P.slowK3||.6);if(P.cling3>TIME)k=Math.min(k,.6);if(k<1)return _mi.call(this,(a,b,m)=>cb(a*k,b*k,m));return _mi.apply(this,arguments)}}
/* inside a Hush dome your abilities make no sound (Velis is immune: speaking up is her whole kit) */
{const _ua=useAbility;useAbility=function(i){if(!(typeof AKC!=='undefined'&&AKC)&&P.hush3>TIME&&!iam('velis')){if(!P._hushT||TIME-P._hushT>.9){P._hushT=TIME;try{toast('<b>Hushed</b>: no abilities inside the Hush. Step out!','bad')}catch(x){}sfx(180,.15,'sine',.04,-100)}return}return _ua.apply(this,arguments)}}

/* ---------- new enemies ---------- */
const NE4={
 hushwarden:{n:'Hushwarden',d:'A veiled usher of silence. Plants domes of Hush: inside one you cannot use abilities and move as if wading. Velis is immune.',mk:MK('hush',1.15),
  D:{hp:120,spd:2.6,r:.55,h:2.4,agr:22,leash:34,dmg:12,arm:10,hc:0xb9b4ff,ai:'b3hush'}},
 briar:{n:'Briar Sentinel',d:'A root-mound with a thorn crown. Burrows, erupts under you and leaves a bramble patch, then roots and sprays thorns.',mk:MK('briar',1),
  D:{hp:180,spd:1.6,r:.9,h:1.6,agr:20,leash:32,dmg:16,arm:20,hc:0x4dffc3,ai:'b3burrow'}},
 quietling:{n:'Quietling',d:'A stitched mouth on thread legs. Leaps on and clings, slowing you, until you dodge or hit it off.',mk:MK('quietling',1),
  D:{hp:38,spd:5.6,r:.38,h:.9,agr:20,leash:34,dmg:6,hc:0xb9b4ff,ai:'b3cling'}},
 shardling:{n:'Shardling',d:'A shard of a broken seal on wax legs. Hops in zigzags and bites; breaks into two smaller shards when it dies.',mk:MK('shardling',1),
  D:{hp:70,spd:4.2,r:.5,h:1,agr:20,leash:34,dmg:10,hc:0xff8a3a,ai:'b3shard',reach:1.3,wind:.35,rec:.6,hit:1.3,kb:5}},
 shardlet:{n:'Shardlet',d:'Half of a Shardling. Smaller, quicker, and it does not split again.',mk:MK('shardling',.62),
  D:{hp:28,spd:5,r:.35,h:.7,agr:22,leash:34,dmg:6,hc:0xff8a3a,ai:'b3shard',reach:1,wind:.3,rec:.5,hit:1,kb:4}},
 oathsmith:{n:'Oathsmith',d:'A forge-priest who answers failure with bigger promises. Sets down Vow Anvils that fire at you; swings a heavy hammer.',mk:MK('oathsmith',1.1),
  D:{hp:240,spd:2.4,r:.75,h:2.5,agr:18,leash:32,dmg:18,arm:30,hc:0xff8a3a,ai:'b3smith',heavy:1,reach:2,wind:.75,rec:1.2,hit:2,kb:10}},
 vowanvil:{n:'Vow Anvil',d:'An Oathsmith’s forge-turret. Stationary; fires jade bolts until broken.',mk:MK('vowanvil',1),
  D:{hp:90,spd:0,r:.7,h:1.6,agr:26,leash:40,dmg:10,arm:30,hc:0x4dffc3,ai:'b3turret'}},
 gilder:{n:'Gilder',d:'A flying gilding pot. Paints gold over its allies’ cracks: a beam that heals and wards them. Kill it first.',mk:MK('gilder',1),
  D:{hp:64,spd:4,r:.45,h:1.8,agr:26,leash:38,dmg:8,hc:0xffe080,fly:1,ai:'b3gild'}},
 indulgent:{n:'Indulgent',d:'A pardoner who lobs purses of coin in high arcs. Each bursts and leaves a puddle of burning gilt.',mk:MK('indulgent',1.1),
  D:{hp:110,spd:2.6,r:.55,h:2.4,agr:24,leash:36,dmg:14,hc:0xffc35a,ai:'b3lob'}},
 absolver:{n:'Absolver',d:'A shrouded knight. Stamps fallen allies with a bought pardon and they rise again. Interrupt the stamp by hitting it hard.',mk:MK('absolver',1.15),
  D:{hp:280,spd:2.2,r:.75,h:2.6,agr:18,leash:32,dmg:18,arm:35,hc:0xff6a8a,ai:'b3absolve',heavy:1,reach:2.1,wind:.8,rec:1.3,hit:2,kb:9}},
 penitent:{n:'Penitent',d:'A flagellant whirling seal-weighted chains. Spins into you for seconds, then reels dizzy and takes extra damage.',mk:MK('penitent',1),
  D:{hp:150,spd:3.2,r:.6,h:2.2,agr:20,leash:34,dmg:11,hc:0xff6a8a,ai:'b3spin'}},
 fixedrule:{n:'Fixed Rule',d:'A marble obelisk with one law carved in it. Moves only in straight lines and judges the cross of ground it stands on.',mk:MK('fixedrule',1),
  D:{hp:200,spd:2,r:.7,h:3,agr:24,leash:36,dmg:16,arm:35,hc:0xffe6a0,fly:1,ai:'b3rook'}},
 edict:{n:'Edict',d:'A seraph of unrolled scroll. Anchors and sweeps a beam of law around itself: jump or roll through it.',mk:MK('edict',1),
  D:{hp:120,spd:3.4,r:.6,h:2.4,agr:26,leash:38,dmg:15,hc:0xffe6a0,fly:1,ai:'b3sweep'}}};
const BOSS4={
 silentia:{n:'Silentia, the Hush Regent',d:'Boss of Book III · Chapter IV. The first witness the court silenced, who made silence law. Hush domes, thorn lines, hedge rings with one gap and a storm of petals.',mk:MK('silentia',2.0),
  D:{hp:1600,spd:2.5,r:1.4,h:5,agr:32,leash:90,dmg:26,arm:30,hc:0xb9b4ff,boss:1,ai:'boss',name:'SILENTIA, THE HUSH REGENT',sub:'In her garden no one is punished for speaking. No one speaks.',
   moves:[['b3bell',3,{maxD:7}],['b3thorns',2,{minD:4}],['b3hedge',2,{cd:11}],['b3hushfield',2,{cd:9}],['b3quiet',1,{hp:.8,cd:16}],['b3petals',2,{hp:.55,cd:9}],['nova',1,{hp:.35,cd:12}]]}},
 magnifex:{n:'Magnifex, the Grand Vow',d:'Boss of Book III · Chapter V. A colossus of gold plate bolted over nothing. Molten gold, falling anvils and the Grand Gesture; below 45% its plating falls away.',mk:MK('magnifex',2.0),
  D:{hp:1800,spd:2.4,r:1.6,h:5,agr:32,leash:90,dmg:30,arm:50,hc:0xffc35a,boss:1,heavy:1,ai:'boss',name:'MAGNIFEX, THE GRAND VOW',sub:'Everything it ever promised, plated in gold',
   moves:[['b3maul',3,{maxD:8}],['b3pour',2,{minD:4}],['b3anvils',2,{cd:8}],['b3gesture',1,{cd:15}],['b3smiths',1,{hp:.8,cd:18}],['b3rush',2,{hp:.45,minD:5,cd:6}],['nova',1,{hp:.35,cd:12}]]}},
 venial:{n:'Venial, the Pardon-Seller',d:'Boss of Book III · Chapter VI. A four-armed cardinal on a palanquin of coin. While his Seal of Pardon marks you, every hit you land heals him: wait it out.',mk:MK('venial',1.8),
  D:{hp:1700,spd:3,r:1.4,h:4.8,agr:32,leash:90,dmg:26,arm:30,hc:0xff6a8a,boss:1,fly:1,ai:'boss',name:'VENIAL, THE PARDON-SELLER',sub:'Forgiveness, sealed and paid for',
   moves:[['b3coins',3,{maxD:22}],['b3seal',2,{cd:14}],['b3toll',2,{maxD:14}],['b3ledger',2,{cd:8}],['b3glide',1,{cd:8}],['b3choir',1,{hp:.7,cd:18}],['nova',1,{hp:.35,cd:12}]]}},
 absolon:{n:'Absolon, the Unrevised',d:'Final boss of Book III. The certainty Aequivar set down, risen on its own. It fights by a fixed four-step rule until its scales break; then Aequivar joins the fight and Absolon starts to change.',mk:MK('absolon',2.3),
  D:{hp:2400,spd:2.7,r:1.8,h:6.2,agr:34,leash:100,dmg:30,arm:45,hc:0xffe6a0,boss:1,heavy:1,ai:'boss',name:'ABSOLON, THE UNREVISED',sub:'It cannot change, so it cannot be wrong',
   moves:[['b3rverdict',2,{}],['b3rcross',2,{}],['b3rprec',2,{minD:3}],['b3rweigh',2,{}],['b3revise',2,{hp:.6,cd:9}],['b3edicts',1,{hp:.6,cd:20}],['b3yinyang',2,{hp:.25,cd:10}],['nova',1,{hp:.3,cd:12}]]}}};
for(const[k,n]of Object.entries(Object.assign({},NE4,BOSS4))){const boss=!!BOSS4[k];H.NE[k]={n:n.n,d:n.d,mk:n.mk,D:n.D,boss};EDEF[k]=Object.assign({},n.D);H.ENB[k]=M=>n.mk();H.def(k,'Creatures',n.n,n.d,H.ENB[k],{});(boss?H.BOSS_KINDS:H.ENEMY_KINDS).push(k)}
Object.assign(EANIM,{briar:(R,t)=>B3.briarWrithe(R,t,1),quietling:(R,t)=>B3.quietScuttle(R,t,9),edict:(R,t)=>B3.edictFlap(R,t,4,.3),shardling:(R,t)=>{for(const l of R.legs)l.rotation.x=Math.sin(t*9+l.userData.k*Math.PI+(l.userData.s>0?1.5:0))*.5}});
Object.assign(BOOK3_MIN,{ch18:['quietling','briar'],ch19:['shardling','oathsmith'],ch20:['penitent','absolver'],ch21:['edict','fixedrule']});
/* the bestiary learns every Book III foe */
try{if(typeof BIO!=='undefined')Object.assign(BIO,{
 oathhusk:{b:'An oath-knight shell still marching after its promise was broken.',a:[['Oath-chain','Drags you in down a line.'],['Broken vow','Below 40% it gets faster and slams.']]},apprentice:{b:'An apprentice shell still holding its hammer.',a:[['Hammer leap','Crouches, leaps and lands with a quake.']]},
 vowling:{b:'A little broken promise with paper wings.',a:[['Dart','Circles, then darts in.'],['Seal burst','Its seal bursts where it dies.']]},cantor:{b:'A three-masked choir-priest.',a:[['Echo volley','Every volley repeats as a white echo.'],['Chorus','Wards its allies.']]},
 barker:{b:'A market crier with a mirror shield.',a:[['Mirror guard','Blocks from the front, then bashes.'],['Lunge','Closes from mid range.']]},murmur:{b:'A whisper with a face.',a:[['Behind you','Fades and strikes from behind.']]},
 ledgerwarden:{b:'A magistrate who gives every person the same verdict.',a:[['Gavel','Telegraphed blows.'],['Absolute verdict','Every third blow runs down a line.']]},witnessmoth:{b:'A moth that keeps what it saw.',a:[['Swoop','Dives through you in a line.'],['Flare','Calls light down where you stand.']]},
 contrition:{b:'A broken statue mended with gold.',a:[['Mend','Kneels to heal: hit it hard to break the mend.']]},
 hushwarden:{b:NE4.hushwarden.d,a:[['Hush dome','No abilities inside, and you wade.']]},briar:{b:NE4.briar.d,a:[['Burrow','Surfaces under you and leaves brambles.'],['Thorn ring','Roots and sprays thorns.']]},quietling:{b:NE4.quietling.d,a:[['Cling','Dodge-roll or dash to throw it off.']]},
 shardling:{b:NE4.shardling.d,a:[['Split','Becomes two Shardlets.']]},oathsmith:{b:NE4.oathsmith.d,a:[['Vow Anvil','Builds turrets.'],['Hammer','Heavy melee.']]},vowanvil:{b:NE4.vowanvil.d,a:[['Jade volley','Three bolts at a time.']]},gilder:{b:NE4.gilder.d,a:[['Gilding beam','Heals and wards an ally.']]},
 indulgent:{b:NE4.indulgent.d,a:[['Coin purse','Lobbed; leaves burning gilt.']]},absolver:{b:NE4.absolver.d,a:[['Absolve','Raises the fallen once.']]},penitent:{b:NE4.penitent.d,a:[['Whirl','Spinning chains.'],['Reel','Dizzy and exposed after.']]},
 fixedrule:{b:NE4.fixedrule.d,a:[['Rook dash','Straight lines only.'],['Cross judgement','Both axes at once.']]},edict:{b:NE4.edict.d,a:[['Sweeping law','A rotating beam.']]}})}catch(e){}

/* ---------- enemy behaviours ---------- */
const dP=e=>Math.hypot(TX-e.x,TZ-e.z);
AIX.b3hush=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.hc2=(e.hc2===undefined?2.5:e.hc2)-dt;
 if(e.st==='hcast'){faceT(e,dt,4);if(r.armL)r.armL.rotation.x=-2.4;if(r.armR)r.armR.rotation.x=-1.4;if(e.t>.9){const x=e.hx,z=e.hz;hazard(x,z,3.2,5.5,{kind:'hush',dmg:e.dmg*.2,tick:.9,delay:0});sparks.ring(x,RT.terr.H(x,z)+.3,z,0xb9b4ff,30,7,.3,.6);sfx(160,.4,'sine',.05,-60);e.st='idle';e.t=0;e.hc2=7;if(r.armL)r.armL.rotation.x=0}return fin(e)}
 kite(e,dt,dp,{lo:7,hi:11});if(e.hc2<=0&&dp<15){e.st='hcast';e.t=0;[e.hx,e.hz]=leadPt(.6);telegraph(e.hx,e.hz,3.2,.9,null,0xb9b4ff)}else if(e.cd<=0&&dp<14){e.cd=2.6;eproj(e,{n:1,spd:11,col:0xb9b4ff,size:.2,dmg:e.dmg*.7,lead:.2})}fin(e)};
AIX.b3burrow=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.bc=(e.bc===undefined?2:e.bc)-dt;
 if(e.st==='sink'){const k=Math.min(1,e.t/.6);if(r.body)r.body.position.y=e.by0-k*1.2;if(Math.random()<dt*20)sparks.emit(e.x,e.y+.2,e.z,0x6a4428,2,3,.2,.4,-2);if(e.t>.6){e.st='under';e.t=0;e.under=1;e.g.visible=false}return fin(e)}
 if(e.st==='under'){moveToward(e,TX,TZ,7,dt);if(Math.random()<dt*22)sparks.emit(e.x,RT.terr.H(e.x,e.z)+.1,e.z,0x4dffc3,1,2,.2,.4,-1);if(dp<1.6||e.t>2.2){e.st='erupt';e.t=0;e.ex=TX;e.ez=TZ;telegraph(e.ex,e.ez,2.3,.75,null,0x4dffc3)}return fin(e)}
 if(e.st==='erupt'){if(e.t>.75){e.x=e.ex;e.z=e.ez;e.y=RT.terr.H(e.x,e.z);e.g.visible=true;e.under=0;if(r.body)r.body.position.y=e.by0;boomAt(e.x,e.z,2.3,e.dmg,0x4dffc3);hazard(e.x,e.z,2.4,6,{kind:'thorn',dmg:e.dmg*.3});CY.shake=Math.max(CY.shake,.4);e.st='root';e.t=0;e.rn=0}return fin(e)}
 if(e.st==='root'){faceT(e,dt,2);walkAnim(e,dt,0);if(e.t>.5&&e.rn<2&&e.t>.5+e.rn*.9){e.rn++;ringShots(e,8,8,e.dmg*.5,0x4dffc3,'thorn',e.rn*.4)}if(e.t>2.4){e.st='idle';e.t=0;e.bc=5}return fin(e)}
 faceT(e,dt,3);if(dp>2.4){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);
 if(e.bc<=0&&dp>3){e.st='sink';e.t=0}else if(e.cd<=0&&dp<3){e.cd=2;boomAt(e.x+Math.sin(e.f)*1.4,e.z+Math.cos(e.f)*1.4,1.8,e.dmg*.8,0x4dffc3)}fin(e)};
AIX.b3cling=(e,dt,dxp,dzp,dp,D)=>{
 if(e.st==='cling'){P.cling3=TIME+.15;e.x=P.x-Math.sin(P.face)*.35;e.z=P.z-Math.cos(P.face)*.35;e.y=P.y+1.2;e.f=P.face;e.ct=(e.ct||0)-dt;if(e.ct<=0){e.ct=.8;hurtPlayer(e.dmg*.6,e.x,e.z,0,true)}
  if(Math.random()<dt*10)sparks.emit(e.x,e.y+.3,e.z,0xb9b4ff,1,1,.2,.3,0);
  if(P.roll>0||P.dash||P.leap||e.t>3.2||P.dead){e.st='thrown';e.t=0;e.y=RT.terr.H(e.x,e.z);e.kx=-Math.sin(P.face)*10;e.kz=-Math.cos(P.face)*10;e.stun=Math.max(e.stun||0,.9);try{dmgNum(e.x,e.y+1,e.z,'SHAKEN OFF','')}catch(x){}}
  e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;return}
 if(e.st==='thrown'){moveActor(e,e.kx*dt,e.kz*dt,dt,false);if(e.t>.9){e.st='idle';e.t=0;e.cd=2.5}return fin(e)}
 if(e.st==='leap'){const k=Math.min(1,e.t/.45);e.x=e.sx+(e.lx-e.sx)*k;e.z=e.sz+(e.lz-e.sz)*k;e.hop=Math.sin(k*Math.PI)*1.6;if(k>=1){e.hop=0;if(Math.hypot(P.x-e.x,P.z-e.z)<1.4&&!P.dead&&P.roll<=0&&!(typeof TGT!=='undefined'&&TGT)){e.st='cling';e.t=0;e.ct=.4;sfx(700,.1,'sine',.04,-300);try{toast('A <b>Quietling</b> clings to you: dodge to shake it off','bad')}catch(x){}}else{e.st='idle';e.t=0;e.cd=1.6}}return fin(e)}
 faceT(e,dt,10);if(dp>1.2){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);if(e.cd<=0&&dp<4.2){e.st='leap';e.t=0;e.sx=e.x;e.sz=e.z;e.lx=TX;e.lz=TZ}fin(e)};
AIX.b3shard=(e,dt,dxp,dzp,dp,D)=>{if(stIdle(e)&&dp>D.reach+1){e.zz=(e.zz||0)+dt;const side=Math.sin(e.zz*3.2)>0?1:-1;e.side=side*.7}else e.side=0;const r=aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,hit:D.hit,kb:D.kb});e.side=0;return r};
AIX.b3smith=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.sc2=(e.sc2===undefined?3:e.sc2)-dt;
 if(e.st==='build'){faceT(e,dt,2);if(r.body)r.body.position.y=e.by0-.3*Math.min(1,e.t/.5);if(r.armR)r.armR.rotation.x=-2.4+Math.min(1,e.t)*1.8;if(Math.random()<dt*16)sparks.emit(e.bx,RT.terr.H(e.bx,e.bz)+.4,e.bz,0x4dffc3,2,3,.2,.4,-2);
  if(e.t>1.2){const a=spawnEnemy('vowanvil',e.bx,e.bz,'summon',null);if(a){a.aggro=true;a.owner=e;sparks.ring(e.bx,a.y+.3,e.bz,0x4dffc3,22,6,.3,.5)}sfx(240,.3,'square',.05,-60);if(r.body)r.body.position.y=e.by0;e.st='idle';e.t=0;e.sc2=9}return fin(e)}
 if(stIdle(e)&&e.sc2<=0&&dp<16){let n=0;for(const q of ENEM)if(!q.dead&&q.kind==='vowanvil'&&q.owner===e)n++;if(n<2){e.st='build';e.t=0;const a=e.f+(Math.random()<.5?1:-1)*1.1;[e.bx,e.bz]=inArena(e.x+Math.sin(a)*2.4,e.z+Math.cos(a)*2.4);telegraph(e.bx,e.bz,1.2,1.2,null,0x4dffc3);return fin(e)}e.sc2=4}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,slam:1,hit:D.hit,kb:D.kb})};
AIX.b3turret=(e,dt,dxp,dzp,dp,D)=>{faceT(e,dt,3);e.kx=e.kz=0;if(e.cd<=0&&dp<20&&e.aggro){e.cd=2.4;eproj(e,{n:3,spread:.35,spd:12,col:0x4dffc3,size:.2,dmg:e.dmg,oy:.8,lead:.15,sfx:520})}fin(e)};
const killBeam=e=>{if(e.beam){try{RT.root.remove(e.beam)}catch(x){}e.beam=null}};
AIX.b3gild=(e,dt,dxp,dzp,dp,D)=>{flyY(e,dt);e.gt=(e.gt||0)-dt;
 if(e.gt<=0||!e.pat||e.pat.dead||e.pat.hp>=e.pat.max){e.gt=1;let b=null,bf=.98;for(const q of ENEM){if(q===e||q.dead||q.kind==='vowanvil'||q.kind==='gilder')continue;const f=q.hp/q.max,d=Math.hypot(q.x-e.x,q.z-e.z);if(d<16&&f<bf){bf=f;b=q}}e.pat=b}
 const p=e.pat;if(p){const a=Math.atan2(e.x-p.x,e.z-p.z),tx=p.x+Math.sin(a)*3.4,tz=p.z+Math.cos(a)*3.4;moveToward(e,tx,tz,e.spd,dt);e.f+=angd(e.f,FACE(p.x-e.x,p.z-e.z))*Math.min(1,dt*6);
  if(Math.hypot(p.x-e.x,p.z-e.z)<6){p.hp=Math.min(p.max,p.hp+p.max*.055*dt);p.wardT=Math.max(p.wardT||0,.4);if(!e.beam){e.beam=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffe080,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));RT.root.add(e.beam);ownFx(e.beam,{own:e})}
   const y1=e.y+1.6,y2=p.y+p.h*.6,dx=p.x-e.x,dz=p.z-e.z,L=Math.hypot(dx,dz,y2-y1);e.beam.position.set((e.x+p.x)/2,(y1+y2)/2,(e.z+p.z)/2);e.beam.scale.set(.09,.09,L);e.beam.lookAt(p.x,y2,p.z);if(Math.random()<dt*14)sparks.emit(p.x,p.y+p.h*.6,p.z,0xffe080,2,2,.2,.4,1)}else killBeam(e)}
 else{killBeam(e);kite(e,dt,dp,{lo:7,hi:11});if(e.cd<=0&&dp<12){e.cd=3.2;const[x,z]=leadPt(.4);hazard(x,z,1.5,4.5,{kind:'gilt',dmg:e.dmg*.4,delay:.6})}}
 e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f};
AIX.b3lob=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(e.st==='throw'){faceT(e,dt,5);if(r.armL)r.armL.rotation.x=-2.6*Math.min(1,e.t/.45);if(e.t>.5){if(r.armL)r.armL.rotation.x=.4;const n=e.hp<e.max*.5?3:2;for(let i=0;i<n;i++){const[x,z]=i?nearPt(3.5):leadPt(.9),dm=e.dmg;lob(e.x,e.y+2.4,e.z,x,z,1.1,4,'coin',0xffc35a,1.8,()=>{boomAt(x,z,1.8,dm,0xffc35a);hazard(x,z,1.6,5,{kind:'gilt',dmg:dm*.3,delay:0})})}sfx(700,.15,'triangle',.05,-200);e.st='idle';e.t=0;e.cd=2.8+Math.random()}return fin(e)}
 kite(e,dt,dp,{lo:8,hi:13});if(e.cd<=0&&dp<18){e.st='throw';e.t=0}fin(e)};
/* the Absolver remembers allies who fall near it and raises them again */
AIX.b3absolve=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;e.q=e.q||[];e.nrev=e.nrev||0;
 if(e.st==='absolve'){const c=e.cur;faceT(e,dt,4);if(r.armR)r.armR.rotation.x=-2.6;if(Math.random()<dt*18)sparks.emit(c.x,RT.terr.H(c.x,c.z)+.2+Math.random()*2,c.z,0xff6a8a,1,1.5,.25,.5,2);
  if(e.ab0-e.hp>e.max*.1){e.st='idle';e.t=0;e.cd=1.5;e.stun=Math.max(e.stun||0,1.2);try{dmgNum(e.x,e.y+e.h+.4,e.z,'ABSOLUTION BROKEN','crit')}catch(x){}sparks.ring(c.x,RT.terr.H(c.x,c.z)+.2,c.z,0xffffff,22,6,.3,.5);if(r.armR)r.armR.rotation.x=0;return fin(e)}
  if(e.t>1.7){const h=spawnEnemy(c.kind,c.x,c.z,'pardoned',null);if(h){h.aggro=true;h.hp=h.max=Math.round(h.max*.6);sparks.ring(c.x,h.y+.3,c.z,0xff6a8a,30,7,.3,.6);sparks.emit(c.x,h.y+1,c.z,0xffc35a,20,6,.3,.6,-3);try{dmgNum(c.x,h.y+h.h+.4,c.z,'PARDONED','crit')}catch(x){}}e.nrev++;sfx(520,.4,'sine',.05,260);if(r.armR)r.armR.rotation.x=1;e.st='idle';e.t=0;e.cd=1.2}return fin(e)}
 if(stIdle(e)&&e.q.length&&e.nrev<3){const c=e.q[0];const d=Math.hypot(c.x-e.x,c.z-e.z);if(d>5.5){faceT(e,dt,4);moveToward(e,c.x,c.z,e.spd*1.3,dt);walkAnim(e,dt,e.spd);return fin(e)}e.q.shift();e.cur=c;e.st='absolve';e.t=0;e.ab0=e.hp;telegraph(c.x,c.z,1.6,1.7,null,0xff6a8a);return fin(e)}
 return aiMelee(e,dt,dxp,dzp,dp,{reach:D.reach,wind:D.wind,rec:D.rec,hit:D.hit,kb:D.kb})};
{const _k=killEnemy;killEnemy=function(e){const ok=e&&!e.dead&&!e.boss&&e.tag!=='pardoned'&&e.tag!=='split'&&!['absolver','vowanvil','shardlet','quietling'].includes(e.kind);const x=e&&e.x,z=e&&e.z,k=e&&e.kind,splits=e&&!e.dead&&e.kind==='shardling';
 if(e)killBeam(e);if(e&&e.sweep){try{RT.root.remove(e.sweep.m)}catch(x){}e.sweep=null}if(e&&e.st==='cling'){e.st='idle'}
 const r=_k.apply(this,arguments);try{if(ok)for(const q of ENEM)if(!q.dead&&q.kind==='absolver'&&Math.hypot(q.x-x,q.z-z)<13&&(q.q||(q.q=[])).length<3){q.q.push({kind:k,x,z});break}
  if(splits)for(const s of[-1,1]){const h=spawnEnemy('shardlet',x+s*.8,z+s*.4,'split',null);if(h){h.aggro=true;h.kx=s*6;sparks.emit(x,h.y+.6,z,0xff8a3a,8,4,.2,.4,-2)}}}catch(x){}return r}}
AIX.b3spin=(e,dt,dxp,dzp,dp,D)=>{const r=e.rig;
 if(e.st==='swind'){faceT(e,dt,6);if(r.armL)r.armL.rotation.z=.8*Math.min(1,e.t/.5);if(r.armR)r.armR.rotation.z=-.8*Math.min(1,e.t/.5);if(e.t>.5){e.st='spin';e.t=0;e.wt=0}return fin(e)}
 if(e.st==='spin'){moveToward(e,TX,TZ,e.spd*1.25,dt);e.f+=dt*16;if(r.armL){r.armL.rotation.z=1.5;r.armR.rotation.z=-1.5}e.wt-=dt;if(e.wt<=0){e.wt=.4;if(Math.hypot(TX-e.x,TZ-e.z)<2.3+P.r&&Math.abs(P.y-e.y)<2)hurtPlayer(e.dmg,e.x,e.z,7);sparks.ring(e.x,e.y+1.2,e.z,0xff6a8a,14,5,.2,.3);sfx(300+Math.random()*80,.06,'square',.03,-80)}
  if(e.t>2.4){e.st='dizzy';e.t=0;e.expo=TIME+1.8;try{dmgNum(e.x,e.y+e.h+.4,e.z,'REELING','crit')}catch(x){}if(r.armL){r.armL.rotation.z=0;r.armR.rotation.z=0}}e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;return}
 if(e.st==='dizzy'){e.f+=dt*2*Math.sin(e.t*5);if(Math.random()<dt*8)sparks.emit(e.x,e.y+e.h+.2,e.z,0xffe6a0,1,1,.2,.3,0);if(e.t>1.8){e.st='idle';e.t=0;e.cd=2.2}return fin(e)}
 faceT(e,dt,6);if(dp>2){moveToward(e,TX,TZ,e.spd,dt);walkAnim(e,dt,e.spd)}else walkAnim(e,dt,0);if(e.cd<=0&&dp<5.5){e.st='swind';e.t=0}fin(e)};
AIX.b3rook=(e,dt,dxp,dzp,dp,D)=>{flyY(e,dt);
 if(e.st==='rdash'){const k=Math.min(1,e.t/.55);e.x=e.sx+(e.dx-e.sx)*k;e.z=e.sz+(e.dz-e.sz)*k;lineUpd(e,0);if(Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.6&&!e.hitC&&Math.abs(P.y-e.y)<3)e.hitC=hurtPlayer(e.dmg,e.x,e.z,10)?1:0;if(k>=1){cleanTele(e);e.st='idle';e.t=0;e.cd=Math.max(e.cd,.6)}e.g.position.set(e.x,e.y,e.z);return}
 if(e.st==='rtele'){lineUpd(e,e.t/.6);if(e.t>.6){e.st='rdash';e.t=0;e.hitC=0}return fin(e)}
 if(e.st==='judge'){if(e.t>1.1){const dm=e.dmg*.9;for(let q=0;q<4;q++){const a=q*Math.PI/2;lineOf(e,a,6,2.1,1.1,.02,.05,dm,0xffe6a0);hzLine(e.x,e.z,a,6,2.1,.9,3.5,{kind:'rule',dmg:e.dmg*.25,delay:.4})}CY.shake=Math.max(CY.shake,.5);sfx(90,.4,'sawtooth',.07,-20);e.st='idle';e.t=0;e.cd=2.6}return fin(e)}
 e.f+=dt*.4;const ax=Math.abs(TX-e.x),az=Math.abs(TZ-e.z);
 if(e.cd<=0&&dp<16){if(ax<1.6||az<1.6){e.st='judge';e.t=0;for(let q=0;q<4;q++){const a=q*Math.PI/2;for(let i=1;i<=6;i++)telegraph(e.x+Math.sin(a)*i*2.1,e.z+Math.cos(a)*i*2.1,1.1,1.1,null,0xffe6a0)}}
  else{e.st='rtele';e.t=0;e.sx=e.x;e.sz=e.z;if(ax<az){e.dx=e.x;[,e.dz]=inArena(0,TZ);e.f=TZ>e.z?0:Math.PI}else{[e.dx]=inArena(TX,0);e.dz=e.z;e.f=TX>e.x?Math.PI/2:-Math.PI/2}e.tele=lineTele(Math.hypot(e.dx-e.x,e.dz-e.z)+1,1.4)}}
 fin(e)};
AIX.b3sweep=(e,dt,dxp,dzp,dp,D)=>{e.sw=(e.sw===undefined?3:e.sw)-dt;
 if(e.st==='sweep'){flyY(e,dt);const S_=e.sweep;S_.a+=S_.dir*1.55*dt;S_.m.position.set(e.x,RT.terr.H(e.x,e.z)+.6,e.z);S_.m.rotation.y=S_.a;S_.m.material.opacity=.55+Math.sin(e.t*12)*.15;e.f=S_.a;
  const dx=P.x-e.x,dz=P.z-e.z,al=dx*Math.sin(S_.a)+dz*Math.cos(S_.a),pe=Math.abs(dx*Math.cos(S_.a)-dz*Math.sin(S_.a)),air=P.y-RT.terr.H(P.x,P.z)>.8;
  if(e.t>.6&&al>0&&al<11.5&&pe<.8&&!air&&P.roll<=0){if(!S_.ht||TIME-S_.ht>.6){S_.ht=TIME;hurtPlayer(e.dmg,e.x,e.z,7)}}
  if(e.t>3.4){try{RT.root.remove(S_.m)}catch(x){}e.sweep=null;e.st='idle';e.t=0;e.sw=7}e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.f;return}
 kite(e,dt,dp,{lo:7,hi:11});
 if(e.sw<=0&&dp<11){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,11.5).translate(0,5.75,0).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));RT.root.add(m);ownFx(m,{own:e,st:'sweep'});
  e.sweep={m,a:FACE(TX-e.x,TZ-e.z)+(Math.random()<.5?1.4:-1.4),dir:Math.random()<.5?1:-1};e.st='sweep';e.t=0;sfx(400,.5,'sawtooth',.04,200);try{toast('An <b>Edict</b> sweeps the floor: jump or roll through the beam','bad')}catch(x){}}
 else if(e.cd<=0&&dp<14){e.cd=2.4;eproj(e,{n:1,spd:10,col:0xffe6a0,size:.24,dmg:e.dmg*.7,lead:.2})}fin(e)};
/* damage rules: a burrowed Briar can't be hit; a clinging Quietling drops off when hurt; Venial's seal turns your hits into his healing */
{const _h=hurtEnemy;hurtEnemy=function(e,d,dx,dz,kb,crit){
 if(e&&e.under){if(!e._ut||TIME-e._ut>.4){e._ut=TIME;try{dmgNum(e.x,RT.terr.H(e.x,e.z)+1,e.z,'BURROWED','')}catch(x){}}return}
 if(e&&e.kind==='venial'&&P.mark3>TIME&&!e.dead&&!(typeof AKC!=='undefined'&&AKC)){const g=Math.round(d*.8);e.hp=Math.min(e.max,e.hp+g);try{dmgNum(e.x,e.y+e.h+.4,e.z,'PARDON PAID +'+g,'heal');updateBoss(e)}catch(x){}sparks.emit(e.x,e.y+e.h*.6,e.z,0xff6a8a,6,4,.2,.3,1);return}
 const r=_h.apply(this,arguments);try{if(e&&e.st==='cling'&&!e.dead){e.st='thrown';e.t=0;e.y=RT.terr.H(e.x,e.z);e.kx=(dx||0)*8;e.kz=(dz||0)*8}}catch(x){}return r}}

/* ---------- boss moves · Silentia ---------- */
const silPhase=e=>{};
Object.assign(BM,{
 b3bell:{T:1.0,start(e){e.tx=e.x+Math.sin(e.f)*3.4;e.tz=e.z+Math.cos(e.f)*3.4;telegraph(e.tx,e.tz,3.6,1,null,e.hc)},tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.8*Math.min(1,e.t/.9)},
  fire(e){boomAt(e.tx,e.tz,3.6,e.dmg,e.hc,e.y);hazard(e.tx,e.tz,3,4.5,{kind:'hush',dmg:e.dmg*.15,tick:.9,delay:.2});CY.shake=.7;sfx(200,.6,'sine',.07,-80);if(e.rig.armR)e.rig.armR.rotation.x=1},cd:h=>h<.5?1:1.4},
 b3thorns:{T:.9,start(e){const dm=e.dmg*.7;for(const o of[-.4,0,.4]){lineOf(e,e.f+o,6,2.3,1.3,.9,.1,dm,0x4dffc3);hzLine(e.x,e.z,e.f+o,6,2.3,1.2,6,{kind:'thorn',dmg:e.dmg*.22,delay:1,stagger:.1})}},tick(e,dt){faceT(e,dt,5);if(e.rig.armL)e.rig.armL.rotation.x=-2.2},fire(e){sfx(140,.4,'sawtooth',.06,-40);CY.shake=.5},cd:()=>1.3},
 b3hedge:{T:1.6,start(e){const cx=TX,cz=TZ,gap=Math.random()*TAU,N=14;e.hx=cx;e.hz=cz;for(let i=0;i<N;i++){const a=i/N*TAU;if(Math.abs(angd(a,gap))<.5)continue;const x=cx+Math.sin(a)*4.8,z=cz+Math.cos(a)*4.8;hazard(x,z,1.15,7,{kind:'thorn',dmg:e.dmg*.3,delay:.2})}
   telegraph(cx,cz,4.2,1.6,()=>boomAt(cx,cz,4.2,e.dmg*1.1,0x4dffc3),0x4dffc3);try{toast('<b>Silentia</b> raises a hedge: find the gap!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8;if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){CY.shake=.6;sfx(80,.5,'sawtooth',.08,-20)},cd:()=>1.4},
 b3hushfield:{T:.9,start(e){const pts=[leadPt(.5),nearPt(6),nearPt(7)];for(const[x,z]of pts){telegraph(x,z,3,.9,null,0xb9b4ff);hazard(x,z,3,5.5,{kind:'hush',dmg:e.dmg*.15,tick:.9,delay:.9})}},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.6},fire(e){sfx(160,.6,'sine',.06,-60);sparks.ring(e.x,e.y+3,e.z,0xb9b4ff,30,7,.3,.6)},cd:()=>1.2},
 b3quiet:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['quietling','quietling','quietling'],3,0xb9b4ff)},cd:()=>1.2},
 b3petals:{T:.6,tick(e,dt){faceT(e,dt,3)},fire(e){e.pa=Math.random()*TAU;e.pt=0},act:2.4,actTick(e,dt){e.pt-=dt;if(e.pt<=0){e.pt=.18;e.pa+=.42;for(let i=0;i<3;i++)rshot(e,e.pa+i*TAU/3,8,e.dmg*.4,i%2?0xb9b4ff:0x4dffc3,'petal')}},cd:()=>1.2}});
/* ---------- Magnifex ---------- */
const magPhase=e=>{if(!e.ph2&&e.hp/e.max<.45){e.ph2=1;try{B3.magPlates(e.rig,false)}catch(x){}e.spd*=1.4;e.spd0=e.spd;e.arm=Math.round((e.arm||0)*.3);try{toast('<b>Magnifex</b> drops its plating: smaller, faster, honest!','bad')}catch(x){}
 for(let i=0;i<8;i++){const a=i/8*TAU;hazard(e.x+Math.sin(a)*4,e.z+Math.cos(a)*4,1.4,8,{kind:'gold',dmg:e.dmg*.3,delay:.3})}sparks.ring(e.x,e.y+2,e.z,0xffc35a,50,10,.3,.8);CY.shake=1;sfx(70,.8,'sawtooth',.09,-30)}};
Object.assign(BM,{
 b3maul:{T:1.1,start(e){magPhase(e);e.tx=e.x+Math.sin(e.f)*3.6;e.tz=e.z+Math.cos(e.f)*3.6;telegraph(e.tx,e.tz,4,1.1,null,0xffc35a)},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.9*Math.min(1,e.t/1)},
  fire(e){boomAt(e.tx,e.tz,4,e.dmg,0xffc35a,e.y);hazard(e.tx,e.tz,2.6,7,{kind:'gold',dmg:e.dmg*.3,delay:.2});shockwave(e.tx,e.tz,10,14,e.dmg*.45,0xffb040,e.y);CY.shake=1;HS=.06;sfx(50,.6,'sawtooth',.1,-20);if(e.rig.armR)e.rig.armR.rotation.x=1},cd:h=>h<.45?.9:1.5},
 b3pour:{T:.9,start(e){magPhase(e);const dm=e.dmg*.65;lineOf(e,e.f,7,2.2,1.4,.9,.12,dm,0xffb040);hzLine(e.x,e.z,e.f,7,2.2,1.5,6,{kind:'gold',dmg:e.dmg*.28,delay:1,stagger:.12})},tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-2},fire(e){sfx(120,.6,'sawtooth',.06,-30)},cd:()=>1.3},
 b3anvils:{T:.8,start(e){magPhase(e);for(let i=0;i<6;i++){const[x,z]=i?nearPt(7):leadPt(.8),dm=e.dmg*.8,gold=i%2===0;lob(x+(Math.random()-.5)*2,RT.terr.H(x,z)+14,z,x,z,1.1+i*.12,.1,'ingot',0x2e2a30,2.1,()=>{boomAt(x,z,2.1,dm,0xffc35a);if(gold)hazard(x,z,1.6,6,{kind:'gold',dmg:dm*.3,delay:0})})}try{toast('Anvils fall from the cranes!','bad')}catch(x){}},
  tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8},fire(e){sfx(300,.3,'square',.05,-100)},cd:()=>1.3},
 b3gesture:{T:2.0,start(e){magPhase(e);telegraph(e.x,e.z,6,2,null,0xffc35a);try{toast('<b>The Grand Gesture</b>: jump the waves!','bad')}catch(x){}},tick(e,dt){faceT(e,dt,2);if(e.rig.armR)e.rig.armR.rotation.x=-3;if(e.rig.armL)e.rig.armL.rotation.x=-3;if(Math.random()<dt*30)sparks.emit(e.x,e.y+e.h,e.z,0xffc35a,2,4,.3,.6,2)},
  fire(e){boomAt(e.x,e.z,6,e.dmg*1.2,0xffc35a,e.y);e.w2=0;shockwave(e.x,e.z,9,24,e.dmg*.55,0xffc35a,e.y);CY.shake=1.2;HS=.08;sfx(40,.8,'sawtooth',.1,-20)},act:1.6,actTick(e){if(e.t>2.5&&e.w2===0){e.w2=1;shockwave(e.x,e.z,10,24,e.dmg*.55,0xfff0c0,e.y)}if(e.t>3.1&&e.w2===1){e.w2=2;shockwave(e.x,e.z,11,24,e.dmg*.55,0xffb040,e.y)}},cd:()=>1.8},
 b3smiths:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['oathsmith','shardling','shardling'],3,0xffc35a)},cd:()=>1.2},
 b3rush:{T:.7,start(e){e.dir=FACE(TX-e.x,TZ-e.z);e.f=e.dir;e.tele=lineTele(14,2.4)},tick(e,dt){lineUpd(e,e.t/.7)},fire(e){cleanTele(e);e.hitC=0;e.trT=0},act:.8,actTick(e,dt){moveActor(e,Math.sin(e.dir)*18*dt,Math.cos(e.dir)*18*dt,dt,false);e.trT-=dt;if(e.trT<=0){e.trT=.12;hazard(e.x,e.z,1.3,5,{kind:'gold',dmg:e.dmg*.25,delay:.15})}
  if(!e.hitC&&Math.hypot(TX-e.x,TZ-e.z)<e.r+P.r+.8&&Math.abs(P.y-e.y)<2.5)e.hitC=hurtPlayer(e.dmg,e.x,e.z,12)?1:0},cd:()=>1}});
/* ---------- Venial ---------- */
Object.assign(BM,{
 b3coins:{T:.7,tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-2.4},fire(e){const n=e.hp/e.max<.5?7:5;for(let i=0;i<n;i++){const[x,z]=i?nearPt(6):leadPt(.9),dm=e.dmg*.75;lob(e.x,e.y+3,e.z,x,z,1.1+i*.08,5,'coin',0xffc35a,1.9,()=>{boomAt(x,z,1.9,dm,0xffc35a);hazard(x,z,1.6,5,{kind:'gilt',dmg:dm*.3,delay:0})})}sfx(800,.2,'triangle',.05,-300)},cd:()=>1.2},
 b3seal:{T:1.2,tick(e,dt){faceT(e,dt,4);if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){P.mark3=TIME+4.2;try{toast('<b>Seal of Pardon</b>: every hit you land heals Venial. <b>Stop attacking</b> for 4 seconds!','bad');titleCard('SEAL OF PARDON','Stop attacking','Your blows pay for his forgiveness')}catch(x){}sparks.ring(P.x,P.y+2.4,P.z,0xff6a8a,30,5,.3,.6);sfx(300,.6,'sine',.07,300)},cd:()=>1.3},
 b3toll:{T:.9,tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8;if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){shockwave(e.x,e.z,8,20,e.dmg*.55,0xff6a8a,e.y);ringShots(e,12,9,e.dmg*.4,0xffc35a,'coin');e.n2=0;sfx(220,.8,'sine',.08,-40);CY.shake=.5},act:1,actTick(e){if(e.t>1.5&&!e.n2){e.n2=1;shockwave(e.x,e.z,9,20,e.dmg*.55,0xffc35a,e.y);ringShots(e,12,9,e.dmg*.4,0xff6a8a,'coin',.26)}},cd:()=>1.4},
 b3ledger:{T:1.0,start(e){const cx=TX,cz=TZ,a0=Math.random()*Math.PI/2;for(let q=0;q<4;q++){const a=a0+q*Math.PI/2;for(let i=0;i<5;i++){const x=cx+Math.sin(a)*i*1.8,z=cz+Math.cos(a)*i*1.8;telegraph(x,z,1,1,null,0xff4a6a)}hzLine(cx-Math.sin(a)*1.8,cz-Math.cos(a)*1.8,a,5,1.8,1,5,{kind:'wax',dmg:e.dmg*.25,delay:1})}telegraph(cx,cz,1.6,1,()=>boomAt(cx,cz,1.6,e.dmg*.8,0xff4a6a),0xff4a6a)},
  tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-1.8},fire(e){sfx(180,.4,'square',.05,-80)},cd:()=>1.3},
 b3glide:{T:.5,start(e){const a=FACE(TX-e.x,TZ-e.z)+(Math.random()<.5?1.6:-1.6);[e.gx,e.gz]=inArena(TX+Math.sin(a)*9,TZ+Math.cos(a)*9);e.sx=e.x;e.sz=e.z},tick(e,dt){faceT(e,dt,3)},fire(e){e.trT=0},act:1.1,
  actTick(e,dt){const k=Math.min(1,(e.t-.5)/1.1);e.x=e.sx+(e.gx-e.sx)*k;e.z=e.sz+(e.gz-e.sz)*k;e.trT-=dt;if(e.trT<=0){e.trT=.14;hazard(e.x,e.z,1.3,5,{kind:'gilt',dmg:e.dmg*.25,delay:.2})}if(k>=1)return 1},cd:()=>.8},
 b3choir:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['penitent','penitent','absolver'],3,0xff6a8a);try{toast('<b>Venial</b> calls his choir of the pardoned','bad')}catch(x){}},cd:()=>1.2}});
/* ---------- Absolon: a fixed rule, then the scales break ---------- */
const ARULE=['b3rverdict','b3rcross','b3rprec','b3rweigh'],ARULEN={b3rverdict:'VERDICT',b3rcross:'CROSS',b3rprec:'PRECEDENT',b3rweigh:'WEIGHING'};
const absoPhase=e=>{const f=e.hp/e.max;
 if(!e.ph2&&f<.6){e.ph2=1;e.praxT=4;try{B3.absoBreak(e.rig,true)}catch(x){}try{titleCard('THE SCALES BREAK','Aequivar joins the trial','"I set you down. I will help you stand up differently."');toast('<b>Aequivar</b> joins the fight: when Praxis falls on Absolon, <b>strike!</b>','good')}catch(x){}CY.shake=1;sfx(60,1,'sawtooth',.09,30);sparks.ring(e.x,e.y+3,e.z,0xffc35a,50,11,.3,.8)}
 if(!e.ph3&&f<.25){e.ph3=1;e.spd*=1.25;e.spd0=e.spd;try{toast('<b>Absolon</b> tries to revise itself all at once…','bad')}catch(x){}sparks.ring(e.x,e.y+3,e.z,0xff3a1a,50,11,.3,.8)}};
{const _bp=bossPick;bossPick=function(e,D,dp,hpf){if(e&&e.kind==='absolon'){absoPhase(e);if(!e.ph2){const k=ARULE[(e.ri||0)%4];e.ri=(e.ri||0)+1;const nx=ARULEN[ARULE[e.ri%4]];try{dmgNum(e.x,e.y+e.h+1,e.z,'THE RULE · NEXT: '+nx,'')}catch(x){}return D.moves.find(m=>m[0]===k)||[k,1,{}]}}return _bp.apply(this,arguments)}}
const absoRule=(e,k)=>({b3rverdict(){e.tx=e.x+Math.sin(e.f)*3.8;e.tz=e.z+Math.cos(e.f)*3.8;telegraph(e.tx,e.tz,4.6,1.1,()=>{boomAt(e.tx,e.tz,4.6,e.dmg,0xffe6a0,e.y);hazard(e.tx,e.tz,2.4,4,{kind:'rule',dmg:e.dmg*.25})},0xffe6a0)},
 b3rcross(){const cx=TX,cz=TZ;for(let q=0;q<4;q++){const a=q*Math.PI/2+(e.ph3?Math.PI/4:0);for(let i=0;i<7;i++){const x=cx+Math.sin(a)*i*2,z=cz+Math.cos(a)*i*2;if(q>0&&i===0)continue;telegraph(x,z,1.2,1.1,()=>boomAt(x,z,1.2,e.dmg*.8,0xffe6a0),0xffe6a0)}hzLine(cx,cz,a,6,2,1,4,{kind:'rule',dmg:e.dmg*.22,delay:1.2})}},
 b3rweigh(){const a=Math.random()*TAU,x1=TX+Math.sin(a)*1.8,z1=TZ+Math.cos(a)*1.8,x2=TX-Math.sin(a)*1.8,z2=TZ-Math.cos(a)*1.8,dm=e.dmg;telegraph(x1,z1,3.8,1.3,()=>{boomAt(x1,z1,3.8,dm,0xffc35a);hazard(x1,z1,3,5,{kind:'sun',dmg:dm*.25})},0xffc35a);telegraph(x2,z2,3.8,2.2,()=>{boomAt(x2,z2,3.8,dm,0xff3a1a);hazard(x2,z2,3,5,{kind:'ember',dmg:dm*.25})},0xff3a1a)}})[k]();
Object.assign(BM,{
 b3rverdict:{T:1.1,start(e){absoRule(e,'b3rverdict')},tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.9*Math.min(1,e.t/1)},fire(e){CY.shake=.9;HS=.05;sfx(55,.6,'sawtooth',.09,-20);if(e.rig.armR)e.rig.armR.rotation.x=1},cd:h=>h<.25?.8:1.2},
 b3rcross:{T:1.1,start(e){absoRule(e,'b3rcross')},tick(e,dt){faceT(e,dt,3);if(e.rig.armL)e.rig.armL.rotation.x=-2.8;if(e.rig.armR)e.rig.armR.rotation.x=-2.8},fire(e){CY.shake=.6;sfx(90,.5,'sawtooth',.07,-20)},cd:()=>1.2},
 b3rprec:{T:.6,start(e){e.jn=0},tick(e,dt){faceT(e,dt,4)},fire(e){e.jt=0},act:3,actTick(e,dt){e.jt-=dt;if(e.jt<=0&&e.jn<3){e.jt=.95;e.jn++;const x=TX,z=TZ,dm=e.dmg*.85;telegraph(x,z,3,.8,()=>{e.x=x;e.z=z;e.y=RT.terr.H(x,z);boomAt(x,z,3,dm,0xffe6a0,e.y);shockwave(x,z,9,10,dm*.4,0xffe6a0,e.y);hazard(x,z,1.8,4,{kind:'rule',dmg:dm*.2});CY.shake=.8},0xffe6a0)}if(e.jn>=3&&e.jt<=-.1)return 1},cd:()=>1.2},
 b3rweigh:{T:1.0,start(e){absoRule(e,'b3rweigh')},tick(e,dt){faceT(e,dt,4);if(e.rig.armL)e.rig.armL.rotation.x=-1.8},fire(e){sfx(520,.5,'sine',.05,-260)},cd:()=>1.4},
 b3revise:{T:1.2,start(e){absoPhase(e);const a=ARULE.filter(k=>k!=='b3rprec');const k1=a[Math.floor(Math.random()*a.length)];let k2=a[Math.floor(Math.random()*a.length)];if(k2===k1)k2=a[(a.indexOf(k1)+1)%a.length];absoRule(e,k1);absoRule(e,k2);try{dmgNum(e.x,e.y+e.h+1,e.z,'REVISING: '+ARULEN[k1]+' + '+ARULEN[k2],'crit')}catch(x){}},
  tick(e,dt){faceT(e,dt,3);if(e.rig.armR)e.rig.armR.rotation.x=-2.8;if(e.rig.armL)e.rig.armL.rotation.x=-2.8},fire(e){CY.shake=.8;sfx(70,.6,'sawtooth',.08,-20)},cd:()=>1.4},
 b3edicts:{T:1.0,tick(e,dt){faceT(e,dt,3)},fire(e){summon(e,['edict','fixedrule'],2,0xffe6a0)},cd:()=>1.2},
 b3yinyang:{T:1.4,start(e){const a0=FACE(TX-e.x,TZ-e.z);for(const[side,col,kd,t0]of[[0,0xffc35a,'sun',1.4],[Math.PI,0xff3a1a,'ember',2.6]])for(let rr=3;rr<=13;rr+=3.3)for(let j=-2;j<=2;j++){const a=a0+side+j*.55,x=e.x+Math.sin(a)*rr,z=e.z+Math.cos(a)*rr;const dm=e.dmg*.7;telegraph(x,z,1.7,t0,()=>{boomAt(x,z,1.7,dm,col);if((j+rr)%2<1)hazard(x,z,1.4,3.5,{kind:kd,dmg:dm*.25})},col)}
   try{toast('Sun, then ember: <b>switch sides!</b>','bad')}catch(x){}},tick(e,dt){faceT(e,dt,2);if(e.rig.armR)e.rig.armR.rotation.x=-3;if(e.rig.armL)e.rig.armL.rotation.x=-3},fire(e){sfx(330,.8,'sine',.07,-120)},cd:()=>1.4}});
/* Aequivar fights beside you after the scales break: Praxis falls on Absolon and stuns it */
function praxisAssist(e,dt){if(!e.ph2||e.dead||e.act||P.dead)return;e.praxT=(e.praxT||10)-dt;if(e.praxT>0)return;e.praxT=13;const x=e.x,z=e.z;
 lob(x+6,RT.terr.H(x,z)+16,z+4,x,z,1.3,.1,'glyph',0xffc35a,3.4,()=>{if(e.dead)return;boomAt(x,z,0,0,0xffc35a);sparks.ring(x,RT.terr.H(x,z)+.4,z,0xffc35a,40,9,.3,.7);sparks.ring(x,RT.terr.H(x,z)+.6,z,0xff3a1a,30,7,.3,.6);
  if(Math.hypot(e.x-x,e.z-z)<4.5&&!e.invuln){try{hurtEnemy(e,e.max*.035,0,0,0,true)}catch(q){}e.stun=Math.max(e.stun||0,2.2);e.expo=TIME+3.2;try{dmgNum(e.x,e.y+e.h+1,e.z,'PRAXIS! STRIKE NOW','crit')}catch(q){}}CY.shake=1;HS=.08;sfx(50,.8,'sawtooth',.1,-20)});
 try{toast('<b>Aequivar</b>: "Praxis — now!"','good')}catch(q){}}

/* ---------- old bosses leave their ground behind too ---------- */
const wrapFire=(k,fn)=>{const B=BM[k];if(!B)return;const f=B.fire;B.fire=function(e){const r=f.apply(this,arguments);try{fn(e)}catch(x){console.warn('[b3 hz]',x)}return r}};
wrapFire('b3quake',e=>{for(const o of[-.45,0,.45])hzLine(e.x,e.z,e.f+o,5,2.4,1,5,{kind:'ember',dmg:e.dmg*.2,delay:.4,stagger:.12})});
wrapFire('b3chorus',e=>{hazard(e.x,e.z,4,4.5,{kind:'echo',dmg:e.dmg*.18,delay:.3})});
wrapFire('b3echofan',e=>{const[x,z]=leadPt(.5);hazard(x,z,2.2,5,{kind:'echo',dmg:e.dmg*.18,delay:.5})});
wrapFire('b3cleave',e=>{for(let i=0;i<6;i++){const a=i/6*TAU;hazard(e.x+Math.sin(a)*5.5,e.z+Math.cos(a)*5.5,1.4,5,{kind:e.ph2?'ember':'sun',dmg:e.dmg*.22,delay:.3})}});
wrapFire('b3balance',e=>{const[x,z]=leadPt(0);hazard(x,z,2.6,5,{kind:e.ph2?'ember':'sun',dmg:e.dmg*.2,delay:2.6})});
wrapFire('b3dive',e=>{});

/* ---------- FRENZY and ENRAGED for every Book III boss ---------- */
const PH3={promissor:['The Door Swings Open','The Promise Collapses'],polyphon:['Every Voice at Once','The Last Chorus'],aequivar:['The Wheel Turns','Perfect Judgement'],silentia:['The Garden Overgrows','The Last Silence'],
 magnifex:['The Promise Grows','Everything I Said I’d Do'],venial:['The Price Goes Up','Paid in Full'],absolon:['The Rule Bends','Judgement Without Appeal']};
const PLAN3={n:[[['haste',.55],['rage',.28]],[['haste',.68],['rage',.4]],[['rage',.76],['haste',.52],['rage',.26]]],
 f:[[['haste',.6],['rage',.3]],[['rage',.8],['haste',.56],['rage',.36],['haste',.16]],[['rage',.85],['haste',.66],['rage',.46],['haste',.28],['rage',.12]]]};
function phases3(e){const nm=PH3[e.kind];if(!nm)return null;const fin=e.kind==='absolon',L=(PLAN3[fin?'f':'n'])[e.lvI===undefined?1:e.lvI]||[];
 return L.map(([t,at])=>({type:t,at,fin,name:(t==='haste'?'FRENZY · ':'ENRAGED · ')+nm[t==='haste'?0:1].toUpperCase(),sub:t==='haste'?'Hasted — it strikes from every side':'Invulnerable — survive the barrage, then break the shield'}))}
{const _s=spawnEnemy;spawnEnemy=function(kind){const e=_s.apply(this,arguments);try{if(e&&e.boss&&PH3[e.kind]&&e.dd){const p=phases3(e);if(p){e.phases=p;e.phI=0}}}catch(x){}return e}}
/* each boss's own barrage on top of the standard one, and its own projectile */
const OVL={
 promissor:{rage(e,A){if(A.c1<=0){A.c1=1.5;ringShots(e,10,8.5,e.dmg*.35,0xe7924e,'key')}if(A.c2<=0){A.c2=2.4;const a=FACE(TX-e.x,TZ-e.z)+(Math.random()-.5);hzLine(e.x,e.z,a,6,2.2,1,5,{kind:'ember',dmg:e.dmg*.22,delay:.6,stagger:.08});lineOf(e,a,6,2.2,1.1,.6,.08,e.dmg*.6,0xff8a3a)}},
  haste(e,A){if(A.c1<=0){A.c1=2.2;const[x,z]=leadPt(.6);hazard(x,z,1.8,4.5,{kind:'ember',dmg:e.dmg*.22,delay:.6});telegraph(x,z,1.8,.6,null,0xff8a3a)}}},
 polyphon:{rage(e,A){if(A.c1<=0){A.c1=1.1;ringShots(e,10,8,e.dmg*.32,(A.n=(A.n||0)+1)%2?0xd78bff:0xffffff,'torus')}if(A.c2<=0){A.c2=2;const[x,z]=nearPt(8);hazard(x,z,2.2,5,{kind:'echo',dmg:e.dmg*.2,delay:.7});telegraph(x,z,2.2,.7,null,0xd78bff)}},
  haste(e,A){if(A.c1<=0){A.c1=2.4;const[x,z]=leadPt(.5);hazard(x,z,2,4.5,{kind:'echo',dmg:e.dmg*.2,delay:.6});telegraph(x,z,2,.6,null,0xd78bff)}}},
 aequivar:{rage(e,A){if(A.c1<=0){A.c1=1.3;A.n=(A.n||0)+1;const c=A.n%2?0xffc35a:0xff3a1a,a0=Math.random()*TAU;for(let i=0;i<8;i++)rshot(e,a0+i*Math.PI/8*(A.n%2?1:-1)+(A.n%2?0:Math.PI),8.5,e.dmg*.35,c,'orb')}if(A.c2<=0){A.c2=2;const[x,z]=nearPt(7);hazard(x,z,2.4,5,{kind:A.n%2?'sun':'ember',dmg:e.dmg*.22,delay:.7});telegraph(x,z,2.4,.7,null,0xffb070)}},
  haste(e,A){if(A.c1<=0){A.c1=2;const[x,z]=leadPt(.6);hazard(x,z,2,4.5,{kind:Math.random()<.5?'sun':'ember',dmg:e.dmg*.22,delay:.6});telegraph(x,z,2,.6,null,0xffb070)}}},
 silentia:{rage(e,A){if(A.c1<=0){A.c1=1.6;const[x,z]=nearPt(8);hazard(x,z,3,5,{kind:'hush',dmg:e.dmg*.15,tick:.9,delay:.8});telegraph(x,z,3,.8,null,0xb9b4ff)}if(A.c2<=0){A.c2=1.2;ringShots(e,9,7.5,e.dmg*.32,0x4dffc3,'thorn')}},
  haste(e,A){if(A.c1<=0){A.c1=1.8;const[x,z]=leadPt(.7);hazard(x,z,1.6,6,{kind:'thorn',dmg:e.dmg*.22,delay:.5});telegraph(x,z,1.6,.5,null,0x4dffc3)}}},
 magnifex:{rage(e,A){if(A.c1<=0){A.c1=.95;const[x,z]=Math.random()<.5?leadPt(.6):nearPt(8),dm=e.dmg*.6;lob(x,RT.terr.H(x,z)+12,z,x,z,1,.1,'ingot',0xffb040,1.9,()=>{boomAt(x,z,1.9,dm,0xffb040);hazard(x,z,1.5,5,{kind:'gold',dmg:dm*.3,delay:0})})}if(A.c2<=0){A.c2=.2;A.sa=(A.sa||0)+.5;rshot(e,A.sa,8,e.dmg*.3,0xffc35a,'ingot');rshot(e,A.sa+Math.PI,8,e.dmg*.3,0xffc35a,'ingot')}},
  haste(e,A){if(A.c1<=0){A.c1=.35;hazard(e.x,e.z,1.4,4,{kind:'gold',dmg:e.dmg*.22,delay:.3})}}},
 venial:{rage(e,A){if(A.c1<=0){A.c1=1.2;const[x,z]=leadPt(.8),dm=e.dmg*.6;lob(e.x,e.y+3,e.z,x,z,1.1,5,'coin',0xffc35a,1.8,()=>{boomAt(x,z,1.8,dm,0xffc35a);hazard(x,z,1.5,5,{kind:'gilt',dmg:dm*.3,delay:0})})}if(A.c2<=0){A.c2=.9;A.sa=(A.sa||0)+.3;ringShots(e,6,8,e.dmg*.3,0xff6a8a,'coin',A.sa)}},
  haste(e,A){if(A.c1<=0){A.c1=.3;hazard(e.x,e.z,1.3,4.5,{kind:'gilt',dmg:e.dmg*.22,delay:.3})}}},
 absolon:{rage(e,A){if(A.c1<=0){A.c1=2;const cx=TX,cz=TZ,off=(A.n=(A.n||0)+1)%2?0:Math.PI/4;for(let q=0;q<4;q++){const a=q*Math.PI/2+off;lineOf({x:cx,z:cz},a,5,2,1.1,.8,.04,e.dmg*.6,0xffe6a0);hzLine(cx,cz,a,5,2,1,3.5,{kind:'rule',dmg:e.dmg*.2,delay:.9})}}
   if(A.c2<=0){A.c2=.16;A.sa=(A.sa||0)+.37;rshot(e,A.sa,8,e.dmg*.3,(Math.floor(A.sa*2))%2?0xffc35a:0xff3a1a,'glyph')}},
  haste(e,A){if(A.c1<=0){A.c1=1.8;const[x,z]=leadPt(.5);const a=Math.random()<.5?0:Math.PI/2;for(const s of[0,Math.PI])hzLine(x,z,a+s,3,1.8,.9,3.5,{kind:'rule',dmg:e.dmg*.2,delay:.6});hazard(x,z,.9,3.5,{kind:'rule',dmg:e.dmg*.2,delay:.6});telegraph(x,z,1.2,.6,null,0xffe6a0)}}}};
{const _ai=aiEnemy;aiEnemy=function(e,dt){try{if(e&&e.boss&&!e.dead&&e.engaged&&!P.dead){const O=OVL[e.kind],A=e.act;
  if(O&&A&&A.s!=='roar'){A.c1=(A.c1===undefined?.8:A.c1)-dt;A.c2=(A.c2===undefined?1.2:A.c2)-dt;(A.p.type==='rage'?O.rage:O.haste)(e,A)}
  if(e.kind==='absolon')praxisAssist(e,dt)}}catch(x){console.warn('[b3 boss]',x)}return _ai.apply(this,arguments)}}

/* the difficulty picker says what Book III bosses do */
{const _r=renderChapters;renderChapters=function(){const r=_r.apply(this,arguments);try{const C=CHI[CSEL];if(C&&C.book===3){const d=$('chsel').querySelector('.df-d');if(d&&!d.querySelector('.b3n'))d.insertAdjacentHTML('beforeend',' <em class="b3n">Book III bosses: a frenzy and an enraged phase on every difficulty, and they leave ground that is unsafe to stand on.</em>')}}catch(e){}return r}}
return{B3,KEYS,KW,NE3,BOSS3,K5,NE4,BOSS4,HZ3,hazard,NCK}})();
