const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [name,dev] of [['iph',devices['iPhone 13']],['land',devices['iPhone 13 landscape']],['desk',{viewport:{width:1280,height:720}}]]){
const ctx=await b.newContext(dev);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.screenshot({path:`/tmp/shots/${name}_0title.png`});
await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<60;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(100,100);await p.waitForTimeout(90)}
// drive: put Charlie in a car on a road and hold up
await p.evaluate(()=>{const s=P.skip;const c=cars.find(c=>!c.cop&&!c.player&&c.type!=='van'&&c.parked===false&&!c.done)||cars.find(c=>!c.cop&&c.type!=='van');window.__c=c;});
await p.keyboard.down('ArrowUp');await p.waitForTimeout(200);
await p.keyboard.press('KeyE');await p.waitForTimeout(2500);await p.keyboard.up('ArrowUp');
await p.screenshot({path:`/tmp/shots/${name}_1play.png`});
await p.evaluate(()=>{game.active='dad';game.imode=6});await p.waitForTimeout(800);
await p.screenshot({path:`/tmp/shots/${name}_2dad.png`});
await ctx.close()}
console.log(errs);await b.close()})();
