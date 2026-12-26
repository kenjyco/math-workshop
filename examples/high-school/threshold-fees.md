# At the exact cutoff

High school · Functions · Piecewise, step and absolute value graphs

## Matching an endpoint to a rule

<!-- lesson-part: assign-a-step -->

Let m be mass in kilograms and P(m) the fee in dollars. Use a **piecewise** rule. Each input uses just the row whose condition is true.

| Mass | P(m) |
|---|---|
| 0 < m ≤ 1 | 4 |
| 1 < m ≤ 2 | 7 |
| 2 < m ≤ 3 | 9 |

Draw horizontal segments, since each price stays constant across its interval. Mark each left endpoint open and its right endpoint filled. At m = 1 the filled point is **(1, 4)** and the open point is **(1, 7)**. Do not draw a vertical segment. That would assign many prices to one mass.

![Three horizontal steps have open left ends and filled right ends. Below, distance from the target mass follows two straight segments meeting at (1,0).](parcel-fees.svg)

[Open the full-size fee and distance graphs](parcel-fees.svg).

So P(0.99) = P(1) = **4**, while P(1.01) = **7**. The domain is 0 < m ≤ 3 and the range is just **{4, 7, 9}**. A mass of zero or more than 3 kg has no price under these rules.

<!-- /lesson-part -->

<!-- lesson-part: read-the-corner -->

The distance from target is **D(m) = |m − 1|** kilograms. On the accepted parcel domain use

- **1 − m** for 0 < m ≤ 1, since the parcel is at or below target,
- **m − 1** for 1 < m ≤ 3, since the parcel is above target.

Draw from an open point at (0, 1) down to (1, 0), then up to (3, 2). Include the vertex (1, 0) once. The two expressions agree at 1. The direction changes, with **no jump**. Both 0.75 kg and 1.25 kg are 0.25 kg from target even though they have different fees.

On all real inputs the graph y = |x − 1| continues in both directions. Its minimum is 0, its axis of symmetry is x = 1 and its range is y ≥ 0. The restricted parcel graph has range **0 through 2** and lacks the full symmetry because its two arms have different lengths.

A different carrier keeps a $4 base charge through 1 kg, then adds $2 for each extra kilogram, including fractional parts. Its piecewise fee is **4** for 0 < m ≤ 1 and **4 + 2(m − 1)** for 1 < m ≤ 3. Sketch a horizontal segment from open (0, 4) to filled (1, 4), then a rising segment from that same join through (2, 6) to filled (3, 8). The second rule starts where the first ends, so there is a bend but no jump.

<!-- /lesson-part -->

<!-- lesson-part: try-it-graph-a-cutoff -->

A service charges $5 for 0 < m < 2 and $8 for 2 ≤ m ≤ 4. Sketch its fee and |m − 2| on the same domain in separate panels. Give the values at 1.9, 2 and 2.1 kg. Where are the open points? A clerk fills in both (2, 5) and (2, 8). Explain the error.

<!-- /lesson-part -->

<!-- lesson-part: explain-graph-a-cutoff -->

**Check your work.** The fee segments have open ends at **(0, 5) and (2, 5)** and filled ends at **(2, 8) and (4, 8)**. At 2 kg only the second condition holds. Filling both points assigns two fees to one mass. Fees are $5, $8 and $8. The distance graph runs from open (0, 2) down to filled (2, 0) and up to filled (4, 2). The distances are **0.1, 0 and 0.1 kg**.

<!-- /lesson-part -->

<!-- lesson-part: parent-graph-a-cutoff -->

**Parent bridge.** Ask your learner to put a ruler vertically through a cutoff and count the filled points only. Then compare how each graph behaves just before and after that input.

<!-- /lesson-part -->

<!-- lesson-part: standards-graph-a-cutoff -->

Standards · [HSF-IF.C.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69) · [HSF-IF.C.7.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->
