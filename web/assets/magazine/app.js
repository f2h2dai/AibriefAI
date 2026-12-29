const $=q=>document.querySelector(q),root=document.documentElement,box=$('dialog'),rail=$('aside')
const paths={
about:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v6m0-10v.4',
topics:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
home:'M3 10 12 3l9 7v9q0 2-2 2h-5v-7h-4v7H5q-2 0-2-2Z',
news:'M5 19V3h16v16q0 2-2 2H5q-2 0-2-2V8 M9 8h8M9 12h8M9 16h4',
timeline:'M2 12h5l3-9 4 18 3-9h5',
research:'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 6v15',
security:'M12 2q5 3 9 3 1 12-9 17Q2 17 3 5q4 0 9-3zM9 12l2 2 4-5',
system:'M2 6q0-2 2-2h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z M9 22h6m-3-4v4M6 11h3l2-4 3 8 2-4h2',
saved:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5Z',
menu:'M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2ZM15 4v16M18 8h1m-1 4h1',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',arrow:'M21 12H3m7-7-7 7 7 7',close:'M6 6l12 12M6 18 18 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
let en=+((params.get('lang')||localStorage.lang)==='en'),dark=localStorage.getItem('brief-theme')!=='light',saved=[],page,slide=0,filter='all'
const t=(a,b)=>en?b:a, names=()=>({infra:t('البنية التحتية','Infrastructure'),network:t('الاتصالات','Networks'),home:t('الرئيسية','Home'),news:t('الإحاطة','Briefings'),timeline:t('المتابعة الزمنية','Timeline'),research:t('الأبحاث والنماذج','Research & models'),security:t('الأمن السيبراني','Security'),saved:t('المحفوظات','Saved'),system:t('حالة النظام','System status'),about:t('عن المنصة','About'),topics:t('الموضوعات','Topics'),chips:t('الرقائق','Chips'),agents:t('الوكلاء','Agents'),all:t('الكل','All'),trending:t('المتداول','Trending'),releases:t('إصدارات','Releases')})
const label=k=>names()[k],btn=(key,name,act,cls='')=>`<button class="${cls}" aria-label="${name}" title="${name}" data-act="${act}">${icon(key)}</button>`,fmt=(d,opt)=>new Intl.DateTimeFormat(t('ar-SA-u-ca-gregory-nu-latn','en-GB'),{timeZone:'Asia/Riyadh',...opt}).format(d),date=d=>!d?t("دون تاريخ","Undated"):fmt(new Date(d),{day:'numeric',month:'long',year:'numeric'}),mark=i=>btn('saved',saved.includes(i)?t('إلغاء الحفظ','Unsave'):t('حفظ','Save'),'save'+i,'mark '+(saved.includes(i)?'on':''))
function navCount(key){
 if(key==='saved')return bookmarks().length
 if(['news','research','security'].includes(key))return select(key,'',saved).length
 return ''
}
const covers=Object.freeze({research:'silicon-valley',security:'langley',chips:'wafer',agents:'robotics'})
const editorialPhotos=new Set(['silicon','m4','story0','story1','story2','story3',...Object.values(covers)])
const photo=key=>editorialPhotos.has(key)?key:'story0'
function sectionCover(topic,tag){
 return `<div class="sectionPhoto"><img alt="" src="/assets/briefing/${photo(covers[topic])}.webp"><${tag}>${label(topic)}</${tag}><small>${t("صورة توضيحية مولّدة","AI-generated illustration")}</small></div>`
}
function emptyState(){
 return `<section role="status">${t('لا توجد مواد متاحة هنا.','No items available here.')} <button data-act="retry">${t('إعادة التحميل','Retry')}</button> <a href="/reader.html">${t('كل الموضوعات','All topics')}</a></section>`
}
function route(k){
 return ({system:'/system/',timeline:'/board/#timeline',about:'/about/',topics:'/reader.html#act-now'})[k]||'#'+k
}
function statusFor(i){
 const status=stories[i].row.evidence_status
 return status==='verified'?t('مؤكد','Verified'):status==='corroborated'?t('مدعوم بمصادر مستقلة','Corroborated'):t('غير مؤكد','Unverified')
}
function render(){
 if(!stories.length)return
page=location.hash.slice(1);if(!Object.hasOwn(names(),page))page='home'
 if(route(page)[0]!=='#'){location.replace(route(page));return}
root.lang=t('ar','en');root.dir=t('rtl','ltr');root.classList.toggle('dark',dark)
document.title=label(page)+' | '+t('إحاطة','AibriefAI')
$('header').innerHTML=masthead()
drawWire()
rail.innerHTML=btn('menu',t('القائمة','Menu'),'menu')+'<nav>'+['home','news','topics','timeline','research','security','saved','about','system'].map(k=>`<a href="${route(k)}" aria-label="${label(k)}" title="${label(k)}" ${k===page?'aria-current="page"':''}>${icon(k)}<span>${label(k)}</span><span class="navCount" data-count="${k}">${navCount(k)}</span></a>`).join('')+'</nav>'
expand(false)
$('main').innerHTML=page==='home'?editorialGrid():['releases','trending'].includes(page)?collection():`<div class="heading"><h1>${page==='home'?t('مختارات التقنية','Tech highlights'):label(page)}</h1><div class="filters"></div></div><div id="cards"></div>`
if(Object.hasOwn(covers,page)) $(".heading").outerHTML=sectionCover(page,'h1')
feed();startWire()
if(stale)$('main').insertAdjacentHTML('afterbegin',`<div class="stale" role="status">${t('بعض المصادر متأخرة أو غير متاحة','Some feeds are delayed or unavailable')} <button data-act="retry">${t('إعادة التحميل','Retry')}</button></div>`)

}
function hero(){
if(!$('#hero'))return
const [source,d,url,c,img,title,sub]=stories[slide]
$('#hero').innerHTML=`<img class="cover" alt="" src="/assets/briefing/${photo(img)}.webp"><div class="copy"><div class="eyebrow"><bdi>${source}</bdi> <b>·</b> ${date(d)} · ${statusFor(slide)}</div><h2 dir="auto">${title[en]}</h2><p dir="auto" class="briefLine">${briefLine(slide)}</p><div class="actions"><button data-act="read${slide}">${t('اقرأ الخبر','Read story')}</button>${mark(slide)}</div></div><div class="controls" dir="ltr">${btn('left',t('السابق','Previous'),'prev')}${stories.map((_,i)=>i).slice(Math.max(0,Math.min(slide-2,stories.length-5)),Math.max(5,slide+3)).map(i=>`<button aria-label="${i+1}" data-act="go${i}" class="dot ${slide===i?'active':''}"></button>`).join('')}${btn('right',t('التالي','Next'),'next')}</div>`
}
function identifier(i){return stories[i].identifier?`<bdi class="assetId" dir="ltr">${stories[i].identifier}</bdi>`:''}
function card(i){const [s,d,u,c,img,title]=stories[i];return `<article><button class="story" data-act="read${i}"><img loading="lazy" alt="" src="/assets/briefing/${photo(img)}.webp"><small><bdi>${s}</bdi> · <time>${date(d)}</time></small><strong dir="auto">${title[en]}</strong><span class="deck" dir="auto">${briefLine(i)}</span>${identifier(i)}</button>${mark(i)}</article>`}
function feed(){drawFeed();bulk.mount()}
function drawFeed(){
const counter=$('[data-count="saved"]')
if(counter)counter.textContent=saved.length
if(!$('#cards'))return
hero()
document.querySelectorAll('.categories button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='cat'+filter))
let filters=['home','news'].includes(page)
if($('.filters'))$('.filters').innerHTML=filters?['all','research','security','agents','chips'].map(k=>`<button data-act="cat${k}" aria-pressed="${filter===k}">${label(k)}</button>`).join(''):''
let list=select(filters?filter:page,'',saved)
if(page==='home'){
 const all=filter==='all'
 $('.spread').hidden=!all
 $('.front .sectionPhoto')?.remove()
 $('.rowTitle').hidden=!all
 if(all) $('.rowTitle h2').textContent=t('اقرأ أيضًا','More to read')
 else $('.spread').insertAdjacentHTML('afterend',sectionCover(filter,'h2'))
 if(all){
  list=list.filter(i=>i!==slide).slice(0,5)
  $('#headlines').innerHTML=list.splice(0,2).map(i=>magazineStory(i)).join('')
 }
 $('#cards').innerHTML=list.map(i=>magazineStory(i)).join('')||(all?'':emptyState())
 return
}
const other=page==='saved'?bookmarks().filter(v=>!stories.some(r=>r.key===policy.url(v.url))).map(v=>`<article><a href="${esc(policy.url(v.url))}" target="_blank" rel="noopener noreferrer">${esc(v.title)}</a></article>`).join(''):''
$('#cards').innerHTML=(list.map(card).join('')+other)||emptyState()
}
function openBox(content){box.innerHTML=btn('close',t('إغلاق','Close'),'close','close')+content;if(!box.open)box.showModal();box.scrollTop=0}
let readingSize=Number(localStorage.readingSize)||19
function scaleText(step){
 readingSize=Math.min(29,Math.max(17,readingSize+step))
 localStorage.readingSize=readingSize
 box.style.setProperty('--reading',readingSize+'px')
 for(const [act,limit] of [['larger',29],['smaller',17]]) box.querySelector('[data-act='+act+']').disabled=readingSize===limit
}
function citations(i){
 const urls=new Set([stories[i].key])
 const entries=[]
 for(const ref of stories[i].row.evidence||[]){
  const url=policy.url(ref.original_url)
  if(!url||urls.has(url))continue
  urls.add(url)
  entries.push(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(ref.publisher|| (new URL(url).hostname==='x.com'&&/^https:\/\/x\.com\/\w+\/status\//i.test(ref.original_url)?'@'+new URL(ref.original_url).pathname.split('/')[1]:new URL(url).hostname))}</a>`)
 }
 return entries.length?`<details><summary>${t('روابط الأدلة','Evidence links')} (${entries.length})</summary>${entries.join(' · ')}</details>`:''
}
function read(i){let [s,d,u,c,img,title,sub,body]=stories[i];openBox(`<img class="detail" src="/assets/briefing/${photo(img)}.webp" alt=""><div class="body reader"><div class="typebar"><small>${label(c)} · ${date(d)}</small><button data-act="smaller" aria-label="${t('تصغير الخط','Smaller text')}" dir="ltr">A−</button><button data-act="larger" aria-label="${t('تكبير الخط','Larger text')}" dir="ltr">A+</button></div><h2 dir="auto">${stories[i].full}</h2>${identifier(i)}<p dir="auto">${sub[en]?body[en]:''}</p><small>${statusFor(i)}</small>${citations(i)}<small class="credit">${t("صورة توضيحية مولّدة","AI-generated illustration")}</small><div class="actions"><a href="${u}" target="_blank" rel="noopener noreferrer">${t('المصدر','Source')} · ${s}</a>${mark(i)}</div><button class="continue" data-act="nextStory${(i+1)%stories.length}"><small>${t('الخبر التالي','Next story')}</small><strong>${stories[(i+1)%stories.length][5][en]}</strong></button></div>`)
 scaleText(0)
 box.querySelector('.close').focus({preventScroll:true})
}
function search(){
openBox(`<div class="body"><h2>${t('البحث في إحاطة','Search AibriefAI')}</h2><input type="search" placeholder="${t('موضوع، نموذج أو مصدر','Topic, model or source')}" aria-label="${t('بحث','Search')}"><div id="matches"></div></div>`)
const input=$('input');input.oninput=()=>$('#matches').innerHTML=select('all',input.value,saved).map(i=>`<button data-act="read${i}"><img loading="lazy" width="75" height="42" alt="" src="/assets/briefing/${photo(stories[i][4])}.webp">${stories[i][5][en]}</button>`).join('')||t('لا توجد نتائج','No results');input.oninput();input.focus()
}
function expand(state){rail.classList.toggle('open',state);document.querySelectorAll('[data-act=menu]').forEach(b=>b.setAttribute('aria-expanded',state))}
document.addEventListener('click',e=>{
let target=e.target.closest('[data-act]'),a=target?.dataset.act||'',i=Number(a.match(/\d+/)?.[0])
if(a==='menu'){expand(!rail.classList.contains('open'));if(rail.classList.contains('open'))rail.querySelector('button').focus();return}
expand(false)
if(a==='close'||e.target===box&&e.clientX<box.getBoundingClientRect().left)return box.close()
if(a==='ticker'){playing=!playing;localStorage['brief-playback']=playing?'on':'off';startWire()}
if(a==='language'){en=1-en;byLanguage();syncSaved();slide=0;localStorage.lang=en?'en':'ar';const target=new URL(location.href);target.searchParams.set('lang',localStorage.lang);history.replaceState(null,'',target);render()}
if(a==='theme'){dark=!dark;localStorage['brief-theme']=dark?'dark':'light';render()}
if(a==='search'&&stories.length)search()
if(a.startsWith('read')||a.startsWith('nextStory'))read(i)
if(a==='larger'||a==='smaller')scaleText(a==='larger'?2:-2)
if(a==='retry'){signature='';refresh()}
if(a.startsWith('save')){toggleMark(i);if(page==='releases'||page==='trending')render();else feed();if(box.open)read(i)}
if(a.startsWith('cat')){filter=a.slice(3);feed();$('[aria-pressed=true][data-act]')?.focus({preventScroll:true})}
if(a==='prev'||a==='next'||a.startsWith('go')){slide=a.startsWith('go')?i:(slide+(a==='next'?1:stories.length-1))%stories.length;feed();scheduleBrief();$('#hero [data-act="'+a+'"]')?.focus({preventScroll:true})}
})
box.addEventListener('click',e=>{if(e.target===box){let b=box.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX>b.right||e.clientX<b.left)box.close()}})
window.onhashchange=()=>{clearTimeout(timer);box.close();filter='all';render();scrollTo(0,0)}
document.onkeydown=e=>{if(e.key==='Escape'&&box.open){e.preventDefault();box.close();return}if(e.key==='Escape'&&rail.classList.contains('open')){expand(false);$('.drawer').focus()};if(stories.length&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}}
let start
document.addEventListener('touchstart',e=>start=e.target.closest('#hero')?e.touches[0].clientX:null,{passive:true})
document.addEventListener('touchend',e=>{let delta=e.changedTouches[0].clientX-start;if(start!==null&&Math.abs(delta)>60)$(delta<0?'[data-act=next]':'[data-act=prev]')?.click()})
if(['topic','source','feed','panel','q','region'].some(k=>params.has(k))||location.hash==='#act-now'){
 location.replace('/reader.html'+location.search+location.hash)
}else{
 refresh()
 setInterval(()=>{if(!document.hidden)refresh()},300000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
}

// A pointer preview never replaces the keyboard-accessible reader.
const glance=document.createElement('div')
glance.className='glance'
glance.hidden=true
document.body.append(glance)
let hovering
function hideGlance(){clearTimeout(hovering);glance.hidden=true}
document.addEventListener('pointerover',event=>{
 if(bulk.active||event.pointerType!=='mouse'||box.open||!matchMedia('(hover:hover)').matches)return
 const button=event.target.closest('main button[data-act^=read],.wireItems button')
 if(!button||button.contains(event.relatedTarget))return
 hideGlance()
 hovering=setTimeout(()=>{
  if(!button.isConnected||!button.matches(':hover')||box.open)return
  const i=Number(button.dataset.act.slice(4)),r=stories[i]
  if(!r)return
  glance.innerHTML=`<strong dir="auto">${r.full}</strong>${r[6][en]?`<p dir="auto">${r[7][en]}</p>`:''}<small>${r[0]} · ${statusFor(i)}</small>`
  glance.hidden=false
  const rect=button.getBoundingClientRect()
  glance.style.left=Math.max(12,Math.min(rect.left,innerWidth-glance.offsetWidth-12))+'px'
  glance.style.top=Math.max(8,Math.min(innerHeight-glance.offsetHeight-8,rect.bottom+glance.offsetHeight+16<innerHeight?rect.bottom+8:rect.top-glance.offsetHeight-8))+'px'
 },450)
})
document.addEventListener('pointerout',e=>{
 const b=e.target.closest('button')
 if(b&&!b.contains(e.relatedTarget))hideGlance()
})
for(const ev of ['pointerdown','scroll','keydown','resize','hashchange'])window.addEventListener(ev,hideGlance,true)
