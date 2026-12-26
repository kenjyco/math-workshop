// Draw from whole-unit coordinates. The same marks, liquid bands and cube addresses
// identify an object in every state, including a move back to an earlier state.
const ink = '#233d4a', water = '#92d5df', pale = '#e7f2f4', gold = '#f4d28b', white = '#fff';
const range = n => Array.from({length: n}, (_, i) => i);
const letters = 'ABCD';
const initialReadings = [[1, 4, 4, 7], [2, 2, 4, 4]];
const fraction = n => ['0', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8', '1'][n];
const line = (x, y, X, Y, width = 1, dashed = false) =>
  `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${ink}" stroke-width="${width}" ${dashed ? 'stroke-dasharray="4 3"' : ''}/>`;
const rect = (x, y, w, h, fill = white, stroke = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`;
const label = (x, y, text, size = 14, align = 'middle') =>
  `<text x="${x}" y="${y}" style="fill:${ink};font:500 ${size}px system-ui,sans-serif;text-anchor:${align}">${text}</text>`;
const group = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;
const object = (id, x, y, inner, sign = '') =>
  `<g data-measure-id="${id}" data-x="${x}" data-y="${y}" data-sign="${sign}" transform="translate(${x} ${y})">${inner}</g>`;
const bracket = (a, b, y) => line(a, y, b, y) + line(a, y - 4, a, y + 4) + line(b, y - 4, b, y + 4);
const join = arr => arr.join('');

export function ribbon(c, meters) {
  const end = 32 + 4 * c;
  const endValue = meters ? (c / 100).toFixed(2) + ' m' : c + ' cm';
  let art = label(32, 17, 'Ribbon', 15, 'start') +
    object('ribbon-strip', 32, 26, rect(0, 0, 4*c, 9, gold));
  for (const [unit, y, active] of [['cm', 74, !meters], ['m', 134, meters]]) {
    if (active) art += rect(3, y - 21, 454, 41, pale, 'none');
    art += label(5, y + 4, unit, 14, 'start') + line(32, y, 432, y, active ? 2 : 1);
    for (const i of range(101)) {
      const x = 32 + 4 * i;
      art += line(x, y - (i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 4), x, y);
      if (i % 10 === 0) art += label(x, y + 18, unit === 'cm' ? i : (i / 100).toFixed(2), 14);
    }
  }
  const readY = meters ? 134 : 74;
  art += object('ribbon-end', end, 26, line(0, 0, 0, 51, 1, true) + line(0, 70, 0, 108, 1, true) +
    `<circle cx="0" cy="${readY-26}" r="4" fill="${ink}"/>` +
    label(7, readY-42, endValue, 16, 'start'));
  return art + label(232, 177, `${c} cm = ${(c / 100).toFixed(2)} m`, 17);
}

export function roll(customary, stage) {
  const n = customary ? 2 : 3, cut = customary ? 18 : 35, total = customary ? 60 : 240;
  const u = customary ? 'in' : 'cm', big = customary ? 'ft' : 'm', factor = customary ? 12 : 100;
  const scale = customary ? 6 : 1.6, x = i => 30 + i * scale;
  let art = label(30, 15, `${total / factor} ${big} roll · find the length left in ${u}`, 15, 'start') +
    rect(30, 42, total * scale, 26, pale);
  for (let i = 0; i <= total; i += factor) {
    art += line(x(i), 36, x(i), 42) + label(x(i), 35, `${i / factor} ${big}`, 14);
  }
  if (stage >= 1) {
    // Each colored interval is a group of 10 cm or one foot of 12 inches.
    // Both scales use the roll's endpoints and its existing unit boundaries.
    const groupSize = customary ? 12 : 10;
    for (let start = 0; start < total; start += groupSize) {
      const end = Math.min(total, start + groupSize);
      art += rect(x(start), 62, x(end) - x(start), 6,
        (start / groupSize) % 2 ? '#43949b' : '#b2dce0', 'none');
    }
    for (let i = 0; i <= total; i++) {
      const depth = i % factor === 0 ? 11 : i % groupSize === 0 ? 7 : 3;
      art += line(x(i), 68 - depth, x(i), 68, depth === 3 ? 0.6 : 1);
      if (i % factor === 0 || i === total) {
        art += label(x(i), 84, `${i} ${u}`, 14);
      }
    }
  }
  for (const i of range(n)) {
    const endpoint = stage >= 2 ? x((i + 1) * cut) : x(0);
    art += object(`cut-${i}`, endpoint, 42, stage >= 2 ? line(0, -2, 0, 26, 2) +
      label(-cut * scale / 2, 15, `${cut} ${u}`, 14) : '');
  }
  if (stage >= 2) art += bracket(x(0), x(n * cut), 96) + label((x(0) + x(n * cut)) / 2, 118, `cut · ${n * cut} ${u}`, 16);
  if (stage >= 3) art += bracket(x(n * cut), x(total), 96) + label((x(total) + x(n * cut)) / 2, 118, `left · ${total - n * cut} ${u}`, 16);
  return art;
}

const transfers = [
  [[3, 0], [3, 0], [3, 0]],
  [[2, 0], [3, 1]],
];

export function portions(dataset, step) {
  const beakers = initialReadings[dataset].map((n, j) => range(n).map(i => letters[j] + (i + 1)));
  for (const [from, to] of transfers[dataset].slice(0, step)) beakers[to].push(beakers[from].pop());
  return beakers;
}

function vessels(bands, target) {
  let art = '';
  for (const [j, list] of bands.entries()) {
    const x = 24 + j * 78;
    art += rect(x, 26, 46, 96, white);
    for (const [i, id] of list.entries()) {
      art += object('band-' + id, x, 122 - (i + 1) * 12, rect(0, 0, 46, 12, water, '#367485'));
    }
    for (const k of range(9)) art += line(x, 122 - 12 * k, x + (k % 2 ? 4 : 8), 122 - 12 * k);
    art += label(x + 23, 143, `${letters[j]} · ${fraction(list.length)} L`, 12);
  }
  for (const k of [0, 4, 8]) art += label(323, 126 - 12 * k, fraction(k) + ' L', 12, 'start');
  if (target != null) art += line(17, 122 - target * 12, 312, 122 - target * 12, 1.8, true);
  return art;
}

export function plot(values, placed = 4, prefix = '', trace = 0) {
  let art = line(32, 84, 352, 84, 2);
  for (const i of range(9)) {
    const x = 32 + 40 * i;
    art += line(x, 79, x, 89) + label(x, 106, i === 0 ? '0' : i + '/8', 12);
    if ([2, 4, 6, 8].includes(i)) art += label(x, 123, fraction(i), 12);
  }
  const seen = Array(9).fill(0);
  values.forEach((k, j) => {
    const on = j < placed;
    const x = on ? 32 + 40 * k : 24 + 78 * j + 23;
    const y = on ? 65 - 16 * seen[k]++ : -27;
    let mark = line(-4, -4, 4, 4, 2) + line(4, -4, -4, 4, 2) + label(7, 4, letters[j], 11, 'start');
    if (trace === 1 && k === 4) mark = rect(-8, -8, 28, 15, gold) + mark;
    art += object(prefix + 'mark-' + letters[j], x, y, mark, trace === 1 && k === 4 ? 'pair' : '');
  });
  if (trace === 2) {
    const lo = Math.min(...values), hi = Math.max(...values);
    art += bracket(32 + 40 * lo, 32 + 40 * hi, 9) + label(32 + 20 * (lo + hi), 28, (hi - lo) + ' eighths', 12);
  }
  return art + label(192, 144, 'Water in one beaker (L)', 13);
}

export function beakerDrawing(dataset, step, share) {
  const bands = portions(dataset, share ? step : 0), now = bands.map(b => b.length);
  const placed = share ? 4 : Math.min(step, 4);
  let art = vessels(bands, share ? (dataset ? 3 : 4) : null);
  if (share) {
    art += label(16, 174, 'Now', 15, 'start') + group(0, 182, plot(now, placed));
    art += label(16, 351, 'Before sharing', 15, 'start') + group(0, 360, plot(initialReadings[dataset], 4, 'original-'));
  } else {
    art += group(0, 192, plot(now, placed, '', step === 5 ? 1 : step === 6 ? 2 : 0));
  }
  return art;
}

const project = ([x, y, z]) => [30 * x + 12 * y, -9 * y - 28 * z];
const polygon = (points, fill) =>
  `<polygon points="${points.map(p => project(p).join(',')).join(' ')}" fill="${fill}" stroke="${ink}" stroke-width="1"/>`;
const projectedLine = (a, b, thick = 1, dash = false) => line(...project(a), ...project(b), thick, dash);
const palettes = {
  plain: ['#a9c1cc', '#ccdee5', '#edf4f6'], counted: ['#6b9da6', '#a1cdd4', '#cbe5e9'],
  selected: ['#bd9146', '#e3b66d', '#f9dfae'], overlap: ['#b27c73', '#e1b3a8', '#f1d3c8'],
};

function cube(x, y, z, kind, id, striped = false) {
  // Paint only the +x, −y and +z faces, as in the independent cube-layer drawing.
  const [right, front, top] = palettes[kind];
  let faces = polygon([[1,0,0],[1,1,0],[1,1,1],[1,0,1]], right) +
    polygon([[0,0,0],[1,0,0],[1,0,1],[0,0,1]], front) +
    polygon([[0,0,1],[1,0,1],[1,1,1],[0,1,1]], top);
  if (striped && kind === 'selected') faces += projectedLine([0,0,0.52],[0.48,0,1]);
  if (kind === 'overlap') faces += projectedLine([0,0,0],[1,0,1],2) + projectedLine([0,0,1],[1,1,1],2);
  return object(id ?? `cube-${x}-${y}-${z}`, ...project([x,y,z]), faces, kind);
}

function cells(length, depth, height) {
  const all = [];
  for (const z of range(height)) for (const y of range(depth)) for (const x of range(length)) all.push([x,y,z]);
  // Moving toward the viewer increases x and z and decreases y.
  return all.sort(([a,b,c], [x,y,z]) => (a - b + c) - (x - y + z));
}

function grid(x, y, cols, rows, cell, title, describe) {
  let drawing = label(x, y - 9, title, 13, 'start');
  for (const j of range(rows)) for (const i of range(cols)) {
    const [fill, note, hatch] = describe(i,j);
    const left = x + i * cell, top = y + (rows - 1 - j) * cell;
    drawing += rect(left, top, cell, cell, fill);
    if (hatch) drawing += line(left, top + cell, left + cell, top, 2);
    if (note) drawing += label(left + cell / 2, top + cell / 2 + 4, note, 12);
  }
  return drawing;
}

export function packDrawing(stage) {
  const positions = cells(3, 2, 1);
  const filled = stage === 'full';
  let solid = polygon([[0,0,0],[3,0,0],[3,2,0],[0,2,0]], white);
  const hole = [[2,1,1],[3,1,1],[3,2,1],[2,2,1]];
  solid += hole.map((p,j) => projectedLine(p, hole[(j + 1) % 4], 1, true)).join('');
  for (const [x,y,z] of positions) {
    if (x === 2 && y === 1 && !filled) continue;
    solid += cube(x,y,z, x === 2 && y === 1 ? 'selected' : 'plain', 'pack-' + 'ABCDEF'[3*y+x]);
  }
  if (!filled) solid += cube(5, 0, 0, 'selected', 'pack-F') + label(168, 19, 'F · waiting', 13);
  solid += label(54, 21, '3 × 2 × 1 cm', 14);
  let art = group(32, 90, solid);
  art += grid(38, 159, 3, 2, 27, 'From above', (i,j) => {
    const index = 3*j+i;
    if (index === 5 && !filled) return [white, '·'];
    return [index === 5 ? gold : pale, 'ABCDEF'[index]];
  });
  if (stage === 'repeat') {
    const left = 38 + 27, top = 159;
    art += `<rect x="${left+3}" y="${top+3}" width="21" height="21" fill="none" stroke="${ink}" stroke-width="2" stroke-dasharray="4 2"/>`;
    art += label(140, 179, 'F’s proposed cell', 13, 'start') + label(140, 200, 'E already fills it.', 13, 'start');
  } else art += label(142, 177, filled ? 'Six different cells' : 'One empty cell', 13, 'start') +
    label(142, 198, '1 cube = 1 cm³', 13, 'start');
  return art;
}

export function layersDrawing(h, slices, step) {
  const length = 4, depth = 3;
  let solid = '';
  for (const [x,y,z] of cells(length, depth, h)) {
    const which = slices ? x : z;
    solid += cube(x,y,z, which === step - 1 ? 'selected' : which < step ? 'counted' : 'plain');
  }
  let art = group(34, 151, solid) + label(34, 180, `4 cm long · 3 cm deep · ${h} cm high`, 15, 'start');
  const cols = slices ? depth : length, rows = slices ? h : depth, groups = slices ? length : h;
  for (const index of range(groups)) {
    const x = 32 + (index % 2) * 150, y = 230 + Math.floor(index / 2) * 125;
    const name = `${slices ? 'x' : 'z'} = ${index}–${index+1} cm`;
    art += grid(x, y, cols, rows, 24, name, () => [index === step - 1 ? gold : index < step ? water : pale]);
    art += label(x, y + rows*24 + 17, index < step ? `counted · ${cols*rows} cubes` : `${cols} × ${rows} cells`, 12, 'start');
  }
  return art;
}

export function stepDrawing(extra, cut) {
  const high = 2 + extra;
  const kind = (x,z) => cut === 'beside' ? (x < 2 ? 'selected' : 'plain') :
    cut === 'overlap' && x < 2 && z < 2 ? 'overlap' : z >= 2 ? 'selected' : 'plain';
  let body = '';
  for (const [x,y,z] of cells(6,3,high)) {
    if (z < 2 || x < 2) body += cube(x,y,z,kind(x,z),undefined,true);
  }
  if (cut !== 'beside') body += projectedLine([0,0,2],[2,0,2],3);
  if (cut !== 'below') body += projectedLine([2,0,0],[2,0,2],3);
  let art = group(32, 161, body) + label(32, 186, 'Length 6 in · depth 3 in · lower height 2 in', 13, 'start');
  const x0 = 32, z0 = 357, cell = 28;
  art += label(x0, 226, `Front view · left height ${high} in`, 14, 'start');
  for (const z of range(high)) for (const x of range(z < 2 ? 6 : 2)) {
    const k = kind(x,z), left = x0 + cell*x, top = z0 - cell*(z+1);
    art += rect(left, top, cell, cell, palettes[k][1]);
    if (k === 'selected') art += line(left, top+cell*0.48, left+cell*0.48, top);
    if (k === 'overlap') art += line(left, top + cell, left + cell, top, 2);
  }
  if (cut !== 'beside') art += line(x0, z0-2*cell, x0+2*cell, z0-2*cell, 4);
  if (cut !== 'below') art += line(x0+2*cell, z0, x0+2*cell, z0-2*cell, 4);
  art += bracket(x0, x0+2*cell, z0+8) + bracket(x0+2*cell, x0+6*cell, z0+8);
  art += label(x0+cell, z0+24, '2 in', 12) + label(x0+4*cell, z0+24, '4 in', 12);
  art += label(32, 406, cut === 'below' ? 'Below the step · lower box + upper box' :
    cut === 'beside' ? 'Beside the step · left box + right box' : 'Hatching · the same 12 cubes counted twice', 13, 'start');
  return art;
}

function renderDrawing(art, drawing, motion) {
  const old = new Map();
  for (const node of art.querySelectorAll('[data-measure-id]')) {
    const transform = getComputedStyle(node).transform;
    const matrix = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
    const x = matrix ? matrix.e : +node.dataset.x;
    const y = matrix ? matrix.f : +node.dataset.y;
    const width = node.dataset.measureId === 'ribbon-strip' ? getComputedStyle(node.firstElementChild).width : null;
    old.set(node.dataset.measureId, {node, x, y, width});
  }
  art.getAnimations?.({subtree: true}).forEach(animation => animation.cancel());
  const template = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  template.innerHTML = drawing; // All labels and coordinates are authored locally.
  for (const next of template.querySelectorAll('[data-measure-id]')) {
    const prior = old.get(next.dataset.measureId);
    if (!prior) continue;
    const {node: existing, x: ox, y: oy, width: oldWidth} = prior;
    const x = +next.dataset.x, y = +next.dataset.y;
    const changed = next.dataset.sign !== existing.dataset.sign;
    const strip = next.dataset.measureId === 'ribbon-strip';
    existing.replaceChildren(...next.childNodes);
    existing.setAttribute('transform', next.getAttribute('transform'));
    Object.assign(existing.dataset, next.dataset);
    next.replaceWith(existing);
    if (!motion || typeof existing.animate !== 'function') continue;
    if (strip) {
      const bar = existing.firstElementChild;
      bar.animate([{width: oldWidth}, {width: bar.getAttribute('width')+'px'}], {duration:360,easing:'ease-in-out'});
    } else if (x !== ox || y !== oy) {
      const start = {transform: `translate(${ox}px,${oy}px)`}, end = {transform: `translate(${x}px,${y}px)`};
      // A transferred band follows a pouring path above both vessels.
      const travelY = Math.min(oy, y, 10);
      const frames = existing.dataset.measureId.startsWith('band-')
        ? [start, {offset: 0.22, transform: `translate(${ox}px,${travelY}px)`},
          {offset: 0.72, transform: `translate(${x}px,${travelY}px)`}, end]
        : [start, end];
      if (existing.dataset.measureId.startsWith('band-')) template.append(existing);
      existing.animate(frames, {duration: 360, easing: 'ease-in-out'});
    } else if (changed) existing.animate([{opacity: 0.55}, {opacity: 1}], {duration: 220});
  }
  art.replaceChildren(...template.childNodes);
}

function mount(ui, parts, model) {
  const {art,frame} = ui.diagram(parts.scene, 'measurement', model.height);
  art.setAttribute('viewBox', `0 0 ${model.width} ${model.height}`);
  let state = model.initial, history = [];
  const controls = model.actions.map(action => {
    const button = ui.button(parts.actions, 'measure-action', '');
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const next = action.next(state);
      if (JSON.stringify(next) === JSON.stringify(state)) return;
      history.push(state);
      update(next, true);
    });
    return {action, button};
  });
  const back = ui.button(parts.actions, 'measure-back', 'Back');
  back.addEventListener('click', () => { if (history.length) update(history.pop(), true); });
  function update(next, move) {
    ui.interrupt(frame);
    state = next;
    renderDrawing(art, model.draw(state), move && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [story, equation] = model.describe(state);
    parts.current.textContent = story;
    parts.equation.textContent = equation;
    parts.status.textContent = story + ' ' + equation;
    for (const {action, button} of controls) {
      button.textContent = typeof action.name === 'string' ? action.name : action.name(state);
      button.setAttribute('aria-disabled', String(Boolean(action.stop?.(state))));
      if (action.selected) button.setAttribute('aria-pressed', String(action.selected(state)));
    }
    back.setAttribute('aria-disabled', String(!history.length));
    const resetState = model.reset ? model.reset(state) : model.initial;
    parts.setResetAvailable(Boolean(history.length) || JSON.stringify(state) !== JSON.stringify(resetState));
  }
  update(state, false);
  return () => {
    const fresh = model.reset ? model.reset(state) : model.initial;
    history = [];
    update(fresh, false);
  };
}

function choice(name, key, value, restart) {
  return {name, selected: s => s[key] === value,
    next: s => s[key] === value ? s : {...s, [key]: value, ...restart}};
}
const advance = (name, last) => ({name, next: s => ({...s, step:s.step+1}), stop: s => s.step >= last(s)});

const endpointModel = {
  width:464, height:187, initial:{c:35, meters:false},
  actions:[choice('35 cm ribbon','c',35), choice('0.08 m ribbon','c',8),
    choice('Read in centimeters','meters',false), choice('Read in meters','meters',true)],
  draw: s => ribbon(s.c,s.meters),
  describe: s => [`Count ${s.meters ? 'hundredths of a meter' : 'centimeter intervals'} from zero. The ribbon ends at ${s.c} of the 100 intervals.`,
    `1 m = 100 cm. ${s.c} cm = ${s.c}/100 m = ${(s.c/100).toFixed(2)} m.`],
};

function rollModel(customary) {
  const labels = [['Name the whole in centimeters','Mark the three cuts','Measure what is left'],
    ['Name the whole in inches','Mark the two cuts','Measure what is left']];
  const steps = [['Start with the 2.4 m roll. Find the centimeters left.','2.4 m = 240 cm.','3 × 35 cm = 105 cm removed.','240 cm − 105 cm = 135 cm left.'],
    ['Start with the 5 ft roll. Find the inches left.','5 × 12 in = 60 in.','2 × 18 in = 36 in removed.','60 in − 36 in = 24 in left.']];
  return {width:448,height:134,initial:{customary,step:0},
    actions:[choice('Meter roll','customary',false,{step:0}), choice('Foot roll','customary',true,{step:0}),
      advance(s => labels[+s.customary][s.step] ?? 'Remainder measured', () => 3)],
    draw:s => roll(s.customary,s.step),
    describe:s => [s.step === 3 ? 'Both parts account for the whole roll. Back revisits the cuts.' :
      `The roll starts at zero. Each cut is ${s.customary ? '18 inches' : '35 centimeters'} long.`, steps[+s.customary][s.step]],
  };
}

function beakerModel(share) {
  const last = s => share ? transfers[s.dataset].length : 6;
  function name(s) {
    if (s.step === last(s)) return share ? 'All waterlines match' : 'Both plot questions checked';
    if (share) {
      const [from,to] = transfers[s.dataset][s.step];
      return `Move 1/8 L from ${letters[from]} to ${letters[to]}`;
    }
    if (s.step === 4) return 'Read the two half-liter marks';
    if (s.step === 5) return 'Trace least to greatest';
    return `Plot ${letters[s.step]} at ${fraction(initialReadings[s.dataset][s.step])} L`;
  }
  return {width:384,height:share ? 517 : 347,initial:{dataset:0,step:0},
    reset:s => ({dataset:s.dataset,step:0}),
    actions:[choice('Eighth to seven eighths','dataset',0,{step:0}), choice('Quarters and halves','dataset',1,{step:0}),advance(name,last)],
    draw:s => beakerDrawing(s.dataset,s.step,share),
    describe:s => {
      const values = portions(s.dataset,share ? s.step : 0).map(b => b.length);
      const readings = values.map((n,i) => `${letters[i]} ${fraction(n)} L`).join(', ');
      const sum = values.reduce((a,b) => a+b,0);
      if (share) {
        const lastMove = s.step && transfers[s.dataset][s.step-1];
        const move = lastMove ? `Last transfer: 1/8 L from ${letters[lastMove[0]]} to ${letters[lastMove[1]]}. ` : '';
        return [move + readings + (s.step === last(s) ? '. All four waterlines match. Another transfer would make them unequal.' : '. Each move carries one band.'),
          `${values.join(' + ')} = ${sum} eighths. Total water stays ${sum}/8 L = ${s.dataset ? '1½' : '2'} L.`];
      }
      const text = s.step < 4 ? `${s.step} of 4 marks placed. ${name(s)} next.` :
        `Four marks for four beakers. ${s.step === 6 ? 'Both questions are checked.' : name(s) + ' next.'}`;
      const equation = s.step < 5 ? 'One horizontal interval = 1/8 L.' : s.step === 5 ? '1/2 L + 1/2 L = 1 L.' :
        s.dataset ? '1/2 L − 1/4 L = 1/4 L.' : '7/8 L − 1/8 L = 6/8 L = 3/4 L.';
      return [readings + '. ' + text,equation];
    },
  };
}

const packModel = {width:320,height:230,initial:{stage:'start'},
  actions:[choice('Fill the last empty cell','stage','full'),choice('Try putting F where E sits','stage','repeat')],
  draw:s => packDrawing(s.stage),
  describe:s => s.stage === 'full' ? ['F fills the last cell. Every position has one cube.','2 rows × 3 cubes = 6 cubes, or 6 cm³.'] :
    [s.stage === 'repeat' ? 'That cell is already filled by E. F stays outside and its own space stays empty.' :
      'A through E fill five cells. The back right cell is empty. F waits outside.',
    '5 occupied cells + 1 empty cell = 6 cells. Each unit cube is 1 cm³.'],
};

const layerLimit = s => s.slices ? 4 : s.h;
const layerModel = {width:320,height:460,initial:{h:2,slices:false,step:0},
  actions:[choice('Height 2 cm','h',2,{step:0}),choice('Height 3 cm','h',3,{step:0}),
    choice('Count floors','slices',false,{step:0}),choice('Count slices','slices',true,{step:0}),
    advance(s => s.step === layerLimit(s) ? 'All groups counted' :
      `Show ${s.step ? 'next' : 'first'} ${s.slices ? 'slice' : 'floor'}`,layerLimit)],
  draw:s => layersDrawing(s.h,s.slices,s.step),
  describe:s => {
    const per = s.slices ? 3*s.h : 12;
    const axis = s.slices ? `Slices run across the length. Each slice is 1 cm thick, 3 cm deep and ${s.h} cm high.` :
      'Floors run upward. Each layer is 4 cm long, 3 cm deep and 1 cm high.';
    if (!s.step) return [axis + ' Count the cells in one grid before showing the first group.',
      `0 of ${layerLimit(s)} groups counted. Each cube fills 1 cm³.`];
    const reason = s.slices ? `3 × ${s.h}` : '4 × 3';
    return [axis + ` Each group has ${reason} = ${per} cubes.` +
      (s.step === layerLimit(s) ? ' All cubes belong to a counted group.' : ''),
      `${s.step} of ${layerLimit(s)} groups counted. ${s.step} × ${per} cm³ = ${s.step * per} cm³ counted. Whole prism: ${12*s.h} cm³.`];
  },
};

const splitModel = {width:320,height:420,initial:{extra:2,cut:'below'},
  actions:[choice('Rise 2 inches above the lower step','extra',2),choice('Rise 1 inch above the lower step','extra',1),
    choice('Cut below the high step','cut','below'),choice('Cut beside the high step','cut','beside'),
    choice('Try the bottom and the tall left together','cut','overlap')],
  draw:s => stepDrawing(s.extra,s.cut),
  describe:s => {
    const total = 36+6*s.extra, left = 6*(2+s.extra);
    if (s.cut === 'overlap') return ['Hatching marks the bottom-left 2 × 3 × 2 region. The proposed pieces both include its 12 cubes.',
      `36 + ${left} = ${36+left} counts 12 cubes twice. Volume = ${36+left} − 12 = ${total} in³.`];
    return s.cut === 'below' ? ['The horizontal cut runs through all 3 inches of depth. Only the upper box is added to the whole bottom.',
      `Bottom 6 × 3 × 2 = 36 in³. Top 2 × 3 × ${s.extra} = ${6*s.extra} in³. Volume = ${total} in³.`] :
      ['The vertical cut goes through the lower box beside the high step. The two boxes meet along one face.',
        `Left 2 × 3 × ${2+s.extra} = ${left} in³. Right 4 × 3 × 2 = 24 in³. Volume = ${total} in³.`];
  },
};

export function specifications(ui) {
  const view = (title,instruction,model) => ({title,instruction,setup:parts => mount(ui,parts,model)});
  return {
    'same-endpoint':view('Read a ribbon in two units','Choose a ribbon. Before switching units, predict whether the dot will stay over the same mark. Select the other unit and compare the dot with the ribbon’s end.',endpointModel),
    'meter-roll':view('Mark the cuts on the meter roll','Name the whole roll in the requested unit, then follow each cut and the part left on the roll.',rollModel(false)),
    'foot-roll':view('Mark the cuts on the foot roll','Choose a roll and mark out equal cuts. Which length will answer the question?',rollModel(true)),
    'plot-readings':view('Place one mark for each beaker','Read each waterline on the eighth-liter scale. Place A through D, then read quantities from the marks.',beakerModel(false)),
    'share-water':view('Pour an eighth at a time','Before moving an eighth, predict where the two changing marks will land. Move the water and compare the new plot with the original.',beakerModel(true)),
    'finish-packing':view('Find a cell for the last cube','Try each proposed position for F. Can six cubes fill the box if two claim the same space?',packModel),
    'count-layers':view('Count the same cubes by floors or slices','Choose a height and a counting direction. Predict how many cubes one group holds. Show the first floor or slice to check.',layerModel),
    'split-step':view('Choose a cut through the foam','Keep the outer shape fixed and choose two parts. Every cube must belong to exactly one part.',splitModel),
  };
}
