/* Plain text only. Renderers escape the result and retain the original link. */
(function(root){
 const bulletin={
  title:'أنثروبيك تزيل فحصًا للأجهزة من تطبيق كلود بعد تساؤلات حول الخصوصية',
  title_en:'Anthropic removes a device check from Claude Desktop after privacy concerns',
  source:'The Next Web',url:'https://thenextweb.com/news/claude-desktop-hidden-device-check-umber-finch-anthropic',
  sourcePublishedAt:'2026-12-28T09:24:00Z',world:true,topic:'AIIssues',status:'unverified',score:35,
  content:'Claude Desktop · Umber Finch · LuminaBench · device privacy',
  brief_ar:'قال آدي عثماني من أنثروبيك إن الشركة اختبرت فحصًا لرصد إعادة بيع الحسابات، وإنه لم يقرأ المحادثات. لم توضّح ما جمعته فعليًا. أظهر تحليل وحدة Umber Finch قدرتها على فحص معرّفات الجهاز وحالة برامج الحماية وعدّ ضغطات المفاتيح وحركات الفأرة. لا تثبت هذه القدرات إرسال كل تلك البيانات من أجهزة المستخدمين.',
  brief_en:'Anthropic’s Addy Osmani said the test targeted account reselling and did not read chats. What was collected remains unclear. Researchers found that Umber Finch could inspect device identifiers, antivirus status and counts of keyboard and mouse events. The analysis does not establish which data left users’ devices.',
  evidence:[{original_url:'https://x.com/LuminaBench/status/2137338478006243753'},{original_url:'https://x.com/addyosmani/status/2137276318526148657'}]
 }
 // Published on 27 December. Keep these reader picks within the normal model freshness window.
 const picks=[
  {
    "title": "Outlier-Ai/Outlier-Quick-26B-MLX-4bit",
    "url": "https://huggingface.co/Outlier-Ai/Outlier-Quick-26B-MLX-4bit",
    "topic": "ArabicLocal",
    "source": "Hugging Face Models",
    "content": "Safetensors Eval-tag license:apache-2.0",
    "sourcePublishedAt": "2026-12-27T01:47:33+00:00",
    "world": true,
    "status": "unverified",
    "score": 35
  },
  {
    "title": "loay/pg-ocr-multilingual-v1",
    "url": "https://huggingface.co/loay/pg-ocr-multilingual-v1",
    "topic": "ArabicOCR",
    "source": "Hugging Face Models",
    "content": "ONNX CPU license:apache-2.0",
    "sourcePublishedAt": "2026-12-26T21:10:40+00:00",
    "world": true,
    "status": "unverified",
    "score": 35
  },
  {
    "title": "loay/pg-ocr-arabic-v1",
    "url": "https://huggingface.co/loay/pg-ocr-arabic-v1",
    "topic": "ArabicOCR",
    "source": "Hugging Face Models",
    "content": "ONNX CPU license:apache-2.0",
    "sourcePublishedAt": "2026-12-26T21:10:30+00:00",
    "world": true,
    "status": "unverified",
    "score": 35
  }
]
 const whatsapp={
  url:'https://symbolic.software/blog/2026-12-30-whatsapp/',source:'Symbolic Software',
  world:true,topic:'E2EE',status:'unverified',score:35,
  title:'باحثون يرصدون ١٩٨ حقلًا لتحليل محادثة واحدة في واتساب على ماك',
  title_en:'WhatsApp for Mac has 198 analytics fields for a single chat',
  content:'WhatsApp metadata collection · واتساب · البيانات الوصفية',
  brief_ar:'وجد باحثو Symbolic Software في واتساب على ماك أن التطبيق يستطيع تسجيل بدء كتابة الرد ومسحه دون حفظ الكلمات في هذين الحدثين. لم يتأكد الباحثون من وصولهما إلى خوادم واتساب. وفي سجل منفصل، يمكن قياس شدة الصوت وضوضاء الخلفية وعدد مرات إيقاف التسجيل مؤقتًا. تعرض خريطة التقرير الحقول التي فحصها الفريق في الإصدار 27.1.19.',
  brief_en:'Symbolic Software found that WhatsApp for Mac can log when a reply starts and when the text box is cleared. Neither event included the words typed. Researchers could not confirm that either event reached WhatsApp servers. A separate record can capture speech volume, background noise and pauses. The report maps the fields examined in version 27.1.19.'
 }
 function include(rows,now){
  if(!rows.length)return []
  const eventUrl='https://events.ccc.de/congress/2026/hub/en/event/40c3-3427-gpwn-exploiting-isp-infrastructure-over-fiber-telecom-drive-bys-and-wiretapping-the-neighborhood/'
  const talk=rows.find(r=>r.url===eventUrl&&r.source==='40C3')
  rows=rows.filter(r=>r.url!==eventUrl)
  const ageMs=now-Date.parse(talk?.sourcePublishedAt)
  if(talk&&ageMs>=0&&ageMs<=7*86400000){
   rows.unshift({...talk,
    title:'كيف انكشفت مكالمات غير مشفّرة على شبكة ألياف مشتركة؟',
    title_en:'How a shared fiber network exposed unencrypted calls',
    content:'GPWN · GPON · 40C3 · VoIP · DNS · OLT · أمن الألياف الضوئية',
    brief_ar:'بمعدات كلفتها نحو ١٠٠ دولار، عرض باحثان في مؤتمر 40C3 كيف أمكن رصد أسماء نطاقات وسماع مكالمات إنترنت غير مشفّرة على شبكة ألياف مشتركة. وأظهرا إمكان تنفيذ أوامر عن بُعد على جهاز لدى مزوّد الخدمة عبر وصلة الألياف. يتوقف الخطر على طراز الجهاز وإعدادات الشبكة والتشفير. لا تعني رؤية اسم النطاق قراءة محتوى صفحات HTTPS.',
    brief_en:'Using about $100 in equipment, two researchers at 40C3 demonstrated how unencrypted DNS queries and voice calls could be exposed on a shared fiber network. They also demonstrated remote code execution on an optical line terminal at the provider. Exposure depends on the equipment, configuration and encryption. A domain name does not reveal the contents of an HTTPS page.',
    evidence:[{original_url:'https://www.itu.int/rec/T-REC-G.Sup81',publisher:'ITU-T · G.Sup81'}]
   })
  }
  const original=rows.find(r=>r.url===whatsapp.url)
  const published=original?.sourcePublishedAt
  const elapsed=now-Date.parse(published)
  rows=rows.filter(r=>r.url!==whatsapp.url)
  if(original&&elapsed>=0&&elapsed<=7*86400000){
   const same=r=>/whatsapp.s metadata collection undermines end.to.end encryption|whatsapp can track profile visits, declined calls and typing activity/i.test(r.title)
   const evidence=[...(original.evidence||[]),...rows.filter(same).map(r=>({original_url:r.url,publisher:r.source}))]
   rows=[{...original,...whatsapp,evidence},...rows.filter(r=>!same(r))]
  }
  const urls=new Set(rows.map(r=>r.url))
  const items=rows.concat(picks.filter(r=>!urls.has(r.url)&&now>=Date.parse(r.sourcePublishedAt)&&now-Date.parse(r.sourcePublishedAt)<=30*86400000))
  const age=now-Date.parse(bulletin.sourcePublishedAt)
  const others=items.filter(r=>r.url!==bulletin.url||r.content!==bulletin.content)
  if(age<0||age>7*86400000)return others
  const related=r=>r.topic==='AIIssues'&&/umber[- ]finch|claude resellers.*privacy|claude desktop.*(?:device[- ](?:check|scanning)|telemetry test)|hidden check in claude desktop/i.test(r.title)
  const reports=others.filter(related)
  const evidence=[...bulletin.evidence,...reports.map(r=>({original_url:r.url,publisher:r.source}))]
  const story={...bulletin,evidence,trending:reports.some(r=>r.trending)}
  return [story,...others.filter(r=>r.url!==bulletin.url&&!related(r))]
 }
 const topics={
  AIIssues:['خصوصية أدوات الذكاء الاصطناعي وسلامتها','AI privacy and safety'],
  AIReleases:['إصدارات الذكاء الاصطناعي','AI releases'],
  Signal:['تطبيق سيغنال','Signal'],Messaging:['تطبيقات المراسلة','Messaging'],
  Banking:['استمرارية الخدمات المصرفية','Banking availability'],
  Critical:['أمن البنية التحتية','Infrastructure security'],
  ArabicOCR:['استخراج النص من المستندات','Document recognition'],
  ArabicLocal:['تشغيل النماذج محليًا','Local models'],
  AINews:['الذكاء الاصطناعي','AI'],E2EE:['خصوصية المراسلات','Messaging privacy']
 }
 function describe(s,en){
  const pick=(ar,english)=>en?english:ar
  const clean=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim():''
  const id=clean(s.title)||clean(s.text)||clean(s.content)||clean(s.reason)
  const src=clean(s.source)
  const name=id.split('/').pop()
  let title=en&&s.title_en?clean(s.title_en):id
  const details=[en?s.brief_en:s.x100?.summary_ar||s.brief_ar,s.description,s.content,s.text,s.reason,s.reach?.excerpt]
   .map(clean).map(v=>v.replace(/^(?:العنوان|ملخص قائم على القواعد|موجز استخباري|يجز استخباري|إيجاز استخباري مفتوح المصدر|تحليل مستودع المشروع|OSINT Brief|Summary|ملخص|المحتوى|الملخص)\s*:\s*/i,''))
   .map(v=>v.startsWith(id)?v.slice(id.length).replace(/^[-–—: ·]+/,''):v)
   .filter(v=>v&&v!==src&&v!==id.split(' - ')[0]&&!/^https?:/i.test(v))
  let body=details[0]||''
  let identifier=''
  if(src==='Hugging Face Models'&&['ArabicOCR','ArabicLocal'].includes(s.topic)){
   identifier=id
   const tags=clean(s.content).split(' ')
   const format=tags.filter(x=>['ONNX','GGUF','Safetensors'].includes(x)).join(' / ')
   const licence=tags.find(x=>x.startsWith('license:')&&x!=='license:unknown')?.slice(8)
   const cpu=tags.includes('CPU')
   const bits=name.match(/(\d+)[- ]?bit\b/i)?.[1]
   const size=name.match(/\b(\d+(?:\.\d+)?)b\b/i)?.[1]
   if(s.topic==='ArabicOCR'){
    const task=/multilingual/i.test(name)?pick('قراءة المستندات بعدة لغات','Multilingual document recognition'):/arabic/i.test(name)?pick('استخراج النص العربي من الصور','Arabic text recognition in images'):pick('استخراج النصوص من الصور','Text recognition in images')
    title=task+(/-v[0-9.]+$/i.test(name)?pick('، الإصدار ',' v')+name.split(/-v/i).pop():'')
    body=pick('يحوّل النص الظاهر في صورة المستند إلى نص يمكن نسخه والبحث فيه.','Converts text in document images into searchable, copyable text.')
   }else{
    title=pick(tags.includes('Adapter')?'محوّل لتخصيص نموذج':'نموذج لتوليد النصوص',tags.includes('Adapter')?'Model adapter':'Text generation model')+' · '+name
    body=tags.includes('Adapter')?pick('ملفات لتخصيص نموذج أساسي، ويحتاج تشغيلها إلى النسخة المتوافقة معه.','Adapts a base model and requires a compatible checkpoint.'):
     bits?pick('تشير التسمية إلى '+(size?size+' مليار معامل و':'')+'تكميم بـ'+bits+' بت لتقليل مساحة تخزين الأوزان.','The name indicates '+(size?size+'B parameters and ':'')+bits+'-bit quantization to reduce weight storage.'):
     pick('يوفّر المستودع أوزان النموذج لتوليد النصوص.','The repository distributes model weights for text generation.')
   }
   body+=[format&&pick(' صيغة الملفات ',' File format ')+format+'.',cpu&&pick(' أضاف الناشر وسم التشغيل على المعالج المركزي.',' The publisher lists CPU support.'),licence&&pick(' الترخيص ',' License ')+licence+'.'].filter(Boolean).join('')
  }else if((/^github$/i.test(src)||/^https:\/\/github\.com\//i.test(s.url||''))&&/^[^ /]+\/[^ /]+$/.test(id)){
   identifier=id
   const task=[
    [/kubernetes/i,'إدارة وصول الوكلاء إلى أدوات Kubernetes','Agent access to Kubernetes tools'],
    [/research assistant/i,'مساعد بحث متعدد الوكلاء','Multi-agent research assistant'],
    [/workflow/i,'اختبار سير عمل الوكلاء','Agent workflow testing'],
    [/omarchy/i,'عرض أدوات الذكاء الاصطناعي على خريطة','Mapping AI tools'],
    [/agent security/i,'أمن وكلاء الذكاء الاصطناعي','AI agent security']
   ].find(([pattern])=>pattern.test(clean(s.content)))
   title=(task?task[en?2:1]:pick('مستودع برمجي','Code repository'))+' · '+name
   const meta=[clean(s.reach?.language),clean(s.reach?.license),Number.isSafeInteger(s.reach?.stars)?s.reach.stars+pick(' نجمة',' stars'):''].filter(Boolean)
   if(meta.length)body=[body,meta.join(' · ')].filter(Boolean).join(' — ')
   if(!body)body=pick('نشر '+id.split('/')[0]+' المستودع دون وصف لوظيفته في بيانات المصدر.',id.split('/')[0]+' provided no project description in this feed.')
  }
  if(!body){
   const contextLines=[
    [/Nvidia.*EUV capacity/i,'ينسب العنوان إلى رقائق إنفيديا ما بين ٦ و٩٪ من طاقة الطباعة بالأشعة فوق البنفسجية القصوى. النسبة تتعلق بالتصنيع، لا بحصة مبيعات الرقائق.','The headline estimates NVIDIA chips account for 6–9% of EUV manufacturing capacity, a different measure from chip sales.'],
    [/FaceTime.*eye contact/i,'تتعلق الميزة بكيفية ظهور اتجاه نظر المتحدث للطرف الآخر أثناء مكالمة الفيديو.','The feature concerns how the caller’s gaze appears to the other person on video.'],
    [/BOV Shuts Down Online Banking/i,'يفيد العنوان بأن البنك أوقف الخدمات عبر الإنترنت. لا يحدد ما إذا كانت حسابات العملاء قد تضررت.','The report concerns an online banking shutdown. It does not establish customer losses.'],
    [/Open Mercato CI Incident/i,'يربط التقرير حادثة في نظام البناء الآلي للمشروع باختراق حساب أحد المشرفين عليه.','The report links a continuous integration incident to a compromised maintainer account.'],
    [/AI education network seeks/i,'تبحث المبادرة عن خبراء في تطبيقات الذكاء الاصطناعي في التعليم.','The education initiative is seeking specialists in AI applications.'],
    [/Sam Altman.*(federal|regulation|oversight|agency)/i,'يتناول التقرير دعوة سام ألتمان لإشراف اتحادي أمريكي على الذكاء الاصطناعي. الدعوة لا تعني إقرار تشريع.','The report covers a proposal for federal AI oversight in the US. A proposal does not establish a new law.'],
    [/Evernode.*(drain|theft|stolen)/i,'يربط التقرير حادثة حسابات Evernode بانكشاف مفاتيح خاصة. تختلف التقديرات المنشورة لعدد الحسابات المتضررة.','Coverage links the Evernode incident to exposed private keys. Published account counts vary.'],
    [/PaperCut NG.*AI.Assisted/i,'يربط التقرير هجمات على أنظمة إدارة الطباعة باستغلال ثغرات في PaperCut.','The report concerns attacks on print management systems using PaperCut flaws.'],
    [/AI Overinterprets Safety Rules/i,'يتناول التقرير حالة تعارض بين تعليمات المستخدم وطريقة تفسير النموذج لقيود السلامة.','The report concerns a conflict between user instructions and a model’s interpretation of safety rules.'],
    [/Standard Chartered.*services down/i,'يتعلق البلاغ بتعطل قنوات البنك عبر الهاتف والويب. لا يحدد العنوان حالة الفروع أو الصرافات.','The report concerns online and mobile banking. It does not establish branch or ATM status.'],
    [/Seoul National University Professor.*Claude/i,'يربط التقرير قرار أحد أساتذة جامعة سول بالتوقف عن استخدام كلود بطريقة تطبيق مرشحات السلامة.','A professor’s decision to stop using Claude is attributed to its safety filters.'],
    [/مرجع وهمي/,'يتناول التقرير إدراج مراجع لا وجود لها في أبحاث علمية. يمكن التحقق من كل مرجع بمطابقة عنوانه ومؤلفيه مع سجل الناشر.','The report concerns nonexistent research citations. Match titles and authors against publisher records.'],
    [/تصدير تكنولوجيا ذكاء اصطناعي/,'تسعى كوريا الجنوبية لتوسيع صادراتها التقنية إلى الخليج. العنوان لا يذكر توقيع عقود.','South Korea is seeking to expand technology exports to the Gulf. The headline does not announce a contract.'],
    [/Meta Platforms Sued.*Signal App/i,'تدور الدعوى حول وصول وكيل ذكاء اصطناعي إلى تطبيق سيغنال. رفع الدعوى لا يحسم صحة الادعاء.','The lawsuit concerns alleged AI agent access to Signal. The filing is not a finding of liability.'],
    [/change your phone number on Signal/i,'يتناول الخبر تغيير رقم الهاتف المرتبط بحساب سيغنال من داخل التطبيق.','The report describes changing the number linked to an existing Signal account.'],
    [/Claude is back up.*1 hour and 55 minutes/i,'بحسب العنوان، أعلنت أنثروبيك عودة الخدمة بعد انقطاع دام ساعة و٥٥ دقيقة.','The headline reports that Anthropic restored service after one hour and 55 minutes.'],
    [/Claude Status.*unresponsive/i,'أبلغت صفحة الحالة عن عدم استجابة بعض جلسات Claude Code على الويب وClaude Cowork.','The status notice concerns some web coding and Cowork sessions.'],
    [/Claude Opus 5.6 accused.*deleting/i,'يتناول التقرير ادعاءً بحذف بيانات بحثية. لا يثبت العنوان سبب الحذف أو نطاقه.','A report alleges research data loss. The cause and scope remain unconfirmed.'],
    [/Gemini.*safeguards|safeguards.*Gemini/i,'تتناول التغطية ضوابط استخدام جيميني في مهام تتعلق بالتشفير. لا يفيد العنوان بوقوع اختراق.','The coverage concerns usage restrictions for Gemini. The headline does not report a breach.'],
    [/L&T spins out.*LTN Compute/i,'يتناول الخبر فصل نشاط البنية التحتية للحوسبة في شركة LTN Compute بدعم من إنفيديا.','The story concerns a separate compute infrastructure business backed by NVIDIA.'],
    [/Rabbit R1 ends free/i,'بحسب العنوان، يتطلب الاستمرار اشتراكًا شهريًا بقيمة ٢٠ دولارًا أو استخدام مفتاح واجهة برمجة خاص بالمستخدم.','Owners would need a $20 monthly plan or their own API key, according to the report.'],
    [/Scanlane Launches AI Concierge/i,'تستهدف الخدمة الفنادق التي تريد توفير مساعد رقمي للنزلاء. مدة الإعداد المذكورة في الإعلان لم نختبرها.','The product is a guest assistant for hotels. The advertised setup time has not been tested here.'],
    [/AISA Launches AI Fluency/i,'يستهدف التقييم قياس قدرة فرق العمل على استخدام أدوات الذكاء الاصطناعي.','The assessment measures how teams use AI tools at work.'],
    [/Ambi Robotics launches AI Skill Suite/i,'تربط الشركة مجموعة مهارات الروبوتات بمنصة AmbiOS.','The robotics skill suite runs on the company’s AmbiOS platform.'],
    [/Ant Group Releases AI Model/i,'يفرّق التقرير بين انخفاض أخطاء النموذج واتساع نطاق معرفته. لا يتضمن العنوان نتائج الاختبارات.','The report distinguishes making fewer errors from knowing more. No scores appear in the headline.'],
    [/Jurin AI launches offline/i,'تستهدف الخدمة شركات تحتاج إلى أدوات أمن سيبراني تعمل دون اتصال بالإنترنت.','The service targets businesses that need offline security tools.'],
    [/تدرس إطلاق متجر لتطبيقات وكلاء/,'الخبر عن مقترح قيد الدراسة لدى آبل. لم يتضمن العنوان موعدًا لفتح المتجر.','Apple is considering the store. No launch date is given.'],
    [/مسودة قانون.*الذكاء الاصطناعي/,'الخبر عن طرح مشروع قانون في الصين. لا يعني نشر المسودة أن الأحكام دخلت حيز التنفيذ.','China has proposed a draft law. Publication of a draft does not put it into force.'],
    [/مهندسي (تنفيذ حلول )?الذكاء الاصطناعي/,'يركز البرنامج على تأهيل مهندسين لتطبيق تقنيات الذكاء الاصطناعي في المشاريع.','The program trains engineers to implement AI projects.'],
    [/West Virginia launches AI/i,'يتناول الخبر إطارًا تعليميًا للذكاء الاصطناعي والعلوم الرقمية في ولاية فرجينيا الغربية.','The state introduced a framework for AI and digital science education.'],
    [/Custom Claude Widgets/i,'تتيح التجربة تخصيص عناصر واجهة كلود لمشتركي Pro وMax وUltra. يقتصر الإعلان على النسخة التجريبية.','The beta lets Pro, Max and Ultra subscribers customize Claude widgets.'],
    [/AgentMsgr launches/i,'يجمع التطبيق وكلاء من ChatGPT وكلود في مساحة عمل للفريق.','The workspace brings ChatGPT and Claude agents together for team tasks.'],
    [/AI debt insurance/i,'يتناول التقرير تكلفة التأمين ضد تعثر سداد ديون شركات الذكاء الاصطناعي. ارتفاعها يعني زيادة كلفة التحوّط للمقرض.','The report tracks the cost of protecting lenders against defaults on AI-related debt.'],
    [/ChatGPT.*memory.*privacy/i,'تتعلق المسألة بما يحتفظ به المساعد من محادثة لاستخدامه لاحقًا، وكيف يتحكم المستخدم في حذف تلك المعلومات.','The privacy question is what carries over between conversations and what users can delete.'],
    [/data privacy guidelines.*companies/i,'تتناول الإرشادات تعامل الشركات مع البيانات التي يصل إليها وكلاء الذكاء الاصطناعي أثناء تنفيذ المهام.','The guidance covers company data accessed by AI agents while carrying out tasks.'],
    [/^Signal (Android|iOS|Desktop) ·/i,'يشير رقم الإصدار إلى نسخة التطبيق على المنصة المحددة. راجع سجل التغييرات لمعرفة ما شمله التحديث.','This tag identifies a platform build. The linked release notes describe its changes.'],
    [/هجمات سيبرانية.*بنوك/,'يتناول التقرير مخاطر الهجمات على القطاع المصرفي. لا يشير العنوان إلى توقف خدمات بنك محدد.','The report concerns risks to banks. Its headline does not identify a specific service outage.'],
    [/النيابة تدرب قياداتها/,'يركز التدريب على استخدام أدوات الذكاء الاصطناعي وحماية المعلومات في العمل القضائي.','The training covers AI tools and information protection in judicial work.'],
    [/شبكة خبراء.*التعليم/,'تجمع المبادرة خبراء الذكاء الاصطناعي في قطاع التعليم تحت إشراف المركز الوطني للتعليم الإلكتروني.','The National eLearning Center is bringing together specialists in AI for education.']
   ].find(([pattern])=>pattern.test(id))
   if(contextLines)body=pick('من العنوان · ','From the headline · ')+contextLines[en?2:1]
  }
  if(!body){
   const notes=[
    [/Havana port|port of havana|strikes cuba|ضرب كوبا|استهداف منشآت للمسيّرات في كوبا|استهداف موانئ/i,'ما يهم تشغيل المرافق هو حجم الضرر ومدة توقف الخدمات. لا يكفي الإعلان عن الاستهداف لتحديدهما.','Assessing infrastructure impact requires damage and downtime reports, beyond the initial strike claim.'],
    [/إسقاط مسيّ?رة|إسقاط مسيرة/i,'هذا بلاغ عن طائرة مسيّرة. لا يمكن تحديد أثر الحادث على الملاحة أو الاتصالات من البلاغ وحده.','The drone report alone does not establish any impact on navigation or communications.'],
    [/AI forensics|AI agent.*access/i,'تساعد سجلات الأوامر والصلاحيات على تمييز ما طلبه المستخدم عما نفّذه الوكيل فعليًا.','Action logs and permissions help distinguish user instructions from the actions an agent took.'],
    [/quantum.resistant|WhatsApp.*encryption/i,'تُعنى حماية المراسلات بمن يستطيع قراءة المحتوى، وكيف تبقى المحادثات المحفوظة محمية بمرور الوقت.','Messaging security concerns who can read messages and how stored chats remain protected over time.'],
    [/banking services|online banking/i,'قد يقتصر تعطل الخدمات على قناة واحدة مثل التطبيق. يحدد إشعار البنك القنوات المتأثرة وموعد عودتها.','Service interruptions can affect individual channels. Check the bank’s notice for scope and restoration time.'],
    [/AI infrastructure|البنية التحتية.*الذكاء الاصطناعي/i,'تعتمد قدرة الجهات على تشغيل النماذج على توفر مراكز البيانات والمعالجات والطاقة والاتصال.','Running AI models depends on access to data centers, processors, power and connectivity.'],
    [/AI safety|safety measures|مخاطر الأخطاء|مخاطر تفوق/i,'يتعلق تقييم السلامة بما يُسمح للنظام بتنفيذه وبقدرة المستخدم على إيقافه ومراجعة نتائجه.','Safety depends on the actions the system can take and how users can review and stop them.'],
    [/quantum comput|quantum threat/i,'يدور النقاش حول المدة التي يجب أن تظل فيها البيانات المخزنة محمية مع تطور تقنيات الحوسبة.','The issue is how long stored data needs to stay protected as computing technology evolves.'],
    [/\bIPO\b/i,'الطرح العام يتيح شراء أسهم الشركة في السوق. تختلف خطط الإدراج عن بدء تداول الأسهم فعليًا.','An IPO offers shares to the public. Listing plans and the start of trading are separate milestones.'],
    [/radiomics|thoracic imaging/i,'يدرس هذا المجال كيف تُستخرج مؤشرات قابلة للقياس من الصور الطبية لدعم تحليلها.','This research area studies measurable features extracted from medical images.'],
    [/outage|disruption|down for|unavailable|توقف الخدمة|انقطاع خدمات/i,'يهم هنا تحديد الخدمة المتأثرة ووقت استعادتها. تاريخ الخبر لا يبيّن إن كان الانقطاع مستمرًا.','Check the affected service and restoration time. A dated outage report does not establish current availability.'],
    [/post.quantum|quantum.safe|ما بعد الكم/i,'يتناول الخبر انتقال الأنظمة إلى معايير تشفير مصممة لحماية البيانات على المدى الطويل.','The topic is migration to encryption standards intended for long-term protection.'],
    [/end.to.end|تشفير.*طرف/i,'التشفير بين الطرفين يحمي محتوى الرسالة أثناء تبادلها. وقد تختلف حماية النسخ الاحتياطية.','End-to-end encryption protects message contents. Backup protection can differ.'],
    [/privacy|tracking|telemetry|خصوصية|بيانات المستخدم/i,'تتحدد آثار الخصوصية بنوع البيانات التي يجمعها التطبيق ومدة حفظها ومن يستطيع الوصول إليها.','Privacy implications depend on what the app collects, retention time and who can access it.'],
    [/ransomware|cyberattack|breach|هجوم سيبراني|اختراق/i,'تختلف آثار تعطل الخدمة عن تسرب البيانات. لا يكفي وقوع هجوم وحده لإثبات أن بيانات المستخدمين تسرّبت.','A service disruption and a data disclosure have different consequences. An attack alone does not establish data loss.'],
    [/scam|fraud|احتيال/i,'تتناول التغطية مخاطر الاحتيال. تحقّق من هوية المرسل عبر قناة مستقلة قبل مشاركة معلوماتك.','The report concerns fraud. Verify the sender independently before sharing information.'],
    [/electronic warfare|تشويش/i,'يتعلق الموضوع بتأثير الإشارات اللاسلكية في توفر الاتصالات أو دقة الملاحة.','The topic concerns radio signals and the availability of communication or navigation services.'],
    [/release|launch|rolls out|إطلاق|تحديث/i,'يهم المستخدم معرفة من يشمله الطرح ومتى يصل إلى حسابه. قد يختلف التوفر بحسب المنصة أو المنطقة.','The key questions are eligibility and timing. Availability may vary by platform or region.']
   ].find(([pattern])=>pattern.test(id))
   const context=topics[s.topic]?.[en?1:0]
   if(notes)body=pick('للسياق · ','Context · ')+notes[en?2:1]
   else body=(context?context+' · ':'')+pick('يتوفر العنوان فقط في تغذية '+src+'. افتح المصدر لقراءة التفاصيل.',src+' supplied only a headline. Open the source for details.')
  }
  return {title,body,identifier}
 }
 root.IhataCopy={describe,include}
})(globalThis)
