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
