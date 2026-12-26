# From time to area and back

High school · Advanced (+) · Functions · Composition

## Chain two measurements

<!-- lesson-part: chain-with-units -->

Assume the patch stays circular and entirely on the page. For time t in seconds, use **R(t) = 1 + 0.5t** centimeters on 0 ≤ t ≤ 6. For any nonnegative radius r in centimeters, use **A(r) = πr²** square centimeters.

The **composition** A ∘ R takes t to R(t), then uses that number in the radius slot of A.

**(A ∘ R)(t) = A(R(t)) = π(1 + 0.5t)²**.

![Three circular patches at zero, two and four seconds. The radii are one, two and three centimeters. Their areas are one, four and nine times pi square centimeters.](spreading-circles.svg)

[Open the full-size comparison](spreading-circles.svg).

At 4 seconds the radius is 3 cm and the area **9π cm²**. At 2 seconds it is 4π cm². Equal time steps need not produce equal area changes. Multiplying A(t) by R(t) would not substitute the radius into the area rule.

In general, to form f(g(x)), x must belong to the domain of g **and** g(x) must belong to the domain of f. Here every measured time works because all resulting radii are between 1 and 4 cm. Reversing to R(A(r)) would send square centimeters into a time input, which makes no sense for this model.

<!-- /lesson-part -->

<!-- lesson-part: reverse-the-steps -->

Let H(t) = π(1 + t/2)². Its output interval is π through 16π cm². For an area a in this interval, take **√(a/π)** for the nonnegative radius. Subtract the starting radius and divide by the growth rate. The inverse is

**T(a) = 2(√(a/π) − 1)** seconds.

At a = 9π we recover 2(3 − 1) = **4 seconds**. Verify both orders.

* T(H(t)) = 2(√((1 + t/2)²) − 1) = t since 1 + t/2 is positive throughout 0 ≤ t ≤ 6.
* H(T(a)) = π(1 + √(a/π) − 1)² = a for π ≤ a ≤ 16π.

The formulas might produce a number beyond these intervals, but the observation supports only this span. If the patch reaches the edge of the page sooner, shorten the domain or revise the shape model.

<!-- /lesson-part -->

<!-- lesson-part: try-it-compose-a-radius -->

A round patch has radius R(t) = 2 + 3t centimeters from 0 to 2 seconds. Compose with A(r) = πr². Find the area range and the inverse time rule. Check both compositions and use the inverse at 25π cm².

<!-- /lesson-part -->

<!-- lesson-part: explain-compose-a-radius -->

**Check your work.** The composite is **π(2 + 3t)²** with range **4π to 64π cm²**. Recover time with **(√(a/π) − 2)/3**. A forward trip followed by this rule gives (2 + 3t − 2)/3 = t because the radius is positive. Starting from area, the recovered radius is √(a/π), whose square times π is a. At 25π cm² the time is **1 second**.

<!-- /lesson-part -->

<!-- lesson-part: parent-compose-a-radius -->

**Parent bridge.** Ask the learner to name the units before and after each rule. Then trace an area backward to its time.

<!-- /lesson-part -->

<!-- lesson-part: standards-compose-a-radius -->

Standards · [HSF-BF.A.1.c](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.B.4.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->
