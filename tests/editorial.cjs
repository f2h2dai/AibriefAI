const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 await p.goto(process.env.TEST_URL+'?lang='+(width===390?'ar':'en'));
 await p.waitForSelector('.story');
 assert.equal(await p.locator('#spotlight img,.story img').count(),0);
 for(const dark of [false,true]){
 if(dark)await p.click('#theme');
 const colors=await p.evaluate(()=>{
 const css=s=>getComputedStyle(document.querySelector(s));
 return [css('body').backgroundColor,css('.story h3').color,css('body').backgroundImage,
 ...['.liquid','.lens','#spotlight'].map(s=>css(s).backgroundImage)];
 });
 assert.deepEqual(colors,[dark?'rgb(16, 38, 56)':'rgb(245, 245, 242)',dark?'rgb(245, 245, 242)':'rgb(16, 38, 56)','none','none','none','none']);
 const photo=await p.locator('.city').evaluate(el=>{
   const css=getComputedStyle(el,'::before');
   return [css.filter,css.backgroundImage];
 });
 assert.equal(photo[0],'none');
 assert(photo[1].includes(dark?'night.webp':'day.webp'));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.click("#toggle");await p.waitForSelector("#drop .wordmark");
 assert.equal(await p.locator("#drop .wordmark").evaluate(el=>getComputedStyle(el).color),colors[1]);
 await p.keyboard.press("Escape");
 }
 console.log(width,'light and dark passed');await p.close()
 }}finally{await b.close()}
})();
