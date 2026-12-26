# Matching a stack of changing disks

High school · Advanced (+) · Geometry · Cavalieri’s principle

## Replace a curved solid

<!-- lesson-part: compare-a-ring -->

Rest a hemisphere of radius R on its flat face. Beside it put a cylinder of radius R and height R. Remove a cone whose circular base fills the **top** of the cylinder and whose tip is at the center of the bottom face. Both solids now narrow in cross-sectional area as we move upward.

Take a cut at height z above the bottom, with 0 ≤ z ≤ R. In a vertical section through the axis of the hemisphere, a radius R is the hypotenuse of a right triangle with vertical leg z. The other leg is the radius of the horizontal disk. Its square is **R² − z²**.

In the cylinder the outer radius stays R. By similar triangles the cone’s radius at that level is **R · z/R = z**. The remaining ring, or **annulus**, has area πR² − πz². That equals the disk area **π(R² − z²)** for every z.

![Vertical sections at the top show two cuts at height three. Below, a disk of radius four and a ring with radii three and five are shown face on at the same scale.](matching-ring.svg)

[Open the full-size disk and ring](matching-ring.svg).

With R = 5 cm and z = 3 cm the disk radius is √(25 − 9) = 4 cm. Both areas are **16π cm²**. At z = 0 both cuts have full area 25π cm². At z = 5 a point and a rim have zero area. Keeping or removing boundary points has no effect on volume.

<!-- /lesson-part -->

<!-- lesson-part: double-the-volume -->

By **Cavalieri’s principle**, solids of equal height with matching cross-sectional areas at every corresponding level have equal volumes. Picture matching very thin layers, making them thinner to account for the changing areas. The argument for arbitrary z matters. Agreement at a handful of levels would leave the gaps between them unchecked.

The cylinder volume is πR² · R. The removed cone has one third of that volume. Thus the hemisphere occupies **(2/3)πR³**. A second copy below the equator gives the sphere volume **(4/3)πR³**.

For the 5 cm ball that is **500π/3 cm³**, about 524 cm³. As a check, the ball takes up two thirds of a snug cylinder of radius 5 cm and height 10 cm.

<!-- /lesson-part -->

<!-- lesson-part: try-it-match-a-hemisphere -->

Use a ball of radius 6 cm. Compare the two areas 4 cm above the equator and find the whole volume. What goes wrong if we flip the removed cone so its base is on the bottom?

<!-- /lesson-part -->

<!-- lesson-part: explain-match-a-hemisphere -->

**Check your work.** The disk radius is √20 cm. The ring area is π(6² − 4²) = **20π cm²**, the same as the disk area. Two cylinders less two cones give 2 · (216π − 72π) = **288π cm³**. With the cone flipped the bottom would have zero remaining area while the hemisphere begins with 36π cm². Flipping preserves the removed volume but spoils this matching argument.

<!-- /lesson-part -->

<!-- lesson-part: parent-match-a-hemisphere -->

**Parent bridge.** Ask which measurements are radii, which are areas and why the cone has to widen upward for this comparison.

<!-- /lesson-part -->

<!-- lesson-part: standards-match-a-hemisphere -->

Standards · [HSG-GMD.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->

## Slice a wedge

<!-- lesson-part: scale-the-width -->

Measure z upward from the base and x horizontally from the central axis. A dome has height h > 0 and base radius R > 0. Its parabolic profile has vertex (0, h) and a vertical axis, so write **z = h + ax²**. At the rim (R, 0), we get 0 = h + aR², so a = −h/R². The whole arc follows **z = h(1 − x²/R²)** for −R ≤ x ≤ R.

Rotate the region between the arc and the base about the vertical axis. At any height 0 ≤ z ≤ h the horizontal cut is a disk. Its radius r is the distance from the axis to the arc, so r = |x|. Solving for x² gives **r² = R²(1 − z/h)**. The disk area is **πR²(1 − z/h)**. At half height the area is halved even though the radius is still R/√2.

Cut a rectangular box diagonally from its top left edge to its bottom right edge, keeping the lower triangular prism. Choose the box height h, width 2R and depth πR/2. At the base both cuts have area πR². In the triangular end view, the small triangle above a cut has height h − z. Its width is the same fraction of the base width by similarity, so **width = 2R · (h − z)/h = 2R(1 − z/h)**. The depth stays πR/2. Multiplying width by depth gives the disk area at every level.

![A parabolic profile and a triangular end show cuts halfway up. The corresponding overhead disk and rectangle occupy equal areas.](dome-wedge.svg)

[Open the full-size wedge comparison](dome-wedge.svg).

For R = 4 m and h = 6 m the halfway disk has radius 2√2 m. The rectangle measures 4 m by 2π m. Each area is **8π m²**. At the top the rectangle collapses to a line segment while the disk shrinks to a point.

<!-- /lesson-part -->

<!-- lesson-part: weigh-the-comparison -->

The diagonal cuts each end of the box into congruent triangles. The two congruent prisms each take half the box volume. By Cavalieri’s principle the dome volume is therefore **πR²h/2**. Here the matching cylinder has volume 96π m³, so the dome has volume **48π m³**.

A cone with the same base and height also starts at πR² and ends at zero area. But halfway up, its radius is R/2, giving only **πR²/4**. The endpoint checks would miss this difference. A smaller volume, πR²h/3, makes sense for the cone.

<!-- /lesson-part -->

<!-- lesson-part: try-it-match-a-dome -->

Use a parabolic dome of radius 3 m and height 8 m. Find the disk area one third of the way up from the base. Give the matching rectangle dimensions, compare a cone there and find the dome volume.

<!-- /lesson-part -->

<!-- lesson-part: explain-match-a-dome -->

**Check your work.** The remaining height fraction is 1 − 1/3 = 2/3. The dome keeps 2/3 of the base **area**, giving (2/3) · 9π = **6π m²**. The wedge keeps 2/3 of its 6 m **width** and all its depth, giving **4 m by 3π/2 m**. A cone keeps 2/3 of its **radius**, giving 2 m and an area of only 4π m². The matching wedge takes half a box of base area 9π m² and height 8 m, so the volume is **36π m³**.

<!-- /lesson-part -->

<!-- lesson-part: parent-match-a-dome -->

**Parent bridge.** Ask which rectangle dimension changes and why the disk radius need not change at a steady rate.

<!-- /lesson-part -->

<!-- lesson-part: standards-match-a-dome -->

Standards · [HSG-GMD.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
