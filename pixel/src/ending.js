// ===== THE ENDING: Florida. A full in-engine cutscene in the game's own top-down style =====
// Dad retires, can't sit still, realizes sand is just glass that hasn't been installed yet,
// builds a kiln with his bare hands and glasses the whole beach. Bino does not care. Mai tai.
let END=null;
const EB={w:700,h:640,shore:205};
const ESP={dadChair:{x:322,y:420},binoChair:{x:398,y:420},umb:{x:492,y:344},cab:{x:446,y:416},kiln:{x:205,y:400},rack:{x:110,y:510},
  tower:{x:130,y:262},castle:{x:262,y:262},sign:{x:300,y:318},tiki:{x:575,y:500},shoreSpot:{x:470,y:228}};
function ePerson(o){return Object.assign({x:0,y:0,a:-Math.PI/2,walk:0,r:9,kind:'walker',skin:'#e0ac83',hair:'#333',shirt:'#888'},o)}
function startFlorida(heir){
  const ov=document.getElementById('overlay');ov.style.display='none';
  game.state='ending';game.dialog=[];game.banner=null;game.toasts=[];bubbles.length=0;game.imode=0;game.onBreak=false;
  Music.want='beach';Music.bar=1;
  const sp=[];for(let i=0;i<340;i++)sp.push([rnd(-150,EB.w+150),rnd(EB.shore,EB.h+200),rnd(0.6,1.8),R()<0.5]);
  END={heir,t:0,i:-1,st:0,dlg:null,bub:[],parts:[],cap:null,sunset:0,fade:1,
    cam:{x:EB.w/2,y:EB.h/2,z:0},camT:{x:EB.w/2,y:EB.h/2+10,zm:1},speck:sp,
    dad:ePerson({id:'dad',x:ESP.dadChair.x,y:ESP.dadChair.y}),
    bino:ePerson({x:ESP.binoChair.x,y:ESP.binoChair.y,skin:'#f1c9a5',hair:'#6b3b1d',shirt:'#e0559a',glasses:true}),
    cabana:ePerson({x:ESP.cab.x,y:ESP.cab.y,a:Math.PI,skin:'#c68642',hair:'#2b1d12',shirt:'#ffd23f'}),
    kiln:0,fire:0,ws:0,fly:[],goggles:0,tower:0,castle:0,sign:0,dolNear:0,torn:null,binoHide:false,dadSand:0,maitai:1,
    steps:floridaScript()};
  let b=document.getElementById('skipEnd');if(!b){b=document.createElement('button');b.id='skipEnd';b.textContent='SKIP ▶▶';
    b.style.cssText='position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:6;border:0;border-radius:12px;background:rgba(0,0,0,.45);color:#fff;font:800 15px Archivo,sans-serif;padding:10px 14px';
    document.body.appendChild(b)}
  b.style.display='block';b.onclick=()=>{if(END)finishEnding()};
  eNext();
}
// ---- little helpers ----
function eWalk(a,x,y,spd,dt){const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(d<2){a.walk=0;return true}const s=Math.min(d,spd*dt);a.x+=dx/d*s;a.y+=dy/d*s;a.a=Math.atan2(dy,dx);a.walk+=dt*14;return false}
function eSay(who,text,dur){END.bub=END.bub.filter(b=>b.who!==who);END.bub.push({who,text,t:0,dur:dur||Math.max(3,2.4+text.length*0.09)})}
function eCap(text,sub,dur){END.cap={text,sub,t:0,dur:dur||3.2}}
function eCam(o,zm){END.camT={x:o.x,y:o.y,zm:zm||1}}
function ePuff(x,y,n,col,k){for(let i=0;i<n;i++)END.parts.push({x:x+rnd(-8,8),y:y+rnd(-6,6),vx:rnd(-30,30),vy:rnd(-40,-5),t:0,life:rnd(0.6,1.4),col:col||'rgba(225,200,150,',s:rnd(3,7),k:k||'puff'})}
function eNext(){END.i++;END.st=0;const s=END.steps[END.i];if(!s){finishEnding();return}if(s.start)s.start();if(s.say){END.dlg=s.say.map(l=>({who:l[0],text:l[1]}));game.dlgT=0;SFX.tick()}}
function floridaScript(){
  const D=()=>END.dad,B=()=>END.bino;
  return [
  {dur:4,start(){eCam({x:EB.w/2,y:EB.h/2+20},0.95);eCap('FLORIDA','Day 1 of the rest of his life.',3.6)}},
  {start(){eCam({x:360,y:420},2.4)},say:[['staff','"Isn\'t this NICE, dear? No windshields. No tornadoes. No Charlie."'],['dad','*nose exhale* "...Yes, dear."']]},
  {dur:2.6,start(){eCap('DAY 2','Dad has been sitting still for 26 hours.',2.4);eCam({x:330,y:420},2)},tick(dt,k){D().x=ESP.dadChair.x+Math.sin(END.t*30)*0.9*k}},
  {dur:10.5,start(){eCam({x:240,y:330},1.05);eSay(D(),'I raked the beach.')},tick(dt){const d=D();const w=[[300,330],[262,292],[160,300],[300,420],[ESP.dadChair.x,ESP.dadChair.y]];d.wp=d.wp||0;
      if(d.wp<w.length&&eWalk(d,w[d.wp][0],w[d.wp][1],70,dt)){d.wp++;if(d.wp===2)eSay(d,'I counted the waves. 4,112.');if(d.wp===3){eSay(d,'I re-caulked the lifeguard tower. With toothpaste.');ePuff(150,290,6)}}
      if(Math.random()<dt*6)ePuff(d.x,d.y+10,1)},end(){D().a=-Math.PI/2}},
  {dur:3,start(){const d=D();d.wp=0;d.x=ESP.dadChair.x;d.y=ESP.dadChair.y;d.a=-Math.PI/2;eCap('DAY 3','Foot tapping intensifies.',2.6);eCam({x:322,y:420},2.7);eSay(d,'*aggressive nose breathing*')},tick(dt){D().x=ESP.dadChair.x+Math.sin(END.t*45)*1.4}},
  {start(){const d=D();d.x=ESP.dadChair.x-34;d.y=ESP.dadChair.y+58;d.a=Math.PI/2;END.dadSand=1;ePuff(d.x,d.y+14,8)},say:[['dad','"Nothing to install. Nothing to fix. Nothing to..." *looks down*'],['dad','"...Sand."'],['dad','"Silica. Heat. Patience." *inhales deeply through nose*'],['dad','"Sand is just glass that hasn\'t been installed yet."']]},
  {dur:3,start(){game.imode=3;SFX.breath(true);setTimeout(()=>SFX.breath(false),1300);eCam({x:D().x,y:D().y},3)}},
  {dur:7.5,start(){game.imode=0;eCap('HE BUILT A KILN.','With his bare hands.',3.4);eCam({x:ESP.kiln.x+40,y:ESP.kiln.y+10},1.5)},tick(dt,k){const d=D();
      if(eWalk(d,ESP.kiln.x+30,ESP.kiln.y+34,90,dt)){d.a=-2.3;d.walk+=dt*22;END.kiln=Math.min(1,END.kiln+dt/4.6);if(Math.random()<dt*9)ePuff(ESP.kiln.x+rnd(-24,24),ESP.kiln.y+rnd(-20,20),2);if(Math.random()<dt*3)SFX.creak()}
      if(END.kiln>=1&&!END.fire){END.fire=0.01;SFX.thud();ePuff(ESP.kiln.x,ESP.kiln.y,12,'rgba(255,150,60,','spark')}}},
  {dur:1.8,start(){eCam({x:ESP.binoChair.x+28,y:ESP.binoChair.y},2.5)}},
  {start(){},say:[['cabana','"Ma\'am, your husband just built a kiln. With his hands. Out of the beach."'],['staff','"Mm-hm." *sip*'],['staff','"Fan faster, sweetie. And another mai tai. Wake me when it\'s dinner."']]},
  {dur:9,start(){END.maitai=2;eCap('WEEK 1','212 windshields. Zero cars.',3.6);eCam({x:200,y:470},1.25)},tick(dt,k){END.flyT=(END.flyT||0)-dt;const d=D();eWalk(d,ESP.kiln.x+46,ESP.kiln.y+52,90,dt);
      if(END.flyT<=0&&END.ws<16){END.flyT=0.5;END.fly.push({x:ESP.kiln.x,y:ESP.kiln.y+10,i:END.ws++,t:0});SFX.glass&&Math.random()<0.5&&SFX.pickup()}
      if(k>0.5&&!END.urethane){END.urethane=1;eSay(d,'No cars. Cutting out the urethane anyway.')}}},
  {dur:2.4,start(){eCam({x:480,y:150},1.15);END.dolNear=0}},
  {dur:5,start(){eCap('THE DOLPHINS','were all nearsighted. Who knew?',3.2)},tick(dt,k){const d=D();END.dolNear=Math.min(1,END.dolNear+dt/2);eWalk(d,ESP.shoreSpot.x,ESP.shoreSpot.y+14,100,dt);eCam({x:(d.x+480)/2,y:(d.y+150)/2},1.35);
      if(k>0.75&&!END.goggles){END.goggles=1;SFX.good();for(let i=0;i<3;i++){const p=dolPos(i);ePuff(p.x,p.y,5,'rgba(190,240,255,','spark')}}}},
  {start(){eCam({x:470,y:185},2.3)},say:[['dolphin','"EEE-EE! *squints* ...EEEEEEE!"'],['note','Translation: "I can see the fish\'s FACES. Thank you, glass man."'],['dad','"Prescription. Polarized. No discount."']]},
  {dur:2.6,start(){END.tower=1;SFX.pickup();ePuff(ESP.tower.x,ESP.tower.y-20,8,'rgba(190,240,255,','spark');eCam(ESP.tower,1.9);eCap('THE LIFEGUARD TOWER','now has a windshield.',2.4)}},
  {dur:2.6,start(){END.castle=1;SFX.pickup();ePuff(ESP.castle.x,ESP.castle.y,8,'rgba(190,240,255,','spark');eCam(ESP.castle,2.1);eCap('THE SANDCASTLES','are now double-paned.',2.4)}},
  {dur:3,start(){END.sign=1;SFX.cash();ePuff(ESP.sign.x,ESP.sign.y+10,10);eCam({x:ESP.sign.x,y:ESP.sign.y+20},1.7);eCap('MOBILE GLASS: FLORIDA','Now open. No cars yet.',2.8)}},
  {start(){eCam({x:ESP.binoChair.x+28,y:ESP.binoChair.y},2.5)},say:[['staff','*sip* "Look at him, dear. He\'s happy."'],['staff','"...I\'m happy. Fern guy, you can stop. No. Keep going."']]},
  {dur:4,start(){eCam({x:350,y:420},1.3)},tick(dt){END.sunset=Math.min(1,END.sunset+dt/3);const d=D();if(eWalk(d,ESP.dadChair.x,ESP.dadChair.y,90,dt))d.a=-Math.PI/2}},
  {dur:4,start(){END.torn={x:246,y:505,drop:0};noise(now(),3.2,0.35,280,'lowpass',Audio_.sfx);SFX.alarm();eCam({x:290,y:440},2.1)},tick(dt,k){END.torn.drop=Math.min(1,k*1.6);if(k>0.45&&!END.binoHide){END.binoHide=true;eSay(B(),'AHHH!',2.4)}if(Math.random()<dt*14)ePuff(END.torn.x+rnd(-20,20),END.torn.y+rnd(-8,8),1)}},
  {start(){D().a=Math.PI*0.75},say:[['dad','*looks at the tiny tornado* *long, slow nose exhale*'],['dad','"Finally. Some business."']]},
  {dur:5,start(){eCam({x:EB.w/2,y:EB.h/2},0.9);eCap('THE END','Mobile Glass. All Weather Service, Including Tornado\'s. Even in Florida.',5)}},
  ];
}
function dolPos(i){const t=END.t,n=END.dolNear;const bx=400+i*85+Math.sin(t*0.55+i*1.7)*(40-25*n),by=lerp(80+i*22,165+i*8,n)+Math.cos(t*0.8+i*2)*(26-16*n);return{x:bx,y:by}}
function updateEnding(dt){
  const E=END;if(!E)return;E.t+=dt;game.t+=dt;E.fade=Math.max(0,E.fade-dt*1.2);
  if(input.keys&&input.keys.Escape){input.keys.Escape=false;return finishEnding()}
  if(E.dlg){game.dlgT=(game.dlgT||0);if(input.taps>0){input.taps=0;const d=E.dlg[0];if(d&&game.dlgT*70<d.text.length)game.dlgT=99;else{E.dlg.shift();game.dlgT=0;SFX.tick();if(!E.dlg.length){E.dlg=null;eNext();return}}}}
  else{input.taps=0;const s=E.steps[E.i];E.st+=dt;if(s&&s.tick)s.tick(dt,Math.min(1,E.st/s.dur));if(s&&E.st>=s.dur){if(s.end)s.end();eNext();if(!END)return}}
  for(const b of E.bub)b.t+=dt;E.bub=E.bub.filter(b=>b.t<b.dur);
  if(E.cap){E.cap.t+=dt;if(E.cap.t>E.cap.dur)E.cap=null}
  for(const p of E.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.k==='spark'?60:-10)*dt}E.parts=E.parts.filter(p=>p.t<p.life);
  if(E.fire){E.fire=Math.min(1,E.fire+dt);if(Math.random()<dt*5)E.parts.push({x:ESP.kiln.x+rnd(-4,4),y:ESP.kiln.y-26,vx:rnd(-8,8),vy:rnd(-30,-18),t:0,life:2.2,col:'rgba(90,90,90,',s:rnd(5,9),k:'smoke'})}
  for(const f of E.fly){f.t+=dt}
  // fern fanning + idle sips
  E.sipT=(E.sipT||6)-dt;if(E.sipT<=0&&!E.dlg&&!E.binoHide){E.sipT=rnd(7,11);eSay(E.bino,pick(['*sip*','*slurp*','Mmm.','Fan, please.']),2.2)}
  // camera
  const zW=Math.min(VW/(EB.w*0.98),VH/(EB.h*0.95));const zt=zW*E.camT.zm;E.cam.z=E.cam.z?lerp(E.cam.z,zt,Math.min(1,dt*2.2)):zt;
  E.cam.x=lerp(E.cam.x,E.camT.x,Math.min(1,dt*2.4));E.cam.y=lerp(E.cam.y,E.camT.y,Math.min(1,dt*2.4));
}
function finishEnding(){
  const heir=END?END.heir:'skip';END=null;game.imode=0;const b=document.getElementById('skipEnd');if(b)b.style.display='none';
  gameOver(true,heir);
}
// ---------- drawing ----------
function drawEnding(g){
  const E=END;g.setTransform(DPR,0,0,DPR,0,0);const t=E.t,Z=E.cam.z||1;
  g.fillStyle='#2a7fb0';g.fillRect(0,0,VW,VH);
  g=pxBegin(g,pxScale());g.save();const cy=E.dlg?VH*0.27:VH*0.5;g.translate(VW/2,cy);g.scale(Z,Z);g.translate(-E.cam.x,-E.cam.y);
  // ocean
  const og=g.createLinearGradient(0,-400,0,EB.shore);og.addColorStop(0,'#0f5d8c');og.addColorStop(1,'#33bfd0');g.fillStyle=og;g.fillRect(-900,-900,EB.w+1800,EB.shore+905);
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;for(let r=0;r<12;r++){const y=-320+r*42;for(let k=-6;k<16;k++){const x=k*80+((t*14+r*37)%80);g.beginPath();g.arc(x,y,16,Math.PI*1.15,Math.PI*1.85);g.stroke()}}
  // dolphins
  for(let i=0;i<3;i++)drawDolphin(g,i);
  // sand
  const sh=x=>EB.shore+Math.sin(x*0.025+t*1.3)*6+Math.sin(x*0.06-t*0.7)*2;
  g.fillStyle='#e6c98d';g.beginPath();g.moveTo(-900,sh(-900));for(let x=-900;x<=EB.w+900;x+=20)g.lineTo(x,sh(x));g.lineTo(EB.w+900,EB.h+900);g.lineTo(-900,EB.h+900);g.fill();
  g.fillStyle='#f2dba3';g.beginPath();g.moveTo(-900,sh(-900)+22);for(let x=-900;x<=EB.w+900;x+=20)g.lineTo(x,sh(x)+22+Math.sin(x*0.02)*4);g.lineTo(EB.w+900,EB.h+900);g.lineTo(-900,EB.h+900);g.fill();
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.beginPath();for(let x=-900;x<=EB.w+900;x+=20){const y=sh(x)-2;x===-900?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();
  for(const s of E.speck){g.fillStyle=s[3]?'rgba(160,120,70,.25)':'rgba(255,255,255,.35)';g.fillRect(s[0],s[1]+20,s[2],s[2])}
  // set pieces (back to front)
  for(const p of [[40,300],[655,330],[620,585],[60,590]])drawPalm(g,p[0],p[1],t);
  drawTower(g,ESP.tower.x,ESP.tower.y,E.tower);drawCastle(g,ESP.castle.x,ESP.castle.y,E.castle,t);
  if(E.sign)drawFlSign(g,ESP.sign.x,ESP.sign.y);
  drawKiln(g,ESP.kiln.x,ESP.kiln.y,E.kiln,E.fire,t);drawRack(g,E);drawTiki(g,ESP.tiki.x,ESP.tiki.y);
  drawChair(g,ESP.dadChair.x,ESP.dadChair.y);drawChair(g,ESP.binoChair.x,ESP.binoChair.y);
  if(E.dadSand){g.fillStyle='#d9b878';g.beginPath();g.ellipse(ESP.dadChair.x-26,ESP.dadChair.y+52,14,6,0,0,7);g.fill()}
  // people
  const S=2.2,ppl=[E.dad,E.cabana];if(!E.binoHide)ppl.push(E.bino);ppl.sort((a,b)=>a.y-b.y);
  for(const p of ppl){g.save();g.translate(p.x,p.y);g.scale(S,S);drawPerson(g,Object.assign({},p,{x:0,y:0}));g.restore()}
  if(E.binoHide){g.save();g.translate(ESP.binoChair.x,ESP.binoChair.y+52);g.scale(S*0.8,S*0.8);drawPerson(g,Object.assign({},E.bino,{x:0,y:0,a:Math.PI/2}));g.restore();g.globalAlpha=0.75;drawChair(g,ESP.binoChair.x,ESP.binoChair.y);g.globalAlpha=1}
  // mai tai in Bino's hand
  if(!E.binoHide){const mx=E.bino.x+20,my=E.bino.y+10;g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(mx,my,5,0,7);g.fill();g.fillStyle='#ff8a2a';g.beginPath();g.arc(mx,my,3.8,0,7);g.fill();g.fillStyle='#ff5a8a';g.beginPath();g.moveTo(mx,my);g.arc(mx,my,6,-1.2,0.2);g.fill()}
  // the fern
  {const c=E.cabana,a=Math.PI*0.78+Math.sin(t*5)*0.32;g.save();g.translate(c.x-10,c.y-8);g.rotate(a);g.strokeStyle='#2c6e2f';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,62);g.stroke();
    g.fillStyle='#3f9a43';for(let i=0;i<11;i++){const y=10+i*5,l=14-Math.abs(i-5)*1.6;g.beginPath();g.ellipse(-l/2-1,y,l/2+2,2.6,-0.5,0,7);g.ellipse(l/2+1,y,l/2+2,2.6,0.5,0,7);g.fill()}g.restore()}
  drawUmbrella(g,ESP.umb.x,ESP.umb.y,48,t);
  // flying windshields
  for(const f of E.fly){const k=Math.min(1,f.t/0.8);const p=rackSlot(f.i);const x=lerp(ESP.kiln.x,p.x,k),y=lerp(ESP.kiln.y,p.y,k)-Math.sin(k*Math.PI)*60;if(k<1)drawWS(g,x,y,1,k*6)}
  // tiny tornado
  if(E.torn){g.save();g.translate(E.torn.x,E.torn.y);g.scale(0.3,0.3);drawTornado(g,{x:0,y:0,drop:E.torn.drop});g.restore()}
  // particles
  for(const p of E.parts){const a=1-p.t/p.life;g.fillStyle=p.col+(p.k==='smoke'?0.35*a:0.8*a)+')';g.beginPath();g.arc(p.x,p.y,p.s*(p.k==='smoke'?1+p.t:1),0,7);g.fill()}
  g.restore();g=pxEnd(g);
  // sunset grade
  if(E.sunset>0){g.fillStyle=`rgba(255,110,60,${0.16*E.sunset})`;g.fillRect(0,0,VW,VH)}
  // Installation Mode
  if(game.imode>0){const k=Math.min(1,(E.st||0)*2);g.fillStyle=`rgba(6,40,46,${0.55*k})`;g.fillRect(0,0,VW,VH);g.textAlign='center';g.fillStyle='#9fe8f0';let fz=56;g.font=`400 ${fz}px "Archivo Black",Archivo,sans-serif`;fz=Math.min(56,fz*(VW-30)/g.measureText('INSTALLATION MODE').width);g.font=`400 ${fz}px "Archivo Black",Archivo,sans-serif`;g.globalAlpha=k;g.fillText('INSTALLATION MODE',VW/2,VH*0.2);
    g.font=`700 ${FS(17)}px Archivo,sans-serif`;g.fillStyle='#cfeff3';g.fillText(Math.sin(t*2.2)>0?'*inhales deeply through nose*':'*exhales slowly through nose*',VW/2,VH*0.2+34);g.globalAlpha=1}
  // speech bubbles
  for(const b of E.bub){const o=b.who;const X=(o.x-E.cam.x)*Z+VW/2,Y=(o.y-E.cam.y)*Z+cy-26*Z;drawBubble(g,X,Y,b.text,Math.min(1,(b.dur-b.t)*3,b.t*8))}
  // caption
  if(E.cap){const c=E.cap,a=Math.min(1,c.t*3,(c.dur-c.t)*2);g.globalAlpha=a;const big=FS(c.text==='THE END'?44:28);g.font=`400 ${big}px "Archivo Black",Archivo,sans-serif`;
    const sf=FS(16);const subL=c.sub?(()=>{g.font=`700 ${sf}px Archivo,sans-serif`;return wrap(g,c.sub,Math.min(VW-60,520))})():[];let bigF=big;g.font=`400 ${bigF}px "Archivo Black",Archivo,sans-serif`;const tw=g.measureText(c.text).width;if(tw>VW-70){bigF=big*(VW-70)/tw;g.font=`400 ${bigF}px "Archivo Black",Archivo,sans-serif`}
    const w=Math.min(VW-24,Math.max(g.measureText(c.text).width+40,300)),h=big+22+subL.length*sf*1.3+(subL.length?8:0);const y0=SAFE.t+64;
    g.fillStyle='rgba(8,28,32,.78)';rr(g,VW/2-w/2,y0,w,h,16);g.fill();g.textAlign='center';g.fillStyle=c.text==='THE END'?'#ffd23f':'#9fe8f0';g.fillText(c.text,VW/2,y0+big+6);
    g.fillStyle='#fff';g.font=`700 ${sf}px Archivo,sans-serif`;subL.forEach((l,i)=>g.fillText(l,VW/2,y0+big+14+sf*1.1+i*sf*1.3));g.globalAlpha=1}
  if(E.fade>0){g.fillStyle=`rgba(0,0,0,${E.fade})`;g.fillRect(0,0,VW,VH)}
  if(E.dlg){game.dialog=E.dlg;drawDialog(g);game.dialog=[]}
}
function rackSlot(i){return{x:ESP.rack.x+(i%8)*27,y:ESP.rack.y+Math.floor(i/8)*30}}
function drawWS(g,x,y,s,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(s,s);g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(2,10,12,3,0,0,7);g.fill();
  g.fillStyle='#a9e1f2';g.strokeStyle='#2a2f36';g.lineWidth=2;g.beginPath();g.moveTo(-9,-8);g.lineTo(9,-8);g.lineTo(12,8);g.lineTo(-12,8);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.75)';g.fillRect(-5,-6,2.5,12);g.restore()}
function drawRack(g,E){const n=Math.min(E.ws,E.fly.filter(f=>f.t>=0.8).length);if(!n&&!E.ws)return;g.fillStyle='#8a6a3a';g.fillRect(ESP.rack.x-16,ESP.rack.y+10,8*27+12,4);g.fillRect(ESP.rack.x-16,ESP.rack.y+40,8*27+12,4);
  for(let i=0;i<n;i++){const p=rackSlot(i);drawWS(g,p.x,p.y,1,0)}
  if(n>=16){g.fillStyle='#fff';g.strokeStyle='#127a84';g.lineWidth=2;rr(g,ESP.rack.x+60,ESP.rack.y+56,92,20,5);g.fill();g.stroke();g.fillStyle='#127a84';g.font='900 10px Archivo,sans-serif';g.textAlign='center';g.fillText('+196 IN BACK',ESP.rack.x+106,ESP.rack.y+70)}}
function drawChair(g,x,y){g.fillStyle='rgba(0,0,0,.18)';rr(g,x-15,y-34,38,84,7);g.fill();g.fillStyle='#127a84';rr(g,x-19,y-42,38,84,7);g.fill();g.fillStyle='#eaf6f6';for(let i=0;i<11;i++)g.fillRect(x-15,y-37+i*7.2,30,4.2);g.fillStyle='#0d5d65';rr(g,x-19,y-42,38,17,7);g.fill()}
function drawUmbrella(g,x,y,r,t){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.arc(x+12,y+14,r,0,7);g.fill();for(let i=0;i<8;i++){g.fillStyle=i%2?'#fff':'#ff5a8a';g.beginPath();g.moveTo(x,y);g.arc(x,y,r,i*Math.PI/4+t*0.05,(i+1)*Math.PI/4+t*0.05);g.fill()}g.fillStyle='#8a6a3a';g.beginPath();g.arc(x,y,4,0,7);g.fill()}
function drawPalm(g,x,y,t){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x+16,y+16,40,26,0.3,0,7);g.fill();g.save();g.translate(x,y);g.rotate(Math.sin(t*0.9+x)*0.05);
  for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4+0.2);g.fillStyle=i%2?'#2e8b3e':'#3aa34a';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(22,-14,48,-2);g.quadraticCurveTo(22,8,0,0);g.fill();g.strokeStyle='#1f6a2c';g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(22,-3,46,-2);g.stroke();g.restore()}
  g.fillStyle='#7a5530';g.beginPath();g.arc(0,0,7,0,7);g.fill();g.fillStyle='#5a3a1a';g.beginPath();g.arc(-3,2,3,0,7);g.arc(3,-2,3,0,7);g.fill();g.restore()}
function drawTower(g,x,y,glass){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-22,y-18,52,52);g.fillStyle='#f0e6d0';g.fillRect(x-28,y-26,52,52);g.fillStyle='#d62828';g.fillRect(x-28,y-26,52,10);g.fillStyle='#fff';g.fillRect(x-6,y-24,8,6);
  g.fillStyle='#d62828';g.fillRect(x-4,y+2,4,14);g.fillRect(x-9,y+7,14,4);
  if(glass){g.fillStyle='#a9e1f2';g.strokeStyle='#2a2f36';g.lineWidth=2;g.fillRect(x-24,y-34,44,8);g.strokeRect(x-24,y-34,44,8);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x-14,y-33,3,6)}}
function drawCastle(g,x,y,glass,t){g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x-18,y-14,40,34);g.fillStyle='#d4b170';g.fillRect(x-20,y-18,40,34);g.fillStyle='#c39e5c';for(const [dx,dy] of [[-20,-18],[20,-18],[-20,16],[20,16]]){g.beginPath();g.arc(x+dx,y+dy,8,0,7);g.fill()}
  g.fillStyle='#b48f50';g.fillRect(x-8,y-6,16,12);
  if(glass){g.fillStyle='#a9e1f2';for(const [dx,dy] of [[-12,-10],[8,-10],[-12,6],[8,6]]){g.fillRect(x+dx,y+dy,6,6)}g.fillStyle=`rgba(255,255,255,${0.5+0.5*Math.sin(t*4)})`;g.fillRect(x+9,y-9,2,2)}}
function drawFlSign(g,x,y){g.fillStyle='#8a6a3a';g.fillRect(x-2,y+10,4,22);g.fillStyle='rgba(0,0,0,.2)';rr(g,x-52,y-6,108,40,6);g.fill();g.fillStyle='#fff';g.strokeStyle='#127a84';g.lineWidth=3;rr(g,x-56,y-12,112,40,6);g.fill();g.stroke();
  g.fillStyle='#127a84';g.textAlign='center';g.font='900 14px Archivo,sans-serif';g.fillText('MOBILE GLASS',x,y+4);g.font='800 8px Archivo,sans-serif';g.fillText('FLORIDA · INCLUDING TORNADO\'S',x,y+17)}
function drawTiki(g,x,y){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-48,y-14,110,56);g.fillStyle='#8a5a2a';g.fillRect(x-56,y+4,112,26);g.fillStyle='#d9b36a';g.beginPath();g.moveTo(x-64,y+8);g.lineTo(x,y-34);g.lineTo(x+64,y+8);g.closePath();g.fill();
  g.strokeStyle='#b8924a';g.lineWidth=1.5;for(let i=-60;i<=60;i+=8){g.beginPath();g.moveTo(x+i,y+8);g.lineTo(x+i*0.3,y-28);g.stroke()}
  g.fillStyle='#fff';rr(g,x-34,y+12,68,14,4);g.fill();g.fillStyle='#e0559a';g.font='900 10px Archivo,sans-serif';g.textAlign='center';g.fillText('MAI TAIS',x,y+23)}
function drawKiln(g,x,y,k,fire,t){if(k<=0)return;const N=16,show=Math.floor(k*N*1.5);g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x+6,y+8,32,26,0,0,7);g.fill();
  if(k>0.66){g.fillStyle='#c98a52';g.beginPath();g.arc(x,y,26,0,7);g.fill();g.strokeStyle='#9a6234';g.lineWidth=1.5;for(let r=8;r<26;r+=6){g.beginPath();g.arc(x,y,r,0,7);g.stroke()}}
  for(let i=0;i<Math.min(N,show);i++){const a=i/N*Math.PI*2;g.save();g.translate(x+Math.cos(a)*26,y+Math.sin(a)*26);g.rotate(a);g.fillStyle=i%2?'#b8743e':'#c98a52';g.fillRect(-5,-7,10,14);g.strokeStyle='#7a4a24';g.lineWidth=1;g.strokeRect(-5,-7,10,14);g.restore()}
  if(fire){const fl=0.6+0.4*Math.sin(t*17)*Math.sin(t*7);const gr=g.createRadialGradient(x,y+22,2,x,y+22,34);gr.addColorStop(0,`rgba(255,220,120,${0.95*fire})`);gr.addColorStop(0.5,`rgba(255,120,40,${0.6*fire*fl})`);gr.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y+22,34,0,7);g.fill();
    g.fillStyle='#2a1a10';g.beginPath();g.arc(x,y+24,9,Math.PI,0);g.fill();g.fillStyle=`rgba(255,${150+60*fl|0},40,${fire})`;g.beginPath();g.arc(x,y+24,6,Math.PI,0);g.fill()}
  g.fillStyle='#7a4a24';g.beginPath();g.arc(x,y-26,5,0,7);g.fill()}
function drawDolphin(g,i){const E=END,p=dolPos(i),q=dolPos(i);const t=E.t;const a=Math.atan2(Math.cos(t*0.55+i*1.7)*0.55*(40-25*E.dolNear),-Math.sin(t*0.8+i*2)*0.8*(26-16*E.dolNear))+Math.PI/2;
  const up=0.45+0.55*Math.max(0,Math.sin(t*1.4+i*2.1));const vis=E.dolNear>0?Math.max(up,E.dolNear*0.95):up;
  g.save();g.translate(p.x,p.y);g.rotate(a);g.scale(1.5,1.5);g.globalAlpha=vis;g.fillStyle='rgba(0,40,70,.25)';g.beginPath();g.ellipse(4,6,24,9,0,0,7);g.fill();
  g.fillStyle='#7d8fa0';g.beginPath();g.ellipse(0,0,22,8,0,0,7);g.fill();g.beginPath();g.ellipse(24,0,6,2.5,0,0,7);g.fill();// rostrum
  g.beginPath();g.moveTo(-20,0);g.lineTo(-30,-8);g.lineTo(-27,0);g.lineTo(-30,8);g.closePath();g.fill();// flukes
  g.fillStyle='#5e6f80';g.beginPath();g.moveTo(-2,0);g.lineTo(-10,-2);g.lineTo(-10,2);g.closePath();g.fill();g.beginPath();g.ellipse(0,0,10,2,0,0,7);g.fill();// dorsal
  g.fillStyle='#fff';g.beginPath();g.arc(15,-4,1.6,0,7);g.arc(15,4,1.6,0,7);g.fill();
  if(E.goggles){g.strokeStyle='#111';g.lineWidth=1.6;g.fillStyle='rgba(169,225,242,.9)';g.beginPath();g.arc(15,-4.5,3.6,0,7);g.fill();g.stroke();g.beginPath();g.arc(15,4.5,3.6,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(15,-1);g.lineTo(15,1);g.moveTo(12,-7);g.lineTo(8,-8);g.moveTo(12,7);g.lineTo(8,8);g.stroke()}
  g.restore()}
