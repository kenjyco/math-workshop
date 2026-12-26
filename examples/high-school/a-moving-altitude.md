# The foot of a perpendicular

High school · Advanced (+) · Geometry · Area and measurement

## Extend a base

<!-- lesson-part: drop-a-height -->

In triangle ABC name each side for the angle opposite it. Let **BC = a**, **CA = b** and **AB = c**. Place C at (0,0) and B at (a,0), with A above the horizontal axis. The angle at C is between 0° and 180°. From the unit circle, A has coordinates **(b cos C, b sin C)**.

Draw AH perpendicular to the line through C and B. Its foot H has horizontal coordinate b cos C. For acute C this is positive. For a right angle H = C. For obtuse C the coordinate is negative, so extend the base past C. Even for acute C the foot could lie beyond B if b cos C > a.

![An obtuse triangle has horizontal base CB. The foot H of the perpendicular from A lies to the left of C. The altitude is positive although the horizontal projection is negative.](outside-foot.svg)

[Open the full-size altitude](outside-foot.svg).

The perpendicular height in every case is **b sin C**. This remains positive because A is above the base line. Base times height divided by two gives area

**K = (1/2)ab sin C**.

For a = 8 m, b = 6 m and C = 120°, H is 3 m left of C. The height is 6 · √3/2 = 3√3 m. The area is **12√3 m²**, about 20.78 m². Changing C to 60° gives the same height and area, but a different third side.

<!-- /lesson-part -->

<!-- lesson-part: derive-the-cosine-law -->

The signed horizontal change from A to B is a − b cos C. The vertical change is −b sin C. Apply the distance formula.

**c² = (a − b cos C)² + (b sin C)²**

Expand to get a² − 2ab cos C + b²(cos² C + sin² C). The parenthesis is 1. This proves the **Law of Cosines**,

**c² = a² + b² − 2ab cos C**.

Permuting the names puts any desired side on the left, with its opposite angle inside the cosine.

For the paths with C = 120°, cos C = −1/2, so c² = 64 + 36 + 48 = 148. Take the positive length **c = 2√37 m ≈ 12.17 m**. The external altitude checks this directly, since 11² + (3√3)² = 148.

At 60° instead, c² = 100 − 48 = 52. At 90°, cosine vanishes and **c = √100 = 10 m**, the Pythagorean case. To recover the included angle from all three sides, rearrange to **cos C = (a² + b² − c²)/(2ab)** and take inverse cosine. A triangle angle lies between 0° and 180°, where cosine gives only one answer.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-triangle-laws -->

Two paths are 5 m and 7 m long and meet at 60°. Find the triangular area and the distance between endpoints. Reverse the calculation to recover the angle. Then predict the effect of changing it to 120°.

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-triangle-laws -->

**Check your work.** The area is **35√3/4 m²**. The squared distance is 25 + 49 − 35 = 39, so the length is **√39 m**. The cosine is (74 − 39)/70 = 1/2, giving **60°**. At 120° the area is unchanged and the length grows to **√109 m**, since the last term becomes +35.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-triangle-laws -->

**Parent bridge.** Ask which change can be negative and which measurement is a length. Check the case where the projection is zero.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-triangle-laws -->

Standards · [HSG-SRT.D.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.D.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.D.11](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
