const {chromium,devices}=require('playwright');
const file=process.argv[2]||'/home/user/gtmg/index.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:'/home/user/gtmg/test/route.js'});await p.goto('file://'+file);await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<20;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
await p.evaluate(()=>{const s=P.skip;const c=cars.find(c=>c.type==='sedan'&&!c.driver);c.x=shop.drop.x-150;c.y=shop.drop.y;c.vx=c.vy=0;s.x=c.x;s.y=c.y;enterCar(s);
 window.tgt=gfHouse.door;window.iv=setInterval(()=>{const me=posOf(s);const route=routeTo(me,tgt);let nx=tgt;for(const q of route){if(dist(q,me)>70){nx=q;break}}
 const a=Math.atan2(nx.y-me.y,nx.x-me.x);input.jx=Math.cos(a);input.jy=Math.sin(a);input.abs=true;window.dbg={nx:{x:nx.x|0,y:nx.y|0},me:{x:me.x|0,y:me.y|0},st:game.state,car:!!s.car,sp:s.car?carSpeed(s.car)|0:0}},50)});
for(let i=0;i<8;i++){await p.waitForTimeout(2500);console.log(JSON.stringify(await p.evaluate(()=>({...dbg,t:game.t|0,tg:{x:tgt.x|0,y:tgt.y|0},jx:input.jx.toFixed(2)}))))}
await p.screenshot({path:'drv.png'});console.log(errs);await b.close()})();
