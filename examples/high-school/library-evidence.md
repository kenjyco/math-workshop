# Evidence for changing library hours

High school · Statistics and Probability · Sampling and reports

## Simulate repeated surveys

<!-- lesson-part: build-a-sampling-model -->

The **population** is everyone on the current membership list. Define p as the proportion who would answer yes to the same question today. This unknown number is the **parameter**. The **statistic** computed from a sample estimates it.

Suppose each draw selects one member uniformly and independently **with replacement**. A member can be drawn again. Count that person’s recorded answer for each draw. Assume a complete list, a clear question, a stable answer for each person and full response.

The sample proportion is **60/100 = 0.60**. Use it as the estimate of p. A different set of 100 draws can give a different answer even if nobody changes their mind. Random selection gives a basis for judging this variation. A link posted for volunteers would give particularly interested people an extra reason to respond.

This is a **sample survey** asking for preferences. It neither changes the closing time nor measures the effect of doing so.

<!-- /lesson-part -->

<!-- lesson-part: simulate-the-margin -->

Use **0.60 as a working value** because the actual p is unknown. A model with 6 yes cards and 4 no cards in a bag can reproduce that proportion. Mix, draw and replace each time. Make 100 draws for one simulated survey. Divide its yes count by 100. Repeat 2,000 times, using independent uniform numbers below 0.60 for yes on a computer.

The first five simulated estimates are **63%, 62%, 60%, 64%, 59%**. Subtract 60% to obtain signed errors of +3, +2, 0, +4 and −1 percentage points. An error of −1 point counts as a miss of size 1.

![A histogram centered near zero percentage points shows two thousand simulated survey errors. Dashed lines are ten points to either side of zero.](library-errors.svg)

[Open the full-size sampling distribution](library-errors.svg).

Sort all 2,000 **absolute** errors. To cover at least 95%, go to position 1,900 counting from 1. That error is **10 percentage points**. Ties put 1,931 errors at or below 10 points. We used the original simulated values to locate the cutoff, since the histogram groups several values in each bar.

Use about **±10 percentage points** as a simulation-based margin of error. Report 60% in favor with a rough range **50% to 70%**. A clear majority is uncertain. This is a typical-error estimate under a model with p set to 0.60, not a guarantee of coverage for every true p or a probability assigned to the fixed parameter.

Try 25 draws instead. The same method gives about 20 points. The smaller sample is less precise. More repetitions stabilize the simulation estimate, while a larger actual sample can reduce the sampling error. Neither solves missing responses or a biased question.

<!-- /lesson-part -->

<!-- lesson-part: try-it-estimate-a-population-share -->

A new survey on later closing draws names at random with replacement from the current membership list. It finds 110 yes responses in 200 draws. A simulation at the observed proportion gives sorted absolute errors, with the 950th of 1,000 equal to 7 percentage points. State the parameter, estimate and approximate range. Does the same margin apply to the first 200 replies to an open online poll?

<!-- /lesson-part -->

<!-- lesson-part: explain-estimate-a-population-share -->

**Check your work.** Estimate the share of all members who would answer yes by **110/200 = 55%**. Position 950 covers at least 95% of the 1,000 simulated misses. Subtract and add 7 percentage points to get **48% to 62%**. The range includes 50%, so a majority remains uncertain. The online poll allows self-selection. A simulation of uniform random draws cannot justify a margin for that selection process.

<!-- /lesson-part -->

<!-- lesson-part: parent-estimate-a-population-share -->

**Parent bridge.** Ask which number is unknown in real life and which number is set by the model. Distinguish 2,000 samples from 2,000 people in one sample.

<!-- /lesson-part -->

<!-- lesson-part: standards-estimate-a-population-share -->

Standards · [HSS-IC.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-IC.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-IC.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->

## Audit a headline

<!-- lesson-part: identify-the-design -->

A **sample survey** asks a question. Randomly selected library members report a preference. The estimated 60% in favor says nothing directly about minutes spent reading.

An **observational study** records behavior without imposing a treatment. Suppose researchers randomly select members and find evening visitors read 40 minutes per visit on average compared with 25 for daytime visitors. The **15-minute difference** is an association. Visitors chose their own schedules. School obligations or age could help explain both timing and reading. A survey can also supply observational data.

An **experiment** imposes conditions. For example, recruit willing readers, randomly assign half to an invitation to a late session and half to an invitation to an earlier session, and record total reading minutes over the same week for everyone assigned. Keep other services comparable. Compare by original assignment even if some decline. This tests the effect of **offering** those times. Random assignment helps balance other factors in repeated experiments, though any one allocation can be uneven.

Random selection can support generalization to the sampled population. Random assignment helps support causal inference under the study conditions. One does not imply the other.

<!-- /lesson-part -->

<!-- lesson-part: rewrite-the-finding -->

Check the population. Library members are not all students. Check the outcome. The poll measured a preference, and the observation measured minutes **per visit**, which might differ from total minutes **per week**. Check uncertainty. A margin for a preference survey says nothing about the uncertainty in a difference between reading times.

A supported report would say **“An estimated 60% of current members favored later hours, with a rough sampling margin of 10 percentage points. In a separate observation, evening visitors averaged 15 more reading minutes per visit. The comparison does not establish why.”**

Request group sizes, variation, dates, sampling details and missing-response counts before judging how stable the reading difference is. Ask whether results from one library and one time period could reasonably describe another.

<!-- /lesson-part -->

<!-- lesson-part: try-it-audit-a-study -->

Forty volunteers from one book club are randomly assigned to receive a reminder or no reminder. The reminder group averages two more visits in a month. A report claims the reminder will add two visits for every library user. Explain the two major overclaims and ask for evidence about chance variation.

<!-- /lesson-part -->

<!-- lesson-part: explain-audit-a-study -->

**Check your work.** Random assignment supports a causal comparison within the experiment if the conditions were otherwise comparable. Volunteer recruitment limits generalization to all users. A difference of means does not give each individual’s change. Ask for the visit counts and the original assignment rule. If reminders made no difference to any volunteer, how often would reassigning the same counts by that rule produce a gap of at least two visits in either direction? Check for missing records as well.

<!-- /lesson-part -->

<!-- lesson-part: parent-audit-a-study -->

**Parent bridge.** Ask the learner to point to the sentence describing selection, then the one describing assignment. Ask what was actually measured in each group.

<!-- /lesson-part -->

<!-- lesson-part: standards-audit-a-study -->

Standards · [HSS-IC.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-IC.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
