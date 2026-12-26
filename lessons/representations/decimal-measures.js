const SVG_NS = "http://www.w3.org/2000/svg";

function integer(name, value, min, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer from ${min} to ${max}.`);
  }
  return value;
}

function decimal(value, places) {
  const digits = String(value).padStart(places + 1, "0");
  const fraction = digits.slice(-places).replace(/0+$/, "");
  return digits.slice(0, -places) + (fraction ? `.${fraction}` : "");
}

function fraction(numerator, denominator) {
  let a = numerator;
  let b = denominator;
  while (b !== 0n) [a, b] = [b, a % b];
  return `${numerator / a}/${denominator / a}`;
}

function drawing(svg) {
  const doc = svg.ownerDocument;

  function node(tag, attrs = {}, parent = svg) {
    const element = doc.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      element.setAttribute(key, String(value));
    }
    parent.appendChild(element);
    return element;
  }

  return {
    rect(x, y, width, height, attrs, parent) {
      return node("rect", { x, y, width, height, ...attrs }, parent);
    },
    line(x1, y1, x2, y2, attrs, parent) {
      return node("line", { x1, y1, x2, y2, ...attrs }, parent);
    },
    path(d, attrs, parent) {
      return node("path", { d, ...attrs }, parent);
    },
    group(attrs) {
      return node("g", attrs);
    },
    text(x, y, text, attrs) {
      const element = node("text", { x, y, ...attrs });
      element.textContent = text;
      return element;
    }
  };
}

function controls(env, { viewBox, fontSize = 15, labels, messages, draw }) {
  const { svg, actions, report } = env;
  const doc = svg.ownerDocument;
  const win = doc.defaultView;
  const motion = win?.matchMedia?.("(prefers-reduced-motion: reduce)");
  const art = drawing(svg);
  let step = 0;
  let frame = null;
  let revision = 0;

  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("role", "img");
  svg.setAttribute("font-family", "system-ui, sans-serif");
  svg.setAttribute("font-size", String(fontSize));
  svg.setAttribute("fill", "#172c40");

  function button(label, activate) {
    const element = doc.createElement("button");
    element.type = "button";
    element.textContent = label;
    element.addEventListener("click", activate);
    return element;
  }

  function move(to, event, animate) {
    show(to, animate);
    // Native buttons handle touch and keys. Keep keyboard focus on an
    // available control when the just-activated button becomes disabled.
    if (event.detail === 0) (forward[step] || undo).focus();
  }

  const forward = labels.map((label, i) => button(label, event => {
    if (step === i) move(i + 1, event, true);
  }));
  const undo = button("Undo last step", event => {
    if (step > 0) move(step - 1, event, false);
  });
  actions.replaceChildren(...forward, undo);

  function show(to, animate) {
    const ticket = ++revision;
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
    step = to;

    forward.forEach((element, i) => { element.disabled = i !== step; });
    undo.disabled = step === 0;

    svg.replaceChildren();
    const [description, equation] = messages[step];
    svg.setAttribute("aria-label", description);
    const paint = draw(art, step);

    if (paint && animate && win?.requestAnimationFrame && !motion?.matches) {
      let start;
      paint(0);
      function tick(now) {
        if (ticket !== revision) return;
        frame = null;
        start ??= now;
        const p = motion?.matches ? 1 : Math.min(1, (now - start) / 560);
        paint(p);
        if (p < 1) frame = win.requestAnimationFrame(tick);
      }
      frame = win.requestAnimationFrame(tick);
    } else {
      paint?.(1);
    }
    report(description, equation, step !== 0);
  }

  show(env.initialStep, false);
  // A different measure can be compared at the same point in the explanation.
  // Stop the old drawing without publishing an intermediate reset.
  return function stop() {
    ++revision;
    if (frame !== null) win.cancelAnimationFrame(frame);
    return step;
  };
}

function mountDecimalArea(env, { widthHundredths, heightTenths, unit }) {
  const w = integer("widthHundredths", widthHundredths, 0, 100);
  const h = integer("heightTenths", heightTenths, 0, 10);
  const u = String(unit ?? "unit");
  const width = decimal(w, 2);
  const height = decimal(h, 1);
  const cells = w * h;
  const tens = Math.floor(cells / 10);
  const ones = cells % 10;
  const area = decimal(cells, 3);
  const x = 64;
  const y = 396;
  const side = 500;
  const cw = side / 100;
  const ch = side / 10;

  // Walk back and forth through the overlap, so a group can turn a
  // corner into the next row without skipping or counting a cell twice.
  const groups = [];
  const membership = Array.from({ length: h }, () => Array(w));
  for (let row = 0; row < h; row++) {
    for (let i = 0; i < w; i++) {
      const col = row % 2 === 0 ? i : w - 1 - i;
      const index = Math.floor((row * w + i) / 10);
      membership[row][col] = index;
      (groups[index] ??= []).push([row, col]);
    }
  }

  const messages = [
    [
      `The rectangle will be ${width} ${u} wide and ${height} ${u} high. The square has 100 columns and 10 rows. Each enlarged cell represents 0.01 ${u} by 0.1 ${u}.`,
      `0.01 ${u} × 0.1 ${u} = 0.001 ${u}²`
    ],
    [
      `The first ${w} of 100 columns give a width of ${width} ${u}. The vertical cut marks its right edge. Now measure ${height} ${u} down from the top.`,
      `${w}/100 = ${width}`
    ],
    [
      `The first ${h} of 10 rows give a height of ${height} ${u}. The horizontal cut marks its bottom edge. Find the part in both selections.`,
      `${h}/10 = ${height}`
    ],
    [
      `The overlap has ${w} columns and ${h} rows. Each of the ${cells} cells covers one thousandth of the square.`,
      `${width} ${u} × ${height} ${u} = ${cells}/1000 ${u}²`
    ],
    [
      `With a height of ${height} ${u}, the overlap has ${h} rows. Ten cells cover one hundredth of the square. ${w % 10 === 5 && h >= 2 ? "At the right edge, five cells in one row join five in the next. " : ""}There are ${tens} groups of ten${ones ? " and " + ones + " cells left over" : ""}.`,
      `${cells}/1000 ${u}² = ${tens}/100 ${u}²${ones ? " + " + ones + "/1000 " + u + "²" : ""} = ${area} ${u}²`
    ]
  ];

  function draw(a, step) {
    const widthPx = w * cw;
    const heightPx = h * ch;
    const updates = [];

    const label = { "font-size": 31, "font-weight": 600 };
    const center = { ...label, "text-anchor": "middle" };
    a.text(314, 38, "First two rows enlarged", center);
    a.text(314, 944, `Whole square · 1 ${u} × 1 ${u}`, center);
    a.rect(x, y, side, side, { fill: "#fff" });

    if (step >= 1) {
      a.rect(x, y, widthPx, side, { fill: "#cce6fa" });
    }
    if (step < 2) {
      // Show the chosen span outside the square before shading any rows.
      const edge = x + side + 16;
      a.path(`M${edge - 9},${y}h9v${heightPx}h-9`, {
        fill: "none", stroke: "#904500", "stroke-width": 4
      });
    } else {
      a.rect(x, y, side, heightPx, { fill: "#f6cf82", opacity: 0.55 });
    }
    if (step >= 3) {
      const overlap = a.rect(x, y, widthPx, heightPx, { fill: "#76b8ad" });
      if (step === 3) updates.push(p => overlap.setAttribute("width", p * widthPx));
    }

    let columns = "";
    let rows = "";
    for (let i = 1; i < 100; i++) columns += `M${x + i * cw},${y}v${side}`;
    for (let i = 1; i < 10; i++) rows += `M${x},${y + i * ch}h${side}`;
    a.path(columns, { fill: "none", stroke: "#526979", "stroke-opacity": 0.34, "stroke-width": 0.65 });
    a.path(rows, { fill: "none", stroke: "#526979", "stroke-opacity": 0.66, "stroke-width": 0.9 });

    if (step === 4) {
      const outlines = groups.map((group, index) => {
        const layer = a.group({});
        let fillPath = "";
        let borderPath = "";
        for (const [row, col] of group) {
          const left = x + col * cw;
          const top = y + row * ch;
          fillPath += `M${left},${top}h${cw}v${ch}h${-cw}Z`;
          if (membership[row - 1]?.[col] !== index) borderPath += `M${left},${top}h${cw}`;
          if (membership[row + 1]?.[col] !== index) borderPath += `M${left},${top + ch}h${cw}`;
          if (membership[row]?.[col - 1] !== index) borderPath += `M${left},${top}v${ch}`;
          if (membership[row]?.[col + 1] !== index) borderPath += `M${left + cw},${top}v${ch}`;
        }
        const fill = group.length < 10 ? "#f6bd63" : index % 2 ? "#b5e0d1" : "#7fc7b4";
        a.path(fillPath, { fill, "fill-opacity": 0.72 }, layer);
        a.path(borderPath, { fill: "none", stroke: "#254c49", "stroke-width": 1.2 }, layer);
        return layer;
      });
      let visible = outlines.length;
      updates.push(p => {
        const next = Math.floor(p * outlines.length);
        for (let i = Math.min(visible, next); i < Math.max(visible, next); i++) {
          outlines[i].setAttribute("visibility", i < next ? "visible" : "hidden");
        }
        visible = next;
      });
    }

    a.rect(x, y, side, side, { fill: "none", stroke: "#172c40", "stroke-width": 1.5 });
    if (step >= 1) {
      const cut = a.line(x + widthPx, y, x + widthPx, y + side, {
        stroke: "#12588b", "stroke-width": 2.4
      });
      if (step === 1) updates.push(p => cut.setAttribute("y2", y + p * side));
    }
    if (step >= 2) {
      const cut = a.line(x, y + heightPx, x + side, y + heightPx, {
        stroke: "#904500", "stroke-width": 2.4, "stroke-dasharray": "7 4"
      });
      if (step === 2) updates.push(p => cut.setAttribute("x2", x + p * side));
    }

    // Magnify the same ten columns in both directions, preserving the 1:10 cell ratio.
    const first = Math.min(90, Math.floor(w / 10) * 10);
    const left = x + first * cw;
    const ink = "#172c40";
    const edge = "#12588b";
    const detailX = 64, detailY = 62, scale = 2.8;
    const dx = cw * scale, dy = ch * scale;
    const boundary = detailX + (w - first) * dx;
    a.rect(left, y, cw * 10, ch * 2, { fill: "none", stroke: ink, "stroke-width": 3 });
    for (const i of [0, 10]) {
      a.line(detailX + i * dx, detailY + 2 * dy, left + i * cw, y,
        { stroke: ink, "stroke-width": 2, "stroke-dasharray": "7 5" });
    }
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 10; i++) {
        const col = first + i;
        const selected = col < w && step >= 1;
        const inRow = row < h && step >= 2;
        const fill = selected ? "#cce6fa" : "white";
        const xx = detailX + i * dx, yy = detailY + row * dy;
        a.rect(xx, yy, dx, dy, { fill });
        if (inRow) a.rect(xx, yy, dx, dy, { fill: "#f6cf82", opacity: 0.55 });
        if (selected && inRow && step >= 3) {
          const cell = a.rect(xx, yy, dx, dy, { fill: "#76b8ad" });
          if (step === 3) updates.push(p => cell.setAttribute("width",
            dx * Math.min(1, Math.max(0, w * p - col))));
        }
        a.rect(xx, yy, dx, dy, { fill: "none", stroke: ink, "stroke-width": 1.6 });
      }
    }
    a.text(245, 104, `Columns ${first + 1}–${first + 10}`, label);
    a.text(245, 163, `1 cell = 0.001 ${u}²`, label);
    a.text(245, 206, `10 cells = 0.01 ${u}²`, label);
    if (step >= 1) {
      if (step === 4 && w % 10 === 5 && h >= 2) {
        const group = a.rect(detailX, detailY, 5 * dx, 2 * dy,
          { fill: "none", stroke: "#944714", "stroke-width": 6 });
        updates.push(p => group.setAttribute("visibility",
          p * groups.length >= membership[0][first] + 1 ? "visible" : "hidden"));
        a.text(245, 306, "5 + 5 = 10 cells", label);
      }
      const cut = a.line(boundary, detailY - 6, boundary, detailY + 2 * dy + 6,
        { stroke: edge, "stroke-width": 5 });
      if (step === 1) updates.push(p => cut.setAttribute("y2", detailY + Math.min(1, 5 * p) * 2 * dy + 6));
      a.text(245, 263, `Edge after ${w}`, { ...label, fill: edge });
    }
    const caption = [
      "100 columns × 10 rows", `${w} columns · ${width} ${u} wide`, `${h} rows · ${height} ${u} high`,
      `${w} × ${h} = ${cells} cells`, `${tens} groups of 10${ones ? " + " + ones : ""}`
    ];
    a.text(314, 988, caption[step], center);

    return updates.length ? p => updates.forEach(update => update(p)) : null;
  }

  return controls(env, {
    viewBox: "0 0 628 1010",
    labels: [`Select ${w} hundredths in width`, `Select ${h} tenths in height`,
      "Show the overlap", "Group the cells in tens"],
    messages,
    draw
  });
}

function mountDecimalServing(env, { totalHundredths, servingHundredths, unit }) {
  const total = BigInt(integer("totalHundredths", totalHundredths, 0));
  const serving = BigInt(integer("servingHundredths", servingHundredths, 1));
  const u = String(unit ?? "unit");
  const full = total / serving;
  const rest = total % serving;
  const packed = total - rest;
  // Keep a whole liter in view in both worked cases, including the
  // unfilled half of the last 0.30 L serving.
  const lastBoundary = rest > 0n ? packed + serving : total;
  const limit = ((lastBoundary > serving ? lastBoundary : serving) + 99n) / 100n * 100n;
  const totalText = decimal(total, 2);
  const servingText = decimal(serving, 2);
  const restText = decimal(rest, 2);
  const portion = rest ? fraction(rest, serving) : "0";
  const quotient = rest ? (full ? `${full} + ${portion}` : portion) : `${full}`;
  const division = `${totalText} ÷ ${servingText}`;
  const check = rest
    ? `(${full} + ${portion}) × ${servingText} = ${decimal(packed, 2)} + ${restText} = ${totalText}`
    : `${full} × ${servingText} = ${totalText}`;

  const messages = [
    [
      `The amount is ${totalText} ${u}. The ruler measures ${u} in hundredths, and one serving is ${servingText} ${u}. Start with the full servings.`,
      `${division} = ?`
    ],
    [
      `${full} full ${full === 1n ? "serving fits" : "servings fit"}. They use ${decimal(packed, 2)} ${u}, leaving ${restText} ${u}.`,
      `${totalText} = ${full} × ${servingText} + ${restText}`
    ],
    [
      rest
        ? `The leftover ${restText} ${u} fills ${portion} of one serving. Compare ${rest} hundredths with the ${serving} hundredths in one serving, not with the total. The answer is ${quotient} servings; ${full} is only the count of full servings.`
        : `There is no leftover. The quotient and the count of full servings are both ${full}.`,
      `${division} = ${quotient}`
    ],
    [
      `Multiply the number of servings by ${servingText} ${u} per serving to recover the original ${totalText} ${u}.`,
      check
    ]
  ];

  function draw(a, step) {
    const x = 48;
    const span = 544;
    const px = n => span * (Number(n) / Number(limit));
    const totalPx = px(total);
    const onePx = px(serving);
    const packedPx = px(packed);
    const restPx = px(rest);
    const updates = [];

    a.text(x, 29, `Total: ${totalText} ${u}   ·   One serving: ${servingText} ${u}`);
    a.rect(x, 48, totalPx, 17, { fill: "#aacde9" });
    a.line(x + totalPx, 45, x + totalPx, 69, { stroke: "#245a86", "stroke-width": 2 });
    a.line(x, 80, x + span, 80, { stroke: "#172c40" });

    // At wide ranges, omit only ticks too close to resolve. All shown
    // ticks and labels still sit on exact hundredth positions.
    let minor = 1n;
    while (px(minor) < 2.5) minor *= 10n;
    let ticks = "";
    for (let n = minor; n < limit; n += minor) {
      ticks += `M${x + px(n)},80v${n % (minor * 10n) === 0n ? 9 : 5}`;
    }
    a.path(ticks, { fill: "none", stroke: "#617585" });

    let labelStep = 1n;
    while (limit > labelStep * 10n) labelStep *= 10n;
    if (labelStep >= 10n && limit <= labelStep * 3n) labelStep /= 2n;
    for (let n = labelStep; n < limit; n += labelStep) {
      if (span - px(n) < 48) continue;
      const tx = x + px(n);
      a.line(tx, 80, tx, 91, { stroke: "#172c40" });
      a.text(tx, 113, decimal(n, 2), { "text-anchor": "middle", "font-size": 21 });
    }
    a.line(x, 80, x, 91, { stroke: "#172c40" });
    a.line(x + span, 80, x + span, 91, { stroke: "#172c40" });
    a.text(x, 113, "0", { "font-size": 21 });
    a.text(x + span, 113, decimal(limit, 2), { "text-anchor": "end", "font-size": 21 });

    const barY = 154;
    const barH = 30;
    a.text(x, 139, step === 0 ? "Compare one serving with the total" : `Full servings: ${full}`);
    a.rect(x, barY, totalPx, barH, { fill: "#edf2f6", stroke: "#617585" });

    if (step === 0) {
      a.rect(x, barY, onePx, barH, {
        fill: "none", stroke: "#245a86", "stroke-width": 3, "stroke-dasharray": "6 3"
      });
      a.text(x, 207, `One serving: ${servingText} ${u}`);
    }
    if (step >= 1 && full > 0n) {
      if (onePx < 3) {
        // Individual serving boundaries are subpixel at this scale.
        const block = a.rect(x, barY, packedPx, barH, { fill: "#26749e" });
        if (step === 1) updates.push(p => block.setAttribute("width", p * packedPx));
        a.text(x, 204, "Individual full servings are too narrow to separate at this scale.", {
          "font-size": 13
        });
      } else {
        const blocks = [];
        const count = Number(full);
        for (let i = 0; i < count; i++) {
          const left = x + px(BigInt(i) * serving);
          const right = x + px(BigInt(i + 1) * serving);
          const block = a.rect(left, barY, right - left, barH, {
            fill: i % 2 ? "#408bb1" : "#26749e"
          });
          const edge = a.line(right, barY, right, barY + barH, { stroke: "#f8fbfd" });
          blocks.push({ block, edge, left, width: right - left });
        }
        if (step === 1) updates.push(p => {
          const progress = p * count;
          blocks.forEach(({ block, edge, left, width }, i) => {
            const filled = Math.max(0, Math.min(1, progress - i));
            const front = left + width * filled;
            block.setAttribute("width", width * filled);
            edge.setAttribute("x1", front);
            edge.setAttribute("x2", front);
            edge.setAttribute("visibility", filled > 0 ? "visible" : "hidden");
          });
        });
      }
    }

    if (step >= 2 && rest > 0n) {
      const partial = a.rect(x + packedPx, barY, restPx, barH, { fill: "#e7a13c" });
      // Align the full serving outline with the last serving. Its
      // unfilled part lies beyond the stock endpoint on this same scale.
      a.rect(x + packedPx, barY, onePx, barH, {
        fill: "none", stroke: "#724515", "stroke-width": 2, "stroke-dasharray": "6 3"
      });
      a.text(x, 221, `Last ${restText} ${u}: ${portion} of one ${servingText} ${u} serving`);
      if (step === 2) updates.push(p => partial.setAttribute("width", p * restPx));
    } else if (step === 2) {
      const end = x + totalPx;
      a.line(end, 45, end, barY + barH + 12, {
        stroke: "#12614e", "stroke-width": 2, "stroke-dasharray": "5 3"
      });
      a.text(x, 221, "The last serving ends at the total.");
    }

    if (step === 3) {
      // Lift copies of the measured parts to reconstruct the stock bar.
      const parts = [];
      const count = onePx < 3 ? 0 : Number(full);
      for (let i = 0; i < count; i++) {
        parts.push(a.rect(x + i * onePx, barY, onePx, 17, {
          fill: i % 2 ? "#408bb1" : "#26749e", stroke: "#fff", "stroke-width": 1
        }));
      }
      if (onePx < 3) parts.push(a.rect(x, barY, packedPx, 17, {fill: "#26749e"}));
      if (rest > 0n) parts.push(a.rect(x + packedPx, barY, restPx, 17, {fill: "#e7a13c"}));
      updates.push(p => parts.forEach(part => part.setAttribute("y", barY + (48 - barY) * p)));
      a.text(x, 251, check);
    }
    return updates.length ? p => updates.forEach(update => update(p)) : null;
  }

  return controls(env, {
    viewBox: "0 0 640 270",
    fontSize: 23,
    labels: ["Pack the full servings", rest ? "Measure the partial serving" : "Compare the endpoints",
      "Check by multiplication"],
    messages,
    draw
  });
}

export function specifications(ui) {
  function panel(title, instruction, mount, options, variant, originalLabel) {
    return {title, instruction, setup(ctx) {
      const frame = ui.element(ctx.scene, "div");
      frame.style.maxWidth = mount === mountDecimalArea ? "26rem" : "36rem";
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
      function start(initialStep = 0) {
        return mount({svg: art, actions: controls, report, initialStep},
          changedCase ? {...options, ...choices[changedCase - 1][1]} : options);
      }
      let stop = start();
      initialized = true;
      const caseButtons = choices.map(([label], index) => {
        const change = ui.button(ctx.actions, "step", label);
        change.addEventListener("click", () => {
          const step = stop();
          changedCase = changedCase === index + 1 ? 0 : index + 1;
          stop = start(step);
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
        const restoreFocus = ctx.actions.ownerDocument.activeElement?.classList.contains("representation-reset");
        stop();
        changedCase = 0;
        stop = start();
        updateLabels();
        if (restoreFocus) controls.querySelector("button:enabled")?.focus();
      };
    }};
  }
  return {
    "area": panel("Count the rectangle where the strips cross", "How many thousandths of a square meter lie in both strips? The bracket shows the height before you shade the rows. Change the height to compare at the same step.", mountDecimalArea, {"widthHundredths": 35, "heightTenths": 6, "unit": "m"}, [["Use height 0.2 m", {"heightTenths": 2}], ["Use height 0.8 m", {"heightTenths": 8}]], "Use height 0.6 m"),
    "servings": panel("Measure a serving against the amount in the jug", "How many servings fit in 0.75 L? Switch between 0.30 L and 0.25 L servings to compare at the same step.", mountDecimalServing, {"totalHundredths": 75, "servingHundredths": 30, "unit": "L"}, ["Use 0.25 L servings", {"servingHundredths": 25}], "Use 0.30 L servings")
  };
}
