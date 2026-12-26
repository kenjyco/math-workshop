# Moving a graph by changing a rule

High school · Functions · Transformations and symmetry

## Following a landmark

<!-- lesson-part: transform-a-rule -->

Define f by connecting **(−2, 0), (0, 2), (1, −1), (2, 0)** in order with segments. Its domain is −2 ≤ x ≤ 2. Name the low point P. In f(x + 2), solve x + 2 = 1 to get **x = −1**. P moves to (−1, −1). The height stays −1 because f still receives the input 1.

![The dashed original has its low point at (1,−1). A solid copy two units to the left has its low point at (−1,−1).](graph-shift.svg)

[Open the full-size graph shift](graph-shift.svg).

Trace the ends too. For **f(x + 2)**, the old inputs −2 and 2 must come from x + 2 = −2 and x + 2 = 2. The endpoints move to (−4, 0) and (0, 0). Every input between them works, since −2 ≤ x + 2 ≤ 2 gives the new domain **−4 ≤ x ≤ 0**.

Try **f(2x)** on the original graph. To reach P’s old input, solve 2x = 1. Now P lands at (½, −1). For the endpoints solve 2x = −2 and 2x = 2. The graph runs from (−1, 0) to (1, 0), with domain **−1 ≤ x ≤ 1**. Each horizontal distance from the vertical axis halves. Each corresponding output stays the same.

For **any** point (u, v) on the original graph, f(u) = v. For a change inside f, find the x that feeds u to the original rule. For a change outside f, keep x = u and change the height v. Apply each change separately.

| New rule | Corresponding point | Example |
|---|---|---|
| f(x) + k | (u, v + k) | k = −2 moves down 2 |
| k f(x) | (u, kv) | k = −2 reflects across the horizontal axis and doubles heights in magnitude |
| f(x + k) | (u − k, v) | k = −2 moves right 2 |
| f(kx), k ≠ 0 | (u/k, v) | k = −2 reflects across the vertical axis and halves horizontal distances from it |

A positive multiplier keeps the sign. For k = 1/2, outside multiplication halves heights while inside multiplication doubles horizontal distances. At k = 0, zero times f is zero on the old domain. Here f(0x) = f(0) = 2 for every real x.

Predict where P and both endpoints will land for a negative multiplier. In the graph control, watch the reflection first and the change in size second. For f(−2x), the old left endpoint now comes from x = 1 and the old right endpoint from x = −1. Read the domain from left to right even when the endpoints trade places. If an **outside** multiplier puts the old peak at height −4, solve 2k = −4 to get k = −2. If an **inside** multiplier puts P at x = −1/2, solve k(−1/2) = 1, again k = −2. Check another vertex before deciding the change fits the whole graph.

<!-- /lesson-part -->

<!-- lesson-part: recognize-symmetry -->

First check that the domain contains −x whenever it contains x.

- **Even** means f(−x) = f(x) for every input. Reflecting the graph across the vertical axis gives the same graph. For E(x) = x², (−x)² = x². In particular (2, 4) matches (−2, 4).
- **Odd** means f(−x) = −f(x) for every input. A half-turn around the origin preserves the graph. For O(x) = x³, (−x)³ = −x³. The point (2, 8) matches (−2, −8).

For our broken line f(−1) = 1 and f(1) = −1. These disprove evenness but cannot prove oddness. An odd function defined at zero must have f(0) = −f(0), hence f(0) = 0. Our graph has f(0) = 2, so it is **neither**.

<!-- /lesson-part -->

<!-- lesson-part: try-it-move-graph-landmarks -->

Use the same graph. A vertical shift sends (0, 2) to (0, 5). An inside shift sends P to (4, −1). A separate horizontal scaling sends (2, 0) to (6, 0). Find k in each corresponding rule. Give the new coordinates of (−2, 0) and the domain after each change. Classify x³ + x and x² + 1 by symmetry.

<!-- /lesson-part -->

<!-- lesson-part: explain-move-graph-landmarks -->

**Check your work.** Track the left and right ends separately.

- For f(x) + k, 2 + k = 5 gives **k = 3**. The ends rise to (−2, 3) and (2, 3). The domain stays **[−2, 2]**.
- For f(x + k), 4 + k = 1 gives **k = −3**. Solve x − 3 = −2 and x − 3 = 2. The ends become (1, 0) and (5, 0), giving **[1, 5]**.
- For f(kx), 6k = 2 gives **k = 1/3**. Solve x/3 = −2 and x/3 = 2. The ends become (−6, 0) and (6, 0), giving **[−6, 6]**.

Since (−x)³ + (−x) = −(x³ + x), the first function is odd. Since (−x)² + 1 = x² + 1, the second is even.

<!-- /lesson-part -->

<!-- lesson-part: parent-move-graph-landmarks -->

**Parent bridge.** Ask what number must reach the original rule inside the parentheses. A single matching pair can suggest a symmetry. Look for a proof for every input or a counterexample.

<!-- /lesson-part -->

<!-- lesson-part: standards-move-graph-landmarks -->

Standards · [HSF-BF.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->
