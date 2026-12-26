const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
 const page=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 for(const path of ['','board/','system/']){
 if(!path)await page.addInitScript(()=>localStorage.setItem('brief-theme','light'));
 await page.goto(process.env.TEST_URL+path+'?lang=ar');
 await page.waitForSelector(path?'#desk':'#spotlight img');
 assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),path?'rgb(16, 21, 25)':'rgb(241, 245, 246)');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(!path){
 assert.equal(await page.locator('#latest').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(18, 43, 62)');
 const photo=await page.locator('#spotlight img').boundingBox(),title=await page.locator('#spotlight h2').boundingBox();
 assert(width===390?photo.y+photo.height<=title.y:photo.x+photo.width<=title.x+1);
 await page.click('#theme');assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(16, 21, 25)');
 }
 console.log(width,path||'home','passed')
 }await page.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
