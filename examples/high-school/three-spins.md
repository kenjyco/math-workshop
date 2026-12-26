# One number for each spin record

High school · Advanced (+) · Statistics and Probability · Theoretical distributions

## Count gold results

<!-- lesson-part: group-the-outcomes -->

A **random variable** is a rule assigning a numerical value to each outcome of a chance process. For a three-spin record, let X count golds. Using G for gold and W for white, X(GWW) = 1 and X(WGW) = 1 too. The event **X = 1** is the set of all records giving that value.

Each ordered record has probability (1/2)³ = 1/8 by independence. Group them by the value of X.

| Golds x | Records | P(X = x) |
| --- | --- | --- |
| 0 | WWW | 1/8 |
| 1 | GWW, WGW, WWG | 3/8 |
| 2 | GGW, GWG, WGG | 3/8 |
| 3 | GGG | 1/8 |

![Four separate probability bars at zero through three golds have respective heights one, three, three and one eighths.](spin-distribution.svg)

[Open the full-size distribution](spin-distribution.svg).

This **probability distribution** lists every possible value with its chance. Each bar height is nonnegative and together the heights sum to 8/8 = 1 because every record was counted exactly once. Leave gaps between bars. There is no outcome with 1.5 golds. Zero and three golds each have probability 1/8. One and two golds each have probability 3/8.

<!-- /lesson-part -->

<!-- lesson-part: weight-the-values -->

Average the eight equally likely records by adding their gold counts and dividing by 8. Each value appears as many times as its numerator in the table. The same calculation works by multiplying each value by its probability and adding.

**E(X) = 0 · 1/8 + 1 · 3/8 + 2 · 3/8 + 3 · 1/8 = 12/8 = 1.5 golds per round**.

This number is the **expected value**, the mean of the distribution. Over many independent rounds under the same conditions, the average count per round tends toward 1.5. A single count must still be a whole number. The mean need not be the most likely value or even a possible value.

Now change the spinner so gold has probability 1/4, keeping spins independent. The eight color records are no longer equally likely. For instance P(GWW) = (1/4)(3/4)² = 9/64. There are three positions for the single G, so P(X = 1) = 27/64.

* Zero golds has probability (3/4)³ = **27/64**.
* Two golds has probability 3(1/4)²(3/4) = **9/64**.
* Three golds has probability (1/4)³ = **1/64**.

All four numerators add to 64. The new mean is **(27 + 18 + 3)/64 = 0.75 golds**. Check by imagining 64 equally likely records of three numbered sectors drawn from four equal sectors on each spin. At each position 16 records show the one gold sector. Across all three positions that makes 48 golds.

<!-- /lesson-part -->

<!-- lesson-part: try-it-map-spin-outcomes -->

A bag has two gold counters and one white. Draw uniformly, replace, mix and draw independently again. Let Y count golds. Draw the probability bars, find E(Y) and check by counting golds in the nine equally likely labeled pairs.

<!-- /lesson-part -->

<!-- lesson-part: explain-map-spin-outcomes -->

**Check your work.** WW has probability **1/9**. GW and WG each have probability 2/9, so the bar at 1 is **4/9**. GG gives **4/9** at 2. The mean is (4 + 8)/9 = **4/3 golds**. Label the gold counters separately. Six of the nine pairs start with a gold and six end with a gold, giving 12 golds over nine pairs.

<!-- /lesson-part -->

<!-- lesson-part: parent-map-spin-outcomes -->

**Parent bridge.** Ask whether one gold is a single record or an event with several records. Compare the horizontal location of the mean with the allowed counts.

<!-- /lesson-part -->

<!-- lesson-part: standards-map-spin-outcomes -->

Standards · [HSS-MD.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-MD.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83) · [HSS-MD.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
