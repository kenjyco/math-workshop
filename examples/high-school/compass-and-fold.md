# Copy a corner and build exact guides

High school · Geometry · Compass, straightedge and folds

## Transfer a length and an angle

<!-- lesson-part: copy-segment-angle -->

**To copy a segment**, draw a ray from the new starting point P. Set the compass tips at the two ends of the original segment. Keep the opening fixed and strike an arc centered at P. Its intersection with the ray ends the copy, because a circle carries exactly its radius out from its center.

**To copy an angle**, start with vertex O and a new ray from P. Choose the side of the new ray where the angle should open.

1. Center the compass at O. Strike an arc cutting the two original rays at A and B.
2. Keeping that radius, strike an arc centered at P. Label its intersection with the new ray C.
3. Set the opening to the chord AB. Center at C and cross the second arc at D on the chosen side. Draw ray PD.

![Equal arcs at O and P. Chord AB in the first angle is transferred with an arc from C to locate D in the second.](copy-corner.svg)

[Open the full-size chord transfer](copy-corner.svg).

We have **OA = PC, OB = PD and AB = CD** by construction. SSS gives △OAB ≅ △PCD, so ∠AOB = ∠CPD. Taking the crossing on the other side would reverse the orientation and keep the same smaller angle.

<!-- /lesson-part -->

<!-- lesson-part: construct-angle-bisector -->

Start with C and D the same distance from P. With **the same opening** of length PC at C and D, draw crossing arcs inside the angle. Both circles then pass through P. For a corner greater than 0° and less than 180°, P lies off the line CD. Its reflection across CD is a second point at that same distance from both centers. Mark this **other** intersection T. Draw ray PT.

![Arcs with centers C and D meet at T inside the angle. PT lies between PC and PD.](split-corner.svg)

[Open the full-size angle bisector](split-corner.svg).

PC = PD by the first arc, CT = DT by the new arcs, and PT is shared. Thus △PCT ≅ △PDT by SSS. Their angles at P agree, so **PT bisects the angle**. The two centers lie on the original rays and T lies across chord CD from P.

On paper, fold one ray directly onto the other with the vertex held still. The crease inside the angle is the mirror of the fold. Since reflection fixes the crease and exchanges the rays, the angles on each side are equal.

<!-- /lesson-part -->

<!-- lesson-part: try-it-construct-a-copy -->

Copy an obtuse angle onto a ray pointing left, opening below the ray. Bisect it twice to obtain a quarter of the original angle. If the source angle is later measured as 116°, what measure should the quarter have? Which length must you transfer after the radius?

<!-- /lesson-part -->

<!-- lesson-part: explain-construct-a-copy -->

**Check your work.** Draw equal-radius arcs at the two vertices. Transfer **the chord between the original ray intersections** from the new ray intersection, choosing the crossing below. Join it to the new vertex. SSS gives the copy. Use the two marks at the same distance from the new vertex as centers. Open the compass to that distance and draw two arcs. Draw the bisector from the vertex through their other crossing. Repeat inside one half. Each split is justified by SSS, giving 58° and then **29°**.

<!-- /lesson-part -->

<!-- lesson-part: parent-construct-a-copy -->

**Parent bridge.** Try changing the opening before the second radius is drawn. Ask which equality in the triangle proof is then lost.

<!-- /lesson-part -->

<!-- lesson-part: standards-construct-a-copy -->

Standards · [HSG-CO.D.12](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->

## Build two right angles

<!-- lesson-part: construct-segment-bisector -->

For a segment AB use a compass opening **greater than half AB**. The length AB itself is a convenient choice.

1. Center at A and draw arcs above and below the segment.
2. Using the same setting at B, cross both arcs at U and V.
3. Draw line UV. Mark M where it meets AB.

![Two equal-radius circles centered at the endpoints intersect at U and V. The line through them crosses AB at M.](equal-arcs.svg)

[Open the full-size crossing arcs](equal-arcs.svg).

Since UA = UB and VA = VB, both crossings belong to the perpendicular bisector. Two distinct points determine that line. Thus **AM = MB** and UV is perpendicular to AB. If the opening were exactly half the length, the circles would meet only once. A smaller opening gives no crossing.

A second method is to fold A onto B. Every point on the crease is fixed by reflection, so it has equal distances to A and B. The crease is that same perpendicular bisector.

<!-- /lesson-part -->

<!-- lesson-part: construct-a-parallel -->

**From P off the edge.** Draw a circle centered at P large enough to cut the edge line at two points A and B. Enlarge it if needed. Construct the perpendicular bisector m of the chord AB. Since PA = PB, the point P lies on m. This drops a perpendicular from P to the edge.

**At P on m.** Center a new circle at P and mark where it cuts m on opposite sides at C and D. Construct the perpendicular bisector of CD. Since PC = PD, this new line goes through P.

![A vertical perpendicular m runs from the edge to P. A second perpendicular through P forms the parallel seam. C and D lie on m equally far from P.](parallel-seam.svg)

[Open the full-size parallel construction](parallel-seam.svg).

The seam and the edge are both perpendicular to m. Their corresponding angles with m are 90°, so the two lines are parallel. On paper, a fold through P that takes the edge line onto itself gives the first perpendicular. A second fold through P taking m onto itself, with opposite rays of m exchanged, gives the seam.

<!-- /lesson-part -->

<!-- lesson-part: try-it-construct-guide-lines -->

Start with a slanting line and a point X above it. Construct a parallel through X and describe how to verify each right angle. What goes wrong if the first circle just touches the slanting line?

<!-- /lesson-part -->

<!-- lesson-part: explain-construct-guide-lines -->

**Check your work.** Center a circle at X and cross the slanting line twice. Use the two intersections as centers of equal arcs above and below the line. Their crossings give the bisector, perpendicular to the line and containing X. On that bisector mark equal distances on either side of X and construct their perpendicular bisector. Each right angle follows from the equal-distance theorem. The new parallel passes through X. A touching circle gives **only one point**, so enlarge the radius to obtain the chord.

<!-- /lesson-part -->

<!-- lesson-part: parent-construct-guide-lines -->

**Parent bridge.** Ask which marks are equidistant and which point had to lie on the finished line. Check that two different crossings were actually found.

<!-- /lesson-part -->

<!-- lesson-part: standards-construct-guide-lines -->

Standards · [HSG-CO.D.12](https://corestandards.org/wp-content/uploads/2023/09/ADA-Compliant-Math-Standards.pdf#page=76)

<!-- /lesson-part -->
