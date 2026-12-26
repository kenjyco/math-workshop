# Planning time for a route

Grade 8 · Informal line fitting and prediction

## A line for delivery time

<!-- lesson-part: judge-a-fit -->

Here are the ten (kilometers, minutes) pairs again. **(1, 7), (1, 9), (2, 11), (2, 10), (3, 15), (5, 19), (6, 21), (6, 23), (7, 25), (3, 26)**.

Straight lines are widely used to model how two measured quantities vary together. A **line of fit** describes a roughly straight trend. Lay a ruler through the main cloud with nearby points above and below. Pick two convenient positions on your line. They need not be observed dots. Try **(1, 8)** and **(7, 26)**. The slope is (26 − 8)/(7 − 1) = **3 minutes per kilometer**. Stepping back one kilometer from (1, 8) gives **5 minutes** at zero. Try **y = 3x + 5**.

![A rising line through heights eight and twenty-six at distances one and seven runs close to nine observations. One vertical gap at three kilometers spans twelve minutes.](delivery-fit.svg)

[Open the full-size fitted line](delivery-fit.svg).

Compare the data with the line **at the same distance**. At 1 km the predicted time is 8 minutes. The observed times 7 and 9 are each one minute away. At 6 km the prediction is 23 minutes, equal to one observation and two minutes above the other.

Nine of ten times are within **2 minutes** of this line. At 3 km the 26-minute trip is **12 minutes above** the prediction of 14. Moving the line up to fit that trip would put it well above most of the others. Keep the observation visible and discuss it.

Compare **y = 2x + 5**. At 7 km it predicts only 19 minutes, six below the observed 25. It tends to run low on longer routes. The first line is a better description of the overall pattern. Another nearby line could also be reasonable. This is an informal fit.

<!-- /lesson-part -->

<!-- lesson-part: interpret-a-prediction -->

In **y = 3x + 5**, each additional kilometer is associated with about **3 more minutes** of predicted time. The **5-minute intercept** is the prediction at zero distance. It might reflect loading and handoff time. We have no zero-distance observation to verify that story.

For **4 km**, use **3 × 4 + 5 = 17 minutes**. This is **interpolation**, predicting inside the measured range from 1 to 7 km. It is a starting estimate for planning. A deadline may need extra time for delays.

For **40 km** the rule gives 125 minutes. That is **extrapolation**, far outside the observed distances. Travel conditions may change. Gather longer-route data before relying on it.

<!-- /lesson-part -->

<!-- lesson-part: try-it-fit-delivery-times -->

**For five routes the pairs are (1, 8), (2, 11), (3, 12), (4, 13), (5, 16)** in kilometers and minutes. Compare y = 2x + 6 with y = 3x + 6. Use the closer model for 3.25 km. Interpret the slope and intercept.

<!-- /lesson-part -->

<!-- lesson-part: explain-fit-delivery-times -->

**Check your work.** The first line predicts **8, 10, 12, 14, 16** minutes. Each miss is at most one minute. The second predicts **9, 12, 15, 18, 21**, consistently high. At 4 km, for example, these lines miss the observed 13 minutes by 1 and 5 minutes respectively.

Choose the first. At 3.25 km it gives 2 × 3.25 + 6 = **12.5 minutes** (12 minutes 30 seconds). The rate is about **2 minutes per kilometer**. The estimate at zero is **6 minutes**, outside the observed range.

<!-- /lesson-part -->

<!-- lesson-part: parent-fit-delivery-times -->

**Parent bridge.** Point to a dot and move vertically to the line. Ask what the gap means in minutes and whether the line should be forced through one unusual trip.

<!-- /lesson-part -->

<!-- lesson-part: standards-fit-delivery-times -->

Standards · [8.SP.A.2](https://www.thecorestandards.org/Math/Content/8/SP/A/2/) · [8.SP.A.3](https://www.thecorestandards.org/Math/Content/8/SP/A/3/)

<!-- /lesson-part -->
