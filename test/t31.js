const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
const drain=async()=>{for(let i=0;i<40;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(100)}};await drain();
console.log(await p.evaluate(()=>{bubble(P.staff,'Short one.');bubble(P.staff,'A second line that would have wiped the first one out instantly before.');return bubbles.filter(b=>b.e===P.staff).map(b=>[b.text.slice(0,12),b.t.toFixed(2),b.dur.toFixed(1)])}));
await p.waitForTimeout(2000);console.log(await p.evaluate(()=>bubbles.filter(b=>b.e===P.staff).map(b=>[b.text.slice(0,12),b.t.toFixed(2)])));
// pull-over dialog
await p.evaluate(()=>{game.active='skip';P.skip.carry=1;busted()}).catch(e=>console.log('no pullOver fn',e.message.slice(0,80)));
await p.waitForTimeout(1200);console.log('state',await p.evaluate(()=>[game.state,game.dialog.map(d=>d.who)]));await p.screenshot({path:'pull.png'});await drain();
console.log(errs);await b.close()})();
