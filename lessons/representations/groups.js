// Worked examples about pairs, equal groups, and factors. All state belongs to the open example.
export function specifications(ui) {
  const {element, button, svg, svgLabel, diagram, dragTab, grip, redrawTab, interrupt, clamp} = ui;
  const ink = 'var(--ink)', action = 'var(--action)', soft = 'var(--soft)', paper = 'var(--surface)';
  const each = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
  const inside = ({x, y}, l, t, r, b) => x >= l && x <= r && y >= t && y <= b;
  const label = (g, x, y, text, size = 15) => {
    const node = svgLabel(g, x, y, String(text));
    node.style.fontSize = `${size}px`;
    return node;
  };
  const rect = (g, x, y, width, height, attrs = {}) => svg(g, 'rect',
    {x, y, width, height, fill: 'none', stroke: ink, ...attrs});
  const line = (g, d, attrs = {}) => svg(g, 'path', {d, stroke: ink, fill: 'none', ...attrs});
  const dash = {'stroke-dasharray': '4 3'};
  const accent = {stroke: action, 'stroke-width': 2};
  const seat = (g, cx, cy, r) => svg(g, 'circle', {cx, cy, r, fill: 'none', stroke: ink, ...dash});
  function counter(g, id, cx, cy, {r = 11, ring = false, mark = id, fill = paper, plus = false} = {}) {
    const dot = svg(g, 'g', {'data-counter': id, transform: `translate(${cx} ${cy})`});
    svg(dot, 'circle', {cx: 0, cy: 0, r, fill, stroke: ink});
    if (ring) svg(dot, 'circle', {cx: 0, cy: 0, r: r + 3, fill: 'none', ...accent});
    if (mark !== '') label(dot, 0, 4, mark, r < 10 ? 11 : 12);
    if (plus) line(dot, `M ${r - 1} ${-r - 3} h 8 m -4 -4 v 8`, accent);
    return dot;
  }
  const unit = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const bracket = (g, l, r, y, attrs = {}) => line(g, `M ${l} ${y + 7} v -7 H ${r} v 7`, attrs);

  function view(parts, height) {
    const {frame, art, place, point} = diagram(parts.scene, 'groups-diagram', height);
    const drawing = svg(art, 'g', {});
    function say(text, eq, announcement = text) {
      parts.current.textContent = text;
      parts.equation.textContent = eq;
      parts.status.textContent = announcement;
    }
    function control(text, run, target = parts.actions) {
      const node = button(target, 'group-action', text);
      node.addEventListener('click', () => { interrupt(frame); run(); });
      return node;
    }
    function tab(title, cue) { return dragTab(frame, title, cue); }
    // The candidate is already snapped to a legal stop, or null. Never update the
    // committed text or the hit targets until release; grip clears the artwork first.
    function drag(handle, candidate, preview, commit, restore, tap = false) {
      grip(handle, () => null, [frame], {
        preview(_, event, moved) {
          const result = moved ? candidate(point(event)) : null;
          const text = result == null ? (moved ? 'Release at a marked destination to move.' : '') : preview(result);
          if (result == null) restore();
          redrawTab(handle, parts.describePreview, text);
        },
        clear() { restore(); redrawTab(handle, parts.describePreview, ''); },
        finish(_, event, moved) {
          if (!moved) return tap;
          const result = candidate(point(event));
          if (result != null) commit(result);
          return false;
        },
      });
    }
    const motions = new Set();
    let changed = false;
    function resetAvailable(dirty) {
      changed = dirty;
      parts.setResetAvailable?.(changed || motions.size > 0);
    }
    function stopMotion() { motions.forEach(a => a.cancel()); motions.clear(); }
    function motion(draw, selector = '[data-counter]', key = node => node.dataset.counter) {
      const nodes = () => [...drawing.querySelectorAll(selector)];
      const scale = art.getBoundingClientRect().width / 320;
      const animate = scale && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      const before = animate ? new Map(nodes().map(node => [key(node), node.getBoundingClientRect()])) : null;
      stopMotion();
      draw();
      if (before) nodes().forEach(node => {
        const old = before.get(key(node));
        if (!old) return;
        const now = node.getBoundingClientRect(), dx = (old.x + old.width / 2 - now.x - now.width / 2) / scale,
          dy = (old.y + old.height / 2 - now.y - now.height / 2) / scale;
        if (Math.hypot(dx, dy) < 1) return;
        const a = node.animate([{translate: `${dx}px ${dy}px`}, {translate: '0px 0px'}],
          {duration: 380, easing: 'ease-in-out'});
        motions.add(a);
        a.onfinish = () => { motions.delete(a); resetAvailable(changed); };
      });
      resetAvailable(changed);
    }
    function mode(label) {
      const node = element(parts.scene, 'div', 'representation-actions');
      node.setAttribute('role', 'group');
      node.setAttribute('aria-label', label);
      parts.scene.prepend(node);
      return node;
    }
    return {frame, drawing, place, tab, drag, say, control, clear: () => drawing.replaceChildren(),
      mode, motion, stopMotion, resetAvailable};
  }

  function parity(parts) {
    const v = view(parts, 551), g = v.drawing;
    // The spare pair column lets a paired counter move to an empty column
    // without forcing a different pair to form. Parking is not part of the count.
    const pairs = 11, park = 2 * pairs;
    const entry = [...each(19, i => i + 1), 0, 0, 0, 20];
    let slots, empty, picked;
    const xy = i => i === park ? [249, 510] : [55 + 70 * (Math.floor(i / 2) % 4), 56 + 144 * Math.floor(i / 8) + 65 * (i % 2)];
    function proposal(from, to) {
      if (empty || from === to || !slots[from] || slots[to]) return null;
      if (to === park && slots[from] !== 20) return null;
      if (from === park && slots[to ^ 1] !== 19) return null;
      const next = slots.slice();
      next[to] = next[from]; next[from] = 0;
      return {next, from, to};
    }
    function draw(state, selected = -1, target = -1) {
      v.clear();
      const left = each(pairs, i => state[2 * i]).filter(Boolean).length;
      const right = each(pairs, i => state[2 * i + 1]).filter(Boolean).length;
      label(g, 160, 18, 'Two filled seats make one pair');
      for (let i = 0; i < pairs; i++) {
        const [x, y] = xy(2 * i);
        const complete = state[2 * i] && state[2 * i + 1];
        rect(g, x - 22, y - 23, 44, 111, {rx: 18, stroke: complete ? ink : 'var(--boundary)', ...(complete ? {'data-complete-pair': i + 1} : dash)});
        if (complete) line(g, `M ${x} ${y + 17} v 31`, {stroke: 'var(--boundary)'});
      }
      for (let i = 0; i < (empty ? park : park + 1); i++) {
        const [x, y] = xy(i), id = state[i];
        if (id) counter(g, id, x, y, {r: 15, ring: id === 19, plus: id === 20, fill: i < park && i % 2 === 0 ? soft : paper});
        else seat(g, x, y, 15);
        if (i === selected || i === target) rect(g, x - 21, y - 21, 42, 42, {rx: 9, ...accent, ...dash});
      }
      label(g, 160, 459, `Top seats: ${left}  •  Bottom seats: ${right}`);
      if (!empty) label(g, 105, 515, 'Parking · not counted');
      else label(g, 160, 515, 'Both sets of seats are empty');
    }
    const seatName = i => i === park ? 'parking spot' : `${i % 2 ? 'bottom' : 'top'} seat of pair ${Math.floor(i / 2) + 1}`;
    function update(message = '') {
      const state = empty ? Array(park + 1).fill(0) : slots;
      draw(state, picked);
      handles.forEach((node, i) => {
        node.hidden = empty;
        node.style.display = empty ? 'none' : '';
        node.setAttribute('aria-label', `${state[i] ? `Counter ${state[i]}` : 'Empty'}, ${seatName(i)}`);
        node.setAttribute('aria-pressed', String(i === picked));
      });
      zero.textContent = empty ? 'Return to the counters' : 'Try zero counters';
      const n = state.slice(0, park).filter(Boolean).length;
      const p = each(pairs, i => state[2 * i] && state[2 * i + 1]).filter(Boolean).length;
      const r = n - 2 * p;
      const text = `${unit(n, 'counter')}: ${unit(p, 'pair')} and ${r} unmatched. ` +
        (r > 1 ? 'Make more pairs before deciding odd or even.' : `${n} is ${r ? 'odd' : 'even'}.`);
      v.say(text, r ? `${n} = 2 × ${p} + ${r}` : `${n} = 2 × ${p} = ${p} + ${p}`, `${message}${text}`);
      v.resetAvailable(empty || picked >= 0 || slots.some((id, i) => id !== entry[i]));
    }
    function move({next, from, to}) {
      const id = slots[from];
      slots = next; picked = -1;
      update(`Moved counter ${id} to the ${seatName(to)}. `);
    }
    const handles = each(park + 1, i => {
      const node = button(v.frame, 'tab', '');
      const [x, y] = xy(i);
      v.place(node, x, y);
      // The SVG draws the counter; the overlaid native button provides the
      // full-sized pointer target, focus ring, and select/place alternative.
      Object.assign(node.style, {background: 'transparent', borderColor: 'transparent', padding: '0'});
      node.addEventListener('click', () => {
        interrupt(v.frame);
        if (slots[i]) {
          picked = picked === i ? -1 : i;
          update();
          if (picked >= 0) feedback(`Selected counter ${slots[i]}. Choose an empty seat.`);
        } else {
          const result = picked < 0 ? null : proposal(picked, i);
          if (result) move(result);
          else {
            update();
            feedback('Choose a counter and an empty seat. A parked counter #20 can only join counter #19; only #20 can go into the parking spot.');
          }
        }
      });
      v.drag(node, p => {
        const destination = handles.findIndex((_, j) => {
          const [x, y] = xy(j);
          return inside(p, x - 24, y - 24, x + 24, y + 24);
        });
        return destination < 0 ? null : proposal(i, destination);
      }, result => {
        draw(result.next, -1, result.to);
        return `Counter ${slots[i]} to the ${seatName(result.to)}.`;
      }, move, () => draw(slots, picked), true);
      return node;
    });
    const zero = v.control('Try zero counters', () => { empty = !empty; picked = -1; update(); });
    function feedback(text) {
      parts.current.textContent += ` ${text}`;
      parts.status.textContent = text;
      v.resetAvailable(true);
    }
    function reset() { slots = entry.slice(); empty = false; picked = -1; update(); }
    reset();
    return reset;
  }

  function route(parts, deal) {
    const v = view(parts, 447), g = v.drawing;
    let rounds;
    // The same IDs and bank coordinates serve both stories. Only the map
    // from (batch, seat in batch) to destination and tape cell changes.
    const batchOf = i => Math.floor(i / 6), seatOf = i => i % 6;
    const bankX = i => 48 + 44 * seatOf(i), bankY = i => 38 + 25 * batchOf(i);
    const personX = j => 57 + 103 * (j % 3), personY = j => 215 + 76 * Math.floor(j / 3);
    const bagX = j => 87 + 146 * (j % 2), bagY = j => 216 + 76 * Math.floor(j / 2);
    function draw(n) {
      v.clear();
      label(g, 160, 18, `Bank · ${24 - 6 * n} of 24 buttons`);
      if (n < 4) rect(g, 30, bankY(n * 6) - 12, 260, 24, {rx: 8, ...accent, ...dash});
      label(g, 160, 155, deal ? 'One button per person in a round' : 'Six buttons in each full bag');
      if (deal) {
        each(6, j => {
          const x = personX(j), y = personY(j);
          rect(g, x - 48, y - 31, 96, 64, {rx: 8, fill: soft});
          label(g, x, y - 14, `Person ${j + 1}`);
          each(4, r => { if (r >= n) seat(g, x - 33 + r * 22, y + 10, 8); });
        });
      } else {
        each(Math.min(4, n + 1), j => {
          const x = bagX(j), y = bagY(j);
          rect(g, x - 51, y - 32, 102, 68, {rx: 8, ...(j < n ? {fill: soft} : dash)});
          label(g, x, y - 15, j < n ? `Bag ${j + 1} · closed` : `Bag ${j + 1} · open`, 13);
          if (j >= n) each(6, k => seat(g, x - 24 + k % 3 * 24, y + Math.floor(k / 3) * 22, 8));
        });
      }
      each(24, i => {
        const r = batchOf(i), j = seatOf(i), placed = r < n;
        const x = !placed ? bankX(i) : deal ? personX(j) - 33 + r * 22 : bagX(r) - 24 + j % 3 * 24;
        const y = !placed ? bankY(i) : deal ? personY(j) + 10 : bagY(r) + Math.floor(j / 3) * 22;
        counter(g, i + 1, x, y, {r: 8.5, ring: deal && placed && r === 0, fill: placed && r === n - 1 ? soft : paper});
      });
      label(g, 160, 370, 'One whole tape · 24 buttons');
      const span = deal ? 4 : 6;
      each(24, k => {
        const filled = deal ? k % 4 < n : k < 6 * n;
        rect(g, 16 + k * 12, 386, 12, 23, {fill: filled ? soft : paper, stroke: 'var(--boundary)'});
        if (filled) {
          const id = deal ? 1 + Math.floor(k / 4) + (k % 4) * 6 : k + 1;
          svg(g, 'circle', {cx: 22 + k * 12, cy: 397.5, r: 2.5, fill: ink, 'data-tape-button': id});
        }
      });
      each(24 / span, j => {
        rect(g, 16 + j * span * 12, 386, span * 12, 23, {'stroke-width': 1.7});
        label(g, 16 + (j + .5) * span * 12, 428, `${deal ? 'P' : 'Bag '}${j + 1}`, 13);
      });
    }
    const next = v.control(deal ? 'Deal one button to each person' : 'Fill the next bag with six', () => set(rounds + 1));
    const back = v.control(deal ? 'Return the last round to the bank' : 'Empty the last filled bag', () => set(rounds - 1));
    function update(change = '') {
      if (change) v.motion(() => draw(rounds)); else draw(rounds);
      const focused = document.activeElement;
      next.disabled = rounds === 4;
      back.disabled = rounds === 0;
      if (focused === next && next.disabled) back.focus({preventScroll: true});
      if (focused === back && back.disabled) next.focus({preventScroll: true});
      v.resetAvailable(rounds !== 0);
      const text = `${unit(24 - 6 * rounds, 'button')} in the bank. ` + (deal
        ? `${unit(rounds, 'round')} complete; ${unit(rounds, 'button')} per person.`
        : `${unit(rounds, 'bag')} closed, six buttons in each closed bag.`);
      const eq = rounds === 4 ? `24 ÷ 6 = ${deal ? '4 buttons per person; 6 × 4 = 24' : '4 bags; 4 × 6 = 24'}` :
        `24 = ${24 - 6 * rounds} in the bank + ${deal ? `6 × ${rounds} dealt` : `${rounds} × 6 packed`}`;
      v.say(text, eq, `${change}${text}`);
    }
    function set(n) {
      if (n < 0 || n > 4) return;
      const forward = n > rounds, first = 1 + 6 * Math.min(n, rounds);
      const change = !forward ? `Buttons ${first} through ${first + 5} returned to the bank. ` : deal
        ? `Dealt buttons ${first} through ${first + 5} to people 1 through 6 in order. `
        : `Packed buttons ${first} through ${first + 5} in bag ${n}. `;
      rounds = n; update(change);
    }
    function reset() { rounds = 0; v.stopMotion(); update(); }
    reset(); return reset;
  }

  function association(parts) {
    const v = view(parts, 184), g = svg(v.drawing, 'g', {transform: 'translate(0 -90)'});
    const xOf = i => 40 + 48 * i;
    let byBox, inspected;
    function draw(boxMode, chosen) {
      g.replaceChildren();
      each(2, box => {
        const x = 14 + 144 * box;
        rect(g, x, 154, 142, 105, {rx: 8, fill: soft});
        if (boxMode && chosen === box) rect(g, x + 3, 157, 136, 99, {rx: 8, ...accent, ...dash});
        label(g, x + 71, 246, `Box ${box + 1}`);
      });
      each(6, i => {
        const x = xOf(i);
        rect(g, x - 21, 161, 42, 67, {rx: 7, fill: paper});
        if (!boxMode && chosen === i) rect(g, x - 20, 162, 40, 65, {rx: 7, ...accent, ...dash});
        each(4, j => counter(g, 4 * i + j + 1, x - 10 + 20 * (j % 2), 181 + 24 * Math.floor(j / 2), {r: 9}));
        label(g, x, 142, i + 1, 13);
      });
      if (boxMode) each(2, box => {
        const x = 15 + box * 144;
        bracket(g, x, x + 138, 122, {...accent, 'data-bracket': 'box'});
        label(g, x + 69, 112, '3 sleeves');
      });
      else { bracket(g, 15, 297, 122, {...accent, 'data-bracket': 'sleeves'}); label(g, 156, 112, '6 sleeves'); }
    }
    function update() {
      draw(byBox, inspected);
      modes.forEach((node, i) => node.setAttribute('aria-pressed', String(Number(byBox) === i)));
      v.resetAvailable(byBox || inspected >= 0);
      inspect.forEach((node, i) => {
        node.hidden = byBox && i > 1;
        node.textContent = `Inspect ${byBox ? 'box' : 'sleeve'} ${i + 1}`;
        node.setAttribute('aria-pressed', String(i === inspected));
      });
      const reading = byBox ? 'Two boxes, each holding three sleeves of four.' : 'Six sleeves, each holding four counters.';
      const detail = inspected < 0 ? '' : byBox
        ? ` Box ${inspected + 1} holds counters ${12 * inspected + 1}–${12 * inspected + 12}: 12 counters.`
        : ` Sleeve ${inspected + 1} holds counters ${4 * inspected + 1}–${4 * inspected + 4}: 4 counters.`;
      v.say(reading + detail + ' The same 24 counters stay in place.', byBox ? '2 × (3 × 4) = 2 × 12 = 24' : '(2 × 3) × 4 = 6 × 4 = 24');
    }
    function set(mode) { byBox = mode; inspected = -1; update(); }
    const grouping = v.mode('Group the counters');
    const modes = ['Six sleeves', 'Two boxes'].map((text, i) => v.control(text, () => {
      if (byBox !== Boolean(i)) set(Boolean(i));
    }, grouping));
    const inspect = each(6, i => v.control('', () => { inspected = inspected === i ? -1 : i; update(); }));
    const reset = () => set(false);
    reset(); return reset;
  }

  function inverse(parts) {
    const v = view(parts, 336), g = v.drawing;
    const x0 = 38, y0 = 103, s = 24, x1 = x0 + 8 * s, y1 = y0 + 7 * s;
    let horizontal, extent;
    const max = () => horizontal ? 8 : 7;
    const side = () => horizontal ? 'column' : 'row';
    function draw(n) {
      v.clear();
      label(g, 154, 20, 'Trace the missing side of 56 dots');
      rect(g, x0, y0, 8 * s, 7 * s, {fill: paper});
      each(56, i => {
        const c = i % 8, r = Math.floor(i / 8);
        const traced = (horizontal ? c : r) < n;
        rect(g, x0 + c * s, y0 + r * s, s, s, {fill: traced ? soft : paper, stroke: 'var(--boundary)', 'stroke-width': .65,
          ...(traced ? {'data-traced-cell': i + 1} : {})});
        counter(g, i + 1, x0 + (c + .5) * s, y0 + (r + .5) * s, {r: 5, mark: '', fill: traced ? ink : soft});
      });
      if (horizontal) {
        line(g, `M 239 ${y0} h 9 V ${y1} h -9`, accent);
        const known = label(g, 272, (y0 + y1) / 2, '7 rows given');
        known.setAttribute('transform', `rotate(90 272 ${(y0 + y1) / 2})`);
        line(g, `M ${x0} 88 H ${x1}`, dash);
        each(9, i => line(g, `M ${x0 + i * s} 82 v 13`, i <= n ? accent : {stroke: 'var(--boundary)'}));
        if (n) bracket(g, x0, x0 + s * n, 86, accent);
        line(g, `M ${x0 + s * n} 72 v 10`, accent);
        v.place(handle, x0 + n * s, 52);
      } else {
        bracket(g, x0, x1, 86, accent);
        label(g, (x0 + x1) / 2, 74, '8 dots per row given');
        line(g, `M 243 ${y0} V ${y1}`, dash);
        each(8, i => line(g, `M 237 ${y0 + i * s} h 13`, i <= n ? accent : {stroke: 'var(--boundary)'}));
        if (n) line(g, `M 238 ${y0} h 6 v ${s * n} h -6`, accent);
        line(g, `M 249 ${y0 + s * n} h 13`, accent);
        v.place(handle, 278, y0 + n * s);
      }
      label(g, 160, 313, `${unit(n, side())} traced`);
    }
    function update() {
      draw(extent);
      modes.forEach((node, i) => node.setAttribute('aria-pressed', String(horizontal === (i === 0))));
      next.disabled = extent === max();
      back.disabled = extent === 0;
      v.resetAvailable(!horizontal || extent > 0);
      const given = horizontal ? '7 rows' : '8 dots per row';
      const result = horizontal ? '8 dots per row' : '7 rows';
      v.say(`Given ${given}. ${unit(extent, side())} traced${extent === max() ? `; the missing side gives ${result}.` : '; keep tracing to the far edge.'}`,
        extent === max() ? `56 ÷ ${horizontal ? 7 : 8} = ${result}; ${horizontal ? '7 × 8' : '8 × 7'} = 56` : `56 ÷ ${horizontal ? 7 : 8} = ?`);
    }
    function set(n) {
      if (n < 0 || n > max()) return;
      extent = n; update();
    }
    const handle = v.tab('Drag the measuring grip along the missing side', '↔');
    const givenSide = v.mode('Given array side');
    const modes = ['7 rows given', '8 dots per row given'].map((text, i) => v.control(text, () => {
      if (horizontal === (i === 0)) return;
      horizontal = i === 0; extent = 0; sync();
    }, givenSide));
    function sync() {
      handle.textContent = horizontal ? '↔' : '↕';
      next.textContent = horizontal ? 'Trace one more column' : 'Trace one more row';
      back.textContent = horizontal ? 'Back up one column' : 'Back up one row';
      update();
    }
    v.drag(handle, p => {
      if (horizontal && inside(p, x0 - 12, 27, x1 + 12, 99)) return clamp(Math.round((p.x - x0) / s), 0, 8);
      if (!horizontal && inside(p, 232, y0 - 12, 310, y1 + 12)) return clamp(Math.round((p.y - y0) / s), 0, 7);
      return null;
    }, n => { draw(n); return `${unit(n, side())} traced; release to keep this trace.`; }, set, () => draw(extent));
    const next = v.control('', () => set(extent + 1));
    const back = v.control('', () => set(extent - 1));
    function reset() { horizontal = true; extent = 0; sync(); }
    reset(); return reset;
  }

  function coupled(parts) {
    const v = view(parts, 402), g = v.drawing;
    let row, col, from;
    const xOf = i => 64 + 52 * i;
    function draw(n, previous) {
      v.clear();
      label(g, 160, 16, 'Slide to a shared column');
      line(g, `M ${xOf(0)} 66 H ${xOf(4)}`, {stroke: 'var(--boundary)', ...dash});
      each(5, i => line(g, `M ${xOf(i)} 62 v 9`));
      line(g, `M ${xOf(n)} 65 v 19`, accent);
      function strip(y, sign, value) {
        label(g, 25, y + 17, sign);
        rect(g, 10, y + 25, 30, 26, {rx: 4, fill: soft, ...accent});
        label(g, 25, y + 43, row);
        each(5, i => {
          const x = xOf(i);
          rect(g, x - 23, y, 46, 22, i === n ? {fill: soft, ...accent} : {stroke: 'var(--boundary)'});
          rect(g, x - 23, y + 25, 46, 26, i === n ? {fill: soft, ...accent} : {stroke: 'var(--boundary)'});
          label(g, x, y + 16, i); label(g, x, y + 43, value(i));
        });
      }
      strip(88, '+', i => row + i);
      label(g, 77, 163, 'Fixed addend'); label(g, 241, 163, 'Loose ones');
      rect(g, 16, 175, 125, 40, {rx: 10, fill: soft});
      each(row, i => counter(g, `fixed-${i}`, 37 + 27 * i, 195, {mark: ''}));
      label(g, 160, 201, '+');
      const changed = i => i >= Math.min(n, previous) && i < Math.max(n, previous);
      each(4, i => {
        const x = 187 + 33 * i;
        if (i < n) counter(g, `loose-${i}`, x, 195, {mark: ''});
        if (changed(i)) rect(g, x - 15, 179, 30, 32, {rx: 6, ...accent, ...dash});
      });
      strip(240, '×', i => row * i);
      label(g, 160, 319, `Whole groups of ${row}`);
      each(4, i => {
        const x = 47 + i * 75;
        if (i < n) {
          rect(g, x - 29, 332, 58, 54, {rx: 8, fill: soft});
          each(row, j => counter(g, `group-${i}-${j}`, x - 12 + j % 2 * 24, 347 + 24 * Math.floor(j / 2), {r: 8, mark: ''}));
        }
        if (changed(i)) rect(g, x - 33, 328, 66, 62, {rx: 9, ...accent, ...dash});
      });
      v.place(handle, xOf(n), 51);
    }
    function update() {
      draw(col, from);
      const change = col - from;
      const detail = change ? `${change > 0 ? 'Added' : 'Removed'} ${unit(Math.abs(change), 'loose counter')} and ${unit(Math.abs(change), 'whole group')}. ` : '';
      v.say(`Row ${row}, column ${col}. ${detail}One step right adds one to the sum and ${row} to the product.`,
        `${row} + ${col} = ${row + col}; ${row} × ${col} = ${row * col}`);
      rows.forEach((node, i) => node.setAttribute('aria-pressed', String(row === i + 2)));
      back.disabled = col === 0;
      next.disabled = col === 4;
      v.resetAvailable(row !== 4 || col !== 3 || from !== col);
    }
    function set(n) {
      if (n < 0 || n > 4 || n === col) return;
      from = col; col = n; update();
    }
    const handle = v.tab('Drag the linked column selector', '↔');
    v.drag(handle, p => inside(p, 39, 23, 297, 141) ? clamp(Math.round((p.x - xOf(0)) / 52), 0, 4) : null,
      n => { draw(n, col); return `Column ${n}: compare the loose ones and the whole groups.`; }, set, () => draw(col, from));
    const back = v.control('Previous column', () => set(col - 1));
    const next = v.control('Next column', () => set(col + 1));
    const rowChoice = v.mode('Choose the fixed number');
    const rows = each(3, i => v.control(`Use row ${i + 2}`, () => {
      if (row === i + 2) return;
      row = i + 2; from = col; update();
    }, rowChoice));
    function reset() { row = 4; from = col = 3; update(); }
    reset(); return reset;
  }

  function fours(parts) {
    const v = view(parts, 364), g = v.drawing;
    let groups;
    const yOf = i => 79 + 72 * i;
    function draw(state) {
      v.clear();
      label(g, 59, 22, 'Left rail'); label(g, 160, 22, 'Groups of four'); label(g, 261, 22, 'Right rail');
      rect(g, 33, 31, 52, 300, {rx: 8, stroke: 'var(--boundary)', ...dash});
      rect(g, 235, 31, 52, 300, {rx: 8, stroke: 'var(--boundary)', ...dash});
      state.forEach((split, i) => {
        const y = yOf(i);
        label(g, 160, y - 33, `Four ${i + 1}`, 13);
        if (!split) rect(g, 118, y - 28, 84, 58, {rx: 9, fill: soft});
        if (split) each(2, j => line(g, `M 74 ${y - 12 + j * 24} H 246`, {stroke: 'var(--boundary)', ...dash}));
        each(2, k => {
          const x = split ? (k ? 261 : 59) : 160;
          const py = split ? y : y - 14 + 28 * k;
          const pid = 2 * i + k + 1;
          rect(g, x - (split ? 15 : 32), py - (split ? 25 : 12), split ? 30 : 64, split ? 50 : 24,
            {rx: 8, fill: paper, 'data-pair': pid});
          each(2, j => counter(g, 2 * pid - 1 + j, split ? x : x - 14 + j * 28, split ? py - 12 + j * 24 : py, {r: 9}));
        });
      });
      const moved = state.filter(Boolean).length;
      label(g, 160, 352, `Matched rails: ${2 * moved} on each side`);
    }
    function update(animate = false) {
      if (animate) v.motion(() => draw(groups)); else draw(groups);
      add.disabled = groups.length === 4;
      remove.disabled = groups.length === 0;
      v.resetAvailable(groups.length !== 3 || groups.some(Boolean));
      moveButtons.forEach((node, i) => {
        // Hold this group's place so adding a fourth cannot move Add or Remove.
        node.disabled = i >= groups.length;
        node.style.visibility = node.disabled ? 'hidden' : '';
        node.textContent = groups[i] ? `Bring group ${i + 1} together` : `Split group ${i + 1} into two pairs`;
      });
      const n = groups.length, moved = groups.filter(Boolean).length;
      const text = `${unit(n, 'group')} of four ${n === 1 ? 'makes' : 'make'} ${unit(2 * n, 'pair')}; no unmatched counters. ` +
        (n === moved ? `The two rails match, with ${unit(2 * n, 'counter')} on each.` : `${unit(moved, 'four')} split between the rails; ${n - moved} still together.`);
      v.say(text, `${n} × 4 = 2 × ${2 * n} = ${2 * n} + ${2 * n} = ${4 * n}`);
    }
    const moveButtons = each(4, i => v.control('', () => { groups[i] = !groups[i]; update(true); }));
    const add = v.control('Add one whole group of four', () => {
      groups.push(false); update(true);
    });
    const remove = v.control('Remove the last group of four', () => {
      groups.pop(); update(true);
    });
    function reset() { v.stopMotion(); groups = [false, false, false]; update(); }
    reset(); return reset;
  }

  function factorSearch(parts) {
    const v = view(parts, 306), g = v.drawing;
    const xOf = n => 40 + 40 * (n - 1), s = 7.5;
    let side, tested;
    function draw(n) {
      v.clear();
      label(g, 160, 18, 'Test the smaller side in order');
      line(g, 'M 40 74 H 280', dash);
      each(7, i => {
        const x = xOf(i + 1);
        line(g, `M ${x} 69 v 10`, i + 1 === n ? accent : {});
        label(g, x, 99, i + 1);
        if (i < tested) svg(g, 'circle', {cx: x, cy: 113, r: 3, fill: ink});
      });
      const stop = n === 7;
      const cols = stop ? 7 : Math.floor(36 / n);
      const used = stop ? 36 : n * cols;
      const x = (320 - cols * s) / 2, y = 177;
      label(g, 160, 142, stop ? 'Smallest untested square' : 'Try a rectangle with equal rows');
      label(g, 160, 165, `${unit(n, 'row')}  ×  ${unit(cols, 'column')}`);
      each(n, r => each(cols, c => {
        const cx = x + c * s, cy = y + r * s;
        const missing = stop && (r === 6 || c === 6);
        rect(g, cx, cy, s, s, {fill: missing ? paper : soft, 'stroke-width': .7,
          ...(missing ? {'data-vacancy': ''} : {'data-tile': 1 + r * (stop ? 6 : cols) + c})});
        if (missing) line(g, `M ${cx + 1.5} ${cy + 1.5} l 4.5 4.5 m 0 -4.5 l -4.5 4.5`, {'stroke-width': .9});
      }));
      if (used < 36) {
        rect(g, 156.25, 245, s, s, {fill: soft, 'data-tile': 36});
        label(g, 160, 274, 'One loose tile');
      } else label(g, 160, 274, stop ? '36 tiles + 13 crossed vacancies' : 'All 36 tiles fit');
    }
    function update(animate = false) {
      if (animate) v.motion(() => draw(side), '[data-tile]', node => node.dataset.tile);
      else draw(side);
      back.disabled = side === 1;
      next.disabled = side === 7;
      next.textContent = side === 7 ? 'Search complete' : side === 6 ? 'Compare with a 7 × 7 square' :
        `Test ${unit(tested === 0 ? 1 : side + 1, 'row')}`;
      v.resetAvailable(tested > 0);
      const pairs = [1, 2, 3, 4, 6].filter(i => i <= tested).map(i => `${i} × ${36 / i}`);
      const log = `Recorded pairs: ${pairs.join(', ') || 'none yet'}.`;
      const cols = Math.floor(36 / side);
      const remainder = 36 % side;
      let text = side <= tested ? `Side ${side} tested. ${remainder ? 'One tile is loose; not a factor pair.' : 'Exact fit.'}` : `Ready to test side ${side}.`;
      if (side === 7) text = 'Stop: two sides of at least seven need at least 49 tiles. Every possible smaller side has now been tested.';
      v.say(`${text} ${log}`, side === 7 ? '7 × 7 = 49 = 36 + 13 missing tiles' : `${side} × ${cols}${remainder ? ' + 1' : ''} = 36`);
    }
    function set(n) {
      if (n < 1 || n > 7 || n > tested + 1) return;
      if (n < 7) tested = Math.max(tested, n);
      side = n; update(true);
    }
    const next = v.control('', () => set(tested === 0 ? 1 : side + 1));
    const back = v.control('Review the previous side', () => set(side - 1));
    function reset() { v.stopMotion(); side = 1; tested = 0; update(); }
    reset(); return reset;
  }

  function stride(parts) {
    const v = view(parts, 257), g = v.drawing;
    const xOf = n => 34 + n * (252 / 45);
    let size, jumps, pending;
    const syncReset = () => v.resetAvailable(size !== 9 || jumps !== 0 || Boolean(pending));
    const max = () => 45 / size;
    function draw(k) {
      v.clear();
      label(g, 160, 19, `Equal jumps of ${size}`);
      const target = xOf(36), cursor = xOf(k * size);
      label(g, target, 58, 'Target 36');
      line(g, `M ${target} 65 V 162`, {...accent, ...dash});
      line(g, `M ${xOf(0)} 146 H ${xOf(45)}`);
      each(max() + 1, i => {
        const x = xOf(i * size);
        line(g, `M ${x} 139 v 14`);
        label(g, x, 175, i * size, 13);
        if (i <= k) svg(g, 'circle', {cx: x, cy: 146, r: i === k ? 5 : 3, fill: ink, 'data-landing': i * size});
      });
      each(k, i => {
        const a = xOf(i * size), b = xOf((i + 1) * size), mid = (a + b) / 2;
        line(g, `M ${a} 137 Q ${mid} ${size === 5 ? 93 : 76} ${b} 137`, {'data-jump': i + 1, ...(i === k - 1 ? accent : {})});
      });
      line(g, `M ${cursor} 180 v 13`, accent);
      if (size === 9 && k >= 4) {
        rect(g, 95, 201, 130, 29, {rx: 7, ...accent});
        label(g, 160, 221, '9 × 4 = 36');
      } else if (size === 5 && k >= 7) {
        rect(g, 25, 201, k >= 8 ? 270 : 130, 29, {rx: 7, ...accent});
        label(g, 89, 221, '5 × 7 = 35');
        if (k >= 8) {
          label(g, 230, 221, '5 × 8 = 40');
          label(g, 160, 247, '35 < 36 < 40', 13);
        }
      }
    }
    function update(extend = false) {
      pending?.cancel(); pending = undefined;
      draw(jumps);
      if (extend && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const arc = g.querySelector(`[data-jump="${jumps}"]`);
        const length = arc.getTotalLength();
        pending = arc.animate([{strokeDasharray: `${length} ${length}`, strokeDashoffset: length},
          {strokeDasharray: `${length} ${length}`, strokeDashoffset: 0}], {duration: 290, easing: 'ease-out'});
        pending.onfinish = () => { pending = undefined; syncReset(); };
      }
      next.disabled = jumps === max();
      next.textContent = next.disabled ? 'End of the line at 45' : `Jump to ${(jumps + 1) * size}`;
      back.disabled = jumps === 0;
      syncReset();
      sizes.forEach((node, i) => node.setAttribute('aria-pressed', String(size === (i ? 5 : 9))));
      const proof = size === 9 && jumps >= 4 ? ' A jump lands exactly on 36, so 36 is a multiple of 9.' :
        size === 5 && jumps >= 8 ? ' The consecutive landings at 35 and 40 straddle 36. No jump lands on 36, so 36 is not a multiple of 5.' : '';
      v.say(`${unit(jumps, 'jump')} of ${size}; now at ${jumps * size}.${proof}`, `${size} × ${jumps} = ${size * jumps}`);
    }
    function set(k) {
      if (k < 0 || k > max()) return;
      const extend = k > jumps;
      jumps = k; update(extend);
    }
    const next = v.control('', () => set(jumps + 1));
    const back = v.control('Undo one jump', () => set(jumps - 1));
    const stepSize = v.mode('Jump size');
    const sizes = [9, 5].map(d => v.control(`Jumps of ${d}`, () => { if (size !== d) { size = d; set(0); } }, stepSize));
    function reset() { size = 9; jumps = 0; update(); }
    reset(); return reset;
  }

  function kits(parts) {
    const v = view(parts, 312), g = v.drawing;
    let term;
    const pairX = i => 49 + 74 * (i % 4), pairY = i => 75 + 92 * Math.floor(i / 4);
    function draw(n) {
      v.clear();
      label(g, 160, 20, 'Match the new single if you can');
      const roster = each(5, i => [2 * i + 1, 2 * i + 2]);
      if (n >= 1) roster.push([11, 12], n >= 2 ? [13, 16] : [13]);
      if (n >= 2) roster.push([14, 15]);
      each(8, i => {
        const x = pairX(i), y = pairY(i), pair = roster[i] || [];
        rect(g, x - 23, y - 29, 46, 78, {rx: 15, ...(pair.length === 2 ? {fill: soft} : dash)});
        each(2, j => {
          const id = pair[j], cy = y + j * 30;
          if (id) counter(g, id, x, cy, {r: 11, ring: n > 0 && id > (n === 1 ? 10 : 13)});
          else seat(g, x, cy, 11);
        });
      });
      label(g, pairX(6), 232, n < 2 ? 'Single’s seat' : 'Singles pair here', 13);
      if (n < 2) {
        const first = 11 + 3 * n;
        label(g, 160, 251, 'Next kit · one pair and one single');
        rect(g, 100, 260, 72, 36, {rx: 11});
        each(3, j => counter(g, first + j, j === 2 ? 203 : 118 + 36 * j, 278, {ring: true}));
      } else label(g, 160, 283, 'Both kits are in the diagram');
    }
    const add = v.control('Add the pair and single', () => set(term + 1));
    const undo = v.control('Take back the last kit', () => set(term - 1));
    function set(n, animate = true) {
      if (n < 0 || n > 2) return;
      term = n;
      if (animate) v.motion(() => draw(n)); else draw(n);
      const focused = document.activeElement;
      add.disabled = n === 2;
      undo.disabled = n === 0;
      if (focused === add && add.disabled) undo.focus({preventScroll: true});
      if (focused === undo && undo.disabled) add.focus({preventScroll: true});
      v.resetAvailable(term !== 0);
      const p = [5, 6, 8][n], r = n % 2, total = 10 + 3 * n;
      const proof = ['Every counter starts in a pair.', 'New single #13 has no partner yet.', 'New single #16 joins the old single #13.'][n];
      v.say(`${total} counters: ${unit(p, 'pair')} and ${r} unmatched. ${proof} ${total} is ${r ? 'odd' : 'even'}.`,
        `${n ? `${total - 3} + 3 = ` : ''}${total} = 2 × ${p}${r ? ' + 1' : ''}`);
    }
    const reset = () => { v.stopMotion(); set(0, false); };
    reset(); return reset;
  }

  return {
    'pair-for-parity': {
      title: 'Give counters partners',
      instruction: 'Drag a counter into a dashed empty seat, or tap a counter and then a seat. Try moving a paired counter into the spare column. Can you make all the pairs again? Bring #20 from its parking spot to the empty seat beside ringed #19.',
      setup: parity,
    },
    'route-six-button-batches-deal-to-six': {
      title: 'Deal a round to six people',
      instruction: 'Share 24 buttons equally among six people. How many will each get? Deal one round at a time and watch the six shares fill on the tape.',
      setup: parts => route(parts, true),
    },
    'route-six-button-batches-fill-bags': {
      title: 'Pack bags of six',
      instruction: 'Pack 24 buttons into bags that hold six each. How many bags will you fill? Follow the six numbered buttons into each bag and count its section on the tape.',
      setup: parts => route(parts, false),
    },
    'nested-bracket-association': {
      title: 'Count sleeves or boxes',
      instruction: 'Count by sleeves or by boxes. What changes in the multiplication when you move the brackets? Pick a sleeve or box to see how many counters it includes.',
      setup: association,
    },
    'inverse-array-side': {
      title: 'Trace the missing array side',
      instruction: 'Drag the grip along the dashed side from tick to tick, or use the trace buttons. What does the traced side count? Switch the given side and trace again.',
      setup: inverse,
    },
    'coupled-table-step': {
      title: 'Compare one step right',
      instruction: 'Slide ↔ one stop right, or choose Next column. Watch the loose counters and the whole groups. Does the same step add the same number to both?',
      setup: coupled,
    },
    'pairs-from-fours': {
      title: 'Split each four between two rails',
      instruction: 'Why is every whole count of fours even? Split any group of four to send one pair to each rail. Bring a group back together or change how many groups there are.',
      setup: fours,
    },
    'factor-search-tile-fit': {
      title: 'Fit the 36 tiles',
      instruction: 'Which rectangles fit all 36 tiles? Test the shorter side in order. A loose tile rules out that side. Why can you stop when you reach 7?',
      setup: factorSearch,
    },
    'stride-to-target-multiple': {
      title: 'Jump toward 36',
      instruction: 'Is 36 a multiple of 9? Of 5? Choose a jump size and start at zero. Look for a landing exactly on 36 or two landings on either side.',
      setup: stride,
    },
    'add-three-pair-parity': {
      title: 'Move a pair and a single',
      instruction: 'Why does adding three change odd to even or even to odd? Add one pair and one single at a time. Watch which partner, if any, the new single finds.',
      setup: kits,
    },
  };
}
