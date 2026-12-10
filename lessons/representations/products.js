export function specifications(ui) {
  const {element, button, svg, diagram, svgLabel, dragTab, grip,
    redrawTab, clamp, interrupt} = ui;
  const ink = 'var(--ink)', action = 'var(--action-ink)', soft = 'var(--soft)';
  const rule = 'var(--boundary)', paper = 'var(--surface)';
  const number = n => n.toLocaleString('en-US');
  const box = (parent, [x, y, width, height], attrs = {}) => svg(parent, 'rect', {
    x, y, width, height, fill: 'none', stroke: ink, 'vector-effect': 'non-scaling-stroke', ...attrs,
  });
  const path = (parent, d, attrs = {}) => svg(parent, 'path', {
    d, stroke: ink, fill: 'none', 'vector-effect': 'non-scaling-stroke', ...attrs,
  });
  const visible = (node, show) => node.setAttribute('visibility', show ? 'visible' : 'hidden');
  const available = (node, can) => { node.disabled = !can; };

  function rectangleTally(parts) {
    const {scene, current, equation, actions, status} = parts;
    const {art} = diagram(scene, 'product-tally', 236);
    const x = 54, y = 38, unit = 11;
    const widths = [20, 3], heights = [10, 4];
    const xs = [x, x + 20 * unit, x + 23 * unit];
    const ys = [y, y + 10 * unit, y + 14 * unit];
    const cells = heights.map((h, row) => widths.map((w, col) => {
      const area = w * h;
      const rect = box(art, [xs[col], ys[row], w * unit, h * unit], {'data-region': area});
      const cx = (xs[col] + xs[col + 1]) / 2;
      const cy = (ys[row] + ys[row + 1]) / 2;
      svgLabel(art, cx, cy + 5, col === 0 ? `${w} × ${h} = ${area}` : String(area));
      return {area, rect};
    }));
    widths.forEach((w, col) => svgLabel(art, (xs[col] + xs[col + 1]) / 2, y - 12, String(w)));
    heights.forEach((h, row) => svgLabel(art, 19, (ys[row] + ys[row + 1]) / 2 + 5, String(h)));
    function group(i, across) {
      const [l, t, w, h] = across ? [x, ys[i], 23 * unit, heights[i] * unit]
        : [xs[i], y, widths[i] * unit, 14 * unit];
      const pair = across ? cells[i] : cells.map(row => row[i]);
      const values = pair.map(cell => cell.area);
      const sum = values[0] + values[1];
      const d = across ? `M ${l - 6} ${t + 2} h -9 V ${t + h - 2} h 9`
        : `M ${l + 2} ${t + h + 7} v 8 H ${l + w - 2} v -8`;
      const brace = path(art, d, {});
      const outline = box(art, [l + 2, t + 2, w - 4, h - 4], {stroke: action, 'stroke-width': 2.5});
      const size = across ? heights[i] : widths[i];
      const position = across ? ['top', 'bottom'][i] : ['left', 'right'][i];
      return {pair, sum, brace, outline,
        name: `${position} ${across ? 'band' : 'column'}`,
        calculation: `${across ? `23 × ${size}` : `${size} × 14`} = ${values.join(' + ')} = ${sum}`};
    }
    const rowGroups = [group(1, true), group(0, true)]; // written ones row first
    const colGroups = [group(0, false), group(1, false)];
    svgLabel(art, 160, 226, 'Areas in square units');
    let rows = true, step = 0;
    const mode = element(scene, 'div', 'representation-actions representation-product-modes');
    mode.setAttribute('role', 'group');
    mode.setAttribute('aria-label', 'Group the rectangle');
    scene.prepend(mode);
    const modes = ['Written rows', 'Column check'].map((text, i) => {
      const control = button(mode, 'product-axis', text);
      control.addEventListener('click', () => {
        if (rows !== (i === 0)) { rows = i === 0; step = 0; commit(); }
      });
      return control;
    });
    const stack = element(scene, 'pre', 'representation-product-stack');
    stack.setAttribute('aria-hidden', 'true'); // Selectable calculations also appear in the readout.
    const advance = button(actions, 'tally-product', '');
    const undo = button(actions, 'undo-product', 'Previous step');
    function render() {
      parts.setResetAvailable?.(!rows || step !== 0);
      const groups = rows ? rowGroups : colGroups;
      const counted = groups.slice(0, step);
      const complete = step === 3;
      const spotlight = complete ? groups : counted.slice(-1);
      const total = groups[0].sum + groups[1].sum;
      for (const group of [...rowGroups, ...colGroups]) {
        const active = spotlight.includes(group);
        visible(group.brace, groups.includes(group));
        group.brace.setAttribute('stroke-width', active ? 3 : 1.5);
        group.brace.setAttribute('stroke', active ? action : ink);
        visible(group.outline, active);
      }
      for (const row of cells) for (const cell of row) {
        cell.rect.setAttribute('fill', counted.some(group => group.pair.includes(cell)) ? soft : paper);
      }
      modes.forEach((control, i) => control.setAttribute('aria-pressed', String(rows === (i === 0))));
      advance.textContent = step < 2 ? `Add the ${groups[step].name}` : rows ? 'Add the written rows' : 'Add the column totals';
      advance.disabled = complete;
      undo.disabled = step === 0;
      stack.replaceChildren(rows ? '  23\n× 14\n─────\n' : '');
      function writeLine(sign, value, active) {
        const line = element(stack, 'span', '', sign + String(value).padStart(3));
        if (active) {
          // Match the diagram brace without shifting the place-value columns.
          line.style.borderInlineStart = `3px solid ${action}`;
          line.style.paddingInlineStart = '4px';
          line.style.marginInlineStart = '-7px';
        }
      }
      groups.forEach((group, i) => {
        writeLine(i ? '+' : ' ', counted.includes(group) ? group.sum : '—', spotlight.includes(group));
        stack.append('\n');
      });
      stack.append('─────\n');
      writeLine(' ', complete ? total : '—', complete);
      current.textContent = step === 0 ? (rows ? 'Each horizontal band gives one written row.' : 'Check the same rectangle by grouping its regions into columns.') :
        `${counted.map(group => `${group.name[0].toUpperCase()}${group.name.slice(1)}: ${group.calculation}.`).join(' ')}` +
        (complete ? (rows ? ' The two bands cover the rectangle once. Will the columns give the same total?' : ' Same four regions, same total as the written rows.') :
          rows && step === 2 ? ' The 1 in 14 means 10. The 0 in 230 holds the ones place.' : '');
      equation.textContent = complete ? `23 × 14 = ${groups.map(group => group.sum).join(' + ')} = ${total} square units` : '23 × 14';
    }
    function commit(reset = false) {
      render();
      status.textContent = `${reset ? 'Reset. ' : ''}${current.textContent}${step === 3 ? ` ${equation.textContent}.` : ''}`;
    }
    advance.addEventListener('click', () => { if (step < 3) { step++; commit(); } });
    undo.addEventListener('click', () => { if (step > 0) { step--; commit(); } });
    render();
    return () => { rows = true; step = 0; commit(true); };
  }

  function extraRow(parts) {
    const {scene, current, equation, actions, status, describePreview} = parts;
    const {frame, art, place, point} = diagram(scene, 'product-extra-row', 302);
    const x = 28, y = 34, unit = 10, width = 23 * unit;
    const docked = y + 14 * unit, staged = 257, handleX = 285;
    box(art, [x, y, width, 14 * unit], {fill: soft});
    const grid = (parent, top, rows) => {
      const lines = [];
      for (let col = 1; col < 23; col++) lines.push(`M ${x + col * unit} ${top} v ${rows * unit}`);
      for (let row = 1; row < rows; row++) lines.push(`M ${x} ${top + row * unit} h ${width}`);
      path(parent, lines.join(' '), {stroke: rule, 'stroke-width': .65});
    };
    grid(art, y, 14);
    const line = path(art, `M ${x - 4} ${docked} h ${width + 8}`, {'stroke-width': 2});
    const docks = [docked, staged].map(top => box(art, [x, top, width, unit], {
      stroke: action, 'stroke-dasharray': '5 3', 'stroke-width': 1.5, 'data-dock': top,
    }));
    const row = svg(art, 'g', {'data-extra-row': ''});
    box(row, [x, 0, width, unit], {fill: paper, 'stroke-width': 1.5});
    grid(row, 0, 1);
    svgLabel(art, x + width / 2, 205, '14-row line');
    const tag = svgLabel(art, x + width / 2, 234, 'Stage the extra row here');
    svgLabel(art, x + width / 2, 22, '23 units wide');
    const tab = dragTab(frame, 'Move the whole extra row', '↕');
    const move = button(actions, 'move-extra-row', '');
    let inProduct = true, motion;
    const syncReset = () => parts.setResetAvailable?.(!inProduct || Boolean(motion));
    function stopMotion() { motion?.cancel(); motion = undefined; }
    const source = () => inProduct ? docked : staged;
    const target = () => inProduct ? staged : docked;
    function draw(top, tabTop = top, ready = false) {
      row.setAttribute('transform', `translate(0 ${top})`);
      place(tab, handleX, tabTop + unit / 2);
      docks.forEach(node => node.setAttribute('stroke-width', ready && Number(node.dataset.dock) === target() ? 3 : 1.5));
      tag.textContent = inProduct ? 'Stage the extra row here' : 'Staging · not counted';
    }
    function render() {
      draw(source());
      // Keep the 14-row boundary on top while the last row meets it.
      art.append(line);
      move.textContent = inProduct ? 'Set aside one row of 23' : 'Put the extra row of 23 back';
      tab.title = move.textContent;
      current.textContent = inProduct ? '15 rows of 23 are counted. The bottom row is the extra row.' :
        '14 rows of 23 are counted. The extra row of 23 is in staging, outside the product.';
      equation.textContent = inProduct ? '15 × 23 = 345' : '345 − 23 = 14 × 23 = 322';
    }
    function commit(next, reset = false, animate = false) {
      interrupt(frame);
      const shown = new DOMMatrixReadOnly(getComputedStyle(row).transform).f;
      stopMotion();
      inProduct = next;
      render();
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches && shown !== source()) {
        motion = row.animate([{transform: `translateY(${shown}px)`}, {transform: `translateY(${source()}px)`}],
          {duration: 320, easing: 'ease-in-out'});
        motion.onfinish = () => { motion = undefined; syncReset(); };
      }
      syncReset();
      status.textContent = `${reset ? 'Reset. ' : ''}${current.textContent} ${equation.textContent}.`;
    }
    move.addEventListener('click', () => commit(!inProduct, false, true));
    function candidate({offset}, event) {
      const p = point(event);
      const next = p.y - offset;
      return {next, legal: p.x >= x && p.x <= 318 && Math.abs(next - target()) <= 1.5 * unit};
    }
    grip(tab, event => {
      stopMotion(); syncReset();
      return {offset: point(event).y - source()};
    }, [frame], {
      preview(origin, event, moved) {
        const {next, legal} = candidate(origin, event);
        draw(!moved ? source() : legal ? target() : clamp(next, docked, staged), source(), moved && legal);
        redrawTab(tab, describePreview, moved && legal ? (inProduct ? 'Release to set 23 aside.' : 'Release to count the extra 23 again.') :
          (inProduct ? 'Slide the extra row down to staging.' : 'Slide the extra row up to the 14-row line.'));
      },
      clear() {
        draw(source());
        redrawTab(tab, describePreview, '');
      },
      finish(origin, event, moved) {
        if (moved && candidate(origin, event).legal) commit(!inProduct);
      },
    });
    render(); syncReset();
    return () => commit(true, true);
  }

  function fourCopies(parts) {
    const {scene, current, equation, actions, status} = parts;
    const {frame, art} = diagram(scene, 'product-copies', 427);
    const top = 47, bottom = 179, rowHeight = (bottom - top) / 4;
    const names = ['thousands', 'empty hundreds', 'tens', 'ones'];
    const widths = [2000, 0, 30, 6];
    const edges = [24, 119, 119, 233, 299];
    const centers = [46, 119, 195, 273];
    const schematic = element(scene, 'p', 'representation-product-note', 'Four equal rows. Strip widths are schematic; the empty hundreds place has no width.');
    // Keep the drawing note before the diagram, including at narrow widths.
    scene.insertBefore(schematic, frame);
    const columns = widths.map((width, i) => {
      const l = edges[i], w = edges[i + 1] - l;
      const strip = width ? box(art, [l, top, w, bottom - top], {'data-place-strip': names[i]}) :
        path(art, `M ${l} ${top - 9} V ${bottom + 8}`, {'data-place-strip': names[i], 'stroke-width': 2, 'stroke-dasharray': '4 3'});
      return {strip, l, w};
    });
    for (let row = 1; row < 4; row++) path(art, `M 24 ${top + row * rowHeight} H 299`, {stroke: rule});
    const drawn = widths.map((width, i) => {
      const {strip, l, w} = columns[i];
      const center = centers[i];
      svgLabel(art, center, 28, width ? number(width) : '0 hundreds');
      const check = svgLabel(art, center, bottom + 24, width ? number(width * 4) : '0');
      return {i, strip, check, name: names[i], sumText: number(width * 4), l, w};
    });
    let tallied = new Set(), hundredTrade = false, onesTrade = false;
    const all = () => tallied.size === widths.length;
    const canTally = group => !tallied.has(group.i);

    const tallyButtons = drawn.map(group => {
      const control = button(actions, 'tally-place', group.i === 1 ? 'Mark the empty hundreds place' : `Tally ${group.name}`);
      control.addEventListener('click', () => tally(group));
      return control;
    });

    // Each token denotes one unit of its column, not a proportional length.
    // Keep the tens from the original strips separate from any tens made of ones.
    const ledgerX = [4, 83, 162, 241], ledgerCenter = ledgerX.map(x => x + 37);
    svgLabel(art, 160, 237, 'Ledger · same value after trades');
    ledgerX.forEach((x, i) => {
      box(art, [x, 250, 74, 163], {stroke: rule});
      svgLabel(art, ledgerCenter[i], 277, ['1,000s', '100s', '10s', '1s'][i]);
    });
    const ledger = svg(art, 'g', {'data-place-ledger': ''});
    const tokens = svg(ledger, 'g', {transform: 'translate(0 -22)'});
    const counts = (h = hundredTrade, o = onesTrade) => [
      tallied.has(0) ? 8 : 0, h ? 1 : 0,
      (tallied.has(2) ? (h ? 2 : 12) : 0) + (o ? 2 : 0), tallied.has(3) ? (o ? 4 : 24) : 0,
    ];
    function drawLedger() {
      tokens.replaceChildren();
      const [thousands, hundreds] = counts();
      function unit(i, x, y, w, height, source, id) {
        return box(tokens, [ledgerX[i] + x, y, w, height], {fill: soft, 'data-unit': [1000, 100, 10, 1][i],
          'data-origin': source, 'stroke-width': 1, ...(id ? {'data-piece': id} : {})});
      }
      function mark(i, x, y, w, h, id) {
        box(tokens, [ledgerX[i] + x, y, w, h], {fill: soft, stroke: action, 'stroke-width': .5, 'data-piece': id});
      }
      for (let j = 0; j < thousands; j++) unit(0, 15 + j % 4 * 12, 350 + Math.floor(j / 4) * 19, 9, 15, 'thousands');
      if (hundreds) {
        unit(1, 19, 350, 36, 26, 'tens');
        for (let j = 0; j < 10; j++) mark(1, 19 + j % 5 * 7.2, 350 + Math.floor(j / 5) * 13, 7.2, 13, `tens-${j}`);
      } else if (tallied.has(1)) svgLabel(tokens, ledgerCenter[1], 375, '0');
      if (tallied.has(2)) {
        if (!hundredTrade) {
          box(tokens, [ledgerX[2] + 6, 344, 60, 34], {stroke: rule, 'stroke-dasharray': '3 2'});
          for (let j = 0; j < 10; j++) unit(2, 12 + j % 5 * 10, 348 + Math.floor(j / 5) * 15, 5, 11, 'tens', `tens-${j}`);
        }
        for (let j = 0; j < 2; j++) unit(2, 12 + j * 10, 387, 5, 11, 'tens');
      }
      if (tallied.has(3)) {
        for (let batch = 0; batch < 2; batch++) {
          if (onesTrade) {
            unit(2, 29 + 20 * batch, 383, 17, 20, 'ones');
            for (let j = 0; j < 10; j++) mark(2, 29 + 20 * batch + j % 2 * 8.5, 383 + Math.floor(j / 2) * 4, 8.5, 4, `ones-${batch}-${j}`);
          } else {
            box(tokens, [ledgerX[3] + 6, 337 + batch * 25, 60, 24], {stroke: rule, 'stroke-dasharray': '3 2'});
            for (let j = 0; j < 10; j++) unit(3, 12 + j % 5 * 10, 340 + batch * 25 + Math.floor(j / 5) * 10, 6, 6, 'ones', `ones-${batch}-${j}`);
          }
        }
        for (let j = 0; j < 4; j++) unit(3, 12 + j * 10, 397, 6, 6, 'ones');
      }
    }
    const motions = new Set();
    const syncReset = () => parts.setResetAvailable?.(tallied.size > 0 || motions.size > 0);
    function animate(node, keyframes, timing, cleanup = () => {}) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cleanup(); return; }
      const motion = node.animate(keyframes, timing);
      motions.add(motion);
      motion.onfinish = () => { motions.delete(motion); cleanup(); syncReset(); };
      motion.oncancel = cleanup;
    }
    function stopMotion() { motions.forEach(motion => motion.cancel()); motions.clear(); }
    function pieces() { return [...tokens.querySelectorAll('[data-piece]')]; }
    function movePieces(before) {
      const scale = art.getBoundingClientRect().width / 320;
      if (!scale) return;
      for (const node of pieces()) {
        const from = before.get(node.dataset.piece);
        if (!from) continue;
        const to = node.getBoundingClientRect();
        const x = (from.x - to.x) / scale, y = (from.y - to.y) / scale;
        if (Math.hypot(x, y) < 1 || !to.width || !to.height) continue;
        node.style.transformBox = 'fill-box';
        node.style.transformOrigin = 'top left';
        animate(node, [{transform: `translate(${x}px, ${y}px) scale(${from.width / to.width},${from.height / to.height})`},
          {transform: 'none'}], {duration: 390, easing: 'ease-in-out'});
      }
    }
    const tensMessages = ['Trade 10 tens for 1 hundred', 'Trade the new hundred back for 10 tens'];
    const onesMessages = ['Trade 20 ones for 2 tens', 'Trade the 2 new tens back for 20 ones'];
    const tensButton = button(actions, 'trade-tens', tensMessages[0]);
    const onesButton = button(actions, 'trade-ones', onesMessages[0]);
    const undoTally = button(actions, 'undo-tally', 'Undo the last tally');
    undoTally.addEventListener('click', () => {
      if (hundredTrade || onesTrade || !tallied.size) return;
      stopMotion();
      tallied.delete([...tallied].at(-1));
      commit('Undid the last tally.');
    });
    function render() {
      const focused = document.activeElement;
      drawn.forEach((group, i) => {
        const counted = !canTally(group);
        visible(group.check, counted);
        if (i === 1) group.strip.setAttribute('stroke-width', counted ? 3 : 2);
        else group.strip.setAttribute('fill', counted ? soft : paper);
        available(tallyButtons[i], !counted);
      });
      drawLedger();
      tensButton.textContent = tensMessages[Number(hundredTrade)];
      onesButton.textContent = onesMessages[Number(onesTrade)];
      available(tensButton, all());
      available(onesButton, all());
      available(undoTally, tallied.size > 0 && !hundredTrade && !onesTrade);
      if (tallyButtons.includes(focused) && focused.disabled) {
        (tallyButtons.find(b => !b.disabled) || tensButton).focus({preventScroll: true});
      }
      if (focused === undoTally && undoTally.disabled) tallyButtons.find(b => !b.disabled)?.focus({preventScroll: true});
      syncReset();
      const subtotals = drawn.filter(group => !canTally(group)).map(group => `${group.name}: ${group.sumText}`);
      const units = counts();
      current.textContent = (subtotals.length ? `Tallied ${subtotals.join('; ')}.` : 'No place tallied.') + (all() ?
        ` In the ledger: ${units[0]} thousands, ${units[1]} ${units[1] === 1 ? 'hundred' : 'hundreds'}, ${units[2]} tens and ${units[3]} ones. The input hundreds place stays empty.${hundredTrade || onesTrade ? ' Reverse the trades before undoing a tally.' : ''}` : ' Tally all four places before trading.');
      equation.textContent = all() ? '4 × 2,036 = 8,000 + 0 + 120 + 24 = 8,144' : '4 × (2,000 + 0 + 30 + 6)';
    }
    function commit(message) {
      render();
      status.textContent = `${message} ${current.textContent}${all() && !hundredTrade && !onesTrade ? ` ${equation.textContent}.` : ''}`;
    }
    function tally(group) {
      interrupt(frame);
      if (!canTally(group)) {
        status.textContent = `Already tallied: ${group.name}.`;
        return;
      }
      stopMotion();
      tallied.add(group.i);
      commit(group.i === 1 ? 'Marked the input hundreds place as empty.' : `Tallied ${group.name}.`);
      const sweep = group.w ? box(art, [group.l, top, group.w, bottom - top], {stroke: action, 'stroke-width': 2}) : group.strip;
      animate(sweep, group.w ? [{clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0 0)'}] :
        [{stroke: action, opacity: .45}, {stroke: ink, opacity: 1}], {duration: 310, easing: 'ease-out'},
      () => { if (group.w) sweep.remove(); });
      syncReset();
    }
    function trade(kind) {
      interrupt(frame);
      if (!all()) {
        status.textContent = 'Tally all four places, including the empty hundreds place, before trading.';
        return;
      }
      const before = new Map(pieces().map(piece => [piece.dataset.piece, piece.getBoundingClientRect()]));
      stopMotion();
      if (kind === 'tens') {
        hundredTrade = !hundredTrade;
        commit(hundredTrade ? 'Bundled ten of the twelve original tens into one hundred.' : 'Split the new hundred back into ten tens.');
      } else {
        onesTrade = !onesTrade;
        commit(onesTrade ? 'Bundled twenty ones into two tens; four ones are left.' : 'Split the two tens made from ones back into twenty ones.');
      }
      movePieces(before);
      syncReset();
    }
    tensButton.addEventListener('click', () => trade('tens'));
    onesButton.addEventListener('click', () => trade('ones'));
    render();
    return () => {
      interrupt(frame);
      stopMotion();
      tallied = new Set();
      hundredTrade = false;
      onesTrade = false;
      commit('Reset.');
    };
  }

  return {
    'two-axis-product-region-tally': {
      title: 'Make two written rows, then check by columns',
      instruction: 'How can the same four regions give two ways to find 23 × 14?',
      setup: rectangleTally,
    },
    'product-one-extra-row': {
      title: 'Take away one whole row of 23',
      instruction: 'How can 15 rows help you find 14 × 23? Set aside the bottom row with the button or slide it down using its attached arrow. Put it back to reverse the check.',
      setup: extraRow,
    },
    'four-copies-place-value': {
      title: 'Tally four copies and trade by place',
      instruction: 'How can four copies of 2,036 make a new hundred when each copy has zero hundreds? Tally each place across all four copies, then trade the ledger units to find out.',
      setup: fourCopies,
    },
  };
}
