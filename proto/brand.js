// The BK System brand: the logo, the crew and the beach, all drawn in code.
const BK=(()=>{
let uid=0;
// The letters B and K sharing one pair of shades.
const mark=(fill,shade='#111',glint='#fff')=>`<g stroke="#111" stroke-width="7" stroke-linejoin="round"><path fill="${fill}" fill-rule="evenodd" d="M0 0H46Q66 2 66 26Q66 42 56 49Q70 57 70 76Q70 100 46 102H0ZM24 62V82H40Q46 80 46 72Q46 62 38 62Z"/><path fill="${fill}" d="M78 0H102V36L122 0H150L126 48L154 102H125L102 62V102H78Z"/></g><path d="M-9 14H160L156 26Q150 50 122 49Q94 48 86 27H66Q60 50 32 49Q2 48 -4 27Z" fill="${shade}" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M12 20H28L18 40Q8 36 6 24ZM36 20H44L34 43H26ZM102 20H118L110 42Q100 37 96 24ZM126 20H134L125 43H117Z" fill="${glint}" opacity=".9"/>`;
const logo=()=>`<svg class="bk" viewBox="-14 -6 180 114" role="img" aria-label="BK">${mark('#fff')}</svg>`;
// One lifter. arms says which arms flex, the other hangs at the side.
const guy=(o)=>{const K='#111',{skin,sh,hair,hc,tank,lens,arms='LR',bk='#fff',hl,band}=o,st=`stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`,id='g'+uid++;
const arm=`<path d="M100 134Q80 116 62 126Q42 124 28 142Q10 156 18 174Q34 192 66 184Q92 184 108 170Z" fill="${skin}" ${st}/><path d="M18 172Q4 142 16 112L26 84L58 88Q62 112 52 138Q50 150 42 158" fill="${skin}" ${st}/><path d="M20 86Q14 62 26 54Q42 46 58 56Q68 66 60 90Q40 98 20 86Z" fill="${skin}" ${st}/><path d="M30 58V72M40 55V71M50 57V72" fill="none" ${st} stroke-width="3"/><path d="M58 130Q76 128 84 146" fill="none" ${st} stroke-width="4"/><path d="M26 176Q52 186 92 172" fill="none" stroke="${sh}" stroke-width="8" stroke-linecap="round"/><path d="M22 86L60 91L59 110L17 106Z" fill="#211d29" ${st} stroke-width="4"/>${[27,39,51].map(x=>`<circle cx="${x}" cy="${95+x*.1}" r="3.2" fill="#e9e6ee"/>`).join('')}`;
const down=`<path d="M104 126Q70 122 62 154Q50 184 56 216Q60 244 62 270H96Q100 230 108 190Z" fill="${skin}" ${st}/><path d="M66 206Q80 214 94 204" fill="none" ${st} stroke-width="4"/>`;
// Long hair comes in two layers: back falls behind the head and over the shoulders, front frames the face.
const curls=(pts,r)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" ${st} fill="${hc}"/>`).join('')+pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r-1}" fill="${hc}"/><path d="M${x-r*.5} ${y-r*.1}Q${x-r*.3} ${y-r*.6} ${x+r*.2} ${y-r*.5}" fill="none" stroke="${hl}" stroke-width="4" stroke-linecap="round"/>`).join('');
const both=a=>[...a,...a.filter(([x])=>x!==150).map(([x,y])=>[300-x,y])];
const strands=d=>`<path d="${d}" fill="none" stroke="${hl}" stroke-width="4.5" stroke-linecap="round"/>`;
const H={
flow:{back:`<g transform="translate(0 0) scale(1 .9)"><path d="M150 -4C108 -8 88 20 92 56C94 90 62 98 56 134C52 158 66 172 84 174C78 162 84 156 92 158C92 170 100 178 114 178C108 160 122 140 122 100H178C178 140 192 160 186 178C200 178 208 170 208 158C216 156 222 162 216 174C234 172 248 158 244 134C238 98 206 90 208 56C212 20 192 -8 150 -4Z" fill="${hc}" ${st}/>${strands('M102 74C100 104 76 112 72 142M198 74C200 104 224 112 228 142M112 104C110 128 98 138 100 158M188 104C190 128 202 138 200 158')}</g>`,
front:`<path d="M154 6C136 14 126 32 118 58L106 66C92 34 108 -6 150 -6C192 -6 208 34 194 66L182 58C180 34 170 16 154 6Z" fill="${hc}" ${st}/>${strands('M138 4C122 12 112 28 109 46M166 6C182 14 190 30 192 46')}`},
curls:{back:curls(both([[150,6],[118,14],[98,38],[90,66],[84,94],[78,122],[102,118],[110,92]]),19),
front:curls(both([[150,12],[128,16],[112,30]]),14)+`<path d="M112 36Q150 24 188 36V52Q150 42 112 52Z" fill="${band}" ${st}/>`},
spikes:{back:`<path d="M112 50L88 84L98 88L78 122L90 124L74 160L94 154L92 178L112 160L122 100H178L188 160L208 178L206 154L226 160L210 124L222 122L202 88L212 84L188 50Z" fill="${hc}" ${st}/>${strands('M102 98L94 138M198 98L206 138')}`,
front:`<path d="M112 62L92 50L104 40L84 18L108 20L102 -8L126 4L134 -24L150 0L168 -24L174 4L198 -8L192 20L216 18L196 40L208 50L188 62L178 38L166 50L154 34L142 50L130 36Z" fill="${hc}" ${st}/>${strands('M112 8L122 26M136 -6L140 20M166 -6L162 20M190 8L180 26')}`}}[hair];
const tash=o.tash?`<path d="M150 90Q134 84 126 98Q124 112 128 122L138 119Q134 106 140 101Q150 98 160 101Q166 106 162 119L172 122Q176 112 174 98Q166 84 150 90Z" fill="${hc}" ${st} stroke-width="3.5"/>`:'';
const goatee=o.goatee?`<path d="M140 112Q150 118 162 112L156 132L151 127L145 132Z" fill="${hc}" ${st} stroke-width="3.5"/>`:'';
// A leather jacket with the sleeves cut off, worn open over the tank top.
const V=`<path d="M114 114L88 116L70 124L74 134L64 138L72 148L64 156L76 160L74 170L90 172L112 150Z" fill="#211d29" ${st}/><path d="M80 128L98 122" stroke="#6a6478" stroke-width="5" stroke-linecap="round"/><path d="M112 118Q86 118 82 146Q84 186 100 218L106 292H124L117 214L112 172L130 152Z" fill="#211d29" ${st}/><path d="M92 146Q94 182 108 214" fill="none" stroke="#6a6478" stroke-width="5" stroke-linecap="round"/><path d="M112 118L94 142L108 150L102 162L117 176L134 152Z" fill="#383243" ${st} stroke-width="4"/>${[[103,228],[107,246],[109,264]].map(([x,y])=>`<circle cx="${x+5}" cy="${y}" r="3" fill="#e9e6ee"/>`).join('')}`;
const vest=V+`<g transform="translate(300 0) scale(-1 1)">${V}</g>`;
return `<g>${[['L',''],['R','translate(300 0) scale(-1 1)']].map(([s,t])=>`<g transform="${t}">${arms.includes(s)?arm:down}</g>`).join('')}
<clipPath id="${id}"><path d="M112 118Q86 118 82 146Q84 186 100 218L106 290H194L200 218Q216 186 218 146Q214 118 188 118Z"/></clipPath>
<path d="M112 118Q86 118 82 146Q84 186 100 218L106 290H194L200 218Q216 186 218 146Q214 118 188 118Z" fill="${skin}"/>
<g clip-path="url(#${id})"><path d="M106 100H122Q122 152 150 156Q178 152 178 100H194Q196 160 226 178V300H74V178Q104 160 106 100Z" fill="${tank}" ${st}/><path d="M190 180Q200 240 180 300H226V170Z" fill="#000" opacity=".18"/></g>
<path d="M112 118Q86 118 82 146Q84 186 100 218L106 290H194L200 218Q216 186 218 146Q214 118 188 118Z" fill="none" ${st}/>
<path d="M126 134Q138 144 150 140Q162 144 174 134M150 140V152" fill="none" ${st} stroke-width="3.5"/>
<g transform="translate(116 176) scale(.44)">${mark(bk)}</g>
${vest}${H.back}<path d="M122 98L108 122Q150 146 192 122L178 98Z" fill="${skin}" ${st}/><path d="M124 104Q150 126 176 104L178 114Q150 134 122 114Z" fill="${sh}"/>
<path d="M116 48Q116 18 150 18Q184 18 184 48L187 84Q186 112 164 120Q150 124 136 120Q114 112 113 84Z" fill="${skin}" ${st}/>
<path d="M134 98Q152 108 170 95Q168 113 152 113Q138 112 134 98Z" fill="#fff" ${st} stroke-width="3.5"/>${tash}${goatee}${H.front}<path d="M146 80Q150 88 156 81" fill="none" ${st} stroke-width="3.5"/>
<path d="M104 52H196L193 62Q190 84 172 84Q156 83 153 66H147Q144 83 128 84Q110 84 107 62Z" fill="${lens}" ${st}/><path d="M116 57H127L119 75Q113 70 113 61ZM133 57H138L130 78H125ZM162 57H173L165 75Q159 70 159 61ZM179 57H184L176 78H171Z" fill="#fff" opacity=".88"/></g>`};
const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#5a1450"><path d="M-6 0Q8 -90 -4 -170H8Q22 -90 14 0Z"/>${[-160,-125,-60,-20,15,-195].map(a=>`<path transform="translate(2 -168) rotate(${a})" d="M0 0Q40 -26 92 6Q42 -4 0 8Z"/>`).join('')}</g>`;
// To change how someone looks: skin, sh (skin shadow), hair (flow, curls, spikes), hc and hl (hair colour and shine), tash, goatee, band, tank, lens.
const crew=[
  {name:'BK Mike',skin:'#f3b27c',sh:'#d98d57',hair:'flow',hc:'#ffd95c',hl:'#fff3b8',tank:'#12c4b8',lens:'#6a1b7a',tash:1,lines:['Breathe. Then we go again.','That bar is scared of you.','Turn it up. Next set!']},
  {name:'BK Aaron',skin:'#8a5232',sh:'#693a20',hair:'curls',hc:'#1f1613',hl:'#5e463c',band:'#ff4f7b',tank:'#7a2bbf',lens:'#e0217b',lines:['Sun’s out. Go again!','Looking strong, brother.','No BK skips a set.']},
  {name:'Mad Luke',skin:'#e8a670',sh:'#c67f4a',hair:'spikes',hc:'#d8432b',hl:'#ff8d5c',goatee:1,tank:'#ffb31f',lens:'#6a1b7a',lines:['One more! One more!','Shades stay on.','Is that all you’ve got?']}];
const beach=()=>{const g='bks'+uid++;return `<defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="#ff4f7b"/><stop offset="1" stop-color="#ffb457"/></linearGradient></defs><rect x="-1200" y="-300" width="3000" height="700" fill="url(#${g})"/><circle cx="284" cy="120" r="140" fill="#ffe27a"/><rect x="-1200" y="200" width="3000" height="400" fill="#12a5b0"/><path d="M-1200 222H1800M-1165 246H1800" stroke="#7fe3dc" stroke-width="4" stroke-dasharray="70 40"/>${palm(-40,300,1.35)}${palm(620,300,1.2)}`};
const tags=()=>crew.map((c,i)=>`<g transform="translate(${[66,284,502][i]} ${[256,268,256][i]}) rotate(${[-3,0,3][i]})"><rect x="-96" y="-22" width="192" height="44" rx="9" fill="#fff6ea" stroke="#111" stroke-width="5"/><text y="9" text-anchor="middle" font-family="Bungee,sans-serif" font-size="25" fill="#111">${c.name}</text></g>`).join('');
// All three on the beach.
const scene=named=>`<svg class="scene" viewBox="-55 -24 678 ${named?318:300}" role="img" aria-label="BK Mike, BK Aaron and Mad Luke flexing on the beach">${beach()}<g transform="translate(-75 34) scale(.94)">${guy({...crew[0],arms:'L'})}</g><g transform="translate(361 34) scale(.94)">${guy({...crew[2],arms:'R'})}</g><g transform="translate(125 0) scale(1.06)">${guy(crew[1])}</g>${named?tags():''}</svg>`;
// One of them under the bar. bar is drawn on a 400 wide canvas with the bar at y 85.
const lifter=(i,bar,label)=>`<svg class="scene" viewBox="0 0 400 186" role="img" aria-label="${label}"><g transform="translate(-4 14) scale(.72)">${beach()}</g>${bar}<g transform="translate(92 30) scale(.72)">${guy(crew[i%3])}</g></svg>`;
const face=i=>`<svg class="face" viewBox="66 -28 168 168" aria-hidden="true">${guy(crew[i%3])}</svg>`;
const tape=`<div class="tape" aria-hidden="true">${'BK SYSTEM ★ '.repeat(24)}</div>`;
const bar=`<div class="brand">${logo()}<b>The BK System</b></div>`;
return {mark,logo,crew,scene,lifter,face,tape,bar};
})();
