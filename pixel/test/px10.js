const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(500);
for(let i=0;i<60;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(80)}
await p.evaluate(()=>{game.dialog=[];game.state='play';dougIntro()});await p.waitForTimeout(1300);
console.log(await p.evaluate(()=>game.dialog.map(d=>d.who+': '+d.text).join('\n')));
await p.mouse.click(200,300);await p.waitForTimeout(150);await p.mouse.click(200,300);await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/shots/k_intro.png'});
console.log(errs);await b.close()})();
