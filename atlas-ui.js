// Presentation, shortcuts and optional bookmarks. Progress retains the General Edition schema.
const bookmarkKey = 'iam-refresher-saved-v1';
const bookmarks = new Set();
function addBookmarks(saved) {
  for (const item of all) if (saved?.[item.id] === true) bookmarks.add(item.id);
}
try {
  addBookmarks(JSON.parse(localStorage.getItem(bookmarkKey)));
} catch { storageOK = false; }

function savedTopics() {
  return Object.fromEntries([...bookmarks].map(id => [id,true]));
}
function saveBookmarks() {
  try { localStorage.setItem(bookmarkKey, JSON.stringify(savedTopics())); }
  catch { storageOK=false; toast('Storage is unavailable. Export progress to keep your bookmarks.'); }
}
function toggleBookmark(id, button) {
  if (bookmarks.has(id)) bookmarks.delete(id);
  else bookmarks.add(id);
  saveBookmarks();
  if (view === 'saved') return render();
  button.setAttribute('aria-pressed', bookmarks.has(id));
  button.setAttribute('aria-label', bookmarkLabel(itemMap.get(id)));
}
function bookmarkLabel(item) {
  return (bookmarks.has(item.id) ? 'Unsave ' : 'Save ') + item.title;
}
function savedView() {
  const saved=all.filter(i=>bookmarks.has(i.id));
  const notes=tracked.filter(i=>state.notes[i.id] && (itemMap.has(i.id)||blockMap.has(i.id)));
  return `<section class="secondary"><h1>Saved topics <sup>${saved.length}</sup></h1>
    <p>Bookmarks and notes are stored in this browser.</p>
    ${saved.length ? saved.map(session).join('') : '<div class="empty">Use the bookmark next to a topic to save it here.</div>'}
    ${notes.length ? '<h2>Your notes</h2>' : ''}
    ${notes.map(i=>`<button class="related" data-${blockMap.has(i.id)?'brief-jump':'original'}="${esc(i.id)}">${I('reader')}<span>${esc(i.title)}<small>${esc(state.notes[i.id].slice(0,150))}</small></span></button>`).join('')}
    <button class="link" data-view="roadmap">Back to topics</button></section>`;
}

function scopes() {
  const choices = [['critical','P0'],['integrated','P0 + P1'],['full','P0 + P1 + P2']];
  return `<div class="seg" role="group" aria-label="Topic priorities and Frontier">
    ${choices.map(([value,label])=>`<button data-mode="${value}" aria-pressed="${view!=='frontier' && mode===value}">${label}</button>`).join('')}
    <button data-view="frontier" aria-pressed="${view==='frontier'}">Frontier</button></div>`;
}

function areas(front) {
  const categories=['Authentication','Trust & governance','Wallets & privacy','Authorization','Agents','Enterprise & workloads'];
  const selected=front?frontierCategory:topic;
  const attr=front?'data-frontier-category':'data-topic';
  return `<div class="areaTop flex"><h2>Browse by area</h2>
    <button class="all" ${attr}="all" aria-pressed="${selected==='all'}">${selected==='all'?I('check',15):''} All areas</button></div>
    <div class="areas" role="group" aria-label="Filter by area">${DATA.topics.map((t,n)=>{
      const value=front?categories[n]:t.id;
      const label=front?value:t.title;
      const count=front?DATA.frontier.topics.filter(t=>t.category===value).length:0;
      return `<button class="tile t${n}" ${attr}="${esc(value)}" title="${esc(front?label:t.description)}" aria-pressed="${selected===value}">
        ${I(t.id,28)}<span>${esc(label)}</span>${front?`<small>${count} topic${count===1?'':'s'} ↗</small>`:''}${waves()}</button>`;
    }).join('')}</div>`;
}

function session(i) {
  const {id,priority,title,description,resources}=i;
  const open=opened.has(id);
  return `<article class="topic" id="session-${id}">
    <div class="row flex">
      <button class="complete ib" data-complete="${id}" aria-label="${esc(topicCompletionLabel(i))}" aria-pressed="${!!state.done[id]}">${I(state.done[id]?'check':'circle')}</button>
      <button class="rowopen" data-open="${id}" aria-expanded="${open}" aria-controls="details-${id}">
        <span>${priority==='P0'?'':`<span class="mobilePriority">${esc(priority)}</span>`}<strong>${esc(title)}</strong><small>${esc(description)}</small></span>
        <span class="meta">${I('book',16)} ${resources.length} resource${resources.length===1?'':'s'}</span>
      </button>
      <span class="pill">${esc(priority)}</span>
      <button class="ib" data-bookmark="${id}" aria-label="${esc(bookmarkLabel(i))}" aria-pressed="${bookmarks.has(id)}">${I('heart')}</button>
      <span class="arrow">${I('next')}</span>
    </div>
    <div class="detail" id="details-${id}" ${open?'':'hidden'}>
      <div class="tags">${i.topicIds.map(key=>{
        const n=DATA.topics.findIndex(t=>t.id===key);
        return `<button class="tag t${n}" data-topic="${key}">${I(key,15)}${esc(topicTitle(key))}</button>`;
      }).join('')}${badge(i)}</div>
      ${sessionBody(i)}
      <div class="endTopic flex">
        <button class="link" data-collapse="${id}">${I('next',15)} Collapse topic</button>
        <button class="control" data-review="${id}" aria-pressed="${!!state.done[id]}">${state.done[id]?'Reviewed':'Mark reviewed'}</button>
      </div>
    </div>
  </article>`;
}

function roadmap() {
  const visible = i=>permitted(i)&&matches(i)&&(!hideDone||!state.done[i.id]);
  const count=all.filter(visible).length;
  const title=topic!=='all'?topicTitle(topic):query?'Search results':'All topics';
  const phases=DATA.phases.map((ph,n)=>{
    const rows=sequenceRows(ph.id).filter(visible);
    if(!rows.length) return '';
    return `<section class="phase" id="phase-${ph.id}">
      <div class="grouphead flex">${I(['authz','wallets','bank','agents','flows','book'][n])}
      <h3>${esc(phaseTitle(ph))}</h3><span class="phase-description">${esc(ph.subtitle)}</span><small>${rows.length} topic${rows.length===1?'':'s'}</small></div>
      <div class="rows">${rows.map(session).join('')}</div></section>`;
  }).join('');
  const others=query && all.some(i=>!priorityAllowed(i)&&topicAllowed(i)&&matches(i));
  const frontierCount=query?DATA.frontier.topics.filter(frontierSearchMatch).length:0;
  const direct=query?learningResources.filter(r=>searchMatches(r.title)).slice(0,5):[];
  return `<div class="resultTop flex"><h2 aria-live="polite">${esc(title)} <sup>${count}</sup></h2>
    <div class="options flex">${scopes()}<button class="hide" data-hide-done="1" aria-pressed="${hideDone}">${I(hideDone?'check':'circle',16)}Hide reviewed</button></div></div>
    ${direct.length?`<div class="direct">${direct.map(r=>sampleCitation(r.url,r.title)).join('')}</div>`:''}
    ${frontierCount?'<button class="control" data-find-frontier="1">Search Frontier ('+frontierCount+')</button>':''}
    ${others?'<button class="control" data-mode="full">Include matches from other priorities</button>':''}
    ${phases || '<div class="empty"><h3>No matching topics</h3><button class="control" data-clear="1">Reset filters</button></div>'}
    ${mode==='full'?referenceShelf():''}`;
}

const heroTitle=$('hero-title').innerHTML, heroIntro=$('intro').textContent;
function render() {
  const front=view==='frontier', resources=view==='resources';
  const browse=front||resources||view==='roadmap';
  $('view-filters').hidden=!browse;
  $('search-action').hidden=browse;
  $('library-guide').hidden=view!=='roadmap'||!!query;
  $('topic-control').hidden=!browse;
  $('resource-index-tools').hidden=resources;
  $('changelog-tools').hidden=view==='changelog';
  $('hero-title').innerHTML=front?'Frontier':resources?'All resources':heroTitle;
  $('intro').textContent=front?'Explore '+DATA.frontier.topics.length+' emerging proposals, experiments and open questions.':resources?'Explore the full index or filter by priority, area and reading approach.':heroIntro;
  $('search').placeholder=front?'Search proposals and sources':resources?'Search all resources':'Search topics, specs or RFCs';
  $('search').setAttribute('aria-label',$('search').placeholder);
  $('topic-control').innerHTML=browse?areas(front):'';
  $('content').classList.toggle('journeys',view==='usecases');
  $('content').classList.toggle('frontier',front);
  document.querySelectorAll('header nav [data-view], .saved').forEach(b=>{
    const active=b.dataset.view===view;
    b.setAttribute('aria-pressed',active);
    b.setAttribute('aria-current',active?'page':'false');
  });
  const views={roadmap, resources:resourcesView, usecases:useCasesView, frontier:frontierView, changelog:changelogView, saved:savedView};
  $('content').innerHTML=topicReturnHTML()+views[view]();
  if(view==='usecases') highlightActors();
  updateProgress();
  watchFrontier();
}

function progressDialog() {
  $('transfer-status').hidden=true;
  $('scope-note').textContent=view==='frontier'?'Open problems and developing approaches. Frontier topics are outside the priority filters.':'Topic groups in the current scope · '+scopeTitle();
  $('phase-list').innerHTML=phaseMap();
  $('progress').showModal();
}
document.querySelectorAll('[data-icon]').forEach(slot=>{slot.outerHTML=I(slot.dataset.icon)});
// The standalone file draws its own SVG. Keep the hosted image in the DOM.
if (!$('art').firstElementChild) $('art').innerHTML=art();
$('theme-toggle').onclick=()=>applyTheme(document.documentElement.dataset.theme==='light'?'dark':'light');
function focusSearch() {
  if ($('view-filters').hidden) setView('roadmap');
  $('search').focus();
}
$('search-action').onclick=focusSearch;
document.addEventListener('keydown',e=>{
  if (e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !$('progress').open &&
      !['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) {
    e.preventDefault();
    focusSearch();
  }
});
applyTheme(document.documentElement.dataset.theme||'light',false);
if (!storageOK) toast('Storage is unavailable. Export progress to keep your notes.');
