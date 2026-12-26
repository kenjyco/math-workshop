# Two ways a candidate can fail

High school · Algebra · Solving with restrictions

## A candidate is not yet a solution

<!-- lesson-part: check-the-sign -->

In **√(x + 5) = x − 1**, the left side needs x ≥ −5. It is nonnegative wherever defined, so equality also requires **x ≥ 1**.

Squaring a true equality always gives another true equality. Square the whole right side.

1. x + 5 = (x − 1)² = x² − 2x + 1.
2. Move everything to one side. 0 = x² − 3x − 4.
3. Factor. **0 = (x − 4)(x + 1)**.

The candidates are 4 and −1. Check in the original equation.

| x | √(x + 5) | x − 1 | Decision |
|---|---|---|---|
| 4 | 3 | 3 | Keep |
| −1 | 2 | −2 | Reject |

The only solution is **4**. At −1 both sides are defined. They have opposite signs. Squaring made 2 and −2 look equal, introducing an **extraneous solution** to the original problem if we ignore its sign requirement. With x ≥ 1 retained, both sides are nonnegative and the squaring step is reversible.

<!-- /lesson-part -->

<!-- lesson-part: keep-exclusions -->

Start again with **x/(x − 2) = 2/(x − 2) + x − 3**. Write **x ≠ 2** beside every step. On that domain the factor x − 2 is nonzero. Multiplying each term by it gives

**x = 2 + (x − 2)(x − 3)**.

Subtract 2 from both sides. The left side is now x − 2. Subtract that whole quantity from both sides and look for the repeated factor.

1. x − 2 = (x − 2)(x − 3), with x ≠ 2.
2. 0 = (x − 2)(x − 3) − (x − 2), with x ≠ 2.
3. 0 = (x − 2)((x − 3) − 1), with x ≠ 2.
4. **0 = (x − 2)(x − 4)**, with **x ≠ 2**.

Why the 1 in step 3? We subtracted one copy of x − 2. A product of real numbers can be zero only if a factor is zero. If the first factor is nonzero, dividing by it forces the second to be zero.

The polynomial by itself gives two candidates, 2 and 4. Our restriction already rules out 2. At 2 both original denominators vanish. The fractions have no values, so there is no equality to test. At 4 the original sides are 4/2 and 2/2 + 4 − 3, both **2**. Keep **x = 4** only.

A second route is to subtract the fractions first. Their difference (x − 2)/(x − 2) equals 1 **only for x ≠ 2**. Solving 1 = x − 3 immediately gives 4. Clearing denominators was reversible on the allowed domain. Dropping the domain generated the false possibility.

<!-- /lesson-part -->

<!-- lesson-part: try-it-test-extraneous-roots -->

State the restrictions for each equation, then solve. Test every candidate in the original equation.

1. √(x + 6) = x
2. 3/(x + 1) = (x + 4)/(x + 1) − x + 4

Which rejection involves two defined numbers?

<!-- /lesson-part -->

<!-- lesson-part: explain-test-extraneous-roots -->

**Check your work.** The root requires x ≥ −6 and equality requires **x ≥ 0**. Squaring gives x² − x − 6 = (x − 3)(x + 2) = 0. At 3 both sides equal 3. At −2 the sides are 2 and −2, defined but unequal. Keep **3** only.

For the fractions require **x ≠ −1**. Multiply by x + 1 to get 3 = x + 4 + (4 − x)(x + 1). Subtract 3 to get 0 = (x + 1) + (4 − x)(x + 1). Factor to get 0 = (x + 1)(5 − x).

Reject −1 because both denominators vanish. At **5** the sides are 3/6 and 9/6 − 5 + 4, both 1/2. Keep **5** only.

<!-- /lesson-part -->

<!-- lesson-part: parent-test-extraneous-roots -->

**Parent bridge.** Ask whether a rejected candidate makes one side impossible to calculate or makes two calculated values different. Keeping the original equation visible helps with both checks.

<!-- /lesson-part -->

<!-- lesson-part: standards-test-extraneous-roots -->

Standards · [HSA-REI.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)

<!-- /lesson-part -->
