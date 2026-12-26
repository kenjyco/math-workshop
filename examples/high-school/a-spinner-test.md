# Questioning an equal-chance model

High school · Statistics and Probability · Simulation

## Compare with a chance model

<!-- lesson-part: simulate-ten-spins -->

Try a model with independent spins and probability 1/2 of blue on every spin. Count blues in ten spins. The expected count is 5. Our nine is **four away**, so look for **0, 1, 9 or 10** blues.

To simulate a spin, generate a random digit uniformly. Use 0–4 for blue and 5–9 for gold. Generate ten digits independently and record the number of blues. For example, 0 4 1 7 3 8 0 5 2 1 gives **7 blues**. That is one trial. Repeat many complete trials.

![Counts of blue spins across two thousand simulated trials. The bars at zero, one, nine and ten together contain forty-four trials.](spinner-counts.svg)

[Open the full-size distribution](spinner-counts.svg).

The first computer run uses uniform random numbers below 0.5 for blue, with the same intended probability. Its first five counts are 7, 5, 8, 4, 3. Among **2,000 trials**, the four tail counts are 3, 18, 21 and 2. The estimated chance is **44/2,000 = 2.2%**. The simulations in this chapter use fixed starting values so you can revisit the same runs. Your own run may differ.

<!-- /lesson-part -->

<!-- lesson-part: interpret-the-rarity -->

There are 2¹⁰ = 1,024 equally likely color sequences under the model. All blue gives one sequence. Exactly nine blues gives ten choices for the one gold position. Reversing colors gives eleven more. The exact probability **22/1,024 ≈ 2.15%** agrees closely with the simulation.

If the class chose 5% as its flag for a surprising result before spinning, this result would lead it to question the model. That does not make a fair spinner impossible. The 2.15% describes the chance of results this extreme **assuming the model**. It is not the chance that the model is true.

Inspect how the pointer moves, whether the spinner is level and whether every spin starts the same way. Repeat a planned test with independent spins. If the class tested dozens of spinners and reported only the most surprising one, the single-test calculation would miss the extra opportunities for an unusual result.

<!-- /lesson-part -->

<!-- lesson-part: try-it-challenge-a-spinner -->

A different spinner gives five blues in six independent spins. Use the same two-sided rule and a 5% flag. List the extreme counts, check with a sequence count and decide whether the observation is surprising by this rule.

<!-- /lesson-part -->

<!-- lesson-part: explain-challenge-a-spinner -->

**Check your work.** The center is 3 and the distance is 2. Include 0, 1, 5 and 6 blues. There are 1 + 6 + 6 + 1 = 14 extreme sequences out of 64. **14/64 ≈ 21.9%**, so this result does not cross the flag. It also does not establish fairness.

<!-- /lesson-part -->

<!-- lesson-part: parent-challenge-a-spinner -->

**Parent bridge.** Ask why one sequence of ten spins is only one trial. Check whether the same rule would have flagged a result with the colors reversed.

<!-- /lesson-part -->

<!-- lesson-part: standards-challenge-a-spinner -->

Standards · [HSS-IC.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=81)

<!-- /lesson-part -->
