# One long wait

High school · Statistics and Probability · Center and spread

## Keep the scales aligned

<!-- lesson-part: display-the-times -->

Here are the illustrative waits in minutes, sorted within each line.

* A gives **2, 3, 3, 4, 4, 5, 5, 6**.
* B gives **3, 4, 4, 5, 5, 6, 6, 19**.

![Aligned dot plots and box plots for eight waits at each counter. The middle boxes span three to five and four to six. Only B extends to nineteen.](wait-records.svg)

[Open the full-size comparison](wait-records.svg).

Stack repeated values in a **dot plot**. In B two people waited 6 minutes. To draw a **box plot**, split the ordered list into two halves of four. Take the median of each half for the lower and upper quartiles. B has minimum 3, lower quartile 4, median 5, upper quartile 6 and maximum 19. Draw a box from 4 to 6 and mark 5 inside. Here whiskers run to the minimum and maximum, even for an unusual value. A gives **2, 3, 4, 5, 6** as its five-number summary.

For a **histogram**, start bins at 0, 4, 8, 12 and 16 minutes. Include the left edge and exclude the right edge of each four-minute bin. In B only 3 enters the first bin. Both 4s go into the second.

![Histograms for A and B. The five counts in A are three, five, zero, zero and zero. In B they are one, six, zero, zero and one.](wait-bins.svg)

[Open the full-size histograms](wait-bins.svg).

Both rows account for eight customers. The histogram shows a gap in B but loses the exact time of the final wait. The box plot cannot tell us how many people waited exactly 6 minutes.

<!-- /lesson-part -->

<!-- lesson-part: judge-the-delay -->

For a typical customer compare medians **4 and 5 minutes**. The **interquartile range** is upper minus lower quartile, 2 minutes in both lines. The middle halves have equal width, shifted one minute apart.

A is symmetric. B has a long right tail. One common flag for a possible outlier is a value more than 1.5 interquartile ranges above the upper quartile or below the lower one. In B the upper fence is 6 + 1.5 · 2 = 9. The 19 deserves investigation. Keep it if it records a real delay.

For total time, every minute matters. The sums are 32 and 52, so the means are **4 and 6.5 minutes**. To measure spread about a mean, subtract it from each time, square each deviation, average the squares and take the square root. This is the **population standard deviation** for the complete lists we describe. Squaring prevents cancellation. The square root restores minutes.

* A gives squared deviations 4, 1, 1, 0, 0, 1, 1, 4. The standard deviation is **√(12/8) ≈ 1.22 minutes**.
* B gives 12.25, 6.25, 6.25, 2.25, 2.25, 0.25, 0.25, 156.25. The result is **√(186/8) ≈ 4.82 minutes**. In a calculator’s one-variable statistics, choose σx for division by 8. The sample statistic sx uses 7 instead.

If the last B wait had been 7, every B time would be one minute above its partner in A. Its mean would be 5, its standard deviation the same as A’s, and its median and interquartile range unchanged from the original B. That single delay explains much of the extra spread around the mean.

Report that A was typically faster this period. Include B’s unusual delay and its effect on total time. One short period cannot establish what will happen every day.

<!-- /lesson-part -->

<!-- lesson-part: try-it-compare-wait-records -->

Compare complete lists C = 4, 4, 5, 5, 6, 6 and D = 3, 4, 5, 5, 6, 13 in minutes. Sketch dots and boxes. Count the observations in bins starting at 0, 4, 8 and 12 with width 4. For each line, find the median and interquartile range, then the mean and population standard deviation. If two lines have the same median, must their waits be equally predictable?

<!-- /lesson-part -->

<!-- lesson-part: explain-compare-wait-records -->

**Check your work.** C has two dots each at 4, 5 and 6. D has a pair at 5 and singles at 3, 4, 6 and 13. Box summaries are **4, 4, 5, 6, 6** and **3, 4, 5, 6, 13**. Bin counts are **0, 6, 0, 0** and **1, 4, 0, 1**. Both medians are 5 and both interquartile ranges are 2. For C the minimum and maximum coincide with the box edges. There is no extra whisker length to draw.

Use all six waits in each calculation.

- C has mean 30/6 = 5. The squared deviations add to 1 + 1 + 0 + 0 + 1 + 1 = 4. The standard deviation is **√(4/6) ≈ 0.82 minutes**.
- D has mean 36/6 = 6. The squared deviations add to 9 + 4 + 1 + 1 + 0 + 49 = 64. The standard deviation is **√(64/6) ≈ 3.27 minutes**.

The 13-minute wait alone contributes (13 − 6)² = 49 to the second sum. Equal medians hide this risk of a long wait.

<!-- /lesson-part -->

<!-- lesson-part: parent-compare-wait-records -->

**Parent bridge.** Ask the learner to choose a statistic for a person joining the line and another for a manager tracking all minutes lost. Check which wait causes the difference.

<!-- /lesson-part -->

<!-- lesson-part: standards-compare-wait-records -->

Standards · [HSS-ID.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81) · [HSS-ID.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81)

<!-- /lesson-part -->
