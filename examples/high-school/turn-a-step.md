# Making one angle from two

High school · Advanced (+) · Functions · Addition and subtraction

## Rotate two steps

<!-- lesson-part: rotate-the-components -->

Start with the unit point at angle B. Reach it by a horizontal change cos B, then a vertical change sin B. Now rotate this path about the origin by angle A. Its endpoint is the unit point at A + B.

![The unit radius at thirty degrees is reached in two steps. After a forty-five degree turn the first step rises right and the second rises left. Together they reach the point at seventy-five degrees.](turned-steps.svg)

[Open the full-size paths](turned-steps.svg).

A unit horizontal step turns into **(cos A, sin A)**. A unit vertical step starts a quarter turn ahead and stays a quarter turn ahead, so it becomes **(−sin A, cos A)**. The quarter-turn rule follows by swapping the perpendicular legs and reversing the horizontal direction of the turned vertical component.

Rotations preserve lengths and directions relative to the rotated axes. Scale the new directions by the original signed changes. Negative changes simply travel backward along their respective directions. Thus the two steps now contribute

* **(cos B cos A, cos B sin A)**,
* **(−sin B sin A, sin B cos A)**.

Add horizontal components and vertical components. Since this is the endpoint of the combined turn,

**cos(A + B) = cos A cos B − sin A sin B**,

**sin(A + B) = sin A cos B + cos A sin B**.

The signed construction works for all real A and B, even when a component vanishes.

<!-- /lesson-part -->

<!-- lesson-part: subtract-and-divide -->

Replace B by −B. Cosine stays the same and sine changes sign, so

**cos(A − B) = cos A cos B + sin A sin B**,

**sin(A − B) = sin A cos B − cos A sin B**.

Divide the sine formulas by the corresponding cosine formulas. In each fraction divide top and bottom by cos A cos B. For the sum, for example, sin A cos B becomes tan A after division. This gives

**tan(A + B) = (tan A + tan B)/(1 − tan A tan B)**,

**tan(A − B) = (tan A − tan B)/(1 + tan A tan B)**.

Use these quotients only when tan A and tan B exist and the displayed denominator is nonzero. For 45° + 45° the denominator vanishes, consistent with the vertical direction. If a component tangent is undefined, try the original sine and cosine identities.

Take A = 45° and B = 30°. For the sum, sine is (√2/2)(√3/2) + (√2/2)(1/2). For the difference the second term changes sign.

* **sin 75° = (√6 + √2)/4** and **cos 75° = (√6 − √2)/4**.
* **sin 15° = (√6 − √2)/4** and **cos 15° = (√6 + √2)/4**.
* **tan 75° = (√3 + 1)/(√3 − 1) = 2 + √3** and **tan 15° = 2 − √3** by multiplying by conjugate real expressions. Their product is 1, as expected for complementary acute angles.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-angle-sums -->

Use 60° + 45° to find sine, cosine and tangent of 105°. Check the quadrant. Explain why the tangent addition quotient cannot be used directly for 90° + 15°, even though the final tangent exists.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-angle-sums -->

**Check your work.** For cosine, the horizontal steps add to (1/2)(√2/2) − (√3/2)(√2/2) = **(√2 − √6)/4**. The vertical steps give sine **(√6 + √2)/4**. Tangent is **(√3 + 1)/(1 − √3) = −2 − √3**. Only sine is positive in quadrant II among these three ratios. The second decomposition uses an undefined tan 90°. The sine and cosine identities still work and cos 105° is nonzero.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-angle-sums -->

**Parent bridge.** Ask which component of the second step carries the minus sign. Then identify the quantities divided out in the tangent proof.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-angle-sums -->

Standards · [HSF-TF.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->
