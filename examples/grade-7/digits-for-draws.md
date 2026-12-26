# Two draws from random digits

Grade 7 · Simulating a compound event

## Simulating two draws

<!-- lesson-part: assign-the-digits -->

One group of four digits and two groups of three would give one letter an advantage. Instead let **0, 1, 2 mean A**, **3, 4, 5 mean B** and **6, 7, 8 mean C**. **Skip 9** and take another digit for that same draw.

Use independent random digits, each from 0 to 9 with equal chance. You can draw from ten identical numbered slips, replacing and remixing each time. The nine accepted digits split evenly. Read two **accepted** digits per trial. Count one success if either or both give B.

Here is a simulated stream for ten trials, in reading order. Spaces just make it easier to read.

**75203 92692 62775 46579 344**

The first pair 75 gives CB, a success. Next 20 gives AA, a miss. Keep the 3, skip the next 9 and use 2 to complete 32, or BA. Do not throw away an unfinished pair when you see 9.

<!-- /lesson-part -->

<!-- lesson-part: compare-the-runs -->

After removing the 9s the pairs are **75, 20, 32, 62, 62, 77, 54, 65, 73, 44**. These give **CB, AA, BA, CA, CA, CC, BB, CB, CB, BB**. Six of the ten pairs contain B. Estimate the chance by **6/10 = 0.60**. The denominator counts complete trials, not individual letters.

| Trials so far | Successes in run 1 | Successes in run 2 |
|---|---|---|
| 10 | 6 | 3 |
| 50 | 32 | 26 |
| 200 | 114 | 100 |
| 1,000 | 558 | 522 |

These are two repeatable computer simulations. For comparison the tree gives **5/9 ≈ 0.556**. After 1,000 trials the observed fractions are **0.558** and **0.522**. Both are nearer the prediction than their first ten were. Even a long run can differ from the model.

Try another ten pairs with the slips. Keep a tally and compare with the tree. If the simulation repeatedly gives far too many successes, check that you skipped 9, replaced each slip and counted BB only once.

<!-- /lesson-part -->

<!-- lesson-part: try-it-simulate-a-pair -->

**A bag contains one red and one blue token.** Draw twice with replacement and mixing. Use random digits to simulate exactly one red. Give a rule and apply it to 80, 13, 42, 75 and 09. Compare with the exact chance.

<!-- /lesson-part -->

<!-- lesson-part: explain-simulate-a-pair -->

**Check your work.** One rule uses **0–4 for red** and **5–9 for blue**. Only 80 and 09 have exactly one red. Both digits in 75 give blue. The pairs 13 and 42 give two reds. The estimate is **2/5 = 0.40**. The four equally likely color pairs are RR, RB, BR and BB. Two qualify, giving **½**. A different fair digit rule may give a different small sample.

<!-- /lesson-part -->

<!-- lesson-part: parent-simulate-a-pair -->

**Parent bridge.** Ask what one tally mark means. Two Bs still give only one successful trial. A skipped digit completes neither a draw nor a trial.

<!-- /lesson-part -->

<!-- lesson-part: standards-simulate-a-pair -->

Standards · [7.SP.C.8](https://www.thecorestandards.org/Math/Content/7/SP/C/8/) · [7.SP.C.8.c](https://www.thecorestandards.org/Math/Content/7/SP/C/8/c/)

<!-- /lesson-part -->
