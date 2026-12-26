# Keeping the original restrictions

High school · Advanced (+) · Algebra · Rational expressions

## Operate on polynomial fractions

<!-- lesson-part: combine-fractions -->

A **rational expression** is a polynomial divided by a polynomial that is not identically zero. Like a numerical fraction, it needs a nonzero denominator. For **F = (x + 1)/(x − 2)** exclude 2. For **G = (x − 2)/(x + 3)** exclude −3. Combining them requires both exclusions.

Use the common denominator D = (x − 2)(x + 3). Multiply the first fraction above and below by x + 3, and the second by x − 2. On the allowed domain each multiplier over itself is 1.

* F has numerator (x + 1)(x + 3) = x² + 4x + 3 over D.
* G has numerator (x − 2)² = x² − 4x + 4 over D.

Adding gives **F + G = (2x² + 7)/D**. Subtract the entire second numerator for **F − G = (8x − 1)/D**. The −4x in the second numerator contributes +4x when subtracted.

At x = 0, F = −1/2 and G = −2/3. The sum is −7/6 and the difference 1/6. The new expressions give 7/(−6) and −1/(−6), matching both.

<!-- /lesson-part -->

<!-- lesson-part: divide-by-a-fraction -->

In **FG**, the numerator (x + 1)(x − 2) and denominator (x − 2)(x + 3) share a factor x − 2. Cancel to get **(x + 1)/(x + 3)** with **x ≠ 2, −3**. The shorter rule alone accepts 2, but the original F did not.

For **G/F**, first exclude any zero of F too. That removes −1. Multiply G by the reciprocal of F.

**G/F = [(x − 2)/(x + 3)] · [(x − 2)/(x + 1)]**

The answer is **(x − 2)²/[(x + 3)(x + 1)]**, with **x ≠ −3, −1, 2**. At zero the quotient is 4/3. Multiplying by F(0) gives −2/3, as required.

Why does the fraction system stay **closed**? For polynomial fractions A/B and C/D, addition and subtraction give (AD ± BC)/(BD), multiplication gives AC/(BD) and division gives AD/(BC). Products, sums and differences of polynomials are polynomials. Products of nonzero polynomials are nonzero polynomials because their leading coefficients multiply. Division requires C to be a nonzero polynomial. Dividing by an expression identically zero is never permitted.

These are the same operations used for rational numbers, now with polynomials. When evaluating, exclude individual zeros of all original denominators and of a divisor, even when a factor later cancels.

<!-- /lesson-part -->

<!-- lesson-part: try-it-combine-rational-expressions -->

For F = x/(x + 1) and G = 2/(x − 1), compute F + G, F − G, FG and G/F. List all restrictions and check the quotient at x = 2.

<!-- /lesson-part -->

<!-- lesson-part: explain-combine-rational-expressions -->

**Check your work.** Exclude −1 and 1 in all four operations. Over the common denominator D = (x + 1)(x − 1), the numerators for F and G are x(x − 1) and 2(x + 1).

- Add to get **F + G = (x² + x + 2)/D**.
- Use x² − x − (2x + 2) for the difference of the numerators to get **F − G = (x² − 3x − 2)/D**.
- Multiply the original numerators and denominators to get **FG = 2x/D**.

For G/F also exclude 0 because F vanishes there. Multiply G by (x + 1)/x to get **2(x + 1)/[x(x − 1)]**. Keep −1 excluded even though the final denominator accepts it. At 2, dividing 2 by 2/3 gives **3** as the rule predicts.

<!-- /lesson-part -->

<!-- lesson-part: parent-combine-rational-expressions -->

**Parent bridge.** Ask the learner to list forbidden inputs before doing any algebra. After cancellation, try each forbidden input in the original question.

<!-- /lesson-part -->

<!-- lesson-part: standards-combine-rational-expressions -->

Standards · [HSA-APR.D.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)

<!-- /lesson-part -->
