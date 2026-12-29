const motion=matchMedia('(prefers-reduced-motion: reduce)')
let playing=!motion.matches&&localStorage.briefPlayback!=='off'&&localStorage.getItem('brief-playback')!=='off',timer,offset=0
const actions={
  pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',drawer:'M3 6h18M3 12h18M3 18h18',
  agents:'M4 7h16v13H4zM12 7V3M8 12v2m8-2v2M2 11v5m20-5v5',
  chips:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
function masthead(){
 Object.assign(paths,actions)
 const tabs=[['home',label('home')],['trending',label('trending')],['releases',label('releases')],['research',t('أبحاث','Research')]]
 const today=fmt(new Date(),{weekday:'long',day:'numeric',month:'long'})
 return `<div class="mast">
 <div class="identity"><a class="brand" href="#home" aria-label="${t('إحاطة','AibriefAI')}"><img alt="" src="/assets/fq/identity.webp" width="1260" height="457"></a><time>${today}</time></div>
 <div class="center"><div class="seg">${tabs.map(([k,title])=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${title}</a>`).join('')}</div>${btn('search',t('بحث','Search'),'search','lens')}</div>
 <div class="tools">${btn('drawer',t('القائمة','Menu'),'menu','drawer')}<a href="#saved" title="${label('saved')}" aria-label="${label('saved')}">${icon('saved')}</a>${btn(dark?'sun':'moon',t('المظهر','Appearance'),'theme')}<button class="language" data-act="language" aria-label="${t('English','عربي')}" dir="ltr"><span>عربي</span><span>EN</span></button></div></div>
 <div class="wire"><div class="wireName"><i></i>${t('الإشارات','Signals')}</div><div class="wireItems"></div><button data-act="ticker"></button></div>`
}
function drawWire(){
 if(!stories.length)return
 const order=stories.map((_,i)=>i).sort((a,b)=>Number(/[ء-ي]/.test(stories[b][5][en])===!en)-Number(/[ء-ي]/.test(stories[a][5][en])===!en)||stories[b][1].localeCompare(stories[a][1]))
 $('.wireItems').innerHTML=[0,1,2].slice(0,stories.length).map(j=>{
 const i=order[(offset+j)%order.length], [s,d,,,,title]=stories[i]
 return `<button data-act="read${i}"><i></i><span><strong dir="auto">${stories[i].full||title[en]}</strong><small><bdi>${s}</bdi> · ${date(d)}</small></span></button>`
 }).join('')
}
function briefLine(i){return stories[i][6][en]||label(stories[i][3])}
function advanceBrief(){
 if(page!=='home'||filter!=='all'||scrollY>20||$('.front').matches(':focus-within')||getSelection()?.toString())return
 if(matchMedia('(hover:hover)').matches && document.querySelector('.front button:hover, .front a:hover'))return
 slide=(slide+1)%stories.length
 feed()
}
function startWire(){
 if(!$('[data-act=ticker]'))return
 clearTimeout(timer)
 const control=$('[data-act=ticker]')
 control.innerHTML=icon(playing?'pause':'play')
 control.title=playing?t('إيقاف العرض التلقائي','Pause autoplay'):t('تشغيل العرض التلقائي','Start autoplay')
 control.setAttribute('aria-label',control.title)
 scheduleBrief()
}
function readingDelay(text){
 const words=(text.match(/\S+/gu)||[]).length
 return Math.min(22000,Math.max(10000,2000+400*words))
}
function scheduleBrief(){
 clearTimeout(timer)
 if(!playing||stories.length<2||document.hidden)return
 const lead=Array.from(document.querySelectorAll('#hero h2,#hero .briefLine'),e=>e.textContent).join(' ')
 const lines=Array.from(document.querySelectorAll('.wireItems strong')).filter(e=>e.offsetWidth)
 const delay=Math.max(readingDelay(lead),...lines.map(e=>readingDelay(e.textContent)))
 timer=setTimeout(()=>{
  if(!playing)return
  if(!bulk.active&&!box.open&&!rail.classList.contains('open')&&!$('.wireItems').matches(':hover,:focus-within')){
   offset=(offset+1)%stories.length
   drawWire()
   advanceBrief()
  }
  scheduleBrief()
 },delay)
}
document.addEventListener('visibilitychange',scheduleBrief)

motion.addEventListener('change',()=>{if(motion.matches){playing=false;startWire()}})
function editorialGrid(){
 const labels=['all','research','chips','agents','security']
 return `<div class="front">
 <div class="desk"><h1>${t('موجز التقنية','Tech brief')}</h1>
 <div class="categories">${labels.map(k=>`<button data-act="cat${k}" aria-pressed="${filter===k}"><span>${label(k)}</span><b>${select(k,'',saved).length}</b></button>`).join('')}</div>
 <a href="/reader.html#act-now">${t('كل الموضوعات','All topics')}</a></div>
 <div class="spread"><div id="hero"></div><div id="headlines"></div></div>
 <div class="rowTitle"><h2></h2><a href="#news">${t('عرض الكل','View all')}</a></div>
 <div id="cards"></div></div>`
}
function magazineStory(i){
 const [source,d,,category,img,title,summary]=stories[i]
 return `<article><button class="feature" data-act="read${i}">
 <img src="/assets/briefing/${photo(img)}.webp" alt="" loading="lazy" width="360" height="234">
 <span><small>${label(category)}</small><strong dir="auto">${title[en]}</strong>
 ${summary[en]?`<span class="briefLine" dir="auto">${briefLine(i)}</span>`:''}
 ${identifier(i)}<small><bdi>${source}</bdi> · <time>${date(d)}</time> · ${statusFor(i)}</small></span></button></article>`
}
function collection(){
 const items=stories.map((_,i)=>i).filter(i=>view.matches(stories[i].row,'',page==='releases'?'AIReleases':'AITrending'))
 return `<div class="heading"><h1>${label(page)}</h1></div><div class="releases">${items.map(card).join('')||emptyState()}</div>`
}
