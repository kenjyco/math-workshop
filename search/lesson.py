"""Bind the ordered lesson manifest to Pandoc blocks from their original documents."""
from collections import defaultdict
from html import escape
from pathlib import Path, PurePosixPath
import posixpath
import re

from verify import read_json, require


ID = r'[a-z0-9]+(?:-[a-z0-9]+)*'
PART = re.compile(r'<!-- (?:lesson-part: (' + ID + r')|/lesson-part) -->')


# Independently pin the lesson, worked source section, optional part, and exploration keys.
# Whole sections and named parts are both valid worked destinations.
def representation_sources():
    bindings = {}
    rows = read_json(Path(__file__).resolve().parents[1] / 'lessons/representation-sources.json')
    for lesson, block, source, part, keys in rows:
        location = (lesson, block)
        require(location not in bindings, f'{lesson}#{block}: duplicate representation source')
        names = keys.split(' ')
        require(len(names) == len(set(names)) and all(re.fullmatch(f'{ID}(?:/{ID})?', name) for name in names),
                f'{lesson}#{block}: invalid representation keys')
        bindings[location] = (source, part, keys)
    return bindings


REPRESENTATIONS = representation_sources()


def nodes(item):
    if isinstance(item, list):
        for child in item:
            yield from nodes(child)
    elif isinstance(item, dict):
        if 't' in item:
            yield item
        yield from nodes(item.get('c', []))


def marker(block):
    if block['t'] == 'RawBlock' and block['c'][0] == 'html':
        return PART.fullmatch(block['c'][1].strip())
    return None


def passages(src, ast):
    """Index heading bodies and named subsets. Both reference the same canonical blocks."""
    sections, names, clean = {}, set(), []
    section = part = None
    for block in ast['blocks']:
        boundary = marker(block)
        if boundary:
            name = boundary[1]
            if name:
                require(section and not part and name not in names, f'{src}: misplaced or duplicate part {name}')
                names.add(name)
                part = name
                sections[section, part] = []
            else:
                require(part and sections[section, part], f'{src}: unmatched or empty part')
                part = None
            continue
        clean.append(block)
        if block['t'] == 'Header':
            require(not part, f'{src}: part crosses a heading')
            section = block['c'][1][0]
            sections[section, None] = []
        elif section:
            sections[section, None].append(block)
            if part:
                sections[section, part].append(block)
    require(not part, f'{src}: unclosed part {part}')
    ast['blocks'] = clean
    return sections


def lesson_link(ref, sections, lesson_targets=()):
    src, _, heading = ref.partition('#')
    if ref in lesson_targets:
        return posixpath.relpath(src, 'lessons') + '#' + heading
    require((heading, None) in sections.get(src, {}), f'Missing lesson reference {ref}')
    target = PurePosixPath(src).with_suffix('.html').as_posix()
    return posixpath.relpath(target, 'lessons') + '#' + heading


def bind_blocks(slug, blocks, sources, sections):
    ids, local, selected = set(), {}, set()
    for block in blocks:
        for item in [block] + ([block['feedback']] if 'feedback' in block else []):
            ident = item['id']
            require(re.fullmatch(ID, ident) and ident not in ids, f'{slug}: duplicate or invalid block ID {ident}')
            ids.add(ident)
            require(block['source'] in sources, f'{slug}#{ident}: unknown source {block["source"]}')
            ref = sources[block['source']]
            expected = REPRESENTATIONS.get((slug, ident))
            if expected or 'representation' in item:
                require(expected and item is block and 'feedback' not in block and 'summary' not in block
                        and (ref, item.get('part'), item.get('representation')) == expected,
                        f'{slug}#{ident}: invalid worked representation binding')
            src, heading = ref.split('#')
            key = (heading, item.get('part'))
            body = sections[src].get(key)
            require(body, f'{slug}#{ident}: missing or empty binding {ref} {key[1]}')
            # A whole section and one of its parts also overlap.
            bound = {id(node) for node in body}
            require(not selected.intersection(bound), f'{slug}#{ident}: overlapping lesson passages')
            selected.update(bound)
            if key[1] is None and 'summary' not in item:
                local[ref] = ident
    required = {ident for lesson, ident in REPRESENTATIONS if lesson == slug}
    require(required <= ids, f'{slug}: missing worked representation passage')
    return local


def lesson_block(block, sources, sections, render):
    src, heading = sources[block['source']].split('#')
    ident = block['id']
    prose = render(src, sections[src][heading, block.get('part')])
    if 'summary' in block:
        return f'<details id="{ident}"><summary>{escape(block["summary"])}</summary>{prose}</details>'
    level = 'h3' if 'feedback' in block else 'h2'
    title = f'<{level}>{escape(block["title"])}</{level}>' if 'title' in block else ''
    style = 'passage'
    if 'panel' in block:
        panel = block['panel']
        view = panel['view']
        require(view in ('top', 'bottom') and panel['alt'].strip(), f'{ident}: invalid panel')
        # The crop is specific to the two panels of the reviewed 320 × 710 plate.
        image = posixpath.normpath(posixpath.join(posixpath.dirname(src), panel['image']))
        require(image == 'examples/grade-3/share-or-pack-buttons.svg' and
                any(n['t'] == 'Image' and n['c'][-1][0] == panel['image']
                    for n in nodes(sections[src][heading, None])),
                f'{ident}: panel must use the source illustration')
        url = escape(posixpath.relpath(image, 'lessons'), quote=True)
        picture = f'<div class="button-panel {view}"><img src="{url}" width="320" height="710" alt="{escape(panel["alt"], quote=True)}"></div>'
        if panel.get('fullSize'):
            picture += f'<a href="{url}">Open the full-size button drawing</a>'
        prose = '<div>' + picture + '</div><div>' + prose + '</div>'
        style = 'worked-story'
    if 'feedback' in block:
        feedback = block['feedback']
        title = '<h2>Practice · Try it yourself</h2>' + title
        prose = '<p>Try the problem on your own, on paper or in your head. Then open the explanation to check your work.</p>' + prose
        prose += '<div class="work-space"><p>My drawing or calculation</p><p>My answer and check</p></div>'
        prose += (f'<details id="{feedback["id"]}"><summary>{escape(feedback["summary"])}</summary>'
                  + render(src, sections[src][heading, feedback['part']]) + '</details>')
        style = 'practice'
    tag = 'section' if title else 'div'
    marker = f' data-representation="{block["representation"]}"' if 'representation' in block else ''
    return f'<{tag} class="{style}" id="{ident}"{marker}>{title}{prose}</{tag}>'


def render_lessons(out, lessons, sections, evidence, links, render_blocks, navigation):
    entries = defaultdict(list)
    lesson_ids = set()
    lesson_targets = {f'lessons/{lesson["id"]}.html#{block["id"]}' for lesson in lessons
                      for block in lesson["blocks"] if "summary" not in block}
    for lesson in lessons:
        slug = lesson['id']
        require(re.fullmatch(ID, slug) and slug not in lesson_ids, f'Duplicate or invalid lesson ID {slug}')
        lesson_ids.add(slug)
        sources = lesson['sources']
        home = sources[lesson['home']]
        chapter_link = lesson_link(home, sections)
        home_key = tuple(home.split('#'))
        require(home_key[0].startswith('teaching/'), f'{slug}: home must be a chapter passage')
        for ref in sources.values():
            lesson_link(ref, sections)
            key = tuple(ref.split('#'))
            if key[0].startswith('examples/'):
                supported = evidence.get(key) == lesson['goal'] and key in links[home_key]
            else:
                supported = key[0] == home_key[0] and any(evidence.get(k) == lesson['goal'] for k in links[key])
            require(supported, f'{slug}: unsupported evidence {ref}')

        page = 'lessons/' + slug + '.html'
        local = bind_blocks(slug, lesson['blocks'], sources, sections)

        def render(src, blocks):
            return render_blocks(src, blocks, page, local)

        body = [lesson_block(block, sources, sections, render) for block in lesson['blocks']]
        practice = next((b['id'] for b in lesson['blocks'] if 'feedback' in b), None)
        jump = f'<p><a href="#{practice}">Jump to practice</a></p>' if practice else ''

        readings = ''.join(f'<li><a href="{escape(lesson_link(r["target"], sections, lesson_targets))}">{escape(r["label"])}</a></li>'
                           for r in lesson['reading'])
        body.append('<section><h2>Keep reading</h2><ul>' + readings + '</ul></section>')
        title = escape(lesson['title'])
        script = '<script src="representations.js"></script>' if any('representation' in b for b in lesson['blocks']) else ''
        content = '\n'.join(body)
        path = out / page
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Math Workshop</title><link rel="stylesheet" href="../style.css"></head>
<body class="lesson"><header class="reader-nav">{navigation(page, '..')}</header>
<main class="reader"><header><a href="{escape(chapter_link)}">{escape(lesson["chapter"])}</a><h1>{title}</h1>{jump}</header>
{content}</main><script src="reading-position.js"></script>{script}</body></html>
''', encoding='utf-8')
        href = posixpath.relpath(page, posixpath.dirname(home_key[0]))
        entries[home_key].append(f'<p><a href="{href}">Read the lesson · {title}</a></p>')
    return entries
