# Two conditions on a point

High school · Algebra · A linear and a quadratic equation

## A distance and a line

<!-- lesson-part: plot-both-conditions -->

The horizontal and vertical distances from (0, 0) are |x| and |y|. By the distance formula, the squared distance is x² + y². We need both

**x² + y² = 25** and **y = x + 1**.

Use equal lengths for one unit on both axes. Center a circle at the origin and pass through (5, 0), (0, 5), (−5, 0) and (0, −5). Draw the line through (0, 1) and (−1, 0), rising one unit for every unit to the right.

![A line of slope one and vertical intercept one crosses a circle of radius five at (−4,−3) and (3,4).](circle-system.svg)

[Open the full-size intersection graph](circle-system.svg).

Read near **(−4, −3)** and **(3, 4)**. A curved graph need not describe one function of x. At x = 3 the circle allows both y = 4 and y = −4. The line selects 4. Testing the points confirms they work, but we still need to rule out other crossings.

<!-- /lesson-part -->

<!-- lesson-part: substitute-in-a-circle -->

Every common pair has y = x + 1. Substitute the whole expression, including its parentheses.

1. **x² + (x + 1)² = 25**.
2. Expand and subtract 25 to get 2x² + 2x − 24 = 0.
3. Divide by 2 and factor. **(x + 4)(x − 3) = 0**.
4. Recover y. If x = −4 then y = −3. If x = 3 then y = 4.

The pairs **(−4, −3) and (3, 4)** each have y one more than x. Their squares sum to 16 + 9 or 9 + 16, both 25. These are all the solutions because each step preserved the allowed pairs and there are no other zeros of the product.

A different line need not cross twice. For y = 5 the equation becomes x² = 0. The single point **(0, 5)** is where the line touches the circle. Such a line is called a tangent. For y = 6 we get x² = −11. No real point works, matching the gap on the graph.

<!-- /lesson-part -->

<!-- lesson-part: try-it-cross-a-circle -->

Sketch x² + y² = 13 with x = −2 on equal scales. Use substitution to find all common points and check both conditions. Give another vertical line that touches this circle once and one that misses it.

<!-- /lesson-part -->

<!-- lesson-part: explain-cross-a-circle -->

**Check your work.** Center the circle at the origin with radius √13, between 3 and 4. The vertical line gives 4 + y² = 13, hence **y = ±3**. The pairs **(−2, −3) and (−2, 3)** both have x = −2 and squared distance 4 + 9 = 13. At **x = √13** only y = 0 works. At **x = 4**, y² would be −3 and the line misses.

<!-- /lesson-part -->

<!-- lesson-part: parent-cross-a-circle -->

**Parent bridge.** Ask why the same x can give two different y values on a circle. Check that a listed pair satisfies the line as well as the distance.

<!-- /lesson-part -->

<!-- lesson-part: standards-cross-a-circle -->

Standards · [HSA-REI.C.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66)

<!-- /lesson-part -->
