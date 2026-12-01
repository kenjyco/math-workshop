# Find help with homework

From the root of a portable Math Workshop copy, use Python 3.9 or later and Pandoc (tested with 3.2). Choose a new output directory outside the source tree.

```sh
python3 search/build.py --out ../homework-site
python3 search/verify.py --site ../homework-site --work ../homework-check
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../homework-site
```

Open <http://127.0.0.1:8000/>. Stop the preview with Ctrl+C. The generated directory can be served at its own URL prefix. Its search script fetches the adjacent index over HTTP and matches locally. The reader uses ordinary links. Only building needs Python and Pandoc.

## Catalog and reader

Each result opens a specific heading. Its card gives the grade, a preview and the reason the section matches your search.

Phrases use Unicode normalization, case folding to lowercase, dash/space equivalence, a finite plural list and reviewed variants. Full recognized terms take precedence. For other wording, the words “help”, “with”, “the”, “how”, “to”, “for” and “and” can be skipped. All remaining words must be covered by complete supported terms for one heading and grade. Within each group, direct instruction comes first, followed by supported names, related representations and prerequisites. A combined request takes the weakest relationship required. Where possible, one claim explains the combination. Editorial order and the stable ID break ties.

Query and grade appear in the URL fragment. Browser history also remembers the expanded groups, last link and position. A normal reader navigation link starts a fresh search. Future activities would need real playable local destinations with verified grade and term claims before adding another result type.

## Checks

The builder parses GFM with Pandoc’s dollar and GFM math extensions disabled. It preserves heading identifiers and rewrites course links to HTML. It validates the result destinations, relative link graph, tables, preformatted blocks and original SVGs before installing a fresh output directory.

The verifier checks pinned path-and-byte fingerprints of the original foundation and teaching files. With `--site` it inspects an existing build. With `--work` it builds twice into a new directory and compares every output byte. Supply both to compare a third bundle. Neither step uses repository history.

For a browser check, try “place-value blocks” in Grade 2, then “partial quotients” in Grade 4. Open the rods or group ledger, check the exact heading and use Back. Try “compatible numbers” in Grades 4 and 2. For a longer list, use “addition” across all grades, expand both groups and return from a later result. Tab through the controls and results, check the counts after a grade change, and try a narrow window and 200% browser zoom.

## Suggestions and standards

Type **dis** or **property** to see “distributive property” among the suggestions for All grades. Use the arrow keys to explore up to five choices and Enter to select one. You can also click or tap a choice. Escape and Tab dismiss the list. Typing a complete term yourself still works.

Try **properties of operations** with Grade 2. Follow **Four bundles of tickets** to see how grouping gives the same total, or open **Two trades across the empty tens place** for the subtraction check. Chapter 06 explains both ideas. The Standards section distinguishes a numbered standard, cluster wording and a strategy demonstrated by a worked example. Each reference names the heading where the course actually cites it. An exact code, including its final letter when present, opens the corresponding search results.

Select a standard code in search or a worked example to open its individual external reference.

The portable editorial inventory is in `standards.json`. It records the publisher PDF page, reference URL, physical citations, mathematical passages, and reviewed chapter links for each exact identifier. The builder resolves those links against the course and emits the display data in `index.json`. The verifier checks the individual code links and source locations as well as the historical search catalog.

## Composing a concept lesson

[The lesson manifest](../lessons/manifest.json) owns the stable route, block order, display headings and reading links. Each source name refers to a Markdown file and a heading ID. The home chapter cites the worked sections, whose goal is checked against the worked evidence map. Search the manifest for a source path to find its lesson consumers.

An ordinary block selects the body of its heading up to the next heading. To select a smaller passage, surround complete Markdown blocks with `<!-- lesson-part: name -->` and `<!-- /lesson-part -->` on separate lines with blank lines around them. Use a unique part name in the document. A practice block and its feedback select separate passages. Keep the question, calculations and checks at their canonical sources. Keep the lesson and block IDs when changing display text.

The builder applies the reader's citation rules to the full document and renders selections with their original link bases. The two button views crop the reviewed 320 × 710 illustration at y = 320. Each view supplies its own text equivalent. Native disclosures work with scripting disabled. A lesson-only script remembers open disclosures in the current history entry so Back can restore the reading position when the browser rebuilds the document. For a direct preview after building, open `lessons/sharing-or-packing.html#practice` under the site root.

## Browse math

Open `browse.html` on the generated site. The chapter index supplies the four topics, chapter order, questions and grade-focus labels. Each manifest lesson appears at its home chapter, using its goal’s grade. Other section headings link to their historical readings. The full chapter includes any additional material at a shared heading.

Add an approved composition to the lesson manifest to include it in Browse math. Keep its stable ID and home when enriching the lesson. The grade links include chapters in the selected focus and lessons for that grade, including lessons outside their chapter's focus. All topics and readings are accessible with scripting disabled.
