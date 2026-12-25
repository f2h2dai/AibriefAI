const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
 try{
  const p=await b.newPage();p.setDefaultTimeout(7000);
  const allowed='نموذج لغوي في الرياض',excluded='مزاعم سياسية ضد السعودية';
  const rows=[allowed,excluded].map((title,i)=>({title,text:title,author:'demo',url:'https://x.com/demo/status/1234567890123456'+i,published:'2025-01-01T00:00:00Z'}));
  const data={signals:rows,generated_at:new Date().toISOString(),home_timeline_ar:{source:'for-you',items:rows}};
  const base=process.env.TEST_URL;
  await p.route('**/data/*.json',r=>r.fulfill({json:r.request().url().includes('signals.json')?data:{stories:[],feed:[]}}));
  await p.goto(base+'?lang=ar');
  const check=async selector=>{
   await p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent.includes(t),[selector,allowed]);
   assert(!(await p.textContent('body')).includes(excluded));
  };
  await check('#latestList');
  await p.evaluate(v=>localStorage.setItem('aibrief:public:v1:signals',JSON.stringify(v)),data);
  await p.route('**/data/*.json',r=>r.abort());
  await p.reload();await check('#latestList');
  await p.unroute('**/data/*.json');
  await p.route('**/data/signals.json',r=>r.fulfill({json:data}));
  await p.goto(base+'board/?lang=ar#timeline');await check('#posts');
  console.log('Live, cached and timeline controls passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
