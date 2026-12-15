const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:'/home/user/gtmg/test/route.js'});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<20;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
// Dad drives empty van from far away to shop following the GPS line
const drive=async()=>p.evaluate(async()=>{const d=P.dad;game.active='dad';const v=P.van;v.load=0;v.x=3616;v.y=992;v.a=Math.PI;v.vx=v.vy=0;if(d.car)exitCar(d);d.x=v.x;d.y=v.y;enterCar(d);const t0=game.t;
  await new Promise(r=>{const iv=setInterval(()=>{const me=posOf(d);const g=gps||[me,shop.vanSpot];let nx=g[Math.min(1,g.length-1)];if(dist(nx,me)<50&&g[2])nx=g[2];
   const a=Math.atan2(nx.y-me.y,nx.x-me.x);input.jx=Math.cos(a);input.jy=Math.sin(a);input.abs=true;if(v.load>0||game.t-t0>60){clearInterval(iv);input.jx=input.jy=0;r()}},50)});
  return {secs:+(game.t-t0).toFixed(1),load:v.load,stock:shop.stock,cash:game.cash,inlot:inShopLot(v)}});
console.log('stock3',JSON.stringify(await drive()));
await p.evaluate(()=>{shop.stock=0});console.log('stock0',JSON.stringify(await drive()));
await p.screenshot({path:'restock.png'});
// patrol: skip to charlie, force patrol
await p.evaluate(()=>{game.active='skip';if(P.dad.car)exitCar(P.dad);game.patrolCD=0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const c=cars.find(c=>c.patrol);return c&&{d:dist(c,posOf(P.skip))|0,drv:c.driver,T:c.patrolT|0}}));
await p.waitForTimeout(6000);console.log(await p.evaluate(()=>{const c=cars.find(c=>c.patrol);return c&&{d:dist(c,posOf(P.skip))|0,drv:c.driver}}));
await p.screenshot({path:'patrol.png'});
// steal near patrol -> becomes chase
await p.evaluate(()=>{const c=cars.find(c=>c.patrol);const t=cars.find(o=>!o.driver&&o.windshield&&!o.isVan&&o.type!=='cop'&&dist(o,c)<600)||cars.find(o=>!o.driver&&o.windshield&&!o.isVan&&o.type!=='cop');c.x=t.x+120;c.y=t.y;stealWindshield(t)});
await p.waitForTimeout(500);console.log('after steal',await p.evaluate(()=>({heat:game.heat,watch:cars.filter(c=>c.driver==='watch').length,pat:cars.filter(c=>c.patrol).length})));
console.log(errs);await b.close()})();
