const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
const drain=async()=>{for(let i=0;i<40;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(100)}};await drain();
// 1. steal + fix a parked car, then it should leave and not be stealable
const id=await p.evaluate(()=>{game.active='skip';const c=cars.find(c=>c.spot&&!c.driver&&c.windshield&&c.spot.kind!=='shop');window.T1=c;stealWindshield(c);return cars.indexOf(c)});
await p.waitForFunction(()=>T1.job,null,{timeout:9000});
await p.evaluate(()=>{game.active='dad';P.van.load=4;startInstall(T1.job);game.mini.results=[1,1,1];finishInstall()});
console.log('after fix',await p.evaluate(()=>({done:T1.done,driver:T1.driver,ws:T1.windshield})));
await p.evaluate(()=>{const c=P.dad.car||P.dad;c.x+=3000});await p.waitForTimeout(6000);
console.log('car gone',await p.evaluate(()=>T1.dead||!cars.includes(T1)));
// 2. found-car bonus
await p.evaluate(()=>{game.active='skip';const s=P.skip;if(s.car)exitCar(s);const c=cars.find(c=>c.spot&&!c.driver&&c.windshield&&c.spot.kind!=='shop'&&!c.done);s.x=c.x;s.y=c.y;window.T2=c;enterCar(s);
  const L=shop.lot;c.x=L.x+L.w*0.3;c.y=L.y+L.h*0.5;c.vx=c.vy=0;exitCar(s);stealWindshield(c)});
await p.waitForTimeout(400);console.log('jacked/found',await p.evaluate(()=>[T2.found,inShopLot(T2)]));
await p.waitForFunction(()=>T2.job,null,{timeout:6000});
const cash0=await p.evaluate(()=>game.cash);
await p.evaluate(()=>{game.active='dad';P.van.load=4;startInstall(T2.job);game.mini.results=[1,1,1];finishInstall()});await p.waitForTimeout(800);
await p.screenshot({path:'found.png'});
console.log('found job paid',await p.evaluate(c=>game.cash-c,cash0));
// 3. refill
const before=await p.evaluate(()=>parkSpots.filter(s=>s.car&&!s.car.dead&&s.car.spot===s).length);
await p.evaluate(()=>{for(let i=0;i<8;i++){game.refillT=0;refillParked(posOf(activeP()))}});
console.log('parked',before,'->',await p.evaluate(()=>parkSpots.filter(s=>s.car&&!s.car.dead&&s.car.spot===s).length),'of',await p.evaluate(()=>parkSpots.length));
// 4. clue chatter near shop
await p.evaluate(()=>{const d=P.dad.car||P.dad;d.x=shop.door.x;d.y=shop.door.y+60;game.cash=2600});await p.waitForTimeout(1500);
const seen=new Set();for(let i=0;i<12;i++){(await p.evaluate(()=>bubbles.map(b=>b.text))).forEach(x=>seen.add(x));await p.waitForTimeout(500)}
console.log(await p.evaluate(()=>[game.flags.clue1,game.state]),[...seen].filter(s=>/brochure|resting|friend/.test(s)));
console.log(errs);await b.close()})();
