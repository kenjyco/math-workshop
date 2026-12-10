const ink = 'var(--ink)';
const paper = 'var(--surface)';
const soft = 'var(--soft)';
const blue = 'var(--action-ink)';
const edge = 'var(--boundary)';
const names = {1: 'Penny', 5: 'Nickel', 10: 'Dime', 25: 'Quarter'};
const cents = n => `${n}¢`;
const decimal = n => `0.${String(n).padStart(2, '0')}`;
const inside = ({x, y}, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

function drawing(ui, parent) {
  const make = (tag, attrs) => ui.svg(parent, tag, attrs);
  return {
    text(x, y, value, size = 16) {
      const node = ui.svgLabel(parent, x, y, value);
      node.style.fontSize = `${size}px`;
      return node;
    },
    box(x, y, width, height, fill = 'none', stroke = ink, attrs) {
      return make('rect', {x, y, width, height, fill, stroke, ...attrs});
    },
    path(d, stroke = ink, width = 1.5, attrs) {
      return make('path', {d, stroke, 'stroke-width': width, fill: 'none', ...attrs});
    },
    dot(cx, cy, r, fill, stroke = ink) {
      return make('circle', {cx, cy, r, fill, stroke, 'stroke-width': 1.5});
    },
    bracket(left, right, y, color = ink, attrs) {
      return make('path', {d: `M ${left} ${y - 5} v 5 H ${right} v -5`,
        fill: 'none', stroke: color, 'stroke-width': 2, ...attrs});
    },
    coin(x, y, value, radius = 19) {
      const node = make('g', {'data-coin': value, transform: `translate(${x} ${y})`});
      const g = drawing(ui, node);
      g.dot(0, 0, radius, soft);
      g.text(0, 5, cents(value), 15);
      return g;
    },
  };
}

// Geometry below this group can be redrawn without replacing a grip or a focused button.
function board(ui, panel, kind, height) {
  const chart = ui.diagram(panel.scene, kind, height);
  const layer = ui.svg(chart.art, 'g', {});
  const draw = drawing(ui, layer);
  function announce() {
    panel.status.textContent = `${panel.current.textContent} ${panel.equation.textContent}`;
  }
  function action(key, name, run) {
    const button = ui.button(panel.actions, key, name);
    button.addEventListener('click', () => {
      ui.interrupt(chart.frame);
      run();
    });
    return button;
  }
  function drag(tab, start, preview, drop, restore) {
    ui.grip(tab, start, [chart.frame], {
      preview(snapshot, event, moved) {
        ui.redrawTab(tab, panel.describePreview, preview(snapshot, chart.point(event), moved));
      },
      clear() {
        restore();
        ui.redrawTab(tab, panel.describePreview, '');
      },
      finish(snapshot, event, moved) {
        if (moved) drop(snapshot, chart.point(event));
        return false; // These diagram tabs are visual handles; the native actions are below.
      },
    });
  }
  return {...chart, draw, action, drag, announce, clear: () => layer.replaceChildren()};
}

// Each visual interpolation has one logical destination. Interruptions start
// from the geometry on screen, and resetting snaps to the exact entry state.
function transition(draw, initial, settled) {
  let shown = initial, pending = 0;
  function snap(value) {
    cancelAnimationFrame(pending);
    pending = 0;
    shown = value;
    draw(shown);
  }
  return {
    snap,
    get busy() { return Boolean(pending); },
    move(to) {
      cancelAnimationFrame(pending);
      const from = shown, start = performance.now();
      if (from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { snap(to); return; }
      function tick(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 320));
        shown = from + (to - from) * (t * t * (3 - 2 * t));
        draw(shown);
        if (t < 1) pending = requestAnimationFrame(tick);
        else { pending = 0; settled(); }
      }
      pending = requestAnimationFrame(tick);
    },
  };
}

function grid(d, x, y, size, count, {rowOutline = 0, ghost = false} = {}) {
  const step = size / 10;
  for (let i = 0; i < 100; i++) {
    const fill = i >= count ? paper : ghost ? soft : blue;
    const cx = x + i % 10 * step, cy = y + Math.floor(i / 10) * step;
    const rowUnit = i < rowOutline * 10;
    d.box(cx, cy, step, step, fill, rowUnit ? fill : i < count && fill === blue ? paper : edge,
      {'data-filled': i < count ? 'true' : 'false', 'stroke-width': .65});
    if (i < count && ghost) {
      d.path(`M ${cx + 2} ${cy + step - 2} l ${step - 4} ${4 - step}`, ink, 1);
    }
  }
  d.box(x, y, size, size, 'none', ink, {'stroke-width': 1.5});
  for (let row = 0; row < rowOutline; row++) {
    d.box(x, y + row * step, size, step, 'none', paper, {'stroke-width': 1.6});
  }
}

function unitLine(d, y) {
  const left = 20, right = 300;
  const at = n => left + (right - left) * n / 100;
  d.path(`M ${left} ${y} H ${right}`);
  for (let i = 0; i <= 100; i++) {
    const tenth = i % 10 === 0;
    d.path(`M ${at(i)} ${y} v ${tenth ? 9 : 4}`, tenth ? ink : edge, tenth ? 1.5 : .75);
  }
  d.text(left, y + 28, '0');
  d.text(right, y + 28, '1');
  return at;
}

function compose(ui, panel) {
  const b = board(ui, panel, 'compose-hundredths', 291);
  const d = b.draw;
  let asCells = false, count = 0;
  const x = 22, y = 39, s = 17, w = 10 * s;
  d.text(x + w / 2, 23, '1 whole grid');
  const cells = Array.from({length: 100}, (_, i) => d.box(x + i % 10 * s, y + Math.floor(i / 10) * s, s, s,
    i < 30 ? blue : paper, i < 30 ? blue : edge, {'data-filled': String(i < 30), 'stroke-width': .75}));
  const cuts = ui.svg(b.art, 'g', {'data-cell-cuts': ''});
  for (let i = 1; i < 10; i++) ui.svg(cuts, 'path', {
    d: `M ${x + i * s} ${y} v ${3 * s}`, stroke: paper, 'stroke-width': 1,
  });
  for (let i = 1; i < 3; i++) d.path(`M ${x} ${y + i * s} h ${w}`, paper, 1);
  d.path(`M ${x} ${y + 3 * s} h ${w}`, ink, 2);
  d.box(x, y, w, w, 'none', ink, {'stroke-width': 1.5});
  d.path(`M ${x + w + 2} ${y} h 6 v ${3 * s} h -6`, ink, 2);
  const group = d.text(259, 60, '');
  const unit = d.text(259, 79, '', 14);
  const extra = d.text(251, 111, '');
  d.text(251, 130, 'in row 4', 15);
  const at = unitLine(d, 251);
  const span = d.path('', blue, 3);
  const point = d.dot(at(30), 251, 4.5, blue);
  const name = d.text(at(30), 234, '0.30');
  // The line fill and the point advance together; the dot stays fixed on rename.
  const position = transition(n => {
    point.setAttribute('cx', at(n));
    span.setAttribute('d', `M ${at(0)} 251 H ${at(n)}`);
  }, 30, syncReset);
  const reveal = transition(n => cuts.setAttribute('opacity', n), 0, syncReset);
  function syncReset() { panel.setResetAvailable?.(asCells || count !== 0 || position.busy || reveal.busy); }
  const rename = b.action('name-rows', 'Show the cells in the three rows', () => { asCells = true; render(); });
  const groupRows = b.action('group-rows', 'Group the cells into rows again', () => { asCells = false; render(); });
  const add = b.action('add-cell', 'Add one hundredth', () => { count++; render(); });
  const remove = b.action('remove-cell', 'Remove one hundredth', () => { count--; render(); });
  function render(snap = false) {
    const total = 30 + count, method = snap ? 'snap' : 'move';
    position[method](total);
    reveal[method](Number(asCells));
    group.textContent = asCells ? '30 cells' : '3 rows';
    unit.textContent = asCells ? '30 hundredths' : '3 tenths';
    extra.textContent = `${count} extra`;
    name.setAttribute('x', at(total));
    name.textContent = decimal(total);
    cells.slice(30, 37).forEach((cell, i) => ui.setAttributes(cell, {
      fill: i < count ? soft : paper, stroke: i < count ? ink : edge, 'data-filled': String(i < count),
    }));
    rename.disabled = asCells;
    groupRows.disabled = !asCells || count > 0;
    add.disabled = !asCells || count >= 7;
    remove.disabled = count === 0;
    panel.current.textContent = !asCells ? 'Three full rows are three tenths. Show the cells in those rows before adding hundredths.' :
      `${count ? `${count} extra ${count === 1 ? 'cell' : 'cells'} in row four. Remove them to group by rows again.` : 'Each shaded row contains 10 cells. The 30 cells reach the same point as the three rows.'} ${70 - count} of 100 cells are empty.`;
    panel.equation.textContent = count ? `30/100 + ${count}/100 = ${total}/100 = ${decimal(total)}` :
      asCells ? '3/10 = 30/100 = 0.30' : '3/10 = 0.30';
    b.announce();
    syncReset();
  }
  render(true);
  return () => { asCells = false; count = 0; render(true); };
}

function compare(ui, panel) {
  const b = board(ui, panel, 'compare-decimal-places', 354);
  const d = b.draw;
  const seven = ui.dragTab(b.frame, 'Drag 7 to the other decimal place', '7');
  let inTenths = true, trailingZero = false;
  const pos = [131, 247];
  const target = (tenths, p) => inside(p, pos[+tenths] - 51, 39, pos[+tenths] + 51, 113);
  const name = tenths => tenths ? trailingZero ? '0.70' : '0.7' : '0.07';
  const indicator = drawing(ui, b.art).dot(216, 314, 4.5, blue);
  const position = transition(progress => {
    b.place(seven, pos[0] + (pos[1] - pos[0]) * progress, 76);
    indicator.setAttribute('cx', 20 + 2.8 * (70 - 63 * progress));
  }, 0, syncReset);
  function syncReset() { panel.setResetAvailable?.(!inTenths || trailingZero || position.busy); }

  function draw(tenths) {
    b.clear();
    d.text(131, 26, 'Tenths');
    d.text(247, 26, 'Hundredths');
    d.text(26, 85, '0', 26);
    d.text(56, 85, '.', 26);
    pos.forEach((x, i) => {
      const active = i === (tenths ? 0 : 1);
      d.box(x - 51, 39, 102, 74, active ? soft : paper, ink,
        {rx: 5, 'stroke-dasharray': active ? 'none' : '5 3'});
      if (!active && (!tenths || trailingZero)) d.text(x, 85, '0', 26);
    });
    for (const [isTenths, x, amount, label] of [[false, 20, 7, '0.07 · 7 cells'], [true, 180, 70, '0.70 · 7 rows']]) {
      const active = isTenths === tenths;
      if (active) d.box(x - 4, 147, 128, 128, 'none', ink, {'stroke-width': 2});
      d.text(x + 60, 136, label);
      grid(d, x, 151, 120, amount, {ghost: !active, rowOutline: active && tenths ? 7 : 0});
    }
    const at = unitLine(d, 314);
    for (const amount of [7, 70]) {
      const active = amount === (tenths ? 70 : 7);
      const x = at(amount);
      d.dot(x, 314, 4.5, paper);
      d.path(`M ${x} 308 v -8`, ink, active ? 2 : 1);
      d.text(x, 293, active ? name(tenths) : decimal(amount));
    }
  }
  function commit() {
    draw(inTenths);
    panel.current.textContent = inTenths
      ? `The 7 is in tenths. Seven full rows cover 70 of 100 cells, and the point is at ${name(true)}. ${trailingZero ? 'The trailing zero means no extra hundredths.' : 'No extra hundredths are written.'}`
      : 'The 7 is in hundredths. The zero in tenths holds that place. Seven cells are filled. Move 7 to tenths to try adding a trailing zero.';
    panel.equation.textContent = inTenths ? `${name(true)} = 7/10 = 70/100` : '0.07 = 7/100 < 7/10';
    move.textContent = inTenths ? 'Move 7 to hundredths' : 'Move 7 to tenths';
    zero.textContent = inTenths && trailingZero ? 'Remove the trailing zero' : 'Add a trailing zero';
    zero.disabled = !inTenths;
    syncReset();
    b.announce();
  }
  const progress = x => ui.clamp((x - pos[0]) / (pos[1] - pos[0]), 0, 1);
  function shift() {
    inTenths = !inTenths;
    position.move(Number(!inTenths));
    commit();
  }
  b.drag(seven, event => {
    position.snap(Number(!inTenths));
    syncReset();
    return {from: inTenths, dx: b.point(event).x - pos[Number(!inTenths)]};
  }, ({from, dx}, p, moved) => {
    if (!moved) return '';
    const legal = target(from, p);
    draw(legal ? !from : from);
    position.snap(progress(p.x - dx));
    return legal ? `${name(!from)}: ${from ? '7 cells instead of 7 rows' : '7 rows instead of 7 cells'}.`
      : `Move 7 into the ${from ? 'hundredths' : 'tenths'} slot.`;
  }, ({from, dx}, p) => {
    if (target(from, p)) { position.snap(progress(p.x - dx)); shift(); }
  }, () => { draw(inTenths); position.snap(Number(!inTenths)); });
  const move = b.action('move-seven', 'Move 7 to hundredths', shift);
  const zero = b.action('trailing-zero', 'Add a trailing zero', () => { trailingZero = !trailingZero; commit(); });
  position.snap(0);
  commit();
  return () => { inTenths = true; trailingZero = false; position.snap(0); commit(); };
}

function trade(ui, panel) {
  const b = board(ui, panel, 'trade-coins', 275);
  const d = b.draw;
  const groups = [[25, 5], [10, 10, 10]];
  let onMat = 0;
  d.box(12, 9, 296, 110, paper, ink, {rx: 6});
  d.path('M 95 41 V 106', edge);
  d.text(160, 31, 'Stamp mat · 40¢');
  const common = d.coin(53, 67, 10, 17);
  common.text(0, 33, 'Stays', 15);
  d.box(12, 158, 296, 110, paper, ink, {rx: 6, 'stroke-dasharray': '5 3'});
  d.text(160, 253, 'Exchange tray · 30¢');
  const moving = groups.map((coins, index) => {
    const layer = ui.svg(b.art, 'g', {'data-coin-group': index});
    const g = drawing(ui, layer);
    coins.forEach((value, i) => {
      const x = (i - (coins.length - 1) / 2) * (coins.length === 2 ? 58 : 42);
      const coin = g.coin(x, 0, value, value === 25 ? 20 : value === 5 ? 17 : 16);
      coin.text(0, 31, names[value], 14);
    });
    g.bracket(-64, 64, 38, blue);
    return layer;
  });
  const transfer = transition(progress => {
    // The groups pass on different paths. Their coins never change value or
    // vanish, and the dime at the left is outside both travelling groups.
    const pass = Math.sin(Math.PI * progress);
    const x = [195 - 94 * pass, 195 + 48 * pass];
    const y = [65 + 127 * progress, 192 - 127 * progress];
    moving.forEach((group, i) => group.setAttribute('transform', `translate(${x[i]} ${y[i]})`));
  }, 0, syncReset);
  function syncReset() { panel.setResetAvailable?.(onMat !== 0 || transfer.busy); }
  const swap = b.action('trade', '', () => commit(1 - onMat));
  function commit(mat, snap = false) {
    onMat = mat;
    if (snap) transfer.snap(mat);
    else transfer.move(mat);
    swap.textContent = mat ? 'Trade three dimes for a quarter and nickel' : 'Trade quarter and nickel for three dimes';
    panel.current.textContent = mat === 0
      ? 'Three coins pay 40¢: the dime that stays, plus a quarter and a nickel.'
      : 'Four coins pay 40¢: the dime that stays, plus three more dimes. The coin count changed, but the value did not.';
    const values = groups[mat].map(cents).join(' + ');
    panel.equation.textContent = `10¢ + (${values}) = 10¢ + 30¢ = 40¢`;
    syncReset();
    b.announce();
  }
  commit(0, true);
  return () => commit(0, true);
}

function countUp(ui, panel) {
  const b = board(ui, panel, 'coins-to-dollar', 588);
  const d = b.draw;
  const values = [1, 1, 1, 5, 10];
  const price = 82, dollar = 100;
  const stops = values.reduce((all, value) => [...all, all.at(-1) + value], [price]);
  let used = 0, restored = false;
  const at = n => 34 + 252 * (n - price) / (dollar - price);
  const payX = n => 30 + 260 * n / dollar;
  const slot = i => 40 + 60 * i;

  function draw(n, paid) {
    b.clear();
    d.text(160, 21, 'Change coins');
    values.forEach((v, i) => {
      if (i >= n) d.coin(slot(i), 51, v, 18);
      else d.dot(slot(i), 51, 18, paper, edge);
    });
    if (n < values.length) d.path(`M ${slot(n) - 13} 76 h 26`, blue, 3);
    d.box(14, 112, 292, 284, paper, ink, {rx: 5});
    d.text(160, 137, 'Count up · one space is 1¢');
    d.path(`M ${at(price)} 356 H ${at(dollar)}`);
    for (let i = price; i <= dollar; i++) {
      d.path(`M ${at(i)} 356 v ${[82, 85, 90, 100].includes(i) ? 9 : 5}`, ink);
    }
    [[82, '82¢'], [85, '85¢'], [90, '90¢'], [100, '$1']].forEach(([v, text]) => d.text(at(v), 384, text));
    for (let i = 0; i < n; i++) {
      const x0 = at(stops[i]), x1 = at(stops[i + 1]), y = 180 + 38 * i;
      d.path(`M ${x0} ${y + 6} v -6 H ${x1} v 6`, blue, 2);
      d.path(`M ${x1 - 5} ${y - 4} L ${x1} ${y} l -5 4`, blue, 1.5);
      d.path(`M ${x1} ${y + 7} V 351`, edge, .8, {'stroke-dasharray': '2 3'});
      d.path(`M ${x0} ${y + 7} v 10`, ink, 1);
      if (i === 0) d.path(`M ${x0} ${y + 19} V 351`, edge, .8, {'stroke-dasharray': '2 3'});
      // Keep the nickel on its own row, clear of the preceding penny.
      // The dime ends at the right edge, so its coin sits above the jump.
      const above = values[i] === 10;
      const coinX = above ? (x0 + x1) / 2 : x1 + 28;
      if (above) d.path(`M ${coinX} ${y - 4} V ${y}`, edge, 1);
      else d.path(`M ${x1 + 5} ${y} H ${coinX - 17}`, edge, 1);
      d.coin(coinX, y - (above ? 20 : 0), values[i], 16);
    }
    d.dot(at(stops[n]), 356, 4.5, blue);
    const complete = n === values.length;
    if (complete) {
      d.bracket(at(price), at(dollar), 413, blue);
      d.text(160, 437, '18¢ of change');
    }
    d.box(14, 465, 292, 113, paper, ink, {rx: 5});
    d.text(160, 491, 'Price + change');
    d.box(payX(0), 514, payX(price) - payX(0), 24, soft, ink);
    d.text((payX(price) + payX(0)) / 2, 532, '82¢ price');
    d.box(payX(price), 514, payX(dollar) - payX(price), 24, paid ? soft : paper, ink,
      {'stroke-dasharray': paid ? 'none' : '4 2'});
    if (paid) {
      d.text((payX(price) + payX(dollar)) / 2, 532, '18¢');
      d.bracket(payX(price), payX(dollar), 544, blue);
      d.text(135, 564, '100¢ paid = $1');
    } else {
      d.text(160, 564, complete ? '18¢ ready to add' : 'Reach $1 first');
    }
  }
  function commit(n, paid, reversed = false) {
    used = n;
    restored = paid;
    panel.setResetAvailable?.(used !== 0 || restored);
    draw(used, restored);
    const total = stops[n], changeValue = total - price;
    const complete = total === dollar;
    add.disabled = complete;
    add.textContent = complete ? 'All five coins counted' : `Add a ${names[values[n]].toLowerCase()} (${cents(values[n])})`;
    undo.disabled = !n || paid;
    check.disabled = !complete;
    check.textContent = paid ? 'Back to jump chart' : 'Put change next to price';
    panel.current.textContent = paid ? 'The price and change make $1. Go back to the jump chart to undo a jump.'
      : complete ? 'Five coins reach $1. Put their 18¢ of change next to the 82¢ price.' :
        `${reversed ? `The endpoint returns to ${cents(total)}.` : n ?
          `The last coin moved the point from ${cents(stops[n - 1])} to ${cents(total)}.` : 'Start at the 82¢ price.'} Count up to $1 before putting change next to the price.`;
    panel.equation.textContent = paid ? '82¢ price + 18¢ change = 100¢ paid = $1'
      : `${cents(price)} price + ${cents(changeValue)} change counted = ${cents(total)}${complete ? ' = $1' : ''}`;
    b.announce();
  }
  const add = b.action('next-coin', '', () => { if (used < values.length) commit(used + 1, false); });
  const undo = b.action('undo-coin', 'Undo last jump', () => { if (used && !restored) commit(used - 1, false, true); });
  const check = b.action('restore-dollar', '', () => { if (used === values.length) commit(used, !restored); });
  commit(0, false);
  return () => commit(0, false);
}

export function specifications(ui) {
  return {
    'compose-tenths-hundredths-grid': {
      title: 'Count the same rows in hundredths',
      instruction: 'Does counting three shaded tenths as cells move the point on the line? Show the cells, then add or remove hundredths in the next row and watch the point.',
      setup: panel => compose(ui, panel),
    },
    'compare-decimal-digit-units': {
      title: 'Move the seven to another place',
      instruction: 'When does the value change: when you move the 7, or when you add a zero after it? Move the digit by dragging or using the button. Pair each number with its grid and point.',
      setup: panel => compare(ui, panel),
    },
    'trade-coins-at-fixed-value': {
      title: 'Pay the same price with different coins',
      instruction: 'Can different coins pay the same 40¢? Trade the two bracketed groups. The dime at the left stays. Count the values, not the sizes of the coins.',
      setup: panel => trade(ui, panel),
    },
    'count-coins-to-a-dollar': {
      title: 'Count the change up to a dollar',
      instruction: 'How much change takes you from the 82¢ price to $1? Each coin makes a jump worth its value.',
      setup: panel => countUp(ui, panel),
    },
  };
}
