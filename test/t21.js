const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
await p.evaluate(()=>{const s=P.skip;if(s.car)exitCar(s);s.mot=20;const b=breakSpots[breakSpots.length-1];s.x=b.x+8;s.y=b.y+8;input.held=true});
await p.waitForTimeout(1500);await p.screenshot({path:'trip1.png'});await p.waitForTimeout(2000);await p.screenshot({path:'trip2.png'});
const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now();const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(n/2)};requestAnimationFrame(f)}));
await p.evaluate(()=>input.held=false);await p.waitForTimeout(5000);
console.log('fps',fps,await p.evaluate(()=>({trip:game.trip.toFixed(2),f:game.trip>0.02?document.getElementById('game').style.filter:'none'})),errs);await b.close()})();
