(()=>{
 const board=!!document.getElementById('cards'),host=document.getElementById('planner');
 const get=id=>document.getElementById(id);
 let selected='all',offset=0,last='',ar=true;
 const t=(a,b)=>ar?a:b;
 host.innerHTML='<h2></h2><button class="filter" data-mode="all"></button><button class="filter" data-mode="review"></button><button class="filter" data-mode="normal"></button><div id="watch"><div id="face"><i id="hr"></i><i id="min"></i><i id="sec"></i></div><div><strong id="riyadh" dir="ltr"></strong><small id="dayLabel"></small></div></div><button id="showMonth"></button><div id="month"><div id="monthHead" dir="ltr"><button id="prev">‹</button><span></span><button id="next">›</button></div><div id="days"></div></div>';
 const empty=document.createElement('p');empty.id='boardEmpty';get(board?'cards':'rows').after(empty);
 const mobile=matchMedia('(max-width:760px)');
 function resize(){get('showMonth').hidden=!mobile.matches;get('month').hidden=mobile.matches;get('showMonth').setAttribute('aria-expanded',String(!mobile.matches))}
 resize();mobile.addEventListener('change',resize);
 function tick(){
  const d=new Date(Date.now()+10800000),h=d.getUTCHours(),m=d.getUTCMinutes(),s=d.getUTCSeconds();
  get('riyadh').textContent=d.toISOString().slice(11,16);
  get('hr').style.transform='rotate('+(h*30+m/2)+'deg)';
  get('min').style.transform='rotate('+m*6+'deg)';
  get('sec').style.transform='rotate('+s*6+'deg)';
  const key=[d.toISOString().slice(0,10),ar,offset].join();
  if(last===key)return;last=key;
  const loc=t('ar-SA-u-ca-gregory-nu-latn','en-GB');
  get('dayLabel').textContent=t('الرياض · ','Riyadh · ')+d.toLocaleDateString(loc,{timeZone:'UTC',day:'numeric',month:'short'});
  const start=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset,1));
  get('monthHead').querySelector('span').textContent=start.toLocaleDateString(loc,{month:'long',year:'numeric',timeZone:'UTC'});
  get('days').innerHTML=t('ح ن ث ر خ ج س','S M T W T F S').split(' ').map(v=>'<span>'+v+'</span>').join('')+'<div></div>'.repeat(start.getUTCDay());
  for(let i=1;i<=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+offset+1,0)).getUTCDate();i++){
   const cell=document.createElement('div');cell.textContent=i;
   if(!offset&&i===d.getUTCDate())cell.className='today';
   get('days').append(cell);
  }
 }
 function apply(){
  ar=document.documentElement.lang==='ar';
  const rows=[...document.querySelectorAll(board?'#cards details':'#rows section')];
  let count=0,review=0;
  rows.forEach(row=>{
   const needs=board?!!row.querySelector('.warn'):row.dataset.review==='true';
   if(needs)review++;
   row.hidden=selected!=='all'&&(selected==='review')!==needs;
   if(!row.hidden)count++;
  });
  host.querySelector('h2').textContent=t('المتابعة','Overview');
  const labels=[t('الكل','All'),t('للمراجعة','Review'),t('اعتيادية','Normal')];
  host.querySelectorAll('.filter').forEach((b,i)=>{
   b.innerHTML='<i></i>'+labels[i]+'<span>'+[rows.length,review,rows.length-review][i]+'</span>';
   b.setAttribute('aria-pressed',String(b.dataset.mode===selected));
  });
  empty.hidden=!rows.length||count>0;empty.textContent=t('لا توجد نتائج لهذا المرشح.','No results for this filter.');
  get('showMonth').textContent=t('التقويم','Calendar');
  get('prev').setAttribute('aria-label',t('الشهر السابق','Previous month'));get('next').setAttribute('aria-label',t('الشهر التالي','Next month'));tick();
 }
 host.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode){selected=b.dataset.mode;apply()}
  if(b.id==='showMonth'){get('month').hidden=!get('month').hidden;b.setAttribute('aria-expanded',String(!get('month').hidden))}
  if(b.id==='prev'||b.id==='next'){offset+=b.id==='prev'?-1:1;tick()}
 };
 new MutationObserver(apply).observe(get(board?'cards':'rows'),{childList:true});
 apply();setInterval(tick,1000);
})();
