// ===== PIXEL EDITION: cars, people, Doug, portraits =====
// ---------- cars (top-down, facing +x, painted at art resolution) ----------
const QCAR=new Map();
function qCarSprite(c){const key=c.type+c.col+(c.windshield?1:0)+(c.patch?1:0);let s=QCAR.get(key);if(s)return s;
  const L=Math.round(c.L/ART),W=Math.round(c.W/ART),P=1;const[cv,q]=qmk(L+2*P,W+2*P);q.translate(P,P);
  const C=c.type==='van'?'#f3f4f0':c.type==='cop'?'#f2f2f2':c.col,Lc=qsh(C,.3),LL=qsh(C,.55),D=qsh(C,-.28),DD=qsh(C,-.5);
  // wheels peeking out at the corners
  for(const wx of[Math.round(L*.16),Math.round(L*.72)]){qR(q,wx,-1,4,1,'#15131a');qR(q,wx,W,4,1,'#15131a')}
  // body with clipped corners
  qR(q,1,0,L-2,W,C);qR(q,0,1,L,W-2,C);
  qR(q,1,0,L-2,1,Lc);qR(q,1,W-1,L-2,1,D);qR(q,0,1,1,W-2,D);qR(q,L-1,1,1,W-2,Lc);
  const cx=L/2,at=f=>Math.round(cx+f*L);
  if(c.type==='cart'){qR(q,1,1,Math.round(L*.6),W-2,'#e9e9e4');qR(q,1,1,Math.round(L*.6),1,'#ffffff');qR(q,at(.28),1,2,W-2,'#7fc4d6');qR(q,at(.1),2,3,W-4,qsh(C,-.15))}
  else if(c.type==='cop'){qR(q,0,1,at(-.22),W-2,'#1d1f26');qR(q,at(.22),1,L-at(.22),W-2,'#1d1f26');qR(q,1,0,at(-.22),1,'#3a3d48');qR(q,at(.22),0,L-at(.22)-1,1,'#3a3d48');qR(q,1,W-1,L-2,1,'#14161a');
    qR(q,at(-.3),2,at(.12)-at(-.3),W-4,'#e2e2e2');qR(q,at(-.3),2,at(.12)-at(-.3),1,'#ffffff');qT3(q,'RAY',at(-.26),Math.round(W/2)-2,'#1d1f26')}
  else if(c.type==='van'){qR(q,1,1,at(.2),W-2,'#f9f9f6');qR(q,1,1,at(.2),1,'#ffffff');qR(q,1,Math.round(W/2)-1,at(.2),2,'#127a84');qR(q,1,Math.round(W/2)+1,at(.2),1,'#0c5960');qT3(q,'MG',at(-.1),Math.round(W/2)-6,'#127a84')}
  else if(c.type==='truck'){qR(q,1,1,at(-.05),W-2,qsh(C,-.55));qR(q,2,2,at(-.05)-2,W-4,qsh(C,-.35));qR(q,1,1,at(-.05),1,Lc);qR(q,at(-.05),1,at(.1)-at(-.05),W-2,qsh(C,-.15));qR(q,at(-.05),1,at(.1)-at(-.05),1,Lc)}
  else{const rb=at(c.type==='mini'||c.type==='suv'?-.36:-.3),rf=at(.1);qR(q,rb,1,rf-rb,W-2,qsh(C,c.type==='sport'?-.22:-.14));qR(q,rb,1,rf-rb,1,qsh(C,.1));qR(q,rb-2,2,2,W-4,'#4f7f95');qP(q,rb-2,2,'#8fb6cf');
    if(c.type==='sport'){qR(q,0,Math.round(W/2)-1,L,2,'#f2f2f2')}
    if(c.type==='beige'){qT3(q,'STM',rb+1,Math.round(W/2)-2,'#5a4a2a')}}
  // hood highlight
  if(c.type!=='cart'&&c.type!=='truck'||c.type==='truck'){qR(q,at(.28),2,Math.max(2,at(.42)-at(.28)),1,'rgba(255,255,255,.35)')}
  // windshield
  const wx=at(.1),ww=Math.max(2,at(.25)-at(.1));
  if(c.type!=='cart'){if(c.windshield){qR(q,wx,1,ww,W-2,'#7fb9d4');qR(q,wx+ww-1,1,1,W-2,'#b9e6f4');qR(q,wx,1,1,W-2,'#4f86a6');qP(q,wx+1,2,'#ffffff');qP(q,wx+1,3,'#e8f8fb')}
    else{qR(q,wx,1,ww,W-2,'#151519');qP(q,wx+ww-1,1,'#9fd8ec');qP(q,wx+ww-1,W-2,'#9fd8ec');qP(q,wx,2,'#9fd8ec');qP(q,wx+ww-2,W-3,'#9fd8ec')}}
  if(c.patch){qR(q,at(-.1),0,4,2,'#8a8f94')}
  // lights
  qR(q,L-1,1,1,2,'#ffe9a0');qR(q,L-1,W-3,1,2,'#ffe9a0');qR(q,0,1,1,2,'#a01818');qR(q,0,W-3,1,2,'#a01818');
  q.setTransform(1,0,0,1,0,0);s=qOut(cv,'#121016');QCAR.set(key,s);
  const[sh,sq]=qmk(s.width,s.height);sq.drawImage(s,0,0);sq.globalCompositeOperation='source-in';sq.fillStyle='rgba(8,6,16,.32)';sq.fillRect(0,0,s.width,s.height);s.shadow=sh;return s}
function drawCar(g,c){
  const s=qCarSprite(c),w=s.width*ART,h=s.height*ART,L=Math.round(c.L/ART),W=Math.round(c.W/ART);
  g.save();g.translate(c.x+3,c.y+4);g.rotate(c.a);g.drawImage(s.shadow,-w/2,-h/2,w,h);g.restore();
  g.save();g.translate(c.x,c.y);g.rotate(c.a);g.drawImage(s,-w/2,-h/2,w,h);
  const X=-L,Y=-W;// world units, rear-left corner of the body (art px * 2)
  const px=(ax,ay,aw,ah,col)=>{g.fillStyle=col;g.fillRect(X+ax*ART,Y+ay*ART,aw*ART,ah*ART)};
  if(c.type==='cop'){const fl=!c.patrol&&Math.sin(game.t*16)>0;const mid=Math.round(L/2);px(mid-1,1,2,Math.floor(W/2)-1,fl?'#ff2a2a':'#5a1010');px(mid-1,Math.floor(W/2),2,Math.ceil(W/2)-1,fl?'#1a2a6a':'#2a6aff');
    if(!c.patrol){g.fillStyle=fl?'rgba(255,40,40,.18)':'rgba(40,100,255,.18)';g.beginPath();g.arc(0,fl?-6:6,30,0,7);g.fill()}}
  if(c.type==='cart'){const fl=Math.sin(game.t*14)>0;px(Math.round(L*.3),1,2,W-2,fl?'#ffb300':'#ff6a00')}
  if(c.type==='van'){const n=Math.max(0,c.load||0);for(let i=0;i<n;i++){px(3+i*5,-1,4,2,'#bfe9f7');px(3+i*5,-1,4,1,'#ffffff')}}
  const on=c.alarm>0&&Math.sin(game.t*16)>0;
  if(on){px(L-1,1,1,2,'#fffbe0');px(L-1,W-3,1,2,'#fffbe0');g.fillStyle='rgba(255,240,150,.22)';g.beginPath();g.arc(0,0,c.L*0.7,0,7);g.fill()}
  if(c.brake||on){px(0,1,1,2,'#ff3030');px(0,W-3,1,2,'#ff3030')}
  g.restore()}

// ---------- people: 3/4 view, 4 directions, 3 frames, 12x16 art px ----------
const QPPL=new Map();
function qLook(p){
  if(p.id==='dad')return{skin:'#f0b894',hair:'#b4b9c2',hs:'swept',shirt:'#2f2f3a',pants:'#43679e',beard:'#f5f4ef',glasses:'#141419'};
  if(p.id==='skip')return{skin:'#e3b48f',hair:'#15131a',hs:'short',shirt:'#ececec',pants:'#3b4a63',tank:true,tattoo:'#2b4a9b'};
  if(p.kind==='staff')return{skin:'#f1c9a5',hair:'#6b3b1d',hs:'bun',shirt:'#127a84',pants:'#3a3340',glasses:'#2a2230'};
  if(p.kind==='emily')return{skin:'#f1c9a5',hair:'#e2c27a',hs:'long',shirt:'#d94f8a',pants:'#3b5b9a'};
  if(p.kind==='bigfoot')return{skin:'#4a2e1a',hair:'#5a3a22',hs:'fur',shirt:'#5a3a22',pants:'#5a3a22',fur:true};
  if(!p._pants)p._pants=['#3b4a63','#4a3a2a','#2f2f36','#5a6b7a','#6b5a3a'][Math.floor(Math.random()*5)];
  return{skin:p.skin||'#e0ac83',hair:p.hair||'#333',hs:p.bald?'bald':p.longHair?'long':'short',hat:p.hat?(p.shirt||'#444'):null,shirt:p.shirt||'#888',pants:p._pants,glasses:p.glasses?'#141419':null,small:!!p.small}}
function qPerson(look,dir,fr){const key=(look._k||(look._k=JSON.stringify(look)))+dir+fr;let s=QPPL.get(key);if(s)return s;
  const sm=look.small,bodyH=sm?3:4,legH=sm?2:3,H=8+bodyH+legH+1;const[cv,q]=qmk(12,H);const k=look,SK=k.skin,SKD=qsh(SK,-.18),HR=k.hair,HRL=qsh(HR,.25),HRD=qsh(HR,-.25),SH=k.shirt,SHD=qsh(SH,-.2),SHL=qsh(SH,.18),PA=k.pants,PAD=qsh(PA,-.25),SHOE='#2a2228';
  const B0=8,L0=8+bodyH,F=H-1;const step=fr===1?1:fr===2?-1:0;
  const legs=()=>{ if(dir==='right'){const a=step;// stride
      if(a===0){qR(q,5,L0,3,legH,PA);qR(q,5,L0,1,legH,PAD);qR(q,5,F,4,1,SHOE)}
      else{qR(q,4,L0,2,legH,PAD);qR(q,3,F,3,1,SHOE);qR(q,7,L0,2,legH,PA);qR(q,7,F,3,1,SHOE)}}
    else{const lu=step===1?1:0,ru=step===-1?1:0;qR(q,3,L0,3,legH-lu,PA);qR(q,6,L0,3,legH-ru,PA);qR(q,5,L0+1,1,legH-1,PAD);qR(q,6,L0+1,1,legH-1,PAD);
      qR(q,3,F-lu,3,1,SHOE);qR(q,6,F-ru,3,1,SHOE);if(dir==='up'){qR(q,3,F-lu,3,1,qsh(SHOE,.15));qR(q,6,F-ru,3,1,qsh(SHOE,.15))}}};
  const torso=()=>{const armC=k.tank||k.fur?SK:SH;
    if(dir==='right'){qR(q,4,B0,5,bodyH,SH);qR(q,4,B0,5,1,SHL);qR(q,4,B0,1,bodyH,SHD);const ax=step===1?7:step===-1?4:6;qR(q,ax,B0+1,2,bodyH-1,armC);qR(q,ax,B0+bodyH-1,2,1,SK);if(k.tattoo)qP(q,ax,B0+1,k.tattoo)}
    else{qR(q,3,B0,6,bodyH,SH);qR(q,2,B0,8,1,SH);qR(q,3,B0,6,1,SHL);qR(q,3,B0+bodyH-1,6,1,SHD);
      const la=step===1?-1:0,ra=step===-1?-1:0;qR(q,1,B0+1,2,bodyH-1+la,armC);qR(q,9,B0+1,2,bodyH-1+ra,armC);qR(q,1,B0+bodyH-1+la,2,1,SK);qR(q,9,B0+bodyH-1+ra,2,1,SK);
      if(k.tattoo){qP(q,1,B0+1,k.tattoo);qP(q,10,B0+2,k.tattoo);qP(q,9,B0+1,'#7a2b3a')}
      if(k.tank&&dir==='down'){qR(q,4,B0,1,1,SK);qR(q,7,B0,1,1,SK)}}};
  const head=()=>{
    if(dir==='right'){qR(q,3,1,7,6,SK);qR(q,4,0,5,1,SK);qR(q,4,7,5,1,SK);qR(q,10,4,1,1,SK);qR(q,3,4,1,2,SKD);
      if(k.hs!=='bald'){qR(q,3,0,6,2,HR);qR(q,3,2,3,3,HR);qR(q,2,1,2,3,HR);qR(q,4,0,4,1,HRL);if(k.hs==='long')qR(q,2,2,4,6,HR);if(k.hs==='bun')qR(q,1,1,2,3,HRD);if(k.hs==='swept'){qR(q,3,0,6,1,HRL);qP(q,4,1,'#e8ebef')}if(k.hs==='fur')qR(q,3,1,7,7,HR)}
      else qP(q,5,1,qsh(SK,.3));
      if(k.hat){qR(q,3,0,6,2,k.hat);qR(q,6,2,5,1,qsh(k.hat,-.2))}
      if(!k.fur){qP(q,8,3,qsh(HR,-.1));qP(q,8,4,'#2a2230')}else{qP(q,8,4,'#2a1a0e')}
      if(k.glasses){qR(q,6,4,4,1,k.glasses);qP(q,8,4,'#9fd3e6');qP(q,9,4,k.glasses)}
      if(k.beard){qR(q,6,5,4,3,k.beard);qR(q,7,8,3,1,k.beard);qP(q,6,7,qsh(k.beard,-.2));qP(q,10,5,SK)}}
    else{qR(q,2,1,8,6,SK);qR(q,3,0,6,1,SK);qR(q,3,7,6,1,SK);
      if(dir==='up'){qR(q,2,0,8,7,HR);qR(q,3,0,6,1,HRL);qR(q,3,7,6,1,SKD);if(k.hs==='bald'){qR(q,2,0,8,6,SK);qR(q,4,1,3,1,qsh(SK,.3))}if(k.hs==='long')qR(q,2,6,8,3,HR);if(k.hs==='bun')qR(q,5,0,2,2,HRD);if(k.hs==='swept'){for(let i=3;i<9;i+=2)qR(q,i,1,1,4,HRL)}
        if(k.beard){qP(q,2,6,k.beard);qP(q,9,6,k.beard)}if(k.hat)qR(q,2,0,8,3,k.hat)}
      else{qR(q,2,3,1,3,SKD);
        if(k.hs!=='bald'){qR(q,2,0,8,2,HR);qR(q,3,0,6,1,HRL);qR(q,2,2,1,2,HR);qR(q,9,2,1,2,HR);if(k.hs==='long'){qR(q,1,1,2,5,HR);qR(q,9,1,2,5,HR)}if(k.hs==='bun')qR(q,5,0,2,1,HRD);if(k.hs==='swept'){qR(q,3,0,6,1,'#e8ebef');qP(q,4,1,HRL);qP(q,7,1,HRL)}if(k.hs==='fur'){qR(q,1,0,10,8,HR);qR(q,3,2,6,4,SK)}}
        else qR(q,4,1,3,1,qsh(SK,.3));
        if(k.hat){qR(q,2,0,8,2,k.hat);qR(q,1,2,10,1,qsh(k.hat,-.2))}
        qP(q,4,4,'#2a2230');qP(q,7,4,'#2a2230');qR(q,5,6,2,1,SKD);
        if(k.glasses){qR(q,3,4,6,1,k.glasses);qP(q,4,4,'#9fd3e6');qP(q,7,4,'#9fd3e6')}
        if(k.beard){qR(q,3,5,6,3,k.beard);qR(q,4,8,4,1,k.beard);qR(q,5,9,2,1,k.beard);qR(q,4,5,4,1,qsh(k.beard,-.08));qP(q,8,7,qsh(k.beard,-.2));qR(q,5,6,2,1,'#8a6a60')}}}};
  if(dir==='up'){legs();torso();head()}else{legs();torso();head()}
  s=qOut(cv,'#1c1724');if(dir==='left')s=qFlip(s);QPPL.set(key,s);return s}
function qDir(a){const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)*0.9?(c>0?'right':'left'):(s>0?'down':'up')}
function drawPerson(g,p,opt={}){
  const sig=(p.id||p.kind)+(p.shirt||'')+(p.hair||'')+(p.skin||'');if(p._sig!==sig){p._sig=sig;p._look=qLook(p)}const look=p._look;const moving=Math.hypot(p.vx||0,p.vy||0)>6||(p.walk&&p.walk!==p._lw);p._lw=p.walk;
  let dir=qDir(p.a||0);if(p.spin>0)dir=['down','right','up','left'][Math.floor(game.t*12)%4];
  const sw=Math.sin(p.walk||0);const fr=moving?(sw>0.2?1:sw<-0.2?2:0):0;
  const s=qPerson(look,dir==='left'?'right':dir,fr);const im=dir==='left'?qPersonL(look,fr,s):s;
  const sc=(p.kind==='bigfoot'?1.5:1)*ART;const w=im.width*sc,h=im.height*sc;
  g.fillStyle='rgba(10,8,24,.3)';g.beginPath();g.ellipse(p.x,p.y+7,8*(sc/ART),3,0,0,7);g.fill();
  const x=Math.round(p.x/ART)*ART-w/2,y=Math.round(p.y/ART)*ART+9-h;
  g.drawImage(im,x,y,w,h);
  if(p.carry){for(let i=0;i<p.carry;i++){const gx=x+(dir==='left'?w-4*ART:0)+(dir==='left'?-i:i)*ART,gy=y+7*ART-i*ART;g.fillStyle='#2f5b68';g.fillRect(gx-ART,gy-ART,5*ART,8*ART);g.fillStyle='#bfe9f7';g.fillRect(gx,gy,3*ART,6*ART);g.fillStyle='#ffffff';g.fillRect(gx,gy,ART,2*ART)}}
  if(p.id==='skip'&&game.onBreak){const fx=dir==='left'?x+2*ART:x+w-3*ART,fy=y+6*ART;g.fillStyle='#f4f4f4';g.fillRect(fx,fy,2*ART,ART);g.fillStyle=Math.sin(game.t*6)>0?'#ff6a00':'#ffb020';g.fillRect(fx+(dir==='left'?-ART:2*ART),fy,ART,ART);
    const ph=(game.t*0.8)%1;g.fillStyle=`rgba(230,230,235,${0.6*(1-ph)})`;g.fillRect(fx+ART*(1+Math.sin(ph*6)),fy-ph*24,ART*(1+ph*2),ART*(1+ph*2))}
  if(p.id==='dad'&&game.imode>0){const ph=(game.t*1.6)%1;g.fillStyle=`rgba(255,255,255,${0.7*(1-ph)})`;const nx=dir==='left'?x+ART:dir==='right'?x+w-ART:x+w/2;g.fillRect(nx-ART+(dir==='left'?-ph*10:dir==='right'?ph*10:0),y+5*ART+ph*6,ART*(1+ph*2),ART*(1+ph*2))}
}
const QPL=new Map();function qPersonL(look,fr,s){if(!QPL.has(s))QPL.set(s,qFlip(s));return QPL.get(s)}

// ---------- Doug the Stapler (3/4 side view) ----------
function qDougFrame(k,tuck){const[c,q]=qmk(26,26);const Y=6;
  const RED='#e3342b',RL='#ff6b5e',RH='#ffb4aa',RD='#9c1d1d',MET='#a3aab3',ML='#d6dbe1',MD='#6a7079';
  const lt=tuck?1:0;qR(q,6,Y+12,2,3-lt,'#26222b');qR(q,17,Y+12,2,3-lt,'#26222b');qR(q,5,Y+14-lt,4,1,'#26222b');qR(q,16,Y+14-lt,4,1,'#26222b');
  qR(q,1,Y+8,24,4,MET);qR(q,1,Y+8,24,1,ML);qR(q,1,Y+11,24,1,MD);qP(q,22,Y+9,ML);
  qR(q,19,Y+1,6,8,MD);qR(q,19,Y+1,6,1,MET);qP(q,22,Y+4,ML);
  for(let i=1;i<=23;i++){const off=Math.round((23-i)*k);let top=Y-1,bot=Y+6;if(i===1){top=Y+1;bot=Y+5}else if(i===2)top=Y;
    const y0=top-off,y1=bot-off;qR(q,i,y0,1,y1-y0+1,RED);qP(q,i,y0,RH);qP(q,i,y0+1,RL);qP(q,i,y1,RD);
    if(off>0&&i<19){qR(q,i,y1+1,1,Y+8-(y1+1),'#3b1218');if(i<=3)qP(q,i,Y+7,'#e8ecf0')}}
  for(const ex of[3,8]){const o=Math.round((23-ex-1)*k);qR(q,ex,Y+1-o,3,3,'#ffffff');qR(q,ex,Y+2-o,2,2,'#1a1622');qP(q,ex+2,Y+1-o,'#ffffff');qR(q,ex,Y-o,3,1,RD)}
  for(let i=11;i<18;i++)qP(q,i,Y-1-Math.round((23-i)*k),'#ffd9d4');
  return qOut(c)}
const QDOUG={closed:qDougFrame(0,0),half:qDougFrame(.12,0),open:qDougFrame(.24,0),label:qLabel('DOUG','#ffffff','rgba(20,10,20,.55)')};
function drawDoug(g,d){const b=Math.round(Math.sin(game.t*3)*1);const ch=d.chomp>0;const im=ch?(Math.floor(d.chomp*20)%2?QDOUG.open:QDOUG.half):(Math.sin(game.t*1.7)>.97?QDOUG.half:QDOUG.closed);
  g.fillStyle='rgba(10,8,24,.3)';g.beginPath();g.ellipse(d.x,d.y+10,22,5,0,0,7);g.fill();
  g.drawImage(im,Math.round(d.x/ART)*ART-im.width,Math.round(d.y/ART)*ART-im.height*ART+14-b*ART,im.width*ART,im.height*ART);
  g.drawImage(QDOUG.label,Math.round(d.x/ART)*ART-QDOUG.label.width,Math.round(d.y/ART)*ART-im.height*ART+10-b*ART-QDOUG.label.height*ART,QDOUG.label.width*ART,QDOUG.label.height*ART)}
// Bino's front desk
const QDESK=(()=>{const[c,q]=qmk(22,10);qR(q,0,0,22,4,'#9a6a40');qR(q,0,0,22,1,'#b8875a');qR(q,0,4,22,6,'#7a5230');for(let x=2;x<22;x+=5)qR(q,x,5,1,4,'#6a4426');qR(q,14,-0,6,3,'#2a2f36');qR(q,15,0,4,2,'#7fc4d6');qR(q,3,1,5,2,'#f4f2ea');qP(q,9,1,'#e0302a');return qOut(c,'#2a1a10')})();
function drawDesk(g,st){const x=Math.round(st.x/ART)*ART-22,y=Math.round(st.y/ART)*ART+6;g.drawImage(QDESK,x,y,QDESK.width*ART,QDESK.height*ART);
  if(tornado||game.binoCam>0){g.fillStyle='#6b3b1d';g.fillRect(st.x-5+Math.round(Math.sin(game.t*40))*ART,st.y+14,10,6);g.fillStyle='#f1c9a5';g.fillRect(st.x-3+Math.round(Math.sin(game.t*40))*ART,st.y+18,6,4)}}

// ---------- portraits (48x48) for dialog, HUD and minigames ----------
function qBgP(q,a,b){qR(q,0,0,48,48,a);for(let j=0;j<40;j++)for(let i=0;i<48;i++)if((i+j*2)%7===0)qP(q,i,j,b);qR(q,0,40,48,8,qsh(a,-.2))}
function qFace(o,talk){const[c,q]=qmk(48,48);qBgP(q,o.bg,o.bg2);const[l,p]=qmk(48,48);
  const SK=o.skin,SKS=qsh(SK,-.16),SKH=qsh(SK,.25),HA=o.hair,HAD=qsh(HA,-.25),HAL=qsh(HA,.3);
  // long hair hangs down her back, behind the shoulders
  if(o.hs==='long'){qE(p,24,21,17,13,HAD);qE(p,24,21,16,12,HA);qR(p,8,20,8,20,HAD);qR(p,9,20,6,20,HA);qR(p,32,20,8,20,HAD);qR(p,33,20,6,20,HA)}
  // shoulders
  qE(p,24,50,21,12,qsh(o.shirt,-.12));qE(p,24,49,17,9,o.shirt);qR(p,19,38,10,6,SKS);
  if(o.hs==='bun'){qE(p,24,7,6,5,HAD);qE(p,23,6,4,3,HA)}
  qE(p,24,17,14,11,HAD);qE(p,23,16,13,10,HA);
  qE(p,10,25,2,3,SKS);qE(p,38,25,2,3,SKS);
  qE(p,24,25,12,14,SKS);qE(p,23,24,11,13,SK);
  // hair fringe
  if(o.hs==='short'){qR(p,12,11,24,4,HA);for(let i=12;i<36;i+=3)qP(p,i,15,HA);for(let i=13;i<35;i+=4){qP(p,i,12,HAL);qP(p,i+1,11,HAL)}}
  else if(o.hs==='long'){qR(p,12,11,24,5,HA);qR(p,11,14,3,10,HA);qR(p,34,14,3,10,HA);for(let i=14;i<34;i+=4)qP(p,i,13,HAL)}
  else if(o.hs==='bun'){qR(p,12,11,24,4,HA);qR(p,12,14,3,6,HA);qR(p,33,14,3,6,HA);for(let i=14;i<34;i+=5)qP(p,i,12,HAL)}
  else if(o.hs==='cap'){qE(p,24,13,15,7,o.cap);qR(p,9,15,30,3,qsh(o.cap,-.25));qR(p,9,15,30,1,qsh(o.cap,.2));qE(p,24,9,3,3,'#ffd23f');qP(p,23,8,'#fff3a0')}
  else if(o.hs==='curly'){for(let i=0;i<9;i++)qE(p,12+i*3,12+(i%2),3,3,HA);qE(p,11,18,3,4,HA);qE(p,37,18,3,4,HA)}
  if(o.hs!=='cap')qR(p,17,15,14,1,SKH);
  // brows, eyes
  qR(p,15,19,6,1,HAD);qR(p,27,19,6,1,HAD);
  if(o.sun){qR(p,13,21,10,5,'#111');qR(p,25,21,10,5,'#111');qR(p,23,22,2,1,'#111');qP(p,15,22,'#6a7a8a');qP(p,27,22,'#6a7a8a')}
  else{qR(p,16,22,4,3,'#ffffff');qR(p,28,22,4,3,'#ffffff');qR(p,17,22,2,3,'#2a2230');qR(p,29,22,2,3,'#2a2230');qP(p,17,22,'#ffffff');qP(p,29,22,'#ffffff');
    if(o.lash){qR(p,15,21,6,1,'#2a2230');qR(p,27,21,6,1,'#2a2230')}}
  if(o.glasses){qR(p,14,20,8,1,o.glasses);qR(p,14,26,8,1,o.glasses);qR(p,14,20,1,7,o.glasses);qR(p,21,20,1,7,o.glasses);qR(p,26,20,8,1,o.glasses);qR(p,26,26,8,1,o.glasses);qR(p,26,20,1,7,o.glasses);qR(p,33,20,1,7,o.glasses);qR(p,22,22,4,1,o.glasses)}
  // nose, mouth
  qR(p,23,25,3,5,SK);qP(p,22,27,SKS);qP(p,22,28,SKS);qP(p,22,29,SKS);qP(p,24,26,SKH);qR(p,23,30,3,1,SKS);
  if(o.stache){qR(p,18,31,12,2,o.stache);qR(p,19,33,2,1,o.stache);qR(p,27,33,2,1,o.stache)}
  if(talk){qR(p,20,33,8,3,'#5a2b2b');qR(p,21,33,6,1,'#f2e9e4');qR(p,21,35,6,1,'#c0605a')}else{qR(p,20,34,8,1,qsh(SK,-.4));if(o.smile){qP(p,19,33,qsh(SK,-.4));qP(p,28,33,qsh(SK,-.4))}if(o.lips)qR(p,20,34,8,1,o.lips)}
  if(o.stubble)for(let i=0;i<30;i++)qP(p,14+((i*7)%20),31+((i*3)%7),qsh(SK,-.2));
  if(o.tattoo){qR(p,13,40,3,1,o.tattoo);qR(p,12,41,2,2,o.tattoo);qR(p,32,39,4,1,o.tattoo);qR(p,35,40,1,3,o.tattoo);qP(p,30,41,'#7a2b3a');qP(p,31,41,'#7a2b3a')}
  if(o.earring){qP(p,9,29,o.earring);qP(p,39,29,o.earring)}
  if(o.flowers){for(const[x,y]of[[10,43],[18,46],[30,44],[38,42],[24,47]]){qR(p,x,y,3,3,'#e0559a');qP(p,x+1,y+1,'#fff27a')}}
  if(o.badge){qR(p,31,42,4,4,'#ffd23f');qP(p,32,43,'#fff3a0')}
  if(o.collar){qR(p,16,40,5,3,o.collar);qR(p,27,40,5,3,o.collar)}
  q.drawImage(qOut(l,'#1c1724'),-1,-1);return c}
function qDad(talk){const[c,q]=qmk(48,48);qBgP(q,'#178a85','#1e9e98');const[l,p]=qmk(48,48);
  const SK='#f0b894',SKS='#d4936f',SKH='#ffd2b3',HA='#b4b9c2',HAD='#80868f',HAL='#eceef2',BE='#f7f6f1',BES='#c9cdd3';
  qE(p,24,50,22,12,'#2f2f3a');qE(p,24,49,18,9,'#3c3c4a');qR(p,20,40,8,8,'#2f2f3a');
  qE(p,24,16,15,12,HAD);qE(p,23,15,13,10,HA);
  qE(p,10,26,3,4,SKS);qE(p,38,26,3,4,SKS);qP(p,10,26,'#a8694f');qP(p,38,26,'#a8694f');
  qE(p,24,26,12,14,SKS);qE(p,23,25,11,13,SK);
  qR(p,14,12,20,3,HA);for(const x0 of[13,18,23,28,33])for(let k=0;k<6;k++){qP(p,x0+((x0<24?-k:k)*.5|0),13-k,k<3?HAL:HA);qP(p,x0+1+((x0<24?-k:k)*.5|0),14-k,HAD)}
  qR(p,17,15,14,2,SKH);
  qE(p,24,37,15,10,BES);qE(p,23,36,14,10,BE);qR(p,10,25,4,10,BE);qR(p,34,25,4,10,BES);qR(p,9,28,2,6,BE);
  for(let i=0;i<9;i++){const x=13+i*3;qP(p,x,38+(i%3),BES);qP(p,x,39+(i%3),BES)}
  qE(p,24,31,7,2,BE);qR(p,17,33,14,1,BES);
  if(talk){qR(p,21,34,7,3,'#5a2b2b');qR(p,22,34,5,1,'#f2e9e4')}else qR(p,21,35,7,1,'#8a4a40');
  qR(p,23,24,3,6,SK);qP(p,22,27,SKS);qP(p,22,28,SKS);qP(p,22,29,SKS);qP(p,24,25,SKH);qP(p,22,30,'#b06e55');qP(p,26,30,'#b06e55');qR(p,23,30,3,1,SKS);
  qR(p,14,18,8,2,HAD);qR(p,26,18,8,2,HAD);qP(p,14,17,HAD);qP(p,33,17,HAD);
  qR(p,13,20,10,7,'#141419');qR(p,25,20,10,7,'#141419');qR(p,15,22,6,4,'#e8d9cf');qR(p,27,22,6,4,'#e8d9cf');
  qR(p,17,23,2,2,'#2a2230');qR(p,29,23,2,2,'#2a2230');qP(p,19,22,'#ffffff');qP(p,31,22,'#ffffff');qP(p,20,23,'#ffffff');qP(p,32,23,'#ffffff');
  qR(p,23,21,2,1,'#141419');qR(p,9,21,4,1,'#141419');qR(p,35,21,4,1,'#141419');
  q.drawImage(qOut(l,'#1c1724'),-1,-1);return c}
function qDougP(k){const[c,q]=qmk(48,48);qR(q,0,0,48,48,'#e9b83f');for(let j=4;j<48;j+=6)qR(q,0,j,48,1,'#d9a52e');qR(q,6,0,1,48,'#cf5a4a');qR(q,0,40,48,8,'#c99626');const[l,p]=qmk(48,48);
  const RED='#e3342b',RL='#ff6b5e',RH='#ffc0b8',RD='#9c1d1d',MET='#a3aab3',ML='#dde1e6',MD='#6a7079';
  qR(p,3,37,42,7,MET);qR(p,3,37,42,2,ML);qR(p,3,42,42,2,MD);qR(p,8,44,4,2,'#26222b');qR(p,36,44,4,2,'#26222b');
  qR(p,3,22,10,15,MD);qR(p,3,22,10,2,MET);qE(p,8,29,2,2,ML);
  for(let i=5;i<=45;i++){const off=Math.round((i-5)*k);let top=17,bot=32;if(i>=44){top=19;bot=30}else if(i>=43){top=18;bot=31}
    const y0=top-off,y1=bot-off;qR(p,i,y0,1,y1-y0+1,RED);qR(p,i,y0,1,2,RH);qR(p,i,y0+2,1,2,RL);qR(p,i,y1-2,1,3,RD);
    if(off>0&&i>14){qR(p,i,y1+1,1,37-(y1+1),'#3b1218');if(i>=41)qR(p,i,35,1,2,'#eef1f4')}}
  for(const[ex,ey]of[[29,24],[38,24]]){const o=Math.round((ex-5)*k);qE(p,ex,ey-o,3,4,'#ffffff');qR(p,ex,ey-1-o,2,4,'#1a1622');qP(p,ex,ey-1-o,'#ffffff');qR(p,ex-3,ey-5-o,6,1,'#5a0f12')}
  for(let i=8;i<26;i++)qP(p,i,19-Math.round((i-5)*k),'#fff1ee');
  q.drawImage(qOut(l,'#1c1724'),-1,-1);return c}
function qIcon(kind){const[c,q]=qmk(48,48);
  if(kind==='phone'){qBgP(q,'#2b2f6b','#343a80');const[l,p]=qmk(48,48);qR(p,10,18,28,18,'#ffd23f');qR(p,10,18,28,2,'#fff08a');qR(p,6,12,36,8,'#ffd23f');qR(p,6,12,36,2,'#fff08a');qR(p,6,12,8,10,'#e0a800');qR(p,34,12,8,10,'#e0a800');for(let j=0;j<3;j++)for(let i=0;i<3;i++)qR(p,17+i*5,23+j*4,3,2,'#7a5a00');q.drawImage(qOut(l),-1,-1)}
  else if(kind==='dolphin'){qBgP(q,'#2a7fb0','#3490c4');const[l,p]=qmk(48,48);qE(p,22,28,15,11,'#7d8fa0');qE(p,36,32,7,3,'#7d8fa0');qE(p,26,34,10,4,'#c9d3dc');qR(p,14,14,6,6,'#7d8fa0');qE(p,18,24,4,4,'#9fe1f2');qE(p,28,24,4,4,'#9fe1f2');qR(p,14,20,18,1,'#111');qP(p,18,24,'#111');qP(p,28,24,'#111');qP(p,17,23,'#ffffff');qP(p,27,23,'#ffffff');q.drawImage(qOut(l),-1,-1)}
  else if(kind==='binohide'){qBgP(q,'#5a2a2a','#6a3232');const[l,p]=qmk(48,48);qR(p,4,8,40,22,'#9a6a40');qR(p,4,8,40,2,'#b8875a');qR(p,4,30,6,16,'#7a5230');qR(p,38,30,6,16,'#7a5230');qE(p,24,40,8,7,'#f1c9a5');qE(p,24,35,9,4,'#6b3b1d');qR(p,20,39,2,2,'#2a2230');qR(p,26,39,2,2,'#2a2230');qE(p,24,44,2,2,'#5a2b2b');q.drawImage(qOut(l),-1,-1)}
  else{qBgP(q,'#127a84','#16909b');const[l,p]=qmk(48,48);// windshield + i
    for(let j=0;j<20;j++){const w=30-Math.round(j*0.3);qR(p,24-w/2|0,12+j,w,1,j<3?'#e8f8fb':'#9fd3e6')}qR(p,10,11,28,1,'#2a2f36');for(let k=0;k<14;k++)qP(p,16+(k>>1),28-k,'#ffffff');qE(p,33,30,7,7,'#ffd23f');qR(p,32,26,2,2,'#1c1724');qR(p,32,29,2,6,'#1c1724');q.drawImage(qOut(l),-1,-1)}
  return c}
const QFACES={};
function qPortrait(who,talk){const k=who+(talk?1:0);if(QFACES[k])return QFACES[k];let c;
  if(who==='dad')c=qDad(talk);else if(who==='doug')c=qDougP(talk?.1:0);
  else if(who==='skip')c=qFace({bg:'#7a3a1e',bg2:'#8a4424',skin:'#e3b48f',hair:'#15131a',hs:'short',shirt:'#ececec',tattoo:'#2b4a9b',stubble:1},talk);
  else if(who==='staff')c=qFace({bg:'#7a2b57',bg2:'#8a3362',skin:'#f1c9a5',hair:'#6b3b1d',hs:'bun',shirt:'#127a84',glasses:'#2a2230',lips:'#c0505a',earring:'#ffd23f',collar:'#e9f6f6'},talk);
  else if(who==='emily')c=qFace({bg:'#e26a9a',bg2:'#ea7ea8',skin:'#f1c9a5',hair:'#e2c27a',hs:'long',shirt:'#d94f8a',lash:1,smile:1},talk);
  else if(who==='ray')c=qFace({bg:'#1d3f9a',bg2:'#2449ad',skin:'#efc4a8',hair:'#5a3a22',hs:'cap',cap:'#1b2a4a',shirt:'#1b2a4a',badge:1,collar:'#2a3d66'},talk);
  else if(who==='customer'||who==='kid')c=qFace({bg:'#4a6a3a',bg2:'#557a43',skin:'#c68642',hair:'#2b1d12',hs:'curly',shirt:'#3aa76d'},talk);
  else if(who==='cabana')c=qFace({bg:'#e0864a',bg2:'#ea9558',skin:'#c68642',hair:'#2b1d12',hs:'short',shirt:'#ffd23f',sun:1,flowers:1,smile:1},talk);
  else if(who==='dolphin'||who==='phone'||who==='binohide')c=qIcon(who);
  else c=qIcon('tip');
  QFACES[k]=c;return c}
