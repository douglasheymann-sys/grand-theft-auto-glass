// ===== Main loop & start =====
setup();
try{if(localStorage.getItem('gtmgpx_mute')==='1'){Audio_.muted=true;document.getElementById('bMute').textContent='×'}}catch(e){}
document.getElementById('helptext').innerHTML=isTouch
  ?'<b>Left thumb</b>: drag to move or drive. <b>ACTION</b>: hold to pry glass, tap to install. <b>CAR</b>: get in or out. <b>SWAP</b>: switch between Charlie and Dad. Follow the yellow GPS line to your next stop. Charlie gets tired, so send him on breaks. Turn your ringer on for sound, and tap 📻 to change the radio station.<br><br>Starring Dad, Charlie, Ray, Bino, Emily and Doug the Stapler.'
  :'<b>WASD / arrows</b> move and drive · <b>Space</b> pry or install · <b>E</b> get in/out of cars (and the van) · <b>Q</b> swap Charlie/Dad · <b>Shift</b> Installation Mode · <b>H</b> honk · <b>M</b> mute · <b>N</b> next radio station · <b>P</b> pause · follow the yellow GPS line<br><br>Starring Dad, Charlie, Ray, Bino, Emily and Doug the Stapler.';
try{const best=+localStorage.getItem('gtmg_best');if(best)document.getElementById('helptext').innerHTML+=`<br><br>Best run: <b>$${best.toLocaleString()}</b>`}catch(e){}
function startGame(skipTut){
  audioInit();if(Audio_.muted)setMuted(true);
  if(location.hash==='#ending'){document.getElementById('title').style.display='none';game.state='play';game.stage=10;game.flags.ray1=true;game.flags.clue1=game.flags.clue2=game.flags.clue3=true;Music.region='city';Music.want=musicWant();game.cash=10000;return} // preview link: jump straight to the ending
  document.getElementById('title').style.display='none';
  game.state='play';Music.region='city';Music.want=musicWant();
  if(skipTut){game.stage=10;game.emilyCD=90;game.flags.ray1=true;P.skip.blu=1;
    say([{who:'tip',text:'Tutorial skipped. Earn $10,000. Charlie steals, Dad installs, Ray takes Blu-rays, Doug the Stapler staples suspicion away, Emily dares Dad to eat hot muffins, and Bino hides from tornadoes. Good luck.'}]);return}
  game.stage=1;
  say([
    {who:'staff',text:'"Welcome to Mobile Glass Service! I\'m Bino, the receptionist. All weather service, including tornadoes. Business has been... slow."'},
    {who:'staff',text:'"Honestly, I\'d rather be sewing. Or in the kitchen. But SOMEBODY has to run Dad\'s schedule. For his own good. ...And mine."'},
    {who:'dad',text:'"Hmm." *breathes slowly through nose* "I need windshields to install. That is all I know how to do."'},
    {who:'skip',text:'"Hey boss. What if more windshields just... went missing? Hypothetically. Somebody would have to call a glass guy."'},
    {who:'dad',text:'"I didn\'t hear that, Charlie. I\'m going to go stand by my van."'},
    {who:'tip',text:isTouch?'You are CHARLIE, Dad\'s helper. Drag your left thumb to walk. Walk up to the front of a parked car (they glint; there\'s one right here in the lot) and HOLD the orange ACTION button.':'You are CHARLIE, Dad\'s helper. WASD to walk. Walk up to the front of a parked car (they glint; there\'s one right here in the lot) and HOLD SPACE.'}
  ]);
}
document.getElementById('play').addEventListener('click',()=>startGame(false));
document.getElementById('skiptut').addEventListener('click',()=>startGame(true));
let last=performance.now();
function frame(now){
  let dt=Math.min(0.05,(now-last)/1000);last=now;
  if(game.state==='dialog'){if(input.taps>0){input.taps=0;const d=game.dialog[0];if(d&&game.dlgT*70<d.text.length)game.dlgT=99;else advanceDialog()}}
  if(!window.SIM&&(game.state==='play'||game.state==='dialog'))update(dt);
  if(game.state==='ending')updateEnding(dt);
  if(game.state==='title'){game.t+=dt;game.camX=P.skip.x+Math.cos(game.t*0.05)*600;game.camY=P.skip.y+Math.sin(game.t*0.07)*400;
    for(const c of cars)if(c.driver==='npc'){trafficAI(c,dt);moveCar(c,dt)}}
  // engine sound
  if(Audio_.eng){const me=activeP();const c=me&&me.car;const on=c&&game.state==='play'&&!game.mini;const sp=c?carSpeed(c):0;
    Audio_.eng.g.gain.setTargetAtTime(on?0.05+sp/2500:0,Audio_.ac.currentTime,0.08);Audio_.eng.o.frequency.setTargetAtTime(40+sp*0.35,Audio_.ac.currentTime,0.08);
    const im=game.imode>0||!!game.mini;Audio_.lp.frequency.setTargetAtTime(im?420:game.onBreak?(1300+1000*Math.sin(game.t*1.7)):18000,Audio_.ac.currentTime,0.2);Audio_.drone.gain.setTargetAtTime(im?0.05:0,Audio_.ac.currentTime,0.3);
    if(!tornado)Audio_.roar.g.gain.setTargetAtTime(0,Audio_.ac.currentTime,0.3)}
  input.pAct=input.pCar=input.pSwap=input.pMode=input.pHorn=false;
  if(game.state!=='dialog'&&!game.mini&&!game.muffin&&!game.bribeG)input.taps=0;
  const showCtl=game.state==='play'&&!game.mini&&!game.muffin&&!game.bribeG;if(showCtl!==game._ctl){game._ctl=showCtl;document.getElementById('touch').style.visibility=showCtl?'visible':'hidden';if(!showCtl){input.held=false;input.jx=input.jy=0;stickId=null;stickHome()}}
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
