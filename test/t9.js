const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=async(shotAt)=>{for(let i=0;i<60;i++){const st=await p.evaluate(()=>game.state);if(st!=='dialog')break;if(shotAt){const w=await p.evaluate(()=>game.dialog[0]&&game.dialog[0].text.slice(0,30));if(w&&w.includes(shotAt)){await p.waitForTimeout(1500);await p.screenshot({path:'cam_'+shotAt.replace(/\W/g,'')+'.png'});shotAt=null}}await p.mouse.click(200,300);await p.waitForTimeout(110)}};
const S=async(n)=>{await p.screenshot({path:n+'.png'});console.log(n,await p.evaluate(()=>({stage:game.stage,state:game.state,obj:game.objective})))};
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(400);await clear();await S('v1');
await p.evaluate(()=>{const c=cars.find(c=>!c.driver&&c.windshield&&inShopLot(c)&&!c.isSkip&&!c.isVan);const f=carFront(c);P.skip.x=f.x+Math.cos(c.a)*14;P.skip.y=f.y+Math.sin(c.a)*14;input.held=true});
await p.waitForTimeout(1800);await p.evaluate(()=>input.held=false);await p.waitForTimeout(5500);await clear();
await p.waitForFunction(()=>jobs.length>0,null,{timeout:15000});await clear();
await p.evaluate(()=>input.pSwap=true);await p.waitForTimeout(300);
await p.evaluate(()=>{const j=jobs[0];P.dad.x=carFront(j.car).x+12;P.dad.y=carFront(j.car).y+12;input.pAct=true});await p.waitForTimeout(300);
for(let i=0;i<12;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(80)}
for(let i=0;i<60;i++){if(!(await p.evaluate(()=>!!game.mini)))break;await p.waitForTimeout(400);await p.evaluate(()=>input.taps++)}
await p.waitForTimeout(2500);await clear();await p.evaluate(()=>input.pSwap=true);await p.waitForTimeout(300);
await p.evaluate(()=>{P.skip.x=shop.drop.x;P.skip.y=shop.drop.y});await p.waitForTimeout(1800);await clear('"Hi, Mom');
await p.evaluate(()=>{const t=combos.find(c=>c.tut);P.skip.x=t.x;P.skip.y=t.y});await p.waitForTimeout(500);
await p.evaluate(()=>{P.skip.x=P.ray.x;P.skip.y=P.ray.y+40});await p.waitForTimeout(300);await p.evaluate(()=>input.pAct=true);await p.waitForFunction(()=>game.bribeG&&game.bribeG.phase==='pick',null,{timeout:15000});await p.screenshot({path:'tut_bribe.png'});
const xy=await p.evaluate(()=>{const hk=hudK(),ow=VW,oh=VH;VW=ow/hk;VH=oh/hk;const b=game.bribeG,L=bribeLayout();VW=ow;VH=oh;const k=b.pos[b.items.indexOf('blu')];return [(L.x0+k*L.gap)*hk,L.y*hk]});
await p.mouse.click(xy[0],xy[1]);await p.waitForTimeout(1600);await p.mouse.click(200,200);await p.waitForTimeout(4500);await clear('Recharge #1');await S('v6');
await p.evaluate(()=>{const b=breakSpots[breakSpots.length-1];P.skip.x=b.x+8;P.skip.y=b.y+8;input.held=true});await p.waitForTimeout(2500);await S('v6b');
await p.evaluate(()=>P.skip.mot=96);await p.waitForTimeout(1500);await clear('Recharge #2');await p.evaluate(()=>input.held=false);await S('v7');
await p.evaluate(()=>{P.skip.x=gfHouse.door.x;P.skip.y=gfHouse.door.y+10;input.pAct=true});await p.waitForTimeout(4800);await clear('"Psst');await S('v8');
await p.evaluate(()=>{P.skip.x=P.doug.x;P.skip.y=P.doug.y+34;input.pAct=true});await p.waitForTimeout(3000);await clear('"DAAAD');await S('v9');
await p.evaluate(()=>input.pSwap=true);await p.waitForTimeout(800);
await p.evaluate(()=>{const e=game.emily.p;P.dad.x=e.x+20;P.dad.y=e.y;input.pAct=true});await p.waitForTimeout(300);
for(let i=0;i<16;i++){await p.mouse.click(200,400);await p.waitForTimeout(330)}
await p.waitForTimeout(4500);await clear();await S('v10');await p.waitForTimeout(3500);await S("v11");await clear();await p.waitForTimeout(3000);await S("v12");console.log(await p.evaluate(()=>tornado&&({d:Math.hypot(tornado.x-P.skip.x,tornado.y-P.skip.y)|0})));
console.log(await p.evaluate(()=>({tornado:!!tornado,phase:tornado&&tornado.phase})),errs);await b.close()})();
