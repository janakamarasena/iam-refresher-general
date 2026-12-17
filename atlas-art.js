const paths={
frontier:'M12 1.5C14.5 8.8 15.2 9.5 22.5 12C15.2 14.5 14.5 15.2 12 22.5C9.5 15.2 8.8 14.5 1.5 12C8.8 9.5 9.5 8.8 12 1.5Z',
search:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',book:'M2 4.5Q7 3 12 6v14q-5-3-10-1.5zm20 0Q17 3 12 6v14q5-3 10-1.5z',
flows:'M2 3h7v6H2zM15 15h7v6h-7zM5 9v7q0 2 2 2h8M9 6h8q2 0 2 2v7',reader:'M3 4h18v16H3zM9 4v16m3-11h6m-6 4h4',atlas:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15',info:'M12 11v6m0-10v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',desktop:'M2 3h20v14H2zM12 17v4m-4 0h8',phone:'M6 2h12v20H6zM11 19h2',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
heart:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z',moon:'M20.8 14.5A9.4 9.4 0 0 1 9.5 3.2 9.2 9.2 0 1 0 20.8 14.5Z',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
circle:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0Z',check:'M4 12l5 5L20 6',next:'M9 6l6 6-6 6',back:'M15 6l-6 6 6 6',external:'M13 4h7v7m0-7-10 10m-1-9H4v15h15v-5',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
authn:'M5 5a10 10 0 0 1 14.5.7M2.5 13C2.5 6 10 3 15 5.6a9 9 0 0 1 5.9 8.5M4 17c1.4-1.2 1.3-2.8 1.5-5a6.45 6.45 0 0 1 12.9 0c-.1 2.1 0 4 1.1 5.5M6.3 19.4c2.5-3.3 2-5.9 2.4-7.8.7-4 6.7-3.4 6.6.9 0 2.4-.1 5.1 1.7 7.4M9.2 21.1c1.9-2.7 2.9-5 2.8-8.8m.6 9.4.7-2.8',
trust:'M9.5 14.5a4.5 4.5 0 0 1 0-6.4l4-4a4.5 4.5 0 0 1 6.4 6.4l-2.6 2.6M14.5 9.5a4.5 4.5 0 0 1 0 6.4l-4 4a4.5 4.5 0 1 1-6.4-6.4l2.6-2.6',
wallets:'M20 10V7H4.5a2 2 0 0 1-.4-4L16 2v5M2.5 5v13.5A2.5 2.5 0 0 0 5 21h15v-4M22 11h-5a2.8 2.8 0 0 0 0 5.6h5ZM17 13.8h.3',
authz:'M12 2c2 2 5 3 8 3v7q-.8 6-8 10-7.2-4-8-10V5c3 0 6-1 8-3ZM8.5 11.7l2.4 2.5 5-5',
agents:'M7 7h10q4 0 4 4v5q0 4-4 4H7q-4 0-4-4v-5q0-4 4-4ZM12 7V3m-2 0h4M1 12v3m22-3v3M8 12v2m8-2v2m-6 3h4',
lifecycle:'M3 10a9 9 0 0 1 16.6-2.8L21 9m0-5v5h-5M21 14a9 9 0 0 1-16.6 2.8L3 15m0 5v-5h5M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0M8.5 16a3.6 3.6 0 0 1 7 0',
bank:'M2 8l10-5 10 5zm0 13h20m-18-3h16M6 11v7m4-7v7m4-7v7m4-7v7',user:'M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4.5 21a7.5 7.5 0 0 1 15 0',app:'M2 4h20v16H2zM2 9h20M5 6.5h.5m2.5 0h.5',doc:'M5 2.5h9l5 5v14H5zM14 3v5h5M8.5 12h7m-7 4h5',code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',radar:'M14 10l6-6m-4 0a9 9 0 1 0 4 4m-7-1a5 5 0 1 0 4 4',x:'M6 6l12 12M6 18 18 6',filter:'M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2 2 0 1 0-4 0 2 2 0 0 0 4 0M18 17a2 2 0 1 0-4 0 2 2 0 0 0 4 0'
}
const I=(k,n=18)=>`<svg aria-hidden="true" class="i icon-${k}" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[k]}"/></svg>`
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function waves(){return `<svg aria-hidden="true" viewBox="0 0 120 90" class="waves" fill="none" stroke="currentColor" stroke-width=".85">${rep(15,i=>`<path d="M${i*2-15} 106Q${i*3+10} ${i*2+50} ${55+i*2} ${56+i*2}T${136+i*2} ${i*3-18}"/>`)}</svg>`}
function art(){
const grid=rep(35,i=>`M${i*32-470} 0l530 265m0-265-530 265`)
const layer=(y,n)=>`<g transform="translate(313 ${y})" stroke-linejoin="round">
<path d="M-114 0v10q0 4 8 8L-12 65q12 6 24 0l94-47q8-4 8-8V0Z" fill="url(#edge${n})" stroke="#4379d6"/>
<path d="M-114 -1q0-4 8-8l94-47q12-6 24 0l94 47q16 8 0 16L12 54q-12 6-24 0l-94-47q-8-4-8-8Z" stroke="#4579dc" fill="url(#glass${n})"/>
<path d="M-112 2q2 3 7 5L-12 54q12 6 24 0l93-47q5-2 7-5M-101 -1 0-51 101-1 0 50Z" stroke="#fff" fill="${n<2?'url(#dots)':'none'}"/>
${rep(3,i=>`<circle cx="${74+i*7}" cy="${30-i*3.5}" r="1.25" fill="white"/>`)}${rep(11,i=>`<path d="M${-90+i*2.5} ${17+i*1.25}v5" stroke="white" opacity=".76"/>`)}</g>`
return `<svg class="art" aria-hidden="true" viewBox="0 0 620 265" fill="none"><defs>
<pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".95" fill="white"/></pattern>
${[['#a5c5ff','#355ed2','#254bb4'],['#e1f0ff','#709cf6','#456edc'],['#fafcff','#aaceff','#72a5f2']].map(([a,b,c],i)=>`<linearGradient id="edge${i}"><stop stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset=".52" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="glass${i}" x2=".25" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
</defs><path d="${grid}" stroke="#8aaae0" stroke-width=".75" opacity=".25"/>
<path d="M-20 137 66 94h49l55-27 63 31M36 242l97-49v-21l53-26 50 25M90 265l99-49h28l49-24M156 266l70-35h38l35-18M247 68l-59-30v-13L135 -2M383 80l86-43h40l62-31M398 103l70-35 70 35h130M414 140l70-35 118 59 75-38M400 167l64-32 50 25h60l80 40M350 203l70 35h36l70 35M311 209v32l73 37" stroke="#557fda" opacity=".76"/>
<path d="M-20 170l118-59h52l50 25 46-23M329 55l48-24v-15l58-29M384 189l61-30 60 30v21l118 59" stroke="#e59336"/>
${[[65,94],[189,216],[264,231],[186,146],[188,25],[469,37],[538,103],[574,160],[445,159],[420,238],[608,161]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.7" fill="${i%3?'#507ddd':'#e69934'}" stroke="#fff"/>`).join('')}
${[[170,67,.8],[98,111,.43,1],[505,189,1],[464,135,.52],[470,68,.69,1],[133,193,1],[226,231,.4,1]].map(([x,y,s,o])=>`<g transform="translate(${x},${y}) scale(${s})" stroke="${o?'#e89840':'#6a94e2'}" stroke-width=".9"><path d="M-18 0 0 9 18 0V-21L0-30-18-21Z" fill="${o?'#ffbb4d':'#7ea5f6'}"/><path d="M0-12 18-21V0L0 9Z" fill="${o?'#df7730':'#426dd2'}"/><path d="M-18-21 0-30 18-21 0-12Z" fill="${o?'#ffe3a4':'#e3efff'}"/></g>`).join('')}
<path d="M199 186 313 129 427 186 313 243Z" fill="#5a84df" opacity=".14"/>
${layer(163,0)}${layer(123,1)}${layer(83,2)}
<g transform="translate(313 82) scale(1 .565) rotate(32) scale(.92)" stroke="#2155b8" stroke-width="3.6" stroke-linecap="round">
${rep(9,i=>{let w=60-i*6.7,h=56-i*6,y=-13+i*.8;return `<path d="M${-w-3} ${y+18}Q${-w} ${y+13} ${-w} ${y}C${-w} ${y-h*1.2} ${w} ${y-h*1.2} ${w} ${y}Q${w} ${y+34} ${w-13-i*1.2} ${y+49+i*2}" ${i==2||i==5?'stroke-dasharray="12 7 300"':''}/>`})}
<path d="M0-7q1 39-29 56m22-53q2 28-26 45m19-44q0 25-25 37m18-34q0 17-22 26m15-26q0 12-17 20m10-19-10 11"/></g></svg>`
}
