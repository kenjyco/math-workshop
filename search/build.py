"""Render the portable course and its section-level search index."""
import argparse
from collections import defaultdict
from copy import deepcopy
from functools import partial
from hashlib import sha256
from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import posixpath
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unicodedata
from urllib.parse import urlsplit, urlunsplit
from xml.etree import ElementTree

sys.dont_write_bytecode = True
from browse import render_browse
from lesson import nodes, marker, passages, render_lessons
from verify import ADVANCED, MODELING, Page, citation_link, check_site, read_json, require, standard_urls

SEARCH = Path(__file__).resolve().parent
ROOT = SEARCH.parent
COLLECTIONS = ('teaching', 'examples')
READER = 'gfm-tex_math_dollars-tex_math_gfm'


def pandoc(data, source, target):
    return subprocess.run(['pandoc', '--from', source, '--to', target, '--wrap=none'],
                          input=data, stdout=subprocess.PIPE, check=True).stdout


def goal_grades():
    grades = {}
    assignments = []
    for path in (ROOT / 'goals').glob('*.md'):
        text = path.read_text(encoding='utf-8')
        for goal, section in re.findall(r'^## (G\d{2,})\. [^\n]+(.*?)(?=^## |\Z)', text, re.M | re.S):
            codes = re.findall(r'^\| \[((?:[K1-8]\.|HS[NAFGS]-)[A-Z]+\.[A-Z]\.\d+(?:\.[a-z])?)\]\(', section, re.M)
            require(len(codes) == len(set(codes)), f'{goal}: duplicate standard')
            assignments.extend(codes)
            evidence = {'HS' if code.startswith('HS') else code[0] for code in codes}
            require(len(evidence) == 1 and goal not in grades, f'{path.name}: {goal} grade evidence')
            grade = evidence.pop()
            title = {'K': 'Kindergarten', 'HS': 'High school'}.get(grade, 'Grade ' + grade)
            require(text.startswith('# ' + title), f'{goal}: inconsistent contract grade')
            grades[goal] = grade
    require(set(grades) == {f'G{i:02}' for i in range(1, 177)}, 'Incomplete goal contracts')
    require(set(assignments) == set(standard_urls()), 'Incomplete standards coverage')
    return grades


def unique_object(pairs):
    result = dict(pairs)
    require(len(result) == len(pairs), 'Duplicate source key')
    return result


def normalize_headings(blocks, aliases, named=()):
    """Put historical targets on the heading itself and keep its readable slug."""
    remaining = aliases.copy()
    output = []
    pending = None
    for block in blocks:
        raw = [node for node in nodes(block) if node['t'] in ('RawInline', 'RawBlock')]
        if raw and not marker(block):
            require(pending is None and block == {'t': 'Para', 'c': raw} and
                    len(raw) == 2 and all(n['t'] == 'RawInline' and n['c'][0] == 'html' for n in raw),
                    'Expected an empty historical anchor before a heading')
            anchor = ElementTree.fromstring(''.join(n['c'][1] for n in raw))
            pending = anchor.get('name')
            require(anchor.tag == 'a' and set(anchor.attrib) == {'name'} and not len(anchor)
                    and not anchor.text and (pending in remaining or pending in named), 'Unreviewed heading anchor')
            continue
        if pending is not None:
            require(block['t'] == 'Header', f'Detached anchor {pending}')
            _, attr, content = block['c']
            slug = attr[0]
            if pending in remaining:
                require(slug == remaining.pop(pending), f'{pending}: wrong heading {slug}')
            attr[0] = pending
            if slug != pending:
                content.insert(0, {'t': 'Span', 'c': [[slug, [], []], []]})
            pending = None
        output.append(block)
    require(pending is None and not remaining, 'Missing historical heading')
    return output


def course_inventory(grades):
    docs, headings, evidence, links = {}, {}, {}, defaultdict(set)
    sections = {}
    mapping = json.loads((ROOT / 'goals/worked-evidence.json').read_text(encoding='utf-8'),
                         object_pairs_hook=unique_object)
    records = {p.relative_to(ROOT).as_posix() for p in (ROOT / 'examples').rglob('*.md') if p.name != 'README.md'}
    require(set(mapping) == records, 'Incomplete worked evidence')
    named = defaultdict(set)
    for lesson in read_json(ROOT / 'lessons/manifest.json'):
        if grades[lesson['goal']] in {'5', '6', '7', '8', 'HS'}:
            for ref in lesson['sources'].values():
                path, heading = ref.split('#')
                named[path].add(heading)
    for collection in COLLECTIONS:
        for path in sorted((ROOT / collection).rglob('*.md')):
            src = path.relative_to(ROOT).as_posix()
            ast = json.loads(pandoc(path.read_bytes(), READER, 'json'))
            docs[src] = ast
            headings[src] = set()
            assignment = mapping.get(src)
            slices = assignment if isinstance(assignment, dict) else {}
            goal = assignment if isinstance(assignment, str) else None
            if src in records:
                grade = re.search(r'^(Kindergarten|High school|Grade [1-8]) · ', path.read_text(encoding='utf-8'), re.M)
                assigned = set(slices.values()) if slices else {goal}
                require(grade, f'{src}: missing worked grade')
                label = {'Kindergarten': 'K', 'High school': 'HS'}.get(grade[1], grade[1][-1])
                require(all(grades.get(g) == label for g in assigned),
                        f'{src}: worked grade disagrees with contract')
            aliases = {frag: frag.split('--', 1)[1] for frag in slices if re.match(r'g\d\d--', frag)}
            if src == 'examples/README.md':
                aliases = {'foundational-examples': 'worked-examples', 'grade-4-foundation': 'grade-4',
                           'grade-4-pilot': 'more-grade-4-examples'}
            ast['blocks'] = normalize_headings(ast['blocks'], aliases, named[src])
            sections[src] = passages(src, ast)
            seen_slices = set()
            parents = []
            for block in ast['blocks']:
                if block['t'] == 'Header':
                    level, (frag, _, _), _ = block['c']
                    require(frag and frag not in headings[src], f'{src}: duplicate heading {frag}')
                    headings[src].add(frag)
                    parents = [(n, k) for n, k in parents if n < level] + [(level, frag)]
                    if level == 2 and slices:
                        require(frag in slices, f'{src}: missing assignment for {frag}')
                        goal = slices[frag]
                        seen_slices.add(frag)
                    if goal and collection == 'examples':
                        evidence[src, frag] = goal
                if collection == 'teaching':
                    for node in nodes(block):
                        if node['t'] == 'Link':
                            url = urlsplit(node['c'][-1][0])
                            target = posixpath.normpath(posixpath.join(collection, url.path))
                            if target.startswith('examples/'):
                                for _, frag in parents:
                                    links[src, frag].add((target, url.fragment))
            require(seen_slices == set(slices), f'{src}: orphan worked section')
    return docs, headings, evidence, links, sections


def public_catalog(headings, evidence, links, grades):
    data = json.loads((SEARCH / 'catalog.json').read_text(encoding='utf-8'))
    ids, locations, covered, worked_goals, terms = set(), set(), set(), set(), set()
    chapter_links = defaultdict(set)
    for (src, _), targets in links.items():
        chapter_links[src].update(targets)
    result = []
    for dest in data['destinations']:
        src, sep, frag = dest['source'].partition('#')
        key = src, frag
        kind = src.split('/')[0]
        require(kind in ('examples', 'teaching') and dest['type'] == {'teaching':'chapter', 'examples':'example'}[kind],
                f'{src}: unsupported result type')
        require(sep and frag in headings.get(src, set()) and key not in locations, f'Bad or duplicate target {src}#{frag}')
        require(re.fullmatch('[a-z0-9-]+', dest['id']) and dest['id'] not in ids, f'Invalid ID {dest["id"]}')
        require(dest['title'].strip() and dest['preview'].strip() and dest['claims'], f'{key}: missing description')
        ids.add(dest['id'])
        locations.add(key)
        covered.add(src)
        claims = []
        for claim in dest['claims']:
            goal = claim['goal']
            require(goal in grades and claim['relation'] in ('direct', 'related', 'prerequisite'), f'{key}: {claim}')
            if kind == 'examples':
                require(evidence.get(key) == goal, f'{key}: worked section does not support {goal}')
                worked_goals.add(goal)
            else:
                worked = tuple(claim['worked'].split('#'))
                require(worked in chapter_links[src] and evidence.get(worked) == goal,
                        f'{key}: worked evidence {worked} does not support {goal}')
                require(any(evidence.get(link) == goal for link in links[key]),
                        f'{key}: section needs a worked source link supporting {goal}')
            require(claim['terms'] and all(t.strip() for t in claim['terms']) and claim['reason'].strip()
                    and isinstance(claim['order'], int), f'{key}: incomplete evidence')
            terms.update(claim['terms'])
            fields = ('terms', 'relation', 'reason', 'order', 'alias', 'preview')
            require(set(claim) <= set(fields) | {'worked', 'goal'}, f'{key}: unknown claim field')
            public_claim = {k: claim[k] for k in fields if k in claim}
            claims.append(dict(public_claim, grade=grades[goal]))
        public = {field:dest[field] for field in ('id', 'type', 'title', 'preview')}
        result.append(dict(public, url=src[:-3] + '.html#' + frag, claims=claims))
    expected = {src for src in headings if not src.endswith('/README.md')}
    require(covered == expected and worked_goals == set(grades), 'Missing worked records, chapters or goal routes')
    require(set(data['variants'].values()) <= terms, 'Unknown vocabulary variant target')
    return {'variants': data['variants'], 'destinations': result}



def inline_text(content):
    return ''.join(n['c'] if n['t'] == 'Str' else ' ' for n in nodes(content)
                   if n['t'] in ('Str', 'Space', 'SoftBreak'))


def resolve_standards(inventory, docs, evidence, links, grades, catalog):
    """Join exact cited and reviewed passages before converting source routes to HTML."""
    rows = inventory['standards']
    citations = defaultdict(list)
    labels = {}
    titles = {}
    urls = standard_urls()
    require(rows.keys() == urls.keys(), 'Standards inventory disagrees with the course')
    for src, ast in docs.items():
        for block in ast['blocks']:
            if block['t'] == 'Header':
                level, (frag, _, _), content = block['c']
                location = src + '#' + frag
                labels[location] = inline_text(content)
                if level == 1:
                    titles[src] = labels[location]
            for node in nodes(block):
                if node['t'] == 'Link' and citation_link(node['c'][-1][0]):
                    code = inline_text(node['c'][1])
                    require(src.startswith('examples/') and node['c'][-1][0] == urls.get(code),
                            f'{src}: incorrect reference {code}')
                    citations[code].append(location)

    by_source = {d['url'].replace('.html#', '.md#'): d for d in catalog['destinations']}
    result = {}
    extra = {}
    for code, row in rows.items():
        parts = code.replace('-', '.', 1).split('.')
        if parts[0].startswith('HS'):
            parts[0] = 'HS'
        grade = row['grade']
        require(row['url'] == urls[code] and grade == parts[0] and row['domain'] == parts[1]
                and row['subpart'] == (parts[4] if len(parts) > 4 else None)
                and row['boundary'] is False, f'{code}: identifier mismatch')
        require(sorted(citations[code]) == sorted(row['citations']), f'{code}: citation headings')
        physical = []
        for target in dict.fromkeys(row['citations']):
            record = titles[target.split('#')[0]]
            citation = dict(record=record, heading=labels[target])
            if grade == "5":
                citation["grade"] = grades[evidence[tuple(target.split("#"))]]
            physical.append(citation)
        worked = []
        for target in row['worked']:
            key = tuple(target.split('#'))
            require(target in labels and key in evidence and
                    grades[evidence[key]] == ('4' if row['boundary'] else grade),
                    f'{code}: incorrect worked grade or section {target}')
            if target in by_source:
                card = by_source[target]
                require(card['type'] == 'example' and any(c['grade'] == grade for c in card['claims']),
                        f'{code}: worked card grade')
            else:
                # A reviewed example need not have a classroom vocabulary claim.
                # Keep the exact heading until all routed examples are available.
                extra[reader_url(target)] = (target, labels[target])
            worked.append(reader_url(target))
        teaching = []
        for join in row['teaching']:
            card = by_source[join['source']]
            key = tuple(join['source'].split('#'))
            require(card['type'] == 'chapter' and any(c['grade'] == grade for c in card['claims'])
                    and join['worked'] and join['reason'].strip(), f'{code}: teaching evidence')
            for target in join['worked']:
                require(target in row['worked'] and tuple(target.split('#')) in links[key],
                        f'{code}: missing worked link at {join["source"]}')
            teaching.append(dict(id=card['id'], reason=join['reason']))
        result[code] = dict(grade=grade, url=urls[code], boundary=row['boundary'],
                            citations=physical, worked=worked, teaching=teaching)

    for phrase, matches in inventory['phrases'].items():
        require(phrase.strip().lower() == phrase and len({m['code'] for m in matches}) == len(matches)
                and all(m['code'] in rows and m['provenance'] in {'numbered', 'cluster', 'strategy', 'worked'}
                        for m in matches), f'Invalid phrase associations: {phrase}')
    return result, extra


def standard_passages(catalog, inventory, lessons, grades, extra):
    """Bind code-only examples and individual lesson steps without changing keyword rankings."""
    projection = catalog['projection']['destinations']
    examples = {d['url']: d['id'] for d in [*projection, *catalog['destinations']] if d['type'] == 'example'}
    catalog['standardExamples'] = []
    previews = inventory['workedPreviews']
    for url, (target, title) in extra.items():
        if url not in examples:
            path, heading = url.split('#')
            ident = f'worked-{Path(path).stem}--{heading}'
            preview = previews.get(target)
            require(isinstance(preview, str) and preview.strip(), f'{target}: missing worked preview')
            catalog['standardExamples'].append(dict(id=ident, type='example', url=url,
                                                    title=title, preview=preview))
            examples[url] = ident

    lesson_cards = {d['url']: d for d in projection if d['type'] == 'lesson'}
    by_slug = {lesson['id']: lesson for lesson in lessons}
    steps = {}
    for code, record in inventory['standards'].items():
        row = catalog['standards'][code]
        row['worked'] = [examples[url] for url in row['worked']]
        early = record['grade'] in {'K', '1', '2', '3', '4'}
        targets = []
        for target in record['lessons']:
            slug, block_id = target.split('#')
            lesson = by_slug[slug]
            block = next(b for b in lesson['blocks'] if b['id'] == block_id)
            source = lesson['sources'][block['source']]
            url = f'lessons/{slug}.html#{block_id}'
            require(grades[lesson['goal']] == record['grade'] and 'feedback' not in block
                    and 'summary' not in block and block_id not in {'parent', 'standard', 'standards'},
                    f'{code}: target outside visible instruction at {target}')
            if not early:
                card = lesson_cards.get(url)
                require(card and source in record['worked']
                        and all(c['grade'] == record['grade'] for c in card['claims']),
                        f'{code}: lesson target needs visible same-grade worked evidence at {target}')
            label = block.get('title') or inventory['stepNames'][target]
            steps[url] = dict(title=lesson['title'], step=label)
            targets.append(url)
        require((early or targets) and len(targets) == len(set(targets)),
                f'{code}: missing or duplicate lesson targets')
        row['lessons'] = targets
        if record['grade'] == 'HS':
            row.update(domain=code[:3], advanced=code in ADVANCED, modeling=code in MODELING)
    catalog['standardSteps'] = steps


def reader_url(source):
    path, heading = source.split('#')
    return path[:-3] + '.html#' + heading


class RoutePage(HTMLParser):
    """Collect displayed HTML inside lesson blocks and historical heading sections."""

    VOID = set('area base br col embed hr img input link meta param source track wbr'.split())

    def __init__(self, path, name):
        super().__init__()
        self.lesson = name.startswith('lessons/')
        self.directory = posixpath.dirname(name)
        self.stack, self.records = [], {}
        self.heading = self.table = self.row = self.cell = None
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        _, parent, concealed, _ = self.stack[-1] if self.stack else (None, None, False, '')
        concealed = (concealed or 'hidden' in attrs or attrs.get('aria-hidden') == 'true'
                     or tag in ('script', 'style', 'template')
                     or (tag == 'details' and 'open' not in attrs)
                     or re.search(r'(?:display:\s*none|visibility:\s*hidden)', attrs.get('style', '')))
        ident = attrs.get('id')
        if ident and (self.lesson or re.fullmatch(r'h[1-6]', tag)):
            require(ident not in self.records, f'Duplicate route anchor: {ident}')
            self.records[ident] = dict(text=[], images=[], tables=[], pre=0, panels=[], hidden=concealed)
            if not self.lesson:
                self.heading = ident
        record = self.records.get((ident or parent) if self.lesson else self.heading)
        if record is not None and not concealed:
            if tag == 'img':
                record['images'].append(posixpath.normpath(posixpath.join(self.directory, attrs['src'])))
                record['panels'].extend(self.image_panels())
            elif tag == 'pre':
                record['pre'] += 1
            elif tag == 'table':
                self.table = []
                record['tables'].append(self.table)
            elif tag == 'tr' and self.table is not None:
                self.row = []
                self.table.append(self.row)
            elif tag in ('td', 'th') and self.row is not None:
                self.cell = []
                self.row.append(self.cell)
        if tag not in self.VOID:
            self.stack.append((tag, (ident or parent) if self.lesson else None, concealed, attrs.get('class', '')))

    def image_panels(self):
        for _, _, _, classes in self.stack:
            names = classes.split()
            if 'button-panel' in names:
                for panel in ('top', 'bottom'):
                    if panel in names:
                        yield panel

    def handle_endtag(self, tag):
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()
        if tag in ('td', 'th'):
            self.cell = None
        elif tag == 'tr':
            self.row = None
        elif tag == 'table':
            self.table = None
        elif tag == 'main':
            self.heading = None

    def handle_data(self, data):
        if not self.stack or self.stack[-1][2]:
            return
        ident = self.stack[-1][1] if self.lesson else self.heading
        if ident in self.records:
            self.records[ident]['text'].append(data)
            if self.cell is not None:
                self.cell.append(data)


def route_fields(row, required, optional=()):
    require(isinstance(row, dict) and set(required) <= row.keys() <= set(required) | set(optional),
            f'Unrecognized search routing fields: {row}')


def route_copy(copy):
    route_fields(copy, ('reason', 'preview'))
    require(all(isinstance(text, str) and text.strip() for text in copy.values()), 'Empty route card copy')
    return copy


def route_vocabulary(catalog, data, projected):
    legacy = ('block rod bundle group array model product quotient fraction strip plot number estimate bond line '
              'graph problem clock shape pattern factor pair multiple triangle quadrilateral decimal share conversion '
              'algorithm sum remainder').split()
    plurals = {word + 's': word for word in legacy}
    for plural, singular in data['pluralPairs'].items():
        require(isinstance(singular, str) and re.fullmatch(r'[a-z]+', plural) and re.fullmatch(r'[a-z]+', singular)
                and plural == singular + 's' and plural not in plurals, f'Invalid plural pair: {plural}')
        plurals[plural] = singular

    def normalize(label):
        require(isinstance(label, str) and label.strip(), 'Empty search vocabulary')
        # Match the browser's atomic treatment of mathematical notation.
        value = unicodedata.normalize('NFKC', label.replace('²', '^2')).lower().strip()
        value = ''.join('-' if unicodedata.category(c) == 'Pd' else c for c in value)
        if re.search(r'[+=*×⋅·÷%√^/⁄−]|-\s*\d|[^\W_]\s*\(', value):
            formula = ''.join(value.split()).replace('−', '-').replace('⁄', '/')
            return re.sub('[×⋅·]', '*', formula)
        words = re.findall(r'[^\W_]+', value)
        require(words, f'No words in vocabulary: {label}')
        return ' '.join(plurals.get(word, word) for word in words)

    terms = {normalize(term) for dest in projected for claim in dest['claims'] for term in claim['terms']}
    vocabulary = {term: term for term in terms}
    for variants in (catalog['variants'], data['variants']):
        for spelling, target in variants.items():
            key, term = normalize(spelling), normalize(target)
            require(term in terms and vocabulary.setdefault(key, term) == term,
                    f'Conflicting or missing vocabulary target: {spelling}')
    for label, options in data['ambiguity'].items():
        key = normalize(label)
        require(isinstance(options, list), f'{label}: expected ambiguity choices')
        choices = [normalize(option) for option in options]
        require(key not in vocabulary and choices and len(set(choices)) == len(choices)
                and all(choice in vocabulary for choice in choices), f'Invalid ambiguity: {label}')


def compile_routes(out, catalog, lessons, grades, evidence, sections):
    """Keep the historical ledger intact and compile claims at checked visible landings."""
    data = json.loads((SEARCH / 'routes.json').read_text(encoding='utf-8'), object_pairs_hook=unique_object)
    route_fields(data, ('version', 'bindings', 'claims', 'additionalClaims', 'variants', 'pluralPairs',
                        'ambiguity', 'standardReasons', 'lessonTitles'))
    require(type(data['version']) is int and data['version'] == 1, 'Unsupported search routing version')
    authored = json.loads((SEARCH / 'catalog.json').read_text(encoding='utf-8'), object_pairs_hook=unique_object)
    origins = {row['id']: row for row in authored['destinations']}
    old_cards = {row['id']: row for row in catalog['destinations']}
    decisions, used_bindings, entries, pages = {}, set(), {}, {}
    manifest = {lesson['id']: lesson for lesson in lessons}
    actual = {}
    titles = data['lessonTitles']
    require(titles.keys() <= manifest.keys() and all(title.strip() for title in titles.values()),
            'Invalid lesson search card titles')

    def rendered(url):
        name, frag = url.split('#')
        if name not in pages:
            pages[name] = RoutePage(out / name, name)
        record = pages[name].records.get(frag)
        require(record is not None and not record['hidden'], f'{url}: missing or concealed search target')
        return record

    def validate_witness(url, witness):
        route_fields(witness, ('text', 'images', 'tables', 'pre'), ('panel', 'math', 'table'))
        record = rendered(url)
        compact = lambda text: ''.join(text.split())
        text = compact(''.join(record['text']))
        samples = [witness['text'], *witness.get('math', [])]
        require(all(compact(sample) and compact(sample) in text for sample in samples),
                f'{url}: visible mathematical text differs from review')
        require((record['images'], record['pre'], len(record['tables'])) ==
                (witness['images'], witness['pre'], witness['tables']),
                f'{url}: displayed image, table, or text diagram differs from review')
        require(record['panels'] == ([witness['panel']] if 'panel' in witness else []),
                f'{url}: displayed image panel differs from review')
        if 'table' in witness:
            expected = [['×', *map(str, range(10))]]
            expected.extend([[str(a), *(str(a * b) for b in range(10))] for a in range(10)])
            tables = [[[''.join(cell).strip() for cell in row] for row in table] for table in record['tables']]
            require(witness['table'] == 'multiplication-facts-0-9' and tables == [expected],
                    f'{url}: expected the complete 0–9 multiplication table')

    for key, binding in data['bindings'].items():
        route_fields(binding, ('source', 'part', 'goal', 'witness'))
        slug, _, block_id = key.partition('#')
        lesson = manifest.get(slug)
        require(lesson and lesson['goal'] == binding['goal'], f'{key}: mismatched lesson or goal')
        index = next((i for i, block in enumerate(lesson['blocks']) if block['id'] == block_id), None)
        require(index is not None, f'{key}: missing or concealed lesson block')
        block = lesson['blocks'][index]
        ref = lesson['sources'][block['source']]
        require(not ('summary' in block or 'feedback' in block) and
                (ref, block.get('part')) == (binding['source'], binding['part']),
                f'{key}: wrong source part, disclosure or practice')
        src, heading = ref.split('#')
        require(sections[src][heading, binding['part']], f'{key}: empty source part')
        url = 'lessons/' + slug + '.html#' + block_id
        validate_witness(url, binding['witness'])
        actual[key] = (lesson, index, url)

    def route_landing(route, goal):
        key = route['target']
        require(key in actual, f'Unknown lesson binding: {key}')
        lesson, index, url = actual[key]
        require(lesson['goal'] == goal, f'{key}: wrong goal or grade for {goal}')
        adjacent = route.get('alongside', [])
        block_keys = [key, *adjacent]
        require(len(set(block_keys)) == len(block_keys) and all(k in actual for k in adjacent),
                f'{key}: invalid accompanying blocks')
        indexes = sorted(actual[k][1] for k in block_keys)
        require(all(actual[k][0] is lesson for k in block_keys)
                and indexes == list(range(indexes[0], indexes[-1] + 1)),
                f'{key}: evidence must come from consecutive visible blocks of the same lesson')
        used_bindings.update(block_keys)
        return dict(id='lesson-' + lesson['id'], url=url, title=titles.get(lesson['id'], lesson['title']),
                    type='lesson', preview='')

    def add(card, claim):
        landing = entries.setdefault(card['url'], dict(card, claims=[]))
        require((landing['id'], landing['type']) == (card['id'], card['type']),
                f'{card["url"]}: conflicting search IDs')
        landing['claims'].append(claim)

    for row in data['claims']:
        route_fields(row, ('id', 'source', 'order', 'signature', 'partitions'), ('fallbackCopy',))
        key = row['id'], row['order']
        require(key not in decisions, f'Duplicate historical claim: {key}')
        decisions[key] = row

    fallbacks = []
    partitions_by_origin = {}
    for ident, card in old_cards.items():
        rendered(card['url'])
        origin = origins[ident]
        public = {key: value for key, value in card.items() if key != 'claims'}
        safe = []
        heading_copy = None
        for raw, claim in zip(origin['claims'], card['claims']):
            key = ident, raw['order']
            require(key in decisions, f'Missing historical claim: {key}')
            row = decisions.pop(key)
            signature = [ident, origin['source'], origin['title'], origin['preview'], claim['grade'], raw]
            encoded = json.dumps(signature, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
            require(row['source'] == origin['source'] and row['signature'] == sha256(encoded).hexdigest(),
                    f'{key}: original search evidence changed')
            common = dict(claim, origin=ident, preview=claim.get('preview', card['preview']))
            fallback = route_copy(row['fallbackCopy']) if 'fallbackCopy' in row else {}
            if fallback and heading_copy is None:
                heading_copy = fallback['preview']
            safe.append(dict(common, **fallback))
            parts = row['partitions']
            require(isinstance(parts, list) and parts, f'{key}: missing term partitions')
            for part in parts:
                route_fields(part, ('terms',), ('target', 'alongside', 'copy'))
                require(isinstance(part['terms'], list) and part['terms'], f'{key}: empty term partition')
            terms = [term for part in parts for term in part['terms']]
            require(len(terms) == len(set(terms)) and set(terms) == set(claim['terms']),
                    f'{key}: historical terms must form an exhaustive disjoint partition')
            targets = set()
            for part in parts:
                landing = route_landing(part, raw['goal']) if 'target' in part else public
                require('target' in part or 'alongside' not in part, f'{key}: historical companion block')
                require(landing['url'] not in targets, f'{key}: duplicate partition at {landing["url"]}')
                targets.add(landing['url'])
                copy = route_copy(part['copy']) if 'copy' in part else {}
                add(landing, dict(common, terms=part['terms'], **copy))
            partitions_by_origin[f'{ident}@{raw["order"]}'] = (claim['grade'], targets)
        fallbacks.append(dict(public, claims=safe, preview=heading_copy or public['preview']))
    require(not decisions, f'Unknown original claim keys: {list(decisions)}')

    keys = set()
    orders = {claim['order'] for row in old_cards.values() for claim in row['claims']}
    historical = set(old_cards)
    for row in data['additionalClaims']:
        route_fields(row, ('key', 'terms', 'goal', 'worked', 'relation', 'order', 'reason', 'preview'),
                     ('target', 'historical', 'alongside', 'replaces'))
        key, goal = row['key'], row['goal']
        require(re.fullmatch(r'[a-z0-9-]+', key) and key not in keys and
                type(row['order']) is int and row['order'] not in orders, f'{key}: duplicate addition identity')
        require(row['relation'] in ('direct', 'related', 'prerequisite') and isinstance(row['terms'], list) and row['terms'] and
                len(row['terms']) == len(set(row['terms'])) and
                evidence.get(tuple(row['worked'].split('#'))) == goal, f'{key}: invalid worked evidence or claim')
        keys.add(key)
        orders.add(row['order'])
        copy = route_copy({field: row[field] for field in ('reason', 'preview')})
        claim = dict(copy, key=key, terms=row['terms'], order=row['order'], relation=row['relation'],
                     grade=grades[goal])
        require(('target' in row) != ('historical' in row), f'{key}: expected one destination')
        if 'target' in row:
            card = route_landing(row, goal)
            lesson = actual[row['target']][0]
            require(row['worked'] in lesson['sources'].values(), f'{key}: worked passage is not bound to the lesson')
        else:
            old = row['historical']
            route_fields(old, ('id', 'type', 'title', 'source', 'witness'))
            require(old['id'] not in historical and re.fullmatch(r'[a-z0-9-]+', old['id']) and
                    old['title'].strip() and old['type'] == 'example' and old['source'] == row['worked'] and
                    'alongside' not in row and 'replaces' not in row, f'{key}: invalid historical addition')
            historical.add(old['id'])
            url = reader_url(old['source'])
            validate_witness(url, old['witness'])
            card = dict(id=old['id'], title=old['title'], type=old['type'], url=url, preview=copy['preview'])
        if 'replaces' in row:
            urls = {card['url'], *(actual[k][2] for k in row.get('alongside', []))}
            replaced = row['replaces']
            require(replaced and len(set(replaced)) == len(replaced), f'{key}: duplicate replacement origin')
            for ref in replaced:
                grade, targets = partitions_by_origin.get(ref, (None, set()))
                require(grade == claim['grade'] and len(targets) > 1 and targets <= urls,
                        f'{key}: replacement lacks visible evidence for the original conjunction {ref}')
            claim['replaces'] = [ref.rsplit('@', 1)[0] for ref in replaced]
        add(card, claim)

    require(used_bindings == set(actual), f'Unreferenced routing bindings: {sorted(set(actual) - used_bindings)}')
    projected = list(entries.values())
    route_vocabulary(catalog, data, projected)
    for code, reasons in data['standardReasons'].items():
        joins = {join['id'] for join in catalog['standards'].get(code, {}).get('teaching', [])}
        require(reasons and reasons.keys() <= joins and all(copy.strip() for copy in reasons.values()),
                f'{code}: unsupported standards card copy')
    return {key: data[key] for key in ('variants', 'pluralPairs', 'ambiguity', 'standardReasons')} | {
        'destinations': projected, 'fallbacks': fallbacks,
        'lessonHomes': {f'lessons/{slug}.html': lesson['sources'][lesson['home']].replace('.md#', '.html#')
                        for slug, lesson in manifest.items()},
    }


def reader_citations(src, blocks):
    # The three early records mix reference prose with publisher citations.
    # Project only these five bibliographic paragraphs into the published reader.
    pages = {
        'examples/four-region-multiplication.md': {29, 35},
        'examples/quotient-zero-and-capacity.md': {29, 30},
        'examples/rectangle-reflection.md': {32},
    }.get(src)
    if not pages:
        return
    seen = set()
    for block in blocks:
        if block['t'] != 'Para':
            continue
        links = [node for node in nodes(block) if node['t'] == 'Link']
        if not links:
            continue
        label = inline_text(links[-1]['c'][1])
        citation = re.fullmatch(r'Common Core State Standards for Mathematics, p\. (\d+)', label)
        if not citation:
            continue
        page = int(citation[1])
        require(page in pages and page not in seen, f'{src}: unexpected publisher citation')
        seen.add(page)
        # Keep the original sentence describing this record's own product.
        content = []
        if src == 'examples/four-region-multiplication.md' and page == 29:
            start = next(i for i, node in enumerate(block['c']) if node == {'t': 'Str', 'c': 'This'})
            content.extend(block['c'][start:-1])
        if page == 35:
            content.extend([{'t': 'Str', 'c': 'Grade'}, {'t': 'Space'}, {'t': 'Str', 'c': '5'},
                            {'t': 'Space'}])
        for link in links:
            content.extend([link, {'t': 'Space'}])
        block['c'] = content[:-1]
    require(seen == pages, f'{src}: missing publisher citation')


def reader_navigation(src, up):
    routes = (('index.html', 'Search'), ('browse.html', 'Browse math'))
    links = []
    for target, label in routes:
        current = ' aria-current="page"' if src == target else ''
        links.append(f'<a href="{up}/{target}"{current}>{label}</a>')
    return '<nav aria-label="Course" class="course-links">' + ' '.join(links) + '</nav>'


def render_blocks(src, blocks, dest, local, *, docs, targets, out):
    ast = dict(docs[src], blocks=deepcopy(blocks))
    source_page = src[:-3] + '.html'
    for node in nodes(ast['blocks']):
        if node['t'] not in ('Link', 'Image'):
            continue
        pair = node['c'][-1]
        url = urlsplit(pair[0])
        if url.scheme in ('https', 'http') and node['t'] == 'Link':
            continue
        require(not url.scheme and not url.netloc and not url.path.startswith('/'), f'{src}: {pair[0]}')
        target = posixpath.normpath(posixpath.join(posixpath.dirname(src), url.path)) if url.path else src
        if target in docs:
            require(not url.fragment or url.fragment in targets[target], f'{src}: missing {pair[0]}')
            ref = target + '#' + url.fragment
            if ref in local and not url.query:
                pair[0] = '#' + local[ref]
                continue
            target = target[:-3] + '.html'
        else:
            asset = ROOT / target
            require(target.startswith('examples/') and asset.suffix == '.svg' and asset.is_file(),
                    f'{src}: missing or unsupported target {pair[0]}')
            (out / target).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(asset, out / target)
        path = posixpath.relpath(target, posixpath.dirname(dest)) if url.path or source_page != dest else ''
        pair[0] = urlunsplit(('', '', path, url.query, url.fragment))
    html = pandoc(json.dumps(ast).encode(), 'json', 'html5').decode()
    return re.sub(r'<table(?=[ >])', '<div class="table-scroll"><table', html).replace('</table>', '</table></div>')


def standalone_parts(lessons, grades, sections, render):
    """Include each question and separate its solution even on direct reader visits."""
    before, after = defaultdict(list), defaultdict(list)

    def html(value):
        return {'t': 'RawBlock', 'c': ['html', value]}

    for lesson in lessons:
        grade = grades[lesson['goal']]
        practice = next(b for b in lesson['blocks'] if 'feedback' in b)
        src, heading = lesson['sources'][practice['source']].split('#')
        # Only the secondary readers borrow the opening question from a chapter.
        if grade in {'6', '7', '8', 'HS'}:
            dest = src[:-3] + '.html'
            chapter, home = lesson['sources']['chapter'].split('#')
            opening = sections[chapter][home, lesson['blocks'][0]['part']]
            question = render(chapter, opening, dest, {})
            first = sections[src][heading, None][0]
            require(id(first) not in before, f'{src}#{heading}: shared opening')
            before[id(first)].append(html(f'<div class="reader-question">{question}</div>'))
        # Early readers can share a heading. Mark each named task at its own
        # first block. Grade 5 already has labels in the authored text.
        if grade != '5':
            task = sections[src][heading, practice['part']]
            label = 'Practice' if grade in {'K', '1', '2', '3', '4'} else 'Try it'
            before[id(task[0])].append(html(f'<p><strong>{label} · {escape(practice["title"])}</strong></p>'))
        feedback = practice['feedback']
        answer = sections[src][heading, feedback['part']]
        require(id(answer[0]) not in before, f'{src}#{heading}: repeated feedback')
        summary = escape(feedback['summary'])
        before[id(answer[0])].append(html(f'<details><summary>{summary}</summary>'))
        after[id(answer[-1])].append(html('</details>'))
    return before, after


def write_course(out):
    grades = goal_grades()
    docs, headings, evidence, links, sections = course_inventory(grades)
    catalog = public_catalog(headings, evidence, links, grades)
    inventory = read_json(SEARCH / 'standards.json')
    catalog['standards'], extra = resolve_standards(inventory, docs, evidence, links, grades, catalog)
    catalog['phrases'] = inventory['phrases']
    for src, ast in docs.items():
        reader_citations(src, ast['blocks'])

    # Historical headings carry their readable alias in a child span.
    targets = {src: ids | {n['c'][0][0] for n in nodes(docs[src]['blocks']) if n['t'] == 'Span'}
               for src, ids in headings.items()}
    render_selection = partial(render_blocks, docs=docs, targets=targets, out=out)
    lessons = json.loads((ROOT / 'lessons/manifest.json').read_text(encoding='utf-8'), object_pairs_hook=unique_object)
    entries = render_lessons(out, lessons, sections, evidence, links, render_selection, reader_navigation)
    render_browse(out, docs, lessons, grades, inline_text, reader_navigation)
    before, after = standalone_parts(lessons, grades, sections, render_selection)
    for src, ast in docs.items():
        dest = src[:-3] + '.html'
        page = out / dest
        page.parent.mkdir(parents=True, exist_ok=True)
        blocks = []
        for block in ast['blocks']:
            blocks.extend(before.get(id(block), ()))
            blocks.append(block)
            blocks.extend(after.get(id(block), ()))
            if block['t'] == 'Header':
                for entry in entries.get((src, block['c'][1][0]), []):
                    blocks.append({'t': 'RawBlock', 'c': ['html', entry]})
        html = render_selection(src, blocks, dest, {})
        title = next(line[2:] for line in (ROOT / src).read_text(encoding='utf-8').splitlines() if line.startswith('# '))
        up = os.path.relpath(out, page.parent)
        page.write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · Math Workshop</title><link rel="stylesheet" href="{up}/style.css"></head>
<body><header class="reader-nav">{reader_navigation(page.relative_to(out).as_posix(), up)}</header>
<main class="reader">{html}</main></body></html>
''', encoding='utf-8')
        require(Page(page).headings == headings[src], f'{src}: HTML heading identifiers changed')
    for asset in ('reading-position.js', 'representations.js'):
        shutil.copyfile(ROOT / 'lessons' / asset, out / 'lessons' / asset)
    families = {key.split('/')[0] for lesson in lessons for block in lesson['blocks']
                for key in block.get('representation', '').split() if '/' in key}
    if families:
        folder = out / 'lessons/representations'
        folder.mkdir()
        for family in sorted(families):
            name = family + '.js'
            shutil.copyfile(ROOT / 'lessons/representations' / name, folder / name)
    for asset in ('index.html', 'style.css', 'search.js', 'browse.js'):
        shutil.copyfile(SEARCH / asset, out / asset)
    catalog['projection'] = compile_routes(out, catalog, lessons, grades, evidence, sections)
    standard_passages(catalog, inventory, lessons, grades, extra)
    (out / 'index.json').write_text(json.dumps(catalog, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


def render(out):
    write_course(out)
    return check_site(out)


def build(out):
    out = out.resolve()
    require(not out.is_relative_to(ROOT) and not out.exists(), 'Choose a fresh output path outside the source tree')
    out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as temp:
        site = Path(temp) / 'site'
        stats = render(site)
        out.mkdir()  # Exclusive reservation, including when another build finishes first.
        site.replace(out)
    print('Built', out.name, stats)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    build(parser.parse_args().out)
