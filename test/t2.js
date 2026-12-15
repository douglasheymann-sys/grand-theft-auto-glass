const {chromium,devices}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  for(const [name,opts] of [['phone',{...devices['iPhone 13']}],['desk',{viewport:{width:1280,height:760}}],['land',{...devices['iPhone 13 landscape']}]]){
  const ctx=await b.newContext(opts);const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
  await p.click('#play');await p.waitForTimeout(300);
  await p.evaluate(()=>{game.dialog=[];game.state='play';game.stage=4});
  // simulate 40s of skip driving randomly
  await p.evaluate(()=>{P.skip.x=P.hatch.x;P.skip.y=P.hatch.y-30;input.pCar=true});
  const t0=Date.now();let frames=await p.evaluate(()=>{window._f=0;const f=()=>{window._f++;requestAnimationFrame(f)};requestAnimationFrame(f);return 0});
  for(let i=0;i<20;i++){await p.evaluate(i=>{const a=i*1.3;input.jx=Math.cos(a);input.jy=Math.sin(a);input.abs=true;if(i%5==0)input.pHorn=true},i);await p.waitForTimeout(400)}
  const fps=await p.evaluate(t=>window._f/((Date.now()-t)/1000),t0);
  await p.screenshot({path:`/home/user/gtmg/test/${name}_a.png`});
  // install mode + mini
  await p.evaluate(()=>{input.jx=input.jy=0;exitCar(P.skip);const c=cars.find(c=>!c.driver&&c.windshield&&!c.isVan&&c.type==='suv');c.windshield=false;createJob(c,true);game.active='dad';game.focus=100;input.pMode=true});
  await p.waitForTimeout(400);
  await p.screenshot({path:`/home/user/gtmg/test/${name}_b.png`});
  const st=await p.evaluate(()=>{const j=jobs[0];P.van.x=j.car.x+70;P.van.y=j.car.y;P.dad.x=carFront(j.car).x;P.dad.y=carFront(j.car).y+20;input.pAct=true;return {imode:game.imode,jobs:jobs.length}});
  await p.waitForTimeout(300);
  for(let i=0;i<8;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(80)}
  await p.waitForTimeout(300);
  await p.screenshot({path:`/home/user/gtmg/test/${name}_c.png`});
  for(let i=0;i<6;i++){await p.evaluate(()=>input.taps++);await p.waitForTimeout(900)}
  const r=await p.evaluate(()=>({cash:game.cash,mini:!!game.mini,npc:cars.filter(c=>c.driver==='npc').length,stuck:cars.filter(c=>c.driver==='npc'&&c.stuck>2).length,watch:cars.filter(c=>c.driver==='watch').length}));
  await p.evaluate(()=>{game.sus=100});await p.waitForTimeout(300);
  await p.screenshot({path:`/home/user/gtmg/test/${name}_d.png`});
  console.log(name,'fps',fps.toFixed(1),st,r,'errors',errs);
  await ctx.close();}
  await b.close();
})();
