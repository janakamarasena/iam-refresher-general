// Small, escaped Markdown renderer for the supplied guide; no external runtime dependency.
function mdInline(value){return esc(value)
 .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,(_,label,url)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>')
 .replace(/`([^`]+)`/g,'<code>$1</code>')
 .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
 .replace(/\*([^*]+)\*/g,'<em>$1</em>');}
function mdRender(text){const lines=text.split(/\r?\n/);let html='',i=0;
 while(i<lines.length){const line=lines[i];if(!line.trim()){i++;continue;}
  if(/^```/.test(line)){const code=[];i++;while(i<lines.length&&!/^```/.test(lines[i]))code.push(lines[i++]);i++;html+='<details class="source-example"><summary>Diagram / example</summary><pre>'+esc(code.join('\n'))+'</pre></details>';continue;}
  const h=line.match(/^(#{1,6}) (.+)$/);if(h){const level=Math.min(h[1].length+1,6);html+='<h'+level+'>'+mdInline(h[2])+'</h'+level+'>';i++;continue;}
  if(/^---\s*$/.test(line)){html+='<hr>';i++;continue;}
  if(/^\|/.test(line)&&/^\|[-: |]+\|\s*$/.test(lines[i+1]||'')){const cells=t=>t.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());const heads=cells(line);i+=2;const rows=[];while(i<lines.length&&/^\|/.test(lines[i]))rows.push(cells(lines[i++]));html+='<div class="table-wrap"><table><thead><tr>'+heads.map(c=>'<th scope="col">'+mdInline(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+mdInline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';continue;}
  if(/^>/.test(line)){const quotes=[];while(i<lines.length&&/^>/.test(lines[i]))quotes.push(lines[i++].replace(/^> ?/,''));html+='<blockquote>'+quotes.map(mdInline).join('<br>')+'</blockquote>';continue;}
  const list=line.match(/^(?:([-*]) |(\d+)\. )(.+)$/);if(list){const ordered=!!list[2],pattern=ordered?/^\d+\. (.+)$/:/^[-*] (.+)$/;const items=[];while(i<lines.length){const m=lines[i].match(pattern);if(!m)break;items.push(m[1]);i++;}const tag=ordered?'ol':'ul';html+='<'+tag+'>'+items.map(t=>'<li>'+mdInline(t)+'</li>').join('')+'</'+tag+'>';continue;}
  const para=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(?:#{1,6} |```|---\s*$|\||>|[-*] |\d+\. )/.test(lines[i]))para.push(lines[i++]);html+='<p>'+para.map(mdInline).join('<br>')+'</p>';
 }return html;
}
function expanderText(title,subtitle){return esc(title)+(subtitle?': <span class="expander-preview">'+esc(subtitle)+'</span>':'')}
function p0Details(item,{heading='Background notes',subtitles=[],firstExtra='',afterNotes=''}={}){
 if(!item.studySections?.length)return '';
 return '<section class="p0-excerpts"><h4>'+esc(heading)+'</h4>'+item.studySections.map((s,n)=>'<details class="study-note panel"><summary>'+expanderText(s.title,subtitles[n])+'</summary><div class="source-document inside guide">'+mdRender(s.text.replace(/^#{1,6} .*\n/, '').trim())+(n===0?firstExtra:'')+'</div></details>').join('')+afterNotes+'</section>';
}
