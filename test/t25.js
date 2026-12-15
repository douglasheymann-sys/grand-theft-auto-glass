const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
await p.evaluate(()=>{game.active='dad';const c=cars.find(c=>!c.driver&&c.windshield&&!c.isVan&&c.type==='sedan');c.windshield=false;createJob(c,false);startInstall(jobs[jobs.length-1])});
for(let i=0;i<6;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(60)}
await p.screenshot({path:'cut.png',clip:{x:0,y:150,width:390,height:300}});
for(let i=0;i<12;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(60)}
await p.waitForTimeout(3000);await p.evaluate(()=>{game.mini=null});
await p.evaluate(()=>{spawnEmily&&spawnEmily(false);startMuffin()});await p.waitForTimeout(700);await p.screenshot({path:'muffin.png'});
for(let i=0;i<14;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(380)}
console.log(await p.evaluate(()=>game.muffin&&({res:game.muffin.res,t:game.muffin.t.toFixed(1),sp:game.muffin.spice|0})),errs);await b.close()})();
