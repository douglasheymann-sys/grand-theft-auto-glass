// ===== PIXEL EDITION: helpers, bitmap fonts, ground tiles and the static world (chunks) =====
// Everything in the world is painted at "art" resolution: 1 art pixel = 2 world units, 16 art pixels per tile.
const ART=2,TP=T/ART;
let qrnd=mulberry(9001);
const qri=(a,b)=>a+Math.floor(qrnd()*(b-a+1));
function qmk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);const q=c.getContext('2d');q.imageSmoothingEnabled=false;return[c,q]}
function qR(q,a,b,w,h,c){q.fillStyle=c;q.fillRect(a,b,w,h)}
function qP(q,a,b,c){q.fillStyle=c;q.fillRect(a,b,1,1)}
function qE(q,cx,cy,rx,ry,c){q.fillStyle=c;for(let y=-ry;y<=ry;y++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.5)*(ry+.5)))));q.fillRect(cx-hw,cy+y,hw*2+1,1)}}
function qN(q,a,b,w,h,cols,d){const n=Math.round(w*h*d);for(let i=0;i<n;i++){q.fillStyle=cols[qri(0,cols.length-1)];q.fillRect(a+qri(0,w-1),b+qri(0,h-1),1,1)}}
const qrgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function qsh(h,f){return'#'+qrgb(h).map(c=>Math.max(0,Math.min(255,Math.round(f>0?c+(255-c)*f:c*(1+f)))).toString(16).padStart(2,'0')).join('')}
// selective outline: transparent pixels touching the sprite get a dark tint of their neighbour
function qOut(src,oc='#1c1724',grow=true){const p=grow?1:0,w=src.width+2*p,h=src.height+2*p;const[c,q]=qmk(w,h);q.drawImage(src,p,p);const d=q.getImageData(0,0,w,h),o=d.data,s=o.slice(),[r0,g0,b0]=qrgb(oc),W4=w*4;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(s[k+3])continue;let n=-1;
    if(i>0&&s[k-1]>128)n=k-4;else if(i<w-1&&s[k+7]>128)n=k+4;else if(j>0&&s[k-W4+3]>128)n=k-W4;else if(j<h-1&&s[k+W4+3]>128)n=k+W4;
    if(n>=0){o[k]=s[n]*.22+r0*.78;o[k+1]=s[n+1]*.22+g0*.78;o[k+2]=s[n+2]*.22+b0*.78;o[k+3]=255}}
  q.putImageData(d,0,0);return c}
function qFlip(src){const[c,q]=qmk(src.width,src.height);q.translate(src.width,0);q.scale(-1,1);q.drawImage(src,0,0);return c}
// 3x5 and 5x7 bitmap fonts for signs painted into the world
const QF3={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','!':'010010010000010',"'":'010010000000000','.':'000000000000010',',':'000000000010100','-':'000000111000000','&':'010101010101011','$':'011110010011110','(':'010100100100010',')':'010001001001010','/':'001001010100100','?':'110001010000010',':':'000010000010000','#':'101111101111101','+':'000010111010000','♥':'101111111111010',' ':'000000000000000'};
const QF5={M:'10001110111010110101100011000110001',O:'01110100011000110001100011000101110',B:'11110100011000111110100011000111110',I:'01110001000010000100001000010001110',L:'10000100001000010000100001000011111',E:'11111100001000011110100001000011111',G:'01110100011000010111100011000101111',A:'01110100011000111111100011000110001',S:'01111100001000001110000010000111110',H:'10001100011000111111100011000110001',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',F:'11111100001000011110100001000010000',N:'10001110011010110011100011000110001',R:'11110100011000111110101001001010001',Y:'10001100010101000100001000010000100','-':'00000000000000011111000000000000000',P:'11110100011000111110100001000010000',C:'01110100011000010000100001000101110',D:'11110100011000110001100011000111110',K:'10001100101010011000101001001010001',W:'10001100011000110101101011101110001',V:'10001100011000110001100010101000100',"'":'00100001000000000000000000000000000',' ':'00000000000000000000000000000000000'};
function qT3(q,s,a,b,c,z=1){q.fillStyle=c;let x=a;for(const ch of s.toUpperCase()){const m=QF3[ch];if(m)for(let i=0;i<15;i++)if(m[i]==='1')q.fillRect(x+(i%3)*z,b+((i/3)|0)*z,z,z);x+=4*z}}
const qTW3=(s,z=1)=>s.length*4*z-z;
function qT5(q,s,a,b,c,z=1){q.fillStyle=c;let x=a;for(const ch of s.toUpperCase()){const m=QF5[ch];if(m)for(let i=0;i<35;i++)if(m[i]==='1')q.fillRect(x+(i%5)*z,b+((i/5)|0)*z,z,z);x+=6*z}}
const qTW5=(s,z=1)=>s.length*6*z-z;
// small label baked into a sprite: text with a dark drop shadow
function qLabel(text,col,bg){const w=qTW3(text)+4,h=8;const[c,q]=qmk(w,h);if(bg){qR(q,0,0,w,h,bg)}qT3(q,text,2,2,'#14121c');qT3(q,text,2,1,col);return c}

// ---------- ground tiles ----------
const QTILE={};
function qTile(key,fn,n=4){const arr=[];for(let i=0;i<n;i++){const[c,q]=qmk(TP,TP);fn(q,i);arr.push(c)}QTILE[key]=arr}
function qBlades(q,col,n){for(let i=0;i<n;i++){const x=qri(0,15),y=qri(1,15);qP(q,x,y,col);qP(q,x,y-1,col)}}
function buildTiles(){qrnd=mulberry(4242);
  qTile('grass',q=>{qR(q,0,0,16,16,'#5a9c48');qN(q,0,0,16,16,['#4f8f40','#66ab54','#549646'],.4);qBlades(q,'#7cc463',4)});
  qTile('forest',q=>{qR(q,0,0,16,16,'#3f7a38');qN(q,0,0,16,16,['#38703a','#478542','#36693a'],.45);qBlades(q,'#5a9a4b',3)});
  qTile('park',(q,i)=>{qR(q,0,0,16,16,'#69b157');qN(q,0,0,16,16,['#5fa64f','#75bf62'],.4);qBlades(q,'#93d877',4);if(i===1){qP(q,qri(2,13),qri(2,13),'#ff8fb1');qP(q,qri(2,13),qri(2,13),'#fff27a')}});
  qTile('road',(q,i)=>{qR(q,0,0,16,16,'#3e424a');qN(q,0,0,16,16,['#383c44','#454950','#4a4e56','#34373e'],.38);if(i===3){let x=qri(2,8),y=qri(2,8);for(let k=0;k<7;k++){qP(q,x,y,'#2c2f35');x+=qri(0,1);y+=1}}});
  qTile('lot',q=>{qR(q,0,0,16,16,'#4a4f57');qN(q,0,0,16,16,['#444950','#52575f','#3f444b'],.35)});
  qTile('sw',(q,i)=>{qR(q,0,0,16,16,'#bdb9ae');qN(q,1,1,14,14,['#b3afa4','#c7c3b8'],.25);qR(q,0,0,16,1,'#cdc9bf');qR(q,0,0,1,16,'#c8c4ba');qR(q,15,0,1,16,'#9f9b90');qR(q,0,15,16,1,'#9f9b90');
    if(i===2){let x=qri(3,10),y=qri(2,5);for(let k=0;k<6;k++){qP(q,x,y,'#97938a');x+=qri(-1,1);y++}}if(i===3){qP(q,15,qri(3,12),'#6aa64f')}});
  qTile('drv',q=>{qR(q,0,0,16,16,'#aaa69c');qN(q,0,0,16,16,['#a09c92','#b5b1a7'],.25);qR(q,0,15,16,1,'#8f8b81');qR(q,0,7,16,1,'#9a968c')});
  qTile('floor',(q,i)=>{qR(q,0,0,16,16,'#8f897d');for(let y=0;y<16;y+=4)for(let x=(y/4)%2?-4:0;x<16;x+=8){const c=qsh('#a39d90',(qri(0,4)-2)*.03);qR(q,x+1,y+1,7,3,c);qR(q,x+1,y+1,7,1,qsh(c,.12))}});
  qTile('dirt',q=>{qR(q,0,0,16,16,'#9b7a4f');qN(q,0,0,16,16,['#8c6c43','#a8875a','#93734a'],.4);for(let k=0;k<3;k++){const x=qri(1,14),y=qri(1,14);qP(q,x,y,'#7a5c36');qP(q,x+1,y,'#b39466')}});
  qTile('water',(q,i)=>{qR(q,0,0,16,16,'#3b8fb9');qN(q,0,0,16,16,['#3687b0','#4296c0'],.3);const y=qri(3,12),x=qri(1,8);qR(q,x,y,qri(3,6),1,'#7cc3e2');if(i%2)qR(q,qri(1,10),qri(1,14),3,1,'#5aaed3')});
  qTile('sand',q=>{qR(q,0,0,16,16,'#d9c58f');qN(q,0,0,16,16,['#cbb47a','#e8d7a6','#d2bd84'],.35)});
}
const QG={[GR]:'grass',[RD]:'road',[SW]:'sw',[LOT]:'lot',[DIRT]:'dirt',[WAT]:'water',[DRV]:'drv',[FLOOR]:'floor',[SAND]:'sand'};
function qTileFor(x,y){const t=ground[gi(x,y)];let k=QG[t];if(t===GR){if(region[gi(x,y)]===FOREST)k='forest';else if(parkTiles.has(gi(x,y)))k='park'}const arr=QTILE[k];return arr[Math.floor(noise2(x,y)*arr.length)%arr.length]}
const qHard=t=>t===RD||t===SW||t===LOT||t===DRV||t===FLOOR;

// ---------- static world painted per chunk ----------
function drawChunk(cx,cy){
  const key=cx+','+cy;let c=chunkCache.get(key);if(c)return c;
  if(!QTILE.grass)buildTiles();
  const CP=CH*TP;[c]=qmk(CP,CP);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const ox=cx*CP,oy=cy*CP;g.translate(-ox,-oy);
  const tx0=cx*CH,ty0=cy*CH;
  for(let y=ty0-1;y<ty0+CH+1;y++)for(let x=tx0-1;x<tx0+CH+1;x++){if(!inMap(x,y))continue;g.drawImage(qTileFor(x,y),x*TP,y*TP)}
  // edges: curbs, grass borders, gutters, shorelines
  for(let y=ty0-1;y<ty0+CH+1;y++)for(let x=tx0-1;x<tx0+CH+1;x++){if(!inMap(x,y))continue;const t=ground[gi(x,y)],X=x*TP,Y=y*TP;
    const nb=[[0,-1],[0,1],[-1,0],[1,0]].map(([dx,dy])=>getG(x+dx,y+dy));
    for(let s=0;s<4;s++){const n=nb[s];const H=s<2,first=s%2===0;
      const line=(off,col)=>{if(H)qR(g,X,first?Y+off:Y+15-off,16,1,col);else qR(g,first?X+off:X+15-off,Y,1,16,col)};
      if(t===GR&&qHard(n)){line(0,'#3d7433');line(1,'#4c8a3f')}
      else if(t===SW&&n===RD){line(0,'#8b877d');line(1,'#e3dfd5')}
      else if(t===RD&&(n===SW||n===GR||n===DRV)){line(0,'#2b2e34');line(1,'#34373e')}
      else if(t===WAT&&n!==WAT){line(0,'#cdeef7');line(1,'#7cc3e2')}
      else if(t===SAND&&n===GR){line(0,'#c3ad74')}
      else if(t===LOT&&(n===SW||n===GR)){line(0,'#9d998f')}}}
  // road markings
  for(const r of roads){const cp=(r.c+1)*TP;
    for(let t=r.a;t<=r.b;t++){const x=r.h?t:r.c,y=r.h?r.c:t;
      if(x<tx0-2||x>tx0+CH+1||y<ty0-2||y>ty0+CH+1)continue;
      const perp=r.h?(getG(t,r.c-1)===RD||getG(t,r.c+2)===RD||getG(t+1,r.c-1)===RD&&getG(t-1,r.c-1)===RD):(getG(r.c-1,t)===RD||getG(r.c+2,t)===RD);
      if(perp)continue;
      if(r.dirt){if(r.h){qR(g,t*TP,cp-9,16,2,'#7d5f39');qR(g,t*TP,cp+6,16,2,'#7d5f39')}else{qR(g,cp-9,t*TP,2,16,'#7d5f39');qR(g,cp+6,t*TP,2,16,'#7d5f39')}continue}
      if(t%2===0){if(r.h){qR(g,t*TP+2,cp-1,12,2,'#e8c547');qR(g,t*TP+2,cp-1,12,1,'#f5dc7a')}else{qR(g,cp-1,t*TP+2,2,12,'#e8c547');qR(g,cp-1,t*TP+2,1,12,'#f5dc7a')}}
      if(r.h){qR(g,t*TP,cp-15,16,1,'#8a8d92');qR(g,t*TP,cp+14,16,1,'#8a8d92')}else{qR(g,cp-15,t*TP,1,16,'#8a8d92');qR(g,cp+14,t*TP,1,16,'#8a8d92')}}}
  // crosswalks at city intersections
  for(const n of nodes){const nx=n.x/ART,ny=n.y/ART;if(nx<ox-48||nx>ox+CP+48||ny<oy-48||ny>oy+CP+48)continue;
    if(region[gi(clamp(n.x/T|0,0,MW-1),clamp(n.y/T|0,0,MH-1))]!==CITY)continue;
    for(let k=-3;k<3;k++){qR(g,nx+k*5+1,ny-22,3,5,'#e2e2dc');qR(g,nx+k*5+1,ny+17,3,5,'#e2e2dc');qR(g,nx-22,ny+k*5+1,5,3,'#e2e2dc');qR(g,nx+17,ny+k*5+1,5,3,'#e2e2dc')}}
  // parking lot stalls
  for(const l of lots){for(let x=l.x;x<=l.x+l.w;x++){qR(g,x*TP,l.y*TP,1,26,'#d9d9d2');qR(g,x*TP,(l.y+l.h)*TP-26,1,26,'#d9d9d2')}}
  if(shop){const L=shop.lot,lx=L.x/ART,ly=L.y/ART,lw=L.w/ART,lh=L.h/ART;
    g.strokeStyle='#d9d9d2';g.lineWidth=1;g.strokeRect(lx+3.5,ly+3.5,lw-7,lh-7);
    const dx=Math.round(shop.drop.x/ART),dy=Math.round(shop.drop.y/ART),r=Math.round(shop.drop.r/ART);
    g.fillStyle='rgba(255,210,63,.16)';qE(g,dx,dy,r,r,'rgba(255,210,63,.16)');
    for(let a=0;a<64;a++){if(a%4>1)continue;const an=a/64*Math.PI*2;qR(g,Math.round(dx+Math.cos(an)*r),Math.round(dy+Math.sin(an)*r),1,1,'#ffd23f')}
    qT3(g,'GLASS',dx-9,dy-6,'#ffd23f');qT3(g,'DROP',dx-7,dy+1,'#ffd23f');
    const vx=Math.round(shop.vanSpot.x/ART),vy=Math.round(shop.vanSpot.y/ART);qR(g,vx-13,vy-8,26,16,'#1d6c74');qR(g,vx-13,vy-8,26,1,'#2b8f99');qT3(g,'VAN',vx-5,vy-2,'#e8f6f7')}
  for(const d of decor)drawDecor(g,d);
  for(const h of houses)if(rectNear(h,tx0,ty0))drawHouse(g,h);
  const bs=buildings.filter(b=>rectNear(b,tx0,ty0)).sort((a,b)=>a.y-b.y);for(const b of bs)drawBuilding(g,b);
  const tr=trees.filter(t=>Math.abs(t.x/ART-(ox+CP/2))<CP/2+30&&Math.abs(t.y/ART-(oy+CP/2))<CP/2+30).sort((a,b)=>a.y-b.y);for(const t of tr)drawTree(g,t);
  chunkCache.set(key,c);return c;
}

// ---------- buildings ----------
const QAC=(()=>{const[c,q]=qmk(10,9);qR(q,0,0,10,4,'#cfd3d8');qR(q,0,4,10,4,'#9aa1aa');qR(q,0,0,10,1,'#eceef1');qE(q,5,2,3,1,'#5b616b');qP(q,5,2,'#3d424a');for(let i=0;i<3;i++)qR(q,1,5+i,8,1,i%2?'#8a9099':'#b4bac2');return qOut(c,'#2f333a')})();
const QVENT=(()=>{const[c,q]=qmk(4,5);qR(q,0,0,4,5,'#7d838c');qR(q,0,0,4,1,'#b6bcc4');qR(q,3,1,1,4,'#5d636c');return qOut(c,'#2f333a')})();
function qWindow(g,x,y,w,h,fr,gl){qR(g,x-1,y-1,w+2,h+2,qsh(fr,-.55));qR(g,x,y,w,h,gl);qR(g,x,y,w,1,qsh(gl,.25));for(let k=0;k<h;k++){const xx=x+((h-k)>>1)+1;if(xx<x+w)qP(g,xx,y+k,'rgba(220,240,255,.45)')}qR(g,x-1,y+h+1,w+2,1,qsh(fr,.2))}
function drawBuilding(g,b){
  const X=b.x*TP,Y=b.y*TP,W=b.w*TP,H=b.h*TP,hg=b.hgt||14;const wallH=Math.round(hg*0.45)+4,lift=Math.round(hg*0.25);
  const top=Y-lift,front=Y+H-wallH;const r=mulberry(Math.floor((b.seed||0.37)*1e9));
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(X+4,Y+4,W,H);
  if(b.cabin){qR(g,X,front,W,wallH,'#6b3f26');for(let y=front;y<Y+H;y+=3)qR(g,X,y,W,1,'#5a331e');qR(g,X+W-14,front+3,6,wallH-3,'#3a2416');
    qR(g,X-2,top,W+4,front-top,'#8a5a3b');for(let y=top;y<front;y+=4){qR(g,X-2,y,W+4,1,'#a26c48');qR(g,X-2,y+3,W+4,1,'#6b4029')}qR(g,X-2,top+((front-top)>>1),W+4,1,'#c08a5f');qR(g,X+W-12,top+4,5,6,'#555');qR(g,X+W-12,top+4,5,1,'#777');return}
  if(b.shop){drawShopB(g,X,Y,W,H,top,front,wallH);return}
  const C=b.c,wall=qsh(C,-.32),roofC=qsh(C,-.04);
  // wall
  const style=Math.floor(r()*3);qR(g,X,front,W,wallH,wall);
  if(style===0)for(let y=front+1,row=0;y<Y+H;y+=3,row++)for(let x=X-(row%2?3:0);x<X+W;x+=6){const x0=Math.max(X,x),x1=Math.min(X+W,x+5);if(x1>x0)qR(g,x0,y,x1-x0,2,qsh(wall,(r()-.5)*.12))}
  else if(style===1)for(let y=front+2;y<Y+H;y+=3)qR(g,X,y,W,1,qsh(wall,-.18));
  qR(g,X,front,W,1,qsh(wall,-.35));
  const ww=6,gap=12;for(let x=X+5;x<X+W-ww-3;x+=gap)qWindow(g,x,front+3,ww,Math.max(3,wallH-7),'#e9e6dc','#3a5e7e');
  if(W>=48){const dx=X+(W>>1)-4;qR(g,dx-1,Y+H-Math.min(wallH-2,11)-1,10,Math.min(wallH-2,11)+1,'#2f2a26');qR(g,dx,Y+H-Math.min(wallH-2,11),8,Math.min(wallH-2,11),'#5a6f80');qP(g,dx+6,Y+H-5,'#e8e8e8')}
  qR(g,X,Y+H-1,W,1,qsh(wall,-.4));
  // roof
  qR(g,X,top,W,front-top,roofC);qN(g,X+2,top+2,W-4,front-top-4,[qsh(roofC,-.07),qsh(roofC,.07),qsh(roofC,-.13)],.22);
  qR(g,X,top,W,2,qsh(C,.35));qR(g,X,top,2,front-top,qsh(C,.2));qR(g,X+W-2,top,2,front-top,qsh(C,-.2));qR(g,X+2,top+2,W-4,1,qsh(roofC,-.16));qR(g,X,front-2,W,2,qsh(C,-.38));qR(g,X,front-3,W,1,qsh(C,.12));
  for(let k=0;k<b.ac;k++){const ax=Math.round(X+6+r()*(W-22)),ay=Math.round(top+4+r()*(front-top-18));g.fillStyle='rgba(0,0,0,.25)';g.fillRect(ax+2,ay+3,12,10);g.drawImage(QAC,ax,ay)}
  if(r()<0.6){const vx=Math.round(X+4+r()*(W-10)),vy=Math.round(top+4+r()*Math.max(1,front-top-12));g.drawImage(QVENT,vx,vy)}
  if(r()<0.35&&W>40){const sx=Math.round(X+W*0.55),sy=Math.round(top+(front-top)*0.3);qR(g,sx-1,sy-1,16,10,'#4a4f57');qR(g,sx,sy,14,8,'#7fb0cc');qR(g,sx,sy,14,1,'#c4e6f2');qR(g,sx+7,sy,1,8,'#4a4f57')}
  if(b.sign){const words=b.sign;let lines=[words];if(qTW3(words)>W-6){const sp=words.split(' ');let best=null;for(let i=1;i<sp.length;i++){const a=sp.slice(0,i).join(' '),bb=sp.slice(i).join(' ');const m=Math.max(qTW3(a),qTW3(bb));if(!best||m<best[0])best=[m,a,bb]}if(best)lines=[best[1],best[2]]}
    const tw=Math.min(W-2,Math.max(...lines.map(l=>qTW3(l)))+6),th=lines.length*7+2,sx=X+((W-tw)>>1),sy=front-th-2;
    g.fillStyle='rgba(0,0,0,.3)';g.fillRect(sx+1,sy+2,tw,th);qR(g,sx-1,sy-1,tw+2,th+2,'#0c0d10');qR(g,sx,sy,tw,th,'#1b1d22');qR(g,sx,sy,tw,1,'#2c2f36');
    lines.forEach((l,i)=>{const lx=sx+((tw-qTW3(l))>>1);qT3(g,l,lx,sy+2+i*7,'#ffe08a')})}
}
function qTornadoIcon(g,x,y,c1,c2,n=14){for(let i=0;i<n;i++){const w=Math.max(2,n-i),xx=x+Math.round(Math.sin(i*.8)*1.5)+((n-w)>>1);qR(g,xx,y+i,w,1,i%3===0?c2:c1)}}
function drawShopB(g,X,Y,W,H,top,front,wallH){
  // wall: white with a teal stripe, big windows, the front door and a striped awning
  qR(g,X,front,W,wallH,'#e9ebe4');qN(g,X,front,W,wallH,['#dfe1da','#f3f4ef'],.2);qR(g,X,front,W,1,'#b9bcb4');qR(g,X,Y+H-3,W,3,'#127a84');qR(g,X,Y+H-3,W,1,'#1fa5a0');
  const mid=X+(W>>1);
  for(let x=X+6;x<X+W-20;x+=22){if(Math.abs(x+7-mid)<20)continue;qWindow(g,x,front+3,14,wallH-8,'#f4f4f0','#3a5e7e')}
  qR(g,mid-7,Y+H-11,14,11,'#2f2a26');qR(g,mid-6,Y+H-10,12,10,'#4c6a80');qR(g,mid,Y+H-10,1,10,'#2f2a26');qP(g,mid-2,Y+H-5,'#e8e8e8');qP(g,mid+2,Y+H-5,'#e8e8e8');
  for(let x=mid-20;x<mid+20;x++){const s=((x-mid+20)>>2)%2?'#127a84':'#f4f4f0';qR(g,x,Y+H-14,1,3,s);if((x-mid+20)%4<2)qP(g,x,Y+H-11,s)}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(mid-20,Y+H-10,40,2);
  // roof: white with the sign painted on it
  qR(g,X,top,W,front-top,'#f4f2ea');qN(g,X+2,top+2,W-4,front-top-4,['#e9e7df','#fbfaf5'],.2);
  qR(g,X,top,W,2,'#127a84');qR(g,X,top,2,front-top,'#127a84');qR(g,X+W-2,top,2,front-top,'#0c5960');qR(g,X,front-2,W,2,'#0c5960');qR(g,X,front-3,W,1,'#1fa5a0');
  const tx=X+10;qT5(g,'MOBILE GLASS',tx+1,top+5,'#9fd6d2',2);qT5(g,'MOBILE GLASS',tx,top+4,'#127a84',2);
  qT3(g,"ALL WEATHER SERVICE INCLUDING TORNADO'S!",tx+1,top+22,'#127a84');
  qTornadoIcon(g,X+W-34,top+5,'#7d8590','#3e444d',16);
  qR(g,X+W-58,top+6,12,16,'#2f4b63');qR(g,X+W-57,top+7,10,14,'#9fd3e6');qR(g,X+W-57,top+7,10,1,'#e8f8fb');for(let k=0;k<12;k++)qP(g,X+W-56+(k>>1),top+20-k,'#ffffff');
}
function drawHouse(g,h){
  const X=h.x*TP,Y=h.y*TP,W=h.w*TP,H=h.h*TP;const r=mulberry(Math.floor((h.seed||0.5)*1e9));
  // fenced yard
  const fy=h.top?Y+H+TP*3:Y-TP*3,y0=Math.min(fy,h.top?Y+H:Y),y1=Math.max(fy,h.top?Y+H:Y),fx0=X-6,fx1=X+W;
  for(let x=fx0;x<=fx1;x+=3){qR(g,x,y0,1,2,'#efe9dc');qR(g,x,y1-1,1,2,'#efe9dc')}for(let y=y0;y<=y1;y+=3){qR(g,fx0,y,2,1,'#efe9dc')}qR(g,fx0,y0+1,fx1-fx0,1,'rgba(239,233,220,.6)');qR(g,fx0,y1,fx1-fx0,1,'rgba(239,233,220,.6)');
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X+4,Y+4,W,H);
  // front wall
  const wh=12;qR(g,X,Y+H-wh,W,wh,h.c);for(let y=Y+H-wh+2;y<Y+H;y+=3)qR(g,X,y,W,1,qsh(h.c,-.1));qR(g,X,Y+H-1,W,1,qsh(h.c,-.35));
  qWindow(g,X+5,Y+H-wh+3,7,5,'#ffffff','#3a5e7e');qWindow(g,X+W-12,Y+H-wh+3,7,5,'#ffffff','#3a5e7e');
  const dx=X+(W>>1)-3;qR(g,dx-1,Y+H-10,8,10,qsh(h.c,-.5));qR(g,dx,Y+H-9,6,9,h.gf?'#d94f8a':qsh(h.r,.1));qP(g,dx+4,Y+H-5,'#ffd23f');
  // gable roof
  const rt=Y-4,rb=Y+H-wh,mid=rt+Math.round((rb-rt)*0.5);
  qR(g,X-2,rt,W+4,mid-rt,h.r);for(let y=rt+1;y<mid;y+=3){qR(g,X-2,y,W+4,1,qsh(h.r,.14));for(let x=X-2+((y-rt)%6?0:3);x<X+W+2;x+=6)qP(g,x,y+1,qsh(h.r,-.2))}
  qR(g,X-2,mid,W+4,rb-mid,qsh(h.r,-.25));for(let y=mid+2;y<rb;y+=3){qR(g,X-2,y,W+4,1,qsh(h.r,-.35))}
  qR(g,X-2,mid-1,W+4,1,qsh(h.r,.35));qR(g,X-2,mid,W+4,1,qsh(h.r,-.45));qR(g,X-2,rb,W+4,1,qsh(h.r,-.55));
  const cx=X+Math.round(W*0.2);qR(g,cx,rt+2,5,6,'#8a5040');qR(g,cx,rt+2,5,1,'#a8664f');qR(g,cx+1,rt+3,3,1,'#3a2a24');
  const mx=X+W-4,my=h.top?Y-Math.round(TP*1.4):Y+H+Math.round(TP*1.4);qR(g,mx,my-3,1,4,'#5a4a3a');qR(g,mx-1,my-5,4,3,'#3a3a44');qP(g,mx+2,my-6,'#e0302a');
  if(h.gf){const hx=X+(W>>1),hy=rt+((mid-rt)>>1);const HE=['01100110','11111111','11111111','01111110','00111100','00011000'];HE.forEach((row,j)=>{for(let i=0;i<8;i++)if(row[i]==='1')qP(g,hx-4+i,hy-3+j,j===0&&i%3===1?'#ffb3cf':'#ff4f8b')});
    const lb="CHARLIE'S GIRLFRIEND",lw=qTW3(lb);qR(g,hx-(lw>>1)-2,Y+H+2,lw+4,8,'rgba(20,10,20,.65)');qT3(g,lb,hx-(lw>>1),Y+H+3,'#ffd1e3')}
}
// ---------- trees ----------
const QTREE=new Map();
function qTreeSprite(kind,r,col,seed){const key=kind+r+col+(seed%3);if(QTREE.has(key))return QTREE.get(key);qrnd=mulberry(seed*7919+r);
  const S=r*2+3;const[c,q]=qmk(S,S);const cx=r+1,cy=r+1;
  if(kind==='pine'){for(let j=0;j<S;j++)for(let i=0;i<S;i++){const dx=i-cx,dy=j-cy,d=Math.hypot(dx,dy),an=Math.atan2(dy,dx);const lim=r*(0.8+0.2*Math.cos(an*9+seed));if(d>lim)continue;
      const layer=d/lim;const lit=(-dx-dy)/(r*1.6);let col2=layer>0.7?qsh(col,-.25):layer>0.4?qsh(col,-.05):qsh(col,.12);if(lit>0.35&&layer<0.7)col2=qsh(col,.25);if(Math.cos(an*9+seed)>0.85&&layer>0.5)col2=qsh(col,-.35);qP(q,i,j,col2)}
    qP(q,cx,cy,qsh(col,.35))}
  else{const D=qsh(col,-.22),L=qsh(col,.16),LL=qsh(col,.38);
    for(let k=0;k<5;k++){const a=k/5*Math.PI*2+seed,rr2=Math.round(r*0.55);qE(q,Math.round(cx+Math.cos(a)*r*0.38),Math.round(cy+Math.sin(a)*r*0.38),rr2,rr2,D)}
    qE(q,cx-1,cy-1,Math.round(r*0.72),Math.round(r*0.72),col);qE(q,cx-Math.round(r*.3),cy-Math.round(r*.32),Math.round(r*.4),Math.round(r*.4),L);
    for(let i=0;i<r*2;i++){const x=cx+qri(-r,r),y=cy+qri(-r,r);const d=q.getImageData(x,y,1,1).data;if(d[3])qP(q,x,y,[D,col,L][qri(0,2)])}
    for(let i=0;i<4;i++)qP(q,cx-Math.round(r*.35)+qri(-2,2),cy-Math.round(r*.4)+qri(-2,1),LL)}
  const o=qOut(c,'#14261a');QTREE.set(key,o);return o}
function drawTree(g,t){const r=Math.max(5,Math.round(t.r/ART)),x=Math.round(t.x/ART),y=Math.round(t.y/ART);
  g.fillStyle='rgba(0,0,0,.28)';qE(g,x+3,y+4,r,Math.round(r*0.8),'rgba(0,0,0,.26)');
  const kind=t.kind==='forest'&&t.s<0.5?'pine':'round';const im=qTreeSprite(kind,r,t.c,Math.floor(t.s*100));g.drawImage(im,x-r-2,y-r-2)}
// ---------- decor ----------
function drawDecor(g,d){const x=Math.round(d.x/ART),y=Math.round(d.y/ART);
  switch(d.t){
    case'fountain':qE(g,x+2,y+2,15,15,'rgba(0,0,0,.22)');qE(g,x,y,14,14,'#8e939a');qE(g,x,y,13,13,'#c3c7cc');qE(g,x,y,11,11,'#2f7fa8');qE(g,x,y,10,10,'#4aa8d8');qE(g,x-3,y-3,4,2,'#8fd0ec');qE(g,x,y,3,3,'#dfe3e8');qP(g,x,y-1,'#ffffff');for(let a=0;a<8;a++)qP(g,Math.round(x+Math.cos(a)*7),Math.round(y+Math.sin(a)*7),'#bfe6f7');break;
    case'chair':qR(g,x-5,y-5,10,10,'#1f5a35');qR(g,x-4,y-4,8,8,'#3fa463');for(let k=0;k<4;k++)qR(g,x-4,y-4+k*2,8,1,'#2f7d4a');qR(g,x-4,y-6,8,2,'#2f7d4a');{const lb="CHARLIE'S SPOT";const lw=qTW3(lb);qR(g,x-(lw>>1)-1,y+7,lw+2,7,'rgba(10,20,10,.6)');qT3(g,lb,x-(lw>>1),y+8,'#ffd23f')}break;
    case'bench':qR(g,x-3,y-8,6,16,'#5a3a20');qR(g,x-2,y-8,1,16,'#9a6a40');qR(g,x,y-8,1,16,'#8a5e38');qR(g,x+2,y-8,1,16,'#9a6a40');qR(g,x-4,y-7,1,2,'#333');qR(g,x-4,y+5,1,2,'#333');break;
    case'pool':{const w=Math.round(d.w/ART),h=Math.round(d.h/ART);qR(g,x-2,y-2,w+4,h+4,'#e8e8e8');qR(g,x-2,y-2,w+4,1,'#ffffff');qR(g,x,y,w,h,'#2fa9d6');qR(g,x,y,w,2,'#1f86b0');qR(g,x+4,y+5,10,1,'#8fe0f5');qR(g,x+8,y+12,8,1,'#8fe0f5');qE(g,x+w-9,y+(h>>1),3,3,'#ff6b9a');qE(g,x+w-9,y+(h>>1),1,1,'#2fa9d6')}break;
    case'gnome':qR(g,x-2,y,5,3,'#3a6fd6');qR(g,x-1,y-2,3,3,'#f6d7b8');qR(g,x-1,y,3,2,'#ffffff');qP(g,x,y-5,'#d33');qR(g,x-1,y-4,3,2,'#d33');break;
    case'fire':qE(g,x,y,7,7,'#555b63');qE(g,x,y,5,5,'#2a2420');qE(g,x,y,4,4,'#ff8c2a');qE(g,x,y,2,2,'#ffd23f');qP(g,x,y,'#fff6c8');break;
    case'tent':{for(let j=0;j<20;j++){const w=Math.round(j*1.2);qR(g,x-w,y-11+j,w*2+1,1,j%4===0?qsh(d.c,.15):d.c);qR(g,x,y-11+j,w+1,1,qsh(d.c,-.28))}qR(g,x-1,y+3,3,6,'#2a1d14')}break;
    case'mush':qR(g,x-2,y-1,5,2,'#e04a3a');qR(g,x-1,y-2,3,1,'#e04a3a');qP(g,x-1,y-1,'#ffffff');qP(g,x+1,y-2,'#ffffff');qR(g,x,y+1,1,2,'#f2e6c8');break;
    case'rock':qE(g,x+1,y+1,5,3,'rgba(0,0,0,.2)');qE(g,x,y,5,3,'#7d8288');qE(g,x-1,y-1,3,2,'#a3a8ad');qP(g,x-2,y-2,'#c9ced3');break;
    case'sign':{const lw=qTW3(d.text);qR(g,x-1,y+3,2,6,'#4a3520');qR(g,x-(lw>>1)-3,y-5,lw+6,10,'#4a3520');qR(g,x-(lw>>1)-2,y-4,lw+4,8,'#6b4a2a');qT3(g,d.text,x-(lw>>1),y-2,'#f2e6c8')}break;
  }
}
