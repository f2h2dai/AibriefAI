const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440])for(const lang of ['ar','en']){
 const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.TEST_URL+'?lang='+lang);
 await p.waitForSelector('#actionList .story');
 const hero=p.locator('#spotlight');
 assert(await hero.isVisible());
 const first=await hero.locator('[data-story]').getAttribute('data-story');
 assert.match(first,/^\d+$/);
 await hero.locator('[data-pin]').click();
 await p.click('#savedList');
 assert.equal(await p.locator('.saved-item').count(),1);
 await p.click('[data-forget]');
 assert.equal(await p.locator('.saved-item').count(),0);
 await p.keyboard.press('Escape');
 await hero.locator('[data-step="1"]').click();
 assert.notEqual(await hero.locator('[data-story]').getAttribute('data-story'),first);
 await hero.locator('[data-story]').click();
 assert(await p.isVisible('dialog[open] a.primary'));
 await p.keyboard.press('Escape');
 assert.equal(await p.locator('#actionList').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),width===390?1:3);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.fill('#search','zz-no-results-989');
 await p.waitForSelector('#feedState[data-state=empty]');
 assert(!await hero.isVisible());
 assert.deepEqual(errors,[]);
 console.log(width,lang,'ok');await p.close();
 }}finally{await browser.close()}
})();
