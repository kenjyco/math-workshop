# Can the irrational part disappear?

High school · Number and Quantity · Proof by contradiction

## Which operations stay rational

<!-- lesson-part: close-the-rationals -->

For 3/5 and −7/4 the sum is (12 − 35)/20 = −23/20 and the product is −21/20. Both are rational. **Closed** under an operation means that every pair of numbers in the set gives another number in the set.

To cover every pair, write them as a/b and c/d with integer numerators and denominators, b and d nonzero.

- Sum: (ad + bc)/(bd).
- Product: (ac)/(bd).

Each numerator is an integer and bd is a nonzero integer. Even before reducing the fractions this proves closure. Negating a fraction keeps it rational, so subtraction works too. The reciprocal b/a works only for a ≠ 0. This also gives division by a nonzero rational.

<!-- /lesson-part -->

<!-- lesson-part: undo-the-factor -->

Call the proposed fraction q. If **q = (3/5)√2**, then √2 = (5/3)q would be a product of rationals. That contradicts the irrationality of √2. The original product **must be irrational**.

The same contradiction works for any irrational x and rational r.

- If r + x were rational, subtracting r would recover x as a rational number.
- If rx were rational **and r ≠ 0**, dividing by r would recover x as a rational number.

At r = 0 the second argument breaks. The product is always 0, which is rational.

With **two irrationals** either outcome is possible. For instance √2 + (−√2) = 0, while √2 + √2 = 2√2 is irrational by the product argument. Similarly √2 × √2 = 2, while √2 × (1 + √2) = 2 + √2 is irrational by the sum argument. Both inputs in the last product are irrational, since adding 1 cannot make √2 rational.

<!-- /lesson-part -->

<!-- lesson-part: try-it-test-real-closure -->

Let t be irrational. Prove or refute each claim. Is 7 − t always irrational? Is (4/9)t always irrational? Is (t − 1)(t + 1) always irrational? A friend says (r − 2)t is irrational for every nonzero rational r because t = ((r − 2)t)/(r − 2). Identify the first unsafe step.

<!-- /lesson-part -->

<!-- lesson-part: explain-test-real-closure -->

**Check your work.** If 7 − t were a fraction f, then t = 7 − f would be rational. If (4/9)t were a fraction g, then t = (9/4)g would be rational. Both claims hold by contradiction. For the third claim, try t = √3. Both factors are irrational, but their product is t² + t − t − 1 = 3 − 1 = **2**. One counterexample refutes the claim.

The friend divides by r − 2. Even with r nonzero this divisor can vanish. Take **r = 2**. The product is then 0, and the proposed division is undefined.

<!-- /lesson-part -->

<!-- lesson-part: parent-test-real-closure -->

**Parent bridge.** Ask whether one example can prove an always claim and whether one example can disprove it. Use the zero factor to see the difference.

<!-- /lesson-part -->

<!-- lesson-part: standards-test-real-closure -->

Standards · [HSN-RN.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60)

<!-- /lesson-part -->
