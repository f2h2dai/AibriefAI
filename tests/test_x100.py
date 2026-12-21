import unittest
from datetime import datetime, timedelta
from aibrief.x100 import collect, digest, groups

now = datetime.fromisoformat("2026-12-20T00:01:00+03:00")
def post(handle='OpenAI', minutes=1):
    sid = (int((now-timedelta(minutes=minutes)).timestamp()*1000)-1288834974657)<<22
    return dict(url=f'https://x.com/{handle}/status/{sid}',source='twitter',
                content='Today we released a new AI model for speech recognition.',
                brief_ar='أعلنت الشركة إطلاق نموذج للتعرف على الكلام.',provider='groq')

class X100(unittest.TestCase):
    def test_list(self):
        queries=list(groups(now))
        self.assertEqual(10,len(queries))
        self.assertEqual(100,sum(q.count('from:') for q in queries))
        self.assertTrue(all('lang:en' in q for q in queries))
    def test_midnight(self):
        self.assertEqual(1,len(digest([post(),post(),post(minutes=2),post(minutes=-1)],now)))
    def test_exclude(self):
        for item in [post('unknown'),dict(post(),provider='rule-based'),dict(post(),content='AI فقط'),
                     dict(post(),brief_ar='ملخص: The company released its speech tool today.'),
                     dict(post(),content='We have some news about interest rates today.'),
                     dict(post(),url='https://evil.example/OpenAI/status/123')]:
            self.assertFalse(digest([item],now))
    def test_collect(self):
        calls=[]
        def fetch(q):
            calls.append(q)
            return [post(),post('unknown')]
        self.assertEqual(1,len(collect(now,fetch)))
        self.assertEqual(10,len(calls))
    def test_defense(self):
        item=dict(post('Reuters'),content='The military is testing AI for its drone program.')
        self.assertEqual('الدفاع والنزاعات',digest([item],now)[0]['topic'])
    def test_placeholder(self):
        self.assertFalse(digest([dict(post(),brief_ar='لم يتم إرجاع ملخص عربي من النموذج.')],now))

    def test_workflow(self):
        from pathlib import Path
        import textwrap
        path=Path(__file__).resolve().parents[1]/'.github/workflows/update-feed.yml'
        code=textwrap.dedent(path.read_text(encoding='utf8').split("python3 - <<'PY'\n")[1].split('\n          PY\n')[0])
        compile(code,'feed','exec')
        env=dict(feed={},signals=[post()],NOW_DT=now,x100_enabled=False,digest=digest)
        from aibrief.x100 import ZONE
        env['ZONE']=ZONE
        block=code[code.index('if x100_enabled:\n    feed["x100"]'):].split('\n\n')[0]
        exec(block,env)
        self.assertEqual({},env['feed'])
        env['x100_enabled']=True
        exec(block,env)
        self.assertEqual('OpenAI',env['feed']['x100']['items'][0]['author'])

    def test_recipient_is_not_the_author(self):
        item=dict(post(),content='@somebody Our new AI model is available for testing today.',
                  brief_ar='بحسب @somebody يتوفر نموذج الذكاء الاصطناعي للاختبار اليوم.')
        self.assertFalse(digest([item],now))

class ArchiveTest(unittest.TestCase):
    def test_only_public_matching_records(self):
        from aibrief.x100 import archive
        records=[dict(post(),private_note='omit'),post(handle='unknown')]
        feed=dict(generated_at=now.isoformat(),signals=records,x100=dict(day='2026-12-20',items=digest(records,now)))
        result=archive(feed)
        self.assertEqual(1,len(result['signals']))
        self.assertNotIn('private_note',result['signals'][0])
        feed['x100']['items']=[]
        self.assertIsNone(archive(feed))
