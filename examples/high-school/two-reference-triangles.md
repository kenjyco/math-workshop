# From two triangles to a whole turn

High school · Advanced (+) · Functions · Unit circle symmetry

## Derive the special ratios

<!-- lesson-part: build-the-triangles -->

A half turn is π radians or 180°, so 30°, 45° and 60° correspond to π/6, π/4 and π/3.

Cut a unit square along a diagonal. Its right triangles have equal legs 1 and hypotenuse √2. Each acute angle is π/4. Divide both legs by √2 to find **cos(π/4) = sin(π/4) = √2/2**. The slope is **tan(π/4) = 1**.

![The diagonal of a unit square makes a right triangle with equal legs. The altitude of an equilateral triangle of side two makes a right triangle with legs one and square root of three.](reference-cuts.svg)

[Open both full-size triangles](reference-cuts.svg).

In an equilateral triangle of side 2, draw the segment from the peak to the base midpoint. The halves are congruent by three matching sides. The equal angles at the midpoint make right angles. Each upper half-angle is 30° and each base angle 60°. The height is **√(2² − 1²) = √3**.

From the 30° angle the opposite leg is 1 and the adjacent leg √3. From the 60° angle they switch. Divide by 2 to obtain the unit coordinates. Divide opposite by adjacent for tangent.

<!-- /lesson-part -->

<!-- lesson-part: read-three-ratios -->

The point at angle x is **(cos x, sin x)**, in that order. Tangent is its slope where defined.

| x | cos x | sin x | tan x |
|---|---|---|---|
| π/6 | √3/2 | 1/2 | √3/3 |
| π/4 | √2/2 | √2/2 | 1 |
| π/3 | 1/2 | √3/2 | √3 |

At π/6 the ratio (1/2)/(√3/2) is 1/√3. Multiplying above and below by √3 gives √3/3. At π/3 the point has squared distance 1/4 + 3/4 = 1. From π/6 to π/3 the height increases while the horizontal coordinate decreases. The slope must increase, as the table shows.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-special-angles -->

A ray at π/3 meets a circle of radius 8 centered at zero. Find the coordinates and slope. Then switch the coordinates. Which angle in the first quadrant and which slope result?

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-special-angles -->

**Check your work.** Scale the unit point by 8 for **(4,4√3)** of slope **√3**. Switching gives (4√3,4), which has angle **π/6** and slope **√3/3**. In either order the squared length is 16 + 48 = 64.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-special-angles -->

**Parent bridge.** Ask which side changes its role when the other acute angle becomes the reference. Check horizontal before vertical.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-special-angles -->

Standards · [HSF-TF.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->

## Follow the coordinates

<!-- lesson-part: map-the-signs -->

Let **c = cos x** and **s = sin x**. Reflecting across the vertical axis changes a direction measured from the positive horizontal axis to one measured backward from π. This gives π − x up to full turns. Adding π makes a half turn. Reflecting across the horizontal axis gives −x, the same location as 2π − x.

![An acute reference ray and its two reflections and half turn. Their endpoints have the same coordinate magnitudes, with different signs.](angle-reflections.svg)

[Open the full-size reflections](angle-reflections.svg).

| Angle | Cosine | Sine | Tangent |
|---|---|---|---|
| x | c | s | s/c |
| π − x | −c | s | −s/c |
| π + x | −c | −s | s/c |
| 2π − x | c | −s | −s/c |

These coordinate rules work for every real x. The tangent column requires **c ≠ 0**. When c = 0 all four radii are vertical and the tangents are undefined.

For example, take x = π/6. At 5π/6 the point is (−√3/2, 1/2) and tangent is −√3/3. At 7π/6 the point is (−√3/2, −1/2) and tangent is √3/3.

<!-- /lesson-part -->

<!-- lesson-part: prove-the-periods -->

The horizontal reflection gives **cos(−x) = cos x** and **sin(−x) = −sin x**. Cosine is even and sine is odd. Dividing gives **tan(−x) = −tan x** wherever defined, so tangent is odd too.

A full turn restores both coordinates. Thus 2π is a period of sine and cosine. No shorter positive turn works at every angle. Cosine first returns to 1 after leaving angle 0 at 2π. Sine first returns to 1 after leaving π/2 at 5π/2.

For tangent a half turn already restores the slope and preserves the excluded vertical directions. The first positive angle with tangent zero after 0 is π. Thus its least positive period is **π**. One failed comparison rules out a proposed period. One match cannot establish it. A period must work throughout the domain.

<!-- /lesson-part -->

<!-- lesson-part: try-it-reflect-a-unit-point -->

Take x = 2π/3. Give the coordinates and tangent for π − x and 2π − x. Which trigonometric values repeat at x + π? Justify why π is a period of tangent for the whole domain but fails for sine and cosine. Account for x = π/2.

<!-- /lesson-part -->

<!-- lesson-part: explain-reflect-a-unit-point -->

**Check your work.** Start at (−1/2, √3/2). At π − x get **(1/2, √3/2)** and tangent **√3**. At 2π − x get **(−1/2, −√3/2)** and tangent **√3**. At x + π both coordinates reverse and only the tangent, −√3, repeats among these three ratios. The changed coordinates here rule out π as a period of cosine and sine. For any angle with cos x ≠ 0, a half turn negates both coordinates, so (−sin x)/(−cos x) = tan x. It also takes vertical rays to vertical rays, preserving the exclusions. For example, at π/2 and 3π/2 the cosine is zero and tangent is undefined.

<!-- /lesson-part -->

<!-- lesson-part: parent-reflect-a-unit-point -->

**Parent bridge.** Ask which reflection preserves height. Then explain why opposite rays can have the same slope.

<!-- /lesson-part -->

<!-- lesson-part: standards-reflect-a-unit-point -->

Standards · [HSF-TF.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71) · [HSF-TF.A.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->
