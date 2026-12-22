let journeyId='credential-onboarding',journeyStep='issue',journeyFailure='';
const journeySelections=new Map();
function currentJourney(){return DATA.journeys.find(j=>j.id===journeyId)||DATA.journeys[0]}
function journeyOrder(){return currentJourney().stages.map(s=>s.id)}
function journeyStage(id=journeyStep){const j=currentJourney();return j.stages.find(s=>s.id===id)||j.stages.find(s=>s.id===j.defaultStep)}
function journeyRelation(role){return ({chosen:'Selected path',optional:'Optional',background:'Background',alternative:'Alternative'})[role]}
function journeySpec(id){return currentJourney().specifications.find(s=>s.id===id)}
// Each selector uses the same area tone as Topics and Frontier.
const journeysStyle={
 'managed-tools':[4,'AI SaaS',['agents','authn','authz','app']],
 'lost-key':[0,'Recovery',['user','app','authn','authn']],
 'signal-response':[0,'Signals',['authn','flows','app','grid']],
 'partner-access':[1,'Partner',['lifecycle','authn','app','grid']],
 'workload-hop':[5,'Workload',['lifecycle','authz','authz','grid']],
 'payment-proof':[3,'Payment',['app','grid','authz','user']],
 'secure-session':[0,'Access',['app','grid','authz','flows']],
 'credential-onboarding':[2,'Wallets',['bank','wallets','authz','app']],
 'employee-lifecycle':[5,'Lifecycle',['user','lifecycle','grid','flows']],
 'agent-delegation':[4,'Agents',['user','agents','authz','grid','app']],
 'report-authorization':[3,'Reports',['app','doc','authz','grid']]
};
function journeySelector(){
 return '<div class="cases" role="group" aria-label="Choose a use-case journey">'+DATA.journeys.map(j=>{
   const [tone,short]=journeysStyle[j.id]||[0,j.shortTitle];
   return `<button class="tile caseTile t${tone}" data-journey="${esc(j.id)}" aria-pressed="${journeyId===j.id}" aria-controls="selected-journey" aria-label="${esc(j.shortTitle)}" title="${esc(j.selectorDescription)}">
     ${I(DATA.topics[tone].id,25)}<span>${esc(j.shortTitle)}</span><span class="short">${esc(short)}</span>${waves()}</button>`;
 }).join('')+'</div>';
}
function journeyControl(c){
 return `<button class="ctl" data-journey-step="${esc(c.id)}" aria-pressed="${journeyStep===c.id}">
   ${I(c.position==='before'?'authz':'lifecycle')}<b>${esc(c.label)}</b>
   <small>${esc(journeyStage(c.id).route)} · ${esc(c.caption)}</small>${I('next',15)}</button>`;
}
function journeyDiagram(){
 const j=currentJourney(), icons=journeysStyle[j.id]?.[2];
 const lane=i=>100*(i+.5)/j.actors.length;
 const controls=where=>j.controls.filter(c=>c.position===where).map(journeyControl).join('');
 const actors=j.actors.map((a,n)=>`<div data-actor="${n}"><span>${I(icons?.[n]||'user',22)}</span>
   <b>${esc(a.title)}</b><small>${esc(a.role)}</small></div>`).join('');
 const lanes=j.actors.map((_,i)=>`<i aria-hidden="true" class="dash" style="left:${lane(i)}%"></i>`).join('');
 const interactions=j.interactions.map((a,i)=>{
   const x=lane(a.from),y=lane(a.to),step=journeyStage(a.id);
   return `<button class="exchange" data-journey-step="${esc(a.id)}" aria-pressed="${journeyStep===a.id}"
     title="${esc(step.route)} · ${esc(step.title)}" aria-label="${i+1}. ${esc(a.label)}. ${esc(step.title)}. ${esc(step.route)}. ${esc(a.spec)}">
     <span class="wire" aria-hidden="true" style="left:${Math.min(x,y)}%;width:${Math.abs(y-x)}%">
       <i class="${x>y||a.bidirectional?'left':'dot'}"></i><i class="${x<y||a.bidirectional?'right':'dot end'}"></i>
     </span>
     <span class="flowLabel" style="left:clamp(99px,${(x+y)/2}%,100% - 99px)">
       <b><span>${i+1}</span>${esc(a.label)}</b><small>${esc(a.spec)}</small>
     </span>
     <span class="mobileRoute"><strong>${i+1} · ${esc(step.title)}</strong><small>${esc(step.route)}</small><small>${esc(a.spec)}</small></span>
   </button>`;
 }).join('');
 return controls('before')+`<div class="seq"><div class="actors">${actors}</div>${lanes}${interactions}</div>`+controls('after');
}
function highlightActors(){
 const step=currentJourney().interactions.find(i=>i.id===journeyStep);
 document.querySelectorAll('[data-actor]').forEach(el=>{
   el.classList.toggle('on',!step||[step.from,step.to].includes(+el.dataset.actor));
 });
}
function showJourneyTab(tab){
 document.querySelectorAll('[data-journey-tab]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.journeyTab===tab));
 document.querySelectorAll('[data-journey-panel]').forEach(p=>p.hidden=p.dataset.journeyPanel!==tab);
}
function journeyExchange(exchange){
 if(!exchange)return '';
 return '<details class="journey-reading journey-exchange"><summary>Example AuthZEN request and response</summary><h4>Business rule</h4><p>'+esc(exchange.rule)+'</p><h4>Request</h4><p>'+esc(exchange.path)+'</p>'+sampleCode(exchange.request)+'<h4>Decision response</h4>'+sampleCode(exchange.response)+'<h4>Enforcement</h4><p>'+esc(exchange.enforcement)+'</p></details>';
}
function journeyDetail(){
 const j=currentJourney(),s=journeyStage(),order=journeyOrder(),failure=j.failures.find(f=>f.id===journeyFailure&&f.stage===s.id);
 return '<button class="journey-back" data-journey-map="1">↑ Back to journey</button><div class="journey-detail-top"><span>'+esc(s.route)+'</span><span class="journey-detail-nav"><button data-journey-previous="1" aria-label="Previous journey section" '+(order.indexOf(s.id)===0?'disabled':'')+'>←</button><button data-journey-next="1" aria-label="Next journey section" '+(order.indexOf(s.id)===order.length-1?'disabled':'')+'>→</button></span></div><h3 id="journey-detail-title">'+esc(s.title)+'</h3><div class="tabs" role="group" aria-label="Step details"><button data-journey-tab="overview" aria-pressed="true">Overview</button><button data-journey-tab="standards" aria-pressed="false">Standards</button><button data-journey-tab="failures" aria-pressed="false">Failures</button></div><div data-journey-panel="overview"><p class="journey-summary">'+esc(s.summary)+'</p>'+(failure?'<div class="journey-outcome" role="status"><strong>'+esc(failure.outcome)+'</strong><p>'+esc(failure.reason)+'</p></div>':'')+'<div class="journey-example"><h4>'+esc(j.exampleLabel)+'</h4><p>'+esc(s.example)+'</p></div><h4>What happens here</h4><ul>'+s.mechanisms.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul><div class="journey-boundary"><h4>Keep this boundary clear</h4><p>'+esc(s.boundary)+'</p></div>'+journeyExchange(s.exchange)+'</div><div data-journey-panel="standards" hidden><h4>References at this point · '+s.specs.length+'</h4>'+s.specs.map(id=>{const spec=journeySpec(id),r=DATA.resources[id];return '<div class="journey-source"><div class="journey-source-meta"><span class="journey-relation '+spec.role+'">'+journeyRelation(spec.role)+'</span><span>'+esc(spec.status||r.verification?.status||'Primary specification')+'</span></div><a href="'+esc(spec.url||r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+' ↗</a><p>'+esc(spec.note)+'</p><small>'+esc(spec.section)+'</small></div>'}).join('')+'</div><div data-journey-panel="failures" hidden>'+journeyFailures(j)+'</div><h4>Related topics</h4><div class="journey-topic-links">'+visibleTopicLinks(s.topics).map(id=>'<button data-original="'+esc(id)+'">'+esc(itemLabel(id))+' · '+esc(itemMap.get(id).title)+' ↗</button>').join('')+'</div>';
}
function journeyFailures(j){
 return '<section class="journey-failures"><div class="view-heading"><div><h2>Where does it stop?</h2><p>Select a failure to locate the responsible check. Outcomes follow this example’s policy.</p></div></div><div class="journey-failure-grid">'+j.failures.map(f=>'<button data-journey-failure="'+esc(f.id)+'" aria-pressed="'+(journeyFailure===f.id)+'"><strong>'+esc(f.title)+'</strong><span>'+esc(f.outcome)+'</span><small>Locate the check ↗</small></button>').join('')+'</div></section>';
}
function useCasesView(){
 const j=currentJourney();
 const refs='<details class="text-card journey-spec-map"><summary>How the references fit together</summary><p>The selected path is one design. Optional mechanisms, conceptual background and alternative approaches are not additional requirements.</p><div class="table-wrap"><table><thead><tr><th>Reference</th><th>Relationship</th><th>Role in this journey</th></tr></thead><tbody>'+j.specifications.map(s=>'<tr><td><a href="'+esc(s.url||DATA.resources[s.id].url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a><br><small>'+esc(s.status||DATA.resources[s.id].verification?.status||'Primary specification')+'</small></td><td><span class="journey-relation '+s.role+'">'+journeyRelation(s.role)+'</span></td><td>'+esc(s.note)+'</td></tr>').join('')+'</tbody></table></div></details>';
 return '<div class="print-title">IAM Refresher · Use cases</div>'+journeySelector()+`<section id="selected-journey" aria-label="${esc(j.title)}">
   <div class="caseHead flex"><div><h1>${esc(j.title)}</h1><p>${esc(j.example)}</p></div>
     <button data-choices="1" class="control" aria-expanded="false" aria-controls="choices">${I('info')} Design choices</button>
   </div>
   <section id="choices" class="text-card" hidden><h3>Design choices for this example</h3><p>${esc(j.category)}</p>
     <p>${esc(j.abstract)}</p><ul>${j.assumptions.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>
     <h4>Participants</h4>${j.actors.map(a=>`<p><span class="pill">${esc(a.letter)}</span> <b>${esc(a.title)}</b> · ${esc(a.role)}</p>`).join('')}
     <details><summary>Use cases</summary><p>Connect specifications to actors, decisions and the work between them.</p>
       ${DATA.journeys.map((item,index)=>`<p><span class="pill">${String(index+1).padStart(2,'0')}</span> <b>${esc(item.shortTitle)}</b> ${esc(item.selectorDescription)}</p>`).join('')}
     </details>
   </section>
   <div class="columns">
     <section class="diagram" id="journey-map" aria-labelledby="journey-map-title">
       <h3 id="journey-map-title" tabindex="-1">${esc(j.mapTitle)}</h3><small>Select an interaction or a control spanning the journey.</small>
       ${journeyDiagram()}<p class="caption">${esc(j.mapCaption)}</p>
     </section>
     <aside class="step" id="journey-detail" tabindex="-1" aria-label="Selected journey section">${journeyDetail()}</aside>
   </div>${refs}</section>`;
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
 const inside=$('journey-detail').contains?.(document.activeElement);
 $('journey-detail').innerHTML=journeyDetail();
 highlightActors();
 const detail=$('journey-detail');
 if(failure||inside||window.matchMedia('(max-width:820px)').matches)detail.focus({preventScroll:true});
 if(failure||window.matchMedia('(max-width:820px)').matches)detail.scrollIntoView({block:'start'});
}
function moveJourney(direction){const order=journeyOrder(),index=order.indexOf(journeyStep)+direction;if(index>=0&&index<order.length)selectJourneyStep(order[index])}
