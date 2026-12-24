const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440])for(const lang of ['ar','en']){
  const p=await browser.newPage({viewport:{width,height:844}});
  await p.goto(process.env.TEST_URL+'?lang='+lang);
  const track=p.locator('.ticker-track'),button=p.locator('#viewAll');
  await track.waitFor({timeout:4000});
  const moving=async()=>{
   // Wait for the compositor to start before measuring the same 350 ms interval.
   await track.evaluate(async el=>{
     const [animation]=el.getAnimations();
     if(!animation)throw new Error('Missing ticker animation');
     await animation.ready;
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   });
   const x=(await track.boundingBox()).x;
   await p.waitForTimeout(350);
   return Math.abs((await track.boundingBox()).x-x)>3;
  };
  assert(await button.isVisible());
  assert(await moving());
  await button.click();assert(!await moving());
  await button.click();assert(await moving());
  assert(await p.locator('#latestList').evaluate(el=>{
   const {x,y,width,height}=el.getBoundingClientRect();
   return !!document.elementFromPoint(x+width/2,y+height/2)?.closest('.signal-row');
  }));
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.reload();await track.waitFor();
  assert(!await moving());await button.click();assert(await moving());
  console.log('ticker passed',width,lang);await p.close();
 }}finally{await browser.close()}
})();
