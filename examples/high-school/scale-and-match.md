# Check a center, a factor and a match

High school · Geometry · Dilations and AA

## Scale from a chosen center

<!-- lesson-part: measure-a-dilation -->

A **dilation** of positive factor k about O fixes O. For every other point P put its image P′ on ray OP with **OP′ = k · OP**. About the origin, multiply both coordinates by k. For k = 2 the image of A(−1,2) is (−2,4) and that of B(2,2) is (4,4).

![An enlargement about zero carries the length-three segment on y = 2 to a length-six segment on y = 4. The diagonal through the center contains both right endpoints.](double-lines.svg)

[Open the full-size grid](double-lines.svg).

The horizontal line moves to a parallel at y = 4. The diagonal y = x stays on itself. For instance, B moves to another point on that diagonal. An unchanged **line** need not consist of fixed **points**.

Test a reduction. At k = 1/2, A′ = (−0.5,1) and B′ = (1,1). Measure the new length 1.5 against the original 3. Try 3/2 next and predict the length before checking. The endpoints become (−1.5,3) and (3,3), giving length 4.5. With k = 1 everything stays fixed.

Now move the center to (1,1). To double, start there and double each coordinate change from there. From (1,1) to A the change is (−2,1), so A′ = (−3,3). For B the change is (1,1), so B′ = (3,3). The new length is still 6. The new line is y = 3, and y = x still passes through the center.

<!-- /lesson-part -->

<!-- lesson-part: justify-the-factor -->

For center (h,j), the rule is **(x,y) ↦ (h + k(x − h), j + k(y − j))**. Why multiply the changes? Traveling a fraction of the way along a segment uses that fraction of each coordinate change. If k > 1, look along the longer segment OP′. The original point P is 1/k of the way along it, so the changes to P′ must be k times the changes to P.

Compare two points with first coordinates x and x + u. Subtract the new first coordinates.

**[h + k(x + u − h)] − [h + k(x − h)] = ku.**

The center cancels. In the same way, a vertical change v becomes kv.

The direction stays the same. A nonvertical line keeps its slope because kv/ku = v/u, and the positive factor preserves which way we travel. A vertical segment stays vertical with the same direction of travel. Angles between directions therefore stay the same too.

To compare lengths without assuming any formula for a diagonal, turn the coordinate axes until the original segment is horizontal. The dilation still multiplies changes from the center by k in this grid. Its horizontal length **|u| becomes |ku| = k|u|** and the vertical change stays zero. Turning the axes does not change either length.

Every point of a line maps along a line in the original direction. The inverse dilation with factor 1/k reaches back from every point of the image line. A line through the center maps onto itself. For a line missing the center, follow a ray from the center through one point of the line. When k ≠ 1 the new point is different and cannot also be on the old line, since the ray crosses it only once. So the image is a **distinct parallel**.

<!-- /lesson-part -->

<!-- lesson-part: try-it-test-a-dilation -->

Dilate the segment joining (2,−1) to (2,5) about (−1,2) by 1/3. Find both images, compare the lengths and describe the image of the entire line x = 2. Name a different line that stays in place.

<!-- /lesson-part -->

<!-- lesson-part: explain-test-a-dilation -->

**Check your work.** The changes (3,−3) and (3,3) become (1,−1) and (1,1). Add the center coordinates to get **(0,1) and (0,3)**. The length falls from 6 to 2. The new line **x = 0** is parallel to x = 2. The line y = 2 passes through the center and stays on itself.

<!-- /lesson-part -->

<!-- lesson-part: parent-test-a-dilation -->

**Parent bridge.** Choose a point on a line through the center and follow it. Ask how a point can move even though its line is unchanged.

<!-- /lesson-part -->

<!-- lesson-part: standards-test-a-dilation -->

Standards · [HSG-SRT.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.A.1.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.A.1.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->

## Match and resize

<!-- lesson-part: map-a-copy -->

Two figures are **similar** if one can be mapped exactly onto the other by rigid motions and a dilation. A factor of 1 includes congruent figures.

![On equal scales a triangle with legs four and three corresponds to one with vertical leg eight and horizontal leg six.](reflected-match.svg)

[Open the full-size pair](reflected-match.svg).

Start at A(0,0), B(4,0), C(0,3) and aim for P(1,1), Q(1,9), R(7,1). Reflect across y = x to exchange the coordinates. Double about the origin and translate one unit right and one up. The rule **(x,y) ↦ (2y + 1, 2x + 1)** sends A to P, B to Q and C to R.

Write **△ABC ∼ △PQR**. In corresponding order the sides 4, 5, 3 become 8, 10, 6. The angles match and the lengths all have ratio 2. Moving R to (8,1) instead gives legs 8 and 7. The long-to-short leg ratio 8/7 differs from 4/3, so even swapping the names cannot produce a match.

In general every such sequence preserves angles and gives a single factor for all lengths. Conversely, suppose two triangles have matching angles and proportional corresponding side lengths. Dilate the first by the common factor. Now all three lengths match and **SSS** supplies the remaining rigid motions. This proves the triangle test in both directions. In fact the three side ratios were enough.

<!-- /lesson-part -->

<!-- lesson-part: derive-aa -->

Suppose only ∠A = ∠P and ∠B = ∠Q are known for two triangles. Dilate △ABC about A by **PQ/AB**. Its new base has length (PQ/AB) · AB = PQ and the two known angles are unchanged. Now the enlarged or reduced triangle matches △PQR by **ASA**, using the included side.

So the original triangles are similar by **AA**, the angle–angle criterion. This also forces equal third angles and proportional sides. AA alone does not tell us how large the second triangle is. If we learn that PQ = AB, the scale factor is 1 and the triangles are congruent.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-triangle-similarity -->

Triangles JKL and XYZ have ∠J = ∠X and ∠K = ∠Y. If JK = 6, XY = 9 and JL = 8, predict XZ. Would a reported value of 11 agree? Name a congruence test used in your reasoning.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-triangle-similarity -->

**Check your work.** The two angle pairs give AA. Dilating by **9/6 = 3/2** makes the triangles congruent by ASA. The side JL corresponds to XZ, so XZ = (3/2) × 8 = **12**. An exact 11 contradicts the other data. The remaining angles at L and Z match by the triangle angle sum.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-triangle-similarity -->

**Parent bridge.** Have the learner name the matching vertices before comparing sizes. Ask how a dilation turns an angle-only comparison into a rigid match.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-triangle-similarity -->

Standards · [HSG-SRT.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
