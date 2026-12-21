const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:850}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const counts={};
  for(const topic of ['Signal','Messaging','Banking','Quantum','Critical']){
   await p.goto((process.env.TEST_URL||'http://127.0.0.1:8882/')+'?lang=ar&topic='+topic);
   const rows=p.locator('.ticker-group:first-child .signal-row');
   await rows.first().waitFor({state:'attached',timeout:4000});
   counts[topic]=await rows.count();
   assert.match(await p.locator('#detailContent').textContent(),/غير مؤكد/);
   assert(await p.locator('#detailContent a.primary').getAttribute('href').then(s=>s.startsWith('https://')));
  }
  await p.locator('#sideToggle').click({timeout:2000});
  await p.locator('#topicsMenu summary').click();
  await p.locator('#topicOptions [data-topic=Signal]').click({timeout:3500});
  assert.equal(await p.locator('.ticker-group:first-child .signal-row').count(),counts.Signal);
  await p.locator('#sideToggle').click();
  await p.locator('#regionsMenu summary').click();
  await p.locator('#regionOptions [data-region="Saudi Arabia"]').click();
  assert.match(await p.locator('#filterLabel').innerText(),/السعودية/);
  await p.locator('[data-reset]').click();
  await p.locator('#sideToggle').click();
  await p.locator('#sidebar [data-x-filter]').click();
  assert.match(await p.locator('#filterLabel').innerText(),/X/);
  assert.deepEqual(errors,[]); console.log(width,counts);await p.close();
 }}finally{await b.close()}
})()
