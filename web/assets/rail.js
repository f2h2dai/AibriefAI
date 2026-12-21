(()=>{
 const host=document.createElement('div');
 host.id='siteRail';
 const root=host.attachShadow({mode:'open'});
 document.body.prepend(host);
 const items=[
 ['/', 'الإحاطة','Briefing','M3 10l9-7 9 7v11h-6v-7H9v7H3Z'],
 ['/system/','حالة النظام','System','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 ['/board/','لوحة المهام','Tasks','M2 6l2 2 4-5M11 6h10M2 15l2 2 4-5M11 15h10M11 20h8'],
 ['/board/#timeline','المتابعة الزمنية','Timeline','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3'],
 ['/?topic=AINews','أخبار الذكاء','AI news','M5 3h15v17H5Q2 20 2 17V8h3M5 8v12M9 7h7M9 11h7M9 15h5'],
 ['/?topic=ArabicOCR','قراءة الوثائق','Arabic OCR','M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 9h10M7 13h10M7 17h6'],
 ['/?topic=ArabicLocal','النماذج المحلية','Local models','M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3'],
 ['/?topic=Signal','سيغنال','Signal','M4 17a9 9 0 1 1 4 3l-5 1zM8 12h.1M12 12h.1M16 12h.1'],
 ['/about/','عن إحاطة','About','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 11v6M12 7h.1']
 ];
 const groups=[
  ['الرصد','Monitor',[0,3,9,10]],
  ['التقنية','Technology',[4,5,6,7]],
  ['المنصة','Platform',[1,2,11,8]]
 ];
 items.push(['/?topic=EW','الحرب الإلكترونية','Electronic warfare'],
  ['/?topic=CryptoIncidents','حوادث التشفير','Encryption incidents'],
  ['/?feed=x100','موجز المئة','X100 digest']);
 const sheet=document.createElement('div');
 sheet.id='pageSheet';
 for(const child of [...document.body.children]){
  if(child!==host&&!['SCRIPT','STYLE','NOSCRIPT'].includes(child.tagName))sheet.append(child);
 }
 document.body.append(sheet);
 const style=document.createElement('style');
 style.textContent=`
 html{--bar:calc(56px + env(safe-area-inset-top,0px))}
 html:has(#siteRail){padding-block-start:var(--bar);scroll-padding-block-start:calc(var(--bar) + 10px)}
 html.sideOpen{overflow:hidden}
 #pageSheet .searchbox{margin-inline-start:auto}
 @media(max-width:500px){
  #pageSheet .topbar{padding:10px;gap:6px}
  #pageSheet .hero-copy{padding:12px;margin:12px;max-width:calc(100% - 24px)}
  #pageSheet .hero h1{font-size:clamp(26px,8vw,35px)}
  #pageSheet main:has(#layout){padding-inline:6px}
  #pageSheet #desk{padding:7px}
  #pageSheet #planner{padding:10px}
  #pageSheet #planner h2{display:none}
  #pageSheet #watch div{flex-wrap:wrap;gap:3px}
  #pageSheet #watch strong{font-size:17px}
  #pageSheet .task summary{padding:12px}
  #pageSheet .task progress{width:42px}
  #pageSheet .task .top strong{font-size:14px}
  #pageSheet .task .bottom{gap:6px}
  #pageSheet #layout footer{flex-wrap:wrap}
  #pageSheet main>nav{flex-wrap:wrap;gap:6px}
  #pageSheet #desk section div{min-width:0}
  #pageSheet #layout{grid-template-columns:minmax(0,1fr)}
 }
 html.dropOpen{overflow:hidden;overflow-anchor:none}
 #pageSheet{transition:transform .44s cubic-bezier(.22,.8,.22,1)}
 html.dropOpen #pageSheet{transform:translateY(var(--dropHeight))}
 @media(prefers-reduced-motion:reduce){#pageSheet{transition:none}}`;
 document.head.append(style);
 const html=document.documentElement;
 let expanded=false;
 root.innerHTML=`<style>
 :host{font:14px/1.4 system-ui;color:#172544;--ease:.44s cubic-bezier(.22,.8,.22,1)}
 *{box-sizing:border-box}
 a,button{color:inherit;text-decoration:none;font:inherit;cursor:pointer;border:0;background:none}
 button:focus-visible,a:focus-visible{outline:3px solid #3bc6c0;outline-offset:2px}

 svg{width:19px;height:19px;flex:none;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
 #sideToggle,.cap button,.badge{display:grid;place-items:center;border-radius:10px;width:40px;height:40px;flex:none}
 #sideToggle,.badge{color:#152618;background:linear-gradient(140deg,#d4ffac,#8ad65d);box-shadow:inset 0 1px 2px #fff8}
 #sidebar,.peek{
  color:#fff;--lime:#b5f986;background:linear-gradient(145deg,#342f2bbf,#141718d6),#13121054;
  -webkit-backdrop-filter:blur(24px) saturate(145%);backdrop-filter:blur(24px) saturate(145%);
  border:1px solid #ffffff4a;box-shadow:inset 0 1px 2px #fff5,0 14px 46px #08091045;border-radius:24px
 }
 #sidebar{position:fixed;inset:0;inset-inline-end:auto;margin:auto 12px;padding:10px;width:min(318px,100vw - 24px);max-width:none;height:min(736px,100dvh - 32px);max-height:none;overflow:visible;transition:width var(--ease)}
 #sidebar[open]{display:flex;flex-direction:column;animation:appear .28s ease-out}
 #sidebar::backdrop{background:#10110e38}
 @keyframes appear{from{opacity:0;transform:scale(.96)}}
 .cap,.find,.row,summary,.options button{display:flex;align-items:center;gap:12px}
 .cap{padding:2px 0 10px;gap:8px}
 .cap b{flex:1;font-size:19px}
 .cap button,.find{background:#ffffff0b;border:1px solid #ffffff30;box-shadow:inset 0 1px 2px #fff2}
 .find{padding:0 12px;border-radius:13px;min-height:44px;margin:4px 0 10px;color:#e6e4e0}
 input{min-width:0;width:100%;background:none;font:inherit;border:none;color:white;outline:none}
 input::placeholder{color:#ffffffbd}
 .find:focus-within,summary:focus-visible{outline:2px solid var(--lime)}
 .links{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#ffffff40 transparent;flex:1}
 .row,summary,.options button{padding:9px 12px;width:100%;border-radius:12px;min-height:46px;cursor:pointer;text-align:start;white-space:nowrap}
 summary::-webkit-details-marker{display:none}
 summary:after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1px 1px 0;transform:rotate(45deg);margin-inline-start:auto}
 details[open] summary:after{transform:rotate(225deg)}
 .row,summary,.options button,.cap button{transition:background-color .2s,box-shadow .2s}
 :is(.row,summary,.options button,.cap button):is(:hover,:focus-visible),.row[aria-current],button[aria-pressed=true]{background-color:#ffffff20;box-shadow:inset 0 0 0 1px #ffffff52,inset 0 1px 5px #ffffff40}
 :is(.row,summary):hover{background-image:radial-gradient(130px circle at var(--x,50%) 50%,#ffce8c42,transparent)}
 .row:is(:hover,[aria-current]) svg,summary:hover svg,button[aria-pressed=true]{color:var(--lime)}
 .options{border-inline-start:1px solid #ffffff30;margin-inline-start:21px;padding-inline-start:8px;animation:appear .25s}
 .options button{white-space:normal;justify-content:space-between;min-height:42px}
 .options svg{width:14px}
 :dir(rtl) .options svg{transform:rotate(180deg)}
 .foot{border-top:1px solid #ffffff24;padding-top:5px}
 .peek{position:absolute;inset-inline-start:calc(100% + 10px);bottom:10%;width:258px;padding:20px;display:none;animation:appear .25s}
 .peek strong{display:block;color:var(--lime);margin-block:10px;font-size:32px}

 @media(min-width:640px){#sidebar:not(.mini):has(.stats:is(:hover,:focus-visible),.peek:hover) .peek{display:block}}
 #sidebar.mini{width:68px}
 .mini :is(.cap b,.find input,.row span,summary span,summary:after,.options,.cap .dismiss){display:none}
 .mini :is(.row,summary,.find){justify-content:center;padding:0}
 .mini .fold{position:absolute;inset-inline-end:-18px;background:#eee;color:#222;width:32px;height:36px}
 .mini .find{cursor:text}
 .mini .links{scrollbar-width:none}
 #sidebar:not(.mini) .links{animation:appear .32s}
 @media(prefers-reduced-motion:reduce){#sidebar,#sidebar *{animation:none!important;transition:none!important}}
 .bar{position:fixed;z-index:80;inset:0 0 auto;height:var(--bar);padding:env(safe-area-inset-top,0px) clamp(14px,3vw,42px) 0;display:flex;align-items:center;justify-content:space-between;background:#111820;color:white}
 .where,#toggle{display:flex;gap:12px;align-items:center;height:100%;font-weight:500}
 .where svg{width:22px}
 #toggle{padding:0;gap:9px}
 #toggle svg,#close svg{box-sizing:content-box;padding:9px;border-radius:50%;background:#fa9b55;color:#17212a;width:18px;height:18px}
 .bar[inert]{visibility:hidden}
 #drop{position:fixed;z-index:101;inset:0 0 auto;background:#111820;color:#f3f8ff;max-height:78dvh;overflow:auto;overscroll-behavior:contain;clip-path:inset(0 0 100%);transition:clip-path var(--ease);padding:22px max(5vw,22px) 34px}
 #drop.open{clip-path:inset(0)}
 #drop:not(.open){pointer-events:none}
 header,nav{max-width:1140px;margin:auto}
 header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff24;padding-bottom:18px}
 strong{font-size:23px;letter-spacing:-1px}em{color:#50ded1}
 #close{display:flex;align-items:center;gap:12px;padding:2px}

 nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5vw;padding-top:24px}
 h2{color:#81dcd3;margin:0 0 10px;font-size:14px;font-weight:500}
 nav a{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:clamp(16px,1.55vw,22px);min-height:46px;line-height:1.4;padding:6px 0}
 nav a:after{content:"↗";font-size:15px;color:#7e91a7}
 nav:dir(rtl) a:after{content:"↖"}
 nav a:hover,nav a[aria-current]{color:#78e1d4}
 #outside{position:fixed;inset:0;z-index:100;background:#0c1f3412}
 [hidden]{display:none}
 @media(max-width:680px){#drop{padding:12px 20px 22px}header{padding-bottom:10px}nav{display:block;padding-top:0}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:18px}h2{grid-column:1/-1;margin:15px 0 2px}nav a{font-size:14px;min-height:42px}nav a:after{font-size:12px}}
 @media(prefers-reduced-motion:reduce){#drop,aside{transition:none}}
 </style>
 <div class="bar"><div class="where"><button id="sideToggle" aria-controls="sidebar" aria-expanded="false"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16"/></svg></button><span></span></div><button id="toggle" aria-expanded="false" aria-controls="drop"><span></span><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div><dialog id="sidebar"></dialog>
 <div id="outside" hidden></div>
 <div id="drop" role="dialog" aria-modal="true" inert><header><strong dir="ltr">AIbrief<em>/</em></strong><button id="close"><span></span><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button></header><nav></nav></div>`;
 const get=s=>root.querySelector(s);
 const panel=get('#drop'),toggle=get('#toggle'),close=get('#close'),rail=get('#sidebar'),side=get('#sideToggle');
 function paint(){
  const ar=html.lang==='ar'||document.body.dir==='rtl',t=(a,e)=>ar?a:e;
  host.dir=ar?'rtl':'ltr';
  const params=new URLSearchParams(location.search);
  const here=params.has('topic')?'/?topic='+params.get('topic'):params.get('feed')==='x100'?'/?feed=x100':location.pathname.replace(/(?:brief|index|landing-template)\.html$/,'')+(location.hash==='#timeline'?location.hash:'');
  const entry=items.find(item=>item[0]===here)||items[0];
  get('.where span').textContent=t(entry[1],entry[2]);
  side.title=t('الشريط الجانبي','Sidebar');
  side.setAttribute('aria-label',side.title);
  get('#toggle span').textContent=t('القائمة','Menu');
  toggle.title=t('القائمة','Menu');toggle.setAttribute('aria-label',toggle.title);
  panel.setAttribute('aria-label',toggle.title);
  get('#close span').textContent=t('إغلاق','Close');
  function link(i,sidebar=false){
   const [url,a,e,d]=items[i],target=new URL(url,location.origin);
   target.searchParams.set('lang',ar?'ar':'en');
   return '<a '+(sidebar?'class="row" ':'')+'aria-label="'+t(a,e)+'" title="'+t(a,e)+'" href="'+target.href+'" '+(here===url?'aria-current="page"':'')+'>'+(sidebar?row(t(a,e),d||items[4][3]):t(a,e))+'</a>';
  }
  rail.setAttribute('aria-label',side.title);
  const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
  const row=(label,path)=>icon(path)+'<span>'+label+'</span>';
  const shortcut=i=>link(i,true);
  const filters=window.AIbriefFilters;
  const home='/?lang='+(ar?'ar':'en');
  function category(id,title,d){
   const content=row(title,d);
   return filters?'<details name="category" id="'+id+'Menu"><summary title="'+title+'" aria-label="'+title+'">'+content+'</summary><div class="options" id="'+id.slice(0,-1)+'Options"></div></details>':
    '<a class="row" href="'+home+'&panel='+id+'" title="'+title+'" aria-label="'+title+'">'+content+'</a>';
  }
  const search=t('بحث في القائمة','Search menu'),fold=t('طي أو توسيع','Collapse or expand'),exit=t('إغلاق','Close');
  const x=t('منشورات X','X posts'),research=t('الأبحاث','Research');
  rail.innerHTML='<div class="cap"><span class="badge">'+icon('M3 18l9-14 9 14M7 14h10M12 18h.1')+'</span><b dir="ltr">AIbrief</b>'+
   '<button class="fold" title="'+fold+'" aria-label="'+fold+'">'+side.innerHTML+'</button><button class="dismiss" aria-label="'+exit+'">'+get('#close svg').outerHTML+'</button></div>'+
   '<label class="find">'+icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')+'<input type="search" aria-label="'+search+'" placeholder="'+search+'"></label>'+
   '<div class="links">'+[0,3,11].map(shortcut).join('')+
   '<a class="row" data-x-filter href="'+home+'&source=x" aria-label="'+x+'" title="'+x+'">'+row(x,'M4 17a9 9 0 1 1 4 3l-5 1zM8 12h.1M12 12h.1M16 12h.1')+'</a>'+
   category('topics',t('المواضيع','Topics'),'M3 5h18M3 12h18M3 19h18')+
   category('regions',t('المناطق','Regions'),'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20')+
   '<a class="row stats" title="'+research+'" aria-label="'+research+'" href="'+home+'#research">'+row(research,'M3 20h18M6 16V9M12 16V3M18 16v-5')+'</a>'+
   shortcut(2)+shortcut(1)+'<p hidden>'+t('لا توجد نتائج','No results')+'</p></div><div class="foot">'+shortcut(8)+'</div>';
  if(filters){
   get('#topicOptions').innerHTML=filters.options;
   get('#regionOptions').innerHTML=filters.places;
   const articles=[...document.querySelectorAll('#researchList .compact-story h3')];
   if(articles.length){
    const peek=document.createElement('div');
    peek.className='peek';
    peek.textContent=t('أبحاث معروضة','Research on display');
    const count=document.createElement('strong');
    count.textContent=articles.length;
    peek.append(count,articles[0].textContent.slice(0,105));
    rail.append(peek);
   }
  }
  get('nav').innerHTML=groups.map(([a,e,ids])=>'<section><h2>'+t(a,e)+'</h2>'+ids.map(i=>link(i)).join('')+'</section>').join('');
 }
 function openSide(){
  paint();
  rail.classList.remove('mini');
  rail.showModal();
  html.classList.add('sideOpen');
  side.setAttribute('aria-expanded','true');
 }
 function hideSide(){
  rail.close();
  html.classList.remove('sideOpen');
  side.setAttribute('aria-expanded','false');
 }
 side.onclick=openSide;
 rail.oncancel=e=>{e.preventDefault();hideSide()};
 rail.onpointermove=e=>e.target.closest('.row,summary')?.style.setProperty('--x',e.clientX-rail.getBoundingClientRect().left+'px');
 rail.oninput=e=>{
  const q=e.target.value.trim().toLowerCase();
  const match=el=>el.textContent.toLowerCase().includes(q);
  for(const el of rail.querySelectorAll('.row'))el.hidden=!match(el);
  for(const d of rail.querySelectorAll('details')){
   const all=match(d.querySelector('summary'));
   d.removeAttribute('name');
   for(const b of d.querySelectorAll('button'))b.hidden=!all&&!match(b);
   d.hidden=!all&&!d.querySelector('button:not([hidden])');
   d.open=!!q&&!d.hidden;
   if(!q)d.name='category';
  }
  get('.links p').hidden=!!rail.querySelector('.row:not([hidden]),details:not([hidden])');
 };
 rail.onclick=e=>{
  const el=e.target;
  if(el===rail){
   const r=rail.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideSide();
   return;
  }
  if(el.closest('.dismiss'))return hideSide();
  if(el.closest('.fold')){
   const input=get('.find input');
   if(input.value){input.value='';rail.oninput({target:input})}
   const mini=rail.classList.toggle('mini');
   if(mini)rail.querySelectorAll('details').forEach(d=>d.open=false);
   return;
  }
  if(el.closest('summary,.find'))rail.classList.remove('mini');
  if(el.closest('.find'))get('.find input').focus();
  const b=el.closest('[data-region],[data-topic],[data-x-filter]');
  if(b&&window.AIbriefFilters){
   e.preventDefault();hideSide();
   const {region,topic}=b.dataset;
   window.AIbriefFilters.apply(region?'region':topic?'topic':'source',region||topic||'x');
  }else if(el.closest('a'))hideSide();
 };
 function measure(){if(expanded)html.style.setProperty('--dropHeight',Math.max(0,panel.offsetHeight-get('.bar').offsetHeight)+'px')}
 function show(open,restore=true){
  if(expanded===open)return;
  expanded=open;
  if(open){panel.scrollTop=0;measure()}
  html.classList.toggle('dropOpen',open);
  toggle.setAttribute('aria-expanded',String(open));
  sheet.inert=rail.inert=get('.bar').inert=open;
  panel.inert=!open;panel.classList.toggle('open',open);get('#outside').hidden=!open;
  if(open)close.focus({preventScroll:true});
  else if(restore)toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>show(true);close.onclick=get('#outside').onclick=()=>show(false);
 panel.onclick=e=>{if(e.target.closest('a'))show(false,false)};
 document.addEventListener('keydown',e=>{
  if(!expanded)return;
  if(e.key==='Escape'){e.preventDefault();show(false)}
  if(e.key==='Tab'){
   const last=[...panel.querySelectorAll('a')].pop();
   if(e.shiftKey&&root.activeElement===close){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&root.activeElement===last){e.preventDefault();close.focus()}
  }
 });
 new ResizeObserver(measure).observe(panel);
 const observer=new MutationObserver(paint);
 for(const el of [html,document.body])observer.observe(el,{attributes:true,attributeFilter:['lang','dir']});
 window.addEventListener('hashchange',paint);
 window.addEventListener('pagehide',()=>{hideSide();show(false,false)});
 paint();
 const category=new URLSearchParams(location.search).get('panel');
 if(window.AIbriefFilters&&['topics','regions'].includes(category)){
  openSide();
  get('#'+category+'Menu').open=true;
 }
})();
