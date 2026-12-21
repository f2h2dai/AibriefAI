(()=>{
 const host=document.createElement('div');
 host.id='siteRail';
 const root=host.attachShadow({mode:'open'});
 document.body.prepend(host);
 const items=[
 ['/', 'الإحاطة','Briefing','M3 10l9-7 9 7v11h-6v-7H9v7H3Z'],
 ['/system/','حالة النظام','System','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 ['/board/','لوحة المهام','Tasks','M2 6l2 2 4-5M11 6h10M2 15l2 2 4-5M11 15h10M11 20h8'],
 ['/board/#timeline','المتابعة الزمنية','Timeline','M4 4h4l12 16h-4zM20 4l-7 8M4 20l6-7'],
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
 html{--bar:calc(56px + env(safe-area-inset-top,0px));--gutter:88px}
 html:has(#siteRail){padding-block-start:var(--bar);scroll-padding-block-start:calc(var(--bar) + 10px);padding-inline-start:var(--gutter)}
 html:has(body[dir=rtl] #siteRail){padding-left:0;padding-right:var(--gutter)}
 @media(max-width:900px){html{--gutter:56px}}
 @media(max-width:500px){
  #pageSheet .topbar{padding:10px;gap:6px}
  #pageSheet .navigation{flex-wrap:wrap;gap:0}
  #pageSheet .navigation>*,#pageSheet .navigation summary{padding-inline:2px}
  #pageSheet .hero-copy{padding:12px;margin:12px;max-width:calc(100% - 24px)}
  #pageSheet .hero h1{font-size:clamp(26px,8vw,35px)}
  #pageSheet .dropdown{position:fixed;inset:auto 8px auto 8px;top:calc(var(--bar) + 110px);max-height:55dvh;overflow:auto;width:auto;max-width:none;grid-template-columns:1fr 1fr}
  #pageSheet .dropdown.single{grid-template-columns:1fr}
  body[dir=rtl] #pageSheet .dropdown{right:calc(var(--gutter) + 6px)}
  body:not([dir=rtl]) #pageSheet .dropdown{left:calc(var(--gutter) + 6px)}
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
 aside{position:fixed;z-index:60;inset-inline-start:12px;top:calc(var(--bar) + 12px);bottom:12px;overflow-y:auto;width:66px;padding:8px;display:flex;flex-direction:column;gap:7px;background:#f7fbffed;border:1px solid #fff;border-radius:23px;backdrop-filter:blur(20px);box-shadow:0 8px 32px #1a405321,0 0 0 1px #829caa24}
 aside{transition:transform var(--ease);scrollbar-width:none}aside[inert]{transform:translateY(var(--dropHeight))}aside a,aside button{display:grid;place-items:center;flex:none;height:47px;border-radius:15px}
 svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
 aside a:hover,aside button:hover{background:#e2ecf5}aside a[aria-current]{color:white;background:#121d37}aside a:last-child{margin-top:auto}
 @media(max-width:900px){aside{inset-inline-start:4px;top:calc(var(--bar) + 6px);bottom:max(6px,env(safe-area-inset-bottom));border-radius:18px;padding:1px;width:48px;gap:5px}aside a{height:45px}aside svg{width:21px;height:21px}}
 .bar{position:fixed;z-index:80;inset:0 0 auto;height:var(--bar);padding:env(safe-area-inset-top,0px) clamp(14px,3vw,42px) 0;display:flex;align-items:center;justify-content:space-between;background:#111820;color:white}
 .where,#toggle{display:flex;gap:12px;align-items:center;height:100%;font-weight:500}
 .where svg{color:#63d8c9;width:20px}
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
 <div class="bar"><span class="where"></span><button id="toggle" aria-expanded="false" aria-controls="drop"><span></span><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div><aside></aside>
 <div id="outside" hidden></div>
 <div id="drop" role="dialog" aria-modal="true" inert><header><strong dir="ltr">AIbrief<em>/</em></strong><button id="close"><span></span><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button></header><nav></nav></div>`;
 const get=s=>root.querySelector(s);
 const panel=get('#drop'),toggle=get('#toggle'),close=get('#close'),rail=get('aside');
 function paint(){
  const ar=html.lang==='ar'||document.body.dir==='rtl',t=(a,e)=>ar?a:e;
  host.dir=ar?'rtl':'ltr';
  const params=new URLSearchParams(location.search);
  const here=params.has('topic')?'/?topic='+params.get('topic'):params.get('feed')==='x100'?'/?feed=x100':location.pathname.replace(/(?:brief|index|landing-template)\.html$/,'')+(location.hash==='#timeline'?location.hash:'');
  const entry=items.find(item=>item[0]===here)||items[0];
  get('.where').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(entry[3]||items[4][3])+'"/></svg>'+t(entry[1],entry[2]);
  get('#toggle span').textContent=t('القائمة','Menu');
  toggle.title=t('القائمة','Menu');toggle.setAttribute('aria-label',toggle.title);
  rail.setAttribute('aria-label',t('اختصارات','Shortcuts'));panel.setAttribute('aria-label',toggle.title);
  get('#close span').textContent=t('إغلاق','Close');
  function link(i,compact=false){
   const [url,a,e,path]=items[i],target=new URL(url,location.origin);
   target.searchParams.set('lang',ar?'ar':'en');
   return '<a aria-label="'+t(a,e)+'" title="'+t(a,e)+'" href="'+target.href+'" '+(here===url?'aria-current="page"':'')+'>'+(compact?'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>':t(a,e))+'</a>';
  }
  rail.querySelectorAll('a').forEach(a=>a.remove());
  rail.insertAdjacentHTML('beforeend',items.slice(0,9).map((_,i)=>link(i,true)).join(''));
  get('nav').innerHTML=groups.map(([a,e,ids])=>'<section><h2>'+t(a,e)+'</h2>'+ids.map(i=>link(i)).join('')+'</section>').join('');
 }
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
 window.addEventListener('pagehide',()=>show(false,false));
 paint();
})();
