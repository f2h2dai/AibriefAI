const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440])for(const lang of ['ar','en']){
 const p=await b.newPage({viewport:{width,height:850},hasTouch:width===390,reducedMotion:width===390?'reduce':'no-preference'});
 p.setDefaultTimeout(25000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const now=Date.now(),post=(time,author)=>({title:'OpenAI releases model for Arabic speech',source_url:'https://x.com/'+author+'/status/'+((BigInt(time-1288834974657)<<22n).toString()),score:45,source:'twitter',source_published_at:new Date(time).toISOString()});
 const row=post(now-60000,'OpenAI');
 await p.route('**/data/breaking_status.json*',r=>r.fulfill({json:{updated_at:new Date(now).toISOString(),feed:[row,row,post(now-70000,'GoogleAI'),post(now-80000,'1aibrief'),post(now-86401000,'old')]}}));
 await p.goto(process.env.TEST_URL+'?lang='+lang);
 await p.waitForSelector('.story');
 assert.equal(await p.locator('.readerTrack > [role=tablist] > .lg-track__select').count(),1);
 const research=p.locator('.readerTrack > [role=tablist] > [role=tab]').filter({hasText:/Research|أبحاث/});
 await research.click();await p.waitForURL(/topic=Research/);
 await p.waitForSelector('.readerTrack > [role=tablist]:not([data-lifted]) > [aria-selected=true]',{timeout:20000});
 assert.equal(await research.getAttribute('aria-selected'),'true');
 await p.waitForFunction(()=>{
   const bar=document.querySelector('.readerTrack > [role=tablist]');
   const center=s=>{const rect=bar.querySelector(s).getBoundingClientRect();return rect.x+rect.width/2};
   return Math.abs(center('.lg-track__select')-center('[role=tab][aria-selected=true]'))<2;
 });
 await p.click('#findOpen');assert(await p.evaluate(()=>document.activeElement.id==='search'));
 if(process.env.SHOTS&&lang==='ar'){await p.waitForTimeout(600);await p.screenshot({path:'/tmp/field'+width+'.jpg'})}
 await p.fill('#search','xxx-zero-result-2345');
 await p.waitForSelector('#feedState[data-state=empty]');
 await p.keyboard.press('Escape');assert.equal(await p.inputValue('#search'),'');
 await p.click('#xPulse');await p.waitForSelector('#pulse[open]');
 assert.equal(await p.locator('#pulse article').count(),1);
 assert.equal(await p.locator('#pulse article a').count(),2);
 await p.keyboard.press('Escape');assert(!await p.isVisible('#pulse'));
 if(width===390){
   const client=await p.context().newCDPSession(p);
   const touch=(type,x)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:400}]});
   const swipe=async(a,b)=>{await touch('touchStart',a);await touch('touchMove',(a+b)/2);await touch('touchMove',b);await touch('touchEnd')};
   const edge=lang==='ar'?370:20;
   await swipe(edge,195);await p.waitForSelector('#pulse[open]');
   if(process.env.SHOTS)await p.screenshot({path:'/tmp/drawer'+lang+'.jpg'});
   await swipe(195,edge);await p.waitForSelector('#pulse',{state:'hidden'});
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);console.log(width,lang,'passed');await p.close();
 }}finally{await b.close()}
})();
