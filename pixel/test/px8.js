const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:520}});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);
const d=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=900;c.height=520;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#222';g.fillRect(0,0,900,520);
['emily','ray','skip','staff'].forEach((w,i)=>{g.drawImage(qPortrait(w,false),10+i*220,10,192,192);g.drawImage(qPortrait(w,true),10+i*220,210,192,192)});
const looks=[{kind:'emily'}];let x=10;for(const k of ['emily']){for(let dir=0;dir<4;dir++){const im=qPerson(qLook({kind:k,id:k}),dir,0);g.drawImage(im,x,420,im.width*6,im.height*6);x+=90}}
return c.toDataURL()});
require('fs').writeFileSync('/tmp/shots/faces.png',Buffer.from(d.split(',')[1],'base64'));await b.close()})();
