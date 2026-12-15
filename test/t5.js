const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(300);
await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=4;game.heat=1.1;P.skip.x+=0;});await p.waitForTimeout(1200);
await p.screenshot({path:'r1.png'});
for(let i=0;i<12;i++){await p.mouse.click(200,300);await p.waitForTimeout(150)}
// put ray next to charlie, no blu-ray -> bust
await p.evaluate(()=>{const r=cars.find(c=>c.driver==='watch');P.skip.x=nodes[20].x+20;P.skip.y=nodes[20].y+20;r.x=P.skip.x+70;r.y=P.skip.y;r.a=Math.PI;r.vx=r.vy=0;P.skip.blu=0;P.skip.carry=2});await p.waitForTimeout(2500);
await p.screenshot({path:'r2.png'});
console.log(await p.evaluate(()=>({busted:game.busted,heat:game.heat,cash:game.cash})));
await p.waitForTimeout(1500);
// blu-ray auto bribe
await p.evaluate(()=>{game.heat=1.2;P.skip.blu=2});await p.waitForTimeout(800);
await p.evaluate(()=>{const r=cars.find(c=>c.driver==='watch');P.skip.x=nodes[20].x+20;P.skip.y=nodes[20].y+20;r.x=P.skip.x+70;r.y=P.skip.y;r.a=Math.PI;r.vx=r.vy=0});await p.waitForTimeout(3500);
await p.screenshot({path:'r3.png'});
console.log(await p.evaluate(()=>({busted:game.busted,bribes:game.bribes,blu:P.skip.blu,heat:game.heat,combos:combos.length})));
// pickup combo
await p.evaluate(()=>{const c=combos[0];P.skip.x=c.x;P.skip.y=c.y+3});await p.waitForTimeout(400);
await p.screenshot({path:'r4.png'});
console.log(await p.evaluate(()=>({blu:P.skip.blu,tcd:game.tornadoCD,first:game.firstTornado})),errs);await b.close()})();
