const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<20;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
console.log(await p.evaluate(()=>({stock:shop.stock,load:P.van.load,dadcar:!!P.dad.car,vanInLot:inShopLot(P.van),lot:shop.lot,vs:shop.vanSpot,van:{x:P.van.x|0,y:P.van.y|0}})));
await b.close()})();
