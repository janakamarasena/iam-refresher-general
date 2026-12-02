// One additive topic treatment. Learning/progress data keeps its original IDs.
const samplePanels=new Set();
let topicReturn=null;
function samplePanel(id,title,subtitle,body,extra=''){
 return '<details class="sample-panel '+extra+'" id="'+id+'" data-sample-panel="'+id+'" '+(samplePanels.has(id)?'open':'')+'><summary>'+esc(title)+(subtitle?'<small>'+esc(subtitle)+'</small>':'')+'</summary><div class="sample-panel-body">'+body+'</div></details>';
}
function sampleCitation(url,label){return '<a class="sample-citation" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'}
function sampleCode(value){return '<pre class="sample-code">'+esc(typeof value==='string'?value:JSON.stringify(value,null,2))+'</pre>'}
function annotatedCredential(s){
 const x=s.example;
 return '<p>'+esc(x.context)+'</p><div class="sample-two"><section class="sample-piece"><h4><span class="sample-number">1</span>Issuer · commit to the claims</h4><p>'+esc(x.issuerNote)+'</p><p class="sample-code-label">'+esc(x.outlineNote)+'</p>'+sampleCode(x.header)+sampleCode(x.payload)+'</section><section class="sample-piece"><h4><span class="sample-number">2</span>Wallet · choose the disclosure</h4>'+sampleCode(x.disclosureJson)+'<p>'+esc(x.disclosureNote)+'</p><div class="sample-digest"><p class="sample-code-label">Base64url disclosure</p><code>'+esc(x.encodedDisclosure)+'</code><p class="sample-code-label">SHA-256 → base64url digest</p><code>'+esc(x.digest)+'</code><p>'+esc(x.digestNote)+'</p></div><div class="sample-claims"><span class="shared">Share · enrollment</span><span>Keep · name</span><span>Keep · student ID</span></div><p>'+esc(x.holderNote)+'</p></section></div><section class="sample-piece"><h4><span class="sample-number">3</span>Verifier · check the evidence</h4><div class="sample-presentation" aria-label="Three parts of this presentation">'+x.presentation.map((p,n)=>'<span><b>0'+(n+1)+'</b>'+esc(p)+'</span>').join('')+'</div><p>Verify the issuer signature and disclosure digests.</p><p>'+esc(x.bindingNote)+'</p><p>'+esc(x.bindingHashNote)+'</p>'+sampleCitation(x.source,'RFC 9901 · formats and key binding')+'</section>';
}
function workedCredentialScenario(s){
 const x=s.scenario;
 return '<p>'+esc(x.question)+'</p><div class="sample-answer"><strong>The worked answer</strong><p>'+esc(x.answer)+'</p></div><p>'+esc(x.explanation)+'</p><div class="sample-outcomes">'+x.variations.map(v=>'<div class="sample-outcome"><strong>'+esc(v.event)+'</strong><span>'+esc(v.result)+'</span></div>').join('')+'</div><p>'+sampleCitation(x.source,'SD-JWT VC · verification and policy')+'</p>';
}
function enhancedTopicBody(i){
 const s=DATA.topicEnhancements[i.id];
 const changes=s.changes.map(c=>'<div class="sample-change"><h4>'+esc(c.title)+'</h4><p>'+esc(c.text)+'</p><div class="sample-source-links">'+c.sources.map(src=>sampleCitation(src.url,src.label)).join('')+'</div></div>').join('');
 const related=relatedBriefs(i).map(l=>'<button id="sample-related-'+l.id+'" data-sample-brief="'+esc(l.id)+'">'+esc(l.title)+' ↗</button>').join('');
 return '<section class="topic-sample" aria-labelledby="sample-p06-title"><h3 id="sample-p06-title">'+esc(s.title)+'</h3><p>'+esc(s.intro)+'</p><div class="sample-layers">'+s.layers.map(l=>'<div><strong>'+esc(l.title)+'</strong><p>'+esc(l.text)+'</p>'+sampleCitation(l.source,'Specification')+'</div>').join('')+'</div><p class="sample-boundary">'+esc(s.boundary)+'</p>'+samplePanel('sample-p06-example',s.example.title,s.example.subtitle,annotatedCredential(s))+samplePanel('sample-p06-scenario',s.scenario.title,'A complete explanation, with three variations',workedCredentialScenario(s))+'<div class="sample-connection"><p>Place the credential in the complete flow.</p><button id="sample-p06-journey" data-sample-journey="p06">'+esc(s.journey.label)+' ↗</button></div>'+samplePanel('sample-p06-changes','What changed since earlier material','Publication status and credential typing',changes)+'</section><div class="detail-grid sample-reading-notes"><div><h4>Read with purpose</h4>'+i.resources.map(k=>resourceHTML(k,i)).join('')+'</div><div><label class="note-label">Your notes · saved in this browser<textarea class="note-field" data-note="'+i.id+'" placeholder="What changed? What trade-off matters?">'+esc(state.notes[i.id]||'')+'</textarea></label></div></div>'+reviewNotes(i)+p1Details(i)+p0Details(i)+(related?'<div class="sample-related"><h4>Related model</h4>'+related+'</div>':'');
}
function rememberSamplePanel(el){if(el?.dataset?.samplePanel){if(el.open)samplePanels.add(el.dataset.samplePanel);else samplePanels.delete(el.dataset.samplePanel)}}
function topicReturnHTML(){return topicReturn?'<div class="topic-return"><button data-topic-return="1">← Back to SD-JWT + SD-JWT VC</button><small>Resume where you left off</small></div>':''}
function captureTopicPlace(triggerId){
 if(topicReturn)return;
 const trigger=$(triggerId);
 topicReturn={view,mode,topic,query,search:$('search').value,reading,hideDone,opened:[...opened],panels:[...samplePanels],scrollY:window.scrollY||0,triggerId,triggerTop:trigger?.getBoundingClientRect().top,
  details:[...document.querySelectorAll('#session-p06 details')].map(el=>el.open)};
}
function openSampleJourney(){
 const link=DATA.topicEnhancements.p06.journey;
 captureTopicPlace('sample-p06-journey');
 journeySelections.set(journeyId,{step:journeyStep,failure:journeyFailure});
 journeyId=link.id;journeyStep=link.step;journeyFailure='';view='usecases';render();
 const detail=$('journey-detail');detail.setAttribute('tabindex','-1');detail.focus({preventScroll:true});detail.scrollIntoView({behavior:'auto',block:'start'});
}
function openSampleBrief(id){
 const block=blockMap.get(id);if(!block||!DATA.topicEnhancements.p06)return;
 captureTopicPlace('sample-related-'+id);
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
 document.querySelectorAll('#session-p06 details').forEach((el,n)=>{el.open=!!saved.details[n];rememberSamplePanel(el)});
 const trigger=$(saved.triggerId);
 trigger?.focus({preventScroll:true});
 const top=trigger&&Number.isFinite(saved.triggerTop)?window.scrollY+trigger.getBoundingClientRect().top-saved.triggerTop:saved.scrollY;
 window.scrollTo({top:Math.max(0,top),behavior:'instant'});
}
