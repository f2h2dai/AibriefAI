import os
from playwright.sync_api import sync_playwright
base=os.getenv('TEST_URL','http://127.0.0.1:8087/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 for w in (390,1440,320,1024):
  for lang in ('ar','en'):
   a=b.new_page(viewport={'width':w,'height':930},reduced_motion='reduce')
   errors=[]
   a.on('pageerror',lambda e:errors.append(str(e)))
   a.set_default_timeout(5000)
   a.goto(base+'?lang='+lang)
   a.wait_for_selector('#hero h2')
   assert a.evaluate('stories.length>5 && document.documentElement.scrollWidth<=innerWidth')
   assert a.evaluate("root.lang") == lang
   assert a.evaluate("""[...document.querySelectorAll('.wireItems strong,.wireItems small,.feature small,.feature time,.eyebrow')].filter(e=>e.offsetWidth).every(e=>
     parseFloat(getComputedStyle(e).fontSize)>=14 && e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1)""")
   assert a.evaluate("""[...document.querySelectorAll('.wireItems button')].filter(e=>e.offsetWidth).every(e=>
     e.querySelector('strong').textContent===IhataCopy.describe(stories[+e.dataset.act.slice(4)].row,en).title &&
     getComputedStyle(e.querySelector('strong')).whiteSpace==='normal' && e.scrollHeight<=e.clientHeight+1)""")
   assert a.evaluate("!playing && readingDelay('خبر')===10000 && readingDelay('خبر '.repeat(30))===14000 && readingDelay('word '.repeat(90))===22000")
   assert a.locator('.feature:visible').count()==5
   # Chrome may defer offscreen images indefinitely, even when decode() is pending.
   a.evaluate("Array.from(document.images,i=>{i.loading='eager'})")
   a.wait_for_function("Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)",timeout=10000)
   a.evaluate("""Promise.race([Promise.all(Array.from(document.images,i=>i.decode())).then(()=>true),
     new Promise((_,reject)=>setTimeout(()=>reject(Error('Image decode timeout')),10000))])""")
   a.locator('[data-act=next]').press('Enter')
   assert a.evaluate('slide===1')
   a.locator('#headlines button').first.click()
   assert a.evaluate("document.querySelector('dialog h2').textContent === IhataCopy.describe(stories[Number(document.querySelector('#headlines button').dataset.act.slice(4))].row,en).title")
   a.click('[data-act=larger]')
   assert a.evaluate("readingSize===21")
   a.click('dialog .mark')
   assert a.evaluate("saved.length===1")
   a.keyboard.press('Escape')
   for cat in ['agents','research','security','chips','all']:
    a.locator('[data-act=cat'+cat+']').press('Enter')
    assert a.locator('.sectionPhoto').count()==int(cat!='all')
   a.click('.lens');a.fill('input[type=search]',a.evaluate('rawTitle(stories[0].row).slice(0,10)'))
   a.wait_for_selector('#matches button');a.keyboard.press('Escape')
   a.click('.drawer');a.wait_for_selector('aside.open');a.keyboard.press('Escape')
   a.click('[data-act=theme]');a.reload();a.wait_for_selector('#hero h2')
   assert a.evaluate("saved.length===1&&!dark")
   for route in ['trending','releases','research','security','saved','news','home']:
    a.evaluate("location.hash='"+route+"'")
    a.wait_for_function("page==='"+route+"'")
    if route in ('news','releases','trending','research','security'):
     assert a.evaluate("""[...document.querySelectorAll('.story')].every(b=>
       b.querySelector('strong').textContent.trim() && b.querySelector('.deck').textContent.trim() &&
       b.scrollWidth<=b.clientWidth+1)"""),(lang,w,route)
   a.locator('.bulkStart').press('Enter')
   a.locator('[data-bulk-pick]').first.press('Enter')
   assert a.locator('[data-bulk=compare]').is_disabled()
   a.locator('[data-bulk-pick]').nth(1).press('Enter')
   assert a.locator('[data-bulk=compare]').is_enabled()
   assert a.evaluate("""document.documentElement.scrollWidth<=innerWidth && document.querySelector('#bulkBar').scrollWidth<=document.querySelector('#bulkBar').clientWidth""")
   a.keyboard.press('Escape')
   assert not errors,errors
   print('passed',lang,w,flush=True);a.close()
 a=b.new_page()
 a.set_default_timeout(10000)
 a.goto(base);a.wait_for_selector('#hero h2')
 a.wait_for_function('slide===1',timeout=25500)
 a.click('[data-act=ticker]')
 assert a.evaluate("!playing")
 a.reload();a.wait_for_selector('#hero h2')
 assert a.evaluate('!playing')
 a.route('**/data/*.json',lambda r:r.abort());a.reload();a.wait_for_selector('.stale');a.wait_for_selector('#hero h2')
 a.unroute('**/data/*.json');a.click('[data-act=retry]');a.wait_for_selector('.stale',state='detached')
 print('rotation and cache recovery passed',flush=True)
 a.goto(base+'?topic=Research');a.wait_for_selector('#spotlight h2')
 assert '/reader.html' in a.url
 print('reader route passed',flush=True)
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 a.set_default_timeout(4000)
 a.goto(base+'?lang=ar#news')
 a.wait_for_selector('.story')
 assert not a.locator('#bulkBar').is_visible()
 first=a.locator('.story').first
 rect=first.bounding_box()
 a.mouse.move(rect['x']+70,rect['y']+80)
 a.mouse.down()
 a.wait_for_selector('#bulkBar')
 a.mouse.up()
 assert not a.locator('dialog').is_visible()
 a.locator('.story').nth(1).tap()
 assert a.locator('[data-bulk-pick][aria-pressed=true]').count()==2
 for action in ['summary','compare']:
  a.click('[data-bulk='+action+']')
  assert a.locator('dialog .bulkEntry').count()==2
  a.keyboard.press('Escape')
 a.click('[data-bulk=more]')
 a.click('[data-bulk=group]')
 assert a.locator('dialog .bulkEntry').count()==2
 a.keyboard.press('Escape')
 a.click('[data-bulk=save]')
 assert a.evaluate('saved.length===2')
 a.reload();a.wait_for_selector('.story')
 assert a.evaluate('saved.length===2')
 a.locator('.bulkStart').press('Enter')
 a.locator('[data-bulk-pick]').first.press('Space')
 a.click('[data-bulk=all]')
 assert a.locator('[data-bulk-pick][aria-pressed=true]').count()==a.locator('.story').count()
 a.keyboard.press('Escape')
 assert not a.locator('#bulkBar').is_visible()
 a.locator('.story').first.click()
 assert a.locator('dialog .reader').is_visible()
 print('bulk selection, comparison, summary, grouping, persistence and cancel passed',flush=True)
