# The last meal in line

High school · Number and Quantity · Modeling with measured time

## A forecast on two clocks

<!-- lesson-part: choose-a-clock -->

Take **t = 0 at 11:40**. Let y count meals handed out since the start. A trial rate of 60/10 = 6 meals/min gives **y = 6t**, with t in minutes. Setting y = 90 gives **t = 15 min**, so the first forecast is 11:55.

Use a horizontal step of 5 minutes and a vertical step of 30 meals. Each model step then goes one grid space right and one up. That angle depends on the scale. The slope in our units is **30 meals / 5 min = 6 meals/min**.

![The model segment from zero to 90 meals in 15 minutes passes through the 10-minute count of 60. Observed counts are 0, 31, 60 and 84.](lunch-observations.svg)

[Open the full-size forecast graph](lunch-observations.svg).

The dots are counts at clock checks. The segment shows the predicted trend until the group is served. A point on the line between checks is an **estimate**, not an observation. Actual meals finish one at a time.

If x is minutes after 11:00, the same start has **x = 40**. Substitute t = x − 40 to get **y = 6(x − 40)** for 40 ≤ x ≤ 55. At x = 50 this gives 60 meals. The graph window starts at 40 on this clock, not at the time origin. Using 6x would count forty extra minutes.

<!-- /lesson-part -->

<!-- lesson-part: test-the-forecast -->

Reconsider the supervisor’s **original** duration, before seeing the clock checks. With halves rounded up, a recorded 10 minutes means an actual duration **at least 9.5 and less than 10.5 minutes**. Treat 60 meals as an exact count.

At the same steady rate, 90 meals would take 90/60 = 1.5 times as long. So the duration would be **at least 14.25 and less than 15.75 minutes**. That puts the finish between 11:54:15 inclusive and 11:55:45 exclusive. These are calculation bounds under the model. Reporting the forecast to the second would suggest too much knowledge. Say **around 11:55, possibly later**.

Now check the new counts. At 11:45, 31 meals were out, one ahead. At 11:50, 60 were out, right on target. But at **11:55 only 84** were out, six short. That rules out the promise. Even a perfect clock would not guarantee a steady rate.

The last five minutes produced 24 meals. At that recent rate of 24/5 = 4.8 meals/min, six more take about 6/4.8 = 1.25 minutes. Update the announcement to **about 11:56 if this pace holds**. Check again before dismissing the group. A new delay could change that estimate too.

<!-- /lesson-part -->

<!-- lesson-part: try-it-forecast-a-lunch-line -->

A station opens at 12:20 for 75 people. A trial of 50 meals took 8 minutes rounded to the nearest minute, with halves rounded up. Write a model using minutes after noon and choose graph steps. Give the nominal finish and bounds from rounding alone. At 12:32 the count is 70. Can you defend a promise of 12:32?

<!-- /lesson-part -->

<!-- lesson-part: explain-forecast-a-lunch-line -->

**Check your work.** Use **y = (50/8)(x − 20)** from x = 20 to x = 32. Steps of 4 minutes and 25 meals fit. The nominal 12 minutes gives **12:32**. Scale 7.5 ≤ duration < 8.5 by 1.5 to obtain **11.25 to under 12.75 minutes**. A finish from 12:31:15 to just before 12:32:45 was possible under the steady model. At 12:32 five people still need meals. The promise failed. The observed rate was 70/12 ≈ 5.83 meals per minute. If it holds, the next five meals need 5 ÷ (70/12) = 6/7 minute. Allow about another minute and check again.

<!-- /lesson-part -->

<!-- lesson-part: parent-forecast-a-lunch-line -->

**Parent bridge.** Ask which uncertainty comes from rounding and which comes from a change in the line. Have your learner point to an observation and to a forecast at the same time.

<!-- /lesson-part -->

<!-- lesson-part: standards-forecast-a-lunch-line -->

Standards · [HSN-Q.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60) · [HSN-Q.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60)

<!-- /lesson-part -->
