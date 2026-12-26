// Each mount takes { svg, actions, report } and returns a synchronous reset.
// Inputs are integers. Defaults: 268 × 47 and 4,867 objects in boxes of 24.
// Multiplication: 1 <= a <= 999, 10 <= b <= 99.
// Division: 0 <= total <= 9999, 10 <= divisor <= 99.

const NS = "http://www.w3.org/2000/svg";
const WIDTH = 360;
const STEP_MS = 440;
const ink = "#172c40";
const muted = "#465c70";
const blue = "#145a8d";
const teal = "#116456";
const line = "#a9bac7";
const pale = "#edf5fa";
const places = ["ones", "tens", "hundreds", "thousands", "ten-thousands"];

function whole(name, value, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer from ${min} to ${max}.`);
  }
}

function fmt(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function digits(n) {
  return Array.from(String(n), Number).reverse();
}

function setup(svg, height, label) {
  svg.setAttribute("viewBox", `0 0 ${WIDTH} ${height}`);
  svg.setAttribute("width", WIDTH);
  svg.setAttribute("height", height);
  svg.style.display = "block";
  svg.style.width = "100%";
  svg.style.height = "auto";
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
}

function pen(svg) {
  function add(tag, attributes, content) {
    const node = svg.ownerDocument.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attributes)) {
      node.setAttribute(key, value);
    }
    if (content !== undefined) node.textContent = content;
    svg.appendChild(node);
  }

  return {
    text(x, y, content, {
      size = 14, fill = ink, anchor = "start", bold = false
    } = {}) {
      add("text", {
        x, y, fill, "font-family": "system-ui, sans-serif",
        "font-size": size, "font-weight": bold ? 700 : 400,
        "text-anchor": anchor, "font-variant-numeric": "tabular-nums"
      }, content);
    },
    rect(x, y, width, height, fill, stroke = "none", radius = 0, dashed = false) {
      add("rect", {
        x, y, width, height, fill, stroke, rx: radius,
        "stroke-dasharray": dashed ? "4 3" : "none"
      });
    },
    rule(x1, y1, x2, y2, stroke = line, width = 1) {
      add("line", { x1, y1, x2, y2, stroke, "stroke-width": width });
    },
    grid(d, stroke, width) {
      add("path", {d, fill: "none", stroke, "stroke-width": width});
    },
    dot(cx, cy, r, fill) {
      add("circle", { cx, cy, r, fill });
    }
  };
}

// Separate wide neighboring place labels. Each guide ends above its own digits.
function placeColumns(p, x, pitch, bottom) {
  for (let col = 0; col < places.length; col++) {
    const center = x(col);
    const y = col % 2 ? 22 : -2;
    p.rect(center - pitch / 2, 34, pitch, bottom - 34, col % 2 ? "#fff" : pale);
    p.rule(center + pitch / 2, 34, center + pitch / 2, bottom, "#dbe4eb");
    p.rule(center, y + 5, center, 35, blue, 1.5);
    p.text(center, y, fmt(10 ** col), { anchor: "middle", size: 17, bold: true, fill: blue });
  }
}

function button(actions, label, click) {
  const el = actions.ownerDocument.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.addEventListener("click", click);
  actions.appendChild(el);
  return el;
}

function between(position) {
  const low = Math.floor(position);
  const high = Math.ceil(position);
  const fraction = position - low;
  return { low, high, t: fraction * fraction * (3 - 2 * fraction) };
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

// A fractional playhead lets Back reverse a step from its current position.
function player(env, { last, draw, message, action, exact = false }) {
  const { svg, actions, report } = env;
  const win = svg.ownerDocument.defaultView;
  const reduced = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  let position = 0;
  let goal = 0;
  let frame = null;
  let previousTime = null;

  const back = button(actions, "Back", () => go(goal - 1));
  const next = button(actions, "Next", () => go(goal + 1));
  const change = exact
    ? button(actions, "Use exact multiple", () => go(goal === last ? last + 1 : last))
    : null;

  function announce() {
    back.disabled = goal === 0;
    next.disabled = goal >= last;
    next.textContent = goal >= last ? "All steps shown" : action(goal + 1);
    if (change) {
      change.disabled = goal < last;
      change.textContent = goal > last ? "Use original total" : "Use exact multiple";
    }
    const [description, equation] = message(goal);
    report(description, equation, goal !== 0);
  }

  function stop() {
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
  }

  function tick(now) {
    frame = null;
    const distance = previousTime === null ? 0 : (now - previousTime) / STEP_MS;
    previousTime = now;
    if (reduced?.matches || Math.abs(goal - position) <= distance) {
      position = goal;
    } else {
      // Land on a step boundary before starting another queued step.
      const boundary = goal > position ? Math.floor(position) + 1 : Math.ceil(position) - 1;
      position = goal > position
        ? Math.min(boundary, position + distance)
        : Math.max(boundary, position - distance);
    }
    draw(position);
    if (position !== goal) frame = win.requestAnimationFrame(tick);
    else previousTime = null;
  }

  function go(index) {
    if (index < 0 || index > last + Number(exact)) return;
    const active = actions.ownerDocument.activeElement;
    goal = index;
    if (reduced?.matches || position === goal) {
      stop();
      position = goal;
      draw(position);
    } else if (frame === null) {
      frame = win.requestAnimationFrame(tick);
    }
    announce();
    if (active === next && next.disabled) back.focus();
    if (active === back && back.disabled) next.focus();
  }

  function reset() {
    stop();
    position = goal = 0;
    draw(0);
    announce();
  }

  reset();
  return reset;
}

function mountMultiply(env, { a = 268, b = 47 } = {}) {
  whole("a", a, 1, 999);
  if (a === 236 && b === 407) return mountZeroTens(env, a, b);
  whole("b", b, 10, 99);
  const { svg } = env;
  setup(svg, 390, "Written multiplication with aligned place-value columns and regrouping.");
  svg.setAttribute("viewBox", "0 -26 360 416");

  const x = col => 326 - col * 38;
  const multiplicand = digits(a);
  const multiplier = digits(b);
  const rowY = [194, 225];
  const carryY = [52, 73, 166];
  const answerY = 270;
  const writeSource = [94, 354];
  const carrySource = [266, 354];
  const steps = [];

  function focus(cx, cy, w = 31, h = 28) {
    return { cx, cy, w, h };
  }

  function mark(value, col, y, from = writeSource, isCarry = false) {
    return { value, x: x(col), y, from, isCarry };
  }

  function step(description, equation, detail, active, multiplierCol, marks = []) {
    steps.push({ description, equation, detail, active, multiplierCol, marks });
  }

  step(`Start with ${multiplier[0]}, the multiplier's ones digit. Read each row from right to left.`,
    `${fmt(a)} × ${b}`, "Start in the ones column.", focus(x(0), 95), 0);

  for (let row = 0; row < 2; row++) {
    const m = multiplier[row];
    if (row === 1) {
      step(`Now use ${m} tens, or ${m * 10}. Write a zero in the ones column: this row starts in the tens.`,
        `${m} tens = ${m * 10}`, "Place a zero to hold the ones column.",
        focus(x(0), rowY[row] - 7), row, [mark(0, 0, rowY[row])]);
    }
    if (m === 0) {
      step("Zero ones times the whole number gives a single zero in the first product row.",
        `${fmt(a)} × 0 = 0`, "The entire ones product is zero.",
        focus(x(0), rowY[row] - 7), row, [mark(0, 0, rowY[row])]);
      continue;
    }

    let carry = 0;
    for (let i = 0; i < multiplicand.length; i++) {
      const col = i + row;
      const n = multiplicand[i];
      const amount = m * n + carry;
      const written = amount % 10;
      const nextCarry = Math.floor(amount / 10);
      const marks = [mark(written, col, rowY[row])];
      if (nextCarry) marks.push(mark(nextCarry, col + 1, carryY[row], carrySource, true));
      const split = nextCarry
        ? `${amount} ${places[col]} = ${nextCarry} ${places[col + 1]} + ${written} ${places[col]}`
        : `Write ${written} in the ${places[col]} column. No carry.`;
      step(`Multiply ${m} by ${n}${carry ? `, then add the carried ${carry}` : ""}. ${split}`,
        `${m} × ${n}${carry ? ` + ${carry}` : ""} = ${amount}`, split,
        focus(x(i), 95), row, marks);
      carry = nextCarry;
    }

    if (carry) {
      const col = multiplicand.length + row;
      step(`There are no more top digits. Write the remaining ${carry} in the ${places[col]} column.`,
        `Remaining amount: ${fmt(carry * 10 ** col)}`, "Bring the last carry into the product row.",
        focus(x(col), rowY[row] - 7), row,
        [mark(carry, col, rowY[row], [x(col), carryY[row]])]);
    }
  }

  const partials = [a * multiplier[0], a * multiplier[1] * 10];
  const [top, bottom] = partials.map(digits);
  let carry = 0;
  const additionColumns = Math.max(top.length, bottom.length);
  for (let col = 0; col < additionColumns; col++) {
    const u = top[col] ?? 0;
    const v = bottom[col] ?? 0;
    const amount = u + v + carry;
    const written = amount % 10;
    const nextCarry = Math.floor(amount / 10);
    const marks = [mark(written, col, answerY)];
    if (nextCarry) marks.push(mark(nextCarry, col + 1, carryY[2], carrySource, true));
    const detail = nextCarry
      ? `${amount} ${places[col]} = ${nextCarry} ${places[col + 1]} + ${written} ${places[col]}`
      : `Write ${written} in the ${places[col]} column. No carry.`;
    step(`Add the ${places[col]} column of the two products. A blank is zero. ${detail}`,
      `${u} + ${v}${carry ? ` + ${carry}` : ""} = ${amount}`, detail,
      focus(x(col), 202, 31, 56), null, marks);
    carry = nextCarry;
  }

  if (carry) {
    const col = additionColumns;
    step(`Write the last addition carry in the ${places[col]} column.`,
      `Remaining amount: ${fmt(carry * 10 ** col)}`, "Bring the last carry into the answer.",
      focus(x(col), answerY - 7), null,
      [mark(carry, col, answerY, [x(col), carryY[2]])]);
  }

  const result = a * b;
  const left = x(digits(result).length - 1);
  step(`The two product rows add to ${fmt(result)}. Check by dividing the answer by ${b}: the quotient is ${a}, with no remainder.`,
    `${fmt(result)} ÷ ${b} = ${a}`, `${fmt(partials[0])} + ${fmt(partials[1])} = ${fmt(result)}`,
    focus((left + x(0)) / 2, answerY - 7, x(0) - left + 31), null);

  function draw(position) {
    const { low, high, t } = between(position);
    const before = steps[low];
    const after = steps[high];
    svg.replaceChildren();
    const p = pen(svg);
    const center = { anchor: "middle" };
    const label = { size: 15, fill: muted };
    const digit = { ...center, size: 21, bold: true };

    p.rect(0, 0, WIDTH, 390, "#fff");
    placeColumns(p, x, 38, 281);

    const { cx, cy, w, h } = before.active;
    const end = after.active;
    const fw = mix(w, end.w, t);
    const fh = mix(h, end.h, t);
    p.rect(mix(cx, end.cx, t) - fw / 2, mix(cy, end.cy, t) - fh / 2,
      fw, fh, "#e6f5ef", teal, 5);
    if (before.multiplierCol !== null || after.multiplierCol !== null) {
      const start = before.multiplierCol ?? after.multiplierCol;
      const finish = after.multiplierCol ?? start;
      p.rect(mix(x(start), x(finish), t) - 14, 106, 28, 28, "#deeffb", blue, 5);
    }

    p.text(12, 16, "Place value", { ...label, bold: true });
    p.text(12, 52, "Ones carries", label);
    p.text(12, 73, "Tens carries", label);
    p.text(12, 102, "Multiplicand", label);
    p.text(12, 128, "Multiplier", label);
    p.text(128, 128, "×", digit);
    p.rule(116, 142, 345, 142, ink, 1.5);
    p.text(12, 166, "Sum carries", label);
    p.text(12, 194, "Ones product", label);
    p.text(12, 225, "Tens product", label);
    p.text(128, 225, "+", digit);
    p.rule(116, 239, 345, 239, ink, 1.5);
    p.text(12, answerY, "Answer", { ...label, bold: true });

    multiplicand.forEach((n, col) => p.text(x(col), 102, n, digit));
    multiplier.forEach((n, col) => p.text(x(col), 128, n, digit));

    p.rect(10, 290, 340, 90, pale, line, 7);
    p.text(180, 313, after.equation, { ...center, size: 17, bold: true });
    p.text(180, 334, after.detail, { ...center, size: 13 });
    p.text(94, 372, "Written digit", { ...center, ...label });
    p.text(266, 372, "Regrouped carry", { ...center, ...label, fill: blue });

    function drawMark(item, progress) {
      const [sx, sy] = item.from;
      p.text(mix(sx, item.x, progress), mix(sy, item.y, progress), item.value,
        item.isCarry ? { ...center, size: 15, fill: blue, bold: true } : digit);
    }
    for (let i = 0; i <= low; i++) {
      steps[i].marks.forEach(item => drawMark(item, 1));
    }
    if (high !== low) after.marks.forEach(item => drawMark(item, t));
  }

  return player(env, {
    last: steps.length - 1,
    action: i => steps[i].description.split(". ")[0].replace(/\.$/, ""),
    draw,
    message: i => [steps[i].description, steps[i].equation]
  });
}

function mountDivide(env, { total = 4867, divisor = 24 } = {}) {
  whole("total", total, 0, 9999);
  whole("divisor", divisor, 10, 99);
  const { svg } = env;
  setup(svg, 420, "Division area ledger: boxes across, objects per box vertically, and a product number line.");

  const quotient = Math.floor(total / divisor);
  const product = quotient * divisor;
  const remainder = total - product;
  const upper = product + divisor;
  const compare = 4;
  const placeSizes = [100, 10, 1];
  const placeLabels = ["Hundreds", "Tens", "Ones"];
  const credits = placeSizes.map((size, i) => {
    const digit = Math.floor(quotient / size) % 10;
    const boxes = digit * size;
    return { digit, size, boxes, objects: boxes * divisor };
  });
  const counted = [0];
  credits.forEach(c => counted.push(counted[counted.length - 1] + c.objects));

  function inequality(value) {
    return `${fmt(product)} ${value === product ? "=" : "<"} ${fmt(value)} < ${fmt(upper)}`;
  }

  function message(i) {
    if (i === 0) {
      return [`Start with ${fmt(total)} objects. Each full box holds ${divisor} objects. Credit hundreds, tens, then ones of boxes.`,
        `${fmt(total)} ÷ ${divisor}`];
    }
    if (i <= 3) {
      const c = credits[i - 1];
      const left = total - counted[i];
      const explanation = c.boxes
        ? `Credit ${fmt(c.boxes)} boxes in the ${placeLabels[i - 1].toLowerCase()} place.`
        : `Record a zero in the ${placeLabels[i - 1].toLowerCase()} place: no boxes of that place can be credited.`;
      return [`${explanation} That credits ${fmt(c.objects)} objects and leaves ${fmt(left)} unpacked.${i === 3 ? ` The remainder is less than ${divisor}.` : ""}`,
        `${c.digit} × ${c.size} boxes × ${divisor} objects/box = ${fmt(c.objects)} objects`];
    }
    if (i === compare) {
      return [`${fmt(quotient)} full boxes use ${fmt(product)} objects. One more box would need ${fmt(upper)} objects in all. ${remainder} objects remain, fewer than ${divisor}.`,
        `${fmt(total)} = ${fmt(quotient)} × ${divisor} + ${remainder}; ${inequality(total)}`];
    }
    return [`Set aside the ${remainder} extra objects. The changed total fills the same ${fmt(quotient)} boxes exactly.`,
      `${fmt(total)} − ${remainder} = ${fmt(product)}; ${fmt(product)} ÷ ${divisor} = ${fmt(quotient)}`];
  }

  function draw(position) {
    const { low, high, t } = between(position);
    const ledgerCount = Math.min(low, 3);
    const isExact = low > compare;
    const currentTotal = isExact ? product : total;
    const left = currentTotal - counted[ledgerCount];

    svg.replaceChildren();
    const p = pen(svg);
    const centered = { anchor: "middle" };
    const small = { size: 13, fill: muted };
    p.rect(0, 0, WIDTH, 420, "#fff");

    p.text(12, 25, `Each full box holds ${divisor} objects`, { size: 19, bold: true });
    p.text(12, 50, `Total: ${fmt(currentTotal)} objects`, { bold: true });
    p.rect(12, 63, 9, 9, "#58a99b", teal);
    p.text(26, 72, `Credited: ${fmt(counted[ledgerCount])}`, { ...small, fill: teal });
    p.rect(187, 63, 9, 9, "#edc77d", "#8b5719");
    p.text(201, 72, `Unpacked: ${fmt(left)}`, { ...small, fill: "#724515" });

    // One column is one box, even when the place digit is zero.
    // Show the hundred-box credit on the same scale as the extras.
    const boxWidth = Math.min(3, 318 / Math.max(1, quotient + 1));
    const arrayX = 20, arrayY = 98, arrayH = 58;
    const boxCount = quotient + Number(remainder > 0);
    const phase = i => Math.max(0, Math.min(1, position - i));
    const filledBoxes = credits.reduce((sum, c, i) => sum + c.boxes * phase(i), 0);
    const remainingObjects = remainder * (1 - phase(compare));
    p.text(arrayX, 90, `One column = one box of ${divisor}`, {size: 12, fill: muted});
    if (quotient) p.rect(arrayX, arrayY, quotient * boxWidth, arrayH, "#edc77d", "none");
    if (remainingObjects > 0) {
      const h = arrayH * remainingObjects / divisor;
      p.rect(arrayX + quotient * boxWidth, arrayY + arrayH - h, boxWidth, h, "#edc77d");
    }
    if (filledBoxes > 0) p.rect(arrayX, arrayY, filledBoxes * boxWidth, arrayH, "#58a99b");
    // Combine the fine grid into a single path, including the empty cells
    // of the final incomplete box. Bold rules bound each ten-box group.
    let gridPath = "";
    for (let i = 0; i <= boxCount; i++) {
      const px = arrayX + i * boxWidth;
      gridPath += `M${px} ${arrayY}v${arrayH}`;
      if (i % 10 === 0) p.rule(px, arrayY, px, arrayY + arrayH, muted, 0.85);
    }
    for (let row = 0; row <= divisor; row++) {
      gridPath += `M${arrayX} ${arrayY + row * arrayH / divisor}h${boxCount * boxWidth}`;
    }
    p.grid(gridPath, "#53717a", 0.27);

    if (position > 0 && credits[0].boxes > 0) {
      const end = arrayX + credits[0].boxes * boxWidth * phase(0);
      p.rule(arrayX, 160, end, 160, teal, 2);
      p.rule(end, 157, end, 163, teal);
    }

    if (position > 1) {
      // These enlarged boxes have six seats per row. They magnify the
      // remaining supply after the hundreds credit, including unused seats.
      const seatColumns = Math.ceil(Math.sqrt(divisor * 1.5));
      const seatRows = Math.ceil(divisor / seatColumns);
      const boxW = 29, boxH = 29, startX = 20, topY = 198;
      const seat = Math.min((boxW - 3) / seatColumns, (boxH - 3) / seatRows);
      const packed = credits[1].objects * phase(1) + credits[2].objects * phase(2);
      const shown = total - counted[1] - remainder * phase(compare);
      p.text(startX, 187, `10 boxes have ${10 * divisor} spaces`, {size: 13, bold: true});
      for (let box = 0; box < 10; box++) {
        const bx = startX + box * 32;
        const checkBox = position > 3 && box === Math.floor(shown / divisor);
        p.rect(bx, topY, boxW, boxH, "#fff", checkBox ? blue : line);
        for (let n = 0; n < divisor; n++) {
          const amount = box * divisor + n;
          const color = amount < packed ? "#278a7c" : amount < shown ? "#d69835" : "#e3eaf0";
          p.rect(bx + 1.5 + n % seatColumns * seat, topY + 1.5 + Math.floor(n / seatColumns) * seat,
            seat - 0.6, seat - 0.6, color);
        }
      }
      const available = Math.round(shown - packed);
      p.text(startX, 248, `${available} unpacked · ${divisor} per box`, {size: 13, fill: muted});
    }

    const creditedDigits = credits.map((c, i) => i < ledgerCount ? c.digit : "–").join("  ");
    p.text(12, 275, `Box digits: ${creditedDigits}`, { bold: true });
    if (ledgerCount === 3) {
      p.text(348, 275, `${fmt(quotient)} full boxes`, { anchor: "end", bold: true });
    }

    if (high < compare) {
      p.text(12, 313, "Packed objects = boxes × objects per box", { size: 14, bold: true });
      if (high > 0) {
        const c = credits[high - 1];
        p.text(12, 337, `${c.digit} × ${c.size} boxes × ${divisor} objects/box`, { size: 15 });
        p.text(12, 360, `= ${fmt(c.objects)} objects`, { size: 15 });
      }
      if (low === 3) {
        p.text(12, 389, `${remainder} unpacked objects < ${divisor} objects per box`, { size: 14 });
      }
      return;
    }

    p.text(12, 307, "Objects needed for adjacent box counts", { size: 15, bold: true });
    const start = 74;
    const end = 286;
    const axisY = 352;
    p.rule(start, axisY, end, axisY, ink, 2);
    p.rule(start, axisY - 5, start, axisY + 5, ink);
    p.rule(end, axisY - 5, end, axisY + 5, ink);
    p.text(start, 373, `${fmt(product)} objects`, { ...centered, size: 13 });
    p.text(end, 373, `${fmt(upper)} objects`, { ...centered, size: 13 });
    p.text(start, 391, `${fmt(quotient)} boxes`, { ...centered, ...small });
    p.text(end, 391, `${fmt(quotient + 1)} boxes`, { ...centered, ...small });

    const originalX = mix(start, end, remainder / divisor);
    const markerX = high > compare ? mix(originalX, start, isExact ? 1 : t) : originalX;
    const markerY = low < compare ? mix(324, axisY, t) : axisY;
    p.rule(markerX, 338, markerX, markerY, blue, 2);
    p.dot(markerX, markerY, 5, blue);
    p.text(markerX, 332, `Total: ${fmt(currentTotal)}`, { ...centered, size: 13, fill: blue, bold: true });

    p.text(180, 412, isExact
      ? `${remainder} objects set aside · remainder 0`
      : `${inequality(total)} · remainder ${remainder}`, { ...centered, size: 14, bold: true });
  }

  return player(env, { last: compare, exact: remainder > 0, draw, message,
    action: i => ["", "Credit hundreds of boxes", "Credit tens of boxes", "Credit ones of boxes", "Check the last full box"][i] });
}
// Keep the zero tens row visible while the hundreds row is placed under it.
function mountZeroTens(env, a, b) {
  const {svg} = env;
  // Keep the columns and the step buttons level across both multipliers.
  setup(svg, 390, "Multiply using the ones, tens and hundreds in 407");
  svg.setAttribute("viewBox", "0 -26 360 416");
  const factors = [7, 0, 400];
  const rows = factors.map(n => n * a);
  const result = a * b;
  const lines = [
    ["Which digit counts hundreds of rows?", "407 = 400 + 0 + 7"],
    ["Seven single rows each hold 236 tiles.", "7 × 236 = 1,652"],
    ["Zero tens add zero tiles. Keep a separate tens row.", "0 × 10 × 236 = 0"],
    ["Four hundreds of rows use the product 944 hundred times.", "400 × 236 = 94,400"],
    ["Add the rows, counting the hundreds row in its correct place.", "1,652 + 0 + 94,400 = 96,052"]
  ];
  const names=["","Write the ones product","Record zero tens of rows","Place the hundreds product","Add all three products"];
  function draw(position) {
    svg.replaceChildren();
    const p=pen(svg), stage=Math.ceil(position), y=[68,110,148,186,234];
    p.rect(0,0,360,298,"white");
    placeColumns(p, col => 327 - col * 41, 41, 245);
    p.text(12,16,"Place value",{size:15,fill:muted,bold:true});
    p.text(12,68,"Multiplier",{size:15});
    function digitsAt(n,row,dy=0) {
      Array.from(String(n)).reverse().forEach((v,i)=>p.text(327-i*41,y[row]+dy,v,{size:20,bold:true,anchor:"middle"}));
    }
    digitsAt(b,0);
    p.rule(135,80,347,80);
    ["7 rows","0 tens of rows","400 rows","Total tiles"].forEach((label,i)=>p.text(12,y[i+1],label,{size:15}));
    p.rule(135,202,347,202);
    for(let i=1;i<=stage;i++){
      const progress=Math.max(0,Math.min(1,position-i+1));
      const n=i===4?result:rows[i-1];
      digitsAt(n,i,(1-progress)*(y[0]-y[i]));
    }
    p.text(180,277,lines[stage][1],{anchor:"middle",size:16,bold:true});
  }
  return player(env,{last:4,draw,message:i=>lines[i],action:i=>names[i]});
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
        // An exact total has no extra comparison step. Keep the case
        // switch above the controls that appear for a remainder.
        if (mount === mountDivide) controls.before(change);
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
        const restoreFocus = ctx.actions.ownerDocument.activeElement?.classList.contains("representation-reset");
        reset();
        if (changedCase) {
          changedCase = 0;
          reset = start();
          updateLabels();
        }
        if (restoreFocus) controls.querySelector("button:enabled")?.focus();
      };
    }};
  }
  return {
    "product": panel("Write one row for each place", "Where does the tens row go?", mountMultiply, {"a": 236, "b": 47}, ["Use 407 rows", {"b": 407}], "Use 47 rows"),
    "quotient": panel("Credit complete boxes", "How many boxes hold 24 counters each?", mountDivide, {"total": 2459, "divisor": 24}, ["Pack 2,448 counters", {"total": 2448}], "Pack 2,459 counters")
  };
}
