// Render ~24s of each radio station offline to WAV and report levels
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(400);
for(const id of ['getaway','trap','heist','city']){
 const r=await p.evaluate(async(id)=>{const SR=44100,secs=24;const ac=new OfflineAudioContext(2,SR*secs,SR);
  Audio_.ac=ac;const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ac.destination);
  Audio_.master=ac.createGain();Audio_.master.gain.value=0.9;Audio_.master.connect(comp);Audio_.music=ac.createGain();Audio_.music.gain.value=0.42;Audio_.music.connect(Audio_.master);
  noiseBuf=ac.createBuffer(1,SR,SR);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  Music.style=id;Music.want=id;Music.seed=3;Music.step=0;Music.bar=0;Music.gen();Music.next=0.05;
  while(Music.next<secs-0.5){Music.play(Music.step,Music.next);Music.adv()}
  const buf=await ac.startRendering();const ch=buf.getChannelData(0);let pk=0,ss=0;for(const v of ch){pk=Math.max(pk,Math.abs(v));ss+=v*v}
  // 16-bit wav
  const n=ch.length,ab=new ArrayBuffer(44+n*2),dv=new DataView(ab);const W=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  W(0,'RIFF');dv.setUint32(4,36+n*2,true);W(8,'WAVE');W(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,SR,true);dv.setUint32(28,SR*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);W(36,'data');dv.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)dv.setInt16(44+i*2,Math.max(-1,Math.min(1,ch[i]))*32767,true);
  let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
  return {pk,rms:Math.sqrt(ss/n),wav:btoa(s)}},id);
 fs.writeFileSync('radio_'+id+'.wav',Buffer.from(r.wav,'base64'));console.log(id,'peak',r.pk.toFixed(2),'rms',r.rms.toFixed(3))}
console.log(errs);await b.close()})();
