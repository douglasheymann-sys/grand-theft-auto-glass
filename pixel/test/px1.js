const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
await p.screenshot({path:'/tmp/shots/a_title.png'});
await p.click('#play');await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/shots/b_dialog.png'});
for(let i=0;i<60;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/shots/c_play.png'});
console.log(await p.evaluate(()=>[game.state,game.stage,Math.round(game.zoom*100)/100,innerWidth,innerHeight,devicePixelRatio]));
console.log(errs.slice(0,8));await b.close()})();
