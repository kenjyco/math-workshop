// Ordinary links give each grade a bookmark and native Back navigation.
const gradeNav = document.querySelector(".grade-nav");
const requested = new URLSearchParams(location.search).get("grade");
const choices = Array.from(gradeNav.querySelectorAll("a"));
const selected = choices.find(link => link.dataset.grade === requested) || choices[0];
const grade = selected.dataset.grade;
selected.setAttribute("aria-current", "true");
if (grade) {
  document.title = selected.textContent + " · " + document.title;
  for (const item of document.querySelectorAll("[data-grades]")) {
    item.hidden = !item.dataset.grades.split(" ").includes(grade);
  }
}
gradeNav.hidden = false;
