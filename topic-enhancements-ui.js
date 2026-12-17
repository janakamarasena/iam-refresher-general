// Reference topics keep their original progress and note IDs.
const samplePanels=new Set();
let topicReturn=null;
function samplePanel(id,title,subtitle,body){
 return '<details class="study-note sample-panel panel" id="'+id+'" data-sample-panel="'+id+'" '+(samplePanels.has(id)?'open':'')+'><summary>'+expanderText(title,subtitle)+'</summary><div class="sample-panel-body inside">'+body+'</div></details>';
}
function sampleCitation(url,label){return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'}
function sampleCode(value){return '<pre class="sample-code">'+esc(typeof value==='string'?value:JSON.stringify(value,null,2))+'</pre>'}
function annotatedCredential(s){
 const x=s.example;
 return '<p>'+esc(x.context)+'</p>'+disclosurePicker()
  +'<h4>Issuer: commit to the claims</h4><p>'+esc(x.issuerNote)+' '+esc(x.outlineNote)+'</p>'
  +sampleCode({header:x.header,payload:x.payload})
  +'<h4>Wallet: choose the disclosure</h4><p>'+esc(x.holderNote)+' '+esc(x.disclosureNote)+'</p>'
  +sampleCode(x.disclosureJson)
  +'<p><strong>Base64url disclosure</strong><br><code>'+esc(x.encodedDisclosure)+'</code></p>'
  +'<p><strong>SHA-256 digest, base64url</strong><br><code>'+esc(x.digest)+'</code></p><p>'+esc(x.digestNote)+'</p>'
  +'<h4>Verifier: check the evidence</h4><p>This presentation contains the '+x.presentation.map(p=>esc(p.toLowerCase())).join(', ') +'. Verify the issuer signature and disclosure digests.</p>'
  +'<p>'+esc(x.bindingNote)+' '+esc(x.bindingHashNote)+'</p>'
  +'<h4>When the check fails</h4><ul>'+s.scenario.variations.map(v=>'<li><strong>'+esc(v.event)+'.</strong> '+esc(v.result)+'</li>').join('')+'</ul>'
  +'<p class="sample-citations">'+sampleCitation(s.layers[0].source,'SD-JWT design')+' · '+sampleCitation(s.layers[1].source,'SD-JWT VC format')+' · '+sampleCitation(x.source,'Key binding and formats')+' · '+sampleCitation(s.scenario.source,'Credential verification')+'</p>';
}
function referenceSections(sections){
 return sections.map(c=>'<h4>'+esc(c.title)+'</h4><p>'+esc(c.text)+'</p>'+(c.sources?.length?'<p class="sample-citations">'+c.sources.map(src=>sampleCitation(src.url,src.label)).join(' · ')+'</p>':'')).join('');
}
function referencePanels(i,s){
 const prefix='sample-'+i.id+'-';
 if(s.panels)return s.panels.map(p=>samplePanel(prefix+p.id,p.title,p.summary,referenceSections(p.sections))).join('');
 return samplePanel(prefix+'example','Credential mechanics','How the issuer, wallet and verifier handle disclosures',annotatedCredential(s))
  +samplePanel(prefix+'changes','Specification changes','Publication history and the JWT type header',referenceSections(s.changes));
}
function sampleRelatedId(topicId,briefId){return 'sample-related-'+topicId+'-'+briefId}
function enhancedTopicBody(i){
 const s=DATA.topicEnhancements[i.id],m=s.modelBrief,prefix='sample-'+i.id+'-';
 const related=relatedBriefs(i).map(l=>'<button id="'+sampleRelatedId(i.id,l.id)+'" data-sample-topic="'+i.id+'" data-sample-brief="'+esc(l.id)+'">'+esc(l.title)+' ↗</button>').join('');
 const model='<section class="integrated-brief topic-brief overview" aria-labelledby="'+prefix+'title"><h3 class="topic-brief-heading" id="'+prefix+'title">Overview</h3><div class="brief-body">'
  +'<ol class="brief-model">'+m.points.map(p=>'<li><strong>'+esc(p.label)+'</strong> '+esc(p.text)+'</li>').join('')+'</ol>'
  +'<div class="worked"><h4>'+esc(m.workedTitle)+'</h4><p>'+esc(m.workedText)+'</p></div></div></section>';
 const journeys=[s.journey,...(s.additionalJourneys||[])];
 const useCases=journeys.map((link,n)=>{
  const j=link&&DATA.journeys.find(x=>x.id===link.id),step=j?.stages.find(x=>x.id===link.step);
  return step?'<button class="sample-use-case-link journeyLink" id="'+prefix+'journey'+(n?'-'+n:'')+'" data-sample-journey="'+i.id+'" data-journey-index="'+n+'">'+esc(j.title)+'<small>'+esc(link.context||'Opens at')+' '+esc(step.title)+'</small></button>':'';
 }).filter(Boolean);
 const useCase=useCases.length?'<div class="brief-crosslinks"><h4>'+ (useCases.length===1?'Related use case':'Related use cases')+'</h4><div class="brief-related">'+useCases.join('')+'</div></div>':'';
 const topics=(s.relatedTopics||[]).map(id=>itemMap.get(id)).filter(Boolean);
 const topicLinks=topics.length?'<div class="brief-crosslinks"><h4>Related topics</h4><div class="brief-related">'+topics.map(t=>'<button data-original="'+esc(t.id)+'">'+esc(t.title)+' ↗</button>').join('')+'</div></div>':'';
 const supplemental=i.priority==='P1'||i.priority==='P2';
 const hosted=briefsAt(i.id).map(briefHTML).join(''), panels=referencePanels(i,s);
 const supplementBackground=supplemental?'<section class="p0-excerpts"><h4>Background notes</h4>'
  +p0Details(i,{heading:'Existing notes',subtitles:s.notePreviews||[]})
  +(i.priority==='P1'&&scopeText(i).length?samplePanel(prefix+'scope','Scope and context',s.scopePreview,'<ul>'+scopeText(i).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'):'')
  +(i.priority==='P2'?panels:'')+hosted+(related?'<h4>Related models</h4><div class="brief-related">'+related+'</div>':'')+'</section>':'';
 const background=p0Details(i,{heading:'Background notes',subtitles:s.notePreviews||['What stays private and what can still be linked'],firstExtra:related?'<div class="brief-related">'+related+'</div>':'',afterNotes:briefsAt(i.id).map(briefHTML).join('')});
 const readings='<div class="detail-grid specs"><div><h4>'+esc(s.readingsHeading||'Specifications')+'</h4>'+i.resources.map(k=>resourceHTML(k,i)).join('')+'</div><div class="notepad">'
  +notesHTML(i.id,'Your notes · saved in this browser','Add a note…')+'</div></div>';
 return '<div class="reference-topic">'+model+readings+(i.priority==='P2'?'':panels)+reviewNotes(i)+(supplemental?supplementBackground:p1Details(i)+background)+topicLinks+useCase+'</div>';
}
function rememberSamplePanel(el){if(el?.dataset?.samplePanel){if(el.open)samplePanels.add(el.dataset.samplePanel);else samplePanels.delete(el.dataset.samplePanel)}}
function topicReturnHTML(){return topicReturn?'<div class="topic-return"><button data-topic-return="1">← Back to '+esc(itemMap.get(topicReturn.topicId).title)+'</button><small>Resume where you left off</small></div>':''}
function topicDetails(topicId){return document.querySelectorAll('#session-'+topicId+' details')}
function captureTopicPlace(topicId,triggerId){
 if(topicReturn)return;
 const trigger=$(triggerId);
 topicReturn={topicId,view,mode,topic,query,search:$('search').value,reading,hideDone,opened:[...opened],panels:[...samplePanels],scrollY:window.scrollY||0,triggerId,triggerTop:trigger?.getBoundingClientRect().top,
  details:[...topicDetails(topicId)].map(el=>el.open)};
}
function openSampleJourney(topicId,index=0){
 const s=DATA.topicEnhancements[topicId];
 const choice=Number(index),link=s&&[s.journey,...(s.additionalJourneys||[])][choice];
 if(!link)return;
 captureTopicPlace(topicId,'sample-'+topicId+'-journey'+(choice?'-'+choice:''));
 journeySelections.set(journeyId,{step:journeyStep,failure:journeyFailure});
 journeyId=link.id;journeyStep=link.step;journeyFailure='';view='usecases';render();
 const detail=$('journey-detail');detail.setAttribute('tabindex','-1');detail.focus({preventScroll:true});detail.scrollIntoView({behavior:'auto',block:'start'});
}
function openSampleBrief(topicId,id){
 const block=blockMap.get(id);if(!block||!DATA.topicEnhancements[topicId])return;
 captureTopicPlace(topicId,sampleRelatedId(topicId,id));
 jumpTo(block.host,block.id);
 const detail=$('brief-'+id);detail.setAttribute('tabindex','-1');detail.focus({preventScroll:true});detail.scrollIntoView({behavior:'auto',block:'start'});
}
function returnToTopic(){
 if(!topicReturn)return;
 const saved=topicReturn;topicReturn=null;
 ({view,mode,topic,query,reading,hideDone}=saved);$('search').value=saved.search;
 opened.clear();saved.opened.forEach(id=>opened.add(id));
 samplePanels.clear();saved.panels.forEach(id=>samplePanels.add(id));
 render();
 topicDetails(saved.topicId).forEach((el,n)=>{el.open=!!saved.details[n];rememberSamplePanel(el)});
 const trigger=$(saved.triggerId);
 trigger?.focus({preventScroll:true});
 const top=trigger&&Number.isFinite(saved.triggerTop)?window.scrollY+trigger.getBoundingClientRect().top-saved.triggerTop:saved.scrollY;
 window.scrollTo({top:Math.max(0,top),behavior:'instant'});
}

// Illustrative claim selection only. The signed example and its digest stay fixed.
const claimChoices={enrolled:true,name:'Maya',student_id:'EXAMPLE-042'};
const selectedClaims=new Set(['enrolled']);
function claimPreview(){
 return JSON.stringify(Object.fromEntries(Object.entries(claimChoices).filter(([k])=>selectedClaims.has(k))),null,2);
}
function disclosurePicker(){
 return '<div class="sample"><strong>'+I('code')+' Selective disclosure</strong><p>Choose what Maya’s wallet reveals to the verifier.</p>'+
   '<div class="claims">'+Object.keys(claimChoices).map(k=>'<label><input type="checkbox" class="claim" value="'+k+'" '+(selectedClaims.has(k)?'checked':'')+'>'+k+'</label>').join('')+'</div>'+
   '<pre><small>Disclosed claims · illustrative</small><code id="payload" aria-live="polite">'+esc(claimPreview())+'</code></pre></div>';
}
