(()=>{
 const host=document.createElement('div');
 host.id='siteRail';
 const root=host.attachShadow({mode:'open'});
 document.body.prepend(host);
 const items=[
 ['/', 'الإحاطة','Briefing','M3 10l9-7 9 7v11h-6v-7H9v7H3Z'],
 ['/system/','حالة النظام','System','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 ['/board/','لوحة المهام','Tasks','M2 6l2 2 4-5M11 6h10M2 15l2 2 4-5M11 15h10M11 20h8'],
 ['/board/#timeline','خلاصة إكس','X timeline','M4 4h4l12 16h-4zM20 4l-7 8M4 20l6-7'],
 ['/?topic=AINews','أخبار الذكاء','AI news','M5 3h15v17H5Q2 20 2 17V8h3M5 8v12M9 7h7M9 11h7M9 15h5'],
 ['/?topic=ArabicOCR','قراءة الوثائق','Arabic OCR','M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 9h10M7 13h10M7 17h6'],
 ['/?topic=ArabicLocal','النماذج المحلية','Local models','M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3'],
 ['/?topic=Signal','سيغنال','Signal','M4 17a9 9 0 1 1 4 3l-5 1zM8 12h.1M12 12h.1M16 12h.1'],
 ['/about/','عن إحاطة','About','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 11v6M12 7h.1']
 ];
 const media=matchMedia('(max-width:900px)');
 let expanded=false;
 const style=document.createElement('style');
 style.textContent='@media(min-width:901px){html:has(#siteRail){padding-inline-start:88px}}@media(max-width:900px){html:has(#siteRail){padding-bottom:62px;scroll-padding-bottom:66px}}';
 document.head.append(style);
 function paint(){
  const ar=document.documentElement.lang==='ar'||document.body.dir==='rtl',t=(a,b)=>ar?a:b;
  const selected=new URLSearchParams(location.search).get('topic');
  const here=selected?'/?topic='+selected:location.pathname.replace(/(?:brief|index|landing-template)\.html$/,'')+ (location.hash==='#timeline'?location.hash:'');
  root.innerHTML=`<style>
  :host{font:14px/1.4 system-ui;color:#172544}
  aside{position:fixed;z-index:60;inset-inline-start:12px;top:14px;bottom:14px;overflow-y:auto;box-sizing:border-box;width:66px;padding:8px;display:flex;flex-direction:column;gap:7px;background:#f7fbffed;border:1px solid #fff;border-radius:23px;backdrop-filter:blur(20px);box-shadow:0 8px 32px #1a405321,0 0 0 1px #829caa24}
  a,button{box-sizing:border-box;color:inherit;display:flex;gap:14px;align-items:center;padding:0 12px;text-decoration:none;flex:none;border:0;background:none;cursor:pointer;height:47px;border-radius:15px;font:inherit;white-space:nowrap}
  svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;flex:none}
  a:hover,button:hover{background:#e2ecf5}a[aria-current]{color:white;background:#121d37}a:last-child{margin-top:auto}
  aside.wide{width:206px}aside:not(.wide) span{display:none}
  @media(max-width:900px){aside:not(.wide){inset:auto auto max(10px,env(safe-area-inset-bottom)) 12px;bottom:max(10px,env(safe-area-inset-bottom));border-radius:18px;padding:4px;width:57px}aside:not(.wide) a{display:none}aside.wide{top:10px;bottom:10px}}
  </style><aside role="navigation" aria-label="${t('تصفح إحاطة','Site navigation')}" class="${expanded?'wide':''}"><button aria-expanded="${expanded}" aria-label="${t('القائمة','Menu')}"><svg viewBox="0 0 24 24"><path d="${expanded?'M5 5l14 14M5 19L19 5':'M3 6h18M3 12h18M3 18h18'}"/></svg><span>${t('إغلاق','Close')}</span></button>`+
  items.map(([url,a,e,path])=>{
   const target=new URL(url,location.origin);
   target.searchParams.set('lang',ar?'ar':'en');
   return '<a aria-label="'+t(a,e)+'" title="'+t(a,e)+'" href="'+target.href+'" '+(here===url?'aria-current="page"':'')+'><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg><span>'+t(a,e)+'</span></a>';
  }).join('')+'</aside>';
  root.querySelector('button').onclick=()=>{expanded=!expanded;paint();root.querySelector('button').focus()};
  root.querySelectorAll('a').forEach(a=>a.onclick=()=>{expanded=false;setTimeout(paint,100)});
 }
 paint();
 const observer=new MutationObserver(paint);
 for(const el of [document.documentElement,document.body])observer.observe(el,{attributes:true,attributeFilter:['lang','dir']});
 document.addEventListener('keydown',e=>{if(expanded&&e.key==='Escape'){expanded=false;paint();root.querySelector('button').focus()}});
 document.addEventListener('pointerdown',e=>{if(expanded&&e.target!==host){expanded=false;paint()}});
 window.addEventListener('hashchange',paint);
})();
