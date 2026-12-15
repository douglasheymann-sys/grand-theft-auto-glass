const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{let out='';const x0=(shop.lot.x/T|0)-4,x1=((shop.lot.x+shop.lot.w)/T|0)+4,y0=(shop.lot.y/T|0)-5,y1=((shop.lot.y+shop.lot.h)/T|0)+4;
for(let y=y0;y<=y1;y++){for(let x=x0;x<=x1;x++){out+=isSolid(x,y)?'#':['.','R','s','L','d','w','v','f','a'][getG(x,y)]}out+='\n'}return out}));await b.close()})();
