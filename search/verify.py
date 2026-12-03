"""Check the pinned course, rendered bundle and reproducibility without Git."""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PINNED = {
    'foundation': (114, '83a3e3a7441a1e7c954c619169d745d2fd8f47834b8e60200ade2814661efde6'),
    'teaching': (23, '2d9074936aec8132f3dc068c8e4d35612586b92e135b446bee170ee0b2538f95'),
}
REVIEWED_SITE = '5d5e258b9deb03925e8ff1dd6c9c6a16a388db76b9030b5f4b3eed2376415052'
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


def check_sources():
    load_standards()
    require(fingerprint(ROOT / 'search/catalog.json') ==
            '4d78ef619df4248b0d5bbef555955e3ec7e1685add0a88843235e59d259b93fd', 'Historical catalog changed')
    groups = {key: [] for key in PINNED}
    for path in ROOT.rglob('*'):
        first = path.relative_to(ROOT).parts[0]
        if first in ('.git', 'search') or not path.is_file():
            continue
        groups['teaching' if first == 'teaching' else 'foundation'].append(path)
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
    require(set(catalog) == {'variants', 'destinations', 'standards', 'phrases'} and catalog['variants'] == source['variants'],
            'Unexpected public vocabulary')
    require(len(catalog['destinations']) == len(source['destinations']), 'Missing public result')
    grades = {}
    for dest, authored in zip(catalog['destinations'], source['destinations']):
        require(dest['id'] == authored['id'] and dest['url'] == authored['source'].replace('.md#', '.html#')
                and len(dest['claims']) == len(authored['claims']), 'Changed public route or claim order')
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
    require(graph == '4ec46644c9c2cb5bc1b9f45cb4658ba5a36841a0147142ef280f2da184af725c',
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
    require(len(readers) == 77 and len(images) == 41, 'Incomplete course')
    expected = ASSETS | readers | images | set(LESSON_HOMES) | {'lessons/reading-position.js'}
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
    catalog = json.loads((site / 'index.json').read_text(encoding='utf-8'))
    check_public_claims(catalog)
    check_standards(catalog, pages)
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
        'lessons/past-the-ticket-subtotal.html': {'window-totals', 'subtotal-and-difference', 'parent'},
        'lessons/what-one-tie-holds.html': {'one-bundle', 'both-digits', 'empty-ones', 'one-ten', 'parent'},
        'lessons/tie-a-new-ten.html': {'tie-ten', 'remove-bundles', 'parent'},
        'lessons/read-the-empty-place.html': {'one-flat', 'read-406', 'label-the-trays', 'compare-trays', 'parent'},
        'lessons/compose-the-deliveries.html': {'combine-loads', 'pack-sheets', 'reverse-exchanges', 'parent'},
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
    require(counts['table'] == 92 and counts['pre'] == 44 and counts['img'] == 45,
            'Lost table, preformatted block or image')
    require(len(routes) == 139 and sum(len(d['claims']) for d in catalog['destinations']) == 234,
            'Incomplete search index')
    require((internal, external) == (1624, 311), f'Course link inventory changed: {internal}, {external}')
    manifest = ''.join(f'{fingerprint(site / name)}  {name}\n' for name in sorted(files))
    require(sha256(manifest.encode('utf-8')).hexdigest() == REVIEWED_SITE, 'Site differs from reviewed course build')
    return dict(readers=len(readers), headings=sum(len(pages[n].headings) for n in readers),
                tables=counts['table'], pre=counts['pre'], images=len(images),
                internal_links_and_assets=internal, external_links=external, results=len(routes))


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
