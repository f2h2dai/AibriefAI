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
 const menu=p.locator('#siteRail #toggle').first(),sheet=p.locator('#pageSheet');
 assert.equal(await sheet.count(),1);
 assert.equal(await p.locator('.topbar .navigation').count(),0);
 const sidebar=p.locator('#siteRail #sidebar');
 assert(await sidebar.isVisible());
 assert((await sidebar.boundingBox()).width<=58);
 assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).paddingInlineStart),"0px");
 await p.locator('#siteRail #sideToggle').click({timeout:2000});
 assert(await sidebar.isVisible());
 assert.equal(await sidebar.locator('a[href*="/system/"]').count(),0);
 await p.waitForTimeout(420);
 assert.equal((await sidebar.boundingBox()).width,Math.min(360,Math.floor(width*.865*64)/64));
 assert(await sidebar.evaluate(e=>{
   const style=getComputedStyle(e);
   return style.backgroundColor==='rgba(34, 39, 44, 0.58)' && style.backgroundImage==='none' && getComputedStyle(e,'::after').backdropFilter.includes('blur');
 }));
 assert(await sidebar.evaluate(e=>e.scrollWidth<=e.clientWidth));
 if(path.startsWith('?')){
  await p.waitForTimeout(460);
  await sidebar.locator('.fold').click();
  await p.waitForTimeout(480);
  assert((await sidebar.boundingBox()).width<75);
  await sidebar.locator('.fold').click();
  await p.waitForTimeout(480);
  assert.equal(await sidebar.locator('[data-region],#regionsMenu').count(),0);
  await sidebar.locator('input').fill('الأبحاث');
  assert(await sidebar.locator('.stats').isVisible());
  assert(!await sidebar.locator('[data-topic=Signal]').isVisible());
  await sidebar.locator('input').fill('');
  await sidebar.locator("summary").click();await sidebar.locator(".stats").hover();
  await p.waitForTimeout(320);
 }
 if(path.startsWith('?')&&process.env.SHOTS)await p.screenshot({path:'../menu'+width+'.png'});
 await p.keyboard.press('Escape');
 await p.waitForTimeout(420);
 assert((await sidebar.boundingBox()).width<=58);
 if(path.startsWith('?'))assert((await menu.boundingBox()).y>700);
 else assert((await menu.boundingBox()).y<60);
 assert(await menu.getAttribute('aria-label'));
 if(path.startsWith("?")&&process.env.SHOTS)await p.screenshot({path:"../closed"+width+".png"});
 const start=(await sheet.boundingBox()).y;
 await menu.click();await p.waitForTimeout(530);
 const panel=p.locator('#siteRail #drop');
 assert((await sheet.boundingBox()).y-start>100);
 assert(await panel.evaluate(e=>getComputedStyle(e).backdropFilter.includes("blur")));
 assert(!await sidebar.isVisible());
 assert.equal(await panel.locator('a').count(),6);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth));
 if(path.startsWith('?')&&process.env.SHOTS)await p.screenshot({path:'../drop'+width+'.png'});
 await p.keyboard.press('Escape');
 // Wait for the rendered transform, even on a busy compositor. Bound the wait.
 await p.waitForFunction(y=>Math.abs(document.querySelector('#pageSheet').getBoundingClientRect().y-y)<2,start,{timeout:1600});
 assert(Math.abs((await sheet.boundingBox()).y-start)<2);
 assert.equal(await menu.getAttribute('aria-expanded'),'false');
 }
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.evaluate(()=>window.scrollTo(0,150));
 const y=await p.evaluate(()=>scrollY);
 await p.locator('#siteRail #toggle').first().click();
 await p.mouse.click(width/2,827);
 assert.equal(await p.evaluate(()=>scrollY),y);
 assert.equal(await p.locator('#siteRail #toggle').first().getAttribute('aria-expanded'),'false');
 await p.locator('#siteRail #toggle').first().click();
 await p.locator('#drop a').filter({hasText:'المتابعة الزمنية'}).click({timeout:3000});
 await p.waitForURL('**/board/**#timeline',{timeout:5000});
 assert.equal(await p.locator('#timeline h2').innerText(),'المتابعة الزمنية');
 assert.deepEqual(errors,[]);console.log('Passed',width);await p.close();
 }}finally{await browser.close()}
})()
