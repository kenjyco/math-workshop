# The most area from a fixed fence

High school · Algebra and Functions · Modeling with quadratics

## The best use of a fence

<!-- lesson-part: factor-for-zeros -->

Let x and w be side lengths in meters. From **2x + 2w = 24** we get w = 12 − x. So the area in square meters is

**A(x) = x(12 − x) = 12x − x²**.

Read the expanded expression backward. Both terms have a factor x. Pull it out to get **x(12 − x)**. A product of real numbers is zero only if at least one factor is zero. Indeed, if the first is nonzero, divide by it to force the second to be zero. So the **zeros** are x = 0 and x = 12.

The graph of the formula meets the horizontal axis at (0, 0) and (12, 0). The vertical intercept is (0, 0). Each end describes a collapsed rectangle. A usable garden requires **0 < x < 12**. Values outside that interval would give at least one nonpositive side.

| x (m) | 0 | 2 | 4 | 6 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|---|
| Area (m²) | 0 | 20 | 32 | 36 | 32 | 20 | 0 |

Plot these pairs and draw a smooth downward-opening parabola. The matching pairs exchange length and width. The table suggests a maximum at 6, but it omits many possible lengths.

<!-- /lesson-part -->

<!-- lesson-part: complete-for-a-maximum -->

Factor the minus sign from −x² + 12x to get −(x² − 12x). Half the coefficient −12 is −6. Squaring that gives 36, the term needed in (x − 6)². Add and subtract it **inside** the parentheses.

**−(x² − 12x + 36 − 36) = 36 − (x − 6)².**

Every real square is nonnegative. Therefore **A ≤ 36**, with equality only at x = 6. The maximum occurs at the vertex **(6, 36)** and the best garden is a **6 m by 6 m square**. Check its perimeter, 4 × 6 = 24 m.

![The area parabola has vertex (6,36) and limiting zeros at 0 and 12. Points (4,32) and (8,32) share the same height.](garden-parabola.svg)

[Open the full-size area graph](garden-parabola.svg).

The **axis of symmetry** is x = 6. At 6 − d and 6 + d the square is d² either way. A 4 m by 8 m garden gives 36 − 2² = 32 square meters, a loss of 4. Even a half-meter change loses 0.25 square meter.

If a path limits one side to at most 5 meters, the square is no longer available. The closest allowed x to 6 is **5**, giving 35 m² with the other side 7 m. Check the constraints before using a vertex.

<!-- /lesson-part -->

<!-- lesson-part: try-it-choose-a-quadratic-form -->

Write the area function for a rectangle using all 28 meters. Give expanded, factored and vertex forms. Interpret the zeros and maximum. Sketch the graph and check two widths equally far from the axis. Which dimensions give the largest area if the width cannot exceed 4.5 m?

<!-- /lesson-part -->

<!-- lesson-part: explain-choose-a-quadratic-form -->

**Check your work.** The sides sum to 14. The area is **14x − x² = x(14 − x) = 49 − (x − 7)²**. Plot a downward parabola with limiting ends (0, 0), (14, 0) and vertex (7, 49). Widths 5 and 9 both give 45. The zeros collapse a side. Only the **7 m square** reaches **49 m²**. With the new limit, the closest allowed width to 7 is 4.5 m. Any smaller width increases the square we subtract. Choose **4.5 m by 9.5 m**. The area is 49 − 2.5² = **42.75 m²**. Check with 4.5 × 9.5.

<!-- /lesson-part -->

<!-- lesson-part: parent-choose-a-quadratic-form -->

**Parent bridge.** Ask which form makes a particular question easiest. Check that the same width produces the same number in every form.

<!-- /lesson-part -->

<!-- lesson-part: standards-choose-a-quadratic-form -->

Standards · [HSA-SSE.B.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64) · [HSA-SSE.B.3.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64) · [HSF-IF.C.7.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69) · [HSF-IF.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69) · [HSF-IF.C.8.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69) · [HSA-SSE.B.3.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=64)

<!-- /lesson-part -->
