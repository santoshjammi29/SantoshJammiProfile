import re, unittest, json
from pathlib import Path
from labs.run import replay, results, cost


class LabTests(unittest.TestCase):
    def test_all(self):
        expected = [[60000,8000,800000],[10000,900010,1000000],
                    ['held','rejected','blocked','promoted'],[60000,0],[4],[40,20],[1],[5,6]]
        self.assertEqual(expected,results())
        self.assertEqual(expected,json.loads(Path('labs/results.json').read_text()))

    def test_stale(self):
        self.assertEqual(replay([(1,3,None),(1,2,100)]),(0,None))

    def test_tie(self):
        with self.assertRaises(ValueError):
            replay([(1,1,13),(1,1,14)])

    def test_zero(self):
        self.assertIsNone(cost([(100,False)]))

    def test_generated_artifacts(self):
        cases = json.loads(Path('content/cases.json').read_text(encoding='utf-8'))
        profile = json.loads(Path('content/profile.json').read_text(encoding='utf-8'))
        html = Path('index.html').read_text(encoding='utf-8')
        for token in ('CSS_HERE', 'SVG_HERE', 'DATA_HERE', 'JS_HERE'):
            self.assertNotIn(token, html)
        for i, (cat, title, tech, result, problem, flow, choice, test, limit) in enumerate(cases, 1):
            doc = Path(f'docs/{i:02}.md').read_text(encoding='utf-8')
            self.assertIn(f'# {title}', doc)
            self.assertIn(problem, doc)
            self.assertIn(choice, doc)
            self.assertIn(test, doc)
            self.assertIn(limit, doc)
            for j, step in enumerate(flow.split('|')):
                self.assertIn(f'N{j}["{step}"]', doc)
        for slug, *_ in profile['roles']:
            pdf = Path(f'resume/{slug}.pdf')
            self.assertTrue(pdf.exists())
            raw = pdf.read_bytes()
            self.assertTrue(raw.startswith(b'%PDF-'))
            self.assertEqual(len(re.findall(rb'/Type\s*/Page\b', raw)), 2, f'{slug}.pdf must be exactly 2 pages')
            self.assertNotIn(b'@gmail.com', raw.lower())
            self.assertNotIn(b'9110580037', raw)

    def test_readme_artifacts(self):
        profile = json.loads(Path('content/profile.json').read_text(encoding='utf-8'))
        cases = json.loads(Path('content/cases.json').read_text(encoding='utf-8'))
        readme = Path('README.md').read_text(encoding='utf-8')
        self.assertIn(profile['pagesUrl'], readme)
        self.assertIn('synthetic data', readme.lower())
        self.assertIn('<details>', readme)
        self.assertIn('```mermaid\nflowchart LR', readme)
        mermaid_match = re.search(r'```mermaid\n(.*?)```', readme, re.S)
        self.assertIsNotNone(mermaid_match)
        for label in re.findall(r'\["([^"]+)"\]', mermaid_match.group(1)):
            self.assertNotIn('<', label)
            self.assertNotIn('>', label)
        for slug, title, *_ in profile['roles']:
            self.assertIn(f'(resume/{slug}.pdf)', readme)
            self.assertIn(title, readme)
        for pillar in profile['skills']:
            self.assertIn(pillar['title'], readme)
        for item in profile['ecosystem']:
            self.assertIn(item['title'], readme)
            self.assertIn(item['url'], readme)
        for i in range(1, len(cases) + 1):
            self.assertIn(f'(docs/{i:02}.md)', readme)
        joined = f"{readme}\n{Path('index.html').read_text(encoding='utf-8')}"
        for kw in ('Airflow', 'BCDR', 'Private Link', 'dbt', 'FastAPI', 'Polars'):
            self.assertIn(kw, joined)
