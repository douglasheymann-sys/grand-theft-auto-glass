const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(300);
await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=4;game.sus=100});await p.waitForTimeout(400);
console.log(await p.evaluate(()=>game.state));await p.screenshot({path:'over.png'});
await p.click('#again');await p.waitForTimeout(800);
await p.click('#play');await p.waitForTimeout(300);await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=4;game.cash=10000});await p.waitForTimeout(400);
console.log(await p.evaluate(()=>game.state));await p.screenshot({path:'win.png'});console.log(errs);await b.close()})();
