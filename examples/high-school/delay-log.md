# What can a short log tell us?

High school · Advanced (+) · Statistics and Probability · Empirical distributions

## Start with a log

<!-- lesson-part: use-relative-frequencies -->

This is an **invented classroom log** for practicing analysis. The minutes in day order are

**0, 1, 1, 2, 0, 3, 1, 2, 1, 0, 2, 1**.

Choose one of the twelve day positions uniformly. Let D assign to each day its delay. For instance D(day 6) = 3. Three days show 0 minutes, five show 1, three show 2 and one shows 3. Divide each count by 12.

![Separate bars at zero, one, two and three minutes show heights three twelfths, five twelfths, three twelfths and one twelfth.](delay-distribution.svg)

[Open the full-size delay distribution](delay-distribution.svg).

The resulting **empirical distribution** uses recorded frequencies. Its probabilities are **3/12, 5/12, 3/12, 1/12**. They sum to 1. The chance of at least two minutes under this draw is (3 + 1)/12 = **1/3**. The most frequent delay is 1 minute.

For a tally you can verify directly, use the words in “We can see a red dot in a box”. Choose one of the nine positions uniformly, counting repeated words separately. Counting letters gives 2, 3, 3, 1, 3, 3, 2, 1, 3. The probabilities for one, two and three letters are 2/9, 2/9 and 5/9. Their mean is **(2 + 4 + 15)/9 = 7/3 letters**, the same as 21 letters divided by 9 words. This describes that sentence alone.

<!-- /lesson-part -->

<!-- lesson-part: test-a-forecast -->

For a random logged day, multiply each possible delay by its relative frequency and add.

**E(D) = (0 · 3 + 1 · 5 + 2 · 3 + 3 · 1)/12 = 14/12 = 7/6 minutes**.

Adding the twelve recorded delays directly gives 14 minutes, the same numerator. This agreement always holds for a uniform draw from a list because the frequency calculation groups equal terms.

If each upcoming day has expected delay 7/6 minutes, the expected total is **24 · 7/6 = 28 minutes** of total delay. Adding expected delays works even if delays on nearby days are related. It does require a reasonable mean for each day. The actual total can differ.

Test sensitivity. Four more days at 0, 0, 1, 1 minutes would change the mean to 16/16 = 1. Four days at 2, 2, 3, 3 would instead give 24/16 = 1.5. Those alternatives imply forecasts of **24 or 36 minutes**. They illustrate sensitivity. Other outcomes could fall outside that range.

If all twelve dates were quiet days, they might miss longer delays on busy days. Collect records across the schedule, mark which days have assemblies and estimate separate means if needed. A delay absent from a small sample can still happen.

<!-- /lesson-part -->

<!-- lesson-part: try-it-estimate-a-delay -->

A second hypothetical log is 0, 2, 1, 5, 2, 0, 1, 4 minutes. Mark each whole minute from 0 through 5. Make the relative-frequency bars, calculate the mean two ways and estimate the total for 10 comparable days. What assumption would a schedule change threaten?

<!-- /lesson-part -->

<!-- lesson-part: explain-estimate-a-delay -->

**Check your work.** For 0 through 5 minutes the bar heights are **2/8, 2/8, 2/8, 0, 1/8, 1/8**. Leave the mark at 3 with height zero. No logged day had that delay.

The weighted mean is (0 · 2 + 1 · 2 + 2 · 2 + 3 · 0 + 4 · 1 + 5 · 1)/8 = **15/8 minutes**. Adding the eight delays directly also gives 15 minutes, or 15/8 per day. The forecast is 10 · 15/8 = **18.75 minutes** if that mean continues. A new schedule could change the whole delay distribution, so collect new records before relying on it.

<!-- /lesson-part -->

<!-- lesson-part: parent-estimate-a-delay -->

**Parent bridge.** Ask which probabilities describe the log exactly. Separate the most common delay from the mean and discuss what an unusual week could change.

<!-- /lesson-part -->

<!-- lesson-part: standards-estimate-a-delay -->

Standards · [HSS-MD.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82) · [HSS-MD.A.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83) · [HSS-MD.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
