# Two ways to specify a curve

High school · Geometry · Equations of circles and parabolas

## Keep a fixed distance

<!-- lesson-part: square-the-radius -->

On a circle centered at (h,k) with radius r > 0, the point (x,y) is exactly r units from (h,k). The two perpendicular changes have lengths |x − h| and |y − k|. By the Pythagorean theorem,

**(x − h)² + (y − k)² = r²**.

If either change vanishes, the equation still gives the distance along the remaining direction. Conversely, any point satisfying this equation is at distance √(r²) = r from the center. So the equation gives the entire circle and nothing extra.

![A circle of radius five about (2,−1). A step three right and four up reaches the point (5,3) on the circle.](radius-change.svg)

[Open the full-size circle](radius-change.svg).

Here h = 2, k = −1 and r = 5, so the equation is **(x − 2)² + (y + 1)² = 25**. The plus sign appears because y − (−1) = y + 1. At (5,3) the sum is 3² + 4² = 25, so the point lies on the circle. At (5,4) the sum is 34, placing the point outside.

<!-- /lesson-part -->

<!-- lesson-part: complete-both-squares -->

Group the terms in **x² + y² − 4x + 2y = 20**. For each linear coefficient take half and square it. Add (−2)² = 4 and 1² = 1 to both sides.

**(x² − 4x + 4) + (y² + 2y + 1) = 20 + 4 + 1**

The left becomes (x − 2)² + (y + 1)² and the right becomes 25. Yes, the instructions agree. The center makes the two squared expressions vanish, so it is **(2,−1)**. The radius is **√25 = 5**.

If the original right side were −5, the completed right side would be zero. Only the center would work. If it were −6, we would need a sum of real squares equal to −1, impossible. Neither case gives a circle of positive radius.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-a-circle -->

Rewrite x² + 6x + y² − 8y = 11. Identify the center and radius. Decide whether (−3,−2) and (1,8) are inside, on or outside.

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-a-circle -->

**Check your work.** Add 9 and 16 to each side. **(x + 3)² + (y − 4)² = 36** gives center **(−3,4)** and radius **6**. At (−3,−2) the sum is 36, on the circle. At (1,8) the sum is 16 + 16 = 32, inside.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-a-circle -->

**Parent bridge.** Have the learner find the point that makes both squares zero. Then distinguish the radius from the number on the right.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-a-circle -->

Standards · [HSG-GPE.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->

## Compare point and line distances

<!-- lesson-part: derive-from-distances -->

A **parabola** is the set of points equally far from a fixed point, the **focus**, and a fixed line, the **directrix**, with the focus off the line. Measure distance to the line along a perpendicular.

For P(x,y) and directrix y = −1 the foot of the perpendicular is T(x,−1). The distances are **PT = |y + 1|** and **PF = √((x − 2)² + (y − 3)²)**.

![The focus is at (2,3). A point (6,3) on the parabola has equal lengths four to the focus and to the directrix below. The vertex is (2,1).](equal-focus.svg)

[Open the full-size parabola](equal-focus.svg).

Equate the lengths and square. Both are nonnegative, so this step works in both directions.

1. (x − 2)² + (y − 3)² = (y + 1)².
2. Subtract (y − 3)². For the difference of squares (y + 1)² − (y − 3)², the bases differ by 4 and add to 2y − 2. Their difference times their sum gives 4(2y − 2).
3. **(x − 2)² = 8(y − 1)**, or **y = 1 + (x − 2)²/8**.

Every solution gives equal squared distances and therefore equal distances. This proves that the graph is precisely the requested set. The square cannot be negative. The lowest point, or **vertex**, is **(2,1)**, halfway from F to the line along the axis x = 2. At (6,3), both distances are 4.

<!-- /lesson-part -->

<!-- lesson-part: change-the-axis -->

Let (h,k) be the vertex and p ≠ 0 the signed vertical change to the focus. The focus is (h,k + p) and the directrix is y = k − p. The same subtraction gives

**(x − h)² = (y − k + p)² − (y − k − p)² = 4p(y − k)**.

The parabola opens upward if p is positive and downward if p is negative. For example, with F still at (2,3) but directrix y = 7, the vertex is (2,5), p = −2 and the rule is (x − 2)² = −8(y − 5).

A vertical directrix exchanges the coordinate roles. Take focus (−2,1) and line x = 2. Equal squared distances give **(x + 2)² + (y − 1)² = (x − 2)²**, hence **(y − 1)² = −8x**. The vertex is (0,1), and the graph opens left. For negative x there are two possible y values, so the whole curve is not a function of x.

<!-- /lesson-part -->

<!-- lesson-part: try-it-derive-a-parabola -->

Derive the equation for focus (5,−2) and directrix x = 1. Identify the vertex and opening direction. Name two points on the curve at x = 5 and check the distances.

<!-- /lesson-part -->

<!-- lesson-part: explain-derive-a-parabola -->

**Check your work.** Set (x − 5)² + (y + 2)² = (x − 1)². Subtract (x − 5)². Factor the difference on the right to get (x − 1)² − (x − 5)² = 4(2x − 6). Hence **(y + 2)² = 8(x − 3)**. The vertex is **(3,−2)** and the curve opens right. At x = 5, y + 2 = ±4, giving **(5,2) and (5,−6)**. Both are 4 units from the focus and 4 from the line. Squaring preserved equality because the original distances were nonnegative.

<!-- /lesson-part -->

<!-- lesson-part: parent-derive-a-parabola -->

**Parent bridge.** Ask why the shortest segment to the directrix must be perpendicular. Locate the vertex before doing any algebra.

<!-- /lesson-part -->

<!-- lesson-part: standards-derive-a-parabola -->

Standards · [HSG-GPE.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=78)

<!-- /lesson-part -->
