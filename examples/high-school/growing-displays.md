# Two displays that start alike

High school · Functions · Sequences

## A function of the stage number

<!-- lesson-part: start-a-sequence -->

A **sequence** is a function whose inputs are indices from a set of integers. Here n is a stage number, 1, 2, 3, … . A **recursive** description gives starting information and a method to calculate later values from earlier ones.

- **A(1) = 3** and **A(n + 1) = A(n) + 3** for n ≥ 1. This is arithmetic with common difference 3.
- **B(1) = 3** and **B(n + 1) = 2B(n)** for n ≥ 1. This is geometric with common ratio 2.

| Stage | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| A | 3 | 6 | 9 | 12 | 15 | 18 |
| B | 3 | 6 | 12 | 24 | 48 | 96 |

![On the same axes the two sets of dots agree at one and two, then separate until the sixth stage shows 18 versus 96 tiles.](stage-counts.svg)

[Open the full-size stage plot](stage-counts.svg).

Each update gives exactly one next count, so the start and the update fix every later term. With no starting value “add three” could generate many sequences. There is no stage 2.5. Keep the dots separate even though one set lines up.

<!-- /lesson-part -->

<!-- lesson-part: count-the-updates -->

There are **n − 1 updates** from stage 1 to stage n. A formula using just n is **explicit**.

- Add 3 that many times. **A(n) = 3 + 3(n − 1) = 3n**.
- Multiply by 2 that many times. **B(n) = 3 × 2^(n − 1)**.

Stage 6 gives **18 and 96 tiles**. The first stage is a useful check. The exponent must be zero to start B at 3. Using n there would start it at 6.

Go backward from the formulas. A(1) = 3 and A(n + 1) − A(n) = 3(n + 1) − 3n = 3. Also B(1) = 3 and B(n + 1)/B(n) = 2ⁿ/2^(n − 1) = 2. This division is valid because B(n) is positive.

For a first term a at index 1 the same counting gives **a + (n − 1)d** with difference d, or **a × r^(n − 1)** with nonzero ratio r. If the first index is 0, count n updates instead. These models assume enough tiles. With just 60 available, B can reach stage 5 but cannot build stage 6.

<!-- /lesson-part -->

<!-- lesson-part: try-it-translate-a-sequence -->

At week 0 a tray has five plants. Plan A adds four per week. Plan B triples the number each week. Write recursive and explicit rules and find both counts in week 3. A different sequence starts at n = 1 with formula C(n) = 40 × (1/2)^(n − 1). Translate it to a recurrence.

<!-- /lesson-part -->

<!-- lesson-part: explain-translate-a-sequence -->

**Check your work.** Use whole weeks n ≥ 0. Both starts are 5. **A(n + 1) = A(n) + 4** gives **A(n) = 5 + 4n**, so A(3) = 17. **B(n + 1) = 3B(n)** gives **B(n) = 5 × 3ⁿ**, so B(3) = 135. For C use **C(1) = 40** and **C(n + 1) = C(n)/2** for n ≥ 1, because one more exponent multiplies by 1/2.

<!-- /lesson-part -->

<!-- lesson-part: parent-translate-a-sequence -->

**Parent bridge.** Ask how many times the update has been applied at the starting index. Changing the starting index changes the exponent without changing the growth process.

<!-- /lesson-part -->

<!-- lesson-part: standards-translate-a-sequence -->

Standards · [HSF-IF.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69) · [HSF-BF.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.A.1.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->
