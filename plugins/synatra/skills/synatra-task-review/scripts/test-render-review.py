#!/usr/bin/env python3
"""Focused renderer regression checks using fictional records only."""
import copy
import importlib.util
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location('renderer', Path(__file__).with_name('render-review.py'))
renderer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(renderer)


def fixture():
    return {
        'reviewId': 'fictional-review-1', 'title': 'Fictional review',
        'reviewedAt': '1 October 2026', 'subtitle': 'Example workspace',
        'coverage': {'complete': False, 'summary': 'Comments unavailable for EXAMPLE-2.'},
        'limits': 'No live reproduction.', 'findings': ['Resolve comment access.'],
        'tasks': [
            {'id': 'EXAMPLE-1', 'url': 'https://example.invalid/tasks/1', 'project': 'Development',
             'title': 'Export labels', 'rating': 'Ready', 'assessment': 'Labels specified.',
             'labels': ['feature', 'area:cms'],
             'next': 'Check the affected export surfaces.', 'investigation': {
                 'status': 'Scopable', 'summary': 'Existing shared label found.',
                 'scope': 'Update the shared label.', 'files': 'example/Export.ts:12',
                 'checks': 'Verify both export surfaces.', 'blockers': 'None identified.',
                 'checkedAt': '1 October 2026', 'checkout': 'example at abc123',
                 'verification': 'Source review only; no live reproduction.'}},
            {'id': 'EXAMPLE-2', 'url': 'https://example.invalid/tasks/2', 'project': 'Bugs',
             'title': 'Report missing detail', 'rating': 'Clarify',
             'assessment': 'Expected behavior missing; comments unread.', 'next': 'Ask for expected behavior.',
             'parent': 'EXAMPLE-PARENT'},
        ],
    }


class RendererTests(unittest.TestCase):
    def test_dynamic_counts_and_coverage(self):
        data = fixture()
        output = renderer.render(data)
        self.assertIn('All projects (2)', output)
        self.assertIn('Partial coverage — review is incomplete.', output)
        self.assertIn('Ready (1)', output)
        self.assertIn('1 subtasks included', output)
        self.assertIn('CMS (1)', output)
        self.assertIn('Unassigned (1)', output)
        data['tasks'] = []
        data['coverage']['complete'] = True
        output = renderer.render(data)
        self.assertIn('All projects (0)', output)
        self.assertIn('Coverage complete for the stated scope.', output)
        self.assertNotIn('Partial coverage —', output)

    def test_text_and_script_escaping(self):
        data = fixture()
        malicious = '</script><img src=x onerror=alert(1)> & " %%COUNT%%'
        data['title'] = malicious
        data['tasks'][0]['title'] = malicious
        data['tasks'][0]['investigation']['summary'] = malicious
        output = renderer.render(data)
        self.assertNotIn(malicious, output)
        self.assertIn('&lt;img', output)
        self.assertIn('%%COUNT%%', output)  # User text is not template code.
        encoded = re.search(r'id="report-data">(.*?)</script>', output, re.S)[1]
        self.assertNotIn('<', encoded)
        self.assertEqual(json.loads(encoded), data)
        self.assertEqual(output.count('<script'), 2)

    def test_invalid_report_rejected(self):
        changes = [
            lambda d: d['tasks'].append(copy.deepcopy(d['tasks'][0])),
            lambda d: d['tasks'][0].update(rating='Probably ready'),
            lambda d: d['coverage'].pop('complete'),
            lambda d: d['tasks'][0]['investigation'].pop('checkout'),
            lambda d: d['tasks'][0].update(assessment=''),
            lambda d: d['tasks'][0].update(labels=['area:email', 'area:cms']),
            lambda d: d['tasks'][0].update(labels=['area:']),
            lambda d: d['tasks'][0].update(labels=['area:<img>']),
            lambda d: d['tasks'][0].update(labels=['feature', 'feature']),
            lambda d: d['tasks'][0].update(labels='area:email'),
        ]
        for change in changes:
            data = fixture()
            change(data)
            with self.subTest(change=change), self.assertRaises(ValueError):
                renderer.render(data)
        for url in ['javascript:alert(1)', 'http://example.invalid', 'https://user:pass@example.invalid',
                    'https://example.invalid/\npath', 'https://example.invalid/" onclick="bad',
                    'https://example.invalid\\@evil.invalid']:
            data = fixture()
            data['tasks'][0]['url'] = url
            with self.subTest(url=url), self.assertRaises(ValueError):
                renderer.render(data)

    def test_cli_and_portable_asset_lookup(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            input_path, output_path = root / 'review.json', root / 'review.html'
            input_path.write_text(json.dumps(fixture()))
            command = [sys.executable, str(Path(renderer.__file__).resolve()), str(input_path), str(output_path)]
            subprocess.run(command, cwd=directory, check=True, capture_output=True)
            self.assertEqual(output_path.read_text(), renderer.render(fixture()))
            command[-1] = str(input_path)
            result = subprocess.run(command, capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(json.loads(input_path.read_text()), fixture())

    def test_optional_t3_launch_configuration(self):
        data = fixture()
        self.assertNotIn('id="launch-dialog"', renderer.render(data))
        data['launch'] = {'projectName': 'example', 'targets': [
            {'id': 'remote', 'label': 'Remote', 'origin': 'https://t3.example.invalid'},
            {'id': 'local', 'label': 'Local computer', 'origin': 'http://127.0.0.1:3773'},
        ]}
        output = renderer.render(data)
        self.assertIn('id="launch-dialog"', output)
        self.assertIn('vcs.createWorktree', output)
        self.assertNotIn('%%LAUNCH_', output)
        for origin in ['http://remote.invalid', 'https://user:secret@remote.invalid',
                       'https://remote.invalid/path', 'https://remote.invalid?token=secret',
                       'javascript:alert(1)', 'https://remote.invalid#secret']:
            changed = copy.deepcopy(data)
            changed['launch']['targets'][0]['origin'] = origin
            with self.subTest(origin=origin), self.assertRaises(ValueError):
                renderer.render(changed)
        for field in ['token', 'headers']:
            changed = copy.deepcopy(data)
            changed['launch'][field] = 'secret'
            with self.assertRaises(ValueError):
                renderer.render(changed)


if __name__ == '__main__':
    if sys.argv[1:] == ['--render-fixture']:
        print(renderer.render(fixture()))
    else:
        unittest.main()
