#!/usr/bin/env python3
"""Render an assessed task-review JSON file as dependency-free, standalone HTML."""
import argparse
import collections
import html
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

RATINGS = {
    'Ready': 'The brief has a bounded outcome and verifiable acceptance criteria.',
    'Investigate': 'Research or reproduction is needed before an implementation scope.',
    'Clarify': 'A missing product decision or requirement prevents a safe scope.',
    'Audit': 'Check whether existing code, a PR or prior work already satisfies the brief.',
    'Split': 'Separate independent deliverables or sequence the work before assignment.',
    'Wait': 'A named dependency or gate must resolve first.',
    'Container': 'Parent, milestone or grouping record; review its actionable children.',
    'Other repo': 'Implementation belongs in another repository or product.',
    'Admin': 'An operator or administrative action rather than code implementation.',
}


def require_text(obj, field, location):
    value = obj.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f'{location}.{field} must be a nonempty string')
    return value


def validate(report):
    """Reject incomplete report shapes and links unsafe in rendered HTML."""
    if not isinstance(report, dict):
        raise ValueError('report must be an object')
    for field in ('reviewId', 'title', 'reviewedAt', 'subtitle', 'limits'):
        require_text(report, field, 'report')
    coverage = report.get('coverage')
    if not isinstance(coverage, dict) or type(coverage.get('complete')) is not bool:
        raise ValueError('coverage.complete must explicitly be true or false')
    require_text(coverage, 'summary', 'coverage')
    findings = report.get('findings')
    if not isinstance(findings, list) or any(not isinstance(x, str) or not x.strip() for x in findings):
        raise ValueError('findings must be a list of nonempty strings (or [])')
    if not isinstance(report.get('tasks'), list):
        raise ValueError('tasks must be a list')
    launch = report.get('launch')
    if launch is not None:
        if not isinstance(launch, dict) or set(launch) - {'targets', 'projectName'}:
            raise ValueError('launch accepts only targets and projectName; never credentials')
        if 'projectName' in launch:
            require_text(launch, 'projectName', 'launch')
        targets = launch.get('targets')
        if not isinstance(targets, list) or not 1 <= len(targets) <= 10:
            raise ValueError('launch.targets must contain 1–10 server origins')
        target_ids = set()
        for target in targets:
            if not isinstance(target, dict) or set(target) != {'id', 'label', 'origin'}:
                raise ValueError('launch targets require only id, label and origin')
            for field in ('id', 'label', 'origin'):
                require_text(target, field, 'launch.target')
            if not re.fullmatch(r'[a-z0-9-]+', target['id']) or target['id'] in target_ids:
                raise ValueError('launch target ids must be unique lowercase slugs')
            target_ids.add(target['id'])
            origin = target['origin']
            parsed = urlsplit(origin)
            loopback = parsed.hostname in ('localhost', '127.0.0.1', '::1')
            if (parsed.scheme != 'https' and not (parsed.scheme == 'http' and loopback)) or not parsed.hostname or parsed.username or parsed.password or parsed.path not in ('', '/') or parsed.query or parsed.fragment or re.search(r'[\s<>"\\\x00-\x1f\x7f]', origin):
                raise ValueError('launch origins must be HTTPS (or HTTP loopback), without paths or credentials')
    seen = set()
    for index, task in enumerate(report['tasks']):
        location = f'tasks[{index}]'
        if not isinstance(task, dict):
            raise ValueError(f'{location} must be an object')
        for field in ('id', 'url', 'project', 'title', 'rating', 'assessment', 'next'):
            require_text(task, field, location)
        if task['id'] in seen:
            raise ValueError(f'duplicate task id: {task["id"]}')
        seen.add(task['id'])
        if task['rating'] not in RATINGS:
            raise ValueError(f'{location}.rating is unsupported')
        url = task['url']
        parsed = urlsplit(url)
        if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password or re.search(r'[\s<>"\\\x00-\x1f\x7f]', url):
            raise ValueError(f'{location}.url must be an HTTPS source link without credentials')
        for field in ('parent', 'recordId'):
            if field in task and not isinstance(task[field], str):
                raise ValueError(f'{location}.{field} must be a string')
        labels = task.get('labels', [])
        if not isinstance(labels, list) or any(not isinstance(label, str) or not label.strip() for label in labels):
            raise ValueError(f'{location}.labels must be a list of nonempty strings')
        if len(set(labels)) != len(labels):
            raise ValueError(f'{location}.labels must be unique')
        areas = [label for label in labels if label.startswith('area:')]
        if len(areas) > 1 or any(not re.fullmatch(r'area:[a-z0-9]+(?:-[a-z0-9]+)*', area) for area in areas):
            raise ValueError(f'{location}.labels must contain at most one area:<lowercase-slug> label')
        scope = task.get('investigation')
        if scope is not None:
            if not isinstance(scope, dict):
                raise ValueError(f'{location}.investigation must be an object')
            for field in ('status', 'summary', 'scope', 'files', 'checks', 'blockers', 'checkedAt', 'checkout', 'verification'):
                require_text(scope, field, location + '.investigation')
    return report


def render(report):
    validate(report)
    launch = report.get('launch')
    escape = lambda value: html.escape(str(value), quote=True)
    tasks = report['tasks']
    counts = collections.Counter(t['rating'] for t in tasks)
    projects = collections.Counter(t['project'] for t in tasks)
    areas = collections.Counter(area_for(t) for t in tasks)
    metrics = f'<div class="metric"><strong>{len(tasks)}</strong><span>Open records reviewed</span><small>{sum(bool(t.get("parent")) for t in tasks)} subtasks included</small></div>'
    metrics += ''.join(f'<div class="metric"><strong>{count}</strong><span>{escape(project)}</span></div>' for project, count in projects.items())
    complete = report['coverage']['complete']
    notice = f'<p class="notice"><strong>{"Coverage complete for the stated scope." if complete else "Partial coverage — review is incomplete."}</strong> {escape(report["coverage"]["summary"])}</p>'
    summary = ''.join(f'<tr><th scope="row">{rating}</th><td>{counts[rating]}</td><td>{escape(meaning)}</td></tr>' for rating, meaning in RATINGS.items())
    fallback = ''.join(f'<article><h3><a href="{escape(t["url"])}">{escape(t["id"])}</a> · {escape(t["title"])}</h3><p>{escape(t["project"])} · {escape(t["rating"])} · Area: {escape(area_name(area_for(t)))}</p><p>{escape(t["assessment"])}</p><p>{escape(t["next"])}</p>{fallback_scope(t.get("investigation"), escape)}</article>' for t in tasks)
    # Escape script terminators even though this block contains JSON, not code.
    data = json.dumps(report, ensure_ascii=False).replace('&', '\\u0026').replace('<', '\\u003c').replace('>', '\\u003e')
    values = {
        'TITLE': escape(report['title']), 'DESCRIPTION': escape(report['title']),
        'DATE': escape(report['reviewedAt']), 'SUBTITLE': escape(report['subtitle']),
        'COUNT': str(len(tasks)), 'METRICS': metrics, 'COVERAGE_NOTICE': notice,
        'FINDINGS': '<ol>' + ''.join(f'<li>{escape(x)}</li>' for x in report['findings']) + '</ol>' if report['findings'] else '<p>No cross-task findings recorded.</p>',
        'SUMMARY': summary, 'LIMITS': escape(report['limits']),
        'COVERAGE': escape(report['coverage']['summary']),
        'USAGE': 'Select tasks and copy a briefing. When T3 launching is configured, connect a server and explicitly start separate threads. Selection alone starts nothing.',
        'PROJECT_OPTIONS': ''.join(f'<option value="{escape(p)}">{escape(p)} ({n})</option>' for p, n in projects.items()),
        'AREA_OPTIONS': ''.join(f'<option value="{escape(area)}">{escape(area_name(area))} ({areas[area]})</option>' for area in sorted(areas)),
        'RATING_OPTIONS': ''.join(f'<option value="{r}">{r} ({counts[r]})</option>' for r in RATINGS),
        'DATA': data, 'FALLBACK': fallback,
        'LAUNCH_PANEL': (Path(__file__).resolve().parents[1] / 'assets/t3-launch.html').read_text(encoding='utf-8') if launch else '',
        'LAUNCH_SCRIPT': (Path(__file__).resolve().parents[1] / 'assets/t3-launch.js').read_text(encoding='utf-8') if launch else '',
    }
    template = (Path(__file__).resolve().parents[1] / 'assets/review.html').read_text(encoding='utf-8')
    # One substitution pass prevents user text resembling a token being expanded.
    return re.sub(r'%%([A-Z_]+)%%', lambda match: values[match[1]], template)


def area_for(task):
    """Read the primary functional area from canonical task labels."""
    return next((label for label in task.get('labels', []) if label.startswith('area:')), '__unassigned')


def area_name(area):
    if area == '__unassigned':
        return 'Unassigned'
    return ' '.join(word.upper() if word in ('cms', 'crm', 'ui') else word.capitalize() for word in area[5:].split('-'))


def fallback_scope(scope, escape):
    if not scope:
        return ''
    return '<h4>Code investigation</h4>' + ''.join(f'<p><strong>{escape(key)}:</strong> {escape(value)}</p>' for key, value in scope.items())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path, help='Assessed report JSON')
    parser.add_argument('output', type=Path, help='Standalone HTML output')
    args = parser.parse_args()
    if args.input.resolve() == args.output.resolve():
        parser.error('input and output must be different files')
    try:
        result = render(json.loads(args.input.read_text(encoding='utf-8')))
    except (ValueError, KeyError) as error:
        parser.error(str(error))
    args.output.write_text(result, encoding='utf-8')
    print(f'Generated {args.output}')


if __name__ == '__main__':
    main()
