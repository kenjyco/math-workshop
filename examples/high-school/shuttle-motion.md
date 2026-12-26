# Along a signed track

High school · Functions · Reading a repeating journey

## A graph from a description

<!-- lesson-part: sketch-signed-position -->

Measure time t in minutes and let p(t) be kilometers east of the depot, negative for west. Time starts at zero. The first **vertical intercept** is (0, 0).

| t | 0 | 4 | 8 | 12 | 16 |
|---|---|---|---|---|---|
| p(t) | 0 | 2 | 0 | −2 | 0 |

Mark the endpoints of the legs. Join them with straight segments because the speed and direction on each leg are constant. Copy the shape 16 minutes to the right for the second trip.

![Two cycles of the shuttle with peaks at 4 and 20 minutes and valleys at 12 and 28 minutes. The track crosses position zero every eight minutes.](shuttle-wave.svg)

[Open the full-size shuttle graph](shuttle-wave.svg).

Over the first cycle p **increases** from minute 0 to 4, **decreases** from 4 to 12, then increases from 12 to 16. Compare each turn with times just before and just after it. At minute 4 the position is higher than its neighbors, a **relative maximum** of 2 km. At minute 12 it is lower, a **relative minimum** of −2 km. The **horizontal intercepts** occur at 0, 8 and 16. The position is positive between 0 and 8 and negative between 8 and 16. For example, at minute 6 the shuttle is still east of the depot but moving west. A graph of total distance traveled would keep increasing.

<!-- /lesson-part -->

<!-- lesson-part: identify-a-period -->

At minute 8 the position is again zero. But p(4) = 2 and p(12) = −2. Shifting eight minutes swaps east and west. Shifting **16 minutes** matches every point and every direction. Peaks occur 16 minutes apart with no other peak in between. Thus 16 minutes is the **period**, the smallest positive shift that repeats the whole pattern.

Check symmetry by looking equal times either side of a peak. At minutes 2 and 6 the position is 1 km. The entire first arch reflects across t = 4 because the speeds on the two sides are the same. The valley has the same mirror symmetry about t = 12.

If the trips keep repeating for all t ≥ 0, the **end behavior** is continued oscillation between −2 and 2. Position never settles at a single value. The plotted window ends at 32 minutes, but this model continues. If service stops then, a finite two-trip model has a final position of zero and no values at later times.

<!-- /lesson-part -->

<!-- lesson-part: try-it-sketch-a-shuttle -->

Another shuttle leaves the depot heading west. It reaches −3 km in 5 minutes, then +3 km 10 minutes later and returns to zero in 5 more minutes. Each leg has constant velocity. Sketch a repeating graph and give the period, extrema, zeros, intervals of positive position and increasing position for the first trip. Explain its long-run behavior.

<!-- /lesson-part -->

<!-- lesson-part: explain-sketch-a-shuttle -->

**Check your work.** Join **(0, 0), (5, −3), (15, 3), (20, 0)** with segments and repeat every **20 minutes**. The minimum is −3 at minute 5 and maximum 3 at minute 15. Zeros occur at 0, 10 and 20. Position is positive for 10 < t < 20 and increases from 5 to 15. At minute 10 the shuttle crosses zero heading east. At minute 20 it crosses heading west as at the start. The peaks are 20 minutes apart, so the 10-minute shift cannot be the period. Continued service oscillates between −3 and 3 without settling.

<!-- /lesson-part -->

<!-- lesson-part: parent-sketch-a-shuttle -->

**Parent bridge.** Use a finger to move east and west along a table. Ask what a descending segment means while the finger is still east of the starting point.

<!-- /lesson-part -->

<!-- lesson-part: standards-sketch-a-shuttle -->

Standards · [HSF-IF.B.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69) · [HSF-IF.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=69)

<!-- /lesson-part -->
