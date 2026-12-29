(function(root) {
  'use strict';
  const policy = root.AIbriefEvidence;
  const regions = {
    'Saudi Arabia': [/\b(saudi|ksa|riyadh|jeddah|neom)\b|السعود|الرياض(?![\u0600-\u06ff])|(?<![\u0600-\u06ff])(?:جدة|نيوم)(?![\u0600-\u06ff])/i, 'السعودية'],
    'United States': [/united states|\busa\b|\bu\.s\.|american|pentagon|florida|miami|tampa|واشنطن|أمريك|الولايات المتحدة|البنتاغون/i, 'الولايات المتحدة'],
    Miami: [/miami|ميامي/i, 'ميامي'], Tampa: [/tampa|تامبا/i, 'تامبا'],
    Florida: [/florida|miami|tampa|orlando|فلوريدا|ميامي|تامبا/i, 'فلوريدا'],
    Wyoming: [/wyoming|وايومنغ/i, 'وايومنغ'], Europe: [/europe|britain|germany|france|أوروب|بريطانيا|ألمانيا|فرنسا/i, 'أوروبا'],
    Asia: [/asia|china|chinese|japan|korea|india|آسيا|الصين|اليابان|كوريا|الهند/i, 'آسيا'],
    'Middle East': [/middle east|saudi|iran|israel|qatar|emirates|السعود|إيران|ايران|إسرائيل|قطر|الإمارات|الشرق الأوسط/i, 'الشرق الأوسط']
  };
  const aiNews = /\b(ai|llms?|openai|chatgpt|claude|anthropic|gemini|deepseek|gpt-?\d+|deepmind|artificial intelligence)\b|الذكاء الاصطناعي/i;
  const worldTopics = {
    ArabicOCR: [/ocr\b|optical character recognition|استخراج النصوص|التعرف الضوئي|رقمنة الوثائق/i,'قراءة المستندات العربية OCR'],
    ArabicLocal: [/gguf|ollama|llama\.cpp|lora\b|local(?:ly)?\b|offline|open.weight|fine.tun|محلي|دون إنترنت|مفتوح الأوزان|ضبط دقيق/i,'نماذج اللغة العربية المحلية'],
    AIVoices: [/(?:x|twitter)\.com\/(?:karpathy|sama|jeffdean|andrewyng|drfeifei|gdb|emollick|darioamodei|natolambert|simonw)\/status\/|sam altman|andrej karpathy|dario amodei|andrew ng|fei-fei li|jeff dean|ethan mollick/i,'أصوات الذكاء الاصطناعي في أمريكا'],
    EW: [/electronic warfare|electromagnetic warfare|spectrum warfare|gps (jamming|spoofing)|الحرب الإلكتروني|الحرب الكهرومغناطيسية|التشويش الإلكتروني/i,'الحرب الإلكترونية'],
    CryptoIncidents: [/^(?=.*(?:encryption|signing keys?|private keys?|digital certificates?|تشفير|مفاتيح التوقيع))(?=.*(?:attack|breach|compromis|expos|stolen|leak|revok|vulnerabilit|flaw|اختراق|سرقة|تسريب|هجوم|ثغرة))/is,'حوادث التشفير وتسريب المفاتيح'],
    AINews: [aiNews,'أخبار الذكاء الاصطناعي'],
    AITrending: [/(?!)/,'المتداول في الإعلام التقني'],
    AIReleases: [/launch|releas|rolls? out|unveil|introduc|إطلاق|تطلق|إصدار|تحديث/i,'إصدارات الذكاء الاصطناعي'],
    AIIssues: [/outage|failure|privacy|incident|safety|leak|degraded|تعطل|انقطاع|خصوصية|تسريب|ثغرة/i,'أعطال ومخاطر الذكاء الاصطناعي'],
    E2EE: [/end[- ]to[- ]end (encrypt|security)|\be2ee\b|signal protocol|تشفير.{0,20}طرف.{0,12}طرف|التشفير التام/i,'التشفير من طرف إلى طرف'],
    Signal: [/\bsignal (messenger|app|chat|desktop|android|ios|messaging)|signalapp|سيغنال|سيجنال/i, 'تطبيق Signal'],
    Messaging: [/\b(whatsapp|wechat|telegram|discord|imessage|facetime|messenger)\b|واتساب|تليجرام|تيليجرام/i, 'تطبيقات الاتصال'],
    Banking: [/^(?=.*(?:\bbank(?:s|ing)?\b|payment system|بنك|البنوك|مدفوعات))(?=.*(?:outage|services down|disruption|تعطل|انقطاع|توقف))/is, 'تعطل البنوك والمدفوعات'],
    Quantum: [/post.quantum|quantum (cryptography|encryption|key distribution)|التشفير الكمي|تشفير ما بعد الكم/i, 'التشفير الكمي وما بعد الكمي'],
    Critical: [/^(?=.*(?:hospital|government|power grid|critical infrastructure|airport|refinery|pipeline|telecom|مطار|مستشف|كهرباء|وزارة|اتصالات|منشأة))(?=.*(?:cyber.?attack|ransomware|breach|sabotage|missile strike|drone strike|هجوم|هجمات|استهداف|اختراق))/is, 'تقارير الهجمات على المنشآت']
  };
  const topics = {
    ...worldTopics,
    'AI & Agents': [/\bai\b|agent|llm|model|ذكاء|وكلاء|نماذج/i, 'الذكاء الاصطناعي والوكلاء'],
    Infrastructure: [/infrastructure|data cent|compute|cloud|البنية التحتية|حوسبة|مراكز بيانات/i, 'البنية التحتية'],
    Cybersecurity: [/cyber|security|vulnerab|credential|espionage|أمن|ثغرة|تجسس/i, 'الأمن السيبراني'],
    Research: [/arxiv|\bresearch(er(s)?)?\b|research paper|scientific paper|research study|بحث علمي|ورقة بحثية/i, 'الأبحاث'],
    'Physical AI': [/robot|physical ai|autonomous|روبوت|ذاتي/i, 'الذكاء الاصطناعي المادي'],
    'Computer Vision': [/computer vision|imagery|image|satellite|رؤية حاسوبية|صور|أقمار/i, 'الرؤية الحاسوبية'],
    Drones: [/drone|uav|مسير|طائرة/i, 'الطائرات المسيّرة'],
  };
  // Mirror the world collector for cross-listing and public X results.
  const socialPlatform = /\b(?:snapchat|instagram|tiktok|facebook|social media|pok[eé]mon go|private (?:messages?|chats?|stories|story|posts?)|direct messages?|group chats?)\b|سناب\s*شات|إنستغرام|انستغرام|تيك توك|رسائل خاصة|محادثات خاصة|بوكيمون/i;
  const oversight = /\b(?:police|fbi|law enforcement|arrest\w*|surveillance|privacy|geofenc\w*|location (?:data|tracking|history|sharing)|automated moderation|ai moderation|content moderation|location-based ads|scan(?:s|ned|ning)?|flagged|flags|monitoring|false positives?|data brokers?)\b|شرطة|بلاغ|اعتقال|مراقبة|خصوصية|رصد|تتبع|بيانات الموقع|مسح الرسائل|فحص الرسائل|إشراف آلي|الإشراف الآلي/i;
  const locationUse = /location (?:data|tracking|history|sharing)|geofenc\w*|location-based ads|بيانات الموقع|تتبع الموقع|يتتبع موقع|تتبع موقع|مشاركة الموقع/i;
  const appContext = /\bapps?\b|تطبيق(?:ات)?/i;
  const appOversight = text =>
    (socialPlatform.test(text) && oversight.test(text)) ||
    (appContext.test(text) && locationUse.test(text));
  const corpus = s => ['title','content','text','reason','brief_en','brief_ar','region','country','market','topic','source'].map(k=>s[k]||'').join(' ');
  const isX = s => /^(x|twitter|birdclaw|x\/twitter)$/i.test(s.source||'') || /^https:\/\/(www\.)?(x\.com|twitter\.com)\//i.test(s.source_url||s.url||'');
  const eventTime = s => s.event_time || s.sourcePublishedAt || s.source_published_at || s.published_at || s.createdAt;
  const fresh = (s, now=Date.now()) => {const date=Date.parse(eventTime(s)); return Number.isFinite(date) && date<=now+600000 && now-date<=48*3600000;};
  const reviewedCount = s => new Set((s.evidence||[]).filter(e=>e.confirmation_state==='reviewed_support' && e.reviewer && e.independence_group && !e.correction_url).map(e=>e.independence_group)).size;
  const actionable = s => !s.savedSnapshot && policy.status(s)==='verified' && fresh(s) && Number(s.action_score||s.score||0)>=70 && !s.duplicate_of && !Number(s.unsupported_claims||0);
  function worldMatch(s,topic){
    if(topic==='ArabicOCR'||topic==='ArabicLocal'){
      if(s.world)return s.topic===topic;
      const text=corpus(s);
      return /arabic|عربي|اللهجة السعودية/i.test(text)&&worldTopics[topic][0].test(text)
        &&(topic==='ArabicOCR'||/llm|model|qwen|llama|gemma|mistral|نموذج|نماذج/i.test(text));
    }
    if(topic==='AIVoices' && s.world)return s.topic===topic;
    if(topic==='Signal' && /^https:\/\/(?:www\.)?(?:x|twitter)\.com\/signalapp\/status\//i.test(s.source_url||s.url||''))return true;
    if(['EW','CryptoIncidents','AIVoices'].includes(topic))return s.topic===topic||worldTopics[topic][0].test(corpus(s)+' '+(s.source_url||s.url||''));
    if(topic==='AITrending')return s.world===true && s.trending===true && Date.now()-Date.parse(eventTime(s))<=48*3600000;
    if(topic==='AINews' && s.world)return ['AINews','AIReleases','AIIssues','AIVoices'].includes(s.topic);
    if(topic==='Messaging' && appOversight(corpus(s)))return true;
    if(topic==='E2EE'||topic==='Messaging'||topic==='Signal')return s.topic===topic||worldTopics[topic][0].test(corpus(s));
    if(s.world)return s.topic===topic;
    return (!topic.startsWith('AI')||aiNews.test(corpus(s)))&&worldTopics[topic][0].test(corpus(s));
  }
  const matches = (s, region='', topic='', query='') => (s.source!=='Signal Status'||(topic==='Signal'&&Date.now()-Date.parse(eventTime(s))<3600000)) && (!region || regions[region][0].test(corpus(s))) && (!topic || (Object.hasOwn(worldTopics,topic) ? worldMatch(s,topic) : topics[topic][0].test(corpus(s)))) && (!query || corpus(s).toLowerCase().includes(query.toLowerCase()));
  function x100Rows(rows,feed,only,now=Date.now()) {
    const day = ms => new Date(ms+10800000).toISOString().slice(0,10);
    const today=day(now);
    if(feed?.day!==today || !Array.isArray(feed.items)) return only?[]:rows;
    const byURL=new Map();
    for(const item of feed.items){
      const stamp=Date.parse(item?.published);
      if(!Number.isFinite(stamp)||stamp>now||day(stamp)!==today||!item.summary_ar)continue;
      if(!/^https:\/\/x\.com\/\w+\/status\/\d+$/.test(item.url)||item.url.split('/')[3]!==item.author)continue;
      byURL.set(item.url,item);
    }
    return rows.flatMap(row=>{
      const item=byURL.get(row.url);
      if(!item||row.source!=='twitter'||item.summary_ar!==String(row.brief_ar||'').trim().replace(/\s+/g,' '))return only?[]:[row];
      return [{...row,x100:item,topic:item.topic,sourcePublishedAt:item.published}];
    });
  }
  root.AIbriefView = {x100Rows,corpus, isX, eventTime, fresh, reviewedCount, actionable, matches};
  if (typeof document === 'undefined') return;
  const originalLink=s=>policy.url(s.source_url)||policy.url(s.url)||policy.url(s.primary_source_url);
  const snapshots=new Map();
  function validate(value,key){
    const rows=Array.isArray(value)?value:value?.[key];
    if(!Array.isArray(rows))return null;
    const usable=rows.filter(s=>s && (s.source!=='Signal Status'||Date.now()-Date.parse(eventTime(s))<3600000) && !s.duplicate_of && s.source!=='fallback' &&
      [s.title,s.text,s.content,s.reason].some(x=>typeof x==='string'&&x.trim()) &&
      originalLink(s) &&
      (!s.evidence||Array.isArray(s.evidence)&&s.evidence.every(e=>e&&typeof e==='object')));
    if(!usable.length&&rows.length)return null;
    if(key==='stories' && Array.isArray(value.trending_urls)){
      const hot=new Set(value.trending_urls);
      usable.forEach(s=>s.trending=hot.has(s.url));
    }
    const failures=Array.isArray(value.events)?value.events.filter(e=>e?.agent==='XInfluencerAgent'&&e.message==='X100 batch unavailable.').length:0;
    return {rows:usable.filter(policy.inScope),x100:value.x100?{...value.x100,failed:value.x100.batches?.failed??value.x100.failed??failures}:null,stamp:value.generated_at||value.updated_at||null};
  }
  let reachRequest;
  function reachSnapshot(){
    if(!reachRequest){
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),2500);
      reachRequest=fetch('/data/reach.json',{cache:'no-store',signal:controller.signal})
        .then(r=>r.ok?r.json():null).catch(()=>null)
        .finally(()=>{clearTimeout(timeout);reachRequest=null});
    }
    return reachRequest;
  }
  async function readFeed(path,key,slot=key){
    const [data,extra]=await Promise.all([readSnapshot(path,key,slot),
      slot==='signals'||slot==='stories'?reachSnapshot():null]);
    if(!data)return data;
    const now=Date.now();
    const recent=value=>Date.parse(value)<=now&&now-Date.parse(value)<=48*3600000;
    let rows=data.rows;
    if(key==='stories'&&root.IhataCopy)rows=root.IhataCopy.include(rows,now);
    const stamp=recent(extra?.generated_at)?extra.generated_at:null;
    if(stamp){
      if(key==='stories'&&Array.isArray(extra.stories)){
        const incoming=extra.stories.filter(s=>s?.world===true&&s.status==='unverified'&&
          s.topic==='AINews'&&recent(s.sourcePublishedAt)&&typeof s.title==='string'&&
          /^https:\/\/(?:x\.com\/\w+\/status\/\d+|www\.reddit\.com\/r\/\w+\/comments\/\w+|www\.youtube\.com\/watch\?v=[\w-]{11})$/.test(s.url));
        rows=rows.concat(incoming.map(({url,title,source,content,sourcePublishedAt})=>({
          url,title,source,content,sourcePublishedAt,score:35,world:true,status:'unverified',topic:'AINews'
        })));
      }
      rows=rows.map(s=>{
        const reach=extra.enrichments?.[s.url];
        return recent(reach?.observed)&&policy.inScope({...s,reach})?{...s,reach}:s;
      });
    }
    return {...data,reachStamp:stamp,rows:rows.filter(policy.inScope)};
  }
  async function readSnapshot(path,key,slot){
    const id='aibrief:public:v1:'+slot;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch(path,{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('Feed unavailable');
      const value=await response.json(),data=validate(value,key);
      if(!data||!data.rows.length){
        if(data&&!snapshots.has(slot)){
          let cached;
          try{cached=validate(JSON.parse(localStorage.getItem(id)),key)}catch{}
          if(!cached?.rows.length)return data;
        }
        throw Error('Empty or invalid feed');
      }
      snapshots.set(slot,data);
      try{localStorage.setItem(id,JSON.stringify({[key]:data.rows,x100:data.x100,generated_at:data.stamp}));}catch{}
      return data;
    }catch{
      let saved=snapshots.get(slot);
      if(!saved)try{saved=validate(JSON.parse(localStorage.getItem(id)),key);}catch{}
      if(!saved)return null;
      return {x100:saved.x100,stamp:saved.stamp,rows:saved.rows.map(s=>({...s,savedSnapshot:true})),saved:true};
    }finally{clearTimeout(timeout);}
  }
  if(document.documentElement.dataset.magazine){
    Object.assign(root.AIbriefView,{readFeed,originalLink,topics,worldTopics});
    return;
  }
  const onlyX100=new URLSearchParams(location.search).get('feed')==='x100';
  const $ = id => document.getElementById(id);
  const state = {ready:false,limit:6,all:[], main:[], x:[], topic:'', query:'', language:'en', expanded:false, tickerPaused:!!root.matchMedia?.("(prefers-reduced-motion: reduce)").matches, selected:null, generated:null, xGenerated:null, failed:[], rawSource:'all'};
  if(new URLSearchParams(location.search).get('source')==='x')state.rawSource='x';
  const initialTopic=new URLSearchParams(location.search).get('topic');
  if(!onlyX100&&Object.hasOwn(topics,initialTopic))state.topic=initialTopic;
  const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const t = (en,ar) => state.language==='ar'?ar:en;
  const i18n = {
    cityLink:'عن إحاطة ←',tagline:'إشارات عالمية. أثر محلي.', intelligence:'الإحاطة', topics:'المواضيع', research:'الأبحاث', system:'النظام',
    activity:'الإشارات خلال آخر ٢٤ ساعة',domains:'نطاقات المصادر',verified:'إشارات مؤكدة',retry:'إعادة المحاولة',timeline:'المتابعة الزمنية',topTopics:'المواضيع',
    headline:'إحاطة يومية بالذكاء الاصطناعي والتقنية', daily:'إحاطة اليوم',skip:'انتقل للمحتوى',
    description:'أخبار وأبحاث وإصدارات مع روابط للمصادر الأصلية.',
    attention:'للمراجعة', signals:'الإشارات', clear:'مسح الفلاتر', actNow:'الإحاطة', latest:'أحدث الإشارات',
    viewAll:'عرض الكل ←', security:'الأمن السيبراني', models:'النماذج العربية',
    signal:'الإشارة', sources:'المصادر', methodology:'المنهجية', systemStatus:'حالة النظام',about:'حول إحاطة'
  };
  const original = new Map([...document.querySelectorAll('[data-i18n]')].map(e=>[e,e.innerHTML]));
  const source = s => ({github:'GitHub',arxiv:'arXiv',hackernews:'HN',twitter:'X',x:'X',birdclaw:'X','google-news':'News'}[s.source]||s.source||'Source');
  const editorialText=s=>root.IhataCopy && !s.x100 && s.source!=='Signal Status' && (s.world||s.source==='github') ? root.IhataCopy.describe(s,state.language==='en') : null;
  const title = s => editorialText(s)?.title || (s.source==='Signal Status'&&state.language==='en'?'Signal · Service status':s.x100 && state.language==='ar' ? 'بحسب @'+s.x100.author+' · '+topicName(s.x100.topic) : s.title || s.text || t('Source update','تحديث المصدر'));
  function modelSummary(s){
    const tags=String(s.content).split(' ');
    const licence=tags.find(x=>x.startsWith('license:'))?.slice(8);
    return [t('Repository update','تحديث المستودع'),tags.filter(x=>['ONNX','GGUF','Safetensors'].includes(x)).join(' / '),
      t('License ','الترخيص ')+(licence&&licence!=='unknown'?licence:t('unspecified','غير مذكور')),
      tags.includes('Adapter')&&t('Adapter requires base model','ملحق يحتاج النموذج الأساسي'),
      tags.includes('CPU')&&t('CPU tag from publisher','الناشر يذكر دعم المعالج'),
      tags.includes('Eval-tag')&&t('Evaluation tag from publisher','وسم تقييم من الناشر'),
      t('Arabic quality and local execution untested','لم نختبر جودة العربية أو التشغيل المحلي')].filter(Boolean).join(' · ');
  }
  const summary = s => editorialText(s)?.body || (s.source==='Hugging Face Models' ? modelSummary(s) : s.world && Object.hasOwn(worldTopics,s.topic) ? topicName(s.topic)+' · '+t('Source report','بحسب المصدر') : s.x100 && state.language==='ar' ? s.x100.summary_ar : policy.status(s)==='unverified' ? (s.content||s.text||s.reason||s.brief_en||'') : (state.language==='ar'?s.brief_ar||s.brief_en:s.brief_en||s.brief_ar)||s.content||s.reason||'');
  const short = (value,n=200) => String(value||'').length>n?String(value).slice(0,n)+'…':String(value||'');
  const label = status => t(status, {unverified:'غير مؤكد',corroborated:'مدعوم بمصادر مستقلة',verified:'مؤكد'}[status]||status);
  const confidence = s => label(policy.status(s));
  const time = value => {if(!value)return '—';const d=new Date(value);return Number.isNaN(d.getTime())?'—':d.toLocaleTimeString(state.language==='ar'?'ar-SA':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Riyadh'});};
  const dateLabel = value => {if(!value)return t('Unavailable','غير متاح');const d=new Date(value);return Number.isNaN(d.getTime())?t('Unavailable','غير متاح'):d.toLocaleDateString(state.language==='ar'?'ar-SA':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Riyadh'});};
  const empty = (en='No matching signals in this snapshot.',ar='لا توجد إشارات مطابقة في هذه النسخة.') => `<p class="empty">${t(en,ar)}</p>`;
  const icon = name => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${({open:'<path d="M11 3h6v6m0-6-9 9M8 4H4v12h12v-4"/>',share:'<circle cx="5" cy="10" r="2"/><circle cx="15" cy="4" r="2"/><circle cx="15" cy="16" r="2"/><path d="m7 9 6-4M7 11l6 4"/>',save:'<path d="M5 3h10v14l-5-3-5 3z"/>'})[name]}</svg>`;
  function menu() {
    const options=Object.entries(topics).map(([name,v])=>`<button type="button" data-topic="${esc(name)}" aria-pressed="${state.topic===name}">${esc(topicName(name))}</button>`).join('');
    root.AIbriefFilters={options,apply};
  }
  function showResults(){
    const target=$('filterbar').hidden?$('act-now'):$('filterbar');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
  function commitFilter(scroll=true){
    const url=new URL(location.href);
    for(const k of ['topic','source','panel'])url.searchParams.delete(k);
    if(state.topic)url.searchParams.set('topic',state.topic);
    if(state.rawSource==='x')url.searchParams.set('source','x');
    url.searchParams.set('lang',state.language);
    url.hash='';
    history.replaceState(history.state,'',url);
    menu();render();window.dispatchEvent(new Event('aibrief:filter'));if(scroll)showResults();
  }
  function apply(key,value,scroll=true){
    if(onlyX100){location.assign('./?'+new URLSearchParams({lang:state.language,[key]:value}));return;}
    state.query=$('search').value='';
    state.topic='';state.rawSource='all';
    state.limit=6;
    if(key==='topic'&&Object.hasOwn(topics,value))state.topic=value;
    else if(key==='source'&&value==='x'){state.rawSource='x';state.expanded=true;}
    else return;
    commitFilter(scroll);
  }
  function compact(s) {
    return `<button class="compact-story" type="button" data-story="${state.all.indexOf(s)}"><h3 dir="auto">${esc(short(title(s),150))}</h3><p dir="auto">${esc(short(summary(s),220))}</p><small><span>${esc(source(s))} · ${esc(confidence(s))}</span><time>${esc(time(eventTime(s)))}</time></small></button>`;
  }
  const labels={AI:'AI',AIVoices:'AI commentary',AINews:'AI news',AITrending:'Trending AI',AIReleases:'AI releases',AIIssues:'AI incidents',ArabicOCR:'Arabic OCR',ArabicLocal:'Local Arabic models',EW:'Electronic warfare',CryptoIncidents:'Encryption incidents',Critical:'Critical infrastructure',E2EE:'End-to-end encryption',Quantum:'Quantum technology'};
  const topicName=k=>k==='AI'?t('AI','الذكاء الاصطناعي'):Object.hasOwn(topics,k)?t(labels[k]||k,topics[k][1]):k;

  const stats=document.createElement('details');
  stats.id='readerStats';
  const statsLabel=document.createElement('summary');
  stats.append(statsLabel,document.querySelector('#home .summary-strip'),document.querySelector('#home .trend'));
  $('home').append(stats);
  const priorityTopics={
    AIReleases:['Releases','الإصدارات','M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5'],
    Research:['Research','الأبحاث','M4 4h16v16H4zM8 8h8M8 12h8M8 16h4'],
    ArabicLocal:['Arabic models','النماذج العربية','M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3'],
    ArabicOCR:['Arabic text recognition','قراءة النصوص العربية','M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 10h10M7 14h6'],
    Infrastructure:['Infrastructure','البنية التحتية','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
    Signal:['Signal news','أخبار سيغنال','M4 4h16v16H4zM8 9h8M8 14h5']
  };
  const readerTopics=[...new Set([...Object.keys(priorityTopics),...Object.keys(topics)])];
  const symbol=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  function toggleTopics(open){
    $('filters').classList.toggle('expanded',open);
    $('allTopics').setAttribute('aria-expanded',String(open));
    $('allTopics').textContent=open?t('Show fewer topics','عرض موضوعات أقل'):t('Show all topics','عرض كل الموضوعات');
  }
  if(!$('allTopics')){
    const toggle=document.createElement('button');
    toggle.id='allTopics';toggle.type='button';toggle.setAttribute('aria-controls','filters');
    $('filters').after(toggle);
  }
  $('allTopics').onclick=()=>toggleTopics(!$('filters').classList.contains('expanded'));
  function renderOverview(filtered){
    const now=Date.now(), bins=Array(24).fill(0),hosts=new Set();
    let verified=0;
    for(const s of state.all){
      const age=Math.floor((now-Date.parse(eventTime(s)))/3600000);
      if(age>=0&&age<24)bins[23-age]++;
      const url=originalLink(s);
      if(url)hosts.add(new URL(url).hostname);
      if(policy.status(s)==='verified')verified++;
    }
    const known=state.ready&&(state.all.length||!state.failed.length);
    $('domains').textContent=known?hosts.size:'—';
    $('verified').textContent=known?verified:'—';
    $('recentCount').textContent=known?bins.reduce((a,b)=>a+b,0):'—';
    const high=Math.max(1,...bins);
    $('trend').replaceChildren(...bins.map(n=>{
      const bar=document.createElement('i');
      bar.style.height=(n/high*100)+'%';return bar;
    }));
    $('rangeStart').textContent=t('24h ago','قبل ٢٤ ساعة');
    $('rangeEnd').textContent=t('Now · Riyadh','الآن · الرياض');
    statsLabel.textContent=t('Feed statistics','إحصاءات الرصد');
    const names=readerTopics;
    if(state.countedRows!==state.all){
      state.countedRows=state.all;
      state.counts=Object.fromEntries(names.map(k=>[k,state.all.filter(s=>matches(s,'',k)).length]));
    }
    const focused=$('filters').contains(document.activeElement)?document.activeElement.dataset.topic:null;
    const digits=new Intl.NumberFormat(state.language==='ar'?'ar-EG':'en');
    $('filters').innerHTML=names.map(k=>{
      const spec=priorityTopics[k];
      const name=spec?t(spec[0],spec[1]):topicName(k);
      return '<button type="button" data-topic="'+esc(k)+'" aria-pressed="'+(state.topic===k)+'">'+
        symbol(spec?.[2]||'M3 5h18M3 12h18M3 19h12')+'<span>'+esc(name)+'</span><bdi>'+
        digits.format(state.counts[k])+'</bdi>'+symbol('M15 6l-6 6 6 6')+'</button>';
    }).join('');
    toggleTopics($('filters').classList.contains('expanded'));
    if(focused&&names.includes(focused))$('filters').children[names.indexOf(focused)].focus({preventScroll:true});
    $('tracking').href='/board/?lang='+state.language+'#timeline';
    $('more').hidden=onlyX100||filtered.length<=state.limit+Number(slides.length>0);
    $('more').textContent=t('Show more','عرض المزيد');
    if(!known)$('actionCount').textContent=$('signalTotal').textContent='—';
    if(!state.generated){$('updatedTime').textContent='—';$('updatedDate').textContent=t('Last briefing','آخر إحاطة')}
  }
  function digestView(){
    const archive=state.archiveDay,failed=state.batchFailures;
    const heading=t('Digest','موجز');
    document.title=heading+' · AIbrief';
    $('headline').textContent=heading;
    const message=failed===10?t('All 10 search batches failed.','تعذّر جلب دفعات الرصد العشر.'):
      failed?t(failed+' search batches failed.', 'عدد دفعات الرصد المتعذرة '+failed+'.'):
      state.failed.length?t('The daily feed is unavailable.','تعذّر تحميل موجز اليوم.'):
      state.outdated?t('The latest scan predates today.','آخر رصد متاح يسبق اليوم.'):
      state.all.length&&!archive?t('Today in Riyadh','اليوم بتوقيت الرياض'):
      t('No qualifying summaries for today yet.','لا توجد ملخصات مطابقة لليوم حتى الآن.');
    const label=archive?t('Archive · ','الأرشيف · ')+archive:t('Today’s digest','موجز اليوم');
    const description=document.querySelector('[data-i18n="description"]');
    description.textContent='';
    description.hidden=true;
    const daily=document.querySelector('[data-i18n="daily"]');
    daily.href='./?lang='+state.language;
    daily.textContent=t('All briefings','جميع الإحاطات');
    document.querySelector('[data-i18n="actNow"]').textContent=label;
    document.querySelector('[data-i18n="latest"]').textContent=heading;
    $('latestCount').textContent=t('Posts · ','المنشورات · ')+state.all.length;
    if(!state.ready)return;
    if(archive||failed||state.outdated||!state.all.length){
      $('snapshotStatus').textContent=message+' '+(archive?label+' · '+state.all.length+' · ':'')+
        (state.scan?t('Last scan · ','آخر فحص · ')+dateLabel(state.scan)+' '+time(state.scan)+' AST':'');
      $('retry').hidden=false;
      $('retry').textContent=t('Reload published data','إعادة تحميل البيانات');
    }
    if(!state.all.length){
      $('actionList').innerHTML=empty(message,message)+'<a class="read" href="./?source=x&lang='+state.language+'">'+t('Other X posts','منشورات X الأخرى')+'</a>';
      $('latestList').textContent=message;
    }
  }
  // Presentation only. Every slide maps back to the visible, already ranked list.
  const displayTitle=s=>String(title(s)).replace(/[ـ_━─]{3,}/g,' ').trim()||title(s);
  function art(s){
    const name=title(s);
    if(/\bapple\b|ماك بوك|آبل/i.test(name))return 'm4';
    if(/openai|chatgpt|أوبن إي آي/i.test(name))return 'story0';
    if(/robot|روبوت/i.test(name))return 'story3';
    if(/cyber|privacy|breach|security|تشفير|اختراق|أمن|تجسس|spyware|privacy|surveillance/i.test(name+' '+s.topic))return 'story1';
    return 'story2';
  }
  const shelf=document.createElement('button');
  shelf.id='savedList';
  shelf.type='button';
  $('theme').before(shelf);
  const readShelf=()=>{
    const saved=JSON.parse(localStorage.getItem('aibrief-saved')||'[]');
    if(!Array.isArray(saved))throw Error();
    return saved.filter(row=>typeof row?.title==='string'&&typeof row.url==='string'&&policy.url(row.url));
  };
  function refreshShelf(){
    let saved=[];
    try{saved=readShelf()}catch{}
    const urls=new Set(saved.map(x=>x.url));
    document.querySelectorAll('[data-pin]').forEach(b=>{
      const on=urls.has(originalLink(state.all[Number(b.dataset.pin)]));
      b.setAttribute('aria-pressed',String(on));
      b.title=on?t('Remove bookmark','إزالة الحفظ'):t('Save','حفظ');
      b.setAttribute('aria-label',b.title);
    });
    shelf.innerHTML=icon('save')+(urls.size?'<small>'+urls.size+'</small>':'');
    shelf.title=t('Saved','المحفوظات');
    shelf.setAttribute('aria-label',shelf.title);
  }
  function pin(s){
    return originalLink(s)?'<button type="button" data-pin="'+state.all.indexOf(s)+'">'+icon('save')+'</button>':'';
  }
  const shelfError=()=>showDialog('saved','<h2 id="mobileDetailTitle">'+t('Device storage unavailable.','تخزين الجهاز غير متاح.')+'</h2>');
  shelf.onclick=()=>{
    try{
      const saved=readShelf();
      showDialog('saved','<h2 id="mobileDetailTitle">'+t('Saved on this device','المحفوظات على هذا الجهاز')+'</h2>'+
        (saved.length?saved.map((item,i)=>'<div class="saved-item"><a target="_blank" rel="noopener noreferrer" dir="auto" href="'+esc(policy.url(item.url))+'">'+esc(item.title)+'</a><button data-forget="'+i+'">'+t('Remove','إزالة')+'</button></div>').join(''):empty('No saved stories yet.','لا توجد مواد محفوظة.')));
    }catch{shelfError()}
  };
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-pin],[data-forget]');
    if(!b)return;
    try{
      const saved=readShelf();
      if(b.hasAttribute('data-pin')){
        const s=state.all[Number(b.dataset.pin)],url=originalLink(s);
        const i=saved.findIndex(x=>x.url===url);
        if(i<0)saved.push({url,title:title(s)});else saved.splice(i,1);
      }else{
        const link=b.parentElement.querySelector('a').href;
        const i=saved.findIndex(x=>policy.url(x.url)===link);
        if(i>=0)saved.splice(i,1);
      }
      localStorage.setItem('aibrief-saved',JSON.stringify(saved));
      refreshShelf();
      if(b.hasAttribute('data-forget'))shelf.click();
    }catch{shelfError()}
  });
  const stage=document.createElement('section');
  stage.id='spotlight';
  stage.hidden=true;
  $('workspace').prepend(stage);
  let slides=[],slide=0,startX;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=motion.matches;
  try{paused ||= localStorage.getItem('brief-playback')==='off'}catch{}
  function coverFor(s){
    const subject=title(s)+' '+s.topic;
    if(/robot|روبوت/i.test(subject))return 'robotics';
    if(/semiconductor|chip|gpu|nvidia|رقائق|معالج|شريحة/i.test(subject))return 'wafer';
    if(/cyber|security|privacy|اختراق|أمن|تشفير/i.test(subject))return 'langley';
    if(/network|fiber|اتصالات|شبكات/i.test(subject))return 'story1';
    if(/outage|incident|عطل|انقطاع/i.test(subject))return 'story3';
    if(/cloud|data cent|سحاب|مراكز البيانات/i.test(subject))return 'story0';
    if(/compute|infrastructure|بنية تحتية/i.test(subject))return 'story2';
    return ['silicon-valley','story0','story2','story3'][state.all.indexOf(s)%4]||'story0';
  }
  function advanceBrief(){
    if(paused||slides.length<2||stage.hidden||document.hidden||scrollY>20||
      stage.matches(':focus-within')||document.querySelector('dialog[open],#drop.open,#actionList:focus-within,input:focus')||
      window.getSelection()?.toString()||matchMedia('(hover:hover)').matches&&stage.querySelector('button:hover'))return;
    showSlide(slide+1);
  }
  motion.addEventListener('change',e=>{if(e.matches){paused=true;showSlide(slide)}});
  setInterval(advanceBrief,10000);
  function showSlide(index){
    if(!slides.length)return;
    slide=(index+slides.length)%slides.length;
    const s=slides[slide],focus=stage.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const label=t('Read story','اقرأ الخبر');
    stage.setAttribute('aria-label',t('Featured stories','أبرز الإشارات'));
    stage.innerHTML=`<img alt="" src="/assets/briefing/${coverFor(s)}.webp" fetchpriority="high">
      <div class="copy" aria-live="${paused?'polite':'off'}">
      <small><bdi>${esc(source(s))}</bdi> · ${esc(confidence(s))}${Number.isFinite(Date.parse(eventTime(s)))?' · '+esc(dateLabel(eventTime(s))):''}</small>
      <h2 dir="auto">${esc(short(displayTitle(s),120))}</h2>
      <p class="briefLine" dir="auto">${esc(short(summary(s)||topicName(s.topic||'AI'),125))}</p>
      <button data-key="read" data-story="${state.all.indexOf(s)}">${label} <span aria-hidden="true">${t('→','←')}</span></button> ${pin(s)}
      </div>`+(slides.length>1?`<div class="steps" dir="ltr">
      <button data-key="prev" data-step="-1" aria-label="${t('Previous','السابق')}">‹</button>
      <button data-key="pause" aria-label="${paused?t('Play briefing','تشغيل الموجز'):t('Pause briefing','إيقاف الموجز')}" aria-pressed="${paused}">${paused?'▶':'Ⅱ'}</button>
      ${slides.slice(Math.max(0,Math.min(slide-2,slides.length-5)),Math.max(5,Math.min(slide+3,slides.length))).map((item)=>{const i=slides.indexOf(item);return `<button data-key="${i}" data-slide="${i}" aria-label="${t('Story ','إشارة ')}${i+1}" aria-pressed="${i===slide}"></button>`}).join('')}
      <button data-key="next" data-step="1" aria-label="${t('Next','التالي')}">›</button></div>`:'');
    refreshShelf();
    if(focus)stage.querySelector('[data-key="'+focus+'"]')?.focus({preventScroll:true});
  }
  stage.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.dataset.key==='pause'){
      paused=!paused;
      try{localStorage.setItem('brief-playback',paused?'off':'on')}catch{}
      showSlide(slide);
      if(!paused)stage.querySelector('[data-key="pause"]').blur();
      return;
    }
    if(!b&&!window.getSelection()?.toString())select(state.all.indexOf(slides[slide]));
    if(b?.hasAttribute('data-step')){showSlide(slide+Number(b.dataset.step));render()}
    if(b?.hasAttribute('data-slide')){showSlide(Number(b.dataset.slide));render()}
  };
  stage.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
  stage.addEventListener('touchend',e=>{
    const delta=startX-e.changedTouches[0].clientX;
    if(Math.abs(delta)>60){showSlide(slide+Math.sign(delta));render()}
  },{passive:true});
  function renderStage(featured){
    const last=slides[slide];
    slides=[];
    if(!onlyX100){
      // Prefer localized headlines and distinct covers without sorting or mutating the feed.
      const local=featured.filter(s=>/[ء-ي]/.test(title(s))===(state.language==='ar'));
      const covers=new Set();
      for(const s of [...local,...featured]){
        if(!covers.has(coverFor(s))){slides.push(s);covers.add(coverFor(s))}
        if(slides.length===5)break;
      }
      slides=[...new Set([...slides,...local,...featured])];
    }
    stage.hidden=!slides.length;
    if(stage.hidden)stage.replaceChildren();
    else showSlide(Math.max(0,slides.indexOf(last)));
    document.querySelector('.city').href='/about/?lang='+state.language;
    $('todayLabel').textContent=new Intl.DateTimeFormat(t('en-GB','ar-SA-u-ca-gregory'),{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Riyadh'}).format(new Date());
  }
  function search(value){state.limit=6;state.query=value;render()}
  const paintLiquid=root.mountLiquid({search,state,t,apply,onlyX100,load,confidence,reset(){
    state.topic=state.query=$('search').value='';state.rawSource='all';state.limit=6;commitFilter(false);
  }});
  function render() {
    dismissPreview();
    paintLiquid();
    const filtered=state.all.filter(s=>matches(s,'',state.topic,state.query) && (state.rawSource!=='x'||isX(s)));
    const actions=filtered.filter(actionable).sort((a,b)=>Number(b.action_score||b.score)-Number(a.action_score||a.score));
    const ranked=onlyX100?[...filtered].sort((a,b)=>Date.parse(b.x100.published)-Date.parse(a.x100.published)):[...filtered].sort((a,b)=>Number(b.score||0)-Number(a.score||0));
    $('signalTotal').textContent=state.all.length;
    $('actionCount').textContent=state.all.filter(actionable).length;
    $('updatedTime').textContent=time(state.generated);
    $('updatedDate').textContent=t('Last briefing · ','آخر إحاطة · ')+dateLabel(state.generated)+' AST';
    $('actionStatus').textContent=actions.length+' '+t('items require attention','إشارات تستدعي الانتباه')+' · '+filtered.length+' '+t('total signals','إشارة ضمن النتائج');
    renderStage(ranked);
    const featured=onlyX100?ranked:[...new Set([...actions,...ranked])].filter(s=>s!==slides[slide]).slice(0,state.limit);
    $('actionList').innerHTML=(!filtered.length?empty():'')+featured.map(s=>onlyX100?`<article class="story">${pin(s)}<img class="illustration" loading="lazy" alt="" src="/assets/fq/${art(s)}.webp"><div class="story-body"><div class="story-meta"><span>${esc(source(s))} / ${esc(topicName(s.topic||'AI'))}</span><time>${time(eventTime(s))}</time></div><h3 dir="auto">${esc(short(displayTitle(s),145))}</h3><p dir="auto">${esc(short(summary(s),190))}</p><div class="chips"><span class="chip ${actionable(s)?'red':''}">${t(actionable(s)?'Action required':'Review',actionable(s)?'يتطلب إجراءً':'للمراجعة')}</span><span class="chip">${t('Reviewed evidence','أدلة مراجعة')} ${reviewedCount(s)}</span><span class="chip teal">${esc(confidence(s))}</span><button type="button" class="read" data-story="${state.all.indexOf(s)}">${t('Read briefing →','قراءة الإحاطة ←')}</button></div></div></article>`:
      `<article class="story">${pin(s)}<img hidden alt="" loading="lazy" src="/assets/fq/${art(s)}.webp">
        <div class="story-body"><div class="story-meta" hidden><span>${esc(source(s))}</span></div>
        <h3><button class="read" type="button" data-story="${state.all.indexOf(s)}"><bdi>${esc(short(displayTitle(s),145))}</bdi>${symbol('M15 6l-6 6 6 6')}</button></h3></div></article>`).join('');
    refreshShelf();
    const latest=[...filtered].sort((a,b)=>(Date.parse(eventTime(b))||0)-(Date.parse(eventTime(a))||0));
    const tickerSignals=Object.hasOwn(worldTopics,state.topic)?latest:latest.slice(0,12);
    const headline=s=>s.x100&&state.language==='ar'?s.x100.summary_ar+' · @'+s.x100.author:title(s);
    const tickerItem=(s,duplicate=false)=>`<button class="signal-row" type="button" data-story="${state.all.indexOf(s)}"${duplicate?' tabindex="-1" aria-hidden="true"':''}><i class="dot"></i><span class="signal-copy"><span class="headline" dir="auto" title="${esc(headline(s))}">${esc(headline(s))}</span><span class="signal-meta"><strong>${esc(source(s))}</strong><time>${time(eventTime(s))}</time></span></span><span class="signal-arrow" aria-hidden="true">→</span></button>`;
    const tickerGroup=tickerSignals.map(s=>tickerItem(s)).join('');
    const tickerClone=tickerSignals.map(s=>tickerItem(s,true)).join('');
    const copy='<div class="ticker-group" aria-hidden="true">'+tickerClone+'</div>';
    const repeats=Math.max(1,Math.ceil(innerWidth/(Math.max(1,tickerSignals.length)*430)));
    $('latestList').innerHTML=tickerSignals.length?`<div class="ticker-track${state.tickerPaused?' paused':''}"><div class="ticker-group">${tickerGroup}</div>${copy.repeat(2*repeats-1)}</div>`:empty();
    $('latestCount').textContent=t(`${tickerSignals.length} live signals`,`عدد الإشارات المباشرة ${tickerSignals.length}`);
    tickerControl();
    $('securityList').innerHTML=filtered.filter(s=>matches(s,'','Cybersecurity')).slice(0,2).map(compact).join('')||empty();
    $('modelsList').innerHTML=filtered.filter(s=>matches(s,'','ArabicLocal')).slice(0,2).map(compact).join('')||empty();
    $('researchList').innerHTML=filtered.filter(s=>matches(s,'','Research')).slice(0,2).map(compact).join('')||empty();
    $('filterbar').hidden=!(state.topic||state.query||state.rawSource==='x');
    $('filterLabel').textContent=[state.topic?topicName(state.topic):'',state.query,state.rawSource==='x'?'X':''].filter(Boolean).join(' · ')+` (${filtered.length})`;
    const age=Date.now()-Date.parse(state.generated);
    const old=!Number.isFinite(age)||age< -600000||age>48*3600000||state.late;
    $('snapshotStatus').textContent=state.failed.length?t('Some feeds unavailable','بعض المصادر غير متاحة'):old?t('Older snapshot · '+dateLabel(state.generated),'نسخة قديمة · '+dateLabel(state.generated)):t('Briefing updated · '+dateLabel(state.generated),'آخر تحديث للإحاطة · '+dateLabel(state.generated));
    if(old&&!state.failed.length)$('snapshotStatus').textContent=t('Some updates are overdue or undated','بعض التحديثات متأخرة أو بلا تاريخ');
    if(state.saved?.length){
      const dates=state.saved.map(([key,stamp])=>(key==='World'?t('World','الأخبار العالمية'):key)+' '+dateLabel(stamp)+' '+time(stamp));
      $('snapshotStatus').textContent=t('Saved data · ','بيانات محفوظة · ')+dates.join(' · ')+(state.failed.length?t(' · Partial feed',' · بعض المصادر غير متاحة'):'');
      $('latestCount').textContent=t(tickerSignals.length+' signals including saved data','عدد الإشارات مع البيانات المحفوظة '+tickerSignals.length);
    }
    renderOverview(filtered);
    const status=!state.ready?'loading':!state.all.length&&state.failed.length?'error':!filtered.length?'empty':state.saved?.length?'saved':state.failed.length?'partial':old?'stale':'ready';
    $('feedState').dataset.state=status;
    if(state.lastStatus!==status){
      state.lastStatus=status;
      document.dispatchEvent(new CustomEvent('aibrief:feed',{detail:{status}}));
    }
    $('retry').hidden=['loading','ready'].includes(status);
    if(status==='loading'||status==='error'||status==='empty'){
      const message=status==='loading'?t('Loading sources…','جارٍ تحميل المصادر…'):status==='error'?t('Feeds unavailable. Retrying automatically.','تعذّر الاتصال بالمصادر. ستتم إعادة المحاولة تلقائيًا.'):t('No matching signals.','لا توجد إشارات مطابقة.');
      $('snapshotStatus').textContent=message;
      $('actionList').innerHTML=empty(message,message);
      $('latestList').textContent=message;
      $('actionStatus').textContent='';
      if(status!=='empty')for(const k of ['modelsList','securityList','researchList'])$(k).textContent=message;
    }
    if(onlyX100)digestView();
    if(state.selected!==null&&!filtered.includes(state.all[state.selected]))state.selected=filtered.length?state.all.indexOf(filtered[0]):null;
    if(state.selected===null&&filtered.length)state.selected=state.all.indexOf(filtered[0]);
    if(state.selected===null){
      $('detailContent').textContent=$('snapshotStatus').textContent;
      if($('detailDialog').open&&$('detailDialog').dataset.kind==='story')$('detailDialog').close();
    }
    if(state.selected!==null)renderDetails(state.all[state.selected]);
  }
  function showDialog(kind,html){
    dismissPreview();
    const dialog=$('detailDialog');
    dialog.dataset.kind=kind;
    $('mobileDetailContent').innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('.close-dialog').focus({preventScroll:true});
  }
  function inspectMetric(key){
    const now=Date.now(),hosts=new Set();
    const rows=state.all.filter(s=>{
      if(key==='actionCount')return actionable(s);
      if(key==='verified')return policy.status(s)==='verified';
      if(key==='recentCount'){
        const age=now-Date.parse(eventTime(s));
        return age>=0&&age<86400000;
      }
      if(key==='domains'){
        const link=originalLink(s);
        if(!link)return false;
        const host=new URL(link).hostname;
        if(hosts.has(host))return false;
        hosts.add(host);
      }
      return true;
    });
    const heading=$(key).previousElementSibling.textContent;
    const items=rows.map(s=>'<button class="compact-story" type="button" data-story="'+state.all.indexOf(s)+'">'+
      '<small dir="auto">'+esc(key==='domains'?new URL(originalLink(s)).hostname:source(s))+'</small><span dir="auto">'+esc(title(s))+'</span></button>');
    showDialog('metric','<h2 id="mobileDetailTitle">'+esc(heading)+'</h2>'+
      (items.join('')||empty('No entries in this snapshot.','لا توجد مواد ضمن هذا التصنيف في النسخة الحالية.')+'<p>'+esc($('snapshotStatus').textContent)+'</p>'));
  }
  for(const key of ['actionCount','signalTotal','domains','verified','updatedTime','recentCount']){
    const value=$(key),label=value.previousElementSibling;
    label.id ||= key+'Label';
    const button=document.createElement('button');
    button.type='button';button.dataset.metric=key;
    button.setAttribute('aria-labelledby',label.id+' '+key);
    value.parentElement.append(button);
  }
  // The reader uses the filtered story already on the page. No source fetch on hover.
  function reportBody(s){
    const intro=String(summary(s)||'').trim();
    const text=[s.content,s.text,s.reason].filter(x=>typeof x==='string'&&x.trim()).sort((a,b)=>b.length-a.length)[0]?.trim();
    const paragraph=x=>'<p dir="auto" class="report-text">'+esc(x)+'</p>';
    const full=text&&text!==title(s)&&!intro.includes(text);
    return (intro&&!(full&&text.startsWith(intro))?paragraph(intro):'')+(full?paragraph(text):'');
  }
  const preview=document.createElement('aside');
  preview.id='newsPreview';preview.hidden=true;preview.setAttribute('aria-labelledby','previewHeading');
  document.body.append(preview);
  let origin=null,activeIndex=null,openTimer,leaveTimer;
  function dismissPreview(){
    clearTimeout(openTimer);clearTimeout(leaveTimer);
    origin=null;activeIndex=null;preview.hidden=true;preview.replaceChildren();
  }
  function revealPreview(node,index,x,y){
    const story=state.all[index];
    if(!story||!node.isConnected||!node.matches(':hover')||document.querySelector('dialog[open]')||document.documentElement.matches('.sideOpen,.dropOpen'))return;
    origin=node;activeIndex=index;
    const closeLabel=t('Close preview','إغلاق المعاينة');
    preview.innerHTML='<div class="previewTools"><button type="button" data-close aria-label="'+closeLabel+'">×</button><button type="button" data-expand>'+t('Open details','توسيع الخبر')+'</button></div><div class="previewContent">'+detailMarkup(story)+'</div>';
    preview.querySelector('h2').id='previewHeading';
    preview.hidden=false;
    const gap=12,bottom=innerHeight-64,room=bottom-2*gap;
    preview.style.maxHeight=Math.min(620,room)+'px';
    const w=preview.offsetWidth;
    const left=x+w+26<innerWidth?x+14:x-w-14;
    preview.style.left=Math.min(innerWidth-w-gap,Math.max(gap,left))+'px';
    if(left<gap){
      const below=y<bottom/2;
      preview.style.maxHeight=Math.max(80,(below?bottom-y:Math.min(y,bottom))-28)+'px';
      preview.style.top=(below?y+12:Math.min(y,bottom)-preview.offsetHeight-12)+'px';
    }else preview.style.top=Math.max(gap,Math.min(bottom-preview.offsetHeight-gap,y-90))+'px';
    preview.scrollTop=0;
  }
  function scheduleClose(){
    clearTimeout(openTimer);clearTimeout(leaveTimer);
    leaveTimer=setTimeout(()=>{if(!preview.matches(':hover,:focus-within'))dismissPreview()},350);
  }
  const triggers='#home .story,#home #spotlight,#home .signal-row,#home .compact-story[data-story]';
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||e.buttons||!matchMedia('(any-hover:hover)').matches)return;
    if(preview.contains(e.target)){clearTimeout(leaveTimer);clearTimeout(openTimer);return}
    const node=e.target.closest(triggers);
    if(!node||e.target.closest('[data-pin],.steps'))return;
    clearTimeout(leaveTimer);clearTimeout(openTimer);
    if(origin===node)return;
    if(origin) dismissPreview();
    const button=node.matches('[data-story]')?node:node.querySelector('[data-story]');
    if(!button)return;
    const index=Number(button.dataset.story);
    openTimer=setTimeout(()=>revealPreview(node,index,e.clientX,e.clientY),160);
  });
  document.addEventListener('pointerout',e=>{
    const node=e.target.closest(triggers+',#newsPreview');
    if(node&&(!e.relatedTarget||!node.contains(e.relatedTarget)))scheduleClose();
  });
  preview.addEventListener('click',e=>{
    if(e.target.closest('[data-close]'))dismissPreview();
    else if(e.target.closest('[data-expand]'))select(activeIndex);

  });
  document.addEventListener('pointerdown',e=>{if(!preview.contains(e.target))dismissPreview()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissPreview()});
  window.addEventListener('resize',dismissPreview);
  window.addEventListener('scroll',()=>{if(origin)dismissPreview()},{passive:true});
  function detailMarkup(s,mobile=false) {
    const records=Array.isArray(s.evidence)?s.evidence:[];
    const refs=records.length?records: [{original_url:originalLink(s),confirmation_state:'unverified'}];
    const links=refs.filter(e=>policy.url(e.original_url)).map(e=>`<a href="${esc(policy.url(e.original_url))}" target="_blank" rel="noopener noreferrer">${esc(new URL(policy.url(e.original_url)).hostname)} ${icon('open')}<small>${e.confirmation_state==='reviewed_support'?t('Reviewed support','دعم مراجَع'):t('Source link · not independently confirmed','رابط مصدر · غير مؤكد بصورة مستقلة')}</small></a>`).join('');
    return `<span class="chip ${actionable(s)?'red':'teal'}">${esc(confidence(s))}</span><h2 ${mobile?'id="mobileDetailTitle"':''} dir="auto">${esc(title(s))}</h2><div class="detail-meta">${time(eventTime(s))} · ${dateLabel(eventTime(s))}<br>${esc(source(s))} / ${esc(topicName(s.topic||'AI'))}<br>${fresh(s)?t('Within 48 hours','خلال ٤٨ ساعة'):t('Older or unknown event date','تاريخ الحدث قديم أو غير معروف')}</div><div class="detail-block"><h3>${t('Event / source report','الحدث / رواية المصدر')}</h3>${reportBody(s)}</div><div class="detail-block"><h3>${t('Why it matters','الأثر')}</h3><p dir="auto">${esc(s.impact||s.why_it_matters||t('Impact has not been assessed independently.','لم يُقيّم الأثر بصورة مستقلة.'))}</p></div><div class="detail-block"><h3>${t('Action','الإجراء')}</h3><p dir="auto">${esc(s.recommended_action||s.action||t(actionable(s)?'Review the evidence and assess applicability.':'Monitor the original source; seek independent confirmation before acting.',actionable(s)?'راجع الأدلة وقيّم مدى انطباقها.':'تابع المصدر الأصلي واطلب تأكيدًا مستقلًا قبل اتخاذ إجراء.'))}</p></div><div class="detail-block"><h3>${t('Evidence','الأدلة')} <span class="chip">${reviewedCount(s)} ${t('reviewed sources','مصادر مراجعة')}</span></h3><div class="evidence-list">${links||empty('No original source available.','المصدر الأصلي غير متاح.')}</div></div><div class="detail-block chips"><span class="chip teal">${esc(confidence(s))}</span><span class="chip">${t('Relevance score','درجة الأهمية')} ${Number(s.score||0)}</span></div>${originalLink(s)?`<div class="detail-actions"><a class="primary" href="${esc(originalLink(s))}" target="_blank" rel="noopener noreferrer">${t('Open source','فتح المصدر')} ${icon('open')}</a><button type="button" data-share>${icon('share')} ${t('Share','مشاركة')}</button><button type="button" data-save>${icon('save')} ${t('Save','حفظ')}</button></div>`:""}<p class="status-message" role="status"></p>`;
  }
  function renderDetails(s) {if(!s)return;$('detailContent').innerHTML=detailMarkup(s);if($('detailDialog').open&&$('detailDialog').dataset.kind==='story')$('mobileDetailContent').innerHTML=detailMarkup(s,true);}
  function select(index) {
    if(!state.all[index])return;state.selected=index;renderDetails(state.all[index]);
    $('workspace').classList.remove('inspector-closed');
    showDialog('story',detailMarkup(state.all[index],true));
  }
  function language(value) {
    document.querySelectorAll('[data-i18n="system"],[data-i18n="systemStatus"]').forEach(a=>a.href='system/?lang='+value);
    if(document.documentElement.dir!==(value==='ar'?'rtl':'ltr'))document.documentElement.dir=value==='ar'?'rtl':'ltr';
    state.language=value;document.documentElement.lang=value;document.body.dir=value==='ar'?'rtl':'ltr';
    $('theme').setAttribute('aria-label',t('Dark mode','الوضع الداكن'));
    document.title=t('AIbrief · AI and technology','إحاطة · الذكاء الاصطناعي والتقنية');
    $('inspector').setAttribute('aria-label',t('Signal details','تفاصيل الإشارة'));
    document.querySelectorAll('#closeInspector,.close-dialog').forEach(b=>b.setAttribute('aria-label',t('Close details','إغلاق التفاصيل')));
    original.forEach((copy,e)=>e.innerHTML=value==='ar'?(i18n[e.dataset.i18n]||copy):copy);
    document.querySelectorAll('[data-language]').forEach(b=>{b.classList.toggle('active',b.dataset.language===value);b.setAttribute('aria-pressed',String(b.dataset.language===value));});
    $('search').placeholder=t('Search AIbrief...','ابحث في إحاطة...');$('search').setAttribute('aria-label',t('Search intelligence','ابحث في الإحاطة'));
    menu();render();
  }
  function closeMenus(){document.querySelectorAll('details[open]:not(#readerStats)').forEach(d=>d.open=false);}
  document.addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if(!b&&e.target.closest('.story')&&!window.getSelection()?.toString())select(Number(e.target.closest('.story').querySelector('[data-story]').dataset.story));
    if(b?.hasAttribute('data-sources'))inspectMetric('domains');
    if(b?.dataset.metric==='updatedTime')location.assign('system/?lang='+state.language);
    else if(b?.dataset.metric)inspectMetric(b.dataset.metric);
    if(b?.hasAttribute('data-reset'))state.limit=6;
    if(b?.dataset.topic)apply('topic',b.dataset.topic);
    if(b?.hasAttribute('data-reset')){state.topic='';state.query='';state.rawSource='all';$('search').value='';commitFilter();}
    if(b?.hasAttribute('data-methodology')||b?.hasAttribute('data-about')){const method=b.hasAttribute('data-methodology');showDialog('info',`<h2 id="mobileDetailTitle">${method?t('Methodology','المنهجية'):t('About AIbrief','حول إحاطة')}</h2><p>${method?t('Single-source claims remain unverified. Corroborated claims require reviewed independent sources. Verified claims also require a primary source. Relevance scores do not measure truth. Counts represent unique records in the current snapshot.','الادعاءات أحادية المصدر تبقى غير مؤكدة. الدعم يحتاج مصادر مستقلة مراجعة، والتأكيد يحتاج أيضًا مصدرًا أوليًا. درجة الأهمية لا تقيس صحة الادعاء. الأعداد تمثل السجلات الفريدة في النسخة الحالية.'):t('AIbrief brings together public-source intelligence from Saudi Arabia, the United States and the world. Open any signal to inspect its original source and evidence.','تجمع إحاطة إشارات المصادر العامة من السعودية والولايات المتحدة والعالم. افتح أي إشارة لمراجعة المصدر الأصلي والأدلة.')}</p>`);}
    if(b?.dataset.language)language(b.dataset.language);
    if(b?.hasAttribute('data-story'))select(Number(b.dataset.story));
    if(b?.hasAttribute('data-save')){try{const saved=JSON.parse(localStorage.getItem('aibrief-saved')||'[]');const s=state.all[preview.contains(b)?activeIndex:state.selected];const url=originalLink(s);if(!saved.some(x=>x.url===url))saved.push({url,title:title(s)});localStorage.setItem('aibrief-saved',JSON.stringify(saved));refreshShelf();b.closest('.detail-actions').nextElementSibling.textContent=t('Saved on this device.','حُفظ على هذا الجهاز.');}catch{b.closest('.detail-actions').nextElementSibling.textContent=t('Device storage unavailable.','تخزين الجهاز غير متاح.');}}
    if(b?.hasAttribute('data-share')){const s=state.all[preview.contains(b)?activeIndex:state.selected],url=originalLink(s);try{await navigator.clipboard.writeText(url);b.closest('.detail-actions').nextElementSibling.textContent=t('Source link copied.','تم نسخ رابط المصدر.');}catch{b.closest('.detail-actions').nextElementSibling.textContent=t('Use Open source to share the original link.','استخدم فتح المصدر لمشاركة الرابط الأصلي.');}}
    if(!e.target.closest('details'))closeMenus();
  });
  document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('details').forEach(other=>{if(other!==d)other.open=false;});}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('search').focus();}});
  if(!root.ihataGlass)$('search').addEventListener('input',e=>search(e.target.value));
  function tickerControl(){
    const track=$('latestList').querySelector('.ticker-track');
    track?.classList.toggle('paused',state.tickerPaused);
    if(track){
      track.style.animationDuration=Math.max(6,track.offsetWidth/104)+'s';
      if(!state.tickerPaused)$('latestList').scrollLeft=0;
    }
    $('viewAll').disabled=!track;
    $('viewAll').textContent=state.tickerPaused?t('Resume','تشغيل'):t('Pause','إيقاف');
    $('viewAll').setAttribute('aria-pressed',String(state.tickerPaused));
  }
  $('viewAll').addEventListener('click',()=>{state.tickerPaused=!state.tickerPaused;tickerControl();});
  root.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{
    if(e.matches){state.tickerPaused=true;tickerControl()}
  });
  $('closeInspector').addEventListener('click',()=>$('workspace').classList.add('inspector-closed'));
  $('detailDialog').querySelector('.close-dialog').addEventListener('click',()=>$('detailDialog').close());
  let loading=false;
  let initialScroll=true;
  async function load(){
    if(loading)return;
    loading=true;
    $('workspace').setAttribute('aria-busy','true');
    $('retry').disabled=true;
    try{
      const [main,x,world]=await Promise.all([readFeed('data/signals.json','signals'),onlyX100?null:readFeed('data/breaking_status.json','feed'),onlyX100?null:readFeed('data/world.json','stories')]);
      const previous=state.all[state.selected]?.url;
      state.ready=true;state.failed=[];state.saved=[];
      state.late=!onlyX100&&[world,x].some(feed=>feed?.stamp&&Date.now()-Date.parse(feed.stamp)>86400000);
      for(const [name,data] of [['AIbrief',main],['X',x],['World',world]]){
        if(onlyX100&&name!=='AIbrief')continue;
        if(!data)state.failed.push(name);
        else if(data.saved)state.saved.push([name,data.stamp]);
      }
      state.main=x100Rows(main?.rows||[],main?.x100,onlyX100);
      state.archiveDay=null;
      state.scan=main?.stamp;
      state.batchFailures=Number(main?.x100?.failed)||0;
      const today=new Date(Date.now()+10800000).toISOString().slice(0,10);
      state.outdated=main?.x100?.day && main.x100.day<today;
      if(onlyX100&&!state.main.length){
        const last=await readFeed('data/x100-last.json','signals','x100-archive');
        const candidates=[main,last].filter(d=>d?.x100?.day<=today&&Date.parse(d.stamp)<=Date.now())
          .sort((a,b)=>Date.parse(b.stamp)-Date.parse(a.stamp));
        for(const data of candidates){
          const rows=x100Rows(data.rows,data.x100,true,Date.parse(data.stamp));
          if(!rows.length)continue;
          state.main=rows;
          state.archiveDay=data.x100.day;
          state.archiveStamp=data.stamp;
          state.late=true;
          break;
        }
      }
      state.x=onlyX100?[]:x?.rows||[];
      state.generated=state.archiveDay?state.archiveStamp:main?.stamp||x?.stamp||world?.stamp;state.xGenerated=x?.stamp;
      state.all=main?.saved&&!x?.saved?policy.combine(state.x,state.main):policy.combine(state.main,state.x);

      if(world?.rows)state.all=policy.combine(state.all,world.rows.filter(s=>s.world&&Object.hasOwn(worldTopics,s.topic)&&Date.parse(eventTime(s))<=Date.now()));
      const visible=state.all.filter(s=>matches(s,'',state.topic,state.query)&&(state.rawSource!=='x'||isX(s)));
      const current=visible.find(s=>s.url===previous)||[...visible].sort((a,b)=>b.score-a.score)[0];
      state.selected=current?state.all.indexOf(current):null;
      menu();render();
      if(initialScroll&&!location.hash&&!onlyX100&&(state.topic||state.rawSource==='x'))showResults();
      initialScroll=false;
    }finally{
      loading=false;$('retry').disabled=false;
      $('workspace').setAttribute('aria-busy','false');
    }
  }
  $('retry').onclick=load;
  $('more').onclick=()=>{const index=state.limit;state.limit+=6;render();const next=$('actionList').children[index];next?.querySelector('.read').focus({preventScroll:true});next?.scrollIntoView({block:'center'})};
  $('theme').onclick=()=>{
    const dark=document.documentElement.dataset.theme!=='dark';
    document.documentElement.dataset.theme=dark?'dark':'light';
    $('theme').setAttribute('aria-pressed',String(dark));
    try{localStorage.setItem('brief-theme',dark?'dark':'light')}catch{}
  };
  try{if((localStorage.getItem('brief-theme')||'dark')==='dark')$('theme').click()}catch{}
  if(onlyX100)document.body.classList.add('digest-view');
  language(new URLSearchParams(location.search).get('lang')!=='en'?'ar':'en');
  load();
  setInterval(()=>{if(!document.hidden)load();},300000);
  root.addEventListener('online',load);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});
})(typeof window!=='undefined'?window:globalThis);
