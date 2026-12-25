const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
try{for(const lang of ['ar','en']){
 const p=await b.newPage({viewport:{width:1300,height:800},reducedMotion:'reduce'});
 p.setDefaultTimeout(3000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.TEST_URL+'?lang='+lang);await p.waitForSelector('.story');
 const card=p.locator('.story').first(),pop=p.locator('#newsPreview');
 for(const sel of ['#spotlight h2','.story h3','.compact-story','.signal-row']){
  console.log(sel);const trigger=p.locator(sel).first();if(sel==='.signal-row'){await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.locator('#latestList').hover()}else await trigger.hover();await pop.waitFor();
  assert(await pop.locator('a.primary').isVisible());assert(!await p.isVisible('dialog[open]'));
  const box=await pop.boundingBox();assert(box.x>=0&&box.x+box.width<=1300&&box.y>=0&&box.y+box.height<=800);
  await pop.hover();await p.waitForTimeout(490);assert(await pop.isVisible());
  const position=await p.evaluate(()=>scrollY);
  await pop.evaluate(el=>el.scrollTop=el.scrollHeight);
  assert(await pop.isVisible());await p.keyboard.press('Escape');assert(!await pop.isVisible());
  assert.equal(position,await p.evaluate(()=>scrollY));
 }
 await card.hover();await pop.waitFor();await pop.locator('[data-expand]').click();await p.waitForSelector('#detailDialog[open]');
 await p.keyboard.press('Escape');assert.deepEqual(errors,[]);await p.close();
 const long=await b.newPage({viewport:{width:1200,height:720}});
 const body='نص طويل '.repeat(500)+'نهاية المادة <em>غير منسق</em>';
 await long.route('**/data/*.json',r=>r.fulfill({json:r.request().url().includes('signals.json')?{signals:[{title:'اختبار',source:'Demo',url:'https://example.org/story',content:body}]}:{feed:[],stories:[]}}));
 await long.goto(process.env.TEST_URL+'?lang='+lang);
 await long.locator('#spotlight h2').hover({timeout:5000});await long.waitForSelector('#newsPreview',{timeout:4000});
 assert((await long.textContent('#newsPreview')).includes('نهاية المادة <em>غير منسق</em>'));
 assert(await long.locator('#newsPreview').evaluate(e=>e.scrollHeight>e.clientHeight));await long.close();
 const phone=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
 await phone.goto(process.env.TEST_URL+'?lang='+lang);await phone.locator('.story h3').first().tap();
 await phone.waitForSelector('#detailDialog[open]');assert(!await phone.isVisible('#newsPreview'));await phone.close();console.log(lang,'passed')
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
