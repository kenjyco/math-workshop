# Two graphs that exchange coordinates

High school · Functions · Exponentials and logarithms

## Exchange input and output

<!-- lesson-part: reflect-a-growth-graph -->

Take time zero as a reference instant. Negative times describe earlier readings if the same law held before the reference. The model **y = 2ˣ** gives length at time x in seconds. The reverse question has the rule **y = log₂(x)**, with x now the length and y the time.

Time | −2 | −1 | 0 | 1 | 2
---|---|---|---|---|---
Length | 1/4 | 1/2 | 1 | 2 | 4

Sketch (−2,1/4), (−1,1/2), (0,1), (1,2) and (2,4). Join with a smooth increasing curve. For the logarithm exchange each pair’s coordinates, as in (2,4) becoming (4,2). On equal scales this reflects the graph across **y = x**.

![The solid exponential crosses the vertical axis at one. Its dashed logarithm crosses the horizontal axis at one. The two curves are reflections in the diagonal.](growth-pair.svg)

[Open the full-size pair of graphs](growth-pair.svg).

* **Exponential.** Every real input is allowed. It crosses the vertical axis at (0,1) and never reaches zero. Far to the left the values approach zero from above, giving horizontal asymptote y = 0. Far to the right they grow without bound.
* **Logarithm.** Only positive inputs are allowed. It crosses at (1,0) and has no vertical-axis intercept. As x approaches zero from the right the values fall without bound, giving vertical asymptote x = 0. As x grows without bound the logarithm also grows without bound, slowly.

Both curves would stop at the limits of a real display. A screen that cannot show a tiny length does not make 2ˣ equal to zero.

<!-- /lesson-part -->

<!-- lesson-part: test-base-and-shift -->

Try halving instead. The rule (1/2)ˣ = 2^(−x) gives 4, 2, 1, 1/2, 1/4 at the same five times. Both this exponential and its logarithm **decrease**. The intercepts and asymptote lines stay the same. The exponential rises without bound to the left and approaches zero to the right. The logarithm rises without bound near zero from the right and falls without bound as x grows.

Now add a fixed 3-unit cap to one end of the doubling bar. The total length is **y = 3 + 2ˣ**. Solving for time gives **y = log₂(x − 3)** when x represents total length.

Plot the first rule and ln(x − 3)/ln(2) on a graphing tool with both axes from −4 to 9. Check (0,4) and (2,7) on the exponential, and (4,0) and (7,2) on the logarithm. At x = 3.125 the logarithm gives −3 since 2⁻³ = 0.125.

The exponential approaches 3 from above to the left, grows without bound to the right and has no horizontal-axis intercept. The logarithm has domain **x > 3**, falls without bound near 3 from the right, grows without bound to the right and has no vertical-axis intercept.

<!-- /lesson-part -->

<!-- lesson-part: try-it-compare-exponential-and-log -->

Sketch y = 3ˣ and y = log₃(x) by making and reversing a table for exponents −1, 0, 1 and 2. Give each intercept and asymptote, describe both ends and estimate the time to reach a length of 5 using a calculator.

<!-- /lesson-part -->

<!-- lesson-part: explain-compare-exponential-and-log -->

**Check your work.** The outputs are **1/3, 1, 3 and 9**. Plot (−1,1/3), (0,1), (1,3), (2,9) and reverse the pairs for the log. Both rise. The exponential approaches y = 0 to the left, crosses only at (0,1) and grows without bound to the right. The log falls without bound near x = 0 from the right, crosses only at (1,0) and grows without bound to the right. The time is **ln 5/ln 3 ≈ 1.46 seconds**, between the readings at 1 and 2 seconds.

<!-- /lesson-part -->

<!-- lesson-part: parent-compare-exponential-and-log -->

**Parent bridge.** Ask which number represents time in each graph. Choose a point and find its partner across the diagonal.

<!-- /lesson-part -->

<!-- lesson-part: standards-compare-exponential-and-log -->

Standards · [HSF-IF.C.7.e](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->
