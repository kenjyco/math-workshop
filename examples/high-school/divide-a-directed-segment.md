# A marker on a route

High school · Geometry · Partitioning a segment

## Measure from the named start

<!-- lesson-part: take-a-fraction -->

On the trip from A(−2,1) to B(8,6) the total change is **(10,5)**. The ratio 2 to 3 uses 2 + 3 = 5 equal shares, so go **2/5 of the way**. On a straight segment this fraction scales both coordinate changes together.

* Move (2/5) · 10 = 4 right and (2/5) · 5 = 2 up.
* Add to A to get **P(2,3)**.

![Five equal steps along AB. P is two steps from A and three steps from B.](fifths-path.svg)

[Open the full-size partition](fifths-path.svg).

The distances are AP = √(4² + 2²) = 2√5 and PB = √(6² + 3²) = 3√5. The ratio checks. From B the change is (−10,−5). Two fifths of that change ends at **(4,4)**. Same length traveled, different starting point.

<!-- /lesson-part -->

<!-- lesson-part: generalize-a-partition -->

For AP to PB equal to m to n with m,n positive, put **f = m/(m + n)**. If the starting coordinate is a and the ending coordinate is b, use

**a + f(b − a) = (1 − f)a + fb**.

Apply the rule once for x and once for y. This is a **weighted average**. The starting coordinate gets weight 1 − f and the ending coordinate gets weight f. When m = n each gets half, giving the midpoint.

Reversing the trip puts the marker a fraction 1 − f of the way from the original start. On a segment with distinct endpoints the two markers coincide only if f = 1 − f, or f = 1/2.

<!-- /lesson-part -->

<!-- lesson-part: try-it-divide-a-directed-path -->

From (7,5) to (−5,−1) divide the segment in the ratio 1 to 2. Give the point, check the two distances and repeat the ratio from the other end.

<!-- /lesson-part -->

<!-- lesson-part: explain-divide-a-directed-path -->

**Check your work.** Take one third of (−12,−6), giving (−4,−2). Add to the start for **(3,3)**. The remaining change is (−8,−4), twice the first change. The distances are √(16 + 4) = √20 and √(64 + 16) = √80 = 2√20, in ratio 1 to 2. From the opposite end add (4,2) to (−5,−1), giving **(−1,1)**.

<!-- /lesson-part -->

<!-- lesson-part: parent-divide-a-directed-path -->

**Parent bridge.** Ask which fraction of the whole trip the first number represents. Check by reversing the journey.

<!-- /lesson-part -->

<!-- lesson-part: standards-divide-a-directed-path -->

Standards · [HSG-GPE.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
