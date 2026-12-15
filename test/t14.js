const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(400);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
await p.evaluate(()=>{const c=cars.find(c=>!c.driver&&c.windshield&&inShopLot(c)&&!c.isSkip&&!c.isVan);window.cc=c;const f=carFront(c);P.skip.x=f.x+Math.cos(c.a)*14;P.skip.y=f.y+Math.sin(c.a)*14;input.held=true});
for(let i=0;i<6;i++){await p.waitForTimeout(600);console.log(await p.evaluate(()=>({st:game.state,stage:game.stage,pry:P.skip.pry,ws:cc.windshield,d:dist(P.skip,carFront(cc))|0,hint:game.hint,jobs:jobs.length})))}
console.log(errs);await b.close()})();
