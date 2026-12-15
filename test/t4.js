const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(400);
await p.screenshot({path:'n1.png'});
await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=4;P.skip.mot=0});await p.waitForTimeout(300);
await p.screenshot({path:'n2.png'});
for(let i=0;i<4;i++){await p.mouse.click(200,300);await p.waitForTimeout(150)}
// go to Charlie's spot and take break
await p.evaluate(()=>{const b=breakSpots[breakSpots.length-1];P.skip.x=b.x+10;P.skip.y=b.y+10;input.held=true});await p.waitForTimeout(2500);
await p.screenshot({path:'n3.png'});
console.log(await p.evaluate(()=>({mot:P.skip.mot,state:game.state})));
await p.evaluate(()=>{input.held=false;P.skip.x=gfHouse.door.x;P.skip.y=gfHouse.door.y+10;input.pAct=true});await p.waitForTimeout(700);
await p.screenshot({path:'n4.png'});await p.waitForTimeout(2500);
await p.screenshot({path:'n5.png'});
console.log(await p.evaluate(()=>({mot:P.skip.mot,lucky:game.lucky,visits:game.gfVisits})));
// tornado
await p.evaluate(()=>{game.stage4T=50;P.skip.x=shop.door.x;P.skip.y=shop.door.y+300});await p.waitForTimeout(900);
await p.screenshot({path:'n6.png'});await p.waitForTimeout(3000);
await p.screenshot({path:'n7.png'});
await p.evaluate(()=>{game.active='dad'});await p.waitForTimeout(500);
await p.screenshot({path:'n8.png'});
console.log(await p.evaluate(()=>({t:!!tornado,phase:tornado&&tornado.phase,jobs:jobs.length})),errs);await b.close()})();
