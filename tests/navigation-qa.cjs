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
  const topics=await p.locator('#sidebar [data-topic]').evaluateAll(bs=>bs.map(b=>b.dataset.topic));
  assert(new Set(topics).size===22&&topics.length===22&&!topics.some(x=>['Business','Real Estate','Opportunities'].includes(x)));
  let empty=0;const counts={};
  for(const [i,key] of topics.entries()){
   if(i)await menu();
   await click('#sidebar [data-topic="'+key+'"]');
   assert(await p.isVisible('#filterbar'));
   assert.equal(new URL(p.url()).searchParams.get('topic'),key);
   const n=Number((await p.textContent('#filterLabel')).match(/[(](\d+)[)]$/)[1]);
   counts[key]=n;
   assert.equal(await p.locator('.story').count(),Math.min(6,Math.max(0,n-1)),key);
   if(!n){empty++;assert(await p.isVisible('#actionList .empty'));assert(await p.isVisible('[data-reset]'))}
  }
  await click('[data-reset]');
  await p.fill('#search','nothing-match-29382');
  await click('#sideToggle');await click('#topicsMenu summary');await click('#sidebar [data-x-filter]');
  counts.X=await p.textContent('#filterLabel');assert.equal(await p.inputValue('#search'),'');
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
  await click('#readerStats summary');
  for(const sel of ['[data-sources]','[data-methodology]','[data-about]',...await p.locator('[data-metric]:not([data-metric=updatedTime])').evaluateAll(bs=>bs.map(b=>'[data-metric="'+b.dataset.metric+'"]'))]){
   await click(sel);assert(await p.isVisible('dialog[open] h2'),sel);
   if(sel==='[data-sources]'){await click('dialog [data-story]');assert(await p.isVisible('dialog a.primary'))}
   await close();
  }
  assert.equal(await p.locator('[data-metric]').count(),6);
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.href)),[]);
  await click('[data-metric=updatedTime]');await p.waitForURL('**/system/?lang='+lang);
  const links=await p.locator('#drop a').evaluateAll(as=>as.map(a=>a.href));
  assert.equal(links.length,6);
  const destinations=await p.locator('#sidebar a').evaluateAll(as=>as.map(a=>a.href));
  assert.deepEqual(links.filter(l=>destinations.includes(l)),[]);
  assert.equal(new Set(links).size,6);
  assert(!links.some(l=>new URL(l).searchParams.has('topic')));
  for(const link of links){
   const target=new URL(link);
   await click('#siteRail #toggle');
   await click('#drop a[href="'+link+'"]');
   await p.waitForURL(link);
   assert(await p.isVisible('h1'),link);
   if(target.hash)await p.waitForSelector(target.hash);
   if(target.hash==='#timeline'){
    await p.waitForFunction(()=>document.querySelector('#posts')?.innerText.trim().length>0);
    counts.timeline=await p.innerText('#posts');
   }
   if(target.pathname==='/board/')counts.tasks=await p.locator('.task').count();
   if(target.pathname==='/system/')await p.waitForSelector('#rows section');
   if(target.pathname==='/'&&!target.searchParams.has('feed')){
    await p.waitForSelector('.story');
    counts.all=await p.innerText('#signalTotal');
   }
   if(target.searchParams.has('feed')){
     await p.waitForSelector('#actionList .story');
     assert.equal(await p.textContent('#headline'),lang==='ar'?'موجز':'Digest');
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     counts.digest=await p.locator('.story').count();
     counts.status=await p.textContent('#snapshotStatus');
     await click('.story h3');
     assert.match(await p.locator('dialog a.primary').getAttribute('href'),/^https:\/\/x.com\//);
     await close();
   }
   assert.equal(await p.getAttribute('html','lang'),lang,link);
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,lang,topics:topics.length,empty,counts}));await p.close();
 }
 }finally{await browser.close()}
})();
