const {chromium}=require('playwright'), assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8894/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{
  for(const width of [390,820,1440]){
   const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>errors.push(e.message));
   for(const lang of ['ar','en']){
    for(const path of ['','board/','system/','about/','404.html']){
     await p.goto(base+path+'?lang='+lang);
     await p.waitForTimeout(350);
     assert.equal(await p.getAttribute('html','lang'),lang,path);
     assert.equal(await p.locator('h1:visible').count(),1,path);
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+path);
     if(!path){
      assert.equal(await p.locator('.summary-strip strong').count(),5);
      assert.equal(await p.locator('#trend i').count(),24);
      await p.locator('#theme').click();
      assert.equal(await p.getAttribute('html','data-theme'),'dark');
      await p.locator('#theme').click();
      await p.locator('#search').fill('zzzzzz-nothing-000');
      assert.equal(await p.getAttribute('#feedState','data-state'),'empty');
      assert.equal(await p.locator('#actionList article').count(),0);
      await p.locator('[data-reset]').click();
      assert(await p.locator('#actionList article').count()>0);
     }
    }
   }
   assert.deepEqual(errors,[]);console.log('Routes and languages passed',width);await p.close();
  }
  const p=await browser.newPage();p.setDefaultTimeout(5000);
  let mode='fail';
  await p.route('**/data/*.json*',r=>mode==='fail'?r.abort():mode==='empty'?r.fulfill({json:{signals:[],feed:[],stories:[]}}):r.continue());
  await p.goto(base+'?lang=en');
  await p.locator('#feedState[data-state=error]').waitFor();
  mode='empty';await p.click('#retry');await p.locator('#feedState[data-state=empty]').waitFor();
  mode='live';await p.click('#retry');await p.locator('#actionList article').first().waitFor();
  mode='fail';await p.reload();await p.locator('#feedState[data-state=saved]').waitFor();
  await p.unroute('**/data/*.json*');
  await p.route('**/data/*.json*',async r=>{
   const response=await r.fetch(),data=await response.json();
   data.generated_at=data.updated_at='2021-01-01T00:00:00Z';
   await r.fulfill({json:data});
  });
  await p.click('#retry');await p.locator('#feedState[data-state=stale]').waitFor();
  await p.unroute('**/data/*.json*');
  // Recovery must supply a fresh snapshot even when the checkout is several days old.
  await p.route('**/data/*.json*',async r=>{
   const data=await (await r.fetch()).json();
   data.generated_at=data.updated_at=new Date().toISOString();
   await r.fulfill({json:data});
  });
  await p.click('#retry');
  await p.locator('#feedState[data-state=ready]').waitFor();
  console.log('Cold failure, empty, retry, saved fallback, stale and recovery passed');
 }finally{await browser.close()}
})();
