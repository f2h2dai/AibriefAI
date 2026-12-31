import os
from playwright.sync_api import sync_playwright
url=os.getenv('TEST_URL','http://127.0.0.1:8094/').rstrip('/')+'/system/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_PATH','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 for w in [390,1440,320,1024]:
  a=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce')
  a.set_default_timeout(7000)
  errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.goto(url)
  a.wait_for_selector('#selection details')
  for lang in ('ar','en'):
   assert a.evaluate('document.documentElement.lang')==lang
   for pane in ('topics','held','pending','reach'):
    a.locator('[data-pane='+pane+']').click()
    assert a.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,pane)
    if pane=='topics':
     assert a.locator('#selection details').count()==14
     a.locator('#selection details summary').first.press('Enter')
     assert a.locator('#selection details[open]').count()==1
     assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
     assert a.evaluate('Array.from(document.querySelectorAll("#selection progress")).every(x=>x.value<=x.max)')
     assert a.evaluate('Array.from(document.querySelectorAll("#selection a")).every(x=>x.protocol==="https:")')
     a.locator('#selection details summary').first.press('Enter')
    if w==390:print(lang,pane,a.locator('#selection-results').inner_text()[:190],flush=True)
   a.locator('[data-pane=topics]').click()
   a.locator('#lang').click()
  if w==390:
   a.route('**/data/world.json',lambda route:route.abort())
   a.click('#refresh')
   a.wait_for_function("document.getElementById('selection-results').textContent.includes('محفوظة')")
   assert a.locator('#selection details').count()==14
  assert not errors,errors
  print('passed',w,flush=True)
  a.close()
