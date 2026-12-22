'use strict';
const KEY='iam-refresher-general-v1';
const all=[...DATA.p0,...DATA.overlays,...DATA.depth];
const tracked=[...all,...DATA.legacyProgress.exerciseIds.map(id=>({id})),...DATA.integratedBriefs];
const itemMap=new Map(all.map(i=>[i.id,i]));
const visibleTopicLinks=ids=>[...new Set(ids.map(id=>DATA.learningView.exerciseLinks[id]||id))].filter(id=>itemMap.has(id));
const modelBriefs=DATA.integratedBriefs.map(b=>{
 const {learningEdits={},...fields}=DATA.learningView.briefs[b.id]||{};
 return {...b,...fields,learning:b.learning.map((line,n)=>Object.hasOwn(learningEdits,n)?learningEdits[n]:line).filter(line=>line!==null)};
});
const blockMap=new Map(modelBriefs.map(b=>[b.id,b]));
const briefsAt=id=>modelBriefs.filter(b=>b.host===id);
const relatedBriefs=i=>(i.briefLinks||[]).map(l=>blockMap.get(l.block)).filter(b=>b&&b.host!==i.id);
function resourceRecord(id,item){
 return {...DATA.resources[id],...DATA.learningView.resources[id],...item?.reading?.[id],...DATA.learningView.contextualReadings[item?.id]?.[id],...DATA.topicEnhancements[item?.id]?.readings?.[id]};
}
const scopeText=i=>(i.learning||[]).map(line=>DATA.learningView.scopeCopy[i.id]?.[line]??line);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={done:{},notes:{},matrix:{}},storageOK=true;
function normalize(s){const out={done:{},notes:{},matrix:{}},ids=new Set(tracked.map(i=>i.id));for(const [k,v] of Object.entries(s?.done||{}))if(ids.has(k)&&typeof v==='boolean')out.done[k]=v;for(const [k,v] of Object.entries(s?.notes||{}))if(ids.has(k)&&typeof v==='string')out.notes[k]=v.slice(0,50000);for(const [k,v] of Object.entries(s?.matrix||{}))if(/^\d+$/.test(k)&&+k<DATA.legacyProgress.matrixCount&&typeof v==='boolean')out.matrix[k]=v;return out}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved)state=normalize(saved)}catch(e){storageOK=false}
let view='roadmap',mode='critical',topic='all',query='',reading='all',hideDone=false;
let topicsBeforeIndex=null;
const learningResources=Object.keys(DATA.resources).map(id=>resourceRecord(id));
const opened=new Set();
let toastTimer;
function toast(message){
 const target=$('progress').open ? $('transfer-status') : $('toast');
 target.textContent=message;
 target.hidden=false;
 if(target===$('toast')){
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>target.hidden=true,4000);
 }
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){storageOK=false;toast('Storage is unavailable. Export progress to keep your work.')}updateProgress()}
function priorityAllowed(i){return mode==='critical'?i.priority==='P0':mode==='integrated'?i.priority!=='P2':true}
function topicAllowed(i){return topic==='all'||i.topicIds?.includes(topic)}
function searchMatches(text){
 const compact=value=>value.replace(/[\s.\-_/]+/g,'');
 const needle=compact(query);
 const lower=text.toLowerCase();
 return !query||lower.includes(query)||!!needle&&compact(lower).includes(needle);
}
function matches(i){
 const text=[i.title,i.description,...(i.aliases||[]),...(DATA.topicEnhancements[i.id]?.modelBrief.points||[]).flatMap(p=>[p.label,p.text]),...scopeText(i),...(i.resources||[]).map(k=>{const r=resourceRecord(k,i);return r.title+' '+r.focus}),...briefsAt(i.id).flatMap(b=>[b.title,b.description,...b.learning,...b.reading.map(r=>r.focus)]),...(i.studySections||[]).map(f=>f.text)].join(' ').toLowerCase();
 return searchMatches(text);
}
function permitted(i){return priorityAllowed(i)&&topicAllowed(i)}
function itemLabel(id){const i=itemMap.get(id);return i.badgeLabel||(i.priority==='P0'?'P0 #'+i.number:i.priority==='P1'?'P1 #'+i.number:'P2 #'+id.slice(1))}
function topicTitle(id){return DATA.topics.find(t=>t.id===id)?.title||id}
function scopeTitle(){return mode==='critical'?'P0':mode==='integrated'?'P0 + P1':'P0 + P1 + P2'}
function phaseRows(phase){return sequenceRows(phase).filter(i=>permitted(i)&&matches(i))}
function updateProgress(){
 const core=all.filter(i=>i.priority==='P0'),n=core.filter(i=>state.done[i.id]).length;
 $('ring-value').textContent=Math.round(n/core.length*100)+'%';$('ring-fill').style.background='conic-gradient(var(--a) '+(n/core.length*100)+'%, var(--line) 0)';$('p0-progress').textContent=n+' of '+core.length+' P0 topics complete';
 document.querySelectorAll('[data-tile-count]').forEach(e=>{const rows=phaseRows(+e.dataset.tileCount);e.textContent=rows.filter(i=>state.done[i.id]).length+' / '+rows.length+' topics reviewed'});
 document.querySelectorAll('[data-tile-fill]').forEach(e=>{const rows=phaseRows(+e.dataset.tileFill);e.style.width=(rows.length?rows.filter(i=>state.done[i.id]).length/rows.length*100:0)+'%'});
 document.querySelectorAll('[data-phase-summary]').forEach(e=>{const rows=phaseRows(+e.dataset.phaseSummary);e.textContent=rows.filter(i=>state.done[i.id]).length+' / '+rows.length+' complete'});
}
function heading(title,subtitle,action=''){return '<div class="print-title">IAM Refresher · '+esc(title)+'</div><div class="view-heading"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div>'+action+'</div>'}
function badge(i){return '<span class="pill '+(i.priority==='P1'?'p1':i.priority==='P2'?'p2':'')+'">'+esc(itemLabel(i.id))+'</span>'}
function resourceGuidanceHTML(resource){
 const names={targeted:'Focus on',skim:'Skim'};
 return (resource.guidance||[]).map(g=>'<div class="resource-guidance hint"><strong>'+esc(names[g.kind])+':</strong><ul class="resource-guidance-links" role="list">'+g.links.map(l=>'<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener noreferrer">'+esc(l.label)+'</a></li>').join('')+'</ul>'+(g.takeaway?'<p>'+esc(g.takeaway)+'</p>':'')+'</div>').join('');
}
function resourceHTML(key,item=null){const r=resourceRecord(key,item);return '<div class="resource-link reading"><span class="treatment">'+esc(r.treatment)+'</span><div><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+' ↗</a>'+(r.must?'<span class="must key">★ KEY READING</span>':'')+'<p>'+esc(r.focus)+'</p>'+resourceGuidanceHTML(r)+verificationHTML(r)+(r.companions||[]).filter(c=>c.title!=='Original source URL').map(c=>'<a class="companion-link" href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.title.replace('Verified IETF HTML','IETF HTML'))+' ↗</a>').join('')+'</div></div>'}
function notesHTML(id,label,placeholder){return '<label class="note-label">'+label+'<textarea class="note-field" data-note="'+esc(id)+'" placeholder="'+esc(placeholder)+'">'+esc(state.notes[id]||'')+'</textarea></label>'}
function briefHTML(b){
 const ids=[...new Set([...b.originals,b.host])].filter(id=>itemMap.has(id));
 const readings=b.reading.length?'<h4>Selected reading</h4>'+b.reading.map(r=>'<div class="resource-link reading"><span class="treatment">~'+r.minutes+' MIN</span><div><a href="'+esc(DATA.resources[r.resource].url)+'" target="_blank" rel="noopener noreferrer">'+esc(DATA.resources[r.resource].title)+' ↗</a><p>'+esc(r.focus)+'</p></div></div>').join(''):'';
 return '<details class="integrated-brief panel" id="brief-'+b.id+'" '+(opened.has(b.id)?'open':'')+' data-brief-toggle="'+b.id+'"><summary><span class="pill syn">MODEL BRIEF</span> '+esc(b.title)+'</summary><div class="brief-body"><p class="brief-scope">'+esc(b.description)+'</p><h4>The essential model</h4><ol class="brief-model">'+b.learning.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol><div class="detail-grid specs"><div>'+readings+'</div><div class="notepad">'+notesHTML(b.id,'Your notes','Your notes on this model…')+'</div></div><div class="brief-related">'+ids.map(id=>'<button data-original="'+id+'">'+esc(itemLabel(id))+' ↗</button>').join('')+'</div></div></details>';
}
function integratedDetails(i){
 const related=relatedBriefs(i);
 return briefsAt(i.id).map(briefHTML).join('')+(related.length?'<div class="brief-crosslinks"><h4>Related models</h4>'+related.map(b=>'<button data-brief-jump="'+b.id+'">'+esc(b.title)+' ↗</button>').join('')+'</div>':'');
}
function topicCompletionLabel(i){return 'Mark '+i.title+(state.done[i.id]?' as not reviewed':' as reviewed')}
function sessionBody(i){
 if(DATA.topicEnhancements?.[i.id])return enhancedTopicBody(i);
 const readings=i.resources.length?'<h4>Read with purpose</h4>'+i.resources.map(k=>resourceHTML(k,i)).join(''):'';
 return '<div class="detail-grid specs"><div>'+readings+'</div><div>'+notesHTML(i.id,'Your notes · saved in this browser','What changed? What trade-off matters?')+'</div></div>'+integratedDetails(i)+reviewNotes(i)+p1Details(i)+p0Details(i);
}
function sourceBlock(text,label='Historical source wording'){return '<details class="original-source"><summary>'+esc(label)+'</summary><pre class="source-text">'+esc(text)+'</pre></details>'}
function p1Details(i){if(i.priority!=='P1')return '';return '<section class="learning-checklist"><h4>Scope and context</h4><ul>'+scopeText(i).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>'}
const phaseTitle=ph=>({
 1:'Identity & authorization foundations',
 2:'Credentials & wallets',
 3:'EUDI ecosystem',
 4:'Agent runtimes & protocols',
 5:'Agent identity & access',
 6:'IAM in practice'
}[ph.id]??ph.title);
function phaseMap(){
 const phases=DATA.phases.filter(ph=>phaseRows(ph.id).length);
 return '<div class="phase-map '+(phases.length===6?'has-depth':'')+'" aria-label="Topic groups">'+phases.map(ph=>{
  const rows=phaseRows(ph.id),n=rows.filter(i=>state.done[i.id]).length;
  return '<button class="phase-tile" data-phase="'+ph.id+'" style="--tile-color:'+phaseColor(ph)+'"><small>PHASE '+ph.id+'</small><strong>'+esc(phaseTitle(ph))+'</strong><span>'+esc(ph.subtitle)+'</span><span class="tile-count" data-tile-count="'+ph.id+'">'+n+' / '+rows.length+' topics reviewed</span><span class="tile-track"><span class="tile-fill" data-tile-fill="'+ph.id+'" style="width:'+n/rows.length*100+'%"></span></span></button>'
 }).join('')+'</div>';
}
function sequenceRows(phase){const rows=[];for(const p of DATA.p0.filter(i=>i.phase===phase))rows.push(p,...DATA.overlays.filter(o=>o.after===p.number));if(phase===6)rows.push(...DATA.depth);return rows}
function allowedResources(){const keys=new Set(all.filter(permitted).flatMap(i=>i.resources));if(mode==='full'){DATA.reference.filter(r=>topicAllowed(r)).forEach(r=>r.resources.forEach(k=>keys.add(k)));if(topic==='all')learningResources.forEach(r=>keys.add(r.id))}return learningResources.filter(r=>keys.has(r.id)&&searchMatches(r.title+' '+r.focus+' '+r.url)&&(reading==='all'||r.treatment===reading||DATA.overlays.some(o=>permitted(o)&&o.reading?.[r.id]&&resourceRecord(r.id,o).treatment.split(' ')[0]===reading)))}
function contextualReading(r){const use=DATA.overlays.filter(o=>permitted(o)&&o.reading?.[r.id]);return use.length?'<div class="context-reading">'+use.map(o=>'<div>'+esc(itemLabel(o.id))+': '+esc(resourceRecord(r.id,o).treatment)+'</div>').join('')+'</div>':''}
function resourcesView(){const rows=allowedResources();return heading('The resource library',rows.length+' resources in this priority and topic scope.','<button type="button" class="browse-shortcut" data-view="roadmap">← Back to topics</button>')+'<div class="resource-controls">'+scopes()+'<label>Reading approach <select id="reading"><option value="all">All approaches</option>'+['READ','TARGETED','SKIM','REFERENCE'].map(t=>'<option '+(reading===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label><span class="subtle">READ = understand · TARGETED = focus areas · SKIM = direction · REFERENCE = consult when needed</span></div><div class="resource-grid">'+rows.map(r=>'<article class="resource-card '+(r.must?'must-card':'')+'"><div class="meta"><span class="treatment">'+esc(r.treatment)+'</span>'+(r.must?'<span>★ KEY READING</span>':'')+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.focus)+'</p>'+resourceGuidanceHTML(r)+contextualReading(r)+verificationHTML(r)+'<div class="resource-footer"><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Open resource ↗</a><span class="places">'+esc(all.filter(i=>i.resources.includes(r.id)).map(i=>itemLabel(i.id)).join(', ')||'Reference shelf')+'</span></div>'+(r.companions||[]).filter(c=>c.title!=='Original source URL').map(c=>'<p><a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.title.replace('Verified IETF HTML','IETF HTML'))+' ↗</a></p>').join('')+'</article>').join('')+'</div>'+(rows.length?'':'<div class="empty">No matching resources. Change the topic, priority or reading-approach filter.</div>')}
function referenceShelf(){const refs=DATA.reference.filter(r=>!r.historical&&topicAllowed(r)&&(!query||(r.title+' '+r.topics+' '+r.note).toLowerCase().includes(query)));return heading('Additional references','Resources on adjacent IAM topics.')+'<div class="two-col">'+refs.map(r=>'<article class="text-card"><h3>'+esc(r.title)+'</h3><p>'+esc(r.topics)+'</p><p>'+esc(r.note)+'</p>'+r.resources.map(k=>resourceHTML(k)).join('')+'</article>').join('')+'</div>'}
function jumpTo(id,briefId=null){const i=itemMap.get(id);if(!i)return;
 if(view==='frontier')frontierSearch=$('search').value;
 topicsBeforeIndex=null;
 view='roadmap';topic='all';query='';$('search').value='';hideDone=false;if(i.priority==='P2')mode='full';else if(i.priority==='P1')mode='integrated';opened.add(id);if(briefId)opened.add(briefId);render();document.querySelector(briefId?'#brief-'+briefId+' summary':'[data-open="'+id+'"]')?.focus({preventScroll:true});
 $(briefId?'brief-'+briefId:'session-'+id)?.scrollIntoView({behavior:'smooth',block:'start'})}
// Keep searches in Frontier independent from the library and its resource index.
let frontierSearch='', topicsSearch='';
function setView(v,keepPosition=false){
 if(view==='frontier' && v!=='frontier'){
   frontierSearch=$('search').value;
   $('search').value=topicsSearch;
   query=topicsSearch.trim().toLowerCase();
 }

 if (view==='resources'&&v!=='resources'&&topicsBeforeIndex){
  ({mode,topic,query}=topicsBeforeIndex);
  $('search').value=topicsBeforeIndex.search;
  topicsBeforeIndex=null;
 }
 if(view!=='frontier' && v==='frontier'){
   topicsSearch=$('search').value;
   $('search').value=frontierSearch;
   query=frontierSearch.trim().toLowerCase();
 }
 view=v;
 render();
 if(!keepPosition) $('view').scrollIntoView({block:'start'});
 if(v==='changelog')$('content').focus({preventScroll:true});
}
function openResourceIndex(){
 if(view==='resources')return;
 if(view==='frontier')setView('roadmap');
 topicsBeforeIndex={mode,topic,query,search:$('search').value};
 if(view!=='roadmap'){query='';$('search').value='';}
 mode='full';topic='all';reading='all';
 setView('resources');
 $('content').focus({preventScroll:true});
}
// Preserve keyboard focus and the position of the scope switch when the view changes.
function refreshControl(button, action=render) {
 const key=Object.keys(button.dataset)[0];
 const oldTop=button.getBoundingClientRect().top;
 const segment=button.closest?.('.seg');
 const restoreFocus=document.activeElement===button;
 action();
 const attr=key.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
 const root=segment?'.seg ':'';
 const next=[...document.querySelectorAll(root+'[data-'+attr+']')].find(n=>n.dataset[key]===button.dataset[key]);
 if(next && segment && oldTop>=0) window.scrollBy(0,next.getBoundingClientRect().top-oldTop);
 if(restoreFocus) (next||$('content')).focus({preventScroll:true});
}
function expandTopic(id,open) {
 if(open) opened.add(id); else opened.delete(id);
 $('details-'+id).hidden=!open;
 document.querySelector('[data-open="'+id+'"]')?.setAttribute('aria-expanded',open);
}
function reviewTopic(id) {
 state.done[id]=!state.done[id];
 save();
 const button=document.querySelector('[data-complete="'+id+'"]');
 if(button) {
   button.innerHTML=I(state.done[id]?'check':'circle');
   button.setAttribute('aria-pressed',!!state.done[id]);
   button.setAttribute('aria-label',topicCompletionLabel(itemMap.get(id)));
   const end=document.querySelector('[data-review="'+id+'"]');
   end.textContent=state.done[id]?'Reviewed':'Mark reviewed';
   end.setAttribute('aria-pressed',!!state.done[id]);
 }
 if(hideDone && view==='roadmap') render();
}
document.addEventListener('click',e=>{
 const stage=e.target.closest('[data-journey-step]');
 if(stage?.dataset.journeyStep){selectJourneyStep(stage.dataset.journeyStep);return}
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.choices){
   $('choices').hidden=!$('choices').hidden;
   b.setAttribute('aria-expanded',!$('choices').hidden);
   return;
 }
 if(d.tools){progressDialog();return}
 if(d.bookmark){toggleBookmark(d.bookmark,b);return}
 if(d.sampleJourney){openSampleJourney(d.sampleJourney,d.journeyIndex);return}
 if(d.sampleBrief){openSampleBrief(d.sampleTopic,d.sampleBrief);return}
 if(d.topicReturn){returnToTopic();return}
 if(d.journey){refreshControl(b,()=>selectJourney(d.journey));return}
 if(d.journeyTab){showJourneyTab(d.journeyTab);return}
 if(d.journeyFailure){
   const f=currentJourney().failures.find(f=>f.id===d.journeyFailure);
   if(f)selectJourneyStep(f.stage,f.id);
   return;
 }
 if(d.journeyPrevious){moveJourney(-1);return}
 if(d.journeyNext){moveJourney(1);return}
 if(d.journeyMap){$('journey-map-title').focus({preventScroll:true});$('journey-map-title').scrollIntoView({block:'start'});return}
 if(d.resourceIndex){openResourceIndex();return}
 if(d.findFrontier){
   frontierSearch=$('search').value;
   frontierCategory=frontierStage='all';
   setView('frontier');return;
 }
 if(d.view){
   const segment=b.closest?.('.seg');
   if(segment)refreshControl(b,()=>setView(d.view,true));else setView(d.view);
   return;
 }
 if(d.mode){
   mode=d.mode;
   refreshControl(b,()=>setView(view==='resources'?'resources':'roadmap',true));
   return;
 }
 if(d.topic){
   topic=d.topic;
   if(!['roadmap','resources'].includes(view))view='roadmap';
   refreshControl(b);
   if(b.closest?.('.tags'))$('content').scrollIntoView({block:'start'});
   return;
 }
 if(d.original){jumpTo(d.original);return}
 if(d.briefJump){const block=blockMap.get(d.briefJump);if(block)jumpTo(block.host,block.id);return}
 if(d.sessionJump){jumpTo('p'+String(d.sessionJump).padStart(2,'0'));return}
 if(d.phase){
   if($('progress').open)$('progress').close();
   hideDone=false;
   if(+d.phase===6)mode='full';
   setView('roadmap',true);
   $('phase-'+d.phase)?.scrollIntoView({block:'start'});
   return;
 }
 if(d.open){expandTopic(d.open,!opened.has(d.open));return}
 if(d.collapse){
   expandTopic(d.collapse,false);
   document.querySelector('[data-open="'+d.collapse+'"]')?.focus({preventScroll:true});
   $('session-'+d.collapse).scrollIntoView({block:'start'});
   return;
 }
 if(d.complete||d.review){reviewTopic(d.complete||d.review);return}
 if(d.hideDone){hideDone=!hideDone;refreshControl(b);return}
 if(d.clear){topic='all';hideDone=false;query='';$('search').value='';render();return}
 if(d.frontierCategory){frontierCategory=d.frontierCategory;refreshControl(b);return}
 if(d.frontierReset){frontierCategory=frontierStage='all';query='';$('search').value='';refreshControl(b)}
});
document.addEventListener('input',e=>{if(e.target.dataset.note){state.notes[e.target.dataset.note]=e.target.value;save()}});
document.addEventListener('change',e=>{const t=e.target;if(t.classList?.contains('claim')){if(t.checked)selectedClaims.add(t.value);else selectedClaims.delete(t.value);$('payload').textContent=claimPreview()}if(t.id==='reading'){reading=t.value;render()}if(t.id==='frontier-stage'){frontierStage=t.value;render()}});
document.addEventListener('toggle',e=>{const t=e.target;rememberSamplePanel(t);if(t.dataset?.briefToggle){if(t.open)opened.add(t.dataset.briefToggle);else opened.delete(t.dataset.briefToggle)}if(t.dataset?.frontierId){if(t.open)frontierOpen.add(t.dataset.frontierId);else frontierOpen.delete(t.dataset.frontierId)}},true);
$('search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();render()});
function download(name,text,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('export').onclick=()=>{download('iam-general-progress.json',JSON.stringify({schema:1,edition:'general',exportedAt:new Date().toISOString(),...state,saved:savedTopics()},null,2),'application/json');toast('Progress and notes exported.')};
$('import').onclick=()=>$('import-file').click();
$('import-file').onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 try{
  const input=JSON.parse(await file.text());
  if(input.schema!==1||!input.done||!input.notes)throw Error('Unsupported progress file');
  const incoming=normalize(input);
  for(const [k,v] of Object.entries(incoming.done))if(v)state.done[k]=true;
  let conflicts=0;
  for(const [k,v] of Object.entries(incoming.notes)){
   if(v&&!state.notes[k])state.notes[k]=v;
   else if(v&&state.notes[k]!==v)conflicts++;
  }
  for(const [k,v] of Object.entries(incoming.matrix))if(v)state.matrix[k]=true;
  addBookmarks(input.saved);
  saveBookmarks();
  save();
  render();
  const kept=conflicts ? ' Kept '+conflicts+' local note'+(conflicts===1?'':'s')+' that differed from the file.' : '';
  toast((storageOK?'Progress merged.':'Merged in this tab. Export a copy before closing it.')+kept);
 }catch(err){
  toast('Could not import. Choose an exported IAM progress JSON file.');
 }
 e.target.value='';
};
$('print').onclick=()=>{$('progress').close();window.print()};
// The hosted page has a prebuilt offline copy. In that copy, capture the
// original document before any personal state reaches the UI.
const downloadFile=$('download-html').dataset?.file;
const standalone=downloadFile ? null : '<!DOCTYPE html>\n'+document.documentElement.outerHTML;
$('download-html').onclick=()=>{
 if(downloadFile){
  const link=document.createElement('a');
  link.href=downloadFile;
  link.download=downloadFile;
  link.click();
 }else{
  download('iam-refresher-general.html',standalone,'text/html');
 }
 toast('Standalone HTML downloaded. Export personal progress separately.');
};
