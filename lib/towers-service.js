'use strict';
const E=require('./towers-engine');
module.exports=function({rooms,online,send,sendRoom,joinRoom,now,rid}){
 const matches=new Map();
 const notice=(c,text)=>send(c,{t:'notice',kind:'bad',text});
 function prepareParty(pt){const key='tw:p:'+pt.id+':'+rid(6);rooms.set(key,{id:key,scene:'ncm-towers',kind:'towers',cap:0,members:new Set(),private:true,allowed:pt.members.slice(),created:now()});return key;}
 function enter(c,key){
  let room=key&&rooms.get(key);
  if(key&&!room)return notice(c,'That Towers lobby has closed. Join again from the Atlas.');
  if(!room){for(const r of rooms.values())if(r.kind==='towers'&&!r.private&&r.match&&r.match.phase==='waiting'&&now()<r.match.startAt){room=r;break;}}
  if(!room){key='tw:s:'+rid(8);room={id:key,scene:'ncm-towers',kind:'towers',cap:0,members:new Set(),private:false,created:now()};rooms.set(key,room);}
  if(room.kind!=='towers'||room.private&&!room.allowed.includes(c.id))return notice(c,'This Towers match belongs to another party.');
  if(!room.match){room.match=E.make(room.id,now(),{private:room.private,allowed:room.allowed,combat:'kits'});matches.set(room.id,room);}
  const m=room.match,prior=m.roster[c.id];
  if(!prior&&(m.phase!=='waiting'||now()>=m.startAt))return notice(c,'This match has started and is locked. Join a new lobby from the Atlas.');
  const p=E.join(m,c.id,c.p.hero,c.p.name,now());if(!p)return;
  c.x=p.x;c.z=p.z;c.y=0;c.towersId=room.id;
  joinRoom(c,room,'ncm-towers');
  send(c,{t:'towers_enter',inst:room.id,scene:'ncm-towers'});
  sendRoom(room,{t:'towers_state',state:E.snapshot(m)});
 }
 function action(c,m){const r=c.room,s=r&&r.kind==='towers'&&r.match;if(!s)return;
  s.combatHost=r.host||r.members.values().next().value;
  const own=id=>id===c.id||(s.roster[id]&&s.roster[id].bot&&s.combatHost===c.id);
  if(m.op==='kit'&&own(m.id||c.id)){E.setKit(s,m.id||c.id,m.stats);}
  else if(m.op==='hit'&&own(m.source||c.id)){E.kitHit(s,m.source||c.id,String(m.target||''),m.damage,{kb:m.kb,unblock:m.unblock,status:m.status});flushImpacts(r);}
  else if(m.op==='defend'&&own(m.target||c.id)){const ok=E.defend(s,c.id,m.target||c.id,m.receipt,m.damage,!!m.affected);send(c,{t:'towers_defended',receipt:m.receipt,ok,hp:s.roster[m.target||c.id]?.hp});}
  else if(m.op==='heal'&&own(m.id||c.id)){E.kitHeal(s,m.id||c.id,m.amount);}
  else if(m.op==='cost'&&own(m.id||c.id)){E.kitCost(s,m.id||c.id,m.amount);}
  else if(m.op==='bot_motion'&&s.combatHost===c.id){E.botMotion(s,m.id,m);}
  else if(m.op==='hero'&&s.phase==='waiting'&&E.HEROS.includes(m.hero)){const p=s.roster[c.id],stats=E.profile(m.hero);p.hero=m.hero;Object.assign(p,stats);p.hp=p.max;p.kitReady=false;}
  else if(m.op==='team'){if(!E.selectTeam(s,c.id,m.team))return notice(c,'Choose Red or Blue before the countdown ends.');const p=s.roster[c.id];c.x=p.x;c.z=p.z;send(c,{t:'towers_warp',x:p.x,z:p.z,team:p.team});sendRoom(r,{t:'towers_state',state:E.snapshot(s)});}
  else if(m.op==='attack'){E.attack(s,c.id,String(m.target||'').slice(0,64),Number.isInteger(m.slot)?m.slot:-1);}
  else if(m.op==='recall_begin')E.recall(s,c.id);
  else if(m.op==='support')E.support(s,c.id,m.slot);
  else if(m.op==='state')send(c,{t:'towers_state',state:E.snapshot(s)});
 }
 function move(c,m){const r=c.room,s=r&&r.kind==='towers'&&r.match;if(!s)return false;E.stance(s,c.id,m.a|0);const p=E.move(s,c.id,m.x,m.z,now());if(p){if(Math.hypot((m.x||0)-p.x,(m.z||0)-p.z)>3.5)send(c,{t:'towers_warp',x:p.x,z:p.z,team:p.team});c.x=p.x;c.z=p.z;if(Number.isFinite(m.y))c.y=p.y=Math.max(-1,Math.min(35,m.y));if(Number.isFinite(m.f))p.f=m.f;p.clip=typeof m.k==='string'?m.k.slice(0,30):'';p.u=Number.isFinite(m.u)?Math.max(0,Math.min(1,m.u)):0;}return true;}
 function leave(c,disconnect){const r=c.room;if(!r||r.kind!=='towers'||!r.match)return;E.disconnect(r.match,c.id);r.emptyAt=now();if(!disconnect)c.towersId=null;}
 function flushImpacts(r){for(const hit of E.takeImpacts(r.match)){const target=r.match.roster[hit.target];const id=target&&target.bot?r.match.combatHost:hit.target;send(online.get(id),{t:'towers_impact',impact:hit});}}
 function tick(){const t=now();for(const [id,r]of matches){const m=r.match;m.combatHost=r.host||r.members.values().next().value;E.tick(m,t);flushImpacts(r);for(const p of Object.values(m.roster)){const c=online.get(p.id);if(c&&c.room===r){c.x=p.x;c.z=p.z;c.moved=true;}}if(r.members.size)sendRoom(r,{t:'towers_state',state:E.snapshot(m)});
   if(m.phase==='ended'&&t-m.endedAt>180000||!r.members.size&&t-(r.emptyAt||r.created)>180000){matches.delete(id);rooms.delete(id);}}
  for(const [id,r]of rooms)if(r.kind==='towers'&&!r.match&&t-r.created>120000)rooms.delete(id);
 }
 function resume(c){const r=c.towersId&&rooms.get(c.towersId);if(r&&r.match&&r.match.roster[c.id])return enter(c,r.id);}
 return{matches,prepareParty,enter,action,move,leave,tick,resume};
};
