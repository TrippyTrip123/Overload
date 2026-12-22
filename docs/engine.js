// Training engine: plan generation, time estimates and progression.
// Pure functions with no screen code, so the iOS app can mirror them exactly.
(function(root){
const LIB=root.LIB||require('./library.js');
const EX=Object.fromEntries(LIB.exercises.map(e=>[e.id,e]));
const LB=0.45359237, clone=x=>JSON.parse(JSON.stringify(x));

/* ---------- time ---------- */
const GENERAL_WARMUP=120, SETUP=75, WARMSET=40;
function workSecs(item,ex){ if(ex.mode==='time')return item.hi; const r=(item.lo+item.hi)/2; return r*3.5*(ex.perHand&&ex.id==='dbrow'?2:1)+8; }
function warmupCount(item){ return item.main?(item.lo<=6?2:1):0; }
function itemSecs(item,ex,sets=item.sets){ return sets<=0?0:SETUP+warmupCount(item)*WARMSET+sets*workSecs(item,ex)+(sets-1)*item.rest; }
function daySecs(day,get=id=>EX[id]){ return day.items.length?GENERAL_WARMUP+day.items.reduce((s,i)=>s+itemSecs(i,get(i.ex)),0):0; }

/* ---------- plan generation ---------- */
const has=(ex,eq)=>ex.equipment.every(q=>eq.includes(q));
const FALLBACK={vpull:['vpull','hpull'],hpull:['hpull','vpull'],lunge:['lunge','squat'],hinge:['hinge'],vpush:['vpush','hpush'],biceps:['biceps'],latraise:['latraise','vpush'],fly:['fly','hpush']};
const HARD=new Set(['pullup','chinup','dips','hanging','pikehigh']); // offered to beginners only when nothing else fits
function pick(pattern,eq,usedWeek,usedDay,level){
  for(const p of FALLBACK[pattern]||[pattern]){
    const c=LIB.exercises.filter(e=>e.pattern===p&&has(e,eq)&&!usedDay.has(e.id));
    if(!c.length)continue;
    // Prefer weighted versions whenever the equipment allows one.
    const w=c.filter(e=>e.equipment.length); let pool=w.length?w:c;
    if(level==='beginner'){const easy=pool.filter(e=>!HARD.has(e.id));if(easy.length)pool=easy;}
    return pool.slice().sort((a,b)=>(usedWeek[a.id]||0)-(usedWeek[b.id]||0))[0];
  }
  return null;
}
function prescribe(ex,goal,main,restScale){
  const g=LIB.goals[goal], [s,lo,hi,rest]=main?g.main:g.acc;
  const r={ex:ex.id,sets:s,lo,hi,rest:Math.max(30,Math.round(rest*restScale/15)*15),main:!!main};
  if(ex.mode==='time'){r.lo=30;r.hi=60;r.rest=Math.min(r.rest,60);}
  else if(ex.mode==='reps'){ if(ex.loadable){r.lo=5;r.hi=10;} else {r.lo=8;r.hi=20;} r.rest=Math.min(r.rest,90); }
  return r;
}
const restScaleFor=m=>m<=25?.6:m<=35?.7:m<=45?.85:1;

function buildDay(tplKey,o,usedWeek){
  const t=LIB.templates[tplKey], scale=restScaleFor(o.minutes), budget=o.minutes*60, usedDay=new Set(), cand=[];
  for(const slot of t.slots){
    const ex=pick(slot,o.equipment,usedWeek,usedDay,o.level); if(!ex)continue;
    usedDay.add(ex.id);
    const item=prescribe(ex,o.goal,ex.main&&cand.filter(c=>c.main).length<(o.minutes>=60?3:2),scale);
    item.max=item.sets+(o.level==='advanced'||o.minutes>=75?1:0);
    cand.push(item);
  }
  const day={name:t.name,items:[]};
  // 1. Add exercises in priority order at a minimum useful dose.
  for(const c of cand){
    const it={...c,sets:Math.min(c.sets,c.main&&o.minutes>25?3:2)};
    day.items.push(it);
    if(daySecs(day)>budget&&day.items.length>2){day.items.pop();break;}
    if(day.items.length>=(o.minutes<=25?4:o.minutes<=35?5:o.minutes<=50?6:8))break;
  }
  // 2. Spend what is left on more sets, main lifts first.
  let grew=true;
  while(grew){grew=false;for(const it of day.items){ if(it.sets>=it.max)continue; it.sets++; if(daySecs(day)>budget)it.sets--; else grew=true; }}
  // 3. Very short sessions: shorten rests until the session fits.
  while(daySecs(day)>budget&&day.items.some(i=>i.rest>45))day.items.forEach(i=>i.rest=Math.max(45,i.rest-15));
  day.items.forEach(i=>{delete i.max;usedWeek[i.ex]=(usedWeek[i.ex]||0)+1;});
  return day;
}
function buildFive(o){
  const budget=o.minutes*60, notes=[];
  const mk=(name,ids)=>{
    const used=new Set(), day={name,items:[]};
    for(const id of ids){
      let ex=EX[id]; if(!has(ex,o.equipment)){ex=pick(ex.pattern,o.equipment,{},used,o.level);notes.push(`${EX[id].name} swapped for ${ex.name} to match your equipment.`);}
      used.add(ex.id);
      const it={ex:ex.id,sets:id==='deadlift'?1:5,lo:5,hi:5,rest:180,main:true};
      if(ex.mode==='reps'){it.lo=8;it.hi=20;it.rest=90;}
      day.items.push(it);
    }
    const n=day.items;
    while(daySecs(day)>budget&&n.some(i=>i.rest>120))n.forEach(i=>i.rest=Math.max(120,i.rest-15));
    while(daySecs(day)>budget&&n.some(i=>i.sets>3)){const m=n.reduce((a,b)=>b.sets>=a.sets?b:a);m.sets--;}
    while(daySecs(day)>budget&&n.some(i=>i.rest>75))n.forEach(i=>i.rest=Math.max(75,i.rest-15));
    if(daySecs(day)>budget&&n.length>2)n.pop();
    for(const p of LIB.fiveByFive.extra){
      const ex=pick(p,o.equipment,{},used,o.level); if(!ex)continue;
      const it=prescribe(ex,'strength',false,1); n.push(it);
      if(daySecs(day)>budget){n.pop();break;} used.add(ex.id);
    }
    return day;
  };
  const days=[mk('Workout A',LIB.fiveByFive.A),mk('Workout B',LIB.fiveByFive.B)];
  if(days.some(d=>d.items[0].sets<5))notes.push('Trimmed from 5 sets so it fits your time. Give it 60 minutes for the full 5×5.');
  if(days.some(d=>d.items.filter(i=>i.main).length<3))notes.push('One lift per day was dropped to fit your time.');
  if(o.days>3)notes.push('5×5 is designed for 3 days a week. More than that leaves little recovery between squats.');
  return {days,notes:[...new Set(notes)]};
}
function autoStyle(o){ return o.days<=3?'full':o.days===4?'ul':o.days===5?'hybrid':'ppl'; }
const STYLE_NAMES={five:'5×5 Strength',ppl:'Push Pull Legs',ul:'Upper Lower',full:'Full Body',hybrid:'Upper Lower + Push Pull Legs'};
const WEEKDAYS={1:[1],2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,5,6],6:[1,2,3,4,5,6],7:[0,1,2,3,4,5,6]};
function buildProgram(o){
  const style=o.style==='auto'?autoStyle(o):o.style;
  let days,notes=[];
  if(style==='five')({days,notes}=buildFive(o));
  else{
    let keys=LIB.splits[style];
    if(style==='ppl'&&o.days<=3)keys=keys.slice(0,3);
    if(style==='ul'&&o.days<=2)keys=keys.slice(0,2);
    const used={}; days=keys.map(k=>buildDay(k,o,used));
    if(style==='ppl'&&o.days<3)notes.push('With fewer than 3 days, each muscle is trained less than once a week. Full body would suit you better.');
  }
  const mean=days.reduce((s,d)=>s+daySecs(d),0)/days.length/60;
  if(mean<o.minutes*.75)notes.push('This plan needs less time than you have. Add exercises to any day if you want more.');
  return {name:STYLE_NAMES[style],style,goal:style==='five'?'strength':o.goal,minutes:o.minutes,weekdays:WEEKDAYS[o.days],days,notes,next:0};
}

/* ---------- weights ---------- */
const barKg=unit=>unit==='lb'?45*LB:20;
const incKg=(ex,unit)=>unit==='lb'?ex.incLb*LB:ex.incKg;
function roundLoad(kg,ex,unit,inc){
  const step=unit==='lb'?(ex.barbell?5:ex.incLb||5):(ex.barbell?2.5:ex.incKg||2.5), v=unit==='lb'?kg/LB:kg;
  let r=Math.round(v/step)*step; if(ex.barbell)r=Math.max(unit==='lb'?45:20,r);
  r=Math.max(0,r); return unit==='lb'?r*LB:r;
}
const LEVEL={beginner:1,intermediate:1.8,advanced:2.6};
function newLift(ex,item,level,unit){
  const base=ex.barbell&&item.lo===5&&level==='beginner'?ex.start:ex.start*(LEVEL[level]||1);
  return {kg:ex.start?roundLoad(base,ex,unit):0,target:item.lo,fails:0};
}
const PLATES={kg:[25,20,15,10,5,2.5,1.25],lb:[45,35,25,10,5,2.5]};
function plates(kg,unit){
  let side=((unit==='lb'?kg/LB:kg)-(unit==='lb'?45:20))/2; const out=[];
  for(const p of PLATES[unit])while(side>=p-.01){out.push(p);side-=p;}
  return {side:out,left:Math.max(0,Math.round(side*100)/100)};
}
function warmups(kg,ex,unit){
  const bar=ex.barbell?barKg(unit):0; if(!kg||kg<bar*1.25)return [];
  const out=ex.barbell?[{kg:bar,reps:8}]:[];
  for(const [f,r] of [[.5,5],[.75,3]]){const w=roundLoad(kg*f,ex,unit);if(w>(out.at(-1)?.kg||0)&&w<kg)out.push({kg:w,reps:r});}
  return out;
}

/* ---------- progression ---------- */
// sets: [{kg,reps,done}] as left at the end of the session.
// Returns the next lift state plus what changed, so the app can explain itself.
function progress(lift,item,ex,sets,unit){
  const done=sets.filter(s=>s.done); if(!done.length)return {lift:clone(lift),change:'skipped'};
  if(lift.auto===false)return {lift:{...lift,kg:done.at(-1).kg},change:'manual'};
  const count={}; done.forEach(s=>count[s.kg]=(count[s.kg]||0)+1);
  const kg=done.map(s=>s.kg).sort((a,b)=>count[b]-count[a]||b-a)[0];
  const inc=lift.inc??incKg(ex,unit), all=done.length===sets.length, min=Math.min(...done.map(s=>s.reps));
  const n={...lift,kg,fails:0}, weighted=ex.mode==='weight'||ex.loadable;
  if(all&&min>=item.hi&&weighted){ n.kg=kg+inc; n.target=item.lo; return {lift:n,change:'up',inc}; }
  if(all&&min>=item.lo){
    const step=ex.mode==='time'?5:1; n.target=weighted?Math.min(item.hi,min+step):min+step;
    return {lift:n,change:'reps'};
  }
  n.fails=(lift.fails||0)+1; n.target=item.lo;
  if(n.fails>=3&&kg>0){ n.fails=0; n.kg=Math.min(kg,roundLoad(kg*.9,ex,unit)); return {lift:n,change:'deload'}; }
  return {lift:n,change:'repeat'};
}
const e1rm=(kg,reps)=>reps<1?0:reps===1?kg:kg*(1+Math.min(reps,12)/30);

/* ---------- running short on time ---------- */
// Seconds of work left in a live session.
function remaining(items,get=id=>EX[id]){
  return items.reduce((t,it)=>{const left=it.log.filter(s=>!s.done).length;if(!left)return t;const started=left<it.log.length;
    return t+(started?left*(workSecs(it,get(it.ex))+it.rest):itemSecs(it,get(it.ex),left));},0);
}
// Remove unfinished sets, least important first, until the rest fits.
function trim(items,secs,get){
  const x=clone(items), open=i=>i.log.filter(s=>!s.done).length;
  const cut=i=>{for(let k=i.log.length-1;k>=0;k--)if(!i.log[k].done){i.log.splice(k,1);return;}};
  let guard=200;
  while(remaining(x,get)>secs&&guard--){
    const o=x.filter(open); if(o.length===1&&open(o[0])===1)break;
    const extra=o.filter(i=>!i.main&&i.log.length>2).at(-1)||o.filter(i=>i.main&&i.log.length>3).at(-1);
    if(extra){cut(extra);continue;}
    const last=o.at(-1); if(o.length===1){cut(last);continue;}
    last.log=last.log.filter(s=>s.done);
  }
  return x.filter(i=>i.log.length);
}
const api={LIB,EX,LB,buildProgram,daySecs,itemSecs,newLift,plates,warmups,progress,e1rm,remaining,trim,roundLoad,barKg,incKg,pick,has,autoStyle,STYLE_NAMES,prescribe,clone};
root.Engine=api; if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
