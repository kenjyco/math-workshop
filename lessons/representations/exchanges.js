const PLACES = ['one', 'ten', 'hundred', 'thousand', 'ten-thousand'];
const NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands'];
const number = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const cap = text => text[0].toUpperCase() + text.slice(1);
const series = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
const unit = (id, power, slot, mark = '', children = []) => ({id, power, slot, mark, children});
const has = (units, piece) => units.includes(piece);
const replace = (units, take, put) => [...units.filter(piece => !take.includes(piece)), ...put];
const trade = (units, pack, closing) => closing
  ? replace(units, pack.children, [pack]) : replace(units, [pack], pack.children);
const value = units => units.reduce((sum, piece) => sum + 10 ** piece.power, 0);
const counts = (units, places) => places.map(p => units.filter(piece => piece.power === p).length);
const countText = (n, p) => `${n} ${n === 1 ? PLACES[p] : NAMES[p]}`;
const ledger = (units, places) => counts(units, places).map((n, i) => countText(n, places[i])).join(', ');
const expanded = (units, places) => counts(units, places).map((n, i) => number(n * 10 ** places[i])).join(' + ');
const box = (x, y, w, h) => ({x, y, w, h});
const center = b => [b.x + b.w / 2, b.y + b.h / 2];

// Open from the currently visible seams; while packing, draw the parts until
// they meet. Artwork in flight never participates in the committed ledger.
function board(ui, panel, height, model) {
  if (model.sheets) return sheetBoard(ui, panel, height, model);
  const {scene, actions, current, equation, status, setResetAvailable} = panel;
  const {art} = ui.diagram(scene, 'exchanges-diagram', height);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const updateTable = model.table ? placeTable(ui, scene, model.table) : null;
  let state = model.initial, shown = new Map();
  const motions = new Set();
  const syncReset = () => setResetAvailable((model.resetChanged?.(state) ?? state !== model.initial) || motions.size > 0);
  const controls = model.controls.map(({key, idle}) => {
    const control = ui.button(actions, key, idle);
    control.addEventListener('click', () => {
      const move = model.moves(state)[key];
      if (!move) return;
      const from = motion.matches ? null : snapshot();
      state = move.apply(state);
      render(from);
      status.textContent = `${current.textContent} ${equation.textContent}`;
    });
    return {key, idle, control};
  });
  function seam(piece, i, {x, y}) {
    const [dx, dy] = model.seam?.(piece, i) ?? [0, 0];
    return {x: x + dx, y: y + dy};
  }
  function snapshot() {
    const origins = new Map(), inverse = art.getCTM().inverse();
    function remember(piece, at, node) {
      origins.set(piece, {at, node});
      if (!model.stationaryBand) piece.children.forEach((child, i) => remember(child, seam(piece, i, at), null));
    }
    for (const [piece, node] of shown) {
      const {e: x, f: y} = inverse.multiply(node.getCTM());
      remember(piece, {x, y}, node);
    }
    return origins;
  }
  function travel(node, from, to) {
    if (Math.hypot(from.x - to.x, from.y - to.y) < .001) return null;
    const transform = ({x, y}) => `translate(${x}px,${y}px)`;
    const animation = node.animate([{transform: transform(from)}, {transform: transform(to)}],
      {duration: 490, easing: 'ease-in-out', fill: 'backwards'});
    motions.add(animation);
    animation.addEventListener('finish', () => { motions.delete(animation); syncReset(); });
    return animation;
  }
  function render(origins) {
    motions.forEach(animation => animation.cancel());
    motions.clear();
    art.replaceChildren();
    const pen = drawing(ui, art), targets = new Map();
    const group = pen.group;
    pen.group = (piece, x, y) => {
      const node = group(piece, x, y);
      targets.set(piece, {node, at: {x, y}});
      return node;
    };
    const choices = model.moves(state);
    model.draw(pen, state, choices);
    shown = new Map();
    for (const [piece, {node, at}] of targets) {
      const from = origins?.get(piece);
      if (from || !origins || !piece.children.length || model.stationaryBand) {
        if (from) travel(node, from.at, at);
        shown.set(piece, node);
        continue;
      }
      const parts = [];
      let last;
      function gather(part, to) {
        const source = origins.get(part);
        if (!source?.node) {
          part.children.forEach((child, i) => gather(child, seam(part, i, to)));
          return;
        }
        const ghost = source.node.cloneNode(true);
        for (const n of [ghost, ...ghost.querySelectorAll('*')]) {
          for (const attr of [...n.attributes]) if (attr.name.startsWith('data-')) n.removeAttribute(attr.name);
        }
        ui.setAttributes(ghost, {'data-gathering-unit': part.id, transform: `translate(${to.x} ${to.y})`});
        art.append(ghost);
        parts.push([part, ghost]);
        shown.set(part, ghost);
        last = travel(ghost, source.at, to) || last;
      }
      const assembled = () => {
        if (!node.isConnected) return; // A newer action may have replaced this gathering scene.
        parts.forEach(([part, ghost]) => { shown.delete(part); ghost.remove(); });
        node.removeAttribute('visibility');
        shown.set(piece, node);
      };
      piece.children.forEach((child, i) => gather(child, seam(piece, i, at)));
      if (last) {
        node.setAttribute('visibility', 'hidden');
        last.addEventListener('finish', assembled);
      } else assembled();
    }
    // The tie closes only when the final loose stick reaches the band.
    const tie = art.querySelector('[data-piece="new-band"]');
    if (tie && motions.size) {
      const animation = tie.animate([{opacity: 0}, {opacity: 1}], {duration: 100, delay: 390, fill: 'backwards'});
      motions.add(animation);
      animation.onfinish = () => { motions.delete(animation); syncReset(); };
    }
    const focused = controls.find(({control}) => control === document.activeElement);
    controls.forEach(({key, idle, control}) => {
      control.textContent = choices[key]?.label ?? idle;
      control.disabled = !choices[key];
    });
    if (focused?.control.disabled) controls.find(({control}) => !control.disabled)?.control.focus({preventScroll: true});
    [current.textContent, equation.textContent] = model.describe(state);
    updateTable?.(state);
    syncReset();
  }
  render();
  motion.addEventListener('change', () => { if (motion.matches && motions.size) render(); });
  return () => {
    state = model.initial;
    render();
    status.textContent = `Reset. ${current.textContent} ${equation.textContent}`;
  };
}

// The sheet scenes use the same transition models as the other boards but move
// the actual pieces. A motion never owns the exchange or cart totals.
function sheetBoard(ui, panel, height, model) {
  const {scene, actions, current, equation, status} = panel;
  const {art} = ui.diagram(scene, 'sheet-cart', height);
  const updateTable = model.table ? placeTable(ui, scene, model.table) : null;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const timing = {duration: 460, easing: 'ease-in-out', fill: 'backwards'};
  let state = model.initial, visible;
  const motions = new Set();
  const syncReset = () => panel.setResetAvailable?.(model.resetChanged(state) || motions.size > 0);
  const controls = model.controls.map(({key, idle}) => {
    const control = ui.button(actions, key, idle);
    control.addEventListener('click', () => {
      const move = model.moves(state)[key];
      if (!move) return;
      const origins = motion.matches ? null : snapshot();
      state = move.apply(state);
      render(origins);
      status.textContent = `${current.textContent} ${equation.textContent}`;
    });
    return {key, idle, control};
  });
  const seam = (pack, i, {x, y}) => ({
    x: x + (pack.power === 1 ? i * sheetSide : 0),
    y: y + (pack.power === 2 ? i * sheetSide : 0),
  });
  function snapshot() {
    const origins = new Map(), toLocal = art.getCTM().inverse();
    function remember(piece, at) {
      origins.set(piece, at);
      // A still-visible pack can split from its current seams, even in flight.
      piece.children.forEach((child, i) => remember(child, seam(piece, i, at)));
    }
    for (const [piece, node] of visible) {
      const {e: x, f: y} = toLocal.multiply(node.getCTM());
      remember(piece, {x, y});
    }
    return origins;
  }
  function travel(node, from, to) {
    if (Math.hypot(from.x - to.x, from.y - to.y) < .001) return null;
    const transform = ({x, y}) => `translate(${x}px,${y}px)`;
    const pending = node.animate([{transform: transform(from)}, {transform: transform(to)}], timing);
    motions.add(pending);
    pending.addEventListener('finish', () => { motions.delete(pending); syncReset(); });
    return pending;
  }
  function render(origins) {
    art.getAnimations({subtree: true}).forEach(animation => animation.cancel());
    motions.clear();
    art.replaceChildren();
    const pen = drawing(ui, art), choices = model.moves(state);
    const painted = visible = new Map();
    pen.sheet = (piece, x, y, highlight) => {
      const node = sheetFigure(pen, piece, x, y, highlight);
      const to = {x, y}, from = origins?.get(piece);
      if (!origins || from) {
        painted.set(piece, node);
        if (from) travel(node, from, to);
        return;
      }
      // Keep drawing the unpacked parts until they meet. A hundred can be
      // reassembled while its last ten is still visible as ten loose sheets.
      const parts = new Map();
      let lastMotion;
      function gather(part, at) {
        const start = origins.get(part);
        if (!start) {
          part.children.forEach((child, i) => gather(child, seam(part, i, at)));
          return;
        }
        const ghost = sheetFigure(pen, part, at.x, at.y, false, true);
        parts.set(part, ghost);
        painted.set(part, ghost);
        lastMotion = travel(ghost, start, at) || lastMotion;
      }
      function assemble() {
        for (const [part, ghost] of parts) {
          ghost.remove();
          painted.delete(part);
        }
        node.removeAttribute('visibility');
        painted.set(piece, node);
      }
      gather(piece, to);
      if (lastMotion) {
        node.setAttribute('visibility', 'hidden');
        lastMotion.onfinish = assemble;
      } else assemble();
    };
    model.draw(pen, state, choices);
    controls.forEach(({key,idle,control}) => {
      control.textContent = choices[key]?.label ?? idle;
      control.disabled = !choices[key];
    });
    syncReset();
    [current.textContent, equation.textContent] = model.describe(state);
    updateTable?.(state);
  }
  render();
  motion.addEventListener('change', () => { if (motion.matches) render(); });
  return () => {
    state = model.initial;
    render();
    status.textContent = `Reset. ${current.textContent} ${equation.textContent}`;
  };
}

const sheetSide = 7;
const deliverySide = 4;
// Same cell size before, during and after packing. Each packed row keeps the
// stripe of its ten, or the individual stripes if it is the newly made ten.
function deliveryFigure(pen, piece, x, y) {
  const g = pen.group(piece, x, y);
  const one = (part, i, j, striped = false) => {
    const a = i * deliverySide, b = j * deliverySide;
    pen.rect(g, a, b, deliverySide, deliverySide, {fill: 'var(--soft)', 'stroke-width': .45,
      ...(part ? {'data-cell': part.id, 'data-origin': striped ? 'striped' : 'plain'} : {})});
    if (striped) pen.line(g, a + .6, b + 3.4, a + 3.4, b + .6, {'stroke-width': .55});
  };
  if (piece.power === 0) one(piece, 0, 0, piece.mark === 'striped');
  if (piece.power === 1) series(10, i => one(piece.children[i], i, 0,
    (piece.children[i]?.mark ?? piece.mark) === 'striped'));
  if (piece.power === 2) series(10, j => series(10, i => one(null, i, j,
    (piece.children[j]?.mark ?? piece.mark) === 'striped')));
}

function sheetFigure(pen, piece, x, y, highlight, ghost = false) {
  const g = ghost ? pen.art.appendChild(pen.art.ownerDocument.createElementNS(pen.art.namespaceURI,'g'))
    : pen.group(piece,x,y);
  if (ghost) g.setAttribute('transform',`translate(${x} ${y})`);
  const w = piece.power ? 10 * sheetSide : sheetSide;
  const h = piece.power === 2 ? 10 * sheetSide : sheetSide;
  pen.rect(g,0,0,w,h,{stroke: highlight ? 'var(--action-ink)' : 'var(--ink)',
    'stroke-width':highlight ? 1.6 : .8});
  for (let i = 1; i < (piece.power ? 10 : 1); i++) {
    pen.line(g,i*sheetSide,0,i*sheetSide,h,{'stroke-width':.45});
    if (piece.power === 2) pen.line(g,0,i*sheetSide,w,i*sheetSide,{'stroke-width':.65});
  }
  if (piece.mark === 'original') pen.dot(g,sheetSide/2,sheetSide/2,1.6);
  if (highlight) pen.rect(g,-1,-1,w+2,h+2,{fill:'none','stroke-dasharray':'3 2','stroke-width':1.1});
  return g;
}

// Each slot holds a scale drawing: 1 square, 10 side-by-side, or ten rows of ten.
function sheetPoint(piece, {x,y,w}, slot = piece.slot) {
  if (piece.power === 2) return [x + (w > 200 ? 13 + 100 * slot : 3 + 75 * slot), y + 25];
  if (piece.power === 1) return [x + (w > 200 ? 36 + 160 * Math.floor(slot / 5) : 3 + 75 * Math.floor(slot / 5)), y + 31 + slot % 5 * 15];
  if (piece.mark === 'original') return [x + 10 + slot*15,y + 31];
  const i = slot - (w > 200 || x < 10 ? 2 : 0);
  return [x + 10 + i % 5 * 15,y + 58 + Math.floor(i / 5) * 21];
}

function placeTable(ui, scene, {places, rows}) {
  const wrapper = ui.element(scene, 'div', 'table-scroll');
  const table = ui.element(wrapper, 'table');
  const cell = (row, isHead, text, scope) => {
    const el = ui.element(row, isHead ? 'th' : 'td', '', String(text));
    el.style.padding = '.18em .25em';
    el.style.minWidth = '0';
    if (scope) el.scope = scope;
    return el;
  };
  const head = ui.element(ui.element(table, 'thead'), 'tr');
  cell(head, true, 'Place', 'col');
  places.forEach(p => {
    const el = cell(head, true, number(10 ** p), 'col');
    el.style.whiteSpace = 'nowrap';
    el.setAttribute('aria-label', cap(NAMES[p]));
  });
  const body = ui.element(table, 'tbody');
  return state => {
    body.replaceChildren();
    for (const [label, values] of rows(state)) {
      const row = ui.element(body, 'tr');
      cell(row, true, label, 'row');
      values.forEach(n => cell(row, false, n));
    }
  };
}

function drawing(ui, art) {
  const ink = 'var(--ink)', soft = 'var(--soft)', action = 'var(--action)';
  const rect = (g, x, y, width, height, attrs = {}) => ui.svg(g, 'rect', {
    x, y, width, height, fill: soft, stroke: ink, 'stroke-width': 1, ...attrs,
  });
  const line = (g, x1, y1, x2, y2, attrs = {}) => ui.svg(g, 'line', {
    x1, y1, x2, y2, stroke: ink, 'stroke-width': 1, ...attrs,
  });
  const dot = (g, cx, cy, r = 2) => ui.svg(g, 'circle', {cx, cy, r, fill: ink});
  const label = (x, y, text, size = 16) => {
    const node = ui.svgLabel(art, x, y, text);
    node.style.fontSize = `${size}px`;
    return node;
  };
  const group = (piece, x, y) => ui.svg(art, 'g', {
    transform: `translate(${x} ${y})`, 'data-piece': piece.id, 'data-power': piece.power,
    'data-mark': piece.mark, ...(piece.children.length ? {'data-holds': piece.children.map(c => c.id).join(' ')} : {}),
  });
  const outline = (x, y, w, h) => rect(art, x, y, w, h, {fill: 'none', stroke: action,
    rx: 4, 'stroke-width': 1.5, 'stroke-dasharray': '4 3'});
  const ring = (x, y, r = 10) => ui.svg(art, 'circle', {cx: x, cy: y, r,
    fill: 'none', stroke: action, 'stroke-width': 2});
  const lane = (y, title, h = 88) => {
    rect(art, 2, y + 1, 316, h - 2, {rx: 7, fill: 'none', stroke: 'var(--boundary)'});
    label(160, y + 20, title);
  };
  function mark(piece, x, y, mode = 'sheets') {
    const g = this.group(piece, x, y);
    if (mode === 'sticks') {
      if (piece.power) {
        for (let i = 0; i < 10; i++) line(g, i * 2 - 9, -8, i * 2 - 9, 8);
        rect(g, -11, -3, 22, 6, {fill: 'none'});
      } else {
        line(g, 0, -8, 0, 8, {'stroke-width': 2});
        if (piece.mark === 'top') dot(g, 3, -6);
        if (piece.mark === 'bottom') dot(g, 3, 6);
        if (/^[A-J]$/.test(piece.mark)) {
          const text = ui.svgLabel(g, 0, 22, piece.mark);
          text.style.fontSize = '14px';
        }
      }
      return;
    }
    if (piece.power === 0 && (!piece.mark || piece.mark === 'plain')) dot(g, 0, 0, 3.3);
    else if (piece.power === 0 && piece.mark === 'original') {
      ui.svg(g, 'circle', {cx: 0, cy: 0, r: 5, fill: soft, stroke: ink});
      dot(g, 0, 0, 2);
    } else {
      const dims = [[8, 8], [8, 15], [15, 15], [15, 15], [15, 15]];
      const [w, h] = dims[piece.power];
      rect(g, -w / 2, -h / 2, w, h);
      if (piece.mark === 'striped') {
        line(g, -w / 2, h / 2, w / 2, -h / 2);
        if (piece.power) line(g, -w / 2, h / 2 - 5, w / 2, -h / 2 + 5);
      }
      if (piece.power > 2) line(g, -4, -2, 4, -2);
      if (piece.power > 3) line(g, -4, 2, 4, 2);
      // A closed delivery pack shows the same ten origin marks inside its outline.
      if (piece.children.some(child => child.mark === 'striped')) {
        rect(g, -9, -8, 18, 16);
        piece.children.forEach((child, i) => {
          const u = -6 + (i % 5) * 3, v = i < 5 ? -4 : 4;
          if (child.mark === 'striped') line(g, u - 1, v + 2, u + 1, v - 2);
          else dot(g, u, v, 1);
        });
      }
    }
  }
  return {art, rect, line, dot, label, group, outline, ring, lane, mark};
}

const fwd = {key: 'forward', idle: 'Make the next exchange'};
const back = {key: 'back', idle: 'Undo the last exchange'};
const gridPoint = (slot, y) => [75 + slot % 7 * 28, y + 35 + Math.floor(slot / 7) * 23];

function splitChain(count, depth, originals) {
  const pack = (p, id, slot, firstChildSlot = 0) => unit(id, p, slot, '', series(10, i => i === 9 && p > 1
    ? pack(p - 1, `${id}-${i}`, i + firstChildSlot, p === 2 ? originals : 0)
    : unit(`${id}-${i}`, p - 1, i + firstChildSlot)));
  const top = [...series(count - 1, i => unit(`old-${i}`, depth, i)), pack(depth, 'open', count - 1, depth === 1 ? originals : 0)];
  const oldOnes = series(originals, i => unit(`original-${i}`, 0, i, 'original'));
  const steps = [];
  for (let group = top.at(-1); group?.children.length; group = group.children.at(-1)) steps.push(group);
  return {units: [...top, ...oldOnes], steps, places: series(depth + 1, i => depth - i), closing: false};
}

function deliveries() {
  const from = (prefix, p, plain, striped) => series(plain + striped, i => unit(`${prefix}-${i}`, p, i, i < plain ? 'plain' : 'striped'));
  const ones = from('sheet', 0, 8, 6), tens = from('ten', 1, 7, 4), hundreds = from('hundred', 2, 2, 1);
  return {units: [...hundreds, ...tens, ...ones], places: [2, 1, 0], closing: true,
    steps: [unit('new-ten', 1, 11, '', ones.slice(0, 10)), unit('new-hundred', 2, 3, '', tens.slice(0, 10))]};
}

// Ordered adjacent exchange, or its exact inverse. A parent owns the ten objects
// reintroduced when it opens; no count is manufactured by a ledger transition.
function ordered(ui, panel, config) {
  const {units, steps, places, closing, note, square = false, sticks = false, sheets = false} = config;
  const laneHeight = sheets ? 112 : closing ? 80 : square ? 71 : 73;
  const deliveryPoint = piece => {
    const y = findRow(piece.power) * laneHeight;
    if (piece.power === 2) return [45 + 63 * piece.slot, y + 30];
    if (piece.power === 1) return [18 + 48 * (piece.slot % 6), y + 36 + 18 * Math.floor(piece.slot / 6)];
    return [35 + 19 * piece.slot, y + 43];
  };
  const findRow = p => places.indexOf(p);
  const initial = {units, step: 0};
  function moves({step}) {
    const make = (parent, undo) => {
      const pack = closing !== undo;
      const lower = parent.power - 1;
      const label = sheets ? (pack ? `Repack one ${PLACES[parent.power]}` : `Open one ${PLACES[parent.power]}`)
        : square ? (pack ? 'Rejoin the ten squares' : 'Open the rod into squares')
        : sticks ? (pack ? 'Retie its ten sticks' : 'Open the fourth bundle')
        : pack ? `Pack ten ${NAMES[lower]} into one ${PLACES[parent.power]}`
          : closing ? `Open the new ${PLACES[parent.power]}` : `Open one ${PLACES[parent.power]}`;
      return {label, parent, pack,
        apply: state => ({units: trade(state.units, parent, pack), step: step + (undo ? -1 : 1)})};
    };
    return {forward: step < steps.length ? make(steps[step], false) : null,
      back: step > 0 ? make(steps[step - 1], true) : null};
  }
  return board(ui, panel, places.length * laneHeight, {
    initial, sheets, controls: sheets ? [fwd, back] : [
      {...fwd, idle: closing ? 'Pack the next ten' : 'Open the next pack'}, back,
    ], moves, resetChanged: state => state.step !== 0,
    seam: (piece, i) => square ? [14 * i, 0] : sticks ? [2 * i - 9, 0]
      : closing ? (piece.power === 2 ? [0, i * deliverySide] : [i * deliverySide, 0]) : [0, 0],
    table: square ? null : {places, rows: state => [
      ['Counts', counts(state.units, places)],
      ...(places.length > 3 ? [] : [['Value', counts(state.units, places).map((n, i) => number(n * 10 ** places[i]))]]),
    ]},
    draw(pen, state, choices) {
      places.forEach((p, row) => pen.lane(row * laneHeight,
        sheets ? cap(NAMES[p]) : `${cap(NAMES[p])} · ${counts(state.units, [p])[0]}`, laneHeight));
      for (const piece of state.units) {
        const y = findRow(piece.power) * laneHeight;
        if (sheets) {
          const highlight = piece === choices.forward?.parent;
          pen.sheet(piece,...sheetPoint(piece,box(2,y,316,laneHeight)),highlight);
          continue;
        }
        if (closing) {
          deliveryFigure(pen, piece, ...deliveryPoint(piece));
        } else if (square) {
          if (piece.power) rod(pen, piece, 90, y + 34, 14);
          else {
            const g = pen.group(piece, 63 + piece.slot * 20, y + 34);
            pen.rect(g, 0, 0, 14, 14, {'data-cell': piece.id});
          }
        } else {
          const [x, py] = gridPoint(piece.slot, y);
          pen.mark(piece, x, py, sticks ? 'sticks' : 'sheets');
          if (piece.mark === 'original' && sticks) pen.dot(pen.art, x + 5, py - 6);
        }
      }
      // Indicate the primary next action. At the end only the reverse is available.
      for (const move of [choices.forward ?? choices.back]) {
        if (!move || square || sheets) continue;
        const pieces = move.pack ? move.parent.children : [move.parent];
        if (closing) {
          pieces.forEach(piece => {
            const [x, y] = deliveryPoint(piece);
            const side = piece.power ? 10 * deliverySide : deliverySide;
            pen.outline(x - 2, y - 2, side + 4, (piece.power === 2 ? side : deliverySide) + 4);
          });
          continue;
        }
        const xy = pieces.map(piece => gridPoint(piece.slot, findRow(piece.power) * laneHeight));
        if (xy.length === 1) pen.ring(...xy[0], 12);
        else if (xy.length === 10) {
          // Outline exactly the traded marks, never the dotted originals or the new ten.
          for (const [x, y] of xy) pen.outline(x - 9, y - 10, 18, 20);
        }
      }
    },
    describe({units: visible, step}) {
      if (sheets) return [[
        'No tens to open yet. Open the outlined hundred first.',
        'That hundred became ten tens. Open the outlined ten next.',
        'That ten became ten loose sheets. The two dotted sheets never moved.',
      ][step], `${expanded(visible, places)} = ${number(value(visible))} sheets`];
      const next = !closing && !sticks && !square && step < steps.length
        ? ` ${cap(NAMES[steps[step].power - 1])} are still empty; open the marked ${PLACES[steps[step].power]} next.`
        : step === steps.length && places.length > 3 ? ' Now there are 12 loose ones, enough to take 7.' : '';
      const change = step && !closing && places.length > 3
        ? `One ${PLACES[steps[step - 1].power]} became ten ${NAMES[steps[step - 1].power - 1]}. ` : '';
      return [`${change}${note(step)} Counts by place, not digits: ${ledger(visible, places)}.${next}`,
        `${expanded(visible, places)} = ${number(value(visible))}`];
    },
  });
}

function rod(pen, piece, x, y, side) {
  const g = pen.group(piece, x, y);
  piece.children.forEach((square, i) => pen.rect(g, i * side, 0, side, side, {'data-cell': square.id}));
}

function stageSticks(ui, panel, newBundle) {
  const sticks = newBundle
    ? series(13, i => unit(`stick-${i}`, 0, i, i < 6 ? 'top' : 'bottom'))
    : Array.from('ABCDEFGHIJ', (letter, i) => unit(letter, 0, i, letter));
  const older = newBundle ? series(3, i => unit(`old-${i}`, 1, i)) : [];
  const bundle = unit('new-band', 1, 3, '', sticks.slice(0, 10));
  const initial = {units: [...older, ...sticks], staged: 0};
  const top = newBundle ? 61 : 0, band = top + 100;
  const stickPoint = (slot, y) => newBundle
    ? [91 + (slot < 6 ? slot : slot - 6) * 22, y + (slot < 6 ? 40 : 76)]
    : [102 + slot % 5 * 29, y + (slot < 5 ? 37 : 73)];
  function name(piece) {
    return newBundle ? `${piece.mark === 'top' ? 'upper' : 'lower'} stick ${piece.mark === 'top' ? piece.slot + 1 : piece.slot - 5}` : `stick ${piece.id}`;
  }
  function moves({staged}) {
    const piece = sticks[staged];
    const forward = staged === 10 ? null : {
      label: staged === 9 ? `Add ${name(piece)} and tie the ten` : `Move ${name(piece)} into the band`,
      apply: state => ({units: staged === 9 ? trade(state.units, bundle, true) : state.units, staged: staged + 1}),
    };
    const backMove = staged === 0 ? null : {
      label: staged === 10 ? 'Untie the ten and return its sticks' : `Return ${name(sticks[staged - 1])} to its row`,
      apply: state => staged === 10 ? {units: trade(state.units, bundle, false), staged: 0}
        : {units: state.units, staged: staged - 1},
    };
    return {forward, back: backMove};
  }
  return board(ui, panel, band + 100, {
    initial, moves, stationaryBand: true, resetChanged: state => state.staged !== 0,
    controls: [{...fwd, idle: 'Move the next stick'}, {...back, idle: 'Return sticks to their rows'}],
    table: newBundle ? {places: [1, 0], rows: state => [['Counts', counts(state.units, [1, 0])]]} : null,
    draw(pen, {units, staged}, choices) {
      if (newBundle) {
        pen.lane(0, 'Three older tens', 60);
        older.forEach((piece, i) => pen.mark(piece, 112 + i * 48, 41, 'sticks'));
      }
      pen.lane(top, 'Original rows of ones', 100);
      pen.lane(band, staged === 10 ? 'One tied ten' : 'Band area · loose until full', 100);
      for (const piece of sticks) {
        if (!units.includes(piece) && !bundle.children.includes(piece)) continue;
        const [x, y] = staged === 10 && bundle.children.includes(piece)
          ? [88 + 16 * piece.slot, band + 58] : stickPoint(piece.slot, piece.slot < staged ? band : top);
        pen.mark(piece, x, y, 'sticks');
        if (choices.forward && piece.slot === staged) pen.ring(x, y, 10);
        if (choices.back && staged < 10 && piece.slot === staged - 1) pen.outline(x - 10, y - 11, 20, 21);
      }
      if (staged === 10) {
        const g = pen.group(bundle, 0, 0);
        // The tie crosses the same upright sticks; the letters and dots stay visible.
        pen.rect(g, 82, band + (newBundle ? 54 : 56), 158, 4, {fill: 'none', 'stroke-width': 1.6, rx: 2});
        if (newBundle) pen.rect(g, 82, band + 59, 158, 3, {fill: 'none', 'stroke-width': 1.6, rx: 1.5});
      }
    },
    describe({units, staged}) {
      const progress = staged === 10 ? 'One tie now lifts the same ten sticks.'
        : `${staged} of ten in the band area; every staged stick is still a loose one.`;
      const origin = newBundle ? ' Top dots: tray of 26. Bottom dots: tray of 17. The last three lower sticks stay loose.' : ' The sticks keep their letters A–J.';
      return [`${progress}${origin} Counts by place: ${ledger(units, [1, 0])}.`, `${expanded(units, [1, 0])} = ${value(units)} sticks`];
    },
  });
}

function compareSevens(ui, panel) {
  const hundreds = series(7, i => unit(`left-${i}`, 2, i, '', series(10, j => unit(`left-${i}-${j}`, 1, j))));
  const tens = series(7, i => unit(`right-${i}`, 1, i));
  const controls = hundreds.map((_, i) => ({key: `hundred-${i}`, idle: `Open packet ${i + 1}`}));
  const x = i => 31 + 43 * i;
  const at = 50;
  return board(ui, panel, 215, {
    initial: hundreds, controls, seam: (_, i) => [0, 4 * i],
    resetChanged: units => counts(units, [2])[0] !== 7,
    moves(units) {
      return Object.fromEntries(hundreds.map((piece, i) => {
        const closed = has(units, piece);
        return [`hundred-${i}`, {label: `${closed ? 'Open' : 'Repack'} packet ${i + 1}`,
          apply: visible => trade(visible, piece, !closed)}];
      }));
    },
    draw(pen, units) {
      const drawTen = (parent, y) => pen.rect(parent, -10, y, 20, 4, {'stroke-width': .7});
      pen.lane(0, 'Left 7 · 700', 148);
      pen.rect(pen.art, 2, 149, 316, 64, {rx: 7, fill: 'none', stroke: 'var(--boundary)'});
      hundreds.forEach((piece, i) => {
        const cx = x(i), closed = has(units, piece);
        pen.label(cx, 40, i + 1, 14);
        if (!closed) pen.line(pen.art, cx, at + 9 * 8 + 5, cx, 183,
          {stroke: 'var(--action-ink)', 'stroke-dasharray': '3 3'});
        drawTen(pen.group(tens[i], cx, 184), 0);
        if (closed) {
          const group = pen.group(piece, cx, at);
          piece.children.forEach((_, j) => drawTen(group, j * 4));
          pen.rect(group, -11.5, -1.5, 23, 43, {fill: 'none', 'stroke-width': 1.4});
          pen.label(cx, 106, '100', 14);
        } else {
          piece.children.forEach((child, j) => drawTen(pen.group(child, cx, at + j * 8), 0));
          pen.outline(cx - 13, at + 9 * 8 - 1.5, 26, 7);
        }
      });
      pen.label(160, 206, 'Right 7 · 70', 16);
    },
    describe(units) {
      const closed = counts(units, [2])[0];
      return [`The left 7 in 770 shows ${ledger(units, [2, 1])}; the right 7 still shows seven tens. There are zero ones.${closed < 7 ? ' Match the outlined ten in an open packet to the ten directly below it.' : ''}`,
        closed ? `${expanded(units, [2, 1])} = 700; each hundred is ten tens.` : '70 tens = 10 × 7 tens; 700 = 10 × 70.'];
    },
  });
}

// The subtraction starts from the exact pieces produced by the exchange chain.
// Class portions are immutable sets of those pieces, not freshly drawn counters.
function subtract(ui, panel, chain, targets, orderedPlaces) {
  const places = chain.places;
  const sheets = !orderedPlaces;
  const start = chain.steps.reduce((units, pack) => trade(units, pack, false), chain.units);
  const portions = targets.map((n, i) => start.filter(piece => piece.power === places[i] && piece.mark !== 'original')
    .slice().sort((a, b) => a.slot - b.slot).slice(0, n));
  const initial = {taken: [], recorded: [], restoring: false, returned: 0, complete: false};
  const initialValue = value(start);
  const rowHeight = sheets ? 158 : 78;
  const cartTitle = orderedPlaces ? 'Work area' : 'Cart';
  const removedTitle = orderedPlaces ? 'Removed' : 'Class';
  const cartBox = i => box(4, i * rowHeight + 24, 152, rowHeight - 28);
  const removeBox = i => box(164, i * rowHeight + 24, 152, rowHeight - 28);
  const active = state => !orderedPlaces ? -1 : state.restoring
    ? state.taken[0] ?? -1 : places.length - 1 - state.recorded.length;
  function moves(state) {
    const next = active(state);
    const make = (i, returning) => {
      const n = targets[i], key = orderedPlaces ? (returning ? 'return' : 'take') : `place-${i}`;
      const amount = countText(n, places[i]);
      return {key, i, returning,
        label: sheets ? `${returning ? 'Return' : 'Give'} ${i === 2 ? `${n} loose sheets`
          : i === 1 ? `${n} packs of ten` : `${n} hundred pack`}`
          : n ? `${returning ? 'Return' : 'Remove'} ${amount}` : `Record ${NAMES[places[i]]}: take zero`,
        apply: before => {
          if (returning) {
            const taken = before.taken.filter(j => j !== i);
            const restored = orderedPlaces && !taken.length ? initial : before;
            return {...restored, taken, returned: value(portions[i]), complete: before.complete};
          }
          const taken = n ? [...before.taken, i].sort((a, b) => a - b) : before.taken;
          const recorded = orderedPlaces ? [...before.recorded, i] : taken;
          return {taken, recorded, restoring: orderedPlaces && recorded.length === places.length, returned: 0,
            complete: sheets ? before.complete || taken.length === places.length : recorded.length === places.length};
        }};
    };
    if (orderedPlaces) return {take: !state.restoring && next >= 0 ? make(next, false) : null,
      return: state.restoring ? make(next, true) : null};
    return Object.fromEntries(places.map((_, i) => [`place-${i}`, make(i, state.taken.includes(i))]));
  }
  const controls = orderedPlaces ? [
    {key: 'take', idle: 'Record the next subtraction'},
    {key: 'return', idle: 'Return the next portion'},
  ] : places.map((p, i) => ({key: `place-${i}`, idle: `Remove ${countText(targets[i], p)}`}));
  return board(ui, panel, rowHeight * places.length, {
    initial, moves, controls, sheets,
    resetChanged: state => state.recorded.length > 0 || state.returned > 0 || state.complete,
    table: {places, rows: state => {
      const removed = state.taken.flatMap(i => portions[i]);
      const remaining = counts(start.filter(piece => !removed.includes(piece)), places);
      return [['Start', counts(start, places)], ['Take', targets], [cartTitle, remaining],
        [removedTitle, counts(removed, places)], ...(orderedPlaces ? [['Recorded', counts(start, places).map((n, i) =>
          state.recorded.includes(i) ? n - targets[i] : '—')]] : [])];
    }},
    draw(pen, state, choices) {
      const from = Object.values(choices).filter(Boolean);
      places.forEach((p, i) => {
        const y = i * rowHeight, taken = state.taken.includes(i);
        const previous = start.filter(piece => piece.power === p).length;
        const title = state.recorded.includes(i) && (orderedPlaces || taken)
          ? `${cap(NAMES[p])}: ${previous} − ${targets[i]} = ${previous - targets[i]}`
          : `${cap(NAMES[p])} · take ${targets[i]}`;
        pen.lane(y, title, rowHeight);
        for (const [area, text] of [[cartBox(i), cartTitle], [removeBox(i), removedTitle]]) {
          const next = !sheets && active(state) === i && (state.restoring ? text === removedTitle : text === cartTitle);
          pen.rect(pen.art, area.x, area.y, area.w, area.h,
            {fill: next ? 'var(--soft)' : 'none', stroke: 'var(--boundary)', rx: 6});
          pen.label(center(area)[0], area.y + (sheets ? 16 : 13), text, 15);
        }
        start.filter(piece => piece.power === p).forEach(piece => {
          const j = portions[i].indexOf(piece), removed = taken && j >= 0, slot = removed ? j : piece.slot;
          if (sheets) {
            pen.sheet(piece,...sheetPoint(piece,removed ? removeBox(i) : cartBox(i),slot),j >= 0);
            return;
          }
          const x = (removed ? 183 : 23) + slot % 6 * 22;
          const py = y + 47 + Math.floor(slot / 6) * 17;
          pen.mark(piece, x, py);
          if (j >= 0 && from.some(move => move.i === i && move.returning === removed))
            pen.outline(x - 9, py - 8, 18, 16);
        });
      });
    },
    describe(state) {
      const removed = state.taken.flatMap(i => portions[i]);
      const remain = start.filter(piece => !removed.includes(piece));
      const difference = value(remain), given = value(removed);
      const proof = `${number(difference)} + ${number(given)} = ${number(initialValue)}`;
      const change = state.returned ? `${number(difference - state.returned)} + ${number(state.returned)} = ${number(difference)}`
        : `${number(initialValue)} − ${number(given)} = ${number(difference)}`;
      if (sheets) {
        const description = state.taken.length === places.length ? 'The class has all 148 sheets. Return the same packs and loose sheets to check.'
          : state.complete && !given ? 'All 302 sheets are back. The same 148 sheets that left have returned to the cart.'
            : !given ? 'The cart holds 302 sheets. The outlines mark what the class will take.'
              : `${number(difference)} sheets on the cart; ${number(given)} with the class.`;
        const inverse = state.complete && !given ? ' Full check: 154 + 148 = 200 + 90 + 12 = 200 + 100 + 2 = 300 + 2 = 302.' : '';
        return [description, `${change}. Cart + class: ${proof}.${inverse}`];
      }
      const last = state.recorded.at(-1);
      const next = active(state);
      const focus = state.returned ? `Returned ${number(state.returned)}. ` : last === undefined ? '' : (() => {
        const startCount = counts(start, [places[last]])[0];
        return `${cap(NAMES[places[last]])}: ${startCount} − ${targets[last]} = ${startCount - targets[last]}. `;
      })();
      const done = state.complete && !given;
      const nextText = done ? 'All 50,002 are back. You can start the subtraction again.' : next < 0 ? '' : state.restoring
        ? `${state.returned ? '' : '49,515 remain. '}Return the ${NAMES[places[next]]} next.` : `Record ${NAMES[places[next]]} next.`;
      return [`${focus}${nextText}`.trim(), `${change}. Work area + removed: ${proof}.${done ? ' Full check: 49,515 + 487 = 50,002.' : ''}`];
    },
  });
}

function packets(ui, panel) {
  const side = 6;
  const groups = series(6, i => series(4, j => unit(`rod-${i + 1}-${j + 1}`, 1, i * 4 + j, '',
    series(10, k => unit(`square-${i + 1}-${j + 1}-${k + 1}`, 0, k)))));
  const rods = groups.flat();
  const flats = series(2, i => unit(`flat-${i + 1}`, 2, i, '', rods.slice(i * 10, (i + 1) * 10)));
  const controls = [...flats.map((_, i) => ({key: `flat-${i}`, idle: `Pack ten rods into flat ${i + 1}`})),
    ...groups.map((_, i) => ({key: `packet-${i}`, idle: `Open packet ${i + 1}`}))];
  return board(ui, panel, 340, {
    initial: rods, controls, resetChanged: units => counts(units, [1])[0] !== 24,
    seam: (piece, i) => piece.power === 2 ? [0, i * side] : [i * side, 0],
    moves(units) {
      const packed = flats.some(piece => has(units, piece));
      const loose = units.some(piece => piece.power === 0);
      const choices = {};
      if (!loose) flats.forEach((flat, i) => {
        const closed = has(units, flat), key = `flat-${i}`;
        choices[key] = {label: closed ? `Open flat ${i + 1} into rods` : `Pack ten rods into flat ${i + 1}`,
          apply: state => trade(state, flat, !closed)};
      });
      if (!packed) groups.forEach((pieces, i) => {
        const open = !has(units, pieces[0]), key = `packet-${i}`;
        choices[key] = {label: open ? `Rejoin rods in packet ${i + 1}` : `Open packet ${i + 1}`,
          apply: state => pieces.reduce((s, piece) => trade(s, piece, open), state)};
      });
      return choices;
    },
    draw(pen, units) {
      pen.lane(0, 'Key: one rod is ten squares', 52);
      pen.rect(pen.art, 110, 29, 100, 10);
      for (let i = 1; i < 10; i++) pen.line(pen.art, 110 + i * 10, 29, 110 + i * 10, 39);
      groups.forEach((pieces, i) => {
        const x = 3 + i % 3 * 106, y = 56 + Math.floor(i / 3) * 84;
        const open = has(units, pieces[0].children[0]);
        pen.rect(pen.art, x, y, 102, 80, {rx: 5, fill: 'none', stroke: 'var(--boundary)'});
        pen.label(x + 51, y + 17, `Packet ${i + 1}`, 15);
        pieces.forEach((piece, j) => {
          const inFlat = !has(units, piece) && !open;
          const py = y + 24 + j * 13, left = x + 8;
          const flatIndex = Math.floor(piece.slot / 10);
          if (inFlat) pen.line(pen.art, left, py + 3, left + 60, py + 3, {'stroke-dasharray': '2 3', stroke: 'var(--boundary)'});
          else if (!open) rod(pen, piece, left, py, side);
          else piece.children.forEach((square, k) => {
            const tile = pen.group(square, left + k * 7.8, py);
            pen.rect(tile, 0, 0, side, side, {'data-cell': square.id});
          });
          if (!open && flatIndex < 2) pen.label(x + 83, py + 7, `F${flatIndex + 1}`, 10);
        });
      });
      flats.forEach((flat, i) => {
        const x = 8 + 156 * i, y = 230, present = has(units, flat);
        pen.rect(pen.art, x, y, 148, 104, {rx: 5, fill: 'none', stroke: 'var(--boundary)'});
        pen.label(x + 74, y + 18, `Flat ${i + 1} · ${present ? '100 ones' : 'empty'}`, 15);
        if (!present) return;
        const gx = x + 32, gy = y + 25, g = pen.group(flat, gx, gy);
        pen.rect(g, 0, 0, side * 10, side * 10);
        for (let j = 1; j < 10; j++) {
          const boundary = Math.floor(flat.children[j - 1].slot / 4) !== Math.floor(flat.children[j].slot / 4);
          pen.line(g, 0, j * side, side * 10, j * side, {'stroke-width': boundary ? 1.8 : 1});
          pen.line(g, j * side, 0, j * side, side * 10);
        }
        flat.children.forEach((piece, j) => {
          if (piece.slot % 4 === 0 || j === 0) pen.label(gx + 77, gy + 8 + j * side, `P${Math.floor(piece.slot / 4) + 1}`, 12);
        });
      });
    },
    describe(units) {
      const [h, t, o] = counts(units, [2, 1, 0]);
      const note = h ? 'F1 and F2 mark the rods’ flats. Open the flats back into rods before opening any packet into squares.'
        : o ? 'Each open packet has four rows of ten separate squares. Rejoin them into rods to use the flats.'
          : 'Each of six packets has four rods. F1 and F2 show which rods fit into each flat.';
      return [`${note} Counts: ${ledger(units, [2, 1, 0])}.`,
        `${h || o ? `${expanded(units, [2, 1, 0])} = ` : '6 × 40 = 24 × 10 = '}${value(units)} ones`];
    },
  });
}

export function specifications(ui) {
  const spec = (title, instruction, setup) => ({title, instruction, setup});
  const chain302 = splitChain(3, 2, 2);
  const chain50002 = splitChain(5, 4, 2);
  return {
    'place-unit-exchange-one-bundle': spec('Tie the same ten sticks',
      'When do ten loose sticks become one ten? Move the ringed sticks A–J into the band one at a time.',
      panel => stageSticks(ui, panel, false)),
    'place-unit-exchange-both-digits': spec('Open the fourth bundle',
      'Does opening the ringed fourth bundle change 42? Follow its ten sticks and watch the two dotted ones stay put.',
      panel => ordered(ui, panel, {...splitChain(4, 1, 2), sticks: true,
        note: step => step ? '42 stays written with digits 4 and 2. The 3 and 12 below count groups and loose sticks, not digits.'
          : '42 stays written with digits 4 and 2.'})),
    'place-unit-exchange-tie-ten': spec('Tie ten of thirteen sticks',
      'How many ones are left after making a new ten? Move six top-dot sticks and four bottom-dot sticks into the double band.',
      panel => stageSticks(ui, panel, true)),
    'place-unit-exchange-exchanges': spec('Open packs without removing sheets',
      'The class needs eight loose sheets, but only the two dotted sheets are loose. How can you open packs without changing the total?',
      panel => ordered(ui, panel, {...chain302, sheets: true})),
    'subtract-and-restore-units-subtract': spec('Take the class’s sheets, then add them back',
      'Both packs are open. Give the class 1 hundred, 4 tens and 8 loose sheets. Then return those same sheets.',
      panel => subtract(ui, panel, chain302, [1, 4, 8], false)),
    'place-unit-exchange-pack-sheets': spec('Pack the two deliveries',
      'Can you write 424 using fewer loose packs? Pack the outlined ones, then the outlined tens. Plain and striped marks show the two trucks.',
      panel => ordered(ui, panel, {...deliveries(), note: step => [
        'Pack the outlined eight plain and two striped sheets into one ten.',
        'The new ten stays out while seven plain and three striped tens go into a hundred.',
        'Four loose sheets, the new mixed ten and one striped ten stay out of the new hundred.',
      ][step]})),
    'place-unit-exchange-opening': spec('Compare the two 7s in tens',
      'How many times the right 7 is the left 7 worth? Open any hundred packet and compare its tens to the original ten directly below it.',
      panel => compareSevens(ui, panel)),
    'place-unit-exchange-exchange-equal-units': spec('Open one ten into its own squares',
      'Does opening one ten make more squares? Open the rod, then rejoin the same squares edge to edge.',
      panel => ordered(ui, panel, {...splitChain(1, 1, 0), square: true,
        note: step => step ? 'The ten equal squares are loose; none grew, shrank or moved to another numeral.'
          : 'The rod holds ten equal squares.'})),
    'place-unit-exchange-exchange-ledger': spec('Follow four trades across the empty places',
      'How can 50,002 provide loose ones? Open the ringed packet into ten units in the next place. Each mark stands for one unit of its lane.',
      panel => ordered(ui, panel, {...chain50002, note: () => 'The two dotted ones stay loose.'})),
    'subtract-and-restore-units-subtract-and-restore': spec('Subtract and add back by place',
      'What remains after taking 487 from 50,002? Start after the trades. Take from ones, tens and hundreds, then record the two places that lose zero. Add back the same portions to check.',
      panel => subtract(ui, panel, chain50002, [0, 0, 4, 8, 7], true)),
    'packet-tens-exchange': spec('Trade the rods in six packets',
      'How many ones do six packets of forty hold? Pack the F1 or F2 rods into their matching flats, or open any packet into loose squares. The key is not part of the count.',
      panel => packets(ui, panel)),
  };
}
