# Surveying across an inlet

High school · Advanced (+) · Geometry · Sine Law and ambiguity

## Use three area expressions

<!-- lesson-part: derive-the-sine-law -->

Use the usual pairs A with a = BC, B with b = CA, and C with c = AB. Twice the same area can be written three ways.

**2K = bc sin A = ca sin B = ab sin C**.

Divide each expression by abc. All side lengths are positive. This gives **sin A/a = sin B/b = sin C/c**. Every interior angle has positive sine in a nondegenerate triangle. Take reciprocals to obtain the **Law of Sines**,

**a/sin A = b/sin B = c/sin C**.

For a right triangle with C = 90° the ratio c/sin C is just the hypotenuse c. For example, if c = 10 and A = 30°, then a = 10 sin 30° = 5 and b = 10 sin 60° = 5√3. The squared lengths add to 100.

<!-- /lesson-part -->

<!-- lesson-part: use-the-baseline -->

Assume the instrument and target are in a common horizontal plane. The marker is on the stated side of the baseline. The remaining angle is **C = 180° − 45° − 65° = 70°**. The 100 m baseline is c, opposite C.

![Sight lines at forty-five and sixty-five degrees meet over the baseline. A perpendicular from the marker reaches the line between A and B.](inlet-lines.svg)

[Open the full-size survey](inlet-lines.svg).

Use degree mode and keep unrounded values until reporting.

* **BC = a = 100 sin 45°/sin 70° ≈ 75.25 m**.
* **AC = b = 100 sin 65°/sin 70° ≈ 96.45 m**.

Both are shorter than 100 m, as expected since C is the largest angle. The perpendicular distance is **b sin 45° ≈ 68.20 m**. Using a sin 65° gives the same value. The horizontal projections b cos 45° and a cos 65° add to 100 m. If the angles were read only to whole degrees, report distances roughly **75, 96 and 68 m** instead of claiming centimeter accuracy.

<!-- /lesson-part -->

<!-- lesson-part: try-it-survey-an-inlet -->

A baseline PQ is 60 m long with interior angles 30° at P and 60° at Q to a marker R. Find the remaining angle, both sight distances and the perpendicular distance to PQ. Verify using the Law of Cosines.

<!-- /lesson-part -->

<!-- lesson-part: explain-survey-an-inlet -->

**Check your work.** R = **90°**. Since PQ is opposite R, QR = 60 sin 30° = **30 m** and PR = 60 sin 60° = **30√3 m**. The height is PR sin 30° = **15√3 m**. The cosine check gives PQ² = 30² + (30√3)² − 2 · 30 · 30√3 cos 90° = 3,600.

<!-- /lesson-part -->

<!-- lesson-part: parent-survey-an-inlet -->

**Parent bridge.** Ask which angle is opposite the measured side. Compare two ways to compute the same height before rounding.

<!-- /lesson-part -->

<!-- lesson-part: standards-survey-an-inlet -->

Standards · [HSG-SRT.D.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.D.11](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->

## Check the second angle

<!-- lesson-part: test-the-reach -->

Place A at the start of a horizontal ray toward B. Fix C at distance 10 along a second ray 30° above the first. Every possible B is both on the horizontal ray and on the circle centered at C of radius a = 7.

![A circle centered above the ray crosses it twice to the right of A. The foot H between the two points is five units from C.](two-reaches.svg)

[Open the full-size intersections](two-reaches.svg).

Drop the perpendicular from C to H on the horizontal ray. Its length is **10 sin 30° = 5** and **AH = 10 cos 30° = 5√3**. At either intersection the distance from H is √(7² − 5²) = √24. Both **5√3 − √24** and **5√3 + √24** are positive, so there are two triangles.

For this fixed A and b, a below 5 misses. At 5 we have one right triangle. Between 5 and 10 we have two. At 10 one intersection is A itself and must be discarded. For a greater than 10 only one intersection is forward on the ray. In each case require three distinct vertices.

<!-- /lesson-part -->

<!-- lesson-part: keep-both-angles -->

The Law of Sines gives **sin B = b sin A/a = 5/7**. In degrees the principal inverse sine is about 45.585°. The supplement, about 134.415°, also has sine 5/7. Adding either to 30° gives less than 180°, so both work.

* B ≈ 45.585° gives C ≈ 104.415°. Then c = 7 sin C/sin 30° ≈ **13.56**.
* B ≈ 134.415° gives C ≈ 15.585°. Then c ≈ **3.76**.

These match the two positions measured along the ray. The large angle C lies opposite the longer possible side c. A known angle **between** two known sides would instead allow the Law of Cosines to give a single third length.

<!-- /lesson-part -->

<!-- lesson-part: try-it-count-possible-triangles -->

Keep A = 30° but let b = 8 and a = 5. Find all possibilities for B, C and c. Check the two lengths using the altitude. What if a is reduced to 3?

<!-- /lesson-part -->

<!-- lesson-part: explain-count-possible-triangles -->

**Check your work.** The height is 4, with AH = 4√3. Now sin B = 4/5. For B ≈ **53.13°** we have C ≈ **96.87°** and c ≈ **9.93**. For B ≈ **126.87°** we have C ≈ **23.13°** and c ≈ **3.93**. Both agree with **4√3 ± 3** since √(5² − 4²) = 3. A radius of 3 cannot reach a ray 4 units away.

<!-- /lesson-part -->

<!-- lesson-part: parent-count-possible-triangles -->

**Parent bridge.** Ask whether each intersection lies in front of A and whether it forms a genuine triangle. Compare with the calculator’s first answer.

<!-- /lesson-part -->

<!-- lesson-part: standards-count-possible-triangles -->

Standards · [HSG-SRT.D.11](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.D.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
