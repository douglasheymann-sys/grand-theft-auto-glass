// Headless playthrough simulator: a bot plays Charlie (steal -> drive to drop -> repeat) at fixed dt and counts Ray encounters.
const {chromium}=require('playwright');
const file=process.argv[2]||'/home/user/gtmg/index.html';const MINUTES=+(process.argv[3]||10);const SEED=+(process.argv[4]||1);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:'/home/user/gtmg/test/route.js'});
await p.goto('file://'+file);await p.waitForTimeout(400);await p.click('#skiptut');await p.waitForTimeout(300);
const r=await p.evaluate(async([MIN,SEED])=>{
  window.SIM=true;window.NOBLU=true;let rs=SEED*9301;Math.random=()=>{rs=(rs*9301+49297)%233280;return rs/233280};
  const M={chases:0,patrols:0,catches:0,busts:0,autoBribes:0,bribes:0,lost:0,rayLines:0,nearSecs:0,chaseSecs:0,steals:0,drops:0,sus:0};
  const ob=bribe;window.bribe=function(c,pro){M.bribes++;if(!pro){M.autoBribes++;M.catches++}return ob(c,pro)};
  const obu=busted;window.busted=function(){M.busts++;M.catches++;return obu()};
  const ot=toast;window.toast=function(t,c){if(/lost you/i.test(t))M.lost++;return ot(t,c)};
  const obb=bubble;window.bubble=function(e,t,d){if(e&&e.type==='cop')M.rayLines++;return obb(e,t,d)};
  const omc=makeCar;window.makeCar=function(type,...a){const c=omc(type,...a);if(type==='cop')c.simNew=true;return c};
  const s=P.skip;game.active='skip';s.blu=1;let target=null,route=null,ri=0,t=0,lastW=0,prevPat=null;const dt=1/30;
  const pickTarget=()=>{const me=posOf(s);const cs=cars.filter(c=>!c.driver&&c.windshield&&!c.isVan&&c.type!=='cop'&&c.type!=='cart'&&!inShopLot(c)&&dist(c,me)>250&&dist(c,me)<1100);return cs.length?cs[Math.floor(Math.random()*cs.length)]:null};
  while(t<MIN*60){
    if(game.state==='dialog'){advanceDialog();continue}
    if(game.state!=='play'){if(game.state==='over')break;t+=dt;continue}
    if(game.muffin||game.mini){game.muffin=null;game.mini=null}
    game.active="skip";s.mot=100;if(window.NOBLU)s.blu=0;
    if(!s.car){const c=cars.filter(c=>!c.driver&&!c.isVan&&c.type!=='cop'&&c.type!=='cart'&&c.type!=='beige').sort((a,b)=>dist(a,s)-dist(b,s))[0];if(c){s.x=c.x+20;s.y=c.y;enterCar(s)}}
    const me=posOf(s);
    if(s.carry>=3){if(target!=='drop'){target='drop';route=routeTo(me,shop.drop);ri=0}}
    else if(!target||target==='drop'||target.dead||!target.windshield||target.driver){target=pickTarget();route=target&&routeTo(me,target);ri=0}
    if(route){while(ri<route.length-1&&dist(route[ri],me)<60)ri++;const nx=route[ri];const a=Math.atan2(nx.y-me.y,nx.x-me.x);input.jx=Math.cos(a);input.jy=Math.sin(a);input.abs=true;
      if(target!=='drop'&&target&&dist(target,me)<70){if(s.car)exitCar(s);s.x=carFront(target).x;s.y=carFront(target).y;stealWindshield(target);M.steals++;target=null;}
      if(target==='drop'&&dist(shop.drop,me)<60){if(s.carry){deposit();M.drops++}target=null}}
    update(dt);t+=dt;
    for(const c of cars){if(c.simNew&&c.driver==='watch'){c.simNew=false;M.chases++}if(c.simNew&&c.patrol){c.simNew=false;M.patrols++}}
    const ray=cars.filter(c=>c.type==='cop'&&!c.dead&&(c.driver==='watch'||c.patrol));
    if(ray.some(c=>c.driver==='watch'))M.chaseSecs+=dt;
    if(ray.some(c=>dist(c,posOf(s))<200))M.nearSecs+=dt;
    // count chases that began from a converted patrol
    for(const c of ray)if(c.driver==='watch'&&!c.simCh){c.simCh=true;if(!c.simNew)M.chases+=0}
    if(game.cash<0)game.cash=0;
  }
  M.sus=Math.round(game.sus);M.nearSecs=Math.round(M.nearSecs);M.chaseSecs=Math.round(M.chaseSecs);M.state=game.state;return M},[MINUTES,SEED]);
console.log(file.split('/').pop(),'seed',SEED,JSON.stringify(r),errs.slice(0,2));await b.close()})();
