import json
import re
import unittest
from pathlib import Path
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

WEB = Path(__file__).resolve().parents[1] / 'web'
BASE = 'https://aibriefai.onrender.com/'

class Discovery(unittest.TestCase):
    def test_copy_and_generation(self):
        home=(WEB/'index.html').read_text()
        for file in ('brief.html','landing-template.html'):
            self.assertEqual(home,(WEB/file).read_text())
        self.assertNotIn('markets and opportunities',home)
        self.assertNotIn('والأسواق والفرص',(WEB/'assets/command-center.js').read_text())
        self.assertIn('إحاطة يومية بالذكاء الاصطناعي والتقنية',(WEB/'assets/command-center.js').read_text())

    def test_discovery(self):
        robots=RobotFileParser()
        robots.parse((WEB/'robots.txt').read_text().splitlines())
        self.assertEqual(robots.site_maps(),[BASE+'sitemap.xml'])
        urls=[v.text for v in ElementTree.parse(WEB/'sitemap.xml').findall('.//{*}loc')]
        self.assertEqual(set(urls),{BASE,BASE+'about/',BASE+'system/'})
        titles=set()
        for url in urls:
            for bot in ('Googlebot','OAI-SearchBot','PerplexityBot'):
                self.assertTrue(robots.can_fetch(bot,url))
            page=(WEB/url.removeprefix(BASE)/'index.html').read_text()
            self.assertIn(f'rel="canonical" href="{url}"',page)
            self.assertNotIn('noindex',page.lower())
            self.assertIn('name="description"',page)
            self.assertEqual(len(re.findall('<h1[ >]',re.sub(r'<script[^>]*>.*?</script>', '', page, flags=re.S))),1)
            titles.add(re.search('<title>(.*?)</title>',page)[1])
            schema=json.loads(re.search('<script type="application/ld\\+json">(.*?)</script>',page,re.S)[1])
            self.assertEqual(schema['url'],url)
            for link in re.findall('(?:href|src)="(/[^"]*)"',page):
                target=WEB/link[1:].split('?')[0].split('#')[0]
                self.assertTrue(target.exists(),link)
        self.assertEqual(len(titles),3)
