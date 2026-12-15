const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
const fps=()=>p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now();const f=()=>{n++;if(performance.now()-t0<1500)requestAnimationFrame(f);else r(n/1.5)};requestAnimationFrame(f)}));
await p.evaluate(()=>{const s=P.skip;if(s.car)exitCar(s);s.mot=20;const b=breakSpots[breakSpots.length-1];s.x=b.x+8;s.y=b.y+8;input.held=true});await p.waitForTimeout(2500);
for(const m of [0,1,2,4,7]){await p.evaluate(m=>window.TM=m,m);console.log(m,await fps())}
await b.close()})();
