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
