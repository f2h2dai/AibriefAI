const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://localhost:8882/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const ar='أعلنت الشركة عن إصدار نموذج لقراءة المستندات العربية.';
  const url='https://x.com/OpenAI/status/123',row={url,brief_ar:ar,title:'Model update',source:'twitter'};
  const now=new Date().toISOString(),day=new Date(Date.now()+10800000).toISOString().slice(0,10);
  const item={url,author:'OpenAI',summary_ar:ar,published:now,topic:'AI'};
  let recovered=false;
  const earlier=new Date(Date.now()-86400000).toISOString();
  const priorDay=new Date(Date.now()-86400000+10800000).toISOString().slice(0,10);
  await page.route('**/data/x100-last.json',r=>r.fulfill({json:{generated_at:earlier,signals:[row],
    x100:{day:priorDay,items:[{...item,published:earlier}]}}}));
  await page.route('**/data/signals.json',r=>r.fulfill({json:{generated_at:now,signals:[row],
   x100:{day,batches:{failed:recovered?0:10},items:recovered?[item]:[]}}}));
  await page.goto(base+'?lang=ar&feed=x100');
  await page.waitForSelector('#feedState[data-state=stale]');
  assert.match(await page.textContent('#snapshotStatus'),/الأرشيف/);
  assert.equal((await page.textContent('[data-i18n="description"]')).trim(), "");
  assert.equal(await page.locator('.story').count(),1);
  assert.match(await page.textContent('#snapshotStatus'),/العشر/);
  recovered=true;
  await page.click('#retry');await page.waitForSelector('#feedState[data-state=ready]');
  assert.equal(await page.locator('.story').count(),1);
  assert((await page.textContent('#actionList')).includes(ar));
  assert(!/الأرشيف/.test(await page.textContent('#snapshotStatus')));
  await page.click('#sideToggle');await page.click('#topicsMenu summary');await page.click('#sidebar [data-topic=Research]');
  await page.waitForURL('**/*topic=Research*');
  assert(!page.url().includes('x100'));
  await page.evaluate(()=>localStorage.clear());
  recovered=false;
  await page.route('**/data/x100-last.json',r=>r.abort());
  await page.goto(base+'?lang=en&feed=x100');
  assert.equal((await page.textContent('[data-i18n="description"]')).trim(), "");
  await page.waitForSelector('#actionList a.read');
  assert.equal(await page.locator('.story').count(),0);
  assert.match(await page.textContent('#actionList'),/10 search batches failed/);
  await page.click('#actionList a.read');await page.waitForURL('**/*source=x*');
  await page.close();console.log(width,'archive, recovery, topic exit, missing archive passed');
 }
 }finally{await browser.close()}
})();
