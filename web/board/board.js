'use strict';
const $=id=>document.getElementById(id);
let homeFeed=null;
let ar=new URLSearchParams(location.search).get('lang')!=='en',busy=false,first=true;
const t=(a,e)=>ar?a:e;
const cache=new Map(),opened=new Set(['world']);
const paths={world:'world',brief:'metrics',alerts:'breaking_status',models:'world'};
const icons={
 world:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2Q4 12 12 22Q20 12 12 2',
 brief:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
 alerts:'M3 12h4l3-8 4 16 3-8h4',
 models:'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',
 clock:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
 arrow:'M6 9l6 6 6-6',bars:'M5 20v-3M10 20v-7M15 20V9M20 20V4'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const esc=s=>String(s??'—').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=n=>Number.isFinite(n)&&n>=0;
const date=ts=>new Date(ts).toLocaleString(ar?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'});
function snapshot(name,d){
 const ts=Date.parse(d.generated_at||d.updated_at);
 if(!Number.isFinite(ts)||ts>Date.now()+600000)throw Error();
 if(name==='world'&&Array.isArray(d.stories)&&num(d.feeds_ok)&&d.feeds_total>0&&d.feeds_ok<=d.feeds_total){
  const groups=['ArabicOCR','ArabicLocal'].map(k=>d.stories.filter(s=>s.topic===k));
  return {ts,ok:d.feeds_ok,total:d.feeds_total,count:d.stories.length,groups:groups.map(g=>g.length),
   linked:groups.flat().filter(s=>/^https:\/\//.test(s.url)).length,failed:(d.feeds_failed||[]).filter(x=>/^HF:/.test(x)).length};
 }
 if(name==='metrics'&&Array.isArray(d.workers)&&d.workers.length)return {ts,workers:d.workers.map(w=>[w.name,w.status]),seconds:d.runtime_seconds,count:d.signals_collected_today,errors:d.failed_sources?.length};
 if(name==='breaking_status'&&d.last_run&&Array.isArray(d.feed)){
  const r=d.last_run;
  return {ts,seconds:r.runner_usage_projection?.measured_seconds,collected:r.collected,clusters:r.clustered,pending:d.pending_count,count:d.feed.length};
 }
 throw Error();
}
function describe(id,d){
 const names={world:t('مصادر الأخبار','News sources'),brief:t('إعداد الموجز','Briefing'),alerts:t('رصد التنبيهات','Alert monitoring'),models:t('نماذج العربية','Arabic models')};
 const task={title:names[id],labels:[],steps:[],reason:'',href:'../?lang='+(ar?'ar':'en')};
 if(!d)return task;
 if(id==='brief'){
  const titles={'Brief Planner':'تخطيط الموجز','Signal Scout':'جمع الإشارات','Public Signal Watcher':'متابعة المصادر العامة','Brief Composer':'صياغة الموجز','Intelligence Analyst':'تحليل الإشارات'};
  task.steps=d.workers.map(([name,status])=>[t(titles[name]||name,name),status==='complete'?t('اكتمل','Complete'):status,status==='complete']);
  task.labels=d.workers.map(x=>x[0]);
  task.done=task.steps.filter(s=>s[2]).length;task.total=task.steps.length;
  task.reason=t('خطوات الوكلاء المكتملة','Completed agent steps');
  task.alert=d.errors>0;
  task.detail=t('الإشارات المجمّعة','Signals collected')+' '+d.count+' · '+t('أخطاء المصادر','Source errors')+' '+(d.errors??'—');
 }else if(id==='world'){
  task.done=d.ok;task.total=d.total;task.reason=t('نسبة المصادر المستجيبة','Source response rate');
  task.labels=['RSS','Atom','Hugging Face'];
  task.steps=[[t('مصادر استجابت','Responding sources'),d.ok,true],[t('مصادر تعذّر جلبها','Failed sources'),d.total-d.ok,d.ok===d.total],[t('مواد محفوظة في الرصد','Items in snapshot'),d.count]];
 }else if(id==='models'){
  task.labels=['OCR','LLM','Hugging Face'];task.done=d.linked;task.total=d.groups[0]+d.groups[1];
  task.reason=t('تغطية روابط المصادر','Source link coverage');
  task.steps=[[t('قراءة المستندات العربية','Arabic OCR'),d.groups[0]],[t('نماذج اللغة المحلية','Local language models'),d.groups[1]],[t('استعلامات نماذج متعذرة','Failed model queries'),d.failed,!d.failed]];
  task.alert=d.failed>0;task.href+='&topic=ArabicOCR';
  task.extra='<a href="../?topic=ArabicLocal&lang='+(ar?'ar':'en')+'">'+t('نماذج اللغة','Language models')+'</a>';
 }else{
  task.labels=['X','Google News'];task.alert=d.pending>0;
  task.reason=t('لا توجد نسبة إنجاز مسجّلة','Completion not reported');
  task.steps=[[t('مواد جُمعت في الدورة','Collected this run'),d.collected],[t('مجموعات بعد الدمج','Clusters'),d.clusters],[t('بانتظار المعالجة','Pending'),d.pending,d.pending===0],[t('مواد في الخلاصة','Feed items'),d.count]];
 }
 return task;
}
function card(id){
 const d=cache.get(paths[id]),a=describe(id,d);
 const stale=d&&Date.now()-d.ts>({brief:18,world:1,models:1,alerts:2}[id])*3600000;
 const warn=!d||d.saved||stale||a.alert||(a.total&&a.done<a.total);
 const pct=a.total?Math.round(100*a.done/a.total):null;
 const runtime=num(d?.seconds)?d.seconds.toFixed(1)+t(' ث',' s'):'—';
 const el=document.createElement('details');el.className='task';el.id=id;el.open=opened.has(id);
 const status=!d?t('غير متاح','Unavailable'):d.saved?t('محفوظة','Saved'):stale?t('متأخرة','Stale'):t('آخر تحديث','Updated');
 const goal=pct===null?'—':pct+'%';
 el.innerHTML='<summary><span class="top"><span class="glyph">'+icon(id)+'</span><strong>'+a.title+'</strong>'+
 (pct===null?'':'<progress max="100" value="'+pct+'" aria-label="'+a.reason+'" title="'+a.reason+'"></progress>')+
 '<span class="percent" dir="ltr">'+goal+'</span><span class="arrow">'+icon('arrow')+'</span></span>'+
 '<span class="bottom"><span class="flag '+(warn?'warn':'')+'">'+icon('bars')+(warn?t('تحتاج مراجعة','Review'):t('اعتيادية','Normal'))+'</span>'+
 '<span class="clock">'+icon('clock')+runtime+'</span><span>'+status+'</span><span class="tags">'+a.labels.slice(0,3).map(s=>'<span class="badge" title="'+esc(s)+'">'+esc(s.split(' ').map(w=>w[0]).join('').slice(0,2))+'</span>').join('')+'</span></span></summary>'+
 '<div class="panel">'+(d?'<small>'+a.reason+(a.total?' · <bdi>'+a.done+' / '+a.total+'</bdi>':'')+'</small><ul>'+a.steps.map(([label,val,ok])=>'<li><span aria-hidden="true" class="dot '+(ok==null?'neutral':ok?'':'issue')+'">'+(ok==null?'•':ok?'✓':'!')+'</span>'+esc(label)+'<b>'+esc(val)+'</b></li>').join('')+'</ul>'+
 '<p>'+esc(a.detail||'')+'</p><div class="meta">'+a.labels.map(s=>'<span class="chip" dir="ltr">'+esc(s)+'</span>').join('')+'</div><small>'+status+' · '+date(d.ts)+'</small>':'<p>'+t('تعذّرت قراءة البيانات. أعد التحديث.','Data unavailable. Try refresh.')+'</p>')+
 '<div class="links"><a href="'+a.href+'">'+(id==='models'?t('قراءة المستندات','Document OCR'):t('عرض الإحاطة','Open briefing'))+'</a>'+(a.extra||'')+'<a href="../data/'+paths[id]+'.json">'+t('بيانات المصدر','Source data')+'</a></div></div>';
 el.addEventListener('toggle',()=>{if(el.isConnected)el.open?opened.add(id):opened.delete(id)});
 return el;
}
function render(){
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
 $('lang').textContent=t('English','العربية');$('heading').textContent=t('لوحة المهام','Task board');
 document.title=$('heading').textContent+' · AIbrief';
 $('sub').textContent=t('آخر نتائج الرصد بتوقيت الرياض','Latest monitoring results in Riyadh time');
 $('reload').disabled=busy;$('reload').textContent=busy?t('جارٍ التحديث','Refreshing'):t('تحديث','Refresh');
 const focus=document.activeElement?.closest('details')?.id;
 if(!first)$('cards').replaceChildren(...Object.keys(paths).map(card));
 if(focus)$(focus).querySelector('summary').focus({preventScroll:true});
 $('count').textContent=first?t('جارٍ جلب البيانات…','Loading…'):t('٤ مهام','4 tasks')+' · '+document.querySelectorAll('.warn').length+t(' للمراجعة',' to review');
 $('note').textContent=t('الأولوية للمصادر المتأخرة أو المتعذرة والمهام المعلّقة. النسبة تخص المقياس داخل كل بطاقة. الشرطة تعني أن القياس غير متاح.','Review flags indicate delayed sources, errors or pending work. Percentages use the metric inside each card. A dash indicates missing data.');
 const timeline=$('timeline');
 timeline.lang=ar?'ar':'en';timeline.dir=ar?'rtl':'ltr';
 timeline.querySelector('h2').textContent=t('المتابعة الزمنية','Timeline');
 timeline.querySelector(':scope > p').textContent=t('ملخصات عربية لمنشورات عامة ظهرت في تبويب «لك» على ⁦X⁩، مرتبة حسب وقت النشر.','Arabic summaries of public posts seen in the For You feed on X, newest first.');
 const digest=timeline.querySelector(':scope > a:last-child');
 digest.textContent=t('موجز','Digest');
 digest.href='../?feed=x100&lang='+(ar?'ar':'en');
 document.querySelector('nav a').href='../?lang='+(ar?'ar':'en');
 const feed=homeFeed,area=$('posts');
 area.replaceChildren();
 const posts=Array.isArray(feed?.items)?feed.items.filter(r=>window.AIbriefEvidence?.inScope(r)&&Number.isFinite(Date.parse(r.published)))
  .sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)):[];
 const seen=new Set();
 for(const row of posts){
  if(typeof row.author!=='string'||row.author.toLowerCase()==='1aibrief'||typeof row.url!=='string'||typeof row.text!=='string')continue;
  const id=row.url.split('/').pop();
  if(seen.has(id)||Date.parse(row.published)>Date.now())continue;
  if(!/^[\w]{1,15}$/.test(row.author)||!/^https:\/\/x\.com\/\w+\/status\/\d{15,20}$/i.test(row.url)||!row.url.startsWith('https://x.com/'+row.author+'/')||!/[ء-ي]/.test(row.text))continue;
  seen.add(id);
  const item=document.createElement('article'),body=document.createElement('p'),link=document.createElement('a');
  body.lang='ar';body.dir='rtl';body.textContent=row.text;
  link.href=row.url;link.textContent=t('بحسب ⁦@'+row.author+'⁩ · المنشور الأصلي','@'+row.author+' · Original post')+' · '+date(Date.parse(row.published));
  item.append(body,link);area.append(item);
 }
 if(!area.childElementCount){
  const empty=document.createElement('p');
  const states={
   identity:'حساب القراءة لا يطابق ⁦@1aibrief⁩.',
   rate_limited:'بلغ قارئ X حد الطلبات. ستُعاد المحاولة في دورة الرصد التالية.',
   reader_missing:'أداة قراءة X غير متاحة.',
   reader_timeout:'انتهت مهلة التحقق من حساب X.',
   reader_unavailable:'تعذّر التحقق من حساب القراءة في X.',
   reauth:'تعذّر تحديث تبويب «لك». يلزم تجديد جلسة القراءة.',
   unavailable:'تم التحقق من الحساب وتعذّر جلب منشورات تبويب «لك».',
   empty:'لم تتوفر ملخصات عربية لمنشورات عامة مطابقة في هذه الدورة.'
  };
  const english={
   identity:'The reader account does not match @1aibrief.',rate_limited:'X request limit reached. Waiting for the next collection.',
   reader_missing:'X reader unavailable.',reader_timeout:'Account check timed out.',reader_unavailable:'Could not verify the reader account.',
   reauth:'For You updates paused. The X reader needs to sign in again.',unavailable:'Account verified. The For You feed is unavailable.',
   empty:'No eligible Arabic summaries in this collection.'
  };
  empty.textContent=first?t('جارٍ تحميل المتابعة…','Loading timeline…'):(ar?states:english)[feed?.state]||t('المتابعة الزمنية غير متاحة حاليًا.','Timeline unavailable.');
  area.append(empty);
 }
 if(seen.size&&Number.isFinite(Date.parse(feed?.checked))){
  const stamp=document.createElement('small');
  stamp.textContent=(feed.saved?t('نسخة محفوظة','Saved copy'):t('آخر تحديث للمتابعة','Timeline updated'))+' · '+date(Date.parse(feed.checked));
  if(Date.now()-Date.parse(feed.checked)>18*3600000)stamp.textContent+=t(' · تأخر التحديث',' · Update overdue');
  area.prepend(stamp);
 }
 updateExpand();
}
function updateExpand(){$('expand').textContent=opened.size===4?t('طي الكل','Collapse all'):t('توسيع الكل','Expand all')}
async function refresh(){
 if(busy)return;busy=true;render();
 const homeRequest=fetch('../data/signals.json',{cache:'no-store',signal:AbortSignal.timeout(10000)})
  .then(async r=>{
   if(!r.ok)throw Error();
   const d=(await r.json()).home_timeline_ar;
   if(d?.source!=='for-you'||!Array.isArray(d.items))throw Error();
   homeFeed=d;
  }).catch(()=>{if(homeFeed)homeFeed={...homeFeed,saved:true}});
 await Promise.all([...new Set(Object.values(paths))].map(async name=>{
  const key='board-v1-'+name;
  try{
   const r=await fetch('../data/'+name+'.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!r.ok)throw Error();
   const data=snapshot(name,await r.json());cache.set(name,data);
   try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  }catch{
   try{const old=cache.get(name)||JSON.parse(localStorage.getItem(key));if(old&&num(old.ts))cache.set(name,{...old,saved:true})}catch{}
  }
 }));
 await homeRequest;
 const scroll=first&&location.hash==='#timeline';
 first=false;busy=false;render();
 if(scroll)$('timeline').scrollIntoView();
}
$('expand').onclick=()=>{const open=opened.size!==4;document.querySelectorAll('details').forEach(el=>{el.open=open;open?opened.add(el.id):opened.delete(el.id)});updateExpand()};
$('cards').addEventListener('toggle',()=>setTimeout(updateExpand,0),true);
$('lang').onclick=()=>{ar=!ar;render()};$('reload').onclick=refresh;
refresh();setInterval(()=>{if(!document.hidden)refresh()},300000);
