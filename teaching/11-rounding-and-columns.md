# Rounding and keeping track of every exchange

**Which moves preserve a number, and which change its value?**

## Find the neighbors first

Use [intervals](05-measuring-length.md) to picture the [Grade 3 rounding lines](../examples/grade-3/rounding-and-exchanges.md#both-sides-of-a-midpoint). To round to tens or hundreds, find the neighboring multiples of that unit. The *midpoint* sits equally far from both. Each gap below is one step; the lower lines show both walks from each marked start.

![From 94 the walks to 90 and 100 take four and six steps; from 95 they take five each; from 96 they take six and four. Only the tie uses the greater-neighbor rule.](../examples/grade-3/nearest-ten-from-both-sides.svg)

[Open the full-size walks to 90 and 100](../examples/grade-3/nearest-ten-from-both-sides.svg).

Count the gaps, not the marks, from 94 toward each end. The shorter walk is to 90. From 96 it is to 100. At 95 both walks take five steps. For a halfway whole number here choose the greater multiple. Ninety already sits on a ten. From 300 to 400, the midpoint is 350. A start at 346 is four steps to its left and 354 is four to its right.

In the [two deliveries](../examples/grade-3/rounding-and-exchanges.md#two-ways-to-count-a-delivery), the top strips show the same envelopes at each step. The enlarged boundary shows how many move from the second pile to the first. The separate bottom strip shows an estimate from the two original counts.

![Moving two envelopes and then thirty changes the piles from 368 and 257 to 370 and 255 to 400 and 225. Each pair totals 625. Rounding the original piles instead gives 370 and 260, or about 630.](../examples/grade-3/move-envelopes-or-round.svg)

[Open the full-size transfers and estimate](../examples/grade-3/move-envelopes-or-round.svg).

Trace the changing boundary and compare the unchanged ends of the three exact strips. Move two, then thirty, from the second pile into the first. You can now count 400 + 225 = 625. Check by combining like places: 500 + 110 + 15 = 625. Now compare the endpoint of the bottom strip. Rounding gives 370 + 260, an **estimate** of 630 envelopes. Rounding the two original piles up adds two and three to the estimate, which explains the five-envelope difference. To [subtract 178 from 602](../examples/grade-3/rounding-and-exchanges.md#taking-envelopes-from-a-full-carton), take out 180, then put back the two you took in excess. Check 424 + 178 = 602. These Grade 3 calculations stay within 1,000.

## A digit takes its value from its place

Grade 4 extends the [place table](../examples/grade-4/place-and-exchanges.md#g41--reading-the-places) through one million. In 770, the left seven counts hundreds and the right seven counts tens. One hundred contains ten tens, so the left seven contributes ten times the value of its neighbor. Read 704,009 as seven hundred four thousand nine. Its parts are 700,000 + 4,000 + 9. Move the written 9 from ones to tens, leaving zero ones. Now the numeral is **704,090**. The top panel aligns the numerals to show where the written 9 goes. The bottom panel shows a separate action: opening a physical bundle.

![The nine moves left from the ones column to the tens column, while the other places stay fixed and a zero holds the ones place. Separately, a ten-rod separates into ten matching unit squares.](../examples/grade-4/move-nine-or-open-ten.svg)

[Open the full-size digit move and material trade](../examples/grade-4/move-nine-or-open-ten.svg).

Compare the rows from the left until you reach the differing tens digits. Their values decide the sign: 704,009 < 704,090. The last contribution grew from 9 to 90, increasing the number by **90 − 9 = 81**. Now count the unit squares before and after opening the ten. You get exactly the same ten objects back. [Try the material trade](06-bundles-and-trades.md#trade-and-return) if you want to feel the difference.

For [rounding to a selected place](../examples/grade-4/place-and-exchanges.md#nearest-multiple), check that the distances to the neighbors add to one place unit. From 999,600 the two distances are 600 and 400 when rounding to thousands. One more thousand after 999,000 is 1,000,000, the nearer end. An exact multiple stays where it is.

## Follow the unit through the zeros

The Grade 4 *standard algorithm* for addition and subtraction lines up equal place units. In the first of the [two written calculations](../examples/grade-4/place-and-exchanges.md#g42--following-each-exchange), add 59,986 + 78. Each dashed frame below groups ten units of the named place, and a ring marks the unit received in the next place.

```text
  59986
+    78
-------
  60064
```

![The addition passes one ten, one hundred, one thousand, and one ten-thousand in sequence. The digits kept in the columns give 60,064.](../examples/grade-4/follow-four-incoming-units.svg)

[Open the full-size addition exchanges](../examples/grade-4/follow-four-incoming-units.svg).

Trace each group of ten to the next panel and count what stays in each place. Fourteen ones send one ten left and keep four ones. Sixteen tens send one hundred left and keep six tens. Ten hundreds send one thousand and leave zero hundreds. In the thousands column, nine thousands plus the incoming thousand make ten thousands. Exchange them for one unit in the ten-thousands column and leave zero thousands. The five ten-thousands receive that unit and become six. Check by adding 14 to reach 60,000 and then the remaining 64.

For 50,002 − 487, four trades make enough ones, tens and hundreds to subtract.

![Starting with five ten-thousands and two ones, each ringed unit opens into ten in the next column. Four trades leave 4 ten-thousands, 9 thousands, 9 hundreds, 9 tens and 12 ones.](../examples/grade-4/follow-four-exchanges.svg)

[Open the full-size four exchanges](../examples/grade-4/follow-four-exchanges.svg).

Trace all four trades before taking anything away. Ask a parent to point to each receiving column and ask where its ten units came from. Open a ten-thousand. Pass one of its ten thousands on as ten hundreds. Pass one of those on as ten tens, and one of those as ten ones. The middle columns each keep nine. Pause at 40,000 + 9,000 + 900 + 90 + 12 and check that it still names 50,002. Now take seven ones, eight tens and four hundreds. Adding the removed amounts back to 49,515 gives 49,915, then 49,995, then 50,002. To [bound a division answer](19-quotient-places.md), also use multiplication. For [capacity estimates](20-multistep-models.md), also identify what the remainder counts.

[Teaching index](README.md)
