const {chromium,devices}=require('playwright');
async function run(b,opt,tag){const p=await (await b.newContext(opt)).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
const W=p.viewportSize();
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(W.width/2,W.height/2);await p.waitForTimeout(100)}
await p.evaluate(()=>{game.cash=10200;startFlorida('ray')});
const shot=new Set();const t0=Date.now();let fps=[];
while(Date.now()-t0<170000){const s=await p.evaluate(()=>END?{i:END.i,dlg:!!END.dlg,st:END.st,n:END.dlg?END.dlg.length:0}:null);if(!s)break;
  const key=s.i+(s.dlg?'d'+s.n:'');
  if(!shot.has(key)){shot.add(key);await p.waitForTimeout(s.dlg?900:Math.min(1500,700));await p.screenshot({path:`end_${tag}_${String(s.i).padStart(2,'0')}${s.dlg?'_'+s.n:''}.png`})}
  if(s.dlg){await p.mouse.click(W.width/2,W.height*0.8);await p.waitForTimeout(150);await p.mouse.click(W.width/2,W.height*0.8);await p.waitForTimeout(250)}else await p.waitForTimeout(300)}
await p.waitForTimeout(500);await p.screenshot({path:`end_${tag}_final.png`});
console.log(tag,await p.evaluate(()=>[game.state,document.querySelector('#ocard h2')&&document.querySelector('#ocard h2').textContent]),'secs',(Date.now()-t0)/1000|0,errs);await p.close()}
(async()=>{const b=await chromium.launch();await run(b,{...devices['iPhone 13']},'ph');await run(b,{viewport:{width:1280,height:800}},'pc');await b.close()})();
