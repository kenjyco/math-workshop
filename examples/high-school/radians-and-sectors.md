# One turn on two circles

High school · Geometry · Measuring an arc and a sector

## Scale the radius

<!-- lesson-part: prove-circle-similarity -->

Take **any** two circles of positive radii r and R. Translate the first center onto the second. Dilate about the common center by **R/r**. Every point at distance r goes to distance R. To send any point of the second circle back to the first, dilate by r/R about the second center and undo the translation. This proves **all circles are similar**.

Keep the central angle fixed. An arc scales by the same factor as the radius. To see this, approximate the arc with straight chords joining successive points along it. Under the dilation every chord and hence the total length multiplies by R/r. Finer divisions approach the arc lengths on both circles, preserving that same ratio.

![Two sectors on the same scale have the same 120 degree turn. The larger radius and its arc are both twice as long.](matched-sectors.svg)

[Open the full-size sectors](matched-sectors.svg).

For a given turn, the ratio **arc length s divided by radius r** is therefore constant. This number is the angle’s **radian measure θ = s/r**. A turn of one radian cuts off an arc as long as the radius. Rearranging gives **s = rθ** when θ is in radians.

One full turn gives 2πr/r = **2π radians** or 360°. Therefore 180° = π radians. Multiply degrees by π/180 to obtain radians, or radians by 180/π for degrees.

For the two displays, 120° gives **2π/3 radians**. The arcs measure 3 · 2π/3 = **2π cm** and 6 · 2π/3 = **4π cm**. Twice the arc length, same turn.

<!-- /lesson-part -->

<!-- lesson-part: derive-sector-area -->

A **sector** is the region between the two radii and the chosen arc. Equal turns produce congruent sectors by rotation. For a fraction of a full turn, divide the disk into equal sectors and take that fraction of them. For a turn between division marks, finer and finer divisions bound the area from below and above as closely as desired.

A turn of θ radians covers θ/(2π) of a full turn, so its sector area is

**A = (θ/(2π)) · πr² = r²θ/2**.

Since s = rθ, we can also write **A = rs/2**. The arc and radius must use the same length unit. With 120° the fraction is one third. The two areas are **3π cm² and 12π cm²**. Doubling the radius doubles the arc but multiplies the area by four.

Between the same rays we could choose the other, **major sector**. Its angle is 240° or 4π/3 radians. On the larger display it has area 24π cm². Adding the smaller sector’s 12π cm² restores the full disk, 36π cm².

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-sector-measure -->

On a circle of radius 8 cm an arc measures 11π cm. Find the angle in radians and degrees, the matching sector area and the length and area for the remaining arc and sector.

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-sector-measure -->

**Check your work.** Divide the arc length by the radius to get **11π/8 radians**. Multiply by 180/π to get 11 × 180°/8 = **247.5°**. The arc takes 11/16 of a full turn, so the angle should be larger than 180°. The sector has area 8 · 11π/2 = **44π cm²**.

The full circumference is 16π cm, leaving **5π cm**. The full area is 64π cm², leaving **20π cm²**. Check that 8 · 5π/2 gives the same area. The remaining angle is 112.5° or 5π/8 radians.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-sector-measure -->

**Parent bridge.** Ask what happens to the arc, its ratio to the radius and the sector area if every length is tripled.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-sector-measure -->

Standards · [HSG-C.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-C.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
