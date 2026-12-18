const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(600);
await p.click('#skiptut');await p.waitForTimeout(600);
const tapAll=async()=>{for(let i=0;i<60;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(90)}};
await tapAll();
console.log('stage',await p.evaluate(()=>game.stage));
// suspicion climb: simulate stolen installs
const r=await p.evaluate(()=>{const out=[];let s=0;for(let k=0;k<5;k++){let add=8;if(s<50)add=Math.min(50.5-s+add*0.3,add*2.3);s=Math.min(100,s+add);out.push(Math.round(s))}return out});console.log('install steps',r);
// trigger 50% call as Charlie
await p.evaluate(()=>{game.sus=50.4});await p.waitForTimeout(400);
console.log(await p.evaluate(()=>[game.state,game.sus50,game.dialog.map(d=>d.who+': '+d.text)]));
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/shots/d_call1.png'});
await p.mouse.click(200,300);await p.waitForTimeout(250);await p.mouse.click(200,300);await p.waitForTimeout(1800);await p.screenshot({path:'/tmp/shots/d_call2.png'});
await tapAll();await p.waitForTimeout(500);
// Charlie near Doug: no staple
const st0=await p.evaluate(()=>{const me=P.skip;if(me.car){}me.x=P.doug.x+20;me.y=P.doug.y+20;return game.sus});
await p.waitForTimeout(300);console.log('hint as charlie:',await p.evaluate(()=>game.hint));
await p.keyboard.press('Space');await p.waitForTimeout(300);console.log('sus after charlie action',st0,await p.evaluate(()=>game.sus));
await p.screenshot({path:'/tmp/shots/e_charlie_doug.png'});
// swap to Dad
await p.evaluate(()=>{game.active='dad';const d=P.dad;if(d.car){d.car=null}d.x=P.doug.x+20;d.y=P.doug.y+24;game.stapleCD=0});await p.waitForTimeout(300);
console.log('hint as dad:',await p.evaluate(()=>game.hint));
await p.screenshot({path:'/tmp/shots/f_dad_doug.png'});
await p.keyboard.press('Space');await p.waitForTimeout(500);console.log('sus after dad staple',await p.evaluate(()=>[game.sus,game.state]));
await p.waitForTimeout(800);await p.screenshot({path:'/tmp/shots/g_staple.png'});
await tapAll();
// driving
await p.evaluate(()=>{game.active='skip';const c=cars.find(c=>!c.cop&&c.type!=='van'&&Math.hypot(c.x-P.skip.x,c.y-P.skip.y)<2000);});
console.log(errs);await b.close()})();
