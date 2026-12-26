# One row for every term

High school · Algebra · Polynomial arithmetic

## Collect only matching powers

<!-- lesson-part: match-like-powers -->

A polynomial in x is a finite sum of terms with coefficients multiplying **nonnegative integer powers** of x. We allow a constant term and the zero polynomial. Here the coefficients are real numbers. The **degree** of a nonzero polynomial is the highest power with a nonzero coefficient after collecting terms.

Write P = 2x² + 0x − 3 and Q = 0x² + x − 4. Use the columns for x², x and the constant.

| Row | x² | x | Constant |
|---|---|---|---|
| P | 2 | 0 | −3 |
| Q | 0 | 1 | −4 |
| P + Q | 2 | 1 | −7 |
| P − Q | 2 | −1 | 1 |

So **P + Q = 2x² + x − 7** and **P − Q = 2x² − x + 1**. The last entry uses −3 − (−4) = 1. The term 2x² cannot combine with x by adding coefficients. At x = 2 their sum is 10, while 3x³ would be 24. Adding exponents is a rule for multiplying powers, not adding them.

<!-- /lesson-part -->

<!-- lesson-part: multiply-every-term -->

For **P × Q**, each term of P multiplies every term of Q. The zero row contributes nothing, so the product grid needs just two rows. The cells record signed products, regardless of their drawn size.

![The row labels are 2x squared and negative 3. The columns are x and negative 4. The four products are 2x cubed, negative 8x squared, negative 3x and 12.](product-cells.svg)

[Open the full-size product grid](product-cells.svg).

Sum the four entries to get **2x³ − 8x² − 3x + 12**. Each factor here is a **binomial**, an expression with two terms. You may know the four pairings as **FOIL**. Multiply the first terms, the outer terms, the inner terms and the last terms. A grid also works when a factor has three or more terms. Check at x = 2. P(2) = 5 and Q(2) = −2. The product is −10 and the expansion gives 16 − 32 − 6 + 12 = −10.

Why are polynomials **closed** under these three operations, like integers? Addition and subtraction combine finite lists of coefficients at the same powers. Multiplication makes finitely many products, with exponent m + n for nonnegative integers m and n. That sum is another nonnegative integer. In all cases collecting the results leaves a polynomial. Division can leave the set. For instance 1/x has exponent −1 and is undefined at zero.

<!-- /lesson-part -->

<!-- lesson-part: try-it-calculate-with-polynomials -->

For A = x² + 2x − 1 and B = x − 2 find A + B, A − B and AB. State each degree and check the product at x = 3. Which products contribute to the x² coefficient and what is their sum?

<!-- /lesson-part -->

<!-- lesson-part: explain-calculate-with-polynomials -->

**Check your work.** The sum is **x² + 3x − 3** and the difference is **x² + x + 1**, both degree 2. Multiplication gives x³ − 2x² + 2x² − 4x − x + 2. The two x² coefficients add to zero. The product is **x³ − 5x + 2**, degree 3. At 3 it gives 27 − 15 + 2 = 14, matching 14 × 1.

<!-- /lesson-part -->

<!-- lesson-part: parent-calculate-with-polynomials -->

**Parent bridge.** Ask for the row and column that made a particular product. Then contrast making a product with adding two entries in a single degree column.

<!-- /lesson-part -->

<!-- lesson-part: standards-calculate-with-polynomials -->

Standards · [HSA-APR.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->
