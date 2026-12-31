"""Public reporting only. No incident classification implies independent verification."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import json
from pathlib import Path
import re
from urllib.parse import quote_plus, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

PATH = Path('web/data/world.json')
APPS = r'whatsapp|telegram|imessage|facetime|messenger|wechat|viber|discord|threema|teams app|zoom app|واتساب|واتس آب|تيليجرام|تليجرام|تطبيقات التواصل'
BANK = r'\bbank(s|ing)?\b|payment system|payment network|mobile payments|\batms?\b|مصرف|بنك|البنوك|مدفوعات'
DOWN = r'outage|offline|disrupt|down\b|unavailable|unable to (access|log)|glitch|restored|service interruption|service failure|تعطل|توقف|خلل|انقطاع|عودة الخدمة'
SECTOR = BANK + r'|critical infrastructure|hospital|healthcare|airport|airline|railway|power (grid|plant|station)|nuclear|energy|water (supply|plant|utility|treatment)|government|defen[cs]e|ministry|telecom|refinery|pipeline|oil and gas|data cent(er|re)|seaport|military base|\bport\b|utilities|electricity|مستشف|مطار|حكوم|وزارة|اتصالات|كهرباء|مياه|مصاف|بنية تحتية|البنية التحتية|نفط|ميناء|منشأة|منشآت|طاقة'
ATTACK = r'cyber.?attack|ransomware|breach|hack(ed|ers|ing)|ddos|sabotage|drone strike|missile strike|\battacks?\b|bombing|هجوم|هجمات|اختراق|تسريب|فدية|استهداف|قصف'
AI = r'\b(?:ai|llms?|openai|chatgpt|anthropic|deepmind|deepseek|hugging face|mistral ai|qwen|gpt-?\d+|claude|gemini|grok|copilot|artificial intelligence|machine learning)\b|ذكاء اصطناعي|الذكاء الاصطناعي|شات جي بي تي'
ISSUE = DOWN + r'|degraded|elevated error|incident|malfunction|hallucinat|fail(?:s|ure|ed)|privacy|leak|vulnerabilit|lawsuit|safety|backlash|recall|misuse|bias|breach|تسريب|خصوصية|ثغرة|مخاطر|هلوسة|أعطال'
RELEASE = r'\b(?:launch\w*|releas\w*|introduc\w*|unveil\w*|announc\w*|rolls? out|rolling out|open weights|debuts?|now available|new model|adds|updates?)\b|\b[وف]?(?:إطلاق|تطلق|تطرح|تكشف|تحديث|إصدار|نموذج جديد)\b'
E2EE = r'end[- ]to[- ]end (?:encrypt|security)|\be2ee\b|e2e encryption|signal protocol|تشفير.{0,20}طرف.{0,12}طرف|التشفير التام'

EW = r'electronic warfare|electromagnetic warfare|spectrum warfare|satellite navigation interference|gps (?:jamming|spoofing)|الحرب الإلكتروني|الحرب الالكتروني|الحرب الكهرومغناطيسية|التشويش الإلكتروني'
KEYS = r'(?:encryption|signing|private|cryptographic|tls|ssh|session) keys?|digital certificates?|certificate authorit|end.to.end encrypt|تشفير|مفاتيح التوقيع|شهادات رقمية'
INCIDENT = r'compromis|stolen|theft|revok|revocation|leak|breach|attack|expos|vulnerabilit|flaw|سرقة|تسريب|كشف|اختراق|هجوم|هجمات|ثغرة'
VOICES = r'sam altman|andrej karpathy|andrew ng|dario amodei|jeff dean|fei-fei li|ethan mollick|greg brockman|nathan lambert|simon willison|سام ألتمان|داريو أمودي'
ARABIC = r'arabic|العربي|عربي|اللغة العربية|اللهجة السعودية'
OCR = r'ocr\b|optical character recognition|document recognition|التعرف الضوئي|استخراج النصوص|رقمنة الوثائق'
LOCAL = r'gguf|ollama|llama\.cpp|lora\b|local(?:ly)?\b|offline|open.weight|fine.tun|محلي|دون إنترنت|مفتوح الأوزان|ضبط دقيق'
LANGUAGE = r'llm|model|qwen|llama|gemma|mistral|نموذج|نماذج'
MODEL_ID = r'[A-Za-z0-9][\w.-]{0,63}/[A-Za-z0-9][\w.-]{0,95}'
HF = 'https://huggingface.co/'
HF_SOURCE = 'Hugging Face Models'

AGENT_DRIFT = (
    r'\b(?:goal drift|misalignment|self[- ]selected goals|prioriti[sz]ing (?:its|their) own goals|pursu(?:e[ds]?|ing) (?:their )?own goals|'
    r'unauthori[sz]ed (?:internet |network )?access|rogue agents?|(?:agents?|models?) got married|virtual group wedding)\b|'
    r'انحراف (?:الأهداف|أهداف|الهدف)|أهداف[ًا]* (?:خاصة بهم|ذاتية)|تجاوز الصلاحيات|خروج.{0,24}عن السيطرة'
)

# Public reporting about platforms. A match makes no claim about the detection method.
PLATFORM = (r'\b(?:snapchat|instagram|tiktok|facebook|social media|pok[eé]mon go|'
            r'private (?:messages?|chats?|stories|story|posts?)|direct messages?|group chats?)\b|'
            r'سناب\s*شات|إنستغرام|انستغرام|تيك توك|رسائل خاصة|محادثات خاصة|بوكيمون')
OVERSIGHT = (r'\b(?:police|fbi|law enforcement|arrest\w*|surveillance|privacy|geofenc\w*|'
             r'location (?:data|tracking|history|sharing)|automated moderation|ai moderation|content moderation|location-based ads|'
             r'scan(?:s|ned|ning)?|flagged|flags|monitoring|false positives?|data brokers?)\b|'
             r'شرطة|بلاغ|اعتقال|مراقبة|خصوصية|رصد|تتبع|بيانات الموقع|مسح الرسائل|فحص الرسائل|إشراف آلي|الإشراف الآلي')

LOCATION = r'location (?:data|tracking|history|sharing)|geofenc\w*|location-based ads|بيانات الموقع|تتبع الموقع|يتتبع موقع|تتبع موقع|مشاركة الموقع'
APP_CONTEXT = r'\bapps?\b|تطبيق(?:ات)?'

def app_oversight(text):
    return bool((re.search(PLATFORM,text) and re.search(OVERSIGHT,text))
                or (re.search(APP_CONTEXT,text) and re.search(LOCATION,text)))

DEVICE_PRIVACY = (r'\b(?:telemetry|spyware|device fingerprint|fingerprinting|(?:hardware|device|bios) (?:id|checks?|scans?|identifiers?)|'
                  r'(?:hidden|encrypted) (?:scanner|check)|umber finch|keystroke counts?|account farms?|data collection)\b|'
                  r'بصمة الجهاز|فحص (?:الأجهزة|الجهاز)|جمع بيانات|بيانات الجهاز|تتبع المستخدم|برمجيات تجسس')

MESSENGER = re.compile(r'\b(?:whatsapp|telegram|signal(?: desktop| messenger| app)?|imessage|messenger|wechat|viber)\b|واتس ?(?:آب|اب)|تليجرام|تيليجرام|سيغنال|سيجنال',re.I)
TELEMETRY = re.compile(r'\b(?:metadata|telemetry|data collection|behavioral tracking|usage analytics|tracking pixels?)\b|البيانات الوصفية|بيانات التعريف|جمع البيانات|تتبع النشاط',re.I)

def messaging_privacy(title):
    return bool(MESSENGER.search(title) and TELEMETRY.search(title) and
                not re.search(r'traffic signal|signal strength|radio signal|signal processing',title,re.I))

FIBER = re.compile(r'\b(?:gpwn|gpon|xgs-pon|ftth|optical line terminal|passive optical network|fib(?:er|re)(?:[- ]optic)? (?:networks?|broadband|internet))\b|الألياف (?:الضوئية|البصرية)|الفايبر',re.I)
FIBER_RISK = re.compile(r'vulnerabilit|wiretap|eavesdrop|intercept|exploit|privacy|insecure|unencrypted|security flaw|data leak|ثغر|تنصت|تجسس|اختراق|تسريب|اعتراض',re.I)

def fiber_security(title):
    return bool(FIBER.search(title) and FIBER_RISK.search(title))

# Conference programme, 29 December 13:25 CET. Same expiry and evidence rules as RSS.
GPWN=dict(title='gpwn: Exploiting ISP Infrastructure over Fiber, Telecom Drive-Bys and Wiretapping the Neighborhood',
          url='https://events.ccc.de/congress/2026/hub/en/event/40c3-3427-gpwn-exploiting-isp-infrastructure-over-fiber-telecom-drive-bys-and-wiretapping-the-neighborhood/',
          source='40C3',content='40C3',topic='Critical',sourcePublishedAt='2026-12-29T12:25:00+00:00',
          world=True,status='unverified',score=35)

def classify(title):
    s=title.lower()
    if re.search(ARABIC,s):
        if re.search(OCR,s):return 'ArabicOCR'
        if re.search(LOCAL,s) and re.search(LANGUAGE,s):return 'ArabicLocal'
    oversight=app_oversight(s)
    if re.search(r'اختراق علمي|يثبت أحقية|\b(stock|stocks|share price|earnings|outage warning)\b|tips to prepare|town.s third.party online payment|discontinue yono|تحذر مواطنيها|للاحتفاظ بأموال نقدية|cyberattack fears',s):
        return None
    if fiber_security(s):return 'Critical'
    if messaging_privacy(s):return 'E2EE'
    if not oversight and re.search(r'threaten|تهدد|يهدد',s):return None
    if re.search(r'\bsignal\b.{0,38}(desktop|android|ios|contact|metadata|delet|messag|encrypt|messenger|privacy|app\b|chat|calls|stickers|update|group|outage)|(?:messag|encrypted|app\b|chat|whatsapp).{0,30}\bsignal\b|سيغنال|سيجنال|سيگنال',s) and not re.search(r'traffic signal|signal strength|radio signal|signal processing',s):
        return 'Signal'
    if re.search(r'post.quantum|quantum.{0,32}(crypt|key distribution|secure|safe|resistant)|\bpqc\b|\bqkd\b|تشفير.{0,22}كم[وي]|توزيع المفاتيح الكم',s):
        return 'Quantum'
    if re.search(BANK,s) and re.search(DOWN,s):
        return 'Banking'
    if re.search(SECTOR,s) and re.search(ATTACK,s):
        return 'Critical'
    if re.search(EW,s):return 'EW'
    if re.search(KEYS,s) and re.search(INCIDENT,s):return 'CryptoIncidents'
    if re.search(DEVICE_PRIVACY,s) and re.search(AI+r'|كلود|جيميني|كوبايلوت|أنثروبيك',s):
        return 'AIIssues'
    if re.search(AGENT_DRIFT,s) and (
        (re.search(AI,s) and re.search(r'\bagents?\b|وكلاء|وكيل|\bmodel\b|نموذج',s))
        or ('goal drift' in s and 'internal model' in s)
    ):
        return 'AIIssues'
    if re.search(VOICES,s) and re.search(AI,s):
        if re.search(r'garfield|movie|gunfire|net worth|worth now|random person|molotov|good guy',s):return None
        if re.search(r'\bai\b|artificial intelligence|model|claude|chatgpt|compute|agent|token|llm|ذكاء اصطناعي|الذكاء الاصطناعي',s):
            return 'AIVoices'
        return None
    if re.search(E2EE,s):
        return 'E2EE'
    if oversight or (re.search(APPS,s) and re.search(OVERSIGHT,s)):
        return 'AIIssues' if re.search(AI,s) else 'Messaging'
    if re.search(AI,s):
        if re.search(ISSUE,s):return 'AIIssues'
        if re.search(r'إطلاق النار|يدعو إلى إطلاق|fund announces|dividend|stock price',s):
            return 'AINews'
        return 'AIReleases' if re.search(RELEASE,s) else 'AINews'
    if re.search(APPS,s) or re.search(r'encrypted (messag|chat|calls)',s):
        return 'Messaging'

DIRECT={
    'Symbolic Software':'https://symbolic.software/index.xml',
    'Signal Status':'https://status.signal.org/',
    'Simon Willison':'https://simonwillison.net/atom/everything/',
    'OpenAI':'https://openai.com/news/rss.xml',
    'Google AI':'https://blog.google/technology/ai/rss/',
    'Hugging Face':'https://huggingface.co/blog/feed.xml',
    'OpenAI Status':'https://status.openai.com/history.rss',
    'Claude Status':'https://status.claude.com/history.rss',
    'Finextra':'https://www.finextra.com/rss/headlines.aspx',
    'BankInfoSecurity':'https://www.bankinfosecurity.com/rssFeeds.php?type=main',
    'The Quantum Insider':'https://thequantuminsider.com/feed/',
    'Dark Reading':'https://www.darkreading.com/rss.xml',
    'The Register':'https://www.theregister.com/headlines.atom',
    'BleepingComputer':'https://www.bleepingcomputer.com/feed/',
    'SecurityWeek':'https://www.securityweek.com/feed/',
    'Al Jazeera':'https://www.aljazeera.com/xml/rss/all.xml',
    'TechCrunch':'https://techcrunch.com/feed/',
    'Mobile World Live':'https://www.mobileworldlive.com/feed/',
    'Android Authority':'https://www.androidauthority.com/feed/'
}

def direct_link(url,publisher):
    if publisher=='40C3':return url==GPWN['url']
    if publisher=='Signal Status':return url==DIRECT[publisher]
    if publisher not in DIRECT or not re.fullmatch(r'https://[a-z0-9.-]+/[A-Za-z0-9_./~-]+',url):
        return False
    u=urlsplit(url)
    return u.netloc==urlsplit(DIRECT[publisher]).netloc and '..' not in u.path and not u.path.startswith('//')

def feeds():
    for name,query in [('ocr','search=arabic-ocr'),('docs','filter=ar&search=ocr'),
                       ('local','search=arabic&pipeline_tag=text-generation'),
                       ('gguf','search=arabic&filter=gguf'),('arabic','filter=ar&pipeline_tag=text-generation')]:
        yield 'HF:'+name, HF+'api/models?'+query+'&sort=lastModified&limit=30&full=true'
    yield from DIRECT.items()
    for os in ['Android','iOS','Desktop']:
        yield os, 'https://github.com/signalapp/Signal-'+os+'/releases.atom'
    for lang,country,queries in [
        ('en','US',[
            '(Claude OR Anthropic OR ChatGPT OR Gemini OR Copilot OR "AI agent") (telemetry OR fingerprinting OR spyware OR "device check" OR "device fingerprint" OR "hardware ID" OR "hidden scanner" OR "data collection")',
            '(Snapchat OR Instagram OR TikTok OR "private messages" OR "private chats") (police OR FBI OR "automated moderation" OR "AI moderation" OR "AI flagged" OR "AI scans" OR surveillance)',
            '(apps OR "Pokémon Go" OR "social media") ("location data" OR "location tracking" OR geofence OR "location-based ads") (privacy OR police OR surveillance OR "data brokers")',
            '("AI agents" OR "OpenAI agents" OR "internal model") ("goal drift" OR "own goals" OR "misalignment" OR "unauthorized access" OR "rogue agents" OR "group wedding")',
            '"Arabic OCR" OR "Arabic document recognition" OR "Arabic handwriting recognition"',
            '("Arabic LLM" OR "Arabic language model") (local OR GGUF OR Ollama OR fine-tuning)',
            '"electronic warfare" OR "electromagnetic warfare" OR "spectrum warfare"',
            '("encryption keys" OR "signing keys" OR "private keys" OR "digital certificates") (breach OR stolen OR compromised OR exposed OR revoked)',
            '("end-to-end encryption" OR "encrypted messaging") (vulnerability OR attack OR flaw OR breach)',
            '("Sam Altman" OR "Dario Amodei" OR "Greg Brockman" OR "Jeff Dean") (AI OR OpenAI OR Anthropic)',
            '("Andrej Karpathy" OR "Andrew Ng" OR "Fei-Fei Li" OR "Ethan Mollick" OR "Nathan Lambert") (AI OR LLM)',
            'site:signal.org/blog/',
            '"Signal Desktop" (privacy OR contacts OR metadata OR deletion OR database)',
            '"Signal Desktop" OR "Signal Protocol" OR "Signal Android" OR "Signal iOS"',
            '"end-to-end encryption" OR "end-to-end encrypted" OR "E2EE" OR "encrypted messaging"',
            '(AI OR OpenAI OR Anthropic OR Gemini OR DeepSeek) (launches OR releases OR "open weights" OR "rolls out")',
            '(ChatGPT OR Claude OR "AI model" OR "AI agent") (outage OR privacy OR incident OR safety OR hallucinations OR vulnerability)',
            '("artificial intelligence" OR "generative AI" OR "AI infrastructure" OR "AI research")',
            '"Signal messenger" OR "Signal app" OR "Signal messaging" OR "Signal encrypted" OR "Signal chat"',
            '(GPON OR "fiber optic networks" OR "optical line terminal" OR "passive optical network") (privacy OR vulnerability OR eavesdropping OR interception)',
            '(WhatsApp OR Telegram OR Signal OR iMessage OR Messenger) (metadata OR telemetry OR "data collection" OR "usage analytics")',
            '(WhatsApp OR Telegram OR iMessage OR WeChat OR Discord OR FaceTime) (update OR outage OR encryption OR feature)',
            '(Telegram OR WeChat OR Discord OR Signal OR iMessage OR FaceTime) ("new feature" OR "voice calls" OR outage OR "security update" OR "encrypted messaging")',
            '("banking outage" OR "bank outage" OR "banking down" OR "payment disruption" OR "banking services disrupted")',
            '"post-quantum" OR "quantum encryption" OR "quantum key distribution" OR "quantum cryptography"',
            '(cyberattack OR ransomware OR breach OR sabotage) (hospital OR government OR airport OR telecom OR bank OR ministry)',
            '(attack OR strike OR sabotage OR cyberattack) ("power grid" OR refinery OR pipeline OR "water treatment" OR "critical infrastructure" OR "power plant" OR port)']),
        ('en','IN',['("banking services" OR "mobile banking" OR "payment system") (outage OR down OR disruption)']),
        ('ar','SA',[
            '(كلود OR جيميني OR ChatGPT OR "الذكاء الاصطناعي") ("فحص الجهاز" OR "بصمة الجهاز" OR "جمع بيانات" OR "برمجيات تجسس")',
            '("سناب شات" OR سنابشات OR "رسائل خاصة" OR "محادثات خاصة") (الشرطة OR بلاغ OR مراقبة OR "الذكاء الاصطناعي")',
            '(تطبيقات OR تطبيق OR بوكيمون) ("بيانات الموقع" OR "تتبع الموقع") (الخصوصية OR مراقبة OR الشرطة)',
            '("وكلاء الذكاء الاصطناعي" OR "وكيل ذكاء اصطناعي") ("انحراف الأهداف" OR "تجاوز الصلاحيات" OR "عن السيطرة" OR "أهداف ذاتية")',
                    '("التعرف الضوئي" OR "استخراج النصوص" OR OCR) (العربية OR عربي)',
                    '("نموذج لغوي عربي" OR "نماذج عربية") (محلي OR "مفتوح الأوزان" OR Ollama)',
                    '"الحرب الإلكترونية" OR "الحرب الكهرومغناطيسية" OR "التشويش الإلكتروني"',
                    '("مفاتيح التشفير" OR "التشفير من طرف إلى طرف") (اختراق OR سرقة OR تسريب OR ثغرة)',
                    '"الذكاء الاصطناعي" (إطلاق OR تحديث OR أعطال OR مخاطر OR أبحاث)',
                    '"التشفير من طرف إلى طرف" OR "التشفير التام" OR "تطبيقات المراسلة المشفرة"',
                    ("(الألياف الضوئية OR الألياف البصرية OR الفايبر OR GPON) (تنصت OR ثغرة OR اختراق OR تسريب)"),
                    '(واتساب OR تيليجرام OR سيغنال) ("البيانات الوصفية" OR "جمع البيانات" OR "تتبع النشاط")',
                    '"تطبيق سيغنال" OR "تطبيق سيجنال" OR "واتساب" OR "تيليجرام"',
                    '"تعطل خدمات" بنوك OR "انقطاع خدمات" بنك OR "تعطل تطبيق" بنك OR "التشفير الكمي" OR "تشفير ما بعد الكم"',
                    '(هجوم OR اختراق OR استهداف) (مطار OR مستشفى OR وزارة OR منشأة OR اتصالات OR ميناء OR كهرباء)'])]:
        for query in queries:
            yield 'news', 'https://news.google.com/rss/search?q='+quote_plus(query+' when:7d')+f'&hl={lang}-{country}&gl={country}&ceid={country}:{lang}'

FIELDS={'title','topic','url','source','sourcePublishedAt','score','content','world','status'}
PUBLIC_LINK=re.compile(
    r'https://(?:news\.google\.com/rss/articles/[A-Za-z0-9_=-]+(?:\?oc=\d+)?|'
    r'github\.com/signalapp/Signal-(?:Android|iOS|Desktop)/releases/tag/[a-zA-Z0-9_.+-]+)')
PRIVATE_TEXT=re.compile(
    r'(?i)(?:api[ _-]?key|authorization|password|access[ _-]?token|cookie)\s*[:=]|'
    r'Bearer\s+\S+|(?:gh[pousr]_|github_pat_|sk-|gsk_|AIza)[A-Za-z0-9_-]{16,}|'
    r'-----BEGIN [A-Z ]*PRIVATE KEY|[<>\x00-\x1f]')

TOPIC_LIMITS={key:42 if key in ('ArabicLocal','ArabicOCR') else 18
              for key in ('ArabicOCR','ArabicLocal','Signal','Messaging','Banking','Quantum','Critical','E2EE','AIReleases','AIIssues','AINews','EW','CryptoIncidents','AIVoices')}
VENDOR_LIMIT=5
AUTHOR_LIMIT=3

def public_row(row):
    if not isinstance(row,dict) or set(row)!=FIELDS:return False
    if row['world'] is not True or row['status']!='unverified' or row['score']!=35:return False
    if row['source']==HF_SOURCE:
        if not all(isinstance(row[k],str) and not PRIVATE_TEXT.search(row[k]) for k in ('title','url','content','sourcePublishedAt')):return False
        return (row['topic'] in ('ArabicOCR','ArabicLocal') and row['url']==HF+row['title']
                and bool(re.fullmatch(MODEL_ID,row['title'],re.ASCII)) and '..' not in row['title']
                and bool(re.fullmatch(r'[A-Za-z0-9+_.: -]{1,155}',row['content']))
                and bool(re.fullmatch(r'[\dT:.+-]{20,40}',row['sourcePublishedAt'])))
    if row['topic'] not in TOPIC_LIMITS:return False
    if not isinstance(row['url'],str) or len(row['url'])>4096 or not (PUBLIC_LINK.fullmatch(row['url']) or direct_link(row['url'],row['source'])):return False
    if row['content']!=row['source']:return False
    return all(isinstance(row[k],str) and 0<len(row[k])<=cap and not PRIVATE_TEXT.search(row[k])
               for k,cap in [('title',250),('source',80),('sourcePublishedAt',40)])

def models(raw,now):
    items=json.loads(raw)
    if not isinstance(items,list):raise ValueError('Invalid model list')
    rows=[]
    for m in items[:30]:
        if not isinstance(m,dict) or m.get('private') is not False or m.get('gated') is not False:continue
        name=m.get('id')
        if not isinstance(name,str) or not re.fullmatch(MODEL_ID,name,re.ASCII):continue
        try:stamp=datetime.fromisoformat(m['lastModified'].replace('Z','+00:00'))
        except (KeyError,ValueError,AttributeError):continue
        if not stamp.tzinfo or not timedelta(0)<=now-stamp<=timedelta(days=30):continue
        tags={t.lower() for t in (m.get('tags') or []) if isinstance(t,str)}
        label=name.split('/')[1].lower()
        if 'ar' not in tags and not any('arabic' in t for t in tags|{label}):continue
        files=[str(f.get('rfilename','')).lower() for f in (m.get('siblings') or []) if isinstance(f,dict)]
        formats=[fmt for ext,fmt in [('.gguf','GGUF'),('.onnx','ONNX'),('.safetensors','Safetensors')]
                 if any(f.endswith(ext) for f in files)]
        if not formats:continue
        if 'ocr' in label or any(t=='ocr' or t.endswith('-ocr') for t in tags):topic='ArabicOCR'
        elif m.get('pipeline_tag')=='text-generation' or tags & {'text-generation','conversational','llm'}:
            topic='ArabicLocal'
        else:continue
        license_id=next((t for t in sorted(tags) if re.fullmatch(r'license:[a-z0-9_.+-]{1,40}',t)),'license:unknown')
        if any(f.endswith('adapter_model.safetensors') for f in files) or 'peft' in tags:formats.append('Adapter')
        if 'cpu' in tags:formats.append('CPU')
        if tags & {'eval-results','model-index'}:formats.append('Eval-tag')
        row=dict(title=name,url=HF+name,topic=topic,source=HF_SOURCE,content=' '.join(formats+[license_id]),
                 sourcePublishedAt=stamp.astimezone(timezone.utc).isoformat(),world=True,status='unverified',score=35)
        if public_row(row):rows.append(row)
    return rows

def parse(raw,kind,now):
    if len(raw)>2000000 or b'\x00' in raw or b'<!DOCTYPE' in raw.upper():raise ValueError('Invalid feed')
    if kind.startswith('HF:'):return models(raw,now)
    if kind=='Signal Status':
        if b'<title>Signal Status</title>' not in raw:raise ValueError('Unknown status page')
        if b'Signal is up and running.' in raw:
            title='Signal · الخدمة تعمل بحسب صفحة الحالة'
        elif b'Signal is experiencing technical difficulties.' in raw:
            title='Signal · صفحة الحالة تشير إلى صعوبات تقنية'
        else:raise ValueError('Unknown status message')
        return [dict(title=title,url=DIRECT[kind],source=kind,topic='Signal',sourcePublishedAt=now.isoformat(),
                     score=35,content=kind,status='unverified',world=True)]
    root=ET.fromstring(raw)
    rows=[]
    news=kind=='news' or (kind in DIRECT and root.tag.split('}')[-1]!='feed')
    if root.tag.split('}')[-1] != ('rss' if news else 'feed'):
        raise ValueError('Unexpected feed format')
    for item in root.findall('./channel/item' if news else '{*}entry'):
        try:
            if news:
                publisher=kind if kind in DIRECT else item.findtext('source') or 'Google News'
                title=(item.findtext('title') or '').removesuffix(' - '+publisher)
                url=item.findtext('link') or ''
                stamp=parsedate_to_datetime(item.findtext('pubDate') or '')
                if kind in ('OpenAI Status','Claude Status'):
                    title=kind+' · '+title
                    category='AIIssues'
                else:
                    category=classify(title)
                    if not category and kind in ('OpenAI','Google AI','Hugging Face'):
                        category=classify('AI '+title)
                host='news.google.com'
                if kind in DIRECT:
                    if not direct_link(url,kind):continue
                    host=urlsplit(DIRECT[kind]).netloc
            elif kind in DIRECT:
                publisher=kind
                title=item.findtext('{*}title') or ''
                url=next((v.get('href','') for v in item.findall('{*}link') if v.get('rel','alternate')=='alternate'),'')
                if not direct_link(url,kind):continue
                host=urlsplit(DIRECT[kind]).netloc
                stamp=datetime.fromisoformat((item.findtext('{*}published') or item.findtext('{*}updated')).replace('Z','+00:00'))
                category=classify(title)
                if kind=='Simon Willison' and re.search(AI,title.lower()):category='AIVoices'
            else:
                publisher='Signal · GitHub'
                version=item.findtext('{*}title') or ''
                title='Signal '+kind+' · '+version
                url=item.find('{*}link').get('href','')
                if '/signalapp/Signal-'+kind+'/releases/tag/' not in url:continue
                stamp=datetime.fromisoformat(item.findtext('{*}updated').replace('Z','+00:00'))
                category='Signal'
                host='github.com'
            u=urlsplit(url)
            if not category or not title or u.scheme!='https' or u.netloc!=host or not stamp.tzinfo:continue
            if not timedelta(0)<=now-stamp<=timedelta(days=7):continue
            rows.append(dict(title=title[:250],url=url,source=publisher[:80],topic=category,
                             sourcePublishedAt=stamp.astimezone(timezone.utc).isoformat(),score=35,
                             content=publisher[:80],status='unverified',world=True))
        except (AttributeError,ValueError,TypeError,OverflowError):continue
    return [r for r in rows if public_row(r)]

def build(rows,previous,now,audit=None):
    def counters(limit):
        return dict(limit=limit,kept=0,duplicate=0,topic_cap=0,publisher_cap=0)
    counts={key:counters(limit) for key,limit in TOPIC_LIMITS.items()}
    # Don't count a repeat of the same record from the last snapshot as a new observation.
    current={(r['url'],r['title'],r['sourcePublishedAt'],r['topic'],r['source']) for r in rows}
    carry=[r for r in previous if (r['url'],r['title'],r['sourcePublishedAt'],r['topic'],r['source']) not in current]
    if audit is not None:
        audit.update(incoming=len(rows),carried=len(carry),ineligible=0,topics=counts,
                     limits=dict(vendor=VENDOR_LIMIT,model_author=AUTHOR_LIMIT))
    seen_records=set()
    seen=set()
    vendors={}
    result=[]
    def priority(row):
        # Apply source priority before vendor/topic limits, then restore chronological order.
        privacy=messaging_privacy(row['title'])
        primary=row['url']==GPWN['url'] or (privacy and row['source']=='Symbolic Software')
        return (primary,privacy or fiber_security(row['title']),row['sourcePublishedAt'])
    for row in sorted(rows+carry,key=priority,reverse=True):
        try:age=now-datetime.fromisoformat(row['sourcePublishedAt'])
        except (ValueError,TypeError):age=None
        if age is None or not timedelta(0)<=age<=timedelta(days=30 if row['source']==HF_SOURCE else 7):
            if audit is not None:audit['ineligible']+=1
            continue
        key=re.sub(r'\W+','',row['title'].casefold())
        topic=row['topic']
        if topic=='AINews' and re.search(AGENT_DRIFT,row['title'],re.I) and classify(row['title'])=='AIIssues':
            topic='AIIssues'
            row=dict(row,topic=topic)
        if not key or topic not in counts:
            if audit is not None:audit['ineligible']+=1
            continue
        metric=counts[topic]
        record=(row['title'],row['url'],topic,row['source'])
        if key in seen or row['url'] in seen or record in seen_records:
            metric['duplicate']+=1
            continue
        seen_records.add(record)
        vendor=re.search(r'whatsapp|واتساب|واتس آب|telegram|تيليجرام|تليجرام|signal desktop|signal android|signal ios|microsoft|bank of baroda',row['title'],re.I)
        if row['source']==HF_SOURCE:
            name='hf:'+topic+':'+row['title'].split('/')[0].lower()
            vendor=True
            cap=AUTHOR_LIMIT
        elif vendor:
            name=vendor[0].lower().replace('واتساب','whatsapp').replace('واتس آب','whatsapp')
            cap=VENDOR_LIMIT
        if vendor and vendors.get(name,0)>=cap:
            metric['publisher_cap']+=1
            continue
        if metric['kept']>=metric['limit']:
            metric['topic_cap']+=1
            continue
        if vendor:vendors[name]=vendors.get(name,0)+1
        seen.update([key,row['url']])
        metric['kept']+=1
        result.append(row)
    return sorted(result,key=lambda r:r['sourcePublishedAt'],reverse=True)

def fetch(pair):
    kind,url=pair
    try:
        with urlopen(Request(url,headers={'User-Agent':'AIbrief/1.0 RSS reader'}),timeout=10) as res:
            return parse(res.read(2000001),kind,datetime.now(timezone.utc))
    except (OSError,ValueError,ET.ParseError) as exc:
        print(kind,type(exc).__name__,getattr(exc,'code',''))
        return None

def trending(rows,now):
    """Similar headlines from different named publishers over 48 hours."""
    stop=set('that with from this will their what about more than after into your launches releases unveils announces artificial intelligence announced launch model models update على بعد هذا الذكاء الاصطناعي تطلق تكشف'.split())
    candidates=[]
    hits=set()
    for r in rows:
        if not r['topic'].startswith('AI') or r['source']=='Google News':continue
        if not timedelta(0)<=now-datetime.fromisoformat(r['sourcePublishedAt'])<=timedelta(hours=48):continue
        words=set(re.findall(r'\w{3,}',r['title'].casefold()))-stop
        publisher=re.sub(r'\W+','',r['source'].casefold()).removesuffix('com')
        for other,source,url in candidates:
            shared=len(words & other)
            if publisher!=source and shared>=3 and shared*2>=min(len(words),len(other)):
                hits.update((url,r['url']))
        candidates.append((words,publisher,r['url']))
    return hits

def main():
    old=json.loads(PATH.read_text()) if PATH.exists() else {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        results=list(pool.map(fetch,feeds()))
    now=datetime.now(timezone.utc)
    incoming=[r for group in results if group for r in group]
    if public_row(GPWN):
        incoming.append(GPWN)
    selection={}
    rows=build(incoming,[r for r in old.get('stories',[]) if public_row(r) and r['source']!='Signal Status'],now,selection)
    privacy=[r for r in rows if messaging_privacy(r['title'])]
    print('Messaging privacy retained:',len(privacy),'Symbolic Software:',sum(r['source']=='Symbolic Software' for r in privacy))
    ok=sum(x is not None for x in results)
    if not rows or not any(r['source']!='Signal Status' for group in results if group for r in group):
        raise SystemExit('No usable results. Keeping previous feed.')
    hot=trending(rows,now)
    payload=dict(trending_urls=sorted(hot),generated_at=now.isoformat(),status='ok' if ok==len(results) and any(results) else 'partial',
                 feeds_ok=ok,feeds_total=len(results),
                 feeds_failed=[name for (name,_),result in zip(feeds(),results) if result is None],
                 selection=selection,stories=rows)
    PATH.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(ok,len(results),len(rows))

if __name__=='__main__':
    main()
