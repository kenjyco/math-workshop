# Two circles for the same triangle

High school · Geometry · Circumcenter and incenter

## Find two different centers

<!-- lesson-part: locate-the-circumcenter -->

The **circumcircle** passes through the three vertices of a triangle. To find its center O, use a compass and straightedge.

1. With the same opening greater than half AB, strike arcs from A and B crossing twice. Join the crossings to make the perpendicular bisector of AB.
2. Repeat for AC. Mark the intersection O of the two bisectors. They meet because AB and AC have different directions.
3. Draw the circle centered at O with radius OA.

![On a right triangle with legs eight and six the perpendicular bisectors of the legs meet halfway along the hypotenuse. The circle through all three vertices has radius five.](circumcircle.svg)

[Open the full-size circumcircle](circumcircle.svg).

Why does it work? OA = OB by the first bisector, and OA = OC by the second. Thus OB = OC too. The third bisector must pass through O. No other center works because the first two bisectors have only one intersection.

In the plate, those lines are **x = 4 and y = 3**, so **O(4,3)** is the midpoint of BC. The radius is √(4² + 3²) = **5 cm**. This fits the right-angle theorem since BC is a diameter.

Do not insist that O be inside. For example, with base endpoints (−4,0) and (4,0) and third vertex (0,2), the point (0,−3) is 5 units from every corner and lies outside.

<!-- /lesson-part -->

<!-- lesson-part: locate-the-incenter -->

For the **incircle**, measure distance to each side line along a perpendicular. A point on the internal angle bisector has equal distances to the two lines because reflection exchanges them.

1. At A mark equal distances along the two rays. From those marks strike equal arcs meeting inside the angle. Join A to that crossing to bisect the angle.
2. Do the same at B. The two internal bisectors meet inside the triangle at I. Each runs to the opposite side, so the two segments cross.
3. Drop a perpendicular from I to AB, meeting at T. With center I and radius IT draw the circle.

![The incircle is centered two units from each leg. Dashed bisectors from A and B meet at I. The radius IT meets the bottom leg at a right angle.](incircle.svg)

[Open the full-size incircle](incircle.svg).

The first bisector equalizes distances to AB and AC. The second equalizes distances to AB and BC. So the same radius reaches all three lines at right angles, giving tangency. These contacts lie on the sides. The disk stays in each inward half-plane because its radius is exactly the distance to that boundary. Their common region is the triangle.

For our plate try **I(2,2)**. The radii to the coordinate axes are 2 cm. From I to (3.2,3.6) on BC the change is (1.2,1.6), of length 2. That line has slope 4/3 while BC has slope −3/4. To check perpendicularity directly, a quarter turn of (1.2,1.6) gives (−1.6,1.2), one fifth of the change from B to C. So the **2 cm** circle touches all three sides. Its center differs from O.

<!-- /lesson-part -->

<!-- lesson-part: try-it-construct-triangle-circles -->

Draw a triangle with corners (0,0), (15,0) and (0,8). Construct the circumcircle and incircle. Read the centers and radii from your drawing. Check the distances from the first center to the vertices. For the second circle, test whether (75/17,96/17) is its contact point on the sloping side.

<!-- /lesson-part -->

<!-- lesson-part: explain-construct-triangle-circles -->

**Check your work.** The perpendicular bisectors of the legs meet at **(7.5,4)**. Each vertex is 7.5 units across and 4 units up or down from there. The circumradius is √(7.5² + 4²) = √72.25 = **8.5**.

Bisect the right angle and one other angle internally. Drop a perpendicular from their intersection to a leg to set the compass. To check the radius r exactly, join the intersection to all three vertices. This splits the area into three triangles, each with height r. The sloping side has length √(15² + 8²) = 17, so

**60 = (15 × 8)/2 = (15 + 8 + 17)r/2 = 20r.**

Thus r = **3**. The center lies 3 units from each axis, at **(3,3)**.

The two ends of the sloping side satisfy 8x + 15y = 120. The proposed point is between them on this line since (8 × 75 + 15 × 96)/17 = 120 and its x-coordinate lies between 0 and 15. From the center the change is (24/17,45/17), of length √(24² + 45²)/17 = 51/17 = 3. Turning that change a quarter turn gives (−45/17,24/17), which is 3/17 of the side’s change (−15,8). The radius is perpendicular to the side, so the point is the contact.

<!-- /lesson-part -->

<!-- lesson-part: parent-construct-triangle-circles -->

**Parent bridge.** Ask whether the radius ends at a vertex or on a side. Try making each circle first on paper, then checking coordinates.

<!-- /lesson-part -->

<!-- lesson-part: standards-construct-triangle-circles -->

Standards · [HSG-C.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=77)

<!-- /lesson-part -->
