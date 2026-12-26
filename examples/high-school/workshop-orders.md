# From kit orders to material counts

High school · Advanced (+) · Number and Quantity · Data matrices

## Align the labels

<!-- lesson-part: read-an-array -->

A **matrix** is a rectangular array of numbers. Its size gives the number of rows first, then columns. Use rows North, South and columns cards, mobiles, models for both orders.

| Order and workshop | Cards | Mobiles | Models |
| --- | --- | --- | --- |
| A North | 2 | 1 | 3 |
| A South | 1 | 4 | 0 |
| B North | 1 | 1 | 0 |
| B South | 2 | 0 | 1 |

Each order is **2 × 3**. Write each row inside brackets, listing the rows from top to bottom.

**A = [[2, 1, 3], [1, 4, 0]]**

**B = [[1, 1, 0], [2, 0, 1]]**

Entry (2, 1) in A is 1. South requests one card kit. For the combined order this entry becomes 1 + 2 = 3. Add in every matching position to get **A + B = [[3, 2, 3], [3, 4, 1]]**.

Matrix addition requires equal sizes. In an application also line up the labels and units. If the second order lists South first, reorder its rows before adding.

<!-- /lesson-part -->

<!-- lesson-part: scale-an-order -->

A scalar multiplies **every** entry. Doubling A gives **2A = [[4, 2, 6], [2, 8, 0]]**. Subtract demand from supply entry by entry.

![A doubled shipment and a combined order are subtracted position by position. The South row ends in minus one.](kit-balance.svg)

[Open the full-size balance](kit-balance.svg).

**2A − (A + B) = A − B = [[1, 0, 3], [−1, 4, −1]]**.

South lacks one card kit and one model kit. Extra mobile kits cannot fill either request. Even if we compare 22 kits shipped with 16 requested in total, that single comparison hides the shortages.

<!-- /lesson-part -->

<!-- lesson-part: try-it-organize-kit-orders -->

Suppose the supplier ships A + 2B. Find that matrix and subtract the demand A + B. Are there shortages? Could we add a third workshop to A alone and still subtract B entry by entry?

<!-- /lesson-part -->

<!-- lesson-part: explain-organize-kit-orders -->

**Check your work.** Doubling B and adding A gives **[[4, 3, 3], [5, 4, 2]]**. The difference is B itself, **[[1, 1, 0], [2, 0, 1]]**, so every balance is nonnegative. A third row makes the sizes incompatible unless we also account for that workshop in B.

<!-- /lesson-part -->

<!-- lesson-part: parent-organize-kit-orders -->

**Parent bridge.** Ask what a zero means in the order and in the balance. Compare the information in a total with the six separate counts.

<!-- /lesson-part -->

<!-- lesson-part: standards-organize-kit-orders -->

Standards · [HSN-VM.C.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.C.7](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->

## Match rows and columns

<!-- lesson-part: compute-one-entry -->

Keep **A = [[2, 1, 3], [1, 4, 0]]** in North, South order. A second matrix D gives materials per kit. Rows are now kit styles, in the order used for the columns of A.

| Kit | Sheets | Fasteners |
| --- | --- | --- |
| Card | 3 | 1 |
| Mobile | 2 | 2 |
| Model | 1 | 4 |

Thus **D = [[3, 1], [2, 2], [1, 4]]**. Pair the North row [2, 1, 3] with the fastener column [1, 2, 4] read downward.

![The first order row and second material column are marked. Their three paired products sum to the top right entry sixteen.](kit-product.svg)

[Open the full-size row and column](kit-product.svg).

Multiply the kit counts by fasteners per kit and add. North needs **2 · 1 + 1 · 2 + 3 · 4 = 16 fasteners**. For sheets, use the first column to get 2 · 3 + 1 · 2 + 3 · 1 = **11 sheets**.

South needs 1 · 3 + 4 · 2 + 0 · 1 = **11 sheets** and 1 · 1 + 4 · 2 + 0 · 4 = **9 fasteners**. Thus **AD = [[11, 16], [11, 9]]**. Rows still name workshops. Columns now name materials.

A second order **B = [[1, 1, 0], [2, 0, 1]]** uses the same labels. For North, it adds one card kit and one mobile kit. Trace the fasteners again. Those kits need 1 + 2 = 3 more, so the North fastener entry in **(A + B)D** is 16 + 3 = 19.

<!-- /lesson-part -->

<!-- lesson-part: check-the-shape -->

For an m × n matrix times an n × p matrix, each row has n numbers to match the n numbers in a column. Entry (i, j) is the sum of the paired products from row i and column j. There are m rows and p columns in the result. Here **(2 × 3)(3 × 2)** gives **2 × 2**.

Multiplying A by a two-entry column on its right would leave the third kit unmatched. That product is undefined. The reverse order **DA** is mathematically defined and is 3 × 3. But it pairs sheets and fasteners with North and South. That has no meaning for the supply question.

<!-- /lesson-part -->

<!-- lesson-part: try-it-multiply-kit-matrices -->

A new request has rows [0, 2, 1] and [3, 1, 2]. Use D to find all four totals. If a third material column is added to D, what size will the product have?

<!-- /lesson-part -->

<!-- lesson-part: explain-multiply-kit-matrices -->

**Check your work.** North needs 0 + 4 + 1 = 5 sheets and 0 + 4 + 4 = 8 fasteners. South needs 9 + 2 + 2 = 13 sheets and 3 + 2 + 8 = 13 fasteners. The result is **[[5, 8], [13, 13]]**. A third material would give **2 × 3**, still with one row per workshop.

<!-- /lesson-part -->

<!-- lesson-part: parent-multiply-kit-matrices -->

**Parent bridge.** Ask for the units of one product inside the sum. Use a finger to match the same kit style in the row and the column.

<!-- /lesson-part -->

<!-- lesson-part: standards-multiply-kit-matrices -->

Standards · [HSN-VM.C.6](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61) · [HSN-VM.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->
