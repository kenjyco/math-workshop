"""Check the pinned course, rendered bundle and reproducibility without Git."""
import argparse
from collections import Counter, defaultdict
from functools import lru_cache
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import posixpath
import re
import subprocess
import sys
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PINNED = {
    'foundation': (242, '57f4621c899338f2f98386898b7f99ac840c66542ef1b9582a5d9966d1c20844'),
    'teaching': (23, '853c54ea99c569b929266f392db55566642480d3597d25aadbd6287844e0b543'),
}
REVIEWED_SITE = 'b254fe48b195b4eb53d01d8e0c530b5e2864e4bb2418a2d6b7cae0f23f213414'
SEARCH_FILES = {
    'README.md', 'browse.js', 'browse.py', 'build.py', 'catalog.json', 'index.html',
    'lesson.py', 'routes.json', 'search.js', 'standards.json', 'style.css', 'verify.py',
}
PROTECTED_SEARCH = {
    'browse.js': 'd6e59097768b46588daa7b816cebed1dc74665922a2fc97e85ade4489fd5f62c',
    'browse.py': 'bad8ad7dc3b14584bd216ab661261356235c4a7ae79a526ad81f45cb5a448b92',
    'index.html': '0d06a51485f14f2a37a384899cd516571eb26d81774a6d3f76e0b70fc503e7ce',
    'lesson.py': '834b35a4e4a32e25703123450728835b8e0596aa511d7338579e52bb8402a271',
    'style.css': '907245d0ea1d9aeaa1a6a9c60ef37f51436a5976daf64033a671d483d432c24b',
}
REVIEWED_ROUTES = '838b8c77873c931e34b3fdaf48c99e78e5c9c349f51c772b91cb2af4b1066911'
PROTECTED_SITE = 'd3c8f0e1f45dad1d359a249e5e66a8cefe843c31aaf743285c7f507ae8e14488'
BUTTON_LESSON = 'lessons/sharing-or-packing.html'
CART_LESSON = 'lessons/trades-across-empty-tens.html'
AREA_LESSON = 'lessons/area-model-to-written-rows.html'
# Reviewed entry headings and stable visible blocks, independent of the composition manifest.
LESSON_HOMES = {
    BUTTON_LESSON: 'teaching/09-equal-groups.html#what-does-the-missing-number-count',
    CART_LESSON: 'teaching/06-bundles-and-trades.html#open-a-pack-before-taking-any-away',
    AREA_LESSON: 'teaching/18-partial-products.html#trace-each-row-to-its-part-of-the-rectangle',
    'lessons/count-once-around.html': 'teaching/01-counting-a-collection.html#where-should-my-finger-stop',
    'lessons/tile-widths-end-to-end.html': 'teaching/05-measuring-length.html#line-up-the-starting-ends',
    'lessons/measure-between-marks.html': 'teaching/05-measuring-length.html#a-ruler-remembers-all-the-tile-ends',
    'lessons/rows-cells-and-crossings.html': 'teaching/09-equal-groups.html#touch-a-dot-then-touch-a-space',
    'lessons/cover-with-square-units.html': 'teaching/12-area-and-perimeter.html#what-does-one-tile-measure',
    'lessons/count-fraction-jumps.html': 'teaching/13-shares-to-fractions.html#count-spaces-from-zero',
    'lessons/count-across-a-row.html': 'teaching/01-counting-a-collection.html#give-each-button-one-word',
    'lessons/match-before-comparing.html': 'teaching/01-counting-a-collection.html#give-each-spoon-a-partner',
    'lessons/move-the-divider.html': 'teaching/03-parts-and-equality.html#put-the-buttons-back',
    'lessons/fill-ten-or-go-beyond.html': 'teaching/03-parts-and-equality.html#listen-for-what-ten-means',
    'lessons/move-two-to-make-ten.html': 'teaching/03-parts-and-equality.html#listen-for-what-ten-means',
    'lessons/balance-the-equation.html': 'teaching/03-parts-and-equality.html#read-both-sides',
    'lessons/find-the-hidden-quantity.html': 'teaching/04-additive-stories.html#cover-the-quantity-the-story-asks-for',
    'lessons/past-the-ticket-subtotal.html': 'teaching/04-additive-stories.html#carry-a-fact-into-a-larger-story',
    'lessons/what-one-tie-holds.html': 'teaching/06-bundles-and-trades.html#what-can-you-pick-up-by-one-tie',
    'lessons/tie-a-new-ten.html': 'teaching/06-bundles-and-trades.html#trade-and-return',
    'lessons/read-the-empty-place.html': 'teaching/06-bundles-and-trades.html#trade-and-return',
    'lessons/compose-the-deliveries.html': 'teaching/06-bundles-and-trades.html#open-a-pack-before-taking-any-away',
    'lessons/find-the-rounding-neighbors.html': 'teaching/11-rounding-and-columns.html#find-the-neighbors-first',
    'lessons/estimate-or-preserve-the-sum.html': 'teaching/11-rounding-and-columns.html#find-the-neighbors-first',
    'lessons/move-a-digit-or-a-unit.html': 'teaching/11-rounding-and-columns.html#a-digit-takes-its-value-from-its-place',
    'lessons/trace-the-face.html': 'teaching/02-what-makes-a-shape.html#what-can-your-finger-trace',
    'lessons/join-complete-edges.html': 'teaching/02-what-makes-a-shape.html#build-an-inside-and-an-outside',
    'lessons/use-a-shape-as-a-piece.html': 'teaching/02-what-makes-a-shape.html#use-the-shape-you-just-built',
    'lessons/name-the-whole.html': 'teaching/13-shares-to-fractions.html#choose-the-whole-before-naming-a-share',
    'lessons/half-with-a-different-outline.html': 'teaching/13-shares-to-fractions.html#different-outlines-can-share-equally',
    'lessons/draw-from-attributes.html': 'teaching/13-shares-to-fractions.html#different-outlines-can-share-equally',
    'lessons/keep-every-shape-name.html': 'teaching/22-classifying-and-folding.html#let-a-figure-keep-every-name-it-earns',
    'lessons/pairs-and-leftovers.html': 'teaching/09-equal-groups.html#touch-a-dot-then-touch-a-space',
    'lessons/split-and-turn-an-array.html': 'teaching/09-equal-groups.html#keep-track-of-every-row',
    'lessons/one-more-column.html': 'teaching/10-factors-and-patterns.html#what-changed-when-your-finger-moved-one-cell',
    'lessons/choose-the-reference.html': 'teaching/10-factors-and-patterns.html#choose-the-reference-amount',
    'lessons/finish-the-factor-pairs.html': 'teaching/10-factors-and-patterns.html#know-when-the-rectangles-run-out',
    'lessons/predict-the-leftover.html': 'teaching/10-factors-and-patterns.html#predict-the-next-leftover',
    'lessons/one-mark-per-visit.html': 'teaching/08-observations-to-graphs.html#give-one-visit-one-mark',
    'lessons/two-displays-of-seven-strips.html': 'teaching/08-observations-to-graphs.html#ask-two-questions-of-the-same-strips',
    'lessons/read-the-graph-key.html': 'teaching/08-observations-to-graphs.html#check-the-key-before-counting',
    'lessons/choose-the-attribute.html': 'teaching/05-measuring-length.html#line-up-the-starting-ends',
    'lessons/choose-a-length-tool.html': 'teaching/05-measuring-length.html#a-ruler-remembers-all-the-tile-ends',
    'lessons/move-from-the-seam.html': 'teaching/05-measuring-length.html#the-seam-is-a-place-to-start-again',
    'lessons/hour-hand-halfway.html': 'teaching/07-clock-readings.html#which-hour-has-the-short-hand-passed',
    'lessons/five-minute-readings.html': 'teaching/07-clock-readings.html#what-the-station-clock-leaves-out',
    'lessons/minutes-across-the-hour.html': 'teaching/07-clock-readings.html#cross-the-hour-in-two-pieces',
    'lessons/buy-back-the-dollar.html': 'teaching/15-cents-and-hundredths.html#what-can-you-buy-back-with-the-change',
    'lessons/cut-the-same-floor.html': 'teaching/12-area-and-perimeter.html#change-the-cut-or-walk-the-fence',
    'lessons/walk-or-cover.html': 'teaching/12-area-and-perimeter.html#change-the-cut-or-walk-the-fence',
    'lessons/recover-a-garden-side.html': 'teaching/12-area-and-perimeter.html#work-backward-from-the-measure-you-have',
    'lessons/follow-each-column-exchange.html': 'teaching/11-rounding-and-columns.html#follow-the-unit-through-the-zeros',
    'lessons/keep-the-empty-product-place.html': 'teaching/18-partial-products.html#keep-an-empty-place-in-view',
    'lessons/same-point-two-names.html': 'teaching/13-shares-to-fractions.html#hold-the-endpoint-still',
    'lessons/rename-to-compare.html': 'teaching/14-fraction-arithmetic.html#keep-the-endpoint',
    'lessons/exchange-a-whole-meter.html': 'teaching/14-fraction-arithmetic.html#cut-a-length-and-put-it-back',
    'lessons/repeat-a-fractional-length.html': 'teaching/14-fraction-arithmetic.html#count-pieces-inside-each-persons-length',
    'lessons/tenths-as-hundredths.html': 'teaching/15-cents-and-hundredths.html#give-the-grid-its-own-whole',
    'lessons/which-place-holds-seven.html': 'teaching/15-cents-and-hundredths.html#does-the-seven-count-rows-or-cells',
    'lessons/read-the-instrument-unit.html': 'teaching/16-measurement-units.html#read-the-instrument-before-the-number',
    'lessons/read-a-conversion-row.html': 'teaching/16-measurement-units.html#build-a-row-from-one-larger-unit',
    'lessons/choose-the-answer-unit.html': 'teaching/16-measurement-units.html#what-must-the-answer-measure',
    'lessons/recover-the-strip-lengths.html': 'teaching/17-fractional-line-plots.html#look-sideways-for-the-length',
    'lessons/choose-ribbons-from-the-plot.html': 'teaching/17-fractional-line-plots.html#two-questions-at-the-same-plot',
    'lessons/credit-complete-groups.html': 'teaching/19-quotient-places.html#credit-the-groups-you-have-actually-made',
    'lessons/write-the-zero-quotient-place.html': 'teaching/19-quotient-places.html#resume-at-the-zero-tens',
    'lessons/name-the-stamp-subtotal.html': 'teaching/20-multistep-models.html#what-does-the-letter-count',
    'lessons/follow-the-shipment-units.html': 'teaching/20-multistep-models.html#read-the-unit-after-the-subtotal',
    'lessons/fix-the-budget-or-count.html': 'teaching/20-multistep-models.html#read-the-unit-after-the-subtotal',
    'lessons/test-the-last-seat.html': 'teaching/20-multistep-models.html#test-the-last-seat',
    'lessons/measure-a-turn.html': 'teaching/21-measuring-turns.html#where-does-the-turn-begin',
    'lessons/choose-the-protractor-zero.html': 'teaching/21-measuring-turns.html#choose-zero-before-reading-a-number',
    'lessons/add-turns-without-overlap.html': 'teaching/21-measuring-turns.html#which-intervals-did-you-count-twice',
    'lessons/rotate-the-corner-test.html': 'teaching/22-classifying-and-folding.html#rotate-the-corner-test-with-the-triangle',
    'lessons/test-the-whole-fold.html': 'teaching/22-classifying-and-folding.html#follow-one-corner-and-its-two-edges',
}
ASSETS = {'index.html', 'index.json', 'search.js', 'style.css', 'browse.html', 'browse.js'}


def require(condition, message):
    if not condition:
        raise ValueError(str(message))


def fingerprint(path):
    return sha256(path.read_bytes()).hexdigest()


def load_standards():
    path = ROOT / 'search/standards.json'
    # Reviewed code-specific references and passage joins, including distinct siblings.
    require(fingerprint(path) == 'e9c904678fe9ab65609ccfcddf00267cb12ca3a20d11a98d9f0034854c40f09b',
            'Unreviewed standards inventory')
    return json.loads(path.read_text(encoding='utf-8'))


def read_json(path):
    def unique(pairs):
        result = dict(pairs)
        require(len(result) == len(pairs), f'{path.name}: duplicate JSON key')
        return result

    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique)


def check_sources():
    load_standards()
    require(fingerprint(ROOT / 'search/catalog.json') ==
            '4d78ef619df4248b0d5bbef555955e3ec7e1685add0a88843235e59d259b93fd', 'Historical catalog changed')
    groups = {key: [] for key in PINNED}
    search = set()
    for path in ROOT.rglob('*'):
        first = path.relative_to(ROOT).parts[0]
        if first == '.git':
            continue
        require(not path.is_symlink(), f'Unexpected source symbolic link: {path}')
        if path.is_dir() and any(path.iterdir()):
            continue
        require(path.is_file(), f'Unexpected source entry: {path}')
        if first == 'search':
            search.add(path.relative_to(ROOT / 'search').as_posix())
            continue
        groups['teaching' if first == 'teaching' else 'foundation'].append(path)
    require(search == SEARCH_FILES, f'Incorrect search source membership: {sorted(search ^ SEARCH_FILES)}')
    for name, digest in PROTECTED_SEARCH.items():
        require(fingerprint(ROOT / 'search' / name) == digest, f'Protected search source changed: {name}')
    for group, paths in groups.items():
        rows = ''.join(f'{fingerprint(p)}  {p.relative_to(ROOT).as_posix()}\n' for p in sorted(paths))
        require((len(paths), sha256(rows.encode()).hexdigest()) == PINNED[group], f'{group}: source bytes or paths changed')


# Match the whole code, including any unexpected suffix, before checking its link.
STANDARD = re.compile(r'(?<![\w.])[K1-9]\.[A-Z]+\.[A-Z]\.\d+(?:\.\w+)*(?!\w)')
DEVELOPMENT = re.compile(r'\b(?:G\d{2}|goal (?:contracts?|slices?|numbers?|and source)|foundation goals|pilot|MP[1-8])\b', re.I)


def standard_urls():
    codes = {code for path in (ROOT / 'goals').glob('*.md')
             for code in re.findall(r'^\| \[([K1-4]\.[A-Z]+\.[A-Z]\.\d+(?:\.[a-z])?)\]\(',
                                    path.read_text(encoding='utf-8'), re.M)}
    require(len(codes) == 151, 'Incomplete K–4 standards')
    codes.add('5.NBT.B.5')
    return {code: 'https://www.thecorestandards.org/Math/Content/' + code.replace('.', '/') + '/'
            for code in codes}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.name = path.name
        self.text = ''
        self.anchor = None
        self.link_spans = {}
        self.literal = 0
        self.ids = set()
        self.headings = set()
        self.section_headings = []
        self.disclosures = []
        self.concealed_ids = set()
        self.targets = []
        self.link_headings = defaultdict(list)
        self.in_nav = False
        self.navigation = []
        self.current_heading = self.record = ''
        self.heading_labels = {}
        self.citations = []
        self.tags = Counter()
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        self.tags[tag] += 1
        attrs = dict(attrs)
        for attr in ('aria-label', 'aria-description', 'alt', 'title', 'content'):
            require(not DEVELOPMENT.search(attrs.get(attr, '')), f'{self.name}: development label')
        if tag in ('p', 'li', 'td', 'th', 'div', 'br', 'main', 'title') or re.fullmatch('h[1-6]', tag):
            self.text += '\n'
        if tag in ('code', 'pre', 'script', 'style'):
            self.literal += 1
        if tag == 'nav':
            self.in_nav = attrs.get('aria-label') == 'Course'
        if tag == 'a' and self.in_nav:
            self.navigation.append((attrs.get('href'), attrs.get('aria-current')))
        if tag == 'a':
            require(self.anchor is None, f'{self.name}: nested link')
            self.anchor = len(self.text), attrs.get('href')
            self.link_headings[attrs.get('href')].append(self.current_heading)
        if tag == 'summary' and self.disclosures and self.disclosures[-1] == 'closed':
            self.disclosures[-1] = 'summary'
        if 'id' in attrs and 'closed' in self.disclosures:
            self.concealed_ids.add(attrs['id'])
        if tag == 'details':
            self.disclosures.append('open' if 'open' in attrs else 'closed')
        if 'id' in attrs:
            require(attrs['id'] not in self.ids, f'Duplicate HTML id {attrs["id"]}')
            self.ids.add(attrs['id'])
            if re.fullmatch('h[1-6]', tag):
                self.headings.add(attrs['id'])
                if tag == 'h2':
                    self.section_headings.append(attrs['id'])
                self.current_heading = attrs['id']
                self.heading_start = len(self.text)
        for attr in ('href', 'src'):
            if attr in attrs:
                self.targets.append((tag, attrs[attr]))
        if tag == 'img':
            require(attrs.get('alt', '').strip(), 'Missing image description')

    def handle_data(self, data):
        self.text += ' ' * len(data) if self.literal else data

    def handle_endtag(self, tag):
        if tag == 'summary' and self.disclosures and self.disclosures[-1] == 'summary':
            self.disclosures[-1] = 'closed'
        if tag == 'details':
            self.disclosures.pop()
        if re.fullmatch('h[1-6]', tag) and self.current_heading:
            label = self.text[self.heading_start:].strip()
            self.heading_labels[self.current_heading] = label
            if tag == 'h1':
                self.record = label
        if tag == 'nav':
            self.in_nav = False
        if tag == 'a':
            start, href = self.anchor
            if href and '/Math/Content/' in href:
                self.citations.append((self.text[start:], self.current_heading))
            self.link_spans[start, len(self.text)] = href
            self.anchor = None
        if tag in ('code', 'pre', 'script', 'style'):
            self.literal -= 1

    def check_copy(self, urls):
        require(not DEVELOPMENT.search(self.text), f'{self.name}: development copy')
        found = Counter()
        for match in STANDARD.finditer(self.text):
            code = match.group()
            require(code in urls and self.link_spans.get(match.span()) == urls[code],
                    f'{self.name}: incorrect standard link {code}')
            found[code] += 1
        for (a, b), href in self.link_spans.items():
            if href and 'thecorestandards.org/Math/Content/' in href:
                require(urls.get(self.text[a:b]) == href, f'{self.name}: mislabeled standard')
        return found


def check_public_claims(catalog):
    """Independently check emitted grades against the cited worked reader's own grade."""
    source = json.loads((ROOT / 'search/catalog.json').read_text(encoding='utf-8'))
    require(set(catalog) == {'variants', 'destinations', 'standards', 'phrases', 'projection'}
            and catalog['variants'] == source['variants'],
            'Unexpected public vocabulary')
    require(len(catalog['destinations']) == len(source['destinations']), 'Missing public result')
    require(Counter(d['type'] for d in source['destinations']) == {'example': 78, 'chapter': 61},
            'Incorrect historical destination types')
    claims = [c for d in source['destinations'] for c in d['claims']]
    require(Counter(c['relation'] for c in claims) == {'direct': 206, 'related': 24, 'prerequisite': 4}
            and sum(c.get('alias', False) for c in claims if c['relation'] == 'direct') == 18
            and len(source['variants']) == 22, 'Incorrect historical claim relationships or vocabulary')
    grades = {}
    for dest, authored in zip(catalog['destinations'], source['destinations']):
        require(dest['id'] == authored['id'] and dest['url'] == authored['source'].replace('.md#', '.html#')
                and len(dest['claims']) == len(authored['claims']), 'Changed public route or claim order')
        require(all(dest[field] == authored[field] for field in ('title', 'preview', 'type')),
                f'{dest["id"]}: changed historical card copy')
        for claim, original in zip(dest['claims'], authored['claims']):
            worked = original.get('worked', authored['source']).partition('#')[0]
            if worked not in grades:
                intro = (ROOT / worked).read_text(encoding='utf-8').splitlines()[2]
                grade = re.match(r'^(Kindergarten|Grade ([1-4])) · ', intro)
                require(grade, f'{worked}: missing worked grade')
                grades[worked] = grade[2] or 'K'
            expected = {k: v for k, v in original.items() if k not in ('worked', 'goal')}
            require(claim == dict(expected, grade=grades[worked]), f'{worked}: incorrect public claim')


def check_standards(catalog, pages):
    editorial = load_standards()
    rows = editorial['standards']
    require(set(catalog['standards']) == set(rows) and catalog['phrases'] == editorial['phrases'],
            'Incorrect public standards or phrase associations')
    cards = {d['url']: d['id'] for d in catalog['destinations']}
    physical = defaultdict(list)
    original_readers = {}
    chapter_lessons = defaultdict(list)
    for lesson, home in LESSON_HOMES.items():
        chapter, heading = home.split('#')
        chapter_lessons[chapter].append((lesson, heading))
    for name, page in sorted(pages.items()):
        found = page.citations
        for code, frag in found:
            physical[code].append(name.replace('.html', '.md') + '#' + frag)
        if name != 'index.html':
            targets = page.targets.copy()
            for lesson, heading in chapter_lessons[name]:
                href = '../' + lesson
                require(page.link_headings[href] == [heading], f'{name}: incorrect chapter entry for {lesson}')
                targets.remove(('a', href))
            original_readers[name] = [sorted(page.ids), sorted(page.headings), targets]
    graph = sha256(json.dumps(original_readers, sort_keys=True).encode()).hexdigest()
    require(graph == '55a7a28dda5696ff420f7f8b9a4d083541d128734edf8997a1c4b99c728460f7',
            'Historical reader IDs, headings or links changed')
    for code, row in rows.items():
        require(Counter(physical[code]) == Counter(row['citations']), f'{code}: cited headings changed')
        citations = []
        for source in dict.fromkeys(row['citations']):
            url, frag = source.replace('.md#', '.html#').split('#')
            page = pages[url]
            citations.append(dict(record=page.record, heading=page.heading_labels[frag]))
        worked = [s.replace('.md#', '.html#') for s in row['worked']]
        for target in worked:
            path, frag = target.split('#')
            require(frag in pages[path].headings, f'{code}: missing mathematical passage')
        expected = {k: row[k] for k in ('grade', 'url', 'boundary')}
        expected['citations'] = citations
        expected['worked'] = [] if row['boundary'] else [cards[url] for url in worked if url in cards]
        expected['teaching'] = [dict(id=cards[j['source'].replace('.md#', '.html#')], reason=j['reason'])
                                for j in row['teaching']]
        require(catalog['standards'][code] == expected, f'{code}: incorrect standards result')


class PassageNode:
    def __init__(self, tag, attrs=()):
        self.tag = tag
        self.attrs = dict(attrs)
        self.children = []

    def find(self, tag):
        return [node for node in self.walk() if node.tag == tag]

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, PassageNode):
                yield from child.walk()

    def text(self):
        if self.hidden():
            return ''
        return ''.join(child if isinstance(child, str) else child.text() for child in self.children)

    def hidden(self):
        return (self.tag in ('details', 'script', 'style', 'template') or 'hidden' in self.attrs
                or self.attrs.get('aria-hidden') == 'true'
                or re.search(r'(?:display\s*:\s*none|visibility\s*:\s*hidden)', self.attrs.get('style', ''), re.I))


class PassageHTML(HTMLParser):
    # A separate parser for complete ordered passage content, including table
    # cells and preformatted characters that the reader/link checks omit.
    void = set('area base br col embed hr img input link meta param source track wbr'.split())

    def __init__(self, html):
        super().__init__()
        self.root = PassageNode('')
        self.stack = [self.root]
        self.visible = {}
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        node = PassageNode(tag, attrs)
        self.stack[-1].children.append(node)
        hidden = any(item.hidden() for item in [*self.stack, node])
        if not hidden and 'id' in node.attrs:
            self.visible[node.attrs['id']] = node
        if tag not in self.void:
            self.stack.append(node)

    def handle_endtag(self, tag):
        if tag not in self.void:
            require(self.stack[-1].tag == tag, f'Unexpected end of rendered {tag}')
            self.stack.pop()

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def clean_text(text):
    return ' '.join(text.split())


def passage_content(nodes, location):
    """Compare meaningful HTML structure, full cell/diagram text, and displayed media."""
    structural = {'p', 'ol', 'ul', 'li', 'dl', 'dt', 'dd', 'figure', 'figcaption',
                  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption', 'blockquote', 'br', 'hr'}
    result = []

    def visit(node):
        if isinstance(node, str):
            # Preserve inter-element spaces until the entire run has been collected.
            if result and result[-1][0] == 'text':
                result[-1] = ('text', result[-1][1] + node)
            else:
                result.append(('text', node))
            return
        tag = node.tag
        if node.hidden():
            return
        if tag == 'img':
            path = posixpath.normpath(posixpath.join(posixpath.dirname(location), node.attrs['src']))
            result.append(('image', path, clean_text(node.attrs['alt'])))
            return
        if tag == 'pre':
            result.append(('pre', node.text().strip('\n')))
            return
        if tag in structural:
            attributes = tuple((k, node.attrs[k]) for k in ('colspan', 'rowspan', 'start') if k in node.attrs)
            result.append(('start', tag, attributes))
        for child in node.children:
            visit(child)
        if tag in structural:
            result.append(('end', tag))

    for node in nodes:
        visit(node)
    return tuple(('text', clean_text(token[1])) if token[0] == 'text' else token
                 for token in result if token[0] != 'text' or clean_text(token[1]))


def pandoc_passage(data, source, target):
    return subprocess.run(['pandoc', '--from', source, '--to', target, '--wrap=none'],
                          input=data, stdout=subprocess.PIPE, check=True).stdout


@lru_cache(maxsize=None)
def canonical_passages(source):
    # Read headings and selected parts from the original Markdown. Do not use
    # build.py's section table or lesson.py's binding and rendering functions.
    ast = json.loads(pandoc_passage((ROOT / source).read_bytes(), 'gfm-tex_math_dollars-tex_math_gfm', 'json'))
    passages, parents, stack = {}, {}, []
    heading = part = alias = None
    for block in ast.pop('blocks'):
        kind, content = block['t'], block.get('c')
        if kind == 'Header':
            heading = alias or content[1][0]
            level = content[0]
            while stack and stack[-1][0] >= level:
                stack.pop()
            parents[heading] = [key for _, key in reversed(stack)]
            stack.append((level, heading))
            passages[heading, None] = []
            alias = None
        elif kind == 'Para' and len(content) == 2 and all(n['t'] == 'RawInline' for n in content):
            anchor = re.fullmatch(r'<a name="([^"]+)"></a>', ''.join(n['c'][1] for n in content))
            require(anchor, f'{source}: unexpected standalone HTML')
            alias = anchor[1]
        elif kind == 'RawBlock' and content[0] == 'html':
            marker = re.fullmatch(r'<!-- lesson-part: ([a-z0-9-]+) -->', content[1].strip())
            if marker:
                part = marker[1]
                passages[heading, part] = []
            else:
                require(content[1].strip() == '<!-- /lesson-part -->', f'{source}: unexpected raw block')
                part = None
        elif heading:
            passages[heading, None].append(block)
            if part:
                passages[heading, part].append(block)
    return ast, passages, parents


@lru_cache(maxsize=None)
def canonical_content(source, part):
    path, heading = source.split('#')
    ast, passages, _ = canonical_passages(path)
    blocks = passages.get((heading, part))
    require(blocks, f'{source}: missing canonical passage {part}')
    html = pandoc_passage(json.dumps(dict(ast, blocks=blocks)).encode(), 'json', 'html5').decode()
    content = passage_content(PassageHTML(html).root.children, path)
    if source == 'examples/four-region-multiplication.md#parent-bridge':
        # The original reader policy presents this bibliographic entry as links.
        old = ('text', 'Grade 5 5.NBT.B.5. Common Core State Standards for Mathematics, p. 35')
        content = tuple(('text', old[1].replace('5.NBT.B.5.', '5.NBT.B.5')) if token == old else token
                        for token in content)
    return content


class PassageChecks:
    def __init__(self, site):
        self.site = site
        self.pages = {}
        self.selections = {}
        self.lessons = {lesson['id']: lesson for lesson in read_json(ROOT / 'lessons/manifest.json')}
        self.worked = read_json(ROOT / 'goals/worked-evidence.json')
        self.grades = {}
        for path in (ROOT / 'goals').glob('*.md'):
            for goal, body in re.findall(r'^## (G\d{2})\. [^\n]+(.*?)(?=^## |\Z)', path.read_text(), re.M | re.S):
                grades = set(re.findall(r'^\| \[([K1-4])\.', body, re.M))
                require(len(grades) == 1, f'{goal}: inconsistent goal grade')
                self.grades[goal] = grades.pop()

    def worked_goal(self, source):
        path, heading = source.split('#')
        goal = self.worked.get(path)
        if isinstance(goal, dict):
            _, _, parents = canonical_passages(path)
            goal = next((goal[key] for key in [heading, *parents.get(heading, [])] if key in goal), None)
        return goal

    def page(self, path):
        if path not in self.pages:
            self.pages[path] = PassageHTML((self.site / path).read_text(encoding='utf-8'))
        return self.pages[path]

    def lesson(self, lesson_id, block_id, source, part, goal):
        lesson = self.lessons.get(lesson_id)
        require(lesson and lesson['goal'] == goal, f'{lesson_id}: wrong lesson goal')
        path = f'lessons/{lesson_id}.html'
        label = f'{path}#{block_id}'
        block = next((block for block in lesson['blocks'] if block['id'] == block_id), None)
        require(block and 'summary' not in block and 'feedback' not in block,
                f'{label}: expected visible worked instruction')
        require(lesson['sources'][block['source']] == source and block.get('part') == part,
                f'{label}: wrong source or selected part')
        if label in self.selections:
            return self.selections[label]
        node = self.page(path).visible.get(block_id)
        require(node and node.tag in ('section', 'div') and node.attrs.get('class') in ('passage', 'worked-story'),
                f'{label}: rendered target is hidden or not an instructional block')
        children = [child for child in node.children if not isinstance(child, str) or child.strip()]
        require(children, f'{label}: empty rendered target')
        if 'title' in block:
            heading = children.pop(0)
            require(isinstance(heading, PassageNode) and heading.tag == 'h2' and heading.text() == block['title'],
                    f'{label}: wrong rendered heading')
        media = []
        if 'panel' in block:
            wrapper = children.pop(0)
            panels = wrapper.find('img')
            panel = block['panel']
            expected_image = posixpath.normpath(posixpath.join(posixpath.dirname(source), panel['image']))
            require(len(panels) == 1 and panels[0].attrs.get('alt') == panel['alt']
                    and any(div.attrs.get('class') == 'button-panel ' + panel['view'] for div in wrapper.find('div')),
                    f'{label}: wrong displayed illustration panel')
            media = passage_content(panels, path)
            require(media == (('image', expected_image, clean_text(panel['alt'])),),
                    f'{label}: wrong displayed panel image')
        actual = passage_content(children, path)
        expected = canonical_content(source, part)
        require(actual == expected, f'{label}: rendered content differs from selected canonical passage')
        self.selections[label] = (*media, *actual)
        return self.selections[label]

    def historical(self, url):
        path, fragment = url.split('#')
        page = self.page(path)
        heading = page.visible.get(fragment)
        require(heading and re.fullmatch('h[1-6]', heading.tag), f'{url}: historical target is hidden or absent')
        children = page.root.find('main')[0].children
        start = children.index(heading) + 1
        end = next((i for i in range(start, len(children)) if isinstance(children[i], PassageNode)
                    and re.fullmatch('h[1-6]', children[i].tag)), len(children))
        passage = [child for child in children[start:end] if not (
            isinstance(child, PassageNode) and child.tag == 'p' and child.text().startswith('Read the lesson · '))]
        require(passage_content(passage, path), f'{url}: empty historical passage')
        return passage

    def historical_source(self, source):
        url = source.replace('.md#', '.html#')
        content = passage_content(self.historical(url), url.split('#')[0])
        require(content == canonical_content(source, None), f'{url}: rendered historical passage differs from source')
        return content

    def facts_table(self, url):
        exact = 'examples/grade-3/turning-and-splitting-arrays.html#the-one-digit-product-table'
        require(url == exact, f'{url}: wrong full facts table destination')
        passage = self.historical(url)
        tables = [table for node in passage if isinstance(node, PassageNode) for table in node.find('table')]
        require(len(tables) == 1, f'{url}: missing full facts table')
        rows = [[cell.text().strip() for cell in row.walk() if cell.tag in ('th', 'td')]
                for row in tables[0].find('tr')]
        expected = [['×', *map(str, range(10))]]
        expected.extend([str(n), *(str(n * m) for m in range(10))] for n in range(10))
        require(rows == expected, f'{url}: incorrect 0–9 product table')


def stable_json(value):
    return json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'))


def check_witness(label, witness, content, text, panel=None):
    required = {'text', 'images', 'tables', 'pre'}
    require(required <= set(witness) <= required | {'math', 'panel', 'table'}, f'{label}: invalid witness fields')
    images = [token[1] for token in content if token[0] == 'image']
    require(images == witness['images'], f'{label}: unsupported displayed image witness')
    require(witness.get('panel') == panel, f'{label}: wrong witness panel')
    require(witness['tables'] == content.count(('start', 'table', ()))
            and witness['pre'] == sum(token[0] == 'pre' for token in content),
            f'{label}: wrong table or preformatted witness')
    compact = ''.join(text.split())
    for phrase in (witness['text'], *witness.get('math', [])):
        require(phrase and ''.join(phrase.split()) in compact, f'{label}: the visible evidence is missing {phrase!r}')


def checked_cards(cards, key):
    result = {}
    for card in cards:
        ident = card[key]
        require(ident not in result, f'Duplicate projected card {ident}')
        result[ident] = dict(card, claims=sorted(card['claims'], key=lambda claim: (claim['order'], claim['terms'])))
    return result


def check_projection(catalog, site):
    checks = PassageChecks(site)
    old = read_json(ROOT / 'search/catalog.json')
    path = ROOT / 'search/routes.json'
    routes = read_json(path)
    vocabulary_fields = {'variants', 'pluralPairs', 'ambiguity', 'standardReasons'}
    require(set(routes) == vocabulary_fields | {'version', 'bindings', 'claims', 'additionalClaims', 'lessonTitles'}
            and routes['version'] == 1, 'Unknown routing inventory schema')
    projected = catalog['projection']
    require(set(projected) == vocabulary_fields | {'destinations', 'fallbacks'}, 'Unexpected public projection fields')
    for field in vocabulary_fields:
        require(projected[field] == routes[field], f'Changed projected {field}')
    for code, overrides in projected['standardReasons'].items():
        require(code in catalog['standards'], f'{code}: incorrect standards override code')
        joins = {row['id'] for row in catalog['standards'][code]['teaching']}
        require(set(overrides) <= joins and all(reason.strip() for reason in overrides.values()),
                f'{code}: incorrect standards override join')
    require(set(routes['lessonTitles']) <= set(checks.lessons)
            and all(title.strip() for title in routes['lessonTitles'].values()), 'Invalid search-only lesson title')

    bindings = routes['bindings']
    for key, binding in bindings.items():
        require(set(binding) == {'source', 'part', 'goal', 'witness'}, f'{key}: invalid binding fields')
        lesson_id, block = key.split('#')
        source = binding['source']
        content = checks.lesson(lesson_id, block, source, binding['part'], binding['goal'])
        if source.startswith('examples/'):
            require(checks.worked_goal(source) == binding['goal'], f'{key}: wrong worked goal for binding')
        manifest_block = next(b for b in checks.lessons[lesson_id]['blocks'] if b['id'] == block)
        rendered = checks.page(f'lessons/{lesson_id}.html').visible[block]
        check_witness(key, binding['witness'], content, rendered.text(), manifest_block.get('panel', {}).get('view'))

    used = set()

    def landing(route, goal):
        target = route['target']
        alongside = route.get('alongside', [])
        require(target in bindings and all(k in bindings for k in alongside), f'{target}: missing witness binding')
        key, block = target.split('#')
        lesson = checks.lessons[key]
        visible_order = {f'{key}#{b["id"]}': index for index, b in enumerate(lesson['blocks'])}
        indexes = sorted(visible_order[k] for k in [target, *alongside] if k in visible_order)
        require(len(indexes) == len(alongside) + 1 and indexes == list(range(indexes[0], indexes[-1] + 1)),
                f'{target}: cross-block aggregation is outside consecutive instruction')
        require(all(bindings[k]['goal'] == goal for k in [target, *alongside]),
                f'{target}: wrong goal or grade for landing')
        used.update([target, *alongside])
        return {'id': 'lesson-' + key, 'type': 'lesson', 'title': routes['lessonTitles'].get(key, lesson['title']),
                'url': f'lessons/{key}.html#{block}', 'preview': ''}

    expected, fallbacks = {}, {}

    def collect(card, claim):
        url = card['url']
        if url not in expected:
            expected[url] = dict(card, claims=[])
        require({k: v for k, v in expected[url].items() if k not in ('claims', 'preview')}
                == {k: v for k, v in card.items() if k != 'preview'}, f'{url}: inconsistent card identity')
        expected[url]['claims'].append(claim)

    route_rows = {(r['id'], r['order']): r for r in routes['claims']}
    original_rows = {(d['id'], c['order']) for d in old['destinations'] for c in d['claims']}
    require(len(route_rows) == len(routes['claims']) == 234 and set(route_rows) == original_rows,
            'Missing or duplicate historical claim partition')
    counts, migrated = Counter(), set()
    originals = {}
    for source, public in zip(old['destinations'], catalog['destinations']):
        checks.historical_source(source['source'])
        card = {k: v for k, v in public.items() if k != 'claims'}
        fallback = dict(card, claims=[])
        fallbacks[source['id']] = fallback
        for original, historical in zip(source['claims'], public['claims']):
            row = route_rows[source['id'], original['order']]
            label = f'{source["id"]}@{original["order"]}'
            grade = historical['grade']
            originals[label] = original
            signature = stable_json([source['id'], source['source'], source['title'], source['preview'], grade, original])
            require(set(row) <= {'id', 'order', 'source', 'signature', 'partitions', 'fallbackCopy'}
                    and row['source'] == source['source'] and row['signature'] == sha256(signature.encode()).hexdigest(),
                    f'{label}: incorrect historical claim provenance')
            partitions = row['partitions']
            require(all(part['terms'] for part in partitions) and
                    Counter(term for part in partitions for term in part['terms']) == Counter(original['terms']),
                    f'{label}: missing or overlapping original term partitions')
            counts['split' if len(partitions) > 1 else 'migrate' if 'target' in partitions[0] else 'retain'] += 1
            historical = dict(historical, origin=source['id'])
            historical.setdefault('preview', source['preview'])
            fallback_copy = row.get('fallbackCopy', {})
            require(not fallback_copy or set(fallback_copy) == {'reason', 'preview'}, f'{label}: invalid fallback copy')
            fallback['claims'].append(dict(historical, **fallback_copy))
            for part in partitions:
                require(set(part) <= {'terms', 'target', 'alongside', 'copy'}, f'{label}: unexpected partition fields')
                copy = part.get('copy', {})
                require(not copy or set(copy) == {'reason', 'preview'}, f'{label}: invalid partition copy')
                counts['migrated' if 'target' in part else 'retained'] += 1
                claim = dict(historical, terms=part['terms'])
                if 'target' in part:
                    dest = landing(part, original['goal'])
                    migrated.add(dest['url'])
                else:
                    require('alongside' not in part, f'{label}: retained historical passage has additional witnesses')
                    dest = card
                collect(dest, dict(claim, **copy))
        fallback['preview'] = next((route_rows[source['id'], c['order']]['fallbackCopy']['preview']
                                    for c in source['claims'] if 'fallbackCopy' in route_rows[source['id'], c['order']]),
                                   source['preview'])

    require(counts == {'migrate': 162, 'retain': 58, 'split': 14, 'migrated': 189, 'retained': 59}
            and len(migrated) == 75 and len({p.split('#')[0] for p in migrated}) == 60,
            f'Incorrect reviewed migration inventory {dict(counts)}')
    migrated_lessons = {p.split('#')[0] for p in migrated}
    additions, keys, terms, extra_lessons = routes['additionalClaims'], set(), set(), set()
    for row in additions:
        key, goal = row['key'], row['goal']
        require(key not in keys and row['relation'] in ('direct', 'related', 'prerequisite'),
                f'{key}: duplicate or invalid additional claim')
        keys.add(key)
        terms.update(row['terms'])
        require(checks.worked_goal(row['worked']) == goal, f'{key}: wrong worked evidence or goal')
        grade = checks.grades[goal]
        claim = {field: row[field] for field in ('key', 'terms', 'order', 'relation', 'preview', 'reason')}
        claim['grade'] = grade
        if 'target' in row:
            dest = landing(row, goal)
            extra_lessons.add(dest['url'].split('#')[0])
        else:
            new = row['historical']
            url = new['source'].replace('.md#', '.html#')
            require(new['source'] == row['worked'] and key == 'full-facts', f'{key}: unsupported historical addition')
            checks.facts_table(url)
            require(new['witness'].get('table') == 'multiplication-facts-0-9', f'{url}: missing complete table witness')
            content = checks.historical_source(new['source'])
            text = ''.join(n.text() for n in checks.historical(url) if isinstance(n, PassageNode))
            heading = checks.page(url.split('#')[0]).visible[url.split('#')[1]].text()
            check_witness(url, new['witness'], content, heading + text)
            dest = {**{field: new[field] for field in ('id', 'type', 'title')}, 'url': url, 'preview': row['preview']}
        if 'replaces' in row:
            origins = row['replaces']
            require('target' in row and len(set(origins)) == len(origins) and origins,
                    f'{key}: invalid replacement identities')
            accessible = {row['target'], *row.get('alongside', [])}
            claim['replaces'] = []
            for reference in origins:
                ident, order = reference.rsplit('@', 1)
                replaced = route_rows.get((ident, int(order)), {}).get('partitions', [])
                require(reference in originals and originals[reference]['goal'] == goal and len(replaced) > 1
                        and all(part.get('target') in accessible for part in replaced),
                        f'{key}: replacement does not teach the complete original conjunction {reference}')
                claim['replaces'].append(ident)
        collect(dest, claim)
    require(len(additions) == 53 and len(terms) == 44 and len(extra_lessons - migrated_lessons) == 14
            and len(routes['variants']) == 19 and used == set(bindings), 'Incorrect reviewed vocabulary inventory')

    # A valid but different block is still a changed editorial decision. The
    # frozen inventory follows the independent claim-by-claim planning comparison.
    require(fingerprint(path) == REVIEWED_ROUTES, 'Unreviewed route decisions or card copy')
    actual = checked_cards(projected['destinations'], 'url')
    if actual != checked_cards(expected.values(), 'url'):
        for url in sorted(set(actual) & set(expected)):
            wanted = checked_cards([expected[url]], 'url')[url]
            got = actual[url]
            if wanted == got:
                continue
            for attr in ('grade', 'relation'):
                if [c[attr] for c in wanted['claims']] != [c[attr] for c in got['claims']]:
                    raise ValueError(f'{url}: incorrect projected claim {attr}')
            raise ValueError(f'{url}: incorrect projected card, terms or copy')
        raise ValueError('Missing or unexpected projected landing')
    require(checked_cards(projected['fallbacks'], 'id') == checked_cards(fallbacks.values(), 'id'),
            'Incorrect historical fallback grade, relation, terms or copy')
    return {**counts, 'migrated_lessons': len(migrated_lessons), 'additional': len(additions)}


def check_site(site):
    files = set()
    for path in site.rglob('*'):
        require(not path.is_symlink(), f'Unexpected symbolic link: {path}')
        if path.is_dir() and any(path.iterdir()):
            continue
        require(path.is_file() and path.stat().st_nlink == 1, f'Unexpected artifact entry: {path}')
        files.add(path.relative_to(site).as_posix())
    docs = [p for group in ('teaching', 'examples') for p in (ROOT / group).rglob('*.md')]
    readers = {p.relative_to(ROOT).with_suffix('.html').as_posix() for p in docs}
    images = {p.relative_to(ROOT).as_posix() for p in (ROOT / 'examples').rglob('*.svg')}
    require(len(readers) == 77 and len(images) == 147, 'Incomplete course')
    expected = ASSETS | readers | images | set(LESSON_HOMES) | {'lessons/reading-position.js', 'lessons/representations.js'}
    bindings = read_json(ROOT / 'lessons/representation-sources.json')
    families = {key.split('/')[0] for _, _, _, _, keys in bindings for key in keys.split() if '/' in key}
    for family in families:
        require(re.fullmatch(r'[a-z]+(?:-[a-z]+)*', family), f'Invalid representation family: {family}')
        module = f'lessons/representations/{family}.js'
        require((site / module).is_file() and (site / module).read_bytes() == (ROOT / module).read_bytes(),
                f'Missing or changed representation module: {family}')
        expected.add(module)
    require(files == expected, f'Incorrect bundle membership: {sorted(files ^ expected)}')
    for name in images:
        require((site / name).read_bytes() == (ROOT / name).read_bytes(), f'Changed image: {name}')
    for name in files:
        data = (site / name).read_text(encoding='utf-8')
        require(not re.search(r'/(?:Users|home)/[^/\s]+/|file://|development/(?:qa|plans|references|scratch)/', data),
                f'{name}: private path')
    pages = {name: Page(site / name) for name in readers | {'index.html'}}
    urls = standard_urls()
    standards = sum((page.check_copy(urls) for page in pages.values()), Counter())
    require(set(standards) == set(urls) and sum(standards.values()) == 174, 'Incomplete standard links')
    catalog = read_json(site / 'index.json')
    check_public_claims(catalog)
    check_standards(catalog, pages)
    projection = check_projection(catalog, site)
    lesson_targets = {
        BUTTON_LESSON: {'deal-to-six', 'fill-bags', 'practice'},
        CART_LESSON: {'opening', 'exchanges', 'subtract', 'check', 'practice', 'practice-explanation', 'parent'},
        AREA_LESSON: {'opening', 'rectangle', 'written-rows', 'add-the-rows', 'column-check', 'compensation',
                      'check-a-record', 'practice', 'practice-explanation', 'parent'},
        'lessons/count-once-around.html': {'opening', 'marked-start', 'return-to-the-mark'},
        'lessons/tile-widths-end-to-end.html': {'common-start', 'guides', 'five-widths', 'parent'},
        'lessons/measure-between-marks.html': {'opening', 'shared-ends', 'shifted-start', 'parent'},
        'lessons/rows-cells-and-crossings.html': {'opening', 'turn-the-mat', 'inside-or-corner', 'parent'},
        'lessons/cover-with-square-units.html': {'opening', 'cover-the-paper', 'split-after-one-column', 'parent'},
        'lessons/count-fraction-jumps.html': {'whole-sheet', 'start-at-zero', 'six-spaces', 'past-one', 'parent'},
        'lessons/count-across-a-row.html': {'number-path', 'parent'},
        'lessons/match-before-comparing.html': {'spoons-and-cups', 'match-again', 'numeral-cards', 'parent'},
        'lessons/move-the-divider.html': {'seven-on-the-mat', 'parent'},
        'lessons/fill-ten-or-go-beyond.html': {'empty-spaces', 'beyond-ten', 'parent'},
        'lessons/move-two-to-make-ten.html': {'trace-the-two', 'parent'},
        'lessons/balance-the-equation.html': {'two-values', 'missing-part', 'parent'},
        'lessons/find-the-hidden-quantity.html': {'tin-actions', 'tray-parts', 'paired-rows', 'parent'},
        'lessons/past-the-ticket-subtotal.html': {'window-totals', 'subtotal-and-difference', 'adult-and-child-tickets', 'parent'},
        'lessons/what-one-tie-holds.html': {'one-bundle', 'both-digits', 'empty-ones', 'one-ten', 'count-to-120', 'parent'},
        'lessons/tie-a-new-ten.html': {'tie-ten', 'remove-bundles', 'parent'},
        'lessons/read-the-empty-place.html': {'one-flat', 'read-406', 'label-the-trays', 'compare-trays', 'parent'},
        'lessons/compose-the-deliveries.html': {'combine-loads', 'pack-sheets', 'reverse-exchanges', 'jump-through-fifty', 'parent'},
        'lessons/find-the-rounding-neighbors.html': {'opening', 'compare-distances', 'parent', 'standard'},
        'lessons/estimate-or-preserve-the-sum.html': {'opening', 'compare-piles', 'check-by-place', 'compare-estimate', 'parent', 'standard'},
        'lessons/move-a-digit-or-a-unit.html': {'opening', 'move-the-nine', 'exchange-equal-units', 'parent', 'standards'},
        'lessons/trace-the-face.html': {'trace-the-end', 'shelf-drawing', 'turn-and-compare', 'shelf-positions', 'parent'},
        'lessons/join-complete-edges.html': {'opening', 'join-complete-edges', 'trace-the-outside', 'separate-the-pieces', 'parent'},
        'lessons/use-a-shape-as-a-piece.html': {'opening', 'build-a-square-and-a-rectangle', 'recover-the-triangles', 'parent'},
        'lessons/name-the-whole.html': {'opening', 'two-halves', 'four-fourths', 'identify-the-whole', 'parent'},
        'lessons/half-with-a-different-outline.html': {'opening', 'fit-the-pieces', 'test-a-share', 'parent'},
        'lessons/draw-from-attributes.html': {'opening', 'cube-net', 'parent', 'standard'},
        'lessons/keep-every-shape-name.html': {'opening', 'turn-square-b', 'check-outline-c', 'parent', 'standard'},
        'lessons/pairs-and-leftovers.html': {'pair-nineteen', 'add-a-partner', 'parent'},
        'lessons/split-and-turn-an-array.html': {'turn-the-tray', 'split-the-tray', 'find-an-array-side', 'parent', 'standards'},
        'lessons/one-more-column.html': {'opening', 'addition-step', 'multiplication-step', 'pair-each-four', 'groups-of-tens', 'parent', 'standards'},
        'lessons/choose-the-reference.html': {'opening', 'recover-the-reference', 'parent', 'standards'},
        'lessons/finish-the-factor-pairs.html': {'opening', 'stopping-point', 'factors-and-multiples', 'parent', 'standard'},
        'lessons/predict-the-leftover.html': {'opening', 'pair-and-single', 'parent', 'standard'},
        'lessons/one-mark-per-visit.html': {'opening', 'match-across', 'parent'},
        'lessons/two-displays-of-seven-strips.html': {'opening', 'plot-lengths', 'graph-materials', 'read-the-table', 'parent'},
        'lessons/read-the-graph-key.html': {'opening', 'read-the-scales', 'compare-heights', 'parent', 'standards'},
        'lessons/choose-the-attribute.html': {'opening', 'align-spines', 'swap-pans', 'equal-weight', 'parent'},
        'lessons/choose-a-length-tool.html': {'opening', 'page-edge', 'shelf-edge', 'room-length', 'parent'},
        'lessons/move-from-the-seam.html': {'opening', 'follow-the-arrows', 'parent'},
        'lessons/hour-hand-halfway.html': {'opening', 'parent'},
        'lessons/five-minute-readings.html': {'opening', 'same-face', 'parent'},
        'lessons/minutes-across-the-hour.html': {'opening', 'split-at-four', 'reverse', 'parent', 'standard'},
        'lessons/buy-back-the-dollar.html': {'opening', 'count-up', 'restore-the-dollar', 'parent'},
        'lessons/cut-the-same-floor.html': {'opening', 'two-cuts', 'parent', 'standards'},
        'lessons/walk-or-cover.html': {'opening', 'missing-side', 'equal-fences', 'parent', 'standards'},
        'lessons/recover-a-garden-side.html': {'opening', 'recover-from-area', 'parent', 'standards'},
        'lessons/follow-each-column-exchange.html': {'opening', 'exchange-ledger', 'subtract-and-restore', 'parent', 'standards'},
        'lessons/keep-the-empty-product-place.html': {'opening', 'check-the-product', 'parent', 'standards'},
        'lessons/same-point-two-names.html': {'opening', 'whole-numbers', 'same-whole', 'different-wholes', 'parent', 'standards'},
        'lessons/rename-to-compare.html': {'opening', 'benchmark', 'parent', 'standards'},
        'lessons/exchange-a-whole-meter.html': {'opening', 'two-cuts', 'join-eighths', 'exchange-and-cut', 'parent', 'standards'},
        'lessons/repeat-a-fractional-length.html': {'opening', 'three-pairs', 'parent', 'standards'},
        'lessons/tenths-as-hundredths.html': {'opening', 'read-the-point', 'parent', 'standards'},
        'lessons/which-place-holds-seven.html': {'opening', 'parent', 'standards'},
        'lessons/read-the-instrument-unit.html': {'opening', 'weigh-the-packet-and-sack', 'read-the-jug', 'same-unit-stories', 'parent', 'standards'},
        'lessons/read-a-conversion-row.html': {'opening', 'kilometer-rows', 'foot-rows', 'parent', 'standards'},
        'lessons/choose-the-answer-unit.html': {'opening', 'convert-the-legs', 'parent', 'standards'},
        'lessons/recover-the-strip-lengths.html': {'opening', 'read-the-line-plot', 'parent', 'standards'},
        'lessons/choose-ribbons-from-the-plot.html': {'opening', 'combine-the-half-yard-ribbons', 'parent', 'standards'},
        'lessons/credit-complete-groups.html': {'opening', 'compare-two-paths', 'parent', 'standards'},
        'lessons/write-the-zero-quotient-place.html': {'opening', 'read-the-aligned-places', 'check-the-quotient', 'parent', 'standards'},
        'lessons/name-the-stamp-subtotal.html': {'opening', 'track-the-stamp-subtotal', 'seeds-in-four-beds', 'parent', 'standards'},
        'lessons/follow-the-shipment-units.html': {'opening', 'packs-cartons-and-shipment', 'parent', 'standards'},
        'lessons/fix-the-budget-or-count.html': {'opening', 'compare-eight-pad-bills', 'parent', 'standards'},
        'lessons/test-the-last-seat.html': {'opening', 'neighboring-vehicle-capacities', 'exact-seat-threshold', 'parent', 'standards'},
        'lessons/measure-a-turn.html': {'opening', 'right-trapezoid', 'degree-intervals', 'parent', 'standards'},
        'lessons/choose-the-protractor-zero.html': {'opening', 'construct-and-check', 'parent', 'standards'},
        'lessons/add-turns-without-overlap.html': {'opening', 'overlapping-camera-pans', 'parent', 'standards'},
        'lessons/rotate-the-corner-test.html': {'opening', 'triangle-a', 'near-miss-and-rectangle', 'rotate-the-grid', 'parent', 'standards'},
        'lessons/test-the-whole-fold.html': {'opening', 'rectangle-diagram', 'rectangle-midlines', 'rectangle-diagonal', 'all-rectangle-axes', 'parent', 'standards'},
    }
    require(lesson_targets.keys() == LESSON_HOMES.keys(), 'Incomplete lesson expectations')
    for name, targets in lesson_targets.items():
        lesson = Page(site / name)
        lesson.check_copy(urls)
        require(('a', '../' + LESSON_HOMES[name]) in lesson.targets and
                lesson.targets.count(('a', '#practice')) == 1, f'{name}: missing chapter return or practice link')
        targets = targets | {'practice', 'ribbon-explanation' if name == BUTTON_LESSON else 'practice-explanation'}
        require(lesson.tags['h1'] == 1 and targets <= lesson.ids - lesson.concealed_ids,
                f'{name}: missing visible lesson entries')
        pages[name] = lesson
    browse = Page(site / 'browse.html')
    browse.check_copy(urls)
    chapters = [href for tag, href in pages['teaching/README.html'].targets
                if tag == 'a' and href.endswith('.html') and not href.startswith('..')]
    require(browse.section_headings == pages['teaching/README.html'].section_headings, 'Browse topic order')
    expected_readings = []
    for chapter in chapters:
        path = 'teaching/' + chapter
        lessons, references = [], []
        for heading in pages[path].section_headings:
            home = path + '#' + heading
            at_home = [route for route, anchor in LESSON_HOMES.items() if anchor == home]
            if at_home:
                lessons.extend(at_home)
            else:
                references.append(home)
        expected_readings.extend(lessons + references + [path])
    readings = [href for tag, href in browse.targets
                if tag == 'a' and href.startswith(('teaching/', 'lessons/'))]
    require(readings == expected_readings, 'Incorrect browse readings or chapter order')
    for route, home in LESSON_HOMES.items():
        require(browse.link_headings[route] == [Path(home.split('#')[0]).stem], f'{route}: wrong browse chapter')
    pages['browse.html'] = browse
    ids, routes = set(), set()
    for dest in catalog['destinations']:
        require(set(dest) == {'id', 'url', 'title', 'preview', 'type', 'claims'}, 'Unexpected result fields')
        for claim in dest['claims']:
            fields = {'terms', 'relation', 'reason', 'order', 'grade'}
            require(fields <= set(claim) <= fields | {'alias', 'preview'}, 'Unexpected public claim fields')
        url = urlsplit(dest['url'])
        require(dest['id'] not in ids and dest['url'] not in routes, 'Duplicate public destination')
        ids.add(dest['id'])
        routes.add(dest['url'])
        require(dest['type'] in ('chapter', 'example') and url.path in readers and
                url.fragment in pages[url.path].headings, f'Invalid search destination {dest["url"]}')
    internal = external = 0
    # Resolve as a browser would with a deliberately nested hosting prefix.
    prefix = 'https://preview.invalid/course/math/'
    for name, page in pages.items():
        routes_in_nav = ['browse.html']
        if name != 'index.html':
            routes_in_nav.insert(0, 'index.html')
        expected_nav = [(prefix + target, 'page' if target == name else None) for target in routes_in_nav]
        actual_nav = [(urljoin(prefix + name, href), current) for href, current in page.navigation]
        require(actual_nav == expected_nav, f'{name}: incorrect course navigation')
        for tag, ref in page.targets:
            url = urlsplit(ref)
            if url.scheme in ('http', 'https') and tag == 'a':
                external += 1
                continue
            require(ref and not url.scheme and not ref.startswith('/'), f'{name}: nonrelative {ref}')
            target = urljoin(prefix + name, ref)
            require(target.startswith(prefix), f'{name}: escaping {ref}')
            url = urlsplit(target[len(prefix):])
            path, fragment = unquote(url.path), unquote(url.fragment)
            require(path in files, f'{name}: missing {ref}')
            if fragment:
                require(path in pages and fragment in pages[path].ids - pages[path].concealed_ids, f'{name}: missing or hidden fragment {ref}')
            internal += 1
    counts = sum((pages[n].tags for n in readers), Counter())
    require(counts['table'] == 93 and counts['pre'] == 34 and counts['img'] == 268,
            'Lost table, preformatted block or image')
    require(len(routes) == 139 and sum(len(d['claims']) for d in catalog['destinations']) == 234,
            'Incomplete search index')
    require((internal, external) == (2317, 312), f'Course link inventory changed: {internal}, {external}')
    rows = {name: f'{fingerprint(site / name)}  {name}\n' for name in sorted(files)}
    protected = ''.join(row for name, row in rows.items() if name not in {'index.json', 'search.js'})
    require(sha256(protected.encode()).hexdigest() == PROTECTED_SITE, 'Protected site differs from reviewed course')
    require(fingerprint(site / 'search.js') == fingerprint(ROOT / 'search/search.js'), 'Search script differs from source')
    require(sha256(''.join(rows.values()).encode()).hexdigest() == REVIEWED_SITE, 'Site differs from reviewed course build')
    return dict(readers=len(readers), headings=sum(len(pages[n].headings) for n in readers),
                tables=counts['table'], pre=counts['pre'], images=len(images),
                internal_links_and_assets=internal, external_links=external, results=len(routes), projection=projection)


def compare_sites(a, b):
    def snapshot(site):
        return {p.relative_to(site): fingerprint(p) for p in site.rglob('*') if p.is_file()}
    require(snapshot(a) == snapshot(b), 'Bundle paths or bytes differ')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work', type=Path, help='fresh directory for two independent builds')
    parser.add_argument('--site', type=Path, help='inspect an existing generated bundle')
    args = parser.parse_args()
    require(args.work or args.site, 'Pass --work or --site')
    check_sources()
    if args.site:
        print('Verified bundle', check_site(args.site))
    if args.work:
        work = args.work.resolve()
        require(not work.is_relative_to(ROOT), 'Build outside the source tree')
        work.mkdir(parents=True, exist_ok=False)
        for name in ('first', 'second'):
            subprocess.run([sys.executable, str(ROOT / 'search/build.py'), '--out', str(work / name)], check=True)
        compare_sites(work / 'first', work / 'second')
        if args.site:
            compare_sites(work / 'first', args.site)
        print('Fresh builds match byte for byte.')
    print('Protected foundation and teaching fingerprints match.')


if __name__ == '__main__':
    main()
