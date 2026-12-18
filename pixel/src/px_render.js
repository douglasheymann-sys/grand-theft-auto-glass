// ===== PIXEL EDITION: low-res render pipeline + pixel-style UI =====
// The world is drawn into a small canvas (1 pixel = 2 world units) and blown up with
// nearest-neighbour scaling, so every sprite, tile and effect shares one pixel grid.
const LO={c:null,g:null};
function loCtx(w,h){if(!LO.c){[LO.c,LO.g]=qmk(w,h)}if(LO.c.width<w||LO.c.height<h){LO.c.width=Math.max(w,LO.c.width);LO.c.height=Math.max(h,LO.c.height)}LO.g.imageSmoothingEnabled=false;return LO.g}
function pxScale(){return clamp(Math.round(Math.min(VW,VH)/190*4)/4,2,3.5)}
// begin/end a low-res pass for code that draws in screen space (used by the ending)
function pxBegin(g,ps){const Wl=Math.ceil(VW/ps)+2,Hl=Math.ceil(VH/ps)+2;const lg=loCtx(Wl,Hl);lg.setTransform(1,0,0,1,0,0);lg.clearRect(0,0,Wl,Hl);lg.setTransform(1/ps,0,0,1/ps,0,0);lg._ps=ps;lg._Wl=Wl;lg._Hl=Hl;lg._main=g;return lg}
function pxEnd(lg){const g=lg._main,ps=lg._ps;g.save();g.imageSmoothingEnabled=false;g.drawImage(LO.c,0,0,lg._Wl,lg._Hl,0,0,lg._Wl*ps,lg._Hl*ps);g.restore();return g}

// stepped "pixel" corners instead of rounded ones, everywhere in the UI
function rr(g,x,y,w,h,r){g.beginPath();if(w<=0.5||h<=0.5)return;if(w<6||h<6||r<2){g.rect(x,y,w,h);return}const s=Math.max(1,Math.round(Math.min(r/2.4,w/5,h/5)));const a=x,b=y,c=x+w,d=y+h;g.beginPath();
  g.moveTo(a+2*s,b);g.lineTo(c-2*s,b);g.lineTo(c-2*s,b+s);g.lineTo(c-s,b+s);g.lineTo(c-s,b+2*s);g.lineTo(c,b+2*s);g.lineTo(c,d-2*s);g.lineTo(c-s,d-2*s);g.lineTo(c-s,d-s);g.lineTo(c-2*s,d-s);g.lineTo(c-2*s,d);
  g.lineTo(a+2*s,d);g.lineTo(a+2*s,d-s);g.lineTo(a+s,d-s);g.lineTo(a+s,d-2*s);g.lineTo(a,d-2*s);g.lineTo(a,b+2*s);g.lineTo(a+s,b+2*s);g.lineTo(a+s,b+s);g.lineTo(a+2*s,b+s);g.closePath()}

// ---------- world-space pixel props ----------
const QPIN=new Map();
function qPin(col,icon){const k=col+icon;if(QPIN.has(k))return QPIN.get(k);const[c,q]=qmk(13,17);qE(q,6,6,6,6,col);qR(q,4,11,5,2,col);qR(q,5,13,3,2,col);qP(q,6,15,col);qE(q,4,4,2,1,qsh(col,.45));
  const tw=qTW3(icon);qT3(q,icon,6-(tw>>1),4,'#14121c');const o=qOut(c,'#14121c');QPIN.set(k,o);return o}
function drawMarker(g,x,y,col,icon){const b=Math.round(Math.sin(game.t*5)*2);const im=qPin(col,icon);g.drawImage(im,Math.round(x/ART)*ART-im.width,Math.round(y/ART)*ART-34-im.height*ART/2+b*ART,im.width*ART,im.height*ART)}
const QCOMBO=(()=>{const[c,q]=qmk(7,9);qR(q,0,0,7,9,'#1d5fd1');qR(q,0,0,7,2,'#ffffff');qR(q,1,3,5,4,'#2f74e6');qE(q,3,5,1,1,'#9fd0ff');qR(q,6,1,1,8,'#123f96');return qOut(c,'#0b1633')})();
function qSpark(g,x,y,a,col='#ffffff'){const X=Math.round(x/ART)*ART,Y=Math.round(y/ART)*ART;g.globalAlpha=a;g.fillStyle=col;g.fillRect(X-ART,Y,3*ART,ART);g.fillRect(X,Y-ART,ART,3*ART);if(a>0.6){g.fillRect(X-2*ART,Y,ART,ART);g.fillRect(X+2*ART,Y,ART,ART);g.fillRect(X,Y-2*ART,ART,ART);g.fillRect(X,Y+2*ART,ART,ART)}g.globalAlpha=1}
function qRing(g,x,y,rx,ry,col){g.fillStyle=col;const n=Math.max(16,Math.round(rx*0.9));for(let i=0;i<n;i++){if(i%3===2)continue;const a=i/n*Math.PI*2+game.t*1.5;g.fillRect(Math.round((x+Math.cos(a)*rx)/ART)*ART,Math.round((y+Math.sin(a)*ry)/ART)*ART,ART,ART)}}

function render(){
  const g=ctx;g.setTransform(DPR,0,0,DPR,0,0);g.imageSmoothingEnabled=false;
  if(game.state==='ending'&&END){drawEnding(g);return}
  const me=activeP();const pp=me?posOf(me):{x:shop.door.x,y:shop.door.y};
  // camera: fixed pixel size, zooms out a little at speed
  const base=pxScale()/ART;
  const spd=me&&me.car?carSpeed(me.car):0;
  const tz=base*(1-clamp(spd/300,0,1)*0.22);
  game.zoom=lerp(game.zoom||tz,tz,0.04);
  const look=me&&me.car?0.6:0;
  let tx=pp.x+(me&&me.car?clamp(me.car.vx*look,-170,170):0),ty=pp.y+(me&&me.car?clamp(me.car.vy*look,-210,210):0);
  if(game.state==='dialog'&&game.dialog[0]&&game.dialog[0].cam){const cf=game.dialog[0].cam;const ct=typeof cf==='function'?cf():cf;if(ct){tx=ct.x;ty=ct.y}}
  if(game.state==='dialog')ty+=VH*0.22/(game.zoom||1);
  const cl=game.state==='title'?0.02:game.state==='dialog'?0.07:0.12;game.camX=lerp(game.camX,tx,cl);game.camY=lerp(game.camY,ty,cl);
  const Z=game.zoom,ps=Z*ART;let sx=0,sy=0;if(game.shake>0){sx=rnd(-game.shake,game.shake);sy=rnd(-game.shake,game.shake);game.shake*=0.88;if(game.shake<0.3)game.shake=0}
  // ---- low-res world pass ----
  const Wl=Math.ceil(VW/ps)+3,Hl=Math.ceil(VH/ps)+3;const lg=loCtx(Wl,Hl);
  lg.setTransform(1,0,0,1,0,0);lg.fillStyle='#2a4a2a';lg.fillRect(0,0,Wl,Hl);
  const cax=game.camX/ART,cay=game.camY/ART,ix=Math.floor(cax),iy=Math.floor(cay),ox=Math.floor(Wl/2)-ix,oy=Math.floor(Hl/2)-iy;
  lg.setTransform(1/ART,0,0,1/ART,ox,oy);
  const vx0=game.camX-VW/2/Z-40,vy0=game.camY-VH/2/Z-40,vx1=game.camX+VW/2/Z+40,vy1=game.camY+VH/2/Z+40;
  const CS=CH*T;
  for(let cy=Math.max(0,Math.floor(vy0/CS));cy<=Math.min(Math.ceil(MH/CH)-1,Math.floor(vy1/CS));cy++)
    for(let cx=Math.max(0,Math.floor(vx0/CS));cx<=Math.min(Math.ceil(MW/CH)-1,Math.floor(vx1/CS));cx++)
      lg.drawImage(drawChunk(cx,cy),cx*CS,cy*CS,CS,CS);
  const vis=o=>o.x>vx0-60&&o.x<vx1+60&&o.y>vy0-60&&o.y<vy1+60;
  // water shimmer
  for(let i=0;i<40;i++){const wx=Math.floor(vx0/T)+Math.floor(noise2(i,3)*((vx1-vx0)/T)),wy=Math.floor(vy0/T)+Math.floor(noise2(i,8)*((vy1-vy0)/T));if(getG(wx,wy)!==WAT)continue;const ph=(game.t*0.7+noise2(i,5))%1;lg.fillStyle=`rgba(210,245,255,${0.7*Math.sin(ph*Math.PI)})`;lg.fillRect(wx*T+Math.round(noise2(i,9)*12)*ART,wy*T+Math.round(noise2(i,11)*14)*ART,6*ART,ART)}
  if(gps&&game.state==='play'){lg.save();lg.lineCap='square';lg.lineJoin='miter';lg.beginPath();gps.forEach((p,i)=>i?lg.lineTo(p.x,p.y):lg.moveTo(p.x,p.y));
    lg.strokeStyle='rgba(0,0,0,.25)';lg.lineWidth=10;lg.stroke();lg.strokeStyle='#ffd23f';lg.lineWidth=4;lg.setLineDash([12,12]);lg.lineDashOffset=-Math.floor(game.t*30)*2;lg.stroke();lg.restore()}
  if(P.skip&&P.skip.carry&&game.active==='skip'){qRing(lg,shop.drop.x,shop.drop.y,shop.drop.r+Math.sin(game.t*5)*5,shop.drop.r+Math.sin(game.t*5)*5,'#ffd23f')}
  for(const c of combos){if(!vis(c))continue;const b=Math.round(Math.sin(game.t*4+c.t));lg.fillStyle='rgba(0,0,0,.25)';lg.fillRect(Math.round(c.x/ART)*ART-6,Math.round(c.y/ART)*ART+6,16,6);lg.drawImage(QCOMBO,Math.round(c.x/ART)*ART-9,Math.round(c.y/ART)*ART-12+b*ART,QCOMBO.width*ART,QCOMBO.height*ART);qSpark(lg,c.x+8,c.y-14+b*ART,0.5+0.5*Math.sin(game.t*6+c.t),'#cfe6ff')}
  // sprites, depth-sorted
  const L=[];
  for(const p of peds)if(!p.dead&&vis(p)&&!(p.kind==='staff'&&(tornado||game.binoCam>0)))L.push([p.y+8,()=>drawPerson(lg,p)]);
  for(const c of cars)if(!c.dead&&vis(c))L.push([c.y+Math.abs(Math.sin(c.a))*c.L*0.3,()=>drawCar(lg,c)]);
  if(P.doug&&vis(P.doug))L.push([P.doug.y+12,()=>drawDoug(lg,P.doug)]);
  if(P.staff&&vis(P.staff))L.push([P.staff.y+14,()=>drawDesk(lg,P.staff)]);
  for(const q of [P.skip,P.dad])if(q&&!q.car)L.push([q.y+8,()=>drawPerson(lg,q,{cups:q.id==='dad'})]);
  L.sort((a,b)=>a[0]-b[0]);for(const o of L)o[1]();
  // glints on stealable cars near Charlie
  if(game.active==='skip'&&!P.skip.car&&P.skip.carry<3){for(const c of cars){if(c.driver||!c.windshield||c.isVan||c.isSkip||c.type==='cart'||c.type==='beige'||c.dead)continue;if(dist(c,P.skip)>260)continue;const f=carFront(c);qSpark(lg,f.x,f.y,0.45+0.45*Math.sin(game.t*4+c.id))}}
  if(P.skip&&P.skip.pry>0&&P.skip.pryCar){const f=carFront(P.skip.pryCar);const X=Math.round(f.x/ART)*ART,Y=Math.round(f.y/ART)*ART;lg.fillStyle='#14121c';lg.fillRect(X-24,Y-32,48,10);lg.fillStyle='#3a3546';lg.fillRect(X-22,Y-30,44,6);lg.fillStyle='#ff5a1f';lg.fillRect(X-22,Y-30,Math.round(22*P.skip.pry)*2,6);lg.fillStyle='#ffb08a';lg.fillRect(X-22,Y-30,Math.round(22*P.skip.pry)*2,2)}
  for(const j of jobs){const c=j.car;if(vis(c))drawMarker(lg,c.x,c.y,j.legit?'#ffd23f':'#7fc4d6','$')}
  if(game.errand){const e=game.errand;drawMarker(lg,e.x,e.y,'#ff8fc0','B')}
  if(game.active==='dad'&&P.dad&&!P.dad.car&&dist(P.van,P.dad)>120)drawMarker(lg,P.van.x,P.van.y,'#ffffff','V');
  for(const p of parts){const a=1-p.t/p.life;if(a<=0)continue;const X=Math.round(p.x/ART)*ART,Y=Math.round(p.y/ART)*ART;
    if(p.k==='glass'){lg.globalAlpha=Math.min(1,a*1.5);lg.fillStyle=(Math.floor(p.r*3)%2)?'#bfe9f7':'#ffffff';lg.fillRect(X,Y,ART*2,ART)}
    else if(p.k==='puff'){lg.globalAlpha=a*0.6;const r=Math.round(p.s*(1.5-a*0.5)/ART);lg.fillStyle=p.col+'1)';lg.fillRect(X-r*ART,Y-(r-1)*ART,(2*r+1)*ART,(2*r-1)*ART);lg.fillRect(X-(r-1)*ART,Y-r*ART,(2*r-1)*ART,(2*r+1)*ART)}
    else if(p.k==='debris'){lg.globalAlpha=a;lg.fillStyle=p.col;lg.fillRect(X-ART,Y-ART,ART*3,ART*2)}}
  lg.globalAlpha=1;
  if(tornado)drawTornado(lg,tornado);
  if(me&&game.state==='play'){const o=posOf(me);const r=me.car?me.car.L*0.62:15;qRing(lg,o.x,o.y+(me.car?0:6),r,me.car?r:r*0.55,game.active==='dad'?'#9fe8f0':'#ffa870')}
  // ---- blow it up ----
  g.save();g.imageSmoothingEnabled=false;const dx=VW/2-(ox+cax)*ps+sx,dy=VH/2-(oy+cay)*ps+sy;g.drawImage(LO.c,0,0,Wl,Hl,dx,dy,Wl*ps,Hl*ps);g.restore();
  const S2=(x,y)=>({x:(x-game.camX)*Z+VW/2+sx,y:(y-game.camY)*Z+VH/2+sy});
  // labels and floaters, crisp in screen space
  if(game.errand&&vis(game.errand)){const s=S2(game.errand.x,game.errand.y);pxText(g,game.errand.E.name.toUpperCase(),s.x,s.y+26*Z,FS(12),'#ffffff')}
  for(const f of floaters){g.globalAlpha=Math.max(0,1-f.t/1.6);const s=S2(f.x,f.y-f.t*30);pxText(g,f.text,s.x,s.y,FS(17),f.col)}g.globalAlpha=1;
  // Charlie's break: the whole game goes on the trip with him
  game.trip=lerp(game.trip||0,game.onBreak&&game.active==='skip'&&game.state==='play'?1:0,game.onBreak?0.025:0.01);
  if(game.trip>0.01)drawTrip(g,Z);
  {const cv=g.canvas;game.tripHue=((game.tripHue||0)+game.trip*2.2)%360;const tf=game.trip>0.02?`hue-rotate(${Math.round(game.tripHue)}deg) saturate(${(1+game.trip*1.8).toFixed(2)}) contrast(${(1+game.trip*0.15).toFixed(2)})`:'';if(cv._tf!==tf){cv._tf=tf;cv.style.filter=tf}
    const tr=game.trip>0.02?`rotate(${(Math.sin(game.t*1.3)*1.6*game.trip).toFixed(2)}deg) skewX(${(Math.sin(game.t*2.1)*4*game.trip).toFixed(2)}deg) scale(${(1+game.trip*(0.12+0.02*Math.sin(game.t*3))).toFixed(3)})`:'';if(cv._tr!==tr){cv._tr=tr;cv.style.transform=tr}}
  for(const b of bubbles){if(b.t<0)continue;const e=b.e;const o=e.car?e.car:e;if(!vis(o))continue;const s=S2(o.x,o.y);const a=Math.min(1,(b.dur-b.t)*3,b.t*8);drawBubble(g,s.x,s.y-(e.car?16:22)*Z,b.text,a)}
  if(game.imode>0){g.fillStyle='rgba(20,80,100,.28)';g.fillRect(0,0,VW,VH);const k=Math.max(6,Math.round(Math.min(VW,VH)*0.05/4)*4);g.fillStyle='rgba(10,50,64,.55)';g.fillRect(0,0,VW,k);g.fillRect(0,VH-k,VW,k);g.fillRect(0,0,k,VH);g.fillRect(VW-k,0,k,VH)}
  if(tornado){const k=Math.max(0.35,tornado.drop||0);g.fillStyle=`rgba(25,35,45,${0.28*k})`;g.fillRect(0,0,VW,VH);g.fillStyle=`rgba(200,215,230,${0.45*k})`;const u=Math.max(2,Math.round(ps));
    for(let i=0;i<70;i++){const x=(noise2(i,1)*VW+game.t*520*(0.8+noise2(i,2)))%(VW+60)-30,y=(noise2(i,3)*VH+game.t*900*(0.8+noise2(i,4)))%(VH+40)-20;for(let k2=0;k2<4;k2++)g.fillRect(Math.round((x-k2*2)/u)*u,Math.round((y+k2*4)/u)*u,u,u)}}
  if(game.fade>0){const a=Math.min(1,game.fade>2?(2.6-game.fade)*3:game.fade/0.8);g.fillStyle=`rgba(255,143,192,${0.92*a})`;g.fillRect(0,0,VW,VH);}
  if(game.state!=='title'){const k=hudK(),ow=VW,oh=VH;VW=ow/k;VH=oh/k;g.save();g.scale(k,k);try{drawHUD(g)}finally{g.restore();VW=ow;VH=oh}}
}
function pxText(g,t,x,y,size,col){g.font=`400 ${size}px "Archivo Black",Archivo,sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=Math.max(3,size/4);g.lineJoin='miter';g.strokeStyle='#14121c';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}

// ---------- pixel UI pieces ----------
function pxBox(g,x,y,w,h,bg='#1d1a33',bd='#fff8e7',u=3){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  g.fillStyle='#0e0c1a';g.fillRect(x-u,y-2*u,w+2*u,h+4*u);g.fillRect(x-2*u,y-u,w+4*u,h+2*u);
  g.fillStyle=bd;g.fillRect(x,y-u,w,h+2*u);g.fillRect(x-u,y,w+2*u,h);
  g.fillStyle=bg;g.fillRect(x+u,y,w-2*u,h);g.fillRect(x,y+u,w,h-2*u)}
function drawFace(g,who,x,y,s,talk){const im=qPortrait(who,talk);const z=s/48;const w=s;g.save();g.imageSmoothingEnabled=false;
  const u=Math.max(2,Math.round(s/30));g.fillStyle='#0e0c1a';g.fillRect(x-w/2-u*2,y-w/2-u*2,w+u*4,w+u*4);g.fillStyle='#fff8e7';g.fillRect(x-w/2-u,y-w/2-u,w+u*2,w+u*2);
  g.drawImage(im,x-w/2,y-w/2,w,w);
  if(who==='dad'&&game.imode>0){g.fillStyle='rgba(255,255,255,.7)';const ph=(game.t*1.4)%1;const pz=z*(1+ph*2);g.fillRect(x-4*z-ph*8*z,y+10*z+ph*6*z,pz*2,pz*2);g.fillRect(x+2*z+ph*8*z,y+10*z+ph*6*z,pz*2,pz*2)}
  g.restore()}
function drawBubble(g,x,y,text,alpha){
  const bf=FS(16);g.save();g.globalAlpha=alpha;g.font=`700 ${bf}px Archivo,sans-serif`;
  const lines=wrap(g,text,Math.min(VW*0.62,240));const lh=bf*1.18;const w=Math.round(Math.max(...lines.map(l=>g.measureText(l).width))+18),h=Math.round(lines.length*lh+10);
  const bx=Math.round(clamp(x-w/2,6,VW-w-6)),by=Math.round(y-h-12);
  g.fillStyle='#14121c';g.fillRect(bx-2,by,w+4,h);g.fillRect(bx,by-2,w,h+4);g.fillStyle='#ffffff';g.fillRect(bx,by,w,h);g.fillStyle='#e6e2f0';g.fillRect(bx,by+h-3,w,3);
  const tx=Math.round(clamp(x,bx+10,bx+w-10));g.fillStyle='#14121c';g.fillRect(tx-5,by+h+2,10,2);g.fillRect(tx-3,by+h+4,6,2);g.fillRect(tx-1,by+h+6,2,2);g.fillStyle='#ffffff';g.fillRect(tx-4,by+h,8,2);g.fillRect(tx-2,by+h+2,4,2);
  g.fillStyle='#14121c';g.textAlign='center';g.textBaseline='alphabetic';lines.forEach((l,i)=>g.fillText(l,bx+w/2,by+5+bf*0.92+i*lh));g.restore()}
const PXNAMES={dad:['DAD','Installer','#5fe0d6'],skip:['CHARLIE','Dad\'s helper','#ffa870'],staff:['BINO','Mom · receptionist','#ff8fc0'],emily:['EMILY','Dad\'s daughter','#ffb3d1'],doug:['DOUG THE STAPLER','Paperwork','#ff7a6e'],customer:['CUSTOMER','','#9fe8a0'],phone:['PHONE','','#ffd23f'],tip:['HOW TO PLAY','','#ffd23f'],note:['NICE!','','#7CFF8A'],cabana:['CABANA GUY','With a fern','#ffd23f'],dolphin:['A DOLPHIN','','#7fc4d6'],ray:['RAY','Dad\'s son · a cop','#6fb7ff'],kid:['KID','','#ffd23f']};
function drawDialog(g){
  const d=game.dialog[0];game.dlgT=(game.dlgT||0)+1/60;
  const u=3,mg=Math.max(14,SAFE.l+10);const W=Math.min(VW-2*mg,860),x=Math.round(VW/2-W/2);
  const tf=Math.round(clamp(Math.min(VW,VH)/14,21,34));const face=Math.round(clamp(Math.min(VW,VH)*0.22,72,132)/12)*12;
  g.font=`600 ${tf}px Archivo,sans-serif`;const nl=wrap(g,d.text,W-40).length;
  const H=Math.round(Math.max(VH*0.5-SAFE.b-24,face+48+nl*tf*1.24+40));const y=Math.round(VH-SAFE.b-H-(isTouch?16:20));
  g.fillStyle='rgba(8,6,16,.42)';g.fillRect(0,0,VW,VH);
  pxBox(g,x,y,W,H,'#1d1a33','#fff8e7',u);
  const talking=game.dlgT*70<d.text.length&&Math.floor(game.t*9)%2===0;
  drawFace(g,d.who,x+20+face/2,y+18+face/2,face,talking&&d.who!=='tip'&&d.who!=='note');
  const nm=PXNAMES[d.who]||[String(d.who).toUpperCase(),'','#ffd23f'];
  const nf=Math.round(clamp(tf*1.02,20,34));g.textAlign='left';g.textBaseline='alphabetic';
  g.font=`400 ${nf}px "Archivo Black",Archivo,sans-serif`;const nlines=wrap(g,nm[0],W-face-60);g.fillStyle=nm[2];nlines.forEach((l,i)=>g.fillText(l,x+face+40,y+18+nf+i*nf*1.05));
  if(nm[1]){g.font=`500 ${Math.round(nf*0.62)}px Archivo,sans-serif`;g.fillStyle='rgba(255,248,231,.7)';g.fillText(nm[1],x+face+40,y+18+nf+nlines.length*nf*1.05+nf*0.25)}
  g.fillStyle='#fff8e7';g.font=`600 ${tf}px Archivo,sans-serif`;
  const shown=d.text.slice(0,Math.floor(game.dlgT*70));const lines=wrap(g,shown,W-40);lines.forEach((l,i)=>g.fillText(l,x+20,y+face+36+tf+i*tf*1.24));
  if(game.dlgT*70>=d.text.length){const bx=x+W-26,by=y+H-22+(Math.floor(game.t*3)%2)*4;g.fillStyle='#ffd84a';g.fillRect(bx-8,by,16,4);g.fillRect(bx-6,by+4,12,4);g.fillRect(bx-4,by+8,8,4);g.fillRect(bx-2,by+12,4,2);
    g.font=`700 ${Math.round(tf*0.6)}px Archivo,sans-serif`;g.textAlign='right';g.fillStyle='rgba(255,248,231,.8)';g.fillText(isTouch?'TAP':'SPACE',bx-16,by+12)}
}
