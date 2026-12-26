# The same overlap by two paths

High school · Advanced (+) · Statistics and Probability · Conditional products

## Restrict the sample

<!-- lesson-part: change-the-condition -->

Number the samples so we can select one uniformly. Let B mean blue and S mean striped. The event B ∩ S consists of the three samples with both properties, giving **3/12 = 1/4**.

![Of twelve samples five carry the letter B. Three of these and one other sample have stripes.](sample-tray.svg)

[Open the full-size tray](sample-tray.svg).

Condition on blue first. The blue group occupies 5/12 of the tray. Within that group 3 of 5 are striped. Multiplying gives **P(B)P(S | B) = (5/12)(3/5) = 3/12**.

Condition on stripes first. Now 4/12 are striped, and among them 3 of 4 are blue. Thus **P(S)P(B | S) = (4/12)(3/4) = 3/12**. The conditional fractions differ. The final overlap is the same.

In general P(S | B) = P(B ∩ S)/P(B) when P(B) > 0. Multiply by P(B) and repeat with the letters exchanged. For two positive-probability events this gives the **general multiplication rule**,

**P(B ∩ S) = P(B)P(S | B) = P(S)P(B | S)**.

If a conditioning event has probability zero, that conditional fraction is undefined. The intersection still has probability zero. Here using the unconditioned product (5/12)(4/12) would assume independence. But 3/5 differs from 4/12. Seeing blue changes the chance of stripes.

<!-- /lesson-part -->

<!-- lesson-part: replace-or-keep -->

Choose one sample uniformly, set it aside and draw once more uniformly from the rest. The first blue has probability 5/12. **Given a blue first draw**, just 4 of the 11 remaining samples are blue.

![The blue first branch has probability five twelfths. From there the two branches have probabilities four elevenths and seven elevenths.](blue-branches.svg)

[Open the full-size two draws](blue-branches.svg).

The chance of two blues is **(5/12)(4/11) = 5/33**. Check by counting. There are 12 · 11 equally likely ordered pairs of distinct samples and 5 · 4 favorable pairs. The same ratio follows.

Replace the sample and mix thoroughly before a fresh independent draw. The second chance stays 5/12, giving **25/144**. This is larger because a first blue no longer depletes the blue group. If someone can see the samples and chooses favorites, the equal-chance model may fail in either procedure.

<!-- /lesson-part -->

<!-- lesson-part: try-it-multiply-conditional-chances -->

Of ten samples, four are dotted, seven are rough and three are both. On one uniform draw, find the chance of getting a sample that is both dotted and rough. Use both conditioning orders. Then find the chance of two dotted samples on two uniform draws without replacement and compare with independent replacement.

<!-- /lesson-part -->

<!-- lesson-part: explain-multiply-conditional-chances -->

**Check your work.** Of the four dotted samples, three are rough. Of the seven rough ones, three are dotted. So (4/10)(3/4) and (7/10)(3/7) both give **3/10** for one sample.

For two draws, setting the first dotted sample aside leaves three dotted among nine. The chance of two dotted samples is (4/10)(3/9) = **2/15**. With replacement it is (4/10)² = **4/25**, which is larger because the second draw again has four dotted choices out of ten.

<!-- /lesson-part -->

<!-- lesson-part: parent-multiply-conditional-chances -->

**Parent bridge.** Ask what one outcome means in each question. Name the smaller group that supplies each denominator.

<!-- /lesson-part -->

<!-- lesson-part: standards-multiply-conditional-chances -->

Standards · [HSS-CP.B.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
