/* Load the actual shipped game scripts; only DOM/GPU/audio/clock boundaries are replaced.
 * Models, poses, KITS callbacks, collisions, effects and networking adapters stay real. */
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=function(options={}){
const html=fs.readFileSync(options.html||path.join(__dirname,'../../client/hub_showcase.html'),'utf8');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map(m=>({attrs:m[1],code:m[2]}));
const elements=new Map();
const ctx2d=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(128*128*4)}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:()=>{}});
class Element{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.dataset={};this.innerHTML='';this.textContent='';this.classList={data:new Set(),add(k){this.data.add(k)},remove(k){this.data.delete(k)},toggle(k,on){if(on===undefined)on=!this.data.has(k);on?this.data.add(k):this.data.delete(k);return on;},contains(k){return this.data.has(k)}};this.q=new Map();this.events=new Map();this.width=this.height=64;}
 appendChild(e){this.children.push(e);e.parent=this;return e;}addEventListener(type,fn){this.events.set(type,fn);}removeEventListener(type){this.events.delete(type);}set src(v){this._src=v;if(this.tagName==='IMG')this.events.get('load')?.call(this);}get src(){return this._src;}remove(){}after(){}prepend(){} insertBefore(e){return this.appendChild(e)} insertAdjacentHTML(){} focus(){} click(){} getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:1280,height:720};} get firstChild(){return this;} get parentNode(){return this.parent||this} get childNodes(){return this.children} get nextSibling(){return null;}querySelector(s){if(!this.q.has(s))this.q.set(s,new Element(s==='canvas'?'canvas':'div'));return this.q.get(s);}querySelectorAll(){return [];}getContext(){return ctx2d;}setAttribute(){}toDataURL(){return 'data:image/png;base64,';}closest(){return null;}}
const doc={createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t),getElementById:id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},addEventListener(){},querySelector:()=>new Element(),querySelectorAll:()=>[],head:new Element(),body:new Element(),documentElement:new Element(),referrer:''};
const warnings=[];const logger={log:console.log,warn:(...v)=>warnings.push(v),error:(...v)=>warnings.push(v)};
const context={console:logger,document:doc,performance:{now:()=>0},Date,Math,Map,Set,Float32Array,Uint8Array,Uint8ClampedArray,ArrayBuffer,TextDecoder,URL,URLSearchParams,atob:s=>Buffer.from(s,'base64').toString('binary'),setTimeout:()=>0,clearTimeout(){},removeEventListener(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame(){},addEventListener(){},location:{search:'',href:'http://localhost/',pathname:'/',protocol:'http:',host:'localhost'},navigator:{userAgent:'adapter-test'},localStorage:{getItem:()=>null,setItem(){},removeItem(){},key(){return null},length:0},innerWidth:1280,innerHeight:720,devicePixelRatio:1,matchMedia:()=>({matches:false,addEventListener(){}}),sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},Audio:class{addEventListener(){}play(){return Promise.resolve()}pause(){}load(){}},Image:class{addEventListener(){}},Blob:global.Blob};
class Storage{constructor(){this.values=new Map()}getItem(k){return this.values.get(k)??null}setItem(k,v){this.values.set(k,String(v))}removeItem(k){this.values.delete(k)}get length(){return this.values.size}key(i){return [...this.values.keys()][i]||null}}context.Storage=Storage;context.localStorage=new Storage();context.sessionStorage=new Storage();
context.parent=context;context.top=context;context.window=context;context.self=context;vm.createContext(context);
const run=(s,name)=>vm.runInContext(s,context,{filename:name});

run(scripts[2].code,'three.js');
run(`THREE.WebGLRenderer=class{constructor(){this.shadowMap={};this.domElement=document.createElement('canvas');this.capabilities={maxTextureSize:4096};this.info={render:{calls:0,triangles:0},memory:{geometries:0,textures:0}};}setPixelRatio(){}getPixelRatio(){return 1}setSize(){}setRenderTarget(){}getRenderTarget(){return null}clear(){}render(){}dispose(){}getSize(v){return v.set(1280,720)}};`, 'gpu-boundary.js');
for(let i=1;i<scripts.length;i++){
 if(i===2)continue;
 if(scripts[i].code.includes('MAIN · boot, mode switching')){run(scripts[i].code.split('/* ---------- boot ---------- */')[0],'main-definitions.js');continue;}
 try{run(scripts[i].code,'game-script-'+i+scripts[i].attrs+'.js')}catch(e){throw new Error('Script '+i+': '+e.stack)}
}

return{context,run,scripts,warnings};
};
