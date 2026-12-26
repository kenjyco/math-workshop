# A point on a turning radius

High school · Functions · Unit-circle coordinates

## Give a turn a direction

<!-- lesson-part: read-a-unit-arc -->

The **unit circle** is centered at (0,0) and has radius 1. Start at **(1,0)**. Let the real input t measure a turn in radians. Travel counterclockwise for positive t and clockwise for negative t.

Since arc length equals radius times angle in radians for a positive turn, traveling one unit on this circle gives **one radian**. That is 180°/π ≈ 57.3°, less than a quarter turn. The distance traveled for either direction is **|t|** in a single continuous turn, counting every lap.

![The radius turns counterclockwise from the positive horizontal axis by one radian. The point on the circle is in the first quadrant. Its horizontal and vertical projections form a right triangle.](one-radian.svg)

[Open the full-size unit circle](one-radian.svg).

One full lap takes 2π units of travel. Repeating as many laps as needed and then traveling the remaining distance locates the endpoint for **every real t**. The start is fixed and the direction comes from the sign, so each input gives exactly one point. Distinct inputs can reach the same point.

* At π/2 the endpoint is (0,1).
* At 5π/2 = 2π + π/2 it is again (0,1).
* At −π/2 it is (0,−1), the same endpoint as at 3π/2.

Angles sharing the same final ray are called **coterminal**.

<!-- /lesson-part -->

<!-- lesson-part: extend-the-ratios -->

Call the endpoint (x,y). For a first-quadrant turn between 0 and π/2, drop a perpendicular to the horizontal axis. The right triangle has adjacent side x, opposite side y and hypotenuse 1. Thus cosine is x/1 and sine is y/1.

Keep the coordinate rule even when the point crosses an axis. For **every real t**, define **cos t = x** and **sin t = y**. For x ≠ 0 define **tan t = y/x**. At t = 1 a calculator in **radian mode** gives (cos 1, sin 1) ≈ (0.5403, 0.8415). The tangent is about 1.5574.

At π the point is (−1,0). Its cosine is −1 and its sine and tangent are zero. Lengths in a triangle cannot be negative, but a coordinate can.

At the top and bottom, x = 0. So tangent is **undefined** at π/2 + kπ for every integer k. These are the only exclusions because they describe exactly the two vertical rays, with every possible extra turn.

<!-- /lesson-part -->

<!-- lesson-part: try-it-trace-a-radian -->

Locate the endpoint after −5π/2 radians. State the distance traveled and the sine, cosine and tangent. Give the shortest positive turn to the same point. How far would you travel if you kept going clockwise for one more complete lap after the original turn? Which function values would change?

<!-- /lesson-part -->

<!-- lesson-part: explain-trace-a-radian -->

**Check your work.** Travel clockwise one full turn and another quarter to **(0,−1)**. The distance traveled is **5π/2**. Sine is −1 and cosine is 0. Tangent is undefined because the horizontal coordinate is zero. The shortest positive turn to the bottom goes through three quarters of a circle, or **3π/2**. For the extra clockwise lap, add 2π to the distance and subtract 2π from the signed input. The new input is −9π/2 and the total distance is **9π/2**. The endpoint is unchanged, so sine and cosine stay the same and tangent remains undefined.

<!-- /lesson-part -->

<!-- lesson-part: parent-trace-a-radian -->

**Parent bridge.** Ask why the distance traveled cannot be negative. Have the learner name the first coordinate before naming the function that reads it.

<!-- /lesson-part -->

<!-- lesson-part: standards-trace-a-radian -->

Standards · [HSF-TF.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71) · [HSF-TF.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->

## Use the circle equation

<!-- lesson-part: prove-the-identity -->

At the end of turn t, the point (x,y) = (cos t, sin t) lies one unit from the origin. The distance formula gives x² + y² = 1. Substituting proves the **Pythagorean identity**

**sin² t + cos² t = 1**.

The notation sin² t means (sin t)². The argument also works on the axes. This is an identity because it holds for every real t.

If sin t = 3/5, then cos² t = 1 − 9/25 = 16/25. The two possible horizontal coordinates are **±4/5**.

![The horizontal line at height three fifths meets the unit circle at negative four fifths and positive four fifths horizontally. The left point is in quadrant II.](two-cosines.svg)

[Open the full-size sign diagram](two-cosines.svg).

Quadrant II is left of the vertical axis and above the horizontal axis. So **cos t = −4/5** and **tan t = (3/5)/(−4/5) = −3/4**. In quadrant I the same sine would have given a positive cosine and tangent.

<!-- /lesson-part -->

<!-- lesson-part: start-from-a-ratio -->

**Given cosine.** If cos t = −5/13 in quadrant III, sin² t = 1 − 25/169 = 144/169. Both coordinates are negative. Thus **sin t = −12/13** and **tan t = 12/5**.

**Given tangent.** Suppose tan t = −3/4 in quadrant IV. This means y/x = −3/4, so y = −3x/4. Substitute into x² + y² = 1.

**x² + 9x²/16 = 1**, so x² = 16/25.

Quadrant IV has x positive and y negative, giving **cos t = 4/5 and sin t = −3/5**. Check that the squares sum to 1 and the quotient is −3/4. Quadrant II can give the same quotient with both signs reversed.

<!-- /lesson-part -->

<!-- lesson-part: try-it-recover-trig-values -->

A turn has tangent 8/15 and ends in quadrant III. Determine its sine and cosine exactly. Explain why a report of tangent 8/15 in quadrant II and a separate report of sine 1.1 are each impossible.

<!-- /lesson-part -->

<!-- lesson-part: explain-recover-trig-values -->

**Check your work.** Since y/x = 8/15, write y = 8x/15. The circle gives x² + 64x²/225 = 1, so 289x² = 225. Taking both square roots gives x = ±15/17. Quadrant III puts us left of the origin and below it, so **cos t = −15/17** and **sin t = (8/15)(−15/17) = −8/17**. Check that dividing the two negative coordinates gives positive 8/15.

In quadrant II the quotient is negative. No point of the unit circle can have a vertical coordinate above 1, since y² = 1 − x² ≤ 1.

<!-- /lesson-part -->

<!-- lesson-part: parent-recover-trig-values -->

**Parent bridge.** Ask for a sketch showing which side of each axis the point must occupy. Check the quotient after choosing the square-root signs.

<!-- /lesson-part -->

<!-- lesson-part: standards-recover-trig-values -->

Standards · [HSF-TF.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->
