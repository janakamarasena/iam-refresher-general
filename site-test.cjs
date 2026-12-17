// Run a built self-contained document with isolated browser storage and DOM stubs.
const vm = require('node:vm');
module.exports = function loadPage(html) {
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
for(const script of scripts)if(!script[1].includes('application/json'))new vm.Script(script[2]);
const data=JSON.parse(scripts.find(s=>s[1].includes('application/json'))[2]);
function boot(storage=new Map()){
 const els=new Map(),listeners={},downloads=[],blobs=new Map();
 const element=id=>{if(!els.has(id))els.set(id,{id,style:{},dataset:{},classList:{toggle(){}},setAttribute(){},addEventListener(type,cb){this[type+'Listener']=cb},scrollIntoView(){},focus(){this.focused=true},getBoundingClientRect(){return {top:80}},hidden:false,value:'',textContent:'',innerHTML:''});return els.get(id)};
 element('curriculum').textContent=JSON.stringify(data);
 const document={createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}}),documentElement:{dataset:{},outerHTML:html.replace(/^<!DOCTYPE html>\s*/i,'')},getElementById:element,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(type,cb)=>{listeners[type]=cb}};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{matchMedia:()=>({matches:false}),print(){},scrollY:321,scrollTo(options){this.lastScroll=options;this.scrollY=options.top}},setTimeout:()=>1,clearTimeout(){},Blob,URL:{createObjectURL:blob=>{const url='blob:test-'+blobs.size;blobs.set(url,blob);return url},revokeObjectURL:url=>blobs.delete(url)},atob,Uint8Array});
 for(const script of scripts)if(!script[1].includes('application/json'))vm.runInContext(script[2],ctx);
 const run=code=>vm.runInContext(code,ctx),click=dataset=>listeners.click({target:{closest:()=>({...element('button'),dataset})}});
 return {run,click,element,listeners,storage,downloads};
}
return {data,boot};
};
