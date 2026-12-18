const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(500);
for(let i=0;i<40;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(100,100);await p.waitForTimeout(80)}
await p.evaluate(()=>{const c=cars.find(c=>c.parked&&!c.cop&&c.type!=='van'&&!c.done&&c.ws!==false)||cars[0];P.skip.x=c.x+10;P.skip.y=c.y+30;});
await p.waitForTimeout(200);await p.keyboard.press('KeyE');await p.waitForTimeout(300);
console.log('in car',await p.evaluate(()=>!!P.skip.car));
await p.keyboard.down('ArrowUp');await p.waitForTimeout(2500);await p.keyboard.down('ArrowLeft');await p.waitForTimeout(400);await p.keyboard.up('ArrowLeft');await p.waitForTimeout(600);
await p.screenshot({path:'/tmp/shots/j_drive.png'});await p.keyboard.up('ArrowUp');console.log(errs);await b.close()})();
