# Two draws and a replacement

Grade 7 · Trees, tables and compound events

## Two letters in order

<!-- lesson-part: branch-twice -->

A **sample space** lists every possible outcome of an experiment. Here one outcome records **two** draws. AB means A first and B second. BA is a different path.

![The first branches lead to A, B or C. Each branches again to A, B or C. Five of the nine endings contain B.](letter-tree.svg)

[Open the full-size probability tree](letter-tree.svg).

Read the tree by first letter. The complete organized list is **AA, AB, AC** then **BA, BB, BC** then **CA, CB, CC**. Every first branch gets one third of the chance. Each splits into three equal parts, so every ending gets **one third of one third = 1/9**.

This depends on replacement and fresh mixing. Without replacement AA would be impossible, and there would be only two choices at the second draw.

<!-- /lesson-part -->

<!-- lesson-part: mark-the-event -->

A **compound event** sets a condition on a combined outcome. Put first draws in rows and second draws in columns. For **at least one B**, take the B row and the B column.

| First / second | A | B | C |
|---|---|---|---|
| A | AA | **AB** | AC |
| B | **BA** | **BB** | **BC** |
| C | CA | **CB** | CC |

The two sets meet at **BB**. It counts **once** because it is one outcome. The five marked pairs give probability **5/9**. The other four give **4/9** for no B. At least one B is a little more likely.

Change the wording to **exactly one B**. Remove BB, leaving AB, BA, BC and CB. The chance falls to **4/9**. Counting favorable outcomes over total outcomes works here because the cells have equal chances. With unequal chances we would have to add the individual weights instead.

<!-- /lesson-part -->

<!-- lesson-part: try-it-trace-two-draws -->

**Add a fourth token, D.** Draw twice from A, B, C and D, replacing the first token and mixing again. List the outcomes with matching letters. What is the chance of a match? Of two Cs? Of two different letters? What changes if you keep the first token out?

<!-- /lesson-part -->

<!-- lesson-part: explain-trace-two-draws -->

**Check your work.** Each of four first letters has four possible partners. In a four-by-four table, **AA, BB, CC and DD** fill the diagonal. These four matches among 16 equally likely pairs give **4/16 = ¼**. Only **CC** gives two Cs, with chance **1/16**. The 12 cells off the diagonal give different letters, **12/16 = ¾**.

Without replacement each first letter has only three possible partners. All 4 × 3 = 12 remaining pairs use different letters. A match and two Cs each have chance zero. Different letters are certain.

<!-- /lesson-part -->

<!-- lesson-part: parent-trace-two-draws -->

**Parent bridge.** Point at an ending of the tree and find its table cell. Ask why AB and BA have different cells but BB has only one.

<!-- /lesson-part -->

<!-- lesson-part: standards-trace-two-draws -->

Standards · [7.SP.C.8](https://www.thecorestandards.org/Math/Content/7/SP/C/8/) · [7.SP.C.8.a](https://www.thecorestandards.org/Math/Content/7/SP/C/8/a/) · [7.SP.C.8.b](https://www.thecorestandards.org/Math/Content/7/SP/C/8/b/)

<!-- /lesson-part -->
