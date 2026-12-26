# A square on one side

High school · Algebra · Completing the square

## The term needed for a square

<!-- lesson-part: build-a-perfect-square -->

For positive x, draw a square of side x and two strips measuring x by 3. The area is **x² + 6x**. Fit the strips along adjacent sides. To finish a square of side x + 3, add a corner of area **3² = 9**.

![A square of side x and two strips of width three leave a three-by-three corner. Completing it gives a square of side x plus three.](missing-corner.svg)

[Open the full-size square](missing-corner.svg).

Keep the equation balanced. Add 9 to **both sides**.

1. x² + 6x + 9 = 7 + 9.
2. (x + 3)² = 16.
3. x + 3 = 4 or x + 3 = −4.
4. **x = 1 or x = −7**.

The second root cannot be a side length, but the problem asks for numbers. Expanding (x + 3)² proves the equality for negative x too. Check 1 + 6 = 7 and 49 − 42 = 7.

For any real p, **x² + px + (p/2)² = (x + p/2)²**. With p = 5 the term to add is 25/4. Halve the coefficient before squaring.

<!-- /lesson-part -->

<!-- lesson-part: derive-the-formula -->

Let **ax² + bx + c = 0**, where a, b, c are real and **a ≠ 0**. Divide every term by a and subtract c/a from both sides.

**x² + (b/a)x = −c/a.**

The coefficient of x is now b/a. Half of it is b/(2a), so add its square, b²/(4a²), to both sides. On the left this completes the square. On the right, multiply the numerator and denominator of −c/a by 4a to get the common denominator 4a².

**−c/a + b²/(4a²) = −4ac/(4a²) + b²/(4a²).**

The equation is now

**(x + b/(2a))² = (b² − 4ac)/(4a²)**.

Multiply by 4a², which is nonzero. This gives **(2ax + b)² = b² − 4ac**. Check by expanding. The left side is 4a²x² + 4abx + b². Removing b² from both sides and dividing by 4a returns the original equation after adding c.

Now take both possible roots of the right side, subtract b and divide by 2a. The **quadratic formula** is

**x = (−b ± √(b² − 4ac))/(2a)**.

The symbol ± means take the plus and minus cases. The entire numerator is divided by 2a. When the radicand is zero, the two cases agree. When it is negative the square roots involve i. All the algebraic steps are reversible and we included every possible square root. No step assumes a > 0.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-a-quadratic-formula -->

Solve 2x² − 14x + 14 = 0 by dividing first and completing the square. Use the formula on −2x² + 14x − 14 = 0 and explain why both methods give the same pair.

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-a-quadratic-formula -->

**Check your work.** Divide by 2 and subtract 7 to get x² − 7x = −7. Half of −7 is −7/2. Add 49/4 to both sides. Then **(x − 7/2)² = −28/4 + 49/4 = 21/4**. Taking both square roots gives x − 7/2 = ±√21/2, so **x = (7 ± √21)/2**.

For the second equation, a = −2, b = 14 and c = −14. The number under the square root is 196 − 4(−2)(−14) = 84. Since 84 = 4 × 21, the formula gives (−14 ± 2√21)/(−4). The signs exchange places but give the same pair. Multiplying the original equation by −1 preserves exactly its solutions.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-a-quadratic-formula -->

**Parent bridge.** Ask why half the middle coefficient is the side of the missing corner. Keep both square roots and test what would happen if the leading coefficient were zero.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-a-quadratic-formula -->

Standards · [HSA-REI.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65) · [HSA-REI.B.4.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65) · [HSA-REI.B.4.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)

<!-- /lesson-part -->
