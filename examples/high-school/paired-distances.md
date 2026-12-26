# Two strings of changing lengths

High school · Advanced (+) · Geometry · Equations of conics

## Keep the sum fixed

<!-- lesson-part: add-focal-distances -->

The fixed points are called **foci**. Put the origin midway between them and the x-axis along their line. Write L = (−c, 0), R = (c, 0) with c > 0. For P = (x, y), let u = PL and v = PR. An **ellipse** has **u + v = 2a**, where a > c. Here c = 3 and a = 5.

![The point at the top of an ellipse is four units above the midpoint. The two sloping string segments each have length five.](sum-string.svg)

[Open the full-size ellipse](sum-string.svg).

The distance equations are u² = (x + c)² + y² and v² = (x − c)² + y². Subtract. The y² terms cancel and the squares in x leave

**(u − v)(u + v) = 4cx**.

Divide by 2a to get u − v = 2cx/a. Add and subtract the sum and difference equations to obtain **u = a + cx/a** and **v = a − cx/a**.

Now (x + c)² + y² = (a + cx/a)². Cancel 2cx on both sides. This leaves

**(1 − c²/a²)x² + y² = a² − c²**.

Divide by the positive number b² = a² − c². The ellipse equation is **x²/a² + y²/b² = 1**.

<!-- /lesson-part -->

<!-- lesson-part: reverse-the-ellipse -->

A point satisfying the equation has |x| ≤ a, so |cx/a| ≤ c < a. Reversing the algebra gives u² = (a + cx/a)² and, by exchanging left and right, v² = (a − cx/a)². Both expressions inside the squares are positive. Their sum really is 2a.

For the pins, **x²/25 + y²/16 = 1**. Set y = 0 to find (±5, 0), then x = 0 to find (0, ±4). The distances from the center to these endpoints are the **semiaxis lengths**, a = 5 and b = 4. At the top, u = v = 5. At the right end the distances are 8 and 2. Every point between those positions along the arc uses all 10 units of string too.

Why require 2a > 2c? By the triangle inequality the string must at least span the pins. Equality gives just the segment joining them. If the pins coincide, a fixed positive sum gives a circle.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-an-ellipse -->

Use foci (−5, 0) and (5, 0) with total length 26. Find the equation and both vertical intercepts. Check one directly. What would a total of 9 give?

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-an-ellipse -->

**Check your work.** Use a = 13 and c = 5, so b² = 169 − 25 = 144. The equation is **x²/169 + y²/144 = 1**. At (0, ±12) both lengths equal √(25 + 144) = 13. A length of 9 cannot span the 10 units between pins.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-an-ellipse -->

**Parent bridge.** Ask which pair of distances changes and which sum stays fixed. Draw a segment first to check whether the string is long enough.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-an-ellipse -->

Standards · [HSG-GPE.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->

## Separate the branches

<!-- lesson-part: subtract-focal-distances -->

The two fixed points, called **foci**, are at (−c, 0) and (c, 0). Let u and v measure distance from P = (x, y) to the left and right foci respectively. A **hyperbola** satisfies **|u − v| = 2a**, with 0 < a < c.

Start with u − v = 2a. The right focus is closer. Subtract the squared distances. The y² terms cancel, leaving

(u − v)(u + v) = u² − v² = (x + c)² − (x − c)² = 4cx.

Divide by the known difference 2a to get **u + v = 2cx/a**. This forces x > 0. Combining sum and difference gives u = cx/a + a and v = cx/a − a.

Use u² = (x + c)² + y². Expanding (cx/a + a)² and canceling 2cx now gives

**(c²/a² − 1)x² − y² = c² − a²**.

Set b² = c² − a², which is positive. Divide through to obtain **x²/a² − y²/b² = 1**. Reflecting across the y-axis exchanges the distances and preserves this equation. The left branch has v − u = 2a.

![The two separate branches have vertices at minus three and three. A point above and to the right of the right vertex is closer to the right focus.](difference-signal.svg)

[Open the full-size hyperbola](difference-signal.svg).

<!-- /lesson-part -->

<!-- lesson-part: check-both-branches -->

From the equation, x²/a² = 1 + y²/b² ≥ 1. On the right, x ≥ a gives cx/a ≥ c > a. Reversing the expansion, u² = (cx/a + a)² and v² = (cx/a − a)². Both proposed lengths are positive and differ by 2a. Reflection verifies x ≤ −a. There are no points in the strip |x| < a.

Here c = 5 and a = 3, so **x²/9 − y²/16 = 1**. At (3, 0) the distances are 8 and 2. At (3.75, 3) they are 9.25 and 3.25. Reflect to (−3.75, 3) and the longer distance switches sides. If the right sensor is known to be closer, retain only the right branch. Each branch continues beyond the drawing.

Traveling to the nearer sensor and then to the farther one shows that the difference cannot exceed the separation 2c. Equality gives two outward rays starting at the foci. A difference of zero gives the perpendicular bisector for distinct foci.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-a-hyperbola -->

Keep the same sensors but use an absolute difference of 8. Find the equation and both vertices. Check (5, 2.25) by distances. Could a difference of 11 work?

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-a-hyperbola -->

**Check your work.** Here a = 4 and b² = 25 − 16 = 9. Thus **x²/16 − y²/9 = 1** with vertices (±4, 0). At (5, 2.25) the right distance is 2.25 and the left is √(100 + 2.25²) = 10.25, a difference of 8. A difference of 11 exceeds the separation of 10.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-a-hyperbola -->

**Parent bridge.** Ask how knowing which sensor is closer changes the set of possible locations. Compare a constant sum with a constant difference.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-a-hyperbola -->

Standards · [HSG-GPE.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
