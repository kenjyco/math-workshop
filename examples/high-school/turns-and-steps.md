# Turns and steps on the complex plane

High school · Advanced (+) · Number and Quantity · Complex geometry

## Choose a direction

<!-- lesson-part: resolve-an-angle -->

In **rectangular form** z = a + bi has coordinates (a, b). Use the same scale on the horizontal real axis and vertical imaginary axis. For z ≠ 0 draw the segment from zero. Its length is **r = |z| = √(a² + b²)**. Measure an angle θ from the positive real axis, positive counterclockwise. This direction angle is an **argument** of z.

Divide the coordinates by r to land on the unit circle. Thus (a/r, b/r) = (cos θ, sin θ). Multiplying back explains why **r(cos θ + i sin θ)**, the polar form, represents the very same number.

![A segment reaches one plus i. The horizontal and vertical displacements each measure one. A shorter segment in the same direction ends on the unit circle.](complex-address.svg)

[Open the full-size polar coordinates](complex-address.svg).

For 1 + i the length is √2. The equal positive coordinates give θ = 45°. Each coordinate is √2 · √2/2 = 1. Using 405° or −315° gives the same point. For −1 − i the ratio b/a is also 1, but both signs are negative. Choose 225°.

Read the axes directly. The real numbers 3 and −3 have length 3 and arguments 0° and 180° respectively. The imaginary numbers 2i and −2i have length 2 and arguments 90° and −90°. Zero has length zero and no determined direction. With radius zero every angle in the formula produces zero.

<!-- /lesson-part -->

<!-- lesson-part: multiply-by-a-turn -->

Multiply r(cos θ + i sin θ) by s(cos φ + i sin φ). Factor out rs. Using i² = −1, the remaining real part is cos θ cos φ − sin θ sin φ. The imaginary coefficient is sin θ cos φ + cos θ sin φ. By the addition formulas the product is

**rs[cos(θ + φ) + i sin(θ + φ)]**.

For nonzero factors multiply the lengths and add the angles. A zero factor sends everything to the origin.

![The point at one plus i turns through ninety degrees to minus one plus i. Doubling both coordinates then reaches minus two plus two i.](complex-quarter.svg)

[Open the full-size turn and stretch](complex-quarter.svg).

The factor 2i has length 2 and argument 90°. Turn 1 + i left by 90° to get −1 + i. Double that step to reach **−2 + 2i**. Check by expanding 2i(1 + i) = 2i + 2i². The new length is 2√2 and the direction is 135°.

For a power, take four factors of 1 + i. The length becomes (√2)⁴ = 4 and the direction becomes 4 · 45° = 180°. Thus **(1 + i)⁴ = −4**. Squaring twice confirms it, since (1 + i)² = 2i and (2i)² = −4.

<!-- /lesson-part -->

<!-- lesson-part: try-it-turn-a-complex-number -->

Write −√3 + i in polar form. Multiply it by −i. Give the new direction and rectangular form. What is the cube of the original number?

<!-- /lesson-part -->

<!-- lesson-part: explain-turn-a-complex-number -->

**Check your work.** The length is 2 and the unit coordinates are (−√3/2, 1/2), giving **2(cos 150° + i sin 150°)**. Multiplying by −i turns clockwise 90° without changing length. The result at 60° is **1 + √3 i**. The cube has length 8 and argument 450°, equivalent to 90°, so it is **8i**.

<!-- /lesson-part -->

<!-- lesson-part: parent-turn-a-complex-number -->

**Parent bridge.** Ask why using only the ratio b/a can lose a quadrant and why a positive real multiplier changes only the length.

<!-- /lesson-part -->

<!-- lesson-part: standards-turn-a-complex-number -->

Standards · [HSN-CN.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60) · [HSN-CN.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60)

<!-- /lesson-part -->

## Compare two endpoints

<!-- lesson-part: translate-and-reflect -->

To add w, copy the step from zero to w but start it at z. Move 3 right and 1 down. The endpoint is **z + w = 4 + i**.

To subtract w, copy the opposite step from z. Move 3 left and 1 up to **z − w = −2 + 3i**. This answer also describes a journey **from w to z** because w + (z − w) = z.

To conjugate z, keep its real coordinate and reverse the sign of its imaginary coordinate. Reflect across the real axis to **1 − 2i**. Its distance to zero stays √5. In contrast, negating z would reverse both coordinates and give −1 − 2i.

<!-- /lesson-part -->

<!-- lesson-part: measure-the-segment -->

The step from w to z has horizontal change −2 and vertical change 3. By the Pythagorean theorem the distance is **|z − w| = √13**. Reversing the order negates the step but leaves the length unchanged. For any two complex numbers subtraction takes exactly the two coordinate differences, so the same distance rule works.

![An arrow from three minus i to one plus two i passes through the midpoint at two plus one half i. Dashed legs measure two units across and three up.](complex-segment.svg)

[Open the full-size displacement](complex-segment.svg).

Start at w and take half the step. The midpoint is

**w + (z − w)/2 = (z + w)/2**.

Here that is (4 + i)/2 = **2 + i/2**. From w to this point the change is −1 + 1.5i. From there to z it is exactly the same. Taking half the length without keeping the direction would leave many possible points.

<!-- /lesson-part -->

<!-- lesson-part: try-it-connect-two-numbers -->

Let z = −2 + i and w = 2 + 4i. Find z + w, the conjugate of z and the step from z to w. Compute the distance and midpoint. Check the two half-steps.

<!-- /lesson-part -->

<!-- lesson-part: explain-connect-two-numbers -->

**Check your work.** The sum is **5i** and the reflection of z is **−2 − i**. The step is w − z = **4 + 3i**, of length √(16 + 9) = **5**. The midpoint is **2.5i**. Each half-step is 2 + 1.5i, first reaching 2.5i and then reaching 2 + 4i.

<!-- /lesson-part -->

<!-- lesson-part: parent-connect-two-numbers -->

**Parent bridge.** Ask which order of subtraction describes the trip. Compare where a step ends with the length of that step.

<!-- /lesson-part -->

<!-- lesson-part: standards-connect-two-numbers -->

Standards · [HSN-CN.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60) · [HSN-CN.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60)

<!-- /lesson-part -->
