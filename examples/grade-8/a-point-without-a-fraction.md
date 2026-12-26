# A point without a fraction name

Grade 8 · Irrational numbers and rational bounds

## Between decimal marks

<!-- lesson-part: test-rationality -->

We can show **√2 is irrational** without trying to read an endless string of digits. First ask whether an odd integer could have an even square. An odd integer has the form 2n + 1 for some integer n. Multiply it by itself.

**(2n + 1)² = 4n² + 4n + 1 = 2(2n² + 2n) + 1.**

That is one more than an even number. So an odd integer has an odd square. If a square is even, the integer we squared must be even.

Every positive rational number can be written **in lowest terms**. Divide its positive numerator and denominator by their greatest common factor, leaving no common factor greater than 1.

Suppose √2 were rational. Write it in lowest terms as **a/b** with positive integers a and b. Squaring gives **(a/b)² = 2**. Multiplying both sides by b² gives **a² = 2b²**.

1. Since a² is even, **a is even**. Write a = 2k for a whole number k.
2. Substitute to get **4k² = 2b²**. Divide both sides by 2 to get **b² = 2k²**.
3. Now b² is even, so **b is even** too.

Both would have a factor of 2. That contradicts our choice of lowest terms. If √2 were rational, there would have to be a lowest-terms fraction for it, and we have just ruled that out. The point **√2** still exists. Its exact name tells us which positive number squares to 2.

<!-- /lesson-part -->

<!-- lesson-part: narrow-the-interval -->

Squaring preserves order for positive numbers. Since 1² < 2 < 2², start between 1 and 2. Partition that unit into tenths and test the marks.

![On a line from 1 to 2 the chosen tenth is 1.4 to 1.5. Enlarging that tenth places the root between 1.41 and 1.42.](root-intervals.svg)

[Open the full-size number lines](root-intervals.svg).

| Lower square | Upper square | Interval |
|---|---|---|
| 1.4² = 1.96 | 1.5² = 2.25 | 1.4 < √2 < 1.5 |
| 1.41² = 1.9881 | 1.42² = 2.0164 | 1.41 < √2 < 1.42 |
| 1.414² = 1.999396 | 1.415² = 2.002225 | 1.414 < √2 < 1.415 |

The lower endpoints come from **truncating**, or cutting off digits. Each new interval is one tenth as wide as the previous one.

Compare **√3**. This is irrational too. Write an integer as 3n + r with remainder r equal to 0, 1 or 2. Its square is 9n² + 6nr + r². The first two terms are multiples of 3. If r is 1 or 2, then r² is 1 or 4, leaving remainder 1 in either case. Only a multiple of 3 can have a square divisible by 3.

A lowest-terms fraction a/b for √3 would give a² = 3b². Then a = 3k, so 9k² = 3b² and b² = 3k². Both a and b would share a factor of 3, the same kind of contradiction.

Since 1.7² = 2.89 and 1.8² = 3.24, it lies between 1.7 and 1.8. Even the tenths settle the order, **√2 < 1.5 < 1.7 < √3**. To compare with a closer mark such as 1.4145, we would need a finer test.

Three sides total **3√2 meters**. Multiply both thousandth bounds by 3 to get **4.242 < 3√2 < 4.245**. Every value strictly inside that interval rounds to **4.24 meters** to the nearest hundredth. Keep the root for exact work.

<!-- /lesson-part -->

<!-- lesson-part: try-it-locate-a-root -->

**Place √5 between consecutive hundredths.** Use those bounds to estimate 2√5 to the nearest tenth. Verify both endpoints by squaring.

<!-- /lesson-part -->

<!-- lesson-part: explain-locate-a-root -->

**Check your work.** Start with 2.2² = 4.84 and 2.3² = 5.29. Test the hundredths above 2.2 until the square first exceeds 5. The last two tests give **2.23² = 4.9729** and **2.24² = 5.0176**, so **2.23 < √5 < 2.24**. Doubling gives **4.46 < 2√5 < 4.48**, an interval entirely above 4.45 and below 4.55. Every number in it rounds to **4.5** to the nearest tenth.

<!-- /lesson-part -->

<!-- lesson-part: parent-locate-a-root -->

**Parent bridge.** Ask what a square test proves that a few calculator digits cannot. Then ask whether both ends of the interval give the same rounded answer, watching for a strict bound at a halfway mark.

<!-- /lesson-part -->

<!-- lesson-part: standards-locate-a-root -->

Standards · [8.NS.A.1](https://www.thecorestandards.org/Math/Content/8/NS/A/1/) · [8.EE.A.2](https://www.thecorestandards.org/Math/Content/8/EE/A/2/) · [8.NS.A.2](https://www.thecorestandards.org/Math/Content/8/NS/A/2/)

<!-- /lesson-part -->
