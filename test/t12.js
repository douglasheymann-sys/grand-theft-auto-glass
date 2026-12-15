const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<20;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
await p.evaluate(()=>{const s=P.skip;const c=cars.find(c=>c.type==='sedan'&&!c.driver);c.x=2848;c.y=1700;c.a=-Math.PI/2;c.vx=c.vy=0;s.x=c.x;s.y=c.y;enterCar(s);input.jx=0;input.jy=-1;input.abs=true});
for(let i=0;i<5;i++){await p.waitForTimeout(500);console.log(await p.evaluate(()=>{const c=P.skip.car;return {fs:fwdSpeed(c)|0,mx:c.maxv,y:c.y|0,a:c.a.toFixed(2),jy:input.jy,abs:input.abs,mot:P.skip.mot|0}}))}
await b.close()})();
