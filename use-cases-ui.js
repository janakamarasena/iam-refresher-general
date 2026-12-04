let journeyId='credential-onboarding',journeyStep='issue',journeyFailure='';
const journeySelections=new Map();
function currentJourney(){return DATA.journeys.find(j=>j.id===journeyId)||DATA.journeys[0]}
function journeyOrder(){return currentJourney().stages.map(s=>s.id)}
function journeyStage(id=journeyStep){const j=currentJourney();return j.stages.find(s=>s.id===id)||j.stages.find(s=>s.id===j.defaultStep)}
function journeyRelation(role){return ({chosen:'Selected path',optional:'Optional',background:'Background',alternative:'Alternative'})[role]}
function journeySpec(id){return currentJourney().specifications.find(s=>s.id===id)}
function journeySelector(){
 return '<div class="journey-picker" role="group" aria-label="Choose a use-case journey">'+DATA.journeys.map((j,n)=>'<button data-journey="'+esc(j.id)+'" aria-pressed="'+(journeyId===j.id)+'" aria-controls="selected-journey"><span class="journey-picker-number">0'+(n+1)+'</span><strong>'+esc(j.shortTitle)+'</strong><span>'+esc(j.selectorDescription)+'</span></button>').join('')+'</div>';
}
function journeyControl(control){return '<button class="journey-band" data-journey-step="'+esc(control.id)+'" aria-pressed="'+(journeyStep===control.id)+'"><span class="journey-band-icon" aria-hidden="true">'+esc(control.icon)+'</span><span><strong>'+esc(control.label)+'</strong><small>'+esc(journeyStage(control.id).route)+' · '+esc(control.caption)+'</small></span><span aria-hidden="true">↗</span></button>'}
function journeyDiagram(){
 const j=currentJourney(),laneX=n=>94+n*648/(j.actors.length-1);
 const interactions=j.interactions.map((i,n)=>{
  const from=laneX(i.from),to=laneX(i.to);
  return {...i,n:n+1,y:146+n*92,from,to,x:(from+to)/2};
 });
 const svg='<svg class="journey-svg'+(j.actors.length>4?' journey-svg-many':'')+'" viewBox="0 0 840 480" aria-label="'+esc(j.title)+': '+j.actors.length+' participants and four selectable interactions"><defs><marker id="journey-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto-start-reverse"><path d="M1 1L6 4L1 7" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>'+j.actors.map((a,n)=>{const x=laneX(n);return '<line class="journey-lane" x1="'+x+'" x2="'+x+'" y1="87" y2="465"/><circle class="journey-actor-dot" cx="'+x+'" cy="24" r="17"/><text class="journey-actor-letter" x="'+x+'" y="29">'+esc(a.letter)+'</text><text class="journey-actor-title" x="'+x+'" y="61">'+esc(a.title)+'</text><text class="journey-actor-role" x="'+x+'" y="78">'+esc(a.role)+'</text>'}).join('')+interactions.map(i=>{
  const left=i.from<i.to,from=i.from+(left?8:-8),to=i.to+(left?-8:8),stage=journeyStage(i.id);
  return '<g class="journey-stage" data-journey-step="'+esc(i.id)+'" role="button" tabindex="0" aria-pressed="'+(journeyStep===i.id)+'" aria-label="'+i.n+'. '+esc(stage.title)+'. '+esc(stage.route)+'"><title>'+esc(stage.route)+' · '+esc(stage.title)+'</title><rect x="'+(i.x-94)+'" y="'+(i.y-43)+'" width="188" height="64" rx="10"/><text class="journey-stage-title" x="'+i.x+'" y="'+(i.y-17)+'">'+i.n+' · '+esc(i.label)+'</text><text class="journey-stage-spec" x="'+i.x+'" y="'+(i.y+1)+'">'+esc(i.spec)+'</text><line class="journey-wire" x1="'+from+'" x2="'+to+'" y1="'+(i.y+33)+'" y2="'+(i.y+33)+'" marker-end="url(#journey-arrow)" '+(i.bidirectional?'marker-start="url(#journey-arrow)"':'')+'/></g>';
 }).join('')+'</svg>';
 return j.controls.filter(c=>c.position==='before').map(journeyControl).join('')+svg+'<div class="journey-mobile-steps">'+interactions.map(i=>'<button class="journey-mobile-step" data-journey-step="'+esc(i.id)+'" aria-pressed="'+(journeyStep===i.id)+'"><small>'+esc(journeyStage(i.id).route)+'</small><strong>'+i.n+' · '+esc(journeyStage(i.id).title)+'</strong><span>'+esc(i.spec)+'</span></button>').join('')+'</div>'+j.controls.filter(c=>c.position==='after').map(journeyControl).join('');
}
function journeyExchange(exchange){
 if(!exchange)return '';
 return '<details class="journey-reading journey-exchange"><summary>Example AuthZEN request and response</summary><h4>Business rule</h4><p>'+esc(exchange.rule)+'</p><h4>Request</h4><p>'+esc(exchange.path)+'</p>'+sampleCode(exchange.request)+'<h4>Decision response</h4>'+sampleCode(exchange.response)+'<h4>Enforcement</h4><p>'+esc(exchange.enforcement)+'</p></details>';
}
function journeyDetail(){
 const j=currentJourney(),s=journeyStage(),order=journeyOrder(),failure=j.failures.find(f=>f.id===journeyFailure&&f.stage===s.id);
 return '<button class="journey-back" data-journey-map="1">↑ Back to journey</button><div class="journey-detail-top"><span>'+esc(s.route)+'</span><span class="journey-detail-nav"><button data-journey-previous="1" aria-label="Previous journey section" '+(order.indexOf(s.id)===0?'disabled':'')+'>←</button><button data-journey-next="1" aria-label="Next journey section" '+(order.indexOf(s.id)===order.length-1?'disabled':'')+'>→</button></span></div><h3 id="journey-detail-title">'+esc(s.title)+'</h3><p class="journey-summary">'+esc(s.summary)+'</p>'+(failure?'<div class="journey-outcome" role="status"><strong>'+esc(failure.outcome)+'</strong><p>'+esc(failure.reason)+'</p></div>':'')+'<div class="journey-example"><h4>'+esc(j.exampleLabel)+'</h4><p>'+esc(s.example)+'</p></div><h4>What happens here</h4><ul>'+s.mechanisms.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul><div class="journey-boundary"><h4>Keep this boundary clear</h4><p>'+esc(s.boundary)+'</p></div>'+journeyExchange(s.exchange)+'<details class="journey-reading"><summary>References at this point · '+s.specs.length+'</summary>'+s.specs.map(id=>{const spec=journeySpec(id),r=DATA.resources[id];return '<div class="journey-source"><div class="journey-source-meta"><span class="journey-relation '+spec.role+'">'+journeyRelation(spec.role)+'</span><span>'+esc(spec.status||r.verification?.status||'Primary specification')+'</span></div><a href="'+esc(spec.url||r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+' ↗</a><p>'+esc(spec.note)+'</p><small>'+esc(spec.section)+'</small></div>'}).join('')+'</details><h4>Related topics</h4><div class="journey-topic-links">'+visibleTopicLinks(s.topics).map(id=>'<button data-original="'+esc(id)+'">'+esc(itemLabel(id))+' · '+esc(itemMap.get(id).title)+' ↗</button>').join('')+'</div>';
}
function useCasesView(){
 const j=currentJourney();
 return heading('Use cases','Connect specifications to actors, decisions and the work between them.')+journeySelector()+'<section id="selected-journey" aria-label="'+esc(j.title)+'"><article class="journey-intro"><div class="eyebrow">'+esc(j.category)+'</div><h3>'+esc(j.title)+'</h3><p>'+esc(j.abstract)+'</p><div class="journey-scenario"><span aria-hidden="true">↳</span><p>'+esc(j.example)+'</p></div><details class="journey-assumptions"><summary>Design choices for this example</summary><ul>'+j.assumptions.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul></details></article><div class="journey-layout"><section class="journey-map-panel" aria-labelledby="journey-map-title"><div class="journey-map-heading"><h3 id="journey-map-title">'+esc(j.mapTitle)+'</h3><p>Select an interaction or a control spanning the journey.</p></div><div id="journey-map">'+journeyDiagram()+'</div><p class="journey-map-caption">'+esc(j.mapCaption)+'</p></section><aside id="journey-detail" class="journey-detail" aria-label="Selected journey section">'+journeyDetail()+'</aside></div><section class="journey-failures"><div class="view-heading"><div><h2>Where does it stop?</h2><p>Select a failure to locate the responsible check. Outcomes follow this example’s policy.</p></div></div><div class="journey-failure-grid">'+j.failures.map(f=>'<button data-journey-failure="'+esc(f.id)+'" aria-pressed="'+(journeyFailure===f.id)+'"><strong>'+esc(f.title)+'</strong><span>'+esc(f.outcome)+'</span><small>Locate the check ↗</small></button>').join('')+'</div></section><details class="text-card journey-spec-map"><summary>How the references fit together</summary><p>The selected path is one design. Optional mechanisms, conceptual background and alternative approaches are not additional requirements.</p><div class="table-wrap"><table><thead><tr><th>Reference</th><th>Relationship</th><th>Role in this journey</th></tr></thead><tbody>'+j.specifications.map(s=>'<tr><td><a href="'+esc(s.url||DATA.resources[s.id].url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a><br><small>'+esc(s.status||DATA.resources[s.id].verification?.status||'Primary specification')+'</small></td><td><span class="journey-relation '+s.role+'">'+journeyRelation(s.role)+'</span></td><td>'+esc(s.note)+'</td></tr>').join('')+'</tbody></table></div></details></section>';
}
function selectJourney(id){
 const j=DATA.journeys.find(j=>j.id===id);if(!j||id===journeyId)return;
 journeySelections.set(journeyId,{step:journeyStep,failure:journeyFailure});
 const selected=journeySelections.get(id);
 journeyId=id;journeyStep=selected?.step||j.defaultStep;journeyFailure=selected?.failure||'';
 render();
 const button=document.querySelector('[data-journey="'+journeyId+'"]');button?.focus({preventScroll:true});
}
function selectJourneyStep(id,failure=''){
 if(!currentJourney().stages.some(s=>s.id===id))return;
 journeyStep=id;journeyFailure=currentJourney().failures.some(f=>f.id===failure&&f.stage===id)?failure:'';
 document.querySelectorAll('[data-journey-step]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.journeyStep===id?'true':'false'));
 document.querySelectorAll('[data-journey-failure]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.journeyFailure===journeyFailure?'true':'false'));
 $('journey-detail').innerHTML=journeyDetail();
 if(failure||window.matchMedia('(max-width:1450px)').matches)$('journey-detail').scrollIntoView({behavior:'auto',block:'start'});
}
function moveJourney(direction){const order=journeyOrder(),index=order.indexOf(journeyStep)+direction;if(index>=0&&index<order.length)selectJourneyStep(order[index])}
document.addEventListener('keydown',e=>{const target=e.target.closest('[data-journey-step]');if(target?.tagName?.toLowerCase()==='g'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectJourneyStep(target.dataset.journeyStep)}});
