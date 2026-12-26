const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440,320,1024])for(const lang of ['ar','en']){
 const p=await b.newPage({viewport:{width,height:width<500?1080:900},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
 await p.goto(process.env.TEST_URL+'?lang='+lang);await p.waitForSelector('#spotlight h2');
 const rows=p.locator('#filters button:visible');
 assert.equal(await rows.count(),width<=760?3:6);
 assert.equal(await p.getAttribute('html','data-theme'),'dark');
 assert(await p.locator('#spotlight img').evaluate(i=>i.naturalWidth>0&&i.src.includes('/assets/briefing/')));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const pos=await p.locator('#filters button:visible').evaluateAll(rs=>rs.map(r=>[...r.children].map(el=>Math.round(el.getBoundingClientRect().x))));
 assert(pos.every(x=>x.length===4&&String(x)===String(pos[0])));
 if(process.env.SHOTS)await p.screenshot({path:'/tmp/reader'+width+lang+'.png'});
 await p.click('#allTopics');assert(await rows.count()>6);
 await p.click('#filters [data-topic=Research]');await p.waitForURL(/topic=Research/);
 await p.reload();await p.waitForSelector('#filters [aria-pressed=true][data-topic=Research]');
 await p.click('#spotlight [data-story]');await p.waitForSelector('#detailDialog[open]');await p.keyboard.press('Escape');
 await p.click('#sideToggle');await p.waitForSelector('#previewButton');await p.keyboard.press('Escape');
 await p.click('#toggle');await p.waitForSelector('#drop.open');await p.keyboard.press('Escape');
 await p.click('#theme');assert.equal(await p.getAttribute('html','data-theme'),'light');assert.deepEqual(errors,[]);
 console.log(width,lang,'passed');await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
