"use strict";
// Run the delivered matcher and index together without browser dependencies.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const read = name => fs.readFileSync(path.join(process.argv[2], name), "utf8");
const field = {options: [], addEventListener() {}};
const context = vm.createContext({
  document: {querySelector: () => field},
  location: {hash: ""},
  URLSearchParams,
  fetch: () => new Promise(() => {}), // supply the built index synchronously below
  data: JSON.parse(read("index.json"))
});
vm.runInContext(read("search.js"), context);
vm.runInContext("loadDiscovery(data); loadVocabulary(data)", context);

function single(query, grade, url, chapter) {
  const groups = context.search(query, grade);
  assert.equal(Object.values(groups).flat().length, 1, query);
  const [lesson] = groups.lesson;
  assert.equal(lesson.dest.url, url);
  assert.equal(lesson.chapter.url, chapter);
  assert.equal(lesson.tier, 0);
}

for (const query of ["flip and multiply", "invert and multiply", "keep change flip"]) {
  for (const grade of ["", "6"]) {
    single(query, grade, "lessons/count-fractional-scoops.html#undo-the-product",
      "teaching/37-fraction-division.html#one-scoop-as-a-unit");
  }
  assert.equal(Object.values(context.search(query, "5")).flat().length, 0);
}
for (const adjective of ["unlike", "different"]) {
  single("adding fractions with " + adjective + " denominators", "5",
    "lessons/join-unlike-fractions.html#common-grid",
    "teaching/fraction-units-and-shares.html#join-ribbons");
}
assert.deepEqual(Array.from(context.search("adding fractions", "").lesson, hit => hit.claims[0].grade), ["4", "5"]);
// The same title and home can also introduce two different tasks.
const plot = context.search("make a line plot", "5").lesson[0];
const chapter = plot.chapter;
assert.equal(chapter.title, plot.dest.title);
delete plot.chapter;
const distinct = {lesson: [plot], chapter: [{dest: chapter, claims: [chapter.claims[1]]}]};
context.groupReadings(distinct);
assert.equal(distinct.chapter.length, 1);
assert.equal(distinct.chapter[0].describeStep, true);
assert.equal(plot.chapter, undefined);
const division = context.search("partial quotients", "4");
assert.deepEqual(Array.from(division.chapter, hit => hit.tier), [0, 2]);
assert.equal(division.lesson.length, 1);
assert.equal(division.example.length, 3);
assert.equal(context.search("inscribed angle proof", "HSG").lesson[0].dest.url,
  "lessons/prove-the-arc-rule.html#diameter-proof");
assert.equal(context.search("inscribed angle proof", "HSA").lesson.length, 0);
console.log("Search grouping, grades, domains, aliases and distinct steps passed.");
