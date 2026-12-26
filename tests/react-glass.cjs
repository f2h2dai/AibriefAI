const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440])for(const lang of ['ar','en']){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5500);
  await p.goto(process.env.TEST_URL+'?lang='+lang);await p.waitForSelector('.story');
  const tabs=p.locator('.readerTrack > [role=tablist] > [role=tab]');
  assert.equal(await tabs.count(),4,'React glass topics');
  assert.equal(await p.locator('head link[href*="ihata-glass.css"]').count(),1);
  const snap=async id=>{if(process.env.SHOTS&&lang==='ar'){await p.waitForTimeout(400);await p.screenshot({path:'/mnt/data/AIbrief-Liquid-'+width+'-'+id+'.png'})}};
  for(const mode of ['Dark','Light']){
   if(mode==='Light')await p.click('#theme');
   await snap(mode);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert(await tabs.first().evaluate(el=>{
    for(let n=el.parentElement;n;n=n.parentElement){
     const s=getComputedStyle(n);
     if(s.overflow==='hidden'||s.filter!=='none'||s.opacity!=='1')return false;
    }return true;
   }));
   await p.click('#findOpen');await p.fill('#search','zz-no-news-7789');
   await p.waitForSelector('#feedState[data-state=empty]');await p.click('.lg-input__clear');
   assert.equal(await p.inputValue('#search'),'');await p.keyboard.press('Escape');
   await p.click('#sideToggle');await snap('Menu'+mode);
   const sw=p.locator('#focusMode.lg-switch');await sw.click();await p.waitForSelector('#focusMode[aria-checked=true]');
   await sw.press('Space');await p.waitForSelector('#focusMode[aria-checked=false]');await p.keyboard.press('Escape');
  }
  await tabs.filter({hasText:/Research|أبحاث/}).click();await p.waitForURL(/topic=Research/);assert.equal(await tabs.filter({hasText:/Research|أبحاث/}).getAttribute('aria-selected'),'true');
  await tabs.filter({hasText:/All|الكل/}).click();await p.waitForURL(u=>!u.searchParams.has('topic'));
  assert.deepEqual(errors,[]);console.log(width,lang,'passed');await p.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
