# A finite geometric series

High school · Algebra · Comparing payments on one date

## Count the remaining periods

<!-- lesson-part: align-payment-dates -->

Write **r = 1.01** for the monthly factor. Without payments, 1,000 credits become 1000r⁴ by month 4. The first payment cuts the balance by P at month 1. A month later that cut has become rP because we also avoided the increase on P. At month 4 its effect is r³P.

![Four dates in columns. The first payment has three growth intervals left, then two, then one. The fourth has none.](payment-dates.svg)

[Open the full-size payment timeline](payment-dates.svg).

Check by following the balance. After the first payment it is 1000r − P. After the second it is r(1000r − P) − P = 1000r² − rP − P. Each update multiplies all prior terms by r before subtracting the new payment.

After four payments the balance must be zero. So **1000r⁴ = P(r³ + r² + r + 1)**. The last payment counts exactly once, with factor 1. There are four payments even though the highest payment exponent is three.

<!-- /lesson-part -->

<!-- lesson-part: subtract-a-shift -->

A **geometric series** adds terms with a common multiplier. Start with the four-term sum in increasing powers. Multiplying by r shifts each term one place.

Power | 0 | 1 | 2 | 3 | 4
---|---|---|---|---|---
S | 1 | r | r² | r³ | 0
rS | 0 | r | r² | r³ | r⁴
S − rS | 1 | 0 | 0 | 0 | −r⁴

For **n terms** starting at a, the last is a · r^(n − 1). In rS the first is ar and the last is arⁿ. Each power from 1 through n − 1 cancels in the subtraction, so (1 − r)S = a − arⁿ. For any positive integer n and **r ≠ 1**,

**S = a(1 − rⁿ)/(1 − r)**.

For r = 1 the division fails, but the sum is simply **na**. With no growth the four payments would be 250 each.

For the actual payment factor sum take a = 1 and r = 1.01. Then S = (1 − 1.01⁴)/(1 − 1.01) = 4.060401. The payment is

**P = 1000 · 1.01⁴ / 4.060401 ≈ 256.281094 credits**.

That is a little above 250, as expected. Check with the month-by-month rule. Using only 256.28 each month and carrying the balance unrounded gives 753.72, 504.9772, 253.746972 and finally 0.00444172 credits. Even this small leftover shows why the exact expression matters. If the first three payments are 256.28, add that leftover to the last payment to clear the balance exactly.

<!-- /lesson-part -->

<!-- lesson-part: try-it-sum-a-payment-stream -->

Deposit 50 credits at each month end for three months. The balance starts at zero and grows 2% at each month end, before any deposit due then. Find its value immediately after deposit three by a sum and a month-by-month check. What if the three deposits occur at the starts of those months instead, keeping the same final date?

<!-- /lesson-part -->

<!-- lesson-part: explain-sum-a-payment-stream -->

**Check your work.** The three deposits have two, one and zero increases left. The sum is 50(1 − 1.02³)/(1 − 1.02) = **153.02 credits**. Starting from zero, the balances are 50, 101 and 153.02. Paying at each start gives every term one more increase. The final value becomes 1.02 · 153.02 = **156.0804 credits**.

<!-- /lesson-part -->

<!-- lesson-part: parent-sum-a-payment-stream -->

**Parent bridge.** Trace just the first and last payments. Ask how many times each affects a later increase before adding the middle terms.

<!-- /lesson-part -->

<!-- lesson-part: standards-sum-a-payment-stream -->

Standards · [HSA-SSE.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->
