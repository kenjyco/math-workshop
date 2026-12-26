# A crossing that stays put

High school · Algebra · Graphs and elimination

## An equation in a system

<!-- lesson-part: read-a-solution-set -->

The graph of an equation consists of **all and only the ordered pairs that make it true**. For A, each real x gives y = 4 − x. The line passes through (0, 4) and (4, 0). The point (6, −2) belongs too, though it is outside this window. For B, y = 2x − 1, so use (1, 1) and (2, 3).

![A descending solid line through (0,4) and (4,0) and a rising dashed line through (1,1) and (2,3) intersect near (1.7,2.3).](line-crossing.svg)

[Open the full-size crossing](line-crossing.svg).

A solution of the system must lie on **both** graphs. With one unit per major tick the crossing looks near **(1.7, 2.3)**. Check the rounded pair. It gives 4 for A but 2(1.7) − 2.3 = 1.1 for B. The drawing helps us estimate, but this pair is not exact.

The membership rule works for curves too. For y = x², each real x has precisely its square as height. Both (−2, 4) and (2, 4) belong, while (2, −4) does not. Joining the two valid points by a horizontal segment would incorrectly include (0, 4).

<!-- /lesson-part -->

<!-- lesson-part: reverse-a-row -->

Add corresponding sides of A and B. The y terms cancel, giving **3x = 5**. Keep A. The new second line is vertical at **x = 5/3**. In A, y = 4 − 5/3 = **7/3**. Check B with 2(5/3) − 7/3 = 1. The exact pair **(5/3, 7/3)** matches our estimate.

Why is replacement safe? Call the left sides L and M and the right sides a and b. Keep L = a. For any fixed real k, replace M = b by **M + kL = b + ka**.

1. Every old common pair satisfies the replacement, because we add equal quantities to equal quantities.
2. Every new common pair satisfies L = a. Subtract kL from the left of the replacement and ka from the right, equal quantities at this pair. That recovers M = b.

Thus the **common set is unchanged**. Without A the new line alone includes spurious pairs such as (5/3, 0).

If elimination gives 0 = 3, no pair works. For instance x + y = 4 and x + y = 7 describe parallel lines. If the second equation is 2x + 2y = 8, subtracting twice A gives 0 = 0. Every pair on A then works.

<!-- /lesson-part -->

<!-- lesson-part: try-it-keep-a-crossing -->

Estimate the crossing of x + y = 5 and x − 2y = 0 on a grid. Replace the second equation by adding twice the first. Solve exactly, check both originals and state the reverse move.

<!-- /lesson-part -->

<!-- lesson-part: explain-keep-a-crossing -->

**Check your work.** Draw y = 5 − x and y = x/2. Expect about **(3.3, 1.7)**. Double the first equation to get 2x + 2y = 10. Add it to x − 2y = 0. The y terms cancel, leaving 3x = 10. Use the retained first equation to find y = 5 − 10/3 = 5/3. The crossing is **(10/3, 5/3)**. Their sum is 15/3 = 5 and 10/3 − 2(5/3) = 0. Subtract twice the retained equation from 3x = 10 to recover x − 2y = 0.

<!-- /lesson-part -->

<!-- lesson-part: parent-keep-a-crossing -->

**Parent bridge.** Ask which line stays fixed and why keeping it allows the reverse move. Compare a point on just one line with a point on both.

<!-- /lesson-part -->

<!-- lesson-part: standards-keep-a-crossing -->

Standards · [HSA-REI.D.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66) · [HSA-REI.C.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66) · [HSA-REI.C.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)

<!-- /lesson-part -->
