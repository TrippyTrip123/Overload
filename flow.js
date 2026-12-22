const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'),A=require('assert');
// Stand-in for the account storage, shared between two "devices".
const store={};
const mock=()=>{const f=(m,...a)=>window.__db(m,...a);window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:n==='db'?{doc:p=>({get:async()=>{const v=await f('get',p);return{exists:v!=null,data:()=>v,metadata:{}}},set:v=>f('set',p,v),delete:()=>f('del',p)}),collection:p=>({get:async()=>({docs:(await f('list',p)).map(v=>({data:()=>v}))})})}:null}};
(async()=>{const b=await chromium.launch();const errs=[];
const dev=async(o={})=>{const c=await b.newContext({viewport:{width:360,height:780},hasTouch:true,locale:'en-US',...o});const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));
 await p.exposeFunction('__db',(m,k,v)=>m==='get'?store[k]??null:m==='set'?void(store[k]=v):m==='del'?void delete store[k]:Object.keys(store).filter(x=>x.startsWith(k+'/')).map(x=>store[x]));
 await p.addInitScript(mock);await p.route(/fonts\./,r=>r.abort());await p.goto('file://'+__dirname+'/proto/index.html');await p.waitForSelector('[data-a]');return p};
let p=await dev({colorScheme:'dark'});
await p.click('[data-k=style][data-v=five]');await p.click('[data-k=minutes][data-v="60"]');await p.click('[data-a=usePlan]');
for(let n=0;n<3;n++){await p.click('.hero [data-a=start]');const k=await p.locator('.disc').count();for(let i=0;i<k;i++)await p.click('.disc >> nth='+i);if(!n)await p.screenshot({path:'/tmp/f-live.png'});await p.click('[data-a=finish]');if(!n)await p.screenshot({path:'/tmp/f-fin.png'});await p.click('[data-a=saveWorkout]');}
await p.waitForTimeout(900);
const st=store['data/users/u1/state'];console.log('squat lb after 3:',st.lifts.squat.kg/.45359237,'bench',st.lifts.bench.kg/.45359237);A(Math.abs(st.lifts.squat.kg/.45359237-60)<.01);A(Math.abs(st.lifts.bench.kg/.45359237-55)<.01);
let q=await dev();await q.waitForTimeout(500);A.equal(await q.textContent('.hero h1'),'Workout B');
await q.click('nav [data-v=progress]');A.equal(await q.textContent('.stats .num'),'3');
await q.click('[data-a=hist] >> nth=0');await q.click('[data-a=delHist]');await q.waitForTimeout(700);await p.reload();await p.waitForTimeout(800);await p.click('nav [data-v=progress]');A.equal(await p.textContent('.stats .num'),'2');
await p.click('nav [data-v=more]');await p.click('[data-a=reset]');await p.click('[data-a=wipe]');await p.waitForTimeout(700);A.equal(Object.keys(store).filter(k=>k.includes('sessions')).length,0);
await p.click('[data-k=equipment][data-v=bb]');await p.click('[data-a=usePlan]');await p.click('nav [data-v=progress]');await p.click('[data-a=sample]');await p.screenshot({path:'/tmp/f-prog.png',fullPage:true});
await p.click('nav [data-v=plan]');await p.click('[data-a=pick] >> nth=0');await p.fill('#q','zercher');await p.fill('#cname','<b>Zercher</b> squat');await p.click('[data-a=custom]');A((await p.textContent('#app')).includes('<b>Zercher</b> squat'));
for(const v of ['today','plan','progress','more']){await p.click(`nav [data-v=${v}]`);A(await p.evaluate(()=>document.documentElement.scrollWidth)<=360,v)}
// swapping in the plan
await p.click('nav [data-v=plan]');await p.click('[data-a=rebuild][data-v=five]');await p.click('[data-k=equipment][data-v=bb]');
await p.click('[data-a=swap] >> nth=0');A(await p.locator('#also').count());await p.click('[data-a=choose][data-id=legpress]');A((await p.textContent('.card >> nth=0')).includes('Leg press'));A((await p.textContent('.card >> nth=1')).includes('Barbell back squat'));
await p.screenshot({path:'/tmp/w-build.png'});await p.click('[data-a=usePlan]');A((await p.textContent('#app')).includes('Leg press'));
await p.click('[data-a=swap] >> nth=1');await p.screenshot({path:'/tmp/w-pick.png'});await p.click('[data-a=choose] >> nth=0');await p.screenshot({path:'/tmp/w-today.png',fullPage:true});
await p.click('nav [data-v=plan]');await p.click('[data-a=swap][data-d="1"][data-i="0"]');await p.click('[data-a=choose][data-id=frontsquat]');await p.screenshot({path:'/tmp/w-plan.png'});
await p.waitForTimeout(700);await p.reload();await p.waitForTimeout(500);const tx=await p.textContent('#app');A(tx.includes('Leg press')&&!tx.includes('Barbell bench press'));
const pd=store['data/users/u1/state'].program.days;A.equal(pd[1].items[0].ex,'frontsquat');
await p.click('.hero [data-a=start]');A((await p.textContent('.card >> nth=0')).includes('Leg press'));await p.click('[data-a=cancel]');await p.click('[data-a=discard]');
await p.click('nav [data-v=plan]');await p.click('[data-a=swap][data-d="0"][data-i="0"]');await p.click('[data-a=choose][data-id=frontsquat]');await p.click('[data-a=swap][data-d="0"][data-i="0"]');await p.check('#also');await p.click('[data-a=mf][data-v=quads]');await p.click('[data-a=choose][data-id=goblet]');await p.waitForTimeout(600);
const pe=store['data/users/u1/state'].program.days;A.equal(pe[0].items[0].ex,'goblet');A.equal(pe[1].items[0].ex,'goblet');
A(await p.evaluate(()=>document.documentElement.scrollWidth)<=360);A.deepEqual(errs,[]);console.log('flow passed');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
