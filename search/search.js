"use strict";

const query = document.querySelector("#query");
const grade = document.querySelector("#grade");
const results = document.querySelector("#results");
const message = document.querySelector("#message");
const announcement = document.querySelector("#announcement");
const groupNames = {lesson: "Lessons", chapter: "Chapter sections", example: "Examples"};
const typeNames = {lesson: "Lesson", chapter: "Chapter section", example: "Example"};
const tiers = ["Direct match", "Also called", "Related representation", "Builds on this"];
const filler = new Set("help with the how to for and".split(" "));
const historicalPlurals = new Map();
for (const word of "block rod bundle group array model product quotient fraction strip plot number estimate bond line graph problem clock shape pattern factor pair multiple triangle quadrilateral decimal share conversion algorithm sum remainder".split(" ")) {
  historicalPlurals.set(word + "s", word);
}
const plurals = new Map(historicalPlurals);
function normalize(text, pluralPairs = plurals) {
  // Keep a formula as one ordered term. Folding ² to 2 or discarding the
  // radical, minus or parentheses would silently ask a different question.
  const value = text.replaceAll("²", "^2").normalize("NFKC").toLowerCase().trim();
  if (/[+=*×⋅·÷%√^/⁄−]|\p{Pd}\s*\d|[\p{L}\p{N}]\s*\(/u.test(value)) {
    return value.replace(/\s+/gu, "").replace(/[−\p{Pd}]/gu, "-").replaceAll("⁄", "/").replace(/[×⋅·]/gu, "*");
  }
  return (value.replace(/[-\p{Pd}]+/gu, " ")
    .match(/[\p{L}\p{N}]+/gu) || []).map(word => pluralPairs.get(word) || word).join(" ");
}
const vocabulary = new Map();
const historicalVocabulary = new Map();
const routesByOrigin = new Map();
const historicalCards = new Map();
const ambiguities = new Map();
let landings, fallbacks, lessonHomes, expanded, announceTimer;

function prepareLandings(destinations, terms, pluralPairs) {
  return destinations.flatMap(dest => {
    const byGrade = new Map();
    for (const claim of dest.claims) {
      const normalized = claim.terms.map(label => normalize(label, pluralPairs));
      for (const term of normalized) terms.set(term, term);
      if (!byGrade.has(claim.grade)) byGrade.set(claim.grade, []);
      byGrade.get(claim.grade).push({...claim, terms: normalized});
    }
    return [...byGrade].map(([grade, claims]) => ({dest, grade, claims}));
  });
}

function loadVocabulary(data) {
  const projection = data.projection;
  lessonHomes = projection?.lessonHomes || {};
  for (const [plural, singular] of Object.entries(projection?.pluralPairs || {})) plurals.set(plural, singular);
  for (const [label, choices] of Object.entries(projection?.ambiguity || {})) {
    ambiguities.set(normalize(label), choices);
  }
  const routed = projection?.destinations || data.destinations;
  const historical = projection?.fallbacks || data.destinations;
  landings = prepareLandings(routed, vocabulary, plurals);
  fallbacks = projection ? prepareLandings(historical, historicalVocabulary, historicalPlurals) : [];
  for (const dest of historical) historicalCards.set(dest.id, dest);
  for (const {dest, grade, claims} of landings) {
    const byOrigin = new Map();
    for (const claim of claims) {
      for (const origin of claim.origin ? [claim.origin] : claim.replaces || []) {
        const key = grade + "/" + origin;
        if (!byOrigin.has(key)) byOrigin.set(key, []);
        byOrigin.get(key).push(claim);
      }
    }
    for (const [key, originClaims] of byOrigin) {
      if (!routesByOrigin.has(key)) routesByOrigin.set(key, []);
      routesByOrigin.get(key).push({dest, claims: originClaims});
    }
  }
  for (const [label, term] of Object.entries(data.variants)) {
    historicalVocabulary.set(normalize(label, historicalPlurals), normalize(term, historicalPlurals));
  }
  for (const dest of routed) {
    for (const claim of dest.claims) {
      for (const label of claim.terms) spellings.set(label, normalize(label));
    }
  }
  for (const [label, term] of Object.entries({...data.variants, ...projection?.variants})) {
    const target = normalize(term);
    vocabulary.set(normalize(label), target);
    spellings.set(label, target);
  }
  for (const label of Object.keys(data.phrases)) {
    if (!spellings.has(label)) spellings.set(label, normalize(label));
  }
}

function requestTerms(text, terms = vocabulary, pluralPairs = plurals) {
  const phrase = normalize(text, pluralPairs);
  if (terms.has(phrase)) return {exact: terms.get(phrase)};
  const tokens = new Set(phrase.split(" ").filter(word => word && !filler.has(word)));
  const phrases = [];
  for (const [words, term] of terms) {
    const parts = words.split(" ").filter(word => !filler.has(word));
    if (parts.every(word => tokens.has(word))) phrases.push({term, parts});
  }
  return {tokens, phrases};
}

function tier(claim) {
  if (claim.relation === "prerequisite") return 3;
  if (claim.relation === "related") return 2;
  return claim.alias ? 1 : 0;
}
function compare(a, b) {
  return a.tier - b.tier || a.claims.length - b.claims.length || a.order - b.order;
}
function candidate(claims) {
  return {claims, tier: Math.max(...claims.map(tier)), order: Math.min(...claims.map(c => c.order))};
}

// Cover complete phrases within one grade at one heading. Prefer a single explanation
// for a conjunction when the passage explicitly teaches both parts together.
function matchGrade(request, claims) {
  if (request.exact) {
    return claims.filter(c => c.terms.includes(request.exact)).map(c => candidate([c])).sort(compare)[0];
  }
  if (!request.tokens.size) return;
  const options = claims.map(claim => {
    const words = new Set(request.phrases.filter(p => claim.terms.includes(p.term)).flatMap(p => p.parts));
    return {claim, words};
  }).filter(o => o.words.size);
  let best;
  function cover(remaining, chosen) {
    if (!remaining.size) {
      const hit = candidate(chosen);
      if (!best || compare(hit, best) < 0) best = hit;
      return;
    }
    const first = remaining.values().next().value;
    for (const {claim, words} of options) {
      if (words.has(first)) cover(new Set([...remaining].filter(w => !words.has(w))), [...chosen, claim]);
    }
  }
  cover(request.tokens, []);
  return best;
}

function compareHits(a, b) {
  return compare(a, b) || a.dest.id.localeCompare(b.dest.id, "en") || lexical(a.dest.url, b.dest.url);
}

function hasHits(groups) {
  return Object.values(groups).some(hits => hits.length);
}

// Domains follow each actual worked passage, including cross-domain lessons.
const pathway = new Map();
function levelLabel(level, rows = []) {
  if (level !== "HS") return "Grade " + level;
  const domains = new Set(rows.map(r => r.domain));
  const names = Array.from(grade.options).filter(o => domains.has(o.value)).map(o => o.text);
  if (rows.some(r => r.advanced)) names.push("Advanced (+)");
  if (rows.some(r => r.modeling)) names.push("Modeling");
  return ["High school", ...names].join(" · ");
}
function inScope(level, selected, rows = []) {
  return !selected || selected === level || (level === "HS" && rows.some(r => r.domain === selected));
}

// Fold only the same instructional claim at the lesson’s own chapter
// section. A shared heading can introduce several different worked steps.
function groupReadings(groups) {
  const chapters = new Map(groups.chapter.map(hit => [hit.dest.url, hit]));
  for (const lesson of groups.lesson) {
    const home = lessonHomes[lesson.dest.url.split("#")[0]];
    const chapter = chapters.get(home);
    if (!chapter || lesson.dest.title !== chapter.dest.title ||
        lesson.claims.length !== chapter.claims.length) continue;
    const sameReading = lesson.claims.every((claim, i) => {
      const other = chapter.claims[i];
      return claim.grade === other.grade && claim.relation === other.relation &&
        tier(claim) === tier(other) && claim.reason === other.reason &&
        (claim.preview || lesson.dest.preview) === (other.preview || chapter.dest.preview);
    });
    if (sameReading) {
      lesson.chapter = chapter.dest;
      chapters.delete(home);
    } else {
      // Different work under the same question needs a distinct link name.
      chapter.describeStep = true;
    }
  }
  groups.chapter = [...chapters.values()];
}

function search(text, selected) {
  const groups = {lesson: [], chapter: [], example: []};
  if (codeQuery(text) !== null || ambiguities.has(normalize(text))) return groups;
  const request = requestTerms(text);
  const winners = new Map();
  function keep(hit, dest) {
    const previous = winners.get(dest.id);
    const current = {...hit, dest};
    if (!previous || compareHits(current, previous) < 0) winners.set(dest.id, current);
  }
  for (const {dest, grade, claims} of landings) {
    if (!inScope(grade, selected, pathway.get(dest.url))) continue;
    const hit = matchGrade(request, claims);
    if (hit) keep(hit, dest);
  }
  if (fallbacks.length) {
    // Keep a complete historical explanation when its terms no longer meet at
    // one supported landing. Check the origin and grade before deduplicating.
    const historicalRequest = requestTerms(text, historicalVocabulary, historicalPlurals);
    for (const {dest, grade, claims} of fallbacks) {
      if (!inScope(grade, selected, pathway.get(dest.url))) continue;
      const hit = matchGrade(historicalRequest, claims);
      if (!hit) continue;
      const routes = routesByOrigin.get(grade + "/" + dest.id) || [];
      const replaced = routes.some(({dest: landing, claims: route}) => {
        if (matchGrade(request, route)?.tier <= hit.tier) return true;
        // An alias such as “fraction addition” can also match two older terms.
        // Suppress their fallback only if the same displayed step covers both.
        const shown = winners.get(landing.id);
        return shown?.dest.url === landing.url && shown.claims[0].grade === grade &&
          shown.tier <= hit.tier && matchGrade(historicalRequest, route)?.tier <= hit.tier;
      });
      if (!replaced) keep(hit, dest);
    }
  }
  for (const hit of winners.values()) groups[hit.dest.type].push(hit);
  for (const list of Object.values(groups)) list.sort(compareHits);
  if (!groups.lesson.length) return groups;
  groupReadings(groups);
  // Stable sorting preserves the preferred order among equally strong groups.
  return Object.fromEntries(Object.entries(groups).sort(([, a], [, b]) =>
    (a[0]?.tier ?? tiers.length) - (b[0]?.tier ?? tiers.length)));
}

function element(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}
function card(hit) {
  const {dest, claims} = hit;
  const primary = claims.find(c => tier(c) === hit.tier);
  const li = element("li", "", "card");
  const heading = element("h3");
  const preview = primary.preview || dest.preview;
  const link = element("a", hit.describeStep ? preview : dest.title);
  link.id = dest.id;
  link.href = dest.url;
  heading.append(link);
  const reason = element("p", "", "reason");
  const label = hit.tier === 1 ? "Also called " + primary.terms.join(" or ") : tiers[hit.tier];
  reason.append(element("strong", label + " · "), [...new Set(claims.map(c => c.reason))].join(" "));
  li.append(heading, element("p", typeNames[dest.type] + " · " + levelLabel(primary.grade, pathway.get(dest.url)), "meta"),
    element("p", hit.describeStep ? dest.title : preview), reason);
  if (hit.chapter) {
    const alternate = element("a", "Read the chapter introduction");
    alternate.id = hit.chapter.id;
    alternate.href = hit.chapter.url;
    alternate.setAttribute("aria-label", alternate.textContent + " · " + hit.chapter.title);
    const context = element("p");
    context.append(alternate);
    li.append(context);
  }
  return li;
}

const listbox = document.querySelector("#suggestions");
const byId = new Map();
let standardSteps;
const spellings = new Map();
const suggestionRanks = new Map();
let standards, phrases, standardReasons, optionLabels = [], activeOption = -1;
let feedback = {};
let composing = false, renderedQuery;
let outsidePress;
let urlTimer, nextUrlWrite = 0;
const urlWriteInterval = 200, urlBurstAllowance = 8 * urlWriteInterval;

function loadDiscovery(data) {
  standards = data.standards;
  standardSteps = data.standardSteps;
  standardReasons = data.projection?.standardReasons || {};
  phrases = new Map(Object.entries(data.phrases).map(([text, hits]) => [normalize(text, historicalPlurals), hits]));
  for (const dest of data.projection.destinations) {
    if (dest.type === "example") byId.set(dest.id, dest);
  }
  for (const dest of [...data.destinations, ...data.standardExamples]) byId.set(dest.id, dest);
  pathway.clear();
  for (const row of Object.values(standards)) {
    if (row.grade !== "HS") continue;
    const ids = [...row.worked, ...row.teaching.map(r => r.id)];
    for (const url of [...row.lessons, ...ids.map(id => byId.get(id).url)]) {
      if (!pathway.has(url)) pathway.set(url, []);
      pathway.get(url).push(row);
    }
  }
}

function visibleStandard(row, selected) {
  return inScope(row.grade, selected, [row]) || row.citations.some(c => c.grade === selected);
}

// Only remove the publisher prefix. Periods and lettered parts stay significant.
function codeQuery(text) {
  const code = text.trim().toUpperCase();
  const prefix = "CCSS.MATH.CONTENT.";
  if (code.startsWith(prefix)) return code.slice(prefix.length);
  return /^(?:[K1-8]\.|HS[NAFGS]-)/.test(code) ? code : null;
}

function standardMatches(text, selected) {
  const code = codeQuery(text);
  if (code !== null) {
    const key = Object.keys(standards).find(id => id.toUpperCase() === code);
    if (!key) return [];
    const row = standards[key];
    return visibleStandard(row, selected) ? [{code: key}] : [];
  }
  return (phrases.get(normalize(text, historicalPlurals)) || [])
    .filter(({code}) => inScope(standards[code].grade, selected, [standards[code]]));
}

function standardCourses(matches, selected) {
  const groups = {lesson: [], chapter: [], example: []};
  const found = new Map();
  function add(dest, code, reason) {
    const key = dest.type === "lesson" ? dest.url.split("#")[0] : dest.url;
    let hit = found.get(key);
    if (!hit) {
      hit = {dest, grade: standards[code].grade, codes: [], reasons: [], steps: new Map()};
      groups[dest.type].push(hit);
      found.set(key, hit);
    }
    if (dest.type === "lesson") hit.steps.set(dest.url, dest);
    if (!hit.codes.includes(code)) hit.codes.push(code);
    if (reason && !hit.reasons.includes(reason)) hit.reasons.push(reason);
  }
  for (const {code} of matches) {
    const row = standards[code];
    if (!inScope(row.grade, selected, [row])) continue;
    for (const url of row.lessons) {
      const {title, step} = standardSteps[url];
      const id = url.replace("lessons/", "lesson-").replace(".html#", "-");
      add({id, title, type: "lesson", url, preview: step}, code);
    }
    for (const id of row.worked) add(byId.get(id), code);
    for (const {id, reason} of row.teaching) add(byId.get(id), code, reason);
  }
  return groups;
}

function standardLink(code) {
  const link = element("a", code);
  link.href = standards[code].url;
  return link;
}

function standardCourseCard({dest, grade, codes, reasons, steps}) {
  const display = historicalCards.get(dest.id) || dest;
  const li = element("li", "", "card");
  const heading = element("h3");
  function arrival(target, label) {
    const link = element("a", label);
    link.id = target.id;
    link.href = target.url;
    return link;
  }
  heading.append(steps.size > 1 ? display.title : arrival(dest, display.title));
  const relation = {lesson: "Worked lesson", chapter: "Teaching explanation", example: "Worked example"}[dest.type];
  const reason = element("p", "", "reason");
  reason.append(element("strong", relation + " · "));
  codes.forEach((code, index) => {
    if (index) reason.append(", ");
    reason.append(standardLink(code));
  });
  if (reasons.length) {
    const replacements = new Map();
    for (const code of codes) {
      const replacement = standardReasons[code]?.[dest.id];
      if (replacement) {
        const join = standards[code].teaching.find(({id}) => id === dest.id);
        if (join) replacements.set(join.reason, replacement);
      }
    }
    const displayed = new Set(reasons.map(text => replacements.get(text) || text));
    reason.append(". " + [...displayed].join(" "));
  }
  li.append(heading, element("p", typeNames[dest.type] + " · " + levelLabel(grade, codes.map(code => standards[code])), "meta"));
  if (steps.size > 1) {
    for (const step of steps.values()) {
      const line = element("p");
      line.append(arrival(step, step.preview));
      li.append(line);
    }
  } else li.append(element("p", display.preview));
  li.append(reason);
  return li;
}

const phraseSources = {
  numbered: "Wording of this standard",
  cluster: "Wording of the standards cluster",
  strategy: "A strategy described for this standard",
  worked: "A strategy demonstrated in the course"
};

function standardSection(matches, vocabularyHits, selected) {
  const section = element("section", "", "standard-results");
  section.append(element("h2", "Standards (" + matches.length + ")"));
  const list = element("ol");
  for (const {code, provenance} of matches) {
    const row = standards[code];
    const li = element("li");
    const forward = !inScope(row.grade, selected, [row]);
    li.append(element("p", forward ? "Later-grade reference · Grade " + row.grade + " fluency" : levelLabel(row.grade, [row]), "meta"));
    const ref = standardLink(code);
    ref.id = "reference-" + code;
    li.append(ref);
    if (provenance) li.append(element("p", phraseSources[provenance]));
    const citations = new Set(row.citations
      .filter(c => inScope(c.grade || row.grade, selected, [row]))
      .map(c => (c.grade && c.grade !== row.grade ? "Grade " + c.grade + " forward reference · " : "") +
        c.record + " · " + c.heading));
    for (const place of citations) {
      const p = element("p");
      p.append(element("strong", "Cited standard · "), place);
      li.append(p);
    }
    if (vocabularyHits && !forward) {
      for (const [label, ids] of [["Worked example", row.worked], ["Teaching explanation", row.teaching.map(t => t.id)]]) {
        if (!ids.length) continue;
        const p = element("p");
        p.append(element("strong", label + " · "), ids.map(id => (historicalCards.get(id) || byId.get(id)).title).join(" · "));
        li.append(p);
      }
    }
    list.append(li);
  }
  section.append(list);
  return section;
}

function lexical(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

// The longest token consumes its word first. Prefix sets are nested or disjoint,
// so this also finds valid out-of-order matches where two prefixes share a start.
function prefixRank(key, typed, tokens) {
  const words = key.split(" ").filter(word => !filler.has(word));
  if (!tokens.every(token => {
    const index = words.findIndex(word => word.startsWith(token));
    if (index < 0) return false;
    words.splice(index, 1);
    return true;
  })) return;
  if (key === typed) return 0;
  if (key.startsWith(typed)) return 1;
  return tokens.every(token => key.split(" ").includes(token)) ? 2 : 3;
}

function selectionRank(label, selected) {
  const cacheKey = selected + "/" + label;
  if (!suggestionRanks.has(cacheKey)) {
    const hit = Object.values(search(label, selected)).flat().sort(compareHits)[0];
    suggestionRanks.set(cacheKey, hit ? [hit.tier, hit.order] :
      standardMatches(label, selected).length ? [0, Infinity] : null);
  }
  return suggestionRanks.get(cacheKey);
}

function clarificationChoices(typed, selected) {
  return (ambiguities.get(typed) || []).filter(label => selectionRank(label, selected)).slice(0, 5);
}

function suggestions(text, selected) {
  const dotted = codeQuery(text);
  if (dotted !== null) {
    return Object.keys(standards).filter(code => dotted && code.toUpperCase().startsWith(dotted) &&
      visibleStandard(standards[code], selected)).sort(lexical).slice(0, 5);
  }
  const typed = normalize(text);
  if (ambiguities.has(typed)) return clarificationChoices(typed, selected);
  const tokens = typed.split(" ").filter(w => w && !filler.has(w)).sort((a, b) => b.length - a.length);
  if (tokens.join("").length < 2) return [];
  const options = [];
  for (const [label, target] of spellings) {
    const rank = prefixRank(normalize(label), typed, tokens);
    if (rank === undefined) continue;
    const eligible = selectionRank(label, selected);
    if (eligible) options.push({label, target, rank, tier: eligible[0], order: eligible[1]});
  }
  options.sort((a, b) => a.rank - b.rank || a.tier - b.tier || a.order - b.order ||
    a.label.length - b.label.length || lexical(a.label, b.label));
  const unique = new Map();
  for (const {label, target} of options) if (!unique.has(target)) unique.set(target, label);
  return [...unique.values()].slice(0, 5);
}

function closeSuggestions() {
  const wasOpen = optionLabels.length > 0;
  optionLabels = [];
  activeOption = -1;
  query.removeAttribute("aria-activedescendant");
  query.setAttribute("aria-expanded", "false");
  listbox.hidden = true;
  listbox.replaceChildren();
  if (wasOpen) showFeedback();
}

function openSuggestions() {
  const labels = suggestions(query.value, grade.value);
  // Keep a pending tap on its option if an IME commit yields the same choices.
  if (activeOption === -1 && labels.length === optionLabels.length &&
      labels.every((label, i) => label === optionLabels[i])) return;
  closeSuggestions();
  optionLabels = labels;
  for (const label of optionLabels) {
    const option = element("li", label);
    option.id = "suggest-" + encodeURIComponent(label);
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    listbox.append(option);
  }
  listbox.hidden = !optionLabels.length;
  query.setAttribute("aria-expanded", String(!listbox.hidden));
  if (optionLabels.length) showFeedback();
}

function highlight(index) {
  if (activeOption >= 0) listbox.children[activeOption].setAttribute("aria-selected", "false");
  activeOption = index;
  const option = listbox.children[index];
  option.setAttribute("aria-selected", "true");
  query.setAttribute("aria-activedescendant", option.id);
  const top = option.offsetTop;
  if (top < listbox.scrollTop) listbox.scrollTop = top;
  else if (top + option.offsetHeight > listbox.scrollTop + listbox.clientHeight) {
    listbox.scrollTop = top + option.offsetHeight - listbox.clientHeight;
  }
}

function acceptSuggestion(index) {
  selectSearch(optionLabels[index]);
}

function selectSearch(label) {
  // Replacing the composing text can end the browser's IME session without compositionend.
  composing = false;
  // The same rendered choice may be activated by its button or the combobox.
  const choice = document.getElementById("clarify-" + encodeURIComponent(label));
  if (choice) savePosition(choice.id);
  const changed = query.value !== label;
  query.value = label;
  query.focus({preventScroll: true});
  closeSuggestions();
  if (choice) {
    expanded = new Set();
    draw();
    history.pushState({focus: query.id, y: window.scrollY}, "", searchUrl());
  } else if (changed) edit();
  else flushPendingUrl();
}

function handleSuggestionKey(e) {
  if (composing || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  if (e.key === "Escape" || e.key === "Tab") {
    if (e.key === "Escape" && !listbox.hidden) e.preventDefault();
    closeSuggestions();
  } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (listbox.hidden) openSuggestions();
    if (listbox.hidden) return;
    e.preventDefault();
    const n = optionLabels.length;
    const index = e.key === "ArrowDown" ? (activeOption + 1) % n : (activeOption < 0 ? n - 1 : (activeOption + n - 1) % n);
    highlight(index);
  } else if (e.key === "Enter" && activeOption !== -1) {
    e.preventDefault();
    acceptSuggestion(activeOption);
  }
}

function savePosition(focus) {
  flushPendingUrl();
  history.replaceState({...history.state, expanded: [...expanded], focus, y: window.scrollY}, "");
}
function showFeedback() {
  clearTimeout(announceTimer);
  let {status, counts, canComplete, clarifications} = feedback;
  query.form.classList.toggle("suggestion-only", Boolean(canComplete || clarifications) && optionLabels.length > 0);
  if (clarifications) clarifications.hidden = optionLabels.length > 0;
  if (canComplete) status = optionLabels.length ? "Choose a suggested search, or keep typing." :
    "Keep typing to complete your search.";
  message.textContent = status;
  message.hidden = !status;
  if (query.value.trim()) {
    announceTimer = setTimeout(() => {
      const n = optionLabels.length;
      const options = n ? " " + n + (n === 1 ? " suggested search available." : " suggested searches available.") : "";
      announcement.textContent = (status || counts) + options;
    }, 180);
  } else announcement.textContent = "";
}

function draw() {
  renderedQuery = query.value;
  results.replaceChildren();
  let status = "Search for a math skill or strategy to find a helpful explanation.";
  const counts = [];
  let canComplete = false;
  let clarifications;
  if (query.value.trim()) {
    let groups = search(query.value, grade.value);
    const matches = standardMatches(query.value, grade.value);
    const vocabularyHits = hasHits(groups);
    if (!vocabularyHits && matches.length) groups = standardCourses(matches, grade.value);
    for (const [type, hits] of Object.entries(groups)) {
      if (!hits.length) continue;
      counts.push(hits.length + " " + (hits.length === 1 ? typeNames : groupNames)[type].toLowerCase());
      const section = element("section");
      section.append(element("h2", groupNames[type] + " (" + hits.length + ")"));
      const list = element("ol");
      for (const hit of (expanded.has(type) ? hits : hits.slice(0, 5))) {
        list.append(vocabularyHits ? card(hit) : standardCourseCard(hit));
      }
      section.append(list);
      if (hits.length > 5 && !expanded.has(type)) {
        const button = element("button", "Show all " + hits.length + " " + groupNames[type].toLowerCase());
        button.onclick = () => {
          expanded.add(type);
          draw();
          const link = document.getElementById(hits[5].dest.id);
          link.focus();
          savePosition(link.id);
        };
        section.append(button);
      }
      results.append(section);
    }
    if (matches.length) {
      const section = standardSection(matches, vocabularyHits, grade.value);
      results.append(section);
      counts.push(matches.length + (matches.length === 1 ? " standard" : " standards"));
    }
    if (results.children.length) status = "";
    else {
      const choices = clarificationChoices(normalize(query.value), grade.value);
      if (choices.length) {
        status = "Choose a more specific search.";
        clarifications = element("div");
        for (const label of choices) {
          const button = element("button", label);
          button.id = "clarify-" + encodeURIComponent(label);
          button.onclick = () => selectSearch(label);
          clarifications.append(button, " ");
        }
        results.append(clarifications);
      } else if (optionLabels.length || suggestions(query.value, grade.value).length) {
        canComplete = true;
      } else {
        status = "No matches for ‘" + query.value.trim() + "’ " + (grade.value ? "in " + (grade.value.startsWith("HS") ? grade.selectedOptions[0].text : "Grade " + grade.value) : "across all grades") + ". Try different words.";
        if (normalize(query.value) === "block" && hasHits(search("base-ten blocks", grade.value))) {
          status += " Did you mean base-ten blocks?";
        }
      }
      if (grade.value) {
        const reset = element("button", "Choose All grades");
        reset.onclick = () => { grade.value = ""; edit(); grade.focus(); };
        results.append(reset);
      }
    }
  }
  feedback = {status, counts: counts.join(", "), canComplete, clarifications};
  showFeedback();
}

function searchUrl() {
  const params = new URLSearchParams();
  if (query.value) params.set("q", query.value);
  if (grade.value) params.set("grade", grade.value);
  const url = new URL(location.href);
  url.hash = params.toString();
  return url;
}
function writeUrl() {
  clearTimeout(urlTimer);
  urlTimer = undefined;
  const url = searchUrl();
  if (url.href !== location.href || history.state) {
    history.replaceState(null, "", url);
    nextUrlWrite = Math.max(performance.now(), nextUrlWrite) + urlWriteInterval;
  }
}
function flushPendingUrl() {
  if (urlTimer !== undefined) writeUrl();
}
function edit(typing = false) {
  expanded = new Set();
  draw();
  // Keep short queries immediately shareable. Pace sustained bursts below WebKit's history limit.
  const delay = nextUrlWrite - urlBurstAllowance - performance.now();
  if (!typing || delay <= 0) writeUrl();
  else if (urlTimer === undefined) urlTimer = setTimeout(writeUrl, delay);
}
function updateInput() {
  // A commit may change the text at compositionend, or repeat the last input value.
  if (query.value === renderedQuery) return;
  if (document.activeElement === query) openSuggestions();
  edit(true);
}
function requestedSearch() {
  const params = new URLSearchParams(location.hash.slice(1));
  const level = params.get("grade");
  return {
    text: params.get("q") || "",
    level: Array.from(grade.options).some(option => option.value === level) ? level : "",
  };
}
function restore() {
  clearTimeout(urlTimer);
  urlTimer = undefined;
  composing = false;
  outsidePress = undefined;
  closeSuggestions();
  const requested = requestedSearch();
  query.value = requested.text;
  grade.value = requested.level;
  const state = history.state || {};
  expanded = new Set(state.expanded || []);
  draw();
  if (state.focus || Number.isFinite(state.y)) requestAnimationFrame(() => {
    document.getElementById(state.focus)?.focus({preventScroll: true});
    closeSuggestions();
    if (Number.isFinite(state.y)) window.scrollTo(0, state.y);
  });
}
document.querySelector("form").addEventListener("submit", e => e.preventDefault());
async function start() {
  // The fields are usable while the local index loads. A late response must
  // never replace a learner's edits with the original bookmark.
  const initialHash = location.hash;
  const initial = requestedSearch();
  if (!query.value) query.value = initial.text;
  if (!grade.value) grade.value = initial.level;
  message.textContent = "Loading the math index… You can type or choose a grade now.";
  query.addEventListener("compositionstart", () => { composing = true; });
  query.addEventListener("compositionend", () => {
    composing = false;
    if (renderedQuery !== undefined) updateInput();
  });
  const response = await fetch("index.json");
  if (!response.ok) throw Error("Search index unavailable");
  const data = await response.json();
  loadDiscovery(data);
  loadVocabulary(data);
  history.scrollRestoration = "manual";
  if (location.hash === initialHash &&
      (composing || query.value !== initial.text || grade.value !== initial.level)) {
    edit();
    if (document.activeElement === query) openSuggestions();
  } else restore();
  query.addEventListener("input", updateInput);
  query.addEventListener("focus", openSuggestions);
  query.addEventListener("blur", () => {
    composing = false;
    if (!outsidePress) closeSuggestions();
    flushPendingUrl();
  });
  query.addEventListener("keydown", handleSuggestionKey);
  // Preserve focus until the browser dispatches the completed click or tap.
  // Let touch scrolling and pointer cancellation follow native behavior.
  listbox.addEventListener("mousedown", e => e.preventDefault());
  listbox.addEventListener("click", e => {
    const option = e.target.closest('[role="option"]');
    if (option) acceptSuggestion(optionLabels.indexOf(option.textContent));
  });
  document.addEventListener("pointerdown", e => {
    // The narrow layout puts suggestions above the results. Keep the target
    // stationary until the pointer's click has been dispatched.
    if (!listbox.hidden && e.isPrimary && e.button === 0 &&
        e.target !== query && !listbox.contains(e.target)) outsidePress = e;
  });
  document.addEventListener("pointerup", e => {
    const press = outsidePress;
    if (press?.pointerId !== e.pointerId) return;
    requestAnimationFrame(() => {
      if (outsidePress !== press) return;
      outsidePress = undefined;
      closeSuggestions();
    });
  });
  document.addEventListener("pointercancel", e => {
    if (outsidePress?.pointerId !== e.pointerId) return;
    outsidePress = undefined;
    if (document.activeElement !== query) closeSuggestions();
  });
  document.addEventListener("click", e => {
    if (e.target === query || listbox.contains(e.target)) return;
    outsidePress = undefined;
    closeSuggestions();
  });
  grade.addEventListener("change", () => { closeSuggestions(); edit(); });
  results.addEventListener("click", e => {
    const link = e.target.closest("a");
    if (link?.id) savePosition(link.id);
  });
  window.addEventListener("pageshow", e => { if (e.persisted) restore(); });
  window.addEventListener("popstate", restore);
  window.addEventListener("pagehide", () => savePosition(document.activeElement.id || history.state?.focus));
}
start().catch(() => { message.hidden = false; message.textContent = "The search index could not be loaded. Reload this page to try again."; });
