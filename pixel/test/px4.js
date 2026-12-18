const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#ending');await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/shots/h_end0.png'});
for(let k=1;k<=4;k++){for(let i=0;i<8;i++){await p.mouse.click(200,600);await p.waitForTimeout(350)}await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/shots/h_end${k}.png`})}
console.log(await p.evaluate(()=>game.state),errs);await b.close()})();
