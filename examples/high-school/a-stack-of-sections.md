# From a polygon to a cone

High school · Geometry · Informal limits and volume

## Trap the circumference

<!-- lesson-part: squeeze-the-rim -->

All circles are scaled copies of a unit circle. Scaling by r multiplies every length by r. Write π for the circumference of a unit circle divided by its diameter 2. Then **C = 2πr**. How can straight lengths approximate that curved distance?

Inscribe a regular hexagon. Each side equals r because its central triangle is equilateral. Surround the circle with a regular hexagon whose sides are tangent. Join the center to the ends of one outer side. The radius to the contact point is perpendicular to the side and splits that 60° central angle in half. Each outer half-side has length r tan 30° = r/√3.

To check the ratio, split an equilateral triangle of side 2 down the middle. One half has a 30° angle at the top, opposite leg 1 and adjacent leg √(2² − 1²) = √3.

![A disk inside a dashed tangent hexagon. Six triangles form the inner hexagon. The shortest path from the center to a side is the apothem.](polygon-trap.svg)

[Open the full-size bounds](polygon-trap.svg).

For r = 3 the inner perimeter is **18 cm** and the outer one **12√3 cm**, about 20.78 cm. The circumference lies between them. Each chord shortcuts its arc. To see the outer bound, imagine cutting the dashed polygon down to a polygon of many short chords.

Extend each chord to a line and trim away the part on the side away from the center. Each cut replaces a route around one or more corners with a straight segment between the same endpoints. By the triangle inequality this cannot increase the perimeter. After all the cuts, just the inscribed polygon remains. Its perimeter stays below the outer perimeter however fine the chords become. As the chord sums approach the circumference, that outer perimeter remains an upper bound.

Keep doubling the side counts. At n sides the inner and outer perimeters are **2nr sin(π/n)** and **2nr tan(π/n)** in radians. Bisect one central triangle to see these half-side ratios. The inner perimeter divided by the outer is cos(π/n), approaching 1. The outer lengths stay bounded as extra tangents cut off corners, so the gap shrinks to zero.

For area, cut either polygon into central triangles. Add their bases to get the perimeter P. Their common perpendicular height, the **apothem** a, gives total area **Pa/2**. The outer height is r and the inner is r cos(π/n). Both approach r as both perimeters approach C. The trapped disk therefore has area **Cr/2 = πr²**.

<!-- /lesson-part -->

<!-- lesson-part: stack-the-disks -->

Each horizontal slice of the upright cylinder is a disk of area **9π cm²**. Compare a rectangular prism with base 3 cm by 3π cm and the same height 8 cm. At every height the two areas match.

**Cavalieri’s principle** says solids between the same parallel planes have equal volumes if every cut parallel to the planes gives equal areas at the same level. Imagine matching thinner and thinner layers. Here the prism volume gives the cylinder volume directly.

**V = (πr²)h = 9π · 8 = 72π cm³**.

In contrast, opening the cylinder’s curved wall along a vertical seam gives a rectangle of length 6π cm and height 8 cm. Multiplying circumference by height gives **48π cm²** of lateral area. A length times a length cannot measure capacity.

<!-- /lesson-part -->

<!-- lesson-part: try-it-bound-a-disk -->

Bound the circumference of a disk of radius 2.5 cm with an inscribed square and a tangent square. Find both square areas and check the actual disk area between them. Find the volume of a cylinder with this base and height 7 cm.

<!-- /lesson-part -->

<!-- lesson-part: explain-bound-a-disk -->

**Check your work.** The inner square has diagonal 5 cm. Its side s satisfies 2s² = 25, so s = 5/√2. The outer square has side 5 cm, the distance across the disk between opposite contact points.

- Multiply each side by 4 to bound the circumference. In centimeters, **10√2 < 5π < 20**.
- Square each side to bound the disk area. In square centimeters, **12.5 < 6.25π < 25**.

Use the area of the disk for each level of the cylinder. The volume is 6.25π × 7 = **43.75π cm³**.

<!-- /lesson-part -->

<!-- lesson-part: parent-bound-a-disk -->

**Parent bridge.** Ask which lengths get closer when more sides are used. Have the learner point to a triangle height and distinguish it from a radius to a vertex.

<!-- /lesson-part -->

<!-- lesson-part: standards-bound-a-disk -->

Standards · [HSG-GMD.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->

## Divide a cube into pyramids

<!-- lesson-part: cut-the-cube -->

In a cube of side s, choose a corner O. Use each of the three faces opposite O as the base of a pyramid with peak O. Imagine a ray from O through any other point in the cube. Follow it until it leaves. Its last point is on an opposite face. A tie between faces lies on a shared boundary. So the three pyramids fill the cube without overlapping interiors.

![A transparent cube with O at a back corner. Lines to the opposite corner and to the three far face corners divide it into three congruent pyramids. One square base is shaded.](split-cube.svg)

[Open the full-size projection](split-cube.svg).

The drawing shortens some directions. In space, interchanging the cube’s three perpendicular directions exchanges the pyramids, so each takes **s³/3**. Its base area is s² and its perpendicular height is s.

Stretch the cube in the direction perpendicular to the shaded base until the height is h. Every thin column parallel to that direction has its length multiplied by h/s. The volume scales by that same factor. Our stretched square pyramid has volume **s²h/3**. With s = 6 and h = 9 the result is **108 cm³**.

<!-- /lesson-part -->

<!-- lesson-part: match-the-slices -->

Measure a fraction f of the perpendicular height **from the peak**. A plane parallel to the base cuts every segment from peak to base at that same fraction, by similar triangles. For f > 0 the section is a dilation of the base by f. Both dimensions scale by f, so the area is **f²B** for base area B. At f = 0 the cut consists of the peak alone, with area zero, as the formula predicts.

![Equal-area square and circular bases and their half-height sections in true shape. Each smaller area is a quarter of the base area.](equal-levels.svg)

[Open the full-size sections](equal-levels.svg).

At half the height from the peak both areas are (1/2)² · 36 = **9 cm²**. At a third they are **4 cm²**. This reasoning works for every f from 0 to 1, even if the peak shifts sideways and the cuts move with it.

By Cavalieri’s principle, every pyramid or cone of base area B and height h matches the stretched square pyramid with side √B and height h. Thus **V = Bh/3** for a pyramid and **V = πr²h/3** for a cone. Here the cone needs radius 6/√π cm, and its volume is also 108 cm³. The half-height observation alone would never establish the general rule.

<!-- /lesson-part -->

<!-- lesson-part: try-it-explain-one-third -->

A cone of radius 4 cm and perpendicular height 12 cm is cut parallel to its base 3 cm above the base. Find the section area and the full volume. Give dimensions for a rectangular pyramid with matching areas at every level.

<!-- /lesson-part -->

<!-- lesson-part: explain-explain-one-third -->

**Check your work.** The cut is 3 cm above the base, so it is 12 − 3 = 9 cm below the peak. The fraction measured from the peak is 9/12 = 3/4. The section has radius (3/4) × 4 = 3 cm and area **9π cm²**. The volume is 16π · 12/3 = **64π cm³**. For example, take a pyramid of height 12 cm with base 4 cm by 4π cm. Its base area is 16π cm² and each cut has the same area factor f².

<!-- /lesson-part -->

<!-- lesson-part: parent-explain-one-third -->

**Parent bridge.** Ask which base must be chosen before stretching the cube. Compare a length factor with the corresponding area factor.

<!-- /lesson-part -->

<!-- lesson-part: standards-explain-one-third -->

Standards · [HSG-GMD.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
