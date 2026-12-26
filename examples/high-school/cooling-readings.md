# What actually halves?

High school · Functions · Combining rules in a model

## A constant plus a changing part

<!-- lesson-part: separate-the-excess -->

Let n count completed ten-minute intervals, starting at 0. Assume constant room temperature and check the model at n = 0, 1, 2, 3, 4. The initial excess is **84 − 20 = 64** Celsius degrees.

- Room reading **R(n) = 20** is a constant function.
- Excess **E(n) = 64 × (1/2)ⁿ** is an exponential rule on the allowed indices.
- Drink temperature **T(n) = R(n) + E(n) = 20 + 64 × (1/2)ⁿ**.

Add the two outputs at the **same input**. At n = 1 this gives **20 + 32 = 52 °C**, ten degrees higher than the proposed 42. At n = 2, T(2) = 20 + 16 = **36 °C**.

![The five readings have a common base of twenty and an added excess of 64, 32, 16, 8 and 4 Celsius degrees.](cooling-bars.svg)

[Open the full-size temperature comparison](cooling-bars.svg).

Subtract R from T to recover the excess. The same update works without knowing n. Start with T(0) = 84, then **T(n + 1) = 20 + (T(n) − 20)/2** for n = 0 through 3. Halving the whole temperature would eventually predict a drink colder than the room, inconsistent with these assumptions.

<!-- /lesson-part -->

<!-- lesson-part: check-the-reading -->

After 30 minutes n = 3, so the model gives **28 °C**. A thermometer reads **31 °C**. The observed excess is 11 degrees and the predicted excess is 8. The observed minus predicted temperature is **+3 °C**.

Even rounding a true 28 to the nearest degree would not give 31. Check the room reading and whether a lid was added. If the room changed, a fixed R is no longer appropriate. If the room stayed steady, repeat the measurements to see whether halving is a useful approximation. One mismatch alone does not tell us the cause.

<!-- /lesson-part -->

<!-- lesson-part: try-it-combine-cooling-rules -->

A different drink starts at 66 °C in an 18 °C room. The excess halves every five minutes. Write the combined function at the start and after each of the first four five-minute intervals. Give a recursive update. At 15 minutes the thermometer reads 25 °C. How far off was the prediction?

<!-- /lesson-part -->

<!-- lesson-part: explain-combine-cooling-rules -->

**Check your work.** At the start the excess is 66 − 18 = 48 degrees. Let n count completed five-minute intervals. For n = 0 through 4, **T(n) = 18 + 48 × (1/2)ⁿ**. Start at 66 and use **T(n + 1) = 18 + (T(n) − 18)/2** for n = 0 to 3. The readings are 66, 42, 30, 24 and 21. At 15 minutes n = 3 and the prediction is **24 °C**, one degree below the observation.

<!-- /lesson-part -->

<!-- lesson-part: parent-combine-cooling-rules -->

**Parent bridge.** Ask what the constant part of each bar means and whether it should shrink. Remove that part mentally before comparing successive readings.

<!-- /lesson-part -->

<!-- lesson-part: standards-combine-cooling-rules -->

Standards · [HSF-BF.A.1](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.A.1.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70) · [HSF-BF.A.1.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=70)

<!-- /lesson-part -->
