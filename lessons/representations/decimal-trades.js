// mountDecimalTrade({svg, actions, report}, options) takes nonnegative
// decimal numbers (or decimal strings) from 0 to 3.99, with at most two
// decimal places. `unit` names the unit represented by one whole.
// Default sample: {left: 2.86, right: 1.47, subtract: false, unit: "m"}.
// To see two linked borrows: {left: 2.03, right: 1.58, subtract: true, unit: "m"}.
function mountDecimalTrade(
  { svg, actions, report },
  { left = 2.86, right = 1.47, subtract = false, unit = "m" } = {}
) {
  const doc = svg.ownerDocument;
  const view = doc.defaultView;
  const motion = view.matchMedia?.("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";
  const [W, T, H] = [0, 1, 2];
  const placeNames = ["wholes", "tenths", "hundredths"];
  const weights = [100, 10, 1];
  const tile = 5;
  const whole = 10 * tile;
  const duration = 450;
  const colors = ["#90c8f0", "#f5cb78"];
  const ink = "#20354b";
  const height = subtract ? 386 : 263;

  function toHundredths(value) {
    const number = typeof value === "string" && /^\d*(?:\.\d+)?$/.test(value.trim()) &&
      value.trim() !== "" ? Number(value) : value;
    const integer = Math.round(number * 100);
    if (!Number.isFinite(number) || integer < 0 || integer > 399 ||
        Math.abs(number * 100 - integer) > 1e-8 || number < 0) {
      throw new RangeError("Use operands from 0 to 3.99, to the nearest hundredth.");
    }
    return integer;
  }

  function digits(n) {
    return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  }

  function decimal(n) {
    const [w, t, h] = digits(Math.abs(n));
    return `${n < 0 ? "−" : ""}${w}.${t}${h}`;
  }

  const a = toHundredths(left);
  const b = toHundredths(right);
  const answer = subtract ? a - b : a + b;
  const negative = subtract && answer < 0;
  const source = negative ? b : a;
  const requested = subtract ? digits(negative ? a : b) : [0, 0, 0];
  const sourceOwner = negative ? 1 : 0;
  const requestOwner = 1 - sourceOwner;
  const operandName = owner => owner === 0 ? "left" : "right";
  const emptyChart = () => [[], [], []];

  // A piece is an ordered list of hundredth-cell IDs. A trade changes
  // only the grouping of those same IDs, never their number or ownership.
  const owners = [];
  function operand(n, owner) {
    return digits(n).map((count, place) => Array.from({ length: count }, () =>
      Array.from({ length: weights[place] }, () => owners.push(owner) - 1)
    ));
  }

  const first = operand(source, sourceOwner);
  const second = subtract ? emptyChart() : operand(b, 1);
  const states = [{
    work: first.map((pieces, place) => pieces.concat(second[place])),
    removed: emptyChart(),
    separate: !subtract && b > 0
  }];
  const steps = [];
  let state = states[0];

  function step(name, explanation, edit) {
    const next = {
      work: state.work.map(pieces => pieces.slice()),
      removed: state.removed.map(pieces => pieces.slice()),
      separate: state.separate
    };
    edit(next);
    steps.push({ name, explanation });
    states.push(next);
    state = next;
  }

  function pack(small, name, explanation) {
    step(name, explanation, ({ work }) => {
      work[small - 1].push(work[small].splice(-10).flat());
    });
  }

  function split(big) {
    const from = big === W ? "whole" : "tenth";
    const into = placeNames[big + 1];
    step(`Trade 1 ${from} for 10 ${into}`,
      `Borrow 1 from the ${from} column and add 10 to the ${into} column. ` +
      "The value in the working chart stays the same.",
      ({ work }) => {
        const piece = work[big].pop();
        const size = weights[big + 1];
        for (let i = 0; i < piece.length; i += size) {
          work[big + 1].push(piece.slice(i, i + size));
        }
      });
  }

  if (!subtract) {
    if (state.separate) {
      step("Combine matching places",
        "Add the written columns from right to left. Ten in any column can be carried to the next place.",
        next => { next.separate = false; });
    }
    if (state.work[H].length >= 10) {
      pack(H, "Trade 10 hundredths for 1 tenth",
        `Carry 1 to the tenths column. Leave ${state.work[H].length - 10} ` +
        "in the hundredths column; that is the written hundredths digit.");
    }
    if (state.work[T].length >= 10) {
      pack(T, "Trade 10 tenths for 1 whole",
        `Carry 1 to the wholes column. Leave ${state.work[T].length - 10} ` +
        "in the tenths column; that is the written tenths digit.");
    }
  } else {
    for (const place of [H, T, W]) {
      const count = requested[place];
      if (!count) continue;
      if (place === H && state.work[H].length < count) {
        if (state.work[T].length === 0) split(W);
        split(T);
      }
      if (place === T && state.work[T].length < count) split(W);
      const leftInColumn = state.work[place].length - count;
      const name = count === 1 ? placeNames[place].slice(0, -1) : placeNames[place];
      step(`Remove ${count} ${name}`,
        `Subtract ${count} in the ${placeNames[place]} column. Its count is now ${leftInColumn}.`,
        ({ work, removed }) => { removed[place].push(...work[place].splice(-count)); });
    }
  }

  function element(parent, tag, attrs = {}, text) {
    const node = doc.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function label(parent, x, y, text, size = 12, bold = false) {
    return element(parent, "text", {
      x, y, fill: ink, "font-size": size, "font-weight": bold ? 700 : 400
    }, text);
  }

  function box(parent, x, y, width, height, attrs = {}) {
    return element(parent, "rect", { x, y, width, height, ...attrs });
  }

  function grid(parent, x, y, columns, rows, stroke) {
    let d = "";
    for (let c = 1; c < columns; c++) {
      d += `M${x + c * tile} ${y}v${rows * tile}`;
    }
    for (let r = 1; r < rows; r++) {
      d += `M${x} ${y + r * tile}h${columns * tile}`;
    }
    if (d) element(parent, "path", { d, fill: "none", stroke, "stroke-width": 0.6 });
  }

  function tray(parent, x, y, columns, rows, divisions = true) {
    box(parent, x, y, columns * tile, rows * tile, {
      fill: "#f6f8fb", stroke: "#8798aa", "stroke-width": 0.8
    });
    if (divisions) grid(parent, x, y, columns, rows, "#b1bdcb");
  }

  const workX = [20, 96, 172, 248];
  const rackX = { [T]: 11, [H]: 119 };
  const removalX = [11, 181, 251];
  const rackY = 180;
  const removalY = 294;

  function slot(place, index, removed) {
    if (removed) {
      if (place === W) return [removalX[W] + 52 * index, removalY];
      if (place === T) return [removalX[T], removalY + tile * index];
      return [removalX[H] + tile * (index % 10), removalY];
    }
    if (place === W) return [workX[index % 4], 44 + 55 * Math.floor(index / 4)];
    const x = rackX[place] + 52 * Math.floor(index / 10);
    if (place === T) return [x, rackY + tile * (index % 10)];
    // One hundredths rack per set of ten; each set occupies one row.
    return [x + tile * (index % 10), rackY];
  }

  svg.setAttribute("viewBox", `0 0 320 ${height}`);
  svg.setAttribute("role", "img");
  svg.style.width = "100%";
  svg.style.height = "auto";
  svg.style.display = "block";
  svg.style.fontFamily = "system-ui, sans-serif";

  const board = element(svg, "g");
  box(board, 0, 0, 320, height, { fill: "#fff" });
  label(board, 11, 18, subtract
    ? `Working chart · ${operandName(sourceOwner)} operand`
    : "Working chart", 14, true);
  const counts = [
    label(board, 11, 38, "", 12, true),
    label(board, 11, 171, "", 12, true),
    label(board, 119, 171, "", 12, true)
  ];

  for (let i = 0; i < 8; i++) tray(board, ...slot(W, i, false), 10, 10, false);
  for (let i = 0; i < 2; i++) {
    tray(board, ...slot(T, i * 10, false), 10, 10);
    tray(board, ...slot(H, i * 10, false), 10, 1);
    label(board, rackX[H] + 52 * i + 2, rackY + 19, "10 cells", 10);
  }
  label(board, 251, 171, "1 whole", 12, true);
  tray(board, 251, rackY, 10, 10);
  label(board, 11, 243, "1 row = 1 tenth", 10);
  label(board, 119, 218, "1 cell = 1 hundredth", 10);
  label(board, 246, 243, "10 × 10 cells", 10);

  const removalCounts = [];
  if (subtract) {
    label(board, 11, 258, `Removal chart · ${operandName(requestOwner)} operand`, 13, true);
    for (const place of [W, T, H]) {
      const name = placeNames[place];
      label(board, removalX[place], 275, name[0].toUpperCase() + name.slice(1), 11, true);
      removalCounts[place] = label(board, removalX[place], 288, "", 11);
    }
    for (let i = 0; i < 3; i++) tray(board, ...slot(W, i, true), 10, 10, false);
    tray(board, ...slot(T, 0, true), 10, 10);
    tray(board, ...slot(H, 0, true), 10, 1);
    for (const place of [W, T, H]) {
      for (let i = 0; i < requested[place]; i++) {
        const [x, y] = slot(place, i, true);
        box(board, x, y, place === H ? tile : whole, place === W ? whole : tile, {
          fill: requestOwner ? "#fff1d2" : "#e2f3ff",
          stroke: "#546b80", "stroke-width": 0.8, "stroke-dasharray": "2 1"
        });
      }
    }
    label(board, 11, 361, "Dashed spaces show what to remove.", 11);
  }

  const legendY = subtract ? 371 : 249;
  for (const owner of [0, 1]) {
    const x = owner ? 163 : 11;
    box(board, x, legendY, 12, 9, { fill: colors[owner], stroke: ink, "stroke-width": 0.8 });
    if (owner) {
      element(board, "path", {
        d: `M${x + 1} ${legendY + 8}l7 -7m-2 7l5 -5`,
        stroke: "#734600", "stroke-width": 0.9
      });
    }
    const name = owner ? "Right" : "Left";
    label(board, x + 17, legendY + 8, `${name}: ${decimal(owner ? b : a)} ${unit}`, 11);
  }

  const stillLayer = element(svg, "g", { "aria-hidden": "true" });
  const movingLayer = element(svg, "g", { "aria-hidden": "true" });

  function layout(snapshot) {
    const cells = [];
    const pieces = new Map();
    for (const removed of [false, true]) {
      const chart = removed ? snapshot.removed : snapshot.work;
      chart.forEach((column, place) => {
        const byOwner = [0, 0];
        column.forEach((piece, i) => {
          const owner = owners[piece[0]];
          const half = place === W ? 4 : 10;
          const index = snapshot.separate ? byOwner[owner]++ + owner * half : i;
          const [x, y] = slot(place, index, removed);
          const width = place === H ? 1 : 10;
          piece.forEach((id, j) => {
            cells[id] = [x + tile * (j % width), y + tile * Math.floor(j / width)];
          });
          if (place !== H) {
            pieces.set(piece, { x, y, width: whole, height: place === W ? whole : tile });
          }
        });
      });
    }
    return { cells, pieces };
  }

  const layouts = states.map(layout);

  function drawCell(parent, id, x, y) {
    const owner = owners[id];
    box(parent, x, y, tile, tile, {
      fill: colors[owner], stroke: "#4b6075", "stroke-width": 0.45
    });
    if (owner) element(parent, "path", {
      d: `M${x + 0.8} ${y + 4.2}l3.4 -3.4`,
      fill: "none", stroke: "#734600", "stroke-width": 0.7
    });
  }

  function drawOutline(parent, { x, y, width, height }) {
    box(parent, x, y, width, height, { fill: "none", stroke: ink, "stroke-width": 0.95 });
  }

  // Put static cells in one layer. Group moving cells with the same
  // displacement so a moving strip or whole stays visibly intact.
  function draw(from, to = from) {
    stillLayer.replaceChildren();
    movingLayer.replaceChildren();
    const groups = new Map();
    function layer(dx, dy) {
      if (dx === 0 && dy === 0) return stillLayer;
      const key = `${dx},${dy}`;
      if (!groups.has(key)) {
        groups.set(key, { node: element(movingLayer, "g"), dx, dy });
      }
      return groups.get(key).node;
    }
    from.cells.forEach(([x, y], id) => {
      const [endX, endY] = to.cells[id];
      drawCell(layer(endX - x, endY - y), id, x, y);
    });
    for (const [piece, start] of from.pieces) {
      const end = to.pieces.get(piece);
      if (end) drawOutline(layer(end.x - start.x, end.y - start.y), start);
    }
    return [...groups.values()];
  }

  function button() {
    const node = doc.createElement("button");
    node.type = "button";
    actions.append(node);
    return node;
  }

  const back = button();
  const next = button();
  let index = 0;
  let active = null;
  let frame = null;

  function buttons() {
    if (active) {
      const name = steps[active.edge].name;
      back.disabled = next.disabled = false;
      back.textContent = active.direction < 0 ? "Finish undo now" : `Reverse: ${name}`;
      next.textContent = active.direction > 0 ? "Finish step now" : `Reverse undo: ${name}`;
    } else {
      back.disabled = index === 0;
      next.disabled = index === steps.length;
      back.textContent = back.disabled ? "Undo" : `Undo: ${steps[index - 1].name}`;
      next.textContent = next.disabled ? "No next step" : `Next: ${steps[index].name}`;
    }
  }

  function publish() {
    const snapshot = states[index];
    const [w, t, h] = snapshot.work.map(pieces => pieces.length);
    const done = index === steps.length && !active;
    [w, t, h].forEach((count, place) => {
      const name = placeNames[place];
      counts[place].textContent = `${name[0].toUpperCase() + name.slice(1)}: ${count}`;
      if (subtract) {
        removalCounts[place].textContent = `${snapshot.removed[place].length} of ${requested[place]}`;
      }
    });

    const quantity = w * 100 + t * 10 + h;
    const magnitudeNote = negative
      ? "The left operand is smaller, so remove it from the right operand to find the size of the negative difference. "
      : "";
    const ledger = `Working pieces: ${w} ${w === 1 ? "whole" : "wholes"}, ${t} ${t === 1 ? "tenth" : "tenths"}, and ${h} ${h === 1 ? "hundredth" : "hundredths"} ` +
      `of ${unit === "m" ? "a meter" : unit} (${decimal(quantity)} ${unit}).`;
    const removed = subtract
      ? ` Removed: ${snapshot.removed.map((pieces, i) =>
        `${pieces.length} of ${requested[i]} ${placeNames[i]}`).join(", ")}.`
      : "";
    let explanation;
    if (active) {
      const name = steps[active.edge].name;
      explanation = `${active.direction < 0 ? "Undoing" : "Moving pieces"}: ${name}. ` +
        "The counts update when the pieces arrive.";
    } else if (done) {
      const [dw, dt, dh] = digits(Math.abs(answer));
      explanation = `Read the written ${negative ? "magnitude" : "answer"}: ` +
        `${dw} in the ones place, ${dt} in the tenths place, and ${dh} in the hundredths place.` +
        (negative ? " Write a minus sign in front." : "");
    } else {
      explanation = index === 0
        ? "The written columns are ones, tenths, and hundredths. " +
          `Next: ${steps[0].name}.`
        : `${steps[index - 1].explanation} Next: ${steps[index].name}.`;
    }

    const equation = `${decimal(a)} ${unit} ${subtract ? "−" : "+"} ${decimal(b)} ${unit} = ` +
      (done ? `${decimal(answer)} ${unit}` : "?");
    svg.setAttribute("aria-label", `${equation}. ${ledger}${removed}`);
    report(`${magnitudeNote}${ledger}${removed} ${explanation}`, equation, index !== 0 || !!active);
  }

  function renderSettled() {
    draw(layouts[index]);
    buttons();
    publish();
  }

  function cancelFrame() {
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
  }

  function finish(direction) {
    cancelFrame();
    index = active.edge + (direction > 0 ? 1 : 0);
    active = null;
    renderSettled();
  }

  function tick(now) {
    frame = null;
    if (!active) return;
    if (motion?.matches) {
      finish(active.direction);
      return;
    }
    if (active.last === null) active.last = now;
    const p = active.progress + active.direction * (now - active.last) / duration;
    active.last = now;
    active.progress = Math.max(0, Math.min(1, p));
    const t = active.progress;
    const eased = t * t * (3 - 2 * t);
    for (const { node, dx, dy } of active.groups) {
      node.setAttribute("transform", `translate(${dx * eased} ${dy * eased})`);
    }
    if ((active.direction > 0 && t === 1) || (active.direction < 0 && t === 0)) {
      finish(active.direction);
    } else {
      frame = view.requestAnimationFrame(tick);
    }
  }

  function move(direction) {
    if (active) {
      if (active.direction === direction || motion?.matches) {
        finish(direction);
      } else {
        active.direction = direction;
        active.last = null;
        buttons();
        publish();
      }
      return;
    }
    const edge = direction > 0 ? index : index - 1;
    if (edge < 0 || edge >= steps.length) return;
    if (motion?.matches) {
      index += direction;
      renderSettled();
      return;
    }
    const progress = direction > 0 ? 0 : 1;
    const groups = draw(layouts[edge], layouts[edge + 1]);
    if (progress === 1) {
      for (const { node, dx, dy } of groups) {
        node.setAttribute("transform", `translate(${dx} ${dy})`);
      }
    }
    active = { edge, direction, progress, groups, last: null };
    frame = view.requestAnimationFrame(tick);
    buttons();
    publish();
  }

  back.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  renderSettled();

  return function reset() {
    cancelFrame();
    active = null;
    index = 0;
    renderSettled();
  };
}

export function specifications(ui) {
  function panel(title, instruction, mount, options, variant) {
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
          button.textContent = changedCase === i + 1 ? "Return to the first example" : choices[i][0];
          button.setAttribute("aria-pressed", String(changedCase === i + 1));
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
    "join": panel("Trade hundredths and tenths", "What can ten hundredths become?", mountDecimalTrade, {"left": "1.68", "right": "0.47", "unit": "m"}),
    "remove": panel("Open a meter, then a tenth", "How can 2.03 m give up eight hundredths?", mountDecimalTrade, {"left": "2.03", "right": "0.78", "unit": "m", "subtract": true})
  };
}
