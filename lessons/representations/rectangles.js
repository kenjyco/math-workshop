const ink = 'var(--ink)';
const blue = 'var(--action-ink)';
const muted = 'var(--boundary)';
const soft = 'var(--soft)';
const paper = 'var(--surface)';
const dash = {'stroke-dasharray': '5 4'};
const range = n => Array.from({length: n}, (_, i) => i);
const positions = rows => rows.flatMap((n, r) => range(n).map(c => ({r, c})));
const near = (a, b, radius) => Math.hypot(a.x - b.x, a.y - b.y) <= radius;
const middle = ([a, b]) => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
const between = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => ({x: between(a.x,b.x,t), y: between(a.y,b.y,t)});
const sideOrder = ['A', 'B', 'C', 'D'];

function board(ui, {scene, actions, current, equation, status, describePreview, setResetAvailable}, name, height) {
  const {frame, art, point} = ui.diagram(scene, `rectangles-${name}`, height);
  const drawing = ui.svg(art, 'g', {'pointer-events': 'none'});
  const hits = ui.svg(art, 'g', {});
  const box = (parent, x, y, width, height, attrs = {}) =>
    ui.svg(parent, 'rect', {x, y, width, height, fill: 'none', ...attrs});
  const line = (parent, {x: x1, y: y1}, {x: x2, y: y2}, attrs = {}) =>
    ui.svg(parent, 'line', {x1, y1, x2, y2, stroke: ink, ...attrs});
  const dot = (parent, {x: cx, y: cy}, r, attrs = {}) => ui.svg(parent, 'circle', {cx, cy, r, fill: ink, ...attrs});
  const label = (parent, x, y, text, attrs = {}) => {
    const node = ui.svgLabel(parent, x, y, text);
    ui.setAttributes(node, attrs);
    return node;
  };
  const path = (parent, points, attrs = {}, close = false) => ui.svg(parent, 'path', {
    d: points.map(({x, y}, i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + (close ? ' Z' : ''),
    fill: 'none', stroke: ink, ...attrs,
  });
  const hitBox = (x, y, w, h) => box(hits, x, y, w, h, {fill: 'transparent'});
  // 64 SVG units render just over 44 CSS px in a 222 px reader diagram.
  const hitDot = () => dot(hits, {x: 0, y: 0}, 32, {fill: 'transparent'});
  const enableHit = (node, enabled) => {
    node.style.display = enabled ? '' : 'none';
    node.style.pointerEvents = enabled ? 'all' : 'none';
  };
  const locate = (node, {x, y}) => ui.setAttributes(node, {cx: x, cy: y});
  let animation = 0, settle, shapeInMotion, interrupted;
  const isFocused = name === 'walk' || name === 'close-fence';
  function stop() {
    if (!animation) return;
    cancelAnimationFrame(animation); animation = 0; shapeInMotion = undefined; settle();
  }
  function animate(paint, finish, snapshot) {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    settle = finish;
    function tick(now) {
      const t = ui.clamp((now - start) / 430, 0, 1);
      if (t === 1 || frame.closest('[hidden]')) { animation = 0; shapeInMotion = undefined; finish(); return; }
      sample(t * t * (3 - 2 * t));
      animation = requestAnimationFrame(tick);
    }
    function sample(t) { shapeInMotion = snapshot?.(t); paint(t); }
    sample(0);
    animation = requestAnimationFrame(tick);
    setResetAvailable?.(true);
  }
  function choices(name) {
    const group = ui.element(scene, 'div', 'representation-actions');
    group.setAttribute('role','group'); group.setAttribute('aria-label',name);
    return group;
  }
  const act = (text, fn, parent = actions) => {
    const node = ui.button(parent, 'rectangle-action', text);
    node.addEventListener('click', () => {
      ui.interrupt(frame);
      interrupted = shapeInMotion;
      stop();
      try { fn(); } finally { interrupted = undefined; }
    });
    return node;
  };
  const pick = name => {
    const label = ui.element(actions, 'label', '', name);
    const select = ui.element(label, 'select');
    select.style.minHeight = '48px';
    select.addEventListener('change', () => { ui.interrupt(frame); stop(); });
    return select;
  };
  const options = (select, choices) => {
    const old = select.value;
    select.replaceChildren();
    for (const [value, text] of choices) ui.element(select, 'option', '', text).value = value;
    if (choices.some(([value]) => String(value) === old)) select.value = old;
  };
  const numbered = (select, n) => options(select, range(n).map(i => [i, String(i + 1)]));
  let message;
  const say = text => { status.textContent = text; };
  function feedback(text) {
    if (!message) {
      message = ui.element(scene, 'p', 'representation-current');
      message.style.margin = '0';
    }
    message.hidden = !text;
    message.textContent = text;
    if (text) { say(text); setResetAvailable?.(true); }
  }
  const commit = (text, math, announcement = '') => {
    if (message) feedback('');
    current.textContent = text;
    equation.textContent = math;
    if (announcement) say(`${announcement} ${text} ${math}`);
  };
  // Capture stays on the stable hit layer; the mathematical drawing can be redrawn
  // without replacing the captured node or moving a keyboard control.
  const drag = (node, begin, preview, finish, restore) => {
    ui.grip(node, event => { if (!isFocused) stop(); return begin(point(event)); }, [frame], {
      preview: (snapshot, event, moved) => {
        const text = snapshot && preview(snapshot, point(event), moved);
        node.classList.toggle('is-held', Boolean(text));
        describePreview(text || '');
      },
      clear: () => {
        node.classList.remove('is-held');
        describePreview('');
        restore();
      },
      finish(snapshot, event, moved) {
        if (snapshot) finish(snapshot, point(event), moved);
        return false; // SVG taps resolve here. Only the independent buttons use native clicks.
      },
    });
  };
  const draw = () => { drawing.replaceChildren(); return drawing; };
  return {box, line, dot, label, path, hitBox, hitDot, enableHit, locate, act, pick, options, numbered,
    say, feedback, commit, drag, draw, choices, animate, stop, interrupted: () => interrupted};
}

function lattice(x, y, u, rows) {
  const at = (c, r) => ({x: x + u * c, y: y + u * r});
  const center = (c, r) => at(c + .5, r + .5);
  return {at, center, u, cells: positions(rows)};
}

function cell(view, art, grid, c, r, attrs) {
  const {x, y} = grid.at(c, r);
  return view.box(art, x, y, grid.u, grid.u, {stroke: muted, 'stroke-width': 1.3, ...attrs});
}

function getCell(grid, p, inset = 0) {
  return grid.cells.find(({c, r}) => {
    const {x, y} = grid.at(c, r);
    return p.x > x + inset && p.x < x + grid.u - inset && p.y > y + inset && p.y < y + grid.u - inset;
  });
}

function corners(grid, w, h) {
  return [[0, 0], [w, 0], [w, h], [0, h]].map(([c, r]) => grid.at(c, r));
}

// The dashed outline is a menu target. It never contributes a mark or a tile.
function outlineTarget(view, art, {x, y}, point = false) {
  const r = point ? 21 : 27;
  view.box(art, x - r, y - r, 2 * r, 2 * r, {
    fill: 'none', stroke: ink, 'stroke-width': 3, 'stroke-dasharray': '6 4', rx: point ? r : 2,
  });
}

function countLocations(ui, context) {
  const v = board(ui, context, 'locations', 508);
  const u = 66;
  const grid = lattice(28, 55, u, [4, 4, 4]);
  const counters = lattice(28, 304, u, [4, 4, 4]);
  const modes = [
    {name: 'Interiors', item: 'square interiors', cols: 4, rows: 3, point: grid.center},
    {name: 'Crossings', item: 'line crossings', cols: 5, rows: 4, point: grid.at},
    {name: 'Dots', item: 'counter dots', cols: 4, rows: 3, point: counters.center},
  ];
  let mode = 0, marked = new Set();
  function targetBox(i, c, r) {
    if (i === 1) return {x: c * 64, y: grid.at(c, r).y - 32, width: 64, height: 64};
    return {...(i === 0 ? grid : counters).at(c, r), width: u, height: u};
  }
  const targets = modes.map(({rows, cols}, i) => positions(range(rows).map(() => cols)).map(({c, r}) => {
    const {x, y, width, height} = targetBox(i, c, r);
    return v.hitBox(x, y, width, height);
  }));
  const row = v.pick('Row (top to bottom)');
  const column = v.pick('Column (left to right)');
  const modePicker = v.choices('Choose what to count');
  const passes = modes.map(() => new Set());
  const buttons = modes.map(({name}, i) => v.act(`Count ${name.toLowerCase()}`, () => {
    if (i !== mode) select(i);
  }, modePicker));
  const selectedID = () => Number(row.value) * modes[mode].cols + Number(column.value);
  const mark = v.act('Mark this location', () => add([selectedID()]));
  const sweepRow = v.act('Sweep this row', () => add(idsIn('r', Number(row.value))));
  const sweepColumn = v.act('Sweep this column', () => add(idsIn('c', Number(column.value))));
  const clear = v.act('Clear marks in this view', () => { marked.clear(); render('Cleared marks.'); });
  function sync() {
    available(mark, !marked.has(selectedID()));
    available(sweepRow, idsIn('r', Number(row.value)).some(i => !marked.has(i)));
    available(sweepColumn, idsIn('c', Number(column.value)).some(i => !marked.has(i)));
    available(clear, marked.size > 0);
    context.setResetAvailable?.(mode !== 0 || passes.some(set => set.size) || row.value !== '0' || column.value !== '0');
  }
  for (const menu of [row, column]) menu.addEventListener('change', () => render('Target moved.'));
  function idsIn(axis, index) {
    const {cols, rows} = modes[mode];
    return positions(range(rows).map(() => cols)).flatMap(({c, r}, i) => (axis === 'r' ? r : c) === index ? [i] : []);
  }
  function show(marks = marked) {
    const art = v.draw();
    v.label(art, 160, 19, mode === 1 ? 'Meet at the lines' : 'Inside the squares');
    for (const {c, r} of grid.cells) {
      const selected = mode === 0 && marks.has(r * 4 + c);
      cell(v, art, grid, c, r, {fill: selected ? soft : paper});
      if (selected) {
        const {x, y} = grid.at(c, r);
        v.box(art, x + 2, y + 2, grid.u - 4, grid.u - 4, {stroke: blue, 'stroke-width': 3});
        v.label(art, x + u / 2, y + u / 2 + 6, '✓');
      }
    }
    if (mode === 1) for (const {r, c} of positions([5, 5, 5, 5])) {
      v.dot(art, grid.at(c, r), marks.has(r * 5 + c) ? 8 : 3,
        marks.has(r * 5 + c) ? {fill: paper, stroke: blue, 'stroke-width': 3} : {});
    }
    v.label(art, 160, 293, 'Separate counters');
    for (const {c, r} of counters.cells) {
      const selected = mode === 2 && marks.has(r * 4 + c);
      const p = counters.center(c, r);
      v.dot(art, p, selected ? 12 : 7, {fill: selected ? blue : ink});
      if (selected) v.dot(art, p, 15, {fill: 'none', stroke: blue, 'stroke-width': 2});
    }
    if (marks === marked) outlineTarget(v, art, modes[mode].point(+column.value, +row.value), mode !== 0);
  }
  function render(reason) {
    show();
    const {cols, rows, item} = modes[mode];
    sync();
    const target = `Row ${+row.value + 1}, column ${+column.value + 1} is ${marked.has(selectedID()) ? 'marked' : 'unmarked'}.`;
    v.commit(`${marked.size} of ${rows * cols} ${item} marked.${marked.size === rows * cols ? ` All ${rows} rows of ${cols} counted.` : ''} ${target}`,
      marked.size === rows * cols ? `${rows} × ${cols} = ${marked.size} ${item}` :
        `${marked.size} marked + ${rows * cols - marked.size} unmarked = ${rows * cols} ${item}`, reason);
  }
  function select(i, reason = '') {
    mode = i;
    marked = passes[i];
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(j === mode)));
    targets.forEach((nodes, i) => nodes.forEach(node => v.enableHit(node, i === mode)));
    v.numbered(row, modes[mode].rows);
    v.numbered(column, modes[mode].cols);
    row.value = column.value = '0';
    render(reason || (i ? `${modes[i].name} pass.` : 'Interiors pass.'));
  }
  function add(ids) {
    const before = marked.size;
    ids.forEach(i => marked.add(i));
    if (before === marked.size) return v.feedback('Already marked. Count each location only once.');
    render('Marked.');
  }
  function target(p) {
    const {cols, rows} = modes[mode];
    if (mode === 0) return getCell(grid, p, .75);
    return positions(range(rows).map(() => cols)).find(({c, r}) => {
      const {x, y, width, height} = targetBox(mode, c, r);
      return p.x >= x && p.x < x + width && p.y >= y && p.y < y + height;
    });
  }
  const id = ({c, r}) => r * modes[mode].cols + c;
  function sweep(snapshot, p) {
    const {start, axis} = snapshot;
    const end = target(p);
    return end && axis && (axis === 'r' ? end.r === start.r : end.c === start.c) ? end : null;
  }
  function begin(p) {
    const start = target(p);
    return start && {start, press: p, axis: null, offLane: false};
  }
  function preview(snapshot, p, moved) {
    const {start} = snapshot;
    const take = new Set(marked);
    take.add(id(start));
    if (moved) {
      updateLane(snapshot, p);
      const end = sweep(snapshot, p);
      if (end && !snapshot.offLane) {
        const axis = snapshot.axis === 'r' ? 'c' : 'r';
        const fixed = snapshot.axis;
        for (let i = Math.min(start[axis], end[axis]); i <= Math.max(start[axis], end[axis]); i++) {
          take.add(id({[axis]: i, [fixed]: start[fixed]}));
        }
      }
    }
    show(take);
    return moved ? 'Sweep from the first to the last location in one row or column.' : `Mark row ${start.r + 1}, column ${start.c + 1}.`;
  }
  function updateLane(snapshot, p) {
    const {press, start} = snapshot;
    const dx = Math.abs(p.x - press.x), dy = Math.abs(p.y - press.y);
    if (!snapshot.axis && Math.max(dx, dy) > 30) snapshot.axis = dx > dy ? 'r' : 'c';
    const origin = modes[mode].point(start.c, start.r);
    if ((snapshot.axis === 'r' && Math.abs(p.y - origin.y) > 33) ||
        (snapshot.axis === 'c' && Math.abs(p.x - origin.x) > 36)) snapshot.offLane = true;
  }
  function finish(snapshot, p, moved) {
    if (moved) updateLane(snapshot, p);
    const {start, axis, offLane} = snapshot;
    if (!moved && target(p) && id(target(p)) === id(start)) return add([id(start)]);
    const end = sweep(snapshot, p);
    if (moved && end && !offLane) {
      const varying = axis === 'r' ? 'c' : 'r';
      const last = modes[mode][axis === 'r' ? 'cols' : 'rows'] - 1;
      if (Math.min(start[varying], end[varying]) === 0 && Math.max(start[varying], end[varying]) === last) {
        return add(idsIn(axis, start[axis]));
      }
    }
    v.feedback('No new marks. Tap one location or sweep a full row or column.');
  }
  for (const node of targets.flat()) v.drag(node, begin, preview, finish, show);
  select(0);
  return () => { passes.forEach(set => set.clear()); select(0, 'Reset.'); };
}

function tileRegion(ui, context) {
  const v = board(ui, context, 'tiles', 524);
  const u = 66;
  const grid = lattice(30, 46, u, [4, 4, 4]);
  const tray = lattice(30, 310, u, [4, 4, 4]);
  const tags = 'ABCDEFGHIJKL';
  let slots = Array(12).fill(null), chosen = null;
  const targets = [grid, tray].flatMap((surface, i) => surface.cells.map(({c, r}) => {
    const {x, y} = surface.at(c, r);
    return [v.hitBox(x, y, u, u), i === 1];
  }));
  const tilePick = v.pick('Tray tile');
  const row = v.pick('Paper row');
  const col = v.pick('Paper column');
  v.numbered(row, 3);
  v.numbered(col, 4);
  const destination = () => 4 * Number(row.value) + Number(col.value);
  const tileAt = () => tilePick.value === '' ? undefined : Number(tilePick.value);
  tilePick.addEventListener('change', () => choose(tileAt()));
  const put = v.act('Place tile in this cell', () => place(chosen ?? tileAt(), destination(), true));
  const take = v.act('Return tile from this cell', () => sendBack(destination(), true));
  const fill = v.act('Fill next empty row', () => {
    const r = range(3).find(r => slots.slice(r * 4, r * 4 + 4).every(t => t === null));
    if (r === undefined) return;
    const supply = supplyTiles().slice(0, 4);
    supply.forEach((tile, c) => { slots[4 * r + c] = tile; });
    if (supply.includes(chosen)) chosen = null;
    render(`Filled row ${r + 1} with four tiles.`);
    animateTiles(supply.map((tile,c) => ({tile, from: tileHome(tile), to: paperCell(r*4+c)})));
  });
  const supplyTiles = () => range(12).filter(i => !slots.includes(i));
  const slotAt = (surface, index) => surface.at(index % 4, Math.floor(index / 4));
  const tileHome = tile => slotAt(tray,tile);
  const paperCell = index => slotAt(grid,index);
  function sync() {
    const tile = chosen ?? tileAt();
    available(put, tile !== undefined && slots[destination()] === null);
    available(take, slots[destination()] !== null);
    available(fill, range(3).some(r => slots.slice(r * 4, r * 4 + 4).every(tile => tile === null)));
    context.setResetAvailable?.(slots.some(tile => tile !== null) || chosen !== null || row.value !== '0' || col.value !== '0');
  }
  for (const menu of [row, col]) menu.addEventListener('change', () => render('Target moved.'));
  function animateTiles(moves) {
    const previous = v.interrupted() ?? [];
    const samples = t => moves.map(({tile,from,to}) => ({tile,...mix(previous.find(p => p.tile === tile) ?? from,to,t)}));
    v.animate(t => show(null,null,null,samples(t)), () => { show(); sync(); }, samples);
  }
  const id = p => p ? p.r * 4 + p.c : -1;
  const tileFace = (art, x, y, tile, attrs = {}) => {
    v.box(art, x, y, grid.u, grid.u, {fill: soft, stroke: blue, 'stroke-width': 2, ...attrs});
    v.label(art, x + u / 2, y + 29, tags[tile]);
    v.label(art, x + u / 2, y + 51, '1 cm²');
  };
  function show(moving = null, p = null, to = null, transit = []) {
    const art = v.draw();
    const inTransit = id => id === moving || transit.some(entry => entry.tile === id);
    v.label(art, 160, 23, 'Paper · 4 cm across');
    v.label(art, 16, 145, '3 cm', {transform: 'rotate(-90 16 145)'});
    for (const {r, c} of grid.cells) {
      const i = r * 4 + c;
      cell(v, art, grid, c, r, {fill: paper});
      if (slots[i] !== null && !inTransit(slots[i])) {
        const {x, y} = grid.at(c, r);
        tileFace(art, x, y, slots[i]);
      }
    }
    for (const r of range(3)) {
      const y = grid.at(0, r).y;
      const x = grid.at(4, r).x;
      v.path(art, [{x: x + 5, y: y + 3}, {x: x + 13, y: y + 3}, {x: x + 13, y: y + u - 3}, {x: x + 5, y: y + u - 3}], {stroke: muted});
    }
    v.label(art, 160, 286, 'Tray · choose a tile');
    for (const {c, r} of tray.cells) {
      const i = r * 4 + c;
      const {x, y} = tray.at(c, r);
      if (inTransit(i) || slots.includes(i)) cell(v, art, tray, c, r, dash);
      else tileFace(art, x, y, i, i === chosen ? {'stroke-width': 4, ...dash} : {});
    }
    const a = tray.at(0, 0);
    // The unit-edge bracket measures length, unlike the tile-face labels.
    v.label(art, 16, 343, '1 cm', {transform: 'rotate(-90 16 343)'});
    v.path(art, [{x: 28, y: a.y}, {x: 24, y: a.y}, {x: 24, y: a.y + u}, {x: 28, y: a.y + u}], {stroke: muted});
    if (moving !== null && p) {
      const spot = to ? to.at : {x: ui.clamp(p.x - u / 2, 0, 320 - u), y: ui.clamp(p.y - u / 2, 0, 524 - u)};
      tileFace(art, spot.x, spot.y, moving, {...dash, opacity: .85});
    }
    transit.forEach(({x,y,tile}) => tileFace(art,x,y,tile));
    if (moving === null) outlineTarget(v, art, grid.center(+col.value, +row.value));
  }
  function render(reason) {
    show();
    const supply = supplyTiles();
    v.options(tilePick, supply.length ? supply.map(i => [i, `Tile ${tags[i]}`]) : [['', 'Tray empty']]);
    if (chosen !== null) tilePick.value = chosen;
    tilePick.disabled = !supply.length;
    sync();
    const rows = range(3).map(r => slots.slice(4 * r, 4 * r + 4).filter(t => t !== null).length);
    const covered = 12 - supply.length;
    const tile = slots[destination()];
    const target = `Row ${+row.value + 1}, column ${+col.value + 1} ${tile === null ? 'is empty' : `holds tile ${tags[tile]}`}.`;
    v.commit(`${covered} ${covered === 1 ? 'tile' : 'tiles'} on paper; ${supply.length} in tray. ${chosen === null ? '' : `Tile ${tags[chosen]} selected. `}Tiles in each row: ${rows.join(', ')}. ${target}`,
      supply.length ? `${12 - supply.length} cm² covered; ${supply.length} cm² still uncovered.` : '4 + 4 + 4 = 3 × 4 = 12 cm². The boundary adds no area.', reason);
  }
  function choose(tile) {
    if (tile == null || slots.includes(tile)) return v.feedback('No tray tile to select.');
    chosen = tile === chosen ? null : tile;
    render(chosen === null ? 'Selection cleared.' : `Tile ${tags[tile]} selected. Pick an empty paper cell.`);
  }
  function place(tile, index, animate = false) {
    if (tile === undefined || slots.includes(tile)) return v.feedback('No tile available in the tray.');
    if (index < 0 || slots[index] !== null) return v.feedback('Choose one empty paper cell. Tiles cannot overlap.');
    slots[index] = tile;
    if (chosen === tile) chosen = null;
    render(`Placed tile ${tags[tile]}.`);
    if (animate) animateTiles([{tile,from:tileHome(tile),to:paperCell(index)}]);
  }
  function sendBack(index, animate = false) {
    if (index < 0 || slots[index] === null) return v.feedback('That paper cell is empty.');
    const tile = slots[index];
    slots[index] = null;
    render(`Returned tile ${tags[tile]} to its tray space.`);
    if (animate) animateTiles([{tile,from:paperCell(index),to:tileHome(tile)}]);
  }
  function spot(from, p) {
    if (from.index < 0) return null;
    const square = getCell(from.tray ? grid : tray, p);
    const i = id(square);
    if (i < 0 || (from.tray ? slots[i] !== null : i !== from.tile)) return null;
    return {i, at: (from.tray ? grid : tray).at(square.c, square.r)};
  }
  for (const [node, inTray] of targets) {
    v.drag(node, p => {
      const index = id(getCell(inTray ? tray : grid, p));
      const tile = index < 0 ? null : inTray ? (slots.includes(index) ? null : index) : slots[index];
      return {index, tile, tray: inTray};
    }, (from, p, moved) => {
      if (!moved || from.tile === null) return '';
      const to = spot(from, p);
      show(from.tile, p, to);
      return to ? (inTray ? `Seat tile ${tags[from.tile]} in the outlined cell.` : `Return tile ${tags[from.tile]} to the tray.`) :
        inTray ? 'Aim for an empty cell on the paper.' : `Aim for tile ${tags[from.tile]}’s empty tray space.`;
    }, (from, p, moved) => {
      if (from.index < 0) return;
      if (moved) {
        const to = from.tile === null ? null : spot(from, p);
        if (!to) return v.feedback('Tile stayed put. Release in an empty matching space.');
        return inTray ? place(from.tile, to.i) : sendBack(from.index);
      }
      if (id(getCell(inTray ? tray : grid, p)) !== from.index) return;
      if (inTray) choose(from.tile);
      else if (chosen !== null) place(chosen, from.index, true);
      else if (from.tile !== null) sendBack(from.index, true);
      else v.feedback('Select a tray tile first.');
    }, show);
  }
  render();
  return () => { v.stop(); slots = Array(12).fill(null); chosen = null; row.value = col.value = '0'; tilePick.value = '0'; render('Reset.'); };
}

function cutFloor(ui, context) {
  const v = board(ui, context, 'floor', 253);
  const grid = lattice(38, 53, 40, [4, 6, 6]);
  const anchor = grid.at(4, 1);
  const docks = [grid.at(4, 3), grid.at(0, 1)];
  const outlines = [[0, 0], [4, 0], [4, 1], [6, 1], [6, 3], [0, 3]].map(([c, r]) => grid.at(c, r));
  const expressions = [['3 × 4', '2 × 2'], ['1 × 4', '2 × 6']];
  const products = [[12, 4], [4, 12]];
  const inPiece = ({r, c}, d) => d === 0 ? Number(c >= 4) : Number(r >= 1);
  let direction = 0, piece = null;
  const floor = v.hitBox(38, 53, 240, 120);
  const handle = v.hitDot();
  const choice = v.choices('Choose a cut');
  const cuts = ['Cut down', 'Cut across'].map((name, i) => v.act(name, () => change(i), choice));
  const pieces = ['A', 'B'].map((name, i) => v.act(`Highlight piece ${name}`, () => select(i)));
  function show(d = direction, selected = piece, aim = null) {
    const art = v.draw();
    for (const {c, r} of grid.cells) {
      const group = inPiece({c, r}, d);
      const {x, y} = grid.at(c, r);
      cell(v, art, grid, c, r, {fill: group === 0 || group === selected ? soft : paper});
      if (group === selected) {
        for (const k of [8, 20, 32]) {
          v.line(art, {x: x + 3, y: y + k}, {x: x + k, y: y + 3}, {stroke: blue, 'stroke-width': 1.6});
          v.line(art, {x: x + k, y: y + 37}, {x: x + 37, y: y + k}, {stroke: blue, 'stroke-width': 1.6});
        }
      }
    }
    v.path(art, outlines, {'stroke-width': 3}, true);
    v.line(art, anchor, docks[d], {stroke: blue, 'stroke-width': 4, ...dash});
    if (aim) v.line(art, anchor, aim, {stroke: muted, ...dash});
    for (const [i, dock] of docks.entries()) {
      v.dot(art, dock, 13, {fill: i === d ? blue : paper, stroke: blue, 'stroke-width': 2});
      const arrow = v.label(art, dock.x, dock.y + 6, i === 0 ? '↓' : '←');
      if (i === d) arrow.style.fill = paper;
    }
    v.dot(art, anchor, 4, {fill: blue});
    v.label(art, 111, 79, 'A', {'paint-order': 'stroke', stroke: paper, 'stroke-width': 4});
    v.label(art, d === 0 ? 238 : 151, 151, 'B', {'paint-order': 'stroke', stroke: paper, 'stroke-width': 4});
    v.label(art, 160, 28, '1 square = 1 ft²');
    for (const i of [0, 1]) {
      const x = 85 + i * 150;
      if (selected === i) v.box(art, x - 66, 195, 132, 32, {fill: soft, stroke: blue, 'stroke-width': 2});
      v.label(art, x, 216, `${i ? 'B' : 'A'}: ${expressions[d][i]} = ${products[d][i]} ft²`,  {'style': 'font-size:14px'});
    }
    v.locate(handle, docks[direction]);
  }
  function render(reason) {
    show();
    cuts.forEach((b, i) => b.setAttribute('aria-pressed', String(i === direction)));
    pieces.forEach((b, i) => b.setAttribute('aria-pressed', String(i === piece)));
    context.setResetAvailable?.(direction !== 0 || piece !== null);
    v.commit(`${direction ? 'Across: a 4 ft seam.' : 'Down: a 2 ft seam.'} A has ${products[direction][0]} squares; B has ${products[direction][1]}. ${piece === null ? '' : `Piece ${piece ? 'B' : 'A'} is hatched. `}The seam adds no area; the notch is outside.`,
      `(${expressions[direction][0]}) + (${expressions[direction][1]}) = ${products[direction].join(' + ')} = 16 ft²`, reason);
  }
  function change(d) { if (direction !== d) { direction = d; piece = null; } render(`Cut ${d ? 'across' : 'down'}.`); }
  function select(i) { piece = i === piece ? null : i; render(piece === null ? 'Highlight cleared.' : `Highlighted piece ${i ? 'B' : 'A'}.`); }
  const docking = p => docks.findIndex(d => near(d, p, 28));
  v.drag(handle, () => ({}), (_, p, moved) => {
    if (!moved) return 'Pull the end of the seam toward the other arrow.';
    const d = docking(p);
    show(d < 0 ? direction : d, null, d < 0 ? {x: ui.clamp(p.x, 8, 312), y: ui.clamp(p.y, 34, 186)} : null);
    return d < 0 ? 'Release at an arrow to make a whole seam.' : `Cut ${d ? 'across' : 'down'} on the same floor.`;
  }, (_, p, moved) => {
    const d = docking(p);
    if (moved && d >= 0) change(d);
    else if (moved) v.feedback('The seam stayed put. Release its end at one of the arrows.');
  }, show);
  v.drag(floor, p => getCell(grid, p), () => '', (start, p, moved) => {
    const end = getCell(grid, p);
    if (!moved && end && inPiece(start, direction) === inPiece(end, direction)) select(inPiece(end, direction));
  }, show);
  render();
  return () => { direction = 0; piece = null; render('Reset.'); };
}

function available(button, enabled) {
  button.disabled = !enabled;
  button.setAttribute('aria-disabled', String(!enabled));
}

function walkBoundary(ui, context, w, h) {
  const v = board(ui, context, 'walk', 316);
  const {clamp} = ui;
  const grid = lattice(64, 61, 45, range(h).map(() => w));
  const total = 2 * (w + h);
  const ends = [0, w, w + h, 2 * w + h, total];
  const sideLengths = [w, h, w, h];
  const vertices = corners(grid, w, h);
  const sides = vertices.map((a, i) => [a, vertices[(i + 1) % 4]]);
  let step = 0, rejection = '';
  const syncReset = (preview = false) => context.setResetAvailable?.(step !== 0 || Boolean(rejection) || preview);
  const walker = v.hitDot();
  function along(s) {
    const i = ends.slice(1).findIndex(end => s <= end);
    const [a, b] = sides[i];
    const t = (s - ends[i]) / sideLengths[i];
    return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t};
  }
  function show(s = step) {
    const art = v.draw();
    for (const {c, r} of grid.cells) cell(v, art, grid, c, r, {fill: paper});
    v.path(art, vertices, {'stroke-width': 2}, true);
    if (s) v.path(art, range(s + 1).map(along), {stroke: blue, 'stroke-width': 6});
    for (const i of range(total)) v.dot(art, along(i), i === 0 ? 6 : 3.5, {fill: paper, stroke: ink, 'stroke-width': 1.5});
    v.label(art, 63, 23, 'Start / finish');
    v.label(art, 154, 45, '→ 4 m');
    v.label(art, 283, 135, '↓ 3 m');
    v.label(art, 154, 221, '← 4 m');
    v.label(art, 30, 135, '↑ 3 m');
    const p = along(s);
    v.dot(art, p, 13, {fill: paper, stroke: blue, 'stroke-width': 3});
    v.dot(art, p, 5, {fill: blue});
    v.locate(walker, along(step));
    const track = i => ({x: 24 + i * 19.4, y: 271});
    v.label(art, 160, 251, 'Distance along the fence (m)');
    v.line(art, track(0), track(total), {'stroke-width': 2});
    if (s) v.line(art, track(0), track(s), {stroke: blue, 'stroke-width': 5});
    for (const i of range(total + 1)) {
      const {x, y} = track(i), corner = ends.includes(i);
      v.line(art, {x, y: y - 5}, {x, y: y + (corner ? 8 : 4)});
      if (corner) v.label(art, x, 301, String(i));
    }
    v.dot(art, track(s), 6, {fill: paper, stroke: blue, 'stroke-width': 3});
  }
  function render(reason, feedback = '') {
    rejection = feedback;
    syncReset();
    show();
    available(next, step < total);
    available(previous, step > 0);
    const corner = ['top-left (start)', 'top-right', 'bottom-right', 'bottom-left', 'top-left (finish)'][ends.indexOf(step)];
    v.commit(`${feedback}Bed A: ${step} of ${total} m walked.${corner ? ` At the ${corner} corner.` : ''} The inside squares are not part of the fence.`,
      step === total ? `${sideLengths.join(' + ')} = ${total} m; one closed walk.` :
        `${step} m walked + ${total - step} m to go = ${total} m`, reason);
  }
  function move(s) {
    step = s;
    render('Walker moved.');
  }
  const next = v.act('Next meter', () => move(step + 1));
  const previous = v.act('Previous meter', () => move(step - 1));
  function pathPoint(p, last) {
    // Only the current side, or the side meeting it at a reached corner.
    const side = sides.flatMap(([a, b], i) => {
      if (last < ends[i] || last > ends[i + 1]) return [];
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
      const pt = {x: a.x + t * dx, y: a.y + t * dy};
      return [{s: ends[i] + t * sideLengths[i], d: Math.hypot(p.x - pt.x, p.y - pt.y)}];
    }).sort((a, b) => a.d - b.d || Math.abs(a.s - last) - Math.abs(b.s - last))[0];
    if (!side || side.d > 25) return null;
    return Math.round(side.s);
  }
  v.drag(walker, () => ({s: step}), (tryWalk, p, moved) => {
    syncReset(moved);
    if (!moved) return 'Follow the outside meter marks or use Next meter.';
    const candidate = pathPoint(p, tryWalk.s);
    if (candidate === null) {
      show(tryWalk.s);
      return 'Keep the walker on the outside edge and turn at corners.';
    }
    tryWalk.s = candidate;
    show(candidate);
    return `${candidate} m along the outside edge.`;
  }, (tryWalk, p, moved) => {
    if (!moved) return;
    const s = pathPoint(p, tryWalk.s);
    if (s === null) render('No move.', 'The walker stayed put. Release on the fence. ');
    else move(s);
  }, () => { show(); syncReset(); });
  render();
  return () => { step = 0; render('Reset.'); };
}

function fixedPerimeter(ui, context) {
  const v = board(ui, context, 'equal-fence', 291);
  const dimensions = [[4, 3], [5, 2]];
  const grid = lattice(46, 67, 44, []);
  const docks = dimensions.map(([w, h]) => grid.at(w, h));
  let bed = 0;
  const handle = v.hitDot();
  const mode = v.choices('Compare two beds');
  const buttons = dimensions.map(([w, h], i) => v.act(`Bed ${i ? 'B' : 'A'}: ${w} m by ${h} m`, () => change(i), mode));
  function show(i = bed, p = null) {
    const art = v.draw();
    const [w, h] = dimensions[i];
    const [oldW, oldH] = dimensions[1-i];
    const outline = corners(grid, w, h);
    for (const {c, r} of positions(range(oldH).map(() => oldW))) {
      if (c >= w || r >= h) cell(v, art, grid, c, r, {stroke: muted, ...dash});
    }
    for (const {c, r} of positions(range(h).map(() => w))) {
      cell(v, art, grid, c, r, {fill: soft});
      if (c >= oldW || r >= oldH) {
        const {x, y} = grid.center(c, r);
        v.label(art, x, y + 5, '+');
      }
    }
    for (const j of range(4)) {
      v.line(art, outline[j], outline[(j + 1) % 4], j % 2 ? {stroke: ink, 'stroke-width': 3, ...dash} : {stroke: blue, 'stroke-width': 4});
    }
    v.label(art, 46 + 22 * w, 51, `${w} m`);
    v.label(art, 22, 72 + 22 * h, `${h} m`);
    v.label(art, 160, 23, `Bed ${i ? 'B' : 'A'} · one square = 1 m²`);
    v.line(art, ...docks, {stroke: muted, 'stroke-width': 2, ...dash});
    docks.forEach((d, j) => {
      v.dot(art, d, 12, {fill: j === i ? blue : paper, stroke: blue, 'stroke-width': 2});
      const label = v.label(art, d.x, d.y + 5, j ? 'B' : 'A');
      if (j === i) label.style.fill = paper;
    });
    if (p) {
      const t = ui.clamp(((p.x - docks[0].x) - (p.y - docks[0].y)) / 88, 0, 1);
      v.dot(art, {x: docks[0].x + 44 * t, y: docks[0].y - 44 * t}, 5, {fill: blue});
    }
    v.locate(handle, docks[bed]);
    v.label(art, 160, 242, '+ only in this bed · dotted boxes in the other', {style: 'font-size:13px'});
    v.label(art, 160, 272, `${w} + ${w} + ${h} + ${h} = 14 m`);
  }
  function render(reason) {
    show();
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === bed)));
    const [w, h] = dimensions[bed];
    context.setResetAvailable?.(bed !== 0);
    v.commit(`Bed ${bed ? 'B' : 'A'}: ${h} rows of ${w} one-meter squares. The fence stays 14 m. ${bed ? 'Four squares leave and two join.' : 'Four squares belong only to Bed A; two belong only to Bed B.'}`,
      `Fence: 2 × (${w} + ${h}) = 14 m. Covering: ${h} × ${w} = ${h * w} m².`, reason);
  }
  function change(i) { bed = i; render(`Changed to Bed ${bed ? 'B' : 'A'}.`); }
  const dock = p => docks.findIndex(d => near(d, p, 27));
  v.drag(handle, () => ({}), (_, p, moved) => {
    if (!moved) return 'Pull the corner to the other bed letter.';
    const i = dock(p);
    show(i < 0 ? bed : i, i < 0 ? p : null);
    return i < 0 ? 'Only A and B are docking points.' : i === bed ? 'Same bed.' :
      i ? 'One row of four leaves; one column of two joins.' : 'One column of two leaves; one row of four joins.';
  }, (_, p, moved) => {
    const i = dock(p);
    if (moved && i >= 0) change(i);
    else if (moved) v.feedback('Bed stayed put. Release its corner at A or B.');
  }, show);
  render();
  return () => { bed = 0; render('Reset.'); };
}

// Match each counted edge to its meter intervals on a straightened fence.
function closeFence(ui, context) {
  const v = board(ui, context, 'close-fence', 239);
  const known = [4, 3, 4], total = 14, u = 20;
  const used = [0];
  for (const length of known) used.push(used[used.length - 1] + length);
  const last = known.length, missing = total - used[last];
  const grid = lattice(120, 56, u, []);
  const vertices = corners(grid, known[0], known[1]);
  const measured = {stroke: blue, 'stroke-width': 5};
  const closing = {stroke: blue, 'stroke-width': 8};
  const at = meter => ({x: 20 + meter * u, y: 184});
  let step = 0;
  const next = v.act('Count next side', () => { step++; render('Counted.'); });
  const close = v.act('Close the gap', () => { step++; render('Closed.'); });
  const undo = v.act('Undo last step', () => { step--; render('Undid the last step.'); });
  function render(reason) {
    context.setResetAvailable?.(step !== 0);
    const art = v.draw();
    const closed = step > last;
    const knownSteps = Math.min(step, last);
    const counted = used[knownSteps], left = total - counted;
    const labels = [[160, 42], [245, 91], [160, 139], [70, 91]];
    for (const [i, id] of sideOrder.entries()) {
      if (i < last || closed) {
        v.line(art, vertices[i], vertices[(i + 1) % vertices.length],
          i === last ? closing : i < knownSteps ? measured : {'stroke-width': 2});
      }
      v.label(art, ...labels[i], `${id} · ${i < last ? `${known[i]} m` : closed ? `${missing} m` : '?'}`);
    }
    for (const p of vertices) v.dot(art, p, 3, {fill: paper, stroke: ink, 'stroke-width': 1.5});
    v.dot(art, vertices[0], 7, {fill: 'none', stroke: blue, 'stroke-width': 2});
    v.label(art, vertices[0].x - 32, 42, 'Start');
    v.label(art, 160, 168, '14 m of fence');
    v.line(art, at(0), at(total), {stroke: muted, 'stroke-width': 2});
    if (counted) v.line(art, at(0), at(counted), measured);
    if (step >= last) v.line(art, at(counted), at(total), closed ? closing : {...closing, ...dash});
    const ends = new Set([...used.slice(0, knownSteps + 1), total]);
    for (const i of range(total + 1)) {
      const {x, y} = at(i);
      v.line(art, {x, y: y - 5}, {x, y: y + (ends.has(i) ? 8 : 3)});
      if (ends.has(i)) v.label(art, x, 210, i);
    }
    for (let i = 0; i < knownSteps; i++) v.label(art, at((used[i] + used[i + 1]) / 2).x, 230, sideOrder[i]);
    if (step >= last) v.label(art, at(counted + missing / 2).x, 230, closed ? 'D' : `${missing} m left`);
    next.textContent = step < last ? `Count side ${sideOrder[step]} (${known[step]} m)` : 'Known sides counted';
    available(next, step < last);
    available(close, step === last);
    available(undo, step > 0);
    undo.style.backgroundColor = undo.disabled ? '' : paper;
    undo.style.color = undo.disabled ? '' : blue;
    const sum = known.slice(0, knownSteps).join(' + ');
    const tally = knownSteps > 1 ? `${sum} = ${counted} m` : `${counted} m`;
    v.commit(closed ? `Side D uses the last ${missing} m and brings the fence back to Start.` :
      step === last ? `${tally}. Use the ${left} m left to close the gap.` :
      counted ? `${tally} counted.` : 'Three lengths are known; side D is missing.',
      closed ? `${counted} m + ${missing} m = ${total} m` : `${total} m − ${counted} m = ${left} m left`, reason);
  }
  render();
  return () => { step = 0; render('Reset.'); };
}

// Remove either known length, fold the remainder, then dock each equal width.
function shareEdging(ui, context) {
  const v = board(ui, context, 'share-edging', 344);
  const unit = 'cm';
  const w = 5, h = 3, total = 2 * (w + h), u = 17.5;
  const grid = lattice((320 - w * u) / 2, 81, u, []);
  const vertices = corners(grid, w, h);
  const sides = Object.fromEntries(sideOrder.map((id, i) => [id, [vertices[i], vertices[(i + 1) % 4]]]));
  const measure = Object.fromEntries(sideOrder.map((id, i) => [id, i % 2 ? h : w]));
  const x0 = (320 - total * u) / 2, tapeY = 229;
  const tape = (from, n, y = tapeY) => [{x: x0 + u * from, y}, {x: x0 + u * (from + n), y}];
  const tapeParts = {A: tape(0, w), C: tape(w, w), B: tape(2 * w, h), D: tape(2 * w, h, 299)};
  let history = [];
  const done = id => history.includes(id);
  const split = () => done('fold');
  const known = () => done('A') && done('C');
  const names = {A: 'length A', B: 'width B', C: 'length C', D: 'width D', fold: 'split'};
  const active = () => !known() ? ['A', 'C'].filter(id => !done(id)) : !split() ? ['fold'] : ['B', 'D'].filter(id => !done(id));
  const source = id => id === 'fold' ? tape(2 * w + h, h) : tapeParts[id];
  const target = id => id === 'fold' ? tapeParts.B : sides[id];
  const style = id => ({stroke: id === 'A' || id === 'C' ? blue : ink, 'stroke-width': 9, ...(id === 'B' || id === 'C' ? dash : {})});
  const buttons = Object.fromEntries([
    ['A','Set aside length A'], ['C','Set aside length C'], ['fold','Fold the leftover tape in half'],
    ['B','Place width B'], ['D','Place width D'],
  ].map(([id,text]) => [id,v.act(text, () => advance(id))]));
  const undo = v.act('Undo last move', () => advance(history.at(-1), true));
  function segment(art, points, id, attrs = {}) {
    v.line(art, ...points, {...style(id), ...attrs});
  }
  function show(moving = null, t = 1) {
    const art = v.draw();
    v.label(art, 160, 26, 'Rectangle edging');
    const sideLabels = [{x: 160, y: 62}, {x: 246, y: 115}, {x: 160, y: 163}, {x: 74, y: 115}];
    for (const [i, id] of sideOrder.entries()) {
      const installed = done(id);
      if (installed && moving !== id) {
        segment(art, sides[id], id, {'stroke-width': 6});
      } else {
        v.line(art, ...sides[id], {stroke: muted, 'stroke-width': 2, ...dash});
      }
      const visible = id === 'A' || id === 'C' || split();
      const {x, y} = sideLabels[i];
      v.label(art, x, y, `${id} · ${visible ? `${measure[id]} ${unit}` : '?'}`);
    }
    vertices.forEach(p => v.dot(art, p, 3, {fill: paper, stroke: ink, 'stroke-width': 1.5}));
    if (done('D') && done('B')) {
      v.dot(art, vertices[0], 8, {fill: paper, stroke: blue, 'stroke-width': 3});
    }
    v.label(art, 160, 195, `${total} ${unit} edging tape`);
    v.box(art, x0, tapeY - 8, total * u, 16, {stroke: muted, fill: paper});
    for (const i of range(total + 1)) {
      const x = x0 + i * u;
      v.line(art, {x, y: tapeY + 9}, {x, y: tapeY + 15}, {stroke: muted});
    }
    for (const id of ['A', 'C']) {
      if (!done(id) && moving !== id) segment(art, tapeParts[id], id);
      v.label(art, middle(tapeParts[id]).x, 264, `${id} · 5 cm`);
    }
    if (!split() && moving !== 'fold') {
      const rest = tape(2 * w, 2 * h);
      v.line(art, ...rest, {stroke: ink, 'stroke-width': 6});
      v.label(art, middle(rest).x, 264, known() ? '6 cm left' : '');
      if (known()) {
        const {x} = middle(rest);
        v.line(art, {x, y: 208}, {x, y: 242}, {stroke: ink, 'stroke-width': 2, ...dash});
        v.label(art, x, 207, 'midpoint', {style:'font-size:12px'});
      }
    } else if (moving !== 'fold') {
      for (const id of ['B', 'D']) {
        if (!done(id) && moving !== id) segment(art, tapeParts[id], id);
        const at = middle(tapeParts[id]);
        v.label(art, at.x, at.y + 31, `${id} · 3 cm`, {style:'font-size:12px'});
      }
      for (const i of [0,1]) v.line(art, {x: tapeParts.B[i].x, y: tapeY + 38}, {x: tapeParts.D[i].x, y: 289}, {stroke: muted, ...dash});
    }
    if (moving === 'fold') {
      segment(art, tapeParts.B, 'B');
      const hinge = tapeParts.B[1];
      if (t < .72) {
        const theta = -Math.PI * t / .72;
        segment(art, [hinge, {x: hinge.x + h * u * Math.cos(theta), y: hinge.y + h * u * Math.sin(theta)}], 'D', {stroke: blue});
        v.dot(art, hinge, 4, {fill: blue});
      } else {
        const y = between(tapeY, 299, (t - .72) / .28);
        segment(art, tape(2 * w, h, y), 'D');
      }
    } else if (moving) {
      const [a,b] = source(moving), [c,d] = target(moving);
      const center = mix(middle([a,b]), middle([c,d]), t);
      const angle = Math.atan2(d.y-c.y, d.x-c.x) * t;
      const offset = {x: (b.x-a.x)/2 * Math.cos(angle), y: (b.x-a.x)/2 * Math.sin(angle)};
      segment(art, [{x:center.x-offset.x,y:center.y-offset.y}, {x:center.x+offset.x,y:center.y+offset.y}], moving);
    }
  }
  function render(reason) {
    show();
    const reserved = (Number(done('A')) + Number(done('C'))) * w;
    const widths = ['B', 'D'].filter(done);
    let text = `Long sides set aside: ${['A', 'C'].filter(done).join(' and ') || 'none'}. `;
    if (!known()) text += 'Match each 5 cm length to its side.';
    else if (!split()) text += 'Fold the 6 cm remainder at its midpoint to check two equal pieces.';
    else text += `Widths placed: ${widths.join(' and ') || 'none'}. ${widths.length === 2 ? 'The boundary is closed.' : 'Place the equal pieces at B and D.'}`;
    Object.entries(buttons).forEach(([id,button]) => available(button, active().includes(id)));
    available(undo, history.length > 0);
    context.setResetAvailable?.(history.length > 0);
    v.commit(text, widths.length === 2 ? '5 + 3 + 5 + 3 = 16 cm' : split() ? '6 ÷ 2 = 3 cm for each width' :
      known() ? '16 − 2 × 5 = 6 cm left' : `16 − ${reserved} = ${16 - reserved} cm left`, reason);
  }
  function advance(id, back = false) {
    if (!id || (!back && !active().includes(id))) return;
    if (back) history.pop();
    else history.push(id);
    render(back ? `Undid ${names[id]}.` : id === 'fold' ? 'The two widths are the same length.' : `Moved ${names[id]}.`);
    const previous = v.interrupted(), elapsed = previous?.id === id ? previous.progress : Number(back);
    const progress = t => between(elapsed, Number(!back), t);
    v.animate(t => show(id, progress(t)), () => { show(); context.setResetAvailable?.(history.length > 0); },
      t => ({id, progress: progress(t)}));
  }
  render();
  return () => { v.stop(); history = []; render('Reset.'); };
}

function fixedArea(ui, context, w, area) {
  const height = 544;
  const v = board(ui, context, 'fixed-area', height);
  const count = area / w, u = 41;
  const lane = lattice(37, 56, u, []);
  const trayY = 285, traySpace = 64;
  const hitPad = (traySpace - u) / 2;
  const tray = i => ({x: 37, y: trayY + traySpace * i});
  const dock = i => lane.at(0, i);
  const names = 'ABCD';
  let rows = [];
  const hits = range(count).map(() => v.hitBox(0, 0, w * u, traySpace));
  const remaining = () => range(count).filter(i => !rows.includes(i));
  function strip(art, {x, y}, id, attrs = {}) {
    const grid = lattice(x, y, u, [w]);
    for (const c of range(w)) cell(v, art, grid, c, 0, {fill: soft, stroke: ink, ...attrs});
    v.label(art, x + u / 2, y + 26, names[id]);
  }
  function show(dragged = null, preview = null) {
    const art = v.draw();
    v.label(art, 160, 22, 'Garden · 6 m long');
    v.label(art, 160, 45, 'Each square is 1 m²');
    for (const [i, id] of rows.entries()) {
      if (id !== dragged) strip(art, dock(i), id);
      const start = lane.at(0, i), end = lane.at(0, i + 1);
      v.path(art, [{x: 29, y: start.y}, {x: 23, y: start.y}, {x: 23, y: end.y}, {x: 29, y: end.y}], {stroke: ink});
      v.label(art, 11, start.y + 26, '1 m', {transform: `rotate(-90 11 ${start.y + 21})`});
    }
    if (rows.length < count) {
      const {x, y} = dock(rows.length);
      v.box(art, x, y, w * u, u, {stroke: muted, 'stroke-width': 2, ...dash});
      v.label(art, 160, y + 26, 'Next row');
    } else if (dragged === null) {
      v.path(art, corners(lane, w, count), {stroke: blue, 'stroke-width': 5}, true);
      v.label(art, 302, 144, '4 m', {transform: 'rotate(-90 302 144)'});
    }
    v.label(art, 160, 258, 'Tray · six squares in each strip');
    for (const id of range(count)) {
      const {x, y} = tray(id);
      if (rows.includes(id) || id === dragged) v.box(art, x, y, w * u, u, {stroke: muted, ...dash});
      else strip(art, {x, y}, id);
      const at = rows.includes(id) ? dock(rows.indexOf(id)) : tray(id);
      ui.setAttributes(hits[id], {x: at.x, y: at.y - hitPad});
      v.enableHit(hits[id], !rows.includes(id) || rows.at(-1) === id);
    }
    if (dragged !== null) {
      const {x, y} = preview;
      strip(art, {x: ui.clamp(x, 3, 317 - w * u), y: ui.clamp(y, 34, height - 3 - u)}, dragged, {...dash, opacity: .85});
    }
  }
  function render(reason) {
    show();
    sync();
    const placed = rows.length * w, full = placed === area;
    v.commit(`${rows.length} row${rows.length === 1 ? '' : 's'} placed${rows.length ? ` (top to bottom: ${rows.map(id => names[id]).join(', ')})` : ''}. ${area - placed} m² still in the tray.${full ? ' Width is 4 m. The heavy outside edge shows the edging; the grid lines inside do not count.' : ''}`,
      full ? '24 ÷ 6 = 4 rows, so width = 4 m. Edging: 6 + 4 + 6 + 4 = 20 m.' : `${placed} m² placed + ${area - placed} m² in tray = ${area} m²`, reason);
  }
  function animateStrip(id, from, to) {
    const previous = v.interrupted(), origin = previous?.id === id ? previous.p : from;
    v.animate(t => show(id,mix(origin,to,t)), () => { show(); sync(); }, t => ({id,p:mix(origin,to,t)}));
  }
  function add(id, animate = false) {
    if (id === undefined || rows.includes(id) || rows.length === count) return;
    const slot = rows.length;
    rows.push(id);
    render(`Added strip ${names[id]} against the ${rows.length === 1 ? 'start guide' : 'previous row'}.`);
    if (animate) animateStrip(id,tray(id),dock(slot));
  }
  function remove(animate = false) {
    if (!rows.length) return;
    const id = rows.pop();
    render(`Returned strip ${names[id]} to the tray.`);
    if (animate) animateStrip(id,dock(rows.length),tray(id));
  }
  const next = v.act('Add the next six-square row', () => add(remaining()[0], true));
  const previous = v.act('Return last row', () => remove(true));
  function sync() {
    available(next, rows.length < count);
    available(previous, rows.length > 0);
    context.setResetAvailable?.(rows.length > 0);
  }
  function attempt(from, p) {
    const at = {x: from.at.x + p.x - from.press.x, y: from.at.y + p.y - from.press.y};
    const dest = from.placed ? tray(from.id) : dock(rows.length);
    return {at, dest, aligned: Math.abs(at.x - dest.x) <= 25 && Math.abs(at.y - dest.y) <= 20};
  }
  hits.forEach((hit, id) => v.drag(hit, p => {
    const placed = rows.includes(id);
    return {id, press: p, placed, at: placed ? dock(rows.indexOf(id)) : tray(id)};
  }, (from, p, moved) => {
    if (!moved) return from.placed ? 'Slide the last row back to its tray slot.' : 'Slide this strip up to the dashed next-row slot.';
    const {at, dest, aligned} = attempt(from, p);
    show(id, aligned ? dest : at);
    return aligned ? (from.placed ? 'Return to the tray.' : 'The full edge lines up; release to seat this row.') : 'Align both ends of the strip with the slot.';
  }, (from, p, moved) => {
    if (!moved) return;
    if (!attempt(from, p).aligned) return v.feedback('The row stayed put. Align both ends with the slot.');
    if (from.placed) remove();
    else add(id);
  }, show));
  render();
  return () => { v.stop(); rows = []; render('Reset.'); };
}

export function specifications(ui) {
  return {
    'count-grid-locations': {
      title: 'Count inside, at corners, or on dots',
      instruction: 'Do the interiors, crossings and separate dots have the same count? Tap a location or sweep a full row or column. You can also choose a row and column, then mark the location inside the dashed outline.',
      setup: context => countLocations(ui, context),
    },
    'tile-a-rectangular-region': {
      title: 'Cover the paper with unit squares',
      instruction: 'How many 1 cm² tiles cover the paper? Drag a tile or tap it and then an empty cell. Drag it home or tap it with no tray tile selected to return it. You can also choose a row and column to place or return a tile in the dashed outline.',
      setup: context => tileRegion(ui, context),
    },
    'partition-a-stepped-floor': {
      title: 'Change the cut, not the floor',
      instruction: 'Why do both cuts cover the same floor? Move the seam’s end to the other arrow or choose a cut. Select either piece to match its tiles to its product.',
      setup: context => cutFloor(ui, context),
    },
    'walk-a-rectangle-boundary': {
      title: 'Walk one trip around Bed A',
      instruction: 'Drag the point along the outside fence or use Next meter and Previous meter.',
      setup: context => walkBoundary(ui, context, 4, 3),
    },
    'complete-a-fixed-fence-walk': {
      title: 'Find the missing side',
      instruction: 'How much of the 14 m fence is left for side D? Count the three known sides, then close the gap.',
      setup: context => closeFence(ui, context),
    },
    'resize-at-fixed-perimeter': {
      title: 'Same fence, different covering',
      instruction: 'Drag the bottom-right corner from A to B or back along the dashed track, or choose a bed by name. Look for the row that leaves and the column that joins. A square never changes size.',
      setup: context => fixedPerimeter(ui, context),
    },
    'share-edging-between-two-widths': {
      title: 'Share the leftover edging between equal sides',
      instruction: 'After two 5 cm lengths, how much of the 16 cm tape is left for each width? Match the lengths to A and C, fold the leftover tape in half, then place both widths.',
      setup: context => shareEdging(ui, context),
    },
    'assemble-rows-from-fixed-area': {
      title: 'Build the garden out of six-square rows',
      instruction: 'How many six-square rows make 24 m²? Slide a strip until both ends line up with the next slot, or use the add action. After all rows are in place, follow the heavy outside edge.',
      setup: context => fixedArea(ui, context, 6, 24),
    },
  };
}
