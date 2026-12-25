const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [320,390,1440])for(const lang of ['ar','en']){
  const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
  p.setDefaultTimeout(4000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.TEST_URL+'?lang='+lang);
  await p.waitForSelector('.story');
  await p.click('#sideToggle');
  assert(await p.isVisible('#previewButton'));
  for(const id of ['clearGlass','focusMode']){const before=await p.getAttribute('#'+id,'aria-checked');
   await p.click('#'+id);
   assert.notEqual(await p.getAttribute('#'+id,'aria-checked'),before);
   await p.click('#'+id);
  }
  await p.click('#previewButton');
  const pos=await p.locator('#storiesPane').boundingBox();
  assert(pos.x>=0&&pos.x+pos.width<=width);
  assert.equal(await p.locator('.storyItem').count(),Math.min(4,await p.locator('.story').count()));
  assert.equal(await p.locator('.storyItem b').first().textContent(),await p.locator('.story h3').first().textContent());
  await p.click('#backToMenu');
  await p.keyboard.press('Control+k');assert(await p.locator('#sidebar input').evaluate(i=>i.matches(':focus')));
  await p.click('#previewButton');await p.locator('.storyItem').first().click();
  await p.waitForSelector('.close-dialog');
  assert.deepEqual(errors,[]);console.log(width,lang,'passed');await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
