const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
try{
for(const width of [390,1440]){
 const p=await browser.newPage({viewport:{width,height:850}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url=process.env.TEST_URL||'http://127.0.0.1:8881/';
 const count=()=>p.locator('#latestList .ticker-group:first-child .signal-row').count();
 await p.goto(url);await p.locator('#latestList .signal-row').first().waitFor({state:'attached',timeout:6000});
 await p.locator('[data-language=ar]').click();
 const n=await count();console.log(width,n,await p.locator('#actionCount').textContent(),await p.locator('#researchList').textContent().then(s=>s.slice(0,55)));
 assert(n>0);
 if(!url.startsWith('file:')){
 await p.route('**/data/*.json*',r=>r.abort());
 await p.reload();await p.waitForFunction(()=>document.querySelector('#latestCount').textContent.length);
 assert.equal(await count(),n);
 await p.unroute('**/data/*.json*');
 await p.route('**/data/*.json*',r=>r.fulfill({json:{signals:[],feed:[]}}));
 await p.reload();await p.waitForFunction(()=>document.querySelector('#latestCount').textContent.length);
 assert.equal(await count(),n);
 await p.unroute('**/data/*.json*');
 await p.route('**/data/signals.json*',r=>r.fulfill({body:'{'}));
 await p.reload();await p.waitForFunction(()=>document.querySelector('#latestCount').textContent.length);
 assert.equal(await count(),n);
 assert.match(await p.locator('#snapshotStatus').textContent(),/cached|saved|محفوظة/i);
 }
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}
})()
