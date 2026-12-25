'use strict';
window.mountLiquid=function({state,t,apply,reset,onlyX100,load,confidence,search}){
 const input=document.getElementById('search'),field=input.closest('label');
 const slot=document.createElement('div');
 slot.className='glass-slot';
 field.replaceWith(slot);
 if(window.ihataGlass){
   const update=window.ihataGlass.mount(slot,{state,t,apply,reset,onlyX100,search});
   const pulse=mountPulse({t,state,load,confidence,onlyX100});
   return ()=>{update();pulse()};
 }
 // Retain the static control path if the optional React bundle fails to load.
 slot.innerHTML=`<nav class="liquid">
 <div class="liquid-items"><i class="lens" aria-hidden="true"></i>
 <button data-nav=""></button><button data-nav="AITrending"></button>
 <button data-nav="AIReleases"></button><button data-nav="Research"></button>
 <button id="findOpen" aria-controls="search" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></button></div>
 <div class="finder"><button id="findClose">×</button></div></nav>`;
 const q=s=>slot.querySelector(s),nav=q('nav'),lens=q('.lens'),items=q('.liquid-items'),open=q('#findOpen'),close=q('#findClose');
 const tabs=[...slot.querySelectorAll('[data-nav]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 q('.finder').prepend(field);
 refractGlass(nav,'bar-optics');refractGlass(lens,'lens-optics');
 let active=tabs[0],frame,expanded=false;
 // The lens keeps its physical position through interrupted transitions and RTL switches.
 function travel(target,instant=false){
   if(!target)return;
   const old=lens.getBoundingClientRect(),dest=target.getBoundingClientRect();
   lens.getAnimations().forEach(a=>a.cancel());
   lens.style.left=target.offsetLeft+'px';
   lens.style.width=target.offsetWidth+'px';
   const dx=old.x-dest.x;
   if(instant||reduced.matches||!old.width||Math.abs(dx)<1)return;
   const k=old.width/dest.width;
   lens.animate([
    {transform:'translateX('+dx+'px) scaleX('+k+')',offset:0},
    {transform:'translateX('+dx*.43+'px) scale(1.13,.92)',offset:.28},
    {transform:'translateX('+(-dx*.035)+'px) scale(.97,1.04)',offset:.63},
    {transform:'translateX('+dx*.008+'px) scale(1.012,.99)',offset:.82},
    {transform:'none'}
   ],{duration:520,easing:'cubic-bezier(.22,.68,.3,1)'});
 }
 const settle=()=>travel(active);
 tabs.forEach(btn=>{
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')travel(btn)};
   btn.onfocus=()=>travel(btn);
   btn.onclick=()=>{
     if(onlyX100){location.assign('/?lang='+state.language+'&topic='+btn.dataset.nav);return}
     btn.dataset.nav?apply('topic',btn.dataset.nav,false):reset();
   };
 });
 items.onpointerleave=settle;
 items.onfocusout=()=>requestAnimationFrame(()=>{if(!items.contains(document.activeElement))settle()});
 const align=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>travel(active,true))};
 new ResizeObserver(align).observe(items);
 document.fonts.ready.then(align);
 function morph(value){
   if(expanded===value)return;
   const from=nav.getBoundingClientRect().width;
   expanded=value;
   nav.getAnimations().forEach(a=>a.cancel());
   nav.classList.toggle('finding',value);
   items.inert=value;
   open.setAttribute('aria-expanded',String(value));
   close.tabIndex=value?0:-1;
   const to=nav.offsetWidth;
   if(!reduced.matches)nav.animate([{width:from+'px'},{width:(to+(to-from)*.055)+'px',offset:.65},{width:(to-(to-from)*.014)+'px',offset:.83},{width:to+'px'}],{duration:520,easing:'cubic-bezier(.2,.68,.25,1)'});
   if(value)input.focus({preventScroll:true});else{open.focus({preventScroll:true});align()}
 }
 close.tabIndex=-1;
 open.onclick=()=>morph(true);
 input.onfocus=()=>morph(true);
 function dismiss(){
   if(input.value||state.query){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}))}
   morph(false);
 }
 close.onclick=dismiss;
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){e.preventDefault();dismiss()}});
 document.addEventListener('pointerdown',e=>{if(expanded&&!input.value&&!slot.contains(e.target))morph(false)});
 const pulse=mountPulse({t,state,load,confidence,onlyX100});
 return ()=>{
   const labels=[t('All','الكل'),t('Trending','المتداول'),t('Releases','إصدارات'),t('Research','أبحاث')];
   const previous=active;
   active=tabs.find(btn=>btn.dataset.nav===state.topic)||tabs[0];
   tabs.forEach((btn,i)=>{
     if(btn.textContent!==labels[i])btn.textContent=labels[i];
     btn.setAttribute('aria-pressed',String(active===btn));
   });
   nav.setAttribute('aria-label',t('Browse signals','تصفح الإشارات'));
   open.setAttribute('aria-label',t('Search','بحث'));
   close.setAttribute('aria-label',t('Close search','إغلاق البحث'));
   if(previous!==active)travel(active);else align();
   pulse();
 };
};

function mountPulse({t,state,load,confidence,onlyX100}){
 const dialog=document.createElement('dialog');
 dialog.id='pulse';dialog.setAttribute('aria-labelledby','pulseTitle');
 dialog.innerHTML='<header><h2 id="pulseTitle"></h2><button type="button" autofocus>×</button></header><p role="status"></p><div class="pulse-list"></div><button class="again"></button>';
 document.body.append(dialog);
 const q=s=>dialog.querySelector(s);
 let button,drag;
 const show=()=>{
   if(onlyX100){location.assign('/?lang='+state.language+'#pulse');return}
   if(dialog.open)return;
   render();dialog.showModal();
 };
 q('header button').onclick=()=>dialog.close();
 q('.again').onclick=async()=>{q('.again').disabled=true;try{await load()}finally{q('.again').disabled=false}};
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right)dialog.close()}};
 dialog.onclose=()=>{button?.setAttribute('aria-expanded','false');if(location.hash==='#pulse')history.replaceState(null,'',location.pathname+location.search)};
 function bind(){
   button=document.getElementById('siteRail')?.shadowRoot?.querySelector('#xPulse');
   if(!button)return;
   button.onclick=show;
   if(location.hash==='#pulse'&&!onlyX100)show();
 }
 window.addEventListener('DOMContentLoaded',bind,{once:true});
 dialog.addEventListener('toggle',()=>button?.setAttribute('aria-expanded',String(dialog.open)));
 const direction=()=>document.documentElement.dir==='rtl'?-1:1;
 document.addEventListener('pointerdown',e=>{
   const edge=direction()<0?innerWidth-e.clientX:e.clientX;
   if(dialog.open?dialog.contains(e.target):edge<34&&!document.querySelector('dialog[open]')&&!document.documentElement.classList.contains('dropOpen')){
     drag={x:e.clientX,y:e.clientY,id:e.pointerId,open:dialog.open};
   }
 },true);
 document.addEventListener('pointercancel',()=>drag=null);
 document.addEventListener('pointerup',e=>{
   const d=drag;drag=null;if(!d||d.id!==e.pointerId)return;
   const dx=(e.clientX-d.x)*direction();
   if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(e.clientY-d.y)*1.6)return;
   if(d.open&&dx<0)dialog.close();else if(!d.open&&dx>0)show();
 },true);
 function render(){
   const now=Date.now(),seen=new Set(),groups=[],posts=[];
   const ar=state.language==='ar';
   dialog.dir=ar?'rtl':'ltr';
   q('h2').textContent=t('Early signals on X','إشارات مبكرة من X');
   q('header button').setAttribute('aria-label',t('Close','إغلاق'));
   q('.again').textContent=t('Refresh','تحديث');
   for(const s of [...state.x,...state.main]){
     const match=/^https:\/\/(?:www\.)?(?:twitter|x)\.com\/(\w{1,15})\/status\/(\d{15,20})(?:[?#].*)?$/i.exec(s.source_url||s.url||'');
     if(!match||/^(1aibrief|i)$/i.test(match[1])||seen.has(match[2])||s.duplicate_of||s.is_reply||s.is_promoted||s.protected||s.sensitive_military_claim||s.in_reply_to_status_id)continue;
     const stamp=Number(BigInt(match[2])>>22n)+1288834974657;
     if(stamp>now||now-stamp>86400000)continue;
     const raw=String(s.title||s.text||s.content||'').trim();
     const title=String(ar&&s.x100?.summary_ar||raw).slice(0,230);
     if(!title||/^RT |^@/i.test(raw))continue;
     const words=new Set(raw.toLowerCase().replace(/https?:\/\/\S+/g,'').match(/[\p{L}\d]{4,}/gu)||[]);
     seen.add(match[2]);
     posts.push({title,words,stamp,author:match[1],url:'https://x.com/'+match[1]+'/status/'+match[2],s});
   }
   for(const p of posts.sort((a,b)=>b.stamp-a.stamp)){
     const group=groups.find(g=>{
       const shared=[...p.words].filter(w=>g.first.words.has(w)).length;
       return g.first.title===p.title||shared>=3&&shared>=.65*Math.max(p.words.size,g.first.words.size);
     });
     if(!group)groups.push({first:p,posts:[p]});
     else if(!group.posts.some(x=>x.author.toLowerCase()===p.author.toLowerCase()))group.posts.push(p);
   }
   const rank=g=>Math.min(60,Number(g.first.s.relevance_score??g.first.s.score)||0)+Math.min(3,g.posts.length-1)*12-(now-g.first.stamp)/1800000;
   groups.sort((a,b)=>rank(b)-rank(a));
   const list=q('.pulse-list');list.replaceChildren();
   const fmt=ms=>new Date(ms).toLocaleString(ar?'ar-EG':'en-GB',{timeZone:'Asia/Riyadh',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
   const lag=!state.xGenerated||now-Date.parse(state.xGenerated)>3600000||state.saved?.some(([k])=>k==='X');
   q('p').textContent=!state.ready?t('Loading…','جارٍ التحميل…'):
     (lag?t('Collection delayed. ','الرصد متأخر. '):'')+(state.xGenerated?t('Last scan · ','آخر فحص · ')+fmt(state.xGenerated)+' · ':'')+
     (groups.length?t('Last 24 hours. Mentions do not confirm a report.','آخر ٢٤ ساعة. تكرار الخبر لا يؤكده.'):t('No eligible X posts in the last 24 hours.','لم تصل منشورات مطابقة من X خلال آخر ٢٤ ساعة.'));
   for(const g of groups.slice(0,12)){
     const a=document.createElement('article'),meta=document.createElement('small'),h=document.createElement('h3');
     meta.textContent=(g.posts.length>1?t('Multiple accounts','عدة حسابات'):t('Single account','حساب واحد'))+' · '+confidence(g.first.s);
     h.dir='auto';h.textContent=g.first.title;
     a.append(meta,h);
     for(const p of g.posts.slice(0,4)){
       const link=document.createElement('a');link.href=p.url;link.rel='noopener noreferrer';link.target='_blank';
       link.textContent='@'+p.author+' · '+fmt(p.stamp)+' ↗';link.dir='ltr';a.append(link);
     }
     list.append(a);
   }
 }
 return ()=>{if(dialog.open)render()};
}
// A rounded lens bends the backing layer along the surface normal at each rim.
// Keep all text outside the filter. Unsupported browsers retain the CSS highlight.
function refractGlass(el,id){
 if(!CSS.supports('backdrop-filter','url(#glass)')||typeof SVGFEDisplacementMapElement==='undefined')return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.position='absolute';
 svg.setAttribute('aria-hidden','true');
 svg.innerHTML='<defs><filter id="'+id+'" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage width="100%" height="100%" preserveAspectRatio="none" result="surface"/><feDisplacementMap in="SourceGraphic" in2="surface" scale="13" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
 document.body.append(svg);
 let timer;
 const draw=()=>{
   const w=el.offsetWidth,h=el.offsetHeight,r=h/2;
   if(!w||!h)return;
   const map=document.createElement('canvas');map.width=w;map.height=h;
   const ctx=map.getContext('2d'),im=ctx.createImageData(w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const dx=x+.5-Math.min(w-r,Math.max(r,x+.5)),dy=y+.5-r;
     const len=Math.hypot(dx,dy)||1,depth=Math.min(1,Math.max(0,(r-len)/9));
     const k=110*(1-depth)**2/len,i=4*(y*w+x);
     im.data.set([128-dx*k,128-dy*k,128,255],i);
   }
   ctx.putImageData(im,0,0);
   svg.querySelector('feImage').setAttribute('href',map.toDataURL());
   el.style.setProperty('--optics','url(#'+id+')');
 };
 new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(draw,65)}).observe(el);
}
