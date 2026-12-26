# Planning for rain

High school · Advanced (+) · Statistics and Probability · Strategy

## Plan for rain

<!-- lesson-part: find-the-threshold -->

First aim to **maximize the expected number served**. Assume demand fills each venue to its stated limit, the costs are equal and the two weather states cover all cases. These are hypothetical planning numbers.

Let p be the probability of a wet day, from 0 to 1. The dry-day probability is 1 − p.

| Choice | Dry | Wet | Expected number served |
| --- | --- | --- | --- |
| Courtyard | 120 | 30 | 120(1 − p) + 30p |
| Hall | 84 | 84 | 84 |

The courtyard mean simplifies to **120 − 90p**. At p = 0.2 the mean is 102, above 84. At p = 0.6 it drops to 66, below 84. The mean stays between the two possible counts.

![A decreasing line from 120 to 30 crosses the horizontal hall line at wet probability 0.4 and expected count 84.](venue-threshold.svg)

[Open the full-size strategy graph](venue-threshold.svg).

Solve 120 − 90p = 84 to get **p = 36/90 = 0.4**. Below 40% wet chance the courtyard has the larger mean. Above 40% the hall does. At the tie both have the same expected value, though the courtyard itself will serve either 30 or 120 under this model.

<!-- /lesson-part -->

<!-- lesson-part: revise-the-choice -->

Suppose p = 0.2, but the organizers now require at least a **90% chance of serving 70 or more**. The courtyard reaches 70 only when dry, with probability 0.8. The hall succeeds with probability 1 under the assumptions. Reserve the **hall** to meet that requirement even though the courtyard has the larger mean.

What if the forecast only supports p between 0.3 and 0.5? The courtyard mean could range from **75 to 93**. This straddles 84. Neither strategy is always better by mean across that range. An updated forecast or a stated priority about avoiding a small turnout would help.

Finally, suppose registration caps demand at 90 in either weather state and those 90 all come. Now the courtyard can serve 90 or 30. Its expected count is **90 − 60p**. The hall still serves 84. The tie moves to p = 6/60 = **0.1**. At p = 0.2, choose the hall even by mean because 78 < 84. Changing the assumption changed the decision.

<!-- /lesson-part -->

<!-- lesson-part: try-it-choose-a-venue -->

A fair can serve 150 visitors outside if dry and 50 if wet. Inside it can serve 105 either way. With sufficient demand, find the tie and recommend a space for wet chance 0.3 by mean. Then require at least a 75% chance of serving 100 or more. Does the recommendation change?

<!-- /lesson-part -->

<!-- lesson-part: explain-choose-a-venue -->

**Check your work.** The outside mean is **150 − 100p**. Equality with 105 occurs at **p = 0.45**. At p = 0.3 the outside mean is **120**, so choose outside by mean. The chance of reaching 100 outside is only 0.7. Inside reaches it with probability 1, so **move inside** for the new requirement.

<!-- /lesson-part -->

<!-- lesson-part: parent-choose-a-venue -->

**Parent bridge.** Ask which visitors the average represents. Compare a single event and many comparable events, then name an assumption worth checking.

<!-- /lesson-part -->

<!-- lesson-part: standards-choose-a-venue -->

Standards · [HSS-MD.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83) · [HSS-MD.B.5.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83) · [HSS-MD.B.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83)

<!-- /lesson-part -->
