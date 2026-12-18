// ===== Rendering =====
function drawCar(g,c){
  g.save();g.translate(c.x,c.y);g.rotate(c.a);
  const L=c.L,W=c.W,h=L/2,w=W/2;
  g.fillStyle='rgba(0,0,0,.3)';rr(g,-h+3,-w+4,L,W,6);g.fill();
  // wheels
  g.fillStyle='#111';for(const sx of [-0.3,0.3])for(const sy of [-1,1])g.fillRect(sx*L-5,sy*w-(sy>0?3:1),10,4);
  const col=c.col;
  g.fillStyle=col;rr(g,-h,-w,L,W,c.type==='cart'?4:7);g.fill();
  g.strokeStyle=shade(col,-0.35);g.lineWidth=1.5;g.stroke();
  if(c.type==='cop'){
    g.fillStyle='#14161a';rr(g,-h,-w,L*0.3,W,6);g.fill();rr(g,h-L*0.28,-w,L*0.28,W,6);g.fill();
    g.fillStyle='#f4f4f4';rr(g,-L*0.28,-w+3,L*0.42,W-6,4);g.fill();
    const fl=!c.patrol&&Math.sin(game.t*16)>0;g.fillStyle=fl?'#ff2a2a':'#5a1010';g.fillRect(-4,-w+3,6,(W-6)/2);g.fillStyle=fl?'#1a2a6a':'#2a6aff';g.fillRect(-4,0,6,(W-6)/2);
    if(c.patrol){}else if(fl){g.fillStyle='rgba(255,40,40,.18)';g.beginPath();g.arc(0,-6,30,0,7);g.fill()}else{g.fillStyle='rgba(40,100,255,.18)';g.beginPath();g.arc(0,6,30,0,7);g.fill()}
    g.fillStyle='#5d9fc0';g.fillRect(L*0.1,-w+3,L*0.12,W-6);
    g.fillStyle='#111';g.font='800 7px Archivo,sans-serif';g.textAlign='center';g.fillText('RAY',-L*0.2,3);
    g.restore();return;
  }
  if(c.type==='cart'){
    g.fillStyle='#ddd';rr(g,-h+4,-w+2,L*0.55,W-4,3);g.fill();
    const fl=Math.sin(game.t*14)>0;g.fillStyle=fl?'#ffb300':'#ff6a00';g.fillRect(-4,-w+2,6,W-4);
    g.fillStyle='#333';g.font='800 6px Archivo,sans-serif';g.save();g.rotate(Math.PI/2);g.textAlign='center';g.fillText('WATCH',0,h-10);g.restore();
    g.fillStyle='#7fc4d6';g.fillRect(h-12,-w+3,5,W-6);
    g.restore();return;
  }
  // hood shine
  g.fillStyle='rgba(255,255,255,.14)';g.fillRect(L*0.18,-w+3,L*0.28,3);
  // windshield
  const wx=L*0.1, ww=L*0.15;
  if(c.windshield){const gr=g.createLinearGradient(wx,0,wx+ww,0);gr.addColorStop(0,'#5d9fc0');gr.addColorStop(1,'#a9e1f2');g.fillStyle=gr;
    g.beginPath();g.moveTo(wx,-w+3);g.lineTo(wx+ww,-w+5);g.lineTo(wx+ww,w-5);g.lineTo(wx,w-3);g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,.55)';g.fillRect(wx+ww*0.45,-w+6,2,W*0.5)}
  else{g.fillStyle='#1b1b1e';g.beginPath();g.moveTo(wx,-w+3);g.lineTo(wx+ww,-w+5);g.lineTo(wx+ww,w-5);g.lineTo(wx,w-3);g.closePath();g.fill();
    g.fillStyle='#8fd0e6';g.beginPath();g.moveTo(wx+ww,-w+5);g.lineTo(wx+ww-4,-w+8);g.lineTo(wx+ww,-w+11);g.fill();g.beginPath();g.moveTo(wx+ww,w-5);g.lineTo(wx+ww-5,w-9);g.lineTo(wx+ww,w-12);g.fill()}
  // roof
  if(c.type==='truck'){g.fillStyle=shade(col,-0.18);rr(g,-L*0.06,-w+3,L*0.16,W-6,3);g.fill();g.fillStyle=shade(col,-0.4);g.fillRect(-h+3,-w+3,L*0.4,W-6);g.fillStyle=shade(col,-0.2);g.fillRect(-h+6,-w+6,L*0.34,W-12)}
  else if(c.type==='van'){
    g.fillStyle='#f4f4f4';rr(g,-h+3,-w+2,L*0.72,W-4,4);g.fill();
    g.fillStyle='#127a84';g.fillRect(-h+3,-3,L*0.72,6);
    // glass rack with panes
    g.fillStyle='rgba(127,196,214,.9)';g.strokeStyle='#4a6e78';g.lineWidth=1;
    const n=Math.max(0,c.load||0);for(let i=0;i<n;i++){g.fillRect(-h+8+i*9,-w-2,7,6);g.strokeRect(-h+8+i*9,-w-2,7,6)}
    g.save();g.rotate(Math.PI/2);g.fillStyle='#127a84';g.font='800 7px Archivo,sans-serif';g.textAlign='center';g.restore();
    g.fillStyle='#127a84';g.font='800 8px Archivo,sans-serif';g.textAlign='center';g.fillText('MOBILE GLASS',-L*0.12,w-3);
  }else{
    g.fillStyle=shade(col,c.type==='sport'?-0.25:-0.15);rr(g,-L*0.3,-w+3,L*0.42,W-6,4);g.fill();
    g.fillStyle='#4f7f95';g.fillRect(-L*0.36,-w+4,L*0.06,W-8);
    if(c.type==='sport'){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(-h,-2,L,4)}
    if(c.type==='beige'){g.fillStyle='#5a4a2a';g.font='800 7px Archivo,sans-serif';g.textAlign='center';g.fillText('STM',-L*0.1,3)}
  }
  if(c.patch){g.fillStyle='#8a8f94';g.fillRect(-L*0.1,-w,L*0.18,5)}
  // lights
  const on=c.alarm>0&&Math.sin(game.t*16)>0;
  g.fillStyle=on?'#fff7b0':'#ffe9a0';g.fillRect(h-3,-w+2,3,5);g.fillRect(h-3,w-7,3,5);
  g.fillStyle=c.brake||on?'#ff2a2a':'#a01818';g.fillRect(-h,-w+2,3,5);g.fillRect(-h,w-7,3,5);
  if(on){g.fillStyle='rgba(255,240,150,.25)';g.beginPath();g.arc(0,0,L*0.7,0,7);g.fill()}
  g.restore();
}
function drawDoug(g,d){
  const b=Math.sin(game.t*3)*1.5,ch=d.chomp>0?Math.sin(d.chomp*30)*5:0;
  g.save();g.translate(d.x,d.y+b);
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(3,6,24,10,0,0,7);g.fill();
  g.fillStyle='#333';g.fillRect(-14,8,4,8);g.fillRect(10,8,4,8);
  g.fillStyle='#9aa0a6';rr(g,-24,-4,48,14,5);g.fill();
  g.save();g.translate(-20,0);g.rotate(-0.12-ch*0.03);g.fillStyle='#d62828';rr(g,0,-12,44,14,6);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(4,-10,34,3);g.restore();
  g.fillStyle='#fff';g.beginPath();g.arc(14,-10,5,0,7);g.arc(24,-10,5,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(15,-9,2.2,0,7);g.arc(25,-9,2.2,0,7);g.fill();
  g.fillStyle='#d62828';g.fillRect(-30,-2,6,3);g.fillRect(24,-2,6,3);
  g.fillStyle='#fff';g.font='800 8px Archivo,sans-serif';g.textAlign='center';g.fillText('DOUG',0,24);
  g.restore();
}
function drawPerson(g,p,opt={}){
  const s=p.small?0.75:p.kind==='bigfoot'?1.5:1;
  g.save();g.translate(p.x,p.y);
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(2,3,10*s,8*s,0,0,7);g.fill();
  g.rotate(p.a);g.scale(s,s);
  const sw=Math.sin(p.walk||0)*4;
  let body=p.shirt,skin=p.skin,hair=p.hair;
  if(p.id==='dad'){body='#1c1c1e';skin='#efbfa5';hair='#a29e98'}
  if(p.id==='skip'){body='#ececec';skin='#e3b48f';hair='#111'}
  if(p.kind==='bigfoot'){body='#5a3a22';skin='#4a2e1a';hair='#5a3a22'}
  // feet
  g.fillStyle=p.kind==='bigfoot'?'#3a2412':'#2a2a2a';g.beginPath();g.ellipse(sw,-4,4,2.5,0,0,7);g.ellipse(-sw,4,4,2.5,0,0,7);g.fill();
  // arms
  const armCol=p.id==='dad'||p.id==='skip'?skin:body;
  g.fillStyle=armCol;g.beginPath();g.ellipse(-sw*0.8,-9,4,3,0,0,7);g.ellipse(sw*0.8,9,4,3,0,0,7);g.fill();
  if(p.id==='skip'){g.fillStyle='#2b4a6b';g.fillRect(-sw*0.8-2,-10,3,2);g.fillRect(sw*0.8,8,3,2);g.fillStyle='#7a2b3a';g.fillRect(-sw*0.8+1,-8.5,2,1.5)}
  if(p.id==='dad'&&opt.cups){g.fillStyle='#ccc';g.beginPath();g.arc(8,-9,4,0,7);g.arc(8,9,4,0,7);g.fill()}
  // body
  g.fillStyle=body;g.beginPath();g.ellipse(0,0,6.5,9.5,0,0,7);g.fill();
  if(p.id==='skip'){g.strokeStyle='#2b4a6b';g.lineWidth=1;g.beginPath();g.moveTo(-4,-7);g.lineTo(-1,-5);g.moveTo(-4,7);g.lineTo(-1,5);g.stroke()}
  // carried glass
  if(p.carry){g.fillStyle='rgba(143,208,230,.85)';g.strokeStyle='#3b6a78';g.lineWidth=1;for(let i=0;i<p.carry;i++){g.fillRect(-12-i*2.5,-9+i,4,18);g.strokeRect(-12-i*2.5,-9+i,4,18)}}
  // head
  g.fillStyle=skin;g.beginPath();g.arc(1,0,6,0,7);g.fill();
  if(p.id==='dad'){ // gray swept-back hair, big white beard, black glasses
    g.fillStyle='#f2f0ea';g.beginPath();g.ellipse(6,0,4.5,6.5,0,0,7);g.fill();
    g.fillStyle=hair;g.beginPath();g.arc(0,0,6.2,Math.PI*0.42,Math.PI*1.58);g.fill();
    g.fillStyle='#bdb9b2';g.fillRect(-4,-1,7,2);
    g.fillStyle='#111';g.fillRect(4.2,-4.5,1.8,9);
    if(game.imode>0){g.fillStyle='rgba(255,255,255,.7)';const ph=(game.t*1.6)%1;g.beginPath();g.arc(9+ph*8,-2,1.5+ph*2,0,7);g.arc(9+ph*8,2,1.5+ph*2,0,7);g.fill()}
  }else if(p.id==='skip'){g.fillStyle='#111';g.beginPath();g.arc(0,0,6.1,Math.PI*0.3,Math.PI*1.7);g.fill();g.fillRect(-5,-3,9,6)}
  else if(p.kind==='bigfoot'){g.fillStyle='#2a1a0e';g.fillRect(4,-2.5,2,1.5);g.fillRect(4,1,2,1.5)}
  else if(!p.bald){g.fillStyle=hair;g.beginPath();g.arc(0,0,6,Math.PI*0.5,Math.PI*1.5);g.fill();if(p.hat){g.fillStyle=p.shirt;g.beginPath();g.arc(0,0,6.5,0,7);g.fill();g.fillRect(3,-4,5,8)}}
  if(p.longHair){g.fillStyle=p.hair;g.beginPath();g.ellipse(-5,0,6,7.5,0,0,7);g.fill()}
  if(p.id==='skip'&&game.onBreak){g.fillStyle='#f4f4f4';g.fillRect(6,1,7,2);g.fillStyle=Math.sin(game.t*6)>0?'#ff6a00':'#ffb020';g.fillRect(12.5,0.8,2,2.4)}
  if(p.glasses){g.fillStyle='#111';g.fillRect(5,-3,1.5,6)}
  g.restore();
}
function drawFace(g,who,x,y,s){
  g.save();g.translate(x,y);g.scale(s/40,s/40);
  g.fillStyle='#0d2a2e';rr(g,-22,-22,44,44,10);g.fill();
  const skinMap={cabana:'#c68642',dad:'#efbfa5',skip:'#e3b48f',staff:'#f1c9a5',customer:'#c68642',ray:'#efc4a8',emily:'#f1c9a5',phone:'#ffd23f',tip:'#127a84',kid:'#f6d7b8'};
  if(who==='phone'){g.fillStyle='#ffd23f';g.font='800 20px Archivo';g.textAlign='center';g.textBaseline='middle';g.fillText('☎',0,1);g.restore();return}
  if(who==='dolphin'){g.fillStyle='#2a7fb0';rr(g,-22,-22,44,44,10);g.fill();g.fillStyle='#7d8fa0';g.beginPath();g.ellipse(-2,4,16,13,0,0,7);g.fill();g.beginPath();g.ellipse(13,9,9,4,0.2,0,7);g.fill();g.fillStyle='#c9d3dc';g.beginPath();g.ellipse(4,12,10,4,0.1,0,7);g.fill();
    g.strokeStyle='#111';g.lineWidth=1.8;g.fillStyle='rgba(169,225,242,.95)';g.beginPath();g.arc(-6,-1,5,0,7);g.fill();g.stroke();g.beginPath();g.arc(6,-1,5,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(-1,-1);g.lineTo(1,-1);g.moveTo(-11,-1);g.lineTo(-17,-3);g.stroke();
    g.fillStyle='#111';g.beginPath();g.arc(-6,-1,1.5,0,7);g.arc(6,-1,1.5,0,7);g.fill();g.beginPath();g.arc(10,11,3,0.2,Math.PI-0.6);g.stroke();g.restore();return}
  if(who==='tip'||who==='note'){g.fillStyle='#7fc4d6';rr(g,-11,-15,22,30,4);g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke();g.restore();return}
  g.fillStyle=skinMap[who]||'#e0ac83';g.beginPath();g.ellipse(0,2,13,15,0,0,7);g.fill();
  g.fillStyle='#111';g.beginPath();g.arc(-5,0,1.8,0,7);g.arc(5,0,1.8,0,7);g.fill();
  if(who==='dad'){
    g.fillStyle='#1c1c1e';g.fillRect(-18,16,36,8);
    g.fillStyle='#a29e98';g.beginPath();g.ellipse(0,-9,14,8,0,Math.PI,0);g.fill();g.fillRect(-14,-10,28,3);
    g.strokeStyle='#cfcbc4';g.lineWidth=1;g.beginPath();g.moveTo(-8,-14);g.lineTo(6,-12);g.moveTo(-6,-11);g.lineTo(8,-9);g.stroke();
    g.fillStyle='#f2f0ea';g.beginPath();g.moveTo(-13,3);g.quadraticCurveTo(-15,20,0,23);g.quadraticCurveTo(15,20,13,3);g.quadraticCurveTo(0,10,-13,3);g.fill();
    g.fillStyle='#d9d5cc';g.fillRect(-6,6,12,2.5);
    g.fillStyle='#000';g.beginPath();g.arc(-1.5,4,1+(game.imode>0?0.9:0),0,7);g.arc(1.5,4,1+(game.imode>0?0.9:0),0,7);g.fill();
    g.fillStyle='#6fa3c9';g.beginPath();g.arc(-5,-1,1.5,0,7);g.arc(5,-1,1.5,0,7);g.fill();
    g.strokeStyle='#111';g.lineWidth=2.2;g.strokeRect(-10.5,-4,8.5,6);g.strokeRect(2,-4,8.5,6);g.beginPath();g.moveTo(-2,-2);g.lineTo(2,-2);g.stroke();
    if(game.imode>0){g.fillStyle='rgba(255,255,255,.7)';const ph=(game.t*1.4)%1;g.beginPath();g.arc(-3-ph*6,8+ph*6,1.5+ph*2,0,7);g.arc(3+ph*6,8+ph*6,1.5+ph*2,0,7);g.fill()}}
  else if(who==='skip'){g.fillStyle='#111';g.beginPath();g.ellipse(0,-8,14,8,0,Math.PI,0);g.fill();g.fillRect(-14,-9,28,4);
    g.fillStyle='#ececec';g.fillRect(-16,17,32,6);
    g.strokeStyle='#2b4a6b';g.lineWidth=1.4;g.beginPath();g.moveTo(-9,14);g.lineTo(-5,18);g.moveTo(7,13);g.quadraticCurveTo(10,16,6,19);g.stroke();g.fillStyle='#7a2b3a';g.beginPath();g.arc(-11,6,1.6,0,7);g.fill();
    g.fillStyle=skinMap.skip;g.fillRect(-7,-1.5,14,2);g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.moveTo(-7,0);g.lineTo(-3,0);g.moveTo(3,0);g.lineTo(7,0);g.stroke();
    g.beginPath();g.arc(1,8,4,0.1,Math.PI-0.4);g.stroke()}
  else if(who==='staff'){g.fillStyle='#6b3b1d';g.beginPath();g.arc(0,-12,7,0,7);g.fill();g.beginPath();g.ellipse(0,-6,14,7,0,Math.PI,0);g.fill();g.strokeStyle='#111';g.lineWidth=1.4;g.strokeRect(-9,-2,7,5);g.strokeRect(2,-2,7,5);g.beginPath();g.ellipse(0,10,4,3,0,0,7);g.stroke()}
  else if(who==='doug'){g.fillStyle='#0d2a2e';g.fillRect(-20,-20,40,40);g.fillStyle='#9aa0a6';rr(g,-18,8,36,8,3);g.fill();g.fillStyle='#d62828';rr(g,-18,-8,34,14,5);g.fill();g.fillStyle='#222';g.fillRect(-18,4,30,3);
    g.fillStyle='#fff';g.beginPath();g.arc(6,-2,4.5,0,7);g.arc(-4,-2,4.5,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(7,-1,2,0,7);g.arc(-3,-1,2,0,7);g.fill();
    g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.arc(1,4,4,0.2,Math.PI-0.2);g.stroke();g.restore();return}
  else if(who==='binohide'){g.fillStyle='#7a5230';g.fillRect(-20,-20,40,26);g.fillStyle='#5a3a20';g.fillRect(-20,6,6,14);g.fillRect(14,6,6,14);g.fillStyle='#f1c9a5';g.beginPath();g.ellipse(0,14,7,6,0,0,7);g.fill();g.fillStyle='#6b3b1d';g.beginPath();g.ellipse(0,10,8,4,0,Math.PI,0);g.fill();
    g.fillStyle='#111';g.fillRect(-4,13,2,2);g.fillRect(2,13,2,2);g.beginPath();g.ellipse(0,18,2,1.6,0,0,7);g.fill();g.restore();return}
  else if(who==='emily'){g.fillStyle='#e2c27a';g.beginPath();g.ellipse(0,-6,16,11,0,Math.PI,0);g.fill();g.fillRect(-16,-7,7,24);g.fillRect(9,-7,7,24);
    for(let i=0;i<4;i++){g.beginPath();g.arc(-13+(i%2)*3,0+i*5,3,0,7);g.arc(13-(i%2)*3,0+i*5,3,0,7);g.fill()}
    g.fillStyle='#d94f8a';g.fillRect(-12,17,24,6);g.strokeStyle='#111';g.lineWidth=1.6;g.beginPath();g.arc(0,8,5,0.15,Math.PI-0.15);g.stroke()}
  else if(who==='cabana'){g.fillStyle='#2b1d12';g.beginPath();g.ellipse(0,-8,14,8,0,Math.PI,0);g.fill();g.fillStyle='#111';g.fillRect(-11,-3,9,5);g.fillRect(2,-3,9,5);g.fillRect(-2,-2,4,2);g.fillStyle='#ffd23f';g.fillRect(-16,16,32,7);g.fillStyle='#e0559a';g.beginPath();g.arc(-8,19,2.5,0,7);g.arc(6,19,2.5,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.arc(0,9,4,0.15,Math.PI-0.15);g.stroke()}
  else if(who==='ray'){g.fillStyle='#5a3a22';g.fillRect(-12,-9,24,5);g.fillStyle='#1b2a4a';g.beginPath();g.ellipse(0,-11,15,7,0,Math.PI,0);g.fill();g.fillRect(-16,-12,32,4);g.fillStyle='#ffd23f';g.beginPath();g.arc(0,-15,2.5,0,7);g.fill();g.fillStyle='#1b2a4a';g.fillRect(-16,16,32,7);g.fillStyle='#ffd23f';g.fillRect(6,18,4,3);g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.moveTo(-4,11);g.lineTo(4,11);g.stroke()}
  else{g.fillStyle='#2b1d12';g.beginPath();g.ellipse(0,-7,14,8,0,Math.PI,0);g.fill();g.strokeStyle='#111';g.lineWidth=1.5;g.beginPath();g.arc(0,11,4,Math.PI,0);g.stroke()}
  g.restore();
}
function drawTornado(g,tn){
  const dp=tn.drop===undefined?1:tn.drop;const S=1.55;
  g.save();g.translate(tn.x,tn.y);
  g.fillStyle=`rgba(40,35,30,${0.35*dp})`;g.beginPath();g.ellipse(0,0,95*dp+20,60*dp+12,0,0,7);g.fill();
  // dust skirt
  const t=game.t;
  for(let k=0;k<10;k++){const a=t*4+k*0.63;g.fillStyle=`rgba(150,130,105,${0.35*dp})`;g.beginPath();g.arc(Math.cos(a)*55*dp,Math.sin(a)*32*dp,14,0,7);g.fill()}
  g.scale(S,S);
  const n=11;const vis=Math.max(1,Math.round(n*dp));
  for(let k=n-1;k>=n-vis;k--){const y=-k*13,rx=12+k*7.5,ry=5+k*2.2;const ox=Math.sin(t*3+k*0.7)*(4+k*1.8);
    const c=200-k*9;g.fillStyle=`rgba(${c},${c},${c+8},.9)`;g.strokeStyle='rgba(30,30,30,.6)';g.lineWidth=1.5;
    g.beginPath();g.ellipse(ox,y-(1-dp)*120,rx,ry,0,0,7);g.fill();g.stroke();
    g.strokeStyle='rgba(30,30,30,.35)';g.beginPath();g.ellipse(ox,y-(1-dp)*120,rx*0.6,ry*0.5,0,t*6+k,t*6+k+2.5);g.stroke()}
  g.restore();
}
function drawTrip(g,Z){
  const k=game.trip,t=game.t,cv=g.canvas,W=cv.width,H=cv.height;
  // wavy world: re-draw the frame in wobbling strips
  const M=0;
  // rolling rainbow wash
  if(!(M&2)){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=0.55*k;const a=t*0.6;
  const gr=g.createLinearGradient(VW/2+Math.cos(a)*VW,VH/2+Math.sin(a)*VH,VW/2-Math.cos(a)*VW,VH/2-Math.sin(a)*VH);
  for(let i=0;i<=6;i++)gr.addColorStop(i/6,`hsl(${(i*60+t*80)%360},100%,55%)`);g.fillStyle=gr;g.fillRect(0,0,VW,VH);g.restore();}
  // pulsing rings out of Charlie
  const sp=posOf(P.skip);const X=(sp.x-game.camX)*Z+VW/2,Y=(sp.y-game.camY)*Z+VH/2;
  if(!(M&4)){g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<7;i++){const r=((t*70+i*70)%490);g.strokeStyle=`hsla(${(i*50+t*120)%360},100%,60%,${0.35*k*(1-r/490)})`;g.lineWidth=10;g.beginPath();g.arc(X,Y,r,0,7);g.stroke()}
  g.restore();}
  // drifting groovy stuff
  g.save();g.globalAlpha=0.75*k;g.textAlign='center';g.textBaseline='middle';const glyph=['✿','☮','★','❀','✌','☯','♥'];
  for(let i=0;i<16;i++){const x=(noise2(i,7)*VW+Math.sin(t*0.7+i)*60+t*18*(i%3-1))%VW,y=(noise2(i,9)*VH+t*(22+i*3))%(VH+40)-20;const sz=22+noise2(i,4)*30+Math.sin(t*3+i)*6;
    g.font=`${sz}px sans-serif`;g.fillStyle=`hsl(${(i*40+t*150)%360},100%,65%)`;g.save();g.translate((x+VW)%VW,y);g.rotate(Math.sin(t+i)*0.6);g.fillText(glyph[i%glyph.length],0,0);g.restore()}
  g.restore();
  if(k>0.6){g.save();g.globalAlpha=(k-0.6)*2.5*(0.6+0.4*Math.sin(t*2));g.font=`400 ${clamp(VW/11,26,52)}px "Archivo Black",Archivo,sans-serif`;g.textAlign='center';g.lineWidth=7;g.strokeStyle='#2a0a4a';
    const msg=['FAR OUT, MAN','WHOA.','THE COLORS, MAN','DUUUDE','I CAN HEAR THE GLASS'][Math.floor(t/3)%5];g.translate(VW/2,VH*0.37);g.rotate(Math.sin(t*1.3)*0.08);g.strokeText(msg,0,0);g.fillStyle=`hsl(${(t*200)%360},100%,70%)`;g.fillText(msg,0,0);g.restore()}
}
function rrPoint(x,y,w,h,r,u){ // point at fraction u around a rounded rectangle, clockwise from the top-left straight edge
  const sw=w-2*r,shh=h-2*r,arc=Math.PI*r/2,L=2*sw+2*shh+4*arc;let d=((u%1)+1)%1*L;
  const segs=[['l',x+r,y,1,0,sw],['a',x+w-r,y+r,-Math.PI/2],['l',x+w,y+r,0,1,shh],['a',x+w-r,y+h-r,0],['l',x+w-r,y+h,-1,0,sw],['a',x+r,y+h-r,Math.PI/2],['l',x,y+h-r,0,-1,shh],['a',x+r,y+r,Math.PI]];
  for(const sg of segs){const len=sg[0]==='l'?sg[5]:arc;if(d<=len){if(sg[0]==='l')return{x:sg[1]+sg[3]*d,y:sg[2]+sg[4]*d};const t=sg[3]+d/r;return{x:sg[1]+Math.cos(t)*r,y:sg[2]+Math.sin(t)*r}}d-=len}
  return{x:x+r,y}}
function hudK(){return clamp(Math.min(VW,VH)/560,1,1.6)}
function FS(px){return Math.round(px*clamp(Math.min(VW,VH)/390,1,1.35))}
function drawBubble(g,x,y,text,alpha){
  const bf=FS(16);g.save();g.globalAlpha=alpha;g.font=`700 ${bf}px Archivo,sans-serif`;
  const lines=wrap(g,text,Math.min(VW*0.6,230));const lh=bf*1.2;const w=Math.max(...lines.map(l=>g.measureText(l).width))+18,h=lines.length*lh+12;
  g.fillStyle='#fff';rr(g,x-w/2,y-h-10,w,h,8);g.fill();g.beginPath();g.moveTo(x-5,y-11);g.lineTo(x,y-3);g.lineTo(x+5,y-11);g.fill();
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;rr(g,x-w/2,y-h-10,w,h,8);g.stroke();
  g.fillStyle='#111';g.textAlign='center';lines.forEach((l,i)=>g.fillText(l,x,y-h-10+6+bf+i*lh));g.restore();
}
function wrap(g,text,maxW){const words=text.split(' ');const out=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(g.measureText(t).width>maxW&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out}
function drawMarker(g,x,y,col,icon){
  const b=Math.sin(game.t*5)*4;
  g.save();g.translate(x,y-34+b);
  g.fillStyle=col;g.beginPath();g.arc(0,0,13,0,7);g.fill();g.beginPath();g.moveTo(-7,8);g.lineTo(0,20);g.lineTo(7,8);g.fill();
  g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(0,0,13,0,7);g.stroke();
  g.fillStyle='#111';g.font='800 14px Archivo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(icon,0,1);g.restore();
}

function render(){
  const g=ctx;g.setTransform(DPR,0,0,DPR,0,0);
  if(game.state==='ending'&&END){drawEnding(g);return}
  const me=activeP();const pp=me?posOf(me):{x:shop.door.x,y:shop.door.y};
  // camera
  const base=clamp(Math.min(VW,VH)/(16*T),0.62,1.25);
  const spd=me&&me.car?carSpeed(me.car):0;
  const tz=base*(1-clamp(spd/300,0,1)*0.3);
  game.zoom=lerp(game.zoom||tz,tz,0.04);
  const look=me&&me.car?0.6:0;
  let tx=pp.x+(me&&me.car?clamp(me.car.vx*look,-170,170):0),ty=pp.y+(me&&me.car?clamp(me.car.vy*look,-210,210):0);
  if(game.state==='dialog'&&game.dialog[0]&&game.dialog[0].cam){const cf=game.dialog[0].cam;const ct=typeof cf==='function'?cf():cf;if(ct){tx=ct.x;ty=ct.y}}
  if(game.state==='dialog')ty+=VH*0.2/(game.zoom||1);
  const cl=game.state==='title'?0.02:game.state==='dialog'?0.07:0.12;game.camX=lerp(game.camX,tx,cl);game.camY=lerp(game.camY,ty,cl);
  const Z=game.zoom;let sx=0,sy=0;if(game.shake>0){sx=rnd(-game.shake,game.shake);sy=rnd(-game.shake,game.shake);game.shake*=0.88;if(game.shake<0.3)game.shake=0}
  g.fillStyle='#2a4a2a';g.fillRect(0,0,VW,VH);
  g.save();g.translate(VW/2+sx,VH/2+sy);g.scale(Z,Z);g.translate(-game.camX,-game.camY);
  const vx0=game.camX-VW/2/Z-40,vy0=game.camY-VH/2/Z-40,vx1=game.camX+VW/2/Z+40,vy1=game.camY+VH/2/Z+40;
  const CS=CH*T;
  for(let cy=Math.max(0,Math.floor(vy0/CS));cy<=Math.min(Math.ceil(MH/CH)-1,Math.floor(vy1/CS));cy++)
    for(let cx=Math.max(0,Math.floor(vx0/CS));cx<=Math.min(Math.ceil(MW/CH)-1,Math.floor(vx1/CS));cx++)
      g.drawImage(drawChunk(cx,cy),cx*CS,cy*CS);
  const vis=o=>o.x>vx0-60&&o.x<vx1+60&&o.y>vy0-60&&o.y<vy1+60;
  if(gps&&game.state==='play'){g.save();g.lineCap='round';g.lineJoin='round';g.beginPath();gps.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=12;g.stroke();g.strokeStyle='rgba(255,210,63,.75)';g.lineWidth=6;g.setLineDash([14,12]);g.lineDashOffset=-game.t*60;g.stroke();g.restore()}
  // drop zone pulse
  if(P.skip&&P.skip.carry&&game.active==='skip'){const r=shop.drop.r+Math.sin(game.t*5)*5;g.strokeStyle='rgba(255,210,63,.9)';g.lineWidth=4;g.beginPath();g.arc(shop.drop.x,shop.drop.y,r,0,7);g.stroke()}
  for(const c of combos){if(!vis(c))continue;const b=Math.sin(game.t*4+c.t)*2;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(c.x-6,c.y-3,14,10);g.fillStyle='#1d5fd1';rr(g,c.x-8,c.y-8+b,14,18,2);g.fill();g.fillStyle='#fff';g.fillRect(c.x-8,c.y-8+b,14,4);g.fillStyle='#1d5fd1';g.font='800 3px Archivo';g.fillStyle='rgba(255,255,255,'+(0.5+0.5*Math.sin(game.t*6+c.t))+')';g.beginPath();g.arc(c.x+6,c.y-10+b,2,0,7);g.fill()}
  // skid / glint hints on stealable cars near skip
  if(game.active==='skip'&&!P.skip.car&&P.skip.carry<3){for(const c of cars){if(c.driver||!c.windshield||c.isVan||c.isSkip||c.type==='cart'||c.type==='beige'||c.dead)continue;if(dist(c,P.skip)>260)continue;const f=carFront(c);const a=0.4+0.4*Math.sin(game.t*4+c.id);g.fillStyle=`rgba(255,255,255,${a*0.5})`;g.beginPath();g.arc(f.x,f.y,6+3*Math.sin(game.t*4+c.id),0,7);g.fill()}}
  // peds
  for(const p of peds)if(!p.dead&&vis(p)&&!(p.kind==='staff'&&(tornado||game.binoCam>0)))drawPerson(g,p);
  for(const c of cars)if(!c.dead&&vis(c))drawCar(g,c);
  if(P.doug&&vis(P.doug))drawDoug(g,P.doug);
  if(P.staff&&vis(P.staff)){const st=P.staff;g.fillStyle='#7a5230';g.fillRect(st.x-20,st.y+8,40,12);g.fillStyle='#9a6a40';g.fillRect(st.x-20,st.y+8,40,3);if(tornado||game.binoCam>0){g.fillStyle='#6b3b1d';g.beginPath();g.arc(st.x+Math.sin(game.t*40)*1.5,st.y+16,6,0,7);g.fill()}}
  for(const q of [P.skip,P.dad])if(q&&!q.car)drawPerson(g,q,{cups:q.id==='dad'});
  // pry progress
  if(P.skip&&P.skip.pry>0&&P.skip.pryCar){const f=carFront(P.skip.pryCar);g.fillStyle='rgba(0,0,0,.6)';rr(g,f.x-22,f.y-30,44,8,4);g.fill();g.fillStyle='#ff5a1f';rr(g,f.x-21,f.y-29,42*P.skip.pry,6,3);g.fill()}
  // jobs markers
  for(const j of jobs){const c=j.car;if(vis(c))drawMarker(g,c.x,c.y,j.legit?'#ffd23f':'#7fc4d6','$')}
  if(game.errand){const e=game.errand;drawMarker(g,e.x,e.y,'#ff8fc0','B');if(vis(e)){g.fillStyle='#fff';g.font='800 11px Archivo,sans-serif';g.textAlign='center';g.fillText(e.E.name.toUpperCase(),e.x,e.y+26)}}
  // van marker for dad
  if(game.active==='dad'&&P.dad&&!P.dad.car&&dist(P.van,P.dad)>120)drawMarker(g,P.van.x,P.van.y,'#ffffff','V');
  // particles
  for(const p of parts){const a=1-p.t/p.life;g.globalAlpha=Math.max(0,a);
    if(p.k==='glass'){g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle='#bfe9f7';g.beginPath();g.moveTo(-3,-2);g.lineTo(4,0);g.lineTo(-1,3);g.fill();g.restore()}
    else if(p.k==='puff'){g.fillStyle=p.col+(a*0.6)+')';g.beginPath();g.arc(p.x,p.y,p.s*(1.5-a*0.5),0,7);g.fill()}
    else if(p.k==='debris'){g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.col;g.fillRect(-3,-2,6,4);g.restore()}}
  g.globalAlpha=1;
  if(tornado)drawTornado(g,tornado);
  // active player ring
  if(me&&game.state==='play'){const o=posOf(me);g.strokeStyle=game.active==='dad'?'rgba(127,196,214,.9)':'rgba(255,140,80,.9)';g.lineWidth=2.5;g.beginPath();g.arc(o.x,o.y,me.car?me.car.L*0.62:15,0,7);g.stroke()}
  // floaters & bubbles (world space)
  for(const f of floaters){g.globalAlpha=1-f.t/1.6;g.font='800 16px Archivo,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(f.text,f.x,f.y-f.t*30);g.fillStyle=f.col;g.fillText(f.text,f.x,f.y-f.t*30)}g.globalAlpha=1;
  g.restore();
  // Charlie's break: the whole game goes on the trip with him
  game.trip=lerp(game.trip||0,game.onBreak&&game.active==='skip'&&game.state==='play'?1:0,game.onBreak?0.025:0.01);
  if(game.trip>0.01)drawTrip(g,Z);
  {const cv=g.canvas;game.tripHue=((game.tripHue||0)+game.trip*2.2)%360;const tf=game.trip>0.02?`hue-rotate(${Math.round(game.tripHue)}deg) saturate(${(1+game.trip*1.8).toFixed(2)}) contrast(${(1+game.trip*0.15).toFixed(2)})`:'';if(cv._tf!==tf){cv._tf=tf;cv.style.filter=tf}
    const tr=game.trip>0.02?`rotate(${(Math.sin(game.t*1.3)*1.6*game.trip).toFixed(2)}deg) skewX(${(Math.sin(game.t*2.1)*4*game.trip).toFixed(2)}deg) scale(${(1+game.trip*(0.12+0.02*Math.sin(game.t*3))).toFixed(3)})`:'';if(cv._tr!==tr){cv._tr=tr;cv.style.transform=tr}}
  // bubbles in screen space so they're readable
  for(const b of bubbles){if(b.t<0)continue;const e=b.e;const o=e.car?e.car:e;if(!vis(o))continue;const X=(o.x-game.camX)*Z+VW/2,Y=(o.y-game.camY)*Z+VH/2-14*Z;const a=Math.min(1,(b.dur-b.t)*3,b.t*8);drawBubble(g,X,Y,b.text,a)}
  if(game.imode>0){const gr=g.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*0.3,VW/2,VH/2,Math.max(VW,VH)*0.7);gr.addColorStop(0,'rgba(20,60,80,0)');gr.addColorStop(1,'rgba(20,90,110,.55)');g.fillStyle=gr;g.fillRect(0,0,VW,VH)}
  if(tornado){const k=Math.max(0.35,tornado.drop||0);g.fillStyle=`rgba(25,35,45,${0.28*k})`;g.fillRect(0,0,VW,VH);g.strokeStyle=`rgba(200,215,230,${0.35*k})`;g.lineWidth=1.2;g.beginPath();
    for(let i=0;i<70;i++){const x=(noise2(i,1)*VW+game.t*520*(0.8+noise2(i,2)))%(VW+60)-30,y=(noise2(i,3)*VH+game.t*900*(0.8+noise2(i,4)))%(VH+40)-20;g.moveTo(x,y);g.lineTo(x-7,y+16)}g.stroke()}
  if(game.fade>0){const a=Math.min(1,game.fade>2?(2.6-game.fade)*3:game.fade/0.8);g.fillStyle=`rgba(255,143,192,${0.92*a})`;g.fillRect(0,0,VW,VH);}
  if(game.state!=='title'){const k=hudK(),ow=VW,oh=VH;VW=ow/k;VH=oh/k;g.save();g.scale(k,k);try{drawHUD(g)}finally{g.restore();VW=ow;VH=oh}}
}
// ---------- HUD ----------
function drawHUD(g){
  const L=SAFE.l+10,Tp=SAFE.t+6;
  // ticker
  g.fillStyle='rgba(8,20,22,.82)';g.fillRect(0,0,VW,Tp+20);
  g.font='700 12px Archivo,sans-serif';g.textAlign='left';g.textBaseline='middle';
  const tick='  ★  '+game.ticker.join('   ★   ')+'   ';const tw=g.measureText(tick).width;game.tickX=(game.tickX-0.7)%tw;
  g.fillStyle='#ffd23f';g.fillText('MGTV NEWS',L,Tp+10);const lw=g.measureText('MGTV NEWS').width+10;
  g.save();g.beginPath();g.rect(L+lw,0,VW-L-lw,Tp+20);g.clip();g.fillStyle='#e8f6f7';g.fillText(tick,L+lw+game.tickX,Tp+10);g.fillText(tick,L+lw+game.tickX+tw,Tp+10);g.restore();
  let y=Tp+28;
  // panel
  const pw=Math.min(228,VW*0.58);
  g.fillStyle='rgba(8,20,22,.7)';rr(g,L,y,pw,96,12);g.fill();
  drawFace(g,game.active,L+24,y+24,36);
  g.fillStyle='#7CFF8A';g.font='400 22px "Archivo Black",Archivo,sans-serif';g.textAlign='left';g.textBaseline='alphabetic';g.fillText('$'+Math.floor(game.cash).toLocaleString(),L+48,y+24);
  g.fillStyle='#cfeff3';g.font='700 12px Archivo,sans-serif';g.fillText(game.active==='dad'?'DAD · van '+P.van.load+'/4 · shop '+shop.stock+' · BR '+P.skip.blu:'CHARLIE · glass '+P.skip.carry+'/3 · Blu-rays '+P.skip.blu,L+48,y+38);
  // suspicion bar
  const by=y+56;g.fillStyle='#cfeff3';g.font='700 10px Archivo,sans-serif';g.fillText('INSURANCE SUSPICION '+Math.round(game.sus)+'%',L+10,by);
  g.fillStyle='rgba(255,255,255,.15)';rr(g,L+10,by+4,pw-20,8,4);g.fill();
  const sc=game.sus>75?'#ff4d4d':game.sus>45?'#ffb020':'#7fc4d6';g.fillStyle=sc;rr(g,L+10,by+4,(pw-20)*game.sus/100,8,4);g.fill();
  // install meter + heat
  const my=by+28;
  if(game.active==='dad'){g.font='700 9px Archivo,sans-serif';g.fillStyle=game.muffinBoost>0?'#ff8a3d':'#cfeff3';g.fillText(game.muffinBoost>0?'MUFFIN '+Math.ceil(game.muffinBoost)+'s':'INSTALLATION MODE',L+10,my);
  const lw=game.muffinBoost>0?74:Math.max(74,g.measureText('INSTALLATION MODE').width+10),bw=pw-20-lw;g.fillStyle='rgba(255,255,255,.15)';rr(g,L+10+lw,my-8,bw,8,4);g.fill();g.fillStyle=game.imode>0?'#fff':game.focus>=100?'#9fe8f0':'#3fb6c2';rr(g,L+10+lw,my-8,bw*(game.imode>0?game.imode/10:game.focus/100),8,4);g.fill();}
  else{const mo=P.skip.mot;g.fillStyle=mo<=0&&Math.sin(game.t*8)>0?'#ff6b6b':'#cfeff3';g.fillText(game.lucky>0?'MOTIVATED ♥':'MOTIVATION',L+10,my);
  g.fillStyle='rgba(255,255,255,.15)';rr(g,L+84,my-8,pw-150,8,4);g.fill();g.fillStyle=game.lucky>0?'#ff8fc0':mo<25?'#ff6b6b':'#9fe8a0';rr(g,L+84,my-8,(pw-150)*mo/100,8,4);g.fill();}
  if(game.active!=='dad'){const hx=L+pw-60;const on=game.heat>=1,warn=game.heat>0;g.fillStyle=on?(Math.sin(game.t*10)>0?'#ff4d4d':'#4d7dff'):warn?'#ffd23f':'rgba(255,255,255,.18)';rr(g,hx,my-11,50,13,4);g.fill();g.fillStyle=on||warn?'#111':'rgba(255,255,255,.5)';g.font='800 9px Archivo,sans-serif';g.textAlign='center';g.fillText(on?'RAY!':warn?'SEEN':cars.some(c=>c.patrol&&!c.dead&&dist(c,posOf(P.skip))<500)?'PATROL':'RAY',hx+25,my-1);g.textAlign='left'}
  const mb=document.getElementById('bMode');if(mb){const ready=game.active==='dad'&&game.focus>=100&&game.imode<=0;if(ready!==mb._r){mb._r=ready;mb.classList.toggle('ready',ready)}}
  // minimap
  const mmw=Math.min(132,VW*0.3),mmh=mmw*MH/MW,mx=VW-SAFE.r-10-mmw,mmy=Tp+80;
  g.fillStyle='rgba(8,20,22,.75)';rr(g,mx-4,mmy-4,mmw+8,mmh+8,8);g.fill();
  g.imageSmoothingEnabled=false;g.drawImage(miniBase,mx,mmy,mmw,mmh);g.imageSmoothingEnabled=true;
  const ms=mmw/(MW*T);
  const dot=(o,c,r=2.5)=>{g.fillStyle=c;g.beginPath();g.arc(mx+o.x*ms,mmy+o.y*ms,r,0,7);g.fill()};
  if(gps){g.beginPath();gps.forEach((p,i)=>i?g.lineTo(mx+p.x*ms,mmy+p.y*ms):g.moveTo(mx+p.x*ms,mmy+p.y*ms));g.strokeStyle='#ffd23f';g.lineWidth=1.6;g.stroke()}
  for(const j of jobs)dot(j.car,j.legit?'#ffd23f':'#7fc4d6',3);
  for(const c of cars)if(c.patrol&&!c.dead)dot(c,'#6fb7ff',3);for(const c of cars)if(c.driver==='watch')dot(c,Math.sin(game.t*10)>0?'#ff4d4d':'#4d7dff',3.5);if(game.active==='skip')for(const c of combos)dot(c,'#6fb7ff',1.6);
  if(game.errand)dot(game.errand,'#ff8fc0',3.5);
  if(tornado)dot(tornado,'#fff',4);
  dot(shop.drop,'#ffd23f',2);dot(gfHouse.door,'#ff4f8b',3);if(game.active==='skip'&&P.skip.mot<35)for(const b of breakSpots)dot(b,'#9fe8a0',2);
  dot(posOf(game.active==='dad'?P.skip:P.dad),game.active==='dad'?'#ffb38a':'#9fe8f0',2.5);
  dot(posOf(activeP()),'#fff',3.5);
  // objective
  y+=104;
  if(game.objective){const of=FS(15);g.font=`800 ${of}px Archivo,sans-serif`;const lines=wrap(g,game.objective,Math.min(mx-L-16,480));const h=lines.length*of*1.25+12;const w=Math.max(...lines.map(l=>g.measureText(l).width))+20;
    g.fillStyle='rgba(8,20,22,.7)';rr(g,L,y,w,h,10);g.fill();g.fillStyle='#fff';g.textAlign='left';lines.forEach((l,i)=>g.fillText(l,L+10,y+4+of+i*of*1.25));y+=h+6}
  // off-screen arrows
  const Z=game.zoom;const arrow=(o,col,label)=>{const X=(o.x-game.camX)*Z+VW/2,Y=(o.y-game.camY)*Z+VH/2;if(X>20&&X<VW-20&&Y>60&&Y<VH-20)return;
    const a=Math.atan2(Y-VH/2,X-VW/2);const m=46;const ex=clamp(VW/2+Math.cos(a)*VW,m,VW-m),ey=clamp(VH/2+Math.sin(a)*VH,m+Tp+20,VH-m-(isTouch?200:0));
    g.save();g.translate(ex,ey);g.fillStyle=col;g.beginPath();g.arc(0,0,15,0,7);g.fill();g.rotate(a);g.beginPath();g.moveTo(22,0);g.lineTo(12,-8);g.lineTo(12,8);g.fill();g.rotate(-a);g.fillStyle='#111';g.font='800 11px Archivo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(label,0,1);g.restore();g.textBaseline='alphabetic'};
  if(game.state==='play'){
    if(game.active==='skip'){if(P.skip.carry)arrow(shop.drop,'#ffd23f','DROP');if(P.skip.mot<25){arrow(gfHouse.door,'#ff8fc0','♥');const sp=posOf(P.skip);const nb=breakSpots.reduce((a,b)=>dist(a,sp)<dist(b,sp)?a:b);arrow(nb,'#9fe8a0','Zz')}}
    else{for(const j of jobs)arrow(j.car,j.legit?'#ffd23f':'#7fc4d6','$');if(!P.van.load&&!P.dad.car)arrow(shop.drop,'#9fe8f0','SHOP');else if(P.van.load===0)arrow(shop.vanSpot,'#9fe8f0','SHOP')}
    if(tornado)arrow(tornado,'#fff','!');
    if(game.stage===8||(game.sus50&&game.sus>=40&&game.active==='dad'))arrow(P.doug,'#ff4d4d','DOUG');
    if(game.emily&&game.active==='dad')arrow(game.emily.p,'#ff8fc0','EM');
    if(game.errand&&game.active==='dad')arrow(game.errand,'#ff8fc0','B '+Math.ceil(game.errand.t)+'s');
    if(game.stage===5&&game.active==='skip'){const t=combos.find(c=>c.tut);if(t&&!P.skip.blu)arrow(t,'#6fb7ff','BR');else if(P.ray)arrow(P.ray,'#4d7dff','RAY')}
    if(game.stage===7&&game.active==='skip')arrow(gfHouse.door,'#ff8fc0','♥');
    if(game.stage===6&&game.active==='skip'){arrow(breakSpots[breakSpots.length-1],'#9fe8a0','Zz')}
    if(game.stage===4&&game.active==='skip'&&P.skip.carry)0;
  }
  // hint
  if(game.hint&&game.state==='play'&&!game.mini&&!game.muffin&&!game.bribeG){g.font=`800 ${FS(17)}px Archivo,sans-serif`;g.textAlign='center';const hl=wrap(g,game.hint,VW-48);const w=Math.min(VW-16,Math.max(...hl.map(l=>g.measureText(l).width))+28);const lh=FS(17)*1.2;const hy=VH-SAFE.b-(isTouch?250:40)-(hl.length-1)*lh;
    g.fillStyle='rgba(255,90,31,.92)';rr(g,VW/2-w/2,hy-22,w,36+(hl.length-1)*lh,6);g.fill();g.fillStyle='#fff';hl.forEach((l,i)=>g.fillText(l,VW/2,hy+1+i*lh))}
  // toasts
  let ty=y+6;for(const t of game.toasts){t.t+=1/60;}
  game.toasts=game.toasts.filter(t=>t.t<(t.life||4.2));
  for(const t of game.toasts){const a=Math.min(1,((t.life||4.2)-t.t)*2,t.t*6);g.globalAlpha=a;const tf=FS(16);g.font=`700 ${tf}px Archivo,sans-serif`;const lines=wrap(g,t.text,Math.min(VW-40,480));const w=Math.max(...lines.map(l=>g.measureText(l).width))+24,h=lines.length*tf*1.25+14;
    g.fillStyle='rgba(8,20,22,.85)';rr(g,VW/2-w/2,ty,w,h,10);g.fill();g.fillStyle=t.col;g.textAlign='center';lines.forEach((l,i)=>g.fillText(l,VW/2,ty+7+tf+i*tf*1.25));ty+=h+6;g.globalAlpha=1}
  // banner
  if(game.banner){const b=game.banner;b.t+=1/60;if(b.t>b.dur)game.banner=null;else{
    const a=Math.min(1,(b.dur-b.t)*3),sc=1+Math.max(0,0.3-b.t)*2;g.save();g.globalAlpha=a;g.translate(VW/2,VH*0.42);g.scale(sc,sc);g.rotate(-0.03);
    const fs=clamp(VW/14,20,44);g.font=`400 ${fs}px "Archivo Black",Archivo,sans-serif`;g.textAlign='center';
    const lines=wrap(g,b.text,VW*0.9);lines.forEach((l,i)=>{g.lineWidth=8;g.strokeStyle='#111';g.strokeText(l,0,i*fs*1.05);g.fillStyle=b.col;g.fillText(l,0,i*fs*1.05)});
    if(b.sub){const sf=FS(17);g.font=`800 ${sf}px Archivo,sans-serif`;const sl=wrap(g,b.sub,VW*0.88);sl.forEach((l,i)=>{g.lineWidth=5;g.strokeStyle='#111';g.strokeText(l,0,lines.length*fs*1.05+6+i*sf*1.25);g.fillStyle='#fff';g.fillText(l,0,lines.length*fs*1.05+6+i*sf*1.25)})}
    g.restore()}}
  if(game.binoCam>0){const w=150,h=96,x=VW-SAFE.r-10-w,y2=SAFE.t+6+20+80+Math.min(132,VW*0.3)*MH/MW+14;g.fillStyle='rgba(8,20,22,.92)';rr(g,x,y2,w,h,12);g.fill();g.strokeStyle='#ff6b6b';g.lineWidth=3;g.stroke();
    drawFace(g,'binohide',x+40,y2+46,64);g.fillStyle='#ff6b6b';g.font='400 18px "Archivo Black",Archivo,sans-serif';g.textAlign='left';g.save();g.translate(x+76,y2+46);g.rotate(Math.sin(game.t*30)*0.05);g.fillText('AHHH!',0,0);g.restore();
    g.fillStyle='#cfeff3';g.font='700 10px Archivo,sans-serif';g.fillText('BINO, UNDER THE DESK',x+10,y2+h-8)}
  if(game.mini)drawMini(g);
  if(game.muffin)drawMuffin(g);
  if(game.bribeG)drawBribe(g);
  if(game.state==='dialog'&&game.dialog.length)drawDialog(g);
}
function drawBribe(g){
  const b=game.bribeG;const L=bribeLayout();
  g.fillStyle='rgba(6,14,40,.88)';g.fillRect(0,0,VW,VH);
  const cx=VW/2;let y=SAFE.t+56;g.textAlign='center';
  g.fillStyle='#6fb7ff';g.font=`400 ${clamp(VW/12,24,44)}px "Archivo Black",Archivo,sans-serif`;g.fillText(b.forced?'PULLED OVER!':'BRIBE RAY',cx,y);
  g.fillStyle='#fff';g.font=`700 ${FS(16)}px Archivo,sans-serif`;
  const sub=b.phase==='show'?'Watch the BLU-RAY. Ray only takes Blu-RAY. (It has his name on it.)':b.phase==='shuffle'?'Keep your eye on the Blu-ray...':b.phase==='pick'?(isTouch?'TAP the Blu-ray!':'Click it, press 1 / 2 / 3, or ← → and SPACE'):'';
  wrap(g,sub,VW-40).forEach((l,i)=>g.fillText(l,cx,y+30+i*FS(16)*1.25));
  drawFace(g,'ray',cx,y+110,clamp(VW*0.2,70,120));
  const label={blu:'BLU-RAY',dvd:'DVD',code:'DIGITAL CODE'},col={blu:'#1d5fd1',dvd:'#c9ced6',code:'#7ac17a'};
  for(let i=0;i<3;i++){
    let sx=b.pos[i];let lift=0;
    if(b.phase==='shuffle'&&b.pair&&(i===b.pair.findIndex?true:true)){const k=Math.min(1,b.t/b.swapDur);const f=b.from[i],tpos=b.pos[i];if(f!==tpos){const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;sx=f+(tpos-f)*e;lift=Math.sin(k*Math.PI)*(f<tpos?-1:1)*L.h*0.25}}
    const x=L.x0+sx*L.gap,yy=L.y+lift;const open=b.phase==='show'||b.phase==='result';const it=b.items[i];
    g.save();g.translate(x,yy);
    if(open){g.fillStyle=col[it];rr(g,-L.w/2,-L.h/2,L.w,L.h,10);g.fill();
      g.fillStyle=it==='blu'?'#9fd0ff':it==='dvd'?'#eef1f5':'#d8f5d8';g.beginPath();g.arc(0,-L.h*0.08,L.w*0.32,0,7);g.fill();g.fillStyle=col[it];g.beginPath();g.arc(0,-L.h*0.08,L.w*0.08,0,7);g.fill();
      g.fillStyle=it==='dvd'?'#222':'#fff';g.font=`800 ${clamp(L.w*0.15,11,17)}px Archivo,sans-serif`;g.fillText(label[it],0,L.h*0.38)}
    else{g.fillStyle='#14161a';rr(g,-L.w/2,-L.h/2,L.w,L.h,10);g.fill();g.strokeStyle='#6fb7ff';g.lineWidth=2;g.stroke();
      g.fillStyle='#6fb7ff';g.font=`800 ${clamp(L.w*0.14,10,16)}px Archivo,sans-serif`;g.fillText('COMBO',0,-6);g.fillText('PACK',0,14)}
    if(b.phase==='pick'&&!isTouch&&sx===b.sel){g.strokeStyle='#ffd23f';g.lineWidth=4;rr(g,-L.w/2-6,-L.h/2-6,L.w+12,L.h+12,14);g.stroke()}
    if(b.phase==='result'&&b.picked===b.pos[i]){g.strokeStyle=b.res==='blu'?'#7CFF8A':'#ff6b6b';g.lineWidth=5;rr(g,-L.w/2-7,-L.h/2-7,L.w+14,L.h+14,14);g.stroke()}
    g.fillStyle='rgba(255,255,255,.6)';g.font=`800 ${FS(14)}px Archivo,sans-serif`;if(b.phase==='pick')g.fillText(String(sx+1),0,L.h/2+24);
    g.restore()}
  if(b.phase==='result'){g.font=`400 ${clamp(VW/12,24,40)}px "Archivo Black",Archivo,sans-serif`;g.fillStyle=b.res==='blu'?'#7CFF8A':'#ff6b6b';
    g.fillText(b.res==='blu'?'BLU-RAY! DEAL.':b.res==='slow'?'TOO SLOW':b.res==='dvd'?'THAT\'S A DVD':'EXPIRED CODE',cx,L.y+L.h/2+70);
    if(b.quote){const qf=FS(19);g.font=`700 ${qf}px Archivo,sans-serif`;const ql=wrap(g,'RAY: '+b.quote,Math.min(VW-48,560));const qh=ql.length*qf*1.3+22,qy=L.y+L.h/2+96;
      g.fillStyle='#fbfaf5';rr(g,cx-Math.min(VW-32,590)/2,qy,Math.min(VW-32,590),qh,14);g.fill();g.fillStyle='#122';ql.forEach((l,i)=>g.fillText(l,cx,qy+11+qf+i*qf*1.3));
      if(b.t>1.2){g.fillStyle='#6fb7ff';g.font=`800 ${FS(15)}px Archivo,sans-serif`;g.fillText(isTouch?'TAP TO CONTINUE ▶':'SPACE TO CONTINUE ▶',cx,qy+qh+28)}}}
  if(b.phase==='pick'){const tl=Math.max(0,7-b.t);g.fillStyle='rgba(255,255,255,.15)';rr(g,cx-100,L.y+L.h/2+50,200,8,4);g.fill();g.fillStyle='#ffd23f';rr(g,cx-100,L.y+L.h/2+50,200*tl/7,8,4);g.fill()}
}
function drawMini(g){
  const m=game.mini;
  g.fillStyle='rgba(6,22,26,.86)';g.fillRect(0,0,VW,VH);
  const cx=VW/2,W=Math.min(VW-40,440);let y=SAFE.t+60;
  g.textAlign='center';g.fillStyle='#9fe8f0';g.font=`400 ${clamp(VW/13,22,40)}px "Archivo Black",Archivo,sans-serif`;g.fillText(m.fast?'INSTALLATION MODE':'INSTALLING...',cx,y);
  g.font='700 14px Archivo,sans-serif';g.fillStyle='#cfeff3';g.fillText(m.inhale?'*inhales deeply through nose*':'*exhales slowly through nose*',cx,y+24);
  drawFace(g,'dad',cx,y+80,70);
  // windshield frame graphic
  const fy=y+140,fw=Math.min(W,320),fh=120;
  g.fillStyle='#2a2f36';rr(g,cx-fw/2,fy,fw,fh,24);g.fill();
  g.fillStyle='#0d1114';rr(g,cx-fw/2+14,fy+14,fw-28,fh-28,16);g.fill();
  const steps=['CUT OUT THE OLD URETHANE','RUN THE BEAD','SET THE GLASS','DONE'];
  if(m.step===0&&m.gag){const gg=m.gag;g.save();g.textAlign='center';g.font='800 13px Archivo,sans-serif';let ly=fy+30;
    for(let i=0;i<gg.length;i+=2){g.fillStyle=gg[i]==='DAD'?'#9fe8f0':'#ffd23f';const ls=wrap(g,gg[i]+': '+gg[i+1],fw-50);for(const l of ls){g.fillText(l,cx,ly);ly+=16}ly+=3}g.restore()}
  if(m.step===0){g.strokeStyle='#ffd23f';g.lineWidth=4;g.setLineDash([6,6]);rr(g,cx-fw/2+14,fy+14,fw-28,fh-28,16);g.stroke();g.setLineDash([]);
    // cutter follows the windshield's actual (rounded-rectangle) outline; the cut part turns dark
    const RX=cx-fw/2+14,RY=fy+14,RW=fw-28,RH=fh-28,RR=16;const u=Math.min(1,m.prog/100);
    const pts=[];for(let i=0;i<=120;i++){if(i/120>u)break;pts.push(rrPoint(RX,RY,RW,RH,RR,i/120))}const tip=rrPoint(RX,RY,RW,RH,RR,u);pts.push(tip);
    g.strokeStyle='#1a1a1a';g.lineWidth=7;g.lineCap='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5;g.stroke();
    // the cold knife: handle + blade pointing along the cut
    const nx=rrPoint(RX,RY,RW,RH,RR,Math.min(1,u+0.01)),a=Math.atan2(nx.y-tip.y,nx.x-tip.x)||0;
    g.save();g.translate(tip.x,tip.y);g.rotate(a);g.fillStyle='#e6e9ee';g.fillRect(-2,-3,16,6);g.fillStyle='#ff5a1f';rr(g,-22,-5,20,10,4);g.fill();g.restore();
    if(m.prog>0&&Math.random()<0.5){g.fillStyle='rgba(30,30,30,.6)';g.fillRect(tip.x+rnd(-6,6),tip.y+rnd(-6,6),3,3)}}
  if(m.step>=1){g.strokeStyle='#111';g.lineWidth=6;rr(g,cx-fw/2+14,fy+14,fw-28,fh-28,16);g.stroke();
    g.strokeStyle='#333';g.lineWidth=5;g.setLineDash([2,3]);rr(g,cx-fw/2+16,fy+16,fw-32,fh-32,14);g.stroke();g.setLineDash([])}
  if(m.step>=2){const drop=m.step===2?(1-m.needle)*-40:0;const gr=g.createLinearGradient(0,fy,0,fy+fh);gr.addColorStop(0,'#a9e1f2');gr.addColorStop(1,'#5d9fc0');g.fillStyle=gr;g.globalAlpha=0.9;rr(g,cx-fw/2+16,fy+16+drop,fw-32,fh-32,14);g.fill();g.globalAlpha=1;
    g.fillStyle='#ccc';g.beginPath();g.arc(cx-40,fy+fh/2+drop,12,0,7);g.arc(cx+40,fy+fh/2+drop,12,0,7);g.fill()}
  y=fy+fh+34;
  g.fillStyle='#fff';g.font='800 16px Archivo,sans-serif';g.fillText(`STEP ${Math.min(3,m.step+1)}/3 · ${steps[m.step]}`,cx,y);
  y+=16;
  const bw=Math.min(W,360),bx=cx-bw/2;
  if(m.step===0){g.fillStyle='rgba(255,255,255,.15)';rr(g,bx,y,bw,22,11);g.fill();g.fillStyle='#ffd23f';rr(g,bx,y,bw*Math.min(1,m.prog/100),22,11);g.fill();
    g.fillStyle='#cfeff3';g.font='700 14px Archivo,sans-serif';g.fillText(isTouch?'TAP AS FAST AS YOU CAN!':'MASH SPACE!',cx,y+48)}
  else if(m.step<=2){const zw=(m.step===1?0.2:0.14)*(m.fast?2.2:1);
    g.fillStyle='rgba(255,255,255,.15)';rr(g,bx,y,bw,22,11);g.fill();
    g.fillStyle='rgba(124,255,138,.45)';g.fillRect(bx+bw*(m.zone-zw/2),y,bw*zw,22);g.fillStyle='#7CFF8A';g.fillRect(bx+bw*(m.zone-zw/8),y,bw*zw/4,22);
    g.fillStyle='#fff';g.fillRect(bx+bw*m.needle-3,y-6,6,34);
    if(m.wait>0){g.fillStyle='rgba(6,22,26,.6)';rr(g,bx,y-8,bw,38,11);g.fill();g.fillStyle='#ffd23f';g.font='800 15px Archivo,sans-serif';g.fillText('HANDS OFF... GET READY',cx,y+16);
      g.fillStyle='rgba(255,255,255,.2)';rr(g,bx+bw*0.2,y+36,bw*0.6,6,3);g.fill();g.fillStyle='#ffd23f';rr(g,bx+bw*0.2,y+36,bw*0.6*(1-m.wait/m.waitMax),6,3);g.fill()}
    else if(m.goT>0){g.fillStyle='#7CFF8A';g.font='400 22px "Archivo Black",Archivo,sans-serif';g.fillText('GO!',cx,y+52)}
    else{g.fillStyle='#cfeff3';g.font='700 14px Archivo,sans-serif';g.fillText(isTouch?'TAP when the line is in the green':'SPACE when the line is in the green',cx,y+48)}}
  if(m.msgT>0&&m.msg){g.font=`400 28px "Archivo Black",Archivo,sans-serif`;g.fillStyle=m.msg==='PERFECT'||m.msg==='Clean cut!'?'#7CFF8A':'#ffd23f';g.fillText(m.msg,cx,y+90)}
  g.font='700 12px Archivo,sans-serif';g.fillStyle='rgba(255,255,255,.6)';g.fillText(`${m.job.legit?'Storm claim':'Insurance claim'} · ${CARTYPES[m.job.car.type].name} · up to $${m.job.pay}${m.fast?' x1.5':''}`,cx,VH-SAFE.b-30);
}
function drawMuffin(g){
  const m=game.muffin,cx=VW/2;
  g.fillStyle='rgba(60,12,6,.9)';g.fillRect(0,0,VW,VH);
  let y=SAFE.t+56;g.textAlign='center';
  g.fillStyle='#ff8a3d';g.font=`400 ${clamp(VW/12,22,40)}px "Archivo Black",Archivo,sans-serif`;g.fillText("EMILY'S HOT MUFFIN DARE",cx,y,VW-20);
  g.fillStyle='#ffd7c2';g.font='700 14px Archivo,sans-serif';g.fillText('Ghost pepper · Carolina reaper · "a little cinnamon"',cx,y+24,VW-20);
  // dad face, getting redder
  const heat=m.spice/100;
  g.save();drawFace(g,'dad',cx-70,y+92,80);g.globalAlpha=heat*0.6;g.fillStyle='#ff2a00';rr(g,cx-110,y+52,80,80,14);g.fill();g.restore();
  if(heat>0.4){g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<3;i++){const ph=(game.t*1.5+i/3)%1;g.beginPath();g.arc(cx-80+i*10,y+40-ph*30,3+ph*6,0,7);g.fill()}}
  drawFace(g,'emily',cx+70,y+92,80);
  // muffin
  const my=y+220,r=60;
  g.fillStyle='#b5651d';g.beginPath();g.moveTo(cx-r*0.8,my);g.lineTo(cx+r*0.8,my);g.lineTo(cx+r*0.6,my+60);g.lineTo(cx-r*0.6,my+60);g.fill();
  g.strokeStyle='#8a4a12';g.lineWidth=2;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(cx+i*14,my);g.lineTo(cx+i*11,my+60);g.stroke()}
  const left=1-m.eaten/100;
  if(left>0){g.fillStyle='#c0392b';g.beginPath();g.ellipse(cx,my,r,r*0.75*left+6,0,Math.PI,0);g.fill();g.fillStyle='#e74c3c';for(let i=0;i<8;i++){g.beginPath();g.arc(cx-40+i*11,my-10-Math.sin(i)*12*left,4,0,7);g.fill()}
    // bite marks
    g.fillStyle='rgba(60,12,6,1)';for(let i=0;i<Math.floor(m.eaten/12);i++){g.beginPath();g.arc(cx+r-6-i*4,my-r*0.5*left+i*3,10,0,7);g.fill()}}
  y=my+92;
  const bw=Math.min(VW-50,360),bx=cx-bw/2;
  g.fillStyle='#fff';g.font='800 13px Archivo,sans-serif';g.textAlign='left';g.fillText('MUFFIN EATEN',bx,y);g.textAlign='right';const tl=Math.max(0,MUFFIN_LIMIT-m.t);g.fillStyle=tl<2&&!m.done&&Math.sin(game.t*16)>0?'#ff2a00':'#fff';g.fillText(m.done?m.t.toFixed(1)+'s':tl.toFixed(1)+'s LEFT',bx+bw,y);g.fillStyle='#fff';
  g.fillStyle='rgba(255,255,255,.15)';rr(g,bx,y+6,bw,16,8);g.fill();g.fillStyle='#ffd23f';rr(g,bx,y+6,bw*m.eaten/100,16,8);g.fill();
  y+=44;g.fillStyle=heat>0.75&&Math.sin(game.t*20)>0?'#ff2a00':'#fff';g.textAlign='left';g.fillText('SPICE',bx,y);
  g.fillStyle='rgba(255,255,255,.15)';rr(g,bx,y+6,bw,16,8);g.fill();const gr=g.createLinearGradient(bx,0,bx+bw,0);gr.addColorStop(0,'#ffb020');gr.addColorStop(1,'#ff1a00');g.fillStyle=gr;rr(g,bx,y+6,bw*Math.min(1,heat),16,8);g.fill();
  g.textAlign='center';
  if(!m.done){g.fillStyle='#ffd7c2';g.font='800 15px Archivo,sans-serif';g.fillText((isTouch?'TAP':'Tap SPACE')+' to take bites. Finish in '+MUFFIN_LIMIT+' seconds,',cx,y+50,VW-20);g.fillText('but too fast and the spice wins!',cx,y+70,VW-20)}
  else if(m.res==='win'){
    // the check
    const w=Math.min(VW-30,380),h=150,x=cx-w/2,ty=Math.min(y+36,VH-h-SAFE.b-20);
    g.fillStyle='#e9f3e1';rr(g,x,ty,w,h,6);g.fill();g.strokeStyle='#6a8f5a';g.lineWidth=2;g.strokeRect(x+6,ty+6,w-12,h-12);
    g.fillStyle='#2e4a24';g.textAlign='left';g.font='800 11px Archivo,sans-serif';g.fillText('BANK OF MUFFINS',x+16,ty+24);g.textAlign='right';g.fillText('No. 0042',x+w-16,ty+24);
    g.textAlign='left';g.font='700 12px Archivo,sans-serif';g.fillText('PAY TO THE ORDER OF:  DAD',x+16,ty+50);
    g.font='400 '+clamp(w/16,16,24)+'px "Archivo Black",Archivo,sans-serif';g.fillStyle='#c0392b';g.fillText('ONE (1) HOT MUFFIN SHOVE',x+16,ty+82,w-32);
    g.fillStyle='#2e4a24';g.font='700 11px Archivo,sans-serif';g.fillText('MEMO: '+m.t.toFixed(1)+'s'+(m.record?'  · NEW RECORD!':'  · record '+m.best.toFixed(1)+'s'),x+16,ty+h-20);
    g.textAlign='right';g.font='italic 700 16px Georgia,serif';g.fillText('Emily',x+w-20,ty+h-20);g.textAlign='center';
  }else{g.fillStyle='#ffd7c2';g.font='400 26px "Archivo Black",Archivo,sans-serif';g.fillText(m.res==='fail'?'TOO SPICY!':'TOO SLOW!',cx,y+60);g.font='700 14px Archivo,sans-serif';g.fillText('Dad drinks an entire gallon of milk.',cx,y+84)}
}
function drawDialog(g){
  const d=game.dialog[0];game.dlgT=(game.dlgT||0)+1/60;
  const W=Math.min(VW-20,720),x=VW/2-W/2;const tf=clamp(Math.min(VW,VH)/18,19,30);const face=clamp(Math.min(VW,VH)*0.2,72,130);
  g.font=`600 ${tf}px Archivo,sans-serif`;const nl=wrap(g,d.text,W-36).length;
  const H=Math.max(VH*(VW>VH?0.5:0.44),face+40+nl*tf*1.3+46);const y=VH-SAFE.b-H-(isTouch?12:18);
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,0,VW,VH);
  g.fillStyle='#fbfaf5';rr(g,x,y,W,H,20);g.fill();g.strokeStyle='#127a84';g.lineWidth=5;g.stroke();
  drawFace(g,d.who,x+18+face/2,y+16+face/2,face);
  const names={dad:'DAD',skip:'CHARLIE',staff:'BINO (MOM, RECEPTIONIST)',emily:'EMILY (DAD\'S DAUGHTER)',doug:'DOUG THE STAPLER',customer:'CUSTOMER',phone:'PHONE',tip:'HOW TO PLAY',note:'NICE!',cabana:'CABANA GUY (WITH A FERN)',dolphin:'A DOLPHIN',ray:'RAY (DAD\'S SON, A COP)'};
  g.fillStyle='#127a84';const nf=clamp(tf*1.05,18,30);g.font=`400 ${nf}px "Archivo Black",Archivo,sans-serif`;g.textAlign='left';
  const nlines=wrap(g,names[d.who]||'',W-face-50);nlines.forEach((l,i)=>g.fillText(l,x+face+32,y+16+face/2+nf*0.35-(nlines.length-1)*nf*0.55+i*nf*1.1));
  g.fillStyle='#122';g.font=`600 ${tf}px Archivo,sans-serif`;
  const shown=d.text.slice(0,Math.floor(game.dlgT*70));const lines=wrap(g,shown,W-36);lines.forEach((l,i)=>g.fillText(l,x+18,y+face+30+tf+i*tf*1.3));
  g.fillStyle='#127a84';g.font=`800 ${clamp(tf*0.75,14,20)}px Archivo,sans-serif`;g.textAlign='right';g.fillText((isTouch?'TAP':'SPACE')+' ▶',x+W-18,y+H-14);
}
