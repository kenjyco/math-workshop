# A draw from twelve tickets

High school · Statistics and Probability · Events and independence

## Count an overlap once

<!-- lesson-part: describe-an-event -->

Mix twelve identical tickets apart from their numbers and draw one uniformly. Each possible number has probability 1/12. The **sample space** S is the set of integers 1 through 12. An **event** is a subset of S.

* A, an even result, is {2, 4, 6, 8, 10, 12}.
* B, a multiple of 3, is {3, 6, 9, 12}.
* Their **intersection** A ∩ B, or A **and** B, is {6, 12}.
* Their **union** A ∪ B, or A **or** B including both, is {2, 3, 4, 6, 8, 9, 10, 12}.

![Twelve tickets grouped by even number and multiple of three. The two marked both ways are six and twelve.](ticket-events.svg)

[Open the full-size tickets](ticket-events.svg).

The **complement** of A contains every outcome in S outside A, here all six odd numbers. The complement of the union means neither condition holds. It contains **1, 5, 7 and 11**. Notice that 3 is odd but still in the union.

<!-- /lesson-part -->

<!-- lesson-part: correct-the-overlap -->

P(A) + P(B) counts 6 and 12 twice. To include those outcomes once, subtract their probability once. This is the **addition rule**.

**P(A or B) = P(A) + P(B) − P(A and B)**

Here **6/12 + 4/12 − 2/12 = 8/12 = 2/3**. The club needs **eight prizes**. As a check, four tickets fail both conditions, giving 1 − 4/12 = 2/3.

For **disjoint** events no outcome belongs to both. For example, a ticket below 3 cannot also exceed 10. The addition rule now subtracts zero, giving 2/12 + 2/12 = 1/3.

<!-- /lesson-part -->

<!-- lesson-part: try-it-combine-two-events -->

Use a uniform draw from 1 through 10. Let A mean at most 5 and B mean odd. List the intersection, union and complement of the union. Use the addition rule to find the chance of a prize for either condition.

<!-- /lesson-part -->

<!-- lesson-part: explain-combine-two-events -->

**Check your work.** The intersection is **{1, 3, 5}**. The union is **{1, 2, 3, 4, 5, 7, 9}**. Outside are **6, 8, 10**. The rule gives **5/10 + 5/10 − 3/10 = 7/10**, also 1 − 3/10.

<!-- /lesson-part -->

<!-- lesson-part: parent-combine-two-events -->

**Parent bridge.** Ask which tickets the helper counted twice. Compare “neither” with “not even” by testing 3.

<!-- /lesson-part -->

<!-- lesson-part: standards-combine-two-events -->

Standards · [HSS-CP.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-CP.B.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->

## Restrict the sample space

<!-- lesson-part: restrict-the-draw -->

Write A for even and B for a multiple of 3. Before hearing a clue, P(A) = 6/12 = 1/2. Given B, only **3, 6, 9, 12** remain. These are still equally likely because the original tickets were equally likely. Two of four are even.

**P(A given B) = 2/4 = 1/2**.

Write this as **P(A | B)**. In general, divide the probability of the overlap by the probability of the group we know we are in.

**P(A | B) = P(A and B)/P(B) = (2/12)/(4/12)**.

The division rescales the chance of B to 1. It requires P(B) > 0. A clue saying the number is 13 has probability zero, so this formula is undefined for that clue.

Now let C mean at most 5. Only two of **1, 2, 3, 4, 5** are even. The conditional chance becomes **P(A | C) = 2/5**. Both clues left two favorable outcomes, yet only the second changed the chance.

<!-- /lesson-part -->

<!-- lesson-part: check-the-product -->

Two events are **independent** when **P(A and B) = P(A)P(B)**. Here the product (1/2)(1/3) = 1/6 equals the measured overlap 2/12. So A and B are independent.

When both probabilities are positive, dividing the product equality by P(B) gives P(A | B) = P(A). Dividing instead by P(A) gives P(B | A) = P(B). Either conditional equality also gives the product test by multiplying back. Among the six even tickets, two are multiples of 3, just the original **1/3**.

For A and C the product is (1/2)(5/12) = **5/24**, different from the actual 2/12 = **4/24**. These events are dependent. Hearing “at most 5” makes even less likely, and hearing “even” reduces the chance of at most 5 from 5/12 to 2/6.

Disjoint events with positive probabilities cannot be independent. Knowing one occurred rules out the other, whose chance had been positive.

<!-- /lesson-part -->

<!-- lesson-part: try-it-test-for-independence -->

Draw uniformly from 1 through 8. Let A mean even and D mean greater than 4. Decide independence by the product and by both conditional probabilities. Then replace D by greater than 5.

<!-- /lesson-part -->

<!-- lesson-part: explain-test-for-independence -->

**Check your work.** The first overlap is {6, 8}, with chance 2/8 = (4/8)(4/8). Both conditional chances are **2/4**, equal to the original chances, so the events are **independent**. The new overlap is still {6, 8}, but the product is 3/16 instead of 1/4. Now P(even given greater than 5) is **2/3**, while P(greater than 5 given even) is **2/4** instead of 3/8. The events are dependent.

<!-- /lesson-part -->

<!-- lesson-part: parent-test-for-independence -->

**Parent bridge.** Ask how a clue can remove possibilities while leaving the fraction even unchanged. Check whether both groups lost outcomes in the same proportion.

<!-- /lesson-part -->

<!-- lesson-part: standards-test-for-independence -->

Standards · [HSS-CP.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-CP.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-CP.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-CP.A.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
