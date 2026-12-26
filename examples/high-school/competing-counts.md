# Two photographs of a display

High school · Functions · Building and testing growth rules

## Reconstruct two rules

<!-- lesson-part: infer-a-factor -->

Read each photo as a point. The horizontal coordinate is the stage n, starting at 0. The vertical coordinate is the number of bulbs.

![The only recorded points are stage zero with four bulbs and stage two with sixteen bulbs.](two-photos.svg)

[Open the full-size photo graph](two-photos.svg).

Stage n | 0 | 1 | 2
---|---|---|---
Count | 4 | ? | 16

A **linear** model adds a fixed number per step. The slope is (16 − 4)/(2 − 0) = **6 bulbs per stage**. Starting with four gives the arithmetic sequence **L(n) = 4 + 6n**.

An **exponential** model multiplies by a fixed positive factor r. Two steps give 4r² = 16. Thus r² = 4 and **r = 2**. Starting with four gives the geometric sequence **E(n) = 4 · 2ⁿ**. Each stage adds 100% of the current count.

So both construction stories fit. At stage 1 we predict **10** for adding six and **8** for doubling. Ask for that photo. A count of 9 would force us to reconsider both stories. A count of 8 would distinguish these two, but it could still fit other rules.

The same algebra gives continuous models if equal fractions of an interval follow the same law. For example, if a volume goes from 4 L to 16 L in two hours, steady filling gives 4 + 6t liters and steady proportional growth gives 4 · 2ᵗ liters after t hours. At half an hour those predict 7 L and 4√2 L. The display has only whole stages.

<!-- /lesson-part -->

<!-- lesson-part: prove-growth-laws -->

Try two-stage jumps. From stage 0 to stage 2 the line gains 12 and the exponential multiplies by 4. From stage 1 to stage 3 the counts change from 10 to 22 and from 8 to 32. Why do the same tests keep working?

Take **any** starting input x and step h within the domain.

* For L(x) = a + mx, subtract. L(x + h) − L(x) = a + mx + mh − (a + mx) = **mh**.
* For E(x) = A · bˣ with A ≠ 0 and b > 0, divide. E(x + h)/E(x) = (A · bˣ · bʰ)/(A · bˣ) = **bʰ**.

Neither result depends on x. A fixed step therefore produces equal differences for a line and equal factors for an exponential. Use **equal input intervals** when testing data. A positive constant sequence passes both tests with difference 0 and factor 1.

<!-- /lesson-part -->

<!-- lesson-part: try-it-choose-a-growth-rule -->

At stages 1 and 3 a display has 6 and 54 lights. Fit both kinds of rule, using stage 1 as the start. What stage 2 counts would separate them? Check each rule over two steps starting at a different stage.

<!-- /lesson-part -->

<!-- lesson-part: explain-choose-a-growth-rule -->

**Check your work.** There are n − 1 steps from the first photo to stage n. The gain is (54 − 6)/2 = 24 per step. **6 + 24(n − 1)** gives 30 at stage 2. The positive factor solves r² = 54/6 = 9, so **6 · 3^(n − 1)** gives 18.

Check from stage 2 to 4. The linear count rises from 30 to 78, again adding 48. The exponential count rises from 18 to 162, again multiplying by 9.

<!-- /lesson-part -->

<!-- lesson-part: parent-choose-a-growth-rule -->

**Parent bridge.** Return to the first display with 4 and 16 bulbs. Ask why a factor of four across two stages means doubling each time. Have the learner say which measurement is missing.

<!-- /lesson-part -->

<!-- lesson-part: standards-choose-a-growth-rule -->

Standards · [HSF-LE.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-LE.A.1.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-LE.A.1.c](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-LE.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71) · [HSF-LE.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71) · [HSF-LE.A.1.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->

## Look past the first few points

<!-- lesson-part: expand-the-window -->

At whole stages n starting with 0, compare **L = 4 + 6n**, **Q = 4 + 4n² − 2n** and **E = 4 · 2ⁿ**. The new quadratic could come from four square arrays of side n with 2n bulbs removed in total, plus four fixed corner lights.

Stage | L | Q | E
---|---|---|---
0 | 4 | 4 | 4
1 | 10 | 6 | 8
2 | 16 | 16 | 16
3 | 22 | 34 | 32
4 | 28 | 60 | 64
5 | 34 | 94 | 128
6 | 40 | 136 | 256

![At stages zero and two all three marks share a center. The triangle leads at three and the ring leads from four through six.](later-stages.svg)

[Open the full-size stage graph](later-stages.svg).

The stage 3 leader is Q by just two bulbs over E. At stage 4, E has doubled to 64 and passed both rivals. A large vertical scale can hide the small differences, so read the exact counts too. If we have **150 bulbs** and reuse them, E first exceeds the supply at stage 6. Its later counts describe demand, even if the display cannot be built.

<!-- /lesson-part -->

<!-- lesson-part: test-a-cube -->

Could a higher power keep the lead? Compare n³ with 2ⁿ.

n | 4 | 8 | 9 | 10 | 12
---|---|---|---|---|---
n³ | 64 | 512 | 729 | 1000 | 1728
2ⁿ | 16 | 256 | 512 | 1024 | 4096

At 10 the order switches. From then on the cube multiplies at each step by (1 + 1/n)³, at most 1.1³ = 1.331, while the other count doubles. Here we can justify why the lead lasts.

This illustrates a general trend. For any fixed positive whole power k, the step factor (1 + 1/n)ᵏ approaches 1 as n grows. A fixed exponential growth factor above 1 eventually beats that factor by a fixed margin. Repeating the advantage can overcome any fixed starting gap in the ratio. Even a polynomial with many terms is bounded above for n ≥ 1 by its highest power times the sum of the absolute coefficients. Early readings alone can be very misleading.

<!-- /lesson-part -->

<!-- lesson-part: try-it-compare-later-stages -->

Compare 3ⁿ with 5n² at stages 2, 3, 4 and 5. Find the first lead for 3ⁿ in that window. Explain why it keeps the lead for later whole stages.

<!-- /lesson-part -->

<!-- lesson-part: explain-compare-later-stages -->

**Check your work.** The counts are 9 against 20, 27 against 45, **81 against 80** and 243 against 125. The first lead in this window occurs at stage 4. For n ≥ 4 the quadratic factor is (1 + 1/n)² ≤ (5/4)² = 25/16. Tripling grows faster at every later step.

<!-- /lesson-part -->

<!-- lesson-part: parent-compare-later-stages -->

**Parent bridge.** Cover the final rows and ask for a prediction. Discuss how a change of scale can conceal small differences.

<!-- /lesson-part -->

<!-- lesson-part: standards-compare-later-stages -->

Standards · [HSF-LE.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=71)

<!-- /lesson-part -->
