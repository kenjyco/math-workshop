# People, roles and teams

High school · Advanced (+) · Statistics and Probability · Counting

## Decide what counts once

<!-- lesson-part: assign-the-roles -->

There are 6 choices for host. Each leaves 5 for recorder, then 4 for timekeeper. Every ordered list has chance (1/6)(1/5)(1/4) = 1/120. There are **6 · 5 · 4 = 120** equally likely assignments.

An ordered selection of k different people from n is a **permutation**. The product n(n − 1)…(n − k + 1) equals **n!/(n − k)!**, since the factors from n − k downward cancel. Here n! multiplies the integers 1 through n and 0! = 1. We use whole numbers 0 ≤ k ≤ n. The empty selection counts once.

For both friends to serve, choose Ava’s role in 3 ways and Bo’s in 2. Any of the remaining 4 people fills the last role. That gives **3 · 2 · 4 = 24**, a probability of **24/120 = 1/5**.

If Ava must host and Bo must record, only the timekeeper varies. That more restrictive event has probability **4/120 = 1/30**. It needs a sample space that keeps track of roles.

<!-- /lesson-part -->

<!-- lesson-part: ignore-the-order -->

Without roles, changing the order leaves a team unchanged. For the team Ava, Bo and Cy, use A, B and C to see all six lists.

![ABC, ACB, BAC, BCA, CAB and CBA all correspond to one unordered team containing A B and C.](one-team.svg)

[Open the full-size grouping](one-team.svg).

Every three-person team gives **3! = 6** assignments. In general each k-person group appears k! times in the ordered list count. Dividing gives the number of **combinations**, **C(n, k) = n! / (k! (n − k)!)**.

There are C(6, 3) = 120/6 = **20 teams**. To include both friends, fill the remaining place in C(4, 1) = **4 ways**. Thus **4/20 = 1/5**. Both favorable and total counts were divided by 6. Counting ordered successes over unordered possibilities would give 24/20, greater than 1.

As a check, the chance of including **at least one** friend is 1 − C(4, 3)/C(6, 3) = **4/5** by excluding teams of three other volunteers. If the host is appointed before the draw, examine the process again. Teams containing that host are now the only possibilities.

<!-- /lesson-part -->

<!-- lesson-part: try-it-count-teams-and-roles -->

Seven volunteers include two sisters. Draw three distinct names uniformly in order. Find the chance that both sisters serve by counting assignments and by counting teams. What is the chance that the older one is host and the younger one recorder? What is the chance of at least one sister serving?

<!-- /lesson-part -->

<!-- lesson-part: explain-count-teams-and-roles -->

**Check your work.** There are 7 · 6 · 5 = 210 assignments. Both serve in 3 · 2 · 5 = 30, giving **1/7**. Teams give C(5, 1)/C(7, 3) = 5/35 = **1/7**. Specifying their exact roles leaves 5 assignments, giving **1/42**. Exclude the C(5, 3) = 10 teams with neither sister to get 1 − 10/35 = **5/7**.

<!-- /lesson-part -->

<!-- lesson-part: parent-count-teams-and-roles -->

**Parent bridge.** Ask if exchanging two people produces a new outcome and whether it changes the particular event being counted.

<!-- /lesson-part -->

<!-- lesson-part: standards-count-teams-and-roles -->

Standards · [HSS-CP.B.9](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=82)

<!-- /lesson-part -->
