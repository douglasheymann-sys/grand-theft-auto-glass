const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=async()=>{for(let i=0;i<40;i++){const st=await p.evaluate(()=>game.state);if(st!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}};
const S=async(n)=>{await p.screenshot({path:n+'.png'});console.log(n,await p.evaluate(()=>({stage:game.stage,state:game.state,obj:game.objective,act:game.active})))};
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await S('u0');await p.click('#play');await p.waitForTimeout(400);
await S('u1');await clear();
// steal: lot customer car
await p.evaluate(()=>{const c=cars.find(c=>!c.driver&&c.windshield&&inShopLot(c)&&!c.isSkip&&!c.isVan);const f=carFront(c);P.skip.x=f.x+Math.cos(c.a)*14;P.skip.y=f.y+Math.sin(c.a)*14;input.held=true});
await p.waitForTimeout(1800);await p.evaluate(()=>input.held=false);await p.waitForTimeout(5500);await clear();await S('u2');
await p.evaluate(()=>input.pSwap=true);await p.waitForTimeout(300);
await p.evaluate(()=>{const j=jobs[0];P.dad.x=carFront(j.car).x+12;P.dad.y=carFront(j.car).y+12;input.pAct=true});await p.waitForTimeout(300);
for(let i=0;i<12;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(80)}
for(let i=0;i<3;i++){await p.waitForTimeout(700);await p.evaluate(()=>input.taps++)}
await p.waitForTimeout(2500);await S('u3');await clear();
await p.evaluate(()=>input.pSwap=true);await p.waitForTimeout(300);
await p.evaluate(()=>{P.skip.x=shop.drop.x;P.skip.y=shop.drop.y});await p.waitForTimeout(1800);await S('u4');await clear();
await p.evaluate(()=>{const t=combos.find(c=>c.tut);P.skip.x=t.x;P.skip.y=t.y});await p.waitForTimeout(500);
await p.evaluate(()=>{P.skip.x=P.ray.x;P.skip.y=P.ray.y+40});await p.waitForTimeout(300);await S('u5');
await p.evaluate(()=>input.pAct=true);await p.waitForTimeout(4000);await clear();await S('u6');
await p.evaluate(()=>{const b=breakSpots[breakSpots.length-1];P.skip.x=b.x+8;P.skip.y=b.y+8;input.held=true});await p.waitForTimeout(2000);await S('u7');
await p.evaluate(()=>P.skip.mot=96);await p.waitForTimeout(1500);await clear();
await p.evaluate(()=>{input.held=false;P.skip.x=P.doug.x;P.skip.y=P.doug.y+34});await p.waitForTimeout(300);await S('u8');
await p.evaluate(()=>input.pAct=true);await p.waitForTimeout(2600);await S('u9');await clear();
await p.waitForTimeout(4500);await S('u10');
await p.waitForTimeout(1500);await S('u11');
console.log(errs);await b.close()})();
