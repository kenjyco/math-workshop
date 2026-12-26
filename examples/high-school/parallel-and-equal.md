# What the lines guarantee

High school · Geometry · Angles and equal distances

## Follow a transversal

<!-- lesson-part: prove-vertical-angles -->

At the upper rail call the angle above the rail and to the right of the rising path **a**. Going clockwise around that crossing call the next three angles b, c and d.

![Two parallel horizontal rails meet a rising transversal. The upper crossing has a and c opposite each other. The lower crossing has e in the same position as a.](crossing-proof.svg)

[Open the full-size crossing diagram](crossing-proof.svg).

The adjacent pair a and b fills a straight angle, so a + b = 180°. The pair b and c fills another, so b + c = 180°. Subtract b from both equal totals to get **a = c**. Likewise b = d. These opposite pairs are called **vertical angles**. No second rail is needed.

If a = 64°, then c = 64° and b = d = **116°**. The four angles add to 360°, one full turn.

<!-- /lesson-part -->

<!-- lesson-part: translate-a-crossing -->

Name the lower crossing’s angles e, f, g and h in the same order, beginning above and to the right. **Translate** the upper crossing along the path to the lower crossing.

The path stays on its own line. The upper rail goes to a parallel through the lower crossing. In the Euclidean plane there is only one such line, so it must land on the lower rail. Translations preserve angle measures. That proves the **corresponding angles** are equal, in particular a = e. It also gives b = f, c = g and d = h.

Combine a = c with a = e to get **c = e**. These are **alternate interior angles**, between the rails on opposite sides of the path. Likewise b = h. Thus e and g measure 64°, while f and h measure 116°.

We can also run a check in reverse. If corresponding angles are equal, the translated rail and the second rail make the same angle on the same side of the path at the same point. They must coincide by uniqueness of the ray at that angle. Hence the rails are parallel. Equal alternate interior angles give the same conclusion by using vertical angles first. If the second rail turns slightly, only the within-crossing equalities are guaranteed.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-angle-pairs -->

At a new pair of crossings use the same labels. If b = 123°, what should c and e measure for parallel rails? A survey gives e = 56° exactly. What can you conclude if both readings are exact?

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-angle-pairs -->

**Check your work.** Since b + c = 180°, **c = 180° − 123° = 57°**. Parallel rails would give e = c = 57°. An exact 56° contradicts that requirement, so the rails are **not parallel**. A rounded reading would need an uncertainty check.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-angle-pairs -->

**Parent bridge.** Cover the lower crossing. Ask which equalities still follow. Then uncover it and identify where the parallel assumption enters.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-angle-pairs -->

Standards · [HSG-CO.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->

## Prove the reverse direction

<!-- lesson-part: both-bisector-directions -->

Let M be the midpoint of AB. The **perpendicular bisector** is the line through M perpendicular to AB.

![A and B are each four kilometers from M. P is three kilometers above M. The two segments from P to the stations have length five.](relay-site.svg)

[Open the full-size relay diagram](relay-site.svg).

**On the line implies equal distances.** Reflect across the perpendicular bisector. This fixes P and exchanges A with B. Distances are preserved, so PA = PB. For example, if PM = 3 km then PA = PB = √(4² + 3²) = **5 km**.

**Equal distances imply on the line.** Suppose PA = PB. On the road itself only M works, since only the midpoint splits the segment equally and a point outside the segment is closer to the nearer end. Off the road join P to M. Triangles PMA and PMB have three equal pairs of sides by the given equality, AM = BM and the common PM. By **SSS**, the angles at M match. They sum to 180°, so each is 90°. Thus PM is perpendicular to AB.

Together these directions identify the entire **locus**, the set of points satisfying the condition. A single example or one implication would leave part of the question unanswered.

<!-- /lesson-part -->

<!-- lesson-part: use-the-locus -->

If the relay must be exactly 5 km from each station, it lies on the bisector and PM² + 4² = 5². Thus PM = 3 km. There are **two** sites, one on each side of the road. At a required distance of 4 km they collapse to M. A smaller distance is impossible since a square cannot be negative.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-the-bisector -->

Stations are 12 km apart. How many sites lie 10 km from both? Explain why a site 5 km from both is impossible and why the entire perpendicular bisector is still relevant.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-the-bisector -->

**Check your work.** Every equal-distance site must lie on the bisector. Its distance to the midpoint must satisfy PM² = 10² − 6² = 64. Go **8 km** from M in either direction for two sites. For 5 km the square would be −11. The bisector gives all equal-distance sites before the common distance is specified.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-the-bisector -->

**Parent bridge.** Ask the learner to state the two implications separately and explain where the midpoint case enters.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-the-bisector -->

Standards · [HSG-CO.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->
