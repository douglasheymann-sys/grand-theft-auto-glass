const {chromium,devices}=require('playwright');
const file=process.argv[2]||'/home/user/gtmg/index.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:'/home/user/gtmg/test/route.js'});await p.goto('file://'+file);await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<20;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
// put Charlie in a sedan near the shop, route to girlfriend, then to forest campfire, then back to drop
const res=await p.evaluate(async()=>{
  const out=[];let crashes=0;const oc=crashFx;window.crashFx=function(c,i){if(c.driver==='skip')crashes++;return oc(c,i)};
  const s=P.skip;const c=cars.find(c=>c.type==='sedan'&&!c.driver);c.x=shop.lot.x||shop.drop.x-120;c.y=(shop.lot.y||shop.drop.y)+60;c.vx=c.vy=0;s.x=c.x;s.y=c.y;enterCar(s);
  const legs=[gfHouse.door,breakSpots.find(b=>b.x<40*T)||breakSpots[0],shop.drop];
  for(const tgt of legs){crashes=0;const t0=game.t;let route=null;
    await new Promise(res=>{const iv=setInterval(()=>{
      const me=posOf(s);
      // planner: our own road route
      if(!route){route=routeTo(me,tgt);window.ri=0}
      while(ri<route.length-1&&dist(route[ri],me)<60)ri++;const nx=route[ri];
      const a=Math.atan2(nx.y-me.y,nx.x-me.x);input.jx=Math.cos(a);input.jy=Math.sin(a);input.abs=true;
      if(dist(me,tgt)<90||game.t-t0>60){clearInterval(iv);input.jx=input.jy=0;res()}},50)});
    out.push({secs:+(game.t-t0).toFixed(1),crashes,reached:dist(posOf(s),tgt)<90})}
  return out});
console.log(file.split('/').pop(),JSON.stringify(res),errs);await b.close()})();
