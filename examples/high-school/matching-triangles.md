# How to line up a pair of triangles

High school · Geometry · Congruence by rigid motions

## Match corresponding vertices

<!-- lesson-part: test-corresponding-parts -->

Two figures are **congruent** if some sequence of rigid motions takes one exactly onto the other. A reflection counts, even though it reverses the order around the triangle.

Start at A(0,0), B(6,0) and C(2,3). Reflect in the line AB. Both endpoints stay fixed. The vertical from C meets AB at (2,0), so C lands three units below that point at **D(2,−3)**.

![Triangles ABC and ABD share the six-unit base. The alternative point E is one unit to the right of D.](brace-fold.svg)

[Open the full-size brace diagram](brace-fold.svg).

Write **△ABC ≅ △ABD**. The order shows A matches A, B matches B and C matches D. Thus ∠ACB matches ∠ADB and BC matches BD.

Could a different move fit E(3,−3)? The squared lengths in ABC are **36, 13 and 25**. In ABE they are **36, 18 and 18**. Rigid motions keep all lengths, so even reordering the vertices cannot help.

<!-- /lesson-part -->

<!-- lesson-part: prove-both-directions -->

Take two nondegenerate triangles ABC and PQR with the proposed matches A to P, B to Q and C to R.

**From a rigid match to equal measures.** Each motion preserves every length and angle. Applying the motions in order therefore gives AB = PQ, BC = QR and CA = RP, with equal angles at each matched pair A and P, B and Q, C and R.

**From equal measures to a rigid match.** Suppose those six equalities hold.

1. Translate A to P. Rotate around P until the image of ray AB points along PQ. Since AB = PQ, B lands at Q.
2. If the image of C and the point R are on opposite sides of line PQ, reflect across that line. This leaves P and Q fixed.
3. On the chosen side there is exactly one ray from P making the specified angle with PQ. The equal angles at A and P put the image of C on ray PR. Since AC = PR, that image must be R.

This proves the reverse direction and explains the words **if and only if**. We did not need every equality in step 3. That is a clue to a shorter test.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-a-rigid-match -->

Let J(0,0), K(4,0) and L(1,2) form a triangle. Match it to P(6,1), Q(6,5), R(4,2). Describe the motions, identify the angle corresponding to ∠JKL and show why moving R to (3,2) ruins the match.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-a-rigid-match -->

**Check your work.** Turn 90° counterclockwise about the origin, then translate 6 right and 1 up. The images are P, Q and R in order, so **∠JKL matches ∠PQR**. The squared lengths begin as 16, 5 and 13. With R at (3,2) they become 16, 10 and 18. No rigid motion can give that change.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-a-rigid-match -->

**Parent bridge.** Ask why reversing the order in a drawing need not break the match. Have the learner trace the named vertices in order.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-a-rigid-match -->

Standards · [HSG-CO.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76) · [HSG-CO.B.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->

## Pin down the third vertex

<!-- lesson-part: intersect-constraints -->

Assume the data come from actual triangles with positive area. Align one corresponding side by a translation and rotation. If necessary reflect so both third vertices are above the line through the base. These moves preserve all measurements.

![Three ways to locate C above AB. Two rays meet, a ray meets a circle about A, or arcs from both ends meet.](triangle-tests.svg)

[Open all three diagrams](triangle-tests.svg).

For the brace with A(0,0), B(6,0), C(2,3), the side lengths are 6, √13 and 5. The rays to C climb 3 for runs of 2 from A and 4 back from B. Now see why the tests work for **any** triangles.

* **ASA, angle–side–angle.** Fix the side between the two specified angles. In the chosen half-plane each angle fixes a ray from its endpoint. These two nonparallel rays meet at just one point because we know a triangle exists.
* **SAS, side–angle–side.** Align one given side. The angle **between** the given sides fixes the ray from their common endpoint. Exactly one point on it lies the other given length away, where it meets the circle centered at that endpoint.
* **SSS, side–side–side.** With the base fixed the other lengths put the third point on two circles centered at the endpoints. Only one intersection can be above the line. The calculation below proves that uniqueness.

In each case the two third vertices coincide after the moves. That proves congruence from the rigid-motion definition.

<!-- /lesson-part -->

<!-- lesson-part: prove-circle-uniqueness -->

Put the base endpoints at (0,0) and (d,0), with d > 0. For distances p and q to the endpoints, a candidate (x,y) satisfies

**x² + y² = p²** and **(x − d)² + y² = q²**.

Subtract the second equation from the first. The y² terms cancel. Keep the minus sign in front of the whole square.

**p² − q² = x² − (x − d)² = x² − (x² − 2dx + d²) = 2dx − d².**

Add d² and divide by 2d, which is positive. Thus **x = (p² − q² + d²)/(2d)**. Then y² = p² − x² has only one positive square root because the triangle exists and is not flat. The negative choice is the reflection we already allowed.

For the brace, x = (13 − 25 + 36)/12 = 2 and y² = 13 − 4 = 9, so **y = 3** above the base.

Three measurements alone need not suffice. Three angles (**AAA**) allow the whole triangle to double in size, preserving the angles while changing every length.

<!-- /lesson-part -->

<!-- lesson-part: try-it-justify-triangle-tests -->

Two panels have base length 8 and distances 5 and 5 to the third corner from its endpoints. Name a test and locate both possible corners when the base runs from (0,0) to (8,0). Explain how one could replace the two side readings with angle readings.

<!-- /lesson-part -->

<!-- lesson-part: explain-justify-triangle-tests -->

**Check your work.** Use **SSS**. Subtraction gives x = (25 − 25 + 64)/16 = 4, so y² = 25 − 16 = 9. The points **(4,3) and (4,−3)** are reflections. Instead give both base angles with the included base length. This is **ASA**. On either chosen side the two rays meet at a unique point.

<!-- /lesson-part -->

<!-- lesson-part: parent-justify-triangle-tests -->

**Parent bridge.** For each test ask which measurement fixes a ray or a circle. Then ask what excludes the other side of the base.

<!-- /lesson-part -->

<!-- lesson-part: standards-justify-triangle-tests -->

Standards · [HSG-CO.B.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->
