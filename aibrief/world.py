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
def classify(title):
    s=title.lower()
    if re.search(r'اختراق علمي|يثبت أحقية|\b(stock|stocks|share price|earnings|outage warning)\b|tips to prepare|town.s third.party online payment|discontinue yono|threaten|تهدد|يهدد|تحذر مواطنيها|للاحتفاظ بأموال نقدية|cyberattack fears',s):
        return None
    if re.search(r'\bsignal\b.{0,38}(messag|encrypt|messenger|privacy|app\b|chat|calls|stickers|update|group|outage)|(?:messag|encrypted|app\b|chat|whatsapp).{0,30}\bsignal\b|سيغنال|سيجنال|سيگنال',s) and not re.search(r'traffic signal|signal strength|radio signal|signal processing',s):
        return 'Signal'
    if re.search(r'post.quantum|quantum.{0,32}(crypt|key distribution|secure|safe|resistant)|\bpqc\b|\bqkd\b|تشفير.{0,22}كم[وي]|توزيع المفاتيح الكم',s):
        return 'Quantum'
    if re.search(BANK,s) and re.search(DOWN,s):
        return 'Banking'
    if re.search(SECTOR,s) and re.search(ATTACK,s):
        return 'Critical'
    if re.search(APPS,s):
        return 'Messaging'

def feeds():
    for os in ['Android','iOS','Desktop']:
        yield os, 'https://github.com/signalapp/Signal-'+os+'/releases.atom'
    for lang,country,queries in [
        ('en','US',[
            '"Signal messenger" OR "Signal app" OR "Signal messaging" OR "Signal encrypted" OR "Signal chat"',
            '(WhatsApp OR Telegram OR iMessage OR WeChat OR Discord OR FaceTime) (update OR outage OR encryption OR feature)',
            '(Telegram OR WeChat OR Discord OR Signal OR iMessage OR FaceTime) ("new feature" OR "voice calls" OR outage OR "security update" OR "encrypted messaging")',
            '("banking outage" OR "bank outage" OR "banking down" OR "payment disruption" OR "banking services disrupted")',
            '"post-quantum" OR "quantum encryption" OR "quantum key distribution" OR "quantum cryptography"',
            '(cyberattack OR ransomware OR breach OR sabotage) (hospital OR government OR airport OR telecom OR bank OR ministry)',
            '(attack OR strike OR sabotage OR cyberattack) ("power grid" OR refinery OR pipeline OR "water treatment" OR "critical infrastructure" OR "power plant" OR port)']),
        ('en','IN',['("banking services" OR "mobile banking" OR "payment system") (outage OR down OR disruption)']),
        ('ar','SA',['"تطبيق سيغنال" OR "تطبيق سيجنال" OR "واتساب" OR "تيليجرام"',
                    '"تعطل خدمات" بنوك OR "انقطاع خدمات" بنك OR "تعطل تطبيق" بنك OR "التشفير الكمي" OR "تشفير ما بعد الكم"',
                    '(هجوم OR اختراق OR استهداف) (مطار OR مستشفى OR وزارة OR منشأة OR اتصالات OR ميناء OR كهرباء)'])]:
        for query in queries:
            yield 'news', 'https://news.google.com/rss/search?q='+quote_plus(query+' when:7d')+f'&hl={lang}-{country}&gl={country}&ceid={country}:{lang}'

def parse(raw,kind,now):
    if b'<!DOCTYPE' in raw.upper():return []
    root=ET.fromstring(raw)
    rows=[]
    news=kind=='news'
    if root.tag.split('}')[-1] != ('rss' if news else 'feed'):
        raise ValueError('Unexpected feed format')
    for item in root.findall('./channel/item' if news else '{*}entry'):
        try:
            if news:
                publisher=item.findtext('source') or 'Google News'
                title=(item.findtext('title') or '').removesuffix(' - '+publisher)
                url=item.findtext('link') or ''
                stamp=parsedate_to_datetime(item.findtext('pubDate') or '')
                category=classify(title)
                host='news.google.com'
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
    return rows

def build(rows,previous,now):
    seen=set()
    topics={}
    vendors={}
    result=[]
    for row in sorted(rows+previous,key=lambda r:r['sourcePublishedAt'],reverse=True):
        if now-datetime.fromisoformat(row['sourcePublishedAt'])>timedelta(days=7):continue
        key=re.sub(r'\W+','',row['title'].casefold())
        topic=row['topic']
        vendor=re.search(r'whatsapp|واتساب|واتس آب|telegram|تيليجرام|تليجرام|signal desktop|signal android|signal ios|microsoft|bank of baroda',row['title'],re.I)
        if vendor:
            name=vendor[0].lower().replace('واتساب','whatsapp').replace('واتس آب','whatsapp')
            if vendors.get(name,0)>=5:continue
        if not key or key in seen or row['url'] in seen or topics.get(topic,0)>=18:continue
        if vendor:vendors[name]=vendors.get(name,0)+1
        seen.update([key,row['url']])
        topics[topic]=topics.get(topic,0)+1
        result.append(row)
    return result

def fetch(pair):
    kind,url=pair
    try:
        with urlopen(Request(url,headers={'User-Agent':'AIbrief/1.0 RSS reader'}),timeout=10) as res:
            return parse(res.read(2000000),kind,datetime.now(timezone.utc))
    except (OSError,ValueError,ET.ParseError) as exc:
        print(kind,type(exc).__name__)
        return None

def main():
    old=json.loads(PATH.read_text()) if PATH.exists() else {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        results=list(pool.map(fetch,feeds()))
    now=datetime.now(timezone.utc)
    rows=build([r for group in results if group for r in group],old.get('stories',[]),now)
    ok=sum(x is not None for x in results)
    if not rows or not ok:
        print('No usable results. Keeping previous feed.')
        return
    payload=dict(generated_at=now.isoformat(),status='ok' if ok==len(results) and any(results) else 'partial',
                 feeds_ok=ok,feeds_total=len(results),stories=rows)
    PATH.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(ok,len(results),len(rows))

if __name__=='__main__':
    main()
