const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{
 for(const width of [390,1440]){
 const p=await browser.newPage({viewport:{width,height:840},reducedMotion:'reduce'});
 for(const lang of ['ar','en']){
 await p.goto(process.env.TEST_URL+'?lang='+lang);
 await p.waitForSelector('#actionList .story');
 const word=p.locator('.topbar .brand strong');
 assert.equal(await word.textContent(),'AIbrief/إحاطة');
 assert.equal(await word.evaluate(e=>getComputedStyle(e).direction),'ltr');
 assert(await p.locator('.topbar .brand small').isVisible());
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const photo=()=>p.locator('.city').evaluate(e=>{
   const bg=getComputedStyle(e,'::before');
   return [bg.backgroundImage,parseFloat(bg.width)===e.clientWidth];
 });
 assert.match((await photo())[0],/day.webp/);
 assert((await photo())[1]);
 const box=s=>p.locator(s).boundingBox();
 assert((await box('.topbar')).y<(await box('#latest')).y);
 assert((await box('#latest')).y<(await box('#spotlight')).y);
 const ticker=await box('#latestList');await p.mouse.click(ticker.x+ticker.width/2,ticker.y+ticker.height/2);
 assert(await p.isVisible('dialog[open] a.primary'));
 await p.keyboard.press('Escape');
 await p.locator('#theme').click();
 assert.match((await photo())[0],/night.webp/);
 await p.locator('#theme').click();
 assert((await photo())[1]);
 assert.equal(await word.textContent(),'AIbrief/إحاطة');
 await p.click('#siteRail #toggle');
 assert.equal(await p.locator('#drop header strong').textContent(),'AIbrief/إحاطة');
 await p.keyboard.press('Escape');
 await p.goto(process.env.TEST_URL+'about/?lang='+lang);
 assert(await p.locator('.city-signature img').evaluate(e=>e.naturalWidth===1260));
 console.log('Brand passed',width,lang);
 }await p.close();
 }
 }finally{await browser.close()}
})();
