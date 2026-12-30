// The BK System brand: the logo, the crew and the beach, all drawn in code.
const BK=(()=>{
let uid=0;
// The letters B and K sharing one pair of shades.
const mark=(fill,shade='#111',glint='#fff')=>`<g stroke="#111" stroke-width="7" stroke-linejoin="round"><path fill="${fill}" fill-rule="evenodd" d="M0 0H46Q66 2 66 26Q66 42 56 49Q70 57 70 76Q70 100 46 102H0ZM24 62V82H40Q46 80 46 72Q46 62 38 62Z"/><path fill="${fill}" d="M78 0H102V36L122 0H150L126 48L154 102H125L102 62V102H78Z"/></g><path d="M-9 14H160L156 26Q150 50 122 49Q94 48 86 27H66Q60 50 32 49Q2 48 -4 27Z" fill="${shade}" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M12 20H28L18 40Q8 36 6 24ZM36 20H44L34 43H26ZM102 20H118L110 42Q100 37 96 24ZM126 20H134L125 43H117Z" fill="${glint}" opacity=".9"/>`;
const logo=()=>`<svg class="bk" viewBox="-14 -6 180 114" role="img" aria-label="BK">${mark('#fff')}</svg>`;
// One lifter. arms says which arms flex, the other hangs at the side.
const guy=(o)=>{const K='#111',{skin,sh,hair,hc,tank,lens,arms='LR',bk='#fff'}=o,st=`stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`,id='g'+uid++;
const arm=`<path d="M100 134Q80 116 62 126Q42 124 28 142Q10 156 18 174Q34 192 66 184Q92 184 108 170Z" fill="${skin}" ${st}/><path d="M18 172Q4 142 16 112L26 84L58 88Q62 112 52 138Q50 150 42 158" fill="${skin}" ${st}/><path d="M20 86Q14 62 26 54Q42 46 58 56Q68 66 60 90Q40 98 20 86Z" fill="${skin}" ${st}/><path d="M30 58V72M40 55V71M50 57V72" fill="none" ${st} stroke-width="3"/><path d="M58 130Q76 128 84 146" fill="none" ${st} stroke-width="4"/><path d="M26 176Q52 186 92 172" fill="none" stroke="${sh}" stroke-width="8" stroke-linecap="round"/>`;
const down=`<path d="M104 126Q70 122 62 154Q50 184 56 216Q60 244 62 270H96Q100 230 108 190Z" fill="${skin}" ${st}/><path d="M66 206Q80 214 94 204" fill="none" ${st} stroke-width="4"/>`;
const H={flat:`<path d="M116 62L112 14Q150 4 188 14L184 62L176 44H124Z" fill="${hc}" ${st}/>`,
mohawk:`<path d="M134 38Q126 6 146 -8Q150 4 160 -10Q176 8 166 38Z" fill="${hc}" ${st}/>`,
band:`<path d="M116 52Q112 18 150 16Q188 18 184 52Z" fill="${hc}" ${st}/><path d="M114 38H186V53H114Z" fill="${tank}" ${st}/><path d="M186 42L208 36L202 48L212 58L186 52Z" fill="${tank}" ${st}/>`,
cap:`<path d="M114 48Q112 12 150 10Q188 12 186 48Z" fill="${tank}" ${st}/><path d="M108 48Q150 32 192 48L198 58Q150 44 102 58Z" fill="${tank}" ${st}/><g transform="translate(137 19) scale(.17)">${mark('#fff')}</g>`,
bald:`<path d="M130 28Q140 21 150 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`}[hair];
const beard=o.beard?`<path d="M115 84Q116 128 150 132Q184 128 185 84Q176 96 165 95Q150 90 135 95Q124 96 115 84Z" fill="${hc}" ${st}/>`:'';
return `<g>${[['L',''],['R','translate(300 0) scale(-1 1)']].map(([s,t])=>`<g transform="${t}">${arms.includes(s)?arm:down}</g>`).join('')}
<clipPath id="${id}"><path d="M112 118Q86 118 82 146Q84 186 100 218L106 290H194L200 218Q216 186 218 146Q214 118 188 118Z"/></clipPath>
<path d="M112 118Q86 118 82 146Q84 186 100 218L106 290H194L200 218Q216 186 218 146Q214 118 188 118Z" fill="${skin}"/>
<g clip-path="url(#${id})"><path d="M106 100H122Q122 152 150 156Q178 152 178 100H194Q196 160 226 178V300H74V178Q104 160 106 100Z" fill="${tank}" ${st}/><path d="M190 180Q200 240 180 300H226V170Z" fill="#000" opacity=".18"/></g>
<path d="M112 118Q86 118 82 146Q84 186 100 218L106 290H194L200 218Q216 186 218 146Q214 118 188 118Z" fill="none" ${st}/>
<path d="M126 134Q138 144 150 140Q162 144 174 134M150 140V152" fill="none" ${st} stroke-width="3.5"/>
<g transform="translate(116 176) scale(.44)">${mark(bk)}</g>
<path d="M122 98L108 122Q150 146 192 122L178 98Z" fill="${skin}" ${st}/><path d="M124 104Q150 126 176 104L178 114Q150 134 122 114Z" fill="${sh}"/>
<path d="M116 48Q116 18 150 18Q184 18 184 48L187 84Q186 112 164 120Q150 124 136 120Q114 112 113 84Z" fill="${skin}" ${st}/>
${H}${beard}<path d="M134 98Q152 108 170 95Q168 113 152 113Q138 112 134 98Z" fill="#fff" ${st} stroke-width="3.5"/><path d="M146 80Q150 88 156 81" fill="none" ${st} stroke-width="3.5"/>
<path d="M104 52H196L193 62Q190 84 172 84Q156 83 153 66H147Q144 83 128 84Q110 84 107 62Z" fill="${lens}" ${st}/><path d="M116 57H127L119 75Q113 70 113 61ZM133 57H138L130 78H125ZM162 57H173L165 75Q159 70 159 61ZM179 57H184L176 78H171Z" fill="#fff" opacity=".88"/></g>`};
const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#5a1450"><path d="M-6 0Q8 -90 -4 -170H8Q22 -90 14 0Z"/>${[-160,-125,-60,-20,15,-195].map(a=>`<path transform="translate(2 -168) rotate(${a})" d="M0 0Q40 -26 92 6Q42 -4 0 8Z"/>`).join('')}</g>`;
// To change how someone looks: skin, sh (skin shadow), hair (flat, mohawk, band, cap, bald), hc (hair colour), beard, tank, lens.
const crew=[
  {name:'BK Mike',skin:'#f3b27c',sh:'#d98d57',hair:'cap',hc:'#3a2012',tank:'#12c4b8',lens:'#6a1b7a',beard:1,lines:['Breathe. Then we go again.','That bar is scared of you.','Rest up, big man.']},
  {name:'BK Aaron',skin:'#8a5232',sh:'#693a20',hair:'flat',hc:'#17100d',tank:'#7a2bbf',lens:'#e0217b',lines:['Sun’s out. Go again!','Looking strong, brother.','No BK skips a set.']},
  {name:'Mad Luke',skin:'#d9935c',sh:'#b87341',hair:'mohawk',hc:'#ffe066',tank:'#ffb31f',lens:'#6a1b7a',lines:['One more! One more!','Shades stay on.','Is that all you’ve got?']}];
const beach=()=>{const g='bks'+uid++;return `<defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="#ff4f7b"/><stop offset="1" stop-color="#ffb457"/></linearGradient></defs><rect x="-1200" y="-300" width="3000" height="700" fill="url(#${g})"/><circle cx="284" cy="120" r="140" fill="#ffe27a"/><rect x="-1200" y="200" width="3000" height="400" fill="#12a5b0"/><path d="M-1200 222H1800M-1165 246H1800" stroke="#7fe3dc" stroke-width="4" stroke-dasharray="70 40"/>${palm(-40,300,1.35)}${palm(620,300,1.2)}`};
const tags=()=>crew.map((c,i)=>`<g transform="translate(${[66,284,502][i]} ${[256,268,256][i]}) rotate(${[-3,0,3][i]})"><rect x="-96" y="-22" width="192" height="44" rx="9" fill="#fff6ea" stroke="#111" stroke-width="5"/><text y="9" text-anchor="middle" font-family="Bungee,sans-serif" font-size="25" fill="#111">${c.name}</text></g>`).join('');
// All three on the beach.
const scene=named=>`<svg class="scene" viewBox="-55 -24 678 ${named?318:300}" role="img" aria-label="BK Mike, BK Aaron and Mad Luke flexing on the beach">${beach()}<g transform="translate(-75 34) scale(.94)">${guy({...crew[0],arms:'L'})}</g><g transform="translate(361 34) scale(.94)">${guy({...crew[2],arms:'R'})}</g><g transform="translate(125 0) scale(1.06)">${guy(crew[1])}</g>${named?tags():''}</svg>`;
// One of them under the bar. bar is drawn on a 400 wide canvas with the bar at y 85.
const lifter=(i,bar,label)=>`<svg class="scene" viewBox="0 0 400 186" role="img" aria-label="${label}"><g transform="translate(-4 14) scale(.72)">${beach()}</g>${bar}<g transform="translate(92 30) scale(.72)">${guy(crew[i%3])}</g></svg>`;
const face=i=>`<svg class="face" viewBox="92 -14 116 142" aria-hidden="true">${guy(crew[i%3])}</svg>`;
const tape=`<div class="tape" aria-hidden="true">${'BK SYSTEM ★ '.repeat(24)}</div>`;
const bar=`<div class="brand">${logo()}<b>The BK System</b></div>`;
return {mark,logo,crew,scene,lifter,face,tape,bar};
})();
