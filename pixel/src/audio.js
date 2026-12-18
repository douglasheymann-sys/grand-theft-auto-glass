// ===== Audio: procedural soundtrack + sfx (Web Audio) =====
const Audio_={ac:null,master:null,music:null,sfx:null,muted:false,lp:null,started:false};
let noiseBuf=null;
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function audioInit(){
  if(Audio_.ac){if(Audio_.ac.state!=='running'){try{Audio_.ac.resume()}catch(e){}}if(Audio_.keep&&Audio_.keep.paused){const pr=Audio_.keep.play();if(pr&&pr.catch)pr.catch(()=>{})}return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ac=new AC();Audio_.ac=ac;
  // iOS can interrupt the context (calls, other audio, speech); take it back on the next tap or return to the page
  ac.onstatechange=()=>{if(ac.state!=='running'&&!document.hidden){try{ac.resume()}catch(e){}}};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac.state!=='running'){try{ac.resume()}catch(e){}}});
  for(const ev of ['pointerdown','touchend','keydown'])addEventListener(ev,()=>{if(ac.state!=='running'){try{ac.resume()}catch(e){}}},{passive:true});
  // Play through the ringer/silent switch on iPhone: Safari 17+ audioSession, plus a silent looping <audio> for older iOS
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const el=document.createElement('audio');el.setAttribute('playsinline','');el.loop=true;el.volume=0.01;
    el.src='data:audio/wav;base64,UklGRvQHAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YdAHAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
    const pr=el.play();if(pr&&pr.catch)pr.catch(()=>{});Audio_.keep=el}catch(e){}
  // iOS unlock: play a silent buffer inside the gesture
  try{const b=ac.createBuffer(1,1,22050),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start(0)}catch(e){}
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ac.destination);
  Audio_.master=ac.createGain();Audio_.master.gain.value=0.9;Audio_.master.connect(comp);
  Audio_.lp=ac.createBiquadFilter();Audio_.lp.type='lowpass';Audio_.lp.frequency.value=18000;Audio_.lp.connect(Audio_.master);
  Audio_.music=ac.createGain();Audio_.music.gain.value=0.42;Audio_.music.connect(Audio_.lp);
  Audio_.sfx=ac.createGain();Audio_.sfx.gain.value=0.8;Audio_.sfx.connect(Audio_.master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // engine
  const eo=ac.createOscillator();eo.type='sawtooth';const ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=380;const eg=ac.createGain();eg.gain.value=0;
  eo.connect(ef);ef.connect(eg);eg.connect(Audio_.sfx);eo.start();Audio_.eng={o:eo,g:eg,f:ef};
  // tornado roar
  const rn=ac.createBufferSource();rn.buffer=noiseBuf;rn.loop=true;const rf=ac.createBiquadFilter();rf.type='lowpass';rf.frequency.value=300;const rg=ac.createGain();rg.gain.value=0;
  rn.connect(rf);rf.connect(rg);rg.connect(Audio_.sfx);rn.start();Audio_.roar={g:rg,f:rf};
  // drone for installation mode
  const dg=ac.createGain();dg.gain.value=0;dg.connect(Audio_.master);
  [55,55.4,82.5].forEach(f=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=260;o.connect(fl);fl.connect(dg);o.start()});
  Audio_.drone=dg;
  Music.start();
}
function setMuted(m){Audio_.muted=m;if(Audio_.master)Audio_.master.gain.setTargetAtTime(m?0:0.9,Audio_.ac.currentTime,0.05)}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function voice(type,freq,t,dur,vol,o={}){
  const ac=Audio_.ac;if(!ac)return;
  const os=ac.createOscillator();os.type=type;os.frequency.setValueAtTime(freq,t);
  if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+(o.slideT||dur));
  const g=ac.createGain();const a=o.a||0.005;
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  let node=os;
  if(o.f){const f=ac.createBiquadFilter();f.type=o.ft||'lowpass';f.frequency.value=o.f;f.Q.value=o.q||1;node.connect(f);node=f}
  if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.value=o.vib;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+0.05)}
  node.connect(g);g.connect(o.dest||Audio_.music);os.start(t);os.stop(t+dur+0.05);
}
function noise(t,dur,vol,f,ft='highpass',dest,q=1){
  const ac=Audio_.ac;if(!ac)return;const s=ac.createBufferSource();s.buffer=noiseBuf;
  const fl=ac.createBiquadFilter();fl.type=ft;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(fl);fl.connect(g);g.connect(dest||Audio_.music);s.start(t,Math.random()*0.5);s.stop(t+dur+0.02);
  return fl;
}
// ---- Music ----
const STYLES={
  city:{bpm:112,root:45,scale:[0,3,5,7,10],chordSets:[[[0,3,7,10],[5,8,12,15],[7,10,14,17],[3,7,10,14]],[[0,3,7,10],[10,14,17,20],[8,12,15,19],[7,10,14,17]]],lead:'square',swing:0.12,feel:'funk'},
  res:{bpm:126,root:48,scale:[0,2,4,7,9],chordSets:[[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],[[0,4,7],[9,12,16],[5,9,12],[7,11,14]]],lead:'square',swing:0,feel:'bounce'},
  forest:{bpm:118,root:43,scale:[0,2,4,7,9,10],chordSets:[[[0,4,7],[10,14,17],[5,9,12],[0,4,7]],[[0,4,7],[5,9,12],[10,14,17],[7,10,14]]],lead:'triangle',swing:0.08,feel:'folk'},
  // Radio stations: gritty crime-game grooves with a comedic streak (all original, generated live)
  getaway:{bpm:94,root:40,scale:[0,3,5,6,7,10],chordSets:[[[0,3,7,10],[0,3,7,10],[5,8,12,15],[7,11,14,17]],[[0,3,7,10],[8,12,15,19],[5,8,12,15],[7,11,14,17]]],lead:'square',swing:0.14,feel:'getaway',
    bass:[0,null,null,0,12,null,10,null,0,null,7,null,6,null,5,3]},
  trap:{bpm:140,root:41,scale:[0,2,3,7,8,11],chordSets:[[[0,3,7],[8,12,15],[5,8,12],[7,11,14]],[[0,3,7],[0,3,7],[8,12,15],[7,11,14]]],lead:'triangle',swing:0,feel:'trap'},
  heist:{bpm:148,root:40,scale:[0,2,3,7,8,11],chordSets:[[[0,3,7],[0,3,7],[0,3,7],[0,3,7]],[[0,3,7],[0,3,7],[5,8,12],[7,11,14]]],lead:'sawtooth',swing:0.1,feel:'heist'},
  beach:{bpm:104,root:50,scale:[0,2,4,7,9],chordSets:[[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],[[0,4,7],[9,12,16],[5,9,12],[7,11,14]]],lead:'triangle',swing:0.12,feel:'bounce'},
  title:{bpm:120,root:45,scale:[0,3,5,7,10],chordSets:[[[0,3,7,10],[8,12,15],[10,14,17],[7,10,14,17]]],lead:'square',swing:0.1,feel:'funk'}
};
const RADIO=[
  {id:'getaway',name:'99.1 STOLEN FM',genre:'Getaway Funk',dj:['You\'re listening to Stolen FM. If you can hear this, check your windshield.','Stolen FM: we don\'t play the hits. We take them.','Stolen FM. Traffic report: somebody\'s missing a windshield on Elm.']},
  {id:'trap',name:'HOT 104 MUFFIN',genre:'Muffin Trap',dj:['HOT 104 MUFFIN. Too spicy for regular radio.','HOT 104. Eat a muffin in 6 seconds and call in. Nobody ever calls in.','HOT 104 MUFFIN. This beat is legally a pepper.']},
  {id:'heist',name:'K-URETHANE 88.5',genre:'Classic Heist',dj:['K-Urethane 88.5. Smooth music to cut glass by.','K-Urethane. Suspenseful music for completely legal activities.','K-Urethane. Dun dun DUNNN. That one\'s free.']},
  {id:'classic',name:'MOBILE GLASS EASY LISTENING',genre:'The original soundtrack',dj:['Mobile Glass, please hold. Your call is important to Bino.','The original. Bino picked it. Do not touch the dial.']}];
function musicWant(){const s=RADIO[Music.st].id;return s==='classic'?(Music.region||'city'):s}
function nextStation(){Music.st=(Music.st+1)%RADIO.length;try{localStorage.setItem('gtmg_radio',Music.st)}catch(e){}
  if(Music.want!=='title'){Music.want=musicWant();Music.bar=1}const R_=RADIO[Music.st];return R_}
const Music={st:(()=>{try{const v=+localStorage.getItem('gtmg_radio');return v>=0&&v<4?v:0}catch(e){return 0}})(),region:'city',style:'title',want:'title',step:0,next:0,timer:null,pat:null,bar:0,seed:1,intensity:0,
  start(){if(this.timer)return;this.next=Audio_.ac.currentTime+0.1;this.gen();this.timer=setInterval(()=>this.tick(),25)},
  gen(){
    const st=STYLES[this.style];const r=mulberry(this.seed*7919+this.style.length);
    const chords=st.chordSets[Math.floor(r()*st.chordSets.length)];
    const lead=[];let deg=Math.floor(r()*st.scale.length);
    for(let i=0;i<32;i++){
      const onBeat=i%4===0, off=i%2===0;
      const p=onBeat?0.75:off?0.5:0.28;
      if(r()<p){deg+=Math.floor(r()*5)-2;deg=clamp(deg,0,st.scale.length*2-1);lead.push(deg)}else lead.push(null);
    }
    // call & response: repeat first bar with variation
    for(let i=16;i<32;i++)if(r()<0.5)lead[i]=lead[i-16];
    const bass=[];for(let i=0;i<16;i++){
      if(st.bass)bass.push(st.bass[i]);
      else if(st.feel==='trap')bass.push([0,null,null,null,null,null,null,0,null,null,0,null,null,null,null,null][i]);
      else if(st.feel==='heist')bass.push([0,null,12,null,0,null,12,null,0,null,12,null,0,null,10,null][i]);
      else if(st.feel==='funk')bass.push([0,null,12,0,null,0,null,7,0,null,12,null,10,null,7,null][i]);
      else if(st.feel==='bounce')bass.push([0,null,null,0,null,null,7,null,0,null,null,0,null,7,12,null][i]);
      else bass.push([0,null,null,null,7,null,null,null,0,null,null,null,7,null,5,null][i]);
    }
    if(r()<0.5)bass[r()*16|0]=null;
    this.pat={chords,lead,bass,st,fill:r()};
  },
  tick(){
    const ac=Audio_.ac;if(!ac)return;
    if(ac.state!=='running')return;
    if(this.next<ac.currentTime-0.05)this.next=ac.currentTime+0.05; // skip notes missed while paused instead of playing them all at once
    let n=0;while(this.next<ac.currentTime+0.12&&n++<32){try{this.play(this.step,this.next)}catch(e){}this.adv()}
  },
  adv(){
    const st=this.pat.st;const spb=60/st.bpm/4;
    this.next+=spb;this.step++;
    if(this.step%16===0){this.bar++;
      if(this.want!==this.style&&this.bar%2===0){this.style=this.want;this.seed++;this.gen();this.bar=0}
      else if(this.bar%8===0){this.seed++;this.gen()}}
  },
  play(step,t){
    const P=this.pat,st=P.st,s=step%16,bar=Math.floor(step/16)%4,ch=P.chords[bar];
    const spb=60/st.bpm/4;
    const sw=(s%2===1)?st.swing*spb*2:0;t+=sw;
    const I=this.intensity;
    if(st.feel==='getaway')return this.pGetaway(step,t,s,bar,ch,spb,P,st,I);
    if(st.feel==='trap')return this.pTrap(step,t,s,bar,ch,spb,P,st,I);
    if(st.feel==='heist')return this.pHeist(step,t,s,bar,ch,spb,P,st,I);
    // drums
    const kickPat=st.feel==='funk'?[1,0,0,0,0,0,1,0,1,0,0,1,0,0,0,0]:st.feel==='bounce'?[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1]:[1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0];
    if(kickPat[s])voice('sine',150,t,0.25,0.9,{slide:42,slideT:0.12});
    if(s===4||s===12){noise(t,0.16,0.45,1800,'bandpass',undefined,0.7);voice('triangle',190,t,0.08,0.3,{slide:120})}
    if(st.feel==='folk'&&(s===4||s===12)){noise(t,0.05,0.3,3000,'highpass')}
    const hatOn=st.feel==='folk'?(s%2===0):true;
    if(hatOn)noise(t,s%4===2?0.09:0.03,(s%4===2?0.16:0.07)*(1+I*0.5),8000);
    if(I>0&&s%4===3)voice('square',mtof(st.root+36+12),t,0.05,0.05,{f:3000});
    // fill on last bar
    if(bar===3&&s>=12&&P.fill>0.5)voice('sine',200-s*8,t,0.12,0.35,{slide:80});
    // bass
    const b=P.bass[s];
    if(b!==null&&b!==undefined)voice(st.feel==='folk'?'triangle':'square',mtof(st.root+ch[0]%12+b-12+12),t,spb*1.6,0.22,{f:st.feel==='folk'?900:600,q:4});
    // chords: stabs
    const stab=st.feel==='funk'?[0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0]:st.feel==='bounce'?[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0]:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0];
    if(stab[s]){
      if(st.feel==='folk'){const n=ch[(s/2)%ch.length];voice('triangle',mtof(st.root+24+n),t,0.22,0.12,{f:2500})}
      else ch.forEach(n=>voice('sawtooth',mtof(st.root+24+n),t,st.feel==='funk'?0.12:0.16,0.045,{f:st.feel==='funk'?1800:2600}))
    }
    // lead
    const L=P.lead[(step%32)];
    if(L!==null&&L!==undefined&&bar!==3||(bar===3&&s<8&&L!=null)){
      const sc=st.scale,oct=Math.floor(L/sc.length),n=sc[L%sc.length]+12*oct;
      const freq=mtof(st.root+24+n+(st.feel==='folk'?12:12));
      voice(st.lead,freq,t,spb*1.8,st.lead==='triangle'?0.16:0.07,{f:st.lead==='square'?3200:5000,vib:st.feel==='folk'?3:0})
    }
  },
  // shared bits
  kick(t,v=1){voice('sine',160,t,0.3,0.95*v,{slide:40,slideT:0.1});voice('square',60,t,0.04,0.12*v,{f:800})},
  snare(t,v=1){noise(t,0.2,0.5*v,1600,'bandpass',undefined,0.6);noise(t,0.08,0.25*v,6000,'highpass');voice('triangle',200,t,0.08,0.28*v,{slide:130})},
  hat(t,v,open){noise(t,open?0.22:0.035,v,8500)},
  brass(t,notes,root,dur,v=0.06,bright=2400){notes.forEach(n=>{const f=mtof(root+n);voice('sawtooth',f,t,dur,v,{f:bright,a:0.02});voice('sawtooth',f*1.006,t,dur,v*0.7,{f:bright,a:0.02})})},
  // 99.1 STOLEN FM: minor boom-bap funk, horn hits, sad-trombone and slide-whistle jokes
  pGetaway(step,t,s,bar,ch,spb,P,st,I){
    const bigBar=Math.floor(step/16)%8;
    if([1,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0][s])this.kick(t);
    if(s===4||s===12)this.snare(t,1);if(s===15&&bar===3)this.snare(t,0.4);
    this.hat(t,s===14?0.12:(s%2?0.05:0.09)*(1+I*0.6),s===14);
    const b=P.bass[s];if(b!=null)voice('sawtooth',mtof(st.root+ch[0]%12+b),t,spb*1.7,0.2,{f:520,q:6});
    // muted wah guitar chops
    if(s%4===2||s===7)ch.slice(1,3).forEach(n=>voice('square',mtof(st.root+24+n),t,0.07,0.04,{f:1200+600*Math.sin(step*0.7),ft:'bandpass',q:3}));
    // horn hits
    if((bar===0||bar===2)&&s===0)this.brass(t,ch,st.root+24,0.35,0.05);
    if(bar===3&&(s===10||s===12))this.brass(t,ch,st.root+24,0.16,0.05,3000);
    // lead riff (bluesy, sparse) on bars 1-2
    const L=P.lead[step%32];if((bar===1||bar===2)&&L!=null&&s%2===0){const sc=st.scale,n=sc[L%sc.length]+12*Math.floor(L/sc.length);voice('square',mtof(st.root+24+n),t,spb*1.5,0.05,{f:2200,vib:4})}
    // the jokes
    if(bigBar===7&&s===12){if(this.seed%2)voice('sawtooth',mtof(st.root+19),t,0.9,0.08,{f:1400,slide:mtof(st.root+12),slideT:0.85,vib:14});else voice('sine',600,t,0.45,0.09,{slide:1500,slideT:0.4})}
    if(I>0&&s%8===6)voice('square',mtof(st.root+43),t,0.05,0.04,{f:3000});
  },
  // HOT 104 MUFFIN: half-time trap, sliding 808, dark bells, a cowbell nobody asked for
  pTrap(step,t,s,bar,ch,spb,P,st,I){
    if([1,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0][s]&&!(bar===3&&s===10))this.kick(t,0.8);
    if(s===8){this.snare(t,0.9);noise(t,0.12,0.25,2500,'bandpass',undefined,1)}
    if(s%2===0)this.hat(t,0.07*(1+I*0.5));
    if(bar%2===1&&s>=12){this.hat(t+spb/3,0.05);this.hat(t+spb*2/3,0.05)}// hat rolls
    const b=P.bass[s];if(b!=null){const f=mtof(st.root-12+ch[0]%12);voice('sine',f,t,spb*5,0.55,{a:0.01,slide:(bar===3&&s===7)?f*2:undefined,slideT:spb*3});voice('triangle',f*2,t,0.06,0.08)}
    if(s===0)ch.forEach(n=>voice('sawtooth',mtof(st.root+24+n),t,spb*14,0.018,{f:700,a:0.3}));
    const L=P.lead[step%32];if(L!=null&&s%2===0){const sc=st.scale,n=sc[L%sc.length]+12*Math.floor(L/sc.length),f=mtof(st.root+36+n);voice('triangle',f,t,0.5,0.09);voice('sine',f*2,t,0.25,0.03)}
    if(bar>=2&&(s===3||s===11)){voice('square',545,t,0.09,0.05,{f:900,ft:'bandpass',q:4});voice('square',815,t,0.09,0.04,{f:900,ft:'bandpass',q:4})}// cowbell
  },
  // K-URETHANE 88.5: 60s spy-surf vamp, twangy tremolo lead, "dun dun DUNNN" stings
  pHeist(step,t,s,bar,ch,spb,P,st,I){
    const bigBar=Math.floor(step/16)%8;
    if(s===0||s===8||(s===10&&bar%2))this.kick(t,0.7);
    if(s===4||s===12)noise(t,0.06,0.3,2500,'bandpass',undefined,2);// rimshot
    if(s%4===0||s%4===3)noise(t,0.2,0.06*(1+I*0.5),6500,'bandpass',undefined,0.8);// ride
    const b=P.bass[s];if(b!=null)voice('triangle',mtof(st.root+ch[0]%12+b),t,spb*1.8,0.3,{f:900});
    if(bigBar===7){if(s===0||s===4||s===8)this.brass(t,[0,3,7].map(n=>n+[0,-1,-4][s/4]),st.root+24,s===8?1.2:0.3,0.07,2000);return}
    // chromatic vamp line: 5 > #5 > 6 > #5
    if(s%2===0&&bar<2){const line=[7,8,9,8][(s/4|0)];voice('sawtooth',mtof(st.root+12+ch[0]%12+line),t,spb*1.6,0.045,{f:1800,vib:3})}
    // twangy tremolo-picked lead on bars 2-3
    const L=P.lead[(step>>1<<1)%32];if(bar>=2&&L!=null){const sc=st.scale,n=sc[L%sc.length]+12*Math.floor(L/sc.length);voice('sawtooth',mtof(st.root+24+n),t,spb*0.9,0.05,{f:2600,vib:6})}
  }
};
// ---- SFX ----
const now=()=>Audio_.ac?Audio_.ac.currentTime:0;
const SFX={
  horn(){const t=now();voice('square',392,t,0.35,0.12,{dest:Audio_.sfx,f:1500});voice('square',494,t,0.35,0.1,{dest:Audio_.sfx,f:1500})},
  crash(v=1){const t=now();noise(t,0.35,0.5*v,700,'lowpass',Audio_.sfx);voice('square',90,t,0.2,0.2*v,{dest:Audio_.sfx,slide:40})},
  glass(){const t=now();for(let i=0;i<6;i++)voice('sine',2000+Math.random()*3000,t+i*0.03,0.25,0.08,{dest:Audio_.sfx});noise(t,0.3,0.25,5000,'highpass',Audio_.sfx)},
  creak(){const t=now();voice('sawtooth',140+Math.random()*60,t,0.12,0.06,{dest:Audio_.sfx,f:900,slide:220})},
  cash(){const t=now();voice('square',1318,t,0.12,0.1,{dest:Audio_.sfx});voice('square',1760,t+0.08,0.3,0.1,{dest:Audio_.sfx});noise(t,0.1,0.15,6000,'highpass',Audio_.sfx)},
  pickup(){const t=now();[660,880,1320].forEach((f,i)=>voice('triangle',f,t+i*0.06,0.15,0.15,{dest:Audio_.sfx}))},
  bad(){const t=now();voice('square',220,t,0.18,0.12,{dest:Audio_.sfx,f:1200});voice('square',165,t+0.16,0.3,0.12,{dest:Audio_.sfx,f:1200})},
  ring(){const t=now();for(let i=0;i<4;i++){voice('sine',1400,t+i*0.12,0.06,0.12,{dest:Audio_.sfx});voice('sine',1750,t+i*0.12+0.06,0.06,0.12,{dest:Audio_.sfx})}},
  breath(inhale){const t=now();const f=noise(t,1.1,0.55,inhale?900:600,'bandpass',Audio_.sfx,2.5);if(f){f.frequency.setValueAtTime(inhale?500:1100,t);f.frequency.linearRampToValueAtTime(inhale?1400:400,t+1)}},
  whistle(){const t=now();voice('sine',2200,t,0.5,0.12,{dest:Audio_.sfx,vib:120})},
  tick(){const t=now();voice('square',1000,t,0.04,0.06,{dest:Audio_.sfx})},
  good(){const t=now();[523,659,784,1046].forEach((f,i)=>voice('square',f,t+i*0.07,0.18,0.08,{dest:Audio_.sfx,f:3000}))},
  thud(){const t=now();voice('sine',120,t,0.2,0.4,{dest:Audio_.sfx,slide:50})},
  alarm(){const t=now();for(let i=0;i<6;i++)voice('square',i%2?880:660,t+i*0.18,0.16,0.07,{dest:Audio_.sfx,f:2000})},
  siren(){const t=now();const o=Audio_.ac.createOscillator();o.type='sawtooth';const g=Audio_.ac.createGain();const f=Audio_.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;o.frequency.setValueAtTime(300,t);for(let i=0;i<3;i++){o.frequency.linearRampToValueAtTime(900,t+i*1.6+0.8);o.frequency.linearRampToValueAtTime(300,t+i*1.6+1.6)}g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.09,t+0.3);g.gain.setValueAtTime(0.09,t+4.4);g.gain.exponentialRampToValueAtTime(0.0001,t+4.8);o.connect(f);f.connect(g);g.connect(Audio_.sfx);o.start(t);o.stop(t+5)},
  shout(){const t=now();voice('sawtooth',300,t,0.5,0.1,{dest:Audio_.sfx,f:1400,slide:180,vib:20})}
};
function speak(text,pitch=1,rate=1.05){
  try{if(Audio_.muted||!window.speechSynthesis||isIOS)return; // iOS speech can cut off Web Audio for the rest of the game
   const u=new SpeechSynthesisUtterance(text);u.pitch=pitch;u.rate=rate;u.volume=0.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}
}
