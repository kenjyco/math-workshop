# What happens to the grid?

High school · Advanced (+) · Number and Quantity · Plane transformations

## Follow the columns

<!-- lesson-part: transform-a-vector -->

Write a vector ⟨x, y⟩ as a one-column matrix X = [[x], [y]]. A matrix with n columns accepts a vector with n entries. The output has one entry per row. For example [[1, 2, 0], [0, 1, 1]] sends the column with entries 3, 4, 5 to **⟨11, 9⟩** by computing 3 + 8 + 0 and 0 + 4 + 5.

For our plane rule the matrix is **A = [[2, 1], [0, 1]]**. Applying A to ⟨1, 2⟩ gives **⟨4, 2⟩**. Read the columns to see why.

* The first unit vector e₁ = ⟨1, 0⟩ selects the first column **u = ⟨2, 0⟩**.
* The second unit vector e₂ = ⟨0, 1⟩ selects the second column **v = ⟨1, 1⟩**.

These two original unit vectors form a **basis**. Every vector is a unique sum xe₁ + ye₂. Multiplication by A gives **xu + yv**, directly from the row calculations. So one step along u and two along v land at (4, 2).

![The unit square has a parallelogram image with corners at zero, two zero, three one and one one. The point one two moves to four two.](unit-image.svg)

[Open the full-size grid](unit-image.svg).

Such a **linear transformation** preserves addition and scalar multiplication. It fixes the origin. A straight segment between X and Y consists of points (1 − t)X + tY for 0 ≤ t ≤ 1. Their images run along the segment between AX and AY, possibly collapsing to one point.

<!-- /lesson-part -->

<!-- lesson-part: scale-the-area -->

The image of the unit square has vertices 0, u, u + v and v. The drawing rule gives a parallelogram with base 2 and perpendicular height 1, so its area is **2**. This agrees with |2 · 1 − 1 · 0| = 2.

Why does this work for **M = [[a, b], [c, d]]**? Its columns are u = ⟨a, c⟩ and v = ⟨b, d⟩. Suppose u has positive length L. Rotate the whole figure until u points right. If the original angle of u was θ, then cos θ = a/L and sin θ = c/L. Rotating v by −θ gives vertical coordinate

**d cos θ − b sin θ = (ad − bc)/L**.

The numerator ad − bc is the **determinant**, written det M. The height is the absolute value of that vertical coordinate. Multiply by base L to get **|ad − bc| = |det M|**. If u is zero, the image lies along v and both area and determinant are zero.

A positive determinant keeps the order of the two unit steps counterclockwise through the smaller angle. A negative one reverses that orientation. A zero determinant collapses the plane onto a line or point. For instance [[1, 1], [0, 0]] sends (x, y) to (x + y, 0).

The factor holds beyond unit squares. A triangle with side vectors ⟨p, q⟩ and ⟨r, s⟩ from one vertex has area |ps − qr|/2 by halving its parallelogram. Transform both sides. The new signed expression expands to

**(ap + bq)(cr + ds) − (cp + dq)(ar + bs) = (ad − bc)(ps − qr)**.

So every triangle area scales by |det M|. Split a polygon into triangles to get the same rule. For a nonzero determinant the inverse keeps distinct interiors separate. For determinant zero all images have area zero.

<!-- /lesson-part -->

<!-- lesson-part: try-it-map-a-unit-square -->

Use M = [[1, 2], [2, 1]]. Find the image of (1, 2), all four unit-square vertices in order and the area of the image of a triangle of area 5. Does orientation change?

<!-- /lesson-part -->

<!-- lesson-part: explain-map-a-unit-square -->

**Check your work.** The point becomes **(5, 4)**. Starting at zero the corners become **(0, 0), (1, 2), (3, 3), (2, 1)**. The determinant is 1 − 4 = **−3**. From (1, 2) to (2, 1) the shorter turn about the origin is clockwise. Orientation reverses, and the area factor is |−3| = 3. The triangle image has area **15 square units**.

<!-- /lesson-part -->

<!-- lesson-part: parent-map-a-unit-square -->

**Parent bridge.** Ask which points are images of the columns’ unit directions. Follow a corner until the figure flattens and distinguish a negative determinant from a negative area.

<!-- /lesson-part -->

<!-- lesson-part: standards-map-a-unit-square -->

Standards · [HSN-VM.C.11](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.C.12](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->
