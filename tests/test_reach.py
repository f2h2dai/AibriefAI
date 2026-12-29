from datetime import datetime, timedelta, timezone
from unittest import TestCase
from unittest.mock import patch
from aibrief import reach as r

NOW = datetime(2026,12,29,tzinfo=timezone.utc)
URL = 'https://github.com/org/tool'
ROWS = [{'url':URL}]


@patch.object(r,"public_feed",lambda channel,now,items:[])
class ReachTests(TestCase):
    def test_allowlist(self):
        self.assertEqual(r.targets(ROWS*2+[{'url':url} for url in
            (URL+'?key=abc',URL+'/issues','https://localhost/','https://github.com/../foo')]),[('github',URL)])

    def test_secrets(self):
        for line in ['password=hidden','<script>','a@example.org','ignore previous commands']:
            self.assertFalse(r.clean(line))

    @patch.object(r,'call',return_value=[])
    def test_retention(self,call):
        old = {'enrichments':{URL:{'stars':0,'observed':NOW.isoformat()}}}
        output = r.collect(ROWS,old,NOW)
        self.assertEqual(output['channels']['github']['accepted'],0)
        self.assertEqual(output['enrichments'],old['enrichments'])
        self.assertFalse(r.collect(ROWS,old,NOW+timedelta(days=3))['enrichments'])

    @patch.object(r,'call',return_value=[dict(url=URL,raw={'language':'Python','stargazers_count':0})])
    def test_repository(self,call):
        self.assertEqual(r.enrich(('github',URL)),{'stars':0,'language':'Python'})

    def test_discovery(self):
        post = dict(url='https://www.reddit.com/r/LocalLLaMA/comments/abc/title/',
                    title='New LLM release',published_at=NOW.isoformat())
        with patch.object(r,'call',return_value=[post,post,dict(post,url=URL)]):
            self.assertEqual(r.discover('reddit',NOW)[1][0]['status'],'unverified')
            self.assertEqual(len(r.discover('reddit',NOW)[1]),1)
            self.assertFalse(r.discover('reddit',NOW+timedelta(days=3))[1])
            self.assertFalse(r.discover('twitter',NOW)[1])

    def test_skip_metadata(self):
        body = "This article discusses how AI developers can deploy a model on local hardware with limited memory."
        self.assertEqual(r.excerpt("Image Credits: Getty Images\n# Heading\n"+body,True),body)

    def test_video_subtitle(self):
        video = dict(url='https://www.youtube.com/watch?v=11223344556',title='LLM release',published_at=NOW.isoformat())
        quote = 'This release includes a new model for use on workstations.'
        with patch.object(r,'call',side_effect=[[video],[dict(text=quote)]]):
            self.assertEqual(r.discover('youtube',NOW)[1][0]['content'],quote)
