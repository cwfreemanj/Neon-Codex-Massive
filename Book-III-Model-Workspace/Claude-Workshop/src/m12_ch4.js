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
