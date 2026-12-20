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
 @media(min-width:901px){html:has(#siteRail){padding-inline-start:88px}html:has(body[dir=rtl] #siteRail){padding-left:0;padding-right:88px}}
 @media(max-width:900px){html:has(#siteRail){padding-bottom:62px;scroll-padding-bottom:66px}}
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
 aside{position:fixed;z-index:60;inset-inline-start:12px;top:14px;bottom:14px;overflow-y:auto;width:66px;padding:8px;display:flex;flex-direction:column;gap:7px;background:#f7fbffed;border:1px solid #fff;border-radius:23px;backdrop-filter:blur(20px);box-shadow:0 8px 32px #1a405321,0 0 0 1px #829caa24}
 aside[inert]{visibility:hidden}aside a,aside button{display:grid;place-items:center;flex:none;height:47px;border-radius:15px}
 svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
 aside a:hover,aside button:hover{background:#e2ecf5}aside a[aria-current]{color:white;background:#121d37}aside a:last-child{margin-top:auto}
 @media(max-width:900px){aside{inset:auto auto max(10px,env(safe-area-inset-bottom)) 12px;border-radius:18px;padding:4px;width:57px}aside a{display:none}}
 #drop{position:fixed;z-index:101;inset:0 0 auto;background:#101b2c;color:#f3f8ff;max-height:78dvh;overflow:auto;overscroll-behavior:contain;clip-path:inset(0 0 100%);transition:clip-path var(--ease);padding:22px max(5vw,22px) 34px}
 #drop.open{clip-path:inset(0)}
 #drop:not(.open){pointer-events:none}
 header,nav{max-width:1140px;margin:auto}
 header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff24;padding-bottom:18px}
 strong{font-size:23px;letter-spacing:-1px}em{color:#50ded1}
 #close{display:flex;align-items:center;gap:12px;padding:2px}
 #close svg{box-sizing:content-box;padding:10px;border-radius:50%;background:#244056;color:#9ff3ec;width:18px;height:18px}
 nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5vw;padding-top:24px}
 h2{color:#81dcd3;margin:0 0 10px;font-size:14px;font-weight:500}
 nav a{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:clamp(16px,1.55vw,22px);min-height:46px;line-height:1.4;padding:6px 0}
 nav a:after{content:"↗";font-size:15px;color:#7e91a7}
 nav:dir(rtl) a:after{content:"↖"}
 nav a:hover,nav a[aria-current]{color:#78e1d4}
 #outside{position:fixed;inset:0;z-index:100;background:#0c1f3430}
 [hidden]{display:none}
 @media(max-width:680px){#drop{padding:12px 20px 22px}header{padding-bottom:10px}nav{display:block;padding-top:0}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:18px}h2{grid-column:1/-1;margin:15px 0 2px}nav a{font-size:14px;min-height:42px}nav a:after{font-size:12px}}
 @media(prefers-reduced-motion:reduce){#drop{transition:none}}
 </style>
 <aside><button id="toggle" aria-expanded="false" aria-controls="drop"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></aside>
 <div id="outside" hidden></div>
 <div id="drop" role="dialog" aria-modal="true" inert><header><strong dir="ltr">AIbrief<em>/</em></strong><button id="close"><span></span><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button></header><nav></nav></div>`;
 const get=s=>root.querySelector(s);
 const panel=get('#drop'),toggle=get('#toggle'),close=get('#close'),rail=get('aside');
 function paint(){
  const ar=html.lang==='ar'||document.body.dir==='rtl',t=(a,e)=>ar?a:e;
  host.dir=ar?'rtl':'ltr';
  const params=new URLSearchParams(location.search);
  const here=params.has('topic')?'/?topic='+params.get('topic'):params.get('feed')==='x100'?'/?feed=x100':location.pathname.replace(/(?:brief|index|landing-template)\.html$/,'')+(location.hash==='#timeline'?location.hash:'');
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
 function measure(){if(expanded)html.style.setProperty('--dropHeight',panel.offsetHeight+'px')}
 function show(open,restore=true){
  if(expanded===open)return;
  expanded=open;
  if(open){panel.scrollTop=0;measure()}
  html.classList.toggle('dropOpen',open);
  toggle.setAttribute('aria-expanded',String(open));
  sheet.inert=rail.inert=open;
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
