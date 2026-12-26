# A rectangular plot on a tilted grid

High school · Geometry · Slopes and distances

## Compare two directions

<!-- lesson-part: prove-direction-tests -->

For a nonvertical line with slope m, a step 1 unit right changes the height by m. Write this step as **(1,m)**.

**Parallel.** Translating a line preserves this step. Through a point off the line the translated copy gives the unique parallel, so every parallel must have the same slope. Conversely, two lines with the same slope share the direction (1,m). Translate one onto a point of the other and the next unit step lands on that line too. Two shared points force the translated lines to coincide. The original lines are parallel if distinct, or the very same line if they already share a point.

**Perpendicular.** Turn (1,m) a quarter turn counterclockwise. The new step is **(−m,1)**. If m ≠ 0 its slope is **−1/m**. At a crossing the unique perpendicular has this direction. Conversely, a line of slope −1/m follows that turned direction, so it is perpendicular to the original. Thus for two finite slopes the test is **m₁m₂ = −1**.

A horizontal line has slope zero. Its quarter turn is vertical, with undefined slope. Use the geometry in this case. All distinct vertical lines are parallel, and a vertical and a horizontal line always meet at right angles.

<!-- /lesson-part -->

<!-- lesson-part: write-both-lines -->

On y = x/3 + 1 a convenient step is (3,1). Turning gives (−1,3), of slope −3. Use the changes from P(2,5) in the line equation.

* **Parallel** through P gives y − 5 = (x − 2)/3.
* **Perpendicular** through P gives y − 5 = −3(x − 2).

![On equal scales the original path has slope one third. A parallel through P rises one in three. The perpendicular through P rises three in a step of one left.](path-lines.svg)

[Open the full-size plan](path-lines.svg).

Both new equations give y = 5 for x = 2. The original gives 5/3 there, so the parallel is distinct. The two slopes multiply to −1. If the original were the vertical path x = 0 instead, the answers through P would be **x = 2** and **y = 5** respectively.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-slope-tests -->

For y = 4 − (3/2)x, find the parallel and perpendicular through (−1,3). Give one more point on each. What if the original line were y = 3?

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-slope-tests -->

**Check your work.** A step (2,−3) along the line turns into (3,2) after a counterclockwise quarter turn. So the slopes are −3/2 and 2/3. From (−1,3), use the changes x + 1 and y − 3.

- Parallel, **y − 3 = (−3/2)(x + 1)**. The first step reaches (1,0).
- Perpendicular, **y − 3 = (2/3)(x + 1)**. The turned step reaches (2,5).

For y = 3 the given point lies on the original. There is no distinct parallel through it. The perpendicular is **x = −1** and also contains (−1,4).

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-slope-tests -->

**Parent bridge.** Ask when the product test is available and when to switch to a horizontal or vertical description.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-slope-tests -->

Standards · [HSG-GPE.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->

## Test a tilted rectangle

<!-- lesson-part: prove-the-plot -->

The edges AB, BC, CD, DA have coordinate changes (6,2), (−1,3), (−6,−2), (1,−3). Their slopes alternate **1/3 and −3**. Thus opposite sides are parallel and consecutive sides are perpendicular. The plot is a rectangle.

![Tilted rectangle ABCD with diagonals meeting at the same midpoint. The long sides run six across and two up, the short sides one left and three up.](tilted-plot.svg)

[Open the full-size rectangle](tilted-plot.svg).

Check by the diagonals. Average the endpoint coordinates to find each midpoint. Both give **(3.5,3.5)**, so the diagonals bisect each other and the plot is a parallelogram. AC² = 5² + 5² = 50 and BD² = (−7)² + 1² = 50. A parallelogram with equal diagonals is a rectangle.

If C were recorded at (6,5), the midpoint of AC would become (3.5,3). BD would still have midpoint (3.5,3.5). That single failed condition rules out a rectangle. Check the survey before ordering materials.

<!-- /lesson-part -->

<!-- lesson-part: measure-the-plot -->

Use the verified rectangle. By the distance formula, **AB = √40 = 2√10 m**, **BC = √10 m** and **AC = √50 = 5√2 m**.

The outside perimeter is 2(2√10 + √10) = **6√10 m**, about 18.97 m. The diagonal divides the rectangle into two congruent triangles. Each has perimeter **3√10 + 5√2 m**. Adding those two perimeters would count the divider twice.

With the divider installed once we need 6√10 + 5√2 ≈ **26.04 m** of edging. If sold in whole meters and usable in pieces with no waste, buy **27 m**. Rounding to the nearest meter leaves a shortage.

The rectangle’s area is (2√10)(√10) = **20 m²** because AB and BC are perpendicular. Each triangular bed has area (1/2)(2√10)(√10) = **10 m²**. Multiplying the widths of the plot’s enclosing grid box would include land outside the beds.

<!-- /lesson-part -->

<!-- lesson-part: try-it-verify-a-plot -->

In meters, take (0,0), (4,2), (3,4) and (−1,2) in order. Prove or disprove that the plot is rectangular. Find the perimeter and area of the whole plot. Then find those two measures for the triangle made of the first three points.

<!-- /lesson-part -->

<!-- lesson-part: explain-verify-a-plot -->

**Check your work.** The slopes alternate 1/2 and −2. Thus opposite sides are parallel and neighboring sides perpendicular. The sides are √20 = 2√5 and √5 meters. The outside length is **6√5 m**, and the area is **10 m²**. The diagonal from (0,0) to (3,4) measures 5 m, so the triangle perimeter is **3√5 + 5 m** and its area is **5 m²**.

<!-- /lesson-part -->

<!-- lesson-part: parent-verify-a-plot -->

**Parent bridge.** Ask which step establishes a right angle before multiplying lengths. Compare two separate borders with one shared strip.

<!-- /lesson-part -->

<!-- lesson-part: standards-verify-a-plot -->

Standards · [HSG-GPE.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78) · [HSG-GPE.B.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
