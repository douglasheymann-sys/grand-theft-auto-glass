const {chromium,devices}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({...devices['iPhone 13']});
  const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));
  await p.waitForTimeout(1500);
  await p.screenshot({path:'/home/user/gtmg/test/1title.png'});
  await p.tap('#play');await p.waitForTimeout(600);
  await p.screenshot({path:'/home/user/gtmg/test/2dialog.png'});
  for(let i=0;i<12;i++){await p.mouse.click(200,300);await p.waitForTimeout(150)}
  await p.waitForTimeout(500);
  await p.screenshot({path:'/home/user/gtmg/test/3play.png'});
  // teleport skip to a parked car and steal via eval
  const r=await p.evaluate(()=>{
    const c=cars.find(c=>!c.driver&&c.windshield&&!c.isVan&&!c.isSkip&&c.type!=='cart'&&regionAt(c.x,c.y)===1);
    const f=carFront(c);P.skip.x=f.x+Math.cos(c.a)*14;P.skip.y=f.y+Math.sin(c.a)*14;input.held=true;return [c.x,c.y,game.state,nodes.length,cars.length,peds.length]});
  console.log(r);
  await p.waitForTimeout(1800);
  await p.evaluate(()=>{input.held=false});
  await p.screenshot({path:'/home/user/gtmg/test/4steal.png'});
  await p.waitForTimeout(6000);
  await p.screenshot({path:'/home/user/gtmg/test/5call.png'});
  for(let i=0;i<8;i++){await p.mouse.click(200,300);await p.waitForTimeout(150)}
  console.log(await p.evaluate(()=>({state:game.state,stage:game.stage,jobs:jobs.length,carry:P.skip.carry})));
  // swap to dad, put van near job, start install
  await p.evaluate(()=>{input.pSwap=true});await p.waitForTimeout(200);
  await p.evaluate(()=>{const j=jobs[0];P.van.x=j.car.x+60;P.van.y=j.car.y+40;P.dad.x=carFront(j.car).x+10;P.dad.y=carFront(j.car).y+10;input.pAct=true});
  await p.waitForTimeout(300);
  await p.screenshot({path:'/home/user/gtmg/test/6mini.png'});
  for(let i=0;i<20;i++){await p.mouse.click(200,300);await p.waitForTimeout(60)}
  await p.waitForTimeout(1500);
  await p.screenshot({path:'/home/user/gtmg/test/7mini2.png'});
  await p.mouse.click(200,300);await p.waitForTimeout(1200);await p.mouse.click(200,300);await p.waitForTimeout(1500);
  console.log(await p.evaluate(()=>({state:game.state,stage:game.stage,cash:game.cash,mini:!!game.mini,sus:game.sus})));
  await p.screenshot({path:'/home/user/gtmg/test/8after.png'});
  for(let i=0;i<8;i++){await p.mouse.click(200,300);await p.waitForTimeout(150)}
  // tornado
  await p.evaluate(()=>{game.cash=3600});await p.waitForTimeout(3000);
  await p.screenshot({path:'/home/user/gtmg/test/9tornado.png'});
  // drive in car
  await p.evaluate(()=>{game.active='skip';tornado=null;game.banner=null});
  await p.evaluate(()=>{P.skip.x=P.hatch.x;P.skip.y=P.hatch.y-30;input.pCar=true});await p.waitForTimeout(200);
  await p.evaluate(()=>{input.jx=0;input.jy=1;input.abs=true});await p.waitForTimeout(2500);
  await p.screenshot({path:'/home/user/gtmg/test/10drive.png'});
  // forest & res
  await p.evaluate(()=>{const c=P.skip.car;c.x=20*T;c.y=31*T;c.vx=c.vy=0;input.jx=1;input.jy=0});await p.waitForTimeout(2500);
  await p.screenshot({path:'/home/user/gtmg/test/11forest.png'});
  await p.evaluate(()=>{const c=P.skip.car;c.x=118*T;c.y=31*T;c.vx=c.vy=0});await p.waitForTimeout(2500);
  await p.screenshot({path:'/home/user/gtmg/test/12res.png'});
  console.log('errors',errs);
  await b.close();
})();
