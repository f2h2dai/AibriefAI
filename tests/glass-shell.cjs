const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
try{for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 for(const path of ['','brief.html','landing-template.html','system/','board/','about/','404.html']){
  await page.goto(process.env.TEST_URL+path+'?lang='+(width===390?'ar':'en'));
  assert(await page.isVisible(await page.locator("#home").count()?"#findOpen":"#topSearch"),path);
  await page.click('#sideToggle');
  assert(await page.isVisible('#savedRow'));
  assert(await page.isVisible('#timelineRow'));
  const bounds=await page.locator('#sidebar').boundingBox();
  assert(bounds.x>=0&&bounds.x+bounds.width<=width&&bounds.y+bounds.height<=844);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('#sideToggle','aria-expanded'),'false');
 }
 await page.goto(process.env.TEST_URL+'board/');await page.click('#sideToggle');await page.click('#savedRow');
 await page.waitForSelector('#detailDialog[open]');await page.keyboard.press('Escape');
 await page.click('#findOpen');await page.waitForSelector('#search:focus');
 assert.deepEqual(errors,[]);console.log(width,'passed');await page.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
