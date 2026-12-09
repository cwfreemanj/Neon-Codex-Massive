/* ============ AI PLAYERS · client side ============
   AI players (server lib/agents.js) walk the hub, chat, party up and ready up like anyone else. When one is in your party inside a
   chapter, the party's host client runs them as a full ally (their own champion, abilities and AI from the ally system), and sends
   their position so every other party member sees the same thing. Nothing here marks them as AI on screen. */
const NCM_AGC=(()=>{if(typeof NET==='undefined'||typeof allyJoin!=='function')return null;
 const live=new Map();let sendT=0;
 const inParty=id=>!!(NET.party&&NET.party.members&&NET.party.members.some(m=>m.id===id));
 const iAmHost=()=>!!(NET.host&&NET.me&&NET.host===NET.me.id);
 function drop(id){const a=live.get(id);live.delete(id);const r=NET.remote&&NET.remote.get(id);if(r)r.local=false;try{if(a&&ALY.includes(a))allyDismiss(a)}catch(e){}}
 function cleanup(){for(const id of[...live.keys()])drop(id)}
 function tick(){try{
  const inst=!!(NET.on&&NET.inst&&typeof S!=='undefined'&&S&&S.quest&&playOn&&RT.root);
  if(!inst||!iAmHost()){if(live.size)cleanup();return}
  for(const r of NET.remote.values()){if(!r.a||!r.a.ai||!inParty(r.id)){if(live.has(r.id))drop(r.id);continue}
   let a=live.get(r.id);if(a&&(!ALY.includes(a)||!a.g||!a.g.parent)){drop(r.id);a=null}
   if(!a&&ALY.length<3){const hero=KITS[r.a.hero]?r.a.hero:'starr',nm=String(r.a.name||'Ally').replace(/ \[AI\]$/,'');
    const o={id:'ai:'+r.id,k:'npc',x:P.x+Math.sin(P.face+2.4)*2.4,z:P.z+Math.cos(P.face+2.4)*2.4,d:{hero,name:nm,title:'Party · Lv '+(r.a.lv||1)}};
    a=allyJoin(o,1);if(a){a.aiId=r.id;live.set(r.id,a)}}
   r.local=live.has(r.id)}
  for(const id of[...live.keys()])if(!NET.remote.has(id))drop(id)}catch(e){console.warn('[agents]',e)}}
 function send(dt){if(!live.size||!NET.authed)return;sendT+=dt;if(sendT<.1)return;sendT=0;
  for(const[id,a]of live){const k=a.act&&a.act.clip?String(a.act.clip):'',u=k&&a.act.d?Math.min(1,a.act.t/a.act.d):0,s=Math.hypot(a.ps?a.ps.vx||0:0,a.ps?a.ps.vz||0:0);
   NET.send({t:'botpos',id,x:a.x,y:a.y,z:a.z,f:a.f,s,a:a.down>0?4:0,k,u})}}
 setInterval(tick,500);
 {const _u=updAllies;updAllies=function(dt){const r=_u.apply(this,arguments);try{send(dt)}catch(e){}return r}}
 return{live,tick}})();
