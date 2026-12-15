const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
await p.click('#bRadio');await p.waitForTimeout(3500);
console.log(await p.evaluate(()=>[Music.st,Music.want,Music.style,game.toasts.map(t=>t.text)]));
await p.screenshot({path:'radio.png'});
// Doug & Dad with no pedestrians around
await p.evaluate(()=>{for(const q of peds)q.x+=5000;const d=P.dad.car||P.dad;d.x=P.doug.x+60;d.y=P.doug.y+10;game.ddCD=0});
const seen=new Set();for(let i=0;i<16;i++){(await p.evaluate(()=>bubbles.map(b=>b.text))).forEach(x=>seen.add(x));await p.waitForTimeout(500)}
console.log([...seen]);console.log(errs);await b.close()})();
