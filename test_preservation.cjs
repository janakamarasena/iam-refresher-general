// Run from the repo root. Only the two trusted builds run inside the Node VM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const loadPage = require('./site-test.cjs');
const revision = 'f0fcfffd7322ab6f9f22d1567b8a9c01aec924b3';
const baseline = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') :
  execFileSync('git', ['show', revision + ':dist/index.html'], {encoding:'utf8'});
assert.equal(createHash('sha256').update(baseline).digest('hex'),
  '51454d3dc0914efe6037139043d050cb7e6ea9522c22b1a30e213c4d1ebfe161',
  'Expected the original General Edition build at ' + revision);
const before = loadPage(baseline);
const after = loadPage(fs.readFileSync('dist/index.html','utf8'));

// Edition date/version and additional release notes are the only data exceptions.
const {edition, changelog, ...original} = before.data;
const {edition:current, changelog:log, ...candidate} = after.data;
assert.deepEqual(Object.keys(candidate).sort(), Object.keys(original).sort());
for (const key of Object.keys(original)) assert.deepEqual(candidate[key],original[key],key);
assert.deepEqual({...current,version:edition.version,updated:edition.updated},edition);
assert.deepEqual(log.slice(-changelog.length),changelog);
assert.deepEqual(after.data,JSON.parse(fs.readFileSync('curriculum.json','utf8')));

// Compare actual renderer output, including collapsed bodies. A URL used by a
// different resource or a repeated phrase elsewhere cannot satisfy a missing one.
const clean = s => s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function inventory(html) {
  // Atlas uses native buttons instead of SVG controls. Restore the original
  // diagram's text representation, including the title and interaction number.
  html=html.replace(/<button class="exchange"[^>]* title="([^"]+)"[^>]*>/g,'<button><title>$1</title>')
    .replace(/<b><span>([1-9])<\/span>([^<]+)<\/b>/g,'<b>$1 · $2</b>');
  const result = new Map();
  function record(k) { result.set(k,1+(result.get(k)||0)); }
  for (const part of html.split(/<[^>]+>/)) {
    const t=clean(part);
    if (t && !/^[↗✓→←›◇↻↳]$/.test(t)) record('text '+t);
  }
  for (const [,url,label] of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g))
    record('link '+url+' '+clean(label));
  for (const [attr] of html.matchAll(/data-(?:note|original|sample-brief|sample-journey|journey-index|journey-failure|brief-jump|complete|open)="[^"]+"/g))
    record(attr);
  return result;
}

function capture(page) {
  const {run,element,click}=page.boot();
  const out = new Map();
  const put=(id,html)=>{
    assert(html && !out.has(id),id);
    out.set(id,inventory(html));
  };
  const rendered=()=>element('content').innerHTML;
  const articles=()=>rendered().match(/<article\b[\s\S]*?<\/article>/g)||[];
  run("mode='full';for (const item of all) opened.add(item.id);render()");
  for (const row of articles()) {
    const id=row.match(/id="session-([^"]+)"/)?.[1];
    if (id) {
      assert(row.includes('aria-expanded="true"') && row.includes('data-note="'+id+'"'),id);
      put('topic '+id,row);
    } else put('shelf '+clean(row.match(/<h3>(.*?)<\/h3>/)[1]),row);
  }
  for(const ph of page.data.phases) {
    assert(rendered().includes(run('esc(phaseTitle(DATA.phases['+(ph.id-1)+']))')));
    assert(rendered().includes(run('esc(DATA.phases['+(ph.id-1)+'].subtitle)')));
  }
  click({resourceIndex:'1'});
  const keys=run('allowedResources().map(r=>r.id)');
  assert.equal(articles().length,keys.length);
  articles().forEach((card,i)=>put('resource '+keys[i],card));
  put('Reading approach glossary',rendered().replace(/<article\b[\s\S]*?<\/article>/g,''));
  click({view:'frontier'});
  for(const card of articles()) put('frontier '+card.match(/id="([^"]+)"/)[1],card);
  put('Frontier evidence and venues',element('topic-control').innerHTML+rendered().replace(/<article\b[\s\S]*?<\/article>/g,''));
  click({view:'changelog'});
  articles().forEach((item,i)=>put('release '+page.data.changelog[i].version,item));
  click({view:'usecases'});
  for(const j of page.data.journeys){
    click({journey:j.id});
    // Exclude the step panel here. Compare every one separately below.
    // The full failure list moved from below the map into the Failures tab.
    const failures=/<section class="journey-failures">[\s\S]*?<\/section>/;
    const body=rendered();
    assert(body.match(failures),j.id);
    put('journey '+j.id,body.match(failures)[0]+body.replace(failures,'').replace(/<aside\b[\s\S]*?<\/aside>/g,''));
    for(const stage of j.stages){
      click({journeyStep:stage.id});
      put(j.id+' step '+stage.id,element('journey-detail').innerHTML);
    }
    for(const f of j.failures){
      click({journeyFailure:f.id});
      put(j.id+' failure '+f.id,element('journey-detail').innerHTML);
    }
  }
  return out;
}
const expected=capture(before), actual=capture(after);
// Preserve the original reading sequence as well as each topic's body.
const order=sections=>[...sections.keys()].filter(k=>k.startsWith('topic '));
assert.deepEqual(order(actual),order(expected));
let checked=0,links=0;
const missing=[];
for (const [scope,items] of expected) {
  assert(actual.has(scope),scope);
  for (const [key,count] of items) {
    checked+=count;
    if(key.startsWith('link ')) links+=count;
    if((actual.get(scope).get(key)||0)<count) missing.push([scope,key]);
  }
}
if(missing.length) {
  console.error('Missing',missing.length,missing.slice(0,24));
  process.exitCode=1;
} else {
  console.log('Preserved %d sections, %d rendered values including %d link occurrences.',expected.size,checked,links);
}
