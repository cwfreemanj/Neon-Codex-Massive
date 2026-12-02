/* Run in the GAME IFRAME's Console before refreshing an older frozen game tab.
 * Reads a copy of live scene data and downloads it; it does not change the game/save.
 */
(()=>{
 const studio=window.__studio;
 if(!studio||!studio.DB||!studio.DB.scenes)throw Error('Select the Neon Codex game iframe in the Console context dropdown first.');
 const data=JSON.parse(JSON.stringify({ver:studio.DB.ver,order:studio.DB.order,scenes:studio.DB.scenes}));
 const current=studio.S;
 if(current&&data.scenes[current.id]&&studio.RT.terr)studio.RT.terr.save(data.scenes[current.id]);
 if(typeof PALS!=='undefined')data.custom=JSON.parse(JSON.stringify(PALS.custom||{}));
 if(typeof Hero!=='undefined')data.hero=JSON.parse(JSON.stringify(Hero));
 const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
 const link=document.createElement('a'),url=URL.createObjectURL(blob);
 link.href=url;link.download='neon-codex-recovered-scenes.json';document.body.appendChild(link);link.click();
 setTimeout(()=>{URL.revokeObjectURL(url);link.remove();},30000);
 console.log('Exported current in-memory scenes. Keep this JSON before refreshing. No save data was changed.');
})();
