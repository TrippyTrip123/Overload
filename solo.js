const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'),A=require('assert'),http=require('http'),fs=require('fs'),path=require('path');
const T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0].replace('/app/','')||'index.html';const p=path.join(__dirname,'dist',path.basename(f));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(fs.readFileSync(p))});
(async()=>{await new Promise(r=>srv.listen(0,r));const url=`http://localhost:${srv.address().port}/app/`;const b=await chromium.launch(),errs=[],ext=[];
const ctx=async o=>{const c=await b.newContext({viewport:{width:390,height:844},locale:'en-GB',hasTouch:true,...o});const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(!r.url().startsWith('http://localhost')&&!/^(data|blob|file)/.test(r.url())&&!r.url().includes('fonts.g'))ext.push(r.url())});return [c,p]};
// 1. log two workouts in the Claude version, copy the data
const [c0,p0]=await ctx({permissions:['clipboard-read','clipboard-write']});await p0.route(/fonts\./,r=>r.abort());
await p0.goto('file://'+__dirname+'/proto/index.html');await p0.click('[data-a=usePlan]');
for(let n=0;n<2;n++){await p0.click('.hero [data-a=start]');const k=await p0.locator('.disc').count();for(let i=0;i<k;i++)await p0.click('.disc >> nth='+i);await p0.click('[data-a=finish]');await p0.click('[data-a=saveWorkout]')}
await p0.click('nav [data-v=more]');
await p0.evaluate(()=>{window.__c='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__c=t}}})});
await p0.click('[data-a=backup]');await p0.waitForTimeout(100);const text=await p0.evaluate(()=>window.__c);console.log(await p0.textContent('#bmsg'),text.length);
// 2. fresh standalone app, bad paste, then restore
const [c,p]=await ctx({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)'});await p.goto(url);await p.waitForSelector('[data-k=days]');A((await p.textContent('#app')).includes('Add to Home Screen'));
await p.screenshot({path:'/tmp/p-first.png'});
await p.click('[data-a=restore]');await p.fill('#rtext',text.slice(0,200));await p.click('[data-a=readPaste]');A((await p.textContent('#rmsg')).includes('not a complete'));
await p.fill('#rtext',text);await p.click('[data-a=readPaste]');await p.click('[data-a=doRestore]');
await p.click('nav [data-v=progress]');A.equal(await p.textContent('.stats .num'),'2');
const same=await p.evaluate(()=>JSON.parse(localStorage['overload-v1'])),orig=JSON.parse(text);A.deepEqual(same.sessions.map(s=>[s.id,s.items]),orig.sessions.map(s=>[s.id,s.items]));A.deepEqual(same.S.lifts,orig.S.lifts);A.deepEqual(same.S.program.days,orig.S.program.days);
// 3. offline: reload, train, reload again
await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(400);await new Promise(r=>{srv.closeAllConnections();srv.close(r)});await c.setOffline(true);
await p.reload();await p.waitForSelector('.hero');await p.click('.hero [data-a=start]');await p.click('.disc >> nth=0');await p.click('[data-a=finish]');await p.click('[data-a=saveWorkout]');await p.reload();
await p.click('nav [data-v=progress]');A.equal(await p.textContent('.stats .num'),'3');
A(await p.evaluate(()=>document.fonts.check('700 20px "Barlow Condensed"')&&[...document.fonts].some(f=>f.status==='loaded')));await p.screenshot({path:'/tmp/p-prog.png'});
// 4. backup file and hostile backup
await p.click('nav [data-v=more]');const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=backup]')]);console.log(d.suggestedFilename());
await p.click('[data-a=restore]');const bad=JSON.parse(text);bad.sessions[0].items[0].log[0].reps='<img src=x onerror=window.pwn=1>';bad.sessions[0].name='<img src=x onerror=window.pwn=1>';await p.setInputFiles('#rfile',{name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});await p.click('[data-a=doRestore]');await p.click('nav [data-v=progress]');A.equal(await p.textContent('.stats .num'),'3');A(!await p.evaluate(()=>window.pwn));
A.deepEqual(errs,[]);A.deepEqual(ext,[]);console.log('standalone passed');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
