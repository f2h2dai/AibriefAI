const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{
 for(const width of [390,1440])for(const lang of ['ar','en']){
  const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'}),errors=[];
  p.setDefaultTimeout(4000);
  p.on('pageerror',e=>errors.push(e.message));
  const click=s=>p.locator(s).first().click(), close=()=>click('.close-dialog');
  await p.goto(process.env.TEST_URL+'?lang='+lang);
  await p.waitForSelector('.story');
  const menu=async()=>{
   await click('#sideToggle');
   if(!await p.locator('#topicsMenu[open]').count())await click('#topicsMenu summary');
  };
  await menu();
  const topics=await p.locator('#topicOptions [data-topic]').evaluateAll(bs=>bs.map(b=>b.dataset.topic));
  assert(topics.length>=10&&!topics.some(x=>['Business','Real Estate','Opportunities'].includes(x)));
  let empty=0;
  for(const [i,key] of topics.entries()){
   if(i)await menu();
   await click('#topicOptions [data-topic="'+key+'"]');
   assert(await p.isVisible('#filterbar'));
   assert.equal(new URL(p.url()).searchParams.get('topic'),key);
   const n=Number((await p.textContent('#filterLabel')).match(/[(](\d+)[)]$/)[1]);
   assert.equal(await p.locator('.story').count(),Math.min(6,n),key);
   if(!n){empty++;assert(await p.isVisible('#actionList .empty'));assert(await p.isVisible('[data-reset]'))}
  }
  await click('[data-reset]');
  await p.fill('#search','nothing-match-29382');
  await click('#sideToggle');await click('#sidebar [data-x-filter]');
  assert.equal(await p.inputValue('#search'),'');
  await click('#filters [data-topic=Research]');
  assert(!/X/.test(await p.textContent('#filterLabel')));
  await click('[data-reset]');
  if(await p.isVisible('#more')){await click('#more');assert(await p.locator('.story').count()>6)}
  await click('.story h3');
  assert(await p.isVisible('dialog[open] a.primary'));
  for(const action of ['save','share']){
   await click('dialog [data-'+action+']');
   assert((await p.textContent('dialog .detail-actions + p')).trim());
  }
  await close();
  for(const sel of ['[data-sources]','[data-methodology]','[data-about]',...await p.locator('[data-metric]:not([data-metric=updatedTime])').evaluateAll(bs=>bs.map(b=>'[data-metric="'+b.dataset.metric+'"]'))]){
   await click(sel);assert(await p.isVisible('dialog[open] h2'),sel);
   if(sel==='[data-sources]'){await click('dialog [data-story]');assert(await p.isVisible('dialog a.primary'))}
   await close();
  }
  assert.equal(await p.locator('[data-metric]').count(),6);
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.href)),[]);
  await click('[data-metric=updatedTime]');await p.waitForURL('**/system/?lang='+lang);
  const links=await p.locator('#drop a').evaluateAll(as=>as.map(a=>a.href));
  assert.equal(links.length,12);
  for(const link of links){
   const target=new URL(link),response=await p.goto(link);
   if(response)assert(response.ok(),link);
   if(target.hash)await p.waitForSelector(target.hash);
   if(target.searchParams.has('topic')){
    await p.waitForSelector('#actionList .story, #feedState[data-state=empty]');
    assert(await p.isVisible('#filterbar'),link);
   }
   if(target.searchParams.has('feed'))await p.waitForSelector('#actionList .story, #actionList .empty + a');
   assert.equal(await p.getAttribute('html','lang'),lang,link);
  }
  assert.deepEqual(errors,[]);
  console.log({width,lang,topics:topics.length,empty});await p.close();
 }
 }finally{await browser.close()}
})();
