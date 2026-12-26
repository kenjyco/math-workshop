# Math Workshop V2

Math Workshop is a source-first mathematics course for kindergarten through Grade 8 and high-school mathematics. Choose a high-school domain or follow a question across Number and Quantity, Algebra, Functions, Geometry, and Statistics and Probability. Lessons marked **Advanced (+)** extend the main path. Modeling runs through the domains. You can read the teaching chapters and worked examples as Markdown on GitHub or in a standalone copy.

- [Read the teaching course](teaching/README.md). Explore 126 chapters that connect mathematical questions with explanations, diagrams and worked checks. For a first question, try “Where should my finger stop?” as you count around a circle.
- [Browse worked examples](examples/README.md). Choose a grade or domain to find one of 239 worked records, with visual representations you can count, measure or compare.
- [Find help with homework](search/README.md). The static site brings together 327 lessons with diagrams, worked examples and short practice you can try on paper or in your head before revealing an explanation. Search by classroom term and grade to open the relevant passage, or choose **Browse math** to explore by grade or topic.

Worked passages include optional **Try** controls. Predict what will change. Step through an explanation, choose a quantity or arrangement, or move an object in the drawing. Use the diagram and equation to check your prediction. Each drag has a tap or keyboard alternative. The original diagrams and independent practice are also available with scripts disabled.

## Run Homework Search locally

You need Python 3.9 or later and Pandoc (tested with version 3.2). From the repository root, run the commands below. The builder creates the sibling directory `../homework-site`. That path must not already exist. Keep the generated files outside the repository.

```sh
python3 search/build.py --out ../homework-site
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../homework-site
```

Open <http://127.0.0.1:8000/>. Search for **place-value blocks** and choose **2** in the **Grade or domain** menu. Under **Lessons**, open **Why does 406 need a zero?** It lands at **Cover a flat with ten rods**, where the diagram shows why ten rods of ten ones make one hundred-flat. Select **Try: Make one hundred-flat** to bring the rods together and follow the striped rod into the top row. Choose **Jump to practice** to try **Build a tray with only flats**, then open **Check both empty places** to check your work.

To explore a later question, search for **slope** in Grade 8. Compare two right triangles on one line. Why can the horizontal and vertical distances both change while their ratio stays fixed? Or choose **Statistics and Probability** and search for **expected value decision**. Change the chance of rain and compare two sites for a festival.

Stop the server with Ctrl+C. To use the same site again, run just the server command. The source file `search/index.html` is a template. The browser search uses the generated page and index together over HTTP. For commands to verify the site and compare fresh builds, see the [Homework Search guide](search/README.md).

## How the mathematics is checked

The examples link to the standards and explain the number ranges for each grade. The worked examples check intermediate steps as well as answers. Short parent bridges alongside the examples connect classroom representations to familiar methods while keeping each grade’s requirements clear.

[Contributor guide](.context/README.md)
