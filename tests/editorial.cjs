const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 await p.goto(process.env.TEST_URL+'?lang='+(width===390?'ar':'en'));
 await p.waitForSelector('.story');
 const covers=p.locator('#spotlight img,.story img');
 assert.equal(await covers.count(),1+await p.locator('.story').count());
 await covers.evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()})));
 assert(await p.locator('.topbar .brand').evaluate(el=>{
   const skyline=getComputedStyle(el,'::after');
   return skyline.backgroundImage.includes('identity.webp') && parseFloat(skyline.width)>=80 && el.getBoundingClientRect().bottom<=innerHeight;
 }));
 for(const dark of [false,true]){
 if(dark)await p.click('#theme');
 const palette=await p.evaluate(()=>[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.querySelector('.lens')).background]);
 assert.equal(palette[0],dark?'rgb(9, 28, 41)':'rgb(244, 249, 250)');
 if(dark)assert(palette[1].includes('rgba(18, 123, 128, 0.4)'));else assert.match(palette[1],/linear-gradient/);
 const photo=await p.locator('.city').evaluate(el=>{
   const css=getComputedStyle(el,'::before');
   return [css.filter,css.backgroundImage];
 });
 assert.equal(photo[0],'none');
 assert(photo[1].includes(dark?'night.webp':'day.webp'));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.click("#toggle");await p.waitForSelector("#drop .wordmark");
 assert.equal(await p.locator("#drop .wordmark").evaluate(el=>getComputedStyle(el,'::after').backgroundImage.includes('identity.webp')),true);
 await p.keyboard.press("Escape");
 }
 console.log(width,'light and dark passed');await p.close()
 }}finally{await b.close()}
})();
