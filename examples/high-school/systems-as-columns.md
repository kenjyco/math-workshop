# Can we recover the input?

High school · Advanced (+) · Algebra · Matrix equations

## Undo a system

<!-- lesson-part: write-the-system -->

Let x be the price in dollars per notebook and y the price per folder. The receipts give **2x + y = 11** and **x + 3y = 13**. Put the counts in a coefficient matrix A, prices in column X and totals in column B.

**A = [[2, 1], [1, 3]]**

**X = [[x], [y]], B = [[11], [13]]**

Now **AX = B** says exactly what the two receipts say. The determinant 2 · 3 − 1 · 1 = 5 is nonzero, so **A⁻¹ = (1/5)[[3, −1], [−1, 2]]**.

![The two rows of counts multiply the column of prices to give eleven and thirteen. Multiplying the total column on the left by the inverse returns four and three.](receipt-inverse.svg)

[Open the full-size matrix equation](receipt-inverse.svg).

Multiply on the **left**. Associativity gives A⁻¹(AX) = (A⁻¹A)X = X. Thus **X = A⁻¹B**, with entries (33 − 13)/5 = 4 and (−11 + 26)/5 = 3. The product BA⁻¹ would have incompatible inner sizes.

A notebook costs **$4** and a folder **$3**. The costs check as 8 + 3 = 11 and 4 + 9 = 13. The inverse fixes a unique column for these totals.

<!-- /lesson-part -->

<!-- lesson-part: inspect-a-collapse -->

Replace the second row with [4, 2]. The matrix now has determinant 4 − 4 = 0. Every possible output column has second entry twice its first.

* For B = [[11], [22]], the second equation repeats the first. All real pairs (x, 11 − 2x) work. Even requiring positive whole-dollar prices allows both (4, 3) and (3, 5).
* For B = [[11], [23]], no input works. Twice 11 cannot give 23 under the assumptions.

Failure of the inverse test tells us to check consistency. It does not decide between infinitely many real solutions and none.

<!-- /lesson-part -->

<!-- lesson-part: try-it-solve-a-matrix-equation -->

New receipts give 3x + 2y = 19 and x + 4y = 13. Find the two prices using a matrix inverse. Then replace the second equation with 6x + 4y = 37. Explain the effect.

<!-- /lesson-part -->

<!-- lesson-part: explain-solve-a-matrix-equation -->

**Check your work.** The determinant of [[3, 2], [1, 4]] is 3 · 4 − 2 · 1 = 10. Multiply the total column [[19], [13]] on the left by **(1/10)[[4, −2], [−1, 3]]**.

- A notebook costs **x = (76 − 26)/10 = 5 dollars**.
- A folder costs **y = (−19 + 39)/10 = 2 dollars**.

Check 15 + 4 = 19 and 5 + 8 = 13. On the replacement receipt both counts double the first row, so its total would have to be 2 · 19 = 38 dollars. A total of 37 gives **no solution**.

<!-- /lesson-part -->

<!-- lesson-part: parent-solve-a-matrix-equation -->

**Parent bridge.** Ask why each price stays in the same column position and why doubling a bundle gives no new information if prices stay fixed.

<!-- /lesson-part -->

<!-- lesson-part: standards-solve-a-matrix-equation -->

Standards · [HSA-REI.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66) · [HSA-REI.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66)

<!-- /lesson-part -->

## Use a matrix tool

<!-- lesson-part: enter-three-rows -->

Use **MX = B** with X = [[x], [y], [z]]. In a matrix calculator choose size 3 × 3 for M. Enter these rows in order. Store B as a **3 × 1** column, using the last column of the table.

| Pair | x | y | z | Total (kg) |
| --- | --- | --- | --- | --- |
| First and second | 1 | 1 | 0 | 9 |
| Second and third | 0 | 1 | 1 | 7 |
| First and third | 1 | 0 | 1 | 8 |

Evaluate det(M). The result is 2, so select the **matrix inverse** operation M⁻¹. Taking reciprocals entry by entry would even require dividing by zero. The inverse has these rows, with a factor of 1/2 applied to the entire array.

![The three rows of the inverse before the factor of one half have a different negative entry in each row. Multiplying by the totals gives twice each mass before division by two.](three-pairs.svg)

[Open the full-size inverse calculation](three-pairs.svg).

**M⁻¹ = (1/2)[[1, −1, 1], [1, 1, −1], [−1, 1, 1]]**.

Use the stored inverse in **M⁻¹B**. The result is [[5], [4], [3]]. Interpret in original order as **5 kg, 4 kg and 3 kg**. The first row, for example, calculates (9 − 7 + 8)/2. Adding the pairs containing x and subtracting the other pair counts x twice.

<!-- /lesson-part -->

<!-- lesson-part: check-the-output -->

Call the calculator’s inverse N. Verify **MN = NM = I₃**. For MN the first row adds the first two rows of N to give [1, 0, 0]. The second adds rows two and three to give [0, 1, 0]. The third adds rows one and three to give [0, 0, 1]. For NM the columns are sums of columns one and three, one and two, then two and three of N, giving the same identity.

Substitution now checks the actual data. We get **5 + 4 = 9**, **4 + 3 = 7**, **5 + 3 = 8**. Adding all measurements counts each mass twice, so the total mass must be 24/2 = 12 kg. This matches 5 + 4 + 3.

With totals 9, 7 and 18 instead, the inverse would give y = (9 + 7 − 18)/2 = −1 kg. The real system still has a solution. The box interpretation fails, so recheck the labels and measurements.

<!-- /lesson-part -->

<!-- lesson-part: try-it-solve-three-totals -->

Instead suppose x + y + z = 10, x + z = 7 and y + z = 6. Write the matrix equation and use a matrix calculator to find the inverse and solve. Check by substitution.

<!-- /lesson-part -->

<!-- lesson-part: explain-solve-three-totals -->

**Check your work.** Use **[[1, 1, 1], [1, 0, 1], [0, 1, 1]]** times [[x], [y], [z]] equal to [[10], [7], [6]]. The determinant is −1. The inverse is **[[1, 0, −1], [1, −1, 0], [−1, 1, 1]]**. The mass column has entries 10 − 6 = **4**, 10 − 7 = **3**, and −10 + 7 + 6 = **3**, in kg. Check 4 + 3 + 3 = 10, 4 + 3 = 7 and 3 + 3 = 6.

<!-- /lesson-part -->

<!-- lesson-part: parent-solve-three-totals -->

**Parent bridge.** Ask why a zero is needed and how to detect a physically impossible result even when a calculator solves the equations.

<!-- /lesson-part -->

<!-- lesson-part: standards-solve-three-totals -->

Standards · [HSA-REI.C.8](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66) · [HSA-REI.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=66)

<!-- /lesson-part -->
