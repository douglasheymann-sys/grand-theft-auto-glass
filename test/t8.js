const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const clear=async()=>{for(let i=0;i<40;i++){const st=await p.evaluate(()=>game.state);if(st!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(120)}};
const S=async(n)=>{await p.screenshot({path:n+'.png'});console.log(n,await p.evaluate(()=>({stage:game.stage,state:game.state,obj:game.objective,muffin:!!game.muffin,boost:game.muffinBoost|0,em:!!game.emily})))};
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#play');await p.waitForTimeout(300);
await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=7;});
await p.evaluate(()=>{P.skip.x=P.doug.x;P.skip.y=P.doug.y+34;input.pAct=true});await p.waitForTimeout(3000);await S('m1');await clear();
await S('m2');
await p.evaluate(()=>input.pSwap=true);await p.waitForTimeout(1500);await S('m3');
await p.evaluate(()=>{const e=game.emily.p;P.dad.x=e.x+20;P.dad.y=e.y;input.pAct=true});await p.waitForTimeout(300);
// eat at a steady pace
for(let i=0;i<16;i++){await p.mouse.click(200,400);await p.waitForTimeout(330);if(i==6)await S('m4')}
await p.waitForTimeout(400);await S('m5');
await p.waitForTimeout(4500);await clear();await S('m6');
// fail path
await p.evaluate(()=>{spawnEmily(false)});await p.waitForTimeout(300);await p.evaluate(()=>{const e=game.emily.p;P.dad.x=e.x+20;P.dad.y=e.y;input.pAct=true});await p.waitForTimeout(300);
for(let i=0;i<12;i++){await p.mouse.click(200,400);await p.waitForTimeout(40)}
await p.waitForTimeout(300);await S('m7');await p.waitForTimeout(3000);await S('m8');
console.log(errs);await b.close()})();
