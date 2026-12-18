const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);await p.click('#skiptut');await p.waitForTimeout(800);
console.log('start',await p.evaluate(()=>Audio_.ac&&Audio_.ac.state));
await p.evaluate(()=>Audio_.ac.suspend());await p.waitForTimeout(300);console.log('suspended',await p.evaluate(()=>Audio_.ac.state));
await p.mouse.click(200,300);await p.waitForTimeout(500);console.log('after tap',await p.evaluate(()=>Audio_.ac.state));
await p.evaluate(()=>{Music.next=Audio_.ac.currentTime-30});await p.waitForTimeout(200);console.log('music caught up',await p.evaluate(()=>Music.next-Audio_.ac.currentTime<1));
console.log(errs);await b.close()})();
