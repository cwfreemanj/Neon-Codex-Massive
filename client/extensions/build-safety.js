/* Lossless terrain compression at storage boundaries. Runtime scene data stays unchanged. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NCM_SCENE_CODEC=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function encode(a){if(!a||!a.length)return a;const r=[];for(let i=0;i<a.length;){const v=a[i];let j=i+1;while(j<a.length&&a[j]===v)j++;r.push(v,j-i);i=j;}return r.length+4<a.length?{codec:'rle1',length:a.length,runs:r}:Array.from(a);}
 function decode(a,n){if(!a||a.codec!=='rle1')return a;if(a.length!==n||!Number.isSafeInteger(n)||n<0||!Array.isArray(a.runs)||a.runs.length%2)throw Error('Invalid terrain backup');let count=0;for(let i=0;i<a.runs.length;i+=2){if(!Number.isFinite(a.runs[i])||!Number.isSafeInteger(a.runs[i+1])||a.runs[i+1]<1)throw Error('Invalid terrain run');count+=a.runs[i+1];}if(count!==n)throw Error('Incomplete terrain backup');const out=new Array(n);let p=0;for(let i=0;i<a.runs.length;i+=2){out.fill(a.runs[i],p,p+a.runs[i+1]);p+=a.runs[i+1];}return out;}
 function packScene(s){return Object.assign({},s,{h:encode(s.h),p:encode(s.p)});}
 function unpackScene(s){const n=(s.w+1)*(s.d+1);return Object.assign({},s,{h:decode(s.h,n),p:decode(s.p,n)});}
 function stringify(o){return JSON.stringify(Object.assign({},o,{terrainCodec:1,scenes:Object.fromEntries(Object.entries(o.scenes).map(([id,s])=>[id,packScene(s)]))}));}
 function parse(text){const o=JSON.parse(text);if(o.terrainCodec===1)o.scenes=Object.fromEntries(Object.entries(o.scenes||{}).map(([id,s])=>[id,unpackScene(s)]));return o;}
 return{encode,decode,stringify,parse};
});
if(typeof window!=='undefined')window.NCM_BUILD_STORE=(()=>{
 let dbPromise,last=Promise.resolve(true),stamp=0;const records=new Map();
 const slot=()=>typeof PROF!=='undefined'?PROF.cur:'camp';
 const time=text=>{try{return JSON.parse(text).savedAt||0}catch(e){return 0}};
 function open(){if(dbPromise)return dbPromise;return dbPromise=new Promise(resolve=>{try{const q=indexedDB.open('ncm_builds',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('snapshots'))q.result.createObjectStore('snapshots');};q.onsuccess=()=>resolve(q.result);q.onerror=q.onblocked=()=>resolve(null);}catch(e){resolve(null)}});}
 async function recover(){await last.catch(()=>false);const p=slot(),d=await open();if(!d)return false;return new Promise(resolve=>{try{const q=d.transaction('snapshots','readonly').objectStore('snapshots').get('current:'+p);q.onsuccess=()=>{if(q.result){records.set(p,q.result);stamp=Math.max(stamp,q.result.at||0);}resolve(true)};q.onerror=()=>resolve(false)}catch(e){resolve(false)}});}
 function record(text){const p=slot(),rec={text,at:time(text)};last=last.catch(()=>false).then(async()=>{const d=await open();if(!d)return false;return new Promise(resolve=>{try{const tx=d.transaction('snapshots','readwrite'),s=tx.objectStore('snapshots'),q=s.get('current:'+p);q.onsuccess=()=>{if(q.result&&q.result.text!==text)s.put(q.result,'previous:'+p);s.put(rec,'current:'+p)};tx.oncomplete=()=>{records.set(p,rec);resolve(true)};tx.onabort=tx.onerror=()=>resolve(false);}catch(e){resolve(false)}});});return last;}
 function clear(p=slot()){records.delete(p);last=last.catch(()=>false).then(async()=>{const d=await open();if(!d)return false;return new Promise(resolve=>{try{const tx=d.transaction('snapshots','readwrite'),s=tx.objectStore('snapshots');s.delete('current:'+p);s.delete('previous:'+p);tx.oncomplete=()=>resolve(true);tx.onabort=tx.onerror=()=>resolve(false);}catch(e){resolve(false)}})});return last;}
 function latest(local){const rec=records.get(slot());return rec&&rec.at>time(local)?rec.text:local;}
 return{recover,record,clear,latest,stamp:()=>stamp=Math.max(Date.now(),stamp+1),slot};
})();

// Flush an in-progress stroke when the tab is hidden; do not depend only on a debounce timer.
if(typeof window!=='undefined'){
 const flush=()=>{try{if(typeof Edit!=='undefined'&&Edit.on&&typeof persist==='function')persist();}catch(e){console.warn('Build save on hide',e);}};
 addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
}
