const {chromium,devices}=require('playwright');
async function run(b,ctxOpt,tag){const p=await (await b.newContext(ctxOpt)).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(600);
const W=p.viewportSize();
async function drain(shot){const seen=[];for(let i=0;i<60;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;const d=await p.evaluate(()=>game.dialog[0]&&game.dialog[0].text.slice(0,50));if(d&&!seen.includes(d)){seen.push(d);if(shot&&seen.length===shot)await p.screenshot({path:tag+'_dlg.png'})}await p.mouse.click(W.width/2,W.height/3);await p.waitForTimeout(90)}return seen}
await drain();
for(const [cash,n] of [[2600,1],[5100,2],[7600,3]]){await p.evaluate(c=>{game.cash=c;game.sus=10},cash);await p.waitForTimeout(2200);const s=await drain(n===1?1:0);console.log(tag,'clue',n,await p.evaluate(()=>[game.flags.clue1,game.flags.clue2,game.flags.clue3]),s.length,s[0])}
await p.evaluate(()=>{game.errandCD=0;game.errand=null});await p.waitForTimeout(400);console.log(tag,'errand',await p.evaluate(()=>game.errand&&game.errand.E.name));
await p.evaluate(()=>{game.errand=null;game.cash=10050});await p.waitForTimeout(500);const s=await drain(3);console.log(tag,'ending lines',s.length);
await p.waitForTimeout(300);await p.screenshot({path:tag+'_choose.png'});
await p.click('[data-k="emily"]');await p.waitForTimeout(6000);await p.screenshot({path:tag+'_epi.png'});
await p.evaluate(()=>document.getElementById('beach').scrollIntoView());await p.waitForTimeout(200);await p.screenshot({path:tag+'_beach.png'});
console.log(tag,await p.evaluate(()=>document.querySelector('#ocard h2').textContent),errs);}
(async()=>{const b=await chromium.launch();await run(b,{...devices['iPhone 13']},'ph');await run(b,{viewport:{width:1280,height:800}},'pc');await b.close()})();
