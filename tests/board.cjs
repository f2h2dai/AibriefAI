const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
 const p=await browser.newPage({viewport:{width,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.TEST_URL||'http://127.0.0.1:8882/')+'system/');
 await p.locator('#siteRail #toggle').click(); await p.locator('#drop a[href*="/board/"]').last().click({timeout:2000});
 await p.waitForSelector('details.task',{timeout:4000});
 assert.equal(await p.locator('details.task').count(),4);
 assert.equal(await p.locator('details[open]').count(),1);
 await p.locator('#expand').click();
 assert.equal(await p.locator('details[open]').count(),4);
 assert.equal(await p.locator('#brief li').count(),5);
 assert.equal(await p.locator('#brief progress').getAttribute('value'),'100');
 await p.locator('#lang').click();
 assert.equal(await p.locator('html').getAttribute('dir'),'ltr');
 await p.locator('#expand').click();
 await p.locator('#world summary').press('Enter');
 assert.equal(await p.locator('details[open]').count(),1);
 await p.route('**/data/world.json*',r=>r.abort());
 await p.locator('#reload').click();
 await p.locator('#world').getByText(/saved/i).first().waitFor({timeout:4500});
 assert.equal(await p.locator('#world[open]').count(),1);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.route('**/data/signals.json*',r=>r.fulfill({json:{following_ar:{state:'ok',items:[1,2].map(i=>({
  author:'example',url:'https://x.com/example/status/213472854347708869'+i,text:'اختبار '+i,published:'2026-12-20T0'+i+':00:00Z'
 }))}}}));
 await p.locator('#reload').click();
 await p.locator('#posts article').first().waitFor({timeout:5000});
 assert.equal(await p.locator('#posts article p').first().textContent(),'اختبار 2');
 assert.deepEqual(errors,[]); console.log('Board passed',width);await p.close();
 }}finally{await browser.close()}
})()
