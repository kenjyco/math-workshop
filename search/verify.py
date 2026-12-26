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
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
PINNED = {
    'foundation': (877, '491222f3a658546039ec2681bbd50e56c2ce718a6bbe3cea866185309a4e274d'),
    'teaching': (127, '5666b92df6ecac9d602cb1729bd3d29f77a578aeca4f3e784fc9527d548ba22c'),
}
REVIEWED_SVG_COUNT = 437
REVIEWED_LINKS = (8138, 1278)
REVIEWED_SITE = '477e39e14db31e7f976feb663f0100b8d18294ae08e0fcf05ecf52c80ccd5800'
SEARCH_FILES = {
    'README.md', 'browse.js', 'browse.py', 'build.py', 'catalog.json', 'index.html',
    'lesson.py', 'routes.json', 'search.js', 'standards.json', 'style.css', 'test-results.cjs', 'verify.py',
}
PROTECTED_SEARCH = {
    'test-results.cjs': '7fe60069d43a220ae9599e96d9a1f389217d4e52fd1cdde3f842bd5a0ef00e08',
    'README.md': 'fe5e41eadeb34f816562ec8e394b03a8cf31958c782367c0075849add5f56a9d',
    'browse.js': 'd6e59097768b46588daa7b816cebed1dc74665922a2fc97e85ade4489fd5f62c',
    'browse.py': '590d578b7c792145bd4f0224c666ce42abd7e0da27bb90e886dbb7875d6578fd',
    'build.py': 'd7be8495cfaa86dc87e915fa703f500fea7dde487a6709943278c00e6dc7ba81',
    'index.html': 'a3eada171514566353f5e84236fa65a76654302c4cb754353ce7dc22a39e50a0',
    'lesson.py': 'c8d9212a955c927a3785e96bbf4f219dd793aa7fd5ede903f3b9a5511494caa6',
    'search.js': 'ee1a959f5b59c18dcd58626d2dd71fab4da3e5d05d470c003c787041eb4d0be8',
    'style.css': '29cbb2be50caef145659817f4c476ba77c6fca8096d99b21d0e1ddc9005d9481',
}
REVIEWED_ROUTES = '80b0b50ad319a523ba2fcd477572472a0f9d7e98a59dde828dd969f71f2cc9a1'
PROTECTED_SITE = '2b88f2bc519fc4a7cf2aab36758bcc7c8c77a13c68f054c5bea44547d5f03460'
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
# Each row fixes the chapter home, worked block order and separate feedback entry.
# The other three public entries are opening, practice and parent, followed by standards.
GRADE_FIVE_LESSONS = {
    'four-in-three-places': (
        'teaching/decimal-place-and-powers.html#adjacent-place-values',
        'compare-places', 'practice-feedback'),
    'scale-with-powers-of-ten': (
        'teaching/decimal-place-and-powers.html#scale-by-powers-of-ten',
        'move-two-places check-the-zeros', 'practice-feedback'),
    'read-through-thousandths': (
        'teaching/locate-decimals.html#name-thousandths',
        'build-the-name', 'practice-feedback'),
    'compare-through-thousandths': (
        'teaching/locate-decimals.html#first-unequal-place',
        'first-difference trailing-zero', 'practice-feedback'),
    'round-to-a-decimal-place': (
        'teaching/locate-decimals.html#nearest-decimal-place',
        'compare-distances', 'practice-feedback'),
    'multiply-with-place-value-rows': (
        'teaching/whole-number-products-and-quotients.html#write-and-check-product-rows',
        'standard-rows match-the-rectangle', 'practice-feedback'),
    'divide-by-two-digit-numbers': (
        'teaching/whole-number-products-and-quotients.html#credit-groups-of-twenty-four',
        'track-groups write-zero-tens', 'practice-feedback'),
    'add-decimals-by-place': (
        'teaching/decimal-sums-and-differences.html#join-decimal-lengths',
        'exchange-the-sum', 'practice-feedback'),
    'subtract-decimals-by-place': (
        'teaching/decimal-sums-and-differences.html#give-up-hundredths',
        'open-a-whole', 'practice-feedback'),
    'multiply-decimals-with-an-area-model': (
        'teaching/decimal-products-and-quotients.html#count-the-overlap',
        'count-cells', 'practice-feedback'),
    'divide-decimals-by-renaming': (
        'teaching/decimal-products-and-quotients.html#measure-a-decimal-serving',
        'measure-servings', 'practice-feedback'),
    'join-unlike-fractions': (
        'teaching/fraction-units-and-shares.html#join-ribbons',
        'estimate-sum common-grid join-lengths', 'practice-check'),
    'subtract-unlike-fractions': (
        'teaching/fraction-units-and-shares.html#cut-ribbon',
        'estimate-difference exchange-and-cut add-back', 'practice-check'),
    'fraction-as-division': (
        'teaching/fraction-units-and-shares.html#share-wholes',
        'deal-fourths share-past-one multiply-back', 'practice-check'),
    'fraction-of-quantity': (
        'teaching/fraction-products-and-quotients.html#partition-quantity',
        'partition-six partition-two-thirds same-product', 'practice-check'),
    'fractional-rectangle-area': (
        'teaching/fraction-products-and-quotients.html#tile-fractional-rectangle',
        'tile-the-rectangle multiply-the-sides', 'practice-check'),
    'multiply-as-scaling': (
        'teaching/fraction-products-and-quotients.html#resize-length',
        'compare-scale multiply-by-one', 'practice-check'),
    'mixed-number-products': (
        'teaching/fraction-products-and-quotients.html#flour-for-batches',
        'full-and-half combine-and-check', 'practice-check'),
    'unit-fraction-by-whole': (
        'teaching/fraction-products-and-quotients.html#share-unit-fraction',
        'split-the-third check-share-size', 'practice-check'),
    'whole-by-unit-fraction': (
        'teaching/fraction-products-and-quotients.html#count-unit-fractions',
        'count-servings check-serving-count', 'practice-check'),
    'rename-a-length': (
        'teaching/change-units-then-solve.html#same-endpoint',
        'same-endpoint', 'practice-explanation'),
    'convert-then-cut': (
        'teaching/change-units-then-solve.html#cut-in-centimeters',
        'cut-in-centimeters cut-in-inches', 'practice-explanation'),
    'plot-beaker-readings': (
        'teaching/beaker-readings-and-shares.html#one-reading-one-mark',
        'one-reading-one-mark read-the-stacks', 'practice-explanation'),
    'share-the-beaker-water': (
        'teaching/beaker-readings-and-shares.html#balance-the-beakers',
        'balance-the-beakers', 'practice-explanation'),
    'pack-with-unit-cubes': (
        'teaching/space-inside-solids.html#fill-without-gaps',
        'fill-without-gaps choose-a-cube-unit', 'practice-explanation'),
    'count-cube-layers': (
        'teaching/space-inside-solids.html#count-the-layers',
        'count-the-layers', 'practice-explanation'),
    'use-a-volume-formula': (
        'teaching/space-inside-solids.html#fill-the-drawer',
        'fill-the-drawer use-a-given-base-area', 'practice-explanation'),
    'split-a-stepped-solid': (
        'teaching/space-inside-solids.html#two-cuts-one-solid',
        'two-cuts-one-solid', 'practice-explanation'),
    'group-the-calculation': (
        'teaching/33-expression-structure.html#stickers-in-two-cabinets',
        'write-the-expression work-from-the-inside', 'check-sticker-drawers'),
    'read-the-whole-sum': (
        'teaching/33-expression-structure.html#copies-of-the-whole-sum',
        'read-without-calculating what-gets-copied', 'check-copies-of-a-sum'),
    'read-the-coordinate-pair': (
        'teaching/34-coordinate-relationships.html#two-numbers-one-point',
        'share-a-zero move-right-then-up same-height', 'check-two-coordinate-pairs'),
    'plot-a-garden-map': (
        'teaching/34-coordinate-relationships.html#garden-marker-map',
        'plot-the-markers read-the-distances', 'check-the-new-markers'),
    'pair-the-patterns': (
        'teaching/34-coordinate-relationships.html#match-each-step',
        'grow-both-lists compare-matching-terms plot-the-pairs change-the-start', 'check-new-counter-rules'),
    'keep-the-rectangle-properties': (
        'teaching/35-shape-hierarchy.html#what-a-square-inherits',
        'use-the-category-rule test-the-reverse', 'check-which-way-the-rule-goes'),
    'follow-the-shape-hierarchy': (
        'teaching/35-shape-hierarchy.html#two-paths-to-square',
        'sort-by-properties read-both-paths', 'check-new-family-paths'),
}
LESSON_HOMES.update({f'lessons/{slug}.html': home for slug, (home, _, _) in GRADE_FIVE_LESSONS.items()})

# Exact-code targets and classroom vocabulary share these visible instructional blocks.
GRADE_FIVE_PASSAGES = {
    'four-in-three-places#compare-places': '5.NBT.A.1',
    'scale-with-powers-of-ten#move-two-places': '5.NBT.A.2',
    'scale-with-powers-of-ten#check-the-zeros': '5.NBT.A.2',
    'read-through-thousandths#build-the-name': '5.NBT.A.3 5.NBT.A.3.a',
    'compare-through-thousandths#first-difference': '5.NBT.A.3 5.NBT.A.3.b',
    'compare-through-thousandths#trailing-zero': '5.NBT.A.3 5.NBT.A.3.b',
    'round-to-a-decimal-place#compare-distances': '5.NBT.A.4',
    'multiply-with-place-value-rows#standard-rows': '5.NBT.B.5',
    'multiply-with-place-value-rows#match-the-rectangle': '',
    'divide-by-two-digit-numbers#track-groups': '5.NBT.B.6',
    'divide-by-two-digit-numbers#write-zero-tens': '5.NBT.B.6',
    'add-decimals-by-place#exchange-the-sum': '5.NBT.B.7',
    'subtract-decimals-by-place#open-a-whole': '5.NBT.B.7',
    'multiply-decimals-with-an-area-model#count-cells': '5.NBT.B.7',
    'divide-decimals-by-renaming#measure-servings': '5.NBT.B.7',
    'join-unlike-fractions#common-grid': '5.NF.A.1 5.NF.A.2',
    'subtract-unlike-fractions#exchange-and-cut': '5.NF.A.1 5.NF.A.2',
    'fraction-as-division#deal-fourths': '5.NF.B.3',
    'fraction-of-quantity#partition-two-thirds': '5.NF.B.4 5.NF.B.4.a',
    'fractional-rectangle-area#tile-the-rectangle': '5.NF.B.4 5.NF.B.4.b',
    'multiply-as-scaling#compare-scale': '5.NF.B.5 5.NF.B.5.a 5.NF.B.5.b',
    'mixed-number-products#full-and-half': '5.NF.B.6',
    'unit-fraction-by-whole#split-the-third': '5.NF.B.7 5.NF.B.7.a 5.NF.B.7.c',
    'whole-by-unit-fraction#count-servings': '5.NF.B.7 5.NF.B.7.b 5.NF.B.7.c',
    'rename-a-length#same-endpoint': '5.MD.A.1',
    'convert-then-cut#cut-in-centimeters': '5.MD.A.1',
    'convert-then-cut#cut-in-inches': '5.MD.A.1',
    'plot-beaker-readings#one-reading-one-mark': '5.MD.B.2',
    'plot-beaker-readings#read-the-stacks': '5.MD.B.2',
    'share-the-beaker-water#balance-the-beakers': '5.MD.B.2',
    'pack-with-unit-cubes#fill-without-gaps': '5.MD.C.3 5.MD.C.3.a 5.MD.C.3.b',
    'pack-with-unit-cubes#choose-a-cube-unit': '5.MD.C.4',
    'count-cube-layers#count-the-layers': '5.MD.C.5 5.MD.C.5.a',
    'use-a-volume-formula#fill-the-drawer': '5.MD.C.5 5.MD.C.5.b',
    'use-a-volume-formula#use-a-given-base-area': '5.MD.C.5 5.MD.C.5.b',
    'split-a-stepped-solid#two-cuts-one-solid': '5.MD.C.5 5.MD.C.5.c',
    'group-the-calculation#write-the-expression': '5.OA.A.1 5.OA.A.2',
    'group-the-calculation#work-from-the-inside': '5.OA.A.1',
    'read-the-whole-sum#read-without-calculating': '5.OA.A.2',
    'read-the-whole-sum#what-gets-copied': '5.OA.A.2',
    'read-the-coordinate-pair#share-a-zero': '5.G.A.1',
    'read-the-coordinate-pair#move-right-then-up': '5.G.A.1 5.G.A.2',
    'plot-a-garden-map#plot-the-markers': '5.G.A.2',
    'pair-the-patterns#grow-both-lists': '5.OA.B.3',
    'pair-the-patterns#compare-matching-terms': '5.OA.B.3',
    'pair-the-patterns#plot-the-pairs': '5.OA.B.3',
    'keep-the-rectangle-properties#use-the-category-rule': '5.G.B.3',
    'follow-the-shape-hierarchy#sort-by-properties': '5.G.B.4',
    'follow-the-shape-hierarchy#read-both-paths': '5.G.B.3 5.G.B.4',
}

ASSETS = {'index.html', 'index.json', 'search.js', 'style.css', 'browse.html', 'browse.js'}


def require(condition, message):
    if not condition:
        raise ValueError(str(message))


def fingerprint(path):
    return sha256(path.read_bytes()).hexdigest()


REVIEWED_STANDARDS = '34fb0e25def6fe04cdc7b9197fbb22a9174996f3503173d46c9fa28d06268485'
REVIEWED_CATALOG = '001bf4ea8d2ad546d93a1aba996c060ba77f61694862c59253be4a17773554cc'


def load_standards():
    path = ROOT / 'search/standards.json'
    # Reviewed code-specific references and passage joins, including distinct siblings.
    require(fingerprint(path) == REVIEWED_STANDARDS,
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
    require(fingerprint(ROOT / 'search/catalog.json') == REVIEWED_CATALOG, 'Reviewed classroom catalog changed')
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
STANDARD = re.compile(r'(?<![\w.])(?:[K1-9]\.|HS[A-Z]-)[A-Z]+\.[A-Z]\.\d+(?:\.\w+)*(?!\w)')
DEVELOPMENT = re.compile(r'\b(?:G\d{2,}|goal (?:contracts?|slices?|numbers?|and source)|foundation goals|pilot|MP[1-8])\b', re.I)


GRADE_FIVE_CODES = frozenset("""
5.OA.A.1 5.OA.A.2 5.OA.B.3
5.NBT.A.1 5.NBT.A.2 5.NBT.A.3 5.NBT.A.3.a 5.NBT.A.3.b 5.NBT.A.4 5.NBT.B.5 5.NBT.B.6 5.NBT.B.7
5.NF.A.1 5.NF.A.2 5.NF.B.3 5.NF.B.4 5.NF.B.4.a 5.NF.B.4.b 5.NF.B.5 5.NF.B.5.a 5.NF.B.5.b 5.NF.B.6 5.NF.B.7 5.NF.B.7.a 5.NF.B.7.b 5.NF.B.7.c
5.MD.A.1 5.MD.B.2 5.MD.C.3 5.MD.C.3.a 5.MD.C.3.b 5.MD.C.4 5.MD.C.5 5.MD.C.5.a 5.MD.C.5.b 5.MD.C.5.c
5.G.A.1 5.G.A.2 5.G.B.3 5.G.B.4
""".split())


# Publisher pp. 42–45, 48–51 and 54–56. Count each numbered parent and all adopted lettered parts.
MIDDLE_CODES = frozenset('''
6.RP.A.1 6.RP.A.2 6.RP.A.3 6.RP.A.3.a 6.RP.A.3.b 6.RP.A.3.c 6.RP.A.3.d
6.NS.A.1 6.NS.B.2 6.NS.B.3 6.NS.B.4
6.NS.C.5 6.NS.C.6 6.NS.C.6.a 6.NS.C.6.b 6.NS.C.6.c
6.NS.C.7 6.NS.C.7.a 6.NS.C.7.b 6.NS.C.7.c 6.NS.C.7.d 6.NS.C.8
6.EE.A.1 6.EE.A.2 6.EE.A.2.a 6.EE.A.2.b 6.EE.A.2.c 6.EE.A.3 6.EE.A.4
6.EE.B.5 6.EE.B.6 6.EE.B.7 6.EE.B.8 6.EE.C.9
6.G.A.1 6.G.A.2 6.G.A.3 6.G.A.4
6.SP.A.1 6.SP.A.2 6.SP.A.3 6.SP.B.4
6.SP.B.5 6.SP.B.5.a 6.SP.B.5.b 6.SP.B.5.c 6.SP.B.5.d
7.NS.A.1 7.NS.A.1.a 7.NS.A.1.b 7.NS.A.1.c 7.NS.A.1.d
7.NS.A.2 7.NS.A.2.a 7.NS.A.2.b 7.NS.A.2.c 7.NS.A.2.d 7.NS.A.3
7.RP.A.1 7.RP.A.2 7.RP.A.2.a 7.RP.A.2.b 7.RP.A.2.c 7.RP.A.2.d 7.RP.A.3
7.EE.A.1 7.EE.A.2 7.EE.B.3 7.EE.B.4 7.EE.B.4.a 7.EE.B.4.b
7.G.A.1 7.G.A.2 7.G.A.3 7.G.B.4 7.G.B.5 7.G.B.6
7.SP.A.1 7.SP.A.2 7.SP.B.3 7.SP.B.4 7.SP.C.5 7.SP.C.6 7.SP.C.7 7.SP.C.7.a 7.SP.C.7.b
7.SP.C.8 7.SP.C.8.a 7.SP.C.8.b 7.SP.C.8.c
8.NS.A.1 8.NS.A.2 8.EE.A.1 8.EE.A.2 8.EE.A.3 8.EE.A.4
8.G.A.1 8.G.A.1.a 8.G.A.1.b 8.G.A.1.c 8.G.A.2 8.G.A.3 8.G.A.4 8.G.A.5
8.EE.B.5 8.EE.B.6 8.EE.C.7 8.EE.C.7.a 8.EE.C.7.b 8.EE.C.8 8.EE.C.8.a 8.EE.C.8.b 8.EE.C.8.c
8.F.A.1 8.F.A.2 8.F.A.3 8.F.B.4 8.F.B.5
8.G.B.6 8.G.B.7 8.G.B.8 8.G.C.9
8.SP.A.1 8.SP.A.2 8.SP.A.3 8.SP.A.4
'''.split())


# A reviewed lesson contract fixes its chapter and ordered visible blocks.
# The assignments here are independent of the lesson manifest and route builder.
SECONDARY_LESSONS = {}
SECONDARY_PASSAGES = {}


def review_chapter(chapter, rows):
    for slug, heading, assignments in rows:
        home = f'teaching/{chapter}.html#{heading}'
        require(slug not in SECONDARY_LESSONS and f'lessons/{slug}.html' not in LESSON_HOMES,
                f'Duplicate lesson contract: {slug}')
        SECONDARY_LESSONS[slug] = (home, ' '.join(assignments), 'check-' + slug)
        LESSON_HOMES[f'lessons/{slug}.html'] = home
        for block, codes in assignments.items():
            SECONDARY_PASSAGES[f'{slug}#{block}'] = codes


review_chapter('36-ratios-and-rates', [
    ('compare-bead-counts', 'the-order-of-a-ratio', {
        'name-the-pair': '6.RP.A.1', 'per-one': '6.RP.A.2'}),
    ('compare-flag-kits', 'a-table-of-equivalent-ratios', {
        'kit-table': '6.RP.A.3 6.RP.A.3.a', 'plot-kits': '6.RP.A.3.a', 'compare-kits': '6.RP.A.3.a'}),
    ('compare-unit-prices', 'a-common-price-unit', {
        'compare-prices': '6.RP.A.3 6.RP.A.3.b', 'match-baskets': '6.RP.A.3.b'}),
    ('ride-at-constant-speed', 'at-a-steady-speed', {
        'line-up-time': '6.RP.A.3 6.RP.A.3.b', 'check-speed': '6.RP.A.3.b'}),
    ('find-a-percent', 'a-rate-per-hundred', {
        'find-the-part': '6.RP.A.3 6.RP.A.3.c', 'recover-the-whole': '6.RP.A.3.c'}),
    ('convert-a-tape-rate', 'choosing-a-conversion-factor', {
        'convert-the-rate': '6.RP.A.3 6.RP.A.3.d', 'convert-the-total': '6.RP.A.3.d'}),
])

review_chapter('37-fraction-division', [
    ('count-fractional-scoops', 'one-scoop-as-a-unit', {
        'measure-in-cells': '6.NS.A.1', 'undo-the-product': '6.NS.A.1'}),
    ('find-a-fractional-side', 'a-missing-side', {
        'count-rows': '6.NS.A.1', 'check-the-unit': '6.NS.A.1'}),
])
review_chapter('38-written-algorithms', [
    ('divide-with-a-zero', 'keep-the-tens-place', {
        'write-the-quotient': '6.NS.B.2', 'rebuild-the-dividend': '6.NS.B.2'}),
    ('record-decimal-changes', 'add-and-subtract-by-place', {
        'subtract-by-place': '6.NS.B.3', 'add-by-place': '6.NS.B.3'}),
    ('calculate-decimal-rates', 'multiply-and-divide-by-place', {
        'multiply-a-decimal': '6.NS.B.3', 'divide-a-decimal': '6.NS.B.3'}),
])
review_chapter('39-shared-factors', [
    ('make-identical-packs', 'the-largest-common-factor', {
        'test-pack-sizes': '6.NS.B.4', 'extract-the-factor': '6.NS.B.4'}),
    ('find-the-next-match', 'the-first-positive-match', {
        'list-multiples': '6.NS.B.4', 'choose-the-question': '6.NS.B.4'}),
])

review_chapter('40-signed-locations', [
    ('locate-opposites', 'on-either-side-of-zero', {
        'choose-zero': '6.NS.C.5 6.NS.C.6 6.NS.C.6.c', 'reflect-a-value': '6.NS.C.6 6.NS.C.6.a 6.NS.C.6.c'}),
    ('order-and-magnitude', 'order-and-distance', {
        'compare-readings': '6.NS.C.7 6.NS.C.7.a 6.NS.C.7.b', 'measure-from-zero': '6.NS.C.7 6.NS.C.7.c 6.NS.C.7.d'}),
    ('reflect-map-points', 'across-a-map-axis', {
        'read-quadrants': '6.NS.C.6 6.NS.C.6.b 6.NS.C.6.c 6.NS.C.8', 'reflect-the-point': '6.NS.C.6.b 6.NS.C.6.c'}),
    ('measure-map-routes', 'lengths-along-grid-lines', {
        'cross-an-axis': '6.NS.C.8', 'stay-on-one-side': '6.NS.C.8'}),
])

review_chapter('41-expression-structure', [
    ('count-square-panels', 'repeated-factors', {
        'square-the-side': '6.EE.A.1', 'replace-the-side': '6.EE.A.2 6.EE.A.2.a 6.EE.A.2.b 6.EE.A.2.c'}),
    ('group-tray-counts', 'a-group-as-one-quantity', {
        'name-the-group': '6.EE.A.2 6.EE.A.2.a 6.EE.A.2.b 6.EE.A.2.c', 'cover-a-cube': '6.EE.A.2 6.EE.A.2.c'}),
    ('split-a-tile-order', 'one-count-in-two-forms', {
        'split-every-row': '6.EE.A.3 6.EE.A.4', 'test-the-claim': '6.EE.A.4'}),
])
review_chapter('42-constraints', [
    ('find-a-ribbon-length', 'an-unknown-addend', {
        'test-a-length': '6.EE.B.5 6.EE.B.6', 'subtract-both-sides': '6.EE.B.7'}),
    ('share-a-batch', 'an-unknown-factor', {
        'divide-both-sides': '6.EE.B.6 6.EE.B.7', 'undo-a-fraction': '6.EE.B.7'}),
    ('graph-a-strict-bound', 'a-strict-cutoff', {
        'draw-the-ray': '6.EE.B.5 6.EE.B.8', 'between-the-marks': '6.EE.B.8'}),
    ('track-a-filling-tank', 'two-changing-quantities', {
        'build-the-rule': '6.EE.C.9', 'read-between-rows': '6.EE.C.9'}),
])

review_chapter('43-cutting-regions', [
    ('measure-a-pennant', 'a-triangle-in-a-rectangle', {
        'halve-a-rectangle': '6.G.A.1', 'match-the-height': '6.G.A.1'}),
    ('slide-a-corner', 'between-parallel-edges', {
        'move-the-wedge': '6.G.A.1', 'two-bases': '6.G.A.1'}),
    ('plan-a-courtyard', 'a-corner-left-open', {
        'join-the-vertices': '6.G.A.3', 'subtract-the-corner': '6.G.A.1 6.G.A.3'}),
])
review_chapter('44-packing-and-covering', [
    ('pack-a-fractional-crate', 'choose-a-smaller-cube', {
        'choose-the-edge': '6.G.A.2', 'multiply-three-lengths': '6.G.A.2'}),
    ('fold-a-display-model', 'count-each-face-once', {
        'unfold-a-box': '6.G.A.4', 'lift-four-triangles': '6.G.A.4'}),
])

review_chapter('45-waiting-times', [
    ('ask-about-waits', 'a-question-with-many-readings', {
        'expect-variation': '6.SP.A.1', 'stack-equal-readings': '6.SP.A.2 6.SP.A.3 6.SP.B.4'}),
    ('group-the-waits', 'intervals-and-quarters', {
        'choose-the-bins': '6.SP.B.4', 'split-the-list': '6.SP.B.4'}),
    ('summarize-the-line', 'a-center-and-a-spread', {
        'share-the-minutes': '6.SP.B.5 6.SP.B.5.a 6.SP.B.5.b 6.SP.B.5.c',
        'measure-the-spread': '6.SP.B.5 6.SP.B.5.c 6.SP.B.5.d'}),
    ('investigate-one-delay', 'a-long-right-tail', {
        'change-the-last-wait': '6.SP.B.5 6.SP.B.5.a 6.SP.B.5.c',
        'report-the-context': '6.SP.B.5 6.SP.B.5.a 6.SP.B.5.b 6.SP.B.5.c 6.SP.B.5.d'}),
])

review_chapter('46-rational-operations', [
    ('add-directed-changes', 'start-with-the-first-addend', {
        'combine-opposites': '7.NS.A.1 7.NS.A.1.a 7.NS.A.1.b', 'move-from-a-point': '7.NS.A.1 7.NS.A.1.b 7.NS.A.1.d'}),
    ('subtract-directed-changes', 'undo-a-change', {
        'undo-the-change': '7.NS.A.1 7.NS.A.1.c', 'compare-directions': '7.NS.A.1 7.NS.A.1.c 7.NS.A.1.d'}),
    ('reverse-a-charge', 'reverse-repeated-charges', {
        'repeat-a-loss': '7.NS.A.2 7.NS.A.2.a', 'distribute-over-zero': '7.NS.A.2 7.NS.A.2.a 7.NS.A.2.c'}),
    ('divide-a-signed-rate', 'division-asks-for-a-factor', {
        'find-the-factor': '7.NS.A.2 7.NS.A.2.b', 'divide-a-complex-fraction': '7.NS.A.2 7.NS.A.2.c 7.NS.A.3'}),
    ('follow-the-remainders', 'remainders-determine-the-digits', {
        'divide-into-decimals': '7.NS.A.2 7.NS.A.2.d', 'count-remainders': '7.NS.A.2.d'}),
])

review_chapter('47-proportional-relationships', [
    ('scale-a-fractional-trip', 'a-fraction-per-fraction', {
        'find-a-single-hour': '7.RP.A.1 7.RP.A.2.b', 'read-the-units': '7.RP.A.1'}),
    ('test-a-fill-rule', 'check-the-starting-level', {
        'compare-two-tables': '7.RP.A.2 7.RP.A.2.a 7.RP.A.2.b 7.RP.A.2.c',
        'check-the-origin': '7.RP.A.2 7.RP.A.2.a 7.RP.A.2.b 7.RP.A.2.c 7.RP.A.2.d'}),
])
review_chapter('48-percent-bases', [
    ('track-a-price', 'a-new-whole-at-each-step', {
        'apply-two-percentages': '7.RP.A.3', 'read-the-receipt': '7.RP.A.3'}),
    ('compare-two-payments', 'a-rate-and-a-flat-amount', {
        'simple-interest': '7.RP.A.3', 'commission': '7.RP.A.3'}),
    ('check-an-estimate', 'choose-the-reference-value', {
        'compare-the-bases': '7.RP.A.3', 'round-up-packs': '7.RP.A.3'}),
])

review_chapter('49-useful-forms', [
    ('combine-linear-groups', 'two-groups-of-terms', {
        'add-like-terms': '7.EE.A.1', 'subtract-the-group': '7.EE.A.1'}),
    ('estimate-a-fabric-order', 'two-ways-to-read-a-discount', {
        'read-the-multiplier': '7.EE.A.2 7.EE.B.3', 'estimate-and-check': '7.EE.B.3'}),
])
review_chapter('50-two-step-conditions', [
    ('undo-a-rental-bill', 'the-order-of-inverse-operations', {
        'remove-a-fee': '7.EE.B.4 7.EE.B.4.a', 'remove-extra-hours': '7.EE.B.4 7.EE.B.4.a'}),
    ('keep-a-reserve', 'a-strict-reserve', {
        'reverse-the-order': '7.EE.B.4 7.EE.B.4.b', 'limit-whole-counts': '7.EE.B.4 7.EE.B.4.b'}),
])

review_chapter('51-scale-and-construction', [
    ('redraw-a-plan', 'two-paper-scales', {
        'scale-both-dimensions': '7.G.A.1', 'draw-at-new-scale': '7.G.A.1'}),
    ('test-triangle-conditions', 'one-triangle-or-many', {
        'intersect-arcs': '7.G.A.2', 'use-angle-rays': '7.G.A.2'}),
])
review_chapter('52-circles-and-angles', [
    ('rearrange-a-circle', 'from-rim-to-region', {
        'measure-the-rim': '7.G.B.4', 'rearrange-sectors': '7.G.B.4'}),
    ('solve-a-crossing', 'a-crossing-and-a-right-angle', {
        'match-vertical-angles': '7.G.B.5', 'split-the-right-angle': '7.G.B.5'}),
])
review_chapter('53-slicing-and-joining', [
    ('slice-two-solids', 'a-moving-plane', {
        'cut-parallel': '7.G.A.3', 'cut-through-the-peak': '7.G.A.3'}),
    ('measure-a-model-house', 'two-prisms-joined', {
        'repeat-the-profile': '7.G.B.6', 'exclude-the-join': '7.G.B.6'}),
])

review_chapter('54-sampling-and-comparison', [
    ('sample-a-day', 'six-orders-at-a-time', {
        'choose-a-sample': '7.SP.A.1', 'repeat-the-draw': '7.SP.A.2'}),
    ('compare-two-counters', 'two-lunch-lines', {
        'align-the-samples': '7.SP.B.3', 'limit-the-claim': '7.SP.B.4'}),
])
review_chapter('55-models-of-chance', [
    ('predict-a-draw', 'four-tokens-in-a-bag', {
        'weight-the-outcomes': '7.SP.C.5 7.SP.C.7 7.SP.C.7.a', 'collect-draws': '7.SP.C.6 7.SP.C.7'}),
    ('model-a-cup-toss', 'a-cup-landing-on-a-mat', {
        'fit-the-counts': '7.SP.C.7 7.SP.C.7.b', 'test-a-model': '7.SP.C.7 7.SP.C.7.b'}),
])
review_chapter('56-compound-events', [
    ('trace-two-draws', 'two-letters-in-order', {
        'branch-twice': '7.SP.C.8 7.SP.C.8.a 7.SP.C.8.b', 'mark-the-event': '7.SP.C.8 7.SP.C.8.a 7.SP.C.8.b'}),
    ('simulate-a-pair', 'simulating-two-draws', {
        'assign-the-digits': '7.SP.C.8 7.SP.C.8.c', 'compare-the-runs': '7.SP.C.8 7.SP.C.8.c'}),
])

review_chapter('57-powers-and-roots', [
    ('extend-a-power-pattern', 'across-exponent-zero', {
        'step-through-zero': '8.EE.A.1', 'combine-the-powers': '8.EE.A.1'}),
    ('undo-a-square', 'one-root-or-two-solutions', {
        'read-the-root': '8.EE.A.2', 'test-both-signs': '8.EE.A.2'}),
])
review_chapter('58-beyond-fractions', [
    ('recover-a-fraction', 'matching-the-tails', {
        'follow-the-digits': '8.NS.A.1', 'cancel-the-tail': '8.NS.A.1'}),
    ('locate-a-root', 'between-decimal-marks', {
        'test-rationality': '8.NS.A.1 8.EE.A.2', 'narrow-the-interval': '8.NS.A.2'}),
])
review_chapter('59-scientific-notation', [
    ('compare-tiny-widths', 'two-small-measurements', {
        'rename-a-width': '8.EE.A.4', 'estimate-a-ratio': '8.EE.A.3 8.EE.A.4'}),
    ('time-a-transfer', 'image-transfer-time', {
        'scale-the-files': '8.EE.A.3 8.EE.A.4', 'divide-by-the-rate': '8.EE.A.4'}),
])

review_chapter('60-moving-figures', [
    ('move-a-window', 'a-traced-trapezoid', {
        'trace-the-lines': '8.G.A.1 8.G.A.1.a 8.G.A.1.b 8.G.A.1.c 8.G.A.3', 'describe-the-coordinates': '8.G.A.3'}),
    ('match-two-triangles', 'two-target-triangles', {
        'fit-by-motion': '8.G.A.2 8.G.A.3', 'include-a-dilation': '8.G.A.3 8.G.A.4'}),
])
review_chapter('61-parallels-and-triangles', [
    ('compare-two-crossings', 'two-parallel-lines', {
        'match-the-crossings': '8.G.A.5', 'read-the-interior': '8.G.A.5'}),
    ('explain-triangle-angles', 'a-parallel-through-the-tip', {
        'make-a-straight-angle': '8.G.A.5', 'match-two-angles': '8.G.A.5'}),
])

review_chapter('62-equivalent-steps', [
    ('reduce-both-sides', 'one-value-or-a-whole-set', {
        'isolate-the-variable': '8.EE.C.7 8.EE.C.7.b', 'cancel-the-variable': '8.EE.C.7 8.EE.C.7.a'}),
])
review_chapter('63-rate-and-slope', [
    ('compare-two-rides', 'from-distance-to-slope', {
        'plot-a-ride': '8.EE.B.5', 'compare-ride-rates': '8.EE.B.5'}),
    ('explain-a-slope', 'one-line-and-many-triangles', {
        'match-slope-triangles': '8.EE.B.6', 'derive-a-line': '8.EE.B.6'}),
])
review_chapter('64-two-conditions', [
    ('meet-two-lines', 'a-point-in-common', {
        'read-the-intersection': '8.EE.C.8 8.EE.C.8.a 8.EE.C.8.b', 'substitute-and-inspect': '8.EE.C.8 8.EE.C.8.a 8.EE.C.8.b 8.EE.C.8.c'}),
    ('count-the-tickets', 'tickets-and-receipts', {
        'write-two-conditions': '8.EE.C.8 8.EE.C.8.c', 'eliminate-a-count': '8.EE.C.8 8.EE.C.8.b 8.EE.C.8.c'}),
])
review_chapter('65-functions', [
    ('check-a-function', 'one-output-per-input', {
        'read-ordered-pairs': '8.F.A.1', 'change-the-input': '8.F.A.1'}),
    ('compare-function-rules', 'different-ways-to-show-change', {
        'compare-a-table': '8.F.A.2 8.F.A.3', 'test-equal-steps': '8.F.A.3'}),
])
review_chapter('66-graphs-in-context', [
    ('model-a-drain', 'two-readings-from-a-tank', {
        'read-the-drain': '8.F.B.4', 'limit-the-drain': '8.F.B.4'}),
    ('read-a-journey', 'reading-a-journey', {
        'read-the-shape': '8.F.B.5', 'sketch-in-stages': '8.F.B.5'}),
])

review_chapter('67-right-triangle-distance', [
    ('rearrange-four-triangles', 'an-area-that-stays-the-same', {
        'compare-the-openings': '8.G.B.6', 'prove-the-converse': '8.G.B.6'}),
    ('measure-a-diagonal', 'two-right-triangles-in-space', {
        'cross-the-grid': '8.G.B.7 8.G.B.8', 'cross-the-box': '8.G.B.7'}),
])
review_chapter('68-round-volumes', [
    ('compare-cone-capacity', 'the-same-radius-and-height', {
        'fill-the-cylinder': '8.G.C.9', 'compare-a-cone': '8.G.C.9'}),
    ('combine-rounded-ends', 'a-cylinder-with-two-caps', {
        'measure-a-sphere': '8.G.C.9', 'join-the-caps': '8.G.C.9'}),
])

review_chapter('69-paired-measurements', [
    ('plot-a-route-log', 'pairs-from-a-delivery-log', {
        'plot-the-pairs': '8.SP.A.1', 'describe-the-cloud': '8.SP.A.1'}),
    ('fit-delivery-times', 'a-line-for-delivery-time', {
        'judge-a-fit': '8.SP.A.2', 'interpret-a-prediction': '8.SP.A.3'}),
])
review_chapter('70-two-way-tables', [
    ('compare-survey-groups', 'one-class-and-two-questions', {
        'count-the-pairs': '8.SP.A.4', 'choose-the-denominator': '8.SP.A.4'}),
])

review_chapter('71-powers-and-real-numbers', [
    ('divide-an-exponent', 'equal-steps-in-the-exponent', {
        'force-the-root': 'HSN-RN.A.1', 'rewrite-a-radical': 'HSN-RN.A.2'}),
    ('test-real-closure', 'which-operations-stay-rational', {
        'close-the-rationals': 'HSN-RN.B.3', 'undo-the-factor': 'HSN-RN.B.3'}),
])
review_chapter('72-measuring-a-lunch-line', [
    ('compare-lunch-stations', 'two-ways-to-measure-speed', {
        'define-throughput': 'HSN-Q.A.2 HSN-Q.A.1', 'challenge-the-rate': 'HSN-Q.A.1 HSN-Q.A.2'}),
    ('forecast-a-lunch-line', 'a-forecast-on-two-clocks', {
        'choose-a-clock': 'HSN-Q.A.1', 'test-the-forecast': 'HSN-Q.A.3 HSN-Q.A.1'}),
])

review_chapter('73-reading-structure', [
    ('see-a-compound-factor', 'a-price-inside-a-bill', {
        'read-the-bill': 'HSA-SSE.A.1 HSA-SSE.A.1.a', 'group-the-multiplier': 'HSA-SSE.A.1 HSA-SSE.A.1.b'}),
    ('spot-two-squares', 'the-area-left-around-a-square', {
        'factor-a-border': 'HSA-SSE.A.2', 'factor-again': 'HSA-SSE.A.2'}),
])
review_chapter('74-reversible-steps', [
    ('check-a-parameter', 'a-reversible-solution', {
        'justify-the-equation': 'HSA-REI.A.1 HSA-REI.B.3', 'split-the-signs': 'HSA-REI.B.3'}),
])
review_chapter('75-creating-models', [
    ('choose-a-market-model', 'four-rules-for-one-event', {
        'model-a-budget': 'HSA-CED.A.1', 'share-or-double': 'HSA-CED.A.1'}),
    ('rearrange-a-rental-rule', 'a-fee-on-labeled-axes', {
        'graph-a-fee': 'HSA-CED.A.2 HSA-CED.A.1', 'solve-a-formula': 'HSA-CED.A.4'}),
    ('pack-a-market-cart', 'a-constraint-at-every-point', {
        'make-the-constraints': 'HSA-CED.A.3 HSA-CED.A.2', 'revise-the-plan': 'HSA-CED.A.3 HSA-CED.A.2'}),
])
review_chapter('76-common-solutions', [
    ('keep-a-crossing', 'an-equation-in-a-system', {
        'read-a-solution-set': 'HSA-REI.D.10 HSA-REI.C.6', 'reverse-a-row': 'HSA-REI.C.5 HSA-REI.C.6'}),
    ('intersect-two-regions', 'the-boundary-and-the-interior', {
        'choose-a-half-plane': 'HSA-REI.D.12', 'overlap-the-regions': 'HSA-REI.D.12'}),
])

review_chapter('77-function-notation', [
    ('read-function-notation', 'inputs-with-a-job', {
        'name-a-function': 'HSF-IF.A.1 HSF-IF.A.2 HSF-IF.B.5',
        'permit-repeated-outputs': 'HSF-IF.A.1 HSF-IF.A.2 HSF-IF.B.5'}),
    ('sketch-a-shuttle', 'a-graph-from-a-description', {
        'sketch-signed-position': 'HSF-IF.B.4 HSF-IF.B.5', 'identify-a-period': 'HSF-IF.B.4'}),
    ('measure-an-interval-rate', 'a-rate-between-two-readings', {
        'compare-two-readings': 'HSF-IF.B.6', 'read-a-secant': 'HSF-IF.B.6'}),
])
review_chapter('78-building-functions', [
    ('translate-a-sequence', 'a-function-of-the-stage-number', {
        'start-a-sequence': 'HSF-IF.A.3 HSF-BF.A.1 HSF-BF.A.1.a HSF-BF.A.2',
        'count-the-updates': 'HSF-BF.A.2 HSF-IF.A.3 HSF-BF.A.1.a'}),
    ('combine-cooling-rules', 'a-constant-plus-a-changing-part', {
        'separate-the-excess': 'HSF-BF.A.1 HSF-BF.A.1.a HSF-BF.A.1.b',
        'check-the-reading': 'HSF-BF.A.1 HSF-BF.A.1.b'}),
])
review_chapter('79-graph-rules', [
    ('graph-real-roots', 'choosing-convenient-outputs', {
        'draw-a-square-root': 'HSF-IF.C.7 HSF-IF.C.7.b', 'draw-a-cube-root': 'HSF-IF.C.7.b'}),
    ('graph-a-cutoff', 'matching-an-endpoint-to-a-rule', {
        'assign-a-step': 'HSF-IF.C.7 HSF-IF.C.7.b', 'read-the-corner': 'HSF-IF.C.7.b'}),
    ('move-graph-landmarks', 'following-a-landmark', {
        'transform-a-rule': 'HSF-BF.B.3', 'recognize-symmetry': 'HSF-BF.B.3'}),
])
review_chapter('80-reversing-a-rule', [
    ('undo-a-cubic', 'undoing-a-scaled-cube', {
        'recover-an-input': 'HSF-BF.B.4 HSF-BF.B.4.a', 'reverse-the-domain': 'HSF-BF.B.4 HSF-BF.B.4.a'}),
])

review_chapter('81-polynomial-arithmetic', [
    ('calculate-with-polynomials', 'collect-only-matching-powers', {
        'match-like-powers': 'HSA-APR.A.1', 'multiply-every-term': 'HSA-APR.A.1'}),
    ('generate-right-triangles', 'a-pattern-guaranteed-by-algebra', {
        'prove-the-identity': 'HSA-APR.C.4', 'build-a-triple': 'HSA-APR.C.4'}),
])
review_chapter('82-quadratic-forms', [
    ('choose-a-quadratic-form', 'the-best-use-of-a-fence', {
        'factor-for-zeros': 'HSA-SSE.B.3 HSA-SSE.B.3.a HSF-IF.C.7.a HSF-IF.C.8 HSF-IF.C.8.a',
        'complete-for-a-maximum': 'HSA-SSE.B.3 HSA-SSE.B.3.b HSF-IF.C.7.a HSF-IF.C.8 HSF-IF.C.8.a'}),
    ('compare-cost-functions', 'costs-in-different-representations', {
        'find-the-low-point': 'HSF-IF.C.7.a HSF-IF.C.8 HSF-IF.C.8.a HSA-SSE.B.3.b HSF-IF.C.9',
        'check-the-samples': 'HSF-IF.C.9'}),
])
review_chapter('83-complex-arithmetic', [
    ('calculate-with-i', 'arithmetic-beyond-the-real-line', {
        'extend-the-numbers': 'HSN-CN.A.1', 'multiply-complex-numbers': 'HSN-CN.A.2'}),
])
review_chapter('84-solving-quadratics', [
    ('derive-a-quadratic-formula', 'the-term-needed-for-a-square', {
        'build-a-perfect-square': 'HSA-REI.B.4 HSA-REI.B.4.a HSA-REI.B.4.b',
        'derive-the-formula': 'HSA-REI.B.4 HSA-REI.B.4.a'}),
    ('decide-how-many-roots', 'choosing-a-quadratic-method', {
        'choose-a-quadratic-method': 'HSA-REI.B.4 HSA-REI.B.4.b',
        'interpret-the-discriminant': 'HSA-REI.B.4 HSA-REI.B.4.b HSN-CN.C.7'}),
])

review_chapter('85-intersections-with-a-circle', [
    ('cross-a-circle', 'a-distance-and-a-line', {
        'plot-both-conditions': 'HSA-REI.C.7', 'substitute-in-a-circle': 'HSA-REI.C.7'}),
])
review_chapter('86-polynomial-division', [
    ('divide-a-polynomial', 'divide-and-evaluate', {
        'divide-by-leading-terms': 'HSA-APR.D.6', 'evaluate-the-remainder': 'HSA-APR.B.2'}),
    ('sketch-from-factors', 'multiplicities-on-a-graph', {
        'read-the-factors': 'HSA-APR.B.3 HSF-IF.C.7.c',
        'check-the-ends': 'HSA-APR.B.3 HSF-IF.C.7.c'}),
])
review_chapter('87-checking-candidates', [
    ('test-extraneous-roots', 'a-candidate-is-not-yet-a-solution', {
        'check-the-sign': 'HSA-REI.A.2', 'keep-exclusions': 'HSA-REI.A.2'}),
])

review_chapter('88-comparing-growth', [
    ('choose-a-growth-rule', 'reconstruct-two-rules', {
        'infer-a-factor': 'HSF-LE.A.1 HSF-LE.A.1.b HSF-LE.A.1.c HSF-LE.A.2 HSF-LE.B.5',
        'prove-growth-laws': 'HSF-LE.A.1 HSF-LE.A.1.a'}),
    ('compare-later-stages', 'look-past-the-first-few-points', {
        'expand-the-window': 'HSF-LE.A.3', 'test-a-cube': 'HSF-LE.A.3'}),
    ('convert-a-growth-rate', 'change-the-time-unit', {
        'split-a-factor': 'HSA-SSE.B.3.c HSF-IF.C.8.b HSF-LE.B.5 HSF-LE.A.1.c',
        'read-the-clock': 'HSF-IF.C.8.b HSF-LE.B.5'}),
])
review_chapter('89-time-in-an-exponent', [
    ('recover-a-growth-time', 'name-the-missing-exponent', {
        'define-a-logarithm': 'HSF-LE.A.4', 'compare-log-bases': 'HSF-LE.A.4'}),
])
review_chapter('90-geometric-sums', [
    ('sum-a-payment-stream', 'count-the-remaining-periods', {
        'align-payment-dates': 'HSA-SSE.B.4', 'subtract-a-shift': 'HSA-SSE.B.4'}),
])
review_chapter('91-approximating-intersections', [
    ('bracket-an-intersection', 'compare-outputs-at-the-same-input', {
        'respect-a-break': 'HSA-REI.D.11', 'narrow-a-crossing': 'HSA-REI.D.11'}),
])

review_chapter('92-maps-of-the-plane', [
    ('define-a-plane-motion', 'measure-a-turn', {
        'build-definitions': 'HSG-CO.A.1', 'specify-rigid-motions': 'HSG-CO.A.4 HSG-CO.A.2'}),
    ('compose-plane-maps', 'trace-a-sequence', {
        'compose-three-moves': 'HSG-CO.A.5 HSG-CO.A.2', 'challenge-a-stretch': 'HSG-CO.A.2'}),
    ('classify-plane-symmetry', 'test-the-whole-outline', {
        'compare-quadrilateral-symmetries': 'HSG-CO.A.3', 'count-polygon-symmetries': 'HSG-CO.A.3'}),
])
review_chapter('93-triangle-congruence', [
    ('prove-a-rigid-match', 'match-corresponding-vertices', {
        'test-corresponding-parts': 'HSG-CO.B.6', 'prove-both-directions': 'HSG-CO.B.7'}),
    ('justify-triangle-tests', 'pin-down-the-third-vertex', {
        'intersect-constraints': 'HSG-CO.B.8', 'prove-circle-uniqueness': 'HSG-CO.B.8'}),
])

review_chapter('94-reasons-in-a-diagram', [
    ('prove-angle-pairs', 'follow-a-transversal', {
        'prove-vertical-angles': 'HSG-CO.C.9', 'translate-a-crossing': 'HSG-CO.C.9'}),
    ('prove-the-bisector', 'prove-the-reverse-direction', {
        'both-bisector-directions': 'HSG-CO.C.9', 'use-the-locus': 'HSG-CO.C.9'}),
    ('prove-triangle-angles', 'draw-a-parallel-through-the-peak', {
        'prove-the-angle-sum': 'HSG-CO.C.10', 'exchange-equal-legs': 'HSG-CO.C.10'}),
    ('prove-parallelogram-facts', 'test-both-diagonals', {
        'bisect-each-diagonal': 'HSG-CO.C.11', 'characterize-a-rectangle': 'HSG-CO.C.11'}),
    ('prove-triangle-midpoints', 'use-the-side-midpoints', {
        'double-the-midsegment': 'HSG-CO.C.10', 'locate-the-centroid': 'HSG-CO.C.10'}),
])
review_chapter('95-constructions', [
    ('construct-a-copy', 'transfer-a-length-and-an-angle', {
        'copy-segment-angle': 'HSG-CO.D.12', 'construct-angle-bisector': 'HSG-CO.D.12'}),
    ('construct-guide-lines', 'build-two-right-angles', {
        'construct-segment-bisector': 'HSG-CO.D.12', 'construct-a-parallel': 'HSG-CO.D.12'}),
    ('inscribe-three-polygons', 'use-the-radius-as-a-chord', {
        'step-a-hexagon': 'HSG-CO.D.13', 'cross-two-diameters': 'HSG-CO.D.13'}),
])

review_chapter('96-similarity', [
    ('test-a-dilation', 'scale-from-a-chosen-center', {
        'measure-a-dilation': 'HSG-SRT.A.1 HSG-SRT.A.1.a HSG-SRT.A.1.b',
        'justify-the-factor': 'HSG-SRT.A.1.a HSG-SRT.A.1.b'}),
    ('prove-triangle-similarity', 'match-and-resize', {
        'map-a-copy': 'HSG-SRT.A.2 HSG-SRT.B.5', 'derive-aa': 'HSG-SRT.A.3 HSG-SRT.B.5'}),
    ('prove-side-splitter', 'compare-two-cuts', {
        'derive-a-proportion': 'HSG-SRT.B.4 HSG-SRT.B.5','reverse-the-proportion': 'HSG-SRT.B.4 HSG-SRT.B.5'}),
    ('prove-pythagoras-by-aa', 'split-the-hypotenuse', {
        'match-three-right-triangles': 'HSG-SRT.B.4 HSG-SRT.B.5', 'recover-the-pieces': 'HSG-SRT.B.5'}),
])
review_chapter('97-right-triangle-ratios', [
    ('define-right-triangle-ratios', 'keep-the-angle-fixed', {
        'define-three-ratios': 'HSG-SRT.C.6', 'switch-the-angle': 'HSG-SRT.C.7'}),
    ('measure-with-an-angle', 'measure-from-eye-level', {
        'solve-a-sighting': 'HSG-SRT.C.8','test-a-reading': 'HSG-SRT.C.8'}),
])

review_chapter('98-angles-on-a-circle', [
    ('prove-the-arc-rule', 'look-from-the-center-and-the-rim', {
        'identify-the-arc': 'HSG-C.A.2', 'diameter-proof': 'HSG-C.A.2'}),
    ('prove-circle-angle-facts', 'compare-tangents-and-chords', {
        'prove-tangent-angles': 'HSG-C.A.2', 'prove-cyclic-angles': 'HSG-C.A.3'}),
])
review_chapter('99-circle-measures', [
    ('construct-triangle-circles', 'find-two-different-centers', {
        'locate-the-circumcenter': 'HSG-C.A.3', 'locate-the-incenter': 'HSG-C.A.3'}),
    ('derive-sector-measure', 'scale-the-radius', {
        'prove-circle-similarity': 'HSG-C.A.1 HSG-C.B.5', 'derive-sector-area': 'HSG-C.B.5'}),
])

review_chapter('100-turns-and-coordinates', [
    ('trace-a-radian', 'give-a-turn-a-direction', {
        'read-a-unit-arc': 'HSF-TF.A.1 HSF-TF.A.2', 'extend-the-ratios': 'HSF-TF.A.2'}),
    ('recover-trig-values', 'use-the-circle-equation', {
        'prove-the-identity': 'HSF-TF.C.8', 'start-from-a-ratio': 'HSF-TF.C.8'}),
])
review_chapter('101-graphs-in-context', [
    ('model-a-wheel', 'choose-a-starting-point', {
        'set-the-wave': 'HSF-TF.B.5 HSF-IF.C.7.e','revise-the-start': 'HSF-TF.B.5 HSF-IF.C.7.e'}),
    ('sketch-a-tangent', 'turn-a-line-through-vertical', {
        'graph-tangent': 'HSF-IF.C.7.e','test-tangent-window':'HSF-IF.C.7.e'}),
    ('compare-exponential-and-log', 'exchange-input-and-output', {
        'reflect-a-growth-graph': 'HSF-IF.C.7.e','test-base-and-shift': 'HSF-IF.C.7.e'}),
])

review_chapter('102-coordinate-proofs', [
    ('prove-slope-tests', 'compare-two-directions', {
        'prove-direction-tests': 'HSG-GPE.B.5','write-both-lines':'HSG-GPE.B.5'}),
    ('verify-a-plot', 'test-a-tilted-rectangle', {
        'prove-the-plot': 'HSG-GPE.B.4','measure-the-plot':'HSG-GPE.B.7'}),
    ('divide-a-directed-path', 'measure-from-the-named-start', {
        'take-a-fraction':'HSG-GPE.B.6','generalize-a-partition':'HSG-GPE.B.6'}),
])
review_chapter('103-distance-equations', [
    ('derive-a-circle', 'keep-a-fixed-distance', {
        'square-the-radius':'HSG-GPE.A.1','complete-both-squares':'HSG-GPE.A.1'}),
    ('derive-a-parabola', 'compare-point-and-line-distances', {
        'derive-from-distances':'HSG-GPE.A.2','change-the-axis':'HSG-GPE.A.2'}),
])

review_chapter('104-measuring-solids', [
    ('bound-a-disk', 'trap-the-circumference', {
        'squeeze-the-rim':'HSG-GMD.A.1','stack-the-disks':'HSG-GMD.A.1'}),
    ('explain-one-third', 'divide-a-cube-into-pyramids', {
        'cut-the-cube':'HSG-GMD.A.1','match-the-slices':'HSG-GMD.A.1'}),
    ('predict-a-water-level', 'measure-displaced-water', {
        'compare-with-headroom':'HSG-GMD.A.3','predict-the-rise':'HSG-GMD.A.3'}),
    ('cut-and-revolve', 'cut-and-turn', {
        'locate-a-cut':'HSG-GMD.B.4','turn-a-region':'HSG-GMD.B.4'}),
])
review_chapter('105-garden-design', [
    ('model-a-planter', 'revise-a-planter-estimate', {
        'fit-the-profile':'HSG-MG.A.1','choose-the-density':'HSG-MG.A.2'}),
    ('price-a-layout', 'choose-a-rectangular-layout', {
        'screen-the-designs':'HSG-MG.A.3','change-the-price':'HSG-MG.A.3'}),
])

review_chapter('106-distributions', [
    ('compare-wait-records','keep-the-scales-aligned',{
        'display-the-times':'HSS-ID.A.1','judge-the-delay':'HSS-ID.A.2 HSS-ID.A.3'}),
    ('estimate-a-normal-area','fit-a-bell-curve',{
        'fit-a-normal':'HSS-ID.A.4','estimate-the-tail':'HSS-ID.A.4'}),
])
review_chapter('107-associations', [
    ('condition-a-survey','compare-workshop-choices',{
        'make-the-table':'HSS-ID.B.5','change-the-reference':'HSS-ID.B.5'}),
    ('fit-a-sales-line','measure-prediction-errors',{
        'estimate-a-line':'HSS-ID.B.6 HSS-ID.B.6.a HSS-ID.B.6.c HSS-ID.C.7','plot-the-errors':'HSS-ID.B.6.b HSS-ID.B.6.c'}),
    ('interpret-a-correlation','read-the-strength-of-a-line',{
        'compute-a-correlation':'HSS-ID.C.8','challenge-a-cause':'HSS-ID.C.9'}),
    ('choose-a-curved-model','use-shape-and-context',{
        'fit-an-arch':'HSS-ID.B.6 HSS-ID.B.6.a HSS-ID.B.6.b','fit-a-patch':'HSS-ID.B.6.a HSS-ID.B.6.b'}),
])

review_chapter('108-conditional-chance', [
    ('combine-two-events','count-an-overlap-once',{
        'describe-an-event':'HSS-CP.A.1','correct-the-overlap':'HSS-CP.B.7'}),
    ('test-for-independence','restrict-the-sample-space',{
        'restrict-the-draw':'HSS-CP.A.3 HSS-CP.B.6','check-the-product':'HSS-CP.A.2 HSS-CP.A.3 HSS-CP.A.5'}),
    ('read-a-probability-table','use-an-observed-sample-space',{
        'organize-the-visits':'HSS-CP.A.4 HSS-CP.A.5','judge-the-link':'HSS-CP.A.2 HSS-CP.A.4 HSS-CP.A.5'}),
])
review_chapter('109-inference', [
    ('challenge-a-spinner','compare-with-a-chance-model',{
        'simulate-ten-spins':'HSS-IC.A.2','interpret-the-rarity':'HSS-IC.A.2'}),
    ('estimate-a-population-share','simulate-repeated-surveys',{
        'build-a-sampling-model':'HSS-IC.A.1 HSS-IC.B.3 HSS-IC.B.4','simulate-the-margin':'HSS-IC.B.4'}),
    ('audit-a-study','audit-a-headline',{
        'identify-the-design':'HSS-IC.B.3','rewrite-the-finding':'HSS-IC.B.6'}),
])
review_chapter('110-random-assignment', [
    ('shuffle-the-labels','compare-two-treatments',{
        'state-the-comparison':'HSS-IC.B.3 HSS-IC.B.5','reassign-the-groups':'HSS-IC.B.5 HSS-IC.B.6'}),
])

review_chapter('111-conjugate-factors', [
    ('divide-with-a-conjugate','make-the-denominator-real',{
        'measure-a-conjugate':'HSN-CN.A.3','divide-complex':'HSN-CN.A.3'}),
    ('split-a-sum-of-squares','extend-an-identity',{
        'extend-two-squares':'HSN-CN.C.8','shift-the-pair':'HSN-CN.C.8 HSN-CN.C.9'}),
    ('count-quadratic-roots','count-with-multiplicity',{
        'construct-a-square-root':'HSN-CN.C.9','factor-the-quadratic':'HSN-CN.C.9'}),
])
review_chapter('112-binomial-powers', [
    ('count-binomial-terms','count-the-choices',{
        'count-the-positions':'HSA-APR.C.5','build-pascal':'HSA-APR.C.5'}),
    ('expand-a-signed-power','expand-a-scaled-difference',{
        'use-a-row':'HSA-APR.C.5','check-a-coefficient':'HSA-APR.C.5'}),
])

review_chapter('113-rational-functions', [
    ('combine-rational-expressions','operate-on-polynomial-fractions',{
        'combine-fractions':'HSA-APR.D.7','divide-by-a-fraction':'HSA-APR.D.7'}),
    ('distinguish-a-hole','graph-a-rational-rule',{
        'locate-the-breaks':'HSF-IF.C.7.d','read-a-slant':'HSF-IF.C.7.d'}),
    ('mix-two-concentrations','restrict-a-mixing-model',{
        'track-the-ratio':'HSF-IF.C.7.d','check-the-capacity':'HSF-IF.C.7.d'}),
])
review_chapter('114-compose-and-reverse', [
    ('compose-a-radius','chain-two-measurements',{
        'chain-with-units':'HSF-BF.A.1.c','reverse-the-steps':'HSF-BF.A.1.c HSF-BF.B.4.b'}),
    ('restrict-a-quadratic','select-a-branch',{
        'choose-one-branch':'HSF-BF.B.4.c HSF-BF.B.4.d','check-a-branch':'HSF-BF.B.4.b HSF-BF.B.4.d'}),
    ('undo-an-exponent','use-inverse-identities',{
        'cancel-the-exponential':'HSF-BF.B.5','restore-a-log-input':'HSF-BF.B.5'}),
])

review_chapter('115-angle-identities', [
    ('derive-special-angles','derive-the-special-ratios',{
        'build-the-triangles':'HSF-TF.A.3','read-three-ratios':'HSF-TF.A.3'}),
    ('reflect-a-unit-point','follow-the-coordinates',{
        'map-the-signs':'HSF-TF.A.3 HSF-TF.A.4','prove-the-periods':'HSF-TF.A.4'}),
    ('prove-angle-sums','rotate-two-steps',{
        'rotate-the-components':'HSF-TF.C.9','subtract-and-divide':'HSF-TF.C.9'}),
])
review_chapter('116-inverse-angles', [
    ('choose-a-principal-angle','choose-a-monotone-interval',{
        'select-the-arc':'HSF-TF.B.6','check-a-round-trip':'HSF-TF.B.6'}),
    ('recover-crossing-times','recover-all-crossings',{
        'solve-the-model':'HSF-TF.B.7','check-the-threshold':'HSF-TF.B.7'}),
])

review_chapter('117-triangle-laws', [
    ('derive-triangle-laws','extend-a-base',{
        'drop-a-height':'HSG-SRT.D.9','derive-the-cosine-law':'HSG-SRT.D.10 HSG-SRT.D.11'}),
    ('survey-an-inlet','use-three-area-expressions',{
        'derive-the-sine-law':'HSG-SRT.D.10','use-the-baseline':'HSG-SRT.D.10 HSG-SRT.D.11'}),
    ('count-possible-triangles','check-the-second-angle',{
        'test-the-reach':'HSG-SRT.D.11','keep-both-angles':'HSG-SRT.D.10 HSG-SRT.D.11'}),
])

review_chapter('118-distance-loci', [
    ('construct-two-tangents','build-a-right-angle',{'diameter-construction':'HSG-C.A.4','verify-the-contacts':'HSG-C.A.4'}),
    ('derive-an-ellipse','keep-the-sum-fixed',{'add-focal-distances':'HSG-GPE.A.3','reverse-the-ellipse':'HSG-GPE.A.3'}),
    ('derive-a-hyperbola','separate-the-branches',{'subtract-focal-distances':'HSG-GPE.A.3','check-both-branches':'HSG-GPE.A.3'}),
])

review_chapter('119-matching-sections', [
    ('match-a-hemisphere','replace-a-curved-solid',{'compare-a-ring':'HSG-GMD.A.2','double-the-volume':'HSG-GMD.A.2'}),
    ('match-a-dome','slice-a-wedge',{'scale-the-width':'HSG-GMD.A.2','weigh-the-comparison':'HSG-GMD.A.2'}),
])

review_chapter('120-complex-plane', [
    ('turn-a-complex-number','choose-a-direction',{'resolve-an-angle':'HSN-CN.B.4','multiply-by-a-turn':'HSN-CN.B.4 HSN-CN.B.5'}),
    ('connect-two-numbers','compare-two-endpoints',{'translate-and-reflect':'HSN-CN.B.5','measure-the-segment':'HSN-CN.B.6'}),
])

review_chapter('121-vectors', [
    ('read-a-vector','locate-a-step',{'subtract-endpoints':'HSN-VM.A.1 HSN-VM.A.2','scale-an-arrow':'HSN-VM.A.1 HSN-VM.B.5 HSN-VM.B.5.a HSN-VM.B.5.b'}),
    ('combine-velocities','cross-a-river',{'build-a-parallelogram':'HSN-VM.A.3 HSN-VM.B.4 HSN-VM.B.4.a HSN-VM.B.4.b','resolve-a-heading':'HSN-VM.B.4 HSN-VM.B.4.b'}),
    ('subtract-velocities','choose-a-correction',{'connect-the-tips':'HSN-VM.A.3 HSN-VM.B.4 HSN-VM.B.4.c','cancel-a-current':'HSN-VM.A.3 HSN-VM.B.4 HSN-VM.B.4.c'}),
])

review_chapter('122-matrix-operations', [
    ('organize-kit-orders','align-the-labels',{'read-an-array':'HSN-VM.C.6 HSN-VM.C.8','scale-an-order':'HSN-VM.C.7 HSN-VM.C.8'}),
    ('multiply-kit-matrices','match-rows-and-columns',{'compute-one-entry':'HSN-VM.C.6 HSN-VM.C.8','check-the-shape':'HSN-VM.C.8'}),
    ('compare-matrix-orders','compose-two-rules',{'reverse-the-factors':'HSN-VM.C.9','regroup-the-sums':'HSN-VM.C.9'}),
    ('test-a-matrix-inverse','recover-an-input',{'use-identity-matrices':'HSN-VM.C.10','test-the-determinant':'HSN-VM.C.10'}),
])

review_chapter('123-linear-maps', [
    ('map-a-unit-square','follow-the-columns',{'transform-a-vector':'HSN-VM.C.11','scale-the-area':'HSN-VM.C.11 HSN-VM.C.12'}),
    ('solve-a-matrix-equation','undo-a-system',{'write-the-system':'HSA-REI.C.8 HSA-REI.C.9','inspect-a-collapse':'HSA-REI.C.8 HSA-REI.C.9'}),
    ('solve-three-totals','use-a-matrix-tool',{'enter-three-rows':'HSA-REI.C.8 HSA-REI.C.9','check-the-output':'HSA-REI.C.9'}),
])

review_chapter('124-counting-events', [
    ('multiply-conditional-chances','restrict-the-sample',{'change-the-condition':'HSS-CP.B.8','replace-or-keep':'HSS-CP.B.8'}),
    ('count-teams-and-roles','decide-what-counts-once',{'assign-the-roles':'HSS-CP.B.9','ignore-the-order':'HSS-CP.B.9'}),
])

review_chapter('125-random-variables', [
    ('map-spin-outcomes','count-gold-results',{'group-the-outcomes':'HSS-MD.A.1 HSS-MD.A.3','weight-the-values':'HSS-MD.A.2 HSS-MD.A.3'}),
    ('estimate-a-delay','start-with-a-log',{'use-relative-frequencies':'HSS-MD.A.1 HSS-MD.A.4','test-a-forecast':'HSS-MD.A.2 HSS-MD.A.4'}),
])

review_chapter('126-choosing-under-uncertainty', [
    ('price-a-chance-draw','compare-net-payoffs',{'subtract-the-fee':'HSS-MD.B.5 HSS-MD.B.5.a','compare-a-certain-gain':'HSS-MD.B.5 HSS-MD.B.5.b'}),
    ('give-equal-chances','allocate-a-turn',{'spot-a-bias':'HSS-MD.B.6','justify-a-repeat':'HSS-MD.B.6'}),
    ('choose-a-venue','plan-for-rain',{'find-the-threshold':'HSS-MD.B.5 HSS-MD.B.5.b HSS-MD.B.7','revise-the-choice':'HSS-MD.B.7'}),
])

INTEGRATED_LESSONS = {**GRADE_FIVE_LESSONS, **SECONDARY_LESSONS}
INTEGRATED_PASSAGES = {**GRADE_FIVE_PASSAGES, **SECONDARY_PASSAGES}
LATER_EXAMPLES = tuple(f'examples/grade-{grade}/' for grade in '5678') + ('examples/high-school/',)


# High-school publisher inventory. Pages refer to the printed 2010 edition.
PUBLISHER = 'https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page='
HIGH_PAGES = {code: page for page, codes in {
    60: (
        'HSN-RN.A.1 HSN-RN.A.2 HSN-RN.B.3 HSN-Q.A.1 HSN-Q.A.2 HSN-Q.A.3 '
        'HSN-CN.A.1 HSN-CN.A.2 HSN-CN.A.3 HSN-CN.B.4 HSN-CN.B.5 HSN-CN.B.6 '
        'HSN-CN.C.7 HSN-CN.C.8 HSN-CN.C.9'),
    61: (
        'HSN-VM.A.1 HSN-VM.A.2 HSN-VM.A.3 HSN-VM.B.4 HSN-VM.B.4.a HSN-VM.B.4.b '
        'HSN-VM.B.4.c HSN-VM.B.5 HSN-VM.B.5.a HSN-VM.B.5.b HSN-VM.C.6 HSN-VM.C.7 '
        'HSN-VM.C.8 HSN-VM.C.9 HSN-VM.C.10 HSN-VM.C.11 HSN-VM.C.12'),
    64: (
        'HSA-SSE.A.1 HSA-SSE.A.1.a HSA-SSE.A.1.b HSA-SSE.A.2 HSA-SSE.B.3 HSA-SSE.B.3.a '
        'HSA-SSE.B.3.b HSA-SSE.B.3.c HSA-SSE.B.4 HSA-APR.A.1 HSA-APR.B.2 HSA-APR.B.3 '
        'HSA-APR.C.4 HSA-APR.C.5'),
    65: (
        'HSA-APR.D.6 HSA-APR.D.7 HSA-CED.A.1 HSA-CED.A.2 HSA-CED.A.3 HSA-CED.A.4 '
        'HSA-REI.A.1 HSA-REI.A.2 HSA-REI.B.3 HSA-REI.B.4 HSA-REI.B.4.a HSA-REI.B.4.b '
        'HSA-REI.C.5'),
    66: (
        'HSA-REI.C.6 HSA-REI.C.7 HSA-REI.C.8 HSA-REI.C.9 HSA-REI.D.10 HSA-REI.D.11 '
        'HSA-REI.D.12'),
    69: (
        'HSF-IF.A.1 HSF-IF.A.2 HSF-IF.A.3 HSF-IF.B.4 HSF-IF.B.5 HSF-IF.B.6 '
        'HSF-IF.C.7 HSF-IF.C.7.a HSF-IF.C.7.b HSF-IF.C.7.c HSF-IF.C.7.d HSF-IF.C.7.e '
        'HSF-IF.C.8 HSF-IF.C.8.a HSF-IF.C.8.b'),
    70: (
        'HSF-IF.C.9 HSF-BF.A.1 HSF-BF.A.1.a HSF-BF.A.1.b HSF-BF.A.1.c HSF-BF.A.2 '
        'HSF-BF.B.3 HSF-BF.B.4 HSF-BF.B.4.a HSF-BF.B.4.b HSF-BF.B.4.c HSF-BF.B.4.d '
        'HSF-BF.B.5 HSF-LE.A.1 HSF-LE.A.1.a HSF-LE.A.1.b HSF-LE.A.1.c'),
    71: (
        'HSF-LE.A.2 HSF-LE.A.3 HSF-LE.A.4 HSF-LE.B.5 HSF-TF.A.1 HSF-TF.A.2 '
        'HSF-TF.A.3 HSF-TF.A.4 HSF-TF.B.5 HSF-TF.B.6 HSF-TF.B.7 HSF-TF.C.8 '
        'HSF-TF.C.9'),
    76: (
        'HSG-CO.A.1 HSG-CO.A.2 HSG-CO.A.3 HSG-CO.A.4 HSG-CO.A.5 HSG-CO.B.6 '
        'HSG-CO.B.7 HSG-CO.B.8 HSG-CO.C.9 HSG-CO.C.10 HSG-CO.C.11 HSG-CO.D.12 '
        'HSG-CO.D.13'),
    77: (
        'HSG-SRT.A.1 HSG-SRT.A.1.a HSG-SRT.A.1.b HSG-SRT.A.2 HSG-SRT.A.3 HSG-SRT.B.4 '
        'HSG-SRT.B.5 HSG-SRT.C.6 HSG-SRT.C.7 HSG-SRT.C.8 HSG-SRT.D.9 HSG-SRT.D.10 '
        'HSG-SRT.D.11 HSG-C.A.1 HSG-C.A.2 HSG-C.A.3 HSG-C.A.4'),
    78: (
        'HSG-C.B.5 HSG-GPE.A.1 HSG-GPE.A.2 HSG-GPE.A.3 HSG-GPE.B.4 HSG-GPE.B.5 '
        'HSG-GPE.B.6 HSG-GPE.B.7 HSG-GMD.A.1 HSG-GMD.A.2 HSG-GMD.A.3 HSG-GMD.B.4 '
        'HSG-MG.A.1 HSG-MG.A.2 HSG-MG.A.3'),
    81: (
        'HSS-ID.A.1 HSS-ID.A.2 HSS-ID.A.3 HSS-ID.A.4 HSS-ID.B.5 HSS-ID.B.6 '
        'HSS-ID.B.6.a HSS-ID.B.6.b HSS-ID.B.6.c HSS-ID.C.7 HSS-ID.C.8 HSS-ID.C.9 '
        'HSS-IC.A.1 HSS-IC.A.2 HSS-IC.B.3'),
    82: (
        'HSS-IC.B.4 HSS-IC.B.5 HSS-IC.B.6 HSS-CP.A.1 HSS-CP.A.2 HSS-CP.A.3 '
        'HSS-CP.A.4 HSS-CP.A.5 HSS-CP.B.6 HSS-CP.B.7 HSS-CP.B.8 HSS-CP.B.9 '
        'HSS-MD.A.1 HSS-MD.A.2'),
    83: (
        'HSS-MD.A.3 HSS-MD.A.4 HSS-MD.B.5 HSS-MD.B.5.a HSS-MD.B.5.b HSS-MD.B.6 '
        'HSS-MD.B.7'),
}.items() for code in codes.split()}
ADVANCED = frozenset((
    'HSN-CN.A.3 HSN-CN.B.4 HSN-CN.B.5 HSN-CN.B.6 HSN-CN.C.8 HSN-CN.C.9 '
    'HSN-VM.A.1 HSN-VM.A.2 HSN-VM.A.3 HSN-VM.B.4 HSN-VM.B.4.a HSN-VM.B.4.b '
    'HSN-VM.B.4.c HSN-VM.B.5 HSN-VM.B.5.a HSN-VM.B.5.b HSN-VM.C.6 HSN-VM.C.7 '
    'HSN-VM.C.8 HSN-VM.C.9 HSN-VM.C.10 HSN-VM.C.11 HSN-VM.C.12 HSA-APR.C.5 '
    'HSA-APR.D.7 HSA-REI.C.8 HSA-REI.C.9 HSF-IF.C.7.d HSF-BF.A.1.c HSF-BF.B.4.b '
    'HSF-BF.B.4.c HSF-BF.B.4.d HSF-BF.B.5 HSF-TF.A.3 HSF-TF.A.4 HSF-TF.B.6 '
    'HSF-TF.B.7 HSF-TF.C.9 HSG-SRT.D.9 HSG-SRT.D.10 HSG-SRT.D.11 HSG-C.A.4 '
    'HSG-GPE.A.3 HSG-GMD.A.2 HSS-CP.B.8 HSS-CP.B.9 HSS-MD.A.1 HSS-MD.A.2 '
    'HSS-MD.A.3 HSS-MD.A.4 HSS-MD.B.5 HSS-MD.B.5.a HSS-MD.B.5.b HSS-MD.B.6 '
    'HSS-MD.B.7'
).split())
MODELING = frozenset((
    'HSN-Q.A.1 HSN-Q.A.2 HSN-Q.A.3 HSA-SSE.A.1 HSA-SSE.A.1.a HSA-SSE.A.1.b '
    'HSA-SSE.B.3 HSA-SSE.B.3.a HSA-SSE.B.3.b HSA-SSE.B.3.c HSA-SSE.B.4 HSA-CED.A.1 '
    'HSA-CED.A.2 HSA-CED.A.3 HSA-CED.A.4 HSA-REI.D.11 HSF-IF.B.4 HSF-IF.B.5 '
    'HSF-IF.B.6 HSF-IF.C.7 HSF-IF.C.7.a HSF-IF.C.7.b HSF-IF.C.7.c HSF-IF.C.7.d '
    'HSF-IF.C.7.e HSF-BF.A.1 HSF-BF.A.1.a HSF-BF.A.1.b HSF-BF.A.1.c HSF-BF.A.2 '
    'HSF-LE.A.1 HSF-LE.A.1.a HSF-LE.A.1.b HSF-LE.A.1.c HSF-LE.A.2 HSF-LE.A.3 '
    'HSF-LE.A.4 HSF-LE.B.5 HSF-TF.B.5 HSF-TF.B.7 HSG-SRT.C.8 HSG-GPE.B.7 '
    'HSG-GMD.A.3 HSG-MG.A.1 HSG-MG.A.2 HSG-MG.A.3 HSS-ID.A.1 HSS-ID.A.2 '
    'HSS-ID.A.3 HSS-ID.A.4 HSS-ID.B.5 HSS-ID.B.6 HSS-ID.B.6.a HSS-ID.B.6.b '
    'HSS-ID.B.6.c HSS-ID.C.7 HSS-ID.C.8 HSS-ID.C.9 HSS-IC.A.1 HSS-IC.A.2 '
    'HSS-IC.B.3 HSS-IC.B.4 HSS-IC.B.5 HSS-IC.B.6 HSS-CP.A.1 HSS-CP.A.2 '
    'HSS-CP.A.3 HSS-CP.A.4 HSS-CP.A.5 HSS-CP.B.6 HSS-CP.B.7 HSS-CP.B.8 '
    'HSS-CP.B.9 HSS-MD.A.1 HSS-MD.A.2 HSS-MD.A.3 HSS-MD.A.4 HSS-MD.B.5 '
    'HSS-MD.B.5.a HSS-MD.B.5.b HSS-MD.B.6 HSS-MD.B.7'
).split())
HIGH_CODES = frozenset('''
HSN-RN.A.1 HSN-RN.A.2 HSN-RN.B.3 HSN-Q.A.1 HSN-Q.A.2 HSN-Q.A.3
HSA-SSE.A.1 HSA-SSE.A.1.a HSA-SSE.A.1.b HSA-SSE.A.2
HSA-REI.A.1 HSA-REI.B.3 HSA-CED.A.1 HSA-CED.A.2 HSA-CED.A.3 HSA-CED.A.4
HSA-REI.C.5 HSA-REI.C.6 HSA-REI.D.10 HSA-REI.D.12
HSF-IF.A.1 HSF-IF.A.2 HSF-IF.A.3 HSF-IF.B.4 HSF-IF.B.5 HSF-IF.B.6
HSF-IF.C.7 HSF-IF.C.7.b HSF-BF.A.1 HSF-BF.A.1.a HSF-BF.A.1.b HSF-BF.A.2
HSF-BF.B.3 HSF-BF.B.4 HSF-BF.B.4.a
HSA-APR.A.1 HSA-APR.C.4 HSA-SSE.B.3 HSA-SSE.B.3.a HSA-SSE.B.3.b HSF-IF.C.7.a
HSF-IF.C.8 HSF-IF.C.8.a HSF-IF.C.9 HSN-CN.A.1 HSN-CN.A.2 HSN-CN.C.7
HSA-REI.B.4 HSA-REI.B.4.a HSA-REI.B.4.b
HSA-REI.C.7 HSA-APR.B.2 HSA-APR.B.3 HSA-APR.D.6 HSF-IF.C.7.c HSA-REI.A.2
HSF-LE.A.1 HSF-LE.A.1.a HSF-LE.A.1.b HSF-LE.A.1.c HSF-LE.A.2 HSF-LE.A.3 HSF-LE.A.4 HSF-LE.B.5
HSA-SSE.B.3.c HSF-IF.C.8.b HSA-SSE.B.4 HSA-REI.D.11
HSG-CO.A.1 HSG-CO.A.2 HSG-CO.A.3 HSG-CO.A.4 HSG-CO.A.5 HSG-CO.B.6 HSG-CO.B.7 HSG-CO.B.8
HSG-CO.C.9 HSG-CO.C.10 HSG-CO.C.11 HSG-CO.D.12 HSG-CO.D.13
HSG-SRT.A.1 HSG-SRT.A.1.a HSG-SRT.A.1.b HSG-SRT.A.2 HSG-SRT.A.3 HSG-SRT.B.4 HSG-SRT.B.5 HSG-SRT.C.6 HSG-SRT.C.7 HSG-SRT.C.8
HSG-C.A.1 HSG-C.A.2 HSG-C.A.3 HSG-C.B.5
HSF-TF.A.1 HSF-TF.A.2 HSF-TF.C.8 HSF-TF.B.5 HSF-IF.C.7.e
HSG-GPE.B.4 HSG-GPE.B.5 HSG-GPE.B.6 HSG-GPE.B.7 HSG-GPE.A.1 HSG-GPE.A.2
HSG-GMD.A.1 HSG-GMD.A.3 HSG-GMD.B.4 HSG-MG.A.1 HSG-MG.A.2 HSG-MG.A.3
HSS-ID.A.1 HSS-ID.A.2 HSS-ID.A.3 HSS-ID.A.4 HSS-ID.B.5 HSS-ID.B.6 HSS-ID.B.6.a HSS-ID.B.6.b HSS-ID.B.6.c HSS-ID.C.7 HSS-ID.C.8 HSS-ID.C.9
HSS-CP.A.1 HSS-CP.A.2 HSS-CP.A.3 HSS-CP.A.4 HSS-CP.A.5 HSS-CP.B.6 HSS-CP.B.7 HSS-IC.A.1 HSS-IC.A.2 HSS-IC.B.3 HSS-IC.B.4 HSS-IC.B.5 HSS-IC.B.6
HSN-CN.A.3 HSN-CN.C.8 HSN-CN.C.9 HSA-APR.C.5
HSA-APR.D.7 HSF-IF.C.7.d HSF-BF.A.1.c HSF-BF.B.4.b HSF-BF.B.4.c HSF-BF.B.4.d HSF-BF.B.5
HSF-TF.A.3 HSF-TF.A.4 HSF-TF.C.9 HSF-TF.B.6 HSF-TF.B.7
HSG-SRT.D.9 HSG-SRT.D.10 HSG-SRT.D.11
HSG-C.A.4 HSG-GPE.A.3
HSG-GMD.A.2
HSN-CN.B.4 HSN-CN.B.5 HSN-CN.B.6
HSN-VM.A.1 HSN-VM.A.2 HSN-VM.A.3 HSN-VM.B.4 HSN-VM.B.4.a HSN-VM.B.4.b HSN-VM.B.4.c HSN-VM.B.5 HSN-VM.B.5.a HSN-VM.B.5.b
HSN-VM.C.6 HSN-VM.C.7 HSN-VM.C.8 HSN-VM.C.9 HSN-VM.C.10
HSN-VM.C.11 HSN-VM.C.12 HSA-REI.C.8 HSA-REI.C.9
HSS-CP.B.8 HSS-CP.B.9
HSS-MD.A.1 HSS-MD.A.2 HSS-MD.A.3 HSS-MD.A.4
HSS-MD.B.5 HSS-MD.B.5.a HSS-MD.B.5.b HSS-MD.B.6 HSS-MD.B.7
'''.split())
DOMAIN_NAMES = {'HSN': 'Number and Quantity', 'HSA': 'Algebra', 'HSF': 'Functions',
                'HSG': 'Geometry', 'HSS': 'Statistics and Probability'}


HIGH_PAGE_NUMBERS = {str(n) for n in HIGH_PAGES.values()}


def citation_link(url):
    return '/Math/Content/' in url or (url.startswith(PUBLISHER) and url.removeprefix(PUBLISHER) in HIGH_PAGE_NUMBERS)


def standard_urls():
    codes = {code for path in (ROOT / 'goals').glob('*.md')
             for code in re.findall(r'^\| \[((?:[K1-8]\.|HS[NAFGS]-)[A-Z]+\.[A-Z]\.\d+(?:\.[a-z])?)\]\(',
                                    path.read_text(encoding='utf-8'), re.M)}
    require(len({code for code in codes if code[0] in 'K1234'}) == 151, 'Incomplete K–4 standards')
    require({code for code in codes if code.startswith('5.')} == GRADE_FIVE_CODES,
            'Incomplete Grade 5 numbered standards or lettered parts')
    require({code for code in codes if code[0] in '678'} == MIDDLE_CODES,
            'Missing or unexpected middle school standards')
    require({code for code in codes if code.startswith('HS')} == HIGH_CODES == HIGH_PAGES.keys(),
            'Unexpected high-school inventory')
    require(ADVANCED <= HIGH_CODES and MODELING <= HIGH_CODES and
            (len(HIGH_CODES), len(ADVANCED), len(MODELING), len(ADVANCED & MODELING)) == (192, 55, 82, 14),
            'Unexpected high-school advanced or modeling designations')
    require({code for line in SECONDARY_PASSAGES.values() for code in line.split()} == MIDDLE_CODES | HIGH_CODES,
            'Incomplete secondary passage assignments')
    return {code: PUBLISHER + str(HIGH_PAGES[code]) if code in HIGH_PAGES else
            'https://www.thecorestandards.org/Math/Content/' + code.replace('.', '/') + '/'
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
            if href and citation_link(href):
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
            if href and citation_link(href):
                require(urls.get(self.text[a:b]) == href, f'{self.name}: mislabeled standard')
        return found


def check_public_claims(catalog):
    """Independently check emitted grades against the cited worked reader's own grade."""
    source = json.loads((ROOT / 'search/catalog.json').read_text(encoding='utf-8'))
    require(set(catalog) == {'variants', 'destinations', 'standards', 'phrases', 'projection',
                             'standardSteps', 'standardExamples'}
            and catalog['variants'] == source['variants'],
            'Unexpected public vocabulary')
    require(len(catalog['destinations']) == len(source['destinations']), 'Missing public result')
    historical = [d for d in source['destinations'] if all(int(c['goal'][1:]) <= 61 for c in d['claims'])]
    require(Counter(d['type'] for d in historical) == {'example': 78, 'chapter': 61},
            'Incorrect historical destination types')
    claims = [c for d in historical for c in d['claims']]
    require(Counter(c['relation'] for c in claims) == {'direct': 206, 'related': 24, 'prerequisite': 4}
            and sum(c.get('alias', False) for c in claims if c['relation'] == 'direct') == 18,
            'Incorrect historical claim relationships or vocabulary')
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
                grade = re.match(r'^(Kindergarten|High school|Grade ([1-8])) · ', intro)
                require(grade, f'{worked}: missing worked grade')
                grades[worked] = 'HS' if grade[1] == 'High school' else grade[2] or 'K'
            expected = {k: v for k, v in original.items() if k not in ('worked', 'goal')}
            require(claim == dict(expected, grade=grades[worked]), f'{worked}: incorrect public claim')


def check_standards(catalog, pages, site):
    editorial = load_standards()
    rows = editorial['standards']
    require(set(catalog['standards']) == set(rows) and catalog['phrases'] == editorial['phrases'],
            'Incorrect public standards or phrase associations')
    cards = {d['url']: d['id'] for d in catalog['destinations']}
    for dest in catalog['projection']['destinations']:
        if dest['type'] == 'example':
            cards.setdefault(dest['url'], dest['id'])
    reviewed = {src.replace('.md#', '.html#') for row in rows.values() for src in row['worked']}
    missing = reviewed - cards.keys()
    previews = editorial['workedPreviews']
    require({url.replace('.html#', '.md#') for url in missing} == previews.keys(),
            'Missing or unused standards example preview')
    checks = PassageChecks(site)
    for dest in catalog['standardExamples']:
        url = dest['url']
        path, frag = url.split('#')
        source = url.replace('.html#', '.md#')
        require(url in missing and path.startswith('examples/') and dest == {
            'id': f'worked-{Path(path).stem}--{frag}', 'url': url, 'type': 'example',
            'title': pages[path].heading_labels[frag], 'preview': previews[source]
        }, f'{url}: incorrect code-only example')
        checks.historical_source(source)
        cards[url] = dest['id']
        missing.remove(url)
    require(not missing and len(cards) == len(set(cards.values())), 'Missing or duplicate standards examples')
    contracts = {}
    for path in (ROOT / 'goals').glob('*.md'):
        for goal, body in re.findall(r'^## (G\d+)\. (.*?)(?=^## |\Z)', path.read_text(), re.M | re.S):
            contracts[goal] = set(re.findall(r'^\| \[([\w.-]+)\]\(', body, re.M))
    steps, unnamed = {}, set()
    physical = defaultdict(list)
    original_readers = {}
    new_chapters = {home.split('#')[0] for home, _, _ in INTEGRATED_LESSONS.values()}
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
            if (name not in {'teaching/README.html', 'examples/README.html'}
                    and not name.startswith(LATER_EXAMPLES) and name not in new_chapters):
                original_readers[name] = [sorted(page.ids), sorted(page.headings), targets]
    graph = sha256(json.dumps(original_readers, sort_keys=True).encode()).hexdigest()
    require(graph == '7b88fd097168e4cfc75a4914914ccf39b22ed05ad12811dfdfd304f1cf97c4c0',
            'Historical reader IDs, headings or links changed')
    for code, row in rows.items():
        require(Counter(physical[code]) == Counter(row['citations']), f'{code}: cited headings changed')
        citations = []
        for source in dict.fromkeys(row['citations']):
            url, frag = source.replace('.md#', '.html#').split('#')
            page = pages[url]
            citation = dict(record=page.record, heading=page.heading_labels[frag])
            if code in GRADE_FIVE_CODES:
                match = re.search(r'^Grade ([1-8]) · ', page.text, re.M)
                require(match and (match[1] == '5' or (code == '5.NBT.B.5' and match[1] == '4'
                        and source == 'examples/four-region-multiplication.md#parent-bridge')),
                        f'{code}: incorrect grade for physical citation {source}')
                citation['grade'] = match[1]
            citations.append(citation)
        worked = [s.replace('.md#', '.html#') for s in row['worked']]
        for target in worked:
            path, frag = target.split('#')
            require(frag in pages[path].headings, f'{code}: missing mathematical passage')
        if code in HIGH_CODES:
            require(row['grade'] == 'HS' and row['page'] == HIGH_PAGES[code] and row['url'] == PUBLISHER + str(row['page']),
                    f'{code}: high-school publisher reference')
        expected = {k: row[k] for k in ('grade', 'url', 'boundary')}
        if code in HIGH_CODES:
            expected.update(domain=code[:3], advanced=code in ADVANCED, modeling=code in MODELING)
        expected['citations'] = citations
        require(worked and len(set(worked)) == len(worked), f'{code}: missing or duplicate worked reading')
        expected['worked'] = [cards[url] for url in worked]
        expected['teaching'] = [dict(id=cards[j['source'].replace('.md#', '.html#')], reason=j['reason'])
                                for j in row['teaching']]
        for target in row['lessons']:
            slug, block = target.split('#')
            lesson = checks.lessons[slug]
            selected = next(b for b in lesson['blocks'] if b['id'] == block)
            if 'title' not in selected:
                unnamed.add(target)
            label = selected.get('title') or editorial['stepNames'][target]
            url = f'lessons/{slug}.html#{block}'
            require(label.strip(), f'{target}: empty step label')
            steps[url] = dict(title=lesson['title'], step=label)
        if code[0] in 'K1234':
            expected['lessons'] = []
            for target in row['lessons']:
                slug, block = target.split('#')
                record = checks.lessons[slug]
                part = next(b for b in record['blocks'] if b['id'] == block)
                require(code in contracts[record['goal']] and block not in {'parent', 'standards', 'standard'},
                        f'{code}: incorrect classroom step {target}')
                checks.lesson(slug, block, record['sources'][part['source']], part.get('part'), record['goal'])
                expected['lessons'].append(f'lessons/{slug}.html#{block}')
        else:
            supported = {loc for loc, codes in INTEGRATED_PASSAGES.items() if code in codes.split()}
            require(set(row['lessons']) == supported, f'{code}: wrong lesson joins')
            require(not row['boundary'] and row['worked'] and row['teaching'] and row['lessons'],
                    f'{code}: missing direct worked, teaching or lesson coverage')
            expected['lessons'] = []
            for target in row['lessons']:
                slug, block = target.split('#')
                require(slug in INTEGRATED_LESSONS and block in INTEGRATED_LESSONS[slug][1].split(),
                        f'{code}: exact-code route outside visible instruction: {target}')
                url = f'lessons/{slug}.html#{block}'
                require(any(card['url'] == url and card['type'] == 'lesson'
                            and any(c['grade'] == row['grade'] for c in card['claims'])
                            for card in catalog['projection']['destinations']),
                        f'{code}: missing lesson card {url}')
                expected['lessons'].append(url)
            first = {'5.OA.A.2': 'read-the-whole-sum#read-without-calculating',
                     '5.G.A.2': 'plot-a-garden-map#plot-the-markers'}.get(code)
            require(not first or row['lessons'][0] == first, f'{code}: wrong first lesson')
        require(len(set(expected['lessons'])) == len(expected['lessons']),
                f'{code}: repeated exact-code lesson step')
        require(catalog['standards'][code] == expected, f'{code}: incorrect standards result')
    require(unnamed == editorial['stepNames'].keys() and steps == catalog['standardSteps'],
            'Incorrect, missing or unused standard step labels')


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
        self.standalone = defaultdict(list)
        for lesson in self.lessons.values():
            self.standalone[practice_source(lesson)].append(lesson)
        require({f'lessons/{slug}.html' for slug in self.lessons} == LESSON_HOMES.keys(),
                'Missing standalone worked section')
        require(all(len(self.standalone[practice_source(self.lessons[slug])]) == 1
                    for slug in INTEGRATED_LESSONS), 'Unexpected shared chapter question')
        self.worked = read_json(ROOT / 'goals/worked-evidence.json')
        self.grades = {}
        for path in (ROOT / 'goals').glob('*.md'):
            for goal, body in re.findall(r'^## (G\d{2,})\. [^\n]+(.*?)(?=^## |\Z)', path.read_text(), re.M | re.S):
                grades = set(re.findall(r'^\| \[([K1-8]|HS)(?=\.|[NAFGS]-)', body, re.M))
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
        passage = self.historical(url)
        if source in self.standalone:
            passage = check_standalone(passage, self.standalone[source])
        content = passage_content(passage, url.split('#')[0])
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
    require(set(projected) == vocabulary_fields | {'destinations', 'fallbacks', 'lessonHomes'},
            'Unexpected public projection fields')
    require(projected['lessonHomes'] == LESSON_HOMES, 'Wrong chapter section for a lesson result')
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
    require(len(route_rows) == len(routes['claims']) and set(route_rows) == original_rows,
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
            if grade in {'K', '1', '2', '3', '4'}:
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
                if grade in {'K', '1', '2', '3', '4'}:
                    counts['migrated' if 'target' in part else 'retained'] += 1
                claim = dict(historical, terms=part['terms'])
                if 'target' in part:
                    dest = landing(part, original['goal'])
                    if grade in {'K', '1', '2', '3', '4'}:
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
        if int(goal[1:]) <= 61:
            terms.update(row['terms'])
        require(checks.worked_goal(row['worked']) == goal, f'{key}: wrong worked evidence or goal')
        grade = checks.grades[goal]
        claim = {field: row[field] for field in ('key', 'terms', 'order', 'relation', 'preview', 'reason')}
        claim['grade'] = grade
        if 'target' in row:
            dest = landing(row, goal)
            if grade in {'K', '1', '2', '3', '4'}:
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
    require(sum(int(row['goal'][1:]) <= 61 for row in additions) == 61 and len(terms) == 48
            and len(extra_lessons - migrated_lessons) == 14 and len(additions) == 71
            and used == set(bindings), 'Incorrect reviewed vocabulary inventory')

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



def check_course_preservation(catalog):
    added = {'clock-hours', 'clock-fives', 'clock-minutes', 'halves-disks', 'halves-sheets',
             'fraction-jumps', 'fraction-point', 'fraction-sum'}
    # New results can interleave with the old ones. Remove later claims
    # before comparing the complete original copy, order, roles and addresses.
    def prior_cards(cards):
        result = []
        for card in cards:
            claims = [claim for claim in card['claims'] if claim['grade'] in {'K', '1', '2', '3', '4'}
                      and claim.get('key') not in added]
            if claims:
                result.append(dict(card, claims=claims))
        return result

    projection = catalog['projection']
    # check_standards validates the complete expanded inventory separately.
    # Compare exactly the fields and worked cards present at owner acceptance.
    prior = prior_cards(catalog['destinations'])
    original_ids = {card['id'] for card in prior}
    original_standards = {}
    for code, row in catalog['standards'].items():
        if code[0] in 'K1234':
            old = dict(row)
            old.pop('lessons')
            old['worked'] = [ref for ref in row['worked'] if ref in original_ids]
            original_standards[code] = old
    original = [prior, prior_cards(projection['destinations']), prior_cards(projection['fallbacks']),
                original_standards]
    require(sha256(stable_json(original).encode()).hexdigest() ==
            '0e910be4cc8d4b126dd22595c4d26b1795454bd5c65acae791bdccc88b63f78a', 'Accepted K–4 classroom results, rankings, fallbacks or standards changed')


def practice_source(record):
    practice = next(b for b in record['blocks'] if 'feedback' in b)
    return record['sources'][practice['source']]


def check_standalone(passage, records):
    source = practice_source(records[0])
    name = source.split('#')[0].replace('.md', '.html')
    nodes = [n for n in passage if isinstance(n, PassageNode) or n.strip()]
    require(all(isinstance(n, PassageNode) for n in nodes), f'{source}: unexpected reader text')
    # The three shipment questions share a heading and occur in a different
    # order in the reader. Match each visible task and its own closed solution
    # by the lesson's selected parts, then reconstruct the original passage.
    disclosures = [n for n in nodes if n.tag == 'details']
    require(len(disclosures) == len(records) and all('open' not in n.attrs for n in disclosures),
            f'{source}: missing practice or exposed solution')
    for record in records:
        slug = record['id']
        practice = next(b for b in record['blocks'] if 'feedback' in b)
        feedback = practice['feedback']
        attempt = canonical_content(source, practice['part'])
        if slug in GRADE_FIVE_LESSONS:
            stop = nodes.index(disclosures[0])
            require(attempt and passage_content(nodes[:stop], name)[-len(attempt):] == attempt,
                    f'{source}: missing visible standalone attempt')
        else:
            label = 'Try it' if slug in INTEGRATED_LESSONS else 'Practice'
            markers = [i for i, node in enumerate(nodes)
                       if node.tag == 'p' and node.text() == label + ' · ' + practice['title']]
            require(len(markers) == 1, f'{slug}: missing or repeated practice label')
            cut = markers[0]
            stop = next((i for i in range(cut + 1, len(nodes)) if nodes[i] in disclosures), None)
            require(stop and attempt and passage_content(nodes[cut+1:stop], name) == attempt,
                    f'{slug}: changed standalone attempt')
            del nodes[cut]
            stop -= 1
        disclosure = nodes[stop]
        disclosures.remove(disclosure)
        solution = [n for n in disclosure.children if isinstance(n, PassageNode) or n.strip()]
        require(solution and isinstance(solution[0], PassageNode) and solution[0].tag == 'summary'
                and solution[0].text() == feedback['summary']
                and passage_content(solution[1:], name) == canonical_content(source, feedback['part']),
                f'{slug}: changed standalone solution')
        nodes[stop:stop+1] = solution[1:]
        if slug in INTEGRATED_LESSONS and slug not in GRADE_FIVE_LESSONS:
            opening = record['blocks'][0]
            expected = canonical_content(record['sources']['chapter'], opening['part'])
            require(nodes[0].attrs.get('class') == 'reader-question' and passage_content(nodes[:1], name) == expected,
                    f'{source}: missing or changed standalone question')
            del nodes[0]
    return nodes


def check_integrated_lessons(site, catalog):
    checks = PassageChecks(site)
    lesson_cards = {card['url']: card for card in catalog['projection']['destinations']
                    if card['type'] == 'lesson' and any(c['grade'] == '5' for c in card['claims'])}
    expected = {'lessons/' + target.replace('#', '.html#') for target in GRADE_FIVE_PASSAGES}
    require(lesson_cards.keys() == expected, 'Incorrect Grade 5 classroom result passages')
    require({target.split('#')[0] for target in GRADE_FIVE_PASSAGES} == GRADE_FIVE_LESSONS.keys(),
            'Missing Grade 5 classroom lesson')
    origins = {card['id']: card['url'].replace('.html#', '.md#') for card in catalog['destinations']}
    claims = [[url.removeprefix('lessons/').replace('.html#', '#'), origins[claim['origin']],
               claim['terms'], claim['relation'], claim.get('alias', False)]
              for url, card in lesson_cards.items() for claim in card['claims']
              if claim.get('key') not in {'decimal-product', 'fraction-grid'}]
    # Contracted classroom terms, their roles and canonical worked evidence,
    # independently of where the search builder stores or orders those records.
    require(len(claims) == 54 and sha256(stable_json(sorted(claims)).encode()).hexdigest() ==
            '0ca87fdff686fc68dfee8f3e0b615a1383d05854c23025b641a8b8dff2552d10', 'Grade 5 search terms, roles, historical origins or arrival blocks changed')
    later = {card['url'] for card in catalog['projection']['destinations']
             if card['type'] == 'lesson' and any(c['grade'] in {'6', '7', '8', 'HS'} for c in card['claims'])}
    require(later == {'lessons/' + target.replace('#', '.html#') for target in SECONDARY_PASSAGES},
            'Secondary classroom result passages differ from reviewed lessons')
    for source in checks.standalone:
        checks.historical_source(source)
    for slug, record in checks.lessons.items():
        blocks = record['blocks']
        page_name = 'lessons/' + slug + '.html'
        if slug in INTEGRATED_LESSONS:
            home, worked, feedback_id = INTEGRATED_LESSONS[slug]
            require(record['sources'][record['home']].replace('.md#', '.html#') == home
                    and [b['id'] for b in blocks] == ['opening', *worked.split(), 'practice', 'parent', 'standards'],
                    f'{slug}: changed lesson home or instructional sequence')
        else:
            feedback_id = 'ribbon-explanation' if page_name == BUTTON_LESSON else 'practice-explanation'
        page = checks.page(page_name)
        main = page.root.find('main')[0]
        rendered_blocks = {n.attrs['id']: n for n in main.children if isinstance(n, PassageNode) and 'id' in n.attrs}
        require(list(rendered_blocks) == [block['id'] for block in blocks],
                f'{slug}: wrong rendered lesson sequence')
        for block in blocks:
            ident = block['id']
            source = record['sources'][block['source']]
            rendered = rendered_blocks[ident]
            require(rendered.attrs.get('data-representation') == block.get('representation'),
                    f'{slug}#{ident}: incorrect representation')
            if ident != 'practice' and 'summary' not in block:
                checks.lesson(slug, ident, source, block.get('part'), record['goal'])
                continue
            children = [child for child in rendered.children if isinstance(child, PassageNode)]
            if ident == 'practice':
                feedback = block['feedback']
                require(feedback['id'] == feedback_id and feedback['part'] != block['part'],
                        f'{slug}: shared answer and attempt source')
                require(children[-2].attrs.get('class') == 'work-space' and children[-1].tag == 'details'
                        and children[-1].attrs.get('id') == feedback_id and 'open' not in children[-1].attrs,
                        f'{slug}: missing separate closed feedback')
                intro = next((i for i, child in enumerate(children)
                              if child.tag == 'p' and child.text().startswith('Try the problem on your own,')), None)
                require(intro is not None and passage_content(children[intro+1:-2], page_name)
                        == canonical_content(source, block['part']), f'{slug}: wrong independent attempt')
                details = [child for child in children[-1].children if isinstance(child, PassageNode)]
                require(details[0].tag == 'summary' and details[0].text() == feedback['summary']
                        and passage_content(details[1:], page_name) == canonical_content(source, feedback['part']),
                        f'{slug}: wrong worked feedback')
            else:
                require(rendered.tag == 'details' and 'open' not in rendered.attrs
                        and children[0].tag == 'summary' and children[0].text() == block['summary']
                        and passage_content(children[1:], page_name) == canonical_content(source, block.get('part')),
                        f'{slug}#{ident}: wrong disclosure or source')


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
    require(len(readers) == 367 and len([p for p in images if not p.startswith(LATER_EXAMPLES)]) == 147,
            'Incomplete course readers or K–4 illustrations')
    expected = ASSETS | readers | images | set(LESSON_HOMES) | {'lessons/reading-position.js', 'lessons/representations.js'}
    bindings = read_json(ROOT / 'lessons/representation-sources.json')
    families = {key.split('/')[0] for _, _, _, _, keys in bindings for key in keys.split() if '/' in key}
    for family in families:
        require(re.fullmatch(r'[a-z]+(?:-[a-z]+)*', family), f'Invalid representation family: {family}')
        module = f'lessons/representations/{family}.js'
        require((site / module).is_file() and (site / module).read_bytes() == (ROOT / module).read_bytes(),
                f'Missing or changed representation module: {family}')
        expected.add(module)
    require(len(images) == REVIEWED_SVG_COUNT, 'Incorrect reviewed figure inventory')
    require(files == expected, f'Incorrect bundle membership: {sorted(files ^ expected)}')
    for name in images:
        image = (site / name).read_bytes()
        require(image == (ROOT / name).read_bytes(), f'Changed image: {name}')
        try:
            root = ElementTree.fromstring(image)
        except ElementTree.ParseError as error:
            raise ValueError(f'{name}: invalid SVG markup: {error}') from error
        require(root.tag == '{http://www.w3.org/2000/svg}svg', f'{name}: missing SVG root')
    for name in files:
        data = (site / name).read_text(encoding='utf-8')
        require(not re.search(r'/(?:Users|home)/[^/\s]+/|file://|development/(?:qa|plans|references|scratch)/', data),
                f'{name}: private path')
    pages = {name: Page(site / name) for name in readers | {'index.html'}}
    urls = standard_urls()
    standards = sum((page.check_copy(urls) for page in pages.values()), Counter())
    require(set(standards) == set(urls), 'Incomplete standards links')
    historical_citations = sum((page.check_copy(urls) for name, page in pages.items()
                                if name.startswith('examples/') and not name.startswith(LATER_EXAMPLES)), Counter())
    require(sum(historical_citations.values()) == 174, 'Changed K–4 physical standard links')
    catalog = read_json(site / 'index.json')
    check_public_claims(catalog)
    check_standards(catalog, pages, site)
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
    for slug, (_, blocks, feedback) in INTEGRATED_LESSONS.items():
        lesson_targets[f'lessons/{slug}.html'] = {'opening', 'practice', feedback, 'parent', 'standards', *blocks.split()}
    require(lesson_targets.keys() == LESSON_HOMES.keys(), 'Incomplete lesson expectations')
    for name, targets in lesson_targets.items():
        lesson = Page(site / name)
        lesson.check_copy(urls)
        require(('a', '../' + LESSON_HOMES[name]) in lesson.targets and
                lesson.targets.count(('a', '#practice')) == 1, f'{name}: missing chapter return or practice link')
        if Path(name).stem not in INTEGRATED_LESSONS:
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
        embedded = {ref for tag, ref in page.targets if tag == 'img'}
        full_size = {ref for tag, ref in page.targets if tag == 'a'}
        require(embedded <= full_size, f'{name}: missing full-size figure links: {sorted(embedded - full_size)}')
        routes_in_nav = ['browse.html']
        if name != 'index.html':
            routes_in_nav.insert(0, 'index.html')
        else:
            routes_in_nav.append('browse.html?grade=HS')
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
    old_readers = {n for n in readers if not n.startswith(LATER_EXAMPLES) and
                   n not in {home.split('#')[0] for home, _, _ in INTEGRATED_LESSONS.values()}}
    old_counts = sum((pages[n].tags for n in old_readers - {'examples/README.html', 'teaching/README.html'}), Counter())
    require((old_counts['table'], old_counts['pre'], old_counts['img']) == (86, 35, 268),
            'Lost table, preformatted block or image')
    check_course_preservation(catalog)
    check_integrated_lessons(site, catalog)
    require((internal, external) == REVIEWED_LINKS, f'Course link inventory changed: {internal}, {external}')
    rows = {name: f'{fingerprint(site / name)}  {name}\n' for name in sorted(files)}
    old_lessons = {path for path in LESSON_HOMES if Path(path).stem not in INTEGRATED_LESSONS}
    old_families = {key.split('/')[0] for slug, _, _, _, binding in bindings
                    if f'lessons/{slug}.html' in old_lessons for key in binding.split() if '/' in key}
    immutable = ((old_readers - {'teaching/README.html', 'examples/README.html'}) | old_lessons
                 | {name for name in images if not name.startswith(LATER_EXAMPLES)}
                 | {'lessons/representations/' + family + '.js' for family in old_families}
                 | {'browse.js', 'style.css', 'lessons/representations.js', 'lessons/reading-position.js'})
    original_bytes = ''.join(rows[name] for name in sorted(immutable))
    require(len(immutable) == 320 and sha256(original_bytes.encode()).hexdigest() ==
            '004cde1e656019436724c6724f62b732a97d11d056fbd6dd78378f8f459917b3', 'K–4 reader, lesson, diagram or interaction differs from the reviewed build')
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
