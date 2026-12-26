function mountCommonUnits(env, {
  wholeA = 1, numA = 1, denA = 3,
  wholeB = 0, numB = 3, denB = 4,
  subtract = false, unit = "m"
} = {}) {
  const { svg, actions, report } = env;
  const doc = svg.ownerDocument;
  const win = doc.defaultView;
  const motion = win.matchMedia("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";

  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }

  function operand(name, whole, num, den, ink, fill) {
    if (![whole, num, den].every(Number.isSafeInteger) ||
        whole < 0 || num <= 0 || num >= den) {
      throw new RangeError("Use nonnegative whole counts and positive proper fractions.");
    }
    return { name, whole, num, den, ink, fill };
  }

  const a = operand("A", wholeA, numA, denA, "#175286", "#bcdcf4");
  const b = operand("B", wholeB, numB, denB, "#8a430b", "#ffd7ae");
  if (a.den === b.den) throw new RangeError("Use different denominators.");

  const common = a.den / gcd(a.den, b.den) * b.den;
  for (const p of [a, b]) {
    p.frac = p.num * (common / p.den);
    p.total = p.whole * common + p.frac;
    p.label = `${p.whole ? `${p.whole} ` : ""}${p.num}/${p.den}`;
  }
  if (!Number.isSafeInteger(2 * common) ||
      !Number.isSafeInteger(a.total + b.total + common)) {
    throw new RangeError("Use smaller numbers to keep the subdivisions exact.");
  }

  const negative = subtract && a.total < b.total;
  const top = negative ? b : a;
  const second = negative ? a : b;
  const rest = top.total - second.total;
  const sum = a.total + b.total;
  const exchange = subtract && top.frac < second.frac;
  const needsExchange = exchange ? 1 : 0;
  const steps = subtract
    ? [
        ["split", "Rename in twelfths", "Restore the original partitions"],
        ...(exchange ? [["exchange", "Open the second meter", "Regroup the exchanged parts as one whole"]] : []),
        ["mark", "Mark the cut using the fixed reference", "Unmark the cut"],
        ["lift", "Remove ten twelfths", "Lower the cut back into place"],
        ["restore", "Put the cut back", "Lift the ten twelfths again"]
      ]
    : [
        ["split", "Subdivide both lengths into common parts", "Restore the original partitions"],
        ["join", "Move B end to end with A", "Move B back to zero"],
        ["count", "Count the fractional parts across the unit marks", "Undo the count"]
      ];

  function sitsOnMark(p, grid) {
    const reducedDen = p.den / gcd(p.num, p.den);
    return grid % reducedDen === 0;
  }

  // Even if both written fractions can be simplified, this grid misses
  // at least one endpoint: all choices other than 0 are parts per unit.
  const grids = subtract ? [] : [6, common, 2 * common];

  const left = 20, right = 320;
  const axisY = subtract ? 246 : 175;
  const topY = 64, liftY = 151, referenceY = subtract ? 201 : 120, barH = 24;
  const shownLength = subtract ? top.total : sum;
  const axisUnits = Math.max(1, Math.ceil(shownLength / common));
  const unitPixels = (right - left) / axisUnits;
  const x = ticks => left + ticks / common * unitPixels;
  const dark = "#243449";
  const cutInk = "#792653";
  const cutFill = "#edbbd6";
  const clipAttributes = { x: 0, y: 0, width: right, height: 233, overflow: "hidden" };

  svg.setAttribute("viewBox", "0 0 340 305");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Mixed fractions on a fixed number line with three bar lanes");

  function node(parent, name, attributes, content) {
    const e = doc.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) e.setAttribute(key, value);
    if (content !== undefined) e.textContent = content;
    parent.append(e);
    return e;
  }

  function line(parent, x1, y1, x2, y2, ink = dark, width = 1, dash) {
    return node(parent, "line", {
      x1, y1, x2, y2, stroke: ink, "stroke-width": width,
      ...(dash ? { "stroke-dasharray": dash } : {})
    });
  }

  function label(parent, px, py, content, {
    anchor = "start", ink = dark, size = 12, bold = false
  } = {}) {
    node(parent, "text", {
      x: px, y: py, fill: ink, "font-size": size, "text-anchor": anchor,
      "font-weight": bold ? 700 : 400, "font-family": "system-ui, sans-serif"
    }, content);
  }

  function rect(parent, px, py, width, height, fill, stroke = "none", dash) {
    node(parent, "rect", {
      x: px, y: py, width: Math.max(0, width), height, fill, stroke,
      ...(dash ? { "stroke-dasharray": dash } : {})
    });
  }

  function bracket(parent, x1, x2, y, ink = dark) {
    line(parent, x1, y, x2, y, ink);
    line(parent, x1, y - 4, x1, y + 4, ink);
    line(parent, x2, y - 4, x2, y + 4, ink);
  }

  function blend(from, to, t) {
    return from + (to - from) * t;
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function progress(key) {
    const index = steps.findIndex(step => step[0] === key);
    return index < 0 ? 0 : ease(Math.max(0, Math.min(1, position - index)));
  }

  // At very dense scales only draw a regular subset, never rounded marks.
  function stride(pixelsPerPart, minimum = 3) {
    return Math.max(1, Math.ceil(minimum / pixelsPerPart));
  }

  function orderedMarks(start, end, every, draw) {
    for (let k = Math.floor(start / every) + 1; k < end / every; k++) {
      draw(k * every);
    }
  }

  function piece(parent, p, start, end, px, py, {
    split = 0, fractionFirst = false, reference = false, recolor = 0, cut = false,
    exchanged = 0
  } = {}) {
    if (end <= start) return;
    const ink = cut ? cutInk : p.ink;
    const width = x(end) - x(start);
    const at = value => px + x(value) - x(start);
    rect(parent, px, py, width, barH, reference ? "#fff" : cut ? cutFill : p.fill);
    if (recolor > 0) {
      const w = width * recolor;
      rect(parent, px + width - w, py, w, barH, cutFill);
    }
    if (exchanged > 0) {
      const endOfWhole = Math.min(end, p.whole * common);
      const startOfWhole = Math.max(start, (p.whole - exchanged) * common);
      if (endOfWhole > startOfWhole) {
        rect(parent, at(startOfWhole), py, at(endOfWhole) - at(startOfWhole), 5, p.ink);
      }
    }
    const sourceStep = common / p.den;
    const firstCut = fractionFirst ? 0 : p.whole * common;
    orderedMarks(Math.max(start, firstCut), end, sourceStep, k =>
      line(parent, at(k), py, at(k), py + barH, ink, 1.2));
    if (split > 0) {
      const grid = selectedGrid || common;
      const interval = common / grid;
      orderedMarks(start, end, interval, k => {
        const inWhole = subtract && p === top && k < p.whole * common;
        if (inWhole && (k <= (p.whole - 1) * common || !exchanged)) return;
        const depth = inWhole ? exchanged : split;
        line(parent, at(k), py + barH, at(k), py + barH * (1 - depth), ink, 0.75);
      });
    }

    // Whole separators stand out. On exchange the old whole/fraction
    // boundary becomes an ordinary common-part mark.
    const offset = fractionFirst ? p.frac : 0;
    const first = Math.max(0, Math.floor((start - offset) / common) + 1);
    const skip = stride(unitPixels, 5);
    for (let k = Math.ceil(first / skip) * skip; offset + k * common < end; k += skip) {
      const tick = offset + k * common;
      if (tick <= start) continue;
      const exchanging = !fractionFirst && tick === p.whole * common;
      const height = exchanging ? barH * (1 - 0.6 * exchanged) : barH;
      if (height > 0) line(parent, at(tick), py, at(tick), py + height, ink, 1.7);
    }
    rect(parent, px, py, width, barH, "none", ink, reference ? "4 3" : undefined);
  }

  let selectedGrid = 0;
  let gridHistory = [];
  let gridHeights = new Map((subtract ? [12] : grids).map(g => [g, 0]));
  let position = 0;
  let goal = 0;
  let frame = null;
  let animationKind = null;

  // The ruler is behind the opaque ribbons. A proposed grid can measure
  // a ribbon before a single cut has been made in the ribbon itself.
  function measuringGrid() {
    for (const [grid, strength] of gridHeights) {
      if (!strength) continue;
      const guides = node(svg, "g", { opacity: strength, "data-role": "measuring-grid" });
      for (let i = 0; i <= axisUnits * grid; i++) {
        const at = left + i * unitPixels / grid;
        const whole = i % grid === 0;
        line(guides, at, topY, at, axisY, whole ? "#8b9bab" : "#bac9d4", whole ? 1.2 : 0.7);
      }
    }
  }

  function endpoint(p, ticks) {
    const px = x(ticks);
    const fits = sitsOnMark(p, selectedGrid);
    line(svg, px, p === a ? topY + barH : referenceY + barH, px, axisY,
      p.ink, 1.6, "3 2");
    node(svg, "circle", { cx: px, cy: axisY, r: 3,
      fill: fits ? p.ink : "#fff", stroke: p.ink, "stroke-width": 1.6 });
  }

  // Enlarge just the last section of B's ruler. Every small interval has
  // the same width here, and the endpoints are located by exact tick counts.
  function endpointDetail() {
    const grid = selectedGrid;
    const tick = second.total * grid / common;
    const fits = Number.isInteger(tick);
    const first = fits ? tick - 1 : Math.floor(tick);
    const last = fits ? tick + 1 : Math.ceil(tick);
    const row = node(svg, "g", { "data-role": "endpoint-detail", transform: "translate(0 7)" });
    const startX = 67, endX = 269;
    const at = mark => startX + (mark - first) / (last - first) * (endX - startX);
    const tip = at(tick);
    label(row, left, 237, "Detail of B’s endpoint", {bold: true, ink: second.ink});
    rect(row, startX, 248, tip - startX, 12, second.fill, second.ink);
    line(row, startX, 267, endX, 267);
    for (let i = first; i <= last; i++) {
      line(row, at(i), 259, at(i), 274, dark, 1.6);
      label(row, at(i), 291, i + "/" + grid + " m", {anchor: "middle"});
    }
    line(row, tip, 242, tip, 267, second.ink, 2);
    node(row, "circle", {cx: tip, cy: 267, r: 3.4,
      fill: fits ? second.ink : "#fff", stroke: second.ink, "stroke-width": 2});
  }

  function totalParts(counted) {
    const row = node(svg, "g", { "data-role": "total-parts", transform: "translate(0 7)" });
    const total = sum * selectedGrid / common;
    label(row, left, 237, "Count the joined length in common parts", {bold: true});
    const edge = sum * counted;
    rect(row, left, 249, x(Math.min(edge, a.total)) - left, 15, a.fill, a.ink);
    if (edge > a.total) {
      rect(row, x(a.total), 249, x(edge) - x(a.total), 15, b.fill, b.ink);
    }
    for (let k = 1; k < total && k < total * counted; k++) {
      const at = left + k * unitPixels / selectedGrid;
      line(row, at, 249, at, 264, dark, k % selectedGrid === 0 ? 2 : 0.8);
    }
    for (let start = 0; start < total; start += selectedGrid) {
      const n = Math.min(selectedGrid, total - start);
      const lo = left + start * unitPixels / selectedGrid;
      const hi = lo + n * unitPixels / selectedGrid;
      bracket(row, lo, hi, 273);
      if (counted === 1) label(row, (lo + hi) / 2, 293, n + "/" + selectedGrid, {anchor: "middle"});
    }
  }

  function draw() {
    svg.replaceChildren();
    svg.style.width = "100%";
    svg.style.maxWidth = "440px";
    const split = progress("split");
    const joined = progress("join");
    const counted = progress("count");
    const exchanged = progress("exchange");
    const marked = progress("mark");
    const lifted = progress("lift") * (1 - progress("restore"));
    const restored = progress("restore");

    rect(svg, 0, 0, 340, 305, "#fff");
    if (!subtract) measuringGrid();
    rect(svg, 20, 12, 11, 11, a.fill, a.ink);
    label(svg, 36, 22, "A");
    rect(svg, 62, 12, 11, 11, b.fill, b.ink);
    label(svg, 78, 22, "B");
    rect(svg, 105, 12, 13, 11, "none", dark, "3 2");
    label(svg, 124, 22, "original position");
    if (subtract) {
      rect(svg, 239, 12, 11, 11, cutFill, cutInk);
      label(svg, 255, 22, "cut");
    }

    label(svg, left, 54, `${top.name} · ${top.label} ${unit}`, { bold: true, ink: top.ink });
    if (subtract) label(svg, left, 142, "Lift lane");
    const fractionNote = !subtract && second.whole ? " (fraction first)" : "";
    label(svg, left, referenceY - 8, subtract
      ? `Fixed cut reference: ${second.name} = ${second.label}`
      : `${second.name} · ${second.label} ${unit}${fractionNote}`);

    if (subtract) {
      line(svg, x(top.total), topY, x(top.total), axisY - 8, top.ink, 1, "3 4");
      line(svg, x(second.total), referenceY, x(second.total), axisY - 8, second.ink, 1, "3 4");
    }
    piece(svg, second, 0, second.total, left, referenceY, {
      split, fractionFirst: !subtract, reference: true
    });

    if (subtract) {
      const uncut = lifted === 0;
      piece(svg, top, 0, uncut ? top.total : rest, left, topY, {
        split, exchanged, recolor: uncut ? marked * second.total / top.total : 0
      });
      if (uncut && marked > 0 && restored < 1) {
        const cutEdge = x(top.total - marked * second.total);
        line(svg, cutEdge, topY - 3, cutEdge, topY + barH + 3, cutInk, 2);
      }
      if (!uncut) {
        const lane = node(svg, "svg", clipAttributes);
        piece(lane, top, rest, top.total, x(rest),
          blend(topY, liftY, lifted), { split, cut: true, exchanged });
      }

      if (exchanged > 0) {
        // Keep the exchange annotation at its original position as a reference.
        const end = top.total;
        const start = blend(end, (top.whole - 1) * common, exchanged);
        bracket(svg, x(start), x(end), 102, top.ink);
        label(svg, left, 121, `${common}/${common} + ${top.frac}/${common} = ${common + top.frac}/${common} ${unit}`, { ink: top.ink });
      }
    } else {
      piece(svg, top, 0, top.total, left, topY, { split });
      // First align the two ends in different lanes, then lift B along
      // the shared edge. The ribbons never occupy the same area.
      const across = ease(Math.min(1, joined * 2));
      const up = ease(Math.max(0, joined * 2 - 1));
      const bx = blend(left, x(top.total), across);
      const by = blend(referenceY, topY, up);
      piece(svg, second, 0, second.total, bx, by, { split, fractionFirst: true });
      if (joined === 1) {
        line(svg, x(sum), topY + barH, x(sum), axisY, second.ink, 1.8, "4 2");
        line(svg, x(top.total), topY - 4, x(top.total), topY + barH + 4, dark, 2);
      }
      if (counted > 0) totalParts(counted);
      else if (selectedGrid && !joined) endpointDetail();
    }

    line(svg, left, axisY, right, axisY, dark, 1.5);
    for (const [grid, height] of gridHeights) {
      if (height <= 0) continue;
      const every = stride(unitPixels / grid);
      const count = axisUnits * grid;
      for (let i = every; i < count; i += every) {
        const px = left + i / grid * unitPixels;
        line(svg, px, axisY, px, axisY - 7 * height, "#486983");
      }
      // A shared endpoint is still a mark even if the dense grid is thinned.
      for (const p of [a, b]) {
        if (sitsOnMark(p, grid)) {
          line(svg, x(p.total), axisY, x(p.total), axisY - 9 * height, p.ink, 1.5);
        }
      }
    }
    const unitSkip = stride(unitPixels, 27);
    for (let i = 0; i <= axisUnits; i += unitSkip) {
      const px = left + i * unitPixels;
      line(svg, px, axisY - 6, px, axisY + 5, dark, 1.5);
      label(svg, px, axisY + 21, String(i), { anchor: "middle" });
    }
    if (axisUnits % unitSkip && (axisUnits % unitSkip) * unitPixels >= 22) {
      line(svg, right, axisY - 6, right, axisY + 5, dark, 1.5);
      label(svg, right, axisY + 21, String(axisUnits), { anchor: "middle" });
    }
    if (!subtract && selectedGrid && !joined) {
      endpoint(top, top.total);
      endpoint(second, second.total);
    }
    bracket(svg, left, x(common), axisY + 33);
    label(svg, Math.max(36, (left + x(common)) / 2), axisY + 51, `1 ${unit}`, { anchor: "middle" });
  }

  function mixed(ticks) {
    const whole = Math.floor(ticks / common);
    const num = ticks % common;
    if (!num) return String(whole);
    const d = gcd(num, common);
    return `${whole ? `${whole} ` : ""}${num / d}/${common / d}`;
  }

  function gridMessage(grid) {
    if (!sitsOnMark(b, grid)) {
      return "Sixths fit ribbon A at 10/6 m. Ribbon B ends between 4/6 and 5/6 m. Try another grid before joining.";
    }
    return 'Both ends land exactly on marks. Count ' + grid + ' equal intervals per meter.';

  }

  function announce() {
    const expression = `${a.label} ${subtract ? "−" : "+"} ${b.label}`;
    const key = goal ? steps[goal - 1][0] : "";
    const signNote = negative
      ? " A is shorter than B, so find the gap by cutting A from B, then give the result a minus sign."
      : "";
    let description;
    let equation = expression;
    switch (key) {
      case "split":
        description = `Split each ${unit} into ${selectedGrid} equal parts, so both original endpoints land on marks.`;
        if (stride(unitPixels / common) > 1) description += " The strip shows a regular subset of the marks.";
        equation = `${expression} = ${a.total * selectedGrid / common}/${selectedGrid} ${subtract ? "−" : "+"} ${b.total * selectedGrid / common}/${selectedGrid}`;
        break;
      case "exchange": {
        const available = common + top.frac;
        description = `${top.frac} fractional parts are not enough for ${second.frac}. Exchange one whole for ${common} parts without changing the length.`;
        equation = `${top.whole} + ${top.frac}/${common} = ${top.whole - 1} + ${available}/${common}`;
        break;
      }
      case "mark":
        description = `Measure ${second.total} common parts back from the right endpoint to locate the cut. The fixed reference keeps its length visible.`;
        equation = `${top.total}/${common} − ${second.total}/${common} = ${rest}/${common}`;
        break;
      case "lift":
        description = "Lift the cut without changing its length. The upper lane now shows the length that will remain.";
        equation = `${top.total}/${common} = ${rest}/${common} + ${second.total}/${common}`;
        break;
      case "restore":
        description = "The ten removed twelfths fit the end exactly. The ribbon reaches its original endpoint.";
        equation = `1 5/12 m + 10/12 m = 27/12 m = 2 1/4 m`;
        break;
      case "join":
        description = "Place B’s left edge at A’s right edge, without stretching either bar. Now the parts are end to end.";
        equation = `${expression} = (${a.total * selectedGrid / common} + ${b.total * selectedGrid / common})/${selectedGrid} m`;
        break;
      case "count": {
        const scale = selectedGrid / common;
        description = `The first meter has ${selectedGrid} parts. Add ${a.frac * scale} more from A and ${b.frac * scale} from B. Each part measures 1/${selectedGrid} m.`;
        equation = `${expression} = ${sum * scale}/${selectedGrid} = ${mixed(sum)} m`;
        break;
      }
      default:
        description = subtract ? "The top ribbon measures 2 1/4 m. The stationary sample measures 5/6 m. Rename both in twelfths." : selectedGrid
          ? gridMessage(selectedGrid)
          : "Both lengths begin at zero. Try a grid and check whether both original endpoints land on marks.";
        if (selectedGrid === common) equation = `One meter contains ${common} twelfths.`;
    }
    report(description + signNote, equation, selectedGrid !== (subtract ? 12 : 0) || goal !== 0);
  }

  function button(text, click) {
    const e = doc.createElement("button");
    e.type = "button";
    e.textContent = text;
    e.addEventListener("click", click);
    actions.append(e);
    return e;
  }

  const gridButtons = grids.map(grid => button(
    ({6: "Try sixths", 12: "Use twelfths", 24: "Use twenty-fourths"})[grid],
    () => {
      gridHistory.push(selectedGrid);
      choose(grid);
    }
  ));
  const undoGrid = subtract ? null : button("Undo grid choice", () => choose(gridHistory.pop() ?? 0));
  const forward = button("Next step", () => move(goal + 1));
  const reverse = button("Previous step", () => move(goal - 1));

  function controls() {
    gridButtons.forEach((e, index) => {
      const active = grids[index] === selectedGrid;
      e.disabled = goal !== 0 || position !== 0 || active;
      e.setAttribute("aria-pressed", String(active));
    });
    if (undoGrid) undoGrid.disabled = goal !== 0 || position !== 0 || !gridHistory.length;
    forward.textContent = steps[goal]?.[1] ?? "All steps complete";
    reverse.textContent = steps[goal - 1]?.[2] ?? "No step to reverse";
    forward.disabled = !(sitsOnMark(a, selectedGrid) && sitsOnMark(b, selectedGrid) && selectedGrid > 0) || goal === steps.length ||
      (animationKind === "step" && goal > position);
    reverse.disabled = goal === 0 || (animationKind === "step" && goal < position);
  }

  function cancel() {
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
    animationKind = null;
  }

  function animate(kind, update) {
    cancel();
    animationKind = kind;
    if (motion.matches) {
      update(1);
      animationKind = null;
      draw();
      controls();
      return;
    }
    const start = win.performance.now();
    function tick(now) {
      const t = motion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 440));
      update(t);
      draw();
      if (t < 1) {
        frame = win.requestAnimationFrame(tick);
      } else {
        frame = null;
        animationKind = null;
        controls();
      }
    }
    frame = win.requestAnimationFrame(tick);
    controls();
  }

  function finishGrid() {
    for (const grid of gridHeights.keys()) gridHeights.set(grid, Number(grid === selectedGrid));
  }

  function choose(grid) {
    selectedGrid = grid;
    const initial = new Map(gridHeights);
    announce();
    animate("grid", t => {
      for (const g of grids) {
        gridHeights.set(g, blend(initial.get(g), Number(g === selectedGrid), ease(t)));
      }
    });
  }

  function move(destination) {
    const initial = position;
    goal = destination;
    finishGrid();
    announce();
    animate("step", t => {
      position = blend(initial, destination, t);
    });
  }

  function reset() {
    cancel();
    selectedGrid = subtract ? 12 : 0;
    gridHistory = [];
    position = goal = 0;
    finishGrid();
    draw();
    controls();
    announce();
  }

  reset();
  return reset;
}

export function specifications(ui) {
  return {
    'join-ribbons': {
      title: 'Find a grid and join the ribbons',
      instruction: 'Which meter grid measures both ends exactly? Try the grid, then bring the ribbons together.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountCommonUnits({svg, actions, report}, {wholeA: 1, numA: 2, denA: 3, numB: 3, denB: 4});
      },
    },
    'cut-ribbon': {
      title: 'Exchange a meter and lift the cut',
      instruction: 'Where does the cut begin? Keep the sample in view as you lift and replace the ten twelfths.',
      setup({scene, actions, current, equation, status, setResetAvailable}) {
        const svg = ui.svg(scene, 'svg', {});
        const report = (description, record, changed) => {
          current.textContent = description;
          equation.textContent = record;
          status.textContent = description + ' ' + record;
          setResetAvailable(changed);
        };
        return mountCommonUnits({svg, actions, report}, {wholeA: 2, numA: 1, denA: 4, numB: 5, denB: 6, subtract: true});
      },
    }
  };
}
