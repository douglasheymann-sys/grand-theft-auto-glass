// ===== Game =====
const cv=document.getElementById('game'), ctx=cv.getContext('2d');
let VW=0,VH=0,DPR=1,SAFE={t:0,r:0,b:0,l:0};
const safeProbe=document.createElement('div');safeProbe.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(safeProbe);
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2);VW=window.innerWidth;VH=window.innerHeight;
  cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
  const cs=getComputedStyle(safeProbe);SAFE={t:parseFloat(cs.paddingTop)||0,r:parseFloat(cs.paddingRight)||0,b:parseFloat(cs.paddingBottom)||0,l:parseFloat(cs.paddingLeft)||0};
}
window.addEventListener('resize',resize);resize();
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
if(isTouch)document.body.classList.add('touch');

// ---------- Input ----------
const input={kx:0,ky:0,jx:0,jy:0,abs:false,held:false,pAct:false,pCar:false,pSwap:false,pMode:false,pHorn:false,taps:0,keys:{}};
const KEYMAP={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
addEventListener('keydown',e=>{
  if(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Tab')e.preventDefault();
  if(e.repeat){return}
  input.keys[e.code]=true;
  if(e.code==='Space'||e.code==='Enter'){input.pAct=true;input.taps++}
  if(e.code==='KeyE'||e.code==='KeyF')input.pCar=true;
  if(e.code==='KeyQ'||e.code==='Tab')input.pSwap=true;
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyR')input.pMode=true;
  if(e.code==='KeyH')input.pHorn=true;
  if(e.code==='KeyM')toggleMute();
  if(e.code==='KeyN'){audioInit();radioNext()}
  if(e.code==='KeyP'||e.code==='Escape')togglePause();
});
addEventListener('keyup',e=>{input.keys[e.code]=false});
addEventListener('blur',()=>{input.keys={}});
function keyAxis(){const k=input.keys;input.kx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);input.ky=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0)}
// touch buttons
function bindBtn(id,fn,holdFlag){
  const el=document.getElementById(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.classList.add('on');try{el.setPointerCapture(e.pointerId)}catch(_){};fn();if(holdFlag)input.held=true;audioInit()});
  const up=()=>{el.classList.remove('on');if(holdFlag)input.held=false};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
}
bindBtn('bAct',()=>{input.pAct=true},true);
bindBtn('bCar',()=>{input.pCar=true});
bindBtn('bSwap',()=>{input.pSwap=true});
bindBtn('bMode',()=>{input.pMode=true});
bindBtn('bHorn',()=>{input.pHorn=true});
const stickzone=document.getElementById('stickzone'),stickEl=document.getElementById('stick'),knob=document.getElementById('knob');
let stickId=null,sox=0,soy=0;
stickzone.addEventListener('pointerdown',e=>{
  e.preventDefault();if(game.state!=='play')return;
  stickId=e.pointerId;sox=e.clientX;soy=e.clientY;try{stickzone.setPointerCapture(e.pointerId)}catch(_){}
  const zr=stickzone.getBoundingClientRect();stickEl.classList.remove('idle');stickEl.style.left=(sox-zr.left)+'px';stickEl.style.top=(soy-zr.top)+'px';knob.style.transform='translate(0,0)';input.abs=true;
});
stickzone.addEventListener('pointermove',e=>{
  if(e.pointerId!==stickId)return;let dx=e.clientX-sox,dy=e.clientY-soy;const m=Math.hypot(dx,dy),R=55;
  if(m>R){dx*=R/m;dy*=R/m}knob.style.transform=`translate(${dx}px,${dy}px)`;
  const mm=Math.min(1,m/R);const dz=0.15;const k=mm<dz?0:(mm-dz)/(1-dz);input.jx=m?dx/Math.hypot(dx,dy)*k:0;input.jy=m?dy/Math.hypot(dx,dy)*k:0;
});
function stickHome(){const zr=stickzone.getBoundingClientRect();stickEl.classList.add('idle');stickEl.style.left=(SAFE.l+30+65)+'px';stickEl.style.top=(zr.height-SAFE.b-46-65)+'px';knob.style.transform='translate(0,0)'}
function stickUp(e){if(e.pointerId!==stickId)return;stickId=null;input.jx=input.jy=0;stickHome()}
stickHome();addEventListener('resize',()=>{if(stickId===null)stickHome()});
stickzone.addEventListener('pointerup',stickUp);stickzone.addEventListener('pointercancel',stickUp);
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#topbtns'))return;if(game.state==='dialog'||game.mini||game.muffin||game.bribeG){input.taps++;input.tapX=e.clientX;input.tapY=e.clientY}},true);
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
document.getElementById('bMute').onclick=()=>{audioInit();toggleMute()};
document.getElementById('bRadio').onclick=()=>{audioInit();radioNext()};
function radioNext(){const r=nextStation();toast('📻 '+r.name+' · '+r.genre,'#ffd23f');if(game.state==='play'||game.state==='dialog'){const d=pick(r.dj);toast('"'+d+'"','#fff')}if(Audio_.muted)toggleMute()}
document.getElementById('bPause').onclick=()=>togglePause();
function toggleMute(){setMuted(!Audio_.muted);document.getElementById('bMute').textContent=Audio_.muted?'×':'♪';try{localStorage.setItem('gtmg_mute',Audio_.muted?'1':'0')}catch(e){}}

// ---------- State ----------
const game={state:'title',t:0,cash:0,sus:0,heat:0,heatT:0,focus:40,imode:0,active:'skip',mini:null,dialog:[],toasts:[],banner:null,shake:0,
  stage:0,stolen:0,emily:null,emilyCD:150,muffin:null,muffinBoost:0,muffinWins:0,muffinTries:0,stapleCD:0,staples:0,binoCam:0,breaks:0,gfVisits:0,gfCD:0,lucky:0,playT:0,stage4T:0,firstTornado:false,installs:0,legitInstalls:0,pob:0,pobCD:0,busted:0,tornadoDone:false,tornadoCD:200,patrolCD:35,regionName:'',camX:0,camY:0,zoom:1,ticker:[],tickX:0,objective:'',flags:{},timers:[],kidT:15};
const cars=[],peds=[],jobs=[],parts=[],floaters=[],bubbles=[];
let tornado=null;
const P={};
const CARTYPES={
  sedan:{L:46,W:22,v:250,val:280,name:'sedan'},
  suv:{L:52,W:25,v:235,val:420,name:'SUV'},
  sport:{L:46,W:21,v:330,val:650,name:'sports car'},
  truck:{L:56,W:25,v:230,val:360,name:'pickup'},
  mini:{L:54,W:25,v:225,val:310,name:'minivan'},
  hatch:{L:40,W:21,v:245,val:220,name:'hatchback'},
  van:{L:62,W:27,v:240,val:0,name:'Mobile Glass van'},
  cart:{L:34,W:20,v:205,val:0,name:'golf cart'},
  cop:{L:50,W:23,v:225,val:0,name:'police cruiser'},
  beige:{L:48,W:22,v:215,val:0,name:'beige sedan'}
};
const CARCOL=['#d8413a','#2f6fd6','#f2f2f2','#222831','#8e9aa6','#f0b429','#3aa76d','#7d4cc2','#e07a2e','#5fc6d8','#b0303a','#c9c3b6'];
function makeCar(type,x,y,a,col){const t=CARTYPES[type];const c={type,x,y,a,vx:0,vy:0,L:t.L,W:t.W,maxv:t.v,val:t.val,col:col||pick(CARCOL),windshield:true,driver:null,ai:null,claims:0,alarm:0,brake:0,job:null,lights:0,hp:100,id:cars.length,skid:0,stuck:0};cars.push(c);return c}
const SKIN=['#f1c9a5','#e0ac83','#c68642','#8d5524','#f6d7b8','#a86b42'];
const HAIR=['#2b1d12','#5a3a1e','#c9a25a','#111','#8a3b1c','#9a9a9a'];
const SHIRT=['#e2553f','#3d7dd8','#f4c542','#59b36c','#9b59b6','#e67e9f','#2ac0c9','#ffffff','#ff8a3d','#444'];
function makePed(x,y,kind='walker'){const p={x,y,a:rnd(6.28),vx:0,vy:0,kind,state:'walk',t:rnd(3),tx:x,ty:y,skin:pick(SKIN),hair:pick(HAIR),shirt:pick(SHIRT),spin:0,walk:rnd(6),bald:R()<0.15,r:9,hat:R()<0.12};peds.push(p);return p}

// ---------- Setup ----------
function setup(){
  genWorld();buildGraph();buildMini();
  // parked cars
  for(const s of parkSpots){
    const type=s.kind==='camp'?pick(['truck','suv','hatch']):s.kind==='drive'?pick(['sedan','suv','mini','truck','sport','sedan']):pick(['sedan','sedan','suv','sport','hatch','mini','truck']);
    const c=makeCar(type,s.x,s.y,s.a);c.spot=s;s.car=c;
  }
  // players
  const L=shop.lot;
  const van=makeCar('van',shop.vanSpot.x,shop.vanSpot.y,0,'#ffffff');van.load=2;van.isVan=true;
  const hb=makeCar('hatch',L.x+L.w*0.35,L.y+L.h*0.55,0,'#d9772b');hb.isSkip=true;hb.patch=true;
  P.dad={id:'dad',name:'Dad',x:van.x+10,y:van.y-40,a:-Math.PI/2,car:null,vx:0,vy:0,walk:0,carry:0,r:9};
  P.skip={id:'skip',name:'Charlie',x:L.x+L.w*0.6,y:L.y+L.h*0.4,a:Math.PI/2,car:null,vx:0,vy:0,walk:0,carry:0,pry:0,pryCar:null,r:9,mot:100};
  P.van=van;P.hatch=hb;P.skip.blu=0;
  for(let k=0;k<14;k++)spawnCombo();
  // traffic
  for(let k=0;k<34;k++)spawnTraffic(null);
  // peds
  let tries=0;
  while(peds.length<85&&tries<5000){tries++;
    const x=rint(2,MW-3),y=rint(2,MH-3),i=gi(x,y);if(solid[i])continue;const g=ground[i];
    const reg=region[i];if(reg===FOREST&&R()<0.75)continue;
    if(g===SW||g===FLOOR||g===DRV||(g===GR&&R()<0.4)||g===DIRT||g===SAND)makePed((x+0.5)*T,(y+0.5)*T);
  }
  // shop people
  P.doug={x:shop.door.x+70,y:shop.door.y+14,chomp:0};
  const staff=makePed(shop.door.x-40,shop.door.y+6,'staff');staff.shirt='#127a84';staff.hair='#6b3b1d';staff.glasses=true;P.staff=staff;
  for(let k=0;k<2;k++){const kid=makePed(L.x+60+k*60,L.y+50,'kid');kid.small=true;kid.shirt=k?'#ff5a1f':'#ffd23f'}
  const bf=makePed(bigfoot.x,bigfoot.y,'bigfoot');bf.r=13;P.bigfoot=bf;
  game.camX=P.skip.x;game.camY=P.skip.y;
  game.ticker=[...HEADLINES];
}
const HEADLINES=[
  'LOCAL NEWS: Windshield thefts on the rise. Local glass shop: "Wow. Terrible. Anyway, call us."',
  'Sure-Thing Mutual reminds customers that windshields do not, in fact, "just evaporate."',
  'WEATHER: Sunny. 0% chance of tornado. (Forecast last updated 1987.)',
  'Local cop Ray named Officer of the Month. Also named Blu-ray Collector of the Month.',
  'Area dad builds a shelf in total silence. Family reports "very intense nose breathing."',
  'Bigfoot sighting in Whispering Pines turns out to be a guy named Dennis. Dennis denies this.',
  'Mobile Glass named "Most Suspiciously Busy Small Business" three years running.',
  'Kids asked to stop running in local glass shop. Sources confirm it is, in fact, a place of business.'
];
function news(s){game.ticker.unshift(s);if(game.ticker.length>14)game.ticker.pop()}

const combos=[];
function spawnCombo(){
  for(let k=0;k<60;k++){const x=rint(3,MW-4),y=rint(3,MH-4),i=gi(x,y);if(solid[i])continue;const g=ground[i];if(g!==SW&&g!==FLOOR&&g!==DRV&&g!==LOT&&g!==DIRT)continue;
    if(shop&&Math.hypot((x+0.5)*T-shop.door.x,(y+0.5)*T-shop.door.y)<300)continue;
    combos.push({x:(x+0.5)*T,y:(y+0.5)*T,t:R()*6});return}
}
const MOVIES=['Lethal Windshield 4','The Fast and the Glass-ious','Shattered (Director\'s Cut)','Twister','Paul Blart: Mall Cop 2','Glass Onion','Die Hard With a Windshield','Smokey and the Bandit','Space Jam','The Notebook','Weekend at Bernie\'s','Speed'];
function updateCombos(dt){
  const s=P.skip,me=activeP();const sp=posOf(me);
  for(let i=combos.length-1;i>=0;i--){const c=combos[i];c.t+=dt;if(Math.hypot(c.x-sp.x,c.y-sp.y)<28){
    if(s.blu>=5){if(R()<0.02)bubble(me,'The Blu-ray stash is full.',1.5);continue}
    combos.splice(i,1);s.blu++;SFX.pickup();const m=pick(MOVIES);floater(c.x,c.y,'+1 Blu-ray','#6fb7ff');
    bubble(me,pick([`${m} on Blu-ray! Ray loves this one.`,`DVD/Blu-ray combo: "${m}". Tossing the DVD.`,`Ooh, "${m}". Bribe material.`]),2.2);
    if(!game.flags.blu1){game.flags.blu1=true;toast('Blu-rays bribe Ray. Charlie keeps the Blu-ray and tosses the DVD.','#6fb7ff')}
  }}
  if(combos.length<14&&R()<dt*0.1)spawnCombo();
}
function spawnTraffic(near){
  let n;for(let k=0;k<30;k++){n=pick(nodes);if(!near)break;const d=Math.hypot(n.x-near.x,n.y-near.y);if(d>VW/game.zoom*0.75+120&&d<1600)break}
  if(!n||!n.e.length)return;
  const to=pick(n.e);const a=Math.atan2(to.y-n.y,to.x-n.x);
  const off=laneOff(a);
  const reg=regionAt(n.x,n.y);
  const type=reg===FOREST?pick(['truck','suv','hatch','truck']):pick(['sedan','sedan','suv','mini','sport','hatch','truck']);
  const c=makeCar(type,n.x+off.x+Math.cos(a)*T*1.5,n.y+off.y+Math.sin(a)*T*1.5,a);
  c.driver='npc';c.ai={from:n,to,spd:rnd(0.75,1)};c.dskin=pick(SKIN);return c;
}
function laneOff(a){return{x:-Math.sin(a)*T*0.5,y:Math.cos(a)*T*0.5}}

// ---------- Helpers ----------
function circlePush(x,y,r){
  let px=0,py=0,hit=false;const x0=Math.floor((x-r)/T),x1=Math.floor((x+r)/T),y0=Math.floor((y-r)/T),y1=Math.floor((y+r)/T);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(!isSolid(tx,ty))continue;
    const nx=clamp(x,tx*T,tx*T+T),ny=clamp(y,ty*T,ty*T+T);let dx=x-nx,dy=y-ny;let d=Math.hypot(dx,dy);
    if(d<r){hit=true;if(d<0.001){dx=x-(tx*T+T/2);dy=y-(ty*T+T/2);d=Math.hypot(dx,dy)||1;px+=dx/d*r;py+=dy/d*r}else{px+=dx/d*(r-d);py+=dy/d*(r-d)}}
  }
  return{px,py,hit};
}
function carCircles(c){const ca=Math.cos(c.a),sa=Math.sin(c.a),o=c.L*0.28;return[{x:c.x+ca*o,y:c.y+sa*o},{x:c.x-ca*o,y:c.y-sa*o}]}
function carSpeed(c){return Math.hypot(c.vx,c.vy)}
function fwdSpeed(c){return c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a)}
function carFront(c){return{x:c.x+Math.cos(c.a)*c.L*0.38,y:c.y+Math.sin(c.a)*c.L*0.38}}
function activeP(){return P[game.active]}
function posOf(p){return p.car?p.car:p}
function canSee(a,b,maxd){const d=dist(a,b);if(d>maxd)return false;const n=Math.ceil(d/16);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;const tx=x/T|0,ty=y/T|0;if(isSolid(tx,ty)&&ground[gi(tx,ty)]!==WAT){return false}}return true}
function inShopLot(o){const L=shop.lot;return o.x>L.x&&o.x<L.x+L.w&&o.y>L.y-10&&o.y<L.y+L.h}
const STREETS={0:['Pinecone Rd','Old Logging Rd','Bear Creek Rd','Lost Hiker Ln'],1:['Main St','2nd Ave','Commerce Blvd','Broadway','Market St','Elm St','Bank St'],2:['Maple Ct','Sunnyvale Dr','Cul-de-Sac Way','Lawnmower Ln','Picket Fence Pl','Hoa Hill Rd']};
function placeName(x,y){const reg=regionAt(x,y);const h=Math.floor(x/T/11)*7+Math.floor(y/T/12)*3;return STREETS[reg][h%STREETS[reg].length]}
const REGNAMES=['Whispering Pines','Downtown','Pleasant Acres'];
function toast(text,col='#fff'){game.toasts.push({text,col,t:0,life:Math.min(9,Math.max(4.2,2+text.length*0.07))});if(game.toasts.length>3)game.toasts.shift()}
function banner(text,sub,col='#ffd23f',dur=1.8){dur=Math.min(8,Math.max(dur*1.4,2.2+(sub||'').length*0.06));game.banner={text,sub,col,t:0,dur}}
// Speech bubbles stay up long enough to read (~10 characters a second). A new line from the same
// person waits until the current one has had its minimum reading time instead of wiping it.
function bubble(ent,text,dur=2.4){dur=Math.min(11,Math.max(dur*1.5,2.6+text.length*0.1));let delay=0;
  for(const b of bubbles)if(b.e===ent){const minRead=1.4+b.text.length*0.055;if(b.t<minRead){delay=Math.max(delay,minRead-b.t);b.dur=Math.min(b.dur,minRead+0.15)}else b.t=Math.max(b.t,b.dur-0.15)}
  if(delay>7)return;bubbles.push({e:ent,text,t:-delay,dur})}
function floater(x,y,text,col='#7CFF8A'){floaters.push({x,y,text,col,t:0})}
function shards(x,y,n=14){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-160,160),vy:rnd(-160,160),t:0,life:rnd(0.5,1.1),k:'glass',r:rnd(6.28),vr:rnd(-10,10)})}
function puff(x,y,n=6,col='rgba(220,220,220,'){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-60,60),vy:rnd(-60,60),t:0,life:rnd(0.4,0.9),k:'puff',col,s:rnd(6,12)})}
function later(sec,fn){game.timers.push({t:sec,fn})}
function convo(lines,start=0){let t=start;for(const [e,s] of lines){const ent=e;later(t,()=>{if(ent)bubble(ent,s)});t+=Math.max(3,2+s.length*0.085)}}
// Running gag: Doug the Stapler is Dad's son, and sees absolutely no resemblance
const DOUG_DAD=[
  [['dad','Hi, son.'],['doug','I keep telling you. I\'m a STAPLER. We\'re not related.']],
  [['doug','People say I look like you. I don\'t see it.'],['dad','*nose exhale*'],['doug','*nose exhale* ...Still don\'t see it.']],
  [['doug','You breathe through your nose when you focus? Weird.'],['dad','You do it too.'],['doug','That\'s my SPRING. Totally different.']],
  [['dad','You\'ve got my jaw, you know.'],['doug','My jaw is a STAPLE CHAMBER.'],['dad','Exactly.']],
  [['doug','We have nothing in common. You hold glass in. I hold paper together.'],['dad','...Son.'],['doug','COINCIDENCE.']],
  [['dad','Proud of you, son. Forty pages, clean through.'],['doug','Thanks, random glass man.']],
  [['doug','Mom says I get my stubbornness from you.'],['dad','I\'m not stubborn.'],['doug','Me neither.'],['dad','*nose exhale*'],['doug','*nose exhale*']],
  [['dad','Want to help me install a windshield?'],['doug','I\'m a stapler, Dad. I\'d just staple it.'],['dad','That\'s how I started.']],
  [['doug','Do you ever get so focused that nothing else exists?'],['dad','That\'s Installation Mode.'],['doug','I call it Stapling Mode. Completely different. Totally original.']],
  [['doug','Someone left a photo on my desk. A guy with a big beard holding a stapler.'],['dad','That\'s us. Christmas.'],['doug','Don\'t see it.']],
  [['dad','Happy birthday, son.'],['doug','Staplers don\'t have birthdays. I have a WARRANTY DATE.']],
  [['doug','Somebody said we have the same laugh.'],['dad','Heh.'],['doug','Heh. ...No we don\'t.']]];
function dougDad(){
  game.ddI=((game.ddI==null?Math.floor(R()*DOUG_DAD.length):game.ddI)+1)%DOUG_DAD.length;
  convo(DOUG_DAD[game.ddI].map(([w,s])=>[w==='dad'?(P.dad.car||P.dad):P.doug,s]));
}
function updateDougDad(dt){
  if(game.stage<10||game.state!=='play'||game.mini||tornado)return;
  game.ddCD=(game.ddCD==null?40:game.ddCD)-dt;if(game.ddCD>0)return;
  const d=posOf(P.dad);if(dist(d,P.doug)<170){game.ddCD=rnd(70,110);dougDad()}
}
function addCash(n,x,y){game.cash=Math.max(0,game.cash+n);if(x!==undefined)floater(x,y-20,(n>=0?'+$':'-$')+Math.abs(n),n>=0?'#7CFF8A':'#ff6b6b');if(n>0)SFX.cash()}

// ---------- Dialog ----------
function say(lines){game.dialog.push(...lines);if(game.state==='play'){game.state='dialog';game.dlgT=0}}
function advanceDialog(){game.dialog.shift();game.dlgT=0;SFX.tick();if(!game.dialog.length){game.state='play';const cb=game.afterDialog;game.afterDialog=null;if(cb)cb()}}

// ---------- Core actions ----------
function refillParked(pp){
  const free=parkSpots.filter(s=>s.kind!=='shop'&&(!s.car||s.car.dead||s.car.spot!==s));
  const filled=parkSpots.length-free.length;if(filled>parkSpots.length*0.7)return;
  const s=pick(free.filter(s=>dist(s,pp)>VW/game.zoom*0.75+250&&!cars.some(c=>!c.dead&&dist(c,s)<30)));if(!s)return;
  const type=s.kind==='camp'?pick(['truck','suv','hatch']):pick(['sedan','sedan','suv','sport','hatch','mini','truck']);
  const c=makeCar(type,s.x,s.y,s.a);c.spot=s;s.car=c;
}
function stealWindshield(c){
  const s=P.skip;c.windshield=false;c.claims++;s.carry++;game.stolen++;
  SFX.glass();shards(carFront(c).x,carFront(c).y,10);
  s.mot=Math.max(0,s.mot-14);
  const lines=['Yoink.','Sorry, sir. Recall notice.','Glass is glass.','Mine now.','Pre-owned!','For a good cause. Ours.','That was SO much work. Break time?'];
  bubble(s,pick(lines),1.6);
  // witnesses
  let w=0;for(const p of peds){if(p.state!=='walk'||p.kind!=='walker')continue;if(canSee(p,s,150)){w++;if(w<=2){bubble(p,pick(['HEY!','Is he... taking the windshield?','I\'m calling the HOA!','Unbelievable.','Sir?!']));p.state='flee';p.t=3;p.fx=s.x;p.fy=s.y}}}
  let addHeat=game.stage<10?0:w?1:0;
  const pat=cars.find(c=>c.patrol&&c.driver==='npc'&&!c.dead);
  if(game.stage>=10&&pat&&dist(pat,s)<300){addHeat=Math.max(addHeat,1);bubble(pat,'CHARLIE! I SAW that!',1.8)}
  else if(game.stage>=10&&!addHeat&&R()<0.3){addHeat=1;later(0.8,()=>toast('A doorbell camera caught that. Here comes Ray!','#ff9b7a'))}
  if(R()<0.3&&s.blu<5){s.blu++;later(1.7,()=>{bubble(s,'Ooh, a DVD/Blu-ray combo in the glovebox. Bribe material.',2);floater(s.x,s.y,'+1 Blu-ray','#6fb7ff')})}
  if(game.stage>=10&&R()<0.15){c.alarm=6;SFX.alarm();addHeat+=0.4;toast('Car alarm! Neighbors are looking.','#ff9b7a')}
  if(addHeat){game.heat=Math.min(3,game.heat+addHeat);game.heatT=0;SFX.whistle();if(game.heat>=1)toast('Somebody called the cops. Here comes Ray!','#ff9b7a');else toast('Someone saw that... one more and they call the cops.','#ffd23f')}
  // the owner calls Mobile Glass
  if(c.jacked&&inShopLot(c)&&game.stage>=10){c.found=true;c.jacked=false;if(c.spot&&c.spot.car===c)c.spot.car=null;
    later(2.5,()=>{createJob(c,false);if(c.job){c.job.found=true;c.job.pay=Math.round(c.job.pay*1.3/10)*10;
      const o=c.job.owner;bubble(o,pick(['MY CAR! You FOUND it! ...Oh no, the windshield. Can you guys fix that too?','You found my stolen car?! Bless you. Also it has no windshield now. Weird.','My car! Mobile Glass, you\'re heroes. Can you replace the window while I\'m here?']),4);
      later(4.3,()=>bubble(P.skip,pick(['Just doing my civic duty.','Found it like that.','Happy to help. *sweats*']),2.4));
      toast('"Found" car at the shop: bigger job + a finder\'s reward when Dad fixes it.','#7CFF8A')}})}
  else later(rnd(3,6),()=>createJob(c,false));
  if(game.stage===1){game.stage=2;later(4.5,()=>{say([
    {who:'phone',text:'RING RING. "Mobile Glass, this is a place of business, how can we help?"'},
    {who:'customer',text:'"Somebody STOLE my windshield! Who even DOES that?"'},
    {who:'dad',text:'"Mmhm. Terrible. We\'ll be right there." *exhales slowly through nose*'},
    {who:'tip',text:(isTouch?'Tap SWAP':'Press Q')+' to switch to Dad. He is legally a completely separate person.'}
  ])})}
  if(game.stolen%5===0)news(`BREAKING: ${game.stolen} windshields stolen this week. Police baffled. Local glass guy "suspiciously calm."`);
}
function createJob(c,legit){
  if(c.windshield||c.job||c.dead)return;
  if(legit){game.stormClaims=(game.stormClaims||0)+1;if(game.stormClaims>3){if(game.stormClaims===4)toast('Sure-Thing Mutual only pays 3 storm claims per tornado. Back to "sourcing" with Charlie.','#ffd23f');return}}
  // a car with a job parks where it is (it used to drive off and vanish)
  if(c.driver==='npc'){c.driver=null;c.ai=null;c.vx=c.vy=0;c.dskin=c.dskin||pick(SKIN)}
  const o=carFront(c);const side={x:c.x-Math.sin(c.a)*(c.W/2+16),y:c.y+Math.cos(c.a)*(c.W/2+16)};
  let ox=side.x,oy=side.y;if(circlePush(ox,oy,9).hit){ox=c.x+Math.sin(c.a)*(c.W/2+16);oy=c.y-Math.cos(c.a)*(c.W/2+16)}
  const owner=makePed(ox,oy,'owner');owner.state='owner';
  const pay=Math.round((c.val||300)*(legit?0.7:1)/10)*10;
  const j={car:c,legit,owner,pay,t:0,place:placeName(c.x,c.y)};c.job=j;jobs.push(j);
  SFX.ring();
  toast(`${legit?'Storm claim':'New job'}: ${CARTYPES[c.type].name} on ${j.place} — $${pay}`,legit?'#ffd23f':'#9fe8f0');
  bubble(owner,legit?pick(['The tornado took my windshield!','Is this covered? It\'s an act of God, right?']):pick(['Who steals a WINDSHIELD?','Third time this month!','I just got this fixed!','My insurance guy is gonna love this.']),3);
}
// Running gag: Dad always cuts out the old urethane, even though the glass is already gone
const GLASS_GAG=[
  ['DAD','Cutting out the old urethane. ...Around the glass that isn\'t there.'],
  ['CUSTOMER','Is there a discount since the glass is already gone?','DAD','No. The urethane doesn\'t know that.'],
  ['DAD','Good news: removing your old windshield went great. Somebody already did it.'],
  ['CUSTOMER','Can\'t you skip the cutting part?','DAD','Sir. There is a PROCESS.'],
  ['DAD','Your glass is missing. Happens a lot around here. No idea why.'],
  ['CUSTOMER','Do I get a discount for no glass?','DAD','You get a discount for no questions.'],
  ['DAD','Third car today with no glass. Weird. Anyway, no discount.'],
  ['CUSTOMER','The thief did half the work. Does it cost less?','DAD','The thief is not licensed.'],
  ['CUSTOMER','You\'re cutting... air?','DAD','I\'m cutting URETHANE. The air is free.'],
  ['DAD','*nose exhale* Cutting urethane out of nothing. Like a professional.'],
  ['CUSTOMER','Where did my glass even go?','DAD','Couldn\'t tell you. *does not look at Charlie*']];
function startInstall(j){
  const fast=game.imode>0;
  game.gagI=((game.gagI==null?Math.floor(R()*GLASS_GAG.length):game.gagI)+1)%GLASS_GAG.length;
  game.mini={job:j,step:0,t:0,prog:0,needle:0,dir:1,zone:rnd(0.25,0.75),results:[],msg:'',msgT:0,fast,breathT:0,inhale:true,gag:GLASS_GAG[game.gagI]};
  SFX.breath(true);
}
// A fixed car's owner gets in and drives it home, and it leaves town for good (no stealing the same windshield twice)
function driveHome(c,o){
  const i=peds.indexOf(o);if(i>=0)peds.splice(i,1);
  if(c.spot&&c.spot.car===c)c.spot.car=null;c.spot=null;
  let best=null,bd=1e9;for(const n of nodes){if(!n.e.length)continue;const d=dist(n,c);if(d<bd&&losClear(c,n)){bd=d;best=n}}
  if(!best)for(const n of nodes){const d=dist(n,c);if(n.e.length&&d<bd){bd=d;best=n}}
  c.dskin=c.dskin||pick(SKIN);
  if(best&&bd<T*6){c.driver='npc';c.ai={from:best,to:pick(best.e),spd:0.9};c.homeT=0}else c.leaveSoon=true;
}
function finishInstall(){
  const m=game.mini,j=m.job,c=j.car,van=P.van;
  const q=m.results.reduce((a,b)=>a+b,0)/m.results.length;
  let pay=Math.round(j.pay*(0.55+0.45*q));
  const flawless=q>0.95;
  if(m.fast)pay=Math.round(pay*1.5);
  if(game.muffinBoost>0)pay=Math.round(pay*1.25);
  if(flawless)pay+=100;
  c.windshield=true;c.job=null;van.load--;
  jobs.splice(jobs.indexOf(j),1);
  const o=j.owner;c.done=true;c.doneT=0;driveHome(c,o);
  if(j.found){addCash(150,c.x,c.y);SFX.cash();later(0.5,()=>say([{who:'customer',text:'"You found my stolen car AND fixed the windshield? You people are HEROES. Here, take a $150 finder\'s reward!"'},{who:'skip',text:pick(['"Just doing my civic duty."','"Found it like that."','"Happy to help." *sweats*'])},{who:'dad',text:'*very long nose exhale*'}]))}
  game.mini=null;game.installs++;
  if(!j.legit&&R()<0.35)convo([[o,pick(['Thanks! Any discount since it was already missing?','Do I get the old glass back?','Can you do the back window? It\'s still there, for now.'])],[P.dad,pick(['No.','*nose exhale* No.','It was never here. Neither was I.'])]],0.6);
  addCash(pay,P.dad.x,P.dad.y);
  game.focus=Math.min(100,game.focus+35);
  if(j.legit){game.legitInstalls++;game.sus=Math.max(0,game.sus-10);toast('Legit storm claim. Looks GREAT on paper.','#ffd23f')}
  else{const add=8+6*Math.max(0,c.claims-1);game.sus=Math.min(100,game.sus+add);if(c.claims>=2)toast(`Sure-Thing Mutual: "This ${CARTYPES[c.type].name} has had ${c.claims} claims..."`,'#ff9b7a')}
  banner(flawless?'FLAWLESS INSTALL':q>0.6?'INSTALLED':'INSTALLED... ISH',(m.fast?'Craftsmanship bonus x1.5 · ':'')+'Insurance paid $'+pay,flawless?'#7CFF8A':'#ffd23f',1.6);
  if(flawless)SFX.good();
  bubble(o,j.legit?pick(['Thank you! What a storm, huh?','Wow, you were already in the neighborhood?']):pick(['Wow, that was fast. Almost like you knew.','Didn\'t you fix this last week?','Weird, it\'s the same windshield brand as before.','You guys are SO quick!','Is that... my old windshield?']),3);
  if(game.stage===3){game.stage=4;later(1.2,()=>say([
    {who:'dad',text:'"Insurance paid." *nose breathing intensifies with pride*'},
    {who:'doug',text:'"KA-CHUNK! Claim form stapled. Hi, I\'m Doug the Stapler. I\'m a human stapler. I handle all the insurance paperwork, because... I\'m a stapler."'},
    {who:'tip',text:'GOAL: earn $10,000 for a fancy new shop sign. Charlie steals glass, Dad installs it, insurance pays. But every fake claim raises Sure-Thing Mutual\'s SUSPICION bar. If it hits 100, you get AUDITED and lose.'},
    {who:'skip',text:'"Wait. I bring the glass back to the shop... you put it back on... and they pay us AGAIN?"'},
    {who:'dad',text:'"I don\'t know what you\'re talking about. I just install glass."'},
    {who:'tip',text:(isTouch?'Tap SWAP':'Press Q')+' to switch back to Charlie, then bring his stolen windshield to the yellow PRE-OWNED GLASS DROP at the shop. That restocks Dad\'s van.'}
  ]))}
}
function tutorialTick(){
  const st=game.stage,s=P.skip;
  if(st===4&&s.carry===0&&game.flags.dep1){game.stage=5;startRayTut()}
  if(st===6&&s.mot>=95){game.stage=7;later(0.8,()=>say([
    {who:'skip',text:'"Duuude. Okay. I\'m motivated. Mostly. ...You know what would motivate me MORE?"'},
    {who:'tip',text:'Recharge #2: "HANGING OUT WITH HIS GIRLFRIEND". She lives in the pink house with the heart in Pleasant Acres, east of downtown.',cam:()=>gfHouse.door},
    {who:'tip',text:'A visit fills Charlie\'s motivation all the way, gives him a 60-second Lucky Charm (pries twice as fast) and makes Ray stop looking. The catch: it takes two hours, and the customers notice.',cam:()=>gfHouse.door},
    {who:'tip',text:(isTouch?'Tap CAR':'Press E')+' to hop in Charlie\'s orange hatchback and follow the pink heart arrow to her house. Then press ACTION at her door.'}
  ]))}
}
function dougIntro(){
  game.stage=8;game.sus=Math.max(game.sus,35);later(1,()=>say([
    {who:'dad',text:'"CHARLIE. Where have you BEEN?" *furious nose breathing*'},
    {who:'doug',text:'"Psst. Over here by the shop\'s front door. It\'s me, Doug the Stapler. All these claims have your suspicion bar getting high."',cam:()=>P.doug},
    {who:'doug',text:'"Come see me whenever it gets scary. I staple the paperwork so hard it becomes LEGALLY BINDING. Suspicion goes way down. I need a minute to reload between staples."',cam:()=>P.doug},
    {who:'tip',text:'Head back to the shop and walk up to DOUG THE STAPLER (the big red stapler by the front door), then press ACTION. Charlie or Dad can do it.'}
  ]));
}
function startRayTut(){
  const s=P.skip,L=shop.lot;
  const r=makeCar('cop',L.x+L.w*0.5,L.y+L.h*0.5,0,'#f4f4f4');r.driver='raytut';P.ray=r;
  let cx=s.x+90,cy=s.y;if(circlePush(cx,cy,10).hit){cx=s.x-90}
  combos.push({x:clamp(cx,L.x+20,L.x+L.w-20),y:clamp(cy,L.y+20,L.y+L.h-20),t:0,tut:true});
  game.flags.ray1=true;SFX.siren();
  later(1,()=>say([
    {who:'staff',text:'"Ray! Honey! You can\'t park the squad car there. THIS IS A PLACE OF BUSINESS."'},
    {who:'ray',cam:()=>P.ray,text:'"Hi, Mom. Hi, Dad. Dispatch says there\'s a windshield thief going around. ...Charlie? Why are you holding a crowbar?"'},
    {who:'dad',text:'*long nose exhale* "Hi, son."'},
    {who:'skip',text:'"Ray, buddy. Before you do anything... how do you feel about Blu-rays?"'},
    {who:'ray',text:'"...Go on."'},
    {who:'tip',text:'RAY is Dad\'s son and a cop. If witnesses see Charlie stealing, they call Ray, and if he catches Charlie, you get BUSTED. Unless you have a BLU-RAY. Ray can always be bribed with Blu-rays, by Charlie OR Dad.'},
    {who:'tip',text:'Blu-rays come from DVD/Blu-ray combo packs (blue cases) lying around town and in gloveboxes. The family keeps the Blu-rays in one shared stash. Grab the one nearby, then walk up to Ray and press ACTION. Then hand him the BLU-RAY, not the DVD. He has standards.'}
  ]));
}
function staple(){
  if(game.stapleCD>0){bubble(P.doug,`Out of staples. Reloading... (${Math.ceil(game.stapleCD)}s)`,1.6);SFX.bad();return}
  const amt=Math.min(game.sus,22);game.sus-=amt;game.staples++;game.stapleCD=60;P.doug.chomp=0.5;
  game.shake=8;SFX.thud();SFX.creak();setTimeout(()=>SFX.tick(),120);
  banner('KA-CHUNK!',`Doug the Stapler staples the paperwork. Suspicion -${Math.round(amt)}`,'#ff4d4d',1.8);speak('Ka-chunk!',0.7,1);
  bubble(P.doug,pick(['Legally binding now.','Nobody questions a stapled document.','That\'s 40 pages. Through and through.','I live for this.']),2.2);
  if(game.stage>=10&&game.active==='dad'&&R()<0.4){game.ddCD=Math.max(game.ddCD||0,60);later(2.6,dougDad)}
  if(game.stage===8){game.stage=9;later(2,()=>{spawnEmily(true);say([
    {who:'emily',cam:()=>game.emily&&game.emily.p,text:'"DAAAD! Hi, I\'m Emily, his daughter! I have a DARE for you."'},
    {who:'emily',text:'"I baked a muffin with the hottest peppers on Earth. If you can eat the whole thing in under 6 seconds, I\'ll write you a check. A HOT MUFFIN SHOVE check."'},
    {who:'dad',text:'"..." *nostrils flare* "Bring me the muffin."'},
    {who:'tip',text:'EMILY shows up every few minutes with a hot-muffin dare. Swap to DAD, walk up to Emily and press ACTION. Tap to take bites, but don\'t go too fast or the SPICE meter overheats. Win and the Hot Muffin Shove check makes Dad faster, gives his installs a bonus and fills Installation Mode.'}
  ])})}
}
function endTutorial(){
  game.stage=10;game.stage4T=0;later(1.5,()=>{say([
    {who:'staff',text:'"Oh, and one more thing, sweetie. Tornadoes keep landing on this shop. If you hear the siren, I\'ll be under my desk."'},
    {who:'dad',text:'"Storm-broken windshields are honest claims. Those LOWER suspicion. And when my INSTALLATION MODE meter is full..." *nostrils flare*'},
    {who:'tip',text:'INSTALLATION MODE: when Dad\'s meter is full, '+(isTouch?'tap INSTALLATION MODE':'press SHIFT')+'. Time slows down, Dad gets fast, and installs come out perfect and pay 1.5x.'},
    {who:'tip',text:'That\'s everything! Steal with Charlie, install with Dad, bribe Ray with Blu-rays, give Charlie breaks, staple with Doug, take Emily\'s muffin dares, and earn $10,000. Here comes your first tornado...'}
  ]);game.afterDialog=()=>{game.firstTornado=true;game.tornadoCD=rnd(300,420);later(2,()=>startTornado(true))}})
}
function spawnEmily(tut){
  const d=posOf(P.dad);let x=d.x+70,y=d.y;for(let k=0;k<12;k++){const a=k*0.52;x=d.x+Math.cos(a)*90;y=d.y+Math.sin(a)*90;if(!circlePush(x,y,10).hit)break}
  const e=makePed(x,y,'emily');e.hair='#e2c27a';e.shirt='#d94f8a';e.skin='#f1c9a5';e.longHair=true;
  game.emily={p:e,t:tut?9999:45};SFX.ring();
  bubble(e,pick(['DAAAD! I have a dare!','Hot muffin time, Dad!','Bet you can\'t eat this one.']),3);
  if(!tut&&game.flags.clue2&&!game.flags.emilyHint){game.flags.emilyHint=true;later(3.4,()=>bubble(e,'Mom had me practice writing on a cake. I wrote HAPPY RE... and then I ate the rest.',3.5))}
  if(!tut){toast('Emily has a hot-muffin dare for Dad! Swap to Dad and walk up to her.','#ff8fc0');news('Local woman bakes muffin "hotter than the surface of the sun." Plans to give it to her father.')}
}
function updateEmily(dt){
  const em=game.emily;
  if(!em){if(game.stage>=10&&!game.muffin){game.emilyCD-=dt;if(game.emilyCD<=0){game.emilyCD=rnd(170,260);spawnEmily(false)}}return}
  em.t-=dt;const e=em.p;
  if(em.t<=0){bubble(e,pick(['Chicken!','Bawk bawk, Dad.','Fine. More muffin for nobody.']),2.5);e.kind='walker';e.state='walk';game.emily=null;return}
  const d=posOf(P.dad);const dd=dist(e,d);
  if(dd>34){const sp=dd>300?240:90;e.vx=(d.x-e.x)/dd*sp;e.vy=(d.y-e.y)/dd*sp;e.a=Math.atan2(e.vy,e.vx);e.walk+=dt*sp/12;e.x+=e.vx*dt;e.y+=e.vy*dt;const q=circlePush(e.x,e.y,e.r);e.x+=q.px;e.y+=q.py}
  else{e.a=Math.atan2(d.y-e.y,d.x-e.x)}
  if(R()<dt*0.12)bubble(e,pick(['Daaad. Muffin.','It\'s only a LITTLE spicy.','Are you scared?','I\'ll write you a check!']),2);
}
function startMuffin(){
  game.muffin={t:0,eaten:0,spice:0,done:false,res:null,rt:0,taps:0};game.muffinTries++;input.taps=0;
  speak('Hot muffin!',1.4,1.1);SFX.ring();bubble(game.emily.p,'GO GO GO!',2);
}
const MUFFIN_LIMIT=6;
function updateMuffin(dt){
  const m=game.muffin;const taps=input.taps;input.taps=0;
  if(m.done){m.rt+=dt;if(m.rt>(m.res==='win'?4.2:2.6)||(m.rt>1.2&&taps)){finishMuffin()}return}
  m.t+=dt;
  for(let i=0;i<taps;i++){m.eaten=Math.min(100,m.eaten+7.5);m.spice+=15;m.taps++;SFX.creak();if(m.taps%3===0)SFX.breath(false)}
  m.spice=Math.max(0,m.spice-dt*26);
  if(m.spice>=100){m.done=true;m.res='fail';SFX.bad();speak('Milk! Milk!',1.3,1.3)}
  else if(m.eaten>=100){m.done=true;m.res='win';SFX.good();SFX.cash();
    let best=99;try{best=+localStorage.getItem('gtmg_muffin')||99}catch(e){}
    m.record=m.t<best;if(m.record)try{localStorage.setItem('gtmg_muffin',m.t.toFixed(2))}catch(e){}
    m.best=Math.min(best,m.t)}
  else if(m.t>MUFFIN_LIMIT){m.done=true;m.res='slow';SFX.bad()}
}
function finishMuffin(){
  const m=game.muffin,e=game.emily&&game.emily.p;game.muffin=null;
  if(m.res==='win'){game.muffinWins++;game.muffinBoost=90;game.focus=100;
    banner('HOT MUFFIN SHOVE!','Dad is fired up for 90s: faster, installs pay +25%, Installation Mode ready.','#ff8a3d',2.6);
    if(e)bubble(e,pick(['Okay that was actually impressive.','You\'re crying, Dad.','Check\'s in the mail. Literally.']),2.6);
    bubble(P.dad,'*steam pours out of nostrils*',2.4);news('Area dad eats a ghost-pepper muffin in '+m.t.toFixed(1)+' seconds. Doctors "not thrilled."');
  }else{if(e)bubble(e,m.res==='fail'?'HAHAHA. Get the milk!':'Too slow, old man!',2.6);bubble(P.dad,'*drinks an entire gallon of milk*',2.4);toast('Dare failed. Emily will be back with another muffin.','#ff9b7a')}
  if(game.emily){game.emily.p.kind='walker';game.emily.p.state='walk';game.emily=null}
  if(game.stage===9)endTutorial();
}
function deposit(){const s=P.skip;if(!s.carry)return;shop.stock+=s.carry;floater(shop.drop.x,shop.drop.y,`+${s.carry} pre-owned glass`,'#9fe8f0');SFX.pickup();
  toast(`Dropped ${s.carry} windshield${s.carry>1?'s':''}. Shop stock: ${shop.stock}`,'#9fe8f0');s.carry=0;
  if(!game.flags.dep1){game.flags.dep1=true;later(0.5,()=>bubble(P.staff,'Where did all this glass come from?! ...Don\'t tell me.',3))}}
function visitGirlfriend(){
  const s=P.skip;game.gfVisits++;game.gfCD=100;game.lucky=60;
  s.mot=100;game.sus=Math.max(0,game.sus-18);game.heat=0;
  for(const c of cars)if(c.driver==='watch')c.driver='raygone';
  game.fade=2.6;banner('♥ 2 HOURS LATER ♥','Charlie is fully motivated. Lucky Charm: pry speed x2 for 60s. Ray stopped looking.','#ff8fc0',2.8);
  SFX.good();speak('Two hours later',0.8,0.9);
  for(const j of jobs)bubble(j.owner,pick(['I\'ve been waiting TWO HOURS!','Is anyone coming?!','*has grown a beard*']),3);
  later(2.8,()=>{bubble(P.dad,pick(['Where have you BEEN?!','On the CLOCK, Charlie!','*nose breathing intensifies*']),2.5);bubble(s,pick(['Doctor\'s appointment.','Uh... traffic.','Family emergency. Hers.']),2.5)});
  if(game.stage===7)later(3,dougIntro);
  if(game.gfVisits===1)news('Area glass shop helper spotted "hanging out with girlfriend" at 10:30 a.m. on a Tuesday. Again.');
}
function bribe(c,proactive,who,movie){
  const s=P.skip,w=who||s;s.blu--;game.bribes=(game.bribes||0)+1;game.heat=0;game.bustT=0;
  if(proactive)game.sus=Math.max(0,game.sus-(w.id==='dad'?15:10));
  const m=movie||pick(MOVIES);
  banner('BRIBED','Ray accepts "'+m+'" on Blu-ray'+(proactive?' and "loses" some paperwork ('+(w.id==='dad'?'-15':'-10')+' suspicion)':'')+'.','#6fb7ff',2.6);SFX.cash();
  const rl=movie?pick(w.id==='dad'?['Thanks, Dad. I\'ll lose the paperwork.','Don\'t tell Mom I took a bribe from you.']:['Pleasure doing business. Now scram.','Drive safe, Charlie. Or don\'t. I\'m off duty now.']):pick(w.id==='dad'?[`"${m}"? Thanks, Dad. I'll lose the paperwork.`,'Blu-RAY. Like my name. You remembered.','Don\'t tell Mom I took a bribe from you.']:[`"${m}"? ...On Blu-ray? I didn't see anything.`,'Is this the extended edition? Fine. Go.','Blu-RAY. It\'s got my NAME on it. Get it? RAY?','Don\'t tell Dad about this.','I was never here. Nice transfer quality though.']);later(1.2,()=>bubble(c,rl,3));
  later(1.5+Math.max(3,1.4+rl.length*0.07),()=>bubble(w,pick(w.id==='dad'?['*proud nose exhale*','Love you, son. Drive safe.']:['Pleasure doing business, officer.','Yes, Ray. We get it. Blu-RAY.','There\'s a DVD in there too. Just kidding, I tossed it.']),2));
  c.leaving=true;c.driver='raygone';c.waitT=7;c.vx*=0.1;c.vy*=0.1;
  if(game.stage===5){game.stage=6;s.mot=10;later(3.2,()=>say([
    {who:'skip',text:'"Ugh. All that bribing. I\'m exhausted. I\'ve been working for like... eleven minutes."'},
    {who:'tip',text:'Charlie\'s MOTIVATION bar drains as he works. When it\'s empty, he walks and pries super slowly. He has TWO ways to recharge.'},
    {who:'tip',text:'Recharge #1: the "SMOKE BREAK". Go to Charlie\'s Spot (the green lawn chair right here in the lot), a park bench or the campfire, and HOLD ACTION. Charlie lights up and the green smoke rolls. Try it now.',cam:()=>breakSpots[breakSpots.length-1]}
  ]))}
  if(game.bribes===1)news('Local cop Ray\'s Blu-ray collection grows "mysteriously" to 400 titles.');
}
// ---------- Blu-ray bribe minigame: hand Ray the BLU-RAY (not the DVD, not the expired digital code) ----------
function startBribeGame(c,who,forced){
  if(game.bribeG||game.mini||game.muffin)return;
  const items=['blu','dvd','code'];const pos=[0,1,2];
  const n=3+Math.min(3,Math.floor((game.bribes||0)/2));
  game.bribeG={ray:c,who,forced,t:0,phase:'show',items,pos,from:pos.slice(),swaps:n,swapDur:clamp(0.5-(game.bribes||0)*0.03,0.3,0.5),pair:null,sel:1,pickT:0,res:null};
  input.taps=0;input.tapX=null;c.vx*=0.2;c.vy*=0.2;SFX.pickup();
  bubble(c,forced?'Pulled over! ...Unless you have something for me?':'Oh? What\'s in the bag?',2);
}
function updateBribeGame(dt){
  const b=game.bribeG;b.t+=dt;
  if(b.phase==='show'){if(b.t>1.5){b.phase='shuffle';b.t=0;b.pair=null}}
  else if(b.phase==='shuffle'){
    if(!b.pair||b.t>=b.swapDur){if(b.pair){b.swaps--;b.t=0}
      if(b.swaps<=0){b.phase='pick';b.t=0;b.pair=null;input.tapX=null;input.taps=0}
      else{b.from=b.pos.slice();const i=rint(0,2);let j=rint(0,1);if(j>=i)j++;b.pair=[i,j];const t=b.pos[i];b.pos[i]=b.pos[j];b.pos[j]=t;SFX.tick()}}
  }else if(b.phase==='pick'){
    let pick_=-1;
    if(input.tapX!=null){const hk=hudK(),ow=VW,oh=VH;VW=ow/hk;VH=oh/hk;const L=bribeLayout();VW=ow;VH=oh;input.tapX/=hk;input.tapY/=hk;for(let k=0;k<3;k++){const x=L.x0+k*L.gap;if(Math.abs(input.tapX-x)<L.w/2+8&&Math.abs(input.tapY-L.y)<L.h/2+30)pick_=k}input.tapX=null}
    if(input.keys.ArrowLeft&&!b.kl){b.sel=Math.max(0,b.sel-1)}b.kl=input.keys.ArrowLeft||input.keys.KeyA;
    if(input.keys.ArrowRight&&!b.kr){b.sel=Math.min(2,b.sel+1)}b.kr=input.keys.ArrowRight||input.keys.KeyD;
    for(let k=0;k<3;k++)if(input.keys['Digit'+(k+1)])pick_=k;
    if(input.pAct&&!isTouch)pick_=b.sel;
    if(pick_>=0){const idx=b.pos.indexOf(pick_);b.res=b.items[idx];b.picked=pick_;b.phase='result';b.t=0;
      if(b.res==='blu'){SFX.cash();b.movie=pick(MOVIES);b.quote=pick([`"${b.movie}" on Blu-ray?! ...I didn't see anything.`,`"${b.movie}"! Is this the extended edition? Fine. Go.`,`"${b.movie}." Nice transfer quality. I was never here.`,`"${b.movie}"?! BLU-RAY! Like my NAME!`,`Ooh, "${b.movie}". Don't tell Dad about this.`])}
      else{SFX.bad();b.quote=b.res==='dvd'?pick(['A DVD?! What am I, a caveman?','A DVD. Wow. It doesn\'t even have my NAME on it.']):pick(['A digital code? It expired in 2014!','"Redeem by 12/31/2014." Seriously?'])}
      input.taps=0;input.tapX=null}
    else if(b.t>7){b.res='slow';b.phase='result';b.t=0;SFX.bad();b.quote='Too slow. I\'ve got donuts getting cold.';input.taps=0}
  }else if(b.phase==='result'&&((b.t>1.2&&(input.taps>0||input.pAct))||b.t>12)){
    game.bribeG=null;input.taps=0;
    if(b.res==='blu')bribe(b.ray,!b.forced,b.who,b.movie);
    else if(b.forced)busted();
    else{toast(b.res==='dvd'?'Ray was insulted by the DVD. Try again with a real Blu-ray.':'Ray is not impressed. Try again.','#ff9b7a');b.ray.bribeCD=4}
  }
}
function bribeLayout(){const w=clamp(VW*0.22,74,120),h=w*1.35,gap=w+clamp(VW*0.06,14,40);return{w,h,gap,x0:VW/2-gap,y:VH*0.55}}
function busted(){
  const s=P.skip;game.busted++;
  if(s.car){exitCar(s)}
  const lost=Math.min(1,s.carry);s.carry-=lost;
  addCash(-60);game.heat=0;game.sus=Math.min(99,game.sus+4);s.blu=Math.max(s.blu,0);
  for(const c of cars)if(c.driver==='watch'){c.leaving=true;c.driver='raygone'}
  banner('PULLED OVER BY RAY','"No Blu-ray, no deal." Family-discount fine: $60'+(lost?' · 1 windshield taken as "evidence"':''),'#ff6b6b',2.6);SFX.bad();
  const pr=pick([['License and registration, Charlie.','I don\'t have either of those, Ray.'],['Do you know how fast you were going?','Faster than you, apparently.'],['Is that a stolen windshield?','It\'s... a pre-owned windshield.'],['I\'m writing you a ticket. In crayon. Because I love you.','Can I get it laminated?'],['Mom says you never call.','I\'m calling right now! This is me calling!']]);
  later(0.6,()=>say([{who:'ray',text:'"'+pr[0]+'"'},{who:'skip',text:'"'+pr[1]+'"'},{who:'dad',text:pick(['*disappointed nose exhale* "...Ray."','"He gets that from his mother."'])}]));
  news('Local cop Ray arrests windshield thief, writes report, asks if anyone has "Speed" on Blu-ray.');
  game.active='skip';
}
// Bumps and crashes get a rotating funny line instead of the big "place of business" shout (that one stays for honking in the lot)
// ---------- Bino: would rather be sewing or cooking; "manages" Dad's schedule for her benefit (and his own good) ----------
const ERRANDS=[
  {name:'Sew Much More Fabrics',ask:'I moved your 2 o\'clock. You\'re picking up my quilting fabric. It\'s on the way. (It is not on the way.)',done:'Bino got her fabric. She slipped Dad a sandwich.'},
  {name:'Dr. Pat\'s Clinic',ask:'I booked you a checkup. For your own good. Don\'t argue. I already told them you\'d be early.',done:'Clean bill of health! Bino is "not surprised, I just worry."'},
  {name:'Grocery Gus',ask:'Swing by the store. I need butter for a pie. The pie is for me. Well, mostly.',done:'Butter acquired. Pie is happening. Dad feels oddly motivated.'},
  {name:'Knit Wits Yarn',ask:'I cancelled your 4 o\'clock. Go get my yarn. The customer can wait, they\'re not going anywhere without a windshield.',done:'Yarn delivered. Bino is knitting Dad a sweater he did not ask for.'},
  {name:'Kitchen Depot',ask:'Your schedule says "lunch with your wife." I wrote that. Pick up my new mixer first.',done:'New stand mixer! Bino is already planning cookies.'}];
const STORY_ERRANDS=[
  {name:'Sunny Palms Realty',ask:'Drop this envelope at Sunny Palms Realty. Don\'t open it. It\'s... recipes.',done:'Envelope delivered. The realtor winked at Dad. Dad did not like that.'},
  {name:'Boat-A-Rama',ask:'Swing by Boat-A-Rama and grab me a brochure. I\'m getting into... boats. Recreationally.',done:'Brochure acquired. The cover says "BOATS FOR RE..." and the rest is torn off. Bino says it\'s nothing.'},
  {name:'Gulf Coast Travel',ask:'Pick up two plane tickets at Gulf Coast Travel. They\'re for my cousin. Who has your name. And your birthday.',done:'Tickets acquired. One-way. Bino says round trips are "for quitters".'},
  {name:'Sunset Lounge Chairs',ask:'Go test a lounge chair at Sunset Outdoor. Sit still for 10 minutes. It\'s practice. For nothing. Go.',done:'Dad sat still for 10 minutes. The salesman cried. Bino bought two.'}];
function updateBino(dt,pp){
  if(game.stage<10||game.state!=='play')return;
  game.binoT=(game.binoT==null?25:game.binoT)-dt;
  if(game.binoT<=0){game.binoT=rnd(25,40);if(dist(pp,shop.door)<520&&!tornado)bubble(P.staff,pick(['I could be sewing right now.','There\'s a pot roast at home. Unattended. Probably fine.','This quilt is not going to finish itself.','I moved Dad\'s 3 o\'clock. He\'ll thank me later.','I booked Dad a dentist appointment. He doesn\'t know yet.','Dad is free Tuesday. I made sure of it. We\'re going to the craft fair.','*knitting under the desk*','Mobile Glass, please hold. *checks on her casserole*']),3)}
  const e=game.errand;
  if(!e){game.errandCD=(game.errandCD==null?150:game.errandCD)-dt;if(game.errandCD>0||game.emily||tornado)return;game.errandCD=rnd(170,240);
    const sp=shop.door;const cands=nodes.filter(n=>{const d=dist(n,sp);return d>500&&d<1300&&regionAt(n.x,n.y)!==FOREST});if(!cands.length)return;
    const n=pick(cands),E=(game.flags.clue1&&R()<0.6)?pick(STORY_ERRANDS):pick(ERRANDS);game.errand={x:n.x+T*1.2,y:n.y+T*1.2,t:75,E};
    toast('📞 Bino\'s errand for Dad: '+E.name+' (75s)','#ff8fc0');if(game.flags.errand1)bubble(P.staff,E.ask,4);SFX.pickup();
    if(!game.flags.errand1){game.flags.errand1=true;later(0.4,()=>say([{who:'staff',cam:()=>P.staff,text:'"Dad! I rearranged your schedule. '+E.ask.replace(/"/g,"'")+'"'},{who:'dad',text:'*long nose exhale* "Yes, dear."'},{who:'tip',text:'BINO\'S SCHEDULE: Every few minutes Bino "adjusts" Dad\'s day. Get DAD to the pink B marker before time runs out (follow the GPS). Do it and Bino rewards him: Installation Mode fully charged and $75. Miss it and she just reschedules. She always reschedules.'}]))}
    return}
  e.t-=dt;const d=posOf(P.dad);
  if(dist(d,e)<70){game.errand=null;game.focus=100;addCash(75);SFX.good();say([{who:'dad',text:pick(['*content nose exhale* "Done, dear."','"Yes, dear. Done, dear."','"Happy wife, happy windshield."'])},{who:'note',text:'BINO\'S ERRAND: DONE. '+e.E.done+' Installation Mode charged, +$75.'}]);return}
  if(e.t<=0){game.errand=null;toast('Dad missed Bino\'s errand. She rescheduled it. For Thursday. Without asking.','#ff8fc0')}
}
function shopQuip(kind,who){
  if((game.quipCD||0)>0)return;game.quipCD=6;const me=activeP();
  const L={
    kid:[[who,'Sorry, Mr. '+(me.id==='dad'?'Dad':'Charlie')+'!'],[P.staff,'No running near the windshields!'],[P.staff,'Sweetie, that glass costs more than your college fund.'],[P.staff,'Inside feet! INSIDE FEET!'],[who,'I\'m a TORNADO!'],[P.staff,'Who gave that child a Slurpee?!'],[me,me.id==='dad'?'*stern nose exhale at a child*':'Watch it, little dude.']],
    speed:[[P.staff,'It\'s a parking lot, not the Daytona 500!'],[P.dad,'*disappointed nose exhale*'],[P.staff,'That\'s a 5 mph zone. Dad PAINTED it.'],[P.doug,'*nervous stapling*'],[P.staff,'I can see you speeding. I see everything.']],
    hitkid:[[who,'I\'m OK!'],[P.staff,'They are NOT covered by our policy!'],[who,'Again! Again!'],[P.staff,'Somebody get the first aid kit. And the waiver.']],
    crash:[[me,me.id==='dad'?'*breathes through nose* Totally fine.':'Meant to do that.'],[me,me.id==='dad'?'That\'s a $400 deductible.':'That was already dented.'],[me,'Good news: more windshield work.'],[me,me.id==='dad'?'Measure twice, crash once.':'The brakes are more of a suggestion.']],
    hitcar:[[null,'Is that a Mobile Glass van?! Call Mobile Glass!'],[null,'My INSURANCE!'],[null,'Do you know a good glass guy?'],[null,'I\'m telling Sure-Thing Mutual!'],[null,'Learn to DRIVE!'],[null,'I\'m writing a review on Nextdoor.']]};
  const opt=pick(L[kind]);const ent=opt[0]||who;if(ent)bubble(ent,opt[1],2.4);
  if(kind==='kid'||kind==='hitkid')SFX.whistle&&SFX.whistle();
}
function placeOfBusiness(who){
  if(game.pobCD>0)return;game.pobCD=7;game.pob++;
  banner('"THIS IS A PLACE OF BUSINESS!"','',' #ff5a1f'.trim(),1.8);game.shake=10;SFX.shout();speak('This is a place of business!',0.9,1.1);
  bubble(P.staff,'THIS IS A PLACE OF BUSINESS!',2.2);
  if(who&&who.car){const c=who.car;c.vx*=-0.4;c.vy*=-0.4}
  if(game.pob===1)news('Local glass shop reminds everyone, loudly, that it is a place of business.');
}

// ---------- Vehicles ----------
function enterCar(p){
  let best=null,bd=56;for(const c of cars){if(c.dead||c.type==='cart'||c.type==='cop'||c.driver==='watch'||c.driver==='raygone'||c.driver==='raytut')continue;if(c.driver==='dad'||c.driver==='skip')continue;const d=dist(p,c);if(d<bd){bd=d;best=c}}
  if(!best){toast('No car close enough.');return}
  if(best.driver==='npc'){const d=makePed(best.x+Math.cos(best.a+1.57)*28,best.y+Math.sin(best.a+1.57)*28);d.state='flee';d.t=3;d.fx=p.x;d.fy=p.y;bubble(d,p.id==='dad'?'Oh! Hi, glass guy! ...Wait.':'MY CAR!');if(p.id==='skip'){game.heat=Math.min(3,game.heat+1);game.heatT=0}}
  best.driver=p.id;best.ai=null;best.alarm=0;p.car=best;
  if(p.id==='skip'&&!best.isVan&&best.windshield&&!best.done&&!best.job){best.jacked=true;if(best.spot&&best.spot.car===best)best.spot.car=null;
    if(game.stage>=10&&!game.flags.found1){game.flags.found1=true;later(1.2,()=>bubble(p,'Hmm. What if I "find" this car... at the shop?',3))}}
  if(!best.windshield&&!best.isVan)bubble(p,pick(['Breezy.','Bugs. In my teeth.','Ah, natural A/C.']),1.6);
  if(p.id==='dad'&&best.isVan&&!game.flags.van1){game.flags.van1=true;bubble(p,'*inhales through nose*',1.5)}
}
function exitCar(p){
  const c=p.car;if(!c)return;
  const opts=[1.57,-1.57,0,3.14];for(const o of opts){const x=c.x+Math.cos(c.a+o)*(c.W/2+14),y=c.y+Math.sin(c.a+o)*(c.W/2+14);if(!circlePush(x,y,9).hit){p.x=x;p.y=y;break}}
  c.driver=null;p.car=null;c.vx*=0.3;c.vy*=0.3;
}
// ---------- Driving assists ----------
// Roads are all straight and axis-aligned, so: snap the wanted heading to the road direction when close,
// pull the car gently into its lane, and steer around walls/buildings it's about to hit.
const onRoadTile=(x,y)=>{const g=getG(x/T|0,y/T|0);return g===RD||g===DIRT||g===LOT||g===DRV};
function laneCenter(c,ang){ // pick a lane centre for a car travelling along cardinal ang: keep the nearer lane, overtake if it's blocked
  const h=Math.abs(Math.cos(ang))>0.7;const tx=c.x/T|0,ty=c.y/T|0;
  for(const r of roads){if(r.h!==h)continue;const cp=(r.c+1)*T;const along=h?tx:ty;if(along<r.a-1||along>r.b+1)continue;
    const lat=h?c.y:c.x;if(Math.abs(lat-cp)>T*1.15)continue;
    const lanes=[cp-T*0.5,cp+T*0.5];let li=Math.abs(lat-lanes[0])<Math.abs(lat-lanes[1])?0:1;
    const blocked=v=>{const ca=Math.cos(ang),sa=Math.sin(ang),look=70+carSpeed(c)*0.7;for(const o of cars){if(o===c||o.dead)continue;
      const dx=o.x-c.x,dy=o.y-c.y;const f=dx*ca+dy*sa;if(f<c.L*0.5||f>look)continue;if(Math.abs((h?o.y:o.x)-v)<15)return true}return false};
    if(blocked(lanes[li])&&!blocked(lanes[1-li]))li=1-li;
    return{h,v:lanes[li]}}
  return null}
function clearAhead(x,y,a,d){for(let k=1;k<=3;k++){const px=x+Math.cos(a)*d*k/3,py=y+Math.sin(a)*d*k/3;if(circlePush(px,py,9).hit)return d*(k-1)/3}return d}
function driveAssist(c,want,dt,keepOnly){
  const sp=carSpeed(c);if(sp<25)return want;
  if(onRoadTile(c.x,c.y)){
    const card=Math.round(want/(Math.PI/2))*(Math.PI/2);
    if(Math.abs(angDiff(want,card))<0.34){want=card;
      if(Math.abs(angDiff(c.a,card))<0.3){const L=laneCenter(c,card);if(L){const off=(L.h?L.v-c.y:L.v-c.x);
        // steer into lane: offset relative to heading's left/right
        const side=L.h?(Math.cos(card)>0?1:-1):(Math.sin(card)>0?-1:1);want=card+clamp(off*0.012*side,-0.22,0.22)}}}
  }
  // whiskers: if something solid is right ahead, bend toward the clearer side
  const look=30+sp*0.38;const ah=clearAhead(c.x,c.y,c.a,look);
  if(ah<look){const l=clearAhead(c.x,c.y,c.a-0.6,look),r=clearAhead(c.x,c.y,c.a+0.6,look);
    const push=(1-ah/look)*0.9;if(r>l+4)want+=push;else if(l>r+4)want-=push}
  return want}
function driveCar(c,thr,steer,brake,dt){
  const ca=Math.cos(c.a),sa=Math.sin(c.a);
  let fs=c.vx*ca+c.vy*sa, ls=-c.vx*sa+c.vy*ca;
  const pl=c.driver==='skip'||c.driver==='dad';
  const acc=(c.driver==='dad'&&(game.imode>0||game.muffinBoost>0)?600:pl?540:430);
  if(thr>0){fs+=thr*acc*dt*(fs<0?2:1)}else if(thr<0){fs+=thr*(fs>0?700:300)*dt}
  if(brake)fs-=Math.sign(fs)*Math.min(Math.abs(fs),700*dt);
  const mx=c.maxv*(pl?1.12:1)*(c.driver==='dad'&&game.imode>0?1.2:1)*(c.driver==='dad'&&game.muffinBoost>0?1.15:1);
  fs=clamp(fs,-130,mx);
  fs*=1-(thr?0.25:1.4)*dt;
  const turn=2.7*(c.type==='van'?0.85:1);
  // players: full steering from low speed, gently less at top speed (speed-sensitive steering)
  const sf=pl?Math.sign(fs)*Math.min(1,Math.abs(fs)/38)*(1-0.25*clamp((Math.abs(fs)-150)/200,0,1)):clamp(fs/110,-1,1);
  c.a+=steer*turn*(pl?1.15:1)*sf*dt;
  const grip=pl?11:c.type==='sport'?8:6;ls*=Math.max(0,1-grip*dt);
  c.skid=Math.abs(ls)>60?1:0;
  const na=Math.cos(c.a),nb=Math.sin(c.a);c.vx=na*fs-nb*ls;c.vy=nb*fs+na*ls;c.brake=brake||thr<0&&fs>0?1:0;
}
function moveCar(c,dt){
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  const cc=carCircles(c);const r=c.W*0.55;let px=0,py=0,hit=false;
  for(const k of cc){const q=circlePush(k.x,k.y,r);if(q.hit){hit=true;px+=q.px;py+=q.py}}
  if(hit){c.x+=px;c.y+=py;const d=Math.hypot(px,py)||1;const nx=px/d,ny=py/d;const vn=c.vx*nx+c.vy*ny;
    const pl=c.driver==='skip'||c.driver==='dad';
    if(vn<0&&pl){ // slide along the wall: cancel the into-wall part, keep the rest, turn the nose along the wall
      const sp=Math.hypot(c.vx,c.vy)||1;const head=-vn/sp;
      c.vx-=1.08*vn*nx;c.vy-=1.08*vn*ny;const keep=head>0.85?0.55:0.96;c.vx*=keep;c.vy*=keep;
      const tA=Math.atan2(-nx,ny),tB=tA+Math.PI;const ta=Math.abs(angDiff(c.a,tA))<Math.abs(angDiff(c.a,tB))?tA:tB;
      if(head<0.85)c.a+=angDiff(c.a,ta)*Math.min(1,dt*9);
      if(-vn>230)crashFx(c,-vn*0.8)}
    else if(vn<0){c.vx-=1.35*vn*nx;c.vy-=1.35*vn*ny;c.vx*=0.8;c.vy*=0.8;if(-vn>140){crashFx(c,-vn)}}}
  c.x=clamp(c.x,T,(MW-1)*T);c.y=clamp(c.y,T,(MH-1)*T);
}
function crashFx(c,imp){
  if(c.driver==='skip'||c.driver==='dad'){SFX.crash(Math.min(1,imp/400));game.shake=Math.min(12,imp/40);if(imp>200&&R()<0.5)shopQuip('crash',activeP())}
  puff(c.x+Math.cos(c.a)*c.L/2,c.y+Math.sin(c.a)*c.L/2,4);
  if(imp>330&&c.windshield&&R()<0.25&&!c.isVan&&c.type!=='cart'){c.windshield=false;SFX.glass();shards(carFront(c).x,carFront(c).y,8);if(c.driver==='npc'||!c.driver)later(1,()=>bubble(c,pick(['I\'ll just duct-tape it.','My insurance won\'t cover YOU, buddy.','Great. Just great.']),2.4))}
}
function carCollisions(){
  const n=cars.length;
  for(let i=0;i<n;i++){const a=cars[i];if(a.dead)continue;const am=Math.abs(a.vx)+Math.abs(a.vy)>2;
    for(let j=i+1;j<n;j++){const b=cars[j];if(b.dead)continue;if(!am&&Math.abs(b.vx)+Math.abs(b.vy)<=2)continue;
      const dx0=b.x-a.x,dy0=b.y-a.y;const rr0=(a.L+b.L)*0.5;if(dx0*dx0+dy0*dy0>rr0*rr0)continue;
      const ca=carCircles(a),cb=carCircles(b);const ra=a.W*0.55,rb=b.W*0.55;
      for(const p of ca)for(const q of cb){let dx=q.x-p.x,dy=q.y-p.y;const d=Math.hypot(dx,dy);if(d>=ra+rb||d<0.01)continue;
        const nx=dx/d,ny=dy/d,ov=(ra+rb-d);const pa=a.driver==='skip'||a.driver==='dad',pb=b.driver==='skip'||b.driver==='dad';const ma=pa?3:a.driver?1:2.5,mb=pb?3:b.driver?1:2.5,tm=ma+mb;
        a.x-=nx*ov*mb/tm;a.y-=ny*ov*mb/tm;b.x+=nx*ov*ma/tm;b.y+=ny*ov*ma/tm;
        const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const imp=-rv;const jj=(pa||pb?1.05:1.3)*rv/tm;a.vx+=jj*mb*nx;a.vy+=jj*mb*ny;b.vx-=jj*ma*nx;b.vy-=jj*ma*ny;
          if(imp>150){crashFx(imp>0&&(a.driver==='skip'||a.driver==='dad')?a:b,imp);
            if(a.driver==='npc'&&R()<0.5)bubble(a,pick(['WATCH IT!','My INSURANCE!','Do you know a good glass guy?!','Is that the Mobile Glass van?!','I\'m telling Sure-Thing Mutual!','Learn to DRIVE!','This is going on Nextdoor.','I just got this washed!','Who taught you to drive, a tornado?!']),2);else if(b.driver==='npc'&&R()<0.5)bubble(b,pick(['WATCH IT!','My INSURANCE!','Do you know a good glass guy?!','Is that the Mobile Glass van?!','I\'m telling Sure-Thing Mutual!','Learn to DRIVE!','This is going on Nextdoor.','I just got this washed!','Who taught you to drive, a tornado?!']),2);
            if((a.driver==='skip'||b.driver==='skip')&&(a.driver==='watch'||b.driver==='watch'))SFX.thud();}}
      }
    }
  }
}
function trafficAI(c,dt){
  const ai=c.ai;let tgt=ai.to;const a=Math.atan2(tgt.y-ai.from.y,tgt.x-ai.from.x);const off=laneOff(a);
  let tx=tgt.x+off.x,ty=tgt.y+off.y;
  const dTo=Math.hypot(tx-c.x,ty-c.y);
  if(dTo<T*0.9){
    const opts=ai.to.e.filter(n=>n!==ai.from);let nxt=opts.length?pick(opts):ai.from;if(c.patrol&&opts.length&&R()<0.75){const sp=posOf(P.skip);nxt=opts.reduce((a,b)=>dist(a,sp)<dist(b,sp)?a:b)}ai.from=ai.to;ai.to=nxt;
  }
  // steer toward lane point slightly ahead
  const a2=Math.atan2(ai.to.y-ai.from.y,ai.to.x-ai.from.x);const o2=laneOff(a2);
  const look=Math.min(dTo,60);
  tx=c.x+Math.cos(a2)*look+(ai.from.x+o2.x-c.x)*0+0;ty=c.y+Math.sin(a2)*look;
  // project onto lane line
  const lx=ai.from.x+o2.x,ly=ai.from.y+o2.y;const ux=Math.cos(a2),uy=Math.sin(a2);
  const t=(c.x-lx)*ux+(c.y-ly)*uy;const px=lx+ux*(t+50),py=ly+uy*(t+50);
  const want=Math.atan2(py-c.y,px-c.x);const diff=angDiff(c.a,want);
  const reg=regionAt(c.x,c.y);let vmax=(reg===FOREST?200:reg===RES?150:165)*ai.spd;
  if(Math.abs(diff)>0.5)vmax=Math.min(vmax,80);
  // obstacles ahead
  let block=false;const ca=Math.cos(c.a),sa=Math.sin(c.a);
  if(c.stuck<3){
    const check=(o,rad)=>{const dx=o.x-c.x,dy=o.y-c.y;const f=dx*ca+dy*sa,l=-dx*sa+dy*ca;return f>c.L*0.4&&f<c.L*0.5+52&&Math.abs(l)<rad};
    for(const o of cars){if(o===c||o.dead)continue;if(Math.abs(o.x-c.x)>120||Math.abs(o.y-c.y)>120)continue;if(check(o,15)){block=true;break}}
    if(!block)for(const p of [P.skip,P.dad])if(!p.car&&check(p,14))block=true;
    if(!block)for(const p of peds){if(Math.abs(p.x-c.x)>90||Math.abs(p.y-c.y)>90)continue;if(p.state!=='down'&&check(p,13)){block=true;break}}
  }
  const fs=fwdSpeed(c);
  if(block){driveCar(c,0,clamp(diff*3,-1,1),true,dt);c.stuck+=dt;if(c.stuck>2.2&&R()<0.01){SFX.horn&&dist(c,posOf(activeP()))<300&&SFX.horn();bubble(c,pick(['HONK!','Come ON.','Move it!']),1.2)}}
  else{if(c.stuck>=3)c.stuck+=dt;if(c.stuck>4.5)c.stuck=0;if(c.stuck<3)c.stuck=Math.max(0,c.stuck-dt*2);driveCar(c,fs<vmax?1:0,clamp(diff*3,-1,1),fs>vmax+30,dt)}
}
// Ray: drives the roads toward Charlie (re-planned often), goes straight at him when he can see him,
// and if Charlie gets far away off-screen, Ray "knows a shortcut" and reappears closer.
function rayPursue(c,dt){
  const sp=posOf(P.skip),d=dist(c,sp);const s=P.skip;
  const vmax=(game.heat>=2?250:228)*(s.car?1:0.8);
  c.navT=(c.navT||0)-dt;
  const see=d<260&&losClear(c,sp);
  if(!see&&(c.navT<=0||!c.nav)){c.navT=0.7;c.nav=roadRoute(c,sp,700);c.ni=1}
  let tgt=sp;
  if(!see&&c.nav){while(c.ni<c.nav.length-1&&dist(c.nav[c.ni],c)<55)c.ni++;tgt=c.nav[c.ni]}
  else if(see&&s.car){tgt={x:sp.x+s.car.vx*0.35,y:sp.y+s.car.vy*0.35}} // lead the target
  chaseAI(c,tgt,dt,vmax,s.car?0:34);
  // rubber band
  c.farT=d>620?(c.farT||0)+dt:0;
  if(c.farT>4){const Z=game.zoom||1;const offscreen=n=>Math.abs(n.x-game.camX)>VW/2/Z+60||Math.abs(n.y-game.camY)>VH/2/Z+60;
    const cands=nodes.filter(n=>{const dd=dist(n,sp);return dd>330&&dd<520&&offscreen(n)});
    if(cands.length){const n=pick(cands);c.x=n.x;c.y=n.y;c.a=Math.atan2(sp.y-n.y,sp.x-n.x);c.vx=Math.cos(c.a)*120;c.vy=Math.sin(c.a)*120;c.nav=null;c.farT=0;
      if(!game.flags.shortcut||R()<0.3){game.flags.shortcut=true;toast(pick(['Ray took a shortcut through the Donut Palace drive-thru.','Ray knows these streets. He grew up here.','Ray cut through a parking lot. He\'s back on you!']),'#ff9b7a')}}}
  // banter while close
  c.lineT=(c.lineT||0)-dt;
  if(d<220&&c.lineT<=0){c.lineT=rnd(4,7);bubble(c,pick(['Charlie, PULL OVER!','I\'m telling Dad!','Do you have "Speed"? On Blu-ray?','Hands where I can see them!','Seriously, Charlie? AGAIN?','Mom is going to hear about this!','Is that a Mobile Glass windshield?!','I just want to talk! And maybe borrow a movie.'].concat(game.flags.clue2?['Mom asked me how to register a boat in Florida. Is Dad OK?!','Why is Mom asking about Florida driver\'s licenses?!']:[])),1.8);
    if(R()<0.5)later(1.9,()=>bubble(s,pick(['Can\'t hear you, Ray!','Love you, bro!','Tell Mom I said hi!','It\'s pre-owned!','I\'m on my lunch break!']),1.6))}
}
function chaseAI(c,target,dt,vmax,keep){
  const want=Math.atan2(target.y-c.y,target.x-c.x);let diff=angDiff(c.a,want);
  const d=dist(c,target);
  // simple avoidance: probe ahead
  const pr=circlePush(c.x+Math.cos(c.a)*40,c.y+Math.sin(c.a)*40,12);
  if(pr.hit){c.av=(c.av||0)+dt;}else c.av=Math.max(0,(c.av||0)-dt);
  if(c.av>0.2){diff+= (c.avs||(c.avs=R()<.5?1:-1))*1.2}else c.avs=0;
  const fs=fwdSpeed(c);
  if(c.rev>0){c.rev-=dt;driveCar(c,-1,-clamp(diff*2,-1,1),false,dt);return}
  if(Math.abs(fs)<15){c.stk=(c.stk||0)+dt;if(c.stk>1.2){c.rev=0.8;c.stk=0}}else c.stk=0;
  const slow=keep&&d<keep;
  driveCar(c,slow?0:(fs<vmax?1:0),clamp(diff*2.5,-1,1),slow,dt);
}

// ---------- Update ----------
function update(dt){
  game.t+=dt;
  if(game.pobCD>0)game.pobCD-=dt;if(game.gfCD>0)game.gfCD-=dt;if(game.lucky>0)game.lucky-=dt;if(game.fade>0)game.fade-=dt;
  for(const tm of game.timers)tm.t-=dt;
  const due=game.timers.filter(t=>t.t<=0);game.timers=game.timers.filter(t=>t.t>0);due.forEach(t=>t.fn());
  if(game.state!=='play')return;
  if(game.mini){updateMini(dt);return}
  if(game.muffin){updateMuffin(dt);return}
  if(game.bribeG){updateBribeGame(dt);return}
  game.playT+=dt;if(game.stage>=10)game.stage4T+=dt;if(game.muffinBoost>0)game.muffinBoost-=dt;updateEmily(dt);if(game.stapleCD>0)game.stapleCD-=dt;if(game.binoCam>0)game.binoCam-=dt;if(P.doug.chomp>0)P.doug.chomp-=dt;
  if(game.stage<6)P.skip.mot=Math.max(P.skip.mot,45);
  tutorialTick();
  if(game.stage>=10&&P.skip.mot<=0&&!game.flags.mot0){game.flags.mot0=true;say([{who:'skip',text:'"Ugh. I\'m SO tired. I\'ve been working for like... eleven minutes."'},{who:'tip',text:'Charlie\'s MOTIVATION is empty, so he walks and pries slowly. He refills by taking a "break" (hold ACTION at Charlie\'s Spot in the shop lot, a park bench or the campfire) or by "hanging out with his girlfriend" at the pink house with the heart in Pleasant Acres. That one refills him all the way and cools things down, but it takes two hours.'}])}
  else if(game.active==='skip'&&P.skip.mot<25&&R()<dt*0.08)bubble(P.skip,pick(['I could really use a break...','Is it 4:20 yet?','I should go see my girlfriend.']),2);
  const im=game.imode>0;const wdt=im?dt*0.35:dt;
  if(im){game.imode-=dt;game.breathT=(game.breathT||0)-dt;if(game.breathT<=0){game.breathIn=!game.breathIn;SFX.breath(game.breathIn);game.breathT=1.2}
    if(game.imode<=0){game.imode=0;toast('Installation Mode ended. Dad exhales.');}}
  keyAxis();game.onBreak=false;
  const me=activeP();
  handlePlayer(me,dt);
  // the inactive player idles
  const other=game.active==='skip'?P.dad:P.skip;
  if(other.car){driveCar(other.car,0,0,true,wdt)}
  // cars
  for(const c of cars){
    if(c.dead)continue;
    const cdt=(c.driver===game.active)?dt:wdt;
    if(c.driver==='npc')trafficAI(c,cdt);
    else if(c.driver==='watch')rayPursue(c,cdt);
    else if(c.driver==='raygone'&&c.waitT>0){c.waitT-=cdt;driveCar(c,0,0,true,cdt)}
    else if(c.driver==='raygone'){const pp2=posOf(activeP());chaseAI(c,{x:c.x+(c.x-pp2.x),y:c.y+(c.y-pp2.y)},cdt,170,0);if(dist(c,pp2)>1100)c.dead=true}
    else if(!c.driver||c.driver!==game.active&&c.driver!==(game.active==='skip'?'dad':'skip')){if(Math.abs(c.vx)+Math.abs(c.vy)>1)driveCar(c,0,0,true,cdt)}
    if(Math.abs(c.vx)+Math.abs(c.vy)>0.5)moveCar(c,cdt);
    if(c.alarm>0){c.alarm-=dt}
  }
  carCollisions();
  for(let i=cars.length-1;i>=0;i--)if(cars[i].dead)cars.splice(i,1)
  // keep traffic density near the player
  const pp=posOf(me);
  for(const c of cars){if(c.driver==='npc'&&Math.hypot(c.x-pp.x,c.y-pp.y)>2200&&R()<0.02){c.dead=true}}
  if(cars.filter(c=>c.driver==='npc').length<34)spawnTraffic(pp);
  for(const c of cars)if(c.done&&!c.dead&&c.driver!=="dad"&&c.driver!=="skip"){c.doneT+=dt;if(c.doneT>4&&dist(c,pp)>VW/game.zoom*0.7+150)c.dead=true}
  game.refillT=(game.refillT||0)-dt;if(game.refillT<=0){game.refillT=6;refillParked(pp)}
  updatePeds(wdt,dt);
  game.quipCD=Math.max(0,(game.quipCD||0)-dt);updateWatch(dt);updateCombos(dt);
  updateTornado(wdt,dt);
  // suspicion & heat & focus
  game.sus=Math.max(0,game.sus-0.3*dt);
  if(game.heat>0){game.heatT+=dt;const rc=cars.find(c=>c.driver==='watch');const close=rc&&dist(rc,posOf(P.skip))<260;const far=!rc||dist(rc,posOf(P.skip))>480;if(!far)game.heatT=0;if(game.heatT>(rc?14:6)){game.heat=Math.max(0,Math.ceil(game.heat-0.01)-1);game.heatT=0;if(game.heat===0)toast('Ray lost you. He went back to the donut shop.')}}
  if(game.active==='dad'&&P.dad.car&&carSpeed(P.dad.car)>60)game.focus=Math.min(100,game.focus+1.2*dt);
  if(game.sus>=99.5&&!game.flags.won)return gameOver(false);
  if(game.cash>=10000&&!game.flags.won&&!game.mini&&!game.muffin&&!game.bribeG)return startEnding();
  updateStory();
  // drop/stock/van loading
  const sp=posOf(P.skip);if(P.skip.carry&&dist(sp,shop.drop)<shop.drop.r+18)deposit();
  const van=P.van;game.supplyCD=Math.max(0,(game.supplyCD||0)-dt);
  if(inShopLot(van)&&van.load<4&&carSpeed(van)<120){
    if(shop.stock>0){const n=Math.min(4-van.load,shop.stock);van.load+=n;shop.stock-=n;SFX.pickup();floater(van.x,van.y,`Van loaded +${n}`,'#9fe8f0');toast(`Van restocked: ${van.load}/4 glass. Shop has ${shop.stock} left.`,'#9fe8f0');van.toldEmpty=false}
    else if(van.load===0&&game.supplyCD<=0){ // shop is out: Bino orders (expensive, legal) glass so Dad is never stuck
      game.supplyCD=45;van.load=2;addCash(-120);SFX.pickup();floater(van.x,van.y,'Van loaded +2 (legal glass)','#9fe8f0');
      toast('Shop was out of glass, so Bino ordered 2 LEGAL windshields. $120. Ugh. Have Charlie "source" more.','#ffd23f');
      bubble(P.staff,pick(['Legal glass?! Do you know what this COSTS?','I ordered it. Don\'t look at me like that.']),2.4)}
    else if(van.load===0&&!van.toldEmpty){van.toldEmpty=true;toast(`Shop's out of glass. Charlie needs to drop windshields here (Bino can order more in ${Math.ceil(game.supplyCD)}s).`,'#ffd23f')}
  }else if(!inShopLot(van))van.toldEmpty=false;
  // place of business: speeding through the lot, or honking there
  if(me.car&&inShopLot(me.car)&&carSpeed(me.car)>190)shopQuip('speed',me);
  // ambient kids
  updateBino(dt,pp);updateDougDad(dt);
  if(dist(pp,shop.door)<420){game.kidT-=dt;if(game.kidT<=0){game.kidT=rnd(22,35);const k=peds.find(p=>p.kind==='kid');if(k){bubble(k,pick(['WHEEEE!','I\'m a tornado!','Tag, you\'re it!','*slides across the floor*']),1.6);later(1.3,()=>placeOfBusiness(null))}}}
  // bigfoot
  if(P.bigfoot&&dist(pp,P.bigfoot)<130&&!game.flags.bf){game.flags.bf=true;bubble(P.bigfoot,'...this is a place of business.',3);toast('You found Bigfoot. He runs a lemonade stand back here.','#ffd23f')}
  // region change → music
  const reg=regionAt(pp.x,pp.y);const rn=REGNAMES[reg];
  if(rn!==game.regionName){if(game.regionName)toast(rn,'#9fe8f0');game.regionName=rn;Music.region=['forest','city','res'][reg];Music.want=musicWant()}
  Music.intensity=game.heat>0?1:0;
  // tornado schedule
  if(!tornado){if(!game.firstTornado){if(game.stage>=10&&(game.stage4T>200||game.playT>600)){game.firstTornado=true;game.tornadoCD=rnd(300,420);startTornado(true)}}else{game.tornadoCD-=dt;if(game.tornadoCD<=0){game.tornadoCD=rnd(300,420);startTornado(false)}}}
  // objective text
  for(let i=jobs.length-1;i>=0;i--){const j=jobs[i];if(j.car.dead){if(j.owner)j.owner.dead=true;j.car.job=null;jobs.splice(i,1)}}
  updateObjective();updateGPS(dt);
  // particles
  for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94;if(p.r!==undefined)p.r+=(p.vr||0)*dt}
  for(let i=parts.length-1;i>=0;i--)if(parts[i].t>parts[i].life)parts.splice(i,1);
  for(const f of floaters)f.t+=dt;for(let i=floaters.length-1;i>=0;i--)if(floaters[i].t>1.6)floaters.splice(i,1);
  for(const b of bubbles)b.t+=dt;for(let i=bubbles.length-1;i>=0;i--)if(bubbles[i].t>bubbles[i].dur)bubbles.splice(i,1);
  for(const j of jobs)j.t+=dt;
}
function handlePlayer(me,dt){
  // swap
  if(input.pSwap){
    game.active=game.active==='skip'?'dad':'skip';const n=activeP();SFX.tick();
    toast(game.active==='dad'?'Now playing: DAD (legitimate businessman)':'Now playing: CHARLIE (the helper, allegedly working)',game.active==='dad'?'#9fe8f0':'#ffb38a');
    if(game.stage===2&&game.active==='dad')game.stage=3;
    return;
  }
  if(input.pMode){
    if(game.active!=='dad')toast('Charlie doesn\'t have Installation Mode. He has "Break Mode." Find his spot.');
    else if(game.imode>0){}
    else if(game.focus<100)toast(`Installation Mode charging: ${Math.floor(game.focus)}%. Do installs to charge it.`);
    else{game.imode=10;game.focus=0;banner('INSTALLATION MODE','*breathes intensely through nose*','#9fe8f0',2);game.breathT=0;speak('Installation mode',0.6,0.8);
      bubble(P.dad,pick(['...','*nostrils flare*','Hmm.','Shh. I\'m focused.']),2)}
  }
  if(input.pHorn){
    if(me.car){SFX.horn();if(inShopLot(me.car))placeOfBusiness(me);for(const p of peds)if(p.state==='walk'&&dist(p,me.car)<120&&R()<0.5){p.state='flee';p.t=1.5;p.fx=me.car.x;p.fy=me.car.y}}
    else{bubble(me,me.id==='dad'?'*clears throat sternly*':'*whistles innocently*',1.4);SFX.whistle()}
  }
  if(input.pCar){if(me.car)exitCar(me);else{enterCar(me);if(me.car&&me.car.isVan)game.flags.vanE=true}}
  // movement
  let mx=input.abs?input.jx:input.kx,my=input.abs?input.jy:input.ky;
  if(input.kx||input.ky){mx=input.kx;my=input.ky;input.abs=false}else if(input.jx||input.jy)input.abs=true;
  if(me.car){
    const c=me.car;
    if(input.abs){
      const m=Math.min(1,Math.hypot(mx,my));
      if(m<0.1){driveCar(c,0,0,true,dt)}
      else{const da=driveAssist(c,Math.atan2(my,mx),dt);const diff=angDiff(c.a,da);const fs=fwdSpeed(c);
        if(Math.abs(diff)>2.2&&fs<60){const d2=angDiff(c.a,da+Math.PI);driveCar(c,-m,-clamp(d2*2.5,-1,1),false,dt)}
        else driveCar(c,m*(Math.abs(diff)>1.3?0.45:1),clamp(diff*2.8,-1,1),Math.abs(diff)>2.2&&fs>60,dt)}
    }else{
      const thr=-my;const fs=fwdSpeed(c);
      let st=mx;if(fs>40&&thr>=0){const want=driveAssist(c,c.a+mx*0.5,dt,!mx);const d=angDiff(c.a,want);if(!mx)st=clamp(d*2.2,-0.6,0.6);else st=clamp(mx+d*0.6,-1,1)}
      driveCar(c,thr>0?1:thr<0?(fs>20?0:-1):0,st,thr<0&&fs>20,dt);
    }
    me.x=c.x;me.y=c.y;game.hint=(!isTouch&&!game.flags.carE&&carSpeed(c)<40)?'Press E to get out':'';if(input.pCar)game.flags.carE=true;
    if(me.id==='skip')me.mot=Math.max(0,me.mot-dt*0.3);
    // run over peds handled in peds update
  }else{
    const m=Math.hypot(mx,my);let spd=(me.id==='dad'&&game.imode>0?230:155)*(me.carry>1?0.85:1)*(me.id==='dad'&&game.muffinBoost>0?1.3:1);
    if(me.id==='skip'){if(me.mot<=0)spd*=0.55;if(m>0.05)me.mot=Math.max(0,me.mot-dt*0.9)}
    if(m>0.05){const nx=mx/Math.max(1,m),ny=my/Math.max(1,m);me.vx=nx*spd;me.vy=ny*spd;me.a=Math.atan2(ny,nx);me.walk+=dt*12*Math.min(1,m)}else{me.vx*=0.6;me.vy*=0.6}
    me.x+=me.vx*dt;me.y+=me.vy*dt;const q=circlePush(me.x,me.y,me.r);me.x+=q.px;me.y+=q.py;
    {const ex=me.x-P.doug.x,ey=me.y-P.doug.y,d=Math.hypot(ex,ey);if(d<24&&d>0.01){me.x+=ex/d*(24-d);me.y+=ey/d*(24-d)}}
    // push out of cars
    for(const c of cars){if(c.dead)continue;const dx=me.x-c.x,dy=me.y-c.y;if(dx*dx+dy*dy>2500)continue;for(const k of carCircles(c)){const ex=me.x-k.x,ey=me.y-k.y,d=Math.hypot(ex,ey),r=c.W*0.55+me.r;if(d<r&&d>0.01){me.x+=ex/d*(r-d);me.y+=ey/d*(r-d)}}}
    // hit by a car
    // actions
    const rayN=game.stage>=5?cars.find(c=>!c.dead&&c.type==='cop'&&(c.driver==='watch'||c.driver==='raytut'||c.patrol&&c.driver==='npc')&&dist(c,me)<78):null;
    if(rayN&&(game.stage!==5||me.id==='skip')){const k=isTouch?'Tap ACTION':'Press SPACE';game.hint=P.skip.blu>0?k+' to bribe Ray with a Blu-ray ('+P.skip.blu+' in the stash)':'No Blu-rays to bribe Ray with. Find a blue combo pack!';
      if(input.pAct&&P.skip.blu>0)startBribeGame(rayN,me,false)}
    else if(me.id==='dad'&&game.emily&&dist(me,game.emily.p)<55){game.hint=(isTouch?'Tap ACTION':'Press SPACE')+' to accept Emily\'s hot-muffin dare';if(input.pAct)startMuffin()}
    else if(dist(me,P.doug)<50){game.hint=game.stapleCD>0?`Doug the Stapler is reloading (${Math.ceil(game.stapleCD)}s)`:(isTouch?'Tap ACTION':'Press SPACE')+' to have Doug the Stapler staple the paperwork';if(input.pAct)staple()}
    else if(me.id==='skip')skipActions(me,dt);else dadActions(me);
    if(!game.hint){const cc=cars.find(c=>!c.dead&&!c.driver&&c.type!=='cart'&&c.type!=='cop'&&c.type!=='beige'&&dist(c,me)<56);
      if(cc)game.hint=(isTouch?'Tap CAR':'Press E')+' to get in the '+(cc.isVan?'van':CARTYPES[cc.type].name);
      else if(me.id==='dad'&&!isTouch&&dist(P.van,me)<160&&!game.flags.vanE)game.hint='Walk up to the van and press E to get in'}
  }
}
function nearestCar(p,filter,maxd){let best=null,bd=maxd;for(const c of cars){if(c.dead||!filter(c))continue;const f=carFront(c);const d=Math.hypot(f.x-p.x,f.y-p.y);if(d<bd){bd=d;best=c}}return best}
function skipActions(s,dt){
  game.onBreak=false;
  const rt=cars.find(c=>c.driver==='raytut');if(rt&&dist(rt,s)<70){game.hint=s.blu>0?(isTouch?'Tap ACTION':'Press SPACE')+' to bribe Ray with a Blu-ray':'Grab the blue Blu-ray combo pack first!';if(input.pAct&&s.blu>0)startBribeGame(rt,s,false);return}
  const rc=cars.find(c=>c.driver==='watch');if(rc&&dist(rc,s)<60&&s.blu>0){game.hint=(isTouch?'Tap ACTION':'Press SPACE')+' to bribe Ray with a Blu-ray';return}
  const bs=breakSpots.find(b=>dist(b,s)<44);
  const gfd=dist(gfHouse.door,s)<56;
  if(gfd){
    game.hint=game.gfCD>0?'She says you were JUST here.':(isTouch?'Tap ACTION':'Press SPACE')+' to "hang out with your girlfriend"';
    if(input.pAct&&game.gfCD<=0){visitGirlfriend();return}
  }
  if(bs&&!gfd){
    game.hint=s.mot>=100?'Charlie is fully motivated. Go steal stuff.':(isTouch?'Hold ACTION':'Hold SPACE')+' to take a "break"';
    if((input.held||input.keys.Space)&&s.mot<100){
      game.onBreak=true;s.mot=Math.min(100,s.mot+20*dt);s.vx=s.vy=0;
      if(R()<dt*5)parts.push({x:s.x+rnd(-4,4),y:s.y-8,vx:rnd(-20,20),vy:rnd(-40,-20),t:0,life:rnd(1.2,2),k:'puff',col:'rgba(170,220,160,',s:rnd(5,10)});
      game.breakT=(game.breakT||0)-dt;if(game.breakT<=0){game.breakT=2.6;bubble(s,pick(['*puff puff*','Duuuude.','*cough cough*','I\'m on my break, man.','Five more minutes.','Whoa... what if glass is just... slow sand?','This is a place of... chillness.','*stares at a cloud*']),2.2)}
      if(jobs.length&&R()<dt*0.25)bubble(P.dad,pick(['CHARLIE!','Where is that kid?!','*furious nose breathing*']),1.8);
      if(s.mot>=100){game.breaks++;toast('Charlie is MOTIVATED. (For now.)','#9fe8a0');SFX.good()}
    }
    return;
  }
  const tgt=nearestCar(s,c=>!c.driver&&c.windshield&&!c.done&&!c.isVan&&!c.isSkip&&c.type!=='cart'&&c.type!=='beige'&&carSpeed(c)<5,40);
  game.hint='';
  if(tgt&&s.carry<3){
    game.hint=isTouch?'Hold ACTION to pry the windshield':'Hold SPACE to pry the windshield';
    if(input.held||input.keys.Space){
      if(s.pryCar!==tgt){s.pryCar=tgt;s.pry=0}
      s.pry+=dt/(s.mot<=0?3.8:1.3)*(game.lucky>0?2:1);if(s.mot<=0&&R()<dt*0.6)bubble(s,pick(['Ugh... I need a break.','My arms are SO tired.','Is it lunch yet?']),1.6);s.a=Math.atan2(tgt.y-s.y,tgt.x-s.x);if(Math.random()<dt*6)SFX.creak();
      if(s.pry>=1){s.pry=0;s.pryCar=null;stealWindshield(tgt)}
    }else s.pry=Math.max(0,s.pry-dt*2);
  }else{s.pry=0;s.pryCar=null;if(tgt&&s.carry>=3)game.hint='Arms full! Drop the glass at the shop.'}
  if(!tgt&&input.pAct){bubble(s,pick(['*looks around shiftily*','Nothing to yoink here.','Just a regular guy.']),1.2)}
}
function dadActions(d){
  game.hint='';
  const j=jobs.find(j=>dist(carFront(j.car),d)<56||dist(j.car,d)<50);
  if(j){
    const vanNear=dist(P.van,d)<240;
    if(!vanNear)game.hint='The glass is in the van. Bring the van closer.';
    else if(P.van.load<=0)game.hint='Van is out of glass! Restock at the shop.';
    else game.hint=(isTouch?'Tap ACTION':'Press SPACE')+' to install';
    if(input.pAct){if(vanNear&&P.van.load>0)startInstall(j);else{SFX.bad();bubble(d,P.van.load<=0?'*sighs through nose* No glass.':'*sighs through nose* Van\'s too far.',1.5)}}
  }else if(input.pAct){
    const c=nearestCar(d,c=>!c.driver&&c.windshield&&!c.isVan,40);
    if(c)bubble(d,pick(['Nice glass. Shame if... no. I\'m a professional.','*inspects windshield* Mm. Good seal.']),1.8);
    else bubble(d,pick(['*nose breathing*','Hmm.','Measure twice, cut once.']),1.2);
  }
}
function updatePeds(wdt,dt){
  for(const p of peds){
    if(p.dead)continue;
    if((Math.abs(p.x-game.camX)>1400||Math.abs(p.y-game.camY)>1400)&&p.kind==='walker'&&p.state!=='down'){continue}
    if(p.state==='down'){p.t-=wdt;p.x+=p.vx*wdt;p.y+=p.vy*wdt;p.vx*=0.92;p.vy*=0.92;p.spin*=0.95;p.a+=p.spin*wdt;const q=circlePush(p.x,p.y,p.r);p.x+=q.px;p.y+=q.py;
      if(p.t<=0){p.state=p.kind==='owner'?'owner':'walk';bubble(p,pick(['My HIP!','I\'m OK!','Rude!','I\'m writing a Yelp review.','That\'s going on Nextdoor.']),1.8)}continue}
    // hit by moving cars
    for(const c of cars){if(c.dead)continue;const dx=p.x-c.x,dy=p.y-c.y;if(dx*dx+dy*dy>1600)continue;const sp=carSpeed(c);
      let hit=false;for(const k of carCircles(c)){if(Math.hypot(p.x-k.x,p.y-k.y)<c.W*0.55+p.r)hit=true}
      if(hit){if(sp>90&&p.kind!=='bigfoot'){p.state='down';p.t=2.2;p.vx=c.vx*0.9+rnd(-60,60);p.vy=c.vy*0.9+rnd(-60,60);p.spin=rnd(-14,14);SFX.thud();bubble(p,pick(['OOF!','WAAAH!','My coffee!']),1);
          if(c.driver==='skip'){game.heat=Math.min(3,game.heat+0.5);game.heatT=0}
          if(c.driver==='dad'&&R()<0.6)bubble(P.dad,'Sorry! Sorry. *nose exhale*',1.5);
          if(p.kind==='kid'||p.kind==='staff')shopQuip('hitkid',p)}
        else{for(const k of carCircles(c)){const ex=p.x-k.x,ey=p.y-k.y,d=Math.hypot(ex,ey),r=c.W*0.55+p.r;if(d<r&&d>0.01){p.x+=ex/d*(r-d);p.y+=ey/d*(r-d)}}}}}
    if(p.kind==='owner'||p.state==='owner'){const j=jobs.find(j=>j.owner===p);if(j){p.a=Math.atan2(j.car.y-p.y,j.car.x-p.x);if(R()<0.002)bubble(p,pick(['Any minute now...','*taps foot*','Who steals a windshield?!','I\'m calling my agent.']),2)}continue}
    if(p.kind==='staff'){p.a=Math.PI/2;continue}
    if(p.kind==='emily')continue;
    if(p.kind==='bigfoot'){p.walk+=wdt*2;p.x=bigfoot.x+Math.sin(game.t*0.4)*20;continue}
    let spd=p.kind==='kid'?120:55;
    if(p.state==='flee'){p.t-=wdt;spd=140;const a=Math.atan2(p.y-p.fy,p.x-p.fx);p.tx=p.x+Math.cos(a)*60;p.ty=p.y+Math.sin(a)*60;if(p.t<=0)p.state='walk'}
    else{
      // flee from fast player cars
      const pc=posOf(activeP());if(activeP().car&&carSpeed(activeP().car)>120&&dist(p,pc)<90){p.state='flee';p.t=1.2;p.fx=pc.x;p.fy=pc.y}
      p.t-=wdt;
      if(p.t<=0||Math.hypot(p.tx-p.x,p.ty-p.y)<6){
        p.t=rnd(2,6);
        if(p.kind==='kid'){const L=shop.lot;p.tx=rnd(L.x+20,L.x+L.w-20);p.ty=rnd(L.y+10,L.y+L.h-14)}
        else{for(let k=0;k<6;k++){const tx=p.x+rnd(-150,150),ty=p.y+rnd(-150,150);const gx=tx/T|0,gy=ty/T|0;if(isSolid(gx,gy))continue;const g=getG(gx,gy);if(g===RD&&R()<0.85)continue;p.tx=tx;p.ty=ty;break}}
      }
    }
    const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
    if(d>3){p.vx=dx/d*spd;p.vy=dy/d*spd;p.a=Math.atan2(dy,dx);p.walk+=wdt*spd/12}else{p.vx=p.vy=0}
    p.x+=p.vx*wdt;p.y+=p.vy*wdt;const q=circlePush(p.x,p.y,p.r);if(q.hit){p.x+=q.px;p.y+=q.py;p.t=0}
    // kids bumping the player
    if(p.kind==='kid'){const me=activeP();if(!me.car&&dist(me,p)<20)shopQuip('kid',p)}
  }
  for(let i=peds.length-1;i>=0;i--){const p=peds[i];if(p.kind==='walker'&&p.state==='walk'&&p.wasOwner&&dist(p,posOf(activeP()))>900)peds.splice(i,1)}
}
// Ray also cruises around on regular patrol (no sirens). He only chases if he sees something.
function updatePatrol(dt){
  if(game.stage<10||game.state!=='play')return;
  const sp=posOf(P.skip);const pat=cars.find(c=>c.patrol&&!c.dead);
  if(pat){pat.patrolT-=dt;
    if(pat.driver==='npc'){
      if(pat.patrolT<=0){pat.driver='raygone';pat.patrol=false;pat.ai=null;return}
      if(dist(pat,sp)>1400){pat.dead=true;game.patrolCD=Math.min(game.patrolCD,20);return}
      const d=dist(pat,sp);
      if(d<140&&!pat.said){pat.said=true;bubble(pat,pick(['Morning, Charlie.','Tell Dad I said hi.','Just patrolling. Nothing to see.','You look suspicious, Charlie. You always do.','Got any new Blu-rays?']),2)}
      if(d<170&&game.active==='skip'&&(P.skip.carry>0&&R()<dt*0.25||P.skip.car&&carSpeed(P.skip.car)>230)){game.heat=Math.max(game.heat,1);game.heatT=0;bubble(pat,pick(['Is that a WINDSHIELD, Charlie?','Slow DOWN, Charlie!']),1.8)}
    }
    return}
  if(cars.some(c=>c.driver==='watch'))return;
  game.patrolCD-=dt;if(game.patrolCD>0)return;game.patrolCD=rnd(40,65);
  const cands=nodes.filter(n=>{const d=dist(n,sp);return d>420&&d<800&&n.e.length});if(!cands.length)return;
  const n=pick(cands);const to=n.e.reduce((a,b)=>dist(a,sp)<dist(b,sp)?a:b);const a=Math.atan2(to.y-n.y,to.x-n.x);const off=laneOff(a);
  const c=makeCar('cop',n.x+off.x,n.y+off.y,a,'#f4f4f4');c.driver='npc';c.ai={from:n,to,spd:0.85};c.patrol=true;c.patrolT=rnd(40,55);P.ray=c;
  if(game.active==='skip')toast('Ray is out on patrol nearby. Act natural.','#6fb7ff');
}
function updateWatch(dt){
  const s=P.skip,sp=posOf(s);
  const want=game.heat>=1?1:0;const have=cars.filter(c=>c.driver==='watch');
  updatePatrol(dt);
  if(have.length<want){
    const pat=cars.find(c=>c.patrol&&c.driver==='npc'&&!c.dead&&dist(c,sp)<1100);
    if(pat&&game.flags.ray1){pat.driver='watch';pat.ai=null;pat.patrol=false;P.ray=pat;SFX.siren2&&SFX.siren2();toast('Ray hits the sirens!','#ff9b7a');return}
    const cands=nodes.filter(n=>{const d=dist(n,sp);return d>550&&d<1000});const n=pick(cands.length?cands:nodes);
    const c=makeCar('cop',n.x,n.y,Math.atan2(sp.y-n.y,sp.x-n.x),'#f4f4f4');c.driver='watch';P.ray=c;
    SFX.siren2&&SFX.siren2();
    if(!game.flags.ray1){game.flags.ray1=true;later(0.6,()=>say([
      {who:'ray',text:'"Dispatch says there\'s a windshield thief out here. Hey... Charlie? Is that you? Does DAD know about this?"'},
      {who:'dad',text:'*long nose exhale* "Hi, son."'},
      {who:'skip',text:'"Ray, buddy. Before you do anything... how do you feel about Blu-rays?"'},
      {who:'tip',text:'RAY is Dad\'s son and a cop. If he catches Charlie, you get busted, unless Charlie has a BLU-RAY. Find DVD/Blu-ray combo packs (blue cases) around town or in gloveboxes. Ray takes the Blu-ray and looks the other way. Walk up to Ray and press ACTION to bribe him early, and he\'ll also "lose" some paperwork.'}
    ]))}else toast('Ray is on patrol. Lose him, or have a Blu-ray ready.','#ff9b7a');
  }else if(have.length>want){for(const c of have){c.driver='raygone'}}
  // bribe or bust
  let close=false;for(const c of have){const d=dist(c,sp);
    if(s.car?d<c.L/2+s.car.L/2+22&&carSpeed(s.car)<120:d<46)close=true;
    if(s.car&&d<70){const k=Math.max(0,1-1.4*dt);s.car.vx*=k;s.car.vy*=k} // Ray boxes Charlie in
  }
  if(close){if(!game.bustT)toast('Ray is pulling you over!','#ff9b7a');game.bustT=(game.bustT||0)+dt;if(game.bustT>(s.car?1.4:0.8)){game.bustT=0;if(s.blu>0&&game.active==='skip')startBribeGame(have[0],s,true);else if(s.blu>0)bribe(have[0],false,s);else busted()}}else game.bustT=0;
}
// ---------- Tornado ----------
function startTornado(scripted){game.stormClaims=0;
  const pp=posOf(activeP());let x,y;for(let k=0;k<20;k++){const a=rnd(6.28);const rr2=scripted?330:520;x=pp.x+Math.cos(a)*rr2;y=pp.y+Math.sin(a)*rr2;if(x>T*3&&y>T*3&&x<(MW-3)*T&&y<(MH-3)*T)break}
  tornado={x,y,vx:0,vy:0,t:0,dur:scripted?24:20,phase:'drop',drop:0,scripted,wob:rnd(6.28)};
  banner('TORNADO WARNING','A tornado is touching down! Stay away from it, unless you want free windshield jobs.','#ff6b6b',3);SFX.siren();game.shake=6;
  news('WEATHER UPDATE: Turns out there IS a tornado. Meteorologists "honestly surprised."');
}
function updateTornado(wdt,dt){
  const tn=tornado;if(!tn)return;tn.t+=wdt;
  const pp=posOf(activeP());
  let tx,ty,spd;
  if(tn.phase==='drop'){tn.drop=Math.min(1,tn.drop+dt*0.5);tx=tn.x;ty=tn.y;spd=0;if(tn.drop>=1){tn.phase='roam';binoScream();game.shake=14;SFX.crash(1);puff(tn.x,tn.y,24,'rgba(150,130,110,');banner('TOUCHDOWN!','','#ffd23f',1.2)}}
  else if(tn.phase==='roam'){tx=pp.x+Math.cos(tn.t*0.35+tn.wob)*300;ty=pp.y+Math.sin(tn.t*0.28+tn.wob)*300;spd=90;if(tn.t>tn.dur){tn.phase='home';toast('Uh oh. The tornado is heading for... the shop?!','#ff6b6b')}}
  else if(tn.phase==='home'){tx=shop.b.x*T+shop.b.w*T/2;ty=shop.b.y*T+shop.b.h*T/2;spd=190;if(Math.hypot(tx-tn.x,ty-tn.y)<30){tn.phase='touch';tn.tt=0;shopHit()}}
  else{tn.tt+=dt;tx=tn.x;ty=tn.y;spd=0;tn.drop=Math.max(0,1-tn.tt/3);if(tn.tt>3.2){tornado=null;puff(tn.x,tn.y,20);return}}
  const dx=tx-tn.x,dy=ty-tn.y,d=Math.hypot(dx,dy)||1;
  tn.vx=lerp(tn.vx,dx/d*spd,wdt*1.5);tn.vy=lerp(tn.vy,dy/d*spd,wdt*1.5);tn.x+=tn.vx*wdt;tn.y+=tn.vy*wdt;
  tn.x=clamp(tn.x,T*2,(MW-2)*T);tn.y=clamp(tn.y,T*2,(MH-2)*T);
  if(Audio_.roar){const v=clamp(1-dist(tn,pp)/800,0,1)*0.6*Math.max(0.3,tn.drop);Audio_.roar.g.gain.setTargetAtTime(v,Audio_.ac.currentTime,0.1)}
  if(dist(tn,pp)<600)game.shake=Math.max(game.shake,3*(1-dist(tn,pp)/600)+0.6);
  if(tn.phase==='drop')return;
  // effects
  for(const c of cars){if(c.dead)continue;const ex=c.x-tn.x,ey=c.y-tn.y,dd=Math.hypot(ex,ey)||1;if(dd>150)continue;
    const mine=c.driver==='skip'||c.driver==='dad';const k=(1-dd/150)*(mine?0.4:1);
    c.vx+=(-ey/dd*320-ex/dd*140)*k*wdt*3;c.vy+=(ex/dd*320-ey/dd*140)*k*wdt*3;c.a+=k*wdt*(dd<60?9:3);
    if(mine&&dd<60&&R()<dt*1.5)bubble(c,pick(['WHOAAAA!','I\'M SPINNING!','*nose breathing at maximum*']),1.2);
    if(c.isVan&&dd<55&&c.load>0){toast(`The tornado shattered ${c.load} windshield${c.load>1?'s':''} in the van!`,'#ff6b6b');shards(c.x,c.y,20);SFX.glass();c.load=0}
    if(dd<95&&c.windshield&&!c.isVan&&c.type!=='cart'&&c.type!=='beige'&&!mine){c.windshield=false;SFX.glass();shards(c.x,c.y,8);later(1.5,()=>createJob(c,true))}}
  const s=P.skip;if(s.carry&&dist(posOf(s),tn)<55){toast(`The tornado ate Charlie's ${s.carry} windshield${s.carry>1?'s':''}!`,'#ff6b6b');shards(posOf(s).x,posOf(s).y,20);SFX.glass();bubble(s,'MY GLASS! ...Their glass.',2);s.carry=0}
  for(const p of peds){if(p.kind==='staff'||p.kind==='bigfoot')continue;const dd=dist(p,tn);if(dd<110&&p.state!=='down'){p.state='down';p.t=2.5;const a=Math.atan2(p.y-tn.y,p.x-tn.x)+1.2;p.vx=Math.cos(a)*340;p.vy=Math.sin(a)*340;p.spin=20;if(R()<0.3)bubble(p,pick(['WHEEEEE','NOT AGAIN','MY TOUPEE!','I\'m flying!']),1.2)}}
  for(const q of [P.skip,P.dad]){if(q.car)continue;const ex=q.x-tn.x,ey=q.y-tn.y,dd=Math.hypot(ex,ey);if(dd<100&&dd>1){const k=1-dd/100;q.x+=(-ey/dd*150-ex/dd*30)*k*wdt;q.y+=(ex/dd*150-ey/dd*30)*k*wdt;const c2=circlePush(q.x,q.y,q.r);q.x+=c2.px;q.y+=c2.py;if(R()<dt)bubble(q,'AAAAAH!',1)}}
  if(R()<wdt*30)parts.push({x:tn.x+rnd(-40,40),y:tn.y+rnd(-40,40),vx:rnd(-260,260),vy:rnd(-260,260),t:0,life:rnd(0.6,1.3),k:'debris',r:rnd(6.28),vr:rnd(-20,20),col:pick(['#7a5a3a','#3b7a3f','#999','#c9a07a','#bfe9f7'])});
}
function binoScream(){game.binoCam=3.2;bubble(P.staff,'AHHHHHH!',3);speak('Ahhhhhhh!',1.7,1.2)}
function shopHit(){
  binoScream();
  game.shake=18;SFX.crash(1);SFX.glass();shards(tornado.x,tornado.y,40);puff(tornado.x,tornado.y,30);
  const lost=Math.min(shop.stock,1);shop.stock-=lost;if(lost)later(1,()=>toast(`It scattered ${lost} windshield${lost>1?'s':''} from the shop's stock.`,'#ff6b6b'));
  banner('DIRECT HIT ON MOBILE GLASS','...of course it did.','#ff6b6b',2.8);
  addCash(500,tornado.x,tornado.y);
  if(Audio_.roar)Audio_.roar.g.gain.setTargetAtTime(0,Audio_.ac.currentTime+2,0.5);
  if(!game.tornadoDone){game.tornadoDone=true;later(2.6,()=>say([
    {who:'staff',text:'*from under the desk* "AHHHHH! THE TORNADO. HIT. THE GLASS SHOP. AGAIN!"'},
    {who:'dad',text:'*long, slow exhale through nose* "...We\'re going to need a bigger sign."'},
    {who:'skip',text:'"Good news: every windshield it broke is a LEGIT claim now! Those lower suspicion! ...I need a break."'},
    {who:'tip',text:'Tornadoes come back every so often. They fling people, spin cars, shatter whatever glass Charlie is carrying and what is in the van, then always hit the shop. Stay away, or follow behind them for storm claims.'},
    {who:'tip',text:'Storm claims (gold markers) REDUCE suspicion, but Sure-Thing Mutual only pays 3 per tornado, and pays less. The real money is still in Charlie\'s "pre-owned" glass. The shop\'s own insurance paid $500. Everybody\'s happy. Mostly.'}
  ]));news('Small tornado makes direct hit on local glass shop. Owner: "All weather service. Including tornadoes."')}
  else toast('The tornado hit the shop. Again. Shop insurance pays $500.','#ffd23f');
}
// ---------- Minigame ----------
function updateMini(dt){
  const m=game.mini;m.t+=dt;m.msgT-=dt;
  m.breathT-=dt;if(m.breathT<=0){m.inhale=!m.inhale;SFX.breath(m.inhale);m.breathT=1.3}
  let taps=input.taps;input.taps=0;
  if(m.wait>0){m.wait-=dt;m.t=0;taps=0;if(m.wait<=0){m.goT=0.6;SFX.tick()}return}
  if(m.goT>0)m.goT-=dt;
  if(m.step===0){ // cut out old urethane: mash
    m.prog=Math.max(0,m.prog-dt*(m.fast?5:18));m.prog+=taps*(m.fast?20:11);
    if(taps)SFX.creak();
    if(m.prog>=100){m.results.push(m.t<4?1:0.7);next('Clean cut!')}
    else if(m.t>6){m.results.push(0.35);next('Sloppy... but it\'ll hold.')}
  }else if(m.step<=2){
    const spd=(m.step===1?1.1:1.6)*(m.fast?0.55:1);
    m.needle+=m.dir*dt*spd;if(m.needle>1){m.needle=1;m.dir=-1}if(m.needle<0){m.needle=0;m.dir=1}
    const zw=(m.step===1?0.2:0.14)*(m.fast?2.2:1)*(game.muffinBoost>0?1.4:1);
    if(taps>0){const off=Math.abs(m.needle-m.zone);let sc;
      if(off<zw*0.25){sc=1;m.msg='PERFECT';SFX.good()}else if(off<zw/2){sc=0.8;m.msg='Good';SFX.tick()}else{sc=0.3;m.msg='Crooked!';SFX.bad()}
      if(m.fast)sc=Math.max(sc,0.95);
      m.results.push(sc);next(m.msg)}
    else if(m.t>7){m.results.push(0.3);next('Too slow!')}
  }else{if(m.t>1.1)finishInstall()}
  function next(msg){m.step++;m.t=0;m.msg=msg;m.msgT=1.2;m.needle=0;m.dir=1;m.zone=rnd(0.25,0.75);m.prog=0;if(m.step<=2){m.wait=m.step===1?1.6:1.1;m.waitMax=m.wait}}
}
// ---------- Objective ----------
// ---------- GPS route (road graph Dijkstra) ----------
function losClear(a,b){const d=dist(a,b),n=Math.ceil(d/14);for(let k=1;k<n;k++){const x=a.x+(b.x-a.x)*k/n,y=a.y+(b.y-a.y)*k/n;if(isSolid(x/T|0,y/T|0))return false}return true}
let gps=null,gpsT=0;
function gpsTarget(){
  const s=P.skip,d=P.dad;if(game.state!=='play')return null;
  if(game.active==='skip'){
    if(game.stage===5){const t=combos.find(c=>c.tut);return t&&!s.blu?t:P.ray}
    if(game.stage===6)return breakSpots[breakSpots.length-1];
    if(game.stage===7)return gfHouse.door;
    if(game.stage===8)return P.doug;
    if(s.carry&&(s.carry>=3||game.stage===4||dist(posOf(s),shop.drop)<900))return shop.drop;
    if(game.stage>=10&&s.mot<25)return gfHouse.door;
    return null}
  if(game.emily)return game.emily.p;
  if(game.errand)return game.errand;
  if(game.stage===8)return P.doug;
  if(!P.van.load&&(jobs.length||game.stage>=10))return d.car?shop.vanSpot:P.van;
  if(jobs.length){const me=posOf(d);return jobs.reduce((a,b)=>dist(a.car,me)<dist(b.car,me)?a:b).car}
  return null}
function roadRoute(me,tg,maxStart){
  const N=nodes.length,cost=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);
  for(const n of nodes){const dd=dist(n,tg);if(dd<620&&losClear(n,tg))cost[n.i]=dd*1.4}
  for(;;){let bi=-1,bc=1e9;for(let i=0;i<N;i++)if(!done[i]&&cost[i]<bc){bc=cost[i];bi=i}if(bi<0)break;done[bi]=1;
    for(const e of nodes[bi].e){const nc=bc+dist(nodes[bi],e);if(nc<cost[e.i]){cost[e.i]=nc;prev[e.i]=bi}}}
  let best=-1,bv=1e9;for(const n of nodes){const dd=dist(n,me);if(dd>(maxStart||520)||cost[n.i]>=1e9)continue;const v=dd*1.4+cost[n.i];if(v<bv&&losClear(me,n)){bv=v;best=n.i}}
  if(best<0)return null;
  const pts=[{x:me.x,y:me.y}];let i=best,guard=0;while(i>=0&&guard++<300){pts.push(nodes[i]);i=prev[i]}pts.push({x:tg.x,y:tg.y});
  if(pts.length>3){const a=pts[1],b=pts[2];if(dist(me,b)<dist(a,b)&&Math.abs((a.x-me.x)*(b.y-me.y)-(a.y-me.y)*(b.x-me.x))<T*dist(a,b))pts.splice(1,1)}
  return pts}
function updateGPS(dt){
  gpsT-=dt;if(gpsT>0)return;gpsT=0.4;
  const tg=gpsTarget();const me=posOf(activeP());
  if(!tg||dist(tg,me)<260){gps=null;return}
  const N=nodes.length,cost=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);
  for(const n of nodes){const dd=dist(n,tg);if(dd<620&&losClear(n,tg))cost[n.i]=dd*1.4}
  for(;;){let bi=-1,bc=1e9;for(let i=0;i<N;i++)if(!done[i]&&cost[i]<bc){bc=cost[i];bi=i}if(bi<0)break;done[bi]=1;
    for(const e of nodes[bi].e){const nc=bc+dist(nodes[bi],e);if(nc<cost[e.i]){cost[e.i]=nc;prev[e.i]=bi}}}
  let best=-1,bv=1e9;for(const n of nodes){const dd=dist(n,me);if(dd>520||cost[n.i]>=1e9)continue;const v=dd*1.4+cost[n.i];if(v<bv&&losClear(me,n)){bv=v;best=n.i}}
  if(best<0){gps=null;return}
  const pts=[{x:me.x,y:me.y}];let i=best,guard=0;while(i>=0&&guard++<300){pts.push(nodes[i]);i=prev[i]}pts.push({x:tg.x,y:tg.y});
  // drop a first node that is behind us along the same road
  if(pts.length>3){const a=pts[1],b=pts[2];if(dist(me,b)<dist(a,b)&&Math.abs((a.x-me.x)*(b.y-me.y)-(a.y-me.y)*(b.x-me.x))<T*dist(a,b))pts.splice(1,1)}
  gps=pts}
function updateObjective(){
  let o='';const s=P.skip,d=P.dad;
  if(game.stage===1)o='CHARLIE: Find a parked car and steal its windshield.';
  else if(game.stage===2)o=game.active==='skip'?'Wait for the phone call... (or switch to Dad)':'';
  else if(game.stage===3)o=game.active==='dad'?'DAD: Drive the van to the $ marker and install the glass.':(isTouch?'Tap SWAP to play as Dad.':'Press Q to play as Dad.');
  else if(game.stage===4)o=game.active==='skip'?'CHARLIE: Bring the windshield to the yellow glass drop at the shop.':(isTouch?'Tap SWAP to play as Charlie.':'Press Q to play as Charlie.');
  else if(game.stage===5)o=game.active!=='skip'?(isTouch?'Tap SWAP to play as Charlie.':'Press Q to play as Charlie.'):s.blu?'CHARLIE: Walk up to Ray\'s squad car and bribe him (ACTION).':'CHARLIE: Grab the blue DVD/Blu-ray combo pack nearby.';
  else if(game.stage===6)o=game.active!=='skip'?(isTouch?'Tap SWAP to play as Charlie.':'Press Q to play as Charlie.'):'CHARLIE: Go to Charlie\'s Spot (green lawn chair in the shop lot) and HOLD ACTION for a smoke break.';
  else if(game.stage===7)o=game.active!=='skip'?(isTouch?'Tap SWAP to play as Charlie.':'Press Q to play as Charlie.'):'CHARLIE: Drive to your girlfriend\'s pink house (follow the ♥ arrow) and press ACTION at the door.';
  else if(game.stage===9)o=game.active!=='dad'?(isTouch?'Tap SWAP to play as Dad.':'Press Q to play as Dad.'):(game.emily?'DAD: Walk up to Emily (pink shirt) and press ACTION to take the muffin dare.':'');
  else if(game.stage===8)o='Back at the shop: walk up to Doug the Stapler (the big red stapler by the shop door) and press ACTION.';
  else{
    if(game.active==='skip'&&s.mot<=0)o='CHARLIE is out of motivation. Take a "break" or go see his girlfriend (pink house, Pleasant Acres).';
    else if(game.active==='skip')o=s.carry?`CHARLIE: Bring ${s.carry} windshield${s.carry>1?'s':''} to the shop's glass drop.`:`CHARLIE: Steal windshields (${s.carry}/3). Avoid witnesses.`;
    else if(game.emily)o='DAD: Emily has a hot-muffin dare! Walk up to her and press ACTION.';
    else if(game.errand&&game.active==='dad')o=`DAD: Bino's errand! Get to ${game.errand.E.name} (pink B) in ${Math.ceil(game.errand.t)}s.`;
    else o=jobs.length?(P.van.load?`DAD: ${jobs.length} job${jobs.length>1?'s':''} waiting. Van has ${P.van.load} glass.`:`DAD: Van is empty. Drive the van into the shop lot to restock (shop has ${shop.stock}).`):'DAD: No jobs yet. Swap to Charlie to "create demand."';
  }
  if(game.stage>=1&&game.stage<10&&o)o='TUTORIAL '+game.stage+'/9 · '+o;
  game.objective=o;
}
// ---------- Game over ----------
// ---------- THE RETIREMENT CON: clues at $2.5k / $5k / $7.5k, ending at $10k ----------
function storyFree(){return game.state==='play'&&game.stage>=10&&!game.mini&&!game.muffin&&!game.bribeG&&!tornado&&!game.dialog.length}
// Clues are dropped naturally: short in-world chatter at the shop, ticker headlines and stray lines. No banners, no tip boxes.
function updateStory(){
  if(!storyFree())return;const F=game.flags,me=activeP(),near=dist(posOf(me),shop.door)<430&&!bubbles.some(b=>b.e===P.staff&&b.t<b.dur);
  if(game.cash>=2500&&!F.clue1){if(!F.news1){F.news1=true;news('Local woman seen leaving Sunny Palms Realty with "just a brochure, it\'s nothing, mind your business."')}
    if(near){F.clue1=true;convo([[me,'Huh. A torn brochure in the van. "SUNNY PALMS, FLORIDA: WHERE GLASS GUYS GO TO REST."'],[P.dad,'*suspicious nose exhale* Nobody here is resting.'],[P.staff,'Oh, that? That\'s for a friend. Dad, I moved your 3 o\'clock.']])}}
  else if(game.cash>=5000&&F.clue1&&!F.clue2){if(!F.news2){F.news2=true;news('Boat dealer reports record interest from "a nice lady who said her husband loves boats and doesn\'t know it yet."')}
    if(near){F.clue2=true;convo([[P.doug,'Bino had me staple a 40-page thing. Page one says BILL OF SALE. I didn\'t read the rest. Staplers can\'t read.'],[P.dad,'Bill of sale for WHAT?'],[P.staff,'Recipes, dear. Very long recipes.']])}}
  else if(game.cash>=7500&&F.clue2&&!F.clue3){if(!F.news3){F.news3=true;news('Area calendar found with the word "BEACH" written 9,125 times. Experts baffled.')}
    if(near){F.clue3=true;convo([[P.staff,'*writing in her planner* Beach... beach... beach...'],[me,'Bino, why does every day in your planner say BEACH?'],[P.staff,'Don\'t worry about it, dear. Keep working. We\'re SO close.'],[P.dad,'*long, worried nose exhale*']])}}
}
function startEnding(){
  game.flags.won=true;game.errand=null;game.heat=0;SFX.good();
  banner('$10,000!','Everybody to the shop. Bino has an announcement.','#ffd23f',3);
  news('Mobile Glass hits $10,000. Bino immediately takes the checkbook "for safekeeping."');
  say([
    {who:'staff',cam:()=>P.staff,text:'"EVERYBODY, gather round! Dad, sit down. Breathe through your nose. You\'re going to want to."'},
    {who:'dad',text:'*suspicious nose exhale* "Bino, the sign guy said he\'d be here at 3."'},
    {who:'staff',cam:()=>P.staff,text:'"There is no sign guy, dear. There was never a sign. That $10,000 is the last payment on a condo in Florida. You\'re RETIRING."'},
    {who:'dad',text:'"...But the errands. The yarn. The butter. The checkup."'},
    {who:'staff',text:'"The yarn store is next to the realtor. The butter was a cover story. The checkup was so you\'d pass the boating license physical. I\'ve been planning this for three years. For my benefit. And your own good."'},
    {who:'doug',cam:()=>P.doug,text:'"I stapled the sale papers. They\'re LEGALLY BINDING. Sorry, Dad. ...I mean, sorry, unrelated glass man."'},
    {who:'ray',text:'"I ran a background check on the condo. It\'s clean. Cleaner than this shop, honestly."'},
    {who:'emily',text:'"I made you a retirement cake! It\'s a muffin. It\'s extremely hot. You have 6 seconds."'},
    {who:'skip',text:'"Congrats, Dad. Does this mean I can stop stealing windshields?"  Everyone: "NO."'},
    {who:'dad',text:'*the longest nose exhale of his life* "...Then who runs Mobile Glass?"'},
    {who:'staff',cam:()=>P.staff,text:'"That\'s the one thing I didn\'t plan, dear. You pick."'}]);
  game.afterDialog=showSuccessorChoice;
}
const SUCCESSORS={
  skip:{name:'CHARLIE',title:'CHARLIE\'S MOBILE GLASS',text:['Day one, Charlie replaces the front desk with his green lawn chair. Day two, the door sign says "BACK IN 2 HOURS (GIRLFRIEND)."','Windshield thefts in town drop 100%, because the thief now owns the shop. Sure-Thing Mutual\'s suspicion bar hits zero. Nobody can explain it.']},
  ray:{name:'RAY',title:'RAY\'S BLU-RAY & GLASS',text:['Ray turns Mobile Glass into a Blu-ray store that also, technically, does windshields. Every install comes with a free copy of "Speed."','He\'s still a cop. He pulls himself over twice a week out of habit, and lets himself go with a warning.']},
  emily:{name:'EMILY',title:'EMILY\'S HOT MUFFIN & GLASS CO.',text:['Emily turns the shop into a bakery. The muffins are so hot they crack windshields on contact, so the glass business is booming.','Eat one in under 6 seconds and your install is free. Nobody has ever won. Nobody.']},
  doug:{name:'DOUG THE STAPLER',title:'DOUG THE STAPLER & ASSOCIATES',text:['Mobile Glass stops doing glass. It is now 100% paperwork, and business has never been better.','Every form is stapled so hard it\'s legally binding. The tornado on the sign has been stapled down too. Just in case.','Everyone says Doug runs the shop exactly like Dad did. Doug does not see it.']}};
function showSuccessorChoice(){
  game.state='over';
  const ov=document.getElementById('overlay'),card=document.getElementById('ocard');
  card.innerHTML=`<h2>THE RETIREMENT CON</h2><p>Bino played the long game, and Dad never saw it coming.</p><p><b>Who takes over Mobile Glass?</b></p><div class="succ">${Object.keys(SUCCESSORS).map(k=>`<button class="${k==='skip'||k==='emily'?'':'alt'}" data-k="${k}">${SUCCESSORS[k].name}</button>`).join('')}</div>`;
  ov.style.display='flex';card.scrollTop=0;
  card.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{SFX.good();gameOver(true,b.dataset.k)});
}
let beachRAF=0;
// Final punchline: Dad retires to the beach, can't sit still, and turns the sand into windshields
function drawBeach(cv){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height;let t0=performance.now();
  cv.onclick=()=>{t0=performance.now()};cv.style.cursor='pointer';
  const sx=W*0.56,sy=H*0.8;
  function dadHead(x,y){g.fillStyle='#efbfa5';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle='#c9c9c9';g.beginPath();g.arc(x,y-3,8,Math.PI,0);g.fill();g.fillStyle='#f4f4f4';g.beginPath();g.ellipse(x,y+7,7,6,0,0,7);g.fill();g.fillStyle='#111';g.fillRect(x-7,y-1,14,3)}
  function dadStand(x,y,lean){g.fillStyle='#3a6fd8';g.fillRect(x-7,y-14,6,14);g.fillRect(x+1,y-14,6,14);g.fillStyle='#222';g.fillRect(x-9,y-34,18,21);dadHead(x+(lean||0),y-42)}
  function dadKneel(x,y){g.fillStyle='#3a6fd8';g.fillRect(x-10,y-8,20,8);g.fillStyle='#222';g.fillRect(x-8,y-28,16,20);dadHead(x+4,y-34)}
  function shield(x,y,w,h,a){g.save();g.globalAlpha=a==null?1:a;g.fillStyle='#a9e1f2';g.strokeStyle='#2a2f36';g.lineWidth=2.5;g.beginPath();g.moveTo(x-w/2+5,y-h);g.lineTo(x+w/2-5,y-h);g.lineTo(x+w/2,y);g.lineTo(x-w/2,y);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x-w/4,y-h+3,3,h-6);g.restore()}
  function cap(text,col){g.font='800 13px Archivo,sans-serif';const w=g.measureText(text).width+18;g.fillStyle='rgba(0,0,0,.65)';rr(g,8,8,w,24,12);g.fill();g.fillStyle=col||'#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(text,17,20.5);g.textBaseline='alphabetic'}
  function say(x,y,text){g.font='800 12px Archivo,sans-serif';const ls=wrap(g,text,150);const w=Math.max(...ls.map(l=>g.measureText(l).width))+16,h=ls.length*15+10;const bx=clamp(x-w/2,4,W-w-4),by=y-h;
    g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=2;rr(g,bx,by,w,h,8);g.fill();g.stroke();g.fillStyle='#111';g.textAlign='center';ls.forEach((l,i)=>g.fillText(l,bx+w/2,by+17+i*15))}
  function torn(x,y,t){for(let i=0;i<6;i++){const r=4+i*3.2,yy=y-i*7,ox=Math.sin(t*9+i)*3;g.strokeStyle='rgba(90,90,100,'+(0.85-i*0.08)+')';g.lineWidth=3;g.beginPath();g.ellipse(x+ox,yy,r,r*0.35,0,0,7);g.stroke()}}
  const frame=now=>{if(!cv.isConnected)return;const t=(now-t0)/1000;g.textAlign='center';
    g.fillStyle='#8fd8f0';g.fillRect(0,0,W,H*0.45);g.fillStyle='#ffd23f';g.beginPath();g.arc(W*0.86,H*0.14,16,0,7);g.fill();
    g.fillStyle='#1f8fb0';g.fillRect(0,H*0.36,W,H*0.16);g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<6;i++){const x=((i*70+t*18)%(W+60))-30;g.fillRect(x,H*0.46+Math.sin(t*2+i)*2,34,3)}
    g.fillStyle='#f3dfa2';g.fillRect(0,H*0.5,W,H*0.5);
    const late=t>=13.5;
    // umbrella (+ new shop sign later)
    g.fillStyle='#8a6a3a';g.fillRect(W*0.22-2,H*0.3,4,H*0.5);g.fillStyle='#ff5a8a';g.beginPath();g.arc(W*0.22,H*0.32,40,Math.PI,0);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(W*0.22,H*0.32);g.arc(W*0.22,H*0.32,40,Math.PI*1.33,Math.PI*1.66);g.fill();
    if(late){g.fillStyle='#fff';g.strokeStyle='#127a84';g.lineWidth=2;rr(g,W*0.22-46,H*0.36,92,24,4);g.fill();g.stroke();g.fillStyle='#127a84';g.font='900 9px Archivo,sans-serif';g.fillText('MOBILE GLASS',W*0.22,H*0.36+10);g.fillText('FLORIDA',W*0.22,H*0.36+20)}
    // Bino sewing (at a little desk once the shop opens)
    const bx=W*0.08,by=H*0.86;g.fillStyle='#6b3b1d';g.beginPath();g.arc(bx,by-22,8,0,7);g.fill();g.fillStyle='#f1c9a5';g.beginPath();g.arc(bx,by-18,7,0,7);g.fill();g.fillStyle='#c0398a';g.fillRect(bx-10,by-11,20,16);
    if(late){g.fillStyle='#7a5230';g.fillRect(bx-4,by-6,34,14);g.fillStyle='#ffd23f';g.font='800 12px Archivo,sans-serif';g.fillText('☎',bx+22,by+4)}
    g.fillStyle='#fff';g.fillRect(bx+6,by-4+Math.sin(t*8)*2,9,7);
    // chair
    const cx=W*0.4,cy=H*0.86;g.strokeStyle='#127a84';g.lineWidth=5;g.beginPath();g.moveTo(cx-34,cy);g.lineTo(cx+26,cy);g.lineTo(cx+46,cy-28);g.stroke();g.beginPath();g.moveTo(cx-28,cy);g.lineTo(cx-28,cy+12);g.moveTo(cx+20,cy);g.lineTo(cx+20,cy+12);g.stroke();
    if(t<6){const tap=t>3?Math.sin(t*14)*3:0;g.fillStyle='#222';g.fillRect(cx-30,cy-12,46,10);g.fillStyle='#3a6fd8';g.fillRect(cx-30+tap,cy-7,20,6);dadHead(cx+28,cy-22);
      cap(t<3?'DAY 1: Completely still.':'DAY 2: Still still. (Foot is tapping.)')}
    else if(t<10){dadStand(sx,sy,2);g.fillStyle='#e8cf8a';g.beginPath();g.ellipse(sx+24,sy+2,18,5,0,0,7);g.fill();cap('DAY 3: Staring at the sand.');
      if(t>7)say(sx+10,sy-56,'Sand is just glass that hasn\'t been installed yet.')}
    else if(t<13.5){const p=(t-10)/3.5;dadKneel(sx,sy);const gl=0.5+0.5*Math.sin(t*10);g.fillStyle='rgba(255,140,40,'+(0.55+0.35*gl)+')';g.beginPath();g.ellipse(sx+30,sy-4,16+p*6,7+p*3,0,0,7);g.fill();
      g.fillStyle='#ffd23f';for(let i=0;i<7;i++){const a=t*6+i,r=10+((t*40+i*13)%26);g.fillRect(sx+30+Math.cos(a)*r,sy-8-Math.abs(Math.sin(a))*r,3,3)}
      if(p>0.6)shield(sx+30,sy-6,34*(p-0.4)*1.6,20*(p-0.4)*1.6,0.9);cap('INSTALLATION MODE: ACTIVATED','#9fe8f0')}
    else{for(let i=0;i<4;i++)shield(W*0.62+i*34,H*0.68,28,18);
      dadStand(sx,sy,0);shield(sx+28,sy-4,30,18);g.strokeStyle='#ddd';g.lineWidth=2;g.beginPath();g.moveTo(sx+8,sy-24);g.lineTo(sx+18,sy-14);g.stroke();
      cap('ONE WEEK LATER');
      const tp=clamp((t-17)/2.5,0,1);
      if(t<17)say(sx+10,sy-54,'No cars. Cutting out the urethane anyway.');
      if(tp>0)torn(W+30-(W+30-(sx+70))*tp,sy-2,t);
      if(t>19.8)say(sx,sy-54,'*nose exhale* Finally. Some business.')}
    beachRAF=requestAnimationFrame(frame)};
  cancelAnimationFrame(beachRAF);beachRAF=requestAnimationFrame(frame);
}
function gameOver(win,heir){
  game.state='over';game.flags.won=win;
  const ov=document.getElementById('overlay'),card=document.getElementById('ocard');
  const stats=`<div class="stats">Cash: <b>$${game.cash.toLocaleString()}</b><br>Windshields "sourced": <b>${game.stolen}</b><br>Installs: <b>${game.installs}</b> (${game.legitInstalls} legit)<br>Times told "this is a place of business": <b>${game.pob}</b><br>Staples by Doug the Stapler: <b>${game.staples}</b><br>Hot Muffin Shoves: <b>${game.muffinWins}</b> of ${game.muffinTries}<br>Busted by Ray: <b>${game.busted}</b><br>Blu-rays given to Ray: <b>${game.bribes||0}</b></div>`;
  const S=SUCCESSORS[heir||'skip'];
  card.innerHTML=win?`<h2>${S.title}</h2>${S.text.map(p=>`<p>${p}</p>`).join('')}<h2 style="font-size:24px;margin-top:16px">MEANWHILE, IN FLORIDA</h2><canvas id="beach" width="360" height="220" style="width:100%;max-width:360px;border-radius:12px;border:3px solid #122"></canvas><p style="font-size:13px;opacity:.7">Tap the picture to replay.</p><p>Dad retired to the beach. For two whole days, he sat completely still.</p><p>On day three he stared at the sand for a long time. Sand. Heat. A lot of heat. <b>"Sand is just glass that hasn't been installed yet."</b></p><p>By the end of the week he had melted half of Florida into windshields. There are no cars on the beach. He's cutting out the urethane anyway.</p><p>Bino opened MOBILE GLASS: FLORIDA. She answers the phone. She would rather be sewing.</p><p>Then a tiny tornado touches down next to his lounge chair. Dad breathes out through his nose. <b>"Finally. Some business."</b></p><p><i>Mobile Glass. All Weather Service, Including Tornado's. Even in Florida.</i></p>${stats}<button id="again">PLAY AGAIN</button>`
    :`<h2>AUDITED</h2><p>Sure-Thing Mutual noticed that the same 14 windshields have been "replaced" 60 times.</p><p>Their spreadsheet is very proud of itself.</p>${stats}<button id="again">TRY AGAIN</button>`;
  ov.style.display='flex';card.scrollTop=0;(win?SFX.good:SFX.bad)();if(win)drawBeach(document.getElementById('beach'));
  try{const best=+localStorage.getItem('gtmg_best')||0;if(game.cash>best)localStorage.setItem('gtmg_best',game.cash)}catch(e){}
  document.getElementById('again').onclick=()=>location.reload();
}
function togglePause(){
  if(game.state==='play'){game.state='paused';const ov=document.getElementById('overlay');document.getElementById('ocard').innerHTML=`<h2>PAUSED</h2><p>Dad is taking a long, slow breath through his nose.</p><button id="resume">RESUME</button><button class="alt" id="mute2">${Audio_.muted?'UNMUTE':'MUTE'}</button><button class="alt" id="radio2">📻 ${RADIO[Music.st].name}</button>`;ov.style.display='flex';
    document.getElementById('resume').onclick=togglePause;document.getElementById('mute2').onclick=()=>{toggleMute();document.getElementById('mute2').textContent=Audio_.muted?'UNMUTE':'MUTE'};document.getElementById('radio2').onclick=()=>{nextStation();document.getElementById('radio2').textContent='📻 '+RADIO[Music.st].name}}
  else if(game.state==='paused'){game.state='play';document.getElementById('overlay').style.display='none'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(game.state==='play')togglePause();if(Audio_.ac)Audio_.ac.suspend()}else if(Audio_.ac&&!Audio_.muted)Audio_.ac.resume()});
