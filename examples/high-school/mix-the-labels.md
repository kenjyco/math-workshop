# Two ways to label a shelf

High school · Statistics and Probability · Randomization tests

## Compare two treatments

<!-- lesson-part: state-the-comparison -->

Before the trial, choose **new mean minus old mean** as the statistic. Either improvement or harm matters. Use the absolute size of the difference for a two-sided comparison, with 5% as the threshold for a surprising result.

Assign four of eight volunteers uniformly at random to the new version. The others use the old one. Work separately, with equal time, the same task and otherwise matched conditions. Suppose the numbers found are

* New labels give **5, 6, 7, 8**, with mean **6.5 books**.
* Old labels give **1, 2, 3, 4**, with mean **2.5 books**.

The observed difference is **+4 books**. The effect of interest is the average change the new labels would make for these readers. We cannot see how the same reader would do under both conditions on the same first attempt.

Test the stronger **no-effect hypothesis** that each reader would have found exactly the same number under either labeling. Under that claim the eight outcomes stay fixed. Only the assignment changes.

<!-- /lesson-part -->

<!-- lesson-part: reassign-the-groups -->

Write the eight outcomes on separate cards and shuffle thoroughly. Draw four **without replacement** for the new group. Use the rest as the old group. For example, new values 1, 2, 5, 6 give mean 3.5. Old values 3, 4, 7, 8 give mean 5.5. Record **−2 books**. Return all cards before each new trial.

![A randomization distribution of two thousand assignments. Differences range from negative four to positive four in half-book steps. The two extreme bars contain sixty assignments.](shelf-differences.svg)

[Open the full-size assignment comparison](shelf-differences.svg).

In the first run, **60 of 2,000** simulated assignments give a difference of at least 4 in absolute value. That is about **3%**. As an exact check, there are 8 · 7 · 6 · 5 ordered ways to draw and 4 · 3 · 2 · 1 orders for each group of four. This gives 70 equally likely groups. Only the four largest or the four smallest together reach either extreme, so the exact two-sided chance is **2/70 ≈ 2.86%**.

At the chosen 5% threshold this is **statistically significant** evidence against no effect. The positive difference favors the new labels. The random assignment supports a causal interpretation for this experiment if the task conditions held and readers did not influence one another. The small volunteer group limits generalization. The result does not say that every reader gains four books or that the no-effect hypothesis has a 3% chance of being true.

Ask whether the gain is worth the work of relabeling. Repeat with a broader group and different titles before making a library-wide decision.

<!-- /lesson-part -->

<!-- lesson-part: try-it-shuffle-the-labels -->

In a randomized trial, readers using map A find an average of 12 locations. Readers using map B average 10 in the same time. The plan specifies the mean for A minus the mean for B and a two-sided 5% test. Of 1,000 reassignments under no effect, 38 give a difference at least +2 and 47 give one at most −2. Calculate the observed difference, judge significance and explain whether this proves the maps equivalent.

<!-- /lesson-part -->

<!-- lesson-part: explain-shuffle-the-labels -->

**Check your work.** The observed difference is 12 − 10 = **+2 locations**. A difference of −2 would be just as far from zero. Count both tails, including the endpoints. The estimated probability under no effect is **(38 + 47)/1,000 = 8.5%**, above 5%. This trial fails to give significant evidence by the chosen test. A real difference might still be hard to detect. The result does not establish equivalence.

<!-- /lesson-part -->

<!-- lesson-part: parent-shuffle-the-labels -->

**Parent bridge.** Ask why each card must appear once per trial. Have the learner describe the claim that makes it reasonable to keep the numbers fixed.

<!-- /lesson-part -->

<!-- lesson-part: standards-shuffle-the-labels -->

Standards · [HSS-IC.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-IC.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-IC.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
