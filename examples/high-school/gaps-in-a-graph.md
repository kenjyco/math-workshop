# Two kinds of breaks

High school · Advanced (+) · Functions · Rational graphs and modeling

## Graph a rational rule

<!-- lesson-part: locate-the-breaks -->

Exclude x = 1 and x = 2 from the original rule R(x) = [(x − 1)(x + 2)]/[(x − 1)(x − 2)]. For all allowed inputs, cancellation and division give

**R(x) = (x + 2)/(x − 2) = 1 + 4/(x − 2)**.

* At x = −2 the numerator vanishes and the denominator does not. The x-intercept is **(−2,0)**. At zero the y-intercept is **(0,−1)**.
* At x = 1 the shorter rule gives −3. The original is undefined there, but nearby values approach −3. Mark a **hole at (1,−3)** with an open circle.
* At x = 2 the remaining fraction has nonzero numerator and denominator approaching zero. From the left 4/(x − 2) becomes negative without bound. From the right it becomes positive without bound. Draw the **vertical asymptote x = 2**. No segment connects the branches.
* As x grows in either direction without bound, 4/(x − 2) approaches zero. The **horizontal asymptote is y = 1**. The left branch approaches from below and the right branch from above.

![The graph tends toward y equals one at both ends. An open point at one comma negative three interrupts the left branch. The two branches diverge near x equals two.](hole-and-pole.svg)

[Open the full-size graph](hole-and-pole.svg).

Mark the asymptotes, intercepts and open circle before sketching. Check values at 1.9 and 2.1. The outputs −39 and 41 lie outside this window. When using graphing technology, enter the original and simplified rules separately. A plot may skip x = 1 entirely and hide the hole, or join samples across x = 2. Test the inputs in the formula.

<!-- /lesson-part -->

<!-- lesson-part: read-a-slant -->

Try **S(x) = x²/(x − 2)**. Divide to get **x + 2 + 4/(x − 2)**. There is a vertical asymptote at 2, with the same one-sided behavior as before. The only zero is x = 0. Near zero the numerator is nonnegative and the denominator negative, so the graph touches the horizontal axis from below.

![A rational graph touches the horizontal axis at zero and has a vertical asymptote at two. Its two far ends follow the dashed line y equals x plus two.](sloping-end.svg)

[Open the full-size sloping comparison](sloping-end.svg).

Graph S and y = x + 2 together, for example with x from −8 to 10 and y from −10 to 16. Use a table to compare their values farther out. At x = −98 the graph is 0.04 below the line. At x = 102 it is 0.04 above. Indeed their difference **4/(x − 2)** approaches zero toward both ends. Thus **y = x + 2** is a slant asymptote. The output tends upward without bound on the right and downward without bound on the left. A slant asymptote describes the difference from a line, not a finite limit of S.

<!-- /lesson-part -->

<!-- lesson-part: try-it-distinguish-a-hole -->

Sketch [(x + 2)(x − 4)]/[(x + 2)(x + 1)]. Name the exclusions, hole, intercepts and asymptotes. Which way does each branch go near the vertical break and at the far ends?

<!-- /lesson-part -->

<!-- lesson-part: explain-distinguish-a-hole -->

**Check your work.** Keep **x ≠ −2, −1**. Cancel x + 2 only on the allowed domain. Since x − 4 = (x + 1) − 5, the shorter rule is **1 − 5/(x + 1)**. At −2 it gives 1 − 5/(−1) = 6, so mark the open point **(−2,6)**. Mark the x-intercept **(4,0)** and y-intercept **(0,−4)**.

The vertical asymptote is **x = −1**. Just to the left, dividing −5 by a tiny negative number gives a large positive value. From that side the graph rises without bound. Just to the right the denominator is positive and the graph falls without bound. Far left the graph approaches y = 1 from above. Far right it approaches 1 from below. Draw no connecting line through the break.

<!-- /lesson-part -->

<!-- lesson-part: parent-distinguish-a-hole -->

**Parent bridge.** Ask the learner to distinguish a missing input with a nearby finite output from a place where nearby values grow without bound.

<!-- /lesson-part -->

<!-- lesson-part: standards-distinguish-a-hole -->

Standards · [HSF-IF.C.7.d](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->

## Restrict a mixing model

<!-- lesson-part: track-the-ratio -->

Assume immediate uniform mixing, additive volumes and no loss. At t minutes the dye mass is 20 + 2t grams and the volume is 5 + t liters. Thus concentration in grams per liter is

**C(t) = (20 + 2t)/(5 + t) = 2 + 10/(5 + t)**.

The unrestricted algebraic graph has a zero at −10, a vertical asymptote at −5 and a horizontal asymptote at 2. Neither negative time belongs in the mixing problem. Stop the pump when 5 + t reaches 15, giving **0 ≤ t ≤ 10**.

![The measured interval of the concentration model falls from four to eight thirds grams per liter. An extension beyond ten minutes is drawn separately above the horizontal asymptote at two.](mixing-limit.svg)

[Open the full-size model](mixing-limit.svg).

Initially C(0) = 4 g/L. The extra 10 g beyond what would give 2 g/L is spread through more and more liquid. The concentration falls even though the total dye mass grows.

<!-- /lesson-part -->

<!-- lesson-part: check-the-capacity -->

To reach **3 g/L**, solve 2 + 10/(5 + t) = 3. This requires 5 + t = 10, so **t = 5 minutes**. There are then 30 g in 10 L, confirming the prediction.

At capacity there are 40 g in 15 L. The lowest concentration attained is **8/3 g/L**, about 2.67 g/L. Even in a much larger vessel, the term 10/(5 + t) stays positive at every finite nonnegative t. The algebraic extension approaches **2 g/L** from above without attaining it. An actual overflow would require a new model that accounts for loss.

<!-- /lesson-part -->

<!-- lesson-part: try-it-mix-two-concentrations -->

A 12 L vessel starts with 4 L containing 24 g. Add solution at 1 L/min with 3 g/L and no loss. Give a concentration function, its physical domain and its long-run asymptote if capacity were unlimited. Can the mixture reach 4 g/L? What about 3.5 g/L?

<!-- /lesson-part -->

<!-- lesson-part: explain-mix-two-concentrations -->

**Check your work.** Use **C(t) = (24 + 3t)/(4 + t) = 3 + 12/(4 + t)** for 0 ≤ t ≤ 8. The unlimited model approaches 3 g/L. Subtract the incoming concentration of 3 g/L to find the required excess.

- For 4 g/L we need 12/(4 + t) = 1. This gives 4 + t = 12, so t is **8 minutes**, exactly at capacity.
- For 3.5 g/L we need 12/(4 + t) = 0.5, so 4 + t = 24. The time of **20 minutes** would require 24 L in a 12 L vessel. Reject it.

<!-- /lesson-part -->

<!-- lesson-part: parent-mix-two-concentrations -->

**Parent bridge.** Ask how an increasing numerator and denominator can produce a decreasing quotient. Check where a real measurement must stop.

<!-- /lesson-part -->

<!-- lesson-part: standards-mix-two-concentrations -->

Standards · [HSF-IF.C.7.d](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->
