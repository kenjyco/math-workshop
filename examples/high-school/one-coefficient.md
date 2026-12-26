# A coefficient that can change sign

High school · Algebra · Equivalence and order

## A reversible solution

<!-- lesson-part: justify-the-equation -->

Suppose a real number x solves the original equation. Then these statements must hold.

| Equality | Reason |
|---|---|
| 3x − 6 = x + 8 | Distribute the 3. |
| 2x − 6 = 8 | Subtract the same x from each side. |
| 2x = 14 | Add 6 to both sides. |
| x = 7 | Divide both sides by the nonzero number 2. |

So **only 7 could work**. Check that it does. Both sides equal 15. Each step is also reversible. Multiply by 2, subtract 6, add x and regroup to recover the original statement. These equations have exactly the same solutions.

Contrast multiplying x = 7 by zero. This gives 0 = 0, which is true whenever x = 7 but also true when x = 8. The implication goes only one way. We have introduced extra solutions.

Replace 3 by a fixed but unspecified real number a. From **a(x − 2) = x + 8** distribute, subtract x and add 2a. Collect x to obtain **(a − 1)x = 8 + 2a**.

- If a ≠ 1, divide by a − 1. The only solution is **x = (8 + 2a)/(a − 1)**. Multiplication by a − 1 takes it back through the same reversible steps.
- If a = 1, the equation is 0x = 10, impossible. There is **no solution**. If the right side of the original equation had been x − 2 instead, a = 1 would give 0x = 0 and **every real x** would work.

It is the entire coefficient a − 1 that must be tested. At a = 0 the solution is −8, and substitution gives 0 = 0.

<!-- /lesson-part -->

<!-- lesson-part: split-the-signs -->

Solve **kx + 3 < 7** for x, where k is a real parameter. Subtract 3 to obtain **kx < 4**. Which values of x make that true?

- For **k > 0**, dividing preserves order. Keep x < 4/k.
- For **k < 0**, dividing reverses order. Keep x > 4/k.
- For **k = 0**, test 0 < 4. It is true for **all real x**.

Why reverse? If u < v then v − u is positive. Multiplying this gap by a negative k gives kv − ku < 0, so kv < ku. Division by a negative uses a negative reciprocal and has the same effect.

![For k equal to two a left ray stops before two. For negative two a right ray starts beyond negative two. At zero the full line is marked.](parameter-rays.svg)

[Open the full-size solution sets](parameter-rays.svg).

Try k = −2. The solution is **x > −2**. At x = 0 the original inequality gives 3 < 7. At x = −3 it gives 9 < 7, false. The endpoint x = −2 gives equality, so leave the circle open.

<!-- /lesson-part -->

<!-- lesson-part: try-it-check-a-parameter -->

Solve (b + 2)x = b + 2 and (b + 2)x ≥ 6 for all real b. Explain why dividing immediately could lose a case. Check the inequality for b = −5.

<!-- /lesson-part -->

<!-- lesson-part: explain-check-a-parameter -->

**Check your work.** The factor b + 2 vanishes at b = −2. For b ≠ −2 the equation gives **x = 1**. At b = −2 both sides vanish and **all real x** work. For b > −2 the factor is positive, so the inequality gives **x ≥ 6/(b + 2)**. For b < −2 dividing by the negative factor reverses the comparison, giving **x ≤ 6/(b + 2)**. At b = −2 it says 0 ≥ 6, so **no x** works. Immediate division would be undefined there. At b = −5 the inequality is −3x ≥ 6, giving x ≤ −2. At x = −2 the left side is 6, so include the endpoint. At −3 it is 9, which works. At −1 it is 3, which fails.

<!-- /lesson-part -->

<!-- lesson-part: parent-check-a-parameter -->

**Parent bridge.** Ask your learner to name the divisor and find exactly when it is zero. For an inequality, choose one value on each side of the boundary to check the direction.

<!-- /lesson-part -->

<!-- lesson-part: standards-check-a-parameter -->

Standards · [HSA-REI.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65) · [HSA-REI.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)

<!-- /lesson-part -->
