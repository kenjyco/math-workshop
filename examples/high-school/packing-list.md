# Room for two kinds of crates

High school · Algebra · Modeling with constraints

## A constraint at every point

<!-- lesson-part: make-the-constraints -->

Let x count large crates and y small crates. A pair (x, y) must meet **all** of these conditions.

- x + y = 6 for the order.
- 2x + y ≤ 10 for the slots.
- x ≥ 2 to supply enough large crates.
- Both counts must be nonnegative integers.

The plan (3, 4) fills ten slots but sends seven crates. The plan (2.5, 3.5) meets the three written comparisons but splits crates. Both plans fail.

To find all valid plans, use y = 6 − x in the slot rule. Then 2x + 6 − x ≤ 10 gives x ≤ 4. Together with x ≥ 2 this leaves **2, 3 or 4 large crates**. Recover y for each.

<!-- /lesson-part -->

<!-- lesson-part: revise-the-plan -->

Plot x horizontally and y vertically, one crate per tick. The seven dots are all nonnegative integer pairs on x + y = 6. Check the minimum and the space for each.

![Seven points descend from zero large and six small to six large and zero small. Rings select the pairs (2,4), (3,3) and (4,2).](cart-plans.svg)

[Open the full-size packing plans](cart-plans.svg).

The valid plans are **(2, 4), (3, 3) and (4, 2)**, using 8, 9 and 10 slots. If the goal is to send as many large crates as possible, choose (4, 2).

Now one slot is damaged. Change only the capacity to 9. Since the total slots used equal 6 + x, the new limit gives x ≤ 3. Report **three large and three small** as the new maximum-large plan. Check six crates, nine slots and at least two large. If fewer than eight slots work, the minimum order cannot fit. Ask for another cart or a changed order.

<!-- /lesson-part -->

<!-- lesson-part: try-it-pack-a-market-cart -->

A new order needs exactly eight crates, at least three large, and no more than thirteen slots. Use the same sizes. Write all constraints, plot the possible plans and list the viable ones. What if only ten slots work?

<!-- /lesson-part -->

<!-- lesson-part: explain-pack-a-market-cart -->

**Check your work.** Use nonnegative integer x and y with **x + y = 8, x ≥ 3 and 2x + y ≤ 13**. Plot integer pairs from (0, 8) through (8, 0). The slots used equal 8 + x, so x ≤ 5. Ring **(3, 5), (4, 4), (5, 3)**, using 11, 12 and 13 slots. With ten slots even the plan using the fewest slots, three large and five small, needs one more slot. No plan works.

<!-- /lesson-part -->

<!-- lesson-part: parent-pack-a-market-cart -->

**Parent bridge.** Ask your learner to give one plan that passes the slot check and fails the order check. Then identify every allowed whole-number plan.

<!-- /lesson-part -->

<!-- lesson-part: standards-pack-a-market-cart -->

Standards · [HSA-CED.A.3](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65) · [HSA-CED.A.2](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=65)

<!-- /lesson-part -->
