const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(100)}
await p.evaluate(()=>{for(const q of peds)q.x+=5000;game.active='dad';const d=P.dad.car||P.dad;d.x=P.doug.x+60;d.y=P.doug.y+10;game.ddCD=0});
const seen=[];for(let i=0;i<30;i++){for(const x of await p.evaluate(()=>bubbles.filter(b=>b.t>=0).map(b=>b.text)))if(!seen.includes(x))seen.push(x);await p.waitForTimeout(500)}
console.log(seen);await p.evaluate(()=>{game.ddCD=999;game.dsCD=0;const d=P.dad.car||P.dad;d.x+=400});await p.waitForTimeout(1000);console.log(await p.evaluate(()=>bubbles.filter(b=>b.e===P.doug).map(b=>b.text)));
console.log(await p.evaluate(()=>[DOUG_DAD.length,game.ddOrder.length]),errs);await b.close()})();
