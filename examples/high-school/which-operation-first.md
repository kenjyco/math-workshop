# Which operation comes first?

High school · Advanced (+) · Number and Quantity · Laws and inverses

## Compose two rules

<!-- lesson-part: reverse-the-factors -->

Write the pair as a column X = [[x], [y]]. By the row and column rule, **P = [[1, 1], [0, 1]]** gives PX = [[x + y], [y]]. The matrix **Q = [[2, 0], [0, 1]]** gives QX = [[2x], [y]].

![The column with entries three and one takes two paths. Doubling before adding gives seven in the first row. Adding before doubling gives eight.](two-matrix-orders.svg)

[Open the full-size paths](two-matrix-orders.svg).

Starting with x = 3, y = 1, first Q then P gives 2 · 3 + 1 = 7 in the first row. First P then Q gives 2(3 + 1) = 8. The second entry stays 1.

The products confirm this. **PQ = [[2, 1], [0, 1]]** while **QP = [[2, 2], [0, 1]]**. For example, row 1 times column 2 gives 1 · 0 + 1 · 1 = 1 in PQ and 2 · 1 + 0 · 1 = 2 in QP. Two matrices **commute** when reversing their order leaves the product unchanged. P and Q fail that test. For a pair that passes, use P and the identity matrix I = [[1, 0], [0, 1]]. Multiplying by I on the left copies each row and on the right copies each column, so IP = PI = P.

<!-- /lesson-part -->

<!-- lesson-part: regroup-the-sums -->

For compatible matrices **(AB)C = A(BC)**. Why? Trace the contribution to position (i, j) through column k of A and column l of B. Write A(i, k) for a single entry. One contribution is

**A(i, k) · B(k, l) · C(l, j)**.

For (AB)C we first add over k for each l, then over l. For A(BC) we first add over l for each k, then over k. Expanding includes each allowed pair (k, l) exactly once. The same real products are added in a different grouping. This also explains why PQ acts as P after Q on a column.

For example, S = [[0, 1], [1, 0]] swaps entries. Multiplying PQ on the right by S swaps columns and gives **[[1, 2], [1, 0]]**. Computing QS first gives [[0, 2], [1, 0]], and P(QS) gives that same final product.

With compatible sizes, **A(B + C) = AB + AC** and **(B + C)A = BA + CA**. In each row and column calculation an entry multiplies a sum of two numbers. Distribute that ordinary product and collect the two sets of terms. Factor order stays fixed. For instance, add kit orders before calculating material needs, or calculate each order’s needs and add the results. With orders A and B and materials matrix D, **(A + B)D = AD + BD**.

<!-- /lesson-part -->

<!-- lesson-part: try-it-compare-matrix-orders -->

A new rule T = [[1, 0], [1, 1]] keeps the first entry and replaces the second by the sum. Compute QT and TQ for Q = [[2, 0], [0, 1]]. Which product doubles the first entry before adding? Check (Q + P)T by distributing, with P = [[1, 1], [0, 1]].

<!-- /lesson-part -->

<!-- lesson-part: explain-compare-matrix-orders -->

**Check your work.** **QT = [[2, 0], [1, 1]]** adds first. **TQ = [[2, 0], [2, 1]]** doubles first, so the second row now counts the first input twice. Since Q + P = [[3, 1], [0, 2]], direct multiplication gives **[[4, 1], [2, 2]]**. For the other route, PT = [[2, 1], [1, 1]]. Adding QT and PT gives exactly those four entries.

<!-- /lesson-part -->

<!-- lesson-part: parent-compare-matrix-orders -->

**Parent bridge.** Ask what the top right entry tells us about the contribution of the second input. Which law changes parentheses without changing order?

<!-- /lesson-part -->

<!-- lesson-part: standards-compare-matrix-orders -->

Standards · [HSN-VM.C.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->

## Recover an input

<!-- lesson-part: use-identity-matrices -->

An all-zero matrix O of the same size as A satisfies **A + O = A**. In a product every paired term involving a zero matrix vanishes. A 2 × 3 matrix times a 3 × 4 zero matrix gives a **2 × 4 zero matrix**.

The **identity matrix** I has ones on its main diagonal and zeros elsewhere. For example I₂ = [[1, 0], [0, 1]]. The first row picks the first input and the second picks the second. For any 2 × 3 matrix A, **I₂ A = A = A I₃**. On the left the rows of I₂ select rows of A. On the right the columns of I₃ select columns of A.

A square matrix M has an **inverse** N if **MN = NM = I**. Thus N undoes M on every column and M undoes N. A zero matrix of positive size has no inverse because no product with it can be the identity.

<!-- /lesson-part -->

<!-- lesson-part: test-the-determinant -->

For **M = [[a, b], [c, d]]**, its **determinant** is the number Δ = ad − bc. Multiply M by K = [[d, −b], [−c, a]]. The first row gives [ad − bc, −ab + ba] and the second [cd − dc, −cb + da]. Reversing the factors also gives **ΔI₂**. If Δ ≠ 0, divide every entry of K by Δ to get **M⁻¹**.

The machine has M = [[2, 1], [1, 1]]. Its determinant is 2 − 1 = 1. Thus **M⁻¹ = [[1, −1], [−1, 2]]**. The input [[3], [2]] becomes [[8], [5]]. Applying the inverse returns [[8 − 5], [−8 + 10]] = [[3], [2]].

If Δ = 0 and the first row is nonzero, try the nonzero column [[b], [−a]]. Multiplying by M gives [[0], [bc − ad]] = zero. If only the second row is nonzero, use [[d], [−c]]. When both rows vanish every input goes to zero. In each case a nonzero input and zero have the same output. No inverse could recover both.

Now keep the machine’s first output 2x + y and make the second output twice that. Its matrix is [[2, 1], [4, 2]]. Inputs [[3], [2]] and [[4], [0]] both give [[8], [16]]. Even knowing both outputs cannot tell these inputs apart. Such a matrix is **singular**. The general determinant criterion for square matrices of any size is that a multiplicative inverse exists exactly when the determinant is nonzero. The argument here proves the two by two case.

<!-- /lesson-part -->

<!-- lesson-part: try-it-test-a-matrix-inverse -->

Find the inverse of [[3, 2], [1, 1]] and check both product orders. Explain why [[0, 0], [4, 2]] cannot be inverted.

<!-- /lesson-part -->

<!-- lesson-part: explain-test-a-matrix-inverse -->

**Check your work.** The determinant is 3 − 2 = 1. The inverse is **[[1, −2], [−1, 3]]**. Original times inverse has rows [3 − 2, −6 + 6] and [1 − 1, −2 + 3]. Reversing gives [3 − 2, 2 − 2] and [−3 + 3, −2 + 3]. Both give I₂. The second machine sends [[1], [−2]] to zero, just like zero itself, so it has **no inverse**.

<!-- /lesson-part -->

<!-- lesson-part: parent-test-a-matrix-inverse -->

**Parent bridge.** Ask how two distinct inputs with the same output rule out undoing the rule. Check the sizes of the identities on each side.

<!-- /lesson-part -->

<!-- lesson-part: standards-test-a-matrix-inverse -->

Standards · [HSN-VM.C.10](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=61)

<!-- /lesson-part -->
