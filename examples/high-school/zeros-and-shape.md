# A crossing and a touch

High school · Algebra and Functions · Polynomial graphs

## Multiplicities on a graph

<!-- lesson-part: read-the-factors -->

Let t be hours relative to noon. From t = −3 through t = 2, the target minus the actual reading is modeled by P(t) = t³ − 3t + 2. Factor the cubic as **P(t) = (t + 2)(t − 1)²**. Expanding the square gives t² − 2t + 1, and multiplying back gives t³ − 3t + 2. The only zeros are **−2 and 1**, meaning agreement at **10 a.m. and 1 p.m.**

The number of copies of a factor is its **multiplicity**. Away from t = 1 the square is positive, so P has the sign of t + 2.

| Interval | Example | Sign of P |
|---|---|---|
| t < −2 | P(−3) = −16 | Negative |
| −2 < t < 1 | P(0) = 2 | Positive |
| t > 1 | P(2) = 4 | Positive |

The graph **crosses** at −2. At 1 the output touches zero and turns back to positive values. Only the first meeting changes which reading is larger. At noon the difference is 2, the vertical intercept.

![The cubic rises through negative two, passes through (−1,4) and (0,2), touches the axis at one and rises again.](cubic-touch.svg)

[Open the full-size polynomial sketch](cubic-touch.svg).

For a real zero a, write P(t) = (t − a)ᵐ Q(t) with Q(a) ≠ 0. Near a the polynomial Q keeps its sign because it is continuous and nonzero there. The power changes sign only for odd m. Thus odd multiplicity gives a crossing and even multiplicity gives a touch.

<!-- /lesson-part -->

<!-- lesson-part: check-the-ends -->

To sketch the full polynomial, add P(−1) = 4 to the table. Draw a smooth curve through the marked readings, crossing at −2, descending to touch at 1 and then rising. A rough sketch need not assign exact locations to turning points from sparse samples.

For large |t| compare P(t) to t³. For t ≠ 0,

**P(t)/t³ = 1 − 3/t² + 2/t³**.

The last two fractions shrink toward zero as |t| grows, so P behaves like t³ far out. The left end goes down without bound and the right end rises without bound. In general divide by the leading term of a nonconstant polynomial. Every lower power contributes a constant divided by a positive power of t, so the ratio approaches 1. An even leading power gives ends in the same direction. An odd one gives opposite directions. A negative leading coefficient reverses them.

This describes the formula. The test itself supports only **−3 ≤ t ≤ 2**. The graph cannot predict tomorrow’s equipment readings without new evidence.

<!-- /lesson-part -->

<!-- lesson-part: try-it-sketch-from-factors -->

Sketch R(x) = −(x + 1)²(x − 3). Give the zeros and multiplicities, the vertical intercept, the signs in the three intervals and the directions of the ends. Check by evaluating at −2 and 4.

<!-- /lesson-part -->

<!-- lesson-part: explain-sketch-from-factors -->

**Check your work.** At **−1** the multiplicity is 2, so the graph touches. At **3** the multiplicity is 1, so it crosses. The vertical intercept is R(0) = **3**. Away from −1 the sign agrees with 3 − x, giving positive, positive, negative. R(−2) = 5 and R(4) = −25. The leading term is −x³, so the left end rises and the right falls.

<!-- /lesson-part -->

<!-- lesson-part: parent-sketch-from-factors -->

**Parent bridge.** Ask whether the sign on the far side of a zero is the same as on the near side. Check a point in each interval before joining the curve.

<!-- /lesson-part -->

<!-- lesson-part: standards-sketch-from-factors -->

Standards · [HSA-APR.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64) · [HSF-IF.C.7.c](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->
