# How a diagonal or midpoint changes a proof

High school · Geometry · Triangles and parallelograms

## Draw a parallel through the peak

<!-- lesson-part: prove-the-angle-sum -->

Let A and B be the ends of the base, and C the peak. Draw through C the unique line parallel to AB. Label a point to the left on this line D and one to the right E, with A on the left of B.

![On the parallel through C, the three adjacent angles below the line have measures a, c and b. The base angles are a and b.](peak-parallel.svg)

[Open the full-size angle proof](peak-parallel.svg).

Line AC is a transversal. By the alternate interior angle theorem, ∠DCA equals ∠CAB. Similarly ∠BCE equals ∠ABC by using CB. Below the parallel at C these two angles and ∠ACB fill a straight angle. Thus **a + c + b = 180°**.

Nothing required the peak to be centered or the sides equal. Even if C projects outside the base, the parallel still puts the three angles together in this order.

<!-- /lesson-part -->

<!-- lesson-part: exchange-equal-legs -->

Now use CA = CB. Compare △CAB with △CBA. The two equal legs exchange roles, and AB = BA. By SSS the triangles match **in that order**. The angle at A must equal the angle at B. This is why an **isosceles triangle** has equal angles opposite the equal sides.

The reverse is true too. If the angles at A and B agree, match the triangles in that same order using those angles and the included base. By ASA, CA = CB.

For the frame, subtract 46° from 180° to leave 134°. Split equally to get **67° at each end**. Check 67° + 46° + 67° = 180°. A 46° peak alone would leave many possible splits.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-triangle-angles -->

A triangle has one 52° angle and one 76° angle. Find the missing angle. Which two sides must be equal, and what proves it?

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-triangle-angles -->

**Check your work.** The third angle is **180° − 52° − 76° = 52°** by the parallel-line argument. The sides opposite the two 52° angles are equal. Match the triangle with those two corners exchanged, using ASA with the side joining them.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-triangle-angles -->

**Parent bridge.** Ask which line was added, which angles were moved by the parallel-line reasoning and which equality needed a separate congruence proof.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-triangle-angles -->

Standards · [HSG-CO.C.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->

## Test both diagonals

<!-- lesson-part: bisect-each-diagonal -->

Let ABCD be a parallelogram in boundary order. Its diagonals meet at M.

![Diagonal AC divides parallelogram ABCD into matching triangles. The second diagonal meets AC at its midpoint M.](frame-cross.svg)

[Open the full-size frame](frame-cross.svg).

1. Across AB ∥ CD, ∠BAC equals ∠DCA. Across BC ∥ DA, ∠BCA equals ∠DAC. Using AC as the included side, **△ABC ≅ △CDA** by ASA.
2. Thus AB = CD, BC = DA and ∠B = ∠D. Adding the two angle pieces at A and the matching pieces at C gives **∠A = ∠C** as well.
3. Compare △ABM and △CDM. The angles at A and C agree by the transversal AC, and those at B and D agree by the transversal BD. Since AB = CD, ASA gives **AM = CM and BM = DM**. The diagonals bisect each other.

**Converse.** Suppose the diagonals of a convex quadrilateral bisect each other. Use AM = CM, BM = DM and the vertical angles at M to match those same triangles by SAS. Equal alternate interior angles give AB ∥ CD. Matching △BCM to △DAM in the same way gives BC ∥ DA. Hence the quadrilateral is a parallelogram.

<!-- /lesson-part -->

<!-- lesson-part: characterize-a-rectangle -->

In a **rectangle**, perpendicular neighboring sides give four right angles, so opposite sides are parallel by equal corresponding angles. Compare △ABC and △BAD. They share AB, BC = AD, and their included angles are right angles. By SAS the diagonals **AC and BD are equal**.

Conversely, in a parallelogram with AC = BD these same triangles match by **SSS**. This makes the neighboring angles at B and A equal. They add to 180° because AD ∥ BC makes the interior angles on one side of transversal AB supplementary. Each must be 90°. The opposite angles match too, so we have a rectangle.

Thus a parallelogram with equal diagonals passes the test. Equal diagonals alone are insufficient. In an isosceles trapezoid with unequal bases a mirror swaps the diagonals, making them equal, yet the bases cannot be opposite sides of a rectangle.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-parallelogram-facts -->

The diagonals of a convex quadrilateral cross at M. From M to A and C the distances are 7 cm each. To B and D they are 5 cm each. Classify the frame as far as these tests allow. What changes if both 5 cm readings become 7 cm?

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-parallelogram-facts -->

**Check your work.** The diagonals bisect each other, so it is a **parallelogram**. The diagonals measure 14 and 10 cm, so it cannot be a rectangle. If both become 14 cm while bisection holds, it must be a **rectangle**. These tests alone do not require all four sides to be equal. For example, a rectangle 8.4 cm by 11.2 cm has unequal adjacent sides, yet each diagonal measures 14 cm because 8.4² + 11.2² = 70.56 + 125.44 = 196.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-parallelogram-facts -->

**Parent bridge.** Ask why checking only the two total lengths could miss a trapezoid. Have the learner mark the halves separately.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-parallelogram-facts -->

Standards · [HSG-CO.C.11](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->

## Use the side midpoints

<!-- lesson-part: double-the-midsegment -->

Let D be the midpoint of AC and E the midpoint of BC. Segment DE is a **midsegment**. Extend DE past E to F with EF = DE.

![D and E are midpoints on triangle ABC. The extended connector DF and side CB bisect each other at E. The new edge BF is parallel to DC.](extend-midsegment.svg)

[Open the full-size extension](extend-midsegment.svg).

The diagonals DF and CB of DCFB bisect each other at E. Thus DCFB is a parallelogram. So BF is parallel and equal to DC. Since D is the midpoint of AC, **AD is parallel and equal to BF** as well.

This makes ABFD a parallelogram. To justify that step, draw DB. The alternate angles ADB and FBD agree, AD = BF and DB is shared. SAS gives △ADB ≅ △FBD. The equal angles ABD and FDB force AB ∥ DF.

Now DF = AB, and DE is half of DF. Thus **DE ∥ AB and DE = AB/2**. In the given frame the midpoints are (1.5,4.5) and (7.5,4.5), so DE measures 6, half of 12.

<!-- /lesson-part -->

<!-- lesson-part: locate-the-centroid -->

A **median** joins a vertex to the midpoint of the opposite side. Start at A(0,0) and go two thirds of the way to E(7.5,4.5). This gives **G(5,3)**. From B(12,0) toward D(1.5,4.5), add two thirds of the change (−10.5,4.5). Again we get (5,3). From C(3,9) toward H(6,0), add (2,−6) for the same result.

![All three dashed medians pass through G at five comma three. Each has twice as much length before G as after G when starting at a vertex.](three-medians.svg)

[Open the full-size median diagram](three-medians.svg).

Why two thirds? At a midpoint the two endpoints contribute equally to each coordinate. To give each of three vertices a third of the weight, give that midpoint two thirds.

Here is the proof for any triangle. Along a straight segment the same fraction of the trip uses that fraction of both coordinate changes, since the slope stays constant. This works on a vertical segment too, where the horizontal change is zero.

Let a, b and c stand for the three x-coordinates. From A move two thirds of the way toward the opposite midpoint. The new x-coordinate is

**a + (2/3)((b + c)/2 − a) = (a + b + c)/3**.

The same calculation averages the y-coordinates. Starting instead at B or C changes only the order of the sum. So all three medians pass through one point, the **centroid**. It is unique because two distinct medians of a nonflat triangle lie on different lines, which can meet at most once.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-triangle-midpoints -->

Use A(−5,0), B(9,0), C(2,12). Find the endpoints and length of the midsegment parallel to AB and locate the centroid. Check the centroid using the median from C.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-triangle-midpoints -->

**Check your work.** The midpoints on AC and BC are **(−1.5,6) and (5.5,6)**. Their equal heights give a horizontal connector. Its length is 5.5 − (−1.5) = **7**, half the base length of 14.

Average the three x-coordinates to get (−5 + 9 + 2)/3 = 2 and the heights to get 12/3 = 4. The centroid is **G(2,4)**. Check along the vertical median from C to (2,0). Travel two thirds of 12 units down, keeping x = 2. The height is 12 − 8 = 4, as required.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-triangle-midpoints -->

**Parent bridge.** Distinguish a midsegment from a median. Ask why taking half of a median would give the starting corner too much weight.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-triangle-midpoints -->

Standards · [HSG-CO.C.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->
