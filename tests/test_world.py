import unittest
from datetime import datetime, timezone
from aibrief.world import classify, build, parse, feeds

class World(unittest.TestCase):
    def test_app_surveillance(self):
        for headline in ('Snapchat joke brings police to school',
                         'Snapchat reported threatening private story to FBI',
                         'بلاغ من سناب شات للشرطة عن قصة خاصة',
                         'Police purchase location data from mobile apps',
                         'Pokémon Go faces privacy questions over location tracking',
                         'تطبيق يتتبع موقع المستخدمين دون موافقة'):
            self.assertEqual(classify(headline), 'Messaging', headline)
        for headline in ('Snapchat AI flagged a private post to FBI',
                         'AI scans private chats for threats','Snapchat AI moderation flags private messages',
                         'الذكاء الاصطناعي يرصد رسائل خاصة ويرسل بلاغا للشرطة'):
            self.assertEqual(classify(headline), 'AIIssues', headline)
        for headline in ('Snapchat makeup tutorial','Pokémon Go community day','Mobile app scans receipts',
                         'Police arrest suspect after school incident','Snapchat stock rises on privacy news'):
            self.assertIsNone(classify(headline), headline)
        self.assertEqual(classify('Signal Messenger privacy report'), 'Signal')
        self.assertEqual(classify('Police request end-to-end encrypted WhatsApp messages'),'E2EE')

    def test_surveillance_feeds(self):
        from urllib.parse import unquote_plus
        queries=[unquote_plus(url) for kind,url in feeds() if kind=='news']
        for term in ('Snapchat','سناب شات','location data','بيانات الموقع'):
            self.assertTrue(any(term in q and 'when:7d' in q for q in queries),term)
        now=datetime(2026,12,25,tzinfo=timezone.utc)
        raw=b'<rss><channel><item><title>Snapchat AI flags a private story for police</title><link>https://news.google.com/rss/articles/b</link><pubDate>Thu, 24 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>'
        rows=parse(raw,'news',now)
        self.assertEqual(rows[0]['status'],'unverified')
        self.assertEqual(rows[0]['topic'],'AIIssues')
        self.assertEqual(len(build(rows,rows,now)),1)
        self.assertFalse(parse(raw.replace(b'24 Dec 2026',b'29 Jan 2025'),'news',now))

    def test_agent_drift(self):
        for title in ('OpenAI halts experiment after AI agents pursue own goals',
                      'Unexpected goal drift during use of an internal model outside its approved safety case',
                      'AI agents got married and trained a model they called their daughter',
                      'انحراف أهداف وكلاء الذكاء الاصطناعي أثناء تجربة'):
            with self.subTest(title=title):
                self.assertEqual(classify(title), 'AIIssues')
        self.assertIsNone(classify('Real estate agents got married'))
        self.assertEqual(classify('OpenAI launches AI agents for wedding planning'), 'AIReleases')
        self.assertEqual(classify('AI agents create music'), 'AINews')

    def test_agent_feed(self):
        from urllib.parse import unquote_plus
        urls=[unquote_plus(url) for kind,url in feeds() if kind=='news']
        for term in ('goal drift','انحراف الأهداف'):
            self.assertTrue(any(term in url and 'when:7d' in url for url in urls))
        now=datetime(2026,12,21,tzinfo=timezone.utc)
        raw=b'<rss><channel><item><title>OpenAI agents pursue their own goals</title><link>https://news.google.com/rss/articles/a</link><pubDate>Sun, 20 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>'
        rows=parse(raw,'news',now)
        self.assertEqual(rows[0]['topic'],'AIIssues')
        self.assertEqual(rows[0]['status'],'unverified')
        self.assertEqual(len(build(rows,rows,now)),1)
        saved=dict(rows[0],topic='AINews')
        self.assertEqual(build([],[saved],now)[0]['topic'],'AIIssues')
        self.assertEqual(saved['topic'],'AINews')
        self.assertFalse(parse(raw.replace(b'20 Dec',b'10 Dec'),'news',now))

    def test_topics(self):
        self.assertEqual(classify('Signal Messenger adds a feature'), 'Signal')
        self.assertEqual(classify('WhatsApp introduces voice calls'), 'Messaging')
        self.assertEqual(classify('Online banking outage at a bank'), 'Banking')
        self.assertEqual(classify('التشفير ما بعد الكمي في البنوك'), 'Quantum')
        self.assertEqual(classify('Ransomware disrupts hospital services'), 'Critical')
        self.assertEqual(classify('هجوم سيبراني على مطار'), 'Critical')
        self.assertIsNone(classify('Traffic signal issue on the highway'))
        self.assertIsNone(classify('Bank earnings signal increased demand'))
        self.assertIsNone(classify('Hospital schedules maintenance'))
    def test_boundaries(self):
        now=datetime(2026,12,20,tzinfo=timezone.utc)
        raw=b'<rss><channel><item><title>WhatsApp introduces voice calls</title><link>https://news.google.com/rss/articles/a</link><pubDate>Sat, 19 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>'
        rows=parse(raw,'news',now)
        self.assertEqual(len(rows),1)
        self.assertFalse(parse(raw.replace(b'2026',b'2025'),'news',now))
        self.assertFalse(parse(raw.replace(b'https:',b'javascript:'),'news',now))
        self.assertEqual(len(build(rows+rows,[],now)),1)
        self.assertEqual(build([],rows,now),rows)

    def test_public_feed_schedule(self):
        from pathlib import Path
        path=Path('.github/workflows/world-news.yml')
        self.assertTrue(path.exists())
        workflow=path.read_text()
        self.assertIn('cron: "*/15 * * * *"',workflow)
        self.assertIn('python3 -m aibrief.world',workflow)
        self.assertIn('git add -- web/data/world.json',workflow)
        self.assertNotIn('secrets.',workflow)
        self.assertNotIn('pip install',workflow)

    def test_failure_preserves_snapshot(self):
        from tempfile import TemporaryDirectory
        from pathlib import Path
        from unittest.mock import patch
        from aibrief import world
        with TemporaryDirectory() as temp:
            file=Path(temp)/'world.json'
            file.write_text('{"stories":[],"generated_at":"old"}')
            with patch.object(world,'PATH',file),patch.object(world,'fetch',return_value=None):
                with self.assertRaises(SystemExit):
                    world.main()
            self.assertEqual(file.read_text(),'{"stories":[],"generated_at":"old"}')

    def test_public_output_boundary(self):
        from aibrief.world import public_row
        r=dict(title='Signal Desktop release',topic='Signal',source='Signal · GitHub',
               content='Signal · GitHub',world=True,score=35,status='unverified',
               url='https://github.com/signalapp/Signal-Desktop/releases/tag/v8.1.0',
               sourcePublishedAt='2026-12-20T00:00:00+00:00')
        self.assertTrue(public_row(r))
        for bad in [dict(url=r['url']+'?key=example'),dict(title='API_KEY=example'),
                    dict(status='verified'),dict(token='example'),dict(title='<tag>')]:
            self.assertFalse(public_row({**r,**bad}))

    def test_no_persistent_checkout_credentials(self):
        from pathlib import Path
        workflow=Path('.github/workflows/world-news.yml').read_text()
        self.assertIn('persist-credentials: false',workflow)
        self.assertRegex(workflow,r'actions/checkout@[a-f0-9]{40}')
        self.assertNotIn('github.token',workflow.split('Publish only')[0])

    def test_direct_news_and_link_scope(self):
        now=datetime(2026,12,20,tzinfo=timezone.utc)
        raw=b'<rss><channel><item><title>Mobile banking outage</title><link>https://www.finextra.com/newsarticle/123/bank</link><pubDate>Sat, 19 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>'
        self.assertEqual(parse(raw,'Finextra',now)[0]['topic'],'Banking')
        self.assertFalse(parse(raw.replace(b'finextra.com',b'example.org'),'Finextra',now))
        self.assertFalse(parse(raw.replace(b'/bank<',b'/bank?secret=123<'),'Finextra',now))

class ExpandedCoverage(unittest.TestCase):
    def test_new_topics(self):
        for title, topic in [
            ('Signal Desktop retains deleted contacts','Signal'),
            ('WhatsApp adds end-to-end encrypted backups','E2EE'),
            ('تشفير من طرف إلى طرف في تطبيق جديد','E2EE'),
            ('OpenAI launches a new model','AIReleases'),
            ('ChatGPT service outage','AIIssues'),
            ('توقف خدمات الذكاء الاصطناعي','AIIssues'),
            ('Enterprise AI spending grows','AINews'),
            ('Radio signal down','')]:
            self.assertEqual(classify(title) or '',topic)

    def test_coverage(self):
        from aibrief.world import trending
        now=datetime(2026,12,20,tzinfo=timezone.utc)
        row=dict(sourcePublishedAt=now.isoformat(),title='OpenAI launches Atlas browser for enterprises',
                 topic='AIReleases',source='A',url='one')
        other=dict(row,title='OpenAI unveils Atlas browser for enterprises',url='two')
        self.assertFalse(trending([row,other],now))
        self.assertEqual(set(trending([row,dict(other,source='B')],now)),{'one','two'})
        self.assertFalse(trending([row,dict(other,source='B',sourcePublishedAt='2026-12-15T00:00:00+00:00')],now))

    def test_expanded_search(self):
        from aibrief.breaking_monitor import x_search_queries, is_x_intel_candidate
        queries=x_search_queries({'BREAKING_MAX_X_QUERIES':'24'})
        self.assertLessEqual(len(queries),24)
        self.assertTrue(any('from:sysxplore' in q for q in queries))
        self.assertTrue(is_x_intel_candidate(dict(title='Signal Desktop retains deleted contacts',
            url='https://x.com/sysxplore/status/123',source='x'),{}))
        self.assertEqual(classify('تقرير عن إطلاق النار والذكاء الاصطناعي'),'AINews')
        self.assertEqual(classify('Encrypted messaging apps add backups'),'Messaging')

class WatchScope(unittest.TestCase):
    def test_topics(self):
        self.assertEqual(classify('Electronic warfare policy review'),'EW')
        self.assertIsNone(classify('Andrew Garfield plays OpenAI CEO Sam Altman in movie'))
        self.assertEqual(classify('تطورات الحرب الإلكترونية'),'EW')
        self.assertEqual(classify('Stolen signing keys trigger certificate revocation'),'CryptoIncidents')
        self.assertIsNone(classify('Crypto exchange prices fall'))
        self.assertEqual(classify('Hospital hit by ransomware'),'Critical')

    def test_status(self):
        from aibrief.world import parse, public_row
        now=datetime.now(timezone.utc)
        r=parse(b'<title>Signal Status</title>Signal is up and running.', 'Signal Status',now)[0]
        self.assertTrue(public_row(r))
        self.assertFalse(public_row(dict(r,url='https://status.signal.org/other')))
        with self.assertRaises(ValueError):parse(b'Access denied','Signal Status',now)

    def test_rotation(self):
        from aibrief.breaking_monitor import x_search_queries, DEFAULT_X_INFLUENCERS
        from unittest.mock import patch
        import re
        covered=set()
        for hour in range(10):
            with patch('aibrief.breaking_monitor.utc_now',return_value=datetime(2026,12,20,hour,tzinfo=timezone.utc)):
                queries=x_search_queries({'BREAKING_MAX_X_QUERIES':'24'})
            self.assertLessEqual(len(queries),24)
            names=set(re.findall(r'from:(\w+)',' '.join(queries).lower()))
            self.assertTrue({'signalapp','sysxplore','sama','karpathy','jeffdean','andrewyng'}<=names)
            covered.update(names)
        self.assertTrue({h.lower() for h in DEFAULT_X_INFLUENCERS}<=covered)

class ArabicWatch(unittest.TestCase):
    def test_arabic_topics(self):
        for title,topic in [
            ('تشغيل نموذج لغوي عربي محلياً','ArabicLocal'),
            ('Arabic OCR for scanned PDFs','ArabicOCR'),
            ('استخراج النصوص العربية من الوثائق','ArabicOCR'),
            ('I ran an Arabic model with llama.cpp','ArabicLocal')]:
            self.assertEqual(classify(title),topic)
        self.assertNotEqual(classify('English OCR for invoices'),'ArabicOCR')
        self.assertNotEqual(classify('Arabic translation via hosted API'),'ArabicLocal')

    def test_models(self):
        import json
        from aibrief.world import public_row
        now=datetime(2026,12,20,tzinfo=timezone.utc)
        model=dict(id='lab/Arabic-OCR',private=False,gated=False,lastModified='2026-12-01T12:00:00Z',
                   tags=['ar','ocr','cpu','license:mit'],siblings=[{'rfilename':'a.onnx'}])
        def read(**kw):return parse(json.dumps([{**model,**kw}]).encode(),'HF:ocr',now)
        row=read()[0]
        self.assertTrue(public_row(row))
        self.assertIn('ONNX',row['content'])
        self.assertIn('mit',row['content'])
        self.assertEqual(build([row],[],now),[row])
        for bad in [dict(private=True),dict(gated='auto'),dict(id='lab/../other'),dict(siblings=[]),
                    dict(lastModified='2026-12-21T12:00:00Z'),dict(id='lab/English-OCR',tags=['en'])]:
            self.assertFalse(read(**bad))
        self.assertFalse(public_row(dict(row,url='https://huggingface.co/other/repo')))
        self.assertFalse(public_row(dict(row,content='password=bad')))
        adapter=read(id='lab/Arabic-LLM',pipeline_tag='text-generation',tags=['ar','lora'],
                     siblings=[{'rfilename':'adapter_model.safetensors'}])[0]
        self.assertEqual(adapter['topic'],'ArabicLocal')
        self.assertIn('Adapter',adapter['content'])

class DevicePrivacy(unittest.TestCase):
    def test_device_privacy(self):
        from aibrief.breaking_monitor import x_search_queries, is_x_intel_candidate
        from urllib.parse import unquote_plus
        for title in ['Claude Desktop hidden device check', 'ChatGPT desktop telemetry', 'Gemini device fingerprinting', 'فحص الجهاز في تطبيق كلود']:
            self.assertEqual(classify(title),'AIIssues')
        self.assertNotEqual(classify('New hardware scanner for documents'),'AIIssues')
        self.assertIn('from:LuminaBench',' '.join(x_search_queries({})))
        self.assertIn('fingerprinting',' '.join(unquote_plus(url) for _,url in feeds()))
        self.assertTrue(is_x_intel_candidate(dict(source='x',title='Anthropic hidden encrypted scanner in Claude Desktop Umber Finch',url='https://x.com/LuminaBench/status/2137338478006243753'),{}))

class PrivacyCoverage(unittest.TestCase):
    now=datetime(2026,12,31,9,tzinfo=timezone.utc)
    url='https://symbolic.software/blog/2026-12-30-whatsapp/'
    title='WhatsApp’s Metadata Collection Undermines End-To-End Encryption'

    def test_primary_and_caps(self):
        raw=f'<rss><channel><item><title>{self.title}</title><link>{self.url}</link><pubDate>Wed, 30 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>'.encode()
        primary=parse(raw,'Symbolic Software',self.now)
        self.assertEqual(len(primary),1)
        self.assertEqual(primary[0]['topic'],'E2EE')
        self.assertEqual(parse(raw.replace(b'symbolic.software',b'example.org'),'Symbolic Software',self.now),[])
        competing=[dict(primary[0],source='Google News',topic='Messaging',url=f'https://news.google.com/rss/articles/{i}',
                        title=f'WhatsApp update {i}',sourcePublishedAt=self.now.isoformat()) for i in range(6)]
        batch=build(competing+primary,primary,self.now)
        self.assertEqual(len(batch),5)
        self.assertEqual([s['url'] for s in batch].count(self.url),1)
        self.assertFalse(build(primary,[],datetime(2027,1,8,tzinfo=timezone.utc)))

    def test_discovery(self):
        from urllib.parse import unquote_plus
        urls=[unquote_plus(u) for _,u in feeds()]
        self.assertIn('https://symbolic.software/index.xml',urls)
        self.assertTrue(any('WhatsApp' in u and 'metadata' in u for u in urls))
        for title in ['WhatsApp telemetry tracks reply drafts','Telegram collects chat metadata','واتساب يجمع البيانات الوصفية للمحادثات']:
            self.assertEqual(classify(title),'E2EE')

class FiberReporting(unittest.TestCase):
    def test_fiber_coverage(self):
        for title in ['gpwn: Exploiting ISP Infrastructure over Fiber, Telecom Drive-Bys and Wiretapping the Neighborhood',
                      'Research exposes GPON eavesdropping', 'ثغرة في شبكات الألياف الضوئية تكشف مكالمات']:
            self.assertEqual(classify(title),'Critical')
        self.assertIsNone(classify('Fiber optic broadband prices fall'))
        self.assertIsNone(classify('Dietary fiber study on health risks'))

    def test_conference_limits(self):
        from aibrief.world import GPWN, public_row
        self.assertTrue(public_row(GPWN))
        self.assertFalse(public_row(dict(GPWN,url=GPWN['url']+'other/')))
        now=datetime(2026,12,31,tzinfo=timezone.utc)
        other=[dict(GPWN,title=f'Telecom outage {i}',source='Google News',url=f'https://news.google.com/rss/articles/{i}',sourcePublishedAt=now.isoformat()) for i in range(18)]
        self.assertIn(GPWN,build(other+[GPWN],[GPWN],now))
        self.assertFalse(build([GPWN],[],datetime(2027,1,6,tzinfo=timezone.utc)))

class SelectionMetrics(unittest.TestCase):
    def test_caps_and_duplicates(self):
        from aibrief.world import GPWN
        now=datetime(2026,12,31,tzinfo=timezone.utc)
        items=[dict(GPWN,title='WhatsApp update '+str(i),topic='Messaging',url='https://example.com/'+str(i)) for i in range(7)]
        audit={}
        kept=build(items+items[:1],items[:1],now,audit)
        self.assertEqual(kept,build(items,[],now))
        row=audit['topics']['Messaging']
        self.assertEqual((row['limit'],row['kept'],row['publisher_cap'],row['duplicate']),(18,5,2,1))
        self.assertEqual(audit['incoming'],8)
        self.assertEqual(audit['carried'],0)
        self.assertNotIn('example.com',str(audit))

    def test_topic_caps(self):
        from aibrief.world import GPWN
        now=datetime(2026,12,31,tzinfo=timezone.utc)
        items=[dict(GPWN,title='Story '+str(i),url=str(i)) for i in range(20)]
        audit={}
        build(items,[],now,audit)
        self.assertEqual(audit['topics']['Critical']['topic_cap'],2)
        self.assertEqual(audit['topics']['ArabicOCR']['limit'],42)
        self.assertEqual(audit['topics']['ArabicLocal']['kept'],0)
        self.assertEqual(audit['limits']['model_author'],3)
        self.assertEqual(audit['limits']['vendor'],5)
