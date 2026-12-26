# Choosing one way back

High school · Advanced (+) · Functions · Inverse domains and logarithms

## Select a branch

<!-- lesson-part: choose-one-branch -->

The full graph has a vertex at (2,0). A horizontal line at height 4 crosses twice because f(0) = f(4) = 4. The full rule is not **one-to-one**. An inverse that returned both answers would fail to be a function.

![The two sides of the parabola meet the horizontal line at height four over zero and four. The right branch alone has only one point at this height.](choose-a-side.svg)

[Open the full-size branches](choose-a-side.svg).

Keep **2 ≤ x ≤ 5**. As x increases, x − 2 increases from 0 to 3 and its square increases strictly from 0 to 9. Every height in this range occurs once. This passes the **horizontal line test**.

| Input x | 2 | 3 | 4 | 5 |
|---|---|---|---|---|
| Output f(x) | 0 | 1 | 4 | 9 |

Read backward. An output of 9 came from 5, so **f⁻¹(9) = 5** on this branch. From the graph at height 4, trace to the right branch and down to read **f⁻¹(4) = 4**. At height 1 the answer is 3. The table samples a continuous interval. A missing table entry need not mean an impossible input.

Keep **−1 ≤ x ≤ 2** instead and the rule decreases strictly. It has the same range. The inverse at 4 now gives **0**. The branch choice matters.

<!-- /lesson-part -->

<!-- lesson-part: check-a-branch -->

For the right branch, solve y = (x − 2)² with x ≥ 2. Then **g(y) = 2 + √y** for 0 ≤ y ≤ 9. This sends the whole output interval back into [2,5].

* f(g(y)) = (2 + √y − 2)² = y.
* g(f(x)) = 2 + √((x − 2)²) = **2 + |x − 2|**. This equals x for x ≥ 2.

Extend f back to [−1,5] and the second check fails at x = 0. We get g(f(0)) = 4. The first check alone would miss the error.

For the left branch use **2 − √y**. Now 2 − |x − 2| = x for x ≤ 2. Both inverse graphs come from reflecting the selected graph across y = x, exchanging coordinates. The notation f⁻¹ means the rule that undoes f. A reciprocal 1/f(x) does something different.

<!-- /lesson-part -->

<!-- lesson-part: try-it-restrict-a-quadratic -->

For f(x) = (x + 1)² on [−5,3], keep the decreasing branch. Give its domain and range, find the inverse and verify both orders. Which input produced 6.25? Which input would the increasing branch give?

<!-- /lesson-part -->

<!-- lesson-part: explain-restrict-a-quadratic -->

**Check your work.** Keep **[−5,−1]** with range **[0,16]**. On this branch x + 1 ≤ 0, so x + 1 = −√y. The inverse is **g(y) = −1 − √y**.

- For 0 ≤ y ≤ 16, f(g(y)) = (−√y)² = y.
- For −5 ≤ x ≤ −1, |x + 1| = −(x + 1). Thus g(f(x)) = −1 − |x + 1| = −1 + (x + 1) = x.

Since √6.25 = 2.5, the decreasing branch gives −1 − 2.5 = **−3.5**. The increasing branch gives −1 + 2.5 = **1.5**.

<!-- /lesson-part -->

<!-- lesson-part: parent-restrict-a-quadratic -->

**Parent bridge.** Ask why one successful composition is insufficient. Have the learner point to the two possible inputs before selecting a side.

<!-- /lesson-part -->

<!-- lesson-part: standards-restrict-a-quadratic -->

Standards · [HSF-BF.B.4.c](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.B.4.d](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.B.4.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->

## Use inverse identities

<!-- lesson-part: cancel-the-exponential -->

For **b > 0 and b ≠ 1**, the exponential bˣ takes real inputs to positive outputs. It is strictly increasing for b > 1 or strictly decreasing for 0 < b < 1. Each positive value occurs exactly once. By definition log with base b returns the exponent producing its positive input.

Write L for the logarithm with base b. Then **L(bˣ) = x** for every real x, and **b^(L(u)) = u** only for u > 0. At b = 1 the output is always 1 and there is no unique exponent to return.

Solve **3^(2x − 1) = 17**. Take log₃ of both sides, giving 2x − 1 = log₃ 17. Thus

**x = (1 + log₃ 17)/2 ≈ 1.789**.

Check the exact result by substitution. The exponent becomes log₃ 17 and the power returns 17. The answer lies between 1.5 and 2 because 9 < 17 < 27. Replacing 17 with −17 would give no real solution.

<!-- /lesson-part -->

<!-- lesson-part: restore-a-log-input -->

Solve **log₂(x − 1) + log₂(x − 3) = 3**. Both inputs must be positive. Start with **x > 3**.

For positive u and v put m = log₂ u and n = log₂ v. Then uv = 2ᵐ · 2ⁿ = 2^(m + n). Applying log₂ proves **log₂(uv) = m + n**. Use this product rule to combine the two logarithms, then apply the inverse power.

1. log₂((x − 1)(x − 3)) = 3.
2. (x − 1)(x − 3) = 2³ = 8.
3. x² − 4x − 5 = 0, so (x − 5)(x + 1) = 0.

Only **x = 5** is allowed. Check log₂ 4 + log₂ 2 = 2 + 1 = 3. At −1 the product is positive, but the two separate inputs −2 and −4 make the original logarithms undefined over the reals.

<!-- /lesson-part -->

<!-- lesson-part: try-it-undo-an-exponent -->

Solve (1/2)^(x + 1) = 8 and log₃(x − 3) + log₃(x − 5) = 1. Give a domain check and verify each solution.

<!-- /lesson-part -->

<!-- lesson-part: explain-undo-an-exponent -->

**Check your work.** Since (1/2)⁻³ = 8, x + 1 = −3 and **x = −4**. All real exponents are allowed.

For the second equation both x − 3 and x − 5 must be positive, so require **x > 5**. The product rule gives (x − 3)(x − 5) = 3¹. Subtract 3 to get x² − 8x + 12 = (x − 6)(x − 2) = 0. At 2 the product is 3, but its factors are −1 and −3. Reject this candidate. At **x = 6**, log₃ 3 + log₃ 1 = 1 + 0 = 1.

<!-- /lesson-part -->

<!-- lesson-part: parent-undo-an-exponent -->

**Parent bridge.** Have the learner name the outside operation and what its inverse accepts. Check every proposed value in the unsimplified equation.

<!-- /lesson-part -->

<!-- lesson-part: standards-undo-an-exponent -->

Standards · [HSF-BF.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->
