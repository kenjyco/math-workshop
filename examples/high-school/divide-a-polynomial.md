# What is left over?

High school · Algebra · Division and the Remainder Theorem

## Divide and evaluate

<!-- lesson-part: divide-by-leading-terms -->

Divide **P(x) = x³ − 3x + 2** by **x − 2**. Write the missing term as 0x². To cancel x³, divide it by the leading x of the divisor. The first quotient term is **x²**. Multiply the entire divisor by it and subtract. Keep going the same way.

| Current amount | Quotient term | Product to subtract | Left over |
|---|---|---|---|
| x³ + 0x² − 3x + 2 | x² | x³ − 2x² | 2x² − 3x + 2 |
| 2x² − 3x + 2 | 2x | 2x² − 4x | x + 2 |
| x + 2 | 1 | x − 2 | 4 |

Subtracting x − 2 means subtract x **and add 2**. The remainder 4 has degree zero, below degree one. Collect the quotient terms to write

**P(x) = (x − 2)(x² + 2x + 1) + 4**.

Expanding verifies the identity for every x. Dividing both sides by x − 2 gives

**P(x)/(x − 2) = x² + 2x + 1 + 4/(x − 2)** for **x ≠ 2**.

For a different divisor, x² + 1, start with x³/x² = x. Subtract x(x² + 1) from P and obtain **−4x + 2**. Stop, since degree 1 is below degree 2. So **P(x)/(x² + 1) = x + (−4x + 2)/(x² + 1)**. The denominator is positive for all real x. Always check both the remainder degree and the multiplication identity.

<!-- /lesson-part -->

<!-- lesson-part: evaluate-the-remainder -->

For any polynomial P, division by **x − a** leaves a constant remainder r, possibly zero, because the divisor has degree one. The division identity is

**P(x) = (x − a)Q(x) + r**.

Now substitute x = a into the **multiplication identity**, where there is no denominator. This gives **P(a) = 0 × Q(a) + r = r**. That is the Remainder Theorem. Here P(2) = 8 − 6 + 2 = 4, as predicted. We never substituted 2 into P(x)/(x − 2).

- If P(a) = 0, the remainder is zero, so **x − a is a factor**.
- If x − a is a factor, then P(x) = (x − a)Q(x), which gives **P(a) = 0**.

Thus the test works both ways. Since P(−2) = −8 + 6 + 2 = 0, **x + 2** is a factor. Multiply (x + 2)(x² − 2x + 1) to confirm. Even with a zero remainder, **P(x)/(x + 2)** is undefined at x = −2.

<!-- /lesson-part -->

<!-- lesson-part: try-it-divide-a-polynomial -->

Divide S(x) = x³ + 2x − 5 by x + 1. Give the polynomial quotient and remainder. Show the multiplication check and state the restriction on the fraction S(x)/(x + 1). Check the remainder by evaluation. Is x − 1 a factor? Then divide S by x² + 2.

<!-- /lesson-part -->

<!-- lesson-part: explain-divide-a-polynomial -->

**Check your work.** Subtract x²(x + 1) to leave −x² + 2x − 5. Subtract (−x)(x + 1) to leave 3x − 5. Subtract 3(x + 1) to leave −8. The polynomial quotient is **x² − x + 3** and the remainder is **−8**.

Check **S(x) = (x + 1)(x² − x + 3) − 8**. Expanding gives x³ + 2x + 3 − 8. The fraction S(x)/(x + 1) equals **x² − x + 3 − 8/(x + 1)** for x ≠ −1. S(−1) = −1 − 2 − 5 = −8. Since S(1) = −2, x − 1 is not a factor. Finally **S(x) = x(x² + 2) − 5**, giving x − 5/(x² + 2) for every real input.

<!-- /lesson-part -->

<!-- lesson-part: parent-divide-a-polynomial -->

**Parent bridge.** Ask whether the expression being evaluated is the polynomial or a fraction with a denominator. This matters most at the very input used by the shortcut.

<!-- /lesson-part -->

<!-- lesson-part: standards-divide-a-polynomial -->

Standards · [HSA-APR.D.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65) · [HSA-APR.B.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->
