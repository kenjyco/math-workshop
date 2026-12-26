# Recover a sensor reading

High school · Functions · Inverse rules

## Undoing a scaled cube

<!-- lesson-part: recover-an-input -->

Solve **2x³ + 1 = −5.75**. Subtract 1 to get 2x³ = −6.75, divide by 2 to get x³ = −3.375, then take the cube root. The position is **−1.5 cm**. Check 2(−1.5)³ + 1 = −6.75 + 1 = −5.75. A negative position lies on the negative side of the origin.

For an arbitrary permitted signal c the same reversible steps give

**x³ = (c − 1)/2**, so **f⁻¹(c) = ∛((c − 1)/2)**.

The symbol f⁻¹ names the **inverse function**. It takes a signal and returns a position. It does not mean 1/f. For instance f⁻¹(1) = 0 because f(0) = 1, whereas 1/f(1) = 1/3.

Why just one answer? Cubing is strictly increasing on the reals. For u < v the difference v³ − u³ equals (v − u)(v² + uv + u²). The second factor is (v + u/2)² + 3u²/4, positive unless both numbers vanish. So the difference is positive. Multiplying by 2 and adding 1 keep this order.

<!-- /lesson-part -->

<!-- lesson-part: reverse-the-domain -->

At the endpoints f(−2) = −15 and f(2) = 17. Every signal from −15 through 17 gives a cube root from −2 through 2 by the reverse formula. No two positions give the same signal. A function with that property is **one-to-one**.

| Rule | Domain | Range |
|---|---|---|
| f | positions −2 through 2 | signals −15 through 17 |
| f⁻¹ | signals −15 through 17 | positions −2 through 2 |

A signal of 55 would give ∛27 = 3 if we ignored the limits. Three centimeters is outside calibration, so the inverse **as defined here** gives no position for 55.

Compare a rule s(x) = x² on the same position interval. A reading of 1 could come from −1 or 1. The reading alone cannot identify the position, so there is no inverse function recovering every original input.

<!-- /lesson-part -->

<!-- lesson-part: try-it-undo-a-cubic -->

A second sensor uses g(x) = 3x³ − 2 on −1 ≤ x ≤ 2. Find the position for signal 22. Write the inverse formula and both sets of permitted inputs. A friend says −26 is a valid signal because its reverse formula gives a real number. Decide. Could a sensor using q(x) = (x − 1)² recover every real input? Give a pair of positions to support your answer.

<!-- /lesson-part -->

<!-- lesson-part: explain-undo-a-cubic -->

**Check your work.** Solve 3x³ − 2 = 22 to obtain x³ = 8 and **x = 2**. For general c use **g⁻¹(c) = ∛((c + 2)/3)**. The original domain is [−1, 2]. As x increases, so does its cube. The smallest signal is 3(−1)³ − 2 = −5 and the largest is 3 × 8 − 2 = 22. The inverse domain is **[−5, 22]**. The proposed signal −26 would require x = −2, below the permitted position, so reject it. The last sensor cannot recover every input. Positions 0 and 2 lie one unit on either side of 1. Their signals are (−1)² and 1², both equal to 1, so one signal would require two answers.

<!-- /lesson-part -->

<!-- lesson-part: parent-undo-a-cubic -->

**Parent bridge.** Ask which quantity goes into each rule and which comes out. Read the superscript as “inverse” and test the distinction with a numerical example.

<!-- /lesson-part -->

<!-- lesson-part: standards-undo-a-cubic -->

Standards · [HSF-BF.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.B.4.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->
