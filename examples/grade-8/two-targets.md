# One triangle and two targets

Grade 8 · Congruence, dilation and similarity

## Two target triangles

<!-- lesson-part: fit-by-motion -->

Two figures are **congruent** if one can be carried onto the other by rigid motions. A flip is allowed. Every corresponding point must match.

![A triangle with legs two and one turns a quarter turn about the origin and then moves four right and four down to Target I.](turn-and-slide.svg)

[Open the full-size matching triangles](turn-and-slide.svg).

At P the longer leg runs 2 units right. At the first corner of Target I it runs 2 units up. Try a **90° counterclockwise rotation about the origin**. Use (x, y) → (−y, x).

| Stage | P | Q | R |
|---|---|---|---|
| Start | (1, 1) | (3, 1) | (1, 2) |
| After turn | (−1, 1) | (−1, 3) | (−2, 1) |
| Then 4 right and 4 down | (3, −3) | (3, −1) | (2, −3) |

To find the slide, compare (−1, 1) with (3, −3). The changes are +4 and −4. The same slide lands the other two points correctly. Each side goes to the segment joining its new endpoints, so **the whole triangle matches**.

<!-- /lesson-part -->

<!-- lesson-part: include-a-dilation -->

Target II has legs **4 and 2**. No rigid motion can turn a 2-unit leg into a 4-unit leg. Use a **dilation**, which scales every distance from a chosen center by the same positive factor along the ray from that center. The center stays fixed.

After the same quarter turn, double about the origin. Each coordinate doubles, so **(x, y) → (2x, 2y)** for this step.

| Stage | P | Q | R |
|---|---|---|---|
| After turn | (−1, 1) | (−1, 3) | (−2, 1) |
| After dilation | (−2, 2) | (−2, 6) | (−4, 2) |
| Then 6 right and 6 down | (4, −4) | (4, 0) | (2, −4) |

Use the table to plot Target II and check the intermediate positions. Both legs and the slanted side double in length. The angle openings stay the same.

Figures are **similar** when rigid motions and dilations can carry one onto the other. This triangle is similar to both targets. Only Target I is congruent to it. A scale factor of 1 needs no resizing.

<!-- /lesson-part -->

<!-- lesson-part: try-it-match-two-triangles -->

**Start with (2, −1), (2, 2), (4, −1).** Match the target (−6, −3), (−6, 6), (−12, −3) in order. Find a reflection followed by a dilation. Give the mirror line, center and scale factor. Are the triangles congruent?

<!-- /lesson-part -->

<!-- lesson-part: explain-match-two-triangles -->

**Check your work.** The first side grows from 3 to 9 units, suggesting a factor of 9 ÷ 3 = **3**. Divide the target coordinates by 3 to undo a dilation about **(0, 0)**. That leaves (−2, −1), (−2, 2), (−4, −1). Compared with the start, only the x signs have changed. Reflect across the **y-axis**, then triple both coordinates. The triangles are **similar**. Their different side lengths rule out congruence.

<!-- /lesson-part -->

<!-- lesson-part: parent-match-two-triangles -->

**Parent bridge.** Track both legs from the right angle. If the lengths match after a turn but the short leg points the wrong way, consider a reflection.

<!-- /lesson-part -->

<!-- lesson-part: standards-match-two-triangles -->

Standards · [8.G.A.2](https://www.thecorestandards.org/Math/Content/8/G/A/2/) · [8.G.A.3](https://www.thecorestandards.org/Math/Content/8/G/A/3/) · [8.G.A.4](https://www.thecorestandards.org/Math/Content/8/G/A/4/)

<!-- /lesson-part -->
