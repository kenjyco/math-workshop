# Predicting sales at a stand

High school · Statistics and Probability · Linear models

## Measure prediction errors

<!-- lesson-part: estimate-a-line -->

Plot the illustrative pairs (0,6), (1,6), (2,8), (3,12), (4,13). Sales generally rise as hours of sunshine increase. The points lie fairly close to a rising line. They are observations from different shifts, so joining the dots in order would invent a route between shifts.

![Five separate points from zero to four hours, with a rising fitted line crossing the vertical axis at five liters. The short vertical segments are errors.](sunshine-fit.svg)

[Open the full-size fit](sunshine-fit.svg).

Choose **least squares**. Among straight lines it minimizes the sum of squared vertical errors. Enter hours in spreadsheet cells A2 through A6 and corresponding liters in B2 through B6. Use `=SLOPE(B2:B6,A2:A6)` and `=INTERCEPT(B2:B6,A2:A6)`. A calculator’s linear regression on the two lists gives the same fit.

Check the calculation. The means are 2 hours and 9 L. Subtract them from each coordinate.

* Centered x values are −2, −1, 0, 1, 2. The sum of their squares is 10.
* Centered y values are −3, −3, −1, 3, 4. Pairwise products sum to 6 + 3 + 0 + 3 + 8 = 20.
* The least-squares slope is the sum of products divided by the sum of squared x deviations, **20/10 = 2**. The line passes through (2,9), giving intercept **9 − 2 · 2 = 5**.

Write the prediction as **ŷ = 5 + 2x**. For each extra hour of sunshine the model predicts 2 L more sales on average. With no sunshine it predicts 5 L in a shift. Zero is meaningful here, though the observed zero-hour shift sold 6 L. At 2½ hours predict **10 L**. This interpolates between measured inputs. Do not treat the line as a guarantee or extend it beyond the length of a shift.

<!-- /lesson-part -->

<!-- lesson-part: plot-the-errors -->

The **residual** is observed minus predicted, **y − ŷ**, measured vertically. At 3 hours, the observation is 12 L and the prediction is 11 L. The residual is **+1 L**. The line underpredicts.

For inputs 0 through 4, the predictions are 5, 7, 9, 11, 13. Subtracting gives residuals **1, −1, −1, 1, 0**. Plot these against the same inputs.

![Upper residuals for the fitted line sit within one liter of zero. Below, the alternative line produces a rising pattern.](sunshine-errors.svg)

[Open the full-size residual plots](sunshine-errors.svg).

The squared errors total **4 L²**. Compare a shallower line through the same mean point, ŷ = 7 + x. Its residuals are **−1, −2, −1, 2, 2** with a sum of squared errors of **14 L²**. Both sets sum to zero before squaring. Cancellation alone cannot identify the better fit.

The alternative overpredicts early in the input range and underpredicts later. The fitted line has less error and no clear rising trend left. Five points give little power to detect curvature or a change in spread. Check new shifts before relying on the forecast.

<!-- /lesson-part -->

<!-- lesson-part: try-it-fit-a-sales-line -->

A second stand records (0,2), (1,3), (2,7), (3,8) in the same units. Fit the least-squares line. Interpret the constants and predict at 2 hours. Sketch the residuals. Would a sales estimate at 10 hours be as well supported?

<!-- /lesson-part -->

<!-- lesson-part: explain-fit-a-sales-line -->

**Check your work.** The means are 1.5 hours and 5 L. The deviations in hours are −1.5, −0.5, 0.5, 1.5. Match them in order with −3, −2, 2, 3 in liters.

- The products sum to 4.5 + 1 + 1 + 4.5 = 11. The squared hour deviations sum to 2.25 + 0.25 + 0.25 + 2.25 = 5.
- The slope is 11/5 = 2.2. Substitute the mean point (1.5,5) to get the intercept 5 − 2.2 · 1.5 = 1.7.

The line is **ŷ = 1.7 + 2.2x**. At zero hours it predicts 1.7 L and per extra hour an additional 2.2 L. At 2 hours it predicts **6.1 L**, giving residual 7 − 6.1 = +0.9 L. Plot **0.3, −0.9, 0.9, −0.3** at x = 0, 1, 2, 3. The 10-hour input is far outside the data.

<!-- /lesson-part -->

<!-- lesson-part: parent-fit-a-sales-line -->

**Parent bridge.** Ask what a point below the line means for a forecast. Compare the signs before and after reversing the subtraction.

<!-- /lesson-part -->

<!-- lesson-part: standards-fit-a-sales-line -->

Standards · [HSS-ID.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.B.6.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.B.6.c](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.C.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.B.6.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81)

<!-- /lesson-part -->

## Read the strength of a line

<!-- lesson-part: compute-a-correlation -->

Use the five shifts recorded as (hours of sunshine, liters sold), **(0,6), (1,6), (2,8), (3,12), (4,13)**. Enter hours and liters in aligned spreadsheet columns A and B, rows 2 through 6. Use **`=CORREL(A2:A6,B2:B6)`** or request the correlation r from two-variable statistics. The result is **r ≈ 0.9535**.

To see what **correlation** measures, subtract the mean of 2 hours and the mean of 9 L. Keep each shift together. The first shift had 2 hours less sunshine and sold 3 L less than average. Its two negative deviations give a positive product, (−2)(−3) = 6. A shift above one mean but below the other would give a negative product.

| Hours from mean | Liters from mean | Product |
|---|---|---|
| −2 | −3 | 6 |
| −1 | −3 | 3 |
| 0 | −1 | 0 |
| 1 | 3 | 3 |
| 2 | 4 | 8 |

The paired products sum to **20** in hours times liters. The positive sign tells us that hours and sales tend to be on the same side of their respective means. How large is that sum compared with the variation in each list?

- For sunshine add the squared deviations, 4 + 1 + 0 + 1 + 4 = **10 squared hours**.
- For sales the corresponding sum is 9 + 9 + 1 + 9 + 16 = **44 squared liters**.

Each sum measures the total squared distance from that list’s mean. Take its square root to put it back in the original units. Divide the paired sum by the product of these two measures of spread.

**r = 20/(√10 · √44) = 20/√440 ≈ 0.9535.**

The denominator has units of hours times liters, just like the numerator. They cancel. Changing liters to milliliters would multiply both by 1,000 and leave r unchanged. When defined, r lies between −1 and +1. Here its value is close to +1, showing a strong positive linear association. It gives neither a percent increase nor a rate in liters per hour. For that rate use the fitted slope, 2 liters per hour.

![The five sales observations rise roughly along a line. Five points of a symmetric arch rise and fall with no net linear trend.](linear-and-bent.svg)

[Open the full-size comparison](linear-and-bent.svg).

Replace the y column with 1, 7, 9, 7, 1. The calculator gives **r = 0**. Each equal-height pair contributes opposite centered products. Yet the points follow the arch y = 1 + 8x − 2x² exactly. A zero correlation can hide a strong nonlinear relationship. If every y value were identical, its deviations would all vanish, making r undefined.

<!-- /lesson-part -->

<!-- lesson-part: challenge-a-cause -->

These shifts were observed. No one randomly assigned the weather. A weather pattern could bring both clearer skies and higher temperatures. Heat could increase demand even if extra sunshine itself made no difference. Foot traffic and promotions might also differ.

Report a **positive association over the five shifts** and the model’s predicted change. Drop “causes” and “exactly.” Record temperature and foot traffic on many more shifts and compare under similar conditions. This can reduce some alternative explanations, though unmeasured differences may remain.

A related causal question is whether adding shade at the stand changes sales. Randomly assign comparable shifts to use a canopy or no canopy, keep prices and stock consistent and compare sales. The intervention tested would be shade at the stand, a different question from changing the weather.

<!-- /lesson-part -->

<!-- lesson-part: try-it-interpret-a-correlation -->

For five days the pairs (hours of rehearsal, page turns) are (0,9), (1,8), (2,5), (3,4), (4,4). Compute r with technology. Does this prove that extra rehearsal reduces page turns during a performance? Give another explanation.

<!-- /lesson-part -->

<!-- lesson-part: explain-interpret-a-correlation -->

**Check your work.** Subtract the means, 2 hours and 6 page turns, to check the calculator result.

- The hour deviations are −2, −1, 0, 1, 2. Their squares sum to 4 + 1 + 0 + 1 + 4 = 10.
- The page-turn deviations are 3, 2, −1, −2, −2. Their squares sum to 9 + 4 + 1 + 4 + 4 = 22.
- Multiply in pairs. The first contribution is (−2)(3) = −6. The sum is **−6 − 2 + 0 − 2 − 4 = −14**.

Every nonzero product is negative. The denominator is positive, so the sign stays negative. **r = −14/√(10 · 22) = −14/√220 ≈ −0.944**.

A strong negative linear pattern alone cannot establish cause. For example, shorter pieces might receive extra rehearsal because they are difficult while also requiring fewer page turns.

<!-- /lesson-part -->

<!-- lesson-part: parent-interpret-a-correlation -->

**Parent bridge.** Ask which columns must stay paired. Then ask what an experiment could actually change.

<!-- /lesson-part -->

<!-- lesson-part: standards-interpret-a-correlation -->

Standards · [HSS-ID.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81)

<!-- /lesson-part -->
