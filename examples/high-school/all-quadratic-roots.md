# Counting roots over the complex numbers

High school · Advanced (+) · Number and Quantity · Polynomial identities

## Extend an identity

<!-- lesson-part: extend-two-squares -->

For any complex u and v, distributing gives **(u − v)(u + v) = u² − v²**. The two mixed terms cancel since uv = vu. In particular, put v = 2i so that v² = −4. Then

**x² + 4 = x² − (2i)² = (x − 2i)(x + 2i)**.

The roots are 2i and −2i. Neither is a real input to the real graph. Multiplying back gives x² + 2ix − 2ix − 4i² = x² + 4. The identity holds at every complex x.

More generally **u² + w² = (u − iw)(u + iw)**. This works even when u and w are polynomials, since the same distributive steps apply.

<!-- /lesson-part -->

<!-- lesson-part: shift-the-pair -->

Take u = x − 1 and w = 3. Then

**(x − 1)² + 9 = (x − 1 − 3i)(x − 1 + 3i)**.

Setting the factors equal to zero gives **1 + 3i and 1 − 3i**. These conjugates have sum 2 and product 10, as required by x² − 2x + 10.

![Roots of three shifted quadratics on the complex plane. The pair above and below one meets at one and splits along the real axis as the added constant decreases.](root-directions.svg)

[Open the full-size comparison](root-directions.svg).

Change the added constant to 0. The two factors both become x − 1, so 1 has **multiplicity two**. Change it to −9. Now the roots are **1 ± 3**, or −2 and 4. The real graph has gone from no x-intercepts to one to two. The complex root count, including repeats, has stayed at two.

<!-- /lesson-part -->

<!-- lesson-part: try-it-split-a-sum-of-squares -->

Factor x² + 4x + 20 over the complex numbers and check by multiplication. Which constant in place of 20 gives a repeated root?

<!-- /lesson-part -->

<!-- lesson-part: explain-split-a-sum-of-squares -->

**Check your work.** Use 4 of the 20 to complete the square. This leaves 16, which is −(4i)². Write **(x + 2)² + 16 = (x + 2 − 4i)(x + 2 + 4i)**. The mixed imaginary terms cancel, leaving (x + 2)² − (4i)² = x² + 4x + 4 + 16. Replacing 20 by **4** leaves (x + 2)² with root −2 twice.

<!-- /lesson-part -->

<!-- lesson-part: parent-split-a-sum-of-squares -->

**Parent bridge.** Distinguish an x-intercept in a graph with real inputs from a point representing a root in the complex plane. Ask what stays constant across the three cases.

<!-- /lesson-part -->

<!-- lesson-part: standards-split-a-sum-of-squares -->

Standards · [HSN-CN.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60) · [HSN-CN.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60)

<!-- /lesson-part -->

## Count with multiplicity

<!-- lesson-part: construct-a-square-root -->

We need a number s with s² = D for every complex D. For real D use its ordinary nonnegative square root if D ≥ 0 and use i√(−D) otherwise.

Now let **D = u + vi** with real u,v and v ≠ 0. If s = p + qi, we want p² − q² = u and 2pq = v. Squaring these two equations and adding gives **(p² + q²)² = u² + v²**. Call √(u² + v²) by the name r. Since p² + q² is nonnegative, we need p² + q² = r.

Add this equation to p² − q² = u. The q² terms cancel, leaving 2p² = r + u. This tells us how to find p. Once p is nonzero we can use 2pq = v to recover q, including its sign.

Since v ≠ 0, r > |u|. Choose

**p = √((r + u)/2)** and **q = v/(2p)**.

The denominator is nonzero. Check q² = v²/[2(r + u)] = (r − u)/2 because v² = (r − u)(r + u). Thus p² − q² = u and 2pq = v, exactly as required. For D = 3 − 4i this gives r = 5, p = 2 and q = −1. Indeed (2 − i)² = 3 − 4i.

<!-- /lesson-part -->

<!-- lesson-part: factor-the-quadratic -->

The **Fundamental Theorem of Algebra** says every nonconstant polynomial with complex coefficients has a complex root. Repeatedly factor out a linear term for a root until only the leading constant remains. Equivalently, a polynomial of degree n ≥ 1 has exactly n complex roots **counted with multiplicity**. We will prove the quadratic case here.

Let P(x) = ax² + bx + c, with complex coefficients and a ≠ 0. Put **D = b² − 4ac**. We have just shown that some s satisfies s² = D. Now complete the square without dividing by x.

**4aP(x) = (2ax + b)² − D = (2ax + b − s)(2ax + b + s)**.

Factor 2a out of each linear factor and divide by 4a. The result is **P(x) = a(x − r₁)(x − r₂)** with

**r₁ = (−b + s)/(2a)** and **r₂ = (−b − s)/(2a)**.

A product of nonzero complex numbers cannot vanish because each has a reciprocal. These two factors therefore account for every root. If D ≠ 0 then s ≠ 0 and the roots differ. If D = 0 both factors have the same root, which occurs twice. This proves the count without assuming real coefficients or proving the theorem for higher degrees.

<!-- /lesson-part -->

<!-- lesson-part: try-it-count-quadratic-roots -->

Factor x² − 2ix − 1 and x² − (1 + i)x + i. Give the roots with multiplicities. Must every nonreal root in these examples come with its conjugate?

<!-- /lesson-part -->

<!-- lesson-part: explain-count-quadratic-roots -->

**Check your work.** The first is **(x − i)²**, since i² = −1. Root i occurs twice. The second is **(x − 1)(x − i)**, with 1 and i each once. Neither has −i as a root. For a quadratic with real coefficients, conjugating a root also gives a root because conjugation preserves sums and products and leaves the coefficients unchanged. Here conjugating the equation would change the coefficient of x.

<!-- /lesson-part -->

<!-- lesson-part: parent-count-quadratic-roots -->

**Parent bridge.** Ask why two distinct roots and one double root give the same count. Locate the step that guarantees the discriminant has a square root.

<!-- /lesson-part -->

<!-- lesson-part: standards-count-quadratic-roots -->

Standards · [HSN-CN.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=60)

<!-- /lesson-part -->
