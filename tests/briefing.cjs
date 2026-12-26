const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-gpu']});
 try{for(const width of [390,1440])for(const lang of ['ar','en']){
 const p=await b.newPage({viewport:{width,height:880},deviceScaleFactor:0.6});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);
 await p.addInitScript(()=>{const native=window.setInterval;window.setInterval=(fn,ms,...args)=>{if(ms===10000&&fn.name==="advanceBrief"){window.tickBrief=fn;return 0}return native(fn,ms,...args)}});await p.goto(process.env.TEST_URL+'?lang='+lang);
 await p.waitForSelector('#spotlight h2');
 const current=()=>p.locator('#spotlight h2').innerText();
 const first=await current();
 assert(await p.locator('#spotlight .briefLine').isVisible());
 await p.locator('#spotlight img').evaluate(i=>i.decode());
 await p.screenshot({path:'/tmp/live'+width+lang+'.png',animations:'disabled'});
 await p.evaluate(()=>window.tickBrief());assert.notEqual(await current(),first);
 await p.click('#spotlight [data-key="pause"]');
 const still=await current();await p.evaluate(()=>window.tickBrief());assert.equal(await current(),still);
 await p.reload();await p.waitForSelector('#spotlight h2');
 const saved=await current();await p.evaluate(()=>window.tickBrief());assert.equal(await current(),saved);
 assert.deepEqual(errors,[]);await p.close();console.log(width,lang,'passed')
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
