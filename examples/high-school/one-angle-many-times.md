# One angle, several times

High school · Advanced (+) · Functions · Inverse trigonometry

## Choose a monotone interval

<!-- lesson-part: select-the-arc -->

A periodic function repeats outputs and cannot be inverted on its entire domain. To define an inverse, restrict it to an interval where it increases or decreases **strictly** and reaches every output we want to use.

![The right semicircle goes from bottom to top as sine increases. The upper semicircle goes from right to left as cosine decreases. Open ends exclude the two vertical directions for tangent.](principal-arcs.svg)

[Open the full-size arcs](principal-arcs.svg).

* **Sine** increases from −1 to 1 on **[−π/2, π/2]**. The right semicircle has exactly one point at every allowed height. The inverse, **arcsin**, accepts [−1,1] and returns an angle in that closed interval of angles.
* **Cosine** decreases from 1 to −1 on **[0,π]**. The upper semicircle has exactly one point at every allowed horizontal coordinate. **Arccos** accepts [−1,1] and returns an angle from 0 through π.
* **Tangent** increases on **(−π/2, π/2)**. Extend a radius with positive horizontal component to the vertical line at horizontal coordinate 1. The height there is its slope. As the ray turns counterclockwise the intersection rises through every real height. The two vertical directions never meet that line. **Arctan** accepts all real numbers and returns an angle strictly between those endpoints.

These conventional outputs are called **principal values**. The notation sin⁻¹ means arcsin in this context. The reciprocal 1/sin x is different.

<!-- /lesson-part -->

<!-- lesson-part: check-a-round-trip -->

Since **π/6** is on the chosen arc, arcsin(1/2) = π/6 ≈ 0.524 radians. Therefore sin(arcsin(1/2)) = 1/2. But **arcsin(sin(5π/6)) = π/6**, since the starting angle lies outside the inverse’s output interval.

Similarly, arccos(−1/2) = 2π/3 on the upper semicircle. For arctan(−1) choose **−π/4**, not 3π/4. The slope −1 determines a whole line, but only one ray on the open right semicircle.

There is no real arcsin(1.1) because a unit-circle height cannot exceed 1. A calculator error here calls for checking the model or the input, not just switching angle units.

<!-- /lesson-part -->

<!-- lesson-part: try-it-choose-a-principal-angle -->

Evaluate arcsin(sin(5π/4)), arccos(cos(−5π/6)) and arctan(tan(2π/3)). Does arctan(tan(π/2)) make sense?

<!-- /lesson-part -->

<!-- lesson-part: explain-choose-a-principal-angle -->

**Check your work.** At 5π/4 the height is −√2/2. Reflect across the vertical axis to keep that height on the right semicircle, at **−π/4**. At −5π/6 the horizontal coordinate is −√3/2. Reflect across the horizontal axis to reach the upper semicircle at **5π/6**. The slope −√3 gives **−π/3** on the right. The final expression is undefined because tan(π/2) is undefined before the inverse can act.

<!-- /lesson-part -->

<!-- lesson-part: parent-choose-a-principal-angle -->

**Parent bridge.** Ask which coordinate or slope is given and which half of the circle the inverse may use. Compare open and closed ends.

<!-- /lesson-part -->

<!-- lesson-part: standards-choose-a-principal-angle -->

Standards · [HSF-TF.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->

## Recover all crossings

<!-- lesson-part: solve-the-model -->

Assume uniform rotation, radius 6 cm and center height 10 cm. The marker starts at the middle moving up. A full turn takes 12 seconds because (π/6) · 12 = 2π. The possible heights range from **4 to 16 cm**, so 14 is attainable.

Set 10 + 6 sin(πt/6) = 14. Subtract 10 and divide by 6 to get **sin(πt/6) = 2/3**.

![The target at fourteen centimeters crosses the height curve four times as the marker makes one and a half turns during eighteen seconds.](camera-times.svg)

[Open the full-size crossings](camera-times.svg).

In **radian mode** compute α = arcsin(2/3) ≈ 0.729728. On the first turn the same height occurs at **π − α ≈ 2.411865**. Divide each angle by the angular rate π/6 radians per second.

* Rising, t = 6α/π ≈ **1.3937 s**.
* Falling, t = 6(π − α)/π ≈ **4.6063 s**.

Add 12 seconds to each. In the closed interval from 0 through 18 seconds record at approximately **1.39, 4.61, 13.39 and 16.61 seconds**. Subtracting a period gives negative times and adding another gives times beyond 18. Each pair is symmetric about a high point, at 3 or 15 seconds. Use the unrounded α for accurate timing.

<!-- /lesson-part -->

<!-- lesson-part: check-the-threshold -->

Check the exact first time. Substitution gives 10 + 6 sin(α) = 10 + 6 · 2/3 = **14 cm**. The reflected angle has the same sine, and adding 12 seconds adds 2π to the argument. If the camera runs only in whole seconds, none of these four exact times is available. Use finer timing or state a tolerance.

At **16 cm** we need sine 1. Reflection gives the same angle π/2, so count each peak only once, at 3 and 15 seconds. At **10 cm** include both endpoints and the middle crossings, giving 0, 6, 12, 18 seconds. At **17 cm** the required sine would be 7/6. No time works.

Compare an actual timed peak with the prediction. A persistent shift could mean the start position was different. Increasing delays from turn to turn would suggest checking the assumed rotation rate.

<!-- /lesson-part -->

<!-- lesson-part: try-it-recover-crossing-times -->

Over 0 ≤ t ≤ 12 seconds use H(t) = 8 + 4 cos(πt/4) centimeters. Find all times when the height is 5 cm, to the nearest hundredth of a second. Which direction is the marker moving at each?

<!-- /lesson-part -->

<!-- lesson-part: explain-recover-crossing-times -->

**Check your work.** Solve cos(πt/4) = −3/4. In radians β = arccos(−3/4) ≈ 2.41886. The first time is 4β/π ≈ **3.08 s**. Cosine falls from 1 to −1 during the first four seconds, so the marker is falling. Reflect across the horizontal axis to keep the same cosine. The angle 2π − β gives 8 − 4β/π ≈ **4.92 s**, on the rising half of the turn. The period is 8 seconds, so **11.08 s** falling also fits. The next rising time exceeds 12. Each exact angle gives height 8 + 4(−3/4) = 5 cm.

<!-- /lesson-part -->

<!-- lesson-part: parent-recover-crossing-times -->

**Parent bridge.** Ask how many crossings are visible before using the calculator. Check the time units and whether endpoints should be counted.

<!-- /lesson-part -->

<!-- lesson-part: standards-recover-crossing-times -->

Standards · [HSF-TF.B.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->
