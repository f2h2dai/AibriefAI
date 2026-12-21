const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:850}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.TEST_URL||'http://127.0.0.1:8882/');
  await p.locator('[data-language=ar]').click();
  await p.locator('#siteRail #toggle').click();
  await p.locator('#drop a[href*="/system/"]').click();
  await p.waitForURL('**/system/**');
  assert.equal(await p.locator('h1').count(),1);
  assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
  await p.waitForFunction(()=>document.querySelector('#signals')?.textContent.match(/\d/),null,{timeout:4500});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(await p.locator('#metrics strong').count(),4);
  await p.locator('#rows summary').first().click();
  assert.equal(await p.locator('#rows details[open]').count(),1);
  console.log(width,await p.locator('#summary').innerText(),await p.locator('#signals').innerText());
  await p.locator('#lang').click();assert.equal(await p.locator('h1').innerText(),'System status');
  await p.route('**/health.json*',r=>r.abort());await p.locator('#refresh').click();
  await p.getByText(/saved/i).first().waitFor({timeout:3000});
  await p.unroute('**/health.json*');await p.locator('#refresh').click();
  await p.waitForFunction(()=>!document.getElementById('refresh').disabled);
  assert(!/saved/i.test(await p.locator('#summary').innerText()));
  await p.locator('#back').click();await p.locator('[data-i18n=systemStatus]').click();
  await p.waitForURL('**/system/**');assert.equal(await p.locator('h1').count(),1);
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})()
