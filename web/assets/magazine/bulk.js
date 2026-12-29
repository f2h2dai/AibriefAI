'use strict'
const bulk=(()=>{
 const tray=document.createElement('div')
 tray.id='bulkBar'
 tray.hidden=true
 tray.setAttribute('role','region')
 document.body.append(tray)
 const chosen=new Set()
 const indexed=new WeakMap()
 let cards=[],active=false,hold,origin,swallow,trigger
 const items=()=>cards.filter(c=>chosen.has(c.row.key))
 const control=(key,label,symbol='')=>`<button type="button" data-bulk="${key}">${symbol?icon(symbol):''}${label}</button>`
 function mount(){
  clearTimeout(hold)
  $('main .bulkStart')?.remove()
  document.querySelectorAll('[data-bulk-pick]').forEach(b=>b.remove())
  cards=[]
  for(const button of document.querySelectorAll('main [data-act^=read]')){
   const host=button.closest('article,#hero')
   if(!host||host.closest('[hidden]'))continue
   const i=Number(button.dataset.act.slice(4)),row=stories[i]
   if(!row)continue
   const pick=document.createElement('button')
   pick.type='button'
   pick.dataset.bulkPick=i
   pick.setAttribute('aria-label',t('تحديد ','Select ')+IhataCopy.describe(row.row,en).title)
   pick.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>'
   host.append(pick)
   const record={button,pick,row,i}
   indexed.set(host,record)
   cards.push(record)
  }
  if(!cards.length){end();return}
  const keys=new Set(cards.map(c=>c.row.key))
  for(const key of chosen)if(!keys.has(key))chosen.delete(key)
  trigger=document.createElement('button')
  trigger.type='button'
  trigger.className='bulkStart'
  trigger.dataset.bulk='start'
  $('main h1')?.insertAdjacentElement('afterend',trigger)
  Object.assign(paths,{spark:'M10 3Q9 11 2 12Q9 13 10 21Q11 13 18 12Q11 11 10 3ZM19 2v6m-3-3h6',
    compare:'M3 4h7v16H3zM14 4h7v16h-7z',more:'M4 12h.2m7.7 0h.2m7.7 0h.2'})
  tray.setAttribute('aria-label',t('إجراءات التحديد','Selection actions'))
  tray.innerHTML=`<div class="bulkTop"><output aria-live="polite"></output>${control('all','')}${btn('close',t('إلغاء التحديد','Cancel selection'),'bulkCancel','bulkCancel')}</div>
   <div class="bulkActions">${control('summary',t('تلخيص','Summarize'),'spark')}${control('compare',t('مقارنة','Compare'),'compare')}${control('save',t('حفظ','Save'),'saved')}${control('more',t('المزيد','More'),'more')}</div>
   <div class="bulkExtra" hidden>${control('group',t('حسب الموضوع','Group by topic'))}${control('copy',t('نسخ الروابط','Copy links'))}${control('share',t('مشاركة','Share'))}${control('print',t('طباعة / PDF','Print / PDF'))}</div>`
  tray.querySelector('.bulkCancel').dataset.bulk='cancel'
  tray.querySelector('[data-bulk=more]').setAttribute('aria-expanded','false')
  paint()
 }
 function paint(){
  const n=chosen.size
  root.classList.toggle('selecting',active)
  if(trigger){
   trigger.textContent=active?t('إلغاء','Cancel'):t('تحديد','Select')
   trigger.setAttribute('aria-pressed',active)
  }
  for(const c of cards){
   const on=chosen.has(c.row.key)
   c.pick.hidden=!active
   c.pick.setAttribute('aria-pressed',on)
   c.pick.parentElement.classList.toggle('bulkChecked',on)
  }
  tray.hidden=!n
  if(!n){root.style.removeProperty('--tray-space');return}
  const count=new Intl.NumberFormat(en?'en':'ar-EG').format(n)
  tray.querySelector('output').innerHTML=`<b>${count}</b> ${t(n===1?'تم تحديد عنصر':n===2?'تم تحديد عنصرين':'عناصر محددة','Selected')}`
  tray.querySelector('[data-bulk=compare]').disabled=n<2
  tray.querySelector('[data-bulk=all]').textContent=n===cards.length?t('مسح الكل','Clear all'):t('تحديد الكل','Select all')
 }
 new ResizeObserver(()=>{if(!tray.hidden)root.style.setProperty('--tray-space',tray.offsetHeight+32+'px')}).observe(tray)
 function end(){
  chosen.clear();active=false
  const extra=tray.querySelector('.bulkExtra')
  if(extra){extra.hidden=true;tray.querySelector('[data-bulk=more]').setAttribute('aria-expanded','false')}
  paint()
 }
 function toggle(c){
  hideGlance()
  active=true
  if(chosen.has(c.row.key))chosen.delete(c.row.key)
  else chosen.add(c.row.key)
  if(!chosen.size){end();c.button.focus({preventScroll:true})}
  else paint()
 }
 function detail(c,comparison){
  const s=c.row.row
  const info=IhataCopy.describe(s,en)
  const fields=[[t('المصدر','Source'),c.row[0]],[t('التاريخ','Date'),date(c.row[1])],[t('التحقق','Evidence'),statusFor(c.i)]]
  if(s.reach&&s.url?.startsWith('https://github.com/')){
   for(const [key,label] of [['language',t('لغة البرمجة','Language')],['license',t('الترخيص','License')],['stars',t('النجوم','Stars')]]){
    if(s.reach[key]!=null)fields.push([label,esc(s.reach[key])])
   }
  }
  if(s.source==='Hugging Face Models'){
   const tags=String(s.content||'').split(' ')
   const unknown=t('غير مذكور','Not listed')
   fields.push([t('الملفات','Format'),esc(tags.filter(x=>/^(GGUF|ONNX|Safetensors)$/.test(x)).join(', ')||unknown)],
    [t('الترخيص','License'),esc(tags.find(x=>/^license:(?!unknown)/.test(x))?.slice(8)||unknown)],
    [t('المعالج','Processor'),tags.includes('CPU')?'CPU':unknown])
  }
  const short=info.body.match(/^.{15,160}?[.!؟。](?=\s|$)/u)?.[0]||clip(info.body,160)
  return `<div class="bulkEntry"><h3 dir="auto">${esc(info.title)}</h3>${identifier(c.i)}
   <p dir="auto">${esc(comparison?info.body:short)}</p>
   ${comparison?'<dl>'+fields.map(([k,v])=>`<dt>${k}</dt><dd><bdi>${v}</bdi></dd>`).join('')+'</dl>':statusFor(c.i)}
   <a target="_blank" rel="noopener noreferrer" href="${esc(c.row.key)}">${c.row[0]} ↗</a></div>`
 }
 // A modal in the browser top layer can clip long reports when paginated.
 window.addEventListener('beforeprint',()=>{
  const report=box.open&&box.querySelector('.bulkReport')
  if(!report||!report.querySelector('.bulkEntry')||$('#bulkPrint'))return
  const paper=report.cloneNode(true)
  paper.id='bulkPrint'
  document.body.append(paper)
 })
 window.addEventListener('afterprint',()=>$('#bulkPrint')?.remove())
 function report(mode){
  const compare=mode==='compare',group=mode==='group'
  const title=compare?t('مقارنة المحدد','Compare selection'):group?t('حسب الموضوع','By topic'):t('موجز المحدد','Selection brief')
  const buckets=new Map()
  for(const c of items()){
   const key=group?c.row[3]:''
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(detail(c,compare))
  }
  const html=[...buckets].map(([key,entries])=>(key?`<h3>${label(key)}</h3>`:'')+entries.join('')).join('')
  openBox(`<div class="body bulkReport"><h2>${title}</h2>${control('printNow',t('طباعة / PDF','Print / PDF'))}<div class="${compare?'compareGrid':''}">${html}</div></div>`)
  box.querySelector('.close').focus({preventScroll:true})
 }
 async function action(key){
  if(key==='start'){
   if(active)return end()
   active=true;hideGlance();paint();return
  }
  if(key==='cancel'){const prior=items()[0];end();prior?.button.focus({preventScroll:true});return}
  if(key==='all'){
   if(chosen.size===cards.length)return end()
   cards.forEach(c=>chosen.add(c.row.key));paint();return
  }
  if(!chosen.size)return
  if(key==='more'){
   const extra=tray.querySelector('.bulkExtra')
   extra.hidden=!extra.hidden
   tray.querySelector('[data-bulk=more]').setAttribute('aria-expanded',!extra.hidden)
   return
  }
  if(key==='save'){
   const list=bookmarks(),seen=new Set(list.map(s=>policy.url(s.url)))
   for(const {row} of items())if(!seen.has(row.key))list.push({url:row.key,title:rawTitle(row.row)})
   try{localStorage.setItem('aibrief-saved',JSON.stringify(list))}
   catch{tray.querySelector('output').textContent=t('تعذر الحفظ','Save failed');return}
   syncSaved();end();render()
   const notice=document.createElement('div')
   notice.className='bulkNotice';notice.setAttribute('role','status')
   notice.textContent=t('تم الحفظ','Saved')
   document.body.append(notice);setTimeout(()=>notice.remove(),2400)
   return
  }
  if(key==='share'||key==='copy'){
   const text=items().map(c=>IhataCopy.describe(c.row.row,en).title+'\n'+c.row.key).join('\n\n')
   try{
    if(key==='share'&&navigator.share){await navigator.share({text});return}
    await navigator.clipboard.writeText(text)
    tray.querySelector('output').textContent=t('نُسخت الروابط','Links copied')
    setTimeout(paint,1800)
   }catch(err){
    if(err.name!=='AbortError'){
     openBox(`<div class="body bulkReport"><h2>${t('انسخ الروابط','Copy links')}</h2><textarea readonly>${esc(text)}</textarea></div>`)
     box.querySelector('textarea').select()
    }
   }
   return
  }
  if(key==='printNow'){window.print();return}
  report(key)
  if(key==='print')window.print()
 }
 function cardAt(el){
  const host=el.closest('main article,main #hero')
  if(!host||host.closest('[hidden]')||el.closest('.mark,.controls'))return
  return indexed.get(host)
 }
 document.addEventListener('click',e=>{
  const el=e.target
  if(swallow&&e.detail&&swallow.contains(el)){e.preventDefault();e.stopImmediatePropagation();swallow=null;return}
  const command=el.closest('[data-bulk]')
  if(command){e.preventDefault();e.stopImmediatePropagation();action(command.dataset.bulk);return}
  if(box.open)return
  const c=cardAt(el)
  if(c&&(active||e.shiftKey)){
   e.preventDefault();e.stopImmediatePropagation();toggle(c);return
  }
  if(active&&el.closest('[data-act^=cat],[data-act=next],[data-act=prev],[data-act^=go]'))end()
 },true)
 window.addEventListener('hashchange',end,true)
 document.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!box.open&&!rail.classList.contains('open'))action('cancel')
 })
 document.addEventListener('pointerdown',e=>{
  clearTimeout(hold);swallow=null
  if(active||!e.isPrimary||e.button!==0||box.open)return
  const c=cardAt(e.target)
  if(!c)return
  origin=[e.clientX,e.clientY]
  hold=setTimeout(()=>{
   if(!c.pick.isConnected)return
   swallow=c.pick.parentElement
   toggle(c)

  },500)
 })
 document.addEventListener('pointermove',e=>{
  if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>10)clearTimeout(hold)
 })
 for(const type of ['pointercancel','pointerup','scroll'])document.addEventListener(type,()=>clearTimeout(hold),true)
 document.addEventListener('contextmenu',e=>{if(cardAt(e.target)&&e.pointerType==='touch')e.preventDefault()})
 return {mount,get active(){return active}}
})()
