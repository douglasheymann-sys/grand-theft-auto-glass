const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#ending');await p.waitForTimeout(1200);
for(let i=0;i<60;i++){if(await p.evaluate(()=>game.state==='over'))break;await p.mouse.click(200,600);await p.waitForTimeout(250)}
await p.waitForTimeout(800);await p.click('#overlay .succ button');
for(let k=0;k<5;k++){await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/shots/i_beach${k}.png`});await p.mouse.click(200,600)}
console.log(await p.evaluate(()=>game.state),errs);await b.close()})();
