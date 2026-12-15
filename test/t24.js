const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,c] of [['ph',{...devices['iPhone 13']}],['pc',{viewport:{width:1280,height:800}}],['ls',{...devices['iPhone 13 landscape']}]]){
const p=await (await b.newContext(c)).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);await p.screenshot({path:'title_'+n+'.png'});
const vis=await p.evaluate(()=>{const r=document.getElementById('play').getBoundingClientRect();return r.bottom<=innerHeight});console.log(n,'play visible',vis,errs)}
await b.close()})();
