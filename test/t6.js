const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(300);
await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=4;game.flags.ray1=true;game.heat=1.1});await p.waitForTimeout(300);
await p.evaluate(()=>{const r=cars.find(c=>c.driver==='watch');P.skip.x=nodes[20].x+20;P.skip.y=nodes[20].y+20;r.x=P.skip.x+70;r.y=P.skip.y;r.a=Math.PI;r.vx=r.vy=0;P.skip.blu=1});
for(let i=0;i<8;i++){await p.waitForTimeout(400);console.log(await p.evaluate(()=>{const r=cars.find(c=>c.driver==='watch'||c.driver==='raygone');return [game.state,r&&r.driver,r&&Math.round(dist(r,P.skip)),Math.round(carSpeed(r||{vx:0,vy:0})),game.bribes,game.busted,game.bustT&&game.bustT.toFixed(2)]}))}
await p.screenshot({path:'r5.png'});console.log(errs);await b.close()})();
