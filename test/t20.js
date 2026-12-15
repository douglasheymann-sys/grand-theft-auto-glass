const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
const clear=async()=>{for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}};
await clear();
// put Dad in the city with lots of traffic, start a tornado right on him
await p.evaluate(()=>{game.active='dad';game.flags.tornado1=true;startTornado(false);tornado.x=posOf(P.dad).x+120;tornado.y=posOf(P.dad).y;
  // crowd npc cars around the tornado
  let k=0;for(const c of cars){if(c.driver==='npc'&&k<8){c.x=tornado.x+Math.cos(k)*60;c.y=tornado.y+Math.sin(k)*60;k++}}});
for(let i=0;i<8;i++){await p.waitForTimeout(2000);await clear()}
console.log(await p.evaluate(()=>({storm:game.stormClaims,jobs:jobs.length,legit:jobs.filter(j=>j.legit).length,driven:jobs.filter(j=>j.car.driver).length,dead:jobs.filter(j=>j.car.dead).length})));
// move dad far away for a while (old bug: cars despawn)
await p.evaluate(()=>{const d=P.dad;if(d.car)exitCar(d);d.x=20*32;d.y=40*32});await p.waitForTimeout(8000);
console.log(await p.evaluate(()=>({jobs:jobs.length,dead:jobs.filter(j=>j.car.dead).length,moved:jobs.map(j=>Math.round(carSpeed(j.car)))})),errs);await b.close()})();
