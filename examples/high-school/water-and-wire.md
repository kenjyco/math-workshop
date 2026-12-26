# Water levels and wire models

High school · Geometry · Solids in three dimensions

## Measure displaced water

<!-- lesson-part: compare-with-headroom -->

Assume rigid, nonporous models held fully underwater, no trapped air, no splashes and a negligible holder. With 10 cm of water in a 12 cm tank, the unfilled part is a cylinder 2 cm high, with volume **π · 6² · 2 = 72π cm³**.

![Center profiles at the same scale. A tank has two centimeters of headroom. The sphere has diameter eight and the cone has height nine and diameter eight, both below the original water level.](displacement.svg)

[Open the full-size profiles](displacement.svg).

A sphere of radius 4 cm fits across the 12 cm opening. Its top reaches 8 cm, below the original surface. Its volume is **(4/3)π · 4³ = 256π/3 cm³**. This exceeds 72π. The spill is **40π/3 cm³**, about 42 mL since 1 cm³ = 1 mL. After a spill the water stops at the rim.

<!-- /lesson-part -->

<!-- lesson-part: predict-the-rise -->

Try a cone standing on its base, radius 4 cm and height 9 cm. It fits and will be covered. Its volume is **π · 4² · 9/3 = 48π cm³**, less than the headroom. The tank gains **48π/(36π) = 4/3 cm** of water depth. The new level is 11⅓ cm.

A square pyramid stands on a 6 cm by 6 cm base with its peak 9 cm above. Center the base. Its diagonal 6√2 cm is less than the tank diameter, so all four corners fit. Assume a peak over the center. The volume **36 · 9/3 = 108 cm³** raises the water by **108/(36π) = 3/π cm**. The level is about 10.95 cm.

The pyramid and cone have the same height but different base areas. Comparing just the heights would miss the different rises.

<!-- /lesson-part -->

<!-- lesson-part: try-it-predict-a-water-level -->

A cylindrical tank of radius 5 cm and height 11 cm holds water 9 cm deep. Try separately a sphere of radius 3 cm and an upright cone of radius 4 cm and height 8 cm. Does either trial spill water? How deep is the water after each trial?

<!-- /lesson-part -->

<!-- lesson-part: explain-predict-a-water-level -->

**Check your work.** Both widths fit the 10 cm diameter and both heights are below 9 cm. The tank’s base area is 25π cm². The empty 2 cm above the water hold 50π cm³. **Neither spills.** Divide each displaced volume by 25π cm² to find the rise.

- Sphere, (4/3)π · 3³ = 36π cm³. The new depth is **9 + 36/25 = 10.44 cm**.
- Cone, π · 4² · 8/3 = 128π/3 cm³. The new depth is **9 + 128/75 ≈ 10.71 cm**.

Both depths are below the 11 cm rim.

<!-- /lesson-part -->

<!-- lesson-part: parent-predict-a-water-level -->

**Parent bridge.** Ask why a cube-centimeter measurement can predict a change in centimeters. Check what would go wrong if a model stuck out of the water.

<!-- /lesson-part -->

<!-- lesson-part: standards-predict-a-water-level -->

Standards · [HSG-GMD.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->

## Cut and turn

<!-- lesson-part: locate-a-cut -->

Take a unit cube with each coordinate between 0 and 1. A plane halfway up and parallel to the floor cuts out a unit square. A vertical plane along a floor diagonal gives a rectangle of height 1 and width √2. A plane through the three neighbors of one corner gives a triangle. Each side is a face diagonal, so it is equilateral.

For six sides, take **x + y + z = 1½**. On an edge, two coordinates are fixed at 0 or 1. To reach 1½ they must be one of each, leaving ½ for the remaining coordinate. The six ways to arrange **(0, ½, 1)** give all six edge intersections.

![An oblique projection of the plane cutting six edges at their midpoints. A view straight at the section shows a regular hexagon.](six-edge-cut.svg)

[Open both full-size views](six-edge-cut.svg).

Each face joins two of these midpoints by a segment of length √(¼ + ¼). Each vertex is also that far from the cube center (½,½,½) in the plane. Joining them to the center makes six equilateral triangles. The section is a **regular hexagon**. A projection can shorten lengths or change angles. Use the coordinates to justify the shape.

<!-- /lesson-part -->

<!-- lesson-part: turn-a-region -->

Turn a **filled** region through one full revolution about a vertical line in its plane. Each point travels in a horizontal circle unless it is on the axis. It stays the same distance from the axis and at the same height.

* A rectangle 3 units wide and 6 tall turned about its left edge makes a **cylinder**. Every level sweeps a disk of radius 3.
* Cut that rectangle along a diagonal. Turn the right triangle with a vertical leg on the axis and a horizontal leg at the bottom. The disk radius decreases steadily from 3 to 0. This makes a **cone**.
* A half disk of radius 3 turned about its diameter makes a **solid sphere**. Every point stays within distance 3 of the center and every point in the ball is reached by some turn.
* Slide the rectangle 1 unit away before turning. Now each level covers radii from 1 to 4. The result is a **hollow cylinder** with an open passage all the way through.

![Four filled profiles with a vertical axis. A segment halfway up each profile generates, in order, a disk, a smaller disk, a disk and a ring with an empty center.](turning-profiles.svg)

[Open the full-size profiles](turning-profiles.svg).

A single curve would usually trace just a surface. The segments inside the region explain why the solid fills in.

<!-- /lesson-part -->

<!-- lesson-part: try-it-cut-and-revolve -->

In a cube of side 4, describe the section through the three midpoints nearest one corner on its incident edges. Find its side length. Turn a filled 2 by 5 rectangle about the line through its center parallel to its longer sides. Identify the solid and dimensions. What if that axis instead lies 2 units outside the nearer long edge?

<!-- /lesson-part -->

<!-- lesson-part: explain-cut-and-revolve -->

**Check your work.** The cut is an **equilateral triangle**. Every side crosses a face with changes 2 and 2, giving length **2√2**. About the center line the two halves sweep the same **cylinder of radius 1 and height 5**. About the outside line the result is a hollow cylinder of height 5, inner radius 2 and outer radius 4.

<!-- /lesson-part -->

<!-- lesson-part: parent-cut-and-revolve -->

**Parent bridge.** Invite a prediction at the middle height before turning the region. Ask why the empty center remains empty for an outside axis.

<!-- /lesson-part -->

<!-- lesson-part: standards-cut-and-revolve -->

Standards · [HSG-GMD.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
