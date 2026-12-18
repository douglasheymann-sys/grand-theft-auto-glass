const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(500);
for(let i=0;i<40;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(100,100);await p.waitForTimeout(80)}
const r=await p.evaluate(()=>new Promise(res=>{let n=0,t0=performance.now(),worst=0,last=t0;function f(){const t=performance.now();worst=Math.max(worst,t-last);last=t;n++;if(t-t0<4000)requestAnimationFrame(f);else res([n/4,worst])}requestAnimationFrame(f)}));
console.log('fps,worst ms',r);
const ms=await p.evaluate(()=>{const t=performance.now();for(let i=0;i<30;i++)render();return (performance.now()-t)/30});console.log('render ms',ms);await b.close()})();
