const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [name,ctx] of [['ph',{...devices['iPhone 13']}],['pc',{viewport:{width:1280,height:800}}]]){
const p=await (await b.newContext(ctx)).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(600);await p.screenshot({path:name+'_title.png'});
await p.click('#play');await p.waitForTimeout(1500);await p.screenshot({path:name+'_dlg.png'});
for(let i=0;i<30;i++){if(await p.evaluate(()=>game.state)!=='dialog')break;await p.mouse.click(200,300);await p.waitForTimeout(110)}
// bribe minigame with Dad near patrol Ray
await p.evaluate(()=>{endTutorial&&0;game.stage=10;game.state='play';game.dialog=[];P.skip.blu=2;game.active='dad';const d=P.dad;if(d.car)exitCar(d);
 const c=makeCar('cop',d.x+50,d.y,0,'#f4f4f4');c.driver='npc';c.patrol=true;c.patrolT=60;c.ai={from:nodes[0],to:nodes[0].e[0],spd:0};c.vx=c.vy=0;bubble(c,'Hi Dad. Got any new Blu-rays?',5);toast('Ray is out on patrol nearby. Act natural.','#6fb7ff')});
await p.waitForTimeout(400);await p.screenshot({path:name+'_hint.png'});
await p.evaluate(()=>input.pAct=true);await p.waitForTimeout(800);await p.screenshot({path:name+'_br1.png'});
await p.waitForTimeout(2000);await p.screenshot({path:name+'_br2.png'});
await p.waitForFunction(()=>game.bribeG&&game.bribeG.phase==='pick',null,{timeout:10000});
// click the blu-ray
const xy=await p.evaluate(()=>{const hk=hudK(),ow=VW,oh=VH;VW=ow/hk;VH=oh/hk;const b=game.bribeG,L=bribeLayout();VW=ow;VH=oh;const k=b.pos[b.items.indexOf('blu')];return [(L.x0+k*L.gap)*hk,L.y*hk]});
await p.mouse.click(xy[0],xy[1]);await p.waitForTimeout(1600);await p.screenshot({path:name+'_br3.png'});await p.mouse.click(200,200);
await p.waitForTimeout(3600);await p.screenshot({path:name+'_after.png'});console.log(name,await p.evaluate(()=>({g:!!game.bribeG,blu:P.skip.blu,bribes:game.bribes,sus:game.sus|0})),errs)}
await b.close()})();
