const E=require('./proto/engine.js'),A=require('assert');
const eqs={gym:['bb','db','bench','cable','machine','bar'],home:['bb','bench'],db:['db','bench'],none:[]};
let n=0,over=[],thin=[];
for(const [k,equipment] of Object.entries(eqs))for(const goal of ['strength','muscle','fitness'])for(const level of ['beginner','advanced'])for(let days=1;days<=7;days++)for(const minutes of [20,30,45,60,75,90])for(const style of ['auto','five','ppl','ul','full']){
 const p=E.buildProgram({goal,days,minutes,level,equipment,style});n++;
 for(const d of p.days){const m=E.daySecs(d)/60;if(m>minutes)over.push([k,goal,minutes,style,d.name,m.toFixed(1)]);if(d.items.length<3)thin.push([k,goal,minutes,style,d.name,d.items.length].join());
  A(new Set(d.items.map(i=>i.ex)).size===d.items.length,'dup');for(const i of d.items)A(E.has(E.EX[i.ex],equipment));}
}
console.log(n,'plans; over',over.length,over.slice(0,5),'thin',thin.length,[...new Set(thin)].slice(0,12));
const show=(o)=>{const p=E.buildProgram({goal:'muscle',level:'beginner',equipment:eqs.gym,style:'auto',...o});console.log('\n'+p.name,JSON.stringify(o),p.notes);p.days.forEach(d=>console.log(' ',d.name,(E.daySecs(d)/60).toFixed(0)+'m',d.items.map(i=>`${E.EX[i.ex].name} ${i.sets}x${i.lo}-${i.hi} r${i.rest}`).join(' | ')))};
show({days:6,minutes:30});show({days:3,minutes:60,style:'five'});show({days:3,minutes:30,style:'five'});show({days:4,minutes:90});show({days:3,minutes:20,equipment:[]});
// progression
const bench=E.EX.bench,it={sets:3,lo:5,hi:5},S=(r,kg=60)=>r.map(x=>({kg,reps:x,done:true}));
let r=E.progress({kg:60,target:5,fails:0},it,bench,S([5,5,5]),'kg');A.equal(r.lift.kg,62.5);A.equal(r.change,'up');
r={lift:{kg:60,target:5,fails:0}};for(let i=0;i<3;i++)r=E.progress(r.lift,it,bench,S([5,4,3]),'kg');A.equal(r.change,'deload');A.equal(r.lift.kg,55);
const d={sets:3,lo:8,hi:12};r=E.progress({kg:60,target:8,fails:0},d,bench,S([10,9,9]),'kg');A.equal(r.lift.target,10);A.equal(r.change,'reps');
r=E.progress({kg:60,target:12,fails:0},d,bench,S([12,12,12]),'kg');A.equal(r.lift.kg,62.5);A.equal(r.lift.target,8);
r=E.progress({kg:60,target:8,fails:0},d,bench,[...S([12,12]),{kg:60,reps:12,done:false}],'kg');A.equal(r.change,'repeat');
r=E.progress({kg:60,target:5,fails:0},it,bench,S([5,5,5],65),'kg');A.equal(r.lift.kg,67.5);
r=E.progress({kg:0,target:20,fails:0},{sets:3,lo:8,hi:20},E.EX.pushup,S([22,21,20],0),'kg');A.equal(r.lift.target,21);
A.equal(E.progress({kg:1,target:5},it,bench,[{done:false}],'kg').change,'skipped');
A.deepEqual(E.plates(100,'kg').side,[25,15]);A.deepEqual(E.plates(135*E.LB,'lb').side,[45]);
const lb=E.progress({kg:135*E.LB,target:5,fails:0},it,bench,S([5,5,5],135*E.LB),'lb');A(Math.abs(lb.lift.kg/E.LB-140)<1e-9);
const p=E.buildProgram({goal:'muscle',days:6,minutes:60,level:'beginner',equipment:eqs.gym,style:'auto'});
const live=p.days[0].items.map(i=>({...i,log:Array.from({length:i.sets},()=>({kg:20,reps:i.lo,done:false}))}));live[0].log[0].done=true;
const t=E.trim(live,15*60);A(E.remaining(t)<=900);A(t[0].log[0].done);console.log('trim',(E.remaining(live)/60).toFixed(0),'->',(E.remaining(t)/60).toFixed(0),t.map(i=>i.ex+i.log.length).join(' '));
console.log('all checks passed');
