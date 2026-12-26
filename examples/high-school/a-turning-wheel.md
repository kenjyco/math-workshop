# A height that repeats

High school · Functions · Periodic graphs and modeling

## Choose a starting point

<!-- lesson-part: set-the-wave -->

Model the wheel as a vertical circle with a fixed axle and a steady turning speed. Treat the mark as a point on the rim. Height is measured from the table in centimeters, with t in seconds.

* The **midline** is halfway between the extreme heights, at (14 + 2)/2 = **8 cm**. That is the axle height.
* The **amplitude** is the greatest distance from that midline, (14 − 2)/2 = **6 cm**. That is the radius.
* The **period** is the time for one complete repeating cycle, **8 seconds**. The **frequency** is 1/8 cycle per second. A turn of 2π radians in 8 seconds gives a rate of π/4 radians per second.

Measure the turn from the upward radius. The vertical component of a unit radius starting at the top is the **cosine** of this angle. To see why, turn the usual unit-circle diagram a quarter turn counterclockwise. Its old horizontal component now points upward. Multiply by 6 and add 8.

**H(t) = 8 + 6 cos(πt/4)**

t in seconds | 0 | 2 | 4 | 6 | 8
---|---|---|---|---|---
Turn in radians | 0 | π/2 | π | 3π/2 | 2π
Height in cm | 14 | 8 | 2 | 8 | 14

![A cosine wave starts at 14, crosses the dashed midline at 8, bottoms at 2 and returns to 14 after eight seconds. The pattern repeats.](wheel-graph.svg)

[Open the full-size height graph](wheel-graph.svg).

Sketch the smooth changes through the five points, flattening at the top and bottom. Repeat every 8 seconds while the motion continues. In radian mode a calculator gives **H(3) = 8 + 6 cos(3π/4) ≈ 3.76 cm**. This falls between the readings at seconds 2 and 4. At 11 seconds, one period later, the prediction is the same.

<!-- /lesson-part -->

<!-- lesson-part: revise-the-start -->

Suppose a second recording starts at height 8 cm, reaches 14 cm two seconds later, then returns to 8 cm at second 4. The original rule predicts 14 at the start, so its **phase**, the position within the cycle at time zero, is wrong.

Start the pointer horizontally to the right and turn it counterclockwise. Its vertical coordinate is now the sine of the angle from that horizontal direction. Try

**S(t) = 8 + 6 sin(πt/4)**.

Plot the heights **8, 14, 8, 2, 8** at t = 0, 2, 4, 6, 8. The first three agree with the recording. This is the first graph shifted two seconds to the right, since its peak now occurs at 2 seconds. If the mark started at 8 and headed down, we would use **8 − 6 sin(πt/4)** instead. The shared starting height alone cannot choose the sign.

For a chosen midline m, amplitude A > 0 and frequency f > 0, a top start gives **m + A cos(2πft)**. Multiplying frequency by two halves the period. If later peaks stop coming at equal intervals, a constant f no longer fits. Check several cycles before extending the prediction.

<!-- /lesson-part -->

<!-- lesson-part: try-it-model-a-wheel -->

A sensor moves between heights of 6 and 16 cm in a sinusoidal pattern. One cycle takes 12 seconds. It starts halfway between those heights and moves downward. Give the midline, amplitude and frequency. Write a model, predict the heights at seconds 3 and 9, and explain what a reading of 16 cm at second 3 would suggest. Sketch the cycle and show what changes for a rising start.

<!-- /lesson-part -->

<!-- lesson-part: explain-model-a-wheel -->

**Check your work.** Average the two heights for the midline, (6 + 16)/2 = **11 cm**. The amplitude is 16 − 11 = **5 cm**. The frequency is **1/12 cycle per second**, or 2π/12 = π/6 radians per second.

At the midline a sine term starts at zero. Subtract it so the height falls at first. Use **11 − 5 sin(πt/6)**. At 3 seconds the sine is 1, giving **6 cm**. At 9 seconds the sine is −1, giving **16 cm**.

A peak at second 3 suggests a rising start. Check the initial direction before changing the sign. At 0, 3, 6, 9 and 12 seconds, sketch a smooth wave through 11, 6, 11, 16, 11. For a rising start use 11 + 5 sin(πt/6), giving 11, 16, 11, 6, 11. The two graphs are reflections across the midline at 11 cm.

<!-- /lesson-part -->

<!-- lesson-part: parent-model-a-wheel -->

**Parent bridge.** Ask which observations fix the axle, radius and speed. Sketch one cycle before using the calculator.

<!-- /lesson-part -->

<!-- lesson-part: standards-model-a-wheel -->

Standards · [HSF-TF.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71) · [HSF-IF.C.7.e](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->

## Turn a line through vertical

<!-- lesson-part: graph-tangent -->

The point (cos t, sin t) on the line gives the change from the origin. For a nonvertical line the slope is **tan t = sin t / cos t**.

At t = 0 the slope is 0. Halfway to vertical, at π/4, the rise equals the run, so the slope is 1. At −π/4 it is −1. As t approaches π/2 from the left, the run approaches zero through positive values while the rise approaches 1. The slope grows without bound. Just beyond π/2 the run is a tiny negative number and the slope is very negative.

![Three increasing branches are separated at minus pi over two and pi over two. Each crosses the horizontal axis at a multiple of pi.](slope-graph.svg)

[Open the full-size tangent graph](slope-graph.svg).

Draw dashed guides at **π/2 + kπ** for integers k. These vertical asymptotes mark excluded inputs. Draw the rising branch between −π/2 and π/2 through those three points. Repeat it every **π radians**, since a half turn puts the same line through the origin. The zeros are exactly kπ, so no smaller positive period works.

There is no amplitude because the values are unbounded. The graph crosses y = 0 at each branch center, but there is no pair of extreme values to average into a midline.

<!-- /lesson-part -->

<!-- lesson-part: test-tangent-window -->

In radian mode plot tan t from −π to π with vertical bounds −4 and 4. Compare a table near π/2 ≈ 1.571. At 1.56 the value is about **92.62**. At 1.58 it is about **−108.65**. Both lie outside that window.

A nearly vertical stroke joining the two samples would falsely suggest every intermediate slope was attained there. Check the denominator. There is no point at π/2. Plot the intervals separately if needed.

<!-- /lesson-part -->

<!-- lesson-part: try-it-sketch-a-tangent -->

Sketch the branch from π/2 to 3π/2. Identify the excluded endpoints, where the slope is zero and where it is −1 and 1. Explain why a full turn is also a repeat.

<!-- /lesson-part -->

<!-- lesson-part: explain-sketch-a-tangent -->

**Check your work.** Both endpoints are excluded because the line is vertical there. Draw dashed guides at π/2 and 3π/2. Shift the original branch by π, adding π to each input and keeping its slope. The slope is −1 at **3π/4**, zero at **π**, and 1 at **5π/4**. Draw a rising curve through these points, falling without bound toward the left guide and rising without bound toward the right guide. A full turn consists of two half turns, so 2π also repeats the graph.

<!-- /lesson-part -->

<!-- lesson-part: parent-sketch-a-tangent -->

**Parent bridge.** Ask what the line is doing when its slope leaves the viewing window. Check where the slope becomes undefined.

<!-- /lesson-part -->

<!-- lesson-part: standards-sketch-a-tangent -->

Standards · [HSF-IF.C.7.e](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->
