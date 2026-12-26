# Choosing positions in a product

High school · Advanced (+) · Algebra · The Binomial Theorem

## Count the choices

<!-- lesson-part: count-the-positions -->

Write four factors **(x + y)(x + y)(x + y)(x + y)**. The distributive law takes either x or y from each factor. Choosing y in the first and third places gives yxyx, which simplifies to x²y². So does xxyy. Positions matter while we count choices, even though we can rearrange a product afterward.

![Six rows of four choices. Each row places two marked y choices in a different pair of positions.](six-choices.svg)

[Open the full-size choice rows](six-choices.svg).

The possible pairs are **12, 13, 14, 23, 24, 34**, with 13 meaning positions 1 and 3. There are six, so the middle term is **6x²y²**. Choosing no y gives x⁴ once and choosing four gives y⁴ once. One y can occupy any of four places. Three y choices leave one of four places for x. Thus

**(x + y)⁴ = x⁴ + 4x³y + 6x²y² + 4xy³ + y⁴**.

Check by taking x = y = 1. The coefficients sum to 16, the number of four-step choices when there are two options each time.

<!-- /lesson-part -->

<!-- lesson-part: build-pascal -->

Write **C(n,k)**, read “n choose k,” for the number of ways to choose k distinct positions from n without regard to order. There is one choice at either edge, k = 0 or k = n. For an interior entry, split on the last factor.

* Last choice x means all k choices of y came from the first n − 1 factors.
* Last choice y leaves k − 1 choices of y in those factors.

Hence **C(n,k) = C(n − 1,k) + C(n − 1,k − 1)**. Starting with a single 1 at row zero, this makes **Pascal’s triangle**.

![Rows zero through five. The two threes in row three feed the six in row four.](pascal-rows.svg)

[Open the full-size triangle](pascal-rows.svg).

For numbers x and y and a positive integer n, the **Binomial Theorem** gives (x + y)ⁿ by adding these terms for k = 0 through n.

**C(n,k) · x⁽ⁿ⁻ᵏ⁾ · yᵏ**.

Omit a factor with exponent zero, so the ends are xⁿ and yⁿ even when a base is zero. The choice argument proves the rule. Every product comes from one selection of positions, and grouping by k accounts for all of them. The positions are counted formally before any values are substituted.

<!-- /lesson-part -->

<!-- lesson-part: try-it-count-binomial-terms -->

Build row six from row five. Find the coefficient of x²y⁴ in (x + y)⁶. Explain the two contributions from the final choice and check the row sum.

<!-- /lesson-part -->

<!-- lesson-part: explain-count-binomial-terms -->

**Check your work.** Row six is **1, 6, 15, 20, 15, 6, 1**. Ending in x leaves four y choices among five positions, giving 5. Ending in y leaves three among five, giving 10. The coefficient is **5 + 10 = 15**. The row sum is 64 = 2⁶.

<!-- /lesson-part -->

<!-- lesson-part: parent-count-binomial-terms -->

**Parent bridge.** Ask the learner to point to one factor for each selection. Check that changing the order of making the same two position choices does not create a new row.

<!-- /lesson-part -->

<!-- lesson-part: standards-count-binomial-terms -->

Standards · [HSA-APR.C.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->

## Expand a scaled difference

<!-- lesson-part: use-a-row -->

Set x = 2t and y = −1. In row five use the entries **1, 5, 10, 10, 5, 1** in order. In the term with k choices of −1, the sign of the coefficient comes from (−1)ᵏ. The power of 2 is the same as the power of t.

| k | Product | Simplified |
|---|---|---|
| 0 | (2t)⁵ | 32t⁵ |
| 1 | 5(2t)⁴(−1) | −80t⁴ |
| 2 | 10(2t)³(−1)² | 80t³ |
| 3 | 10(2t)²(−1)³ | −40t² |
| 4 | 5(2t)(−1)⁴ | 10t |
| 5 | (−1)⁵ | −1 |

The full result is **32t⁵ − 80t⁴ + 80t³ − 40t² + 10t − 1**. Alternating the row signs alone would start with t⁵, losing five factors of 2.

<!-- /lesson-part -->

<!-- lesson-part: check-a-coefficient -->

To find just the t² term, choose two factors to supply 2t. There are 5 · 4 ordered ways to pick two distinct positions. Each pair has been counted twice, so there are **10** possible pairs. The other three factors supply −1. The coefficient is **10 · 2² · (−1)³ = −40**.

At t = 1 the original power is 1⁵. The expansion gives 32 − 80 + 80 − 40 + 10 − 1 = **1**. This is a useful check for errors. Agreement at one input alone would not prove a polynomial identity.

<!-- /lesson-part -->

<!-- lesson-part: try-it-expand-a-signed-power -->

Expand (u − 3)⁴. Explain the coefficient of u and check the result at u = 2.

<!-- /lesson-part -->

<!-- lesson-part: explain-expand-a-signed-power -->

**Check your work.** Use row four to get **u⁴ − 12u³ + 54u² − 108u + 81**. One u can appear in any of four positions. The other three choices give (−3)³, so its coefficient is 4(−27) = **−108**. At u = 2 the expansion gives 16 − 96 + 216 − 216 + 81 = 1, agreeing with (−1)⁴.

<!-- /lesson-part -->

<!-- lesson-part: parent-expand-a-signed-power -->

**Parent bridge.** Ask why even powers of −1 give positive coefficients here. Could the term itself be negative if t is negative? For example, try 80t³ at t = −1. Check the exponent of 2 in the original example.

<!-- /lesson-part -->

<!-- lesson-part: standards-expand-a-signed-power -->

Standards · [HSA-APR.C.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->
