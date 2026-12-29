"""Read public sources through Agent Reach. Only short excerpts leave the runner."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

from aibrief.breaking_monitor import (is_x_intel_candidate, normalize_x_record,
                                      parse_source_timestamp, source_published_timestamp)
from aibrief.world import PRIVATE_TEXT, direct_link

DATA = Path('web/data')
SNAPSHOT = DATA / 'reach.json'
REPO = re.compile(r'https://github\.com/([\w.-]+/[\w.-]+)', re.ASCII)
POSTS = {
    'twitter': r'https://(?:www\.)?(?:twitter|x)\.com/(\w{1,15}/status/\d{15,20})',
    'reddit': r'https://(?:www\.)?reddit\.com/(r/\w+/comments/\w+)(?:/[\w-]+)?/?',
    'youtube': r'https://(?:www\.youtube\.com/watch\?v=|youtu\.be/)([\w-]{11})',
}
BASE = {'twitter':'https://x.com/', 'reddit':'https://www.reddit.com/',
        'youtube':'https://www.youtube.com/watch?v='}
SOURCES = {'twitter':'X', 'reddit':'Reddit', 'youtube':'YouTube'}
QUERIES = {'twitter':'AI model release benchmark LuminaBench', 'reddit':'LocalLLaMA model release',
           'youtube':'open source LLM model release'}
BLOCK = re.compile(r'https?://|www\.|\S+@\S+|ignore (?:previous|all)|system prompt|subscribe now|accept cookies|sign in to|access denied|captcha|just a moment', re.I)
SENSITIVE = re.compile(r'السعود|الرياض|كافد|saudi|riyadh|kafd|politic|war\b|attack|حرب|هجوم', re.I)
AI = re.compile(r'\b(?:AI|LLMs?|GPT\w*|Claude|Gemini|DeepSeek|Llama|Qwen\w*|OCR|LuminaBench)\b|الذكاء الاصطناعي', re.I)


def clean(value, limit=160):
    if not isinstance(value, str):
        return ''
    line = ' '.join(value.split())
    if PRIVATE_TEXT.search(line) or BLOCK.search(line):
        return ''
    return ' '.join(line.split()[:22])[:limit].strip()


def excerpt(value, article=False):
    for line in str(value or '')[:10000].splitlines():
        if re.search(r'^(?:#|title:|image credit|published time|photo:|author:|copyright|archetype:)|star this repo|[│`]',line.strip(),re.I):
            continue
        text = clean(re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',line).replace('**','').strip(' #*'))
        if len(text) >= (88 if article else 40) and not re.search(r'[\[\]{}|]|^[-!$>]', text):
            return text
    return ''


def call(channel, action, target, *flags):
    with tempfile.TemporaryDirectory() as home:
        try:
            proc = subprocess.run(['agent-reach',channel,action,target,*flags,'--timeout','14'],
                                  env={'HOME':home,'PATH':os.environ['PATH'],'LANG':'C.UTF-8'},
                                  cwd=home, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=23)
            result = json.loads(proc.stdout)
            if isinstance(result, dict) and result.get('ok') is True and isinstance(result.get('items'), list):
                return [v for v in result['items'][:8] if isinstance(v,dict)]
            error = result.get('error') if isinstance(result,dict) else None
            code = error.get('code') if isinstance(error,dict) else ''
            print(channel,action,code if re.fullmatch('[A-Z_]{2,32}',str(code)) else 'NO_RESULT')
        except (OSError, ValueError, subprocess.TimeoutExpired):
            print(channel,action,'NO_RESPONSE')
    return []


def targets(rows):
    work = {}
    for row in rows:
        url = row.get('url','')
        match = REPO.fullmatch(url)
        if match and not any(part.startswith('.') for part in match[1].split('/')):
            work[url] = 'github'
        elif direct_link(url,row.get('source')) and row.get('source') != 'Signal Status':
            work[url] = 'web'
        elif re.fullmatch(r'https://lwn\.net/Articles/\d+/?',url):
            work[url] = 'web'
    return [(ch,url) for ch in ('github','web') for url in [k for k,v in work.items() if v==ch][:10]]


def enrich(task):
    channel,url = task
    items = (call(channel,'read',REPO.fullmatch(url)[1],'--backend','github-api')
             if channel=='github' else call(channel,'read',url))
    if not items:
        return {}
    item = items[0]
    info = {}
    if channel=='github':
        raw = item.get('raw') or {}
        if not isinstance(raw,dict) or str(item.get('url')).lower()!=url.lower():
            return {}
        for key in ('language','license'):
            value = clean(raw.get(key),40)
            if value and value!='NOASSERTION':
                info[key] = value
        stars = raw.get('stargazers_count')
        if type(stars) is int and stars>=0:
            info['stars'] = stars
    quote = excerpt(item.get('text'),channel=='web')
    if quote:
        info['excerpt'] = quote
    return info


def public_feed(channel, now, items):
    if channel=='twitter':
        since = int((now-timedelta(hours=48)).timestamp())
        endpoint = 'https://hn.algolia.com/api/v1/search_by_date?tags=story&query=x.com&restrictSearchableAttributes=url&hitsPerPage=100&numericFilters=created_at_i%3E'+str(since)
        try:
            with urlopen(endpoint,timeout=8) as response:
                hits = json.loads(response.read(1000000))['hits']
            return [dict(title=h.get('title'),url=str(h.get('url')).split('?')[0]) for h in hits
                    if isinstance(h,dict) and AI.search(str(h.get('title')))][:10]
        except (ValueError,KeyError,OSError,TypeError):
            return []
    urls = (['https://www.reddit.com/r/LocalLLaMA/new/.rss'] if channel=='reddit' else
            ['https://www.youtube.com/feeds/videos.xml?channel_id='+key for key in
             ('UCP7jMXSY2xbc3KCAE0MHQ-A','UCXZCJLdBC09xxGZ6gcdrc6A')])
    if channel=='youtube':
        # Retrieve upload dates from the channels returned by flat playlist search.
        for item in items:
            raw = item.get('raw')
            key = raw.get('channel_id') if isinstance(raw,dict) else None
            if re.fullmatch(r'UC[\w-]{22}',str(key),re.ASCII):
                urls.append('https://www.youtube.com/feeds/videos.xml?channel_id='+key)
    out = []
    for url in dict.fromkeys(urls):
        try:
            req = Request(url,headers={'User-Agent':'AibriefAI/1.0 (+https://aibriefai.onrender.com/)'})
            with urlopen(req,timeout=8) as response:
                root = ET.fromstring(response.read(750000))
            for entry in root.findall('{*}entry')[:12]:
                link = entry.find('{*}link')
                if link is not None:
                    out.append(dict(url=link.get('href'),title=entry.findtext('{*}title'),
                                    published_at=entry.findtext('{*}published'),
                                    text=entry.findtext('.//{*}description')))
        except (OSError,ET.ParseError,ValueError) as error:
            print(channel,'feed',getattr(error,'code','NO_RESPONSE'))
            continue
    return out


def discover(channel, now):
    flags = [] if channel=='youtube' else ['--backend','public-web']
    items = call(channel,'search',QUERIES[channel],'--limit','6',*flags)
    stories = {}
    if not items and channel in ('twitter','reddit'):
        site = 'x.com' if channel=='twitter' else 'reddit.com/r/LocalLLaMA'
        items = call('web','search',f'site:{site} AI model release {now:%B %Y}','--limit','8')
    fallback = public_feed(channel,now,items)
    for item in fallback+items:
        match = re.fullmatch(POSTS[channel],str(item.get('url')), re.ASCII)
        if not match:
            continue
        url = BASE[channel]+match[1]
        if url in stories:
            continue
        if channel=='youtube' and not item.get('published_at'):
            details = call(channel,'read',url)
            if not details:
                continue
            item = details[0]
        title = clean(item.get('title')) or clean(item.get('text'))
        content = excerpt(item.get('text'))
        if channel=='twitter':
            post = normalize_x_record({'url':url,'text':content or title})
            if not post or not is_x_intel_candidate(post,{}):
                continue
            date = source_published_timestamp(post)
            title = content or title
        else:
            date = parse_source_timestamp(item.get('published_at'))
        if not date or not now-timedelta(hours=48)<=date<=now or not AI.search(title+' '+content):
            continue
        if channel=='twitter' and item in fallback:
            # Index titles are discovery hints only. Require the original public post.
            original = call('web','read',url)
            if not original:
                continue
            title = content = excerpt(original[0].get('text'))
            if not title or not AI.search(title):
                continue
        if channel=='youtube':
            subs = call(channel,'subtitle',url,'--lang','ar,en')
            if subs:
                content = excerpt(subs[0].get('text')) or content
        if SENSITIVE.search(title+' '+content):
            continue
        stories[url] = dict(title=title,url=url,source=SOURCES[channel],world=True,
                            content=content or title,sourcePublishedAt=date.isoformat(),
                            status='unverified',topic='AINews',score=35)
        if len(stories)>=4:
            break
    return len(items)+len(fallback),list(stories.values())


def collect(rows, old, now):
    tasks = targets(rows)
    stamp = now.isoformat()
    stats = {}
    stories = {}
    extras = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        jobs = {ch:pool.submit(discover,ch,now) for ch in POSTS}
        for (ch,url),data in zip(tasks,pool.map(enrich,tasks)):
            stat = stats.setdefault(ch,dict(requested=0,accepted=0))
            stat['requested']+=1
            if data:
                extras[url] = dict(data,observed=stamp)
                stat['accepted']+=1
            else:
                saved = old.get('enrichments',{}).get(url,{})
                date = parse_source_timestamp(saved.get('observed'))
                if date and now-timedelta(hours=48)<=date<=now:
                    extras[url] = saved
        for ch,job in jobs.items():
            found,accepted = job.result()
            stats[ch] = dict(found=found,accepted=len(accepted))
            stories.update({row['url']:row for row in accepted})
    for row in old.get('stories',[]):
        date = parse_source_timestamp(row.get('sourcePublishedAt'))
        if date and now-timedelta(hours=48)<=date<=now:
            stories.setdefault(row['url'],row)
    return dict(generated_at=stamp,channels=stats,enrichments=extras,stories=list(stories.values())[:40])


if __name__=='__main__':
    rows = json.loads((DATA/'signals.json').read_text())['signals'] + json.loads((DATA/'world.json').read_text())['stories']
    previous = json.loads(SNAPSHOT.read_text()) if SNAPSHOT.exists() else {}
    output = collect(rows, previous, datetime.now(timezone.utc))
    print(json.dumps(output['channels']))
    SNAPSHOT.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
