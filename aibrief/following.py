"""A bounded sample of public posts. Never export the authenticated feed."""
import json
import shutil
from pathlib import Path
import re
from datetime import timedelta
from html import unescape
from urllib.parse import urlencode
from urllib.request import urlopen

from aibrief.breaking_monitor import x_snowflake_timestamp
from aibrief.world import PRIVATE_TEXT, AI, OCR, E2EE


def public_text(handle, post):
    url = 'https://twitter.com/'+handle+'/status/'+post
    query = urlencode({'url':url,'omit_script':'true','hide_thread':'true'})
    with urlopen('https://publish.twitter.com/oembed?'+query,timeout=4) as res:
        obj=json.loads(res.read(64000))
    if not re.fullmatch(r'https://(?:twitter|x)\.com/'+handle+'/?',obj.get('author_url',''),re.I):
        return ''
    markup=obj.get('html','')
    if not re.search(r'/status/'+post+r'(?:[?"#]|$)',markup):return ''
    match=re.search(r'<p\b[^>]*>(.*?)</p>',markup,re.S)
    return unescape(re.sub('<[^>]+>',' ',match[1])).strip() if match else ''


def session_profile(run):
    """Ask the installed reader to confirm the same session without a full profile."""
    executable=shutil.which('twitter')
    if not executable:return None
    python=Path(executable).resolve().with_name('python')
    if not python.is_file():return None
    probe="""import json
from twitter_cli.auth import load_from_env, verify_cookies
from twitter_cli.exceptions import AuthenticationError
session=load_from_env()
try:
    profile=verify_cookies(**session) if session else {}
    print(json.dumps({'screen_name':profile.get('screen_name')}))
except AuthenticationError:
    print(json.dumps({'reauth':True}))
"""
    result=run([str(python),'-I','-c',probe],timeout=15)
    return None if result['returncode'] else json.loads(result['stdout'])


def collect(run, summarize, now, lookup=public_text):
    output={'state':'reader_unavailable','items':[],'checked':now.isoformat()}
    def read(command):
        result=run(command,timeout=15)
        if result['returncode']:
            try:
                code=json.loads(result.get('stdout') or '{}').get('error',{}).get('code')
            except (ValueError,AttributeError,TypeError):
                code=None
            if code=='not_authenticated':output['state']='reauth'
            elif code=='rate_limited':output['state']='rate_limited'
            elif result['returncode']==127:output['state']='reader_missing'
            elif result['returncode']==124:output['state']='reader_timeout'
            elif command[1]=='whoami' and code in ('api_error','not_found'):
                profile=session_profile(run)
                if profile and profile.get('reauth'):output['state']='reauth'
                return profile
            return None
        obj=json.loads(result['stdout'])
        return obj.get('data',obj) if isinstance(obj,dict) else obj
    try:
        me=read(['twitter','whoami','--json'])
        if not isinstance(me,dict):return output
        user=me.get('user',me)
        if not isinstance(user,dict):return output
        name=user.get('username') or user.get('screenName') or user.get('screen_name')
        if not name:return output
        if str(name).lower().removeprefix('@')!='1aibrief':
            output['state']='identity'
            return output
        output['state']='unavailable'
        rows=read(['twitter','feed','-t','following','--max','35','--json'])
        if not isinstance(rows,list):return output
    except (AttributeError,KeyError,ValueError,TypeError,OSError):
        return output
    output['state']='empty'
    seen=set()
    attempts=0
    for row in rows:
        if not isinstance(row,dict) or any(row.get(k) for k in ('isRetweet','isPromoted','isSubscriberOnly','is_retweet','is_promoted','is_subscriber_only','protected')):continue
        author=row.get('author') or {}
        if not isinstance(author,dict) or author.get('protected'):continue
        handle=str(author.get('screenName') or author.get('screen_name') or author.get('username',''))
        post=str(row.get('id',''))
        if not re.fullmatch(r'[A-Za-z0-9_]{1,15}',handle) or not re.fullmatch(r'\d{15,20}',post) or post in seen:continue
        url='https://x.com/'+handle+'/status/'+post
        stamp=x_snowflake_timestamp({'url':url})
        if not stamp or not timedelta(0)<=now-stamp<=timedelta(hours=48):continue
        seen.add(post)
        if len(seen)>8 or attempts>=3:break
        try:
            body=' '.join(lookup(handle,post).split())
            if not body or body.startswith(('@','RT ')) or PRIVATE_TEXT.search(body):continue
            if not re.search('|'.join((AI,OCR,E2EE,r'signal desktop|arabic llm|نموذج لغوي|سيغنال|سيجنال')),body,re.I):continue
            if re.search(r'ignore previous|system prompt|target coordinates|إحداثيات|تجاهل التعليمات',body,re.I):continue
            attempts+=1
            _,summary,provider=summarize('@'+handle,body[:700])
            text=' '.join(summary.split())
            if provider not in ('groq','gemini') or not 15<=len(text)<=360:continue
            if len(re.findall('[ء-ي]',text))<14 or PRIVATE_TEXT.search(text) or re.search(r'https?://|@\w+',text):continue
            output['items'].append(dict(author=handle,url=url,text=text,published=stamp.isoformat()))
            output['state']='ok'
        except (ValueError,TypeError,AttributeError,OSError,KeyError):
            continue
    return output
