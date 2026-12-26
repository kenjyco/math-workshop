# Find help with homework

From the root of a portable Math Workshop copy, use Python 3.9 or later and Pandoc (tested with 3.2). Choose a new output directory outside the source tree.

```sh
python3 search/build.py --out ../homework-site
python3 search/verify.py --site ../homework-site --work ../homework-check
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../homework-site
```

Open <http://127.0.0.1:8000/>. Stop the preview with Ctrl+C. The generated directory can be served at its own URL prefix. Its search script fetches the adjacent index over HTTP and matches locally. The reader uses ordinary links. Only building needs Python and Pandoc.

## Catalog and reader

Each card gives a grade, a preview and a reason. Look under **Lessons**, **Chapter sections** and **Examples**. A lesson opens at the block that teaches the requested idea. A chapter or worked example can cover a question that spans two lesson blocks.

Try **bar diagram** in Grade 4 to compare three copies of a bead bar with three extra beads. **Bar graph** in Grade 3 opens a graph with categories and a scale. **Times table** in Grade 3 opens the complete table with row and column factors from 0 through 9. For **grid**, select a more specific search from the choices available in your grade.

Phrases use Unicode normalization, case folding to lowercase, dash/space equivalence, a finite plural list and reviewed variants. Full recognized terms take precedence. For other wording, the words “help”, “with”, “the”, “how”, “to”, “for” and “and” can be skipped. All remaining words must be covered by complete supported terms for one supported passage and grade. Each lesson appears once. When its own chapter section gives the same question, grade, relationship, preview and reasoning for the matched claims, the lesson card includes a link to the chapter introduction. Different instructional steps stay separate. A group with a direct match comes before a group whose strongest lesson or historical result is related. Within each group, direct instruction comes first, followed by supported names, related representations and prerequisites. A combined request takes the weakest relationship required. Where possible, one claim explains the combination. Editorial order and the stable ID break ties.

Query and grade or domain appear in the URL fragment. Browser history also remembers the expanded groups, last link and position. A normal reader navigation link starts a fresh search. Future activities would need real playable local destinations with verified grade and term claims before adding another result type.

For a formula, keep the operators and parentheses. Spaces may vary. Try **√2** or **sqrt(2)**, **y = mx + b**, **f(kx)**, **a² + b² = c²** or **sin² t + cos² t = 1**. The index recognizes selected classroom expressions. For a different expression, search for the method, such as **graph transformations**. For **tangent**, choose the right-triangle ratio, circle geometry or the function graph.

## Checks

The builder parses GFM with Pandoc’s dollar and GFM math extensions disabled. It preserves heading identifiers and rewrites course links to HTML. It validates the result destinations, relative link graph, tables, preformatted blocks and original SVGs before installing a fresh output directory.

The historical catalog preserves the original terms, worked sources and chapter headings used for standard-code lookups. The routing records in `routes.json` assign those claims by term to a historical heading or a named lesson block. Additional classroom terms identify their own worked passage. When reviewing a model name, check that the indicated part actually shows the representation and that the reasoning is visible on arrival.

The verifier checks pinned path-and-byte fingerprints of the original foundation and teaching files. With `--site` it inspects an existing build. With `--work` it builds twice into a new directory and compares every output byte. Supply both to compare a third bundle. Neither step uses repository history.

For a focused check of the built search results with Node.js, run `node search/test-results.cjs ../homework-site`. Try **flip and multiply** to go straight to the reciprocal rule or follow the chapter link for the scoop setup. **Partial quotients** in Grade 4 keeps the group ledger and the place-value explanation separate.

For a browser check, try “place-value blocks” in Grade 2, then “partial quotients” in Grade 4. Open the rods or group ledger, check the exact heading and use Back. Try “compatible numbers” in Grades 4 and 2. For a longer list, use “addition” across all grades, expand a group and return from its sixth result. Tab through the controls and results, check the counts after a grade change, and try a narrow window and 200% browser zoom.

## Suggestions and standards

Type **dis** or **property** to see “distributive property” among the suggestions for All grades. Use the arrow keys to explore up to five choices and Enter to select one. You can also click or tap a choice. Escape and Tab dismiss the list. Typing a complete term yourself still works.

Try **properties of operations** with Grade 2. Follow **Four bundles of tickets** to see how grouping gives the same total, or open **Two trades across the empty tens place** for the subtraction check. Chapter 06 explains both ideas. The Standards section distinguishes a numbered standard, cluster wording and a strategy demonstrated by a worked example. Each reference names the heading where the course actually cites it. An exact code, including its final letter when present, opens the corresponding search results.

Try **K.CC.A.1** or **CCSS.Math.Content.K.CC.A.1** to find the path to 100. If several steps in one lesson teach a standard, choose a step by name. For **6.G.A.4**, compare how the box and pyramid fold. Follow a standard code itself to open the publisher’s reference.

The portable editorial inventory is in `standards.json`. It records the publisher PDF page, reference URL, physical citations, mathematical passages, and reviewed chapter links for each exact identifier. The builder resolves those links against the course and emits the display data in `index.json`. The verifier checks the individual code links and source locations as well as the historical search catalog.

The `lessons` links in each standards record select visible instructional blocks. Use `stepNames` for blocks without a printed heading. The built `standardSteps` map supplies the lesson title and step label for each URL. For a worked heading without an existing search card, describe the specific passage in `workedPreviews` under its Markdown path and anchor. The builder pairs this description with the actual heading in `standardExamples`. These lookups have no effect on classroom word rankings. Keep the index and browser script from the same build together.

## Composing a concept lesson

[The lesson manifest](../lessons/manifest.json) owns the stable route, block order, display headings and reading links. Each source name refers to a Markdown file and a heading ID. The home chapter cites the worked sections, whose goal is checked against the worked evidence map. Search the manifest for a source path to find its lesson consumers.

An ordinary block selects the body of its heading up to the next heading. To select a smaller passage, surround complete Markdown blocks with `<!-- lesson-part: name -->` and `<!-- /lesson-part -->` on separate lines with blank lines around them. Use a unique part name in the document. A practice block and its feedback select separate passages. Keep the question, calculations and checks at their canonical sources. Keep the lesson and block IDs when changing display text.

The builder applies the reader's citation rules to the full document and renders selections with their original link bases. The two button views crop the reviewed 320 × 710 illustration at y = 320. Each view supplies its own text equivalent. Native disclosures work with scripting disabled. A lesson-only script remembers open disclosures in the current history entry so Back can restore the reading position when the browser rebuilds the document. For a direct preview after building, open `lessons/sharing-or-packing.html#practice` under the site root.

## Browse math

Open `browse.html` on the generated site. The chapter index supplies the topics, chapter order, questions and grade-focus labels. Each manifest lesson appears at its home chapter, using its goal’s grade. Other section headings link to their historical readings. The full chapter includes any additional material at a shared heading.

Add an approved composition to the lesson manifest to include it in Browse math. Keep its stable ID and home when enriching the lesson. The grade links include chapters in the selected focus and lessons for that grade, including lessons outside their chapter's focus. All topics and readings are accessible with scripting disabled.

Choose **Grade 5** and search for **common denominator** to see how two ribbon cuts can be measured with the same piece. Search for **5.MD.C.5.b** to open a volume lesson and check how a base area and height count the cubes in a prism.

In **Grade 6**, try **double number lines** to compare time and distance, **coordinate reflection** to move a lookout or **box and whisker plot** to read four sections of an ordered list. Search **6.G.A.4** for two nets. The box lid follows its wall before it closes, and the four triangle tips of the pyramid meet at the peak.

In **Grade 7**, search for **triangle construction** and test which lengths allow two arcs to meet. In **Grade 8**, search for **scatterplots** and compare a cluster with an outlier. Follow the idea to **Statistics and Probability** and try **residual plots**. An error above zero means that the observed value exceeds the fitted value.

Choose **High school** to browse all five domains. Each question points to earlier mathematics that can help. Narrow **parabolas** to **Algebra** to find a maximum or to **Geometry** to derive a curve from equal distances. For a precise lookup, try **HSF-IF.C.7.d**. Its **Advanced (+)** label identifies an extension. Read the graph at a hole and on either side of a vertical asymptote. Modeling labels connect a representation to the situation it describes.

## Extending an explanation

Start with a question that a learner can try on paper. Give each worked step a stable name. Bind a classroom term only where the reader can see the method and check a result. Preserve earlier lesson addresses when introducing a more general version. For example, an equal-group diagram can illustrate a particular row length. The distributive property explains why the two counts agree for every row length.

Draw the quantities at the scale named in the explanation. Label the unit, state what a mark counts, and distinguish a graph window from a mathematical restriction. Closed endpoints, disconnected points, gaps in data and empty intervals convey information. A change in viewpoint can shorten an apparent edge. Keep it distinct from a change in the object.

An optional control should reveal a relationship. Before adding one, predict what must move, what must stay fixed and what happens at the boundary. Check the actual points, regions, faces, labels or written steps during the change, in reverse and after Reset. Offer equivalent tap and keyboard controls for draggable objects. Keep the worked reading, full-size illustrations, independent attempt and separately disclosed explanation useful with scripting disabled.
