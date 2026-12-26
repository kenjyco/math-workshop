# An exponent that reaches a target

High school · Functions · Logarithms in growth models

## Name the missing exponent

<!-- lesson-part: define-a-logarithm -->

Let t be minutes since the test started. With a doubling time of two minutes the predicted size in MB is **5 · 2^(t/2)**. We treat file size as continuous on this scale and ignore storage limits until we reach the target.

Set 5 · 2^(t/2) = 30. Dividing by 5 leaves **2^(t/2) = 6**. The number of doublings is between two and three because 4 < 6 < 8.

For b > 0 with b ≠ 1 and u > 0, **log_b(u)** means the unique exponent z for which bᶻ = u. For instance log₂(8) = 3. For b above 1 the powers rise continuously through all positive values. For 0 < b < 1 they fall through them instead.

Thus **t/2 = log₂(6)** and **t = 2 log₂(6)** minutes exactly. Use a calculator with a base entry or type 2 × ln(6) ÷ ln(2). The result is about **5.17 minutes**. At minute 5 the prediction is 20√2 ≈ 28.28 MB, and at minute 6 it is 40 MB. The first flag should come at **minute 6**.

<!-- /lesson-part -->

<!-- lesson-part: compare-log-bases -->

On calculators **log** usually means base 10, and **ln** uses the number e ≈ 2.71828. Use the eˣ key for powers of e. Check your keys with log(100) = 2 and ln(e) = 1.

For a positive starting size a and target d, solve **a · b^(ct) = d** by dividing by a, naming the exponent and dividing by its nonzero coefficient c.

**t = log_b(d/a) ÷ c**

For a calculator without a base key use log_b(u) = ln(u)/ln(b). To see why, write b = e^(ln b). Then bᶻ = e^(z ln b), so bᶻ = u exactly when z ln b = ln u.

Test three different growth rules for the file. Each must reach six times its starting size. The exponent coefficients below assume minutes.

Size in MB | Exact minutes | Calculator entry | Minutes, rounded
---|---|---|---
5 · 2^(t/2) | 2 log₂(6) | 2 × ln(6) ÷ ln(2) | 5.17
5 · 10^(t/4) | 4 log₁₀(6) | 4 × log(6) | 3.11
5 · e^(0.3t) | ln(6)/0.3 | ln(6) ÷ 0.3 | 5.97

![The base-two curve reaches 30 MB just after minute five. A vertical guide meets the time axis between five and six.](log-time.svg)

[Open the full-size threshold graph](log-time.svg).

The rounded times give about 30.001, 29.955 and 29.977 MB. Slight misses are expected. Use the **unrounded** times and increasing curves to predict first flags at **6, 4 and 6 minutes**. The base alone cannot tell us which file grows faster. Compare the complete rules with actual readings before choosing one.

Check the domain too. A nonpositive target is impossible here. If c = 0, the size stays at a, so every time works for d = a and none for a different target. A negative crossing time lies outside this test.

<!-- /lesson-part -->

<!-- lesson-part: try-it-recover-a-growth-time -->

A compression model gives 40 · e^(−0.4t) MB at minute t. Solve for 10 MB exactly and to two decimal places. At what first whole minute will the reading be at most 10 MB? Check the adjacent readings.

<!-- /lesson-part -->

<!-- lesson-part: explain-recover-a-growth-time -->

**Check your work.** Divide by 40 to get e^(−0.4t) = 0.25. Thus **t = ln(0.25)/(−0.4) ≈ 3.47 minutes**. Both numerator and denominator are negative. At minute 3 the size is about 12.05 MB and at minute 4 about 8.08 MB. The decreasing size first passes the whole-minute test at **4**.

<!-- /lesson-part -->

<!-- lesson-part: parent-recover-a-growth-time -->

**Parent bridge.** Ask which quantity is a number of doublings and which is a time. Compare the first eligible reading with rounding to the nearest minute.

<!-- /lesson-part -->

<!-- lesson-part: standards-recover-a-growth-time -->

Standards · [HSF-LE.A.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->
