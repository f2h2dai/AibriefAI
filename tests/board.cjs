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
 const post=(author,n)=>({author,url:'https://x.com/'+author+'/status/213472854347708869'+n,text:'اختبار '+n,published:'2026-12-20T0'+n+':00:00Z'});
 let payload={following_ar:{items:[post('other',1)]}};
 await p.route('**/data/signals.json*',r=>r.fulfill({json:payload}));
 const reload=async()=>{await p.click('#reload');await p.waitForFunction(()=>!document.querySelector('#reload').disabled)};
 await reload();
 assert.equal(await p.locator('#posts article').count(),0);
 assert.match(await p.innerText('#timeline'),/For You/);
 assert(!/1aibrief/i.test(await p.innerText('#timeline')));
 payload={home_timeline_ar:{source:'for-you',state:'ok',items:[
   post('example',1),post('example',2),post('1AIbrief',3),post('example',2),
   {...post('other',4),url:'https://x.com/1aibrief/status/2134728543477088694'}]}};
 await reload();
 assert.equal(await p.locator('#posts article').count(),2);
 assert.equal(await p.locator('#posts article p').first().textContent(),'اختبار 2');
 assert.equal(await p.locator('#posts article a').first().getAttribute('href'),post('example',2).url);
 await p.click('#lang');
 assert.match(await p.innerText('#timeline'),/لك/);
 if(process.env.SHOTS)await p.locator('#timeline').screenshot({path:'/tmp/timeline'+width+'.png'});
 payload={home_timeline_ar:{source:'for-you',state:'reauth',items:[],checked:new Date().toISOString()}};
 await reload();
 assert.equal(await p.locator('#posts article').count(),0);
 assert.match(await p.innerText('#posts'),/تجديد/);
 assert.equal(await p.locator('#posts small').count(),0);
 assert.deepEqual(errors,[]); console.log('Board passed',width);await p.close();
 }}finally{await browser.close()}
})()
