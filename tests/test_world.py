import unittest
from datetime import datetime, timezone
from aibrief.world import classify, build, parse, feeds

class World(unittest.TestCase):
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
