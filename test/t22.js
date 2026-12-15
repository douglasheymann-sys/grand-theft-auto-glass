const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
const fps=()=>p.evaluate(()=>new Promise(r=>{let n=0,t0=performance.now();const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(n/2)};requestAnimationFrame(f)}));
console.log('base',await fps());
await p.evaluate(()=>{const s=P.skip;if(s.car)exitCar(s);s.mot=20;const b=breakSpots[breakSpots.length-1];s.x=b.x+8;s.y=b.y+8;input.held=true});await p.waitForTimeout(2500);
console.log('trip',await fps());
await p.evaluate(()=>{const cv=document.getElementById('game');Object.defineProperty(cv.style,'filter',{set(){},get(){return ''}});cv.removeAttribute('style')});console.log('nofilter',await p.evaluate(()=>document.getElementById('game').getAttribute('style')),await fps());
await b.close()})();
