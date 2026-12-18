// ===== World generation & static rendering =====
const T = 32, MW = 150, MH = 96, CH = 16; // tile size, map size, chunk tiles
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R = mulberry(20240607);
const rnd=(a=1,b)=>b===undefined?R()*a:a+R()*(b-a);
const rint=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(R()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};

// ground types
const GR=0,RD=1,SW=2,LOT=3,DIRT=4,WAT=5,DRV=6,FLOOR=7,SAND=8;
const ground=new Uint8Array(MW*MH), solid=new Uint8Array(MW*MH), region=new Uint8Array(MW*MH);
const FOREST=0,CITY=1,RES=2;
const gi=(x,y)=>y*MW+x;
const inMap=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
const getG=(x,y)=>inMap(x,y)?ground[gi(x,y)]:GR;
const isSolid=(x,y)=>!inMap(x,y)||solid[gi(x,y)]===1;
const regionAt=(px,py)=>{const x=clamp(px/T|0,0,MW-1),y=clamp(py/T|0,0,MH-1);return region[gi(x,y)]};

const roads=[]; // {h:bool, c:fixed tile, a:start tile, b:end tile, dirt}
function addRoad(h,c,a,b,dirt){roads.push({h,c,a,b,dirt});}
const cityV=[44,55,66,77,88,99], cityH=[6,18,30,42,54,66,78,88];
const resV=[99,112,125,138,147], resH=[6,30,54,78];
cityV.forEach(x=>{if(x===77){addRoad(false,x,6,43);addRoad(false,x,54,89)}else addRoad(false,x,6,89)});
cityH.forEach(y=>addRoad(true,y,44,100));
resH.forEach(y=>addRoad(true,y,99,148));
resV.slice(1).forEach(x=>addRoad(false,x,6,79));
addRoad(true,30,2,45);           // forest highway
addRoad(true,66,8,45,true);      // dirt road
addRoad(false,8,30,67,true);
addRoad(false,24,30,84,true);    // to campsite

const buildings=[], houses=[], trees=[], decor=[], parkSpots=[], lots=[], breakSpots=[];
let gfHouse=null;
let shop=null;

function genWorld(){
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=gi(x,y);region[i]=x<44?FOREST:x<100?CITY:RES;ground[i]=GR;solid[i]=0}
  // roads
  for(const r of roads){
    for(let t=r.a;t<=r.b;t++)for(let k=0;k<2;k++){
      const x=r.h?t:r.c+k, y=r.h?r.c+k:t; if(!inMap(x,y))continue;
      ground[gi(x,y)]=r.dirt&&ground[gi(x,y)]!==RD?DIRT:RD;
    }
  }
  // sidewalks in city/res
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    if(ground[gi(x,y)]!==GR||region[gi(x,y)]===FOREST)continue;
    let near=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const g=getG(x+dx,y+dy);if(g===RD)near=true}
    if(near)ground[gi(x,y)]=SW;
  }
  // city blocks
  for(let i=0;i<cityV.length-1;i++)for(let j=0;j<cityH.length-1;j++){
    const x0=cityV[i]+3,x1=cityV[i+1]-2,y0=cityH[j]+3,y1=cityH[j+1]-2; // interior [x0,x1) [y0,y1)
    const w=x1-x0,h=y1-y0;
    if(j===3&&i===3)continue;
    if(i===2&&j===3){makeShop(x0,y0,cityV[4]-2-x0,h);continue}
    const roll=R();
    if(roll<0.17)makeLot(x0,y0,w,h);
    else if(roll<0.27)makePark(x0,y0,w,h);
    else makeBuildings(x0,y0,w,h);
  }
  // fill remaining city ground under nothing with plaza tiles
  for(let y=0;y<MH;y++)for(let x=44;x<100;x++){const i=gi(x,y);if(ground[i]===GR&&region[i]===CITY&&!solid[i]&&!parkTiles.has(i))ground[i]=FLOOR}
  // residential
  for(let i=0;i<resV.length-1;i++)for(let j=0;j<resH.length-1;j++){
    const x0=resV[i]+3,x1=resV[i+1]-1,y0=resH[j]+3,y1=resH[j+1]-1;
    makeHouses(x0,y0,x1-x0,y1-y0);
  }
  // residential edges top/bottom: trees
  for(let x=100;x<MW;x++){for(const y of [1,2,3,4,82,86,90,93])if(R()<0.5)addTree(x+0.5,y+0.5,'res')}
  makeForest();
  // Charlie's girlfriend lives in Pleasant Acres
  gfHouse=houses.filter(h=>h.top&&h.x>110&&h.x<135&&h.y<20)[0]||houses[3];gfHouse.gf=true;gfHouse.c='#ffc8dc';gfHouse.r='#d94f8a';
  gfHouse.door={x:(gfHouse.x+gfHouse.w+0.5)*T,y:(gfHouse.y+1.5)*T};
  for(const d of decor)if(d.t==='bench')breakSpots.push({x:d.x+18,y:d.y,name:'park bench'});
  breakSpots.push({x:28*T,y:90.5*T,name:'campfire'});
  if(shop){const L=shop.lot;const s={x:L.x+26,y:L.y+22,name:'Charlie\'s Spot'};breakSpots.push(s);decor.push({t:'chair',x:s.x,y:s.y})}
  // map border solid
  for(let x=0;x<MW;x++){solid[gi(x,0)]=1;solid[gi(x,MH-1)]=1}
  for(let y=0;y<MH;y++){solid[gi(0,y)]=1;solid[gi(MW-1,y)]=1}
}
const parkTiles=new Set();
function markSolid(x,y,w,h){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(inMap(xx,yy))solid[gi(xx,yy)]=1}
const bPal=['#c9a07a','#9fb3c8','#d8cfbf','#b48b8b','#8ea891','#c4b28a','#a7a2c9','#e0b97d','#88a5a8'];
const signs=['DONUT PALACE','LAW OFFICE OF SUE & GRABBIT','DENTIST','BANK OF MONEY','ARCADE','BIG SHOES','TAX PREP','SUB SHOP','HOTEL OKAY','GYM (OPEN 3 DAYS)','PAWN','PIZZA','PHONE REPAIR','BOWLING','SMOOTHIES','THRIFT'];
function makeBuildings(x0,y0,w,h){
  // split into 1-3 buildings
  const split=R()<0.6&&h>=6;
  const parts=split?[[x0,y0,w,Math.floor(h/2)],[x0,y0+Math.floor(h/2),w,h-Math.floor(h/2)]]:[[x0,y0,w,h]];
  for(const p of parts){
    let [bx,by,bw,bh]=p; const inset=R()<0.4?1:0;
    const b={x:bx+inset,y:by+inset,w:bw-inset*2,h:bh-inset*2,c:pick(bPal),hgt:rint(10,26),sign:R()<0.55?pick(signs):null,ac:rint(1,3),seed:R()};
    if(b.w<2||b.h<2)continue;
    buildings.push(b);markSolid(b.x,b.y,b.w,b.h);
    for(let y=by;y<by+bh;y++)for(let x=bx;x<bx+bw;x++)if(!solid[gi(x,y)])ground[gi(x,y)]=FLOOR;
  }
}
function makeLot(x0,y0,w,h){
  lots.push({x:x0,y:y0,w,h});
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)ground[gi(x,y)]=LOT;
  // stalls: rows facing up/down at top & bottom rows
  for(let x=x0;x<x0+w;x++){
    if(R()<0.55)parkSpots.push({x:(x+0.5)*T,y:(y0+1)*T,a:Math.PI/2*(R()<.5?1:-1),kind:'lot'});
    if(R()<0.55)parkSpots.push({x:(x+0.5)*T,y:(y0+h-1)*T,a:Math.PI/2*(R()<.5?1:-1),kind:'lot'});
  }
}
function makePark(x0,y0,w,h){
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)parkTiles.add(gi(x,y));
  decor.push({t:'fountain',x:(x0+w/2)*T,y:(y0+h/2)*T});
  markSolid(Math.floor(x0+w/2)-1,Math.floor(y0+h/2)-1,2,2);
  for(let k=0;k<6;k++){const tx=x0+rnd(0.5,w-0.5),ty=y0+rnd(0.5,h-0.5);if(Math.abs(tx-(x0+w/2))<2&&Math.abs(ty-(y0+h/2))<2)continue;addTree(tx,ty,'park')}
  decor.push({t:'bench',x:(x0+1)*T,y:(y0+h/2)*T});
}
function makeShop(x0,y0,w,h){
  // building on the north part, lot to the south
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)ground[gi(x,y)]=LOT;
  const b={x:x0+1,y:y0,w:w-2,h:3,shop:true,c:'#f4f2ea',hgt:16};
  buildings.push(b);markSolid(b.x,b.y,b.w,b.h);
  shop={b,lot:{x:x0*T,y:(y0+3)*T,w:w*T,h:(h-3)*T},
    door:{x:(x0+w/2)*T,y:(y0+3.6)*T},
    drop:{x:(x0+w-1.6)*T,y:(y0+h-1.6)*T,r:46},
    vanSpot:{x:(x0+2.2)*T,y:(y0+h-1.6)*T},
    stock:3};
  parkSpots.push({x:(x0+w/2)*T,y:(y0+h-1.5)*T,a:-Math.PI/2,kind:'shop'});
}
const houseCols=['#e8d6b0','#c7dbe6','#f2c9c0','#d5e6c7','#e9e1f2','#f5e7a1','#cfd2d6'];
const roofCols=['#7a4b3a','#4a5a6e','#5e6b3f','#8a3d3d','#3f3f4a','#6e5a7a'];
function makeHouses(x0,y0,w,h){
  // two rows: houses facing north road (top) and south road (bottom)
  const n=Math.max(1,Math.floor((w+1)/4.5));const sp=w/n;
  for(let k=0;k<n;k++){
    const cx=x0+k*sp;
    for(const top of [true,false]){
      const hx=Math.round(cx+0.3), hy=top?y0+2:y0+h-5, hw=3, hh=3;
      houses.push({x:hx,y:hy,w:hw,h:hh,c:pick(houseCols),r:pick(roofCols),top,seed:R()});
      markSolid(hx,hy,hw,hh);
      // driveway from house to road
      const dx=hx+hw;
      if(top){for(let y=y0-1;y<hy+2;y++)if(inMap(dx,y)&&!solid[gi(dx,y)])ground[gi(dx,y)]=DRV;
        if(R()<0.8)parkSpots.push({x:(dx+0.5)*T,y:(y0+0.9)*T,a:R()<.5?Math.PI/2:-Math.PI/2,kind:'drive'});}
      else{for(let y=hy+2;y<=y0+h;y++)if(inMap(dx,y)&&!solid[gi(dx,y)])ground[gi(dx,y)]=DRV;
        if(R()<0.8)parkSpots.push({x:(dx+0.5)*T,y:(y0+h-1)*T,a:R()<.5?Math.PI/2:-Math.PI/2,kind:'drive'});}
      // backyard stuff
      const by=top?hy+hh+1:hy-3;
      if(R()<0.22){decor.push({t:'pool',x:(hx+0.5)*T,y:by*T,w:3*T,h:2*T});markSolid(hx,by,3,2)}
      else if(R()<0.5)addTree(hx+rnd(0.5,3.5),by+rnd(0.5,1.5),'res');
      if(R()<0.3)decor.push({t:'gnome',x:(hx-0.3)*T,y:(top?hy+1:hy+3)*T});
    }
  }
  // middle green strip trees
  for(let x=x0;x<x0+w;x+=2)if(R()<0.35)addTree(x+0.5,y0+h/2,'res');
}
function addTree(tx,ty,kind){
  const x=Math.floor(tx),y=Math.floor(ty);
  if(!inMap(x,y)||solid[gi(x,y)])return false;
  const g=ground[gi(x,y)];if(g!==GR&&g!==FLOOR)return false;
  trees.push({x:tx*T,y:ty*T,r:kind==='forest'?rnd(15,24):rnd(12,18),kind,s:R(),c:kind==='forest'?(R()<0.5?'#2f6b3a':'#3b7a3f'):(R()<0.5?'#4f9a4a':'#5fae55')});
  solid[gi(x,y)]=1;return true;
}
let lake, camp, bigfoot;
function makeForest(){
  lake={x:18*T,y:12*T,rx:9*T,ry:5*T};
  for(let y=0;y<MH;y++)for(let x=0;x<44;x++){
    const dx=(x+0.5)*T-lake.x,dy=(y+0.5)*T-lake.y;
    const v=(dx*dx)/(lake.rx*lake.rx)+(dy*dy)/(lake.ry*lake.ry);
    if(v<1){ground[gi(x,y)]=WAT;solid[gi(x,y)]=1}else if(v<1.35&&ground[gi(x,y)]===GR)ground[gi(x,y)]=SAND;
  }
  camp={x:24*T,y:88*T};
  // campsite clearing
  for(let y=84;y<94;y++)for(let x=16;x<34;x++)if(ground[gi(x,y)]===GR)ground[gi(x,y)]=DIRT;
  decor.push({t:'fire',x:29*T,y:89*T});decor.push({t:'tent',x:19*T,y:88*T,c:'#e65c2f'});decor.push({t:'tent',x:31*T,y:92*T,c:'#3a7bd5'});
  markSolid(29,89,1,1);
  parkSpots.push({x:22*T,y:91*T,a:0.2,kind:'camp'},{x:27*T,y:86*T,a:-0.3,kind:'camp'},{x:17*T,y:92*T,a:1.2,kind:'camp'});
  // trailhead lot near highway
  for(let y=33;y<37;y++)for(let x=30;x<38;x++)ground[gi(x,y)]=LOT;
  parkSpots.push({x:31*T,y:35*T,a:Math.PI/2,kind:'lot'},{x:34*T,y:35*T,a:Math.PI/2,kind:'lot'},{x:37*T,y:35*T,a:-Math.PI/2,kind:'lot'});
  decor.push({t:'sign',x:33.5*T,y:33.2*T,text:'TRAILHEAD'});
  // cabin
  buildings.push({x:10,y:72,w:5,h:4,c:'#8a5a3b',hgt:10,cabin:true});markSolid(10,72,5,4);
  bigfoot={x:4*T,y:52*T};
  // trees everywhere else
  for(let y=1;y<MH-1;y++)for(let x=1;x<44;x++){
    const g=ground[gi(x,y)];if(g!==GR)continue;
    let nearRoad=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const gg=getG(x+dx,y+dy);if(gg===RD||gg===DIRT||gg===LOT)nearRoad=true}
    if(nearRoad)continue;
    const clearing=Math.sin(x*0.37)+Math.cos(y*0.29)+Math.sin((x+y)*0.21);
    if(clearing>1.6)continue;
    if(Math.abs(x-bigfoot.x/T)<2&&Math.abs(y-bigfoot.y/T)<2)continue;
    if(R()<0.62)addTree(x+rnd(0.3,0.7),y+rnd(0.3,0.7),'forest');
  }
  // forest decor: logs, mushrooms
  for(let k=0;k<40;k++){const x=rint(2,42),y=rint(2,93);if(!solid[gi(x,y)]&&ground[gi(x,y)]===GR)decor.push({t:R()<.5?'mush':'rock',x:(x+0.5)*T,y:(y+0.5)*T})}
}

// ===== Road graph for traffic =====
const nodes=[], nodeMap=new Map();
function nodeAt(px,py){const k=px+','+py;let n=nodeMap.get(k);if(!n){n={x:px,y:py,e:[],i:nodes.length};nodes.push(n);nodeMap.set(k,n)}return n}
function buildGraph(){
  // centerline px for road with c: (c+1)*T
  const byRoad=roads.map(()=>[]);
  roads.forEach((r,i)=>{
    // endpoints
    const cpx=(r.c+1)*T;
    const a=(r.a+1)*T, b=(r.b)*T;
    byRoad[i].push(r.h?nodeAt(a,cpx):nodeAt(cpx,a), r.h?nodeAt(b,cpx):nodeAt(cpx,b));
  });
  roads.forEach((r,i)=>roads.forEach((s,j)=>{
    if(r.h===s.h)return;
    const H=r.h?r:s,V=r.h?s:r;
    if(V.c+1>=H.a&&V.c+1<=H.b+1&&H.c+1>=V.a&&H.c+1<=V.b+1){
      const n=nodeAt((V.c+1)*T,(H.c+1)*T);
      byRoad[i].push(n);
    }
  }));
  roads.forEach((r,i)=>{
    const arr=[...new Set(byRoad[i])].sort((p,q)=>r.h?p.x-q.x:p.y-q.y);
    for(let k=0;k<arr.length-1;k++){const p=arr[k],q=arr[k+1];if(dist(p,q)<T)continue;p.e.push(q);q.e.push(p)}
  });
}

// ===== Static chunk rendering =====
const chunkCache=new Map();
function noise2(x,y){const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)}
const gcol={[GR]:['#5d9e4c','#56964a','#62a552'],[RD]:['#3a3f45'],[SW]:['#b9b6ad'],[LOT]:['#4a4f56'],[DIRT]:['#9b7a4f','#957449'],[WAT]:['#3c8fb8'],[DRV]:['#a9a59b'],[FLOOR]:['#9c968a'],[SAND]:['#d9c58f']};
function forestGrass(x,y){return noise2(x,y)<0.5?'#3f7d3a':'#447f3c'}
function drawChunk(cx,cy){
  const key=cx+','+cy;let c=chunkCache.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=CH*T;const g=c.getContext('2d');
  const ox=cx*CH*T, oy=cy*CH*T;
  g.translate(-ox,-oy);
  const tx0=cx*CH,ty0=cy*CH;
  for(let y=ty0-1;y<ty0+CH+1;y++)for(let x=tx0-1;x<tx0+CH+1;x++){
    if(!inMap(x,y))continue;const t=ground[gi(x,y)];
    let col=gcol[t][Math.floor(noise2(x,y)*gcol[t].length)];
    if(t===GR&&region[gi(x,y)]===FOREST)col=forestGrass(x,y);
    if(t===GR&&parkTiles.has(gi(x,y)))col=noise2(x,y)<.5?'#6db35a':'#67ad55';
    g.fillStyle=col;g.fillRect(x*T,y*T,T,T);
    if(t===GR){g.fillStyle='rgba(255,255,255,.06)';for(let k=0;k<3;k++){g.fillRect(x*T+noise2(x+k,y)*30,y*T+noise2(x,y+k)*30,2,4)}}
    if(t===SW||t===DRV){g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;g.strokeRect(x*T+.5,y*T+.5,T-1,T-1)}
    if(t===FLOOR){g.fillStyle='rgba(0,0,0,.07)';if((x+y)%2)g.fillRect(x*T,y*T,T,T)}
    if(t===DIRT){g.fillStyle='rgba(60,40,20,.25)';g.fillRect(x*T+noise2(x,y)*26,y*T+noise2(y,x)*26,4,3)}
    if(t===WAT){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x*T+noise2(x,y)*20,y*T+noise2(y,x)*26,10,2)}
  }
  // road markings
  for(const r of roads){
    const cpx=(r.c+1)*T;
    for(let t=r.a;t<=r.b;t++){
      const x=r.h?t:r.c, y=r.h?r.c:t;
      if(x<tx0-2||x>tx0+CH+1||y<ty0-2||y>ty0+CH+1)continue;
      // skip markings at intersections
      const perp=r.h?(getG(t,r.c-1)===RD||getG(t,r.c+2)===RD||getG(t+1,r.c-1)===RD&&getG(t-1,r.c-1)===RD):(getG(r.c-1,t)===RD||getG(r.c+2,t)===RD);
      if(perp)continue;
      if(r.dirt){g.fillStyle='rgba(70,50,25,.35)';if(r.h){g.fillRect(t*T,cpx-T*0.55,T,4);g.fillRect(t*T,cpx+T*0.45,T,4)}else{g.fillRect(cpx-T*0.55,t*T,4,T);g.fillRect(cpx+T*0.45,t*T,4,T)}continue}
      g.fillStyle='#e8c547';
      if(t%2===0){if(r.h)g.fillRect(t*T+4,cpx-1.5,T-8,3);else g.fillRect(cpx-1.5,t*T+4,3,T-8)}
      g.fillStyle='rgba(255,255,255,.35)';
      if(r.h){g.fillRect(t*T,cpx-T+2,T,1.5);g.fillRect(t*T,cpx+T-3.5,T,1.5)}else{g.fillRect(cpx-T+2,t*T,1.5,T);g.fillRect(cpx+T-3.5,t*T,1.5,T)}
    }
  }
  // crosswalks at city intersections
  for(const n of nodes){
    if(n.x<ox-3*T||n.x>ox+(CH+3)*T||n.y<oy-3*T||n.y>oy+(CH+3)*T)continue;
    if(region[gi(clamp(n.x/T|0,0,MW-1),clamp(n.y/T|0,0,MH-1))]!==CITY)continue;
    g.fillStyle='rgba(255,255,255,.55)';
    for(let k=-3;k<3;k++){
      g.fillRect(n.x+k*10+2,n.y-T-12,6,10);g.fillRect(n.x+k*10+2,n.y+T+2,6,10);
      g.fillRect(n.x-T-12,n.y+k*10+2,10,6);g.fillRect(n.x+T+2,n.y+k*10+2,10,6);
    }
  }
  // lot stall lines
  for(const l of lots){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(let x=l.x;x<=l.x+l.w;x++){g.beginPath();g.moveTo(x*T,l.y*T);g.lineTo(x*T,(l.y+1.6)*T);g.moveTo(x*T,(l.y+l.h)*T);g.lineTo(x*T,(l.y+l.h-1.6)*T);g.stroke()}}
  if(shop){const L=shop.lot;g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.strokeRect(L.x+6,L.y+6,L.w-12,L.h-12);
    g.fillStyle='rgba(255,210,63,.18)';g.beginPath();g.arc(shop.drop.x,shop.drop.y,shop.drop.r,0,7);g.fill();
    g.setLineDash([8,6]);g.strokeStyle='#ffd23f';g.lineWidth=3;g.beginPath();g.arc(shop.drop.x,shop.drop.y,shop.drop.r,0,7);g.stroke();g.setLineDash([]);
    g.fillStyle='#ffd23f';g.font='800 10px Archivo,sans-serif';g.textAlign='center';g.fillText('PRE-OWNED',shop.drop.x,shop.drop.y-4);g.fillText('GLASS DROP',shop.drop.x,shop.drop.y+9);
    g.fillStyle='rgba(18,122,132,.5)';g.fillRect(shop.vanSpot.x-26,shop.vanSpot.y-16,52,32);g.fillStyle='#fff';g.fillText('VAN',shop.vanSpot.x,shop.vanSpot.y+4)}
  // decor (flat)
  for(const d of decor)drawDecor(g,d);
  // houses
  for(const h of houses)if(rectNear(h,tx0,ty0))drawHouse(g,h);
  for(const b of buildings)if(rectNear(b,tx0,ty0))drawBuilding(g,b);
  for(const t of trees)if(Math.abs(t.x-(ox+CH*T/2))<CH*T/2+40&&Math.abs(t.y-(oy+CH*T/2))<CH*T/2+40)drawTree(g,t);
  chunkCache.set(key,c);return c;
}
function rectNear(b,tx0,ty0){return b.x<tx0+CH+2&&b.x+b.w>tx0-2&&b.y<ty0+CH+2&&b.y+b.h>ty0-2}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function shade(hex,f){let n=parseInt(hex.slice(1),16),r=n>>16,gg=n>>8&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);gg=Math.round((t-gg)*p+gg);b=Math.round((t-b)*p+b);return'#'+((1<<24)+(r<<16)+(gg<<8)+b).toString(16).slice(1)}
function drawBuilding(g,b){
  const x=b.x*T,y=b.y*T,w=b.w*T,h=b.h*T,H=b.hgt||14;
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x+8,y+8,w,h);
  // south wall
  g.fillStyle=shade(b.c,-0.35);g.fillRect(x,y+h-H*0.6,w,H*0.6);
  // windows on wall
  if(!b.shop&&!b.cabin){g.fillStyle='rgba(160,220,240,.65)';for(let wx=x+8;wx<x+w-10;wx+=18)g.fillRect(wx,y+h-H*0.5,10,H*0.3)}
  // roof
  g.fillStyle=b.c;g.fillRect(x,y-H*0.4,w,h-H*0.2);
  g.strokeStyle=shade(b.c,-0.25);g.lineWidth=4;g.strokeRect(x+2,y-H*0.4+2,w-4,h-H*0.2-4);
  if(b.cabin){g.fillStyle='#6b3f26';for(let k=0;k<h;k+=8)g.fillRect(x,y-H*0.4+k,w,3);g.fillStyle='#555';g.fillRect(x+w-24,y-2,10,10);return}
  if(b.shop){
    // white roof with the sign painted on top
    g.fillStyle='#127a84';g.font='400 30px "Archivo Black",Archivo,sans-serif';g.textAlign='left';g.textBaseline='middle';
    g.fillText('MOBILE GLASS',x+16,y+18);
    g.font='800 12px Archivo,sans-serif';g.fillText('SERVICE  ·  ALL WEATHER, INCLUDING TORNADO\'S!',x+18,y+48);
    drawTornadoIcon(g,x+w-52,y+30,0.9);
    g.fillStyle='#7fc4d6';g.save();g.translate(x+w-110,y+30);g.rotate(-0.4);rr(g,-9,-16,18,32,4);g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke();g.restore();
    // door + awning
    g.fillStyle='#127a84';g.fillRect(x+w/2-40,y+h-10,80,10);g.fillStyle='#fff';for(let k=0;k<8;k++)g.fillRect(x+w/2-40+k*10,y+h-10,5,10);
    g.textBaseline='alphabetic';return;
  }
  // rooftop details
  const r=mulberry(Math.floor(b.seed*1e9));
  for(let k=0;k<b.ac;k++){const ax=x+12+r()*(w-40),ay=y+r()*(h-36);g.fillStyle='#d0d3d6';g.fillRect(ax,ay,18,14);g.fillStyle='#9aa0a6';g.beginPath();g.arc(ax+9,ay+7,5,0,7);g.fill()}
  if(r()<0.5){g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x+w*0.55,y+h*0.25,w*0.3,h*0.3)}
  if(b.sign){g.font='800 11px Archivo,sans-serif';g.textAlign='center';const tw=Math.min(w-8,g.measureText(b.sign).width+12);g.fillStyle='#1b1d22';g.fillRect(x+w/2-tw/2,y+h-H*0.6-16,tw,16);g.fillStyle='#ffe08a';g.fillText(b.sign,x+w/2,y+h-H*0.6-4,w-14)}
}
function drawTornadoIcon(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#111';g.fillStyle='#fff';g.lineWidth=2;
  for(let k=0;k<5;k++){g.beginPath();g.ellipse(-k*2,-18+k*8,22-k*4,5-k*0.6,0,0,7);g.fill();g.stroke()}g.restore()}
function drawHouse(g,h){
  const x=h.x*T,y=h.y*T,w=h.w*T,hh=h.h*T;
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+7,y+7,w,hh);
  g.fillStyle=h.c;g.fillRect(x,y,w,hh);
  // gable roof
  g.fillStyle=h.r;g.fillRect(x-3,y-6,w+6,hh*0.5+6);g.fillStyle=shade(h.r,-0.25);g.fillRect(x-3,y+hh*0.5,w+6,hh*0.5-6);
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.moveTo(x-3,y+hh*0.5);g.lineTo(x+w+3,y+hh*0.5);g.stroke();
  g.fillStyle='rgba(255,255,255,.1)';for(let k=0;k<5;k++)g.fillRect(x-3,y-6+k*10,w+6,2);
  // chimney
  g.fillStyle='#8a5040';g.fillRect(x+w*0.2,y+4,10,10);
  // fence for yard
  g.strokeStyle='#efe9dc';g.lineWidth=2;const fy=h.top?y+hh+T*3:y-T*3;g.setLineDash([3,3]);g.strokeRect(x-T*0.4,Math.min(fy,y+hh),w+T*0.4,Math.abs(fy-(h.top?y+hh:y)));g.setLineDash([]);
  if(h.gf){g.fillStyle='#ff4f8b';const hx=x+w/2,hy=y+hh*0.3;g.beginPath();g.arc(hx-6,hy,7,0,7);g.arc(hx+6,hy,7,0,7);g.fill();g.beginPath();g.moveTo(hx-13,hy+3);g.lineTo(hx,hy+16);g.lineTo(hx+13,hy+3);g.fill();
    g.fillStyle='#fff';g.font='800 9px Archivo,sans-serif';g.textAlign='center';g.fillText("CHARLIE'S GIRLFRIEND",x+w/2,y+hh+12)}
  // mailbox
  const mx=x+w-6,my=h.top?y-T*1.4:y+hh+T*1.4;g.fillStyle='#333';g.fillRect(mx,my,6,4);
}
function drawTree(g,t){
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(t.x+6,t.y+7,t.r,t.r*0.85,0,0,7);g.fill();
  if(t.kind==='forest'&&t.s<0.5){ // pine
    for(let k=0;k<3;k++){g.fillStyle=k%2?shade(t.c,-0.15):t.c;g.beginPath();for(let a=0;a<9;a++){const ang=a/9*Math.PI*2+t.s*3,rr2=(t.r-k*5)*(a%2?0.75:1);g.lineTo(t.x+Math.cos(ang)*rr2,t.y+Math.sin(ang)*rr2)}g.closePath();g.fill()}
  }else{
    g.fillStyle=shade(t.c,-0.2);g.beginPath();g.arc(t.x,t.y,t.r,0,7);g.fill();
    g.fillStyle=t.c;g.beginPath();g.arc(t.x-t.r*0.2,t.y-t.r*0.2,t.r*0.78,0,7);g.fill();
    g.fillStyle=shade(t.c,0.18);g.beginPath();g.arc(t.x-t.r*0.35,t.y-t.r*0.38,t.r*0.38,0,7);g.fill();
  }
}
function drawDecor(g,d){
  switch(d.t){
    case'fountain':g.fillStyle='#bbb';g.beginPath();g.arc(d.x,d.y,28,0,7);g.fill();g.fillStyle='#4aa8d8';g.beginPath();g.arc(d.x,d.y,22,0,7);g.fill();g.fillStyle='#ddd';g.beginPath();g.arc(d.x,d.y,6,0,7);g.fill();break;
    case'chair':g.fillStyle='#2f7d4a';g.fillRect(d.x-9,d.y-9,18,18);g.fillStyle='#3fa463';g.fillRect(d.x-7,d.y-7,14,10);g.fillStyle='#ffd23f';g.font='800 8px Archivo,sans-serif';g.textAlign='center';g.fillText("CHARLIE'S SPOT",d.x,d.y+20);break;
    case'bench':g.fillStyle='#7a5230';g.fillRect(d.x-6,d.y-16,12,32);break;
    case'pool':g.fillStyle='#e8e8e8';rr(g,d.x-4,d.y-4,d.w+8,d.h+8,10);g.fill();g.fillStyle='#4cc3e6';rr(g,d.x,d.y,d.w,d.h,8);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(d.x+10,d.y+12,30,3);g.fillStyle='#ff6b9a';g.beginPath();g.arc(d.x+d.w-20,d.y+d.h/2,7,0,7);g.fill();break;
    case'gnome':g.fillStyle='#d33';g.beginPath();g.moveTo(d.x,d.y-8);g.lineTo(d.x-5,d.y+3);g.lineTo(d.x+5,d.y+3);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(d.x,d.y+4,4,0,7);g.fill();break;
    case'fire':g.fillStyle='#555';g.beginPath();g.arc(d.x,d.y,14,0,7);g.fill();g.fillStyle='#ff8c2a';g.beginPath();g.arc(d.x,d.y,8,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(d.x,d.y,4,0,7);g.fill();break;
    case'tent':g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(d.x+4,d.y-18);g.lineTo(d.x+28,d.y+22);g.lineTo(d.x-20,d.y+22);g.fill();g.fillStyle=d.c;g.beginPath();g.moveTo(d.x,d.y-22);g.lineTo(d.x+24,d.y+18);g.lineTo(d.x-24,d.y+18);g.fill();g.fillStyle=shade(d.c,-0.3);g.beginPath();g.moveTo(d.x,d.y-22);g.lineTo(d.x+24,d.y+18);g.lineTo(d.x,d.y+18);g.fill();break;
    case'mush':g.fillStyle='#e04a3a';g.beginPath();g.arc(d.x,d.y,5,0,7);g.fill();g.fillStyle='#fff';g.fillRect(d.x-2,d.y-2,2,2);break;
    case'rock':g.fillStyle='#8a8f94';g.beginPath();g.ellipse(d.x,d.y,9,6,0.4,0,7);g.fill();g.fillStyle='#a3a8ad';g.beginPath();g.ellipse(d.x-2,d.y-2,5,3,0.4,0,7);g.fill();break;
    case'sign':g.fillStyle='#6b4a2a';g.fillRect(d.x-34,d.y-9,68,18);g.fillStyle='#f2e6c8';g.font='800 10px Archivo,sans-serif';g.textAlign='center';g.fillText(d.text,d.x,d.y+4);break;
  }
}
// minimap base
let miniBase=null;
function buildMini(){
  miniBase=document.createElement('canvas');miniBase.width=MW;miniBase.height=MH;const g=miniBase.getContext('2d');const im=g.createImageData(MW,MH);
  const cols={[GR]:[80,140,70],[RD]:[40,44,50],[SW]:[170,170,160],[LOT]:[70,75,82],[DIRT]:[150,118,78],[WAT]:[60,143,184],[DRV]:[160,158,150],[FLOOR]:[150,145,135],[SAND]:[217,197,143]};
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=gi(x,y);let c=cols[ground[i]];if(solid[i]&&ground[i]!==WAT)c=region[i]===FOREST?[40,90,45]:[200,190,175];if(ground[i]===GR&&region[i]===FOREST&&!solid[i])c=[66,120,60];const o=i*4;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255}
  for(const h of houses)for(let y=h.y;y<h.y+h.h;y++)for(let x=h.x;x<h.x+h.w;x++){const o=gi(x,y)*4;im.data[o]=170;im.data[o+1]=90;im.data[o+2]=70}
  if(shop){const b=shop.b;for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){const o=gi(x,y)*4;im.data[o]=18;im.data[o+1]=200;im.data[o+2]=215}}
  g.putImageData(im,0,0);
}
