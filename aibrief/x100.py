"""Opt-in Riyadh daily digest. Attribution is not corroboration."""
import json
import re
from pathlib import Path
from zoneinfo import ZoneInfo

from aibrief.breaking_monitor import x_snowflake_timestamp

ZONE = ZoneInfo("Asia/Riyadh")
ROWS = json.loads((Path(__file__).resolve().parents[1]/"config/x100.json").read_text(encoding="utf8"))
ACCOUNTS = {row[0].lower(): row for row in ROWS}
if len(ACCOUNTS) != 100 or len(ROWS) != 100 or not all(re.fullmatch('[a-z0-9_]{1,15}', k) for k in ACCOUNTS):
    raise ValueError("Invalid X100 roster")
URL = re.compile(r'https://(?:x|twitter)\.com/(\w+)/status/(\d{15,20})/?(?:\?[^#]*)?', re.I)
AI = re.compile(r'\b(ai|artificial intelligence|machine learning|deep learning|llms?|gpt\w*|chatgpt|claude|gemini|transformers?|neural networks?|language models?|computer vision|robotics|inference|agentic|multimodal|generative models?|autonomous weapons?)\b', re.I)
DEFENSE = re.compile(r'\b(military|warfare|war|armed conflict|battlefield|defen[cs]e|weapons?|combat|soldiers?|army|armed forces)\b', re.I)

def groups(now):
    start = now.astimezone(ZONE).replace(hour=0,minute=0,second=0,microsecond=0)
    for i in range(0,100,10):
        batch = " OR ".join("from:"+r[0] for r in ROWS[i:i+10])
        yield f"({batch}) lang:en -filter:retweets since_time:{int(start.timestamp())}"

def eligible(records, now):
    seen = set()
    for row in records:
        match = URL.fullmatch(row.get("url") or "")
        if not match or row.get("source") != "twitter":
            continue
        account = ACCOUNTS.get(match[1].lower())
        if not account or match[2] in seen:
            continue
        url = f"https://x.com/{account[0]}/status/{match[2]}"
        stamp = x_snowflake_timestamp({"url":url})
        if not stamp or stamp > now or stamp.astimezone(ZONE).date()!=now.astimezone(ZONE).date():
            continue
        body = re.sub(r'https?://\S+|@\w+', '', row.get("content") or "").strip()
        if row.get("lang","en") != "en" or body.startswith("RT ") or not AI.search(body):
            continue
        if len(re.findall('[A-Za-z]', body)) < max(20, .8*sum(c.isalpha() for c in body)):
            continue
        seen.add(match[2])
        yield dict(row,url=url),account,stamp,body

def collect(now, fetch):
    rows = (row for query in groups(now) for row in fetch(query))
    valid = sorted(eligible(rows,now),key=lambda x:x[2],reverse=True)
    return [row for row, *_ in valid[:20]]

def digest(signals, now):
    result = []
    for row,account,stamp,body in eligible(signals,now):
        ar = ' '.join((row.get('brief_ar') or '').split())
        recipient = re.match(r'\s*(@[A-Za-z0-9_]+)', row.get('content', ''))
        if recipient and recipient[1].lower() in ar.lower():
            continue
        if row.get('provider') not in ('groq','gemini') or len(ar)>320:
            continue
        if len(re.findall('[ء-ي]',ar)) < max(14,.5*sum(c.isalpha() for c in ar)):
            continue
        if re.search(r'https?://|[<>]|لم يتم إرجاع ملخص|قائم على القواعد',ar):
            continue
        result.append(dict(author=account[0],url=row['url'],published=stamp.astimezone(ZONE).isoformat(),
                           topic='الدفاع والنزاعات' if DEFENSE.search(body) else ('تطبيقات الذكاء الاصطناعي' if account[2].startswith('الدفاع') else account[2]),
                           summary_ar=ar,status='attributed'))
    return sorted(result,key=lambda x:x['published'],reverse=True)


def archive(feed):
    """Retain only the attributed public fields of a nonempty, validated digest."""
    from datetime import datetime
    block = feed.get('x100') or {}
    if not block.get('items'):
        return None
    stamp = datetime.fromisoformat(feed['generated_at'].replace('Z', '+00:00'))
    if stamp.astimezone(ZONE).date().isoformat() != block.get('day'):
        return None
    items = [item for item in digest(feed['signals'], stamp) if item in block['items']]
    if not items:
        return None
    by_url = {row['url']: row for row, *_ in eligible(feed['signals'], stamp)}
    fields = ('url','source','title','content','brief_ar','brief_en','sourcePublishedAt')
    rows = [{k: by_url[item['url']][k] for k in fields if k in by_url[item['url']]} for item in items]
    return dict(generated_at=feed['generated_at'], signals=rows,
                x100=dict(day=block['day'], timezone='Asia/Riyadh', items=items))
