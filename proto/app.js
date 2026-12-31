{
const {EX,LB,buildProgram,daySecs,newLift,plates,warmups,progress,e1rm,remaining,trim,incKg,clone}=Engine;
const $=q=>document.querySelector(q), app=$('#app'), dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=864e5, DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const usa=/-US|-LR/.test(navigator.language||'');
const EQ={bb:'Barbell and rack',db:'Dumbbells',bench:'Bench',cable:'Cables',machine:'Machines',bar:'Pull-up bar'};
let S={savedAt:0,profile:{unit:usa?'lb':'kg',goal:'muscle',level:'beginner',days:3,minutes:45,equipment:Object.keys(EQ),style:'auto',sound:true},program:null,lifts:{},custom:[],active:null,body:[],deleted:[]};
let sessions=[], view='today', sample=false, chartLift=null, sheet=null, timer=null, preview=null, openEdit=new Set();

/* ---------- storage: this device first, then the account ---------- */
const KEY='overload-v1'; let baseline=0, db=null, me=null, ready=false, busy=false, dirty=false;
// True in the version that runs on its own, without a Claude account behind it.
const SOLO=!!window.OVERLOAD_STANDALONE; let saveFailed=false;
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify({S,sessions}));saveFailed=false}catch{saveFailed=true}};
try{const j=JSON.parse(localStorage.getItem(KEY));if(j){S={...S,...j.S};sessions=j.sessions||[]}}catch{}
baseline=S.savedAt; // what this device knew before it heard from the account
function save(){S.savedAt=Date.now();local();dirty=true;push();}
async function push(){ if(!ready||busy||!dirty)return; busy=true;dirty=false; try{await db.doc(`data/users/${me}/state`).set(clone(S))}catch{dirty=true;await new Promise(r=>setTimeout(r,5000))} busy=false; if(dirty)setTimeout(push,400); }
const sesDoc=id=>db.doc(`data/users/${me}/lists/sessions/${id}`);
async function connect(){
  if(SOLO)return;
  try{ db=await claude.use('db'); const u=await claude.use('user'); me=u&&await u.id(); if(!db||!me)return;
    const [a,b]=await Promise.all([db.doc(`data/users/${me}/state`).get(),db.collection(`data/users/${me}/lists/sessions`).get()]);
    if(a.metadata?.fromCache&&!a.exists)return;
    const remote=a.exists?clone(a.data()):null;
    const got=b.docs.map(d=>clone(d.data()));
    // The account wins if it moved on since this device last saw it.
    const newer=remote&&remote.savedAt>baseline; if(newer){S={...S,...remote,active:remote.active||S.active};preview=null;if(S.program&&view==='build')view='today';}
    const gone=new Set([...(S.deleted||[]),...(remote?.deleted||[])]), ids=new Set(got.map(s=>s.id));
    const mine=sessions.filter(s=>!ids.has(s.id)&&!gone.has(s.id));
    sessions=[...got.filter(s=>!gone.has(s.id)),...mine].sort((x,y)=>x.start-y.start);
    ready=true; for(const s of mine)sesDoc(s.id).set(clone(s)).catch(()=>{});
    if(S.savedAt&&S.savedAt>(remote?.savedAt||0)){dirty=true;push();}
    local(); if(newer||mine.length!==sessions.length)render();
  }catch{}
}

/* ---------- helpers ---------- */
const U=()=>S.profile.unit, ex=id=>EX[id]||S.custom.find(c=>c.id===id)||{id,name:id,muscle:'other',mode:'weight',equipment:[],start:0,incKg:2.5,incLb:5,cue:''};
const toU=kg=>U()==='lb'?kg/LB:kg, fromU=v=>U()==='lb'?v*LB:v;
const nf=v=>String(Math.round(v*100)/100), w=kg=>`${nf(toU(kg))} ${U()}`;
const loaded=e=>e.mode==='weight'||e.loadable;
const lift=(it)=>S.lifts[it.ex]||(S.lifts[it.ex]=newLift(ex(it.ex),it,S.profile.level,U()));
const peek=it=>S.lifts[it.ex]||newLift(ex(it.ex),it,S.profile.level,U());
const mins=s=>Math.max(1,Math.round(s/60)), secs=d=>daySecs(d,ex);
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const range=i=>i.lo===i.hi?i.lo:`${i.lo}–${i.hi}`, unitOf=e=>e.mode==='time'?' sec':'';
const sday=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const mon=t=>{const d=new Date(sday(t));d.setDate(d.getDate()-(d.getDay()+6)%7);return +d};
const fmt=t=>new Date(t).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
const vol=s=>s.items.reduce((a,i)=>a+i.log.reduce((b,l)=>b+(l.done?l.kg*l.reps*(ex(i.ex).perHand?2:1):0),0),0);
const nsets=s=>s.items.reduce((a,i)=>a+i.log.filter(l=>l.done).length,0);
const weightText=(e,kg)=>!loaded(e)?'Bodyweight':e.mode==='reps'?(kg?`+${w(kg)}`:'Bodyweight'):w(kg)+(e.perHand?' each':'');
const last=id=>{for(let i=sessions.length;i--;){const x=sessions[i].items.find(k=>k.ex===id&&k.log.some(l=>l.done));if(x)return x}return null};
const best=(id,list=sessions)=>list.reduce((m,s)=>Math.max(m,...s.items.filter(i=>i.ex===id).flatMap(i=>i.log.filter(l=>l.done).map(l=>score(ex(id),l))),0),0);
const score=(e,l)=>e.mode==='weight'?e1rm(l.kg,l.reps):e.loadable&&l.kg?1000+l.kg*l.reps:l.reps;
const setsFor=it=>{const l=lift(it);return Array.from({length:it.sets},()=>({kg:l.kg,reps:l.target||it.lo,done:false}))};

/* ---------- drawing ---------- */
const PC={kg:{25:'#d8232f',20:'#1f5fd0',15:'#f3c11b',10:'#1f8f4d',5:'#f4f2ee',2.5:'#2b2728',1.25:'#9aa0a6'},lb:{45:'#1f5fd0',35:'#f3c11b',25:'#1f8f4d',10:'#f4f2ee',5:'#2b2728',2.5:'#9aa0a6'}};
const PH={kg:{25:150,20:150,15:134,10:114,5:84,2.5:66,1.25:52},lb:{45:150,35:134,25:114,10:84,5:66,2.5:52}};
function barbell(kg,who=1){
  const u=U(),p=plates(kg,u).side; let o='<rect x="0" y="80" width="400" height="10" rx="3" fill="#d9d7d8"/><rect x="0" y="80" width="400" height="3" fill="#fff"/>';
  for(const dir of [-1,1]){let x=200+dir*88; o+=`<rect x="${dir>0?x-12:x}" y="66" width="12" height="38" rx="3" fill="#bdb9ba"/><rect x="${dir>0?x:0}" y="76" width="${dir>0?400-x:x}" height="18" fill="#c9c6c7"/><rect x="${dir>0?x:0}" y="76" width="${dir>0?400-x:x}" height="5" fill="#efeded"/>`;
    for(const k of p){const h=PH[u][k],t=h>120?20:h>80?15:10; const X=dir>0?x:x-t; o+=`<rect x="${X}" y="${85-h/2}" width="${t}" height="${h}" rx="4" fill="${PC[u][k]}" stroke="#fff" stroke-width="1.5"/><rect x="${X+2.5}" y="${85-h/2+5}" width="3" height="${h-10}" rx="1.5" fill="#fff" opacity=".3"/>`; x+=dir*(t+2);}}
  return BK.lifter(who,o,`${BK.crew[who%3].name} with a barbell loaded to ${esc(w(kg))}`)+BK.tape;
}
const heroArt=d=>{const b=d.items.find(i=>ex(i.ex).barbell);return b?barbell(peek(b).kg,S.program.next):BK.scene()+BK.tape};

function lineChart(pts,el){ // one series: estimated best single over time
  const W=el.clientWidth||340,H=190,L=44,R=14,T=26,B=24, ys=pts.map(p=>p.y), lo=Math.min(...ys),hi=Math.max(...ys), pad=(hi-lo)*.15||hi*.05||1, a=lo-pad,b=hi+pad;
  const x0=pts[0].x,x1=pts.at(-1).x, X=t=>L+(x1===x0?.5:(t-x0)/(x1-x0))*(W-L-R), Y=v=>T+(1-(v-a)/(b-a))*(H-T-B);
  const g=[lo,hi===lo?null:hi].filter(v=>v!=null);
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated one rep max from ${nf(ys[0])} to ${nf(ys.at(-1))} ${U()}">${g.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v)+5}" font-size="14" fill="var(--dim)">${Math.round(v)}</text>`).join('')}<polyline points="${pts.map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(x1)}" cy="${Y(ys.at(-1))}" r="5" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/><text x="${L}" y="${H-4}" font-size="14" fill="var(--dim)">${esc(new Date(x0).toLocaleDateString(undefined,{day:'numeric',month:'short'}))}</text><text x="${W-R}" y="${H-4}" font-size="14" text-anchor="end" fill="var(--dim)">${esc(new Date(x1).toLocaleDateString(undefined,{day:'numeric',month:'short'}))}</text><g></g></svg><div class="tip" hidden></div>`;
  const svg=el.firstChild,tip=el.lastChild,m=svg.querySelector('g');
  svg.onpointermove=svg.onpointerdown=e=>{const x=e.clientX-svg.getBoundingClientRect().left,p=pts.reduce((q,r)=>Math.abs(X(r.x)-x)<Math.abs(X(q.x)-x)?r:q);
    m.innerHTML=`<line x1="${X(p.x)}" x2="${X(p.x)}" y1="${T}" y2="${H-B}" stroke="var(--dim)"/><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>`;
    tip.hidden=false;tip.textContent=`${nf(Math.round(p.y*10)/10)} ${U()}, ${fmt(p.x)}`;tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,X(p.x)-tip.offsetWidth/2))+'px'};
  svg.onpointerleave=()=>{tip.hidden=true;m.innerHTML=''};
}

/* ---------- screens ---------- */
const chips=(key,opts,cur)=>`<div class="chips">${opts.map(([v,t])=>`<button data-a="opt" data-k="${key}" data-v="${v}" aria-pressed="${Array.isArray(cur)?cur.includes(v):String(cur)===String(v)}">${t}</button>`).join('')}</div>`;
const itemLine=it=>{const e=ex(it.ex),l=peek(it);return `<span><b>${esc(e.name)}</b><br><span class="sm dim">${it.sets} × ${range(it)}${unitOf(e)}, rest ${clock(it.rest)}</span></span><span class="r num" style="font-size:20px">${weightText(e,l.kg)}</span>`};
const swapRow=(it,d,i,more=true)=>`<li class="sw">${more?`<button data-a="opts" data-d="${d}" data-i="${i}" aria-label="Edit ${esc(ex(it.ex).name)}">${itemLine(it)}</button>`:`<div>${itemLine(it)}</div>`}<button class="ghost" data-a="swap" data-d="${d}" data-i="${i}" aria-label="Swap ${esc(ex(it.ex).name)}">Swap</button></li>`;
function vBuild(){
  const o=preview.o,p=preview.p??=buildProgram(o), avg=mins(p.days.reduce((a,d)=>a+secs(d),0)/p.days.length);
  return `<div class="hero">${BK.bar}<div class="row sp"><h1>${S.program?'New plan':'Build your plan'}</h1>${S.program?'<button class="ghost" data-a="go" data-v="plan">Cancel</button>':''}</div><p style="margin-top:8px">Choose the time you have. The plan below updates as you tap.</p>${BK.scene(true)}${BK.tape}</div>${installHint()}${failHint()}${S.program?'':'<p style="margin-top:14px">Already have a backup? <button class="txt" data-a="restore">Restore your data</button></p>'}
  <section><h2>Days a week</h2>${chips('days',[1,2,3,4,5,6,7].map(n=>[n,n]),o.days)}</section>
  <section><h2>Minutes per session</h2>${chips('minutes',[20,30,45,60,75,90].map(n=>[n,n]),o.minutes)}</section>
  <section><h2>Kind of plan</h2>${chips('style',[['auto','Pick the best for me'],['five','5×5 Strength'],['ppl','Push Pull Legs'],['ul','Upper Lower'],['full','Full Body']],o.style)}</section>
  ${o.style==='five'?'':`<section><h2>Main goal</h2>${chips('goal',Object.entries(LIB.goals).map(([k,g])=>[k,g.name]),o.goal)}</section>`}
  <section><h2>Experience</h2>${chips('level',[['beginner','New to this'],['intermediate','6+ months'],['advanced','2+ years']],o.level)}</section>
  <section><h2>Equipment you have</h2>${chips('equipment',Object.entries(EQ),o.equipment)}<p class="sm dim" style="margin-top:8px">Turn everything off for bodyweight only.</p></section>
  <section><h2>Weights in</h2>${chips('unit',[['kg','Kilograms'],['lb','Pounds']],U())}</section>
  <section><h2>Your plan: ${p.name}</h2><p class="dim">${o.days} ${o.days===1?'day':'days'} a week, about ${avg} min each including warm-up and rests.</p>
  ${p.notes.map(n=>`<p class="note">${esc(n)}</p>`).join('')}
  ${p.days.map((d,k)=>`<div class="card"><div class="row sp"><h3>${esc(d.name)}</h3><span class="dim">${mins(secs(d))} min</span></div><ul class="list">${d.items.map((i,j)=>swapRow(i,k,j,false)).join('')}</ul></div>`).join('')}
  <p class="sm dim" style="margin-top:12px">Starting weights are light estimates. Change them in your first session and the app carries on from there.</p></section>
  <div style="position:sticky;bottom:calc(12px + env(safe-area-inset-bottom));margin-top:20px"><button class="go" data-a="usePlan">Use this ${avg} min plan</button></div>`;
}
const installHint=()=>SOLO&&/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone?'<p class="note"><b>Install it first:</b> tap Share, then Add to Home Screen, and open it from there. The installed app keeps its own data, so anything you log here in Safari stays behind.</p>':'';
const failHint=()=>saveFailed?'<p class="note"><b>This phone is not saving your workouts.</b> Turn off Private Browsing or free up some storage.</p>':'';
function vToday(){
  const p=S.program,d=p.days[p.next%p.days.length],n0=mon(Date.now()),wk=sessions.filter(s=>s.start>=n0),t=new Date();
  const cells=[1,2,3,4,5,6,0].map((wd,i)=>{const at=new Date(n0);at.setDate(at.getDate()+i);const done=wk.some(s=>sday(s.start)===+at);return `<div class="${p.weekdays.includes(wd)?'plan':''} ${done?'done':''} ${+at===sday(t)?'now':''}">${DN[wd]}<i>${at.getDate()}</i></div>`}).join('');
  const up=p.weekdays.includes(t.getDay()), did=wk.some(s=>sday(s.start)===sday(t));
  return `<div class="hero">${BK.bar}<p>${did?'Done for today. Next up':up?'Today':'Rest day. Next up'}</p><h1>${esc(d.name)}</h1><p style="margin-top:4px">About ${mins(secs(d))} min, ${d.items.length} exercises</p>${heroArt(d)}<button class="go" data-a="start" data-d="${p.next%p.days.length}">Start workout</button></div>${installHint()}${failHint()}
  <section><div class="week">${cells}</div><p class="dim" style="margin-top:12px">${wk.length} of ${p.weekdays.length} workouts this week</p></section>
  <section><h2>What you will do</h2><p class="sm dim">Swaps here change your plan for future workouts too. Tap an exercise to edit its sets, reps or weight.</p><ul class="list">${d.items.map((i,j)=>swapRow(i,p.next%p.days.length,j)).join('')}</ul></section>
  <section><h2>Do something else</h2><ul class="list">${p.days.map((x,i)=>i===p.next%p.days.length?'':`<li><button data-a="start" data-d="${i}"><b>${esc(x.name)}</b><span class="dim">${mins(secs(x))} min</span></button></li>`).join('')}<li><button data-a="start" data-d="-1"><b>Empty workout</b><span class="dim">Add as you go</span></button></li></ul></section>`;
}
function vPlan(){
  const p=S.program;
  return `<div class="hero">${BK.bar}<h1>${esc(p.name)}</h1><p style="margin:6px 0 14px">${p.weekdays.length} days a week, ${p.minutes} min sessions</p><button class="ghost" data-a="rebuild">Change plan or time</button></div>${BK.tape}
  <section><h2>Training days</h2><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button data-a="wd" data-d="${d}" aria-pressed="${p.weekdays.includes(d)}">${DN[d]}</button>`).join('')}</div></section>
  <section><h2>Workouts</h2>${p.days.map((d,i)=>`<div class="card"><div class="row sp"><h3>${esc(d.name)}</h3><button class="txt" data-a="dayMenu" data-d="${i}">Edit day</button></div><p class="sm dim">About ${mins(secs(d))} min</p><ul class="list">${d.items.map((it,j)=>swapRow(it,i,j)).join('')}</ul><button class="ghost" style="width:100%;margin-top:8px" data-a="pick" data-d="${i}">Add exercise</button></div>`).join('')}
  <button class="ghost" style="width:100%;margin-top:12px" data-a="addDay">Add a workout day</button></section>
  <section><h2>Ready-made plans</h2><ul class="list">${[['five','5×5 Strength','Two alternating workouts, weight goes up every session'],['ppl','Push Pull Legs','Three to six days, each muscle once or twice a week'],['ul','Upper Lower','Four days, balanced strength and size'],['full','Full Body','Two or three days, most results for the least time']].map(([k,a,b])=>`<li><button data-a="rebuild" data-v="${k}"><span><b>${a}</b><br><span class="sm dim">${b}</span></span></button></li>`).join('')}</ul></section>`;
}
function sampleData(){ // twelve weeks of believable lifts, never saved
  const out=[],now=Date.now(); [['squat',50,2.5],['bench',40,1.6],['row',42.5,1.6],['ohp',27.5,1],['deadlift',70,3.4]].forEach(([id,b,g],k)=>{for(let i=0;i<24;i++){const dip=i%9===8?.92:1,kg=Math.round((b+g*i*(1-i/70))*dip/2.5)*(U()==='lb'?5*LB:2.5);(out[i]??={id:'x'+i,start:now-(24-i)*3.5*DAY,end:now-(24-i)*3.5*DAY+(48+i%3*4)*6e4,name:i%2?'Workout B':'Workout A',items:[],changes:[]}).items.push({ex:id,sets:4,lo:5,hi:5,log:Array.from({length:4},()=>({kg,reps:5,done:true}))})}});
  return out;
}
let sampleCache;
function vProgress(){
  const list=sample?(sampleCache??=sampleData()):sessions;
  if(!list.length)return `<div class="hero">${BK.bar}<h1>Progress</h1>${barbell(S.profile.unit==='lb'?45*LB:20)}<p>Your strength charts, records and history appear here after your first workout.</p></div><section><button class="ghost" style="width:100%" data-a="sample">Preview with sample data</button></section>`;
  const ids=[...new Set(list.flatMap(s=>s.items.filter(i=>i.log.some(l=>l.done)).map(i=>i.ex)))].sort((a,b)=>ex(b).main-ex(a).main); if(!ids.includes(chartLift))chartLift=ids[0];
  const e=ex(chartLift),pts=chartPoints(list), n0=mon(Date.now()), wk=list.filter(s=>s.start>=n0), mus={};
  list.filter(s=>s.start>=Date.now()-7*DAY).forEach(s=>s.items.forEach(i=>{const k=ex(i.ex).muscle;mus[k]=(mus[k]||0)+i.log.filter(l=>l.done).length}));
  const mx=Math.max(1,...Object.values(mus)), weeks=new Set(list.map(s=>mon(s.start))); let streak=0;for(let d=n0;;){if(weeks.has(d))streak++;else if(d!==n0)break;d=mon(d-3*DAY)}
  const d=new Date(),first=new Date(d.getFullYear(),d.getMonth(),1),n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),on=new Set(list.map(s=>sday(s.start)));
  const totals=toU(list.reduce((a,s)=>a+vol(s),0)), gain=pts.length>1?pts.at(-1).y-pts[0].y:0, un=e.mode==='weight'?' '+U():e.mode==='time'?' sec':' reps';
  return `<div class="hero">${BK.bar}<h1>Progress</h1>${sample?'<p style="margin-top:6px">Sample data. <button class="ghost" data-a="sample">Hide</button></p>':''}<div class="stats" style="margin-top:16px"><div><div class="num">${list.length}</div>${list.length===1?"workout":"workouts"}</div><div><div class="num">${streak}</div>week streak</div><div><div class="num">${totals>=10000?Math.round(totals/1000)+'k':Math.round(totals)}</div>${U()} lifted</div></div></div>${BK.tape}
  <section><div class="row sp"><h2>Strength</h2><select class="inp" id="liftsel" aria-label="Exercise to chart">${ids.map(i=>`<option value="${esc(i)}"${i===chartLift?' selected':''}>${esc(ex(i).name)}</option>`).join('')}</select></div><p style="margin:10px 0">${e.mode==='weight'?'Estimated one rep max':'Best set'}: <b>${nf(Math.round((pts.at(-1)?.y||0)*10)/10)}${un}</b>${gain?`, ${gain>0?'up':'down'} ${nf(Math.round(Math.abs(gain)*10)/10)} since ${fmt(pts[0].x)}`:''}</p><div class="chart" id="chart"></div></section>
  <section><h2>Sets per muscle, last 7 days</h2>${Object.entries(mus).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="hb"><span>${esc(k[0].toUpperCase()+k.slice(1))}</span><span><i style="width:${v/mx*100}%"></i></span><b class="r">${v}</b></div>`).join('')||'<p class="dim">Nothing logged this week yet.</p>'}</section>
  <section><h2>${d.toLocaleDateString(undefined,{month:'long'})}</h2><div class="cal">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}${'<span></span>'.repeat((first.getDay()+6)%7)}${Array.from({length:n},(_,i)=>{const t=+new Date(d.getFullYear(),d.getMonth(),i+1);return `<span class="${on.has(t)?'on':''} ${t===sday(d)?'now':''}">${i+1}</span>`}).join('')}</div></section>
  <section><h2>Records</h2><ul class="list">${ids.slice(0,12).map(id=>{let b=null;list.forEach(s=>s.items.forEach(i=>i.ex===id&&i.log.forEach(l=>{if(l.done&&(!b||score(ex(id),l)>score(ex(id),b)))b={...l,t:s.start}})));return `<li><div><span><b>${esc(ex(id).name)}</b><br><span class="sm dim">${fmt(b.t)}</span></span><span class="num r" style="font-size:22px">${loaded(ex(id))&&b.kg?`${w(b.kg)} × `:''}${b.reps}${unitOf(ex(id))}</span></div></li>`}).join('')}</ul></section>
  <section><h2>History</h2><ul class="list" id="hist">${list.slice().reverse().slice(0,60).map(s=>`<li><button data-a="hist" data-id="${esc(s.id)}"><span><b>${esc(s.name)}</b><br><span class="sm dim">${fmt(s.start)}, ${mins((s.end-s.start)/1000)} min</span></span><span class="r sm">${nsets(s)} sets<br><span class="dim">${Math.round(toU(vol(s))).toLocaleString()} ${U()}</span></span></button></li>`).join('')}</ul></section>`;
}
const chartPoints=list=>list.map(s=>{const e=ex(chartLift),v=Math.max(0,...s.items.filter(i=>i.ex===chartLift).flatMap(i=>i.log.filter(l=>l.done).map(l=>e.mode==='weight'?toU(e1rm(l.kg,l.reps)):l.reps)));return {x:s.start,y:v}}).filter(p=>p.y);
function vMore(){
  const b=S.body.at(-1);
  return `<div class="hero">${BK.bar}<h1>Settings</h1></div>${BK.tape}<section><div class="field"><span>Weights in</span>${chips('unit',[['kg','kg'],['lb','lb']],U())}</div><label class="field"><span>Sound when rest ends</span><input type="checkbox" id="snd" ${S.profile.sound?'checked':''}></label></section>
  <section><h2>Body weight</h2><p class="dim">${b?`${w(b.kg)} on ${fmt(b.t)}`:'Not logged yet.'}</p><div class="row" style="margin-top:10px"><input class="inp" id="bw" inputmode="decimal" placeholder="Today, in ${U()}" aria-label="Body weight today"><button class="ghost" data-a="body">Save</button></div>${S.body.length>1?`<ul class="list" style="margin-top:8px">${S.body.slice(-6).reverse().map(x=>`<li><div><span>${fmt(x.t)}</span><b>${w(x.kg)}</b></div></li>`).join('')}</ul>`:''}</section>
  <section><h2>${SOLO?'Backup':'Backup and move'}</h2><p>${SOLO?'Your workouts are saved on this phone only. Save a backup now and then, so a lost phone does not lose your history.':'Copy your plan and every logged workout, then restore them in the standalone app.'}</p><div class="row wrap" style="margin-top:12px"><button class="ghost" data-a="backup">${SOLO?'Save a backup':'Copy my data'}</button><button class="ghost" data-a="restore">Restore a backup</button></div><p class="sm dim" id="bmsg" role="status" style="margin-top:8px"></p></section>
  <section><h2>The BKs</h2><p>Brotherhood, being really cool and having a great time.</p><div class="crew" style="margin-top:14px">${BK.crew.map((c,i)=>`<div>${BK.face(i)}${c.name}</div>`).join('')}</div></section>
  <section><h2>About this version</h2><p>${SOLO?'Runs on its own and works without a signal.':'This version runs inside Claude.'} ${ready?'Your workouts are saved to your account.':'Your workouts are saved on this device.'}</p><button class="txt danger" style="margin-top:10px" data-a="reset">Erase everything</button></section>`;
}
function vLive(){
  const a=S.active,all=a.items.reduce((n,i)=>n+i.log.length,0),done=nsets(a);
  return `<div class="top"><div class="row sp"><div class="row">${BK.logo()}<div><h3>${esc(a.name)}</h3><span class="sm dim"><span id="elapsed">${clock((Date.now()-a.start)/1000)}</span>, <span id="left">${leftText()}</span></span></div></div><div class="row"><button class="ghost" data-a="short">Less time</button><button class="go" style="width:auto;min-height:44px;font-size:16px" data-a="finish">Finish</button></div></div><div class="meter"><i style="width:${all?done/all*100:0}%"></i></div></div>
  ${a.items.map((it,i)=>{const e=ex(it.ex),nx=it.log.findIndex(l=>!l.done),kg=(it.log[nx]||it.log.at(-1))?.kg||0,pr=last(it.ex),wu=it.main&&!it.log.some(l=>l.done)?warmups(kg,e,U()):[],ed=openEdit.has(i),same=it.log.every(l=>l.kg===it.log[0].kg);
  return `<div class="card"><div class="row sp"><h3>${esc(e.name)}</h3><button class="txt" data-a="opts" data-i="${i}" aria-label="Options for ${esc(e.name)}">Change</button></div>
  <p class="sm dim">${it.log.length} × ${it.log[0]?.reps??it.lo}${unitOf(e)}${it.lo!==it.hi&&loaded(e)?`, weight goes up at ${it.hi}`:''}${pr?`. Last time ${weightText(e,pr.log[0].kg)}: ${pr.log.filter(l=>l.done).map(l=>l.reps).join(', ')}`:''}</p>
  ${it.note?`<p class="note">${esc(it.note)}</p>`:''}
  ${loaded(e)?`<div class="row wrap" style="margin-top:12px"><div class="step"><button data-a="kg" data-i="${i}" data-n="-1" aria-label="Less weight">−</button><input id="kg${i}" data-c="kg" data-i="${i}" inputmode="decimal" value="${nf(toU(kg))}" aria-label="Weight for ${esc(e.name)}"><button data-a="kg" data-i="${i}" data-n="1" aria-label="More weight">+</button></div><span class="dim">${U()}${e.perHand?' each':e.mode==='reps'?' added':''}</span>${e.barbell?`<button class="ghost" data-a="plates" data-kg="${kg}">Plates</button>`:''}</div>`:''}
  ${wu.length?`<p class="sm" style="margin-top:10px"><b>Warm up</b> ${wu.map(x=>`${nf(toU(x.kg))}×${x.reps}`).join(', ')}</p>`:''}
  ${ed?it.log.map((l,j)=>`<div class="srow"><b>${j+1}</b>${loaded(e)?`<div class="step s w"><button data-a="skg" data-i="${i}" data-j="${j}" data-n="-1" aria-label="Less weight, set ${j+1}">−</button><input id="s${i}-${j}k" data-c="skg" data-i="${i}" data-j="${j}" inputmode="decimal" value="${nf(toU(l.kg))}" aria-label="Weight, set ${j+1}"><button data-a="skg" data-i="${i}" data-j="${j}" data-n="1" aria-label="More weight, set ${j+1}">+</button></div>`:''}<div class="step s"><button data-a="srep" data-i="${i}" data-j="${j}" data-n="-1" aria-label="Fewer reps, set ${j+1}">−</button><input id="s${i}-${j}r" data-c="srep" data-i="${i}" data-j="${j}" inputmode="numeric" value="${l.reps}" aria-label="Reps, set ${j+1}"><button data-a="srep" data-i="${i}" data-j="${j}" data-n="1" aria-label="More reps, set ${j+1}">+</button></div><button class="tick ${l.done?'on':''}" data-a="tick" data-i="${i}" data-j="${j}" aria-label="Set ${j+1} done" aria-pressed="${l.done}">✓</button><button class="x dim" data-a="delset" data-i="${i}" data-j="${j}" aria-label="Remove set ${j+1}">✕</button></div>`).join(''):
  `<div class="sets">${it.log.map((l,j)=>`<button class="disc ${l.done?(l.reps<it.lo?'on short':'on'):j===nx?'next':''}" data-a="disc" data-i="${i}" data-j="${j}" aria-label="Set ${j+1}, ${l.reps} reps${l.done?', done':''}"><span>${l.reps}${same?'':`<small>${nf(toU(l.kg))}</small>`}${l.done&&same&&l.reps>=it.lo?BK.logo():''}</span></button>`).join('')}</div>`}
  <div class="row"><button class="txt" data-a="edit" data-i="${i}">${ed?'Done editing':'Edit sets'}</button><button class="txt" data-a="addset" data-i="${i}">Add set</button>${it.log.length&&it.log.every(l=>l.done&&l.reps>=it.lo)?'<b class="stamp">BK approved</b>':''}</div></div>`}).join('')||'<section><p>Add your first exercise to begin.</p></section>'}
  <button class="ghost" style="width:100%;margin-top:14px" data-a="pick">Add exercise</button><p class="sm dim" style="margin-top:14px">Tap a circle when you finish a set. Tap again to take a rep off.</p><button class="txt danger" style="margin-top:6px" data-a="cancel">Discard workout</button><div style="height:80px"></div>`;
}
const leftText=()=>{const s=remaining(S.active.items,ex);return s?`about ${mins(s)} min left`:'all sets done'};
function render(){
  if(!S.program&&view!=='build')view='build';
  if(view==='build'&&!preview)preview={o:{...S.profile}};
  const live=S.active&&view==='live';
  app.innerHTML=live?vLive():{build:vBuild,today:vToday,plan:vPlan,progress:vProgress,more:vMore}[view==='live'?'today':view]();
  $('#nav').innerHTML=live||view==='build'?'':`${S.active?'<div style="position:fixed;inset:auto 16px calc(70px + env(safe-area-inset-bottom));z-index:3;max-width:608px;margin:auto"><button class="go" data-a="go" data-v="live">Back to your workout</button></div>':''}<nav>${[['today','Today'],['plan','Plan'],['progress','Progress'],['more','Settings']].map(([v,t])=>`<button data-a="go" data-v="${v}"${view===v?' aria-current="page"':''}>${t}</button>`).join('')}</nav>`;
  drawChart();
}
const drawChart=()=>{const c=$('#chart');if(c){const p=chartPoints(sample?sampleCache:sessions);if(p.length)lineChart(p,c)}};
let rw;addEventListener('resize',()=>{clearTimeout(rw);rw=setTimeout(drawChart,150)});

/* ---------- sheets ---------- */
function show(title,body){dlg.innerHTML=`<div class="sh"><h2>${esc(title)}</h2><button class="ghost" data-a="close">Close</button></div><div class="sb">${body}</div>`;if(!dlg.open)dlg.showModal();}
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});dlg.addEventListener('close',()=>{sheet=null});
const close=()=>{dlg.close();render()};
const plan=()=>view==='build'&&preview?preview.p:S.program;
const list=()=>sheet.d!=null?plan().days[sheet.d].items:S.active.items;
function optsSheet(){
  const it=list()[sheet.i],e=ex(it.ex),l=lift(it),n=it.log?it.log.length:it.sets;
  const st=(k,v,t)=>`<div class="field"><span>${t}</span><div class="step s"><button data-a="o" data-k="${k}" data-n="-1" aria-label="${t}, less">−</button><input id="o-${k}" data-c="o" data-k="${k}" inputmode="decimal" value="${v}" aria-label="${t}" style="width:62px"><button data-a="o" data-k="${k}" data-n="1" aria-label="${t}, more">+</button></div></div>`;
  show(e.name,`<p class="dim" style="margin-bottom:12px">${esc(e.cue)}</p><button class="go" data-a="pick" data-swap="1">Swap exercise</button><div style="height:12px"></div>
  ${st('sets',n,'Sets')}${st('lo',it.lo,e.mode==='time'?'Seconds, from':'Reps, from')}${st('hi',it.hi,e.mode==='time'?'Seconds, to':'Reps, to')}${st('rest',it.rest,'Rest, seconds')}
  ${loaded(e)&&!it.log?st('kg',nf(toU(l.kg)),`Next weight, ${U()}`):''}
  ${loaded(e)?`<label class="field"><span>Add weight automatically<br><span class="sm dim">After you hit every rep</span></span><input type="checkbox" id="auto" ${l.auto===false?'':'checked'}></label>${st('inc',nf(toU(l.inc??incKg(e,U()))),`Add each time, ${U()}`)}`:''}
  <div class="field" style="display:block"><label for="note">Note to self</label><textarea class="inp" id="note" style="margin-top:6px" placeholder="Seat height 4, elbows in">${esc(it.note)}</textarea></div>
  <div class="row wrap" style="margin-top:6px"><button class="ghost" data-a="move" data-n="-1">Move up</button><button class="ghost" data-a="move" data-n="1">Move down</button><button class="ghost danger" data-a="rm">Remove</button></div>${sheet.d==null?'<p class="sm dim" style="margin-top:12px">Changes apply to this workout. When you finish you can keep them in your plan.</p>':''}`);
}
let q='',mf='';
// Other days in the plan that use the exercise being swapped.
const also=()=>sheet.swap&&sheet.d!=null?plan().days.filter((x,k)=>k!==sheet.d&&x.items.some(i=>i.ex===list()[sheet.i].ex)):[];
function pickSheet(){
  const cur=sheet.swap?ex(list()[sheet.i].ex):null, eq=S.profile.equipment, inUse=new Set(list().map(i=>i.ex));
  const all=[...LIB.exercises,...S.custom].filter(e=>!inUse.has(e.id)&&(!q||e.name.toLowerCase().includes(q.toLowerCase()))&&(!mf||e.muscle===mf));
  const rank=e=>(cur?(e.pattern===cur.pattern?0:e.muscle===cur.muscle?1:3):0)+(Engine.has(e,eq)?0:.5);
  all.sort((a,b)=>rank(a)-rank(b));
  const mus=[...new Set(LIB.exercises.map(e=>e.muscle))];
  show(cur?`Swap ${cur.name}`:'Add exercise',`<input class="inp" id="q" type="search" placeholder="Search exercises" value="${esc(q)}" aria-label="Search exercises"><div class="chips">${mus.map(m=>`<button data-a="mf" data-v="${m}" aria-pressed="${m===mf}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
  ${cur&&!q&&!mf?'<p class="dim" style="margin-top:14px">Closest matches first.</p>':''}${also().length?`<label class="field" style="margin-top:10px"><span>Also swap it in ${esc(also().map(d=>d.name).join(', '))}</span><input type="checkbox" id="also" ${sheet.also?'checked':''}></label>`:''}<ul class="list" style="margin-top:6px">${all.map(e=>`<li><button data-a="choose" data-id="${esc(e.id)}"><span><b>${esc(e.name)}</b><br><span class="sm dim">${esc(e.muscle)}${e.equipment.length?', '+e.equipment.map(x=>EQ[x].toLowerCase()).join(', '):', no equipment'}</span></span></button></li>`).join('')}</ul>
  <div class="card"><h3>Not here? Add your own</h3><input class="inp" id="cname" placeholder="Exercise name" aria-label="Exercise name" style="margin-top:10px" value="${esc(all.length?'':q)}"><div class="row" style="margin-top:10px"><select class="inp" id="cmus" aria-label="Muscle">${mus.map(m=>`<option>${m}</option>`).join('')}</select><button class="ghost grow" data-a="custom">Add</button></div></div>`);
}
function finishSheet(){
  const a=S.active, ch=[], prs=[];
  a.items.forEach(it=>{const e=ex(it.ex);if(!it.log.some(l=>l.done))return;const r=progress(lift(it),it,e,it.log,U());ch.push({it,e,r});const b=best(it.ex),n=Math.max(...it.log.filter(l=>l.done).map(l=>score(e,l)));if(b&&n>b+.01)prs.push(e.name)});
  sheet.ch=ch; const src=S.program.days[a.day], diff=src&&JSON.stringify(src.items.map(i=>[i.ex,i.sets,i.lo,i.hi,i.rest]))!==JSON.stringify(a.items.map(i=>[i.ex,i.log.length,i.lo,i.hi,i.rest]));
  const say=({it,e,r})=>({up:`${weightText(e,r.lift.kg)}, up ${w(r.inc||0)}`,reps:`${loaded(e)?weightText(e,r.lift.kg)+', aim':'Aim'} for ${r.lift.target}${unitOf(e)||' reps'}`,repeat:`${weightText(e,r.lift.kg)}, try again`,deload:`${weightText(e,r.lift.kg)}, lighter to rebuild`,manual:weightText(e,r.lift.kg)}[r.change]);
  const left=a.items.reduce((n,i)=>n+i.log.filter(l=>!l.done).length,0);
  if(!ch.length)return show('Finish workout','<p>Nothing is logged yet. Tap a circle to log a set, or discard the workout.</p><div style="height:14px"></div><button class="go" data-a="close">Keep going</button>');
  show(left?'Finish workout':'BK approved!',`${BK.scene()}${BK.tape}<div class="stats" style="margin:8px 0 16px"><div><div class="num">${mins((Date.now()-a.start)/1000)}</div>minutes</div><div><div class="num">${nsets(a)}</div>sets</div><div><div class="num">${Math.round(toU(vol(a))).toLocaleString()}</div>${U()}</div></div>
  ${left?`<p class="note">${left} ${left===1?'set is':'sets are'} not done. Unfinished sets count as missed.</p>`:''}${prs.length?`<p class="note"><b>New best:</b> ${prs.map(esc).join(', ')}</p>`:''}
  <h3 style="margin-top:18px">Next time</h3><ul class="list">${ch.map(c=>`<li><div><b>${esc(c.e.name)}</b><span class="r">${say(c)}</span></div></li>`).join('')}</ul>
  ${diff?`<label class="field"><span>Keep today’s changes in my plan</span><input type="checkbox" id="keep"></label>`:''}<div style="height:12px"></div><button class="go" data-a="saveWorkout">Save workout</button>`);
}
const ask=(t,b,a,l)=>show(t,`<p style="margin-bottom:16px">${b}</p><button class="go" data-a="${a}">${l}</button>`);

/* ---------- backup ---------- */
const backupText=()=>JSON.stringify({app:'overload',v:1,exported:Date.now(),S,sessions});
// Reads a backup and rebuilds it field by field, so a damaged file cannot break the app.
function readBackup(text){
  let j;try{j=JSON.parse(text.trim())}catch{throw Error('That is not a complete backup. Copy the whole text and try again.')}
  if(j?.app!=='overload'||!j.S||!Array.isArray(j.sessions))throw Error('That is not a BK System backup.');
  const n=(v,d=0)=>Number.isFinite(+v)&&v!==null?+v:d, t=(v,m=80)=>String(v??'').slice(0,m), arr=v=>Array.isArray(v)?v:[], id=v=>t(v).replace(/[^\w-]/g,'');
  const item=i=>({ex:id(i.ex),sets:n(i.sets,3),lo:n(i.lo,5),hi:n(i.hi,5),rest:n(i.rest,90),main:!!i.main,...(i.note?{note:t(i.note,500)}:{}),...(i.log?{log:arr(i.log).map(l=>({kg:n(l.kg),reps:n(l.reps),done:!!l.done}))}:{})});
  const items=v=>arr(v).filter(i=>i&&i.ex).map(item), s=j.S, p=s.profile||{}, g=s.program;
  const custom=arr(s.custom).map(c=>({id:id(c.id),name:t(c.name,60),muscle:LIB.exercises.some(e=>e.muscle===c.muscle)?c.muscle:'core',pattern:'custom',equipment:[],start:0,incKg:2.5,incLb:5,mode:'weight',main:false,barbell:false,perHand:false,loadable:false,cue:'Your own exercise.'}));
  const pick=(v,ok,d)=>ok.includes(v)?v:d;
  return {sessions:j.sessions.filter(x=>x&&x.id&&n(x.start)).map(x=>({id:id(x.id),start:n(x.start),end:n(x.end,n(x.start)),name:t(x.name),items:items(x.items)})),
    S:{savedAt:n(s.savedAt),custom,deleted:arr(s.deleted).map(id),
      profile:{unit:pick(p.unit,['kg','lb'],'kg'),goal:pick(p.goal,Object.keys(LIB.goals),'muscle'),level:pick(p.level,['beginner','intermediate','advanced'],'beginner'),days:Math.min(7,Math.max(1,n(p.days,3))),minutes:n(p.minutes,45),equipment:arr(p.equipment).filter(k=>EQ[k]),style:pick(p.style,['auto','five','ppl','ul','full'],'auto'),sound:p.sound!==false},
      program:g&&arr(g.days).length?{name:t(g.name),style:t(g.style),goal:pick(g.goal,Object.keys(LIB.goals),'muscle'),minutes:n(g.minutes,45),weekdays:arr(g.weekdays).map(x=>n(x)).filter(x=>x>=0&&x<7),notes:[],next:n(g.next),days:g.days.map(d=>({name:t(d.name),items:items(d.items)}))}:null,
      lifts:Object.fromEntries(Object.entries(s.lifts||{}).map(([k,l])=>[id(k),{kg:n(l.kg),target:n(l.target,5),fails:n(l.fails),...(l.inc!=null?{inc:n(l.inc)}:{}),...(l.auto===false?{auto:false}:{})}])),
      active:s.active?{id:id(s.active.id),start:n(s.active.start,Date.now()),day:n(s.active.day,-1),name:t(s.active.name),items:items(s.active.items).map(i=>({...i,log:i.log||[]}))}:null,
      body:arr(s.body).map(b=>({t:n(b.t),kg:n(b.kg)})).filter(b=>b.t&&b.kg)}};
}
let incoming=null;
function offerRestore(text){
  const m=$('#rmsg');
  try{incoming=readBackup(text)}catch(e){incoming=null;if(m)m.textContent=e.message;return}
  const n=incoming.sessions.length;
  show('Restore this backup?',`<p>It has ${n} logged ${n===1?'workout':'workouts'}${incoming.S.program?` and the plan ${esc(incoming.S.program.name)}`:''}.</p><p style="margin:10px 0 16px">${S.program||sessions.length?'Your plan and weights here will be replaced. Workouts already logged here are kept.':'Everything will be ready to carry on.'}</p><button class="go" data-a="doRestore">Restore</button>`);
}

/* ---------- rest timer ---------- */
let awake;const stayOn=async()=>{try{if(S.active&&!awake)awake=await navigator.wakeLock.request('screen');awake?.addEventListener('release',()=>awake=null)}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)stayOn()});
let ac;const audio=()=>{try{ac??=new (window.AudioContext||webkitAudioContext)();ac.resume()}catch{}};
function beep(){navigator.vibrate?.([200,100,200]);if(!S.profile.sound||!ac)return;[0,.25,.5].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=i<2?660:990;g.gain.setValueAtTime(.25,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.22);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.24)})}
let coach=Math.floor(Math.random()*9);
const startRest=s=>{coach++;timer={end:Date.now()+s*1000,total:s};drawRest()};
function drawRest(){const r=$('#rest');if(!timer||!S.active){r.hidden=true;return}r.hidden=false;const nx=S.active.items.find(i=>i.log.some(l=>!l.done));r.innerHTML=`<div class="bar"></div><div class="row" style="margin-bottom:4px">${BK.face(coach)}<div class="say">${BK.crew[coach%3].lines[Math.floor(coach/3)%3]}</div></div><div class="row"><div class="grow"><div class="num" id="rt"></div><div class="sm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nx?'Next: '+esc(ex(nx.ex).name):'Last set done'}</div></div><button data-a="rest" data-n="-15">−15</button><button data-a="rest" data-n="15">+15</button><button data-a="skip">Skip</button></div>`;tick()}
function tick(){
  if(timer){const s=(timer.end-Date.now())/1000;if(s<=0){timer=null;$('#rest').hidden=true;beep()}else{const t=$('#rt');if(t){t.textContent=clock(Math.ceil(s));$('#rest .bar').style.width=Math.min(100,s/timer.total*100)+'%'}}}
  if(S.active&&view==='live'){const e=$('#elapsed');if(e)e.textContent=clock((Date.now()-S.active.start)/1000)}
}
setInterval(tick,250);

/* ---------- actions ---------- */
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0?n:null};
const stepKg=e=>S.lifts[e.id]?.inc||incKg(e,U());
function setAll(it,kg){it.log.forEach(l=>{if(!l.done)l.kg=kg});if(it.log.every(l=>l.done))it.log.forEach(l=>l.kg=kg)}
function complete(it,l){l.done=true;audio();stayOn();it.log.some(x=>!x.done)||S.active.items.some(i=>i.log.some(x=>!x.done))?startRest(it.rest):(timer=null,drawRest())}
function setOpt(k,v){
  const it=list()[sheet.i],e=ex(it.ex),l=lift(it); if(v==null)return;
  if(k==='sets'){v=Math.max(1,Math.min(12,Math.round(v)));if(it.log){while(it.log.length<v)it.log.push({...(it.log.at(-1)||setsFor(it)[0]),done:false});while(it.log.length>v&&!it.log.at(-1).done)it.log.pop()}else it.sets=v}
  if(k==='lo'){it.lo=Math.max(1,Math.round(v));it.hi=Math.max(it.hi,it.lo)}
  if(k==='hi'){it.hi=Math.max(1,Math.round(v));it.lo=Math.min(it.lo,it.hi)}
  if(k==='lo'||k==='hi'){const t=Math.min(it.hi,Math.max(it.lo,l.target||it.lo));l.target=t;it.log?.forEach(x=>{if(!x.done)x.reps=t})}
  if(k==='rest')it.rest=Math.max(0,Math.min(900,Math.round(v)));
  if(k==='kg'){l.kg=fromU(v);l.fails=0} if(k==='inc')l.inc=fromU(v);
}
const A={
  go(d){view=d.v;preview=null;render();scrollTo(0,0)},
  opt(d){let {k,v}=d;if(k==='unit'){S.profile.unit=v;if(S.program)Object.entries(S.lifts).forEach(([id,l])=>{l.kg=Engine.roundLoad(l.kg,ex(id),v);delete l.inc});save()}
    else if(k==='equipment'){const e=preview.o.equipment;preview.o.equipment=e.includes(v)?e.filter(x=>x!==v):[...e,v]}else preview.o[k]=/^\d+$/.test(v)?+v:v;
    if(preview){preview.o.unit=S.profile.unit;if(k!=='unit')preview.p=null}const y=scrollY;render();scrollTo(0,y)},
  usePlan(){const {o,p}=preview;const relevel=o.level!==S.profile.level&&!sessions.length;S.profile={...S.profile,...o};if(relevel)S.lifts={};S.program=clone(p);p.days.forEach(d=>d.items.forEach(i=>{const l=lift(i);l.target=Math.min(i.hi,Math.max(i.lo,l.target))}));preview=null;view='today';save();render();scrollTo(0,0)},
  rebuild(d){view='build';preview={o:{...S.profile,...(d.v?{style:d.v}:{})}};render();scrollTo(0,0)},
  start(d){if(S.active){view='live';return render()}audio();const i=+d.d,day=S.program.days[i];S.active={id:'s'+Date.now().toString(36),start:Date.now(),day:i,name:day?day.name:'Workout',items:day?day.items.map(it=>({...clone(it),log:setsFor(it)})):[]};openEdit.clear();view='live';save();render();scrollTo(0,0)},
  disc(d){const it=S.active.items[d.i],l=it.log[d.j];if(!l.done)complete(it,l);else if(l.reps>1)l.reps--;else{l.done=false;l.reps=lift(it).target||it.lo}save();render()},
  tick(d){const it=S.active.items[d.i],l=it.log[d.j];if(l.done)l.done=false;else complete(it,l);save();render()},
  kg(d){const it=S.active.items[d.i],l=it.log.find(x=>!x.done)||it.log.at(-1);if(!l)return;setAll(it,Math.max(0,l.kg+d.n*stepKg(ex(it.ex))));save();render()},
  skg(d){const it=S.active.items[d.i],l=it.log[d.j];l.kg=Math.max(0,l.kg+d.n*stepKg(ex(it.ex)));save();render()},
  srep(d){const l=S.active.items[d.i].log[d.j];l.reps=Math.max(0,l.reps+ +d.n);save();render()},
  delset(d){const it=S.active.items[d.i];if(it.log.length>1){it.log.splice(d.j,1);save();render()}},
  addset(d){const it=S.active.items[d.i];it.log.push({...it.log.at(-1),done:false});save();render()},
  edit(d){const i=+d.i;openEdit.has(i)?openEdit.delete(i):openEdit.add(i);render()},
  opts(d){sheet={i:+d.i,d:d.d!=null?+d.d:null};optsSheet()},
  o(d){const v=num($('#o-'+d.k).value),step=d.k==='rest'?15:d.k==='kg'?toU(stepKg(ex(list()[sheet.i].ex))):d.k==='inc'?(U()==='lb'?2.5:.5):1;setOpt(d.k,Math.max(0,(v||0)+d.n*step));save();const y=$('.sb').scrollTop;optsSheet();$('.sb').scrollTop=y},
  pick(d){q='';mf='';if(d.swap)sheet.swap=true;else sheet={d:d.d!=null?+d.d:null};pickSheet()},
  swap(d){q='';mf='';sheet={d:+d.d,i:+d.i,swap:true};pickSheet()},
  mf(d){mf=mf===d.v?'':d.v;pickSheet()},
  choose(d){const L=list(),e=ex(d.id),old=sheet.swap&&L[sheet.i],it=Engine.prescribe(e,plan().goal,old?old.main:false,1);if(old&&e.mode==='weight'&&ex(old.ex).mode==='weight'){it.lo=old.lo;it.hi=old.hi}if(old){it.sets=old.log?old.log.filter(l=>!l.done).length||1:old.sets;it.rest=old.rest}
    if(sheet.also)also().forEach(x=>{if(!x.items.some(i=>i.ex===it.ex))x.items=x.items.map(i=>i.ex===old.ex?{...it,sets:i.sets}:i)});
    if(sheet.d==null)it.log=setsFor(it);if(old&&!(old.log?.some(l=>l.done)))L[sheet.i]=it;else if(old){old.log=old.log.filter(l=>l.done);L.splice(sheet.i+1,0,it)}else L.push(it);openEdit.clear();if(view!=='build')save();const y=scrollY;close();scrollTo(0,y)},
  custom(){const n=$('#cname').value.trim();if(!n)return $('#cname').focus();const c={id:'c'+Date.now().toString(36),name:n.slice(0,60),muscle:$('#cmus').value,pattern:'custom',equipment:[],start:0,incKg:2.5,incLb:5,mode:'weight',main:false,barbell:false,perHand:false,loadable:false,cue:'Your own exercise.'};S.custom.push(c);A.choose({id:c.id})},
  move(d){const L=list(),j=sheet.i+ +d.n;if(j<0||j>=L.length)return;[L[sheet.i],L[j]]=[L[j],L[sheet.i]];sheet.i=j;openEdit.clear();save();close()},
  rm(){list().splice(sheet.i,1);openEdit.clear();save();close()},
  plates(d){const kg=+d.kg,p=plates(kg,U());show(w(kg),`<div style="margin-top:6px">${barbell(kg)}</div><p><b>Each side:</b> ${p.side.length?p.side.join(' + ')+' '+U():'nothing, just the bar'}</p>${p.left?`<p class="dim">${p.left} ${U()} per side cannot be made with standard plates.</p>`:''}<p class="dim">Bar is ${U()==='lb'?45:20} ${U()}.</p>`)},
  short(){show('How long do you have?',`<p class="dim">Drops the least important sets first and keeps your main lifts. You have about ${mins(remaining(S.active.items,ex))} min of work left.</p><div class="chips">${[5,10,15,20,30].map(m=>`<button data-a="trim" data-m="${m}">${m} min</button>`).join('')}</div>`)},
  trim(d){S.active.items=trim(S.active.items,d.m*60,ex);openEdit.clear();save();close()},
  finish(){sheet={};finishSheet()},
  saveWorkout(){const a=S.active,ch=sheet.ch;ch.forEach(c=>S.lifts[c.it.ex]=c.r.lift);
    if($('#keep')?.checked)S.program.days[a.day].items=a.items.map(({log,...i})=>({...clone(i),sets:log.length}));
    const s={id:a.id,start:a.start,end:Date.now(),name:a.name,items:clone(a.items.filter(i=>i.log.some(l=>l.done)))};sessions.push(s);if(ready)sesDoc(s.id).set(clone(s)).catch(()=>{});
    if(a.day>=0)S.program.next=(a.day+1)%S.program.days.length;S.active=null;timer=null;drawRest();view='today';sample=false;save();close();scrollTo(0,0)},
  cancel(){ask('Discard workout?','The sets you logged in this session will be lost.','discard','Discard workout')},
  discard(){S.active=null;timer=null;drawRest();view='today';save();close()},
  rest(d){if(timer){timer.end+=d.n*1000;timer.total=Math.max(timer.total,(timer.end-Date.now())/1000);tick()}},
  skip(){timer=null;drawRest()}, close,
  wd(d){const x=S.program.weekdays,n=+d.d;if(x.includes(n)&&x.length===1)return;S.program.weekdays=x.includes(n)?x.filter(k=>k!==n):[...x,n];save();render()},
  dayMenu(d){sheet={day:+d.d};show('Edit day',`<label for="dname">Name</label><input class="inp" id="dname" value="${esc(S.program.days[d.d].name)}" style="margin:6px 0 14px"><div class="row wrap"><button class="ghost" data-a="nextDay">Do this one next</button>${S.program.days.length>1?'<button class="ghost danger" data-a="rmDay">Remove day</button>':''}</div>`)},
  nextDay(){S.program.next=sheet.day;save();close()},
  rmDay(){S.program.days.splice(sheet.day,1);S.program.next=0;save();close()},
  addDay(){S.program.days.push({name:'New workout',items:[]});save();sheet={d:S.program.days.length-1};A.pick({d:sheet.d})},
  sample(){sample=!sample;render();scrollTo(0,0)},
  hist(d){const s=(sample?sampleCache:sessions).find(x=>x.id===d.id);sheet={id:d.id};show(s.name,`<p class="dim">${fmt(s.start)}, ${mins((s.end-s.start)/1000)} min, ${Math.round(toU(vol(s))).toLocaleString()} ${U()} lifted</p><ul class="list" style="margin-top:8px">${s.items.map(i=>{const e=ex(i.ex);return `<li><div><b>${esc(e.name)}</b><span class="r">${i.log.filter(l=>l.done).map(l=>`${loaded(e)&&l.kg?nf(toU(l.kg))+'×':''}${l.reps}`).join('<br>')}</span></div></li>`}).join('')}</ul>${sample?'':'<button class="txt danger" data-a="delHist">Delete this workout</button>'}`)},
  delHist(){const id=sheet.id;sessions=sessions.filter(s=>s.id!==id);S.deleted=[...(S.deleted||[]),id];if(ready)sesDoc(id).delete().catch(()=>{});save();close()},
  async backup(){const text=backupText(),say=m=>{const b=$('#bmsg');if(b)b.textContent=m};
    if(SOLO){const d=new Date(),name=`bk-system-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,f=new File([text],name,{type:'application/json'});
      try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return say('Backup saved.')}}catch(e){if(e.name==='AbortError')return}
      const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return say('Backup downloaded.')}
    try{await navigator.clipboard.writeText(text);say(`Copied ${sessions.length} ${sessions.length===1?'workout':'workouts'} and your plan. In the standalone app, choose Restore your data and paste.`)}
    catch{show('Copy your data',`<p>Select all of this text and copy it.</p><textarea class="inp" id="rawb" readonly style="height:220px;margin-top:10px">${esc(text)}</textarea>`);$('#rawb').select()}},
  restore(){show('Restore your data',`<p>Paste the text you copied, or choose a backup file.</p><textarea class="inp" id="rtext" style="height:130px;margin-top:10px" placeholder="Paste here" aria-label="Backup text"></textarea><p class="sm danger" id="rmsg" role="alert" style="margin:8px 0"></p><button class="go" data-a="readPaste">Continue</button><label class="field" style="display:block;margin-top:16px">Or choose a file<input type="file" id="rfile" accept=".json,application/json,text/plain" style="display:block;margin-top:8px;width:100%"></label>`)},
  readPaste(){offerRestore($('#rtext').value)},
  doRestore(){if(!incoming)return;const b=incoming;incoming=null;const have=new Set(b.sessions.map(s=>s.id)),del=new Set(S.deleted||[]);b.sessions.forEach(s=>del.delete(s.id));
    sessions=[...b.sessions,...sessions.filter(s=>!have.has(s.id))].sort((x,y)=>x.start-y.start);S={...S,...b.S,deleted:[...del]};if(ready)b.sessions.forEach(s=>sesDoc(s.id).set(clone(s)).catch(()=>{}));
    timer=null;drawRest();preview=null;sample=false;view=S.program?'today':'build';save();close();scrollTo(0,0)},
  body(){const v=num($('#bw').value);if(!v)return;S.body=[...S.body.filter(b=>sday(b.t)!==sday(Date.now())),{t:Date.now(),kg:fromU(v)}];save();render()},
  reset(){ask('Erase everything?','Your plan, weights and every logged workout will be deleted. This cannot be undone.','wipe','Erase everything')},
  wipe(){const ids=sessions.map(s=>s.id);if(ready)ids.forEach(i=>sesDoc(i).delete().catch(()=>{}));sessions=[];S={...S,program:null,lifts:{},custom:[],active:null,body:[],deleted:[...(S.deleted||[]),...ids]};view='build';preview=null;save();close()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset)});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset,v=num(t.value);
  if(t.id==='liftsel'){chartLift=t.value;const y=scrollY;render();scrollTo(0,y)}
  else if(t.id==='rfile'){t.files[0]?.text().then(offerRestore)}
  else if(t.id==='also')sheet.also=t.checked;
  else if(t.id==='snd'){S.profile.sound=t.checked;save()}
  else if(t.id==='auto'){lift(list()[sheet.i]).auto=t.checked;save()}
  else if(t.id==='note'){list()[sheet.i].note=t.value.trim();save()}
  else if(t.id==='dname'){S.program.days[sheet.day].name=t.value.trim()||'Workout';save();render()}
  else if(d.c==='o'){setOpt(d.k,v);save();setTimeout(()=>{if(sheet&&!sheet.swap&&dlg.open&&$('#o-sets'))optsSheet()},150)}
  else if(d.c){const it=S.active.items[d.i];if(v!=null){if(d.c==='kg')setAll(it,fromU(v));if(d.c==='skg')it.log[d.j].kg=fromU(v);if(d.c==='srep')it.log[d.j].reps=Math.round(v)}save();setTimeout(render,150)}
});
document.addEventListener('focusin',e=>{if(e.target.matches('.step input'))e.target.select()});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;pickSheet();const i=$('#q');i.focus();i.setSelectionRange(q.length,q.length)}});
window.claude?.hot?.snapshot?.(()=>({view:view==='build'?'today':view}));
const boot=d=>{if(d?.view)view=d.view;else if(S.active)view='live';
  const link=connect(); if(S.savedAt||!window.claude?.use)return render();
  Promise.race([link,new Promise(r=>setTimeout(r,10000))]).then(render)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
addEventListener('claude:export',e=>{const all=sessions.slice().reverse();e.detail.setRows('#hist',all.map(s=>({Workout:s.name,Date:fmt(s.start),Sets:nsets(s),Exercises:s.items.map(i=>`${ex(i.ex).name}: ${i.log.filter(l=>l.done).map(l=>`${w(l.kg)} × ${l.reps}`).join(', ')}`).join('; ')})))});
}
