"""Project the chapter index and resolved lesson homes into a single contents page."""
from collections import defaultdict
from html import escape
from pathlib import PurePosixPath
import re

from verify import ADVANCED, DOMAIN_NAMES, MODELING, SECONDARY_PASSAGES, require


def focus_grades(label):
    if label == 'High school':
        return ['HS']
    if label == 'Kindergarten':
        return ['K']
    match = re.fullmatch(r'Grades? (K|[1-9]\d*)(?:–([1-9]\d*))?', label)
    require(match, f'Invalid chapter grade focus: {label}')
    start = 0 if match[1] == 'K' else int(match[1])
    end = int(match[2]) if match[2] else start
    require(start <= end, f'Reversed chapter grade focus: {label}')
    return [str(n) if n else 'K' for n in range(start, end + 1)]


def chapter_card(item, docs, homes, grade_by_goal, inline_text):
    # Each index item is a chapter link followed by its question and focus.
    inlines = item[0]['c']
    link = inlines[0]
    require(link['t'] == 'Link', 'Chapter index item needs a chapter link')
    src = 'teaching/' + link['c'][-1][0]
    path = PurePosixPath(src)
    chapter_url = escape(path.with_suffix('.html').as_posix())
    number, title = inline_text(link['c'][1]).split(' · ', 1)
    description = inline_text(inlines[1:]).removeprefix(' · ')
    question, focus = description.rsplit(' · ', 1)
    grades = focus_grades(focus)
    available = set(grades)
    lessons, references = [], []
    for block in docs[src]['blocks']:
        if block['t'] != 'Header':
            continue
        level, (heading, _, _), text = block['c']
        section_lessons = homes.pop(src + '#' + heading, [])
        for lesson in section_lessons:
            grade = grade_by_goal[lesson['goal']]
            available.add(grade)
            grade_label = 'Kindergarten' if grade == 'K' else f'Grade {grade}'
            filters, support = grade, ''
            if grade == 'HS':
                codes = {code for b in lesson['blocks']
                         for code in SECONDARY_PASSAGES.get(lesson['id'] + '#' + b['id'], '').split()}
                domains = sorted({c[:3] for c in codes})
                filters = ' '.join([grade, *domains])
                available.update(domains)
                grade_label = 'High school · ' + ' / '.join(DOMAIN_NAMES[k] for k in domains)
                if codes & ADVANCED:
                    grade_label += ' · Advanced (+)'
                if codes & MODELING:
                    grade_label += ' · Modeling'
                support = '<span>Builds on ' + escape(lesson['reading'][0]['label']) + '</span>'
            lessons.append(f'<li data-grades="{filters}"><span>Integrated lesson · {grade_label}</span>'
                           f'<a href="lessons/{lesson["id"]}.html">{escape(lesson["title"])}</a>{support}</li>')
        if level == 2 and not section_lessons:
            references.append(f'<li><a href="{chapter_url}#{escape(heading)}">'
                              f'{escape(inline_text(text))}</a></li>')

    lesson_list = '<ul class="browse-lessons">' + ''.join(lessons) + '</ul>' if lessons else ''
    # The whole chapter also covers other questions sharing an integrated lesson's home.
    return f'''<article data-grades="{' '.join(sorted(available))}">
<p class="chapter-focus">Chapter {escape(number)} · {escape(focus)} focus</p>
<h3 id="{escape(path.stem)}">{escape(title)}</h3>
<p class="chapter-question">{escape(question)}</p>
{lesson_list}
<div class="browse-references" data-grades="{' '.join(sorted(available) if focus == 'High school' else grades)}"><span>Reference reading</span>
<ul>{''.join(references)}<li><a href="{chapter_url}">Full chapter<span class="visually-hidden"> · {escape(title)}</span></a></li></ul></div>
</article>''', available


def render_browse(out, docs, lessons, grades, inline_text, navigation):
    homes = defaultdict(list)
    for lesson in lessons:
        homes[lesson['sources'][lesson['home']]].append(lesson)
    topics, sections, grade_choices = [], [], set()
    for block in docs['teaching/README.md']['blocks']:
        if block['t'] == 'Header' and block['c'][0] == 2:
            _, (group_id, _, _), label = block['c']
            group_id, title = escape(group_id), escape(inline_text(label))
        elif block['t'] == 'BulletList':
            cards, available = [], set()
            for item in block['c']:
                card, focus = chapter_card(item, docs, homes, grades, inline_text)
                cards.append(card)
                available.update(focus)
            grade_choices.update(available)
            attr = f'data-grades="{" ".join(sorted(available))}"'
            topics.append(f'<li {attr}><a href="#{group_id}">{title}</a></li>')
            sections.append(f'<section {attr}><h2 id="{group_id}">{title}</h2>' + ''.join(cards) + '</section>')
    require(not homes, f'Unlisted lesson homes: {list(homes)}')

    choices = ['<li><a href="browse.html" data-grade="">All grades</a></li>']
    order = ['K', *'12345678', 'HS', *DOMAIN_NAMES]
    for grade in sorted(grade_choices, key=order.index):
        label = 'Kindergarten' if grade == 'K' else f'Grade {grade}'
        if grade.startswith('HS'):
            label = DOMAIN_NAMES.get(grade, 'High school')
        choices.append(f'<li><a href="?grade={grade}" data-grade="{grade}">{label}</a></li>')
    (out / 'browse.html').write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Browse math · Math Workshop</title><link rel="stylesheet" href="style.css"><script defer src="browse.js"></script></head>
<body><header class="reader-nav">{navigation('browse.html', '.')}</header>
<main class="browse-page"><h1>Browse math</h1>
<p>Choose a chapter question. Integrated lessons include practice. Reference readings take you straight to a part of the chapter.</p>
<nav class="grade-nav" aria-label="Grade or high-school domain" hidden><h2>Grade or high-school domain</h2><ul>{''.join(choices)}</ul></nav>
<nav class="topic-nav" aria-label="Topics"><h2>Topics</h2><ul>{''.join(topics)}</ul></nav>
{''.join(sections)}</main></body></html>
''', encoding='utf-8')
