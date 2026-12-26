# Estimate a height from a sight line

High school · Geometry · Indirect measurement

## Measure from eye level

<!-- lesson-part: solve-a-sighting -->

Treat the pole as vertical, the ground as level and the sight as a straight line to the very top. Measure the **angle of elevation** upward from the horizontal through the eye. The 24 m distance is a horizontal run.

![A dashed horizontal from eye to pole forms the base of a right triangle. The sight rises at thirty-five degrees. The lower 1.6 meters of pole lie below the triangle.](sight-height.svg)

[Open the full-size sight diagram](sight-height.svg).

Let h be the vertical rise from eye level to the top, in meters. The run is adjacent to 35° and h is opposite. Use a calculator in **degree mode**. Check that tan 45° gives 1.

1. **tan 35° = h/24**, so h = 24 tan 35° ≈ 16.805 m.
2. Add the part below eye level. The predicted pole height is **h + 1.6 ≈ 18.4 m**.
3. The straight sight length is √(24² + h²) ≈ **29.3 m** by the Pythagorean theorem. Check it with 24/cos 35°. The two acute angles are 35° and 55°.

The sight length exceeds either leg. The rise is less than 24 m, as expected for an angle below 45°. If the base of the pole is above the observer’s ground level, adding 1.6 m would overestimate the pole. Use the actual vertical distance from the base to eye level instead.

<!-- /lesson-part -->

<!-- lesson-part: test-a-reading -->

If the true angle could be anywhere from 34° to 36°, repeat the height calculation at both ends. A steeper sight over the same run means more rise. The predicted range is about **17.8 to 19.0 m**, holding the other measurements fixed. Report about **18 m** with that uncertainty. A string of decimal places would suggest more precision than the reading supports.

Suppose a second sight to a marker gives a known rise of 18 m over that same 24 m run. Which angle fits? Its tangent must be 18/24 = 0.75. Use **inverse tangent**, written arctan or tan⁻¹ on a calculator, to find the acute angle with that ratio. This key asks for an angle. Taking the reciprocal would instead give 4/3.

**arctan(0.75) ≈ 36.87°**. Check by applying tangent in degree mode. The straight distance is √(18² + 24²) = 30 m. Looking back down from the marker, the **angle of depression** below a horizontal is the same 36.87° to this precision, by alternate interior angles.

<!-- /lesson-part -->

<!-- lesson-part: try-it-measure-with-an-angle -->

On level ground an instrument 1.5 m high is 20 m from a vertical wall. It sights the top at 30° above horizontal. Find the wall height and the line-of-sight length. If the angle reading could be off by up to 1°, estimate a range for the wall height. A separate target is 20 m horizontally from the instrument and 10 m above its lens. Find its elevation angle.

<!-- /lesson-part -->

<!-- lesson-part: explain-measure-with-an-angle -->

**Check your work.** The rise is 20 tan 30° ≈ 11.55 m. Adding 1.5 m to the unrounded rise gives 13.047… m, or **about 13.0 m**. The sight length is 20/cos 30° ≈ **23.1 m**, agreeing with √(20² + 11.55²) to a tenth. With the endpoints 29° and 31°, the total heights are about **12.6 and 13.5 m**.

For the second target the rise is half the run, so expect less than 45°. Use arctan(10/20) ≈ **26.6°**. Check that 20 tan 26.6° is about 10 m.

<!-- /lesson-part -->

<!-- lesson-part: parent-measure-with-an-angle -->

**Parent bridge.** Ask where the right triangle actually starts. Estimate whether the rise should exceed the run, and check the calculator’s angle setting.

<!-- /lesson-part -->

<!-- lesson-part: standards-measure-with-an-angle -->

Standards · [HSG-SRT.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
