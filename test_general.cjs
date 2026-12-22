const fs=require('fs'),assert=require('assert');
const html=require('./test_build.cjs');
const {data,boot}=require('./site-test.cjs')(html);
(async()=>{
 const untouchedConference=JSON.stringify({done:{p01:true},notes:{p01:'conference only'},matrix:{0:true}});
 const storage=new Map([['iam-comeback-v1',untouchedConference]]);
 let a=boot(storage);
 const lookup=boot();
 for(const [id,terms] of Object.entries({
  p30:['id jag','id-jag','idjag','xaa','cross app access','identity assertion jwt authorization grant'],
  p37:['spiffe oauth','oauth spiffe client authentication','jwt-svid','x509-svid','wit-svid'],
  p35:['mcp ema','enterprise managed authorization']
 })){
  for(const term of terms){
   lookup.run('query='+JSON.stringify(term)+';render()');
   assert(lookup.element('content').innerHTML.includes('id="session-'+id+'"'),term);
  }
 }
 lookup.element('search').value='deferred token';
 lookup.run("query='deferred token';render()");
 assert(lookup.element('content').innerHTML.includes('data-find-frontier'));
 lookup.click({findFrontier:'1'});
 assert(lookup.element('content').innerHTML.includes('f-new-dtr'));
 lookup.click({view:'roadmap'});
 assert.equal(lookup.run('query'),'deferred token');
 const entries=[...data.p0,...data.overlays,...data.depth];
 assert.equal(new Set(entries.map(i=>i.id)).size,65);
 for(const i of entries){
  const e=data.topicEnhancements[i.id];
  for(const id of e.relatedTopics||[])assert(entries.some(r=>r.id===id),id);
  for(const ref of [e.journey,...(e.additionalJourneys||[])].filter(Boolean))
   assert(data.journeys.find(j=>j.id===ref.id)?.stages.some(step=>step.id===ref.step),i.id);
 }

 assert.equal(a.run('mode'),'critical');assert.equal(a.run('topic'),'all');
 assert.equal(a.run('all.filter(permitted).length'),38);
 assert(!a.element('content').innerHTML.includes('IIW Crash Course'));
 a.click({topic:'wallets'});const n=a.run('all.filter(permitted).length');assert(n>0&&n<38);
 a.click({open:'p05'});assert(!a.element('details-p05').hidden);
 assert(a.element('content').innerHTML.includes('brief-ci2'));
 a.click({complete:'p05'});assert.equal(a.run('state.done.p05'),true);
 a.listeners.input({target:{dataset:{note:'p05'},value:'same note across views'}});
 a.click({topic:'all'});assert.equal(a.run('state.notes.p05'),'same note across views');
 a.click({mode:'integrated'});assert.equal(a.run('all.filter(permitted).length'),55);
 a.click({mode:'full'});assert.equal(a.run('all.filter(permitted).length'),65);
 a.click({view:'frontier'});assert(a.element('content').innerHTML.includes('34 of 34 topics'));
 assert(!a.element('content').innerHTML.includes('Event relevance'));
 assert.equal(a.run('tracked.some(i=>i.id.startsWith("f-"))'),false);
 a.click({frontierCategory:'Wallets & privacy'});assert(a.element('content').innerHTML.includes('8 of 34 topics'));
 a.click({frontierReset:'1'});assert(a.element('content').innerHTML.includes('34 of 34 topics'));
 assert(!a.element('content').innerHTML.includes('id="frontier-category"'));assert(!a.element('content').innerHTML.includes('Start with six'));
 a.click({briefJump:'ca5'});assert.equal(a.run('view'),'roadmap');assert(a.run("opened.has('p28')&&opened.has('ca5')"));
 assert(a.element('content').innerHTML.includes('never sees the original')||a.element('content').innerHTML.includes('original user'));
 a.click({mode:'full'});a.click({view:'resources'});assert.equal(a.run('allowedResources().length'),166);
 assert.equal((a.element('content').innerHTML.match(/★ KEY READING/g)||[]).length,Object.values(data.resources).filter(r=>r.must).length);
 a.click({mode:'critical'});a.click({view:'roadmap'});
 a.run("query='predicate nonexistxyz';render()");assert(a.element('content').innerHTML.includes('No matching topics'));
 assert(a.element('library-guide').hidden);
 a.run("query='';render()");
 assert(!a.element('library-guide').hidden);
 assert(/<details[^>]*id="library-guide"[^>]*\bopen\b/.test(html),'Guide starts expanded');
 for(const v of ['resources','changelog','frontier','usecases']){
  a.click({view:v});assert(a.element('content').innerHTML.length>100,v);
  assert(a.element('library-guide').hidden,v);
 }
 a.click({view:'frontier'});assert(a.element('content').innerHTML.includes('Frontier'));
 a.run("applyTheme('dark')");assert.equal(a.run('document.documentElement.dataset.theme'),'dark');
 a.run("applyTheme('light')");assert.equal(a.run('document.documentElement.dataset.theme'),'light');

 // The cleanup removes process metadata, while technical notes remain.
 for(const v of ['roadmap','resources','frontier','usecases']){
  a.run("query='';topic='all';mode='full';hideDone=false;");a.click({view:v});
  const text=a.element('content').innerHTML.replace(/<[^>]+>/g,' ');
  assert(!/\bIIW\b|\bAIW\b|Historical source|original estimate|failed retrieval|No browser-control|source resource priority/.test(text),v);
 }
 assert(!/<button[^>]*data-view="(?:review|coverage|guide|synthesis)"/.test(html.split('<nav class="nav"')[1].split('</nav>')[0]));
 assert(!html.includes('data-frontier-focus'));
 // The index opens with all priorities and restores the previous Topics filters.
 const nav=html.split('<nav class="nav"')[1].split('</nav>')[0];
 assert(!nav.includes('data-view="resources"'));
 assert(!nav.includes('data-view="changelog"'));
 const footer=html.split('<footer>')[1].split('</footer>')[0];
 assert(/Download standalone HTML.*aria-hidden="true">\|.*data-resource-index="1">All resources/.test(footer));
 assert(/All resources.*data-view="changelog">Changelog/.test(footer));
 const index=boot();
 index.click({view:'changelog'});
 assert(index.element('content').innerHTML.includes('Changelog moves to the footer'));
 assert(index.element('changelog-tools').hidden);
 assert(index.element('content').innerHTML.includes('Back to topics'));
 index.click({view:'roadmap'});
 assert(!index.element('changelog-tools').hidden);
 index.click({topic:'wallets'});
 index.click({resourceIndex:'1'});
 assert.equal(index.run('allowedResources().length'),Object.keys(data.resources).length);
 assert(index.element('resource-index-tools').hidden);
 assert(index.element('content').innerHTML.includes('Back to topics'));
 index.element('search').value='oauth';
 index.element('search').inputListener({target:index.element('search')});
 assert(index.run('allowedResources().length')<Object.keys(data.resources).length);
 index.click({view:'roadmap'});
 assert.equal(index.run('mode'),'critical');
 assert.equal(index.run('topic'),'wallets');
 assert.equal(index.element('search').value,'');
 assert(!index.element('resource-index-tools').hidden);
 index.click({view:'usecases'});
 assert(!index.element('resource-index-tools').hidden);
 index.click({resourceIndex:'1'});
 assert.equal(index.run('allowedResources().length'),Object.keys(data.resources).length);
 // Completion counts active topics only, while exports and imports retain legacy records.
 a.run("view='roadmap';query='';topic='all';mode='critical';state.done={};state.done.p01=true;state.done.s1=true;render()");
 assert.equal(a.element('p0-progress').textContent,'1 of 38 P0 topics complete');
 assert(a.run('phaseMap()').includes('1 / 10 topics reviewed'));
 for(const [m,n] of [['critical',38],['integrated',55],['full',65]]){a.run("mode="+JSON.stringify(m)+";topic='all';query=''");assert.equal(a.run('DATA.phases.reduce((n,p)=>n+phaseRows(p.id).length,0)'),n)}
 // Every brief renders in a reachable topic, with its readings and note ID intact.
 const args=/data-original="([^"]+)"/g;
 const visible=a.element('content').innerHTML;
 const visibleIds=new Set([...data.p0,...data.overlays,...data.depth].map(i=>i.id));
 assert(!/id="session-s[1-8]"|Check your understanding|Your output|Explain-it checkpoint|MODEL & PRACTICE|data-matrix=/.test(visible));
 for(const b of data.integratedBriefs){
  const host=data.learningView.briefs[b.id]?.host||b.host;
  const topicHTML=a.run('session(itemMap.get('+JSON.stringify(host)+'))');
  assert(topicHTML.includes('id="brief-'+b.id+'"'));
  assert(topicHTML.includes('data-note="'+b.id+'"'));
  for(const r of b.reading)assert(topicHTML.includes(data.resources[r.resource].url));
  assert([...topicHTML.matchAll(args)].every(m=>visibleIds.has(m[1])));
 }
 a.run("query='reserve budget';topic='all';mode='critical';render()");
 assert(a.element('content').innerHTML.includes('id="session-p28"'));
 assert(!a.element('content').innerHTML.includes('id="session-s7"'));
 a.run("mode='critical';topic='wallets';query=''");a.click({phase:'2'});assert.equal(a.run('topic'),'wallets');
 a.run("topic='all';query='';mode='full';view='roadmap';render()");assert(a.element('content').innerHTML.includes('>Background notes</h4>'));assert(!a.element('content').innerHTML.includes('>Study notes</h4>'));
 assert(a.element('content').innerHTML.includes('delegates authority / intent'));
 assert(a.element('content').innerHTML.includes('Historical · replaced individual Delegate SD-JWT -00'));

 const credentialJourney=data.journeys.find(j=>j.id==='credential-onboarding');
 // Journey interactions share the curriculum; they never create a second progress model.
 const stateBeforeJourney=a.run('JSON.stringify(state)');
 a.run("mode='full';topic='wallets';query='existing search'");a.click({view:'usecases'});
 assert(a.element('content').innerHTML.includes('Credential-backed onboarding'));
 assert(a.element('content').innerHTML.includes('data-journey-step="issue"'));
 assert(a.element('view-filters').hidden&&a.element('topic-control').hidden);
 for(const section of credentialJourney.stages){a.click({journeyStep:section.id});assert.equal(a.run('journeyStep'),section.id);assert(a.element('journey-detail').innerHTML.includes(section.title));assert(a.element('journey-detail').innerHTML.includes(section.boundary));}
 assert.equal(a.run('JSON.stringify(state)'),stateBeforeJourney);
 assert.equal(a.run('topic'),'wallets');assert.equal(a.run('query'),'existing search');
 a.click({journeyStep:'trust'});a.click({journeyPrevious:'1'});assert.equal(a.run('journeyStep'),'trust');
 a.click({journeyNext:'1'});assert.equal(a.run('journeyStep'),'issue');
 for(const failure of credentialJourney.failures){a.click({journeyFailure:failure.id});assert.equal(a.run('journeyStep'),failure.stage);assert(a.element('journey-detail').innerHTML.includes(failure.outcome));}
 a.click({journeyStep:'request'});assert.equal(a.run('journeyFailure'),'');
 // The interactions are native buttons with keyboard activation.
 assert(/<button [^>]*data-journey-step="present"/.test(a.element('content').innerHTML));
 a.click({journeyStep:'present'});assert.equal(a.run('journeyStep'),'present');
 a.click({original:'o2'});assert.equal(a.run('view'),'roadmap');assert.equal(a.run('mode'),'integrated');assert(a.run("opened.has('o2')"));
 a.click({view:'usecases'});a.click({original:'s4'});assert.equal(a.run('view'),'usecases');
 assert.equal(a.run("tracked.some(i=>i.id==='credential-onboarding')"),false);

 // Every journey selects its own six sections and failure cases without altering progress.
 const journeyState=a.run('JSON.stringify(state)'),resourceTotal=a.run('learningResources.length');
 a.click({view:'usecases'});
 for(const j of data.journeys){
  a.click({journey:j.id});assert.equal(a.run('currentJourney().id'),j.id);
  assert(a.element('content').innerHTML.includes(j.title));
  assert.equal((a.element('content').innerHTML.match(/data-journey="/g)||[]).length,11);
  for(const s of j.stages){
   a.click({journeyStep:s.id});assert.equal(a.run('journeyStep'),s.id);
   assert(a.element('journey-detail').innerHTML.includes(s.title));
   const detail=a.element('journey-detail').innerHTML;
   assert(detail.includes(a.run('esc(journeyStage().boundary)')));
   const links=[...detail.matchAll(args)].map(m=>m[1]);
   assert(links.length>0&&links.every(id=>visibleIds.has(id)));
   assert(!detail.includes('Explain it:'));
  }
  for(const f of j.failures){
   a.click({journeyFailure:f.id});assert.equal(a.run('journeyStep'),f.stage);
   assert.equal(a.run('journeyFailure'),f.id);
   assert(a.element('journey-detail').innerHTML.includes(a.run('esc(currentJourney().failures.find(f=>f.id===journeyFailure).outcome)')));
  }
  a.click({journeyStep:j.stages[0].id});a.click({journeyPrevious:'1'});assert.equal(a.run('journeyStep'),j.stages[0].id);
  a.click({journeyNext:'1'});assert.equal(a.run('journeyStep'),j.stages[1].id);
  a.click({journeyStep:j.stages.at(-1).id});a.click({journeyNext:'1'});assert.equal(a.run('journeyStep'),j.stages.at(-1).id);
  a.click({journeyStep:j.defaultStep});assert.equal(a.run('journeyFailure'),'');
  assert(!/Draw your version|Open existing exercise|Explain it:/.test(a.element('content').innerHTML));
  assert.equal(a.run('currentJourney().id'),j.id);
 }
 a.click({journey:'credential-onboarding'});a.click({journeyFailure:'replay'});
 a.click({journey:'secure-session'});a.click({journeyStep:data.journeys[0].defaultStep});
 a.click({journey:'credential-onboarding'});assert.equal(a.run('journeyStep'),'present');assert.equal(a.run('journeyFailure'),'replay');
 a.click({journey:'not-a-journey'});assert.equal(a.run('journeyId'),'credential-onboarding');
 a.click({journeyStep:'not-a-stage'});assert.equal(a.run('journeyStep'),'present');
 assert.equal(a.run('JSON.stringify(state)'),journeyState);assert.equal(a.run('learningResources.length'),resourceTotal);
 assert(!/@keyframes|animation\s*:|<animate\b|stroke-dashoffset/.test(fs.readFileSync('use-cases.css','utf8')+fs.readFileSync('use-cases-ui.js','utf8')));
 console.log('Journeys PASS: 11 selectors; 54 sections; 44 failure cases; per-journey selection retained; keyboard activation; curriculum links; no progress changes or animated connectors.');

 // One topic's additional treatment retains every original reading, note and worked example.
 const p06=data.p0.find(i=>i.id==='p06'),sample=data.topicEnhancements.p06;
 const sampleHTML=a.run("session(itemMap.get('p06'))");
 const readingAt=sampleHTML.indexOf('<h4>Specifications</h4>');
 const modelAt=sampleHTML.indexOf('id="sample-p06-title">Overview</h3>');
 assert(modelAt>=0&&modelAt<readingAt&&sampleHTML.indexOf(sample.modelBrief.workedTitle)<readingAt);
 for(const id of p06.resources){assert(sampleHTML.includes(data.resources[id].url));assert(sampleHTML.includes(data.resources[id].focus));}
 assert(!p06.questions&&!p06.output&&sampleHTML.includes('Background notes'));
 assert.equal((sampleHTML.match(/data-sample-journey="p06"/g)||[]).length,1);
 assert(sampleHTML.includes('Related use case')&&sampleHTML.includes('Opens at Present and verify'));
 const profile=data.resources.sdjwtvc;
 assert(profile.verification.status.includes('Draft -28'));
 for(const guide of profile.guidance){
  assert(sampleHTML.includes(guide.takeaway));
  for(const link of guide.links)assert(sampleHTML.includes(link.url));
 }
 assert.equal((sampleHTML.match(/data-note="p06"/g)||[]).length,1);
 assert(!sampleHTML.includes('Practice · optional'));
 for(const panel of ['example','changes'])assert(sampleHTML.indexOf('id="sample-p06-'+panel+'"')>readingAt);
 assert(!a.run("session(itemMap.get('p05'))").includes('sample-p06-title'));
 assert(!/@keyframes|animation\s*:|<animate\b/.test(fs.readFileSync('topic-enhancements.css','utf8')));

 // Verify the displayed encoding/digest independently of the Python content generator.
 const crypto=require('node:crypto'),x=sample.example;
 assert.equal(Buffer.from(x.disclosureJson).toString('base64url'),x.encodedDisclosure);
 assert.deepEqual(JSON.parse(Buffer.from(x.encodedDisclosure,'base64url')),x.disclosure);
 const digest=s=>crypto.createHash('sha256').update(s,'ascii').digest('base64url');
 assert.equal(digest(x.encodedDisclosure),x.digest);
 assert.notEqual(digest(x.disclosureJson),x.digest,'Hashing decoded JSON must not match');
 assert.notEqual(digest(Buffer.from(x.disclosureJson.replace('true','false')).toString('base64url')),x.digest);

 // Connections restore scope, raw search, expansions, focus and scroll without rolling back notes.
 a.run("view='roadmap';mode='integrated';topic='wallets';query='sd-jwt';hideDone=true;reading='TARGETED';opened.clear();opened.add('p06');opened.add('p05');samplePanels.add('sample-p06-example');render()");
 a.element('search').value='SD-JWT';
 a.listeners.input({target:{dataset:{note:'p06'},value:'My sample notes — keep these.'}});
 a.run("const testDetails=[{open:true,dataset:{samplePanel:'sample-p06-example'}},{open:false,dataset:{samplePanel:'sample-p06-changes'}},{open:true,dataset:{}},{open:false,dataset:{}}];document.querySelectorAll=selector=>selector==='#session-p06 details'?testDetails:[]");
 const savedState=a.run('JSON.stringify(state)'),savedOpened=a.run('JSON.stringify([...opened])');
 a.click({sampleJourney:'p06'});assert.equal(a.run('view'),'usecases');assert.equal(a.run('journeyId'),'credential-onboarding');assert.equal(a.run('journeyStep'),'present');
 assert(a.element('content').innerHTML.includes('Back to SD-JWT + SD-JWT VC'));
 a.click({journeyFailure:'replay'});a.run("testDetails.forEach(el=>el.open=false)");
 a.click({topicReturn:'1'});
 assert.equal(a.run('view'),'roadmap');assert.equal(a.run('mode'),'integrated');assert.equal(a.run('topic'),'wallets');assert.equal(a.run('query'),'sd-jwt');assert.equal(a.element('search').value,'SD-JWT');
 assert(a.run('hideDone'));assert.equal(a.run('reading'),'TARGETED');assert.equal(a.run('JSON.stringify([...opened])'),savedOpened);
 assert.equal(a.run('JSON.stringify(testDetails.map(el=>el.open))'),'[true,false,true,false]');
 assert(a.element('sample-p06-journey').focused);assert.equal(a.run('window.lastScroll.top'),321);
 assert.equal(a.run('JSON.stringify(state)'),savedState);assert.equal(a.run('topicReturn'),null);
 a.click({sampleTopic:'p06',sampleBrief:'ci2'});assert.equal(a.run('view'),'roadmap');assert(a.run("opened.has('ci2')"));
 a.listeners.input({target:{dataset:{note:'p06'},value:'Updated note during exploration'}});
 a.click({topicReturn:'1'});assert.equal(a.run('topic'),'wallets');assert.equal(a.run('query'),'sd-jwt');assert.equal(a.run('state.notes.p06'),'Updated note during exploration');
 assert.equal(a.run('JSON.stringify([...opened])'),savedOpened);assert(a.element('sample-related-p06-ci2').focused);
 const p04HTML=a.run("session(itemMap.get('p04'))");
 for(const id of data.p0.find(i=>i.id==='p04').resources){
  assert(p04HTML.includes(data.resources[id].url));
  for(const guide of data.topicEnhancements.p04.readings[id].guidance)for(const link of guide.links)assert(p04HTML.includes(link.url));
 }
 assert(!p04HTML.includes('first pass')&&p04HTML.includes('Background notes'));
 a.run("topic='authn';query='webauthn';opened.add('p04');document.querySelectorAll=selector=>selector==='#session-p04 details'?testDetails:[]");
 a.element('search').value='WebAuthn';
 a.click({sampleJourney:'p04'});assert.equal(a.run('journeyId'),'secure-session');assert.equal(a.run('journeyStep'),'authenticate');
 assert(a.element('content').innerHTML.includes('Back to NIST assurance + WebAuthn'));
 a.run("testDetails.forEach(el=>el.open=false)");a.click({topicReturn:'1'});
 assert.equal(a.run('topic'),'authn');assert(a.run("opened.has('p04')"));assert.equal(a.element('search').value,'WebAuthn');
 assert.equal(a.run('JSON.stringify(testDetails.map(el=>el.open))'),'[true,false,true,false]');
 assert(a.element('sample-p04-journey').focused);
 a.run('document.querySelectorAll=()=>[]');
 console.log('Topic sample PASS: worked example, preserved readings and study notes, independent disclosure/digest checks, journey/model return context and unchanged progress schema.');

 // The published HTML and standalone download contain only the public curriculum.
 for(const key of ['conferenceBaselineText','p0Source','p1Source','synthesis','matrix','migration'])assert(!Object.hasOwn(data,key));
 assert(!data.edition.conferenceUrl);
 assert(!/chatgpt\.site|appgprj_|libfile_|\bJanak\b|Download complete source snapshot/i.test(html));
 // An actual legacy import must retain every original field without completing a parent from a brief.
 const incoming={schema:1,done:{p01:true,o6:true,ci1:true,s7:true},notes:{p01:'imported original note',ci1:'imported brief note',s7:'archived exercise note'},matrix:{0:true}};
 await a.element('import-file').onchange({target:{files:[{text:async()=>JSON.stringify(incoming)}],value:'dummy'}});
 assert.equal(a.run('state.notes.ci1'),'imported brief note');assert.equal(a.run('state.done.ci1'),true);
 assert.equal(a.run('state.done.s7'),true);assert.equal(a.run('state.notes.s7'),'archived exercise note');
 assert.equal(storage.get('iam-comeback-v1'),untouchedConference);
 a=boot(storage);assert.equal(a.run('state.notes.p01'),'imported original note');assert.equal(a.run('state.done.o6'),true);
 const clean=a.run("normalize({done:{f_missions:true,'f-missions':true,unknown:true,p01:true},notes:{unknown:'x'},matrix:{999:true}})");assert(!clean.done['f-missions']&&!clean.done.unknown&&clean.done.p01);

 for(const item of [...data.p0,...data.overlays,...data.depth]){
  const reference=data.topicEnhancements[item.id];
  assert(reference,item.id);
  const result=a.run('session(itemMap.get('+JSON.stringify(item.id)+'))');
  assert(result.includes('>Overview</h3>')&&result.includes('>Background notes</h4>'),item.id);
  assert(result.includes('data-note="'+item.id+'"')&&result.includes('data-complete="'+item.id+'"'),item.id);
  for(const key of item.resources){
   assert(result.includes(data.resources[key].url),key);
   const guidance=reference.readings?.[key]?.guidance||data.resources[key].guidance||[];
   if(item.id!=='p06')assert(guidance.length,key);
   for(const g of guidance)for(const link of g.links)assert(result.includes(link.url),link.url);
  }
 }
 // A source refresh changes readings and Frontier, never completion IDs.
 assert.deepStrictEqual([data.p0.length,data.overlays.length,data.depth.length],[38,17,10]);
 const extra=['jwtassertions','nisttokens','scimcursor','scimdevices','pqmigration','pqml','haipconform','a2amcpsec'];
 assert.equal(extra.length,8);
 assert(extra.every(k=>data.resources[k]&&!data.resources[k].must));
 for(const topic of [...data.p0,...data.overlays,...data.depth]){
  assert(topic.resources.every(k=>data.resources[k]),topic.id);
 }
 for(const [topic,keys] of Object.entries({p01:['jwtassertions'],p26:['jwtassertions'],o5:['nisttokens'],o3:['scimcursor','scimdevices'],d3:['pqmigration','pqml'],p09:['haipconform'],p20:['a2amcpsec']})){
  assert(keys.every(k=>data.topicEnhancements[topic].readings[k].guidance.length));
 }
 assert(data.resources.delegate.url.endsWith('draft-ietf-oauth-delegate-sd-jwt/'));
 assert(data.resources.delegate.companions.some(c=>c.url.endsWith('draft-gco-oauth-delegate-sd-jwt/')));
 assert(data.resources.agentaudit.url.endsWith('draft-gilda-audit-agent-audit-record/'));
 assert(data.resources.agentaudit.companions.some(c=>c.url.endsWith('draft-gilda-wimse-agent-audit-record/')));
 for(const key of ['a2a','a2aspec','a2aconcepts']){
  assert(data.resources[key].url.includes('/v1.0.1/'));
  assert(data.topicEnhancements.p20.readings[key].guidance.every(g=>g.links.every(l=>l.url.includes('/v1.0.1/'))));
 }
 for(const k of ['f-workload-authority','f-mcp-inventory']){
  assert.equal(data.frontier.topics.find(t=>t.id===k)?.stage,'Individual draft');
  assert(!a.run('tracked.some(t=>t.id==='+JSON.stringify(k)+')'));
 }
 for(const j of data.journeys){
  assert(j.specifications.every(s=>data.resources[s.id]));
  for(const s of j.stages)assert(s.specs.every(id=>j.specifications.some(x=>x.id===id)));
 }
 // Foundations lead into the report example without changing legacy progress or the older use cases.
 assert(html.includes('id="resource-total">166</b><span>resources</span>'));
 assert(!html.includes('curriculum resources'));
 assert(a.run('phaseMap()').includes('Identity &amp; authorization foundations'));
 assert.equal(a.run("sequenceRows(1).findIndex(i=>i.id==='p29')+1"),a.run("sequenceRows(1).findIndex(i=>i.id==='p02')"));
 assert(!a.run("tracked.some(i=>i.id==='report-authorization')"));
 const foundation=a.run("session(itemMap.get('p29'))");
 assert(foundation.includes('Terms in a permission decision')&&foundation.includes('data-note="p29"'));
 assert(foundation.includes('data-original="o4"'));
 a.run("topic='authz';query='';mode='critical';view='roadmap';opened.add('p29');render()");
 a.click({sampleJourney:'p29',journeyIndex:'0'});
 assert.equal(a.run('journeyId'),'report-authorization');
 assert.equal(a.run('journeyStep'),'evaluate');
 assert(a.element('content').innerHTML.includes('Example AuthZEN request and response'));
 assert(a.element('content').innerHTML.includes('report.export'));
 assert(a.element('content').innerHTML.includes('&quot;decision&quot;: false'));
 a.click({journeyFailure:'removed-membership'});
 assert.equal(a.run('journeyStep'),'recheck');
 assert(a.element('journey-detail').innerHTML.includes('Stop the export.'));
 a.click({topicReturn:'1'});
 assert.equal(a.run('topic'),'authz');
 assert(a.run("opened.has('p29')"));
 a.click({sampleJourney:'p02',journeyIndex:'1'});
 assert.equal(a.run('journeyId'),'report-authorization');
 assert.equal(a.run('journeyStep'),'evaluate');
 a.click({topicReturn:'1'});
 a.click({sampleJourney:'p02',journeyIndex:'0'});
 assert.equal(a.run('journeyId'),'credential-onboarding');
 a.click({topicReturn:'1'});
 // Test the Atlas controls against the released build, including the state
 // an existing General Edition reader brings along on the same origin.
 const atlas=boot();
 const escaped=value=>atlas.run('esc('+JSON.stringify(value)+')');
 const segment=atlas.run('scopes()');
 assert(segment.includes('data-view="frontier" aria-pressed="false">Frontier</button>'));
 assert(nav.includes('data-view="frontier">Frontier<span data-icon="frontier"></span>'));
 atlas.click({view:'frontier'});
 for(const t of data.frontier.topics){
  const card=atlas.run('frontierCard(DATA.frontier.topics.find(t=>t.id==='+JSON.stringify(t.id)+'),1)');
  for(const question of t.questions)assert(card.includes(escaped(question)),t.id+' '+question);
  for(const source of t.sources)assert(card.includes('href="'+escaped(source.url)+'"'),source.url);
 }
 for(const columns of [1,2,3]){
  const heights=data.frontier.topics.map((_,n)=>260+n*7);
  const offsets=()=>Array.from(atlas.run('stackOffsets('+JSON.stringify(heights)+','+columns+',16)'));
  const start=offsets();
  for(let i=0;i<heights.length;i++){
   heights[i]+=300;
   const expanded=offsets();
   expanded.forEach((top,n)=>assert.equal(top-start[n],n>i&&(n-i)%columns===0?300:0));
   heights[i]-=300;
  }
 }
 atlas.click({mode:'full'});
 assert.equal(atlas.run('view'),'roadmap');
 assert.equal(atlas.run('mode'),'full');
 atlas.click({view:'usecases'});
 for(const journey of data.journeys){
  atlas.click({journey:journey.id});
  for(const step of journey.stages){
   atlas.click({journeyStep:step.id});
   for(const id of step.specs){
    const spec=journey.specifications.find(s=>s.id===id);
    const url=spec.url||data.resources[id].url;
    assert(atlas.element('journey-detail').innerHTML.includes('href="'+escaped(url)+'"'),journey.id+' '+step.id+' '+url);
   }
  }
 }
 const transfer=boot(new Map(storage));
 transfer.click({bookmark:'p01'});
 transfer.run("applyTheme('dark')");
 const reloaded=boot(transfer.storage);
 assert.equal(reloaded.run('document.documentElement.dataset.theme'),'dark');
 reloaded.click({view:'saved'});
 assert(reloaded.element('content').innerHTML.includes('id="session-p01"'));
 reloaded.element('export').onclick();
 const backup=JSON.parse(await reloaded.downloads.at(-1).blob.text());
 assert.equal(backup.schema,1);
 assert(backup.saved.p01&&backup.done.p01&&backup.matrix[0]);
 for(const id of ['p01','ci1','s7'])assert.equal(backup.notes[id],incoming.notes[id]);
 const other=boot();
 other.listeners.input({target:{dataset:{note:'p01'},value:'newer local text'}});
 await other.element('import-file').onchange({target:{files:[{text:async()=>JSON.stringify(backup)}]}});
 assert(other.element('toast').textContent.includes('Kept 1 local note'));
 const restored=boot(other.storage);
 assert(restored.run("bookmarks.has('p01') && state.done.p01 && state.matrix[0]"));
 assert.equal(restored.run('state.notes.p01'),'newer local text');
 assert.equal(restored.run('state.notes.ci1'),incoming.notes.ci1);
 assert.equal(restored.run('state.notes.s7'),incoming.notes.s7);
 restored.element('download-html').onclick();
 const standalone=await restored.downloads.at(-1).blob.text();
 assert(!standalone.includes('newer local text')&&!standalone.includes(incoming.notes.ci1));
 const offline=require('./site-test.cjs')(standalone);
 assert.deepStrictEqual(offline.data,data);
 assert(offline.boot().element('content').innerHTML.includes('id="session-p01"'));
 console.log('Atlas PASS: Frontier questions, sources and column positions, journey links, bookmarks, theme, progress transfer and standalone boot.');
 console.log('Application PASS: cleaned navigation and copy; scope-consistent phase counts; 38-topic P0; archived exercise records; 166 public resources; preserved study notes;  scripts; complete global P0; six topic views; shared progress/notes; integrated briefs; priority/resource scopes; separate Frontier; all views; legacy import/reload; themes; no embedded conference archive.');
})().catch(e=>{console.error(e);process.exit(1)});
