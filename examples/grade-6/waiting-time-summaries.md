# Comparing two lines

Grade 6 · Center, variability and an unusual delay

## A center and a spread

<!-- lesson-part: share-the-minutes -->

Compare these two **illustrative** sets. Each has eight customer waits, measured from joining the line to the start of service and rounded to the nearest minute. Equal readings count separately because they come from different customers.

| Line | Ordered waits in minutes | Sum |
|---|---|---|
| A | 2, 3, 3, 4, 4, 5, 5, 6 | 32 |
| B | 0, 2, 2, 4, 4, 6, 6, 8 | 32 |

Imagine sharing each total equally among the eight people. The **mean** in each line is **32 ÷ 8 = 4 minutes**. A check is to pair each shortest remaining wait with the longest. Each pair totals 8 minutes.

For the **median**, order the eight readings and average positions 4 and 5. Both are 4 in each line, so both medians are **4 minutes** too. Agreement of the centers leaves the question about variation unanswered.

<!-- /lesson-part -->

<!-- lesson-part: measure-the-spread -->

The **mean absolute deviation** (MAD) is the average distance of the observations from their mean. In line A the waits of 2 and 6 are both 2 minutes from 4. Use distances so that being early and being late do not cancel.

| Line | Absolute distances from 4 in minutes | MAD |
|---|---|---|
| A | 2, 1, 1, 0, 0, 1, 1, 2 | 8 ÷ 8 = 1 min |
| B | 4, 2, 2, 0, 0, 2, 2, 4 | 16 ÷ 8 = 2 min |

The **interquartile range** (IQR) measures the width of the box in a box plot. Subtract the lower quartile Q1 from the upper quartile Q3, using the medians of the two halves.

- In A the halves have medians 3 and 5. **IQR = 5 − 3 = 2 minutes.**
- In B they have medians 2 and 6. **IQR = 6 − 2 = 4 minutes.**

Both distributions are symmetric. For a question about how far **all** eight waits tend to lie from their equal share, report the mean and MAD. Line B has twice the average distance from 4. For a question about just the middle half, the IQR also shows twice the spread in B. Neither comparison guarantees an individual wait.

<!-- /lesson-part -->

<!-- lesson-part: try-it-summarize-the-line -->

**Four customers** waited 1, 1, 6 and 6 minutes. Find the mean, median, MAD and IQR. Can a center be a value that nobody recorded?

<!-- /lesson-part -->

<!-- lesson-part: explain-summarize-the-line -->

**Check your work.** The total is 14, so the **mean is 14 ÷ 4 = 3.5 minutes**. The median averages 1 and 6, also **3.5 minutes**. The center falls in the gap between two equal peaks. Nobody recorded that wait.

Each short wait is 3.5 − 1 = 2.5 minutes below the mean. Each long one is 6 − 3.5 = 2.5 minutes above. All four distances are 2.5 minutes, so their average is **MAD = 2.5 minutes**. The lower half is 1, 1 and the upper half is 6, 6. Their medians give **IQR = 6 − 1 = 5 minutes**.

<!-- /lesson-part -->

<!-- lesson-part: parent-summarize-the-line -->

**Parent bridge.** Ask what is being averaged. For the mean, share the recorded minutes. For MAD, share the unsigned distances from that mean. Both results use minutes.

<!-- /lesson-part -->

<!-- lesson-part: standards-summarize-the-line -->

Standards · [6.SP.B.5](https://www.thecorestandards.org/Math/Content/6/SP/B/5/) · [6.SP.B.5.a](https://www.thecorestandards.org/Math/Content/6/SP/B/5/a/) · [6.SP.B.5.b](https://www.thecorestandards.org/Math/Content/6/SP/B/5/b/) · [6.SP.B.5.c](https://www.thecorestandards.org/Math/Content/6/SP/B/5/c/) · [6.SP.B.5.d](https://www.thecorestandards.org/Math/Content/6/SP/B/5/d/)

<!-- /lesson-part -->

## A long right tail

<!-- lesson-part: change-the-last-wait -->

Here is a **hypothetical change** to line A. The eight recorded waits in minutes are now **2, 3, 3, 4, 4, 5, 5, 14**. Seven lie between 2 and 5. There is a gap before the unusual 14-minute wait. This gives the distribution a **long right tail**. Check a possible recording error, but keep a real delay in the report.

![Seven dots cluster from 2 through 5 minutes. One lies at 14. The box goes from 3 to 5, its median is 4 and the right whisker reaches 14.](wait-delay.svg)

[Open the full-size delay comparison](wait-delay.svg).

The total increases by 14 − 6 = 8 minutes, from 32 to **40**. The mean rises by one minute to **40 ÷ 8 = 5 minutes**. The distances from this **new** mean are 3, 2, 2, 1, 1, 0, 0 and 9 minutes. Their sum is 18, so **MAD = 18 ÷ 8 = 2.25 minutes**.

The mean is also a **balance point**. The five readings below 5 fall short by 3 + 2 + 2 + 1 + 1 = 9 minutes altogether. The reading at 14 exceeds 5 by exactly 9. The two waits of 5 are already at the balance point. Moving that excess to the five shorter waits would leave everyone at 5.

The middle pair remains 4 and 4. The upper half is now 4, 5, 5, 14, so its median is still 5. The minimum, Q1, median and Q3 stay at 2, 3, 4 and 5. The maximum moves to 14. The **median remains 4** and the **IQR remains 2 minutes**.

<!-- /lesson-part -->

<!-- lesson-part: report-the-context -->

For a typical visit, the median and IQR give a picture less affected by this one long wait. A short report could read like this.

> For these eight customers, waits from joining the line until service began were recorded to the nearest minute. The median was 4 minutes. The middle half ran from 3 to 5 minutes, an IQR of 2 minutes. Seven waits were at most 5 minutes, but one was 14 minutes.

For the **combined recorded wait**, include every recorded minute. Multiply the mean by the count to recover **5 × 8 = 40 customer-minutes**. This adds individual waits even when people wait at the same time. It need not be 40 minutes on a single clock. Multiplying the median by eight would give only 32 here.

The data describe these eight customers. We cannot tell what caused the long wait or how long tomorrow’s customers will wait from these numbers alone.

<!-- /lesson-part -->

<!-- lesson-part: try-it-investigate-one-delay -->

**A new line.** Eight customers recorded waits of 2, 2, 4, 4, 6, 6, 6 and 14 minutes. Give a typical wait and middle-half spread. Find the mean and total. Describe what the typical summary misses.

<!-- /lesson-part -->

<!-- lesson-part: explain-investigate-one-delay -->

**Check your work.** The list is already in order. The fourth and fifth waits are 4 and 6. Their midpoint gives the **median of 5 minutes**. Four waits fall on each side of 5 even though nobody recorded 5.

Split between those middle positions. In the lower half, 2, 2, 4, 4, the middle two average (2 + 4) ÷ 2 = 3. In the upper half, 6, 6, 6, 14, the middle two are both 6. The **IQR is 6 − 3 = 3 minutes**.

Seven waits were at most 6 minutes. Report the 14-minute delay too. The first seven contribute 2 × 2 + 2 × 4 + 3 × 6 = 30 customer-minutes. Including the last customer brings the total to **30 + 14 = 44 customer-minutes**. The **mean is 44 ÷ 8 = 5.5 minutes**. Using the median to estimate the total would give 5 × 8 = 40 and miss four customer-minutes.

<!-- /lesson-part -->

<!-- lesson-part: parent-investigate-one-delay -->

**Parent bridge.** Ask which decision someone faces. A visitor might want typical waits and a warning about the longest one. A manager counting time lost needs every delay included in the total.

<!-- /lesson-part -->

<!-- lesson-part: standards-investigate-one-delay -->

Standards · [6.SP.B.5](https://www.thecorestandards.org/Math/Content/6/SP/B/5/) · [6.SP.B.5.a](https://www.thecorestandards.org/Math/Content/6/SP/B/5/a/) · [6.SP.B.5.c](https://www.thecorestandards.org/Math/Content/6/SP/B/5/c/) · [6.SP.B.5.b](https://www.thecorestandards.org/Math/Content/6/SP/B/5/b/) · [6.SP.B.5.d](https://www.thecorestandards.org/Math/Content/6/SP/B/5/d/)

<!-- /lesson-part -->
