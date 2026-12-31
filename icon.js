// Draws the app icons from the logo in proto/brand.js.
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'),fs=require('fs');
const BK=new Function(fs.readFileSync(__dirname+'/proto/brand.js','utf8')+';return BK')();
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" style="display:block;width:100vw;height:100vh"><rect width="200" height="200" fill="#ff4f7b"/><circle cx="100" cy="100" r="82" fill="#ffe27a"/><g transform="translate(34 55) scale(.88)">${BK.mark('#fff')}</g></svg>`;
for(const s of [180,192,512]){await p.setViewportSize({width:s,height:s});await p.setContent('<style>body{margin:0}</style>'+svg);await p.screenshot({path:__dirname+`/standalone/icon-${s}.png`})}await b.close()})();
