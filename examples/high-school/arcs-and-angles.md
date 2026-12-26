# Two posts on a circle

High school · Geometry · Chords, tangents and angles

## Look from the center and the rim

<!-- lesson-part: identify-the-arc -->

The segment AB is a **chord**. The radii OA and OB give a **central angle** at O. The angle at V with chords VA and VB as its sides is an **inscribed angle**. It intercepts the arc AB **not containing V**. Measure an arc in degrees by the turn about O that traces it.

![The posts span 120° at the center. V is on the longer arc, looking toward the 120° arc. A diameter VD splits the angle at V.](rim-angle.svg)

[Open the full-size angle diagram](rim-angle.svg).

Here is the rule we will prove. **The inscribed angle measures half its intercepted arc in degrees.** On the long arc, V sees the short arc, so ∠AVB = 120°/2 = **60°**. Move V along the same arc and the angle stays 60°. Move V onto the short arc and it sees the **240°** arc instead. The angle becomes **120°**. At A or B itself one of the rays would be missing.

The chord alone cannot tell us which arc to take. Within one circle, equal chords do give equal **minor** arcs. Join the endpoints of each chord to O. For nondiameter chords, the resulting triangles match by SSS. Conversely, equal central angles give equal chords by SAS. Diameters all have length twice the radius and cut off semicircles.

<!-- /lesson-part -->

<!-- lesson-part: diameter-proof -->

Draw the diameter VD from the observer V. Start with a post A different from D, exchanging the names of the posts if needed. Follow the dashed line through the center O. The thick arc is the one we are measuring, away from V.

![Matching ticks on OV and OA give equal base angles α at V and A. Extending VO makes an exterior angle of 2α at O.](rim-radii.svg)

**Why does the center see twice the angle?** OV and OA are radii of the same circle. Triangle VOA is isosceles, so its base angles ∠OVA and ∠VAO are equal. Call each α. The third angle, ∠VOA, is 180° − 2α. Since OV and OD point in opposite directions, **∠AOD = 2α**. That is also the measure of arc AD away from V. Ray VD passes through O, so **∠AVD = α**, half that arc. [Open the full-size triangle](rim-radii.svg).

Keep the posts A and B fixed. Each time V moves, extend VO again to find D. If B differs from D, the same triangle argument works for B. Look at where VD falls relative to the two sight lines.

![Bottom. VD runs between VA and VB. The two arcs beside D measure 60° each and the two angles beside VD at V measure 30° each.](rim-bottom.svg)

**Bottom · Add.** Trace from VA to VD and then from VD to VB. The two turns fit together without overlap because VD is inside ∠AVB. Their arcs meet at D and together make the short arc AB. Here each arc measures 60°, so **∠AVB = 30° + 30° = (60° + 60°)/2 = 60°**. [Open Bottom full size](rim-bottom.svg).

![Opposite B. The dashed diameter is side VB itself. The 120° turn at O and the 60° turn at V both span the same thick arc.](rim-opposite.svg)

**Opposite B · Use one triangle.** The observer is across the center from B, so D is B. Ray VD is already the side VB. The first argument gives the whole angle in one step, **∠AVB = 120°/2 = 60°**. At **Opposite A**, exchange the names of the posts. [Open Opposite B full size](rim-opposite.svg).

![Far left. From VD the 75° sweep to VA includes the first 15° to VB. The outer 150° sweep from D to A includes the dashed 30° arc DB.](rim-outside.svg)

**Far left · Subtract.** VD lies outside the angle. Start at VD and turn up to VA. Of those 75°, the first 15° take you to VB. Only the turn from VB to VA belongs to the angle between the posts. Follow the outer curve from D to A too. Its first 30° take you to B. Remove that dashed piece from the full 150° to leave the thick arc BA. **∠AVB = 75° − 15° = (150° − 30°)/2 = 60°**. [Open Far left full size](rim-outside.svg).

![Top. V now stands on the short arc. The long arc through D has two 120° pieces, corresponding to two 60° angles at V.](rim-top.svg)

**Top · Change arcs.** Compare this with Bottom. V now stands on the short arc, so the arc away from V is the long one, **360° − 120° = 240°**. The diameter again falls inside the angle. Add the halves of the two 120° pieces to get **∠AVB = 60° + 60° = 120°**. [Open Top full size](rim-top.svg).

In every case the inscribed angle measures half the arc that leaves V out. In particular, if **AB is a diameter**, either semicircle measures 180° and the angle at every other point of the circle is **90°**.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-the-arc-rule -->

An observer sees a 38° angle between two posts. Find the intercepted arc in degrees, the other arc and the angle a second observer sees from that intercepted arc. How do you know the posts are not endpoints of a diameter?

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-the-arc-rule -->

**Check your work.** Twice the observed angle gives an intercepted arc of 2 × 38° = **76°**. The remaining arc is 360° − 76° = **284°**. The second observer stands on the 76° arc, so the arc away from that observer is the 284° one. The new angle is 284°/2 = **142°**. A diameter would give 180° arcs and right angles.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-the-arc-rule -->

**Parent bridge.** Cover the arc containing the observer. Ask which of the two possible turns about O corresponds to the uncovered arc.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-the-arc-rule -->

Standards · [HSG-C.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->

## Compare tangents and chords

<!-- lesson-part: prove-tangent-angles -->

A **tangent line** meets a circle at exactly one point. Why must it be perpendicular to the radius there?

Drop a perpendicular from O to the line through A, meeting it at H. If H were different from A, reflecting A across line OH would give a second point on the line the same distance from O, impossible for a tangent. Here the line misses O, since a line through O would cross twice. Thus **H = A**. Conversely, a perpendicular to OA at A is tangent. Every other point on it is farther from O by the Pythagorean theorem.

![Two tangents from P touch the circle at A and B. Both radii meet the corresponding paths at right angles. The smaller angle AOB is 120 degrees.](post-tangents.svg)

[Open the full-size tangent diagram](post-tangents.svg).

The angle APB formed by the two tangents is a **circumscribed angle**. The quadrilateral OAPB contains two right angles. Its angles total 360° because a diagonal divides it into two triangles. So **∠APB = 180° − 120° = 60°**. In general it is supplementary to the smaller central angle between the two distinct, nonopposite points of contact.

A related angle sits at A. Since OA = OB, ∠OAB = (180° − 120°)/2 = 30°. The angle between the tangent ray AP and chord AB is **90° − 30° = 60°**, half the minor arc measure.

<!-- /lesson-part -->

<!-- lesson-part: prove-cyclic-angles -->

Put four different points A, V, B and W on the circle in that order. Join them in order to get an **inscribed** or **cyclic quadrilateral**.

![A and B are endpoints of a diagonal. V and W lie on opposite arcs. The angles at V and W see the two different arcs from A to B.](cyclic-angles.svg)

[Open the full-size cyclic figure](cyclic-angles.svg).

The angle at V intercepts arc AWB. The angle at W intercepts arc AVB. These arcs together make one whole turn, so the two angles add to **(1/2) · 360° = 180°**. Here they are 60° and 120°. The same argument using endpoints V and W gives the other pair of opposite angles.

Extend one side at V. The resulting exterior angle supplements the angle at V. It must equal the opposite interior angle at W, since both supplement the same angle.

<!-- /lesson-part -->

<!-- lesson-part: try-it-prove-circle-angle-facts -->

Two tangents meet at P and touch the circle at A and B. The angle ∠APB between the rays to the contacts is 74°. Find the smaller central angle and the inscribed angles seen from the two arcs. Separately, a cyclic quadrilateral has consecutive angles 82°, 113°, x and y. Find x and y.

<!-- /lesson-part -->

<!-- lesson-part: explain-prove-circle-angle-facts -->

**Check your work.** The smaller central angle is **106°**, since 106° + 74° = 180°. An observer on the longer arc sees **53°**. On the shorter arc the angle is (360° − 106°)/2 = **127°**. In the quadrilateral x is opposite 82°, so **x = 98°**, and y is opposite 113°, so **y = 67°**.

<!-- /lesson-part -->

<!-- lesson-part: parent-prove-circle-angle-facts -->

**Parent bridge.** Ask where the vertex of each angle lies. The tangent argument uses two right angles, and the cyclic proof uses two arcs that make a full circle.

<!-- /lesson-part -->

<!-- lesson-part: standards-prove-circle-angle-facts -->

Standards · [HSG-C.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77) · [HSG-C.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
