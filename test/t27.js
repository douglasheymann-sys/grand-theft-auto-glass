const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
// install gag
await p.evaluate(()=>{game.active='dad';const c=cars.find(c=>!c.driver&&c.windshield&&!c.isVan&&c.type==='sedan');c.windshield=false;createJob(c,false);startInstall(jobs[jobs.length-1])});
await p.waitForTimeout(400);await p.screenshot({path:'gag.png'});await p.evaluate(()=>{game.mini=null});
// doug & dad
await p.evaluate(()=>{const d=P.dad.car||P.dad;d.x=P.doug.x+60;d.y=P.doug.y;game.ddCD=0});await p.waitForTimeout(3000);await p.screenshot({path:'dougdad.png'});
console.log('dd',await p.evaluate(()=>bubbles.map(b=>b.text)));
await p.evaluate(()=>{gameOver(true,'doug')});
for(const s of [2,4.5,8.5,12.5,15.5,18.8,21]){await p.waitForTimeout(s*1000-(await p.evaluate(()=>window.__last||0)));await p.evaluate(x=>window.__last=x*1000,s);
  const el=await p.$('#beach');await el.screenshot({path:'beach_'+s+'.png'})}
console.log(errs);await b.close()})();
