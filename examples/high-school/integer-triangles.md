# Making right triangles with integers

High school · Algebra · Polynomial identities

## A pattern guaranteed by algebra

<!-- lesson-part: prove-the-identity -->

For m = 3, n = 2 the lengths are **5, 12 and 13**. Indeed 25 + 144 = 169. To test the rule in general, ask whether

**(m² − n²)² + (2mn)² = (m² + n²)²**.

Expand the left side by distribution. There are two negative cross products, each −m²n². The result is

**m⁴ − 2m²n² + n⁴ + 4m²n² = m⁴ + 2m²n² + n⁴**.

On the right the two cross products are positive, giving exactly m⁴ + 2m²n² + n⁴. This proves an **identity**, true for every pair of real inputs. Omitting the two cross products would change both expansions. A numerical example alone cannot prove this general claim.

<!-- /lesson-part -->

<!-- lesson-part: build-a-triple -->

If m and n are positive integers with m > n, all three outputs are positive integers. Build perpendicular legs of lengths a = m² − n² and b = 2mn. Their hypotenuse has length √(a² + b²). By the identity this is **m² + n²**, the positive square root.

![A right triangle with legs five and twelve and longest side thirteen. The two input numbers are three and two.](integer-triangle.svg)

[Open the full-size triangle](integer-triangle.svg).

For m = 4, n = 1 the result is **15, 8, 17**. Check 225 + 64 = 289. Any such integer lengths form a **Pythagorean triple**. This construction can give multiples too. At m = n the identity still holds but one leg vanishes, so it no longer gives a triangle.

<!-- /lesson-part -->

<!-- lesson-part: try-it-generate-right-triangles -->

Generate a triple with m = 5 and n = 3. Check it and find a common factor of the three lengths. Then prove (u + v)² − (u − v)² = 4uv and use it to calculate 53² − 47² without computing either square.

<!-- /lesson-part -->

<!-- lesson-part: explain-generate-right-triangles -->

**Check your work.** The lengths are **16, 30, 34**. Check 256 + 900 = 1156. Each is twice the corresponding length of an 8, 15, 17 triangle. Expand both squares. The u² and v² terms cancel and 2uv − (−2uv) = **4uv**.

We need u + v = 53 and u − v = 47. Adding gives 2u = 100, so the midpoint is u = 50. Subtracting gives 2v = 6, so the half-gap is v = 3. Then 53² − 47² = 4 × 50 × 3 = **600**.

<!-- /lesson-part -->

<!-- lesson-part: parent-generate-right-triangles -->

**Parent bridge.** Ask whether equality of the two expressions still holds when one length is zero. That separates the algebra from the condition for drawing a triangle.

<!-- /lesson-part -->

<!-- lesson-part: standards-generate-right-triangles -->

Standards · [HSA-APR.C.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->
