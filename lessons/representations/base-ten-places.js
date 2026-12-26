// mountPlace({ svg, actions, report }, config) returns a synchronous reset.
//
// config.mode: "adjacent" (default), "powers", "compare", "round", or "name".
// config.value and config.other: decimal strings with one or two whole digits
//   and optionally one to three fractional digits, e.g. "3.450". No leading
//   whole zeros except the single zero in a number such as "0.405".
// config.unit: a short measure label, e.g. "m" (default).
// config.place: "ones", "tenths", or "hundredths" (round mode only).
//
// Default samples: adjacent "4.44", powers "2.05", compare "3.45" and
// "3.456", round "2.450" to tenths, name "6.305". Invalid inputs use the
// corresponding sample. Adjacent uses the first run of repeated nonzero digits.
// Try mountPlace(env, { mode: "compare", value: "1.2", other: "1.205", unit: "L" }).

function mountPlace({ svg, actions, report }, config = {}) {
  const doc = svg.ownerDocument;
  const win = doc.defaultView;
  const ns = "http://www.w3.org/2000/svg";
  const ink = "#17263a";
  const muted = "#46586e";
  const blue = "#1758a0";
  const green = "#16644d";
  const pale = "#e9f2ff";
  const grid = "#bbc8d6";
  const width = 360;

  const samples = {
    adjacent: "4.44", powers: "2.05", compare: "3.45",
    round: "2.450", name: "6.305"
  };
  const mode = Object.hasOwn(samples, config.mode) ? config.mode : "adjacent";
  const unit = typeof config.unit === "string" && config.unit.trim()
    ? config.unit.trim().slice(0, 16) : "m";
  const placeNames = {
    4: "ten thousands", 3: "thousands", 2: "hundreds", 1: "tens",
    0: "ones", "-1": "tenths", "-2": "hundredths",
    "-3": "thousandths", "-4": "ten-thousandths"
  };

  function parse(value, fallback) {
    const numeral = typeof value === "string" &&
      /^(?:0|[1-9]\d?)(?:\.\d{1,3})?$/.test(value) ? value : fallback;
    const [whole, fraction = ""] = numeral.split(".");
    return {
      numeral, whole, fraction,
      ticks: Number(whole) * 1000 + Number(fraction.padEnd(3, "0")),
      digits: [...whole + fraction].map((d, i) => ({
        digit: Number(d), place: whole.length - 1 - i
      }))
    };
  }

  // Arithmetic on measures uses integer thousandths. Digit shifts instead
  // use integer place indices, so even a new ten-thousandths digit is exact.
  function format(ticks, places) {
    const whole = Math.floor(ticks / 1000);
    if (!places) return String(whole);
    return `${whole}.${String(ticks % 1000).padStart(3, "0").slice(0, places)}`;
  }

  function placeLabel(p) {
    return p >= 0 ? String(10 ** p) : `0.${"0".repeat(-p - 1)}1`;
  }

  function part(d, p) {
    return p >= 0 ? String(d * 10 ** p) : `0.${"0".repeat(-p - 1)}${d}`;
  }

  function digitName(d, p) {
    const name = placeNames[p];
    return `${d} ${d === 1 ? name.slice(0, -1) : name}`;
  }

  function set(node, attrs) {
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  function el(parent, tag, attrs = {}, content) {
    const node = set(doc.createElementNS(ns, tag), attrs);
    if (content !== undefined) node.textContent = content;
    parent.append(node);
    return node;
  }

  function text(parent, x, y, content, opts = {}) {
    return el(parent, "text", {
      x, y, fill: ink, "font-size": 13, ...opts
    }, content);
  }

  function line(parent, x1, y1, x2, y2, stroke = grid, extra = {}) {
    return el(parent, "line", { x1, y1, x2, y2, stroke, ...extra });
  }

  function button(label, action) {
    const b = doc.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", action);
    actions.append(b);
    return b;
  }

  function mark(b, selected) {
    b.disabled = selected;
    b.setAttribute("aria-pressed", String(selected));
  }

  function panel(height, title) {
    set(svg, {
      viewBox: `0 0 ${width} ${height}`, role: "img", "font-family": "system-ui, sans-serif"
    });
    el(svg, "rect", { width, height, fill: "#fff" });
    text(svg, 14, 22, title, { "font-size": 16, "font-weight": 700 });
  }

  function announce(description, equation, changed) {
    svg.setAttribute("aria-label", `${description} ${equation}`);
    report(description, equation, changed);
  }

  // One interruptible tween per diagram. A new action starts at the last
  // painted geometry, not at the previous action's destination.
  function motion(initial, paint) {
    const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
    let current = [...initial];
    let frame = null;

    function stop() {
      if (frame !== null) win.cancelAnimationFrame(frame);
      frame = null;
    }

    function jump(next) {
      stop();
      current = [...next];
      paint(current, true);
    }

    function go(next) {
      stop();
      if (reduced.matches || next.every((n, i) => n === current[i])) {
        jump(next);
        return;
      }
      const from = [...current];
      const start = win.performance.now();
      function tick(now) {
        const t = Math.max(0, Math.min(1, (now - start) / 440));
        const ease = t * t * (3 - 2 * t);
        current = t === 1 ? [...next] : from.map((v, i) => v + (next[i] - v) * ease);
        paint(current, t === 1);
        frame = t === 1 ? null : win.requestAnimationFrame(tick);
      }
      frame = win.requestAnimationFrame(tick);
    }

    return { jump, go };
  }

  function columns(high, low, top, bottom) {
    const count = high - low + 1;
    const step = Math.min(56, 316 / count);
    const middle = 184;
    const x = p => middle + ((high + low) / 2 - p) * step;
    const left = x(high + 0.5);
    const right = x(low - 0.5);

    for (let p = high; p >= low; p--) {
      if ((high - p) % 2 === 0) {
        el(svg, "rect", {
          x: x(p + 0.5), y: top, width: step, height: bottom - top, fill: "#f3f6fa"
        });
      }
      text(svg, x(p), top + 15, placeLabel(p), {
        "text-anchor": "middle", "font-size": step < 40 ? 10 : 11, fill: muted
      });
      line(svg, x(p + 0.5), top, x(p + 0.5), bottom);
    }
    line(svg, right, top, right, bottom);
    for (const y of [top, top + 23, bottom]) line(svg, left, y, right, y);
    if (low < 0) {
      line(svg, x(-0.5), top + 23, x(-0.5), bottom, muted, { "stroke-width": 1.5 });
    }
    return { x, step, left, right };
  }

  function token(content, color = ink) {
    return text(svg, 0, 0, content, {
      fill: color, "font-size": 24, "font-weight": 650, "text-anchor": "middle",
      "dominant-baseline": "central"
    });
  }

  function dot(chart, y) {
    return el(svg, "circle", {
      cx: chart.x(-0.5), cy: y + 8, r: 3.4, fill: ink,
      stroke: "#fff", "stroke-width": 1
    });
  }

  function frameFor(chart, y, height = 34, color = blue) {
    return el(svg, "rect", {
      y: y - height / 2, width: chart.step - 5, height, rx: 5,
      fill: "none", stroke: color, "stroke-width": 2
    });
  }

  function moveFrame(frame, chart, p) {
    frame.setAttribute("x", chart.x(p) - (chart.step - 5) / 2);
  }

  function repeatedRun(digits) {
    for (let i = 0; i < digits.length - 1; i++) {
      if (digits[i].digit === 0 || digits[i].digit !== digits[i + 1].digit) continue;
      let end = i + 2;
      while (end < digits.length && digits[end].digit === digits[i].digit) end++;
      return digits.slice(i, end);
    }
    return [];
  }

  function mountShift() {
    const adjacent = mode === "adjacent";
    let source = parse(config.value, samples[mode]);
    if (adjacent && !repeatedRun(source.digits).length) source = parse(samples.adjacent, "");
    const run = repeatedRun(source.digits);
    const minShift = adjacent ? 0 : -2;
    const maxShift = adjacent ? 0 : 2;
    const baseHigh = source.digits[0].place;
    const baseLow = source.digits.at(-1).place;
    const exponent = ["⁰", "¹", "²", "³"];
    let shift = 0;
    let selection = 0;

    panel(adjacent ? 253 : 165, adjacent ? "Adjacent place values" : "Powers of ten");
    const chart = columns(baseHigh + maxShift, Math.min(-1, baseLow + minShift), 36, 106);
    const digits = new Map(source.digits.map(({ digit, place }) => [place, digit]));
    const tokens = [];
    // Extra zero tokens cover any empty integer columns opened by a shift.
    // Original zero digits are ordinary tokens, not inferred from a float.
    for (let p = Math.max(baseHigh, -minShift); p >= Math.min(baseLow, -maxShift); p--) {
      const original = digits.has(p);
      tokens.push({ p, original, node: token(digits.get(p) ?? 0, original ? ink : muted) });
    }
    const separator = dot(chart, 82);
    const outline = adjacent ? frameFor(chart, 82) : null;
    const arrows = adjacent ? el(svg, "g") : null;

    function arrow(direction, caption) {
      const group = el(arrows, "g");
      const start = direction * 5;
      const end = direction * (chart.step - 4);
      line(group, start, 119, end, 119, blue, { "stroke-width": 1.6 });
      el(group, "path", {
        d: `M ${end - direction * 5} 115 L ${end} 119 L ${end - direction * 5} 123`,
        fill: "none", stroke: blue, "stroke-width": 1.6
      });
      text(group, (start + end) / 2, 138, caption, {
        "text-anchor": "middle", fill: blue, "font-size": 11, "font-weight": 700
      });
      return group;
    }

    const leftArrow = adjacent ? arrow(-1, "×10") : null;
    const rightArrow = adjacent ? arrow(1, "÷10") : null;
    const readout = text(svg, 14, adjacent ? 160 : 130, "", { "font-weight": 700 });
    text(svg, 14, adjacent ? 182 : 150, "Column labels give the value of one digit.", {
      fill: muted, "font-size": 11
    });
    if (adjacent) {
      text(svg, 14, 198, "Arrows compare matching digits with the boxed digit.", {
        fill: muted, "font-size": 11
      });
    }

    const bar = adjacent ? el(svg, "rect", {x: 16, y: 215, height: 11, fill: blue}) : null;
    const barLabel = adjacent ? text(svg, 16, 246, "", {"font-size": 12}) : null;
    if (adjacent) {
      el(svg, "rect", {x: 16, y: 215, width: 300, height: 11, fill: "none", stroke: muted});
      for (let i = 1; i < run[0].digit; i++) {
        const px = 16 + 300 * i / run[0].digit;
        line(svg, px, 212, px, 229, muted);
      }
    }
    const tween = motion([0, run[0]?.place ?? 0], ([s, reference]) => {
      const highest = Math.max(0, baseHigh + s);
      const lowest = Math.min(0, baseLow + s);
      for (const { p, original, node } of tokens) {
        const at = p + s;
        const needed = at <= highest + 1e-8 && at >= lowest - 1e-8;
        set(node, { x: chart.x(at), y: 82, visibility: original || needed ? "visible" : "hidden" });
      }
      separator.setAttribute("visibility", baseLow + s < 0 ? "visible" : "hidden");
      if (adjacent) {
        bar.setAttribute("width", 300 * 10 ** (reference - run[0].place));
        moveFrame(outline, chart, reference + s);
        arrows.setAttribute("transform", `translate(${chart.x(reference + s)} 0)`);
        leftArrow.setAttribute("visibility", selection > 0 ? "visible" : "hidden");
        rightArrow.setAttribute("visibility", selection < run.length - 1 ? "visible" : "hidden");
      }
    });

    function shiftedNumeral() {
      let whole = "";
      let fraction = "";
      for (let p = Math.max(0, baseHigh + shift); p >= Math.min(0, baseLow + shift); p--) {
        const d = digits.get(p - shift) ?? 0;
        if (p >= 0) whole += d;
        else fraction += d;
      }
      whole = whole.replace(/^0+(?=\d)/, "");
      return whole + (fraction ? `.${fraction}` : "");
    }

    function chooseShift(next) {
      shift = next;
      update(false);
    }

    const prev = adjacent ? button("Previous matching digit", () => {
      selection--;
      update(false);
    }) : null;
    const next = adjacent ? button("Next matching digit", () => {
      selection++;
      update(false);
    }) : null;
    const powers = adjacent ? [] : [-2, -1, 0, 1, 2].map(i =>
      button(i === 0 ? "Original measure" : `${i < 0 ? "Divide" : "Multiply"} by ${10 ** Math.abs(i)}`, () => chooseShift(i)));

    function update(reset) {
      const reference = adjacent ? run[selection].place : 0;
      tween[reset ? "jump" : "go"]([shift, reference]);
      const result = shiftedNumeral();
      const changed = shift !== 0 || selection !== 0;
      if (adjacent) {
        prev.disabled = selection === 0;
        next.disabled = selection === run.length - 1;
        const selected = run[selection].digit;
        const p = reference + shift;
        const name = digitName(selected, p);
        const relations = [];
        if (!prev.disabled) relations.push(`The matching digit to the left is worth 10 times as much.`);
        if (!next.disabled) relations.push(`The matching digit to the right is worth one tenth as much.`);
        const equation = shift === 0 ? `${result} ${unit}`
          : `${source.numeral} ${shift > 0 ? "×" : "÷"} 10 = ${result} ${unit}`;
        readout.textContent = `${equation} · Boxed: ${name}`;
        const amount = Number((selected * 10 ** p).toFixed(5));
        const full = Number((selected * 10 ** (run[0].place + shift)).toFixed(5));
        barLabel.textContent = `Colored length: ${amount} ${unit}. Whole outline: ${full} ${unit}.`;
        announce(`The boxed digit is ${name}. ${relations.join(" ")}`,
          `${selected} × ${placeLabel(p)} ${unit} = ${amount} ${unit}`, changed);
      } else {
        powers.forEach((b, i) => mark(b, shift === i - 2));
        const equation = `${source.numeral} ${shift < 0 ? "÷" : "×"} 10${exponent[Math.abs(shift)]} = ${result} ${unit}`;
        readout.textContent = equation;
        announce(`${shift < 0 ? "Divide" : "Multiply"} by ${10 ** Math.abs(shift)}. ${shift === 0 ? "The digits stay in their columns."
          : `Every digit moves ${Math.abs(shift)} ${Math.abs(shift) === 1 ? "column" : "columns"} ${shift < 0 ? "right" : "left"}.`}`,
        equation, changed);
      }
    }

    function reset() {
      shift = 0;
      selection = 0;
      update(true);
    }
    reset();
    return reset;
  }

  function mountCompare() {
    const a = parse(config.value, samples.compare);
    const b = parse(config.other, "3.456");
    const count = Math.max(a.whole.length, b.whole.length);
    const padded = m => [
      ...m.whole.padStart(count, "0"),
      ...m.fraction.padEnd(3, "0")
    ].map(Number);
    const rows = [padded(a), padded(b)];
    const difference = rows[0].findIndex((d, i) => d !== rows[1][i]);
    const last = difference < 0 ? rows[0].length - 1 : difference;
    let index = -1;

    panel(223, `Compare measures (${unit})`);
    const chart = columns(count - 1, -3, 52, 157);
    text(svg, 14, 42, `A: ${a.numeral}     B: ${b.numeral}`, { fill: muted });
    const frames = [96, 136].map((y, r) => {
      const m = [a, b][r];
      text(svg, 14, y + 4, r === 0 ? "A" : "B", { "font-weight": 700 });
      line(svg, chart.left, y + 20, chart.right, y + 20);
      rows[r].forEach((d, i) => {
        const p = count - 1 - i;
        const added = p >= m.whole.length || p < -m.fraction.length;
        const x = chart.x(p);
        if (added) {
          el(svg, "rect", {
            x: x - 11, y: y - 14, width: 22, height: 28, rx: 4, fill: pale
          });
        }
        set(token(d, added ? blue : ink), { x, y });
      });
      dot(chart, y);
      return frameFor(chart, y);
    });
    const result = text(svg, 14, 179, "", { "font-weight": 700 });
    text(svg, 14, 198, "Shaded zeros fill empty columns without changing the measure.", {
      fill: muted, "font-size": 10.5
    });
    text(svg, 14, 214, "Start on the left. Stop at the first difference.", {
      fill: muted, "font-size": 11
    });

    const parked = count - 1 + 0.48;
    const tween = motion([parked], ([p]) => {
      for (const f of frames) {
        moveFrame(f, chart, p);
        f.setAttribute("visibility", p === parked ? "hidden" : "visible");
      }
    });

    const back = button("Previous column", () => { index--; update(false); });
    const forward = button("Compare next column", () => { index++; update(false); });

    function update(reset) {
      back.disabled = index < 0;
      forward.disabled = index === last;
      tween[reset ? "jump" : "go"]([index < 0 ? parked : count - 1 - index]);

      let description = "Terminal zeros are filled in through thousandths. Start with the leftmost column.";
      let equation = `A: ${a.numeral} ${unit}; B: ${b.numeral} ${unit}`;
      if (index < 0) {
        result.textContent = "Ready to compare from the left";
      } else {
        const p = count - 1 - index;
        const top = rows[0][index];
        const bottom = rows[1][index];
        if (index === difference) {
          const sign = top > bottom ? ">" : "<";
          description = `First difference: ${digitName(top, p)} versus ${digitName(bottom, p)}.`;
          equation = `${a.numeral} ${unit} ${sign} ${b.numeral} ${unit}`;
          result.textContent = `${placeNames[p]} differ: ${equation}`;
        } else if (index === last) {
          description = "Every place matches, so the measures are equal.";
          equation = `${a.numeral} ${unit} = ${b.numeral} ${unit}`;
          result.textContent = equation;
        } else {
          description = `Both measures have ${digitName(top, p)}. Compare the next column.`;
          result.textContent = `${placeNames[p]} match: ${part(top, p)} = ${part(bottom, p)}`;
        }
      }
      announce(description, equation, index >= 0);
    }

    function reset() {
      index = -1;
      update(true);
    }
    reset();
    return reset;
  }

  function mountName() {
    const source = parse(config.value, samples.name);
    const digits = source.digits;
    let index = 0;
    const expanded = digits.filter(({ digit }) => digit !== 0)
      .map(({ digit, place }) => part(digit, place)).join(" + ") || "0";
    const rowY = i => 157 + 38 * i;
    const gridInk = "#476579";
    const maxWideGroups = Math.max(1, ...source.fraction.slice(0, 2).split("").map(Number));
    const cellSize = Math.min(3, (137 / maxWideGroups - 4) / 10);

    panel(rowY(digits.length) + 46, "Name the digits");
    const chart = columns(digits[0].place, Math.min(0, digits.at(-1).place), 36, 105);
    digits.forEach(({ digit, place }) => set(token(digit), { x: chart.x(place), y: 81 }));
    if (source.fraction) dot(chart, 81);
    const outline = frameFor(chart, 81);
    text(svg, 14, 124, "Fractional parts are enlarged: each small cell = 0.001 " + unit, {
      "font-size": 11, fill: muted
    });
    const rowFrame = el(svg, "rect", {
      x: 12, width: 336, height: 36, rx: 4, fill: pale, stroke: blue
    });
    const contributions = [];
    digits.forEach(({ digit, place }, i) => {
      text(svg, 21, rowY(i), digitName(digit, place), { "font-weight": 600 });
      text(svg, 332, rowY(i), part(digit, place), { "text-anchor": "end", fill: muted });
      const shapes = el(svg, "g", { "data-place": place });
      contributions.push(shapes);
      const mid = rowY(i) - 4;
      if (place >= 0) {
        for (let j = 0; j < digit; j++) {
          el(shapes, "rect", {x: 149 + 18*j, y: mid-6, width: 18, height: 12, fill: pale, stroke: gridInk});
        }
        return;
      }
      const perGroup = 10 ** (place + 3);
      const columns = Math.min(perGroup, 10);
      const height = perGroup / columns * cellSize;
      const groupWidth = columns * cellSize;
      const gap = place === -3 ? 0 : 4;
      for (let group = 0; group < digit; group++) {
        const left = 149 + group * (groupWidth + gap);
        const top = mid - height / 2;
        for (let n = 0; n < perGroup; n++) {
          el(shapes, "rect", {
            x: left + n % columns * cellSize, y: top + Math.floor(n / columns) * cellSize,
            width: cellSize, height: cellSize, fill: "#afd4e8", stroke: gridInk, "stroke-width": 0.35
          });
        }
      }
      if (!digit) {
        el(shapes, "rect", {
          x: 149, y: mid-height/2, width: groupWidth, height,
          fill: "none", stroke: gridInk, "stroke-dasharray": "2 2"
        });
      }
    });
    const collected = text(svg, 14, rowY(digits.length) + 4, "", {"font-weight": 700});
    text(svg, 14, rowY(digits.length) + 24, `Expanded: ${expanded}`, {
      "font-size": 12.5
    });

    const tween = motion([0], ([i]) => {
      moveFrame(outline, chart, digits[0].place - i);
      rowFrame.setAttribute("y", rowY(i) - 22);
      contributions.forEach((shapes, j) => {
        const visible = Math.min(1, Math.max(0, i - j + 1));
        shapes.setAttribute("opacity", visible);
        shapes.setAttribute("visibility", visible ? "visible" : "hidden");
      });
    });
    const back = button("Previous digit", () => { index--; update(false); });
    const next = button("Next digit", () => { index++; update(false); });

    function update(reset) {
      back.disabled = index === 0;
      next.disabled = index === digits.length - 1;
      tween[reset ? "jump" : "go"]([index]);
      const { digit, place } = digits[index];
      const thousandths = digits.slice(0, index + 1).reduce((sum, d) =>
        sum + (d.place < 0 ? d.digit * 10 ** (3 + d.place) : 0), 0);
      collected.textContent = `Fractional part so far: ${thousandths} × 0.001 ${unit}`;
      announce(`The boxed digit names ${digitName(digit, place)}. ${collected.textContent}.`,
        `${source.numeral} = ${expanded} (${unit})`, index !== 0);
    }

    function reset() {
      index = 0;
      update(true);
    }
    reset();
    return reset;
  }

  function mountRound() {
    const source = parse(config.value, samples.round);
    const places = ["ones", "tenths", "hundredths"];
    const startingPlace = places.includes(config.place) ? places.indexOf(config.place) : 1;
    let place = startingPlace;
    let value = source.ticks;
    // Keep the interval fixed while moving, including at its upper endpoint.
    // When changing precision, fit the scale to the learner's current measure.
    const top = (Math.floor(source.ticks / 1000) + 1) * 1000;
    let anchor = value;

    function interval() {
      const span = 10 ** (3 - place);
      const lower = Math.floor(anchor / span) * span;
      return [lower, span, value];
    }

    let target = interval();
    let previous = target;
    const left = 36;
    const right = 324;
    const axis = 110;
    panel(219, `Round a measure (${unit})`);
    const input = text(svg, 14, 47, "", { "font-weight": 700 });
    line(svg, left, axis, right, axis, ink, { "stroke-width": 2 });
    for (let i = 0; i <= 10; i++) {
      const x = left + i * (right - left) / 10;
      line(svg, x, axis - 4, x, axis + 4, muted);
    }
    const oldMarks = Array.from({ length: 3 }, () =>
      line(svg, 0, axis - 5, 0, axis + 5, grid, { "stroke-width": 2 }));
    const marks = ["Lower", "Midpoint", "Upper"].map((label, i) => ({
      tick: line(svg, 0, axis - 8, 0, axis + 8, i === 1 ? muted : ink, { "stroke-width": 2 }),
      label: text(svg, 0, 136, "", { "text-anchor": "middle", "font-weight": 650, "font-size": 12 }),
      legend: text(svg, 0, 153, label, { "text-anchor": "middle", fill: muted, "font-size": 10.5 })
    }));
    const answer = el(svg, "circle", {
      cy: axis, r: 11, fill: "none", stroke: green, "stroke-width": 2.5
    });
    const pointer = el(svg, "g");
    line(pointer, 0, axis - 20, 0, axis, blue, { "stroke-width": 2 });
    el(pointer, "path", { d: `M -6 ${axis - 20} H 6 L 0 ${axis - 11} Z`, fill: blue });
    el(pointer, "circle", { cy: axis, r: 5, fill: blue, stroke: "#fff", "stroke-width": 1 });
    const result = text(svg, 14, 178, "", { fill: green, "font-weight": 700 });
    text(svg, 14, 198, "Triangle: measure. Ring: rounded value.", { fill: muted, "font-size": 11 });
    text(svg, 14, 213, "At the midpoint, round to the upper neighbor.", { fill: muted, "font-size": 11 });

    const tween = motion(target, ([lower, span, n], settled) => {
      const x = ticks => left + (right - left) * (ticks - lower) / span;
      const inRange = pos => pos >= left - 0.01 && pos <= right + 0.01;
      oldMarks.forEach((tick, i) => {
        const pos = x(previous[0] + i * previous[1] / 2);
        set(tick, { x1: pos, x2: pos, visibility: !settled && inRange(pos) ? "visible" : "hidden" });
      });
      marks.forEach(({ tick, label, legend }, i) => {
        const ticks = target[0] + i * target[1] / 2;
        const pos = x(ticks);
        set(tick, { x1: pos, x2: pos, visibility: inRange(pos) ? "visible" : "hidden" });
        label.textContent = format(ticks, place + (i === 1 ? 1 : 0));
        set(label, { x: pos, visibility: settled ? "visible" : "hidden" });
        set(legend, { x: pos, visibility: settled ? "visible" : "hidden" });
      });
      pointer.setAttribute("transform", `translate(${x(n)} 0)`);
      const finish = target[2] - target[0] >= target[1] / 2 ? right : left;
      set(answer, { cx: finish, visibility: settled ? "visible" : "hidden" });
    });

    // Move the measure on its own scale, retaining that scale during the gesture.
    const hit = el(pointer, "circle", {cy: axis, r: 14, fill: "transparent", stroke: "transparent", "stroke-width": 44, "vector-effect": "non-scaling-stroke"});
    hit.style.touchAction = "none";
    hit.style.cursor = "ew-resize";
    let drag = null;
    hit.addEventListener("touchmove", event => {
      if (drag && event.touches.length === 1 && event.cancelable) event.preventDefault();
    }, {passive: false});
    hit.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {id: event.pointerId, scale: interval(), initial: value};
      hit.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    hit.addEventListener("pointermove", event => {
      if (!drag || drag.id !== event.pointerId) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const [lo, span] = drag.scale;
      value = lo + Math.round(Math.max(0, Math.min(1, (point.x - left) / (right - left))) * span);
      update(true);
    });
    hit.addEventListener("pointercancel", () => {
      if (drag) { value = drag.initial; drag = null; update(true); }
    });
    hit.addEventListener("lostpointercapture", () => { drag = null; });
    const nudge = [-1, 1].map(direction => button(direction < 0 ? "Move one thousandth left" : "Move one thousandth right", () => {
      value = Math.max(0, value + direction);
      update(true);
    }));
    const placeButtons = places.map((label, i) => button(`Round to ${label}`, () => {
      if (place === i) return;
      drag = null;
      place = i;
      anchor = Math.min(value, top - 1);
      update(false);
    }));
    const offsets = [-1, 0, 1];
    const nearButtons = ["Just below midpoint", "At midpoint", "Just above midpoint"]
      .map((label, i) => button(label, () => {
        value = nearby(offsets[i]);
        update(false);
      }));

    function nearby(offset) {
      const [lower, span] = interval();
      return lower + span / 2 + offset * (span / 10);
    }

    function update(reset) {
      const [lo, width] = interval();
      nudge[0].disabled = value <= lo;
      nudge[1].disabled = value >= lo + width;
      previous = target;
      target = interval();
      const [lower, span] = target;
      const midpoint = lower + span / 2;
      const rounded = value < midpoint ? lower : lower + span;
      const measure = `${format(value, 3)} ${unit}`;
      const roundedMeasure = `${format(rounded, place)} ${unit}`;
      const reason = value === midpoint ? "At the midpoint: choose the upper neighbor."
        : value < midpoint ? "Below the midpoint: choose the lower neighbor."
          : "Above the midpoint: choose the upper neighbor.";
      input.textContent = `${measure} · Round to ${places[place]}`;
      result.textContent = `Rounded value: ${roundedMeasure}`;
      placeButtons.forEach((b, i) => mark(b, place === i));
      nearButtons.forEach((b, i) => mark(b, value === nearby(offsets[i])));
      tween[reset ? "jump" : "go"](target);
      announce(`The neighbors are ${format(lower, place)} and ${format(lower + span, place)}. ` +
        `The reading is ${value-lower} thousandths above the lower mark and ${lower+span-value} below the upper mark. The midpoint is ${format(midpoint, place + 1)}. ${reason}`,
      `${measure} rounds to ${roundedMeasure}`, place !== startingPlace || value !== source.ticks);
    }

    function reset() {
      drag = null;
      place = startingPlace;
      anchor = value = source.ticks;
      update(true);
    }
    reset();
    return reset;
  }

  if (mode === "compare") return mountCompare();
  if (mode === "name") return mountName();
  if (mode === "round") return mountRound();
  return mountShift();
}

export function specifications(ui) {
  function panel(title, instruction, mount, options, variant, originalLabel) {
    return {title, instruction, setup(ctx) {
      const frame = ui.element(ctx.scene, "div");
      frame.style.maxWidth = "36rem";
      const art = ui.svg(frame, "svg", {});
      art.style.width = "100%";
      art.style.height = "auto";
      const controls = ui.element(ctx.actions, "div", "representation-actions");
      let changedCase = 0;
      const choices = variant ? (Array.isArray(variant[0]) ? variant : [variant]) : [];
      let initialized = false;
      function report(description, equation, changed) {
        ctx.current.textContent = description;
        ctx.equation.textContent = equation;
        if (initialized) ctx.status.textContent = description + " " + equation;
        ctx.setResetAvailable(changed || changedCase);
      }
      function start() {
        controls.replaceChildren();
        art.replaceChildren();
        return mount({svg: art, actions: controls, report},
          changedCase ? {...options, ...choices[changedCase - 1][1]} : options);
      }
      let reset = start();
      initialized = true;
      const caseButtons = choices.map(([label], index) => {
        const change = ui.button(ctx.actions, "step", label);
        change.addEventListener("click", () => {
          reset();
          changedCase = changedCase === index + 1 ? 0 : index + 1;
          reset = start();
          updateLabels();
        });
        return change;
      });
      function updateLabels() {
        caseButtons.forEach((button, i) => {
          button.textContent = changedCase === i + 1 ? originalLabel : choices[i][0];
        });
      }
      updateLabels();
      return () => {
        reset();
        if (changedCase) {
          changedCase = 0;
          reset = start();
          updateLabels();
        }
      };
    }};
  }
  return {
    "compare-places": panel("Read the unit under each four", "What is a four worth in each place?", mountPlace, {"mode": "adjacent", "value": "4.44", "unit": "m"}),
    "powers": panel("Keep the ones column fixed", "Why does multiplying by 100 change the places? Compare with dividing by 100.", mountPlace, {"mode": "powers", "value": "2.4", "unit": "m"}),
    "name": panel("Collect the thousandths", "How do you say the number shown? Compare the zero in 4.208 with the zero in 4.038.", mountPlace, {"mode": "name", "value": "4.208", "unit": "m"}, ["Name 4.038 instead", {"value": "4.038"}], "Name 4.208 instead"),
    "compare": panel("Find the first unequal place", "Which distance is greater, A or B? Compare 4.208 m with each choice for B.", mountPlace, {"mode": "compare", "value": "4.208", "other": "4.28", "unit": "m"}, [["Compare with 4.209 instead", {"other": "4.209"}], ["Rename 4.28 m as 4.280 m", {"other": "4.280"}]], "Compare with 4.28 instead"),
    "round": panel("Measure from both neighbors", "Choose a place. Which neighbor is closer? What if the measure is halfway between them?", mountPlace, {"mode": "round", "value": "6.285", "place": "hundredths", "unit": "m"})
  };
}
