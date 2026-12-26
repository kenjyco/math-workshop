# Use a smaller triangle inside a larger one

High school · Geometry · Proportions and the Pythagorean theorem

## Compare two cuts

<!-- lesson-part: derive-a-proportion -->

Assume first that DE ∥ BC with D and E strictly inside the two sides. Triangle ADE shares angle A with ABC. By corresponding angles, ∠ADE = ∠ABC. So **△ADE ∼ △ABC** by AA.

![The top portions measure six and eight, the lower portions three and four. DE is parallel to BC.](parallel-cuts.svg)

[Open the full-size frame](parallel-cuts.svg).

Let k = AD/AB = AE/AC = DE/BC. Then 0 < k < 1 and DB = (1 − k)AB while EC = (1 − k)AC. Divide the two pieces on each side.

**AD/DB = k/(1 − k) = AE/EC**

That proves proportional division. In our frame k = 6/9 = 8/12 = 2/3. Both part-to-rest ratios equal 2. If the base is 15 cm, we expect a **10 cm** crossbar, since the bar uses the part-to-whole ratio.

<!-- /lesson-part -->

<!-- lesson-part: reverse-the-proportion -->

Now start only with **AD/DB = AE/EC**. Draw the unique parallel to BC through D. Call its crossing with AC point F. Since D lies inside AB, this parallel cuts AC between A and C. By the result just proved, AF/FC = AD/DB.

Why must F be E? For any given ratio r > 0 of first piece to remainder, the first piece is **r/(1 + r)** of the whole. Indeed if its length is x on a side of length s then x = r(s − x), so x = rs/(1 + r). There is only one such point. Thus AF = AE and the actual crossbar is parallel.

For the measured frame **6/3 = 8/4**, so the test passes. If E slips one centimeter toward C, the ratio becomes 9/3 = 3. That contradicts the necessary ratio 2, so the new bar is not parallel.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-side-splitter -->

On one side a fastener splits 20 cm into 8 cm from the apex and 12 cm beyond it. The other side is 35 cm long and the base is 27.5 cm. Place the second fastener for a parallel bar. Predict the bar length and check both ratios.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-side-splitter -->

**Check your work.** Use 8/20 = 2/5. Place the fastener (2/5) × 35 = **14 cm** from the apex, leaving 21 cm. Check that 14/35 = 2/5 too. The equality 8/12 = 14/21 = 2/3 forces parallelism by the converse. Use the part of the **whole** side to scale the base. The bar is (2/5) × 27.5 = **11 cm**.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-side-splitter -->

**Parent bridge.** Ask which lengths are whole sides before setting up a ratio. Check that the part-to-rest comparison is kept separate from the scale factor.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-side-splitter -->

Standards · [HSG-SRT.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->

## Split the hypotenuse

<!-- lesson-part: match-three-right-triangles -->

Let △ABC be right at C and let CD be perpendicular to hypotenuse AB. Call AC = b, BC = a, AB = c, AD = p and DB = q. Then p + q = c.

![The altitude CD splits AB into AD and DB. The right angles are at C in the whole triangle and at D in each part.](altitude-parts.svg)

[Open the full-size altitude diagram](altitude-parts.svg).

* **△ACD ∼ △ABC** by the common angle at A and right angles at D and C. The small hypotenuse AC matches AB. Thus AD/AC = AC/AB, or **p/b = b/c**. Hence b² = cp.
* **△CBD ∼ △ABC** by the common angle at B and the right angles. This time BD/BC = BC/AB, so **q/a = a/c**. Hence a² = cq.

Add to get **a² + b² = cq + cp = c(q + p) = c²**. This proof uses AA and side ratios. It never assumes the equation it is trying to prove.

<!-- /lesson-part -->

<!-- lesson-part: recover-the-pieces -->

Set b = 3, a = 4 and c = 5. Then **p = 9/5 and q = 16/5**, which add to 5. The shorter piece sits by the shorter leg.

Compare the small triangles directly. Since △ACD ∼ △CBD, **AD/CD = CD/BD**. Thus CD² = pq. Taking the positive root gives **CD = √(144/25) = 12/5**. This is the geometric mean of the two pieces.

Check the area. Using the legs gives (3 · 4)/2 = 6 square units. Using the hypotenuse and altitude gives (5 · 12/5)/2 = 6 too.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-pythagoras-by-aa -->

The altitude to the hypotenuse of a right triangle splits it into lengths 4 and 9. Find both legs and the altitude exactly. Check the sum of the squared legs and the area in two ways.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-pythagoras-by-aa -->

**Check your work.** The hypotenuse is 13. The squared legs are 13 · 4 and 13 · 9, so the legs are **2√13 and 3√13**. Their squares sum to 52 + 117 = 169 = 13². The altitude is **√(4 · 9) = 6**. The area is (2√13 · 3√13)/2 = 39 or (13 · 6)/2 = 39 square units.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-pythagoras-by-aa -->

**Parent bridge.** Ask which side is opposite the right angle in each triangle. Have the learner point to the small hypotenuse before writing a proportion.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-pythagoras-by-aa -->

Standards · [HSG-SRT.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-SRT.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
