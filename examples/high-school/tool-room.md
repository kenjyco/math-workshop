# Which visitors borrowed tools?

High school · Statistics and Probability · Conditional estimates

## Use an observed sample space

<!-- lesson-part: organize-the-visits -->

In this illustrative sample, 32 visitors borrowed a tool on the first visit. Of these, 24 came back. Of the 48 who did not borrow, 16 came back. Subtract from each row total to find those who did not return.

| First visit | Back | No return | Total |
|---|---|---|---|
| Loan | 24 | 8 | 32 |
| No loan | 16 | 32 | 48 |
| Total | 40 | 40 | 80 |

The outcomes are **80 visitor records**. The four interior cells are groups of records with different sizes. They are not four equally likely outcomes.

![Of thirty-two borrowers, twenty-four returned. Of forty returning visitors, twenty-four borrowed. Both comparisons use the same twenty-four records.](loan-groups.svg)

[Open the full-size groups](loan-groups.svg).

* Start with borrowers. The fraction who came back is **24/32 = 75%**.
* Start with returning visitors. The fraction who borrowed is **24/40 = 60%**.

These are exact conditional probabilities for a uniformly drawn record. With random selection and complete follow-up they also estimate the two rates among last month’s first-time visitors.

<!-- /lesson-part -->

<!-- lesson-part: judge-the-link -->

The overall return rate is 40/80 = **50%**. Among borrowers the rate is 75%, but among other visitors it is 16/48 = **1/3**. Knowing about a loan changes the chance in the recorded group.

Check by multiplying the margins. Independence would give (32/80)(40/80) = **0.20** for both behaviors. The actual joint fraction is 24/80 = **0.30**. The events are **dependent in this table**.

Do not conclude that a loan caused another visit. A visitor starting a longer project might both borrow equipment and return. Even random sampling cannot remove that alternative explanation. Another sample could also give different rates.

<!-- /lesson-part -->

<!-- lesson-part: try-it-read-a-probability-table -->

In a random sample of 50 visitors, 20 attend an orientation. Of those, 12 return. Of the others, 18 return. Build the table. Compare return given orientation with orientation given return and test independence in this sample.

<!-- /lesson-part -->

<!-- lesson-part: explain-read-a-probability-table -->

**Check your work.** Complete each row by subtraction and check the column totals.

| First visit | Back | No return | Total |
|---|---|---|---|
| Orientation | 12 | 8 | 20 |
| No orientation | 18 | 12 | 30 |
| Total | 30 | 20 | 50 |

Read the first row for return given orientation, **12/20 = 60%**. Read the first count column for orientation given return, **12/30 = 40%**.

Each matches the corresponding overall rate, 30/50 for return and 20/50 for orientation. Check that the overlap 12/50 equals (20/50)(30/50) = 0.24. The events are **independent in the recorded group**, even though the two conditional probabilities differ from each other.

<!-- /lesson-part -->

<!-- lesson-part: parent-read-a-probability-table -->

**Parent bridge.** Ask which rate answers “Of today’s borrowers, what share do we expect back?” Then distinguish knowing who returned from knowing who borrowed.

<!-- /lesson-part -->

<!-- lesson-part: standards-read-a-probability-table -->

Standards · [HSS-CP.A.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-CP.A.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-CP.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
