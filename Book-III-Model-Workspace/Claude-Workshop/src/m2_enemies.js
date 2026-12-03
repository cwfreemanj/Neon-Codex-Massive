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
