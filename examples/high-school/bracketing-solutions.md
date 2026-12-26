# Read the input where outputs agree

High school · Algebra · Graphs and successive approximations

## Compare outputs at the same input

<!-- lesson-part: respect-a-break -->

The width in meters is **f(x) = 2/x** for area 2 and **g(x) = x** for a square. Their graphs meet at an input u precisely when **f(u) = g(u)**.

Why does this work for any two functions? At a shared point (u, v), both functions must be defined at u and both outputs equal v. Conversely, if u solves the equation, the point (u, f(u)) belongs to both graphs. The solution is the **input**, even when the output is a different number.

![A dashed line y equals x meets the two separate branches of y equals two over x near negative 1.41 and positive 1.41. Neither branch touches the vertical axis.](two-branches.svg)

[Open the full-size intersection graph](two-branches.svg).

Track the gap **f(x) − g(x)**. With no break, a change of sign brackets at least one zero because a continuous curve must pass through zero to switch sides. Try closer inputs, keeping opposite signs.

x | 1 | 2 | 1.4 | 1.5 | 1.414 | 1.415
---|---|---|---|---|---|---
Gap, rounded | 1 | −1 | 0.029 | −0.167 | 0.00043 | −0.00157

So the positive solution lies between 1.414 and 1.415. Negating x negates both outputs, giving another between −1.415 and −1.414. Indeed, for x ≠ 0, multiplying by x gives x² = 2. Only the positive length, **√2 m**, works for the tray. A 1.41 m side gives only 1.9881 m². If at least 2 m² is required in whole centimeters, choose **142 cm**.

Beware of the gap near zero. The difference at −0.1 is −19.9 and at 0.1 it is 19.9. The sign changes because **2/x is undefined at zero**. There is no solution in that interval.

<!-- /lesson-part -->

<!-- lesson-part: narrow-a-crossing -->

**A corner and a parabola.** Solve |x| = 3 − x². On x ≥ 0 the left side increases and the right side decreases. The gap |x| − (3 − x²) is −1 at 1 and 3 at 2. At 1.30 it is −0.01 and at 1.31 it is 0.0261. There is just one crossing on this half. Both graphs are symmetric about the vertical axis, so the two answers to the nearest tenth are **−1.3 and 1.3**.

**An exponential and a logarithm.** Solve 2^(−x) = log₂(x). Work only on **x > 0**. On this domain the first curve falls continuously and the second rises continuously. Use ln(x)/ln(2) for the second output.

x | 2^(−x) | log₂(x)
---|---|---
1 | 0.5 | 0
2 | 0.25 | 1
1.31 | 0.40332 | 0.38957
1.33 | 0.39777 | 0.41143

The last two rows bracket the only solution. At 1.32 the outputs are about 0.400535 and 0.400538. Close readings alone do not establish equality.

To justify rounding to hundredths, subtract the second output from the first. At 1.319 the gap is about 0.00137. At 1.321 it is about −0.00137. Every input between those bounds rounds to **1.32**. That is our estimate of x. The height is near 0.40.

<!-- /lesson-part -->

<!-- lesson-part: try-it-bracket-an-intersection -->

Use a table to bracket all solutions to 7/x = x between neighboring hundredths. Which solution could represent a length? Explain why looking only for opposite signs would miss a solution of (x − 3)² = 0.

<!-- /lesson-part -->

<!-- lesson-part: explain-bracket-an-intersection -->

**Check your work.** For x ≠ 0 the gap is 7/x − x = (7 − x²)/x. Start on the positive side, where the sign is the sign of the numerator.

| x | x² | 7 − x² | Sign of gap |
|---|---|---|---|
| 2.64 | 6.9696 | 0.0304 | Positive |
| 2.65 | 7.0225 | −0.0225 | Negative |

One bracket runs from 2.64 to 2.65. Negating the input negates the gap, so the other runs from −2.65 to −2.64. Multiplication by x for x ≠ 0 gives x² = 7, so these are the only two solutions. Only **√7** can be a length.

The square (x − 3)² touches zero at **3** but is positive on both sides.

<!-- /lesson-part -->

<!-- lesson-part: parent-bracket-an-intersection -->

**Parent bridge.** Ask which coordinate answers the equation. Which graph contains the origin? Ask why the graphs cannot share a point at x = 0.

<!-- /lesson-part -->

<!-- lesson-part: standards-bracket-an-intersection -->

Standards · [HSA-REI.D.11](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66)

<!-- /lesson-part -->
