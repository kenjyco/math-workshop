# Reading two velocities at once

High school · Advanced (+) · Number and Quantity · Vector operations

## Cross a river

<!-- lesson-part: build-a-parallelogram -->

**Velocity** includes direction. Its magnitude is **speed**. Use the same east and north axes and the same units for both velocities. In one second the boat moves 4 m through the water while the water shifts 3 m along the bank.

* **End to end.** Draw u = ⟨4, 0⟩, then copy v = ⟨0, 3⟩ with its tail at the tip of u. The resultant goes from the first tail to the last tip.
* **Components.** Add the east changes and the north changes separately. The velocity relative to the bank is **u + v = ⟨4, 3⟩ m/s**.
* **Parallelogram.** Start u and v at the same tail. Copy each to the tip of the other. The opposite sides are equal and parallel. The diagonal from the common tail reaches the same sum in either order.

![Four east and three north in either order outline a rectangle. Its diagonal points northeast and has length five.](velocity-box.svg)

[Open the full-size parallelogram](velocity-box.svg).

The speed is **5 m/s** by the Pythagorean theorem. The direction is **36.87° north of east** to two decimals. Check after 10 s. The boat has moved 40 m east and 30 m north, a straight-line distance of 50 m.

Why less than 7 m/s? The diagonal shortcuts the two sides. In general **‖u + v‖ ≤ ‖u‖ + ‖v‖** by the triangle inequality. For nonzero vectors equality requires the same direction. A 3 m/s eastward current would give 7 m/s east. A 3 m/s westward current would leave only 1 m/s east.

<!-- /lesson-part -->

<!-- lesson-part: resolve-a-heading -->

Measure angles counterclockwise from east. A speed s at angle θ gives **⟨s cos θ, s sin θ⟩** because the unit point in that direction is (cos θ, sin θ).

Suppose the boat makes 6 m/s at 120° through the water and the current makes 2 m/s at 30°. In m/s their components are **⟨−3, 3√3⟩** and **⟨√3, 1⟩**.

![Two oblique arrows add to a diagonal that points slightly west of north. The east component is negative and the north component is positive.](angled-velocity.svg)

[Open the full-size angled velocities](angled-velocity.svg).

The sum is **⟨√3 − 3, 3√3 + 1⟩**, approximately ⟨−1.27, 6.20⟩. The squared length is (√3 − 3)² + (3√3 + 1)² = 40. The speed is **√40 m/s ≈ 6.32 m/s**. The two headings differ by 90°, so 6² + 2² checks the square.

The sum points west of north. In degree mode, arctan((3 − √3)/(3√3 + 1)) ≈ 11.57° measures the deviation from north. Report **101.57° counterclockwise from east**. Read a purely vertical direction directly and leave direction undefined if the sum vanishes.

<!-- /lesson-part -->

<!-- lesson-part: try-it-combine-velocities -->

Draw and add velocities of 4 m/s at 30° and 4 m/s at 150°, using the same angle convention. Find the resultant speed and direction. Which change to the second angle gives zero?

<!-- /lesson-part -->

<!-- lesson-part: explain-combine-velocities -->

**Check your work.** The components are ⟨2√3, 2⟩ and ⟨−2√3, 2⟩. Horizontal changes cancel. The diagonal is **⟨0, 4⟩ m/s**, so the speed is **4 m/s** due north at **90°**. Turning the second heading to **210°** makes it opposite the first with equal speed, giving zero.

<!-- /lesson-part -->

<!-- lesson-part: parent-combine-velocities -->

**Parent bridge.** Ask which velocity is measured relative to water and which relative to land. Draw the sum in both orders.

<!-- /lesson-part -->

<!-- lesson-part: standards-combine-velocities -->

Standards · [HSN-VM.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.B.4.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.B.4.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->

## Choose a correction

<!-- lesson-part: connect-the-tips -->

Write v = ⟨0, 4⟩ for the target and w = ⟨3, 0⟩ for the current in m/s. The missing boat velocity b must satisfy **w + b = v**.

Place w and v at the same tail. Draw the arrow **from the tip of w to the tip of v**. It completes the trip from the common tail to the target, so it is **b = v − w**. Reversing the connector would give w − v.

![From the tip three units east draw an arrow to the tip four units north. A parallel copy from zero ends three units west and four north.](course-correction.svg)

[Open the full-size difference](course-correction.svg).

Equivalently, add **−w**, the additive inverse of w. It has the same magnitude, opposite direction for w ≠ 0, and w + (−w) = ⟨0, 0⟩. Attach it to v. The new endpoint gives the same displacement as the connector.

By components **v − w = ⟨0 − 3, 4 − 0⟩ = ⟨−3, 4⟩ m/s**.

<!-- /lesson-part -->

<!-- lesson-part: cancel-a-current -->

The required speed through the water is **√(9 + 16) = 5 m/s**. Aim arctan(3/4) ≈ **36.87° west of north**. The westward component cancels the eastward drift and the northward component is 4 m/s. In 15 s the boat advances 60 m north relative to the bank.

If the boat can manage only 4 m/s through the water, this schedule is impossible. It can still go due north relative to land. The westward component must be 3 m/s. The largest possible northward component is **√(4² − 3²) = √7 m/s**, about 2.65 m/s. The right triangle sets this limit.

<!-- /lesson-part -->

<!-- lesson-part: try-it-subtract-velocities -->

The current is now 2 m/s west and the target is 3 m/s north. Draw the directed difference. Give the required speed and direction through the water. Can a boat limited to 3.5 m/s meet the target?

<!-- /lesson-part -->

<!-- lesson-part: explain-subtract-velocities -->

**Check your work.** Connect (−2, 0) to (0, 3). The result **⟨2, 3⟩ m/s** adds to the current to give ⟨0, 3⟩. Aim arctan(2/3) ≈ **33.69° east of north**. The speed **√13 m/s ≈ 3.61 m/s** exceeds the limit, so the target is out of reach.

<!-- /lesson-part -->

<!-- lesson-part: parent-subtract-velocities -->

**Parent bridge.** Ask which arrow must be added to the current. Confirm the direction by checking the resulting horizontal component.

<!-- /lesson-part -->

<!-- lesson-part: standards-subtract-velocities -->

Standards · [HSN-VM.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.B.4.c](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->
