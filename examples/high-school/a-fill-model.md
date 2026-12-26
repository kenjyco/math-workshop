# How full are the jars?

High school · Statistics and Probability · Normal curves

## Fit a bell curve

<!-- lesson-part: fit-a-normal -->

Use this illustrative frequency table. Treat each recorded value as the center of its two-gram bin.

| Mass (g) | 94 | 96 | 98 | 100 | 102 | 104 | 106 |
|---|---|---|---|---|---|---|---|
| Count | 1 | 4 | 25 | 40 | 25 | 4 | 1 |

The counts balance around 100 g, so the mean is 100 g. The sum of squared deviations is **2(1 · 6² + 4 · 4² + 25 · 2²) = 400** in squared grams. Using the recorded distribution, the standard deviation is **√(400/100) = 2 g**.

![A symmetric mass histogram peaks at one hundred grams. A fitted normal curve follows the single mound. The areas of the bars sum to one.](mass-density.svg)

[Open the full-size density comparison](mass-density.svg).

To compare **areas**, divide each relative frequency by its bin width. The central bar has height 0.40/2 = 0.20 per gram, so its area is 0.40. The smooth curve uses the same units. The area under the whole normal curve is 1.

The histogram has one mound, roughly bell shaped with no obvious long tail. Try a **normal distribution** of mean 100 g and standard deviation 2 g for the underlying continuous masses. Rounding affects the estimated spread. Inspect fresh data and check for drift. A mixture from two machines with separate peaks, or the strongly skewed lunch waits, would make a single normal fit suspect even if we could calculate a mean and standard deviation.

<!-- /lesson-part -->

<!-- lesson-part: estimate-the-tail -->

A **z score** measures signed distance from the mean in standard deviations. For 103 g, **z = (103 − 100)/2 = 1.5**.

![A normal density with a vertical cutoff at 103 grams and the region to its right shaded.](mass-tail.svg)

[Open the full-size tail](mass-tail.svg).

A cumulative standard normal table gives area **to the left**. A few rounded entries are

| z | 0 | 0.5 | 1 | 1.5 | 2 |
|---|---|---|---|---|---|
| Left area | .5000 | .6915 | .8413 | .9332 | .9772 |

The right tail is **1 − 0.9332 = 0.0668**, about **6.7%**. A curve height at 103 would give density, not this probability.

Check with technology. Use the calculator’s normal cumulative area from −∞ to 103 with mean 100 and standard deviation 2, then subtract from 1. If finite bounds are required, 80 g is ten standard deviations below the mean, close enough here. A spreadsheet gives the same rounded answer using `=1-NORM.DIST(103,100,2,TRUE)`.

Only 5 of the 100 recorded masses are 104 or 106 g. Those bins start at 103 g. Ignoring exact rounding ties, the observed **5%** is reasonably close for a preliminary estimate. It does not prove the fit. The graph window omits tiny tails in both directions. The model also allows impossible negative masses, though their probability here is negligible.

<!-- /lesson-part -->

<!-- lesson-part: try-it-estimate-a-normal-area -->

Measurements from another process have mean 20 mm and standard deviation 4 mm. Assuming a normal model, estimate the share from 16 to 28 mm. Use symmetry and the table. Would you keep that estimate after learning that the measurements form two sharply separated groups?

<!-- /lesson-part -->

<!-- lesson-part: explain-estimate-a-normal-area -->

**Check your work.** The endpoints give z scores of (16 − 20)/4 = −1 and (28 − 20)/4 = 2. Symmetry gives left area 1 − 0.8413 = 0.1587 at −1. Subtract to obtain **0.9772 − 0.1587 = 0.8185**, about **82%**. A calculator using more digits before subtraction gives about 0.8186. The table rounds each area first. Both estimates give the same whole percent.

With two clear groups inspect them separately or count directly. The single bell curve may put much too much mass between them.

<!-- /lesson-part -->

<!-- lesson-part: parent-estimate-a-normal-area -->

**Parent bridge.** Have the learner shade the requested area before opening a table. Ask which observations would cast doubt on the curve.

<!-- /lesson-part -->

<!-- lesson-part: standards-estimate-a-normal-area -->

Standards · [HSS-ID.A.4](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81)

<!-- /lesson-part -->
