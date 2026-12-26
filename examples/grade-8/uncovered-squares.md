# The same four triangles

Grade 8 · A proof and its converse

## An area that stays the same

<!-- lesson-part: compare-the-openings -->

Cut four copies of any right triangle with legs **a and b** and hypotenuse **c**. Make a large square of side **a + b**. Place one right angle in each corner. Let one leg of length a and one of length b fill each outside edge.

![Four right triangles leave a tilted central square with side c. The same triangles rearranged in pairs leave squares of side a and b.](four-triangles.svg)

[Open the full-size arrangements](four-triangles.svg).

Why is the opening a square? Its four edges are hypotenuses of the copies, all of length **c**. At each meeting point on an outer side, the two acute angles beside the opening are the two different corners from the original triangle. They sum to **90°** because the third angle is right. The opening’s angle fills the rest of a straight turn, **180° − 90° = 90°**. So the opening really is a square of area **c²**.

Now pair the four triangles into two **a by b rectangles**, each split along a diagonal. Fit one across the upper right and one down the lower left as shown. The remaining corners are squares with sides a and b.

The outside square has not changed. The same four triangles cover the same total area. Thus the uncovered areas agree, giving the **Pythagorean theorem**.

**a² + b² = c²**

For legs 3 and 4, the remaining area is 9 + 16 = 25, so the hypotenuse is **√25 = 5**. The argument works for any positive leg lengths. The numbers illustrate it.

<!-- /lesson-part -->

<!-- lesson-part: prove-the-converse -->

The **converse** begins with a triangle whose longest side is c and whose lengths satisfy **a² + b² = c²**. We have to show it has a right angle. We cannot assume that angle to begin with.

1. Draw a new right triangle with perpendicular legs a and b. Call its hypotenuse d.
2. By the theorem just proved, d² = a² + b². By the given equation that is c². Both lengths are positive, so **d = c**.
3. Now all three sides match the original. With a base fixed, the other two distances locate the third corner at the intersection of two arcs, up to a flip. The triangles are congruent. The original has a **right angle opposite c**.

For example, **5² + 12² = 25 + 144 = 169 = 13²**. The converse guarantees a right angle. Sides 5, 12 and 14 instead have 14² = 196. Since a right triangle would have to satisfy the theorem, that one cannot be right.

<!-- /lesson-part -->

<!-- lesson-part: try-it-rearrange-four-triangles -->

**A triangle has sides 7, 24 and 25 cm.** Is it right? Which result lets you conclude that? If the longest length changed to 26 cm, could the new triangle still be right? Explain.

<!-- /lesson-part -->

<!-- lesson-part: explain-rearrange-four-triangles -->

**Check your work.** The sum **49 + 576 = 625 = 25²** gives a right angle opposite 25 cm by the **converse**. With 26 cm the largest square has area 676 cm². Since 625 ≠ 676, the new triangle fails the necessary area relation and cannot be right.

<!-- /lesson-part -->

<!-- lesson-part: parent-rearrange-four-triangles -->

**Parent bridge.** Ask which direction you need. A known right angle gives an equation. A verified equation can establish a right angle only after the converse is justified.

<!-- /lesson-part -->

<!-- lesson-part: standards-rearrange-four-triangles -->

Standards · [8.G.B.6](https://www.thecorestandards.org/Math/Content/8/G/B/6/)

<!-- /lesson-part -->
