# Computing payoffs and sharing chances

High school · Advanced (+) · Statistics and Probability · Decisions

## Compare net payoffs

<!-- lesson-part: subtract-the-fee -->

Assume identical folded slips, a thorough mix and a uniform draw. These are hypothetical classroom tokens. The **net payoff** is the number received minus the entry cost.

| Prize | Net payoff | Probability | Weighted payoff |
| --- | --- | --- | --- |
| 0 | −3 | 6/10 | −18/10 |
| 4 | 1 | 3/10 | 3/10 |
| 12 | 9 | 1/10 | 9/10 |

![Six slips give a loss of three, three give a gain of one and one gives a gain of nine. The mean is six tenths below zero.](net-slips.svg)

[Open the full-size payoffs](net-slips.svg).

Add the weighted payoffs. The expected net is **(−18 + 3 + 9)/10 = −0.6 token per draw**. The average loss is 0.6 token even though no individual slip gives that result.

Check by averaging prizes first. The total is 6 · 0 + 3 · 4 + 1 · 12 = 24. The expected prize is **2.4 tokens**. Subtract the certain cost of 3 to get −0.6 again. If fractional tokens are allowed, **2.4 tokens** is the break-even fee for this mix. Zero expected net does not imply equally likely gains and losses.

<!-- /lesson-part -->

<!-- lesson-part: compare-a-certain-gain -->

For the original mix the sure gain of **1 token** has higher expected value than −0.6. Even declining both options for a gain of 0 would beat the draw on this criterion.

Suppose two blank slips become 12-token slips. Keep the same entry fee. The net values stay −3, 1 and 9 but their probabilities are now 4/10, 3/10 and 3/10. The new expected gain is **(−12 + 3 + 27)/10 = 1.8 tokens**. To maximize average gain, choose this revised draw over the sure 1.

With just one draw, a participant who cannot afford any loss may still choose the certain gain. The revised draw loses 3 tokens with probability **4/10**. A long-run comparison assumes the slips are restored and remixed for each independent draw. Removing top prizes permanently would change the next distribution.

<!-- /lesson-part -->

<!-- lesson-part: try-it-price-a-chance-draw -->

Of eight equally likely slips four pay zero, three pay 2 tokens and one pays 10. Entry costs 1.5 tokens. Find the expected net and the break-even fee. Compare with a sure gain of 0.5 token. What if a loss is unacceptable?

<!-- /lesson-part -->

<!-- lesson-part: explain-price-a-chance-draw -->

**Check your work.** The mean prize is (3 · 2 + 10)/8 = **2 tokens**, also the break-even fee. Expected net is **0.5 token**, tied with the sure gain. The four blanks mean a **1/2 chance** of losing 1.5 tokens. Only the sure gain among these two options avoids all losses.

<!-- /lesson-part -->

<!-- lesson-part: parent-price-a-chance-draw -->

**Parent bridge.** Ask which amounts are prizes and which include the cost. Distinguish a fair price by expectation from a guarantee.

<!-- /lesson-part -->

<!-- lesson-part: standards-price-a-chance-draw -->

Standards · [HSS-MD.B.5](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83) · [HSS-MD.B.5.a](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83) · [HSS-MD.B.5.b](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83)

<!-- /lesson-part -->

## Allocate a turn

<!-- lesson-part: spot-a-bias -->

With a fair six-sided die, assign 1 or 2 to A, 3 or 4 to B, 5 to C and 6 to D. Every group appears. But A and B each have probability 2/6 while C and D each have 1/6. This plan doubles the chance for two groups.

Any fixed assignment of all six equally likely faces to four groups would need 6/4 faces per group. That is not a whole number. A simple alternative is to label four otherwise identical tickets, one per group. Mix them out of sight and draw uniformly. Each group then has **one chance out of four**.

<!-- /lesson-part -->

<!-- lesson-part: justify-a-repeat -->

Agree before rolling. Give 1, 2, 3 and 4 to A, B, C and D respectively. On 5 or 6, roll again independently under the same rule. Continue until a group is chosen.

![The first plan assigns two faces each to A and B and one each to C and D. The second assigns one per group and sends the last two faces back for another roll.](fair-faces.svg)

[Open the full-size assignments](fair-faces.svg).

On any roll the chance of a decision is 4/6. Given a decision, A has probability **(1/6)/(4/6) = 1/4**, as does each other group.

To check across repeats, let q be the eventual probability for A. A can win immediately on 1 or restart with the same chance q on 5 or 6. Thus **q = 1/6 + (2/6)q**, giving **q = 1/4**. The chance of still having no decision after n rolls is (1/3)ⁿ, which tends to zero. A fixed deadline with a default winner would need a new fairness check.

<!-- /lesson-part -->

<!-- lesson-part: try-it-give-equal-chances -->

An independent uniform digit generator gives 0 through 9. Assign each digit to one of three groups or to a repeat. Use the same rule on every attempt. Make the procedure fair while using as many decisive digits as possible. Prove the chance for each group and find the chance of no decision after two attempts.

<!-- /lesson-part -->

<!-- lesson-part: explain-give-equal-chances -->

**Check your work.** For example, assign **0–2, 3–5 and 6–8** to the three groups and repeat on 9. Nine is the largest multiple of 3 at most 10. Each group has 3/9 = **1/3** of decisive digits. For any group its eventual chance q satisfies q = 3/10 + q/10 since 9 restarts the rule. Thus 9q = 3 and q = 1/3. Two repeats have probability (1/10)² = **1/100**.

<!-- /lesson-part -->

<!-- lesson-part: parent-give-equal-chances -->

**Parent bridge.** Ask who gains if a repeat is awarded to the first group instead. Separate fairness of the device from fairness of the rule.

<!-- /lesson-part -->

<!-- lesson-part: standards-give-equal-chances -->

Standards · [HSS-MD.B.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=83)

<!-- /lesson-part -->
