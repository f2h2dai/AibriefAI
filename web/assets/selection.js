/* Selection diagnostics use public snapshots only. No raw collector payloads in storage. */
(function(){
 const labels={
  ArabicOCR:['قراءة المستندات العربية','Arabic OCR'],ArabicLocal:['النماذج العربية المحلية','Local Arabic models'],
  Signal:['سيغنال','Signal'],Messaging:['تطبيقات المراسلة','Messaging'],Banking:['الخدمات المصرفية','Banking'],
  Quantum:['التشفير الكمي','Quantum security'],Critical:['البنية التحتية','Infrastructure'],E2EE:['خصوصية المراسلات','Messaging privacy'],
  AIReleases:['إصدارات الذكاء الاصطناعي','AI releases'],AIIssues:['مخاطر الذكاء الاصطناعي','AI risks'],AINews:['أخبار الذكاء الاصطناعي','AI news'],
  EW:['الحرب الإلكترونية','Electronic warfare'],CryptoIncidents:['حوادث التشفير','Encryption incidents'],AIVoices:['آراء الباحثين','Research commentary']
 }
 const valid=n=>Number.isSafeInteger(n)&&n>=0
 const fields=['kept','duplicate','topic_cap','publisher_cap']
 const total=row=>fields.reduce((n,k)=>n+row[k],0)
 function checked(value,count){
  if(!value?.topics||!valid(value.limits?.vendor)||!valid(value.limits?.model_author))return null
  const rows=Object.values(value.topics)
  if(!rows.length||!rows.every(r=>r&&valid(r.limit)&&r.limit>0&&r.kept<=r.limit&&fields.every(k=>valid(r[k]))))return null
  if(![value.incoming,value.carried,value.ineligible].every(valid))return null
  if(rows.reduce((n,r)=>n+total(r),value.ineligible)!==value.incoming+value.carried)return null
  return rows.reduce((n,r)=>n+r.kept,0)===count?value:null
 }
 function publicList(rows){
  return Array.isArray(rows)?rows.filter(s=>s&&typeof s.title==='string'&&window.AIbriefEvidence?.inScope(s)).map(s=>{
   const url=window.AIbriefEvidence.url(s.source_url||s.url)
   return {topic:s.topic,title:s.title.slice(0,250),url:url.startsWith('https://')?url:'',score:Number.isFinite(s.score)?s.score:null}
  }):[]
 }
 function extract(p,key,count){
  if(key==='stories')return {selection:checked(p.selection,count),items:publicList(p.stories)}
  if(key==='x100'&&Array.isArray(p.signals)){
   const held=p.signals.filter(s=>s?.status==='held')
   return {held:held.length,items:publicList(held),briefSize:p.signals.length}
  }
  if(key==='feed'){
   const r=p.last_run||{}
   return {pending:p.pending_count,items:publicList(p.pending_feed),collected:r.collected,clustered:r.clustered,
    passed:r.stage1_survivors,sent:r.alerted_now,x:r.x_intel_published}
  }
  if(key==='reach')return {channels:p.channels,items:publicList(p.stories)}
  return {}
 }
 function node(tag,copy,cls){
  const el=document.createElement(tag)
  if(copy!=null)el.textContent=copy
  if(cls)el.className=cls
  return el
 }
 const num=n=>valid(n)?String(n):'—'
 let pane='topics'
 function draw(root,data,ar,busy){
  const t=(a,b)=>ar?a:b
  const world=data.get('stories'),brief=data.get('x100'),alerts=data.get('feed'),reach=data.get('reach')
  const audit=checked(world?.selection,world?.count)
  const rows=Object.entries(audit?.topics||{})
  const sum=k=>rows.reduce((n,[,r])=>n+r[k],0)
  const opened=new Set([...root.querySelectorAll('details[open]')].map(d=>d.dataset.topic))
  const title=node('h2',t('مسار الأخبار وحدود الرصد','News selection and limits'))
  const tabs=node('div',null,'switches')
  const body=node('div',null,'results')
  body.id='selection-results'
  const hint=txt=>body.append(node('small',txt))
  const stat=(label,value)=>{
   const item=node('div',null,'pair')
   const number=node('strong',value)
   number.dir='ltr'
   item.append(node('span',label),number)
   body.append(item)
  }
  const list=(parent,items,score=false)=>{
   for(const item of items||[]){
    const line=node('div',null,'pair')
    const safe=window.AIbriefEvidence?.url(item.url)
    const link=node(safe?.startsWith('https://')?'a':'span',item.title)
    link.dir='auto'
    if(link.tagName==='A'){link.href=safe;link.target='_blank';link.rel='noopener noreferrer'}
    line.append(link)
    if(score&&valid(item.score))line.append(node('strong',item.score))
    parent.append(line)
   }
  }
  const stamp=d=>{
   if(!d)return hint(busy?t('جارٍ التحميل…','Loading…'):t('البيانات غير متاحة','Data unavailable'))
   const date=new Date(d.ts).toLocaleString(ar?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'})
   const hours=d===world?1:d===brief?18:2
   hint(date+(d.saved?t(' · نسخة محفوظة',' · Saved'):'')+(Date.now()-d.ts>hours*3600000?t(' · تحديث متأخر',' · Delayed'):''))
  }
  const options=[
   ['topics',t('تجاوز الحد','Over limit'),audit?sum('topic_cap')+sum('publisher_cap'):null],
   ['held',t('محجوزة','Held'),brief?.held],
   ['pending',t('بانتظار المراجعة','Pending'),alerts?.pending],
   ['reach',t('مصادر أبلغت','Reporting sources'),reach?.channels?Object.keys(reach.channels).length:null]
  ]
  for(const [key,name,n] of options){
   const button=node('button')
   button.type='button'
   button.dataset.pane=key
   button.setAttribute('aria-pressed',String(key===pane))
   button.setAttribute('aria-controls',body.id)
   button.append(node('strong',num(n)),node('span',name))
   button.onclick=()=>{pane=key;draw(root,data,ar,busy);root.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
   tabs.append(button)
  }
  root.replaceChildren(title,tabs,body)
  if(pane==='topics'){
   stamp(world)
   if(!audit){if(world)hint(t('تفاصيل الاختيار غير متاحة لهذه الدورة.','Selection details unavailable for this run.'));return}
   stat(t('الأخبار المرشّحة في الدورة','Current candidates'),audit.incoming)
   stat(t('من النسخة السابقة','Previous candidates'),audit.carried)
   stat(t('اختيرت للتغذية','Selected for feed'),sum('kept'))
   stat(t('مكررة','Duplicates'),sum('duplicate'))
   stat(t('تجاوز حدّ الفئة','Topic limit'),sum('topic_cap'))
   stat(t('تجاوز حدّ التطبيق أو الناشر','Vendor or publisher limit'),sum('publisher_cap'))
   stat(t('منتهية أو غير مؤهلة','Expired or ineligible'),audit.ineligible)
   hint(t('العدّ يبدأ بعد تصنيف المواد العامة. يعرض كل صف المختار من الحد. افتح الفئة لمعرفة أسباب الاستبعاد.','Counts start after public items are classified. Each row shows selected / limit. Expand for exclusions.'))
   rows.sort((a,b)=>b[1].topic_cap+b[1].publisher_cap-a[1].topic_cap-a[1].publisher_cap||b[1].kept-a[1].kept)
   for(const [key,row] of rows){
    const d=node('details'),head=node('summary'),ratio=node('strong',row.kept+' / '+row.limit)
    ratio.dir='ltr'
    d.dataset.topic=key
    d.open=opened.has(key)
    const name=node('span',labels[key]?.[ar?0:1]||key)
    const meter=node('progress')
    meter.max=row.limit;meter.value=row.kept;meter.setAttribute('aria-label',name.textContent)
    const excluded=row.topic_cap+row.publisher_cap
    if(excluded)name.append(node('small',t('تجاوز الحد · ','Over limit · ')+excluded))
    head.append(name,meter,ratio)
    d.append(head,node('small',[
     t('مرشّحة','Candidates')+' '+total(row),t('مكررة','Duplicates')+' '+row.duplicate,
     t('حدّ الفئة','Topic cap')+' '+row.topic_cap,t('حدّ التطبيق أو الناشر','Source cap')+' '+row.publisher_cap
    ].join(' · ')))
    const selected=world.items?.filter(s=>s.topic===key)||[]
    if(selected.length){
     d.append(node('small',t('المواد المختارة من المصادر العامة','Selected public items')))
     list(d,selected)
    }
    body.append(d)
   }
   hint(t('حدّ كل من واتساب وتيليجرام ومايكروسوفت وبنك بارودا وكل منصة لسيغنال عبر الفئات '+audit.limits.vendor+'، وحدّ كل ناشر لنماذج Hugging Face داخل الفئة '+audit.limits.model_author+'. مدة الاحتفاظ ٧ أيام للأخبار و٣٠ يومًا للنماذج.',
    'Cross-topic cap for WhatsApp, Telegram, Microsoft, Bank of Baroda and each Signal platform '+audit.limits.vendor+'. Hugging Face cap per publisher per topic '+audit.limits.model_author+'. Retention is 7 days for news and 30 days for models.'))
  }else if(pane==='reach'){
   stamp(reach)
   if(!reach?.channels)return
   for(const [key,label] of [['github','GitHub'],['web',t('المقالات','Web')],['twitter','X'],['reddit','Reddit'],['youtube','YouTube']]){
    const r=reach.channels[key],read=key==='github'||key==='web'
    stat(label,num(r?.accepted)+' / '+(read?10:4))
    hint((read?t('طلبات القراءة','Read requests'):t('نتائج البحث','Search results'))+' · '+num(read?r?.requested:r?.found))
   }
   hint(t('المقبول من حدّ كل دورة. تُحفظ حتى ٤٠ مادة اجتماعية لمدة ٤٨ ساعة.','Accepted per run / limit. Up to 40 social items retained for 48 hours.'))
   if(reach.items?.length){
    hint(t('مواد الرصد المحفوظة','Retained stories'))
    list(body,reach.items)
   }
  }else{
   const held=pane==='held',feed=held?brief:alerts
   stamp(feed)
   if(!feed)return
   if(held){
    stat(t('مواد الموجز من الحد','Brief size / limit'),num(feed.briefSize)+' / 12')
    hint(t('لمنشورات X أولوية في ٥ مقاعد وللأخبار المبكرة في مقعدين ضمن الموجز.','Up to 5 priority slots for X posts and 2 for early reports within the brief.'))
    hint(t('تُحجز المادة إذا كانت درجتها أقل من ٤٠. الحجز منفصل عن التحقق من صحة الخبر.','Brief items scoring below 40 are held. This is separate from evidence verification.'))
   }else{
    stat(t('رُصدت في آخر دورة','Collected last run'),num(feed.collected))
    stat(t('بعد التجميع','After grouping'),num(feed.clustered))
    stat(t('اجتازت المرشّح','Passed filter'),num(feed.passed))
    stat(t('تنبيهات نُشرت من حدّ الدفعة','Alerts published / batch limit'),num(feed.sent)+' / 80')
    stat(t('منها منشورات X','Of which X posts'),num(feed.x))
    hint(t('رصد X في الدورة الواحدة حتى ١٠٠ حساب و٢٤ استعلامًا و٨٠ منشورًا.','X scan limits per run are 100 accounts, 24 queries and 80 posts.'))
    hint(t('قائمة الانتظار تشمل الدورات السابقة. تُعرض حتى ٦ عناوين عامة.','Pending includes earlier runs. Up to 6 public titles are shown.'))
   }
   const size=held?feed.held:feed.pending
   if(size===0)hint(held?t('لا توجد مواد محجوزة.','No held items.'):t('لا توجد تنبيهات معلّقة.','No pending alerts.'))
   if(size>0&&!feed.items?.length)hint(t('العناوين غير متاحة للعامة.','Titles are not public.'))
   list(body,feed.items,held)

  }
 }
 window.IhataSelection={extract,draw}
})()
