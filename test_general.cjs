const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('dist/index.html','utf8');
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
for(const script of scripts)if(!script[1].includes('application/json'))new vm.Script(script[2]);
const data=JSON.parse(scripts.find(s=>s[1].includes('application/json'))[2]);
function boot(storage=new Map()){
 const els=new Map(),listeners={},downloads=[],blobs=new Map();
 const element=id=>{if(!els.has(id))els.set(id,{id,style:{},dataset:{},classList:{toggle(){}},setAttribute(){},addEventListener(type,cb){this[type+'Listener']=cb},scrollIntoView(){},focus(){this.focused=true},getBoundingClientRect(){return {top:80}},hidden:false,value:'',textContent:'',innerHTML:''});return els.get(id)};
 element('curriculum').textContent=JSON.stringify(data);
 const document={createElement:()=>({click(){downloads.push({name:this.download,blob:blobs.get(this.href)})}}),documentElement:{dataset:{}},getElementById:element,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(type,cb)=>{listeners[type]=cb}};
 const ctx=vm.createContext({document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{matchMedia:()=>({matches:false}),print(){},scrollY:321,scrollTo(options){this.lastScroll=options;this.scrollY=options.top}},setTimeout:()=>1,clearTimeout(){},Blob,URL:{createObjectURL:blob=>{const url='blob:test-'+blobs.size;blobs.set(url,blob);return url},revokeObjectURL:url=>blobs.delete(url)},atob,Uint8Array});
 for(const script of scripts)if(!script[1].includes('application/json'))vm.runInContext(script[2],ctx);
 const run=code=>vm.runInContext(code,ctx),click=dataset=>listeners.click({target:{closest:()=>({...element('button'),dataset})}});
 return {run,click,element,listeners,storage,downloads};
}
(async()=>{
 const untouchedConference=JSON.stringify({done:{p01:true},notes:{p01:'conference only'},matrix:{0:true}});
 const storage=new Map([['iam-comeback-v1',untouchedConference]]);
 let a=boot(storage);
 assert.equal(a.run('mode'),'critical');assert.equal(a.run('topic'),'all');
 assert.equal(a.run('all.filter(permitted).length'),28);
 assert(!a.element('content').innerHTML.includes('IIW Crash Course'));
 a.click({topic:'wallets'});const n=a.run('all.filter(permitted).length');assert(n>0&&n<28);
 a.click({open:'p05'});assert(!a.element('details-p05').hidden);
 assert(a.element('content').innerHTML.includes('brief-ci2'));
 a.click({complete:'p05'});assert.equal(a.run('state.done.p05'),true);
 a.listeners.input({target:{dataset:{note:'p05'},value:'same note across views'}});
 a.click({topic:'all'});assert.equal(a.run('state.notes.p05'),'same note across views');
 a.click({mode:'integrated'});assert.equal(a.run('all.filter(permitted).length'),34);
 a.click({mode:'full'});assert.equal(a.run('all.filter(permitted).length'),38);
 a.click({view:'frontier'});assert(a.element('content').innerHTML.includes('22 of 22 topics'));
 assert(!a.element('content').innerHTML.includes('Event relevance'));
 assert.equal(a.run('tracked.some(i=>i.id.startsWith("f-"))'),false);
 a.click({frontierCategory:'Wallets & privacy'});assert(a.element('content').innerHTML.includes('6 of 22 topics'));
 a.click({frontierReset:'1'});assert(a.element('content').innerHTML.includes('22 of 22 topics'));
 assert(!a.element('content').innerHTML.includes('id="frontier-category"'));assert(!a.element('content').innerHTML.includes('Start with six'));
 a.click({briefJump:'ca5'});assert.equal(a.run('view'),'roadmap');assert(a.run("opened.has('p28')&&opened.has('ca5')"));
 assert(a.element('content').innerHTML.includes('never sees the original')||a.element('content').innerHTML.includes('original user'));
 a.click({mode:'full'});a.click({view:'resources'});assert.equal(a.run('allowedResources().length'),99);
 assert.equal((a.element('content').innerHTML.match(/★ KEY READING/g)||[]).length,Object.values(data.resources).filter(r=>r.must).length);
 a.click({mode:'critical'});a.click({view:'roadmap'});
 a.run("query='predicate nonexistxyz';render()");assert(a.element('content').innerHTML.includes('No matching learning items'));
 a.run("query='';render()");
 for(const v of ['resources','changelog','frontier','usecases']){a.click({view:v});assert(a.element('content').innerHTML.length>100,v)}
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
 // Completion counts active topics only, while exports and imports retain legacy records.
 a.run("view='roadmap';query='';topic='all';mode='critical';state.done={};state.done.p01=true;state.done.s1=true;render()");
 assert.equal(a.element('p0-progress').textContent,'1 of 28 P0 topics complete');
 assert(a.run('phaseMap()').includes('1 / 4 items complete'));
 for(const [m,n] of [['critical',28],['integrated',34],['full',38]]){a.run("mode="+JSON.stringify(m)+";topic='all';query=''");assert.equal(a.run('DATA.phases.reduce((n,p)=>n+phaseRows(p.id).length,0)'),n)}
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
 a.run("topic='all';query='';mode='full';view='roadmap';render()");assert(a.element('content').innerHTML.includes('Study notes'));
 assert(a.element('content').innerHTML.includes('delegates authority / intent'));
 assert(a.element('content').innerHTML.includes('Expired &amp; archived individual Internet-Draft -00'));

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
 a.listeners.keydown({key:'Enter',preventDefault(){},target:{closest:()=>({tagName:'g',dataset:{journeyStep:'present'}})}});assert.equal(a.run('journeyStep'),'present');
 a.click({original:'o2'});assert.equal(a.run('view'),'roadmap');assert.equal(a.run('mode'),'integrated');assert(a.run("opened.has('o2')"));
 a.click({view:'usecases'});a.click({original:'s4'});assert.equal(a.run('view'),'usecases');
 assert.equal(a.run("tracked.some(i=>i.id==='credential-onboarding')"),false);

 // Every journey selects its own six sections and failure cases without altering progress.
 const journeyState=a.run('JSON.stringify(state)'),resourceTotal=a.run('learningResources.length');
 a.click({view:'usecases'});
 for(const j of data.journeys){
  a.click({journey:j.id});assert.equal(a.run('currentJourney().id'),j.id);
  assert(a.element('content').innerHTML.includes(j.title));
  assert.equal((a.element('content').innerHTML.match(/data-journey="/g)||[]).length,4);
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
 console.log('Journeys PASS: all four selectors; 24 sections; 16 failure cases; per-journey selection retained; keyboard activation; curriculum links; no progress changes or animated connectors.');

 // One topic's additional treatment retains every original reading, note and worked example.
 const p06=data.p0.find(i=>i.id==='p06'),sample=data.topicEnhancements.p06;
 const sampleHTML=a.run("session(itemMap.get('p06'))");
 assert(sampleHTML.indexOf(sample.title)<sampleHTML.indexOf('Read with purpose'));
 for(const id of p06.resources){assert(sampleHTML.includes(data.resources[id].url));assert(sampleHTML.includes(data.resources[id].focus));}
 assert(!p06.questions&&!p06.output&&sampleHTML.includes('Study notes'));
 assert.equal((sampleHTML.match(/data-note="p06"/g)||[]).length,1);
 assert(!sampleHTML.includes('Practice · optional'));
 for(const panel of ['example','scenario','changes'])assert(sampleHTML.includes('id="sample-p06-'+panel+'"'));
 assert(!a.run("session(itemMap.get('p05'))").includes('topic-sample'));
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
 a.run("view='roadmap';mode='integrated';topic='wallets';query='sd-jwt';hideDone=true;reading='TARGETED';opened.clear();opened.add('p06');opened.add('p05');samplePanels.add('sample-p06-example');samplePanels.add('sample-p06-scenario');render()");
 a.element('search').value='SD-JWT';
 a.listeners.input({target:{dataset:{note:'p06'},value:'My sample notes — keep these.'}});
 a.run("const testDetails=[{open:true,dataset:{samplePanel:'sample-p06-example'}},{open:true,dataset:{samplePanel:'sample-p06-scenario'}},{open:false,dataset:{samplePanel:'sample-p06-changes'}},{open:true,dataset:{}},{open:false,dataset:{}}];document.querySelectorAll=selector=>selector==='#session-p06 details'?testDetails:[]");
 const savedState=a.run('JSON.stringify(state)'),savedOpened=a.run('JSON.stringify([...opened])');
 a.click({sampleJourney:'p06'});assert.equal(a.run('view'),'usecases');assert.equal(a.run('journeyId'),'credential-onboarding');assert.equal(a.run('journeyStep'),'present');
 assert(a.element('content').innerHTML.includes('Back to SD-JWT + SD-JWT VC'));
 a.click({journeyFailure:'replay'});a.run("testDetails.forEach(el=>el.open=false)");
 a.click({topicReturn:'1'});
 assert.equal(a.run('view'),'roadmap');assert.equal(a.run('mode'),'integrated');assert.equal(a.run('topic'),'wallets');assert.equal(a.run('query'),'sd-jwt');assert.equal(a.element('search').value,'SD-JWT');
 assert(a.run('hideDone'));assert.equal(a.run('reading'),'TARGETED');assert.equal(a.run('JSON.stringify([...opened])'),savedOpened);
 assert.equal(a.run('JSON.stringify(testDetails.map(el=>el.open))'),'[true,true,false,true,false]');
 assert(a.element('sample-p06-journey').focused);assert.equal(a.run('window.lastScroll.top'),321);
 assert.equal(a.run('JSON.stringify(state)'),savedState);assert.equal(a.run('topicReturn'),null);
 a.click({sampleBrief:'ci2'});assert.equal(a.run('view'),'roadmap');assert(a.run("opened.has('ci2')"));
 a.listeners.input({target:{dataset:{note:'p06'},value:'Updated note during exploration'}});
 a.click({topicReturn:'1'});assert.equal(a.run('topic'),'wallets');assert.equal(a.run('query'),'sd-jwt');assert.equal(a.run('state.notes.p06'),'Updated note during exploration');
 assert.equal(a.run('JSON.stringify([...opened])'),savedOpened);assert(a.element('sample-related-ci2').focused);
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

 console.log('Application PASS: cleaned navigation and copy; scope-consistent phase counts; 28-topic P0; archived exercise records; 99 public resources; preserved study notes;  scripts; complete global P0; six topic views; shared progress/notes; integrated briefs; priority/resource scopes; separate Frontier; all views; legacy import/reload; themes; no embedded conference archive.');
})().catch(e=>{console.error(e);process.exit(1)});
