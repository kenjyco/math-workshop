# Which motions preserve the outline?

High school · Geometry · Rotational and reflection symmetry

## Test the whole outline

<!-- lesson-part: compare-quadrilateral-symmetries -->

A **symmetry** is a rigid motion that maps a figure onto itself. Count rotations within one turn, including the identity at 0°. Ignore the tracking dot when matching an outline.

![An oblong has horizontal and vertical mirrors, a slanted parallelogram with unequal adjacent sides has a center but no mirror, and an isosceles trapezoid has one vertical mirror.](tile-mirrors.svg)

[Open the full-size tile diagrams](tile-mirrors.svg).

* **Nonsquare rectangle.** A half turn about the center exchanges opposite corners. Two mirrors run through midpoints of opposite sides. A quarter turn or a diagonal flip would send a long edge toward a short one.
* **Slanted parallelogram with unequal adjacent sides.** A half turn about the intersection of its diagonals works. In the example the offsets from the center occur in opposite pairs. No mirror works. A mirror fixing a corner would swap unequal sides, and one swapping neighboring corners would swap unequal angles.
* **Isosceles trapezoid with unequal bases.** The longer base must land on itself, so the only possible nonidentity rotation is a half turn about that base’s midpoint. That puts the shorter base on the wrong side. Reflection in the perpendicular bisector of the bases works. Reflection along the base fails for the same reason as the half turn.

Why no other choices? A symmetry takes vertices to vertices. A rotation preserves their cyclic order, so moving a corner by one or three places in either of the first two tiles would swap long and short sides. A reflection reverses the order. On four vertices it either fixes two opposite corners or swaps two neighboring pairs. Check those possibilities against lengths and angles.

Special cases matter. A slanted rhombus has two diagonal mirrors, since the diagonals perpendicularly bisect each other. A trapezoid with exactly one parallel pair and unequal legs loses even its single possible mirror.

<!-- /lesson-part -->

<!-- lesson-part: count-polygon-symmetries -->

For a **regular hexagon**, turn about its center by 0°, 60°, 120°, 180°, 240° or 300°. There are also six mirrors, three through pairs of opposite vertices and three through midpoints of opposite sides.

![A regular hexagon with a vertical mirror through two vertices and a horizontal mirror through two side midpoints.](hexagon-mirrors.svg)

[Open the full-size hexagon](hexagon-mirrors.svg).

In a regular n-gon the vertices are equally spaced around the center. A turn by **360°/n** advances one place. A mirror through the center and a vertex or a side midpoint matches equally spaced vertices on opposite sides.

Fix one starting vertex. It can go to n places, and its next neighbor must go to one of the two neighbors there. This gives at most **2n** matches because the order then determines all the vertices. The n rotations and n reflections attain that count. To get one reflection for each destination, use the line through the center halfway between the starting and destination radii along a chosen arc. For the same vertex use its radius line. For opposite vertices use the perpendicular diameter.

For a **square**, that gives four rotations including the identity, and four mirrors, two diagonals and two lines through opposite side midpoints.

<!-- /lesson-part -->

<!-- lesson-part: try-it-classify-plane-symmetry -->

List every rotation and describe every mirror of a regular pentagon. Would the mirror through a vertex and the center meet another vertex on the far side? Why can a nonsquare rectangle never have five rotations?

<!-- /lesson-part -->

<!-- lesson-part: explain-classify-plane-symmetry -->

**Check your work.** Use **0°, 72°, 144°, 216° and 288°**. Each of **five mirrors** runs from a vertex through the center to the midpoint of the opposite side. A vertex directly across the center would be 180° away. That is 180°/72° = 2½ steps, halfway between two vertices. Reflection swaps those two, fixing the midpoint of the side between them. A nonsquare rectangle has only four possible corner destinations, and matching long sides to long sides leaves only two rotations.

<!-- /lesson-part -->

<!-- lesson-part: parent-classify-plane-symmetry -->

**Parent bridge.** Ask which parts of the picture must coincide. A pencil dot can help track a corner without becoming part of the tile.

<!-- /lesson-part -->

<!-- lesson-part: standards-classify-plane-symmetry -->

Standards · [HSG-CO.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->
