# An arch and a spreading patch

High school · Statistics and Probability · Nonlinear models

## Use shape and context

<!-- lesson-part: fit-an-arch -->

Suppose arch heights in meters at positions x = 0, 1, 2, 3, 4 meters are **1.1, 6.9, 9.0, 7.1, 0.9**. The scatter plot has a single high point near (2,9) and approximately equal heights on opposite sides.

Try **h = 9 − a(x − 2)²** with a positive. The ends average 1 m, so 1 = 9 − 4a gives **a = 2**. This quick fit uses the peak and both ends. Check it at the other positions too.

![The five measured arch heights lie near a downward parabola. A horizontal line at five meters misses the peak and both ends.](arch-estimate.svg)

[Open the full-size arch](arch-estimate.svg).

The quadratic predicts 1, 7, 9, 7, 1. Its residuals in meters are **0.1, −0.1, 0, 0.1, −0.1**. A horizontal prediction of 5 at each point gives **−3.9, 1.9, 4, 2.1, −4.1**. The rise and fall remains in those errors. The quadratic follows the shape much more closely.

At x = 1.5 m estimate **9 − 2(−0.5)² = 8.5 m**. Treat this as an interpolation for the arch between 0 and 4 m. A quadratic fit is no guarantee of the exact clearance at an unmeasured point.

<!-- /lesson-part -->

<!-- lesson-part: fit-a-patch -->

A floating patch covers **3, 6, 12, 25, 47 m²** at weeks 0 through 4. The increases are 3, 6, 13, 22 m². The weekly factors are 2, 2, about 2.08 and 1.88. If new growth depends on how much is already there and there is room to spread, a nearly constant factor is plausible.

Start at 3 and use the early doubling pattern to fit **A = 3 · 2ˣ** for time x in weeks. It predicts 3, 6, 12, 24, 48 m². The residuals are **0, 0, 0, 1, −1 m²**.

![The exponential curve follows the data more closely than the straight chord. Below, the chord residuals lie well below zero between the endpoints.](patch-model.svg)

[Open the full-size models and residuals](patch-model.svg).

The line between endpoints is **A = 3 + 11x**. Its residuals are 0, −8, −13, −11, 0 m². Hitting both endpoints hides large misses in between.

At week 3½, the exponential model predicts **3 · 2³ · √2 ≈ 33.9 m²**. Check again at week 5 before assuming more doublings. A pond of area 100 m² cannot support 192 m² of surface cover at week 6, so the rule must eventually change.

<!-- /lesson-part -->

<!-- lesson-part: try-it-choose-a-curved-model -->

At positions 0, 1, 2, 3, 4 an arch has heights 2, 5, 6, 5, 2 meters. Fit a quadratic and estimate at 2.5 m. A patch covers 4, 6, 9, 13 m² at weeks 0 through 3. Try a weekly factor of 1.5. Give the residuals and a cautious prediction for week 4.

<!-- /lesson-part -->

<!-- lesson-part: explain-choose-a-curved-model -->

**Check your work.** The peak and symmetry suggest h = 6 − a(x − 2)². At x = 1 the height is 5, so 5 = 6 − a and a = 1. The rule **h = 6 − (x − 2)²** matches all five readings. Half a meter from the peak it gives 6 − 0.5² = **5.75 m**.

The patch model **4 · 1.5ˣ** predicts 4, 6, 9, 13.5. Subtract from the observations to get residuals 0, 0, 0, −0.5 m². Continue from the model’s 13.5 for one more step. Week 4 would give 13.5 × 1.5 = **20.25 m²** if conditions and room allow. This is a forecast beyond the measured times, so check the next observation.

<!-- /lesson-part -->

<!-- lesson-part: parent-choose-a-curved-model -->

**Parent bridge.** Ask what a zero residual tells us at one point and what it leaves uncertain between points. Look for a physical limit.

<!-- /lesson-part -->

<!-- lesson-part: standards-choose-a-curved-model -->

Standards · [HSS-ID.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.B.6.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.B.6.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81)

<!-- /lesson-part -->
