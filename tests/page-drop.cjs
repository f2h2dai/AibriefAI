const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,423,1440]){
 const p=await browser.newPage({viewport:{width,height:850}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base=process.env.TEST_URL||'http://localhost:8882/';
 for(const path of ['?lang=ar','system/?lang=en','board/','about/']){
 await p.goto(base+path);
 await p.waitForTimeout(300);
 const menu=p.locator('#siteRail button').first(),sheet=p.locator('#pageSheet');
 assert.equal(await sheet.count(),1);
 {
  const rail=await p.locator('#siteRail aside').boundingBox(),body=await sheet.boundingBox();
  assert(rail.x+rail.width<=body.x||rail.x>=body.x+body.width);
 }
 assert.equal(await p.locator("#siteRail aside a:visible").count(),9);
 assert((await menu.boundingBox()).y<60);
 assert.match(await menu.innerText(),/Menu|القائمة/);
 if(path.startsWith("?")&&process.env.SHOTS)await p.screenshot({path:"../closed"+width+".png"});
 const start=(await sheet.boundingBox()).y;
 await menu.click();await p.waitForTimeout(530);
 const panel=p.locator('#siteRail #drop');
 assert((await sheet.boundingBox()).y-start>200);
 assert(await p.locator("#siteRail aside").isVisible());
 assert.equal(await panel.locator('a').count(),12);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth));
 if(path.startsWith('?')&&process.env.SHOTS)await p.screenshot({path:'../drop'+width+'.png'});
 await p.keyboard.press('Escape');await p.waitForTimeout(520);
 assert(Math.abs((await sheet.boundingBox()).y-start)<2);
 assert.equal(await menu.getAttribute('aria-expanded'),'false');
 }
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.evaluate(()=>window.scrollTo(0,150));
 const y=await p.evaluate(()=>scrollY);
 await p.locator('#siteRail button').first().click();
 await p.mouse.click(width/2,827);
 assert.equal(await p.evaluate(()=>scrollY),y);
 assert.equal(await p.locator('#siteRail button').first().getAttribute('aria-expanded'),'false');
 await p.locator('#siteRail button').first().click();
 await p.locator('#drop a').filter({hasText:'المتابعة الزمنية'}).click({timeout:3000});
 await p.waitForURL('**/board/**#timeline',{timeout:5000});
 assert.equal(await p.locator('#timeline h2').innerText(),'المتابعة الزمنية');
 assert.deepEqual(errors,[]);console.log('Passed',width);await p.close();
 }}finally{await browser.close()}
})()
