(()=>{
 document.documentElement.dataset.theme ||= document.getElementById('layout')?'dark':'light';
 const host=document.createElement('div');
 host.id='siteRail';
 host.classList.toggle('reader',!!document.getElementById('home'));
 const root=host.attachShadow({mode:'open'});
 document.body.prepend(host);
 const items=[
 ['/', 'الإحاطة','Briefing','M3 10l9-7 9 7v11h-6v-7H9v7H3Z'],
 ['/system/','حالة النظام','System','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
 ['/board/','لوحة المهام','Tasks','M2 6l2 2 4-5M11 6h10M2 15l2 2 4-5M11 15h10M11 20h8'],
 ['/board/#timeline','المتابعة الزمنية','Timeline','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3'],
 ['/?feed=x100','موجز','Digest','M4 4h16v16H4zM8 8h8M8 12h8M8 16h4'],
 ['/about/','عن إحاطة','About','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 11v6M12 7h.1']
 ];
 const groups=[
  ['الإحاطات','Briefings',[0,4]],
  ['المتابعة','Monitoring',[3,2]],
  ['المنصة','Platform',[1,5]]
 ];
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
 html:has(#siteRail){--rail-space:88px}
 body:has(#siteRail){box-sizing:border-box;padding-inline-start:var(--rail-space);background-color:#e8eff7}
 @media(max-width:700px){html:has(#siteRail){--rail-space:66px}}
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
 @media(prefers-reduced-motion:reduce){#pageSheet{transition:none}}
/* Shared reading surface. Keep editorial, timeline and system content intact. */
html:has(#siteRail){--bar:calc(68px + env(safe-area-inset-top,0px));--rail-space:0px}
html body:has(#siteRail){padding-inline-start:0}
html.sideOpen{overflow:hidden}
html.sideOpen body:before{content:'';position:fixed;inset:0;background:#37444f url(/assets/fq/day.webp) center 48%/cover no-repeat;z-index:66}
html.sideOpen[data-theme=dark] body:before{background-image:url(/assets/fq/night.webp)}
html.sideOpen #pageSheet{visibility:hidden}
html:has(#siteRail) body{background-image:none}
#pageSheet:has(#home) .topbar{border-bottom:1px solid var(--line)}
#pageSheet #home #latest{margin-top:12px}
#pageSheet:has(#layout) :is(#planner,#timeline,.task,#metrics>div){background-color:#232a30;border-color:#465059;border-radius:17px}
#pageSheet:has(#layout) :is(#desk,#layout,#cards,#rows){background-color:#14191d}
#pageSheet #timeline #posts article{background-color:#2a3036;border:1px solid #ffffff30;padding:16px;border-radius:16px;margin-block:12px}
body:has(#siteRail):not(:has(#home,#layout)){background:#eef1f3;color:#192934}
#pageSheet:not(:has(#home,#layout)) main{background:#ffffffad;border:1px solid #fff;border-radius:22px;padding:clamp(16px,4vw,30px);margin-block:18px}
#pageSheet:not(:has(#home,#layout)) a{color:#264e60}
#pageSheet:has(#home) :is(.summary-strip,.inspector,.compact-story){border-color:var(--line)}
@media(max-width:700px){
 #pageSheet #latest .signal-row{width:calc(100vw - 126px)}
}
`;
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
 #sidebar.mini :is(.cap b,.find input,.row span,summary span,summary:after,.options,.cap .dismiss){display:none}
 .mini :is(.row,summary,.find){justify-content:center;padding:0}
 .mini .fold{position:absolute;inset-inline-end:-18px;background:#eee;color:#222;width:32px;height:36px}
 .mini .find{cursor:text}
 .mini .links{scrollbar-width:none}
 #sidebar:not(.mini) .links{animation:appear .32s}
 @media(prefers-reduced-motion:reduce){#sidebar,#sidebar *{animation:none!important;transition:none!important}}
 .bar{position:fixed;z-index:80;inset:0 0 auto;height:var(--bar);padding:env(safe-area-inset-top,0px) clamp(14px,3vw,42px) 0;display:flex;align-items:center;justify-content:space-between;color-scheme:dark;background:#202438;color:white}
 .where,#toggle{display:flex;gap:12px;align-items:center;height:100%;font-weight:500}
 .where svg{width:22px}
 #toggle{padding:0;gap:9px}
 #toggle svg,#close svg{box-sizing:content-box;padding:9px;border-radius:50%;background:#fa9b55;color:#17212a;width:18px;height:18px}
 .bar[inert]{visibility:hidden}
 #drop{position:fixed;z-index:101;inset:0 0 auto;color-scheme:dark;background:#202438;color:#f3f8ff;max-height:78dvh;overflow:auto;overscroll-behavior:contain;clip-path:inset(0 0 100%);transition:clip-path var(--ease);padding:22px max(5vw,22px) 34px}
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
 #drop .wordmark,.cap b{display:inline-flex;align-items:center;letter-spacing:0;gap:4px;color:#09293b;font-weight:800}
 #drop .wordmark em,.cap em{font-style:normal;color:#008889}
 #sidebar.mini .cap b{display:none}
 #xPulse{display:flex;align-items:center;gap:5px;min-height:38px;padding-inline:11px;background:#ffffff70;color:#005e64;border:1px solid #fff;border-radius:22px;font-weight:600;white-space:nowrap}
 .where{min-width:0}.where span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 @media(max-width:480px){.bar{gap:5px}.where{font-size:12px;flex:1}#xPulse{font-size:12px;padding-inline:6px}}
 [hidden]{display:none!important}
 @media(max-width:680px){#drop{padding:12px 20px 22px}header{padding-bottom:10px}nav{display:block;padding-top:0}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:18px}h2{grid-column:1/-1;margin:15px 0 2px}nav a{font-size:14px;min-height:42px}nav a:after{font-size:12px}}
 @media(prefers-reduced-motion:reduce){#drop,aside{transition:none}}
 /* V3 floating navigation */
 #sidebar,.peek{--lime:#224a93;color:#14233e;background:linear-gradient(145deg,#ffffffb8,#c6d9ee99 55%,#edf5fbc9);border:1px solid #ffffffbf;backdrop-filter:blur(15px) saturate(155%);-webkit-backdrop-filter:blur(15px) saturate(155%);box-shadow:inset 0 1px 1px #fff,inset 1px 0 1px #ffffff80,inset 0 -1px 1px #637d9b55,0 12px 36px #14233e24}
 #sidebar{z-index:70;display:flex;flex-direction:column;inset-block:calc(var(--bar) + 14px) 16px;inset-inline:16px auto;margin:0;width:min(300px,100vw - 16px);height:auto;padding:8px;border-radius:22px;transition:width .32s cubic-bezier(.2,.8,.2,1)}
 /* Shared frosted surface for the push-down menu and both rail widths. */
 #sidebar{
  color-scheme:light;color:#112746;
  background:linear-gradient(125deg,#ffffffa8,#c7e5e994 54%,#eff9ff9c);
  -webkit-backdrop-filter:blur(24px) saturate(145%) brightness(1.12);
  backdrop-filter:blur(24px) saturate(145%) brightness(1.12);
  border:1px solid #ffffffb8;
  box-shadow:inset 0 1px 1px #ffffffdb,inset 0 -1px 1px #567aa233,0 10px 30px #112a4c1a
 }
 .bar,#drop{
  color-scheme:inherit;color:var(--mast-text);background:var(--mast-glass);
  backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
  border-bottom:1px solid var(--mast-tint);
  box-shadow:inset 0 1px var(--mast-rim),0 4px 16px var(--mast-shadow)
 }
 #drop .wordmark,#drop nav svg,#drop h2,#xPulse,#toggle,#close,.bar .where span{color:var(--mast-text)}
 #xPulse{background:transparent;border-color:var(--mast-tint)}
 #drop header{border-color:var(--mast-tint)}
 #drop nav a[aria-current]:after{background:var(--mast-text)}
 #drop{border-radius:0 0 24px 24px}
 #outside{background:#203f641c}
 #drop h2{font-weight:650;padding-inline:10px}
 #drop nav a{justify-content:flex-start;border-radius:12px;padding-inline:10px;font-weight:500;min-height:46px}
 #drop nav a:after{content:none}
 #drop nav a:is(:hover,:focus-visible,[aria-current]),#close:hover,#toggle:hover{
  background:var(--mast-tint);color:var(--mast-text);box-shadow:none
 }
 #drop nav a[aria-current]{font-weight:700}
 #drop nav a[aria-current]:after{content:"";width:6px;height:6px;background:currentColor;border-radius:50%;margin-inline-start:auto}
 #close,#toggle{border-radius:24px;padding-inline:8px;min-height:42px}
 #drop :focus-visible,.bar :focus-visible,#sidebar :focus-visible{outline:2px solid #164888;outline-offset:-2px}
 @media(max-width:680px){
  #drop{padding-inline:12px}
  #drop nav section{column-gap:4px}
  #drop nav a{gap:6px;padding-inline:6px;font-size:14px}
  #drop nav svg{width:17px;height:17px}
 }
 @media(max-width:365px){#drop nav a[aria-current]:after{display:none}}
 #sidebar.mini{width:58px}
 #sidebar[inert]{visibility:hidden}
 #sidebar .links{overflow-x:hidden;scrollbar-color:#738caf7a transparent}
 #sidebar .row,#sidebar summary{min-height:44px;gap:14px;margin-bottom:4px}
 #sidebar .row svg,#sidebar summary svg{width:21px;height:21px}
 #sidebar .fold{position:static;background:#ffffff70;color:inherit;width:40px;height:40px}
 #sidebar.mini :is(.find,.cap .badge){display:none}
 #sidebar.mini .cap{justify-content:center}
 #sidebar.mini summary:after{display:none}
 #sidebar.mini .row,#sidebar.mini summary{width:100%}
 .mini .foot{margin-top:auto}
 #sidebar .find,.options,.foot{border-color:#bdccdf}
 #sidebar .find{color:inherit;background:#ffffff91}
 .find input{color:inherit}.find input::placeholder{color:#405373}
 :is(.row,summary,.options button,.cap button):is(:hover,:focus-visible),.row[aria-current],button[aria-pressed=true]{background:linear-gradient(110deg,#ffffffd9,#ffffff52);box-shadow:inset 0 0 0 1px #ffffffb8,inset 0 3px 10px #14233e0b}
 #sidebar .row[aria-current]{color:#244d9d;font-weight:700}
 .badge,#sideToggle{background:#d8f2f0;color:#006b6c}
 #toggle svg,#close svg{background:var(--mast-tint);color:var(--mast-text)}
 #drop :focus-visible,.bar :focus-visible{outline-color:var(--mast-text)}
 .peek{background-color:#edf4fbe6}
 @media(max-width:700px){#sidebar{inset-inline-start:8px;inset-block:calc(var(--bar) + 10px) max(10px,env(safe-area-inset-bottom));padding:4px}#sidebar.mini{width:50px}}
 @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
  #sidebar,.peek{background:#e8eff7}.bar,#drop{background:var(--mast-paper)}
 }
 @media(prefers-reduced-transparency:reduce),(prefers-contrast:more){
  .bar,#drop{background:var(--mast-paper);backdrop-filter:none;-webkit-backdrop-filter:none}
  #sidebar,.peek{background:#edf4fb;-webkit-backdrop-filter:none;backdrop-filter:none}
 }
 #drop .wordmark:after{content:'';width:clamp(52px,16vw,90px);aspect-ratio:1.45;background:url(/assets/fq/identity.webp) left center/224% auto no-repeat;mix-blend-mode:var(--mast-logo);filter:var(--mast-filter);margin-left:6px}
 @media(max-width:380px){#drop .wordmark{font-size:16px;gap:2px}}
 /* The icon strip stays attached to the reader. Only the preview floats. */
 #sidebar{overflow:visible;isolation:isolate;border-radius:18px;background:rgb(27 33 36 / 76%);color:#fff;border:1px solid #ffffff45;box-shadow:0 12px 32px #121b2529,inset 0 1px #ffffff30;backdrop-filter:blur(32px) saturate(.65);-webkit-backdrop-filter:blur(32px) saturate(.65);--lime:white}
 #sidebar:not(.mini){backdrop-filter:none;-webkit-backdrop-filter:none}
 #sidebar:not(.mini)::after{content:'';position:absolute;inset:0;z-index:-2;border-radius:inherit;backdrop-filter:blur(34px) saturate(.55);-webkit-backdrop-filter:blur(34px) saturate(.55)}
 #sidebar:not(.mini){display:grid;grid-template-columns:57px minmax(0,1fr);grid-template-rows:74px minmax(0,1fr);padding:0;gap:0;background:rgb(21 26 27 / 62%)}
 #sidebar:not(.mini)::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:inherit;background:url(/assets/fq/day.webp) center/cover;filter:blur(14px) saturate(.55) brightness(.62);clip-path:inset(0 round 18px);opacity:.54}
 #sidebar.mini :is(.glassPrefs,.prefs,.sideTitle,.tools,.latestRow,kbd,#storiesPane){display:none}
 #sidebar .fold,#sidebar.mini .fold{color:#11191c;background:#fafafa;border-radius:11px}
 #sidebar .cap{padding:0;justify-content:center}
 #sidebar.mini .cap{padding-bottom:12px}
 #sidebar:not(.mini) .cap,#sidebar .tools{background:#0002;border-inline-end:1px solid #ffffff24;border-start-start-radius:17px;height:100%}
 #sidebar.mini .tools{display:none}
 #sidebar .tools{grid-area:2/1;border-radius:0;border-end-start-radius:17px;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 0;overflow:auto}
 .tools button,#backToMenu{border-radius:10px;display:grid;place-items:center;min-height:42px;width:42px}
 .tools button:last-child{margin-top:auto}
 #sidebar .find{margin:0 12px;min-height:40px;align-self:center;gap:7px;padding:0 9px;background:#10161944;border:1px solid #ffffff20;border-radius:10px}
 .find input::placeholder{color:#fffd}
 kbd{font:12px system-ui;padding:2px 5px;border-radius:5px;background:#ffffff1f;direction:ltr}
 #sidebar:not(.mini) .links{grid-area:2/2;padding:0 11px 15px;min-height:0;border-top:1px solid #ffffff21}
 .sideTitle{padding:16px 9px;font-size:19px;font-weight:600;border-bottom:1px solid #ffffff21;letter-spacing:0}
 #sidebar small{font-size:12px;color:#ebedeb;display:block}
 .links>small,.prefs>small{padding:16px 10px 10px}
 #sidebar.mini small{display:none}
 #sidebar .row,#sidebar summary,#sidebar .options button,.prefs button,.storyItem,#showAll{border-radius:10px;font-size:14px;gap:10px;font-weight:500}
 #sidebar :is(.row,summary,.options button,.tools button,.prefs button,.storyItem,#showAll,#backToMenu):is(:hover,:focus-visible){background:#ffffff21;box-shadow:none;color:white}
 #sidebar :is(.row[aria-current],.latestRow[aria-expanded=true],.options button[aria-pressed=true]){background:#f8f9f8;color:#121819;box-shadow:0 3px 8px #0001}
 #sidebar :is(.row,summary,button) svg{color:inherit;width:19px;height:19px}
 #sidebar #previewButton[aria-expanded=true]:is(:hover,:focus-visible),#sidebar #previewButton[aria-expanded=true]{color:#181c1e;background:#fafafa}
 #sidebar :focus-visible{outline:2px solid #d5b985}
 .prefs{border-top:1px solid #fff3;margin-top:14px}
 .prefs button,#showAll,.storyItem{width:100%;display:flex;align-items:center;padding:10px;min-height:44px;text-align:start}
 .prefs button:after{content:'';box-sizing:border-box;margin-inline-start:auto;width:35px;height:21px;border-radius:14px;background:radial-gradient(circle at 10px 50%,white 8px,transparent 9px),#ffffff42}
 .prefs [aria-checked=true]:after{transform:scaleX(-1);background-color:#997637}
 #sidebar.clear:not(.mini){background:rgb(20 25 26 / 49%)}
 #sidebar.clear:not(.mini)::before{opacity:.35;filter:blur(7px) saturate(.5) brightness(.55)}
 #sidebar.focus:not(.mini){box-shadow:0 0 0 200vmax #06090ddd}
 #storiesPane{position:absolute;inset-inline-start:calc(100% + 12px);top:0;width:334px;padding:12px;max-height:100%;overflow:auto;overscroll-behavior:contain;background:rgb(28 34 36 / 76%);border:1px solid #ffffff45;border-radius:18px;box-shadow:0 14px 28px #0003,inset 0 1px #ffffff20;backdrop-filter:blur(32px);-webkit-backdrop-filter:blur(32px);animation:appear .2s}
 .paneHead{display:flex;gap:8px;align-items:center;border-bottom:1px solid #fff2;padding:0 8px 10px;margin-bottom:8px;font-size:18px}
 .paneHead span{color:#fffb;font-size:15px}
 #backToMenu,.arrow{margin-inline-start:auto}
 .storyItem img{width:46px;height:46px;object-fit:cover;border-radius:9px}
 .storyItem span{min-width:0;flex:1}
 .storyItem b{font-weight:550;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;text-align:match-parent}
 .storyItem small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px}
 #showAll{border-top:1px solid #fff3;margin-top:18px;border-radius:0;padding-top:16px}
 :host([dir=rtl]) .arrow{transform:rotate(180deg)}
 @media(max-width:700px){#storiesPane{inset:0;width:auto;background:#252e32;z-index:2;bottom:auto}#sidebar:has(#storiesPane:not([hidden])) #storiesPane{height:100%}}
 @media(prefers-reduced-transparency:reduce),(prefers-contrast:more){
  #sidebar,#sidebar:not(.mini),#sidebar.clear:not(.mini),#storiesPane{background:#242c30}
  #sidebar::before,#sidebar::after,#clearGlass{display:none}
 }
 /* Shared city glass header and full-height reading drawer. */
 :host{font-family:Arial,Ihata,system-ui,sans-serif}
 .bar{background:rgba(33,46,59,.84);color:white;backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);border-color:#ffffff29;box-shadow:none}
 .bar .where,#toggle span,#toggle svg,#xPulse span{display:none}
 .bar #toggle{position:absolute;left:50%;transform:translateX(-50%);color:white;direction:ltr;font-size:clamp(18px,5.4vw,23px);font-weight:700;gap:5px;white-space:nowrap}
 #toggle em{color:#e7d3b2;font-style:normal}
 .bar #topSearch,.bar #xPulse{position:absolute;inset-inline-end:12px;display:grid;place-items:center;width:42px;height:42px;border:0;padding:0;color:white}
 .bar #xPulse{inset-inline-end:54px}
 #storiesPane .storyItem img[src$="story2.webp"]{filter:grayscale(1) sepia(.14)}
 .bar #topSearch svg{width:23px;height:23px}
 .bar:has(+ #sidebar:not(.mini)) #xPulse{display:none}
 .bar :focus-visible{outline-color:white}
 #sidebar.mini{z-index:85;inset-block:calc(env(safe-area-inset-top,0px) + 11px) auto;inset-inline:12px auto;width:46px;height:46px;margin:0;padding:0;border:0;background:none;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:none}
 #sidebar.mini .links{display:none}
 #sidebar.mini .cap{padding:0}
 #sidebar.mini #sideToggle{background:none;color:white;box-shadow:none;height:46px;width:46px}
 #sidebar.mini #sideToggle svg{width:24px;height:24px}
 #sidebar:not(.mini){
  inset-block:calc(var(--bar) + 11px) max(12px,env(safe-area-inset-bottom));
  inset-inline:clamp(10px,2vw,22px) auto;width:min(360px,86.5vw);
  grid-template-columns:18% minmax(0,1fr);grid-template-rows:76px minmax(0,1fr);
  border-radius:24px;box-shadow:0 12px 32px #11171c33,inset 0 1px #fff2;
  background:rgb(31 37 43 / 80%);transition:none;
 }
 #sidebar.clear:not(.mini){background:rgb(34 39 44 / 58%)}
 #sidebar:not(.mini)::before{display:none}
 #sidebar:not(.mini)::after{backdrop-filter:blur(32px) saturate(.52);-webkit-backdrop-filter:blur(32px) saturate(.52)}
 #sidebar:not(.mini) .cap{border-start-start-radius:23px}
 #sidebar .tools{gap:14px;padding-top:6px;border-end-start-radius:23px}
 #sidebar .tools button.selected{background:#ffffff26}
 #sidebar:not(.mini) .links{border:0;padding-inline:13px}
 #sidebar .find{margin-inline:13px;font-size:15px}
 #sidebar kbd{display:none}
 .sideTitle{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 9px 19px;text-align:start;font-size:20px}
 #sidebar .links>small,#sidebar .prefs>small{font-size:12px;padding:19px 10px 12px;color:#f3f3f3}
 #sidebar :is(.row,summary,.prefs button){font-size:16px;padding-inline:12px;min-height:49px;gap:13px}
 #sidebar .row.current{color:#171717;background:#fafafa;font-weight:700}
 #sidebar .row.current svg{color:inherit}
 #sidebar .row.current:hover{background:#eee;color:#171717}
 #sidebar .prefs [aria-checked=true]:after{background-color:#bc965f}
 #sidebar.focus:not(.mini){box-shadow:0 0 0 200vmax #080a0dee}
 #sidebar .options{margin-inline-start:6px}
 #sidebar .options .row{font-size:14px;white-space:normal}
 #sidebar .prefs{margin-top:12px}
 #sidebar:not(.mini) .fold svg{width:23px;height:23px}
 @media(max-width:365px),(max-height:760px){
  #sidebar :is(.row,summary,.prefs button){min-height:42px;font-size:14px;gap:8px;padding-inline:8px}
  #sidebar .links>small,#sidebar .prefs>small{padding-block:10px 6px}
  .sideTitle{padding-bottom:9px}
  .bar #xPulse{inset-inline-end:40px;width:34px}
  .bar #topSearch{inset-inline-end:2px}
 }
 @media(max-width:740px){#sidebar #storiesPane{inset:0;width:auto;height:100%;background:#252e32;z-index:2}}
 @media(prefers-reduced-transparency:reduce),(prefers-contrast:more){
  #sidebar:not(.mini),#sidebar.clear:not(.mini),.bar{background:#242c30}
 }
 /* The reader has its own masthead and search. Keep other routes within reach. */
 :host(.reader) .bar{
  inset:auto auto calc(10px + env(safe-area-inset-bottom)) 50%;transform:translateX(-50%);
  padding:0;width:148px;height:48px;border-radius:24px;background:#21394c;
 }
 :host(.reader) .bar #topSearch{display:none}
 :host(.reader) .bar #toggle{font-size:0;gap:0;width:44px;height:44px;justify-content:center;padding:0}
 :host(.reader) #toggle :is(em,b){display:none}
 :host(.reader) #toggle svg{display:block;width:22px;height:22px;transform:rotate(180deg)}
 :host(.reader) .bar #xPulse{inset-inline-end:5px}
 :host(.reader) #sidebar.mini{inset:auto auto calc(11px + env(safe-area-inset-bottom)) 50%;transform:translateX(25px)}
 :host(.reader:dir(ltr)) #sidebar.mini{transform:translateX(-71px)}
 :host(.reader:dir(rtl)) #sidebar.mini{transform:translateX(25px)}
 :host(.reader) .bar:has(+ #sidebar:not(.mini)){visibility:hidden}
 </style>
 <div class="bar"><button id="topSearch"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6"/></svg></button><div class="where"><span></span></div><button id="xPulse" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 13h5l3-8 4 14 3-6h5"/></svg><span></span></button><button id="toggle" aria-expanded="false" aria-controls="drop">AIbrief <em>/</em> <b lang="ar" dir="rtl">إحاطة</b><span></span><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button></div><aside id="sidebar" class="mini"></aside>
 <div id="outside" hidden></div>
 <div id="drop" role="dialog" aria-modal="true" inert><header><strong dir="ltr" class="wordmark">AIbrief<em>/</em><span lang="ar" dir="rtl">إحاطة</span></strong><button id="close"><span></span><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button></header><nav></nav></div>`;
 const get=s=>root.querySelector(s);
 const panel=get('#drop'),toggle=get('#toggle'),close=get('#close'),rail=get('#sidebar');
 const side=document.createElement('button');
 side.id='sideToggle';side.className='fold';side.type='button';
 rail.classList.add('clear');
 side.setAttribute('aria-controls','sidebar');side.setAttribute('aria-expanded','false');
 let disposePreferences;
 if(window.ihataGlass){
  const css=document.querySelector('link[href*="ihata-glass.css"]');
  if(css)root.append(css.cloneNode());
 }
 function paint(){
  disposePreferences?.();
  const ar=html.lang==='ar'||document.body.dir==='rtl',t=(a,e)=>ar?a:e;
  host.dir=ar?'rtl':'ltr';
  get('#xPulse span').textContent=t('رصد ⁦X⁩','X signals');
  if(!document.getElementById('pulse'))get('#xPulse').onclick=()=>location.assign('/?lang='+(ar?'ar':'en')+'#pulse');
  const params=new URLSearchParams(location.search);
  const here=params.has('topic')?'/?topic='+params.get('topic'):params.get('feed')==='x100'?'/?feed=x100':location.pathname.replace(/(?:brief|index|landing-template)\.html$/,'')+(location.hash==='#timeline'?location.hash:'');
  const entry=items.find(item=>item[0]===here)||items[0];
  get('.where span').textContent=location.pathname.endsWith('/404.html')?'404':t(entry[1],entry[2]);
  side.title=rail.classList.contains('mini')?t('الشريط الجانبي','Sidebar'):t('إغلاق القائمة','Close menu');
  side.setAttribute('aria-label',side.title);
  get('#toggle span').textContent=t('القائمة','Menu');
  toggle.title=t('القائمة','Menu');toggle.setAttribute('aria-label',toggle.title);
  panel.setAttribute('aria-label',toggle.title);
  get('#close span').textContent=t('إغلاق','Close');
  function link(i){
   const [url,a,e,d]=items[i],target=new URL(url,location.origin);
   target.searchParams.set('lang',ar?'ar':'en');
   return '<a aria-label="'+t(a,e)+'" title="'+t(a,e)+'" href="'+target.href+'" '+(here===url?'aria-current="page"':'')+'>'+icon(d)+t(a,e)+'</a>';
  }
  rail.setAttribute('aria-label',side.title);
  const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
  const row=(label,path)=>icon(path)+'<span>'+label+'</span>';

  const filters=window.AIbriefFilters;
  const home='/?lang='+(ar?'ar':'en');
  function category(id,title,d){
   const content=row(title,d);
   return filters?'<details name="category" id="'+id+'Menu"><summary title="'+title+'" aria-label="'+title+'">'+content+'</summary><div class="options" id="'+id.slice(0,-1)+'Options"></div></details>':
    '<a class="row" href="'+home+'&panel='+id+'" title="'+title+'" aria-label="'+title+'">'+content+'</a>';
  }
  const search=t('بحث في القائمة','Search menu'),exit=t('إغلاق','Close');
  const x=t('منشورات X','X posts');
  function topic(key,arName,enName,path){
   const name=t(arName,enName);
   return '<a class="row '+(key==='Research'?'stats':'')+'" data-topic="'+key+'" href="'+home+'&topic='+key+'" title="'+name+'" aria-label="'+name+'">'+row(name,path)+'</a>';
  }
  rail.innerHTML='<div class="cap"></div>'+
   '<label class="find">'+icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')+'<input type="search" aria-label="'+search+'" placeholder="'+search+'"></label>'+
   '<div class="links">'+
   topic('AINews','أخبار الذكاء الاصطناعي','AI news','M4 4h16v16H4zM8 9h8M8 14h5')+
   topic('Research','الأبحاث','Research','M3 20h18M6 16V9M12 16V3M18 16v-5')+
   topic('ArabicOCR','قراءة الوثائق العربية','Arabic OCR','M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 10h10M7 14h7')+
   topic('ArabicLocal','النماذج المحلية','Local models','M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3')+
   topic('Cybersecurity','الأمن السيبراني','Cybersecurity','M12 3 21 7v6q0 5-9 9-9-4-9-9V7z')+
   '<a class="row" data-x-filter href="'+home+'&source=x" aria-label="'+x+'" title="'+x+'">'+row(x,'M4 17a9 9 0 1 1 4 3l-5 1zM8 12h.1M12 12h.1M16 12h.1')+'</a>'+
   category('topics',t('الموضوعات','Topics'),'M3 5h18M3 12h18M3 19h18')+
   '<p hidden>'+t('لا توجد نتائج','No results')+'</p></div>';


  if(filters){
   get('#topicOptions').innerHTML=filters.options;
   for(const shortcut of rail.querySelectorAll('a[data-topic]')){
    const option=get('#topicOptions [data-topic="'+shortcut.dataset.topic+'"]');
    if(option?.getAttribute('aria-pressed')==='true')shortcut.setAttribute('aria-current','true');
    option?.remove();
   }
  }
  const latest=t('أخبار الواجهة','Featured stories'),prefs=t('التفضيلات','Preferences');
  const arrow='<i class="arrow">'+icon('M9 6l6 6-6 6')+'</i>';
  const layers='M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5';
  const grid=items[1][3],bookmark='M6 3h12v18l-6-4-6 4Z';
  const tool=(name,title,d)=>'<button id="'+name+'" title="'+title+'" aria-label="'+title+'">'+icon(d)+'</button>';
  const pref=(id,key,title,d)=>'<button role="switch" id="'+id+'" aria-checked="'+rail.classList.contains(key)+'">'+row(title,d)+'</button>';
  const overview=t('نظرة عامة','Overview'),saved=t('المحفوظات','Saved'),timeline=t(items[3][1],items[3][2]);
  get('.cap').replaceChildren(side);
  const links=get('.links');
  const hasStories=!!document.querySelector('.story');
  const featured=hasStories&&!params.get('topic')&&!params.get('feed')&&!params.get('source');
  const action=(id,label,path,active=false,more=false)=>'<button class="row'+(active?' current':'')+'" id="'+id+'">'+row(label,path)+(more?arrow:'')+'</button>';
  links.insertAdjacentHTML('beforebegin','<div class="tools">'+tool('overviewTool',overview,grid)+tool('newsTool',latest,layers)+tool('timeTool',timeline,items[3][3])+tool('saveTool',saved,bookmark)+tool('preferences',prefs,'M3 8h5m4 0h9M3 16h10m4 0h4M8 5h4v6H8zM13 13h4v6h-4z')+'</div>');
  links.insertAdjacentHTML('afterbegin','<button class="sideTitle">'+t('إحاطة','AIbrief')+icon('M7 10l5 5 5-5')+'</button><small>'+t('مساحة القراءة','Reading space')+'</small>'+
   action('overviewRow',overview,grid)+action('previewButton',latest,layers,featured,true)+
   action('timelineRow',timeline,items[3][3],here===items[3][0])+action('digestRow',t('موجز','Digest'),items[4][3],params.get('feed')==='x100')+action('savedRow',saved,bookmark));
  if(featured)get('#newsTool').classList.add('selected');
  if(here===items[3][0])get('#timeTool').classList.add('selected');
  if(filters){
   const options=get('#topicOptions');
   for(const link of [...links.querySelectorAll(':scope > [data-topic],:scope > [data-x-filter]')])options.append(link);
  }else for(const link of links.querySelectorAll(':scope > [data-topic],:scope > [data-x-filter]'))link.remove();
  const goto=url=>()=>{hideSide();location.assign(url)};
  get('#overviewTool').onclick=get('#overviewRow').onclick=goto(home);
  get('#timeTool').onclick=get('#timelineRow').onclick=goto('/board/'+home.slice(1)+'#timeline');
  get('#digestRow').onclick=goto(home+'&feed=x100');
  get('#saveTool').onclick=get('#savedRow').onclick=()=>{
   hideSide();const button=document.getElementById('savedList');
   if(button)button.click();else location.assign(home+'&panel=saved');
  };
  get('.sideTitle').onclick=()=>show(true);
  get('#topSearch').title=t('بحث','Search');
  get('#topSearch').setAttribute('aria-label',get('#topSearch').title);
  get('#topSearch').onclick=()=>{
   hideSide();const open=document.getElementById('findOpen');
   if(!open)return location.assign(home+'&panel=search');
   open.scrollIntoView({block:'center'});open.click();document.getElementById('search').focus();
  };
  get('#xPulse').setAttribute('aria-label',get('#xPulse span').textContent);
  if(!hasStories)get('#newsTool').onclick=get('#previewButton').onclick=goto(home+'#act-now');
  if(window.ihataGlass){
   const slot=document.createElement('div');
   slot.className='glassPrefs';
   links.append(slot);
   disposePreferences=window.ihataGlass.preferences(slot,rail,[prefs,t('زجاج شفاف','Clear glass'),t('وضع التركيز','Focus mode')]);
   get('#preferences').onclick=()=>get('#focusMode').focus();
  }else{
  links.insertAdjacentHTML('beforeend','<div class="prefs"><small>'+prefs+'</small>'+
   pref('clearGlass','clear',t('زجاج شفاف','Clear glass'),'M12 2Q4 12 5 16a7 7 0 0 0 14 0Q20 12 12 2Z')+
   pref('focusMode','focus',t('وضع التركيز','Focus mode'),'M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z')+'</div>');
  get('#preferences').onclick=()=>get('.prefs button:not([hidden]):last-child').focus();
  for(const [id,key] of [['clearGlass','clear'],['focusMode','focus']]){
   get('#'+id).onclick=e=>e.currentTarget.setAttribute('aria-checked',String(rail.classList.toggle(key)));
  }
  }
  if(hasStories){
   const preview=get('#previewButton');preview.classList.add('latestRow');preview.setAttribute('aria-controls','storiesPane');preview.setAttribute('aria-expanded','false');
   rail.insertAdjacentHTML('beforeend','<div id="storiesPane" hidden><div class="paneHead"><b>'+latest+'</b><span></span>'+tool('backToMenu',exit,'M6 6l12 12M18 6L6 18')+'</div><div id="storyList"></div><button id="showAll">'+t('عرض الكل','View all')+arrow+'</button></div>');
   get('#backToMenu').onclick=()=>closePreview(true);
   get('#showAll').onclick=()=>{hideSide();document.querySelector('.story')?.scrollIntoView({block:'center'})};
   get('#newsTool').onclick=preview.onclick=()=>{
    const pane=get('#storiesPane');
    if(!pane.hidden)return closePreview(true);
    const stories=[...document.querySelectorAll('.story')];
    get('.paneHead span').textContent=stories.length;
    const list=get('#storyList');list.replaceChildren();
    for(const story of stories.slice(0,4)){
     const button=document.createElement('button');button.className='storyItem';
     button.innerHTML='<img alt=""><span><b dir="auto"></b><small dir="auto"></small></span>'+arrow;
     button.querySelector('img').src=story.querySelector('img').src;
     button.querySelector('b').textContent=story.querySelector('h3').textContent;
     button.querySelector('small').textContent=story.querySelector('.story-meta span').textContent;
     button.onclick=()=>{hideSide();story.querySelector('[data-story]').click()};
     list.append(button);
    }
    pane.hidden=false;preview.setAttribute('aria-expanded','true');
    syncPane();get('#backToMenu').focus({preventScroll:true});
   };
  }
  side.innerHTML=icon(rail.classList.contains('mini')?'M4 6h16M4 12h10M4 18h6':'M6 6l12 12M18 6L6 18');
  const current=[...rail.querySelectorAll('[data-topic]')].find(b=>b.dataset.topic===params.get('topic'));
  if(current)get('.where span').textContent=current.textContent;
  if(params.get('source')==='x')get('.where span').textContent=x;
  get('nav').innerHTML=groups.map(([a,e,ids])=>'<section><h2>'+t(a,e)+'</h2>'+ids.map(i=>link(i)).join('')+'</section>').join('');
 }
 const narrow=matchMedia('(max-width:740px)');
 function syncPane(){
  const covered=narrow.matches&&get('#storiesPane')?.hidden===false;
  for(const el of rail.children)if(el.id!=='storiesPane')el.inert=covered;
 }
 narrow.addEventListener('change',syncPane);
 function closePreview(restore=false){
  const pane=get('#storiesPane');
  if(!pane||pane.hidden)return;
  pane.hidden=true;syncPane();
  get('#previewButton').setAttribute('aria-expanded','false');
  if(restore)get('#previewButton').focus();
 }
 function openSide(){
  paint();
  rail.classList.remove('mini');sheet.inert=true;side.setAttribute('aria-label',host.dir==='rtl'?'إغلاق القائمة':'Close menu');side.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  get('.fold').setAttribute('aria-expanded','true');
  rail.scrollTop=0;
  html.classList.add('sideOpen');
  side.setAttribute('aria-expanded','true');
 }
 function hideSide(){
  if(rail.classList.contains('mini'))return;
  closePreview();rail.classList.add('mini');sheet.inert=false;side.setAttribute('aria-label',host.dir==='rtl'?'الشريط الجانبي':'Sidebar');side.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h6"/></svg>';
  get('.fold').setAttribute('aria-expanded','false');
  rail.querySelectorAll('details').forEach(d=>d.open=false);
  rail.querySelector('.links').scrollTop=0;
  if(rail.contains(root.activeElement))side.focus({preventScroll:true});
  if(get('.find input').value){
   get('.find input').value='';
   rail.oninput({target:get('.find input')});
  }
  html.classList.remove('sideOpen');
  side.setAttribute('aria-expanded','false');
 }

 document.addEventListener('pointerdown',e=>{
  if(!e.composedPath().includes(rail)&&!e.composedPath().includes(side))hideSide();
 });
 document.addEventListener('keydown',e=>{
  if(expanded||rail.classList.contains('mini'))return;
  if(e.key==='Escape'){if(get('#storiesPane')?.hidden===false)closePreview(true);else hideSide()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();closePreview();get('.find input').focus();
  }
 });
 rail.oncancel=e=>{e.preventDefault();hideSide()};
 rail.onpointermove=e=>e.target.closest('.row,summary')?.style.setProperty('--x',e.clientX-rail.getBoundingClientRect().left+'px');
 rail.oninput=e=>{
  closePreview();
  const q=e.target.value.trim().toLowerCase();
  const match=el=>el.textContent.toLowerCase().includes(q);
  for(const el of rail.querySelectorAll('.row'))el.hidden=!match(el);
  for(const d of rail.querySelectorAll('details')){
   const all=match(d.querySelector('summary'));
   d.removeAttribute('name');
   for(const b of d.querySelectorAll('button,a'))b.hidden=!all&&!match(b);
   d.hidden=!all&&!d.querySelector(':is(button,a):not([hidden])');
   d.open=!!q&&!d.hidden;
   if(!q)d.name='category';
  }
  get('.links p').hidden=!!get('.links').querySelector(':scope > .row:not([hidden]),details:not([hidden])');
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
   if(rail.classList.contains('mini'))openSide();else hideSide();
   get('.fold').focus({preventScroll:true});
   return;
  }
  if(el.closest('summary')&&rail.classList.contains('mini')){
   e.preventDefault();openSide();
   get('details').open=true;
   get('summary').focus({preventScroll:true});
   return;
  }
  const b=el.closest('[data-topic],[data-x-filter]');
  if(b&&window.AIbriefFilters){
   e.preventDefault();hideSide();
   const {topic}=b.dataset;
   window.AIbriefFilters.apply(topic?'topic':'source',topic||'x');
  }else if(el.closest('a'))hideSide();
 };
 function measure(){if(expanded)html.style.setProperty('--dropHeight',Math.max(0,panel.offsetHeight-get('.bar').offsetHeight)+'px')}
 function show(open,restore=true){
  if(expanded===open)return;
  if(open)hideSide();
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
 window.addEventListener('aibrief:filter',paint);
 window.addEventListener('pagehide',()=>{hideSide();show(false,false)});
 paint();
 const category=new URLSearchParams(location.search).get('panel');
 if(category==='search'||category==='saved'){
  const params=new URL(location.href);params.searchParams.delete('panel');history.replaceState(null,'',params);
  if(category==='search')get('#topSearch').click();else document.getElementById('savedList')?.click();
 }
 if(window.AIbriefFilters&&category==='topics'){
  openSide();
  get('#'+category+'Menu').open=true;
 }
})();
