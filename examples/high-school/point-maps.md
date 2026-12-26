# From an arc to a sequence of motions

High school · Geometry · Points, directions and distances

## Measure a turn

<!-- lesson-part: build-definitions -->

Work in a flat Euclidean plane. Take **point**, **line**, **distance along a line** and **distance around a circular arc** as starting ideas. Two distinct points determine one line. The **segment** AB consists of A, B and all points between them on that line. We also use AB for its length. A **ray** from O through A starts at O and continues without end in that direction.

The **circle** with center O and radius r > 0 consists of exactly the points at distance r from O. Mark A three centimeters east and B three centimeters north of O. The segment AB is a **chord**, joining two points of the circle. The short curved route between them is an **arc**.

![OA and OB are perpendicular radii of length three. The dashed chord connects A to B inside the quarter arc.](quarter-arc.svg)

[Open the full-size quarter circle](quarter-arc.svg).

Two rays with a common endpoint form an **angle**. To measure a chosen turn between them, use a circle centered at the endpoint. Take the arc swept out as a fraction of the full circumference and multiply by 360°. Changing the radius scales both lengths together. Unless the direction or larger turn matters, use the smaller angle, at most 180°.

A **central angle** has its vertex at the center of a circle. Here the east and north rays give a quarter of a circle, so ∠AOB = **90°**, a right angle. Lines meeting at a right angle are **perpendicular**. Distinct lines in the same plane that never meet are **parallel**. Through a point off a line we assume exactly one parallel to that line.

The radius is 3 cm, but the chord has length √(3² + 3²) = **3√2 cm** and the short arc has length 2π · 3/4 = **3π/2 cm**. Neither trip from A to B is three centimeters.

<!-- /lesson-part -->

<!-- lesson-part: specify-rigid-motions -->

A **transformation** is a function that assigns each point P of the plane one image P′. Try three ways to send A to B.

* **Rotate** 90° counterclockwise about O. Keep O fixed. For any other P stay on the circle about O through P and sweep the specified directed angle from OP to OP′.
* **Reflect** across the diagonal line through O halfway between the east and north rays. Keep every point on the mirror line fixed. For every other P, the line is the perpendicular bisector of PP′. It cuts the segment at its midpoint at right angles.
* **Translate** by the directed segment from A to B. From each P go the same distance in the same direction along a parallel track or along the same line. Here that is 3 cm west and 3 cm north. Only a zero translation leaves a point fixed.

To tell the maps apart, track O and B. The translation moves O. Of the two that fix O, the reflection sends B back to A while the rotation sends B west of O. We take as basic facts that these **rigid motions** preserve distances and angle measures. Reflection can reverse the order around a figure while preserving both.

<!-- /lesson-part -->

<!-- lesson-part: try-it-define-a-plane-motion -->

A point P is 4 cm east of a center O. Give the arc length and the straight distance to its image after a half turn. Name a reflection with the same effect on P. How could a second point show the difference?

<!-- /lesson-part -->

<!-- lesson-part: explain-define-a-plane-motion -->

**Check your work.** A half turn puts P 4 cm west of O. The half circumference is **4π cm** and the diameter is **8 cm**. Reflecting in the north–south line through O sends P to the same place. A point north of O stays fixed under that reflection and goes south under the turn.

<!-- /lesson-part -->

<!-- lesson-part: parent-define-a-plane-motion -->

**Parent bridge.** Ask which information determines one image and which information specifies the whole map. Follow the center and a point off the mirror.

<!-- /lesson-part -->

<!-- lesson-part: standards-define-a-plane-motion -->

Standards · [HSG-CO.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76) · [HSG-CO.A.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76) · [HSG-CO.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->

## Trace a sequence

<!-- lesson-part: compose-three-moves -->

Initially AB points right and AC points up. We want AB down and AC left. Turn a quarter turn counterclockwise to aim AC left. This puts AB up. Reflect across the horizontal axis to point AB down. Then slide A into place.

On graph paper plot each row and join A to B to C and back to A. With tracing paper, pin the origin for the turn and flip over the horizontal axis for the reflection.

Move | A | B | C
---|---|---|---
Start | (1,0) | (3,0) | (1,2)
Turn | (0,1) | (0,3) | (−2,1)
Reflect | (0,−1) | (0,−3) | (−2,−1)
Slide | (3,3) | (3,1) | (1,3)

![A dotted triangle at the start and a solid target have matching two-unit legs. A dot marks the right-angle vertex in each.](plane-target.svg)

[Open the full-size target grid](plane-target.svg).

A quarter turn about the origin sends (x,y) to (−y,x). Reflection sends that to (−y,−x). Add 3 to the first coordinate and 4 to the second. The combined rule **(x,y) ↦ (3 − y, 4 − x)** checks every row’s final image. Straight segments go to straight segments, so matching vertices matches the entire triangle. Undo the moves in reverse order to check.

<!-- /lesson-part -->

<!-- lesson-part: challenge-a-stretch -->

Another plane function **(x,y) ↦ (2x,y)** stretches horizontally. The starting triangle goes to (2,0), (6,0), (2,2). Its horizontal leg doubles to 4 while its vertical leg stays 2. This is not a rigid motion.

The right angle survives. But the two other angles began equal at 45° because exchanging equal legs by reflection exchanges those angles. In the stretched triangle the sloping edge climbs only 2 units in a run of 4. At the rightmost vertex the angle is smaller than the 45° angle of a climb of 4 over that same run. So this map fails to preserve angles too.

<!-- /lesson-part -->

<!-- lesson-part: try-it-compose-plane-maps -->

Draw (1,1), (4,1), (1,3). Reflect in the vertical axis, turn a quarter turn clockwise about the origin, then slide two units up. Give the point rule and all three final vertices. How can you check the side lengths?

<!-- /lesson-part -->

<!-- lesson-part: explain-compose-plane-maps -->

**Check your work.** The reflection gives (−x,y). A clockwise quarter turn takes any (u,v) to (v,−u). With u = −x and v = y this gives (y,x). The slide gives **(y,x + 2)**. The images are **(1,3), (1,6), (3,3)**. The horizontal leg of length 3 has become vertical. The vertical leg of length 2 has become horizontal. Check the long side from (1,6) to (3,3). Its length is √(2² + (−3)²) = √13, as before.

<!-- /lesson-part -->

<!-- lesson-part: parent-compose-plane-maps -->

**Parent bridge.** Trace a single vertex and a whole edge. Ask why checking only one vertex could miss an incorrect turn.

<!-- /lesson-part -->

<!-- lesson-part: standards-compose-plane-maps -->

Standards · [HSG-CO.A.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76) · [HSG-CO.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->
