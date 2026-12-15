const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:'/home/user/gtmg/test/route.js'});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<20;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
// drive charlie with 3 glass toward drop from far away -> GPS
await p.evaluate(()=>{const s=P.skip;s.carry=3;const c=cars.find(c=>c.type==='sedan'&&!c.driver);c.x=3616;c.y=992;c.a=Math.PI;c.vx=c.vy=0;s.x=c.x;s.y=c.y;enterCar(s);
 const route=routeTo(s,shop.drop);window.ri=0;setInterval(()=>{const me=posOf(s);while(ri<route.length-1&&dist(route[ri],me)<60)ri++;const nx=route[ri];const a=Math.atan2(nx.y-me.y,nx.x-me.x);input.jx=Math.cos(a);input.jy=Math.sin(a);input.abs=true},50)});
await p.waitForTimeout(3000);await p.screenshot({path:'gps1.png'});
// swap to dad and look at HUD label, then do an install
await p.evaluate(()=>{input.jx=input.jy=0;input.pSwap=true});await p.waitForTimeout(800);await p.screenshot({path:'hud_dad.png'});
await p.evaluate(()=>{const c=cars.find(c=>!c.driver&&c.windshield&&!c.isVan&&c.type==='sedan');c.windshield=false;createJob(c,true);const j=jobs[jobs.length-1];if(P.dad.car)exitCar(P.dad);P.van.load=2;P.van.x=c.x+40;P.van.y=c.y+40;P.dad.x=carFront(c).x+12;P.dad.y=carFront(c).y+12});
await p.evaluate(()=>{startInstall(jobs[jobs.length-1])});await p.waitForTimeout(200);
console.log(await p.evaluate(()=>game.mini&&game.mini.step));
for(let i=0;i<14;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(70)}
await p.waitForTimeout(150);await p.screenshot({path:'mini_wait.png'});
// rapid taps during wait must not count
for(let i=0;i<6;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(100)}
console.log('after spam',await p.evaluate(()=>({step:game.mini.step,res:game.mini.results.length,wait:game.mini.wait})));
await p.waitForTimeout(1200);await p.screenshot({path:'mini_go.png'});console.log(errs);await b.close()})();
