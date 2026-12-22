let frontierCategory='all',frontierStage='all';
const frontierOpen=new Set();
function frontierSearchMatch(t){const corpus=[t.title,t.category,t.stage,t.status,t.problem,t.approach,...t.questions,t.why,...t.sources.map(s=>s.label+' '+s.url)].join(' ').toLowerCase();return searchMatches(corpus)}
function frontierMatches(t){return frontierSearchMatch(t)&&(frontierCategory==='all'||t.category===frontierCategory)&&(frontierStage==='all'||t.stage===frontierStage)}
function frontierSelect(id,label,current,values){return '<label>'+label+'<select id="'+id+'"><option value="all">All '+label.toLowerCase()+'</option>'+values.map(v=>'<option value="'+esc(v)+'" '+(current===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function frontierLinks(links){return '<ul class="frontier-links">'+links.map(s=>'<li><span>'+esc(s.kind)+'</span><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a></li>').join('')+'</ul>'}
function frontierCard(t,n){return '<article class="frontier-card" id="'+t.id+'"><div class="frontier-meta"><span class="frontier-index">'+String(n).padStart(2,'0')+'</span><span>'+esc(t.category)+'</span><span class="pill '+(t.stage==='Individual draft'?'p1':t.stage==='Discussion'?'p2':'syn')+'">'+esc(t.stage)+'</span></div><h3>'+esc(t.title)+'</h3><p class="frontier-problem">'+esc(t.problem)+'</p><details data-frontier-id="'+t.id+'" '+(frontierOpen.has(t.id)?'open':'')+'><summary>Approaches, open questions & primary sources <span aria-hidden="true">↗</span></summary><div class="frontier-detail"><h4>What is being explored</h4><p>'+esc(t.approach)+'</p><div class="frontier-status"><strong>Status · checked '+esc(t.checked)+'</strong><p>'+esc(t.status.replace(' The generic early-draft footer is less specific than those per-document labels.','').replace('as checked today','as of '+t.checked))+'</p></div><h4>Questions to explore</h4><ul class="questions">'+t.questions.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ul><h4>Why it matters</h4><p>'+esc(t.why)+'</p><h4>Read / follow the primary work</h4>'+frontierLinks(t.sources)+'<div class="crash-originals"><h4>Related topics</h4>'+visibleTopicLinks(t.related).map(id=>'<button data-original="'+id+'">'+esc(itemLabel(id))+' ↗</button>').join('')+'</div></div></details></article>'}

function frontierView() {
  const f=DATA.frontier, items=f.topics.filter(frontierMatches);
  const intro=heading('The identity frontier','Problems being defined. Approaches being tested. Decisions still open.')+'<div class="frontier-lead text-card"><div class="eyebrow">Reference · researched '+esc(f.checked)+'</div><h3>Understand what people are trying to solve.</h3><p>'+esc(f.intro)+'</p><p>'+esc('Frontier is a separate reference. Its topics do not enter P0/P1/P2 or completion targets automatically.')+'</p><details class="frontier-method"><summary>How to read this reference & assess maturity</summary><p>'+esc(f.evidence)+'</p><p>'+esc('Research snapshot: '+f.checked+'. Linked drafts and discussions can change after this date.')+'</p><p><strong>WG work</strong> can mean a newly chartered effort without a settled protocol. <strong>WG draft</strong> means working material, including editor revisions. <strong>Individual draft</strong> is a proposal, not endorsement. <strong>Discussion</strong>, <strong>research</strong> and <strong>open design</strong> are separate evidence types, not a ranking of technical quality. Read each status note for the exact boundary.</p></details></div>';
  const venues='<details class="text-card frontier-venues"><summary>Where to follow the work next</summary><p>Read the document for the mechanism, its status page for maturity, and the discussion for unresolved assumptions. A message on a WG list represents its author, not necessarily the working group.</p>'+frontierLinks(f.venues.filter(v=>v.kind!=='Event context'))+'</details>';
  const stages=frontierSelect('frontier-stage','Evidence types',frontierStage,[...new Set(f.topics.map(t=>t.stage))]);
  const title=frontierCategory==='all'?'All entries':frontierCategory;
  return `<div id="frontResults">
    <div class="resultTop flex">
      <h2>${esc(title)} <sup>${items.length}</sup></h2>${scopes()}
    </div>
    <div class="frontier-toolbar flex">
      <details class="method"><summary>About Frontier</summary>${intro}</details>
      ${stages}<button class="link" data-frontier-reset="1">Reset filters</button>
    </div>
    <small class="frontier-count" role="status">${items.length} of ${f.topics.length} topics · search also includes proposal names and source links</small>
    <div class="cards">${items.map(t=>frontierCard(t,f.topics.indexOf(t)+1)).join('')}</div>
    ${items.length?'':'<div class="empty">No frontier topics match. Reset the filters or change your search.</div>'}
    ${venues}</div>`;
}

// Stable lane assignments keep DOM/tab order row-major. Opening a card
// changes offsets only for later cards in the same column.
function stackOffsets(heights,columns,gap){
 const bottoms=Array(columns).fill(0)
 return heights.map((h,i)=>{
  const col=i%columns,top=bottoms[col]
  bottoms[col]+=h+gap
  return top
 })
}
function layoutFrontier(grid){
 const css=getComputedStyle(grid),columns=Number(css.getPropertyValue('--columns'))
 const cards=Array.from(grid.children)
 if(grid.dataset.columns!==String(columns)){
  grid.dataset.columns=columns
  grid.classList.toggle('stacked',columns>1)
  cards.forEach((card,i)=>card.style.setProperty('--column',1+i%columns))
 }
 if(columns===1)return
 const offsets=stackOffsets(cards.map(c=>c.getBoundingClientRect().height),columns,parseFloat(css.rowGap))
 cards.forEach((card,i)=>card.style.setProperty('--offset',offsets[i]+'px'))
}

let cardObserver;
function watchFrontier() {
  cardObserver?.disconnect();
  if (view!=='frontier'||!window.ResizeObserver) return;
  const grid=document.querySelector('.cards');
  if (!grid) return;
  layoutFrontier(grid);
  cardObserver=new ResizeObserver(()=>{ if(grid.isConnected) layoutFrontier(grid); });
  cardObserver.observe($('main'));
  for (const card of grid.children) cardObserver.observe(card,{box:'border-box'});
}
