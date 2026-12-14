/* =====================================================================================================
   GROUND CHECK · catches floating characters the moment they are built
   Every walking character model (Books III, IV and V: anything with a rig or legs that is not a flyer) is measured
   when it is built. If its lowest solid part sits more than 15 cm above its ground point, the model gets:
     - a red ring on the floor under it and a red bar spanning the gap, in every viewer of the workshop;
     - a console warning:  [ground check] apollyx floats 1.77 m above the ground
   Props, dioramas, flyers and spirits are left alone (islands, crystals and wisps float on purpose).
   The game's own test (nca_server/test/ground-contact.js) checks the same thing for every enemy and boss in play.
   ===================================================================================================== */
(function(){const GAP=.15,RED=0xff2a4a;
 function solidLow(G){G.updateMatrixWorld(true);let mn=Infinity;
  G.traverse(o=>{if(!o.isMesh||!o.visible||o.name==='groundCheck')return;const m=o.material;if(!m||Array.isArray(m)||m.blending===THREE.AdditiveBlending||m.opacity<.6||m.side===THREE.BackSide)return;
   let v=true,q=o;while(q&&q!==G){if(q.visible===false){v=false;break}q=q.parent}if(!v)return;const b=new THREE.Box3().setFromObject(o);if(Number.isFinite(b.min.y))mn=Math.min(mn,b.min.y)});
  return mn-G.position.y}
 function walker(G){const ud=G.userData||{},p=ud.parts||{};if(p.flyer||ud.flyer||ud.fly||p.fly||ud.noGround)return false;return !!(ud.rig||p.legs)}
 function mark(G,key){try{if(!G||!G.isObject3D||!walker(G))return G;const gap=solidLow(G);G.userData.groundGap=gap;if(!(gap>GAP))return G;
  console.warn('[ground check] '+key+' floats '+gap.toFixed(2)+' m above the ground');
  const s=G.scale.y||1,M=new THREE.Group();M.name='groundCheck';const mat=new THREE.MeshBasicMaterial({color:RED,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.45/s,.6/s,40),mat);ring.rotation.x=-Math.PI/2;ring.position.y=.02/s;ring.name='groundCheck';
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035/s,.035/s,gap/s,6),mat);bar.position.y=gap/s/2;bar.name='groundCheck';
  const cap=new THREE.Mesh(new THREE.RingGeometry(.2/s,.3/s,24),mat);cap.rotation.x=-Math.PI/2;cap.position.y=gap/s;cap.name='groundCheck';
  for(const x of[ring,bar,cap]){x.userData.noOutline=true;M.add(x)}G.add(M)}catch(e){console.warn('[ground check] '+key,e)}return G}
 const wrapT=T=>{if(!T)return;for(const k of Object.keys(T)){const f=T[k];if(typeof f!=='function'||f.__gc)continue;const w=function(){return mark(f.apply(this,arguments),k)};w.__gc=1;T[k]=w}};
 try{wrapT(typeof B4M!=='undefined'&&B4M.MK)}catch(e){}
 try{wrapT(typeof B5M!=='undefined'&&B5M.MK)}catch(e){}
 try{if(typeof B3!=='undefined'&&B3.A)for(const it of B3.A){if(typeof it.build!=='function'||it.build.__gc||it.kind==='chapter')continue;const f=it.build,w=function(){return mark(f.apply(this,arguments),it.id||it.key)};w.__gc=1;it.build=w}}catch(e){}
 /* audit: build every Book IV and V character once and list any that float: NCK_GROUND.audit() in the console (Book III models are marked in the viewer as they are shown) */
 window.NCK_GROUND={mark,gap:solidLow,audit(){const bad=[];const each=(T,pre)=>{if(!T)return;for(const k of Object.keys(T)){let G=null;try{G=T[k]()}catch(e){continue}if(G&&G.userData&&G.userData.groundGap>GAP)bad.push(pre+k+' '+G.userData.groundGap.toFixed(2)+' m')}};
  try{each(typeof B4M!=='undefined'&&B4M.MK,'Book IV · ')}catch(e){}try{each(typeof B5M!=='undefined'&&B5M.MK,'Book V · ')}catch(e){}
  return bad}};
})();
